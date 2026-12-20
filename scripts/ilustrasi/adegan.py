"""Objek lepas berlatar transparan: satu ikon per praktikum dan lima adegan alur modul.
python adegan.py <folder keluaran>"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from gambar import *
import papan_hero as ph

NAMA = ['logika-pemrograman', 'internet-of-things', 'simulasi-komputer', 'proyek-teknik-industri', 'vba']


def lepas(fn, path, look, w=1000, h=860, scale=150, at=(.5, .6)):
    iso = Isometric(w, h, seed=4, scale=scale, look=look, at=at, bounds=(-3, -3, -1.6, 14, 17, 8), record=False, floor=-.02)
    iso.backdrop('#808080', '#808080', '#808080')
    iso.sky_c = np.array([0.80, 0.79, 0.84], np.float32); iso.hor_c = np.array([0.76, 0.74, 0.78], np.float32)
    fn(iso)
    im = np.asarray(iso.composite(), np.float32) / 255
    cov = np.isfinite(iso.dep).reshape(h, 2, w, 2).mean((1, 3))
    by = np.clip(1 - im.mean(2) / .502, 0, 1) * (1 - cov)
    # pudarkan bayangan ke tepi kanvas supaya tidak terpotong
    yy, xx = np.mgrid[0:h, 0:w]; tepi = np.minimum.reduce([yy, xx, h - 1 - yy, w - 1 - xx]); by = by * np.clip(tepi / 110, 0, 1) ** 1.5
    c = np.where(cov[..., None] > 0, (im - .502 * (1 - cov[..., None])) / np.maximum(cov[..., None], 1e-3), 0)
    Image.fromarray((np.dstack([np.clip(c, 0, 1), np.clip(cov + by, 0, 1)]) * 255 + .5).astype(np.uint8), 'RGBA').save(path, quality=82, alpha_quality=85, method=6)


def alas2(iso, c, x=3.6, y=3.6, h=.3):
    iso.box(0, 0, 0, x, y, h, c, bevel=.06); return h


def kertas(iso, x, y, z, d, w, yaw=0, tanda=None, baris=5, judul=OR):
    iso.obox((x, y, z + .02), (d, w, .035), yaw=yaw, colour=WH, bevel=0)
    a = np.radians(yaw); R = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])
    for k in range(baris):
        u = -d / 2 + .25 + k * (d - .45) / max(1, baris - 1)
        px, py = np.array([x, y]) + R @ np.array([u, .12])
        iso.obox((px, py, z + .045), (.09, w * (.5 if k else .62), .02), yaw=yaw, colour=judul if k == 0 else '#b9b6ad', bevel=0)
        if tanda and k:
            q = lambda m, n: (*(np.array([x, y]) + R @ np.array([u + m, -w * .33 + n])), z + .07)
            iso.tube(q(-.02, -.1), q(.07, 0), .03, tanda); iso.tube(q(.07, 0), q(-.12, .14), .03, tanda)


def a1(iso):  # pre-test & briefing: lembar soal + jam
    z = alas2(iso, YE)
    kertas(iso, 2.1, 1.45, z, 2.2, 1.7, -8)
    iso.tube((1.5, 2.2, z + .1), (2.6, 2.55, z + .1), .06, OR); iso.tube((2.6, 2.55, z + .1), (2.78, 2.6, z + .1), .06, INK, r1=.0)
    iso.box(.35, 2.2, z, .6, 3.4, z + .12, INK, bevel=.02)
    iso.tube((.4, 2.8, z + .75), (.62, 2.8, z + .75), .64, INK); iso.tube((.6, 2.8, z + .75), (.66, 2.8, z + .75), .54, WH)
    iso.tube((.7, 2.8, z + .75), (.7, 2.8, z + 1.15), .035, INK); iso.tube((.7, 2.8, z + .75), (.7, 3.1, z + .6), .035, OR)
    orang(iso, .7, .65, z, INK, 1.75)


def a2(iso):  # praktikum di lab: praktikan & asisten di meja
    z = alas2(iso, TEAL)
    iso.box(.7, .5, z + .62, 1.95, 3.1, z + .74, '#f3d9b8', bevel=.02)
    for a in (.8, 1.75):
        for b in (.6, 2.9):
            iso.box(a, b, z, a + .1, b + .1, z + .62, INK, bevel=0)
    laptop(iso, .95, .7, z + .74, w=1.2)
    h = papan(iso, 1.0, 2.15, 1.75, 2.95, z + .74, .1)
    led(iso, 1.3, 2.4, h, RED); led(iso, 1.3, 2.75, h, YE)
    orang(iso, 2.6, 1.25, z, OR, 1.55); orang(iso, 2.7, 2.6, z, INK, 1.75)


def a3(iso):  # laporan
    z = alas2(iso, OR)
    t = laporan(iso, 1.75, 1.75, z, 8, INK, w=1.9, d=2.5)
    iso.box(1.3, 1.2, t, 2.2, 2.3, t + .03, WH, bevel=0)
    iso.box(1.5, 1.4, t + .03, 1.62, 2.1, t + .05, OR, bevel=0)


def a4(iso):  # post-test
    z = alas2(iso, STEEL)
    iso.obox((1.8, 1.8, z + .07), (2.9, 2.3, .12), yaw=6, colour='#c98b54', bevel=.03)
    kertas(iso, 1.85, 1.8, z + .13, 2.55, 1.95, 6, '#2f9a5a')
    iso.obox((.52, 1.66, z + .22), (.22, .8, .16), yaw=6, colour='#d9d6ce', bevel=.02)


def a5(iso):  # modul selesai: bendera di anak tangga berikutnya
    z = alas2(iso, GREEN)
    for k in range(3):
        iso.box(.3, .35 + k * 1.0, z, 3.3, 1.35 + k * 1.0, z + .35 * (3 - k), (YE, WH, '#cfe3d5')[k], bevel=.03)
    iso.cylinder(.9, .85, z + 1.05, z + 3.0, .05, INK)
    iso.box(.92, .85, z + 2.25, 2.1, .9, z + 2.95, OR, bevel=.01)
    orang(iso, 2.3, 1.85, z + .7, INK, 1.5)


if __name__ == '__main__':
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    pos = [(7.6, 2.4), (2.4, 2.4), (2.4, 6.9), (2.4, 11.4), (7.6, 11.4)]
    # Alas laptop dibuat lebih terang: ikonnya tampil di atas latar hitam Logpem.
    for n, (fn, p) in zip(NAMA, zip([lambda iso: ph.s1(iso, '#565269')] + ph.STASIUN[1:], pos)):
        lepas(fn, out / f'praktikum-{n}.webp', (*p, .6)); print(n)
    for k, fn in enumerate((a1, a2, a3, a4, a5), 1):
        lepas(fn, out / f'alur-{k}.webp', (1.8, 1.8, .7), scale=165); print('alur', k)
