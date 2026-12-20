"""Papan hero Beranda: lima stasiun praktikum di satu breadboard, dipisah jadi lapisan transparan untuk GSAP.
python papan_hero.py <folder keluaran>  ->  papan.webp, 1..5.webp, lampu.webp, papan.json (titik kabel & LED, 0-100%)"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
import gambar as g
from gambar import *

W2, H2 = 1800, 1160
LAMPU = (7.5, 6.9)
titik, lampu_kecil = [], {}


def buat():
    iso = Isometric(W2, H2, seed=4, scale=103, look=(5, 6.9, 0), at=(0.5, 0.472), bounds=(-3, -3, -1.6, 14, 17, 8), record=False)
    iso.backdrop('#808080', '#808080', '#808080')
    iso.sky_c = np.array([0.80, 0.79, 0.84], np.float32); iso.hor_c = np.array([0.76, 0.74, 0.78], np.float32)
    return iso


def alas(iso, x, y, c, dx=1.75, dy=1.75, h=0.22):
    iso.box(x - dx, y - dy, 0, x + dx, y + dy, h, c, bevel=0.05)
    for k in range(7):
        yy = y - dy + (k + .5) * 2 * dy / 7
        for xx in (x - dx - 0.06, x + dx + 0.06):
            iso.box(xx - 0.09, yy - 0.07, 0, xx + 0.09, yy + 0.07, 0.14, '#bdbab2', bevel=0.01)
    return h


def s1(iso, c='#1e1d26'):
    z = alas(iso, 7.6, 2.4, c)
    iso.box(6.95, 1.2, z, 7.85, 3.5, z + .06, '#d9d6ce', bevel=.02)
    iso.box(6.89, 1.2, z + .05, 6.95, 3.5, z + 1.6, INK, bevel=0.015, paint=layar(KODE, '#15141c', 1.2, z + .05, 2.3, 1.55, 0, .12))
    iso.box(7.15, 1.35, z + .06, 7.6, 3.35, z + .07, '#55536a', bevel=0)
    iso.cylinder(8.65, 3.55, z, z + .34, .2, OR); iso.cylinder(8.65, 3.55, z + .3, z + .345, .16, '#5b2c10')


def s2(iso):
    z = alas(iso, 2.4, 2.4, TEAL)
    iso.box(1.1, 1.1, z, 2.6, 3.7, z + .14, '#0b5c8a', bevel=0.03)
    iso.box(1.25, .95, z + .14, 1.8, 1.6, z + .5, '#cfccc4', bevel=.02)
    for x in (1.2, 2.4):
        iso.box(x, 1.8, z + .14, x + .13, 3.6, z + .4, INK, bevel=.01)
    chip(iso, 1.68, 2.2, 2.05, 3.4, z + .08, INK, 6)
    h = papan(iso, 2.85, 1.1, 3.95, 3.7, z, .14)
    for k, c in enumerate((RED, YE, '#3fae6a')):
        led(iso, 3.4, 1.55 + k * .75, h, c)
        lampu_kecil[f'led{k}'] = iso.iso(3.4, 1.55 + k * .75, h + .72)


def s3(iso):
    z = alas(iso, 2.4, 6.9, STEEL, 1.75, 1.95)
    # ban berjalan: antrean, mesin, keluar
    iso.box(1.75, 5.1, z, 3.05, 8.7, z + .42, '#24222c', bevel=.04)
    for k in range(13):
        iso.box(1.8, 5.18 + k * .27, z + .42, 3.0, 5.32 + k * .27, z + .435, '#6f6c7c', bevel=0)
    for y, c in ((5.45, YE), (6.05, YE), (8.25, '#3fae6a')):
        iso.box(2.15, y - .2, z + .435, 2.65, y + .2, z + .85, c, bevel=.03)
    iso.box(1.55, 6.65, z, 1.8, 7.75, z + 1.5, WH, bevel=.03); iso.box(3.0, 6.65, z, 3.25, 7.75, z + 1.5, WH, bevel=.03)
    iso.box(1.55, 6.65, z + 1.3, 3.25, 7.75, z + 1.62, WH, bevel=.03)
    iso.cylinder(2.4, 7.2, z + 1.62, z + 1.7, .2, INK); iso.dome(2.4, 7.2, z + 1.7, .16, OR)
    iso.box(3.25, 6.85, z + .6, 3.29, 7.55, z + 1.2, INK, bevel=.0, paint=layar([(0, .7, OR), (0, .45, WH), (0, .6, YE)], '#15141c', 6.85, z + .6, .7, .6, 0, .25))


def s4(iso):
    z = alas(iso, 2.4, 11.4, PLUM)
    # gudang: rak tiga tingkat + papan jadwal
    for zz in (0.05, .72, 1.39):
        iso.box(1.05, 10.0, z + zz, 1.95, 12.8, z + zz + .07, '#d9d6ce', bevel=.01)
    for y in (10.0, 11.37, 12.73):
        for x in (1.05, 1.88):
            iso.box(x, y, z, x + .07, y + .07, z + 2.0, INK, bevel=.0)
    rng = np.random.default_rng(3)
    for zz in (.12, .79, 1.46):
        y = 10.15
        while y < 12.4:
            w = rng.uniform(.34, .52); hh = rng.uniform(.28, .48)
            iso.box(1.2, y, z + zz, 1.82, y + w, z + zz + hh, ('#c98b54', '#dba66f', OR, '#c98b54')[rng.integers(4)], bevel=.015)
            y += w + rng.uniform(.06, .2)
    for (x, y, zz) in ((3.3, 10.5, 0), (3.3, 11.1, 0), (3.3, 10.8, .42)):
        iso.box(x - .25, y - .25, z + zz, x + .25, y + .25, z + zz + .42, '#dba66f', bevel=.015)
    orang(iso, 3.2, 12.2, z, '#4a2f43', 1.15)


def s5(iso):
    z = alas(iso, 7.6, 11.4, GREEN)
    def sel(P, n, t):
        col = np.tile(rgb(WH), (len(P), 1)); up = n[:, 2] > .9
        u, v = P[:, 0] - 6.15, P[:, 1] - 9.95
        col[up & ((np.mod(u, .42) < .025) | (np.mod(v, .58) < .025))] = rgb('#b9c9bd')
        col[up & (u < .42)] = rgb('#cfe3d5'); return col
    iso.box(6.15, 9.95, z, 9.05, 12.85, z + .08, WH, bevel=.01, paint=sel)
    for k, hh in enumerate((.5, .85, .7, 1.25, 1.75)):
        iso.box(6.75, 10.2 + k * .5, z + .08, 7.15, 10.55 + k * .5, z + .08 + hh, OR if k == 4 else GREEN, bevel=.02)


def s6(iso):
    x, y = LAMPU
    iso.cylinder(x, y, 0, .3, 1.15, INK); iso.cylinder(x, y, .3, .42, .95, '#d9d6ce')
    iso.cylinder(x, y, .42, .8, .72, YE); iso.dome(x, y, .8, .72, YE, h=.62)
    lampu_kecil['lampu'] = iso.iso(x, y, 1.0)


def jalur(iso, a, b, c, lift):
    kabel(iso, a, b, c, lift, .075, 26)
    a, b = np.array(a, float), np.array(b, float)
    titik.append([iso.iso(*(a * (1 - t) + b * t + np.array([0, 0, .075 + lift * 4 * t * (1 - t)]))) for t in np.linspace(0, 1, 25)])


KABEL = [((5.5, 2.4, 0), (4.5, 2.4, 0), RED, .9), ((4.5, 3.6, 0), (4.5, 6.0, 0), YE, .9), ((4.5, 7.8, 0), (4.5, 10.4, 0), BLUE, .9),
         ((4.5, 11.8, 0), (5.5, 11.8, 0), OR, .9), ((7.6, 9.4, 0), (7.5, 8.2, 0), RED, .9)]
STASIUN = [s1, s2, s3, s4, s5, s6]

if __name__ == '__main__':
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    iso = buat(); papan(iso, 0, 0, 10.2, 13.8, -.5, .5)
    tag = {}
    def ambil():
        im = np.asarray(iso.composite(), np.float32) / 255
        cov = np.isfinite(iso.dep).reshape(H2, 2, W2, 2).mean((1, 3))
        return im, cov
    prev, cov = ambil()
    bayang = np.clip(1 - prev.mean(2) / .502, 0, 1) * (1 - cov)
    # pudarkan bayangan ke tepi kanvas supaya tidak terpotong
    yy, xx = np.mgrid[0:H2, 0:W2]; tepi = np.minimum.reduce([yy, xx, H2 - 1 - yy, W2 - 1 - xx]); bayang = bayang * np.clip(tepi / 110, 0, 1) ** 1.5
    bg = .502
    isi = np.where(cov[..., None] > 0, (prev - bg * (1 - cov[..., None])) / np.maximum(cov[..., None], 1e-3), 0)
    a = cov + bayang
    rgbm = np.where(cov[..., None] > 0, isi, 0)
    simpan = lambda c, al, n: Image.fromarray((np.dstack([np.clip(c, 0, 1), np.clip(al, 0, 1)]) * 255 + .5).astype(np.uint8), 'RGBA').save(out / f'{n}.webp', quality=80, alpha_quality=85, method=6)
    simpan(rgbm, a, 'papan')
    for i, s in enumerate(STASIUN):
        s(iso)
        if i: jalur(iso, *KABEL[i - 1])
        im, cov = ambil()
        d = np.abs(im - prev).max(2)
        al = np.clip((d - .012) / .03, 0, 1)
        c = np.where(cov[..., None] > 0, np.clip((im - bg * (1 - cov[..., None])) / np.maximum(cov[..., None], 1e-3), 0, 1), 0)
        ada = np.abs(im - prev).max(2) > .012
        simpan(c, np.where(ada, np.minimum(al, np.maximum(cov, 0)), 0), 'lampu' if i == 5 else str(i + 1))
        prev = im
        print('lapisan', i + 1)
    pc = lambda p: [round(p[0]), round(p[1])]
    for n, p in zip('12345', ((7.6, 2.4), (2.4, 2.4), (2.4, 6.9), (2.4, 11.4), (7.6, 11.4))):
        tag[n] = pc(iso.iso(*p, .3))
    json.dump({'w': W2, 'h': H2, 'kabel': [[pc(p) for p in k] for k in titik], 'led': {k: pc(v) for k, v in lampu_kecil.items()}, 'stasiun': tag}, open(out / 'papan.json', 'w'))
    t = Image.new('RGBA', (W2, H2), '#ed5e02')
    for n in ('papan', '1', '2', '3', '4', '5', 'lampu'):
        t.alpha_composite(Image.open(out / f'{n}.webp').convert('RGBA'))
    t.convert('RGB').save(out / 'cek.jpg')
