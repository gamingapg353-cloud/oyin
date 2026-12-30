# Blender'da mashina yasash asboblari: panel, quti, quvur, aylanma jism. Shakllarni blender/lochin.py chizadi.
# O'lchov — metr. Mashinaning oldi -Y tomonda, tepasi +Z, chap yoni +X.
import math
import random
import bpy
import bmesh
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import delaunay_2d_cdt

V = Vector


def lin(hexa):
    """'#rrggbb' -> chiziqli rang (o'yin shunaqasini kutadi)."""
    v = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v]


# nomi: rang, porlashi, g'adir-budurligi, metalligi, bo'yaladimi, tiniqligi (oyna bo'lsa)
MATLAR = {}


def mat(nom, rang, porlash=0, gadir=.5, metall=0, boyoq=0, tiniq=None, tormoz=0):
    MATLAR[nom] = dict(rang=lin(rang), porlash=porlash, gadir=gadir, metall=metall, boyoq=boyoq, tiniq=tiniq, tormoz=tormoz)


def silliq(a, b, x):
    t = max(0, min(1, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


# ---------------- 2D chiziqlar ----------------
def yum(pts, r, seg=4, yopiq=True):
    """Burchaklari yumaloqlangan siniq chiziq. r — bitta son yoki har burchakka alohida."""
    n, out = len(pts), []
    R = r if isinstance(r, (list, tuple)) else [r] * n
    for i, p in enumerate(pts):
        p = V(p)
        if (not yopiq and i in (0, n - 1)) or R[i] <= 0:
            out.append(tuple(p))
            continue
        a, b = V(pts[i - 1]) - p, V(pts[(i + 1) % n]) - p
        la, lb = a.length, b.length
        a, b = a / la, b / lb
        burchak = math.acos(max(-1, min(1, a.dot(b))))
        if burchak > math.pi - .01:
            out.append(tuple(p))
            continue
        d = min(R[i] / math.tan(burchak / 2), la * .49, lb * .49)
        rr = d * math.tan(burchak / 2)
        c = p + (a + b).normalized() * (rr / math.sin(burchak / 2))
        s, e = p + a * d - c, p + b * d - c
        w = s.angle(e)
        for k in range(seg + 1):
            t = k / seg
            q = (s * math.sin((1 - t) * w) + e * math.sin(t * w)) / math.sin(w) if w > 1e-4 else s
            out.append(tuple(c + q))
    return out


def yuza_belgi(p):
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2


def ichida(q, p):
    x, y, k = q[0], q[1], False
    for (x1, y1), (x2, y2) in zip(p, p[1:] + p[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            k = not k
    return k


def yonlar(p):
    """Har nuqtada chiziqdan tashqariga qaragan yo'nalish (soat miliga teskari chiziq uchun) va siljish koeffitsienti."""
    n, out = len(p), []
    for i in range(n):
        a, b, c = V(p[i - 1]), V(p[i]), V(p[(i + 1) % n])
        e, f = (b - a).normalized(), (c - b).normalized()
        n1, n2 = V((e.y, -e.x)), V((f.y, -f.x))
        m = n1 + n2
        m = m.normalized() if m.length > 1e-6 else n1
        out.append((m, 1 / max(.35, m.dot(n1))))
    return out


class Profil:
    """Kesim chizig'i: uzunligi bo'yicha nuqta va yo'nalish beradi."""

    def __init__(self, pts, r, seg=5):
        p = [V(q) for q in yum(pts, r, seg, False)]
        self.p, self.s = p, [0]
        for a, b in zip(p, p[1:]):
            self.s.append(self.s[-1] + (b - a).length)
        t = [(b - a).normalized() for a, b in zip(p, p[1:])]
        self.n = []
        for i in range(len(p)):
            m = (t[max(0, i - 1)] + t[min(i, len(t) - 1)]).normalized()
            self.n.append(V((m.y, -m.x)))
        self.uz = self.s[-1]

    def __call__(self, s):
        s = max(0, min(self.uz, s))
        i = 0
        while i < len(self.s) - 2 and self.s[i + 1] < s:
            i += 1
        k = (s - self.s[i]) / max(1e-9, self.s[i + 1] - self.s[i])
        return self.p[i].lerp(self.p[i + 1], k), self.n[i].lerp(self.n[i + 1], k).normalized()

    def z_da(self, z):
        """Shu balandlikdagi joy (birinchi uchragani)."""
        for i, (a, b) in enumerate(zip(self.p, self.p[1:])):
            if a.y <= z <= b.y and b.y > a.y:
                return self.s[i] + (self.s[i + 1] - self.s[i]) * (z - a.y) / (b.y - a.y)
        return 0 if z < self.p[0].y else self.uz


class Yuza:
    """Egri sirt: (u, v) -> nuqta. us, vs — sirt egiladigan joylardagi chiziqlar. tashqi — yo'nalishi tashqariga qarashi uchun namuna."""

    def __init__(self, P, tashqi, us=(), vs=(), N=None):
        self.P, self.t, self.us, self.vs, self._n = P, V(tashqi), sorted(us), sorted(vs), N

    def N(self, u, v):
        if self._n:
            return self._n(u, v)
        e = 1e-3
        n = (self.P(u + e, v) - self.P(u - e, v)).cross(self.P(u, v + e) - self.P(u, v - e)).normalized()
        return n if n.dot(self.t) >= 0 else -n


def oraliq(a, b, n):
    return [a + (b - a) * i / n for i in range(n + 1)]


# ---------------- Quruvchi ----------------
class Qurilma:
    """Bir bo'lak: uchlar, yo'nalishlar, yuzalar va materiallar. Oxirida Blender obyektiga aylanadi."""

    def __init__(self, nom, sifat=1.0):
        self.nom, self.q = nom, sifat
        self.v, self.n, self.f, self.m = [], [], [], []
        self.M = Matrix.Identity(4)

    def seg(self, n, eng=3):
        return max(eng, round(n * self.q))

    def qosh(self, v, n, f, m, sim=False):
        """Yuzalar tomoni yo'nalishga qarab o'zi to'g'rilanadi. sim — ikkinchi yoni ham (aksi)."""
        R = self.M.to_3x3().inverted().transposed()
        for s in ((1, -1) if sim else (1,)):
            k = len(self.v)
            for p, t in zip(v, n):
                p, t = self.M @ V(p), (R @ V(t))
                t = t.normalized() if t.length > 1e-9 else V((0, 0, 1))
                self.v.append((p.x * s, p.y, p.z))
                self.n.append((t.x * s, t.y, t.z))
            for y in f:
                y = [i + k for i in y]
                a, b, c = (V(self.v[i]) for i in y[:3])
                g = (b - a).cross(c - a)
                if len(y) > 3:
                    g += (c - a).cross(V(self.v[y[3]]) - a)
                if g.length < 1e-12:
                    continue
                if g.dot(sum((V(self.n[i]) for i in y), V((0, 0, 0)))) < 0:
                    y.reverse()
                self.f.append(y)
                self.m.append(m)

    # -- sirtga yopishgan panel: chekkasi yumaloq, qalinligi bor --
    def panel(self, Y, chiziq, m, teshik=(), r=.006, d=.03, kot=0, orqa=False, sim=False, chet=None):
        seg = 0 if r <= 0 else self.seg(3, 1)
        halqa = []
        verts, norms, faces = [], [], []

        def nuqta(u, v, chuq):
            return Y.P(u, v) + Y.N(u, v) * (kot - chuq)

        def zich(p):
            out = []
            for a, b in zip(p, p[1:] + p[:1]):
                t = {0.0}
                for k, L in ((0, Y.us), (1, Y.vs)):
                    if abs(b[k] - a[k]) > 1e-6:
                        t |= {(x - a[k]) / (b[k] - a[k]) for x in L if min(a[k], b[k]) + 1e-4 < x < max(a[k], b[k]) - 1e-4}
                t, uz = sorted(t), math.hypot(b[0] - a[0], b[1] - a[1])
                oxir = -1
                for x in t:
                    if (x - oxir) * uz > .004 and (1 - x) * uz > .004 or x == 0:
                        out.append((a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x))
                        oxir = x
            return out

        for j, p in enumerate([chiziq, *teshik]):
            p = [tuple(q) for q in p]
            if (yuza_belgi(p) > 0) != (j == 0):
                p.reverse()
            p = zich(p)
            y = yonlar(p)
            qator = []
            daraja = ([(0, d, 0)] if d > r else []) + [(r - r * math.cos(k / seg * math.pi / 2), r - r * math.sin(k / seg * math.pi / 2), k / seg) for k in range(seg + 1)] if seg else [(0, 0, 1)]
            for ich, chuq, t in daraja:
                q = [(a[0] - n.x * ich * w, a[1] - n.y * ich * w) for a, (n, w) in zip(p, y)]
                k0 = len(verts)
                for (u, v), (n, w) in zip(q, y):
                    N = Y.N(u, v)
                    e = 1e-3
                    yon = (Y.P(u + n.x * e, v + n.y * e) - Y.P(u - n.x * e, v - n.y * e)).normalized()
                    verts.append(nuqta(u, v, chuq))
                    norms.append(yon * math.cos(t * math.pi / 2) + N * math.sin(t * math.pi / 2))
                qator.append((k0, q))
            nn = len(p)
            for (a, _), (b, _) in zip(qator, qator[1:]):
                faces += [[a + i, a + (i + 1) % nn, b + (i + 1) % nn, b + i] for i in range(nn)]
            halqa.append(qator[-1])
            if j == 0:
                birinchi = qator[0]
        if chet:
            self.qosh(verts, norms, faces, chet, sim)
            faces = []
        # ichi: chekka halqa + egrilik chiziqlari kesishgan nuqtalar
        P2, E, asl = [], [], []
        for k0, q in halqa:
            b = len(P2)
            P2 += [V(x) for x in q]
            asl += [k0 + i for i in range(len(q))]
            E += [(b + i, b + (i + 1) % len(q)) for i in range(len(q))]
        chek = [q for _, q in halqa]
        us, vs = list(Y.us), list(Y.vs)
        lo, hi = [min(p[k] for p in chek[0]) for k in (0, 1)], [max(p[k] for p in chek[0]) for k in (0, 1)]
        if us or vs:
            us = [u for u in us if lo[0] < u < hi[0]] or [(lo[0] + hi[0]) / 2]
            vs = [v for v in vs if lo[1] < v < hi[1]] or [(lo[1] + hi[1]) / 2]
            cheti = [(V(a), V(b)) for q in chek for a, b in zip(q, q[1:] + q[:1])]
            for u in us:
                for v in vs:
                    if ichida((u, v), chek[0]) and not any(ichida((u, v), t) for t in chek[1:]):
                        x = V((u, v))
                        if all(uzoq(x, a, b) > .006 for a, b in cheti):
                            P2.append(x)
                            asl.append(None)
        vo, _, fo, ov, _, _ = delaunay_2d_cdt(P2, E, [], 0, 1e-6)
        xar = []
        for i, p in enumerate(vo):
            a = next((asl[k] for k in ov[i] if k < len(asl) and asl[k] is not None), None) if ov[i] else None
            if a is None:
                a = len(verts)
                verts.append(nuqta(p.x, p.y, 0))
                norms.append(Y.N(p.x, p.y))
            xar.append(a)
        for t in fo:
            c = sum((vo[i] for i in t), V((0, 0))) / len(t)
            if ichida(c, chek[0]) and not any(ichida(c, h) for h in chek[1:]):
                faces.append([xar[i] for i in t])
        if orqa:
            a, q = birinchi
            b = len(verts)
            verts += [verts[a + i] for i in range(len(q))]
            norms += [-Y.N(*x) for x in q]
            _, _, fo, ov, _, _ = delaunay_2d_cdt([V(x) for x in q], [(i, (i + 1) % len(q)) for i in range(len(q))], [], 1, 1e-6)
            faces += [[b + ov[i][0] for i in t] for t in fo if all(ov[i] for i in t)]
        self.qosh(verts, norms, faces, m, sim)

    # -- bmesh'dan: yo'nalishlar yuza kattaligiga qarab, o'tkir qirrada bo'linadi --
    def bm(self, bm, m, burchak=38, sim=False):
        bm.normal_update()
        chek = math.cos(math.radians(burchak))
        v, n, f, bor = [], [], [], {}
        for y in bm.faces:
            idx = []
            for x in y.verts:
                t = V((0, 0, 0))
                for g in x.link_faces:
                    if g.normal.dot(y.normal) > chek:
                        t += g.normal * g.calc_area()
                t = t.normalized() if t.length > 1e-12 else y.normal
                k = (x.index, round(t.x, 3), round(t.y, 3), round(t.z, 3))
                if k not in bor:
                    bor[k] = len(v)
                    v.append(x.co.copy())
                    n.append(t)
                idx.append(bor[k])
            f.append(idx)
        self.qosh(v, n, f, m, sim)
        bm.free()

    def quti(self, c, s, m, r=.008, seg=2, bur=(0, 0, 0), sim=False, tor=None):
        """Yumaloq qirrali quti: markazi, o'lchami. tor=(kx, ky) — tepasi shuncha toraygan."""
        b = bmesh.new()
        bmesh.ops.create_cube(b, size=1)
        for x in b.verts:
            k = tor if tor and x.co.z > 0 else (1, 1)
            x.co = V((x.co.x * s[0] * k[0], x.co.y * s[1] * k[1], x.co.z * s[2]))
        if r > 0 and self.q > .35:
            bmesh.ops.bevel(b, geom=b.edges[:], offset=min(r, min(s) * .45), segments=self.seg(seg, 1), profile=.5, affect='EDGES')
        T = Matrix.Translation(c) @ (Matrix.Rotation(bur[2], 4, 'Z') @ Matrix.Rotation(bur[1], 4, 'Y') @ Matrix.Rotation(bur[0], 4, 'X'))
        b.transform(T)
        b.verts.index_update()
        self.bm(b, m, sim=sim)

    def tortma(self, yol, kesim, m, yopiq=False, tepa=(0, 0, 1), sim=False, qopqoq=True, burchak=38):
        """Kesimni yo'l bo'ylab tortadi. kesim — (yon, tepa) nuqtalari."""
        P = [V(p) for p in yol]
        n, T = len(P), V(tepa)
        b = bmesh.new()
        qat = []
        for i, p in enumerate(P):
            a = P[i - 1] if i or yopiq else None
            c = P[(i + 1) % n] if i < n - 1 or yopiq else None
            e = (p - a).normalized() if a is not None else (c - p).normalized()
            f = (c - p).normalized() if c is not None else e
            t = (e + f).normalized()
            yon = t.cross(T).normalized()
            up = yon.cross(t).normalized()
            k = 1 / max(.4, t.dot(e))
            qat.append([b.verts.new(p + yon * x * k + up * z) for x, z in kesim])
        L = len(kesim)
        for i in range(n if yopiq else n - 1):
            A, B = qat[i], qat[(i + 1) % n]
            for j in range(L):
                b.faces.new((A[j], A[(j + 1) % L], B[(j + 1) % L], B[j]))
        if qopqoq and not yopiq:
            b.faces.new(qat[0])
            b.faces.new(qat[-1])
        bmesh.ops.recalc_face_normals(b, faces=b.faces[:])
        b.verts.index_update()
        self.bm(b, m, burchak, sim)

    def quvur(self, yol, r, m, seg=10, yopiq=False, sim=False, yumaloq=0):
        if yumaloq:
            yol = yum3(yol, yumaloq, self.seg(5, 2))
        k = self.seg(seg, 5)
        a = V(yol[1]) - V(yol[0])
        self.tortma(yol, [(r * math.cos(i / k * math.tau), r * math.sin(i / k * math.tau)) for i in range(k)], m, yopiq, (0, 1, 0) if abs(a.normalized().z) > .9 else (0, 0, 1), sim, burchak=70)

    def aylanma(self, prof, m, seg=24, markaz=(0, 0, 0), oq='X', sim=False, burchak=38):
        """Chiziqni o'q atrofida aylantiradi: prof — (radius, o'q bo'ylab joyi)."""
        k = self.seg(seg, 8)
        b = bmesh.new()
        qat = []
        for r, x in prof:
            if r < 1e-6:
                qat.append([b.verts.new((x, 0, 0))])
            else:
                qat.append([b.verts.new((x, r * math.cos(i / k * math.tau), r * math.sin(i / k * math.tau))) for i in range(k)])
        for A, B in zip(qat, qat[1:]):
            for i in range(k):
                j = (i + 1) % k
                y = [A[i % len(A)], A[j % len(A)], B[j % len(B)], B[i % len(B)]]
                y = [x for t, x in enumerate(y) if x not in y[:t]]
                if len(y) > 2:
                    b.faces.new(y)
        bmesh.ops.recalc_face_normals(b, faces=b.faces[:])
        R = {'X': Matrix.Identity(4), 'Y': Matrix.Rotation(math.pi / 2, 4, 'Z'), 'Z': Matrix.Rotation(-math.pi / 2, 4, 'Y')}[oq]
        b.transform(Matrix.Translation(markaz) @ R)
        b.verts.index_update()
        self.bm(b, m, burchak, sim)

    def yozuv(self, matn, joy, m, boyi=.1, qalin=.01, eni=None, bur=(0, 0, 0), sim=False):
        """Bo'rtma harflar: joy — markazi, matn X bo'ylab yoziladi, +Z ga qarab bo'rtadi."""
        c = bpy.data.curves.new('yozuv', 'FONT')
        c.body, c.align_x, c.align_y, c.size = matn, 'CENTER', 'CENTER', 1
        c.extrude, c.resolution_u, c.offset = .5, max(1, round(3 * self.q)), .018
        o = bpy.data.objects.new('yozuv', c)
        bpy.context.scene.collection.objects.link(o)
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        b = bmesh.new()
        b.from_mesh(me)
        xs, ys = [x.co.x for x in b.verts], [x.co.y for x in b.verts]
        sx, sy = max(xs) - min(xs), max(ys) - min(ys)
        ky = boyi / sy
        kx = eni / sx if eni else ky
        for x in b.verts:
            x.co = V(((x.co.x - (max(xs) + min(xs)) / 2) * kx, (x.co.y - (max(ys) + min(ys)) / 2) * ky, x.co.z * qalin))
        b.transform(Matrix.Translation(joy) @ Matrix.Rotation(bur[2], 4, 'Z') @ Matrix.Rotation(bur[1], 4, 'Y') @ Matrix.Rotation(bur[0], 4, 'X'))
        bmesh.ops.remove_doubles(b, verts=b.verts[:], dist=1e-5)
        b.verts.index_update()
        bpy.data.objects.remove(o)
        bpy.data.curves.remove(c)
        bpy.data.meshes.remove(me)
        if sim:   # ikkinchi yonida ham o'qiladigan bo'lsin: aks emas, aylantirilgan nusxa
            b2 = b.copy()
            b2.transform(Matrix.Rotation(math.pi, 4, 'Z') @ Matrix.Translation((0, -2 * joy[1], 0)))
            b2.verts.index_update()
            self.bm(b2, m, 20)
        self.bm(b, m, 20)

    # -- Blender obyekti --
    def obyekt(self, kol, soya=None, **belgi):
        me = bpy.data.meshes.new(self.nom)
        me.from_pydata(self.v, [], self.f)
        nomlar = list(dict.fromkeys(self.m))
        for x in nomlar:
            me.materials.append(blender_mat(x))
        me.polygons.foreach_set('material_index', [nomlar.index(x) for x in self.m])
        me.polygons.foreach_set('use_smooth', [True] * len(self.f))
        if soya:
            a = me.attributes.new('soya', 'FLOAT', 'POINT')
            a.data.foreach_set('value', soya)
        me.update()
        me.normals_split_custom_set_from_vertices(self.n)
        o = bpy.data.objects.new(self.nom, me)
        for k, x in belgi.items():
            o[k] = x
        kol.objects.link(o)
        return o


def uzoq(p, a, b):
    d = b - a
    t = max(0, min(1, (p - a).dot(d) / max(1e-12, d.length_squared)))
    return (p - a - d * t).length


def yum3(pts, r, seg):
    """3D siniq chiziqning burchaklarini yumaloqlaydi."""
    P = [V(p) for p in pts]
    out = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]):
        e, f = (a - b), (c - b)
        d = min(r, e.length * .49, f.length * .49)
        s, t = b + e.normalized() * d, b + f.normalized() * d
        out += [(1 - k / seg) ** 2 * s + 2 * (k / seg) * (1 - k / seg) * b + (k / seg) ** 2 * t for k in range(seg + 1)]
    return out + [P[-1]]


def soyala(qismlar, nurlar=20, uz=.55, kuch=.85, faqat=None):
    """Tirqish va chuqur joylar to'qroq: har uchdan atrofga nur yuborib, qanchasi to'silganini sanaydi."""
    v, f = [], []
    for q in qismlar:
        k = len(v)
        v += q.v
        f += [[i + k for i in y] for y in q.f]
    f.append([len(v), len(v) + 1, len(v) + 2, len(v) + 3])
    v += [(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)]
    T = BVHTree.FromPolygons(v, f)
    rnd = random.Random(7)
    yon = []
    for i in range(nurlar):
        z, a = 1 - (i + .5) / nurlar, i * 2.39996
        s = math.sqrt(1 - z * z)
        yon.append((s * math.cos(a), s * math.sin(a), max(z, .08)))
    out = []
    for q in (faqat or qismlar):
        natija = []
        for p, n in zip(q.v, q.n):
            n = V(n)
            t = n.orthogonal().normalized()
            b = n.cross(t)
            p0, jami, tosildi = V(p) + n * .004, 0, 0
            for x, y, z in yon:
                h = T.ray_cast(p0, (t * x + b * y + n * z).normalized(), uz)
                jami += z
                if h[0] is not None:
                    tosildi += z * (1 - h[3] / uz) ** .7
            natija.append(max(.12, 1 - kuch * tosildi / jami))
        out.append(natija)
    return out


def blender_mat(nom):
    m = bpy.data.materials.get('L ' + nom)
    if m:
        return m
    d = MATLAR[nom]
    m = bpy.data.materials.new('L ' + nom)
    m.use_nodes = True
    n = m.node_tree.nodes
    p = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    rang = lin(BOYOQ) if d['boyoq'] else d['rang']
    p.inputs['Base Color'].default_value = (*rang, 1)
    p.inputs['Roughness'].default_value = d['gadir']
    p.inputs['Metallic'].default_value = d['metall']
    if d['boyoq']:
        p.inputs['Coat Weight'].default_value = 1
        p.inputs['Coat Roughness'].default_value = .04
    if d['porlash']:
        p.inputs['Emission Color'].default_value = (*d['rang'], 1)
        p.inputs['Emission Strength'].default_value = d['porlash']
    if d['tiniq'] is not None:
        p.inputs['Alpha'].default_value = max(.12, d['tiniq'])
        m.surface_render_method = 'BLENDED'
    elif not d['porlash']:   # burchaklardagi soya (o'yinda ham shu)
        a = n.new('ShaderNodeAttribute')
        a.attribute_name = 'soya'
        k = n.new('ShaderNodeMix')
        k.data_type, k.blend_type = 'RGBA', 'MULTIPLY'
        k.inputs[0].default_value = 1
        k.inputs[6].default_value = (*rang, 1)
        m.node_tree.links.new(a.outputs['Color'], k.inputs[7])
        m.node_tree.links.new(k.outputs[2], p.inputs['Base Color'])
    m.diffuse_color = (*rang, 1 if d['tiniq'] is None else .4)
    # o'yin uchun ma'lumot: blender/chiqarish.py shuni o'qiydi
    m['oyin'] = {'nom': nom, 'rang': d['rang'], 'porlash': d['porlash'], 'gadir': d['gadir'], 'metall': d['metall'], 'boyoq': d['boyoq'], 'tiniq': -1 if d['tiniq'] is None else d['tiniq'], 'tormoz': d['tormoz']}
    return m


BOYOQ = '#c2410c'
