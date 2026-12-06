"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  MapPin,
  Users,
  X,
} from "lucide-react";
import SubpageHeroBanner from "@/components/SubpageHeroBanner";
import { publicFetch, resolveMediaUrl } from "@/lib/api";
import { useSchoolSettings } from "@/lib/settings-context";

type FacilityCategory =
  | "Semua"
  | "Lab PPLG & IT"
  | "Bengkel Mesin & Otomotif"
  | "Sarana Kampus";

type FacilityDetail = {
  id: string;
  category: string;
  campus: string;
  title: string;
  subtitle: string;
  description: string;
  specs: string[];
  capacity: string;
  image: string;
  photos: string[];
};

const CATEGORIES: FacilityCategory[] = [
  "Semua",
  "Lab PPLG & IT",
  "Bengkel Mesin & Otomotif",
  "Sarana Kampus",
];

function deduplicatePhotos(urls: Array<string | null | undefined>): string[] {
  const seen = new Set<string>();
  const resolved: string[] = [];
  for (const raw of urls) {
    if (!raw) continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const finalUrl = resolveMediaUrl(trimmed);
    if (!finalUrl || seen.has(finalUrl)) continue;
    seen.add(finalUrl);
    resolved.push(finalUrl);
  }
  return resolved;
}

function formatCampusLabel(campus?: string | null): string {
  if (campus === "KAMPUS_2") return "Kampus 2";
  if (campus === "KAMPUS_1") return "Kampus 1";
  return "Kampus Marhas";
}

const FACILITY_ITEMS: FacilityDetail[] = [
  {
    id: "lab-rpl-coding",
    category: "Lab PPLG & IT",
    campus: "KAMPUS_1",
    title: "Laboratorium Coding & Rekayasa Perangkat Lunak",
    subtitle: "Standar Kerja Developer Industri Modern",
    description:
      "Ruang praktik utama jurusan Pengembangan Perangkat Lunak dan Gim (PPLG) yang dilengkapi perangkat komputer berperforma tinggi, koneksi internet fiber dedicated, serta proyektor interaktif untuk sesi live coding, pengujian API, hingga pengembangan gim 2D/3D.",
    specs: [
      "36 Unit PC Workstation Dual-Display Ready",
      "Jaringan Fiber Optik & Server Lokal Praktik",
      "Pendingin Ruangan Penuh & Tata Akustik Nyaman",
    ],
    capacity: "36 Siswa / Sesi",
    image: "/images/fasilitas-coding.webp",
    photos: [
      "/images/fasilitas-coding.webp",
      "/images/pplg-hero-bg.webp",
      "/images/bg-pplg.webp",
      "/images/hero-marhas-bg.webp",
    ],
  },
  {
    id: "lab-pplg-kolaborasi",
    category: "Lab PPLG & IT",
    campus: "KAMPUS_1",
    title: "Studio Desain UI/UX & Kolaborasi Proyek",
    subtitle: "Ruang Project-Based Learning & Kelas Industri",
    description:
      "Dirancang untuk diskusi tim proyek perangkat lunak, perancangan antarmuka digital (UI/UX), presentasi purwarupa aplikasi di depan mentor industri, dan pembinaan peserta Lomba Kompetensi Siswa (LKS).",
    specs: [
      "Area Kerja Tim Kolaboratif & Whiteboard Dinding",
      "Perangkat Uji Coba Aplikasi Mobile & Web",
      "Akses Repository & Simulasi Deployment Cloud",
    ],
    capacity: "30 Siswa / Sesi",
    image: "/images/pplg-hero-bg.webp",
    photos: [
      "/images/pplg-hero-bg.webp",
      "/images/fasilitas-coding.webp",
      "/images/bg-pplg.webp",
    ],
  },
  {
    id: "bengkel-bubut-cnc",
    category: "Bengkel Mesin & Otomotif",
    campus: "KAMPUS_2",
    title: "Workshop Mesin Bubut, Frais & Pemesinan Presisi",
    subtitle: "Praktik Manufaktur Berstandar Keselamatan K3",
    description:
      "Fasilitas inti program Teknik Mesin Plus Otomotif berisi jajaran mesin bubut konvensional, mesin frais, gerinda datar, dan alat ukur presisi seperti mikrometer serta dial indicator guna melatih ketelitian komponen manufaktur.",
    specs: [
      "Unit Mesin Bubut & Frais Industri Terkalibrasi",
      "Meja Kerja Metrologi & Alat Ukur Presisi Lengkap",
      "Penerapan Marka Lantai & APD K3 Bengkel Penuh",
    ],
    capacity: "24 Siswa / Sesi",
    image: "/images/fasilitas-bubut.webp",
    photos: [
      "/images/fasilitas-bubut.webp",
      "/images/tmo/mesin-cnc.webp",
      "/images/tmo/baut-presisi.webp",
      "/images/bg-mesin.webp",
    ],
  },
  {
    id: "bengkel-otomotif-injeksi",
    category: "Bengkel Mesin & Otomotif",
    campus: "KAMPUS_2",
    title: "Bengkel Praktik Otomotif & Diagnostik Injeksi",
    subtitle: "Perawatan Berkala & Sistem Kelistrikan Kendaraan",
    description:
      "Menyediakan stall servis kendaraan, unit mesin trainer injeksi elektronik (EFI/PGM-FI), scanner diagnostik komputer, serta perlengkapan overhoul mekanik agar siswa terbiasa bekerja layaknya mekanik bengkel resmi.",
    specs: [
      "Stall Servis Berkala & Tool Cabinet Standar Bengkel",
      "Alat Diagnostik Sistem Injeksi & Kelistrikan",
      "Area Uji Performa & Keselamatan Kerja Terstandar",
    ],
    capacity: "24 Siswa / Sesi",
    image: "/images/tmo-hero-bg.webp",
    photos: [
      "/images/tmo-hero-bg.webp",
      "/images/fasilitas-bubut.webp",
      "/images/bg-mesin.webp",
    ],
  },
  {
    id: "gedung-utama-kampus",
    category: "Sarana Kampus",
    campus: "KAMPUS_1",
    title: "Gedung Utama & Ruang Belajar Nyaman",
    subtitle: "Lingkungan Akademik Asri & Tertib",
    description:
      "Kompleks bangunan utama SMK Marhas Margahayu menghadirkan ruang kelas terang dengan ventilasi alami dan proyektor LCD, ruang layanan administrasi terpadu, serta pusat informasi SPMB dan Bursa Kerja Khusus.",
    specs: [
      "Ruang Kelas Berproyektor & Audio Pembelajaran",
      "Ruang Layanan SPMB, Hubin, & Konseling Siswa",
      "Sistem Keamanan & Kebersihan Sekolah Berkelanjutan",
    ],
    capacity: "Seluruh Warga Sekolah",
    image: "/images/hero-marhas-bg.webp",
    photos: [
      "/images/hero-marhas-bg.webp",
      "/images/fasilitas-kampus.webp",
      "/images/fasilitas-coding.webp",
    ],
  },
  {
    id: "lapangan-kampus-aula",
    category: "Sarana Kampus",
    campus: "KAMPUS_1",
    title: "Halaman Kampus, Aula Kegiatan & Area Upacara",
    subtitle: "Pusat Ekstrakurikuler, Expo Karya & Campus Hiring",
    description:
      "Area terbuka dan fasilitas serbaguna yang digunakan untuk apel pagi, latihan Paskibra dan olahraga, pameran inovasi tahunan siswa, serta penyelenggaraan seleksi kerja langsung bersama perusahaan mitra.",
    specs: [
      "Lapangan Upacara & Lapangan Olahraga Terpadu",
      "Ruang Aula Presentasi & Campus Hiring BKK",
      "Area Parkir Siswa Tertata & Kantin Sehat",
    ],
    capacity: "500+ Orang",
    image: "/images/fasilitas-kampus.webp",
    photos: [
      "/images/fasilitas-kampus.webp",
      "/images/hero-marhas-bg.webp",
      "/images/tmo-hero-bg.webp",
    ],
  },
];

export default function FasilitasPage() {
  const { settings } = useSchoolSettings();
  const { general_info: info } = settings;

  const [selectedCategory, setSelectedCategory] =
    useState<FacilityCategory>("Semua");
  const [facilityList, setFacilityList] =
    useState<FacilityDetail[]>(FACILITY_ITEMS);
  const [lightboxItem, setLightboxItem] = useState<FacilityDetail | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  useEffect(() => {
    let active = true;
    void publicFetch<
      Array<{
        slug: string;
        category: string;
        campus?: string | null;
        title: string;
        subtitle: string;
        description: string;
        specs: string[];
        capacity: string;
        imageUrl: string;
        images?: string[] | null;
        gallery_images?: string[] | null;
      }>
    >("/public/facilities").then((data) => {
      if (active && data && data.length > 0) {
        setFacilityList(
          data.map((d) => {
            const photos = deduplicatePhotos([
              d.imageUrl,
              ...(Array.isArray(d.images) ? d.images : []),
              ...(Array.isArray(d.gallery_images) ? d.gallery_images : []),
            ]);
            const primaryImage = resolveMediaUrl(d.imageUrl);
            return {
              id: d.slug,
              category: d.category,
              campus: d.campus || "KAMPUS_1",
              title: d.title,
              subtitle: d.subtitle,
              description: d.description,
              specs: Array.isArray(d.specs) ? d.specs : [],
              capacity: d.capacity,
              image: photos[0] || primaryImage,
              photos: photos.length > 0 ? photos : [primaryImage],
            };
          }),
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const activePhotos = useMemo(() => {
    if (!lightboxItem) return [];
    return lightboxItem.photos.length > 0
      ? lightboxItem.photos
      : [lightboxItem.image];
  }, [lightboxItem]);

  const openModal = useCallback((item: FacilityDetail) => {
    setLightboxItem(item);
    setActivePhotoIndex(0);
  }, []);

  const closeModal = useCallback(() => {
    setLightboxItem(null);
    setActivePhotoIndex(0);
  }, []);

  const showPrevPhoto = useCallback(() => {
    if (activePhotos.length <= 1) return;
    setActivePhotoIndex((prev) =>
      prev === 0 ? activePhotos.length - 1 : prev - 1,
    );
  }, [activePhotos.length]);

  const showNextPhoto = useCallback(() => {
    if (activePhotos.length <= 1) return;
    setActivePhotoIndex((prev) =>
      prev === activePhotos.length - 1 ? 0 : prev + 1,
    );
  }, [activePhotos.length]);

  useEffect(() => {
    if (!lightboxItem) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") showPrevPhoto();
      if (e.key === "ArrowRight") showNextPhoto();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxItem, closeModal, showPrevPhoto, showNextPhoto]);

  const filteredItems = useMemo(
    () =>
      selectedCategory === "Semua"
        ? facilityList
        : facilityList.filter((item) => item.category === selectedCategory),
    [facilityList, selectedCategory],
  );

  const safePhotoIndex =
    activePhotoIndex >= activePhotos.length ? 0 : activePhotoIndex;
  const activePhotoUrl = activePhotos[safePhotoIndex] || "";

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <SubpageHeroBanner
        badge="Sarana & Prasarana"
        title="Fasilitas Lengkap Berstandar Industri"
        subtitle="Jelajahi ruang laboratorium IT, bengkel teknik mesin & otomotif, serta sarana belajar Kampus 1 dan Kampus 2 dalam tampilan galeri interaktif."
        image="/images/fasilitas-kampus.webp"
        imageAlt="Lingkungan dan fasilitas kampus SMK Marhas Margahayu"
        metaTitle={`${facilityList.length} Area Praktik Utama`}
        metaSub="Kampus 1 PPLG · Kampus 2 Teknik Mesin & Otomotif"
        ctaLabel="Daftar SPMB 2027"
        ctaHref="https://spmb.smkmarhas.sch.id/"
      />

      <main className="mx-auto max-w-[1120px] px-4 py-14 sm:px-8 sm:py-16">
        {/* Ringkasan Singkat Fasilitas (Selaras Gaya Visi & Misi) */}
        <div className="mb-10 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:grid-cols-3 sm:p-7">
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase">
              Ruang &amp; Area Praktik
            </p>
            <p className="font-display mt-1 text-base font-bold text-slate-900">
              {facilityList.length} Fasilitas Utama Aktif
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase">
              Cakupan Lokasi
            </p>
            <p className="font-display mt-1 text-base font-bold text-slate-900">
              Kampus 1 &amp; Kampus 2 Margahayu
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase">
              Eksplorasi Galeri
            </p>
            <p className="font-display mt-1 text-base font-bold text-slate-900">
              Klik Foto untuk Info &amp; Galeri
            </p>
          </div>
        </div>

        {/* POSTER SHOWCASE FASILITAS (Estetika Spesial ala Visi-Misi + Model Terbang) */}
        <div className="relative">
          {/* Dekorasi Model Siswi Melayang (model-right.webp) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 -right-1 z-20 w-24 select-none sm:-top-8 sm:-right-4 sm:w-36 md:-top-10 md:-right-6 md:w-44 lg:-right-12 lg:w-48 xl:-right-16 xl:w-52"
          >
            <div className="absolute inset-x-2 top-8 bottom-10 -z-10 rounded-full bg-gradient-to-b from-[#bae6fd]/60 via-[#fef08a]/40 to-transparent blur-2xl" />
            <span className="absolute top-10 -left-2 hidden h-3 w-3 rounded-full bg-[#f4b41a] shadow-xs sm:block" />
            <span className="absolute top-24 -left-5 hidden h-2 w-2 rounded-full bg-[#1e78b4] shadow-xs sm:block" />
            <img
              src="/images/model-right.webp"
              alt=""
              decoding="async"
              className="animate-marhas-float h-auto w-full object-contain drop-shadow-[0_18px_28px_rgba(11,35,64,0.2)] [mask-image:linear-gradient(to_bottom,black_76%,transparent_100%)]"
            />
          </div>

          <section
            aria-labelledby="poster-fasilitas-title"
            className="relative overflow-hidden rounded-[28px] border border-slate-200/90 bg-gradient-to-b from-[#f8fafc] via-white to-[#f1f5f9] px-4 py-10 shadow-[0_22px_55px_rgba(15,23,42,0.07)] sm:px-7 sm:py-14"
          >
            {/* Corner Quarter-Circle Geometric Accents (Top Left & Right) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-20 w-20 sm:h-24 sm:w-24"
            >
              <div className="h-14 w-14 rounded-br-full bg-[#eab308] sm:h-16 sm:w-16" />
              <div className="mt-1 h-4 w-8 rounded-br-full bg-[#1e78b4]" />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 flex h-20 w-20 flex-col items-end sm:h-24 sm:w-24"
            >
              <div className="h-14 w-14 rounded-bl-full bg-[#eab308] sm:h-16 sm:w-16" />
              <div className="mt-1 h-4 w-8 rounded-bl-full bg-[#1e78b4]" />
            </div>

            {/* Subtle Architectural Dot-Grid Texture */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-35"
            />

            <div className="relative z-10">
              {/* Top School Logo & Identity Emblem Header */}
              <div className="flex flex-col items-center pr-14 text-center sm:px-24 md:px-32">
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
                      {info.shortTitle} · Sarana &amp; Prasarana
                    </p>
                  </div>
                </div>

                {/* Stacked Dynamic Offset Headline Blocks */}
                <div className="mt-7 flex flex-col items-center select-none">
                  <div className="-rotate-2 rounded-sm bg-[#e61c74] px-6 py-1.5 shadow-[0_8px_20px_rgba(230,28,116,0.28)] sm:px-8">
                    <span className="font-display text-2xl font-black tracking-wider text-white uppercase sm:text-4xl">
                      FASILITAS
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
                      STANDAR INDUSTRI
                    </span>
                  </div>
                </div>

                <h2 id="poster-fasilitas-title" className="sr-only">
                  Galeri Fasilitas {info.schoolName}
                </h2>
              </div>

              {/* Category Filter Pills */}
              <div className="mt-9 flex items-center justify-start gap-2 overflow-x-auto pb-1 touch-pan-x sm:justify-center sm:overflow-visible sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition sm:text-[13px] ${
                        isActive
                          ? "bg-[#1d75b0] text-white shadow-[0_6px_16px_rgba(29,117,176,0.26)]"
                          : "border border-slate-200/90 bg-white/95 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-[#0b2340]"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              {/* Pure Landscape Photo Grid (Zero Clutter, Info Opens on Click) */}
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6">
                {filteredItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openModal(item)}
                    aria-label={`Lihat galeri dan informasi ${item.title}`}
                    className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-900 text-left shadow-[0_12px_30px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_42px_rgba(29,117,176,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e78b4]"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0b2340]/85 via-[#0b2340]/15 to-transparent transition-opacity duration-300 group-hover:from-[#0b2340]/90"
                    />

                    {/* Minimal Corner Badges */}
                    <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-white/92 px-3 py-1 text-[11px] font-bold text-[#0b2340] shadow-xs backdrop-blur-xs">
                        {item.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                        <Images className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.photos.length} Foto</span>
                      </span>
                    </div>

                    {/* Concise Bottom Title + Subtle Click Hint */}
                    <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                      <h3 className="font-display line-clamp-1 text-base font-bold leading-snug text-white sm:text-lg">
                        {item.title}
                      </h3>
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-all duration-300 group-hover:bg-[#f4b41a] group-hover:text-[#0b2340]">
                        <Expand className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Bottom Corner Seal */}
              <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200/80 pt-6 sm:flex-row">
                <p className="text-xs font-medium text-slate-500">
                  Klik setiap foto fasilitas untuk membuka galeri lengkap dan informasi detail ({filteredItems.length} area ditampilkan)
                </p>
                <span className="inline-flex items-center rounded-full bg-[#1d75b0]/10 px-3.5 py-1 text-[11px] font-bold text-[#1d75b0]">
                  Fasilitas Praktik Standar Industri
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Tautan Terkait */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-3 border-t border-slate-100 pt-10">
          <Link
            href="/visi-misi"
            prefetch={false}
            className="rounded-full bg-slate-900 px-6 py-3 text-xs font-semibold text-white transition hover:bg-slate-800 sm:text-sm"
          >
            Visi &amp; Misi
          </Link>
          <Link
            href="/jurusan/pplg"
            prefetch={false}
            className="rounded-full border border-slate-300 bg-white px-6 py-3 text-xs font-semibold text-slate-900 transition hover:bg-slate-100 sm:text-sm"
          >
            Program Keahlian
          </Link>
          <Link
            href="/kontak"
            prefetch={false}
            className="rounded-full border border-slate-300 bg-white px-6 py-3 text-xs font-semibold text-slate-900 transition hover:bg-slate-100 sm:text-sm"
          >
            Hubungi Sekolah
          </Link>
        </div>
      </main>

      {/* Multi-Photo Expand & Information Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="facility-modal-title"
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-[24px] bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Tutup rincian fasilitas"
              className="absolute top-4 right-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-900/75 text-white transition hover:bg-slate-900"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Multi-Photo Gallery Viewer */}
              <div className="bg-slate-950 p-4 sm:p-6 lg:col-span-7">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-900">
                  <img
                    src={activePhotoUrl}
                    alt={`${lightboxItem.title} - foto ${safePhotoIndex + 1}`}
                    className="h-full w-full object-cover object-center"
                  />

                  <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                    {safePhotoIndex + 1} / {activePhotos.length} Foto
                  </span>

                  {activePhotos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={showPrevPhoto}
                        aria-label="Foto sebelumnya"
                        className="absolute top-1/2 left-3 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition hover:bg-black/80"
                      >
                        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={showNextPhoto}
                        aria-label="Foto berikutnya"
                        className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition hover:bg-black/80"
                      >
                        <ChevronRight className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>

                {/* Clickable Multi-Photo Thumbnails */}
                {activePhotos.length > 1 && (
                  <div className="mt-3.5 grid grid-cols-4 gap-2.5 sm:grid-cols-5">
                    {activePhotos.map((photoUrl, idx) => {
                      const isSelected = idx === safePhotoIndex;
                      return (
                        <button
                          key={`${photoUrl}-${idx}`}
                          type="button"
                          onClick={() => setActivePhotoIndex(idx)}
                          aria-label={`Pilih foto ${idx + 1} dari ${lightboxItem.title}`}
                          className={`group relative aspect-[16/10] cursor-pointer overflow-hidden rounded-xl border-2 transition ${
                            isSelected
                              ? "border-[#f4b41a] ring-2 ring-[#f4b41a]/40"
                              : "border-transparent opacity-65 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={photoUrl}
                            alt={`${lightboxItem.title} thumbnail ${idx + 1}`}
                            className="h-full w-full object-cover object-center"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Complete Facility Information Panel */}
              <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 pr-8">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#e0f2fe] px-3 py-1 text-[11px] font-bold text-[#0369a1]">
                      <Building2 className="h-3 w-3" aria-hidden="true" />
                      {lightboxItem.category}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      {formatCampusLabel(lightboxItem.campus)}
                    </span>
                  </div>

                  <p className="mt-4 text-xs font-bold tracking-[0.14em] text-[#1e78b4] uppercase">
                    {lightboxItem.subtitle}
                  </p>
                  <h3
                    id="facility-modal-title"
                    className="font-display mt-1.5 text-xl font-bold leading-snug text-[#0b2340] sm:text-2xl"
                  >
                    {lightboxItem.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {lightboxItem.description}
                  </p>

                  {lightboxItem.specs.length > 0 && (
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <p className="text-[11px] font-bold tracking-[0.14em] text-slate-500 uppercase">
                        Spesifikasi &amp; Kelengkapan
                      </p>
                      <ul className="mt-2.5 space-y-2">
                        {lightboxItem.specs.map((spec) => (
                          <li
                            key={spec}
                            className="flex items-start gap-2.5 text-xs font-medium text-[#0b2340] sm:text-sm"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#1e78b4]"
                              aria-hidden="true"
                            />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-[#007cc3]">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    Kapasitas: {lightboxItem.capacity}
                  </span>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="cursor-pointer rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    Tutup Detail
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
