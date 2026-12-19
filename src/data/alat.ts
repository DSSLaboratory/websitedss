// Satu chip per praktikum: warna dan nama alatnya. Kunci = slug file di src/content/praktikum.
// Tambah praktikum baru: buat file .md-nya, lalu tambah satu baris di sini.
export const alat: Record<string, { pendek: string; pendek_en?: string; alat: string; alat_en?: string; warna: string }> = {
  'logika-pemrograman': { pendek: 'Logika Pemrograman', pendek_en: 'Programming Logic', alat: 'Python', warna: 'var(--c-logpem)' },
  'internet-of-things': { pendek: 'Internet of Things', alat: 'Arduino', warna: 'var(--c-iot)' },
  'simulasi-komputer': { pendek: 'Simulasi Komputer', pendek_en: 'Computer Simulation', alat: 'Model sistem', alat_en: 'System model', warna: 'var(--c-sim)' },
  'proyek-teknik-industri': { pendek: 'Proyek Teknik Industri', pendek_en: 'IE Project', alat: 'Odoo', warna: 'var(--c-pti)' },
  vba: { pendek: 'VBA', alat: 'Excel', warna: 'var(--c-vba)' },
};

export const chipOf = (slug: string) => alat[slug] ?? { pendek: slug, alat: '', warna: 'var(--ink)' };
