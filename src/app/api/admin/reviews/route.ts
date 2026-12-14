import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/admin-guard";

export async function GET() {
  const { error } = await requireAdminUser();
  if (error) return error;

  const reviews = await prisma.review.findMany({
    include: {
      product: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ reviews });
}
