// Proyek Teknik Industri, Modul 10 (ERP).
import { bersih, denyut, garis, grup, hilang, jalan, jalur, kotak, muncul, oval, T, tampak, teks, token, type Adegan } from './alat';

const rantai = (y: number, judul: string, isi: string[][], c: string, attr: string) =>
  teks(4, y, judul, 'kiri') +
  isi.map((b, i) => grup(4 + i * 121, y + 16, `<rect width="106" height="64" rx="5" fill="${c}"/>${b.map((s, k) => teks(53, (b.length === 1 ? 38 : 28) + k * 22, s, 'w kc')).join('')}`, attr) + (i < isi.length - 1 ? garis(`M${113 + i * 121} ${y + 40}L${121 + i * 121} ${y + 48}L${113 + i * 121} ${y + 56}`, 'panah') : '')).join('');

export default {
  prosesbisnis: {
    alt: 'Order-to-Cash berjalan dari pesanan, pengiriman, tagihan, sampai pembayaran diterima. Procure-to-Pay berjalan dari kebutuhan, purchase order, barang diterima, sampai membayar supplier.',
    h: 226,
    g: rantai(20, 'Order-to-Cash (O2C)', [['Pesanan'], ['Kirim', 'barang'], ['Tagihan'], ['Terima', 'bayaran']], T.teal, 'data-o') + rantai(142, 'Procure-to-Pay (P2P)', [['Kebutuhan'], ['Purchase', 'order'], ['Barang', 'diterima'], ['Bayar', 'supplier']], T.ungu, 'data-p'),
    m(tl, q) {
      muncul(tl, q('[data-o]'), 0.2, 0.4);
      muncul(tl, q('[data-p]'), '+=0.3', 0.4);
    },
  },
  dfd: {
    alt: 'Empat simbol DFD: pelanggan sebagai entitas mengirim pesanan ke proses penjualan, lalu proses menyimpannya ke penyimpanan data pesanan. Panah adalah alur data.',
    h: 290,
    g: jalur('M130 70H244', 'a') + jalur('M310 136V214', 'b') + kotak(4, 34, 126, 72, 'Pelanggan', { c: T.biru, attr: 'data-e' }) + oval(310, 70, 68, 66, 'Penjualan', { c: T.oranye, attr: 'data-p' }) + grup(190, 214, `<rect width="240" height="46" fill="#fff"/><path d="M0 0H240M0 46H240" stroke="${T.ink}" stroke-width="5"/>${teks(120, 30, 'Data pesanan')}`, 'data-s') + teks(67, 132, 'entitas', 'k') + teks(390, 76, 'proses', 'k kiri') + teks(187, 52, 'pesanan', 'kc') + teks(310, 284, 'penyimpanan data', 'k') + teks(294, 182, 'alur data', 'k kanan') + token('', 11, T.kuning),
    m(tl, q) {
      tl.set(q('[data-token]'), { x: 130, y: 70 }, 0);
      denyut(tl, q('[data-e]'), 0.3);
      tampak(tl, q('[data-token]'));
      jalan(tl, q, 'a', undefined, 0.9);
      denyut(tl, q('[data-p]'));
      jalan(tl, q, 'b');
      hilang(tl, q('[data-token]'));
      denyut(tl, q('[data-s]'));
      bersih(tl, q);
    },
  },
  ebisnis: {
    alt: 'E-commerce adalah bagian dari e-business. E-business juga mencakup kolaborasi di dalam perusahaan dan kolaborasi dengan perusahaan lain.',
    h: 264,
    g: `<rect x="4" y="4" width="472" height="256" rx="8" fill="${T.teal}"/>${teks(24, 42, 'E-Business', 'w kiri sedang')}` + ([['di dalam', 60], ['antar', 158]] as const).map(([n, y]) => grup(24, y, `<rect width="200" height="78" rx="5" fill="#fff"/>${teks(100, 34, 'Kolaborasi')}${teks(100, 58, `${n} perusahaan`, 'kc')}`, 'data-d')).join('') + grup(244, 60, `<rect width="212" height="176" rx="6" fill="${T.kuning}"/>${teks(106, 44, 'E-Commerce', 'sedang')}${teks(106, 98, 'promosi')}${teks(106, 130, 'transaksi')}`, 'data-d'),
    m(tl, q) {
      muncul(tl, q('[data-d]'), 0.3, 0.5);
    },
  },
  ecommerce: {
    alt: 'Empat jenis e-commerce menurut penjual dan pembelinya: B2B antar perusahaan, B2C perusahaan ke konsumen, C2B konsumen ke perusahaan, C2C antar konsumen.',
    h: 286,
    g: ([['B2B', 1, 1], ['B2C', 1, 0], ['C2B', 0, 1], ['C2C', 0, 0]] as const)
      .map(([n, a, b], i) => {
        const y = 4 + i * 74;
        const pihak = (x: number, p: number) => kotak(x, y, 130, 56, p ? 'Perusahaan' : 'Konsumen', { c: p ? T.biru : T.kuning, cls: p ? 'w kc' : 'kc' });
        return teks(4, y + 37, n, 'kiri sedang') + pihak(86, a) + panah2(y + 28) + pihak(346, b);
      })
      .join(''),
    m(tl, q) {
      q('[data-arah]').forEach((a, i) => tl.fromTo(a, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.45, ease: 'power2.out' }, 0.3 + i * 0.5));
    },
  },
} satisfies Record<string, Adegan>;

function panah2(y: number) {
  return garis(`M228 ${y}H330M321 ${y - 9}L330 ${y}L321 ${y + 9}`, 'panah', 'data-arah');
}
