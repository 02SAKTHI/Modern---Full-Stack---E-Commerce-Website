import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/admin-guard";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error, user } = await requireAdminUser();
  if (error) return error;

  const { id } = await context.params;
  const body = await req.json();

  if (id === user.id && body.role && body.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Cannot demote your own admin account." },
      { status: 400 }
    );
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      role: body.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
      emailVerified:
        body.emailVerified !== undefined ? Boolean(body.emailVerified) : undefined,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      emailVerified: true,
    },
  });

  return NextResponse.json({ customer: updated });
}
