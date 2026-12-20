/**
 * Model 3D komponen. Satuan: 1 = 2,54 mm, jarak antar lubang breadboard, jadi ukuran komponen mengikuti aslinya.
 * Sumbu: x ke kanan, y ke atas, z ke arah pengunjung. Arduino di depan, breadboard di belakangnya.
 */
import {
  BoxGeometry, CanvasTexture, CatmullRomCurve3, CubicBezierCurve3, Curve, CurvePath, CylinderGeometry, Group, LineCurve3, Mesh, MeshLambertMaterial,
  QuadraticBezierCurve3, SphereGeometry, SRGBColorSpace, TubeGeometry, Vector3, type BufferGeometry, type Object3D,
} from 'three';
import type { Bagian, Kabel, Rangkaian, Warna } from './rangkaian';

const V = (x: number, y: number, z: number) => new Vector3(x, y, z);
export const WARNA: Record<Warna, string> = { merah: '#d9342b', hitam: '#26252e', hijau: '#2f9a4c', kuning: '#ecb705', biru: '#2b59c3', oranye: '#ed5e02', ungu: '#7a4fa3', putih: '#f4f2ec' };
const LOGAM = '#c9cbd0';

const bahan = (color: string, lain = {}) => new MeshLambertMaterial({ color, ...lain });
function taruh(induk: Object3D, geo: BufferGeometry, mat: MeshLambertMaterial | MeshLambertMaterial[], x: number, y: number, z: number) {
  const m = new Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  induk.add(m);
  return m;
}
const kotak = (g: Object3D, w: number, h: number, d: number, warna: string, x: number, y: number, z: number) => taruh(g, new BoxGeometry(w, h, d), bahan(warna), x, y, z);
const tabung = (g: Object3D, r: number, h: number, warna: string, x: number, y: number, z: number, sisi = 28) => taruh(g, new CylinderGeometry(r, r, h, sisi), bahan(warna), x, y, z);
/** Kawat dari beberapa titik. */
const kawat = (g: Object3D, titik: Vector3[], r = 0.13, warna = LOGAM) => taruh(g, new TubeGeometry(new CatmullRomCurve3(titik, false, 'catmullrom', 0.05), titik.length * 6, r, 6), bahan(warna), 0, 0, 0);

/** Gambar 2D sebagai tekstur. w dan d dalam satuan model, s = piksel per satuan. */
function lukis(w: number, d: number, s: number, gambar: (c: CanvasRenderingContext2D) => void) {
  const k = document.createElement('canvas');
  k.width = w * s;
  k.height = d * s;
  const c = k.getContext('2d')!;
  c.scale(s, s);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  gambar(c);
  const t = new CanvasTexture(k);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return { t, c, k };
}
const tulis = (c: CanvasRenderingContext2D, isi: string, x: number, y: number, ukuran: number, warna: string, tegak = false) => {
  c.save();
  c.translate(x, y);
  if (tegak) c.rotate(-Math.PI / 2);
  c.fillStyle = warna;
  c.font = `700 ${ukuran}px "Archivo Variable", Arial, sans-serif`;
  c.fillText(isi, 0, 0);
  c.restore();
};
/** Kotak yang sisi atas (atau depan) memakai gambar. Urutan bahan BoxGeometry: +x -x +y -y +z -z. */
function papanBergambar(g: Object3D, w: number, h: number, d: number, warna: string, sisi: 'atas' | 'depan', t: CanvasTexture, x: number, y: number, z: number) {
  const polos = bahan(warna);
  const mat = Array.from({ length: 6 }, (_, i) => (i === (sisi === 'atas' ? 2 : 4) ? bahan('#ffffff', { map: t }) : polos));
  return taruh(g, new BoxGeometry(w, h, d), mat, x, y, z);
}

// ---------- Breadboard 400 lubang ----------
const BB = { kiri: -3, lebar: 33, z: -15, dalam: 21.6, atas: 3.3 };
const BARIS: Record<string, number> = { j: -5.5, i: -4.5, h: -3.5, g: -2.5, f: -1.5, e: 1.5, d: 2.5, c: 3.5, b: 4.5, a: 5.5, 't-': -9.5, 't+': -8.5, 'b-': 8.5, 'b+': 9.5 };
const kolomX = (n: number) => n - 2;

function breadboard() {
  const g = new Group();
  const { t } = lukis(BB.lebar, BB.dalam, 40, (c) => {
    c.fillStyle = '#f1efe8';
    c.fillRect(0, 0, BB.lebar, BB.dalam);
    c.fillStyle = '#dedbd1';
    c.fillRect(0, BB.dalam / 2 - 0.55, BB.lebar, 1.1);
    for (const [rel, warna, geser] of [['t-', '#2b59c3', -0.75], ['t+', '#d9342b', 0.75], ['b-', '#2b59c3', -0.75], ['b+', '#d9342b', 0.75]] as const) {
      const y = BB.dalam / 2 + BARIS[rel];
      c.fillStyle = warna;
      c.fillRect(1, y + geser - 0.05, BB.lebar - 2, 0.1);
      for (const x of [0.75, BB.lebar - 0.75]) tulis(c, rel[1] === '-' ? '−' : '+', x, y, 1, warna);
    }
    for (const [baris, dz] of Object.entries(BARIS))
      for (let n = 1; n <= 30; n++) {
        const [x, y] = [kolomX(n) - BB.kiri, BB.dalam / 2 + dz];
        c.fillStyle = '#4a4955';
        c.fillRect(x - 0.2, y - 0.2, 0.4, 0.4);
        if (baris === 'j' || baris === 'a') tulis(c, String(n), x, y + (baris === 'j' ? -0.95 : 0.95), 0.6, '#6b6980', true);
      }
    for (const b of 'abcdefghij') for (const x of [0.85, BB.lebar - 0.85]) tulis(c, b, x, BB.dalam / 2 + BARIS[b], 0.75, '#6b6980');
  });
  papanBergambar(g, BB.lebar, BB.atas, BB.dalam, '#e6e3da', 'atas', t, BB.kiri + BB.lebar / 2, BB.atas / 2, BB.z);
  return g;
}

// ---------- Arduino Uno: posisi pin mengikuti papan R3 ----------
const PCB = 1.2;
const PIN_ATAS: Record<string, number> = { SCL: 7.4, SDA: 8.4, AREF: 9.4, GND: 10.4, 13: 11.4, 12: 12.4, '~11': 13.4, '~10': 14.4, '~9': 15.4, 8: 16.4, 7: 18, '~6': 19, '~5': 20, 4: 21, '~3': 22, 2: 23, 'TX1': 24, 'RX0': 25 };
const PIN_BAWAH: Record<string, number> = { '': 11, IOREF: 12, RESET: 13, '3V3': 14, '5V': 15, GND: 16, 'GND ': 17, VIN: 18, A0: 20, A1: 21, A2: 22, A3: 23, A4: 24, A5: 25 };

function arduino() {
  const g = new Group();
  const { t } = lukis(27, 21, 40, (c) => {
    c.fillStyle = '#00757d';
    c.fillRect(0, 0, 27, 21);
    for (const [n, x] of Object.entries(PIN_ATAS)) tulis(c, n, x, 2.95, 0.72, '#fff', true);
    tulis(c, 'DIGITAL (PWM ~)', 20.5, 4.7, 0.75, '#fff');
    tulis(c, 'POWER', 14.5, 16.2, 0.75, '#fff');
    tulis(c, 'ANALOG IN', 22.5, 16.2, 0.75, '#fff');
    tulis(c, 'UNO', 17.8, 7.6, 2.3, '#fff');
    tulis(c, 'ARDUINO', 11.6, 7.8, 1.15, '#fff');
    c.fillStyle = '#fff';
    for (const [x, y] of [[5.5, 1], [6, 20], [26, 6], [26, 17]]) {
      c.beginPath();
      c.arc(x, y, 0.62, 0, 7);
      c.fill();
    }
  });
  papanBergambar(g, 27, 0.6, 21, '#00616a', 'atas', t, 13.5, PCB - 0.3, 10.5);
  // Header: kotak hitam dengan lubang di atasnya.
  for (const [x1, x2, z] of [[7.4, 16.4, 1], [18, 25, 1], [11, 18, 20], [20, 25, 20]]) {
    const w = x2 - x1 + 1;
    const h = lukis(w, 1, 32, (c) => {
      c.fillStyle = '#26252e';
      c.fillRect(0, 0, w, 1);
      c.fillStyle = '#08080b';
      for (let i = 0; i < w; i++) c.fillRect(i + 0.28, 0.28, 0.44, 0.44);
    });
    papanBergambar(g, w, 3.3, 1, '#1e1d26', 'atas', h.t, (x1 + x2) / 2, PCB + 1.65, z);
    if (z !== 20) continue;
    // Header depan menutupi sablon di belakangnya, jadi nama pin ditulis di sisi depannya.
    const nama = lukis(w, 3.3, 40, (c) => {
      c.fillStyle = '#1e1d26';
      c.fillRect(0, 0, w, 3.3);
      for (const [n, x] of Object.entries(PIN_BAWAH)) if (x >= x1 && x <= x2) tulis(c, n, x - x1 + 0.5, 1.65, 0.82, '#fff', true);
    });
    papanBergambar(g, w, 3.3, 0.04, '#1e1d26', 'depan', nama.t, (x1 + x2) / 2, PCB + 1.65, z + 0.52);
  }
  kotak(g, 6.4, 4.2, 4.7, '#c4c6cb', 0.7, PCB + 2.1, 5.2); // USB
  kotak(g, 5.4, 4.3, 3.6, '#1e1d26', 2, PCB + 2.15, 16.3); // colokan daya
  kotak(g, 14, 1.4, 2.8, '#26252e', 18.2, PCB + 1.3, 13.2); // ATmega328P
  for (let i = 0; i < 14; i++) for (const z of [11.6, 14.8]) kotak(g, 0.35, 0.9, 0.25, LOGAM, 11.7 + i, PCB + 0.5, z);
  kotak(g, 4.4, 1, 1.7, LOGAM, 7.6, PCB + 0.5, 10.6); // kristal
  for (const x of [6.4, 9.2]) tabung(g, 1.25, 2.2, LOGAM, x, PCB + 1.1, 17.6);
  kotak(g, 2.3, 0.9, 2.3, LOGAM, 3.2, PCB + 0.45, 1.6); // reset
  tabung(g, 0.65, 0.6, '#b8372c', 3.2, PCB + 1.1, 1.6);
  kotak(g, 0.8, 0.35, 0.5, '#8fe08a', 24, PCB + 0.15, 7.6); // lampu ON
  return g;
}

/** Posisi pin Arduino atau lubang breadboard di ruang 3D (bibir lubang). */
function titikPapan(t: string) {
  const l = t.match(/^([a-j]|[bt][+-])(\d+)$/);
  if (l) return V(kolomX(+l[2]), BB.atas, BB.z + BARIS[l[1]]);
  const y = PCB + 3.3;
  if (t === 'GND') return V(PIN_ATAS.GND, y, 1);
  if (t === '5V' || t.startsWith('A')) return V(PIN_BAWAH[t], y, 20);
  const n = t.slice(1);
  return V(PIN_ATAS[n] ?? PIN_ATAS[`~${n}`], y, 1);
}

// ---------- Komponen ----------
/** Yang bergerak atau menyala. Diisi pembuat komponen, dipakai panggung.ts. */
export interface Hidup {
  led?: { lensa: MeshLambertMaterial; posisi: Vector3; warna: string };
  segmen?: Record<string, MeshLambertMaterial>;
  tombol?: Mesh;
  servo?: Object3D;
  stepper?: { poros: Object3D; lampu: MeshLambertMaterial[] };
  lcd?: (baris: string[]) => void;
  buzzer?: Vector3;
  ldr?: Vector3;
  sonar?: Vector3;
  pir?: Vector3;
}
const LED = { merah: '#ff3b2f', hijau: '#36c24c', biru: '#3f86ff' };
type Pembuat = (g: Group, k: Vector3[], b: Bagian, h: Hidup) => Record<string, Vector3> | void;

const tengah = (k: Vector3[]) => k.reduce((s, p) => s.add(p), V(0, 0, 0)).divideScalar(k.length);
const kakiLurus = (g: Group, k: Vector3[], y: number) => k.forEach((p) => kawat(g, [V(p.x, p.y - 0.6, p.z), V(p.x, p.y + y, p.z)]));

/** Grup yang diputar 180 derajat di sekitar kakinya: sensor menghadap area kosong di belakang breadboard. Punggungnya diberi nama. */
function menghadapBelakang(induk: Group, m: Vector3, w: number, t: number, y: number, warna: string, nama: string) {
  const poros = new Group();
  poros.position.set(m.x, 0, m.z);
  poros.rotation.y = Math.PI;
  const g = new Group();
  g.position.set(-m.x, 0, -m.z);
  poros.add(g);
  induk.add(poros);
  const { t: gambar } = lukis(w, t, 30, (c) => {
    c.fillStyle = warna;
    c.fillRect(0, 0, w, t);
    tulis(c, nama, w / 2, t / 2 - 0.6, 1.7, '#fff');
  });
  papanBergambar(induk, w, t, 0.06, warna, 'depan', gambar, m.x, y, m.z + 0.34);
  return g;
}

const buat: Record<Bagian['jenis'], Pembuat> = {
  led(g, [a, k], b, h) {
    const m = tengah([a, k]);
    const y = m.y + 2.6;
    kawat(g, [V(a.x, a.y - 0.6, a.z), V(a.x, a.y + 1.1, a.z), V(m.x - 0.35, a.y + 1.7, a.z), V(m.x - 0.35, y, a.z)]); // kaki panjang, menekuk
    kawat(g, [V(k.x, k.y - 0.6, k.z), V(m.x + 0.35, k.y + 0.6, k.z), V(m.x + 0.35, y, k.z)]);
    const warna = LED[b.warna!];
    const lensa = bahan(warna, { transparent: true, opacity: 0.88 });
    tabung(g, 1.2, 0.4, warna, m.x, y, m.z).material = lensa;
    tabung(g, 1, 2, warna, m.x, y + 1.1, m.z).material = lensa;
    taruh(g, new SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), lensa, m.x, y + 2.1, m.z);
    h.led = { lensa, posisi: V(m.x, y + 1.6, m.z), warna };
  },
  resistor(g, [a, b], bg) {
    const y = a.y + 1.1;
    const m = tengah([a, b]);
    const arah = b.clone().sub(a).setY(0);
    const p = arah.length() / 2 - 1.35;
    const u = arah.normalize();
    for (const [t, s] of [[a, -1], [b, 1]] as const) kawat(g, [V(t.x, t.y - 0.6, t.z), V(t.x, y - 0.15, t.z), V(m.x + u.x * s * (p > 0 ? 1.3 : 1), y, m.z + u.z * s * (p > 0 ? 1.3 : 1))]);
    const badan = new Group();
    badan.position.set(m.x, y, m.z);
    badan.quaternion.setFromUnitVectors(V(0, 1, 0), u);
    tabung(badan, 0.44, 2.6, '#dcc39a', 0, 0, 0, 16);
    // Gelang warna: 220 = merah merah cokelat, 10k = cokelat hitam oranye. Gelang emas = toleransi.
    const gelang = bg.ohm === 220 ? ['#c22', '#c22', '#7a4a21', '#c9a227'] : ['#7a4a21', '#111', '#ed7a1c', '#c9a227'];
    gelang.forEach((w, i) => tabung(badan, 0.48, 0.24, w, 0, [-0.9, -0.4, 0.1, 0.9][i], 0, 16));
    g.add(badan);
  },
  buzzer(g, k, _, h) {
    const m = tengah(k);
    kakiLurus(g, k, 0.6);
    tabung(g, 2.35, 3.4, '#26252e', m.x, m.y + 2.3, m.z, 36);
    tabung(g, 0.45, 0.05, '#000', m.x, m.y + 4.03, m.z);
    const t = lukis(1, 1, 64, (c) => ((c.fillStyle = '#26252e'), c.fillRect(0, 0, 1, 1), tulis(c, '+', 0.5, 0.52, 1.1, '#fff'))).t;
    papanBergambar(g, 0.9, 0.06, 0.9, '#26252e', 'atas', t, m.x - 1.5, m.y + 4.02, m.z);
    h.buzzer = V(m.x, m.y + 4, m.z);
  },
  segmen(g, k, _, h) {
    const m = V((k[0].x + k[4].x) / 2, k[0].y, (k[0].z + k[5].z) / 2);
    kakiLurus(g, k, 0.6);
    const y = m.y + 3.2;
    kotak(g, 5, 2.8, 7.5, '#26252e', m.x, m.y + 1.8, m.z);
    h.segmen = {};
    const [x1, z1] = [1.15, 2.5];
    const letak: Record<string, [number, number, boolean]> = { a: [0, -z1, true], b: [x1, -z1 / 2, false], c: [x1, z1 / 2, false], d: [0, z1, true], e: [-x1, z1 / 2, false], f: [-x1, -z1 / 2, false], g: [0, 0, true] };
    for (const [s, [dx, dz, datar]] of Object.entries(letak)) {
      const mat = bahan('#4b4955');
      taruh(g, new BoxGeometry(datar ? 1.75 : 0.45, 0.1, datar ? 0.45 : 1.95), mat, m.x + dx - 0.2, y + 0.04, m.z + dz).castShadow = false;
      h.segmen[s] = mat;
    }
    h.segmen.dp = bahan('#4b4955');
    taruh(g, new CylinderGeometry(0.28, 0.28, 0.1, 16), h.segmen.dp, m.x + 1.85, y + 0.04, m.z + z1 + 0.1).castShadow = false;
  },
  tombol(g, k, _, h) {
    const m = tengah(k);
    for (const p of k) kawat(g, [V(p.x, p.y - 0.5, p.z), V(p.x, p.y + 0.5, p.z), V(p.x, p.y + 0.7, m.z + Math.sign(p.z - m.z) * 1.1)]);
    kotak(g, 2.5, 1.3, 2.5, '#26252e', m.x, m.y + 0.95, m.z);
    kotak(g, 2.4, 0.12, 2.4, LOGAM, m.x, m.y + 1.65, m.z);
    h.tombol = tabung(g, 0.75, 1.1, '#ed5e02', m.x, m.y + 2.15, m.z);
  },
  ldr(g, k, _, h) {
    const m = tengah(k);
    kakiLurus(g, k, 2.6);
    const t = lukis(2, 2, 64, (c) => {
      c.fillStyle = '#e9b27a';
      c.fillRect(0, 0, 2, 2);
      c.strokeStyle = '#8e2f1e';
      c.lineWidth = 0.14;
      c.beginPath();
      for (let i = 0; i < 6; i++) c.lineTo(i % 2 ? 1.55 : 0.45, 0.5 + i * 0.2), c.lineTo(i % 2 ? 0.45 : 1.55, 0.5 + i * 0.2);
      c.stroke();
    }).t;
    const s = bahan('#d8a06a');
    taruh(g, new CylinderGeometry(1.05, 1.05, 0.6, 28), [s, bahan('#fff', { map: t }), s], m.x, m.y + 2.8, m.z);
    h.ldr = V(m.x, m.y + 3.1, m.z);
  },
  suhu(g, k) {
    const m = tengah(k);
    kakiLurus(g, k, 2);
    // TO-92: sisi datar menghadap depan.
    taruh(g, new CylinderGeometry(1.25, 1.25, 2.4, 24, 1, false, Math.PI / 2, Math.PI), bahan('#26252e'), m.x, m.y + 3.1, m.z);
    const t = lukis(2.5, 2.4, 60, (c) => ((c.fillStyle = '#26252e'), c.fillRect(0, 0, 2.5, 2.4), tulis(c, 'TMP', 1.25, 0.9, 0.85, '#fff'), tulis(c, '36', 1.25, 1.7, 0.8, '#fff'))).t;
    papanBergambar(g, 2.5, 2.4, 0.1, '#26252e', 'depan', t, m.x, m.y + 3.1, m.z + 0.05);
  },
  dht(g, k) {
    const m = tengah(k);
    kakiLurus(g, k, 1.6);
    const t = lukis(6, 9.8, 40, (c) => {
      c.fillStyle = '#f7f6f2';
      c.fillRect(0, 0, 6, 9.8);
      c.fillStyle = '#b9b6ad';
      for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) c.fillRect(0.75 + i * 1.2, 1.6 + j * 0.85, 0.85, 0.5);
      tulis(c, 'DHT22', 3, 8.6, 1.05, '#26252e');
    }).t;
    papanBergambar(g, 6, 9.8, 2.6, '#eceae4', 'depan', t, m.x, m.y + 6.4, m.z);
  },
  pir(g0, k, _, h) {
    const m = tengah(k);
    kakiLurus(g0, k, 1.6);
    const y = m.y + 6.2;
    const g = menghadapBelakang(g0, m, 12.8, 9.6, y, '#1a6633', 'PIR');
    const t = lukis(12.8, 9.6, 30, (c) => {
      c.fillStyle = '#1f7a3d';
      c.fillRect(0, 0, 12.8, 9.6);
      ['OUT', 'VCC', 'GND'].forEach((n, i) => tulis(c, n, 5.4 + i, 8.9, 0.62, '#fff', true));
      tulis(c, 'PIR', 1.2, 1, 0.9, '#fff');
    }).t;
    papanBergambar(g, 12.8, 9.6, 0.6, '#1a6633', 'depan', t, m.x, y, m.z);
    kotak(g, 8.6, 7.4, 0.8, '#f4f2ec', m.x, y + 0.6, m.z + 0.6);
    const kubah = taruh(g, new SphereGeometry(3.6, 14, 9, 0, Math.PI * 2, 0, Math.PI / 2), bahan('#faf9f5', { flatShading: true }), m.x, y + 0.6, m.z + 0.9);
    kubah.rotation.x = Math.PI / 2;
    h.pir = V(m.x, y + 0.6, m.z - 4.5);
  },
  jarak(g0, k, _, h) {
    const m = tengah(k);
    kakiLurus(g0, k, 1.4);
    const y = m.y + 5.2;
    const g = menghadapBelakang(g0, m, 17.7, 7.9, y, '#234aa5', 'HC-SR04');
    const t = lukis(17.7, 7.9, 30, (c) => {
      c.fillStyle = '#2b59c3';
      c.fillRect(0, 0, 17.7, 7.9);
      tulis(c, 'HC-SR04', 8.85, 1.5, 1, '#fff');
      ['VCC', 'Trig', 'Echo', 'GND'].forEach((n, i) => tulis(c, n, 7.35 + i, 6.5, 0.72, '#fff', true));
      tulis(c, 'T', 1, 7, 1, '#fff');
      tulis(c, 'R', 16.7, 7, 1, '#fff');
    }).t;
    papanBergambar(g, 17.7, 7.9, 0.6, '#234aa5', 'depan', t, m.x, y, m.z);
    for (const s of [-1, 1]) {
      tabung(g, 3.1, 3.4, LOGAM, m.x + s * 5.1, y, m.z + 2, 36).rotation.x = Math.PI / 2;
      tabung(g, 2.6, 0.1, '#3b3a44', m.x + s * 5.1, y, m.z + 3.72, 36).rotation.x = Math.PI / 2;
    }
    h.sonar = V(m.x, y, m.z - 3.8);
  },
  lcd(g, _, __, h) {
    const w = 31.5;
    const d = 14;
    // Di depan Arduino, rebah supaya terbaca tanpa menutupi pin.
    g.position.set(13.5, 3.6, 34);
    g.rotation.x = -1.15;
    const t = lukis(w, d, 24, (c) => {
      c.fillStyle = '#2d7d46';
      c.fillRect(0, 0, w, d);
      ['GND', 'VCC', 'SDA', 'SCL'].forEach((n, i) => tulis(c, n, 2, 3 + i, 0.8, '#fff'));
    }).t;
    papanBergambar(g, w, d, 0.6, '#256a3a', 'depan', t, 0, 0, 0);
    kotak(g, 26.4, 9.6, 1.6, '#1e1d26', 1.4, 0, 0.8);
    const layar = lukis(25.2, 6.4, 24, () => {});
    papanBergambar(g, 25.2, 6.4, 0.1, '#1f4fbf', 'depan', layar.t, 1.4, 0, 1.62);
    let lama = '-';
    h.lcd = (baris) => {
      if (baris.join() === lama) return;
      lama = baris.join();
      const c = layar.c;
      c.fillStyle = '#1f4fbf';
      c.fillRect(0, 0, 25.2, 6.4);
      for (let b = 0; b < 2; b++)
        for (let i = 0; i < 16; i++) {
          c.fillStyle = 'rgb(255 255 255 / 0.07)';
          c.fillRect(0.95 + i * 1.47, 0.65 + b * 2.65, 1.28, 2.4);
          const huruf = baris[b]?.[i];
          if (!huruf) continue;
          c.fillStyle = '#fff';
          c.font = '600 2.35px "JetBrains Mono Variable", monospace';
          c.fillText(huruf, 1.6 + i * 1.47, 1.95 + b * 2.65);
        }
      layar.t.needsUpdate = true;
    };
    h.lcd(['', '']);
    const kaki: Record<string, Vector3> = {};
    ['GND', 'VCC', 'SDA', 'SCL'].forEach((n, i) => {
      kotak(g, 1.6, 0.22, 0.22, LOGAM, -w / 2 - 0.6, d / 2 - 3 - i, 0.4);
      kaki[n] = V(-w / 2 - 1.2, d / 2 - 3 - i, 0.4);
    });
    g.updateMatrixWorld(true);
    return Object.fromEntries(Object.entries(kaki).map(([n, p]) => [n, g.localToWorld(p)]));
  },
  servo(g, _, __, h) {
    const [x, z] = [17, -16];
    kotak(g, 9, 8.6, 4.8, '#2b59c3', x, 4.4, z);
    kotak(g, 12.8, 0.9, 4.8, '#2b59c3', x, 6.4, z);
    tabung(g, 2.3, 1.6, '#234aa5', x - 2, 9.4, z);
    const lengan = new Group();
    lengan.position.set(x - 2, 10.6, z);
    tabung(lengan, 1.3, 0.8, '#f4f2ec', 0, 0, 0);
    kotak(lengan, 1.5, 0.5, 7, '#f4f2ec', 0, 0.2, -3);
    tabung(lengan, 0.75, 0.5, '#ed5e02', 0, 0.22, -6.5);
    g.add(lengan);
    h.servo = lengan;
    // Kabel bawaan servo ke konektor tiga lubang.
    kotak(g, 3.2, 1.2, 3, '#26252e', x - 2, 0.9, -7);
    const kaki: Record<string, Vector3> = {};
    (['GND', 'VCC', 'SIG'] as const).forEach((n, i) => {
      const kx = x - 3 + i;
      kawat(g, [V(kx, 0.9, -8.4), V(kx, 1, -10.5), V(kx, 2.4, z + 2.3)], 0.3, ['#7a4a21', '#d9342b', '#ed5e02'][i]);
      kaki[n] = V(kx, 1, -5.6);
    });
    return kaki;
  },
  driver(g, _, __, h) {
    const [x, z] = [13.5, -10.5];
    const t = lukis(13.8, 12.6, 30, (c) => {
      c.fillStyle = '#1f7a3d';
      c.fillRect(0, 0, 13.8, 12.6);
      ['IN4', 'IN3', 'IN2', 'IN1'].forEach((n, i) => tulis(c, n, 5.4 + i, 10.4, 0.78, '#fff', true));
      tulis(c, '−', 1.9, 10.4, 1, '#fff');
      tulis(c, '+', 12, 10.4, 1, '#fff');
      tulis(c, 'ULN2003', 5, 7.9, 0.9, '#fff');
    }).t;
    papanBergambar(g, 13.8, 0.6, 12.6, '#1a6633', 'atas', t, x, 1, z);
    kotak(g, 8, 1.2, 2.4, '#26252e', x - 1.6, 1.9, z - 0.6);
    kotak(g, 5.6, 2, 1.8, '#f4f2ec', x, 2.3, z - 4.6);
    const lampu = [0, 1, 2, 3].map((i) => {
      const m = bahan('#7c2f2a');
      taruh(g, new BoxGeometry(0.7, 0.4, 1), m, x + 4.8, 1.5, z + 1.2 - i * 1.4);
      return m;
    });
    const letak: Record<string, number> = { GND: x - 5, IN4: x - 1.5, IN3: x - 0.5, IN2: x + 0.5, IN1: x + 1.5, VCC: x + 5.1 };
    const kaki: Record<string, Vector3> = {};
    for (const [n, px] of Object.entries(letak)) {
      kotak(g, 0.95, 0.9, 0.95, '#26252e', px, 1.75, z + 5.4);
      kotak(g, 0.22, 1.6, 0.22, LOGAM, px, 2.6, z + 5.4);
      kaki[n] = V(px, 3.4, z + 5.4);
    }
    // Motor 28BYJ-48, poros ke atas.
    const mz = z - 14;
    tabung(g, 5.5, 7.4, LOGAM, x, 3.9, mz, 44);
    kotak(g, 5.8, 6.4, 2.4, '#2b59c3', x, 3.9, mz + 5);
    const poros = new Group();
    poros.position.set(x, 7.6, mz - 1.6);
    tabung(poros, 1.6, 0.6, '#a9abb0', 0, 0.3, 0);
    tabung(poros, 0.9, 2.6, '#c9a227', 0, 1.6, 0);
    kotak(poros, 1.1, 0.5, 6.6, '#ed5e02', 0, 3, -2.4);
    g.add(poros);
    ['#2b59c3', '#d66aa0', '#ecb705', '#ed5e02', '#d9342b'].forEach((w, i) => kawat(g, [V(x - 1.6 + i * 0.8, 2.4, z - 5.2), V(x - 1.6 + i * 0.8, 2, z - 7), V(x - 1.2 + i * 0.6, 2.4, mz + 6)], 0.28, w));
    h.stepper = { poros, lampu };
    return kaki;
  },
};

// ---------- Kabel ----------
/** Garis patah dengan sudut dibulatkan. */
function berbelok(p: Vector3[], r: number) {
  const jalur = new CurvePath<Vector3>();
  let dari = p[0];
  for (let i = 1; i < p.length - 1; i++) {
    const [a, s, b] = [p[i - 1], p[i], p[i + 1]];
    const m1 = s.clone().add(a.clone().sub(s).setLength(Math.min(r, s.distanceTo(a) / 2)));
    const m2 = s.clone().add(b.clone().sub(s).setLength(Math.min(r, s.distanceTo(b) / 2)));
    jalur.add(new LineCurve3(dari, m1));
    jalur.add(new QuadraticBezierCurve3(m1, s, m2));
    dari = m2;
  }
  jalur.add(new LineCurve3(dari, p.at(-1)!));
  return jalur;
}

function rute(k: Kabel, a: Vector3, b: Vector3): Curve<Vector3> {
  if (!k.jalur) {
    const h = (2.2 + a.distanceTo(b) * 0.3) * (k.tinggi ?? 1);
    const s = k.geser ?? 0;
    return new CubicBezierCurve3(a, V(a.x, a.y + h, a.z), V(b.x + s, b.y + h, b.z), b);
  }
  const l = (k.lajur ?? 0) * 1.1;
  const X = k.jalur === 'kanan' ? 31.4 + l : -5 - l;
  const Z = 22.6 + l;
  // Rel ke LCD: keluar dari ujung breadboard, menyusur sisi Arduino sedikit lebih tinggi supaya lewat di atas kabel A4 dan A5.
  if (/^b[+-]/.test(k.dari)) return berbelok([a, V(a.x, a.y + 1.6, a.z), V(X, a.y + 1.6, a.z), V(X, 2, a.z + 4), V(X, 2, b.z), V(X, b.y, b.z), b], 1);
  const depan = [a, V(a.x, a.y + 1.2, a.z), V(a.x, 0.6, Z), V(X, 0.6, Z)];
  if (k.ke.startsWith('lcd')) {
    const x = -7.3 - (3 - (k.lajur ?? 0)) * 1.1; // lajur 1 paling luar, jadi A4 dan A5 tidak berpotongan
    return berbelok([a, V(a.x, a.y + 1.2, a.z), V(a.x, 0.6, Z), V(x, 0.6, Z), V(x, 0.6, b.z), V(x, b.y, b.z), b], 1);
  }
  if (/^b[+-]/.test(k.ke) && !k.depan) return berbelok([...depan, V(X, 0.6, b.z + 2), V(X, b.y + 1.6, b.z), V(b.x, b.y + 1.6, b.z), b], 1);
  return berbelok([...depan, V(X, 0.6, -2.2), V(b.x, 0.6, -2.2), V(b.x, b.y + 1.8, -4.2), V(b.x, b.y + 1.8, b.z), b], 1);
}

export interface Model {
  grup: Group;
  hidup: Hidup;
  kabel: { data: Kabel; mat: MeshLambertMaterial }[];
}

export function buatModel(r: Rangkaian): Model {
  const grup = new Group();
  grup.add(arduino());
  if (r.breadboard) grup.add(breadboard());
  const hidup: Hidup = {};
  const luar: Record<string, Vector3> = {};
  for (const b of r.bagian) {
    const g = new Group();
    g.userData.bagian = b.id;
    const kaki = Object.values(b.kaki).filter((t) => !t.startsWith(`${b.id}.`)).map(titikPapan);
    for (const [n, p] of Object.entries(buat[b.jenis](g, kaki, b, hidup) ?? {})) luar[`${b.id}.${n}`] = p;
    grup.add(g);
  }
  const kabel = r.kabel.map((data) => {
    const [a, b] = [data.dari, data.ke].map((t) => luar[t] ?? titikPapan(t));
    const jalur = rute(data, a, b);
    const mat = bahan(WARNA[data.warna]);
    const m = taruh(grup, new TubeGeometry(jalur, data.jalur ? 160 : 40, 0.27, 8), mat, 0, 0, 0);
    m.userData.kabel = data;
    // Ujung jumper: selongsong hitam kecil di tiap colokan.
    for (const t of [a, b]) tabung(grup, 0.36, 1, WARNA[data.warna], t.x, t.y + 0.3, t.z, 10).material = mat;
    return { data, mat };
  });
  return { grup, hidup, kabel };
}
