// Contoh di jendela alat tiap praktikum, diambil dari halaman modulnya. Kunci = slug praktikum.
// modul = nama file di src/content/modul/. Isi jendelanya sendiri ada di src/components/ContohModul.astro.
export const contoh: Record<string, { modul: string; ket: string; ket_en: string } | undefined> = {
  'logika-pemrograman': {
    modul: 'logpem-2025-modul-2',
    ket: 'Di jendela: perulangan FOR digabung dengan IF, contoh dari Modul 2. Tekan Run.',
    ket_en: 'In the window: a FOR loop combined with IF, an example from Module 2. Press Run.',
  },
  'internet-of-things': {
    modul: 'iot-2025-modul-2',
    ket: 'Di jendela: sensor jarak ultrasonik dan LCD dari Modul 2. Geser jarak bendanya.',
    ket_en: 'In the window: the ultrasonic distance sensor and LCD from Module 2. Move the object.',
  },
  'simulasi-komputer': {
    modul: 'simkom-2025-bab-4',
    ket: 'Di jendela: antrian pencucian mobil, Kasus 1 di Bab 4. Pilih bloknya.',
    ket_en: 'In the window: a car wash queue, Case 1 in Chapter 4. Select a block.',
  },
  'proyek-teknik-industri': {
    modul: 'pti-2025-modul-10',
    ket: 'Di jendela: kelompok aplikasi Odoo yang dibahas di Modul 10. Pilih kelompoknya.',
    ket_en: 'In the window: the Odoo app groups covered in Module 10. Select a group.',
  },
  vba: {
    modul: 'vba-2026-chapter-4',
    ket: 'Di jendela: macro penghitung sel berformula dari Chapter 4. Angka di sheet hanya contoh.',
    ket_en: 'In the window: a macro that counts formula cells, from Chapter 4. The sheet values are samples.',
  },
};
