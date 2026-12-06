"use client";

import { useState } from "react";

export default function ShareBar({
  title,
  path,
}: {
  title: string;
  path: string;
}) {
  const [copied, setCopied] = useState(false);

  const getFullUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}${path}`;
    }
    return `https://smkmarhas.sch.id${path}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getFullUrl());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback unavailable
    }
  };

  const handleWhatsapp = () => {
    const url = getFullUrl();
    const text = encodeURIComponent(`${title}\n${url}`);
    window.open(
      `https://wa.me/?text=${text}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleWhatsapp}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
      >
        <span>Bagikan ke WhatsApp</span>
      </button>
      <button
        type="button"
        onClick={() => void handleCopy()}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-slate-100"
      >
        <span>{copied ? "Tautan Tersalin ✓" : "Salin Tautan"}</span>
      </button>
    </div>
  );
}
