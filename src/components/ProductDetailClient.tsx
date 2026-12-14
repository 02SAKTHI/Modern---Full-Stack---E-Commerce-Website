"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronRight,
  Heart,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from "lucide-react";
import { formatCurrency, formatDate, ProductDTO } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import ProductCard from "./ProductCard";

interface ReviewItem {
  id: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string | Date;
}

export default function ProductDetailClient({
  product,
  initialReviews,
  relatedProducts,
}: {
  product: ProductDTO;
  initialReviews: ReviewItem[];
  relatedProducts: ProductDTO[];
}) {
  const { addToCart, wishlistIds, toggleWishlist, user, showToast } = useStore();
  const router = useRouter();

  const [activeImg, setActiveImg] = useState(0);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number } | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "");
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || "");
  const [quantity, setQuantity] = useState(1);

  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const isWished = wishlistIds.includes(product.id);
  const hasDiscount =
    product.compareAtPrice !== null && product.compareAtPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100
      )
    : 0;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  const handleAdd = async (buyNow = false) => {
    await addToCart({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      image: product.images[0] || "",
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      quantity,
      selectedSize,
      selectedColor,
      stock: product.stock,
    });
    if (buyNow) {
      router.push("/checkout");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast("Please sign in to post a review.", "error");
      router.push("/auth/login");
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: reviewRating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not submit review", "error");
      } else {
        setReviews((prev) => [data.review, ...prev]);
        setReviewTitle("");
        setReviewComment("");
        showToast("Thank you! Your review has been published.");
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-stone-500 mb-6 flex-wrap">
        <Link href="/" className="hover:text-stone-900 dark:hover:text-white">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/shop" className="hover:text-stone-900 dark:hover:text-white">
          Shop
        </Link>
        {product.category && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="hover:text-stone-900 dark:hover:text-white"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-stone-900 dark:text-white font-medium">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid lg:grid-cols-12 gap-10">
        {/* Image Gallery with Interactive Zoom */}
        <div className="lg:col-span-7 space-y-4">
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setZoomPos(null)}
            onClick={() => setLightboxOpen(true)}
            className="relative aspect-square rounded-3xl overflow-hidden bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 cursor-zoom-in group"
          >
            <img
              src={product.images[activeImg] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-200"
              style={
                zoomPos
                  ? {
                      transform: "scale(1.85)",
                      transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                    }
                  : undefined
              }
            />
            <button
              type="button"
              aria-label="Expand image"
              className="absolute bottom-4 right-4 p-2.5 rounded-full bg-white/90 dark:bg-stone-900/90 text-stone-800 dark:text-stone-200 shadow-md opacity-80 group-hover:opacity-100"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            {hasDiscount && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-brand-600 text-white text-xs font-bold">
                Save {discountPct}%
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImg(idx)}
                  className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all ${
                    activeImg === idx
                      ? "border-brand-600 ring-2 ring-brand-600/20"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Purchase Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
                {product.brand}
              </span>
              <span className="text-xs font-mono text-stone-400">SKU: {product.sku}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1.5 text-stone-900 dark:text-white">
              {product.name}
            </h1>

            {/* Rating & Availability */}
            <div className="flex items-center gap-4 mt-3 flex-wrap">
              <a href="#reviews" className="flex items-center gap-1.5 text-sm">
                <div className="flex items-center text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(product.ratingAvg || 5) ? "fill-current" : ""
                      }`}
                    />
                  ))}
                </div>
                <span className="font-semibold">
                  {(product.ratingAvg || 5).toFixed(1)}
                </span>
                <span className="text-stone-500">({reviews.length} reviews)</span>
              </a>

              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  product.stock > 10
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : product.stock > 0
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                    : "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300"
                }`}
              >
                {product.stock > 10
                  ? "In Stock & Ready to Ship"
                  : product.stock > 0
                  ? `Only ${product.stock} left in stock`
                  : "Out of Stock"}
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-stone-900 dark:text-white">
              {formatCurrency(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-lg text-stone-400 line-through">
                {formatCurrency(product.compareAtPrice!)}
              </span>
            )}
          </div>

          <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
            {product.shortDescription}
          </p>

          {/* Color Variants */}
          {product.colors.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold">Colorway</span>
                <span className="text-stone-500">{selectedColor}</span>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    title={c.name}
                    className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all ${
                      selectedColor === c.name
                        ? "border-brand-600 scale-110 ring-2 ring-brand-600/25"
                        : "border-stone-300 dark:border-stone-700"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {selectedColor === c.name && (
                      <Check className="w-4 h-4 text-white drop-shadow" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size / Edition Variants */}
          {product.sizes.length > 0 && (
            <div className="space-y-2.5">
              <span className="text-sm font-semibold block">Size / Option</span>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                      selectedSize === s
                        ? "bg-stone-900 dark:bg-white text-white dark:text-stone-900 border-stone-900 dark:border-white"
                        : "border-stone-300 dark:border-stone-700 hover:border-stone-900 dark:hover:border-white"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-stone-300 dark:border-stone-700 rounded-xl h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 h-full hover:bg-stone-100 dark:hover:bg-stone-800 rounded-l-xl"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-semibold text-sm">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                  }
                  className="px-3.5 h-full hover:bg-stone-100 dark:hover:bg-stone-800 rounded-r-xl"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock === 0}
                onClick={() => handleAdd(false)}
                className="flex-1 h-12 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 font-semibold text-sm hover:bg-brand-600 dark:hover:bg-brand-500 dark:hover:text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                {product.stock === 0 ? "Out of Stock" : "Add to Bag"}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`h-12 w-12 rounded-xl border flex items-center justify-center transition-colors ${
                  isWished
                    ? "border-red-500 bg-red-50 dark:bg-red-950/30 text-red-500"
                    : "border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
                }`}
              >
                <Heart className={`w-5 h-5 ${isWished ? "fill-current" : ""}`} />
              </button>
            </div>

            {product.stock > 0 && (
              <button
                type="button"
                onClick={() => handleAdd(true)}
                className="w-full h-12 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm transition-colors"
              >
                Buy Now — Express Checkout
              </button>
            )}
          </div>

          {/* Full Description & Guarantees */}
          <div className="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500 mb-2">
                Craftsmanship &amp; Details
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="flex items-center gap-2 p-3 rounded-xl bg-stone-100 dark:bg-stone-900">
                <Truck className="w-4 h-4 text-brand-600 shrink-0" />
                <span>Free delivery $150+</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-xl bg-stone-100 dark:bg-stone-900">
                <RotateCcw className="w-4 h-4 text-brand-600 shrink-0" />
                <span>30-day free returns</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-xl bg-stone-100 dark:bg-stone-900">
                <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0" />
                <span>2-year warranty</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[90] bg-black/90 flex items-center justify-center p-4"
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={product.images[activeImg] || product.images[0]}
            alt={product.name}
            className="max-h-[88vh] max-w-[92vw] object-contain rounded-2xl"
          />
        </div>
      )}

      {/* Reviews Section */}
      <section id="reviews" className="mt-20 pt-12 border-t border-stone-200 dark:border-stone-800">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold">Customer Reviews</h2>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-4xl font-bold">{(product.ratingAvg || 5).toFixed(1)}</span>
                <div>
                  <div className="flex text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Based on {reviews.length} customer reviews
                  </p>
                </div>
              </div>
            </div>

            {/* Write a Review Form */}
            <form
              onSubmit={handleReviewSubmit}
              className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4"
            >
              <h3 className="font-bold text-base">Write a Review</h3>
              <div>
                <label className="text-xs font-semibold text-stone-500 block mb-1.5">
                  Rating
                </label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating
                            ? "text-amber-500 fill-current"
                            : "text-stone-300 dark:text-stone-700"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                required
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Review headline"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your experience with material, fit, or sound..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-2.5 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-semibold hover:opacity-90 disabled:opacity-60"
              >
                {submittingReview ? "Publishing..." : "Submit Review"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center text-stone-500 text-sm">
                No reviews yet. Be the first to review {product.name}!
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">{rev.authorName}</span>
                      {rev.verifiedPurchase && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-medium">
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-stone-400">
                      {formatDate(rev.createdAt)}
                    </span>
                  </div>
                  <div className="flex text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <h4 className="font-semibold text-sm">{rev.title}</h4>
                  <p className="text-sm text-stone-600 dark:text-stone-300">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-12 border-t border-stone-200 dark:border-stone-800">
          <h2 className="font-display text-2xl font-bold mb-6">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
