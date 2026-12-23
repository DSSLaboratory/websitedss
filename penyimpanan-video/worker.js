// Video hanya bisa diputar dari situs lab. Halaman video meminta izin di /izin, lalu memakai alamat
// /{izin}/{nomor}/daftar.m3u8 yang kedaluwarsa. RAHASIA dipasang lewat `wrangler secret put RAHASIA`.
const SITUS = ['https://lab-dss.vercel.app', 'http://localhost:4321'];
const LAMA = 3 * 60 * 60; // detik; cukup untuk satu video yang dijeda lama
const JENIS = { m3u8: 'application/vnd.apple.mpegurl', m4s: 'video/iso.segment', mp4: 'video/mp4' };

const kunci = (env) => crypto.subtle.importKey('raw', new TextEncoder().encode(env.RAHASIA), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
const isi = (sampai) => new TextEncoder().encode(String(sampai));
const heks = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const tolak = (status = 403) => new Response('Buka videonya lewat https://lab-dss.vercel.app/modul#video', { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

export default {
  async fetch(req, env) {
    if (req.method !== 'GET') return tolak(405);
    if (!env.RAHASIA) return tolak(500);
    const { pathname } = new URL(req.url);
    const asal = req.headers.get('Origin');
    if (asal && !SITUS.includes(asal)) return tolak();
    const cors = { 'Access-Control-Allow-Origin': asal ?? SITUS[0], Vary: 'Origin', 'X-Content-Type-Options': 'nosniff' };

    if (pathname === '/izin') {
      if (!asal) return tolak();
      const sampai = Math.floor(Date.now() / 1000) + LAMA;
      const tanda = heks(await crypto.subtle.sign('HMAC', await kunci(env), isi(sampai)));
      return new Response(`${sampai}-${tanda}`, { headers: { ...cors, 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' } });
    }

    const cocok = pathname.match(/^\/(\d{10})-([0-9a-f]{64})(\/\d+\/[a-z0-9]+\.(m3u8|m4s|mp4))$/);
    if (!cocok) return tolak();
    const [, sampai, tanda, berkas, akhiran] = cocok;
    const sah = await crypto.subtle.verify('HMAC', await kunci(env), Uint8Array.from(tanda.match(/../g), (h) => parseInt(h, 16)), isi(sampai));
    if (!sah || Number(sampai) < Date.now() / 1000) return tolak();

    const r = await env.ASSETS.fetch(new URL(berkas, req.url));
    if (!r.ok) return tolak(404);
    return new Response(r.body, { headers: { ...cors, 'Content-Type': JENIS[akhiran], 'Cache-Control': 'private, max-age=3600' } });
  },
};
