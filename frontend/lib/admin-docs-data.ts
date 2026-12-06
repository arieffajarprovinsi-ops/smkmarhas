export type DocTabId = "guide" | "api" | "tech";

export interface DocCalloutBlock {
  tone: "info" | "tip";
  text: string;
}

export interface DocTableBlock {
  headers: string[];
  rows: string[][];
}

export interface DocEndpointRow {
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  path: string;
  auth: string;
  description: string;
}

export interface DocCodeBlock {
  label: string;
  language: string;
  code: string;
}

export interface DocSection {
  id: string;
  title: string;
  paragraphs?: string[];
  table?: DocTableBlock;
  endpoints?: DocEndpointRow[];
  callouts?: DocCalloutBlock[];
  codeBlocks?: DocCodeBlock[];
  steps?: string[];
}

export interface DocPageItem {
  id: string;
  tab: DocTabId;
  group: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  iconName:
    | "compass"
    | "shield"
    | "newspaper"
    | "megaphone"
    | "users"
    | "harddrive"
    | "briefcase"
    | "settings"
    | "code"
    | "lock"
    | "globe"
    | "server"
    | "database"
    | "wrench";
  intro: string;
  sections: DocSection[];
}

export const DOC_TABS: Array<{
  id: DocTabId;
  label: string;
  description: string;
}> = [
  {
    id: "guide",
    label: "Panduan Pengguna",
    description: "SOP operasional untuk Humas, BKK, SPMB, & Super Admin",
  },
  {
    id: "api",
    label: "API Reference",
    description: "Spesifikasi lengkap REST API (/api/v1), Auth JWT, & Error Code",
  },
  {
    id: "tech",
    label: "Panduan Teknisi",
    description: "Arsitektur database, deployment Railway, Volume media, & debug",
  },
];

export const DOC_PAGES: DocPageItem[] = [
  // ======================== TAB 1: PANDUAN PENGGUNA ========================
  {
    id: "quickstart-portal",
    tab: "guide",
    group: "Overview",
    eyebrow: "Overview",
    title: "Panduan Cepat Portal",
    subtitle: "Ringkasan cara kerja portal website & workspace admin SMK Marhas",
    iconName: "compass",
    intro:
      "Portal SMK Marhas memisahkan website publik (siswa, orang tua, industri) dari ruang kerja redaksi (/admin). Setiap perubahan yang disimpan di admin otomatis tersinkronisasi ke halaman publik setelah validasi keamanan.",
    sections: [
      {
        id: "ringkasan-peran",
        title: "Matriks Peran & Tanggung Jawab",
        paragraphs: [
          "Akun operator dibagi ke dalam 4 peran resmi agar Humas, Tim BKK, Panitia SPMB, dan Administrator IT bekerja aman tanpa saling menimpa data sensitif.",
        ],
        table: {
          headers: ["Peran (Role)", "Fokus Tugas", "Modul yang Dapat Diakses"],
          rows: [
            [
              "SUPER_ADMIN",
              "Administrator utama sistem & manajemen akun",
              "Seluruh modul CMS, Pengaturan Sekolah, Operator, Audit Log, & Pustaka Media",
            ],
            [
              "HUMAS_EDITOR",
              "Tim Humas & Redaksi dokumentasi sekolah",
              "Berita, Pengumuman, Prestasi, Jurusan & Karya, Guru/Staf, Sarana, Galeri, & Pustaka Media",
            ],
            [
              "BKK_OFFICER",
              "Tim Bursa Kerja Khusus & Hubungan Industri",
              "Lowongan BKK, Verifikasi Status Pelamar, Mitra Industri, Pengumuman, & Upload Media",
            ],
            [
              "SPMB_PANITIA",
              "Panitia Penerimaan Murid Baru",
              "Pengumuman SPMB, FAQ SPMB, Kotak Masuk Publik, Pengaturan Portal SPMB",
            ],
          ],
        },
        callouts: [
          {
            tone: "info",
            text: "Gunakan Pustaka Media (/admin/pustaka) untuk menyimpan gambar atau PDF resmi agar tautannya dapat dipakai ulang di Berita, Pengumuman, maupun Profil Sekolah tanpa perlu mengunggah ulang.",
          },
          {
            tone: "tip",
            text: "Selalu periksa dialog konfirmasi sebelum menekan tombol final seperti ACCEPTED/REJECTED pada pelamar BKK atau menghapus data karena perubahan langsung tercatat di Audit Log.",
          },
        ],
      },
      {
        id: "alur-kerja-harian",
        title: "Alur Kerja Harian Operator",
        steps: [
          "Masuk melalui /admin/login memakai email sekolah dan kata sandi akun Anda.",
          "Pantau kartu Statistik Kesiapan Modul Sekolah dan antrean pada halaman Ringkasan (/admin).",
          "Buka modul sesuai divisi (Berita, Pengumuman, BKK, atau Kotak Masuk) melalui sidebar atau tekan Ctrl+K / Cmd+K.",
          "Unggah atau pilih media beresolusi baik; server otomatis mengoptimasi foto menjadi format WebP ringan.",
          "Jika melihat pesan error berwarna merah, catat kode Request ID (misal ERR-5214A5FC) untuk dilaporkan ke Teknisi Marhas.",
        ],
      },
    ],
  },
  {
    id: "panduan-humas",
    tab: "guide",
    group: "Humas & Redaksi",
    eyebrow: "Humas & Redaksi",
    title: "Berita, Prestasi & Pengumuman",
    subtitle: "Standar publikasi konten resmi sekolah dan pengelolaan gambar",
    iconName: "newspaper",
    intro:
      "Divisi Humas mengelola citra dan informasi publik sekolah melalui modul Berita Sekolah (/admin/berita), Prestasi Siswa (/admin/prestasi), dan Pengumuman (/admin/pengumuman).",
    sections: [
      {
        id: "berita-pengumuman",
        title: "Menulis Berita & Edaran Resmi",
        paragraphs: [
          "Gunakan judul yang informatif dan unggah gambar utama berorientasi lanskap (16:9). Pengumuman sekarang mendukung gambar ilustrasi sampul serta lampiran PDF surat edaran resmi.",
        ],
        table: {
          headers: ["Status Publikasi", "Perilaku di Website Publik", "Kapan Digunakan"],
          rows: [
            ["PUBLISHED", "Tampil aktif di beranda, daftar publik, dan sitemap.xml", "Konten sudah diverifikasi dan siap dibaca publik"],
            ["DRAFT", "Hanya terlihat oleh operator di panel admin", "Konsep berita/edaran yang masih menunggu persetujuan"],
            ["ARCHIVED", "Disembunyikan dari halaman utama tanpa menghapus histori", "Informasi agenda atau edaran masa lalu yang telah selesai"],
          ],
        },
        callouts: [
          {
            tone: "tip",
            text: "Centang 'Utama / Pin di Beranda' maksimal pada 2-3 berita atau pengumuman terpenting agar tampilan halaman depan tetap fokus.",
          },
        ],
      },
      {
        id: "guru-struktur",
        title: "Profil Guru, Staf & Kata Motivasi",
        paragraphs: [
          "Data guru pada menu Profil & Sarana (/admin/profil-sekolah) tersambung langsung ke halaman /guru-staf dan halaman detail /guru-staf/[slug] serta bagan struktur organisasi manajemen.",
        ],
        steps: [
          "Pilih Tingkatan Struktur (Tingkat 1 Pimpinan hingga Tingkat 4 Guru/Staf) menggunakan Combobox.",
          "Tentukan Atasan Langsung agar garis hierarki bagan organisasi otomatis tersambung rapi.",
          "Isi Riwayat Pendidikan, Bidang Keahlian, dan Deskripsi / Kata Motivasi agar tampil menarik ketika foto guru diklik pengunjung.",
        ],
      },
    ],
  },
  {
    id: "panduan-pustaka",
    tab: "guide",
    group: "Humas & Redaksi",
    eyebrow: "Aset Terpusat",
    title: "Pustaka Media (Drive)",
    subtitle: "Mengelola aset gambar WebP dan PDF sekolah secara terpusat",
    iconName: "harddrive",
    intro:
      "Halaman Pustaka Media (/admin/pustaka) berfungsi layaknya Google Drive internal sekolah. Seluruh aset gambar dan dokumen yang diunggah tersimpan terkelompok per folder dan siap dipakai ulang kapan saja.",
    sections: [
      {
        id: "upload-pakai-ulang",
        title: "Cara Unggah & Salin Tautan",
        steps: [
          "Pilih folder tujuan di sebelah tombol Unggah (misal: news, announcements, gallery, bkk, teachers).",
          "Seret dan lepas banyak file sekaligus ke area unggah atau klik Pilih Berkas.",
          "Gunakan filter Semua Berkas / Gambar / Dokumen PDF atau kolom pencarian untuk menemukan aset lama.",
          "Klik tombol Salin URL pada kartu aset atau pilih langsung dari modal pemilih gambar saat menyunting artikel.",
        ],
        callouts: [
          {
            tone: "info",
            text: "Demi keamanan, hanya gambar JPEG, PNG, WebP asli (maks. 5 MB) dan dokumen PDF valid (maks. 10 MB) yang diterima server.",
          },
        ],
      },
    ],
  },
  {
    id: "panduan-bkk-spmb",
    tab: "guide",
    group: "BKK, SPMB & Sistem",
    eyebrow: "Unit BKK & SPMB",
    title: "Bursa Kerja, Kotak Masuk & SPMB",
    subtitle: "Verifikasi pelamar alumni, balasan kontak, dan konfigurasi SPMB",
    iconName: "briefcase",
    intro:
      "Tim BKK dan Panitia SPMB memiliki alur verifikasi berlapis dengan modal konfirmasi agar setiap perubahan status penting aman dan tercatat.",
    sections: [
      {
        id: "verifikasi-pelamar",
        title: "Alur Verifikasi Status Pelamar BKK",
        paragraphs: [
          "Pelamar yang mendaftar melalui /bursa-kerja mendapat kode pelacakan MRH-BKK-XXXX. Perubahan status penting ke INTERVIEW, ACCEPTED, atau REJECTED selalu memunculkan dialog konfirmasi verifikasi terlebih dahulu.",
        ],
        table: {
          headers: ["Status", "Arti untuk Alumni", "Konfirmasi Wajib"],
          rows: [
            ["NEW", "Lamaran baru masuk menunggu review BKK", "Tidak"],
            ["REVIEWING", "Berkas & CV PDF sedang diperiksa tim BKK", "Tidak"],
            ["INTERVIEW", "Kandidat dipanggil tahap tes atau wawancara", "Ya (Verifikasi)"],
            ["ACCEPTED", "Kandidat dinyatakan lolos / diterima mitra industri", "Ya (Verifikasi)"],
            ["REJECTED", "Kandidat belum lolos seleksi pada posisi tersebut", "Ya (Verifikasi)"],
          ],
        },
        callouts: [
          {
            tone: "tip",
            text: "Gunakan tombol Catatan untuk menulis pesan jadwal wawancara atau pengumuman seleksi agar langsung terbaca oleh alumni di fitur Cek Status Lamaran.",
          },
        ],
      },
      {
        id: "keamanan-akun",
        title: "Pengaturan SPMB & Keamanan Sesi",
        paragraphs: [
          "Di menu Pengaturan (/admin/pengaturan), SPMB_PANITIA dan SUPER_ADMIN dapat memperbarui label gelombang pendaftaran dan link portal eksternal SPMB tanpa menyentuh kode.",
          "Setiap operator juga dapat memantau daftar perangkat yang sedang login di tab Sesi Perangkat dan mencabut sesi perangkat lain jika diperlukan.",
        ],
      },
    ],
  },

  // ======================== TAB 2: API REFERENCE ========================
  {
    id: "api-auth-overview",
    tab: "api",
    group: "Core & Auth",
    eyebrow: "API Reference",
    title: "Autentikasi, Cookie & Health",
    subtitle: "Skema JWT Bearer + Refresh Cookie httpOnly dan cek konektivitas MySQL",
    iconName: "lock",
    intro:
      "Seluruh endpoint Backend dilayani pada prefix /api/v1. Endpoint admin diproteksi secara default menggunakan JWT Bearer Access Token berumur pendek (20 menit) yang dipasangkan dengan Refresh Cookie marhas_rt berumur 7 hari.",
    sections: [
      {
        id: "endpoint-auth-health",
        title: "Endpoints Auth & Healthcheck",
        endpoints: [
          {
            method: "GET",
            path: "/api/v1/health",
            auth: "Publik",
            description: "Mengecek status aplikasi dan koneksi query SELECT 1 ke MySQL 8.0",
          },
          {
            method: "POST",
            path: "/api/v1/auth/login",
            auth: "Publik (8/mnt)",
            description: "Autentikasi operator, mengembalikan accessToken & menyetel cookie marhas_rt",
          },
          {
            method: "POST",
            path: "/api/v1/auth/refresh",
            auth: "Cookie / Body (20/mnt)",
            description: "Rotasi refresh token dan menerbitkan accessToken baru",
          },
          {
            method: "POST",
            path: "/api/v1/auth/logout",
            auth: "Publik",
            description: "Mencabut sesi di tabel admin_sessions dan menghapus cookie",
          },
          {
            method: "GET",
            path: "/api/v1/auth/me",
            auth: "Bearer JWT",
            description: "Mengambil profil operator yang sedang aktif",
          },
          {
            method: "PATCH",
            path: "/api/v1/auth/password",
            auth: "Bearer JWT",
            description: "Mengganti kata sandi (memerlukan currentPassword & newPassword)",
          },
          {
            method: "GET",
            path: "/api/v1/auth/sessions",
            auth: "Bearer JWT",
            description: "Menampilkan daftar sesi login aktif milik operator",
          },
          {
            method: "DELETE",
            path: "/api/v1/auth/sessions/:id",
            auth: "Bearer JWT",
            description: "Mencabut sesi login dari perangkat tertentu",
          },
        ],
        callouts: [
          {
            tone: "info",
            text: "Saat NODE_ENV=production (misal Railway HTTPS dengan domain frontend dan backend terpisah), cookie marhas_rt otomatis dikirim dengan SameSite=None; Secure; HttpOnly.",
          },
        ],
        codeBlocks: [
          {
            label: "Contoh Login Admin (cURL)",
            language: "bash",
            code: `curl -X POST http://localhost:4000/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -c cookies.txt \\
  -d '{"email":"admin@smkmarhas.sch.id","password":"PasswordAnda"}'`,
          },
        ],
      },
    ],
  },
  {
    id: "api-error-format",
    tab: "api",
    group: "Core & Auth",
    eyebrow: "API Reference",
    title: "Format Error & Kode Diagnostik",
    subtitle: "Struktur envelope error ganda untuk UI pengunjung dan teknisi backend",
    iconName: "code",
    intro:
      "Global filter AllExceptionsFilter menjamin setiap kegagalan API mengembalikan JSON terstandar dengan pembedaan pesan pengguna (userMessage) dan diagnosa teknis (errorCode, requestId, technicalMessage).",
    sections: [
      {
        id: "contoh-payload-error",
        title: "Struktur Payload Sukses vs Error",
        codeBlocks: [
          {
            label: "Contoh Error Validasi (HTTP 400)",
            language: "json",
            code: `{
  "success": false,
  "statusCode": 400,
  "errorCode": "VALIDATION_ERROR",
  "requestId": "ERR-5214A5FC",
  "message": "Nama depan minimal 2 karakter.",
  "userMessage": "Nama depan minimal 2 karakter.",
  "technicalMessage": "Validation failed (3 field error)",
  "errors": [
    "Nama depan minimal 2 karakter.",
    "Alamat email tidak valid."
  ],
  "path": "/api/v1/public/inquiries",
  "timestamp": "2026-12-06T09:30:00.000Z"
}`,
          },
        ],
      },
      {
        id: "daftar-kode-error",
        title: "Daftar Error Code Standar",
        table: {
          headers: ["errorCode", "HTTP", "Penyebab Umum"],
          rows: [
            ["VALIDATION_ERROR", "400", "Validasi class-validator gagal atau gambar korup saat upload"],
            ["FOREIGN_KEY_CONSTRAINT", "400", "ID relasi tidak ditemukan atau masih direferensikan (Prisma P2003)"],
            ["AUTH_UNAUTHORIZED", "401", "Token tidak ada, kedaluwarsa, atau kredensial salah"],
            ["AUTH_FORBIDDEN", "403", "Role user tidak memiliki izin ke endpoint terkait"],
            ["RESOURCE_NOT_FOUND", "404", "Route endpoint tidak terdaftar atau ID record tidak ada (P2025)"],
            ["UNIQUE_CONSTRAINT", "409", "Slug, email, atau kode unik sudah digunakan (Prisma P2002)"],
            ["PAYLOAD_TOO_LARGE", "413", "Ukuran berkas upload melewati batas MAX_IMAGE_SIZE_MB / MAX_DOC_SIZE_MB"],
            ["RATE_LIMIT_EXCEEDED", "429", "Melebihi batas request per menit dari ThrottlerGuard"],
          ],
        },
      },
    ],
  },
  {
    id: "api-public-endpoints",
    tab: "api",
    group: "Portal & Admin",
    eyebrow: "Public API",
    title: "Endpoint Publik Website",
    subtitle: "Seluruh endpoint baca & formulir publik yang ditandai @Public()",
    iconName: "globe",
    intro:
      "Endpoint di bawah grup /api/v1/public dapat diakses oleh server SSR Next.js maupun browser pengunjung tanpa Bearer token dan terlindungi cache memori serta rate limiter pada rute POST/pencarian.",
    sections: [
      {
        id: "daftar-public-api",
        title: "Daftar Route /api/v1/public",
        endpoints: [
          {
            method: "GET",
            path: "/api/v1/public/home",
            auth: "Publik",
            description: "Data beranda teragregasi (settings, statistik, highlight konten)",
          },
          {
            method: "GET",
            path: "/api/v1/public/settings",
            auth: "Publik",
            description: "Konfigurasi publik sekolah, kontak, & portal SPMB",
          },
          {
            method: "GET",
            path: "/api/v1/public/search?q=...",
            auth: "Publik (30/mnt)",
            description: "Pencarian global lintas berita, pengumuman, prestasi, BKK, & guru",
          },
          {
            method: "POST",
            path: "/api/v1/public/analytics/hit",
            auth: "Publik (45/mnt)",
            description: "Pencatatan hit statistik harian (page_views, news_reads, bkk_views, spmb_clicks)",
          },
          {
            method: "GET",
            path: "/api/v1/public/teachers & /teachers/:slug",
            auth: "Publik",
            description: "Daftar direktori guru/staf aktif serta detail biodata & motivasi per slug",
          },
          {
            method: "GET",
            path: "/api/v1/public/news & /news/:slug",
            auth: "Publik",
            description: "Daftar berita & detail artikel (+ counter views)",
          },
          {
            method: "GET",
            path: "/api/v1/public/announcements & /announcements/:slug",
            auth: "Publik",
            description: "Pengumuman resmi beserta gambar & lampiran PDF",
          },
          {
            method: "GET",
            path: "/api/v1/public/achievements & /achievements/:slug",
            auth: "Publik",
            description: "Prestasi siswa & karya kejuaraan",
          },
          {
            method: "GET",
            path: "/api/v1/public/programs & /programs/:slug",
            auth: "Publik",
            description: "Detail jurusan PPLG & Teknik Mesin beserta proyek siswa",
          },
          {
            method: "GET",
            path: "/api/v1/public/bkk-jobs & /bkk-jobs/:slug",
            auth: "Publik",
            description: "Lowongan BKK berstatus OPEN",
          },
          {
            method: "POST",
            path: "/api/v1/public/bkk-jobs/:slugOrId/apply",
            auth: "Publik (6/mnt)",
            description: "Pengiriman lamaran kandidat + lampiran cvFile PDF maks. 3 MB",
          },
          {
            method: "GET",
            path: "/api/v1/public/bkk-applications/track?code=&whatsapp=",
            auth: "Publik (15/mnt)",
            description: "Pelacakan status seleksi alumni memakai kode MRH-BKK",
          },
          {
            method: "POST",
            path: "/api/v1/public/inquiries",
            auth: "Publik (6/mnt)",
            description: "Pengiriman pesan formulir kontak sekolah",
          },
        ],
      },
    ],
  },
  {
    id: "api-admin-media",
    tab: "api",
    group: "Portal & Admin",
    eyebrow: "Admin & Media API",
    title: "Endpoint CMS Admin & Pustaka Media",
    subtitle: "Operasi terproteksi RBAC, statistik kesiapan modul, dan Drive upload",
    iconName: "server",
    intro:
      "Seluruh endpoint di bawah /api/v1/admin mewajibkan header Authorization: Bearer <accessToken> serta validasi role melalui @Roles(...) guard.",
    sections: [
      {
        id: "admin-core-media-endpoints",
        title: "Dashboard, Media Drive & Audit",
        endpoints: [
          {
            method: "GET",
            path: "/api/v1/admin/dashboard/stats",
            auth: "Semua Role Admin",
            description: "KPI real-time, moduleReadiness (4 segmen), dailyAnalytics 7 hari, log & lamaran terbaru",
          },
          {
            method: "GET",
            path: "/api/v1/admin/media/library?q=&folder=&type=&skip=&take=",
            auth: "Semua Role Admin",
            description: "Pustaka Media terpaginasi (Drive view) + ringkasan totalFiles, totalBytes, folders",
          },
          {
            method: "POST",
            path: "/api/v1/admin/media/upload",
            auth: "Semua Role Admin",
            description: "Upload multipart (file, folder); validasi magic bytes & optimasi WebP via sharp",
          },
          {
            method: "DELETE",
            path: "/api/v1/admin/media/:id",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "Menghapus file fisik dari storage Volume & record media_assets",
          },
          {
            method: "GET",
            path: "/api/v1/admin/audit-logs?limit=60",
            auth: "Semua Role Admin",
            description: "Mengambil riwayat aktivitas perubahan data oleh operator",
          },
          {
            method: "PUT",
            path: "/api/v1/admin/settings/:key",
            auth: "SUPER_ADMIN, SPMB_PANITIA",
            description: "Menyimpan konfigurasi sekolah (general_info, contact_info, spmb_config, hero_stats)",
          },
          {
            method: "GET",
            path: "/api/v1/admin/users",
            auth: "SUPER_ADMIN",
            description: "Manajemen daftar akun operator (bersama POST, PATCH /:id, DELETE /:id)",
          },
        ],
        codeBlocks: [
          {
            label: "Contoh Query Dashboard & Media Library",
            language: "bash",
            code: `curl -X GET "http://localhost:4000/api/v1/admin/media/library?type=image&take=24" \\
  -H "Authorization: Bearer <ACCESS_TOKEN>"`,
          },
        ],
      },
      {
        id: "admin-crud-modules",
        title: "Daftar Resource CRUD CMS",
        table: {
          headers: ["Resource Path (/api/v1/admin/...)", "Method Tersedia", "Role Diizinkan"],
          rows: [
            ["/announcements", "GET, POST, PATCH /:id, DELETE /:id", "Semua Role Admin"],
            ["/news", "GET, POST, PATCH /:id, DELETE /:id", "SUPER_ADMIN, HUMAS_EDITOR"],
            ["/achievements", "GET, POST, PATCH /:id, DELETE /:id", "SUPER_ADMIN, HUMAS_EDITOR"],
            ["/programs & /program-projects", "GET, POST, PATCH /:id, DELETE /:id", "SUPER_ADMIN, HUMAS_EDITOR"],
            ["/teachers", "GET, POST, PATCH /:id, DELETE /:id", "SUPER_ADMIN, HUMAS_EDITOR"],
            ["/facilities", "GET, POST, PATCH /:id, DELETE /:id", "SUPER_ADMIN, HUMAS_EDITOR"],
            ["/extracurriculars", "GET, POST, PATCH /:id, DELETE /:id", "SUPER_ADMIN, HUMAS_EDITOR"],
            ["/galleries & /testimonials", "GET, POST, PATCH /:id, DELETE /:id", "SUPER_ADMIN, HUMAS_EDITOR"],
            ["/bkk-jobs & /bkk-applications", "GET, POST, PATCH /:id, DELETE /:id", "SUPER_ADMIN, BKK_OFFICER"],
            ["/partners", "GET, POST, PATCH /:id, DELETE /:id", "SUPER_ADMIN, HUMAS_EDITOR, BKK_OFFICER"],
            ["/faqs & /inquiries", "GET, POST/PATCH /:id, DELETE /:id", "SUPER_ADMIN, HUMAS_EDITOR, SPMB_PANITIA"],
          ],
        },
      },
    ],
  },

  // ======================== TAB 3: PANDUAN TEKNISI ========================
  {
    id: "tech-railway-deploy",
    tab: "tech",
    group: "Teknisi & DevOps",
    eyebrow: "Infrastruktur Produksi",
    title: "Deploy 2 Service di Railway",
    subtitle: "Konfigurasi backend, frontend, MySQL, & Volume storage permanen",
    iconName: "wrench",
    intro:
      "Repositori monorepo ini dirancang agar Frontend dan Backend berjalan sebagai 2 service terpisah + 1 plugin MySQL dalam satu project Railway menggunakan backend/railway.json dan frontend/railway.json.",
    sections: [
      {
        id: "checklist-railway",
        title: "Checklist Wajib Sebelum Go-Live",
        steps: [
          "Tambahkan plugin Database -> MySQL pada project Railway.",
          "Buat Service 1 dengan Root Directory = backend. Pasang Railway Volume pada Mount Path /app/storage/uploads dan set UPLOAD_DIR=/app/storage/uploads.",
          "Generate Public Domain backend, set JWT_ACCESS_SECRET dan JWT_REFRESH_SECRET minimal 32 karakter acak berbeda, serta DATABASE_URL=${{MySQL.MYSQL_URL}}.",
          "Setelah service backend sehat (/api/v1/health = 200), jalankan sekali: npx prisma db seed via Railway CLI / shell.",
          "Buat Service 2 dengan Root Directory = frontend, isi NEXT_PUBLIC_API_URL, NEXT_PUBLIC_BACKEND_ORIGIN, dan NEXT_PUBLIC_SITE_URL, lalu tambahkan domain frontend ke CORS_ORIGINS backend.",
        ],
        callouts: [
          {
            tone: "info",
            text: "Start command backend (npm run start:railway) otomatis menjalankan prisma migrate deploy setiap kali container dinyalakan sehingga migrasi schema tetap sinkron.",
          },
          {
            tone: "tip",
            text: "Pastikan .env asli tidak pernah di-commit ke GitHub. Seluruh secret produksi dikelola langsung lewat tab Variables di dashboard Railway.",
          },
        ],
        codeBlocks: [
          {
            label: "Perintah Verifikasi Build & Migrasi Lokal",
            language: "bash",
            code: `# Cek lint, typecheck, & build backend
cd backend && npm run lint && npx tsc --noEmit && npm run build && npx prisma migrate status

# Cek lint, typecheck, & build frontend
cd ../frontend && npm run lint && npx tsc --noEmit && npm run build`,
          },
        ],
      },
    ],
  },
  {
    id: "tech-database-maintenance",
    tab: "tech",
    group: "Teknisi & DevOps",
    eyebrow: "Database & Perawatan",
    title: "Indexing Database, Backup & Debug",
    subtitle: "Strategi performa kueri MySQL, backup rutin, & pelacakan error",
    iconName: "database",
    intro:
      "Skema Prisma menggunakan indeks majemuk pada tabel berita, pengumuman, prestasi, BKK, sesi admin, audit log, serta media_assets agar pembacaan portal tetap cepat saat trafik tinggi.",
    sections: [
      {
        id: "troubleshooting-teknisi",
        title: "Panduan Pelacakan Masalah",
        table: {
          headers: ["Gejala", "Akar Penyebab Umum", "Solusi Cepat Teknisi"],
          rows: [
            [
              "Login sukses tapi langsung keluar saat refresh halaman",
              "CORS_ORIGINS salah atau NODE_ENV bukan production di HTTPS",
              "Pastikan CORS_ORIGINS persis domain frontend (https://...) & NODE_ENV=production",
            ],
            [
              "Gambar hasil upload hilang setelah redeploy Railway",
              "Volume Railway belum terpasang ke UPLOAD_DIR",
              "Pasang Volume di /app/storage/uploads dan samakan env UPLOAD_DIR=/app/storage/uploads",
            ],
            [
              "Toast error admin menampilkan ERR-XXXXXXXX",
              "Exception tertangkap oleh AllExceptionsFilter",
              "Cari kode [ERR-XXXXXXXX] pada log backend Railway untuk melihat stack trace persis",
            ],
          ],
        },
        codeBlocks: [
          {
            label: "Skrip Backup MySQL",
            language: "bash",
            code: `# Lihat scripts/backup-mysql.sh di root monorepo
bash scripts/backup-mysql.sh`,
          },
        ],
      },
    ],
  },
];

export function formatDocPageAsMarkdown(page: DocPageItem): string {
  const lines: string[] = [
    `# ${page.title}`,
    `> ${page.eyebrow} - ${page.subtitle}`,
    "",
    page.intro,
    "",
  ];

  for (const sec of page.sections) {
    lines.push(`## ${sec.title}`, "");
    if (sec.paragraphs) {
      for (const p of sec.paragraphs) {
        lines.push(p, "");
      }
    }
    if (sec.steps) {
      sec.steps.forEach((step, idx) => {
        lines.push(`${idx + 1}. ${step}`);
      });
      lines.push("");
    }
    if (sec.table) {
      lines.push(`| ${sec.table.headers.join(" | ")} |`);
      lines.push(`| ${sec.table.headers.map(() => "---").join(" | ")} |`);
      for (const row of sec.table.rows) {
        lines.push(`| ${row.join(" | ")} |`);
      }
      lines.push("");
    }
    if (sec.endpoints) {
      lines.push("| Method | Endpoint | Auth | Keterangan |");
      lines.push("| --- | --- | --- | --- |");
      for (const ep of sec.endpoints) {
        lines.push(`| ${ep.method} | \`${ep.path}\` | ${ep.auth} | ${ep.description} |`);
      }
      lines.push("");
    }
    if (sec.callouts) {
      for (const c of sec.callouts) {
        lines.push(`> **${c.tone === "info" ? "Info" : "Tips"}:** ${c.text}`, "");
      }
    }
    if (sec.codeBlocks) {
      for (const cb of sec.codeBlocks) {
        lines.push(`**${cb.label}**`, `\`\`\`${cb.language}`, cb.code, "```", "");
      }
    }
  }

  return lines.join("\n");
}
