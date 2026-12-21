/** Latihan, kuis, dan Python yang bisa dijalankan di halaman modul. */
import { badanSoal, jawabanBenar, nilai, teks, type Soal } from './soal';
import { baca, ubah } from './progres';

interface Data {
  id: string;
  nama: string;
  latihan: Soal[];
  kuis: (Soal & { judul: string; slug: string; video?: string })[];
  lanjut?: { url: string; nama: string };
}
const wadah = document.querySelector<HTMLElement>('[data-kuis]');
const data: Data | undefined = wadah ? JSON.parse(document.getElementById('data-belajar')!.textContent!) : undefined;

/** Tombol naik dan turun di soal urut. */
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('[data-geser]');
  if (!b) return;
  const li = b.closest('li')!;
  const naik = b.dataset.geser === '-1';
  const lain = naik ? li.previousElementSibling : li.nextElementSibling;
  if (!lain) return;
  if (naik) lain.before(li);
  else lain.after(li);
  b.focus();
  b.form?.dispatchEvent(new Event('change'));
  const kabar = b.form?.querySelector('[data-kabar]');
  if (kabar) kabar.innerHTML = `<p class="soal-geser">${li.querySelector('span')!.innerHTML} sekarang di urutan ${[...li.parentElement!.children].indexOf(li) + 1}</p>`;
});

const kosong = (s: Soal) => (s.pilihan ? 'Pilih satu jawaban dulu.' : 'Isi dulu bagian yang kosong.');

// ---------- Latihan ----------
if (data)
  document.querySelectorAll<HTMLFormElement>('[data-latihan]').forEach((f) => {
    const no = Number(f.dataset.latihan);
    const s = data.latihan[no];
    const kabar = f.querySelector<HTMLElement>('[data-kabar]')!;
    const lihat = f.querySelector<HTMLButtonElement>('[data-lihat]')!;
    const tulis = (kelas: string, isi: string) => {
      kabar.className = `soal-kabar ${kelas}`;
      kabar.innerHTML = isi;
    };
    f.addEventListener('change', () => tulis('', ''));
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const n = nilai(s, f);
      if (n === 'kosong') return tulis('salah', `<p>${kosong(s)}</p>`);
      if (n === 'benar') {
        tulis('benar', `<p><strong>Benar.</strong> ${teks(s.kenapa)}</p>`);
        lihat.hidden = true;
        ubah((p) => {
          const c = (p.bab[data.id] ??= {});
          c.latihan = [...new Set([...(c.latihan ?? []), no])];
        });
        return;
      }
      tulis('salah', `<p><strong>${n === 'huruf' ? 'Hampir.' : 'Belum tepat.'}</strong> ${n === 'huruf' ? 'Perhatikan huruf besar dan kecilnya.' : teks(s.petunjuk ?? '')}</p>`);
      lihat.hidden = false;
    });
    lihat.addEventListener('click', () => {
      tulis('benar', `<div><strong>Jawabannya:</strong> ${jawabanBenar(s)}</div><p>${teks(s.kenapa)}</p>`);
      lihat.hidden = true;
      f.querySelector<HTMLButtonElement>('[type="submit"]')!.focus();
    });
  });

// ---------- Kuis ----------
if (wadah && data) {
  const kepala = document.getElementById('kuis')!;
  const jumlah = data.kuis.length;
  let hasil: boolean[] = [];

  const lampu = (kini: number) =>
    `<ol class="lampu" aria-hidden="true">${data.kuis.map((_, i) => `<li class="${i < hasil.length ? (hasil[i] ? 'benar' : 'salah') : i === kini ? 'kini' : ''}"></li>`).join('')}</ol>`;
  const keAtas = () => kepala.getBoundingClientRect().top < 0 && kepala.scrollIntoView({ block: 'start', behavior: 'instant' });

  const soal = () => {
    const i = hasil.length;
    const s = data.kuis[i];
    wadah.innerHTML = `<form class="kuis-soal" novalidate><div class="kuis-maju"><p>Soal ${i + 1} dari ${jumlah}</p>${lampu(i)}</div>${badanSoal(s, 'k', (Math.random() * 1e9) | 0)}<div class="soal-kabar" data-kabar role="status"></div><div class="soal-aksi"><button class="cta" type="submit">Jawab</button></div></form>`;
    const f = wadah.querySelector('form')!;
    const kabar = f.querySelector<HTMLElement>('[data-kabar]')!;
    const tombol = f.querySelector<HTMLButtonElement>('[type="submit"]')!;
    let sudah = false;
    f.addEventListener('change', () => !sudah && ((kabar.className = 'soal-kabar'), (kabar.innerHTML = '')));
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (sudah) {
        keAtas();
        return hasil.length === jumlah ? akhir() : soal();
      }
      const n = nilai(s, f);
      if (n === 'kosong') {
        kabar.className = 'soal-kabar salah';
        kabar.innerHTML = `<p>${kosong(s)}</p>`;
        return;
      }
      sudah = true;
      const benar = n === 'benar';
      hasil.push(benar);
      f.querySelector('.lampu')!.outerHTML = lampu(-1);
      f.querySelectorAll<HTMLInputElement>('input, [data-geser]').forEach((x) => (x.disabled = true));
      f.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((r) => {
        if (r.value === '0') r.parentElement!.classList.add('benar');
        else if (r.checked) r.parentElement!.classList.add('salah');
      });
      kabar.className = `soal-kabar ${benar ? 'benar' : 'salah'}`;
      kabar.innerHTML = `${benar ? '' : `<div><strong>Belum tepat.</strong> Jawabannya: ${jawabanBenar(s)}</div>`}<p>${benar ? '<strong>Benar.</strong> ' : ''}${teks(s.kenapa)}</p>${benar ? '' : `<p><a class="link" href="#${s.slug}">Baca lagi ${s.judul}</a></p>${s.video ? `<p><a class="link" href="${s.video}" target="_blank" rel="noopener">Tonton penjelasannya di Udemy</a></p>` : ''}`}`;
      tombol.textContent = hasil.length === jumlah ? 'Lihat hasil' : 'Soal berikutnya';
      tombol.focus({ preventScroll: true });
    });
    const legenda = f.querySelector('legend')!;
    legenda.tabIndex = -1;
    legenda.focus({ preventScroll: true });
  };

  const akhir = () => {
    const benar = hasil.filter(Boolean).length;
    ubah((p) => {
      const c = (p.bab[data.id] ??= {});
      if (c.benar === undefined || benar / jumlah >= c.benar / (c.dari ?? jumlah)) Object.assign(c, { benar, dari: jumlah });
    });
    const ulang = [...new Map(data.kuis.filter((_, i) => !hasil[i]).map((s) => [s.slug, s])).values()];
    wadah.innerHTML = `<div class="kuis-akhir">${lampu(-1)}<h3 tabindex="-1">${benar} dari ${jumlah} benar</h3>${
      ulang.length ? `<p>Bagian yang perlu dibaca lagi:</p><ul>${ulang.map((s) => `<li><a class="link" href="#${s.slug}">${s.judul}</a></li>`).join('')}</ul>` : '<p>Semua jawabannya tepat. Bab ini sudah dikuasai.</p>'
    }<div class="soal-aksi">${data.lanjut ? `<a class="cta" href="${data.lanjut.url}">Lanjut ke ${data.lanjut.nama}</a>` : '<a class="cta" href="/modul">Pilih modul lain</a>'}<button class="soal-lihat" type="button" data-ulang>Ulangi kuis</button></div></div>`;
    wadah.querySelector<HTMLElement>('h3')!.focus({ preventScroll: true });
    wadah.querySelector('[data-ulang]')!.addEventListener('click', mulai);
  };

  const mulai = () => {
    hasil = [];
    soal();
  };
  const c = baca().bab[data.id];
  if (c?.dari) wadah.querySelector('[data-skor]')!.textContent = `Skor terbaikmu ${c.benar} dari ${c.dari}.`;
  const tombol = wadah.querySelector<HTMLButtonElement>('[data-mulai]')!;
  tombol.disabled = false;
  tombol.addEventListener('click', mulai);
}

// ---------- Python ----------
const PETUNJUK: Record<string, string> = {
  SyntaxError: 'Ada penulisan yang tidak dikenali Python. Periksa tanda kurung, tanda kutip, dan titik dua.',
  IndentationError: 'Jarak di awal baris belum pas. Isi if, for, while, dan def harus menjorok 4 spasi.',
  TabError: 'Tab dan spasi tercampur. Pakai spasi saja.',
  NameError: 'Ada nama yang belum dibuat atau salah ketik. Huruf besar dan kecil dibedakan.',
  TypeError: 'Tipe datanya tidak cocok, misalnya teks ditambah angka.',
  ValueError: 'Nilainya tidak bisa diolah, misalnya int() diberi huruf.',
  IndexError: 'Indeksnya melebihi isi list. Ingat, indeks mulai dari 0.',
  KeyError: 'Kunci itu tidak ada di dictionary.',
  ZeroDivisionError: 'Ada pembagian dengan nol.',
  AttributeError: 'Objeknya tidak punya perintah itu. Periksa ejaannya.',
  ModuleNotFoundError: 'Modul itu belum tersedia di halaman ini. Coba di Visual Studio Code.',
  EOFError: 'Program masih bertanya. Tambahkan baris di kotak jawaban untuk input().',
};
const BATAS_DETIK = 10;
const BATAS_HURUF = 20000;
let mesin: Worker | undefined;
let hentikan: ((pesan: string) => void) | undefined;

const jalankan = (el: HTMLElement) => {
  const tombol = el.querySelector<HTMLButtonElement>('[data-jalan]')!;
  const keluar = el.querySelector<HTMLElement>('[data-hasil]')!;
  const kode = el.querySelector<HTMLTextAreaElement>('.coba-kode')!.value;
  const kotak = el.querySelector<HTMLElement>('[data-masukan]')!;
  const masukan = kotak.hidden ? '' : kotak.querySelector('textarea')!.value;
  let jam = 0;
  let ada = false;

  const baru = !mesin;
  mesin ??= new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' });
  tombol.textContent = 'Hentikan';
  keluar.textContent = baru ? 'Menyiapkan Python, sekitar 6 MB. Hanya sekali di awal.' : '';
  const selesai = () => {
    clearTimeout(jam);
    tombol.textContent = 'Jalankan';
    hentikan = undefined;
  };
  const tambah = (t: string, kelas = '') => {
    const s = document.createElement('span');
    s.className = kelas;
    s.textContent = t;
    keluar.append(s);
  };
  hentikan = (pesan) => {
    mesin?.terminate();
    mesin = undefined;
    selesai();
    tambah(`\n${pesan}`, 'pesan');
  };
  const gagal = () => {
    keluar.textContent = '';
    hentikan?.('Python tidak bisa disiapkan. Periksa internetnya, lalu coba lagi.');
  };
  mesin.onerror = gagal;
  mesin.onmessage = ({ data: m }) => {
    if (m.jenis === 'gagal') return gagal();
    if (m.jenis === 'mulai') {
      keluar.textContent = '';
      jam = window.setTimeout(() => hentikan?.(`Dihentikan setelah ${BATAS_DETIK} detik. Mungkin ada perulangan yang tidak pernah berhenti.`), BATAS_DETIK * 1000);
    }
    if (m.jenis === 'teks') {
      ada = true;
      tambah(m.teks);
      if (keluar.textContent!.length > BATAS_HURUF) hentikan?.('Dihentikan karena hasilnya terlalu panjang. Mungkin ada perulangan yang tidak pernah berhenti.');
    }
    if (m.jenis === 'selesai') {
      selesai();
      if (m.galat) {
        tambah(m.galat[1], 'galat');
        if (PETUNJUK[m.galat[0]]) tambah(`\n\n${PETUNJUK[m.galat[0]]}`, 'pesan');
      } else if (!ada) tambah('Program selesai tanpa mencetak apa pun.', 'pesan');
    }
  };
  mesin.postMessage({ kode, masukan: masukan.split('\n').filter((b, i, a) => b || i < a.length - 1) });
};

document.querySelectorAll<HTMLElement>('.coba').forEach((el) => {
  const kode = el.querySelector<HTMLTextAreaElement>('.coba-kode')!;
  const tombol = el.querySelector<HTMLButtonElement>('[data-jalan]')!;
  const awal = el.querySelector<HTMLButtonElement>('[data-awal]')!;
  const asli = kode.defaultValue;
  const sesuaikan = () => {
    kode.rows = kode.value.split('\n').length + 1;
    awal.hidden = kode.value === asli;
    el.querySelector<HTMLElement>('[data-masukan]')!.hidden = !/\binput\s*\(/.test(kode.value);
  };
  kode.addEventListener('input', sesuaikan);
  // Enter meneruskan indentasi, dan menambahnya setelah titik dua. Tab dibiarkan untuk berpindah tombol.
  kode.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing || e.shiftKey) return;
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      return tombol.click();
    }
    const baris = kode.value.slice(0, kode.selectionStart).split('\n').at(-1)!;
    const spasi = baris.match(/^ */)![0] + (/:\s*(#.*)?$/.test(baris) ? '    ' : '');
    if (!spasi) return;
    e.preventDefault();
    // execCommand menjaga Ctrl+Z tetap jalan; setRangeText untuk browser yang tidak mendukungnya.
    if (!document.execCommand('insertText', false, `\n${spasi}`)) {
      kode.setRangeText(`\n${spasi}`, kode.selectionStart, kode.selectionEnd, 'end');
      sesuaikan();
    }
  });
  awal.addEventListener('click', () => {
    kode.value = asli;
    sesuaikan();
    kode.focus();
  });
  tombol.disabled = false;
  tombol.addEventListener('click', () => {
    if (tombol.textContent === 'Hentikan') return hentikan?.('Dihentikan.');
    hentikan?.('Dihentikan, program lain dijalankan.');
    jalankan(el);
  });
  sesuaikan();
});

// ---------- Posisi terakhir ----------
if (data) {
  const judul = [...document.querySelectorAll<HTMLElement>('[data-artikel] :is(h2, h3)[id]')];
  let jeda = 0;
  addEventListener(
    'scroll',
    () => {
      clearTimeout(jeda);
      jeda = window.setTimeout(() => {
        const kini = judul.filter((h) => h.getBoundingClientRect().top < innerHeight / 3).at(-1);
        if (kini) ubah((p) => (p.terakhir = { id: data.id, nama: data.nama, sub: kini.textContent!.trim(), hash: kini.id }));
      }, 600);
    },
    { passive: true },
  );
}
