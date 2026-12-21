/**
 * Mengambil publikasi dosen dari OpenAlex ke src/data/publikasi.json: node scripts/publikasi.ts
 * ID diambil dari field `openalex` di src/content/dosen/*.md (cari namanya di openalex.org/authors).
 * Google Scholar tidak punya API resmi, jadi tidak dipakai.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

interface Karya {
  id: string;
  doi: string | null;
  title: string | null;
  publication_year: number;
  publication_date: string;
  type: string;

  primary_location: { landing_page_url: string | null; source: { display_name: string } | null } | null;
  authorships: { author: { id: string | null; display_name: string }; institutions: { id: string }[] }[];
}
const UNDIP = 'https://openalex.org/I11855966';
const rapi = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/�/g, '-').replace(/\s+/g, ' ').trim();
const kunci = (s: string) => rapi(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

const semua = new Map<string, { id: string; tanggal: string; judul: string; penulis: string; tahun: number; venue: string; url: string; dosen: string[] }>();
for (const f of readdirSync('src/content/dosen')) {
  const id = readFileSync(`src/content/dosen/${f}`, 'utf8').match(/^openalex: \[?([A\d, ]+)\]?/m)?.[1].split(/,\s*/);
  if (!id) continue;
  const dosen = f.replace('.md', '');
  let jumlah = 0;
  for (let hal = 1, lanjut = true; lanjut; hal++) {
    const url = `https://api.openalex.org/works?filter=author.id:${id.join('|')},institutions.id:${UNDIP},type:article|book|book-chapter&per-page=100&page=${hal}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(`OpenAlex menjawab ${r.status} untuk ${dosen}. publikasi.json tidak diubah.`);
    const d = (await r.json()) as { results: Karya[]; meta: { count: number } };
    for (const w of d.results) {
      // Profil OpenAlex kadang tercampur orang lain yang namanya sama. Yang dipakai hanya karya dengan afiliasi Undip.
      if (!w.authorships.some((a) => id.some((x) => a.author.id?.endsWith(x)) && a.institutions.some((i) => i.id === UNDIP))) continue;
      const tujuan = w.doi ?? w.primary_location?.landing_page_url;
      const venue = w.primary_location?.source?.display_name;
      if (!w.title || !tujuan || !venue) continue;
      jumlah++;
      const k = kunci(w.title);
      const ada = semua.get(k);
      if (ada) {
        if (!ada.dosen.includes(dosen)) ada.dosen.push(dosen);
        continue;
      }
      semua.set(k, { id: w.id.split('/').at(-1)!, tanggal: w.publication_date, judul: rapi(w.title), penulis: w.authorships.map((a) => rapi(a.author.display_name)).join(', '), tahun: w.publication_year, venue: rapi(venue), url: tujuan, dosen: [dosen] });
    }
    lanjut = hal * 100 < d.meta.count;
  }
  console.log(dosen, jumlah);
}
if (!semua.size) throw new Error('Tidak ada publikasi yang didapat. publikasi.json tidak diubah.');
const hasil = [...semua.values()].sort((a, b) => b.tanggal.localeCompare(a.tanggal) || a.judul.localeCompare(b.judul));
writeFileSync('src/data/publikasi.json', JSON.stringify(hasil, null, 1) + '\n');
console.log(hasil.length, 'publikasi disimpan');
