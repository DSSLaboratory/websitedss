// Daftar orang untuk /status dan /piket. slug-nya sama dengan tabel `orang` di Supabase.
import { getCollection } from 'astro:content';
import asisten from './data/asisten.json';
import { slugNama } from './foto-anggota';

export const orangLab = async () => {
  const dosen = (await getCollection('dosen')).sort((a, b) => a.data.urutan - b.data.urutan);
  const aktif = asisten.find((a) => a.aktif);
  return [
    { judul: 'Dosen', id: 'dosen', orang: dosen.map((d) => ({ slug: slugNama(d.data.nama), nama: d.data.nama, ket: d.data.jabatan })) },
    { judul: 'Aslab', id: 'aslab', orang: (aktif?.divisi ?? []).flatMap((d) => d.anggota.map((a) => ({ slug: slugNama(a.nama), nama: a.nama, ket: d.nama }))) },
  ];
};
