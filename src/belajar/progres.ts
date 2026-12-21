/** Progres belajar. Hanya disimpan di browser pengunjung, tidak pernah dikirim ke mana pun. */
export interface CatatanBab {
  latihan?: number[];
  benar?: number;
  dari?: number;
}
export interface Progres {
  bab: Record<string, CatatanBab | undefined>;
  terakhir?: { id: string; nama: string; sub: string; hash: string };
}
const KUNCI = 'dss-belajar';

export const baca = (): Progres => {
  try {
    const p = JSON.parse(localStorage.getItem(KUNCI) ?? '');
    if (p && typeof p.bab === 'object' && p.bab) return p;
  } catch {
    // Belum ada, rusak, atau penyimpanan diblokir: mulai dari kosong.
  }
  return { bab: {} };
};
export const ubah = (f: (p: Progres) => void) => {
  const p = baca();
  f(p);
  try {
    localStorage.setItem(KUNCI, JSON.stringify(p));
  } catch {
    // Mode privat: belajar tetap jalan, hanya progresnya tidak tersimpan.
  }
};
export const hapus = () => {
  try {
    localStorage.removeItem(KUNCI);
  } catch {
    // Tidak ada yang tersimpan.
  }
};
