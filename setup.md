# Setup & konteks: Website Lab DSS

Orientasi untuk memulai pekerjaan di repo ini. Baca ini dulu sebelum menjelajahi kode. Terakhir disesuaikan dengan kode: 20 Desember 2026.

## 1. Mulai dari mana

| Mau apa | Baca atau pakai |
|---|---|
| Mengubah isi: kegiatan, aslab, modul, kontak | `README.md` |
| Mengubah tampilan apa pun | Skill `desain-dss`, lalu `DESIGN.md` |
| Memahami struktur kode | Bagian 3 dan 4 di bawah |
| Mencari siapa memakai apa | `graphify query "<pertanyaan>"` |
| Tujuan produk dan penggunanya | `PRODUCT.md` |
| Spesifikasi awal dan pertanyaan terbuka | `PRD-Website-Lab-DSS.md` |

Dokumen lama yang sudah tidak berlaku sebagai acuan desain: `AUDIT-Desain.md` (konsep flowchart) dan `konsep/konsep-breadboard.html` (versi awal breadboard).

## 2. Ringkasan dan perintah

Situs profil statis Laboratorium Decision Support System, Teknik Industri Undip. Tidak ada backend, database, atau login.

- **Kerangka:** Astro 7, TypeScript, CSS biasa. Butuh Node.js 22.23 atau lebih baru.
- **Gerak:** `gsap` dan `motion`. GSAP diimpor lewat `src/scripts/gerak.ts`.
- **Modul web:** MDX (`@astrojs/mdx`), dicetak dari PDF oleh `scripts/modul_pdf.py`.
- **3D:** `three`, hanya dimuat di halaman simulasi (sekitar 147 KB setelah dikompres).
- **Huruf:** Archivo, JetBrains Mono, Carlito. Semua dari `@fontsource`, tanpa server luar.

```bash
npm install       # sekali saja
npm run dev       # http://localhost:4321
npm run build     # validasi semua isi + bangun ke dist/
npm run preview   # lihat hasil build
```

Setelah mengubah `src/simulasi/rangkaian.ts`, jalankan `node scripts/cek_rangkaian.ts`. Skrip itu memeriksa tiap kaki komponen sampai ke pin yang benar.

Alat Python (hanya untuk modul dan ilustrasi): `pip install pymupdf pillow numpy`.

```bash
python scripts/modul_pdf.py <nama>          # PDF jadi halaman web (nama = entri di modul_pdf.json)
python scripts/modul_pdf.py --cek           # bandingkan jumlah kata dengan PDF
python scripts/modul_pdf.py --unduhan       # salinan PDF untuk diunduh, tanpa data pribadi
python scripts/ilustrasi/modul.py <folder>  # sampul modul
```

`scripts/ilustrasi/` juga butuh `claude-drawing-skill` terpasang di `~/.claude/skills/`.

## 3. Peta folder

```text
├── CLAUDE.md                   # Aturan singkat untuk Claude; dibaca otomatis
├── DESIGN.md                   # Aturan desain
├── README.md                   # Panduan aslab: mengubah isi situs
├── .claude/skills/desain-dss/  # Alur + bundle skill desain, cek.js, cek-kabel.js
├── astro.config.mjs            # MDX, sitemap, saring-modul, pencetak lapisan kartu
├── scripts/
│   ├── modul_pdf.py + .json    # PDF modul jadi halaman; pengaturan tiap PDF
│   ├── ilustrasi/              # Penggambar isometrik
│   │   ├── gambar.py           #   sampul kegiatan + objek dasar (papan, LED, laptop, orang)
│   │   ├── papan_hero.py       #   papan hero berlapis + src/data/papan.json
│   │   ├── adegan.py           #   ikon praktikum dan alur modul
│   │   └── modul.py            #   sampul modul
│   ├── cek_soal.ts             # Pemeriksa bank soal; soal Python dijalankan betulan
│   ├── publikasi.ts            # Mengambil publikasi dosen dari OpenAlex
│   ├── cek_rangkaian.ts        # Pemeriksa sambungan kabel simulator
│   └── lapisan-kartu.mjs       # Lapisan foto kartu anggota
├── src/
│   ├── content.config.ts       # Skema Zod untuk 8 koleksi
│   ├── i18n.ts                 # Kamus ID/EN, href(), pick(), daftar enPages
│   ├── modul.ts                # Modul yang boleh tampil, rak modul, sampul modul
│   ├── sampul.ts               # Sampul kegiatan: foto, atau ilustrasi per kategori
│   ├── video.ts                # Seri video Python: daftar di data/video.json, videonya di Cloudflare
│   ├── orang-lab.ts            # Daftar orang untuk /status dan /piket
│   ├── foto-anggota.ts         # Mencari foto anggota dari nama file
│   ├── scripts/gerak.ts        # GSAP, ScrollTrigger, cek gerak dikurangi
│   ├── simulasi/               # Simulator Arduino 3D: rangkaian (data), sketsa (logika), model dan panggung (Three.js)
│   ├── belajar/                # Latihan dan kuis: bank/ (soal), soal.ts (bentuk dan tampilan), halaman.ts (interaksi), progres.ts, python.worker.ts
│   ├── ilustrasi/              # Ilustrasi bergerak di modul, satu file per praktikum; alat.ts = alat gambar dan geraknya
│   ├── styles/global.css       # Token dan kelas bersama
│   ├── layouts/Base.astro      # Kerangka HTML, meta, loader, header, footer
│   ├── views/                  # Isi halaman dua bahasa
│   ├── pages/                  # Alamat halaman (ID di akar, EN di pages/en/)
│   ├── components/
│   │   ├── BoardHero, AlurPraktikum, PanggungAlat, KegiatanCard   # Beranda dan kegiatan
│   │   ├── ContohModul                  # Contoh asli dari modul di jendela alat; Beranda dan halaman praktikum
│   │   ├── AnggotaCard, ModulSheet, InstagramGrid
│   │   ├── Header, Footer, PageHead, PageLoader
│   │   ├── modul/              # Gambar, Catatan, Ilustrasi, ModulTeaser
│   │   ├── tools/              # Jendela Python, sensor Arduino, Serial Monitor, ExtendSim, Odoo, Excel, VBE, Gantt
│   │   └── HeroFlow            # Tidak dipakai, sisa versi lama
│   ├── content/                # dosen, praktikum, kegiatan (.md), modul (.mdx)
│   └── data/                   # asisten, modul, site, profil, instagram, publikasi, papan (.json), alat.ts, contoh.ts
├── public/
│   ├── modul/                  # PDF unduhan, sudah bersih dari data pribadi
│   ├── video/python/           # Subtitle (.vtt) dan cuplikan (.webp); videonya tidak di repo
│   └── images/                 # foto, icons, ilustrasi, papan, modul
├── penyimpanan-video/         # Cloudflare Worker penyimpan dan penjaga video
├── supabase/status-lab.sql     # Tabel dan aturan akses status lab
├── modul-praktikum/            # [TIDAK DI GIT] PDF asli; sebagian memuat NIM dan email
├── assets-src/                 # [TIDAK DI GIT] Foto mentah, modul yang tidak dirilis
└── graphify-out/               # [TIDAK DI GIT] Graf kode
```

### Halaman

| Alamat | File | Bahasa |
|---|---|---|
| `/` | `views/Home.astro` | ID + EN |
| `/tentang`, `/dosen`, `/dosen/[slug]`, `/riset`, `/praktikum`, `/fasilitas`, `/kontak` | `views/` | ID + EN |
| `/praktikum/[slug]` | `pages/praktikum/[slug].astro` | ID |
| `/praktikum/internet-of-things/simulasi` | `pages/praktikum/internet-of-things/simulasi.astro` | ID |
| `/kegiatan`, `/kegiatan/[slug]` | `pages/kegiatan/` | ID |
| `/modul`, `/modul/[slug]`, `/modul/video/[no]` | `pages/modul/` | ID |
| `/asisten`, `/rekrutmen` | `pages/` | ID |

## 4. Isi dan skema

Semua isi divalidasi saat build. Isi yang salah format menggagalkan build, jadi situs yang sedang tayang tidak ikut rusak.

| Koleksi | Sumber | Status |
|---|---|---|
| `dosen` | `src/content/dosen/*.md` | 8 dosen. Keahlian, bio, dan tautan masih kosong |
| `asisten` | `src/data/asisten.json` | 5 divisi, 22 aslab, lengkap dengan email, ID LINE, dan Instagram |
| `praktikum` | `src/content/praktikum/*.md` | 5 praktikum. Daftar materi baru ada di Logpem |
| `kegiatan` | `src/content/kegiatan/*.md` | 6 kegiatan. Belum ada foto, masih memakai ilustrasi |
| `modul` | `src/data/modul.json` | 5 PDF, semuanya terbit |
| `bacaan` | `src/content/modul/*.mdx` | 16 halaman: Logpem 3, IoT 3, Simkom 4, VBA 5, PTI 1 |
| `publikasi` | `src/data/publikasi.json` | Kosong |
| `instagram` | `src/data/instagram.json` | 6 post |

**Modul:** `disetujui_oleh` yang kosong membuat modul itu hanya terlihat di `npm run dev`. Saat build, `saring-modul` di `astro.config.mjs` membuang halaman, gambar, dan PDF-nya.

**Halaman modul dicetak dari PDF.** Suntingan tangan di file `.mdx` tertimpa kalau dicetak ulang. Untuk perbaikan yang harus bertahan, pakai `ganti` atau `sisip` di `scripts/modul_pdf.json`. `sisip` berisi `[judul sub bab, isi]`. Awali dengan `~` kalau sub babnya baris di dalam daftar, misalnya `"~PIR Sensor"`.

## 5. Batasan

Python di halaman modul memakai Pyodide dari jsDelivr (versi dikunci di `src/belajar/python.worker.ts`), diunduh hanya saat tombol Jalankan ditekan. pandas dan matplotlib belum tersedia.

1. **Jangan mengarang fakta.** Data yang belum ada tampil sebagai kosong yang jujur.
2. **Privasi.** Tidak ada NIM atau nomor HP. Nama, foto, dan kontak hanya dengan izin. Repo ini publik, jadi semua yang di-commit bisa dibaca siapa pun, termasuk riwayatnya.
3. **PDF modul** tidak pernah disalin langsung dari `modul-praktikum/`. Selalu lewat `--unduhan`.
4. **Dua bahasa.** Perubahan di `src/views/` harus mengisi teks ID dan EN.
5. **Ramah aslab.** Perubahan isi cukup lewat `src/content/` dan `src/data/`.
6. **Aksesibilitas WCAG 2.1 AA.** Rinciannya di `DESIGN.md`.
7. **Loader logo** (`PageLoader.astro`) buatan pengelola. Jangan diubah tanpa diminta.

## 6. Menerbitkan

- Repo: https://github.com/DSSLaboratory/websitedss
- Push ke `main` otomatis dipasang ke https://lab-dss.vercel.app dalam beberapa menit (Vercel, tim `dss`, proyek `lab-dss`).
- Cabang lain mendapat pratinjau yang hanya bisa dibuka akun Vercel lab.
- Alamat situs diatur lewat variabel `SITE_URL` di Vercel.

Graf kode disegarkan setelah perubahan besar: `graphify update src`, lalu salin isi `src/graphify-out/` ke `graphify-out/`.

## 7. Status lab

`/status` membaca Supabase langsung dari browser. `/piket` memakai login Google dan hanya menerima email di tabel `petugas`. Proyeknya `lab-dss` di akun Supabase lab, dan kunci di `src/data/supabase.ts` memang untuk umum.

Yang dikerjakan lewat Table Editor Supabase:

- **Ganti kepengurusan:** ubah isi `petugas` (email) dan `orang` (slug). Slug harus sama dengan nama tanpa gelar, kalau tidak `/piket` gagal menyimpan.
- **Menyembunyikan seseorang dari publik:** isi `orang.tampil` dengan `false`. Namanya juga hilang dari `/piket`. Kedelapan dosen tampil sejak 23 Des 2026, dengan persetujuan menurut pengelola. Dosen tidak login; aslab piket yang mengisi statusnya.

Proyek gratis berhenti kalau sekitar seminggu tidak ada aktivitas. Buka dasbor Supabase lalu pilih Restore.

Login Google sudah dipasang (21 Des 2026). Kalau perlu dipasang ulang: Client ID dan Secret dari Google Cloud diisi di Authentication > Providers > Google. Alamat baliknya `https://ntrbipxlmbgnmlrperlm.supabase.co/auth/v1/callback`. Di Authentication > URL Configuration, daftarkan `https://lab-dss.vercel.app/piket` dan `http://localhost:4321/piket`.

## 8. Keputusan pengelola

- **21 Des 2026:** publikasi diambil dari OpenAlex dengan `node scripts/publikasi.ts`, karena Google Scholar tidak punya API resmi. ID dosen ada di field `openalex`.
- **21 Des 2026:** status lab diisi aslab piket lewat akun Google masing-masing.
- **23 Des 2026:** video Python dipasang gratis di situs sebagai media belajar, tidak jadi dijual lewat Udemy (keputusan 21 Des dibatalkan).
- **23 Des 2026:** video disimpan di Cloudflare, bukan di repo, karena jalur ke Vercel lambat dan videonya hanya boleh ditonton di situs. Alamatnya bertanda tangan dan kedaluwarsa dalam 3 jam. Perekaman layar tetap tidak bisa dicegah.
- **20 Des 2026:** situs dibuka untuk umum.
- **20 Des 2026:** dari PDF PTI hanya Modul 10 (ERP) yang milik Lab DSS.
- **20 Des 2026:** untuk Logpem hanya Modul Pembelajaran 2025/2026 yang dirilis. Modul praktikum 2026 (REG dan IUP) tidak.
- **20 Des 2026:** 22 aslab mengizinkan email dan ID LINE ditampilkan, dan kelima modul boleh terbit. Keduanya menurut pengelola.

## 9. Yang masih terbuka

- Video Python nomor 2 dan 11–15 belum punya suara, jadi di situs tertulis "Menyusul".
- Proyek Pertamina: arti "BPT", judul resmi, izin tampil, dan logonya.

- Nama dosen penyetuju tiap modul. Sementara tertulis "Dikonfirmasi pengelola lab".
- Ketidakcocokan di modul IoT 2025, perlu dikonfirmasi penyusunnya. Simulator memakai versi yang bekerja:
  - Stepper (Modul 1): panduan menulis pin 9 ke IN3 dan pin 10 ke IN2, padahal sketch sudah menukar urutannya. Yang benar pin 8–11 ke IN1–IN4.
  - Push button (Modul 2): teks memakai resistor pull-down ke 5V, sketch memakai `INPUT_PULLUP` dan membaca 0 saat ditekan. Tombolnya harus ke GND.
  - Sensor suhu (Modul 2): disebut LM35, tetapi rumus dan gambarnya untuk TMP36.
  - Servo (Modul 1): `int kondisi` dideklarasikan di dalam `setup()`, jadi sketch tidak bisa dikompilasi.
- Bank soal (231 soal) disusun dari isi modul dan belum dicek aslab.
- Kekeliruan di modul Logpem dan VBA yang perlu dikonfirmasi penyusunnya. Soalnya memakai yang benar:
  - Logpem Modul 2: `else kondisi 4:` tidak bisa dijalankan, karena `else` tidak memakai syarat. Operator `not is` seharusnya `is not`.
  - VBA Chapter 2: nama macro disebut boleh memakai strip `-`. Excel menolaknya, yang boleh hanya garis bawah `_`.
- Foto kegiatan untuk mengganti ilustrasi. Foto bersama 22 aslab sudah ada (`public/images/foto/aslab-bersama.webp`).
- Profil 8 dosen: keahlian, bio, email, Scholar, SINTA, Scopus.
- Visi-misi resmi, topik riset, kapasitas ruang, spesifikasi PC, jam operasional.
- Email resmi lab, YouTube, LinkedIn, formulir peminjaman ruang dan rekrutmen.
- Divisi pengelola praktikum PTI dan VBA.
- Domain sendiri.
