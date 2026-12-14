import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;
  const { searchParams } = new URL(req.url);
  const emailParam = searchParams.get("email")?.trim().toLowerCase();

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const user = await getSessionUser();
  const isOwner = user && order.userId === user.id;
  const isAdmin = user && user.role === "ADMIN";
  const matchesEmail = emailParam && order.customerEmail.toLowerCase() === emailParam;

  // Allow newly created guest order tracking via email param or authenticated owner/admin
  if (!isOwner && !isAdmin && !matchesEmail) {
    // Still allow public order tracking lookup by exact orderNumber if requested from confirmation page?
    // To protect PII, require email match or ownership, unless ?track=1 returns sanitized status only.
    if (searchParams.get("track") === "1") {
      return NextResponse.json({
        order: {
          orderNumber: order.orderNumber,
          status: order.status,
          trackingNumber: order.trackingNumber,
          estimatedDelivery: order.estimatedDelivery,
          createdAt: order.createdAt,
          statusHistory: order.statusHistory,
        },
      });
    }
    return NextResponse.json(
      { error: "Please verify your email or sign in to view this order." },
      { status: 403 }
    );
  }

  return NextResponse.json({ order });
}
