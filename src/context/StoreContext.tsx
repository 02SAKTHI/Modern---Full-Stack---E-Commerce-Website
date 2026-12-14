"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CartItemClient, UserProfile } from "@/lib/types";
import { calculateOrderTotals, OrderSummaryCalculation } from "@/lib/pricing";

interface ToastMessage {
  id: string;
  text: string;
  type: "success" | "error" | "info";
}

interface AppliedCoupon {
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  discountAmount: number;
}

interface StoreContextValue {
  user: UserProfile | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;

  cart: CartItemClient[];
  cartCount: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: {
    productId: string;
    name: string;
    slug: string;
    sku: string;
    image: string;
    price: number;
    compareAtPrice: number | null;
    quantity?: number;
    selectedSize?: string;
    selectedColor?: string;
    stock: number;
  }) => Promise<void>;
  updateCartQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  syncCartAfterLogin: () => Promise<void>;

  appliedCoupon: AppliedCoupon | null;
  applyCouponCode: (code: string) => Promise<{ ok: boolean; message: string }>;
  removeCoupon: () => void;
  totals: OrderSummaryCalculation;

  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;

  theme: "light" | "dark";
  toggleTheme: () => void;
  showToast: (text: string, type?: "success" | "error" | "info") => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const GUEST_CART_KEY = "velora_guest_cart";
const GUEST_WISHLIST_KEY = "velora_guest_wishlist";
const COUPON_STORAGE_KEY = "velora_applied_coupon";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItemClient[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (text: string, type: "success" | "error" | "info" = "success") => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, text, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  // Initialize theme
  useEffect(() => {
    const saved = localStorage.getItem("velora_theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = saved === "dark" || (!saved && prefersDark) ? "dark" : "light";
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem("velora_theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }, []);

  const loadGuestCart = (): CartItemClient[] => {
    try {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const saveGuestCart = (items: CartItemClient[]) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  };

  const refreshUser = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setUser(data.user || null);

      if (data.user) {
        const [cartRes, wishRes] = await Promise.all([
          fetch("/api/cart", { cache: "no-store" }),
          fetch("/api/wishlist", { cache: "no-store" }),
        ]);
        if (cartRes.ok) {
          const cartData = await cartRes.json();
          setCart(cartData.items || []);
        }
        if (wishRes.ok) {
          const wishData = await wishRes.json();
          setWishlistIds((wishData.items || []).map((p: { id: string }) => p.id));
        }
      } else {
        setCart(loadGuestCart());
        try {
          const wRaw = localStorage.getItem(GUEST_WISHLIST_KEY);
          setWishlistIds(wRaw ? JSON.parse(wRaw) : []);
        } catch {
          setWishlistIds([]);
        }
      }
    } catch {
      setUser(null);
      setCart(loadGuestCart());
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    try {
      const cRaw = localStorage.getItem(COUPON_STORAGE_KEY);
      if (cRaw) setAppliedCoupon(JSON.parse(cRaw));
    } catch {
      // ignore
    }
  }, [refreshUser]);

  const syncCartAfterLogin = useCallback(async () => {
    const guestItems = loadGuestCart();
    if (guestItems.length > 0) {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mergeItems: guestItems }),
      });
      if (res.ok) {
        const data = await res.json();
        setCart(data.items || []);
        localStorage.removeItem(GUEST_CART_KEY);
      }
    }
    await refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setCart([]);
    setWishlistIds([]);
    showToast("Signed out successfully", "info");
  }, [showToast]);

  const addToCart = useCallback(
    async (item: {
      productId: string;
      name: string;
      slug: string;
      sku: string;
      image: string;
      price: number;
      compareAtPrice: number | null;
      quantity?: number;
      selectedSize?: string;
      selectedColor?: string;
      stock: number;
    }) => {
      const qty = Math.max(1, item.quantity || 1);
      const size = item.selectedSize || "";
      const color = item.selectedColor || "";

      if (user) {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: item.productId,
            quantity: qty,
            selectedSize: size,
            selectedColor: color,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Could not add to cart", "error");
          return;
        }
        setCart(data.items || []);
      } else {
        setCart((prev) => {
          const idx = prev.findIndex(
            (i) =>
              i.productId === item.productId &&
              i.selectedSize === size &&
              i.selectedColor === color
          );
          let next: CartItemClient[];
          if (idx > -1) {
            next = prev.map((entry, i) =>
              i === idx
                ? { ...entry, quantity: Math.min(item.stock, entry.quantity + qty) }
                : entry
            );
          } else {
            next = [
              ...prev,
              {
                id: `${item.productId}::${size}::${color}`,
                productId: item.productId,
                name: item.name,
                slug: item.slug,
                sku: item.sku,
                image: item.image,
                price: item.price,
                compareAtPrice: item.compareAtPrice,
                quantity: Math.min(item.stock, qty),
                selectedSize: size,
                selectedColor: color,
                stock: item.stock,
              },
            ];
          }
          saveGuestCart(next);
          return next;
        });
      }

      showToast(`Added "${item.name}" to your bag`);
      setCartOpen(true);
    },
    [user, showToast]
  );

  const updateCartQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      if (user) {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId, quantity }),
        });
        if (res.ok) {
          const data = await res.json();
          setCart(data.items || []);
        }
      } else {
        setCart((prev) => {
          const next =
            quantity <= 0
              ? prev.filter((i) => i.id !== itemId)
              : prev.map((i) =>
                  i.id === itemId
                    ? { ...i, quantity: Math.min(i.stock, Math.max(1, quantity)) }
                    : i
                );
          saveGuestCart(next);
          return next;
        });
      }
    },
    [user]
  );

  const removeFromCart = useCallback(
    async (itemId: string) => {
      if (user) {
        const res = await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, {
          method: "DELETE",
        });
        if (res.ok) {
          const data = await res.json();
          setCart(data.items || []);
        }
      } else {
        setCart((prev) => {
          const next = prev.filter((i) => i.id !== itemId);
          saveGuestCart(next);
          return next;
        });
      }
      showToast("Item removed from bag", "info");
    },
    [user, showToast]
  );

  const clearCart = useCallback(async () => {
    if (user) {
      await fetch("/api/cart", { method: "DELETE" });
    } else {
      localStorage.removeItem(GUEST_CART_KEY);
    }
    setCart([]);
    setAppliedCoupon(null);
    localStorage.removeItem(COUPON_STORAGE_KEY);
  }, [user]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Re-validate coupon automatically when cart subtotal changes
  useEffect(() => {
    if (!appliedCoupon || subtotal <= 0) return;
    fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: appliedCoupon.code, subtotal }),
    })
      .then(async (res) => {
        if (!res.ok) {
          setAppliedCoupon(null);
          localStorage.removeItem(COUPON_STORAGE_KEY);
          return;
        }
        const data = await res.json();
        const updated = { ...data.coupon, discountAmount: data.discountAmount };
        setAppliedCoupon(updated);
        localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(updated));
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const applyCouponCode = useCallback(
    async (code: string) => {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, message: data.error || "Invalid coupon" };
      }
      const next: AppliedCoupon = {
        ...data.coupon,
        discountAmount: data.discountAmount,
      };
      setAppliedCoupon(next);
      localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(next));
      showToast(`Coupon ${next.code} applied!`);
      return { ok: true, message: `Saved $${data.discountAmount.toFixed(2)}` };
    },
    [subtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    localStorage.removeItem(COUPON_STORAGE_KEY);
    showToast("Coupon removed", "info");
  }, [showToast]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (user) {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        if (res.ok) {
          const data = await res.json();
          setWishlistIds((prev) =>
            data.wished
              ? Array.from(new Set([...prev, productId]))
              : prev.filter((id) => id !== productId)
          );
          showToast(
            data.wished ? "Saved to your wishlist" : "Removed from wishlist",
            data.wished ? "success" : "info"
          );
        }
      } else {
        setWishlistIds((prev) => {
          const exists = prev.includes(productId);
          const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
          localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
          showToast(
            exists ? "Removed from wishlist" : "Saved to your wishlist",
            exists ? "info" : "success"
          );
          return next;
        });
      }
    },
    [user, showToast]
  );

  const totals = calculateOrderTotals(cart, appliedCoupon?.discountAmount || 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        refreshUser,
        logout,
        cart,
        cartCount,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        syncCartAfterLogin,
        appliedCoupon,
        applyCouponCode,
        removeCoupon,
        totals,
        wishlistIds,
        toggleWishlist,
        theme,
        toggleTheme,
        showToast,
      }}
    >
      {children}

      {/* Global Toast Container */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto animate-fadeIn px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2 ${
              t.type === "error"
                ? "bg-red-600 text-white border-red-700"
                : t.type === "info"
                ? "bg-stone-800 text-white border-stone-700 dark:bg-stone-200 dark:text-stone-900"
                : "bg-stone-900 text-white border-stone-700 dark:bg-white dark:text-stone-900"
            }`}
          >
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
