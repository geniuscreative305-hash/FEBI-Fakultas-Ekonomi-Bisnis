# PRD: Portal Web Resmi FEBI (Fakultas Ekonomi dan Bisnis Islam)

## ZONA ATAS: SPESIFIKASI KEBUTUHAN PRODUK (BLUEPRINT AWAL)

1. **Nama Projek & Problem Statement:**
   Portal Web Resmi **FEBI (Fakultas Ekonomi dan Bisnis Islam)** — *Institutional CMS* multi-halaman berkecepatan tinggi dengan *Clean URL Routing*, desain akademik Islam modern (anti-AI slop, tipografi Playfair Display + Plus Jakarta Sans, palet `#11382B` & `#F5B841`), serta arsitektur keamanan 6 lapis (*Hardened Security & Deception Layer*).
2. **Peran Pengguna:**
   - **Publik (Mahasiswa, Calon Mahasiswa, Dosen, Masyarakat):** Akses 100% tanpa login/akun untuk informasi profil, program studi, direktori dosen, kalender akademik, berita, galeri, dan unduhan dokumen PDF.
   - **Pengelola (`superadmin`, `editor`):** Login wajib melalui *Stealth Route* (`ADMIN_SECRET_PATH`) untuk mengelola seluruh konten CMS dan memantau Audit Keamanan / Jebakan Honeypot.
3. **Arsitektur & Lingkungan Kerja:**
   - Frontend & Backend: Next.js 15 (App Router + TypeScript), Tailwind CSS, `@phosphor-icons/react`, hosted di **Vercel**.
   - Database: **Neon Serverless PostgreSQL** via `@neondatabase/serverless` (Global Singleton `neon()` HTTP client + Parameterized Queries `$1, $2, ...`).
   - File Storage: **Vercel Blob** (`@vercel/blob`) untuk penyimpanan gambar WebP & dokumen PDF yang diunggah via admin.
   - Keamanan: Middleware Tarpit Honeypot, IP Blocklist, Invisible Form Honeypot, Magic Bytes + `sharp` image re-encoding, `isomorphic-dompurify`, CSP/Security Headers, Rate Limiting Login (5x/15 menit).
4. **Alur Kerja Aplikasi:**
   - Publik membuka halaman `(public)` -> data diambil via Server Components / API pagination -> unduh dokumen memicu Optimistic UI Counter + update asinkron `download_count`.
   - Penyerang mengakses rute jebakan `(decoy)` -> ditahan 2.5 detik (*tarpit*) -> dicatat ke `febi_sec_honeypot_logs` -> IP diblokir otomatis.
   - Pengelola masuk ke `/[secretAdminPath]/login` -> verifikasi kredensial + rate limit -> cookie `HttpOnly, Secure, SameSite=Strict` -> akses penuh dashboard & `/keamanan`.
5. **Desain Basis Data:**
   11 tabel dengan prefiks `febi_core_*` (konten & operator) dan `febi_sec_*` (log honeypot & blokir IP).
6. **Aturan Validasi & Logika Khusus:**
   - Seluruh query menggunakan `$1, $2, ...` placeholders (PostgreSQL).
   - Upload gambar wajib cek Magic Bytes + re-encode via `sharp` + nama acak UUID -> simpan ke Vercel Blob (`febi/images/`).
   - Upload PDF wajib cek Magic Bytes `%PDF-` + nama acak UUID -> simpan ke Vercel Blob (`febi/documents/`).
   - Output HTML berita/halaman disterilkan dengan `isomorphic-dompurify`.
7. **Rencana Antarmuka:**
   - Publik: Beranda, `/profil/[slug]`, `/profil/dosen`, `/akademik/[prodi]`, `/akademik/kalender`, `/dokumen`, `/berita`, `/berita/[slug]`, `/kontak`.
   - Pengelola: `/[secretAdminPath]` (Dashboard, Halaman, Prodi, Dosen, Kalender, Dokumen, Berita, Galeri, Pengaturan, Keamanan).
8. **Kriteria Pengujian:**
   - `npm run typecheck` & `npm run build` bebas error.
   - Publik dapat mengakses semua halaman & mengunduh dokumen tanpa login.
   - Rute jebakan mencatat IP dan memblokir akses lanjutan.

---

## ZONA BAWAH: MASTER CONTEXT & LOGIKA SISTEM TERKINI (LIVING CONTEXT)

- **Status Arsitektur Aktif:** Migrasi ke **Neon Serverless PostgreSQL** (`@neondatabase/serverless`) & **Vercel Blob** (`@vercel/blob`) selesai dan terverifikasi (`npm run typecheck` & `npm run build` lulus tanpa error).
- **Skema Database Terkini:** 11 tabel (`febi_core_operators`, `febi_core_pages`, `febi_core_programs`, `febi_core_lecturers`, `febi_core_events`, `febi_core_documents`, `febi_core_posts`, `febi_core_categories`, `febi_core_gallery`, `febi_core_settings`, `febi_sec_honeypot_logs`).
- **Log Pembaruan Resmi:**
  - Inisialisasi workspace, `ZettBOT.md`, `schema.sql`, Global Singleton Pool (`src/lib/db.ts`).
  - Implementasi 6-Layer Security (`middleware.ts`, `next.config.ts`, `(decoy)` routes, `upload.ts` Magic Bytes + `sharp`, `sanitize.ts` DOMPurify, `rate-limit.ts`).
  - Halaman Publik lengkap tanpa login (`/`, `/profil/[slug]`, `/profil/dosen`, `/akademik/[prodi]`, `/akademik/kalender`, `/dokumen`, `/berita`, `/berita/[slug]`, `/kontak`).
  - Panel Pengelola Rahasia (`/[secretAdminPath]`) dengan CRUD penuh dan Dashboard Audit Keamanan (`/keamanan`).
  - Migrasi database dari MySQL (`mysql2`) ke **Neon Serverless PostgreSQL** (`@neondatabase/serverless`) dan migrasi upload media/PDF dari local filesystem (`public/uploads`) ke **Vercel Blob** (`@vercel/blob`) untuk kesiapan hosting Vercel.
  - Perbaikan Error 500 di Vercel Serverless (mengganti `isomorphic-dompurify` ke `sanitize-html`), penambahan `not-found.tsx` serta rute `/halaman/[slug]`, `/prodi/[slug]`, `/fasilitas`, `/dosen`, `/kalender-akademik`.
  - Penambahan tabel `pages` & `navigation_menus` (`migration_pages_menus.sql`), API `/api/pages` & `/api/menus`, serta menu **Halaman (Pages)** & **Manajemen Menu** di FEBI CMS dan `MainNavbar` dinamis.
