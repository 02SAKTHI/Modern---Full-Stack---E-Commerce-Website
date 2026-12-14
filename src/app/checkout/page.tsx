"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Banknote,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Tag,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { AddressDTO, formatCurrency } from "@/lib/types";

export default function CheckoutPage() {
  const {
    user,
    cart,
    totals,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    clearCart,
    showToast,
  } = useStore();
  const router = useRouter();

  const [savedAddresses, setSavedAddresses] = useState<AddressDTO[]>([]);
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [shipping, setShipping] = useState({
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States",
  });
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billing, setBilling] = useState({
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States",
  });

  const [paymentMethod, setPaymentMethod] = useState<"STRIPE" | "RAZORPAY" | "COD">(
    "STRIPE"
  );
  const [cardNumber, setCardNumber] = useState("4242 •••• •••• 4242");
  const [cardExpiry, setCardExpiry] = useState("08/28");
  const [cardCvc, setCardCvc] = useState("424");
  const [upiId, setUpiId] = useState("alex@okaxis");
  const [notes, setNotes] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setCustomerEmail(user.email);
      setCustomerName(user.name);
      fetch("/api/account/addresses")
        .then((r) => r.json())
        .then((d) => {
          const list: AddressDTO[] = d.addresses || [];
          setSavedAddresses(list);
          const def = list.find((a) => a.isDefault) || list[0];
          if (def) {
            setShipping({
              fullName: def.fullName,
              phone: def.phone,
              line1: def.line1,
              line2: def.line2 || "",
              city: def.city,
              state: def.state,
              postalCode: def.postalCode,
              country: def.country,
            });
          } else {
            setShipping((s) => ({
              ...s,
              fullName: user.name,
              phone: user.phone || "",
            }));
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const selectSavedAddress = (addr: AddressDTO) => {
    setShipping({
      fullName: addr.fullName,
      phone: addr.phone,
      line1: addr.line1,
      line2: addr.line2 || "",
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
    });
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    const res = await applyCouponCode(couponCode.trim());
    if (!res.ok) showToast(res.message, "error");
    else setCouponCode("");
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    setError("");
    try {
      let paymentIntentId: string | undefined;

      if (paymentMethod === "STRIPE") {
        const intentRes = await fetch("/api/payments/stripe-intent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: totals.total }),
        });
        const intentData = await intentRes.json();
        if (!intentRes.ok) {
          throw new Error(intentData.error || "Payment initialization failed.");
        }
        paymentIntentId = intentData.paymentIntentId;
      } else if (paymentMethod === "RAZORPAY") {
        paymentIntentId = `pay_rzp_${Date.now()}`;
      }

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerEmail,
          customerName: customerName || shipping.fullName,
          items: cart.map((c) => ({
            productId: c.productId,
            quantity: c.quantity,
            selectedSize: c.selectedSize,
            selectedColor: c.selectedColor,
          })),
          shippingAddress: shipping,
          billingAddress: sameAsShipping ? shipping : billing,
          sameAsShipping,
          paymentMethod,
          paymentIntentId,
          couponCode: appliedCoupon?.code || null,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not place order.");
      }

      await clearCart();
      showToast(`Order ${data.order.orderNumber} confirmed!`);
      router.push(
        `/orders/${data.order.orderNumber}?email=${encodeURIComponent(
          customerEmail
        )}&confirmed=1`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout error.");
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold">Nothing to Checkout</h1>
        <p className="text-sm text-stone-500">Add items to your bag before checking out.</p>
        <Link
          href="/shop"
          className="inline-block px-6 py-3 rounded-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-semibold"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Secure Checkout</h1>
          <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-1">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            256-bit TLS encrypted payment &amp; order processing
          </p>
        </div>
        {!user && (
          <Link href="/auth/login" className="text-xs font-semibold text-brand-600 hover:underline">
            Have an account? Sign in &rarr;
          </Link>
        )}
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-12 gap-10">
        {/* Left: Forms */}
        <div className="lg:col-span-7 space-y-8">
          {/* Contact Info */}
          <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
            <h2 className="font-display text-xl font-bold">1. Contact Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-stone-500 block mb-1">
                  Full Name
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-500 block mb-1">
                  Email (for receipt &amp; tracking)
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
                />
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
            <h2 className="font-display text-xl font-bold">2. Shipping Address</h2>

            {savedAddresses.length > 0 && (
              <div className="flex flex-wrap gap-2 pb-2">
                {savedAddresses.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => selectSavedAddress(a)}
                    className="px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-medium hover:border-brand-600"
                  >
                    Use {a.label}: {a.line1}
                  </button>
                ))}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Recipient Full Name"
                value={shipping.fullName}
                onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                required
                placeholder="Phone Number"
                value={shipping.phone}
                onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                required
                placeholder="Street Address"
                value={shipping.line1}
                onChange={(e) => setShipping({ ...shipping, line1: e.target.value })}
                className="sm:col-span-2 px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                placeholder="Apartment, Suite, Unit (Optional)"
                value={shipping.line2}
                onChange={(e) => setShipping({ ...shipping, line2: e.target.value })}
                className="sm:col-span-2 px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                required
                placeholder="City"
                value={shipping.city}
                onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                required
                placeholder="State / Province"
                value={shipping.state}
                onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                required
                placeholder="Postal / ZIP Code"
                value={shipping.postalCode}
                onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                required
                placeholder="Country"
                value={shipping.country}
                onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
            </div>

            {/* Billing toggle */}
            <label className="flex items-center gap-2 text-xs font-medium pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={sameAsShipping}
                onChange={(e) => setSameAsShipping(e.target.checked)}
              />
              Billing address is the same as shipping address
            </label>

            {!sameAsShipping && (
              <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-stone-200 dark:border-stone-800">
                <input
                  required
                  placeholder="Billing Full Name"
                  value={billing.fullName}
                  onChange={(e) => setBilling({ ...billing, fullName: e.target.value })}
                  className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
                />
                <input
                  required
                  placeholder="Billing Phone"
                  value={billing.phone}
                  onChange={(e) => setBilling({ ...billing, phone: e.target.value })}
                  className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
                />
                <input
                  required
                  placeholder="Billing Street Address"
                  value={billing.line1}
                  onChange={(e) => setBilling({ ...billing, line1: e.target.value })}
                  className="sm:col-span-2 px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
                />
                <input
                  required
                  placeholder="City"
                  value={billing.city}
                  onChange={(e) => setBilling({ ...billing, city: e.target.value })}
                  className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
                />
                <input
                  required
                  placeholder="State"
                  value={billing.state}
                  onChange={(e) => setBilling({ ...billing, state: e.target.value })}
                  className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
                />
                <input
                  required
                  placeholder="Postal Code"
                  value={billing.postalCode}
                  onChange={(e) => setBilling({ ...billing, postalCode: e.target.value })}
                  className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
                />
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
            <h2 className="font-display text-xl font-bold">3. Payment Method</h2>

            <div className="grid sm:grid-cols-3 gap-3">
              {[
                {
                  id: "STRIPE",
                  title: "Card (Stripe)",
                  sub: "Visa, Mastercard, Amex",
                  icon: CreditCard,
                },
                {
                  id: "RAZORPAY",
                  title: "Razorpay",
                  sub: "UPI, Cards, NetBanking",
                  icon: Smartphone,
                },
                {
                  id: "COD",
                  title: "Cash on Delivery",
                  sub: "Pay upon arrival",
                  icon: Banknote,
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id as "STRIPE" | "RAZORPAY" | "COD")}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    paymentMethod === m.id
                      ? "border-brand-600 bg-brand-50/50 dark:bg-brand-950/30 ring-2 ring-brand-600/20"
                      : "border-stone-200 dark:border-stone-700 hover:border-stone-400"
                  }`}
                >
                  <m.icon className="w-5 h-5 text-brand-600 mb-2" />
                  <p className="font-bold text-sm">{m.title}</p>
                  <p className="text-[11px] text-stone-500">{m.sub}</p>
                </button>
              ))}
            </div>

            {paymentMethod === "STRIPE" && (
              <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 space-y-3">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Stripe Encrypted Card Form (Sandbox Ready)</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <input
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="Card Number"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 font-mono"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="MM/YY"
                    className="px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 font-mono"
                  />
                  <input
                    required
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    placeholder="CVC"
                    className="px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 font-mono"
                  />
                </div>
              </div>
            )}

            {paymentMethod === "RAZORPAY" && (
              <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 space-y-2">
                <label className="text-xs font-semibold text-stone-500 block">
                  UPI ID / Razorpay Checkout Handle
                </label>
                <input
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="name@upi"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700"
                />
              </div>
            )}

            {paymentMethod === "COD" && (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200">
                Pay securely in cash or via mobile card terminal when our courier delivers
                your package.
              </div>
            )}

            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Delivery instructions (optional, e.g. Leave with concierge)"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            />
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-5 shadow-sm">
            <h2 className="font-display text-xl font-bold">Order Review</h2>

            <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover bg-stone-100"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{item.name}</p>
                    <p className="text-xs text-stone-500">
                      Qty {item.quantity}
                      {item.selectedColor ? ` • ${item.selectedColor}` : ""}
                      {item.selectedSize ? ` • ${item.selectedSize}` : ""}
                    </p>
                  </div>
                  <span className="text-sm font-bold">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Promo Code */}
            <div className="pt-3 border-t border-stone-200 dark:border-stone-800">
              {appliedCoupon ? (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    {appliedCoupon.code} (-{formatCurrency(appliedCoupon.discountAmount)})
                  </span>
                  <button type="button" onClick={removeCoupon}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon code"
                    className="flex-1 px-3 py-2 text-xs rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs font-semibold"
                  >
                    Apply
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-3 border-t border-stone-200 dark:border-stone-800 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">Subtotal</span>
                <span>{formatCurrency(totals.subtotal)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Promo Discount</span>
                  <span>-{formatCurrency(totals.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-stone-500">Shipping</span>
                <span>
                  {totals.shippingCost === 0 ? "Free" : formatCurrency(totals.shippingCost)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Estimated Tax (8%)</span>
                <span>{formatCurrency(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-stone-200 dark:border-stone-800 text-lg font-bold">
                <span>Total Due</span>
                <span>{formatCurrency(totals.total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-lg shadow-brand-600/25 transition-all disabled:opacity-50"
            >
              {submitting
                ? "Authorizing & Placing Order..."
                : paymentMethod === "COD"
                ? `Place COD Order • ${formatCurrency(totals.total)}`
                : `Pay ${formatCurrency(totals.total)} & Confirm Order`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
