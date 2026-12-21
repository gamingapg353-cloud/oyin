// Yo'l hayoti (game_yol.py bilan ishlaydi): mashina radiosi (4 ta kanal — musiqa shu yerda yasaladi),
// urilganda shikastlanish va ta'mirlash, parkovka chellenji, shahardagi 20 ta yashirin sandiq va ko'chadagi piyodalar.

let C = null;
let Y = null;              // world.yol
let st = { dmg: 0, chests: [], park_total: 0, park_today: 0, park_day_max: 10 };
let loaded = false;
const W = () => C && C.world;
const ME = () => C && C.me;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const inCar = () => { const m = ME(); return Boolean(m && m.car && !m.seat); };
const kmh = () => { const m = ME(); return m ? Math.hypot(m.vx || 0, m.vz || 0) * 0.15 : 0; };
const NO_DMG = ['skate', 'horse', 'carpet', 'bike'];

function setEcon(d) { if (d && d.economy) C.setEconomy(d.economy); }
function post(url, body) { return C.api(url, { method: 'POST', body }).then((d) => { setEcon(d); return d; }); }
async function load() {
  try { st = await C.api('/api/game/yol'); loaded = true; showChests(); paintHud(); } catch { /* keyingi safar */ }
}

// =====================================================================
//  HUD: radio, shikast, parkovka
// =====================================================================
const hud = { radio: null, rname: null, dmg: null, dfill: null, dnum: null, park: null, ptext: null };
function buildHud() {
  const box = C.el('div', 'yol-hud');
  hud.radio = C.el('button', 'yol-chip yol-radio');
  hud.radio.type = 'button';
  hud.radio.title = "Radio — kanalni almashtirish (B)";
  hud.rname = C.el('b', '', "Radio o'chiq");
  hud.radio.append(C.el('span', 'yol-chip__e', '📻'), hud.rname, C.el('kbd', '', 'B'));
  hud.radio.addEventListener('click', () => nextStation());
  hud.dmg = C.el('div', 'yol-chip yol-dmg');
  hud.dmg.title = "Mashina shikasti — Menyu → Yo'l: ta'mirlash";
  const bar = C.el('span', 'yol-dmg__bar');
  hud.dfill = C.el('i');
  bar.append(hud.dfill);
  hud.dnum = C.el('b', '', '0%');
  hud.dmg.append(C.el('span', 'yol-chip__e', '🔧'), bar, hud.dnum);
  hud.dmg.addEventListener('click', () => openYol());
  hud.park = C.el('div', 'yol-chip yol-park');
  hud.ptext = C.el('b', '', '');
  hud.park.append(C.el('span', 'yol-chip__e', '🅿️'), hud.ptext);
  box.append(hud.radio, hud.dmg, hud.park);
  document.body.append(box);
  paintHud();
}
function paintHud() {
  if (!hud.radio) return;
  const car = inCar();
  hud.radio.hidden = !car;
  hud.rname.textContent = R.st >= 0 ? STATIONS[R.st].name : "Radio o'chiq";
  hud.radio.classList.toggle('is-on', R.st >= 0);
  const d = Math.round(st.dmg || 0);
  hud.dmg.hidden = !car || d <= 0;
  hud.dfill.style.width = `${d}%`;
  hud.dnum.textContent = `${d}%`;
  hud.dmg.classList.toggle('is-bad', d >= 60);
  hud.park.hidden = !P;
}

// =====================================================================
//  📻 Radio: musiqa brauzerning o'zida yasaladi (hech qanday yozuv yuklanmaydi)
// =====================================================================
const STATIONS = [
  { name: 'Mahalla FM', bpm: 108, kind: 'pop' },
  { name: 'Chill FM', bpm: 76, kind: 'lofi' },
  { name: 'Tezlik FM', bpm: 128, kind: 'techno' },
  { name: 'Doira FM', bpm: 100, kind: 'doira' },
];
const R = { ac: null, out: null, noise: null, st: -1, want: -1, timer: null, next: 0, step: 0, seed: 1 };
const mf = (m) => 440 * 2 ** ((m - 69) / 12);
function audio() {
  if (R.ac) return R.ac;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  R.ac = new AC();
  R.out = R.ac.createGain();
  R.out.gain.value = 0;
  R.out.connect(R.ac.destination);
  const len = R.ac.sampleRate;
  R.noise = R.ac.createBuffer(1, len, R.ac.sampleRate);
  const ch = R.noise.getChannelData(0);
  for (let i = 0; i < len; i += 1) ch[i] = Math.random() * 2 - 1;
  return R.ac;
}
function muted() { try { return Boolean(C.sound && C.sound.isMuted && C.sound.isMuted()); } catch { return false; } }
function env(g, t, a, peak, dec) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
}
function tone(t, freq, type, dur, vol, cutoff = 0) {
  const o = R.ac.createOscillator();
  const g = R.ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  let node = o;
  if (cutoff) {
    const f = R.ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = cutoff;
    o.connect(f);
    node = f;
  }
  node.connect(g);
  g.connect(R.out);
  env(g, t, 0.01, vol, dur);
  o.start(t);
  o.stop(t + dur + 0.05);
}
function kick(t, vol = 0.9) {
  const o = R.ac.createOscillator();
  const g = R.ac.createGain();
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  o.connect(g);
  g.connect(R.out);
  env(g, t, 0.003, vol, 0.18);
  o.start(t);
  o.stop(t + 0.25);
}
function noise(t, hp, dur, vol, band = false) {
  const s = R.ac.createBufferSource();
  s.buffer = R.noise;
  const f = R.ac.createBiquadFilter();
  f.type = band ? 'bandpass' : 'highpass';
  f.frequency.value = hp;
  const g = R.ac.createGain();
  s.connect(f);
  f.connect(g);
  g.connect(R.out);
  env(g, t, 0.002, vol, dur);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.05);
}
function drum(t, f0, f1, dur, vol) { // doira «dum»
  const o = R.ac.createOscillator();
  const g = R.ac.createGain();
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  o.connect(g);
  g.connect(R.out);
  env(g, t, 0.002, vol, dur);
  o.start(t);
  o.stop(t + dur + 0.05);
}
function rnd() { R.seed = (R.seed * 16807) % 2147483647; return R.seed / 2147483647; }

// Kanallar: har 16-lik nota uchun nima chalinadi
const PROG = {
  pop: [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]],             // C G Am F
  lofi: [[50, 53, 57, 60], [43, 47, 50, 53], [48, 52, 55, 59], [45, 48, 52, 55]], // Dm7 G7 Cmaj7 Am7
  techno: [[45, 48, 52], [45, 48, 52], [41, 45, 48], [43, 47, 50]],
};
const HIJAZ = [62, 63, 66, 67, 69, 70, 72, 74];   // D hijoz pardasi
function playStep(t, s, kind, spb) {
  const bar = Math.floor(s / 16) % 4;
  const k = s % 16;
  if (kind === 'pop') {
    const ch = PROG.pop[bar];
    if (k % 4 === 0) kick(t, 0.7);
    if (k === 4 || k === 12) noise(t, 1800, 0.14, 0.35);
    if (k % 2 === 0) noise(t, 7000, 0.03, 0.12);
    if (k === 0) ch.forEach((m) => tone(t, mf(m + 12), 'triangle', spb * 15, 0.06));
    if (k % 4 === 0 || k === 6) tone(t, mf(ch[0] - 12), 'sawtooth', spb * 1.6, 0.16, 500);
    if (k % 2 === 0 && rnd() < 0.6) tone(t, mf(ch[Math.floor(rnd() * 3)] + 24), 'square', spb * 0.9, 0.035, 2600);
  } else if (kind === 'lofi') {
    const ch = PROG.lofi[bar];
    if (k === 0 || k === 7 || k === 10) kick(t, 0.55);
    if (k === 4 || k === 12) noise(t, 1200, 0.18, 0.18);
    if (k % 2 === 1) noise(t, 6000, 0.02, 0.05);
    noise(t, 3000, 0.01, rnd() < 0.15 ? 0.03 : 0.0001, true); // plastinka shitirlashi
    if (k === 0) ch.forEach((m) => tone(t, mf(m), 'sine', spb * 15, 0.07, 1400));
    if (k === 0 || k === 8) tone(t, mf(ch[0] - 12), 'triangle', spb * 6, 0.14, 400);
    if ((k === 2 || k === 6 || k === 11) && rnd() < 0.7) tone(t, mf(ch[Math.floor(rnd() * 4)] + 12), 'sine', spb * 3, 0.05);
  } else if (kind === 'techno') {
    const ch = PROG.techno[bar];
    if (k % 4 === 0) kick(t, 0.95);
    if (k % 4 === 2) noise(t, 8000, 0.05, 0.16);
    if (k === 4 || k === 12) noise(t, 2000, 0.1, 0.22);
    const bassNotes = [0, 0, 12, 0, 7, 0, 12, 10];
    if (k % 2 === 1) tone(t, mf(ch[0] - 12 + bassNotes[(k >> 1) % 8]), 'sawtooth', spb * 0.9, 0.13, 700 + 500 * Math.sin(s / 10));
    if (k % 4 === 3) tone(t, mf(ch[(k >> 2) % 3] + 24), 'square', spb * 0.5, 0.03, 3000);
  } else if (kind === 'doira') {
    // 6/8 usul: dum . tak tak dum tak
    const six = s % 12;
    if (six === 0 || six === 6) drum(t, 140, 70, 0.22, 0.8);
    if (six === 3 || six === 4 || six === 9 || six === 10) noise(t, 3200, 0.07, 0.28, true);
    if (six === 8) drum(t, 220, 150, 0.1, 0.35);
    if (s % 12 === 0) tone(t, mf(50), 'sawtooth', spb * 11, 0.07, 600); // dron (bo'g'iq ovoz)
    if (s % 2 === 0 && rnd() < 0.75) {
      R.mel = Math.max(0, Math.min(HIJAZ.length - 1, (R.mel || 0) + Math.floor(rnd() * 5) - 2));
      tone(t, mf(HIJAZ[R.mel]), 'triangle', spb * 1.8, 0.07, 2400);
    }
  }
}
function schedule() {
  if (!R.ac || R.st < 0) return;
  const S = STATIONS[R.st];
  const spb = 60 / S.bpm / 4; // 16-lik nota
  R.out.gain.setTargetAtTime(muted() ? 0 : 0.2, R.ac.currentTime, 0.1);
  while (R.next < R.ac.currentTime + 0.2) {
    playStep(R.next, R.step, S.kind, spb);
    R.next += spb;
    R.step += 1;
  }
}
function play(i) {
  if (!audio()) { C.toast("Bu brauzerda radio ishlamaydi", 'warn'); return; }
  R.ac.resume?.();
  R.st = i;
  R.step = 0;
  R.seed = 1000 + i * 77;
  R.next = R.ac.currentTime + 0.05;
  if (!R.timer) R.timer = setInterval(schedule, 40);
  paintHud();
}
function stopRadio() {
  R.st = -1;
  if (R.timer) { clearInterval(R.timer); R.timer = null; }
  if (R.out) R.out.gain.setTargetAtTime(0, R.ac.currentTime, 0.05);
  paintHud();
}
function nextStation() {
  if (!inCar()) { C.toast('📻 Radio mashinada ishlaydi — avval mashinaga o\'tiring', 'warn'); return; }
  const n = R.st + 1;
  if (n >= STATIONS.length) { R.want = -1; stopRadio(); C.toast("📻 Radio o'chdi"); return; }
  R.want = n;
  play(n);
  C.toast(`📻 ${STATIONS[n].name}${muted() ? " — ovoz o'chiq (🔈 tugmasi)" : ''}`);
}

// =====================================================================
//  💥 Shikastlanish
// =====================================================================
let lastHit = 0;
let pendingDmg = 0;
let dmgTimer = null;
let warned = 0;
function bump(power) {
  if (!audio() || muted()) return;
  R.ac.resume?.();
  const t = R.ac.currentTime;
  const was = R.out.gain.value;
  R.out.gain.setValueAtTime(Math.max(was, 0.25), t);
  noise(t, 400, 0.25, Math.min(0.6, 0.2 + power / 60), true);
  drum(t, 90, 40, 0.2, 0.5);
  if (R.st < 0) R.out.gain.setTargetAtTime(0, t + 0.35, 0.1);
}
export function yolHit(speedKmh) {
  if (!C || !inCar() || !loaded) return;
  const car = C.carInfo();
  if (!car || NO_DMG.includes(car.style)) return;
  const now = performance.now();
  if (speedKmh < 35 || now - lastHit < 1200) return;
  lastHit = now;
  const add = Math.min(35, Math.max(2, Math.round((speedKmh - 25) / 8)));
  const before = st.dmg || 0;
  st.dmg = Math.min(100, before + add);
  pendingDmg += add;
  bump(add);
  if (!dmgTimer) {
    dmgTimer = setTimeout(() => {
      const a = Math.min(35, pendingDmg);
      pendingDmg = 0;
      dmgTimer = null;
      post('/api/game/yol/dmg', { add: a }).then((d) => { st.dmg = d.dmg; paintHud(); }).catch(() => {});
    }, 400);
  }
  if (st.dmg >= 100 && before < 100) C.toast("🛑 Mashina buzildi — juda sekin yuradi. Menyu → Yo'l: ta'mirlash 🔧", 'warn');
  else if (st.dmg >= 60 && before < 60) C.toast('💨 Mashinadan tutun chiqyapti — avtoservisga boring', 'warn');
  else if (now - warned > 8000) { warned = now; C.toast(`💥 Urildingiz! Shikast ${st.dmg}% — ehtiyot bo'ling`); }
  paintHud();
}
export function yolSpeedK() {
  if (!C || !inCar()) return 1;
  const car = C.carInfo();
  if (!car || NO_DMG.includes(car.style)) return 1;
  const d = st.dmg || 0;
  return d >= 100 ? 0.35 : 1 - (d / 100) * 0.4;
}
// Tutun: shikast 60% dan oshsa
const puffs = [];
let puffAt = 0;
let puffGeo = null;
function smoke(dt) {
  const m = ME();
  const pn = performance.now();
  if (inCar() && (st.dmg || 0) >= 60 && pn - puffAt > 160 && puffs.length < 24) {
    puffAt = pn;
    if (!puffGeo) puffGeo = new C.THREE.SphereGeometry(7, 8, 6);
    const mt = new C.THREE.MeshBasicMaterial({ color: st.dmg >= 100 ? 0x1f2937 : 0x6b7280, transparent: true, opacity: 0.55, depthWrite: false });
    const s = new C.THREE.Mesh(puffGeo, mt);
    s.position.set(m.x + (Math.random() - 0.5) * 14, 22 + (m.h || 0), m.y + (Math.random() - 0.5) * 14);
    s.userData.t0 = pn;
    C.scene.add(s);
    puffs.push(s);
  }
  for (let i = puffs.length - 1; i >= 0; i -= 1) {
    const s = puffs[i];
    const k = (pn - s.userData.t0) / 1300;
    if (k >= 1) { C.scene.remove(s); s.material.dispose(); puffs.splice(i, 1); continue; }
    s.position.y += dt * 30;
    s.scale.setScalar(1 + k * 2.2);
    s.material.opacity = 0.55 * (1 - k);
  }
}
async function repair(where) {
  try {
    const d = await post('/api/game/yol/repair', { where });
    st.dmg = 0;
    C.sound?.cash?.();
    C.toast(d.text, 'success');
    paintHud();
    rerender();
  } catch (err) { C.toast(err.message, 'warn'); }
}

// =====================================================================
//  🅿️ Parkovka chellenji
// =====================================================================
let P = null;            // {x, y, ends, limit, hold, g}
function parkMarker(x, y) {
  const g = new C.THREE.Group();
  const yel = C.mat('#facc15', { emissive: '#facc15', emissiveIntensity: 0.6 });
  const W2 = 90;
  const H2 = 52;
  g.add(C.box(W2, 1.2, 4, yel, 0, 0.8, -H2 / 2), C.box(W2, 1.2, 4, yel, 0, 0.8, H2 / 2),
    C.box(4, 1.2, H2, yel, -W2 / 2, 0.8, 0), C.box(4, 1.2, H2, yel, W2 / 2, 0.8, 0));
  const fill = new C.THREE.Mesh(new C.THREE.PlaneGeometry(W2, H2),
    new C.THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.18, depthWrite: false }));
  fill.rotation.x = -Math.PI / 2;
  fill.position.y = 0.6;
  g.add(fill);
  g.add(C.cyl(2, 2, 60, C.mat('#64748b'), W2 / 2 + 10, 30, -H2 / 2, 8));
  g.add(C.box(22, 22, 3, C.mat('#2563eb', { emissive: '#1d4ed8', emissiveIntensity: 0.5 }), W2 / 2 + 10, 66, -H2 / 2));
  if (C.placeSign) g.add(C.placeSign('P', 22, 22, '#2563eb', W2 / 2 + 10, 66, -H2 / 2 + 2));
  g.position.set(x, 0, y);
  g.userData.fill = fill;
  C.scene.add(g);
  return g;
}
function clearPark() {
  if (P && P.g) { C.scene.remove(P.g); }
  P = null;
  paintHud();
}
async function startPark() {
  if (!inCar()) { C.toast("🅿️ Avval mashinaga o'tiring", 'warn'); return; }
  try {
    const d = await post('/api/game/yol/park/start', {});
    clearPark();
    P = { x: d.park.x, y: d.park.y, ends: performance.now() + d.park.limit * 1000, limit: d.park.limit, hold: 0, busy: false };
    P.g = parkMarker(P.x, P.y);
    C.setGuide(P.x, P.y, 'Parkovka joyi 🅿️');
    C.closeSheet();
    C.toast(`🅿️ ${d.park.limit} soniyada sariq to'rtburchakka yo'l bo'ylab to'g'ri qo'ying va to'xtang!`);
    paintHud();
  } catch (err) { C.toast(err.message, 'warn'); }
}
function parkStep(dt) {
  if (!P) return;
  const m = ME();
  const left = (P.ends - performance.now()) / 1000;
  if (left <= 0) { clearPark(); C.toast("⏰ Parkovka vaqti tugadi — yana urinib ko'ring (Menyu → Yo'l)", 'warn'); return; }
  const dx = Math.abs(m.x - P.x);
  const dy = Math.abs(m.y - P.y);
  const straight = Math.abs(Math.sin(m.dir || 0)) < 0.35;
  const inside = inCar() && dx < 24 && dy < 14;
  const ok = inside && straight && kmh() < 3;
  P.hold = ok ? P.hold + dt : 0;
  P.g.userData.fill.material.color.setHex(ok ? 0x22c55e : inside ? 0xf97316 : 0xfacc15);
  hud.ptext.textContent = ok ? 'Joyida! To\'xtab turing…' : inside && !straight ? "Mashinani to'g'rilang ↔" : inside ? "To'xtang 🛑" : `Parkovka: ${Math.ceil(left)} s`;
  if (P.hold > 0.8 && !P.busy) {
    P.busy = true;
    post('/api/game/yol/park/done', {}).then((d) => {
      clearPark();
      st.park_total = d.total;
      if (d.pay) C.sound?.cash?.();
      C.toast(d.text, 'success');
    }).catch((err) => { if (P) P.busy = false; P && (P.hold = 0); C.toast(err.message, 'warn'); });
  }
}

// =====================================================================
//  🗝️ 20 ta yashirin sandiq
// =====================================================================
const chestViews = new Map();
let chestGeo = null;
function chestMesh() {
  const g = new C.THREE.Group();
  const wood = C.mat('#92400e', { roughness: 0.8 });
  const gold = C.mat('#fbbf24', { metalness: 0.6, roughness: 0.3, emissive: '#b45309', emissiveIntensity: 0.3 });
  g.add(C.box(22, 13, 15, wood, 0, 6.5, 0));
  const lid = C.box(23, 5, 16, C.mat('#78350f'), 0, 15, 0);
  g.add(lid, C.box(3, 19, 16.4, gold, -6, 9, 0), C.box(3, 19, 16.4, gold, 6, 9, 0), C.box(4, 4, 1.5, gold, 0, 11, 8.3));
  g.userData.lid = lid;
  return g;
}
function showChests() {
  if (!Y || !C) return;
  const got = new Set(st.chests || []);
  Y.chests.forEach((c) => {
    const v = chestViews.get(c.i);
    if (got.has(c.i)) { if (v) { C.scene.remove(v); chestViews.delete(c.i); } return; }
    if (v) return;
    const g = chestMesh();
    g.position.set(c.x, 0, c.y);
    g.rotation.y = (c.i * 1.7) % Math.PI;
    g.visible = false;
    C.scene.add(g);
    chestViews.set(c.i, g);
  });
}
function chestStep() {
  const m = ME();
  const pn = performance.now();
  chestViews.forEach((g, i) => {
    const c = Y.chests[i];
    const d = dist(c, m);
    g.visible = d < 420;          // yashirin: faqat yaqinlashganda ko'rinadi
    if (g.visible && d < 160) g.position.y = Math.abs(Math.sin(pn / 300 + i)) * 2.5;
  });
}
function nearestChest() {
  const m = ME();
  const got = new Set(st.chests || []);
  let best = null;
  Y.chests.forEach((c) => { if (got.has(c.i)) return; const d = dist(c, m); if (!best || d < best.d) best = { c, d }; });
  return best;
}
function hintText() {
  const b = nearestChest();
  if (!b) return '🏆 Hamma sandiqlar topilgan!';
  const m = ME();
  const dx = b.c.x - m.x;
  const dy = b.c.y - m.y;
  const dirs = [];
  if (Math.abs(dy) > 150) dirs.push(dy < 0 ? 'xaritada yuqorida' : 'xaritada pastda');
  if (Math.abs(dx) > 150) dirs.push(dx > 0 ? "o'ng tomonda" : 'chap tomonda');
  const far = b.d < 300 ? '🔥 Juda issiq! Shu atrofda' : b.d < 900 ? '♨️ Issiq' : b.d < 2500 ? '🌤️ Iliq' : '❄️ Sovuq — uzoqda';
  return `${far}${dirs.length ? ` · ${dirs.join(', ')}` : ''} (~${Math.round(b.d / 10) * 10} qadam)`;
}
async function openChest(i) {
  try {
    const d = await post('/api/game/yol/chest', { i });
    st.chests = d.chests;
    C.sound?.cash?.();
    C.toast(d.text, 'success');
    const v = chestViews.get(i);
    if (v) {
      v.userData.lid.rotation.x = -1;
      setTimeout(() => { C.scene.remove(v); chestViews.delete(i); }, 900);
    }
  } catch (err) { C.toast(err.message, 'warn'); }
}

// =====================================================================
//  🚶 Ko'chadagi piyodalar
// =====================================================================
const peds = [];
const PED_N = 12;
const SHIRTS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316', '#14b8a6', '#ec4899'];
const PED_NAMES = ['Ali', 'Vali', 'Zarina', 'Sardor', 'Malika', 'Bobur', 'Dilnoza', 'Jasur', 'Nodira', 'Aziz', 'Madina', 'Otabek'];
function streetSpots() {
  return (W().plots || []).map((p) => ({ x: p.x + p.w / 2, y: p.gate === 'top' ? p.y - 45 : p.y + p.h + 45 }));
}
function buildPeds() {
  if (!C.makeHuman) return;
  const spots = streetSpots();
  const routes = [];
  spots.forEach((a, i) => {
    let best = null;
    spots.forEach((b, j) => {
      if (i === j || Math.abs(a.y - b.y) > 8) return;
      const d = Math.abs(a.x - b.x);
      if (d > 160 && d < 700 && (!best || d < best.d)) best = { b, d };
    });
    if (best) routes.push([a, best.b]);
  });
  if (!routes.length) return;
  for (let k = 0; k < PED_N; k += 1) {
    const [a, b] = routes[Math.floor((k * routes.length) / PED_N) % routes.length];
    const g = C.makeHuman(PED_NAMES[k], SHIRTS[k % SHIRTS.length]);
    g.scale.setScalar(0.95);
    C.scene.add(g);
    peds.push({ g, a: { x: a.x, y: a.y + 14 }, b: { x: b.x, y: b.y + 14 }, t: (k * 0.37) % 1, dir: k % 2 ? 1 : -1, wait: 0, speed: 38 + (k % 4) * 6, dodge: 0, off: 0 });
  }
}
let pedWarn = 0;
function pedStep(dt) {
  const m = ME();
  const pn = performance.now();
  const fast = inCar() && kmh() > 12;
  peds.forEach((p, k) => {
    const len = dist(p.a, p.b) || 1;
    const x0 = p.a.x + (p.b.x - p.a.x) * p.t;
    const y0 = p.a.y + (p.b.y - p.a.y) * p.t;
    const far = Math.hypot(x0 - m.x, y0 - m.y) > 2400;
    p.g.visible = !far;
    if (far) return;
    const U = p.g.userData;
    // Mashina yaqinlashsa — chetga sakraydi
    const dCar = Math.hypot(x0 - m.x, y0 + p.off - m.y);
    if (fast && dCar < 75 && !p.dodge) {
      p.dodge = pn;
      p.side = (y0 + p.off) >= m.y ? 1 : -1;
      if (pn - pedWarn > 15000) { pedWarn = pn; C.toast(["🚶 Ehtiyot bo'ling — piyoda!", "😱 «Voy! Sekinroq haydang!»", '🚸 Piyodalarga yo\'l bering'][k % 3]); }
    }
    let y = 0;
    if (p.dodge) {
      const q = (pn - p.dodge) / 450;
      if (q < 1) { p.off += p.side * dt * 110; y = Math.sin(q * Math.PI) * 14; } else p.dodge = 0;
    } else if (Math.abs(p.off) > 0.5) p.off -= Math.sign(p.off) * Math.min(Math.abs(p.off), dt * 25);
    let moving = false;
    if (p.wait > 0) p.wait -= dt;
    else if (!p.dodge) {
      p.t += (p.dir * p.speed * dt) / len;
      moving = true;
      if (p.t >= 1 || p.t <= 0) { p.t = Math.max(0, Math.min(1, p.t)); p.dir *= -1; p.wait = 1 + ((k * 7) % 3); }
    }
    p.g.position.set(x0, y, y0 + p.off);
    const vx = (p.b.x - p.a.x) * p.dir;
    const vy = (p.b.y - p.a.y) * p.dir;
    p.g.rotation.y = Math.atan2(vx, vy);
    const sw = moving ? Math.sin(pn / 140 + k) * 0.6 : 0;
    if (U.legL) { U.legL.rotation.x = sw; U.legR.rotation.x = -sw; U.armL.rotation.x = -sw * 0.8; U.armR.rotation.x = sw * 0.8; }
  });
}

// =====================================================================
//  Menyu oynasi: Yo'l
// =====================================================================
let sheet = null;
function rerender() { if (sheet) C.twRe(sheet); }
function openYol() {
  sheet = C.openTw('yol');
  load().then(rerender);
}
function yolView(body, s) {
  sheet = s;
  C.setHead('car', "🛣️ Yo'l", 'Radio, ta\'mir, parkovka, yashirin sandiqlar');
  const d = Math.round(st.dmg || 0);
  // Ta'mir
  const price = (where) => Math.round(d * (Y.repair_per || 90) * (where === 'road' ? (Y.road_k || 2) : 1));
  const rep = C.row2(`🔧 Mashina holati: ${d ? `${d}% shikast` : 'butun ✨'}`,
    d ? (d >= 100 ? 'Buzilgan — juda sekin yuradi' : `Tezlik ${Math.round((1 - (d / 100) * 0.4) * 100)}% ga tushgan`) : "Urilmasangiz — mashina doim yangidek");
  body.append(rep);
  if (d > 0) {
    const nearSrv = Y.service && dist(ME(), Y.service) < 260;
    const r1 = C.row2('Avtoservisda ta\'mirlash', nearSrv ? 'Siz avtoservisdasiz' : 'Poyga treki yonidagi avtoservisga boring');
    r1.append(nearSrv ? C.priceButton("Ta'mirlash", price('service'), () => repair('service'), 'btn--sm')
      : C.sm('navigation', "Yo'l", () => { C.setGuide(Y.service.x, Y.service.y, 'Avtoservis'); C.closeSheet(); }));
    const r2 = C.row2('👷 Ustani shu yerga chaqirish', '2 barobar qimmat, lekin hoziroq');
    r2.append(C.priceButton('Chaqirish', price('road'), () => repair('road'), 'btn--sm'));
    body.append(r1, r2);
  }
  // Parkovka
  const pk = C.row2('🅿️ Parkovka chellenji', `${Y.park_limit || 45} soniyada sariq joyga to'g'ri qo'yish · bugun ${st.park_today}/${st.park_day_max} mukofot · jami ${st.park_total}`);
  pk.append(C.sm('target', P ? 'Davom etyapti' : 'Boshlash', startPark));
  body.append(pk);
  // Sandiqlar
  const got = (st.chests || []).length;
  const ch = C.row2(`🗝️ Yashirin sandiqlar: ${got} / ${Y.chests.length}`,
    `Har biri +${C.formatNumber(Y.chest_pay)} so'm, hammasi — +${C.formatNumber(Y.chest_bonus)} bonus. Ko'cha chetlarida, faqat yaqinida ko'rinadi`);
  ch.append(C.sm('map-pin', 'Maslahat', () => C.toast(hintText()), false));
  body.append(ch);
  // Radio
  const rr = C.row2(`📻 Radio: ${R.st >= 0 ? STATIONS[R.st].name : "o'chiq"}`, "Mashinada B tugmasi — keyingi kanal");
  body.append(rr);
  const chips = C.el('div', 'yol-stations');
  STATIONS.forEach((S, i) => {
    const b = C.el('button', `btn btn--sm ${R.st === i ? 'btn--primary' : 'btn--ghost'}`, S.name);
    b.type = 'button';
    b.addEventListener('click', () => {
      if (!inCar()) { C.toast("📻 Radio mashinada ishlaydi", 'warn'); return; }
      R.want = i; play(i); rerender();
    });
    chips.append(b);
  });
  const off = C.el('button', 'btn btn--sm btn--ghost', "O'chirish");
  off.type = 'button';
  off.addEventListener('click', () => { R.want = -1; stopRadio(); rerender(); });
  chips.append(off);
  body.append(chips);
  body.append(C.el('p', 'sheet-note', "🚶 Ko'chalarda piyodalar yuradi — ularga yo'l bering. Tez yurib binoga urilsangiz, mashina shikastlanadi."));
  return s;
}

// =====================================================================
//  game.js bilan bog'lanish
// =====================================================================
export function yolSpot(car) {
  if (!C || !Y || !loaded) return null;
  if (!car) {
    const m = ME();
    for (const [i] of chestViews) {
      const c = Y.chests[i];
      if (dist(c, m) < 70) return { kind: 'fun', d: 0, text: '🗝️ Yashirin sandiqni ochish!', act: () => openChest(i) };
    }
  }
  return null;
}
export function yolMap(mark) {
  if (P) mark(P.x, P.y, '#facc15');
}
export function yolTiles(tile) {
  tile('car', "Yo'l: radio, ta'mir", "📻 Radio, 🔧 ta'mir, 🅿️ parkovka, 🗝️ 20 sandiq", openYol);
}
export function yolKey(code) {
  if (code === 'KeyB') { nextStation(); return true; }
  return false;
}
let wasCar = false;
let pollAt = 0;
export function yolFrame(dt) {
  if (!C || !ME()) return;
  if (!Y) {
    Y = W() && W().yol;
    if (!Y) return;
    buildHud();
    buildPeds();
    load();
  }
  const car = inCar();
  if (car !== wasCar) {
    wasCar = car;
    if (!car && R.st >= 0) stopRadio();
    if (car && R.want >= 0 && R.st < 0) play(R.want);
    paintHud();
  }
  const pn = performance.now();
  if (pn - pollAt > 60000) { pollAt = pn; load(); }
  if (R.out && R.st >= 0) R.out.gain.setTargetAtTime(muted() ? 0 : 0.2, R.ac.currentTime, 0.1);
  smoke(dt);
  parkStep(dt);
  if (loaded) chestStep();
  pedStep(dt);
}
export function yolInit(ctx) {
  C = ctx;
  ctx.TW_VIEWS.yol = yolView;
}
