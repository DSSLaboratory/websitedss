/**
 * Pemeriksa bank soal: node scripts/cek_soal.ts
 * Python dijalankan betulan, jadi jawaban soal kode tidak bisa salah diam-diam. Butuh perintah `python`.
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

type Soal = import('../src/belajar/soal.ts').Soal;
type Bab = import('../src/belajar/soal.ts').Bab;
const { nilaiIsian } = await import('../src/belajar/soal.ts');
const salah: string[] = [];
const python = (kode: string, masukan = '') => {
  const r = spawnSync('python', ['-I', '-X', 'utf8', '-c', kode], { input: `${masukan}\n`, encoding: 'utf8', timeout: 10000 });
  return r.status === 0 ? r.stdout.replace(/\r/g, '').trim() : `GAGAL ${r.stderr.trim().split('\n').at(-1)}`;
};
const semua: Record<string, Bab> = {};
for (const f of readdirSync('src/belajar/bank')) if (f !== 'index.ts') Object.assign(semua, (await import(`../src/belajar/bank/${f}`)).default);

let jumlah = 0;
const sim = [...readFileSync('src/simulasi/rangkaian.ts', 'utf8').matchAll(/^ {4}id: '(\w+)'/gm)].map((m) => m[1]);
for (const f of readdirSync('src/content/modul')) {
  const id = f.replace('.mdx', '');
  const b = semua[id];
  if (!b) {
    salah.push(`${id}: belum ada di bank soal`);
    continue;
  }
  const judul = [...readFileSync(`src/content/modul/${f}`, 'utf8').matchAll(/^#{2,4} (.+)$/gm)].map((m) => m[1].replace(/<[^>]+>|\\/g, '').trim());
  const cocok = (sub: string) => judul.some((j) => j === sub || j.startsWith(`${sub} `));
  const cek = (s: Soal, di: string) => {
    jumlah++;
    const no = `${id} ${di}: "${s.tanya.slice(0, 50)}"`;
    if (!cocok(s.sub)) salah.push(`${no} sub bab "${s.sub}" tidak ada`);
    if ([s.pilihan, s.isi, s.urut].filter(Boolean).length !== 1) salah.push(`${no} harus punya tepat satu dari pilihan, isi, urut`);
    if (s.pilihan && (s.pilihan.length !== 4 || new Set(s.pilihan).size !== 4)) salah.push(`${no} pilihannya harus 4 dan berbeda`);
    if (s.isi && (s.kode?.split('____').length !== 2 || nilaiIsian(s, s.isi[0]) !== 'benar')) salah.push(`${no} kode harus memuat satu ____`);
    if (s.urut && new Set(s.urut).size !== s.urut.length) salah.push(`${no} langkah ganda`);
    if (s.hasil) {
      const dapat = python(s.kode!.replace('____', s.isi?.[0] ?? '____'), s.masukan);
      if (!(s.masukan ? dapat.endsWith(s.hasil) : dapat === s.hasil)) salah.push(`${no} hasil Python "${dapat}", ditulis "${s.hasil}"`);
      if (s.pilihan && s.pilihan[0] !== s.hasil) salah.push(`${no} pilihan pertama harus sama dengan hasil`);
    }
  };
  b.latihan.forEach((s, i) => cek(s, `latihan ${i + 1}`));
  b.kuis.forEach((s, i) => cek(s, `kuis ${i + 1}`));
  b.coba?.forEach((c, i) => {
    if (!cocok(c.sub)) salah.push(`${id} coba ${i + 1}: sub bab "${c.sub}" tidak ada`);
    const h = python(c.kode, c.masukan);
    if (h.startsWith('GAGAL')) salah.push(`${id} coba ${i + 1}: ${h}`);
  });
  b.simulator?.forEach((s) => {
    if (!cocok(s.sub)) salah.push(`${id} simulator: sub bab "${s.sub}" tidak ada`);
    s.daftar.forEach(([r]) => sim.includes(r) || salah.push(`${id} simulator: rangkaian "${r}" tidak ada`));
  });
}
console.log(salah.length ? salah.join('\n') : `${jumlah} soal di ${Object.keys(semua).length} bab benar`);
process.exit(salah.length ? 1 : 0);
