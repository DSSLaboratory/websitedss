import { existsSync } from 'node:fs';
import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

// Skema ini memvalidasi semua konten saat build.
// Field wajib kosong / salah format = build gagal, jadi situs live tidak rusak.

const dosen = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/dosen' }),
  schema: z.object({
    nama: z.string(),
    panggilan: z.string(), // bagian nama yang ditebalkan, sama seperti poster IG
    peran: z.enum(['kepala', 'dosen']),
    jabatan: z.string(),
    jabatan_en: z.string(),
    keahlian: z.array(z.string()).default([]),
    bio: z.string().default(''),
    bio_en: z.string().default(''),
    email: z.string().optional(),
    scholar: z.string().url().optional(),
    openalex: z.array(z.string().regex(/^A\d+$/)).optional(), // dipakai scripts/publikasi.ts
    sinta: z.string().url().optional(),
    scopus: z.string().url().optional(),
    urutan: z.number().default(99),
  }),
});

const praktikum = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/praktikum' }),
  schema: z.object({
    nama: z.string(),
    nama_en: z.string(),
    singkatan: z.string().optional(),
    semester: z.string().optional(),
    deskripsi: z.string(),
    deskripsi_en: z.string(),
    dosen: z.array(z.string()).default([]), // slug file dosen, mis. "wiwik-budiawan"
    tools: z.array(z.string()).default([]),
    materi: z.array(z.string()).default([]),
    urutan: z.number().default(99),
  }),
});

const kegiatan = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/kegiatan' }),
  schema: z.object({
    judul: z.string(),
    tanggal: z.coerce.date(),
    kategori: z.enum([
      'Praktikum',
      'Pelatihan',
      'Kelas VBA FEB',
      'Open Laboratory',
      'Sidang & Seminar',
      'Internal',
      'Lainnya',
    ]),
    ringkasan: z.string(),
    cover: z.string().optional(),
    galeri: z.array(z.string()).default([]),
    instagram: z.string().url().optional(),
  }),
});

const modul = defineCollection({
  loader: file('src/data/modul.json'),
  schema: z.object({
    praktikum: z.string(), // slug praktikum
    tahun: z.string(), // tahun ajaran, mis. "2025/2026"
    judul: z.string(),
    file: z
      .string()
      .regex(/^\/modul\/.+\.pdf$/, 'file harus di /modul/...pdf')
      .refine((f) => existsSync(`public${f}`), 'PDF belum ada di folder public/modul/'),
    disetujui_oleh: z.string(), // nama dosen; kosong = belum terbit, hanya tampil di npm run dev
  }),
});

// Versi baca di web, satu file per modul/bab. Dicetak dari PDF oleh scripts/modul_pdf.py.
const bacaan = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/modul' }),
  schema: z.object({
    judul: z.string(),
    praktikum: z.string(), // slug praktikum
    pdf: z.string(), // id di modul.json; tombol unduh menuju file-nya
    nomor: z.number(), // Modul ke-
    ringkasan: z.string(),
    halaman: z.number(), // halaman awal di PDF unduhan
  }),
});

const publikasi = defineCollection({
  loader: file('src/data/publikasi.json'),
  schema: z.object({
    judul: z.string(),
    penulis: z.string(),
    tahun: z.number(),
    venue: z.string(),
    url: z.string().url().optional(),
    dosen: z.array(z.string()).default([]),
  }),
});

const asisten = defineCollection({
  loader: file('src/data/asisten.json'),
  schema: z.object({
    periode: z.string(),
    aktif: z.boolean().default(false),
    divisi: z.array(
      z.object({
        nama: z.string(),
        tugas: z.string(),
        instagram: z.string().url().optional(), // post IG perkenalan divisi
        anggota: z
          .array(
            z.object({
              nama: z.string(),
              panggilan: z.string(),
              jabatan: z.string().default('Anggota'),
              angkatan: z.string().optional(),
              email: z.string().email().optional(),
              line: z.string().regex(/^[\w.-]+$/, 'isi ID LINE saja, tanpa @ atau link').optional(),
              instagram: z.string().url().optional(), // akun pribadi; kosong = kartu menuju post divisinya
            }),
          )
          .default([]),
      }),
    ),
  }),
});

const instagram = defineCollection({
  loader: file('src/data/instagram.json'),
  schema: z.object({
    url: z.string().regex(/^https:\/\/www\.instagram\.com\/(p|reel)\/[\w-]+\/$/, 'pakai link post IG, mis. https://www.instagram.com/p/XXXX/'),
    beranda: z.boolean().default(false),
  }),
});

export const collections = { dosen, praktikum, kegiatan, modul, bacaan, publikasi, asisten, instagram };
