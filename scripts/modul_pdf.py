"""Ubah PDF modul lab menjadi halaman baca (src/content/modul/*.mdx + public/images/modul/).

Teks dipindah apa adanya dari PDF, tidak diringkas. Pakai:
    python scripts/modul_pdf.py <id dokumen ...>      ubah
    python scripts/modul_pdf.py --cek <id ...>        bandingkan kata di hasil dengan di PDF
    python scripts/modul_pdf.py --unduhan             cetak salinan PDF untuk diunduh, tanpa halaman data pribadi
Butuh pymupdf dan Pillow. Dokumen baru: tambah satu entri di DOK.
Hasil yang sudah disunting tangan akan tertimpa kalau dokumennya diubah ulang.
"""
import collections
import io
import json
import re
import statistics
import sys
import unicodedata
from pathlib import Path

import pymupdf as fitz
from PIL import Image, ImageChops

AKAR = Path(__file__).resolve().parent.parent
SUMBER = AKAR / 'modul-praktikum'
ISI = AKAR / 'src/content/modul'
GBR = AKAR / 'public/images/modul'

# bagian: (akhiran id, nomor, halaman PDF awal, akhir, judul, ringkasan). Halaman dihitung dari 1.
# ambil: rentang halaman yang masuk PDF unduhan, kalau hanya sebagian PDF yang milik lab.
# pribadi: halaman yang memuat NIM, email, atau ID Line. Tidak pernah dibaca dan dibuang dari PDF unduhan.
DOK = json.loads((Path(__file__).parent / 'modul_pdf.json').read_text(encoding='utf-8'))

MARK = re.compile(r'^(\(?\d{1,2}[.)](?!\s?\d)|\(?[a-zA-Z][.)]|[ivxIVX]{1,4}[.)]|[•●▪■◦‣✓➢\uf0b7\uf0a7\uf0d8\uf0fc\uf02d\uf076]|o(?= )|[-–](?= ))\s*')
BULAT = re.compile(r'^[•●▪■◦‣✓➢\uf000-\uf0ffo\-–]')
JUDUL = re.compile(r'^(\d{1,2}(?:\.\s?\d{1,2}){1,3})\.?\s+(\S.*)$')
CAP = re.compile(r'^(Gambar|Figure|Tabel|Table)\s*\d+(?:\.\s*\d+)?\.?\s*\S', re.I)
SUMB = re.compile(r'^\(?(Sumber|Source)\s*[:.]', re.I)


def bersih(t):
    t = unicodedata.normalize('NFKC', t.replace('\u00ad', '').replace('\u200b', ''))
    return re.sub(r'[\u00a0\t ]+', ' ', t)


def esc(t):
    return re.sub(r'([\\`*_{}<>\[\]~|])', r'\\\1', t)


KODE_VB = re.compile(
    r'^(Option Explicit|(Private |Public )?(Sub|Function) \w+ ?\(|End (Sub|If|With|Function)$|Dim \w+ As |Set \w+ ?= ?|For (Each )?\w+ (=|In) |Next( \w+)?$|If .+ Then\b|Else$|Else ?[Ii]f .+ Then'
    r'|Loop( (Until|While) .*)?$|Do (Until|While) .*(=|<>|\()|With [\w.]+$|Const \w+|(Range|Rows|Cells|Selection|ActiveCell|ActiveSheet|Sheets)[.(]|[\w.]+(\([^)]*\))?(\.\w+)? ?= ?\S|[Ss]h\.\w+|\.\w+ ?= ?|Exit (Do|For)$|\'\s?\w)')


# bentuk umum Python di modul Logpem: "if kondisi 1:", "(perintah 1)", "def nama_fungsi():"
KODE_PY = re.compile(r'^((if|elif|else|for|while|def)\b.{0,40}:|\((perintah|command)( \d)?\))$')


class Baris:
    """Satu baris teks: potongan (x0, x1, teks, tebal, miring, mono) diurutkan dari kiri."""

    def __init__(s, pot, hal):
        s.pot = sorted(pot, key=lambda p: p['x0'])
        s.hal = hal
        s.x0 = min(p['x0'] for p in pot)
        s.x1 = max(p['x1'] for p in pot)
        s.y0 = min(p['y0'] for p in pot)
        s.y1 = max(p['y1'] for p in pot)
        s.size = max(pot, key=lambda p: len(p['t']))['size']
        s.teks = bersih(''.join(p['t'] for p in s.rapat())).strip()
        n = sum(len(p['t'].strip()) for p in pot) or 1
        bag = lambda k: sum(len(p['t'].strip()) for p in pot if p[k]) / n
        s.tebal, s.miring, s.mono, s.mat = bag('b') > 0.85, bag('i') > 0.85, bag('m') > 0.6, bag('mat') > 0.45
        s.campur = 0.02 < bag('m') < 0.97 and sum(len(p['t'].strip()) for p in pot if not p['m']) > 3
        # x awal teks setelah penanda daftar
        m = MARK.match(s.teks)
        s.mark = m.group(1) if m and len(s.teks) > m.end() else None
        s.xt, s.celah, kiri = s.x0, 0, None
        if s.mark:
            sisa = len(re.sub(r'\s', '', m.group(0)))
            for p in s.pot:
                k = len(re.sub(r'\s', '', p['t']))
                if sisa <= 0 and k:
                    s.xt, s.celah = p['x0'], p['x0'] - kiri['x1']
                    break
                sisa, kiri = sisa - k, p

    def rapat(s):
        out = []
        for p in s.pot:
            if out and p['x0'] - out[-1]['x1'] > 1.5 and not out[-1]['t'].endswith(' ') and not p['t'].startswith(' '):
                out.append({**p, 't': ' ' + p['t']})
            else:
                out.append(p)
        return out

    def kaya(s, buang=0):
        """[(teks, gaya)] tanpa `buang` karakter pertama."""
        r = []
        for n, p in enumerate(s.rapat()):
            t = bersih(p['t'])
            if not n:
                t = t.lstrip()
            if buang:
                k = min(buang, len(t))
                t, buang = t[k:], buang - k
            if t:
                r.append((t, 'm' if p['m'] else ('b' if p['b'] else '') + ('i' if p['i'] else '')))
        return r


def gabung(baris):
    """Gabungkan baris-baris satu paragraf menjadi Markdown/JSX sebaris."""
    r = []
    for b in baris:
        k = list(b) if isinstance(b, list) else b.kaya()
        if r and k:
            akhir = r[-1][0]
            if not akhir.endswith(' '):
                sambung = re.search(r'\w[-–/]$', akhir) or re.search(r'https?://\S*[/\-_.=]$', akhir)
                if not sambung:
                    r.append((' ', r[-1][1] if r[-1][1] == k[0][1] else ''))
        r += k
    g = []
    for t, s in r:
        if g and (g[-1][1] == s or not t.strip()):
            g[-1][0] += t
        else:
            g.append([t, s])
    out = ''
    for t, s in g:
        d, isi, e = re.match(r'^(\s*)(.*?)(\s*)$', t, re.S).groups()
        if not isi:
            out += t
            continue
        if 'm' in s:
            isi = f'<code>{esc(isi)}</code>'
        else:
            isi = esc(isi)
            if 'i' in s:
                isi = f'<em>{isi}</em>'
            if 'b' in s:
                isi = f'<strong>{isi}</strong>'
        out += d + isi + e
    out = re.sub(r' {2,}', ' ', out).strip()
    return re.sub(r'^(\d+)([.)])(?=\s)', r'\1\\\2', re.sub(r'^([#+\-=])', r'\\\1', out))


class Halaman:
    def __init__(s, page, no, cfg):
        s.p, s.no = page, no
        s.z = 595 / page.rect.width
        s.atas, s.bawah = cfg['atas'], cfg['bawah']
        z = s.z
        s.gambar = []
        for im in page.get_image_info():
            x0, y0, x1, y1 = (v * z for v in im['bbox'])
            luar = not s.atas < (y0 + y1) / 2 < s.bawah
            y0, y1 = max(y0, s.atas), min(y1, s.bawah)
            if luar or x1 - x0 > 560 or y1 - y0 < 8 or x1 - x0 < 8:
                continue
            s.gambar.append([max(0, x0), y0, min(595, x1), y1])
        s.h, s.v, s.bentuk = [], [], []
        for d in page.get_drawings():
            for it in d['items']:
                if it[0] == 'l':
                    q = (min(it[1].x, it[2].x), min(it[1].y, it[2].y), max(it[1].x, it[2].x), max(it[1].y, it[2].y))
                elif it[0] == 're':
                    q = tuple(it[1])
                elif it[0] == 'c':
                    xs, ys = [k.x for k in it[1:]], [k.y for k in it[1:]]
                    q = (min(xs), min(ys), max(xs), max(ys))
                else:
                    continue
                q = tuple(v * z for v in q)
                if q[1] < s.atas - 4 or q[3] > s.bawah + 4 or q[2] - q[0] > 560:
                    continue
                w, t = q[2] - q[0], q[3] - q[1]
                putih = d.get('fill') == (1.0, 1.0, 1.0) and not d.get('color')
                if putih:
                    continue
                if t < 1.6 and w > 6:
                    s.h.append(q)
                elif w < 1.6 and t > 3:
                    s.v.append(q)
                elif w > 1.6 or t > 1.6:
                    s.bentuk.append(q)
                    if it[0] == 're' and w > 6 and t > 6:  # kotak = empat garis
                        s.h += [(q[0], q[1], q[2], q[1]), (q[0], q[3], q[2], q[3])]
                        s.v += [(q[0], q[1], q[0], q[3]), (q[2], q[1], q[2], q[3])]
        s.baris = s._baris()

    def _baris(s):
        pot = []
        for b in s.p.get_text('dict', flags=fitz.TEXTFLAGS_TEXT & ~fitz.TEXT_PRESERVE_LIGATURES)['blocks']:
            for l in b.get('lines', []):
                if abs(l['dir'][0]) < 0.9:
                    continue
                for k in l['spans']:
                    if not k['text'].strip() and not pot:
                        continue
                    x0, y0, x1, y1 = (v * s.z for v in k['bbox'])
                    c = (k['origin'][1]) * s.z
                    if not (s.atas <= (y0 + y1) / 2 <= s.bawah) or not k['text'].strip('\u200b'):
                        continue
                    f, kecil = k['font'], k['size'] * s.z
                    depan = len(k['text']) - len(k['text'].lstrip())
                    x0 += (x1 - x0) * depan / len(k['text'])  # spasi di depan = indentasi, bukan teks
                    pot.append(dict(x0=x0, x1=x1, y0=y0, y1=y1, dasar=c, size=round(kecil, 1), t=k['text'].lstrip(), b='Bold' in f or 'Black' in f, i='Ital' in f or 'Oblique' in f,
                                    m=bool(re.search('Cour|Consol|Mono', f)), mat='Math' in f))
        pot = [p for p in pot if p['t'].strip()]
        pot.sort(key=lambda p: (p['dasar'], p['x0']))
        grup = []
        for p in pot:
            for g in grup[-4:]:
                if abs(g[0]['dasar'] - p['dasar']) < 3.2 or (p['size'] < g[0]['size'] * 0.8 and g[0]['y0'] - 1 < (p['y0'] + p['y1']) / 2 < g[0]['y1'] + 1):
                    g.append(p)
                    break
            else:
                grup.append([p])
        # pangkat/indeks yang garis dasarnya jauh: satukan dengan baris besarnya
        for g in [g for g in grup if max(p['size'] for p in g) < 9]:
            for h in grup:
                if h is not g and h[0]['size'] > 1.3 * g[0]['size'] and h[0]['y0'] - 2 < (g[0]['y0'] + g[0]['y1']) / 2 < h[0]['y1'] + 2 and min(p['x0'] for p in h) < g[0]['x0'] < max(p['x1'] for p in h) + 4:
                    h += g
                    grup.remove(g)
                    break
        return sorted((Baris(g, s.no) for g in grup), key=lambda b: (b.y0 + b.y1) / 2)

    def kotak_garis(s):
        """Kelompokkan garis yang bersentuhan: calon tabel atau diagram."""
        g = []
        for q in s.h + s.v:
            k = [q[0] - 2.5, q[1] - 2.5, q[2] + 2.5, q[3] + 2.5]
            kena = [a for a in g if not (a[2] < k[0] or a[0] > k[2] or a[3] < k[1] or a[1] > k[3])]
            for a in kena:
                g.remove(a)
                k = [min(a[0], k[0]), min(a[1], k[1]), max(a[2], k[2]), max(a[3], k[3])]
            g.append(k)
        return g

    def tabel(s):
        """Daftar (kotak, baris sel). Garis datar = batas baris; kolom dari garis tegak, atau dari celah antarteks."""
        hasil, ys = [], sorted(s.h, key=lambda q: q[1])
        grup = [k for k in s.kotak_garis() if k[2] - k[0] > 90]
        # tabel tiga garis: garis-garis datar lebar sama yang tidak bersentuhan
        grup.sort(key=lambda k: k[1])
        gab = []
        for k in grup:
            a = gab[-1] if gab else None
            if a and abs(a[0] - k[0]) < 8 and abs(a[2] - k[2]) < 8 and not any(
                    a[3] < (b.y0 + b.y1) / 2 < k[1] and (CAP.match(b.teks) or b.x0 < a[0] - 12 or b.x1 > a[2] + 12) for b in s.baris) and (k[3] - k[1] < 8 or a[3] - a[1] < 8):
                a[3] = max(a[3], k[3])
            else:
                gab.append(list(k))
        for k in gab:
            dalam = [b for b in s.baris if k[1] < (b.y0 + b.y1) / 2 < k[3] and b.x1 > k[0] and b.x0 < k[2]]
            if k[3] - k[1] < 22 or len(dalam) < 2:
                continue
            uniq = lambda v, e: [a for i, a in enumerate(v) if i == 0 or a - v[i - 1] > e]
            lebar = k[2] - k[0]
            mendatar = collections.defaultdict(float)
            for q in s.h:
                if k[0] - 3 <= q[0] and q[2] <= k[2] + 3 and k[1] - 3 <= q[1] <= k[3] + 3:
                    mendatar[round(q[1] / 3)] += q[2] - q[0]
            r = uniq(sorted(y * 3 for y, w in mendatar.items() if w > lebar * 0.25), 6)
            c = uniq(sorted(q[0] for q in s.v if k[0] - 3 <= q[0] <= k[2] + 3 and k[1] - 3 <= q[1] and q[3] <= k[3] + 3), 8)
            hasil.append((k, r, c, dalam))
        return hasil

    def potong(s, k, path, tepi=4, skala=2.6):
        if not hasattr(s, 'penuh'):  # render sehalaman: potongan dengan clip kadang kosong untuk gambar bertopeng
            s.penuh = Image.open(io.BytesIO(s.p.get_pixmap(matrix=fitz.Matrix(skala * s.z, skala * s.z)).tobytes('png'))).convert('RGB')
        im = s.penuh.crop((max(0, round((k[0] - tepi) * skala)), max(0, round((k[1] - tepi) * skala)), min(s.penuh.width, round((k[2] + tepi) * skala)), min(s.penuh.height, round((k[3] + tepi) * skala))))
        beda = ImageChops.difference(im, Image.new('RGB', im.size, 'white')).convert('L').point(lambda v: 255 if v > 14 else 0).getbbox()
        if beda:
            im = im.crop((max(0, beda[0] - 8), max(0, beda[1] - 8), min(im.width, beda[2] + 8), min(im.height, beda[3] + 8)))
        path.parent.mkdir(parents=True, exist_ok=True)
        im.save(path, quality=80, method=6)
        return im.width, im.height, round(im.width / skala)


class Penyusun:
    def __init__(s, idb, cfg):
        s.id, s.cfg, s.n = idb, cfg, 0
        s.item = []  # ('p'|'h'|'raw', ...)

    # ---------- gambar ----------
    def simpan(s, hal, k, jenis='g'):
        s.n += 1
        nama = f'{jenis}{s.n:03d}.webp'
        w, h, lebar = hal.potong(k, GBR / s.id / nama, tepi=2 if jenis == 'r' else 4)
        return f'/images/modul/{s.id}/{nama}', w, h, lebar

    def sel(s, hal, kotak, baris):
        """Isi satu sel tabel menjadi JSX."""
        x0, y0, x1, y1 = kotak
        gb = [g for g in hal.gambar if x0 < (g[0] + g[2]) / 2 < x1 and y0 < (g[1] + g[3]) / 2 < y1]
        if gb:
            k = [min(g[0] for g in gb), min(g[1] for g in gb), max(g[2] for g in gb), max(g[3] for g in gb)]
            src, w, h, lebar = s.simpan(hal, k, 't')
            teks = ' '.join(b.teks for b in baris)
            return (esc(teks) + ' ' if teks else '') + f'<img src="{src}" alt="" width={{{w}}} height={{{h}}} style={{{{width: {min(lebar, 220)}}}}} />'
        par, kini = [], []
        for b in baris:
            if b.mark and kini:
                par.append(kini)
                kini = []
            kini.append(b)
        if kini:
            par.append(kini)
        return '<br />'.join(gabung(p) for p in par)

    def tabel(s, hal, t):
        k, r, c, dalam = t
        if len(c) < 3:  # satu kotak dengan nomor baris di kirinya = kode
            nomor = [b for b in hal.baris if k[1] - 2 < (b.y0 + b.y1) / 2 < k[3] + 2 and b.x0 < k[0] and re.match(r'^\d+(\s|$)', b.teks)]
            if len(nomor) >= 3 and len(nomor) > 0.6 * len(dalam):
                t[3].extend(b for b in nomor if b not in dalam)
                kode = []
                for b in sorted(t[3], key=lambda b: b.y0):
                    pot = [dict(q) for q in b.pot]
                    m = re.match(r'^\d+\s*', pot[0]['t']) if pot[0]['x0'] < k[0] else None
                    if m:
                        pot[0]['t'] = pot[0]['t'][m.end():]
                        pot[0]['x0'] = k[0] + 5
                    pot = [q for q in pot if q['t'].strip()]
                    kode.append((k[0] + 5, b.y0, Baris(pot, hal.no) if pot else None))
                return ('kode', kode)
        if len(c) < 3:  # tanpa garis tegak: batas kolom = celah kosong yang menembus semua baris
            isi = [p for b in dalam for p in b.pot]
            tutup = []
            for b in dalam:
                for q, n in zip(b.pot, b.pot[1:] + [None]):
                    tanda = n and re.fullmatch(r'\(?([a-z]|\d{1,2})[.)]\s*|[•\uf0b7]\s*', q['t'])
                    tutup.append((q['x0'], n['x0'] + 1 if tanda else q['x1']))
            tutup.sort()
            c, ujung = [k[0]], tutup[0][1]
            for a, b in tutup:
                if a - ujung > 5:
                    c.append((a + ujung) / 2)
                ujung = max(ujung, b)
            c.append(k[2])
        if len(r) < 2:
            r = [k[1], k[3]]
        # sel: potongan teks jatuh ke kolom menurut titik tengahnya
        grid = []
        for y0, y1 in zip(r, r[1:]):
            bar = [b for b in dalam if y0 - 1 < (b.y0 + b.y1) / 2 <= y1 + 1]
            if not bar and not any(y0 < (g[1] + g[3]) / 2 < y1 for g in hal.gambar):
                continue
            kolom = []
            for x0, x1 in zip(c, c[1:]):
                kolom.append([Baris(p, hal.no) for b in bar if (p := [q for q in b.pot if x0 <= (q['x0'] + q['x1']) / 2 < x1 or (q['x0'] >= x0 and q['x0'] < x1 and q['x1'] > c[-1])])])
            grid.append((y0, y1, kolom))
        if not grid:
            return None
        # tabel kode: kolom pertama nomor baris
        if len(c) == 3 and all(re.fullmatch(r'[\d\s]*', b.teks) for g in grid for b in g[2][0]) and sum(len(g[2][0]) for g in grid) >= 3 and not any(len(g[2][0]) == 1 and len(grid) > 3 for g in grid):
            return ('kode', [(b.x0, b.y0, b) for g in grid for b in g[2][1]], [b.y0 for g in grid for b in g[2][0]])
        if len(c) == 2:
            if len(grid) == 1:
                return ('kotak', grid[0][2][0])
        # tanpa garis tegak dan tanpa garis antarbaris: pecah baris menurut jarak
        if len(t[2]) < 3:
            baru = []
            for y0, y1, kol in grid:
                if len(baru) == 0 and len(grid) > 1:
                    baru.append((y0, y1, kol))
                    continue
                awal = sorted(b.y0 for b in kol[0]) or [y0]
                if len(awal) > 1 and len(kol) > 1 and all(len(b.teks) < 26 for b in kol[0]):
                    tengah = sorted((b.y0 + b.y1) / 2 for b in kol[0])
                    isi = sorted((b.y0 + b.y1) / 2 for b in kol[-1])
                    i, potong = 0, [y0]
                    for c0 in tengah:
                        n = min(range(1, len(isi) - i + 1), key=lambda n: abs(sum(isi[i:i + n]) / n - c0), default=0)
                        if not n or abs(sum(isi[i:i + n]) / n - c0) > 5:
                            break
                        i += n
                        potong.append((isi[i - 1] + isi[i]) / 2 if i < len(isi) else y1)
                    if i == len(isi) and len(potong) == len(tengah) + 1:
                        for a, b in zip(potong, potong[1:]):
                            baru.append((a, b, [[q for q in kk if a <= (q.y0 + q.y1) / 2 < b] for kk in kol]))
                        continue
                    batas = [y0] + [(a + b) / 2 for a, b in zip(awal, awal[1:])] + [y1]
                    # batas baris yang tepat: celah terdekat di kolom terakhir
                    for a, b in zip(batas, batas[1:]):
                        baru.append((a, b, [[q for q in kk if a <= (q.y0 + q.y1) / 2 < b] for kk in kol]))
                else:
                    baru.append((y0, y1, kol))
            grid = baru
        sel = [[s.sel(hal, (c[i], y0, c[i + 1], y1), kk) for i, kk in enumerate(kol)] for y0, y1, kol in grid]
        # buang kolom kosong
        hidup = [i for i in range(len(sel[0])) if any(b[i] for b in sel)]
        sel = [[b[i] for i in hidup] for b in sel]
        kepala = all(b.tebal for kk in grid[0][2] for b in kk) and len(sel) > 1
        return ('tabel', sel, kepala)

    # ---------- alur ----------
    def halaman(s, hal):
        baris = hal.baris
        blok = []  # (y, jenis, data)
        dipakai = set()
        capg = [b for b in baris if CAP.match(b.teks) and re.match('gambar|figure', b.teks, re.I) and len(b.teks) < 160 and (b.x0 > 120 or b.tebal)]
        tab = hal.tabel()

        # Gambar: gabungkan gambar berdekatan, lalu diagram vektor di atas keterangan "Gambar".
        kel = []
        for g in sorted(hal.gambar, key=lambda g: g[1]):
            if any(t[0][0] - 3 < (g[0] + g[2]) / 2 < t[0][2] + 3 and t[0][1] < (g[1] + g[3]) / 2 < t[0][3] for t in tab if not s.diagram(hal, t, capg)):
                continue
            for a in kel:
                teks_di = [b for b in baris if min(a[3], g[3]) - 2 < (b.y0 + b.y1) / 2 < max(a[1], g[1]) + 2 and not (b.y1 < a[1] or b.y0 > g[3])]
                antara = [b for b in baris if (CAP.match(b.teks) or SUMB.match(b.teks)) and (a[1] + a[3]) / 2 < b.y0 < (g[1] + g[3]) / 2]
                if g[1] < a[3] + 14 and not antara and not (teks_di and g[1] > a[3]):
                    a[:] = [min(a[0], g[0]), min(a[1], g[1]), max(a[2], g[2]), max(a[3], g[3])]
                    break
            else:
                kel.append(list(g))
        for c in capg:
            atas = max([b.y1 for b in baris if b.y1 <= c.y0 + 1 and (CAP.match(b.teks) or SUMB.match(b.teks))] + [k[3] for k in kel if k[3] < c.y0 - 60] + [hal.atas])
            if any(k[3] > c.y0 - 60 and k[1] < c.y0 and k[3] < c.y1 + 6 for k in kel):
                pass
            vek = [q for q in hal.h + hal.v + hal.bentuk if q[1] >= atas - 2 and q[3] <= c.y0 + 2]
            if len(vek) < 6:
                continue
            # hanya bentuk yang tersambung ke bawah sampai dekat keterangan
            vek.sort(key=lambda q: -q[3])
            k = list(vek[0])
            if k[3] < c.y0 - 60:
                continue
            for q in vek[1:]:
                if q[3] > k[1] - 70:
                    k = [min(k[0], q[0]), min(k[1], q[1]), max(k[2], q[2]), max(k[3], q[3])]
            kena = [a for a in kel if not (a[3] < k[1] - 5 or a[1] > k[3] + 5)]
            for a in kena:
                kel.remove(a)
                k = [min(k[0], a[0]), min(k[1], a[1]), max(k[2], a[2]), max(k[3], a[3])]
            kel.append(k)
        # teks di dalam gambar ikut gambarnya; label di samping ikut melebarkan
        for k in kel:
            for b in baris:
                t = (b.y0 + b.y1) / 2
                if k[1] + 1 < t < k[3] - 1 and not (CAP.match(b.teks) and b.tebal):
                    if b.x1 > k[0] - 40 and b.x0 < k[2] + 40 and (b.x1 - b.x0 < 330 or (b.x0 > k[0] - 4 and b.x1 < k[2] + 4)):
                        k[0], k[2] = min(k[0], b.x0), max(k[2], b.x1)
                        dipakai.add(id(b))
            for c in baris:
                if (c in capg or SUMB.match(c.teks)) and k[1] - 2 < (c.y0 + c.y1) / 2 < k[3] + 8:
                    if c.y0 > (k[1] + k[3]) / 2:
                        k[3] = min(k[3], c.y0 - 5)
                    else:
                        k[1] = max(k[1], c.y1 + 2)
            blok.append((k[1], 'gambar', k))
        for t in tab:
            if s.diagram(hal, t, capg) or any(not (k[3] < t[0][1] + 2 or k[1] > t[0][3] - 2 or k[2] < t[0][0] or k[0] > t[0][2]) for k in kel):
                continue
            if s.cfg.get('vba') and len(t[2]) < 3 and any(KODE_VB.match(b.teks) for b in t[3]) and not any(CAP.match(b.teks) and 0 <= t[0][1] - b.y1 < 30 for b in baris):
                continue
            h = s.tabel(hal, t)
            if h and h[0] == 'kotak':
                continue
            if h:
                dipakai |= {id(b) for b in t[3]}
                blok.append((t[0][1], h[0], h[1:]))
        # rumus: baris yang mayoritas fon matematika
        mat = [b for b in baris if id(b) not in dipakai and b.mat]
        rum = []
        for b in mat:
            if rum and b.y0 < rum[-1][3] + (10 if b.x0 > 180 else 5):
                a = rum[-1]
                a[:] = [min(a[0], b.x0), min(a[1], b.y0), max(a[2], b.x1), max(a[3], b.y1)]
            else:
                rum.append([b.x0, b.y0, b.x1, b.y1])
        for k in rum:
            teks = []
            for b in baris:
                if id(b) not in dipakai and k[1] - 1 < (b.y0 + b.y1) / 2 < k[3] + 1 and (b.mat or b.x1 - b.x0 < 400):
                    k[0], k[2] = min(k[0], b.x0), max(k[2], b.x1)
                    dipakai.add(id(b))
                    teks.append(b.teks)
            blok.append((k[1], 'rumus', (k, ' '.join(teks))))
        for b in baris:
            if id(b) not in dipakai:
                blok.append(((b.y0 + b.y1) / 2, 'teks', b))
        for y, jenis, d in sorted(blok, key=lambda v: v[0]):
            s.item.append((jenis, d, hal))

    def diagram(s, hal, t, capg):
        """Kelompok garis di atas keterangan 'Gambar' adalah diagram, bukan tabel."""
        k = t[0]
        for c in capg:
            if 0 <= c.y0 - k[3] < 40:
                return not any(CAP.match(b.teks) and re.match('tab', b.teks, re.I) and 0 <= k[1] - b.y1 < 30 for b in hal.baris)
        return False

    # ---------- keluaran ----------
    def susun(s):
        out, tumpuk = [], []  # tumpuk: daftar terbuka [(x penanda, x teks, jenis)]
        par = None  # {'b': [baris], 'x': x lanjutan, 'kanan': batas}
        kanan = s.cfg['kanan']

        def ind():
            return ''

        def tutup(n=0):
            while len(tumpuk) > n:
                j = tumpuk.pop()[2]
                out.append('</li>')
                out.append('</ul>' if j == 'ul' else '</ol>')

        def lepas():
            nonlocal par
            if par and par['b']:
                t = gabung(par['b'])
                if t:
                    polos = re.sub(r'<(em|strong|code)>.*?</\1>', '', re.sub(r'<strong><em>.*?</em></strong>', '', t)).strip()
                    if par.get('sub') and not tumpuk:
                        out.append(('h', 4, re.sub(r'</?strong>', '', t)))
                    else:
                        out.append(t if polos else f'<p>{t}</p>')
            par = None

        kode = []

        def lepas_kode():
            if not kode:
                return
            bahasa = s.cfg.get('bahasa', '')
            x = min(v[0] for v in kode if v[1].strip()) if any(v[1].strip() for v in kode) else 0
            lurus = str.maketrans('“”„‟‘’', '""""\'\'')
            brs = [(' ' * max(0, round((a - x) / v)) + t.translate(lurus)).rstrip() for a, t, v in kode]
            while brs and not brs[0]:
                brs.pop(0)
            while brs and not brs[-1]:
                brs.pop()
            out.append('```' + bahasa + '\n' + '\n'.join(brs) + '\n```')
            kode.clear()

        blok_vba = fmt = False
        pustaka = None
        i, it = 0, s.item
        while i < len(it):
            jenis, d, hal = it[i]
            i += 1
            if jenis == 'teks':
                b = d
                t = b.teks
                if not t:
                    continue
                # --- kode VBA sebagai teks biasa
                if s.cfg.get('vba'):
                    mulai = re.match(r'^(Private |Public )?(Sub|Function) \w+\s*\(', t)
                    if mulai:
                        lepas()
                        lepas_kode()
                        blok_vba = True
                    if blok_vba:
                        kode.append((b.x0, t, 5.6))
                        if re.match(r'^End (Sub|Function)\b', t):
                            blok_vba = False
                            lepas_kode()
                        continue
                    if KODE_VB.match(t) and not b.campur and not (b.tebal and not b.mono) and not b.mark and not (par and par['penuh'] and b.y0 - par['y'] < 22 and par['hal'] == b.hal and not kode) and not t.endswith('.'):
                        lepas()
                        kode.append((b.x0, t, 5.6))
                        continue
                if s.cfg.get('bahasa') == 'python' and (KODE_PY.match(t) or kode and re.match(r'^(print ?\(.*\)|perintah)$', t)):
                    lepas()
                    kode.append((b.x0, t, 5.6))
                    continue
                if b.mono and not b.campur and not b.mark and s.cfg.get('mono'):
                    lepas()
                    kode.append((b.x0, t, 6))
                    continue
                if kode:
                    lepas_kode()
                # --- judul besar halaman muka
                if b.size >= s.cfg.get('besar', 13.5) or t.upper() in s.cfg.get('buang', []) or re.fullmatch(r'(MODUL|MODULE|CHAPTER|BAB)\s+[\dIVX]+', t.upper()):
                    lepas()
                    continue
                # --- keterangan tabel/gambar
                if CAP.match(t) and (b.tebal or b.size <= 10.6 or (out and isinstance(out[-1], tuple) and out[-1][0] == 'gambar' and len(t) < 90)) and len(t) < 170 and not re.search(r'\b(merupakan|menunjukkan|shows)\b', t):
                    lepas()
                    brs = [b]
                    while i < len(it) and it[i][0] == 'teks' and it[i][1].size == b.size and it[i][1].tebal and not CAP.match(it[i][1].teks) and not JUDUL.match(it[i][1].teks) and it[i][1].y0 - brs[-1].y1 < 8 and abs((it[i][1].x0 + it[i][1].x1) / 2 - (b.x0 + b.x1) / 2) < 25 and b.hal == it[i][1].hal:
                        brs.append(it[i][1])
                        i += 1
                    out.append(('cap', 'tab' if re.match('tab', t, re.I) else 'gam', gabung([[(x, g.replace('b', '')) for x, g in q.kaya()] for q in brs])))
                    continue
                if SUMB.match(t) and (t.startswith('(') or b.size <= 10.6 or abs((b.x0 + b.x1) / 2 - 305) < 45):
                    lepas()
                    sb = [b]
                    while i < len(it) and it[i][0] == 'teks' and it[i][1].size <= 10.6 and it[i][1].size == b.size and not CAP.match(it[i][1].teks) and it[i][1].hal == b.hal and it[i][1].y0 - sb[-1].y1 < 6:
                        sb.append(it[i][1])
                        i += 1
                    out.append(('sumber', gabung([[(x, '') for x, g in q.kaya()] for q in sb])))
                    continue
                # --- subjudul
                m = JUDUL.match(t)
                tingkat = None
                if pustaka and not b.tebal:  # daftar pustaka: baris menjorok = lanjutan entri
                    kiri = min(q[1].x0 for q in it if q[0] == 'teks' and q[1].hal >= pustaka and len(q[1].teks) > 30 and q[1].hal <= pustaka + 2)
                    if par and b.x0 > kiri + 12:
                        par['b'].append(b)
                    else:
                        lepas()
                        par = {'b': [b], 'x': b.x0, 'penuh': True, 'awal': False, 'y': b.y1, 'hal': b.hal, 'kanan': b.x1}
                    continue
                if fmt and not (re.match(r'^(DAFTAR PUSTAKA)$', t) and i < len(it) and it[i][0] == 'teks' and not it[i][1].tebal):
                    lepas()
                    tutup()
                    out.append(gabung([b]))
                    continue
                if m and b.tebal and len(t) < 150 and b.x0 < 130:
                    tingkat = min(4, len(re.findall(r'\d+', m.group(1))) + s.cfg.get('geser', 0))
                elif s.cfg.get('geser') and b.tebal and b.x0 < 125 and len(t) < 60 and re.match(r'^\d\.\s', t):
                    tingkat = 2
                elif b.tebal and b.x0 < 128 and len(t) > 3 and (m2 := re.match(r'^([A-H]|[IVX]{1,5})\.\s+(\S.*)$', t)) and len(t) < 110:
                    tingkat = s.cfg.get('huruf', 3)
                elif b.tebal and len(t) > 4 and t.upper() == t and re.search(r'[A-Z]{4}', t) and not b.mark:
                    tingkat = 2
                if tingkat:
                    lepas()
                    tutup()
                    jd = [b]
                    while i < len(it) and it[i][0] == 'teks' and it[i][1].tebal and (not it[i][1].mark or it[i][1].mark in '-–') and not JUDUL.match(it[i][1].teks) and it[i][1].hal == b.hal and 0 < it[i][1].y0 - jd[-1].y0 < 24 and not CAP.match(it[i][1].teks) and ((it[i][1].x0 >= b.xt - 3 and jd[-1].x1 > kanan - 90) or (t.upper() == t and it[i][1].teks.upper() == it[i][1].teks)):
                        jd.append(it[i][1])
                        i += 1
                    teks = gabung([[(x, g.replace('b', '')) for x, g in q.kaya()] for q in jd])
                    if re.sub(r'<[^>]+>', '', teks).upper() == re.sub(r'<[^>]+>', '', teks):  # HURUF BESAR semua: jadikan huruf kalimat
                        teks = re.sub(r'(?<=>)[^<]+(?=<)|^[^<]+|[^>]+$', lambda m: m.group(0).lower(), teks)
                        for nama in ('Logika Pemrograman', 'Proyek Teknik Industri', 'Universitas Diponegoro', 'Programming Logic'):
                            teks = re.sub(nama, nama, teks, flags=re.I)
                        teks = re.sub(r'^((?:<[^>]+>)*(?:[\d.\\]+\s+)?(?:<[^>]+>)*)([^\W\d])', lambda m: m.group(1) + m.group(2).upper(), teks).rstrip(':')
                    if re.match(r'^(DAFTAR PUSTAKA|REFERENCES)$', t.strip().upper()):
                        pustaka, fmt = b.hal, False
                    elif re.match(r'^(FORMAT LAPORAN)', t):
                        fmt = True
                    else:
                        pustaka = None
                    out.append(('h', tingkat, re.sub(r'^(\d+(?:\.\s?\d+)+)\\?\.?\s+', lambda m: m.group(1).replace('. ', '.') + ' ', teks)))
                    continue
                # --- butir daftar
                if b.mark and not (par and par['b'] and par['penuh'] and abs(b.x0 - par['x']) < 3 and not re.match(r'^[•●\uf000-\uf0ff]', b.mark) and b.celah < 6 and not s.lanjut(tumpuk, b)):
                    lepas()
                    while tumpuk and b.x0 < tumpuk[-1][0] - 5:
                        j = tumpuk.pop()[2]
                        out.append('</li>')
                        out.append('</ul>' if j == 'ul' else '</ol>')
                    bulat = bool(BULAT.match(b.mark)) and not re.match(r'^o[.)]', b.mark)
                    n = None
                    if bulat:
                        tipe = 'ul'
                    else:
                        isi = b.mark.strip('().')
                        if isi.isdigit():
                            tipe, n = 'ol1', int(isi)
                        elif len(isi) > 1 or (isi in 'iIvV' and not (tumpuk and tumpuk[-1][3] and tumpuk[-1][2][2:] in 'aA' and ord(isi) - ord('a' if isi.islower() else 'A') == tumpuk[-1][3])):
                            tipe, n = ('oli' if isi.islower() else 'olI'), {'i': 1, 'ii': 2, 'iii': 3, 'iv': 4, 'v': 5, 'vi': 6, 'vii': 7, 'viii': 8, 'ix': 9, 'x': 10}.get(isi.lower(), 1)
                        else:
                            tipe, n = ('ola' if isi.islower() else 'olA'), ord(isi.lower()) - 96
                    sama = tumpuk and abs(b.x0 - tumpuk[-1][0]) <= 5 and tumpuk[-1][2] == tipe and (n is None or n == tumpuk[-1][3] + 1)
                    if sama:
                        out.append('</li>')
                        tumpuk[-1][3] = n
                        tumpuk[-1][1] = b.xt
                    else:
                        # penanda lain di x yang sama: daftar baru setingkat
                        if tumpuk and abs(b.x0 - tumpuk[-1][0]) <= 5:
                            j = tumpuk.pop()[2]
                            out.append('</li>')
                            out.append('</ul>' if j == 'ul' else '</ol>')
                        a = '' if tipe in ('ul', 'ol1') else f' type="{tipe[2]}"'
                        a += f' start={{{n}}}' if n and n > 1 else ''
                        out.append('<ul>' if tipe == 'ul' else f'<ol{a}>')
                        tumpuk.append([b.x0, b.xt, tipe, n])
                    out.append('<li>')
                    teks = b.kaya(MARK.match(b.teks).end())
                    par = {'b': [teks], 'x': b.xt, 'penuh': b.x1 > kanan - 22, 'y': b.y1, 'hal': b.hal, 'awal': False, 'kanan': b.x1}
                    continue
                # --- paragraf
                lanjut = False
                tebal1 = b.tebal and b.x1 < kanan - 60 and not re.search(r'[.,;:]$', t) and len(t) < 90 and b.x0 < 130
                if tebal1 and par and par['b'] and re.search(r'[.:]$', par['b'][-1].teks if isinstance(par['b'][-1], Baris) else ''):
                    par['penuh'] = False
                if par and par['penuh']:
                    dekat = b.hal != par['hal'] or b.y0 - par['y'] < 22
                    if par['awal']:  # baris pertama menjorok: lanjutannya boleh lebih ke kiri
                        lanjut = dekat and b.x0 <= par['x'] + 3
                    else:
                        lanjut = dekat and abs(b.x0 - par['x']) < 9
                elif par and par['b'] and abs(b.x0 - par['x']) < 4 and b.hal == par['hal'] and b.y0 - par['y'] < 22:
                    lalu = gabung(par['b'])
                    lanjut = not re.search(r'[.:;,]$', lalu) and (t[0].islower() or lalu.count('(') > lalu.count(')')) and par['kanan'] > kanan - 110
                if not lanjut and par and par['b'] and t[0].islower() and b.hal == par['hal'] and 0 < b.y0 - par['y'] + 18 < 40 and not b.tebal and re.search(r'[a-z](</\w+>)*$', gabung(par['b'])) and not s.cfg.get('bahasa') == 'python':
                    lanjut = True
                if lanjut:
                    par['b'].append(b)
                    if par['awal']:
                        par['x'], par['awal'] = b.x0, False
                        # lanjutan di kiri teks butir = paragraf di luar daftar
                else:
                    lepas()
                    # cari x sebenarnya paragraf ini dari baris sesudahnya
                    x = b.x0
                    if b.x1 > kanan - 22 and i < len(it) and it[i][0] == 'teks' and not it[i][1].mark and it[i][1].x0 < b.x0 - 12 and it[i][1].y0 - b.y1 < 22:
                        x = it[i][1].x0
                    tengah = abs((b.x0 + b.x1) / 2 - 305) < 12 and b.x0 > 150 and b.x1 < kanan - 40
                    if not tengah:
                        while tumpuk and x < tumpuk[-1][1] - 9:
                            j = tumpuk.pop()[2]
                            out.append('</li>')
                            out.append('</ul>' if j == 'ul' else '</ol>')
                        if len(tumpuk) == 1 and b.x1 < kanan - 22 and x - tumpuk[-1][1] > 5 and x < 152 and tumpuk[0][0] < 130 and not b.tebal:
                            tutup()
                    par = {'b': [b], 'x': x, 'penuh': b.x1 > kanan - 22, 'awal': x == b.x0, 'sub': tebal1 and not tumpuk}
                par['y'], par['hal'], par['penuh'], par['kanan'] = b.y1, b.hal, b.x1 > kanan - 22, b.x1
                continue
            # --- bukan teks
            if jenis == 'kode':
                lepas()
                for x, y, b in d[0]:
                    kode.append((b.x0, b.teks, 5.4) if b else (x, '', 5.4))
                # tabel kode yang bersambung ke halaman berikutnya tetap satu blok
                if not (i < len(it) and it[i][0] == 'kode' and it[i][2].no == hal.no + 1):
                    lepas_kode()
                continue
            lepas()
            lepas_kode()
            if jenis == 'gambar':
                src, w, h, lebar = s.simpan(hal, d)
                out.append(('gambar', src, w, h, lebar))
            elif jenis == 'rumus':
                src, w, h, lebar = s.simpan(hal, d[0], 'r')
                out.append(('rumus', src, w, h, lebar, d[1]))
            elif jenis == 'kotak':
                for b in d[0]:
                    out.append(gabung([b]))
            elif jenis == 'tabel':
                out.append(('tabel', d[0], d[1], hal.no))
        lepas()
        lepas_kode()
        tutup()
        return s.tulis(out)

    def lanjut(s, tumpuk, b):
        """Penanda ini meneruskan urutan daftar yang terbuka (mis. "3." setelah "2.")."""
        m = b.mark.strip('().')
        for x, _, t, n in tumpuk:
            if n and ((m.isdigit() and t == 'ol1' and int(m) == n + 1) or (len(m) == 1 and m.isalpha() and t[:2] == 'ol' and t != 'ol1' and ord(m.lower()) - 96 == n + 1)):
                return True
        return m in ('1', 'a', 'A') and b.mark[0] != '(' and not re.match(r'\s*,', b.teks[len(b.mark):])

    def tulis(s, out):
        """Rangkai: keterangan & sumber ke gambar/tabelnya, tabel bersambung disatukan."""
        r, i = [], 0
        while i < len(out):
            o = out[i]
            if isinstance(o, str):
                r.append(o)
            elif o[0] == 'h':
                r.append('#' * o[1] + ' ' + o[2])
            elif o[0] == 'gambar':
                cap = sumber = ''
                gb = [o]
                j = i + 1
                while j < len(out) and not isinstance(out[j], str) and out[j][0] == 'gambar':
                    gb.append(out[j])
                    j += 1
                if j < len(out) and not isinstance(out[j], str) and out[j][0] == 'cap' and out[j][1] == 'gam':
                    cap, j = out[j][2], j + 1
                    if j < len(out) and not isinstance(out[j], str) and out[j][0] == 'sumber':
                        sumber, j = out[j][1], j + 1
                elif j < len(out) and not isinstance(out[j], str) and out[j][0] == 'sumber':
                    sumber, j = out[j][1], j + 1
                for n, g in enumerate(gb):
                    akhir = n == len(gb) - 1
                    isi = (cap if akhir else '') + (f' <small>{sumber}</small>' if akhir and sumber else '')
                    alt = re.sub(r'<[^>]+>|\\', '', cap).replace('"', "'")
                    r.append(f'<Gambar src="{g[1]}" w={{{g[2]}}} h={{{g[3]}}} lebar={{{g[4]}}}' + (f' alt="{alt}"' if alt else '') + (f'>{isi}</Gambar>' if isi.strip() else ' />'))
                i = j
                continue
            elif o[0] == 'rumus':
                r.append(f'<Gambar rumus src="{o[1]}" w={{{o[2]}}} h={{{o[3]}}} lebar={{{o[4]}}} alt="{o[5].replace(chr(34), chr(39))}" />')
            elif o[0] == 'cap':
                if o[1] == 'tab':
                    j = i + 1
                    if j < len(out) and not isinstance(out[j], str) and out[j][0] == 'tabel':
                        bar, kep, hal, j = out[j][1], out[j][2], out[j][3], j + 1
                        # sambungan di halaman berikut, dengan atau tanpa keterangan ulang
                        while j < len(out):
                            q = out[j]
                            if not isinstance(q, str) and q[0] == 'cap' and q[1] == 'tab' and j + 1 < len(out) and not isinstance(out[j + 1], str) and out[j + 1][0] == 'tabel' and (re.search(r'lanjut|cont', q[2], re.I) or q[2] == o[2]) and len(out[j + 1][1][0]) == len(bar[0]):
                                q, j = out[j + 1], j + 1
                            elif isinstance(q, str) or q[0] != 'tabel' or q[3] != hal + 1 or len(q[1][0]) != len(bar[0]):
                                break
                            bar, hal, j = bar + [x for x in q[1] if not (kep and x == bar[0])], q[3], j + 1
                        r.append(s.html(bar, kep, o[2]))
                        i = j
                        continue
                    r.append(f'<p class="kep">{o[2]}</p>')
                else:
                    r.append(f'<p class="kep">{o[2]}</p>')
            elif o[0] == 'sumber':
                r.append(f'<p class="kep">{o[1]}</p>')
            elif o[0] == 'tabel':
                r.append(s.html(o[1], o[2], ''))
            i += 1
        return '\n\n'.join(r)

    def html(s, bar, kepala, cap):
        r = ['<div class="tabel">', '<table>']
        if cap:
            r.append(f'<caption>{cap}</caption>')
        if kepala:
            r.append('<thead><tr>' + ''.join(f'<th>{re.sub("</?strong>", "", c)}</th>' for c in bar[0]) + '</tr></thead>')
            bar = bar[1:]
        r.append('<tbody>')
        r += ['<tr>' + ''.join(f'<td>{c}</td>' for c in b) + '</tr>' for b in bar]
        return '\n'.join(r + ['</tbody>', '</table>', '</div>'])


def ubah(kunci):
    cfg = DOK[kunci]
    d = fitz.open(SUMBER / cfg['file'])
    for akhir, nomor, a, z, judul, ringkas in cfg['bagian']:
        idb = f"{cfg['id']}-{akhir}"
        p = Penyusun(idb, cfg)
        for no in range(a, z + 1):
            if no in cfg.get('pribadi', []) or no in cfg.get('lewati', []):
                continue
            p.halaman(Halaman(d[no - 1], no, cfg))
        isi = p.susun()
        for lama, ganti in cfg.get('ganti', {}).get(akhir, []):
            if lama not in isi:
                raise SystemExit(f'{idb}: teks untuk "ganti" tidak ditemukan: {lama[:60]}')
            isi = isi.replace(lama, ganti, 1)
        for judul_sub, jsx in cfg.get('sisip', {}).get(akhir, []):
            lanjut = r'\n\n(?:(?!</?(?:ol|ul|li|div|p|img|Gambar)\b|#|```)[^\n]+\n\n)?'
            if judul_sub.startswith('~'):  # "~PIR Sensor": baris yang isinya persis itu, untuk sub bab di dalam daftar
                baris = next((b for b in isi.split('\n') if re.sub(r'<[^>]+>', '', b).strip() == judul_sub[1:]), None)
                m = baris and re.search(rf'^{re.escape(baris)}' + lanjut, isi, re.M)
            else:
                m = re.search(rf'^#+ [^\n]*{re.escape(judul_sub)}[^\n]*' + lanjut, isi, re.M)
            if not m:
                raise SystemExit(f'{idb}: judul "{judul_sub}" untuk ilustrasi tidak ditemukan')
            isi = isi[:m.end()] + jsx + '\n\n' + isi[m.end():]
        q = lambda t: json.dumps(t, ensure_ascii=False)
        fm = f"---\njudul: {q(judul)}\npraktikum: {cfg['praktikum']}\npdf: {cfg['id']}\nnomor: {nomor}\nringkasan: {q(ringkas)}\nhalaman: {a - cfg.get('ambil', [1])[0] + 1}\n---\n\n"
        ISI.mkdir(parents=True, exist_ok=True)
        (ISI / f'{idb}.mdx').write_text(fm + isi + '\n', encoding='utf-8', newline='\n')
        sisa = [f.name for f in (GBR / idb).glob('*.webp') if f.name not in isi]
        if sisa:
            print(f'{idb}: gambar lama tidak terpakai, boleh dihapus:', ', '.join(sisa))
        print(idb, f'{len(isi.split())} kata, {p.n} gambar, {isi.count("<table>")} tabel, {isi.count("```") // 2} kode')


KATA = re.compile(r'[^\W_]+', re.U)


def cek(kunci):
    """Semua kata di badan PDF harus ada di hasil, kecuali yang tertanam di gambar."""
    cfg = DOK[kunci]
    d = fitz.open(SUMBER / cfg['file'])
    for akhir, nomor, a, z, judul, _ in cfg['bagian']:
        idb = f"{cfg['id']}-{akhir}"
        mdx = (ISI / f'{idb}.mdx').read_text(encoding='utf-8')
        mdx = re.sub(r'/images/\S+?"', ' ', mdx).split('---', 2)[2]
        mdx = re.sub(r'\\(.)', r'\1', re.sub(r'</?(?:em|strong|code|small)>', '', mdx))
        ada = collections.Counter(w.lower() for w in KATA.findall(mdx))
        hilang, total = collections.defaultdict(list), 0
        for no in range(a, z + 1):
            if no in cfg.get('pribadi', []) or no in cfg.get('lewati', []):
                continue
            for b in Halaman(d[no - 1], no, cfg).baris:
                m = MARK.match(b.teks)  # nomor daftar dibuat ulang oleh <ol>
                for w in KATA.findall(b.teks[m.end():] if m else re.sub(r'^\d+(\s|$)', '', b.teks)):
                    total += 1
                    if ada[w.lower()] > 0:
                        ada[w.lower()] -= 1
                    else:
                        hilang[no].append(w)
        n = sum(map(len, hilang.values()))
        print(f'{idb}: {total - n}/{total} kata ({100 * (total - n) / max(1, total):.1f}%)')
        for no, w in hilang.items():
            if len(w) > 3:
                print(f'   hal {no}: {len(w)} ->', ' '.join(w[:28]))


def unduhan():
    tujuan = AKAR / 'public/modul'
    tujuan.mkdir(parents=True, exist_ok=True)
    for cfg in DOK.values():
        d = fitz.open(SUMBER / cfg['file'])
        a, z = cfg.get('ambil', [1, len(d)])
        buang = set(range(1, len(d) + 1)) - set(range(a, z + 1)) | set(cfg.get('pribadi', []))
        if buang:  # salin ke dokumen baru: halaman yang tidak diikutkan benar-benar tidak ada di file, bukan hanya disembunyikan
            baru = fitz.open()
            for no in range(1, len(d) + 1):
                if no not in buang:
                    baru.insert_pdf(d, from_page=no - 1, to_page=no - 1, annots=False)
            d = baru
        d.set_metadata({'title': cfg['judul'], 'author': 'Laboratorium Decision Support System, Teknik Industri Undip'})
        d.del_xml_metadata()
        f = tujuan / f"{cfg['id']}.pdf"
        d.save(f, garbage=4, deflate=True)
        # penjaga: gagal kalau masih ada NIM, email, atau ID Line
        sisa = [i + 1 for i, p in enumerate(fitz.open(f)) if re.search(r'\b21\d{12}\b|\b08\d{8,}\b|[\w.]+@[\w.]+\.\w{2,}|ID Line', p.get_text())]
        if sisa:
            f.unlink()
            raise SystemExit(f'{cfg["file"]}: data pribadi masih ada di halaman {sisa}. Tambahkan ke "pribadi".')
        print(f.name, f'{f.stat().st_size / 1e6:.1f} MB, {len(d)} halaman, {len(buang)} halaman tidak diikutkan')


if __name__ == '__main__':
    arg = sys.argv[1:]
    if arg[:1] == ['--unduhan']:
        unduhan()
    else:
        f = cek if arg[:1] == ['--cek'] else ubah
        for k in [a for a in arg if not a.startswith('--')] or DOK:
            f(k)
