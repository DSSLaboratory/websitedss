---
name: desain-dss
description: Alur wajib untuk setiap perubahan tampilan situs Lab DSS. Pakai sebelum mengubah layout, warna, huruf, komponen, ilustrasi, animasi, atau halaman apa pun di repo ini, termasuk saat pengguna bilang "redesign", "rapikan tampilan", "tambah animasi", "bikin halaman baru", atau "ubah desain". Memuat bundle skill desain, aturan DESIGN.md, dan pemeriksaan akhir.
---

# Memperbarui desain Lab DSS

Tidak perlu untuk perubahan isi saja, misalnya menambah kegiatan di `src/content/` atau data di `src/data/`.

## 1. Baca

1. `DESIGN.md`. Aturan di sana mengalahkan saran skill mana pun.
2. `setup.md`, bagian peta folder dan batasan.

## 2. Panggil bundle skill

Panggil dengan tool Skill, dalam urutan ini. Skill yang sudah dimuat di sesi yang sama tidak perlu dipanggil lagi.

**Selalu**

| Skill | Gunanya di sini |
|---|---|
| `using-superpowers` | Memastikan skill dipakai dan klaim selesai punya bukti |
| `karpathy-guidelines` | Perubahan sekecil mungkin, asumsi ditulis |
| `ponytail` | Pakai komponen yang sudah ada dulu |
| `caveman` | Laporan ke pengguna singkat |
| `graphify` | `graphify query` untuk mencari siapa memakai komponen yang akan diubah |
| `ui-ux-pro-max` | Cari aturan UX per masalah dengan `--domain ux` |
| `taste-skill` | Arah visual dan komposisi (dulu bernama `design-taste-frontend`) |
| `unslop` | Audit dan sembilan tahap perbaikan |
| `antislop-ui` | Daftar periksa tanda tampilan buatan AI |

**Kalau perubahannya menyentuh hal ini**

| Menyentuh | Panggil |
|---|---|
| Gambar atau ilustrasi | `claude-drawing-skill` |
| Animasi | `gsap`, `gsap-frameworks`, `cast` (genjutsu) |
| Animasi yang mengikuti scroll | tambah `gsap-scrolltrigger` |

Skill yang tidak terpasang dilewati. Sebutkan namanya di laporan akhir.

## 3. Kerjakan

1. Jalankan situs (`npm run dev`) dan lihat halaman yang akan diubah, di desktop dan HP.
2. Tulis dalam satu atau dua kalimat apa yang berubah dan kenapa.
3. Cari komponen yang bisa dipakai di `DESIGN.md` bagian 5. Cek pemakainya sebelum mengubahnya.
4. Ubah. Halaman bilingual ada di `src/views/`, jadi isi teks ID dan EN.
5. Gambar baru: tambah adegan di `scripts/ilustrasi/`, cetak ke `public/images/ilustrasi/`, lalu buka gambarnya.

## 4. Periksa

Jangan bilang selesai sebelum semua ini dijalankan dan hasilnya dibaca.

1. `npm run build` lolos.
2. Buka tiap halaman yang berubah di lebar 390, 768, 1024, dan 1440px. Lihat hasilnya dengan mata.
3. Di lebar 390 dan 1440px, jalankan isi `.claude/skills/desain-dss/cek.js` di konsol halaman. Hasilnya harus `[]`.
4. Coba tombol, tab, dan menu dengan mouse dan keyboard.
5. Nyalakan mode gerak dikurangi. Semua isi tetap terbaca.
6. Bandingkan dengan `DESIGN.md` bagian 2 sampai 9.

## 5. Tutup

- Aturan atau komponen berubah: perbarui `DESIGN.md`. Struktur file berubah: perbarui `setup.md`.
- Segarkan graf: `graphify update src`, lalu salin isi `src/graphify-out/` ke `graphify-out/`.
- Laporkan apa yang berubah, apa yang sudah diperiksa, dan apa yang belum.
- Push ke `main` langsung tayang di situs. Lakukan hanya kalau pengguna memintanya.
