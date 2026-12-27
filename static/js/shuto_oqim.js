// Binolarni mashina atrofida ushlab turadi: yaqinlashganda alohida oqim (kvartal.js) yasab beradi, uzoqlashganda
// o'chiriladi. Shuning uchun shahar qanchalik katta bo'lsa ham xotira va tezlik bir xil qoladi.
// Bu fayl brauzerga alohida yuklanmaydi: static/js/build_shuto.mjs uni o'yinga qo'shib yig'adi (city.js ichidan chaqiriladi).
import * as THREE from 'three';
import { A } from './atlas.js';
import { P, C0, C1, abs, max, floor, hypot } from './util.js';

const ISHCHI = globalThis.document?.currentScript?.dataset.kvartal; // kvartal.js manzili (shuto.html)
const DEVOR = 900, MAYDA = 300, BELGI = 520; // ko'rinish masofasi, metr: devorlar, mayda qismlar, yozuvlar
const KUT = 3, KUT_TEZ = 40;                 // bitta oqimga oldindan beriladigan ish: haydashda va kutib turganda

/** yasa(c, r, mayda) — kvartal shakllari, bor(c, r) — shu yerda bino bormi. */
export function oqim({ yasa, bor, add, grp, T }) {
  const K = new Map(), kalit = (c, r) => (c + 200) * 1000 + r + 200; let live = [];
  for (let c = C0 - 2; c < C1 + 2; c++) for (let r = C0 - 2; r < C1 + 2; r++) if (bor(c, r)) K.set(kalit(c, r), { c, r, x: (c - 4.5) * P, z: (r - 4.5) * P, bor1: false, m1: null, m2: null, m3: null, yol: 0 });
  let kx = 0, kz = 68, kk = 1, ish = null, kut = KUT_TEZ, parda = null, pardaVaqt = 0;
  const uzoq = (h) => max(abs(h.x - kx), abs(h.z - kz)) - P / 2;
  const atrof = (f) => { const c = floor(kx / P + 5), r = floor(kz / P + 5); for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) { const h = K.get(kalit(c + a, r + b)); if (h) f(h); } };

  const qoy = (h, mayda, g) => { // tayyor shakllar sahnaga
    if (mayda ? h.m2 : h.bor1) { for (const x of g) x?.dispose(); return; }
    if (!h.bor1 && !h.m2) live.push(h);
    if (mayda) h.m2 = add(g[0], T.kit); else { h.bor1 = true; h.m1 = add(g[0], T.fac); h.m3 = g[1] ? add(g[1], T.sign) : null; }
    kor(h);
  };
  const och = (m) => { if (m) { grp.remove(m); m.geometry.dispose(); } };
  const kerak = (d1, d2) => { let b = null, v = 1e9; atrof((h) => { const d = uzoq(h); if (!h.bor1 && !(h.yol & 1) && d < d1 && d - 40 < v) { v = d - 40; b = [h, 0]; } if (!h.m2 && !(h.yol & 2) && d < d2 && d < v) { v = d; b = [h, 1]; } }); return b; };
  const sora = () => {
    while (ish) {
      const w = ish.reduce((a, b) => (b.band < a.band ? b : a)), b = w.band < kut && kerak(DEVOR * kk + 130, MAYDA * kk + 130); if (!b) return;
      b[0].yol |= b[1] + 1; w.band++; w.postMessage([b[0].c, b[0].r, b[1]]);
    }
  };
  const ozi = (d1, d2) => { const b = kerak(d1, d2); if (b) qoy(b[0], b[1], yasa(b[0].c, b[0].r, b[1])); return b; }; // oqimsiz, shu yerning o'zida
  try {
    if (ISHCHI) {
      const oldi = (w, { c, r, mayda, g }) => {
        const h = K.get(kalit(c, r)); w.band--; h.yol &= ~(mayda + 1);
        qoy(h, mayda, g.map((d) => { if (!d) return null; const x = new THREE.BufferGeometry(); for (const [n, a, s, q] of d.a) x.setAttribute(n, new THREE.BufferAttribute(a, s, q)); x.boundingSphere = new THREE.Sphere(new THREE.Vector3(d.s[0], d.s[1], d.s[2]), d.s[3]); return x; }));
        sora();
      };
      ish = Array.from({ length: navigator.hardwareConcurrency >= 4 ? 2 : 1 }, () => {
        const w = new Worker(ISHCHI); w.band = 0; w.postMessage({ v: A.v, h: A.h, shop: A.shop, bill: A.bill });
        w.onerror = () => { for (const q of ish || []) q.terminate(); ish = null; for (const h of K.values()) h.yol = 0; };
        w.onmessage = ({ data }) => { if (ish) oldi(w, data); };
        return w;
      });
      sora(); // o'yin yuklanayotganda boshlanish joyi yasalib turadi
    }
  } catch { ish = null; }

  const kor = (h) => {
    const d = uzoq(h);
    if (h.m1) { h.m1.visible = d < DEVOR * kk; h.m1.layers.mask = d < 420 ? 3 : 1; }
    if (h.m2) { h.m2.visible = d < MAYDA * kk; h.m2.layers.mask = d < 60 ? 3 : 1; }
    if (h.m3) { h.m3.visible = d < BELGI * kk; h.m3.layers.mask = d < 300 ? 3 : 1; }
    return d;
  };
  const tayyor = (d1, d2) => { let ok = true; atrof((h) => { const d = uzoq(h); if ((!h.bor1 && d < d1) || (!h.m2 && d < d2)) ok = false; }); return ok; };

  const cull = (cam, k = 1) => {
    // Bir zumda uzoqqa o'tilsa (xarita, poyga), shahar tayyor bo'lguncha parda yopiladi
    if (hypot(cam.x - kx, cam.z - kz) > 400) { parda ||= document.body.appendChild(Object.assign(document.createElement('div'), { id: 'parda' })); parda.className = 'yop'; pardaVaqt = performance.now(); kut = KUT_TEZ; }
    else if (pardaVaqt < 0) { parda.className = ''; pardaVaqt = 0; } // birinchi kadr chizib bo'lindi
    kx = cam.x; kz = cam.z; kk = k; sora();
    if (!ish) ozi(DEVOR * k + 60, MAYDA * k + 60); else ozi(20, 20); // oqim ulgurmasa ham mashina turgan joy bo'sh qolmaydi
    let bosh = false;
    for (const h of live) { const d = kor(h); if (h.m2 && d > MAYDA * k + 330) { och(h.m2); h.m2 = null; } if (h.bor1 && d > DEVOR * k + 400) { och(h.m1); och(h.m3); h.m1 = h.m3 = null; h.bor1 = false; } if (!h.bor1 && !h.m2) bosh = true; }
    if (bosh) live = live.filter((h) => h.bor1 || h.m2);
    if (pardaVaqt > 0 && (tayyor(DEVOR * k * .7, MAYDA * k * .7) || performance.now() - pardaVaqt > 4000)) { pardaVaqt = -1; kut = KUT; }
  };
  /** O'yin boshlanishidan oldin atrofdagi hamma narsa tayyor bo'lishini kutadi. */
  const ready = async (x, z, k) => { kx = x; kz = z; kk = k; for (const t = performance.now(); performance.now() - t < 12000 && !tayyor(DEVOR * k, MAYDA * k);) { if (ish) sora(); else ozi(DEVOR * k, MAYDA * k); await new Promise((r) => setTimeout(r, 6)); } kut = KUT; };
  return { cull, ready, chunks: () => live, yopiq: () => pardaVaqt > 0 };
}
