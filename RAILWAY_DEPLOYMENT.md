# Panduan Deploy ke Railway (Frontend + Backend + MySQL)

Repositori ini terdiri dari dua service terpisah (`backend` NestJS + Prisma MySQL, dan `frontend` Next.js 16) yang dideploy sebagai **2 service + 1 database MySQL** dalam 1 project Railway.

---

## Arsitektur di Railway

1. **MySQL Database** (`MySQL` plugin dari Railway)
2. **Backend Service** (`Root Directory`: `backend`, config: `backend/railway.json`)
3. **Frontend Service** (`Root Directory`: `frontend`, config: `frontend/railway.json`)

---

## Langkah 1 - Buat Project & Database MySQL

1. Buka Railway -> **New Project** -> **Deploy from GitHub repo** (atau upload CLI `railway up`).
2. Tambahkan **Database -> MySQL** ke dalam project.
3. Railway akan menyediakan variabel koneksi seperti `MYSQL_URL` / `DATABASE_URL` pada service MySQL.

---

## Langkah 2 - Deploy Service Backend (`backend`)

1. Tambahkan service dari repo yang sama, lalu atur **Settings -> Source -> Root Directory** ke `backend`.
2. Konfigurasi build & start otomatis terbaca dari `backend/railway.json`:
   - **Build Command**: `npm run build` (`prisma generate && nest build`)
   - **Start Command**: `npm run start:railway` (`prisma migrate deploy && node dist/main`)
   - **Healthcheck Path**: `/api/v1/health`
3. Tambahkan **Railway Volume** pada service `backend`:
   - **Mount Path**: `/app/storage/uploads`
   - Tujuannya agar file media yang diunggah admin lewat `/admin/pengaturan` atau `/admin/berita` tidak hilang saat redeploy.
4. Set **Environment Variables** pada service `backend`:

```env
NODE_ENV=production
API_PREFIX=api/v1
DATABASE_URL=${{MySQL.MYSQL_URL}}

# Generate 2 secret acak berbeda minimal 32-64 karakter (misal: openssl rand -hex 32)
JWT_ACCESS_SECRET=<ISI_64_KARAKTER_HEX_ACAK>
JWT_REFRESH_SECRET=<ISI_64_KARAKTER_HEX_ACAK_BERBEDA>
JWT_ACCESS_EXPIRES_IN=20m
JWT_REFRESH_EXPIRES_DAYS=7

# Origin frontend Railway + custom domain (pisahkan koma, tanpa spasi)
CORS_ORIGINS=https://<frontend-domain>.up.railway.app

# Harus sama dengan Mount Path Railway Volume
UPLOAD_DIR=/app/storage/uploads
MAX_IMAGE_SIZE_MB=5
MAX_DOC_SIZE_MB=10

# URL publik backend (generate domain publik di Settings -> Networking)
PUBLIC_BACKEND_URL=https://<backend-domain>.up.railway.app

# Akun Super Admin awal untuk seed pertama kali
INITIAL_ADMIN_EMAIL=admin@smkmarhas.sch.id
INITIAL_ADMIN_PASSWORD=<GantiPasswordAdminKuat#2027!>
INITIAL_ADMIN_NAME=Super Admin SMK Marhas
```

5. Generate **Public Domain** di `Settings -> Networking` untuk mendapatkan `https://<backend-domain>.up.railway.app`.
6. **Seed Database (sekali saja setelah deploy pertama berhasil):**
   Jalankan melalui Railway CLI atau terminal service backend:
   ```bash
   npx prisma db seed
   ```
   *(Catatan: `prisma migrate deploy` sudah berjalan otomatis setiap startup melalui `npm run start:railway`.)*

---

## Langkah 3 - Deploy Service Frontend (`frontend`)

1. Tambahkan service kedua dari repo yang sama, lalu atur **Settings -> Source -> Root Directory** ke `frontend`.
2. Konfigurasi build & start otomatis terbaca dari `frontend/railway.json`:
   - **Build Command**: `npm run build` (`next build`)
   - **Start Command**: `npm run start` (`next start`, otomatis membaca `PORT` dari Railway)
   - **Healthcheck Path**: `/`
3. Generate **Public Domain** di `Settings -> Networking` untuk mendapatkan `https://<frontend-domain>.up.railway.app`.
4. Set **Environment Variables** pada service `frontend`:

```env
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://<backend-domain>.up.railway.app/api/v1
NEXT_PUBLIC_BACKEND_ORIGIN=https://<backend-domain>.up.railway.app
NEXT_PUBLIC_SITE_URL=https://<frontend-domain>.up.railway.app

# Opsional: internal private networking Railway untuk SSR yang lebih cepat
# INTERNAL_API_URL=http://<nama-service-backend>.railway.internal:8080/api/v1
```

5. Pastikan variabel `CORS_ORIGINS` di service `backend` sudah mencantumkan `https://<frontend-domain>.up.railway.app` (atau custom domain sekolah `https://smkmarhas.sch.id`), lalu redeploy `backend` dan `frontend` agar variabel `NEXT_PUBLIC_*` ter-bake saat `next build`.

---

## Catatan Keamanan & Produksi

- **Refresh Cookie Lintas Subdomain (`*.up.railway.app`)**: Refresh token admin (`marhas_rt`) otomatis memakai `SameSite=None; Secure; HttpOnly` saat `NODE_ENV=production` agar login/refresh di panel `/admin` tetap berjalan di domain Railway yang berbeda antara frontend dan backend.
- **Security Headers**: `frontend/next.config.ts` sudah menyertakan `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, dan `Referrer-Policy: strict-origin-when-cross-origin`; backend juga dilindungi `helmet`, rate limiter (`120 req/60s`), `ValidationPipe` (`whitelist` + `forbidNonWhitelisted`), serta sanitasi HTML.
- **Port Dinamis**: Baik NestJS (`process.env.PORT`) maupun `next start` menghormati port yang di-inject oleh Railway secara otomatis.
