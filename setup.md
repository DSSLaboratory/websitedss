# Setup & Context Guide — Website Lab DSS

Dokumen orientasi cepat untuk sesi baru. Baca file ini lebih dulu sebelum menjelajahi repo agar langsung paham arsitektur, desain aktif, skema konten, dan batasan proyek tanpa membaca ulang semuanya dari awal.

---

## 1. Ringkasan Proyek

- **Produk:** Situs profil statis **Laboratorium Decision Support System (Lab DSS)**, Departemen Teknik Industri, Universitas Diponegoro (Lantai 4, Gedung TI, Tembalang).
- **Stack:** Astro `7.5.2` (static site penuh, tanpa backend, tanpa database, tanpa login).
- **Gerak:** `gsap` (hero, scroll, ilustrasi modul) dan `motion` (pindah tab, progres baca). Pintu masuknya `src/scripts/gerak.ts`.
- **Modul web:** MDX lewat `@astrojs/mdx`, dicetak dari PDF oleh `scripts/modul_pdf.py` (pengaturan per dokumen di `scripts/modul_pdf.json`). `--cek` membandingkan kata hasil dengan PDF; terakhir 99,3-100% di 16 halaman, sisanya judul halaman dan keterangan "(Lanjutan)".
- **Bahasa & Font:** TypeScript, CSS murni (`src/styles/global.css`), font lokal via `@fontsource-variable/archivo`, `@fontsource-variable/jetbrains-mono`, `@fontsource/carlito`.
- **Sumber Kebenaran Lain:**
  - `PRODUCT.md` — tujuan produk, persona, prinsip, bukti data yang sudah ada vs belum ada.
  - `PRD-Website-Lab-DSS.md` — spesifikasi halaman, aturan modul PDF, pertanyaan terbuka (§12).
  - `graphify-out/GRAPH_REPORT.md` & `graphify-out/graph.json` — codemap / knowledge graph dari `src/`.
  - **Catatan penting:** `AUDIT-Desain.md` (17 Des 2026) adalah audit desain **fase lama** (konsep flowchart FigCraft). Desain aktif saat ini di kode sudah berevolusi ke konsep **"Meja Praktikum / Breadboard"** (`konsep/konsep-breadboard.html`).
  - **Status codemap:** `graphify-out/` disegarkan 20 Des 2026, setelah redesign. Telusuri dengan `graphify query "<pertanyaan>"`. Segarkan dengan `graphify update src`, lalu pindahkan isi `src/graphify-out/` ke `graphify-out/`.

---

## 2. Perintah Penting

```bash
npm run dev       # Jalankan server lokal Astro
npm run build     # Validasi Zod semua konten + build statis ke dist/
npm run preview   # Preview hasil build
```

---

## 3. Sistem Desain Aktif ("Meja Praktikum" / Breadboard)

Didefinisikan di `src/styles/global.css` (referensi visual: `konsep/konsep-breadboard.html`):

- **Metafora visual:** Situs adalah papan breadboard yang menyala. Beranda dibuka dengan sinyal yang mengalir lewat lima stasiun praktikum sampai lampu keputusan, lalu latar menyala oranye. Pola lubang (`.holes`), rel daya (`.rail`), chip IC (`.ic`), kabel (`.jumper`), dan jendela alat (`.win`) tetap dipakai.
- **Bidang warna penuh** menandai bagian: oranye = pembuka Beranda & Kegiatan, kuning = modul, warna alat = praktikum, hitam = lokasi & footer.
- **Ilustrasi isometrik** di `public/images/ilustrasi/` dan lapisan papan hero di `public/images/papan/`. Digambar dengan kode (numpy + Pillow, tanpa model gambar) oleh skrip di `assets-src/ilustrasi/` yang butuh `claude-drawing-skill`. Koordinat kabel dan label hero ada di `src/data/papan.json`, dicetak bersama gambarnya.
- **Aturan gerak:** keadaan akhir selalu ada di CSS, jadi halaman utuh tanpa JS. Semua gerak besar dilewati saat `prefers-reduced-motion`. Tidak ada animasi yang berulang terus; hero dan ilustrasi modul punya tombol putar ulang.
- **Token warna (`:root`):**
  - Papan & netral: `--board: #fafaf7`, `--board-2: #f1f0ec`, `--hole: #c9c7c1`, `--white: #fff`
  - Teks: `--ink: #1c1b22`, `--ink-2: #3b3a44`, `--muted: #55536a` (kontras 7,1:1 di papan)
  - Aksen brand: `--orange: #ed5e02` (aksi utama/kabel aktif — **selalu pakai teks `--ink` di atasnya, jangan teks putih kecil karena kontras putih di `#ed5e02` hanya 3,39:1**), `--orange-ink: #b84800` (teks/link oranye di papan, 5,2:1), `--yellow: #ecb705` (LED status saja, bukan teks)
  - Rel daya: `--rail-red: #d9342b`, `--rail-blue: #2b59c3`
  - Warna chip per praktikum (`src/data/alat.ts`):
    - Logika Pemrograman (Python): `--c-logpem: #1e1d26`
    - Internet of Things (Arduino): `--c-iot: #007a82` (hijau Arduino digelapkan supaya teks putih ≥ 4,5:1)
    - Simulasi Komputer: `--c-sim: #3b5b7a`
    - Proyek Teknik Industri (Odoo): `--c-pti: #714b67`
    - VBA (Excel): `--c-vba: #107c41`
- **Tipografi:**
  - Heading (`h1`–`h4`): `Archivo Variable` condensed (`font-stretch: 78%–82%`, `font-weight: 900`).
  - Body: `Archivo Variable` `17px`.
  - Kode & serial monitor: `JetBrains Mono Variable` (`--mono`).
  - Sheet Excel (`Workbook`): `Carlito` (`--sheet`).
- **Radius standar:** `--r: 4px` (jendela `.win`: `6px`).
- **Loader resmi:** `src/components/PageLoader.astro` adalah animasi logo spiral buatan pengelola, tampil sekali per sesi (`sessionStorage` `dss-loader-seen` di `Base.astro`). **Jangan dihapus atau diubah tanpa diminta.**

---

## 4. Peta Struktur Folder & File

```text
Website DSS/
├── astro.config.mjs            # SITE_URL, sitemap/robots, pencetak lapisan kartu
├── src/
│   ├── content.config.ts       # Skema Zod untuk 7 Astro Content Collections
│   ├── modul.ts                # Gabungan modul.json + versi baca MDX; menyaring yang belum disetujui
│   ├── sampul.ts               # Sampul kegiatan: foto atau ilustrasi per kategori
│   ├── scripts/gerak.ts        # GSAP + ScrollTrigger + cek reduced motion
│   ├── i18n.ts                 # Kamus ID/EN, helper t(), href(), pick(), daftar enPages
│   ├── styles/global.css       # Token warna, breadboard, rail, chip IC, window, utilitas
│   ├── layouts/Base.astro      # Shell HTML, meta/hreflang, PageLoader, Header, Footer, observer jumper
│   ├── views/                  # Template halaman bilingual (dipakai pages/ dan pages/en/)
│   │   ├── Home.astro          # BoardHero, AlurPraktikum, PanggungAlat (5 jendela alat), kegiatan terbaru, ModulTeaser, orang, lokasi
│   │   ├── Tentang.astro       # Profil lab, visi-misi, layanan, bidang, struktur divisi
│   │   ├── Dosen.astro         # Grid kartu profil 8 dosen (AnggotaCard)
│   │   ├── DosenDetail.astro   # Detail 1 dosen (profil window + facts + publikasi)
│   │   ├── Riset.astro         # Bidang keilmuan, topik riset, tabel publikasi
│   │   ├── Praktikum.astro     # 5 chip besar praktikum + AlurPraktikum + ModulSheet arsip modul
│   │   ├── Fasilitas.astro     # SerialMonitor fasilitas, software, peminjaman ruang, foto gedung
│   │   └── Kontak.astro        # SerialMonitor sosmed/email + alamat & Google Maps
│   ├── pages/                  # Routing Astro (ID di root, EN di pages/en/)
│   │   ├── index.astro, tentang.astro, riset.astro, fasilitas.astro, kontak.astro
│   │   ├── dosen/index.astro, dosen/[slug].astro
│   │   ├── praktikum/index.astro, praktikum/[slug].astro
│   │   ├── kegiatan/index.astro, kegiatan/[slug].astro   # ID only
│   │   ├── modul/index.astro, modul/[slug].astro         # ID only: rak modul & halaman baca
│   │   ├── asisten.astro                                 # ID only (5 divisi, 22 kartu AnggotaCard)
│   │   ├── rekrutmen.astro                               # ID only (status oprec dari site.json)
│   │   └── en/...                                        # Mirror EN untuk: /, tentang, dosen, dosen/[slug], riset, praktikum, fasilitas, kontak
│   ├── components/
│   │   ├── Header.astro, Footer.astro, PageHead.astro, PageLoader.astro
│   │   ├── BoardHero.astro, AlurPraktikum.astro, PanggungAlat.astro, KegiatanCard.astro, ModulSheet.astro
│   │   ├── modul/               # Ilustrasi (GSAP), Catatan, ModulTeaser
│   │   ├── AnggotaCard.astro    # Kartu dosen/aslab berlapis; efek blur & bayangan dicetak scripts/lapisan-kartu.mjs, jangan pakai filter CSS
│   │   ├── InstagramGrid.astro  # Embed IG di /kegiatan, skrip dimuat saat hampir terlihat
│   │   ├── tools/              # PyWindow, SerialMonitor, SimWorksheet, OdooProject, OdooWindow, Workbook, Vbe, GanttChart
│   │   └── [LEGACY / TIDAK DIPAKAI]: HeroFlow.astro
│   ├── content/                # Markdown collections (dikelola aslab)
│   │   ├── dosen/*.md          # 8 file dosen (1 kepala lab + 7 dosen ahli)
│   │   ├── praktikum/*.md      # 5 praktikum (baru Logpem yang punya daftar materi 3 modul)
│   │   ├── modul/*.mdx         # 16 halaman modul dari 5 PDF, satu file per modul/bab
│   │   └── kegiatan/*.md       # 6 artikel kegiatan dari caption IG asli
│   └── data/                   # JSON/TS data (dikelola aslab)
│       ├── alat.ts             # Mapping slug praktikum -> nama pendek, alat, warna chip
│       ├── asisten.json        # Periode 2026/2027, 5 divisi, 22 anggota
│       ├── profil.json         # Tagline, profil, bidang, fasilitas, layanan (visi/misi/riset masih kosong)
│       ├── site.json           # Nama lab, alamat, sosmed (@labdss.undip), status oprec, link form
│       ├── instagram.json      # 6 URL post/reel IG pilihan
│       ├── modul.json          # 5 PDF modul; `disetujui_oleh` kosong = tidak ikut terbit
│       └── publikasi.json      # Daftar publikasi (masih [])
├── public/
│   ├── favicon.svg
│   └── images/
│       ├── logo-dss.svg        # Logo resmi Lab DSS
│       ├── foto/               # gedung-ti.webp, divisi-a.webp, divisi-c.webp
│       └── icons/              # instagram.svg, tiktok.svg, youtube.svg
└── assets-src/                 # [GITIGNORED] Foto mentah Drive (berisi data pribadi aslab)
```

---

## 5. Skema Konten (`src/content.config.ts`)

Semua konten divalidasi Zod saat `astro build`:

| Koleksi | Sumber | Field Utama | Status Data Saat Ini |
|---|---|---|---|
| `dosen` | `src/content/dosen/*.md` | `nama`, `panggilan`, `peran` (`kepala`\|`dosen`), `jabatan`, `jabatan_en`, `keahlian[]`, `bio`, `bio_en`, `email?`, `scholar?`, `sinta?`, `scopus?`, `urutan` | 8 dosen terisi `nama`, `panggilan`, `peran`, `jabatan`, `urutan`. Field detail (`keahlian`, `bio`, `email`, tautan) masih kosong/dikomentari. Foto dicari dari nama file di `src/assets/anggota/` (lihat `src/foto-anggota.ts`). |
| `asisten` | `src/data/asisten.json` | `periode`, `aktif`, `divisi[{ nama, tugas, instagram?, anggota[{ nama, panggilan, jabatan, angkatan?, email?, line?, instagram? }] }]` | 1 periode (`2026/2027`), 5 divisi dan 22 anggota terisi (nama, panggilan, jabatan, angkatan, email, ID LINE, instagram). Email dan ID LINE ditampilkan atas persetujuan 22 aslab, menurut pengelola (20 Des 2026). |
| `praktikum` | `src/content/praktikum/*.md` | `nama`, `nama_en`, `singkatan?`, `semester?`, `deskripsi`, `deskripsi_en`, `dosen[]`, `tools[]`, `materi[]`, `urutan` | 5 praktikum terisi; baru `logika-pemrograman` yang punya `materi` (Modul 1–3). |
| `kegiatan` | `src/content/kegiatan/*.md` | `judul`, `tanggal`, `kategori`, `ringkasan`, `cover?`, `galeri[]`, `instagram?` | 6 artikel terisi dari post IG asli. |
| `modul` | `src/data/modul.json` | `praktikum`, `tahun`, `judul`, `file` (`/modul/*.pdf`), `disetujui_oleh` | 5 modul, semua terbit (izin dikonfirmasi pengelola 20 Des 2026; nama dosennya belum dicatat). Kalau `disetujui_oleh` kosong, `astro.config.mjs` (`saring-modul`) membuang PDF dan gambarnya dari `dist/`. |
| `bacaan` | `src/content/modul/*.mdx` | `judul`, `praktikum`, `pdf` (id di `modul.json`), `nomor`, `ringkasan`, `halaman` | 16 halaman. Sampulnya `public/images/ilustrasi/modul-*.webp`. |
| `publikasi` | `src/data/publikasi.json` | `judul`, `penulis`, `tahun`, `venue`, `url?`, `dosen[]` | Masih `[]`. |
| `instagram` | `src/data/instagram.json` | `url` (`https://www.instagram.com/(p|reel)/.../`), `beranda` | 6 post/reel terisi (3 `beranda: true`). |

---

## 6. Aturan & Batasan Wajib (Jangan Dilanggar)

1. **Jangan mengarang fakta atau data dummy permanen.** Semua data harus dari sumber resmi lab (`@labdss.undip`, dosen, atau aslab). Bila data belum ada (bio, foto, publikasi, modul, anggota), tampilkan empty state yang jujur (`.empty-note` / `.void`).
2. **Privasi ketat:** Folder `assets-src/` memuat foto pribadi dari Drive dan sengaja ada di `.gitignore`. Jangan salin ke `public/` atau menampilkan foto/nama aslab tanpa konfirmasi izin. **Jangan pernah** mencantumkan NIM, nomor HP, atau data pribadi sensitif. PDF asli di `modul-praktikum/` (gitignored) memuat NIM, email, dan ID Line; jangan salin langsung ke `public/`.
3. **Bilingual (ID + EN):**
   - Halaman tetap wajib tetap mendukung `lang: 'id' | 'en'` lewat `src/views/` + `src/i18n.ts` (`enPages`: `/`, `/tentang`, `/dosen`, `/dosen/[slug]`, `/riset`, `/praktikum`, `/fasilitas`, `/kontak`).
   - Halaman `/kegiatan`, `/modul`, `/praktikum/[slug]`, `/asisten`, `/rekrutmen` saat ini ID-only.
4. **Ramah aslab non-developer:** Perubahan konten idealnya cukup mengedit file di `src/content/` atau `src/data/` tanpa menyentuh file `.astro`.
5. **Aksesibilitas WCAG 2.1 AA:** Kontras teks ≥ 4,5:1, navigasi keyboard + `:focus-visible`, target sentuh ≥ 44px, hormati `prefers-reduced-motion`.
6. **Perhatian saat mengubah komponen:** Komponen `HeroFlow.astro` saat ini **tidak di-import di mana pun** (sisa iterasi pra-Breadboard).

---

## 7. Hal yang Masih Terbuka / Belum Diputuskan

- Domain & hosting. Kode di https://github.com/DSSLaboratory/websitedss (publik); push ke `main` otomatis dipasang ke https://lab-dss.vercel.app (akun Vercel lab, tim `dss`, proyek `lab-dss`). Dibuka untuk umum sejak 20 Desember 2026; pratinjau cabang selain `main` hanya bisa dibuka akun lab. `SITE_URL` sekarang berisi alamat itu; ganti kalau sudah punya domain sendiri (lihat README).
- Email resmi lab, URL YouTube & LinkedIn, link Google Form peminjaman ruang & oprec (`src/data/site.json`).
- Visi-misi resmi, kapasitas lab, spesifikasi PC, jam operasional, topik riset (`src/data/profil.json`).
- Data lengkap profil 8 dosen (keahlian, bio, email, Scholar/SINTA/Scopus).
- Persetujuan 8 dosen dan 22 aslab untuk nama, foto, dan akun Instagram pribadi sebelum situs online.
- Konfirmasi divisi pengelola Praktikum Proyek Teknik Industri & VBA (saat ini hanya Logpem, IoT, Simkom yang disebut di `Development & Practicum`).
- Nama dosen penyetuju tiap modul, untuk mengganti "Dikonfirmasi pengelola lab" di `src/data/modul.json`.
- Keputusan pengelola 20 Des 2026: dari PDF PTI hanya Modul 10 (ERP) yang milik Lab DSS. Untuk Logpem hanya Modul Pembelajaran 2025/2026 yang dirilis; modul praktikum 2026 (REG dan IUP) tidak.
