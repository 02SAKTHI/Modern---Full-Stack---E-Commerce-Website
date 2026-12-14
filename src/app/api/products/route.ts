import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/types";
import { Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const flag = searchParams.get("flag")?.trim() || "";
    const sort = searchParams.get("sort")?.trim() || "featured";
    const minPrice = parseFloat(searchParams.get("minPrice") || "");
    const maxPrice = parseFloat(searchParams.get("maxPrice") || "");
    const inStock = searchParams.get("inStock") === "true";
    const suggest = searchParams.get("suggest") === "true";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "12", 10)));

    const where: Prisma.ProductWhereInput = { active: true };

    if (q) {
      where.OR = [
        { name: { contains: q } },
        { shortDescription: { contains: q } },
        { description: { contains: q } },
        { brand: { contains: q } },
        { tags: { contains: q } },
      ];
    }

    if (category && category !== "all") {
      where.category = { slug: category };
    }

    if (flag === "featured") where.isFeatured = true;
    if (flag === "trending") where.isTrending = true;
    if (flag === "bestseller") where.isBestSeller = true;
    if (flag === "new") where.isNewArrival = true;
    if (flag === "deals") where.compareAtPrice = { not: null };

    if (!Number.isNaN(minPrice) || !Number.isNaN(maxPrice)) {
      where.price = {};
      if (!Number.isNaN(minPrice)) where.price.gte = minPrice;
      if (!Number.isNaN(maxPrice)) where.price.lte = maxPrice;
    }

    if (inStock) {
      where.stock = { gt: 0 };
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput[] = [
      { isFeatured: "desc" },
      { createdAt: "desc" },
    ];
    if (sort === "price_asc") orderBy = [{ price: "asc" }];
    if (sort === "price_desc") orderBy = [{ price: "desc" }];
    if (sort === "rating") orderBy = [{ ratingAvg: "desc" }, { reviewCount: "desc" }];
    if (sort === "newest") orderBy = [{ createdAt: "desc" }];
    if (sort === "popular") orderBy = [{ isBestSeller: "desc" }, { reviewCount: "desc" }];

    if (suggest) {
      const suggestions = await prisma.product.findMany({
        where,
        take: 6,
        orderBy,
        include: { category: { select: { id: true, name: true, slug: true } } },
      });
      return NextResponse.json({
        products: suggestions.map(serializeProduct),
      });
    }

    const [total, rawProducts] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: { category: { select: { id: true, name: true, slug: true } } },
      }),
    ]);

    return NextResponse.json({
      products: rawProducts.map(serializeProduct),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error("Products GET error:", err);
    return NextResponse.json({ error: "Failed to fetch products." }, { status: 500 });
  }
}
