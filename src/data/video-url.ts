// Penyimpanan video di Cloudflare (folder penyimpanan-video/). Untuk mencoba di komputer: `npx wrangler dev`.
export const VIDEO_URL = import.meta.env.DEV ? 'http://localhost:8787' : 'https://video-lab-dss.website-lab-dss.workers.dev';
