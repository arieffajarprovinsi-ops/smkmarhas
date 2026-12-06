# Direktori Dokumentasi Teknis & Memori AI (`docs/`)

Folder `docs/` menyimpan pusat pengetahuan lengkap (*Single Source of Truth*) bagi **AI Agent, Developer, Teknisi Sekolah, dan Integrator API** pada proyek **SMK Marhas Margahayu**.

| Dokumen | Fungsi Utama |
| :--- | :--- |
| [`PROJECT_AI_KNOWLEDGE_BASE.md`](./PROJECT_AI_KNOWLEDGE_BASE.md) | **Memori Induk Proyek untuk AI & Engineer**: Arsitektur monorepo, aturan wajib, daftar seluruh file, 22 model Prisma, 13 enum, 8 migrasi, 29+ route frontend, mekanisme keamanan, performa, dan deployment. |
| [`OPENAPI_SCHEMA_CATALOG.md`](./OPENAPI_SCHEMA_CATALOG.md) | **Katalog Skema OpenAPI 3.1 / Swagger Lengkap**: Skema envelope standar, skema error, skema seluruh 22 entitas database, skema request body DTO, query parameter, serta skema respons untuk setiap endpoint publik, auth, media, dokumen `.md`, dan admin CMS. |

## Integrasi dengan Backend Upload `.md` & OpenAPI Live

1. **Live OpenAPI 3.1 JSON**: Server backend menyediakan spesifikasi mesin standar OpenAPI 3.1.0 secara langsung di `GET /api/v1/docs/openapi.json` (dapat diimpor langsung ke Swagger UI, Postman, Insomnia, Hoppscotch, atau Bruno).
2. **Upload Dokumentasi `.md` ke Dashboard**: Seluruh file `.md` di dalam folder ini (maupun file `.md` dokumentasi fitur baru di masa depan) dapat diunggah kapan saja lewat halaman **`/admin/panduan` -> tombol `Unggah .md`** (`POST /api/v1/admin/docs/upload`), disimpan permanen di MySQL (`api_doc_documents`) + disk `storage/uploads/docs/`, dan langsung dirender rapi di sidebar dokumentasi admin.
