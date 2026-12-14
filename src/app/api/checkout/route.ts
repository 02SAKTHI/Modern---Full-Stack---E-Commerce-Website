import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { calculateOrderTotals, validateCouponForSubtotal } from "@/lib/pricing";
import { safeJsonParse } from "@/lib/types";

const addressInput = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(5),
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  postalCode: z.string().min(3),
  country: z.string().min(2).default("United States"),
});

const checkoutSchema = z.object({
  customerEmail: z.string().email(),
  customerName: z.string().min(2),
  items: z
    .array(
      z.object({
        productId: z.string(),
        quantity: z.number().int().min(1),
        selectedSize: z.string().optional().default(""),
        selectedColor: z.string().optional().default(""),
      })
    )
    .min(1, "Your cart is empty"),
  shippingAddress: addressInput,
  billingAddress: addressInput.optional(),
  sameAsShipping: z.boolean().default(true),
  paymentMethod: z.enum(["STRIPE", "RAZORPAY", "COD"]),
  paymentIntentId: z.string().optional(),
  couponCode: z.string().optional().nullable(),
  notes: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid checkout details" },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const order = await prisma.$transaction(async (tx) => {
      const resolvedItems: {
        productId: string;
        productName: string;
        productSlug: string;
        productImage: string;
        sku: string;
        price: number;
        quantity: number;
        selectedSize: string;
        selectedColor: string;
      }[] = [];

      for (const reqItem of data.items) {
        const product = await tx.product.findUnique({
          where: { id: reqItem.productId },
        });
        if (!product || !product.active) {
          throw new Error(`Product no longer available.`);
        }
        if (product.stock < reqItem.quantity) {
          throw new Error(
            `Only ${product.stock} left in stock for "${product.name}".`
          );
        }

        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: reqItem.quantity } },
        });

        const imgs = safeJsonParse<string[]>(product.images, []);
        resolvedItems.push({
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          productImage: imgs[0] || "",
          sku: product.sku,
          price: product.price,
          quantity: reqItem.quantity,
          selectedSize: reqItem.selectedSize || "",
          selectedColor: reqItem.selectedColor || "",
        });
      }

      const rawSubtotal = resolvedItems.reduce((s, i) => s + i.price * i.quantity, 0);
      let discountAmount = 0;
      let appliedCouponCode: string | null = null;

      if (data.couponCode) {
        const coupon = await tx.coupon.findUnique({
          where: { code: data.couponCode.trim().toUpperCase() },
        });
        if (coupon) {
          const check = validateCouponForSubtotal(coupon, rawSubtotal);
          if (check.valid) {
            discountAmount = check.discountAmount;
            appliedCouponCode = coupon.code;
            await tx.coupon.update({
              where: { id: coupon.id },
              data: { usedCount: { increment: 1 } },
            });
          }
        }
      }

      const summary = calculateOrderTotals(resolvedItems, discountAmount);
      const isOnlinePaid = data.paymentMethod === "STRIPE" || data.paymentMethod === "RAZORPAY";
      const orderNumber = `VLR-${new Date().getFullYear()}-${Math.floor(
        10000 + Math.random() * 89999
      )}`;
      const trackingNumber = `VLR-TRK-${Math.floor(100000 + Math.random() * 899999)}`;

      const billingAddr = data.sameAsShipping
        ? data.shippingAddress
        : data.billingAddress || data.shippingAddress;

      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: user?.id || null,
          customerEmail: data.customerEmail,
          customerName: data.customerName,
          status: "CONFIRMED",
          paymentMethod: data.paymentMethod,
          paymentStatus: isOnlinePaid ? "PAID" : "PENDING",
          paymentIntentId:
            data.paymentIntentId ||
            (isOnlinePaid ? `pay_${data.paymentMethod.toLowerCase()}_${Date.now()}` : null),
          subtotal: summary.subtotal,
          discountAmount: summary.discountAmount,
          shippingCost: summary.shippingCost,
          taxAmount: summary.taxAmount,
          total: summary.total,
          couponCode: appliedCouponCode,
          shippingAddress: JSON.stringify(data.shippingAddress),
          billingAddress: JSON.stringify(billingAddr),
          trackingNumber,
          estimatedDelivery: "3–5 business days",
          notes: data.notes || null,
          items: { create: resolvedItems },
          statusHistory: {
            create: [
              {
                status: "CONFIRMED",
                message: isOnlinePaid
                  ? `Order confirmed & ${data.paymentMethod} payment authorized`
                  : "Order confirmed (Cash on Delivery)",
                location: `${data.shippingAddress.city}, ${data.shippingAddress.state}`,
              },
            ],
          },
        },
        include: {
          items: true,
          statusHistory: true,
        },
      });

      if (user) {
        await tx.cartItem.deleteMany({ where: { userId: user.id } });
      }

      return created;
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed.";
    console.error("Checkout error:", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
