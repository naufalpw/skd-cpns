# Simulasi SKD CPNS CAT (Full-Stack)

Aplikasi web simulasi **Seleksi Kompetensi Dasar (SKD) CPNS** bergaya Computer Assisted Test (CAT) yang lengkap, responsif, aman dari manipulasi, serta dilengkapi bank soal dinamis terstratifikasi, sistem versioning/immutability, panel admin, dan import massal tervalidasi ketat.

---

## Ringkasan Arsitektur & Tech Stack

- **Monorepo (`npm workspaces`):**
  - `packages/shared` (`@skd/shared`) — Skema validasi **Zod**, konstanta domain, dan kontrak DTO bersama antara frontend dan backend.
  - `apps/api` (`@skd/api`) — **Node.js 24 + Fastify 5 + TypeScript**, **Drizzle ORM + PostgreSQL 16**, autentikasi cookie `HttpOnly` berbasis `auth_sessions` (`scrypt` bawaan Node), `guest_token` terpisah untuk *Mini-Tryout* tanpa registrasi, serta abstraksi penyimpanan gambar figural (`LocalStorageProvider` & siap S3/Cloudflare R2).
  - `apps/web` (`@skd/web`) — **React 19 + Vite + TypeScript + Tailwind CSS v4** + `@tanstack/react-query`.
- **Pengujian Otomatis:** **Vitest** (unit test domain & HTTP integration test via `fastify.inject()` terhadap database PostgreSQL khusus test `skd_cat_test`).

---

## Fitur Utama

### Alur Peserta (E2E)
1. **Akses Cepat Tanpa Paksa Login:** Tombol **"Coba Mini-Tryout Gratis"** (15 soal acak terstratifikasi) dapat langsung dijalankan dalam <30 detik tanpa registrasi. Login hanya diperlukan untuk menyimpan riwayat, grafik tren skor, Mode Drill, dan Simulasi CAT Penuh.
2. **Dua Mode Latihan Utama (+ Mini-Tryout) & Pilihan Edisi Kisi-Kisi Tahun (`2019`, `2024`, `2026`):**
   - **Pilihan Edisi Kisi-Kisi Tahun CPNS:** Peserta dapat memilih edisi **CPNS 2019** (PermenPANRB 24/2019 — 100 soal / 90 menit, TKP PG 126, tanpa Anti-Radikalisme), **CPNS 2024** (KepmenPANRB 321/2024 — 110 soal / 100 menit, TKP PG 166, mencakup Analogi Kata & Ketidaksamaan Gambar), atau **CPNS 2026** *(default)* (KepmenPANRB 674/2026 — 110 soal / 100 menit, mencakup Penalaran Induktif & Matriks Figural 3×3).
   - **Simulasi CAT Penuh:** Komposisi standar SKD yang dikonfigurasi dinamis di database (`exam_rules` aktif per mode & edisi tahun). Kunci & pembahasan terkunci sampai submit.
   - **Mode Latihan / Drill:** Pilih edisi tahun (atau Semua Edisi), kategori atau sub-topik spesifik, jumlah soal, dan durasi. Kunci jawaban & pembahasan runtut terbuka lengkap setelah sesi dikumpulkan.
3. **Ruang Tunggu & Briefing:** Menampilkan komposisi soal, durasi, skema penilaian (TWK/TIU: +5/0; TKP: 1–5/0), ambang batas aktif, info auto-save tahan gangguan jaringan, shortcut keyboard, serta opsi **Layar Penuh (Fullscreen)**.
4. **Antarmuka Pengerjaan CAT:**
   - Desktop 2 kolom (kiri: teks soal, gambar figural dengan **klik-untuk-zoom lightbox**, opsi A–E; kanan: timer server-authoritative, progres, grid nomor soal).
   - Mobile responsif dengan **drawer nomor soal** yang mudah dibuka/tutup.
   - Indikator warna jelas: Terjawab (hijau), Ragu-ragu (kuning), Kosong (putih), Aktif (ring indigo).
   - **Shortcut keyboard:** `A–E` memilih jawaban, `←` / `→` berpindah nomor, `R` menandai ragu-ragu.
   - **Auto-save tangguh:** Simpan instan ke `localStorage` + sinkronisasi berkala idempotent (`clientSeq`) ke server & otomatis flush saat koneksi pulih.
   - Peringatan halus non-blocking saat sisa waktu **15 menit** dan **5 menit**.
5. **Pengumpulan & Auto-Close:** Tombol **"Kumpulkan"** selalu hadir di footer kartu soal & sidebar tanpa harus ke soal terakhir, dan langsung aktif ketika **100% soal terjawab** (meski ada soal ditandai ragu-ragu dan tanpa harus menunggu waktu hampir habis). Jika masih ada soal kosong sebelum waktu habis, server menolak submit manual (`409 SUBMIT_NOT_READY`); bila waktu habis (`00:00`), server otomatis menutup sesi (`auto_submitted`) dan menilai jawaban terakhir.
6. **Evaluasi Ambang Batas & Review Pembahasan:**
   - Skor total + kartu terpisah TWK, TIU, TKP beserta status lulus/belum memenuhi passing grade aktif, rata-rata waktu pengerjaan per kategori, serta **Ringkasan Kunci & Pratinjau Penjelasan Cepat** langsung di halaman Hasil.
   - Review hanya terbuka setelah `submitted`/`auto_submitted`, dilengkapi filter **Semua / Salah / Kosong / Ragu-ragu / Kategori**, **penjelasan runtut + alasan per opsi A–E** untuk TWK, TIU, dan TKP (termasuk bobot TKP 1–5), dan tombol **"Laporkan Soal"**.
7. **Riwayat & Rekomendasi Latihan:** Grafik tren skor lintas sesi, 2–3 sub-topik akurasi terendah, dan aksi cepat **"Latih Ulang Sub-Topik Ini"** menuju Mode Drill.

### Keamanan, Bank Soal Dinamis & Panel Admin
- **Zero Answer Leakage:** Payload `GET /api/v1/sessions/:id` saat `in_progress` sama sekali tidak mengirim `scoreWeight`, kunci benar, `explanation`, `rationale`, maupun `canonicalLabel`. Endpoint `/review` mengembalikan `403 REVIEW_LOCKED` hingga sesi selesai.
- **Server-Authoritative Timer:** `expires_at` dihitung dan divalidasi penuh di server dengan toleransi latensi jaringan terdokumentasi (`NETWORK_GRACE_SECONDS`, default **5 detik**). Permintaan simpan jawaban melewati `expires_at + grace` ditolak (`409 SESSION_EXPIRED`) sekaligus memicu auto-close atomik (`SELECT ... FOR UPDATE`).
- **Pengacakan Terstratifikasi & Skalabel:** Menggunakan composite partial index `(category, sub_topic_id, status) WHERE deleted_at IS NULL` tanpa `ORDER BY RANDOM()`, memprioritaskan soal belum pernah dilihat → pernah salah/lemah → paling lama dilihat.
- **Kontrol `shuffle_options` & Snapshot Immutability:** Menghormati `shuffle_options = false` untuk soal beropsi saling merujuk atau gambar berlabel A–E, serta membekukan `question_order`, `option_order`, dan `rule_snapshot` pada sesi.
- **Versioning & Soft Delete:** Mengedit soal yang pernah dipakai di sesi atau sudah `published` otomatis membuat revisi baru (`version + 1`) dan mengarsipkan versi lama tanpa merusak riwayat peserta. Hapus soal selalu *soft delete*.
- **Panel Admin Lengkap:** CRUD soal + upload/pilihan gambar figural, manajemen `exam_rules` aktif per periode, antrean tindak lanjut `question_reports`, serta **Import Massal CSV / Excel (.xlsx) / JSON** dengan validator ketat & laporan error per baris (*all-or-nothing*).

---

## Prasyarat

- **Node.js** `>= 20` (teruji pada Node.js `v24.15`) & **npm** `>= 10`
- **Docker** & **Docker Compose** (untuk menjalankan PostgreSQL 16 lokal)

---

## Cara Instalasi & Menjalankan Aplikasi

### 1. Salin Konfigurasi Environment

```bash
cp .env.example .env
```

> **Catatan Port PostgreSQL:** Secara default, `docker-compose.yml` memetakan PostgreSQL kontainer `5432` ke port host **`5439`** (`POSTGRES_PORT=5439`) agar tidak bentrok dengan PostgreSQL lokal yang mungkin sudah terpasang di mesin Anda.

### 2. Instal Dependensi Monorepo

```bash
npm install
```

### 3. Jalankan Database PostgreSQL 16 (Docker)

```bash
npm run db:up
```

Kontainer `skd_cat_postgres` otomatis membuat dua database: `skd_cat` (utama) dan `skd_cat_test` (khusus pengujian otomatis).

### 4. Jalankan Migrasi Database & Seed Data Awal

```bash
npm run db:migrate
npm run db:seed
```

Seed script bersifat idempotent dan otomatis mengisi bank soal multi-edisi (**PermenPANRB 24/2019**, **KepmenPANRB 321/2024**, dan **KepmenPANRB 674/2026**):
- 14 sub-topik resmi SKD (TWK 5, TIU 3, TKP 6)
- 6 aturan aktif berlabel **"Konfigurasi Contoh (Dapat Diubah)"** (`full_cat` & `mini_tryout` untuk masing-masing edisi **CPNS 2026**, **CPNS 2024**, dan **CPNS 2019**)
- **1.303 soal published** lengkap dengan tag `applicable_editions`, notasi rumus matematika **KaTeX** (pecahan vertikal, akar, pangkat, persamaan multi-baris), blok visual figural, tabel perbandingan $X$ vs $Y$/statistika, pembahasan runtut, dan alasan per opsi A–E — terdiri dari 143 soal kurasi awal (termasuk grafik batang, geometri, Matriks 3×3 & kartu opsi visual SVG A–E gaya CAT BKN), 1.100 soal *remake* semantik (`remade-skd/`), serta 60 soal HOTS *remake* semantik 100% orisinal (`remade-hots-2026/`)
- 59 aset SVG lokal (`storage/assets/figural/` & `storage/assets/figural/options/`: grafik batang, geometri, soal figural, dan kartu opsi visual A–E)
- Akun Admin awal & 1 akun Peserta contoh

### 5. Jalankan Aplikasi (API + Frontend)

```bash
npm run dev
```

- **Frontend Web (Peserta & Admin):** http://localhost:5173
- **Backend REST API:** http://localhost:3001 (Health check: http://localhost:3001/api/v1/health)

### Testing di HP Sebenarnya via Tunnel (Cloudflare Quick Tunnel)

Pastikan `cloudflared` sudah terpasang dan `npm run dev` sedang berjalan, lalu buka terminal baru dan jalankan:

```bash
npm run tunnel
```

Script ini menjalankan `cloudflared tunnel --config scripts/quick-tunnel.yml --url http://127.0.0.1:5173` (mengabaikan `config.yml` global `~/.cloudflared/` agar tidak bentrok dengan tunnel lain) dan menampilkan URL publik HTTPS sementara (`https://<acak>.trycloudflare.com`). Karena Vite mem-proxy `/api` dan `/media` ke port `3001` (dan `allowedHosts` sudah mengizinkan `.trycloudflare.com`), seluruh alur peserta, cookie login, gambar figural, dan mode CAT berjalan dalam satu origin HTTPS.

> **Keamanan:** Hentikan tunnel (`Ctrl+C`) setelah selesai testing dan jangan gunakan kredensial produksi pada URL publik sementara.

---

## Akun Awal (Development / Seed)

Kredensial default berasal dari `.env` (`.env.example`):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@skdcat.local` | `AdminSKD2026!` |
| **Peserta Contoh** | `peserta@skdcat.local` | `PesertaSKD2026!` |

> Segera ubah kredensial dan `COOKIE_SECRET` sebelum deployment produksi.

---

## Template Import Massal

Tersedia template tervalidasi pada direktori [`templates/`](./templates) (juga dapat diunduh langsung dari halaman **Panel Admin → Import Massal**):
- [`templates/questions-import-template.csv`](./templates/questions-import-template.csv)
- [`templates/questions-import-template.json`](./templates/questions-import-template.json)

Aturan validasi import:
- Kategori wajib `TWK`, `TIU`, atau `TKP` dengan `sub_topic_code` yang cocok dengan kategorinya.
- Wajib memiliki tepat 5 opsi (`A–E`) tidak kosong.
- **TWK & TIU:** Tepat satu opsi bernilai `5`, empat opsi lainnya bernilai `0`.
- **TKP:** Lima opsi harus memiliki bobot unik `1, 2, 3, 4, 5` tanpa duplikat dan tanpa `0`.
- Jika `image_url` atau `option_a_image_url`..`option_e_image_url` merujuk path lokal `/media/...`, file wajib tersedia di storage. Mendukung notasi rumus matematika KaTeX (`$...$` / `$$...$$`) dan tabel pipe.
- Kolom opsional `applicable_editions` (CSV/Excel dipisah koma seperti `"2019,2024,2026"`, JSON berupa array `["2019","2024","2026"]`) menentukan edisi tahun di mana soal berlaku; default `["2026"]` bila dikosongkan.

---

## Menjalankan Pengujian Otomatis & Verifikasi Build

Pastikan kontainer PostgreSQL sedang berjalan (`npm run db:up`), lalu jalankan:

```bash
# Jalankan seluruh automated unit & integration tests (Vitest)
npm test

# Typecheck seluruh workspace (@skd/shared, @skd/api, @skd/web)
npm run typecheck

# Build produksi API dan Web
npm run build
```

Cakupan pengujian otomatis pada `apps/api/tests/`:
1. **Stratified blueprint sampling & prioritas soal baru** (110 soal exact quota + prioritas *unseen → salah/lemah → lama*).
2. **Penghormatan flag `shuffle_options`** (`true` vs `false` pada unit test & snapshot database).
3. **Zero answer leakage** pada payload sesi `in_progress` dan penguncian `/review` (`403`).
4. **Kalkulasi skor TWK/TIU/TKP, evaluasi ambang batas, & metrik efisiensi waktu**.
5. **Server-authoritative timer, toleransi jaringan, penolakan simpan terlambat (`409`), & penutupan otomatis idempotent**.
6. **Validator import massal** (CSV, XLSX, JSON valid vs duplikat bobot TKP, kunci ganda/kosong TWK/TIU, referensi gambar rusak, dan atomisitas transaksi).
7. **Versioning immutability & RBAC isolation** (revisi soal terpakai tidak merusak snapshot sesi lama, isolasi `guest`/`user`/`admin`, dan larangan pengintipan kunci saat `in_progress` termasuk di Mode Drill).
8. **Integritas bank soal multi-edisi & isolasi kisi-kisi tahun (`2019`, `2024`, `2026`)** (verifikasi durasi & passing grade per regulasi, nihil Anti-Radikalisme & Matriks 3×3 pada sesi `2019`, nihil Analogi Kata/Ketidaksamaan pada sesi `2026`, serta filter `?edition=` pada taksonomi dan Mode Drill).

---

## Referensi Kisi-Kisi & Atribusi Lisensi Bank Soal

- **Kisi-Kisi Resmi 2026:** Mengacu pada **Keputusan Menteri PANRB Nomor 674 Tahun 2026** (Lampiran I & Lampiran II): 110 soal (TWK 30, TIU 35, TKP 45), durasi 100 menit, nilai ambang batas umum TWK 65 / TIU 80 / TKP 166, dengan sub-materi resmi TWK *Empat Konsensus Kebangsaan*, TIU *Penalaran Induktif* & *Penalaran Matriks*, serta tanpa *Analogi Kata* dan *Ketidaksamaan Gambar* pada edisi 2026.
- **Atribusi Referensi Pola Bank Soal (Lisensi MIT):** Sebanyak 1.100 soal latihan hasil *remake* semantik (diubah angka, tokoh, skenario, redaksi, ditambah alasan A–E dan format KaTeX/Figural) pada `apps/api/src/db/data/remade-skd/` terinspirasi dari struktur & pola kisi-kisi repositori terbuka **JalurASN** oleh **Roki Fauzi** (`https://github.com/RokiFauziErenJaegar/jalurasn`, lisensi MIT). Seluruh bank soal disediakan untuk pembelajaran gratis/nonkomersial dan tidak disertai klaim jaminan kelulusan seleksi CPNS.
- **Referensi Pola HOTS 2026 (`remade-hots-2026/`):** Sebanyak 60 soal HOTS tambahan (`20 TWK`, `20 TIU`, `20 TKP`) ditulis ulang 100% orisinal (skenario, tokoh, angka, opsi, rumus KaTeX, bobot TKP 1–5, dan alasan A–E baru) terinspirasi dari pola topik umum artikel publik [Fungsional.id — Soal SKD CPNS 2026 HOTS](https://fungsional.id/soal-skd-cpns-2026-hots/) dan disaring ketat mengikuti KepmenPANRB Nomor 674 Tahun 2026 (`57` soal masuk edisi `2026`, `3` soal pola lama/hafalan sejarah hanya masuk `2019`/`2024`, dan `4` soal Anti Radikalisme hanya masuk `2024`/`2026`).

## Deploy Publik Gratis (Vercel Hobby + Neon Postgres)

Konfigurasi deployment *same-origin* sudah tersedia di `vercel.json`, `api/index.mjs`, `apps/api/src/vercel.ts`, dan `scripts/sync-figural-assets.mjs`:

1. **Push repo ke GitHub (private):**
   - Pastikan `.env` dan `Bank_Soal_SKD_JalurASN_JSON.zip` tidak ikut ter-commit (sudah masuk `.gitignore`).
2. **Buat database gratis di Neon Postgres (`https://neon.tech`):**
   - Login dengan GitHub → buat project baru (region terdekat, misalnya Singapore `ap-southeast-1`).
   - Salin **Direct Connection URL** (tanpa `-pooler`) dan **Pooled Connection URL** (dengan `-pooler`).
3. **Jalankan migrasi & seed sekali dari laptop ke Neon:**
   ```powershell
   $env:DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require"   # Direct URL
   $env:SEED_ADMIN_EMAIL="admin@domainmu.com"
   $env:SEED_ADMIN_PASSWORD="PasswordKuatUnik123!"
   npm run db:migrate
   npm run db:seed
   ```
4. **Deploy ke Vercel (`https://vercel.com`):**
   - *Add New Project* → pilih repo GitHub ini (jangan ubah *Root Directory*, biarkan root repo).
   - Isi **Environment Variables** berikut:
     - `NODE_ENV` = `production`
     - `DATABASE_URL` = **Pooled Connection URL** Neon (`-pooler`)
     - `COOKIE_SECRET` = string acak panjang (mis. output `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
     - `APP_ORIGIN` = `https://<nama-project>.vercel.app` (bisa diperbarui setelah deploy pertama)
     - `VITE_API_BASE_URL` = *(kosongkan agar frontend memakai relative same-origin `/api/...`)*
   - Klik **Deploy**. Seluruh **71 aset SVG figural** disinkronkan otomatis ke `apps/web/dist/media/assets/figural/` oleh `npm run build` dan disajikan langsung dari CDN Vercel.
   - *(Catatan: upload file gambar baru dari Panel Admin dinonaktifkan di Vercel karena filesystem serverless bersifat read-only; gunakan 71 SVG bawaan atau URL gambar HTTPS eksternal. Untuk upload file di cloud, pasang Cloudflare R2 / S3.)*
