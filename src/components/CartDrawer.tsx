"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatCurrency } from "@/lib/types";

export default function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    totals,
  } = useStore();

  if (!cartOpen) return null;

  const progress = Math.min(
    100,
    Math.round((totals.subtotal / totals.freeShippingThreshold) * 100)
  );

  return (
    <div className="fixed inset-0 z-[80] flex justify-end no-print">
      {/* Backdrop */}
      <div
        onClick={() => setCartOpen(false)}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-white dark:bg-stone-950 h-full shadow-2xl flex flex-col animate-slideInRight border-l border-stone-200 dark:border-stone-800">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-brand-600" />
            <h2 className="font-display text-lg font-bold">Shopping Bag</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 font-semibold">
              {cart.reduce((s, i) => s + i.quantity, 0)}
            </span>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-stone-50 dark:bg-stone-900/60 border-b border-stone-200 dark:border-stone-800">
            <div className="flex items-center gap-2 text-xs font-medium mb-1.5">
              <Truck className="w-4 h-4 text-brand-600 shrink-0" />
              {totals.amountToFreeShipping === 0 ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  You&apos;ve unlocked Free Express Shipping!
                </span>
              ) : (
                <span>
                  Add{" "}
                  <strong className="text-brand-600">
                    {formatCurrency(totals.amountToFreeShipping)}
                  </strong>{" "}
                  more for Free Express Shipping
                </span>
              )}
            </div>
            <div className="w-full h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
              <div
                className="h-full bg-brand-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-stone-100 dark:bg-stone-900 flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-stone-400" />
              </div>
              <h3 className="font-semibold text-base mb-1">Your bag is empty</h3>
              <p className="text-sm text-stone-500 max-w-xs mb-6">
                Explore curated tech, tailored outerwear, and sculptural objects for your space.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="px-6 py-2.5 rounded-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-semibold hover:opacity-90"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 pb-4 border-b border-stone-100 dark:border-stone-800/80"
              >
                <Link
                  href={`/products/${item.slug}`}
                  onClick={() => setCartOpen(false)}
                  className="w-20 h-20 rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-900 shrink-0"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="text-sm font-semibold hover:text-brand-600 truncate"
                    >
                      {item.name}
                    </Link>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      aria-label="Remove item"
                      className="text-stone-400 hover:text-red-500 p-0.5"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {(item.selectedSize || item.selectedColor) && (
                    <p className="text-xs text-stone-500 mt-0.5">
                      {[item.selectedColor, item.selectedSize].filter(Boolean).join(" • ")}
                    </p>
                  )}
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-stone-200 dark:border-stone-700 rounded-full">
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-l-full"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-r-full"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-bold">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/50 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-500">Subtotal</span>
              <span className="font-bold text-base">{formatCurrency(totals.subtotal)}</span>
            </div>
            <p className="text-xs text-stone-500">
              Promo codes, shipping, and taxes calculated at checkout.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="py-3 px-4 rounded-xl border border-stone-300 dark:border-stone-700 text-center text-sm font-semibold hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="py-3 px-4 rounded-xl bg-brand-600 text-white text-center text-sm font-semibold hover:bg-brand-700 transition-colors flex items-center justify-center gap-1.5"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
