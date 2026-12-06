"use client";

import { useEffect, useMemo, useState } from "react";
import SubpageHeroBanner from "@/components/SubpageHeroBanner";
import { publicFetch, resolveMediaUrl } from "@/lib/api";

type EkskulItem = {
  title: string;
  category: string;
  schedule: string;
  coachName?: string | null;
  achievementsNote?: string | null;
  desc: string;
  image: string;
};

const EKSKUL_FALLBACK: EkskulItem[] = [
  {
    title: "Marhas Coding & Game Dev Club",
    category: "Teknologi & Sains",
    schedule: "Setiap Selasa & Kamis",
    coachName: "Rizki Ramadhan, S.Kom.",
    achievementsNote: "Pembinaan rutin tim LKS Web Technologies & Cloud",
    desc: "Wadah siswa mengasah pemrograman web, UI/UX, serta persiapan Lomba Kompetensi Siswa (LKS).",
    image: "/images/fasilitas-coding.webp",
  },
  {
    title: "Otomotif & Safety Riding",
    category: "Teknik & Otomotif",
    schedule: "Setiap Rabu",
    coachName: "Hendra Wijaya, S.T.",
    achievementsNote: "Finalis Safety Riding Pelajar Jawa Barat",
    desc: "Pelatihan modifikasi ringan, penyetelan mesin kendaraan, dan edukasi berkendara aman bersama mitra otomotif.",
    image: "/images/tmo-hero-bg.webp",
  },
  {
    title: "Pramuka SMK Marhas",
    category: "Kepanduan & Karakter",
    schedule: "Setiap Jumat",
    desc: "Membangun jiwa kepemimpinan, kedisiplinan, kerja sama tim, dan kemandirian di alam terbuka.",
    image: "/images/fasilitas-kampus.webp",
  },
  {
    title: "Paskibra Satria Marhas",
    category: "Baris-Berbaris",
    schedule: "Setiap Senin & Kamis",
    desc: "Pembinaan baris-berbaris, formasi pengibaran bendera, dan kesiapan kompetisi PBB antar sekolah.",
    image: "/images/hero-marhas-bg.webp",
  },
  {
    title: "Futsal & Olahraga Prestasi",
    category: "Olahraga",
    schedule: "Setiap Selasa & Sabtu",
    desc: "Latihan fisik, strategi permainan tim, serta persiapan turnamen pelajar se-Bandung Raya.",
    image: "/images/bg-mesin.webp",
  },
  {
    title: "Rohis & Seni Hadroh",
    category: "Keagamaan & Seni",
    schedule: "Setiap Jumat",
    desc: "Penguatan karakter religius siswa melalui kajian rutin, tadarus, dan seni musik Islami.",
    image: "/images/bg-pplg.webp",
  },
];

export default function EkstrakurikulerPage() {
  const [items, setItems] = useState<EkskulItem[]>(EKSKUL_FALLBACK);
  const [activeCategory, setActiveCategory] = useState("Semua");

  useEffect(() => {
    let active = true;
    void publicFetch<
      Array<{
        title: string;
        category: string;
        schedule: string;
        coachName?: string | null;
        achievementsNote?: string | null;
        description: string;
        imageUrl: string;
      }>
    >("/public/extracurriculars").then((data) => {
      if (active && data && data.length > 0) {
        setItems(
          data.map((d) => ({
            title: d.title,
            category: d.category,
            schedule: d.schedule,
            coachName: d.coachName,
            achievementsNote: d.achievementsNote,
            desc: d.description,
            image: d.imageUrl,
          })),
        );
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

      <main className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-end">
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
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeCategory === cat
                    ? "bg-[#007cc3] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.title}
              className="flex flex-col justify-between overflow-hidden rounded-[22px] border border-slate-200/80 bg-white shadow-[0_6px_22px_rgba(11,35,64,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(11,35,64,0.08)]"
            >
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <img
                    src={resolveMediaUrl(item.image)}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-black/50 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                    {item.category}
                  </span>
                </div>

                <div className="p-5">
                  <p className="text-[11px] font-semibold text-[#007cc3]">
                    {item.schedule}
                  </p>
                  <h3 className="mt-1.5 text-lg font-bold text-[#0b2340]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {item.desc}
                  </p>
                </div>
              </div>

              {(item.coachName || item.achievementsNote) && (
                <div className="space-y-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 text-xs">
                  {item.coachName && (
                    <p className="text-slate-600">
                      <span className="font-bold text-[#0b2340]">
                        Pembina:{" "}
                      </span>
                      {item.coachName}
                    </p>
                  )}
                  {item.achievementsNote && (
                    <p className="rounded-lg bg-sky-50 px-2.5 py-1.5 text-[11px] font-semibold text-[#007cc3]">
                      Capaian: {item.achievementsNote}
                    </p>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
