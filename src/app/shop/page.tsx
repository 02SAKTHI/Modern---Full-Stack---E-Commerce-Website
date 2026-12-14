"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { CategoryDTO, ProductDTO } from "@/lib/types";

function ShopCatalogInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [flag, setFlag] = useState(searchParams.get("flag") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "featured");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [inStock, setInStock] = useState(searchParams.get("inStock") === "true");
  const [page, setPage] = useState(Number(searchParams.get("page") || "1"));

  // Sync URL query params if user clicks navbar links
  useEffect(() => {
    setQ(searchParams.get("q") || "");
    setCategory(searchParams.get("category") || "all");
    setFlag(searchParams.get("flag") || "");
    setSort(searchParams.get("sort") || "featured");
    setPage(Number(searchParams.get("page") || "1"));
  }, [searchParams]);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (category && category !== "all") params.set("category", category);
      if (flag) params.set("flag", flag);
      if (sort) params.set("sort", sort);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (inStock) params.set("inStock", "true");
      params.set("page", String(page));
      params.set("limit", "12");

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();
      setProducts(data.products || []);
      setTotal(data.pagination?.total || 0);
      setTotalPages(data.pagination?.totalPages || 1);
    } finally {
      setLoading(false);
    }
  }, [q, category, flag, sort, minPrice, maxPrice, inStock, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const resetFilters = () => {
    setQ("");
    setCategory("all");
    setFlag("");
    setSort("featured");
    setMinPrice("");
    setMaxPrice("");
    setInStock(false);
    setPage(1);
    router.push("/shop");
  };

  const flagTabs = [
    { label: "All", value: "" },
    { label: "New Arrivals", value: "new" },
    { label: "Best Sellers", value: "bestseller" },
    { label: "Trending", value: "trending" },
    { label: "Special Offers", value: "deals" },
  ];

  const FilterPanel = (
    <div className="space-y-6">
      {/* Search inside filters */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-2">
          Keyword Search
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search items..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
          />
        </div>
      </div>

      {/* Categories */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-2.5">
          Category
        </label>
        <div className="space-y-1.5">
          <button
            onClick={() => {
              setCategory("all");
              setPage(1);
            }}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${
              category === "all"
                ? "bg-stone-900 dark:bg-white text-white dark:text-stone-900 font-semibold"
                : "hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setCategory(cat.slug);
                setPage(1);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors ${
                category === cat.slug
                  ? "bg-stone-900 dark:bg-white text-white dark:text-stone-900 font-semibold"
                  : "hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs opacity-70">{cat._count?.products ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-2.5">
          Price Range ($)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-sm rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-sm rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800"
          />
        </div>
      </div>

      {/* Availability */}
      <label className="flex items-center gap-2.5 text-sm cursor-pointer select-none">
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => {
            setInStock(e.target.checked);
            setPage(1);
          }}
          className="rounded border-stone-300 text-brand-600 focus:ring-brand-500"
        />
        <span>In stock only</span>
      </label>

      <button
        onClick={resetFilters}
        className="w-full py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-stone-200 dark:border-stone-800">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Shop Collection</h1>
          <p className="text-sm text-stone-500 mt-1">
            Showing {products.length} of {total} curated items
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm font-medium"
          >
            <Filter className="w-4 h-4" /> Filters
          </button>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-stone-400" />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort products"
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm font-medium focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest Arrivals</option>
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quick Collection Pills */}
      <div className="flex items-center gap-2 overflow-x-auto py-4">
        {flagTabs.map((t) => (
          <button
            key={t.label}
            onClick={() => {
              setFlag(t.value);
              setPage(1);
            }}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              flag === t.value
                ? "bg-brand-600 text-white"
                : "bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-8 mt-4">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
            {FilterPanel}
          </div>
        </aside>

        {/* Mobile Filter Modal */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-black/50"
            />
            <div className="relative z-10 w-80 max-w-full bg-white dark:bg-stone-950 h-full p-6 overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-lg">Filters</h2>
                <button onClick={() => setMobileFiltersOpen(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              {FilterPanel}
            </div>
          </div>
        )}

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-stone-200 dark:bg-stone-800 animate-pulse aspect-[4/5]"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
              <h3 className="font-display text-2xl font-bold mb-2">No matching products</h3>
              <p className="text-sm text-stone-500 mb-6">
                Try clearing some filters or searching for a different keyword.
              </p>
              <button
                onClick={resetFilters}
                className="px-6 py-2.5 rounded-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const p = idx + 1;
                    return (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={`w-10 h-10 rounded-full text-sm font-semibold transition-colors ${
                          page === p
                            ? "bg-stone-900 dark:bg-white text-white dark:text-stone-900"
                            : "bg-stone-100 dark:bg-stone-800 hover:bg-stone-200"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-stone-500">
          Loading collection...
        </div>
      }
    >
      <ShopCatalogInner />
    </Suspense>
  );
}
