"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  MapPin,
  Package,
  Printer,
  Truck,
} from "lucide-react";
import { formatCurrency, formatDate, safeJsonParse } from "@/lib/types";

interface OrderDetail {
  id: string;
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  total: number;
  couponCode: string | null;
  shippingAddress: string;
  billingAddress: string;
  trackingNumber: string | null;
  estimatedDelivery: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    productSlug: string;
    productImage: string;
    sku: string;
    price: number;
    quantity: number;
    selectedSize: string | null;
    selectedColor: string | null;
  }[];
  statusHistory: {
    id: string;
    status: string;
    message: string;
    location: string | null;
    createdAt: string;
  }[];
}

const PROGRESS_STEPS = ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

function OrderDetailInner() {
  const params = useParams<{ orderNumber: string }>();
  const searchParams = useSearchParams();
  const orderNumber = params.orderNumber;
  const email = searchParams.get("email") || "";
  const isConfirmedBanner = searchParams.get("confirmed") === "1";

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const query = email ? `?email=${encodeURIComponent(email)}` : "";
    fetch(`/api/orders/${orderNumber}${query}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) setError(data.error || "Order not found");
        else setOrder(data.order);
      })
      .catch(() => setError("Failed to fetch order"))
      .finally(() => setLoading(false));
  }, [orderNumber, email]);

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center">Loading invoice...</div>;
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Order Unavailable</h1>
        <p className="text-sm text-stone-500">{error}</p>
        <Link
          href="/orders/track"
          className="inline-block px-6 py-2.5 rounded-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-semibold"
        >
          Look Up Order Tracking
        </Link>
      </div>
    );
  }

  const shippingAddr = safeJsonParse<Record<string, string>>(order.shippingAddress, {});
  const billingAddr = safeJsonParse<Record<string, string>>(order.billingAddress, {});
  const currentStepIdx = PROGRESS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {isConfirmedBanner && (
        <div className="p-6 rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-xl font-bold text-emerald-900 dark:text-emerald-200">
                Order Confirmed — Thank You!
              </h2>
              <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                A confirmation receipt for <strong>{order.orderNumber}</strong> has been
                linked to {order.customerEmail}.
              </p>
            </div>
          </div>
          <Link
            href="/shop"
            className="px-5 py-2.5 rounded-full bg-emerald-600 text-white text-xs font-semibold whitespace-nowrap"
          >
            Continue Shopping
          </Link>
        </div>
      )}

      {/* Live Tracking Stepper */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-6 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Live Shipment Tracking
            </span>
            <h2 className="font-display text-2xl font-bold mt-0.5">
              {order.status === "CANCELLED" ? "Order Cancelled" : `Status: ${order.status}`}
            </h2>
          </div>
          {order.trackingNumber && (
            <div className="text-xs bg-stone-100 dark:bg-stone-800 px-3.5 py-2 rounded-xl font-mono">
              Tracking #: <strong>{order.trackingNumber}</strong>
            </div>
          )}
        </div>

        {order.status !== "CANCELLED" && (
          <div className="grid grid-cols-4 gap-2">
            {PROGRESS_STEPS.map((step, idx) => {
              const active = idx <= currentStepIdx;
              return (
                <div key={step} className="space-y-2">
                  <div
                    className={`h-2 rounded-full transition-colors ${
                      active ? "bg-brand-600" : "bg-stone-200 dark:bg-stone-800"
                    }`}
                  />
                  <p
                    className={`text-[11px] font-semibold text-center ${
                      active ? "text-stone-900 dark:text-white" : "text-stone-400"
                    }`}
                  >
                    {step}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <div className="space-y-3 pt-2 border-t border-stone-100 dark:border-stone-800">
          {order.statusHistory.map((ev) => (
            <div key={ev.id} className="flex items-start gap-3 text-xs">
              <Truck className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold">{ev.status}</span> &mdash; {ev.message}
                {ev.location && (
                  <span className="text-stone-400 ml-2">({ev.location})</span>
                )}
              </div>
              <span className="text-stone-400 whitespace-nowrap">
                {formatDate(ev.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Printable Invoice */}
      <div className="p-6 sm:p-10 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-stone-200 dark:border-stone-800">
          <div>
            <div className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-brand-600 text-white text-sm font-sans flex items-center justify-center">
                V
              </span>
              VELORA STUDIO
            </div>
            <p className="text-xs text-stone-500 mt-1">
              418 Mercer Street, SoHo, New York, NY 10013
            </p>
          </div>

          <div className="sm:text-right space-y-1">
            <h1 className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Official Tax Invoice
            </h1>
            <p className="font-mono font-bold text-lg">{order.orderNumber}</p>
            <p className="text-xs text-stone-500">Issued: {formatDate(order.createdAt)}</p>
            <button
              onClick={() => window.print()}
              className="no-print mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF Invoice
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 text-xs">
          <div className="space-y-1">
            <h3 className="font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> Shipping To
            </h3>
            <p className="font-semibold text-sm">{shippingAddr.fullName}</p>
            <p>{shippingAddr.line1}</p>
            {shippingAddr.line2 && <p>{shippingAddr.line2}</p>}
            <p>
              {shippingAddr.city}, {shippingAddr.state} {shippingAddr.postalCode}
            </p>
            <p>{shippingAddr.country}</p>
            <p className="text-stone-500">{shippingAddr.phone}</p>
          </div>

          <div className="space-y-1">
            <h3 className="font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1">
              <Package className="w-3.5 h-3.5" /> Billing &amp; Payment
            </h3>
            <p className="font-semibold text-sm">{billingAddr.fullName || order.customerName}</p>
            <p>{billingAddr.line1}</p>
            <p>
              {billingAddr.city}, {billingAddr.state} {billingAddr.postalCode}
            </p>
            <p className="pt-1">
              Method: <strong>{order.paymentMethod}</strong> &bull; Status:{" "}
              <strong>{order.paymentStatus}</strong>
            </p>
          </div>
        </div>

        {/* Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-800 text-xs text-stone-500 uppercase">
                <th className="py-3 text-left">Item</th>
                <th className="py-3 text-right">Qty</th>
                <th className="py-3 text-right">Unit Price</th>
                <th className="py-3 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-10 h-10 rounded-lg object-cover bg-stone-100"
                      />
                      <div>
                        <Link
                          href={`/products/${item.productSlug}`}
                          className="font-semibold hover:text-brand-600"
                        >
                          {item.productName}
                        </Link>
                        <p className="text-xs text-stone-500">
                          {[item.selectedColor, item.selectedSize, item.sku]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 text-right">{item.quantity}</td>
                  <td className="py-3.5 text-right">{formatCurrency(item.price)}</td>
                  <td className="py-3.5 text-right font-semibold">
                    {formatCurrency(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="max-w-xs ml-auto space-y-2 text-sm pt-4 border-t border-stone-200 dark:border-stone-800">
          <div className="flex justify-between">
            <span className="text-stone-500">Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Discount ({order.couponCode})</span>
              <span>-{formatCurrency(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-stone-500">Shipping</span>
            <span>
              {order.shippingCost === 0 ? "Free" : formatCurrency(order.shippingCost)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Tax</span>
            <span>{formatCurrency(order.taxAmount)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-stone-200 dark:border-stone-800 text-base font-bold">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading order...</div>}>
      <OrderDetailInner />
    </Suspense>
  );
}
