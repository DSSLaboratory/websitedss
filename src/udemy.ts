// Kursus video di Udemy. Daftarnya di src/data/udemy.json; selama kosong, tidak ada yang tampil di situs.
import kursus from './data/udemy.json';

export interface Kursus {
  praktikum: string; // slug praktikum, mis. "logika-pemrograman"
  judul: string;
  url: string; // pakai tautan rujukan pengajar, supaya bagian lab lebih besar
  /** Soal kuis yang dijelaskan di kursus ini: nama file modul -> awal judul sub bab. */
  bahas: Record<string, string[]>;
}
export const semuaKursus = kursus as Kursus[];
for (const k of semuaKursus) if (!/^https:\/\/(www\.)?udemy\.com\/course\//.test(k.url)) throw new Error(`src/data/udemy.json: alamat "${k.url}" bukan kursus Udemy`);

export const kursusUntuk = (bab: string, sub: string) => semuaKursus.find((k) => k.bahas[bab]?.includes(sub));
