import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  GraduationCap,
  IdCard,
  Mail,
  Quote,
  Users,
} from "lucide-react";
import EditorialBackButton from "@/components/EditorialBackButton";
import Navbar from "@/components/Navbar";
import ShareBar from "@/components/ShareBar";
import { resolveMediaUrl } from "@/lib/api";
import { serverFetch } from "@/lib/server-api";

interface RelatedTeacher {
  id: string;
  slug: string | null;
  fullName: string;
  roleTitle: string;
  unit: string;
  orgTier?: number;
  photoUrl: string | null;
}

interface TeacherDetail {
  id: string;
  slug: string | null;
  fullName: string;
  nipNuptk: string | null;
  roleTitle: string;
  unit: string;
  bio: string | null;
  education: string | null;
  expertise: string | null;
  experience: string | null;
  email: string | null;
  photoUrl: string | null;
  isFeatured: boolean;
  isLeadership: boolean;
  orgTier: number;
  reportsTo?: RelatedTeacher | null;
  subordinates?: RelatedTeacher[];
}

function computeInitials(fullName: string): string {
  const parts = fullName
    .replace(/[^a-zA-Z\s]/g, "")
    .trim()
    .split(/\s+/);
  return ((parts[0]?.[0] || "S") + (parts[1]?.[0] || "M")).toUpperCase();
}

function defaultMotivationForTeacher(teacher: TeacherDetail): string {
  const hay = `${teacher.unit} ${teacher.roleTitle}`.toLowerCase();
  if (hay.includes("kepala sekolah")) {
    return "Pendidikan vokasi terbaik lahir dari sinergi keteladanan akhlak, kedisiplinan, dan kemitraan nyata dengan dunia industri.";
  }
  if (hay.includes("pplg") || hay.includes("it")) {
    return "Teknologi terus bergerak maju; pelajarilah dasarnya dengan tekun agar mampu menciptakan solusi digital yang bermanfaat bagi banyak orang.";
  }
  if (hay.includes("mpo") || hay.includes("tmo") || hay.includes("tool")) {
    return "Presisi, ketelitian, dan keselamatan kerja adalah fondasi utama untuk menjadi teknisi dan engineer manufaktur yang andal.";
  }
  if (hay.includes("bp/bk") || hay.includes("bkk") || hay.includes("osis")) {
    return "Setiap peserta didik memiliki potensi unik; tugas kami mendampingi mereka menemukan arah, karakter, dan masa depan terbaiknya.";
  }
  if (hay.includes("tu") || hay.includes("administrasi") || hay.includes("bendahara") || hay.includes("perpus")) {
    return "Pelayanan yang tertib, ramah, dan amanah adalah bagian penting dari terciptanya lingkungan belajar yang unggul.";
  }
  if (hay.includes("security") || hay.includes("caraka") || hay.includes("driver") || hay.includes("marbot")) {
    return "Menjaga kenyamanan, keamanan, dan kebersihan sekolah adalah wujud pengabdian nyata demi kelancaran proses belajar setiap hari.";
  }
  return "Ilmu yang diamalkan dengan ikhlas dan karakter yang kuat akan menjadi bekal terbaik siswa dalam menapaki dunia kerja maupun kehidupan.";
}

function extractAcademicDegreeNote(fullName: string): string | null {
  const commaIdx = fullName.indexOf(",");
  if (commaIdx === -1) return null;
  const suffix = fullName.slice(commaIdx + 1).trim();
  return suffix ? `Gelar Akademik: ${suffix}` : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const teacher = await serverFetch<TeacherDetail>(`/public/teachers/${slug}`);
  if (!teacher) {
    return { title: "Profil Guru & Staf | SMK Marhas Margahayu" };
  }
  const ogImg = teacher.photoUrl ? resolveMediaUrl(teacher.photoUrl) : undefined;
  return {
    title: `${teacher.fullName} - ${teacher.roleTitle}`,
    description:
      teacher.bio ||
      `${teacher.fullName} menjabat sebagai ${teacher.roleTitle} (${teacher.unit}) di SMK Marhas Margahayu.`,
    openGraph: {
      type: "profile",
      title: `${teacher.fullName} - ${teacher.roleTitle}`,
      description:
        teacher.bio ||
        `${teacher.fullName} · ${teacher.roleTitle} · ${teacher.unit}`,
      images: ogImg ? [{ url: ogImg, alt: teacher.fullName }] : undefined,
    },
  };
}

async function TeacherDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  const [teacher, allTeachers] = await Promise.all([
    serverFetch<TeacherDetail>(`/public/teachers/${slug}`),
    serverFetch<RelatedTeacher[]>("/public/teachers"),
  ]);

  if (!teacher) {
    notFound();
  }

  const photoSrc = teacher.photoUrl ? resolveMediaUrl(teacher.photoUrl) : "";
  const isCutout = photoSrc.includes("cutout");
  const motivationText =
    teacher.bio?.trim() || defaultMotivationForTeacher(teacher);
  const educationText =
    teacher.education?.trim() ||
    extractAcademicDegreeNote(teacher.fullName) ||
    "Pendidik & Tenaga Kependidikan SMK Marhas Margahayu";
  const experienceItems = (teacher.experience || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const unitPeers = (allTeachers || [])
    .filter((item) => item.id !== teacher.id && item.unit === teacher.unit)
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0b2340]">
      <Navbar variant="light" />

      <main className="mx-auto max-w-[1280px] px-5 pt-28 pb-20 sm:px-8 sm:pt-32">
        {/* Top Back Navigation & Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <EditorialBackButton
            href="/guru-staf"
            label="Kembali ke Guru & Staf"
          />
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-slate-500"
          >
            <Link
              href="/"
              prefetch={false}
              className="hover:text-[#0b2340] hover:underline"
            >
              Beranda
            </Link>
            <span>/</span>
            <Link
              href="/guru-staf"
              prefetch={false}
              className="hover:text-[#0b2340] hover:underline"
            >
              Guru &amp; Staf
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#0b2340]">{teacher.unit}</span>
          </nav>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Portrait & Identity Card */}
          <aside className="lg:col-span-4">
            <div className="overflow-hidden rounded-[26px] border border-slate-200/90 bg-white shadow-[0_12px_34px_rgba(11,35,64,0.06)]">
              <div className="relative flex aspect-[4/4.6] w-full items-end justify-center overflow-hidden bg-gradient-to-b from-sky-50 via-[#eef5fc] to-slate-100">
                {photoSrc ? (
                  <img
                    src={photoSrc}
                    alt={teacher.fullName}
                    decoding="async"
                    className={
                      isCutout
                        ? "h-full w-full object-contain object-bottom px-6 pt-6"
                        : "h-full w-full object-cover object-top"
                    }
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[#007cc3]/15 font-display text-4xl font-bold text-[#007cc3]">
                      {computeInitials(teacher.fullName)}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-[#007cc3]">
                    {teacher.unit}
                  </span>
                  {teacher.isLeadership && (
                    <span className="inline-flex rounded-full bg-[#fef3c7] px-3 py-1 text-xs font-semibold text-[#92400e]">
                      Pimpinan Sekolah
                    </span>
                  )}
                </div>

                <h1 className="font-display mt-3 text-2xl font-bold leading-snug text-[#0b2340]">
                  {teacher.fullName}
                </h1>
                <p className="mt-1.5 text-sm font-semibold text-[#007cc3]">
                  {teacher.roleTitle}
                </p>

                {teacher.email && (
                  <a
                    href={`mailto:${teacher.email}`}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#007cc3]" />
                    <span>{teacher.email}</span>
                  </a>
                )}

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <ShareBar
                    title={`${teacher.fullName} - ${teacher.roleTitle}`}
                    path={`/guru-staf/${teacher.slug || teacher.id}`}
                  />
                </div>
              </div>
            </div>
          </aside>

          {/* Right: Motivational Quote, Standard Profile Details & Org Relations */}
          <div className="space-y-6 lg:col-span-8">
            {/* Kata-Kata Motivasi */}
            <section className="relative overflow-hidden rounded-[26px] border border-amber-200/80 bg-[#fffbeb] p-6 shadow-[0_8px_26px_rgba(180,83,9,0.06)] sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f8c851] text-[#0b2340] shadow-xs">
                  <Quote className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold tracking-[0.18em] text-[#92400e] uppercase">
                    Kata-Kata Motivasi
                  </p>
                  <blockquote className="font-serif-quote mt-2 text-lg leading-relaxed text-[#0b2340] italic sm:text-xl">
                    &ldquo;{motivationText}&rdquo;
                  </blockquote>
                  <p className="mt-3 text-xs font-semibold text-slate-600">
                    - {teacher.fullName}
                  </p>
                </div>
              </div>
            </section>

            {/* Standar Informasi Profil */}
            <section className="rounded-[26px] border border-slate-200/90 bg-white p-6 shadow-[0_8px_26px_rgba(11,35,64,0.04)] sm:p-8">
              <div className="border-b border-slate-100 pb-4">
                <p className="text-[11px] font-bold tracking-[0.18em] text-[#007cc3] uppercase">
                  Informasi Standar Pendidik &amp; Staf
                </p>
                <h2 className="font-display mt-1 text-xl font-bold text-[#0b2340] sm:text-2xl">
                  Identitas &amp; Tugas Kedinasan
                </h2>
              </div>

              <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <dt className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <IdCard className="h-4 w-4 text-[#007cc3]" />
                    <span>Nama Lengkap</span>
                  </dt>
                  <dd className="mt-1.5 text-sm font-bold text-[#0b2340]">
                    {teacher.fullName}
                  </dd>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <dt className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Briefcase className="h-4 w-4 text-[#007cc3]" />
                    <span>Jabatan / Amanah</span>
                  </dt>
                  <dd className="mt-1.5 text-sm font-bold text-[#0b2340]">
                    {teacher.roleTitle}
                  </dd>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <dt className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Building2 className="h-4 w-4 text-[#007cc3]" />
                    <span>Unit Kerja</span>
                  </dt>
                  <dd className="mt-1.5 text-sm font-bold text-[#0b2340]">
                    {teacher.unit}
                  </dd>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <dt className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Award className="h-4 w-4 text-[#007cc3]" />
                    <span>Status &amp; Tahun Ajaran</span>
                  </dt>
                  <dd className="mt-1.5 text-sm font-bold text-[#0b2340]">
                    Aktif · Tahun Ajaran 2026/2027
                  </dd>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <dt className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <GraduationCap className="h-4 w-4 text-[#007cc3]" />
                    <span>Pendidikan / Kualifikasi</span>
                  </dt>
                  <dd className="mt-1.5 text-sm font-semibold text-[#0b2340]">
                    {educationText}
                  </dd>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <dt className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <BookOpen className="h-4 w-4 text-[#007cc3]" />
                    <span>Bidang Keahlian / Fokus Tugas</span>
                  </dt>
                  <dd className="mt-1.5 text-sm font-semibold text-[#0b2340]">
                    {teacher.expertise || teacher.roleTitle}
                  </dd>
                </div>

                {teacher.nipNuptk && (
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:col-span-2">
                    <dt className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <IdCard className="h-4 w-4 text-[#007cc3]" />
                      <span>NIP / NUPTK</span>
                    </dt>
                    <dd className="mt-1.5 font-mono text-sm font-bold text-[#0b2340]">
                      {teacher.nipNuptk}
                    </dd>
                  </div>
                )}
              </dl>

              {experienceItems.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <h3 className="text-xs font-bold tracking-[0.14em] text-slate-500 uppercase">
                    Riwayat Jabatan &amp; Pengalaman
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {experienceItems.map((exp, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#007cc3]" />
                        <span>{exp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Hubungan Struktur Organisasi */}
            {(teacher.reportsTo ||
              (teacher.subordinates && teacher.subordinates.length > 0)) && (
              <section className="rounded-[26px] border border-slate-200/90 bg-white p-6 shadow-[0_8px_26px_rgba(11,35,64,0.04)] sm:p-8">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                  <Users className="h-4 w-4 text-[#007cc3]" />
                  <h2 className="font-display text-lg font-bold text-[#0b2340]">
                    Keterkaitan Struktur Organisasi
                  </h2>
                </div>

                {teacher.reportsTo && (
                  <div className="mt-5">
                    <p className="text-xs font-semibold text-slate-500">
                      Atasan Langsung
                    </p>
                    <Link
                      href={`/guru-staf/${teacher.reportsTo.slug || teacher.reportsTo.id}`}
                      prefetch={false}
                      className="mt-2 flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition hover:border-[#007cc3]/40 hover:bg-sky-50/40"
                    >
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-white ring-2 ring-[#f8c851]">
                        {teacher.reportsTo.photoUrl ? (
                          <img
                            src={resolveMediaUrl(teacher.reportsTo.photoUrl)}
                            alt={teacher.reportsTo.fullName}
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-display text-xs font-bold text-[#007cc3]">
                            {computeInitials(teacher.reportsTo.fullName)}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#0b2340]">
                          {teacher.reportsTo.fullName}
                        </p>
                        <p className="truncate text-xs font-medium text-[#007cc3]">
                          {teacher.reportsTo.roleTitle}
                        </p>
                      </div>
                    </Link>
                  </div>
                )}

                {teacher.subordinates && teacher.subordinates.length > 0 && (
                  <div className="mt-5">
                    <p className="text-xs font-semibold text-slate-500">
                      Anggota / Unit di Bawah Koordinasi (
                      {teacher.subordinates.length})
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {teacher.subordinates.map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/guru-staf/${sub.slug || sub.id}`}
                          prefetch={false}
                          className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3 transition hover:border-[#007cc3]/40 hover:bg-sky-50/40"
                        >
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-white ring-2 ring-slate-200">
                            {sub.photoUrl ? (
                              <img
                                src={resolveMediaUrl(sub.photoUrl)}
                                alt={sub.fullName}
                                className="h-full w-full object-cover object-top"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center font-display text-xs font-bold text-[#007cc3]">
                                {computeInitials(sub.fullName)}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#0b2340]">
                              {sub.fullName}
                            </p>
                            <p className="truncate text-[11px] font-medium text-slate-500">
                              {sub.roleTitle}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>

        {/* Rekan Satu Unit */}
        {unitPeers.length > 0 && (
          <section className="mt-12 border-t border-slate-200 pt-10">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.18em] text-[#007cc3] uppercase">
                  Rekan Satu Unit
                </p>
                <h2 className="font-display mt-1 text-xl font-bold text-[#0b2340] sm:text-2xl">
                  Tim {teacher.unit}
                </h2>
              </div>
              <Link
                href="/guru-staf"
                prefetch={false}
                className="text-xs font-bold text-[#007cc3] hover:underline sm:text-sm"
              >
                Lihat Semua Guru &amp; Staf &rarr;
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {unitPeers.map((peer) => (
                <Link
                  key={peer.id}
                  href={`/guru-staf/${peer.slug || peer.id}`}
                  prefetch={false}
                  className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_16px_rgba(11,35,64,0.03)] transition hover:-translate-y-0.5 hover:border-[#007cc3]/40 hover:shadow-[0_10px_24px_rgba(11,35,64,0.07)]"
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-2 ring-[#f8c851]/70">
                    {peer.photoUrl ? (
                      <img
                        src={resolveMediaUrl(peer.photoUrl)}
                        alt={peer.fullName}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-display text-sm font-bold text-[#007cc3]">
                        {computeInitials(peer.fullName)}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#0b2340]">
                      {peer.fullName}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-medium text-[#007cc3]">
                      {peer.roleTitle}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default function GuruStafDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-xs text-slate-500">
          Memuat profil guru &amp; staf...
        </div>
      }
    >
      <TeacherDetailContent paramsPromise={params} />
    </Suspense>
  );
}
