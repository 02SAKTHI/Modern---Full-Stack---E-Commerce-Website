import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/admin-guard";
import { serializeProduct } from "@/lib/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminUser();
  if (error) return error;

  const { id } = await context.params;
  const body = await req.json();

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const updated = await prisma.product.update({
    where: { id },
    data: {
      name: body.name ?? existing.name,
      slug: body.slug ?? existing.slug,
      sku: body.sku ?? existing.sku,
      shortDescription: body.shortDescription ?? existing.shortDescription,
      description: body.description ?? existing.description,
      price: body.price !== undefined ? Number(body.price) : existing.price,
      compareAtPrice:
        body.compareAtPrice !== undefined
          ? body.compareAtPrice
            ? Number(body.compareAtPrice)
            : null
          : existing.compareAtPrice,
      brand: body.brand ?? existing.brand,
      categoryId: body.categoryId ?? existing.categoryId,
      images: body.images !== undefined ? JSON.stringify(body.images) : existing.images,
      sizes: body.sizes !== undefined ? JSON.stringify(body.sizes) : existing.sizes,
      colors: body.colors !== undefined ? JSON.stringify(body.colors) : existing.colors,
      tags: body.tags !== undefined ? JSON.stringify(body.tags) : existing.tags,
      stock: body.stock !== undefined ? Number(body.stock) : existing.stock,
      isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured,
      isTrending: body.isTrending !== undefined ? Boolean(body.isTrending) : existing.isTrending,
      isBestSeller:
        body.isBestSeller !== undefined ? Boolean(body.isBestSeller) : existing.isBestSeller,
      isNewArrival:
        body.isNewArrival !== undefined ? Boolean(body.isNewArrival) : existing.isNewArrival,
      active: body.active !== undefined ? Boolean(body.active) : existing.active,
    },
    include: { category: { select: { id: true, name: true, slug: true } } },
  });

  return NextResponse.json({ product: serializeProduct(updated) });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminUser();
  if (error) return error;

  const { id } = await context.params;
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
