// Mahalla — yangi olamlar: muzlik va pingvinlar, jungli va maymunlar, dinozavrlar vodiysi,
// piramida va mumiya (labirint), Zumrad sayyorasi. game_uy.js orqali ulanadi (bir xil ctx).
// Jonzotlar yo'li serverdagi formula bilan bir xil: pos = c + (cos(p + s·t)·rx, sin(p + s·t)·ry)

let C = null;
let O = null;                   // world.olam
let built = false;
let st = null;                  // /api/game/olam javobi
let offset = 0;                 // server vaqti - klient vaqti (sek)
let stAt = 0;
const movers = [];              // {m, list, kind, g}
const mummies = [];             // {m, g}
let digViews = [];
let crystalViews = [];
let slide = { vx: 0, vy: 0, px: null, py: null };
let swing = null;               // liana: {a, b, t0}
let caughtAt = 0;

const now = () => Date.now() / 1000 + offset;
const near = (pt, r) => pt && C.me && Math.hypot(pt.x - C.me.x, pt.y - C.me.y) < r;
const inR = (r, pad = 0) => C.me && C.me.x >= r.x - pad && C.me.x <= r.x + r.w + pad && C.me.y >= r.y - pad && C.me.y <= r.y + r.h + pad;
const fmt = (n) => C.formatNumber(n);

function moverPos(m, t) {
  const a = m.p + m.s * t;
  return { x: m.c.x + Math.cos(a) * m.rx, y: m.c.y + Math.sin(a) * m.ry, a };
}
function mummyPos(m, t) {
  const n = m.path.length - 1;
  const k = (t * m.s) % (2 * n);
  const f = k <= n ? k : 2 * n - k;
  const i = Math.min(n - 1, Math.floor(f));
  const a = m.path[i];
  const b = m.path[i + 1];
  const q = f - i;
  return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, dir: Math.atan2(b.x - a.x, b.y - a.y) * (k <= n ? 1 : -1) };
}

// ---- Ilgaklar ----
export function olamAreas() {
  return O ? [O.glacier, O.jungle, O.dino, O.maze, O.planet] : [];
}
export function olamSolids() {
  if (!O) return [];
  const P = O.pyramid;
  return [...O.maze_walls.map((w) => ({ ...w, top: 90 })), { ...P, top: 220 }, { ...O.river, top: 30 }];
}

// ---- Modellar ----
function penguin() {
  const { THREE, mat, mesh } = C;
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(9, 12, 10), mat('#111827'), 0, 12, 0);
  body.scale.set(1, 1.4, 0.9);
  const belly = mesh(new THREE.SphereGeometry(7, 12, 10), mat('#f8fafc'), 0, 11, 3.5);
  belly.scale.set(1, 1.35, 0.6);
  g.add(body, belly, mesh(new THREE.SphereGeometry(6, 10, 8), mat('#111827'), 0, 27, 0),
    mesh(new THREE.ConeGeometry(2, 5, 6), mat('#f59e0b'), 0, 27, 7).rotateX(Math.PI / 2),
    C.box(5, 1.5, 7, mat('#f59e0b'), -3.5, 0.8, 2), C.box(5, 1.5, 7, mat('#f59e0b'), 3.5, 0.8, 2));
  return g;
}
function monkey() {
  const { THREE, mat, mesh, cyl } = C;
  const g = new THREE.Group();
  const fur = mat('#78350f');
  g.add(mesh(new THREE.SphereGeometry(8, 10, 8), fur, 0, 14, 0), mesh(new THREE.SphereGeometry(6, 10, 8), fur, 0, 26, 0),
    mesh(new THREE.SphereGeometry(4, 10, 8), mat('#fcd34d'), 0, 25, 4), mesh(new THREE.SphereGeometry(2.5, 8, 6), fur, -6, 28, 0),
    mesh(new THREE.SphereGeometry(2.5, 8, 6), fur, 6, 28, 0), cyl(1.2, 1.2, 14, fur, -6, 6, 0, 6), cyl(1.2, 1.2, 14, fur, 6, 6, 0, 6));
  const tail = cyl(0.8, 0.8, 18, fur, 0, 14, -9, 6);
  tail.rotation.x = 0.9;
  g.add(tail);
  return g;
}
function dino(kind) {
  const { THREE, mat, mesh, cyl, box } = C;
  const g = new THREE.Group();
  const c = mat({ rex: '#15803d', long: '#65a30d', tri: '#b45309' }[kind]);
  if (kind === 'long') {
    const b = mesh(new THREE.SphereGeometry(30, 14, 10), c, 0, 45, 0);
    b.scale.set(0.8, 0.8, 1.6);
    const neck = cyl(6, 10, 80, c, 0, 85, 45, 8);
    neck.rotation.x = 0.6;
    const tail = cyl(2, 9, 90, c, 0, 35, -80, 8);
    tail.rotation.x = -1.3;
    g.add(b, neck, tail, mesh(new THREE.SphereGeometry(9, 10, 8), c, 0, 118, 70));
    [[-15, 30], [15, 30], [-15, -30], [15, -30]].forEach(([x, z]) => g.add(cyl(6, 7, 30, c, x, 15, z, 8)));
  } else if (kind === 'tri') {
    const b = mesh(new THREE.SphereGeometry(24, 14, 10), c, 0, 28, 0);
    b.scale.set(0.9, 0.75, 1.4);
    const frill = cyl(22, 22, 4, mat('#ea580c'), 0, 38, 32, 16);
    frill.rotation.x = 1.2;
    g.add(b, frill, mesh(new THREE.SphereGeometry(11, 10, 8), c, 0, 28, 38));
    [-7, 7].forEach((x) => g.add(mesh(new THREE.ConeGeometry(2, 14, 6), mat('#fef3c7'), x, 38, 46).rotateX(1.1)));
    [[-12, 18], [12, 18], [-12, -18], [12, -18]].forEach(([x, z]) => g.add(cyl(5, 6, 16, c, x, 8, z, 8)));
  } else {
    const b = mesh(new THREE.SphereGeometry(20, 14, 10), c, 0, 45, 0);
    b.scale.set(0.8, 1, 1.4);
    const tail = cyl(2, 10, 60, c, 0, 40, -45, 8);
    tail.rotation.x = -1.2;
    g.add(b, tail, box(22, 20, 34, c, 0, 70, 22), box(20, 4, 26, mat('#fef2f2'), 0, 60, 26));
    [-11, 11].forEach((x) => g.add(cyl(6, 5, 34, c, x, 17, -2, 8)));
    [-8, 8].forEach((x) => g.add(box(2, 8, 2, c, x, 52, 14)));
  }
  return g;
}
function alien() {
  const { THREE, mat, mesh, cyl } = C;
  const g = new THREE.Group();
  const skin = mat('#4ade80', { emissive: '#14532d', emissiveIntensity: 0.4 });
  const head = mesh(new THREE.SphereGeometry(10, 12, 10), skin, 0, 34, 0);
  head.scale.set(1, 1.2, 1);
  g.add(cyl(5, 7, 22, skin, 0, 12, 0, 10), head);
  [-4, 4].forEach((x) => {
    g.add(mesh(new THREE.SphereGeometry(3, 8, 6), mat('#0f172a'), x, 36, 8));
    g.add(cyl(0.6, 0.6, 12, skin, x * 1.3, 48, 0, 4), mesh(new THREE.SphereGeometry(2, 6, 4), mat('#f472b6', { emissive: '#f472b6', emissiveIntensity: 0.8 }), x * 1.6, 54, 0));
  });
  return g;
}
function mummy() {
  const { THREE, mat, mesh, cyl } = C;
  const g = new THREE.Group();
  const cloth = mat('#e7e5e4');
  g.add(cyl(8, 9, 34, cloth, 0, 17, 0, 10), mesh(new THREE.SphereGeometry(8, 10, 8), cloth, 0, 40, 0));
  [-4, 3.5].forEach((x) => g.add(mesh(new THREE.SphereGeometry(1.6, 6, 4), mat('#ef4444', { emissive: '#ef4444', emissiveIntensity: 1 }), x, 42, 7)));
  [-9, 9].forEach((x) => { const arm = cyl(2.5, 2.5, 20, cloth, x, 28, 9, 6); arm.rotation.x = Math.PI / 2; g.add(arm); });
  return g;
}
function palm(x, z, h = 110) {
  const { THREE, mat, cyl, box } = C;
  const g = new THREE.Group();
  g.add(cyl(4, 7, h, mat('#92400e'), x, h / 2, z, 6));
  for (let k = 0; k < 6; k += 1) {
    const lf = box(70, 3, 16, mat('#15803d'), x + Math.cos(k * 1.05) * 30, h, z + Math.sin(k * 1.05) * 30);
    lf.rotation.y = -k * 1.05;
    lf.rotation.z = 0.35;
    g.add(lf);
  }
  return g;
}

// ---- Qurish ----
function build() {
  const { THREE, mat, box, cyl, mesh, flat, placeSign, scene } = C;
  const g = new THREE.Group();
  const ground = (r, color, y = 0.2) => g.add(flat(r.w, r.h, mat(color, { roughness: 1 }), r.x + r.w / 2, r.y + r.h / 2, y));
  const skirt = (r, color) => g.add(flat(r.w + 1400, r.h + 1400, mat(color, { roughness: 1 }), r.x + r.w / 2, r.y + r.h / 2, 0.12));
  const sign = (text, w, color, x, z, y = 90) => g.add(placeSign(text, w, 30, color, x, y, z));

  // 🧊 Muzlik
  const G = O.glacier;
  skirt(G, '#bae6fd');
  ground(G, '#f1f5f9');
  g.add(flat(O.ice.w, O.ice.h, mat('#7dd3fc', { roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.9 }), O.ice.x + O.ice.w / 2, O.ice.y + O.ice.h / 2, 0.5));
  sign("⛸️ MUZ MAYDONI — sirpaning!", 260, '#0369a1', O.ice.x + O.ice.w / 2, O.ice.y - 20, 50);
  for (let i = 0; i < 9; i += 1) {
    const x = G.x + 120 + ((i * 397) % (G.w - 240));
    const z = G.y + (i % 2 ? 80 : G.h - 80);
    g.add(mesh(new THREE.ConeGeometry(70 + (i % 3) * 30, 160 + (i % 4) * 50, 6), mat('#e0f2fe', { roughness: 0.4 }), x, 80, z));
  }
  const igloo = mesh(new THREE.SphereGeometry(55, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f8fafc'), G.x + 250, 0, G.y + 1150);
  g.add(igloo, box(30, 30, 40, mat('#e2e8f0'), G.x + 250, 15, G.y + 1210));
  g.add(box(40, 26, 30, mat('#2563eb'), O.fish_box.x, 13, O.fish_box.y));
  sign('🐟 BALIQ QUTISI', 150, '#1d4ed8', O.fish_box.x, O.fish_box.y - 25, 50);
  sign('🧊 MUZLIK VA PINGVINLAR', 320, '#0369a1', G.x + G.w / 2, G.y + G.h - 60, 130);

  // 🌴 Jungli
  const J = O.jungle;
  skirt(J, '#14532d');
  ground(J, '#166534');
  g.add(flat(O.river.w, O.river.h, mat('#0ea5e9', { roughness: 0.15, metalness: 0.2 }), O.river.x + O.river.w / 2, O.river.y + O.river.h / 2, 0.6));
  for (let i = 0; i < 26; i += 1) {
    const x = J.x + 80 + ((i * 263) % (J.w - 160));
    const z = J.y + 80 + ((i * 419) % (J.h - 160));
    if (z > O.river.y - 60 && z < O.river.y + O.river.h + 60) continue;
    if (O.lianas.some((l) => Math.abs(l.a.x - x) < 90)) continue;
    g.add(palm(x, z, 90 + (i % 4) * 25));
  }
  O.lianas.forEach((l) => {
    [l.a, l.b].forEach((p) => g.add(cyl(8, 10, 170, mat('#78350f'), p.x - 50, 85, p.y, 8)));
    g.add(box(110, 6, 6, mat('#78350f'), l.a.x - 50, 170, (l.a.y + l.b.y) / 2));
    const vine = cyl(1.2, 1.2, 150, mat('#22c55e'), l.a.x, 95, (l.a.y + l.b.y) / 2, 6);
    g.add(vine);
    sign('🌿 LIANA', 90, '#15803d', l.a.x, l.a.y + 30, 40);
    sign('🌿 LIANA', 90, '#15803d', l.b.x, l.b.y - 30, 40);
  });
  O.bananas.forEach((b) => {
    g.add(palm(b.x, b.y, 100));
    for (let k = 0; k < 4; k += 1) g.add(box(4, 12, 4, mat('#facc15'), b.x + Math.cos(k * 1.6) * 10, 92, b.y + Math.sin(k * 1.6) * 10));
  });
  sign('🌴 JUNGLI VA MAYMUNLAR', 320, '#15803d', J.x + J.w / 2, J.y + J.h - 60, 130);

  // 🦖 Dinozavrlar vodiysi
  const D = O.dino;
  skirt(D, '#3f6212');
  ground(D, '#84cc16');
  [[D.x + 150, D.y + 150], [D.x + D.w - 200, D.y + 200], [D.x + 300, D.y + D.h - 300]].forEach(([x, z], i) => {
    const vol = mesh(new THREE.ConeGeometry(150 + i * 30, 240 + i * 40, 10), mat('#57534e', { roughness: 1 }), x, 120 + i * 20, z);
    g.add(vol, mesh(new THREE.ConeGeometry(30, 20, 10), mat('#f97316', { emissive: '#f97316', emissiveIntensity: 0.8 }), x, 240 + i * 40 + 4, z));
  });
  for (let i = 0; i < 12; i += 1) {
    const x = D.x + 200 + ((i * 331) % (D.w - 400));
    const z = D.y + 200 + ((i * 577) % (D.h - 400));
    g.add(cyl(30, 4, 60, mat('#166534'), x, 30, z, 8), cyl(3, 4, 30, mat('#78350f'), x, 10, z, 6));
  }
  const M = O.museum;
  g.add(mesh(new THREE.ConeGeometry(70, 70, 4), mat('#fbbf24'), M.x, 35, M.y - 60));
  sign('🦴 MUZEY: SKELET YIG\'ISH', 230, '#92400e', M.x, M.y - 10, 80);
  sign('🦖 DINOZAVRLAR VODIYSI', 320, '#3f6212', D.x + D.w / 2, D.y + D.h - 60, 130);

  // 🔺 Piramida (cho'lda) va ichidagi labirint
  const P = O.pyramid;
  const pyr = mesh(new THREE.ConeGeometry(P.w * 0.72, 220, 4), mat('#d6a85a', { roughness: 0.9 }), P.x + P.w / 2, 110, P.y + P.h / 2);
  pyr.rotation.y = Math.PI / 4;
  g.add(pyr, box(44, 56, 20, mat('#1c1917'), O.pyramid_door.x, 28, P.y + P.h + 2));
  sign('🔺 PIRAMIDA — ichiga kirish', 260, '#92400e', O.pyramid_door.x, P.y + P.h + 30, 80);
  const Z = O.maze;
  skirt(Z, '#1c1917');
  ground(Z, '#a16207');
  const wallMat = mat('#ca8a04', { roughness: 0.9 });
  O.maze_walls.forEach((w) => g.add(box(w.w, 80, w.h, wallMat, w.x + w.w / 2, 40, w.y + w.h / 2)));
  const ch = O.maze_chest;
  g.add(box(36, 24, 26, mat('#b45309'), ch.x, 12, ch.y), box(38, 6, 28, mat('#facc15', { emissive: '#facc15', emissiveIntensity: 0.5 }), ch.x, 26, ch.y));
  for (let i = 0; i < 10; i += 1) {
    const w = O.maze_walls[(i * 7) % O.maze_walls.length];
    g.add(mesh(new THREE.SphereGeometry(3, 6, 4), mat('#f97316', { emissive: '#f97316', emissiveIntensity: 1.2 }), w.x + w.w / 2, 70, w.y + w.h / 2));
  }

  // 🪐 Zumrad sayyorasi
  const S = O.planet;
  skirt(S, '#020617');
  ground(S, '#4c1d95');
  for (let i = 0; i < 16; i += 1) {
    const x = S.x + 120 + ((i * 353) % (S.w - 240));
    const z = S.y + 120 + ((i * 487) % (S.h - 240));
    const r = 40 + (i % 4) * 20;
    const crater = mesh(new THREE.CylinderGeometry(r, r * 1.2, 6, 16), mat('#3b0764'), x, 2, z);
    g.add(crater);
  }
  g.add(mesh(new THREE.SphereGeometry(300, 24, 16), mat('#f97316', { emissive: '#7c2d12', emissiveIntensity: 0.4 }), S.x - 300, 700, S.y - 400));
  const ringP = mesh(new THREE.TorusGeometry(420, 18, 6, 50), mat('#fde68a'), S.x - 300, 700, S.y - 400);
  ringP.rotation.x = 1.2;
  g.add(ringP);
  g.add(cyl(2, 2, 70, mat('#e5e7eb'), S.x + S.w / 2, 35, S.y + S.h / 2), box(30, 18, 1, mat('#22c55e'), S.x + S.w / 2 + 15, 62, S.y + S.h / 2));
  sign('🚩 BAYROQ JOYI', 140, '#4c1d95', S.x + S.w / 2, S.y + S.h / 2 + 30, 30);
  sign('🪐 ZUMRAD SAYYORASI', 320, '#6d28d9', S.x + S.w / 2, S.y + S.h - 60, 130);

  // Portallar: hayvonot bog'i, kosmik stansiya
  const ZG = O.zoo_gate;
  const arch = new THREE.Group();
  arch.add(cyl(6, 6, 90, mat('#0f766e'), ZG.x - 45, 45, ZG.y), cyl(6, 6, 90, mat('#0f766e'), ZG.x + 45, 45, ZG.y),
    C.mesh(new THREE.TorusGeometry(45, 6, 8, 24, Math.PI), mat('#14b8a6', { emissive: '#14b8a6', emissiveIntensity: 0.6 }), ZG.x, 90, ZG.y));
  g.add(arch, placeSign('🧭 SAYOHAT PORTALI: muzlik · jungli · dinozavrlar', 360, 26, '#0f766e', ZG.x, 125, ZG.y));
  const SG = O.station_gate;
  g.add(cyl(30, 30, 6, mat('#475569'), SG.x, 3, SG.y, 16), mesh(new THREE.ConeGeometry(14, 30, 10), mat('#ef4444'), SG.x, 80, SG.y),
    cyl(14, 14, 60, mat('#f8fafc'), SG.x, 36, SG.y, 12));
  g.add(placeSign('🪐 ZUMRAD SAYYORASIGA RAKETA', 300, 26, '#6d28d9', SG.x, 120, SG.y));
  scene.add(g);

  // Jonzotlar
  const add = (list, kind, make) => list.forEach((m) => { const v = make(m); scene.add(v); movers.push({ m, kind, g: v }); });
  add(O.penguins, 'penguin', penguin);
  add(O.monkeys, 'monkey', monkey);
  add(O.dinos, 'dino', (m) => dino(m.kind));
  add(O.aliens, 'alien', alien);
  O.mummies.forEach((m) => { const v = mummy(); scene.add(v); mummies.push({ m, g: v }); });
  built = true;
  C.buildSolids();
}

function setState(d) {
  st = d;
  offset = d.now - Date.now() / 1000;
  stAt = performance.now();
  const { THREE, mat, mesh, scene, cyl } = C;
  digViews.forEach((v) => scene.remove(v.g));
  crystalViews.forEach((v) => scene.remove(v.g));
  digViews = d.digs.map((s) => {
    const g = new THREE.Group();
    g.add(cyl(14, 18, 4, mat('#92400e'), s.x, 2, s.y, 10), mesh(new THREE.ConeGeometry(4, 10, 6), mat('#f8fafc'), s.x + 6, 6, s.y));
    scene.add(g);
    return { s, g };
  });
  crystalViews = d.crystals.map((s) => {
    const g = mesh(new THREE.OctahedronGeometry(12), mat('#10b981', { emissive: '#10b981', emissiveIntensity: 0.9 }), s.x, 22, s.y, false);
    scene.add(g);
    return { s, g };
  });
}

function load() {
  C.api('/api/game/olam').then(setState).catch(() => {});
}

function act(body) {
  return C.api('/api/game/olam/act', { method: 'POST', body }).then((d) => {
    if (d.economy) { C.bump(); C.setEconomy(d.economy); }
    if (d.pay) C.sound.cash(); else C.sound.ding?.();
    C.toast(d.text, 'success');
    setState(d.state);
  }).catch(C.said);
}

async function go(place, back) {
  try {
    const d = await C.api(`/api/game/olam/go/${place}`, { method: 'POST', body: { back } });
    if (d.economy) { C.bump(); C.setEconomy(d.economy); }
    if (C.me.car) C.setCar(null);
    C.me.x = d.x;
    C.me.y = d.y;
    slide = { vx: 0, vy: 0, px: null, py: null };
    document.body.classList.add('is-fade');
    setTimeout(() => document.body.classList.remove('is-fade'), 900);
    C.sound.whoosh?.(true);
    C.closeSheet();
    if (!back) {
      C.toast({
        glacier: "🧊 Muzlikdasiz! Baliq qutisidan baliq olib pingvinlarga bering. ⛸️ Muz maydonida sirpaning!",
        jungle: "🌴 Junglidasiz! Banan uzib maymunlarga bering. Daryodan liana bilan o'ting 🌿",
        dino: "🦖 Dinozavrlar vodiysi! 🦴 Qazish joylarini topib suyak qazing, keyin muzeyda skelet yig'ing",
        pyramid: "🔺 Piramida ichidasiz! Labirintdan o'tib xazinani toping. Mumiyalarga tegmang! 🧟",
        planet: "🪐 Zumrad sayyorasi! 💚 Kristallarni yig'ing, o'zga sayyoraliklar bilan gaplashing, 🚩 bayroq o'rnating",
      }[place], 'success');
      load();
    }
  } catch (err) { C.said(err); }
}

// ---- F tugmasi ----
export function olamSpot(car) {
  if (!O || !C.me) return null;
  const T = (text, fn, d = 0) => ({ kind: 'fun', d, text, act: fn });
  if (!car && near(O.zoo_gate, 140)) return T('🧭 Sayohat portali — muzlik, jungli, dinozavrlar', () => C.openTw('olamgo'));
  if (!car && near(O.pyramid_door, 110)) return T('🔺 Piramida ichiga kirish (bepul)', () => go('pyramid', false));
  if (!car && near(O.station_gate, 150)) return T(`🪐 Zumrad sayyorasiga uchish (${fmt(O.places.planet.price)} so'm)`, () => go('planet', false));
  for (const [k, p] of Object.entries(O.places)) {
    if (inR(O[k === 'pyramid' ? 'maze' : k]) && near(p.arrive, 120)) return T(k === 'pyramid' ? '🚪 Piramidadan chiqish' : k === 'planet' ? '🚀 Kosmik stansiyaga qaytish' : '🌍 Shaharga qaytish', () => go(k, true));
  }
  if (car || !st) return null;
  const t = now();
  const d = st.day;
  const L = st.limits;
  if (inR(O.glacier)) {
    if (near(O.fish_box, 120)) return T(`🐟 Baliq olish (bugun ${d.fish + d.fed}/${L.feed})`, () => act({ act: 'fish' }));
    const pg = O.penguins.find((m) => near(moverPos(m, t), 110));
    if (pg) return T(d.fish ? `🐧 Pingvinga baliq berish (qo'lda ${d.fish})` : '🐧 Pingvin — baliq qutisidan baliq oling', () => act({ act: 'penguin', i: pg.i }));
  }
  if (inR(O.jungle)) {
    for (const l of O.lianas) {
      if (near(l.a, 90)) return T("🌿 Liana bilan daryodan o'tish", () => startSwing(l.a, l.b));
      if (near(l.b, 90)) return T("🌿 Liana bilan daryodan o'tish", () => startSwing(l.b, l.a));
    }
    const bi = O.bananas.findIndex((b) => near(b, 120));
    if (bi >= 0) return T(`🍌 Banan uzish (bugun ${d.banana + d.monkey}/${L.feed})`, () => act({ act: 'banana', i: bi }));
    const mk = O.monkeys.find((m) => near(moverPos(m, t), 110));
    if (mk) return T(d.banana ? `🐒 Maymunga banan berish (qo'lda ${d.banana})` : '🐒 Maymun — avval banan uzing', () => act({ act: 'monkey', i: mk.i }));
  }
  if (inR(O.dino)) {
    const dg = digViews.find((v) => near(v.s, 80));
    if (dg) return T('⛏️ Qazish — qazilma topish', () => act({ act: 'dig', i: dg.s.i }));
    if (near(O.museum, 150)) return T(d.skeleton ? "🦖 Bugungi skelet yig'ilgan ✓" : `🦴 Skelet yig'ish (${d.bones}/${L.digs} suyak)`, () => act({ act: 'skeleton' }));
  }
  if (inR(O.maze) && near(O.maze_chest, 90)) return T(d.treasure ? '💰 Xazina bugun olingan ✓' : "💰 Fir'avn xazinasini ochish!", () => act({ act: 'treasure' }));
  if (inR(O.planet)) {
    const cr = crystalViews.find((v) => near(v.s, 80));
    if (cr) return T("💚 Kristallni olish", () => act({ act: 'crystal', i: cr.s.i }));
    const al = O.aliens.find((m) => near(moverPos(m, t), 130));
    if (al) return T("👽 O'zga sayyoralik bilan gaplashish", () => act({ act: 'alien', i: al.i }));
    const c = { x: O.planet.x + O.planet.w / 2, y: O.planet.y + O.planet.h / 2 };
    if (near(c, 110)) return T(st.flag ? "🚩 Bayroq o'rnatilgan ✓" : `🚩 Bayroq o'rnatish (+${fmt(L.flag_pay)} so'm)`, () => act({ act: 'flag' }));
  }
  return null;
}

function startSwing(a, b) {
  swing = { a: { ...a }, b: { ...b }, t0: performance.now() };
  C.sound.whoosh?.(false);
  C.toast('🌿 Uuu-aaa! 🐒');
}

// ---- Har kadr ----
export function olamFrame(dt) {
  if (!C || !C.me) return;
  if (!built) {
    O = C.world && C.world.olam;
    if (!O) return;
    build();
    load();
  }
  const t = now();
  const me = C.me;
  const vis = (r) => Math.abs(me.x - (r.x + r.w / 2)) < r.w / 2 + 1500 && Math.abs(me.y - (r.y + r.h / 2)) < r.h / 2 + 1500;
  movers.forEach((v) => {
    const p = moverPos(v.m, t);
    v.g.position.set(p.x, v.kind === 'alien' ? Math.abs(Math.sin(t * 3 + v.m.i)) * 6 : 0, p.y);
    v.g.rotation.y = Math.atan2(-Math.sin(p.a) * v.m.rx * Math.sign(v.m.s), Math.cos(p.a) * v.m.ry * Math.sign(v.m.s));
    if (v.kind === 'penguin') v.g.rotation.z = Math.sin(t * 8 + v.m.i) * 0.15;
  });
  crystalViews.forEach((v) => { v.g.rotation.y += dt * 1.5; v.g.position.y = 22 + Math.sin(t * 2 + v.s.i) * 4; });
  // Mumiyalar: tegsa — labirint boshiga
  const inMaze = inR(O.maze);
  mummies.forEach((v) => {
    const p = mummyPos(v.m, t);
    v.g.position.set(p.x, 0, p.y);
    v.g.rotation.y = p.dir;
    if (inMaze && Math.hypot(p.x - me.x, p.y - me.y) < 32 && performance.now() - caughtAt > 2500) {
      caughtAt = performance.now();
      me.x = O.maze_start.x;
      me.y = O.maze_start.y;
      C.api('/api/game/olam/act', { method: 'POST', body: { act: 'caught' } }).catch(() => {});
      C.toast("🧟 Mumiya sizni ushlab oldi! Labirint boshidan qayta urinib ko'ring", 'warn');
    }
  });
  // Liana: yoy bo'ylab uchib o'tish
  if (swing) {
    const k = Math.min(1, (performance.now() - swing.t0) / 1100);
    me.x = swing.a.x + (swing.b.x - swing.a.x) * k;
    me.y = swing.a.y + (swing.b.y - swing.a.y) * k;
    if (k >= 1) swing = null;
  }
  // Muzda sirpanish: to'xtasangiz ham sirpanib ketaverasiz
  const I = O.ice;
  if (!me.car && me.x > I.x && me.x < I.x + I.w && me.y > I.y && me.y < I.y + I.h && dt > 0) {
    if (slide.px !== null) {
      const vx = (me.x - slide.px) / dt;
      const vy = (me.y - slide.py) / dt;
      // px — o'tgan kadrdagi sirpanishdan keyingi joy: vx faqat o'yinchining o'z yurishi
      if (Math.hypot(vx, vy) > 25) { slide.vx = vx; slide.vy = vy; } else {
        const f = Math.exp(-dt * 0.7);
        slide.vx *= f;
        slide.vy *= f;
        me.x = Math.min(I.x + I.w - 5, Math.max(I.x + 5, me.x + slide.vx * dt));
        me.y = Math.min(I.y + I.h - 5, Math.max(I.y + 5, me.y + slide.vy * dt));
      }
    }
    slide.px = me.x;
    slide.py = me.y;
  } else {
    slide = { vx: 0, vy: 0, px: null, py: null };
  }
  if (performance.now() - stAt > 45000 && olamAreas().some(vis)) { stAt = performance.now(); load(); }
}

// ---- Portal oynasi ----
function goView(body, s) {
  C.setHead('map', '🧭 Sayohat portali', "Uzoq o'lkalarga bir zumda!");
  ['glacier', 'jungle', 'dino'].forEach((k) => {
    const p = O.places[k];
    const about = { glacier: "Pingvinlarni boqing, muzda sirpaning", jungle: "Maymunlarga banan bering, liana bilan uching", dino: 'Dinozavrlarni ko\'ring, qazilma qazing' }[k];
    const r = C.row2(p.name, about);
    r.append(C.priceButton('Borish', p.price, () => go(k, false), 'btn--sm'));
    body.append(r);
  });
  body.append(C.el('p', 'sheet-note', "🔺 Piramida — cho'lda (tog'ning g'arbida), 🪐 Zumrad sayyorasi — kosmik stansiyadan raketada."));
  return s;
}

export function olamInit(ctx) {
  C = ctx;
  ctx.TW_VIEWS.olamgo = goView;
}
