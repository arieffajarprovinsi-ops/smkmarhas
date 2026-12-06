"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Award,
  BookOpenCheck,
  Briefcase,
  Cpu,
  GraduationCap,
  Lightbulb,
  ShieldCheck,
} from "lucide-react";
import SubpageHeroBanner from "@/components/SubpageHeroBanner";
import { useSchoolSettings } from "@/lib/settings-context";

const OFFICIAL_VISION =
  "Terwujudnya lulusan SMK MARHAS MARGAHAYU yang unggul dalam prestasi dan berkarakter MANTAP (Mandiri, Akhlak Mulia, Nalar Kritis, Tangguh, Aktif, Profesional) pada tahun 2029.";

const MANTAP_PILLARS = [
  { letter: "M", word: "Mandiri" },
  { letter: "A", word: "Akhlak Mulia" },
  { letter: "N", word: "Nalar Kritis" },
  { letter: "T", word: "Tangguh" },
  { letter: "A", word: "Aktif" },
  { letter: "P", word: "Profesional" },
];

const OFFICIAL_MISSIONS = [
  {
    number: "01",
    icon: BookOpenCheck,
    text: "Menyelenggarakan pembelajaran yang berorientasi pada IMTAK dan IPTEK.",
  },
  {
    number: "02",
    icon: Cpu,
    text: "Menyelenggarakan pembelajaran dan pelatihan berbasis kompetensi industri serta teknologi terkini.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    text: "Menumbuhkan karakter MANTAP melalui budaya sekolah yang religius, disiplin, dan berintegritas.",
  },
  {
    number: "04",
    icon: Lightbulb,
    text: "Mengembangkan pembelajaran mendalam (deep learning) yang mendorong kreativitas, kolaborasi, dan kemampuan berpikir kritis.",
  },
  {
    number: "05",
    icon: Briefcase,
    text: "Memperkuat kemitraan dengan dunia usaha, dunia industri, dan dunia kerja (DUDIKA) untuk menghasilkan lulusan yang siap bekerja, melanjutkan pendidikan, dan berwirausaha.",
  },
  {
    number: "06",
    icon: GraduationCap,
    text: "Meningkatkan profesionalisme pendidik dan tenaga kependidikan melalui pengembangan berkelanjutan.",
  },
];

export default function VisiMisiPage() {
  const { settings } = useSchoolSettings();
  const { general_info: info } = settings;

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <SubpageHeroBanner
        badge="Tentang Kami"
        title={`Visi & Misi ${info.schoolName}`}
        subtitle={`Landasan arah pendidikan vokasi ${info.shortTitle} untuk menyiapkan generasi unggul berkarakter MANTAP pada tahun 2029.`}
        image="/images/hero-marhas-bg.webp"
        imageAlt={`${info.schoolName} - ${info.shortTitle}`}
        metaTitle={`${info.schoolName} · NPSN 20259586`}
        metaSub={info.accreditation}
        ctaLabel="Kenali Guru & Staff"
        ctaHref="/guru-staf"
      />

      <main className="mx-auto max-w-[1060px] px-4 py-14 sm:px-8 sm:py-18">
        {/* Ringkasan Identitas Resmi (1c.SCHOOL PROFILE.pdf) */}
        <div className="mb-10 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:grid-cols-3 sm:p-7">
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase">
              Nama Sekolah
            </p>
            <p className="font-display mt-1 text-base font-bold text-slate-900">
              {info.schoolName}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase">
              NPSN &amp; Akreditasi
            </p>
            <p className="font-display mt-1 text-base font-bold text-slate-900">
              20259586 · {info.accreditation}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase">
              Kepala Sekolah
            </p>
            <p className="font-display mt-1 text-base font-bold text-slate-900">
              {info.principalName}
            </p>
          </div>
        </div>

        {/* POSTER INFOGRAFIS VISI & MISI (Standar School Profile SMK Marhas) */}
        <section
          aria-labelledby="poster-visi-misi-title"
          className="relative overflow-hidden rounded-[28px] border border-slate-200/90 bg-gradient-to-b from-[#f8fafc] via-white to-[#f1f5f9] px-3 py-10 shadow-[0_22px_55px_rgba(15,23,42,0.07)] sm:px-6 sm:py-14"
        >
          {/* Corner Quarter-Circle Geometric Accents (Top Left & Right) */}
          <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-20 w-20 sm:h-24 sm:w-24">
            <div className="h-14 w-14 rounded-br-full bg-[#eab308] sm:h-16 sm:w-16" />
            <div className="mt-1 h-4 w-8 rounded-br-full bg-[#1e78b4]" />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute top-0 right-0 flex h-20 w-20 flex-col items-end sm:h-24 sm:w-24">
            <div className="h-14 w-14 rounded-bl-full bg-[#eab308] sm:h-16 sm:w-16" />
            <div className="mt-1 h-4 w-8 rounded-bl-full bg-[#1e78b4]" />
          </div>

          {/* Subtle Diagonal Faceted Architectural Texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px]"
          />

          <div className="relative z-10">
            {/* Top School Logo & Identity Emblem Header */}
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-2 shadow-xs backdrop-blur-xs">
                <Image
                  src="/images/logo-marhas.webp"
                  alt="Logo Resmi SMK Marhas Margahayu"
                  width={36}
                  height={36}
                  unoptimized
                  className="h-9 w-9 object-contain"
                />
                <div className="text-left">
                  <p className="font-display text-xs font-extrabold tracking-wide text-[#0b2340] uppercase">
                    {info.schoolName}
                  </p>
                  <p className="text-[10px] font-semibold tracking-[0.14em] text-[#1e78b4] uppercase">
                    {info.shortTitle} · Company Profile 2029
                  </p>
                </div>
              </div>

              {/* Stacked Dynamic Offset Headline Blocks */}
              <div className="mt-7 flex flex-col items-center select-none">
                <div className="-rotate-2 rounded-sm bg-[#e61c74] px-6 py-1.5 shadow-[0_8px_20px_rgba(230,28,116,0.28)] sm:px-8">
                  <span className="font-display text-2xl font-black tracking-wider text-white uppercase sm:text-4xl">
                    VISI &amp; MISI
                  </span>
                </div>
                <div className="-mt-1 rotate-1 rounded-sm bg-[#d81b6a] px-5 py-1 shadow-[0_8px_18px_rgba(216,27,106,0.25)] sm:px-7">
                  <span className="font-display text-xl font-black tracking-wider text-white uppercase sm:text-3xl">
                    SMK MARHAS
                  </span>
                </div>
                <div className="-mt-0.5 flex flex-wrap items-center justify-center gap-1.5">
                  <span className="-rotate-1 rounded-xs bg-[#f4b41a] px-3.5 py-0.5 font-display text-xs font-extrabold tracking-wide text-[#0f172a] uppercase shadow-xs sm:text-sm">
                    MARGAHAYU
                  </span>
                  <span className="translate-y-1.5 rotate-1 rounded-xs bg-[#f4b41a] px-4 py-0.5 font-display text-xs font-extrabold tracking-wide text-[#0f172a] uppercase shadow-xs sm:text-sm">
                    BERKARAKTER MANTAP
                  </span>
                </div>
              </div>

              <h2 id="poster-visi-misi-title" className="sr-only">
                Infografis Visi dan Misi {info.schoolName}
              </h2>
            </div>

            {/* Official Vision Highlight Card */}
            <div className="mx-auto mt-9 max-w-3xl rounded-2xl border-2 border-[#1e78b4]/25 bg-white/95 p-6 text-center shadow-[0_10px_28px_rgba(30,120,180,0.08)] sm:p-7">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#e0f2fe] px-3.5 py-1 text-[11px] font-extrabold tracking-[0.18em] text-[#0369a1] uppercase">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                Visi Sekolah
              </div>
              <p className="font-display mt-3.5 text-lg font-bold leading-snug text-[#0b2340] sm:text-xl">
                &ldquo;{OFFICIAL_VISION}&rdquo;
              </p>

              {/* MANTAP Acronym Chips */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {MANTAP_PILLARS.map((pillar) => (
                  <span
                    key={pillar.word}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                  >
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1e78b4] text-[10px] font-bold text-white">
                      {pillar.letter}
                    </span>
                    {pillar.word}
                  </span>
                ))}
              </div>
            </div>

            {/* Alternating 3D Folded Horizontal Misi Ribbon Stack */}
            <div className="mt-10 space-y-5 sm:space-y-6">
              {OFFICIAL_MISSIONS.map((mission, index) => {
                const isOdd = index % 2 === 0; // 01, 03, 05 push left; 02, 04, 06 push right
                const Icon = mission.icon;

                return (
                  <div
                    key={mission.number}
                    className={`relative ${
                      isOdd ? "pr-3 sm:pr-12" : "pl-3 sm:pl-12"
                    }`}
                  >
                    <div className="relative">
                      {/* 3D Folded Dark Indigo Corner Shadow */}
                      <div
                        aria-hidden="true"
                        className={`absolute -bottom-2.5 z-0 h-5 w-10 bg-[#433d73] sm:w-14 ${
                          isOdd
                            ? "right-0 rounded-bl-sm"
                            : "left-0 rounded-br-sm"
                        }`}
                      />

                      {/* Decorative Swallowtail Ribbon Notch on Outer Edge */}
                      <div
                        aria-hidden="true"
                        className={`absolute top-1.5 z-0 hidden h-9 w-8 sm:block ${
                          isOdd
                            ? "-left-3 bg-[#433d73] [clip-path:polygon(0_0,100%_0,100%_100%,0_100%,35%_50%)]"
                            : "-right-3 bg-[#433d73] [clip-path:polygon(0_0,100%_0,65%_50%,100%_100%,0_100%)]"
                        }`}
                      />

                      {/* Main Cerulean Blue Ribbon Bar */}
                      <div
                        className={`relative z-10 flex items-center gap-4 bg-gradient-to-r from-[#1d75b0] via-[#2285c4] to-[#2790cf] px-5 py-4 text-white shadow-[0_8px_20px_rgba(29,117,176,0.22)] sm:gap-6 sm:px-8 sm:py-5 ${
                          isOdd
                            ? "rounded-r-xl rounded-l-md"
                            : "rounded-l-xl rounded-r-md flex-row-reverse text-right sm:flex-row sm:text-left"
                        }`}
                      >
                        {/* White Vector Icon Frame */}
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/30 bg-white/10 backdrop-blur-xs sm:h-14 sm:w-14">
                          <Icon className="h-6 w-6 text-white sm:h-7 sm:w-7" strokeWidth={1.75} aria-hidden="true" />
                        </div>

                        {/* Number + Official Mission Copy */}
                        <div className="min-w-0 flex-1">
                          <span className="inline-block rounded-full bg-white/18 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.16em] text-[#fde047] uppercase">
                            Misi {mission.number}
                          </span>
                          <p className="mt-1 text-sm font-medium leading-relaxed text-white sm:text-[15.5px]">
                            {mission.text}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Corner Swallowtail Seal + Source Caption */}
            <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200/80 pt-6 sm:flex-row">
              <p className="text-xs font-medium text-slate-500">
                Sumber Resmi: School Profile {info.schoolName} (NPSN 20259586 · Akreditasi A Unggul)
              </p>
              <span className="inline-flex items-center rounded-full bg-[#1d75b0]/10 px-3.5 py-1 text-[11px] font-bold text-[#1d75b0]">
                Target Visi Strategis 2029
              </span>
            </div>
          </div>
        </section>

        {/* Tautan Terkait Tentang Kami */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-3 border-t border-slate-100 pt-10">
          <Link
            href="/guru-staf"
            prefetch={false}
            className="rounded-full bg-slate-900 px-6 py-3 text-xs font-semibold text-white transition hover:bg-slate-800 sm:text-sm"
          >
            Guru dan Staff
          </Link>
          <Link
            href="/fasilitas"
            prefetch={false}
            className="rounded-full border border-slate-300 bg-white px-6 py-3 text-xs font-semibold text-slate-900 transition hover:bg-slate-100 sm:text-sm"
          >
            Lihat Fasilitas
          </Link>
          <Link
            href="/prestasi"
            prefetch={false}
            className="rounded-full border border-slate-300 bg-white px-6 py-3 text-xs font-semibold text-slate-900 transition hover:bg-slate-100 sm:text-sm"
          >
            Prestasi Sekolah
          </Link>
        </div>
      </main>
    </div>
  );
}
