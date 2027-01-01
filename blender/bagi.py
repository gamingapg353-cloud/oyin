# «Bagi» — qum tepaliklarida yuradigan yengil mashina: quvurli qafas, orqada ochiq dvigatel, keng shinalar, bayroqcha.
#   blender -b --factory-startup -P blender/chiqarish.py -- bagi 1 static/avto/bagi.bin
import math
import os
import sys
PAPKA = globals().get('PAPKA') or os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, PAPKA)
from umumiy import *
import umumiy

Q = globals().get('SIFAT') or 1.0
NOM = 'Bagi'
ranglar('#f59e0b')
mat('qafas', '#14161b', 0, .35, .6)
mat('krem', '#f5f1e6', 0, .35, 0)
mat('bayroq', '#e11d48', 0, .8, 0)
mat('prujina', '#22c55e', 0, .35, .2)
mat('motor', '#9aa1ab', 0, .35, .85)
mat('mis', '#b56a35', 0, .3, .8)
OLD_O, ORQA_O, R1, R2 = -1.28, 1.18, .385, .455


def bagi():
    b, o, kit, qanot = Qurilma('Bagi kuzov', Q), Qurilma('Bagi oyna', Q), Qurilma('Bagi kit', Q), Qurilma('Bagi spoyler', Q)
    seg = max(2, round(5 * Q))
    T = lambda yol, r=.024, m='qafas', sim=True, yumaloq=.10, n=12: b.quvur(yol, r, m, n, sim=sim, yumaloq=yumaloq)
    # ---------- Qafas ----------
    T([(.28, -1.72, .52), (.40, -1.10, .50), (.66, -.50, .42), (.70, .55, .42), (.46, 1.50, .56)], .027)                       # pastki
    T([(.24, -1.74, .66), (.44, -1.00, .86), (.60, -.62, .92), (.50, -.20, 1.56), (.48, .52, 1.62), (.44, 1.42, .98), (.42, 1.58, .62)], .027)   # tepaga aylanib orqaga
    T([(.62, -.62, .91), (.72, -.10, .84), (.72, .50, .86), (.48, .56, 1.60)])                                               # eshik tepasi
    T([(.70, .50, .44), (.72, .50, .86), (.45, 1.40, .97)])
    T([(.66, -.50, .43), (.61, -.61, .90)])
    T([(.50, -.20, 1.56), (.72, .48, .88)], .018)
    for p in ([(-.60, -.62, .92), (.60, -.62, .92)], [(-.50, -.20, 1.56), (.50, -.20, 1.56)], [(-.48, .52, 1.62), (.48, .52, 1.62)], [(-.44, 1.42, .98), (.44, 1.42, .98)], [(-.48, .52, 1.62), (.50, -.20, 1.56)], [(-.72, .50, .86), (.72, .50, .86)],
              [(-.24, -1.74, .66), (.24, -1.74, .66)], [(-.28, -1.72, .52), (.28, -1.72, .52)], [(-.42, 1.58, .62), (.42, 1.58, .62)], [(-.70, .52, .44), (.48, .52, 1.60)], [(.70, .52, .44), (-.48, .52, 1.60)]):
        T(p, .022, sim=False, yumaloq=0)
    for y, z in ((-.20, 1.56), (.52, 1.62), (-.62, .92)):                # payvand joylari
        b.aylanma([(0, .035), (.030, .025), (.036, 0), (.030, -.025), (0, -.035)], 'qafas', 12, (.50 if z > 1 else .60, y, z), sim=True)
    # ---------- Kuzov panellari ----------
    KP = Profil([(0, .70), (.10, .76), (.62, .90), (1.22, .965)], [0, .06, .5, 0], seg)                                   # burni (uzunasiga)
    def burun(x, t):
        p, _ = KP(t)
        e = .25 + .36 * silliq(0, 1.1, p.x)
        k = x / e
        return V((x, -1.84 + p.x, p.y - .11 * abs(k) ** 2.6))
    B = Yuza(lambda u, t: burun(u * (.25 + .36 * silliq(0, 1.1, KP(t)[0].x)), t), (0, -.3, 1), oraliq(-1, 1, b.seg(14, 6)), KP.s[1:-1] + oraliq(.1, KP.uz, b.seg(8, 4)))
    b.panel(B, yum([(-1, 0), (1, 0), (1, KP.uz), (-1, KP.uz)], [.05, .05, 0, 0], 3), 'boyoq', r=.008, d=.03, orqa=True)
    for t in (1, -1):
        b.panel(B, [(t * .30, .02), (t * .46, .02), (t * .46, KP.uz - .02), (t * .30, KP.uz - .02)], 'krem', r=0, kot=.002)
    b.panel(B, yum([(-.20, .78), (.20, .78), (.20, 1.06), (-.20, 1.06)], .05, seg), 'plastik', r=.004, d=.004, kot=.006)     # havo olgich
    for i in range(4):
        b.panel(B, tort(-.15, .15, .82 + i * .055, .845 + i * .055), 'tirqish', r=0, kot=.008)
    yon = Yuza(lambda y, z: V((.655 + .045 * silliq(-.7, 0, y) + .02 * math.sin((z - .44) / .42 * PI), y, z)), (1, 0, 0), oraliq(-.9, .6, b.seg(8, 4)), oraliq(.44, .86, 4))
    b.panel(yon, yum([(-.56, .46), (.46, .46), (.46, .80), (-.10, .78), (-.56, .86)], [.05, .05, .05, .12, .05], seg), 'boyoq', r=.008, d=.02, orqa=True, sim=True)
    b.panel(yon, tort(-.44, .38, .56, .60), 'krem', r=0, kot=.002, sim=True)
    for t in (1, -1):
        b.yozuv('07', (t * .728, .16, .69), 'krem', .15, .010, .20, (PI / 2, 0, t * PI / 2))
    b.quti((0, 0, .415), (1.36, 1.9, .022), 'toqtemir', .006, 1)
    b.quti((0, -1.30, .50), (.62, .90, .020), 'temir', .006, 1, (-.10, 0, 0))                                            # tagidagi himoya
    b.quti((0, .30, 1.630), (1.02, .80, .020), 'boyoq', .008, 2, (.083, 0, 0))                                            # tomi
    b.panel(Yuza(lambda x, y: V((x, y, 1.6425 + (y - .30) * .083)), (0, 0, 1)), yulduz(0, .30, .26, bur=PI / 8), 'krem', [yulduz(0, .30, .19, bur=PI / 8)], r=0)
    # ---------- Oldi: chiroqlar va kenguryatnik ----------
    T([(.34, -1.72, .48), (.36, -1.96, .56), (.30, -1.98, .84), (.26, -1.70, .88)], .020)
    for z in (.58, .82):
        T([(-.35, -1.965, z), (.35, -1.965, z)], .016, sim=False, yumaloq=0)
    for t in (1, -1):
        c = (t * .215, -1.985, .70)
        b.aylanma([(0, .11), (.06, .10), (.092, .04), (.095, -.01), (.084, -.012), (.080, .0)], 'krem', 22, c, 'Y')
        b.aylanma([(0, -.006), (.04, -.005), (.081, .002)], 'led', 20, c, 'Y')
        b.aylanma([(.030, 0), (.030, -.02), (0, -.022)], 'sariq', 12, (t * .42, -1.66, .80), 'Y')
        b.quti((t * .30, 1.665, .80), (.16, .04, .075), 'qora', .012, 2)
        b.quti((t * .30, 1.688, .80), (.13, .008, .05), 'qizil', .004, 1)
    b.quti((0, -.235, 1.640), (1.04, .055, .060), 'gloss', .014, 2)                                                       # tomdagi chiroq qatori
    for i in range(b.seg(9, 5)):
        b.quti((-.45 + i * .90 / (b.seg(9, 5) - 1), -.264, 1.640), (.078, .008, .038), 'led', .004, 1)
    b.quti((0, 1.66, .655), (.56, .012, .135), 'qora', .006, 1)
    b.quti((0, -2.000, .575), (.56, .012, .125), 'qora', .006, 1)
    # ---------- Osma ----------
    for y, r, x in ((OLD_O, R1, .78), (ORQA_O, R2, .76)):
        for dy in (-.17, .17):
            T([(.30, y + dy, .52), (x - .07, y, r - .06)], .020, 'temir', yumaloq=0)
            T([(.34, y + dy, .68), (x - .09, y, r + .09)], .016, 'temir', yumaloq=0)
        a, c = V((.40, y - .10 if y < 0 else y + .02, .92 if y < 0 else .98)), V((x - .16, y, r + .02))
        b.quvur([tuple(a), tuple(a.lerp(c, .48))], .030, 'xrom', 12, sim=True)
        b.quvur([tuple(a), tuple(c)], .016, 'temir', 10, sim=True)
        n = b.seg(60, 30)
        w = (c - a).normalized()
        u = w.orthogonal().normalized()
        v = w.cross(u)
        b.quvur([tuple(a.lerp(c, .08 + .82 * i / n) + (u * math.cos(i / n * 7 * math.tau) + v * math.sin(i / n * 7 * math.tau)) * .046) for i in range(n + 1)], .0085, 'prujina', 6, sim=True)
    T([(-.60, OLD_O + .10, .50), (.60, OLD_O + .10, .50)], .014, 'temir', sim=False, yumaloq=0)
    T([(-.66, ORQA_O, R2), (.66, ORQA_O, R2)], .030, 'toqtemir', sim=False, yumaloq=0)
    # ---------- Dvigatel ----------
    b.quti((0, 1.12, .72), (.42, .50, .36), 'motor', .03, 2)
    for t in (1, -1):                                                                                                    # qovurg'ali silindrlar
        for i in range(b.seg(7, 4)):
            b.quti((t * (.25 + i * .032), 1.12, .74), (.016, .38, .24), 'motor', .004, 1)
        b.quti((t * .48, 1.12, .74), (.05, .40, .20), 'boyoq', .016, 2)
        T([(t * .40, 1.28, .62), (t * .44, 1.50, .58), (t * .26, 1.78, .66), (t * .22, 1.86, .98)], .030, 'xrom', sim=False, yumaloq=.12)
        b.aylanma([(.030, 0), (.044, .01), (.046, .16), (.038, .17)], 'xrom', 14, (t * .22, 1.865, .96), 'Z')
        b.aylanma([(0, .02), (.038, .02)], 'tirqish', 12, (t * .22, 1.865, 1.10), 'Z')
    b.aylanma([(0, .14), (.10, .14), (.115, .12), (.115, .02), (.10, 0), (0, 0)], 'xrom', 22, (0, 1.06, .92), 'Z')             # havo filtri
    b.aylanma([(.116, .035), (.118, .070), (.116, .105)], 'mis', 22, (0, 1.06, .92), 'Z')
    b.aylanma([(0, .05), (.13, .05), (.14, .035), (.14, 0), (0, 0)], 'toqtemir', 20, (0, 1.37, .76), 'Y')                     # ventilyator shkivi
    b.quti((0, .66, .66), (.60, .18, .36), 'krem', .06, 3)                                                               # benzin baki
    b.aylanma([(.035, 0), (.035, .03), (0, .034)], 'xrom', 12, (.18, .66, .84), 'Z')
    # ---------- O'rindiqlar, rul ----------
    b.quti((0, -.66, .74), (.96, .05, .28), 'plastik', .02, 2, (.25, 0, 0))
    for x in (.30, .42):
        b.aylanma([(.045, 0), (.045, .012), (0, .012)], 'krem', 16, (x, -.625, .80), 'Y')
    for x in (.34, -.34):
        b.quti((x, .02, .56), (.46, .50, .14), 'qora', .05, 3, (.10, 0, 0))
        b.quti((x, .33, .92), (.44, .12, .74), 'qora', .05, 3, (-.20, 0, 0))
        for d in (.19, -.19):
            b.quti((x + d, .27, .84), (.07, .14, .48), 'qora', .03, 2, (-.20, 0, 0))
        for d in (.085, -.085):                                                                                          # kamarlar
            b.quti((x + d, .252, .94), (.045, .010, .56), 'bayroq', .003, 1, (-.20, 0, 0))
        b.quti((x, .225, .84), (.24, .012, .045), 'bayroq', .003, 1, (-.20, 0, 0))
    b.M = Matrix.Translation((.34, -.42, .92)) @ Matrix.Rotation(math.radians(-62), 4, 'X')
    b.quvur([(.165 * math.cos(t), .165 * math.sin(t), 0) for t in [i / 22 * math.tau for i in range(22)]], .014, 'qora', 7, True)
    b.quti((0, 0, 0), (.30, .04, .012), 'temir', .004, 1)
    b.M = Matrix.Identity(4)
    T([(.34, -.42, .92), (.34, -.68, .78)], .015, 'temir', sim=False, yumaloq=0)
    T([(0, -.20, .42), (0, -.16, .74)], .010, 'temir', sim=False, yumaloq=0)
    b.aylanma([(0, .035), (.024, .025), (.03, 0), (.024, -.025), (0, -.03)], 'krem', 12, (0, -.158, .76), 'Z')
    for t in (1, -1):
        b.quti((t * .70, -.52, 1.00), (.10, .04, .10), 'qora', .016, 2)
        b.quti((t * .70, -.497, 1.00), (.080, .004, .080), 'koz', .001, 1)
    # antenna va bayroqcha
    b.quvur([(-.44, 1.42, .98), (-.45, 1.46, 1.70), (-.45, 1.56, 2.42)], .006, 'krem', 6, yumaloq=.4)
    b.qosh([(-.45, 1.56, 2.42), (-.45, 1.53, 2.18), (-.45, 1.93, 2.30)], [(1, 0, 0)] * 3, [[0, 1, 2]], 'bayroq')
    b.qosh([(-.451, 1.56, 2.42), (-.451, 1.53, 2.18), (-.451, 1.93, 2.30)], [(-1, 0, 0)] * 3, [[0, 1, 2]], 'bayroq')
    # loy to'sgichlar
    for y, r, x in ((OLD_O, R1, .80), (ORQA_O, R2, .78)):
        a = [(y + (r + .09) * math.cos(t), r + (r + .09) * math.sin(t)) for t in [math.radians(20 + i * 130 / 12) for i in range(13)]]
        b.tortma([(x, p, z) for p, z in a], [(-.13, -.006), (.13, -.006), (.13, .006), (-.13, .006)], 'boyoq', tepa=(1, 0, 0), sim=True)
    # ---------- Tyuning ----------
    kit.quvur([(.72, -.60, .40), (.86, -.50, .38), (.86, .50, .38), (.72, .60, .40)], .026, 'xrom', 12, sim=True, yumaloq=.08)
    kit.quvur([(-.30, -2.02, .46), (-.20, -2.14, .62), (.20, -2.14, .62), (.30, -2.02, .46)], .022, 'xrom', 10, yumaloq=.08)
    qanot.quti((0, 1.52, 1.42), (1.20, .32, .022), 'boyoq', .008, 2, (-.20, 0, 0))
    qanot.quti((.60, 1.52, 1.42), (.014, .36, .16), 'gloss', .005, 1, sim=True)
    qanot.quvur([(.30, 1.44, .99), (.30, 1.50, 1.40)], .014, 'qafas', 8, sim=True)
    o.panel(Yuza(lambda x, z: V((x, -.60 + (z - .95) * .62, z)), (0, -1, .5)), yum([(-.50, .955), (.50, .955), (.46, 1.19), (-.46, 1.19)], .05, seg), 'shisha', r=0)
    return b, o, kit, qanot


def yasa():
    b, o, kit, qanot = bagi()
    g1 = gildirak('Bagi', R1, .25, .20, Q, 'kegay', 'loy', n_kegay=6, old=1)
    g2 = gildirak('Bagi orqa', R2, .36, .22, Q, 'kegay', 'loy', n_kegay=6, old=0)
    return yigish(NOM, b, o, [(*g1, OLD_O, .82, R1, 1), (*g2, ORQA_O, .80, R2, 0)], Q, [(kit, 'kit'), (qanot, 'spoiler')], id='bagi', eni=1.96, osma=1.5, tom_chiroq=1,
                  raqam_old=[.575, -2.010, 0.0], raqam_orqa=[.655, 1.670, 0.0])
