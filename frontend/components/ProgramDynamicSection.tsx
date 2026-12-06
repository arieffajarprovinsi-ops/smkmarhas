"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import ProgramCompetenciesShowcase from "@/components/ProgramCompetenciesShowcase";
import ProgramHeadShowcaseCard from "@/components/ProgramHeadShowcaseCard";
import TmoWorkPrinciplesBoard from "@/components/TmoWorkPrinciplesBoard";
import StudentWorksSandbox from "@/components/student-works/StudentWorksSandbox";
import { Skeleton } from "@/components/ui/skeleton";
import { publicFetch, resolveMediaUrl } from "@/lib/api";

const LanyardBadge = dynamic(
  () => import("@/components/student-works/lanyard-badge"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[430px] w-full items-center justify-center p-6">
        <Skeleton className="h-72 w-52 rounded-2xl" />
      </div>
    ),
  },
);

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

  const kaprogTeacher = teachers.find(
    (t) =>
      t.roleTitle.toLowerCase().includes("kaprog") ||
      t.roleTitle.toLowerCase().includes("ketua program") ||
      (program.headOfProgram &&
        t.fullName.toLowerCase().includes(program.headOfProgram.split(",")[0].toLowerCase())),
  );

  return (
    <div className="bg-white text-[#0b2340]">
      {/* Section 1: Two-Column Separation - Left: Designed Program Narrative + Mastery Stack | Right: Canva-Style Kaprog Showcase */}
      <section className="mx-auto max-w-[1280px] px-5 pt-14 pb-16 sm:px-8 sm:pt-18 lg:px-12">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* LEFT COLUMN (6 Cols): Clean Open Editorial Program Overview + Real Equipment Ledger */}
          <div className="flex flex-col justify-center py-2 lg:col-span-6 lg:pr-6">
            <p
              className={`text-xs font-extrabold tracking-[0.2em] uppercase ${
                slug === "teknik-mesin" ? "text-[#ea580c]" : "text-[#007cc3]"
              }`}
            >
              Kurikulum Tersinkronisasi Industri
            </p>
            <h2 className="font-display mt-2 text-2xl leading-[1.12] font-black tracking-tight text-[#0b2340] sm:text-3xl lg:text-[2.15rem]">
              Profil &amp; Fokus Pembelajaran {program.shortName}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              {program.description}
            </p>

            {/* Clean Swiss Editorial Equipment & Technology Ledger (100% Data-Driven) */}
            <div className="mt-8 border-t border-slate-200/80 pt-5">
              <p
                className={`text-[11px] font-extrabold tracking-[0.18em] uppercase ${
                  slug === "teknik-mesin" ? "text-[#c2410c]" : "text-[#007cc3]"
                }`}
              >
                Perangkat &amp; Materi Praktik
              </p>

              <div className="mt-3 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                {(program.toolsAndTech || []).map((tool, idx) => (
                  <div
                    key={tool}
                    className="flex items-baseline gap-3 border-b border-slate-100 py-3"
                  >
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        slug === "teknik-mesin"
                          ? "text-[#ea580c]"
                          : "text-[#007cc3]"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-[#0b2340]">
                      {tool}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (6 Cols): Standalone Kaprog Canva-Style Card */}
          <div className="lg:col-span-6">
            <ProgramHeadShowcaseCard
              slug={slug}
              shortName={program.shortName}
              headOfProgram={program.headOfProgram}
              quotaInfo={program.quotaInfo}
              careerProspects={program.careerProspects || []}
              kaprogPhotoUrl={kaprogTeacher?.photoUrl}
              kaprogSlug={kaprogTeacher?.slug || kaprogTeacher?.id}
              kaprogRole={kaprogTeacher?.roleTitle}
              kaprogBio={kaprogTeacher?.bio}
            />
          </div>
        </div>

        {/* Section 2: 4 Kompetensi Utama (Gambar 1 & 2 Infographic Card Flow) */}
        <ProgramCompetenciesShowcase
          slug={slug}
          competencies={program.competencies || []}
          shortName={program.shortName}
        />

        {/* Section 2B: PPLG Visual Interactive Catalog OR TMO CNC Zoom-Only Inspector */}
        <StudentWorksSandbox slug={slug} />

        {/* Section 2C (TMO Only): Prinsip Kerja & Standar Keamanan Bengkel K3 / 5R */}
        {slug === "teknik-mesin" && <TmoWorkPrinciplesBoard />}
      </section>

      {/* Section 3: Etalase Karya & Proyek Siswa dari CMS */}
      {(program.projects || []).length > 0 && (
        <section className="bg-slate-50 py-16 sm:py-20">
          <div className="mx-auto max-w-[1240px] px-6 sm:px-10 lg:px-14">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[#007cc3] uppercase">
                  Project-Based Learning
                </p>
                <h3 className="font-display mt-1.5 text-2xl font-bold text-[#0b2340] sm:text-3xl">
                  Arsip Karya &amp; Inovasi Siswa {program.shortName}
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
      )}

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

      {/* Section 5: Prestasi Jurusan - Trophy Medal Plaque Design */}
      {(program.achievements || []).length > 0 && (
        <section className="mx-auto max-w-[1280px] px-5 pt-16 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-extrabold tracking-[0.2em] text-[#007cc3] uppercase">
                Kebanggaan Jurusan
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-[#0b2340] sm:text-3xl">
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

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {program.achievements.map((ach) => {
              const isIntl = ach.level.toUpperCase().includes("INTERNASIONAL");
              return (
                <Link
                  key={ach.id}
                  href={ach.slug ? `/prestasi/${ach.slug}` : "/prestasi"}
                  className="group flex overflow-hidden rounded-[24px] border border-slate-200/85 bg-white shadow-[0_10px_28px_rgba(11,35,64,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#007cc3]/45 hover:shadow-[0_18px_40px_rgba(11,35,64,0.1)]"
                >
                  {/* Left Architectural Medal Ribbon Column */}
                  <div
                    className={`flex w-20 shrink-0 flex-col items-center justify-between py-5 text-white sm:w-24 ${
                      isIntl
                        ? "bg-[#0b2340]"
                        : slug === "teknik-mesin"
                          ? "bg-[#c2410c]"
                          : "bg-[#007cc3]"
                    }`}
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-amber-300 transition-transform duration-300 group-hover:scale-110">
                      <Trophy className="h-5 w-5" />
                    </span>
                    <div className="text-center">
                      <span className="block text-[9px] font-bold tracking-widest text-sky-200 uppercase">
                        Tahun
                      </span>
                      <span className="font-display text-base font-black text-white">
                        {ach.year}
                      </span>
                    </div>
                  </div>

                  {/* Right Honors Plaque Content */}
                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-[11px] font-extrabold tracking-[0.14em] uppercase ${
                            isIntl ? "text-amber-600" : "text-[#007cc3]"
                          }`}
                        >
                          {ach.rankTitle} · Tingkat {ach.level}
                        </p>
                        <span className="shrink-0 font-bold text-[#007cc3] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                          &#8599;
                        </span>
                      </div>

                      <h4 className="font-display mt-2 text-lg leading-snug font-extrabold text-[#0b2340] transition-colors group-hover:text-[#007cc3]">
                        {ach.title}
                      </h4>
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <p className="text-xs font-semibold text-[#0b2340]">
                        {ach.competitionName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {ach.studentNames}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Section 6: Clean Light Editorial Invitation + Open Interactive Lanyard Stage */}
      <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <div
          className={`relative grid grid-cols-1 items-center overflow-hidden rounded-[34px] border border-slate-200/80 shadow-[0_20px_56px_rgba(11,35,64,0.07)] lg:grid-cols-12 ${
            slug === "teknik-mesin"
              ? "bg-gradient-to-br from-[#fff9f5] via-white to-[#ffedd5]/65"
              : "bg-gradient-to-br from-[#f8fbff] via-white to-[#edf5fc]"
          }`}
        >
          {/* Subtle Architectural Corner Wash */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-28 -right-28 h-80 w-80 rounded-full blur-3xl ${
              slug === "teknik-mesin" ? "bg-[#ea580c]/12" : "bg-[#007cc3]/10"
            }`}
          />

          {/* Left Crisp Editorial Invitation Column */}
          <div className="relative z-10 p-8 sm:p-12 lg:col-span-7 lg:p-14">
            <p
              className={`text-xs font-extrabold tracking-[0.2em] uppercase ${
                slug === "teknik-mesin" ? "text-[#ea580c]" : "text-[#007cc3]"
              }`}
            >
              {program.name}
            </p>

            <h3 className="font-display mt-3 text-3xl leading-[1.08] font-black tracking-tight text-[#0b2340] sm:text-4xl lg:text-[2.6rem]">
              Ingin tahu lebih banyak lagi hasil kami? Bergabung dengan kami.
            </h3>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {slug === "pplg"
                ? "Jadilah bagian dari generasi rekayasa perangkat lunak, desainer UI/UX, dan kreator gim berikutnya di laboratorium berstandar industri SMK Marhas Margahayu."
                : "Jadilah bagian dari generasi teknisi pemesinan CNC presisi, CAD/CAM manufaktur, dan spesialis otomotif siap kerja di workshop SMK Marhas Margahayu."}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="https://spmb.smkmarhas.sch.id/"
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-bold text-white shadow-[0_12px_28px_rgba(11,35,64,0.16)] transition sm:text-sm ${
                  slug === "teknik-mesin"
                    ? "bg-[#7c2d12] hover:bg-[#ea580c]"
                    : "bg-[#0b2340] hover:bg-[#007cc3]"
                }`}
              >
                <span>Bergabung &amp; Daftar SPMB</span>
                <span aria-hidden="true">&rarr;</span>
              </a>

              <Link
                href="/kontak"
                className={`inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3.5 text-xs font-semibold text-[#0b2340] transition sm:text-sm ${
                  slug === "teknik-mesin"
                    ? "hover:border-[#ea580c] hover:text-[#c2410c]"
                    : "hover:border-[#007cc3] hover:text-[#007cc3]"
                }`}
              >
                <span>Jadwalkan Kunjungan Workshop</span>
              </Link>
            </div>
          </div>

          {/* Right Open Seamless Lanyard ID Badge Arena (With Kaprog Photo) */}
          <div className="relative z-10 flex flex-col items-center justify-center pb-5 lg:col-span-5 lg:pb-0">
            <LanyardBadge
              badgeTitle={
                slug === "pplg" ? "PROGRAM PPLG" : "TEKNIK MESIN & OTOMOTIF"
              }
              badgeSubtitle="SMK MARHAS MARGAHAYU · PUSAT KEUNGGULAN"
              holderName={
                program.headOfProgram ||
                (slug === "pplg"
                  ? "H. M. Taufik Azhari, S.T., Gr."
                  : "Aldi Muhamad Noor, S.T., Gr.")
              }
              holderRole={
                kaprogTeacher?.roleTitle ||
                (slug === "pplg"
                  ? "Ketua Program Keahlian PPLG"
                  : "Ketua Program Keahlian TMO")
              }
              holderPhotoUrl={resolveMediaUrl(
                kaprogTeacher?.photoUrl ||
                  (slug === "pplg"
                    ? "/images/staff/h-m-taufik-azhari.webp"
                    : "/images/staff/aldi-muhamad-noor.webp"),
              )}
              programCode={slug === "pplg" ? "ID-PPLG-2027" : "ID-TMO-2027"}
              strapColor={slug === "teknik-mesin" ? "#7c2d12" : "#0b2340"}
              accentColor={slug === "teknik-mesin" ? "#ea580c" : "#007cc3"}
              inkColor={slug === "teknik-mesin" ? "#fed7aa" : "#f4c430"}
              height={430}
              cardWidth={218}
            />
            <p className="pointer-events-none text-center font-mono text-[10px] font-semibold text-slate-400">
              Tarik tali atau klik kartu untuk membalik
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
