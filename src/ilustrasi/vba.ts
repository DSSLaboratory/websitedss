// Macro VBA Excel, Chapter 1-5. Kode dan angka diambil dari contoh di modulnya.
import { bersih, denyut, garis, grup, hilang, jalan, jalur, jeda, kotak, layar, masuk, panah, sembunyi, T, tabel, tampak, teks, token, tolak, tulis, type Adegan } from './alat';

const mobil = (c: string) => `<path d="M-84 26V-12L-50 -18L-26 -54H34L62 -18L86 -10V26Z" fill="${c}" stroke="${T.ink}" stroke-width="4" stroke-linejoin="round"/><path d="M-32 -18L-16 -42H28L44 -18Z" fill="#dfe9ee"/><circle cx="-44" cy="28" r="20" fill="${T.ink}"/><circle cx="48" cy="28" r="20" fill="${T.ink}"/><circle cx="-44" cy="28" r="7" fill="#cfccd8"/><circle cx="48" cy="28" r="7" fill="#cfccd8"/>`;
const jendela = (w: number, h: number, judul: string, isi: string) => `<rect width="${w}" height="${h}" rx="5" fill="#f3f3f3" stroke="#8c8997" stroke-width="2"/><rect width="${w}" height="34" rx="5" fill="#cfe0f3"/>${teks(14, 23, judul, 'kc kiri')}${isi}`;
const KOSONG = [2, 4, 5];

export default {
  xlsm: {
    alt: 'Workbook yang disimpan sebagai .xlsx kehilangan macro-nya. Supaya macro ikut tersimpan, pakai .xlsm.',
    h: 216,
    g: ([['.xlsx', 'macro hilang', T.merah, 4], ['.xlsm', 'macro tersimpan', T.hijau, 248]] as const).map(([n, k, c, x], i) => `<rect x="${x}" y="4" width="228" height="208" rx="5" fill="#fff"/>` + kotak(x + 24, 22, 180, 70, n, { c: T.hijau, cls: 'sedang w' }) + grup(x + 54, 108, `<rect width="120" height="42" rx="4" fill="${T.ink}"/>${teks(60, 28, 'Sub ...', 'kd w')}`, i ? 'data-b' : 'data-a opacity="0.2"') + teks(x + 114, 190, k, '', `style="fill:${c}"`)).join(''),
    m(tl, q) {
      tl.set(q('[data-a]'), { opacity: 1 }, 0).to(q('[data-a]'), { y: 24, opacity: 0.2, duration: 0.6, ease: 'power2.in' }, 0.7);
      denyut(tl, q('[data-b]'), '+=0.2');
      tl.set(q('[data-a]'), { y: 0 });
    },
  },
  selkosong: {
    alt: 'Special Cells memilih hanya sel yang kosong di kolom Red Flag, lalu mengisinya dengan huruf N sekaligus.',
    h: 272,
    g: tabel(60, 4, [180, 180], 44, [['Data', 'Red Flag'], ['baris 1', 'Y'], ['baris 2', 'N'], ['baris 3', 'Y'], ['baris 4', 'N'], ['baris 5', 'N']], (b, k) => (k && KOSONG.includes(b) ? 'data-isi' : '')) + KOSONG.map((b) => `<rect x="243" y="${7 + b * 44}" width="174" height="38" fill="none" stroke="${T.oranye}" stroke-width="5" data-pilih/>`).join(''),
    m(tl, q) {
      const n = q('[data-isi] text');
      sembunyi(tl, n, q('[data-pilih]'));
      tampak(tl, q('[data-pilih]'), 0.8);
      tl.to(n, { autoAlpha: 1, duration: 0.2, stagger: 0.12 }, '+=0.6');
    },
  },
  relatif: {
    alt: 'Referensi mutlak Range("A9") selalu memilih sel A9. Referensi relatif Offset(1, 0) turun satu baris dari sel yang sedang aktif, di sini dari A6 ke A7.',
    h: 312,
    g: ([['Mutlak', 4, 'Range("A9")', 6], ['Relatif', 248, 'Offset(1, 0)', 4]] as const).map(([n, x, k, akhir], i) => teks(x + 114, 22, n) + [3, 4, 5, 6, 7, 8, 9].map((b, r) => teks(x + 30, 60 + r * 34, `A${b}`, 'kc') + kotak(x + 54, 36 + r * 34, 120, 34, b === 6 ? 'sel aktif' : '', { c: b === 6 ? '#cdd9d1' : '#fff', cls: 'kc', r: 0, garis: '#b9c9bd' })).join('') + grup(x + 54, 36 + akhir * 34, `<rect width="120" height="34" fill="${T.oranye}"/>`, `data-p="${i}"`) + teks(x + 114, 304, k, 'kd')).join(''),
    m(tl, q) {
      [0, 1].forEach((i) => {
        const p = q(`[data-p="${i}"]`);
        tl.set(p, { y: i ? -34 : -102, autoAlpha: 0 }, 0).to(p, { autoAlpha: 0.75, duration: 0.2 }, i ? '+=0.5' : 0.4).to(p, { y: 0, autoAlpha: 1, duration: i ? 0.4 : 0.8, ease: 'power2.inOut' }, '+=0.3');
      });
    },
  },
  properti: {
    alt: 'Properti adalah sesuatu yang dimiliki objek. Mobil.Warna diubah menjadi oranye, dan warna mobilnya ikut berubah.',
    h: 182,
    g: `<g transform="translate(104 88)"><g data-biru>${mobil('#3f7fbf')}</g><g data-oranye>${mobil(T.oranye)}</g></g>` + teks(104, 168, 'objek: Mobil', 'k') + layar(212, 22, 264, 48, ['Mobil.Warna =']) + kotak(212, 80, 264, 48, '"oranye"', { c: T.oranye, cls: 'kd', attr: 'data-v' }) + teks(344, 168, 'objek.properti = nilai', 'k'),
    m(tl, q) {
      sembunyi(tl, q('[data-oranye]'), q('[data-v]'));
      masuk(tl, q('[data-v]'), { y: -20 }, 0.7);
      tampak(tl, q('[data-oranye]'), '+=0.2', 0.4);
    },
  },
  metode: {
    alt: 'Metode adalah tindakan yang dijalankan objek. Mobil.Mulai membuat mobil berjalan, dan argumen DenganCepat menjelaskan caranya.',
    h: 200,
    g: garis('M8 132H472') + grup(370, 80, mobil(T.oranye), 'data-mobil') + `<path d="M196 56H256M170 82H246M196 108H256" stroke="${T.ink}" stroke-width="5" stroke-linecap="round" data-angin/>` + layar(4, 150, 472, 46, ['Mobil.Mulai(DenganCepat)'], 'data-kode'),
    m(tl, q) {
      tl.set(q('[data-mobil]'), { x: -276 }, 0);
      sembunyi(tl, q('[data-angin]'), q('[data-kode]'));
      tampak(tl, q('[data-kode]'), 0.4);
      tl.to(q('[data-mobil]'), { x: 0, duration: 0.9, ease: 'power3.inOut' }, '+=0.4');
      tampak(tl, q('[data-angin]'), '-=0.45');
    },
  },
  with: {
    alt: 'Tanpa With, myRange.Font ditulis tiga kali. Dengan With myRange.Font, induknya cukup disebut sekali.',
    h: 358,
    g: teks(4, 22, 'Tanpa With', 'kiri') + layar(4, 34, 472, 106, ['myRange.Font.Name = "Arial"', 'myRange.Font.Size = 12', 'myRange.Font.Bold = True']) + [0, 1, 2].map((i) => `<rect x="14" y="${46 + i * 30}" width="136" height="25" rx="3" fill="${T.oranye}" opacity="0.6" data-ulang/>`).join('') + teks(4, 178, 'Dengan With', 'kiri') + layar(4, 190, 472, 164, ['With myRange.Font', '  .Name = "Arial"', '  .Size = 12', '  .Bold = True', 'End With'], 'data-b') + `<rect x="68" y="202" width="136" height="25" rx="3" fill="${T.oranye}" opacity="0.6" data-sekali/>`,
    m(tl, q) {
      const [u, s] = [q('[data-ulang]'), q('[data-sekali]')];
      sembunyi(tl, q('[data-b]'));
      tl.set([...u, ...s], { opacity: 0 }, 0).to(u, { opacity: 0.6, duration: 0.2, stagger: 0.35 }, 0.4).to(q('[data-b]'), { autoAlpha: 1, duration: 0.2, stagger: 0.2 }, '+=0.4').to(s, { opacity: 0.6, duration: 0.3 }, '+=0.2');
    },
  },
  foreach: {
    alt: 'For Each mendatangi tiap worksheet di workbook satu per satu dan memproteksinya.',
    h: 198,
    g: [1, 2, 3, 4].map((n, i) => grup(4 + i * 120, 4, `<rect width="110" height="128" rx="5" fill="#fff"/><rect width="110" height="32" rx="5" fill="${T.hijau}"/>${teks(55, 22, `Sheet${n}`, 'w kc')}`, 'data-sh') + grup(59 + i * 120, 84, `<path d="M-13 -4V-14a13 13 0 0 1 26 0V-4" fill="none" stroke="${T.ink}" stroke-width="6"/><rect x="-22" y="-5" width="44" height="34" rx="4" fill="${T.oranye}"/>`, 'data-kunci')).join('') + layar(4, 148, 472, 46, ['sh.Protect "test"']),
    m(tl, q) {
      sembunyi(tl, q('[data-kunci]'));
      q('[data-sh]').forEach((s, i) => {
        denyut(tl, s, i ? '+=0.1' : 0.4);
        masuk(tl, q('[data-kunci]')[i], { y: -16 }, '-=0.2', 0.3);
      });
    },
  },
  salinsel: {
    alt: 'If B3 tidak kosong, nilainya disalin ke C3. Kalau B3 kosong, tidak terjadi apa-apa.',
    h: 208,
    g: tabel(60, 4, [180, 180], 46, [['B3', 'C3'], ['250', '250']], (b, k) => (b ? (k ? 'data-c' : 'data-b') : '')) + panah(206, 73, 274, 'data-panah') + layar(4, 112, 472, 46, ['If Range("B3").Value <> "" Then']) + teks(240, 194, 'B3 berisi: salin ke C3', '', 'data-k'),
    m(tl, q) {
      const b = q('[data-b] text'), c = q('[data-c] text');
      sembunyi(tl, b, c, q('[data-panah]'));
      tulis(tl, q('[data-k]'), 'B3 kosong: tidak terjadi apa-apa', 0);
      tampak(tl, b, 1.4);
      tulis(tl, q('[data-k]'), 'B3 berisi: salin ke C3', '+=0.2');
      tampak(tl, q('[data-panah]'));
      tampak(tl, c, '+=0.1');
    },
  },
  hitungrumus: {
    alt: 'Macro memeriksa tiap sel. Setiap menemukan sel berformula, CountFormula bertambah satu. Di contoh ini hasilnya 2.',
    h: 242,
    g: tabel(4, 4, [110, 186], 44, [['Meja', 4], ['Kursi', 6], ['Total', '=SUM(B1:B2)'], ['Rata-rata', '=AVERAGE()']], () => '', '') + grup(114, 136, `<rect width="186" height="44" fill="none" stroke="${T.oranye}" stroke-width="6"/>`, 'data-sorot') + grup(322, 18, `<rect width="154" height="148" rx="5" fill="${T.ink}"/>${teks(77, 36, 'CountFormula', 'w kc')}${teks(77, 112, '2', 'besar w', 'data-n')}`) + layar(4, 192, 472, 46, ['If cell.HasFormula Then']),
    m(tl, q) {
      const s = q('[data-sorot]'), n = q('[data-n]');
      tl.set(s, { y: -132 }, 0);
      tulis(tl, n, 0, 0);
      jeda(tl, 0.6);
      [0, 1, 2].forEach((v, i) => {
        tl.to(s, { y: -88 + i * 44, duration: 0.3 }, '+=0.35');
        if (v) {
          tulis(tl, n, v);
          denyut(tl, n, '<');
        }
      });
    },
  },
  nested: {
    alt: 'Loop dalam memeriksa AT1030 huruf demi huruf. Huruf dikumpulkan menjadi AT, angka dikumpulkan menjadi 1030, lalu loop luar pindah ke baris berikutnya.',
    h: 212,
    g: [...'AT1030'].map((h, i) => kotak(27 + i * 72, 4, 64, 64, h, { c: i < 2 ? T.teal : T.kuning, cls: i < 2 ? 'sedang w' : 'sedang', attr: 'data-h' })).join('') + teks(120, 112, 'Company Name', 'k') + teks(350, 112, 'Company Number', 'k') + kotak(40, 126, 160, 62, 'AT', { c: '#fff', cls: 'kd', garis: T.teal, attr: 'data-t' }) + kotak(260, 126, 180, 62, '1030', { c: '#fff', cls: 'kd', garis: T.tua, attr: 'data-a' }),
    m(tl, q) {
      const [t, a] = [q('[data-t] text'), q('[data-a] text')];
      tulis(tl, [...t, ...a], '', 0);
      [0, 1, 2, 3, 4, 5].forEach((i) => {
        denyut(tl, q('[data-h]')[i], i ? '+=0.1' : 0.4);
        tulis(tl, i < 2 ? t : a, i < 2 ? 'AT'.slice(0, i + 1) : '1030'.slice(0, i - 1), '-=0.2');
      });
    },
  },
  mundur: {
    alt: 'Reverse loop memeriksa dari baris terakhir ke baris pertama. Baris 12 yang tersembunyi ditandai Hidden. Karena bergerak dari bawah, menghapus baris tidak membuat baris lain terlewat.',
    h: 268,
    g: [10, 11, 12, 13, 14].map((n, i) => teks(34, 34 + i * 52, n, 'kd') + kotak(66, 6 + i * 52, 196, 44, n === 12 ? 'tersembunyi' : 'data', { c: n === 12 ? T.mati : '#fff', cls: 'kc', garis: '#b9c9bd' })).join('') + kotak(272, 110, 110, 44, 'Hidden', { c: T.oranye, cls: '', attr: 'data-tanda' }) + `<path d="M430 220V34M418 48L430 34L442 48" class="panah"/>` + teks(430, 254, 'Step -1', 'kc') + grup(400, 28, `<path d="M-14 0L12 -13V13Z" fill="${T.ink}"/>`, 'data-p'),
    m(tl, q) {
      const p = q('[data-p]');
      sembunyi(tl, q('[data-tanda]'));
      tl.set(p, { y: 208 }, 0);
      [3, 2].forEach((i) => tl.to(p, { y: i * 52, duration: 0.35 }, i === 3 ? 0.6 : '+=0.3'));
      masuk(tl, q('[data-tanda]'), { x: 30 }, '+=0.1');
      [1, 0].forEach((i) => tl.to(p, { y: i * 52, duration: 0.35 }, '+=0.3'));
    },
  },
  dountil: {
    alt: 'Do Until menambah 10 pada tiap nilai di kolom A dan menulisnya di kolom B, terus turun sampai menemukan sel kosong.',
    h: 300,
    g: tabel(60, 4, [180, 180], 46, [['A', 'B'], [530, 540], [530, 540], [160, 170], [null, null]], (b, k) => (b && b < 4 && k ? 'data-b' : '')) + [8, 9, 10, 11].map((n, i) => teks(34, 80 + i * 46, n, 'kc')).join('') + grup(60, 188, `<rect width="180" height="46" fill="none" stroke="${T.oranye}" stroke-width="6"/>`, 'data-p') + grup(60, 246, `<rect width="360" height="50" rx="5" fill="${T.ink}"/>${teks(180, 32, 'sel kosong, berhenti', 'w', 'data-k')}`),
    m(tl, q) {
      const b = q('[data-b] text'), p = q('[data-p]');
      sembunyi(tl, b);
      tl.set(p, { y: -138 }, 0);
      tulis(tl, q('[data-k]'), 'berisi: tambah 10, turun', 0);
      [0, 1, 2].forEach((i) => {
        if (i) tl.to(p, { y: -138 + i * 46, duration: 0.3 }, '+=0.3');
        tampak(tl, [b[i]], i ? '+=0.3' : 0.7);
      });
      tl.to(p, { y: 0, duration: 0.3 }, '+=0.3');
      tulis(tl, q('[data-k]'), 'sel kosong, berhenti');
    },
  },
  exitdo: {
    alt: 'Data 530, 530, 160, 0, 910, 800. Tiga baris pertama ditambah 10, lalu loop bertemu nilai 0 dan Exit Do menghentikannya. Dua baris terakhir tidak diproses.',
    h: 290,
    g: ([[530, 540], [530, 540], [160, 170], [0, 'Exit Do'], [910, ''], [800, '']] as const).map(([a, b], i) => kotak(60, 4 + i * 48, 160, 42, a, { c: i > 3 ? T.mati : '#fff', cls: 'kd', garis: '#b9c9bd' }) + (b === '' ? '' : panah(230, 25 + i * 48, 262) + kotak(274, 4 + i * 48, 146, 42, b, { c: i === 3 ? T.merah : T.teal, cls: 'kd w', attr: 'data-b' }))).join(''),
    m(tl, q) {
      const b = q('[data-b]');
      sembunyi(tl, b);
      b.forEach((x, i) => masuk(tl, x, { x: -20 }, i ? '+=0.35' : 0.4));
      tolak(tl, b[3]);
    },
  },
  inputbox: {
    alt: 'Input box muncul lagi selama isinya bukan angka. Setelah diisi 25, muncul pesan Well Done dan perulangan selesai.',
    h: 236,
    g: grup(60, 4, `<rect width="360" height="160" rx="5" fill="#f3f3f3" stroke="#8c8997" stroke-width="2"/>${teks(18, 34, 'Please input Quantity', 'kc kiri')}<rect x="18" y="52" width="324" height="44" fill="#fff" stroke="#8c8997" stroke-width="2"/>${teks(32, 81, '25', 'kd kiri', 'data-i')}${kotak(252, 108, 90, 40, 'OK', { c: T.oranye, cls: 'kc' })}`, 'data-box') + grup(60, 180, `<rect width="360" height="50" rx="5" fill="${T.hijau}" data-w/>${teks(180, 32, 'Angka: Well Done!', 'w', 'data-k')}`, 'data-h'),
    m(tl, q) {
      sembunyi(tl, q('[data-h]'));
      tulis(tl, q('[data-i]'), '', 0);
      ([['dua', 'Bukan angka, ulangi', T.merah], ['25', 'Angka: Well Done!', T.hijau]] as const).forEach(([v, k, c], i) => {
        tulis(tl, q('[data-i]'), v, i ? '+=0.5' : 0.6);
        tulis(tl, q('[data-k]'), k, '+=0.5').set(q('[data-w]'), { attr: { fill: c } });
        tampak(tl, q('[data-h]'));
        if (i) return;
        tolak(tl, q('[data-box]'), '<');
        hilang(tl, q('[data-h]'), '+=0.6');
        tulis(tl, q('[data-i]'), '');
      });
    },
  },
  toolbox: {
    alt: 'Komponen Label, TextBox, dan CommandButton diambil dari Toolbox lalu diletakkan di UserForm.',
    h: 268,
    g: `<rect x="4" y="4" width="174" height="260" rx="5" fill="#fff"/>` + teks(91, 34, 'Toolbox') + ['Label', 'TextBox', 'CommandButton'].map((n, i) => kotak(14, 52 + i * 68, 154, 50, n, { c: T.ungu, cls: 'w kc', attr: 'data-t' })).join('') + `<g transform="translate(196 4)">${jendela(280, 260, 'UserForm1', '')}</g><g data-f>${teks(216, 84, 'Nama Mahasiswa', 'kiri')}</g><g data-f><rect x="216" y="102" width="240" height="44" fill="#fff" stroke="#8c8997" stroke-width="2"/></g><g data-f>${kotak(336, 190, 120, 48, 'Simpan', { c: T.oranye, cls: '' })}</g>`,
    m(tl, q) {
      sembunyi(tl, q('[data-f]'));
      q('[data-t]').forEach((t, i) => {
        denyut(tl, t, i ? '+=0.2' : 0.4);
        masuk(tl, q('[data-f]')[i], { x: -110 }, '-=0.15', 0.5);
      });
    },
  },
  tigaform: {
    alt: 'Form Kategori Barang mengisi pilihan di Form Barang, dan Form Barang mengisi pilihan di Form Pengadaan. Data yang dibuat di satu form dipakai form berikutnya.',
    h: 176,
    g: jalur('M132 76H176', 'a') + jalur('M304 76H348', 'b') + ([['Kategori', 4], ['Barang', 176], ['Pengadaan', 348]] as const).map(([n, x]) => grup(x, 8, jendela(128, 128, n, `<rect x="12" y="54" width="104" height="26" fill="#fff" stroke="#8c8997" stroke-width="2"/><rect x="12" y="90" width="64" height="24" rx="3" fill="${T.oranye}"/>`), 'data-f')).join('') + teks(240, 166, 'data mengalir ke form berikutnya', 'k') + token('', 11, T.ink),
    m(tl, q) {
      const f = q('[data-f]');
      tl.set(q('[data-token]'), { x: 132, y: 76 }, 0);
      denyut(tl, f[0], 0.3);
      tampak(tl, q('[data-token]'));
      jalan(tl, q, 'a');
      denyut(tl, f[1]);
      jalan(tl, q, 'b');
      hilang(tl, q('[data-token]'));
      denyut(tl, f[2]);
      bersih(tl, q);
    },
  },
} satisfies Record<string, Adegan>;
