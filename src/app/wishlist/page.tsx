"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductDTO } from "@/lib/types";
import ProductCard from "@/components/ProductCard";

export default function WishlistPage() {
  const { user, wishlistIds } = useStore();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWishlist() {
      setLoading(true);
      try {
        if (user) {
          const res = await fetch("/api/wishlist", { cache: "no-store" });
          const data = await res.json();
          setProducts(data.items || []);
        } else {
          // For guest users, fetch full catalog and filter by saved wishlist IDs
          const res = await fetch("/api/products?limit=50");
          const data = await res.json();
          const all: ProductDTO[] = data.products || [];
          setProducts(all.filter((p) => wishlistIds.includes(p.id)));
        }
      } finally {
        setLoading(false);
      }
    }
    loadWishlist();
  }, [user, wishlistIds]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between pb-6 border-b border-stone-200 dark:border-stone-800 mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Saved Wishlist</h1>
          <p className="text-sm text-stone-500 mt-1">
            {products.length} {products.length === 1 ? "item" : "items"} saved for later
          </p>
        </div>
        <Link
          href="/shop"
          className="text-sm font-semibold text-brand-600 hover:underline flex items-center gap-1"
        >
          Continue Shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[4/5] rounded-2xl bg-stone-200 dark:bg-stone-800 animate-pulse"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
          <Heart className="w-10 h-10 text-stone-400 mx-auto" />
          <h2 className="font-display text-2xl font-bold">Your wishlist is empty</h2>
          <p className="text-sm text-stone-500 max-w-md mx-auto">
            Tap the heart icon on any product to save your favorites here.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-semibold"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
