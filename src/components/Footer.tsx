import React from "react";
import Link from "next/link";
import { Instagram, Mail, MapPin, Phone, Twitter, Youtube } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-stone-950 text-stone-300 border-t border-stone-800 mt-20 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link
              href="/"
              className="font-display text-2xl font-bold text-white flex items-center gap-2"
            >
              <span className="w-7 h-7 rounded-lg bg-brand-600 text-white text-sm font-sans font-bold flex items-center justify-center">
                V
              </span>
              <span>VELORA</span>
            </Link>
            <p className="text-sm text-stone-400 leading-relaxed">
              Curated modern design across acoustic hardware, architectural lighting, tailored
              outerwear, and everyday carry. Crafted to endure.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="#instagram"
                aria-label="Instagram"
                className="p-2 rounded-full bg-stone-900 hover:bg-brand-600 text-stone-300 hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#twitter"
                aria-label="Twitter"
                className="p-2 rounded-full bg-stone-900 hover:bg-brand-600 text-stone-300 hover:text-white transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="#youtube"
                aria-label="YouTube"
                className="p-2 rounded-full bg-stone-900 hover:bg-brand-600 text-stone-300 hover:text-white transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/shop?flag=new" className="hover:text-white transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/shop?flag=bestseller" className="hover:text-white transition-colors">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link href="/shop?flag=deals" className="hover:text-white transition-colors">
                  Special Offers
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=electronics-audio"
                  className="hover:text-white transition-colors"
                >
                  Electronics & Audio
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/orders/track" className="hover:text-white transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  My Account & Addresses
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-white transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors">
                  Merchant Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Flagship Studio
            </h3>
            <ul className="space-y-3 text-sm text-stone-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                <span>418 Mercer Street, SoHo, New York, NY 10013</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-500 shrink-0" />
                <span>+1 (800) 555-0194</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-500 shrink-0" />
                <span>concierge@velora.shop</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-stone-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>&copy; {new Date().getFullYear()} VELORA Studio Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>256-bit SSL Encrypted Checkout</span>
            <span>Stripe &bull; Razorpay &bull; COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
