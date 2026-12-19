import type { ImageMetadata } from 'astro';

// Foto dicari dari nama file, jadi menambah foto tidak perlu menyentuh kode:
//   src/assets/anggota/{slug}.jpg           foto asli
//   src/assets/anggota/tanpa-bg/{slug}.png  foto tanpa background
// PNG itu dicetak bersama bayangannya ke lapisan/{slug}.webp oleh scripts/lapisan-kartu.mjs.
// Slug = nama tanpa gelar, mis. "Dr. Ary Arvianto, S.T., M.T." -> "ary-arvianto".
const asli = import.meta.glob<ImageMetadata>('./assets/anggota/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });
const lapisan = import.meta.glob<ImageMetadata>('./assets/anggota/lapisan/*.webp', { eager: true, import: 'default' });

const bySlug = (files: Record<string, ImageMetadata>) =>
  new Map(Object.entries(files).map(([path, img]) => [path.split('/').pop()!.replace(/\.\w+$/, '').toLowerCase(), img]));
const fotoAsli = bySlug(asli);
const fotoLapisan = bySlug(lapisan);

export const lapisLogo = (nama: 'kail' | 'cincin' | 'bola' | 'depan') => fotoLapisan.get(`logo-${nama}`)!;

export const slugNama = (nama: string) =>
  nama
    .split(',')[0]
    .replace(/\b(Prof|Dr|Ir)\.\s*/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const fotoAnggota = (nama: string) => {
  const slug = slugNama(nama);
  return { orang: fotoLapisan.get(slug), asli: fotoAsli.get(slug) };
};
