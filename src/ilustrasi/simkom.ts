// Simulasi Komputer, Bab 1-4. Angka diambil dari kasus di modulnya.
import { bersih, bulat, denyut, garis, grup, hilang, jalan, jalur, kotak, masuk, muncul, oval, panah, sembunyi, T, tampak, teks, token, tulis, type Adegan } from './alat';

const orang = (x: number, y: number, s: string | number = '', c = '#fff', attr = '') => bulat(x, y, 19, s, { c, attr });
const server = (x: number, y: number, s = '', attr = '', c = T.biru) => kotak(x, y, 64, 52, s, { c, cls: 'w kc', attr });
const mobil = `<path d="M-24 8V-4L-14 -6L-7 -17H10L18 -6L24 -3V8Z" fill="${T.kuning}" stroke="${T.ink}" stroke-width="3" stroke-linejoin="round"/><circle cx="-12" cy="9" r="6" fill="${T.ink}"/><circle cx="13" cy="9" r="6" fill="${T.ink}"/>`;
const pelari = (j: string) => `<circle r="12" fill="${T.oranye}" stroke="${T.ink}" stroke-width="3" opacity="0" data-o="${j}"/>`;
const AWAN = 'M-64 20a24 24 0 0 1 6-46a34 34 0 0 1 62-12a28 28 0 0 1 48 18a21 21 0 0 1 4 40Z';
const PILIH = [3, 0, 1, 2]; // posisi yang dilayani untuk FIFO, LIFO, SIRO, prioritas

const dinding = (y: number, isi: number, kosong = -1) =>
  `<path d="M170 ${y - 25}H402M170 ${y + 25}H402" stroke="${T.ink}" stroke-width="3.5"/>` + Array.from({ length: isi }, (_, i) => (i === kosong ? '' : orang(380 - i * 46, y))).join('') + kotak(416, y - 25, 58, 50, '', { c: T.biru });

const JALUR = ['M110 62H450', 'M110 158H450', 'M110 270H146L184 242H320L352 270H450', 'M110 392H146L178 410H450'];

export default {
  sistem: {
    alt: 'Sistem memiliki batas. Input masuk dari lingkungan, komponen di dalam saling berinteraksi, lalu output keluar ke lingkungan.',
    h: 278,
    g: `<rect x="110" y="30" width="260" height="208" rx="8" fill="#fff" stroke="${T.ink}" stroke-width="3" stroke-dasharray="10 7"/>` + jalur('M20 134H140', 'in') + jalur('M340 134H460', 'out') + garis('M186 92H294L240 180Z', 'halus') + bulat(186, 92, 30, 'A', { c: T.teal, cls: 'w', attr: 'data-k' }) + bulat(294, 92, 30, 'B', { c: T.ungu, cls: 'w', attr: 'data-k' }) + bulat(240, 180, 30, 'C', { c: T.hijau, cls: 'w', attr: 'data-k' }) + teks(52, 112, 'input', 'k') + teks(424, 112, 'output', 'k') + teks(240, 20, 'lingkungan', 'k') + teks(240, 266, 'batas sistem', 'k') + token('', 12),
    m(tl, q) {
      tl.set(q('[data-token]'), { x: 20, y: 134 }, 0);
      tampak(tl, q('[data-token]'), 0.3);
      jalan(tl, q, 'in', undefined, 0.9);
      hilang(tl, q('[data-token]'));
      q('[data-k]').forEach((k) => denyut(tl, k, '-=0.1'));
      tl.set(q('[data-token]'), { x: 340, y: 134 });
      tampak(tl, q('[data-token]'));
      jalan(tl, q, 'out', undefined, 0.9);
      hilang(tl, q('[data-token]'));
      bersih(tl, q);
    },
  },
  hierarki: {
    alt: 'Sistem berada di dalam sistem yang lebih luas, dan sistem itu sendiri berisi subsistem. Contohnya loket, kantor cabang, dan bank.',
    h: 260,
    g: ([['Sistem lebih luas', 'bank', 4, 4, 472, 252, T.ink], ['Sistem yang dikaji', 'kantor cabang', 34, 56, 412, 172, T.teal], ['Subsistem', 'loket', 64, 108, 352, 92, T.oranye]] as const).map(([n, k, x, y, w, h, c], i) => grup(x, y, `<rect width="${w}" height="${h}" rx="7" fill="${c}"/>${teks(16, i === 2 ? 53 : 32, n, i === 2 ? 'kiri' : 'w kiri')}${teks(w - 16, i === 2 ? 53 : 32, k, i === 2 ? 'kc kanan' : 'w kc kanan')}`, 'data-lapis')).join(''),
    m(tl, q) {
      const l = q('[data-lapis]');
      sembunyi(tl, l);
      [2, 1, 0].forEach((i) => tl.fromTo(l[i], { scale: 0.9, transformOrigin: '50% 50%' }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: 'power3.out', immediateRender: false }, i === 2 ? 0.3 : '+=0.4'));
    },
  },
  diskrit: {
    alt: 'Sistem diskrit berubah melompat pada waktu tertentu, seperti jumlah pelanggan di antrian. Sistem kontinu berubah terus-menerus, seperti aliran air.',
    h: 318,
    g: ([['Diskrit: jumlah pelanggan', 4, 'M30 132H90V106H150V80H210V106H280V54H340V80H400V106H456', ''], ['Kontinu: aliran air', 164, 'M30 280C90 206 130 206 180 250S270 306 320 250S410 206 456 232', `style="stroke:${T.teal}"`]] as const).map(([n, y, d, s]) => `<rect x="4" y="${y}" width="472" height="150" rx="5" fill="#fff"/>${teks(20, y + 30, n, 'kiri')}${garis(d, 'sinyal', `data-s pathLength="1000" ${s}`)}`).join(''),
    m(tl, q) {
      q('[data-s]').forEach((s, i) => tl.fromTo(s, { strokeDasharray: 1000, strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 1.6, ease: i ? 'none' : 'steps(14)' }, i ? '+=0.2' : 0.3));
    },
  },
  influence: {
    alt: 'Influence diagram antrian bank: jumlah teller (keputusan, kotak) dan kedatangan nasabah (tidak terkontrol, awan) memengaruhi panjang antrian (variabel sistem, lingkaran), yang menentukan waktu tunggu (hasil, oval).',
    h: 350,
    g: jalur('M110 92L196 158', 'a') + jalur('M370 92L284 158', 'b') + jalur('M240 250V286', 'c') + kotak(14, 34, 164, 60, 'Jumlah teller', { c: T.teal, attr: 'data-a' }) + grup(372, 66, `<path d="${AWAN}" transform="scale(1.5 1.15)" fill="#fff" stroke="${T.ink}" stroke-width="2.5"/>${teks(-6, 2, 'Kedatangan')}`, 'data-a') + grup(240, 196, `<circle r="56" fill="${T.oranye}"/>${teks(0, -3, 'Panjang')}${teks(0, 21, 'antrian')}`, 'data-c') + oval(240, 314, 96, 30, 'Waktu tunggu', { attr: 'data-d' }) + teks(94, 22, 'keputusan', 'k') + teks(344, 150, 'tidak terkontrol', 'k kiri') + teks(100, 202, 'variabel sistem', 'k') + teks(376, 320, 'hasil', 'k'),
    m(tl, q) {
      sembunyi(tl, q('[data-a]'), q('[data-c]'), q('[data-d]'));
      tampak(tl, q('[data-a]'), 0.3, 0.35);
      tl.to([...q('[data-j="a"]'), ...q('[data-j="b"]')], { strokeDashoffset: 0, duration: 0.6 });
      tampak(tl, q('[data-c]'));
      denyut(tl, q('[data-c]'), '<');
      tl.to(q('[data-j="c"]'), { strokeDashoffset: 0, duration: 0.4 });
      tampak(tl, q('[data-d]'));
      denyut(tl, q('[data-d]'), '<');
      bersih(tl, q, '+=0.8');
    },
  },
  jenismodel: {
    alt: 'Tiga jenis model: ikonik berupa maket bangunan, analog berupa gambar CAD, simbolik berupa persamaan.',
    h: 208,
    g: ([['Ikonik', 'maket', `<path d="M36 120V60L75 32L114 60V120Z" fill="${T.oranye}"/><path d="M60 120V88H90V120Z" fill="${T.ink}"/>`], ['Analog', 'gambar CAD', `<path d="M36 120V60L75 32L114 60V120ZM60 120V88H90V120M28 132H122M28 126V138M122 126V138" fill="none" stroke="${T.biru}" stroke-width="3.5"/>`], ['Simbolik', 'persamaan', teks(75, 88, 'y = f(x)', 'kd')]] as const).map(([n, k, s], i) => grup(4 + i * 161, 4, `<rect width="150" height="200" rx="5" fill="#fff"/>${s}${teks(75, 164, n)}${teks(75, 188, k, 'kc')}`, 'data-m')).join(''),
    m(tl, q) {
      muncul(tl, q('[data-m]'), 0.2, 0.5);
    },
  },
  des: {
    alt: 'Simulasi kejadian diskrit melompat dari satu kejadian ke kejadian berikutnya. Jumlah orang di sistem hanya berubah saat ada yang datang atau selesai.',
    h: 230,
    g: teks(240, 22, 'waktu simulasi', 'k') + garis('M24 106H456') + ([[44, 'datang'], [146, 'datang'], [248, 'selesai'], [342, 'datang'], [436, 'selesai']] as const).map(([x, n]) => `<circle cx="${x}" cy="106" r="11" fill="${n === 'datang' ? T.teal : T.oranye}" stroke="${T.ink}" stroke-width="3"/>${teks(x, 142, n, 'kc')}`).join('') + grup(436, 74, `<path d="M0 14L-13 -8H13Z" fill="${T.ink}"/>`, 'data-jarum') + grup(110, 166, `<rect width="260" height="56" rx="5" fill="${T.ink}"/>${teks(130, 35, 'orang di sistem: 1', 'w', 'data-n')}`),
    m(tl, q) {
      const j = q('[data-jarum]');
      tl.set(j, { x: -412 }, 0);
      tulis(tl, q('[data-n]'), 'orang di sistem: 0', 0);
      [[44, 1], [146, 2], [248, 1], [342, 2], [436, 1]].forEach(([x, n], i) => {
        tl.to(j, { y: -24, duration: 0.15 }, i ? '+=0.45' : 0.4).to(j, { x: x - 436, duration: 0.22 }).to(j, { y: 0, duration: 0.15 });
        tulis(tl, q('[data-n]'), `orang di sistem: ${n}`);
      });
    },
  },
  disiplin: {
    alt: 'Empat aturan antrian. FIFO melayani yang datang pertama, LIFO yang datang terakhir, SIRO memilih acak, dan prioritas mendahulukan yang paling mendesak.',
    h: 304,
    g: ['FIFO', 'LIFO', 'SIRO', 'Prioritas'].map((n, r) => {
      const y = 38 + r * 76;
      return teks(4, y + 7, n, 'kiri') + `<path d="M118 ${y - 29}H334M118 ${y + 29}H334" stroke="${T.ink}" stroke-width="3.5"/>` + panah(344, y, 380) + server(400, y - 26, 'server', `data-s="${r}"`) + [4, 3, 2, 1].map((s, i) => orang(146 + i * 52, y, r === 3 && i === 2 ? '!' : s, i === PILIH[r] ? T.oranye : '#fff', `data-a="${r}-${i}"`)).join('');
    }).join(''),
    m(tl, q) {
      PILIH.forEach((p, r) => {
        const o = q(`[data-a="${r}-${p}"]`), x = 432 - (146 + p * 52);
        if (p === 3) tl.to(o, { x, duration: 0.6 }, r ? '+=0.15' : 0.4);
        else tl.to(o, { y: -38, duration: 0.2 }, r ? '+=0.15' : 0.4).to(o, { x, duration: 0.5 }).to(o, { y: 0, duration: 0.2 });
        denyut(tl, q(`[data-s="${r}"]`), '-=0.1');
        hilang(tl, o, '<').set(o, { x: 0, y: 0 });
        tampak(tl, o, '+=0.2');
      });
    },
  },
  struktur: {
    alt: 'Empat struktur antrian: satu jalur satu tahap, satu jalur banyak tahap, banyak jalur satu tahap, dan banyak jalur banyak tahap.',
    h: 434,
    g:
      (['Satu jalur, satu tahap (kasir)', 'Satu jalur, banyak tahap (lini produksi)', 'Banyak jalur, satu tahap (teller bank)', 'Banyak jalur, banyak tahap'] as const).map((n, i) => teks(4, [20, 116, 206, 346][i], n, 'kiri')).join('') +
      JALUR.map((d) => garis(d)).join('') + garis('M146 270L184 298H320L352 270') + garis('M146 392L178 374H450') +
      [62, 158, 270, 392].map((y) => [0, 1, 2].map((i) => `<circle cx="${24 + i * 34}" cy="${y}" r="13" fill="#fff" stroke="${T.ink}" stroke-width="3"/>`).join('')).join('') +
      server(220, 36) + server(190, 132) + server(310, 132) + [242, 298].map((y) => kotak(220, y - 24, 64, 48, '', { c: T.biru })).join('') + [200, 320].map((x) => [374, 410].map((y) => kotak(x, y - 15, 64, 30, '', { c: T.ungu })).join('')).join('') +
      JALUR.map((d, i) => `<path d="${d}" fill="none" data-j="s${i}"/>${pelari(String(i))}`).join(''),
    m(tl, q) {
      [0, 1, 2, 3].forEach((i) => {
        const o = q(`[data-o="${i}"]`);
        tl.to(o, { opacity: 1, duration: 0.1 }, i ? '+=0.05' : 0.3);
        jalan(tl, q, `s${i}`, '<', 1.4, o);
        tl.to(o, { opacity: 0, duration: 0.2 });
      });
    },
  },
  perilaku: {
    alt: 'Tiga perilaku pelanggan tidak sabar: balking batal masuk karena antrian panjang, reneging keluar sebelum dilayani, jockeying pindah ke jalur lain.',
    h: 366,
    g: teks(4, 24, 'Balking', 'kiri') + teks(4, 48, 'batal masuk', 'kc kiri') + dinding(40, 5) + orang(60, 86, '', T.oranye, 'data-balk') + teks(4, 150, 'Reneging', 'kiri') + teks(4, 174, 'keluar antrian', 'kc kiri') + dinding(146, 4, 2) + orang(288, 206, '', T.oranye, 'data-ren') + teks(4, 272, 'Jockeying', 'kiri') + teks(4, 296, 'pindah jalur', 'kc kiri') + dinding(266, 4, 3) + dinding(334, 2, 1) + orang(334, 334, '', T.oranye, 'data-joc'),
    m(tl, q) {
      const [b, r, j] = ['balk', 'ren', 'joc'].map((n) => q(`[data-${n}]`));
      tl.set(b, { x: -40, autoAlpha: 0 }, 0).set(r, { y: -60 }, 0).set(j, { x: -92, y: -68 }, 0);
      tl.to(b, { x: 80, y: -14, autoAlpha: 1, duration: 0.8 }, 0.3).to(b, { x: 0, y: 0, duration: 0.6 }, '+=0.5');
      tl.to(r, { y: 0, duration: 0.7, ease: 'power2.inOut' }, '+=0.4').to(j, { y: 0, duration: 0.5 }, '+=0.5').to(j, { x: 0, duration: 0.5 });
    },
  },
  konektor: {
    alt: 'Konektor item menghubungkan blok yang dilalui item. Konektor value mengirim angka, misalnya Random Number mengirim waktu proses ke blok Activity.',
    h: 220,
    g: `<path d="M116 40H352" stroke="#8c8997" stroke-width="12"/><path d="M116 40H352" stroke="#fff" stroke-width="5" data-j="item"/>` + jalur('M234 182H414V70', 'nilai') + kotak(4, 10, 112, 60, 'Queue', { c: '#fff', cls: '', garis: '#3ba53b' }) + kotak(352, 10, 124, 60, 'Activity', { c: '#fff', cls: '', garis: '#3ba53b', attr: 'data-act' }) + kotak(34, 152, 200, 60, 'Random Number', { c: '#fff', cls: '', garis: '#8c8997', attr: 'data-rn' }) + teks(234, 80, 'item', 'k') + teks(324, 212, 'value', 'k') + pelari('item') + token(6, 19, T.teal),
    m(tl, q) {
      tl.to(q('[data-o]'), { opacity: 1, duration: 0.1 }, 0.3);
      jalan(tl, q, 'item', '<', 1, q('[data-o]'));
      tl.to(q('[data-o]'), { opacity: 0, duration: 0.1 });
      denyut(tl, q('[data-rn]'), '+=0.1');
      tl.set(q('[data-token]'), { x: 234, y: 182 });
      tampak(tl, q('[data-token]'));
      jalan(tl, q, 'nilai', undefined, 1);
      hilang(tl, q('[data-token]'));
      denyut(tl, q('[data-act]'));
      bersih(tl, q);
    },
  },
  replikasi: {
    alt: 'Tiga kali run dengan end time yang sama menghasilkan angka berbeda, karena kedatangan dan waktu prosesnya acak. Karena itu hasilnya dirata-rata.',
    h: 262,
    g: [1, 2, 3].map((n, i) => teks(4, 38 + i * 62, `Run ${n}`, 'kiri') + `<rect x="78" y="${14 + i * 62}" width="250" height="36" rx="4" fill="#fff"/><rect x="78" y="${14 + i * 62}" width="250" height="36" rx="4" fill="${T.teal}" data-isi/><rect x="346" y="${14 + i * 62}" width="${[92, 124, 74][i]}" height="36" rx="4" fill="${T.oranye}" data-h/>`).join('') + teks(78, 216, '0', 'kc kiri') + teks(328, 216, 'end time', 'kc kanan') + teks(404, 216, 'hasil', 'kc') + `<g data-rata><path d="M443 6V192" stroke="${T.ink}" stroke-width="4" stroke-dasharray="7 6"/>${teks(476, 250, 'garis putus = rata-rata tiga run', 'kc kanan')}</g>`,
    m(tl, q) {
      tl.set(q('[data-isi]'), { scaleX: 0, transformOrigin: '0% 50%' }, 0);
      sembunyi(tl, q('[data-h]'), q('[data-rata]'));
      q('[data-isi]').forEach((s, i) => {
        tl.to(s, { scaleX: 1, duration: 0.8, ease: 'none' }, i ? '+=0.1' : 0.3);
        tampak(tl, [q('[data-h]')[i]]);
      });
      tampak(tl, q('[data-rata]'), '+=0.3', 0.4);
    },
  },
  utilisasi: {
    alt: 'Dari 8 satuan waktu, server sibuk 6 dan menganggur 2. Utilisasinya 6 dibagi 8, yaitu 75%.',
    h: 180,
    g: teks(4, 20, 'waktu server', 'k kiri') + [1, 1, 0, 1, 1, 1, 0, 1].map((s, i) => kotak(4 + i * 59.2, 32, 55, 60, '', { c: s ? T.teal : '#fff', attr: 'data-t', r: 3 })).join('') + `<rect x="4" y="110" width="18" height="18" fill="${T.teal}"/>${teks(30, 125, 'busy (6)', 'kc kiri')}<rect x="130" y="110" width="18" height="18" fill="#fff"/>${teks(156, 125, 'idle (2)', 'kc kiri')}<g data-u>${teks(240, 168, 'utilization = 6 / 8 = 75%')}</g>`,
    m(tl, q) {
      muncul(tl, q('[data-t]'), 0.2, 0.2);
      sembunyi(tl, q('[data-u]'));
      tampak(tl, q('[data-u]'), '+=0.3', 0.4);
    },
  },
  duaserver: {
    alt: 'Dengan satu server, antrian mobil menumpuk. Dengan dua server, mobil memilih server yang kosong dan antriannya pendek.',
    h: 278,
    g: `<rect x="4" y="4" width="472" height="112" rx="5" fill="#fff"/>` + teks(20, 32, 'Kasus 1: satu server', 'kiri') + [0, 1, 2, 3, 4].map((i) => grup(344 - i * 64, 82, mobil, 'data-k1')).join('') + server(396, 50, 'cuci', 'data-s1') + `<rect x="4" y="130" width="472" height="144" rx="5" fill="#fff"/>` + teks(20, 158, 'Kasus 2: dua server', 'kiri') + garis('M314 210L390 176M314 210L390 240', 'halus') + [0, 1].map((i) => grup(284 - i * 64, 212, mobil, 'data-k2')).join('') + server(396, 146, 'cuci 1', 'data-s2') + server(396, 210, 'cuci 2', 'data-s2'),
    m(tl, q) {
      sembunyi(tl, q('[data-k1]'), q('[data-k2]'));
      q('[data-k1]').forEach((m, i) => masuk(tl, m, { x: -80 }, 0.2 + i * 0.3));
      denyut(tl, q('[data-s1]'), '<');
      q('[data-k2]').forEach((m, i) => masuk(tl, m, { x: -80 }, i ? '<0.3' : '+=0.5'));
      q('[data-s2]').forEach((s, i) => denyut(tl, s, i ? '<0.15' : '+=0.1'));
    },
  },
  bank: {
    alt: 'Dari nasabah yang datang, 75 persen ke layanan transfer dengan tiga teller dan 25 persen ke pembukaan rekening dengan satu petugas.',
    h: 262,
    g: jalur('M96 132H146L200 72H300', 'tf') + jalur('M96 132H146L200 218H300', 'rek') + kotak(4, 98, 92, 68, 'Nasabah', { c: T.ink, cls: 'w kc' }) + [0, 1, 2].map((i) => kotak(300, 12 + i * 42, 88, 36, `Teller ${i + 1}`, { c: T.teal, cls: 'w kc', attr: 'data-t' })).join('') + kotak(300, 192, 88, 52, 'Petugas', { c: T.ungu, cls: 'w kc', attr: 'data-c' }) + teks(400, 79, 'transfer', 'kc kiri') + teks(400, 224, 'rekening', 'kc kiri') + teks(176, 56, '0,75', 'kd') + teks(176, 250, '0,25', 'kd') + token('', 13, T.oranye),
    m(tl, q) {
      ['tf', 'tf', 'rek', 'tf'].forEach((j, i) => {
        bersih(tl, q, '>').set(q('[data-token]'), { x: 96, y: 132 });
        tampak(tl, q('[data-token]'), i ? undefined : 0.3, 0.1);
        jalan(tl, q, j, undefined, 0.8);
        hilang(tl, q('[data-token]'));
        denyut(tl, j === 'rek' ? q('[data-c]') : q('[data-t]')[[0, 1, 0, 2][i]]);
      });
      bersih(tl, q);
    },
  },
  lini: {
    alt: 'Part A melewati mesin 1 dan 2, part B melewati mesin 3 dan 4. Perakitan menunggu dua part A dan satu part B untuk membuat satu produk X.',
    h: 222,
    g: jalur('M52 44H296L334 92', 'a') + jalur('M52 174H296L334 126', 'b') + ([['M1', 92, 18, T.teal], ['M2', 196, 18, T.teal], ['M3', 92, 148, T.ungu], ['M4', 196, 148, T.ungu]] as const).map(([n, x, y, c]) => server(x, y, n, '', c)).join('') + kotak(310, 76, 80, 68, 'Rakit', { c: T.ink, attr: 'data-r' }) + garis('M392 101L402 110L392 119', 'panah') + kotak(412, 80, 62, 60, 'X', { c: T.oranye, cls: 'sedang', attr: 'data-x' }) + bulat(28, 44, 22, 'A', { c: T.kuning }) + bulat(28, 174, 22, 'B', { c: '#fff' }) + teks(390, 178, '2 A + 1 B', '', 'data-n') + ['A', 'A', 'B'].map((n, i) => `<g data-p="${i}" opacity="0"><circle r="17" fill="${i < 2 ? T.kuning : '#fff'}" stroke="${T.ink}" stroke-width="3"/><text y="6">${n}</text></g>`).join(''),
    m(tl, q) {
      sembunyi(tl, q('[data-x]'));
      tulis(tl, q('[data-n]'), 'menunggu', 0);
      [0, 1, 2].forEach((i) => {
        const p = q(`[data-p="${i}"]`);
        tl.to(p, { opacity: 1, duration: 0.1 }, i ? '-=0.6' : 0.3);
        jalan(tl, q, i < 2 ? 'a' : 'b', '<', 1.3, p);
        tl.to(p, { opacity: 0, duration: 0.15 });
      });
      tulis(tl, q('[data-n]'), '2 A + 1 B');
      denyut(tl, q('[data-r]'), '<');
      masuk(tl, q('[data-x]'), { x: -60 });
      bersih(tl, q);
    },
  },
  kanban: {
    alt: 'Sistem tarik: pesanan pelanggan mengirim kartu kanban ke belakang, ke packing, mesin 2, lalu mesin 1. Barulah barang diproduksi dan mengalir ke pelanggan.',
    h: 196,
    g: teks(240, 18, 'kartu kanban, dari pesanan', 'k') + jalur('M422 46H58', 'tarik') + jalur('M58 152H422', 'dorong') + ['Mesin 1', 'Mesin 2', 'Packing', 'Pelanggan'].map((n, i) => kotak(4 + i * 121, 70, 109, 58, n, { c: i === 3 ? T.ink : T.teal, cls: 'w kc', attr: 'data-m' })).join('') + teks(240, 188, 'barang', 'k') + `<g data-kartu opacity="0"><rect x="-13" y="-17" width="26" height="34" rx="3" fill="${T.kuning}" stroke="${T.ink}" stroke-width="3"/></g><g data-barang opacity="0"><rect x="-15" y="-15" width="30" height="30" rx="3" fill="${T.oranye}" stroke="${T.ink}" stroke-width="3"/></g>`,
    m(tl, q) {
      const m = q('[data-m]'), [k, b] = [q('[data-kartu]'), q('[data-barang]')];
      denyut(tl, m[3], 0.3);
      tl.to(k, { opacity: 1, duration: 0.1 });
      jalan(tl, q, 'tarik', '<', 1.6, k);
      tl.to(k, { opacity: 0, duration: 0.1 }).to(b, { opacity: 1, duration: 0.1 });
      jalan(tl, q, 'dorong', '<', 1.8, b);
      [0, 1, 2].forEach((i) => denyut(tl, m[i], `<${i ? 0.5 : 0}`));
      tl.to(b, { opacity: 0, duration: 0.1 }, '+=0.5');
      denyut(tl, m[3]);
      bersih(tl, q);
    },
  },
  fotokopi: {
    alt: 'Jadwal tukang fotokopi jam 8 sampai 19. Server berhenti saat istirahat jam 12 sampai 13, dan tugas yang datang saat itu menunggu.',
    h: 186,
    g: `<rect x="20" y="60" width="440" height="52" rx="4" fill="${T.teal}"/><rect x="180" y="60" width="40" height="52" fill="${T.ink}"/>` + teks(100, 93, 'melayani', 'w') + teks(340, 93, 'melayani', 'w') + teks(24, 138, 'jam 8', 'kc kiri') + teks(172, 138, '12', 'kc') + teks(228, 138, '13', 'kc') + teks(456, 138, '19', 'kc kanan') + teks(200, 170, 'istirahat', 'k') + grup(200, 34, `<rect x="-13" y="-17" width="26" height="34" rx="2" fill="#fff" stroke="${T.ink}" stroke-width="3"/>`, 'data-tugas') + `<g data-tunggu>${teks(224, 40, 'tugas menunggu jam 13', 'kc kiri')}</g>` + grup(460, 86, `<path d="M0 -36V36" stroke="${T.oranye}" stroke-width="6"/>`, 'data-jarum'),
    m(tl, q) {
      const j = q('[data-jarum]'), t = q('[data-tugas]');
      tl.set(j, { x: -440 }, 0);
      sembunyi(tl, t, q('[data-tunggu]'));
      tl.to(j, { x: -262, duration: 1.4, ease: 'none' }, 0.3);
      tampak(tl, [...t, ...q('[data-tunggu]')]);
      tl.to(j, { x: -240, duration: 0.9, ease: 'none' }).to(t, { x: 40, y: 50, autoAlpha: 0, duration: 0.5 }).to(j, { x: 0, duration: 1.4, ease: 'none' }, '<').set(t, { x: 0, y: 0 });
      tampak(tl, t);
    },
  },
  coaster: {
    alt: 'Gate menahan antrian sampai ada minimal lima orang. Setelah terpenuhi, gate terbuka dan kelimanya naik bersama. Kapasitas paling banyak sepuluh orang.',
    h: 208,
    g: teks(278, 18, 'gate', 'k') + `<path d="M8 46H262M8 110H262" stroke="${T.ink}" stroke-width="4"/>` + [0, 1, 2, 3, 4].map((i) => orang(236 - i * 48, 78, i + 1, T.kuning, 'data-o')).join('') + grup(278, 78, `<rect x="-8" y="-44" width="16" height="88" rx="3" fill="${T.merah}"/>`, 'data-gate') + `<rect x="306" y="34" width="168" height="88" rx="10" fill="${T.biru}"/>${teks(390, 74, 'roller', 'w')}${teks(390, 98, 'coaster', 'w')}` + grup(80, 148, `<rect width="320" height="52" rx="5" fill="${T.ink}"/>${teks(160, 33, '5 orang, gate terbuka', 'w', 'data-n')}`),
    m(tl, q) {
      const o = q('[data-o]'), g = q('[data-gate]');
      sembunyi(tl, o);
      tulis(tl, q('[data-n]'), '0 orang', 0);
      o.forEach((p, i) => {
        masuk(tl, p, { x: -60 }, i ? '+=0.15' : 0.3);
        tulis(tl, q('[data-n]'), i < 4 ? `${i + 1} orang, menunggu` : '5 orang, gate terbuka');
      });
      tl.to(g, { y: -70, opacity: 0.35, duration: 0.4 }, '+=0.2').to(o, { x: (i: number) => 154 + i * 48, autoAlpha: 0, duration: 0.6, stagger: 0.12 }).to(g, { y: 0, opacity: 1, duration: 0.3 }).set(o, { x: 0 });
      tampak(tl, o, '+=0.3');
    },
  },
} satisfies Record<string, Adegan>;
