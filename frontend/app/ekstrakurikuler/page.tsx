"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import SubpageHeroBanner from "@/components/SubpageHeroBanner";
import { publicFetch, resolveMediaUrl } from "@/lib/api";
import { cn } from "@/lib/utils";

type EkskulItem = {
  slug?: string;
  title: string;
  category: string;
  schedule: string;
  coachName?: string | null;
  achievementsNote?: string | null;
  desc: string;
  image: string;
  objectives?: string[];
  activities?: string[];
};

const EKSKUL_FALLBACK: EkskulItem[] = [
  {
    slug: "pramuka-smk-marhas",
    title: "Pramuka SMK Marhas",
    category: "Kepanduan & Karakter",
    schedule: "Setiap Jumat",
    coachName: "Ahmad Fauzi, S.Pd., M.Pd.",
    achievementsNote: "Kontingen Aktif Kwarran Margahayu & Perkemahan Penegak",
    desc: "Membangun jiwa kepemimpinan, kedisiplinan, kerja sama tim, dan kemandirian siswa di alam terbuka.",
    image: "/images/ekskul/pramuka.webp",
  },
  {
    slug: "paskibra-satria-marhas",
    title: "Paskibra Satria Marhas",
    category: "Baris-Berbaris",
    schedule: "Setiap Senin & Kamis",
    coachName: "Tim Pembina Kesiswaan",
    achievementsNote: "Juara Umum 1 LKBB Pelajar Bandung Raya 2026",
    desc: "Pembinaan baris-berbaris, formasi pengibaran bendera, dan kesiapan kompetisi PBB antar sekolah.",
    image: "/images/ekskul/paskibra.webp",
  },
  {
    slug: "marhas-coding-game-dev-club",
    title: "Marhas Coding & Game Dev Club",
    category: "Teknologi & Sains",
    schedule: "Setiap Selasa & Kamis",
    coachName: "Rizki Ramadhan, S.Kom.",
    achievementsNote: "Juara 1 LKS Web Technologies Provinsi Jawa Barat 2026",
    desc: "Wadah siswa mengasah pemrograman web, UI/UX, pengembangan gim, serta persiapan Lomba Kompetensi Siswa (LKS).",
    image: "/images/fasilitas-coding.webp",
  },
  {
    slug: "otomotif-safety-riding",
    title: "Otomotif & Safety Riding",
    category: "Teknik & Otomotif",
    schedule: "Setiap Rabu",
    coachName: "Hendra Wijaya, S.T.",
    achievementsNote: "Juara 1 Skill Contest Otomotif Kab. Bandung",
    desc: "Pelatihan modifikasi ringan, penyetelan mesin kendaraan, dan edukasi berkendara aman bersama mitra otomotif.",
    image: "/images/tmo-hero-bg.webp",
  },
  {
    slug: "futsal-olahraga-prestasi",
    title: "Futsal & Olahraga Prestasi",
    category: "Olahraga",
    schedule: "Setiap Selasa & Sabtu",
    coachName: "Pembina Olahraga Marhas",
    achievementsNote: "Juara 3 Futsal Pelajar SMK Jawa Barat",
    desc: "Latihan fisik, strategi permainan tim, serta persiapan turnamen pelajar se-Bandung Raya dan Jawa Barat.",
    image: "/images/ekskul/futsal.webp",
  },
  {
    slug: "rohis-seni-hadroh",
    title: "Rohis & Seni Hadroh",
    category: "Keagamaan & Seni",
    schedule: "Setiap Jumat",
    coachName: "Pembina Kerohanian Islam",
    achievementsNote: "Penggerak Program Karakter Religius & PHBI Sekolah",
    desc: "Penguatan karakter religius siswa melalui kajian rutin, tadarus pagi, dan seni musik Islami.",
    image: "/images/ekskul/rohis.webp",
  },
  {
    slug: "pmr-wira-marhas",
    title: "PMR Wira SMK Marhas",
    category: "Kemanusiaan & Kesehatan",
    schedule: "Setiap Rabu · 15.00 - 17.00 WIB",
    coachName: "Tim Pembina UKS & PMR",
    achievementsNote: "Tim Siaga Medis Utama Kegiatan Sekolah & PMI",
    desc: "Palang Merah Remaja tingkat Wira yang membekali siswa kecakapan pertolongan pertama dan kepedulian sosial.",
    image: "/images/ekskul/pmr.webp",
  },
  {
    slug: "jurnalistik-desain-kreatif",
    title: "Marhas Media & Jurnalistik",
    category: "Kreatif & Media",
    schedule: "Setiap Kamis · 15.00 - 17.00 WIB",
    coachName: "Nadia Putri, M.Kom.",
    achievementsNote: "Tim Dokumentasi Resmi Marhas Innovation Expo & SPMB",
    desc: "Klub dokumentasi fotografi, videografi, desain grafis, dan penulisan berita kreatif kegiatan siswa SMK Marhas.",
    image: "/images/ekskul/jurnalistik.webp",
  },
];

const FALLBACK_IMAGE_BY_SLUG: Record<string, string> = {
  "pramuka-smk-marhas": "/images/ekskul/pramuka.webp",
  "paskibra-satria-marhas": "/images/ekskul/paskibra.webp",
  "marhas-coding-game-dev-club": "/images/fasilitas-coding.webp",
  "otomotif-safety-riding": "/images/tmo-hero-bg.webp",
  "futsal-olahraga-prestasi": "/images/ekskul/futsal.webp",
  "rohis-seni-hadroh": "/images/ekskul/rohis.webp",
  "pmr-wira-marhas": "/images/ekskul/pmr.webp",
  "jurnalistik-desain-kreatif": "/images/ekskul/jurnalistik.webp",
};

function formatEditorialTitle(rawTitle: string): string {
  const cleaned = rawTitle.replace(/\s+SMK Marhas$/i, "").trim();
  if (/^ekstrakurikuler\b/i.test(cleaned)) return cleaned;
  return `Ekstrakurikuler ${cleaned}`;
}

export default function EkstrakurikulerPage() {
  const [items, setItems] = useState<EkskulItem[]>(EKSKUL_FALLBACK);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void publicFetch<
      Array<{
        slug?: string;
        title: string;
        category: string;
        schedule: string;
        coachName?: string | null;
        achievementsNote?: string | null;
        description: string;
        imageUrl: string;
        objectives?: string[];
        activities?: string[];
      }>
    >("/public/extracurriculars").then((data) => {
      if (active && data && data.length > 0) {
        const mapped = data.map((d) => {
          const fallbackImg = d.slug
            ? FALLBACK_IMAGE_BY_SLUG[d.slug]
            : undefined;
          const isGenericCampus =
            !d.imageUrl ||
            d.imageUrl.includes("fasilitas-kampus") ||
            d.imageUrl.includes("hero-marhas-bg");
          return {
            slug: d.slug,
            title: d.title,
            category: d.category,
            schedule: d.schedule,
            coachName: d.coachName,
            achievementsNote: d.achievementsNote,
            desc: d.description,
            image: isGenericCampus && fallbackImg ? fallbackImg : d.imageUrl,
            objectives: Array.isArray(d.objectives) ? d.objectives : undefined,
            activities: Array.isArray(d.activities) ? d.activities : undefined,
          };
        });
        setItems(mapped);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category)));
    return ["Semua", ...unique];
  }, [items]);

  const filtered = useMemo(() => {
    if (activeCategory === "Semua") return items;
    return items.filter((item) => item.category === activeCategory);
  }, [items, activeCategory]);

  return (
    <div className="min-h-screen bg-white text-[#0b2340]">
      {/* Top Hero Preserved */}
      <SubpageHeroBanner
        badge="Minat & Bakat Siswa"
        title="Ekstrakurikuler & Pengembangan Karakter"
        subtitle="Beragam kegiatan organisasi, teknologi, olahraga, dan seni untuk mengasah potensi siswa di luar jam pelajaran."
        image="/images/fasilitas-kampus.webp"
        imageAlt="Kegiatan ekstrakurikuler SMK Marhas Margahayu"
        metaTitle={`${items.length}+ Pilihan Ekstrakurikuler`}
        metaSub="Aktif Sepanjang Tahun Ajaran"
        ctaLabel="Gabung Bersama Kami"
        ctaHref="/kontak"
      />

      <main className="w-full overflow-x-clip py-14 sm:py-16 lg:pb-24">
        {/* Top Filter Bar (Aligned with Container) */}
        <div className="mx-auto max-w-[1380px] px-6 sm:px-10 lg:px-14">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 md:flex-row md:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0b2340] sm:text-3xl">
                Daftar Ekstrakurikuler
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Menyalurkan minat, bakat, dan prestasi siswa SMK Marhas Margahayu.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                    activeCategory === cat
                      ? "bg-[#007cc3] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/70",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Full-Bleed Edge-Stretched Alternating Showcase with Outermost Number Strip */}
        <div className="mt-12 space-y-16 sm:mt-16 sm:space-y-24 lg:space-y-28">
          {filtered.map((item, idx) => {
            const isPhotoLeft = idx % 2 === 0;
            const num = `0${idx + 1}`.slice(-2);
            const headingTitle = formatEditorialTitle(item.title);
            const itemKey = item.slug || item.title;
            const isExpanded = expandedSlug === itemKey;
            const hasMore =
              (item.objectives && item.objectives.length > 0) ||
              (item.activities && item.activities.length > 0);

            return (
              <article
                key={itemKey}
                className="group/row grid w-full grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-0"
              >
                {/* Stretched Edge-to-Edge Photo Column + Outermost Edge Numeral ("01", "02", ...) */}
                <div
                  className={cn(
                    "flex items-stretch lg:col-span-7",
                    isPhotoLeft ? "lg:order-1" : "lg:order-2",
                  )}
                >
                  {isPhotoLeft && (
                    <div
                      aria-label={`Nomor urut ${num}`}
                      className="flex w-12 shrink-0 flex-col items-center justify-between py-2 sm:w-14 lg:w-[68px] xl:w-[76px]"
                    >
                      <span className="font-display text-2xl leading-none font-black tracking-tighter text-[#0b2340]/35 transition-colors duration-300 group-hover/row:text-[#007cc3] sm:text-3xl lg:text-[2.45rem]">
                        {num}
                      </span>
                      <span
                        aria-hidden="true"
                        className="my-3 w-px flex-1 bg-slate-200 transition-colors duration-300 group-hover/row:bg-[#007cc3]/40"
                      />
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-[#007cc3]/35 transition-colors duration-300 group-hover/row:bg-[#007cc3]"
                      />
                    </div>
                  )}

                  <div
                    className={cn(
                      "group relative min-w-0 flex-1 overflow-hidden bg-slate-100 shadow-[0_22px_55px_rgba(11,35,64,0.12)]",
                      isPhotoLeft
                        ? "rounded-l-[18px] rounded-r-none lg:rounded-r-[26px]"
                        : "rounded-l-none rounded-r-[18px] lg:rounded-l-[26px] lg:rounded-r-[18px]",
                    )}
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9]">
                      <img
                        src={resolveMediaUrl(item.image)}
                        alt={headingTitle}
                        loading={idx < 2 ? "eager" : "lazy"}
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>

                    {/* Visual Title Scrim Directly on Stretched Landscape Photo */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061528]/82 via-[#061528]/15 to-transparent"
                    />

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 text-white sm:p-7 lg:p-8">
                      <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-sky-300 uppercase">
                        {item.category}
                      </p>
                      <p className="font-display mt-1 text-lg font-extrabold tracking-tight text-white sm:text-2xl lg:text-[1.65rem]">
                        {item.title}
                      </p>
                    </div>
                  </div>

                  {!isPhotoLeft && (
                    <div
                      aria-label={`Nomor urut ${num}`}
                      className="flex w-12 shrink-0 flex-col items-center justify-between py-2 sm:w-14 lg:w-[68px] xl:w-[76px]"
                    >
                      <span className="font-display text-2xl leading-none font-black tracking-tighter text-[#0b2340]/35 transition-colors duration-300 group-hover/row:text-[#007cc3] sm:text-3xl lg:text-[2.45rem]">
                        {num}
                      </span>
                      <span
                        aria-hidden="true"
                        className="my-3 w-px flex-1 bg-slate-200 transition-colors duration-300 group-hover/row:bg-[#007cc3]/40"
                      />
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-[#007cc3]/35 transition-colors duration-300 group-hover/row:bg-[#007cc3]"
                      />
                    </div>
                  )}
                </div>

                {/* Editorial Text Column */}
                <div
                  className={cn(
                    "lg:col-span-5",
                    isPhotoLeft
                      ? "px-6 sm:px-10 lg:order-2 lg:pr-14 lg:pl-12 xl:pr-[max(3.5rem,calc((100vw-1380px)/2+3.5rem))]"
                      : "px-6 sm:px-10 lg:order-1 lg:pr-12 lg:pl-14 xl:pl-[max(3.5rem,calc((100vw-1380px)/2+3.5rem))]",
                  )}
                >
                  <div className="max-w-lg">
                    <div className="flex items-center gap-3">
                      <span className="h-[2px] w-10 bg-[#007cc3]" />
                      <span className="text-xs font-bold tracking-[0.16em] text-[#007cc3] uppercase">
                        {item.schedule}
                      </span>
                    </div>

                    <h3 className="font-display mt-3.5 text-2xl font-extrabold tracking-tight text-[#0b2340] sm:text-3xl lg:text-[2.1rem]">
                      {headingTitle}
                    </h3>

                    <p className="mt-3.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                      {item.desc}
                    </p>

                    {(item.coachName || item.achievementsNote) && (
                      <div className="mt-5 space-y-1.5 border-l-2 border-slate-200 pl-4 text-xs leading-relaxed text-slate-500 sm:text-[13px]">
                        {item.coachName && (
                          <p>
                            <span className="font-bold text-[#0b2340]">
                              Pembina:{" "}
                            </span>
                            {item.coachName}
                          </p>
                        )}
                        {item.achievementsNote && (
                          <p>
                            <span className="font-bold text-[#007cc3]">
                              Capaian:{" "}
                            </span>
                            {item.achievementsNote}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="mt-6 flex flex-wrap items-center gap-5">
                      <Link
                        href="/kontak"
                        className="inline-flex items-center gap-2 text-xs font-extrabold tracking-wide text-[#0b2340] uppercase underline decoration-[#007cc3] decoration-2 underline-offset-4 transition hover:text-[#007cc3] sm:text-[13px]"
                      >
                        <span>Gabung Kegiatan</span>
                        <span aria-hidden="true">&rarr;</span>
                      </Link>

                      {hasMore && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSlug(isExpanded ? null : itemKey)
                          }
                          className="cursor-pointer text-xs font-semibold text-slate-400 transition hover:text-[#0b2340]"
                        >
                          {isExpanded ? "Tutup Agenda" : "Lihat Fokus & Agenda"}
                        </button>
                      )}
                    </div>

                    {isExpanded && hasMore && (
                      <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
                        {item.objectives && item.objectives.length > 0 && (
                          <div>
                            <p className="font-bold text-[#0b2340]">
                              Fokus Pembinaan:
                            </p>
                            <ul className="mt-1 space-y-1">
                              {item.objectives.map((obj) => (
                                <li key={obj}>- {obj}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {item.activities && item.activities.length > 0 && (
                          <div>
                            <p className="font-bold text-[#0b2340]">
                              Agenda Rutin:
                            </p>
                            <ul className="mt-1 space-y-1">
                              {item.activities.map((act) => (
                                <li key={act}>- {act}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
