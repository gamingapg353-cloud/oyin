# «Lochin 4x4» — Mahalla uchun yo'ltanlamas pikap. Shakli o'zimizniki.
#   Ochiq Blender'da:  Scripting oynasida shu faylni ochib, Run bosing — yangi «Lochin 4x4» sahnasida paydo bo'ladi.
#   Orqa fonda:        blender -b -P blender/lochin.py -- [aniqligi 0.4..1]
# O'yin fayliga blender/chiqarish.py aylantiradi.
import math
import os
import sys
import bpy
from mathutils import Matrix, Vector

PAPKA = globals().get('PAPKA') or os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, PAPKA)
import importlib
import asbob
importlib.reload(asbob)
from asbob import Profil, Qurilma, V, Yuza, mat, oraliq, silliq, soyala, yum

NOM = 'Lochin Sport' if globals().get('SPORT') else 'Lochin 4x4'
Q = globals().get('SIFAT') or (float(sys.argv[sys.argv.index('--') + 1]) if '--' in sys.argv and len(sys.argv) > sys.argv.index('--') + 1 else 1.0)
SPORT = globals().get('SPORT', False)       # blender/lochin_sport.py: past osma, yo'l shinasi, kapotda havo olgich, dumida qanot
asbob.BOYOQ = '#1746d1' if SPORT else '#ea580c'

mat('boyoq', '#ffffff', 0, .24, .25, 1)
mat('plastik', '#17191d', 0, .72, 0)
mat('gloss', '#08090c', 0, .12, .1)
mat('qora', '#07080b', 0, .55, .1)
mat('tirqish', '#030304', 0, .9, 0)
mat('toqtemir', '#2a2d33', 0, .38, .75)
mat('temir', '#8d949f', 0, .32, .9)
mat('xrom', '#c3c9d2', 0, .13, .95)
mat('koz', '#39424d', 0, .03, 1)
mat('salon', '#0c0d10', 0, .8, 0)
mat('charm', '#6b3f22', 0, .55, 0)
mat('tikuv', '#22252b', 0, .6, 0)
mat('shina', '#0d0e10', 0, .92, 0)
mat('disk', '#7f8691', 0, .28, .85)
mat('diskqora', '#101216', 0, .3, .5)
mat('tormozdisk', '#4a4e55', 0, .42, .8)
mat('support', '#c4161c', 0, .3, .2)
mat('ilgak', '#ea580c', 0, .4, .1)
mat('oq', '#dfe3e8', 0, .3, .1)
mat('led', '#f2f7ff', 6, .3, 0)
mat('drl', '#eaf3ff', 3.2, .3, 0)
mat('linza', '#8f9aa8', 0, .08, .7)
mat('sariq', '#ff8a14', 1.1, .2, 0)
mat('qizil', '#ff1226', 3.6, .3, tormoz=1)
mat('qizilk', '#5a0610', .35, .08, .1)
mat('ekran', '#1d6fa5', .9, .2, 0)
mat('oyna', '#07090c', 0, .03, .1, tiniq=.50)
mat('shisha', '#c8d4e2', 0, .02, 0, tiniq=.07)
mat('tutun', '#0c0d10', 0, .04, 0, tiniq=.45)

OLD, ORQA, R = -1.60, 1.66, (.395 if SPORT else .415)          # o'qlarning joyi va g'ildirak radiusi
WX, SW = .865, .30                         # g'ildirak o'rtasi va eni

# ---------------- Yon sirt: pastdan yuqoriga, yelkadan ichkariga buriladi ----------------
C = Profil([(.905, .48), (.948, .64), (.952, .955), (.932, 1.085), (.76, 1.098)], [0, .30, .16, .045, 0], max(2, round(5 * Q)))


def yon_dx(y):
    return -.060 * silliq(0, 1, (-1.75 - y) / .72) - .012 * silliq(0, 1, (y - 1.9) / .6)


YS = oraliq(-2.5, 2.5, max(8, round(26 * Q)))
SIDE = Yuza(lambda y, s: V((C(s)[0].x + yon_dx(y), y, C(s)[0].y)), (1, 0, 0), YS, C.s[1:-1],
            N=lambda y, s: V((C(s)[1].x, -(yon_dx(y + .01) - yon_dx(y - .01)) / .02 * C(s)[1].x, C(s)[1].y)).normalized())
z2s = C.z_da
ST = C.uz                                  # yuqori ichki qirra


def ark(o, k=0.0, past=.50, past2=None):
    """G'ildirak ustidagi kesik: old pastdan orqa pastgacha. k — kattalashtirish."""
    p = [(o - .575 - k, past), (o - .47 - k, .80), (o - .33 - k * .5, .93 + k), (o + .33 + k * .5, .93 + k), (o + .47 + k, .80), (o + .575 + k, past if past2 is None else past2)]
    return yum(p, [0, .16, .16, .16, .16, 0], max(2, round(5 * Q)), False)


def ys(p):
    return [(y, z2s(z)) for y, z in p]


def lochin():
    b = Qurilma('Lochin kuzov', Q)
    o = Qurilma('Lochin oyna', Q)
    kit = Qurilma('Lochin kit', Q)
    qanot = Qurilma('Lochin spoyler', Q)

    # ---------- Yon panellar ----------
    a = ark(OLD, 0, .74, .50)
    b.panel(SIDE, [(-2.400, z2s(.76)), *ys([(p[0], max(p[1], .50)) for p in a]), (-.945, z2s(.50)), (-.945, ST), (-2.400, ST)], 'boyoq', r=.010, d=.05, sim=True)
    b.panel(SIDE, yum([(-.937, z2s(.50)), (.137, z2s(.50)), (.137, ST), (-.937, ST)], [.05, .02, 0, 0], 3), 'boyoq', r=.007, d=.05, sim=True)
    b.panel(SIDE, yum([(.145, z2s(.50)), (.985, z2s(.50)), (1.035, z2s(.66)), (1.035, ST), (.145, ST)], [.02, .08, .05, 0, 0], 3), 'boyoq', r=.007, d=.05, sim=True)
    a = ark(ORQA, 0, .50, .60)
    b.panel(SIDE, [(1.065, z2s(.50)), *ys(a), (2.395, z2s(.60)), (2.395, ST), (1.065, ST)], 'boyoq', r=.010, d=.05, sim=True)
    # orqasi — tirqishdan qorong'i ko'rinsin
    b.panel(Yuza(lambda y, s: V((C(s)[0].x + yon_dx(y) - .035, y, C(s)[0].y - .02)), (1, 0, 0), YS, C.s[1:-1]), [(-1.0, z2s(.5)), (1.08, z2s(.5)), (1.08, ST - .02), (-1.0, ST - .02)], 'tirqish', r=0, sim=True)
    # eshik pastidagi o'yiq chiziq va himoya taxtasi
    for y0, y1 in ((-.90, .10), (.182, .955)):
        b.panel(SIDE, yum([(y0, z2s(.565)), (y1, z2s(.565)), (y1, z2s(.645)), (y0, z2s(.645))], .02, 3), 'plastik', r=.008, d=.012, kot=.014, sim=True)

    # ---------- Ostona va zinapoya ----------
    b.quti((.86, .03, .43), (.13, 2.10, .13), 'plastik', .02, 2, sim=True)
    if SPORT:                                                                          # past yubka
        b.tortma([(.955, -1.02, .44), (.955, 1.06, .44)], yum([(-.05, -.09), (.05, -.085), (.062, -.03), (.02, .06), (-.05, .07)], [0, .015, .02, .02, 0], 3), 'boyoq', sim=True)
        b.quti((.985, .02, .350), (.11, 2.06, .018), 'gloss', .006, 2, sim=True)
    else:
        b.quti((.975, .03, .405), (.15, 1.86, .045), 'plastik', .018, 3, sim=True)
    for i in range(0 if SPORT else b.seg(16, 5)):
        b.quti((.98, -.80 + i * 1.66 / (b.seg(16, 5) - 1), .430), (.10, .035, .010), 'toqtemir', .003, 1, sim=True)

    # ---------- Kapot ----------
    K = Profil([(-2.468, .985), (-2.452, 1.112), (-1.7, 1.138), (-.985, 1.160)], [0, .045, 1.5, 0], b.seg(5, 2))

    def kapot(x, t):
        p, _ = K(t)
        k = (x / .78) ** 2
        old = silliq(0, 1, (p.x + 2.44) / .5)
        return V((x, p.x + .014 * k * (1 - old), p.y - .010 * k + .020 * (1 - silliq(.33, .43, abs(x))) * silliq(0, 1, (p.x + 2.40) / .30)))

    xs = sorted({s * x for s in (1, -1) for x in ([0, .15, .30, .33, .36, .38, .40, .43, .46, .60, .72] if Q > .6 else [0, .33, .38, .43, .60])})
    KAP = Yuza(kapot, (0, -.2, 1), xs, K.s[1:-1] + oraliq(.2, K.uz, b.seg(12, 5)))
    chet = [(.752 + yon_dx(K(t)[0].x), t) for t in oraliq(0, K.uz, 14)]                     # qanotning ichki qirrasi bo'ylab
    b.panel(KAP, yum([*chet, *[(-x, t) for x, t in chet[::-1]]], [.02, *[0] * 28, .02], 3), 'boyoq', r=.010, d=.04)
    # kapotdagi havo tirqishlari
    for s in (1, -1):
        p = yum([(s * .215 - .10, 1.02), (s * .215 + .10, 1.02), (s * .215 + .08, 1.16), (s * .215 - .08, 1.16)], .02, 3)
        b.panel(KAP, p, 'plastik', r=.004, d=.004, kot=.005)
        for i in range(4):
            q = 1.040 + i * .029
            b.panel(KAP, [(s * .215 - .078, q), (s * .215 + .078, q), (s * .215 + .078, q + .013), (s * .215 - .078, q + .013)], 'tirqish', r=0, kot=.0065)

    # ---------- Old yuz: niqob, chiroqlar, panjara ----------
    old = Yuza(lambda x, z: V((x, -2.478 + .016 * (x / .78) ** 2 + .035 * (z - .74), z)), (0, -1, 0), oraliq(-.9, .9, b.seg(16, 6)))
    fara = lambda s, k=0: yum([(s * .485 - s * k, .800 - k), (s * .845 + s * k, .800 - k), (s * .845 + s * k, .955 + k), (s * .485 - s * k, .955 + k)], .045 + k * .5, b.seg(5, 2))
    panj = yum([(-.435, .795), (.435, .795), (.435, .960), (-.435, .960)], .03, b.seg(4, 2))
    b.panel(old, yum([(-.884, .735), (.884, .735), (.866, 1.078), (.712, 1.084), (.712, .978), (-.712, .978), (-.712, 1.084), (-.866, 1.078)], [.02, .02, .03, .010, .010, .010, .010, .03], 3), 'gloss', [fara(1), fara(-1), panj], r=.006, d=.045)
    chuqur = lambda d: Yuza(lambda x, z: old.P(x, z) + V((0, d, 0)), (0, -1, 0), old.us)
    b.panel(chuqur(.044), fara(1, .01), 'qora', r=0)
    b.panel(chuqur(.044), fara(-1, .01), 'qora', r=0)
    b.panel(chuqur(.075), [(-.45, .78), (.45, .78), (.45, .97), (-.45, .97)], 'tirqish', r=0)
    for i in range(b.seg(9, 4)):              # panjara to'ri
        n = b.seg(9, 4)
        b.quti((0, old.P(0, .88).y + .058, .805 + i * .146 / (n - 1)), (.86, .012, .006), 'qora', 0)
    for i in range(b.seg(25, 9)):
        n = b.seg(25, 9)
        b.quti((-.42 + i * .84 / (n - 1), old.P(0, .88).y + .062, .877), (.006, .010, .16), 'qora', 0)
    b.yozuv('LOCHIN', (0, old.P(0, .877).y + .012, .877), 'oq', .092, .030, .74, (math.pi / 2, 0, 0))
    for s in (1, -1):
        # yorug'lik halqasi, ikkita linza va burilish chirog'i
        f = fara(s, -.014)
        b.tortma([tuple(old.P(x, z) + V((0, .022, 0))) for x, z in f], [(-.0075, -.008), (.0075, -.008), (.0075, .008), (-.0075, .008)], 'drl', True, (0, -1, 0))
        for x in (.585, .705):
            c = old.P(s * x, .877)
            b.aylanma([(.050, .034), (.050, .010), (.046, .004), (.042, .010), (.042, .026)], 'xrom', 22, c, 'Y')
            b.aylanma([(0, .012), (.018, .014), (.032, .020), (.042, .030)], 'led', 18, c, 'Y')
        c = old.P(s * .795, .877)
        b.quti((c.x, c.y + .035, c.z), (.022, .02, .095), 'sariq', .006, 2)
        o.panel(Yuza(lambda x, z: old.P(x, z) + V((0, .004, 0)), (0, -1, 0), old.us), fara(s), 'shisha', r=0)

    # ---------- Old bamper ----------
    yol = asbob.yum3([(-1.000, -2.09, 0), (-.985, -2.30, 0), (-.64, -2.505, 0), (.64, -2.505, 0), (.985, -2.30, 0), (1.000, -2.09, 0)], .10, b.seg(4, 2))
    b.tortma([(p.x, p.y, 0) for p in yol], yum([(-.10, .47), (.035, .43), (.062, .50), (.062, .66), (.030, .725), (-.10, .735)], [0, .02, .03, .03, .015, 0], b.seg(3, 1)), 'boyoq' if SPORT else 'plastik')
    if SPORT:
        sport_oldi(b)
    b.panel(Yuza(lambda x, z: V((x, -2.572 + (.62 - z) * .10, z)), (0, -1, 0)), yum([(-.40, .475), (.40, .475), (.47, .545), (-.47, .545)], .012, 3), 'temir', r=.005, d=.02)   # tagidagi himoya
    b.panel(Yuza(lambda x, z: V((x, -2.48 - (z - .33) * .55, z)), (0, -1, -.6)), yum([(-.42, .33), (.42, .33), (.42, .47), (-.42, .47)], .02, 3), 'temir', r=.005, d=.012, orqa=True)
    for x in (-.24, -.08, .08, .24):
        b.quti((x, -2.525, .40), (.05, .012, .075), 'tirqish', .004, 1, (-.5, 0, 0))
    b.quti((0, -2.568, .612), (.60, .02, .150), 'qora', .008, 2)                      # raqam taxtasi o'rni
    for s in (1, -1):
        # tumanga qarshi chiroqlar va tortish ilgaklari
        b.quti((s * .555, -2.566, .605), (.185, .03, .115), 'gloss', .018, 3)
        for x in (.515, .595):
            b.aylanma([(.036, .004), (.036, -.012), (.031, -.012), (.028, -.002)], 'toqtemir', 16, (s * x, -2.578, .605), 'Y')
            b.aylanma([(0, -.006), (.028, -.002)], 'drl', 16, (s * x, -2.578, .605), 'Y')
        b.tortma([(s * .375, -2.55 - .055 * math.sin(t), .515 - .0 + .035 * math.cos(t)) for t in [i * math.pi / 6 for i in range(7)]], [(-.013, -.010), (.013, -.010), (.013, .010), (-.013, .010)], 'ilgak', tepa=(1, 0, 0))

    # ---------- Qanot kengaytmalari va g'ildirak uyasi ----------
    for ox, pst, p2 in ((OLD, .56, .43), (ORQA, .43, .56)):
        a = ark(ox, 0, pst, p2)
        x0 = lambda y, z: C(z2s(max(.5, z)))[0].x + yon_dx(y)
        kes = yum([(-.02, -.030), (.074, -.018), (.084, .010), (.070, .050), (.010, .066), (-.02, .066)], [0, .012, .018, .02, .006, 0], b.seg(3, 1))
        # kesim: birinchi son — tashqariga, ikkinchisi — yoy markazidan nariga
        b.tortma([(x0(y, z), y, z) for y, z in a], [(z, -x) for x, z in kes][::-1], 'boyoq' if SPORT else 'plastik', tepa=(-1, 0, 0), sim=True)
        if Q > .6:
            for i in range(1, len(a) - 1, 3):
                (y, z), n = a[i], (V(a[i + 1]) - V(a[i - 1])).normalized()
                q = (y - n.y * .034, z + n.x * .034)
                b.aylanma([(0, .009), (.007, .008), (.009, 0)], 'toqtemir', 8, (x0(*q) + .074, *q), sim=True)
        n = len(a)
        v = [(x, y, z) for x in (.955, .52) for y, z in a]
        nr = [(0, ox - y, .41 - z) for _ in (0, 1) for y, z in a]
        b.qosh(v, nr, [[i, i + 1, n + i + 1, n + i] for i in range(n - 1)], 'qora', True)
        b.qosh([(.52, y, z) for y, z in a], [(1, 0, 0)] * n, [list(range(n))], 'qora', True)

    # ---------- Orqa burchaklar, chiroqlar, bort eshigi ----------
    B = Profil([(0, -2.403), (0, -2.480), (-.150, -2.492)], [0, .035, 0], b.seg(4, 2))      # (x siljishi, -y)
    burch = Yuza(lambda t, z: V((C(z2s(z))[0].x - .012 + B(t)[0].x, -B(t)[0].y, z)), (.7, .7, 0), B.s[1:-1], [z for z in (p.y for p in C.p) if .6 < z < 1.08])
    chiroq = yum([(.030, .735), (B.uz - .012, .735), (B.uz - .012, 1.030), (.030, 1.030)], .022, b.seg(4, 2))
    b.panel(burch, yum([(0, .60), (B.uz, .60), (B.uz, 1.092), (0, 1.092)], [.0, .01, .02, .02], 3), 'boyoq', [chiroq], r=.005, d=.05, sim=True)
    ichki = lambda d: Yuza(lambda t, z: burch.P(t, z) - burch.N(t, z) * d, (.7, .7, 0), burch.us, burch.vs)
    b.panel(ichki(.030), chiroq, 'qizilk', r=0, sim=True)
    u = B.uz
    for p in ([(.046, .752), (.070, .752), (.070, 1.013), (.046, 1.013)], [(.076, .985), (u - .026, .985), (u - .026, 1.013), (.076, 1.013)], [(.076, .752), (u - .026, .752), (u - .026, .780), (.076, .780)]):
        b.panel(ichki(.024), p, 'qizil', r=.003, d=.006, sim=True)
    b.panel(ichki(.024), [(.082, .800), (u - .030, .800), (u - .030, .862), (.082, .862)], 'sariq', r=.003, d=.006, sim=True)
    b.panel(ichki(.024), [(.082, .878), (u - .030, .878), (u - .030, .965), (.082, .965)], 'oq', r=.003, d=.006, sim=True)
    o.panel(ichki(.004), chiroq, 'tutun', r=0, sim=True)

    orq = Yuza(lambda x, z: V((x, 2.482 - .010 * (x / .78) ** 2 + .012 * silliq(1.00, 1.09, z), z)), (0, 1, 0), oraliq(-.78, .78, b.seg(8, 4)), [.98, 1.00, 1.02, 1.05])
    b.panel(orq, yum([(-.770, .665), (.770, .665), (.770, 1.092), (-.770, 1.092)], .02, 3), 'boyoq', r=.010, d=.05, orqa=True)
    b.panel(orq, yum([(-.56, .735), (.56, .735), (.56, .915), (-.56, .915)], .03, 4), 'plastik', r=.004, d=.003, kot=.004)
    b.yozuv('LOCHIN', (0, 2.486, .825), 'boyoq', .115, .024, .98, (math.pi / 2, 0, math.pi))
    b.quti((0, 2.492, 1.000), (.24, .025, .060), 'gloss', .012, 3)                    # tutqich va kamera
    b.aylanma([(0, .018), (.010, .016), (.013, .008)], 'linza', 12, (0, 2.49, .985), 'Y')

    # ---------- Orqa bamper ----------
    yol = asbob.yum3([(1.000, 2.18, 0), (.985, 2.40, 0), (.86, 2.575, 0), (-.86, 2.575, 0), (-.985, 2.40, 0), (-1.000, 2.18, 0)], .08, b.seg(4, 2))
    b.tortma([(p.x, p.y, 0) for p in yol], yum([(-.12, .45), (.010, .42), (.036, .47), (.036, .585), (.015, .625), (-.12, .632)], [0, .02, .02, .02, .012, 0], b.seg(3, 1)), 'plastik')
    b.quti((0, 2.603, .530), (.60, .02, .135), 'qora', .008, 2)
    b.quti((0, 2.440, .625), (1.72, .05, .13), 'plastik', .01, 1)
    for s in (1, -1):
        b.quti((s * .60, 2.50, .640), (.42, .13, .012), 'toqtemir', .005, 1)
        b.quti((s * .70, 2.610, .525), (.13, .012, .035), 'qizilk', .006, 2)
    b.quti((0, 2.56, .415), (.075, .12, .075), 'toqtemir', .008, 2)                     # tirkama ilgagi
    if SPORT:
        for s in (1, -1):
            for x in (.44, .55):                                                           # to'rtta mo'ri
                b.quvur([(s * x, 2.10, .40), (s * x, 2.585, .43)], .044, 'xrom', 18)
                b.aylanma([(0, .0), (.037, .0)], 'tirqish', 18, (s * x, 2.5875, .43), 'Y')
                b.aylanma([(.044, -.01), (.050, .0), (.046, .006), (.037, .002)], 'xrom', 18, (s * x, 2.586, .43), 'Y')
        for x in (-.22, -.11, 0, .11, .22):                                                # diffuzor
            b.quti((x, 2.50, .40), (.014, .26, .13), 'gloss', .004, 1)
    b.quvur([(-.52, 1.9, .37), (-.52, 2.40, .37), (-.56, 2.60, .36)] if not SPORT else [(-.45, 1.0, .38), (-.45, 1.9, .38)], .036, 'temir', 14, yumaloq=.10)
    if not SPORT:
        b.aylanma([(.029, .0), (.029, -.08)], 'tirqish', 14, (-.56, 2.603, .36), 'Y')

    # ---------- Kabina ----------
    zt, zb = 1.795, 1.080                                                               # kabina yon devorining tepasi va pasti
    cx = lambda z: .884 - .118 * (max(0, z - zb) / (zt - zb)) ** 1.15
    CAB = Yuza(lambda y, z: V((cx(z) - .030 * silliq(0, 1, (-.55 - y) / .5) - .010 * silliq(0, 1, (y - .55) / .5), y, z)), (1, 0, .1), oraliq(-1.05, 1.05, b.seg(12, 5)), oraliq(zb, zt, b.seg(6, 3)))
    b.panel(CAB, [*yum([(.940, zb), (.905, 1.752), (-.478, 1.752), (-.945, zb)], [0, .05, .05, 0], 4, False), *yum([(-1.032, zb), (-.535, zt), (.985, zt), (1.045, zb)], [0, .02, .02, 0], 3, False)], 'boyoq', r=.008, d=.05, sim=True)
    eshik1 = yum([(-.938, zb), (.137, zb), (.137, 1.745), (-.474, 1.745)], [0, 0, .015, .05], 4)
    eshik2 = yum([(.145, zb), (.933, zb), (.898, 1.745), (.145, 1.745)], [0, 0, .05, .015], 4)
    oyna1 = yum([(-.845, 1.128), (.088, 1.128), (.088, 1.702), (-.447, 1.702)], [.03, .02, .02, .05], 4)
    oyna2 = yum([(.194, 1.128), (.880, 1.128), (.853, 1.702), (.194, 1.702)], [.02, .03, .05, .02], 4)
    b.panel(CAB, eshik1, 'gloss', [oyna1], r=.006, d=.04, kot=-.004, sim=True)
    b.panel(CAB, eshik2, 'gloss', [oyna2], r=.006, d=.04, kot=-.004, sim=True)
    OYN = Yuza(lambda y, z: CAB.P(y, z) + V((-.018, 0, 0)), (1, 0, .1), CAB.us, CAB.vs)
    o.panel(OYN, oyna1, 'oyna', r=0, sim=True)
    o.panel(OYN, oyna2, 'oyna', r=0, sim=True)
    b.quti((.870, -.02, 1.108), (.025, 1.88, .018), 'plastik', .005, 1, sim=True)       # oyna tagidagi rezina

    # old oyna
    def old_oyna(x, t):
        y, z = -1.052 + .520 * t, 1.118 + .702 * t
        return V((x, y + .055 * (x / .8) ** 2, z - .010 * (x / .8) ** 2 * t))
    WS = Yuza(old_oyna, (0, -1, .7), oraliq(-.84, .84, b.seg(12, 5)), oraliq(0, 1, 3))
    e = lambda t: .848 - .100 * t
    b.panel(WS, [(-e(0), 0), (e(0), 0), (e(1), 1), (-e(1), 1)], 'boyoq', [yum([(-e(.07) + .055, .07), (e(.07) - .055, .07), (e(.93) - .055, .93), (-e(.93) + .055, .93)], .05, 5)], r=.010, d=.05)
    b.panel(WS, yum([(-e(.07) + .057, .075), (e(.07) - .057, .075), (e(.93) - .057, .925), (-e(.93) + .057, .925)], .05, 5), 'gloss', [yum([(-e(.07) + .085, .115), (e(.07) - .085, .115), (e(.93) - .085, .885), (-e(.93) + .085, .885)], .05, 5)], r=.003, d=.01, kot=-.010)
    o.panel(Yuza(lambda x, t: old_oyna(x, t) + V((0, .012, -.008)), (0, -1, .7), WS.us, WS.vs), yum([(-e(.07) + .058, .076), (e(.07) - .058, .076), (e(.93) - .058, .924), (-e(.93) + .058, .924)], .05, 5), 'oyna', r=0)
    b.quti((0, -1.020, 1.122), (1.74, .125, .034), 'plastik', .008, 2, (.10, 0, 0))      # kapot va oyna orasi
    for x0, x1 in ((-.62, -.02), (.10, .68)):                                          # oyna artgichlar
        p, q = WS.P(x0, .045) + WS.N(x0, .045) * .016, WS.P(x1, .13) + WS.N(x1, .13) * .014
        b.quvur([tuple(p), tuple(p.lerp(q, .5) + WS.N(0, .1) * .008), tuple(q)], .0065, 'qora', 6)
        b.aylanma([(0, .03), (.017, .026), (.02, 0)], 'plastik', 10, tuple(WS.P(x0, .03)), 'Z')
    b.quti(tuple(WS.P(0, .90) + V((0, .06, -.02))), (.14, .07, .05), 'qora', .012, 2)

    # tom
    T = Profil([(-.772, 1.775), (-.752, 1.853), (0, 1.888), (.752, 1.853), (.772, 1.775)][::-1], [0, .055, 6, .055, 0], b.seg(5, 2))
    egik = lambda y: -.030 * silliq(0, 1, (-.30 - y) / .26) ** 2 - .020 * silliq(0, 1, (y - .80) / .2) ** 2
    TOM = Yuza(lambda y, s: V((T(s)[0].x, y, T(s)[0].y + egik(y))), (0, 0, 1), oraliq(-.55, 1.0, b.seg(14, 6)), T.s[1:-1] + oraliq(.3, T.uz - .3, b.seg(6, 3)))
    b.panel(TOM, yum([(-.560, 0), (1.000, 0), (1.000, T.uz), (-.560, T.uz)], .03, 3), 'boyoq', r=.014, d=.04)
    b.panel(TOM, yum([(-.36, .42), (.36, .42), (.36, T.uz - .42), (-.36, T.uz - .42)], .05, 5), 'gloss', r=.004, d=.003, kot=.004)     # lyuk
    ich_tom = Yuza(lambda x, y: V((x, y, 1.795)), (0, 0, -1))
    b.panel(ich_tom, [(-.76, -.50), (.76, -.50), (.76, .96), (-.76, .96)], 'tikuv', r=0)

    # tomdagi yukxona: ikki reyka, ko'ndalang quvurlar, LED chiroq
    if not SPORT:
        b.quvur([(.665, -.42, 1.845), (.665, -.36, 1.925), (.665, .84, 1.935), (.665, .90, 1.860)], .016, 'qora', 10, sim=True, yumaloq=.06)
        for y in (-.10, .30, .70):
            b.quvur([(-.665, y, 1.930), (.665, y, 1.930)], .012, 'qora', 8)
            b.quti((.665, y, 1.892), (.028, .06, .075), 'qora', .006, 1, sim=True)
        b.quti((0, -.445, 1.922), (1.16, .060, .062), 'gloss', .014, 3)
        n = b.seg(12, 6)
        for i in range(n):
            b.quti((-.515 + i * 1.03 / (n - 1), -.476, 1.922), (.070, .008, .036), 'led', .004, 1)
        b.quti((.555, -.43, 1.885), (.035, .045, .07), 'qora', .005, 1, sim=True)
    b.quti((0, .93, 1.905), (.045, .13, .055), 'gloss', .02, 3, tor=(.35, .45))              # antenna

    # kabina orqa devori
    OD = Yuza(lambda x, z: V((x, 1.050 - .055 * (z - zb) / (zt - zb), z)), (0, 1, 0))
    od = yum([(-.62, 1.200), (.62, 1.200), (.575, 1.690), (-.575, 1.690)], .05, 5)
    b.panel(OD, yum([(-.845, zb - .02), (.845, zb - .02), (.752, zt + .02), (-.752, zt + .02)], .03, 3), 'boyoq', [od], r=.010, d=.04)
    o.panel(Yuza(lambda x, z: OD.P(x, z) - V((0, .012, 0)), (0, 1, 0)), od, 'oyna', r=0)
    b.quti((0, 1.010, 1.775), (.36, .02, .022), 'qizil', .005, 2)                            # uchinchi stop-chiroq
    b.panel(Yuza(lambda x, z: V((x, 1.045, z)), (0, 1, 0)), [(-.90, .45), (.90, .45), (.90, zb), (-.90, zb)], 'qora', r=0)

    # ---------- Salon ----------
    b.quti((0, .0, .56), (1.66, 2.0, .03), 'salon', 0)
    b.quti((0, -.98, .82), (1.66, .04, .56), 'salon', 0)
    b.quti((0, 1.015, .85), (1.62, .03, .60), 'salon', 0)
    b.quti((.80, .02, .82), (.04, 1.95, .50), 'tikuv', 0, sim=True)
    b.quti((0, -.86, 1.055), (1.56, .30, .15), 'salon', .04, 3)                              # old panel
    b.quti((0, -.735, 1.02), (1.50, .06, .09), 'charm', .02, 2)
    b.quti((0, -.715, 1.145), (.30, .02, .15), 'gloss', .01, 2, (-.18, 0, 0))
    b.quti((0, -.7035, 1.146), (.275, .004, .125), 'ekran', 0, 1, (-.18, 0, 0))
    b.quti((.38, -.75, 1.135), (.30, .06, .08), 'salon', .02, 2)
    b.quti((.38, -.718, 1.135), (.24, .004, .055), 'ekran', 0)
    b.quti((0, -.28, .74), (.22, .80, .20), 'tikuv', .03, 2)
    rul = Matrix.Translation((.38, -.585, 1.035)) @ Matrix.Rotation(math.radians(-62), 4, 'X')
    b.M = rul
    b.quvur([(.185 * math.cos(t), .185 * math.sin(t), 0) for t in [i / 24 * math.tau for i in range(24)]], .015, 'qora', 8, True)
    b.quti((0, 0, -.012), (.13, .10, .035), 'qora', .015, 2)
    for t in (0, math.pi, -math.pi / 2):
        b.quti((.12 * math.cos(t), .12 * math.sin(t), -.006), (.15 if t != -math.pi / 2 else .035, .035 if t != -math.pi / 2 else .15, .014), 'qora', .004, 1)
    b.M = Matrix.Identity(4)
    b.quvur([(.38, -.60, 1.02), (.38, -.80, .95)], .025, 'qora', 8)
    for y, k in ((-.22, 1), (.60, 1)):
        for x in (.38, -.38):
            b.quti((x, y, .735), (.48, .50, .16), 'charm', .05, 3, (.10, 0, 0))
            b.quti((x, y + .27, 1.03), (.46, .13, .60), 'charm', .05, 3, (-.20, 0, 0))
            b.quti((x, y + .365, 1.400), (.25, .09, .16), 'charm', .035, 3, (-.12, 0, 0))
            b.quti((x, y + .245, 1.02), (.20, .10, .46), 'tikuv', .03, 2, (-.20, 0, 0))

    # ---------- Bort (yukxona) ----------
    b.quti((0, 1.755, .700), (1.56, 1.40, .03), 'plastik', 0)
    n = b.seg(11, 5)
    for i in range(n):
        b.quti((-.68 + i * 1.36 / (n - 1), 1.755, .722), (.060, 1.36, .016), 'plastik', .005, 1)
    b.quti((.775, 1.755, .885), (.025, 1.42, .40), 'plastik', 0, sim=True)
    b.quti((0, 1.075, .885), (1.56, .025, .40), 'plastik', 0)
    b.quti((0, 2.430, .885), (1.52, .025, .38), 'plastik', 0)
    b.quti((.68, ORQA, .82), (.22, .84, .24), 'plastik', .04, 3, sim=True)
    b.quti((.836, 1.772, 1.103), (.158, 1.435, .024), 'plastik', .010, 2, sim=True)           # chetidagi qoplama
    b.quti((0, 2.455, 1.100), (1.52, .075, .022), 'plastik', .010, 2)
    b.quti((0, 1.095, 1.100), (1.56, .05, .022), 'plastik', .010, 2)
    # sport yoyi
    if SPORT:
        sport_orqasi(b)
    else:
        b.quvur([(-.80, 1.27, 1.11), (-.70, 1.235, 1.600), (.70, 1.235, 1.600), (.80, 1.27, 1.11)], .034, 'gloss', 14, yumaloq=.13)
        b.quvur([(-.752, 1.262, 1.36), (.752, 1.262, 1.36)], .022, 'gloss', 10)
        b.quvur([(.705, 1.240, 1.545), (.79, 1.90, 1.125)], .028, 'gloss', 12, sim=True)
        for y in (1.27, 1.90):
            b.quti((.80, y, 1.120), (.12, .15, .014), 'toqtemir', .004, 1, sim=True)
        for s in (1, -1):
            b.quti((s * .24, 1.205, 1.648), (.17, .07, .070), 'gloss', .016, 3)
            b.quti((s * .24, 1.168, 1.648), (.135, .008, .042), 'drl', .004, 1)

    # ---------- Mayda narsalar ----------
    for s in (1, -1):                                                                     # ko'zgular
        b.quti((s * .955, -.800, 1.120), (.15, .05, .035), 'plastik', .012, 2, (0, -s * .15, 0))
        b.quti((s * 1.065, -.800, 1.215), (.185, .105, .185), 'gloss', .040, 4, (0, 0, s * .10), tor=(.92, .86))
        b.quti((s * 1.062, -.7470, 1.213), (.140, .004, .135), 'koz', .0015, 1, (0, 0, s * .10))
        b.quti((s * 1.075, -.8540, 1.170), (.120, .006, .014), 'sariq', .002, 1, (0, 0, s * .10))
    for y in (.005, .905):                                                                # eshik tutqichlari
        b.panel(SIDE, yum([(y - .105, z2s(.930)), (y + .075, z2s(.930)), (y + .075, z2s(.990)), (y - .105, z2s(.990))], .025, 4), 'tirqish', r=0, kot=.0025, sim=True)
        b.quti((.968, y - .015, .962), (.022, .170, .026), 'gloss', .010, 3, sim=True)
    b.panel(SIDE, yum([(2.235, z2s(.86)), (2.375, z2s(.86)), (2.375, z2s(1.0)), (2.235, z2s(1.0))], .03, 4), 'plastik', r=.004, d=.004, kot=.005)   # yoqilg'i qopqog'i
    # old qanotdagi havo teshigi va yozuv
    b.panel(SIDE, yum([(-1.035, z2s(.80)), (-.975, z2s(.80)), (-.975, z2s(1.015)), (-1.035, z2s(1.015))], .012, 3), 'plastik', r=.004, d=.005, kot=.006, sim=True)
    for i in range(4):
        z = .825 + i * .047
        b.panel(SIDE, [(-1.024, z2s(z)), (-.986, z2s(z)), (-.986, z2s(z + .022)), (-1.024, z2s(z + .022))], 'tirqish', r=0, kot=.0075, sim=True)
    for s in (1, -1):
        if SPORT:
            b.yozuv('SPORT', (s * .954, -.40, .800), 'oq', .120, .010, .52, (math.pi / 2, 0, s * math.pi / 2))
        else:
            b.yozuv('4x4', (s * .948, 2.30, .730), 'oq', .058, .010, .15, (math.pi / 2, 0, s * math.pi / 2))

    # ---------- Tagi ----------
    b.quti((0, .05, .47), (1.50, 3.9, .05), 'qora', 0)
    b.quti((.42, .03, .40), (.09, 4.5, .11), 'qora', .01, 1, sim=True)
    for y in (OLD, ORQA):
        b.quvur([(-.74, y, R), (.74, y, R)], .045, 'toqtemir', 10)
        b.aylanma([(0, -.12), (.09, -.10), (.13, 0), (.09, .10), (0, .12)], 'toqtemir', 14, (.12, y, R), 'Y')
        b.quvur([(.56, y - .06, .42), (.60, y - .10, .80)], .035, 'support', 10, sim=True)
    for y in () if SPORT else (OLD + .60, ORQA + .60):                                       # loy to'sgichlar
        b.quti((.94, y, .335), (.17, .012, .20 if y < 0 else .22), 'shina', .004, 1, (-.05, 0, 0), sim=True)
    if SPORT:
        sport_kapot(b, KAP, TOM, T)
        sport_tyuning(kit, qanot)
        return b, o, kit, qanot

    # ---------- Tyuning: to'plam (kit) va spoyler ----------
    k = kit
    k.quvur([(-.60, -2.56, .50), (-.56, -2.635, .72), (-.44, -2.60, .97), (.44, -2.60, .97), (.56, -2.635, .72), (.60, -2.56, .50)], .030, 'gloss', 12, yumaloq=.12)
    k.quvur([(-.53, -2.632, .735), (.53, -2.632, .735)], .020, 'gloss', 10)
    k.quvur([(1.065, -.98, .43), (1.075, -.90, .40), (1.075, .92, .40), (1.065, 1.00, .43)], .030, 'temir', 12, sim=True, yumaloq=.06)
    for p, z in (((-.30, -2.655, .865), 0), ((.30, -2.655, .865), 0)):
        k.aylanma([(.075, .05), (.082, .0), (.078, -.03), (.070, -.032)], 'gloss', 20, p, 'Y')
        k.aylanma([(0, -.024), (.070, -.018)], 'drl', 20, p, 'Y')
        k.quvur([(p[0], -2.632, .735), (p[0], -2.64, .80)], .012, 'gloss', 8)
    qanot.quti((0, 1.065, 1.875), (1.36, .24, .030), 'gloss', .012, 3, (-.10, 0, 0))
    qanot.quti((0, 1.175, 1.868), (1.30, .03, .016), 'qizilk', .005, 1, (-.10, 0, 0))
    qanot.quti((.60, .99, 1.855), (.05, .10, .05), 'gloss', .01, 1, sim=True)
    return b, o, kit, qanot


# ---------------- Lochin Sport ----------------
def sport_oldi(b):
    # bamper ostidagi lab va havo teshiklari
    b.panel(Yuza(lambda x, y: V((x, y, .405)), (0, 0, 1)), yum([(-.99, -2.18), (-.93, -2.47), (-.60, -2.66), (.60, -2.66), (.93, -2.47), (.99, -2.18)], [0, .08, .08, .08, .08, 0], 4), 'gloss', r=.006, d=.020, orqa=True)
    for s in (1, -1):
        b.quti((s * .80, -2.50, .470), (.014, .22, .11), 'gloss', .004, 1, (0, 0, s * .25))


def sport_kapot(b, KAP, TOM, T):
    K = lambda x, t, h: KAP.P(x, t) + V((0, 0, h))
    b.panel(KAP, yum([(-.20, .30), (.20, .30), (.20, .92), (-.20, .92)], .05, 4), 'plastik', r=.004, d=.004, kot=.004)
    # ko'tarilgan havo olgich: oldi ochiq, orqaga qarab pasayadi
    n = b.seg(8, 4)
    H = lambda t: .085 * (1 - silliq(.45, .95, t))
    U = Yuza(lambda x, t: K(x, t, H(t) * (1 - .35 * (x / .19) ** 4) + .006), (0, -.2, 1), oraliq(-.19, .19, 8), oraliq(.34, .94, n))
    b.panel(U, yum([(-.185, .36), (.185, .36), (.17, .94), (-.17, .94)], .03, 4), 'boyoq', r=.008, d=.02)
    for s in (1, -1):
        v = [tuple(K(s * .185, t, h)) for t in oraliq(.36, .94, n) for h in (0, H(t) * .66)]
        b.qosh(v, [(s, 0, 0)] * len(v), [[i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1] for i in range(len(v) // 2 - 1)], 'boyoq')
    v = [tuple(K(x, .375, h)) for x in (-.18, .18) for h in (.0, .075)]
    b.qosh(v, [(0, -1, 0)] * 4, [[0, 1, 3, 2]], 'tirqish')
    # oq poyga yo'llari: kapot va tomda
    for s in (1, -1):
        b.panel(KAP, [(s * .225, .035), (s * .345, .035), (s * .345, 1.46), (s * .225, 1.46)], 'oq', r=0, kot=.0035)
        u = T.uz / 2
        b.panel(TOM, [(-.535, u + s * .225), (-.535, u + s * .345), (.985, u + s * .345), (.985, u + s * .225)], 'oq', r=0, kot=.0035)


def sport_orqasi(b):
    # yopiq bort va kabina orqasidagi qiya tom
    b.panel(Yuza(lambda x, y: V((x, y, 1.118 + .018 * (1 - (x / .8) ** 2))), (0, 0, 1), oraliq(-.82, .82, 8)), yum([(-.80, 1.10), (.80, 1.10), (.80, 2.44), (-.80, 2.44)], .03, 3), 'plastik', r=.010, d=.02)
    for y in (1.55, 2.00):
        b.panel(Yuza(lambda x, y: V((x, y, 1.1185 + .018 * (1 - (x / .8) ** 2))), (0, 0, 1), oraliq(-.82, .82, 8)), [(-.78, y), (.78, y), (.78, y + .010), (-.78, y + .010)], 'tirqish', r=0, kot=.001)
    for s in (1, -1):
        v = [(s * .735, 1.02, 1.80), (s * .865, 1.05, 1.10), (s * .865, 1.95, 1.115), (s * .80, 1.90, 1.125), (s * .715, 1.02, 1.78), (s * .80, 1.05, 1.10)]
        b.qosh(v[:3], [(s, .1, .2)] * 3, [[0, 1, 2]], 'boyoq')
        b.qosh([v[0], v[2], v[3], v[4]], [(0, .6, .8)] * 4, [[0, 1, 2, 3]], 'boyoq')
        b.qosh([v[4], v[3], v[5]], [(-s, 0, 0)] * 3, [[0, 1, 2]], 'boyoq')
    b.tortma([(-.84, 2.43, 1.125), (.84, 2.43, 1.125)], yum([(-.06, 0), (.07, 0), (.085, .055), (.06, .060)], [0, .01, .01, .02], 3), 'boyoq', tepa=(0, 0, 1))     # dumchasi


def sport_tyuning(k, qanot):
    for s in (1, -1):                                                                        # kit: qo'shimcha qanotchalar va yon pichoqlar
        for z in (.52, .62):
            k.quti((s * .915, -2.425, z), (.11, .26, .012), 'gloss', .004, 1, (.06, 0, -s * 1.02))
        k.quti((s * 1.055, .02, .345), (.07, 2.00, .012), 'gloss', .004, 1)
        for y in (-.95, 1.00):
            k.quti((s * 1.060, y, .385), (.012, .18, .09), 'gloss', .004, 1)
    k.quti((0, -2.655, .398), (1.28, .10, .012), 'gloss', .004, 1)
    for s in (1, -1):                                                                        # katta qanot
        qanot.quti((s * .46, 2.36, 1.27), (.022, .16, .30), 'gloss', .006, 2, (-.20, 0, 0))
        qanot.quti((s * .88, 2.44, 1.455), (.016, .36, .17), 'gloss', .006, 2)
    qanot.tortma([(-.87, 2.44, 1.43), (.87, 2.44, 1.43)], yum([(-.15, .0), (.14, .035), (.16, .055), (.02, .035), (-.14, .016)], [.008, .008, .004, .05, .006], 3), 'gloss', tepa=(0, 0, 1))


def gildirak(o='old'):
    if SPORT:
        import umumiy
        return umumiy.gildirak('Lochin sport', R, SW, .285, Q, 'kegay', 'yol', n_kegay=10, old=1 if o == 'old' else 0)
    g = Qurilma(f'Lochin gildirak {o}', Q)
    t = Qurilma(f'Lochin tormoz {o}', Q)
    h, D = SW / 2, .248                                     # yarim eni, disk radiusi
    n = 44 if Q > .6 else 24
    # shina
    g.aylanma([(D - .004, -h + .035), (D + .012, -h + .012), (D + .05, -h - .004), (D + .11, -h + .000), (R - .030, -h + .016), (R - .016, -h + .038), (R - .013, 0),
               (R - .016, h - .038), (R - .030, h - .016), (D + .11, h - .000), (D + .05, h + .004), (D + .012, h - .012), (D - .004, h - .035)], 'shina', n, burchak=60)
    g.aylanma([(D + .062, h + .0035), (D + .066, h + .0065), (D + .074, h + .0065), (D + .078, h + .0025)], 'shina', n)
    # protektor
    son = 34 if Q > .6 else 17
    for i in range(son):
        a = i / son * math.tau
        for x, w, l, da, bur in ((-.052, .080, .044, 0, .30), (.052, .080, .044, .5, -.30), (-.121, .050, .050, .5, 0), (.121, .050, .050, 0, 0)):
            g.M = Matrix.Rotation(a + da * math.tau / son, 4, 'X') @ Matrix.Translation((x, 0, R - .008 - (.004 if abs(x) > .1 else 0))) @ Matrix.Rotation(bur, 4, 'Z')
            g.quti((0, 0, 0), (w, l, .024), 'shina', .004 if Q > .6 else 0, 1, tor=(.86, .84))
        if Q > .6:                                          # yon tomondagi tishlar
            for s in (1, -1):
                g.M = Matrix.Rotation(a + (0 if s > 0 else .5) * math.tau / son, 4, 'X') @ Matrix.Translation((s * (h - .006), 0, R - .042))
                g.quti((0, 0, 0), (.014, .034, .044), 'shina', 0)
    g.M = Matrix.Identity(4)
    # disk: chetki halqa, chuqur ichi, 6 juft kegay, markazi
    g.aylanma([(D + .004, h - .030), (D + .008, h - .006), (D - .006, h + .004), (D - .024, h - .002), (D - .030, h - .018), (D - .032, h - .06)], 'disk', n, burchak=50)
    g.aylanma([(D - .032, h - .06), (D - .040, -h + .05), (D - .004, -h + .02)], 'diskqora', n, burchak=50)
    for i in range(12 if Q > .6 else 0):                    # chetidagi boltlar
        a = i / 12 * math.tau
        g.aylanma([(0, .006), (.0055, .005), (.007, 0)], 'temir', 6, (h + .001, (D - .014) * math.cos(a), (D - .014) * math.sin(a)))
    for i in range(6):
        for s in (1, -1):
            a = i / 6 * math.tau
            r0, r1 = .050, D - .026
            c = [(r0, s * .004), (r0, s * .040), (r1, s * .064), (r1, s * .030)]
            P = [V((r * math.cos(a) - w * math.sin(a), r * math.sin(a) + w * math.cos(a))) for r, w in c]
            egri = lambda y, z: h - .022 + .010 * silliq(.05, .20, math.hypot(y, z))
            g.panel(Yuza(lambda y, z: V((egri(y, z), y, z)), (1, 0, 0)), [tuple(p) for p in P], 'disk', r=.006, d=.032)
    g.aylanma([(0, h - .006), (.030, h - .008), (.036, h - .014), (.038, h - .030)], 'gloss', 20, burchak=50)
    g.aylanma([(.038, h - .024), (.062, h - .026), (.066, h - .034), (.066, h - .07)], 'disk', 20, burchak=50)
    for i in range(6):
        a = (i + .5) / 6 * math.tau
        g.aylanma([(0, .012), (.007, .011), (.0085, 0)], 'xrom', 6, (h - .026, .051 * math.cos(a), .051 * math.sin(a)))
    # tormoz
    t.aylanma([(.05, .030), (.165, .030), (.168, .026), (.168, .010), (.165, .006), (.05, .006)], 'tormozdisk', 28 if Q > .6 else 16)
    t.aylanma([(0, .06), (.05, .055), (.07, .03), (.07, -.10)], 'toqtemir', 14)
    c = -1 if o == 'old' else 1
    for i, a in enumerate(oraliq(-.42, .42, 4)[:-1]):
        a += .105 + (0 if c > 0 else math.pi)
        t.M = Matrix.Rotation(a, 4, 'X')
        t.quti((.018, .150, 0), (.085, .062, .036), 'support', .008, 1)
    return g, t


def sahna(nom=NOM):
    """Yangi sahna: ochiq fayldagi boshqa narsalarga tegilmaydi. Eski «Lochin» bo'lsa, o'rniga yangisi yasaladi."""
    eski = bpy.data.scenes.get(nom)
    if eski:
        for x in list(eski.collection.all_objects):
            bpy.data.objects.remove(x)
        for x in list(eski.collection.children):
            bpy.data.collections.remove(x)
    for m in [m for m in bpy.data.materials if m.name.startswith('L ') and not m.users]:
        bpy.data.materials.remove(m)
    s = eski or bpy.data.scenes.new(nom)
    if bpy.context.window:
        bpy.context.window.scene = s
    return s


def yasa():
    s = sahna()
    k = bpy.data.collections.new(NOM)
    s.collection.children.link(k)
    b, o, kit, qanot = lochin()
    if SPORT:                                               # osma pastroq
        for q in (b, o, kit, qanot):
            q.v = [(x, y, z - .070) for x, y, z in q.v]
    old = gildirak('old')
    gl = [(old, OLD, 1), ((old[0], gildirak('orqa')[1]), ORQA, 0)]
    # soya hisobi uchun g'ildiraklar joyida tursin
    joyida = []
    for (g, t), y, _ in gl:
        for sx in (1, -1):
            for q in (g, t):
                n = Qurilma('x')
                n.v = [(sx * (p[0] + WX), p[1] + y, p[2] + R) for p in q.v]
                n.n = [(sx * p[0], p[1], p[2]) for p in q.n]
                n.f = q.f
                joyida.append(n)
    nur = 20 if Q > .6 else 14
    sb, skit, sq = soyala([b, kit, qanot, *joyida], nur, faqat=[b, kit, qanot])
    b.obyekt(k, sb, qism='kuzov')
    x = o.obyekt(k, None, qism='shisha')
    kit.obyekt(k, skit, qism='kuzov', agar='kit')
    qanot.obyekt(k, sq, qism='kuzov', agar='spoiler')
    tayyor = {}
    for i, ((g, t), y, old) in enumerate(gl):
        sg, st = soyala([joyida[i * 4], joyida[i * 4 + 1], b], nur, uz=.30, faqat=[joyida[i * 4], joyida[i * 4 + 1]])
        for q, so, tur in ((g, sg, 'aylanadi'), (t, st, 'turadi')):
            for sx in (1, -1):
                if q.nom not in tayyor:
                    w = tayyor[q.nom] = q.obyekt(k, so)
                else:
                    w = bpy.data.objects.new(f"{q.nom} {'old' if old else 'orqa'} {'chap' if sx > 0 else 'ong'}", tayyor[q.nom].data)
                    k.objects.link(w)
                w['qism'], w['old'], w['radius'] = tur if sx > 0 else 'nusxa', old, R
                w.location = (sx * WX, y, R)
                w.scale = (sx, 1, 1)
    s['mashina'] = {'id': 'lochin', 'eni': 2.06, 'osma': 1.0, 'tom_chiroq': 1, 'rang': asbob.BOYOQ, 'raqam_old': [.612, -2.580, 0.0], 'raqam_orqa': [.530, 2.615, 0.0]}
    if SPORT:
        s['mashina'] = {'id': 'sport', 'eni': 2.06, 'osma': .55, 'rang': asbob.BOYOQ, 'raqam_old': [.542, -2.580, 0.0], 'raqam_orqa': [.460, 2.615, 0.0]}
    uch = sum(len(y) - 2 for q in (b, o, kit, qanot) for y in q.f), [sum(len(y) - 2 for y in q.f) for (g, t), _, _ in gl for q in (g, t)]
    print('uchburchaklar: kuzov', uch[0], "g'ildirak", uch[1])
    return s


if __name__ == '__main__' or globals().get('ISHGA'):
    yasa()
