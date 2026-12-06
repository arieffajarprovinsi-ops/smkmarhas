"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { publicFetch } from "@/lib/api";

export interface SearchResultPayload {
  news: Array<{ slug: string; title: string; category: string }>;
  announcements: Array<{ slug: string; title: string; category: string }>;
  jobs: Array<{
    slug: string;
    title: string;
    companyName: string;
    location: string;
  }>;
  achievements: Array<{
    slug: string;
    title: string;
    rankTitle: string;
    year: number;
  }>;
  facilities: Array<{ slug: string; title: string; category: string }>;
}

const EMPTY_RESULTS: SearchResultPayload = {
  news: [],
  announcements: [],
  jobs: [],
  achievements: [],
  facilities: [],
};

export function usePortalSearch(enabled: boolean, query: string) {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultPayload>(EMPTY_RESULTS);

  useEffect(() => {
    const trimmed = query.trim();
    if (!enabled || trimmed.length < 2) {
      const raf = window.requestAnimationFrame(() => {
        setResults(EMPTY_RESULTS);
        setLoading(false);
      });
      return () => window.cancelAnimationFrame(raf);
    }

    let cancelled = false;
    const loadingRaf = window.requestAnimationFrame(() => setLoading(true));
    const timer = window.setTimeout(async () => {
      const data = await publicFetch<SearchResultPayload>(
        `/public/search?q=${encodeURIComponent(trimmed)}`,
      );
      if (!cancelled) {
        setResults(data || EMPTY_RESULTS);
        setLoading(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(loadingRaf);
      window.clearTimeout(timer);
    };
  }, [query, enabled]);

  return { loading, results };
}

export function PortalSearchResults({
  query,
  loading,
  results,
  onNavigate,
  compact = false,
}: {
  query: string;
  loading: boolean;
  results: SearchResultPayload;
  onNavigate: () => void;
  compact?: boolean;
}) {
  const trimmed = query.trim();
  const totalFound =
    results.news.length +
    results.announcements.length +
    results.jobs.length +
    results.achievements.length +
    results.facilities.length;

  if (trimmed.length < 2) {
    if (compact) return null;
    return (
      <div className="py-6 text-center">
        <p className="text-xs font-medium text-slate-500">
          Ketik minimal 2 huruf untuk mencari di seluruh portal SMK Marhas.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <p className="py-6 text-center text-xs font-medium text-slate-500">
        Mencari &ldquo;{trimmed}&rdquo;...
      </p>
    );
  }

  if (totalFound === 0) {
    return (
      <p className="py-6 text-center text-sm font-medium text-slate-500">
        Tidak ditemukan hasil untuk &ldquo;{trimmed}&rdquo;.
      </p>
    );
  }

  const rowClass = compact
    ? "flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 transition-colors hover:bg-slate-100"
    : "flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 transition-colors hover:bg-slate-100";

  return (
    <div className="space-y-4">
      {results.news.length > 0 && (
        <div>
          <p className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            Berita Sekolah ({results.news.length})
          </p>
          <div className="space-y-1">
            {results.news.map((item) => (
              <Link
                key={item.slug}
                href={`/berita/${item.slug}`}
                prefetch={false}
                onClick={onNavigate}
                className={rowClass}
              >
                <span className="truncate text-sm font-semibold text-slate-900">
                  {item.title}
                </span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                  {item.category}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {results.announcements.length > 0 && (
        <div>
          <p className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            Pengumuman Resmi ({results.announcements.length})
          </p>
          <div className="space-y-1">
            {results.announcements.map((item) => (
              <Link
                key={item.slug}
                href={`/pengumuman/${item.slug}`}
                prefetch={false}
                onClick={onNavigate}
                className={rowClass}
              >
                <span className="truncate text-sm font-semibold text-slate-900">
                  {item.title}
                </span>
                <span className="shrink-0 rounded-full bg-[#fef9c3] px-2.5 py-0.5 text-[11px] font-bold text-[#92400e]">
                  {item.category}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {results.jobs.length > 0 && (
        <div>
          <p className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            Lowongan Bursa Kerja BKK ({results.jobs.length})
          </p>
          <div className="space-y-1">
            {results.jobs.map((item) => (
              <Link
                key={item.slug}
                href={`/bursa-kerja/${item.slug}`}
                prefetch={false}
                onClick={onNavigate}
                className={rowClass}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {item.title}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {item.companyName} · {item.location}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-bold text-slate-700">
                  Detail &rarr;
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {results.achievements.length > 0 && (
        <div>
          <p className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            Prestasi Siswa ({results.achievements.length})
          </p>
          <div className="space-y-1">
            {results.achievements.map((item) => (
              <Link
                key={item.slug}
                href={`/prestasi/${item.slug}`}
                prefetch={false}
                onClick={onNavigate}
                className={rowClass}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {item.title}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {item.rankTitle} · {item.year}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {results.facilities.length > 0 && (
        <div>
          <p className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            Fasilitas ({results.facilities.length})
          </p>
          <div className="space-y-1">
            {results.facilities.map((item) => (
              <Link
                key={item.slug}
                href="/fasilitas"
                prefetch={false}
                onClick={onNavigate}
                className={rowClass}
              >
                <span className="truncate text-sm font-semibold text-slate-900">
                  {item.title}
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  {item.category}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function PublicSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { loading, results } = usePortalSearch(open, query);

  useEffect(() => {
    if (open) {
      const rafMount = window.requestAnimationFrame(() => {
        setMounted(true);
        window.requestAnimationFrame(() => {
          setVisible(true);
        });
      });
      return () => window.cancelAnimationFrame(rafMount);
    }

    const rafHide = window.requestAnimationFrame(() => setVisible(false));
    const unmountTimer = window.setTimeout(() => setMounted(false), 240);
    return () => {
      window.cancelAnimationFrame(rafHide);
      window.clearTimeout(unmountTimer);
    };
  }, [open]);

  useEffect(() => {
    if (visible) {
      inputRef.current?.focus();
    }
  }, [visible]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian Website SMK Marhas"
      onClick={onClose}
      className={`fixed inset-0 z-[80] flex items-start justify-center bg-black/60 p-4 pt-20 backdrop-blur-sm transition-opacity duration-200 ease-out sm:p-6 sm:pt-24 ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl transform-gpu overflow-hidden rounded-[26px] bg-white text-slate-900 shadow-2xl ring-1 ring-slate-200 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          visible
            ? "translate-y-0 scale-100 opacity-100"
            : "-translate-y-3 scale-95 opacity-0"
        }`}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-5 w-5 shrink-0 text-slate-400"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari berita, pengumuman, prestasi, lowongan BKK, fasilitas..."
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="shrink-0 cursor-pointer rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-200 hover:text-slate-900"
            >
              Bersihkan
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            title="Tutup pencarian"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-700 transition-all duration-200 hover:rotate-90 hover:bg-slate-200 hover:text-slate-950 active:scale-95"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-5">
          <PortalSearchResults
            query={query}
            loading={loading}
            results={results}
            onNavigate={onClose}
          />
        </div>
      </div>
    </div>
  );
}
