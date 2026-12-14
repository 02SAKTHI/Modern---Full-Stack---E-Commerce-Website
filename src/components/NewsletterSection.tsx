"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function NewsletterSection() {
  const { showToast } = useStore();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not subscribe", "error");
      } else {
        setSubscribed(true);
        setEmail("");
        showToast(data.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
      <div className="relative overflow-hidden rounded-3xl bg-stone-900 dark:bg-stone-900 text-white px-6 py-14 sm:px-12 lg:px-16 border border-stone-800">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-brand-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-xs font-semibold tracking-wide text-brand-300">
            <Mail className="w-3.5 h-3.5" />
            Private Releases &amp; Studio Dispatches
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Unlock 15% Off Your First Order
          </h2>
          <p className="text-stone-300 text-sm sm:text-base">
            Join 40,000+ design enthusiasts receiving early access to limited editions,
            seasonal edits, and private archive sales.
          </p>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" />
              You&apos;re on the list! Use code <strong className="text-white">WELCOME15</strong> at checkout.
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-2"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-5 py-3.5 rounded-full bg-white/10 border border-white/20 text-white placeholder:text-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3.5 rounded-full bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? "Joining..." : "Subscribe"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
