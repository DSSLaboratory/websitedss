import type { Bab } from '../soal';

export default {
  'pti-2025-modul-10': {
    latihan: [
      { sub: 'A.', tanya: 'Bagian penjualan dan gudang memakai ERP yang sama. Kenapa stok yang dilihat keduanya selalu sama?', pilihan: ['Datanya disimpan di satu database terpusat', 'Keduanya saling mengirim email', 'Stoknya diisi dua kali', 'Laporannya dicetak tiap pagi'], petunjuk: 'Lihat ke mana semua modul ERP terhubung.', kenapa: 'Semua modul membaca dan menulis ke database yang sama.' },
      { sub: 'Proses Bisnis', tanya: 'Susun proses Order-to-Cash.', urut: ['Terima pesanan pelanggan', 'Kirim barang', 'Kirim tagihan', 'Terima pembayaran'], petunjuk: 'Namanya berarti dari pesanan sampai uang diterima.', kenapa: 'O2C dimulai dari pesanan pelanggan dan berakhir saat pembayaran diterima.' },
      { sub: 'D.', tanya: 'Modul Inventory, Manufacturing, dan Purchase di Odoo termasuk kategori apa?', pilihan: ['Supply Chain', 'Sales', 'Services', 'Productivity'], petunjuk: 'Ketiganya mengurus barang dan bahan.', kenapa: 'Supply Chain mengelola produksi, distribusi, dan pengadaan barang.' },
      { sub: 'F.', tanya: 'Seseorang menjual sepeda bekasnya ke orang lain lewat situs lelang. Jenis e-commerce apa ini?', pilihan: ['C2C', 'B2C', 'B2B', 'C2B'], petunjuk: 'Penjual dan pembelinya sama-sama perorangan.', kenapa: 'C2C berarti consumer to consumer.' },
    ],
    kuis: [
      { sub: 'A.', tanya: 'Apa kepanjangan ERP?', pilihan: ['Enterprise Resource Planning', 'Electronic Resource Program', 'Enterprise Report Processing', 'Efficient Resource Production'], kenapa: 'Artinya perencanaan sumber daya perusahaan.' },
      { sub: 'A.', tanya: 'Mana yang termasuk karakteristik ERP?', pilihan: ['Data bisa diakses secara real time', 'Tiap bagian punya database sendiri', 'Hanya untuk satu mata uang', 'Hanya bisa dipakai bagian keuangan'], kenapa: 'ERP memakai satu database, mendukung banyak mata uang, dan memadukan banyak proses bisnis.' },
      { sub: 'Proses Bisnis', tanya: 'Procure-to-Pay dimulai dari kegiatan apa?', pilihan: ['Mengenali kebutuhan barang', 'Membayar supplier', 'Menerima pesanan pelanggan', 'Mengirim tagihan'], kenapa: 'Setelah kebutuhan jelas, dibuat purchase order, barang diterima, lalu supplier dibayar.' },
      { sub: 'Proses Bisnis', tanya: 'Proses perekrutan karyawan termasuk proses bisnis apa?', pilihan: ['Human Capital Management', 'Supply Chain Management', 'Financial Management', 'Integrated Production'], kenapa: 'HCM mengelola sumber daya manusia di perusahaan.' },
      { sub: 'Modul Enterprise', tanya: 'Payroll termasuk kelompok modul apa?', pilihan: ['Sumber Daya Manusia', 'Operasi', 'Finansial dan Akuntansi', 'Marketing'], kenapa: 'Modul SDM mencakup personalia, waktu kerja, dan penggajian.' },
      { sub: 'Kelebihan,', tanya: 'Mana yang bisa menyebabkan penerapan ERP gagal?', pilihan: ['Karyawan tidak disiapkan untuk sistem baru', 'Datanya tersimpan terpusat', 'Prosesnya saling terhubung', 'Laporannya bisa dibuka kapan saja'], kenapa: 'Sistemnya bisa saja bagus, tetapi tidak dipakai dengan benar kalau orangnya belum siap.' },
      { sub: 'B.', tanya: 'Apa yang digambarkan oleh Data Flow Diagram?', pilihan: ['Aliran data di dalam sistem', 'Jadwal produksi', 'Struktur organisasi', 'Tata letak pabrik'], kenapa: 'DFD menunjukkan entitas, proses, alur data, dan penyimpanan data.' },
      { sub: 'D.', tanya: 'Modul CRM dan Point of Sale di Odoo termasuk kategori apa?', pilihan: ['Sales', 'Finance', 'Human Resources', 'Website'], kenapa: 'Kategori Sales mengelola penjualan dan hubungan dengan pelanggan.' },
      { sub: 'F.', tanya: 'Apa hubungan e-business dan e-commerce?', pilihan: ['E-commerce adalah bagian dari e-business', 'E-business adalah bagian dari e-commerce', 'Keduanya sama persis', 'Keduanya tidak berhubungan'], kenapa: 'E-commerce fokus pada promosi dan transaksi. E-business juga mencakup kolaborasi dan proses di dalam perusahaan.' },
      { sub: 'F.', tanya: 'Perusahaan menjual langsung ke pembeli perorangan, seperti Amazon. Jenis apa ini?', pilihan: ['B2C', 'B2B', 'C2B', 'C2C'], kenapa: 'B2C berarti business to consumer.' },
    ],
  },
} satisfies Record<string, Bab>;
