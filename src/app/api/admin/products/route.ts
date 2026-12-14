import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/admin-guard";
import { serializeProduct } from "@/lib/types";

export async function GET() {
  const { error } = await requireAdminUser();
  if (error) return error;

  const products = await prisma.product.findMany({
    include: { category: { select: { id: true, name: true, slug: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products: products.map(serializeProduct) });
}

export async function POST(req: NextRequest) {
  const { error } = await requireAdminUser();
  if (error) return error;

  try {
    const body = await req.json();
    const slug =
      body.slug?.trim() ||
      String(body.name || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const product = await prisma.product.create({
      data: {
        name: body.name,
        slug,
        sku: body.sku || `VLR-${Date.now().toString().slice(-6)}`,
        shortDescription: body.shortDescription || body.name,
        description: body.description || "",
        price: Number(body.price),
        compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : null,
        brand: body.brand || "VELORA",
        categoryId: body.categoryId,
        images: JSON.stringify(Array.isArray(body.images) ? body.images : []),
        sizes: JSON.stringify(Array.isArray(body.sizes) ? body.sizes : []),
        colors: JSON.stringify(Array.isArray(body.colors) ? body.colors : []),
        tags: JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
        stock: Number(body.stock ?? 0),
        isFeatured: Boolean(body.isFeatured),
        isTrending: Boolean(body.isTrending),
        isBestSeller: Boolean(body.isBestSeller),
        isNewArrival: Boolean(body.isNewArrival),
        active: body.active !== undefined ? Boolean(body.active) : true,
      },
      include: { category: { select: { id: true, name: true, slug: true } } },
    });

    return NextResponse.json({ product: serializeProduct(product) }, { status: 201 });
  } catch (err) {
    console.error("Admin product create error:", err);
    return NextResponse.json(
      { error: "Could not create product. Check unique slug/SKU and fields." },
      { status: 400 }
    );
  }
}
