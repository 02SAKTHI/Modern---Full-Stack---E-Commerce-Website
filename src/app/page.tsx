import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, serializeProduct } from "@/lib/types";
import ProductCard from "@/components/ProductCard";
import NewsletterSection from "@/components/NewsletterSection";
import PromoCopyButton from "@/components/PromoCopyButton";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, rawProducts, reviews] = await Promise.all([
    prisma.category.findMany({
      where: { featured: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { active: true } } } } },
    }),
    prisma.product.findMany({
      where: { active: true },
      include: { category: { select: { id: true, name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.review.findMany({
      where: { approved: true },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: { product: { select: { name: true, slug: true } } },
    }),
  ]);

  const products = rawProducts.map(serializeProduct);
  const trending = products.filter((p) => p.isTrending).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const heroSpotlight = products.find((p) => p.isFeatured) || products[0];

  return (
    <div className="pb-8">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-stone-100 dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-22 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6 animate-fadeIn">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-semibold text-brand-700 dark:text-brand-300 shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              Autumn / Winter Collection 2026
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-stone-900 dark:text-white leading-[1.08]">
              Elevated Objects for{" "}
              <span className="text-brand-600 dark:text-brand-400">Modern Living</span>
            </h1>

            <p className="text-base sm:text-lg text-stone-600 dark:text-stone-300 max-w-xl leading-relaxed">
              Precision acoustic engineering, Italian full-grain leather, and architectural
              homeware designed to elevate your everyday rituals.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/shop"
                className="px-7 py-3.5 rounded-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 font-semibold text-sm hover:bg-brand-600 dark:hover:bg-brand-500 dark:hover:text-white transition-all shadow-lg flex items-center gap-2"
              >
                Shop Collection
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/shop?flag=deals"
                className="px-7 py-3.5 rounded-full border border-stone-300 dark:border-stone-700 bg-white/70 dark:bg-stone-800/70 font-semibold text-sm hover:border-stone-900 dark:hover:border-white transition-colors"
              >
                Explore Offers
              </Link>
            </div>

            <div className="flex items-center gap-6 pt-4 text-xs text-stone-500 dark:text-stone-400">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>4.9/5 Average Rating</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-brand-600" />
                <span>Free Express Shipping $150+</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden aspect-[4/3] sm:aspect-[16/11] shadow-2xl border border-stone-200 dark:border-stone-800 group">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=85"
                alt="VELORA Flagship Collection"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

              {heroSpotlight && (
                <Link
                  href={`/products/${heroSpotlight.slug}`}
                  className="absolute bottom-5 left-5 right-5 sm:left-6 sm:right-auto sm:w-80 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl flex items-center gap-3.5 hover:scale-[1.02] transition-transform border border-white/40 dark:border-stone-700"
                >
                  <img
                    src={heroSpotlight.images[0]}
                    alt={heroSpotlight.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600">
                      Featured Highlight
                    </span>
                    <p className="text-sm font-bold text-stone-900 dark:text-white truncate">
                      {heroSpotlight.name}
                    </p>
                    <p className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                      {formatCurrency(heroSpotlight.price)}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Value Propositions */}
      <section className="border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Truck, title: "Complimentary Shipping", sub: "On all orders over $150" },
            { icon: RotateCcw, title: "30-Day Easy Returns", sub: "Prepaid return courier label" },
            { icon: Award, title: "2-Year Craft Warranty", sub: "Guaranteed material quality" },
            { icon: ShieldCheck, title: "Encrypted Checkout", sub: "Stripe, Razorpay & COD" },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-stone-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-xs text-stone-500">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Curated Departments
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-brand-600 hover:underline flex items-center gap-1"
          >
            All Categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-stone-200 dark:bg-stone-800 shadow-sm hover:shadow-xl transition-all"
            >
              <img
                src={cat.imageUrl}
                alt={cat.name}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                <h3 className="font-semibold text-sm leading-snug">{cat.name}</h3>
                <p className="text-[11px] text-stone-300 mt-0.5">
                  {cat._count.products} Products
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Trending Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Most Wanted Right Now
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Trending Products
            </h2>
          </div>
          <Link
            href="/shop?flag=trending"
            className="text-sm font-semibold text-brand-600 hover:underline flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trending.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. Special Discounts & Offers Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="rounded-3xl bg-gradient-to-br from-stone-900 via-stone-800 to-brand-950 text-white p-8 sm:p-12 shadow-2xl border border-stone-800 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold uppercase tracking-wider">
              Seasonal Archive Event
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              Save up to 30% with Exclusive Studio Codes
            </h2>
            <p className="text-stone-300 text-sm sm:text-base max-w-xl">
              Tap any code below to copy it and apply instant savings inside your shopping bag
              or at checkout.
            </p>
            <div className="pt-2">
              <Link
                href="/shop?flag=deals"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-stone-900 text-sm font-semibold hover:bg-brand-100 transition-colors"
              >
                Shop Marked-Down Deals <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid gap-3">
            <PromoCopyButton code="WELCOME15" label="15% off orders $50+ (up to $100)" />
            <PromoCopyButton code="VELORA25" label="$25 instant off orders $150+" />
            <PromoCopyButton code="VIP30" label="30% off luxury orders $250+" />
          </div>
        </div>
      </section>

      {/* 6. Best-Selling Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Customer Favorites
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Best-Selling Icons
            </h2>
          </div>
          <Link
            href="/shop?flag=bestseller"
            className="text-sm font-semibold text-brand-600 hover:underline flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 7. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Fresh From The Studio
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?flag=new"
            className="text-sm font-semibold text-brand-600 hover:underline flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 8. Customer Reviews & Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
            Verified Buyers
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            Loved by Our Community
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <h3 className="font-bold text-base text-stone-900 dark:text-white">
                  &ldquo;{rev.title}&rdquo;
                </h3>
                <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                  {rev.comment}
                </p>
              </div>
              <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-stone-900 dark:text-white">
                    {rev.authorName}
                  </p>
                  <p className="text-emerald-600 dark:text-emerald-400">Verified Purchase</p>
                </div>
                <Link
                  href={`/products/${rev.product.slug}`}
                  className="text-brand-600 hover:underline font-medium truncate max-w-[140px]"
                >
                  {rev.product.name}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Newsletter Subscription */}
      <NewsletterSection />
    </div>
  );
}
