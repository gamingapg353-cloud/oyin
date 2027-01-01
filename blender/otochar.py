# O't o'chirish mashinasi: old kabina, suv baki, yig'ma eshikli bo'limlar, tomida narvon va suv to'pi, moviy chaqmoq chiroqlar.
#   blender -b --factory-startup -P blender/chiqarish.py -- otochar 1 static/avto/otochar.bin
import math
import os
import sys
PAPKA = globals().get('PAPKA') or os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, PAPKA)
from umumiy import *
import umumiy

Q = globals().get('SIFAT') or 1.0
NOM = "O't o'chirish mashinasi"
ranglar('#c8141c')
mat('oqbez', '#f4f5f7', 0, .30, .05)
mat('kok', '#1f6bff', 4.5, .2, 0)
mat('kokk', '#0b2a66', .3, .08, .1)
mat('zar', '#f2b21b', .25, .35, .1)
mat('jalyuzi', '#b9c0c9', 0, .38, .8)
mat('shlang', '#d9c27a', 0, .85, 0)
mat('mis', '#c8873a', 0, .25, .9)
mat('asbob', '#9aa1ab', 0, .4, .8)
mat('qizilb', '#c8141c', 0, .35, .1)

Y0, KY, Y1, OLD_O, ORQA_O, R, SW = -3.75, -1.25, 3.75, -2.35, 1.85, .50, .31
K = Qobiq([(1.12, .46), (1.20, .66), (1.20, 1.50), (1.13, 2.42), (.96, 2.66), (0, 2.72)], [0, .10, 1.2, .16, .16, 0], Y0, KY, .24, .05, Q, egik=lambda z: .30 * silliq(1.35, 2.7, z), bo=10)
s = K.s


def otochar():
    b, o = Qurilma("O't o'char kuzov", Q), Qurilma("O't o'char oyna", Q)
    seg = max(2, round(5 * Q))
    past = .52
    # ---------- Kabina ----------
    a = [(y, s(max(past, z))) for y, z in ark(OLD_O, R, past, seg=seg)]
    o1 = yum([(-3.18, s(1.56)), (-2.50, s(1.56)), (-2.50, s(2.30)), (-2.96, s(2.30))], [.06, .05, .05, .08], seg)
    o2 = tort(-2.30, -1.48, s(1.56), s(2.30), .06)
    b.panel(K.YON, [(Y0, s(past)), *a, (KY, s(past)), (KY, K.uz), (Y0, K.uz)], 'boyoq', [o1, o2], r=0, sim=True)
    for p in (o1, o2):
        o.panel(siljit(K.YON, .016), p, 'oyna', r=0, sim=True)
        k = [V(x) for x in p]
        c = sum(k, V((0, 0))) / len(k)
        b.panel(K.YON, [tuple(c + (x - c) + (x - c).normalized() * .03) for x in k], 'gloss', [p], r=.004, d=.004, kot=.004, sim=True)
    for y0, y1 in ((-3.26, -2.42), (-2.36, -1.40)):                                        # eshik choklari va tutqichlar
        for y in (y0, y1):
            b.panel(K.YON, tort(y, y + .009, s(.72 if y > -1.6 or y < -3.2 else 1.12), s(2.40)), 'tirqish', r=0, kot=.0015, sim=True)
        b.quti((1.212, y1 - .14, 1.44), (.03, .18, .035), 'xrom', .012, 3, sim=True)
        b.quvur([(1.215, y1 + .02, 1.20), (1.255, y1 + .02, 1.24), (1.235, y1 + .02, 2.10), (1.17, y1 + .02, 2.16)], .014, 'xrom', 8, sim=True, yumaloq=.03)
    b.panel(K.YON, tort(Y0 + .22, KY, s(1.10), s(1.34)), 'oqbez', r=0, kot=.002, sim=True)        # oq va sariq yo'l
    b.panel(K.YON, tort(Y0 + .22, KY, s(1.345), s(1.40)), 'zar', r=0, kot=.002, sim=True)
    uya(b, OLD_O, R, past, 1.18, .74, seg=seg)
    a = ark(OLD_O, R, past, -.004, seg=seg)
    b.tortma([(1.195, y, z) for y, z in a], [(-.022, -.016), (.030, -.016), (.030, .020), (-.022, .020)], 'qora', tepa=(1, 0, 0), sim=True)
    b.quti((1.06, -2.98, .44), (.30, .42, .05), 'toqtemir', .012, 2, sim=True)                # zina
    b.panel(Yuza(lambda x, z: V((x, KY, z)), (0, 1, 0)), K.yuzi(0, .52), 'qizilb', r=0)
    # old yuz
    oyn = yum([(-.98, 1.50), (.98, 1.50), (.90, 2.36), (-.90, 2.36)], .09, seg)
    b.panel(K.OLD, K.yuzi(K.r0, past), 'boyoq', [oyn], r=0)
    o.panel(siljit(K.OLD, .014), oyn, 'oyna', r=0)
    b.panel(K.OLD, yum([(-1.01, 1.47), (1.01, 1.47), (.93, 2.39), (-.93, 2.39)], .11, seg), 'gloss', [oyn], r=.004, d=.004, kot=.005)
    b.panel(K.OLD, tort(-.94, .94, 1.20, 1.42, .03), 'oqbez', r=.004, d=.004, kot=.005)
    b.yozuv("YONG'IN", (0, K.OLD.P(0, 1.31).y - .020, 1.31), 'qizilb', .155, .012, 1.05, (PI / 2, 0, 0))
    b.panel(K.OLD, tort(-.50, .50, .84, 1.15, .05), 'gloss', r=.004, d=.004, kot=.006)             # niqob
    for i in range(5):
        b.quti((0, Y0 - .050, .885 + i * .055), (.92, .02, .020), 'xrom', .004, 1)
    b.aylanma([(0, .012), (.095, .010), (.105, 0)], 'zar', 24, (0, Y0 - .062, .995), 'Y')
    b.yozuv('101', (0, Y0 - .078, .995), 'qizilb', .085, .008, .14, (PI / 2, 0, 0))
    for t in (1, -1):
        b.panel(K.OLD, yum([(t * .56, .84), (t * .95, .84), (t * .95, 1.14), (t * .56, 1.14)], .05, seg), 'gloss', r=.004, d=.004, kot=.006)
        for x in (.66, .84):
            c = K.OLD.P(t * x, .99)
            b.aylanma([(.082, .0), (.082, -.016), (.072, -.018), (.064, -.008)], 'xrom', 22, tuple(c), 'Y')
            b.aylanma([(0, -.012), (.064, -.006)], 'led', 20, tuple(c), 'Y')
        c = K.OLD.P(t * .955, 1.31)
        b.quti((t * .80, Y0 - .024, 1.445), (.18, .03, .035), 'kok', .010, 2)
        # ko'zgular
        b.quvur([(t * 1.08, Y0 + .44, 2.30), (t * 1.30, Y0 + .20, 2.28), (t * 1.31, Y0 + .18, 1.66), (t * 1.17, Y0 + .30, 1.60)], .014, 'qora', 8, yumaloq=.05)
        b.quti((t * 1.33, Y0 + .17, 2.02), (.19, .09, .42), 'qora', .035, 3)
        b.quti((t * 1.33, Y0 + .218, 2.02), (.155, .006, .37), 'koz', .002, 1)
        p, q = K.OLD.P(t * .08, 1.53), K.OLD.P(t * .72, 1.62)
        b.quvur([(p.x, p.y - .020, p.z), (q.x, q.y - .024, q.z)], .009, 'qora', 6)
    yol = asbob.yum3([(-1.20, Y0 + .30, 0), (-1.16, Y0 - .02, 0), (-.80, Y0 - .15, 0), (.80, Y0 - .15, 0), (1.16, Y0 - .02, 0), (1.20, Y0 + .30, 0)], .12, seg)
    b.tortma([(p.x, p.y, 0) for p in yol], yum([(-.14, .46), (.01, .42), (.04, .50), (.04, .68), (.0, .76), (-.14, .77)], [0, .03, .03, .03, .02, 0], 3), 'oqbez')
    b.quti((0, Y0 - .200, .60), (.62, .02, .16), 'qora', .008, 2)
    for t in (1, -1):
        b.aylanma([(.055, 0), (.055, -.03), (.045, -.03), (0, -.018)], 'drl', 18, (t * .62, Y0 - .175, .60), 'Y')
    # ---------- Ko'k chaqmoq chiroqlar ----------
    b.quti((0, -2.86, 2.775), (1.86, .34, .07), 'gloss', .02, 2)
    for t in (1, -1):
        b.quti((t * .60, -2.86, 2.865), (.62, .28, .13), 'kok', .05, 3, tor=(.86, .74))
    b.quti((0, -2.86, 2.855), (.52, .24, .10), 'oqbez', .03, 2, tor=(.9, .8))
    b.quti((0, -2.99, 2.855), (.40, .012, .055), 'led', .004, 1)
    # ---------- Kuzov: bo'limlar ----------
    KY2 = KY + .07
    YN = Yuza(lambda y, z: V((1.22, y, z)), (1, 0, 0))
    qirra = [(KY2, past + .10), *[(y, max(past + .10, z)) for y, z in ark(ORQA_O, R, past + .10, .02, seg=seg)], (Y1, past + .10), (Y1, 2.50), (KY2, 2.50)]
    bolim = [(-1.08, -.20), (-.12, .86), (2.66, 3.52)]
    T1 = [tort(y0, y1, .80, 2.22, .04) for y0, y1 in bolim] + [tort(1.00, 2.54, 1.34, 2.22, .04)]
    b.panel(YN, qirra, 'boyoq', T1, r=.006, d=.02, sim=True)
    for p in T1:                                                                                   # yig'ma eshiklar
        y0, y1, z0, z1 = min(x[0] for x in p), max(x[0] for x in p), min(x[1] for x in p), max(x[1] for x in p)
        n = round((z1 - z0) / .085) if Q > .6 else 5
        kes = [(0, 0)]
        for i in range(n):
            h = (z1 - z0) / n
            kes += [(.012, i * h + h * .25), (.012, i * h + h * .75), (0, (i + 1) * h)]
        v = [(1.196 + x, y, z0 + z) for y in (y0, y1) for x, z in kes]
        m = len(kes)
        nr = []
        for _ in (0, 1):
            for i, (x, z) in enumerate(kes):
                nr.append((1, 0, -.45 if i % 3 == 1 else .45 if i % 3 == 2 else 0))
        b.qosh(v, nr, [[i, m + i, m + i + 1, i + 1] for i in range(m - 1)], 'jalyuzi', True)
        b.quti((1.222, (y0 + y1) / 2, z0 + .05), (.022, (y1 - y0) * .5, .030), 'qora', .008, 2, sim=True)
    b.panel(YN, tort(KY2, Y1, 2.28, 2.46), 'oqbez', r=0, kot=.002, sim=True)
    b.panel(YN, tort(KY2, Y1, 2.235, 2.265), 'zar', r=0, kot=.002, sim=True)
    for t in (1, -1):
        b.yozuv("O'T O'CHIRISH XIZMATI  101", (t * 1.226, 1.28, 2.37), 'qizilb', .135, .008, 3.3, (PI / 2, 0, t * PI / 2))
    for i in range(b.seg(20, 10)):                                                                  # pastdagi qizil-sariq yo'l-yo'l
        n = b.seg(20, 10)
        for y0, y1 in ((KY2 + .02, ORQA_O - .64), (ORQA_O + .64, Y1 - .02)):
            q = (y1 - y0) / n
            if i % 2 == 0:
                b.panel(YN, [(y0 + i * q, .64), (y0 + (i + 1) * q, .64), (min(y1, y0 + (i + 1.7) * q), .76), (min(y1, y0 + (i + .7) * q), .76)], 'zar', r=0, kot=.002, sim=True)
    uya(b, ORQA_O, R, past + .10, 1.20, .70, seg=seg)
    a = ark(ORQA_O, R, past + .10, -.004, seg=seg)
    b.tortma([(1.215, y, z) for y, z in a], [(-.022, -.016), (.030, -.016), (.030, .020), (-.022, .020)], 'qora', tepa=(1, 0, 0), sim=True)
    b.panel(Yuza(lambda x, y: V((x, y, 2.50)), (0, 0, 1)), [(-1.22, KY2), (1.22, KY2), (1.22, Y1), (-1.22, Y1)], 'toqtemir', r=0)
    b.panel(Yuza(lambda x, z: V((x, KY2, z)), (0, -1, 0)), [(-1.22, .62), (1.22, .62), (1.22, 2.50), (-1.22, 2.50)], 'qizilb', r=0)
    b.quti((1.17, (KY2 + Y1) / 2, 2.56), (.06, Y1 - KY2, .12), 'boyoq', .012, 2, sim=True)
    b.quti((0, 1.2, .56), (1.9, 5.0, .12), 'qora', 0)
    b.quti((.46, 0, .50), (.12, 7.0, .16), 'qora', 0, sim=True)
    for y in (-.64, .36, 3.10):                                                                      # yon chiroqlar
        b.quti((1.225, y, 2.10 if False else .70), (.02, .10, .045), 'sariq', .006, 1, sim=True)
    for y in (-.64, 3.05):
        b.quti((1.19, y, 2.655), (.10, .26, .075), 'kok', .025, 2, sim=True)
    # ---------- Orqa ----------
    OR = Yuza(lambda x, z: V((x, Y1, z)), (0, 1, 0))
    nasos = tort(-.56, .56, .86, 1.72, .04)
    b.panel(OR, tort(-1.22, 1.22, .62, 2.50, .03), 'boyoq', [nasos], r=.006, d=.02)
    b.panel(Yuza(lambda x, z: V((x, Y1 - .16, z)), (0, 1, 0)), nasos, 'asbob', r=0)
    b.quti((0, Y1 - .08, .87), (1.12, .16, .02), 'toqtemir', 0)
    for t in (1, -1):
        b.quti((t * .555, Y1 - .08, 1.29), (.02, .16, .84), 'toqtemir', 0)
        for z in (1.02,):                                                                            # suv chiqadigan og'izlar
            b.aylanma([(0, .11), (.055, .11), (.060, .10), (.060, .06), (.050, .05), (.050, -.02)], 'mis', 18, (t * .30, Y1 - .10, z), 'Y')
            b.quti((t * .30, Y1 + .015, z + .085), (.03, .03, .05), 'qizilb', .008, 1)
        for x in (.18, .42):
            b.aylanma([(0, .02), (.055, .018), (.062, 0)], 'oqbez', 18, (t * x, Y1 - .155, 1.50), 'Y')
            b.quti((t * x + .012, Y1 - .130, 1.512), (.045, .004, .007), 'qizilb', 0, 1, (0, -.7, 0))
        for i, (z, m) in enumerate(((.78, 'qizil'), (.92, 'sariq'), (1.04, 'oq'))):
            b.quti((t * 1.06, Y1 + .012, z), (.17, .03, .11), m, .014, 2)
        b.quti((t * 1.06, Y1 + .012, 2.38), (.20, .04, .11), 'kok', .018, 2)
        for i in range(5):                                                                            # orqadagi archa naqsh
            z = 1.24 + i * .20
            b.panel(OR, [(t * .66, z), (t * 1.18, z + .20), (t * 1.18, z + .30), (t * .66, z + .10)], 'zar' if i % 2 else 'oqbez', r=0, kot=.003)
    b.aylanma([(0, .06), (.030, .058), (.034, .04), (.022, .03), (.022, 0)], 'qizilb', 14, (0, Y1 - .15, 1.26), 'Y')
    b.yozuv('101', (0, Y1 + .012, 2.05), 'oqbez', .30, .012, .62, (PI / 2, 0, PI))
    b.quti((0, Y1 + .10, .56), (2.36, .20, .14), 'oqbez', .02, 2)
    b.quti((0, Y1 + .208, .56), (.62, .02, .135), 'qora', .008, 2)
    b.quvur([(-.86, Y1 + .03, .80), (-.86, Y1 + .09, .84), (-.86, Y1 + .09, 2.48), (-.86, Y1 - .10, 2.66)], .016, 'xrom', 8, yumaloq=.05)
    b.quvur([(-.60, Y1 + .03, .80), (-.60, Y1 + .09, .84), (-.60, Y1 + .09, 2.48), (-.60, Y1 - .10, 2.66)], .016, 'xrom', 8, yumaloq=.05)
    for i in range(7):
        b.quvur([(-.86, Y1 + .09, .96 + i * .25), (-.60, Y1 + .09, .96 + i * .25)], .013, 'xrom', 6)
    # ---------- Tom: narvon, shlang barabani, suv to'pi ----------
    for t in (1, -1):
        for z, w, y0, y1 in ((2.90, .36, -1.02, 4.02), (3.01, .29, -.72, 3.82)):
            b.quti((.34 + t * w, (y0 + y1) / 2, z), (.045, y1 - y0, .085), 'jalyuzi', .010, 1)
            b.quti((.34 + t * w, (y0 + y1) / 2, z + .16), (.030, y1 - y0 - .1, .030), 'jalyuzi', .006, 1)
            for i in range(b.seg(14, 7)):
                y = y0 + .16 + i * (y1 - y0 - .32) / (b.seg(14, 7) - 1)
                b.quti((.34 + t * w, y, z + .09), (.020, .020, .13), 'jalyuzi', 0)
    for z, w, y0, y1 in ((2.90, .36, -1.02, 4.02), (3.01, .29, -.72, 3.82)):
        n = b.seg(18, 9)
        for i in range(n):
            y = y0 + .12 + i * (y1 - y0 - .24) / (n - 1)
            b.quvur([(.34 - w, y, z), (.34 + w, y, z)], .016, 'jalyuzi', 6)
    for y in (-.60, 1.3, 3.2):
        b.quti((.34, y, 2.72), (.92, .09, .30), 'toqtemir', .012, 1)
    b.aylanma([(0, -.30), (.24, -.30), (.24, -.27), (.10, -.27), (.10, .27), (.24, .27), (.24, .30), (0, .30)], 'qizilb', 26, (-.66, .10, 2.80), 'X')
    for i in range(b.seg(8, 4)):
        n = b.seg(8, 4)
        b.aylanma([(.13, -.03), (.20, -.032), (.215, 0), (.20, .032), (.13, .03)], 'shlang', 22, (-.66 - .22 + i * .44 / (n - 1), .10, 2.80), 'X')
    b.aylanma([(0, .16), (.13, .15), (.15, .06), (.15, 0)], 'qizilb', 20, (-.62, 1.42, 2.52), 'Z')         # to'p
    b.quvur([(-.62, 1.42, 2.66), (-.62, 1.42, 2.90), (-.62, 1.28, 2.98), (-.62, .76, 3.10)], .055, 'qizilb', 16, yumaloq=.07)
    b.aylanma([(.050, 0), (.062, .02), (.062, .07), (.052, .09), (.040, .09)], 'mis', 18, (-.62, .745, 3.103), 'Y')
    b.quti((-.66, 2.62, 2.66), (.72, 1.30, .28), 'oqbez', .03, 2)                                        # asboblar sandig'i
    for y in (2.25, 2.99):
        b.quti((-.66, y, 2.66), (.735, .05, .29), 'qizilb', .006, 1)
    # ---------- Ichi ----------
    b.quti((0, -2.45, .86), (2.16, 2.3, .03), 'salon', 0)
    b.quti((0, Y0 + .48, 1.38), (2.02, .36, .26), 'salon', .05, 3)
    for y, xs in ((-2.72, (.62, -.62)), (-1.66, (.66, 0, -.66))):
        for x in xs:
            b.quti((x, y, 1.18), (.52, .50, .14), 'qora', .04, 2)
            b.quti((x, y + .26, 1.56), (.50, .12, .74), 'qora', .04, 2, (-.10, 0, 0))
    b.M = Matrix.Translation((.62, Y0 + .80, 1.52)) @ Matrix.Rotation(math.radians(-48), 4, 'X')
    b.quvur([(.22 * math.cos(t), .22 * math.sin(t), 0) for t in [i / 20 * math.tau for i in range(20)]], .015, 'qora', 7, True)
    b.quti((0, 0, 0), (.40, .05, .02), 'qora', .004, 1)
    b.M = Matrix.Identity(4)
    return b, o


def yasa():
    b, o = otochar()
    g1 = gildirak("O't o'char", R, SW, .30, Q, 'yuk', 'yol', old=1)
    g2 = gildirak("O't o'char orqa", R, SW, .30, Q, 'yuk', 'yol', old=0)
    return yigish(NOM, b, o, [(*g1, OLD_O, 1.00, R, 1), (g1[0], g2[1], ORQA_O, 1.00, R, 0)], Q, id='otochar', eni=2.72, osma=.7,
                  raqam_old=[.60, Y0 - .212, 0.0], raqam_orqa=[.56, Y1 + .220, 0.0])
