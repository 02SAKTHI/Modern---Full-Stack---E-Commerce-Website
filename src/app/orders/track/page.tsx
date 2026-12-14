"use client";

import React, { useState } from "react";
import { PackageSearch, Truck } from "lucide-react";
import { formatDate } from "@/lib/types";

interface TrackedOrder {
  orderNumber: string;
  status: string;
  trackingNumber: string | null;
  estimatedDelivery: string | null;
  createdAt: string;
  statusHistory: {
    id: string;
    status: string;
    message: string;
    location: string | null;
    createdAt: string;
  }[];
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [result, setResult] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const lookupOrder = async (num: string) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(num.trim())}?track=1`);
      const data = await res.json();
      if (!res.ok) setError(data.error || "Order not found");
      else setResult(data.order);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderNumber.trim()) lookupOrder(orderNumber);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-14 space-y-8">
      <div className="text-center space-y-2">
        <PackageSearch className="w-10 h-10 text-brand-600 mx-auto" />
        <h1 className="font-display text-3xl font-bold">Track Your Order</h1>
        <p className="text-sm text-stone-500">
          Enter your VELORA order number to view live fulfillment and courier updates.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
            placeholder="e.g. VLR-2026-1002"
            className="flex-1 px-4 py-3 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono uppercase"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-semibold"
          >
            {loading ? "Locating..." : "Track Order"}
          </button>
        </div>

        <div className="text-xs text-stone-500 flex items-center gap-2 flex-wrap">
          <span>Try sample orders:</span>
          {["VLR-2026-1001", "VLR-2026-1002", "VLR-2026-1003"].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setOrderNumber(sample);
                lookupOrder(sample);
              }}
              className="font-mono text-brand-600 hover:underline"
            >
              {sample}
            </button>
          ))}
        </div>
      </form>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 text-sm text-red-600 text-center">
          {error}
        </div>
      )}

      {result && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-4 border-b border-stone-200 dark:border-stone-800">
            <div>
              <p className="font-mono font-bold text-lg">{result.orderNumber}</p>
              <p className="text-xs text-stone-500">
                Placed on {formatDate(result.createdAt)} &bull; Est.{" "}
                {result.estimatedDelivery || "3–5 days"}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-brand-100 text-brand-800 dark:bg-brand-950/60 dark:text-brand-300 text-xs font-bold">
              {result.status}
            </span>
          </div>

          <div className="space-y-4">
            {result.statusHistory.map((ev) => (
              <div key={ev.id} className="flex items-start gap-3 text-sm">
                <Truck className="w-4 h-4 text-brand-600 shrink-0 mt-1" />
                <div className="flex-1">
                  <p className="font-semibold">{ev.status}</p>
                  <p className="text-xs text-stone-500">
                    {ev.message} {ev.location ? `• ${ev.location}` : ""}
                  </p>
                </div>
                <span className="text-xs text-stone-400">{formatDate(ev.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
