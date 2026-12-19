// Mencetak blur, bayangan, dan logo kartu anggota menjadi WebP biasa.
// Tanpa ini browser menghitung efeknya sendiri di 22 kartu dan HP tersendat.
// Jalan otomatis lewat astro.config.mjs; hanya memproses file yang baru atau berubah.
import { mkdir, readdir, rm, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const dir = (p) => fileURLToPath(new URL(p, import.meta.url));
const POTONG = dir('../src/assets/anggota/tanpa-bg/');
const HASIL = dir('../src/assets/anggota/lapisan/');
const W = 720; // kanvas foto 4:5
const H = 900;
const WEBP = { quality: 84, alphaQuality: 90 };

const umur = (p) => stat(p).then((s) => s.mtimeMs, () => 0);

/** Bayangan jatuh ke kanan bawah: alpha gambar digeser, diburamkan, diwarnai tinta. */
async function denganBayangan(png, { x, y, blur, pekat }) {
  // Dua tahap: dalam satu pipeline sharp menjalankan extract sebelum extend.
  const geser = await sharp(png).extend({ left: x, top: y, background: { r: 0, g: 0, b: 0, alpha: 0 } }).extractChannel(3).png().toBuffer();
  const lembut = await sharp(geser).extract({ left: 0, top: 0, width: W, height: H }).blur(blur).linear(pekat, 0).extractChannel(0).raw().toBuffer();
  if (lembut.length !== W * H) throw new Error(`Ukuran bayangan salah: ${lembut.length}`);
  const bayangan = await sharp({ create: { width: W, height: H, channels: 3, background: '#1c1b22' } })
    .joinChannel(lembut, { raw: { width: W, height: H, channels: 1 } })
    .png()
    .toBuffer();
  return sharp(bayangan).composite([{ input: png }]).png().toBuffer();
}

// Logo DSS (lihat public/images/logo-dss.svg). Cincinnya 1,3x lebih besar dari aslinya,
// berporos di pangkal kail, supaya badan orangnya muat di dalam lingkaran.
const svg = (isi) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 2000" width="${W}" height="${H}">
  <defs>
    <clipPath id="badan"><circle cx="457" cy="650.5" r="300"/></clipPath>
    <clipPath id="potong"><circle cx="399.5" cy="559.5" r="230.3"/></clipPath>
    <clipPath id="sabit"><path d="M0 583H165A310 310 0 0 0 749 583H1000V1000H0Z"/></clipPath>
    <mask id="jarak" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1480" height="1480"><rect x="-200" y="-200" width="1480" height="1480" fill="#fff"/><circle cx="314" cy="413" r="83.8"/></mask>
    <mask id="lubang" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1480" height="1480"><rect x="-200" y="-200" width="1480" height="1480" fill="#fff"/><circle cx="458" cy="652" r="176" clip-path="url(#potong)"/></mask>
    <mask id="bukan-kuning" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1480" height="1480"><rect x="-200" y="-200" width="1480" height="1480" fill="#fff"/><circle cx="400" cy="556.5" r="230"/></mask>
  </defs>
  <g transform="translate(52 -108) scale(1.59)" fill="#ED5E02">${isi}</g></svg>`);
const besar = (isi) => `<g transform="translate(-184.5 -134.4) scale(1.3)">${isi}</g>`;
const CINCIN = `<g mask="url(#lubang)"><circle cx="457" cy="650.5" r="300" mask="url(#bukan-kuning)"/><g clip-path="url(#badan)" mask="url(#jarak)"><circle cx="400" cy="556.5" r="230" fill="#ECB705"/></g></g>`;
const LOGO = {
  kail: '<path d="M615.2 448.7A157.25 157.25 0 1 1 823 449.6" fill="none" stroke="#ED5E02" stroke-width="89.7"/><circle cx="821.4" cy="453.2" r="45.6"/>',
  cincin: besar(CINCIN),
  bola: besar('<circle cx="314" cy="413" r="65.5"/>'),
  depan: besar(`<g clip-path="url(#sabit)">${CINCIN}</g>`),
};

export async function siapkanLapisan() {
  await mkdir(HASIL, { recursive: true });
  const skrip = await umur(fileURLToPath(import.meta.url));
  const slug = (await readdir(POTONG)).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4).toLowerCase());

  for (const f of await readdir(HASIL)) {
    const nama = f.replace(/\.webp$/, '');
    if (!slug.includes(nama) && !(nama.replace('logo-', '') in LOGO)) await rm(HASIL + f);
  }
  for (const [nama, isi] of Object.entries(LOGO)) {
    const ke = `${HASIL}logo-${nama}.webp`;
    if ((await umur(ke)) > skrip) continue;
    // Yang jauh lebih buram, yang dekat lebih tajam.
    let png = await sharp(svg(isi)).blur(nama === 'depan' ? 1.9 : 4.8).png().toBuffer();
    if (nama === 'depan') png = await denganBayangan(png, { x: 5, y: 12, blur: 14.4, pekat: 0.45 });
    await sharp(png).webp(WEBP).toFile(ke);
  }
  await Promise.all(
    slug.map(async (nama) => {
      const dari = `${POTONG}${nama}.png`;
      const ke = `${HASIL}${nama}.webp`;
      if ((await umur(ke)) > Math.max(skrip, await umur(dari))) return;
      const png = await sharp(dari).resize(W, H, { fit: 'cover', position: 'top' }).ensureAlpha().png().toBuffer();
      await sharp(await denganBayangan(png, { x: 22, y: 19, blur: 21.6, pekat: 0.6 })).webp(WEBP).toFile(ke);
    }),
  );
}
