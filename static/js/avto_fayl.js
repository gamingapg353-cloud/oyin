// Blender'da yasalgan mashinalar: tayyor fayldan o'qiladi (blender/chiqarish.py yozadi).
// Mahalla (game_avto.js) ham, Neon shahar (shuto_mashina.js) ham shu bitta kodni ishlatadi.
// Qaysi mashinaning fayli bor: html/avto.json — { id: { toliq, yengil } }.
import * as THREE from 'three';

const xom = new Map();        // ochilgan fayl: tyuning o'zgarganda qayta yuklanmasin
async function fayl(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  let b = await r.arrayBuffer();
  const h = new Uint8Array(b, 0, 2);
  if (h[0] === 0x1f && h[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(b).getUint32(0, true);
  const bosh = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  let joy = 4 + n;
  const ol = (A, son) => { const a = new A(b, joy, son); joy += a.byteLength + ((4 - (a.byteLength % 4)) % 4); return a; };
  bosh.parts.forEach((x) => {
    if (x.nusxa !== undefined) { x.g = bosh.parts[x.nusxa].g; x.tur = bosh.parts[x.nusxa].tur; return; }
    const q = ol(Uint16Array, x.n * 3);
    const o = ol(Int16Array, x.n * 2);
    const p = new Float32Array(x.n * 3);
    const nn = new Int16Array(x.n * 4);
    for (let i = 0; i < p.length; i += 1) p[i] = x.lo[i % 3] + (q[i] / 65535) * x.size[i % 3];
    for (let i = 0; i < x.n; i += 1) {     // yo'nalish: ikki sondan uchtaga
      let u = o[i * 2] / 32736;
      let v = o[i * 2 + 1] / 32736;
      const z = 1 - Math.abs(u) - Math.abs(v);
      if (z < 0) [u, v] = [(1 - Math.abs(v)) * (u < 0 ? -1 : 1), (1 - Math.abs(u)) * (v < 0 ? -1 : 1)];
      const l = 32767 / (Math.hypot(u, v, z) || 1);
      nn[i * 4] = u * l; nn[i * 4 + 1] = v * l; nn[i * 4 + 2] = z * l;
    }
    x.g = { p, n: nn, c: ol(Uint8Array, x.n * 4), a: ol(Uint8Array, x.n * 4), i: ol(Uint16Array, x.i) };
  });
  return bosh;
}
const DISK = { sport: '#9ca3af', yulduz: '#f8fafc', oltin: '#facc15', neon: '#22d3ee' };   // Garajdagi g'ildirak turlari
/** Tyuning: bo'yoq (1), disk (2) va oyna (3) uchlari faylda alohida oraliqda turadi — faqat o'shalar o'zgaradi. */
function boya({ g, tur }, t) {
  const c = g.c.slice();
  const a = g.a.slice();
  const har = (k, f) => { const [x, y] = (tur && tur[k]) || [0, 0]; for (let i = x; i < y; i += 1) f(i * 4); };
  if (t.finish) har(1, (i) => { a[i + 2] = 13; a[i + 3] = 255; });
  if (t.tint) har(3, (i) => { c.set([5, 8, 14, 237], i); a[i + 2] = 8; });
  const disk = t.rims || DISK[t.wheels];
  if (disk) {
    const r = new THREE.Color(disk).toArray().map(Math.sqrt);
    let eng = 1;
    har(2, (i) => { eng = Math.max(eng, g.c[i + 2]); });
    har(2, (i) => { const s = (g.c[i + 2] / eng) * 255; r.forEach((v, k) => { c[i + k] = Math.round(v * s); }); a[i + 1] = t.wheels === 'neon' && !t.rims ? 26 : 0; a[i + 2] = 56; });
  }
  return { ...g, c, a };
}
function qoshma(L) {          // bir nechta bo'lakdan bitta
  if (L.length === 1) return L[0];
  const jami = L.reduce((s, g) => s + g.p.length / 3, 0);
  const o = { p: new Float32Array(jami * 3), n: new Int16Array(jami * 4), c: new Uint8Array(jami * 4), a: new Uint8Array(jami * 4), i: new (jami > 65535 ? Uint32Array : Uint16Array)(L.reduce((s, g) => s + g.i.length, 0)) };
  let at = 0;
  let k = 0;
  L.forEach((g) => {
    o.p.set(g.p, at * 3);
    ['n', 'c', 'a'].forEach((x) => o[x].set(g[x], at * 4));
    g.i.forEach((v) => { o.i[k] = v + at; k += 1; });
    at += g.p.length / 3;
  });
  return o;
}
/** Tayyor mashina: manzil — { toliq, yengil }, tune — tyuningi, q — aniqligi. Javobi ustaxonanikidek. */
export async function fayldan(manzil, tune, q) {
  const url = manzil[q >= 0.6 ? 'toliq' : 'yengil'];
  if (!xom.has(url)) { xom.set(url, fayl(url)); xom.get(url).catch(() => xom.delete(url)); }
  const d = await xom.get(url);
  const bor = d.parts.filter((x) => !x.agar || tune[x.agar]);
  const qism = (q1) => bor.filter((x) => x.q === q1);
  const turadi = qism('turadi');
  return {
    o: d.o, plate: d.plate, osma: d.osma, tomChiroq: d.tom_chiroq, body: qoshma(qism('kuzov').map((x) => boya(x, tune))), shisha: qoshma(qism('shisha').map((x) => boya(x, tune))),
    wheels: qism('aylanadi').map((x, i) => ({ x: x.w[0], y: x.w[1], z: x.w[2], r: x.w[3], front: Boolean(x.old), geo: boya(x, tune), still: turadi[i].g })),
  };
}
