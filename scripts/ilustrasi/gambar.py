"""Ilustrasi sampul kegiatan (isometrik, dihitung dengan numpy + Pillow, tanpa model gambar).
Butuh pustaka claude-drawing-skill. Jalankan: python gambar.py <folder keluaran> [nama ...]"""
import os, sys, time
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path.home() / '.claude/skills/claude-drawing-skill/lib'))
from isometric import Isometric
from PIL import Image

OR, YE, INK, WH, BOARD, TEAL, BLUE, RED, PLUM, GREEN, STEEL = ('#ed5e02', '#ecb705', '#24222c', '#fbfaf7', '#f1f0ec',
    '#007a82', '#2b59c3', '#d9342b', '#714b67', '#107c41', '#3b5b7a')
rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
W, H = 1600, 1000


def panggung(bg, scale=100, look=(5, 5, 0), at=(0.5, 0.54)):
    iso = Isometric(W, H, seed=4, scale=scale, look=look, at=at, record=False)
    iso.backdrop(bg, bg, bg)
    iso.sky_c = np.array([0.80, 0.79, 0.84], np.float32)
    iso.hor_c = np.array([0.76, 0.74, 0.78], np.float32)
    return iso


def papan(iso, x0, y0, x1, y1, z=0.0, h=0.42):
    """breadboard: lubang tiap 0.2, rel merah-biru di dua sisi, alur tengah"""
    c, hole, gr = rgb(WH), rgb('#8f8c85'), rgb('#dedbd3')
    def paint(P, n, t):
        col = np.tile(c, (len(P), 1))
        up = n[:, 2] > 0.9
        u, v = P[:, 0] - x0, P[:, 1] - y0
        L = x1 - x0
        fx, fy = np.mod(u, 0.2) - 0.1, np.mod(v, 0.2) - 0.1
        mid = np.abs(u - L / 2) < 0.1
        inset = (u > 0.12) & (u < L - 0.12) & (v > 0.12) & (v < (y1 - y0) - 0.12)
        dot = up & inset & ~mid & (np.maximum(np.abs(fx), np.abs(fy)) < 0.042)
        col[up & mid] = gr
        for off, rc in ((0.6, RED), (L - 0.6, BLUE)):
            col[up & (np.abs(u - off) < 0.022) & inset] = rgb(rc)
        col[dot] = hole
        return col
    iso.box(x0, y0, z, x1, y1, z + h, WH, bevel=0.05, paint=paint)
    return z + h


def kabel(iso, a, b, col, lift=1.1, r=0.055, n=22):
    a, b = np.array(a, float), np.array(b, float)
    pts = [a * (1 - t) + b * t + np.array([0, 0, lift * 4 * t * (1 - t)]) for t in np.linspace(0, 1, n)]
    for p, q in zip(pts, pts[1:]):
        iso.tube(p, q, r, col)
        iso.sphere(*q, r, col)
    for p in (a, b):
        iso.cylinder(p[0], p[1], p[2] - 0.02, p[2] + 0.2, 0.075, INK)


def led(iso, x, y, z, col):
    for d in (-0.06, 0.06):
        iso.cylinder(x + d, y, z, z + 0.4, 0.014, '#b9b6ad')
    iso.cylinder(x, y, z + 0.38, z + 0.46, 0.18, col)
    iso.cylinder(x, y, z + 0.46, z + 0.7, 0.15, col)
    iso.dome(x, y, z + 0.7, 0.15, col)


def chip(iso, x0, y0, x1, y1, z, col, pins=5):
    iso.box(x0, y0, z + 0.14, x1, y1, z + 0.44, col, bevel=0.03)
    for k in range(pins):
        y = y0 + (k + 0.5) * (y1 - y0) / pins
        for x, s in ((x0, -1), (x1, 1)):
            iso.box(x - 0.09, y - 0.05, z, x + 0.09, y + 0.05, z + 0.24, '#c8c5bd', bevel=0.01)
    iso.cylinder((x0 + x1) / 2, y0 + 0.16, z + 0.44, z + 0.446, 0.07, '#ffffff')


def layar(lines, bg, u0, v0, w, h, axis, rowh=0.11):
    """cat layar: baris kode berwarna. lines = [(indent, panjang, warna)]"""
    B = rgb(bg)
    def paint(P, n, t):
        col = np.tile(B, (len(P), 1))
        face = np.abs(n[:, axis]) > 0.6
        u = (P[:, 1 - axis] - u0) / w
        u = 1 - u if axis == 1 else u
        v = 1 - (P[:, 2] - v0) / h
        col[~face] = rgb('#15141c')
        for i, (ind, ln, c) in enumerate(lines):
            y = 0.14 + i * rowh
            m = face & (np.abs(v - y) < rowh * 0.27) & (u > 0.08 + ind) & (u < 0.08 + ind + ln)
            col[m] = rgb(c)
        return col
    return paint


KODE = [(0, .30, OR), (0, .52, '#e9e7ef'), (.07, .38, YE), (.07, .5, '#e9e7ef'), (.14, .3, '#58c2a0'), (.07, .42, '#e9e7ef'), (0, .24, OR)]


def laptop(iso, x, y, z, lines=KODE, w=1.15, body='#d9d6ce'):
    """menghadap +x (kiri bawah)"""
    iso.box(x, y, z, x + 0.78, y + w, z + 0.06, body, bevel=0.02)
    iso.box(x + 0.1, y + 0.1, z + 0.06, x + 0.46, y + w - 0.1, z + 0.066, '#55536a', bevel=0.0)
    iso.box(x - 0.06, y, z + 0.05, x + 0.0, y + w, z + 0.84, INK, bevel=0.015, paint=layar(lines, INK, y, z + 0.05, w, 0.8, 0))


def meja(iso, x, y, d=1.2, w=1.9, h=0.8, col='#f3d9b8'):
    iso.box(x, y, h - 0.09, x + d, y + w, h, col, bevel=0.02)
    for a in (x + 0.08, x + d - 0.14):
        for b in (y + 0.08, y + w - 0.14):
            iso.box(a, b, 0, a + 0.07, b + 0.07, h - 0.09, INK, bevel=0.005)
    return h


def orang(iso, x, y, z, baju=INK, s=1.0, rambut='#24222c', kulit='#d9a578'):
    iso.cylinder(x, y, z, z + 0.62 * s, 0.22 * s, baju, r1=0.15 * s)
    iso.sphere(x, y, z + 0.62 * s, 0.15 * s, baju)
    iso.sphere(x, y, z + 0.9 * s, 0.17 * s, kulit)
    iso.ellipsoid((x - 0.03 * s, y - 0.03 * s, z + 0.95 * s), (0.18 * s, 0.18 * s, 0.16 * s), rambut)
    iso.sphere(x + 0.15 * s, y + 0.05 * s, z + 0.5 * s, 0.045 * s, OR)


def arduino():
    iso = panggung(TEAL, 112, (4.6, 5, 0.4))
    z = papan(iso, 4.2, 2.2, 7.6, 8.4)
    # papan mikrokontroler
    iso.box(0.9, 2.9, 0, 3.4, 7.0, 0.16, '#0b5c8a', bevel=0.03)
    iso.box(1.2, 2.6, 0.16, 1.95, 3.5, 0.6, '#cfccc4', bevel=0.02)
    iso.box(2.6, 2.75, 0.16, 3.1, 3.5, 0.5, INK, bevel=0.02)
    iso.box(1.0, 4.0, 0.16, 1.2, 6.7, 0.5, INK, bevel=0.01)
    iso.box(3.1, 4.0, 0.16, 3.3, 6.7, 0.5, INK, bevel=0.01)
    chip(iso, 1.95, 4.5, 2.45, 6.3, 0.1, INK, 7)
    iso.cylinder(1.65, 4.0, 0.16, 0.42, 0.14, '#cfccc4')
    for y in (4.1, 4.35):
        iso.box(2.7, y, 0.16, 2.85, y + 0.12, 0.22, YE, bevel=0.01)
    chip(iso, 5.6, 5.5, 6.2, 7.1, z, INK, 6)
    led(iso, 5.1, 3.2, z, RED); led(iso, 5.1, 4.1, z, YE); led(iso, 5.1, 5.0, z, '#3fae6a')
    # sensor ultrasonik
    iso.box(6.72, 3.0, z + 0.25, 6.82, 4.9, z + 1.05, '#1d6fb0', bevel=0.02)
    for y in (3.45, 4.45):
        iso.tube((6.82, y, z + 0.66), (7.12, y, z + 0.66), 0.3, '#d9d6ce')
        iso.tube((7.1, y, z + 0.66), (7.13, y, z + 0.66), 0.22, INK)
    kabel(iso, (3.2, 4.4, 0.5), (4.75, 3.2, z), RED, 1.2)
    kabel(iso, (3.2, 5.1, 0.5), (4.75, 5.4, z), YE, 1.0)
    kabel(iso, (3.2, 5.9, 0.5), (4.95, 6.9, z), OR, 1.3)
    kabel(iso, (3.2, 6.5, 0.5), (4.95, 7.8, z), BLUE, 1.0)
    return iso


def ruang(iso, x1=8.4, y1=8.4, lantai='#e9e5da', dinding=WH, h=3.4):
    L, K = rgb(lantai), rgb('#d6d1c4')
    def ub(P, n, t):
        col = np.tile(L, (len(P), 1))
        j = (np.mod(P[:, 0], 1.05) < 0.03) | (np.mod(P[:, 1], 1.05) < 0.03)
        col[j & (n[:, 2] > 0.9)] = K
        return col
    iso.box(0, 0, -0.3, x1, y1, 0, lantai, bevel=0.03, paint=ub)
    iso.box(-0.22, -0.22, -0.3, 0, y1, h, dinding, bevel=0.02)
    iso.box(0, -0.22, -0.3, x1, 0, h, dinding, bevel=0.02)


def openlab():
    iso = panggung(YE, 84, (4.1, 4.1, 1.0), (0.5, 0.53))
    ruang(iso)
    # pintu terbuka di dinding kanan (bidang y=0), ambang & daun pintu
    iso.box(5.3, -0.24, 0, 6.9, 0.02, 2.6, INK, bevel=0.01)
    iso.box(5.2, -0.05, 0, 5.32, 0.08, 2.7, OR, bevel=0.01); iso.box(6.88, -0.05, 0, 7.0, 0.08, 2.7, OR, bevel=0.01)
    iso.box(5.2, -0.05, 2.6, 7.0, 0.08, 2.72, OR, bevel=0.01)
    iso.box(5.32, 0.05, 0.03, 5.4, 1.55, 2.58, OR, bevel=0.02)
    iso.sphere(5.46, 1.35, 1.25, 0.07, YE)
    iso.box(5.5, 0.5, 0, 6.7, 1.7, 0.03, RED, bevel=0.0)
    # meja dengan laptop
    for y in (1.0, 3.6, 6.0):
        h = meja(iso, 0.7, y); laptop(iso, 1.0, y + 0.36, h)
    h = meja(iso, 3.6, 5.4, 1.3, 2.2)
    papan(iso, 3.8, 5.6, 4.7, 7.3, h, 0.12)
    led(iso, 4.1, 5.95, h + 0.12, RED); led(iso, 4.1, 6.6, h + 0.12, '#3fae6a')
    # jendela & papan tulis
    iso.box(0, 2.2, 1.5, 0.05, 6.2, 2.9, WH, bevel=0.01, paint=layar([(0, .36, OR), (0, .6, INK), (0, .5, '#8f8c85'), (0, .56, '#8f8c85'), (0, .3, TEAL)], '#ffffff', 2.2, 1.5, 4.0, 1.4, 0, .16))
    iso.box(0, 2.1, 1.4, 0.08, 6.3, 1.5, STEEL, bevel=0.01)
    for (x, y, c) in ((6.1, 2.5, INK), (6.8, 3.5, TEAL), (5.6, 3.7, PLUM), (2.6, 4.4, INK), (7.2, 5.0, STEEL)):
        orang(iso, x, y, 0, c, 1.25)
    return iso


def kelas():
    iso = panggung(STEEL, 82, (4.2, 4.2, 0.9), (0.5, 0.53))
    ruang(iso, lantai='#d8dde2')
    iso.box(0, 1.2, 0.95, 0.07, 7.2, 3.05, INK, bevel=0.01, paint=layar(KODE, '#1e1d26', 1.2, 0.95, 6.0, 2.1, 0, .115))
    orang(iso, 1.1, 7.5, 0, INK, 1.45)
    for x in (2.2, 4.4, 6.5):
        for y in (0.9, 3.3, 5.7):
            h = meja(iso, x, y, 1.0, 1.8); laptop(iso, x + 0.12, y + 0.32, h, [(0, .5, OR), (.07, .5, '#e9e7ef'), (.07, .3, YE), (0, .4, '#e9e7ef'), (.07, .4, '#58c2a0')])
            if (x, y) != (6.5, 5.7):
                orang(iso, x + 1.35, y + 0.9, 0, (TEAL, PLUM, OR, GREEN, INK)[int(x * 3 + y * 7) % 5], 1.15)
    return iso


def laporan(iso, x, y, z, n, col, w=1.7, d=2.3, seed=1):
    rng = np.random.default_rng(seed)
    for k in range(n):
        dx, dy, a = *rng.uniform(-0.07, 0.07, 2), rng.uniform(-5, 5)
        iso.obox((x + dx, y + dy, z + 0.09 + k * 0.17), (d, w, 0.13), yaw=a, colour=WH if k < n - 1 else col, bevel=0.01)
        iso.obox((x + dx, y + dy, z + 0.165 + k * 0.17), (d + 0.03, w + 0.03, 0.025), yaw=a, colour=(OR, TEAL, YE, STEEL)[k % 4] if k < n - 1 else col, bevel=0.005)
    return z + n * 0.17 + 0.01


def penutupan():
    iso = panggung(OR, 112, (4.6, 4.8, 0.7))
    iso.box(1.2, 1.2, -0.3, 8.2, 8.6, 0, WH, bevel=0.05)
    z = laporan(iso, 3.2, 3.0, 0, 9, INK)
    iso.box(2.75, 2.5, z, 3.65, 3.5, z + 0.03, WH, bevel=0.0)
    z2 = laporan(iso, 3.3, 5.6, 0, 5, TEAL, seed=5)
    chip(iso, 2.95, 5.0, 3.6, 6.3, z2, INK, 5)
    # papan daftar selesai: centang dari tabung
    iso.obox((6.2, 4.0, 0.08), (2.9, 2.1, 0.12), yaw=8, colour='#c98b54', bevel=0.02)
    iso.obox((6.25, 4.0, 0.16), (2.5, 1.8, 0.03), yaw=8, colour=WH, bevel=0.0)
    for k in range(4):
        x = 5.35 + k * 0.56
        iso.tube((x, 3.35, 0.22), (x + 0.16, 3.5, 0.22), 0.04, '#3fae6a'); iso.tube((x + 0.16, 3.5, 0.22), (x - 0.16, 3.82, 0.22), 0.04, '#3fae6a')
        iso.obox((x - 0.02, 4.4, 0.2), (0.1, 0.85, 0.02), yaw=8, colour='#8f8c85', bevel=0)
    h = papan(iso, 5.2, 6.0, 7.4, 8.1, 0, 0.3)
    led(iso, 5.8, 6.6, h, YE); led(iso, 6.5, 7.4, h, RED)
    kabel(iso, (6.0, 7.6, h), (6.9, 6.4, h), BLUE, 0.6, 0.045)
    rng = np.random.default_rng(9)
    for k in range(46):
        x, y = rng.uniform(0.6, 8.6, 2); zz = rng.uniform(1.6, 4.2)
        iso.obox((x, y, zz), (0.16, 0.1, 0.015), *rng.uniform(0, 180, 3), colour=(YE, WH, TEAL, INK, BLUE)[k % 5], bevel=0, ao=False)
    return iso


def pengurus():
    iso = panggung('#f1ead8', 92, (4.6, 4.6, 0.7), (0.5, 0.55))
    z0 = papan(iso, 0.8, 0.8, 8.4, 8.4, -0.4, 0.4)
    pos = [(2.2, 2.2, OR, 1.5, 2), (2.2, 6.6, TEAL, 0.9, 3), (6.6, 2.2, PLUM, 0.9, 3), (6.8, 6.8, GREEN, 0.5, 3), (4.5, 4.5, YE, 0.7, 3)]
    for a, b, c in ((0, 4, RED), (4, 1, BLUE), (4, 2, OR), (4, 3, INK)):
        p, q = pos[a], pos[b]
        pa, pb = np.array(p[:2]), np.array(q[:2]); d = (pb - pa) / np.linalg.norm(pb - pa)
        s, e = pa + d * 1.35, pb - d * 1.35
        kabel(iso, (*s, z0), (*e, z0), c, 0.55, 0.06)
    for x, y, c, h, n in pos:
        iso.box(x - 0.95, y - 0.95, z0, x + 0.95, y + 0.95, z0 + h, c, bevel=0.05)
        for k in range(n):
            a = np.radians(45 + 360 / n * k)
            orang(iso, x + 0.45 * np.cos(a), y + 0.45 * np.sin(a), z0 + h, INK, 1.2)
    return iso


def logpem():
    iso = panggung(INK, 100, (4.7, 4.7, 0.2))
    z0 = papan(iso, 0.6, 0.6, 8.8, 8.8, -0.4, 0.4)
    def pipa(*pts, c=OR):
        for p, q in zip(pts, pts[1:]):
            iso.tube((*p, 0.3), (*q, 0.3), 0.07, c); iso.sphere(*q, 0.3, 0.07, c)
    pipa((1.7, 4.7), (4.7, 4.7)); pipa((4.7, 4.7), (4.7, 1.9), (7.4, 1.9)); pipa((4.7, 4.7), (4.7, 7.5), (7.4, 7.5), c=TEAL)
    for y in (3.95, 5.45):
        iso.cylinder(1.7, y, 0, 0.75, 0.62, YE)
    iso.box(1.08, 3.95, 0, 2.32, 5.45, 0.75, YE, bevel=0.0)
    iso.obox((4.7, 4.7, 0.5), (1.75, 1.75, 1.0), yaw=45, colour=OR, bevel=0.04)
    iso.box(6.5, 1.0, 0, 8.1, 2.9, 0.75, WH, bevel=0.04)
    iso.box(6.5, 6.5, 0, 8.1, 8.4, 0.75, TEAL, bevel=0.04)
    for k, l in enumerate((1.2, .8, 1.0)):
        iso.box(6.85 + k * .34, 1.3, .75, 6.97 + k * .34, 1.3 + l, .77, OR if k == 0 else '#8f8c85', bevel=0)
        iso.box(6.85 + k * .34, 6.8, .75, 6.97 + k * .34, 6.8 + l, .77, YE if k == 0 else WH, bevel=0)
    # tanda tanya dari tabung di atas belah ketupat
    for a, b in (((4.62, 4.35), (4.35, 4.5)), ((4.35, 4.5), (4.35, 4.85)), ((4.35, 4.85), (4.62, 5.0)), ((4.62, 5.0), (4.85, 4.75)), ((4.85, 4.75), (5.0, 4.7))):
        iso.tube((*a, 1.04), (*b, 1.04), 0.06, WH); iso.sphere(*b, 1.04, 0.06, WH)
    iso.sphere(5.2, 4.7, 1.04, 0.08, WH)
    iso.sphere(3.1, 4.7, 0.55, 0.24, RED); iso.sphere(4.7, 2.9, 0.55, 0.24, RED)
    return iso


def sidang():
    iso = panggung(PLUM, 84, (4.1, 4.1, 1.0), (0.5, 0.53))
    ruang(iso, lantai='#e6dfe4')
    iso.box(0, 2.0, 1.0, 0.07, 6.6, 3.0, WH, bevel=.01, paint=layar([(0, .5, OR), (0, .7, INK), (0, .62, '#8f8c85'), (0, .68, '#8f8c85'), (0, .4, '#8f8c85')], '#ffffff', 2.0, 1.0, 4.6, 2.0, 0, .15))
    iso.box(1.2, 1.0, 0, 1.8, 1.75, 1.15, '#c98b54', bevel=.03); orang(iso, .75, 1.4, 0, INK, 1.7)
    for y in (2.4, 4.6):
        meja(iso, 3.6, y, 1.0, 2.1)
    for y, c in ((2.95, TEAL), (4.6, INK), (6.1, STEEL)):
        orang(iso, 5.1, y, 0, c, 1.4); iso.box(3.9, y - .25, .8, 4.3, y + .25, .83, WH, bevel=0)
    for k in range(5):
        orang(iso, 7.2, 1.4 + k * 1.35, 0, (OR, GREEN, INK, TEAL, YE)[k], 1.2)
    return iso


SEMUA = dict(sidang=sidang, arduino=arduino, openlab=openlab, kelas=kelas, penutupan=penutupan, pengurus=pengurus, logpem=logpem)
if __name__ == '__main__':
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    for nama in sys.argv[2:] or SEMUA:
        t = time.time(); tmp = out / f'_{nama}.jpg'
        SEMUA[nama]().save(str(tmp), quality=95)
        Image.open(tmp).save(out / f'{nama}.webp', quality=82, method=6); tmp.unlink()
        print(nama, f'{time.time() - t:.0f}s')
