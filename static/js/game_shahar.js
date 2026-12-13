// Shahar hayoti (game_shahar.py bilan ishlaydi): oshxona, shahar byudjeti va hokim bezaklari, Qorbobo,
// savdo, sovg'a, yomg'irdagi ko'lmaklar va qor to'pi sachrashi. game.js init(ctx) orqali o'z yordamchilarini beradi.

let C = null;                 // game.js dan kelgan yordamchilar
const S = {
  ny: false, trades: 0, decorKey: '', decorGroup: null, nyGroup: null,
  puddles: [], puddleAt: null, splashes: [], built: false, tradesSeen: 0,
};

const W = () => C && C.world().shahar;
const fmt = (n) => C.formatNumber(n);

// ---------------- Qurish ----------------
export function init(ctx) {
  C = ctx;
  const w = W();
  if (!w || S.built) return;
  S.built = true;
  const { THREE, scene, mesh, box, cyl, mat, glow, placeSign, makeLabel } = C;
  const g = new THREE.Group();
  // 🍲 Oshxona rastasi (sahna va kinoteatr orasida)
  const K = w.kitchen;
  const kz = K.y - 45;
  g.add(box(90, 44, 46, mat('#b45309', { roughness: 0.8 }), K.x, 22, kz),
    box(96, 4, 50, mat('#fde68a'), K.x, 46, kz),
    box(104, 6, 64, mat('#dc2626'), K.x, 92, kz + 6));
  [[-48, -26], [48, -26], [-48, 34], [48, 34]].forEach(([a, b]) => g.add(cyl(2, 2, 90, mat('#78350f'), K.x + a, 45, kz + b, 6)));
  const pot = cyl(12, 10, 12, mat('#374151', { metalness: 0.5, roughness: 0.4 }), K.x - 20, 54, kz, 14);
  g.add(pot, mesh(new THREE.SphereGeometry(6, 10, 8), mat('#f59e0b'), K.x + 20, 52, kz));
  g.add(placeSign('🍲 OSHXONA', 150, 26, '#b45309', K.x, 120, kz + 10));
  // 🏛️ Byudjet taxtasi
  const B = w.board;
  g.add(placeSign('🏛️ SHAHAR BYUDJETI', 220, 30, '#1d4ed8', B.x, 60, B.y));
  scene.add(g);
  // 🎄 Yangi yil: archa va Qorbobo (faqat bayramda ko'rinadi)
  const ny = new THREE.Group();
  const T = w.tree;
  ny.add(cyl(6, 8, 30, mat('#78350f'), T.x, 15, T.y, 8));
  [[70, 70, 40], [56, 60, 90], [40, 50, 132], [24, 40, 168]].forEach(([r, h, y]) => ny.add(mesh(new THREE.ConeGeometry(r, h, 12), mat('#166534'), T.x, y, T.y)));
  ny.add(mesh(new THREE.OctahedronGeometry(10), glow('#facc15', 1.6), T.x, 196, T.y));
  const colors = ['#ef4444', '#3b82f6', '#f59e0b', '#a855f7', '#22c55e', '#f8fafc'];
  for (let i = 0; i < 26; i += 1) {
    const yy = 50 + (i % 13) * 10;
    const rr = Math.max(8, 62 - (yy - 40) * 0.38);
    const a = i * 2.4;
    ny.add(mesh(new THREE.SphereGeometry(3.6, 8, 6), glow(colors[i % colors.length], 0.9), T.x + Math.cos(a) * rr, yy, T.y + Math.sin(a) * rr));
  }
  const Q = w.qorbobo;
  const qb = C.makeHuman('qorbobo', '#dc2626');
  qb.position.set(Q.x, 0, Q.y);
  qb.add(box(12, 12, 4, mat('#f8fafc'), 0, 50, 6));          // soqol
  qb.add(mesh(new THREE.ConeGeometry(8, 14, 10), mat('#dc2626'), 0, 74, 0));  // qalpoq
  const bag = mesh(new THREE.SphereGeometry(11, 10, 8), mat('#a16207'), -14, 38, -6);
  qb.add(bag);
  const ql = makeLabel("🎅 Qorbobo — sovg'a (F)", 'rgba(185,28,28,.92)');
  ql.position.set(Q.x, 96, Q.y);
  ny.add(qb, ql, placeSign('🎄 YANGI YIL BILAN!', 200, 28, '#b91c1c', T.x, 230, T.y + 20));
  ny.visible = false;
  scene.add(ny);
  S.nyGroup = ny;
  // Ko'lmaklar (yomg'irda)
  const pm = new THREE.MeshBasicMaterial({ color: '#475569', transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < 48; i += 1) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(1, 18), pm);
    p.rotation.x = -Math.PI / 2;
    p.position.y = 1.4;
    p.renderOrder = 2;
    p.visible = false;
    p.userData = { r: 18 + Math.random() * 26, ph: Math.random() * 6 };
    p.scale.set(p.userData.r, p.userData.r * (0.6 + Math.random() * 0.4), 1);
    scene.add(p);
    S.puddles.push(p);
  }
  S.puddleMat = pm;
  buildWave2();
}

function buildDecor(list) {
  const key = list.map((d) => `${d.id}${d.kind}`).join(',');
  if (key === S.decorKey) return;
  S.decorKey = key;
  const { THREE, scene, mesh, box, cyl, mat } = C;
  if (S.decorGroup) { scene.remove(S.decorGroup); C.dispose(S.decorGroup); }
  const g = new THREE.Group();
  const lamp = C.lampMat() || mat('#fff7d6');
  list.forEach((d) => {
    if (d.kind === 'fonar') g.add(cyl(1.8, 2.6, 70, mat('#1f2937', { metalness: 0.5 }), d.x, 35, d.y, 8), mesh(new THREE.SphereGeometry(6, 12, 10), lamp, d.x, 72, d.y));
    else if (d.kind === 'gul') {
      g.add(cyl(18, 20, 6, mat('#78350f'), d.x, 3, d.y, 16));
      ['#ef4444', '#f472b6', '#facc15', '#a855f7', '#f97316'].forEach((c, i) => g.add(mesh(new THREE.SphereGeometry(4, 8, 6), mat(c), d.x + Math.cos(i * 1.26) * 10, 9, d.y + Math.sin(i * 1.26) * 10)));
    } else if (d.kind === 'skameyka') g.add(box(40, 4, 14, mat('#92400e'), d.x, 12, d.y), box(40, 12, 3, mat('#92400e'), d.x, 20, d.y - 7), box(3, 10, 12, mat('#1f2937'), d.x - 16, 5, d.y), box(3, 10, 12, mat('#1f2937'), d.x + 16, 5, d.y));
    else if (d.kind === 'daraxt') g.add(cyl(4, 6, 40, mat('#78350f'), d.x, 20, d.y, 8), mesh(new THREE.SphereGeometry(24, 12, 10), mat('#16a34a'), d.x, 56, d.y));
  });
  scene.add(g);
  S.decorGroup = g;
}

// ---------------- Sinxron ----------------
export function sync(d, all = {}) {
  if (C && MF.view) mfSync(all.shf);
  if (C && all.shy) yolSync(all.shy);
  if (!d || !C) return;
  S.ny = Boolean(d.ny);
  if (S.nyGroup) S.nyGroup.visible = S.ny;
  if (d.decor) buildDecor(d.decor);
  if (d.trades > S.tradesSeen) C.toast(`🤝 Sizga ${d.trades} ta savdo taklifi bor — Menyu → Shahar → Savdo`, 'success');
  S.tradesSeen = d.trades || 0;
  S.trades = d.trades || 0;
}

// ---------------- Har kadr ----------------
export function step(dt, now) {
  if (!C || !S.built) return;
  const me = C.me();
  if (!me) return;
  mfStep(dt);
  // Ko'lmaklar: yomg'ir/bo'ronda paydo bo'ladi, quyosh chiqsa asta quriydi
  const wt = C.weather();
  const wet = (wt.kind === 'rain' || wt.kind === 'storm') ? wt.level : 0;
  S.wet = Math.max(wet, (S.wet || 0) - dt / 60);
  const on = S.wet > 0.05;
  if (on && (!S.puddleAt || Math.hypot(S.puddleAt.x - me.x, S.puddleAt.y - me.y) > 900)) {
    S.puddleAt = { x: me.x, y: me.y };
    S.puddles.forEach((p) => {
      const a = Math.random() * Math.PI * 2;
      const r = 60 + Math.random() * 700;
      p.position.x = me.x + Math.cos(a) * r;
      p.position.z = me.y + Math.sin(a) * r;
      p.rotation.z = Math.random() * Math.PI;
    });
  }
  if (S.puddleMat) S.puddleMat.opacity = Math.min(0.55, S.wet * 0.55);
  S.puddles.forEach((p) => {
    p.visible = on;
    if (on && wet > 0.3) {   // yomg'ir tomchilaridan mayda to'lqin
      const k = 1 + Math.sin(now / 260 + p.userData.ph) * 0.04;
      p.scale.x = p.userData.r * k;
    }
  });
  // Qor to'pi sachrashlari
  for (let i = S.splashes.length - 1; i >= 0; i -= 1) {
    const s = S.splashes[i];
    s.t += dt;
    s.parts.forEach((p) => {
      p.userData.v.y -= 260 * dt;
      p.position.addScaledVector(p.userData.v, dt);
      if (p.position.y < 1) p.position.y = 1;
    });
    s.ring.scale.setScalar(1 + s.t * 10);
    s.ring.material.opacity = Math.max(0, 0.8 - s.t * 1.6);
    if (s.t > 0.7) {
      C.scene.remove(s.g);
      C.dispose(s.g);
      S.splashes.splice(i, 1);
    }
  }
}

// Qor to'pi tekkan joyda oq uchqunlar (zarar yo'q — faqat effekt)
export function snowSplash(x, y, z = 40) {
  if (!C) return;
  const { THREE, scene } = C;
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const parts = [];
  for (let i = 0; i < 12; i += 1) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(1.8, 6, 4), m);
    p.position.set(x, z, y);
    const a = Math.random() * Math.PI * 2;
    p.userData.v = new THREE.Vector3(Math.cos(a) * (40 + Math.random() * 60), 60 + Math.random() * 90, Math.sin(a) * (40 + Math.random() * 60));
    g.add(p);
    parts.push(p);
  }
  const ring = new THREE.Mesh(new THREE.RingGeometry(3, 5, 20), new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
  ring.position.set(x, z, y);
  ring.lookAt(x, z + 100, y);
  g.add(ring);
  scene.add(g);
  S.splashes.push({ g, parts, ring, t: 0 });
}

// ---------------- F tugmasi ----------------
export function spot(car) {
  const w = W();
  if (!w || car) return null;
  if (C.twNear(w.kiosk, 110)) return { kind: 'fun', d: 1, text: '📰 Bugungi gazeta', act: () => C.openTw('shGazeta') };
  const P = w.pitch;
  if (Math.abs(C.me().x - P.x - P.w / 2) < P.w / 2 + 70 && Math.abs(C.me().y - P.y - P.h / 2) < P.h / 2 + 70) {
    const s = MF.state;
    if (!s || !s.mine) return { kind: 'fun', d: 1, text: "⚽ Mini-futbol — jamoaga qo'shilish", act: () => C.openTw('shFutbol') };
    if (s.phase !== 'play') return { kind: 'fun', d: 1, text: "⚽ Mini-futbol — o'yinni boshlash", act: () => C.openTw('shFutbol') };
  }
  if (C.twNear(w.kitchen, 130)) return { kind: 'fun', d: 1, text: "🍲 Oshxona: palov, somsa, lag'mon pishirish", act: () => C.openTw('shKitchen') };
  if (S.ny && C.twNear(w.qorbobo, 150)) return { kind: 'fun', d: 0, text: "🎅 Qorbobo — bugungi sovg'ani olish", act: qorbobo };
  if (C.twNear(w.board, 120)) return { kind: 'fun', d: 1, text: '🏛️ Shahar byudjeti', act: () => C.openTw('shBudget') };
  return null;
}

function qorbobo() {
  C.twPost('/api/game/shahar/qorbobo', {}, (d) => { C.sound.cash(); C.toast(d.msg, 'success'); });
}

function guide(pt, label) {
  C.setGuide(pt.x, pt.y, label);
  C.closeSheet();
}

// ---------------- Oynalar (sheet) ----------------
// ---------------- 2-to'lqin: gazeta kioski va mini-futbol maydoni ----------------
const MF = { view: null, ball: { x: 0, y: 0, vx: 0, vy: 0 }, state: null, kickAt: 0, goal: null, hud: null };

function buildWave2() {
  const w = W();
  const { THREE, scene, mesh, box, cyl, mat, flat, placeSign } = C;
  const g = new THREE.Group();
  // 📰 Gazeta kioski
  const K = w.kiosk;
  const kz = K.y - 40;
  g.add(box(60, 50, 40, mat('#1e40af', { roughness: 0.7 }), K.x, 25, kz), box(70, 5, 48, mat('#f8fafc'), K.x, 52, kz),
    box(50, 26, 2, mat('#fef3c7'), K.x, 30, kz + 21));
  for (let i = 0; i < 4; i += 1) g.add(box(10, 13, 1, mat(['#f8fafc', '#e2e8f0', '#fde68a', '#fecaca'][i]), K.x - 18 + i * 12, 34, kz + 22.5));
  g.add(placeSign('📰 GAZETA', 120, 24, '#1e3a8a', K.x, 84, kz + 4));
  // ⚽ Mini-futbol maydoni
  const P = w.pitch;
  const cx = P.x + P.w / 2;
  const cz = P.y + P.h / 2;
  const white = mat('#f8fafc');
  g.add(flat(P.w + 60, P.h + 60, mat('#15803d', { roughness: 1 }), cx, cz, 0.5), flat(P.w, P.h, mat('#22c55e', { roughness: 1 }), cx, cz, 0.6));
  [[P.w, 3, cx, P.y], [P.w, 3, cx, P.y + P.h], [3, P.h, P.x, cz], [3, P.h, P.x + P.w, cz], [3, P.h, cx, cz]].forEach(([a, b, x, z]) => g.add(flat(a, b, white, x, z, 0.8)));
  const ring = new THREE.Mesh(new THREE.RingGeometry(28, 31, 32), white);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(cx, 0.8, cz);
  g.add(ring);
  [P.x - 12, P.x + P.w + 12].forEach((gx, i) => {
    const d = i ? 12 : -12;
    [-1, 1].forEach((s) => g.add(cyl(2, 2, 34, white, gx, 17, cz + s * w.goal / 2, 8)));
    g.add(box(3, 3, w.goal, white, gx, 34, cz), box(24, 30, w.goal, new THREE.MeshBasicMaterial({ color: '#e2e8f0', transparent: true, opacity: 0.25, depthWrite: false }), gx + d / 2, 17, cz));
  });
  g.add(placeSign('⚽ MINI-FUTBOL · 1×1 / 2×2', 260, 30, '#15803d', cx, 70, P.y - 30));
  scene.add(g);
  MF.ball.x = cx;
  MF.ball.y = cz;
  MF.view = mesh(new THREE.SphereGeometry(7, 14, 10), mat('#f8fafc'), cx, 7, cz);
  scene.add(MF.view);
}

function mfSync(s) {
  if (!s) { MF.state = null; return; }
  const prev = MF.state;
  MF.state = s;
  const b = s.ball;
  if (performance.now() - MF.kickAt > 500 && Math.hypot(b.x - MF.ball.x, b.y - MF.ball.y) > 6) Object.assign(MF.ball, b);
  else if (!b.vx && !b.vy && !MF.ball.vx && !MF.ball.vy) Object.assign(MF.ball, b);
  if (prev && s.goal > prev.goal) {
    C.sound.cash();
    C.toast(`⚽ GOL! ${s.goal_by || ''} · Ko'klar ${s.score[0]} : ${s.score[1]} Qizillar`, 'success');
  }
  if (prev && prev.phase === 'play' && s.phase === 'wait' && prev.mine) C.toast("⚽ O'yin tugadi! Natija gazetada 📰", 'success');
}

function mfStep(dt) {
  if (!MF.view) return;
  const w = W();
  const P = w.pitch;
  const b = MF.ball;
  const cz = P.y + P.h / 2;
  if (b.vx || b.vy) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    const k = Math.exp(-1.3 * dt);
    b.vx *= k;
    b.vy *= k;
    if (b.x < P.x || b.x > P.x + P.w) {
      if (Math.abs(b.y - cz) < w.goal / 2) { b.x = Math.min(Math.max(b.x, P.x - 18), P.x + P.w + 18); b.vx *= 0.3; } else { b.x = Math.min(Math.max(b.x, P.x), P.x + P.w); b.vx = -b.vx * 0.7; }
    }
    if (b.y < P.y || b.y > P.y + P.h) { b.y = Math.min(Math.max(b.y, P.y), P.y + P.h); b.vy = -b.vy * 0.7; }
    if (Math.hypot(b.vx, b.vy) < 4) { b.vx = 0; b.vy = 0; }
    MF.view.rotation.x += (b.vy * dt) / 7;
    MF.view.rotation.z -= (b.vx * dt) / 7;
  }
  MF.view.position.set(b.x, 7, b.y);
  const me = C.me();
  const near = me && Math.hypot(me.x - P.x - P.w / 2, me.y - cz) < 400;
  // O'yinchi yurib to'pga tegsa — tepadi (o'yin paytida faqat jamoadagilar)
  const s = MF.state;
  const canKick = !s || s.phase !== 'play' || s.mine;
  if (near && canKick && me.moving && !me.car && me.h < 20 && performance.now() - MF.kickAt > 400 && Math.hypot(b.x - me.x, b.y - me.y) < 26) mfKick(me);
  mfHud(near);
}

async function mfKick(me) {
  const b = MF.ball;
  MF.kickAt = performance.now();
  let dx = b.x - me.x;
  let dy = b.y - me.y;
  const l0 = Math.hypot(dx, dy) || 1;
  dx = dx / l0 + Math.cos(me.dir) * 0.7;
  dy = dy / l0 + Math.sin(me.dir) * 0.7;
  const l = Math.hypot(dx, dy) || 1;
  b.vx = (dx / l) * 420;
  b.vy = (dy / l) * 420;
  try {
    const d = await C.api('/api/game/shahar/futbol/kick', { method: 'POST', body: { dx, dy } });
    mfSync(d.mf);
  } catch (err) { /* uzoqda bo'lsa — server to'pni o'z joyiga qaytaradi */ }
}

function mfHud(near) {
  const s = MF.state;
  if (!MF.hud) {
    MF.hud = C.el('div', 'town-hud shahar-mf');
    MF.hud.style.top = '120px';
    document.body.append(MF.hud);
  }
  const show = near && s;
  MF.hud.hidden = !show;
  if (!show) return;
  const t = s.phase === 'play' ? ` · ${Math.floor(s.left / 60)}:${String(s.left % 60).padStart(2, '0')}` : ' · kutish';
  const text = `⚽ Ko'klar ${s.score[0]} : ${s.score[1]} Qizillar${t}`;
  if (MF.hud.textContent !== text) MF.hud.textContent = text;
}

function forecast() {
  const out = [];
  const now = Date.now();
  for (let i = 0; i < 4; i += 1) {
    const k = C.weatherAt(now + i * C.WEATHER_MS);
    out.push(`${i ? `+${i * 5} daq` : 'Hozir'}: ${{ clear: '☀️', rain: '🌧️', snow: '❄️', storm: '⛈️' }[k] || ''} ${C.WEATHER[k].name}`);
  }
  return out;
}

export const TW_LOAD = {
  shBudget: (st) => C.twLoad(st, '/api/game/shahar/budget'),
  shKitchen: (st) => C.twLoad(st, '/api/game/shahar/kitchen'),
  shGazeta: (st) => C.twLoad(st, '/api/game/shahar/gazeta', (d) => d.gazeta),
  shTrade: (st) => C.twLoad(st, '/api/game/shahar/trade'),
  shStory: (st) => C.twLoad(st, '/api/game/shahar/story'),
  shBadges: (st) => C.twLoad(st, '/api/game/shahar/badges'),
  shGift: (st) => C.twLoad(st, '/api/game/shahar/trade'),
};

const pickSel = (list, label) => {
  const s = C.el('select', 'input-plain');
  s.append(Object.assign(C.el('option', '', label), { value: '' }));
  list.forEach(([v, t]) => { const o = C.el('option', '', t); o.value = v; s.append(o); });
  return s;
};
const numIn = (ph) => {
  const i = C.el('input', 'input-plain');
  i.type = 'number';
  i.min = '0';
  i.placeholder = ph;
  return i;
};

export const TW_VIEWS = {

  shStory(body, st) {
    const { el, setHead, row2, sm, actionBtn } = C;
    const d = st.data;
    setHead('book', "📖 Hikoya yo'li", d ? levelText(d.level) : 'Yuklanmoqda…');
    if (!d) return;
    body.append(levelBar(d.level));
    const s = d.story;
    if (s.cur) {
      const c = s.cur;
      body.append(el('h3', 'life-h3', `${c.icon} ${c.n}-bob: ${c.title}`), el('p', 'sheet-note', c.intro));
      c.steps.forEach((x) => {
        const done = x.have >= x.need;
        const btn = !done && x.guide ? sm('navigation', "Yo'l", () => guide(x.guide, x.guide.label)) : el('span', '', done ? '✅' : '');
        body.append(row2(`${done ? '✅' : '⬜'} ${x.text}`, x.need > 1 ? `${x.have}/${x.need}` : (done ? 'Bajarildi' : 'Hali emas'), btn));
      });
      body.append(el('p', 'kitchen__ok', `🎁 Sovg'a: ${fmt(c.prize)} so'm va ${c.xp} XP`));
      if (c.ready) {
        body.append(actionBtn('gift', "Sovg'ani olish va keyingi bob", () => C.twPost('/api/game/shahar/story/claim', {}, (r) => {
          C.sound.cash();
          C.toast(`🎁 +${fmt(r.prize)} so'm, +${r.xp} XP!`, 'success');
          Y.hide = 0;
          C.TW_LOAD_RE(st);
        }), 'btn btn--primary btn--block'));
      }
    } else {
      body.append(el('p', 'kitchen__ok', "👑 Siz hikoyani oxirigacha bosib o'tdingiz — shahar afsonasisiz! Endi kunlik vazifalar va nishonlar sizni kutmoqda."));
    }
    body.append(el('h3', 'life-h3', 'Boblar'));
    s.chapters.forEach((c) => body.append(row2(`${c.done ? '✅' : c.n === s.chapter + 1 ? '▶️' : '🔒'} ${c.n}. ${c.icon} ${c.title}`, c.done ? 'Tugadi' : c.n === s.chapter + 1 ? 'Hozirgi bob' : 'Yopiq')));
    body.append(el('p', 'sheet-note', `Unvonlar: ${d.level.titles.map((t) => `${t.lv}-daraja — ${t.title}`).join(' · ')}`));
  },

  shBadges(body, st) {
    const { el, setHead } = C;
    const d = st.data;
    setHead('trophy', '🏅 Yutuqlar devori', d ? `${d.got} / ${d.total} nishon · ${levelText(d.level)}` : 'Yuklanmoqda…');
    if (!d) return;
    if (d.friends.length) {
      body.append(el('h3', 'life-h3', "👫 Do'stlarim"));
      body.append(el('p', 'sheet-note', d.friends.map((f) => `${f.name} — ⭐${f.lv}, ${f.badges} ta nishon`).join(' · ')));
    } else {
      body.append(el('p', 'sheet-note', "Do'st orttirsangiz, ular qaysi nishonlarni olganini shu yerda ko'rasiz (Telefon → Do'stlar)."));
    }
    const COL = ['#b45309', '#64748b', '#ca8a04', '#0891b2'];
    d.groups.forEach((g) => {
      const box = el('div', 'sh-badge');
      box.style.cssText = 'margin:8px 0;padding:8px 10px;border-radius:12px;background:rgba(148,163,184,.12)';
      box.append(el('div', 'kitchen__dish', `${g.icon} ${g.name} · ${fmt(g.value)}`));
      const row = el('div', '');
      row.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:6px';
      g.tiers.forEach((t, i) => {
        const chip = el('span', '', `${t.got ? g.icon : '🔒'} ${t.tier}`);
        chip.title = `${t.desc}${t.friends.length ? ` — do'stlar: ${t.friends.join(', ')}` : ''}`;
        chip.style.cssText = `padding:3px 9px;border-radius:999px;font-size:12px;font-weight:700;${t.got ? `background:${COL[i]};color:#fff` : 'background:rgba(100,116,139,.18);color:#64748b'}`;
        row.append(chip);
      });
      box.append(row);
      const next = g.tiers.find((t) => !t.got);
      const who = [...new Set(g.tiers.flatMap((t) => t.friends))];
      box.append(el('p', 'sheet-note', `${next ? `Keyingisi: ${next.desc}` : 'Hammasi olingan! 💎'}${who.length ? ` · 👫 ${who.join(', ')}` : ''}`));
      body.append(box);
    });
  },

  shGazeta(body, st) {
    const { el, setHead, row2 } = C;
    const d = st.data;
    setHead('book', '📰 Mahalla tongi', d ? `№${d.issue} · ${d.date}` : 'Yuklanmoqda…');
    if (!d) return;
    const h = (t) => body.append(el('h3', 'life-h3', t));
    h('🌦️ Ob-havo');
    body.append(el('p', 'sheet-note', forecast().join(' · ')));
    h("💰 Eng boy o'yinchilar");
    if (!d.richest.length) body.append(el('p', 'sheet-note', "Hali hech kim yo'q"));
    d.richest.forEach((r, i) => body.append(row2(`${['🥇', '🥈', '🥉'][i]} ${r.name}`, `${fmt(r.wealth)} so'm boylik`)));
    h('🗞️ Kunning yangiliklari');
    if (!d.news.length) body.append(el('p', 'sheet-note', "Bugun shahar tinch. Birinchi yangilikni siz yarating!"));
    d.news.forEach((n) => body.append(row2(`${n.icon} ${n.text}`, n.time)));
    h('🏛️ Shahar byudjeti');
    body.append(el('p', 'sheet-note', `Byudjetda ${fmt(d.budget.balance)} so'm, so'nggi 24 soatda +${fmt(d.budget.today_in)} so'm tushdi. Bosh maydonda ${d.budget.decor} ta bezak.`));
    h('🗳️ Saylov');
    const e = d.election;
    body.append(el('p', 'sheet-note', `${e.mayor ? `Hokim: 👑 ${e.mayor}. ` : "Hozircha hokim yo'q. "}Bu hafta ${e.candidates} ta nomzod${e.leader ? `, oldinda ${e.leader.name} (${e.leader.votes} ovoz)` : ''}.`));
    if (d.futbol) body.append(el('p', 'sheet-note', `⚽ Bugun ${d.futbol} ta mini-futbol o'yini bo'ldi.`));
    h('💡 Kun maslahati');
    body.append(el('p', 'kitchen__ok', d.tip));
  },

  shFutbol(body, st) {
    const { el, setHead, actionBtn, api } = C;
    setHead('target', '⚽ Mini-futbol', "1 ga 1 yoki 2 ga 2 · 2 daqiqa yoki 5 gol · g'oliblarga 3 000 so'm (kuniga 3 marta)");
    const s = MF.state;
    const post = async (action, b = {}) => {
      try { mfSync((await api(`/api/game/shahar/futbol/${action}`, { method: 'POST', body: b })).mf); } catch (err) { C.said(err); }
      C.twRe(st);
    };
    if (!s) { body.append(el('p', 'sheet-note', 'Maydonga yaqin keling…')); return; }
    const team = (t, name) => `${name}: ${s.teams[t].map((p) => p.name).join(', ') || "bo'sh"} (${s.teams[t].length}/2)`;
    body.append(el('p', 'kitchen__dish', `Ko'klar ${s.score[0]} : ${s.score[1]} Qizillar`),
      el('p', 'sheet-note', team('A', '🔵 Ko\'klar')), el('p', 'sheet-note', team('B', '🔴 Qizillar')));
    if (s.phase === 'play') { body.append(el('p', 'sheet-note', `O'yin ketyapti — ${s.left} soniya qoldi. To'pga yugurib tegsangiz, tepasiz!`)); return; }
    body.append(actionBtn('users', "Ko'klarga qo'shilish", () => post('join', { team: 'A' }), `btn ${s.mine === 'A' ? 'btn--ghost' : 'btn--primary'} btn--block`),
      actionBtn('users', "Qizillarga qo'shilish", () => post('join', { team: 'B' }), `btn ${s.mine === 'B' ? 'btn--ghost' : 'btn--primary'} btn--block`));
    if (s.mine) body.append(actionBtn('target', "O'yinni boshlash", () => { post('start'); C.closeSheet(); }, 'btn btn--primary btn--block'),
      actionBtn('x', 'Jamoadan chiqish', () => post('leave'), 'btn btn--ghost btn--block'));
    body.append(el('p', 'sheet-note', "Jamoalar teng bo'lishi kerak. Ko'klar chap darvozani, Qizillar o'ng darvozani himoya qiladi."));
  },
  shHub(body) {
    const { el, setHead, row2, sm } = C;
    const w = W();
    setHead('building', "🏙️ Shahar hayoti", "Ish, byudjet, savdo va sovg'alar");
    const y = Y.state;
    body.append(
      row2(`📖 Hikoya yo'li${y && y.story ? ` · ${y.story.n}-bob` : ''}`, y && y.story ? y.story.title : "Hamma boblar tugagan 👑", sm('book', 'Ochish', () => C.openTw('shStory'))),
      row2('🏅 Yutuqlar devori', "100 ta nishon — do'stlaringiz nimalarni olgan?", sm('trophy', 'Ochish', () => C.openTw('shBadges'))),
      row2('✅ Kunlik vazifalar', "Har kuni 3 ta vazifa + bonus, XP ham beradi", sm('check', 'Ochish', C.openDaily)),
    );
    body.append(
      row2("🍲 Oshxona", "Palov, somsa, lag'mon — tartib bilan pishiring", sm('navigation', "Yo'l", () => guide(w.kitchen, 'Oshxona'))),
      row2('📮 Pochtachi', "Posilkalarni uylarga yetkazing (kuniga 20 ta)", sm('send', 'Boshlash', () => C.startJob('post'))),
      row2('📰 Gazeta', "Bugungi yangiliklar, eng boylar, ob-havo", sm('book', "O'qish", () => C.openTw('shGazeta'))),
      row2('🗳️ Hokim saylovi', "Har hafta: nomzod bo'ling yoki ovoz bering", sm('vote', 'Ochish', C.openElection)),
      row2('⚽ Mini-futbol', "1 ga 1 yoki 2 ga 2 — shahar g'arbida", sm('navigation', "Yo'l", () => guide({ x: w.pitch.x + w.pitch.w / 2, y: w.pitch.y + w.pitch.h + 40 }, 'Mini-futbol'))),
      row2("🏛️ Shahar byudjeti", "Soliq, jarima va hadyalar — hokim bezak quradi", sm('coins', 'Ochish', () => C.openTw('shBudget'))),
      row2('🏦 Bank', "Omonat (har soat o'sadi) va kredit", sm('coins', 'Ochish', C.openBank)),
      row2("🎁 Sovg'a", "Do'stga pul yoki narsa jo'nating", sm('gift', 'Ochish', () => C.openTw('shGift'))),
      row2(`🤝 Savdo${S.trades ? ` (${S.trades})` : ''}`, "Narsa almashish — ikkalangiz tasdiqlaysiz", sm('users', 'Ochish', () => C.openTw('shTrade'))),
    );
    if (S.ny) body.append(row2('🎅 Qorbobo', "Bosh maydondagi archa yonida — kuniga bitta sovg'a", sm('navigation', "Yo'l", () => guide(w.qorbobo, 'Qorbobo'))));
    else body.append(el('p', 'sheet-note', "🎄 15-dekabrdan 15-yanvargacha bosh maydonga Qorbobo keladi."));
  },

  shBudget(body, st) {
    const { el, setHead, row2, sm, actionBtn, twPost, twRe } = C;
    const d = st.data;
    setHead('coins', '🏛️ Shahar byudjeti', d ? `Hokim: ${d.mayor || "hali saylanmagan"}` : '');
    if (!d) return;
    body.append(el('p', 'kitchen__dish', `💰 ${fmt(d.budget.balance)} so'm`),
      el('p', 'sheet-note', `So'nggi 24 soatda tushum: ${fmt(d.today_in)} so'm. Siz bugun ${fmt(d.my_tax)} so'm soliq to'ladingiz. `
        + `Oshxonadan ${Math.round(d.tax_rate * 100)}% soliq, savdodagi puldan ${Math.round(d.gift_fee * 100)}% yig'im, jarimalar va hadyalar byudjetga tushadi.`));
    if (d.am_mayor) {
      body.append(el('h3', 'life-h3', `Hokim sifatida qurish (bo'sh joy: ${d.spots_left})`));
      Object.entries(d.catalog).forEach(([k, c]) => body.append(row2(`${c.icon} ${c.name}`, `${fmt(c.price)} so'm — bosh maydonga`,
        sm('hammer', 'Qurish', () => twPost('/api/game/shahar/decor', { kind: k }, (x) => { C.sound.cash(); C.toast(`${c.icon} ${c.name} o'rnatildi!`, 'success'); st.data = x; twRe(st); }), d.budget.balance >= c.price))));
    } else body.append(el('p', 'sheet-note', "Byudjetni faqat hokim sarflaydi: ko'cha chiroqlari, gulzor, skameyka va daraxtlar quradi."));
    const inp = numIn("Hadya summasi (so'm)");
    body.append(el('h3', 'life-h3', "Shaharga hadya qilish"), inp, actionBtn('gift', 'Hadya qilish', () => {
      const amount = Math.floor(Number(inp.value));
      twPost('/api/game/shahar/donate', { amount }, () => { C.toast(`Rahmat! Shahar byudjetiga ${fmt(amount)} so'm qo'shildi 🏛️`, 'success'); C.TW_LOAD_RE(st); });
    }, 'btn btn--ghost btn--block'));
    if (d.decor.length) body.append(el('p', 'sheet-note', `Bosh maydonda: ${d.decor.map((x) => d.catalog[x.kind] ? d.catalog[x.kind].icon : '').join(' ')}`));
    if (d.ledger.length) {
      body.append(el('h3', 'life-h3', "So'nggi yozuvlar"));
      d.ledger.forEach((l) => body.append(row2(`${l.amount > 0 ? '+' : ''}${fmt(l.amount)} so'm · ${l.kind}`, `${l.who ? `${l.who} — ` : ''}${l.note}`)));
    }
  },

  shKitchen(body, st) {
    const { el, setHead, actionBtn, api, sound } = C;
    const d = st.data;
    setHead('coffee', "🍲 Oshxona", "Masalliqlarni retsept tartibida bosing — tez bo'lsangiz 1.5 barobar");
    if (!d) return;
    const start = async () => {
      try {
        const r = await api('/api/game/shahar/kitchen/order', { method: 'POST' });
        Object.assign(st, { order: r.order, ings: r.ingredients, fast: r.fast, picked: [], result: null });
      } catch (err) { st.result = { ok: false, msg: err.message }; st.order = null; }
      C.twRe(st);
    };
    body.append(el('p', 'sheet-note', `Bugun: ${d.done}/${d.cap} buyurtma · har biri ${fmt(d.pay)} so'm (tez bo'lsa ko'proq). 5% soliq shahar byudjetiga.`));
    if (!st.order) {
      if (st.result) body.append(el('p', 'kitchen__bad', st.result.msg));
      body.append(actionBtn('coffee', 'Buyurtma olish', start, 'btn btn--primary btn--block'));
      return;
    }
    const o = st.order;
    body.append(el('p', 'kitchen__dish', `${o.icon} ${o.name}`), el('p', 'sheet-note', `Retsept: ${o.recipe.join(' → ')}`));
    const plate = el('div', 'kitchen__plate');
    st.picked.forEach((x) => plate.append(el('span', 'chip', x)));
    if (!st.picked.length) plate.append(el('small', '', 'Birinchi masalliqni bosing…'));
    body.append(plate);
    if (st.result) {
      body.append(el('p', st.result.ok ? 'kitchen__ok' : 'kitchen__bad', st.result.msg), actionBtn('refresh', 'Keyingi buyurtma', start, 'btn btn--primary btn--block'));
      return;
    }
    const grid = el('div', 'kitchen__grid');
    st.ings.forEach((ing) => {
      const b = el('button', 'btn btn--ghost', ing);
      b.type = 'button';
      b.addEventListener('click', async () => {
        st.picked.push(ing);
        if (st.picked.length >= o.recipe.length) {
          try {
            const r = await api('/api/game/shahar/kitchen/serve', { method: 'POST', body: { id: o.id, items: st.picked } });
            st.result = r;
            if (r.economy) C.setEconomy(r.economy);
            if (r.ok) { sound.cash(); d.done = r.done; } else sound.ding();
          } catch (err) { st.result = { ok: false, msg: err.message }; }
        }
        C.twRe(st);
      });
      grid.append(b);
    });
    body.append(grid, actionBtn('refresh', 'Qaytadan', () => { st.picked = []; C.twRe(st); }, 'btn btn--ghost btn--block'));
  },

  shGift(body, st) {
    const { el, setHead, actionBtn, api } = C;
    const d = st.data;
    setHead('gift', "🎁 Do'stga sovg'a", "Pul yoki narsa jo'nating — do'stingizga xabar boradi");
    if (!d) return;
    const who = pickSel(d.people.map((p) => [p.key, p.name]), 'Kimga?');
    const amt = numIn("Pul (so'm)");
    body.append(who, el('h3', 'life-h3', '💰 Pul'), amt, actionBtn('coins', "Pul jo'natish", async () => {
      if (!who.value) { C.toast('Kimga jo\'natasiz?', 'warn'); return; }
      try {
        const r = await api('/api/game/give', { method: 'POST', body: { to: who.value, amount: Math.floor(Number(amt.value)) } });
        C.setEconomy(r.economy);
        C.sound.cash();
        C.toast(`🎁 ${r.to}ga ${fmt(r.amount)} so'm jo'natildi!`, 'success');
      } catch (err) { C.said(err); }
    }, 'btn btn--primary btn--block'));
    const items = Object.entries(d.items).filter(([k]) => d.catalog[k]);
    const it = pickSel(items.map(([k, n]) => [k, `${d.catalog[k].icon} ${d.catalog[k].name} (${n})`]), items.length ? 'Narsani tanlang' : "Sizda narsa yo'q");
    body.append(el('h3', 'life-h3', '📦 Narsa'), it, actionBtn('gift', "Narsa jo'natish", async () => {
      if (!who.value || !it.value) { C.toast('Kimga va nimani?', 'warn'); return; }
      try {
        await api('/api/game/mail', { method: 'POST', body: { to: who.value, text: "🎁 Sizga sovg'a!", item: it.value } });
        C.sound.cash();
        C.toast("🎁 Sovg'a pochta orqali jo'natildi!", 'success');
        C.TW_LOAD_RE(st);
      } catch (err) { C.said(err); }
    }, 'btn btn--ghost btn--block'),
    el('p', 'sheet-note', "Chegaralar: kuniga 100 000 so'mgacha va 10 martagacha pul sovg'asi. Mashina yoki uy sovg'asi — Odamlar ro'yxatidan."));
  },

  shTrade(body, st) {
    const { el, setHead, row2, sm, twPost, twRe, actionBtn } = C;
    const d = st.data;
    setHead('users', '🤝 Savdo', "Narsa almashish: siz taklif qilasiz, do'stingiz rozi bo'lsa — almashinadi");
    if (!d) return;
    const done = (x) => { if (x.msg) { C.sound.cash(); C.toast(x.msg, 'success'); } Object.assign(st.data, x); twRe(st); };
    if (d.incoming.length) {
      body.append(el('h3', 'life-h3', 'Sizga takliflar'));
      d.incoming.forEach((t) => body.append(row2(`${t.from}: ${t.give}`, `Evaziga so'raydi: ${t.want}`,
        sm('check', 'Rozi', () => twPost(`/api/game/shahar/trade/${t.id}/accept`, {}, done)),
        sm('x', "Yo'q", () => twPost(`/api/game/shahar/trade/${t.id}/decline`, {}, done), false))));
    }
    if (d.outgoing.length) {
      body.append(el('h3', 'life-h3', 'Mening takliflarim'));
      d.outgoing.forEach((t) => body.append(row2(`${t.to}ga: ${t.give}`, `So'raysiz: ${t.want} · ${Math.ceil(t.left / 60)} daq qoldi`,
        sm('x', 'Bekor', () => twPost(`/api/game/shahar/trade/${t.id}/cancel`, {}, done), false))));
    }
    body.append(el('h3', 'life-h3', 'Yangi taklif'));
    const who = pickSel(d.people.map((p) => [p.key, p.name]), 'Kim bilan?');
    const mine = Object.entries(d.items).filter(([k]) => d.catalog[k]);
    const give = pickSel(mine.map(([k, n]) => [k, `${d.catalog[k].icon} ${d.catalog[k].name} (${n})`]), 'Men beraman: narsa');
    const giveN = numIn('Nechta');
    const giveM = numIn("Va pul (so'm)");
    const want = pickSel(Object.entries(d.catalog).map(([k, c]) => [k, `${c.icon} ${c.name}`]), "Men olaman: narsa");
    const wantN = numIn('Nechta');
    const wantM = numIn("Yoki pul (so'm)");
    const bag = (s, n) => (s.value ? { [s.value]: Math.max(1, Math.floor(Number(n.value) || 1)) } : {});
    body.append(who, give, giveN, giveM, want, wantN, wantM, actionBtn('send', 'Taklif yuborish', () => {
      if (!who.value) { C.toast('Kim bilan savdo qilasiz?', 'warn'); return; }
      twPost('/api/game/shahar/trade', {
        to: who.value, give: bag(give, giveN), want: bag(want, wantN),
        give_money: Math.floor(Number(giveM.value) || 0), want_money: Math.floor(Number(wantM.value) || 0),
      }, (x) => { C.toast("🤝 Taklif yuborildi! Narsalaringiz u rozi bo'lguncha saqlanadi", 'success'); Object.assign(st.data, x); twRe(st); });
    }, 'btn btn--primary btn--block'),
    el('p', 'sheet-note', `Taklif 1 soat turadi. Rad etilsa yoki bekor qilinsa — narsangiz qaytadi. Puldan ${Math.round(d.fee * 100)}% yig'im shahar byudjetiga.`));
  },
};

// ---------------- 3-to'lqin: hikoya kartasi, daraja (XP) ----------------
const Y = { state: null, card: null, key: '', hide: 0, autoGuided: false };

function levelText(l) {
  return `⭐${l.lv} ${l.title}`;
}

function levelBar(l) {
  const wrap = C.el('div', '');
  const pct = l.next ? Math.round(((l.xp - l.from) / (l.next - l.from)) * 100) : 100;
  wrap.append(C.el('p', 'kitchen__dish', `${levelText(l)} · ${fmt(l.xp)} XP${l.next ? ` (keyingi daraja: ${fmt(l.next)})` : ''}`));
  const bar = C.el('div', '');
  bar.style.cssText = 'height:8px;border-radius:99px;background:rgba(100,116,139,.2);overflow:hidden;margin:2px 0 8px';
  const fill = C.el('div', '');
  fill.style.cssText = `height:100%;width:${pct}%;background:linear-gradient(90deg,#22c55e,#facc15)`;
  bar.append(fill);
  wrap.append(bar);
  return wrap;
}

function storageGet(k) {
  try { return localStorage.getItem(k); } catch (err) { return null; }
}
function storageSet(k, v) {
  try { localStorage.setItem(k, v); } catch (err) { /* maxfiy rejim */ }
}

function yolSync(y) {
  const first = !Y.state;
  Y.state = y;
  if (first) Y.hide = Number(storageGet('shYolHide') || 0);
  const s = y.story;
  // Birinchi kirish: qisqa ko'rsatma va yo'l ko'rsatish
  if (first && s && s.n === 1 && s.done === 0 && !storageGet('shYolIntro')) {
    storageSet('shYolIntro', '1');
    C.toast("👋 Xush kelibsiz! Chapdagi kartada birinchi vazifa — ko'k strelka yo'lni ko'rsatadi", 'success');
    if (s.step && s.step.guide) C.setGuide(s.step.guide.x, s.step.guide.y, s.step.guide.label);
  }
  renderCard();
}

function renderCard() {
  const y = Y.state;
  const s = y && y.story;
  if (!Y.card) {
    Y.card = C.el('div', 'sh-yol');
    Y.card.style.cssText = 'position:fixed;left:12px;top:112px;z-index:30;width:250px;max-width:calc(100vw - 24px);padding:8px 10px;'
      + 'border-radius:14px;background:rgba(15,23,42,.78);color:#f8fafc;font-size:12px;line-height:1.35;box-shadow:0 4px 14px rgba(0,0,0,.25)';
    document.body.append(Y.card);
  }
  const hidden = !s || (Y.hide === s.n && !s.ready);
  const key = JSON.stringify([y && y.lv, y && y.xp, s, hidden]);
  if (key === Y.key) return;
  Y.key = key;
  Y.card.hidden = hidden;
  Y.card.replaceChildren();
  if (hidden) return;
  const top = C.el('div', '');
  top.style.cssText = 'display:flex;justify-content:space-between;gap:6px;font-weight:700';
  const x = C.el('button', '', '×');
  x.type = 'button';
  x.title = 'Yashirish';
  x.style.cssText = 'background:none;border:0;color:#cbd5e1;font-size:16px;line-height:1;cursor:pointer;padding:0 2px';
  x.addEventListener('click', () => { Y.hide = s.n; storageSet('shYolHide', String(s.n)); Y.key = ''; renderCard(); });
  top.append(C.el('span', '', `${s.icon} ${s.n}-bob: ${s.title} (${s.done}/${s.steps})`), x);
  const lv = C.el('div', '', `⭐${y.lv} ${y.title} · ${fmt(y.xp)} XP`);
  lv.style.cssText = 'color:#facc15;font-weight:700;margin:2px 0';
  const txt = C.el('div', '', s.ready ? "🎁 Bob tugadi! Sovg'ani oling" : s.step ? `▶ ${s.step.text}${s.step.need > 1 ? ` (${s.step.have}/${s.step.need})` : ''}` : '');
  const btns = C.el('div', '');
  btns.style.cssText = 'display:flex;gap:6px;margin-top:6px';
  if (!s.ready && s.step && s.step.guide) btns.append(C.sm('navigation', "Yo'l", () => C.setGuide(s.step.guide.x, s.step.guide.y, s.step.guide.label)));
  btns.append(C.sm(s.ready ? 'gift' : 'book', s.ready ? "Sovg'a" : 'Hikoya', () => C.openTw('shStory'), true));
  Y.card.append(top, lv, txt, btns);
}
