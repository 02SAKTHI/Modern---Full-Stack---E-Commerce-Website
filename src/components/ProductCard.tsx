"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { formatCurrency, ProductDTO } from "@/lib/types";
import { useStore } from "@/context/StoreContext";

export default function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart, wishlistIds, toggleWishlist } = useStore();
  const [hovered, setHovered] = useState(false);

  const isWished = wishlistIds.includes(product.id);
  const hasDiscount =
    product.compareAtPrice !== null && product.compareAtPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100
      )
    : 0;

  const primaryImage = product.images[0] || "";
  const secondaryImage = product.images[1] || primaryImage;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      image: primaryImage,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      quantity: 1,
      selectedSize: product.sizes[0] || "",
      selectedColor: product.colors[0]?.name || "",
      stock: product.stock,
    });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/80 dark:border-stone-800 overflow-hidden hover:shadow-xl hover:border-stone-300 dark:hover:border-stone-700 transition-all duration-300 flex flex-col"
    >
      {/* Image Container */}
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/5] bg-stone-100 dark:bg-stone-800 overflow-hidden block"
      >
        <img
          src={hovered ? secondaryImage : primaryImage}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="px-2.5 py-1 rounded-full bg-brand-600 text-white text-[11px] font-bold tracking-wide shadow-sm">
              -{discountPct}%
            </span>
          )}
          {product.isNewArrival && (
            <span className="px-2.5 py-1 rounded-full bg-stone-900/90 dark:bg-white/90 text-white dark:text-stone-900 text-[11px] font-semibold">
              New
            </span>
          )}
          {product.stock === 0 && (
            <span className="px-2.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-semibold">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          onClick={handleWishlist}
          aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all shadow-sm ${
            isWished
              ? "bg-red-500 text-white"
              : "bg-white/85 dark:bg-stone-900/80 text-stone-700 dark:text-stone-200 hover:scale-110"
          }`}
        >
          <Heart className={`w-4 h-4 ${isWished ? "fill-current" : ""}`} />
        </button>

        {/* Quick Add Overlay */}
        {product.stock > 0 && (
          <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200">
            <button
              onClick={handleQuickAdd}
              className="w-full py-2.5 px-4 rounded-xl bg-stone-900/95 dark:bg-white/95 text-white dark:text-stone-900 text-xs font-semibold flex items-center justify-center gap-2 shadow-lg hover:bg-brand-600 dark:hover:bg-brand-500 dark:hover:text-white transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Quick Add
            </button>
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-stone-500 mb-1">
            <span className="truncate">{product.category?.name || product.brand}</span>
            <div className="flex items-center gap-1 text-amber-500 shrink-0">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span className="font-semibold text-stone-700 dark:text-stone-300">
                {product.ratingAvg > 0 ? product.ratingAvg.toFixed(1) : "5.0"}
              </span>
            </div>
          </div>
          <Link
            href={`/products/${product.slug}`}
            className="font-semibold text-sm text-stone-900 dark:text-stone-100 hover:text-brand-600 dark:hover:text-brand-400 transition-colors line-clamp-1"
          >
            {product.name}
          </Link>
          <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-1 mt-0.5">
            {product.shortDescription}
          </p>
        </div>

        <div className="mt-3 pt-2 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-stone-900 dark:text-white">
              {formatCurrency(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-stone-400 line-through">
                {formatCurrency(product.compareAtPrice!)}
              </span>
            )}
          </div>

          {product.colors.length > 0 && (
            <div className="flex items-center gap-1">
              {product.colors.slice(0, 3).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="w-3.5 h-3.5 rounded-full border border-stone-300 dark:border-stone-600"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
