// Mahalla — uy va hovli: hovli bog'i, qurilish rejimi (bloklar), pet uylari, uyni ijaraga berish,
// boshqalarning uyiga mehmon bo'lib qarash va Kod maktabi (faqat HTML, CSS, JavaScript).
// game.js uyInit(ctx) ni chaqiradi; bu yerda game.js ichidagi yordamchilar ctx orqali ishlatiladi.

import { olamInit, olamSpot, olamSolids, olamAreas, olamFrame } from 'game-olam';
import { hodisaInit, hodisaSpot, hodisaFrame, hodisaMap } from 'game-hodisa';

let C = null;                       // game.js konteksti
const yardViews = new Map();        // plot -> {sig, g}
let rentSigns = new Map();          // plot -> sign
let schoolBuilt = false;
let pollTimer = null;
let lastWorld = null;

// ---- game.js chaqiradigan ilgaklar (init dan oldin ham xavfsiz) ----
export function uySolids() {
  const S = C && C.world && C.world.uy && C.world.uy.school;
  return (S ? [{ x: S.x, y: S.y, w: S.w, h: S.h, top: 70 }] : []).concat(olamSolids());
}

// Yangi olamlar (game_olam.js): yuriladigan hududlar va har kadr
export const uyAreas = () => olamAreas();
export function uyFrame(dt) { if (C) { olamFrame(dt); hodisaFrame(dt); } }
export function uyMap(mark, mctx, u) { if (C) hodisaMap(mark, mctx, u); }

export function uySpot(car) {
  const ol = C ? (hodisaSpot(car) || olamSpot(car)) : null;
  if (ol) return ol;
  if (!C || !C.world || !C.world.uy || car) return null;
  const S = C.world.uy.school;
  const me = C.me;
  if (me && Math.hypot(S.door.x - me.x, S.door.y - me.y) < 100) {
    return { kind: 'fun', d: 1, text: '💻 Kod maktabi — HTML, CSS, JS darslari', act: () => C.openTw('uycode') };
  }
  return null;
}

export function uyPlotButtons(body, id, rec, mine) {
  if (!C) return;
  const { actionBtn } = C;
  if (mine) {
    body.append(actionBtn('sparkles', "Hovli: gullar, qurilish, pet uyi, ijara 🌷", () => C.openTw('uyyard', { plot: id, tab: 'garden' }), 'btn btn--ghost btn--block'));
    return;
  }
  if (rec.level) body.append(actionBtn('home', "Ichkariga qarash — mehmon bo'lib 🚪", () => C.enterRoom(id, `/api/game/uy/room/${id}`), 'btn btn--ghost btn--block'));
  const forRent = lastWorld && lastWorld.for_rent.includes(id);
  body.append(actionBtn('sparkles', forRent ? 'Hovlisi va ijara 🔑 (ijaraga beriladi!)' : "Hovlisiga qarash (gullarni sug'orish) 🌷",
    () => C.openTw('uyyard', { plot: id, tab: forRent ? 'rent' : 'garden' }), forRent ? 'btn btn--primary btn--block' : 'btn btn--ghost btn--block'));
}

// ---- Yordamchilar ----
const fmt = (n) => C.formatNumber(Math.round(n));
const mins = (s) => (s >= 3600 ? `${Math.floor(s / 3600)} soat ${Math.ceil((s % 3600) / 60)} daq` : `${Math.max(1, Math.ceil(s / 60))} daq`);

function post(url, body, st, ok) {
  return C.api(url, { method: 'POST', body }).then((d) => {
    if (d.economy) C.setEconomy(d.economy);
    if (d.yard && st) st.data = d.yard;
    if (d.text) C.toast(d.text, 'success');
    if (ok) ok(d);
    if (st) C.twRe(st);
    refreshWorld();
    return d;
  }).catch(C.said);
}

// ---- Hovli geometriyasi (server: game_uy.py bilan bir xil) ----
function geo(p) {
  const U = C.world.uy;
  const bottom = p.gate === 'bottom';
  const bY = bottom ? p.y + 15 : p.y + 55;           // bino (100 chuqurlik)
  const yardMid = bottom ? p.y + 142 : p.y + 28;     // old hovli o'rtasi
  return {
    bx0: p.x + 88, bz0: bottom ? p.y + 120 : p.y + 10, cell: U.block,
    slots: [0, 1, 2, 3, 4, 5].map((i) => ({ x: i < 3 ? p.x + 17 : p.x + 203, z: bY + 18 + (i % 3) * 32 })),
    pet: { x: p.x + 203, z: yardMid }, gate: { x: p.x + p.w / 2, z: bottom ? p.y + p.h : p.y },
  };
}

function plantModel(kind, stage) {
  const { THREE, mat, cyl, mesh } = C;
  const info = C.world.uy.plants[kind] || { color: '#22c55e', type: 'gul' };
  const g = new THREE.Group();
  g.add(cyl(7, 8, 3, mat('#78350f'), 0, 1.5, 0, 10)); // tuproq
  if (stage === 0) {
    g.add(mesh(new THREE.SphereGeometry(1.6, 6, 4), mat('#a16207'), 0, 3.5, 0));
    return g;
  }
  if (info.type === 'gul') {
    const h = [0, 6, 11, 15][stage];
    g.add(cyl(0.6, 0.8, h, mat('#15803d'), 0, 3 + h / 2, 0, 6));
    g.add(mesh(new THREE.SphereGeometry(stage === 1 ? 1.6 : 2.4, 6, 4), mat('#22c55e'), 2, 3 + h * 0.5, 0));
    if (stage >= 2) g.add(mesh(new THREE.SphereGeometry(stage === 3 ? 4 : 2, 8, 6), mat(stage === 3 ? info.color : '#4ade80'), 0, 3 + h + 1, 0));
    if (stage === 3) g.add(mesh(new THREE.SphereGeometry(1.4, 6, 4), mat('#fde047'), 0, 3 + h + 3, 2.6));
    return g;
  }
  const s = [0, 0.35, 0.65, 1][stage];
  const trunk = 22 * s + 4;
  g.add(cyl(1.2 * s + 0.6, 1.8 * s + 0.8, trunk, mat('#78350f'), 0, 3 + trunk / 2, 0, 6));
  if (kind === 'archa') {
    g.add(mesh(new THREE.ConeGeometry(11 * s + 2, 26 * s + 4, 8), mat(info.color), 0, 3 + trunk + 8 * s, 0));
  } else {
    g.add(mesh(new THREE.SphereGeometry(12 * s + 2, 8, 6), mat(stage === 3 ? info.color : '#22c55e'), 0, 3 + trunk + 6 * s, 0));
  }
  return g;
}

function petHouseModel(kind) {
  const { THREE, mat, box, cyl, mesh } = C;
  const g = new THREE.Group();
  if (kind === 'dog') {
    g.add(box(18, 12, 16, mat('#b45309'), 0, 6, 0), box(7, 8, 1, mat('#1c1917'), 0, 4, 8.2));
    const roof = mesh(new THREE.ConeGeometry(14, 8, 4), mat('#dc2626'), 0, 16, 0);
    roof.rotation.y = Math.PI / 4;
    g.add(roof);
  } else if (kind === 'cat') {
    g.add(cyl(9, 7, 7, mat('#d97706'), 0, 3.5, 0, 14), cyl(7.5, 7.5, 1.2, mat('#f9a8d4'), 0, 6.5, 0, 14));
  } else {
    g.add(cyl(7, 7, 1.5, mat('#475569'), 0, 0.8, 0, 12));
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      g.add(cyl(0.35, 0.35, 16, mat('#cbd5e1'), Math.cos(a) * 6.5, 9, Math.sin(a) * 6.5, 4));
    }
    g.add(mesh(new THREE.SphereGeometry(7, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#cbd5e1', { wireframe: true }), 0, 16, 0));
    g.add(mesh(new THREE.SphereGeometry(2.2, 8, 6), mat('#22c55e'), 0, 8, 0));
  }
  return g;
}

let blockGeo = null;
function yardModel(y) {
  const { THREE, mat } = C;
  const p = C.world.plots[y.plot];
  const G = geo(p);
  const g = new THREE.Group();
  y.garden.forEach(([slot, kind, stage]) => {
    const s = G.slots[slot];
    if (!s) return;
    const m = plantModel(kind, stage);
    m.position.set(s.x, 0, s.z);
    g.add(m);
  });
  if (y.blocks.length) {
    if (!blockGeo) blockGeo = new THREE.BoxGeometry(G.cell - 0.4, G.cell - 0.4, G.cell - 0.4);
    const colors = C.world.uy.colors;
    y.blocks.forEach(([bx, bz, by, c]) => {
      const m = new THREE.Mesh(blockGeo, mat(colors[c] || '#ffffff'));
      m.position.set(G.bx0 + bx * G.cell + G.cell / 2, by * G.cell + G.cell / 2 + 0.3, G.bz0 + bz * G.cell + G.cell / 2);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    });
  }
  if (y.pet) {
    const m = petHouseModel(y.pet);
    m.position.set(G.pet.x, 0, G.pet.z);
    g.add(m);
  }
  if (y.renter) g.add(C.placeSign(`🔑 Ijarachi: ${y.renter}`, 120, 18, '#0f766e', G.gate.x, 34, G.gate.z));
  return g;
}

function setYards(data) {
  lastWorld = data;
  const seen = new Set();
  data.yards.forEach((y) => {
    if (!C.world.plots[y.plot]) return;
    seen.add(y.plot);
    const sig = JSON.stringify(y);
    const v = yardViews.get(y.plot);
    if (v && v.sig === sig) return;
    if (v) { C.scene.remove(v.g); disposeKeepBlocks(v.g); }
    const g = yardModel(y);
    C.scene.add(g);
    yardViews.set(y.plot, { sig, g });
  });
  yardViews.forEach((v, plot) => {
    if (seen.has(plot)) return;
    C.scene.remove(v.g);
    disposeKeepBlocks(v.g);
    yardViews.delete(plot);
  });
  const want = new Set(data.for_rent);
  rentSigns.forEach((s, plot) => {
    if (want.has(plot)) return;
    C.scene.remove(s);
    C.disposeTree(s);
    rentSigns.delete(plot);
  });
  want.forEach((plot) => {
    if (rentSigns.has(plot) || !C.world.plots[plot]) return;
    const G = geo(C.world.plots[plot]);
    const s = C.placeSign('🏠 IJARAGA BERILADI', 120, 18, '#b45309', G.gate.x, 34, G.gate.z);
    C.scene.add(s);
    rentSigns.set(plot, s);
  });
}

function disposeKeepBlocks(g) {
  g.traverse((o) => {
    if (o.geometry && o.geometry !== blockGeo) o.geometry.dispose();
    if (o.isSprite && o.material.map) { o.material.map.dispose(); o.material.dispose(); }
  });
}

let refreshing = false;
function refreshWorld() {
  if (refreshing || !C.world) return;
  refreshing = true;
  C.api('/api/game/uy/world').then(setYards).catch(() => {}).finally(() => { refreshing = false; });
}

function buildSchool() {
  const { THREE, mat, box, placeSign, scene } = C;
  const S = C.world.uy.school;
  const cx = S.x + S.w / 2;
  const cz = S.y + S.h / 2;
  const front = S.y + S.h;
  const g = new THREE.Group();
  g.add(box(S.w, 56, S.h, mat('#e0e7ff'), cx, 28, cz), box(S.w + 10, 6, S.h + 10, mat('#4338ca'), cx, 59, cz));
  // Ekranli derazalar: HTML (to'q sariq), CSS (ko'k), JS (sariq)
  ['#f97316', '#3b82f6', '#eab308'].forEach((c, i) => {
    g.add(box(26, 18, 1.2, C.mat(c, { emissive: c, emissiveIntensity: 0.35 }), S.x + 22 + i * 48, 36, front + 0.7));
  });
  g.add(box(24, 30, 1.5, mat('#1e1b4b'), S.door.x, 15, front + 0.8));
  g.add(placeSign('💻 KOD MAKTABI', S.w - 10, 20, '#4338ca', cx, 72, front + 2));
  g.add(placeSign('HTML · CSS · JS', 90, 14, '#0f172a', cx, 50, front + 2.2));
  scene.add(g);
  schoolBuilt = true;
  C.buildSolids();
}

// =========================================================================== //
//  Oynalar (game.js ning "tw" oynalari ichida)
// =========================================================================== //
const TABS = [['garden', "🌷 Bog'"], ['build', '🧱 Qurilish'], ['pet', '🐾 Pet uyi'], ['rent', '🔑 Ijara']];

function yardView(body, st) {
  const { el, setHead } = C;
  const d = st.data;
  setHead('sparkles', d ? (d.mine ? 'Mening hovlim' : `${d.owner}ning hovlisi`) : 'Hovli', d ? `${d.garden.length}/${d.limits.slots} o'simlik · ${d.blocks.length} blok` : '');
  if (!d) return;
  const tabs = el('div', 'chips uy-tabs');
  TABS.filter(([id]) => d.mine || id === 'garden' || id === 'rent').forEach(([id, label]) => {
    const b = el('button', `chip${st.tab === id ? ' is-on' : ''}`, label);
    b.type = 'button';
    b.addEventListener('click', () => { st.tab = id; C.twRe(st); });
    tabs.append(b);
  });
  body.append(tabs);
  ({ garden: gardenTab, build: buildTab, pet: petTab, rent: rentTab }[st.tab] || gardenTab)(body, st, d);
}

function gardenTab(body, st, d) {
  const { el, sm } = C;
  const url = `/api/game/uy/garden/${d.plot}`;
  body.append(el('p', 'sheet-note', d.mine
    ? `Hovlingizga gul va daraxt eking. Ular haqiqiy vaqtda o'sadi: Urug' → Nihol → O'smoqda → Tayyor. Sug'orsangiz (${d.limits.water_every / 60} daqiqada bir) tezroq o'sadi. Gullagan gulni sotish mumkin.`
    : `Qo'shningizga yordam bering — o'simliklarini sug'oring 💧 (hovlisi oldida turing).`));
  const byslot = new Map(d.garden.map((g) => [g.slot, g]));
  const grid = el('div', 'uy-garden');
  for (let i = 0; i < d.limits.slots; i += 1) {
    const g = byslot.get(i);
    const cell = el('div', `uy-slot${g ? '' : ' is-empty'}`);
    if (g) {
      const p = d.plants[g.kind];
      const bar = el('div', 'pet-bar');
      const fill = el('span', g.stage >= 3 ? 'is-xp' : '');
      fill.style.width = `${Math.round((g.stage / 3) * 100)}%`;
      bar.append(fill);
      cell.append(el('span', 'uy-slot__emoji', g.stage === 0 ? '🌰' : g.stage === 1 ? '🌱' : g.stage === 2 ? '🌿' : p.emoji),
        el('strong', '', p.name), el('small', '', g.stage >= 3 ? "Tayyor! 🎉" : `${d.stages[g.stage]} · ${mins(g.left)} qoldi`), bar);
      const acts = el('div', 'uy-slot__acts');
      if (g.stage < 3) {
        const w = sm('refresh', g.water_in ? `💧 ${mins(g.water_in)}` : "💧 Sug'orish", () => post(url, { action: 'water', slot: i }, st), !g.water_in);
        w.disabled = g.water_in > 0;
        acts.append(w);
      }
      if (d.mine && p.type === 'gul' && g.stage >= 3) acts.append(sm('coins', `Sotish +${fmt(p.reward)}`, () => post(url, { action: 'pick', slot: i }, st)));
      if (d.mine) acts.append(sm('trash', '', () => post(url, { action: 'remove', slot: i }, st), false));
      cell.append(acts);
    } else if (d.mine) {
      cell.append(el('small', '', `${i + 1}-joy bo'sh`));
      const pick = el('div', 'chips');
      Object.entries(d.plants).forEach(([k, p]) => {
        const b = el('button', 'chip', `${p.emoji} ${p.name} · ${fmt(p.price)}`);
        b.type = 'button';
        b.title = `${p.name} — ${mins(p.grow)} da o'sadi`;
        b.disabled = C.money() < p.price;
        b.addEventListener('click', () => post(url, { action: 'plant', slot: i, kind: k }, st));
        pick.append(b);
      });
      cell.append(pick);
    } else {
      cell.append(el('small', '', 'Bo\'sh joy'));
    }
    grid.append(cell);
  }
  body.append(grid);
  if (d.mine) body.append(el('p', 'sheet-note', '🌷 Gullar — sotsa bo\'ladi. 🌳 Daraxtlar — hovlini bezaydi, hamma ko\'radi.'));
}

function buildTab(body, st, d) {
  const { el, sm } = C;
  const L = d.limits;
  const url = `/api/game/uy/blocks/${d.plot}`;
  if (st.color === undefined) st.color = 0;
  if (!st.mode) st.mode = 'add';
  body.append(el('p', 'sheet-note', `Darvoza oldidagi hovliga rangli bloklar qo'ying (${L.w}×${L.d} katak, ${L.h} qavatgacha). Katakni bosing — blok ustiga qo'yiladi. Har blok ${fmt(L.block_price)} so'm. Hamma ko'radi!`));
  const pal = el('div', 'chips uy-palette');
  d.colors.forEach((c, i) => {
    const b = el('button', `uy-color${st.color === i && st.mode === 'add' ? ' is-on' : ''}`);
    b.type = 'button';
    b.style.setProperty('--c', c);
    b.setAttribute('aria-label', `Rang ${i + 1}`);
    b.addEventListener('click', () => { st.color = i; st.mode = 'add'; C.twRe(st); });
    pal.append(b);
  });
  const rm = el('button', `chip${st.mode === 'remove' ? ' is-on' : ''}`, '🧽 O\'chirish');
  rm.type = 'button';
  rm.addEventListener('click', () => { st.mode = st.mode === 'remove' ? 'add' : 'remove'; C.twRe(st); });
  pal.append(rm);
  body.append(pal);
  const tops = new Map();
  d.blocks.forEach(([x, z, y, c]) => {
    const k = `${x},${z}`;
    if (!tops.has(k) || tops.get(k).y < y) tops.set(k, { y, c });
  });
  const grid = el('div', 'uy-build');
  grid.style.setProperty('--w', L.w);
  for (let z = 0; z < L.d; z += 1) {
    for (let x = 0; x < L.w; x += 1) {
      const t = tops.get(`${x},${z}`);
      const b = el('button', 'uy-cell', t ? String(t.y + 1) : '');
      b.type = 'button';
      if (t) b.style.setProperty('--c', d.colors[t.c]);
      b.setAttribute('aria-label', `Katak ${x + 1}, ${z + 1}`);
      b.addEventListener('click', () => {
        if (st.busy) return;
        st.busy = true;
        post(url, st.mode === 'remove' ? { action: 'remove', x, z } : { action: 'add', x, z, color: st.color }, st).finally(() => { st.busy = false; });
      });
      grid.append(b);
    }
  }
  const top = (C.world.plots[d.plot] || {}).gate === 'top';
  body.append(el('small', 'uy-gate', top ? "⬆ 🚪 darvoza va ko'cha tomoni" : '⬆ 🏠 uy tomoni'), grid, el('small', 'uy-gate', top ? '⬇ 🏠 uy tomoni' : "⬇ 🚪 darvoza va ko'cha tomoni"),
    el('small', '', `${d.blocks.length} / ${L.max} blok · raqam — nechanchi qavat`));
  if (d.blocks.length) body.append(sm('trash', 'Hammasini buzish (pul qaytmaydi)', () => post(url, { action: 'clear' }, st), false));
}

function petTab(body, st, d) {
  const { el, sm, priceButton } = C;
  const url = `/api/game/uy/pethouse/${d.plot}`;
  const names = { dog: 'It', cat: 'Mushuk', parrot: "To'tiqush" };
  body.append(el('p', 'sheet-note', `Uy hayvoningizga hovlida uycha qo'ying. Mos uycha birinchi marta qo'yilganda hayvon +20 tajriba oladi, har kuni uychada o'ynasa yana +8. ${d.my_pet ? `Sizning hayvoningiz: ${names[d.my_pet] || d.my_pet}.` : "Sizda hali hayvon yo'q (Menyu → Uy hayvoni)."}`));
  if (d.pet) {
    const h = d.pets[d.pet];
    body.append(el('h3', 'life-h3', `${h.emoji} ${h.name} hovlida turibdi`));
    if (d.my_pet === d.pet) {
      const b = sm('star', d.pet_played ? "Bugun o'ynadi ✓ — ertaga yana" : "🐾 Uychada o'ynatish (+8 tajriba)", () => post(url, { action: 'play' }, st));
      b.disabled = d.pet_played;
      body.append(b);
    } else {
      body.append(el('p', 'sheet-note', `Bu uycha ${names[d.pet]} uchun — bonus faqat mos hayvonga beriladi.`));
    }
    body.append(sm('trash', 'Uychani olib tashlash', () => post(url, { action: 'remove' }, st), false));
    return;
  }
  Object.entries(d.pets).forEach(([k, h]) => {
    const r = C.row2(`${h.emoji} ${h.name}`, `${names[k]} uchun${d.my_pet === k ? ' · sizning hayvoningizga mos ✓' : ''}`);
    r.append(priceButton("Qo'yish", h.price, () => post(url, { action: 'buy', kind: k }, st), 'btn--sm'));
    body.append(r);
  });
}

function rentTab(body, st, d) {
  const { el, sm } = C;
  const url = `/api/game/uy/rent/${d.plot}`;
  const r = d.rent;
  const L = d.limits;
  if (d.kind !== 'uy' || !d.level) {
    body.append(el('p', 'sheet-note', "Ijaraga faqat qurilgan Uy beriladi (magazin, kafe, ofis emas)."));
    return;
  }
  if (d.mine) {
    if (r && r.rented) {
      body.append(el('p', 'kitchen__ok', `🔑 ${r.renter} yashayapti — yana ${mins(r.left)}`),
        el('small', '', `Jami ijaradan topilgan: ${fmt(r.earned)} so'm`));
      return;
    }
    body.append(el('p', 'sheet-note', `Uyingizni boshqa o'yinchilarga soatbay ijaraga bering. Ular oldindan to'laydi, pulning ${100 - L.tax * 100}% sizga tushadi (${L.tax * 100}% — mahalla solig'i). Ijarachi uyda dam olib energiya oladi.`));
    const form = el('div', 'uy-rentform');
    const price = el('input', 'input-plain');
    price.type = 'number';
    price.min = L.rent_min;
    price.max = L.rent_max;
    price.value = r ? r.price : 2000;
    const hours = el('input', 'input-plain');
    hours.type = 'number';
    hours.min = 1;
    hours.max = L.hours;
    hours.value = r ? r.max_hours : 6;
    const lab = (t, inp) => { const w = el('label', 'uy-field'); w.append(el('small', '', t), inp); return w; };
    form.append(lab("Narx (so'm / soat)", price), lab('Eng ko\'p muddat (soat)', hours));
    body.append(form, sm('check', r ? 'Saqlash' : "Ijaraga qo'yish", () => post(url, { action: 'list', price: Math.round(Number(price.value)), hours: Math.round(Number(hours.value)) }, st)));
    if (r) {
      body.append(el('small', '', `E'lon berilgan · jami topilgan: ${fmt(r.earned)} so'm`), sm('x', 'Ijaradan olish', () => post(url, { action: 'unlist' }, st), false));
    }
    return;
  }
  if (!r) {
    body.append(el('p', 'sheet-note', "Bu uy ijaraga qo'yilmagan."), sm('map', "Ijaradagi uylar ro'yxati", () => C.openTw('uyrents')));
    return;
  }
  if (r.me_renter) {
    body.append(el('p', 'kitchen__ok', `🔑 Bu uy sizniki — yana ${mins(r.left)}`));
    const rest = sm('star', r.rest_in ? `😴 Dam olish — ${mins(r.rest_in)} dan keyin` : '😴 Uyda dam olish (+30 energiya)', () => post(url, { action: 'rest' }, st));
    rest.disabled = r.rest_in > 0;
    body.append(rest, sm('home', 'Ichkariga kirish', () => C.enterRoom(d.plot, `/api/game/uy/room/${d.plot}`), false));
    return;
  }
  if (r.rented) {
    body.append(el('p', 'sheet-note', `Hozir bu uyda ${r.renter} yashayapti (${mins(r.left)} qoldi).`));
    return;
  }
  if (!st.hours) st.hours = 1;
  body.append(el('h3', 'life-h3', `🏠 Ijaraga: ${fmt(r.price)} so'm / soat`),
    el('p', 'sheet-note', `Ijaraga olsangiz, uyda dam olib energiya to'playsiz (soatiga bir marta +30) va uy darvozasida ismingiz yoziladi. Eng ko'pi ${r.max_hours} soat.`));
  const hrs = el('div', 'chips');
  [1, 2, 3, 6, 12, 24].filter((h) => h <= r.max_hours).forEach((h) => {
    const b = el('button', `chip${st.hours === h ? ' is-on' : ''}`, `${h} soat`);
    b.type = 'button';
    b.addEventListener('click', () => { st.hours = h; C.twRe(st); });
    hrs.append(b);
  });
  body.append(hrs, C.priceButton(`${st.hours} soatga ijaraga olish`, r.price * st.hours, () => post(url, { action: 'take', hours: st.hours }, st)));
}

function rentsView(body, st) {
  const { el, sm, setHead } = C;
  setHead('home', "Ijaradagi uylar", "Soatbay ijaraga olish mumkin");
  if (!st.data) return;
  if (!st.data.rents.length) body.append(el('p', 'sheet-note', "Hozircha hech kim uyini ijaraga qo'ymagan. Siz birinchi bo'ling! (Uyingiz → Hovli → Ijara)"));
  st.data.rents.forEach((r) => {
    body.append(C.row2(`🏠 ${r.owner}ning uyi · ${r.level} qavat`, r.busy ? `Band — ${mins(r.left)} dan keyin bo'shaydi` : `${fmt(r.price)} so'm / soat · ${r.max_hours} soatgacha`,
      sm('navigation', "Yo'l", () => { C.setGuide(r.x, r.y, `Ijara uyi: ${r.owner}`); C.closeSheet(); C.toast("Yo'l ko'rsatildi — darvozaga boring va yerni bosing"); }, !r.busy)));
  });
}

// ---- 46. Kod maktabi ----
const CHECKS = {
  h1: "const h=document.querySelector('h1');return h&&h.textContent.trim()?'':'Sahifada matnli <h1> sarlavha topilmadi';",
  redbtn: "const b=document.querySelector('button');if(!b)return 'Tugma (<button>) topilmadi';const [r,g,x]=rgb(getComputedStyle(b).backgroundColor);return r>=170&&g<=100&&x<=110?'':'Tugmaning foni qizil emas';",
  bluehead: "const h=document.querySelector('h1');if(!h)return '<h1> topilmadi';const [r,g,x]=rgb(getComputedStyle(h).color);return x>=150&&r<=110&&g<=160?'':'Sarlavha rangi ko\\'k emas';",
  list: "const u=document.querySelector('ul');return u&&u.querySelectorAll('li').length>=3?'':'<ul> ichida kamida 3 ta <li> kerak';",
  link: "const a=document.querySelector('a[href]');return a&&a.getAttribute('href').trim()&&a.textContent.trim()?'':'href va matni bor <a> havola topilmadi';",
  fontsize: "return [...document.querySelectorAll('p')].some((p)=>getComputedStyle(p).fontSize==='24px')?'':'Paragraf shrifti 24px emas';",
  center: "const h=document.querySelector('h1');return h&&getComputedStyle(h).textAlign==='center'?'':'Sarlavha o\\'rtada emas';",
  alert: "const b=document.querySelector('button');if(!b)return 'Tugma topilmadi';__al.length=0;b.click();return __al.length?'':'Tugma bosilganda alert() chiqmadi';",
  text: "const p=document.getElementById('matn'),b=document.querySelector('button');if(!p||!b)return 'id=\"matn\" paragraf yoki tugma topilmadi';b.click();return /bosildi/i.test(p.textContent)?'':'Bosilgandan keyin matn \"Bosildi!\" bo\\'lmadi';",
  counter: "const s=document.getElementById('son'),b=document.querySelector('button');if(!s||!b)return 'id=\"son\" yoki tugma topilmadi';const a=parseInt(s.textContent,10)||0;b.click();b.click();return parseInt(s.textContent,10)===a+2?'':'Ikki marta bosganda son 2 taga oshmadi';",
};

const safe = (s, tag) => String(s).replace(new RegExp(`</(${tag})`, 'gi'), '<\\/$1');

function srcdoc(code, withJs, check, token) {
  const T = JSON.stringify(token);
  const prelude = `<script>(()=>{const T=${T};window.__al=[];window.alert=(m)=>{__al.push(String(m));const d=document.createElement('div');d.textContent='💬 '+m;d.style.cssText='position:fixed;left:8px;right:8px;top:8px;background:#1e293b;color:#fff;padding:8px 10px;border-radius:8px;font:14px sans-serif;z-index:99999';(document.body||document.documentElement).appendChild(d);setTimeout(()=>d.remove(),2000)};addEventListener('error',(e)=>parent.postMessage({uy:T,err:String(e.message||e)},'*'));})();</script>`;
  const checker = check ? `<script>addEventListener('load',()=>setTimeout(()=>{const T=${T};const rgb=(s)=>(String(s).match(/\\d+/g)||[]).map(Number);let r;try{r=(()=>{${check}})()}catch(e){r='Tekshirishda xato: '+e.message}parent.postMessage({uy:T,done:true,msg:r},'*')},60));</script>` : '';
  return `<!doctype html><html><head><meta charset="utf-8">${prelude}<style>body{font-family:system-ui,sans-serif;margin:12px}${safe(code.css, 'style')}</style></head><body>${code.html}${withJs && code.js ? `<script>\n${safe(code.js, 'script')}\n</script>` : ''}${checker}</body></html>`;
}

function codeView(body, st) {
  const { el, setHead, sm } = C;
  const d = st.data;
  setHead('book', '💻 Kod maktabi', d ? `HTML · CSS · JavaScript — ${d.done.length}/${d.lessons.length} dars bajarildi` : '');
  if (!d) return;
  if (st.i === undefined) st.i = Math.max(0, d.lessons.findIndex((l) => !d.done.includes(l.id)));
  if (!st.drafts) st.drafts = {};
  const L = d.lessons[st.i];
  const draft = st.drafts[L.id] || (st.drafts[L.id] = { html: L.html, css: L.css, js: L.js });
  const list = el('div', 'chips uy-lessons');
  d.lessons.forEach((l, i) => {
    const b = el('button', `chip${i === st.i ? ' is-on' : ''}`, `${d.done.includes(l.id) ? '✅' : `${i + 1}.`} ${l.title}`);
    b.type = 'button';
    b.addEventListener('click', () => { st.i = i; st.msg = null; C.twRe(st); });
    list.append(b);
  });
  body.append(list);
  const card = el('div', 'uy-task');
  card.append(el('small', 'eyebrow', `${st.i + 1}-dars · ${L.lang} · ${d.done.includes(L.id) ? 'bajarilgan ✅' : `mukofot ${fmt(L.reward)} so'm`}`),
    el('strong', '', L.title), el('p', '', L.task));
  const hint = el('details', 'uy-hint');
  hint.append(el('summary', '', '💡 Maslahat'), el('pre', '', L.hint));
  card.append(hint);
  body.append(card);

  const frame = el('iframe', 'uy-preview');
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.title = 'Natija';
  const out = el('div', `uy-out${st.msg ? ` is-${st.msg.kind}` : ''}`, st.msg ? st.msg.text : "Natija pastda ko'rinadi. JavaScript ▶ tugmasi bosilganda ishlaydi.");
  let token = '';
  let waiting = null;
  const run = (withJs, check) => {
    token = `u${Math.random().toString(36).slice(2)}`;
    frame.srcdoc = srcdoc(draft, withJs, check, token);
  };
  const onMsg = (e) => {
    if (!frame.isConnected) { window.removeEventListener('message', onMsg); return; }
    if (e.source !== frame.contentWindow || !e.data || e.data.uy !== token) return;
    if (e.data.err) { out.className = 'uy-out is-bad'; out.textContent = `⚠️ JavaScript xatosi: ${String(e.data.err).slice(0, 200)}`; }
    if (e.data.done && waiting) { const w = waiting; waiting = null; w(e.data.msg); }
  };
  window.addEventListener('message', onMsg);
  let tmr = null;
  const area = (lang, key, rows) => {
    const w = el('label', 'uy-code');
    const t = el('textarea', 'uy-code__area');
    t.value = draft[key];
    t.rows = rows;
    t.spellcheck = false;
    t.setAttribute('autocapitalize', 'off');
    t.setAttribute('autocomplete', 'off');
    t.maxLength = 5000;
    t.addEventListener('input', () => {
      draft[key] = t.value;
      clearTimeout(tmr);
      if (key !== 'js') tmr = setTimeout(() => run(false, ''), 350);
    });
    t.addEventListener('keydown', (e) => {
      e.stopPropagation(); // o'yin tugmalari (WASD, F) ishlamasin
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = t.selectionStart;
        t.setRangeText('  ', s, t.selectionEnd, 'end');
        t.dispatchEvent(new Event('input'));
      }
    });
    w.append(el('small', `uy-code__lang uy-code__lang--${key}`, lang), t);
    return w;
  };
  const editors = el('div', 'uy-editors');
  editors.append(area('HTML', 'html', 5), area('CSS', 'css', 4), area('JavaScript', 'js', 4));
  const acts = el('div', 'bank-actions');
  const check = sm('check', 'Tekshirish', () => {
    out.className = 'uy-out';
    out.textContent = 'Tekshirilyapti…';
    const done = (msg) => {
      clearTimeout(timeout);
      if (msg) {
        st.msg = { kind: 'bad', text: `❌ ${msg}` };
        out.className = 'uy-out is-bad';
        out.textContent = st.msg.text;
        return;
      }
      C.api('/api/game/uy/code/done', { method: 'POST', body: { lesson: L.id, ...draft } }).then((x) => {
        if (x.economy) C.setEconomy(x.economy);
        d.done = x.done;
        st.msg = { kind: 'ok', text: x.first ? `🎉 To'g'ri! +${fmt(x.reward)} so'm` : "✅ To'g'ri! (bu dars uchun mukofot avval olingan)" };
        if (x.first) { C.sound.cash(); C.toast(st.msg.text, 'success'); }
        const next = d.lessons.findIndex((l) => !d.done.includes(l.id));
        const shown = st.i;
        if (next >= 0 && x.first) setTimeout(() => { if (C.sheetState() === st && st.i === shown) { st.i = next; st.msg = null; C.twRe(st); } }, 1600);
        C.twRe(st);
      }).catch((err) => { st.msg = { kind: 'bad', text: `❌ ${err.message}` }; C.twRe(st); });
    };
    waiting = done;
    const timeout = setTimeout(() => { if (waiting === done) { waiting = null; done("Tekshirib bo'lmadi — kodda xato yo'qmi?"); } }, 3000);
    run(true, CHECKS[L.id] || "return ''");
  });
  acts.append(sm('target', '▶ Ishga tushirish', () => { out.className = 'uy-out'; out.textContent = 'JavaScript ishga tushdi'; run(true, ''); }, false), check,
    sm('refresh', 'Boshidan', () => { st.drafts[L.id] = { html: L.html, css: L.css, js: L.js }; st.msg = null; C.twRe(st); }, false));
  body.append(editors, acts, out, frame,
    el('p', 'sheet-note', "Bu yerda faqat HTML, CSS va JavaScript o'rganamiz. Kodni o'zingiz yozing — har dars bir marta pul beradi."));
  run(false, '');
}

// =========================================================================== //
export function uyInit(ctx) {
  C = ctx;
  olamInit(ctx);
  hodisaInit(ctx);
  Object.assign(ctx.TW_VIEWS, { uyyard: yardView, uyrents: rentsView, uycode: codeView });
  Object.assign(ctx.TW_LOAD, {
    uyyard: (st) => C.api(`/api/game/uy/yard/${st.plot}`).then((d) => { st.data = d; C.twRe(st); }).catch(C.said),
    uyrents: (st) => C.api('/api/game/uy/rents').then((d) => { st.data = d; C.twRe(st); }).catch(C.said),
    uycode: (st) => C.api('/api/game/uy/code').then((d) => { st.data = d; C.twRe(st); }).catch(C.said),
  });
  // Dunyo yuklangach: maktab binosi va hovlilar
  const start = setInterval(() => {
    if (!C.world || !C.world.uy || !C.me) return;
    clearInterval(start);
    if (!schoolBuilt) buildSchool();
    refreshWorld();
    pollTimer = setInterval(() => { if (!document.hidden) refreshWorld(); }, 15000);
  }, 500);
  return { refreshWorld };
}
