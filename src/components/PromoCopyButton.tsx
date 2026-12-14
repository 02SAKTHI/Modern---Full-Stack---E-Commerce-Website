"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function PromoCopyButton({
  code,
  label,
}: {
  code: string;
  label: string;
}) {
  const { showToast } = useStore();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    showToast(`Code ${code} copied to clipboard!`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="group flex items-center justify-between gap-4 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-sm transition-all text-left"
    >
      <div>
        <div className="font-mono text-sm font-bold text-brand-300">{code}</div>
        <div className="text-xs text-stone-300">{label}</div>
      </div>
      <span className="p-2 rounded-xl bg-white/10 text-white">
        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
      </span>
    </button>
  );
}
