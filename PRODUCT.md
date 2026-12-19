# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Praktikan Teknik Industri Undip** (utama): membuka situs dari desktop maupun HP untuk tahu praktikum apa yang dipegang lab, alurnya, dan mengunduh modul tahun lalu.
- **Calon asisten lab**: mencari syarat, tahapan, dan kapan rekrutmen dibuka.
- **Dosen dan departemen**: menunjukkan lab, dosen, riset, dan kegiatan ke asesor akreditasi, mitra, atau calon mahasiswa.
- **Peserta luar** (mis. mahasiswa FEB untuk kelas VBA): mencari pelatihan yang terbuka dan cara menghubungi lab.

## Product Purpose

Situs profil statis Laboratorium Decision Support System (DSS), Departemen Teknik Industri, Universitas Diponegoro. Satu alamat resmi yang tidak tenggelam di feed Instagram: siapa labnya, siapa dosennya, praktikum apa saja, arsip modul, kegiatan, fasilitas, rekrutmen, kontak. Berhasil bila mahasiswa berhenti bertanya "modul tahun lalu ada di mana?" dan aslab bisa menambah kegiatan baru dalam < 15 menit lewat file konten.

## Positioning

Lab yang memegang lima praktikum berbasis teknologi di TI Undip: Logika Pemrograman (Python), Internet of Things (Arduino), Simulasi Komputer, Praktikum Proyek Teknik Industri (Odoo), dan VBA (Excel). Bidangnya bersambung dari logika dan kode, data dari perangkat, model simulasi, sampai keputusan. Satu-satunya lab di departemen yang arsip modulnya terbuka untuk diunduh.

## Operating Context

- Ruang lab di Lantai 4, Gedung Departemen Teknik Industri, kampus Tembalang. Ruang juga dipakai untuk Sidang TA, Seminar Proposal, Seminar KP.
- Ritme praktikum per modul: pre-test & briefing, praktikum di lab, laporan & post-test. Skenario modul IoT digambar sebagai flowchart (draw.io).
- Kepengurusan aslab berganti per tahun ajaran (2026/2027: lima divisi). Instagram @labdss.undip adalah kanal pengumuman utama.

## Capabilities and Constraints

- Astro 7, statis penuh, tanpa backend/login. Konten di Markdown/JSON (`src/content`, `src/data`), divalidasi Zod saat build.
- Bilingual: halaman tetap ID + EN; kegiatan, modul, rekrutmen hanya ID.
- Formulir (peminjaman ruang, oprec) hanya tautan ke Google Form.
- Belum diputuskan: domain/hosting, email resmi lab, URL YouTube & LinkedIn, visi-misi resmi, pengelola praktikum Proyek TI dan VBA.

## Brand Commitments

- Nama: Laboratorium Decision Support System (Lab DSS), Teknik Industri Universitas Diponegoro.
- Logo resmi spiral oranye-kuning: `public/images/logo-dss.svg`; animasi loader resmi: `src/components/PageLoader.astro` (dibuat pengelola, dipakai di halaman pertama tiap sesi).
- Warna logo: oranye `#ED5E02`, kuning `#ECB705`.
- Sapaan khas di media sosial: "Hi Decisioners!".

## Evidence on Hand

- 8 dosen (nama & gelar dari post IG resmi 28 Sep 2026); profil detail (bio, keahlian, foto, Scholar/SINTA) belum ada.
- 5 praktikum dengan materi Logpem modul 1–3; 6 artikel kegiatan dari caption IG asli.
- Foto: gedung TI (`public/images/foto/gedung-ti.webp`, sumber undip.ac.id), foto asisten & divisi dari Drive company profile (`assets-src/drive/`, data pribadi, perlu izin), cutout menyusul.
- Syarat oprec 2025 (Panduan Pendaftaran DSS 2025).
- Tidak ada: testimoni, angka capaian, publikasi, file modul PDF. Jangan dikarang.

## Product Principles

1. Modul dan informasi praktikum lebih penting dari promosi.
2. Semua fakta dari sumber lab; yang belum ada ditampilkan sebagai kosong yang jujur.
3. Bisa diperbarui aslab tanpa menyentuh kode tampilan.
4. Lab dikenali dari materinya sendiri (praktikum, gedung, orang), bukan template kampus yang kaku dan bukan situs produk SaaS.
5. Beranda memperkenalkan lab secara utuh: praktikum dan modul, pelatihan terbuka, dan jalan menjadi asisten.

## Accessibility & Inclusion

WCAG 2.1 AA: kontras teks ≥ 4,5:1, navigasi keyboard, fokus terlihat, target sentuh ≥ 44px, reduced motion dihormati. Pengunjung datang dari desktop maupun HP; animasi harus ringan di HP dan hanya di tempat yang tepat.
