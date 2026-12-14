"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [resetPreviewUrl, setResetPreviewUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setMessage(data.message || "Check your email.");
      if (data.resetPreviewUrl) setResetPreviewUrl(data.resetPreviewUrl);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[72vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-8 shadow-xl space-y-5">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold">Reset Your Password</h1>
          <p className="text-sm text-stone-500">
            Enter your account email to receive a secure password reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-semibold"
          >
            {loading ? "Generating Link..." : "Send Reset Link"}
          </button>
        </form>

        {message && (
          <div className="p-4 rounded-xl bg-stone-100 dark:bg-stone-800 text-xs space-y-2">
            <p className="font-medium">{message}</p>
            {resetPreviewUrl && (
              <Link
                href={resetPreviewUrl.replace(/^https?:\/\/[^/]+/, "")}
                className="inline-block text-brand-600 font-semibold underline"
              >
                Open Password Reset Page &rarr;
              </Link>
            )}
          </div>
        )}

        <Link
          href="/auth/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
        </Link>
      </div>
    </div>
  );
}
