import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/types";
import ProductDetailClient from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return { title: "Product Not Found" };

  return {
    title: product.name,
    description: product.shortDescription,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const raw = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      reviews: {
        where: { approved: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!raw || !raw.active) {
    notFound();
  }

  const relatedRaw = await prisma.product.findMany({
    where: {
      active: true,
      categoryId: raw.categoryId,
      id: { not: raw.id },
    },
    take: 4,
    orderBy: { ratingAvg: "desc" },
    include: { category: { select: { id: true, name: true, slug: true } } },
  });

  return (
    <ProductDetailClient
      product={serializeProduct(raw)}
      initialReviews={raw.reviews.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      }))}
      relatedProducts={relatedRaw.map(serializeProduct)}
    />
  );
}
