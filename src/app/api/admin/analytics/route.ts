import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/admin-guard";
import { roundCurrency } from "@/lib/pricing";

export async function GET() {
  const { error } = await requireAdminUser();
  if (error) return error;

  const [orders, totalCustomers, totalProducts, lowStockProducts, categories, recentReviews] =
    await Promise.all([
      prisma.order.findMany({
        include: { items: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.product.count({ where: { active: true } }),
      prisma.product.findMany({
        where: { stock: { lte: 15 }, active: true },
        orderBy: { stock: "asc" },
        take: 8,
        select: { id: true, name: true, sku: true, stock: true, price: true },
      }),
      prisma.category.findMany({
        include: {
          _count: { select: { products: true } },
        },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.review.count(),
    ]);

  const nonCancelled = orders.filter((o) => o.status !== "CANCELLED");
  const totalRevenue = roundCurrency(nonCancelled.reduce((sum, o) => sum + o.total, 0));
  const averageOrderValue =
    nonCancelled.length > 0 ? roundCurrency(totalRevenue / nonCancelled.length) : 0;

  // Group revenue by status
  const ordersByStatus: Record<string, number> = {};
  for (const o of orders) {
    ordersByStatus[o.status] = (ordersByStatus[o.status] || 0) + 1;
  }

  // Build 7-day sales chart data + historical buckets
  const now = new Date();
  const dailyRevenue: { label: string; revenue: number; orders: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(now);
    day.setDate(now.getDate() - i);
    const key = day.toISOString().slice(0, 10);
    const label = day.toLocaleDateString("en-US", { weekday: "short" });
    const dayOrders = nonCancelled.filter(
      (o) => o.createdAt.toISOString().slice(0, 10) === key
    );
    dailyRevenue.push({
      label,
      revenue: roundCurrency(dayOrders.reduce((s, o) => s + o.total, 0)),
      orders: dayOrders.length,
    });
  }

  // Top selling products by quantity & revenue
  const productPerf: Record<
    string,
    { name: string; sku: string; units: number; revenue: number }
  > = {};
  for (const order of nonCancelled) {
    for (const item of order.items) {
      const k = item.sku;
      if (!productPerf[k]) {
        productPerf[k] = { name: item.productName, sku: item.sku, units: 0, revenue: 0 };
      }
      productPerf[k].units += item.quantity;
      productPerf[k].revenue = roundCurrency(
        productPerf[k].revenue + item.price * item.quantity
      );
    }
  }
  const topProducts = Object.values(productPerf)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return NextResponse.json({
    kpis: {
      totalRevenue,
      totalOrders: orders.length,
      totalCustomers,
      totalProducts,
      averageOrderValue,
      totalReviews: recentReviews,
    },
    ordersByStatus,
    dailyRevenue,
    topProducts,
    lowStockProducts,
    categories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      productCount: c._count.products,
    })),
    recentOrders: orders.slice(0, 6),
  });
}
