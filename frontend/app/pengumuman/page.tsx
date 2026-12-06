"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import EditorialSelect from "@/components/EditorialSelect";
import SubpageHeroBanner from "@/components/SubpageHeroBanner";
import UrlFilterHydrator from "@/components/UrlFilterHydrator";
import { publicFetch, resolveMediaUrl } from "@/lib/api";
import {
  appendFromQuery,
  buildFilterQuery,
  formatEditorialDate,
  getAnnouncementCoverImage,
} from "@/lib/editorial-utils";

interface AnnouncementRow {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: "SPMB" | "AKADEMIK" | "BKK" | "PRESTASI" | "UMUM";
  priority: "NORMAL" | "IMPORTANT" | "URGENT";
  isPinned: boolean;
  imageUrl?: string | null;
  attachmentUrl: string | null;
  attachmentLabel: string | null;
  publishedAt: string;
}

const FALLBACK_ROWS: AnnouncementRow[] = [
  {
    id: "ann-1",
    slug: "pembukaan-spmb-gelombang-1-2027-2028",
    title: "Pendaftaran SPMB Tahun Ajaran 2027/2028 Gelombang 1 Resmi Dibuka",
    summary:
      "Pendaftaran daring dan luring jalur Prestasi serta Reguler untuk jurusan PPLG dan Teknik Mesin Plus Otomotif kini dibuka.",
    content:
      "Panitia Sistem Penerimaan Murid Baru (SPMB) SMK Marhas Margahayu mengumumkan pembukaan pendaftaran peserta didik baru Tahun Ajaran 2027/2028 Gelombang 1.",
    category: "SPMB",
    priority: "URGENT",
    isPinned: true,
    imageUrl: "/images/hero-marhas-bg.webp",
    attachmentUrl: "https://spmb.smkmarhas.sch.id/",
    attachmentLabel: "Portal Pendaftaran SPMB",
    publishedAt: "2026-11-25T08:00:00Z",
  },
];

const CATEGORIES = ["Semua", "SPMB", "AKADEMIK", "BKK", "PRESTASI", "UMUM"];

const PRIORITY_OPTIONS = [
  { value: "Semua", label: "Semua Prioritas" },
  { value: "URGENT", label: "Mendesak / Segera" },
  { value: "IMPORTANT", label: "Penting" },
  { value: "NORMAL", label: "Informasi Umum" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
];

const PRIORITY_BADGE: Record<AnnouncementRow["priority"], { label: string; style: string }> = {
  URGENT: {
    label: "SEGERA",
    style: "bg-rose-50 text-rose-700 border border-rose-200",
  },
  IMPORTANT: {
    label: "PENTING",
    style: "bg-amber-50 text-amber-800 border border-amber-200",
  },
  NORMAL: {
    label: "EDARAN",
    style: "bg-slate-100 text-slate-600 border border-slate-200",
  },
};

export default function PengumumanPage() {
  const [items, setItems] = useState<AnnouncementRow[]>(FALLBACK_ROWS);
  const [category, setCategory] = useState("Semua");
  const [priorityFilter, setPriorityFilter] = useState("Semua");
  const [sortBy, setSortBy] = useState("newest");
  const [query, setQuery] = useState("");
  const [hydratedParams, setHydratedParams] = useState(false);

  const handleHydrate = useCallback((params: URLSearchParams) => {
    const k = params.get("kategori");
    const p = params.get("prioritas");
    const u = params.get("urut");
    const q = params.get("q");
    if (k) setCategory(k);
    if (p) setPriorityFilter(p);
    if (u) setSortBy(u);
    if (q !== null) setQuery(q);
    setHydratedParams(true);
  }, []);

  useEffect(() => {
    let active = true;
    void publicFetch<AnnouncementRow[]>("/public/announcements").then((res) => {
      if (active && res && res.length > 0) {
        setItems(res);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const returnQuery = useMemo(
    () =>
      buildFilterQuery(
        {
          kategori: category,
          prioritas: priorityFilter,
          urut: sortBy,
          q: query,
        },
        {
          kategori: "Semua",
          prioritas: "Semua",
          urut: "newest",
          q: "",
        },
      ),
    [category, priorityFilter, sortBy, query],
  );

  useEffect(() => {
    if (!hydratedParams && !returnQuery) return;
    const nextUrl = returnQuery ? `/pengumuman?${returnQuery}` : "/pengumuman";
    window.history.replaceState(null, "", nextUrl);
  }, [returnQuery, hydratedParams]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: items.length };
    for (const row of items) {
      counts[row.category] = (counts[row.category] ?? 0) + 1;
    }
    return counts;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (category !== "Semua" && item.category !== category) return false;
      if (priorityFilter !== "Semua" && item.priority !== priorityFilter) {
        return false;
      }
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return a.publishedAt.localeCompare(b.publishedAt);
      }
      return b.publishedAt.localeCompare(a.publishedAt);
    });
  }, [items, category, priorityFilter, sortBy, query]);

  const isDefaultView =
    category === "Semua" &&
    priorityFilter === "Semua" &&
    sortBy === "newest" &&
    !query.trim();

  const pinnedItems = useMemo(
    () =>
      items.filter((i) => i.isPinned || i.priority === "URGENT").slice(0, 4),
    [items],
  );
  const leadBulletin = pinnedItems[0] ?? items[0];
  const secondaryPinned = pinnedItems.slice(1, 4);

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <UrlFilterHydrator onHydrate={handleHydrate} />
      <SubpageHeroBanner
        badge="Informasi Resmi Sekolah"
        title="Papan Pengumuman SMK Marhas"
        subtitle="Edaran resmi akademik, informasi pendaftaran SPMB, jadwal uji kompetensi BNSP, hingga agenda Bursa Kerja Khusus."
        image="/images/hero-marhas-bg.webp"
        imageAlt="Pengumuman Resmi SMK Marhas Margahayu"
        metaTitle="Edaran Terverifikasi"
        metaSub="SPMB • Akademik • BKK"
        ctaLabel="Hubungi Sekretariat"
        ctaHref="/kontak"
      />

      <main className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
        {/* Highlighted Press Dispatch Split (visible in default unfiltered view) */}
        {isDefaultView && leadBulletin && (
          <section aria-label="Sorotan Edaran Utama" className="mb-12">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Primary Highlight Sheet */}
              <Link
                href={appendFromQuery(
                  `/pengumuman/${leadBulletin.slug}`,
                  returnQuery,
                )}
                prefetch={false}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition hover:border-slate-400 lg:col-span-7"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
                  <img
                    src={
                      resolveMediaUrl(leadBulletin.imageUrl) ||
                      getAnnouncementCoverImage(leadBulletin.category)
                    }
                    alt={leadBulletin.title}
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-7 sm:p-8">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
                        Utama
                      </span>
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 uppercase">
                        {leadBulletin.category}
                      </span>
                      <span
                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${PRIORITY_BADGE[leadBulletin.priority].style}`}
                      >
                        {PRIORITY_BADGE[leadBulletin.priority].label}
                      </span>
                    </div>

                    <h2 className="font-display mt-4 text-2xl font-bold leading-snug tracking-tight text-slate-900 transition group-hover:underline sm:text-[1.75rem]">
                      {leadBulletin.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                      {leadBulletin.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 text-xs">
                    <div className="flex items-center gap-3 text-slate-500">
                      <time dateTime={leadBulletin.publishedAt}>
                        {formatEditorialDate(leadBulletin.publishedAt)}
                      </time>
                      {leadBulletin.attachmentUrl && (
                        <>
                          <span>&bull;</span>
                          <span className="font-semibold text-slate-700">
                            Lampiran Tersedia
                          </span>
                        </>
                      )}
                    </div>
                    <span className="font-bold text-slate-900">
                      Baca Edaran Lengkap &rarr;
                    </span>
                  </div>
                </div>
              </Link>

              {/* Secondary Bulletins Index Rail */}
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 lg:col-span-5">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.18em] text-slate-500 uppercase">
                    Perlu Perhatian
                  </p>
                  <div className="mt-4 divide-y divide-slate-100">
                    {secondaryPinned.length > 0 ? (
                      secondaryPinned.map((row) => (
                        <Link
                          key={row.id}
                          href={appendFromQuery(
                            `/pengumuman/${row.slug}`,
                            returnQuery,
                          )}
                          prefetch={false}
                          className="group flex items-start gap-3.5 py-4 first:pt-1 last:pb-1"
                        >
                          <div className="h-16 w-22 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                            <img
                              src={
                                resolveMediaUrl(row.imageUrl) ||
                                getAnnouncementCoverImage(row.category)
                              }
                              alt={row.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 text-[11px]">
                              <span className="font-bold text-slate-700">
                                {row.category}
                              </span>
                              <span className="text-slate-300">&bull;</span>
                              <span className="text-slate-500">
                                {formatEditorialDate(row.publishedAt, "short")}
                              </span>
                            </div>
                            <h3 className="font-display mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:underline sm:text-[15px]">
                              {row.title}
                            </h3>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <p className="py-4 text-xs text-slate-500">
                        Lihat arsip edaran di bawah untuk pembaruan lengkap.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  Butuh verifikasi surat resmi?{" "}
                  <Link
                    href="/kontak"
                    prefetch={false}
                    className="font-semibold text-slate-900 underline underline-offset-4"
                  >
                    Hubungi Sekretariat
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Interactive Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex touch-pan-x items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              const count = categoryCounts[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-slate-900 text-white"
                      : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                      active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <EditorialSelect
              label="Prioritas"
              value={priorityFilter}
              options={PRIORITY_OPTIONS}
              onChange={setPriorityFilter}
              className="w-full sm:w-auto"
            />
            <EditorialSelect
              label="Urutkan"
              value={sortBy}
              options={SORT_OPTIONS}
              onChange={setSortBy}
              className="w-full sm:w-auto"
            />
            <div className="relative w-full sm:w-64">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari pengumuman..."
                aria-label="Cari pengumuman"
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

        {/* Press Archive Ledger Rows (distinct from card grids) */}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <p className="text-sm font-semibold text-slate-900">
              Tidak ditemukan pengumuman yang sesuai dengan filter pilihan Anda.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("Semua");
                setPriorityFilter("Semua");
                setSortBy("newest");
                setQuery("");
              }}
              className="mt-3 cursor-pointer rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {filtered.map((item) => (
              <Link
                key={item.id}
                href={appendFromQuery(`/pengumuman/${item.slug}`, returnQuery)}
                prefetch={false}
                className="group flex flex-col gap-5 p-5 transition-colors hover:bg-slate-50/90 sm:flex-row sm:items-center sm:justify-between sm:p-7"
              >
                <div className="h-44 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-28 sm:w-44">
                  <img
                    src={
                      resolveMediaUrl(item.imageUrl) ||
                      getAnnouncementCoverImage(item.category)
                    }
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <time
                      dateTime={item.publishedAt}
                      className="font-semibold text-slate-500 tabular-nums"
                    >
                      {formatEditorialDate(item.publishedAt, "short")}
                    </time>
                    <span className="text-slate-300">&bull;</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-700 uppercase">
                      {item.category}
                    </span>
                    {item.priority !== "NORMAL" && (
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${PRIORITY_BADGE[item.priority].style}`}
                      >
                        {PRIORITY_BADGE[item.priority].label}
                      </span>
                    )}
                    {item.isPinned && (
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                        Disematkan
                      </span>
                    )}
                    {item.attachmentUrl && (
                      <span className="text-[11px] font-medium text-slate-500">
                        Lampiran: {item.attachmentLabel || "Dokumen Resmi"}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-1.5 text-base font-bold leading-snug text-slate-900 group-hover:underline sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {item.summary}
                  </p>
                </div>

                <div className="flex shrink-0 items-center self-start pt-1 text-xs font-bold text-slate-900 sm:self-center">
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 transition group-hover:border-slate-900 group-hover:bg-slate-900 group-hover:text-white">
                    Baca Edaran &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
