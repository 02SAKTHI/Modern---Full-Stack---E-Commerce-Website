"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  DollarSign,
  FolderTree,
  MessageSquare,
  Package,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CategoryDTO, formatCurrency, formatDate, ProductDTO } from "@/lib/types";
import AdminProductModal from "@/components/admin/AdminProductModal";

type AdminTab =
  | "overview"
  | "products"
  | "categories"
  | "orders"
  | "customers"
  | "coupons"
  | "reviews";

interface AnalyticsData {
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    averageOrderValue: number;
    totalReviews: number;
  };
  ordersByStatus: Record<string, number>;
  dailyRevenue: { label: string; revenue: number; orders: number }[];
  topProducts: { name: string; sku: string; units: number; revenue: number }[];
  lowStockProducts: { id: string; name: string; sku: string; stock: number; price: number }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    customerName: string;
    total: number;
    status: string;
    createdAt: string;
  }[];
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  trackingNumber: string | null;
  total: number;
  createdAt: string;
  items: { id: string; productName: string; quantity: number }[];
}

interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  role: string;
  emailVerified: boolean;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

interface AdminCoupon {
  id: string;
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  minOrderAmount: number;
  usedCount: number;
  usageLimit: number | null;
  active: boolean;
}

interface AdminReview {
  id: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  approved: boolean;
  createdAt: string;
  product: { name: string; slug: string };
}

export default function AdminDashboardPage() {
  const { user, authLoading, showToast } = useStore();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);

  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
    imageUrl:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  });

  const [newCoupon, setNewCoupon] = useState({
    code: "",
    description: "",
    discountType: "PERCENTAGE",
    discountValue: "15",
    minOrderAmount: "50",
    maxDiscount: "100",
  });

  const loadAll = useCallback(async () => {
    if (!user || user.role !== "ADMIN") return;
    const [anRes, pRes, catRes, ordRes, custRes, coupRes, revRes] = await Promise.all([
      fetch("/api/admin/analytics"),
      fetch("/api/admin/products"),
      fetch("/api/admin/categories"),
      fetch("/api/admin/orders"),
      fetch("/api/admin/customers"),
      fetch("/api/admin/coupons"),
      fetch("/api/admin/reviews"),
    ]);

    if (anRes.ok) setAnalytics(await anRes.json());
    if (pRes.ok) setProducts((await pRes.json()).products || []);
    if (catRes.ok) setCategories((await catRes.json()).categories || []);
    if (ordRes.ok) setOrders((await ordRes.json()).orders || []);
    if (custRes.ok) setCustomers((await custRes.json()).customers || []);
    if (coupRes.ok) setCoupons((await coupRes.json()).coupons || []);
    if (revRes.ok) setReviews((await revRes.json()).reviews || []);
  }, [user]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (authLoading) {
    return <div className="p-16 text-center text-stone-500">Verifying admin session...</div>;
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <ShieldCheck className="w-12 h-12 text-brand-600 mx-auto" />
        <h1 className="font-display text-3xl font-bold">Admin Portal Restricted</h1>
        <p className="text-sm text-stone-500">
          Sign in with an administrator account (e.g.{" "}
          <code className="font-mono">admin@velora.shop</code> /{" "}
          <code className="font-mono">Admin@123</code>) to access analytics and store
          operations.
        </p>
        <Link
          href="/auth/login"
          className="inline-block px-6 py-3 rounded-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-semibold"
        >
          Sign In as Admin
        </Link>
      </div>
    );
  }

  const adjustStock = async (p: ProductDTO, delta: number) => {
    const nextStock = Math.max(0, p.stock + delta);
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: nextStock }),
    });
    if (res.ok) {
      loadAll();
      showToast(`Updated ${p.name} stock to ${nextStock}`);
    }
  };

  const deleteProduct = async (id: string) => {
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    loadAll();
    showToast("Product deleted", "info");
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCategory),
    });
    if (res.ok) {
      setNewCategory({ name: "", description: "", imageUrl: newCategory.imageUrl });
      loadAll();
      showToast("Category created!");
    }
  };

  const deleteCategory = async (id: string) => {
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Cannot delete category", "error");
    } else {
      loadAll();
      showToast("Category removed", "info");
    }
  };

  const updateOrderStatus = async (
    orderId: string,
    status: string,
    paymentStatus?: string
  ) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, ...(paymentStatus ? { paymentStatus } : {}) }),
    });
    if (res.ok) {
      loadAll();
      showToast(`Order updated to ${status}`);
    }
  };

  const toggleUserRole = async (c: AdminCustomer) => {
    const nextRole = c.role === "ADMIN" ? "CUSTOMER" : "ADMIN";
    const res = await fetch(`/api/admin/customers/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Could not update role", "error");
    } else {
      loadAll();
      showToast(`${c.name} is now ${nextRole}`);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCoupon),
    });
    if (res.ok) {
      setNewCoupon({
        code: "",
        description: "",
        discountType: "PERCENTAGE",
        discountValue: "15",
        minOrderAmount: "50",
        maxDiscount: "100",
      });
      loadAll();
      showToast("Coupon created!");
    }
  };

  const toggleCoupon = async (c: AdminCoupon) => {
    await fetch(`/api/admin/coupons/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !c.active }),
    });
    loadAll();
  };

  const deleteCoupon = async (id: string) => {
    await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    loadAll();
  };

  const toggleReviewApproval = async (r: AdminReview) => {
    await fetch(`/api/admin/reviews/${r.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved: !r.approved }),
    });
    loadAll();
    showToast(r.approved ? "Review hidden" : "Review approved");
  };

  const deleteReview = async (id: string) => {
    await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    loadAll();
    showToast("Review deleted", "info");
  };

  const maxChartRev = Math.max(
    100,
    ...(analytics?.dailyRevenue.map((d) => d.revenue) || [100])
  );

  const navTabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview & Analytics", icon: BarChart3 },
    { id: "products", label: `Products (${products.length})`, icon: Package },
    { id: "categories", label: `Categories (${categories.length})`, icon: FolderTree },
    { id: "orders", label: `Orders (${orders.length})`, icon: ShoppingCart },
    { id: "customers", label: `Customers (${customers.length})`, icon: Users },
    { id: "coupons", label: `Coupons (${coupons.length})`, icon: Tag },
    { id: "reviews", label: `Reviews (${reviews.length})`, icon: MessageSquare },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
            VELORA Operations Suite
          </span>
          <h1 className="font-display text-3xl font-bold mt-0.5">Admin Dashboard</h1>
        </div>
        <button
          onClick={() => {
            setEditingProduct(null);
            setProductModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-md"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-stone-200 dark:border-stone-800">
        {navTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              tab === t.id
                ? "bg-stone-900 dark:bg-white text-white dark:text-stone-900"
                : "text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW & ANALYTICS */}
      {tab === "overview" && analytics && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                label: "Total Revenue",
                value: formatCurrency(analytics.kpis.totalRevenue),
                sub: `Avg order ${formatCurrency(analytics.kpis.averageOrderValue)}`,
                icon: DollarSign,
              },
              {
                label: "Total Orders",
                value: String(analytics.kpis.totalOrders),
                sub: `${analytics.ordersByStatus.DELIVERED || 0} delivered`,
                icon: ShoppingCart,
              },
              {
                label: "Total Customers",
                value: String(analytics.kpis.totalCustomers),
                sub: "Registered accounts",
                icon: Users,
              },
              {
                label: "Active Catalog",
                value: String(analytics.kpis.totalProducts),
                sub: `${analytics.lowStockProducts.length} low-stock alerts`,
                icon: Package,
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2"
              >
                <div className="flex items-center justify-between text-stone-400">
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    {kpi.label}
                  </span>
                  <kpi.icon className="w-4 h-4 text-brand-600" />
                </div>
                <p className="text-2xl sm:text-3xl font-bold">{kpi.value}</p>
                <p className="text-xs text-stone-500">{kpi.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* 7-Day Sales Chart */}
            <div className="lg:col-span-7 p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-6">
              <div>
                <h2 className="font-display text-lg font-bold">7-Day Sales Performance</h2>
                <p className="text-xs text-stone-500">Daily order revenue across all channels</p>
              </div>
              <div className="h-52 flex items-end gap-3 pt-6">
                {analytics.dailyRevenue.map((day) => {
                  const pct = Math.max(6, Math.round((day.revenue / maxChartRev) * 100));
                  return (
                    <div
                      key={day.label}
                      className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                    >
                      <span className="text-[10px] font-semibold text-stone-500">
                        {day.revenue > 0 ? `$${Math.round(day.revenue)}` : "$0"}
                      </span>
                      <div className="w-full max-w-[44px] flex-1 flex items-end">
                        <div
                          className="w-full rounded-t-xl bg-brand-600/85 hover:bg-brand-500 transition-all"
                          style={{ height: `${pct}%` }}
                          title={`${day.label}: ${formatCurrency(day.revenue)} (${day.orders} orders)`}
                        />
                      </div>
                      <span className="text-xs font-medium text-stone-500">{day.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Products & Low Stock */}
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
                <h2 className="font-display text-lg font-bold">Top Performing Products</h2>
                {analytics.topProducts.map((tp) => (
                  <div
                    key={tp.sku}
                    className="flex items-center justify-between text-xs py-2 border-b last:border-b-0 border-stone-100 dark:border-stone-800"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-semibold truncate">{tp.name}</p>
                      <p className="text-stone-400">{tp.units} units sold</p>
                    </div>
                    <span className="font-bold">{formatCurrency(tp.revenue)}</span>
                  </div>
                ))}
              </div>

              <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
                <h2 className="font-display text-lg font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Low Inventory Alerts
                </h2>
                {analytics.lowStockProducts.length === 0 ? (
                  <p className="text-xs text-stone-500">All SKUs have healthy stock levels.</p>
                ) : (
                  analytics.lowStockProducts.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-xs py-1.5"
                    >
                      <span className="truncate font-medium">{item.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                        {item.stock} left
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. PRODUCTS & INVENTORY */}
      {tab === "products" && (
        <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 dark:bg-stone-800/60 text-xs uppercase text-stone-500">
                <tr>
                  <th className="py-3.5 px-5 text-left">Product</th>
                  <th className="py-3.5 px-4 text-left">Category</th>
                  <th className="py-3.5 px-4 text-right">Price</th>
                  <th className="py-3.5 px-4 text-center">Inventory</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50/70 dark:hover:bg-stone-800/30">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="w-11 h-11 rounded-xl object-cover bg-stone-100"
                        />
                        <div>
                          <p className="font-semibold">{p.name}</p>
                          <p className="text-xs font-mono text-stone-400">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-stone-500">
                      {p.category?.name}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold">
                      {formatCurrency(p.price)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => adjustStock(p, -1)}
                          className="w-6 h-6 rounded-md border border-stone-300 dark:border-stone-700 text-xs font-bold"
                        >
                          -
                        </button>
                        <span
                          className={`min-w-[28px] text-center font-bold text-xs ${
                            p.stock <= 10 ? "text-amber-600" : ""
                          }`}
                        >
                          {p.stock}
                        </span>
                        <button
                          onClick={() => adjustStock(p, 1)}
                          className="w-6 h-6 rounded-md border border-stone-300 dark:border-stone-700 text-xs font-bold"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-2">
                      <button
                        onClick={() => {
                          setEditingProduct(p);
                          setProductModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 text-xs font-semibold hover:bg-stone-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. CATEGORIES */}
      {tab === "categories" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateCategory}
            className="lg:col-span-4 p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4 h-fit"
          >
            <h2 className="font-display text-lg font-bold">New Category</h2>
            <input
              required
              placeholder="Category Name"
              value={newCategory.name}
              onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            />
            <input
              placeholder="Description"
              value={newCategory.description}
              onChange={(e) =>
                setNewCategory({ ...newCategory, description: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            />
            <input
              required
              placeholder="Image URL"
              value={newCategory.imageUrl}
              onChange={(e) =>
                setNewCategory({ ...newCategory, imageUrl: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs font-semibold"
            >
              Create Category
            </button>
          </form>

          <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center gap-4"
              >
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">{cat.name}</p>
                  <p className="text-xs text-stone-500">
                    {cat._count?.products ?? 0} products &bull; /{cat.slug}
                  </p>
                </div>
                <button
                  onClick={() => deleteCategory(cat.id)}
                  className="p-2 text-stone-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. ORDERS */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div
              key={ord.id}
              className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <Link
                    href={`/orders/${ord.orderNumber}`}
                    className="font-mono font-bold text-sm text-brand-600 hover:underline"
                  >
                    {ord.orderNumber}
                  </Link>
                  <span className="text-xs text-stone-500">{formatDate(ord.createdAt)}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 font-medium">
                    {ord.paymentMethod} ({ord.paymentStatus})
                  </span>
                </div>
                <p className="text-xs text-stone-600 dark:text-stone-300">
                  {ord.customerName} ({ord.customerEmail}) &bull;{" "}
                  {ord.items.map((i) => `${i.productName} ×${i.quantity}`).join(", ")}
                </p>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-bold text-sm">{formatCurrency(ord.total)}</span>
                <select
                  value={ord.status}
                  onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-semibold"
                >
                  {["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    )
                  )}
                </select>
                <select
                  value={ord.paymentStatus}
                  onChange={(e) => updateOrderStatus(ord.id, ord.status, e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-semibold"
                >
                  {["PENDING", "PAID", "REFUNDED", "FAILED"].map((ps) => (
                    <option key={ps} value={ps}>
                      Pay: {ps}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. CUSTOMERS */}
      {tab === "customers" && (
        <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 dark:bg-stone-800/60 text-xs uppercase text-stone-500">
                <tr>
                  <th className="py-3.5 px-5 text-left">Customer</th>
                  <th className="py-3.5 px-4 text-left">Role</th>
                  <th className="py-3.5 px-4 text-center">Orders</th>
                  <th className="py-3.5 px-4 text-right">Lifetime Spend</th>
                  <th className="py-3.5 px-5 text-right">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3.5 px-5">
                      <p className="font-semibold">{c.name}</p>
                      <p className="text-xs text-stone-500">{c.email}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          c.role === "ADMIN"
                            ? "bg-brand-100 text-brand-800"
                            : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300"
                        }`}
                      >
                        {c.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">{c.orderCount}</td>
                    <td className="py-3.5 px-4 text-right font-semibold">
                      {formatCurrency(c.totalSpent)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => toggleUserRole(c)}
                        className="px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 text-xs font-semibold hover:bg-stone-200"
                      >
                        Toggle Role
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. COUPONS */}
      {tab === "coupons" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-4 p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4 h-fit"
          >
            <h2 className="font-display text-lg font-bold">Create Promo Code</h2>
            <input
              required
              placeholder="Code (e.g. SPRING20)"
              value={newCoupon.code}
              onChange={(e) =>
                setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })
              }
              className="w-full px-3.5 py-2.5 text-sm font-mono uppercase rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            />
            <input
              required
              placeholder="Description"
              value={newCoupon.description}
              onChange={(e) =>
                setNewCoupon({ ...newCoupon, description: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newCoupon.discountType}
                onChange={(e) =>
                  setNewCoupon({ ...newCoupon, discountType: e.target.value })
                }
                className="px-3 py-2 text-xs rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed ($)</option>
              </select>
              <input
                type="number"
                required
                placeholder="Value"
                value={newCoupon.discountValue}
                onChange={(e) =>
                  setNewCoupon({ ...newCoupon, discountValue: e.target.value })
                }
                className="px-3 py-2 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
            </div>
            <input
              type="number"
              placeholder="Min Order ($)"
              value={newCoupon.minOrderAmount}
              onChange={(e) =>
                setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })
              }
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-xs font-semibold"
            >
              Launch Coupon
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-brand-600">
                      {c.code}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        c.active
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-stone-200 text-stone-600"
                      }`}
                    >
                      {c.active ? "ACTIVE" : "PAUSED"}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {c.description} &bull; Used {c.usedCount} times &bull; Min $
                    {c.minOrderAmount}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleCoupon(c)}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 text-xs font-semibold"
                  >
                    {c.active ? "Pause" : "Activate"}
                  </button>
                  <button
                    onClick={() => deleteCoupon(c.id)}
                    className="p-1.5 text-stone-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. REVIEWS */}
      {tab === "reviews" && (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm">{r.authorName}</span>
                  <div className="flex text-amber-500">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-xs text-stone-400">on {r.product.name}</span>
                </div>
                <p className="text-sm font-semibold">{r.title}</p>
                <p className="text-xs text-stone-500">{r.comment}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => toggleReviewApproval(r)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 ${
                    r.approved
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {r.approved ? "Approved" : "Hidden"}
                </button>
                <button
                  onClick={() => deleteReview(r.id)}
                  className="p-2 text-stone-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {productModalOpen && (
        <AdminProductModal
          product={editingProduct}
          categories={categories}
          onClose={() => setProductModalOpen(false)}
          onSaved={() => {
            setProductModalOpen(false);
            loadAll();
            showToast(editingProduct ? "Product updated!" : "Product created!");
          }}
        />
      )}
    </div>
  );
}
