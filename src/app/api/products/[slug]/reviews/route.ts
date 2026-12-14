import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().min(2).max(120),
  comment: z.string().min(5).max(1000),
  authorName: z.string().min(2).max(60).optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await prisma.product.findUnique({ where: { slug } });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to leave a product review." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid review" },
        { status: 400 }
      );
    }

    const hasPurchased = await prisma.orderItem.findFirst({
      where: {
        productId: product.id,
        order: { userId: user.id },
      },
    });

    const review = await prisma.review.create({
      data: {
        productId: product.id,
        userId: user.id,
        authorName: parsed.data.authorName || user.name,
        rating: parsed.data.rating,
        title: parsed.data.title,
        comment: parsed.data.comment,
        verifiedPurchase: Boolean(hasPurchased),
        approved: true,
      },
    });

    const stats = await prisma.review.aggregate({
      where: { productId: product.id, approved: true },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await prisma.product.update({
      where: { id: product.id },
      data: {
        ratingAvg: Math.round(((stats._avg.rating || 0) + Number.EPSILON) * 10) / 10,
        reviewCount: stats._count.rating,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    console.error("Create review error:", err);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}
