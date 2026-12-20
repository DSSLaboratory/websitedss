export type Lang = 'id' | 'en';

const dict = {
  id: {
    nav: { kegiatan: 'Kegiatan', praktikum: 'Praktikum', modul: 'Modul', dosen: 'Dosen', asisten: 'Aslab', riset: 'Riset', fasilitas: 'Fasilitas', tentang: 'Tentang', kontak: 'Kontak' },
    asisten: 'Asisten Lab',
    rekrutmen: 'Rekrutmen',
    lihatPraktikum: 'Lihat Praktikum',
    unduhModul: 'Arsip Modul',
    kegiatanTerbaru: 'Kegiatan terbaru',
    semuaKegiatan: 'Semua kegiatan',
    dariInstagram: 'Dari Instagram',
    ikuti: 'Ikuti',
    bidang: 'Bidang keilmuan',
    kepala: 'Kepala Laboratorium',
    dosenLab: 'Dosen Laboratorium',
    keahlian: 'Keahlian',
    tautan: 'Tautan',
    publikasi: 'Publikasi',
    topikRiset: 'Topik riset',
    belumAda: 'Belum ada data.',
    alamat: 'Alamat',
    email: 'Email',
    sosmed: 'Media sosial',
    peta: 'Buka di Google Maps',
    layanan: 'Layanan',
    ruang: 'Ruang & perangkat',
    software: 'Software',
    jam: 'Jam operasional',
    pinjam: 'Ajukan peminjaman ruang',
    visi: 'Visi',
    misi: 'Misi',
    struktur: 'Struktur lab',
    lainnya: 'Selengkapnya',
    bahasa: 'English',
  },
  en: {
    nav: { kegiatan: 'Activities', praktikum: 'Practicum', modul: 'Modules', dosen: 'Lecturers', asisten: 'Assistants', riset: 'Research', fasilitas: 'Facilities', tentang: 'About', kontak: 'Contact' },
    asisten: 'Lab Assistants',
    rekrutmen: 'Recruitment',
    lihatPraktikum: 'See Practicum',
    unduhModul: 'Module Archive',
    kegiatanTerbaru: 'Latest activities',
    semuaKegiatan: 'All activities',
    dariInstagram: 'From Instagram',
    ikuti: 'Follow',
    bidang: 'Areas of study',
    kepala: 'Head of Laboratory',
    dosenLab: 'Laboratory Lecturers',
    keahlian: 'Expertise',
    tautan: 'Links',
    publikasi: 'Publications',
    topikRiset: 'Research topics',
    belumAda: 'No data yet.',
    alamat: 'Address',
    email: 'Email',
    sosmed: 'Social media',
    peta: 'Open in Google Maps',
    layanan: 'Services',
    ruang: 'Room & equipment',
    software: 'Software',
    jam: 'Opening hours',
    pinjam: 'Request a room booking',
    visi: 'Vision',
    misi: 'Mission',
    struktur: 'Lab structure',
    lainnya: 'More',
    bahasa: 'Bahasa Indonesia',
  },
} as const;

export const t = (lang: Lang) => dict[lang];

// Halaman yang punya versi English. Halaman lain hanya bahasa Indonesia.
export const enPages = ['/', '/tentang', '/dosen', '/riset', '/praktikum', '/fasilitas', '/kontak'];

export const href = (lang: Lang, path: string) =>
  lang === 'en' && (enPages.includes(path) || path.startsWith('/dosen/')) ? `/en${path === '/' ? '' : path}` : path;

// Pilih field _en kalau ada isinya, fallback ke bahasa Indonesia.
export const pick = (lang: Lang, id: string, en?: string) => (lang === 'en' && en ? en : id);
