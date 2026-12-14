import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/admin-guard";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminUser();
  if (error) return error;

  const { id } = await context.params;
  const body = await req.json();

  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const nextStatus = body.status ?? existing.status;
  const statusChanged = nextStatus !== existing.status;

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status: nextStatus,
      paymentStatus: body.paymentStatus ?? existing.paymentStatus,
      trackingNumber: body.trackingNumber ?? existing.trackingNumber,
      estimatedDelivery: body.estimatedDelivery ?? existing.estimatedDelivery,
      ...(statusChanged
        ? {
            statusHistory: {
              create: {
                status: nextStatus,
                message:
                  body.trackingMessage || `Order status updated to ${nextStatus}`,
                location: body.trackingLocation || "VELORA Fulfillment Hub",
              },
            },
          }
        : {}),
    },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "asc" } },
    },
  });

  return NextResponse.json({ order: updated });
}
