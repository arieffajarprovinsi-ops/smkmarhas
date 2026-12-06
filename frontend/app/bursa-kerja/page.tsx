"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import BkkApplyForm from "@/components/BkkApplyForm";
import EditorialSelect from "@/components/EditorialSelect";
import Navbar from "@/components/Navbar";
import { API_BASE_URL, type ApiEnvelope, publicFetch, resolveMediaUrl } from "@/lib/api";

interface TrackedApplication {
  trackingCode: string;
  applicantName: string;
  major: string;
  batchClass: string | null;
  status: "NEW" | "REVIEWING" | "INTERVIEW" | "ACCEPTED" | "REJECTED";
  adminNotes: string | null;
  hasCv: boolean;
  createdAt: string;
  updatedAt: string;
  job: {
    slug: string;
    title: string;
    companyName: string;
    location: string;
    jobType: string;
  };
}

const STATUS_STEPS: Array<{
  key: "NEW" | "REVIEWING" | "INTERVIEW" | "FINAL";
  label: string;
}> = [
  { key: "NEW", label: "Lamaran Diterima" },
  { key: "REVIEWING", label: "Verifikasi Berkas" },
  { key: "INTERVIEW", label: "Jadwal Seleksi" },
  { key: "FINAL", label: "Hasil Akhir" },
];

type JobMajor = "Semua" | "PPLG" | "Teknik Mesin";
type JobType = "Semua" | "Full-Time" | "Magang / PKL";

type JobVacancy = {
  id: string;
  title: string;
  company: string;
  logo: string;
  major: Exclude<JobMajor, "Semua"> | "Semua Jurusan";
  type: Exclude<JobType, "Semua">;
  location: string;
  cityTag: string;
  deadline: string;
  quota: string;
  salaryRange: string;
  skills: string[];
  summary: string;
  requirements: string[];
  documents: string[];
  urgent?: boolean;
};

const MAJOR_FILTERS: JobMajor[] = ["Semua", "PPLG", "Teknik Mesin"];
const TYPE_FILTERS: JobType[] = ["Semua", "Full-Time", "Magang / PKL"];
const CITY_FILTERS = ["Semua Lokasi", "Bandung", "Karawang", "Bekasi"] as const;

const JOB_VACANCIES: JobVacancy[] = [
  {
    id: "toyota-operator-cnc",
    title: "Operator Produksi & Pemesinan CNC",
    company: "PT Toyota Motor Manufacturing Indonesia",
    logo: "/images/partners/toyota.svg",
    major: "Teknik Mesin",
    type: "Full-Time",
    location: "Karawang, Jawa Barat",
    cityTag: "Karawang",
    deadline: "15 Des 2026",
    quota: "25 Kandidat",
    salaryRange: "UMR Karawang + Tunjangan",
    skills: ["CNC", "Gambar Teknik", "Mikrometer", "K3 Industri"],
    summary:
      "Mengoperasikan mesin produksi presisi dan melakukan inspeksi kualitas komponen mesin otomotif sesuai standar manufaktur.",
    requirements: [
      "Lulusan atau siswa tingkat akhir SMK jurusan Teknik Mesin / Otomotif",
      "Mampu membaca gambar teknik dan menggunakan alat ukur mikrometer & jangka sorong",
      "Sehat jasmani, tidak buta warna, dan siap bekerja sistem shift",
      "Memiliki sertifikat uji kompetensi keahlian menjadi nilai tambah",
    ],
    documents: [
      "CV & Surat Lamaran Terbaru",
      "Fotokopi Ijazah / SKL atau Raport Semester 1-5",
      "Fotokopi KTP / Kartu Pelajar & KK",
      "Sertifikat Uji Kompetensi (jika ada)",
    ],
    urgent: true,
  },
  {
    id: "asus-junior-frontend",
    title: "Junior Web & Support Engineer",
    company: "ASUS Indonesia (Regional Technical Team)",
    logo: "/images/partners/asus.svg",
    major: "PPLG",
    type: "Full-Time",
    location: "Bandung / Jakarta",
    cityTag: "Bandung",
    deadline: "20 Des 2026",
    quota: "8 Kandidat",
    salaryRange: "Kompetitif + BPJS",
    skills: ["TypeScript", "Next.js", "REST API", "Git"],
    summary:
      "Mendukung pengembangan aplikasi internal layanan purna jual serta pemeliharaan sistem berbasis web modern.",
    requirements: [
      "Lulusan SMK jurusan PPLG / RPL dengan portofolio proyek web",
      "Memahami dasar HTML, CSS, JavaScript/TypeScript, serta REST API",
      "Terbiasa menggunakan Git dan mampu bekerja kolaboratif dalam tim",
      "Komunikatif dan teliti dalam dokumentasi sistem",
    ],
    documents: [
      "CV & Tautan Portofolio / GitHub",
      "Fotokopi Ijazah / SKL",
      "Sertifikat PKL / LKS (jika ada)",
    ],
    urgent: true,
  },
  {
    id: "honda-teknisi-servis",
    title: "Teknisi Servis & Diagnostik Injeksi",
    company: "Astra Honda Motor Authorized Network",
    logo: "/images/partners/honda.svg",
    major: "Teknik Mesin",
    type: "Full-Time",
    location: "Bandung Raya",
    cityTag: "Bandung",
    deadline: "18 Des 2026",
    quota: "15 Kandidat",
    salaryRange: "Gaji Pokok + Insentif Servis",
    skills: ["PGM-FI", "Kelistrikan Motor", "Servis Berkala"],
    summary:
      "Menangani perawatan berkala, pemeriksaan sistem kelistrikan, serta diagnostik mesin injeksi sepeda motor Honda.",
    requirements: [
      "Lulusan SMK Teknik Mesin Plus Otomotif",
      "Menguasai dasar perawatan berkala dan sistem kelistrikan kendaraan",
      "Disiplin, jujur, dan mengutamakan standar keselamatan kerja bengkel",
    ],
    documents: [
      "CV & Surat Lamaran",
      "Fotokopi Ijazah / Transkrip Nilai",
      "SKCK Aktif & Surat Keterangan Sehat",
    ],
  },
  {
    id: "cisco-network-it-support",
    title: "IT Support & Infrastructure Junior",
    company: "Cisco Partner Network Indonesia",
    logo: "/images/partners/cisco.svg",
    major: "PPLG",
    type: "Full-Time",
    location: "Bandung, Jawa Barat",
    cityTag: "Bandung",
    deadline: "28 Des 2026",
    quota: "6 Kandidat",
    salaryRange: "UMR Bandung + Sertifikasi",
    skills: ["Networking LAN", "Troubleshooting", "Linux / Windows"],
    summary:
      "Menangani pemeliharaan perangkat keras kantor, manajemen jaringan lokal, serta troubleshooting sistem pengguna.",
    requirements: [
      "Lulusan atau kelas XII SMK PPLG dengan minat infrastruktur IT",
      "Memahami konfigurasi jaringan dasar LAN/Wi-Fi dan sistem operasi",
      "Siap mengikuti pelatihan sertifikasi teknis bersama mentor",
    ],
    documents: [
      "CV Terbaru",
      "Fotokopi Raport / Ijazah",
      "Sertifikat Pelatihan / PKL",
    ],
  },
  {
    id: "bosch-maintenance-intern",
    title: "Peserta PKL / Magang Teknisi Manufaktur",
    company: "Bosch Automotive & Industrial",
    logo: "/images/partners/bosch.svg",
    major: "Teknik Mesin",
    type: "Magang / PKL",
    location: "Cikarang, Bekasi",
    cityTag: "Bekasi",
    deadline: "10 Jan 2027",
    quota: "12 Siswa",
    salaryRange: "Uang Saku + Sertifikat Resmi",
    skills: ["Maintenance", "Quality Control", "5R & K3"],
    summary:
      "Program magang terstruktur untuk siswa aktif kelas XI/XII dalam perawatan mesin industri dan kendali mutu.",
    requirements: [
      "Siswa aktif SMK Marhas Margahayu jurusan Teknik Mesin Plus Otomotif",
      "Memiliki rekomendasi sekolah dan catatan kehadiran sangat baik",
      "Mematuhi prosedur K3 pabrik dengan ketat",
    ],
    documents: [
      "Surat Pengantar PKL Sekolah",
      "CV Singkat & Fotokopi Raport",
      "Surat Izin Orang Tua / Wali",
    ],
  },
  {
    id: "lenovo-qa-tester-intern",
    title: "Magang Software QA & Application Tester",
    company: "Lenovo Enterprise Partner Lab",
    logo: "/images/partners/lenovo.svg",
    major: "PPLG",
    type: "Magang / PKL",
    location: "Bandung (Hybrid)",
    cityTag: "Bandung",
    deadline: "05 Jan 2027",
    quota: "10 Siswa",
    salaryRange: "Uang Saku + Mentoring",
    skills: ["Manual QA", "Test Case", "Bug Tracking", "UI Check"],
    summary:
      "Melakukan pengujian fungsional aplikasi web dan mobile, pencatatan bug report, serta validasi antarmuka pengguna.",
    requirements: [
      "Siswa aktif kelas XI/XII jurusan PPLG SMK Marhas",
      "Teliti dalam menguji alur aplikasi dan menyusun laporan temuan bug",
      "Terbiasa mengoperasikan browser devtools dan spreadsheet",
    ],
    documents: ["CV & Contoh Proyek Sekolah", "Surat Rekomendasi Kaprog PPLG"],
  },
  {
    id: "mitsubishi-assembly-tech",
    title: "Teknisi Perakitan & Quality Control",
    company: "PT Mitsubishi Motors Krama Yudha Indonesia",
    logo: "/images/partners/mitsubishi.svg",
    major: "Teknik Mesin",
    type: "Full-Time",
    location: "Bekasi, Jawa Barat",
    cityTag: "Bekasi",
    deadline: "22 Des 2026",
    quota: "20 Kandidat",
    salaryRange: "UMR Bekasi + Makan & Transport",
    skills: ["Assembly Line", "QC Inspeksi", "Fisik Prima"],
    summary:
      "Bertanggung jawab pada lini perakitan komponen bodi serta pemeriksaan standar presisi akhir kendaraan.",
    requirements: [
      "Alumni SMK Teknik Mesin / Otomotif usia maksimal 21 tahun",
      "Tinggi badan minimal 165 cm dan kondisi fisik prima",
      "Lulus seleksi psikotes & wawancara teknis BKK SMK Marhas",
    ],
    documents: [
      "Berkas Lamaran Lengkap via BKK",
      "Fotokopi Ijazah / SKL",
      "Kartu Pencari Kerja (AK1)",
    ],
  },
  {
    id: "suzuki-body-machining",
    title: "Operator Bubut & Pengelasan Presisi",
    company: "PT Suzuki Indomobil Motor",
    logo: "/images/partners/suzuki.svg",
    major: "Teknik Mesin",
    type: "Full-Time",
    location: "Tambun, Bekasi",
    cityTag: "Bekasi",
    deadline: "30 Des 2026",
    quota: "16 Kandidat",
    salaryRange: "UMR Bekasi + Fasilitas Kerja",
    skills: ["Mesin Bubut", "Pengelasan MIG", "Presisi"],
    summary:
      "Mengoperasikan unit mesin perkakas konvensional maupun otomatis serta kontrol kualitas sambungan logam.",
    requirements: [
      "Lulusan SMK Teknik Mesin Plus Otomotif",
      "Berpengalaman praktik bubut atau las di bengkel sekolah",
      "Siap ditempatkan di area manufaktur Bekasi",
    ],
    documents: ["CV & Surat Lamaran", "Fotokopi Ijazah & SKCK"],
  },
];

const PARTNER_LOGOS = [
  { name: "Toyota", src: "/images/partners/toyota.svg" },
  { name: "Honda", src: "/images/partners/honda.svg" },
  { name: "Bosch", src: "/images/partners/bosch.svg" },
  { name: "Mitsubishi", src: "/images/partners/mitsubishi.svg" },
  { name: "Suzuki", src: "/images/partners/suzuki.svg" },
  { name: "Yamaha", src: "/images/partners/yamaha.svg" },
  { name: "ASUS", src: "/images/partners/asus.svg" },
  { name: "Cisco", src: "/images/partners/cisco.svg" },
  { name: "Intel", src: "/images/partners/intel.svg" },
  { name: "Lenovo", src: "/images/partners/lenovo.svg" },
];

const PLACEMENT_STEPS = [
  {
    step: "Langkah 1",
    title: "Pilih Lowongan & Isi Data",
    desc: "Cari posisi kerja atau PKL yang cocok dengan jurusanmu, lalu isi formulir singkat pendaftaran lewat BKK.",
    tone: "bg-sky-50 text-[#007cc3]",
  },
  {
    step: "Langkah 2",
    title: "Dibimbing Sebelum Seleksi",
    desc: "Tim BKK membantu mengecek berkas serta memberimu pembekalan psikotes dan latihan wawancara biar makin siap.",
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    step: "Langkah 3",
    title: "Tes di Kampus & Mulai Bekerja",
    desc: "Ikuti seleksi langsung bersama HRD perusahaan mitra di SMK Marhas hingga siap bergabung di dunia industri.",
    tone: "bg-amber-50 text-amber-700",
  },
];

export default function BursaKerjaPage() {
  const [jobs, setJobs] = useState<JobVacancy[]>(JOB_VACANCIES);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMajor, setSelectedMajor] = useState<JobMajor>("Semua");
  const [selectedType, setSelectedType] = useState<JobType>("Semua");
  const [selectedCity, setSelectedCity] =
    useState<(typeof CITY_FILTERS)[number]>("Semua Lokasi");
  const [activeJob, setActiveJob] = useState<JobVacancy | null>(null);

  // Application status tracker state
  const [trackCode, setTrackCode] = useState("");
  const [trackWa, setTrackWa] = useState("");
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackedResult, setTrackedResult] = useState<TrackedApplication | null>(
    null,
  );

  useEffect(() => {
    let active = true;
    void publicFetch<
      Array<{
        slug: string;
        title: string;
        companyName: string;
        companyLogo: string | null;
        major: "SEMUA" | "PPLG" | "TEKNIK_MESIN";
        jobType: "FULL_TIME" | "MAGANG_PKL";
        location: string;
        cityTag: string;
        deadlineLabel: string;
        quota: string;
        salaryRange: string;
        skills: string[];
        summary: string;
        requirements: string[];
        documents: string[];
        isUrgent: boolean;
      }>
    >("/public/bkk-jobs").then((data) => {
      if (active && data && data.length > 0) {
        setJobs(
          data.map((d) => ({
            id: d.slug,
            title: d.title,
            company: d.companyName,
            logo: resolveMediaUrl(
              d.companyLogo || "/images/logo-marhas.webp",
            ),
            major:
              d.major === "PPLG"
                ? "PPLG"
                : d.major === "TEKNIK_MESIN"
                  ? "Teknik Mesin"
                  : "Semua Jurusan",
            type: d.jobType === "MAGANG_PKL" ? "Magang / PKL" : "Full-Time",
            location: d.location,
            cityTag: d.cityTag,
            deadline: d.deadlineLabel,
            quota: d.quota,
            salaryRange: d.salaryRange,
            skills: Array.isArray(d.skills) ? d.skills : [],
            summary: d.summary,
            requirements: Array.isArray(d.requirements) ? d.requirements : [],
            documents: Array.isArray(d.documents) ? d.documents : [],
            urgent: d.isUrgent,
          })),
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const [heroIndex, setHeroIndex] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const heroTouchStartX = useRef<number | null>(null);

  const heroSpotlights = useMemo(
    () => [
      {
        badge: "Rekrutmen Industri",
        title: "Penyaluran Karier Lulusan SMK Marhas ke Industri Nasional",
        excerpt:
          "Portal resmi Bursa Kerja Khusus (BKK) bagi siswa tingkat akhir dan alumni PPLG maupun Teknik Mesin Plus Otomotif.",
        image: "/images/fasilitas-kampus.webp",
        metaTitle: "BKK SMK Marhas",
        metaSub: "30+ Mitra Aktif • Gratis Tanpa Biaya",
        jobId: null as string | null,
      },
      {
        badge: "Teknik Mesin • Full-Time",
        title: "Operator Produksi & Pemesinan CNC - PT Toyota Motor Mfg",
        excerpt:
          "Membuka 25 posisi bagi lulusan dan calon lulusan Teknik Mesin Plus Otomotif dengan pembekalan seleksi langsung di kampus.",
        image: "/images/tmo-hero-bg.webp",
        metaTitle: "Penempatan Karawang",
        metaSub: "Tutup 15 Des 2026 • 25 Kandidat",
        jobId: "toyota-operator-cnc",
      },
      {
        badge: "PPLG • Full-Time",
        title: "Junior Web & Support Engineer - ASUS Indonesia",
        excerpt:
          "Kesempatan berkarier untuk talenta digital jurusan PPLG dalam pengembangan aplikasi web modern dan dukungan sistem regional.",
        image: "/images/pplg-hero-bg.webp",
        metaTitle: "Penempatan Bandung / Jakarta",
        metaSub: "Tutup 20 Des 2026 • 8 Kandidat",
        jobId: "asus-junior-frontend",
      },
    ],
    [],
  );

  useEffect(() => {
    if (isHeroPaused || activeJob) return;
    const timer = setInterval(() => {
      if (!document.hidden && window.scrollY < 560) {
        setHeroIndex((prev) => (prev + 1) % heroSpotlights.length);
      }
    }, 4500);
    return () => clearInterval(timer);
  }, [isHeroPaused, activeJob, heroSpotlights.length]);

  const handleHeroTouchStart = (e: React.TouchEvent) => {
    setIsHeroPaused(true);
    heroTouchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleHeroTouchEnd = (e: React.TouchEvent) => {
    const startX = heroTouchStartX.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    if (startX !== null && endX !== null && heroSpotlights.length > 1) {
      const dx = endX - startX;
      if (dx < -40) {
        setHeroIndex((prev) => (prev + 1) % heroSpotlights.length);
      } else if (dx > 40) {
        setHeroIndex(
          (prev) => (prev - 1 + heroSpotlights.length) % heroSpotlights.length,
        );
      }
    }
    heroTouchStartX.current = null;
    setIsHeroPaused(false);
  };

  const activeSpotlight = heroSpotlights[heroIndex] ?? heroSpotlights[0];

  useEffect(() => {
    if (!activeJob) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveJob(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeJob]);

  const majorCounts = useMemo(
    () => ({
      Semua: jobs.length,
      PPLG: jobs.filter(
        (j) => j.major === "PPLG" || j.major === "Semua Jurusan",
      ).length,
      "Teknik Mesin": jobs.filter(
        (j) => j.major === "Teknik Mesin" || j.major === "Semua Jurusan",
      ).length,
    }),
    [jobs],
  );

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchMajor =
        selectedMajor === "Semua" ||
        job.major === selectedMajor ||
        job.major === "Semua Jurusan";
      const matchType = selectedType === "Semua" || job.type === selectedType;
      const matchCity =
        selectedCity === "Semua Lokasi" || job.cityTag === selectedCity;
      const matchSearch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.skills.some((s) => s.toLowerCase().includes(q));
      return matchMajor && matchType && matchCity && matchSearch;
    });
  }, [jobs, searchQuery, selectedMajor, selectedType, selectedCity]);

  const handleOpenJob = (job: JobVacancy) => {
    setActiveJob(job);
  };

  const handleTrackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!trackCode.trim() || !trackWa.trim()) return;
    setTrackLoading(true);
    setTrackError(null);
    setTrackedResult(null);

    try {
      const qs = new URLSearchParams({
        code: trackCode.trim(),
        whatsapp: trackWa.trim(),
      });
      const res = await fetch(
        `${API_BASE_URL}/public/bkk-applications/track?${qs.toString()}`,
      );
      const json = (await res.json()) as ApiEnvelope<TrackedApplication>;
      if (!res.ok || !json.success) {
        setTrackError(
          json.message ||
            "Data lamaran tidak ditemukan. Periksa kode lamaran & nomor WhatsApp Anda.",
        );
        return;
      }
      setTrackedResult(json.data);
    } catch {
      setTrackError("Tidak dapat terhubung ke server BKK SMK Marhas.");
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#0b2340]">
      <Navbar variant="hero" />

      {/* Top Hero Banner Band matching /berita design (Marhas sky/clouds + 2 side models + rounded featured card) */}
      <section
        aria-label="Sorotan Bursa Kerja"
        className="relative overflow-hidden border-b border-slate-200/80 bg-[#0a3c6b] pt-24 pb-0 sm:pt-28 lg:pt-32"
      >
        {/* Main Marhas Pure Sky & Clouds Background (no building in backdrop) */}
        <img
          src="/images/hero-sky-bg.webp"
          alt="Langit biru SMK Marhas Margahayu"
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,34,66,0.38) 0%, rgba(6,34,66,0.08) 38%, rgba(255,255,255,0.45) 82%, rgba(255,255,255,0.96) 100%)",
          }}
        />

        {/* Side Student Models brought closer toward center */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 z-10 hidden xl:left-4 xl:block 2xl:left-16"
        >
          <img
            src="/images/model-left.webp"
            alt="Siswi SMK Marhas Margahayu"
            loading="lazy"
            decoding="async"
            className="h-[460px] w-auto object-contain object-bottom drop-shadow-[0_14px_28px_rgba(6,22,44,0.28)] 2xl:h-[520px]"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 z-10 hidden xl:right-4 xl:block 2xl:right-16"
        >
          <img
            src="/images/model-right.webp"
            alt="Siswi SMK Marhas Margahayu"
            loading="lazy"
            decoding="async"
            className="h-[460px] w-auto object-contain object-bottom drop-shadow-[0_14px_28px_rgba(6,22,44,0.28)] 2xl:h-[520px]"
          />
        </div>

        {/* Full-Width Centered Featured Hero Card (same max-w-[1280px] as board below) */}
        <div className="relative z-20 mx-auto max-w-[1280px] px-5 pb-12 sm:px-8 sm:pb-14">
          <div
            onMouseEnter={() => setIsHeroPaused(true)}
            onMouseLeave={() => setIsHeroPaused(false)}
            onTouchStart={handleHeroTouchStart}
            onTouchEnd={handleHeroTouchEnd}
            className="group relative touch-pan-y overflow-hidden rounded-[22px] bg-neutral-900 shadow-[0_20px_50px_rgba(15,23,42,0.14)] sm:rounded-[26px]"
          >
            <div className="relative min-h-[380px] w-full sm:h-[440px] lg:h-[480px]">
              <img
                src={activeSpotlight.image}
                alt={activeSpotlight.title}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10"
              />

              {/* Top Search Overlay Bar inside Hero */}
              <div className="absolute top-4 right-4 left-4 z-10 flex items-center justify-end gap-3 sm:top-6 sm:right-7 sm:left-7">
                <div className="relative hidden w-64 sm:block md:w-72">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari posisi, mitra, lokasi..."
                    aria-label="Cari posisi atau mitra"
                    className="w-full rounded-xl border border-white/25 bg-white/15 py-2 pr-10 pl-4 text-xs text-white placeholder:text-white/75 backdrop-blur-md transition focus:border-white/50 focus:bg-white/20 focus:outline-none sm:text-sm"
                  />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-white/80"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                </div>
              </div>

              {/* Bottom Content Overlay */}
              <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end p-6 sm:p-8 lg:p-9">
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                  {/* Bottom Left: Category Badge + Headline + Excerpt + Dots */}
                  <div className="max-w-xl">
                    <span className="inline-flex rounded-full bg-white/20 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                      {activeSpotlight.badge}
                    </span>

                    <h1 className="font-display mt-3.5 text-xl font-semibold leading-snug tracking-tight text-white sm:text-2xl lg:text-[1.85rem]">
                      {activeSpotlight.title}
                    </h1>

                    <p className="mt-2 line-clamp-2 max-w-lg text-xs leading-relaxed text-white/85 sm:text-sm">
                      {activeSpotlight.excerpt}
                    </p>

                    {/* Carousel Dots */}
                    <div className="mt-4 flex items-center gap-2">
                      {heroSpotlights.map((item, idx) => (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => setHeroIndex(idx)}
                          aria-label={`Tampilkan sorotan BKK ${idx + 1}`}
                          className={`h-2 rounded-full transition-all duration-300 ${
                            idx === heroIndex
                              ? "w-6 bg-white"
                              : "w-2 bg-white/45 hover:bg-white/75"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Bottom Right: Metadata & Action Button */}
                  <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-[11px] font-bold text-white ring-1 ring-white/40 backdrop-blur-md">
                        BKK
                      </div>
                      <span className="text-xs font-medium text-white sm:text-sm">
                        {activeSpotlight.metaTitle}
                      </span>
                    </div>
                    <p className="text-xs text-white/80">
                      {activeSpotlight.metaSub}
                    </p>
                    {activeSpotlight.jobId ? (
                      <button
                        type="button"
                        onClick={() => {
                          const found = JOB_VACANCIES.find(
                            (j) => j.id === activeSpotlight.jobId,
                          );
                          if (found) handleOpenJob(found);
                        }}
                        className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#0b2340] shadow-sm transition hover:bg-slate-100"
                      >
                        Lihat &amp; Lamar
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        >
                          <path d="M5 12h14" />
                          <path d="m12 5 7 7-7 7" />
                        </svg>
                      </button>
                    ) : (
                      <a
                        href="#lowongan"
                        className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#0b2340] shadow-sm transition hover:bg-slate-100"
                      >
                        Lihat Lowongan
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        >
                          <path d="M5 12h14" />
                          <path d="m12 5 7 7-7 7" />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN VACANCIES BOARD */}
      <main id="lowongan" className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
        {/* Friendly Intro & Filter Bar */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0b2340] sm:text-3xl">
              Lowongan Tersedia{" "}
              <span className="ml-1 inline-flex items-center rounded-full bg-sky-50 px-3 py-0.5 text-sm font-semibold text-[#007cc3]">
                {filteredJobs.length} posisi
              </span>
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Pilih posisi yang sesuai dengan jurusanmu dan daftar langsung
              melalui BKK tanpa dipungut biaya.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <a
              href="#cek-lamaran"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#007cc3]/30 bg-sky-50 px-4 py-2 text-xs font-semibold text-[#007cc3] transition hover:bg-[#007cc3] hover:text-white"
            >
              Cek Status Lamaran Alumni &darr;
            </a>

            {(selectedMajor !== "Semua" ||
              selectedType !== "Semua" ||
              selectedCity !== "Semua Lokasi" ||
              searchQuery.trim() !== "") && (
              <button
                type="button"
                onClick={() => {
                  setSelectedMajor("Semua");
                  setSelectedType("Semua");
                  setSelectedCity("Semua Lokasi");
                  setSearchQuery("");
                }}
                className="rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-[#007cc3] transition hover:bg-sky-50"
              >
                Tampilkan Semua
              </button>
            )}
          </div>
        </div>

        {/* Soft Pill Filter Toolbar */}
        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:p-4">
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
            {/* Rounded Jurusan Pill Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {MAJOR_FILTERS.map((major) => {
                const isActive = selectedMajor === major;
                return (
                  <button
                    key={major}
                    type="button"
                    onClick={() => setSelectedMajor(major)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-[13px] ${
                      isActive
                        ? "bg-[#007cc3] text-white shadow-sm"
                        : "bg-white text-slate-600 ring-1 ring-slate-200/80 hover:text-[#0b2340]"
                    }`}
                  >
                    <span>{major === "Semua" ? "Semua Jurusan" : major}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {majorCounts[major]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search + Type & City Filters */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-56">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari posisi, mitra..."
                  aria-label="Cari lowongan kerja"
                  className="w-full rounded-full border border-slate-200 bg-white py-2 pr-4 pl-9 text-xs text-[#0b2340] placeholder:text-slate-400 focus:border-[#007cc3] focus:outline-none"
                />
              </div>

              <div className="flex items-center rounded-full bg-white p-1 ring-1 ring-slate-200/80">
                {TYPE_FILTERS.map((type) => {
                  const isActive = selectedType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                        isActive
                          ? "bg-sky-50 text-[#007cc3]"
                          : "text-slate-500 hover:text-[#0b2340]"
                      }`}
                    >
                      {type === "Semua" ? "Semua Tipe" : type}
                    </button>
                  );
                })}
              </div>

              <EditorialSelect
                label="Wilayah"
                value={selectedCity}
                onChange={(next) =>
                  setSelectedCity(next as (typeof CITY_FILTERS)[number])
                }
                options={CITY_FILTERS.map((city) => ({
                  value: city,
                  label: city,
                }))}
              />
            </div>
          </div>
        </div>

        {/* Friendly 2-Column Job Cards Grid */}
        {filteredJobs.length === 0 ? (
          <div className="mt-8 rounded-[24px] border border-dashed border-slate-300 bg-slate-50/60 px-6 py-16 text-center">
            <p className="text-base font-semibold text-[#0b2340]">
              Belum ada lowongan yang sesuai dengan pilihanmu.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Coba ganti kata kunci atau tampilkan semua jurusan dulu.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedMajor("Semua");
                setSelectedType("Semua");
                setSelectedCity("Semua Lokasi");
                setSearchQuery("");
              }}
              className="mt-4 rounded-full bg-[#007cc3] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0069a6]"
            >
              Tampilkan Semua Lowongan
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredJobs.map((job) => (
              <article
                key={job.id}
                onClick={() => handleOpenJob(job)}
                className="group flex cursor-pointer flex-col justify-between rounded-[24px] border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_rgba(15,23,42,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-[#007cc3]/40 hover:shadow-[0_18px_38px_rgba(0,124,195,0.10)]"
              >
                <div>
                  {/* Card Top Row: Company Logo + Friendly Status Badges */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-slate-50/80 px-2.5">
                        <img
                          src={job.logo}
                          alt={job.company}
                          loading="lazy"
                          decoding="async"
                          className="h-6 w-auto max-w-full object-contain"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#0b2340]">
                          {job.company}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-slate-500">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            className="h-3 w-3 text-[#007cc3]"
                            aria-hidden="true"
                          >
                            <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z" />
                            <circle cx="12" cy="11" r="2" />
                          </svg>
                          {job.location}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {job.urgent && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                          Prioritas
                        </span>
                      )}
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          job.type === "Full-Time"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-sky-50 text-[#007cc3]"
                        }`}
                      >
                        {job.type}
                      </span>
                    </div>
                  </div>

                  {/* Role Headline & Warm Description */}
                  <h3 className="mt-4 text-lg font-bold leading-snug text-[#0b2340] transition-colors group-hover:text-[#007cc3] sm:text-xl">
                    {job.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                    {job.summary}
                  </p>

                  {/* Friendly Pastel Major & Skill Chips */}
                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                        job.major === "PPLG"
                          ? "bg-sky-50 text-[#007cc3]"
                          : "bg-orange-50 text-orange-700"
                      }`}
                    >
                      {job.major}
                    </span>
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-slate-100/80 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Friendly Bottom Bar with Readable Meta Pills & Inviting CTA */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#0b2340]">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className="h-3.5 w-3.5 text-emerald-600"
                        aria-hidden="true"
                      >
                        <rect width="20" height="14" x="2" y="5" rx="2" />
                        <path d="M2 10h20" />
                      </svg>
                      {job.salaryRange}
                    </p>
                    <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className="h-3 w-3"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" />
                      </svg>
                      Tutup {job.deadline} &bull; {job.quota}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/bursa-kerja/${job.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-[#007cc3] hover:text-[#007cc3]"
                    >
                      Halaman Detail &#8599;
                    </Link>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-4 py-2 text-xs font-semibold text-[#007cc3] transition-colors group-hover:bg-[#007cc3] group-hover:text-white">
                      Lamar Cepat
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14" />
                        <path d="m12 5 7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Cek Status Lamaran Alumni Panel */}
        <section
          id="cek-lamaran"
          className="mt-14 scroll-mt-28 rounded-[28px] border border-sky-200/80 bg-gradient-to-br from-[#f5faff] to-white p-6 shadow-[0_12px_34px_rgba(11,35,64,0.05)] sm:p-9"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <span className="inline-flex rounded-full bg-[#007cc3]/10 px-3.5 py-1 text-xs font-bold text-[#007cc3]">
                Lacak Mandiri Kandidat
              </span>
              <h2 className="font-display mt-3 text-2xl font-bold tracking-tight text-[#0b2340] sm:text-3xl">
                Cek Status Lamaran Alumni
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Sudah mendaftar melalui BKK SMK Marhas? Masukkan{" "}
                <span className="font-semibold text-[#0b2340]">
                  Kode Lamaran
                </span>{" "}
                dan nomor WhatsApp yang didaftarkan untuk memantau tahapan
                seleksi dan catatan terbaru dari Tim BKK.
              </p>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleTrackSubmit}
                className="grid grid-cols-1 gap-3 sm:grid-cols-12"
              >
                <input
                  type="text"
                  required
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value.toUpperCase())}
                  placeholder="Kode Lamaran (misal: MRH-BKK-270101)"
                  className="sm:col-span-5 rounded-xl border border-slate-200 bg-white px-4 py-3 font-mono text-xs font-semibold text-[#0b2340] placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-[#007cc3] focus:outline-none sm:text-sm"
                />
                <input
                  type="tel"
                  required
                  value={trackWa}
                  onChange={(e) => setTrackWa(e.target.value)}
                  placeholder="Nomor WhatsApp Terdaftar"
                  className="sm:col-span-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-[#0b2340] placeholder:text-slate-400 focus:border-[#007cc3] focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={trackLoading}
                  className="sm:col-span-3 cursor-pointer rounded-xl bg-[#007cc3] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#00649e] disabled:opacity-60 sm:text-sm"
                >
                  {trackLoading ? "Memeriksa..." : "Cek Status"}
                </button>
              </form>

              {trackError && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                  {trackError}
                </div>
              )}

              {trackedResult && (
                <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#007cc3]">
                        {trackedResult.trackingCode}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#0b2340]">
                        {trackedResult.applicantName}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {trackedResult.job.title} -{" "}
                        <span className="font-semibold text-[#0b2340]">
                          {trackedResult.job.companyName}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {trackedResult.hasCv && (
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                          CV PDF Terlampir
                        </span>
                      )}
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          trackedResult.status === "ACCEPTED"
                            ? "bg-emerald-600 text-white"
                            : trackedResult.status === "REJECTED"
                              ? "bg-rose-600 text-white"
                              : trackedResult.status === "INTERVIEW"
                                ? "bg-amber-500 text-white"
                                : "bg-[#007cc3] text-white"
                        }`}
                      >
                        {trackedResult.status === "NEW"
                          ? "Lamaran Masuk"
                          : trackedResult.status === "REVIEWING"
                            ? "Verifikasi Berkas"
                            : trackedResult.status === "INTERVIEW"
                              ? "Tahap Wawancara / Tes"
                              : trackedResult.status === "ACCEPTED"
                                ? "Lolos Seleksi"
                                : "Belum Lolos"}
                      </span>
                    </div>
                  </div>

                  {/* 4-Stage Visual Stepper */}
                  {(() => {
                    const stepIndex =
                      trackedResult.status === "NEW"
                        ? 0
                        : trackedResult.status === "REVIEWING"
                          ? 1
                          : trackedResult.status === "INTERVIEW"
                            ? 2
                            : 3;
                    return (
                      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {STATUS_STEPS.map((st, idx) => {
                          const done = idx <= stepIndex;
                          const isRejectedFinal =
                            idx === 3 && trackedResult.status === "REJECTED";
                          return (
                            <div
                              key={st.key}
                              className={`rounded-xl border px-3 py-2.5 text-center text-[11px] font-semibold ${
                                isRejectedFinal
                                  ? "border-rose-200 bg-rose-50 text-rose-700"
                                  : done
                                    ? "border-sky-200 bg-sky-50 text-[#007cc3]"
                                    : "border-slate-100 bg-slate-50 text-slate-400"
                              }`}
                            >
                              <span className="block text-[10px] opacity-75">
                                Tahap {idx + 1}
                              </span>
                              <span>
                                {idx === 3 && trackedResult.status === "ACCEPTED"
                                  ? "Lolos Seleksi"
                                  : isRejectedFinal
                                    ? "Belum Lolos"
                                    : st.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}

                  {trackedResult.adminNotes && (
                    <div className="mt-4 rounded-xl border border-sky-100 bg-[#f6faff] px-4 py-3 text-xs text-slate-700">
                      <span className="font-bold text-[#0b2340]">
                        Catatan Tim BKK:{" "}
                      </span>
                      {trackedResult.adminNotes}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Friendly Alur & Mitra Rekrutmen */}
        <section className="mt-16 rounded-[28px] border border-slate-200/80 bg-slate-50/70 p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200/70 pb-6 md:flex-row md:items-end">
            <div>
              <span className="inline-flex rounded-full bg-sky-50 px-3.5 py-1 text-xs font-semibold text-[#007cc3] ring-1 ring-sky-200/70">
                Panduan Singkat BKK
              </span>
              <h2 className="font-display mt-3 text-2xl font-bold tracking-tight text-[#0b2340] sm:text-3xl">
                3 Langkah Mudah Menuju Dunia Kerja
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-slate-500">
                Bingung mulai dari mana? Tim BKK SMK Marhas siap menemanimu dari
                persiapan berkas hingga lolos seleksi perusahaan.
              </p>
            </div>
            <Link
              href="/kontak"
              className="inline-flex shrink-0 items-center justify-center rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#007cc3] shadow-sm ring-1 ring-slate-200 transition hover:bg-[#007cc3] hover:text-white sm:text-sm"
            >
              Tanya Tim BKK / Kerja Sama &rarr;
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {PLACEMENT_STEPS.map((item, idx) => (
              <div
                key={item.step}
                className="flex flex-col justify-between rounded-[22px] border border-slate-200/70 bg-white p-6 shadow-[0_6px_22px_rgba(15,23,42,0.03)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${item.tone}`}
                    >
                      {item.step}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-[#007cc3]">
                      {idx === 0 && (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.9}
                          className="h-4 w-4"
                          aria-hidden="true"
                        >
                          <path d="M9 11l3 3L22 4" />
                          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                        </svg>
                      )}
                      {idx === 1 && (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.9}
                          className="h-4 w-4"
                          aria-hidden="true"
                        >
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                      )}
                      {idx === 2 && (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.9}
                          className="h-4 w-4"
                          aria-hidden="true"
                        >
                          <rect width="20" height="14" x="2" y="7" rx="2" />
                          <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                        </svg>
                      )}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-[#0b2340]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Partner Wall */}
          <div className="mt-10 border-t border-slate-200/70 pt-8">
            <p className="text-center text-xs font-semibold text-slate-500">
              Mitra Perusahaan &amp; Industri yang Aktif Merekrut Lulusan SMK
              Marhas
            </p>
            <div className="mt-5 grid grid-cols-2 items-center gap-3 sm:grid-cols-5 lg:grid-cols-10">
              {PARTNER_LOGOS.map((partner) => (
                <div
                  key={partner.name}
                  className="flex h-12 items-center justify-center rounded-2xl border border-slate-200/70 bg-white px-3 shadow-xs transition hover:border-sky-200 hover:shadow-sm"
                >
                  <img
                    src={partner.src}
                    alt={partner.name}
                    loading="lazy"
                    decoding="async"
                    className="h-5 w-auto max-w-full object-contain opacity-85 transition hover:opacity-100"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Job Detail & Quick Registration Modal */}
      {activeJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeJob.title}
          onClick={() => setActiveJob(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061528]/70 p-4 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[24px] bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setActiveJob(null)}
              aria-label="Tutup detail lowongan"
              className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-4 w-4"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>

            <div className="flex flex-wrap items-center gap-3 pr-10">
              <div className="flex h-11 w-24 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 px-2.5">
                <img
                  src={activeJob.logo}
                  alt={activeJob.company}
                  className="h-6 w-auto max-w-full object-contain"
                />
              </div>
              <span className="rounded-full bg-[#0b2340] px-3 py-1 text-xs font-semibold text-white">
                {activeJob.major}
              </span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                {activeJob.type}
              </span>
            </div>

            <h2 className="font-display mt-4 text-2xl font-bold text-[#0b2340]">
              {activeJob.title}
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#007cc3]">
              {activeJob.company}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs sm:grid-cols-3">
              <div>
                <p className="text-slate-400">Lokasi Penempatan</p>
                <p className="mt-0.5 font-semibold text-[#0b2340]">
                  {activeJob.location}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Kompensasi</p>
                <p className="mt-0.5 font-semibold text-[#0b2340]">
                  {activeJob.salaryRange}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Batas Pendaftaran</p>
                <p className="mt-0.5 font-semibold text-[#0b2340]">
                  {activeJob.deadline} ({activeJob.quota})
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                  Kualifikasi Kandidat
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {activeJob.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#007cc3]" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                  Kelengkapan Berkas
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {activeJob.documents.map((doc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0b2340]" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0b2340]">
                  Daftar Seleksi via BKK SMK Marhas
                </h3>
                <Link
                  href={`/bursa-kerja/${activeJob.id}`}
                  className="text-xs font-bold text-[#007cc3] hover:underline"
                >
                  Buka Halaman Lowongan Penuh &#8599;
                </Link>
              </div>

              <BkkApplyForm
                key={activeJob.id}
                jobSlugOrId={activeJob.id}
                defaultMajor={activeJob.major}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
