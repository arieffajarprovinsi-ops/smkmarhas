"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileText,
  Printer,
  QrCode,
  Receipt,
  RefreshCw,
  Scissors,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface InvoiceLineItem {
  id: string;
  name: string;
  qty: number;
  price: number;
}

export interface StudentInvoicePreset {
  unitTitle: string;
  unitSub: string;
  invoiceNo: string;
  dateStr: string;
  customer: string;
  paymentMethod: string;
  items: InvoiceLineItem[];
}

const PRESETS: Record<"pplg" | "teknik-mesin", StudentInvoicePreset> = {
  pplg: {
    unitTitle: "TEFA DIGITAL STUDIO PPLG",
    unitSub: "Unit Produksi Software SMK Marhas Margahayu",
    invoiceNo: "INV-PPLG-2026-042",
    dateStr: "06 Des 2026 · 14:20 WIB",
    customer: "Koperasi & Mitra UMKM Bandung",
    paymentMethod: "QRIS Nontunai",
    items: [
      { id: "1", name: "Pembuatan Web Kasir & Stok", qty: 1, price: 850000 },
      { id: "2", name: "Integrasi Cetak Struk Thermal", qty: 1, price: 250000 },
      { id: "3", name: "Setup Hosting & Domain .id", qty: 1, price: 150000 },
    ],
  },
  "teknik-mesin": {
    unitTitle: "UPJ BENGKEL MSM MARHAS",
    unitSub: "Workshop CNC & Servis Otomotif SMK Marhas",
    invoiceNo: "INV-TMO-2026-118",
    dateStr: "06 Des 2026 · 15:05 WIB",
    customer: "PT Mitra Manufaktur Presisi",
    paymentMethod: "Transfer Bank",
    items: [
      { id: "1", name: "Bubut Poros Baja S45C (±0.02mm)", qty: 4, price: 120000 },
      { id: "2", name: "Milling Bushing Aluminium CNC", qty: 6, price: 65000 },
      { id: "3", name: "Tune-Up & Diagnostik Scanner EFI", qty: 1, price: 180000 },
    ],
  },
};

function formatRupiah(val: number): string {
  return `Rp ${val.toLocaleString("id-ID")}`;
}

export function InvoicePrinterDemo({
  slug = "pplg",
  isDark = false,
  className,
}: {
  slug?: "pplg" | "teknik-mesin";
  isDark?: boolean;
  className?: string;
}) {
  const preset = PRESETS[slug];
  const [format, setFormat] = useState<"thermal" | "a4">("thermal");
  const [status, setStatus] = useState<
    "idle" | "printing" | "completed" | "torn"
  >("idle");
  const [progress, setProgress] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const subtotal = preset.items.reduce((s, it) => s + it.qty * it.price, 0);

  const playClickTone = (freq = 520, dur = 0.03) => {
    if (!soundOn || typeof window === "undefined") return;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {
      // Ignore WebAudio restriction
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startPrint = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setStatus("printing");
    setProgress(0);
    playClickTone(640, 0.05);

    let pct = 0;
    timerRef.current = setInterval(() => {
      pct += 10;
      playClickTone(380 + (pct % 3) * 45, 0.02);
      if (pct >= 100) {
        if (timerRef.current) clearInterval(timerRef.current);
        setProgress(100);
        setStatus("completed");
        playClickTone(880, 0.08);
      } else {
        setProgress(pct);
      }
    }, 140);
  };

  const handleTear = () => {
    playClickTone(260, 0.07);
    setStatus("torn");
  };

  const handleReset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setStatus("idle");
    setProgress(0);
  };

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-2xl flex-col items-center select-none",
        className,
      )}
    >
      {/* Format & Sound Toolbar */}
      <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setFormat("thermal");
            handleReset();
          }}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
            format === "thermal"
              ? "bg-[#0b2340] text-white dark:bg-[#007cc3]"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
          )}
        >
          <Receipt className="h-3.5 w-3.5" />
          <span>Struk Kasir POS</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setFormat("a4");
            handleReset();
          }}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
            format === "a4"
              ? "bg-[#0b2340] text-white dark:bg-[#007cc3]"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
          )}
        >
          <FileText className="h-3.5 w-3.5" />
          <span>Faktur Resmi A4</span>
        </button>

        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          title="Efek suara mekanik printer"
        >
          {soundOn ? (
            <Volume2 className="h-3.5 w-3.5 text-[#007cc3]" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-slate-400" />
          )}
          <span>{soundOn ? "Suara Aktif" : "Suara Mati"}</span>
        </button>
      </div>

      {/* Hardware Printer Chassis */}
      <motion.div
        animate={
          status === "printing"
            ? { x: [-0.4, 0.4, -0.3, 0.3, 0] }
            : { x: 0 }
        }
        transition={{
          repeat: status === "printing" ? Infinity : 0,
          duration: 0.16,
        }}
        className={cn(
          "relative z-20 w-full rounded-2xl border-2 p-4 shadow-xl transition-colors",
          format === "thermal" ? "max-w-sm" : "max-w-lg",
          isDark
            ? "border-slate-700 bg-gradient-to-b from-slate-800 to-slate-900 text-white"
            : "border-slate-300 bg-gradient-to-b from-white via-slate-50 to-slate-200/80 text-slate-900",
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0b2340] text-white dark:bg-[#007cc3]">
              <Printer className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-extrabold tracking-wide uppercase">
                {format === "thermal" ? "POS Thermal 80mm" : "LaserJet Faktur A4"}
              </p>
              <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                MODUL CETAK OTOMATIS SISWA
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-md border border-slate-300/80 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
              {status === "idle" && "SIAP CETAK"}
              {status === "printing" && `MENCETAK ${progress}%`}
              {status === "completed" && "SELESAI"}
              {status === "torn" && "TERCETAK"}
            </span>
            <span
              className={cn(
                "h-2.5 w-2.5 rounded-full",
                status === "printing"
                  ? "animate-ping bg-amber-400"
                  : "bg-[#007cc3]",
              )}
            />
          </div>
        </div>

        {/* Paper Ejection Slot */}
        <div className="mt-3 h-2.5 w-full rounded-full bg-slate-900 shadow-inner dark:bg-black" />
      </motion.div>

      {/* Emerging Paper Sheet */}
      <div
        className={cn(
          "relative z-10 -mt-1.5 flex w-full justify-center",
          format === "thermal" ? "max-w-[330px]" : "max-w-[460px]",
        )}
      >
        <AnimatePresence mode="wait">
          {status !== "idle" && (
            <motion.div
              key={`${format}-${status === "torn" ? "torn" : "attached"}`}
              initial={
                status === "torn"
                  ? { y: 0, rotate: 0 }
                  : { height: 0, opacity: 0.9 }
              }
              animate={
                status === "torn"
                  ? { y: 14, rotate: -2, scale: 0.985 }
                  : { height: "auto", opacity: 1 }
              }
              exit={{ opacity: 0, height: 0 }}
              transition={
                status === "torn"
                  ? { type: "spring", stiffness: 260, damping: 18 }
                  : { duration: 1.35, ease: [0.16, 1, 0.3, 1] }
              }
              className="w-full overflow-hidden"
            >
              <div className="relative border border-slate-200 bg-white p-5 font-mono text-slate-900 shadow-2xl">
                {/* Header */}
                <div className="border-b border-dashed border-slate-300 pb-3 text-center">
                  <p className="font-sans text-sm font-extrabold tracking-tight text-[#0b2340]">
                    {preset.unitTitle}
                  </p>
                  <p className="mt-0.5 font-sans text-[11px] text-slate-500">
                    {preset.unitSub}
                  </p>
                  <p className="mt-1.5 text-[10px] text-slate-500">
                    {preset.invoiceNo} · {preset.dateStr}
                  </p>
                </div>

                <div className="mt-3 flex justify-between text-[11px]">
                  <span className="text-slate-500">Pelanggan:</span>
                  <span className="font-bold">{preset.customer}</span>
                </div>

                {/* Line Items */}
                <div className="mt-3 space-y-2 border-t border-b border-dashed border-slate-300 py-3 text-[11px]">
                  {preset.items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-800">
                          {item.name}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {item.qty} x {formatRupiah(item.price)}
                        </p>
                      </div>
                      <span className="shrink-0 font-bold">
                        {formatRupiah(item.qty * item.price)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="mt-3 space-y-1 text-xs">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Metode Bayar</span>
                    <span>{preset.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-[#0b2340]">
                    <span>TOTAL BAYAR</span>
                    <span>{formatRupiah(subtotal)}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-dashed border-slate-200 pt-3">
                  <div className="text-[10px] leading-tight text-slate-500">
                    <p className="font-bold text-slate-700">
                      TERVERIFIKASI SISTEM
                    </p>
                    <p>SMK Marhas Margahayu</p>
                  </div>
                  <QrCode className="h-9 w-9 text-slate-800" />
                </div>

                {/* Rubber Stamp on Complete */}
                {(status === "completed" || status === "torn") && (
                  <motion.div
                    initial={{ scale: 1.6, opacity: 0, rotate: -14 }}
                    animate={{ scale: 1, opacity: 1, rotate: -10 }}
                    className="pointer-events-none absolute right-5 bottom-12 rounded-lg border-2 border-[#007cc3] px-2.5 py-0.5 font-sans text-xs font-black tracking-widest text-[#007cc3] uppercase"
                  >
                    LUNAS
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        {status === "idle" && (
          <button
            type="button"
            onClick={startPrint}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0b2340] px-6 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-[#153966] dark:bg-[#007cc3]"
          >
            <Printer className="h-4 w-4" />
            <span>Cetak Faktur Sekarang</span>
          </button>
        )}

        {status === "printing" && (
          <button
            type="button"
            disabled
            className="inline-flex cursor-wait items-center gap-2 rounded-full bg-slate-800 px-6 py-2.5 text-xs font-bold text-white opacity-90"
          >
            <RefreshCw className="h-3.5 w-3.5 animate-spin text-amber-400" />
            <span>Mencetak Kertas... {progress}%</span>
          </button>
        )}

        {status === "completed" && (
          <>
            {format === "thermal" && (
              <button
                type="button"
                onClick={handleTear}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-md transition hover:bg-amber-400"
              >
                <Scissors className="h-3.5 w-3.5" />
                <span>Sobek Struk</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Ulangi</span>
            </button>
          </>
        )}

        {status === "torn" && (
          <button
            type="button"
            onClick={startPrint}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0b2340] px-6 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-[#153966] dark:bg-[#007cc3]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Cetak Transaksi Baru</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default InvoicePrinterDemo;
