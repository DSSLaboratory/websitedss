/**
 * Bentuk bank soal dan cara menggambarnya. Soalnya ada di src/belajar/bank/<praktikum>.ts.
 * Fungsi di sini dipakai saat situs dibangun (latihan) dan di browser (kuis), jadi tampilannya selalu sama.
 *
 * Tiga jenis soal:
 *   pilihan: jawaban benar SELALU ditulis pertama. Urutannya diacak saat tampil.
 *   isi    : `kode` memuat ____ dan `isi` berisi jawaban yang diterima.
 *   urut   : langkah ditulis dalam urutan yang benar.
 * `sub` = awal judul sub bab di modul, misalnya "1.2.1". Dipakai untuk menaruh latihan dan tautan "baca lagi".
 * Teks di antara tanda `...` tampil sebagai kode.
 */
export interface Soal {
  sub: string;
  tanya: string;
  kenapa: string;
  kode?: string;
  pilihan?: string[];
  isi?: string[];
  urut?: string[];
  /** Hasil program Python yang benar. Diperiksa otomatis oleh scripts/cek_soal.ts. */
  hasil?: string;
  /** Isi untuk input() saat hasil diperiksa. */
  masukan?: string;
  /** Huruf besar kecil tidak dibedakan (VBA). */
  bebas?: boolean;
  petunjuk?: string;
  /** Nomor video di src/data/video.json yang menjelaskan soal kuis ini. Tautannya muncul kalau jawabannya belum tepat. */
  video?: number;
}
export interface Coba {
  sub: string;
  kode: string;
  masukan?: string;
}
export interface Bab {
  /** Kode Python yang bisa diubah dan dijalankan. */
  coba?: Coba[];
  /** Rangkaian di simulator Arduino: [id di src/simulasi/rangkaian.ts, nama]. */
  simulator?: { sub: string; daftar: [string, string][] }[];
  latihan: Soal[];
  kuis: Soal[];
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const teks = (s: string) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');

/** Acak yang selalu sama untuk benih yang sama, supaya hasil bangun situs tidak berubah-ubah. */
export const acak = (n: number, benih: number) => {
  const a = [...Array(n).keys()];
  let s = (benih * 2654435761 + 1013904223) >>> 0;
  for (let i = n - 1; i > 0; i--) {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 374761393) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  // Soal urut tidak boleh tampil sudah benar.
  return n > 1 && a.every((x, i) => x === i) ? [...a.slice(1), a[0]] : a;
};
export const benihDari = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

const isian = (id: string) => `<input type="text" name="${id}" data-isian aria-label="Bagian yang kosong" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" size="10">`;

/** Badan soal: pertanyaan, kode, dan tempat menjawab. Dibungkus <form> oleh pemakainya. */
export const badanSoal = (s: Soal, id: string, benih: number) => {
  const kode = s.kode ? `<pre class="soal-kode"><code>${esc(s.kode).replace('____', s.isi ? isian(id) : '____')}</code></pre>` : '';
  const jawab = s.pilihan
    ? `<div class="soal-pilihan">${acak(s.pilihan.length, benih)
        .map((i) => `<label><input type="radio" name="${id}" value="${i}"><span>${teks(s.pilihan![i])}</span></label>`)
        .join('')}</div>`
    : s.urut
      ? `<ol class="soal-urut" data-urut>${acak(s.urut.length, benih)
          .map((i) => `<li data-i="${i}"><span>${teks(s.urut![i])}</span><button type="button" data-geser="-1" aria-label="Naikkan: ${esc(s.urut![i])}"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 10L8 5L13 10" /></svg></button><button type="button" data-geser="1" aria-label="Turunkan: ${esc(s.urut![i])}"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6L8 11L13 6" /></svg></button></li>`)
          .join('')}</ol>`
      : '';
  const hasil = s.isi && s.hasil ? `<p class="soal-hasil">Hasil yang diminta: ${s.hasil.split('\n').map((b) => `<code>${esc(b)}</code>`).join(' ')}</p>` : '';
  return `<fieldset><legend>${teks(s.tanya)}</legend>${kode}${hasil}${jawab}</fieldset>`;
};

export const jawabanBenar = (s: Soal) => (s.pilihan ? teks(s.pilihan[0]) : s.isi ? `<code>${esc(s.isi[0])}</code>` : `<ol>${s.urut!.map((u) => `<li>${teks(u)}</li>`).join('')}</ol>`);

export type Nilai = 'kosong' | 'benar' | 'salah' | 'huruf';
/** Periksa jawaban di dalam wadah soal. "huruf" = salah hanya karena huruf besar kecil. */
export const nilai = (s: Soal, el: HTMLElement): Nilai => {
  if (s.pilihan) {
    const r = el.querySelector<HTMLInputElement>('input[type="radio"]:checked');
    return !r ? 'kosong' : r.value === '0' ? 'benar' : 'salah';
  }
  if (s.urut) return [...el.querySelectorAll<HTMLElement>('[data-urut] > li')].every((li, i) => Number(li.dataset.i) === i) ? 'benar' : 'salah';
  return nilaiIsian(s, el.querySelector<HTMLInputElement>('[data-isian]')!.value);
};
export const nilaiIsian = (s: Soal, tulisan: string): Nilai => {
  const rapi = (x: string) => x.replace(/\s+/g, '').replace(/[‘’']/g, '"').replace(/[“”]/g, '"');
  const v = rapi(tulisan);
  if (!v) return 'kosong';
  if (s.isi!.some((x) => rapi(x) === v)) return 'benar';
  return s.isi!.some((x) => rapi(x).toLowerCase() === v.toLowerCase()) ? (s.bebas ? 'benar' : 'huruf') : 'salah';
};

/** Latihan satu soal di akhir sub bab. */
export const latihanHTML = (s: Soal, no: number, bab: string) =>
  `<form class="latihan" data-latihan="${no}" novalidate><p class="latihan-jd">Latihan</p>${badanSoal(s, `l-${no}`, benihDari(bab) + no)}<div class="soal-aksi"><button class="cta" type="submit">Periksa</button><button class="soal-lihat" type="button" data-lihat hidden>Lihat jawaban</button></div><div class="soal-kabar" data-kabar role="status"></div></form>`;

export const cobaHTML = (c: Coba, no: number) => {
  const baris = c.kode.split('\n').length;
  return `<section class="coba" aria-label="Coba sendiri, program Python"><div class="coba-bar"><p class="coba-jd">Coba sendiri</p><button type="button" data-awal hidden>Kembalikan kode</button><button class="coba-run" type="button" data-jalan disabled>Jalankan</button></div><textarea class="coba-kode" id="coba-${no}" aria-label="Kode Python, bisa diubah" rows="${baris + 1}" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off">${esc(c.kode)}</textarea><div class="coba-masukan" data-masukan ${/\binput\s*\(/.test(c.kode) ? '' : 'hidden'}><label for="coba-m-${no}">Jawaban untuk <code>input()</code>, satu baris tiap pertanyaan</label><textarea id="coba-m-${no}" rows="${Math.max(1, (c.masukan ?? '').split('\n').length)}" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(c.masukan ?? '')}</textarea></div><pre class="coba-hasil" data-hasil role="log" aria-label="Hasil program" tabindex="0">Tekan Jalankan untuk melihat hasilnya.</pre></section>`;
};

export const videoHTML = (daftar: { url: string; judul: string; lama: string }[]) =>
  `<nav class="ke-sim" aria-label="Video sub bab ini"><p>Tonton penjelasannya</p><ul>${daftar.map((v) => `<li><a href="${v.url}">${esc(v.judul)} (${v.lama})</a></li>`).join('')}</ul></nav>`;

export const simulatorHTML = (daftar: [string, string][]) =>
  `<nav class="ke-sim" aria-label="Rangkaian di simulator"><p>Rakit dan jalankan rangkaiannya di simulator 3D</p><ul>${daftar.map(([id, nama]) => `<li><a href="/praktikum/internet-of-things/simulasi#${id}">${esc(nama)}</a></li>`).join('')}</ul></nav>`;
