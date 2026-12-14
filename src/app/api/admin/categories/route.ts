import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/admin-guard";

export async function GET() {
  const { error } = await requireAdminUser();
  if (error) return error;

  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return NextResponse.json({ categories });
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

    const category = await prisma.category.create({
      data: {
        name: body.name,
        slug,
        description: body.description || "",
        imageUrl:
          body.imageUrl ||
          "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
        featured: body.featured !== undefined ? Boolean(body.featured) : true,
        sortOrder: Number(body.sortOrder ?? 0),
      },
      include: { _count: { select: { products: true } } },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error("Create category error:", err);
    return NextResponse.json({ error: "Could not create category." }, { status: 400 });
  }
}
