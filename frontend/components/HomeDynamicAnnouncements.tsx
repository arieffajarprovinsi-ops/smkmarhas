"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { publicFetch } from "@/lib/api";

interface PublicAnnouncement {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  priority: "NORMAL" | "IMPORTANT" | "URGENT";
  isPinned: boolean;
  publishedAt: string;
}

const FALLBACK_ANNOUNCEMENTS: PublicAnnouncement[] = [
  {
    id: "fallback-1",
    slug: "pembukaan-spmb-gelombang-1-2027-2028",
    title: "Pendaftaran SPMB Tahun Ajaran 2027/2028 Gelombang 1 Resmi Dibuka",
    summary:
      "Jalur Prestasi & Reguler jurusan PPLG dan Teknik Mesin Plus Otomotif kini dibuka.",
    category: "SPMB",
    priority: "URGENT",
    isPinned: true,
    publishedAt: "2026-11-25T08:00:00Z",
  },
];

export default function HomeDynamicAnnouncements() {
  const [items, setItems] = useState<PublicAnnouncement[]>(
    FALLBACK_ANNOUNCEMENTS,
  );

  useEffect(() => {
    let active = true;
    void publicFetch<PublicAnnouncement[]>("/public/announcements").then(
      (data) => {
        if (active && data && data.length > 0) {
          setItems(data.slice(0, 3));
        }
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const topItem = items[0];
  if (!topItem) return null;

  return (
    <section
      aria-label="Pengumuman Resmi Terbaru"
      className="border-b border-[#d1fae5] bg-[#f4fbf7] py-4 text-[#0d261c]"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-3 px-6 sm:flex-row sm:items-center sm:px-10 lg:px-14">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase ${
              topItem.priority === "URGENT"
                ? "bg-[#f4c430] text-[#0d261c]"
                : "bg-[#0f6e47] text-white"
            }`}
          >
            {topItem.category} · Resmi
          </span>
          <Link
            href={`/pengumuman/${topItem.slug}`}
            className="truncate text-xs font-semibold text-[#0d261c] transition hover:text-[#0f6e47] sm:text-sm"
          >
            {topItem.title}
          </Link>
        </div>

        <Link
          href="/pengumuman"
          className="shrink-0 text-xs font-bold text-[#0f6e47] transition hover:text-[#094e32] hover:underline"
        >
          Semua Pengumuman ({items.length}+) &rarr;
        </Link>
      </div>
    </section>
  );
}
