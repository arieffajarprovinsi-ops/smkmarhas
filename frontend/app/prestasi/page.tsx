"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import EditorialSelect from "@/components/EditorialSelect";
import type { PublicAchievement } from "@/components/HomeAchievementsSection";
import SubpageHeroBanner from "@/components/SubpageHeroBanner";
import UrlFilterHydrator from "@/components/UrlFilterHydrator";
import { publicFetch, resolveMediaUrl } from "@/lib/api";
import { appendFromQuery, buildFilterQuery } from "@/lib/editorial-utils";
import { useSchoolSettings } from "@/lib/settings-context";

type AchievementWithCert = PublicAchievement & {
  certificateUrl?: string | null;
};

const INITIAL_ACHIEVEMENTS: AchievementWithCert[] = [
  {
    id: "ach-init-1",
    slug: "medali-emas-lks-web-technologies-jabar-2026",
    title: "Inovasi Cloud Workshop ERP pada LKS Web Technologies",
    rankTitle: "Juara 1 · Medali Emas",
    level: "PROVINSI",
    year: 2026,
    competitionName: "Lomba Kompetensi Siswa (LKS) SMK Provinsi Jawa Barat",
    organizer: "Dinas Pendidikan Provinsi Jawa Barat",
    studentNames: "M. Rafi Pratama & Dimas Arya (XII PPLG)",
    category: "Teknologi & PPLG",
    description:
      "Meraih skor tertinggi pada perancangan arsitektur REST API aman dan antarmuka responsif modern.",
    imageUrl: "/images/pplg-hero-bg.webp",
    program: { slug: "pplg", shortName: "PPLG / RPL", code: "PPLG" },
  },
];

const LEVEL_FILTERS = [
  "Semua Tingkat",
  "INTERNASIONAL",
  "NASIONAL",
  "PROVINSI",
  "KABUPATEN",
];

const PROGRAM_OPTIONS = [
  { value: "Semua", label: "Semua Jurusan" },
  { value: "pplg", label: "PPLG / RPL" },
  { value: "teknik-mesin", label: "Teknik Mesin & Otomotif" },
];

export default function PrestasiPage() {
  const { settings } = useSchoolSettings();
  const [items, setItems] =
    useState<AchievementWithCert[]>(INITIAL_ACHIEVEMENTS);
  const [level, setLevel] = useState("Semua Tingkat");
  const [programFilter, setProgramFilter] = useState("Semua");
  const [yearFilter, setYearFilter] = useState("Semua Tahun");
  const [search, setSearch] = useState("");
  const [hydratedParams, setHydratedParams] = useState(false);

  const handleHydrate = useCallback((params: URLSearchParams) => {
    const t = params.get("tingkat");
    const j = params.get("jurusan");
    const y = params.get("tahun");
    const q = params.get("q");
    if (t) setLevel(t);
    if (j) setProgramFilter(j);
    if (y) setYearFilter(y);
    if (q !== null) setSearch(q);
    setHydratedParams(true);
  }, []);

  useEffect(() => {
    let active = true;
    void publicFetch<AchievementWithCert[]>("/public/achievements").then(
      (res) => {
        if (active && res && res.length > 0) {
          setItems(res);
        }
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const returnQuery = useMemo(
    () =>
      buildFilterQuery(
        {
          tingkat: level,
          jurusan: programFilter,
          tahun: yearFilter,
          q: search,
        },
        {
          tingkat: "Semua Tingkat",
          jurusan: "Semua",
          tahun: "Semua Tahun",
          q: "",
        },
      ),
    [level, programFilter, yearFilter, search],
  );

  useEffect(() => {
    if (!hydratedParams && !returnQuery) return;
    const nextUrl = returnQuery ? `/prestasi?${returnQuery}` : "/prestasi";
    window.history.replaceState(null, "", nextUrl);
  }, [returnQuery, hydratedParams]);

  const yearOptions = useMemo(() => {
    const years = Array.from(new Set(items.map((item) => item.year))).sort(
      (a, b) => b - a,
    );
    return [
      { value: "Semua Tahun", label: "Semua Tahun" },
      ...years.map((yr) => ({ value: String(yr), label: String(yr) })),
    ];
  }, [items]);

  const stats = useMemo(() => {
    const highLevel = items.filter(
      (i) => i.level === "NASIONAL" || i.level === "INTERNASIONAL",
    ).length;
    const latestYear =
      items.length > 0 ? Math.max(...items.map((i) => i.year)) : 2026;
    return { total: items.length, highLevel, latestYear };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (level !== "Semua Tingkat" && item.level !== level) return false;
      if (programFilter !== "Semua" && item.program?.slug !== programFilter) {
        return false;
      }
      if (yearFilter !== "Semua Tahun" && String(item.year) !== yearFilter) {
        return false;
      }
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          item.studentNames.toLowerCase().includes(q) ||
          item.competitionName.toLowerCase().includes(q) ||
          item.rankTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, level, programFilter, yearFilter, search]);

  const leadItem = filtered[0] ?? null;
  const gridItems = filtered.slice(1);

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <UrlFilterHydrator onHydrate={handleHydrate} />
      <SubpageHeroBanner
        badge="Galeri Kehormatan"
        title="Prestasi Siswa & Kebanggaan Sekolah"
        subtitle="Deretan pencapaian terbaik siswa-siswi SMK Marhas Margahayu pada ajang Lomba Kompetensi Siswa, kejuaraan manufaktur, teknologi, dan ekstrakurikuler."
        image="/images/pplg-hero-bg.webp"
        imageAlt="Prestasi Siswa SMK Marhas Margahayu"
        metaTitle="Juara Daerah hingga Internasional"
        metaSub="PPLG • Teknik Mesin • Ekstrakurikuler"
        ctaLabel="Daftar Jalur Prestasi"
        ctaHref={settings.spmb_config.portalUrl}
      />

      <main className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
        {/* Ringkasan Statistik Langsung (tanpa Hall of Fame) */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-xs shadow-2xs">
          <p className="font-semibold text-slate-700">
            Arsip Penghargaan &amp; Karya Juara Siswa
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <span className="text-slate-400">Total Tercatat: </span>
              <strong className="font-display text-sm font-bold text-slate-900 tabular-nums">
                {stats.total} Prestasi
              </strong>
            </div>
            <div>
              <span className="text-slate-400">Nasional &amp; Global: </span>
              <strong className="font-display text-sm font-bold text-slate-900 tabular-nums">
                {stats.highLevel} Penghargaan
              </strong>
            </div>
            <div>
              <span className="text-slate-400">Terbaru: </span>
              <strong className="font-display text-sm font-bold text-slate-900 tabular-nums">
                {stats.latestYear}
              </strong>
            </div>
          </div>
        </div>
        {/* Filter Toolbar with Custom Interactive Comboboxes */}
        <div className="space-y-4 border-b border-slate-200 pb-6">
          <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            <div className="flex touch-pan-x items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {LEVEL_FILTERS.map((lvl) => {
                const active = level === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={`shrink-0 cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                      active
                        ? "bg-slate-900 text-white"
                        : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <EditorialSelect
                label="Jurusan"
                value={programFilter}
                options={PROGRAM_OPTIONS}
                onChange={setProgramFilter}
                className="w-full sm:w-auto"
              />
              <EditorialSelect
                label="Tahun"
                value={yearFilter}
                options={yearOptions}
                onChange={setYearFilter}
                className="w-full sm:w-auto"
              />
              <div className="relative w-full sm:w-64">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari juara, nama siswa, lomba..."
                  aria-label="Cari prestasi siswa"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-9 pl-3.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none sm:text-[13px]"
                />
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <p className="text-sm font-semibold text-slate-900">
              Belum ada data prestasi yang sesuai dengan filter pilihan Anda.
            </p>
            <button
              type="button"
              onClick={() => {
                setLevel("Semua Tingkat");
                setProgramFilter("Semua");
                setYearFilter("Semua Tahun");
                setSearch("");
              }}
              className="mt-3 cursor-pointer rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="mt-10 space-y-10">
            {/* Lead Feature Spread (Asymmetric 2-column layout separating image from hierarchy text) */}
            {leadItem && (
              <Link
                href={appendFromQuery(`/prestasi/${leadItem.slug}`, returnQuery)}
                prefetch={false}
                className="group grid grid-cols-1 overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-[0_12px_36px_rgba(15,23,42,0.05)] transition hover:border-slate-400 lg:grid-cols-12"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 lg:col-span-7 lg:aspect-auto lg:min-h-[360px]">
                  {leadItem.imageUrl && (
                    <img
                      src={resolveMediaUrl(leadItem.imageUrl)}
                      alt={leadItem.title}
                      decoding="async"
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  )}
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
                        {leadItem.level} · {leadItem.year}
                      </span>
                      <span className="rounded-md bg-[#fef3c7] px-2.5 py-1 text-[11px] font-bold text-[#92400e]">
                        {leadItem.program?.shortName || leadItem.category}
                      </span>
                      {leadItem.certificateUrl && (
                        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                          Piagam Tersedia
                        </span>
                      )}
                    </div>

                    <p className="font-display mt-5 text-sm font-bold tracking-wide text-amber-700 uppercase">
                      {leadItem.rankTitle}
                    </p>
                    <h2 className="font-display mt-1.5 text-2xl font-bold leading-snug text-slate-900 group-hover:underline sm:text-[1.7rem]">
                      {leadItem.title}
                    </h2>
                    <p className="mt-2 text-xs font-semibold text-slate-500">
                      {leadItem.competitionName} &bull; {leadItem.organizer}
                    </p>
                    <p className="mt-3.5 text-sm leading-relaxed text-slate-600">
                      {leadItem.description}
                    </p>
                  </div>

                  <div className="mt-7 flex items-center justify-between gap-3 border-t border-slate-100 pt-5 text-xs">
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-400">Peraih</p>
                      <p className="truncate font-bold text-slate-900">
                        {leadItem.studentNames}
                      </p>
                    </div>
                    <span className="shrink-0 font-bold text-slate-900">
                      Selengkapnya &rarr;
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Varied Modular Archive Cards (clean images separated cleanly from typographic details below) */}
            {gridItems.length > 0 && (
              <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                {gridItems.map((item) => (
                  <Link
                    key={item.id}
                    href={appendFromQuery(`/prestasi/${item.slug}`, returnQuery)}
                    prefetch={false}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_22px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:border-slate-400 hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)]"
                  >
                    <div>
                      <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                        {item.imageUrl && (
                          <img
                            src={resolveMediaUrl(item.imageUrl)}
                            alt={item.title}
                            decoding="async"
                            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          />
                        )}
                      </div>

                      <div className="p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold tracking-wider text-slate-500 uppercase">
                            {item.program?.shortName || item.category}
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-bold text-slate-700 tabular-nums">
                            {item.level} · {item.year}
                          </span>
                        </div>

                        <p className="mt-3 text-xs font-bold tracking-wide text-amber-700 uppercase">
                          {item.rankTitle}
                        </p>
                        <h3 className="font-display mt-1 text-lg font-bold leading-snug text-slate-900 group-hover:underline">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs font-medium text-slate-500">
                          {item.competitionName}
                        </p>
                        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-6 py-4 text-xs">
                      <span className="truncate text-slate-600">
                        <strong className="font-semibold text-slate-900">
                          Peraih:{" "}
                        </strong>
                        {item.studentNames}
                      </span>
                      <span className="shrink-0 font-bold text-slate-900">
                        Detail &rarr;
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
