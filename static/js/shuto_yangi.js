// Neon shaharning chekka tumanlari: har kvartalning ko'chasi (chiroq, daraxt, to'siq, svetofor), bog'lar, ko'llardagi
// orol va darvozalar, dengizdagi qayiqlar, port, stadion, minora, charxpalak va pagodalar. Hammasi faqat mashina
// yaqinlashganda yasaladi va uzoqlashganda o'chiriladi. Qaysi kvartalda nima turishi — util.js ga qo'shilgan TUR da.
// Bu fayl brauzerga alohida yuklanmaydi: static/js/build_shuto.mjs uni o'yinga qo'shib yig'adi.
import * as THREE from 'three';
import { G, QG } from './geo.js';
import { A } from './atlas.js';
import { Inst } from './inst.js';
import { P, C0, C1, PI, TAU, sin, cos, abs, max, floor, hypot, rng, hash2, inCity, isMid, tur, JOYLAR } from './util.js';

const KOCHA = 480, KATTA = 1050; // ko'rinish masofasi, metr: ko'chadagi narsalar va katta inshootlar
const LED = '#27f0d8';

export function yangi(scene, city, props, lands, ground) {
  const kit = city.T.kit, sign = city.T.sign, sim = new THREE.LineBasicMaterial({ color: 0x06080d, fog: false });

  // ---- Naqshlar ----
  const torii = (g, x, y, z, ry, k = 1) => { // qizil darvoza
    g.push(x, y, z, 0, ry, 0, k); g.set('#b8321f', .22, .5);
    for (const s of [-1, 1]) { g.cyl(.42, .34, 7, 10, s * 3.4, 0, 0); g.set('#14181f', 0, .6); g.cyl(.52, .5, .7, 10, s * 3.4, 0, 0); g.set('#b8321f', .22, .5); }
    g.box(8.6, .55, .5, 0, 5.2, 0); g.box(.5, .9, .3, 0, 5.75, 0); g.box(10.4, .6, .8, 0, 6.6, 0); for (const s of [-1, 1]) g.beam([s * 4.6, 6.9, 0], [s * 5.9, 7.35, 0], .62, .8);
    g.set('#171b25', 0, .5); g.box(11, .28, 1.1, 0, 7.2, 0); g.set('#ff8a2b', 2.4); g.box(10.2, .07, .07, 0, 6.62, .44); g.box(10.2, .07, .07, 0, 6.62, -.44); g.pop();
  };
  const chiroq = (g, x, z) => { g.set('#3a4150', 0, .7); g.box(.5, .9, .5, x, .3, z, { tx: .7, tz: .7 }); g.set('#ffcf8a', 2.2); g.box(.42, .4, .42, x, 1.2, z); g.set('#2a303d', 0, .7); g.box(.8, .22, .8, x, 1.6, z, { tx: .4, tz: .4 }); };

  const bog = (g, c, w, x, z, r, m) => { // bog': tepaliklar, sakura, yo'laklar, hovuz
    g.push(x, 0, z); g.set('#2b4f2a', 0, .95); g.box(88, .2, 88, 0, .17, 0); g.set('#39662f', 0, .95); for (let i = 0; i < 16; i++) g.cyl(r.r(3, 7), r.r(2, 5), .06, 9, r.r(-36, 36), .37, r.r(-36, 36));
    g.set('#6b6f7a', 0, .8); g.box(4.4, .24, 88, 0, .17, 0); g.box(88, .24, 4.4, 0, .17, 0); g.cyl(12, 12, .27, 28, 0, .17, 0); g.set('#8a8e98', 0, .8); g.ring(12, .22, 28, 5, 0, 0, 0, {}); g.pop();
    g.push(x, 0, z); if (r.chance(.5)) { g.set('#4a5060', 0, .7); g.cyl(8.4, 8.4, .5, 26, 0, .4, 0); g.set('#0f5a66', .28, .1); g.cyl(7.8, 7.8, .06, 26, 0, .9, 0); g.set('#59626f', 0, .7); g.cyl(1.2, .8, 2.2, 10, 0, .6, 0); g.set(LED, 1.8); g.cyl(.9, .5, .3, 10, 0, 2.8, 0); } else { g.set('#59311f', 0, .7); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.box(.36, 3.6, .36, cos(a) * 5, .4, sin(a) * 5); } g.set('#1b2437', 0, .5); g.cyl(6.8, .6, 2.6, 6, 0, 4, 0, { flat: 1 }); g.set('#ffb45a', 2); g.cyl(.5, .5, .8, 8, 0, 3, 0); g.set('#6b6f7a', 0, .8); g.cyl(5.8, 5.8, .3, 6, 0, .4, 0); }
    for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) for (const u of [16, 30, 42]) { if (u !== 30 || r.chance(.7)) chiroq(g, a * 3, b * u); chiroq(g, b * u, a * 3); }
    for (const [tx, tz, ry] of [[0, 43.5, 0], [0, -43.5, 0], [43.5, 0, PI / 2], [-43.5, 0, PI / 2]]) if (r.chance(.6)) torii(g, tx, .3, tz, ry, .8); g.pop();
    m.push(...lands.orol((isl) => { for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) isl(x + a * r.r(21, 26), z + b * r.r(21, 26), r.r(9, 14), r.r(2.6, 6), 4 + r.i(0, 3)); }));
    for (let i = 0; i < 18; i++) { const u = r.r(-40, 40), v = r.pick([-1, 1]) * r.r(34, 41), s = r.chance(.5); const X = s ? u : v, Z = s ? v : u; if (abs(X) < 6 || abs(Z) < 6) continue; props.tree(x + X, .3, z + Z, r.r(.85, 1.2), r.pick(['sakura', 'sakura', 'green', 'teal'])); }
  };

  const SUV = globalThis.__suv = [];      // suvdagi qayiq va orollar [x, z, radius]: kater ularga uriladi (static/shuto/rejim.js)
  const qayiq = (g, x, z, ry, r) => { // chiroqli kema
    SUV.push([x, z, 4]);
    const k = r.r(.8, 1.7), rang = r.pick([LED, '#ff3d8b', '#ffb347', '#4aa3ff']); g.push(x, 0, z, 0, ry, 0, k); g.set('#e6e9ee', .04, .4); g.box(3, 1.1, 9, 0, .05, 0, { tx: 1.28, tz: 1.12 }); g.beam([0, .75, -4.6], [0, .95, -7.2], 2.6, .5); g.set('#6d4a30', 0, .7); g.box(3.4, .08, 9.4, 0, 1.14, 0); g.set('#e6e9ee', .04, .4); g.box(2.5, 1.5, 4, 0, 1.2, .8, { tx: .9, tz: .82 }); g.set('#ffd9a0', 1.6); g.box(2.55, .6, 3.1, 0, 1.75, .8, { tx: .95, tz: .92 }); g.set('#1b202c', 0, .5); g.box(2.6, .14, 4, 0, 2.7, .8); g.set(rang, 2.6); for (const s of [-1, 1]) g.box(.06, .09, 9.2, s * 1.9, .98, 0); g.set('#3a404d'); g.cyl(.07, .05, 3, 5, 0, 2.8, 1); g.set('#ff5a3a', 4); g.sphere(.14, 0, 5.9, 1, 6, 4); g.pop();
  };
  const suv = (g, c, w, x, z, r, m) => {
    const J = JOYLAR.kol.find((k) => abs(k.x - x) < 70 && abs(k.z - z) < 70);
    if (J) { // ko'l: biri — katta darvoza, qolganida orollar
      const a = Math.sign(x - J.x), b = Math.sign(z - J.z); if (a > 0 && b < 0) torii(g, x, .02, z, PI / 4, 2.1); else m.push(...lands.orol((isl) => { isl(x + r.r(-9, 9), z + r.r(-9, 9), r.r(11, 16), r.r(3.2, 5), 6); isl(x - a * r.r(26, 34), z + b * r.r(20, 32), r.r(5, 8), r.r(1.6, 2.6), 2); }));
      if (r.chance(.6)) qayiq(g, x + a * r.r(24, 32), z - b * r.r(18, 30), r() * TAU, r);
    } else if (c === 2 || w === 21) m.push(...lands.orol((isl) => { const v = c === 2; for (const s of [-1, 1]) { const o = [x + (v ? r.r(-22, 22) : s * 21 + r.r(-8, 8)), z + (v ? s * 21 + r.r(-8, 8) : r.r(-22, 22)), r.r(5, 10)]; isl(...o, r.r(1.6, 3.4), 3); SUV.push([o[0], o[1], o[2] * .82]); } }));
    else for (let i = 0, n = r.i(0, 2); i < n; i++) qayiq(g, x + r.r(-34, 34), z + r.r(-34, 34), r() * TAU, r); // dengiz
  };
  const port = (g, x, z, r) => { // konteynerlar va kran
    const COL = ['#b5432c', '#1f6f8f', '#c98a2b', '#3a7a4a', '#8a8f9c', '#6b3f7a', '#d9dee4']; g.push(x, 0, z); g.set('#2a2f3a', 0, .9); g.box(89, .12, 89, 0, .17, 0); g.set('#ffc21d', .2); for (const u of [-28, 0, 28]) g.box(.3, .02, 86, u, .3, 0);
    for (const u of [-37, -19, 9.5, 37]) for (let e = 0; e < 6; e++) { const h = r.i(0, 4); for (let y = 0; y < h; y++) { g.set(r.pick(COL), .02, .6); g.box(5.6, 2.5, 12, u + r.r(-.15, .15), .3 + y * 2.6, -36 + e * 14); g.set('#1a1e28', 0, .7); for (const s of [-1, 1]) g.box(.12, 2.3, .08, u + s * .9, .4 + y * 2.6, -36 + e * 14 + 6.02); } }
    for (const q of [-20, 24]) { g.push(-5, 0, q); g.set('#c4402c', .15, .5); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(1.2, 26, 1.2, a * 9, .3, b * 6); for (const b of [-1, 1]) { g.box(20, 1.2, 1, 0, 13, b * 6); g.box(70, 1.6, 1, 12, 26, b * 4); } for (let i = -3; i < 7; i++) g.box(.6, .6, 9, i * 7 + 2, 26.4, 0); g.beam([0, 27, 0], [0, 38, 0], 1, 1); g.beam([0, 38, 0], [44, 27.6, 0], .3, .3); g.beam([0, 38, 0], [-21, 27.6, 0], .3, .3); g.set('#e6e9ee', .1); g.box(3.4, 3, 3.4, 20, 22.6, 0); g.set('#ffd9a0', 2); g.box(3.5, 1, 3.5, 20, 23.6, 0); g.set('#ff2a22', 5); g.sphere(.5, 0, 38.6, 0, 6, 4); g.set(LED, 2.4); for (const b of [-1, 1]) g.box(70, .1, .1, 12, 25.9, b * 4.55); g.pop(); } g.pop();
  };
  const arena = (g, q, x, z, r) => { // stadion
    const N = 44, R = [[27, 21, 1.2], [32, 25.5, 6], [33, 26.5, 7.4], [41, 35, 16.5], [43.6, 39, 18]], p = (a, k, dy = 0) => [cos(a) * R[k][0], R[k][2] + dy, sin(a) * R[k][1]]; g.push(x, 0, z); g.set('#20252f', 0, .8); g.box(89, .14, 89, 0, .17, 0);
    g.set('#2f7a35', .05, .95); g.cyl(24.5, 24.5, .1, 36, 0, .3, 0); for (let i = -4; i <= 4; i++) { g.set(i % 2 ? '#3a8f40' : '#2f7a35', .08, .95); g.box(4.4, .06, 30, i * 4.4, .4, 0); } g.set('#ffffff', .5); for (const s of [-1, 1]) { g.box(39.6, .04, .22, 0, .47, s * 14.6); g.box(.22, .04, 29.2, s * 19.8, .47, 0); g.box(.16, 2.4, .16, s * 19.8, .4, 3.6); g.box(.16, 2.4, .16, s * 19.8, .4, -3.6); g.box(.16, .16, 7.3, s * 19.8, 2.7, 0); } g.box(.22, .04, 29.2, 0, .47, 0); g.ring(4.6, .1, 30, 4, 0, 0, 0, {});
    const S = ['#24406e', '#2f5a96', '#c23a3a', '#d9dee4']; for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU; for (const [k, l] of [[0, 1], [2, 3]]) for (let e = 0; e < 4; e++) { const u = (t) => (A1, B1) => A1.map((v, n) => v + (B1[n] - v) * t), lo = u(e / 4), hi = u((e + 1) / 4); g.set(r.chance(.12) ? '#ffd9a0' : S[(i + e) % 9 === 0 ? 3 : (i >> 2) % 3], .10, .8); g.quad(lo(p(b, k), p(b, l)), hi(p(b, k), p(b, l)), hi(p(a, k), p(a, l)), lo(p(a, k), p(a, l))); }
      g.set('#141924', 0, .5); g.quad(p(b, 1), p(b, 2), p(a, 2), p(a, 1)); g.set('#1c2230', 0, .45); const o = (t, y) => [cos(t) * 44, y, sin(t) * 40]; g.quad(o(a, .2), o(a, 17.4), o(b, 17.4), o(b, .2)); g.quad(o(b, 16), o(b, 19.4), o(a, 19.4), o(a, 16)); g.set('#e6e9ee', .12, .4); g.quad(p(b, 3, .4), o(b, 19.4), o(a, 19.4), p(a, 3, .4)); g.quad(o(a, 17.4), o(a, 19.4), o(b, 19.4), o(b, 17.4)); g.set(i % 2 ? LED : '#ff3d8b', 2.4); const c = cos(a) * 44.2, s = sin(a) * 40.2; g.beam([c, 1, s], [c, 16.6, s], .22, .22); }
    g.set('#ffffff', 3); g.tube(Array.from({ length: 45 }, (_, i) => [cos(i / 44 * TAU) * 44.3, 18.4, sin(i / 44 * TAU) * 40.3]), .16, 4);
    for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.set('#3a404d', 0, .5); g.beam([a * 41, 0, b * 39], [a * 37, 34, b * 35], 1, 1); g.push(a * 36.6, 34, b * 34.6, .5 * -b, 0, 0); g.set('#20252f'); g.box(9, 5, .6, 0, 0, 0); g.set('#ffffff', 6); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) g.box(1.2, 1, .2, -3.6 + i * 1.8, .5 + j * 1.5, -b * .35); g.pop(); } g.pop();
    for (const s of [-1, 1]) { city.flat(g, q, x, z + s * 40.4, 0, s, 11.5, 16, 2.5, A.h[r.i(0, 31)], 1.6, .4); city.flat(g, q, x + s * 44.4, z, s, 0, 10, 8, 12, A.bill[r.i(0, 7)], 1.15, .5); }
  };

  // ---- Ko'cha: kvartal yaqinlashganda yasaladi ----
  const live = new Map(), umumiy = (m) => { m.userData.umumiy = true; return m; };
  const qur = (c, w) => {
    const x = (c - 4.5) * P, z = (w - 4.5) * P, tag = c * 1000 + w, r = rng(c * 7331 + w * 971 + 5), m = [], g = new G(), t = tur(c, w);
    props.r.s(c * 6151 + w * 389 + 9001); lands.r.s(c * 5501 + w * 733 + 7007); Inst.tag = { k: tag, x, z };
    const [q, wires] = props.qism(c, w);
    if (hash2(c * 3.1 + 7, w * 1.7 + 2) < .10 && w !== 3) city.koprik(g, q, (c - 5) * P, z + r.r(-20, 20), true, abs(c * 7 + w)); if (hash2(c * 1.9 + 3, w * 4.3 + 8) < .07) city.koprik(g, q, x + r.r(-20, 20), (w - 5) * P, false, abs(c + w * 5));
    if (t === 'bog') bog(g, c, w, x, z, r, m); else if (t === 'port') port(g, x, z, r); else if (ground.isWater(c, w)) suv(g, c, w, x, z, r, m);
    Inst.tag = null;
    if (g.p.length) m.push(city.add(g.build(), kit)); if (q.p.length) m.push(city.add(q.build(), sign));
    if (wires.length) { const l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); const o = new THREE.LineSegments(l, sim); o.matrixAutoUpdate = false; city.grp.add(o); m.push(o); }
    live.set(tag, { x, z, m });
  };
  const och = (o) => { for (const m of o.m) { m.parent?.remove(m); if (!m.userData.umumiy) m.geometry.dispose(); } };

  // ---- Katta inshootlar: uzoqdan ham ko'rinadi ----
  const nusxa = (m, dx, dz) => { const o = umumiy(new THREE.Mesh(m.geometry, m.material)); o.position.set(dx, 0, dz); o.layers.enable(1); city.grp.add(o); return o; };
  const INSHOOT = {
    minora: (j) => { Inst.tag = { k: j.k, x: j.x, z: j.z }; props.r.s(j.k + 77); const m = lands.minora(j.x, j.z, j.rang); Inst.tag = null; return [m]; },
    pagoda: (j) => { const r = rng(j.k + 5), g = new G(); g.push(j.x, 0, j.z); g.set('#2b4f2a', 0, .95); g.box(88, .16, 88, 0, .17, 0); g.set('#6b6f7a', 0, .8); g.box(5, .22, 88, 0, .17, 0); g.box(88, .22, 5, 0, .17, 0); for (const u of [18, 26, 34, 42]) for (const s of [-1, 1]) for (const v of [-3.4, 3.4]) { chiroq(g, v, s * u); chiroq(g, s * u, v); } for (const u of [22, 28, 34, 40]) { torii(g, 0, .3, u, 0, .72); torii(g, 0, .3, -u, 0, .72); } g.pop();
      Inst.tag = { k: j.k, x: j.x, z: j.z }; props.r.s(j.k + 78); for (let i = 0; i < 26; i++) { const a = r() * TAU, R = r.r(24, 50), X = max(-41, Math.min(41, cos(a) * R)), Z = max(-41, Math.min(41, sin(a) * R)); if (abs(X) > 6 && abs(Z) > 6) props.tree(j.x + X, .3, j.z + Z, r.r(.9, 1.25), r.pick(['sakura', 'sakura', 'sakura', 'green'])); } Inst.tag = null;
      return [...lands.pagoda.map((m) => nusxa(m, j.x + 44, j.z + 36)), city.add(g.build(), kit)]; },
    charx: (j) => { const f = lands.fwc, dx = j.x - f.cx, dz = j.z - f.cz, w = nusxa(lands.fw, 0, 0); w.position.set(j.x, f.h, j.z); w.rotation.order = 'YXZ'; w.rotation.y = .5; w.userData.aylan = true; const n = umumiy(new THREE.InstancedMesh(lands.gon.geometry, kit, 24)); n.instanceMatrix = lands.gon.instanceMatrix; n.instanceColor = lands.gon.instanceColor; n.position.set(dx, 0, dz); n.frustumCulled = false; n.layers.enable(1); city.grp.add(n); return [w, n, nusxa(lands.fwb, dx, dz)]; },
    arena: (j) => { const g = new G(), q = new QG(); arena(g, q, j.x, j.z, rng(j.k + 3)); return [city.add(g.build(), kit), city.add(q.build(), sign)]; },
  };
  const joylar = JOYLAR.katta.map((j) => ({ ...j, k: 1e6 + j.c * 1000 + j.w, m: null }));

  // ---- Har kadrda ----
  const YAQIN = []; for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) YAQIN.push([a, b]); YAQIN.sort((p, q) => hypot(...p) - hypot(...q));
  let px = 1e6, pz = 1e6;
  const far = (cam, k = 1) => {
    const c0 = floor(cam.x / P + 5), w0 = floor(cam.z / P + 5), R = KOCHA * k, uzoq = (o) => max(abs(o.x - cam.x), abs(o.z - cam.z)) - P / 2; let n = hypot(cam.x - px, cam.z - pz) > 300 ? 999 : 1; px = cam.x; pz = cam.z; // uzoqqa sakraganda hammasi birdan
    for (const j of joylar) { const d = uzoq(j); if (!j.m && d < KATTA && n > 0) { j.m = INSHOOT[j.t](j); n--; } else if (j.m && d > KATTA + 300) { och(j); Inst.drop(j.k); j.m = null; } if (j.m) for (const m of j.m) { m.layers.mask = d < 420 ? 3 : 1; if (m.userData.aylan) m.rotation.z = lands.fw.rotation.z; } }
    for (const [a, b] of YAQIN) { if (n <= 0) break; const c = c0 + a, w = w0 + b; if (!inCity(c, w) || isMid(c, w) || live.has(c * 1000 + w) || max(abs((c - 4.5) * P - cam.x), abs((w - 4.5) * P - cam.z)) - P / 2 > R) continue; qur(c, w); n--; }
    for (const [key, o] of live) { const d = uzoq(o); if (d > R + 240) { och(o); Inst.drop(key); live.delete(key); } else for (const m of o.m) { m.visible = d < R; m.layers.mask = d < 240 ? 3 : 1; } }
  };
  return { far, live, joylar };
}
