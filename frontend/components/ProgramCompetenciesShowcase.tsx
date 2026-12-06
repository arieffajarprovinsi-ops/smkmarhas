"use client";

import React from "react";
import {
  Code2,
  Cpu,
  Gamepad2,
  Gauge,
  GitBranch,
  ShieldCheck,
  Smartphone,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface CompetencyItem {
  title: string;
  desc: string;
}

interface ProgramCompetenciesShowcaseProps {
  slug: "pplg" | "teknik-mesin";
  competencies: CompetencyItem[];
  shortName: string;
}

const PPLG_CAPSULE_PALETTE = [
  {
    bg: "#60A5FA",
    iconColor: "#2563EB",
    ring: "ring-blue-200/60",
    stepLabel: "TAHAP",
    Icon: Code2,
  },
  {
    bg: "#12C3D8",
    iconColor: "#0891B2",
    ring: "ring-cyan-200/60",
    stepLabel: "TAHAP",
    Icon: Smartphone,
  },
  {
    bg: "#9ED447",
    iconColor: "#4D7C0F",
    ring: "ring-lime-200/60",
    stepLabel: "TAHAP",
    Icon: Gamepad2,
  },
  {
    bg: "#F8B924",
    iconColor: "#B45309",
    ring: "ring-amber-200/60",
    stepLabel: "TAHAP",
    Icon: GitBranch,
  },
];

const TMO_PEDESTAL_PALETTE = [
  {
    bar: "#F6CE18",
    pedestal: "#F8D11E",
    iconText: "#0b2340",
    borderRing: "#E5B800",
    Icon: Wrench,
  },
  {
    bar: "#0BC5B8",
    pedestal: "#0BC5B8",
    iconText: "#0b2340",
    borderRing: "#089E94",
    Icon: Cpu,
  },
  {
    bar: "#0EA5E9",
    pedestal: "#0EA5E9",
    iconText: "#0b2340",
    borderRing: "#0284C7",
    Icon: Gauge,
  },
  {
    bar: "#696CEB",
    pedestal: "#696CEB",
    iconText: "#FFFFFF",
    borderRing: "#4F46E5",
    Icon: ShieldCheck,
  },
];

function CapsuleCompetencyGrid({
  competencies,
}: {
  competencies: CompetencyItem[];
}) {
  return (
    <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
      {competencies.map((comp, idx) => {
        const theme = PPLG_CAPSULE_PALETTE[idx % PPLG_CAPSULE_PALETTE.length];
        const Icon = theme.Icon;
        const hasConnector = idx < competencies.length - 1;

        return (
          <div key={comp.title} className="relative flex flex-col">
            <article
              style={{ backgroundColor: theme.bg }}
              className="group relative flex h-full flex-col items-center rounded-[110px] px-5 pt-5 pb-8 text-center shadow-[0_14px_34px_rgba(11,35,64,0.09)] transition-transform duration-300 hover:-translate-y-1.5"
            >
              {hasConnector && (
                <div
                  aria-hidden="true"
                  style={{ borderLeftColor: theme.bg }}
                  className="pointer-events-none absolute top-1/2 -right-3.5 z-20 hidden h-0 w-0 -translate-y-1/2 border-y-[14px] border-l-[15px] border-y-transparent lg:block"
                />
              )}

              <div
                className={cn(
                  "flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-white ring-6 shadow-[inset_0_2px_8px_rgba(11,35,64,0.08),0_8px_18px_rgba(11,35,64,0.1)] transition-transform duration-300 group-hover:scale-105 sm:h-32 sm:w-32",
                  theme.ring,
                )}
              >
                <Icon
                  className="h-11 w-11 sm:h-12 sm:w-12"
                  style={{ color: theme.iconColor }}
                  strokeWidth={1.8}
                />
              </div>

              <h4 className="font-display mt-6 px-2 text-sm leading-snug font-extrabold tracking-wide text-[#0b2340] uppercase sm:text-[15px]">
                {comp.title}
              </h4>

              <p className="mt-2.5 px-2 text-xs leading-relaxed font-medium text-[#0b2340]/85 sm:text-[13px]">
                {comp.desc}
              </p>

              <div className="mt-auto pt-6 text-center">
                <span className="block text-[10px] font-extrabold tracking-[0.22em] text-[#0b2340]/75 uppercase">
                  {theme.stepLabel}
                </span>
                <span className="font-display mt-0.5 block text-3xl leading-none font-black tracking-tight text-[#0b2340]">
                  0{idx + 1}
                </span>
              </div>
            </article>
          </div>
        );
      })}
    </div>
  );
}

function PedestalCompetencyGrid({
  competencies,
}: {
  competencies: CompetencyItem[];
}) {
  return (
    <div className="relative mt-10 pt-2 pb-6">
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 90"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-10 bottom-2 z-0 hidden h-16 w-[calc(100%-5rem)] lg:block"
      >
        <path
          d="M 80 68 Q 600 4 1120 68"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="2.5"
          strokeDasharray="5 8"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10 grid grid-cols-1 items-end gap-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {competencies.map((comp, idx) => {
          const theme = TMO_PEDESTAL_PALETTE[idx % TMO_PEDESTAL_PALETTE.length];
          const Icon = theme.Icon;
          const isElevatedCenter = idx === 1 || idx === 2;

          return (
            <article
              key={comp.title}
              className={cn(
                "group flex flex-col items-center transition-transform duration-300 hover:-translate-y-1.5",
                isElevatedCenter ? "lg:-translate-y-4" : "lg:translate-y-0",
              )}
            >
              <div className="relative z-10 flex min-h-[210px] w-full flex-col items-center justify-start rounded-[22px] border border-slate-200/80 bg-white px-5 pt-7 pb-11 text-center shadow-[0_12px_30px_rgba(11,35,64,0.06)]">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: theme.bar }}
                  className="absolute -top-1.5 left-1/2 h-2.5 w-20 -translate-x-1/2 rounded-full shadow-2xs"
                />

                <h4 className="font-display text-[15px] leading-snug font-extrabold text-[#0b2340] sm:text-base">
                  {comp.title}
                </h4>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                  {comp.desc}
                </p>
              </div>

              <div className="relative z-20 -mt-7 flex w-[92%] flex-col items-center">
                <div className="relative flex h-[96px] w-full items-center justify-center">
                  <svg
                    viewBox="0 0 260 105"
                    className="h-full w-full drop-shadow-[0_10px_18px_rgba(11,35,64,0.12)]"
                    aria-hidden="true"
                  >
                    <path
                      d="M 48 6 C 52 2 62 0 74 0 L 186 0 C 198 0 208 2 212 6 L 252 68 C 258 78 250 88 236 91 C 196 99 162 103 130 103 C 98 103 64 99 24 91 C 10 88 2 78 8 68 Z"
                      fill={theme.pedestal}
                    />
                  </svg>

                  <div
                    className="relative z-10 -mt-1.5 flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                    style={{ color: theme.iconText }}
                  >
                    <Icon className="h-9 w-9" strokeWidth={2} />
                  </div>
                </div>

                <div
                  style={{ borderColor: theme.borderRing }}
                  className="relative z-30 -mt-4 flex h-10 w-10 items-center justify-center rounded-full border-[3px] bg-white font-display text-xs font-black text-[#0b2340] shadow-md"
                >
                  0{idx + 1}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Kompetensi Inti Jurusan:
 * Open minimalist editorial section without outer bordered box or pill badges.
 */
export default function ProgramCompetenciesShowcase({
  slug,
  competencies,
  shortName,
}: ProgramCompetenciesShowcaseProps) {
  if (!competencies || competencies.length === 0) return null;

  return (
    <section className="mt-20 border-t border-slate-100 pt-14">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold tracking-[0.2em] text-[#007cc3] uppercase">
          Kurikulum Inti {shortName}
        </p>

        <h3 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#0b2340] sm:text-3xl lg:text-[2.2rem]">
          Kompetensi Inti yang Dipelajari
        </h3>

        <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
          {slug === "pplg"
            ? "Empat alur penguasaan rekayasa perangkat lunak modern, desain UI/UX, pengembangan gim, dan standar produksi aplikasi industri."
            : "Empat pondasi keahlian teknik pemesinan presisi, pemrograman CNC, diagnostik otomotif injeksi, serta kalibrasi metrologi industri."}
        </p>
      </div>

      {slug === "pplg" ? (
        <CapsuleCompetencyGrid competencies={competencies} />
      ) : (
        <PedestalCompetencyGrid competencies={competencies} />
      )}
    </section>
  );
}
