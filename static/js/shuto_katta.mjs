// Neon shaharni kattalashtirish. Eski shahar (10×10 kvartal, 1,2 km) o'rtada aynan o'z holicha turadi: binolari,
// daraxtlari, uylarining raqami va manzili. Uning atrofida birinchi kattalashtirish (20×20, 2,4 km) — u ham o'zgarmaydi,
// undan keyin chekka tumanlar: hammasi bo'lib 50×50 kvartal, 6 km × 6 km.
// Bu yerda faqat 2-oyin kodining qaysi joyi nimaga almashishi yozilgan; uni static/js/build_shuto.mjs ishlatadi.
//
// Shahar qancha katta bo'lsa ham xotira va tezlik bir xil: binolar faqat mashina atrofida turadi (static/js/shuto_oqim.js),
// chekka tumanlarning ko'chasi, bog'lari va inshootlari ham (static/js/shuto_yangi.js).

const E = 3000, AVE = E / 120; // shahar chegarasi: markazdan, metr va kvartal

export const KATTA = {
  'util.js': [
    ['f.chance = p => f() < p;', 'f.chance = p => f() < p; f.s = v => v === undefined ? a : (a = v);'],
    ['export const roadX = i =>', `// Kvartallar C0..C1-1; o'rtasi (eski shahar 0..9 va birinchi kattalashgani) M0..M1-1
export const C0 = -20, C1 = 30, M0 = -5, M1 = 15, OLD = 600, EDGE = ${E};
export const isOld = (c, r) => c >= 0 && c < 10 && r >= 0 && r < 10;
export const isMid = (c, r) => c >= M0 && c < M1 && r >= M0 && r < M1;
export const inCity = (c, r) => c >= C0 && c < C1 && r >= C0 && r < C1;
const kol = list => list.map(([i, j]) => ({ i, j, x: (i - 5) * 120, z: (j - 5) * 120 })), kv = list => list.flatMap(({ i, j }) => [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]]);
// Ko'llar yo'l kesishmasi atrofidagi to'rtta kvartal
export const LAKE_AT = kol([[-3, -2], [13, -1], [13, 12], [-3, 12]]);
export const LAKES = kv(LAKE_AT);
// ---- Chekka tumanlar: qaysi kvartalda nima bor. 'suv' | 'bog' | 'port' | 'minora' | 'charx' | 'arena' | 'pagoda', yo'q bo'lsa — uylar ----
export const JOYLAR = {
  kol: kol([[-14, -14], [7, -14], [20, -13], [-14, 4], [24, 4], [-9, 13], [-13, 26], [9, 27]]),
  katta: [['minora', -11, -8, '#22b8ff'], ['minora', 22, -8, '#ff3dc8'], ['minora', 23, 22, '#27f0d8'], ['charx', 16, 17], ['charx', -16, 9], ['charx', 10, -17], ['arena', 18, 2], ['arena', -8, 25], ['arena', -4, -13],
    ['pagoda', -8, -18], ['pagoda', 13, -9], ['pagoda', 27, -16], ['pagoda', -18, -2], ['pagoda', 20, 12], ['pagoda', -17, 18], ['pagoda', 6, 24], ['pagoda', 28, 9]].map(([t, c, w, rang]) => ({ t, c, w, rang, x: (c - 4.5) * 120, z: (w - 4.5) * 120 })),
};
const TUR = new Map(), tk = (c, r) => c * 1000 + r; export const tur = (c, r) => TUR.get(tk(c, r));
for (const j of JOYLAR.katta) TUR.set(tk(j.c, j.w), j.t); for (const [c, r] of kv(JOYLAR.kol)) TUR.set(tk(c, r), 'suv');
for (let c = C0; c < C1; c++) for (let r = C0; r < C1; r++) if (!isMid(c, r) && !tur(c, r)) {
  if (((c - 23) / 5.9) ** 2 + ((r - 22) / 5.4) ** 2 < 1 || c === 2 || (r === 21 && c < 20)) TUR.set(tk(c, r), 'suv'); // dengiz va ikki daryo
  else if (c === 16 && r > 17 && r < 27) TUR.set(tk(c, r), 'port'); else if (hash2(c * 1.7 + 3, r * 2.3 + 1) < .085) TUR.set(tk(c, r), 'bog');
}
export const isLake = (c, r) => LAKES.some(q => q[0] === c && q[1] === r) || tur(c, r) === 'suv';
// Osmono'par markazlar: [c, r, radiusi]
const MARKAZ = [[-12, -10, 6.5], [9, -15, 5.5], [23, -11, 7], [-14, 7, 5.5], [22, 8, 6.5], [-10, 21, 6.5], [8, 25, 5], [16, 21, 5], [27, 27, 4]];
export const yuksak = (c, r) => max(...MARKAZ.map(([a, b, R]) => 1 - min(1, hypot(c - a, r - b) / R)));
export const NEW = []; for (let c = M0; c < M1; c++) for (let r = M0; r < M1; r++) if (!isOld(c, r)) NEW.push([c, r]);
export const NEWER = []; for (let c = C0; c < C1; c++) for (let r = C0; r < C1; r++) if (!isMid(c, r)) NEWER.push([c, r]);
export const BLOCKS = []; for (let c = 0; c < 10; c++) for (let r = 0; r < 10; r++) BLOCKS.push([c, r]); BLOCKS.push(...NEW, ...NEWER); // tartibi — uylarning raqami, o'zgarmasin
export const roadX = i =>`],
  ],

  // Ko'p sonli narsalar endi 120 metrlik kataklarda: har kadrda faqat yaqin kataklar tekshiriladi
  'inst.js': [
    ['for (const i of this.it) { if (i.hide) continue;',
      'const R = Math.max(this.lods[0].far, this.lods[this.lods.length - 1].far) * k + 60; for (const kat of [this.grid(), this.bl.values()]) for (const q of kat) if (Math.abs(q.x - c.x) <= R && Math.abs(q.z - c.z) <= R) for (const i of q.it) { if (i.hide) continue;'],
    ['this.it.push({ m:', '(Inst.tag ? this.bolak() : this.it).push({ m:'],
    ['static dist = 1;', `grid() { if (this.gn === this.it.length) return this.gr; const m = new Map(); for (const i of this.it) { const x = Math.round(i.x / 120), z = Math.round(i.z / 120), n = x + ',' + z; if (!m.has(n)) m.set(n, { x: x * 120, z: z * 120, it: [] }); m.get(n).it.push(i); } this.gn = this.it.length; return this.gr = [...m.values()]; }
  // Chekka tumanlarning narsalari kvartal bo'yicha: Inst.tag qo'yilganda add() shu kvartalga yozadi, drop() o'chiradi
  bl = new Map(); bolak() { const t = Inst.tag; let b = this.bl.get(t.k); if (!b) this.bl.set(t.k, b = { x: t.x, z: t.z, it: [] }); return b.it; }
  static tag = null; static drop(k) { for (const a of all) a.bl.delete(k); }
  static dist = 1;`],
  ],

  // Yer va yo'lak mashina bilan birga kvartal-kvartal suriladi; suv qayerdaligi kichik rasmda (uSuv) yozilgan
  'ground.js': [
    ["import { P, LOT, SW, roadX, roadZ, EXT } from './util.js';", "import { P, LOT, SW, C0, C1, isLake, inCity, round } from './util.js';"],
    ['const road = sm({ vertexShader: vs, fragmentShader: COMMON + /* glsl */`', `const isWater = (c, r) => inCity(c, r) && (c === 2 || isLake(c, r) || ((c === 4 || c === 5) && (r === 4 || r === 5)));
  const xona = new Uint8Array(128 * 128); for (let c = C0; c < C1; c++) for (let r = C0; r < C1; r++) if (isWater(c, r)) xona[(r + 64) * 128 + c + 64] = 255;
  const suv = new THREE.DataTexture(xona, 128, 128, THREE.RedFormat); suv.needsUpdate = true;
  const road = sm({ uniforms: { uSuv: { value: suv } }, vertexShader: vs, fragmentShader: COMMON + /* glsl */\`uniform sampler2D uSuv;`],
    ['if (!top) { vec2 bc = floor(', '{ vec2 bc = floor('],
    ['(bc.x == 2. || ((bc.x == 4. || bc.x == 5.) && (bc.y == 4. || bc.y == 5.)))) discard;', 'texelFetch(uSuv, ivec2(bc) + 64, 0).r > .5) discard;'],
    ['new THREE.PlaneGeometry(3200, 3200, 1, 1)', 'new THREE.PlaneGeometry(5200, 5200, 1, 1)'],
    ['const isWater = (c, r) => c === 2 || ((c === 4 || c === 5) && (r === 4 || r === 5));\n', ''],
    ['for (let c = -2; c < 12; c++) for (let r = -2; r < 12; r++) {\n    const x = (c - 4.5) * P, z = (r - 4.5) * P,', 'for (let c = -9; c < 9; c++) for (let r = -9; r < 9; r++) {\n    const x = (c + .5) * P, z = (r + .5) * P,'],
    ['wat = c >= 0 && c < 10 && r >= 0 && r < 10 && isWater(c, r);', 'wat = true;'],
    ['[ib[0], h, ib[1]], [ia[0], h, ia[1]]); } }', '[ib[0], h, ib[1]], [ia[0], h, ia[1]]); } g.quad([x - I, h, z - I], [x - I, h, z + I], [x + I, h, z + I], [x + I, h, z - I]); }'],
    ['const wg = new G(); for (let c = 0; c < 10; c++) for (let r = 0; r < 10; r++) if', 'const wg = new G(); for (let c = C0; c < C1; c++) for (let r = C0; r < C1; r++) if'],
    ['return { plane, slab,', 'const far = c => { for (const m of [plane, slab]) m.position.set(round(c.x / P) * P, 0, round(c.z / P) * P); };\n  return { far, plane, slab,'],
  ],

  // Tog'lar eski shahar ichida qimirlamaydi, undan chiqqanda mashina bilan birga suriladi (main.js dagi render)
  'sky.js': [
    ['varying vec3 vW, vN; void main(){ vN = normal;', 'varying vec3 vW, vN; varying vec2 vP; void main(){ vP = position.xz; vN = normal;'],
    ['varying vec3 vW, vN; uniform vec3 uSunCol', 'varying vec3 vW, vN; varying vec2 vP; uniform vec3 uSunCol'],
    ['texture2D(uNoise, vW.xz * .0021)', 'texture2D(uNoise, vP * .0021)'],
  ],

  'city.js': [
    ["noise3, pow } from './util.js';", `noise3, pow, isOld, isMid, inCity, isLake, yuksak, tur, C0, C1 } from './util.js';
import { oqim } from 'mahalla:oqim';
const jim = names => { const o = { p: [] }; for (const n of names) o[n] = () => o; return o; }; // hech narsa chizmaydigan qalam`],
    ['export function buildCity(scene) {', 'export function buildCity(scene, ishchi = false) {'],
    ['const special = (c, r) => c === 2 || (', 'const special = (c, r) => c === 2 || !!tur(c, r) || isLake(c, r) || ('],
    ['const chunks = [];\n', ''],
    [`for (let c = -2; c < 12; c++) for (let rr = -2; rr < 12; rr++) {
    const inside = c >= 0 && c < 10 && rr >= 0 && rr < 10; if (inside && special(c, rr)) continue;`,
    `const kvartal = (c, rr, F, g, q) => {
    const inside = inCity(c, rr);`],
    ['bz = (rr - 4.5) * P, F = new FG(), g = new G(), q = new QG();', 'bz = (rr - 4.5) * P;'],
    // Birinchi kattalashgan qismda to'rtta osmono'par markaz, chekka tumanlarda — util.js dagi MARKAZ
    ['const cen = 1 - min(1, Math.hypot(c - 5.2, rr - 3.6) / 7), hk = .62 + cen * .75 + (c >= 6 ? .16 : 0) - (rr > 7 ? .1 : 0);',
      'const cen = max(1 - min(1, Math.hypot(c - 5.2, rr - 3.6) / 7), ...(isOld(c, rr) ? [] : [[7, -3], [12.5, 5], [5.5, 12.5], [-3, 5]].map(([a, b]) => 1 - min(1, Math.hypot(c - a, rr - b) / 4.4)))), hk = inside && !isMid(c, rr) ? .5 + .95 * yuksak(c, rr) : .62 + cen * .75 + (c >= 6 ? .16 : 0) - (rr > 7 ? .1 : 0);'],
    ['const near = c >= -1 && c <= 10 && rr >= -1 && rr <= 10;', 'const near = c >= C0 - 1 && c <= C1 && rr >= C0 - 1 && rr <= C1;'],
    ['const m1 = add(F.build(), T.fac), m2 = add(g.build(), T.kit), m3 = q.p.length ? add(q.build(), T.sign) : null; chunks.push({ x: bx, z: bz, m1, m2, m3, inside });\n  }',
      `};
  const yoqF = jim(['wall', 'box']), yoqQ = jim(['add']), yoqG = jim(Object.getOwnPropertyNames(G.prototype));
  // mayda: 0 — devorlar va yozuvlar, 1 — mayda qismlar (rom, tom, ustun, do'kon peshtoqi)
  const yasa = (c, rr, mayda) => { if (mayda) { const g = new G(); kvartal(c, rr, yoqF, g, yoqQ); return [g.build()]; } const F = new FG(), q = new QG(); kvartal(c, rr, F, yoqG, q); return [F.build(), q.p.length ? q.build() : null]; };
  if (ishchi) return { yasa, special };
  const oq = oqim({ yasa, bor: (c, rr) => !inCity(c, rr) || !special(c, rr), add, grp, T }); let koprik;`],
    ['spots.forEach(([i, j, k], n) => { const vert = i >= 0, X = vert ? (i - 5) * P : (k - 5) * P, Z = vert ? (k - 5) * P : (j - 5) * P; g.push(X,', 'koprik = (g, q, X, Z, vert, n) => { g.push(X,'],
    ['y + 6.0, 13, 1.65, uv, 1.5, .4); } });', 'y + 6.0, 13, 1.65, uv, 1.5, .4); } };\n    spots.forEach(([i, j, k], n) => { const vert = i >= 0; koprik(g, q, vert ? (i - 5) * P : (k - 5) * P, vert ? (k - 5) * P : (j - 5) * P, vert, n); });'],
    ['[5, -1, 0.5], [-1, 8, 6.5]];',
      `[5, -1, 0.5], [-1, 8, 6.5],
    [4, -1, -1.5], [7, -1, -2.5], [9, -1, -0.5], [0, -1, -1.5], [-1, -1, 6.5], [-1, -3, 4.5], [-1, -2, 8.5], [-1, 1, 12.5], [12, -1, 5.5], [-1, 6, 11.5], [-1, 4, 13.5], [13, -1, 7.5], [11, -1, 2.5], [6, -1, 11.5], [4, -1, 12.5], [8, -1, 13.5], [-1, 12, 6.5], [-1, 11, 4.5], [-1, 13, 9.5], [-2, -1, 5.5], [-3, -1, 7.5], [-1, 4, -1.5], [-1, 6, -2.5], [-1, 9, -0.5], [0, -1, 11.5]];`],
    ['const cull = (cam, k = 1) => { for (const c of chunks) { const d = Math.max(abs(c.x - cam.x), abs(c.z - cam.z)) - 60; c.m1.visible = d < 900 * k; c.m2.visible = d < 300 * k; if (c.m3) c.m3.visible = d < 520 * k; c.m1.layers.mask = d < 420 ? 3 : 1; c.m2.layers.mask = d < 60 ? 3 : 1; if (c.m3) c.m3.layers.mask = d < 300 ? 3 : 1; } };\n', ''],
    ['return { cull, T, grp,', 'return { ...oq, koprik, T, grp,'],
  ],

  'props.js': [
    ["rng, P, LOT, SW, PI, TAU, sin, cos, abs, lerp, C, hypot, sqrt } from './util.js';", "rng, P, LOT, SW, PI, TAU, sin, cos, abs, lerp, C, hypot, sqrt, M0, M1, C1, NEW } from './util.js';"],
    ['const q = new QG(), wires = [];', 'let q = new QG(), wires = [];'],
    ['for (let c = 0; c < 10; c++) for (let w = 0; w < 10; w++) { const bx = (c - 4.5) * P,', 'const joy = (c, w) => { const bx = (c - 4.5) * P,'],
    ['for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) { const x = (i - 5) * P, z = (j - 5) * P; for (let k = 0; k < 4; k++)',
      `for (let c = 0; c < 10; c++) for (let w = 0; w < 10; w++) joy(c, w);
  { const s = r.s(); r.s(9001); for (const [c, w] of NEW) joy(c, w); r.s(s); } X.r = r; const mod = (a, b) => (a % b + b) % b;
  const kesish = (i, j) => { const x = (i - 5) * P, z = (j - 5) * P; for (let k = 0; k < 4; k++)`],
    ['  const lg = new THREE.BufferGeometry();', `  ;for (let i = M0; i <= M1; i++) for (let j = M0; j <= M1; j++) kesish(i, j);
  // Chekka tumanning bitta kvartali: ko'chasidagi narsalar, belgilari va simlari (static/js/shuto_yangi.js chaqiradi)
  X.qism = (c, w) => { const Q = q, W = wires; q = new QG(); wires = []; joy(c, w); for (const i of c === C1 - 1 ? [c, C1] : [c]) for (const j of w === C1 - 1 ? [w, C1] : [w]) if (!(i >= M0 && i <= M1 && j >= M0 && j <= M1)) kesish(i, j); const o = [q, wires]; q = Q; wires = W; return o; };
  const lg = new THREE.BufferGeometry();`],
    ['if ((i * 7 + j * 3) % 4 === 1) { const k = (i + j) % 4,', 'if (mod(i * 7 + j * 3, 4) === 1) { const k = mod(i + j, 4),'],
    ['A.road[(i + j) % 3]', 'A.road[mod(i + j, 3)]'],
  ],

  'landmarks.js': [
    ["max, exp, clamp } from './util.js';", "max, exp, clamp, NEW, LAKE_AT, EDGE } from './util.js';"],
    ['const isl = (x, z, a, h, n) => { mesa(rock, x,', 'let tosh = rock, barg = leaf; const isl = (x, z, a, h, n) => { mesa(tosh, x,'],
    ['drape(rock, leaf, x, h * .7, z, r, 8,', 'drape(tosh, barg, x, h * .7, z, r, 8,'],
    // Daryoning davomi va to'rtta ko'l: orollari alohida bo'laklarda (uzoqdagisi chizilmaydi)
    ['add(rock.build(), kit); add(mech.build(), kit);', `X.yon = []; X.r = r; X.orol = f => { const t = tosh, b = barg; tosh = new G(); barg = new G(); f(isl); const o = [add(tosh.build(), kit), add(barg.build(), props.leafStatic)]; tosh = t; barg = b; return o; }; { const s = r.s(), q = props.r.s(); r.s(7007); props.r.s(7008);
    const orol = (x, z, f) => { tosh = new G(); barg = new G(); f(); const a = add(tosh.build(), kit), b = add(barg.build(), props.leafStatic); b.layers.mask = 3; X.yon.push({ x, z, a: [a, b] }); };
    for (const [c, j] of NEW) if (c === 2) { const z = (j - 4.5) * P; orol(-300, z, () => { isl(-300 + r.r(-22, 22), z - 20 + r.r(-8, 8), r.r(6, 10), r.r(2, 3.4), 3); isl(-300 + r.r(-22, 22), z + 22 + r.r(-8, 8), r.r(5, 8), r.r(1.6, 2.6), 2); }); }
    for (const { x, z } of LAKE_AT) orol(x, z, () => { for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { isl(x + a * (60 + r.r(-9, 9)), z + b * (60 + r.r(-9, 9)), r.r(11, 16), r.r(3.2, 5), 6); isl(x + a * r.r(28, 36), z + b * r.r(84, 92), r.r(5, 8), r.r(1.6, 2.6), 2); isl(x + a * r.r(86, 92), z + b * r.r(28, 40), r.r(4, 6.5), r.r(1.4, 2.2), 1); } });
    tosh = rock; barg = leaf; r.s(s); props.r.s(q); }
  X.cx = 0; X.far = c => { X.cx = c.x; for (const g of X.yon) { const v = max(abs(g.x - c.x), abs(g.z - c.z)) < 560; for (const m of g.a) m.visible = v; } };
  add(rock.build(), kit); add(mech.build(), kit);`],
    ['g.box(1500, 1.5, 1.5, 0, y, z); g.box(1500, .3, 2.6, 0, y - .3, z);', 'const UZ = 2 * EDGE + 300; g.box(UZ, 1.5, 1.5, 0, y, z); g.box(UZ, .3, 2.6, 0, y - .3, z);'],
    ["g.box(1500, .09, .06, 0, y + .5, z + .8); g.box(1500, .09, .06, 0, y + .5, z - .8); for (let i = -30; i <= 30; i++)", "g.box(UZ, .09, .06, 0, y + .5, z + .8); g.box(UZ, .09, .06, 0, y + .5, z - .8); for (let i = -131; i <= 131; i++)"],
    // Poyezdlar har 2,1 km da bittadan: ko'zga eng yaqini chiziladi. Charxpalakning nusxalari ham shu bilan aylanadi
    ['((t * 24 + 700) % 1700) - 850;', 'X.cx + ((t * 24 - X.cx) % 2100 + 2100) % 2100 - 1050;'],
    ['add(g.build(), kit); add(q.build(), T.sign); }\n  // ===== Boshlanish', 'X.pagoda = [add(g.build(), kit), add(q.build(), T.sign)]; }\n  // ===== Boshlanish'],
    ["{ const g = new G(), x = 60, z = -300, W = h => 25 * exp(-h / 34) + 2.0, O = '#ff5a14', H = 104,", 'X.minora = (x, z, O) => { const g = new G(), W = h => 25 * exp(-h / 34) + 2.0, H = 104,'],
    ['X.lawn = [x, z]; }', "return m; }; X.minora(60, -300, '#ff5a14'); X.lawn = [60, -300];"],
    ['b.box(13, 4, 6, 0, 1.2, 4.2); b.pop(); add(b.build(), kit);', 'b.box(13, 4, 6, 0, 1.2, 4.2); b.pop(); X.fwb = add(b.build(), kit);'],
  ],

  'actors.js': [
    ["floor, wrapA } from './util.js';", "floor, wrapA, C0, C1, EDGE } from './util.js';"],
    ['+ floor(r() * 3) - 1, -5, 5), lane', '+ floor(r() * 3) - 1, C0 - 5, C1 - 5), lane'],
    ['if (abs(along) > 590) continue;', 'if (abs(along) > EDGE - 10) continue;'],
    ['const out = abs(nx) > 595;', 'const out = abs(nx) > EDGE - 5;'],
    ['if (abs(c.x) > 640 || abs(c.z) > 640) c.dead = true;', 'if (abs(c.x) > EDGE + 40 || abs(c.z) > EDGE + 40) c.dead = true;'],
    ['c = clamp(floor(cx / P + 5 + (r() - .5) * 2.4), 0, 9), w = clamp(floor(cz / P + 5 + (r() - .5) * 2.4), 0, 9);', 'c = clamp(floor(cx / P + 5 + (r() - .5) * 2.4), C0, C1 - 1), w = clamp(floor(cz / P + 5 + (r() - .5) * 2.4), C0, C1 - 1);'],
  ],

  'vehicle.js': [
    ['if (abs(cx) > 608.5) { nx = -sign(cx); nz = 0; d = abs(cx) - 608.5; } if (abs(cz) > 608.5) { nz = -sign(cz); nx = 0; d = abs(cz) - 608.5; }',
      `if (abs(cx) > ${E + 8.5}) { nx = -sign(cx); nz = 0; d = abs(cx) - ${E + 8.5}; } if (abs(cz) > ${E + 8.5}) { nz = -sign(cz); nx = 0; d = abs(cz) - ${E + 8.5}; }`],
  ],

  'race.js': [
    ['[2, 6], [3, 6], [3, 9], [5, 9], [5, 5.567]] },', `[2, 6], [3, 6], [3, 9], [5, 9], [5, 5.567]] },
  { name: 'Shiroyama Climb', cls: 'Club', k: .78, pts: [[5, 1.45], [5, -2], [9, -2], [9, -4], [12, -4], [12, 1], [7, 1], [7, 3.5]] },
  { name: 'Four Lakes', cls: 'Endurance', k: .83, loop: 1, pts: [[5, 5.567], [5, -1], [13, -1], [13, 12], [-3, 12], [-3, -2], [1, -2], [1, 7], [5, 7], [5, 5.567]] },
  { name: 'Grand Ring', cls: 'Pro', k: .85, loop: 1, pts: [[14, 4.45], [14, -4], [7, -4], [7, -2], [-4, -2], [-4, 6], [-2, 6], [-2, 14], [9, 14], [9, 11], [14, 11], [14, 4.45]] },
  { name: 'Neon Bay GP', cls: 'Club', k: .8, loop: 1, pts: [[16, 22.5], [16, 17], [22, 17], [22, 24], [27, 24], [27, 28], [16, 28], [16, 22.5]] },
  { name: 'Galaxy Tour', cls: 'Pro', k: .86, loop: 1, pts: [[5, 5.567], [5, -10], [20, -10], [20, 8], [26, 8], [26, 16], [10, 16], [10, 20], [-10, 20], [-10, 5], [1, 5], [1, 7], [5, 7], [5, 5.567]] },
  { name: 'World Ring', cls: 'Endurance', k: .87, loop: 1, pts: [[-19, 5.5], [-19, -19], [29, -19], [29, 29], [-19, 29], [-19, 5.5]] },`],
  ],

  'main.js': [
    ["import { Race, EVENTS, at } from './race.js';", "import { Race, EVENTS, at } from './race.js'; import { yangi } from 'mahalla:yangi';"],
    ['city.add(props.signQ.build(), city.T.sign);', 'city.add(props.signQ.build(), city.T.sign); const yan = yangi(scene, city, props, lands, ground);'],
    ['clamp(round(player.x / P), -5, 5) * P + (h ? 2.3 : -2.3), clamp(player.z, -596, 596), h);', `clamp(round(player.x / P), -${AVE}, ${AVE}) * P + (h ? 2.3 : -2.3), clamp(player.z, -${E - 4}, ${E - 4}), h);`],
    ['player.place(clamp(player.x, -596, 596), clamp(round(player.z / P), -5, 5) * P', `player.place(clamp(player.x, -${E - 4}, ${E - 4}), clamp(round(player.z / P), -${AVE}, ${AVE}) * P`],
    ['city.cull(cam.position, Q[5]);', '{ const m = sky.mount.position, q = cam.position; m.x = q.x - clamp(q.x, -600, 600); m.z = q.z - clamp(q.z, -600, 600); } ground.far(cam.position); city.cull(cam.position, Q[5]); lands.far(cam.position); yan.far(cam.position, Q[5]); if (city.yopiq()) return;'],
    ["await say('READY', 1);", "await city.ready(cam.position.x, cam.position.z, Q[5]); await say('READY', 1);"],
    ["else if (c === 'KeyQ') { app.act.next(); hud.map.draw(); }", "else if (c === 'KeyZ') hud.map.zoom(); else if (c === 'KeyQ') { app.act.next(); hud.map.draw(); }"],
  ],

  'map.js': [
    ["hypot, wrapA, gridRel } from './util.js';", `hypot, wrapA, gridRel, floor, BLOCKS, LAKE_AT, JOYLAR, EDGE, isLake, tur } from './util.js';
// Xaritaning uch ko'rinishi: butun shahar, o'rtacha va yaqindan — [ko'rinadigan masofa, yozuvlar kattaligi, ko'rsatiladigan joy nomlari]
const KOR = [[2 * EDGE + 120, 3.4, 1], [2520, 1.7, 0], [1290, 1, 0]], ALL = KOR[0][0];`],
    ["['MINAMI BAY', '南湾', 60, 505]];", `['MINAMI BAY', '南湾', 60, 505],
  ['HOKUTO', '北斗', -900, -1010], ['SHIROYAMA', '白山', 60, -900], ['RAIMEI', '雷鳴', 900, -1010], ['KUROSAWA', '黒沢', -900, 60], ['AKATSUKI', '暁', 900, 60], ['YUNAGI', '夕凪', -900, 1010], ['UMIKAZE', '海風', 60, 900], ['ASAHI', '朝日', 900, 1010]];
// Chekka tumanlar: har biri 900 m, shimoli-g'arbdan boshlab qatorma-qator; o'rtadagi 3×3 — yuqoridagi tumanlar
const CHEKKA = [
  ['ARASHI', '嵐'], ['YUKIMORI', '雪森'], ['KAZAHANA', '風花'], ['TENGAI', '天涯'], ['SHIROKAWA', '白川'], ['INAZUMA', '稲妻'], ['KOGARASHI', '木枯'],
  ['MIYAMA', '深山'], ['FUBUKI', '吹雪'], ['HATSUYUKI', '初雪'], ['OBORO', '朧'], ['TAKAMINE', '高嶺'], ['HAYATE', '疾風'], ['AMANO', '天野'],
  ['TSUKIKAGE', '月影'], ['MURASAKI', '紫'], 0, 0, 0, ['KOHAKU', '琥珀'], ['HIBIKI', '響'],
  ['KASUMI', '霞'], ['YAYOI', '弥生'], 0, 0, 0, ['SUZAKU', '朱雀'], ['TENMA', '天馬'],
  ['SHIGURE', '時雨'], ['NAGISA', '渚'], 0, 0, 0, ['HINODE', '日出'], ['MIRAI', '未来'],
  ['KAGERO', '陽炎'], ['MOMIJI', '紅葉'], ['TASOGARE', '黄昏'], ['MINAMOTO', '源'], ['SAZANAMI', '漣'], ['MINATO', '港'], ['SHIOSAI', '潮騒'],
  ['YOZAKURA', '夜桜'], ['HOTARUBI', '蛍火'], ['UMIBE', '海辺'], ['TOMOSHIBI', '灯火'], ['ISOBE', '磯辺'], ['NAMIKAZE', '波風'], ['RYUGU', '竜宮'],
].map((d, i) => d && [d[0], d[1], (i % 7 - 3) * 900, (floor(i / 7) - 3) * 900 + 60]);
const chekka = (x, z) => { let i = clamp(round(x / 900) + 3, 0, 6), j = clamp(round(z / 900) + 3, 0, 6); if (i > 1 && i < 5 && j > 1 && j < 5) { if (abs(x) > abs(z)) i = x < 0 ? 1 : 5; else j = z < 0 ? 1 : 5; } return CHEKKA[j * 7 + i]; };`],
    ["x: -60, z: 420, to: [-117.7, 338, PI] },", `x: -60, z: 420, to: [-117.7, 338, PI] },
  ...[['Hotaru Lake', '蛍湖'], ['Kaede Lake', '楓湖'], ['Asahi Lake', '朝日湖'], ['Yunagi Lake', '夕凪湖']].map(([n, jp], i) => ({ n, jp, x: LAKE_AT[i].x, z: LAKE_AT[i].z, to: [LAKE_AT[i].x - 2.3, LAKE_AT[i].z + 100, 0] })),
  // Chekka tumanlardagi joylar: borilganda mashina shu joyga qarab turadi
  { n: 'Neon Bay', jp: '湾', x: 2100, z: 1980, to: [1557.7, 1980, 0] }, { n: 'Bay Port', jp: '港', x: 1380, z: 2160, to: [1317.7, 2220, 0] }, { n: 'Ginga River', jp: '銀河川', x: -900, z: 1980, to: [-842.3, 2130, 0] },
  ...['Yuki Lake', 'Oboro Lake', 'Raijin Lake', 'Yayoi Lake', 'Tenma Lake', 'Shigure Lake', 'Hotarubi Lake', 'Umibe Lake'].map((n, i) => ({ n, jp: '湖', x: JOYLAR.kol[i].x, z: JOYLAR.kol[i].z, to: [JOYLAR.kol[i].x - 2.3, JOYLAR.kol[i].z + 100, 0] })),
  ...['Kita Tower', 'Hayate Tower', 'Bay Tower', 'Harbor Wheel', 'Yayoi Wheel', 'Takamine Wheel', 'Suzaku Arena', 'Umibe Arena', 'Oboro Arena', 'Miyama Pagoda', 'Takamine Pagoda', 'Amano Pagoda', 'Kasumi Pagoda', 'Hinode Pagoda', 'Momiji Pagoda', 'Tomoshibi Pagoda', 'Mirai Pagoda']
    .map((n, i) => { const j = JOYLAR.katta[i], jp = { minora: '塔', charx: '観覧車', arena: '競技場', pagoda: '寺' }[j.t]; return { n, jp, x: j.x, z: j.z, to: [j.x - 62.3, j.z + 112, 0] }; }),`],
    ['export const district = (x, z) => (abs(x) < 122', `const outer = (x, z) => LAKE_AT.some(l => abs(x - l.x) < 122 && abs(z - l.z) < 122) ? MARKS.filter(m => m.n.endsWith('Lake')).filter(m => abs(x - m.x) < 122 && abs(z - m.z) < 122).map(m => [m.n.toUpperCase(), m.jp])[0]
  : x > -362 && x < -238 ? ['TSUKI RIVER', '月川'] : DIST[z < -612 ? (x < -612 ? 5 : x > 612 ? 7 : 6) : z > 612 ? (x < -612 ? 10 : x > 612 ? 12 : 11) : x < 0 ? 8 : 9];
const uzoq = (x, z) => { const k = JOYLAR.kol.find(l => abs(x - l.x) < 122 && abs(z - l.z) < 122); if (k) { const m = MARKS.find(m => m.x === k.x && m.z === k.z); return [m.n.toUpperCase(), m.jp]; }
  if (((x - 2220) / 720) ** 2 + ((z - 2100) / 660) ** 2 < 1) return ['NEON BAY', '湾']; if (x > -362 && x < -238) return ['TSUKI RIVER', '月川']; if (z > 1918 && z < 2042 && x < 1500) return ['GINGA RIVER', '銀河川']; return chekka(x, z); };
export const district = (x, z) => abs(x) > 1212 || abs(z) > 1212 ? uzoq(x, z) : abs(x) > 612 || abs(z) > 612 ? outer(x, z) : (abs(x) < 122`],
    // Kichik xarita: faqat atrofdagi qismi chiziladi (o.x, o.z — o'rtasi, o.R — qancha masofagacha)
    ["g.fillStyle = '#a9b8c8'; g.fillRect(-612, -612, 1224, 1224); const r = rng(5); for (let c = 0; c < 10; c++) for (let w = 0; w < 10; w++) { const x = (c - 4.5) * P, z = (w - 4.5) * P, river = c === 2,", `g.fillStyle = '#a9b8c8'; g.fillRect(-EDGE - 12, -EDGE - 12, 2 * EDGE + 24, 2 * EDGE + 24); const r = rng(5); for (const [c, w] of BLOCKS) { const x = (c - 4.5) * P, z = (w - 4.5) * P; if (abs(x - o.x) > o.R || abs(z - o.z) > o.R) continue; const t = tur(c, w), river = c === 2 || isLake(c, w),`],
    ["g.fillStyle = river ? '#14527a' : falls ? '#164a52' : '#1a2c40'; g.fillRect(x - 47, z - 47, 94, 94);", "g.fillStyle = river ? '#14527a' : falls ? '#164a52' : t === 'bog' || t === 'pagoda' ? '#1d5a3e' : t === 'port' ? '#4a3d2a' : t ? '#5a3a5e' : '#1a2c40'; g.fillRect(x - 47, z - 47, 94, 94); if (t) continue;"],
    ["g.fillStyle = '#2a3650'; g.fillRect(-612, -612, 1224, 1224);\n  for (let c = 0; c < 10; c++) for (let w = 0; w < 10; w++) { const x = (c - 4.5) * P, z = (w - 4.5) * P, river = c === 2,", "g.fillStyle = '#2a3650'; g.fillRect(-EDGE - 12, -EDGE - 12, 2 * EDGE + 24, 2 * EDGE + 24);\n  for (const [c, w] of BLOCKS) { const x = (c - 4.5) * P, z = (w - 4.5) * P; if (abs(x - o.x) > o.R || abs(z - o.z) > o.Rz) continue; r.s(c * 7919 + w * 131 + 77); const t = tur(c, w), river = c === 2 || isLake(c, w),"],
    ["if ((c === 5 && w === 2) || (c === 4 && w === 8)) {", `if (t === 'bog') { g.fillStyle = '#1f5a38'; g.fillRect(x - 46, z - 46, 92, 92); g.fillStyle = '#d8607a'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x + (r() - .5) * 74, z + (r() - .5) * 74, 4 + r() * 5, 0, TAU); g.fill(); } continue; }
    if (t === 'port') { for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) { g.fillStyle = ['#b5432c', '#1f6f8f', '#c98a2b', '#3a7a4a'][floor(r() * 4)]; g.fillRect(x - 42 + i * 18, z - 43 + j * 15, 13, 11); } continue; }
    if (t || (c === 5 && w === 2) || (c === 4 && w === 8)) {`],
    ['for (let i = -5; i <= 5; i++) { g.moveTo(i * P, -600); g.lineTo(i * P, 600); g.moveTo(-600, i * P); g.lineTo(600, i * P); }', 'if (o.yol) for (let i = -EDGE; i <= EDGE; i += P) { g.moveTo(i, -EDGE); g.lineTo(i, EDGE); g.moveTo(-EDGE, i); g.lineTo(EDGE, i); }'],
    ['g.moveTo(-612, -180); g.lineTo(612, -180);', 'g.moveTo(-EDGE, -180); g.lineTo(EDGE, -180);'],
    ["let base; const BS = 1.4;\nfunction baseMap() { if (base) return base; base = document.createElement('canvas'); base.width = base.height = 1240 * BS; const g = base.getContext('2d'); g.scale(BS, BS); g.translate(620, 620); paintCity(g, { mini: 1 }); return base; }",
      `let base; const BS = 1.4, BW = 1200; // mashina atrofidagi 1,2 km; chetiga yaqinlashganda qayta chiziladi
function baseMap(p) { if (base && abs(p.x - base.x) < 380 && abs(p.z - base.z) < 380) return base; base ||= { c: document.createElement('canvas') }; base.x = round(p.x / P) * P; base.z = round(p.z / P) * P; base.c.width = base.c.height = BW * BS; const g = base.c.getContext('2d'); g.scale(BS, BS); g.translate(BW / 2 - base.x, BW / 2 - base.z); paintCity(g, { mini: 1, x: base.x, z: base.z, R: BW / 2 + 60 }); return base; }`],
    ['g.drawImage(baseMap(), -620, -620, 1240, 1240);', '{ const b = baseMap(p); g.drawImage(b.c, b.x - BW / 2, b.z - BW / 2, BW, BW); }'],
    ['<main><canvas></canvas><div class="mk"></div>', '<main><canvas></canvas><div class="mk"></div><button data-a="zoom" class="zm"><k>Z</k><span id="mZ">ZOOM IN</span></button>'],
    ['`<button data-m="${i}"><i></i>', '`<button data-m="${i}" title="${m.n}"><i></i>'],
    ['({ next: () => { app.act.next(); this.draw(); },', '({ zoom: () => this.zoom(), next: () => { app.act.next(); this.draw(); },'],
    ["this.c.addEventListener('mousemove', e => { const q = this.pick(e);", `let grab = null, moved = false; this.c.style.touchAction = 'none'; this.c.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY }; moved = false; }); addEventListener('pointerup', () => { grab = null; }); addEventListener('pointercancel', () => { grab = null; });
    this.c.addEventListener('pointermove', e => { if (!grab || !this.lv) return; const dx = e.clientX - grab.x, dy = e.clientY - grab.y; if (!moved && hypot(dx, dy) < 6) return; moved = true; grab = { x: e.clientX, y: e.clientY }; this.ox -= dx / this.s; this.oz -= dy / this.s; this.draw(); });
    this.c.addEventListener('wheel', e => { e.preventDefault(); const lv = clamp(this.lv + (e.deltaY < 0 ? 1 : -1), 0, 2); if (lv === this.lv || performance.now() - (this.wt || 0) < 220) return; this.wt = performance.now(); const b = this.c.getBoundingClientRect(), dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height / 2, k = KOR[lv][0] / KOR[this.lv][0]; this.zoom(this.ox + dx / this.s * (1 - k), this.oz + dy / this.s * (1 - k), lv); }, { passive: false });
    this.c.addEventListener('mousemove', e => { if (moved && grab) return; const q = this.pick(e);`],
    ["this.c.addEventListener('click', e => { const q = this.pick(e);", "this.c.addEventListener('click', e => { if (moved) return; const q = this.pick(e);"],
    ['  pick(e) { const b = this.c.getBoundingClientRect(), x = (e.clientX - b.left - b.width / 2) / this.s, z = (e.clientY - b.top - b.height / 2) / this.s; if (abs(x) > 612 || abs(z) > 612) return null;',
      `  lv = 0; ox = 0; oz = 0;
  zoom(x = this.app.player.x, z = this.app.player.z, lv = (this.lv + 1) % 3) { this.lv = lv; this.ox = x; this.oz = z; this.h = null; this.draw(); }
  pick(e) { const b = this.c.getBoundingClientRect(), x = this.ox + (e.clientX - b.left - b.width / 2) / this.s, z = this.oz + (e.clientY - b.top - b.height / 2) / this.s; if (abs(x) > EDGE + 12 || abs(z) > EDGE + 12) return null; const no = (v, k) => v < -5 ? k + (-5 - v) : v + 6;`],
    ['if (min(abs(gx), abs(gz)) > 26) return null;', 'if (min(abs(gx), abs(gz)) > (this.lv ? 26 : 60)) return null;'],
    ["z: clamp(z, -585, 585), h: 0, name: d + ' · AVE ' + (round(x / P) + 6) }", "z: clamp(z, 15 - EDGE, EDGE - 15), h: 0, name: d + ' · AVE ' + no(round(x / P), 'W') }"],
    ["{ x: clamp(x, -585, 585), z: round(z / P) * P - 2.3, h: PI / 2, name: d + ' · ST ' + (round(z / P) + 6) }", "{ x: clamp(x, 15 - EDGE, EDGE - 15), z: round(z / P) * P - 2.3, h: PI / 2, name: d + ' · ST ' + no(round(z / P), 'N') }"],
    // Shahar rasmi bir marta chizilib, ko'rinish o'zgarmaguncha qayta ishlatiladi (2500 kvartal — har siljishda chizish og'ir)
    ['const s = this.s = min(b.width, b.height - 20) / 1290; g.setTransform(D * s, 0, 0, D * s, b.width * D / 2, b.height * D / 2); paintCity(g);',
      `const [span, F, chet] = KOR[this.lv], s = this.s = min(b.width, b.height - 20) / span, lim = (v, w) => { const m = max(0, ALL / 2 - w / s / 2); return clamp(v, -m, m); }, ox = this.ox = lim(this.ox, b.width), oz = this.oz = lim(this.oz, b.height); this.el.querySelector('#mZ').textContent = this.lv === 2 ? 'WHOLE CITY' : 'ZOOM IN';
    const joy = q => q.setTransform(D * s, 0, 0, D * s, (b.width / 2 - ox * s) * D, (b.height / 2 - oz * s) * D), key = [c.width, c.height, s, ox, oz].join(); if (this.key !== key) { this.key = key; const k = this.rasm ||= document.createElement('canvas'); k.width = c.width; k.height = c.height; const q = k.getContext('2d'); joy(q); paintCity(q, { x: ox, z: oz, R: b.width / s / 2 + 60, Rz: b.height / s / 2 + 60, yol: this.lv }); } g.drawImage(this.rasm, 0, 0); joy(g);`],
    ["route(g, S, 9, '#2ff5dc', true);\n    const dot", "route(g, S, 9 * F, '#2ff5dc', true);\n    const dot"],
    ["g.arc(p.x, p.z, 17, 0, TAU); g.fill(); g.fillStyle = '#04121a'; g.font = '900 22px Arial';", "g.arc(p.x, p.z, 17 * F, 0, TAU); g.fill(); g.fillStyle = '#04121a'; g.font = `900 ${22 * F}px Arial`;"],
    ["for (const [n, jp, x, z] of DIST) {", "for (const [n, jp, x, z] of chet ? [DIST[1], ...DIST.slice(5), ...CHEKKA.filter(Boolean)] : [...DIST, ...CHEKKA.filter(Boolean)]) {"],
    [`g.font = 'italic 900 30px "Arial Black",Arial'; g.fillText(n, x, z);`, 'g.font = `italic 900 ${30 * F}px "Arial Black",Arial`; g.fillText(n, x, z);'],
    [`g.font = '700 22px "Yu Gothic UI",sans-serif'; g.fillText(jp, x, z + 32); }`, 'g.font = `700 ${22 * F}px "Yu Gothic UI",sans-serif`; g.fillText(jp, x, z + 32 * F); }'],
    ['g.arc(this.h.x, this.h.z, 15, 0, TAU);', 'g.arc(this.h.x, this.h.z, 15 * F, 0, TAU);'],
    ["arrow(g, 24, '#ffffff');", "arrow(g, max(24 * F, 11 / s), '#ffffff');"],
    ['`0${q.ev + 1} / 0${E.length}`', "[q.ev + 1, E.length].map(v => String(v).padStart(2, '0')).join(' / ')"],
    ["e.style.left = b.width / 2 + m.x * s + 'px'; e.style.top = b.height / 2 + m.z * s + 'px'; });", "const X = b.width / 2 + (m.x - ox) * s, Y = b.height / 2 + (m.z - oz) * s; e.style.left = X + 'px'; e.style.top = Y + 'px'; e.style.display = X < 0 || Y < 0 || X > b.width || Y > b.height ? 'none' : ''; e.classList.toggle('oz', this.lv < 2); e.classList.toggle('nuqta', !this.lv); });"],
    ["this.el.querySelector('.sc i').style.width = 120 * s + 'px';", "{ const k = this.lv ? 120 : 600, e = this.el.querySelector('.sc'); e.querySelector('i').style.width = k * s + 'px'; e.lastChild.data = k + ' M'; } app.onmap?.();"],
  ],
};
