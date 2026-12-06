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

export const DOC_TABS: Array<{ id: DocTabId; label: string }> = [
  { id: "guide", label: "Panduan Portal" },
  { id: "api", label: "API Reference" },
  { id: "tech", label: "Developer & Coding" },
];

export const DOC_PAGES: DocPageItem[] = [
  // =========================================================================
  // TAB 1: PANDUAN PORTAL (HUMAS, BKK, SPMB, SUPER ADMIN)
  // =========================================================================
  {
    id: "quickstart-portal",
    tab: "guide",
    group: "Memulai",
    eyebrow: "Memulai",
    title: "Ringkasan & Hak Akses Role",
    subtitle:
      "Pembagian akses ruang kerja untuk Humas, BKK, Panitia SPMB, dan Super Admin SMK Marhas Margahayu.",
    iconName: "compass",
    intro:
      "Ruang kerja Admin (/admin) memisahkan wewenang setiap unit sekolah menggunakan 4 role RBAC. Setiap perubahan konten secara otomatis menghapus cache publik (60 detik) dan tercatat di Audit Log.",
    sections: [
      {
        id: "matriks-role-rbac",
        title: "Matriks 4 Role Pengguna",
        paragraphs: [
          "Backend (RolesGuard) memvalidasi role pada setiap request API. Akun SUPER_ADMIN memiliki akses penuh ke seluruh modul dan pengaturan operator.",
        ],
        table: {
          headers: ["Role", "Unit Kerja", "Cakupan Menu & Izin Utama"],
          rows: [
            [
              "SUPER_ADMIN",
              "IT & Pimpinan",
              "Seluruh 12 menu admin, kelola Akun Operator, Sesi Perangkat, Audit Log, dan hapus permanen.",
            ],
            [
              "HUMAS_EDITOR",
              "Humas & Redaksi",
              "Ringkasan, Pengumuman, Prestasi, Berita, Jurusan & Karya, Profil & Sarana, Pustaka Media (termasuk hapus berkas), Testimoni & FAQ.",
            ],
            [
              "BKK_OFFICER",
              "Koordinator BKK",
              "Ringkasan, Pengumuman, Bursa Kerja BKK (Lowongan, Pipeline Pelamar, Export CSV), Mitra Industri, dan Pustaka Media.",
            ],
            [
              "SPMB_PANITIA",
              "Panitia SPMB",
              "Ringkasan, Pengumuman SPMB, Pustaka Media (brosur PDF), FAQ, Kotak Masuk, dan Pengaturan spmb_config.",
            ],
          ],
        },
        callouts: [
          {
            tone: "info",
            text: "Akun bawaan hasil seed: admin@smkmarhas.sch.id (SUPER_ADMIN), humas@smkmarhas.sch.id (HUMAS_EDITOR), bkk@smkmarhas.sch.id (BKK_OFFICER), dan spmb@smkmarhas.sch.id (SPMB_PANITIA). Segera perbarui sandi sebelum produksi.",
          },
        ],
      },
      {
        id: "pintasan-navigasi",
        title: "Pintasan Keyboard",
        table: {
          headers: ["Pintasan", "Konteks", "Fungsi"],
          rows: [
            ["Ctrl + K / Cmd + K", "Seluruh halaman /admin", "Membuka Command Palette perpindahan modul cepat."],
            ["/", "Halaman Panduan & API", "Memfokuskan kolom pencarian dokumentasi secara instan."],
            ["Esc", "Modal & Konfirmasi", "Menutup jendela dialog atau membatalkan konfirmasi dengan aman."],
          ],
        },
      },
    ],
  },
  {
    id: "panduan-dashboard",
    tab: "guide",
    group: "Memulai",
    eyebrow: "Memulai",
    title: "Dashboard & Grafik Kesiapan",
    subtitle:
      "Cara kerja metrik real-time dan perhitungan persentase Kesiapan Modul Sekolah.",
    iconName: "settings",
    intro:
      "Halaman /admin mengambil agregasi langsung dari MySQL melalui endpoint GET /api/v1/admin/dashboard/stats tanpa data statis.",
    sections: [
      {
        id: "segmen-grafik-kesiapan",
        title: "Segmen Grafik Kesiapan Modul (c-chart-21)",
        table: {
          headers: ["Segmen", "Sumber Data MySQL", "Makna Operasional"],
          rows: [
            [
              "perhatian",
              "unreadInquiries + newApplications + draftOrPausedCount",
              "Pesan masuk belum dibaca, pelamar BKK berstatus NEW, dan draf yang belum tayang.",
            ],
            [
              "publikasi",
              "announcementsCount + achievementsCount + newsCount",
              "Jumlah pengumuman, prestasi, dan berita berstatus PUBLISHED.",
            ],
            [
              "karier",
              "openJobsCount + partnersCount + projectsCount",
              "Lowongan kerja OPEN, mitra industri aktif, dan karya siswa.",
            ],
            [
              "profil",
              "programs + teachers + facilities + extracurriculars + galleries + testimonials + faqs",
              "Total entitas profil dan akademik sekolah yang aktif.",
            ],
          ],
        },
        callouts: [
          {
            tone: "tip",
            text: "Persentase kesiapan meningkat mendekati 100% ketika tim menindaklanjuti kotak masuk UNREAD, memproses pelamar NEW, dan memublikasikan konten DRAFT.",
          },
        ],
      },
    ],
  },
  {
    id: "panduan-humas-publikasi",
    tab: "guide",
    group: "Divisi Humas",
    eyebrow: "Divisi Humas",
    title: "Berita, Pengumuman & Prestasi",
    subtitle:
      "Alur penerbitan artikel berita, pengumuman berlampiran poster/PDF, dan piagam kejuaraan siswa.",
    iconName: "newspaper",
    intro:
      "Setiap konten berstatus PUBLISHED langsung tampil di halaman utama dan memiliki URL ramah SEO yang dibuat otomatis dari judul.",
    sections: [
      {
        id: "publikasi-berita-pengumuman",
        title: "Langkah Penerbitan Standar",
        steps: [
          "Berita (/admin/berita): Pilih kategori resmi, unggah gambar sampul 16:9 atau pilih dari Pustaka Media, tulis isi di RichContentEditor, lalu simpan sebagai PUBLISHED.",
          "Pengumuman (/admin/pengumuman): Isi poster gambar (imageUrl) bila ada, lampirkan PDF surat edaran melalui DocumentUploadField, atur prioritas (NORMAL, IMPORTANT, URGENT), dan isi expiresAt bila pengumuman berbatas waktu.",
          "Prestasi (/admin/prestasi): Pilih tingkat kejuaraan (KABUPATEN s.d. INTERNASIONAL), hubungkan ke jurusan (PPLG / Teknik Mesin), dan lampirkan sertifikat PDF.",
        ],
      },
    ],
  },
  {
    id: "panduan-humas-profil",
    tab: "guide",
    group: "Divisi Humas",
    eyebrow: "Divisi Humas",
    title: "Guru, Bagan Struktur & Sarana",
    subtitle:
      "Mengatur pohon organisasi pimpinan sekolah, jurusan, fasilitas Kampus 1/2, ekskul, dan galeri.",
    iconName: "users",
    intro:
      "Menu Profil & Sarana (/admin/profil-sekolah) dan Jurusan & Karya (/admin/jurusan) mengendalikan seluruh data struktural institusi.",
    sections: [
      {
        id: "hierarki-bagan-guru",
        title: "Pengaturan Bagan Organisasi (/guru-staf)",
        table: {
          headers: ["Kolom", "Aturan Nilai", "Efek pada Halaman Publik"],
          rows: [
            ["isLeadership", "true / false", "Menampilkan staf pada struktur bagan kepemimpinan utama."],
            ["orgTier", "1 sampai 5", "1 = Kepala Sekolah, 2 = Wakasek/Ka.TU, 3+ = Kaprog & Koordinator."],
            ["reportsToId", "ID Guru Atasan", "Menggambar garis relasi vertikal ke atasan langsung di ManagementOrgTree."],
          ],
        },
      },
      {
        id: "sarana-dan-galeri",
        title: "Kampus 1/2, Ekskul & Galeri",
        steps: [
          "Sarana: Kelompokkan ruang praktik ke KAMPUS_1 atau KAMPUS_2 agar tab filter halaman /fasilitas akurat.",
          "Galeri: Gunakan tipe PHOTO untuk foto kegiatan (otomatis WebP) atau VIDEO untuk tautan dokumentasi video.",
          "Jurusan & Karya: Perbarui daftar kompetensi, prospek karier, teknologi, dan portofolio proyek siswa.",
        ],
      },
    ],
  },
  {
    id: "panduan-pustaka",
    tab: "guide",
    group: "Manajemen Aset",
    eyebrow: "Manajemen Aset",
    title: "Pustaka Media (Drive Sekolah)",
    subtitle:
      "Penyimpanan terpusat untuk memanggil ulang foto WebP dan dokumen PDF tanpa unggah berulang.",
    iconName: "harddrive",
    intro:
      "Halaman /admin/pustaka bekerja layaknya Google Drive internal sekolah dan terhubung langsung ke tombol Pilih dari Pustaka Media di seluruh form editor.",
    sections: [
      {
        id: "cara-pakai-pustaka",
        title: "Alur Kerja Pustaka Media",
        steps: [
          "Unggah berkas JPG/PNG/WebP (maks 5 MB) atau dokumen PDF (maks 10 MB) ke folder kategori (news, announcements, bkk, profiles, general).",
          "Server memverifikasi magic bytes biner asli dan mengonversi foto secara otomatis ke format WebP (lebar maks 1920px, kualitas 84).",
          "Gunakan pencarian nama berkas, filter tipe (Gambar / PDF), klik kartu untuk pratinjau penuh atau menyalin URL, dan pakai ulang di banyak halaman sekaligus.",
        ],
        callouts: [
          {
            tone: "info",
            text: "Penghapusan berkas di Pustaka dibatasi untuk SUPER_ADMIN dan HUMAS_EDITOR serta dilindungi dialog konfirmasi permanen.",
          },
        ],
      },
    ],
  },
  {
    id: "panduan-bkk-spmb",
    tab: "guide",
    group: "BKK, SPMB & Sistem",
    eyebrow: "BKK, SPMB & Sistem",
    title: "BKK, SPMB, Pengaturan & Sesi",
    subtitle:
      "Seleksi pelamar kerja BKK, pembaruan gelombang SPMB, manajemen operator, dan pencabutan sesi perangkat.",
    iconName: "briefcase",
    intro:
      "Setiap perubahan status sensitif pada portal dilindungi dropdown Portal AdminSelect dan modal konfirmasi global untuk mencegah kesalahan klik.",
    sections: [
      {
        id: "alur-seleksi-bkk",
        title: "Pipeline Pelamar BKK (/admin/bkk)",
        table: {
          headers: ["Status", "Konfirmasi Wajib?", "Keterangan"],
          rows: [
            ["NEW -> REVIEWING -> INTERVIEW", "Tidak", "Tahap peninjauan berkas CV dan penjadwalan wawancara."],
            ["ACCEPTED", "Ya (Modal Konfirmasi)", "Pelamar dinyatakan diterima bekerja atau magang industri."],
            ["REJECTED", "Ya (Modal Konfirmasi)", "Pelamar dinyatakan belum lolos seleksi lowongan."],
          ],
        },
      },
      {
        id: "pengaturan-spmb-dan-keamanan",
        title: "SPMB, Operator & Keamanan Sesi (/admin/pengaturan)",
        steps: [
          "Tab Pengaturan: Ubah spmb_config (tahun ajaran, label gelombang, link pendaftaran, status buka/tutup), general_info, dan contact_info.",
          "Tab Keamanan & Sesi: Ubah kata sandi akun aktif dan cabut sesi perangkat asing dari daftar AdminSession.",
          "Tab Akun Operator (khusus SUPER_ADMIN): Tambah operator baru, ubah role, atau nonaktifkan akun staf yang sudah tidak bertugas.",
        ],
      },
    ],
  },

  // =========================================================================
  // TAB 2: API REFERENCE (OPENAI / STRIPE STYLE WITH TABBED EXAMPLES)
  // =========================================================================
  {
    id: "api-auth-overview",
    tab: "api",
    group: "Core Concepts",
    eyebrow: "Core Concepts",
    title: "Authentication & Sessions",
    subtitle:
      "Skema autentikasi Bearer JWT (20 menit), rotasi cookie HttpOnly marhas_rt (7 hari), dan proteksi brute-force.",
    iconName: "lock",
    intro:
      "Semua endpoint menggunakan base path /api/v1. Endpoint privat memerlukan header Authorization: Bearer <accessToken>, sementara pembaruan token ditangani otomatis melalui cookie HttpOnly marhas_rt.",
    sections: [
      {
        id: "auth-flow-example",
        title: "Login, Bearer Request & Token Refresh",
        paragraphs: [
          "Password dan hash refresh token disimpan menggunakan Argon2id (memoryCost: 19456, timeCost: 2, parallelism: 1). Lima kali gagal login berturut-turut mengunci akun selama 15 menit.",
        ],
        codeBlocks: [
          {
            label: "cURL",
            language: "bash",
            code: `# Login & terima cookie HttpOnly marhas_rt
curl -i -X POST http://localhost:4000/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"admin@smkmarhas.sch.id","password":"MarhasUnggul#2027!"}'

# Request endpoint terproteksi dengan Access Token
curl http://localhost:4000/api/v1/admin/dashboard/stats \\
  -H "Authorization: Bearer <ACCESS_TOKEN>"`,
          },
          {
            label: "TypeScript (Admin Client)",
            language: "ts",
            code: `// Di dalam komponen /admin/* gunakan helper adminRequest dari useAdmin()
// Otomatis menyisipkan Bearer token & silent refresh saat 401
const { adminRequest } = useAdmin();

const stats = await adminRequest<DashboardStats>("/admin/dashboard/stats");`,
          },
          {
            label: "200 Response",
            language: "json",
            code: `{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "cm4...",
      "email": "admin@smkmarhas.sch.id",
      "fullName": "Super Admin SMK Marhas",
      "role": "SUPER_ADMIN",
      "avatarUrl": "/images/logo-marhas.webp"
    }
  },
  "timestamp": "2026-12-06T10:15:58.000Z"
}`,
          },
        ],
      },
      {
        id: "auth-endpoints",
        title: "Auth Endpoints",
        endpoints: [
          {
            method: "POST",
            path: "/api/v1/auth/login",
            auth: "Public · 8 req/m",
            description: "Autentikasi email & password; mengembalikan accessToken dan menyetel cookie marhas_rt.",
          },
          {
            method: "POST",
            path: "/api/v1/auth/refresh",
            auth: "Cookie marhas_rt · 20 req/m",
            description: "Memutar sesi refresh token menjadi accessToken baru.",
          },
          {
            method: "POST",
            path: "/api/v1/auth/logout",
            auth: "Public",
            description: "Mencabut sesi saat ini di database dan menghapus cookie marhas_rt.",
          },
          {
            method: "GET",
            path: "/api/v1/auth/me",
            auth: "Bearer JWT",
            description: "Mengambil profil pengguna yang sedang terautentikasi.",
          },
          {
            method: "PATCH",
            path: "/api/v1/auth/password",
            auth: "Bearer JWT",
            description: "Mengganti password akun aktif (minimal 8, maksimal 128 karakter).",
          },
          {
            method: "GET",
            path: "/api/v1/auth/sessions",
            auth: "Bearer JWT",
            description: "Daftar perangkat yang memiliki sesi aktif pada akun saat ini.",
          },
          {
            method: "DELETE",
            path: "/api/v1/auth/sessions/:id",
            auth: "Bearer JWT",
            description: "Mencabut akses sesi perangkat tertentu dari jarak jauh.",
          },
        ],
      },
    ],
  },
  {
    id: "api-error-format",
    tab: "api",
    group: "Core Concepts",
    eyebrow: "Core Concepts",
    title: "Errors & Status Codes",
    subtitle:
      "Kontrak respons error dua lapis (AllExceptionsFilter): pesan ramah pengguna dan kode diagnostik ERR-XXXX.",
    iconName: "shield",
    intro:
      "Semua respons sukses dibungkus oleh ResponseInterceptor, sedangkan seluruh exception HTTP maupun Prisma dinormalisasi oleh AllExceptionsFilter.",
    sections: [
      {
        id: "error-envelope-schema",
        title: "Error Object & Client Handling",
        codeBlocks: [
          {
            label: "Error JSON",
            language: "json",
            code: `{
  "success": false,
  "statusCode": 400,
  "errorCode": "VALIDATION_ERROR",
  "requestId": "ERR-8A2F19C0",
  "message": "Judul minimal terdiri dari 3 karakter.",
  "userMessage": "Judul minimal terdiri dari 3 karakter.",
  "technicalMessage": "Validation failed (1 field error)",
  "errors": ["Judul minimal terdiri dari 3 karakter."],
  "details": {
    "validationErrors": ["title must be longer than or equal to 3 characters"]
  },
  "path": "/api/v1/admin/announcements",
  "timestamp": "2026-12-06T10:20:00.000Z"
}`,
          },
          {
            label: "TypeScript Handler",
            language: "ts",
            code: `import { extractErrorDisplay } from "@/lib/api";

try {
  await adminRequest("/admin/announcements", { method: "POST", body });
} catch (err) {
  // userMessage -> Bahasa Indonesia jelas untuk staf sekolah
  // technicalDetail -> "VALIDATION_ERROR | HTTP 400 | ERR-8A2F19C0 | ..."
  const { userMessage, technicalDetail } = extractErrorDisplay(err);
  showToast(userMessage, "error", technicalDetail);
}`,
          },
        ],
      },
      {
        id: "error-codes-reference",
        title: "Daftar errorCode Standar",
        table: {
          headers: ["errorCode", "HTTP", "Penyebab Teknis"],
          rows: [
            ["VALIDATION_ERROR", "400", "DTO gagal validasi class-validator atau terdapat field asing (forbidNonWhitelisted)."],
            ["AUTH_UNAUTHORIZED", "401", "Token Bearer kedaluwarsa/kosong atau refresh cookie tidak valid."],
            ["AUTH_FORBIDDEN", "403", "Role pengguna tidak diizinkan oleh @Roles(...) pada controller."],
            ["RESOURCE_NOT_FOUND / RECORD_NOT_FOUND", "404", "Route tidak ada atau baris Prisma P2025 tidak ditemukan."],
            ["UNIQUE_CONSTRAINT", "409", "Konflik data unik Prisma P2002 (slug, email, atau kode jurusan kembar)."],
            ["FOREIGN_KEY_CONSTRAINT", "400", "Pelanggaran relasi Prisma P2003 (ID referensi tidak valid)."],
            ["VALUE_TOO_LONG", "400", "Teks melampaui panjang kolom VarChar MySQL (Prisma P2000)."],
            ["PAYLOAD_TOO_LARGE", "413", "Ukuran berkas upload melewati batas Multer (10 MB)."],
            ["RATE_LIMIT_EXCEEDED", "429", "Melampaui batas kuota request per menit ThrottlerGuard."],
            ["INTERNAL_SERVER_ERROR", "500", "Exception tak terduga; lacak stack trace di log server memakai requestId."],
          ],
        },
      },
    ],
  },
  {
    id: "api-public-endpoints",
    tab: "api",
    group: "Endpoints",
    eyebrow: "Endpoints",
    title: "Public Endpoints",
    subtitle:
      "Endpoint terbuka (@Public) untuk SSR halaman publik, pencarian global, analitik harian, dan pelamar BKK.",
    iconName: "globe",
    intro:
      "Seluruh endpoint publik bebas token JWT. Form publik (lamaran BKK dan kontak) dilindungi rate limiter ketat serta field honeypot anti-bot `website`.",
    sections: [
      {
        id: "public-core-endpoints",
        title: "Health, Home, Search & Analytics",
        endpoints: [
          {
            method: "GET",
            path: "/api/v1/health",
            auth: "Public",
            description: "Mengecek koneksi MySQL (SELECT 1) dan mengembalikan uptime layanan.",
          },
          {
            method: "GET",
            path: "/api/v1/public/home",
            auth: "Public · Cache 60s",
            description: "Payload gabungan beranda (settings, jurusan, pengumuman, prestasi, berita, sarana, mitra, FAQ).",
          },
          {
            method: "GET",
            path: "/api/v1/public/settings",
            auth: "Public",
            description: " Seluruh konfigurasi publik sekolah (general_info, contact_info, spmb_config, hero_stats).",
          },
          {
            method: "GET",
            path: "/api/v1/public/sitemap-data",
            auth: "Public",
            description: "Daftar slug konten aktif untuk generator sitemap.xml Next.js.",
          },
          {
            method: "GET",
            path: "/api/v1/public/search",
            auth: "Public · 30 req/m",
            description: "Pencarian global lintas modul dengan parameter ?q=<kata_kunci>.",
          },
          {
            method: "POST",
            path: "/api/v1/public/analytics/hit",
            auth: "Public · 45 req/m",
            description: "Mencatat metrik harian: page_views, news_reads, bkk_views, atau spmb_clicks.",
          },
        ],
      },
      {
        id: "public-content-bkk-endpoints",
        title: "Content Catalog, BKK Apply & Contact",
        endpoints: [
          {
            method: "GET",
            path: "/api/v1/public/announcements",
            auth: "Public",
            description: "Daftar pengumuman PUBLISHED aktif (?category=&limit=). Detail tersedia di /:slugOrId.",
          },
          {
            method: "GET",
            path: "/api/v1/public/news",
            auth: "Public",
            description: "Daftar berita PUBLISHED (?category=&limit=). Detail /:slugOrId otomatis menaikkan viewsCount.",
          },
          {
            method: "GET",
            path: "/api/v1/public/achievements",
            auth: "Public",
            description: "Daftar prestasi siswa (?level=&year=&programCode=&limit=). Detail tersedia di /:slugOrId.",
          },
          {
            method: "GET",
            path: "/api/v1/public/programs",
            auth: "Public",
            description: "Daftar program keahlian beserta karya siswa. Detail tersedia di /:slug.",
          },
          {
            method: "GET",
            path: "/api/v1/public/bkk-jobs",
            auth: "Public",
            description: "Daftar lowongan kerja BKK (?major=&jobType=&status=&q=). Detail tersedia di /:slugOrId.",
          },
          {
            method: "POST",
            path: "/api/v1/public/bkk-jobs/:slugOrId/apply",
            auth: "Public · 6 req/m",
            description: "Kirim lamaran kerja (multipart/form-data, CV PDF maks 3 MB) dan terima trackingCode.",
          },
          {
            method: "GET",
            path: "/api/v1/public/bkk-applications/track",
            auth: "Public · 15 req/m",
            description: "Lacak status lamaran menggunakan ?code=<trackingCode>&whatsapp=<nomor>.",
          },
          {
            method: "GET",
            path: "/api/v1/public/teachers",
            auth: "Public",
            description: "Direktori guru & staf aktif beserta relasi struktur organisasi. Detail di /:slugOrId.",
          },
          {
            method: "GET",
            path: "/api/v1/public/facilities",
            auth: "Public",
            description: "Daftar fasilitas sekolah (?campus=KAMPUS_1|KAMPUS_2). Juga tersedia /extracurriculars, /galleries, /testimonials, /partners, /faqs.",
          },
          {
            method: "POST",
            path: "/api/v1/public/inquiries",
            auth: "Public · 6 req/m",
            description: "Mengirim pesan dari formulir halaman /kontak.",
          },
        ],
      },
    ],
  },
  {
    id: "api-admin-crud",
    tab: "api",
    group: "Endpoints",
    eyebrow: "Endpoints",
    title: "Admin CMS & Media API",
    subtitle:
      "Endpoint manajemen konten, pipeline rekrutmen BKK, Drive Pustaka Media, pengaturan, dan audit log.",
    iconName: "code",
    intro:
      "Setiap endpoint mutasi (POST, PATCH, PUT, DELETE) di bawah /api/v1/admin menjalankan invalidasi cache publik secara instan dan menyimpan jejak audit.",
    sections: [
      {
        id: "admin-cms-endpoints",
        title: "CMS, BKK & System Endpoints",
        endpoints: [
          {
            method: "GET",
            path: "/api/v1/admin/dashboard/stats",
            auth: "All Roles",
            description: "Mengambil kpis, moduleReadiness (4 segmen chart), dailyAnalytics, dan aktivitas terbaru.",
          },
          {
            method: "POST",
            path: "/api/v1/admin/announcements",
            auth: "All Roles",
            description: "CRUD di /admin/announcements & /:id (DELETE: Super/Humas/SPMB).",
          },
          {
            method: "POST",
            path: "/api/v1/admin/news",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "CRUD artikel berita di /admin/news & /:id. Juga berlaku sama untuk /admin/achievements.",
          },
          {
            method: "PATCH",
            path: "/api/v1/admin/programs/:id",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "Memperbarui profil jurusan; CRUD karya siswa tersedia di /admin/program-projects.",
          },
          {
            method: "POST",
            path: "/api/v1/admin/bkk-jobs",
            auth: "SUPER_ADMIN, BKK_OFFICER",
            description: "CRUD lowongan kerja; manajemen pelamar & CSV export di /admin/bkk-applications(/export).",
          },
          {
            method: "POST",
            path: "/api/v1/admin/teachers",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "CRUD guru/staf, /facilities, /extracurriculars, dan /galleries.",
          },
          {
            method: "PUT",
            path: "/api/v1/admin/settings/:key",
            auth: "SUPER_ADMIN, SPMB_PANITIA",
            description: "Memperbarui JSON pengaturan sekolah. Manajemen operator khusus SUPER_ADMIN di /admin/users.",
          },
        ],
      },
      {
        id: "media-drive-endpoints",
        title: "Media Drive Endpoints (/admin/media)",
        endpoints: [
          {
            method: "POST",
            path: "/api/v1/admin/media/upload",
            auth: "All Roles",
            description: "Upload multipart field 'file' + 'folder'. Validasi magic bytes + kompresi otomatis Sharp WebP <=1920px.",
          },
          {
            method: "GET",
            path: "/api/v1/admin/media/library",
            auth: "All Roles",
            description: "Query lengkap Pustaka Media (?q=&folder=&type=all|image|pdf&skip=0&take=30).",
          },
          {
            method: "DELETE",
            path: "/api/v1/admin/media/:id",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "Menghapus berkas fisik dari storage/uploads/ serta catatan MediaAsset.",
          },
        ],
        codeBlocks: [
          {
            label: "Upload cURL",
            language: "bash",
            code: `curl -X POST http://localhost:4000/api/v1/admin/media/upload \\
  -H "Authorization: Bearer <ACCESS_TOKEN>" \\
  -F "file=@./kegiatan-sekolah.jpg" \\
  -F "folder=news"`,
          },
          {
            label: "Library Response",
            language: "json",
            code: `{
  "items": [
    {
      "id": "cm4media01",
      "filename": "9a1f02b4-7c1e.webp",
      "originalName": "kegiatan-sekolah.jpg",
      "mimeType": "image/webp",
      "sizeBytes": 148200,
      "width": 1920,
      "height": 1080,
      "url": "/uploads/2026/12/9a1f02b4-7c1e.webp",
      "folder": "news"
    }
  ],
  "total": 34,
  "hasMore": true,
  "summary": { "totalFiles": 34, "totalBytes": 8421090, "folders": ["bkk", "general", "news"] }
}`,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // TAB 3: DEVELOPER & CODING (PETA FILE, RESEP CODING, DEPLOY, RUNBOOK)
  // =========================================================================
  {
    id: "tech-file-map",
    tab: "tech",
    group: "Panduan Coding",
    eyebrow: "Panduan Coding",
    title: "Peta Kode: Ubah X di File Mana?",
    subtitle:
      "Kompas cepat bagi programmer sekolah ketika diminta memodifikasi tampilan, validasi, menu, atau alur bisnis.",
    iconName: "compass",
    intro:
      "Seluruh kode dibagi rapi menjadi dua workspace: frontend/ (Next.js 16 App Router) dan backend/ (NestJS 11 + Prisma MySQL). Gunakan peta berikut untuk langsung menuju file yang tepat.",
    sections: [
      {
        id: "kompas-modifikasi-cepat",
        title: "Tabel Lokasi File Berdasarkan Kebutuhan",
        table: {
          headers: ["Kebutuhan Modifikasi", "File Sumber", "Catatan Teknis"],
          rows: [
            ["Warna tema hijau/emas, font & variabel grafik", "frontend/app/globals.css", "Ubah --marhas-primary, --marhas-accent, --chart-1..5, dan blok .dark."],
            ["Menu navigasi atas / Footer publik", "frontend/components/Navbar.tsx & Footer.tsx", "Kontak & sosmed otomatis membaca SettingsContext."],
            ["Bagan struktur organisasi guru", "frontend/components/ManagementOrgTree.tsx", "Berdasarkan orgTier (1..5) dan reportsToId."],
            ["Tambah menu baru di Sidebar Admin", "frontend/components/admin/AdminShell.tsx", "Tambahkan item ke array NAV_ITEMS beserta daftar roles."],
            ["Dropdown status modern anti-terpotong", "frontend/components/admin/AdminSelect.tsx", "Dirender dengan createPortal ke document.body."],
            ["Grafik donat Kesiapan Modul", "frontend/components/ui/c-chart-21.tsx", "Data disuplai dari AdminCmsService.getDashboardStats()."],
            ["Batas MB foto/PDF & kualitas kompresi WebP", "backend/src/modules/media/media.service.ts", "Sharp resize width: 1920, quality: 84; ukuran diatur env MAX_IMAGE_SIZE_MB."],
            ["Durasi sesi login & lockout salah sandi 5x", "backend/src/modules/auth/auth.service.ts", "Default: kunci akun 15 menit saat failedLoginCount >= 5."],
            ["Pesan error Bahasa Indonesia & kode ERR", "backend/src/common/filters/all-exceptions.filter.ts", "Tambahkan label kolom baru ke konstanta FIELD_LABELS."],
            ["Allowlist tag HTML Rich Text Editor", "backend/src/common/utils/sanitize.util.ts", "Fungsi sanitizeRichHtml menyaring tag berbahaya pencegah XSS."],
          ],
        },
      },
    ],
  },
  {
    id: "tech-coding-backend",
    tab: "tech",
    group: "Panduan Coding",
    eyebrow: "Panduan Coding",
    title: "Resep Coding Backend & Prisma",
    subtitle:
      "Pola standar menambah kolom database, validasi DTO, sanitasi input, cache publik, dan audit log di NestJS.",
    iconName: "code",
    intro:
      "Backend menerapkan ValidationPipe ketat (whitelist: true, forbidNonWhitelisted: true). Setiap properti JSON baru dari frontend wajib memiliki decorator class-validator pada DTO.",
    sections: [
      {
        id: "resep-migrasi-prisma",
        title: "1. Menambah Kolom / Tabel Prisma dengan Aman",
        steps: [
          "Edit backend/prisma/schema.prisma. Jika tabel sudah memiliki data, buat kolom baru opsional (String?) atau beri nilai @default(...) agar migrasi produksi mulus.",
          "Jalankan `npx prisma migrate dev --name nama_perubahan` di komputer lokal untuk membuat file SQL baru di backend/prisma/migrations/.",
          "Jangan pernah menjalankan `prisma migrate reset` di server produksi. Saat deploy di Railway, skrip `npm run start:railway` otomatis menjalankan `prisma migrate deploy`.",
        ],
      },
      {
        id: "resep-endpoint-nestjs",
        title: "2. Pola Standar DTO + Service + Controller",
        paragraphs: [
          "Selalu panggil this.afterWrite(...) setelah operasi tulis agar cache publik 60 detik langsung dibersihkan dan aksi terekam di tabel audit_logs.",
        ],
        codeBlocks: [
          {
            label: "1. DTO (admin.dto.ts)",
            language: "ts",
            code: `export class CreateAgendaDto {
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title!: string;

  @IsString()
  @MinLength(5)
  description!: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}`,
          },
          {
            label: "2. Service (admin.service.ts)",
            language: "ts",
            code: `async createAgenda(dto: CreateAgendaDto, user: AuthenticatedUser, ip?: string) {
  const created = await this.prisma.agenda.create({
    data: {
      title: sanitizePlainText(dto.title),
      description: sanitizePlainText(dto.description),
      isActive: dto.isActive ?? true,
    },
  });

  // Wajib: hapus cache publik & rekam jejak audit
  await this.afterWrite({
    user,
    action: 'AGENDA_CREATE',
    entity: 'agendas',
    entityId: created.id,
    summary: \`Menambahkan agenda "\${created.title}"\`,
    ip,
  });

  return created;
}`,
          },
          {
            label: "3. Controller (admin.controller.ts)",
            language: "ts",
            code: `@Roles(AdminRole.SUPER_ADMIN, AdminRole.HUMAS_EDITOR)
@Post('agendas')
createAgenda(
  @Body() dto: CreateAgendaDto,
  @CurrentUser() user: AuthenticatedUser,
  @Req() req: AuthenticatedRequest,
) {
  return this.adminService.createAgenda(dto, user, req.ip);
}`,
          },
        ],
      },
    ],
  },
  {
    id: "tech-coding-frontend",
    tab: "tech",
    group: "Panduan Coding",
    eyebrow: "Panduan Coding",
    title: "Resep Coding Frontend & UI Admin",
    subtitle:
      "Cara fetch SSR tanpa lag, membuat halaman /admin baru, menggunakan AdminSelect, dan memasang konfirmasi aksi kritis.",
    iconName: "wrench",
    intro:
      "Gunakan primitif yang sudah disediakan agar tema terang/gelap, token otorisasi, pemilih Pustaka Media, serta toast error dua lapis berjalan konsisten.",
    sections: [
      {
        id: "pola-kode-frontend",
        title: "SSR Fetch vs Admin Action dengan Konfirmasi",
        codeBlocks: [
          {
            label: "Public SSR (page.tsx)",
            language: "tsx",
            code: `import { serverFetch } from "@/lib/server-api";
import { resolveMediaUrl } from "@/lib/api";

export default async function PublicSection() {
  // Otomatis memakai INTERNAL_API_URL dengan batas timeout 3500ms
  const items = (await serverFetch<NewsItem[]>("/public/news?limit=6")) ?? [];

  return items.map((n) => (
    <img key={n.id} src={resolveMediaUrl(n.imageUrl)} alt={n.title} />
  ));
}`,
          },
          {
            label: "Admin Mutation & Confirm",
            language: "tsx",
            code: `const { adminRequest, confirmAction, showToast, showErrorToast } = useAdmin();

async function handleDelete(id: string, name: string) {
  const accepted = await confirmAction({
    title: "Hapus Data Ini?",
    description: \`Data "\${name}" akan dihapus permanen.\`,
    confirmLabel: "Ya, Hapus",
    tone: "danger",
    badgeText: "Permanen",
  });
  if (!accepted) return;

  try {
    await adminRequest(\`/admin/news/\${id}\`, { method: "DELETE" });
    showToast("Data berhasil dihapus.");
  } catch (err) {
    // Otomatis menampilkan userMessage + kode ERR-XXXX untuk teknisi
    showErrorToast(err, "Gagal menghapus data.");
  }
}`,
          },
        ],
        callouts: [
          {
            tone: "tip",
            text: "Sebelum push kodingan baru ke GitHub/Railway, selalu jalankan: `npm run build` di backend, lalu `npm run lint && npx tsc --noEmit && npm run build` di frontend.",
          },
        ],
      },
    ],
  },
  {
    id: "tech-database-schema",
    tab: "tech",
    group: "Infrastruktur",
    eyebrow: "Infrastruktur",
    title: "Skema 21 Model & 7 Migrasi",
    subtitle:
      "Ringkasan seluruh tabel MySQL, indeks performa komposit, dan urutan riwayat migrasi Prisma.",
    iconName: "database",
    intro:
      "Skema backend/prisma/schema.prisma terdiri atas 21 model, 13 enum, dan indeks komposit yang menjaga respons kueri tetap di bawah beberapa milidetik.",
    sections: [
      {
        id: "ringkasan-21-model",
        title: "Daftar 21 Model Prisma",
        table: {
          headers: ["Domain", "Model Prisma", "Indeks Utama"],
          rows: [
            ["Auth & Audit", "User, AdminSession, AuditLog", "[role, isActive], [revokedAt, expiresAt], [refreshTokenHash], [createdAt]"],
            ["Media Drive", "MediaAsset", "[createdAt], [folder, createdAt], [mimeType, createdAt]"],
            ["Publikasi", "Announcement, NewsArticle, Achievement", "[status, isPinned, publishedAt], [status, expiresAt, publishedAt], [status, publishedAt]"],
            ["Akademik", "Program, ProgramProject", "[isActive, sortOrder], [programId, sortOrder]"],
            ["Karier BKK", "IndustryPartner, BkkJob, BkkApplication", "[status, createdAt], [status, major, jobType], [jobId, status]"],
            ["Profil", "TeacherStaff, Facility, Extracurricular, GalleryItem", "[isActive, orgTier, sortOrder], [isActive, campus, sortOrder]"],
            ["Layanan", "Testimonial, Faq, ContactInquiry, SchoolSetting, AnalyticsEventDaily", "[status, createdAt], @@unique([eventDate, metricKey])"],
          ],
        },
      },
    ],
  },
  {
    id: "tech-deploy-railway-vps",
    tab: "tech",
    group: "Infrastruktur",
    eyebrow: "Infrastruktur",
    title: "Environment, Railway & VPS",
    subtitle:
      "Aturan validasi env.validation.ts, panduan deploy 2 service di Railway + Volume, serta setup VPS Nginx/PM2.",
    iconName: "server",
    intro:
      "Backend akan menolak berjalan saat startup jika variabel rahasia tidak memenuhi syarat keamanan minimum di src/config/env.validation.ts.",
    sections: [
      {
        id: "validasi-env-utama",
        title: "Variabel Environment Kritis",
        table: {
          headers: ["Variabel", "Workspace", "Aturan Wajib"],
          rows: [
            ["DATABASE_URL", "backend", "Harus diawali mysql:// (di Railway isi ${{MySQL.MYSQL_URL}})."],
            ["JWT_ACCESS_SECRET & JWT_REFRESH_SECRET", "backend", "Masing-masing minimal 32 karakter dan wajib berbeda satu sama lain."],
            ["CORS_ORIGINS", "backend", "Daftar origin frontend dipisahkan koma tanpa garis miring di akhir."],
            ["UPLOAD_DIR", "backend", "Di Railway wajib /app/storage/uploads sesuai Mount Path Railway Volume."],
            ["NEXT_PUBLIC_API_URL & NEXT_PUBLIC_BACKEND_ORIGIN", "frontend", "Ditanam saat next build; wajib Redeploy frontend jika URL diubah."],
          ],
        },
      },
      {
        id: "ringkasan-deploy-railway",
        title: "Urutan Deploy Railway",
        steps: [
          "Buat project Railway dan tambahkan plugin database MySQL.",
          "Deploy service pertama dengan Root Directory `backend` (otomatis membaca backend/railway.json) dan pasang Volume ke `/app/storage/uploads`.",
          "Jalankan `npx prisma db seed` satu kali pada shell backend untuk mengisi 4 akun role dan data awal.",
          "Deploy service kedua dengan Root Directory `frontend` (otomatis membaca frontend/railway.json), isi NEXT_PUBLIC_*, dan sesuaikan CORS_ORIGINS backend.",
        ],
      },
    ],
  },
  {
    id: "tech-emergency-runbook",
    tab: "tech",
    group: "Playbook Darurat",
    eyebrow: "Playbook Darurat",
    title: "Playbook Insiden & Debug Cepat",
    subtitle:
      "Solusi instan saat admin lupa password, akun terkunci 15 menit, melacak kode ERR-XXXX, atau restore backup.",
    iconName: "shield",
    intro:
      "Gunakan kumpulan perintah darurat ini ketika terjadi kendala operasional mendadak di server produksi maupun lokal.",
    sections: [
      {
        id: "reset-password-dan-unlock",
        title: "Reset Password Darurat & Buka Kunci Akun",
        codeBlocks: [
          {
            label: "Reset Super Admin (Node CLI)",
            language: "bash",
            code: `cd backend
node -e '
const argon2 = require("argon2");
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  const hash = await argon2.hash("PasswordBaruDarurat#2027!", {
    type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1
  });
  await p.user.update({
    where: { email: "admin@smkmarhas.sch.id" },
    data: { passwordHash: hash, isActive: true, failedLoginCount: 0, lockedUntil: null }
  });
  console.log("Password Super Admin berhasil direset!");
})().finally(() => p.$disconnect());
'`,
          },
          {
            label: "Unlock Akun 15m (SQL)",
            language: "sql",
            code: `UPDATE users
SET failed_login_count = 0, locked_until = NULL
WHERE email = 'humas@smkmarhas.sch.id';`,
          },
          {
            label: "Restore Backup VPS",
            language: "bash",
            code: `# Restore dump MySQL harian dari scripts/backup-mysql.sh
gunzip < /var/backups/smk-marhas/db_smk_marhas_YYYYMMDD_HHMMSS.sql.gz | mysql -u marhas_app -p smk_marhas_db`,
          },
        ],
      },
      {
        id: "checklist-diagnosa-cepat",
        title: "Diagnosa Gejala Umum",
        table: {
          headers: ["Gejala di Lapangan", "Penyebab", "Solusi"],
          rows: [
            ["Muncul kode ERR-XXXXXXXX pada toast merah", "Exception terdeteksi AllExceptionsFilter", "Cari ID ERR-XXXXXXXX di Railway Deploy Logs / pm2 logs untuk melihat baris error persisnya."],
            ["Login sukses tetapi terpental saat reload halaman", "Cookie marhas_rt ditolak browser", "Pastikan CORS_ORIGINS memuat domain HTTPS frontend secara persis tanpa slash akhir."],
            ["Data diedit langsung di SQL namun web belum berubah", "Cache in-memory 60 detik masih aktif", "Tunggu maksimal 60 detik atau simpan perubahan lewat panel /admin agar cache langsung bersih."],
          ],
        },
      },
    ],
  },
];

export function formatDocPageAsMarkdown(page: DocPageItem): string {
  const lines: string[] = [
    `# ${page.title}`,
    `> ${page.subtitle}`,
    "",
    page.intro,
    "",
  ];

  for (const section of page.sections) {
    lines.push(`## ${section.title}`, "");
    if (section.paragraphs) {
      for (const p of section.paragraphs) {
        lines.push(p, "");
      }
    }
    if (section.steps) {
      section.steps.forEach((step, idx) => {
        lines.push(`${idx + 1}. ${step}`);
      });
      lines.push("");
    }
    if (section.table) {
      lines.push(`| ${section.table.headers.join(" | ")} |`);
      lines.push(`| ${section.table.headers.map(() => "---").join(" | ")} |`);
      for (const row of section.table.rows) {
        lines.push(`| ${row.join(" | ")} |`);
      }
      lines.push("");
    }
    if (section.endpoints) {
      for (const ep of section.endpoints) {
        lines.push(`- \`${ep.method} ${ep.path}\` (${ep.auth}): ${ep.description}`);
      }
      lines.push("");
    }
    if (section.codeBlocks) {
      for (const cb of section.codeBlocks) {
        lines.push(`### ${cb.label}`, `\`\`\`${cb.language}`, cb.code, "```", "");
      }
    }
    if (section.callouts) {
      for (const c of section.callouts) {
        lines.push(`> **[${c.tone.toUpperCase()}]** ${c.text}`, "");
      }
    }
  }

  return lines.join("\n").trim();
}
