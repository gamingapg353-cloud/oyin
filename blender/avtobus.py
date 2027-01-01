# «Ipak yo'li» — o'zbekcha shahar avtobusi: yonida adras tasmasi, tomi chetida va orqasida girih yulduzlari.
#   blender -b --factory-startup -P blender/chiqarish.py -- avtobus 1 static/avto/ipak.bin
import math
import os
import sys
PAPKA = globals().get('PAPKA') or os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, PAPKA)
from umumiy import *
import umumiy

Q = globals().get('SIFAT') or 1.0
NOM = "Ipak yo'li avtobusi"
ranglar('#0e9aa7')
mat('krem', '#f6ead2', 0, .35, 0)
mat('anor', '#c8102e', 0, .35, 0)
mat('zar', '#f2b21b', 0, .3, .25)
mat('lojuvard', '#1b2f7d', 0, .35, 0)
mat('tablo', '#ffb52e', 2.6, .4, 0)
mat('orindiq', '#0f6d78', 0, .8, 0)
mat('tutqich', '#f2b21b', 0, .4, 0)

Y0, Y1, OLD_O, ORQA_O, R, SW = -5.2, 5.2, -2.85, 2.35, .47, .29
K = Qobiq([(1.17, .33), (1.25, .55), (1.25, 2.52), (1.16, 2.93), (0, 3.06)], [0, .10, .5, .16, 0], Y0, Y1, .30, .22, Q, egik=lambda z: .26 * silliq(1.05, 3.05, z), bo=16)
s = K.s


def avtobus():
    b, o = Qurilma('Ipak kuzov', Q), Qurilma('Ipak oyna', Q)
    seg = max(2, round(5 * Q))
    # ---------- Yon va tom ----------
    past = .40
    chiz = [(Y0, s(past))]
    for ox in (OLD_O, ORQA_O):
        chiz += [(y, s(max(past, z))) for y, z in ark(ox, R, past, seg=seg)]
    chiz += [(Y1, s(past)), (Y1, K.uz), (Y0, K.uz)]
    lenta = tort(-4.55, 4.72, s(1.36), s(2.42), .09)
    b.panel(K.YON, chiz, 'boyoq', [lenta], r=0, sim=True)
    oynalar = [tort(y, y + w - .07, s(1.43), s(2.35), .06) for y, w in [(-4.48, 1.05), *[(-3.43 + i * 1.34, 1.34) for i in range(6)]]]
    b.panel(siljit(K.YON, .012), lenta, 'gloss', oynalar, r=0, sim=True)
    for p in oynalar:
        o.panel(siljit(K.YON, .018), p, 'oyna', r=0, sim=True)
    for y in (-3.43 + 1.34, -3.43 + 1.34 * 3, -3.43 + 1.34 * 5):      # ochiladigan fortochkalar
        b.panel(K.YON, tort(y + .04, y + 1.19, s(2.02), s(2.045)), 'gloss', r=0, kot=-.004, sim=True)
    uch = [(OLD_O, .40), (ORQA_O, .40)]
    for ox, p in uch:
        uya(b, ox, R, p, 1.235, .84, seg=seg)
        a = ark(ox, R, p, -.006, seg=seg)
        b.tortma([(K.P(y, s(max(p, z))).x + .004, y, z) for y, z in a], [(-.018, -.012), (.018, -.012), (.018, .012), (-.018, .012)], 'gloss', tepa=(1, 0, 0), sim=True)
    b.quti((0, 0, .37), (2.24, 9.7, .05), 'qora', 0)
    # pastki qoramtir etak va panel choklari
    for y0, y1 in ((Y0 + .22, OLD_O - .60), (OLD_O + .60, ORQA_O - .60), (ORQA_O + .60, Y1 - .18)):
        b.panel(K.YON, tort(y0, y1, s(past), s(.50)), 'plastik', r=0, kot=.003, sim=True)
    for y in (-1.6, -.35, .9, 3.35, 4.3):
        b.panel(K.YON, tort(y, y + .007, s(.51), s(1.0)), 'tirqish', r=0, kot=.0015, sim=True)
    # ---------- Naqshlar ----------
    sz0, sz1 = s(1.045), s(1.325)
    b.panel(K.YON, tort(Y0 + .30, Y1 - .22, sz0, sz1), 'lojuvard', r=0, kot=.002, sim=True)
    adras(b, K.YON, Y0 + .32, Y1 - .24, sz0 + .025, sz1 - .025, .36 if Q > .6 else .55, ['krem', 'anor', 'zar', 'lojuvard'], kot=.0035)
    for z in (1.045, 1.325):
        b.panel(K.YON, tort(Y0 + .30, Y1 - .22, s(z) - .011, s(z) + .011), 'zar', r=0, kot=.0085, sim=True)
    zs = s(2.52)
    b.panel(K.YON, tort(Y0 + .28, Y1 - .20, zs - .012, zs + .006), 'zar', r=0, kot=.002, sim=True)
    n = 22 if Q > .6 else 14
    for i in range(n):                                       # tom chetidagi girih yulduzlari
        y = -4.72 + i * 9.46 / (n - 1)
        b.panel(K.YON, yulduz(y, zs + .125, .088, bur=PI / 8), 'zar', r=0, kot=.002, sim=True)
        b.panel(K.YON, yulduz(y, zs + .125, .056, bur=PI / 8), 'krem', r=0, kot=.0035, sim=True)
        if i < n - 1:
            c = y + 4.73 / (n - 1)
            b.panel(K.YON, [(c - .05, zs + .125), (c, zs + .085), (c + .05, zs + .125), (c, zs + .165)], 'krem', r=0, kot=.002, sim=True)
    b.panel(K.YON, tort(Y0 + .28, Y1 - .20, zs + .235, zs + .250), 'zar', r=0, kot=.002, sim=True)
    for t in (1, -1):
        b.yozuv("IPAK  YO'LI", (t * 1.250, -.28 if t > 0 else 1.13, .76), 'krem', .25 if t > 0 else .17, .012, 2.5 if t > 0 else 1.15, (PI / 2, 0, t * PI / 2))
        b.yozuv("TOSHKENT", (t * 1.250, 3.88, .76), 'krem', .13, .010, .95, (PI / 2, 0, t * PI / 2))

    # ---------- Old yuz ----------
    yuz = K.yuzi(K.r0, .40)
    oyn = yum([(-.955, 1.17), (.955, 1.17), (.955, 2.50), (-.955, 2.50)], .10, seg)
    b.panel(K.OLD, yuz, 'boyoq', [oyn], r=0)
    o.panel(siljit(K.OLD, .012), oyn, 'oyna', r=0)
    b.panel(siljit(K.OLD, .006), oyn, 'gloss', [yum([(-.90, 1.235), (.90, 1.235), (.90, 2.44), (-.90, 2.44)], .08, seg)], r=0)
    b.panel(K.YON, yum([(Y0 + .005, s(1.17)), (Y0 + .46, s(1.17)), (Y0 + .46, s(2.50)), (Y0 + .005, s(2.50))], [0, .10, .10, 0], seg), 'gloss', r=0, kot=.002, sim=True)   # oyna burchakka o'tib ketgandek
    b.panel(K.OLD, yum([(-.93, 2.555), (.93, 2.555), (.90, 2.815), (-.90, 2.815)], .05, seg), 'gloss', r=.004, d=.004, kot=.006)
    b.yozuv("CHORSU - REGISTON", (0, K.OLD.P(0, 2.685).y - .010, 2.685), 'tablo', .125, .010, 1.60, (PI / 2 - .13, 0, 0))
    for x0, x1 in ((-.80, .05), (.05, .80)):                 # oyna artgichlar
        p, q = K.OLD.P(x0, 1.21), K.OLD.P(x1 - .12, 1.33)
        b.quvur([(p.x, p.y - .02, p.z), (q.x, q.y - .024, q.z)], .009, 'qora', 6)
    for t in (1, -1):                                        # faralar: yumaloq burchakli qora uyacha, ikkita linza, yorug'lik chizig'i
        f = yum([(t * .50, .66), (t * .945, .66), (t * .945, .93), (t * .58, .93)], .05, seg)
        b.panel(K.OLD, f, 'gloss', r=.004, d=.004, kot=.005)
        for x in (.66, .83):
            c = K.OLD.P(t * x, .785)
            b.aylanma([(.066, .004), (.066, -.014), (.058, -.014), (.052, -.006)], 'xrom', 20, (c.x, c.y, c.z), 'Y')
            b.aylanma([(0, -.010), (.030, -.009), (.052, -.005)], 'led', 18, (c.x, c.y, c.z), 'Y')
        b.panel(K.OLD, tort(min(t * .56, t * .93), max(t * .56, t * .93), .885, .910), 'drl', r=0, kot=.012)
        b.panel(K.YON if t > 0 else Yuza(lambda y, z: V((-K.P(y, z).x, K.P(y, z).y, K.P(y, z).z)), (-1, 0, .2), K.YON.us, K.YON.vs, N=lambda y, z: V((-K.N(y, z).x, K.N(y, z).y, K.N(y, z).z))), tort(Y0 + .06, Y0 + .20, s(.70), s(.90), .03), 'sariq', r=0, kot=.006)
        # ko'zgular — "quloq"
        b.quvur([(t * 1.02, Y0 + .30, 2.62), (t * 1.20, Y0 - .10, 2.66), (t * 1.34, Y0 - .16, 2.52)], .022, 'gloss', 8, yumaloq=.10)
        b.quti((t * 1.36, Y0 - .15, 2.28), (.20, .10, .42), 'gloss', .05, 3)
        b.quti((t * 1.36, Y0 - .096, 2.28), (.155, .006, .36), 'koz', .002, 1)
    b.panel(K.OLD, tort(-.46, .46, .70, .92, .05), 'gloss', r=.004, d=.004, kot=.005)      # niqob: girih panjara
    for i in range(5):
        b.panel(K.OLD, yulduz(-.34 + i * .17, .81, .078, bur=PI / 8), 'xrom', [yulduz(-.34 + i * .17, .81, .056, bur=PI / 8)], r=0, kot=.010)
    b.panel(K.OLD, yuzi_kes(.40, .60), 'plastik', r=0, kot=.006)
    b.quti((0, Y0 - .075, .505), (.60, .02, .15), 'qora', .008, 2)
    adras(b, K.OLD, -.94, .94, .985, 1.125, .235, ['krem', 'anor', 'zar', 'lojuvard'], kot=.003, sim=False)

    # ---------- Orqa yuz ----------
    oo = yum([(-.80, 1.62), (.80, 1.62), (.76, 2.42), (-.76, 2.42)], .10, seg)
    b.panel(K.ORQA, K.yuzi(K.r1, .40), 'boyoq', [oo], r=0)
    o.panel(siljit(K.ORQA, .012), oo, 'oyna', r=0)
    b.panel(K.ORQA, yum([(-.86, 1.56), (.86, 1.56), (.82, 2.48), (-.82, 2.48)], .13, seg), 'gloss', [oo], r=0, kot=.003)
    b.panel(K.ORQA, tort(-.72, .72, .62, 1.10, .04), 'plastik', r=.004, d=.004, kot=.004)          # motor panjarasi
    for i in range(7):
        b.quti((0, Y1 + .034, .675 + i * .062), (1.36, .016, .022), 'qora', 0)
    for i, (u, r) in enumerate(((0, .15), (-.34, .10), (.34, .10), (-.58, .07), (.58, .07))):      # girih
        b.panel(K.ORQA, yulduz(u, 1.335, r, bur=PI / 8), 'zar', r=0, kot=.003)
        b.panel(K.ORQA, yulduz(u, 1.335, r * .72, bur=PI / 8), 'krem', r=0, kot=.0045)
        b.panel(K.ORQA, yulduz(u, 1.335, r * .42, bur=PI / 8), 'anor', r=0, kot=.006)
    b.yozuv("XUSH KELIBSIZ!", (0, Y1 + .034, 2.62), 'krem', .13, .016, 1.35, (PI / 2, 0, PI))
    for t in (1, -1):
        for z, m, h in ((.78, 'qizil', .17), (.97, 'sariq', .11), (1.10, 'oq', .09)):
            b.panel(K.ORQA, tort(min(t * .84, t * .97), max(t * .84, t * .97), z - h / 2, z + h / 2, .025), m, r=.005, d=.008, kot=.010)
        b.panel(K.ORQA, tort(min(t * .88, t * .96), max(t * .88, t * .96), 2.50, 2.60, .02), 'qizil', r=0, kot=.006)
    b.quti((0, Y1 + .045, .50), (2.02, .07, .17), 'plastik', .02, 2)
    b.quti((0, Y1 + .078, .505), (.60, .02, .15), 'qora', .008, 2)

    # ---------- Eshiklar (o'ng tomonda: -X) ----------
    ONG = Yuza(lambda y, z: V((-K.P(y, z).x, K.P(y, z).y, K.P(y, z).z)), (-1, 0, .2), K.YON.us, K.YON.vs, N=lambda y, z: V((-K.N(y, z).x, K.N(y, z).y, K.N(y, z).z)))
    for y in (-4.62, -.72, 3.25):
        b.panel(ONG, tort(y - .02, y + 1.20, s(.42), s(2.46), .05), 'gloss', r=.004, d=.004, kot=.010)
        for k in (0, 1):
            b.panel(ONG, tort(y + .05 + k * .58, y + .56 + k * .58, s(.52), s(2.36), .06), 'koz', r=0, kot=.0115)
            b.quvur([(-1.285, y + .50 + k * .18, .95), (-1.285, y + .50 + k * .18, 1.75)], .014, 'tutqich', 8)
        b.panel(ONG, tort(y + .575, y + .605, s(.44), s(2.44)), 'tirqish', r=0, kot=.0125)

    # ---------- Tom ----------
    b.quti((0, -2.6, 3.10), (1.50, 1.9, .17), 'oq', .06, 3, tor=(.90, .93))
    b.quti((0, 2.9, 3.10), (1.50, 1.5, .15), 'oq', .06, 3, tor=(.90, .93))
    for y in (-3.1, -2.1, 2.9):
        b.aylanma([(.26, 0), (.26, .025), (.235, .03), (0, .03)], 'plastik', 22, (0, y, 3.17), 'Z')
    for y in (-.6, 1.1):
        b.quti((0, y, 3.075), (.72, .72, .06), 'plastik', .03, 2)

    # ---------- Ichi ----------
    b.quti((0, .1, .62), (2.30, 9.6, .03), 'salon', 0)
    for i in range(9):
        y = -2.95 + i * .84
        for x in (.72, -.72):
            if x < 0 and (i in (3, 8)):                       # o'rta va orqa eshik oldi bo'sh
                continue
            b.quti((x, y, .98), (.92, .42, .10), 'orindiq', .03, 2)
            b.quti((x, y + .22, 1.33), (.92, .09, .66), 'orindiq', .03, 2, (-.10, 0, 0))
            b.quti((x, y, .80), (.50, .30, .30), 'salon', 0)
    for x in (.42, -.42):
        b.quvur([(x, -3.2, 2.52), (x, 4.6, 2.52)], .018, 'tutqich', 8)
        for y in (-2.0, .3, 2.6):
            b.quvur([(x, y, .64), (x, y, 2.52)], .016, 'tutqich', 8)
    b.quti((0, Y0 + .62, 1.02), (1.95, .42, .28), 'salon', .06, 2)
    b.quti((.62, Y0 + 1.25, 1.02), (.50, .50, .12), 'orindiq', .04, 2)
    b.quti((.62, Y0 + 1.50, 1.42), (.48, .11, .78), 'orindiq', .04, 2, (-.10, 0, 0))
    b.M = Matrix.Translation((.62, Y0 + .88, 1.27)) @ Matrix.Rotation(math.radians(-40), 4, 'X')
    b.quvur([(.24 * math.cos(t), .24 * math.sin(t), 0) for t in [i / 20 * math.tau for i in range(20)]], .016, 'qora', 7, True)
    b.quti((0, 0, 0), (.44, .05, .02), 'qora', .004, 1)
    b.M = Matrix.Identity(4)
    return b, o


def yuzi_kes(a, c):
    return K.yuzi(K.r0, a, c)


def yasa():
    b, o = avtobus()
    g1 = gildirak('Ipak', R, SW, .285, Q, 'yuk', 'yol', old=1)
    g2 = gildirak('Ipak orqa', R, SW, .285, Q, 'yuk', 'yol', old=0)
    return yigish(NOM, b, o, [(*g1, OLD_O, 1.07, R, 1), (g1[0], g2[1], ORQA_O, 1.07, R, 0)], Q, id='ipak', eni=2.66, osma=.55,
                  raqam_old=[.505, Y0 - .087, 0.0], raqam_orqa=[.505, Y1 + .090, 0.0])
