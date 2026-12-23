// Neon shaharni kattalashtirish: 10×10 kvartal → 20×20 (1,2 km → 2,4 km). Eski shahar o'rtada aynan o'z holicha
// qoladi (binolari, daraxtlari, uylarining raqami va manzili), yangi tumanlar uning atrofiga qo'shiladi.
// Bu yerda faqat 2-oyin kodining qaysi joyi nimaga almashishi yozilgan; uni py/build_shuto.mjs ishlatadi.
//
// Shahar 4 barobar katta, lekin xotira va tezlik eskisidek qolsin deb binolarning mayda qismlari (rom, tom, ustun —
// kit) faqat mashina atrofida turadi: ularni alohida oqimda static/shuto/kvartal.js yasab beradi.

const GLSL = '${LAKES.map(([c, r]) => ` || (bc.x == ${c}. && bc.y == ${r}.)`).join(\'\')}';

export const KATTA = {
  'util.js': [
    ['f.chance = p => f() < p;', 'f.chance = p => f() < p; f.s = v => v === undefined ? a : (a = v);'],
    ['export const roadX = i =>', `// Kvartallar C0..C1-1, eski shahar 0..9. Ko'llar yo'l kesishmasi atrofidagi to'rtta kvartal
export const C0 = -5, C1 = 15, OLD = 600, EDGE = 1200;
export const isOld = (c, r) => c >= 0 && c < 10 && r >= 0 && r < 10;
export const inCity = (c, r) => c >= C0 && c < C1 && r >= C0 && r < C1;
export const LAKE_AT = [[-3, -2], [13, -1], [13, 12], [-3, 12]].map(([i, j]) => ({ i, j, x: (i - 5) * 120, z: (j - 5) * 120 }));
export const LAKES = LAKE_AT.flatMap(({ i, j }) => [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]]);
export const isLake = (c, r) => LAKES.some(q => q[0] === c && q[1] === r);
export const NEW = []; for (let c = C0; c < C1; c++) for (let r = C0; r < C1; r++) if (!isOld(c, r)) NEW.push([c, r]);
export const BLOCKS = []; for (let c = 0; c < 10; c++) for (let r = 0; r < 10; r++) BLOCKS.push([c, r]); BLOCKS.push(...NEW);
export const roadX = i =>`],
  ],

  // Ko'p sonli narsalar endi 120 metrlik kataklarda: har kadrda faqat yaqin kataklar tekshiriladi
  'inst.js': [
    ['for (const i of this.it) { if (i.hide) continue;',
      'const R = Math.max(this.lods[0].far, this.lods[this.lods.length - 1].far) * k + 60; for (const q of this.grid()) if (Math.abs(q.x - c.x) <= R && Math.abs(q.z - c.z) <= R) for (const i of q.it) { if (i.hide) continue;'],
    ['static dist = 1;', `grid() { if (this.gn === this.it.length) return this.gr; const m = new Map(); for (const i of this.it) { const x = Math.round(i.x / 120), z = Math.round(i.z / 120), n = x + ',' + z; if (!m.has(n)) m.set(n, { x: x * 120, z: z * 120, it: [] }); m.get(n).it.push(i); } this.gn = this.it.length; return this.gr = [...m.values()]; }
  static dist = 1;`],
  ],

  'ground.js': [
    ["import { P, LOT, SW, roadX, roadZ, EXT } from './util.js';", "import { P, LOT, SW, C0, C1, LAKES, isLake, inCity } from './util.js';"],
    ['(bc.y == 4. || bc.y == 5.)))) discard;', `(bc.y == 4. || bc.y == 5.))${GLSL})) discard;`],
    ['new THREE.PlaneGeometry(3200, 3200, 1, 1)', 'new THREE.PlaneGeometry(5200, 5200, 1, 1)'],
    ['const isWater = (c, r) => c === 2 || (', 'const isWater = (c, r) => c === 2 || isLake(c, r) || ('],
    ['for (let c = -2; c < 12; c++) for (let r = -2; r < 12; r++) {', 'for (let c = C0 - 2; c < C1 + 2; c++) for (let r = C0 - 2; r < C1 + 2; r++) {'],
    ['wat = c >= 0 && c < 10 && r >= 0 && r < 10 && isWater(c, r);', 'wat = inCity(c, r) && isWater(c, r);'],
    ['const wg = new G(); for (let c = 0; c < 10; c++) for (let r = 0; r < 10; r++) if', 'const wg = new G(); for (let c = C0; c < C1; c++) for (let r = C0; r < C1; r++) if'],
  ],

  // Tog'lar eski shahar ichida qimirlamaydi, undan chiqqanda mashina bilan birga suriladi (main.js dagi render)
  'sky.js': [
    ['varying vec3 vW, vN; void main(){ vN = normal;', 'varying vec3 vW, vN; varying vec2 vP; void main(){ vP = position.xz; vN = normal;'],
    ['varying vec3 vW, vN; uniform vec3 uSunCol', 'varying vec3 vW, vN; varying vec2 vP; uniform vec3 uSunCol'],
    ['texture2D(uNoise, vW.xz * .0021)', 'texture2D(uNoise, vP * .0021)'],
  ],

  'city.js': [
    ["noise3, pow } from './util.js';", `noise3, pow, C0, C1, isOld, inCity, isLake, BLOCKS } from './util.js';
const ISHCHI = globalThis.document?.currentScript?.dataset.kvartal; // kvartal.js manzili (shuto.html)
const jim = names => { const o = { p: [] }; for (const n of names) o[n] = () => o; return o; }; // hech narsa chizmaydigan qalam`],
    ['export function buildCity(scene) {', 'export function buildCity(scene, ishchi = false) {'],
    ['const special = (c, r) => c === 2 || (', 'const special = (c, r) => c === 2 || isLake(c, r) || ('],
    [`for (let c = -2; c < 12; c++) for (let rr = -2; rr < 12; rr++) {
    const inside = c >= 0 && c < 10 && rr >= 0 && rr < 10; if (inside && special(c, rr)) continue;`,
    `const kvartal = (c, rr, F, g, q) => {
    const inside = inCity(c, rr);`],
    ['bz = (rr - 4.5) * P, F = new FG(), g = new G(), q = new QG();', 'bz = (rr - 4.5) * P;'],
    // Yangi qismda to'rtta osmono'par markaz: shimol, sharq, janub va g'arbda
    ['const cen = 1 - min(1, Math.hypot(c - 5.2, rr - 3.6) / 7), hk',
      'const cen = max(1 - min(1, Math.hypot(c - 5.2, rr - 3.6) / 7), ...(isOld(c, rr) ? [] : [[7, -3], [12.5, 5], [5.5, 12.5], [-3, 5]].map(([a, b]) => 1 - min(1, Math.hypot(c - a, rr - b) / 4.4)))), hk'],
    ['const near = c >= -1 && c <= 10 && rr >= -1 && rr <= 10;', 'const near = c >= C0 - 1 && c <= C1 && rr >= C0 - 1 && rr <= C1;'],
    ['const m1 = add(F.build(), T.fac), m2 = add(g.build(), T.kit), m3 = q.p.length ? add(q.build(), T.sign) : null; chunks.push({ x: bx, z: bz, m1, m2, m3, inside });\n  }',
      `};
  const yoqF = jim(['wall', 'box']), yoqQ = jim(['add']), yoqG = jim(Object.getOwnPropertyNames(G.prototype));
  const kit = (c, rr) => { const g = new G(); kvartal(c, rr, yoqF, g, yoqQ); return g; };
  if (ishchi) return { kit };
  { const all = [...BLOCKS]; for (let c = C0 - 2; c < C1 + 2; c++) for (let rr = C0 - 2; rr < C1 + 2; rr++) if (!inCity(c, rr)) all.push([c, rr]);
    for (const [c, rr] of all) { const inside = inCity(c, rr); if (inside && special(c, rr)) continue; const F = new FG(), q = new QG(); kvartal(c, rr, F, yoqG, q); chunks.push({ c, rr, x: (c - 4.5) * P, z: (rr - 4.5) * P, m1: add(F.build(), T.fac), m2: null, m3: q.p.length ? add(q.build(), T.sign) : null, inside }); } }
  // --- mayda qismlar mashina atrofida: oldindan alohida oqimda yasaladi, uzoqlashganda o'chiriladi ---
  let kx = 0, kz = 68, kk = 1, ish = null, band = 0, n = 0; const uzoq = h => max(abs(h.x - kx), abs(h.z - kz)) - 60;
  const qoy = (h, g) => { if (h.m2) g.dispose(); else h.m2 = add(g, T.kit); };
  const kerak = d => { let b = null; for (const h of chunks) if (!h.m2 && !h.yol) { const v = uzoq(h); if (v < d) { d = v; b = h; } } return b; };
  const sora = () => { while (ish && band < 2) { const h = kerak(300 * kk + 130); if (!h) return; h.yol = true; band++; ish.postMessage([h.c, h.rr]); } };
  try { if (ISHCHI) { ish = new Worker(ISHCHI); ish.onerror = () => { ish = null; for (const h of chunks) h.yol = false; };
    ish.onmessage = ({ data: d }) => { band--; const h = chunks.find(h => h.c === d.c && h.rr === d.rr), g = new THREE.BufferGeometry(), B = THREE.BufferAttribute; h.yol = false; g.setAttribute('position', new B(d.p, 3)); g.setAttribute('normal', new B(d.n, 4, true)); g.setAttribute('aC', new B(d.k, 4, true)); g.setAttribute('aP', new B(d.m, 4, true)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(...d.s), d.s[3]); qoy(h, g); sora(); }; sora(); } } catch { ish = null; }
  const ready = async (x, z, k) => { kx = x; kz = z; kk = k; for (const t = performance.now(); performance.now() - t < 9000;) { if (!chunks.some(h => !h.m2 && uzoq(h) < 300 * kk)) return; if (ish) sora(); else { const h = kerak(300 * kk); qoy(h, kit(h.c, h.rr).build()); } await new Promise(r => setTimeout(r, 6)); } };`],
    ['[5, -1, 0.5], [-1, 8, 6.5]];',
      `[5, -1, 0.5], [-1, 8, 6.5],
    [4, -1, -1.5], [7, -1, -2.5], [9, -1, -0.5], [0, -1, -1.5], [-1, -1, 6.5], [-1, -3, 4.5], [-1, -2, 8.5], [-1, 1, 12.5], [12, -1, 5.5], [-1, 6, 11.5], [-1, 4, 13.5], [13, -1, 7.5], [11, -1, 2.5], [6, -1, 11.5], [4, -1, 12.5], [8, -1, 13.5], [-1, 12, 6.5], [-1, 11, 4.5], [-1, 13, 9.5], [-2, -1, 5.5], [-3, -1, 7.5], [-1, 4, -1.5], [-1, 6, -2.5], [-1, 9, -0.5], [0, -1, 11.5]];`],
    ['const cull = (cam, k = 1) => { for (const c of chunks) {', `const cull = (cam, k = 1) => { kx = cam.x; kz = cam.z; kk = k; sora(); if (!ish && ++n % 3 === 0) { const h = kerak(300 * k + 60); if (h) qoy(h, kit(h.c, h.rr).build()); } for (const c of chunks) {
      const u = uzoq(c); if (!c.m2 && u < 40) qoy(c, kit(c.c, c.rr).build()); else if (c.m2 && u > 300 * k + 330) { grp.remove(c.m2); c.m2.geometry.dispose(); c.m2 = null; }`],
    ['c.m2.visible = d < 300 * k;', 'if (c.m2) c.m2.visible = d < 300 * k;'],
    ['c.m2.layers.mask = d < 60 ? 3 : 1;', 'if (c.m2) c.m2.layers.mask = d < 60 ? 3 : 1;'],
    ['return { cull, T, grp,', 'return { cull, ready, chunks, kit, T, grp,'],
  ],

  'props.js': [
    ["rng, P, LOT, SW, PI, TAU, sin, cos, abs, lerp, C, hypot, sqrt } from './util.js';", "rng, P, LOT, SW, PI, TAU, sin, cos, abs, lerp, C, hypot, sqrt, C0, C1, NEW } from './util.js';"],
    ['for (let c = 0; c < 10; c++) for (let w = 0; w < 10; w++) { const bx = (c - 4.5) * P,', 'const joy = (c, w) => { const bx = (c - 4.5) * P,'],
    ['for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) { const x = (i - 5) * P, z = (j - 5) * P; for (let k = 0; k < 4; k++)',
      `for (let c = 0; c < 10; c++) for (let w = 0; w < 10; w++) joy(c, w);
  { const s = r.s(); r.s(9001); for (const [c, w] of NEW) joy(c, w); r.s(s); } X.r = r; const mod = (a, b) => (a % b + b) % b;
  for (let i = C0; i <= C1; i++) for (let j = C0; j <= C1; j++) { const x = (i - 5) * P, z = (j - 5) * P; for (let k = 0; k < 4; k++)`],
    ['if ((i * 7 + j * 3) % 4 === 1) { const k = (i + j) % 4,', 'if (mod(i * 7 + j * 3, 4) === 1) { const k = mod(i + j, 4),'],
    ['A.road[(i + j) % 3]', 'A.road[mod(i + j, 3)]'],
  ],

  'landmarks.js': [
    ["max, exp, clamp } from './util.js';", "max, exp, clamp, NEW, LAKE_AT } from './util.js';"],
    ['const isl = (x, z, a, h, n) => { mesa(rock, x,', 'let tosh = rock, barg = leaf; const isl = (x, z, a, h, n) => { mesa(tosh, x,'],
    ['drape(rock, leaf, x, h * .7, z, r, 8,', 'drape(tosh, barg, x, h * .7, z, r, 8,'],
    // Daryoning davomi va to'rtta ko'l: orollari alohida bo'laklarda (uzoqdagisi chizilmaydi)
    ['add(rock.build(), kit); add(mech.build(), kit);', `X.yon = []; { const s = r.s(), q = props.r.s(); r.s(7007); props.r.s(7008);
    const orol = (x, z, f) => { tosh = new G(); barg = new G(); f(); const a = add(tosh.build(), kit), b = add(barg.build(), props.leafStatic); b.layers.mask = 3; X.yon.push({ x, z, a: [a, b] }); };
    for (const [c, j] of NEW) if (c === 2) { const z = (j - 4.5) * P; orol(-300, z, () => { isl(-300 + r.r(-22, 22), z - 20 + r.r(-8, 8), r.r(6, 10), r.r(2, 3.4), 3); isl(-300 + r.r(-22, 22), z + 22 + r.r(-8, 8), r.r(5, 8), r.r(1.6, 2.6), 2); }); }
    for (const { x, z } of LAKE_AT) orol(x, z, () => { for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { isl(x + a * (60 + r.r(-9, 9)), z + b * (60 + r.r(-9, 9)), r.r(11, 16), r.r(3.2, 5), 6); isl(x + a * r.r(28, 36), z + b * r.r(84, 92), r.r(5, 8), r.r(1.6, 2.6), 2); isl(x + a * r.r(86, 92), z + b * r.r(28, 40), r.r(4, 6.5), r.r(1.4, 2.2), 1); } });
    tosh = rock; barg = leaf; r.s(s); props.r.s(q); }
  X.far = c => { for (const g of X.yon) { const v = max(abs(g.x - c.x), abs(g.z - c.z)) < 560; for (const m of g.a) m.visible = v; } };
  add(rock.build(), kit); add(mech.build(), kit);`],
    ['g.box(1500, 1.5, 1.5, 0, y, z); g.box(1500, .3, 2.6, 0, y - .3, z);', 'g.box(2700, 1.5, 1.5, 0, y, z); g.box(2700, .3, 2.6, 0, y - .3, z);'],
    ["g.box(1500, .09, .06, 0, y + .5, z + .8); g.box(1500, .09, .06, 0, y + .5, z - .8); for (let i = -30; i <= 30; i++)", "g.box(2700, .09, .06, 0, y + .5, z + .8); g.box(2700, .09, .06, 0, y + .5, z - .8); for (let i = -56; i <= 56; i++)"],
    ['((t * 24 + 700) % 1700) - 850;', '((t * 24 + 1300) % 2900) - 1450;'],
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
      'if (abs(cx) > 1208.5) { nx = -sign(cx); nz = 0; d = abs(cx) - 1208.5; } if (abs(cz) > 1208.5) { nz = -sign(cz); nx = 0; d = abs(cz) - 1208.5; }'],
  ],

  'race.js': [
    ['[2, 6], [3, 6], [3, 9], [5, 9], [5, 5.567]] },', `[2, 6], [3, 6], [3, 9], [5, 9], [5, 5.567]] },
  { name: 'Shiroyama Climb', cls: 'Club', k: .78, pts: [[5, 1.45], [5, -2], [9, -2], [9, -4], [12, -4], [12, 1], [7, 1], [7, 3.5]] },
  { name: 'Four Lakes', cls: 'Endurance', k: .83, loop: 1, pts: [[5, 5.567], [5, -1], [13, -1], [13, 12], [-3, 12], [-3, -2], [1, -2], [1, 7], [5, 7], [5, 5.567]] },
  { name: 'Grand Ring', cls: 'Pro', k: .85, loop: 1, pts: [[14, 4.45], [14, -4], [7, -4], [7, -2], [-4, -2], [-4, 6], [-2, 6], [-2, 14], [9, 14], [9, 11], [14, 11], [14, 4.45]] },`],
  ],

  'main.js': [
    ['clamp(round(player.x / P), -5, 5) * P + (h ? 2.3 : -2.3), clamp(player.z, -596, 596), h);', 'clamp(round(player.x / P), -10, 10) * P + (h ? 2.3 : -2.3), clamp(player.z, -1196, 1196), h);'],
    ['player.place(clamp(player.x, -596, 596), clamp(round(player.z / P), -5, 5) * P', 'player.place(clamp(player.x, -1196, 1196), clamp(round(player.z / P), -10, 10) * P'],
    ['city.cull(cam.position, Q[5]);', '{ const m = sky.mount.position, q = cam.position; m.x = q.x - clamp(q.x, -600, 600); m.z = q.z - clamp(q.z, -600, 600); } city.cull(cam.position, Q[5]); lands.far(cam.position);'],
    ["await say('READY', 1);", "await city.ready(cam.position.x, cam.position.z, Q[5]); await say('READY', 1);"],
    ["else if (c === 'KeyQ') { app.act.next(); hud.map.draw(); }", "else if (c === 'KeyZ') hud.map.zoom(); else if (c === 'KeyQ') { app.act.next(); hud.map.draw(); }"],
  ],

  'map.js': [
    ["hypot, wrapA, gridRel } from './util.js';", `hypot, wrapA, gridRel, BLOCKS, LAKE_AT, isLake } from './util.js';
const ALL = 2520, NEAR = 1290; // to'liq xaritada ko'rinadigan masofa: butun shahar / yaqindan (eski xaritadek)`],
    ["['MINAMI BAY', '南湾', 60, 505]];", `['MINAMI BAY', '南湾', 60, 505],
  ['HOKUTO', '北斗', -900, -1010], ['SHIROYAMA', '白山', 60, -900], ['RAIMEI', '雷鳴', 900, -1010], ['KUROSAWA', '黒沢', -900, 60], ['AKATSUKI', '暁', 900, 60], ['YUNAGI', '夕凪', -900, 1010], ['UMIKAZE', '海風', 60, 900], ['ASAHI', '朝日', 900, 1010]];`],
    ["x: -60, z: 420, to: [-117.7, 338, PI] },", `x: -60, z: 420, to: [-117.7, 338, PI] },
  ...[['Hotaru Lake', '蛍湖'], ['Kaede Lake', '楓湖'], ['Asahi Lake', '朝日湖'], ['Yunagi Lake', '夕凪湖']].map(([n, jp], i) => ({ n, jp, x: LAKE_AT[i].x, z: LAKE_AT[i].z, to: [LAKE_AT[i].x - 2.3, LAKE_AT[i].z + 100, 0] })),`],
    ['export const district = (x, z) => (abs(x) < 122', `const outer = (x, z) => LAKE_AT.some(l => abs(x - l.x) < 122 && abs(z - l.z) < 122) ? MARKS.filter(m => m.n.endsWith('Lake')).filter(m => abs(x - m.x) < 122 && abs(z - m.z) < 122).map(m => [m.n.toUpperCase(), m.jp])[0]
  : x > -362 && x < -238 ? ['TSUKI RIVER', '月川'] : DIST[z < -612 ? (x < -612 ? 5 : x > 612 ? 7 : 6) : z > 612 ? (x < -612 ? 10 : x > 612 ? 12 : 11) : x < 0 ? 8 : 9];
export const district = (x, z) => abs(x) > 612 || abs(z) > 612 ? outer(x, z) : (abs(x) < 122`],
    ["g.fillStyle = '#a9b8c8'; g.fillRect(-612, -612, 1224, 1224); const r = rng(5); for (let c = 0; c < 10; c++) for (let w = 0; w < 10; w++) {", "g.fillStyle = '#a9b8c8'; g.fillRect(-1212, -1212, 2424, 2424); const r = rng(5); for (const [c, w] of BLOCKS) {"],
    ["river = c === 2, falls = (c === 4 || c === 5) && (w === 4 || w === 5); g.fillStyle = '#0a1826';", "river = c === 2 || isLake(c, w), falls = (c === 4 || c === 5) && (w === 4 || w === 5); g.fillStyle = '#0a1826';"],
    ["g.fillStyle = '#2a3650'; g.fillRect(-612, -612, 1224, 1224);\n  for (let c = 0; c < 10; c++) for (let w = 0; w < 10; w++) {", "g.fillStyle = '#2a3650'; g.fillRect(-1212, -1212, 2424, 2424);\n  for (const [c, w] of BLOCKS) {"],
    ["river = c === 2, falls = (c === 4 || c === 5) && (w === 4 || w === 5); g.fillStyle = river ?", "river = c === 2 || isLake(c, w), falls = (c === 4 || c === 5) && (w === 4 || w === 5); g.fillStyle = river ?"],
    ['for (let i = -5; i <= 5; i++) { g.moveTo(i * P, -600); g.lineTo(i * P, 600); g.moveTo(-600, i * P); g.lineTo(600, i * P); }', 'for (let i = -10; i <= 10; i++) { g.moveTo(i * P, -1200); g.lineTo(i * P, 1200); g.moveTo(-1200, i * P); g.lineTo(1200, i * P); }'],
    ['g.moveTo(-612, -180); g.lineTo(612, -180);', 'g.moveTo(-1212, -180); g.lineTo(1212, -180);'],
    ['let base; const BS = 1.4;', 'let base; const BS = 1.1;'],
    ['base.width = base.height = 1240 * BS;', 'base.width = base.height = 2440 * BS;'],
    ['g.scale(BS, BS); g.translate(620, 620);', 'g.scale(BS, BS); g.translate(1220, 1220);'],
    ['g.drawImage(baseMap(), -620, -620, 1240, 1240);', 'g.drawImage(baseMap(), -1220, -1220, 2440, 2440);'],
    ['<main><canvas></canvas><div class="mk"></div>', '<main><canvas></canvas><div class="mk"></div><button data-a="zoom" class="zm"><k>Z</k><span id="mZ">ZOOM IN</span></button>'],
    ['({ next: () => { app.act.next(); this.draw(); },', '({ zoom: () => this.zoom(), next: () => { app.act.next(); this.draw(); },'],
    ["this.c.addEventListener('mousemove', e => { const q = this.pick(e);", `let grab = null, moved = false; this.c.style.touchAction = 'none'; this.c.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY }; moved = false; }); addEventListener('pointerup', () => { grab = null; }); addEventListener('pointercancel', () => { grab = null; });
    this.c.addEventListener('pointermove', e => { if (!grab || !this.near) return; const dx = e.clientX - grab.x, dy = e.clientY - grab.y; if (!moved && hypot(dx, dy) < 6) return; moved = true; grab = { x: e.clientX, y: e.clientY }; this.ox -= dx / this.s; this.oz -= dy / this.s; this.draw(); });
    this.c.addEventListener('wheel', e => { e.preventDefault(); if (e.deltaY < 0 === this.near) return; const b = this.c.getBoundingClientRect(); this.zoom(this.ox + (e.clientX - b.left - b.width / 2) / this.s, this.oz + (e.clientY - b.top - b.height / 2) / this.s); }, { passive: false });
    this.c.addEventListener('mousemove', e => { if (moved && grab) return; const q = this.pick(e);`],
    ["this.c.addEventListener('click', e => { const q = this.pick(e);", "this.c.addEventListener('click', e => { if (moved) return; const q = this.pick(e);"],
    ['  pick(e) { const b = this.c.getBoundingClientRect(), x = (e.clientX - b.left - b.width / 2) / this.s, z = (e.clientY - b.top - b.height / 2) / this.s; if (abs(x) > 612 || abs(z) > 612) return null;',
      `  near = false; ox = 0; oz = 0;
  zoom(x = this.app.player.x, z = this.app.player.z) { this.near = !this.near; this.ox = x; this.oz = z; this.h = null; this.draw(); }
  pick(e) { const b = this.c.getBoundingClientRect(), x = this.ox + (e.clientX - b.left - b.width / 2) / this.s, z = this.oz + (e.clientY - b.top - b.height / 2) / this.s; if (abs(x) > 1212 || abs(z) > 1212) return null; const no = (v, k) => v < -5 ? k + (-5 - v) : v + 6;`],
    ["z: clamp(z, -585, 585), h: 0, name: d + ' · AVE ' + (round(x / P) + 6) }", "z: clamp(z, -1185, 1185), h: 0, name: d + ' · AVE ' + no(round(x / P), 'W') }"],
    ["{ x: clamp(x, -585, 585), z: round(z / P) * P - 2.3, h: PI / 2, name: d + ' · ST ' + (round(z / P) + 6) }", "{ x: clamp(x, -1185, 1185), z: round(z / P) * P - 2.3, h: PI / 2, name: d + ' · ST ' + no(round(z / P), 'N') }"],
    ['const s = this.s = min(b.width, b.height - 20) / 1290; g.setTransform(D * s, 0, 0, D * s, b.width * D / 2, b.height * D / 2);',
      `const span = this.near ? NEAR : ALL, F = this.near ? 1 : 1.7, s = this.s = min(b.width, b.height - 20) / span, lim = (v, w) => { const m = max(0, ALL / 2 - w / s / 2); return this.near ? clamp(v, -m, m) : 0; }, ox = this.ox = lim(this.ox, b.width), oz = this.oz = lim(this.oz, b.height); this.el.querySelector('#mZ').textContent = this.near ? 'WHOLE CITY' : 'ZOOM IN'; g.setTransform(D * s, 0, 0, D * s, (b.width / 2 - ox * s) * D, (b.height / 2 - oz * s) * D);`],
    ["route(g, S, 9, '#2ff5dc', true);\n    const dot", "route(g, S, 9 * F, '#2ff5dc', true);\n    const dot"],
    ["g.arc(p.x, p.z, 17, 0, TAU); g.fill(); g.fillStyle = '#04121a'; g.font = '900 22px Arial';", "g.arc(p.x, p.z, 17 * F, 0, TAU); g.fill(); g.fillStyle = '#04121a'; g.font = `900 ${22 * F}px Arial`;"],
    [`g.font = 'italic 900 30px "Arial Black",Arial'; g.fillText(n, x, z);`, 'g.font = `italic 900 ${30 * F}px "Arial Black",Arial`; g.fillText(n, x, z);'],
    [`g.font = '700 22px "Yu Gothic UI",sans-serif'; g.fillText(jp, x, z + 32); }`, 'g.font = `700 ${22 * F}px "Yu Gothic UI",sans-serif`; g.fillText(jp, x, z + 32 * F); }'],
    ['g.arc(this.h.x, this.h.z, 15, 0, TAU);', 'g.arc(this.h.x, this.h.z, 15 * F, 0, TAU);'],
    ["arrow(g, 24, '#ffffff');", "arrow(g, 24 * F, '#ffffff');"],
    ["e.style.left = b.width / 2 + m.x * s + 'px'; e.style.top = b.height / 2 + m.z * s + 'px'; });", "const X = b.width / 2 + (m.x - ox) * s, Y = b.height / 2 + (m.z - oz) * s; e.style.left = X + 'px'; e.style.top = Y + 'px'; e.style.display = X < 0 || Y < 0 || X > b.width || Y > b.height ? 'none' : ''; e.classList.toggle('oz', !this.near); });"],
    ["this.el.querySelector('.sc i').style.width = 120 * s + 'px';", "this.el.querySelector('.sc i').style.width = 120 * s + 'px'; app.onmap?.();"],
  ],
};
