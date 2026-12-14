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
  const existing = await prisma.coupon.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Coupon not found" }, { status: 404 });

  const coupon = await prisma.coupon.update({
    where: { id },
    data: {
      active: body.active !== undefined ? Boolean(body.active) : existing.active,
      description: body.description ?? existing.description,
      discountValue:
        body.discountValue !== undefined ? Number(body.discountValue) : existing.discountValue,
      minOrderAmount:
        body.minOrderAmount !== undefined ? Number(body.minOrderAmount) : existing.minOrderAmount,
    },
  });

  return NextResponse.json({ coupon });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminUser();
  if (error) return error;

  const { id } = await context.params;
  await prisma.coupon.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
