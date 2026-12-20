// Sampul kegiatan: foto dari `cover`, atau ilustrasi menurut kategorinya selama fotonya belum ada.
const perKategori: Record<string, string> = {
  Praktikum: 'penutupan',
  Pelatihan: 'kelas',
  'Kelas VBA FEB': 'kelas',
  'Open Laboratory': 'openlab',
  'Sidang & Seminar': 'sidang',
  Internal: 'pengurus',
  Lainnya: 'openlab',
};

export const sampul = (k: { cover?: string; kategori: string }) => {
  const src = k.cover ?? `/images/ilustrasi/${perKategori[k.kategori]}.webp`;
  return { src, ilustrasi: src.startsWith('/images/ilustrasi/') };
};
