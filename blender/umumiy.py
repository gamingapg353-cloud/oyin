# Hamma mashinaga umumiy qismlar: ranglar, yumaloq burchakli kuzov, g'ildirak, naqshlar, sahnaga yig'ish.
# Shakllarni avtobus.py, karvon.py, bagi.py, otochar.py chizadi. O'lchov — metr, oldi -Y, tepasi +Z, chap yoni +X.
import math
import bpy
from mathutils import Matrix
import asbob
from asbob import Profil, Qurilma, V, Yuza, mat, oraliq, silliq, soyala, yum

PI = math.pi


def ranglar(boyoq):
    asbob.BOYOQ = boyoq
    for a in (('boyoq', '#ffffff', 0, .24, .25, 1), ('plastik', '#17191d', 0, .72, 0), ('gloss', '#08090c', 0, .12, .1), ('qora', '#07080b', 0, .55, .1),
              ('tirqish', '#030304', 0, .9, 0), ('toqtemir', '#2a2d33', 0, .38, .75), ('temir', '#8d949f', 0, .32, .9), ('xrom', '#c3c9d2', 0, .13, .95),
              ('koz', '#39424d', 0, .03, 1), ('salon', '#14161b', 0, .8, 0), ('charm', '#6b3f22', 0, .55, 0), ('shina', '#0d0e10', 0, .92, 0),
              ('disk', '#7f8691', 0, .28, .85), ('diskqora', '#101216', 0, .3, .5), ('tormozdisk', '#4a4e55', 0, .42, .8), ('support', '#c4161c', 0, .3, .2),
              ('oq', '#e6e9ee', 0, .32, .05), ('led', '#f2f7ff', 6, .3, 0), ('drl', '#eaf3ff', 3.2, .3, 0), ('linza', '#8f9aa8', 0, .08, .7), ('sariq', '#ff8a14', 1.1, .2, 0),
              ('qizilk', '#5a0610', .35, .08, .1)):
        mat(*a)
    mat('qizil', '#ff1226', 3.6, .3, tormoz=1)
    mat('oyna', '#07090c', 0, .03, .1, tiniq=.50)
    mat('shisha', '#c8d4e2', 0, .02, 0, tiniq=.07)


class Qobiq:
    """Uzun kuzov: kesimi (yon tomonidan tom o'rtasigacha) uzunasiga tortiladi, ikki uchi yumaloqlanadi.
    egik(z) — old tomonning qiyaligi: shu balandlikda old chet qancha orqaga surilgan."""

    def __init__(self, kesim, burchak, y0, y1, r0, r1, Q, egik=None, seg=5, bo=14):
        self.C, self.y0, self.y1, self.r0, self.r1, self.egik = Profil(kesim, burchak, max(2, round(seg * Q))), y0, y1, r0, r1, egik or (lambda z: 0)
        n = max(3, round(6 * Q))
        uch = lambda a, r, s: [a + s * r * (1 - math.cos(k / n * PI / 2)) for k in range(n + 1)]
        ys = sorted({round(y, 4) for y in [*uch(y0, r0, 1), *uch(y1, r1, -1), *oraliq(y0 + r0, y1 - r1, max(2, round(bo * Q)))]})
        ss = self.C.s[1:-1]
        self.YON = Yuza(self.P, (1, 0, .2), ys, ss, N=self.N)
        self.OLD = Yuza(lambda x, z: V((x, y0 - self.qavariq(x, r0) + self.egik(z), z)), (0, -1, 0), oraliq(-1.4, 1.4, max(6, round(18 * Q))), oraliq(0, 3.6, max(6, round(14 * Q))))
        self.ORQA = Yuza(lambda x, z: V((x, y1 + self.qavariq(x, r1), z)), (0, 1, 0), oraliq(-1.4, 1.4, max(6, round(14 * Q))))

    def qavariq(self, x, r):
        e = max(q.x for q in self.C.p) - r
        return .04 * max(0, 1 - (x / e) ** 2)

    def _k(self, y):
        if y < self.y0 + self.r0:
            return min(1, (self.y0 + self.r0 - y) / self.r0), self.r0, -1
        if y > self.y1 - self.r1:
            return min(1, (y - self.y1 + self.r1) / self.r1), self.r1, 1
        return 0, 0, 0

    def P(self, y, s):
        p, n = self.C(s)
        k, r, t = self._k(y)
        i = r * (1 - math.sqrt(max(0, 1 - k * k)))
        z = p.y - n.y * i
        w = max(0, 1 - (y - self.y0) / 1.5)
        x = p.x - n.x * i
        return V((x, y + self.egik(z) * w + t * self.qavariq(x, r) * k ** 3, z))

    def N(self, y, s):
        _, n = self.C(s)
        k, _, t = self._k(y)
        k = min(k, .995)
        c = math.sqrt(1 - k * k)
        return V((n.x * c, t * k, n.y * c)).normalized()

    def s(self, z):
        return self.C.z_da(z)

    @property
    def uz(self):
        return self.C.uz

    def yuzi(self, r, past=None, tepa=None):
        """Old (orqa) yuzning chegarasi: kesim chizig'i r ga kichraygani. past/tepa — shu balandliklar orasi."""
        p = [(a.x - n.x * r, a.y - n.y * r) for a, n in zip(self.C.p, self.C.n)]
        if past is not None or tepa is not None:
            lo, hi = past if past is not None else -9, tepa if tepa is not None else 99
            q = []
            for a, b in zip(p, p[1:]):
                for t in sorted({0, *[(z - a[1]) / (b[1] - a[1]) for z in (lo, hi) if abs(b[1] - a[1]) > 1e-9 and 0 < (z - a[1]) / (b[1] - a[1]) < 1]}):
                    c = (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
                    if lo - 1e-6 <= c[1] <= hi + 1e-6:
                        q.append(c)
            if lo - 1e-6 <= p[-1][1] <= hi + 1e-6:
                q.append(p[-1])
            p = q
        return [*p, *[(-x, z) for x, z in reversed(p) if x > 1e-6]]


def tort(a, b, c, d, r=0, seg=4):
    """To'rtburchak (y0, y1, z0, z1)."""
    return yum([(a, c), (b, c), (b, d), (a, d)], r, seg) if r else [(a, c), (b, c), (b, d), (a, d)]


def siljit(Y, d):
    """O'sha sirt, d metr ichkarida (manfiy bo'lsa tashqarida)."""
    return Yuza(lambda u, v: Y.P(u, v) - Y.N(u, v) * d, Y.t, Y.us, Y.vs, N=lambda u, v: Y.N(u, v))


def ark(o, R, past, k=0.0, tepa=None, seg=5):
    """G'ildirak ustidagi yumaloq kesik (y, z): old pastdan orqa pastgacha."""
    r = R + .075 + k
    h = tepa or R
    a0 = math.asin(max(-1, min(1, (past - h) / r)))
    n = max(6, round(seg * 3))
    return [(o - r * math.cos(a), h + r * math.sin(a)) for a in [a0 + (PI - 2 * a0) * i / n for i in range(n + 1)]]


def uya(b, o, R, past, x0, x1, tepa=None, m='qora', seg=5):
    """G'ildirak uyasi: ichkariga kirgan yoy va ichki devor (ikki tomonda)."""
    a = ark(o, R, past, .01, tepa, seg)
    n = len(a)
    b.qosh([(x, y, z) for x in (x0, x1) for y, z in a], [(0, o - y, (tepa or R) - z) for _ in (0, 1) for y, z in a], [[i, i + 1, n + i + 1, n + i] for i in range(n - 1)], m, True)
    b.qosh([(x1, y, z) for y, z in a], [(1, 0, 0)] * n, [list(range(n))], m, True)


def gildirak(nom, R, SW, D, Q, disk='kegay', protektor='yol', n_kegay=8, old=1, halqa=None):
    """G'ildirak va tormoz. Tashqi tomoni +X. disk: kegay | gumbaz | yuk; protektor: yol | loy."""
    g, t = Qurilma(f'{nom} gildirak', Q), Qurilma(f'{nom} tormoz {old}', Q)
    h, n = SW / 2, 44 if Q > .6 else 22
    e = (R - D) / .167                                       # shina devorining balandligiga qarab
    g.aylanma([(D - .004, -h + .035), (D + .012 * e, -h + .012), (D + .05 * e, -h - .004), (D + .11 * e, -h), (R - .030, -h + .016), (R - .012, -h + .040), (R - .008, 0),
               (R - .012, h - .040), (R - .030, h - .016), (D + .11 * e, h), (D + .05 * e, h + .004), (D + .012 * e, h - .012), (D - .004, h - .035)], 'shina', n, burchak=60)
    if halqa:                                               # shina yonidagi rangli halqa
        g.aylanma([(D + .030 * e, h + .0045), (D + .034 * e, h + .0070), (D + .070 * e, h + .0070), (D + .076 * e, h + .0030)], halqa, n)
    if protektor == 'loy':
        son = max(14, round(R * (72 if Q > .6 else 36)))
        for i in range(son):
            a = i / son * math.tau
            for x, w, l, da, bur in ((-SW * .17, SW * .27, .05, 0, .32), (SW * .17, SW * .27, .05, .5, -.32), (-SW * .41, SW * .17, .055, .5, 0), (SW * .41, SW * .17, .055, 0, 0)):
                g.M = Matrix.Rotation(a + da * math.tau / son, 4, 'X') @ Matrix.Translation((x, 0, R - .004)) @ Matrix.Rotation(bur, 4, 'Z')
                g.quti((0, 0, 0), (w, l, .030), 'shina', .004 if Q > .6 else 0, 1, tor=(.86, .84))
        g.M = Matrix.Identity(4)
    else:                                                   # yo'l shinasi: bo'ylama ariqlar
        for x in (-.28, 0, .28):
            g.aylanma([(R - .0065, x * SW - .007), (R - .0040, x * SW - .006), (R - .0040, x * SW + .006), (R - .0065, x * SW + .007)], 'tirqish', n)
        for i in range(round(R * 90) if Q > .6 else 0):
            for s in (1, -1):
                g.M = Matrix.Rotation(i / round(R * 90) * math.tau, 4, 'X') @ Matrix.Translation((s * h * .76, 0, R - .010)) @ Matrix.Rotation(s * .5, 4, 'Z')
                g.quti((0, 0, 0), (h * .40, .010, .010), 'tirqish', 0)
        g.M = Matrix.Identity(4)
    # disk
    g.aylanma([(D + .004, h - .030), (D + .008, h - .006), (D - .006, h + .003), (D - .022, h - .003), (D - .028, h - .018), (D - .030, h - .06)], 'disk', n, burchak=50)
    g.aylanma([(D - .030, h - .06), (D - .038, -h + .05), (D - .004, -h + .02)], 'diskqora', n, burchak=50)
    if disk == 'gumbaz':                                    # eski mashinalardagi xrom qalpoq
        g.aylanma([(0, h + .030), (.05, h + .028), (.085, h + .016), (.095, h - .004), (.10, h - .012), (D * .62, h - .020), (D * .80, h - .012), (D - .026, h - .030)], 'xrom', n, burchak=50)
        g.aylanma([(D * .66, h - .0175), (D * .70, h - .0105), (D * .76, h - .0105), (D * .79, h - .0120)], 'boyoq', n)
    elif disk == 'yuk':                                     # yuk mashinasi: chuqur tarelka, teshiklar va boltlar
        g.aylanma([(D - .028, h - .05), (D * .80, h - .030), (D * .60, h - .075), (D * .46, h - .078), (D * .44, h - .060), (D * .34, h - .050), (D * .32, h - .010), (D * .20, h + .004), (0, h + .006)], 'disk', n, burchak=45)
        for i in range(10):
            a = i / 10 * math.tau
            g.aylanma([(0, .024), (.011, .022), (.014, 0)], 'xrom', 6, (h - .078, D * .53 * math.cos(a), D * .53 * math.sin(a)))
            g.aylanma([(0, .003), (D * .075, .002)], 'tirqish', 10, (h - .050, D * .70 * math.cos(a + .31), D * .70 * math.sin(a + .31)))
    else:
        for i in range(n_kegay):
            a, r0, r1 = i / n_kegay * math.tau, .045, D - .024
            w0, w1 = .030, min(.055, D * .9 / n_kegay)
            c = [(r0, -w0 * .5), (r0, w0 * .5), (r1, w1 * .5 + .006), (r1, -w1 * .5 + .006)]
            P = [(r * math.cos(a) - w * math.sin(a), r * math.sin(a) + w * math.cos(a)) for r, w in c]
            egri = lambda y, z: h - .026 + .018 * silliq(.05, D, math.hypot(y, z))
            g.panel(Yuza(lambda y, z: V((egri(y, z), y, z)), (1, 0, 0)), P, 'disk', r=.006, d=.030)
        g.aylanma([(0, h - .008), (.030, h - .010), (.038, h - .018), (.060, h - .028), (.064, h - .07)], 'disk', 20, burchak=50)
        for i in range(5):
            a = (i + .5) / 5 * math.tau
            g.aylanma([(0, .012), (.007, .011), (.0085, 0)], 'xrom', 6, (h - .027, .049 * math.cos(a), .049 * math.sin(a)))
    # tormoz
    d = min(D - .05, .20)
    t.aylanma([(.05, .030), (d - .005, .030), (d, .026), (d, .010), (d - .005, .006), (.05, .006)], 'tormozdisk', 26 if Q > .6 else 14)
    t.aylanma([(0, .06), (.05, .055), (.07, .03), (.07, -.10)], 'toqtemir', 12)
    for a in (-.3, 0, .3):
        t.M = Matrix.Rotation(a + (PI if old else 0), 4, 'X')
        t.quti((.018, d - .020, 0), (.085, .060, .058), 'support', .008, 1)
    t.M = Matrix.Identity(4)
    return g, t


# ---------------- Milliy naqshlar ----------------
def yulduz(u, v, r, ich=.765, n=8, bur=0):
    """Sakkiz qirrali girih yulduzi."""
    out = []
    for i in range(n * 2):
        a, q = bur + i * PI / n, r if i % 2 == 0 else r * ich
        out.append((u + q * math.cos(a), v + q * math.sin(a)))
    return out


def adras(b, Y, y0, y1, s0, s1, qadam, ranglar_, kot=.003, sim=True):
    """Adras (atlas) tasmasi: bir-birining ichidagi tishli romblar. ranglar_ — tashqaridan ichkariga."""
    n = max(1, round((y1 - y0) / qadam))
    q, sm, h = (y1 - y0) / n, (s0 + s1) / 2, (s1 - s0) / 2
    for i in range(n):
        c = y0 + (i + .5) * q
        for k, m in enumerate(ranglar_):
            f = 1 - k / len(ranglar_)
            w, hh, T = q * .5 * f, h * f, 4
            p = []
            for (sx, sy) in ((1, 1), (-1, 1), (-1, -1), (1, -1)):       # har tomoni zinapoyasimon — to'qilgan matodek
                for j in range(T):
                    a, d = j / T, (j + 1) / T
                    e = ((1 - a) * w, a * hh), ((1 - a) * w, d * hh)
                    if sx * sy < 0:
                        e = (a * w, (1 - a) * hh), (d * w, (1 - a) * hh)
                    p += [(c + sx * x, sm + sy * z) for x, z in e]
            p = [x for j, x in enumerate(p) if j == 0 or math.dist(x, p[j - 1]) > 1e-5]
            if math.dist(p[0], p[-1]) < 1e-5:
                p.pop()
            b.panel(Y, p, m, r=0, kot=kot + k * .0012, sim=sim)


# ---------------- Sahnaga yig'ish ----------------
def sahna(nom):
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


def yigish(nom, kuzov, shisha, oqlar, Q, qoshimcha=(), **malumot):
    """oqlar — [(g, t, y, x, R, old)]; qoshimcha — [(qurilma, 'kit' | 'spoiler')]. malumot: id, eni, rang, raqam_old, raqam_orqa, osma, tom_chiroq."""
    s = sahna(nom)
    k = bpy.data.collections.new(nom)
    s.collection.children.link(k)
    joyida = []
    for g, t, y, wx, R, _ in oqlar:
        for sx in (1, -1):
            for q in (g, t):
                n = Qurilma('x')
                n.v = [(sx * (p[0] + wx), p[1] + y, p[2] + R) for p in q.v]
                n.n = [(sx * p[0], p[1], p[2]) for p in q.n]
                n.f = q.f
                joyida.append(n)
    nur = 20 if Q > .6 else 14
    qolgan = [q for q, _ in qoshimcha]
    so = soyala([kuzov, *qolgan, *joyida], nur, faqat=[kuzov, *qolgan])
    kuzov.obyekt(k, so[0], qism='kuzov')
    if shisha.v:
        shisha.obyekt(k, None, qism='shisha')
    for (q, agar), z in zip(qoshimcha, so[1:]):
        q.obyekt(k, z, qism='kuzov', agar=agar)
    tayyor = {}
    for i, (g, t, y, wx, R, old) in enumerate(oqlar):
        sg, st = soyala([joyida[i * 4], joyida[i * 4 + 1], kuzov], nur, uz=.30, faqat=[joyida[i * 4], joyida[i * 4 + 1]])
        for q, z, tur in ((g, sg, 'aylanadi'), (t, st, 'turadi')):
            for sx in (1, -1):
                if q.nom not in tayyor:
                    w = tayyor[q.nom] = q.obyekt(k, z)
                else:
                    w = bpy.data.objects.new(f"{q.nom} {i} {'chap' if sx > 0 else 'ong'}", tayyor[q.nom].data)
                    k.objects.link(w)
                w['qism'], w['old'], w['radius'] = tur if sx > 0 else 'nusxa', old, R
                w.location = (sx * wx, y, R)
                w.scale = (sx, 1, 1)
    s['mashina'] = {'osma': 1.0, 'rang': asbob.BOYOQ, **malumot}
    print(nom, 'uchburchaklar: kuzov', sum(len(y) - 2 for q in (kuzov, shisha, *qolgan) for y in q.f), "g'ildirak", [sum(len(y) - 2 for y in o[0].f) for o in oqlar], 'uchlar', len(kuzov.v))
    return s
