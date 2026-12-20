/**
 * Alat bersama ilustrasi modul. Satu adegan = gambar diam (SVG 480 x h, keadaan akhir) + gerak (timeline GSAP menuju keadaan itu).
 * Aturan: gambar diam sudah menjelaskan konsepnya tanpa gerak, dan huruf paling kecil 17 supaya terbaca di HP.
 */
import type { gsap } from 'gsap';

export type TL = gsap.core.Timeline;
export type Q = (s: string) => Element[];
export interface Adegan {
  alt: string;
  h: number;
  g: string;
  m: (tl: TL, q: Q) => void;
}

export const T = { teal: '#007a82', biru: '#3b5b7a', ungu: '#714b67', hijau: '#107c41', oranye: '#ed5e02', kuning: '#ecb705', ink: '#1c1b22', merah: '#c22f27', tua: '#b84800', mati: '#d9c4b7' };

// ---------- Gambar ----------
const esc = (s: string | number) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const teks = (x: number, y: number, s: string | number, cls = '', attr = '') => `<text x="${x}" y="${y}" class="${cls}" ${attr}>${esc(s)}</text>`;
/** Posisi di luar, gerak di dalam: GSAP memakai transform milik <g> yang dalam. */
export const grup = (x: number, y: number, isi: string, attr = '') => `<g transform="translate(${x} ${y})"><g ${attr}>${isi}</g></g>`;
interface Gaya {
  c?: string;
  cls?: string;
  attr?: string;
  r?: number;
  garis?: string;
}
export const kotak = (x: number, y: number, w: number, h: number, s: string | number = '', { c = T.teal, cls = 'w', attr = '', r = 5, garis = '' }: Gaya = {}) =>
  grup(x, y, `<rect width="${w}" height="${h}" rx="${r}" fill="${c}" ${garis && `stroke="${garis}" stroke-width="2.5"`}/>${s === '' ? '' : teks(w / 2, h / 2 + 7, s, cls)}`, attr);
export const bulat = (x: number, y: number, r: number, s: string | number = '', { c = T.oranye, cls = '', attr = '', garis = T.ink }: Gaya = {}) =>
  grup(x, y, `<circle r="${r}" fill="${c}" ${garis && `stroke="${garis}" stroke-width="3"`}/>${s === '' ? '' : teks(0, 7, s, cls)}`, attr);
export const oval = (x: number, y: number, rx: number, ry: number, s: string, { c = T.kuning, cls = '', attr = '' }: Gaya = {}) => grup(x, y, `<ellipse rx="${rx}" ry="${ry}" fill="${c}"/>${teks(0, 7, s, cls)}`, attr);
export const belah = (x: number, y: number, w: number, h: number, s: string) => grup(x, y, `<path d="M0 ${-h / 2}L${w / 2} 0L0 ${h / 2}L${-w / 2} 0Z" fill="${T.oranye}"/>${teks(0, 7, s)}`);
export const garis = (d: string, cls = 'rel', attr = '') => `<path d="${d}" class="${cls}" ${attr}/>`;
/** Jalur yang terisi oranye saat dilewati. */
export const jalur = (d: string, j: string) => garis(d) + garis(d, 'jalan', `data-j="${j}" pathLength="1000"`);
/** Panah mendatar dan tegak. */
export const panah = (x1: number, y: number, x2: number, attr = '') => garis(`M${x1} ${y}H${x2}M${x2 - 9} ${y - 9}L${x2} ${y}L${x2 - 9} ${y + 9}`, 'panah', attr);
export const turun = (x: number, y1: number, y2: number) => garis(`M${x} ${y1}V${y2}M${x - 9} ${y2 - 9}L${x} ${y2}L${x + 9} ${y2 - 9}`, 'panah');
/** Token yang berjalan di jalur; tidak tampak di gambar diam. */
export const token = (s: string | number = '', r = 16, c = T.ink) => `<g data-token opacity="0"><circle r="${r}" fill="${c}"/>${s === '' ? '' : `<text y="6" class="w" data-angka>${s}</text>`}</g>`;
/** Layar kode atau terminal. */
export const layar = (x: number, y: number, w: number, h: number, baris: string[], attr = '', jarak = 30) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${T.ink}"/>${baris.map((b, i) => `<g ${attr}>${teks(x + 14, y + 29 + i * jarak, b, 'kd kiri w')}</g>`).join('')}`;
/** Tabel kecil ala Excel. null = sel kosong. */
export const tabel = (x: number, y: number, lebar: number[], tinggi: number, isi: (string | number | null)[][], attr: (b: number, k: number) => string = () => '', kepala = T.hijau) =>
  isi
    .map((b, i) => b.map((s, k) => kotak(x + lebar.slice(0, k).reduce((a, c) => a + c, 0), y + i * tinggi, lebar[k], tinggi, s ?? '', { c: i || !kepala ? '#fff' : kepala, cls: i || !kepala ? 'kc' : 'w kc', r: 0, garis: '#b9c9bd', attr: attr(i, k) })).join(''))
    .join('');

// ---------- Gerak ----------
/** Gerakkan el menyusuri jalur [data-j=j]. */
export const jalan = (tl: TL, q: Q, j: string, at?: string | number, duration = 0.7, el: Element[] = q('[data-token]')) => {
  const p = q(`[data-j="${j}"]`)[0] as SVGPathElement;
  tl.to(el, { motionPath: { path: p, align: p, alignOrigin: [0.5, 0.5] }, duration, ease: 'power1.inOut' }, at);
  if (p.classList.contains('jalan')) tl.to(p, { strokeDashoffset: 0, duration, ease: 'power1.inOut' }, '<');
};
export const denyut = (tl: TL, el: Element | Element[], at?: string | number) => tl.fromTo(el, { scale: 1.14, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.45, ease: 'back.out(3)', immediateRender: false }, at);
/** Sembunyikan dari awal, lalu jatuhkan satu per satu. */
export const muncul = (tl: TL, el: Element[], at?: string | number, stagger = 0.25) => tl.set(el, { autoAlpha: 0, y: -16 }, 0).to(el, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'back.out(1.6)', stagger }, at);
/** Masuk dari titik asal (x, y) ke tempatnya. el harus sudah disembunyikan. */
export const masuk = (tl: TL, el: Element | Element[], asal: { x?: number; y?: number }, at?: string | number, duration = 0.4) => tl.fromTo(el, asal, { x: 0, y: 0, autoAlpha: 1, duration, ease: 'back.out(1.5)', immediateRender: false }, at);
export const sembunyi = (tl: TL, ...el: Element[][]) => tl.set(el.flat(), { autoAlpha: 0 }, 0);
export const tampak = (tl: TL, el: Element[], at?: string | number, duration = 0.25) => tl.to(el, { autoAlpha: 1, duration }, at);
export const hilang = (tl: TL, el: Element[], at?: string | number) => tl.to(el, { autoAlpha: 0, duration: 0.15 }, at);
export const tulis = (tl: TL, el: Element[], s: string | number, at?: string | number) => tl.set(el, { textContent: String(s) }, at);
export const jeda = (tl: TL, d = 0.5) => tl.to({}, { duration: d });
/** Kosongkan lagi jalur oranye setelah adegan selesai. */
export const bersih = (tl: TL, q: Q, at: string | number = '+=0.5') => tl.set(q('.jalan'), { strokeDashoffset: 1000 }, at);
/** Tolak: guncang sebentar. */
export const tolak = (tl: TL, el: Element | Element[], at?: string | number) => tl.fromTo(el, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.25)', immediateRender: false }, at);
