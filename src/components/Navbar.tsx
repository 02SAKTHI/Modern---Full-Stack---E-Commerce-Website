"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  LogOut,
  Menu,
  Moon,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatCurrency, ProductDTO } from "@/lib/types";

export default function Navbar() {
  const { user, cartCount, setCartOpen, wishlistIds, theme, toggleTheme, logout, showToast } =
    useStore();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<ProductDTO[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [showBanner, setShowBanner] = useState(true);

  const searchRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?suggest=true&q=${encodeURIComponent(trimmed)}`
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.products || []);
          setShowSuggestions(true);
        }
      } catch {
        // ignore
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    if (query.trim()) {
      router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
    } else {
      router.push("/shop");
    }
  };

  const copyPromo = () => {
    navigator.clipboard?.writeText("WELCOME15");
    showToast("Promo code WELCOME15 copied!");
  };

  return (
    <header className="sticky top-0 z-50 no-print">
      {/* Announcement Bar */}
      {showBanner && (
        <div className="bg-stone-900 dark:bg-brand-700 text-stone-100 text-xs py-2 px-4 flex items-center justify-center relative">
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <Sparkles className="w-3.5 h-3.5 text-brand-300" />
            <span>
              Complimentary Express Shipping on orders over $150 &bull; Use code{" "}
              <button
                onClick={copyPromo}
                className="font-semibold underline underline-offset-2 hover:text-brand-200 cursor-pointer"
                title="Copy promo code"
              >
                WELCOME15
              </button>{" "}
              for 15% off
            </span>
          </div>
          <button
            onClick={() => setShowBanner(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 text-stone-400 hover:text-white p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Sticky Navigation */}
      <nav className="glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Mobile Menu Toggle + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link
              href="/"
              className="font-display text-2xl font-bold tracking-tight text-stone-900 dark:text-white flex items-center gap-2"
            >
              <span className="w-7 h-7 rounded-lg bg-brand-600 text-white text-sm font-sans font-bold flex items-center justify-center">
                V
              </span>
              <span>VELORA</span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-stone-300">
            <Link
              href="/shop"
              className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
            >
              Shop All
            </Link>
            <Link
              href="/shop?flag=new"
              className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
            >
              New Arrivals
            </Link>
            <Link
              href="/shop?flag=bestseller"
              className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
            >
              Best Sellers
            </Link>
            <Link
              href="/shop?flag=deals"
              className="text-brand-600 dark:text-brand-400 font-semibold hover:opacity-80 transition-opacity"
            >
              Offers
            </Link>
            <Link
              href="/orders/track"
              className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
            >
              Track Order
            </Link>
          </div>

          {/* Search Bar with Live Suggestions */}
          <div ref={searchRef} className="hidden md:block relative flex-1 max-w-sm">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search headphones, coats, lamps..."
                aria-label="Search products"
                className="w-full pl-10 pr-4 py-2 text-sm rounded-full bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition-all"
              />
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-xl overflow-hidden z-50">
                <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-stone-400 border-b border-stone-100 dark:border-stone-800">
                  Product Suggestions
                </div>
                {suggestions.map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${item.slug}`}
                    onClick={() => setShowSuggestions(false)}
                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-stone-50 dark:hover:bg-stone-800/70 transition-colors"
                  >
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      className="w-10 h-10 rounded-lg object-cover bg-stone-100"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-stone-900 dark:text-stone-100 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-stone-500">{item.category?.name}</p>
                    </div>
                    <span className="text-sm font-semibold text-stone-900 dark:text-white">
                      {formatCurrency(item.price)}
                    </span>
                  </Link>
                ))}
                <Link
                  href={`/shop?q=${encodeURIComponent(query)}`}
                  onClick={() => setShowSuggestions(false)}
                  className="block text-center py-2.5 text-xs font-semibold text-brand-600 dark:text-brand-400 bg-stone-50 dark:bg-stone-900/80 hover:underline border-t border-stone-100 dark:border-stone-800"
                >
                  View all results for &ldquo;{query}&rdquo;
                </Link>
              </div>
            )}
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-full text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5 text-amber-400" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative p-2 rounded-full text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            {/* User Account */}
            <div ref={accountRef} className="relative">
              {user ? (
                <button
                  onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                  aria-label="Account Menu"
                >
                  <div className="w-7 h-7 rounded-full bg-brand-600 text-white text-xs font-semibold flex items-center justify-center">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden xl:inline text-sm font-medium max-w-[100px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                </button>
              ) : (
                <Link
                  href="/auth/login"
                  aria-label="Sign in"
                  className="p-2 rounded-full text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors flex items-center gap-1.5"
                >
                  <User className="w-5 h-5" />
                  <span className="hidden xl:inline text-sm font-medium">Sign In</span>
                </Link>
              )}

              {user && accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-stone-100 dark:border-stone-800">
                    <p className="text-sm font-semibold truncate">{user.name}</p>
                    <p className="text-xs text-stone-500 truncate">{user.email}</p>
                  </div>
                  <Link
                    href="/account"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-stone-50 dark:hover:bg-stone-800"
                  >
                    <User className="w-4 h-4" /> My Profile & Addresses
                  </Link>
                  <Link
                    href="/account?tab=orders"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-stone-50 dark:hover:bg-stone-800"
                  >
                    <Package className="w-4 h-4" /> Order History
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-brand-600 dark:text-brand-400 hover:bg-stone-50 dark:hover:bg-stone-800"
                    >
                      <ShieldCheck className="w-4 h-4" /> Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setAccountMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 border-t border-stone-100 dark:border-stone-800 mt-1"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>

            {/* Shopping Cart Button */}
            <button
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping cart"
              className="relative p-2 rounded-full bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90 transition-opacity flex items-center gap-1.5 sm:px-3.5"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs font-bold">{cartCount}</span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 px-4 py-4 space-y-4">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 text-sm rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800"
              />
            </form>
            <div className="flex flex-col space-y-2.5 text-sm font-medium">
              <Link href="/shop" onClick={() => setMobileMenuOpen(false)}>
                Shop All Products
              </Link>
              <Link href="/shop?flag=new" onClick={() => setMobileMenuOpen(false)}>
                New Arrivals
              </Link>
              <Link href="/shop?flag=bestseller" onClick={() => setMobileMenuOpen(false)}>
                Best Sellers
              </Link>
              <Link
                href="/shop?flag=deals"
                onClick={() => setMobileMenuOpen(false)}
                className="text-brand-600"
              >
                Special Offers
              </Link>
              <Link href="/orders/track" onClick={() => setMobileMenuOpen(false)}>
                Track Order
              </Link>
              <Link href="/wishlist" onClick={() => setMobileMenuOpen(false)}>
                Wishlist ({wishlistIds.length})
              </Link>
              {user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-brand-600 font-semibold"
                >
                  Admin Dashboard
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
