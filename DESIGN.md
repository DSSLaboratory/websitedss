# Aturan desain Lab DSS

Aturan ini berlaku untuk semua perubahan tampilan. Kalau saran sebuah skill bertentangan dengan dokumen ini, dokumen ini yang menang. Kalau pengelola lab minta lain, permintaannya yang menang, lalu perbarui dokumen ini.

Nilai token hidup di `src/styles/global.css`. Kalau angkanya berbeda, kode yang benar dan dokumen ini yang diperbaiki.

## 1. Arah

**Ide utama:** situs ini satu breadboard yang menyala. Sinyal mengalir lewat alat-alat praktikum sampai menjadi keputusan.

Yang membuatnya milik Lab DSS, bukan template:

- benda dari lab sendiri: breadboard, kabel, LED, chip, Arduino, ExtendSim, Odoo, Excel, jaket hitam berlogo;
- warna penuh per bagian, seperti poster Instagram lab;
- ilustrasi isometrik dengan satu gaya di semua halaman.

Uji cepat: ganti nama lab di layar itu dengan nama lab lain. Kalau masih cocok, desainnya belum cukup khas.

## 2. Warna

| Latar | Teks di atasnya | Kontras | Dipakai untuk |
|---|---|---|---|
| `--board` `#fafaf7` | `--ink` | > 15:1 | Dasar halaman |
| `--board` | `--muted` `#55536a` | 7,09:1 | Tanggal, keterangan |
| `--board` | `--orange-ink` `#b84800` | 5,06:1 | Teks atau tautan oranye |
| `--orange` `#ed5e02` | `--ink` | 5,05:1 | Pembuka Beranda dan Kegiatan, tombol utama |
| `--yellow` `#ecb705` | `--ink` | 9,23:1 | Bagian modul, LED |
| `--c-logpem` `#1e1d26` | putih | 16,7:1 | Logika Pemrograman |
| `--c-iot` `#007a82` | putih | 5,11:1 | Internet of Things |
| `--c-sim` `#3b5b7a` | putih | 7,09:1 | Simulasi Komputer |
| `--c-pti` `#714b67` | putih | 7,23:1 | Proyek Teknik Industri |
| `--c-vba` `#107c41` | putih | 5,27:1 | VBA |
| `#f6dccb` | `--ink` | 13,0:1 | Hanya ilustrasi tambahan di halaman modul |

- **Jangan** pakai teks putih di atas oranye. Kontrasnya hanya 3,39:1.
- **Jangan** pakai kuning atau oranye `#ed5e02` sebagai warna teks di papan.
- Satu bagian halaman memakai satu warna penuh. Warna alat praktikum hanya untuk praktikum itu.
- `--rail-red` dan `--rail-blue` selalu berpasangan sebagai rel: pemisah bagian, dan garis di atas judul bab modul.
- Tidak ada gradasi warna, teks bergradasi, kaca buram, atau cahaya di belakang elemen.
- Jendela alat (`src/components/tools/`) boleh memakai warna asli aplikasinya, karena meniru Odoo, Excel, dan Arduino.

## 3. Huruf

- **Judul:** Archivo sempit, `font-weight: 900`, `font-stretch: 78–82%`, rata kiri, `text-wrap: balance`.
- **Isi:** Archivo 17px, tinggi baris 1,55. Halaman modul 18px dan 1,65.
- **JetBrains Mono** hanya untuk kode dan serial monitor. **Carlito** hanya di dalam lembar Excel.
- Teks biasa paling kecil 14px. Ukuran 12–13px hanya untuk label kecil dan isi jendela alat.
- Baris teks paling panjang sekitar 66 karakter (`66ch`).
- Huruf kalimat, bukan HURUF BESAR semua. Tidak ada label kecil berjarak huruf lebar di atas judul.

## 4. Tata letak

- Lebar isi `--wrap` 1200px. Bagian berwarna penuh memanjang selebar layar.
- Radius: `--r` 4px untuk tombol dan label, 6px untuk gambar, jendela, dan kartu. Pengecualian: kartu anggota, karena meniru poster perkenalan.
- Menu utama paling banyak sembilan. Kalau mau menambah, ganti salah satu.
- Susunan tiap bagian harus berbeda dari bagian sebelumnya. Jangan menumpuk bagian berisi deretan kartu yang sama.
- Satu tombol utama per layar, paling banyak satu tombol garis (`.cta--garis`) di sebelahnya.
- Target sentuh minimal 44 × 44px.
- Di HP isi penting tidak boleh kepotong. Jendela alat, model, dan tabel disusun ulang supaya muat, bukan digeser ke samping. Pengecualian: deretan pilihan dan alur praktikum, yang memang diusap dan menampakkan bagian berikutnya.
- Halaman praktikum di HP dan tablet: judul, deskripsi, lalu langsung jendela alat. Data praktikum di bawahnya.
- Cek di 390, 768, 1024, dan 1440px. Menu berubah jadi tombol di bawah 1024px. Halaman tidak boleh bisa digeser ke samping.

## 5. Komponen yang sudah ada

Pakai ini dulu sebelum membuat yang baru.

| Kebutuhan | Pakai |
|---|---|
| Kepala halaman biasa | `PageHead.astro` |
| Tombol | `.cta`, `.cta--ink`, `.cta--garis` |
| Tautan teks | `.link` |
| Papan berlubang, rel pemisah | `.holes`, `.rail` |
| Data seperti log, tabel, atau jadwal | `SerialMonitor`, `Workbook` (tabel lebar: kelas `tumpuk`), `GanttChart` |
| Contoh materi tiap praktikum | `ContohModul.astro`, sumbernya di `src/data/contoh.ts` |
| Kartu kegiatan | `KegiatanCard.astro` |
| Kartu dosen atau aslab | `AnggotaCard.astro`. Logo beranimasi kecil di pojok kiri atas, tidak di belakang orangnya |
| Rangkaian Arduino 3D | `tools/SimulatorArduino.astro`, datanya di `src/simulasi/rangkaian.ts` |
| Tahapan praktikum | `AlurPraktikum.astro`. `geser`: section berhenti dan scroll turun menggeser adegannya (Beranda, `/praktikum`). Tanpa `geser`, di HP diusap atau dipilih lewat nomor |
| Lima praktikum di Beranda | `PanggungAlat.astro`. Laptop: tab. HP dan tablet: semua panel ke bawah, tab menempel dan warna latar mengikuti panel |
| Gambar, catatan, ilustrasi di modul | `modul/Gambar`, `modul/Catatan`, `modul/Ilustrasi` |
| Latihan, kuis, Python di modul | Bank soal `src/belajar/bank/`, tampilannya `src/styles/belajar.css`. Lampu `.lampu`: satu LED per soal, salah juga ditandai garis |
| Video belajar | `pages/modul/video/[no].astro`, datanya di `src/data/video.json`. Pemutar bawaan browser tanpa tombol unduh, tidak pernah berputar sendiri, selalu ada subtitle dan naskah |
| Data belum ada | `.empty-note` dengan kalimat yang jujur |

`PageLoader.astro` adalah logo beranimasi buatan pengelola. Jangan diubah atau dihapus tanpa diminta.

## 6. Ilustrasi

- Satu gaya: isometrik, objek di atas papan, cahaya dari kiri atas, tanpa garis tepi. Digambar dengan kode di `scripts/ilustrasi/`, bukan model gambar.
- Objeknya harus menjelaskan isi. Sampul modul VBA 3 menumpuk Application, Workbook, Worksheet, dan Range karena itulah materinya.
- Alas sampul modul selalu papan putih, supaya terbaca di semua warna praktikum.
- Ilustrasi yang menggantikan foto diberi label "Ilustrasi". Begitu foto aslinya ada, pakai fotonya.
- Ilustrasi di halaman modul diberi label "Ilustrasi tambahan", karena tidak ada di PDF aslinya.
- Ilustrasi modul bergaya datar, selebar 480 unit, huruf paling kecil 17 unit supaya terbaca di HP. Adegannya di `src/ilustrasi/<praktikum>.ts`, dirakit dari alat di `alat.ts`.
- Satu ilustrasi menjelaskan satu konsep, memakai angka dan kode dari modulnya. Angka yang dibuat sendiri disebut "hanya contoh" di keterangannya.
- Gambar diamnya harus sama dengan akhir geraknya, dan keterangannya tidak menyebut benda yang hanya muncul saat bergerak.
- Model 3D (`src/simulasi/model.ts`) mengikuti gaya yang sama: kamera ortografik, cahaya dari kiri atas, warna polos tanpa garis tepi. Ukurannya mengikuti benda asli, 1 satuan = 2,54 mm.
- Kabel dan pin di model harus lolos `node scripts/cek_rangkaian.ts` dan `.claude/skills/desain-dss/cek-kabel.js`: sambungannya benar, dan tidak ada kabel yang menembus benda lain. Benda yang bergerak ditaruh di area kosong, bukan di atas rangkaian. Warna kabel: merah 5V, hitam GND, warna lain untuk sinyal.
- Tidak ada emoji dan ikon generik (bintang, petir, roket). Ikon merek diambil dari `public/images/icons/`.

## 7. Gerak

Gerak harus menjelaskan sesuatu: urutan, sebab-akibat, atau perpindahan.

| Jenis | Durasi | Alat |
|---|---|---|
| Hover, fokus, tekan | 150ms | CSS `--t-fast` |
| Pindah tab, muncul | 250–350ms | Motion (`motion`) |
| Objek masuk atau "tercolok" | 500–600ms, `back.out(1.3–1.6)` | GSAP |
| Mengikuti scroll | `ease: 'none'` + `scrub` | GSAP ScrollTrigger |

- Impor GSAP lewat `src/scripts/gerak.ts`.
- Keadaan akhir ditulis di CSS. Tanpa JavaScript halaman tetap utuh.
- Cek `tenang` (`prefers-reduced-motion`) sebelum menjalankan gerak apa pun.
- Animasikan `transform`, `opacity`, dan `clip-path`. Jangan `width`, `height`, `top`, atau `left`.
- Jangan menambah animasi yang berulang tanpa henti. Adegan yang lebih dari beberapa detik diputar sekali dan punya tombol putar ulang. Yang sudah ada dan boleh tetap: loader logo, kursor Serial Monitor, aliran di jendela ExtendSim, dan bola logo saat kartu anggota disorot.
- Paling banyak satu bagian per halaman yang mengunci scroll, dan di HP paling lama dua layar scroll. Bagian yang isinya bisa lebih tinggi dari layar tidak boleh dikunci.
- Di HP pakai CSS `position: sticky` untuk mengunci, bukan `pin` GSAP, supaya tidak bergetar saat bilah alamat sembunyi.
- Simulasi 3D baru berjalan setelah tombolnya ditekan atau inputnya diubah, dan selalu bisa dihentikan. Suara mati sampai dinyalakan.
- Satu bagian halaman punya satu gerak utama. Jangan semua elemen muncul dengan cara yang sama.

## 8. Tulisan

- Bahasa Indonesia sehari-hari yang rapi. Halaman tetap juga punya versi Inggris (`src/i18n.ts`).
- Judul menyebut isinya. "Alur praktikum", bukan "Cara kerja kami".
- Jendela alat praktikum berisi contoh dari modul praktikum itu, bukan perkenalan atau info umum lab.
- Tombol menyebut tujuannya: "Buka modul", "Unduh PDF".
- Tanpa tanda seru, kata promosi, testimoni, atau angka capaian yang tidak ada sumbernya.
- Soal latihan memberi petunjuk dulu, baru jawabannya kalau diminta. Kata yang dipakai "Belum tepat", bukan "Salah".
- Data yang belum ada ditulis apa adanya: "Belum ada modul yang diunggah".

## 9. Privasi

- Progres belajar hanya disimpan di browser pengunjung (`localStorage`). Tidak ada login, dan tidak ada jawaban yang dikirim.
- Tidak ada NIM dan nomor HP di situs, gambar, atau PDF.
- Nama, foto, email, dan ID LINE hanya tampil dengan izin pemiliknya.
- Periksa juga tangkapan layar di dalam gambar.

## 10. Kalau saran skill berbeda

| Skill | Sarannya | Di situs ini |
|---|---|---|
| unslop | Tebal huruf paling tinggi 600 | Judul tetap 900, mengikuti poster lab |
| unslop | Satu aksen dan permukaan netral | Warna penuh per bagian dipertahankan |
| unslop, genjutsu | Berhenti menunggu persetujuan arah | Arah sudah ditetapkan di sini. Berhenti hanya kalau arahnya mau diubah |
| antislop-ui | Hindari pola titik di latar | `.holes` boleh, karena breadboard adalah ide utamanya |
| antislop-ui | Hindari jendela alat tiruan | Jendela alat boleh kalau isinya data lab yang asli |
| taste-skill | Minimal delapan bagian per halaman | Ikuti isi. Jangan menambah bagian demi jumlah |
| taste-skill | Pilih huruf dan gaya lewat `style.mjs` | Tidak dijalankan. Huruf dan gaya sudah tetap |
| ui-ux-pro-max | Buat design system baru | Pakai hanya pencarian `--domain`. Jangan buat `MASTER.md` |
| claude-drawing-skill | 83 gaya gambar | Hanya isometrik |
