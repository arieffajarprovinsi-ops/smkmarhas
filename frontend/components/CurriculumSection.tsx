"use client";

import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/Navbar";
import {
  SeasonalHoverCards,
  type SeasonCardProps,
} from "@/components/lightswind/seasonal-hover-cards";

const CURRICULUM_ACTIVITIES: SeasonCardProps[] = [
  {
    subtitle: "01 · Magang Industri",
    title: "Praktik Kerja Lapangan (PKL) di Perusahaan Besar",
    description:
      "Siswa magang langsung di perusahaan multinasional dan BUMN seperti PT Pertamina, PT Schneider Electric, PT Yamaha Indonesia, dan Telkom Indonesia untuk merasakan pengalaman kerja nyata.",
    imageSrc: "/images/kurikulum-pkl.webp",
    imageAlt:
      "Siswa SMK Marhas menjalani Praktik Kerja Lapangan (PKL) di perusahaan besar",
  },
  {
    subtitle: "02 · Sertifikasi Resmi",
    title: "Uji Kompetensi Keahlian (UKK) Bersertifikasi Nasional",
    description:
      "Ujian praktik akhir yang dinilai langsung oleh penguji industri sehingga lulusan mengantongi sertifikat resmi sebagai bukti keahlian saat melamar kerja.",
    imageSrc: "/images/kurikulum-ukk.webp",
    imageAlt:
      "Pelaksanaan Uji Kompetensi Keahlian (UKK) bersertifikasi nasional bersama asesor industri",
  },
  {
    subtitle: "03 · Bursa Kerja",
    title: "Penyaluran Kerja via Bursa Kerja Khusus (BKK)",
    description:
      "Program rekrutmen khusus di sekolah yang menjembatani siswa tingkat akhir untuk langsung ditarik bekerja oleh puluhan perusahaan mitra.",
    imageSrc: "/images/kurikulum-bkk.webp",
    imageAlt:
      "Proses wawancara rekrutmen perusahaan mitra melalui BKK SMK Marhas",
  },
  {
    subtitle: "04 · Jurusan PPLG",
    title: "Praktik Pemrograman & Teknologi Modern (Jurusan PPLG)",
    description:
      "Pembelajaran intensif membuat aplikasi web, aplikasi mobile, pengelolaan database, hingga dasar keamanan siber (cybersecurity) sesuai tren industri IT.",
    imageSrc: "/images/kurikulum-pplg.webp",
    imageAlt:
      "Praktik pemrograman web, aplikasi mobile, basis data, dan keamanan siber jurusan PPLG",
  },
  {
    subtitle: "05 · Jurusan TMPO",
    title: "Praktik Mesin CNC & Otomotif Ganda (Jurusan TMPO)",
    description:
      "Penguasaan dua bidang teknik sekaligus, yaitu pengoperasian mesin manufaktur presisi (CNC) dan perawatan kendaraan ringan.",
    imageSrc: "/images/kurikulum-tmpo.webp",
    imageAlt:
      "Praktik pengoperasian mesin manufaktur CNC dan perawatan otomotif jurusan TMPO",
  },
];

export default function CurriculumSection() {
  return (
    <section
      id="kurikulum"
      aria-label="Kurikulum & Kegiatan Vokasi SMK Marhas"
      className="cv-auto relative bg-white py-20 text-slate-900 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Header matching ProgramsShowcase & Facilities (Zero green wash) */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-slate-100 px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-slate-700 uppercase">
            Kegiatan Pembelajaran
          </span>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem]">
            Kurikulum
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Lima pilar kegiatan praktik industri, sertifikasi nasional, dan
            penyaluran karier yang menghubungkan kelas ke dunia kerja nyata.
          </p>
        </div>

        {/* 5 Cards in 1 Horizontal Row (Desktop) */}
        <div className="mt-10 sm:mt-12">
          <SeasonalHoverCards cards={CURRICULUM_ACTIVITIES} />
        </div>

        {/* Neutral Slate Bottom Bar matching Facilities & Achievements */}
        <div className="mt-8 flex flex-col items-center justify-between gap-3 px-1 text-center sm:flex-row sm:text-left">
          <p className="text-xs font-medium text-slate-500">
            <span className="hidden lg:inline">
              Arahkan kursor atau klik salah satu kartu kegiatan untuk membaca rincian program.
            </span>
            <span className="lg:hidden">
              Setiap kegiatan di atas merupakan bagian wajib dari kurikulum terintegrasi SMK Marhas.
            </span>
          </p>

          <Link
            href="/bursa-kerja"
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-2.5 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(15,23,42,0.14)] transition-colors hover:bg-slate-800"
          >
            <span>Lihat Penyaluran Kerja BKK</span>
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
