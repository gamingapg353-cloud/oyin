# Blender modeli -> o'yin fayli (static/avto/<id>.bin): kuzov, oyna, g'ildiraklar, ranglar va chiroqlar.
#   blender -b -P blender/chiqarish.py -- lochin 1 static/avto/lochin.bin
# O'qiydigani: static/js/game_avto.js (modelOl). Tuzilishi miniapp/avto/*.bin dagi kabi, faqat yo'nalish 16 bitli sakkizyoqda.
# Sahnadagi obyektlar belgisi (Custom Properties): qism = kuzov | shisha | aylanadi | turadi; agar = kit | spoiler (tyuning); old = 1 (oldingi g'ildirak).
import gzip
import json
import math
import os
import struct
import sys
import bpy
import numpy as np


def bolak(o, joy=True):
    """Obyekt -> uchlar (metr, o'yin o'qlarida), yo'nalish, rang va belgilar. Material turlari oraliqlar bo'lib turadi: tyuning shularni o'zgartiradi."""
    me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    me.calc_loop_triangles()
    n3 = len(me.loop_triangles)
    L = np.zeros(n3 * 3, np.int32)
    me.loop_triangles.foreach_get('loops', L)
    mi = np.zeros(n3, np.int32)
    me.loop_triangles.foreach_get('material_index', mi)
    vi = np.zeros(len(me.loops), np.int32)
    me.loops.foreach_get('vertex_index', vi)
    P = np.zeros(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', P)
    N = np.zeros(len(me.loops) * 3, np.float32)
    me.corner_normals.foreach_get('vector', N)
    P, N = P.reshape(-1, 3), N.reshape(-1, 3)
    if joy:
        M = np.array(o.matrix_world)
        P = P @ M[:3, :3].T + M[:3, 3]
        N = N @ np.linalg.inv(M[:3, :3])
        N /= np.maximum(1e-9, np.linalg.norm(N, axis=1, keepdims=True))
    s = np.ones(len(P), np.float32)
    if 'soya' in me.attributes:
        me.attributes['soya'].data.foreach_get('value', s)
    p, n, m = P[vi[L]], N[L], np.repeat(mi, 3)
    s = s[vi[L]]
    # Blender: oldi -Y, tepasi +Z -> o'yin ustaxonasi: oldi -z, tepasi +y
    ay = lambda a: np.stack([-a[:, 0], a[:, 2], a[:, 1]], 1)
    p, n = ay(p), ay(n)
    if not joy:                              # g'ildirak: tashqi tomoni +x ga qarab turishi kerak (chapdagisi — aksi)
        p[:, 0], n[:, 0] = -p[:, 0], -n[:, 0]
    C, A, tur = np.zeros((len(p), 4)), np.zeros((len(p), 4)), np.zeros(len(p), np.int32)
    TUR = {'boyoq': 1, 'disk': 2, 'oyna': 3}
    for i, x in enumerate(me.materials):
        d = x['oyin']
        k = m == i
        oyna = d['tiniq'] >= 0
        kuch = np.ones(k.sum()) if d['porlash'] > .5 or oyna else s[k]
        C[k, :3] = np.sqrt(np.array(list(d['rang']))[None] * kuch[:, None])
        C[k, 3] = d['tiniq'] if oyna else 0
        A[k] = [d['boyoq'], d['porlash'] / 8, d['gadir'], 0 if d['tormoz'] else (d['metall'] + 1) / 2]
        tur[k] = TUR.get(d['nom'], 0)
    C, A = np.rint(C * 255).astype(np.uint8), np.rint(A * 255).astype(np.uint8)
    # yo'nalish — sakkizyoqqa yoyilgan ikki son
    q = n / np.maximum(1e-9, np.abs(n).sum(1, keepdims=True))
    u, v = q[:, 0].copy(), q[:, 1].copy()
    k = q[:, 2] < 0
    u[k], v[k] = (1 - np.abs(q[k, 1])) * np.where(q[k, 0] < 0, -1, 1), (1 - np.abs(q[k, 0])) * np.where(q[k, 1] < 0, -1, 1)
    okt = np.rint(np.stack([u, v], 1) * 1023).astype(np.int16) * 32
    lo, eni = p.min(0), np.maximum(1e-4, p.max(0) - p.min(0))
    pos = np.rint((p - lo) / eni * 65535).astype(np.uint16)
    # bir xil uchlar birlashadi, turlari bo'yicha tartib bilan turadi
    kalit = np.concatenate([tur[:, None].astype(np.int64), pos.astype(np.int64), okt.astype(np.int64), C.astype(np.int64), A.astype(np.int64)], 1)
    _, birinchi, idx = np.unique(kalit, axis=0, return_index=True, return_inverse=True)
    t = idx.reshape(-1, 3)
    if not joy:
        t = t[:, ::-1]
    t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
    # chizish tartibi: birinchi uchragan uch — birinchi (videokarta xotirasi va siqish uchun yaxshi), lekin turlar ajralib tursin
    tb = tur[birinchi]
    t = t[np.argsort(tb[t[:, 0]], kind='stable')]
    if len(birinchi) > 65535:
        raise SystemExit(f"{o.name}: nuqtalar juda ko'p ({len(birinchi)})")
    son = {str(x): [int(np.searchsorted(tb, x)), int(np.searchsorted(tb, x, 'right'))] for x in (1, 2, 3) if (tb == x).any()}
    bosh = {'n': len(birinchi), 'i': int(t.size), 'lo': [round(float(x), 5) for x in lo], 'size': [round(float(x), 5) for x in eni], 'tur': son}
    return bosh, [pos[birinchi], okt[birinchi], C[birinchi], A[birinchi], t.astype(np.uint16).reshape(-1)]


def chiqar(sahna, fayl):
    M = sahna['mashina']
    qism, buf, hammasi, bor = [], [], [], {}
    for o in sahna.collection.all_objects:
        t = o.get('qism')
        if o.type != 'MESH' or t not in ('kuzov', 'shisha', 'aylanadi', 'turadi'):
            continue
        if o.data.name in bor:           # shu shakl faylda bor (orqa g'ildirak): faqat joyi yoziladi
            h, b = {'nusxa': bor[o.data.name]}, None
        else:
            h, b = bolak(o, t in ('kuzov', 'shisha'))
            bor[o.data.name] = len(qism)
        h['q'] = t
        if o.get('agar'):
            h['agar'] = o['agar']
        elif t == 'kuzov':
            hammasi.append(h)
        if t in ('aylanadi', 'turadi'):
            x, y, z = o.location
            h.update(w=[round(abs(x), 4), round(z, 4), round(y, 4), round(o['radius'], 4)], old=int(bool(o['old'])))
        qism.append(h)
        buf.append(b)
    k = hammasi[0]
    ust = [k['lo'][i] + k['size'][i] for i in range(3)]
    bosh = {'id': M['id'], 'o': [round(k['size'][2], 3), M['eni'], round(ust[1], 3), round(ust[1], 3)], 'rang': M['rang'], 'plate': [list(M['raqam_old']), list(M['raqam_orqa'])], 'parts': qism}
    bosh |= {x: M[x] for x in ('osma', 'tom_chiroq') if x in M}      # o'yinda: osmaning yumshoqligi, tomida chiroq bormi
    pad = lambda n: (4 - n % 4) % 4
    matn = json.dumps(bosh, separators=(',', ':'))
    matn += ' ' * pad(len(matn))
    out = [struct.pack('<I', len(matn)), matn.encode('latin1')]
    for b in filter(None, buf):
        for a in b:
            x = a.tobytes()
            out += [x, b'\0' * pad(len(x))]
    z = gzip.compress(b''.join(out), 9, mtime=0)
    os.makedirs(os.path.dirname(fayl), exist_ok=True)
    with open(fayl, 'wb') as f:
        f.write(z)
    print(f"{fayl}: {len(z) // 1024} KB, uchburchak {sum(h.get('i', 0) for h in qism) // 3}, uchlar {sum(h.get('n', 0) for h in qism)}, o'lchami {bosh['o']}")


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]
    P = os.path.dirname(os.path.abspath(__file__))
    g = {'__name__': 'model', 'SIFAT': float(a[1]), 'PAPKA': P}
    exec(compile(open(os.path.join(P, a[0] + '.py'), encoding='utf-8').read(), a[0] + '.py', 'exec'), g)
    s = g['yasa']()
    bpy.context.view_layer.update()
    chiqar(s, os.path.abspath(a[2]))
