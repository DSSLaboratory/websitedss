// Seri video Python. Daftarnya di src/data/video.json, subtitle dan sampulnya di public/video/python/{no}.vtt dan .webp, videonya di Cloudflare.
// Video tanpa "detik" belum jadi: judulnya tampil dengan tulisan "Menyusul", tanpa halaman.
import { existsSync } from 'node:fs';
import daftar from './data/video.json';

export interface Video {
  no: number;
  judul: string;
  detik?: number;
  /** Satu kalimat yang harus diingat dari video ini. */
  inti?: string;
  /** Nama file modul dan awal judul sub bab yang dijelaskan video ini. */
  bab?: string;
  sub?: string;
}
export const semuaVideo = daftar as Video[];
export const videoJadi = semuaVideo.filter((v) => v.detik);
for (const v of videoJadi)
  for (const akhiran of ['vtt', 'webp']) if (!existsSync(`public/video/python/${v.no}.${akhiran}`)) throw new Error(`src/data/video.json: public/video/python/${v.no}.${akhiran} tidak ada`);

export const alamatVideo = (no: number) => `/modul/video/${no}`;
export const lama = (detik: number) => `${Math.floor(detik / 60)}:${String(detik % 60).padStart(2, '0')}`;
