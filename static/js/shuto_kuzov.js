// Mashina kuzovini yasaydigan "zavod": haqiqiy mashinaning o'lchamlaridan silliq kuzov, oyna, chiroq va disklar chiqadi.
// Har bir mashinaning o'lchamlari — shuto_mashinalar.js da. O'lchov — metr:
//   s — old bamperdan orqaga (0 … uzunligi), y — yerdan balandligi, x — o'rtadan o'ngga (chap tomoni aksi bo'ladi).
import * as THREE from 'three';
import { G } from './geo.js';
import { PI, TAU, sin, cos, abs, max, min, sqrt, pow, hypot, lerp, clamp, atan2 } from './util.js';

// [rang, porlash, g'adir-budurlik, metall, bo'yaladimi]
export const MAT = {
  body: ['#ffffff', 0, .22, .25, 1], roof: ['#ffffff', 0, .22, .25, 1],
  glass: ['#05070b', 0, .04, .15], dark: ['#07080b', 0, .5, .1], gloss: ['#08090c', 0, .12, .1], plastic: ['#14161a', 0, .72, 0],
  mesh: ['#050608', 0, .75, .2], chrome: ['#c3c9d2', 0, .13, .95], satin: ['#8d949f', 0, .32, .9], steel: ['#5b616b', 0, .4, .8], carbon: ['#0d0f13', 0, .25, .35],
  lamp: ['#141a22', 0, .05, .45], lens: ['#8f9aa8', 0, .08, .7], led: ['#f2f7ff', 6, .3, 0], bulb: ['#fff4dc', 5, .3, 0], drl: ['#eaf3ff', 3.2, .3, 0],
  red: ['#ff1226', 3.6, .3, -1], redg: ['#5a0610', .35, .08, .1], redl: ['#b80f1c', .9, .1, .1], amber: ['#ff8a14', 1.1, .2, 0], white: ['#dfe3e8', 0, .25, .1],
  // uya — chiroqning ichi, koz — ko'zgu, ich / charm / tikuv — salon, qora — bo'yalmagan ingichka hoshiya
  uya: ['#0b0d11', 0, .28, .5], koz: ['#39424d', 0, .03, 1], ich: ['#0c0d10', 0, .8, 0], charm: ['#1a1b1f', 0, .55, 0], qaytar: ['#aab4c0', 0, .12, .95], qora: ['#0a0b0d', 0, .3, 0], neytral: ['#43474f', 0, .35, .6],
  gap: ['#030304', 0, .9, 0], soya: ['#8a8a8a', 0, .30, .2, 1], tyre: ['#0b0c0e', 0, .92, 0], rubber: ['#0a0b0d', 0, .8, 0], disc: ['#4a4e55', 0, .42, .8], caliper: ['#c4161c', 0, .3, .2], gold: ['#caa24a', 0, .22, .9], wood: ['#3a1d10', 0, .3, .1],
};

// Shaffof qatlam: [rang, g'adir-budurlik, metall, qoramtirligi 0…1]. Oyna, fara qopqog'i, orqa chiroqning qizil shishasi
export const SHAFFOF = { glass: ['#07090c', .03, .1, .60], shisha: ['#c8d4e2', .02, 0, .07], qizil: ['#9c0714', .05, 0, .50], tutun: ['#0c0d10', .04, 0, .55], sariq: ['#d06a08', .05, 0, .5] };

// Nuqtalar orqali silliq egri chiziq (oshib ketmaydi). Uchinchi son 1 — shu yerda burchak
export function curve(P) {
  if (typeof P === 'number') return () => P;
  const n = P.length, d = [], L = [], R = [];
  for (let i = 0; i < n - 1; i += 1) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0] || 1e-6));
  for (let i = 0; i < n; i += 1) {
    const a = d[i - 1], b = d[i];
    if (a === undefined || b === undefined) L[i] = R[i] = a ?? b ?? 0;
    else if (P[i][2]) { L[i] = a; R[i] = b; } else if (a * b <= 0) L[i] = R[i] = 0;
    else { const h0 = P[i][0] - P[i - 1][0], h1 = P[i + 1][0] - P[i][0], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; L[i] = R[i] = (w1 + w2) / (w1 / a + w2 / b); }
  }
  return (s) => {
    if (s <= P[0][0]) return P[0][1];
    if (s >= P[n - 1][0]) return P[n - 1][1];
    let i = 0; while (s > P[i + 1][0]) i += 1;
    const h = P[i + 1][0] - P[i][0], t = (s - P[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * R[i] + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * h * L[i + 1];
  };
}
const smin = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
export const mirror = (g, f) => { for (const s of [1, -1]) { g.push(0, 0, 0, 0, 0, 0, s, 1, 1); f(s); g.pop(); } };

// Ko'p nuqtali egri chiziqdan n tasini tanlaydi: egilgan joyida ko'proq
function pick(pts, n, bend) {
  const acc = [0];
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1], b = pts[i], c = pts[min(pts.length - 1, i + 1)];
    const t0 = atan2(b[1] - a[1], b[0] - a[0]), t1 = atan2(c[1] - b[1], c[0] - b[0]);
    let da = abs(t1 - t0); if (da > PI) da = TAU - da;
    acc.push(acc[i - 1] + hypot(b[0] - a[0], b[1] - a[1]) + (i < pts.length - 1 ? da * bend : 0));
  }
  const T = acc[acc.length - 1], out = []; let k = 0;
  for (let j = 0; j <= n; j += 1) { const w = T * j / n; while (k < acc.length - 2 && acc[k + 1] < w) k += 1; out.push(k + clamp((w - acc[k]) / (acc[k + 1] - acc[k] || 1))); }
  return out; // kasr indekslar
}

// Ko'rinishlar: yuzadagi nuqta -> rasm tekisligi. Mashinani yondan, olddan, orqadan, tepadan chizilgandek belgilash uchun
const VIEW = {
  side: { q: (p) => [p[2], p[1]], d: [1, 0, 0] }, front: { q: (p) => [p[0], p[1]], d: [0, 0, -1] },
  rear: { q: (p) => [p[0], p[1]], d: [0, 0, 1] }, top: { q: (p) => [p[0], p[2]], d: [0, 1, 0] },
};
const OQ = { side: [2, 1], front: [0, 1], rear: [0, 1], top: [0, 2] }; // qaysi ikki o'q qaraladi (VIEW.q bilan bir xil)
const area = (P) => { let a = 0; for (let i = 0; i < P.length; i += 1) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length]; a += x0 * y1 - x1 * y0; } return a / 2; };
export const ccw = (P) => (area(P) < 0 ? [...P].reverse() : P);
/** Burchaklarini yumaloqlaydi: r — son yoki har burchakka alohida ro'yxat. */
export function round(P, r = .02, n = 4) {
  const out = [];
  P.forEach((p, i) => {
    const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], q = p[2] ?? (Array.isArray(r) ? r[i] : r);
    if (!q) { out.push([p[0], p[1]]); return; }
    const la = hypot(a[0] - p[0], a[1] - p[1]), lb = hypot(b[0] - p[0], b[1] - p[1]), k = min(q, la * .49, lb * .49);
    const A = [p[0] + (a[0] - p[0]) / la * k, p[1] + (a[1] - p[1]) / la * k], B = [p[0] + (b[0] - p[0]) / lb * k, p[1] + (b[1] - p[1]) / lb * k];
    for (let j = 0; j <= n; j += 1) { const t = j / n, u = 1 - t; out.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]); }
  });
  return out;
}
export const circle = (x, y, r, n = 24, ry = r, rot = 0) => range(0, n - 1, n - 1).map((i) => { const a = i / n * TAU, u = cos(a) * r, v = sin(a) * ry; return [x + u * cos(rot) - v * sin(rot), y + u * sin(rot) + v * cos(rot)]; });
/** Nuqtalardan silliq chiziq. */
export function spline(P, n = 6, closed = false) {
  const m = P.length, at = (i) => (closed ? P[(i + m) % m] : P[clamp(i, 0, m - 1)]), out = [];
  for (let i = 0; i < (closed ? m : m - 1); i += 1) for (let j = 0; j < n; j += 1) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], t = j / n;
    out.push([0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
  }
  if (!closed) out.push(P[m - 1].slice(0, 2));
  return out;
}
const convex = (P) => { for (let i = 0; i < P.length; i += 1) { const a = P[i], b = P[(i + 1) % P.length], c = P[(i + 2) % P.length]; if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < -1e-9) return false; } return true; };
// Botiq shaklni qavariq bo'laklarga ajratadi
function pieces(P) {
  P = ccw(P).filter((p, i, a) => { const q = a[(i + 1) % a.length]; return hypot(p[0] - q[0], p[1] - q[1]) > 1e-5; });
  if (convex(P)) return [P];
  const T = THREE.ShapeUtils.triangulateShape(P.map((p) => new THREE.Vector2(p[0], p[1])), []).map((t) => (area(t.map((i) => P[i])) < 0 ? [t[0], t[2], t[1]] : t));
  for (let again = true; again;) {
    again = false;
    for (let i = 0; i < T.length && !again; i += 1) for (let j = i + 1; j < T.length && !again; j += 1) {
      const A = T[i], B = T[j];
      for (let k = 0; k < A.length; k += 1) {
        const a = A[k], b = A[(k + 1) % A.length], at = B.findIndex((v, m) => v === b && B[(m + 1) % B.length] === a);
        if (at < 0) continue;
        const M = [...range(0, A.length - 1, A.length - 1).map((m) => A[(k + 1 + m) % A.length]), ...range(0, B.length - 3, max(1, B.length - 3)).slice(0, B.length - 2).map((m) => B[(at + 2 + m) % B.length])];
        if (new Set(M).size === M.length && convex(M.map((v) => P[v]))) { T[i] = M; T.splice(j, 1); again = true; }
        break;
      }
    }
  }
  return T.map((t) => t.map((i) => P[i]));
}

// Siniq chiziqqacha masofa (yurish yo'nalishining chapi — musbat) va chiziqning qayerida ekani (0…1)
function yol(P) {
  const n = P.length - 1, seg = [], len = [0];
  for (let i = 0; i < n; i += 1) { const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = hypot(dx, dy) || 1e-9; seg.push([P[i][0], P[i][1], dx / l, dy / l, l]); len.push(len[i] + l); }
  return (a, b) => {
    let best = 1e9, D = 0, U = 0;
    for (let i = 0; i < n; i += 1) {
      const [x, y, dx, dy, l] = seg[i], px = a - x, py = b - y, c = clamp(px * dx + py * dy, i ? 0 : -1e9, i === n - 1 ? 1e9 : l), ex = px - c * dx, ey = py - c * dy, d = ex * ex + ey * ey;
      if (d < best - 1e-12) { best = d; D = (dx * py - dy * px >= 0 ? 1 : -1) * sqrt(d); U = (len[i] + c) / len[n]; }
    }
    return [D, clamp(U)];
  };
}
// Ko'pburchak chetigacha masofa: ichi musbat. orta — x = 0 dagi tomoni chet hisoblanmaydi (mashinaning o'rtasi)
function ichi(P, orta) {
  const n = P.length, seg = []; for (let i = 0; i < n; i += 1) { const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; if (l > 1e-14) seg.push([a[0], a[1], dx, dy, l, orta && a[0] < 1e-4 && b[0] < 1e-4]); }
  return (x, y) => {
    let d = 1e9, c = false;
    for (const [ax, ay, dx, dy, l, yoq] of seg) { if ((ay > y) !== (ay + dy > y) && x < dx * (y - ay) / dy + ax) c = !c; if (yoq) continue; const t = clamp(((x - ax) * dx + (y - ay) * dy) / l), ex = x - ax - t * dx, ey = y - ay - t * dy; d = min(d, ex * ex + ey * ey); }
    return (c ? 1 : -1) * sqrt(d);
  };
}
/** Ko'pburchakni ichkariga e ga toraytiradi (x = 0 dagi nuqtalar o'rtada qoladi). */
export function ichkari(P, e, orta = true) {
  P = ccw(P); const n = P.length;
  return P.map((p, i) => {
    const a = P[(i + n - 1) % n], b = P[(i + 1) % n], N = (u, v) => { const dx = v[0] - u[0], dy = v[1] - u[1], l = hypot(dx, dy) || 1; return orta && u[0] < 1e-4 && v[0] < 1e-4 ? [0, 0, 1] : [-dy / l, dx / l, 0]; }, m = N(a, p), k = N(p, b);
    if (m[2] || k[2]) { const q = m[2] ? k : m; return [p[0], p[1] + (abs(q[1]) > .2 ? e / q[1] : 0)]; }
    const c = 1 + m[0] * k[0] + m[1] * k[1], h = min(3, 1 / max(c, .15)); return [max(orta && p[0] >= 0 ? 0 : -1e9, p[0] + (m[0] + k[0]) * e * h), p[1] + (m[1] + k[1]) * e * h];
  });
}

// Dumaloq qismlarning bo'laklari soni aniqlikka qarab kamayadi
const bol = (n, q, m = 3) => max(m, Math.round(n * q));
function kam(g, q) {
  if (q >= 1) return g;
  const { cyl, sphere, ring, tube } = g, k = sqrt(q);
  g.cyl = (a, b, h, n, ...x) => cyl.call(g, a, b, h, bol(n || 10, k, min(n || 10, 6)), ...x); g.sphere = (a, x, y, z, n = 10, m = 7, o) => sphere.call(g, a, x, y, z, bol(n, k, 5), bol(m, k, 4), o);
  g.ring = (R, a, n = 24, m = 6, ...x) => ring.call(g, R, a, bol(n, k, 8), 3, ...x); g.tube = (p, a, n = 6, o) => tube.call(g, p, a, 3, o); return g;
}

// Yozuv harflari: 6 birlik balandlikdagi chiziqlar
const HARF = {
  A: [[[0, 0], [2.2, 6], [4.4, 0]], [[.8, 2.1], [3.6, 2.1]]], B: [[[0, 0], [0, 6], [3, 6], [3.8, 5.2], [3.8, 3.8], [3, 3.1], [0, 3.1]], [[3, 3.1], [4, 2.3], [4, .8], [3.2, 0], [0, 0]]], C: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0], [3, 0], [4, 1]]],
  D: [[[0, 0], [0, 6], [2.8, 6], [4, 4.8], [4, 1.2], [2.8, 0], [0, 0]]], E: [[[3.8, 6], [0, 6], [0, 0], [3.8, 0]], [[0, 3], [3.2, 3]]], F: [[[3.8, 6], [0, 6], [0, 0]], [[0, 3], [3.2, 3]]], G: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2.7], [2.4, 2.7]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]], I: [[[.4, 0], [.4, 6]]], K: [[[0, 0], [0, 6]], [[4, 6], [0, 2.6]], [[1.4, 3.8], [4.2, 0]]], L: [[[0, 6], [0, 0], [3.6, 0]]], M: [[[0, 0], [0, 6], [2.4, 1.6], [4.8, 6], [4.8, 0]]], N: [[[0, 0], [0, 6], [4, 0], [4, 6]]],
  O: [[[1, 0], [0, 1], [0, 5], [1, 6], [3.2, 6], [4.2, 5], [4.2, 1], [3.2, 0], [1, 0]]], P: [[[0, 0], [0, 6], [3, 6], [4, 5.1], [4, 3.6], [3, 2.7], [0, 2.7]]], R: [[[0, 0], [0, 6], [3, 6], [4, 5.1], [4, 3.6], [3, 2.7], [0, 2.7]], [[2.2, 2.7], [4.1, 0]]], S: [[[4, 5.1], [3, 6], [1, 6], [0, 5.1], [0, 3.8], [1, 3.1], [3, 2.9], [4, 2.2], [4, .9], [3, 0], [1, 0], [0, .9]]],
  T: [[[0, 6], [4.2, 6]], [[2.1, 6], [2.1, 0]]], U: [[[0, 6], [0, 1], [1, 0], [3, 0], [4, 1], [4, 6]]], V: [[[0, 6], [2.2, 0], [4.4, 6]]], Y: [[[0, 6], [2.1, 3], [4.2, 6]], [[2.1, 3], [2.1, 0]]], Z: [[[0, 6], [4, 6], [0, 0], [4, 0]]], X: [[[0, 0], [4, 6]], [[0, 6], [4, 0]]],
  З: [[[0, 5.2], [1, 6], [3, 6], [4, 5.1], [4, 3.9], [3, 3.1], [1.6, 3.1]], [[3, 3.1], [4, 2.2], [4, .9], [3, 0], [1, 0], [0, .8]]], 5: [[[3.8, 6], [.4, 6], [.1, 3.4], [2.8, 3.6], [3.9, 2.7], [3.9, 1], [2.8, 0], [0, .3]]], 1: [[[.2, 4.8], [1.6, 6], [1.6, 0]]], 6: [[[3.6, 6], [1, 5], [0, 2.8], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2.4], [3, 3.4], [.3, 3]]], 3: [[[0, 6], [3.8, 6], [1.8, 3.6], [3, 3.6], [4, 2.6], [4, 1], [3, 0], [0, .3]]],
};

// Chok rangi: bo'yoq ustida — o'sha bo'yoqning to'q soyasi, qolgan joyda qora
const soya = (m) => (m === 'body' || m === 'roof' ? 'soya' : Array.isArray(m) && typeof m[0] === 'string' ? ['#' + [1, 3, 5].map((i) => Math.round(parseInt(m[0].slice(i, i + 2), 16) * .54).toString(16).padStart(2, '0')).join(''), ...m.slice(1)] : 'gap');
const MUHIM = new Set(['red', 'redl', 'drl', 'led', 'amber']);

export class Kuzov {
  /** q — aniqligi: 1 — o'z mashinangiz, .2 — uzoqdagi yo'lovchi mashina (uchburchagi kam). */
  constructor(D, q = 1, tiniq = q >= .3) {
    this.D = D; this.q = q; this.tiniq = tiniq; this.qosh = new Map(); this.t = []; this.g = kam(new G(), q); this.g.push(0, 0, -D.L / 2); this.lines = []; this.words = []; this.solo = []; this.oraliq = []; this.grids = {};
  }

  // ---- Kuzov: past qismi (bamperlar, eshiklar) va ustki yuzasi (kapot, yukxona) — bitta silliq to'r ----
  shell() {
    const { D, q: Q } = this, L = D.Lb || D.L;
    const bot = curve(D.bot), sh = curve(D.sh), top = curve(D.top), w = curve(D.w), nose = curve(D.nose), tail = curve(D.tail), lk = curve(D.lk ?? 2.2);
    const vk = D.vk || [0, .1, .32, .58, .8, .92, 1], secs = D.sec.map(([s, a]) => [s, curve(vk.map((v, i) => [v, a[i], (D.hard || []).includes(i) ? 1 : 0]))]);
    const ins = (s, v) => {
      let i = 0; while (i < secs.length - 1 && s > secs[i + 1][0]) i += 1;
      if (s <= secs[0][0] || i === secs.length - 1) return secs[s <= secs[0][0] ? 0 : i][1](v);
      const t = (s - secs[i][0]) / (secs[i + 1][0] - secs[i][0]), k = t * t * (3 - 2 * t); return lerp(secs[i][1](v), secs[i + 1][1](v), k);
    };
    const [af, bf, pf] = D.front, [ar, br, pr] = D.back;
    // burchakdan burchakka: th = 0 — oldinga (yoki orqaga) to'g'ri, PI/2 — yonga
    const end = (th, v, rear) => {
      const a = rear ? ar : af, b = curve(rear ? br : bf)(v), p = rear ? pr : pf, n0 = (rear ? tail : nose)(v), at = (d) => (rear ? L - d : d), W = (d) => w(at(d)) - ins(at(d), v), si = sin(th), co = cos(th);
      let t1 = 1e6; if (si > 1e-3) { t1 = W(a) / si; for (let i = 0; i < 6; i += 1) t1 = lerp(t1, W(max(n0, a - t1 * co)) / si, .7); }
      const A = b * (si / W(a)) ** 2, B = co, c = n0 - a; const t2 = A > 1e-7 ? (-B + sqrt(B * B - 4 * A * c)) / (2 * A) : co > 1e-4 ? -c / B : 1e6;
      const q = pow(pow(t1, -p) + pow(t2, -p), -1 / p), k = clamp((th - 1.1) / (PI / 2 - 1.1)), t = lerp(q, t1, k * k * (3 - 2 * k)); return [t * si, at(a - t * co)];
    };
    const fine = range(0, PI / 2, 200), nf = bol(D.nf || 18, Q, 5), ang = (rear) => { const P = fine.map((th) => end(th, .5, rear)); return pick(P, nf, .3).map((k) => { const i = Math.floor(k); return lerp(fine[i], fine[min(200, i + 1)], k - i); }); };
    const V = []; for (let i = 0; i < vk.length - 1; i += 1) { const n = max(Q < .5 ? 1 : 2, Math.ceil((vk[i + 1] - vk[i]) / (.055 / Q))); for (let k = 0; k < n; k += 1) V.push(lerp(vk[i], vk[i + 1], k / n)); } V.push(1);
    const hard = new Set((D.hard || []).map((i) => V.findIndex((v) => abs(v - vk[i]) < 1e-9)));
    const rows = []; // har biri: v -> [x, s]
    for (const th of ang(false)) rows.push((v) => end(th, v, false));
    const ns = bol(D.ns || 46, Q, 9); for (let i = 1; i < ns; i += 1) { const s = lerp(af, L - ar, i / ns); rows.push((v) => [w(s) - ins(s, v), s]); }
    for (const th of ang(true).reverse()) rows.push((v) => end(th, v, true));
    const U = bol(D.nu || 10, Q, 3), grid = rows.map((f) => {
      const col = V.map((v) => { const [x, s] = f(v); return [x, lerp(bot(s), sh(s), v), s]; }), [x, y, s] = col[col.length - 1], yc = top(s), k = lk(s);
      for (let j = 1; j <= U; j += 1) { const u = j === U ? 0 : cos(j / U * PI / 2), X = x * u; col.push([X, yc + (y - yc) * pow(u, k) + (D.lid ? D.lid(X, s, x) : 0), s]); }
      return col;
    });
    this.net(grid, 'k', hard, hard.has(V.length - 1) ? 0 : V.length - 1);
    this.at = { bot, sh, top, w, ins }; this.butun = this.t.slice(); // hali o'yilmagan, silliq kuzov: lab shunga yopishadi
  }

  // ---- Salon: oyna, tom, ustunlar ----
  cabin(c = this.D.cab, part = 'c') {
    const { D, q: Q } = this, H = curve(c.top), wb = curve(c.w), belt = c.belt ? curve(c.belt) : this.at.sh, tum = curve(c.tum), P = c.peak, crown = curve(c.crown ?? .05), curv = c.curv ?? .1, r = curve(c.r ?? .08), bf = c.bf ?? .25, br = c.br ?? .2, sq = c.sq ?? 2;
    const hF = (t) => H(min(t, P)), hR = (t) => H(max(t, P));
    const y = (x, s) => {
      const W = wb(s), q = pow(x / W, sq), roof = min(hF(s - bf * q), hR(s + br * q)) - crown(s) * q, m = tum(s), a = max(0, W - x), up = curv > 1e-4 ? (-m + sqrt(m * m + 4 * curv * a)) / (2 * curv) : a / m;
      return smin(roof, belt(s) + up, r(s));
    };
    const s0 = c.top[0][0], s1 = c.top[c.top.length - 1][0], line = range(0, 400, 400).map((i) => { const s = lerp(s0, s1, i / 400); return [s, H(s)]; });
    const st = pick(line, bol(c.ns || 54, Q, 12), .35).map((k) => { const i = Math.floor(k); return lerp(line[i][0], line[min(400, i + 1)][0], k - i); });
    const grid = st.map((s) => {
      const W = wb(s), F = range(0, 1, 160).map((t) => { const x = W * (1 - t * t * (3 - 2 * t) * .5 - t * .5); return [x, y(x, s)]; });
      const col = [[W + (c.lap ?? .02), belt(s) - .07, s]];
      for (const k of pick(F, bol(c.nt || 26, Q, 6), .12)) { const i = Math.floor(k), j = min(160, i + 1); col.push([lerp(F[i][0], F[j][0], k - i), lerp(F[i][1], F[j][1], k - i), s]); }
      col[col.length - 1][0] = 0; return col;
    });
    const from = this.t.length; this.net(grid, part, new Set()); this.roofY = (x, s) => y(x, s);
    // kuzovning yumaloq burchagidan chiqib qoladigan pastki etagi kerak emas
    const L = D.Lb || D.L, ends = (t) => t.p.every((p) => p[1] < belt(p[2]) + .004 && (p[2] > L - D.back[0] * .8 || p[2] < D.front[0] * .5)); this.t = this.t.filter((t, i) => i < from || !ends(t));
  }

  // To'rni uchburchaklarga aylantiradi, silliq yorug'lik uchun normallarini hisoblaydi
  // yumshoq — ustundagi shu nuqta atrofida (kapot cheti) yorug'lik sinib, chizilgandek iz qolmasin: normallar atrofga yoyiladi
  net(grid, part, hard, yumshoq = 0) {
    const n = grid.length, m = grid[0].length, face = [], cross = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
    for (let i = 0; i < n - 1; i += 1) { face.push([]); for (let j = 0; j < m - 1; j += 1) { const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1], p = cross(a, c, b), q = cross(a, d, c); face[i].push([p[0] + q[0], p[1] + q[1], p[2] + q[2]]); } }
    const nrm = (i, j, side) => {
      const s = [0, 0, 0];
      for (const a of [i - 1, i]) for (const b of [j - 1, j]) { if (a < 0 || b < 0 || a >= n - 1 || b >= m - 1 || (side && ((side > 0) !== (b === j)))) continue; const f = face[a][b]; s[0] += f[0]; s[1] += f[1]; s[2] += f[2]; }
      if (grid[i][j][0] < 1e-6) s[0] = 0;
      const l = hypot(...s); return l > 1e-12 ? s.map((v) => v / l) : [0, 1, 0];
    };
    const N = grid.map((c, i) => c.map((_, j) => (hard.has(j) ? [nrm(i, j, -1), nrm(i, j, 1)] : [nrm(i, j, 0)])));
    if (yumshoq) {
      // har nuqtaga atrofidagi (25 sm gacha, narigi yarmi ham) yuzalar normalining o'rtachasi; chetdan uzoqlashgan sari o'z normali qoladi
      const R = .25, katak = new Map(), key = (x, y, z) => (Math.floor(x / R) + 9) * 1e6 + (Math.floor(y / R) + 9) * 1e3 + Math.floor(z / R) + 9, chet = grid.map((c) => c[yumshoq]), ish = [];
      for (let i = 0; i < n; i += 1) for (let j = 1; j < m; j += 1) {
        const p = grid[i][j]; let d = 9; for (const e of chet) d = min(d, hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2])); if (d > .34 + R) continue;
        let yuza = 0; for (const a of [i - 1, i]) for (const b of [j - 1, j]) if (a >= 0 && b >= 0 && a < n - 1 && b < m - 1) yuza += hypot(...face[a][b]);
        const q = N[i][j][0]; if (d < .34 && !hard.has(j)) ish.push([i, j, d, p, q]);
        for (const z of p[0] < R ? [1, -1] : [1]) { const x = p[0] * z, k = key(x, p[1], p[2]); let l = katak.get(k); if (!l) katak.set(k, l = []); l.push([x, p[1], p[2], q[0] * z, q[1], q[2], yuza]); }
      }
      const yangi = ish.map(([, , d, p, q]) => {
        let x = 0, y = 0, z = 0;
        for (let a = -1; a < 2; a += 1) for (let b = -1; b < 2; b += 1) for (let c = -1; c < 2; c += 1) for (const e of katak.get(key(p[0] + a * R, p[1] + b * R, p[2] + c * R)) || []) { const r = (e[0] - p[0]) ** 2 + (e[1] - p[1]) ** 2 + (e[2] - p[2]) ** 2; if (r > R * R) continue; const g = Math.exp(-r / .018) * e[6]; x += e[3] * g; y += e[4] * g; z += e[5] * g; }
        const l = hypot(x, y, z); if (l < 1e-9) return q; const t = clamp((.34 - d) / .2), v = [q[0] + (x / l - q[0]) * t, q[1] + (y / l - q[1]) * t, q[2] + (z / l - q[2]) * t]; if (p[0] < 1e-6) v[0] = 0; const h = hypot(...v) || 1; return v.map((e) => e / h);
      });
      ish.forEach(([i, j], k) => { N[i][j] = [yangi[k]]; });
    }
    const put = (a, b, c, na, nb, nc) => { const f = cross(a, b, c); if (hypot(...f) < 1e-9) return; this.t.push({ p: [a, b, c], n: [na, nb, nc], m: 'body', k: part }); };
    for (let i = 0; i < n - 1; i += 1) for (let j = 0; j < m - 1; j += 1) {
      const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1], lo = (r) => N[r][j][N[r][j].length - 1], hi = (r) => N[r][j + 1][0];
      put(a, c, b, lo(i), hi(i + 1), lo(i + 1)); put(a, d, c, lo(i), hi(i), hi(i + 1));
    }
  }

  // ---- Relyef: silliq kuzovda haqiqiy mashinadagidek keskin qirra, bo'rtma va o'yiq chiqaradi ----
  // Uchburchaklar qirra bo'ylab aniq kesiladi, keyin qarash yo'nalishida h(a, b) ga suriladi va har tomonining yorug'lik
  // yo'nalishi alohida hisoblanadi — shuning uchun qirra to'r siyrak bo'lsa ham pichoqdek chiqadi. Bo'yashdan OLDIN chaqiriladi.
  relyef(view, o) {
    const { q, d } = VIEW[view], A = view === 'side' ? 2 : 0, B = view === 'top' ? 2 : 1, L = this.D.L, lim = o.s || (view === 'front' ? [-1, L * .45] : view === 'rear' ? [L * .55, L + 1] : [-1, L + 1]);
    const [x0, y0, x1, y1] = o.box, { h, on = 'k', kes, yaqin } = o, M = (o.max || .07) / clamp(this.q * 1.1, .35, 1), eps = 4e-4;
    const mk = (p, n) => ({ p, n, q: q(p), F: [] }), at = (v, i) => (v.F[i] ??= kes[i][0] === kes[0][0] ? (v.f ??= kes[0][0](v.q[0], v.q[1])) : kes[i][0](v.q[0], v.q[1]));
    const vaz = (v) => { if (v.p[2] < lim[0] || v.p[2] > lim[1]) return 0; const t = clamp((v.n[0] * d[0] + v.n[1] * d[1] + v.n[2] * d[2] - .05) / .28); return t * t * (3 - 2 * t); };
    const mix = (a, b, w) => { const n = a.n.map((e, i) => e + (b.n[i] - e) * w), l = hypot(...n) || 1; return mk(a.p.map((e, i) => e + (b.p[i] - e) * w), n.map((e) => e / l)); };
    const may = (T, R, chuq) => { // yaqin joyda uzun qirralarni teng ikkiga bo'ladi (qo'shni uchburchak ham xuddi shunday bo'linadi)
      let k = -1, far = M; if (chuq < 7) for (let i = 0; i < 3; i += 1) { const a = R[i].q, b = R[(i + 1) % 3].q, l = hypot(a[0] - b[0], a[1] - b[1]); if (l > far && yaqin((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) < l * .55) { far = l; k = i; } }
      if (k < 0) { T.push(R); return; } const a = R[k], b = R[(k + 1) % 3], c = R[(k + 2) % 3], m = mix(a, b, .5); may(T, [a, m, c], chuq + 1); may(T, [m, b, c], chuq + 1);
    };
    const out = [];
    for (const t of this.t) {
      if (t.k !== on) { out.push(t); continue; }
      const p0 = t.p[0], p1 = t.p[1], p2 = t.p[2]; if (max(p0[A], p1[A], p2[A]) < x0 || min(p0[A], p1[A], p2[A]) > x1 || max(p0[B], p1[B], p2[B]) < y0 || min(p0[B], p1[B], p2[B]) > y1) { out.push(t); continue; }
      const V = t.p.map((p, i) => mk(p, t.n[i])); if (!V.some(vaz)) { out.push(t); continue; }
      let T = []; may(T, V, 0);
      kes.forEach(([, list], i) => { for (const c of list) {
        const N = [];
        for (const R of T) {
          const e = R.map((v) => { const u = at(v, i) - c; return abs(u) < .0012 ? 0 : u; }); if (!(max(...e) > 0 && min(...e) < 0)) { N.push(R); continue; }
          const I = [], E = []; for (let k = 0; k < 3; k += 1) { const u = R[k], v = R[(k + 1) % 3], a = e[k], b = e[(k + 1) % 3]; if (a >= 0) I.push(u); if (a <= 0) E.push(u); if (a * b < 0) { const z = mix(u, v, a / (a - b)); z.F[i] = c; I.push(z); E.push(z); } }
          for (const P of [I, E]) for (let k = 1; k < P.length - 1; k += 1) N.push([P[0], P[k], P[k + 1]]);
        }
        T = N;
      } });
      for (const R of T) {
        const ca = (R[0].q[0] + R[1].q[0] + R[2].q[0]) / 3, cb = (R[0].q[1] + R[1].q[1] + R[2].q[1]) / 3, P = [], N = [];
        for (const v of R) {
          const w = vaz(v), z = h(v.q[0], v.q[1]); let a = v.q[0], b = v.q[1];
          // qirraning ustidagi nuqta: yorug'lik yo'nalishi uchburchakning o'zi turgan tomondan olinadi
          kes.forEach(([f, l, silliq], i) => { if (silliq) return; for (const c of l) { if (abs(at(v, i) - c) > .0022) continue; const z0 = f(ca, cb) - c; for (const t of [.06, .16, .35, .65, 1]) { a = v.q[0] + (ca - v.q[0]) * t; b = v.q[1] + (cb - v.q[1]) * t; const e = f(a, b) - c; if (e * z0 > 0 && abs(e) > eps * 1.5) break; } } });
          const ga = (h(a + eps, b) - h(a - eps, b)) / (2 * eps), gb = (h(a, b + eps) - h(a, b - eps)) / (2 * eps), nd = max(0, v.n[0] * d[0] + v.n[1] * d[1] + v.n[2] * d[2]) * w, n = [...v.n];
          n[A] -= ga * nd; n[B] -= gb * nd; if (!o.orta && v.p[0] < 1e-6) n[0] = 0; const l = hypot(...n) || 1;
          P.push([v.p[0] + d[0] * z * w, v.p[1] + d[1] * z * w, v.p[2] + d[2] * z * w]); N.push(n.map((e) => e / l));
        }
        out.push({ p: P, n: N, m: t.m, k: t.k });
      }
    }
    this.t = out; this.grids = {}; if (on === 'k') this.butun = out.filter((t) => t.k === 'k');
    return this;
  }

  /** Qirra: yo'l bo'ylab keskin chiziq. a — balandligi (son yoki [[ulush, balandlik], …]), u — chap (yon tomonda: tepa), p — o'ng (past) kengligi. */
  qirra(view, path, a, u, p, o = {}) {
    if (this.q < .3 && !o.katta) return this;
    const P = o.silliq === 0 ? path : spline(path, o.silliq || 6), f = yol(P), amp = curve(typeof a === 'number' ? (o.uch === 0 ? [[0, a], [1, a]] : [[0, 0], [o.uch ?? .14, a], [1 - (o.uch2 ?? o.uch ?? .14), a], [1, 0]]) : a), pw = o.pw ?? 2;
    const X = P.map((e) => e[0]), Y = P.map((e) => e[1]), m = max(u, p), lv = (w) => (w < .014 ? [w] : this.q < .5 ? [w * .5, w] : [w * .22, w * .52, w]);
    const masofa = (x, y) => f(x, y)[0];
    return this.relyef(view, { ...o, box: [min(...X) - m, min(...Y) - m, max(...X) + m, max(...Y) + m], kes: [[masofa, [0]], [masofa, [...lv(u), ...lv(p).map((e) => -e)], true]], max: o.max || max(.05, min(.1, m)),
      yaqin: (x, y) => { const [e] = f(x, y); return max(0, e - u, -p - e); }, h: (x, y) => { const [e, t] = f(x, y), w = e > 0 ? u : p, r = 1 - abs(e) / w; return r > 0 ? amp(t) * pow(r, pw) : 0; } });
  }

  /** Shakl: ko'pburchak ichini a metrga bo'rttiradi (+) yoki botiradi (-); cheti e kenglikda qiya. keskin — cheti pichoqdek. */
  shakl(view, poly, a, e = .03, o = {}) {
    if (this.q < .3 && !o.katta) return this;
    const P = ccw(round(poly, poly.map((p) => (view !== 'side' && p[0] < 1e-6 ? 0 : o.r ?? .02)))), f = ichi(P, view !== 'side'), X = P.map((p) => p[0]), Y = P.map((p) => p[1]), H = typeof a === 'function' ? a : () => a, S = o.keskin ? (t) => t : (t) => t * t * (3 - 2 * t);
    return this.relyef(view, { ...o, box: [min(...X), min(...Y), max(...X), max(...Y)], kes: [[f, o.keskin ? [0, e] : [0], !o.keskin], [f, o.keskin ? [] : this.q < .5 ? [e] : [e * .25, e * .6, e], true]], max: o.max || .06,
      yaqin: (x, y) => { const d = f(x, y); return max(0, -d, d - e); }, h: (x, y) => { const d = f(x, y); return d > 0 ? H(x, y) * S(min(1, d / e)) : 0; } });
  }

  /** G'ildirak usti bo'rtib turadi: R — kamon radiusi, out — bo'rtishi, w — kengligi. tekis — tekis tokcha (eni shuncha), keyin pastga tushadi. */
  bort(s, y, R, out, w, o = {}) {
    this.qosh.set(s, (this.qosh.get(s) || 0) + out * .92); const fl = o.flat ?? 0, tk = o.tekis || 0, pt = curve([[y - .30, o.past ?? .25], [y + .10, 1]]), rr = (a, b) => (fl ? pow(pow(abs(a - s), 2 + fl) + pow(abs(b - y), 2 + fl), 1 / (2 + fl)) : hypot(a - s, b - y)), pr = o.keskin ? (t) => (1 - t) ** 2 : (t) => (1 - t) ** 2 * (1 + 2 * t), Q = R + w + .02;
    return this.relyef('side', { ...o, box: [s - Q, y - .5, s + Q, y + Q], kes: [[rr, tk || o.keskin ? [R + tk] : [R], !(tk || o.keskin)], [rr, [R + tk + (w - tk) * .3, R + tk + (w - tk) * .62, R + w], true]], max: o.max || .08,
      yaqin: (a, b) => { const r = rr(a, b); return max(0, r - R - w, R - .05 - r); }, h: (a, b) => { const r = rr(a, b) - R, t = r <= tk ? 0 : (r - tk) / (w - tk); return t >= 1 ? 0 : out * pr(t) * pt(b); } });
  }

  // ---- Yuzadagi nuqtani topish ----
  grid(view, fresh, butun) {
    const nom = butun ? `${view}0` : view; if (!fresh && this.grids[nom]) return this.grids[nom];
    const { d } = VIEW[view], [A, B] = OQ[view], cells = new Map(), S = .09, all = butun ? this.butun : this.t;
    for (let id = 0; id < all.length; id += 1) {
      const t = all[id];
      if (t.k === 'g') continue; // fara qopqog'i — shaffof, orqasidagi ko'rinadi
      const f = t.n[0][0] * d[0] + t.n[0][1] * d[1] + t.n[0][2] * d[2] + t.n[1][0] * d[0] + t.n[1][1] * d[1] + t.n[1][2] * d[2]; if (f < .02) continue;
      const [P, Q, R] = t.p, x1 = max(P[A], Q[A], R[A]) / S, y0 = Math.floor(min(P[B], Q[B], R[B]) / S), y1 = max(P[B], Q[B], R[B]) / S;
      for (let a = Math.floor(min(P[A], Q[A], R[A]) / S); a <= x1; a += 1) for (let b = y0; b <= y1; b += 1) { const k = a * 4096 + b; let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(id); }
    }
    return (this.grids[nom] = { cells, all, S });
  }

  hit(view, a, b, on, butun) {
    const { cells, all, S } = this.grid(view, false, butun), { d } = VIEW[view], [i, j] = OQ[view]; let best = null, far = -1e9;
    for (const id of cells.get(Math.floor(a / S) * 4096 + Math.floor(b / S)) || []) {
      const t = all[id]; if (on && t.k !== on) continue;
      const [A, B, C] = t.p, D = (B[j] - C[j]) * (A[i] - C[i]) + (C[i] - B[i]) * (A[j] - C[j]); if (abs(D) < 1e-12) continue;
      const u = ((B[j] - C[j]) * (a - C[i]) + (C[i] - B[i]) * (b - C[j])) / D, v = ((C[j] - A[j]) * (a - C[i]) + (A[i] - C[i]) * (b - C[j])) / D, w = 1 - u - v;
      if (u < -.002 || v < -.002 || w < -.002) continue;
      const p = [0, 1, 2].map((k) => t.p[0][k] * u + t.p[1][k] * v + t.p[2][k] * w); if ((view === 'front' && p[2] > this.D.L * .45) || (view === 'rear' && p[2] < this.D.L * .55)) continue; // old chiroq chizig'i orqa qanotga tushmasin
      const z = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
      if (z > far) { far = z; const n = [0, 1, 2].map((k) => t.n[0][k] * u + t.n[1][k] * v + t.n[2][k] * w), l = hypot(...n) || 1; best = { p, n: n.map((e) => e / l), m: t.m }; }
    }
    return best;
  }

  /** Kuzov yuzasining bir bo'lagini boshqa materialga aylantiradi. o: in — ichkariga botirish, on — 'k' kuzov / 'c' salon, r — burchaklari. */
  paint(view, poly, mat, o = {}) {
    let P = o.r === undefined && !poly.some((p) => p[2]) ? poly : round(poly, poly.map((p) => (view !== 'side' && p[0] < 1e-6 ? 0 : o.r ?? 0))); P = ccw(P);
    const { q, d } = VIEW[view], L = this.D.L, lim = o.s || (view === 'front' ? [0, L * .45] : view === 'rear' ? [L * .55, L] : [-1, L + 1]), parts = pieces(P), min0 = o.min ?? .08;
    const X = P.map((p) => p[0]), Y = P.map((p) => p[1]), box = [min(...X), min(...Y), max(...X), max(...Y)], out = [], got = [];
    let wall = null;
    if (o.in) wall = this.border(view, P, o);
    const [i0, j0] = OQ[view];
    for (const t of this.t) {
      const p0 = t.p[0], p1 = t.p[1], p2 = t.p[2]; if (max(p0[i0], p1[i0], p2[i0]) <= box[0] || min(p0[i0], p1[i0], p2[i0]) >= box[2] || max(p0[j0], p1[j0], p2[j0]) <= box[1] || min(p0[j0], p1[j0], p2[j0]) >= box[3]) { out.push(t); continue; }
      const f = (t.n[0][0] + t.n[1][0] + t.n[2][0]) * d[0] + (t.n[0][1] + t.n[1][1] + t.n[2][1]) * d[1] + (t.n[0][2] + t.n[1][2] + t.n[2][2]) * d[2];
      if (t.k === 'g' || f / 3 < min0 || (o.xm && max(t.p[0][0], t.p[1][0], t.p[2][0]) < o.xm) || (o.on && t.k !== o.on) || (o.of && !o.of.includes(t.m)) || max(t.p[0][2], t.p[1][2], t.p[2][2]) <= lim[0] || min(t.p[0][2], t.p[1][2], t.p[2][2]) >= lim[1]) { out.push(t); continue; }
      const Q = t.p.map(q);
      let rest = [t.p.map((p, i) => ({ p, n: t.n[i], q: Q[i] }))], hit = false;
      for (const piece of parts) {
        const next = [];
        for (const poly0 of rest) {
          let inside = poly0; const outs = [];
          for (let i = 0; i < piece.length + 2 && inside.length; i += 1) { // oxirgi ikkitasi — bo'ylama chegara (s)
            const a = piece[i % piece.length], b = piece[(i + 1) % piece.length], ex = b[0] - a[0], ey = b[1] - a[1], I = [], E = [];
            const side = i === piece.length ? (v) => v.p[2] - lim[0] : i > piece.length ? (v) => lim[1] - v.p[2] : (v) => ex * (v.q[1] - a[1]) - ey * (v.q[0] - a[0]);
            for (let k = 0; k < inside.length; k += 1) {
              const u = inside[k], v = inside[(k + 1) % inside.length], su = side(u), sv = side(v);
              if (su >= 0) I.push(u); if (su <= 0) E.push(u);
              if ((su > 0 && sv < 0) || (su < 0 && sv > 0)) { const w = su / (su - sv), mix = (A, B) => A.map((e, c) => e + (B[c] - e) * w), z = { p: mix(u.p, v.p), n: mix(u.n, v.n), q: mix(u.q, v.q) }; I.push(z); E.push(z); }
            }
            if (E.length > 2) outs.push(E); inside = I.length > 2 ? I : [];
          }
          if (inside.length && abs(area(inside.map((v) => v.q))) > 1e-9) { hit = true; got.push([inside, t]); next.push(...outs); } else next.push(poly0);
        }
        rest = next;
      }
      if (!hit) { out.push(t); continue; }
      for (const R of rest) this.fan(out, R, t.m, t.k);
    }
    if (mat !== null) for (const [R, t] of got) this.fan(out, o.in ? R.map((v) => ({ p: v.p.map((e, i) => e - d[i] * o.in), n: v.n })) : R, mat, o.k || t.k);
    this.t = out;
    if (o.oyna && this.tiniq) for (const [R] of got) this.fan(out, R.map((v) => ({ p: v.p.map((e, i) => e + v.n[i] * .0012), n: v.n })), o.oyna, 'g'); // ustidagi shaffof qopqoq
    if (wall) this.t.push(...wall);
    return this;
  }

  /** Shart bo'yicha bo'yaydi: f(nuqta, normal) >= 0 joylar boshqa material bo'ladi. Uchburchak chegarada aniq kesiladi. */
  where(f, mat, o = {}) {
    const out = [];
    for (const t of this.t) {
      if ((o.of || ['body']).indexOf(t.m) < 0 || (o.on && t.k !== o.on)) { out.push(t); continue; }
      const V = t.p.map((p, i) => ({ p, n: t.n[i], d: f(p, t.n[i]) })), I = [], O = [];
      V.forEach((a, i) => { const b = V[(i + 1) % 3]; (a.d >= 0 ? I : O).push(a); if ((a.d > 0 && b.d < 0) || (a.d < 0 && b.d > 0)) { const w = a.d / (a.d - b.d), mix = (A, B) => A.map((e, c) => e + (B[c] - e) * w), z = { p: mix(a.p, b.p), n: mix(a.n, b.n) }; I.push(z); O.push(z); } });
      if (I.length > 2 && mat !== null) this.fan(out, I, mat, t.k); if (O.length > 2) this.fan(out, O, t.m, t.k);
    }
    this.t = out; return this;
  }

  /** Berilgan chiziqdan (s -> y) yuqorisi: ikki rangli mashina. */
  above(f, mat, o) { const y0 = curve(f); return this.where((p) => p[1] - y0(p[2]), mat, o); }

  /** Yassi panel (qirrali mashinalar uchun): nuqtalar [x, y, s], o'ng yarmi. */
  panel(P, m = 'body', k = 'k') {
    const u = [0, 1, 2].map((i) => P[1][i] - P[0][i]), v = [0, 1, 2].map((i) => P[2][i] - P[0][i]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = hypot(...n), c = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length, a[2] + p[2] / P.length], [0, 0, 0]);
    n = n.map((e) => e / l); if (n[0] * c[0] + n[1] * (c[1] - this.D.H * .45) + n[2] * (c[2] - this.D.L / 2) * .3 < 0) n = n.map((e) => -e);
    for (let i = 1; i < P.length - 1; i += 1) this.t.push({ p: [P[0], P[i], P[i + 1]], n: [n, n, n], m, k });
    return this;
  }

  fan(out, R, m, k) {
    for (let i = 1; i < R.length - 1; i += 1) {
      const a = R[0], b = R[i], c = R[i + 1], u = [0, 1, 2].map((j) => b.p[j] - a.p[j]), v = [0, 1, 2].map((j) => c.p[j] - a.p[j]);
      if (hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) > 2e-8) out.push({ p: [a.p, b.p, c.p], n: [a.n, b.n, c.n], m, k });
    }
  }

  // Botirilgan joyning devorlari
  border(view, P, o) {
    const { d } = VIEW[view], pts = [], W = [];
    P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / (.05 / this.q))); for (let k = 0; k < n; k += 1) pts.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); });
    const H = pts.map((p) => this.hit(view, max(p[0], view === 'side' ? -9 : 0), p[1], o.on));
    for (let i = 0; i < pts.length; i += 1) {
      const a = H[i], b = H[(i + 1) % pts.length]; if (!a || !b || (view !== 'side' && pts[i][0] < 1e-4 && pts[(i + 1) % pts.length][0] < 1e-4)) continue;
      const back = (p) => p.map((e, k) => e - d[k] * o.in), A = a.p, B = b.p, C = back(B), E = back(A), u = [0, 1, 2].map((k) => B[k] - A[k]), n = [u[1] * d[2] - u[2] * d[1], u[2] * d[0] - u[0] * d[2], u[0] * d[1] - u[1] * d[0]], l = hypot(...n) || 1, N = n.map((e) => -e / l);
      W.push({ p: [A, B, C], n: [N, N, N], m: o.wall || 'dark', k: 'w' }, { p: [A, C, E], n: [N, N, N], m: o.wall || 'dark', k: 'w' });
    }
    return W;
  }

  /** Yuza ustida chiziq: eshik orasi, xrom, LED. w — eni, o.up — bo'rtib turishi, o.closed, o.smooth. Oxirida chiziladi. */
  line(view, pts, w, mat, o = {}) { this.lines.push([view, o.smooth ? spline(pts, o.smooth, o.closed) : pts, w, mat, o]); return this; }

  drawLine(view, pts, w, mat, o) {
    if (this.q < .3 && !MUHIM.has(mat) && (mat === 'gap' || w <= .036)) return; // uzoqdan ko'rinmaydigan mayda chiziqlar
    if (mat === 'gap' && w <= .02) { this.seam(view, pts, w, o); return; }
    // lab (bamper tagidagi chiqib turgan taxtacha) panjara o'yiqlariga tushib uzilmasin: butun kuzov bo'ylab, g'ildirakkacha
    const lab = (o.up || 0) >= .03 && (view === 'front' || view === 'rear') && !!this.butun && pts[0][0] < .01 && pts[0][1] < .3, { wz, wheel } = this.D, f0 = lab ? wz[0] - wheel[0].R - .07 : 0, r0 = lab ? wz[wz.length - 1] + wheel[wheel.length - 1].R + .07 : 0;
    const top = (a, b) => { const e = this.hit(view, a, b, lab || o.butun ? 'k' : o.on, lab || o.butun); return e && lab && (view === 'front' ? e.p[2] > f0 : e.p[2] < r0) ? null : e; };
    if (lab) { const y0 = this.at.bot(view === 'front' ? 0 : this.D.L) + w / 2 + .004; pts = pts.map(([x, y]) => [x, max(y, y0)]); } // pastki cheti kuzovdan tushib qolmasin
    const P = [], step = (o.step || (lab ? .014 : .035)) / this.q; if (o.closed) pts = [...pts, pts[0]];
    for (let i = 0; i < pts.length - 1; i += 1) { const a = pts[i], b = pts[i + 1], n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < n; k += 1) P.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); }
    P.push(pts[pts.length - 1]);
    const W = typeof w === 'function' ? w : () => w, up = o.up || 0, off = o.off ?? .0025, R = P.map((p, i) => {
      const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = W(i / (P.length - 1)) / 2;
      const m = top(p[0], p[1]), e = [1, -1].map((s) => top(view === 'side' ? p[0] + nx * h * s : max(0, p[0] + nx * h * s), p[1] + ny * h * s) || m); return m || (e[0] && e[1]) ? e : null;
    });
    // lab yonga o'girilgan sari ingichkalashadi: oldida to'liq chiqadi, g'ildirak yonida qanotdek ochilib ketmaydi
    const lift = (q, k) => q.p.map((e, i) => e + q.n[i] * k), T = (a, b, c, n) => this.t.push({ p: [a, b, c], n, m: mat, k: 'l' });
    for (let i = 0; i < R.length - 1; i += 1) {
      if (!R[i] || !R[i + 1] || !R[i][0] || !R[i][1] || !R[i + 1][0] || !R[i + 1][1]) continue;
      const [a, b] = R[i], [d, c] = R[i + 1]; if (hypot(a.p[0] - d.p[0], a.p[1] - d.p[1], a.p[2] - d.p[2]) > (o.jump || .16)) continue;
      const ek = (q) => off + (lab ? max(min(up, .022), up * min(1, abs(q.n[2]) * 1.25)) : up), k = ek(a), k2 = ek(d), A = lift(a, k), B = lift(b, k), C = lift(c, k2), E = lift(d, k2); T(A, B, C, [a.n, b.n, c.n]); T(A, C, E, [a.n, c.n, d.n]);
      if (up) for (const [p, q, s] of [[a, d, 1], [b, c, -1]]) { const p1 = lift(p, k), q1 = lift(q, k2), p0 = lift(p, -.004), q0 = lift(q, -.004), o0 = [0, 1, 2].map((j) => (a.p[j] - b.p[j]) * s), l = hypot(...o0) || 1, n = o0.map((e) => e / l); T(p1, q1, q0, [n, n, n]); T(p1, q0, p0, [n, n, n]); }
    }
  }

  // Eshik va kapot orasi. Bir pikseldan ingichka qora chiziq ekranda uzuq-uzuq chiqib, tirnalganga o'xshaydi; shuning
  // uchun ikki cheti asta-sekin kuzovning o'z rangiga o'tadigan yumshoq yo'lak chiziladi. Bo'yoq ustida o'rtasi ham
  // qora emas, bo'yoqning to'q soyasi (haqiqiy mashinadagidek): qora yoy qalamda chizib qo'yilgandek ko'rinardi.
  seam(view, pts, w, o) {
    const P = [], step = (o.step || .035) / this.q, u = w * 1.55 / max(.5, min(1, this.q)), ich = w * .16, side = view === 'side';
    if (o.closed) pts = [...pts, pts[0]];
    for (let i = 0; i < pts.length - 1; i += 1) { const a = pts[i], b = pts[i + 1], n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < n; k += 1) P.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); }
    P.push(pts[pts.length - 1]);
    const R = P.map((p, i) => {
      const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, m = this.hit(view, p[0], p[1], o.on); if (!m) return null;
      const uch = (i === 0 || i === P.length - 1) && !o.closed && (side || p[0] > .01); // ikki uchi yo'qolib boradi (o'rtada aksi bilan ulanadi)
      return [u, ich, -ich, -u].map((h, k) => {
        const e = this.hit(view, side ? p[0] + nx * h : max(0, p[0] + nx * h), p[1] + ny * h, o.on), v = e && hypot(e.p[0] - m.p[0], e.p[1] - m.p[1], e.p[2] - m.p[2]) < u * 4 ? e : m;
        return { p: v.p.map((c, j) => c + v.n[j] * .0025), n: v.n, m: uch || k === 0 || k === 3 ? v.m : soya(m.m) };
      });
    });
    for (let i = 0; i < R.length - 1; i += 1) {
      const A = R[i], B = R[i + 1]; if (!A || !B || hypot(A[1].p[0] - B[1].p[0], A[1].p[1] - B[1].p[1], A[1].p[2] - B[1].p[2]) > max(.16, step * 3)) continue;
      for (let k = 0; k < 3; k += 1) this.oraliq.push([A[k], A[k + 1], B[k + 1]], [A[k], B[k + 1], B[k]]);
    }
  }

  /** Yuzadagi yozuv (o'qiladigan tomonga, aksi bo'lmaydi). h — harf balandligi. */
  text(view, str, a, b, h, mat, o = {}) { this.words.push([view, str, a, b, h, mat, o]); return this; }

  drawText(view, str, a, b, h, mat, o) {
    if (this.q < .3) return;
    const u = h / 6, sp = (o.gap ?? 1.6) * u, wide = o.wide ?? 1, all = [...str].map((c) => HARF[c] || []), W = all.map((l) => (l.length ? max(...l.flat().map((p) => p[0])) : 2.4) * u * wide), T = W.reduce((x, y) => x + y + sp, -sp), w = o.w ?? h * .17;
    for (const side of view === 'side' ? [1, -1] : [1]) {
      let x = -T / 2; all.forEach((l, i) => {
        for (const poly of l) {
          const P = poly.map(([px, py]) => [x + px * u * wide, b - h / 2 + py * u]), pts = P.map(([m, y]) => (view === 'rear' ? [a + m, y] : [a - m * side, y])), step = [];
          for (let k = 0; k < pts.length - 1; k += 1) { const n = max(1, Math.ceil(hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]) / .05)); for (let e = 0; e < n; e += 1) step.push([lerp(pts[k][0], pts[k + 1][0], e / n), lerp(pts[k][1], pts[k + 1][1], e / n)]); } step.push(pts[pts.length - 1]);
          const H = step.map((p, k) => {
            const q = step[max(0, k - 1)], r = step[min(step.length - 1, k + 1)], d = hypot(r[0] - q[0], r[1] - q[1]) || 1, nx = -(r[1] - q[1]) / d * w / 2, ny = (r[0] - q[0]) / d * w / 2, ex = (k === 0 ? -1 : k === step.length - 1 ? 1 : 0) * w * .4, tx = (r[0] - q[0]) / d * ex, ty = (r[1] - q[1]) / d * ex;
            return [1, -1].map((s) => { const X = p[0] + nx * s + tx, Y = p[1] + ny * s + ty, neg = view === 'side' ? side < 0 : X < 0, z = this.hit(view, view === 'side' ? X : abs(X), Y, o.on); return z && { p: z.p.map((e, c) => (c === 0 && neg ? -1 : 1) * (e + z.n[c] * (o.up ?? .004))), n: z.n.map((e, c) => (c === 0 && neg ? -e : e)) }; });
          });
          for (let k = 0; k < H.length - 1; k += 1) { const [A, B] = H[k], [D, C] = H[k + 1]; if (!A || !B || !C || !D) continue; this.solo.push({ p: [A.p, B.p, C.p], n: [A.n, B.n, C.n], m: mat }, { p: [A.p, C.p, D.p], n: [A.n, C.n, D.n], m: mat }); }
        }
        x += W[i] + sp;
      });
    }
  }

  /** G'ildirak o'rni: kuzovdan teshik ochadi, ichini qora qiladi. trim — chetidagi qoplama [eni, materiali, bo'rtishi]. */
  arch(s, y, R, trim, o = {}) {
    const flat = o.flat ?? 0, P = [], a0 = -.35, n = bol(30, this.q, 8); // flat — tepasi tekisroq (kvadratroq) kamon
    const at = o.at ? (a, r = R) => o.at(a, r).map((v, i) => v + [s, y][i]) : (a, r = R) => { const c = cos(a), q = sin(a), k = flat ? pow(pow(abs(c), 2 + flat) + pow(abs(q), 2 + flat), -1 / (2 + flat)) : 1; return [s + c * r * k, y + q * r * k]; };
    for (let i = 0; i <= n; i += 1) P.push(at(a0 + (PI - 2 * a0) * i / n));
    const edge = P.map((p) => this.hit('side', p[0], p[1], 'k'));
    const back = o.in ?? .3;
    this.paint('side', [...P, [P[n][0], -.1], [P[0][0], -.1]], null, { on: 'k', min: .02, xm: this.D.W / 2 - back - .06 }); // kapot chuqurchasi yirtilmasin
    for (let i = 0; i < n; i += 1) {
      const a = edge[i], b = edge[i + 1]; if (!a || !b) continue;
      const m = [cos(a0 + (PI - 2 * a0) * (i + .5) / n), sin(a0 + (PI - 2 * a0) * (i + .5) / n)], N = [0, -m[1], -m[0]], q = (e, d) => [e.p[0] - d, e.p[1], e.p[2]], lip = .03;
      for (const [d0, d1, mt] of [[0, lip, o.lip || 'body'], [lip, back, 'gap']]) { const A = q(a, d0), B = q(b, d0), C = q(b, d1), E = q(a, d1); this.t.push({ p: [A, B, C], n: [N, N, N], m: mt, k: 'w' }, { p: [A, C, E], n: [N, N, N], m: mt, k: 'w' }); }
      const z = max(.05, a.p[0] - back), c = [z, y, s], e = [z, a.p[1], a.p[2]], f = [z, b.p[1], b.p[2]]; this.t.push({ p: [c, e, f], n: [[1, 0, 0], [1, 0, 0], [1, 0, 0]], m: 'gap', k: 'w' });
    }
    if (trim) { const [w, mt, up] = trim; this.line('side', range(0, n, n).map((i) => at(a0 + .1 + (PI - 2 * a0 - .2) * i / n, R + w / 2 + .012)), w, mt, { up: this.q < .3 ? 0 : up, on: 'k', step: .05 }); }
    return this;
  }

  /** Ostki qism: yerga qaragan tekis qora tub. */
  floor(y, w = .72) { const g = this.g, L = this.D.L, [a, b] = [this.D.wz[0], this.D.wz[this.D.wz.length - 1]]; g.set(...MAT.gap); const f = a - L * .10, r = b + Math.min(L * .12, .30); g.box(this.D.W * w, .04, r - f, 0, y + .03, (f + r) / 2); return this; }

  /** Tayyor geometriya. */
  build(mats = {}) {
    this.grids = {}; for (const l of this.lines) this.drawLine(...l); for (const l of this.words) this.drawText(...l);
    const { g } = this, M = { ...MAT, ...mats }, T = { ...SHAFFOF, ...(mats.shaffof || {}) }, S = this.tiniq ? new G() : null; if (S) { S.push(0, 0, -this.D.L / 2); S.l = []; }
    const by = new Map(), tin = new Map(); for (const t of this.t) { if (S && (t.k === 'g' || t.m === 'glass')) { let l = tin.get(t.m); if (!l) tin.set(t.m, l = []); l.push(t); continue; } let l = by.get(t.m); if (!l) by.set(t.m, l = []); l.push(t); }
    let solo = null; const each = (map, g = this.g) => { for (const [m, list] of map) {
      if (g === S) { const [c, ro, me, al] = T[m]; g.set(c, 0, ro, me); g.limb = Math.round(al * 255); } else {
      const mt = Array.isArray(m) ? m : M[m]; if (!mt) throw new Error(`material yo'q: ${m}`); g.set(...mt); }
      const put = (f) => (list === solo ? f() : mirror(g, f));
      put(() => { for (const { p, n } of list) {
        const [a, b, c] = p, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        if (f[0] * (n[0][0] + n[1][0]) + f[1] * (n[0][1] + n[1][1]) + f[2] * (n[0][2] + n[1][2]) < 0) g.tri(a, c, b, n[0], n[2], n[1]); else g.tri(a, b, c, n[0], n[1], n[2]);
      } });
    } };
    // oraliq chiziqlari: har uchining o'z rangi bor, orasi silliq o'tadi
    mirror(g, () => { for (const [a, b, c] of this.oraliq) {
      const [A, B, C] = [a.p, b.p, c.p], u = [0, 1, 2].map((j) => B[j] - A[j]), v = [0, 1, 2].map((j) => C[j] - A[j]), f = (u[1] * v[2] - u[2] * v[1]) * a.n[0] + (u[2] * v[0] - u[0] * v[2]) * a.n[1] + (u[0] * v[1] - u[1] * v[0]) * a.n[2]; if (hypot(...u) < 1e-6 || hypot(...v) < 1e-6) continue;
      for (const e of (f < 0) !== g.flip ? [a, c, b] : [a, b, c]) { const mt = Array.isArray(e.m) ? e.m : M[e.m]; g.set(...mt); g.vtx(...e.p, ...e.n); }
    } });
    each(by); for (const t of this.solo) { solo = [t]; each([[t.m, solo]]); }
    if (S) each(tin, S); this.shisha = S && S.p.length ? geo(S, this.q) : null;
    return geo(g, this.q);
  }
}

// Tayyor shakl. Yaqindan ko'rinadigan mashinada yorug'lik yo'nalishi aniqroq (16 bit) saqlanadi: 8 bitda aksi to'lqinlanib, kuzov sovundek ko'rinardi
function geo(g, q) {
  const N = g.n, b = g.build(); if (q < .45) return b;
  const n = N.length / 3, A = new Int16Array(n * 4); for (let i = 0; i < n; i += 1) for (let k = 0; k < 3; k += 1) A[i * 4 + k] = Math.round(N[i * 3 + k] * 32767);
  b.setAttribute('normal', new THREE.BufferAttribute(A, 4, true)); return b;
}

// ---- G'ildirak ----
/** o: R — shina radiusi, w — eni, rim — disk radiusi, n — spitsalar soni, kind, col/side — disk rangi, cap. Tashqi tomoni +x. */
export function wheel(o) {
  const q = o.q || 1, g = kam(new G(), q), { R, w, n = 10, kind = 'spoke' } = o, r = o.rim || R * .72, S = bol(44, q, 10), M = { ...MAT, ...(o.mats || {}) }, set = (m) => g.set(...(Array.isArray(m) ? m : M[m]));
  const lathe = (pr, seg = S) => {
    seg = min(seg, S);
    const N = pr.map((_, k) => { const a = pr[max(0, k - 1)], b = pr[min(pr.length - 1, k + 1)], nr = b[1] - a[1], nx = -(b[0] - a[0]), l = hypot(nr, nx) || 1; return [nr / l, nx / l]; });
    const P = (k, t) => [pr[k][1], cos(t) * pr[k][0], sin(t) * pr[k][0]], Q = (k, t) => [N[k][1], cos(t) * N[k][0], sin(t) * N[k][0]];
    for (let i = 0; i < seg; i += 1) { const a = i / seg * TAU, b = (i + 1) / seg * TAU; for (let k = 0; k < pr.length - 1; k += 1) { g.tri(P(k, a), P(k + 1, b), P(k + 1, a), Q(k, a), Q(k + 1, b), Q(k + 1, a)); g.tri(P(k, a), P(k, b), P(k + 1, b), Q(k, a), Q(k, b), Q(k + 1, b)); } }
  };
  const h = w / 2, t = R - r, bulge = min(.012, t * .12);
  set('tyre'); const tread = []; if (q > .5) for (const x of [-.27, 0, .27]) tread.push([R, w * x - .009], [R - .009, w * x - .007], [R - .009, w * x + .007], [R, w * x + .009]);
  lathe([[r - .004, -h + .012], [r + t * .3, -h - bulge], [R - t * .22, -h + .001], [R - .006, -h + .022], ...tread, [R - .006, h - .022], [R - t * .22, h - .001], [r + t * .3, h + bulge], [r - .004, h - .012]]);
  if (o.wall) { set(o.wall); lathe([[r + t * .28, h + bulge + .001], [r + t * .55, h + bulge * .8 + .001]]); } // oq hoshiya
  const face = h - .004, rimM = o.col || 'satin', deep = o.deep ?? w * .28, lip = o.lip ?? .012;
  set(o.lipCol || rimM); lathe([[r - .004, face - .006], [r + .004, face + .004], [r - lip * .6, face + .005], [r - lip, face - .004], [r - lip - .008, face - .03]]);
  set(o.barrel || 'steel'); lathe([[r - lip - .008, face - .03], [r - .03, face - w * .5], [r - .012, -h + .02]], 32);
  if (kind === 'cover') { // to'liq qopqoq (eski mashina, yuk mashinasi)
    set(rimM); lathe([[r - lip, face - .004], [r * .8, face - .02], [r * .62, face - .012], [r * .56, face + .014], [r * .34, face + .022], [0.001, face + .026]], 36);
    set('gap'); for (let i = 0; i < n; i += 1) { const a = i / n * TAU; g.push(0, 0, 0, a, 0, 0); g.box(.004, r * .1, r * .17, face - .012, r * .72, 0); g.pop(); }
    if (o.cap) { set(o.cap); lathe([[r * .3, face + .022], [r * .27, face + .05], [.001, face + .056]], 24); }
    return g.build();
  }
  const hub = o.hub ?? .17, R0 = r * hub, R1 = r - lip * .5, prof = (q) => face - .006 - deep * pow(1 - q, o.bow ?? 1.6), wa = o.wa ?? .3, wb = o.wb ?? .2, tk = o.tk ?? .045;
  // bitta spitsa: a0 burchakdan a1 ga boradi, eni wa..wb (radius ulushida), yuzasi qirrali
  const spoke = (a0, a1, q0, q1, w0, w1, col, side) => {
    const N = q < 1 ? 1 : 5, sec = range(0, 1, N).map((k) => { const q = lerp(q0, q1, k), rr = lerp(R0, R1, q), a = lerp(a0, a1, k), W = lerp(w0, w1, k) * r * .5, x = prof(q), c = cos(a), s = sin(a), pt = (u, dx) => [x + dx, c * rr - s * u, s * rr + c * u]; return [pt(-W, -.006), pt(-W * .72, 0), pt(W * .72, 0), pt(W, -.006), pt(W * .8, -tk), pt(-W * .8, -tk)]; });
    for (let k = 0; k < N; k += 1) { const A = sec[k], B = sec[k + 1]; set(col); g.quad(A[1], A[2], B[2], B[1]); if (q < .3) continue; set(side || col); g.quad(A[0], A[1], B[1], B[0]); g.quad(A[2], A[3], B[3], B[2]); g.quad(A[3], A[4], B[4], B[3]); g.quad(A[5], A[0], B[0], B[5]); }
  };
  const col = rimM, side = o.side || rimM;
  for (let i = 0; i < n; i += 1) {
    const a = i / n * TAU + (o.turn || 0), d = PI / n;
    if (kind === 'spoke') spoke(a, a + (o.tw || 0), 0, 1, wa, wb, col, side);
    else if (kind === 'twin') for (const s of [-1, 1]) spoke(a + s * d * (o.in ?? .28), a + s * d * (o.out ?? .5) + (o.tw || 0), 0, 1, wa, wb, col, side);
    else if (kind === 'Y') { const m = o.fork ?? .42; spoke(a, a, 0, m + .04, wa, wa * .9, col, side); for (const s of [-1, 1]) spoke(a + s * .02, a + s * d * (o.out ?? .55), m, 1, wa * .62, wb, col, side); } else if (kind === 'V') for (const s of [-1, 1]) spoke(a, a + s * d * (o.out ?? .8), 0, 1, wa, wb, col, side);
  }
  if (kind === 'disc') { set(col); lathe([[r - lip, face - .004], [r * .9, face - .001], [r * .5, face - .012], [r * .2, face - .01]], 40); if (n) { set(side); for (let i = 0; i < n; i += 1) { const a = i / n * TAU; g.push(0, 0, 0, a, 0, 0); g.box(.004, r * .42, r * .045, face - .006, r * .4, 0); g.pop(); } } }
  set(o.hubCol || col); g.cylX(R0 * 1.12, .03, 24, prof(0) - .012, 0, 0); set(o.cap || 'gloss'); g.cylX(R0 * .62, .034, 20, prof(0) - .01, 0, 0);
  if (o.glow) { set([o.glow, 3.2, .3, 0]); lathe([[r - .004, face + .008], [r - .022, face + .010], [r - .030, face + .002]]); } // neon halqa
  if (o.lock) { set(o.lock); g.cylX(R0 * .5, .05, 6, prof(0), 0, 0); } else if (kind !== 'disc') { set('steel'); for (let i = 0; i < 5; i += 1) { const a = i / 5 * TAU; g.cylX(r * .022, .012, 6, prof(0) + .003, cos(a) * R0 * .86, sin(a) * R0 * .86); } }
  return g.build();
}
/** Aylanmaydigan qismi: tormoz diski va supporti. */
export function brake(o, front) {
  const g = kam(new G(), o.q || 1), r = (o.rim || o.R * .72), k = o.brake ?? .8, x = o.w * .02;
  g.set(...MAT.gap); g.cylX(r * .97, .01, 28, -o.w * .3, 0, 0);
  if (!k || o.q < .3) return g.build();
  g.set(...(o.discCol ? [o.discCol, 0, .4, .5] : MAT.disc)); g.cylX(r * k, .03, 36, x, 0, 0); g.set(...MAT.dark); g.cylX(r * k * .52, .036, 24, x, 0, 0);
  g.set(o.cal || '#c4161c', 0, .3, .2); const s = front ? 1 : -1; for (let i = 0; i < 7; i += 1) { const a = s * (PI / 2) + (i - 3) * .13, c = cos(a), q = sin(a); g.push(x, c * r * k * .84, q * r * k * .84, a); g.box(.085, r * k * .34, r * k * .125, 0, -r * k * .17, 0); g.pop(); }
  return g.build();
}
