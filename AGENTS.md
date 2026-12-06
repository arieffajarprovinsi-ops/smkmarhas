# AGENTS.md - Mandatory AI Engineering & Schema Governance Rules

Dokumen ini adalah **aturan permanen (Golden Rules)** yang WAJIB dibaca dan dipatuhi oleh setiap AI Agent maupun developer sebelum membuat atau mengubah fitur apa pun di monorepo **SMK Marhas Margahayu**.

## 1. Sumber Memori Utama Proyek (Wajib Baca Agar Tidak Lupa)

Sebelum memodifikasi arsitektur, model database, endpoint API, atau komponen UI, periksa dokumen referensi di folder `docs/`:
- [`docs/PROJECT_AI_KNOWLEDGE_BASE.md`](./docs/PROJECT_AI_KNOWLEDGE_BASE.md): Peta memori menyeluruh seluruh proyek (arsitektur, 22 model Prisma, 13 enum, 8 migrasi, semua route publik & `/admin/*`, komponen UI, konteks state, keamanan, dan deployment).
- [`docs/OPENAPI_SCHEMA_CATALOG.md`](./docs/OPENAPI_SCHEMA_CATALOG.md): Katalog skema ala OpenAPI 3.1 / Swagger untuk **setiap fitur, setiap model entitas, setiap DTO request, dan setiap endpoint API**.
- [`TECHNICAL_DOCUMENTATION.md`](./TECHNICAL_DOCUMENTATION.md): Resep coding standar & playbook penanganan insiden.

## 2. Aturan Wajib Skema OpenAPI / Swagger (Zero Undocumented Feature Rule)

**Setiap fitur, modul, form, tabel database, dan endpoint API WAJIB memiliki skema eksplisit ala OpenAPI / Swagger.**
Setiap kali Anda menambah atau mengubah fitur maupun endpoint API, Anda **WAJIB** memperbarui keempat titik berikut secara sinkron dalam satu pekerjaan:
1. **Validasi DTO Backend (`class-validator`)**: Daftarkan tipe, batas panjang (`@MinLength`, `@MaxLength`), opsionalitas (`@IsOptional`), dan enum (`@IsEnum`) karena `ValidationPipe` memakai `whitelist: true` dan `forbidNonWhitelisted: true`.
2. **Spesifikasi Live OpenAPI 3.1 (`backend/src/modules/docs/openapi.spec.ts`)**: Pastikan endpoint dan komponen skema terdaftar di `GET /api/v1/docs/openapi.json`.
3. **UI Schema Inspector (`/admin/panduan` - `frontend/lib/admin-docs-data.ts`)**: Cantumkan `parameters`, `requestBody` schema, dan `responseSchema` pada dokumentasi interaktif admin.
4. **Katalog Markdown (`docs/OPENAPI_SCHEMA_CATALOG.md` & `docs/PROJECT_AI_KNOWLEDGE_BASE.md`)**: Perbarui dokumentasi `.md` di folder `docs/` agar konteks AI selalu mutakhir 100%.

## 3. Aturan Ketat UI, UX, dan Kode (Invariants)

1. **Dilarang Keras Memakai Em-Dash (`\u2014`)**: Jangan pernah menulis karakter *em-dash* di komponen UI, pesan error, seed database, maupun file `.md`. Gunakan tanda hubung biasa (`-`) atau struktur kalimat langsung.
2. **Konfirmasi Wajib untuk Aksi Kritis**: Dilarang menggunakan `window.confirm` atau `alert` bawaan browser. Selalu gunakan `await confirmAction({ title, description, confirmLabel, tone })` dari `useAdmin()` untuk penghapusan data atau perubahan status penting (seperti `ACCEPTED` / `REJECTED` pada pelamar BKK).
3. **Dropdown Portal Modern**: Jangan menggunakan `<select>` HTML mentah di halaman admin atau filter utama. Gunakan `AdminSelect` (`frontend/components/admin/AdminSelect.tsx`) berbasis `createPortal` agar panel opsi tidak pernah terpotong container tabel/modal.
4. **Pesan Error Dua Audiens (`Dual-Audience Error`)**:
   - Pengguna depan melihat kalimat Bahasa Indonesia yang sopan dan jelas (`userMessage`).
   - Admin/teknisi backend melihat rincian diagnostik (`errorCode | HTTP Status | requestId ERR-XXXX | technicalMessage`) melalui `AllExceptionsFilter` dan `extractErrorDisplay()`.
5. **Cache Invalidation & Audit Trail**: Setiap mutasi tulis di `AdminCmsService` wajib memanggil `this.afterWrite(...)` (atau `cache.invalidateAllPublic()` + `audit.record(...)`).
6. **Penyimpanan Media & Dokumen `.md`**: Semua upload berkas gambar (auto-WebP via `sharp`), PDF, maupun dokumentasi `.md` wajib melewati konfigurasi `UPLOAD_DIR` (mount `/app/storage/uploads` pada Railway Volume) agar persisten saat redeploy.
7. **Database Production Safety**: Dilarang menjalankan `prisma migrate reset` atau `db push --accept-data-loss` pada database produksi. Gunakan migrasi bertahap di `backend/prisma/migrations/` dan `prisma migrate deploy`.
