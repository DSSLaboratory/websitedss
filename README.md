# Website Lab DSS

Situs profil Laboratorium Decision Support System, Teknik Industri Undip. Situs ini statis: tidak ada login atau database. Semua isi ada di file dalam repo ini.

Panduan ini untuk asisten lab yang memperbarui isi. Kamu tidak perlu bisa coding. Untuk penjelasan teknis, baca `setup.md`.

## Melihat situs di laptop

Butuh [Node.js](https://nodejs.org) versi 22.23 atau lebih baru.

```bash
npm install      # sekali saja, di awal
npm run dev      # buka http://localhost:4321
npm run build    # cek semua isi; jalankan sebelum mengirim perubahan
```

Kalau ada isi yang salah format, `npm run build` gagal dan menyebut nama file serta kolomnya. Perbaiki kolom itu, lalu ulangi.

## Menambah kegiatan

1. Buka folder `src/content/kegiatan/`.
2. Salin salah satu file yang ada. Beri nama `tahun-bulan-tanggal-judul-singkat.md`, misalnya `2027-02-14-pelatihan-vba-feb.md`.
3. Ubah isinya:

```md
---
judul: Pelatihan VBA untuk FEB 2027
tanggal: 2027-02-14
kategori: Kelas VBA FEB
ringkasan: Satu kalimat yang muncul di daftar kegiatan.
instagram: https://www.instagram.com/p/XXXXXXXX/
---

Tulis ceritanya di sini. Kosongkan satu baris untuk paragraf baru.
```

- `cover` boleh dikosongkan. Selama kosong, kartu memakai ilustrasi sesuai kategorinya dan diberi label "Ilustrasi".
- `kategori` harus salah satu dari: `Praktikum`, `Pelatihan`, `Kelas VBA FEB`, `Open Laboratory`, `Sidang & Seminar`, `Internal`, `Lainnya`.
- `instagram` boleh dihapus kalau tidak ada.
- Kalau judul atau ringkasan memuat titik dua (`:`), apit dengan tanda kutip.

### Menambah foto dokumentasi

1. Pastikan orang di foto setuju fotonya tampil di situs.
2. Kecilkan foto (lebar sekitar 1600 px) dan taruh di `public/images/kegiatan/`.
3. Tambahkan alamatnya di file kegiatan:

```md
cover: /images/kegiatan/pelatihan-vba-1.jpg
galeri:
  - /images/kegiatan/pelatihan-vba-2.jpg
  - /images/kegiatan/pelatihan-vba-3.jpg
```

`cover` jadi gambar utama. `galeri` tampil di bagian Dokumentasi, bersama post Instagram-nya.

Empat kegiatan terbaru otomatis muncul di Beranda. Semua kegiatan muncul di halaman Kegiatan dan kalendernya.

## Menerbitkan dan menambah modul

> Hanya modul final yang **sudah disetujui dosen pengampu**. Jangan unggah kunci jawaban, soal tes, nilai, atau data praktikan. File yang sudah online tidak bisa ditarik kembali sepenuhnya.

### Menerbitkan atau menarik modul

Modul tampil di situs kalau `disetujui_oleh` di `src/data/modul.json` terisi. Isi dengan nama dosen yang menyetujui:

```json
"disetujui_oleh": "Nama dosen yang menyetujui"
```

Kosongkan untuk menarik modul itu dari situs: halaman, gambar, dan PDF-nya tidak ikut terpasang. Tetapi semua file yang di-commit tetap terbaca di GitHub, karena repo ini publik. Jadi commit PDF dan isi modul hanya setelah disetujui.

### Data pribadi di PDF

Beberapa PDF asli memuat NIM, email, dan ID Line asisten atau daftar kelompok praktikan. PDF asli disimpan di `modul-praktikum/`, yang tidak ikut ke GitHub. File yang diunduh pengunjung ada di `public/modul/`, yaitu salinan tanpa halaman tersebut.

### Menambah modul baru dari PDF

Butuh Python dengan `pip install pymupdf pillow`.

1. Taruh PDF di `modul-praktikum/`.
2. Tambah satu entri di `scripts/modul_pdf.json`. Contoh paling dekat: salin entri praktikum yang sama, lalu ganti nama file, `id`, dan nomor halaman tiap modul. Isi `pribadi` dengan nomor halaman yang memuat data pribadi. Kalau hanya sebagian PDF yang milik lab, isi `ambil` dengan halaman awal dan akhirnya, seperti pada entri `pti`.
3. Tambah datanya di `src/data/modul.json`, dengan `id` yang sama.
4. Jalankan:

```bash
python scripts/modul_pdf.py <nama entri>         # buat halaman web dan gambarnya
python scripts/modul_pdf.py --cek <nama entri>   # hitung kata yang belum pindah
python scripts/modul_pdf.py --unduhan            # buat salinan PDF untuk diunduh
```

`--unduhan` berhenti kalau masih menemukan NIM, email, atau ID Line di salinannya.

### Memperbaiki isi halaman modul

Edit langsung file di `src/content/modul/`. `##` adalah bab dan `###` subbab; daftar isi dibuat dari keduanya. Kalau modul itu dibuat ulang dari PDF, suntingan tangan akan tertimpa.

Yang bisa disisipkan di antara paragraf:

```mdx
<Catatan judul="Ingat">Hal yang perlu ditonjolkan.</Catatan>

<Ilustrasi nama="percabangan">Keterangan gambar.</Ilustrasi>
```

Latihan, kuis, dan contoh Python tidak ditulis di file `.mdx`. Semuanya ada di `src/belajar/bank/<praktikum>.ts`:

- `latihan`: satu soal yang muncul di akhir sub bab `sub`.
- `kuis`: soal di akhir bab.
- `coba`: kode Python yang bisa dijalankan di halaman.
- Pada soal `pilihan`, jawaban yang benar **selalu ditulis pertama**. Urutannya diacak sendiri saat tampil.

Setelah mengubah soal, jalankan `node scripts/cek_soal.ts`. Pemeriksa itu mencocokkan sub babnya dan menjalankan soal Python.

### Menambah video Python

Daftarnya di `src/data/video.json`. Videonya disimpan di Cloudflare dan hanya bisa diputar dari situs ini. Subtitle dan sampulnya di `public/video/python/`. Video tanpa `detik` tampil dengan tulisan "Menyusul".

Repo ini publik, jadi **jangan commit file videonya**.

1. Potong videonya jadi bagian 10 detik ke `assets-src/video-web/11/` (folder ini tidak ikut di-commit):

   ```
   mkdir assets-src/video-web/11
   cd assets-src/video-web/11
   ffmpeg -i video-11.mp4 -c:v libx264 -preset slow -crf 23 -tune animation -g 150 -pix_fmt yuv420p -af "pan=mono|c0=.5*c0+.5*c1" -c:a aac -b:a 96k -map_metadata -1 -f hls -hls_time 10 -hls_playlist_type vod -hls_segment_type fmp4 -hls_fmp4_init_filename awal.mp4 -hls_segment_filename "%03d.m4s" daftar.m3u8
   ```

   Jangan ganti bagian `pan=mono` dengan `-ac 1`: volumenya naik 3 dB dan suaranya pecah.

   Lalu kirim dari folder utama. Semua folder di `assets-src/video-web/` harus lengkap, karena yang tidak ada akan ikut hilang dari Cloudflare:

   ```
   npx wrangler deploy --config penyimpanan-video/wrangler.jsonc
   ```

2. Taruh `11.vtt` (subtitle) dan `11.webp` (cuplikan 1280 x 720) di `public/video/python/`.
3. Lengkapi barisnya di `video.json`: `detik`, `inti` (satu kalimat yang harus diingat), `bab` (nama file modul), dan `sub` (angka sub bab). Tautannya muncul sendiri di akhir sub bab itu.
4. Kalau ada soal kuis yang dijelaskan video itu, tambahkan `video: 11` pada soalnya di bank soal. Tautannya muncul saat jawabannya belum tepat.

Nama ilustrasi yang tersedia: semua nama di `src/ilustrasi/*.ts`, ditambah `variabel`, `percabangan`, `perulangan`, `fungsi`, `setuploop`, `ultrasonik`, `bluetooth`, `antrian`, `blok`, `makro`, `userform`, `objek`, `erp`.

Di teks biasa, tanda `{` dan `<` ditulis `\{` dan `\<`. Di dalam blok kode tidak perlu.

## Mengganti asisten lab

Semua ada di `src/data/asisten.json`. Untuk periode baru, tambahkan satu blok dengan `"aktif": true` dan ubah blok lama menjadi `"aktif": false`.

Tiap anggota:

```json
{
  "nama": "Nama Lengkap",
  "panggilan": "Nama",
  "jabatan": "Staff of Human Resource",
  "angkatan": "2025",
  "email": "nama@gmail.com",
  "line": "id_line",
  "instagram": "https://www.instagram.com/akun/"
}
```

`panggilan` harus bagian dari `nama`, karena bagian itu yang ditebalkan. `instagram` boleh dihapus; kartunya lalu menuju post IG divisi. `email` dan `line` (ID-nya saja) juga boleh dihapus; ikonnya ikut hilang.

**Minta izin dulu** sebelum menampilkan nama, foto, email, ID LINE, dan akun seseorang. Jangan pernah mencantumkan NIM atau nomor HP.

## Foto dosen dan asisten

Tiap orang butuh dua file bernama sama, yaitu nama tanpa gelar, huruf kecil, spasi jadi tanda hubung (`m-alief-widjonarko`):

| File | Folder |
|---|---|
| Foto asli `.jpg`, 1600 x 2000, puncak kepala sekitar 8% dari atas | `src/assets/anggota/` |
| Foto tanpa background `.png`, kanvas sama persis | `src/assets/anggota/tanpa-bg/` |

Bayangannya dibuat otomatis, dan logo kecil di pojok kartu sudah terpasang sendiri. Tanpa file `.png`, kartu menampilkan foto biasa. Tanpa keduanya, kartu menampilkan nama panggilan.

## Isi lain

| Yang diubah | File |
|---|---|
| Profil dosen: keahlian, bio, email, Scholar, SINTA | `src/content/dosen/` |
| Materi praktikum | `src/content/praktikum/` |
| Buka atau tutup rekrutmen, syarat, tahapan, link formulir | `src/data/site.json`, bagian `oprec` |
| Email lab, media sosial, formulir peminjaman ruang | `src/data/site.json` |
| Visi, misi, topik riset, fasilitas | `src/data/profil.json` |
| Proyek lab | `src/data/proyek.json`. Logo di `public/images/proyek/`, isi `logo` dengan alamatnya |
| Publikasi | Otomatis: `node scripts/publikasi.ts`. ID OpenAlex dosen ada di `src/content/dosen/*.md` |
| Post Instagram di halaman Kegiatan | `src/data/instagram.json` |

## Mengirim perubahan

Situs ini terhubung ke Vercel. Setiap perubahan yang masuk ke cabang `main` di GitHub otomatis dibangun dan dipasang dalam beberapa menit.

Cara termudah, langsung di GitHub tanpa laptop:

1. Buka file yang mau diubah di [repo ini](https://github.com/DSSLaboratory/websitedss), lalu klik ikon pensil.
2. Ubah isinya, klik **Commit changes**, dan pilih **Create a new branch** supaya koordinator bisa memeriksa dulu.
3. Koordinator memeriksa pratinjau yang dibuat Vercel (login dengan akun Vercel lab), lalu menggabungkannya (**Merge**).

Kalau ada isi yang salah format, pemasangan gagal dan situs lama tetap tampil. Pesan kesalahannya ada di Vercel, di bagian **Deployments**.

## Pengaturan hosting

- Situs dipasang di Vercel, akun lab, proyek `lab-dss`: https://lab-dss.vercel.app
- Saat punya domain sendiri, ganti variabel lingkungan `SITE_URL` dengan alamatnya, misalnya `https://dss.ti.undip.ac.id`. Sitemap dan gambar preview saat link dibagikan memakai alamat ini.
