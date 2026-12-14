import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { products: { where: { active: true } } } },
      },
    });
    return NextResponse.json({ categories });
  } catch (err) {
    console.error("Categories GET error:", err);
    return NextResponse.json({ error: "Failed to load categories." }, { status: 500 });
  }
}
