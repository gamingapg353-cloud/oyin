# «Karvon-uy» — ichida yashaladigan furgon: ko'tariladigan tomi, soyaboni, oshxonasi va to'shagi bor. Ko'rinishi 60-yillarcha.
#   blender -b --factory-startup -P blender/chiqarish.py -- karvon 1 static/avto/karvon.bin
import math
import os
import sys
PAPKA = globals().get('PAPKA') or os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, PAPKA)
from umumiy import *
import umumiy

Q = globals().get('SIFAT') or 1.0
NOM = 'Karvon-uy'
ranglar('#d9772b')
mat('krem', '#f7eedb', 0, .28, .05)
mat('mato', '#f4e3c1', 0, .9, 0)
mat('matoq', '#c8102e', 0, .9, 0)
mat('yogoch', '#9a6434', 0, .6, 0)
mat('yogochq', '#6e4422', 0, .6, 0)
mat('parda', '#f1d9a8', 0, .9, 0)
mat('chamadon', '#7a4a25', 0, .6, 0)
mat('koshin', '#1a7f8e', 0, .3, 0)
mat('quyosh', '#0c1c44', 0, .12, .5)
mat('gilam', '#a3182a', 0, .9, 0)
mat('choyshab', '#e8eef5', 0, .9, 0)

Y0, Y1, OLD_O, ORQA_O, R, SW = -2.55, 2.55, -1.62, 1.50, .355, .225
K = Qobiq([(.90, .30), (.985, .50), (1.00, 1.10), (.93, 1.86), (.72, 2.05), (0, 2.12)], [0, .10, .9, .14, .20, 0], Y0, Y1, .34, .26, Q,
          egik=lambda z: .34 * silliq(1.05, 2.15, z), bo=14)
s = K.s
ONG = Yuza(lambda y, z: V((-K.P(y, z).x, K.P(y, z).y, K.P(y, z).z)), (-1, 0, .2), K.YON.us, K.YON.vs, N=lambda y, z: V((-K.N(y, z).x, K.N(y, z).y, K.N(y, z).z)))


def karvon():
    b, o = Qurilma('Karvon kuzov', Q), Qurilma('Karvon oyna', Q)
    seg = max(2, round(5 * Q))
    past, bel = .36, 1.10
    # ---------- Yon: pasti bo'yoq, tepasi krem, orasida xrom chiziq ----------
    chiz = [(Y0, s(past))]
    for ox in (OLD_O, ORQA_O):
        chiz += [(y, s(max(past, z))) for y, z in ark(ox, R, past, seg=seg)]
    b.panel(K.YON, chiz + [(Y1, s(past)), (Y1, s(bel)), (Y0, s(bel))], 'boyoq', r=0, sim=True)
    oynalar = [yum([(-1.72, s(1.20)), (-.86, s(1.20)), (-.86, s(1.77)), (-1.50, s(1.77))], .07, seg), tort(-.70, .30, s(1.20), s(1.77), .09), tort(.46, 1.28, s(1.20), s(1.77), .09), tort(1.44, 2.22, s(1.20), s(1.77), .09)]
    b.panel(K.YON, tort(Y0, Y1, s(bel), K.uz), 'krem', oynalar, r=0, sim=True)
    for p in oynalar:
        o.panel(siljit(K.YON, .014), p, 'oyna', r=0, sim=True)
        k = [V(x) for x in p]
        c = sum(k, V((0, 0))) / len(k)
        b.panel(K.YON, [tuple(c + (x - c) * 1.0 + (x - c).normalized() * .032) for x in k], 'gloss', [p], r=.004, d=.004, kot=.006, sim=True)
        b.panel(K.YON, [tuple(c + (x - c) + (x - c).normalized() * .020) for x in k], 'xrom', [[tuple(c + (x - c) + (x - c).normalized() * .010) for x in k]], r=0, kot=.0075, sim=True)
    for p in oynalar[1:]:                                    # pardalar
        a, c = min(x[0] for x in p), max(x[0] for x in p)
        for y0, y1 in ((a, a + .20), (c - .20, c)):
            for i in range(3):
                y = y0 + (i + .5) * (y1 - y0) / 3
                b.quti((.875 - (.02 if i == 1 else 0), y, 1.48), (.03, (y1 - y0) / 3 - .004, .58), 'parda', .008, 1, (0, -.09, 0), sim=True)
    b.panel(K.YON, tort(Y0 + .02, Y1 - .02, s(bel) - .016, s(bel) + .016), 'xrom', r=.004, d=.004, kot=.007, sim=True)
    for y, z0, z1 in ((-.78, .42, 1.94), (-1.80, .80, 1.20), (.38, .42, 1.94)):
        b.panel(K.YON, tort(y, y + .007, s(z0), s(z1)), 'tirqish', r=0, kot=.0015, sim=True)
    b.panel(K.YON, tort(-.72, .34, s(.985), s(.997)), 'tirqish', r=0, kot=.0015, sim=True)      # surma eshik izi
    for y in (-.86, .28):
        b.quti((1.008, y - .10, .935), (.022, .15, .026), 'xrom', .010, 3, sim=True)
    for ox in (OLD_O, ORQA_O):
        uya(b, ox, R, past, .985, .62, seg=seg)
        a = ark(ox, R, past, -.004, seg=seg)
        b.tortma([(K.P(y, s(z)).x + .002, y, z) for y, z in a], [(-.016, -.010), (.016, -.010), (.016, .014), (-.016, .014)], 'krem', tepa=(1, 0, 0), sim=True)
    b.quti((0, 0, .34), (1.74, 4.6, .05), 'qora', 0)
    b.quti((.965, -.06, .375), (.05, 2.10, .05), 'xrom', .015, 2, sim=True)
    # bo'yoqqa tushirilgan adras tasmasi
    adras(b, K.YON, -1.10, 1.02, s(.60), s(.84), .30 if Q > .6 else .42, ['krem', 'matoq', 'krem', 'koshin'], kot=.002)

    # ---------- Old yuz: krem «V» va yumaloq faralar ----------
    yuz = K.yuzi(K.r0, past)
    oyn = [yum([(t * .035, 1.20), (t * .60, 1.20), (t * .55, 1.78), (t * .035, 1.78)], [.03, .09, .09, .03], seg) for t in (1, -1)]
    b.panel(K.OLD, K.yuzi(K.r0, past, bel), 'boyoq', r=0)
    b.panel(K.OLD, K.yuzi(K.r0, bel), 'krem', oyn, r=0)
    for p in oyn:
        o.panel(siljit(K.OLD, .014), p, 'oyna', r=0)
        k = [V(x) for x in p]
        c = sum(k, V((0, 0))) / len(k)
        b.panel(K.OLD, [tuple(c + (x - c) + (x - c).normalized() * .026) for x in k], 'gloss', [p], r=.004, d=.004, kot=.006)
    b.panel(K.OLD, [(-.63, bel - .004), (0, .58), (.63, bel - .004)], 'krem', r=0, kot=.002)
    for t in (1, -1):
        b.tortma([tuple(K.OLD.P(x, z) + V((0, -.004, 0))) for x, z in ((0, .575), (t * .32, .842), (t * .64, bel))], [(-.012, -.006), (.012, -.006), (.012, .006), (-.012, .006)], 'xrom', tepa=(0, -1, 0))
        c = K.OLD.P(t * .43, .80)
        b.aylanma([(.118, .01), (.122, -.018), (.108, -.030), (.096, -.020)], 'xrom', 28, tuple(c), 'Y')
        b.aylanma([(0, -.030), (.05, -.028), (.097, -.018)], 'led', 24, tuple(c), 'Y')
        c = K.OLD.P(t * .44, 1.00)
        b.aylanma([(.040, .0), (.040, -.014), (.030, -.020), (0, -.022)], 'sariq', 16, tuple(c), 'Y')
        b.quvur([(t * .93, Y0 + .62, 1.22), (t * 1.08, Y0 + .52, 1.30), (t * 1.12, Y0 + .52, 1.42)], .010, 'xrom', 8, yumaloq=.05)
        b.aylanma([(0, .03), (.075, .025), (.092, 0), (.085, -.012), (0, -.012)], 'xrom', 22, (t * 1.14, Y0 + .52, 1.46), 'Y')
        b.aylanma([(0, .0315), (.074, .027)], 'koz', 22, (t * 1.14, Y0 + .52, 1.46), 'Y')
        p, q = K.OLD.P(t * .10, 1.19), K.OLD.P(t * .48, 1.27)
        b.quvur([(p.x, p.y - .018, p.z), (q.x, q.y - .020, q.z)], .007, 'xrom', 6)
    c = K.OLD.P(0, .87)
    b.panel(K.OLD, yulduz(0, .885, .115, bur=PI / 8), 'xrom', [yulduz(0, .885, .088, bur=PI / 8)], r=0, kot=.012)
    b.panel(K.OLD, yulduz(0, .885, .060, bur=PI / 8), 'xrom', r=.003, d=.01, kot=.014)
    for y0, t, yz in ((Y0, -1, .0), (Y1, 1, .0)):            # xrom bamperlar
        yol = asbob.yum3([(-.99, y0 - t * .34, .47), (-.95, y0 + t * .04, .47), (-.5, y0 + t * .10, .47), (.5, y0 + t * .10, .47), (.95, y0 + t * .04, .47), (.99, y0 - t * .34, .47)], .12, seg)
        b.tortma([tuple(p) for p in yol], yum([(-.02, -.065), (.025, -.05), (.030, 0), (.025, .05), (-.02, .065)], [0, .02, .02, .02, 0], 2), 'krem')
        b.quti((0, y0 + t * .145, .47), (.58, .014, .125), 'qora', .006, 1)
    # ---------- Orqa yuz ----------
    oo = yum([(-.56, 1.24), (.56, 1.24), (.52, 1.76), (-.52, 1.76)], .09, seg)
    b.panel(K.ORQA, K.yuzi(K.r1, past, bel), 'boyoq', r=0)
    b.panel(K.ORQA, K.yuzi(K.r1, bel), 'krem', [oo], r=0)
    o.panel(siljit(K.ORQA, .014), oo, 'oyna', r=0)
    b.panel(K.ORQA, yum([(-.60, 1.20), (.60, 1.20), (.555, 1.80), (-.555, 1.80)], .11, seg), 'gloss', [oo], r=.004, d=.004, kot=.006)
    b.panel(K.ORQA, yum([(-.60, .58), (.60, .58), (.60, 1.03), (-.60, 1.03)], .06, seg), 'tirqish', [yum([(-.592, .588), (.592, .588), (.592, 1.022), (-.592, 1.022)], .055, seg)], r=0, kot=.0015)
    b.quti((0, Y1 + .052, .96), (.20, .03, .03), 'xrom', .010, 2)
    b.yozuv('KARVON', (0, Y1 + .042, .82), 'krem', .095, .014, .62, (PI / 2, 0, PI))
    for t in (1, -1):
        b.panel(K.ORQA, yum([(t * .645, .66), (t * .735, .66), (t * .735, .98), (t * .645, .98)], .04, seg), 'xrom', r=.006, d=.012, kot=.014)
        b.panel(K.ORQA, tort(min(t * .658, t * .722), max(t * .658, t * .722), .70, .85, .02), 'qizil', r=.004, d=.006, kot=.020)
        b.panel(K.ORQA, tort(min(t * .658, t * .722), max(t * .658, t * .722), .87, .95, .02), 'sariq', r=.004, d=.006, kot=.020)
    # zapas g'ildirak g'ilofda
    b.aylanma([(0, .16), (.25, .16), (.30, .13), (.315, .06), (.30, 0)], 'krem', 30, (0, Y1 + .030, 1.02 + .32), 'Y') if False else None
    # ---------- Tom: ochilgan to'shak, yukxona, quyosh paneli ----------
    zt = 2.10
    b.quti((0, .30, zt + .035), (1.30, 2.72, .07), 'krem', .03, 3)
    for t in (1, -1):                                        # mato devor (orqasi baland — qiya ochilgan)
        v = [(t * .60, -.98, zt + .07), (t * .60, 1.58, zt + .07), (t * .57, 1.56, zt + .74), (t * .57, -.96, zt + .16)]
        b.qosh(v, [(t, 0, .05)] * 4, [[0, 1, 2, 3]], 'mato')
        for i in range(7):
            y = -.70 + i * .36
            h = .16 + (.58) * (y + .96) / 2.52
            b.qosh([(t * .604, y, zt + .07), (t * .604, y + .14, zt + .07), (t * .574, y + .14, zt + h + .033), (t * .574, y, zt + h)], [(t, 0, .05)] * 4, [[0, 1, 2, 3]], 'matoq')
        b.quti((t * .612, .62, zt + .30), (.012, .46, .22), 'koz', .004, 1)
    b.qosh([(-.60, 1.58, zt + .07), (.60, 1.58, zt + .07), (.57, 1.56, zt + .74), (-.57, 1.56, zt + .74)], [(0, 1, 0)] * 4, [[0, 1, 2, 3]], 'mato')
    b.qosh([(-.60, -.98, zt + .07), (.60, -.98, zt + .07), (.57, -.96, zt + .16), (-.57, -.96, zt + .16)], [(0, -1, 0)] * 4, [[0, 1, 2, 3]], 'mato')
    b.quti((0, .30, zt + .50), (1.34, 2.74, .075), 'krem', .035, 3, (.225, 0, 0))
    b.quti((0, .30, zt + .545), (1.00, 1.75, .022), 'quyosh', .006, 1, (.225, 0, 0))
    for i in range(1, 6):
        b.quti((0, .30 - .87 + i * .29, zt + .5585 + (i - 3) * .29 * math.tan(.225)), (1.00, .008, .004), 'temir', 0, 1, (.225, 0, 0))
    # old tomondagi yukxona: chamadonlar va gilam
    for t in (1, -1):
        b.quvur([(t * .62, -1.10, zt - .01), (t * .62, -1.12, zt + .13), (t * .62, -1.96, zt + .07), (t * .62, -1.98, zt - .06)], .014, 'xrom', 8, yumaloq=.05)
    for y, z in ((-1.14, .125), (-1.55, .098), (-1.95, .070)):
        b.quvur([(-.62, y, zt + z), (.62, y, zt + z)], .011, 'xrom', 8)
    b.quti((.28, -1.56, zt + .22), (.50, .62, .20), 'chamadon', .03, 3, (-.06, 0, .05))
    b.quti((.28, -1.56, zt + .328), (.12, .66, .012), 'krem', .003, 1, (-.06, 0, .05))
    b.quti((-.30, -1.66, zt + .19), (.52, .40, .16), 'koshin', .03, 3, (-.06, 0, -.04))
    b.aylanma([(0, -.33), (.085, -.33), (.088, -.32), (.088, .32), (.085, .33), (0, .33)], 'gilam', 18, (-.30, -1.30, zt + .20), 'X')
    for x in (-.52, -.08):
        b.aylanma([(.091, -.015), (.094, 0), (.091, .015)], 'krem', 18, (x, -1.30, zt + .20), 'X')
    # o'ng tomondagi yig'ilgan soyabon va zina
    b.quvur([(-.985, -.62, 1.985), (-.985, 1.85, 1.985)], .058, 'mato', 14)
    for i in range(6):
        b.aylanma([(.0600, -.10), (.0605, .10)], 'matoq', 14, (-.985, -.40 + i * .41, 1.985), 'Y')
    for y in (-.62, 1.85):
        b.quti((-.96, y, 1.985), (.14, .04, .14), 'xrom', .012, 2)
    for x in (-.60, -.30):
        b.quvur([(x, Y1 + .05, .62), (x, Y1 + .09, 1.20), (x, Y1 - .03, 2.02), (x, Y1 - .28, 2.12)], .012, 'xrom', 8, yumaloq=.10)
    for i in range(6):
        b.quvur([(-.60, Y1 + .088 - (.0 if i < 4 else .05 * (i - 3)), .72 + i * .24), (-.30, Y1 + .088 - (.0 if i < 4 else .05 * (i - 3)), .72 + i * .24)], .010, 'xrom', 6)

    # ---------- Ichi ----------
    b.quti((0, 0, .46), (1.76, 4.9, .03), 'yogochq', 0)
    b.quti((0, .55, .480), (.72, 1.5, .012), 'gilam', 0)
    b.quti((0, Y0 + .62, 1.02), (1.52, .30, .22), 'krem', .05, 3)
    for x in (.42, -.42):
        b.quti((x, -1.38, .74), (.52, .50, .18), 'koshin', .05, 3)
        b.quti((x, -1.10, 1.10), (.50, .13, .66), 'koshin', .05, 3, (-.16, 0, 0))
    b.M = Matrix.Translation((.42, Y0 + .88, 1.16)) @ Matrix.Rotation(math.radians(-52), 4, 'X')
    b.quvur([(.20 * math.cos(t), .20 * math.sin(t), 0) for t in [i / 22 * math.tau for i in range(22)]], .011, 'krem', 7, True)
    b.quti((0, 0, 0), (.38, .035, .014), 'xrom', .004, 1)
    b.M = Matrix.Identity(4)
    b.quti((.66, .22, .78), (.42, 1.30, .62), 'yogoch', .01, 1)                      # oshxona
    b.quti((.66, .22, 1.10), (.45, 1.34, .035), 'krem', .008, 1)
    for y in (-.10, .16):
        b.aylanma([(.085, 0), (.085, .012), (.060, .014), (.055, 0)], 'qora', 16, (.66, y, 1.12), 'Z')
    b.aylanma([(0, .10), (.05, .10), (.085, .07), (.09, .0), (0, 0)], 'matoq', 16, (.66, -.10, 1.135), 'Z')     # choynak
    b.quti((.62, 1.62, .68), (.50, 1.35, .42), 'yogoch', .01, 1)
    b.quti((0, 1.72, .92), (1.60, 1.30, .14), 'choyshab', .05, 3)                     # to'shak
    b.quti((-.42, 2.15, 1.04), (.55, .34, .12), 'krem', .05, 3)
    b.quti((.42, 2.15, 1.04), (.55, .34, .12), 'krem', .05, 3)
    b.quti((0, 1.36, 1.00), (1.62, .56, .03), 'gilam', .012, 2)
    return b, o


def yasa():
    b, o = karvon()
    g1 = gildirak('Karvon', R, SW, .215, Q, 'gumbaz', 'yol', old=1, halqa='oq')
    g2 = gildirak('Karvon orqa', R, SW, .215, Q, 'gumbaz', 'yol', old=0, halqa='oq')
    return yigish(NOM, b, o, [(*g1, OLD_O, .82, R, 1), (g1[0], g2[1], ORQA_O, .82, R, 0)], Q, id='karvon', eni=2.10, osma=.9,
                  raqam_old=[.47, Y0 - .154, 0.0], raqam_orqa=[.47, Y1 + .154, 0.0])
