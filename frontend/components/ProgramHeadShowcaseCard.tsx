"use client";

import React from "react";
import Link from "next/link";
import { Award, Layers, Users } from "lucide-react";
import { resolveMediaUrl } from "@/lib/api";

export interface ProgramHeadShowcaseCardProps {
  slug: "pplg" | "teknik-mesin";
  shortName: string;
  headOfProgram: string | null;
  quotaInfo: string | null;
  careerProspects: string[];
  kaprogPhotoUrl?: string | null;
  kaprogSlug?: string | null;
  kaprogRole?: string | null;
  kaprogBio?: string | null;
}

const KAPROG_THEME: Record<
  "pplg" | "teknik-mesin",
  {
    kaprogName: string;
    kaprogSlug: string;
    kaprogPhoto: string;
    kaprogRole: string;
    kaprogQuote: string;
    focusSummary: string;
    bannerBg: string;
    tongueBg: string;
    panelBg: string;
    accentColor: string;
    certLabel: string;
    unitLabel: string;
  }
> = {
  pplg: {
    kaprogName: "H. M. Taufik Azhari, S.T., Gr.",
    kaprogSlug: "h-m-taufik-azhari",
    kaprogPhoto: "/images/staff/h-m-taufik-azhari.webp",
    kaprogRole: "Kaprog PPLG & Guru Produktif",
    kaprogQuote:
      "Membimbing siswa menguasai rekayasa perangkat lunak modern melalui proyek nyata dan standar industri digital.",
    focusSummary:
      "Pendampingan langsung pembuatan portofolio web full-stack, desain UI/UX, arsitektur REST API, dan sertifikasi LKS.",
    bannerBg: "#0f6ca3",
    tongueBg: "#083b5c",
    panelBg: "#1275b0",
    accentColor: "#0f6ca3",
    certLabel: "Sertifikasi BNSP",
    unitLabel: "Laboratorium PPLG",
  },
  "teknik-mesin": {
    kaprogName: "Aldi Muhamad Noor, S.T., Gr.",
    kaprogSlug: "aldi-muhamad-noor",
    kaprogPhoto: "/images/staff/aldi-muhamad-noor.webp",
    kaprogRole: "Kaprog MPO & Guru Produktif MPO",
    kaprogQuote:
      "Ketekunan di bengkel praktik membentuk ketelitian dan mental siap kerja yang selalu dicari oleh dunia industri.",
    focusSummary:
      "Pengawasan praktik pemesinan bubut presisi 0.02 mm, pemrograman CNC CAD/CAM, serta diagnostik sistem injeksi otomotif.",
    bannerBg: "#ea580c",
    tongueBg: "#7c2d12",
    panelBg: "#c2410c",
    accentColor: "#c2410c",
    certLabel: "Uji BNSP & 5R/K3",
    unitLabel: "Workshop TMO",
  },
};

/**
 * Right-column standalone Kaprog & Career Showcase Card:
 * Preserves the signature Canva overlapping top banner, descending circular portrait tongue,
 * tucked bio note, and solid twin bottom panels cleanly inside 6 columns.
 */
export default function ProgramHeadShowcaseCard({
  slug,
  shortName,
  headOfProgram,
  quotaInfo,
  careerProspects,
  kaprogPhotoUrl,
  kaprogSlug,
  kaprogRole,
  kaprogBio,
}: ProgramHeadShowcaseCardProps) {
  const theme = KAPROG_THEME[slug];
  const displayName = headOfProgram || theme.kaprogName;
  const displayPhoto = resolveMediaUrl(kaprogPhotoUrl || theme.kaprogPhoto);
  const displaySlug = kaprogSlug || theme.kaprogSlug;
  const displayRole = kaprogRole || theme.kaprogRole;
  const displayQuote = kaprogBio || theme.kaprogQuote;

  return (
    <aside className="flex h-full flex-col justify-between rounded-[30px] bg-[#f4f6f9] p-5 sm:p-7">
      {/* Top 3 Compact Circular Icon Badges */}
      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-[#0b2340]">
        <span className="inline-flex items-center gap-1.5">
          <span
            style={{ backgroundColor: theme.bannerBg }}
            className="flex h-6 w-6 items-center justify-center rounded-full text-white"
          >
            <Users className="h-3 w-3" />
          </span>
          <span>{quotaInfo || "Rombel Aktif"}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            style={{ backgroundColor: theme.bannerBg }}
            className="flex h-6 w-6 items-center justify-center rounded-full text-white"
          >
            <Award className="h-3 w-3" />
          </span>
          <span>{theme.certLabel}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            style={{ backgroundColor: theme.bannerBg }}
            className="flex h-6 w-6 items-center justify-center rounded-full text-white"
          >
            <Layers className="h-3 w-3" />
          </span>
          <span>{theme.unitLabel}</span>
        </span>
      </div>

      {/* Upper Banner + Protruding Descending Kaprog Tongue */}
      <div className="relative">
        <div className="relative">
          <div
            style={{ backgroundColor: theme.bannerBg }}
            className="rounded-[24px] px-5 py-6 text-white shadow-[0_14px_30px_rgba(11,35,64,0.12)] sm:px-6 sm:pl-[38%]"
          >
            {/* Mobile Portrait */}
            <div className="mb-4 flex flex-col items-center text-center sm:hidden">
              <div className="h-28 w-28 overflow-hidden rounded-full border-[3px] border-white/90 bg-slate-100 shadow-md">
                <img
                  src={displayPhoto}
                  alt={displayName}
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>

            <div className="text-center sm:text-left">
              <p className="text-[10px] font-bold tracking-[0.18em] text-white/85 uppercase">
                Ketua Program Keahlian
              </p>
              <h3 className="font-display mt-1 text-xl leading-tight font-black tracking-tight text-white sm:text-2xl">
                {displayName}
              </h3>
              <p className="mt-1 text-[11px] font-semibold text-amber-100">
                {displayRole}
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-white/90">
                {displayQuote}
              </p>
            </div>
          </div>

          {/* Protruding Descending Portrait Tongue (sm+) */}
          <div className="hidden sm:block">
            <div
              style={{ backgroundColor: theme.tongueBg }}
              className="absolute top-3.5 left-4 z-20 flex w-[31%] flex-col items-center rounded-[110px] px-3 pt-4 pb-6 text-center text-white shadow-[0_16px_30px_rgba(8,39,56,0.28)]"
            >
              <div className="h-24 w-24 overflow-hidden rounded-full border-[3.5px] border-white/95 bg-slate-100 shadow-sm lg:h-28 lg:w-28">
                <img
                  src={displayPhoto}
                  alt={displayName}
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="mt-4 px-1">
                <p className="font-display text-sm leading-tight font-extrabold text-white">
                  {shortName}
                </p>
                <p className="mt-1 text-[9px] font-semibold tracking-wider text-sky-200/90 uppercase">
                  SMK Marhas
                </p>
                <Link
                  href={`/guru-staf/${displaySlug}`}
                  prefetch={false}
                  className="mt-3 inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold text-white transition hover:bg-white hover:text-[#0b2340]"
                >
                  <span>Biodata</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Tucked Arahan Kaprog beside Protruding Tongue */}
        <div className="pt-4 sm:min-h-[120px] sm:pt-5 sm:pl-[38%]">
          <p
            style={{ color: theme.accentColor }}
            className="text-[11px] font-extrabold tracking-[0.14em] uppercase"
          >
            Arahan Pembinaan
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {theme.focusSummary}
          </p>
          <div className="mt-2.5 sm:hidden">
            <Link
              href={`/guru-staf/${displaySlug}`}
              prefetch={false}
              className="text-xs font-bold text-[#007cc3] hover:underline"
            >
              Biodata Kaprog &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Twin Solid Cards: Program & Kuota + Prospek Karier */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div
          style={{ backgroundColor: theme.panelBg }}
          className="flex flex-col justify-between rounded-[22px] p-5 text-white shadow-[0_10px_24px_rgba(11,35,64,0.08)]"
        >
          <div>
            <h4 className="font-display text-base font-extrabold text-white">
              Program &amp; Kuota
            </h4>
            <p className="mt-2.5 text-sm font-bold text-amber-300">
              {quotaInfo || "Pendaftaran Terbuka"}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-sky-100/90">
              Pembelajaran vokasi terstruktur dengan uji sertifikasi nasional {theme.certLabel}.
            </p>
          </div>
          <Link
            href={`/guru-staf/${displaySlug}`}
            prefetch={false}
            className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-sky-200 transition hover:text-white"
          >
            <span>Profil Kaprog</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        <div
          style={{ backgroundColor: theme.panelBg }}
          className="flex flex-col justify-between rounded-[22px] p-5 text-white shadow-[0_10px_24px_rgba(11,35,64,0.08)]"
        >
          <div>
            <h4 className="font-display text-base font-extrabold text-white">
              Prospek Karier
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs font-medium text-sky-50">
              {careerProspects.slice(0, 4).map((career) => (
                <li key={career} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
                  <span className="leading-snug">{career}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link
            href="/bursa-kerja"
            className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-amber-300 transition hover:text-white"
          >
            <span>Lihat Lowongan BKK</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
