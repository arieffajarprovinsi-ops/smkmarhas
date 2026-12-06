import type { MetadataRoute } from "next";
import { serverFetch } from "@/lib/server-api";

const BASE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://smkmarhas.sch.id"
).replace(/\/$/, "");
const FALLBACK_DATE = "2026-12-04";

interface SitemapDataResponse {
  news: Array<{ slug: string; updatedAt: string }>;
  announcements: Array<{ slug: string; updatedAt: string }>;
  achievements: Array<{ slug: string; updatedAt: string }>;
  jobs: Array<{ slug: string; updatedAt: string }>;
  extracurriculars?: Array<{ slug: string; updatedAt: string }>;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { path: "", priority: 1.0, freq: "daily" as const },
    { path: "/pengumuman", priority: 0.9, freq: "daily" as const },
    { path: "/prestasi", priority: 0.9, freq: "weekly" as const },
    { path: "/jurusan/pplg", priority: 0.9, freq: "weekly" as const },
    { path: "/jurusan/teknik-mesin", priority: 0.9, freq: "weekly" as const },
    { path: "/bursa-kerja", priority: 0.9, freq: "daily" as const },
    { path: "/berita", priority: 0.85, freq: "daily" as const },
    { path: "/fasilitas", priority: 0.8, freq: "monthly" as const },
    { path: "/visi-misi", priority: 0.75, freq: "monthly" as const },
    { path: "/guru-staf", priority: 0.7, freq: "monthly" as const },
    { path: "/ekstrakurikuler", priority: 0.7, freq: "monthly" as const },
    { path: "/galeri", priority: 0.7, freq: "weekly" as const },
    { path: "/kontak", priority: 0.8, freq: "monthly" as const },
  ].map((route) => ({
    url: `${BASE_URL}${route.path}`,
    lastModified: FALLBACK_DATE,
    changeFrequency: route.freq,
    priority: route.priority,
  }));

  const dynamicData = await serverFetch<SitemapDataResponse>(
    "/public/sitemap-data",
    2500,
  );
  if (!dynamicData) {
    return staticRoutes;
  }

  const dynamicEntries: MetadataRoute.Sitemap = [
    ...(dynamicData.news || []).map((item) => ({
      url: `${BASE_URL}/berita/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...(dynamicData.announcements || []).map((item) => ({
      url: `${BASE_URL}/pengumuman/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...(dynamicData.achievements || []).map((item) => ({
      url: `${BASE_URL}/prestasi/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
    ...(dynamicData.jobs || []).map((item) => ({
      url: `${BASE_URL}/bursa-kerja/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: "daily" as const,
      priority: 0.85,
    })),
    ...(dynamicData.extracurriculars || []).map((item) => ({
      url: `${BASE_URL}/ekstrakurikuler/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  return [...staticRoutes, ...dynamicEntries];
}
