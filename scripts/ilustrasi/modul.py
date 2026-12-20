"""Sampul tiap modul: objek materinya tercolok di satu breadboard kecil, latar transparan.
python modul.py <folder keluaran> [nama ...]"""
import sys
from pathlib import Path
import numpy as np
from gambar import *
from adegan import lepas, kertas

S = 3.6


def alas(iso):
    return papan(iso, 0, 0, S, S, 0, .3)


def bola(iso, x, y, z, r, c):
    iso.sphere(x, y, z + r, r, c)


def kotak_buka(iso, x, y, z, s, h, c):
    """wadah tanpa tutup"""
    t = .07
    iso.box(x, y, z, x + s, y + s, z + .06, c, bevel=.01)
    iso.box(x, y, z, x + t, y + s, z + h, c, bevel=.01); iso.box(x + s - t, y, z, x + s, y + s, z + h, c, bevel=.01)
    iso.box(x, y, z, x + s, y + t, z + h, c, bevel=.01); iso.box(x, y + s - t, z, x + s, y + s, z + h, c, bevel=.01)


def pipa(iso, pts, z, c, r=.06):
    for p, q in zip(pts, pts[1:]):
        iso.tube((*p, z), (*q, z), r, c); iso.sphere(*q, z, r, c)
    iso.sphere(*pts[0], z, r, c)


def aturan(iso):
    z = alas(iso)
    iso.obox((1.75, 1.75, z + .07), (2.8, 2.2, .12), yaw=6, colour='#c98b54', bevel=.03)
    kertas(iso, 1.8, 1.75, z + .13, 2.45, 1.85, 6, OR)
    iso.obox((.52, 1.62, z + .22), (.22, .8, .16), yaw=6, colour='#d9d6ce', bevel=.02)


# ---------- Logika Pemrograman
def logpem1(iso):  # variabel = wadah bernama
    z = alas(iso)
    for x, y, c, isi, k in ((.45, .35, TEAL, YE, 'b'), (1.9, .5, OR, WH, 'k'), (.75, 2.0, PLUM, '#3fae6a', 'k')):
        kotak_buka(iso, x, y, z, 1.15, .8, c)
        if k == 'b':
            bola(iso, x + .575, y + .575, z + .5, .4, isi)
        else:
            iso.box(x + .25, y + .25, z + .45, x + .9, y + .9, z + 1.1, isi, bevel=.04)
    laptop(iso, 2.15, 2.05, z, KODE, w=1.25)


def logpem2(iso):  # percabangan + perulangan
    z = alas(iso)
    pipa(iso, [(.6, 1.8), (1.8, 1.8)], z + .22, OR); pipa(iso, [(1.8, 1.8), (1.8, .65), (3.0, .65)], z + .22, OR); pipa(iso, [(1.8, 1.8), (1.8, 2.95), (3.0, 2.95)], z + .22, TEAL)
    iso.cylinder(.6, 1.8, z, z + .55, .42, YE)
    iso.obox((1.8, 1.8, z + .38), (.95, .95, .76), yaw=45, colour=OR, bevel=.04)
    iso.box(2.45, .2, z, 3.4, 1.1, z + .55, WH, bevel=.04); iso.box(2.45, 2.5, z, 3.4, 3.4, z + .55, TEAL, bevel=.04)
    bola(iso, 1.8, 1.8, z + .76, .2, RED)


def logpem3(iso):  # fungsi = mesin: masukan, proses, keluaran
    z = alas(iso)
    iso.box(.9, 1.0, z, 2.3, 2.6, z + 1.2, INK, bevel=.05)
    iso.cylinder(1.6, 1.8, z + 1.2, z + 1.75, .3, '#d9d6ce', r1=.62)
    bola(iso, 1.45, 1.65, z + 1.7, .24, YE); bola(iso, 1.8, 1.95, z + 1.75, .24, TEAL)
    iso.box(2.3, 1.35, z + .25, 2.34, 2.25, z + .95, OR, bevel=0)
    iso.box(2.3, 1.5, z, 3.3, 2.1, z + .14, '#d9d6ce', bevel=.02)
    iso.box(2.55, 1.58, z + .14, 2.99, 2.02, z + .58, OR, bevel=.04)


# ---------- Internet of Things
def arduino_kecil(iso, x, y, z):
    iso.box(x, y, z, x + 1.35, y + 2.0, z + .12, '#0b5c8a', bevel=.02)
    iso.box(x + .12, y - .14, z + .12, x + .55, y + .4, z + .46, '#cfccc4', bevel=.02)
    for a in (x + .08, x + 1.14):
        iso.box(a, y + .55, z + .12, a + .13, y + 1.9, z + .38, INK, bevel=.01)
    chip(iso, x + .5, y + .85, x + .82, y + 1.75, z + .06, INK, 5)


def iot1(iso):
    z = alas(iso); arduino_kecil(iso, .25, .5, z)
    for k, c in enumerate((RED, YE, '#3fae6a')):
        led(iso, 2.3, .6 + k * .75, z, c)
    kabel(iso, (1.5, 1.3, z + .36), (2.0, .6, z), RED, .6, .045); kabel(iso, (1.5, 1.8, z + .36), (2.0, 1.35, z), YE, .6, .045); kabel(iso, (1.5, 2.2, z + .36), (2.0, 2.1, z), OR, .6, .045)
    iso.cylinder(2.8, 2.95, z, z + .4, .36, INK); iso.cylinder(2.8, 2.95, z + .4, z + .41, .08, '#8f8c85')


def iot2(iso):
    z = alas(iso)
    iso.box(.6, .6, z, .74, 3.0, z + 1.15, '#1d6fb0', bevel=.02)
    for y in (1.15, 2.45):
        iso.tube((.74, y, z + .6), (1.15, y, z + .6), .42, '#d9d6ce'); iso.tube((1.14, y, z + .6), (1.17, y, z + .6), .31, INK)
    for k, r in enumerate((.3, .48, .66)):  # gelombang menuju objek
        x = 1.55 + k * .32
        pts = [(x - .25 * (1 - np.cos(a)), 1.8 + r * np.sin(a)) for a in np.linspace(-1.1, 1.1, 9)]
        pipa(iso, pts, z + .6, OR, .05)
    iso.box(2.75, 1.15, z, 3.3, 2.45, z + 1.0, '#dba66f', bevel=.03)


def iot3(iso):
    z = alas(iso)
    iso.obox((.75, 1.15, z + .95), (.14, 1.05, 1.9), colour=INK, bevel=.04)
    iso.obox((.83, 1.15, z + 1.0), (.02, .88, 1.5), colour=WH, bevel=0)
    iso.obox((.85, 1.15, z + 1.35), (.02, .5, .42), colour=YE, bevel=0); iso.obox((.85, 1.15, z + .6), (.02, .6, .24), colour=OR, bevel=0)
    iso.box(2.1, 1.7, z, 2.75, 3.2, z + .14, '#2b59c3', bevel=.02); iso.box(2.2, 1.8, z + .14, 2.65, 2.5, z + .24, '#cfccc4', bevel=.02)
    iso.cylinder(2.95, .7, z, z + .4, .38, INK); iso.cylinder(2.95, .7, z + .4, z + .41, .09, '#8f8c85')
    kabel(iso, (2.4, 1.75, z), (2.95, 1.1, z), RED, .5, .05)
    for k, r in enumerate((.28, .48, .68)):
        pts = [(1.35 + r * np.cos(a), 1.55 + r * np.sin(a)) for a in np.linspace(-.35, 1.35, 8)]
        pipa(iso, pts, z + 1.2, OR, .045)


# ---------- Simulasi Komputer
def simkom1(iso):  # sistem antrian
    z = alas(iso)
    iso.box(2.5, .9, z, 3.1, 2.7, z + .75, '#f3d9b8', bevel=.03); orang(iso, 3.3, 1.8, z, INK, 1.5)
    for k, c in enumerate((OR, TEAL, PLUM)):
        orang(iso, 1.95 - k * .72, 1.8, z, c, 1.45)
    for y in (1.15, 2.45):
        for x in (.3, 1.2, 2.1):
            iso.cylinder(x, y, z, z + .6, .045, INK); iso.sphere(x, y, z + .62, .07, YE)
        iso.tube((.3, y, z + .5), (2.1, y, z + .5), .03, RED)


def simkom2(iso):  # blok tersambung
    z = alas(iso)
    pipa(iso, [(.7, .7), (.7, 2.8), (2.8, 2.8), (2.8, .8)], z + .3, '#3ba53b', .06)
    for x, y in ((.7, .7), (.7, 2.8), (2.8, 2.8), (2.8, .8)):
        iso.box(x - .48, y - .48, z, x + .48, y + .48, z + .6, WH, bevel=.05)
        iso.box(x - .4, y - .4, z + .6, x + .4, y + .4, z + .64, '#3ba53b', bevel=.0); iso.box(x - .32, y - .32, z + .64, x + .32, y + .32, z + .66, WH, bevel=0)
    iso.cylinder(.7, .7, z + .66, z + .72, .2, '#2b59c3')
    for k in range(3):
        iso.box(.42 + k * .2, 2.58, z + .66, .56 + k * .2, 3.02, z + .86, YE, bevel=.01)
    iso.cylinder(2.8, 2.8, z + .66, z + .95, .2, OR); iso.cylinder(2.8, .8, z + .66, z + .8, .24, INK, r1=.0)


def simkom3(iso):  # jalankan & baca laporan
    z = alas(iso)
    iso.box(.45, .4, z + .25, .57, 3.0, z + 1.95, INK, bevel=.02); iso.box(.35, 1.3, z, .7, 2.1, z + .3, '#8f8c85', bevel=.02)
    for k, h in enumerate((.45, .8, .6, 1.1, 1.3)):
        iso.box(.57, .62 + k * .46, z + .45, .62, .92 + k * .46, z + .45 + h, OR if k == 4 else '#58c2a0', bevel=0)
    iso.cylinder(2.3, 1.0, z, z + .3, .62, INK); iso.cylinder(2.3, 1.0, z + .3, z + .48, .44, '#3fae6a')
    iso.prism([(2.12, .8), (2.12, 1.2), (2.5, 1.0)], z + .48, z + .52, WH)
    kertas(iso, 2.5, 2.5, z, 1.5, 1.2, -12)


def simkom4(iso):  # pencucian mobil
    z = alas(iso)
    iso.box(.1, 1.1, z, 3.5, 2.5, z + .04, '#55536a', bevel=0)
    iso.box(1.1, .75, z, 1.5, 1.05, z + 1.7, TEAL, bevel=.02); iso.box(1.1, 2.55, z, 1.5, 2.85, z + 1.7, TEAL, bevel=.02); iso.box(1.1, .75, z + 1.5, 1.5, 2.85, z + 1.85, TEAL, bevel=.03)
    for y in (1.2, 2.4):
        iso.cylinder(1.3, y, z + .1, z + 1.4, .16, YE)
    iso.box(1.75, 1.35, z + .2, 3.3, 2.25, z + .58, OR, bevel=.07); iso.box(2.05, 1.42, z + .58, 2.95, 2.18, z + .92, INK, bevel=.09); iso.box(2.13, 1.4, z + .86, 2.87, 2.2, z + .95, OR, bevel=.04)
    for x in (2.05, 2.98):
        iso.tube((x, 2.2, z + .22), (x, 2.3, z + .22), .19, INK); iso.tube((x, 2.3, z + .22), (x, 2.31, z + .22), .09, WH)
    rng = np.random.default_rng(5)
    for k in range(9):
        iso.sphere(rng.uniform(.5, 1.0), rng.uniform(1.2, 2.4), z + rng.uniform(.15, 1.2), rng.uniform(.05, .12), WH)


# ---------- VBA
def lembar_sel(iso, x, y, z, d, w, warna=GREEN):
    a, b = .3, .42

    def cat(P, n, t):
        col = np.tile(rgb(WH), (len(P), 1)); up = n[:, 2] > .9; u, v = P[:, 0] - x, P[:, 1] - y
        col[up & ((np.mod(u, a) < .022) | (np.mod(v, b) < .022))] = rgb('#b9c9bd')
        col[up & ((u < a) | (v < .2))] = rgb('#bfe0cb')
        return col
    iso.box(x, y, z, x + d, y + w, z + .07, WH, bevel=.01, paint=cat)
    return z + .07


def vba1(iso):  # VBA di dalam Excel
    z = alas(iso); h = lembar_sel(iso, .4, .35, z, 2.4, 2.9)
    for k in range(3):
        iso.box(1.02 + k * .3, .8, h, 1.28 + k * .3, 1.17, h + .12, OR if k == 1 else YE, bevel=.01)
    iso.cylinder(2.35, 2.35, h, h + .3, .5, INK)
    for k in range(8):
        a = np.pi / 4 * k
        iso.obox((2.35 + .55 * np.cos(a), 2.35 + .55 * np.sin(a), h + .15), (.24, .2, .3), yaw=np.degrees(a), colour=INK, bevel=.02)
    iso.cylinder(2.35, 2.35, h + .3, h + .32, .22, OR)


def vba2(iso):  # merekam macro
    z = alas(iso); h = lembar_sel(iso, .35, .35, z, 1.5, 2.9)
    for k in range(3):
        iso.box(.97 + k * .3, .8, h, 1.23 + k * .3, 1.17, h + .1, '#3fae6a', bevel=.01)
    iso.cylinder(2.7, 1.8, z, z + .35, .68, INK); iso.cylinder(2.7, 1.8, z + .35, z + .5, .5, '#d9d6ce'); iso.cylinder(2.7, 1.8, z + .5, z + .72, .38, RED); iso.dome(2.7, 1.8, z + .72, .38, RED, h=.16)


def vba3(iso):  # Application > Workbook > Worksheet > Range
    z = alas(iso)
    for k, (s, c) in enumerate(((1.6, INK), (1.25, GREEN), (.9, TEAL), (.45, OR))):
        iso.box(1.8 - s, 1.8 - s, z + k * .34, 1.8 + s, 1.8 + s, z + (k + 1) * .34, c, bevel=.03)


def vba4(iso):  # perulangan sel demi sel
    z = alas(iso); R = 1.15
    pts = [(1.8 + R * np.cos(a), 1.8 + R * np.sin(a)) for a in np.linspace(.35, 2 * np.pi - .15, 40)]
    pipa(iso, pts, z + .3, OR, .1)
    iso.tube((1.8 + R, 1.8 - .12, z + .3), (1.8 + R + .02, 1.8 + .38, z + .3), .28, OR, r1=0)
    for k in range(4):
        iso.box(1.5, 1.12 + k * .34, z, 1.95, 1.42 + k * .34, z + .22 + k * .2, (GREEN, TEAL, YE, OR)[k], bevel=.02)


def vba5(iso):  # UserForm
    z = alas(iso); lembar_sel(iso, 1.6, .5, z, 1.75, 2.7)
    iso.box(.7, .5, z, .85, 3.1, z + 2.0, '#f3f3f3', bevel=.02); iso.box(.85, .5, z + 1.72, .88, 3.1, z + 2.0, '#8fb8e6', bevel=0)
    for k in range(3):
        iso.box(.85, .72, z + 1.3 - k * .36, .88, 1.3, z + 1.42 - k * .36, '#8f8c85', bevel=0); iso.box(.85, 1.5, z + 1.24 - k * .36, .89, 2.85, z + 1.48 - k * .36, WH if k else YE, bevel=0)
    iso.box(.85, 2.0, z + .12, .93, 2.85, z + .38, OR, bevel=.01)


# ---------- Proyek Teknik Industri
def pti6(iso):  # lini dan stasiun kerja
    z = alas(iso)
    iso.box(1.5, .1, z, 2.2, 3.5, z + .4, INK, bevel=.03)
    for k in range(14):
        iso.box(1.54, .18 + k * .24, z + .4, 2.16, .3 + k * .24, z + .41, '#6f6c7c', bevel=0)
    for k, c in enumerate((OR, TEAL, YE)):
        iso.box(1.65, .4 + k * 1.15, z + .41, 2.05, .8 + k * 1.15, z + .8, c, bevel=.03); orang(iso, 2.85, .65 + k * 1.15, z, (TEAL, INK, OR)[k], 1.35)
        iso.box(.45, .35 + k * 1.15, z, 1.0, .95 + k * 1.15, z + (.7, .9, .8)[k], (PLUM, STEEL, GREEN)[k], bevel=.03)


def pti7(iso):  # peta kendali
    z = alas(iso)
    iso.box(.8, .25, z, .95, 3.35, z + 2.1, WH, bevel=.02)
    for y, c in ((1.72, RED), (1.1, INK), (.48, RED)):
        iso.box(.95, .35, z + y - .015, .97, 3.25, z + y + .015, c, bevel=0)
    h = (1.0, 1.3, .85, 1.25, .95, 1.92, 1.1); p = [(1.0, .5 + k * .42, z + v) for k, v in enumerate(h)]
    for a, b in zip(p, p[1:]):
        iso.tube(a, b, .03, STEEL)
    for k, a in enumerate(p):
        iso.sphere(*a, .13 if k == 5 else .085, RED if k == 5 else STEEL)
    for k in range(3):
        iso.box(2.0 + k * .02, .6 + k * .85, z, 2.6, 1.2 + k * .85, z + .55, RED if k == 1 else '#dba66f', bevel=.03)


def pti8(iso):  # tata letak lantai
    z = alas(iso)
    iso.box(.2, .2, z, 3.4, 3.4, z + .06, WH, bevel=.01); h = z + .06
    for a in ((.2, .2, 3.4, .3), (.2, .2, .3, 3.4), (1.75, .2, 1.83, 1.5), (.2, 1.95, 1.3, 2.03), (2.3, 2.1, 3.4, 2.18)):
        iso.box(a[0], a[1], h, a[2], a[3], h + .55, STEEL, bevel=.01)
    for x, y, c, t in ((.6, .6, TEAL, .5), (2.2, .6, OR, .45), (.6, 2.4, PLUM, .6), (2.5, 2.5, GREEN, .4)):
        iso.box(x, y, h, x + .75, y + .7, h + t, c, bevel=.04)
    pipa(iso, [(1.5, .95), (1.5, 1.75), (2.6, 1.75), (2.6, 1.45)], h + .05, YE, .05)


def pti9(iso):  # biaya & kelayakan investasi
    z = alas(iso)
    for k, n in enumerate((2, 4, 6, 9)):
        for i in range(n):
            iso.cylinder(2.4 - .02 * (i % 2), .55 + k * .83, z + i * .15, z + i * .15 + .13, .36, YE if i % 2 else '#f2c53a')
    kertas(iso, 1.0, 1.75, z, 1.2, 2.2, 0); pipa(iso, [(.75, .9), (1.15, 1.5), (.95, 2.0), (.6, 2.65)], z + .1, GREEN, .05)


def pti10(iso):  # satu database, banyak modul
    z = alas(iso)
    for x, y, c in ((.65, .65, OR), (2.95, .65, TEAL), (.65, 2.95, GREEN), (2.95, 2.95, STEEL)):
        pipa(iso, [(1.8, 1.8), (x, y)], z + .16, RED if c == OR else '#8f8c85', .055)
        iso.box(x - .45, y - .45, z, x + .45, y + .45, z + .7, c, bevel=.04); iso.box(x - .28, y - .28, z + .7, x + .28, y + .28, z + .73, WH, bevel=0)
    for k in range(3):
        iso.cylinder(1.8, 1.8, z + k * .42, z + k * .42 + .36, .68, YE); iso.cylinder(1.8, 1.8, z + k * .42 + .36, z + k * .42 + .42, .6, INK)
    iso.cylinder(1.8, 1.8, z + 1.2, z + 1.26, .68, '#f7d75a')


SEMUA = {k: v for k, v in list(globals().items()) if k[:-1] in ('logpem', 'iot', 'simkom', 'vba', 'pti') or k in ('pti10', 'aturan')}

if __name__ == '__main__':
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    for n in sys.argv[2:] or SEMUA:
        lepas(SEMUA[n], out / f'modul-{n}.webp', (1.8, 1.8, .7), scale=172, at=(.5, .575))
        print(n)
