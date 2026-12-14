import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/admin-guard";

async function syncProductRating(productId: string) {
  const stats = await prisma.review.aggregate({
    where: { productId, approved: true },
    _avg: { rating: true },
    _count: { rating: true },
  });
  await prisma.product.update({
    where: { id: productId },
    data: {
      ratingAvg: Math.round(((stats._avg.rating || 0) + Number.EPSILON) * 10) / 10,
      reviewCount: stats._count.rating,
    },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminUser();
  if (error) return error;

  const { id } = await context.params;
  const body = await req.json();

  const updated = await prisma.review.update({
    where: { id },
    data: { approved: Boolean(body.approved) },
  });

  await syncProductRating(updated.productId);
  return NextResponse.json({ review: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminUser();
  if (error) return error;

  const { id } = await context.params;
  const existing = await prisma.review.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Review not found" }, { status: 404 });

  await prisma.review.delete({ where: { id } });
  await syncProductRating(existing.productId);
  return NextResponse.json({ success: true });
}
