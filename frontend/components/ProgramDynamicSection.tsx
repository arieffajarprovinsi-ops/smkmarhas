"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { publicFetch, resolveMediaUrl } from "@/lib/api";

interface ProgramDetail {
  id: string;
  slug: string;
  code: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  headOfProgram: string | null;
  quotaInfo: string | null;
  competencies: Array<{ title: string; desc: string }>;
  careerProspects: string[];
  toolsAndTech: string[];
  projects: Array<{
    id: string;
    title: string;
    studentAuthor: string;
    batchYear: string | null;
    description: string;
    imageUrl: string | null;
    demoUrl: string | null;
    tags: string[];
  }>;
  achievements: Array<{
    id: string;
    slug?: string;
    title: string;
    rankTitle: string;
    level: string;
    year: number;
    competitionName: string;
    studentNames: string;
  }>;
}

interface ProductiveTeacher {
  id: string;
  slug?: string | null;
  fullName: string;
  roleTitle: string;
  unit: string;
  bio: string | null;
  photoUrl: string | null;
}

const ROADMAP_BY_SLUG: Record<
  "pplg" | "teknik-mesin",
  Array<{ grade: string; phase: string; title: string; bullets: string[] }>
> = {
  pplg: [
    {
      grade: "Kelas X",
      phase: "Fondasi Rekayasa",
      title: "Dasar Pemrograman, UI/UX & Algoritma",
      bullets: [
        "Logika pemrograman, Git workflow, dan desain antarmuka modern",
        "Pembuatan website statis responsif dan pengenalan basis data",
        "Penanaman budaya kerja 5R dan kolaborasi proyek tim",
      ],
    },
    {
      grade: "Kelas XI",
      phase: "Kelas Industri & PKL",
      title: "Full-Stack Web, Mobile & Praktik Industri",
      bullets: [
        "Pengembangan REST API, framework modern, serta aplikasi lintas platform",
        "Project-Based Learning bersama mentor praktisi perusahaan teknologi",
        "Praktik Kerja Lapangan (PKL) langsung di perusahaan mitra IT",
      ],
    },
    {
      grade: "Kelas XII",
      phase: "Sertifikasi & Karier",
      title: "Uji Kompetensi BNSP, Portofolio & Penyaluran BKK",
      bullets: [
        "Penyusunan capstone project aplikasi siap pakai dan publikasi portofolio",
        "Uji Sertifikasi Kompetensi (UKK) bersama asesor eksternal berlisensi BNSP",
        "Campus hiring dan penyaluran kerja melalui BKK SMK Marhas",
      ],
    },
  ],
  "teknik-mesin": [
    {
      grade: "Kelas X",
      phase: "Fondasi Manufaktur",
      title: "Gambar Teknik, Alat Ukur Presisi & K3 Bengkel",
      bullets: [
        "Keselamatan & Kesehatan Kerja (K3) bengkel berstandar industri",
        "Membaca gambar teknik 2D/3D serta kalibrasi jangka sorong dan mikrometer",
        "Pengenalan kerja bangku, kelistrikan dasar, dan komponen mesin",
      ],
    },
    {
      grade: "Kelas XI",
      phase: "Pemesinan & PKL",
      title: "Bubut, Frais, CNC, Diagnostik Otomotif & PKL",
      bullets: [
        "Praktik pemesinan konvensional (bubut/frais) serta pemrograman CAD/CAM CNC",
        "Perawatan berkala kendaraan dan diagnostik sistem injeksi elektronik",
        "Praktik Kerja Lapangan (PKL) di industri manufaktur & bengkel resmi",
      ],
    },
    {
      grade: "Kelas XII",
      phase: "Sertifikasi & Karier",
      title: "Uji Kompetensi BNSP & Rekrutmen Manufaktur Nasional",
      bullets: [
        "Produksi komponen presisi sesuai toleransi industri pada workshop sekolah",
        "Sertifikasi kompetensi keahlian oleh LSP & asesor mitra manufaktur",
        "Pembekalan psikotes, wawancara HRD, dan rekrutmen BKK di kampus",
      ],
    },
  ],
};

function computeInitials(name: string): string {
  const parts = name
    .replace(/[^a-zA-Z\s]/g, "")
    .trim()
    .split(/\s+/);
  return ((parts[0]?.[0] || "G") + (parts[1]?.[0] || "P")).toUpperCase();
}

export default function ProgramDynamicSection({
  slug,
  fallback,
}: {
  slug: "pplg" | "teknik-mesin";
  fallback: ProgramDetail;
}) {
  const [program, setProgram] = useState<ProgramDetail>(fallback);
  const [teachers, setTeachers] = useState<ProductiveTeacher[]>([]);

  useEffect(() => {
    let mounted = true;
    void publicFetch<ProgramDetail>(`/public/programs/${slug}`).then((data) => {
      if (mounted && data) {
        setProgram(data);
      }
    });
    void publicFetch<ProductiveTeacher[]>("/public/teachers").then((list) => {
      if (!mounted || !list) return;
      const keywords =
        slug === "pplg"
          ? ["pplg", "rpl", "perangkat lunak", "coding", "informatika"]
          : ["tmo", "mpo", "mesin", "otomotif", "cnc", "bengkel", "manufaktur"];
      const matched = list.filter((t) => {
        const hay = `${t.unit} ${t.roleTitle}`.toLowerCase();
        return keywords.some((kw) => hay.includes(kw));
      });
      setTeachers(matched);
    });
    return () => {
      mounted = false;
    };
  }, [slug]);

  const roadmap = ROADMAP_BY_SLUG[slug];

  return (
    <div className="bg-white text-[#0b2340]">
      {/* Section 1: Ringkasan Jurusan, Kaprog & Teknologi Standar Industri */}
      <section className="mx-auto max-w-[1240px] px-6 py-16 sm:px-10 sm:py-20 lg:px-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#007cc3] uppercase">
              Kurikulum Tersinkronisasi Industri
            </p>
            <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#0b2340] sm:text-4xl">
              Profil &amp; Fokus Pembelajaran {program.shortName}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              {program.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {(program.toolsAndTech || []).map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-sky-200 bg-sky-50/80 px-3.5 py-1.5 text-xs font-semibold text-[#0b2340]"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[26px] border border-slate-200/80 bg-[#f6f9fe] p-6 sm:p-8 lg:col-span-5">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Ketua Program Keahlian
                </p>
                <p className="mt-0.5 text-lg font-bold text-[#0b2340]">
                  {program.headOfProgram || "Tim Produktif SMK Marhas"}
                </p>
              </div>
              <div className="h-px bg-slate-200/80" />
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Daya Tampung &amp; Rombel Aktif
                </p>
                <p className="mt-0.5 text-base font-bold text-[#007cc3]">
                  {program.quotaInfo || "Pendaftaran Gelombang 1 Dibuka"}
                </p>
              </div>
              <div className="h-px bg-slate-200/80" />
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Prospek Karier Utama Lulusan
                </p>
                <ul className="mt-2 space-y-1.5 text-xs font-medium text-slate-700 sm:text-sm">
                  {(program.careerProspects || []).map((career) => (
                    <li key={career} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#007cc3]" />
                      <span>{career}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 pt-2">
              <Link
                href="/bursa-kerja"
                className="inline-flex w-full items-center justify-center rounded-full bg-[#0b2340] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#123763] sm:text-sm"
              >
                Lihat Lowongan BKK Jurusan Ini &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* Section 2: 4 Kompetensi Utama */}
        <div className="mt-16">
          <h3 className="font-display text-2xl font-bold text-[#0b2340] sm:text-3xl">
            Kompetensi Inti yang Dipelajari
          </h3>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(program.competencies || []).map((comp, idx) => (
              <div
                key={comp.title}
                className="rounded-[22px] border border-slate-200/80 bg-white p-6 shadow-[0_6px_22px_rgba(11,35,64,0.04)]"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#007cc3]/12 text-xs font-bold text-[#007cc3]">
                  0{idx + 1}
                </span>
                <h4 className="mt-4 text-base font-bold text-[#0b2340]">
                  {comp.title}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {comp.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2B: Roadmap Pembelajaran 3 Tahun */}
        <div className="mt-16 rounded-[28px] border border-slate-200/80 bg-[#f7fafe] p-6 sm:p-9">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#007cc3] uppercase">
                Peta Jalan 3 Tahun
              </p>
              <h3 className="font-display mt-1 text-2xl font-bold text-[#0b2340] sm:text-3xl">
                Tahapan Pembelajaran Siswa {program.shortName}
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Kelas X &rarr; Kelas XI PKL &rarr; Kelas XII Sertifikasi &amp; BKK
            </span>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
            {roadmap.map((step, index) => (
              <div
                key={step.grade}
                className="relative flex flex-col justify-between rounded-[22px] border border-slate-200/80 bg-white p-6 shadow-[0_6px_20px_rgba(11,35,64,0.04)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#007cc3] px-3 py-1 text-xs font-bold text-white">
                      {step.grade}
                    </span>
                    <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                      Tahap 0{index + 1} · {step.phase}
                    </span>
                  </div>
                  <h4 className="mt-4 text-base font-bold leading-snug text-[#0b2340]">
                    {step.title}
                  </h4>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
                    {step.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#007cc3]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Etalase Karya & Proyek Siswa */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 lg:px-14">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#007cc3] uppercase">
                Project-Based Learning
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-bold text-[#0b2340] sm:text-3xl">
                Karya &amp; Inovasi Siswa {program.shortName}
              </h3>
            </div>
            <p className="text-xs text-slate-500 sm:text-sm">
              Portofolio nyata hasil pembelajaran berbasis proyek industri
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {(program.projects || []).map((proj) => (
              <article
                key={proj.id}
                className="flex flex-col justify-between overflow-hidden rounded-[22px] border border-slate-200/80 bg-white shadow-[0_8px_24px_rgba(11,35,64,0.04)]"
              >
                <div>
                  {proj.imageUrl && (
                    <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                      <img
                        src={resolveMediaUrl(proj.imageUrl)}
                        alt={proj.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <p className="text-[11px] font-semibold text-[#007cc3]">
                      {proj.studentAuthor}{" "}
                      {proj.batchYear ? `· ${proj.batchYear}` : ""}
                    </p>
                    <h4 className="mt-1.5 text-base font-bold text-[#0b2340]">
                      {proj.title}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {proj.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 border-t border-slate-100 px-5 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {(proj.tags || []).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  {proj.demoUrl && (
                    <a
                      href={resolveMediaUrl(proj.demoUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#007cc3] transition hover:text-[#0b2340]"
                    >
                      Lihat Demo / Dokumentasi Karya
                      <span aria-hidden="true">&#8599;</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Tim Guru Produktif Jurusan */}
      {teachers.length > 0 && (
        <section className="mx-auto max-w-[1240px] px-6 pt-16 sm:px-10 lg:px-14">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#007cc3] uppercase">
                Pendidik &amp; Praktisi
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-bold text-[#0b2340] sm:text-3xl">
                Tim Guru Produktif {program.shortName}
              </h3>
            </div>
            <Link
              href="/guru-staf"
              className="text-xs font-bold text-[#007cc3] hover:underline sm:text-sm"
            >
              Lihat Semua Guru &amp; Staf &rarr;
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {teachers.map((teacher) => (
              <Link
                key={teacher.id}
                href={`/guru-staf/${teacher.slug || teacher.id}`}
                prefetch={false}
                className="flex items-start gap-3.5 rounded-[20px] border border-slate-200/80 bg-white p-4 shadow-[0_6px_20px_rgba(11,35,64,0.03)] transition hover:-translate-y-0.5 hover:border-[#007cc3]/40 hover:shadow-[0_10px_24px_rgba(11,35,64,0.07)]"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky-50 font-display text-sm font-bold text-[#007cc3]">
                  {teacher.photoUrl ? (
                    <img
                      src={resolveMediaUrl(teacher.photoUrl)}
                      alt={teacher.fullName}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    computeInitials(teacher.fullName)
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#0b2340]">
                    {teacher.fullName}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#007cc3]">
                    {teacher.roleTitle}
                  </p>
                  {teacher.bio && (
                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                      {teacher.bio}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Section 5: Prestasi Jurusan */}
      {(program.achievements || []).length > 0 && (
        <section className="mx-auto max-w-[1240px] px-6 py-16 sm:px-10 lg:px-14">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#007cc3] uppercase">
                Kebanggaan Jurusan
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-bold text-[#0b2340] sm:text-3xl">
                Capaian Juara Siswa {program.shortName}
              </h3>
            </div>
            <Link
              href="/prestasi"
              className="text-xs font-bold text-[#007cc3] hover:underline sm:text-sm"
            >
              Lihat Semua Prestasi Sekolah &rarr;
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {program.achievements.map((ach) => (
              <Link
                key={ach.id}
                href={ach.slug ? `/prestasi/${ach.slug}` : "/prestasi"}
                className="group flex items-start justify-between gap-4 rounded-[20px] border border-slate-200/80 bg-[#f8fbff] p-5 transition hover:border-[#007cc3]/40 hover:bg-white hover:shadow-md"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#007cc3]/12 px-3 py-0.5 text-[11px] font-bold text-[#007cc3]">
                    {ach.rankTitle} · {ach.level} {ach.year}
                  </span>
                  <h4 className="mt-2 text-base font-bold text-[#0b2340] transition group-hover:text-[#007cc3]">
                    {ach.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    {ach.competitionName} - {ach.studentNames}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-bold text-[#007cc3]">
                  &rarr;
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
