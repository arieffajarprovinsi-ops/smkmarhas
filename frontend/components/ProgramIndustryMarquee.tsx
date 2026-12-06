"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Building2 } from "lucide-react";
import {
  SlidingLogoMarquee,
  type SlidingLogoMarqueeItem,
} from "@/components/lightswind/sliding-logo-marquee";

type MajorSlug = "pplg" | "teknik-mesin";

interface PartnerEntry {
  id: string;
  name: string;
  sector: string;
  logoSrc?: string;
  renderMark?: () => React.ReactNode;
}

const PPLG_PARTNERS: PartnerEntry[] = [
  {
    id: "telkom",
    name: "Telkom Indonesia",
    sector: "Cloud & Infrastruktur",
    renderMark: () => (
      <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
        <circle cx="14" cy="18" r="10" fill="#E31E24" />
        <path
          d="M15 9.5c5.8 0 11.5 3.6 11.5 8.5S20.8 26.5 15 26.5"
          fill="none"
          stroke="#475569"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="13" cy="18" r="3.4" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: "cisco",
    name: "Cisco Networking",
    sector: "Jaringan & Cyber",
    logoSrc: "/images/partners/cisco.svg",
  },
  {
    id: "intel",
    name: "Intel Indonesia",
    sector: "Komputasi & Prosesor",
    logoSrc: "/images/partners/intel.svg",
  },
  {
    id: "lenovo",
    name: "Lenovo",
    sector: "Workstation & Server",
    logoSrc: "/images/partners/lenovo.svg",
  },
  {
    id: "asus",
    name: "ASUS",
    sector: "Perangkat & Engineering",
    logoSrc: "/images/partners/asus.svg",
  },
  {
    id: "github",
    name: "GitHub",
    sector: "DevOps & Kolaborasi",
    renderMark: () => (
      <svg viewBox="0 0 24 24" fill="#0f172a" className="h-7 w-7" aria-hidden="true">
        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
      </svg>
    ),
  },
  {
    id: "dicoding",
    name: "Dicoding Academy",
    sector: "Kurikulum Software",
    renderMark: () => (
      <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
        <rect width="36" height="36" rx="9" fill="#0B2340" />
        <path
          d="M11 11h6.5a6.5 6.5 0 0 1 0 13H11V11Zm4.2 3.6v5.8h2.1a2.9 2.9 0 1 0 0-5.8h-2.1Z"
          fill="#FFFFFF"
        />
        <circle cx="26.5" cy="12" r="2.3" fill="#007CC3" />
      </svg>
    ),
  },
];

const TMPO_PARTNERS: PartnerEntry[] = [
  {
    id: "toyota",
    name: "Toyota Motor",
    sector: "Manufaktur Otomotif",
    logoSrc: "/images/partners/toyota.svg",
  },
  {
    id: "honda",
    name: "Astra Honda",
    sector: "Teknologi Kendaraan",
    logoSrc: "/images/partners/honda.svg",
  },
  {
    id: "yamaha",
    name: "PT Yamaha Indonesia",
    sector: "Perakitan & Mesin",
    logoSrc: "/images/partners/yamaha.svg",
  },
  {
    id: "suzuki",
    name: "Suzuki Indomobil",
    sector: "Sistem Otomotif",
    logoSrc: "/images/partners/suzuki.svg",
  },
  {
    id: "mitsubishi",
    name: "Mitsubishi Motors",
    sector: "Rekayasa & Rangka",
    logoSrc: "/images/partners/mitsubishi.svg",
  },
  {
    id: "bosch",
    name: "Bosch Rexroth",
    sector: "Presisi & Diagnostik",
    logoSrc: "/images/partners/bosch.svg",
  },
  {
    id: "pertamina",
    name: "PT Pertamina",
    sector: "Energi & Utilitas",
    renderMark: () => (
      <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
        <path d="M18 5h9l-4.5 9h-9L18 5Z" fill="#0068B3" />
        <path d="M13 15.5h9L17.5 24h-9l4.5-8.5Z" fill="#76B82A" />
        <path d="M11 25.5h13l-2.5 5H8.5l2.5-5Z" fill="#E31E24" />
      </svg>
    ),
  },
  {
    id: "schneider",
    name: "Schneider Electric",
    sector: "Otomasi & Panel CNC",
    renderMark: () => (
      <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
        <rect width="36" height="36" rx="9" fill="#0F172A" />
        <path
          d="M11 21.5c0-3.2 2.4-5.2 6.8-5.8l2.5-.3c1.6-.2 2.4-.7 2.4-1.6 0-1-1-1.7-2.8-1.7-1.9 0-3.3.7-4 1.9l-4.1-2.2C13.3 9 16 7.8 20.1 7.8c4.6 0 7.7 2.1 7.7 5.6 0 3.1-2.1 4.9-6.6 5.5l-2.6.4c-1.7.2-2.4.7-2.4 1.6 0 1 1 1.7 3 1.7 2.1 0 3.6-.7 4.4-2l4.2 2.3c-1.5 2.7-4.5 4-8.8 4-5 0-8-2.2-8-5.4Z"
          fill="#3DCD58"
        />
      </svg>
    ),
  },
];

const SECTION_META: Record<
  MajorSlug,
  {
    badge: string;
    heading: string;
    description: string;
  }
> = {
  pplg: {
    badge: "Ekosistem Industri TI",
    heading: "Mitra Industri Software, Cloud & Jaringan",
    description:
      "Lulusan Jurusan PPLG disiapkan bersama mitra perusahaan teknologi, telekomunikasi, dan pengembangan perangkat lunak terkemuka untuk PKL, uji sertifikasi kompetensi, hingga rekrutmen kerja.",
  },
  "teknik-mesin": {
    badge: "Ekosistem Industri Manufaktur",
    heading: "Mitra Industri Manufaktur CNC & Otomotif",
    description:
      "Siswa Jurusan Teknik Mesin & Otomotif Ganda berlatih sesuai standar pabrikan otomotif, permesinan presisi CNC, dan perusahaan energi nasional melalui program PKL dan penyaluran BKK.",
  },
};

function buildMarqueeItems(partners: PartnerEntry[]): SlidingLogoMarqueeItem[] {
  return partners.map((partner) => ({
    id: partner.id,
    content: (
      <div className="flex h-[82px] min-w-[238px] items-center gap-3.5 rounded-2xl border border-slate-200/85 bg-white px-5 py-3 shadow-[0_6px_22px_rgba(11,35,64,0.045)] transition-colors hover:border-[#007cc3]/40 sm:h-[90px] sm:min-w-[264px]">
        <div className="flex h-12 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-slate-50/90 p-2">
          {partner.logoSrc ? (
            <Image
              src={partner.logoSrc}
              alt={partner.name}
              width={40}
              height={32}
              unoptimized
              className="h-8 w-10 object-contain"
            />
          ) : (
            partner.renderMark?.()
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-semibold text-[#0b2340]">
            {partner.name}
          </p>
          <p className="truncate text-[11.5px] font-medium text-slate-500">
            {partner.sector}
          </p>
        </div>
      </div>
    ),
  }));
}

export function ProgramIndustryMarquee({ slug }: { slug: MajorSlug }) {
  const meta = SECTION_META[slug];
  const partners = slug === "pplg" ? PPLG_PARTNERS : TMPO_PARTNERS;
  const marqueeItems = buildMarqueeItems(partners);

  return (
    <section
      aria-labelledby={`mitra-${slug}-heading`}
      className="border-t border-slate-200/80 bg-[#f7fafe] py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#007cc3] shadow-xs">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              {meta.badge}
            </span>
            <h2
              id={`mitra-${slug}-heading`}
              className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0b2340] sm:text-3xl"
            >
              {meta.heading}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              {meta.description}
            </p>
          </div>

          <Link
            href="/bursa-kerja"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-[#0b2340] shadow-xs transition-colors hover:border-[#007cc3] hover:text-[#007cc3] sm:self-auto"
          >
            Lihat Penyaluran BKK
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-2 sm:px-6">
        <SlidingLogoMarquee
          items={marqueeItems}
          speed={6.5}
          pauseOnHover
          enableBlur
          blurIntensity={0.5}
          height="122px"
          gap="1.125rem"
          backgroundColor="transparent"
          showControls
        />
      </div>
    </section>
  );
}
