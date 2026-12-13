// Mahalla — tasodifiy shahar hodisalari (UFO, sandiq, o'g'ri, qochgan zebra, shokolad yomg'iri),
// tungi zombilar (suv to'pponcha / fonar bilan haydash) va kunduzgi yarmarka. game_uy.js orqali ulanadi.
// Harakatlanuvchi narsalar yo'li serverdagi formula bilan bir xil (py/game_hodisa.py).

let C = null;
let H = null;               // world.hodisa
let st = null;              // /api/game/hodisa
let offset = 0;
let pollAt = 0;
let polling = false;
let lastSlot = null;
let lastNight = null;
let evView = null;          // {slot, g, chocos: Map, mover}
let fairG = null;
const zViews = new Map();   // i -> group
let zNight = null;
let sprays = [];
let boo = 0;

const now = () => Date.now() / 1000 + offset;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const near = (pt, r) => pt && C.me && dist(pt, C.me) < r;

function thiefPos(ev, t) {
  const pts = ev.path;
  const segs = pts.map((a, i) => [a, pts[(i + 1) % pts.length]]);
  const lens = segs.map(([a, b]) => Math.hypot(b.x - a.x, b.y - a.y) || 1);
  let d = ((t - ev.start) * ev.speed) % lens.reduce((s, v) => s + v, 0);
  for (let i = 0; i < segs.length; i += 1) {
    const [a, b] = segs[i];
    if (d <= lens[i]) { const k = d / lens[i]; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, dir: Math.atan2(b.x - a.x, b.y - a.y) }; }
    d -= lens[i];
  }
  return { ...pts[0], dir: 0 };
}
function animalPos(ev, t) {
  const a = (t - ev.start) * ev.s;
  return { x: ev.x + Math.cos(a) * ev.r, y: ev.y + Math.sin(a) * ev.r * 0.6, dir: Math.atan2(-Math.sin(a), Math.cos(a) * 0.6) };
}
function zombiePos(z, t) {
  const a = z.p + z.s * t;
  return { x: z.c.x + Math.cos(a) * z.r, y: z.c.y + Math.sin(a) * z.r * 0.5, dir: Math.atan2(-Math.sin(a) * Math.sign(z.s), Math.cos(a) * 0.5 * Math.sign(z.s)) };
}

// ---- Modellar ----
function ufo() {
  const { THREE, mat, mesh, cyl } = C;
  const g = new THREE.Group();
  const disc = mesh(new THREE.SphereGeometry(70, 24, 12), mat('#94a3b8', { metalness: 0.8, roughness: 0.25 }), 0, 90, 0);
  disc.scale.set(1, 0.22, 1);
  g.add(disc, mesh(new THREE.SphereGeometry(30, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#67e8f9', { transparent: true, opacity: 0.75, emissive: '#06b6d4', emissiveIntensity: 0.6 }), 0, 100, 0));
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2;
    g.add(mesh(new THREE.SphereGeometry(5, 8, 6), C.glow(k % 2 ? '#facc15' : '#4ade80', 1.5), Math.cos(a) * 62, 88, Math.sin(a) * 62));
  }
  const beam = cyl(30, 70, 88, mat('#a7f3d0', { transparent: true, opacity: 0.28, emissive: '#6ee7b7', emissiveIntensity: 0.8 }), 0, 44, 0, 20);
  g.add(beam);
  const skin = mat('#4ade80', { emissive: '#14532d', emissiveIntensity: 0.4 });
  const al = new THREE.Group();
  al.add(cyl(4, 6, 18, skin, 0, 9, 0, 10), mesh(new THREE.SphereGeometry(8, 12, 10), skin, 0, 26, 0));
  [-3, 3].forEach((x) => al.add(mesh(new THREE.SphereGeometry(2.4, 8, 6), mat('#0f172a'), x, 28, 6.5)));
  al.position.set(40, 0, 60);
  g.add(al);
  g.userData.spin = disc;
  return g;
}
function chest() {
  const { THREE, mat, box } = C;
  const g = new THREE.Group();
  g.add(box(44, 26, 30, mat('#92400e'), 0, 13, 0), box(46, 10, 32, mat('#b45309'), 0, 31, 0), box(8, 10, 3, C.glow('#facc15', 1.2), 0, 22, 16));
  g.add(C.mesh(new THREE.SphereGeometry(40, 16, 10), mat('#fde68a', { transparent: true, opacity: 0.18, emissive: '#facc15', emissiveIntensity: 0.6 }), 0, 20, 0));
  return g;
}
function thief() {
  const { THREE, mat, box, mesh } = C;
  const g = new THREE.Group();
  const dark = mat('#111827');
  g.add(box(9, 22, 7, dark, -5, 11, 0), box(9, 22, 7, dark, 5, 11, 0));
  [0, 1, 2, 3].forEach((k) => g.add(box(22, 5, 12, mat(k % 2 ? '#f8fafc' : '#111827'), 0, 25 + k * 5, 0)));
  g.add(mesh(new THREE.SphereGeometry(9, 12, 10), mat('#fcd9b6'), 0, 54, 0), box(19, 5, 2, dark, 0, 56, 8));
  const bag = mesh(new THREE.SphereGeometry(10, 10, 8), mat('#a3a3a3'), -14, 38, -8);
  g.add(bag, C.placeSign('💰', 22, 18, '#15803d', -14, 54, -8));
  return g;
}
function zebra() {
  const { THREE, mat, box, cyl } = C;
  const g = new THREE.Group();
  const w = mat('#f8fafc');
  const b = mat('#111827');
  g.add(box(26, 22, 60, w, 0, 40, 0));
  for (let k = 0; k < 6; k += 1) g.add(box(27, 23, 4, b, 0, 40, -24 + k * 10));
  const neck = box(12, 34, 12, w, 0, 60, 30);
  neck.rotation.x = -0.4;
  g.add(neck, box(12, 14, 26, w, 0, 76, 42), box(3, 10, 14, b, 0, 82, 36));
  [[-9, 22], [9, 22], [-9, -22], [9, -22]].forEach(([x, z]) => g.add(cyl(3.2, 3, 30, w, x, 15, z, 6)));
  return g;
}
function choco() {
  const { THREE, mat, box } = C;
  const g = new THREE.Group();
  g.add(box(18, 4, 12, mat('#7c2d12'), 0, 0, 0), box(12, 4.4, 12.4, mat('#dc2626'), 3, 0, 0));
  g.position.y = 12;
  return g;
}
function zombie(i) {
  const { THREE, mat, box, mesh } = C;
  const g = new THREE.Group();
  const skin = mat('#86efac', { emissive: '#14532d', emissiveIntensity: 0.35 });
  const shirt = mat(['#7c3aed', '#be123c', '#0369a1', '#a16207'][i % 4]);
  g.add(box(9, 22, 8, mat('#334155'), -5, 11, 0), box(9, 22, 8, mat('#334155'), 5, 11, 0), box(22, 24, 12, shirt, 0, 34, 0));
  [-14, 14].forEach((x) => g.add(box(6, 6, 22, skin, x, 42, 10)));
  g.add(mesh(new THREE.SphereGeometry(10, 12, 10), skin, 0, 56, 0));
  [-4, 4].forEach((x) => g.add(mesh(new THREE.SphereGeometry(2.6, 8, 6), C.glow('#fef08a', 1.6), x, 58, 8.5)));
  g.add(box(8, 2, 1, mat('#7f1d1d'), 0, 50, 9.5));
  return g;
}
function buildFair() {
  const { THREE, mat, cyl, mesh, box } = C;
  const g = new THREE.Group();
  const F = H.fair;
  const colors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'];
  [-110, -40, 40, 110].forEach((dx, k) => {
    const x = F.x + dx;
    g.add(box(56, 30, 40, mat('#fef3c7'), x, 15, F.y), box(60, 4, 44, mat(colors[k]), x, 32, F.y));
    g.add(mesh(new THREE.ConeGeometry(42, 40, 4), mat(colors[(k + 2) % 5]), x, 56, F.y).rotateY(Math.PI / 4));
  });
  for (let k = 0; k < 9; k += 1) g.add(mesh(new THREE.SphereGeometry(5, 8, 6), C.glow(colors[k % 5], 1), F.x - 140 + k * 35, 82, F.y + 22));
  g.add(cyl(1, 1, 290, mat('#78350f'), F.x, 82, F.y + 22, 4).rotateZ(Math.PI / 2));
  const sign = C.placeSign('🎪 YARMARKA', 200, 34, '#be185d', F.x, 110, F.y);
  g.add(sign);
  C.scene.add(g);
  return g;
}

// ---- Holat ----
function clearEvent() {
  if (!evView) return;
  C.scene.remove(evView.g);
  evView = null;
}
function showEvent(ev) {
  if (evView && evView.slot === ev.slot) {
    if (ev.kind === 'choco') {
      const ids = new Set(ev.items.map((it) => it.i));
      evView.chocos.forEach((m, i) => { if (!ids.has(i)) { evView.g.remove(m); evView.chocos.delete(i); } });
    }
    if ((ev.kind === 'chest' || ev.kind === 'thief') && ev.done) evView.g.visible = false;
    if ((ev.kind === 'ufo' || ev.kind === 'animal') && ev.mine && evView.badge) evView.badge.visible = false;
    return;
  }
  clearEvent();
  const g = new C.THREE.Group();
  evView = { slot: ev.slot, g, chocos: new Map(), mover: null, badge: null, born: performance.now() };
  if (ev.kind === 'ufo') { const u = ufo(); u.position.set(ev.x, 0, ev.y); g.add(u); evView.mover = u; }
  if (ev.kind === 'chest') { const c = chest(); c.position.set(ev.x, 0, ev.y); g.add(c); }
  if (ev.kind === 'thief') { const t = thief(); g.add(t); evView.mover = t; }
  if (ev.kind === 'animal') { const z = zebra(); g.add(z); evView.mover = z; }
  if (ev.kind === 'choco') ev.items.forEach((it) => { const m = choco(); m.position.set(it.x, 400 + Math.random() * 200, it.y); g.add(m); evView.chocos.set(it.i, m); });
  const label = { ufo: '🛸 UFO', chest: "🎁 SANDIQ", thief: "🦹 O'G'RI", animal: '🦓 ZEBRA', choco: '🍫 SHOKOLAD' }[ev.kind];
  if (ev.kind !== 'choco') {
    const b = C.placeSign(label, 120, 28, '#b91c1c', 0, ev.kind === 'ufo' ? 150 : 95, 0);
    g.add(b);
    evView.badge = b;
    if (ev.kind === 'ufo' || ev.kind === 'chest') b.position.set(ev.x, b.position.y, ev.y);
  }
  if ((ev.kind === 'chest' || ev.kind === 'thief') && ev.done) g.visible = false;
  C.scene.add(g);
  if (lastSlot !== null && lastSlot !== ev.slot) {
    C.toast(`${ev.name} ${ev.about} (xaritada ⭐)`, 'success');
    C.sound.ding?.();
  }
}
function setState(d) {
  st = d;
  offset = d.now - Date.now() / 1000;
  if (d.event) showEvent(d.event); else clearEvent();
  lastSlot = d.event ? d.event.slot : (lastSlot === null ? -1 : lastSlot);
  if (lastNight !== null && lastNight !== d.night) {
    C.toast(d.night ? "🧟 Tun tushdi — shaharga zombilar chiqdi! Suv to'pponcha yoki fonar bilan haydang" : "☀️ Tong otdi — zombilar uyquga ketdi. Istirohat bog'ida yarmarka ochildi! 🎪", 'success');
  }
  lastNight = d.night;
  // Zombilar
  if (!d.night || zNight !== d.night_id) { zViews.forEach((g) => C.scene.remove(g)); zViews.clear(); zNight = d.night ? d.night_id : null; }
  if (d.night) {
    const scared = new Set(d.scared);
    d.zombies.forEach((z) => {
      if (scared.has(z.i)) { const v = zViews.get(z.i); if (v) { v.userData.flee = performance.now(); } return; }
      if (!zViews.has(z.i)) { const v = zombie(z.i); v.userData.z = z; C.scene.add(v); zViews.set(z.i, v); }
    });
  }
}
function load() {
  if (polling) return;
  polling = true;
  C.api('/api/game/hodisa').then(setState).catch(() => {}).finally(() => { polling = false; });
}
function act(body, after) {
  return C.api('/api/game/hodisa/act', { method: 'POST', body }).then((d) => {
    if (d.economy) { C.bump(); C.setEconomy(d.economy); }
    if (d.pay) C.sound.cash(); else C.sound.ding?.();
    C.toast(d.text, 'success');
    setState(d.state);
    if (after) after(d);
  }).catch(C.said);
}
function spray(to) {
  const len = dist(C.me, to);
  const m = C.cyl(2, 5, len, C.mat('#38bdf8', { transparent: true, opacity: 0.8, emissive: '#0ea5e9', emissiveIntensity: 0.6 }), 0, 0, 0, 8);
  m.position.set((C.me.x + to.x) / 2, 30, (C.me.y + to.y) / 2);
  m.rotation.order = 'YXZ';
  m.rotation.y = Math.atan2(to.x - C.me.x, to.y - C.me.y);
  m.rotation.x = Math.PI / 2;
  C.scene.add(m);
  sprays.push({ m, t0: performance.now() });
}

// ---- F tugmasi ----
export function hodisaSpot(car) {
  if (!C || !H || !st || !C.me) return null;
  const T = (text, fn) => ({ kind: 'fun', d: 0, text, act: fn });
  const t = now();
  const ev = st.event;
  if (ev && t < ev.end) {
    if (ev.kind === 'ufo' && near(ev, 140) && !ev.mine) return T("👽 UFO'dan sovg'a olish", () => act({ act: 'event' }));
    if (ev.kind === 'chest' && near(ev, 90) && !ev.done) return T("🎁 Sandiqni ochish!", () => act({ act: 'event' }));
    if (ev.kind === 'thief' && !ev.done && near(thiefPos(ev, t), 100)) return T("👮 O'g'rini ushlash!", () => act({ act: 'event' }));
    if (ev.kind === 'animal' && !ev.mine && near(animalPos(ev, t), 110)) return T('🦓 Zebrani tinchlantirish', () => act({ act: 'event' }));
    if (ev.kind === 'choco' && !car) {
      const it = ev.items.find((x) => near(x, 80));
      if (it) return T('🍫 Shokoladni olish', () => act({ act: 'event', i: it.i }));
    }
  }
  if (st.night && !car) {
    for (const [i, v] of zViews) {
      if (v.userData.flee) continue;
      const p = zombiePos(v.userData.z, t);
      if (near(p, H.gun_dist)) {
        if (!st.weapon) return T("🧟 Zombi! Kunduzi yarmarkadan suv to'pponcha yoki fonar oling", () => C.toast("🎪 Yarmarka istirohat bog'ida, kunduzi ochiq", 'warn'));
        return T('💦 Zombini suv bilan haydash!', () => { spray(p); act({ act: 'zombie', i }); });
      }
    }
  }
  if (!car && near(H.fair, 200)) return T(st.fair_open ? '🎪 Yarmarka — chegirmali narsalar' : '🎪 Yarmarka kunduzi ochiladi ☀️', () => (st.fair_open ? C.openTw('hdfair') : C.toast('🌙 Yarmarka yopiq — tong otishini kuting', 'warn')));
  return null;
}

// ---- Xarita ----
export function hodisaMap(mark, mctx, u) {
  if (!st) return;
  const t = now();
  const ev = st.event;
  if (ev && t < ev.end && !ev.done) {
    const p = ev.kind === 'thief' ? thiefPos(ev, t) : ev.kind === 'animal' ? animalPos(ev, t) : ev;
    mark(p.x, p.y, '#f59e0b');
  }
  if (st.fair_open && H) mark(H.fair.x, H.fair.y, '#db2777');
  if (st.night) {
    mctx.fillStyle = '#22c55e';
    zViews.forEach((v) => { if (v.userData.flee) return; const p = zombiePos(v.userData.z, t); mctx.beginPath(); mctx.arc(p.x, p.y, 4 * u, 0, Math.PI * 2); mctx.fill(); });
  }
}

// ---- Har kadr ----
export function hodisaFrame(dt) {
  if (!C || !C.me) return;
  if (!H) {
    H = C.world && C.world.hodisa;
    if (!H) return;
    fairG = buildFair();
  }
  const pn = performance.now();
  if (pn - pollAt > (st && (st.event || st.night) ? 5000 : 12000)) { pollAt = pn; load(); }
  if (!st) return;
  const t = now();
  const ev = st.event;
  if (ev && t >= ev.end) { st.event = null; clearEvent(); }
  if (evView && ev) {
    if (ev.kind === 'ufo' && evView.mover) {
      const sp = evView.mover.userData.spin;
      sp.rotation.y += dt * 2;
      evView.mover.position.y = Math.sin(pn / 400) * 4;
    }
    if ((ev.kind === 'thief' || ev.kind === 'animal') && evView.mover) {
      const p = ev.kind === 'thief' ? thiefPos(ev, t) : animalPos(ev, t);
      evView.mover.position.set(p.x, Math.abs(Math.sin(pn / 110)) * 4, p.y);
      evView.mover.rotation.y = p.dir;
      if (evView.badge) evView.badge.position.set(p.x, 95, p.y);
    }
    if (ev.kind === 'choco') evView.chocos.forEach((m) => { m.position.y = Math.max(12, m.position.y - dt * 260); m.rotation.y += dt * 2; });
  }
  // Zombilar: sekin yurish, chayqalish, haydalganda qochib yo'qolish
  zViews.forEach((v, i) => {
    if (v.userData.flee) {
      const k = (pn - v.userData.flee) / 1200;
      v.position.y = k * 60;
      v.rotation.y += dt * 12;
      v.scale.setScalar(Math.max(0.01, 1 - k));
      if (k >= 1) { C.scene.remove(v); zViews.delete(i); }
      return;
    }
    const p = zombiePos(v.userData.z, t);
    v.position.set(p.x, 0, p.y);
    v.rotation.y = p.dir;
    v.rotation.z = Math.sin(pn / 300 + i) * 0.12;
    if (near(p, 45) && pn - boo > 15000) {
      boo = pn;
      C.toast(["🧟 Zombi: «Miyaaa... yo'q-yo'q, muzqaymoq bering!» 😄", "🧟 Zombi sizni quchoqlamoqchi edi — lekin juda sekin 🐢", "🧟 «Bo-o-o!» — zombi o'zidan o'zi qo'rqib ketdi 😂"][Math.floor(pn) % 3]);
    }
  });
  sprays = sprays.filter((s) => {
    const k = (pn - s.t0) / 450;
    if (k >= 1) { C.scene.remove(s.m); return false; }
    s.m.material.opacity = 0.8 * (1 - k);
    return true;
  });
}

// ---- Yarmarka oynasi ----
function fairView(body, s) {
  C.setHead('sparkles', '🎪 Yarmarka', 'Bugungi chegirmalar — faqat kunduzi!');
  const f = st && st.fair;
  if (!f) { body.append(C.el('p', 'sheet-note', '🌙 Yarmarka yopiq — tong otishini kuting.')); return s; }
  f.goods.forEach((g) => {
    const r = C.row2(`${g.icon} ${g.name}${g.old ? ` 🔥 chegirma (avval ${C.formatNumber(g.old)})` : ''}`, `${g.about}${g.have ? ` · sizda ${g.have} ta` : ''}`);
    r.append(C.priceButton('Olish', g.price, () => act({ act: 'buy', item: g.id }, () => C.twRe(s)), 'btn--sm'));
    body.append(r);
  });
  body.append(C.el('p', 'sheet-note', "🔫 Suv to'pponcha yoki 🔦 fonar bo'lsa, kechasi zombilarni haydab pul ishlaysiz."));
  return s;
}

export function hodisaInit(ctx) {
  C = ctx;
  ctx.TW_VIEWS.hdfair = fairView;
}
