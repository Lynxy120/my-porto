# Product Requirements Document (PRD)

**Nama Proyek:** Personal Interactive Portfolio & Dynamic CMS  
**Target Penggunaan:** Portofolio Pendaftaran Magang (Fokus: AI/Data Analyst & Backend Engineer)  
**Arsitektur:** Pure Web Dinamis (Non-PWA)  
**Target Waktu Pengerjaan:** 4 Hari / 4 Task Utama (*Sprint Mode*)  
**Target Deployment:** 100% Free-Tier Cloud Infrastructure  

---

## 1. Latar Belakang & Tujuan Proyek

Membangun website portofolio profesional bergaya **Interactive Editorial CV** untuk melamar posisi magang di bidang **AI/Data Analytics** dan **Backend Engineering**.

Website ini dirancang tidak hanya sebagai etalase profil, melainkan juga sebagai bukti nyata kemampuan *software engineering*—mencakup perancangan database relasional, keamanan berlapis, arsitektur kode berbasis prinsip **SOLID**, pemrosesan media *asynchronous*, serta integrasi AI dan API eksternal melalui **Admin Dashboard** mandiri.

---

## 2. Arsitektur Teknologi & Infrastruktur Hosting (100% Gratis)

| Layer | Teknologi | Platform / Layanan | Keterangan & Strategi Optimasi |
| :--- | :--- | :--- | :--- |
| **Frontend & API** | Next.js (App Router, TypeScript) | **Vercel** (Hobby Tier) | SSR/ISR untuk pembaruan konten instan, *dynamic OpenGraph image*, dan *auto-deploy* via Git. |
| **UI & Styling** | Tailwind CSS, `shadcn/ui`, `next-themes`, `lucide-react` | - | Mendukung pergantian *Light Mode* dan *Dark Mode* instan tanpa *flicker*. |
| **Animasi Interaktif** | `framer-motion` | - | Simulasi fisika *spring* pada *Lanyard ID Card* dan transisi *3D Coverflow* sertifikat. |
| **Validasi & Form** | `zod`, `react-hook-form` | - | Validasi ketat di sisi *client* dan *Server Actions* dengan pesan error spesifik per kolom. |
| **Database** | PostgreSQL | **Supabase** (Free Tier) | Kapasitas 500 MB, mendukung tipe data `jsonb` (bilingual) dan *Row Level Security* (RLS). |
| **Autentikasi & 2FA** | Supabase Auth (Email + TOTP MFA) | **Supabase** (Free Tier) | Login admin terproteksi 2FA (Google Authenticator/Authy), *public sign-up* dinonaktifkan. |
| **Object Storage** | Supabase Storage | **Supabase** (Free Tier) | Kapasitas 1 GB untuk menyimpan gambar terkompresi `.webp` dan file aktif `CV.pdf`. |
| **AI & External API** | Gemini Flash API & GitHub REST API | Google AI Studio & GitHub | *Structured JSON Output* untuk terjemahan `ID -> EN` dan auto-fetch metadata repositori GitHub. |
| **Keep-Alive Worker** | Cron HTTP Ping | **GitHub Actions / UptimeRobot** | Melakukan *ping* ke endpoint ringan tiap 3 hari agar database Supabase gratis tidak masuk mode *pause* (batas 7 hari). |

---

## 3. Arsitektur Codebase (Pragmatic SOLID Principles)

Struktur proyek Next.js App Router diorganisasikan berdasarkan pemisahan tanggung jawab (*separation of concerns*) yang ketat:

```text
src/
├── app/                      # Routing, Pages, Layouts, Route Handlers (API)
├── components/
│   ├── ui/                   # Komponen dasar shadcn/ui
│   ├── public/               # Komponen halaman publik (Navbar, Lanyard, Bento, Coverflow)
│   └── admin/                # Komponen form & tabel CMS
├── actions/                  # Next.js Server Actions (Auth check + Zod validation)
├── services/                 # Business Logic & External Integrations
│   ├── interfaces/           # Kontrak Interface (ITranslationService, IGitHubService, dll.)
│   ├── translation.service.ts
│   ├── github.service.ts
│   ├── image.service.ts      # Client-side async WebP conversion
│   └── backup.service.ts     # Export & Restore JSON
├── repositories/             # Data Access Layer (Query murni ke Supabase)
├── types/                    # Interface Segregation (DTO per kebutuhan komponen)
├── validators/               # Skema validasi Zod
└── lib/                      # Supabase client/server, rate-limiter, dictionary statis
```

* **S (Single Responsibility):** UI hanya merender tampilan; Server Actions menangani validasi & sesi; Services menjalankan logika bisnis; Repositories menangani *query* database.
* **O & D (Open/Closed & Dependency Inversion):** Layanan eksternal (AI Translator, GitHub Fetcher) dibungkus dalam *TypeScript Interface* sehingga penyedia API dapat diganti tanpa mengubah kode di UI maupun Server Actions.
* **I (Interface Segregation):** Tipe data dipecah menjadi DTO spesifik (`ProjectCardDTO`, `ProjectDetailDTO`, `ProjectFormInput`).
* **L (Liskov Substitution):** Seluruh Server Actions dan Services mengembalikan kontrak respons seragam: `ActionResponse<T> = { success: boolean; data?: T; error?: string }`.

---

## 4. Design System & Identitas Visual

* **Gaya Utama:** *Interactive Editorial CV* dipadukan dengan **Bento Grid** dan **Liquid Glass**.
* **Palet Warna (Sky Blue Theme):**
  * **Primary Color:** **Sky Blue** (`#0EA5E9` / `sky-500` pada *Light Mode*, `#38BDF8` / `sky-400` pada *Dark Mode*).
  * **Signature Gradient:** `bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500`.
  * **Surface & Background:** **Cool Slate** (`#F8FAFC` / `slate-50` pada *Light Mode*, `#020617` / `slate-950` pada *Dark Mode*).
  * **Status & Metrics Accent:** **Emerald** (`#10B981`) untuk indikator status aktif (*Open for Internship*) dan angka dampak proyek.
* **Aturan Liquid Glass:** Diterapkan secara selektif (`backdrop-blur-md bg-white/70 dark:bg-slate-900/65 border border-slate-200/60 dark:border-sky-500/20`) pada **Sticky Floating Pill Navbar**, **Lanyard ID Card**, dan kartu sorotan utama. Area teks studi kasus menggunakan kartu solid berkontras tinggi demi keterbacaan optimal.
* **Navigasi Responsif (Tanpa Bottom Navbar):** Satu **Sticky Floating Pill Navbar** di bagian atas layar untuk desktop maupun mobile. Pada layar HP, item navigasi diringkas ke dalam menu *popover/drawer* kaca di samping tombol *switch* bahasa (`ID / EN`) dan tema (*Light / Dark*).

---

## 5. Spesifikasi Fungsional

### A. Halaman Publik (User-Facing)
1. **Sticky Floating Pill Navbar:** Navigasi *smooth-scroll*, *toggle* bahasa instan (`ID / EN` via React Context + `localStorage`), dan *toggle* tema (`Light / Dark`).
2. **Hero Section & Interactive Lanyard ID Card:**
   * *Kiri:* *Headline* peran (*AI & Data Analyst | Backend Developer*), ringkasan profil, tombol CTA (*Lihat Proyek*, *Preview/Download CV*), tombol *One-Click Copy Email*, serta tautan GitHub & LinkedIn.
   * *Kanan:* Kartu identitas gantung (*Lanyard Card*) berbahan *liquid glass* yang interaktif saat ditarik/diayunkan kursor menggunakan fisika *spring* `framer-motion`.
3. **Tentang Saya & Fokus Utama (Statis — `dictionary.ts`):** Profil singkat, metrik akademik, dan 3 kartu fokus (**Data Processing & Analytics**, **AI & LLM Integration**, **Backend & API Architecture**).
4. **Pendidikan (Statis — `dictionary.ts`):** Institusi, program studi, IPK, dan *highlight* mata kuliah relevan.
5. **Featured Projects — Studi Kasus GitHub (Dinamis):**
   * Filter kategori (`Semua`, `AI & Data`, `Backend`, `Fullstack`) dan penanda proyek unggulan (*Featured*).
   * **Halaman/Modal Detail Proyek:**
     * *Metrics & Data Strip* (3 kotak sorotan cepat: Jenis Data Input, Core Logic/Model, Hasil Terukur).
     * Narasi studi kasus bilingual: **Problem & Data Input**, **Data Pipeline & Backend Logic**, dan **Impact / Hasil**.
     * Galeri visual pendukung (Diagram Arsitektur Sistem + Screenshot Dashboard) lengkap dengan *lightbox*, *tech stack pills*, serta tautan GitHub & Live Demo.
6. **Pengalaman, Lomba & Organisasi (Dinamis):** Rekam jejak kompetisi (*hackathon*/lomba), proyek kolaborasi, dan organisasi teknis.
7. **Galeri Sertifikasi 3D Coverflow (Dinamis):** Carousel interaktif model *coverflow* (kartu tengah menonjol, kartu samping miring 3D) dengan *counter* dan modal *zoom full-screen*.
8. **Kompetensi & Keahlian — Dark Bento Grid (Statis):** Tiga kartu kontras gelap (`01/03 Data & AI`, `02/03 Backend & Infra`, `03/03 Tools & Workflow`).

### B. Admin Dashboard & CMS (`/login` & `/admin`)
1. **Autentikasi & 2FA:** Login email/password dengan dukungan aktivasi **2FA (TOTP)** di pengaturan profil admin. Rute `/admin/*` dilindungi oleh Next.js Middleware.
2. **Manajemen Proyek (`Projects CRUD`):**
   * **GitHub Auto-Fetch:** Input URL repositori GitHub untuk menarik nama, deskripsi dasar, dan *tech stack* secara otomatis.
   * **Human-in-the-Loop AI Auto-Translate:** Tulis studi kasus dalam bahasa Indonesia, klik tombol **"Auto-Translate ke EN"** untuk mengisi kolom bahasa Inggris lewat Gemini Flash API, tinjau/edit hasilnya, lalu simpan sebagai `draft` atau `published`.
   * **Async WebP Image Upload:** Seluruh gambar yang dipilih admin otomatis dikonversi ke format `.webp` (kualitas ~82%) secara *asynchronous* di browser sebelum diunggah ke Supabase Storage.
3. **Manajemen Pengalaman & Sertifikasi (`CRUD`):** Kelola data pengalaman/lomba, sertifikat, urutan tampil (`sort_order`), serta unggah gambar `.webp`.
4. **CV Manager:** Unggah file `CV.pdf` terbaru untuk menggantikan file aktif di storage secara instan.
5. **Backup & Restore Data:** Tombol **Export Backup (`.json`)** untuk mengunduh seluruh isi database, serta **Restore Backup (`.json`)** dengan validasi skema Zod untuk memulihkan data dalam satu klik.
6. **In-App Audit Logs & Security Alerts:** Panel monitoring di dalam dashboard admin yang menampilkan riwayat aktivitas sistem (*login sukses/gagal, perubahan proyek, ekspor/impor backup*) beserta status peringatan keamanan.

---

## 6. Desain Skema Database (Supabase PostgreSQL)

Seluruh kolom teks dinamis yang tampil ke publik menggunakan tipe **`jsonb`** dengan struktur `{ "id": "...", "en": "..." }` (dengan *fallback* `en || id` di sisi tampilan).

### Tabel 1: `projects`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `uuid` (PK) | Default `gen_random_uuid()` |
| `title` | `jsonb` | `{ "id": "...", "en": "..." }` |
| `slug` | `text` (Unique) | Identifier URL proyek |
| `category` | `text` | `'AI & Data'`, `'Backend'`, atau `'Fullstack'` |
| `summary` | `jsonb` | Ringkasan singkat 1–2 kalimat |
| `metrics_strip` | `jsonb` | `{ "data_input": {...}, "core_logic": {...}, "impact": {...} }` |
| `problem_data` | `jsonb` | Masalah & jenis data yang diolah |
| `pipeline_logic` | `jsonb` | Alur pengolahan data & logika arsitektur backend |
| `impact_result` | `jsonb` | Hasil terukur & metrik evaluasi |
| `tech_stack` | `text[]` | Array teknologi (contoh: `['Python', 'FastAPI', 'PostgreSQL']`) |
| `github_url` | `text` | Tautan repositori GitHub |
| `demo_url` | `text` (Nullable) | Tautan aplikasi live |
| `thumbnail_url` | `text` | Gambar utama (`.webp`) di Supabase Storage |
| `gallery_urls` | `text[]` | Array URL diagram arsitektur & screenshot (`.webp`) |
| `is_featured` | `boolean` | Penanda proyek unggulan (`default: false`) |
| `status` | `text` | `'draft'` atau `'published'` |
| `sort_order` | `int4` | Urutan tampil (`default: 0`) |
| `created_at` | `timestamptz` | Default `now()` |
| `updated_at` | `timestamptz` | Default `now()` |

### Tabel 2: `experiences`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `uuid` (PK) | Default `gen_random_uuid()` |
| `role_title` | `jsonb` | Posisi / gelar pencapaian (`{ "id": "...", "en": "..." }`) |
| `organization` | `text` | Nama penyelenggara / instansi / organisasi |
| `type` | `text` | `'Competition'`, `'Internship'`, atau `'Organization'` |
| `period` | `text` | Rentang waktu (contoh: `Agu 2025 – Okt 2025`) |
| `highlights` | `jsonb` | `{ "id": ["..."], "en": ["..."] }` |
| `tags` | `text[]` | Label keahlian terkait |
| `image_url` | `text` (Nullable) | Foto dokumentasi (`.webp`) |
| `sort_order` | `int4` | Urutan tampil (`default: 0`) |
| `created_at` | `timestamptz` | Default `now()` |

### Tabel 3: `certificates`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `uuid` (PK) | Default `gen_random_uuid()` |
| `title` | `jsonb` | Nama sertifikasi (`{ "id": "...", "en": "..." }`) |
| `issuer` | `text` | Lembaga penerbit |
| `issue_date` | `text` | Bulan & tahun terbit |
| `credential_url` | `text` (Nullable) | Tautan verifikasi kredensial |
| `image_url` | `text` | URL gambar sertifikat (`.webp`) |
| `sort_order` | `int4` | Urutan tampil (`default: 0`) |
| `created_at` | `timestamptz` | Default `now()` |

### Tabel 4: `audit_logs`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `uuid` (PK) | Default `gen_random_uuid()` |
| `action` | `text` | Jenis aksi (contoh: `LOGIN_SUCCESS`, `LOGIN_FAILED`, `PROJECT_CREATED`, `BACKUP_RESTORED`) |
| `entity` | `text` | Target entitas (`AUTH`, `PROJECT`, `EXPERIENCE`, `CERTIFICATE`, `SYSTEM`) |
| `details` | `jsonb` | Metadata aktivitas (judul item, IP ter-hash, status) |
| `severity` | `text` | `'INFO'`, `'WARNING'`, atau `'CRITICAL'` |
| `created_at` | `timestamptz` | Default `now()` |

### Keamanan & Kebijakan Storage
* **Bucket:** `portfolio-assets` (Public Read untuk aset terpublikasi; Write/Update/Delete khusus `authenticated`).
* **RLS (Row Level Security):**
  * Publik (`anon`) hanya bisa melakukan `SELECT` pada tabel `projects` dengan kondisi `status = 'published'`, serta `SELECT` pada `experiences` dan `certificates`. Tabel `audit_logs` tertutup total bagi publik.
  * Admin (`authenticated`) memiliki akses penuh (`ALL`) ke seluruh tabel.
* **Rate Limiting & Validasi Upload:** Batasan percobaan login (maks. 5x per 15 menit) dan pembatasan endpoint AI Translate. Upload file divalidasi MIME-type (`image/webp`, `application/pdf`) dan batas ukuran maksimal (maks. 2 MB untuk gambar, 5 MB untuk PDF).

---

## 7. Pembagian 4 Task Utama (Roadmap Eksekusi)

* **Task 1 — Fondasi SOLID, Database Supabase, Auth + 2FA, & Security Core:**
  Inisialisasi proyek Next.js (TypeScript, Tailwind, `shadcn/ui`, Zod), setup skema SQL Supabase beserta RLS & Storage bucket, implementasi arsitektur folder SOLID, sistem autentikasi + dukungan 2FA TOTP, *rate limiter*, dan pencatatan `audit_logs`.
* **Task 2 — Admin Dashboard CMS, AI Auto-Translate, GitHub Fetcher, & Async WebP:**
  Pembangunan antarmuka `/admin` meliputi CRUD `projects` (dengan status `draft/published`, `gallery_urls`, `sort_order`), CRUD `experiences` & `certificates`, CV Manager, konversi gambar *async* ke `.webp` di browser, tombol *Auto-Translate ID -> EN* (Gemini Flash API), *GitHub Repo Auto-Fetch*, serta fitur *Backup/Restore JSON* dan tampilan *Audit Logs*.
* **Task 3 — Public UI (*Sky Blue Bento + Liquid Glass*) & Komponen Interaktif:**
  Implementasi *Sticky Floating Pill Navbar* (responsif mobile tanpa *bottom navbar*), *Language Switcher* (`ID/EN`), *Dark/Light Mode*, *Hero Section* dengan *Interactive Lanyard ID Card*, *Dark Bento Grid* keahlian, daftar & detail studi kasus proyek (*Metrics Strip* + *Lightbox*), pengalaman, dan galeri sertifikasi *3D Coverflow*.
* **Task 4 — Kurasi Konten GitHub, Audit Keamanan, SEO/OG Image, & Deployment:**
  Pengisian 4–6 studi kasus proyek unggulan dari GitHub beserta diagram arsitekturnya, pembuatan *dynamic OpenGraph image*, pengujian keamanan RLS & responsivitas lintas perangkat, *deploy* ke Vercel, dan konfigurasi *cron ping* anti-sleep Supabase.