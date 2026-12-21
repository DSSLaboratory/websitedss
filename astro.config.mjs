// @ts-check
import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { siapkanLapisan } from './scripts/lapisan-kartu.mjs';

/** sitemap.xml & robots.txt dari daftar halaman hasil build. */
const sitemap = {
  name: 'sitemap',
  hooks: {
    'astro:build:done': async ({ pages, dir }) => {
      if (!process.env.SITE_URL) return;
      const urls = pages.filter((p) => !/^(404|piket)/.test(p.pathname)).map((p) => `<url><loc>${new URL(p.pathname, process.env.SITE_URL).href}</loc></url>`);
      await writeFile(new URL('sitemap.xml', dir), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
      await writeFile(new URL('robots.txt', dir), `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', process.env.SITE_URL).href}\n`);
    },
  },
};

/** PDF modul yang belum disetujui dosen (disetujui_oleh kosong) tidak ikut terpasang. */
const saringModul = {
  name: 'saring-modul',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const modul = JSON.parse(await readFile(new URL('./src/data/modul.json', import.meta.url), 'utf8'));
      const belum = modul.filter((m) => !m.disetujui_oleh);
      const gambar = new URL('./images/modul/', dir);
      const folder = (await readdir(gambar).catch(() => [])).filter((f) => belum.some((m) => f.startsWith(`${m.id}-`)));
      await Promise.all([...belum.map((m) => new URL(`.${m.file}`, dir)), ...folder.map((f) => new URL(`${f}/`, gambar))].map((u) => rm(u, { recursive: true, force: true })));
      if (belum.length) console.log(`Belum terbit, menunggu nama dosen penyetuju di src/data/modul.json: ${belum.map((m) => m.id).join(', ')}`);
    },
  },
};

export default defineConfig({
  // Warna kode di modul; komentar kodenya tetap terbaca (kontras > 4,5:1).
  markdown: { shikiConfig: { theme: 'dark-plus' } },
  integrations: [
    mdx(),
    sitemap,
    saringModul,
    {
      name: 'lapisan-kartu',
      hooks: {
        'astro:config:setup': siapkanLapisan,
        // PNG baru di tanpa-bg/ langsung dicetak saat server dev jalan.
        'astro:server:setup': ({ server }) => {
          server.watcher.on('all', (_, file) => /tanpa-bg.*\.png$/i.test(file) && siapkanLapisan());
        },
      },
    },
  ],
  // Domain belum diputuskan (PRD §12 #1). Isi variabel SITE_URL di hosting, mis. https://dss.ti.undip.ac.id
  // Tanpa itu situs tetap jalan, hanya tanpa canonical, sitemap, dan gambar preview link.
  site: process.env.SITE_URL || undefined,
});
