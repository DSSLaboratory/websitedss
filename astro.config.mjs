// @ts-check
import { writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import { siapkanLapisan } from './scripts/lapisan-kartu.mjs';

/** sitemap.xml & robots.txt dari daftar halaman hasil build. */
const sitemap = {
  name: 'sitemap',
  hooks: {
    'astro:build:done': async ({ pages, dir }) => {
      if (!process.env.SITE_URL) return;
      const urls = pages.filter((p) => !p.pathname.startsWith('404')).map((p) => `<url><loc>${new URL(p.pathname, process.env.SITE_URL).href}</loc></url>`);
      await writeFile(new URL('sitemap.xml', dir), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
      await writeFile(new URL('robots.txt', dir), `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', process.env.SITE_URL).href}\n`);
    },
  },
};

export default defineConfig({
  integrations: [
    sitemap,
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
