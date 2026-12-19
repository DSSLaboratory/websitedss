# Audit desain & proses — Website Lab DSS

Tanggal: 17 Desember 2026
Objek audit: desain FigCraft (`Documents/FigCraft/Website-Lab-DSS.figcraft`: Beranda desktop + mobile, Tentang desktop sebagian, komponen) dan kode Astro di `src/`.
Skill yang dipakai: ui-ux-pro-max, ui-styling, frontend-ui-engineering, design-taste-frontend (taste-skill), unslop, karpathy-guidelines, ponytail, graphify, diagnosing-superpowers, using-superpowers, caveman.

## 1. Ringkasan

Arah desain (lab sebagai flowchart, oranye = keputusan, kuning = sinyal) kuat dan spesifik untuk Lab DSS: hero flowchart Ya/Tidak tidak bisa dipindah ke situs lab lain. Masalah terbesar ada di tiga tempat:

1. **Aturan rumah taste-skill dilanggar di beberapa titik kecil yang mudah diperbaiki**: H1 tiga baris, label kecil di atas H1 (eyebrow), garis tipis pemisah list, kotak tag bertinta, meta pakai titik tengah, radius 10px di tombol.
2. **Gambar asli terlalu sedikit**: Beranda baru punya 1 foto asli; tiga kotak Instagram masih placeholder. Taste-skill minta minimal 4 gambar asli per halaman.
3. **Kode tertinggal dari desain**: `global.css`, `PageHead`, `DosenCard` masih memakai palet lama (#F06000, krem, gradasi radial) dari sebelum desain FigCraft. Halaman (`src/pages`, `src/views`) belum dibuat.

Yang **tidak** dijalankan: `inspect.mjs` (taste-skill) butuh halaman HTML yang sudah di-build. Situsnya belum di-build, jadi audit visual dilakukan dari screenshot FigCraft dan aturan diukur dengan tangan. Skor kritik taste-skill (`critique.md`) belum dihitung, alasannya sama.

## 2. Temuan berprioritas

Urutan: yang paling memengaruhi kesan dan aksesibilitas dulu.

| # | Temuan | Bukti | Skill | Perbaikan |
|---|---|---|---|---|
| 1 | **H1 tiga baris** di desktop dan mobile ("Laboratorium / Decision / Support System"). Aturan rumah: judul maks. dua baris di semua lebar. | Screenshot Beranda D & M | taste-skill | H1 = **"Laboratorium DSS"** (1 baris, bisa lebih besar ±80px), nama lengkap pindah ke kalimat pendukung di bawahnya. Di mobile 48px muat satu baris. |
| 2 | **Eyebrow** "Teknik Industri, Universitas Diponegoro" di atas H1, dan kelas `.eyebrow` di kode. | Beranda hero; `src/components/PageHead.astro:12`, `src/styles/global.css:93` | taste-skill, frontend-design | Hapus. Masukkan ke kalimat pendukung: "…di Departemen Teknik Industri Universitas Diponegoro." |
| 3 | **Gambar asli kurang**: Beranda 1 foto asli (foto divisi), 3 placeholder embed IG. Minimal 4. | Screenshot Beranda D | taste-skill §6.4 | Tambah foto gedung TI di Beranda (blok lokasi), foto aslab/divisi di Kegiatan & Asisten, embed IG sungguhan saat build. |
| 4 | **Gradasi di kode** (dilarang aturan rumah & bertentangan dengan thesis "tanpa gradasi"). | lint: `DosenCard.astro:38-39`, `global.css:201-202` | taste-skill, unslop | Ganti token ke palet baru: ink `#1C1B22`, oranye `#ED5E02`, oranye-teks `#B84800`, kuning `#ECB705`, abu `#F6F5F3`; kepala halaman pakai pola titik (draw.io), bukan radial gradient. |
| 5 | **Garis tipis 1px** sebagai pemisah baris list praktikum, log kegiatan, bawah header, footer. | Screenshot; lint: `Footer.astro:92`, `Header.astro:62,143`, `global.css:205` | taste-skill | Pisahkan baris dengan jarak dan tone step (`#F6F5F3` bergantian) atau perbesar skala judul baris. Garis konektor & kotak proses flowchart **tetap** (bermakna diagram, masuk `Allowed patterns`). |
| 6 | **Kotak tag bertinta** (IoT/SIM/PTI/VBA di kotak oranye muda) terbaca sebagai pola "ikon dalam kotak bertinta". | Beranda list praktikum | taste-skill, unslop | Ganti jadi chip proses flowchart: teks ink tebal di kotak bergaris 1.5px ink, sudut 4px. Satu bahasa visual dengan hero. |
| 7 | **Meta dengan titik tengah** ("Pelatihan  •  Logika, …"). | Log kegiatan D & M | frontend-design (template chrome) | Kategori jadi kata pertama ber-bobot SemiBold, ringkasan di baris sendiri. |
| 8 | **Radius 10px** di tombol & node (radius "lunak" 9–16px = default situs lemah). | Semua tombol/node | taste-skill Components | Konvensi flowchart: proses & tombol = 4px, terminator (Mulai/Selesai) = pill penuh. Satu keputusan, dipakai di semua tempat. |
| 9 | **Batas tombol EN** `#C9C5BE` di putih = **1,72:1** (batas UI butuh 3:1). | Perhitungan kontras | ui-ux-pro-max §1 | Pakai `#8C8997` (3,42:1) atau ink. |
| 10 | **Target sentuh kecil**: tombol Menu mobile ±40px, breadcrumb ±28px. | FigCraft header & PageHead mobile | ui-ux-pro-max §2 (44×44) | Menu 44px tinggi; breadcrumb beri area klik 44px (padding vertikal). |
| 11 | **State belum didesain**: hanya hover node praktikum. Fokus, tekan, nonaktif belum ada. | Komponen FigCraft | frontend-ui-engineering, ui-ux-pro-max | Fokus: outline 2px `#1C1B22` + offset 2px (kuning di putih hanya 1,9:1, jangan dipakai untuk fokus). Tekan: turun 1px, garis oranye. |
| 12 | **Kotak bidang di Tentang tidak sama tinggi** (kotak oranye terakhir lebih tinggi). | Screenshot Tentang D | unslop §1 (same thing, same size) | Semua node `sizingV: fill` dalam baris. |
| 13 | Teks placeholder `#8C8997` = 3,42:1 (di bawah 4,5). | Kotak embed IG | ui-ux-pro-max | Hanya placeholder; hilang saat embed asli dipasang. Kalau fallback dipakai di situs, pakai `#5A5866` (6,95:1). |
| 14 | Footer masih berbentuk sitemap. | Footer D | taste-skill (footer = penutup yang didesain) | Opsional: tutup dengan node terminator "Selesai" dan nama lab lebar penuh, sitemap diringkas. |

### Kontras yang sudah lolos (dihitung, bukan ditaksir)

| Pasangan | Rasio |
|---|---|
| Teks putih di tombol `#B84800` | 5,30 |
| Teks ink di belah ketupat `#ED5E02` | 5,05 |
| Teks muted `#5A5866` di putih | 6,95 |
| Teks muted di abu `#F6F5F3` | 6,38 |
| Ink di kuning `#ECB705` | 9,23 |
| Link/label `#B84800` di putih | 5,30 |
| Footer `#C9C6D1` di ink | 10,15 |
| Catatan: putih di `#ED5E02` hanya **3,39** → jangan pernah taruh teks putih kecil di oranye terang. Saat ini tidak ada. | |

## 3. Per skill

**ui-ux-pro-max** — Aksesibilitas: kontras sudah dihitung (lihat tabel), dua gagal (#9, #13). Target sentuh (#10). Flowchart hero harus jadi HTML semantik saat build: `<nav aria-label>` berisi daftar berurutan; pertanyaan belah ketupat = teks, bukan tombol; hanya kotak tujuan yang jadi `<a>`; konektor SVG `aria-hidden`. Urutan baca mobile sama dengan desktop (sudah).

**ui-styling** — Token belum jadi satu sumber. Desain pakai hex langsung di FigCraft, kode pakai variabel CSS lama. Buat satu set token (warna, radius 4/pill, spasi 4px, durasi 150/200/250ms) dan pakai di dua-duanya.

**frontend-ui-engineering** — Struktur komponen sudah baik (Header dengan tombol `aria-expanded`, skip link, `hreflang`, skema konten Zod). Yang kurang: halaman belum dibuat, state kosong/error untuk arsip modul & publikasi belum didesain (keduanya `[]` saat ini, jadi halaman pertama yang dilihat pengunjung justru kosong).

**design-taste-frontend (taste-skill)** — Lint: 10 FAIL, 10 WARN di `src/`. FAIL berasal dari kode lama (gradasi, garis tipis, eyebrow). WARN `scale(0)` dan `ease-in` ada di `src/components/PageLoader.astro` (loader logo buatan kamu), tidak diubah dalam audit ini. Aturan yang paling berdampak: #1, #2, #3, #5, #6, #8.

**unslop** — Tidak ada emoji, gradasi teks, glow, huruf kapital berspasi, atau tanda seru. Tanda yang tersisa: titik tengah (#7), kotak bertinta (#6), ukuran tak seragam (#12). Bobot 800 untuk judul bertentangan dengan anjuran unslop (400–600). Ini **disengaja**: mengikuti poster IG lab yang berjudul sangat tebal. Catat di `Allowed patterns`.

**karpathy-guidelines / ponytail** — Lihat bagian 4. Intinya: ada kerja di luar kebutuhan (mendesain 26 frame satu per satu di FigCraft), ada sisa proses yang tidak dibersihkan, dan kode dibangun sebelum desain final.

**graphify** — Lihat bagian 5.

**diagnosing-superpowers** — Skill ini mewajibkan wawancara masalah dulu (sesi mana, apa yang diharapkan, apa yang terjadi) sebelum membaca transkrip. Belum dijalankan sampai kamu menjawab.

## 4. Temuan proses

| # | Temuan | Status |
|---|---|---|
| P1 | Foto Drive (portrait aslab = data pribadi orang) tersimpan di `assets-src/` tapi folder itu **tidak** ada di `.gitignore`. Kalau repo di-push, foto ikut tersebar tanpa izin. | Perlu ditambah ke `.gitignore` |
| P2 | Server penerima file lokal (port 8765) yang dipakai untuk unduh foto Drive dibiarkan menyala ±40 menit. | **Sudah dimatikan** saat audit |
| P3 | Kode Astro (tema, header, kartu dosen) dibuat **sebelum** desain FigCraft disetujui, sehingga sekarang berbeda dari desain. | Sinkronkan token saat lanjut build |
| P4 | Persetujuan thesis flowchart diasumsikan (kamu menjawab dengan pesan lain, bukan pilihan). Koreksi "cabang keputusan cuma 2" datang setelah desain jadi. | Thesis sekarang sudah dikoreksi (biner Ya/Tidak) |
| P5 | (ponytail ultra: mempertanyakan permintaan) Mendesain **13 halaman × 2 ukuran** secara manual di FigCraft mahal dan sebagian besar halaman memakai pola yang sama (daftar, detail). | Usul: desain 5 template kunci (Beranda, Tentang, halaman daftar, halaman detail, Kontak) lalu turunkan sisanya langsung di kode |
| P6 | Sesi samping remove-bg (megascenes) tidak terpakai karena kredit 0; kamu memilih potong latar sendiri. | Sesi idle, bisa diarsipkan |

## 5. Graphify

Graf pengetahuan dari `src/` (16 file kode + 19 file konten): **80 node, 114 edge, 10 komunitas**. Hasil di `graphify-out/` (`graph.html`, `GRAPH_REPORT.md`). Biaya ekstraksi semantik ±114 ribu token (1 subagen). Health check: 8 edge menunjuk ke modul luar (`astro:content`, dsb.), bukan kerusakan.

Temuan yang berguna untuk konten:

- **Praktikum Proyek Teknik Industri dan VBA tidak dipegang divisi mana pun.** Data kepengurusan hanya menyebut Logika Pemrograman, IoT, dan Simulasi Komputer di bawah Divisi Development & Practicum (graphify menandainya AMBIGUOUS). Perlu dikonfirmasi ke aslab: siapa pengelola dua praktikum itu, atau apakah keduanya memang praktikum Lab DSS.
- **Semua 8 profil dosen masih kosong** selain nama dan jabatan (keahlian, bio, foto, email, Scholar, SINTA). Halaman profil dosen akan tipis sampai data ini diisi.
- **Divisi Human Resource, Media & PR, dan Open Laboratorium 2023 terhubung lemah** ke sisa konten: belum ada kegiatan atau halaman yang menyebut mereka.
- Di kode: `Lang` dan `href()` adalah simpul penghubung antar-komponen. Kohesi komunitas "Skema konten & kartu" rendah (0,12) karena satu file skema melayani tujuh koleksi; wajar untuk Astro, tidak perlu dipecah.

## 6. Rencana perbaikan (urutan kerja)

1. Tambah `assets-src/` ke `.gitignore` (privasi, 1 baris).
2. Perbaiki komponen FigCraft: radius 4/pill, batas EN, tinggi tombol Menu & breadcrumb, state fokus/tekan.
3. Perbaiki Beranda: H1 "Laboratorium DSS", hapus eyebrow, chip proses ganti kotak bertinta, hapus titik tengah, ganti garis pemisah dengan tone step, tambah foto gedung + foto kegiatan.
4. Perbaiki Tentang: kotak bidang sama tinggi; tambah struktur organisasi (bagan alur) dan versi mobile.
5. Desain template sisa (daftar, detail, Kontak) desktop + mobile.
6. Sinkronkan token desain ke `src/styles/global.css`, hapus gradasi & eyebrow, lalu build halaman dan jalankan `inspect.mjs` taste-skill di 1440/768/390.
