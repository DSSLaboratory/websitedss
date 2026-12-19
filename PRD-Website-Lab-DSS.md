# PRD — Website Profil Laboratorium Decision Support System (DSS)

**Departemen Teknik Industri, Universitas Diponegoro**
Versi 1.1 · 17 Desember 2026 (data dosen, struktur divisi, dan sosmed diambil dari IG) · Status: Draft untuk review aslab & dosen

---

## 1. Ringkasan

Website profil statis untuk Laboratorium DSS Teknik Industri Undip (Lantai 4, Gedung Teknik Industri). Fungsinya seperti company profile: mengenalkan lab, dosen, praktikum, kegiatan, dan menyediakan arsip modul praktikum terdahulu.

Ini **bukan aplikasi**. Tidak ada login, database, atau backend. Semua konten disimpan sebagai file di repo GitHub dan diperbarui oleh asisten lab (aslab).

## 2. Tujuan

1. Satu alamat resmi untuk informasi lab yang tidak hilang tertimbun feed Instagram.
2. Mahasiswa bisa menemukan dan mengunduh modul praktikum terdahulu tanpa minta ke aslab.
3. Profil dosen, riset, dan fasilitas lab bisa ditunjukkan ke pihak luar (akreditasi, mitra, calon mahasiswa).
4. Aslab bisa update konten (kegiatan baru, modul baru, angkatan aslab baru) dalam < 15 menit tanpa menyentuh kode tampilan.

### Indikator sukses

| Indikator | Target |
|---|---|
| Semua modul praktikum 3 tahun terakhir (yang diizinkan dosen) terunggah | 100% saat launch |
| Waktu aslab menambah 1 kegiatan baru | < 15 menit |
| Skor Lighthouse (Performance, Accessibility, SEO) mobile | ≥ 90 |
| Pertanyaan "modul tahun lalu ada di mana?" ke aslab | turun drastis setelah launch |

## 3. Non-tujuan (sengaja tidak dibuat)

- Login, akun mahasiswa, atau dashboard admin.
- Sistem pendaftaran/booking di dalam website. Semua formulir (peminjaman ruang, oprec aslab) cukup tautan ke Google Form.
- Input nilai, presensi, atau pengumpulan tugas praktikum.
- Feed Instagram yang sinkron otomatis (lihat §7.3).
- Kolom komentar, fitur pencarian, dark mode, newsletter.
- Terjemahan English untuk artikel kegiatan, modul, dan rekrutmen.

Fitur di atas bisa ditinjau ulang setelah v1 berjalan, kalau memang ada kebutuhan nyata.

## 4. Pengguna

| Pengguna | Kebutuhan utama |
|---|---|
| Mahasiswa TI Undip (praktikan) | Info praktikum, jadwal, unduh modul terdahulu |
| Calon aslab | Info rekrutmen, gambaran kegiatan lab |
| Dosen & departemen | Etalase riset, publikasi, dan kegiatan lab |
| Pihak luar (asesor akreditasi, mitra, mahasiswa fakultas lain seperti FEB) | Profil lab, fasilitas, layanan pelatihan, kontak |
| Aslab (pengelola konten) | Cara update konten yang cepat dan tidak bisa merusak tampilan |

## 5. Keputusan yang sudah disepakati

| Topik | Keputusan |
|---|---|
| Jenis website | Statis, company profile, tanpa backend |
| Pengelola konten | Aslab edit file Markdown/JSON di repo GitHub, auto-deploy saat push |
| Framework | Astro |
| Modul praktikum | PDF publik di website; hanya modul final yang disetujui dosen pengampu |
| Bahasa | ID + EN untuk halaman tetap; kegiatan, modul, rekrutmen hanya ID |
| Kegiatan | Artikel per kegiatan + section "mirror" postingan Instagram pilihan |
| Mirror Instagram | Manual: aslab tempel link post IG, ditampilkan dengan embed resmi Instagram |
| Branding | Mengikuti identitas visual di Instagram @labdss.undip (lihat §8) |
| Hosting/domain | **Belum diputuskan** (lihat §12) |

## 6. Sitemap

```
/                     Beranda
/tentang              Tentang Lab (visi-misi, sejarah, bidang keilmuan)
/dosen                Daftar Dosen
/dosen/[slug]         Profil Dosen
/riset                Riset & Publikasi
/praktikum            Daftar Praktikum
/praktikum/[slug]     Detail Praktikum + arsip modul per tahun
/kegiatan             Daftar Kegiatan (filter kategori) + mirror Instagram
/kegiatan/[slug]      Artikel Kegiatan
/asisten              Asisten Lab (angkatan aktif + arsip angkatan)
/fasilitas            Fasilitas & Layanan (ruang, PC, software, Open Lab, peminjaman)
/rekrutmen            Rekrutmen Aslab
/kontak               Kontak & Lokasi

/en/...               Versi English untuk: /, tentang, dosen, riset, praktikum (deskripsi), fasilitas, kontak
```

Navigasi utama (maks. 7 item): Tentang · Dosen · Riset · Praktikum · Kegiatan · Fasilitas · Kontak. Asisten dan Rekrutmen masuk submenu "Tentang" atau footer. Tombol bahasa ID/EN di header.

## 7. Spesifikasi halaman

### 7.1 Beranda
- Hero: nama lab, tagline singkat, foto tim/ruang lab, CTA "Lihat Praktikum" dan "Unduh Modul".
- Ringkasan: 3–4 bidang keilmuan lab.
- Daftar praktikum (kartu, link ke detail).
- 3 kegiatan terbaru (dari artikel).
- Strip mirror Instagram (3–6 post pilihan) + tombol "Ikuti @labdss.undip".
- Angka singkat opsional: jumlah praktikum, jumlah aslab, tahun berdiri (hanya jika datanya ada dan akurat).

### 7.2 Tentang
- Profil singkat lab, sejarah, visi & misi.
- Bidang keilmuan (mis. sistem pendukung keputusan, pemrograman, simulasi, IoT, analitik data — **dikonfirmasi dosen**).
- Mata kuliah yang didukung lab.
- Struktur organisasi: kepala lab, dosen, koordinator aslab.

### 7.3 Dosen
Data awal dari post IG "DSS Expert Lecturers 2026/2027" (28 Sep 2026). Gelar dan urutan harus dikonfirmasi ke masing-masing dosen sebelum tayang.

| Peran | Nama |
|---|---|
| Kepala Laboratorium (Head of Laboratory) | Ir. Wiwik Budiawan, S.T., M.T., Ph.D., IPM., ASEAN Eng. |
| Expert Lecturer | Prof. Dr. Ir. Ratna Purwaningsih, S.T., M.T., IPU., ASEAN Eng. |
| Expert Lecturer | Dr. Singgih Saptadi, S.T., M.T. |
| Expert Lecturer | Dr. Ary Arvianto, S.T., M.T. |
| Expert Lecturer | Sriyanto, S.T., M.T. |
| Expert Lecturer | Zainal Fanani Rosyada, S.T., M.T. |
| Expert Lecturer | Chaterine Alvina Prima H., S.T., MBA |
| Expert Lecturer | Dhimas Wachid Nur Saputra, S.T., M.T. |

- Kepala lab ditampilkan terpisah di atas, lalu grid Expert Lecturers.
- Grid kartu: foto, nama + gelar, jabatan di lab, bidang keahlian.
- Foto mengikuti gaya post IG: berdiri di koridor gedung, jaket hitam berlogo DSS, nama di label oranye. Pakai foto asli resolusi penuh dari tim medkom, bukan crop dari IG.
- Halaman profil: bio singkat, pendidikan, bidang riset, mata kuliah, tautan (Google Scholar, SINTA, Scopus, email kampus), publikasi pilihan.

### 7.4 Riset & Publikasi
- Daftar topik riset lab.
- Daftar publikasi (judul, penulis, tahun, venue, link DOI). Bisa difilter per tahun dan per dosen.
- Publikasi diisi manual di file data (tidak ditarik otomatis dari Scholar/SINTA).

### 7.5 Praktikum + Modul
Praktikum yang dipegang lab saat ini:
1. Logika Pemrograman (Logpem)
2. Internet of Things (IoT)
3. Simulasi Komputer
4. Praktikum Proyek Teknik Industri
5. VBA (Visual Basic for Applications)

**Halaman daftar:** kartu tiap praktikum (nama, semester, deskripsi 1–2 kalimat).

**Halaman detail praktikum:**
- Deskripsi, capaian pembelajaran, dosen pengampu, tools/software yang dipakai.
- Garis besar materi per modul (Modul 1, 2, 3, …).
- **Arsip modul** dikelompokkan per tahun ajaran: judul modul, tahun, ukuran file, tombol unduh PDF.

**Aturan unggah modul (wajib):**
- Hanya modul final yang sudah disetujui dosen pengampu.
- Dilarang mengunggah kunci jawaban, soal tes/responsi, nilai, atau data pribadi praktikan.
- Setiap PDF diberi nama konsisten: `{praktikum}-{tahun}-modul-{n}.pdf`, mis. `logpem-2026-modul-1.pdf`.
- Ukuran per file maks. 20 MB (kompres dulu kalau lebih). Batas keras GitHub 100 MB per file.
- Catatan: PDF publik tidak bisa "ditarik kembali" sepenuhnya; begitu terunggah, anggap sudah tersebar.

### 7.6 Kegiatan
Dua bagian di satu halaman:

**a. Artikel kegiatan**
- Tiap kegiatan = 1 file Markdown = 1 halaman (judul, tanggal, kategori, cover, galeri foto, isi).
- Kategori (dari highlight IG): Praktikum, Pelatihan, Kelas VBA FEB, Open Laboratory, Sidang TA / Sempro / Seminar KP, Kegiatan Internal, Lainnya.
- Kegiatan yang sudah ada di IG dan layak jadi artikel awal: Pelatihan Pemrograman 2025 (ada after movie), Microsoft Excel VBA Training 2026, Pelatihan Logika Pemrograman 2026, Open Laboratorium DSS 2023, Pelatihan Arduino 2022, penutupan Praktikum IoT & Logpem 2026, perkenalan kepengurusan 2026/2027.
- IG lab punya 237 post sejak Agustus 2021. Tidak perlu dipindah semua: pilih 10–15 kegiatan terpenting untuk artikel, sisanya cukup lewat mirror IG.
- Daftar bisa difilter per kategori dan per tahun, urut terbaru.

**b. Mirror Instagram**
- Grid post IG pilihan, dirender dengan embed resmi Instagram (`instagram.com/embed.js`), tanpa token/API.
- Aslab cukup menambah URL post ke file `instagram.json`.
- Kalau embed gagal dimuat (diblok browser/jaringan), tampilkan kartu fallback berisi link "Lihat di Instagram".
- Artikel boleh menautkan post IG terkait lewat field `instagram` di frontmatter.

### 7.7 Asisten Lab
Kepengurusan berganti per tahun ajaran (mis. "2026/2027"). Struktur 2026/2027 dari IG:

| Divisi | Tugas (ringkasan caption IG) |
|---|---|
| Steering Committee | Mengarahkan, mengoordinasi, dan mengevaluasi seluruh divisi |
| Training & Resource (post: "Training & Practicum") | Menyiapkan peralatan praktikum, pelatihan internal aslab, pelatihan terbuka untuk peserta eksternal |
| Development & Practicum | Mengelola praktikum Logika Pemrograman, IoT, dan Simulasi Komputer, serta proyek lab |
| Human Resource | Menjaga kekompakan dan pengembangan anggota |
| Media & Public Relation | Konten media sosial dan komunikasi publik lab |

- Halaman dikelompokkan per divisi, sesuai struktur di atas.
- Angkatan aktif: foto, nama, angkatan, jabatan (Koordinator, Divisi, dll.).
- Arsip angkatan sebelumnya (dapat dilipat per tahun).
- **Foto & nama hanya ditampilkan dengan persetujuan yang bersangkutan.** Tanpa NIM, nomor HP, atau data pribadi lain.

### 7.8 Fasilitas & Layanan
- Ruang lab: lokasi, kapasitas, foto.
- Spesifikasi PC dan daftar software (mis. Python, Excel/VBA, software simulasi, perangkat IoT — **dikonfirmasi**).
- Jam operasional dan jadwal Open Laboratory.
- Layanan: peminjaman ruang untuk Sidang TA, Seminar Proposal, Seminar KP; pelatihan (mis. Kelas VBA untuk FEB).
- Tombol "Ajukan Peminjaman" mengarah ke Google Form.

### 7.9 Rekrutmen Aslab
- Status oprec (dibuka/ditutup), timeline, syarat, tahapan seleksi, FAQ.
- Tombol "Daftar" ke Google Form, hanya tampil saat status dibuka.
- Status diatur dari satu field di file data, sehingga halaman tidak perlu dihapus saat oprec tutup.

### 7.10 Kontak & Lokasi
- Alamat lengkap, lantai 4 Gedung Teknik Industri Undip.
- Peta (embed Google Maps atau link).
- Email lab, Instagram, TikTok, YouTube, LinkedIn (handle **dikonfirmasi**, lihat §8.4).
- Tanpa formulir kontak (hindari spam dan backend).

## 8. Branding (diambil dari Instagram @labdss.undip)

Diamati dari foto profil dan sampel postingan (Sep–Nov 2026: "Meet Our Team", "Module 1/2/3" Logpem, "Microsoft Excel VBA Training 2026", "Coming Soon", "Release Tugas Pendahuluan", "Pelatihan Logika Pemrograman").

### 8.1 Logo
- Logo DSS: bentuk organik/spiral orange dengan aksen kuning, di atas latar putih.
- Pada postingan, logo selalu tampil bersama logo Undip dan logo Teknik Industri di strip header kiri, dan teks "Laboratorium Decision Support System — Teknik Industri Universitas Diponegoro" di kanan.
- **Website wajib memakai file logo asli (SVG/PNG resolusi tinggi) dari lab**, bukan hasil crop dari Instagram.

### 8.2 Warna
Nilai di bawah diambil dari gambar IG yang sudah terkompresi, jadi **perkiraan**. Ganti dengan kode warna resmi jika file brand guideline lab ada.

| Peran | Perkiraan | Keterangan |
|---|---|---|
| Primary — Oranye DSS | `#F06000` | Warna utama logo, tombol, aksen |
| Secondary — Kuning/Amber | `#F0B808` | Aksen logo, highlight, badge |
| Gradasi poster | `#F07800` → `#FF9030` | Dipakai di latar poster; di web hanya untuk hero/aksen, bukan latar teks panjang |
| Netral terang | `#FFFFFF` / krem `#FFF8E8` | Latar utama halaman |
| Netral gelap | `#1E1E2A` (perkiraan dari jaket tim & teks) | Teks utama, footer |

**Aturan aksesibilitas:** teks putih di atas `#F06000` kontrasnya kurang dari 4.5:1 untuk teks kecil. Pakai teks gelap di atas oranye, atau oranye yang lebih gelap untuk tombol berteks kecil. Cek ulang semua pasangan warna dengan contrast checker saat desain.

### 8.3 Tipografi & gaya visual
- Poster IG memakai judul sans-serif sangat tebal, besar, kadang dengan efek 3D/ekstrusi putih ("MODULE 3", "COMING SOON").
- Elemen berulang: mockup jendela code editor & kursor pixel (praktikum pemrograman), amplop/folder, kartu putih rounded, bokeh oranye blur, foto tim berjaket hitam dengan logo oranye.
- **Penerjemahan ke web:** ambil karakternya, bukan kerumitannya.
  - Judul: sans-serif tebal (heavy/black) untuk H1/H2; body: sans-serif yang nyaman dibaca di layar.
  - Oranye sebagai aksen kuat di atas latar putih/krem, bukan oranye di seluruh halaman.
  - Motif code editor/kursor boleh dipakai di halaman Praktikum.
  - Hindari efek 3D, bokeh, dan gradasi berat di area teks; simpan untuk hero dan gambar.
- Font persis yang dipakai di poster belum diketahui → tanyakan ke tim desain/medkom lab.

### 8.4 Media sosial (dari footer postingan)
Footer setiap poster memuat 4 kanal (terkonfirmasi dari post resolusi penuh):

| Kanal | Nama/handle |
|---|---|
| Instagram | `labdss.undip` |
| TikTok | `labdss.undip` |
| YouTube | DSS Laboratory |
| LinkedIn | Decision Support System Laboratory |

URL lengkap YouTube dan LinkedIn masih perlu diambil dari aslab Media & PR. Footer website memakai urutan yang sama.

### 8.5 Pola tata letak poster yang dibawa ke web
- **Header strip:** logo Undip + logo Industrial Engineering Department di kiri, logo DSS + "Laboratorium Decision Support System — Teknik Industri Universitas Diponegoro" di kanan. Di web: header situs memuat logo DSS; logo Undip & TI ditaruh di footer.
- **Footer strip:** 4 ikon sosmed dalam kartu putih transparan. Di web: footer situs.
- **Label nama:** nama orang di kotak oranye semi-transparan, nama depan tebal. Di web: gaya caption kartu dosen/aslab.

### 8.6 Gaya bahasa
- Sapaan khas lab: **"Hi Decisioners!"**. Pakai di hero Beranda atau halaman Rekrutmen.
- Caption kepengurusan ditulis dalam English formal dan ditutup "Decision Support System Laboratory, Diponegoro University". Info praktikum ditulis dalam bahasa Indonesia santai. Website: halaman tetap formal; artikel kegiatan boleh lebih santai.

## 9. Model konten (Astro Content Collections)

Semua konten ada di `src/content/` dan `src/data/`. Aslab hanya mengedit folder ini dan `public/`.

```
src/content/
  dosen/{slug}.md          # bilingual: field _en untuk teks tetap
  praktikum/{slug}.md
  kegiatan/{yyyy-mm-dd-slug}.md
src/data/
  modul.json               # daftar file modul
  publikasi.json
  asisten.json
  instagram.json           # daftar URL post IG untuk mirror
  site.json                # kontak, sosmed, status oprec, link Google Form
public/
  modul/{praktikum}/{file}.pdf
  images/...
```

Contoh field (ringkas):

**dosen** — `nama`, `gelar`, `foto`, `jabatan`, `jabatan_en`, `keahlian[]`, `bio`, `bio_en`, `email`, `scholar`, `sinta`, `scopus`, `urutan`

**praktikum** — `nama`, `nama_en`, `semester`, `deskripsi`, `deskripsi_en`, `dosen_pengampu[]`, `tools[]`, `materi[]`

**kegiatan** — `judul`, `tanggal`, `kategori`, `cover`, `galeri[]`, `instagram` (opsional), lalu isi artikel Markdown

**modul.json** item — `praktikum`, `tahun`, `judul`, `file`, `disetujui_oleh`

**instagram.json** item — `url`, `tampil_di_beranda` (true/false)

**site.json** — `email`, `alamat`, `maps`, `sosmed{}`, `oprec{buka, link_form, periode}`, `form_peminjaman`

Skema divalidasi oleh Astro (Zod) saat build. Field wajib kosong atau format salah = build gagal, sehingga situs live tidak rusak.

## 10. Alur update konten (untuk aslab)

1. Edit/tambah file di `src/content`, `src/data`, atau `public/` (langsung di GitHub web juga bisa).
2. Commit ke branch baru, buka Pull Request.
3. Hosting membuat preview otomatis; cek tampilannya.
4. Koordinator aslab review (terutama modul: pastikan sudah disetujui dosen dan bukan kunci jawaban), lalu merge.
5. Situs live ter-update otomatis dalam beberapa menit.

Dokumentasi singkat "Cara update konten" disimpan di `README.md` repo, dengan contoh untuk tiap jenis konten.

## 11. Kebutuhan non-fungsional

| Aspek | Kebutuhan |
|---|---|
| Performa | Statis penuh; gambar dioptimasi (`astro:assets`, WebP/AVIF); embed IG dimuat lazy |
| Responsif | Mobile-first; mayoritas mahasiswa buka dari HP |
| Aksesibilitas | WCAG 2.1 AA: kontras warna, alt text semua foto, navigasi keyboard, heading berurutan |
| SEO | Title & meta description per halaman, Open Graph image, sitemap.xml, `hreflang` ID/EN |
| Keamanan | Tidak ada backend/form; hanya pastikan PDF tidak memuat data pribadi |
| Privasi | Foto aslab & dosen dengan izin; tanpa NIM/nomor HP publik |
| Analytics | Opsional, yang ringan dan tanpa cookie (mis. analytics bawaan hosting) |
| Browser | 2 versi terakhir Chrome, Firefox, Safari, Edge; Chrome Android |

## 12. Pertanyaan terbuka

| # | Pertanyaan | Pemilik |
|---|---|---|
| 1 | Hosting & domain: Vercel/Netlify/GitHub Pages dulu, atau langsung subdomain Undip (mis. `dss.ti.undip.ac.id`)? | Kepala lab + IT departemen |
| 2 | File logo resmi (SVG) dan kode warna resmi, ada brand guideline? | Medkom/desain lab |
| 3 | Font yang dipakai di poster IG | Medkom/desain lab |
| 4 | URL lengkap YouTube "DSS Laboratory" dan LinkedIn "Decision Support System Laboratory" | Aslab Media & PR |
| 5 | Konfirmasi gelar 8 dosen (§7.3) + data profil: bio, keahlian, Scholar/SINTA, foto resolusi penuh | Kepala lab |
| 6 | Visi, misi, sejarah, dan bidang keilmuan resmi lab | Kepala lab |
| 7 | Modul tahun berapa saja yang tersedia dan sudah disetujui dosen | Koordinator praktikum |
| 8 | Siapa pemilik repo GitHub (akun lab, bukan akun pribadi) agar tidak hilang saat aslab lulus | Kepala lab |
| 9 | Persetujuan foto aslab (aktif & alumni) | Koordinator aslab |

## 13. Risiko

| Risiko | Mitigasi |
|---|---|
| Konten basi setelah aslab angkatan pembuat lulus | Repo di akun/organisasi GitHub milik lab; README cara update; serah-terima jadi bagian regenerasi aslab |
| Kunci jawaban/soal ikut terunggah | Aturan §7.5 + wajib review PR oleh koordinator sebelum merge |
| Embed Instagram berubah/diblok | Fallback kartu link; konten utama tetap di artikel milik sendiri |
| Repo membengkak karena PDF | Batas 20 MB/file, kompres PDF; jika total > 1 GB pindahkan PDF lama ke penyimpanan terpisah |
| Warna branding tidak lolos kontras | Cek kontras saat desain; sediakan varian oranye gelap untuk teks/tombol kecil |

## 14. Tahapan

| Fase | Isi | Selesai jika |
|---|---|---|
| 0. Persiapan konten | Jawab pertanyaan terbuka §12, kumpulkan data dosen, logo, foto, modul | Semua aset di satu folder Drive |
| 1. Desain | Wireframe + mockup Beranda, Dosen, Praktikum detail, Kegiatan | Disetujui kepala lab |
| 2. Build v1 | Setup Astro, content collections, semua halaman ID | Semua halaman di §6 tampil dengan konten asli |
| 3. Bilingual | Versi EN untuk halaman tetap | `/en` lengkap, `hreflang` benar |
| 4. QA & launch | Cek Lighthouse, aksesibilitas, link rusak, uji update oleh aslab non-developer | Indikator §2 terpenuhi, aslab berhasil menambah 1 kegiatan sendiri |
| 5. Serah-terima | README, sesi singkat untuk aslab | Minimal 2 aslab bisa update tanpa bantuan |
