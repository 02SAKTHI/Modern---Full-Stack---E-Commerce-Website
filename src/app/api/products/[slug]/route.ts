import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/types";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        reviews: {
          where: { approved: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!product || !product.active) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const relatedRaw = await prisma.product.findMany({
      where: {
        active: true,
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      take: 4,
      orderBy: { ratingAvg: "desc" },
      include: { category: { select: { id: true, name: true, slug: true } } },
    });

    return NextResponse.json({
      product: serializeProduct(product),
      reviews: product.reviews,
      relatedProducts: relatedRaw.map(serializeProduct),
    });
  } catch (err) {
    console.error("Product detail error:", err);
    return NextResponse.json({ error: "Failed to load product." }, { status: 500 });
  }
}
