# SMK Marhas Margahayu - Official School Portal & Admin CMS Monorepo

Monorepo aplikasi web resmi **SMK Marhas Margahayu Bandung (SMK Pusat Keunggulan)** yang menggabungkan portal publik interaktif berkecepatan tinggi dengan panel administrasi terpadu (CMS, Bursa Kerja Khusus, Pustaka Media, dan Analitik Sekolah).

Dibangun dengan arsitektur terpisah antara **Frontend (Next.js 16 + React 19)** dan **Backend API (NestJS 11 + Prisma ORM + MySQL 8.0)** yang siap di-deploy ke **Railway** maupun **VPS**.

---

## Ringkasan Teknologi

### Frontend (`/frontend`)
- **Framework**: Next.js `16.4.6` (App Router, Turbopack, Cache Components) & React `19.3.0`
- **Bahasa & Styling**: TypeScript `^5`, Tailwind CSS `4.3.3`, pola komponen shadcn/ui
- **Visualisasi & Animasi**: `recharts` (`3.11.3`), `framer-motion`, `lucide-react`
- **Fitur Utama**:
  - Halaman publik dinamis: Beranda, Visi & Misi, Jurusan (`PPLG` & `Teknik Mesin`), Struktur Organisasi & Profil Guru/Staf (`/guru-staf` & `/guru-staf/[slug]`), Fasilitas, Ekstrakurikuler, Galeri Foto & Video, Berita, Pengumuman, Prestasi, Bursa Kerja Khusus + Pelacakan Lamaran (`/bursa-kerja`), serta Kontak.
  - Admin Workspace (`/admin`): Dashboard analitik real-time (termasuk donut chart kesiapan modul sekolah), manajemen Berita, Pengumuman, Prestasi, Jurusan & Karya Siswa, BKK & Pipeline Pelamar, Profil & Sarana Sekolah, Interaksi & Mitra, Pengaturan Sistem/Sesi/Audit Log, serta **Pustaka Media (`/admin/pustaka`)** bergaya Google Drive.
  - UX terstandar: Combobox portal kustom (`AdminSelect`, `EditorialSelect`) bebas clipping `overflow-hidden`, modal konfirmasi terpusat untuk status penting & penghapusan data, serta skeleton loading dan lazy-loading gambar.

### Backend (`/backend`)
- **Framework**: NestJS `11` & TypeScript `5.7`
- **Database & ORM**: MySQL 8.0 dengan Prisma ORM `6.6.0` (terindeks untuk kueri katalog, audit log, media, dan sesi)
- **Keamanan & Media**: `helmet`, `@nestjs/throttler` (`120 req / 60s`), `class-validator` (`whitelist` & `forbidNonWhitelisted`), hash kata sandi `argon2`, JWT Dual-Token (`accessToken` + refresh cookie `httpOnly`), magic-byte upload inspection, konversi WebP otomatis dengan `sharp`, serta sanitasi HTML berbasis allowlist.

---

## Struktur Direktori

```text
Company_Profile_Marhas/
├── backend/                     # Layanan REST API NestJS + Prisma
│   ├── prisma/
│   │   ├── migrations/          # Riwayat migrasi MySQL terversi
│   │   ├── schema.prisma        # Skema relasional & index database
│   │   └── seed.ts              # Data awal portal, guru/staf, BKK, & admin
│   ├── src/
│   │   ├── common/              # Exception filter, guards, interceptors, sanitize & slug utils
│   │   ├── config/              # Validasi environment startup
│   │   └── modules/
│   │       ├── admin/           # Endpoint CMS terproteksi RBAC & KPI dashboard
│   │       ├── auth/            # Autentikasi dual-token, sesi perangkat, & RBAC
│   │       ├── health/          # Healthcheck API & konektivitas MySQL
│   │       ├── media/           # Upload aman, konversi WebP, & library Pustaka Media
│   │       └── public/          # Endpoint publik ter-cache untuk portal sekolah
│   ├── railway.json             # Konfigurasi build/start/healthcheck Railway backend
│   └── .env.example             # Template environment backend
│
├── frontend/                    # Aplikasi web Next.js App Router
│   ├── app/                     # Route publik & workspace /admin
│   ├── components/              # Komponen UI publik, shadcn/ui charts, & modul admin
│   ├── lib/                     # Klien API terstruktur, admin context, & utilitas
│   ├── public/images/           # Aset statis, logo, & potret guru/staf WebP
│   ├── next.config.ts           # Konfigurasi Next.js & HTTP security headers
│   ├── railway.json             # Konfigurasi build/start/healthcheck Railway frontend
│   └── .env.example             # Template environment frontend
│
├── scripts/
│   └── backup-mysql.sh          # Skrip utilitas backup MySQL
├── package.json                 # Skrip monorepo terpusat (concurrently)
├── RAILWAY_DEPLOYMENT.md        # Panduan deploy 2 service + MySQL ke Railway
└── VPS_DEPLOYMENT.md            # Panduan deploy ke VPS Linux + Nginx + PM2
```

---

## Arsitektur Keamanan & Manajemen Error

- **Autentikasi & RBAC**: 4 tingkat peran operator (`SUPER_ADMIN`, `HUMAS_EDITOR`, `BKK_OFFICER`, `SPMB_PANITIA`) dengan refresh token tersimpan aman sebagai hash di database dan sesi perangkat yang dapat dicabut sewaktu-waktu.
- **Cookie Lintas Subdomain Produksi**: Cookie refresh (`marhas_rt`) menggunakan `httpOnly`, serta `SameSite=None; Secure` saat `NODE_ENV=production` agar autentikasi admin tetap berjalan lancar saat frontend dan backend di-hosting di subdomain berbeda.
- **Penanganan Error Ganda (`AllExceptionsFilter`)**:
  - **Untuk Pengguna Publik**: Pesan error berbahasa Indonesia yang ramah, ringkas, dan tidak membocorkan detail internal/stack trace (`userMessage` & `errors`).
  - **Untuk Backend & Operator Admin**: Menyertakan `errorCode`, `requestId` (`ERR-...`), `technicalMessage`, `details`, dan logging server terstruktur untuk pelacakan cepat.
- **HTTP Security Headers**: Aktif di level backend (`helmet`) dan frontend (`next.config.ts`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`).

---

## Panduan Menjalankan Secara Lokal

### Prasyarat
- **Node.js** >= 20 LTS & npm
- **MySQL 8.0** aktif secara lokal

### 1. Instalasi Dependensi
Jalankan pada masing-masing direktori (root, backend, dan frontend):

```bash
npm install
npm --prefix backend install
npm --prefix frontend install
```

### 2. Konfigurasi Environment
Salin template `.env.example` menjadi `.env` pada `backend` dan `frontend`:

- `backend/.env` (lihat [backend/.env.example](backend/.env.example)): isi `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` (minimal 32 karakter acak berbeda), `CORS_ORIGINS`, serta kredensial `INITIAL_ADMIN_*`.
- `frontend/.env` (lihat [frontend/.env.example](frontend/.env.example)):
  ```env
  NEXT_PUBLIC_API_URL="http://localhost:4000/api/v1"
  NEXT_PUBLIC_BACKEND_ORIGIN="http://localhost:4000"
  NEXT_PUBLIC_SITE_URL="http://localhost:3000"
  ```

### 3. Migrasi & Seed Database
```bash
cd backend
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

### 4. Jalankan Mode Development / Production
Dari root direktori proyek:

```bash
# Development (Frontend port 3000 & Backend port 4000 bersamaan)
npm run dev

# Build kedua layanan
npm run build

# Jalankan mode produksi lokal
npm run start:prod
```

---

## Skrip Tersedia

| Lokasi | Perintah | Fungsi |
| :--- | :--- | :--- |
| Root | `npm run dev` | Menjalankan frontend & backend dalam mode dev secara paralel |
| Root | `npm run build` | Membangun production bundle frontend & backend |
| Root | `npm run lint` | Menjalankan ESLint di frontend dan backend |
| Root | `npm run start:prod` | Menjalankan build produksi frontend (3000) & backend (4000) |
| Backend | `npm run start:railway` | Menjalankan `prisma migrate deploy` lalu menyalakan `node dist/main` |
| Backend | `npm run prisma:seed` | Mengisi database awal (idempoten untuk admin & data sekolah) |

---

## Deployment

- **Railway (Direkomendasikan untuk Cloud PaaS)**: Ikuti panduan langkah demi langkah pada [RAILWAY_DEPLOYMENT.md](RAILWAY_DEPLOYMENT.md) (setup 2 service Root Directory `backend` & `frontend`, plugin MySQL, dan Railway Volume di `/app/storage/uploads`).
- **VPS / Server Mandiri**: Lihat [VPS_DEPLOYMENT.md](VPS_DEPLOYMENT.md).

---

## Lisensi & Kepemilikan

Proyek ini dikembangkan untuk kebutuhan portal resmi informasi, layanan Bursa Kerja Khusus (BKK), dan administrasi konten **SMK Marhas Margahayu**.
