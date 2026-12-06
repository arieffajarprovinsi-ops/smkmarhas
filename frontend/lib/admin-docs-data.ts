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
  { id: "tech", label: "Panduan Teknisi" },
];

export const DOC_PAGES: DocPageItem[] = [
  // =========================================================================
  // TAB 1: PANDUAN PORTAL (7 HALAMAN LENGKAP UNTUK HUMAS, BKK, SPMB, ADMIN)
  // =========================================================================
  {
    id: "quickstart-portal",
    tab: "guide",
    group: "Mulai Cepat",
    eyebrow: "Gambaran Umum",
    title: "Mulai Cepat & Hak Akses Portal",
    subtitle:
      "Peta ruang kerja terpadu untuk Humas, BKK, Panitia SPMB, dan Super Admin SMK Marhas Margahayu",
    iconName: "compass",
    intro:
      "Ruang kerja Admin (/admin) SMK Marhas Margahayu memisahkan wewenang setiap unit kerja sekolah secara aman menggunakan 4 role RBAC. Setiap perubahan konten otomatis menghapus cache publik (60 detik) dan tercatat ke dalam Audit Log.",
    sections: [
      {
        id: "matriks-role-rbca",
        title: "Matriks 4 Role Pengguna (RBAC)",
        paragraphs: [
          "Backend (RolesGuard) menyaring seluruh endpoint berdasarkan decorator @Roles(...). Akun dengan role SUPER_ADMIN otomatis memiliki bypass penuh ke seluruh modul.",
        ],
        table: {
          headers: ["Role", "Unit Kerja", "Menu yang Dapat Diakses", "Batasan Khusus"],
          rows: [
            [
              "SUPER_ADMIN",
              "Kepala IT / Administrator Utama",
              "Semua 12 halaman admin, Akun Operator, Sesi Perangkat, Audit Log, Hapus Permanen",
              "Tidak ada batasan modul",
            ],
            [
              "HUMAS_EDITOR",
              "Tim Humas, Redaksi & Akademik",
              "Ringkasan, Pengumuman, Prestasi, Berita, Jurusan & Karya, Profil & Sarana, Pustaka Media (termasuk hapus file), Interaksi (Testimoni/FAQ)",
              "Tidak mengelola lowongan BKK atau akun operator",
            ],
            [
              "BKK_OFFICER",
              "Koordinator Bursa Kerja Khusus",
              "Ringkasan, Pengumuman, Bursa Kerja BKK (Lowongan + Pipeline Pelamar + Export CSV), Pustaka Media (upload & pakai ulang), Interaksi & Mitra",
              "Tidak mengedit berita, guru, atau menghapus file di Pustaka",
            ],
            [
              "SPMB_PANITIA",
              "Panitia Penerimaan Murid Baru",
              "Ringkasan, Pengumuman SPMB, Pustaka Media (upload brosur PDF), Interaksi & Mitra (FAQ & Kotak Masuk), Pengaturan (spmb_config)",
              "Fokus pengumuman, informasi pendaftaran & FAQ calon siswa",
            ],
          ],
        },
        callouts: [
          {
            tone: "info",
            text: "Akun awal hasil seed dev: admin@smkmarhas.sch.id (SUPER_ADMIN), humas@smkmarhas.sch.id (HUMAS_EDITOR), bkk@smkmarhas.sch.id (BKK_OFFICER), dan spmb@smkmarhas.sch.id (SPMB_PANITIA). Wajib ganti kata sandi di Pengaturan sebelum produksi.",
          },
        ],
      },
      {
        id: "pintasan-produktifitas",
        title: "Pintasan Keyboard & Navigasi Cepat",
        paragraphs: [
          "AdminShell menyediakan navigasi kilat serta perlindungan konfirmasi untuk aksi berisiko di seluruh halaman.",
        ],
        table: {
          headers: ["Pintasan / Fitur", "Lokasi", "Fungsi"],
          rows: [
            ["Ctrl + K / Cmd + K", "Seluruh /admin/*", "Membuka Command Palette untuk lompat ke menu apa pun sesuai role akun"],
            ["Esc", "Modal & Dialog", "Menutup Command Palette atau membatalkan Modal Konfirmasi dengan aman (accepted = false)"],
            ["Tombol Tema Bulan/Matahari", "Topbar Admin", "Mengganti tampilan Light Mode (#f4f5f3) dan Dark Mode (#0d0f12) secara instan"],
            ["Lencana Angka Real-Time", "Sidebar BKK & Interaksi", "Menampilkan jumlah Pelamar berstatus NEW dan Kotak Masuk berstatus UNREAD"],
          ],
        },
      },
    ],
  },
  {
    id: "panduan-dashboard",
    tab: "guide",
    group: "Mulai Cepat",
    eyebrow: "Statistik Real-Time",
    title: "Dashboard & Grafik Kesiapan Modul",
    subtitle:
      "Cara membaca KPI live database dan chart donat Kesiapan Modul Sekolah tanpa angka tiruan",
    iconName: "settings",
    intro:
      "Halaman utama /admin terhubung langsung ke endpoint GET /api/v1/admin/dashboard/stats yang menghitung seluruh catatan aktif MySQL secara paralel via Prisma.",
    sections: [
      {
        id: "membaca-chart-kesiapan",
        title: "Cara Kerja Grafik Kesiapan Modul (c-chart-21)",
        paragraphs: [
          "Komponen grafik donat berpola (components/ui/c-chart-21.tsx) dimuat secara dinamis (ssr: false) dengan Skeleton agar halaman tidak terasa lambat. Persentase kesiapan dihitung langsung oleh server:",
        ],
        table: {
          headers: ["Segmen Grafik", "Sumber Perhitungan Server", "Keterangan Operasional"],
          rows: [
            [
              "perhatian (Perlu Tindak Lanjut)",
              "unreadInquiries + newApplications + draftOrPausedCount",
              "Antrean kotak masuk belum dibaca, pelamar BKK baru, serta konten DRAFT/CLOSED.",
            ],
            [
              "publikasi (Publikasi Aktif)",
              "announcementsCount + achievementsCount + newsCount",
              "Total pengumuman, prestasi, dan berita yang sudah berstatus PUBLISHED.",
            ],
            [
              "karier (BKK & Industri)",
              "openJobsCount + partnersCount + projectsCount",
              "Total lowongan berstatus OPEN, mitra industri unggulan, dan karya jurusan.",
            ],
            [
              "profil (Profil & Akademik)",
              "programsCount + teachersCount + facilitiesCount + extracurricularsCount + galleriesCount + testimonialsCount + faqsCount",
              "Entitas profil sekolah aktif yang tampil di website utama.",
            ],
          ],
        },
        callouts: [
          {
            tone: "tip",
            text: "Rumus moduleReadinessPct: ((publikasi + karier + profil) / (perhatian + publikasi + karier + profil)) x 100. Untuk menaikkan persentase menjadi 100%, selesaikan antrean inbox UNREAD, tindak lanjuti pelamar NEW, dan terbitkan konten DRAFT.",
          },
        ],
      },
      {
        id: "analitik-harian-live",
        title: "Grafik Tren Harian & Aktivitas Terbaru",
        steps: [
          "Kartu Analitik 7 Hari Terakhir merangkum event nyata dari tabel analytics_events_daily (page_views, news_reads, bkk_views, spmb_clicks).",
          "Panel Pesan Terbaru & Pelamar Terbaru menampilkan 5 entri paling baru untuk ditindaklanjuti dalam satu klik.",
          "Panel Audit Terbaru menampilkan 8 log mutasi terakhir (actorEmail, action, entity, summary, createdAt).",
        ],
      },
    ],
  },
  {
    id: "panduan-humas-publikasi",
    tab: "guide",
    group: "Panduan Humas",
    eyebrow: "Publikasi & Redaksi",
    title: "Berita, Pengumuman & Prestasi Siswa",
    subtitle:
      "Prosedur penulisan artikel rich-text, poster pengumuman berlampiran PDF, dan arsip piagam kejuaraan",
    iconName: "newspaper",
    intro:
      "Seluruh konten berita, pengumuman, dan prestasi langsung tampil di beranda serta halaman detail /berita/[slug], /pengumuman/[slug], dan /prestasi/[slug] setelah disimpan dengan status PUBLISHED.",
    sections: [
      {
        id: "alur-berita-sekolah",
        title: "Mengelola Berita Sekolah (/admin/berita)",
        steps: [
          "Pilih Tambah Berita lalu isi judul (slug URL dibuat otomatis dan dijamin unik oleh backend).",
          "Pilih kategori resmi: Prestasi, Teknologi & PPLG, Otomotif & Mesin, Kegiatan, atau Karier & BKK.",
          "Unggah sampul 16:9 lewat ImageUploadField atau ambil langsung dari Pustaka Media agar tidak menggandakan file.",
          "Tulis badan artikel di RichContentEditor. Backend secara otomatis menyaring tag berbahaya lewat sanitizeRichHtml (mengizinkan p, br, h2-h4, strong, em, ul, ol, li, blockquote, a, img, hr, code, pre).",
          "Aktifkan Flag Unggulan (isFeatured) agar muncul pada sorotan utama beranda, lalu simpan dengan status PUBLISHED.",
        ],
      },
      {
        id: "alur-pengumuman-resmi",
        title: "Pengumuman Sekolah & Surat Edaran (/admin/pengumuman)",
        paragraphs: [
          "Pengumuman mendukung lima kategori resmi (SPMB, AKADEMIK, BKK, PRESTASI, UMUM) dan tiga prioritas (NORMAL, IMPORTANT, URGENT).",
        ],
        table: {
          headers: ["Kolom Penting", "Fungsi di Website Publik", "Rekomendasi Humas & SPMB"],
          rows: [
            ["imageUrl", "Poster atau banner pengumuman berukuran optimal", "Gunakan rasio landscape agar rapi di modal dan detail /pengumuman/[slug]"],
            ["attachmentUrl & attachmentLabel", "Tautan unduh dokumen PDF resmi sekolah", "Isi label jelas misalnya 'Unduh Brosur SPMB 2026/2027 (PDF)'"],
            ["isPinned", "Menempelkan pengumuman di posisi paling atas", "Gunakan hanya untuk 1 sampai 2 pengumuman terpenting"],
            ["expiresAt", "Menyembunyikan pengumuman secara otomatis setelah tanggal lewat", "Isi untuk jadwal ujian atau batas gelombang SPMB"],
          ],
        },
      },
      {
        id: "alur-prestasi-siswa",
        title: "Pencatatan Prestasi & Piagam (/admin/prestasi)",
        paragraphs: [
          "Modul prestasi mendukung level KABUPATEN, PROVINSI, NASIONAL, dan INTERNASIONAL. Setiap prestasi dapat ditautkan ke programId (PPLG atau Teknik Mesin) serta menyimpan file certificateUrl berupa PDF piagam kejuaraan.",
        ],
        callouts: [
          {
            tone: "info",
            text: "Pastikan mengklik Tambah / Simpan satu kali dan tunggu toast hijau. Menghapus berita, pengumuman, atau prestasi selalu memunculkan Modal Konfirmasi terlebih dahulu.",
          },
        ],
      },
    ],
  },
  {
    id: "panduan-humas-profil",
    tab: "guide",
    group: "Panduan Humas",
    eyebrow: "Profil & Akademik",
    title: "Guru, Bagan Struktur, Jurusan & Sarana",
    subtitle:
      "Mengatur hierarki Bagan Organisasi sekolah, karya siswa jurusan, fasilitas kampus 1/2, ekskul, dan galeri",
    iconName: "users",
    intro:
      "Menu Jurusan & Karya (/admin/jurusan) dan Profil & Sarana (/admin/profil-sekolah) mengendalikan halaman profil strategis sekolah beserta tampilan bagan struktur di /guru-staf.",
    sections: [
      {
        id: "bagan-struktur-guru",
        title: "Guru & Bagan Struktur Organisasi (/admin/profil-sekolah)",
        paragraphs: [
          "Pada tab Guru & Staf, setiap entri memiliki orgTier (Level Hierarki) dan reportsToId (Atasan Langsung) yang digunakan komponen publik ManagementOrgTree untuk menggambar bagan kepemimpinan otomatis.",
        ],
        table: {
          headers: ["Field Guru/Staf", "Kegunaan", "Catatan Pengisian"],
          rows: [
            ["isLeadership", "Menandai pimpinan yang masuk ke struktur bagan utama", "Aktifkan untuk Kepala Sekolah, Wakasek, Kepala TU, dan Kaprog"],
            ["orgTier (1 s.d. 5)", "Tingkat baris di bagan organisasi", "Tier 1 = Kepala Sekolah; Tier 2 = Wakasek/Kepala TU; Tier 3+ = Kaprog/Koordinator"],
            ["reportsToId", "Menghubungkan garis bawahan ke atasannya", "Pilih atasan langsung melalui AdminSelect yang tersedia"],
            ["slug, bio, education, expertise, experience", "Halaman detail profil /guru-staf/[slug]", "Lengkapi agar kartu guru dapat diklik pengunjung untuk membaca riwayat lengkap"],
          ],
        },
      },
      {
        id: "sarana-ekskul-galeri",
        title: "Sarana Kampus 1/2, Ekskul, Galeri & Jurusan",
        steps: [
          "Tab Sarana (/admin/profil-sekolah): Pisahkan aset bengkel/lab secara akurat antara KAMPUS_1 dan KAMPUS_2, lengkapi kapasitas dan gallery_images.",
          "Tab Ekstrakurikuler: Atur jadwal latihan, nama pembina, catatan prestasi ekskul, serta daftar tujuan dan aktivitas kegiatan.",
          "Tab Galeri: Pilih media_type PHOTO (foto dokumentasi WebP) atau VIDEO (isi video_url YouTube/embed serta thumbnail imageUrl).",
          "Halaman Jurusan & Karya (/admin/jurusan): Edit detail Program PPLG dan TEKNIK_MESIN (kompetensi, prospek karier, alat/teknologi) serta kelola showcase karya unggulan siswa.",
        ],
      },
    ],
  },
  {
    id: "panduan-pustaka",
    tab: "guide",
    group: "Manajemen Aset",
    eyebrow: "Drive Sekolah",
    title: "Pustaka Media (Drive Sekolah)",
    subtitle:
      "Cara memanggil kembali, memfilter, menyalin URL, dan merawat gambar WebP serta dokumen PDF terpusat",
    iconName: "harddrive",
    intro:
      "Pustaka Media (/admin/pustaka) menyimpan riwayat seluruh berkas yang pernah diunggah oleh operator agar dapat dipanggil ulang seperti Google Drive pada berita, pengumuman, guru, lowongan BKK, dan pengaturan sekolah.",
    sections: [
      {
        id: "fitur-pustaka-drive",
        title: "Fitur Utama File Manager Pustaka Media",
        steps: [
          "Pencarian Instan & Filter: Cari nama file asli/folder di kotak pencarian, lalu saring per folder (general, news, announcements, bkk, profiles) atau tipe (Semua, Gambar, PDF).",
          "Pratinjau & Salin URL: Klik kartu file untuk melihat pratinjau ukuran penuh, dimensi piksel (width x height), ukuran KB/MB, dan pengunggahnya; klik ikon salin untuk menyalin URL ke clipboard.",
          "Pemakaian Ulang Tanpa Unggah Ulang: Di setiap form admin (Berita, Pengumuman, BKK, dll.), klik tombol Pilih dari Pustaka Media (MediaPickerModal) agar tidak memenuhi disk server.",
          "Mode Grid & List: Beralih antara tampilan kisi visual atau tabel daftar ringkas dengan tombol Muat Lebih Banyak (paginasi cursor skip/take).",
        ],
        callouts: [
          {
            tone: "tip",
            text: "Setiap gambar JPG/PNG yang diunggah ke Pustaka otomatis dikompresi ke format WebP (lebar maks 1920px, kualitas 84) dan diverifikasi biner aslinya (magic bytes).",
          },
        ],
      },
      {
        id: "batas-hapus-pustaka",
        title: "Keamanan Penghapusan Aset",
        paragraphs: [
          "Penghapusan file di /admin/pustaka memanggil modal konfirmasi permanen (confirmAction) dan menghapus file fisik dari disk/Volume Railway. Fitur hapus berkas dibatasi hanya untuk SUPER_ADMIN dan HUMAS_EDITOR agar file berita atau piagam tidak terhapus tidak sengaja.",
        ],
      },
    ],
  },
  {
    id: "panduan-bkk-layanan",
    tab: "guide",
    group: "Panduan BKK & Layanan",
    eyebrow: "Karier & Interaksi",
    title: "Bursa Kerja BKK & Interaksi Publik",
    subtitle:
      "Pipeline pelamar 5 tahap dengan konfirmasi status kritis, WhatsApp, export CSV, dan kelola mitra industri",
    iconName: "briefcase",
    intro:
      "Halaman /admin/bkk melayani koordinator BKK mulai dari publikasi lowongan kerja/PKL hingga penyaringan pelamar, sedangkan /admin/interaksi mengelola Kotak Masuk, Testimoni, Mitra Industri, dan FAQ.",
    sections: [
      {
        id: "pipeline-pelamar-bkk",
        title: "Alur 5 Status Pelamar & Proteksi Konfirmasi",
        paragraphs: [
          "Setiap pelamar yang mendaftar lewat /bursa-kerja/[slug] menerima trackingCode unik yang dapat dicek kembali oleh alumni di website publik.",
        ],
        table: {
          headers: ["Status Pipeline", "Warna Badge", "Konfirmasi Modal?", "Tindakan Operator BKK"],
          rows: [
            ["NEW", "Biru / Info", "Tidak", "Berkas lamaran & CV PDF baru masuk dari portal publik"],
            ["REVIEWING", "Kuning / Peringatan", "Tidak", "CV sedang ditinjau oleh tim BKK / HRD mitra"],
            ["INTERVIEW", "Oranye / Aksen", "Tidak", "Kandidat dijadwalkan wawancara; tuliskan jadwal di Catatan Internal"],
            ["ACCEPTED", "Hijau / Sukses", "Ya (Wajib Konfirmasi)", "Kandidat dinyatakan diterima bekerja/PKL"],
            ["REJECTED", "Merah / Bahaya", "Ya (Wajib Konfirmasi)", "Lamaran tidak lolos seleksi; sistem meminta konfirmasi mencegah salah klik"],
          ],
        },
        callouts: [
          {
            tone: "info",
            text: "Dropdown AdminSelect dirender lewat createPortal agar menu status selalu tampil utuh di atas tabel, dan setiap pilihan kritis (ACCEPTED / REJECTED) otomatis memicu Modal Konfirmasi global sebelum request PATCH dikirim ke server.",
          },
        ],
      },
      {
        id: "fitur-ekspor-whatsapp",
        title: "Catatan Internal, WhatsApp & Ekspor CSV",
        steps: [
          "Tombol Catatan pada baris pelamar membuka modal catatan adminNotes untuk menyimpan hasil wawancara.",
          "Tombol WA menormalisasi nomor kandidat secara otomatis ke format wa.me/62... dan membuka percakapan WhatsApp dalam tab baru.",
          "Tombol Unduh CSV mengunduh seluruh rekap pelamar dari GET /api/v1/admin/bkk-applications/export yang sudah dilindungi dari CSV Formula Injection.",
          "Di /admin/interaksi, pantau pesan masuk (/kontak) dengan status UNREAD -> READ -> REPLIED -> ARCHIVED serta tambah logo Mitra Industri (marquee baris 1 atau 2).",
        ],
      },
    ],
  },
  {
    id: "panduan-spmb-keamanan",
    tab: "guide",
    group: "SPMB & Keamanan",
    eyebrow: "Konfigurasi & Audit",
    title: "SPMB, Pengaturan, Operator & Audit",
    subtitle:
      "Mengubah link pendaftaran SPMB, profil kepala sekolah, mengelola akun operator, sesi aktif, dan jejak audit",
    iconName: "megaphone",
    intro:
      "Menu /admin/pengaturan memuat 4 tab utama (Pengaturan, Keamanan & Sesi, Akun Operator, Audit Log) untuk menjaga keakuratan identitas sekolah dan keamanan akses admin.",
    sections: [
      {
        id: "konfigurasi-spmb-identitas",
        title: "Kelompok Pengaturan Utama (SchoolSetting)",
        table: {
          headers: ["Key Pengaturan", "Peran Pengubah", "Data yang Dikontrol"],
          rows: [
            ["spmb_config", "SUPER_ADMIN, SPMB_PANITIA", "academicYear, waveLabel, portalUrl, isOpen (buka/tutup), ctaLabel tombol daftar"],
            ["general_info", "SUPER_ADMIN, SPMB_PANITIA", "schoolName, shortTitle, npsn (20227948), accreditation, principalName, principalPhoto, tagline"],
            ["contact_info", "SUPER_ADMIN, SPMB_PANITIA", "address, phone, whatsapp, whatsappUrl, mapsEmbedUrl, email, operationalHours, sosial media"],
            ["hero_stats & home_stats", "SUPER_ADMIN, SPMB_PANITIA", "Angka tingkat keterserapan alumni, siswa aktif, mitra industri, dan guru bersertifikat"],
          ],
        },
      },
      {
        id: "sesi-operator-audit",
        title: "Manajemen Sesi Perangkat, Akun Operator & Audit Log",
        steps: [
          "Tab Keamanan & Sesi: Ganti kata sandi Anda (minimal 8 karakter) dan pantau semua perangkat yang masih memiliki refresh token aktif. Klik Cabut Sesi pada perangkat asing atau laptop bersama.",
          "Tab Akun Operator (khusus SUPER_ADMIN): Buat operator baru untuk Humas/BKK/SPMB, nonaktifkan akses sementara tanpa menghapus riwayat, atau hapus akun bila diperlukan.",
          "Tab Audit Log: Memeriksa kronologi aktivitas sistem (login sukses/gagal, upload/hapus media, pembaruan pengaturan, penghapusan entitas) lengkap dengan email aktor dan stempel waktu.",
        ],
      },
    ],
  },

  // =========================================================================
  // TAB 2: API REFERENCE (5 HALAMAN TEKNIS LENGKAP & KODE STATUS)
  // =========================================================================
  {
    id: "api-auth-overview",
    tab: "api",
    group: "Fundamen API",
    eyebrow: "Autentikasi & Sesi",
    title: "Auth, JWT Dual-Token & Cookie Sesi",
    subtitle:
      "Arsitektur Bearer Access Token (20 menit), Refresh Token Argon2id HttpOnly Cookie (7 hari), dan brute-force lock",
    iconName: "lock",
    intro:
      "Seluruh endpoint API berada di bawah prefix global /api/v1. Secara default JwtAuthGuard menjaga seluruh route terkecuali controller/handler yang diberi decorator @Public().",
    sections: [
      {
        id: "mekanisme-token-cookie",
        title: "Mekanisme Token, Cookie marhas_rt & Lockout",
        paragraphs: [
          "Password operator dan token refresh di-hash di MySQL dengan Argon2id (memoryCost: 19456, timeCost: 2, parallelism: 1). Kegagalan login 5 kali berturut-turut mengunci akun selama 15 menit dan mencatat AUTH_LOGIN_FAILED ke AuditLog.",
        ],
        table: {
          headers: ["Komponen Keamanan", "Konfigurasi Produksi", "Catatan Implementasi"],
          rows: [
            ["Access Token", "Header Authorization: Bearer <jwt>, TTL 20m", "Disimpan sementara di sessionStorage frontend & memory ref"],
            ["Cookie Refresh Token", "Nama: marhas_rt, HttpOnly, Path=/, TTL 7 hari", "Di NODE_ENV=production memakai sameSite: 'none' dan secure: true untuk Railway lintas subdomain"],
            ["Throttling Global", "ThrottlerModule 120 req / 60 detik per IP", "Memakai trust proxy = 1 untuk membaca IP klien asli di balik proxy"],
            ["Rate Limit Login / Refresh", "/auth/login: 8/60s | /auth/refresh: 20/60s", "Mengembalikan HTTP 429 RATE_LIMIT_EXCEEDED jika dilewati"],
          ],
        },
        codeBlocks: [
          {
            label: "cURL Login & Refresh Session",
            language: "bash",
            code: `# 1. Login dan simpan cookie marhas_rt
curl -i -X POST http://localhost:4000/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"admin@smkmarhas.sch.id","password":"PasswordKuatAnda"}'

# 2. Panggil endpoint admin dengan Bearer token
curl http://localhost:4000/api/v1/admin/dashboard/stats \\
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# 3. Refresh token dengan cookie HttpOnly
curl -X POST http://localhost:4000/api/v1/auth/refresh \\
  --cookie "marhas_rt=<COOKIE_VALUE>" -H "Content-Type: application/json" -d "{}"`,
          },
        ],
      },
      {
        id: "endpoint-auth-list",
        title: "Daftar Lengkap Endpoint /auth",
        endpoints: [
          {
            method: "POST",
            path: "/api/v1/auth/login",
            auth: "@Public() (8 req / 60s)",
            description: "Autentikasi email & password. Mengembalikan accessToken, user, dan Set-Cookie marhas_rt.",
          },
          {
            method: "POST",
            path: "/api/v1/auth/refresh",
            auth: "@Public() (20 req / 60s)",
            description: "Merotasi refresh token dari cookie marhas_rt atau body refreshToken menjadi pasangan baru.",
          },
          {
            method: "POST",
            path: "/api/v1/auth/logout",
            auth: "@Public()",
            description: "Mencabut sesi refresh token aktif pada database dan menghapus cookie marhas_rt.",
          },
          {
            method: "GET",
            path: "/api/v1/auth/me",
            auth: "Bearer JWT",
            description: "Mengambil profil user admin saat ini beserta role dan avatar.",
          },
          {
            method: "PATCH",
            path: "/api/v1/auth/password",
            auth: "Bearer JWT",
            description: "Mengganti password akun aktif (newPassword minimal 8, maksimal 128 karakter).",
          },
          {
            method: "GET",
            path: "/api/v1/auth/sessions",
            auth: "Bearer JWT",
            description: "Daftar sesi AdminSession yang aktif milik akun (ipAddress, userAgent, isCurrent).",
          },
          {
            method: "DELETE",
            path: "/api/v1/auth/sessions/:id",
            auth: "Bearer JWT",
            description: "Mencabut satu sesi perangkat tertentu milik akun yang sedang login.",
          },
        ],
      },
    ],
  },
  {
    id: "api-error-format",
    tab: "api",
    group: "Fundamen API",
    eyebrow: "Kontrak Respons",
    title: "Format Standar & Kode Diagnostik",
    subtitle:
      "Struktur envelope ResponseInterceptor dan sistem pesan dua audiens AllExceptionsFilter (userMessage vs technicalMessage)",
    iconName: "shield",
    intro:
      "Setiap respons API dibungkus seragam agar UI dapat menampilkan pesan ramah dalam bahasa Indonesia kepada pengguna sekaligus menyertakan kode pelacakan bagi teknisi backend.",
    sections: [
      {
        id: "kontrak-json-sukses-error",
        title: "Contoh Payload Sukses vs Error",
        codeBlocks: [
          {
            label: "Envelope Sukses & Error Dual-Audience",
            language: "json",
            code: `// Respons Sukses (ResponseInterceptor)
{
  "success": true,
  "data": { "status": "healthy", "database": "mysql-connected" },
  "timestamp": "2026-12-06T10:00:00.000Z"
}

// Respons Error (AllExceptionsFilter)
{
  "success": false,
  "statusCode": 409,
  "errorCode": "UNIQUE_CONSTRAINT",
  "requestId": "ERR-4F8B1C2D",
  "message": "Data dengan identitas atau slug yang sama sudah terdaftar di sistem.",
  "userMessage": "Data dengan identitas atau slug yang sama sudah terdaftar di sistem.",
  "technicalMessage": "Unique constraint failed on \\"users_email_key\\"",
  "details": { "target": "users_email_key" },
  "path": "/api/v1/admin/users",
  "timestamp": "2026-12-06T10:00:00.000Z"
}`,
          },
        ],
      },
      {
        id: "daftar-error-codes",
        title: "Tabel Lengkap errorCode AllExceptionsFilter",
        table: {
          headers: ["errorCode", "HTTP", "Sumber Exception", "Pesan Pengguna (userMessage)"],
          rows: [
            ["VALIDATION_ERROR", "400", "ValidationPipe / forbidNonWhitelisted", "Diterjemahkan per nama kolom (misal 'Judul minimal terdiri dari 5 karakter.')"],
            ["UNIQUE_CONSTRAINT", "409", "Prisma P2002", "Data dengan identitas atau slug yang sama sudah terdaftar di sistem."],
            ["FOREIGN_KEY_CONSTRAINT", "400", "Prisma P2003", "Referensi data terkait tidak ditemukan atau masih digunakan oleh data lain."],
            ["RECORD_NOT_FOUND", "404", "Prisma P2025", "Data yang diminta tidak ditemukan atau sudah dihapus."],
            ["VALUE_TOO_LONG", "400", "Prisma P2000", "Teks pada salah satu kolom terlalu panjang melebihi kapasitas."],
            ["DATABASE_REQUEST_ERROR", "400", "Prisma Known Request Lainnya", "Permintaan ke basis data tidak dapat diproses."],
            ["RATE_LIMIT_EXCEEDED", "429", "ThrottlerGuard", "Terlalu banyak percobaan dalam waktu singkat. Mohon tunggu 1 menit."],
            ["PAYLOAD_TOO_LARGE", "413", "Multer LIMIT_FILE_SIZE", "Ukuran berkas yang dikirim melebihi batas maksimal server."],
            ["AUTH_UNAUTHORIZED", "401", "JwtAuthGuard / Token Salah", "Sesi masuk Anda telah berakhir atau belum terautentikasi."],
            ["AUTH_FORBIDDEN", "403", "RolesGuard", "Akun Anda tidak memiliki izin untuk melakukan tindakan ini."],
            ["RESOURCE_NOT_FOUND", "404", "NotFoundException / Rute Salah", "Data atau halaman yang diminta tidak ditemukan."],
            ["INTERNAL_SERVER_ERROR", "500", "Error tak tertangani", "Terjadi kendala pada server kami. Silakan coba beberapa saat lagi."],
          ],
        },
        callouts: [
          {
            tone: "tip",
            text: "Pada frontend, fungsi extractErrorDisplay() di lib/api.ts memformat toast error agar userMessage menjadi judul utama dan baris bawah menampilkan errorCode | HTTP statusCode | requestId | technicalMessage.",
          },
        ],
      },
    ],
  },
  {
    id: "api-public-endpoints",
    tab: "api",
    group: "Endpoint Publik",
    eyebrow: "Public API",
    title: "Endpoint Publik, Search & Pelacakan BKK",
    subtitle:
      "Daftar lengkap endpoint @Public() untuk Next.js SSR, portal pengunjung, analitik harian, dan pelamar BKK",
    iconName: "globe",
    intro:
      "Endpoint di bawah modul Health dan PublicController dapat diakses tanpa token JWT. Seluruh input form publik dilindungi ValidationPipe, rate limiting ketat, serta honeypot anti-spam field website.",
    sections: [
      {
        id: "health-agregat-pencarian",
        title: "Health, Agregat Beranda, Search & Analytics",
        endpoints: [
          {
            method: "GET",
            path: "/api/v1/health",
            auth: "Publik",
            description: "Menjalankan SELECT 1 pada MySQL dan mengembalikan status healthy, database mysql-connected, dan uptimeSeconds.",
          },
          {
            method: "GET",
            path: "/api/v1/public/home",
            auth: "Publik (Cache 60s)",
            description: "Agregat data beranda via AppCacheService (settings, programs, pengumuman, prestasi, berita, sarana, galeri, mitra, testimoni, FAQ).",
          },
          {
            method: "GET",
            path: "/api/v1/public/settings",
            auth: "Publik",
            description: "Peta SchoolSetting (general_info, contact_info, spmb_config, hero_stats, home_stats).",
          },
          {
            method: "GET",
            path: "/api/v1/public/sitemap-data",
            auth: "Publik",
            description: "Mengembalikan daftar slug untuk pembuatan sitemap.xml dinamis Next.js.",
          },
          {
            method: "GET",
            path: "/api/v1/public/search",
            auth: "Publik (30 req / 60s)",
            description: "Pencarian lintas modul (?q=kata_kunci) pada berita, pengumuman, prestasi, program, lowongan BKK, dan guru.",
          },
          {
            method: "POST",
            path: "/api/v1/public/analytics/hit",
            auth: "Publik (45 req / 60s)",
            description: "Merekam counter harian metric: 'page_views' | 'news_reads' | 'bkk_views' | 'spmb_clicks'.",
          },
        ],
      },
      {
        id: "katalog-konten-publik",
        title: "Katalog Konten, BKK Apply & Kotak Masuk",
        endpoints: [
          {
            method: "GET",
            path: "/api/v1/public/announcements & /:slugOrId",
            auth: "Publik",
            description: "Pengumuman PUBLISHED yang belum lewat expiresAt (?category=&limit=).",
          },
          {
            method: "GET",
            path: "/api/v1/public/achievements & /:slugOrId",
            auth: "Publik",
            description: "Prestasi siswa PUBLISHED (?level=&year=&programCode=&limit=).",
          },
          {
            method: "GET",
            path: "/api/v1/public/news & /:slugOrId",
            auth: "Publik",
            description: "Berita PUBLISHED (?category=&limit=); endpoint detail otomatis menambah viewsCount.",
          },
          {
            method: "GET",
            path: "/api/v1/public/programs & /:slug",
            auth: "Publik",
            description: "Program keahlian aktif beserta relasi ProgramProject karya siswa.",
          },
          {
            method: "GET",
            path: "/api/v1/public/bkk-jobs & /:slugOrId",
            auth: "Publik",
            description: "Lowongan kerja & magang BKK (?major=&jobType=&status=&q=).",
          },
          {
            method: "POST",
            path: "/api/v1/public/bkk-jobs/:slugOrId/apply",
            auth: "Publik (6 req / 60s)",
            description: "Lamaran multipart/form-data dengan field CV PDF (maks 3 MB magic byte %PDF-) dan honeypot website; mengembalikan trackingCode.",
          },
          {
            method: "GET",
            path: "/api/v1/public/bkk-applications/track",
            auth: "Publik (15 req / 60s)",
            description: "Cek status lamaran menggunakan query ?code=<trackingCode>&whatsapp=<nomor>.",
          },
          {
            method: "GET",
            path: "/api/v1/public/teachers & /:slugOrId",
            auth: "Publik",
            description: "Direktori guru aktif & hierarki orgTier / reportsToId.",
          },
          {
            method: "GET",
            path: "/api/v1/public/facilities | /extracurriculars | /galleries",
            auth: "Publik",
            description: "Sarana (?campus=KAMPUS_1|KAMPUS_2), ekskul aktif, serta galeri (?category=&mediaType=PHOTO|VIDEO).",
          },
          {
            method: "GET",
            path: "/api/v1/public/testimonials | /partners | /faqs",
            auth: "Publik",
            description: "Testimoni aktif, partner industri, dan FAQ sekolah.",
          },
          {
            method: "POST",
            path: "/api/v1/public/inquiries",
            auth: "Publik (6 req / 60s)",
            description: "Mengirim pesan kotak masuk publik dari halaman /kontak (dengan validasi & honeypot website).",
          },
        ],
      },
    ],
  },
  {
    id: "api-admin-crud",
    tab: "api",
    group: "Endpoint Admin",
    eyebrow: "Admin CMS API",
    title: "Endpoint Admin CMS & Aturan DTO",
    subtitle:
      "Referensi lengkap operasi tulis/baca /api/v1/admin/*, izin role, invalidasi cache, dan log audit otomatis",
    iconName: "code",
    intro:
      "Setiap mutasi pada AdminController wajib membawa JWT Bearer token yang valid, melewati whitelist ValidationPipe ketat (properti tidak dikenal ditolak HTTP 400), otomatis membersihkan cache publik, dan menulis baris baru di audit_logs.",
    sections: [
      {
        id: "daftar-admin-publikasi-akademik",
        title: "Modul Publikasi, Akademik & BKK",
        endpoints: [
          {
            method: "GET",
            path: "/api/v1/admin/announcements",
            auth: "Semua Role",
            description: "Daftar semua pengumuman admin; POST / PATCH mendukung semua role, DELETE dibatasi SUPER_ADMIN, HUMAS_EDITOR, SPMB_PANITIA.",
          },
          {
            method: "GET",
            path: "/api/v1/admin/news (+ POST/PATCH/DELETE)",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "CRUD artikel berita lengkap (content HTML disanitasi via sanitizeRichHtml).",
          },
          {
            method: "GET",
            path: "/api/v1/admin/achievements (+ POST/PATCH/DELETE)",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "CRUD prestasi lomba, piagam PDF, dan programId.",
          },
          {
            method: "GET",
            path: "/api/v1/admin/programs & /admin/program-projects",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "PATCH /admin/programs/:id untuk edit jurusan & CRUD /admin/program-projects untuk karya siswa.",
          },
          {
            method: "GET",
            path: "/api/v1/admin/bkk-jobs (+ POST/PATCH/DELETE)",
            auth: "SUPER_ADMIN, BKK_OFFICER",
            description: "Kelola lowongan kerja (major: SEMUA|PPLG|TEKNIK_MESIN, jobType: FULL_TIME|MAGANG_PKL, status: OPEN|CLOSED|DRAFT).",
          },
          {
            method: "GET",
            path: "/api/v1/admin/bkk-applications (+ PATCH/DELETE & /export)",
            auth: "SUPER_ADMIN, BKK_OFFICER",
            description: "Update pipeline pelamar (NEW -> REVIEWING -> INTERVIEW -> ACCEPTED -> REJECTED), adminNotes, serta export CSV.",
          },
        ],
      },
      {
        id: "daftar-admin-profil-layanan-sistem",
        title: "Modul Profil Sekolah, Interaksi & Sistem",
        endpoints: [
          {
            method: "GET",
            path: "/api/v1/admin/teachers | /facilities | /extracurriculars | /galleries",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "CRUD direktori guru/hierarki bagan, sarana KAMPUS_1/2, ekskul, dan galeri PHOTO/VIDEO.",
          },
          {
            method: "GET",
            path: "/api/v1/admin/partners | /testimonials | /faqs",
            auth: "Super + Humas / BKK / SPMB",
            description: "Partners: Super/Humas/BKK. Testimoni & FAQ: Super/Humas/SPMB.",
          },
          {
            method: "GET",
            path: "/api/v1/admin/inquiries (+ PATCH/DELETE)",
            auth: "Baca/Edit: Semua | Hapus: SUPER_ADMIN",
            description: "Kelola status kotak masuk (UNREAD, READ, REPLIED, ARCHIVED) dan internalNotes.",
          },
          {
            method: "PUT",
            path: "/api/v1/admin/settings/:key",
            auth: "GET: Semua | PUT: SUPER_ADMIN, SPMB_PANITIA",
            description: "Memperbarui nilai JSON pengaturan (spmb_config, general_info, contact_info, hero_stats, home_stats).",
          },
          {
            method: "GET",
            path: "/api/v1/admin/users (+ POST/PATCH/DELETE)",
            auth: "Khusus SUPER_ADMIN",
            description: "Membuat akun operator baru (password min 8 karakter, hash Argon2id), ubah role/status aktif, atau hapus operator.",
          },
          {
            method: "GET",
            path: "/api/v1/admin/audit-logs",
            auth: "Semua Role (?limit=)",
            description: "Membaca log audit sistem terurut terbaru.",
          },
        ],
      },
    ],
  },
  {
    id: "api-admin-media-stats",
    tab: "api",
    group: "Media & Statistik",
    eyebrow: "Drive & KPI Endpoint",
    title: "Pustaka Media & Dashboard Stats API",
    subtitle:
      "Spesifikasi upload file aman (Magic Byte + Sharp WebP), paginasi Pustaka Drive, dan struktur KPI /admin/dashboard/stats",
    iconName: "harddrive",
    intro:
      "Modul MediaController (/admin/media) dan endpoint ringkasan /admin/dashboard/stats dirancang agar cepat menggunakan query agregat paralel dan komposisi indeks basis data.",
    sections: [
      {
        id: "endpoint-media-drive",
        title: "Endpoint Pustaka Media (/admin/media)",
        endpoints: [
          {
            method: "POST",
            path: "/api/v1/admin/media/upload",
            auth: "Semua Role (Multipart 'file' + optional 'folder')",
            description: "Mendeteksi magic bytes JPEG/PNG/WebP (maks 5 MB) atau PDF (maks 10 MB). Gambar otomatis dikonversi ke WebP <=1920px q84.",
          },
          {
            method: "GET",
            path: "/api/v1/admin/media",
            auth: "Semua Role (?folder=&limit=)",
            description: "Daftar ringkas aset terbaru hingga maks 100 baris untuk picker modal.",
          },
          {
            method: "GET",
            path: "/api/v1/admin/media/library",
            auth: "Semua Role (?q=&folder=&type=all|image|pdf&skip=&take=)",
            description: "Endpoint utama Drive /admin/pustaka: mengembalikan items, total, hasMore, dan summary (totalFiles, totalBytes, folders).",
          },
          {
            method: "DELETE",
            path: "/api/v1/admin/media/:id",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "Menghapus file fisik di storage/uploads/ serta catatan MediaAsset dan menulis audit MEDIA_DELETE.",
          },
        ],
      },
      {
        id: "kontrak-dashboard-stats",
        title: "Struktur Payload GET /api/v1/admin/dashboard/stats",
        codeBlocks: [
          {
            label: "Contoh Respons /admin/dashboard/stats",
            language: "json",
            code: `{
  "kpis": {
    "totalPublishedEntities": 92,
    "announcementsCount": 5,
    "achievementsCount": 8,
    "newsCount": 6,
    "programsCount": 2,
    "projectsCount": 6,
    "openJobsCount": 6,
    "totalApplicationsCount": 14,
    "newApplicationsCount": 3,
    "teachersCount": 42,
    "facilitiesCount": 8,
    "extracurricularsCount": 6,
    "galleriesCount": 12,
    "partnersCount": 10,
    "testimonialsCount": 4,
    "faqsCount": 6,
    "unreadInquiriesCount": 2,
    "mediaCount": 34,
    "totalMediaBytes": 8421090,
    "pendingReviewCount": 5,
    "draftOrPausedCount": 0,
    "moduleReadinessPct": 95,
    "totalNewsViews": 1420
  },
  "moduleReadiness": {
    "readinessPct": 95,
    "totalEntities": 97,
    "segments": [
      { "key": "perhatian", "label": "Perlu Tindak Lanjut", "count": 5 },
      { "key": "publikasi", "label": "Publikasi Aktif", "count": 19 },
      { "key": "karier", "label": "BKK & Industri", "count": 22 },
      { "key": "profil", "label": "Profil & Akademik", "count": 51 }
    ]
  },
  "dailyAnalytics": [
    { "date": "2026-12-06", "pageViews": 120, "newsReads": 42, "bkkViews": 18, "spmbClicks": 9 }
  ]
}`,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // TAB 3: PANDUAN TEKNISI (5 HALAMAN ARSITEKTUR, DB, ENV, RAILWAY, VPS)
  // =========================================================================
  {
    id: "tech-architecture",
    tab: "tech",
    group: "Arsitektur & Stack",
    eyebrow: "System Architecture",
    title: "Arsitektur Monorepo & Stack Teknologi",
    subtitle:
      "Spesifikasi dependensi persis Frontend Next.js 16 dan Backend NestJS 11 serta lapisan proteksi keamanan",
    iconName: "wrench",
    intro:
      "Repositori dikelola sebagai dua paket terpisah (frontend dan backend) dengan root package.json menggunakan concurrently (^10.0.7) dan cross-env (^10.1.0) untuk orkestrasi lokal.",
    sections: [
      {
        id: "rincian-package-versi",
        title: "Versi Paket Utama Terpasang",
        table: {
          headers: ["Lapisan", "Teknologi & Versi", "Peran Utama"],
          rows: [
            ["Frontend Core", "next 16.4.6, react 19.3.0, typescript 5", "App Router SSR, Cache Components (cacheComponents: true), AVIF/WebP image optimization"],
            ["UI & Visualisasi", "tailwindcss 4.3.3, shadcn/ui (new-york), recharts ^3.11.3, lucide-react ^1.80.0, lightswind ^3.2.5", "Antarmuka editorial, grafik donat c-chart-21, portal dropdown AdminSelect & marquee mitra"],
            ["Backend Core", "@nestjs/* ^11.0.1, @prisma/client ^6.6.0", "REST API modular (/api/v1), DI guards, DTO validation pipe, Prisma ORM MySQL 8.0"],
            ["Keamanan & Media", "argon2 ^0.45.2, helmet ^8.3.0, sharp ^0.35.6", "Password hashing Argon2id, HTTP security headers, konversi WebP otomatis"],
          ],
        },
      },
      {
        id: "security-headers-frontend-backend",
        title: "Header Keamanan & Proteksi Lintas Origin",
        paragraphs: [
          "Frontend (next.config.ts & vercel.json) menonaktifkan X-Powered-By (poweredByHeader: false) dan mengirim X-Content-Type-Options: nosniff, X-Frame-Options: SAMEORIGIN, serta Referrer-Policy: strict-origin-when-cross-origin.",
          "Backend (src/main.ts) memakai helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }) agar gambar statis /uploads/* dapat dirender dari domain frontend yang berbeda.",
        ],
      },
    ],
  },
  {
    id: "tech-database-schema",
    tab: "tech",
    group: "Basis Data",
    eyebrow: "Prisma & MySQL 8.0",
    title: "Skema 21 Model, Indeks & 7 Migrasi",
    subtitle:
      "Pemetaan lengkap seluruh model tabel di backend/prisma/schema.prisma, indeks performa, dan riwayat migrasi",
    iconName: "database",
    intro:
      "Skema Prisma mendefinisikan 21 model relasional MySQL dengan 13 enum dan indeks komposit yang dioptimalkan melalui 7 file migrasi berurutan.",
    sections: [
      {
        id: "daftar-21-model-prisma",
        title: "21 Model Prisma MySQL",
        table: {
          headers: ["Domain", "Model Prisma", "Tabel MySQL", "Indeks Utama"],
          rows: [
            ["Autentikasi", "User, AdminSession, AuditLog", "users, admin_sessions, audit_logs", "[role, isActive], [revokedAt, expiresAt], [refreshTokenHash], [createdAt]"],
            ["Media Drive", "MediaAsset", "media_assets", "[createdAt], [folder, createdAt], [mimeType, createdAt]"],
            ["Publikasi", "Announcement, NewsArticle, Achievement", "announcements, news_articles, achievements", "[status, isPinned, publishedAt], [status, expiresAt, publishedAt], [status, publishedAt]"],
            ["Akademik", "Program, ProgramProject", "programs, program_projects", "[isActive, sortOrder], [programId, sortOrder]"],
            ["BKK", "IndustryPartner, BkkJob, BkkApplication", "industry_partners, bkk_jobs, bkk_applications", "[status, createdAt], [status, major, jobType], [jobId, status]"],
            ["Profil", "TeacherStaff, Facility, Extracurricular, GalleryItem", "teachers_staff, facilities, extracurriculars, gallery_items", "[isActive, orgTier, sortOrder], [isActive, campus, sortOrder]"],
            ["Layanan", "Testimonial, Faq, ContactInquiry, SchoolSetting, AnalyticsEventDaily", "testimonials, faqs, contact_inquiries, school_settings, analytics_events_daily", "[status, createdAt], @@unique([eventDate, metricKey])"],
          ],
        },
      },
      {
        id: "daftar-7-migrasi-prisma",
        title: "7 Migrasi Terverifikasi (backend/prisma/migrations)",
        steps: [
          "20261129175328_init_smk_marhas: Tabel inti user, sesi, audit, media, pengumuman, jurusan, prestasi, berita, BKK, guru, sarana, galeri, testimoni, FAQ, kontak, pengaturan.",
          "20261204132400_phase2_zero_gap_upgrades: Penambahan fitur & pelacakan lanjutan.",
          "20261204150000_phase3_visual_overhaul: Penyesuaian skema konten visual.",
          "20261205003000_facility_campus_and_gallery_video: Penambahan campus KAMPUS_1/2 dan video_url pada galeri.",
          "20261206101000_teacher_hierarchy_biodata: Penambahan orgTier, reportsToId, nipNuptk, biodata lengkap guru.",
          "20261206124500_announcement_image_url: Penambahan kolom poster image_url pada pengumuman.",
          "20261206142000_performance_indexes: Penambahan 9 indeks komposit untuk kueri sesi, pengumuman kadaluwarsa, BKK, media, berita, dan audit.",
        ],
      },
    ],
  },
  {
    id: "tech-local-env",
    tab: "tech",
    group: "Environment & Lokal",
    eyebrow: "Setup & Validasi",
    title: "Setup Lokal & Aturan env.validation.ts",
    subtitle:
      "Template environment backend/frontend dan aturan ketat startup NestJS agar tidak terjadi salah konfigurasi rahasia",
    iconName: "settings",
    intro:
      "Backend memvalidasi variabel lingkungan segera saat bootstrap lewat validateEnv di backend/src/config/env.validation.ts. Jika aturan gagal, aplikasi menolak berjalan dengan pesan error eksplisit.",
    sections: [
      {
        id: "aturan-env-backend-frontend",
        title: "Variabel Wajib & Batasan Validasi",
        table: {
          headers: ["Variabel", "Lokasi", "Aturan Validasi / Default"],
          rows: [
            ["DATABASE_URL", "backend/.env", "Wajib diawali 'mysql://' (contoh: mysql://user:pass@127.0.0.1:3306/smk_marhas_db)"],
            ["JWT_ACCESS_SECRET & JWT_REFRESH_SECRET", "backend/.env", "Masing-masing wajib min 32 karakter dan TIDAK BOLEH SAMA"],
            ["CORS_ORIGINS", "backend/.env", "Daftar origin frontend dipisahkan koma tanpa trailing slash"],
            ["UPLOAD_DIR, MAX_IMAGE_SIZE_MB, MAX_DOC_SIZE_MB", "backend/.env", "Default: ./storage/uploads, 5 MB (gambar), 10 MB (PDF)"],
            ["PUBLIC_BACKEND_URL", "backend/.env", "Default http://localhost:4000; di produksi wajib HTTPS domain backend"],
            ["NEXT_PUBLIC_API_URL & NEXT_PUBLIC_BACKEND_ORIGIN", "frontend/.env.local", "Di-bake saat next build; wajib menunjuk URL backend publik"],
            ["INTERNAL_API_URL", "frontend/.env.local (Opsional)", "URL jaringan privat/loopback khusus Server-Side Rendering Next.js"],
          ],
        },
        codeBlocks: [
          {
            label: "Perintah Setup & Seed Lokal",
            language: "bash",
            code: `# 1. Install seluruh dependensi (frontend memakai .npmrc legacy-peer-deps=true)
npm install
npm install --prefix backend
npm install --prefix frontend

# 2. Migrasi & seed database MySQL
cd backend
npx prisma migrate deploy
npx prisma db seed
cd ..

# 3. Jalankan dev atau build + start produksi lokal
npm run build
npm run start:prod`,
          },
        ],
      },
    ],
  },
  {
    id: "tech-railway-deploy",
    tab: "tech",
    group: "Deployment",
    eyebrow: "Railway Cloud PaaS",
    title: "Panduan Deploy Produksi ke Railway",
    subtitle:
      "Konfigurasi 2 service terpisah (backend & frontend) + 1 MySQL + Volume persisten /app/storage/uploads",
    iconName: "server",
    intro:
      "Repositori sudah menyertakan backend/railway.json dan frontend/railway.json dengan builder RAILPACK agar Railway mengenali build command, start command, dan healthcheck path secara otomatis.",
    sections: [
      {
        id: "langkah-deploy-railway",
        title: "Checklist Deploy 2 Service + MySQL di Railway",
        steps: [
          "1. Buat Project Railway -> Tambahkan database MySQL.",
          "2. Tambah Service 1 (Root Directory: backend): Railway otomatis memakai backend/railway.json (build: npm run build, start: npm run start:railway yang menjalankan prisma migrate deploy && node dist/main, healthcheck: /api/v1/health).",
          "3. WAJIB pasang Railway Volume pada Service backend dengan Mount Path: /app/storage/uploads, lalu set UPLOAD_DIR=/app/storage/uploads agar foto/PDF tidak hilang saat redeploy.",
          "4. Set Env Backend: DATABASE_URL=${{MySQL.MYSQL_URL}}, NODE_ENV=production, JWT_ACCESS_SECRET (64 hex), JWT_REFRESH_SECRET (64 hex berbeda), PUBLIC_BACKEND_URL=https://<backend>.up.railway.app, CORS_ORIGINS=https://<frontend>.up.railway.app.",
          "5. Jalankan `npx prisma db seed` satu kali via Railway CLI atau shell backend.",
          "6. Tambah Service 2 (Root Directory: frontend): Set NEXT_PUBLIC_API_URL, NEXT_PUBLIC_BACKEND_ORIGIN, dan NEXT_PUBLIC_SITE_URL, lalu Redeploy kedua service bila domain berubah.",
        ],
        callouts: [
          {
            tone: "tip",
            text: "Gunakan INTERNAL_API_URL=http://<nama-service-backend>.railway.internal:8080/api/v1 pada frontend jika ingin request SSR metadata & beranda berjalan lewat private network Railway yang lebih cepat.",
          },
        ],
      },
    ],
  },
  {
    id: "tech-vps-troubleshooting",
    tab: "tech",
    group: "Operasional VPS",
    eyebrow: "VPS, Backup & Debug",
    title: "Deploy VPS, Backup Harian & Troubleshooting",
    subtitle:
      "Nginx reverse proxy, SSL Certbot, PM2 ecosystem.config.cjs, otomasi cron backup-mysql.sh, dan diagnosa error",
    iconName: "wrench",
    intro:
      "Selain Railway, proyek siap dijalankan di VPS Ubuntu 22.04/24.04 menggunakan Nginx reverse proxy, MySQL user lokal terbatas, PM2, dan skrip backup otomatis 14 hari.",
    sections: [
      {
        id: "vps-nginx-pm2-backup",
        title: "Ringkasan VPS & Skrip Backup Otomatis",
        paragraphs: [
          "Pada VPS, Nginx melayani path /api/ ke port 4000, /uploads/ langsung ke disk dengan header immutable 365 hari, dan / ke Next.js port 3000. PM2 backend dikonfigurasi di backend/ecosystem.config.cjs.",
          "Skrip produksi scripts/backup-mysql.sh melakukan dump terkompresi MySQL 8.0 sekaligus mengarsipkan backend/storage/uploads/ dengan retensi otomatis 14 hari (disarankan dijadwalkan pukul 02:00 WIB lewat crontab).",
        ],
        codeBlocks: [
          {
            label: "Cron Backup Harian VPS (pukul 02:00 WIB)",
            language: "bash",
            code: `chmod +x /var/www/Company_Profile_Marhas/scripts/backup-mysql.sh
0 2 * * * /var/www/Company_Profile_Marhas/scripts/backup-mysql.sh >> /var/log/marhas-backup.log 2>&1`,
          },
        ],
      },
      {
        id: "matriks-troubleshooting-teknisi",
        title: "Matriks Troubleshooting Teknisi",
        table: {
          headers: ["Gejala", "Akar Masalah", "Langkah Perbaikan"],
          rows: [
            ["Backend gagal startup sebelum listen()", "env.validation.ts menolak DATABASE_URL non-mysql:// atau secret < 32 karakter / sama", "Generate 2 secret berbeda dengan `openssl rand -hex 32` dan cek DATABASE_URL"],
            ["Login sukses lalu kembali ke /admin/login saat reload", "Cookie marhas_rt diblokir karena CORS_ORIGINS salah atau backend tidak memakai HTTPS di NODE_ENV=production", "Pastikan CORS_ORIGINS berisi URL persis frontend dan gunakan HTTPS di Railway"],
            ["npm install gagal di frontend", "Konflik peer dependency React 19 jika --legacy-peer-deps diabaikan", "Pastikan file frontend/.npmrc berisi `legacy-peer-deps=true` tetap ada"],
            ["Gambar upload 404 setelah redeploy Railway", "Railway Volume belum di-mount ke /app/storage/uploads", "Mount Railway Volume ke /app/storage/uploads dan sesuaikan UPLOAD_DIR"],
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
        lines.push(`### ${cb.label}`, `\`\`\`${cb.language}`, cb.code, "\`\`\`", "");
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
