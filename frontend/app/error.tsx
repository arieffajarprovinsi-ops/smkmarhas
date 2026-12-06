"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("SMK Marhas UI Error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4f8fd] px-6 py-20 text-center text-[#0b2340]">
      <span className="rounded-full bg-rose-50 px-4 py-1.5 text-xs font-bold text-rose-600 ring-1 ring-rose-200">
        Kendala Teknis Sementara
      </span>
      <h1 className="font-display mt-5 text-2xl font-bold sm:text-4xl">
        Terjadi gangguan saat memuat halaman.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
        Silakan muat ulang halaman atau kembali ke Beranda SMK Marhas Margahayu.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="cursor-pointer rounded-full bg-[#007cc3] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#00649e] sm:text-sm"
        >
          Coba Muat Ulang
        </button>
        <Link
          href="/"
          className="rounded-full bg-white px-6 py-3 text-xs font-semibold text-[#0b2340] ring-1 ring-slate-200 transition hover:bg-slate-50 sm:text-sm"
        >
          Ke Beranda
        </Link>
      </div>
    </div>
  );
}
