import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/admin-guard";

export async function GET() {
  const { error } = await requireAdminUser();
  if (error) return error;

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      emailVerified: true,
      createdAt: true,
      orders: {
        select: { id: true, total: true, status: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const customers = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    phone: u.phone,
    emailVerified: u.emailVerified,
    createdAt: u.createdAt,
    orderCount: u.orders.length,
    totalSpent: u.orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + o.total, 0),
  }));

  return NextResponse.json({ customers });
}
