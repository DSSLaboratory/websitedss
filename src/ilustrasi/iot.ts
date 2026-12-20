// Internet of Things, Modul 1-3.
import { bersih, denyut, garis, grup, hilang, jalan, jalur, jeda, kotak, layar, muncul, panah, sembunyi, T, tampak, teks, token, tolak, tulis, type Adegan } from './alat';

const led = (x: number, y: number, c: string, sinar = '') => `<g transform="translate(${x} ${y})">${sinar && `<circle r="38" fill="${T.kuning}" opacity="0.5" ${sinar}/>`}<path d="M-18 16V-6a18 18 0 0 1 36 0V16Z" fill="${c}"/><rect x="-23" y="14" width="46" height="10" rx="3" fill="${c}"/></g>`;
const lubang = (x: number, y: number) => `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" rx="2" fill="#4a4955"/>`;
const dial = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${T.ink}" stroke-width="3"/>`;
const pulsa = (y: number, w: number) => `M10 ${y}H34V${y - 34}H${34 + w}V${y}H204`;
const SEGMEN: Record<string, [string, number, number]> = { A: ['M60 30H150', 105, 37], B: ['M164 44V128', 164, 93], C: ['M164 156V240', 164, 205], D: ['M60 254H150', 105, 261], E: ['M46 156V240', 46, 205], F: ['M46 44V128', 46, 93], G: ['M60 142H150', 105, 149] };

export default {
  mikro: {
    alt: 'Satu chip mikrokontroler berisi I/O, CPU, dan memori. Sinyal sensor masuk lewat I/O, diolah CPU bersama memori, lalu keluar lewat I/O ke LED.',
    h: 250,
    g:
      `<rect x="112" y="14" width="256" height="222" rx="8" fill="${T.ink}"/>` + [40, 80, 160, 200].map((y) => `<rect x="98" y="${y}" width="14" height="10" fill="#8c8997"/><rect x="368" y="${y}" width="14" height="10" fill="#8c8997"/>`).join('') +
      jalur('M80 124H158', 'a') + jalur('M158 124V62H240', 'b') + jalur('M240 62H322V124', 'c') + jalur('M322 124H404', 'd') + garis('M240 92V168', 'halus') +
      kotak(126, 94, 64, 60, 'I/O', { c: T.teal, attr: 'data-io1' }) + kotak(202, 34, 76, 58, 'CPU', { c: T.oranye, cls: '', attr: 'data-cpu' }) + kotak(190, 168, 100, 52, 'Memori', { c: T.ungu, attr: 'data-mem' }) + kotak(290, 94, 64, 60, 'I/O', { c: T.teal, attr: 'data-io2' }) +
      kotak(4, 98, 76, 52, 'Sensor', { c: T.kuning, cls: 'kc' }) + led(438, 124, T.merah, 'data-sinar') + token('', 10, T.kuning),
    m(tl, q) {
      tl.set(q('[data-sinar]'), { opacity: 0 }, 0).set(q('[data-token]'), { x: 80, y: 124 }, 0);
      tampak(tl, q('[data-token]'), 0.3);
      (['a', 'b', 'c', 'd'] as const).forEach((j, i) => {
        jalan(tl, q, j, i ? '-=0.2' : undefined);
        if (i < 3) denyut(tl, q(['[data-io1]', '[data-cpu]', '[data-io2]'][i]));
        if (i === 1) denyut(tl, q('[data-mem]'), '-=0.2');
      });
      hilang(tl, q('[data-token]')).to(q('[data-sinar]'), { opacity: 0.5, duration: 0.2 });
      bersih(tl, q);
    },
  },
  breadboard: {
    alt: 'Jalur breadboard. Lima lubang a sampai e dalam satu kolom saling tersambung, f sampai j tersambung sendiri, dan rel di tepi tersambung mendatar untuk 5V dan GND.',
    h: 372,
    g:
      `<rect x="4" y="4" width="472" height="364" rx="6" fill="#faf8f2"/>` +
      `<g data-rel><rect x="40" y="18" width="412" height="22" rx="11" fill="${T.merah}" opacity="0.5"/><rect x="40" y="46" width="412" height="22" rx="11" fill="${T.biru}" opacity="0.5"/></g>` +
      `<rect x="149" y="88" width="22" height="130" rx="11" fill="${T.oranye}" data-atas/><rect x="149" y="234" width="22" height="130" rx="11" fill="${T.teal}" data-bawah/>` +
      [29, 57].map((y) => Array.from({ length: 13 }, (_, i) => lubang(58 + i * 31, y)).join('')).join('') + teks(20, 36, '+') + teks(20, 63, '−') +
      [...'abcdefghij'].map((b, r) => {
        const y = (r < 5 ? 101 : 117) + r * 26;
        return teks(20, y + 6, b, 'kc') + Array.from({ length: 8 }, (_, i) => lubang(40 + i * 30, y)).join('');
      }).join('') +
      `<g data-t1>${teks(280, 152, 'a–e tersambung', 'kiri kc')}</g><g data-t2>${teks(280, 292, 'f–j tersambung,', 'kiri kc')}${teks(280, 316, 'terpisah dari a–e', 'kiri kc')}</g>`,
    m(tl, q) {
      sembunyi(tl, q('[data-rel]'), q('[data-atas]'), q('[data-bawah]'), q('[data-t1]'), q('[data-t2]'));
      tl.fromTo(q('[data-rel]'), { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, autoAlpha: 1, duration: 0.7, immediateRender: false }, 0.3);
      [['atas', 't1'], ['bawah', 't2']].forEach(([b, t]) => {
        tl.fromTo(q(`[data-${b}]`), { scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: 1, autoAlpha: 1, duration: 0.6, immediateRender: false }, '+=0.35');
        tampak(tl, q(`[data-${t}]`));
      });
    },
  },
  gpio: {
    alt: 'Pin digital hanya mengenal 0 atau 1. Pin analog membaca tegangan 0 sampai 5 V sebagai angka 0 sampai 1023, misalnya 2,5 V menjadi sekitar 512.',
    h: 292,
    g:
      `<rect x="4" y="4" width="472" height="120" rx="5" fill="#fff"/>` + teks(20, 34, 'Digital: 0 atau 1', 'kiri') + garis('M24 106H112V60H200V106H288V60H376V106H456', 'panah') + `<circle cx="24" cy="106" r="10" fill="${T.oranye}" stroke="${T.ink}" stroke-width="3" data-titik/>` +
      `<rect x="4" y="136" width="472" height="152" rx="5" fill="#fff"/>` + teks(20, 166, 'Analog: 0 sampai 1023', 'kiri') + `<rect x="24" y="186" width="432" height="30" rx="4" fill="${T.mati}"/><rect x="24" y="186" width="216" height="30" rx="4" fill="${T.teal}" data-volt/>` + teks(24, 240, '0 V', 'kc kiri') + teks(456, 240, '5 V', 'kc kanan') + teks(240, 272, '2,5 V dibaca 512', 'kd', 'data-baca'),
    m(tl, q) {
      const t = q('[data-titik]'), v = q('[data-volt]');
      tl.set(v, { scaleX: 0, transformOrigin: '0% 50%' }, 0);
      tulis(tl, q('[data-baca]'), '0 V dibaca 0', 0);
      [88, 176, 264, 352, 432].forEach((x, i) => {
        tl.to(t, { x, duration: 0.4, ease: 'none' }, i ? '>' : 0.3);
        if (i < 4) tl.to(t, { y: i % 2 ? 0 : -46, duration: 0.08, ease: 'none' });
      });
      tl.to(v, { scaleX: 2, duration: 0.9, ease: 'none' });
      tulis(tl, q('[data-baca]'), '5 V dibaca 1023');
      tl.to(v, { scaleX: 1, duration: 0.6, ease: 'none' }, '+=0.7');
      tulis(tl, q('[data-baca]'), '2,5 V dibaca 512');
    },
  },
  polaritas: {
    alt: 'LED dengan kaki panjang ke pin digital menyala. Kalau dipasang terbalik, arus tidak mengalir dan LED mati.',
    h: 296,
    g: ([['Benar', 4, T.hijau, 'kaki panjang ke pin 8', 'a'], ['Terbalik', 248, T.merah, 'arus tidak mengalir', 'b']] as const)
      .map(([n, x, c, k, j], i) => `<g transform="translate(${x} 0)"><rect y="4" width="228" height="288" rx="5" fill="#fff"/>${teks(114, 34, n, '', `style="fill:${c}"`)}${jalur('M114 98V214', j)}${kotak(64, 50, 100, 44, 'Pin 8', { c: T.teal })}${led(114, 154, i ? '#c9a5a2' : T.merah, i ? '' : 'data-sinar')}${kotak(64, 212, 100, 40, 'GND', { c: T.ink })}${teks(114, 280, k, 'kc')}${i ? `<path d="M90 100L138 124M138 100L90 124" stroke="${T.merah}" stroke-width="8" stroke-linecap="round" data-silang/>` : ''}</g>`)
      .join(''),
    m(tl, q) {
      tl.set(q('[data-sinar]'), { opacity: 0 }, 0).to(q('[data-j="a"]'), { strokeDashoffset: 0, duration: 0.9 }, 0.4).to(q('[data-sinar]'), { opacity: 0.5, duration: 0.2 }, '-=0.35');
      sembunyi(tl, q('[data-silang]'));
      tl.to(q('[data-j="b"]'), { strokeDashoffset: 850, duration: 0.4 }, '+=0.4');
      tampak(tl, q('[data-silang]'));
      bersih(tl, q, '+=0.8');
    },
  },
  segmen: {
    alt: 'Seven segment common anode menampilkan angka 1: hanya segmen B dan C yang diberi LOW sehingga menyala, segmen lain HIGH dan mati.',
    h: 286,
    g:
      `<rect x="10" y="4" width="196" height="278" rx="6" fill="${T.ink}"/>` +
      Object.entries(SEGMEN).map(([n, [d, x, y]]) => `<path d="${d}" stroke="#4b4955" stroke-width="24" stroke-linecap="round"/>${'BC'.includes(n) ? `<path d="${d}" stroke="#d9402c" stroke-width="24" stroke-linecap="round" data-nyala/>` : ''}${teks(x, y, n, 'w kc')}`).join('') +
      [...'ABCDEFG'].map((n, i) => teks(246, 38 + i * 38, n, 'kd') + kotak(276, 16 + i * 38, 196, 32, 'BC'.includes(n) ? 'LOW, menyala' : 'HIGH, mati', { c: 'BC'.includes(n) ? T.oranye : T.mati, cls: 'kc', attr: 'data-pin' })).join(''),
    m(tl, q) {
      sembunyi(tl, q('[data-pin]'), q('[data-nyala]'));
      q('[data-pin]').forEach((p, i) => {
        tampak(tl, [p], i ? '+=0.1' : 0.3);
        if (i === 1 || i === 2) tampak(tl, [q('[data-nyala]')[i - 1]], '<');
      });
    },
  },
  i2c: {
    alt: 'Arduino mengirim tulisan ke LCD I2C hanya lewat dua kabel data, SDA di A4 dan SCL di A5.',
    h: 212,
    g: jalur('M116 84H210', 'sda') + jalur('M116 140H210', 'scl') + kotak(4, 36, 112, 142, 'Arduino', { c: T.teal }) + teks(163, 68, 'SDA', 'kc') + teks(163, 168, 'SCL', 'kc') + `<rect x="210" y="26" width="266" height="162" rx="5" fill="#2d7d46"/><rect x="226" y="52" width="234" height="110" rx="4" fill="#1f4fbf"/>` + `<g data-huruf>${teks(242, 98, 'Hello World', 'kd kiri w')}</g><g data-huruf>${teks(242, 138, 'Praktikum IoT', 'kd kiri w')}</g>` + token('', 10, T.kuning),
    m(tl, q) {
      sembunyi(tl, q('[data-huruf]'));
      [0, 1].forEach((i) => {
        bersih(tl, q, i ? '+=0.3' : 0.2).set(q('[data-token]'), { x: 116, y: 84 });
        tampak(tl, q('[data-token]'));
        jalan(tl, q, 'sda');
        tl.to(q('[data-j="scl"]'), { strokeDashoffset: 0, duration: 0.7 }, '<');
        hilang(tl, q('[data-token]'));
        tampak(tl, [q('[data-huruf]')[i]]);
      });
      bersih(tl, q);
    },
  },
  stepper: {
    alt: 'Motor stepper 28BYJ-48 berputar 180 derajat setelah 1024 langkah, dan satu putaran penuh setelah 2048 langkah.',
    h: 250,
    g: dial(124, 125, 108) + Array.from({ length: 32 }, (_, i) => `<path d="M124 23V${i % 8 ? 32 : 42}" stroke="${T.ink}" stroke-width="3" transform="rotate(${i * 11.25} 124 125)"/>`).join('') + `<g transform="translate(124 125)"><path d="M0 0V76" stroke="${T.oranye}" stroke-width="12" stroke-linecap="round" data-jarum/><circle r="17" fill="${T.ink}"/></g>` + teks(254, 78, '1024 langkah', 'kd kiri', 'data-n') + teks(254, 112, 'setengah putaran', 'kiri', 'data-k') + teks(254, 180, '2048 langkah = 360°', 'kc kiri') + teks(254, 208, '1024 langkah = 180°', 'kc kiri'),
    m(tl, q) {
      const j = q('[data-jarum]');
      tl.set(j, { rotation: 180, svgOrigin: '0 0' }, 0);
      tulis(tl, q('[data-n]'), '0 langkah', 0);
      tulis(tl, q('[data-k]'), 'posisi awal', 0);
      for (let i = 1; i <= 4; i++) {
        tl.to(j, { rotation: 180 + i * 45, svgOrigin: '0 0', duration: 0.5, ease: 'steps(8)' }, i === 1 ? 0.5 : '>');
        tulis(tl, q('[data-n]'), `${i * 256} langkah`);
      }
      tulis(tl, q('[data-k]'), 'setengah putaran');
    },
  },
  pwm: {
    alt: 'Lebar pulsa menentukan sudut servo: 1 milidetik untuk 0 derajat, 1,5 milidetik untuk 90 derajat, dan 2 milidetik untuk 180 derajat.',
    h: 278,
    g: ([['1 ms', 40, '0°'], ['1,5 ms', 60, '90°'], ['2 ms', 80, '180°']] as const).map(([n, w, s], i) => `<g data-p>${garis(pulsa(60 + i * 92, w), 'panah')}${teks(216, 42 + i * 92, n, 'kiri')}${teks(216, 66 + i * 92, s, 'kc kiri')}</g>`).join('') + dial(388, 134, 84) + `<g transform="translate(388 134)"><path d="M0 0H-60" stroke="${T.oranye}" stroke-width="14" stroke-linecap="round" data-lengan/><circle r="16" fill="${T.ink}"/></g>` + teks(388, 254, 'sudut 180°', '', 'data-sudut'),
    m(tl, q) {
      const l = q('[data-lengan]'), p = q('[data-p]');
      tl.set(l, { rotation: 180, svgOrigin: '0 0' }, 0).set(p, { opacity: 0.3 }, 0);
      ['0°', '90°', '180°'].forEach((s, i) => {
        tl.to(p, { opacity: (k: number) => (k === i ? 1 : 0.3), duration: 0.2 }, i ? '+=0.6' : 0.3).to(l, { rotation: 180 - i * 90, svgOrigin: '0 0', duration: 0.5, ease: 'power2.inOut' }, '<');
        tulis(tl, q('[data-sudut]'), `sudut ${s}`, '<0.3');
      });
      tl.to(p, { opacity: 1, duration: 0.3 }, '+=0.6');
    },
  },
  pir: {
    alt: 'Saat orang lewat di depan sensor PIR, pin bernilai 1 dan Serial Monitor menulis There is a Motion.',
    h: 244,
    g: `<path d="M84 89L440 12V166Z" fill="${T.kuning}" opacity="0.45" data-kerucut/>` + kotak(4, 46, 74, 86, 'PIR', { c: T.hijau }) + `<path d="M78 63a26 26 0 0 1 0 52Z" fill="#faf9f5" stroke="${T.ink}" stroke-width="3"/>` + grup(270, 92, `<circle cy="-34" r="16" fill="#c98f6b"/><path d="M-22 42V4a22 22 0 0 1 44 0V42Z" fill="${T.ink}"/><circle cx="9" cy="8" r="5" fill="${T.oranye}"/>`, 'data-orang') + grup(4, 184, `<rect width="472" height="54" rx="5" fill="${T.ink}"/>${teks(18, 34, '1   There is a Motion...', 'kd kiri w', 'data-log')}`),
    m(tl, q) {
      const o = q('[data-orang]'), k = q('[data-kerucut]');
      tl.set(o, { x: 250, autoAlpha: 0 }, 0).set(k, { opacity: 0.15 }, 0);
      tulis(tl, q('[data-log]'), '0   There is no Motion...', 0);
      tl.to(o, { autoAlpha: 1, duration: 0.2 }, 0.6).to(o, { x: 0, duration: 1.1, ease: 'none' });
      tulis(tl, q('[data-log]'), '1   There is a Motion...', '-=0.75').set(k, { opacity: 0.45 }, '<');
    },
  },
  ldr: {
    alt: 'Saat terang, nilai LDR tinggi dan LED mati. Saat gelap, nilainya turun di bawah 500 dan LED menyala.',
    h: 260,
    g: ([['Terang', 4, '#fff', 800], ['Gelap', 248, '#3a3947', 200]] as const).map(([n, x, c, v], i) => {
      const w = i ? 'w ' : '';
      return `<g data-sisi><rect x="${x}" y="4" width="228" height="252" rx="5" fill="${c}"/>${teks(x + 114, 36, n, w)}<circle cx="${x + 60}" cy="98" r="24" fill="${i ? '#5d5b6b' : T.kuning}"/>${i ? '' : [0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<path d="M${x + 60} 66V57" stroke="${T.kuning}" stroke-width="5" stroke-linecap="round" transform="rotate(${r} ${x + 60} 98)"/>`).join('')}${teks(x + 60, 164, 'cahaya', `${w}kc`)}${led(x + 166, 98, i ? '#36c24c' : '#8fa893', i ? 'data-sinar' : '')}${teks(x + 166, 164, i ? 'menyala' : 'mati', `${w}kc`)}${kotak(x + 24, 188, 180, 52, `A0 = ${v}`, { c: i ? T.oranye : T.teal, cls: i ? 'kd' : 'kd w', attr: 'data-baca' })}</g>`;
    }).join(''),
    m(tl, q) {
      sembunyi(tl, q('[data-sisi]'), q('[data-baca]'), q('[data-sinar]'));
      [0, 1].forEach((i) => {
        tampak(tl, [q('[data-sisi]')[i]], i ? '+=0.6' : 0.2, 0.4);
        tampak(tl, [q('[data-baca]')[i]], '+=0.2');
        denyut(tl, q('[data-baca]')[i], '<');
      });
      tl.to(q('[data-sinar]'), { autoAlpha: 0.5, duration: 0.3 });
    },
  },
  suhu: {
    alt: 'Suhu 25 derajat menjadi tegangan 0,75 volt, dibaca analogRead sebagai 153, lalu rumus di sketch mengubahnya kembali menjadi 25 derajat.',
    h: 206,
    g: ([['25 °C', 'suhu ruang', T.merah], ['0,75 V', 'tegangan', T.kuning], ['153', 'analogRead', T.biru], ['25.00', 'hasil rumus', T.teal]] as const).map(([v, k, c], i) => kotak(4 + i * 122, 8, 106, 78, v, { c, cls: c === T.kuning ? '' : 'w', attr: 'data-t' }) + teks(57 + i * 122, 112, k, 'kc') + (i < 3 ? garis(`M${113 + i * 122} 40L${121 + i * 122} 47L${113 + i * 122} 54`, 'panah') : '')).join('') + layar(4, 150, 472, 48, ['(100.0/205.0)*(153-153.0)+25.0']),
    m(tl, q) {
      muncul(tl, q('[data-t]'), 0.2, 0.6);
    },
  },
  bouncing: {
    alt: 'Saat tombol ditekan, sinyal bergetar naik turun beberapa kali sebelum stabil. Jeda delay(200) membuat getaran itu tidak ikut terbaca.',
    h: 222,
    g: `<g data-jeda><rect x="150" y="14" width="196" height="158" rx="4" fill="${T.kuning}" opacity="0.5"/>${teks(248, 204, 'delay(200)', 'kd')}</g>` + teks(4, 56, 'lepas', 'kc kiri') + teks(4, 156, 'ditekan', 'kc kiri') + garis('M74 50H156V150H172V50H188V150H206V74H220V150H476', 'sinyal', 'data-s pathLength="1000"') + teks(262, 56, 'bergetar', 'kc') + teks(410, 138, 'stabil', 'kc'),
    m(tl, q) {
      sembunyi(tl, q('[data-jeda]'));
      tl.fromTo(q('[data-s]'), { strokeDasharray: 1000, strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 2, ease: 'none' }, 0.3);
      tampak(tl, q('[data-jeda]'), '+=0.3', 0.4);
    },
  },
  integrasi: {
    alt: 'Rantai input, proses, output: sensor jarak mengukur, Arduino menghitung, LCD menampilkan 20,00 cm.',
    h: 156,
    g: jalur('M130 56H180', 'a') + jalur('M306 56H350', 'b') + ([['Sensor', 'input', 4, T.biru], ['Arduino', 'proses', 180, T.teal], ['20.00 cm', 'output', 350, '#1f4fbf']] as const).map(([n, k, x, c]) => kotak(x, 8, 126, 96, n, { c, attr: 'data-k' }) + teks(x + 63, 138, k, 'k')).join('') + token('', 11, T.oranye),
    m(tl, q) {
      const k = q('[data-k]');
      tl.set(q('[data-token]'), { x: 130, y: 56 }, 0);
      denyut(tl, k[0], 0.3);
      tampak(tl, q('[data-token]'));
      jalan(tl, q, 'a');
      denyut(tl, k[1]);
      jalan(tl, q, 'b');
      hilang(tl, q('[data-token]'));
      denyut(tl, k[2]);
      bersih(tl, q);
    },
  },
  pairing: {
    alt: 'Dua perangkat Bluetooth, master dan slave, hanya tersambung kalau password saat pairing cocok.',
    h: 164,
    g: garis('M134 62H346', 'putus') + garis('M134 62H346', 'nyala', 'data-sambung') + kotak(4, 8, 130, 108, 'HP', { c: T.ink, attr: 'data-a' }) + kotak(346, 8, 130, 108, 'HC-05', { c: '#2b59c3', attr: 'data-a' }) + teks(69, 146, 'master', 'k') + teks(411, 146, 'slave', 'k') + grup(240, 62, `<rect x="-90" y="-28" width="180" height="56" rx="28" fill="${T.hijau}" data-warna/>${teks(0, 6, 'password cocok', 'w kc', 'data-kata')}`, 'data-pw'),
    m(tl, q) {
      const c = q('[data-warna]'), pw = q('[data-pw]');
      sembunyi(tl, q('[data-sambung]'), pw);
      tulis(tl, q('[data-kata]'), 'password salah', 0).set(c, { attr: { fill: T.merah } }, 0);
      tampak(tl, pw, 0.4);
      tolak(tl, pw, '<');
      hilang(tl, pw, '+=0.6');
      tulis(tl, q('[data-kata]'), 'password cocok').set(c, { attr: { fill: T.hijau } });
      tampak(tl, pw, '+=0.2');
      tampak(tl, q('[data-sambung]'));
      denyut(tl, q('[data-a]'), '<');
    },
  },
  txrx: {
    alt: 'Kabel serial menyilang: TX Arduino ke RXD HC-05 untuk mengirim, dan TXD HC-05 ke RX Arduino untuk menerima.',
    h: 192,
    g: jalur('M140 58C230 58 250 134 340 134', 'kirim') + jalur('M340 58C250 58 230 134 140 134', 'terima') + `<rect x="4" y="4" width="136" height="184" rx="5" fill="${T.teal}"/>${teks(52, 102, 'Arduino', 'w')}${teks(128, 64, 'TX', 'w kanan')}${teks(128, 140, 'RX', 'w kanan')}<rect x="340" y="4" width="136" height="184" rx="5" fill="#2b59c3"/>${teks(430, 102, 'HC-05', 'w')}${teks(352, 64, 'TXD', 'w kiri')}${teks(352, 140, 'RXD', 'w kiri')}` + token('', 12, T.kuning),
    m(tl, q) {
      ([['kirim', 140], ['terima', 340]] as const).forEach(([j, x]) => {
        tl.set(q('[data-token]'), { x, y: 58 });
        tampak(tl, q('[data-token]'), '+=0.2');
        jalan(tl, q, j, undefined, 1);
        hilang(tl, q('[data-token]'));
      });
      bersih(tl, q);
      jeda(tl, 0.1);
    },
  },
} satisfies Record<string, Adegan>;
