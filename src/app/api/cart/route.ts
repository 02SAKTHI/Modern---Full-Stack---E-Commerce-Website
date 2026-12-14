import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { safeJsonParse } from "@/lib/types";

async function fetchFormattedCart(userId: string) {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { createdAt: "asc" },
  });

  return items
    .filter((i) => i.product && i.product.active)
    .map((item) => {
      const images = safeJsonParse<string[]>(item.product.images, []);
      return {
        id: item.id,
        productId: item.productId,
        name: item.product.name,
        slug: item.product.slug,
        sku: item.product.sku,
        image: images[0] || "",
        price: item.product.price,
        compareAtPrice: item.product.compareAtPrice,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
        stock: item.product.stock,
      };
    });
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ items: [] });
  }
  const items = await fetchFormattedCart(user.id);
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    // Support merging guest cart array on login
    if (Array.isArray(body.mergeItems)) {
      for (const entry of body.mergeItems) {
        const product = await prisma.product.findUnique({ where: { id: entry.productId } });
        if (!product || !product.active || product.stock <= 0) continue;
        const size = String(entry.selectedSize || "");
        const color = String(entry.selectedColor || "");
        const qty = Math.max(1, Math.min(product.stock, Number(entry.quantity) || 1));

        const existing = await prisma.cartItem.findUnique({
          where: {
            userId_productId_selectedSize_selectedColor: {
              userId: user.id,
              productId: product.id,
              selectedSize: size,
              selectedColor: color,
            },
          },
        });

        if (existing) {
          await prisma.cartItem.update({
            where: { id: existing.id },
            data: { quantity: Math.min(product.stock, existing.quantity + qty) },
          });
        } else {
          await prisma.cartItem.create({
            data: {
              userId: user.id,
              productId: product.id,
              quantity: qty,
              selectedSize: size,
              selectedColor: color,
            },
          });
        }
      }
      const items = await fetchFormattedCart(user.id);
      return NextResponse.json({ items });
    }

    const { productId, quantity = 1, selectedSize = "", selectedColor = "" } = body;
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !product.active) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    if (product.stock < 1) {
      return NextResponse.json({ error: "Product is out of stock." }, { status: 400 });
    }

    const existing = await prisma.cartItem.findUnique({
      where: {
        userId_productId_selectedSize_selectedColor: {
          userId: user.id,
          productId,
          selectedSize,
          selectedColor,
        },
      },
    });

    if (existing) {
      const nextQty = Math.min(product.stock, existing.quantity + Number(quantity));
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: nextQty },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          userId: user.id,
          productId,
          quantity: Math.min(product.stock, Math.max(1, Number(quantity))),
          selectedSize,
          selectedColor,
        },
      });
    }

    const items = await fetchFormattedCart(user.id);
    return NextResponse.json({ items });
  } catch (err) {
    console.error("Cart POST error:", err);
    return NextResponse.json({ error: "Could not update cart." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { itemId, quantity } = await req.json();
  const existing = await prisma.cartItem.findFirst({
    where: { id: itemId, userId: user.id },
    include: { product: true },
  });
  if (!existing) return NextResponse.json({ error: "Cart item not found." }, { status: 404 });

  if (Number(quantity) <= 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    const clamped = Math.min(existing.product.stock, Math.max(1, Number(quantity)));
    await prisma.cartItem.update({ where: { id: itemId }, data: { quantity: clamped } });
  }

  const items = await fetchFormattedCart(user.id);
  return NextResponse.json({ items });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const itemId = searchParams.get("itemId");

  if (itemId) {
    await prisma.cartItem.deleteMany({ where: { id: itemId, userId: user.id } });
  } else {
    await prisma.cartItem.deleteMany({ where: { userId: user.id } });
  }

  const items = await fetchFormattedCart(user.id);
  return NextResponse.json({ items });
}
