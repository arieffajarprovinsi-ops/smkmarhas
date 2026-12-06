export interface ExtracurricularRecord {
  id?: string;
  slug: string;
  title: string;
  category: string;
  schedule: string;
  coachName?: string | null;
  achievementsNote?: string | null;
  description: string;
  imageUrl: string;
  objectives?: string[];
  activities?: string[];
  gallery_images?: string[];
}

export const EKSKUL_FALLBACK_RECORDS: ExtracurricularRecord[] = [
  {
    slug: "pramuka-smk-marhas",
    title: "Pramuka SMK Marhas",
    category: "Kepanduan & Karakter",
    schedule: "Setiap Jumat",
    coachName: "Ahmad Fauzi, S.Pd., M.Pd.",
    achievementsNote: "Kontingen Aktif Kwarran Margahayu & Perkemahan Penegak",
    description:
      "Membangun jiwa kepemimpinan, kedisiplinan, kerja sama tim, dan kemandirian siswa di alam terbuka.",
    imageUrl: "/images/ekskul/pramuka.webp",
    objectives: [
      "Menumbuhkan jiwa kepemimpinan, tanggung jawab, dan disiplin tinggi",
      "Melatih keterampilan kepramukaan, pertolongan pertama, dan navigasi alam",
      "Memperkuat solidaritas tim melalui perkemahan dan pelantikan Penegak Bantara",
    ],
    activities: [
      "Latihan rutin pionering, semaphore, sandi, dan survival dasar",
      "Perkemahan Pelantikan Penegak Bantara & Laksana tahunan",
      "Aksi bakti sosial, penghijauan, dan tim tanggap kegiatan sekolah",
    ],
    gallery_images: ["/images/ekskul/pramuka.webp"],
  },
  {
    slug: "paskibra-satria-marhas",
    title: "Paskibra Satria Marhas",
    category: "Baris-Berbaris",
    schedule: "Setiap Senin & Kamis",
    coachName: "Tim Pembina Kesiswaan",
    achievementsNote: "Juara Umum 1 LKBB Pelajar Bandung Raya 2026",
    description:
      "Pembinaan baris-berbaris, formasi pengibaran bendera, dan kesiapan kompetisi PBB antar sekolah.",
    imageUrl: "/images/ekskul/paskibra.webp",
    objectives: [
      "Membentuk postur disiplin, konsentrasi, dan kekompakan pasukan",
      "Menyiapkan petugas upacara resmi sekolah dan tingkat kecamatan/kabupaten",
      "Berprestasi dalam Lomba Ketangkasan Baris-Berbaris (LKBB)",
    ],
    activities: [
      "Latihan PBB dasar, variasi formasi, dan tata upacara bendera",
      "Pembinaan fisik terukur dan penguatan mental kepemimpinan",
      "Seleksi perwakilan Paskibraka tingkat Kabupaten Bandung",
    ],
    gallery_images: ["/images/ekskul/paskibra.webp"],
  },
  {
    slug: "marhas-coding-game-dev-club",
    title: "Marhas Coding & Game Dev Club",
    category: "Teknologi & Sains",
    schedule: "Setiap Selasa & Kamis",
    coachName: "Rizki Ramadhan, S.Kom.",
    achievementsNote: "Juara 1 LKS Web Technologies Provinsi Jawa Barat 2026",
    description:
      "Wadah siswa mengasah pemrograman web, UI/UX, pengembangan gim, serta persiapan Lomba Kompetensi Siswa (LKS).",
    imageUrl: "/images/fasilitas-coding.webp",
    objectives: [
      "Melatih logika pemecahan masalah dan arsitektur perangkat lunak modern",
      "Membangun portofolio aplikasi nyata sejak kelas X",
      "Mempersiapkan delegasi LKS Web Technologies & Hackathon pelajar",
    ],
    activities: [
      "Sesi live coding React, Next.js, TypeScript & REST API",
      "Bedah desain UI/UX di Figma dan code review tim",
      "Mini hackathon bulanan & pameran karya di Innovation Expo",
    ],
    gallery_images: [
      "/images/fasilitas-coding.webp",
      "/images/pplg-hero-bg.webp",
      "/images/bg-pplg.webp",
    ],
  },
  {
    slug: "otomotif-safety-riding",
    title: "Otomotif & Safety Riding",
    category: "Teknik & Otomotif",
    schedule: "Setiap Rabu",
    coachName: "Hendra Wijaya, S.T.",
    achievementsNote: "Juara 1 Skill Contest Otomotif Kab. Bandung",
    description:
      "Pelatihan modifikasi ringan, penyetelan mesin kendaraan, dan edukasi berkendara aman bersama mitra otomotif.",
    imageUrl: "/images/tmo-hero-bg.webp",
    objectives: [
      "Memperdalam keterampilan diagnostik kelistrikan & injeksi kendaraan",
      "Menanamkan budaya berkendara aman (safety riding) di kalangan pelajar",
      "Menyiapkan peserta kontes mekanik & skill contest otomotif",
    ],
    activities: [
      "Praktik tune-up & troubleshooting sensor EFI/PGM-FI",
      "Pelatihan edukasi safety riding & pemeriksaan kelaikan unit",
      "Bakti sosial servis ringan kendaraan bagi warga sekitar",
    ],
    gallery_images: [
      "/images/tmo-hero-bg.webp",
      "/images/fasilitas-bubut.webp",
      "/images/bg-mesin.webp",
    ],
  },
  {
    slug: "futsal-olahraga-prestasi",
    title: "Futsal & Olahraga Prestasi",
    category: "Olahraga",
    schedule: "Setiap Selasa & Sabtu",
    coachName: "Pembina Olahraga Marhas",
    achievementsNote: "Juara 3 Futsal Pelajar SMK Jawa Barat",
    description:
      "Latihan fisik, strategi permainan tim, serta persiapan turnamen pelajar se-Bandung Raya dan Jawa Barat.",
    imageUrl: "/images/ekskul/futsal.webp",
    objectives: [
      "Meningkatkan stamina, kelincahan, dan penguasaan teknik dasar futsal",
      "Menanamkan nilai sportivitas dan komunikasi efektif di lapangan",
      "Mewakili SMK Marhas pada turnamen futsal pelajar Jawa Barat",
    ],
    activities: [
      "Latihan fisik, passing drill, set-piece, dan strategi rotasi",
      "Pertandingan uji coba rutin (sparring) antar sekolah Bandung Raya",
      "Keikutsertaan kompetisi resmi pelajar tingkat provinsi",
    ],
    gallery_images: ["/images/ekskul/futsal.webp"],
  },
  {
    slug: "rohis-seni-hadroh",
    title: "Rohis & Seni Hadroh",
    category: "Keagamaan & Seni",
    schedule: "Setiap Jumat",
    coachName: "Pembina Kerohanian Islam",
    achievementsNote: "Penggerak Program Karakter Religius & PHBI Sekolah",
    description:
      "Penguatan karakter religius siswa melalui kajian rutin, tadarus pagi, dan seni musik Islami.",
    imageUrl: "/images/ekskul/rohis.webp",
    objectives: [
      "Memperkokoh keimanan, ketakwaan, dan pembiasaan ibadah siswa",
      "Melatih keterampilan public speaking dakwah dan tata kelola kegiatan keagamaan",
      "Mengembangkan harmonisasi vokal dan tabuhan seni Hadroh",
    ],
    activities: [
      "Kajian keislaman remaja, tahsin Al-Qur'an, dan tadarus rutin",
      "Latihan seni musik Hadroh & marawis untuk agenda sekolah",
      "Kepanitiaan Peringatan Hari Besar Islam (PHBI) & Pesantren Kilat",
    ],
    gallery_images: ["/images/ekskul/rohis.webp"],
  },
  {
    slug: "pmr-wira-marhas",
    title: "PMR Wira SMK Marhas",
    category: "Kemanusiaan & Kesehatan",
    schedule: "Setiap Rabu · 15.00 - 17.00 WIB",
    coachName: "Tim Pembina UKS & PMR",
    achievementsNote: "Tim Siaga Medis Utama Kegiatan Sekolah & PMI",
    description:
      "Palang Merah Remaja tingkat Wira yang membekali siswa kecakapan pertolongan pertama dan kepedulian sosial.",
    imageUrl: "/images/ekskul/pmr.webp",
    objectives: [
      "Melatih kecepatan dan ketepatan tindakan Pertolongan Pertama (P3K)",
      "Mendorong gaya hidup bersih dan sehat di lingkungan kampus",
      "Menumbuhkan rasa empati dan kesiapsiagaan relawan muda",
    ],
    activities: [
      "Simulasi penanganan cedera ringan, tandu darurat, dan perawatan UKS",
      "Bertugas sebagai tim medis pada upacara, lomba, dan expo sekolah",
      "Edukasi kesehatan remaja dan aksi donor darah bersama PMI",
    ],
    gallery_images: ["/images/ekskul/pmr.webp"],
  },
  {
    slug: "jurnalistik-desain-kreatif",
    title: "Marhas Media & Jurnalistik",
    category: "Kreatif & Media",
    schedule: "Setiap Kamis · 15.00 - 17.00 WIB",
    coachName: "Nadia Putri, M.Kom.",
    achievementsNote: "Tim Dokumentasi Resmi Marhas Innovation Expo & SPMB",
    description:
      "Klub dokumentasi fotografi, videografi, desain grafis, dan penulisan berita kreatif kegiatan siswa SMK Marhas.",
    imageUrl: "/images/ekskul/jurnalistik.webp",
    objectives: [
      "Mengasah teknik fotografi, videografi, dan penyuntingan konten digital",
      "Melatih etika jurnalistik dan penulisan artikel yang informatif",
      "Mendokumentasikan seluruh momen penting sekolah secara profesional",
    ],
    activities: [
      "Workshop komposisi kamera, color grading, dan desain poster",
      "Peliputan langsung acara sekolah, lomba LKS, dan Campus Hiring BKK",
      "Produksi konten visual edukatif untuk media sosial sekolah",
    ],
    gallery_images: ["/images/ekskul/jurnalistik.webp"],
  },
];

export const FALLBACK_IMAGE_BY_SLUG: Record<string, string> = Object.fromEntries(
  EKSKUL_FALLBACK_RECORDS.map((item) => [item.slug, item.imageUrl]),
);

export function resolveEkskulImage(slug?: string | null, imageUrl?: string | null): string {
  const fallbackImg = slug ? FALLBACK_IMAGE_BY_SLUG[slug] : undefined;
  const isGeneric =
    !imageUrl ||
    imageUrl.includes("fasilitas-kampus") ||
    imageUrl.includes("hero-marhas-bg");
  if (isGeneric && fallbackImg) {
    return fallbackImg;
  }
  return imageUrl || fallbackImg || "/images/fasilitas-kampus.webp";
}

export function slugifyEkskul(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
