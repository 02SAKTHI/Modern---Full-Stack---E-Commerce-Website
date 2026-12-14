"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  MapPin,
  Package,
  Plus,
  ShieldAlert,
  Trash2,
  User,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { AddressDTO, formatCurrency, formatDate } from "@/lib/types";

interface OrderSummaryRow {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
  items: { id: string; productName: string; productImage: string; quantity: number }[];
}

function AccountDashboardInner() {
  const { user, authLoading, refreshUser, showToast } = useStore();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tab, setTab] = useState<"profile" | "addresses" | "orders">(
    (searchParams.get("tab") as "profile" | "addresses" | "orders") || "profile"
  );

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState<AddressDTO[]>([]);
  const [orders, setOrders] = useState<OrderSummaryRow[]>([]);
  const [showNewAddr, setShowNewAddr] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States",
    isDefault: true,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    } else if (user) {
      setName(user.name);
      setPhone(user.phone || "");
      setAddrForm((f) => ({ ...f, fullName: user.name, phone: user.phone || "" }));
    }
  }, [user, authLoading, router]);

  const loadAccountData = useCallback(async () => {
    if (!user) return;
    const [addrRes, ordRes] = await Promise.all([
      fetch("/api/account/addresses", { cache: "no-store" }),
      fetch("/api/orders", { cache: "no-store" }),
    ]);
    if (addrRes.ok) {
      const d = await addrRes.json();
      setAddresses(d.addresses || []);
    }
    if (ordRes.ok) {
      const d = await ordRes.json();
      setOrders(d.orders || []);
    }
  }, [user]);

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: phone || null,
          ...(newPassword ? { currentPassword, newPassword } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Update failed", "error");
      } else {
        setCurrentPassword("");
        setNewPassword("");
        await refreshUser();
        showToast("Profile updated!");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Failed to save address", "error");
      return;
    }
    setShowNewAddr(false);
    setAddrForm({
      label: "Home",
      fullName: user?.name || "",
      phone: user?.phone || "",
      line1: "",
      line2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "United States",
      isDefault: false,
    });
    loadAccountData();
    showToast("Address saved!");
  };

  const handleDeleteAddress = async (id: string) => {
    await fetch(`/api/account/addresses/${id}`, { method: "DELETE" });
    loadAccountData();
    showToast("Address deleted", "info");
  };

  const handleSetDefault = async (id: string) => {
    await fetch(`/api/account/addresses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    loadAccountData();
    showToast("Default address updated");
  };

  if (authLoading || !user) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-stone-500">
        Loading your account...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200 dark:border-stone-800 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">My Account</h1>
          <div className="flex items-center gap-2.5 mt-1 text-sm text-stone-500">
            <span>{user.email}</span>
            {user.emailVerified ? (
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 font-medium">
                <CheckCircle2 className="w-3 h-3" /> Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
                <ShieldAlert className="w-3 h-3" /> Unverified Email
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 bg-stone-100 dark:bg-stone-900 p-1 rounded-2xl">
          {[
            { id: "profile", label: "Profile", icon: User },
            { id: "addresses", label: "Addresses", icon: MapPin },
            { id: "orders", label: `Orders (${orders.length})`, icon: Package },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id as "profile" | "addresses" | "orders")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                tab === item.id
                  ? "bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-xs"
                  : "text-stone-500 hover:text-stone-900 dark:hover:text-white"
              }`}
            >
              <item.icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Profile */}
      {tab === "profile" && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-display text-xl font-bold">Profile &amp; Security</h2>
          <div>
            <label className="text-xs font-semibold text-stone-500 block mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-500 block mb-1.5">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            />
          </div>

          <div className="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Change Password (Optional)
            </h3>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              className="w-full px-4 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 characters)"
              className="w-full px-4 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="px-6 py-3 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-semibold hover:opacity-90"
          >
            {savingProfile ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}

      {/* Tab 2: Addresses */}
      {tab === "addresses" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Saved Addresses</h2>
            <button
              onClick={() => setShowNewAddr(!showNewAddr)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs font-semibold"
            >
              <Plus className="w-4 h-4" /> Add New Address
            </button>
          </div>

          {showNewAddr && (
            <form
              onSubmit={handleAddAddress}
              className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 grid sm:grid-cols-2 gap-4"
            >
              <input
                required
                placeholder="Label (Home, Office)"
                value={addrForm.label}
                onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                required
                placeholder="Full Name"
                value={addrForm.fullName}
                onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                required
                placeholder="Phone"
                value={addrForm.phone}
                onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                required
                placeholder="Street Address"
                value={addrForm.line1}
                onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                placeholder="Apt / Suite (Optional)"
                value={addrForm.line2}
                onChange={(e) => setAddrForm({ ...addrForm, line2: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                required
                placeholder="City"
                value={addrForm.city}
                onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                required
                placeholder="State / Province"
                value={addrForm.state}
                onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <input
                required
                placeholder="Postal Code"
                value={addrForm.postalCode}
                onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                className="px-3.5 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
              />
              <div className="sm:col-span-2 flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={addrForm.isDefault}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, isDefault: e.target.checked })
                    }
                  />
                  Set as default shipping address
                </label>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-semibold"
                >
                  Save Address
                </button>
              </div>
            </form>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="text-xs font-semibold text-brand-600">Default</span>
                    )}
                  </div>
                  <p className="font-semibold text-sm">{addr.fullName}</p>
                  <p className="text-xs text-stone-500 mt-1">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ""}
                  </p>
                  <p className="text-xs text-stone-500">
                    {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                  </p>
                  <p className="text-xs text-stone-500 mt-1">{addr.phone}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-stone-100 dark:border-stone-800">
                  {!addr.isDefault ? (
                    <button
                      onClick={() => handleSetDefault(addr.id)}
                      className="text-xs font-semibold text-brand-600 hover:underline"
                    >
                      Make Default
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    onClick={() => handleDeleteAddress(addr.id)}
                    className="text-xs text-stone-400 hover:text-red-500 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Order History */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
              <Package className="w-10 h-10 text-stone-400 mx-auto" />
              <p className="text-sm text-stone-500">You haven&apos;t placed any orders yet.</p>
              <Link
                href="/shop"
                className="inline-block px-5 py-2.5 rounded-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs font-semibold"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono font-bold text-sm">{order.orderNumber}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-100 text-brand-800 dark:bg-brand-950/60 dark:text-brand-300">
                      {order.status}
                    </span>
                    <span className="text-xs text-stone-400">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-2 text-xs bg-stone-50 dark:bg-stone-800 px-2.5 py-1.5 rounded-xl"
                      >
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="w-6 h-6 rounded object-cover"
                        />
                        <span className="max-w-[160px] truncate font-medium">
                          {item.productName}
                        </span>
                        <span className="text-stone-400">&times;{item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs text-stone-500">Total ({order.paymentMethod})</p>
                    <p className="font-bold text-base">{formatCurrency(order.total)}</p>
                  </div>
                  <Link
                    href={`/orders/${order.orderNumber}`}
                    className="px-4 py-2.5 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs font-semibold hover:opacity-90 whitespace-nowrap"
                  >
                    Invoice &amp; Track
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading account...</div>}>
      <AccountDashboardInner />
    </Suspense>
  );
}
