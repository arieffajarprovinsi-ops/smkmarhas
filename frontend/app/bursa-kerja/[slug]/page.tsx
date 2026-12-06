import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import BkkApplyForm from "@/components/BkkApplyForm";
import JsonLd from "@/components/JsonLd";
import Navbar from "@/components/Navbar";
import ShareBar from "@/components/ShareBar";
import { resolveMediaUrl } from "@/lib/api";
import { serverFetch } from "@/lib/server-api";

interface BkkJobDetail {
  id: string;
  slug: string;
  title: string;
  companyName: string;
  companyLogo: string | null;
  major: "SEMUA" | "PPLG" | "TEKNIK_MESIN";
  jobType: "FULL_TIME" | "MAGANG_PKL";
  location: string;
  cityTag: string;
  salaryRange: string;
  quota: string;
  deadline: string | null;
  deadlineLabel: string;
  summary: string;
  skills: string[];
  requirements: string[];
  documents: string[];
  isUrgent: boolean;
  createdAt: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await serverFetch<BkkJobDetail>(`/public/bkk-jobs/${slug}`);
  if (!job) return { title: "Lowongan Bursa Kerja BKK" };
  return {
    title: `${job.title} - ${job.companyName}`,
    description: `${job.summary} Penempatan ${job.location} (${job.salaryRange}). Daftar melalui BKK SMK Marhas.`,
    openGraph: {
      type: "website",
      title: `Lowongan BKK: ${job.title} (${job.companyName})`,
      description: job.summary,
    },
  };
}

async function BkkDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  const job = await serverFetch<BkkJobDetail>(`/public/bkk-jobs/${slug}`);
  if (!job) {
    notFound();
  }

  const majorLabel =
    job.major === "PPLG"
      ? "PPLG"
      : job.major === "TEKNIK_MESIN"
        ? "Teknik Mesin"
        : "Semua Jurusan";

  return (
    <div className="min-h-screen bg-[#f6f9fe] text-[#0b2340]">
      <Navbar variant="light" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "JobPosting",
          title: job.title,
          description: job.summary,
          datePosted: job.createdAt,
          validThrough: job.deadline || undefined,
          employmentType:
            job.jobType === "MAGANG_PKL" ? "INTERN" : "FULL_TIME",
          hiringOrganization: {
            "@type": "Organization",
            name: job.companyName,
            logo: job.companyLogo
              ? resolveMediaUrl(job.companyLogo)
              : undefined,
          },
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              addressLocality: job.cityTag,
              addressCountry: "ID",
            },
          },
        }}
      />

      <main className="mx-auto max-w-4xl px-5 pt-28 pb-20 sm:px-8 sm:pt-32">
        <nav className="mb-6 flex items-center gap-2 text-xs font-medium text-slate-500">
          <Link href="/" className="hover:text-[#007cc3]">
            Beranda
          </Link>
          <span>/</span>
          <Link href="/bursa-kerja" className="hover:text-[#007cc3]">
            Bursa Kerja BKK
          </Link>
          <span>/</span>
          <span className="truncate text-[#0b2340]">{job.companyName}</span>
        </nav>

        <div className="rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-[0_14px_40px_rgba(11,35,64,0.06)] sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {job.companyLogo && (
                <div className="flex h-12 w-24 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 px-3">
                  <img
                    src={resolveMediaUrl(job.companyLogo)}
                    alt={job.companyName}
                    className="h-6 w-auto object-contain"
                  />
                </div>
              )}
              <span className="rounded-full bg-[#0b2340] px-3 py-1 text-xs font-semibold text-white">
                {majorLabel}
              </span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                {job.jobType === "MAGANG_PKL" ? "Magang / PKL" : "Full-Time"}
              </span>
              {job.isUrgent && (
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  Prioritas
                </span>
              )}
            </div>

            <ShareBar
              title={`Lowongan BKK SMK Marhas: ${job.title} - ${job.companyName}`}
              path={`/bursa-kerja/${job.slug}`}
            />
          </div>

          <h1 className="font-display mt-5 text-2xl font-bold leading-tight text-[#0b2340] sm:text-3xl">
            {job.title}
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#007cc3]">
            {job.companyName}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {job.summary}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs sm:grid-cols-3">
            <div>
              <p className="text-slate-400">Lokasi Penempatan</p>
              <p className="mt-0.5 font-bold text-[#0b2340]">{job.location}</p>
            </div>
            <div>
              <p className="text-slate-400">Kompensasi</p>
              <p className="mt-0.5 font-bold text-[#0b2340]">
                {job.salaryRange}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Batas Pendaftaran</p>
              <p className="mt-0.5 font-bold text-[#0b2340]">
                {job.deadlineLabel} ({job.quota})
              </p>
            </div>
          </div>

          {Array.isArray(job.skills) && job.skills.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-[#007cc3]"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}

          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                Kualifikasi Kandidat
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {(job.requirements || []).map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#007cc3]" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                Kelengkapan Berkas
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {(job.documents || []).map((doc, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0b2340]" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-7">
            <h2 className="font-display text-lg font-bold text-[#0b2340]">
              Daftar Seleksi via BKK SMK Marhas
            </h2>
            <p className="mt-1 mb-4 text-xs text-slate-500">
              Gratis tanpa dipungut biaya. Anda dapat melampirkan CV PDF dan
              menerima Kode Lamaran untuk cek status seleksi.
            </p>
            <BkkApplyForm
              jobSlugOrId={job.slug}
              defaultMajor={majorLabel}
            />
          </div>

          <div className="mt-8 border-t border-slate-100 pt-5">
            <Link
              href="/bursa-kerja"
              className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-5 py-2.5 text-xs font-semibold text-[#0b2340] transition hover:bg-slate-200"
            >
              &larr; Kembali ke Semua Lowongan BKK
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function BkkJobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f9fe] text-xs text-slate-400">
          Memuat detail lowongan...
        </div>
      }
    >
      <BkkDetailContent paramsPromise={params} />
    </Suspense>
  );
}
