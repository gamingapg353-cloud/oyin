// Mashinalar olami (game_mashina.py bilan): yong'in o'chirish, cho'l tepaliklari va Bagi sinovi,
// kuzovga stiker. Karvon-uyning ichi, dvigatel va eski mashinalar — game_ichki.js da.
import * as ichki from 'game-ichki';

let C = null, W = null;
const S = { olov: null, stiker: null, g: null, sinov: null, purk: null, tepa: [], rig: new Map(), nur: [] };
const fmt = (n) => C.formatNumber(n);
const post = (url, body, ok) => C.twPost(`/api/game/mashina/${url}`, body || {}, ok);
const uz = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// =====================================================================
//  Binolar: o't o'chirish idorasi, usta Karim ustaxonasi
// =====================================================================
function idora(ota) {
  const { THREE, box, mat, glow, placeSign } = C, g = new THREE.Group(), q = mat('#b91c1c', { roughness: 0.7 }), oq = mat('#f8fafc', { roughness: 0.6 });
  g.position.set(W.idora.x, 0, W.idora.y);
  g.add(box(210, 70, 96, q, 0, 35, -22), box(214, 6, 100, oq, 0, 72, -22), box(36, 120, 36, q, -84, 60, -44), box(40, 5, 40, oq, -84, 122, -44), box(26, 18, 37, mat('#fde68a', { emissive: '#fbbf24', emissiveIntensity: 0.5 }), -84, 104, -44));
  [-24, 32, 88].forEach((x) => { g.add(box(46, 48, 2, oq, x, 24, 27)); for (let i = 0; i < 5; i += 1) g.add(box(44, 1, 0.6, mat('#cbd5e1'), x, 8 + i * 9, 28.2)); g.add(box(40, 8, 0.6, mat('#7dd3fc', { roughness: 0.15 }), x, 38, 28.4)); });
  g.add(placeSign("🚒 O'T O'CHIRISH — 101", 180, 24, '#7f1d1d', 20, 62, 28.6), box(210, 1.4, 50, mat('#6b7280', { roughness: 0.95 }), 0, 0.7, 52));
  S.mayoq = [glow('#60a5fa', 1.6), glow('#ef4444', 1.6)]; S.mayoq.forEach((m, i) => g.add(box(10, 6, 10, m, i ? 100 : -6, 78, 20)));
  ota.add(g);
}
function usta(ota) {
  const { THREE, box, cyl, mat, placeSign, mesh } = C, g = new THREE.Group(), devor = mat('#8b95a1', { roughness: 0.85 }), sariq = mat('#f59e0b', { roughness: 0.6 }), zang = mat('#92552b', { roughness: 1 }), toq = mat('#1f2937', { roughness: 0.9 });
  g.position.set(W.usta.x, 0, W.usta.y);
  g.add(box(150, 66, 84, devor, -40, 33, -34), box(154, 6, 88, sariq, -40, 69, -34), box(60, 50, 2, toq, -70, 25, 9), box(50, 50, 2, toq, -8, 25, 9), box(240, 1.4, 166, mat('#5f6b78', { roughness: 0.98 }), 0, 0.7, 0));
  for (let i = 0; i < 6; i += 1) { g.add(box(60, 1.2, 1, sariq, -70, 8 + i * 8, 10.2)); }
  for (let i = 0; i < 4; i += 1) { const t = mesh(new THREE.TorusGeometry(9, 4, 10, 20), toq, 54, 5 + i * 7, -44); t.rotation.x = Math.PI / 2; g.add(t); }
  // Eski mashina qobig'i, bochkalar
  g.add(box(30, 12, 66, zang, 88, 12, -20), box(26, 11, 32, mat('#6b4a32', { roughness: 1 }), 88, 23, -24)); [[74, 2], [102, 2], [74, -42], [102, -42]].forEach(([x, z]) => { const t = cyl(6, 6, 5, toq, x, 6, z, 14); t.rotation.z = Math.PI / 2; g.add(t); });
  [['#2563eb', 50, 34], ['#dc2626', 64, 40], ['#16a34a', 54, 48]].forEach(([r, x, z]) => g.add(cyl(7, 7, 20, mat(r, { roughness: 0.6 }), x, 10, z, 16)));
  g.add(placeSign('🔧 USTA KARIM — dvigatel va eski mashinalar', 190, 22, '#b45309', -30, 84, 12));
  ota.add(g);
}
export const solids = () => (W ? [
  { x: W.idora.x - 106, y: W.idora.y - 72, w: 212, h: 99, top: 74 },
  { x: W.usta.x - 116, y: W.usta.y - 77, w: 152, h: 87, top: 72 }, { x: W.usta.x + 72, y: W.usta.y - 54, w: 32, h: 68, top: 24 },
] : []);

// =====================================================================
//  Cho'l tepaliklari: mashina tepaga chiqadi va tezlikda sakraydi
// =====================================================================
function tepalar() {
  const w = C.world().town, { desert: D, oasis: O, ruins: R } = w.world2, r = [];
  for (let i = 0; i < 18; i += 1) {                     // game.js dagi barxanlar bilan bir xil joylar
    const x = D.x + 100 + ((i * 337) % (D.w - 200)), y = D.y + 100 + ((i * 521) % (D.h - 200));
    if (x > O.x - 100 && x < O.x + O.w + 100 && y > O.y - 100 && y < O.y + O.h + 100) continue;
    if (x > R.x - 60 && x < R.x + R.w + 60 && y > R.y - 60 && y < R.y + R.h + 60) continue;
    r.push({ x, y });
  }
  S.tepa = r; S.D = D; S.B = w.beach || null;
}
function yer(x, y) {
  let h = 0;
  for (const t of S.tepa) { const k = 1 - ((x - t.x) / 144) ** 2 - ((y - t.y) / 90) ** 2; if (k > 0) h = Math.max(h, 31.5 * Math.sqrt(k)); }
  return h;
}
const ichida = (r, p, n = 0) => Boolean(r) && p.x > r.x - n && p.x < r.x + r.w + n && p.y > r.y - n && p.y < r.y + r.h + n;
const qumda = (p) => ichida(S.D, p) || ichida(S.B, p);
/** updateRig chaqiradi: cho'lda yerning balandligi (sakrash bilan) va qiyaligi. */
export function tepalik(rig, p, dt) {
  if (!S.D || !ichida(S.D, p, 60)) { if (rig.qum) { rig.qum = null; rig.holder.rotation.x = 0; } return 0; }
  const q = (rig.qum ||= { y: yer(p.x, p.y), v: 0, a: 0 }), g = yer(p.x, p.y), old = q.y;
  q.v -= 420 * dt;
  q.y += q.v * dt;
  if (q.y <= g) { q.y = g; q.v = p.car ? Math.min(260, Math.max(q.v, dt > 0 ? (g - old) / dt : 0)) : 0; q.havo = false; } else if (q.y > g + 4) q.havo = true;
  const f = 26, c = Math.sin(rig.heading), s = Math.cos(rig.heading), qiya = q.havo ? Math.max(-0.35, Math.min(0.35, -q.v / 700)) : -Math.atan2(yer(p.x + c * f, p.y + s * f) - yer(p.x - c * f, p.y - s * f), f * 2);
  q.a += ((p.car ? qiya : 0) - q.a) * Math.min(1, dt * 9);
  rig.holder.rotation.order = 'YXZ';
  rig.holder.rotation.x = q.a;
  return q.y;
}
/** Tezlikka ta'siri: Bagi qumda uchadi. */
export function tezlik(car) {
  if (!car || !W) return 1;
  let k = 1;
  if (car.id === 'bagi' && qumda(C.me())) k *= 1.35;
  return S.sinov && S.sinov.kut > 0 ? 0 : k;
}
export const stikerim = (id) => (S.stiker && C.me().car === id ? S.stiker : null);

// =====================================================================
//  Yong'in va suv
// =====================================================================
function olovYasa() {
  const { THREE, box, mat, cyl } = C, g = new THREE.Group(), som = mat('#c89b3c', { roughness: 1 }), yog = mat('#5b3a1e', { roughness: 1 });
  [[-16, 0], [14, 6], [0, -16]].forEach(([x, z], i) => { const t = cyl(11, 11, 22, som, x, 11, z, 16); t.rotation.z = Math.PI / 2; t.rotation.y = i; g.add(t); });
  g.add(box(46, 4, 6, yog, 0, 24, 2), box(6, 4, 40, yog, 6, 27, 0));
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
  S.dog = new THREE.CanvasTexture(c);
  const sp = (rang, add) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: S.dog, color: rang, transparent: true, depthWrite: false, fog: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); g.add(s); return s; };
  const alanga = Array.from({ length: 16 }, (_, i) => ({ s: sp(['#ff7a18', '#ffb52e', '#ff4d12'][i % 3], true), f: i / 16, x: Math.sin(i * 2.4) * 20, z: Math.cos(i * 2.4) * 16 }));
  const tutun = Array.from({ length: 12 }, (_, i) => ({ s: sp('#30343a', false), f: i / 12 }));
  const ust = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 420, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#ff7a18', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })); ust.position.y = 210; g.add(ust);
  g.visible = false;
  C.scene.add(g);
  S.ol = { g, alanga, tutun, ust };
  // Suv oqimi
  const n = 90; S.suv = new THREE.InstancedMesh(new THREE.SphereGeometry(1.5, 6, 5), new THREE.MeshStandardMaterial({ color: '#bfe9ff', emissive: '#4bb8f0', emissiveIntensity: 0.35, transparent: true, opacity: 0.75, roughness: 0.1 }), n);
  S.suv.frustumCulled = false; S.suv.visible = false; C.scene.add(S.suv);
}
function olovKadr(dt, now) {
  const o = S.olov, L = S.ol;
  if (!L) return;
  L.g.visible = Boolean(o);
  if (o) {
    const k = 0.35 + 0.65 * (o.hp / 100);
    L.g.position.set(o.x, 0, o.y);
    L.alanga.forEach((a) => { const t = (now * 0.0011 + a.f) % 1; a.s.position.set(a.x * (1 - t * 0.5) * k, 16 + t * 62 * k, a.z * (1 - t * 0.5) * k); a.s.scale.setScalar((34 - t * 24) * k + 4); a.s.material.opacity = (1 - t) * 0.95; });
    L.tutun.forEach((a) => { const t = (now * 0.00022 + a.f) % 1; a.s.position.set(Math.sin(a.f * 20) * 10 + t * 50, 60 + t * 260, 0); a.s.scale.setScalar(30 + t * 90); a.s.material.opacity = 0.5 * (1 - t) * k; });
    L.ust.material.opacity = uz(o, C.me()) > 320 ? 0.16 : 0;
  }
  // Oqim: to'pdan olovgacha yoy
  const manba = [];
  if (o) {
    if (S.purk && S.purk.oxiri > now) manba.push(C.me());
    if (S.ozgardi && now - S.ozgardi < 1500) C.others.forEach((p) => { if (p.car === 'otochar' && uz(p, o) < W.olov_r + 30) manba.push(p); });
  }
  S.suv.visible = manba.length > 0;
  if (!manba.length) return;
  const M = new C.THREE.Matrix4(), n = Math.floor(90 / manba.length);
  manba.forEach((p, j) => {
    const h = Math.PI / 2 - (p.dir || 0), mash = p.car === 'otochar', ax = p.x - Math.sin(h) * (mash ? 12 : 0), az = p.y - Math.cos(h) * (mash ? 12 : 0), ay = mash ? 52 : 26, tepa = mash ? 46 : 22;
    for (let i = 0; i < n; i += 1) { const t = (now * 0.0016 + i / n) % 1, y = ay + (14 - ay) * t + Math.sin(t * Math.PI) * tepa, s = 0.6 + t * 1.5, tar = t * t * 9; M.makeScale(s, s, s).setPosition(ax + (o.x - ax) * t + Math.sin(i * 7.3) * tar, y + Math.sin(i * 3.1) * tar * 0.6, az + (o.y - az) * t + Math.cos(i * 5.7) * tar); S.suv.setMatrixAt(j * n + i, M); }
  });
  for (let i = n * manba.length; i < 90; i += 1) S.suv.setMatrixAt(i, M.makeScale(0, 0, 0));
  S.suv.instanceMatrix.needsUpdate = true;
}
function purkash() {
  const o = S.olov, me = C.me(), now = performance.now();
  if (!o || (S.purk && S.purk.davom)) { if (S.purk) S.purk.davom = false; return; }
  const mash = me.car === 'otochar';
  S.purk = { davom: mash, oxiri: now + 900, id: o.id };
  zarba();
}
function zarba() {
  const o = S.olov, p = S.purk, mash = C.me().car === 'otochar';
  if (!o || !p || p.band) return;
  p.band = true; p.keyin = performance.now() + (mash ? 760 : 1650); p.oxiri = performance.now() + (mash ? 1100 : 900);
  C.sound.tok?.(160);
  C.api('/api/game/mashina/suv', { method: 'POST', body: { id: o.id } }).then((d) => {
    if (S.olov && S.olov.id === o.id && !d.kut) S.olov.hp = d.hp;
    if (d.ochdi) {
      S.olov = null; p.davom = false;
      if (d.economy) C.setEconomy(d.economy);
      C.sound.cash(); C.setGuide();
      C.toast(d.pul ? `🚒 Yong'in o'chirildi! +${fmt(d.pul)} so'm` : "🚒 Yong'in o'chirildi! Bugungi mukofotlar tugagan", 'success');
    }
  }).catch((e) => { p.davom = false; C.said(e); }).finally(() => { p.band = false; });
}

// Ko'k chaqmoqlar: o't o'chirish mashinasi chaqiruvda bo'lganda
function chaqmoq(now) {
  const { THREE } = C, me = C.me(), R = [[me.car, me.rig]];
  C.others.forEach((p) => R.push([p.car, p.rig]));
  R.forEach(([car, rig]) => {
    if (car !== 'otochar' || !rig || !rig.car) return;
    const u = rig.car.userData;
    if (!u.chaq) {
      u.chaq = [-1, 1].map((s) => { const x = new THREE.Sprite(new THREE.SpriteMaterial({ map: S.dog, color: '#3b82f6', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); x.position.set(s * 9.6, 48, 45.8); x.scale.setScalar(34); rig.car.add(x); return x; });
    }
    const t = Math.floor(now / 130) % 6, yon = Boolean(S.olov);
    u.chaq.forEach((x, i) => { x.visible = yon && (i ? t === 3 || t === 5 : t === 0 || t === 2); });
  });
}

// =====================================================================
//  Bagi sinovi
// =====================================================================
function darvozalar() {
  const { THREE, box, mat, glow, mesh, placeSign } = C, g = new THREE.Group(), B = W.barxan;
  S.darvoza = B.map((p, i) => {
    const k = B[(i + 1) % B.length], o = B[(i + B.length - 1) % B.length], d = new THREE.Group(), y = yer(p.x, p.y), m = glow('#f59e0b', 0.9), en = 86;
    d.position.set(p.x, 0, p.y); d.rotation.y = Math.atan2(k.x - o.x, k.y - o.y);
    [-1, 1].forEach((s) => { const a = p.x + Math.cos(d.rotation.y) * s * en, b = p.y - Math.sin(d.rotation.y) * s * en, h = yer(a, b); d.add(box(5, 70, 5, mat(i ? '#f8fafc' : '#dc2626', { roughness: 0.6 }), s * en, h + 35, 0)); const bay = mesh(new THREE.ConeGeometry(9, 22, 4), m, s * en, h + 78, 0); d.add(bay); });
    d.add(box(en * 2, 7, 2, i ? m : mat('#dc2626'), 0, y + 62, 0));
    g.add(d);
    return m;
  });
  g.add(placeSign("🏜️ BARXAN SINOVI — Bagi uchun", 210, 26, '#b45309', B[0].x, yer(B[0].x, B[0].y) + 92, B[0].y));
  C.scene.add(g);
}
function sinovBoshla() {
  post('barxan', { boshla: true }, () => { S.sinov = { i: 1, t0: performance.now() + 3000, kut: 3, band: false }; C.toast('Tayyorlaning… 3 soniyadan keyin boshlanadi'); sinovYol(); });
}
function sinovYol() { const p = W.barxan[S.sinov.i % W.barxan.length]; C.setGuide(p.x, p.y, S.sinov.i < W.barxan.length ? `${S.sinov.i}-darvoza` : 'Marra'); }
function sinovKadr(dt, now) {
  const s = S.sinov;
  S.darvoza?.forEach((m, i) => { const k = s && i === s.i % W.barxan.length; m.color.set(k ? '#22c55e' : '#f59e0b'); m.emissive?.set(k ? '#22c55e' : '#f59e0b'); });
  if (S.hud) S.hud.hidden = !s;
  if (!s) return;
  const t = (now - s.t0) / 1000;
  if (s.kut > 0) { const k = Math.ceil(-t); if (k !== s.kut) { s.kut = Math.max(0, k); (k > 0 ? C.sound.ding : C.sound.right)(); } }
  S.hud ||= document.body.appendChild(Object.assign(C.el('div', 'mx-hud'), { hidden: false }));
  S.hud.textContent = t < 0 ? `${Math.ceil(-t)}` : `⏱ ${t.toFixed(1)} s · ${Math.min(s.i, W.barxan.length)}/${W.barxan.length}`;
  const me = C.me(), p = W.barxan[s.i % W.barxan.length];
  if (me.car !== 'bagi' || t > 240 || !ichida(S.D, me, 400)) { S.sinov = null; C.setGuide(); C.toast("Sinov to'xtatildi"); return; }
  if (t > 0 && !s.band && uz(p, me) < W.barxan_r) {
    s.band = true;
    C.api('/api/game/mashina/barxan', { method: 'POST', body: {} }).then((d) => {
      if (d.tugadi) {
        S.sinov = null; C.setGuide(); C.setEconomy(d.economy); C.sound.cash();
        C.toast(`🏁 ${d.vaqt} soniya${d.eng ? ' — haftadagi eng yaxshi natijangiz' : ''}!${d.pul ? ` +${fmt(d.pul)} so'm` : ''}`, 'success');
        C.openTw('mxBarxan'); return;
      }
      s.i += 1; C.sound.ding(); sinovYol();
    }).catch((e) => { if (!/yaqinroq/.test(e.message || '')) { S.sinov = null; C.said(e); } }).finally(() => { setTimeout(() => { s.band = false; }, 120); });
  }
}

// =====================================================================
//  O'yin bilan bog'lanish
// =====================================================================
export function init(ctx) {
  C = ctx; W = C.world().mx;
  ichki.ichkiInit(ctx);
  if (!W || S.g) return;
  const g = S.g = new C.THREE.Group();
  idora(g); usta(g);
  C.scene.add(g);
  tepalar(); darvozalar(); olovYasa();
}
export const band = ichki.band, kadr = ichki.kadr, tugma = ichki.tugma;
export function sync(data) {
  if (!C) return;
  S.stiker = data.stiker || null;
  const o = data.olov || null, me = C.me();
  if (o && S.olov && o.id === S.olov.id && o.hp < S.olov.hp) S.ozgardi = performance.now();
  if (o && (!S.olov || S.olov.id !== o.id) && me.car === 'otochar') {
    C.sound.horn?.('otochar', 'siren');
    C.toast("🚒 Chaqiruv! Yong'in chiqdi, yashil yo'ldan boring", 'warn');
    C.setGuide(o.x, o.y, "Yong'in 🔥");
  }
  S.olov = o;
}
export function step(dt) {
  if (!S.g) return;
  const now = performance.now();
  const p = S.purk;
  if (p && p.davom && !p.band && now > p.keyin) { if (S.olov && S.olov.id === p.id && C.me().car === 'otochar' && uz(S.olov, C.me()) < W.olov_r - 8) zarba(); else p.davom = false; }
  olovKadr(dt, now); chaqmoq(now); sinovKadr(dt, now);
  if (S.mayoq) S.mayoq.forEach((m, k) => { m.emissiveIntensity = S.olov ? ((Math.floor(now / 260) % 2 === k) ? 2.4 : 0.2) : 0.5; });
}
export function spot(car) {
  if (!W) return null;
  const me = C.me(), F = (text, act) => ({ kind: 'fun', d: 1, text, act }), tik = Math.hypot(me.vx || 0, me.vz || 0) < 60;
  if (S.sinov) return null;
  if (S.olov && (!car || car.id === 'otochar') && uz(S.olov, me) < (car ? W.olov_r - 10 : W.chelak_r - 8)) return F(car ? (S.purk?.davom ? "Suvni to'xtatish" : 'Suv purkash 🚿') : 'Chelakda suv sepish 🪣', purkash);
  if (uz(W.idora, me) < 150) return F("O't o'chirish idorasi 🚒", () => C.openTw('mxIdora'));
  if (uz(W.usta, me) < 165) return F('Usta Karim ustaxonasi 🔧', () => C.openTw('mxUsta'));
  if (car && uz(W.barxan[0], me) < 130) return F(car.id === 'bagi' ? 'Barxan sinovini boshlash 🏁' : 'Barxan sinovi 🏜️', () => (car.id === 'bagi' ? sinovBoshla() : C.openTw('mxBarxan')));
  if (car && car.id === 'karvon' && tik) return F('Karvon-uyga kirish 🏕️', karvonga);
  return null;
}
function karvonga() {
  const m = [];
  C.others.forEach((p) => { if (p.seat && p.seat.driver === C.me().key) m.push(p.name); });
  ichki.karvon(m);
}

// =====================================================================
//  Oynalar
// =====================================================================
const yol = (p, nom) => C.actionBtn('navigation', `${nom}ga yo'l`, () => { C.setGuide(p.x, p.y, nom); C.closeSheet(); }, 'btn btn--primary btn--block');
function idoraView(body, st) {
  const { setHead, el, row2 } = C, d = st.data;
  setHead('flame', "🚒 O't o'chirish idorasi", 'Yong\'in chiqsa 101 ga qo\'ng\'iroq qilinadi');
  if (!d) return;
  body.append(el('p', 'sheet-note', `Qizil mashinada yursangiz, chaqiruv keladi: eski somon yoki yashik yonadi. Yaqin boring va suv purkang. Har yong'in ${fmt(d.pul)} so'm (bugun yana ${d.qoldi} ta). Yaqindagilar piyoda, chelak bilan yordam beradi.`),
    d.bor ? el('p', 'kitchen__ok', "Sizda o't o'chirish mashinasi bor. Unga o'tiring!") : el('p', 'sheet-note', `Mashina avtosalonda: ${fmt(d.narx)} so'm.`));
  if (!d.bor) body.append(yol(C.world().shop.door, 'Avtosalon'));
  body.append(el('h3', 'life-h3', 'Haftaning qahramonlari'));
  if (!d.top.length) body.append(el('p', 'sheet-note', "Bu hafta hali yong'in o'chirilmadi."));
  d.top.forEach((t, i) => body.append(row2(`${i + 1}. ${t.name}${t.men ? ' (siz)' : ''}`, `${t.n} ta yong'in`)));
}
function barxanView(body, st) {
  const { setHead, el, row2 } = C, d = st.data;
  setHead('trophy', '🏜️ Barxan sinovi', "Cho'lda 12 darvoza, faqat Bagi uchun");
  if (!d) return;
  body.append(el('p', 'sheet-note', `Bagi qumda uchib boradi va tepalikdan sakraydi. Har sinov ${fmt(d.pul)} so'm (bugun yana ${d.qoldi} ta). Haftaning eng tez uchtasiga ${d.yutuq.map(fmt).join(', ')} so'm.`));
  if (d.men) body.append(el('p', 'kitchen__ok', `Sizning eng yaxshi vaqtingiz: ${d.men} s`));
  body.append(d.bor ? yol(W.barxan[0], 'Start') : yol(C.world().shop.door, `Avtosalon (Bagi ${fmt(d.narx)} so'm)`), el('h3', 'life-h3', 'Shu hafta'));
  if (!d.top.length) body.append(el('p', 'sheet-note', 'Hali natija yo\'q. Birinchi bo\'ling!'));
  d.top.forEach((t, i) => body.append(row2(`${['🥇', '🥈', '🥉'][i] || `${i + 1}.`} ${t.name}${t.men ? ' (siz)' : ''}`, `${t.v.toFixed(2)} s`)));
}
function ustaView(body, st) {
  const { setHead, el, row2, sm, actionBtn } = C, d = st.data;
  setHead('hammer', '🔧 Usta Karim ustaxonasi', "Dvigatel yig'ish va eski mashinalarni tiklash");
  if (!d) return;
  if (!d.yaqin) body.append(yol(W.usta, 'Ustaxona'));
  body.append(el('h3', 'life-h3', "Dvigatel yig'ish"), el('p', 'sheet-note', `O'nta qismni navbati bilan qo'ying va dvigatel qanday ishlashini ko'ring. Mukofot ${fmt(d.dvig_pul)} so'm (bugun yana ${d.dvig_qoldi} ta). Ko'pi bilan 2 ta xato bo'lsa, dvigatel sizniki: mashinaga +5% tezlik.`));
  if (d.yaqin) body.append(actionBtn('hammer', "Yig'ishni boshlash", () => ichki.dvigatel(false, () => C.openTw('mxUsta')), 'btn btn--primary btn--block'));
  if (d.dvigatel) { body.append(el('p', 'kitchen__ok', `Tayyor dvigatellaringiz: ${d.dvigatel} ta. Qaysi mashinaga o'rnatamiz?`)); d.cars.filter((c) => !c.bor).forEach((c) => body.append(row2(c.name, 'tezligi +5%', sm('check', "O'rnatish", () => post('dvigatel', { ornat: c.id }, (x) => { C.toast(x.text, 'success'); C.loadTuning?.(); C.TW_LOAD_RE(st); }))))); }
  body.append(el('h3', 'life-h3', 'Eski mashinalar'), el('p', 'sheet-note', `Eski mashinani oling, tozalang, dvigateli, g'ildiragi va salonini tiklang, bo'yang va soting. Ish sifatli bo'lsa, qimmatroq ketadi. Siz ${d.tiklagan} ta tiklagansiz, bugun yana ${d.qoldi} ta olish mumkin.`));
  if (d.hozir) { body.append(row2(`🚗 ${d.hozir.n}`, d.hozir.tayyor ? 'Tayyor, sotish mumkin' : `${Object.keys(d.hozir.ishlar).filter((k) => k[0] !== '_').length}/5 ish bajarildi`, ...(d.yaqin ? [sm('hammer', 'Davom etish', () => ichki.eskiMashina(d))] : []))); return; }
  d.dokon.forEach((m) => body.append(row2(`${m.ochiq ? '🚗' : '🔒'} ${m.n}`, m.ochiq ? `${fmt(m.narx)} so'm, tiklansa ${fmt(m.qiymat)} so'mgacha` : `${m.kerak} ta mashina tiklagandan keyin`, ...(m.ochiq && d.yaqin && d.qoldi ? [sm('coins', 'Olish', () => post('usta', { ol: m.id }, (x) => { C.sound.cash(); ichki.eskiMashina(x); }))] : []))));
}

// ---------------- Stiker ----------------
const HOLAT = { yangi: '⏳ ustoz ko\'rmoqda', ok: '✔ hammaga ko\'rinadi' }, MOY = ['#ffffff', '#111827', '#dc2626', '#f59e0b', '#16a34a', '#0ea5e9', '#7c3aed', '#ec4899'];
function stikerView(body, st) {
  const { setHead, el, row2, sm } = C, d = st.data;
  setHead('brush', "🎨 Mashinaga stiker", 'Rasmingizni kuzovga yopishtiring');
  if (!d) return;
  const qayta = (x) => { st.data = x; C.twRe(st); };
  if (d.kut.length) {
    body.append(el('h3', 'life-h3', `Tekshirish kerak: ${d.kut.length} ta`));
    const g = el('div', 'mx-stikerlar');
    d.kut.forEach((k) => { const c = el('div', 'mx-stiker'), i = el('img'); i.src = `/api/game/mashina/stiker/${k.id}.img`; i.alt = `${k.kim} yasagan stiker`; const t = el('div', 'chips'); t.append(sm('check', 'Mumkin', () => post(`stiker/${k.id}`, { holat: 'ok' }, qayta)), sm('x', "Yo'q", () => post(`stiker/${k.id}`, { holat: 'rad' }, qayta), false)); c.append(i, el('strong', '', k.kim), t); g.append(c); });
    body.append(g);
  }
  st.car ||= d.cars.find((c) => c.id === C.me().car)?.id || d.cars[0]?.id;
  if (!d.cars.length) { body.append(el('p', 'sheet-note', 'Avval mashina oling, keyin unga stiker yopishtirasiz.')); return; }
  const s = el('select', 'input-plain'); s.setAttribute('aria-label', 'Mashina');
  d.cars.forEach((c) => { const o = el('option', '', c.name); o.value = c.id; o.selected = c.id === st.car; s.append(o); });
  s.addEventListener('change', () => { st.car = s.value; C.twRe(st); });
  body.append(el('p', 'sheet-note', `Yopishtirish ${fmt(d.narx)} so'm. Stikerni o'zingiz darrov ko'rasiz, boshqalar esa ustoz ko'rib chiqqandan keyin.`), s);
  if (d.stiker.length) {
    const g = el('div', 'mx-stikerlar');
    d.stiker.forEach((k) => {
      const c = el('div', 'mx-stiker'), i = el('img'), t = el('div', 'chips'), bor = d.yopiq[st.car] === k.id;
      i.src = `/api/game/mashina/stiker/${k.id}.img`; i.alt = 'Stikerim';
      t.append(bor ? sm('x', 'Yechish', () => post(`stiker/${k.id}`, { ol: st.car }, (x) => { S.stiker = null; qayta(x); }), false) : sm('check', 'Yopishtirish', () => post(`stiker/${k.id}`, { yop: st.car }, (x) => { C.sound.cash(); if (C.me().car === st.car) S.stiker = k.id; C.toast('🎨 Stiker yopishtirildi', 'success'); qayta(x); })),
        sm('trash', st.ochir === k.id ? 'Rostdanmi?' : "O'chirish", () => { if (st.ochir !== k.id) { st.ochir = k.id; C.twRe(st); return; } post(`stiker/${k.id}`, { ochir: true }, qayta); }, false));
      c.append(i, el('small', '', HOLAT[k.holat]), t); g.append(c);
    });
    body.append(el('h3', 'life-h3', `Stikerlarim (${d.stiker.length}/${d.joy})`), g);
  }
  if (d.stiker.length < d.joy) body.append(el('h3', 'life-h3', 'Yangi stiker'), muharrir(st));
}
function muharrir(st) {
  const { el, sm, actionBtn } = C, q = el('div', 'mx-muharrir'), c = (st.tuval ||= Object.assign(document.createElement('canvas'), { width: 512, height: 256 })), x = c.getContext('2d'), M = (st.moy ||= { r: '#dc2626', q: 14 });
  c.className = 'mx-tuval';
  const ranglar = el('div', 'ichki__ranglar');
  MOY.forEach((r) => { const b = el('button', `ichki__rang${M.r === r ? ' is-on' : ''}`); b.type = 'button'; b.style.background = r; b.setAttribute('aria-label', `Rang ${r}`); b.addEventListener('click', () => { M.r = r; ranglar.querySelectorAll('.is-on').forEach((n) => n.classList.remove('is-on')); b.classList.add('is-on'); }); ranglar.append(b); });
  let old = null;
  const joy = (e) => { const r = c.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 512, ((e.clientY - r.top) / r.height) * 256]; };
  c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); old = joy(e); c.onpointermove(e); };
  c.onpointermove = (e) => { if (!old) return; const n = joy(e); x.strokeStyle = M.r; x.lineWidth = M.q; x.lineCap = 'round'; x.beginPath(); x.moveTo(...old); x.lineTo(n[0] + 0.01, n[1]); x.stroke(); old = n; st.chizdi = true; };
  c.onpointerup = c.onpointercancel = () => { old = null; };
  const qalin = el('input'); Object.assign(qalin, { type: 'range', min: 4, max: 60, value: M.q }); qalin.setAttribute('aria-label', "Mo'yqalam qalinligi"); qalin.addEventListener('input', () => { M.q = Number(qalin.value); });
  const matn = el('input', 'input-plain'); Object.assign(matn, { placeholder: 'Yozuv (masalan: 777)', maxLength: 14, value: st.matn || '' }); matn.setAttribute('aria-label', 'Yozuv'); matn.addEventListener('input', () => { st.matn = matn.value; });
  const fayl = el('input'); Object.assign(fayl, { type: 'file', accept: 'image/*', hidden: true });
  fayl.addEventListener('change', async () => {
    const f = fayl.files[0]; if (!f) return;
    try { const b = await createImageBitmap(f), k = Math.max(512 / b.width, 256 / b.height); x.clearRect(0, 0, 512, 256); x.drawImage(b, (512 - b.width * k) / 2, (256 - b.height * k) / 2, b.width * k, b.height * k); st.chizdi = true; } catch { C.toast('Bu rasm ochilmadi', 'warn'); }
  });
  const t = el('div', 'chips');
  t.append(sm('image', 'Rasm yuklash', () => fayl.click(), false), sm('plus', "Yozuvni qo'yish", () => {
    const m = (st.matn || '').trim(); if (!m) { matn.focus(); return; }
    let px = 170; do { px -= 6; x.font = `900 ${px}px Arial, sans-serif`; } while (x.measureText(m).width > 470 && px > 24);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = px / 7; x.strokeStyle = M.r === '#111827' ? '#ffffff' : '#111827'; x.strokeText(m, 256, 134); x.fillStyle = M.r; x.fillText(m, 256, 134); st.chizdi = true;
  }, false), sm('trash', 'Tozalash', () => { x.clearRect(0, 0, 512, 256); st.chizdi = false; }, false));
  q.append(c, ranglar, qalin, matn, fayl, t, actionBtn('check', 'Tayyor', () => {
    if (!st.chizdi) { C.toast('Avval chizing, yozing yoki rasm yuklang', 'warn'); return; }
    const k = Object.assign(document.createElement('canvas'), { width: 384, height: 192 }); k.getContext('2d').drawImage(c, 0, 0, 384, 192);
    let rasm = k.toDataURL('image/png');
    if (rasm.length > 118000) { const o = Object.assign(document.createElement('canvas'), { width: 384, height: 192 }), y = o.getContext('2d'); y.fillStyle = '#ffffff'; y.fillRect(0, 0, 384, 192); y.drawImage(k, 0, 0); rasm = o.toDataURL('image/jpeg', 0.85); }
    post('stiker', { rasm }, (d) => { C.toast(d.text, 'success'); x.clearRect(0, 0, 512, 256); st.chizdi = false; C.TW_LOAD_RE(st); });
  }, 'btn btn--primary btn--block'));
  return q;
}
function hub(body) {
  const { setHead, row2, sm } = C;
  setHead('car', 'Mashinalar olami 🚗', "Yangi mashinalar va ular bilan qilinadigan ishlar");
  const o = (v) => sm('navigation', 'Ochish', () => C.openTw(v));
  body.append(row2("🎨 Mashinaga stiker", "O'z rasmingizni chizing yoki yuklang", o('mxStiker')), row2('🔧 Usta Karim ustaxonasi', "Dvigatel yig'ish, eski mashinalarni tiklab sotish", o('mxUsta')),
    row2("🚒 O't o'chirish idorasi", 'Chaqiruvga boring, suv purkang', o('mxIdora')), row2('🏜️ Barxan sinovi', "Bagi bilan cho'lda", o('mxBarxan')),
    row2('🏕️ Karvon-uy', "Karvon-uyda to'xtab, F bosing: ichida uxlaysiz, choy damlaysiz"), row2("🚌 Ipak yo'li avtobusi, 🏎️ Lochin Sport", 'Avtosalonda sotiladi', sm('navigation', "Yo'l", () => { const p = C.world().shop.door; C.setGuide(p.x, p.y, 'Avtosalon'); C.closeSheet(); })));
}
const yukla = (u) => (st) => C.twLoad(st, `/api/game/mashina/${u}`);
export const TW_LOAD = { mxIdora: yukla('idora'), mxBarxan: yukla('barxan'), mxUsta: yukla('usta'), mxStiker: yukla('stiker') };
export const TW_VIEWS = { mxHub: hub, mxIdora: idoraView, mxBarxan: barxanView, mxUsta: ustaView, mxStiker: stikerView };
export const joylar = () => [["🔧 Usta Karim ustaxonasi", "Dvigatel yig'ish, eski mashinalarni tiklash", () => C.openTw('mxUsta')], ["🏜️ Barxan sinovi", "Cho'lda, Bagi uchun", () => C.openTw('mxBarxan')]];
export const kafel = (tile) => tile('car', 'Mashinalar olami 🚗', "Stiker, ustaxona, yong'in, barxan", () => C.openTw('mxHub'));
export const sinov = { S, ichki };
