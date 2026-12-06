"use client";

import React from "react";
import Link from "next/link";
import { BriefcaseBusiness, FileCheck2, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BkkGuideStep {
  step: string;
  title: string;
  desc: string;
  actionLabel?: string;
  actionHref?: string;
}

const DEFAULT_BKK_STEPS: BkkGuideStep[] = [
  {
    step: "Langkah 1",
    title: "Pilih Lowongan & Isi Data",
    desc: "Cari posisi kerja atau PKL yang cocok dengan jurusanmu, lalu isi formulir singkat pendaftaran lewat BKK.",
    actionLabel: "Pilih Lowongan",
    actionHref: "#lowongan",
  },
  {
    step: "Langkah 2",
    title: "Dibimbing Sebelum Seleksi",
    desc: "Tim BKK membantu mengecek berkas serta memberimu pembekalan psikotes dan latihan wawancara biar makin siap.",
    actionLabel: "Cek Status Lamaran",
    actionHref: "#cek-lamaran",
  },
  {
    step: "Langkah 3",
    title: "Tes di Kampus & Mulai Bekerja",
    desc: "Ikuti seleksi langsung bersama HRD perusahaan mitra di SMK Marhas hingga siap bergabung di dunia industri.",
    actionLabel: "Hubungi BKK",
    actionHref: "/kontak",
  },
];

const CHEVRON_THEME = [
  {
    fill: "#64A8F4",
    tabBg: "#64A8F4",
    dashedBorder: "#7FB6F6",
    badgeBorder: "#64A8F4",
    Icon: FileCheck2,
  },
  {
    fill: "#0EC2D6",
    tabBg: "#0EC2D6",
    dashedBorder: "#2CCCE0",
    badgeBorder: "#0EC2D6",
    Icon: Users,
  },
  {
    fill: "#F7B724",
    tabBg: "#F7B724",
    dashedBorder: "#F5C249",
    badgeBorder: "#F7B724",
    Icon: BriefcaseBusiness,
  },
];

export default function BkkPanduanChevron({
  steps = DEFAULT_BKK_STEPS,
}: {
  steps?: BkkGuideStep[];
}) {
  return (
    <div className="mt-6">
      {/* Desktop Horizontal Interlocking Chevron Track (Gambar 3 Architecture) */}
      <div className="hidden md:block">
        <div className="relative rounded-[26px] bg-[#edf3fa]/90 px-4 py-7">
          {/* Pale White Right-Pointing Arrow Track Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-24 -translate-y-1/2 bg-white/90 shadow-2xs"
            style={{
              clipPath:
                "polygon(0% 0%, calc(100% - 46px) 0%, 100% 50%, calc(100% - 46px) 100%, 0% 100%)",
            }}
          />

          {/* 3 Interlocking Chevron Steps */}
          <div className="relative z-10 mx-auto grid max-w-[1040px] grid-cols-3 items-center gap-0 pr-5">
            {steps.map((item, idx) => {
              const theme = CHEVRON_THEME[idx % CHEVRON_THEME.length];
              const Icon = theme.Icon;
              const numStr = `0${idx + 1}`;

              return (
                <div
                  key={item.step}
                  className={cn(
                    "group relative flex h-36 items-center justify-center",
                    idx > 0 && "-ml-6",
                  )}
                >
                  {/* Colored Chevron Body */}
                  <div
                    style={{
                      backgroundColor: theme.fill,
                      clipPath:
                        "polygon(0% 0%, calc(100% - 34px) 0%, 100% 50%, calc(100% - 34px) 100%, 0% 100%, 34px 50%)",
                    }}
                    className="flex h-full w-full items-center justify-center shadow-[0_10px_24px_rgba(11,35,64,0.12)] transition-transform duration-300 group-hover:scale-[1.02]"
                  >
                    <Icon
                      className="h-11 w-11 -translate-x-1 text-[#0b2340]"
                      strokeWidth={2}
                    />
                  </div>

                  {/* Floating Circular White Badge (01, 02, 03) on Chevron Vertex */}
                  <div
                    style={{ borderColor: theme.badgeBorder }}
                    className="font-display absolute top-1/2 right-0 z-20 flex h-12 w-12 -translate-y-1/2 translate-x-1.5 items-center justify-center rounded-full border-2 bg-white text-base font-extrabold text-[#0b2340] shadow-[0_6px_16px_rgba(11,35,64,0.16)]"
                  >
                    {numStr}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dashed Cards Aligned Beneath Each Chevron with Colored Top-Left Corner Accent */}
        <div className="mx-auto mt-7 grid max-w-[1040px] grid-cols-3 gap-6">
          {steps.map((item, idx) => {
            const theme = CHEVRON_THEME[idx % CHEVRON_THEME.length];

            return (
              <article key={item.title} className="group relative pt-2.5">
                {/* Colored Top-Left Peeking Tab behind Dashed Box */}
                <div
                  aria-hidden="true"
                  style={{ backgroundColor: theme.tabBg }}
                  className="absolute top-0 left-0 h-12 w-3/4 rounded-tl-[20px] rounded-tr-[14px] transition-transform duration-300 group-hover:-translate-y-0.5"
                />

                {/* Dashed-Border White Card */}
                <div
                  style={{ borderColor: theme.dashedBorder }}
                  className="relative z-10 flex h-full flex-col justify-between rounded-[20px] border-2 border-dashed bg-white px-5 py-6 text-center shadow-[0_8px_22px_rgba(11,35,64,0.04)]"
                >
                  <div>
                    <h3 className="font-display text-base leading-snug font-extrabold text-[#0b2340]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                      {item.desc}
                    </p>
                  </div>

                  {item.actionHref && (
                    <div className="mt-4 pt-2">
                      {item.actionHref.startsWith("#") ? (
                        <a
                          href={item.actionHref}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#007cc3] transition hover:text-[#0b2340]"
                        >
                          <span>{item.actionLabel}</span>
                          <span aria-hidden="true">&rarr;</span>
                        </a>
                      ) : (
                        <Link
                          href={item.actionHref}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#007cc3] transition hover:text-[#0b2340]"
                        >
                          <span>{item.actionLabel}</span>
                          <span aria-hidden="true">&rarr;</span>
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Responsive Mobile Stack (< md) Preserving Chevron + Dashed Card Styling */}
      <div className="space-y-5 md:hidden">
        {steps.map((item, idx) => {
          const theme = CHEVRON_THEME[idx % CHEVRON_THEME.length];
          const Icon = theme.Icon;
          const numStr = `0${idx + 1}`;

          return (
            <div key={item.step} className="relative">
              {/* Compact Chevron Ribbon Header */}
              <div className="relative mb-2.5 flex items-center gap-3">
                <div
                  style={{
                    backgroundColor: theme.fill,
                    clipPath:
                      "polygon(0% 0%, calc(100% - 20px) 0%, 100% 50%, calc(100% - 20px) 100%, 0% 100%)",
                  }}
                  className="flex h-12 flex-1 items-center gap-3 pr-7 pl-4 text-[#0b2340] shadow-xs"
                >
                  <Icon className="h-5 w-5 shrink-0" strokeWidth={2} />
                  <span className="text-xs font-extrabold tracking-wider uppercase">
                    {item.step}
                  </span>
                </div>

                <div
                  style={{ borderColor: theme.badgeBorder }}
                  className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 bg-white text-xs font-extrabold text-[#0b2340] shadow-sm"
                >
                  {numStr}
                </div>
              </div>

              {/* Dashed Mobile Card with Colored Corner Accent */}
              <div className="relative pt-2">
                <div
                  aria-hidden="true"
                  style={{ backgroundColor: theme.tabBg }}
                  className="absolute top-0 left-0 h-8 w-3/5 rounded-tl-[18px] rounded-tr-[12px]"
                />
                <div
                  style={{ borderColor: theme.dashedBorder }}
                  className="relative z-10 rounded-[18px] border-2 border-dashed bg-white p-5 shadow-2xs"
                >
                  <h3 className="font-display text-base font-extrabold text-[#0b2340]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
