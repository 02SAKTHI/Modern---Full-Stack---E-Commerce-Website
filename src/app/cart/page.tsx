"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatCurrency } from "@/lib/types";

export default function CartPage() {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    totals,
  } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    setCouponFeedback(null);
    try {
      const res = await applyCouponCode(couponInput.trim());
      setCouponFeedback(res);
      if (res.ok) setCouponInput("");
    } finally {
      setApplying(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-20 h-20 rounded-full bg-stone-100 dark:bg-stone-900 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-9 h-9 text-stone-400" />
        </div>
        <h1 className="font-display text-3xl font-bold">Your Shopping Bag is Empty</h1>
        <p className="text-stone-500 max-w-md mx-auto text-sm">
          Looks like you haven&apos;t added any curated objects yet. Explore our latest
          collections to get started.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-semibold"
        >
          Browse Collection <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-bold mb-8">Shopping Bag</h1>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Line Items */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row gap-5 p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800"
            >
              <Link
                href={`/products/${item.slug}`}
                className="w-full sm:w-28 h-28 rounded-xl overflow-hidden bg-stone-100 shrink-0"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </Link>

              <div className="flex-1 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-bold text-base hover:text-brand-600"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {[item.selectedColor, item.selectedSize, `SKU: ${item.sku}`]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    aria-label="Remove item"
                    className="text-stone-400 hover:text-red-500 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center border border-stone-300 dark:border-stone-700 rounded-xl">
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      className="p-2 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-l-xl"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-4 text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      className="p-2 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-r-xl"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-base">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                    <p className="text-xs text-stone-400">
                      {formatCurrency(item.price)} each
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary & Coupon */}
        <div className="lg:col-span-4">
          <div className="sticky top-28 p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-5 shadow-sm">
            <h2 className="font-display text-xl font-bold">Order Summary</h2>

            {/* Coupon Form */}
            <div className="space-y-2">
              {appliedCoupon ? (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold">
                    <Tag className="w-4 h-4" />
                    <span>
                      {appliedCoupon.code} (-{formatCurrency(appliedCoupon.discountAmount)})
                    </span>
                  </div>
                  <button onClick={removeCoupon} className="text-stone-500 hover:text-red-500">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Promo code (e.g. WELCOME15)"
                    className="flex-1 px-3.5 py-2 text-sm rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 uppercase"
                  />
                  <button
                    type="submit"
                    disabled={applying}
                    className="px-4 py-2 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs font-semibold hover:opacity-90"
                  >
                    Apply
                  </button>
                </form>
              )}
              {couponFeedback && (
                <p
                  className={`text-xs ${
                    couponFeedback.ok ? "text-emerald-600" : "text-red-500"
                  }`}
                >
                  {couponFeedback.message}
                </p>
              )}
            </div>

            {/* Cost Breakdown */}
            <div className="space-y-3 pt-3 border-t border-stone-200 dark:border-stone-800 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">Subtotal</span>
                <span className="font-medium">{formatCurrency(totals.subtotal)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Discount</span>
                  <span>-{formatCurrency(totals.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-stone-500">Express Shipping</span>
                <span className="font-medium">
                  {totals.shippingCost === 0 ? (
                    <span className="text-emerald-600">Free</span>
                  ) : (
                    formatCurrency(totals.shippingCost)
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Estimated Tax (8%)</span>
                <span className="font-medium">{formatCurrency(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-stone-200 dark:border-stone-800 text-base font-bold">
                <span>Total</span>
                <span>{formatCurrency(totals.total)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg shadow-brand-600/20"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
