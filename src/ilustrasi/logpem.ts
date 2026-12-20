// Logika Pemrograman, Modul 1-3. Angka dan kata diambil dari contoh di modulnya.
import { belah, bersih, bulat, denyut, garis, grup, hilang, jalan, jalur, jeda, kotak, layar, masuk, muncul, oval, panah, sembunyi, T, tabel, tampak, teks, token, tolak, tulis, turun, type Adegan } from './alat';

const ubin = (x: number, y: number, judul: string, isi: string) => grup(x, y, `<rect width="228" height="150" rx="5" fill="#fff"/>${isi}${teks(114, 134, judul)}`, 'data-ubin');
const BUAH = ['apel', 'jeruk', 'pisang', 'mangga', 'semangka'];
const MHS = [['Andi', 85], ['Budi', 67], ['Citra', 92], ['Dina', 74], ['Eko', 58]] as const;
const bit = (n: number) => [...n.toString(2).padStart(8, '0')];
const POLA = [0, 3, 5];

export default {
  berpikir: {
    alt: 'Empat komponen computational thinking: dekomposisi memecah masalah, abstraksi mengenali pola, algoritma menyusun langkah, generalisasi memakai solusi untuk kasus lain.',
    h: 316,
    g:
      ubin(4, 4, 'Dekomposisi', kotak(30, 24, 70, 70, '', { c: T.ungu }) + panah(112, 59, 138) + [0, 1, 2, 3].map((i) => kotak(150 + (i % 2) * 31, 32 + (i >> 1) * 31, 25, 25, '', { c: T.ungu, attr: 'data-pecah', r: 3 })).join('')) +
      ubin(248, 4, 'Abstraksi', [0, 1, 2, 3, 4, 5, 6, 7].map((i) => bulat(42 + (i % 4) * 48, 36 + (i >> 2) * 44, 15, '', { c: POLA.includes(i) ? T.oranye : '#d9d6ce', garis: POLA.includes(i) ? T.ink : '', attr: POLA.includes(i) ? 'data-pola' : '' })).join('')) +
      ubin(4, 162, 'Algoritma', garis('M42 60H186') + [1, 2, 3].map((n, i) => bulat(42 + i * 72, 60, 22, n, { c: T.kuning, attr: 'data-langkah' })).join('')) +
      ubin(248, 162, 'Generalisasi', bulat(38, 60, 22, '', { c: T.teal }) + garis('M64 52L112 34M64 68L112 86', 'panah') + kotak(120, 14, 92, 40, 'kasus A', { c: T.biru, cls: 'w kc', attr: 'data-kasus' }) + kotak(120, 66, 92, 40, 'kasus B', { c: T.biru, cls: 'w kc', attr: 'data-kasus' })),
    m(tl, q) {
      const isi = ['pecah', 'pola', 'langkah', 'kasus'].map((n) => q(`[data-${n}]`));
      sembunyi(tl, q('[data-ubin]'), ...isi);
      q('[data-ubin]').forEach((u, i) => {
        masuk(tl, u, { y: -16 }, i ? '+=0.35' : 0.1);
        tl.to(isi[i], { autoAlpha: 1, duration: 0.3, stagger: 0.18 });
      });
    },
  },
  flowchart: {
    alt: 'Diagram alir: mulai, masukkan nilai, periksa apakah nilai paling sedikit 80. Kalau ya statusnya Lulus, kalau tidak statusnya Tidak lulus, lalu selesai.',
    h: 476,
    g:
      jalur('M120 44V92', 'a') + jalur('M120 140V180', 'b') + jalur('M120 280V324', 'ya') + jalur('M228 230H372V324', 'tidak') + jalur('M120 372V420', 'c1') + jalur('M372 372V444H196', 'c2') +
      oval(120, 28, 74, 24, 'Mulai') + grup(120, 116, `<path d="M-78 -26H98L78 26H-98Z" fill="${T.teal}"/>${teks(0, 7, 'input nilai', 'w')}`) + belah(120, 230, 216, 104, 'nilai >= 80 ?') +
      kotak(24, 324, 192, 48, 'Lulus', { c: T.hijau, attr: 'data-ya' }) + kotak(276, 324, 192, 48, 'Tidak lulus', { c: T.biru, attr: 'data-tidak' }) + oval(120, 444, 74, 24, 'Selesai') +
      teks(236, 34, 'mulai dan selesai', 'k kiri') + teks(236, 122, 'masukan atau keluaran', 'k kiri') + teks(300, 218, 'keputusan', 'k kiri') + teks(136, 308, 'Ya', 'k kiri') + teks(386, 290, 'Tidak', 'k kiri') + teks(246, 408, 'proses', 'k') +
      token(85, 22),
    m(tl, q) {
      ([[85, 'ya', 'c1'], [75, 'tidak', 'c2']] as const).forEach(([n, arah, akhir]) => {
        bersih(tl, q, '>');
        tulis(tl, q('[data-angka]'), n).set(q('[data-token]'), { x: 120, y: 44 });
        tampak(tl, q('[data-token]'));
        jalan(tl, q, 'a', undefined, 0.5);
        jalan(tl, q, 'b', '+=0.1', 0.4);
        jalan(tl, q, arah, '+=0.5');
        denyut(tl, q(`[data-${arah}]`));
        jalan(tl, q, akhir, '+=0.1', 0.6);
        hilang(tl, q('[data-token]'));
      });
      bersih(tl, q);
    },
  },
  tipedata: {
    alt: 'Lima nilai dan tipenya: 10 adalah int, 3.14 adalah float, "Rina" adalah str, True adalah bool, dan [1, 2, 3] adalah list.',
    h: 300,
    g: ([['10', 'int', 'bilangan bulat', T.teal], ['3.14', 'float', 'bilangan desimal', T.biru], ['"Rina"', 'str', 'teks', T.ungu], ['True', 'bool', 'benar atau salah', T.hijau], ['[1, 2, 3]', 'list', 'kumpulan data', T.tua]] as const)
      .map(([v, t, k, c], i) => kotak(4, 4 + i * 60, 138, 48, v, { c: '#fff', cls: 'kd', garis: T.ink, attr: 'data-nilai' }) + panah(152, 28 + i * 60, 190, 'data-panah') + grup(202, 4 + i * 60, `<rect width="274" height="48" rx="5" fill="${c}"/>${teks(16, 31, t, 'kd w kiri')}${teks(260, 31, k, 'w kc kanan')}`, 'data-tipe'))
      .join(''),
    m(tl, q) {
      sembunyi(tl, q('[data-nilai]'), q('[data-panah]'), q('[data-tipe]'));
      q('[data-nilai]').forEach((n, i) => {
        masuk(tl, n, { y: -16 });
        tampak(tl, [q('[data-panah]')[i]], undefined, 0.15);
        masuk(tl, q('[data-tipe]')[i], { x: -20 }, undefined, 0.3);
      });
    },
  },
  operator: {
    alt: 'Tiga jenis operator. Aritmetika: 7 + 3 menghasilkan 10. Perbandingan: 7 > 3 menghasilkan True. Logika: True and False menghasilkan False.',
    h: 272,
    g: ([['Aritmetika', '7', '+', '3', '10'], ['Perbandingan', '7', '>', '3', 'True'], ['Logika', 'True', 'and', 'False', 'False']] as const)
      .map(([n, a, o, b, h], i) => {
        const y = 28 + i * 92;
        return teks(4, y - 10, n, 'k kiri') + kotak(4, y, 92, 48, a, { c: '#fff', cls: 'kd', garis: T.ink }) + bulat(130, y + 24, 25, o, { c: T.kuning, cls: 'kd' }) + kotak(164, y, 92, 48, b, { c: '#fff', cls: 'kd', garis: T.ink }) + panah(268, y + 24, 320) + kotak(334, y, 142, 48, h, { c: [T.teal, T.biru, T.ungu][i], cls: 'kd w', attr: 'data-hasil' });
      })
      .join(''),
    m(tl, q) {
      muncul(tl, q('[data-hasil]'), 0.5, 0.8);
    },
  },
  inputoutput: {
    alt: 'Pengguna mengetik 5. input() menyimpannya sebagai teks "5", int() mengubahnya menjadi angka 5, lalu print(5 + 1) menampilkan 6.',
    h: 306,
    g:
      layar(4, 4, 472, 48, ['Masukkan angka: 5'], 'data-ketik') + turun(70, 62, 92) + kotak(10, 102, 120, 58, '"5"', { c: '#fff', cls: 'kd', garis: T.ink, attr: 'data-str' }) + teks(70, 186, 'str (teks)', 'k') + panah(142, 131, 176) + kotak(188, 98, 104, 66, 'int()', { c: T.kuning, cls: 'kd', attr: 'data-int' }) + panah(304, 131, 338) +
      kotak(350, 102, 120, 58, '5', { c: T.teal, cls: 'kd w', attr: 'data-lima' }) + teks(410, 186, 'int (angka)', 'k') + turun(410, 200, 230) + layar(4, 242, 472, 60, ['print(5 + 1)']) + kotak(350, 250, 116, 44, '6', { cls: 'kd', c: T.oranye, attr: 'data-keluar' }),
    m(tl, q) {
      sembunyi(tl, q('[data-ketik]'), q('[data-str]'), q('[data-lima]'), q('[data-keluar]'));
      tampak(tl, q('[data-ketik]'), 0.3);
      masuk(tl, q('[data-str]'), { y: -30 }, '+=0.4', 0.5);
      denyut(tl, q('[data-int]'), '+=0.4');
      masuk(tl, q('[data-lima]'), { x: -60 }, '<0.2');
      masuk(tl, q('[data-keluar]'), { y: -20 }, '+=0.5');
    },
  },
  while: {
    alt: 'While mengulang selama i kurang dari atau sama dengan 5. Lima baris tercetak, lalu saat i menjadi 6 syaratnya salah dan perulangan berhenti.',
    h: 240,
    g: belah(104, 70, 200, 116, 'i <= 5 ?') + grup(104, 172, `<rect x="-70" y="-28" width="140" height="56" rx="5" fill="#fff" stroke="${T.ink}" stroke-width="2.5"/>${teks(0, 7, 'i = 6', 'kd', 'data-i')}`) + teks(104, 228, 'Salah, berhenti', 'k', 'data-status') + layar(222, 12, 254, 188, [1, 2, 3, 4, 5].map((n) => `Pengulangan ke-${n}`), 'data-baris', 35),
    m(tl, q) {
      sembunyi(tl, q('[data-baris]'));
      for (let i = 1; i <= 6; i++) {
        tulis(tl, q('[data-i]'), `i = ${i}`, i === 1 ? 0 : undefined);
        tulis(tl, q('[data-status]'), i < 6 ? 'Benar, ulangi' : 'Salah, berhenti', i === 1 ? 0 : '+=0.15');
        if (i < 6) tampak(tl, [q('[data-baris]')[i - 1]], i === 1 ? 0.4 : undefined);
        jeda(tl, 0.35);
      }
    },
  },
  forif: {
    alt: 'For menjalankan i dari 0 sampai 4. Tiap putaran memeriksa i == 3: hanya angka 3 yang mencetak "Ketemu angka 3!", yang lain mencetak "Angka:".',
    h: 214,
    g:
      [0, 1, 2, 3, 4].map((n, k) => kotak(4 + k * 96, 40, 88, 62, n, { c: n === 3 ? T.oranye : T.biru, cls: n === 3 ? 'sedang' : 'sedang w', attr: 'data-ulang' }) + turun(48 + k * 96, 110, 134) + grup(4 + k * 96, 144, `<rect width="88" height="62" rx="5" fill="#fff" ${n === 3 ? `stroke="${T.oranye}" stroke-width="4"` : ''}/>${n === 3 ? teks(44, 28, 'Ketemu', 'kc') + teks(44, 50, 'angka 3!', 'kc') : teks(44, 38, `Angka: ${n}`, 'kc')}`, 'data-hasil')).join('') + teks(336, 26, 'i == 3', 'kd'),
    m(tl, q) {
      sembunyi(tl, q('[data-hasil]'));
      q('[data-ulang]').forEach((p, i) => {
        denyut(tl, p, i ? '+=0.2' : 0.3);
        masuk(tl, q('[data-hasil]')[i], { y: -20 }, '-=0.1');
      });
    },
  },
  operand: {
    alt: 'Pada 7 + 3, angka 7 dan 3 adalah operand, dan tanda + adalah operator. Hasilnya 10.',
    h: 146,
    g: kotak(8, 8, 100, 86, '7', { c: T.teal, cls: 'sedang w', attr: 'data-b' }) + bulat(158, 51, 36, '+', { c: T.kuning, cls: 'sedang', attr: 'data-b' }) + kotak(208, 8, 100, 86, '3', { c: T.teal, cls: 'sedang w', attr: 'data-b' }) + teks(338, 60, '=', 'sedang') + kotak(368, 8, 104, 86, '10', { c: T.oranye, cls: 'sedang', attr: 'data-b' }) + teks(58, 128, 'operand', 'k') + teks(158, 128, 'operator', 'k') + teks(258, 128, 'operand', 'k') + teks(420, 128, 'hasil', 'k'),
    m(tl, q) {
      muncul(tl, q('[data-b]'), 0.2, 0.4);
    },
  },
  bitwise: {
    alt: 'Operator & membandingkan bit per kolom. 13 (00001101) & 37 (00100101) menghasilkan 5 (00000101): hasilnya 1 hanya kalau kedua bit bernilai 1.',
    h: 226,
    g: ([['a = 13', 13], ['b = 37', 37], ['a & b = 5', 5]] as const)
      .map(([n, v], r) => teks(4, 42 + r * 72, n, 'kd kiri') + bit(v).map((b, k) => kotak(140 + k * 42, 10 + r * 72, 38, 50, b, { c: r < 2 ? '#fff' : b === '1' ? T.oranye : T.mati, cls: 'kd', garis: r < 2 ? T.ink : '', attr: r < 2 ? `data-kol="${k}"` : 'data-hasil', r: 3 })).join(''))
      .join(''),
    m(tl, q) {
      sembunyi(tl, q('[data-hasil]'));
      for (let k = 7; k >= 0; k--) {
        denyut(tl, q(`[data-kol="${k}"]`), k === 7 ? 0.3 : '+=0.05');
        tampak(tl, [q('[data-hasil]')[k]], '<0.15');
      }
    },
  },
  list: {
    alt: 'List kardus berisi buku, pensil, pulpen pada indeks 0, 1, 2. append menambah penggaris dan penghapus di belakang, lalu kardus[4] mengambil penghapus.',
    h: 286,
    g: ['buku', 'pensil', 'pulpen', 'penggaris', 'penghapus'].map((n, i) => teks(50 + i * 95, 22, i, 'kd') + kotak(3 + i * 95, 34, 93, 58, n, { c: i < 3 ? T.teal : T.ungu, cls: 'w kc', attr: i < 3 ? '' : 'data-baru' })).join('') + `<rect x="380" y="31" width="99" height="64" rx="7" fill="none" stroke="${T.oranye}" stroke-width="5" data-sorot/>` + layar(5, 118, 470, 106, ['kardus.append("penggaris")', 'kardus.append("penghapus")', 'print(kardus[4])'], 'data-baris') + kotak(5, 236, 470, 46, 'penghapus', { c: T.oranye, cls: 'kd', attr: 'data-hasil' }),
    m(tl, q) {
      const b = q('[data-baris]');
      sembunyi(tl, b, q('[data-baru]'), q('[data-sorot]'), q('[data-hasil]'));
      q('[data-baru]').forEach((n, i) => {
        tampak(tl, [b[i]], i ? '+=0.4' : 0.4);
        masuk(tl, n, { y: 60 }, '+=0.15', 0.5);
      });
      tampak(tl, [b[2]], '+=0.4');
      tampak(tl, q('[data-sorot]'), '+=0.2');
      tampak(tl, q('[data-hasil]'), '+=0.2');
    },
  },
  pencarian: {
    alt: 'Pencarian berurutan: program memeriksa apel, jeruk, pisang satu per satu sampai menemukan mangga di indeks ke-3.',
    h: 208,
    g: BUAH.map((n, i) => teks(50 + i * 95, 15, i, 'kd') + kotak(3 + i * 95, 38, 93, 58, n, { c: i === 3 ? T.hijau : T.biru, cls: 'w kc', attr: 'data-buah' })).join('') + grup(335, 67, `<circle r="43" fill="none" stroke="${T.oranye}" stroke-width="7"/><path d="M30 30L54 56" stroke="${T.oranye}" stroke-width="10" stroke-linecap="round"/>`, 'data-kaca') + grup(5, 148, `<rect width="470" height="52" rx="5" fill="${T.ink}"/>${teks(235, 33, 'mangga ditemukan di indeks ke-3', 'w', 'data-kata')}`),
    m(tl, q) {
      const k = q('[data-kaca]');
      const ketemu = q('[data-buah] rect')[3];
      tulis(tl, q('[data-kata]'), 'Cari: mangga', 0).set(k, { x: -285 }, 0).set(ketemu, { attr: { fill: T.biru } }, 0);
      jeda(tl, 0.6);
      BUAH.slice(0, 4).forEach((n, i) => {
        if (i) tl.to(k, { x: -285 + i * 95, duration: 0.4, ease: 'power2.inOut' });
        tulis(tl, q('[data-kata]'), i < 3 ? `${n} == mangga ? Bukan` : 'mangga ditemukan di indeks ke-3', '+=0.1');
        jeda(tl, 0.45);
      });
      tl.set(ketemu, { attr: { fill: T.hijau } }, '<');
      denyut(tl, q('[data-buah]')[3], '<');
    },
  },
  elif: {
    alt: 'Nilai 85 diperiksa dari atas. Syarat 90 tidak terpenuhi, syarat 80 terpenuhi, jadi nilainya B dan syarat di bawahnya tidak diperiksa lagi.',
    h: 268,
    g: ([['nilai >= 90', 'A'], ['nilai >= 80', 'B'], ['nilai >= 70', 'C'], ['else', 'D']] as const).map(([s, h], i) => kotak(74, 4 + i * 68, 220, 52, s, { c: i === 1 ? T.oranye : '#fff', cls: 'kd', garis: T.ink, attr: 'data-syarat' }) + panah(306, 30 + i * 68, 352) + kotak(366, 4 + i * 68, 108, 52, h, { c: i === 1 ? T.hijau : T.mati, cls: i === 1 ? 'sedang w' : 'sedang', attr: 'data-n' })).join('') + grup(36, 98, `<circle r="29" fill="${T.ink}"/>${teks(0, 7, 85, 'w')}`, 'data-nilai'),
    m(tl, q) {
      const n = q('[data-nilai]'), s = q('[data-syarat]');
      const benar = q('[data-syarat] rect')[1], hasil = q('[data-n] rect')[1], huruf = q('[data-n] text')[1];
      tl.set(benar, { attr: { fill: '#fff' } }, 0).set(hasil, { attr: { fill: T.mati } }, 0).set(huruf, { attr: { class: 'sedang' } }, 0);
      tl.set(n, { y: -110, autoAlpha: 0 }, 0).to(n, { y: -68, autoAlpha: 1, duration: 0.4 }, 0.2);
      denyut(tl, s[0], '+=0.2');
      tl.to(n, { y: 0, duration: 0.5, ease: 'power2.inOut' }, '+=0.3');
      tl.set(benar, { attr: { fill: T.oranye } }, '+=0.2');
      denyut(tl, s[1], '<');
      tl.set(hasil, { attr: { fill: T.hijau } }, '+=0.15').set(huruf, { attr: { class: 'sedang w' } }, '<');
      denyut(tl, q('[data-n]')[1], '<');
    },
  },
  olahdata: {
    alt: 'Lima nilai mahasiswa diperiksa satu per satu. Nilai 75 ke atas Lulus, selain itu Tidak Lulus. Rata-rata kelas 75,2.',
    h: 296,
    g: tabel(5, 4, [150, 120, 200], 40, [['Nama', 'Nilai', 'Status'], ...MHS.map(([n, v]) => [n, v, v >= 75 ? 'Lulus' : 'Tidak Lulus'])], (b, k) => (b && k === 2 ? 'data-status' : b && k === 1 ? 'data-v' : ''), T.ink) + kotak(5, 250, 470, 42, 'Rata-rata kelas: 75,2', { c: T.oranye, cls: '', attr: 'data-rata' }),
    m(tl, q) {
      sembunyi(tl, q('[data-status] text'), q('[data-rata]'));
      q('[data-status] text').forEach((s, i) => {
        denyut(tl, q('[data-v] text')[i], i ? '+=0.15' : 0.3);
        tampak(tl, [s], '<0.2');
      });
      masuk(tl, q('[data-rata]'), { y: -16 }, '+=0.3');
    },
  },
  validasi: {
    alt: 'Validasi input nilai 0 sampai 100. "abc" ditolak karena bukan angka, 120 ditolak karena di luar batas, 65 diterima.',
    h: 208,
    g: ([['abc', 'Bukan angka, ulangi', T.merah], ['120', 'Di luar 0–100, ulangi', T.merah], ['65', 'Diterima', T.hijau]] as const).map(([v, k, c], i) => kotak(5, 4 + i * 72, 112, 56, v, { c: '#fff', cls: 'kd', garis: T.ink, attr: 'data-coba' }) + panah(128, 32 + i * 72, 168, 'data-panah') + kotak(180, 4 + i * 72, 295, 56, k, { c, attr: 'data-jawab' })).join(''),
    m(tl, q) {
      sembunyi(tl, q('[data-coba]'), q('[data-panah]'), q('[data-jawab]'));
      q('[data-coba]').forEach((c, i) => {
        masuk(tl, c, { x: -24 }, i ? '+=0.35' : 0.2);
        tampak(tl, [q('[data-panah]')[i], q('[data-jawab]')[i]]);
        if (i < 2) tolak(tl, q('[data-jawab]')[i], '<');
      });
    },
  },
  statistik: {
    alt: 'Data 10, 15, 20, 20, 25, 30, 35 di garis bilangan. Median dan modusnya 20, rata-ratanya 22,14.',
    h: 232,
    g: garis('M20 150H460') + [10, 15, 20, 25, 30, 35].map((v) => teks(20 + (v - 5) * 13.5, 182, v, 'kc')).join('') + [[10, 0], [15, 0], [20, 0], [20, 1], [25, 0], [30, 0], [35, 0]].map(([v, t]) => bulat(20 + (v - 5) * 13.5, 128 - t * 38, 16, '', { c: v === 20 ? T.oranye : T.teal, attr: 'data-titik' })).join('') + `<g data-mean><path d="M251.4 34V150" stroke="${T.ink}" stroke-width="4" stroke-dasharray="7 6"/>${teks(262, 44, 'mean 22,14', 'kiri')}</g>` + `<g data-med>${teks(222, 222, 'median 20 dan modus 20')}<path d="M222 190V202" stroke="${T.oranye}" stroke-width="6"/></g>`,
    m(tl, q) {
      muncul(tl, q('[data-titik]'), 0.2, 0.18);
      sembunyi(tl, q('[data-mean]'), q('[data-med]'));
      tampak(tl, q('[data-med]'), '+=0.3', 0.4);
      tampak(tl, q('[data-mean]'), '+=0.4', 0.4);
    },
  },
  grafik: {
    alt: 'Angka di dalam list berubah menjadi batang: makin besar angkanya, makin tinggi batangnya.',
    h: 262,
    g: [4, 7, 5, 9].map((v, i) => kotak(20 + i * 116, 4, 92, 46, v, { c: '#fff', cls: 'kd', garis: T.ink, attr: 'data-a' }) + `<rect x="${28 + i * 116}" y="${250 - v * 20}" width="76" height="${v * 20}" rx="3" fill="${[T.teal, T.biru, T.ungu, T.oranye][i]}" data-batang/>`).join('') + garis('M8 254H472'),
    m(tl, q) {
      tl.set(q('[data-batang]'), { scaleY: 0, transformOrigin: '50% 100%' }, 0);
      q('[data-a]').forEach((a, i) => {
        denyut(tl, a, i ? '-=0.1' : 0.3);
        tl.to(q('[data-batang]')[i], { scaleY: 1, duration: 0.5, ease: 'power3.out' }, '<0.15');
      });
    },
  },
  zip: {
    alt: 'Tiga file digabung menjadi satu arsip .zip yang lebih kecil. Unzip mengeluarkan ketiganya kembali.',
    h: 206,
    g: [4, 338].map((x, s) => ['data.xlsx', 'foto.png', 'catatan.txt'].map((n, i) => kotak(x, 4 + i * 70, 138, 58, n, { c: [T.hijau, T.teal, T.biru][i], cls: 'w kc', attr: s ? 'data-hasil' : 'data-asal' })).join('')).join('') + panah(152, 103, 184) + kotak(196, 62, 92, 82, '.zip', { c: T.kuning, cls: 'kd', attr: 'data-arsip' }) + panah(298, 103, 328) + teks(168, 78, 'zip', 'k') + teks(312, 44, 'unzip', 'k'),
    m(tl, q) {
      const h = q('[data-hasil]');
      sembunyi(tl, h, q('[data-arsip]'));
      denyut(tl, q('[data-asal]'), 0.3);
      tl.fromTo(q('[data-arsip]'), { scale: 1.5, transformOrigin: '50% 50%' }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'back.out(1.6)', immediateRender: false }, '+=0.2');
      h.forEach((x, i) => masuk(tl, x, { x: -70, y: (1 - i) * 60 }, i ? '<0.12' : '+=0.5'));
    },
  },
} satisfies Record<string, Adegan>;
