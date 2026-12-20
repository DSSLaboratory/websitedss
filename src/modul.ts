// Gabungan tiga sumber modul: PDF (modul.json), versi baca (modul/*.mdx), dan daftar praktikum.
import { getCollection, type CollectionEntry } from 'astro:content';
import modulData from './data/modul.json';

const dev = import.meta.env.DEV;

/** PDF yang boleh tampil. Tanpa nama dosen penyetuju, modul hanya terlihat di `npm run dev`. */
export const arsipModul = modulData.filter((m) => dev || m.disetujui_oleh);

export const semuaBacaan = async () =>
  (await getCollection('bacaan'))
    .map((b) => {
      const asli = modulData.find((m) => m.id === b.data.pdf);
      if (!asli) throw new Error(`src/content/modul/${b.id}.mdx memakai pdf "${b.data.pdf}" yang tidak ada di src/data/modul.json`);
      return { ...b, asli };
    })
    .filter((b) => dev || b.asli.disetujui_oleh)
    .sort((a, b) => a.data.nomor - b.data.nomor);

export type Bacaan = Awaited<ReturnType<typeof semuaBacaan>>[number];

/** Sebutan bagian mengikuti PDF-nya: "Modul 1", "Bab 2", "Chapter 3". */
export const sebutan = (b: CollectionEntry<'bacaan'>) => {
  const kata = b.id.match(/(modul|bab|chapter)-\d+$/)![1];
  return `${kata[0].toUpperCase()}${kata.slice(1)} ${b.data.nomor}`;
};

/** Gambar isometrik per modul: mis. modul-iot2.webp. */
export const sampulModul = (b: CollectionEntry<'bacaan'>) => `/images/ilustrasi/modul-${b.id.split('-')[0]}${b.data.nomor}.webp`;

export const rakModul = async () => {
  const bacaan = await semuaBacaan();
  const praktikum = (await getCollection('praktikum')).sort((a, b) => a.data.urutan - b.data.urutan);
  return praktikum.map((p) => ({
    id: p.id,
    data: p.data,
    buku: arsipModul.filter((m) => m.praktikum === p.id).map((m) => ({ ...m, bab: bacaan.filter((b) => b.data.pdf === m.id) })),
  }));
};
