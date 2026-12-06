"use client";

import React from "react";
import {
  AlertOctagon,
  ClipboardCheck,
  Cog,
  HardHat,
  Ruler,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const TMO_WORK_PRINCIPLES = [
  {
    code: "01",
    title: "APD Wajib & Keselamatan Diri (K3)",
    desc: "Selalu kenakan kacamata pelindung, sepatu safety berujung baja, wearpack terkatup rapat, serta lepas jam tangan atau aksesori sebelum mengoperasikan mesin berputar.",
    Icon: HardHat,
  },
  {
    code: "02",
    title: "Prinsip Kerja & Cekam Benda Kerja",
    desc: "Pastikan benda kerja terpasang kokoh di chuck bubut atau ragum CNC, lepas kunci cekam sebelum spindle berputar, dan periksa arah potong pahat sesuai gambar kerja.",
    Icon: Cog,
  },
  {
    code: "03",
    title: "Verifikasi G-Code & Dry Run CNC",
    desc: "Jalankan simulasi program serta uji lintasan tanpa pemakanan terlebih dahulu, verifikasi koordinat titik nol, lalu tutup pintu pelindung sebelum eksekusi otomatis.",
    Icon: ClipboardCheck,
  },
  {
    code: "04",
    title: "Budaya 5R Bengkel Industri",
    desc: "Terapkan Ringkas, Rapi, Resik, Rawat, dan Rajin: jaga lantai bengkel bebas tumpahan oli maupun geram logam serta kembalikan perkakas sesuai papan bayangan.",
    Icon: Sparkles,
  },
  {
    code: "05",
    title: "Kalibrasi Metrologi Presisi",
    desc: "Periksa dimensi komponen secara berkala memakai mikrometer dan jangka sorong terkalibrasi hingga toleransi ketat 0.02 mm sebelum diserahkan ke QC akhir.",
    Icon: Ruler,
  },
  {
    code: "06",
    title: "Shutdown & Tanggap Darurat",
    desc: "Kenali letak tombol Emergency Stop, putus sakelar daya utama setelah spindle berhenti sempurna, dan bersihkan serbuk geram menggunakan kuas khusus.",
    Icon: AlertOctagon,
  },
];

/**
 * Industrial Workshop Principles & K3 Safety Poster Section for Teknik Mesin (TMO).
 * Follows the framed alternating white-chevron-wing + deep-blue ribbon architecture.
 */
export default function TmoWorkPrinciplesBoard() {
  return (
    <section className="mt-16">
      <div className="mx-auto max-w-4xl overflow-hidden rounded-[30px] border-[4px] border-[#c2410c] bg-[#fffaf5] p-5 shadow-[0_18px_48px_rgba(124,45,18,0.1)] sm:p-9 lg:p-11">
        {/* Centered Bold Poster Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-extrabold tracking-[0.2em] text-[#c2410c] uppercase">
            SOP Workshop Manufaktur &amp; Otomotif
          </p>

          <h3 className="font-display mt-3 text-3xl leading-[1.06] font-black tracking-tight text-[#7c2d12] uppercase sm:text-4xl lg:text-[2.65rem]">
            Prinsip Kerja &amp; Keamanan Bengkel TMO
          </h3>

          <p className="mt-2.5 text-xs font-medium text-slate-600 sm:text-sm">
            Enam standar utama keselamatan K3, budaya 5R, serta disiplin operasi
            mesin bubut, CNC, dan diagnostik otomotif di SMK Marhas.
          </p>
        </div>

        {/* 6 Alternating Zig-Zag Interlocking Ribbon Rows */}
        <div className="mt-8 space-y-5 sm:mt-10 sm:space-y-6">
          {TMO_WORK_PRINCIPLES.map((item, idx) => {
            const Icon = item.Icon;
            const iconOnLeft = idx % 2 === 0;

            return (
              <article
                key={item.code}
                className={cn(
                  "group relative flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-0",
                  !iconOnLeft && "sm:flex-row-reverse",
                )}
              >
                {/* White Chevron Wing Holding Technical Icon */}
                <div
                  className={cn(
                    "relative z-20 flex shrink-0 items-center justify-center sm:w-40",
                    iconOnLeft ? "sm:-mr-5" : "sm:-ml-5",
                  )}
                >
                  <div
                    style={{
                      clipPath: iconOnLeft
                        ? "polygon(0% 0%, 84% 0%, 100% 50%, 84% 100%, 0% 100%, 14% 50%)"
                        : "polygon(16% 0%, 100% 0%, 86% 50%, 100% 100%, 16% 100%, 0% 50%)",
                    }}
                    className="flex h-24 w-full items-center justify-center bg-[#7c2d12] p-[2.5px] shadow-[4px_6px_14px_rgba(124,45,18,0.18)] transition-transform duration-300 group-hover:scale-[1.03] sm:h-28"
                  >
                    <div
                      style={{
                        clipPath: iconOnLeft
                          ? "polygon(0% 0%, 84% 0%, 100% 50%, 84% 100%, 0% 100%, 14% 50%)"
                          : "polygon(16% 0%, 100% 0%, 86% 50%, 100% 100%, 16% 100%, 0% 50%)",
                      }}
                      className="flex h-full w-full flex-col items-center justify-center bg-white"
                    >
                      <Icon
                        className="h-9 w-9 text-[#ea580c] transition-transform duration-300 group-hover:scale-110 sm:h-10 sm:w-10"
                        strokeWidth={2}
                      />
                      <span className="mt-1 font-mono text-[10px] font-black tracking-widest text-[#7c2d12]">
                        SOP {item.code}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Industrial Orange Ribbon Banner Card */}
                <div
                  className={cn(
                    "relative z-10 flex-1 rounded-2xl border-2 border-[#7c2d12] bg-gradient-to-b from-[#f97316] to-[#c2410c] px-5 py-4 text-white shadow-[0_10px_24px_rgba(124,45,18,0.2)] sm:py-5",
                    iconOnLeft
                      ? "sm:rounded-l-lg sm:pr-6 sm:pl-9"
                      : "sm:rounded-r-lg sm:pr-9 sm:pl-6",
                  )}
                >
                  {/* White Pill Title Header inside Ribbon */}
                  <div className="inline-block rounded-lg bg-white px-3.5 py-1 shadow-xs">
                    <h4 className="font-display text-xs font-black tracking-wide text-[#9a3412] uppercase sm:text-sm">
                      {item.title}
                    </h4>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed font-medium text-orange-50 sm:text-[13px]">
                    {item.desc}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
