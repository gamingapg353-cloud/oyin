// Sarguzashtlar (game_sarguzasht.py bilan ishlaydi): xazina xaritasi + metall detektor, meteor yomg'iri,
// g'orda kon qazish, qasr va zindon (3 ta kalit + ajdarho savollari). game.js init(ctx) orqali yordamchilarini beradi.

let C = null;
const S = {
  built: false, meteors: [], meteorViews: new Map(), meteorAt: -1e9, meteorInfo: null,
  qasr: null, keyViews: new Map(), qasrAt: -1e9, dragon: null, portal: null, t: 0,
  choco: null, belt: [], mixer: null, portal2: null, river: null,
};

const W2 = () => C && C.world().town && C.world().town.world2;
const fmt = (n) => C.formatNumber(n);
const inR = (r, p, pad = 0) => r && p.x >= r.x - pad && p.x <= r.x + r.w + pad && p.y >= r.y - pad && p.y <= r.y + r.h + pad;
const caveDoor = () => { const T = C.world().town; return T && T.places && T.places.cave ? T.places.cave.door : null; };
const mineSpot = () => { const d = caveDoor(); return d ? { x: d.x + 120, y: d.y } : null; };

// ---------------- Qurish ----------------
export function init(ctx) {
  C = ctx;
  const W = W2();
  if (!W || !W.qasr || S.built) return;
  S.built = true;
  const { THREE, scene, mesh, box, cyl, mat, glow, flat, placeSign } = C;
  const g = new THREE.Group();
  const Q = W.qasr;
  g.add(flat(Q.w + 1200, Q.h + 1200, mat('#14532d', { roughness: 1 }), Q.x + Q.w / 2, Q.y + Q.h / 2, 0.16));
  g.add(flat(Q.w, Q.h, mat('#4d7c0f', { roughness: 1 }), Q.x + Q.w / 2, Q.y + Q.h / 2, 0.22));
  const stone = mat('#9ca3af', { roughness: 0.95 });
  const dark = mat('#4b5563', { roughness: 0.95 });
  const roof = mat('#1d4ed8', { roughness: 0.6 });
  // 🏰 Qasr binosi: devorlar, 4 burchak minora, konus tomlar, tishli devor
  const K = W.qasr_keep;
  const kx = K.x + K.w / 2;
  const kz = K.y + K.h / 2;
  g.add(box(K.w, 150, K.h, stone, kx, 75, kz));
  for (let i = 0; i < 10; i += 1) {
    g.add(box(26, 22, 26, stone, K.x + 25 + i * ((K.w - 50) / 9), 161, K.y + K.h));
    g.add(box(26, 22, 26, stone, K.x + 25 + i * ((K.w - 50) / 9), 161, K.y));
  }
  [[K.x, K.y], [K.x + K.w, K.y], [K.x, K.y + K.h], [K.x + K.w, K.y + K.h]].forEach(([x, z]) => {
    g.add(cyl(44, 50, 230, stone, x, 115, z, 14));
    g.add(mesh(new THREE.ConeGeometry(58, 110, 14), roof, x, 285, z));
  });
  g.add(cyl(60, 66, 300, stone, kx, 150, kz, 16), mesh(new THREE.ConeGeometry(78, 140, 16), roof, kx, 370, kz));
  g.add(box(110, 120, 8, mat('#78350f'), kx, 60, K.y + K.h + 4));   // darvoza
  g.add(placeSign('🏰 QASR', 200, 34, '#1e3a8a', kx, 210, K.y + K.h + 30));
  // ⛓️ Zindon: qorong'i pol, past devorlar, mash'alalar
  const D = W.qasr_dungeon;
  g.add(flat(D.w, D.h, mat('#1f2937', { roughness: 1 }), D.x + D.w / 2, D.y + D.h / 2, 0.3));
  const wall = (x, z, w, d) => g.add(box(w, 70, d, dark, x, 35, z));
  wall(D.x + D.w / 2, D.y, D.w, 20);
  wall(D.x + D.w / 2, D.y + D.h, D.w, 20);
  wall(D.x, D.y + D.h / 2, 20, D.h);
  wall(D.x + D.w, D.y + D.h / 2, 20, D.h);
  // ichki to'siqlar (labirint kabi)
  [[0.25, 0.35], [0.5, 0.65], [0.75, 0.35]].forEach(([a, b]) => wall(D.x + D.w * a, D.y + D.h * b, 20, D.h * 0.55));
  for (let i = 0; i < 6; i += 1) {
    const x = D.x + 100 + i * ((D.w - 200) / 5);
    g.add(cyl(4, 4, 40, mat('#78350f'), x, 90, D.y, 6), mesh(new THREE.SphereGeometry(8, 8, 6), glow('#f97316', 2), x, 115, D.y));
  }
  g.add(placeSign('⛓️ ZINDON — 3 ta kalitni toping', 340, 32, '#7f1d1d', D.x + D.w / 2, 120, D.y - 10));
  // 🐉 Ajdarho va xazina sandig'i
  const G = W.qasr_dragon;
  const dragon = new THREE.Group();
  const scale = mat('#15803d', { roughness: 0.6 });
  dragon.add(box(150, 70, 70, scale, 0, 70, 0), box(60, 50, 50, scale, 95, 110, 0), box(40, 18, 40, mat('#fde68a'), 130, 100, 0));
  dragon.add(mesh(new THREE.SphereGeometry(6, 8, 6), glow('#facc15', 2), 118, 122, 16), mesh(new THREE.SphereGeometry(6, 8, 6), glow('#facc15', 2), 118, 122, -16));
  dragon.add(box(120, 12, 50, scale, -110, 60, 0));
  const wingL = box(90, 6, 120, mat('#166534'), 0, 120, 80);
  const wingR = box(90, 6, 120, mat('#166534'), 0, 120, -80);
  dragon.add(wingL, wingR);
  [[-50, 30], [50, 30], [-50, -30], [50, -30]].forEach(([a, b]) => dragon.add(box(18, 40, 18, scale, a, 20, b)));
  dragon.position.set(G.x - 60, 0, G.y - 80);
  dragon.rotation.y = -Math.PI / 2;
  g.add(dragon);
  g.add(box(70, 44, 44, mat('#a16207', { metalness: 0.3 }), G.x + 90, 22, G.y), box(74, 8, 48, glow('#facc15', 1.2), G.x + 90, 46, G.y));
  g.add(placeSign('🐉 AJDARHO XAZINASI', 280, 32, '#14532d', G.x, 230, G.y - 80));
  S.dragon = { wingL, wingR, body: dragon };
  scene.add(g);

  // 🌀 Shahardagi qasr darvozasi (portal) — tog'da, g'or yonida
  const F = W.from && W.from.qasr;
  if (F) {
    const p = new THREE.Group();
    p.add(box(24, 200, 24, stone, F.x - 80, 100, F.y), box(24, 200, 24, stone, F.x + 80, 100, F.y), box(190, 26, 30, stone, F.x, 210, F.y));
    const swirl = mesh(new THREE.CircleGeometry(70, 24), glow('#a855f7', 1.4), F.x, 100, F.y);
    p.add(swirl);
    p.add(placeSign("🏰 QASR DARVOZASI (3 000 so'm)", 330, 30, '#581c87', F.x, 260, F.y));
    S.portal = swirl;
    scene.add(p);
  }
  buildFactory(W);
  // ⛏️ Kon belgisi g'or yonida
  const M = mineSpot();
  if (M) {
    scene.add(placeSign('⛏️ KON', 120, 28, '#44403c', M.x, 110, M.y));
    scene.add(box(10, 90, 10, mat('#78350f'), M.x, 45, M.y + 8));
  }
}

// ---------------- Har kadr ----------------
export function step(dt, now) {
  if (!C || !S.built) return;
  S.t += dt;
  if (S.portal) S.portal.rotation.z += dt * 1.2;
  if (S.portal2) S.portal2.rotation.z -= dt * 1.4;
  if (S.mixer) S.mixer.rotation.y += dt * 3;
  if (S.river) S.river.material.color.setHSL(0.07, 0.55, 0.22 + Math.sin(S.t * 2) * 0.02);
  S.belt.forEach((b) => { b.m.position.x = b.x0 + ((b.off + S.t * 70) % b.len); });
  if (S.dragon) {
    const f = Math.sin(S.t * 3) * 0.35;
    S.dragon.wingL.rotation.x = f;
    S.dragon.wingR.rotation.x = -f;
  }
  S.meteorViews.forEach((v) => {
    if (v.fall > 0) {
      v.fall = Math.max(0, v.fall - dt * 900);
      v.m.position.y = 26 + v.fall;
      v.trail.visible = v.fall > 0;
      v.trail.position.y = v.m.position.y + 60;
    }
    v.m.rotation.y += dt;
  });
  S.keyViews.forEach((v) => { v.rotation.y += dt * 2; v.position.y = 60 + Math.sin(S.t * 3) * 8; });
  if (now - S.meteorAt > 15000) { S.meteorAt = now; loadMeteors(); }
  const me = C.me();
  if (W2() && inR(W2().qasr, me, 100) && now - S.qasrAt > 20000) { S.qasrAt = now; loadQasr(); }
}

// ---------------- Meteorlar ----------------
function loadMeteors() {
  C.api('/api/game/sg/meteors').then((d) => {
    const wasActive = S.meteorInfo && S.meteorInfo.active;
    S.meteorInfo = d;
    setMeteors(d.rocks || []);
    if (d.active && !wasActive) C.toast("☄️ Meteor yomg'iri boshlandi! Shahardagi toshlarni yig'ing (F)", 'success');
  }).catch(() => {});
}

function setMeteors(rocks) {
  const { THREE, scene, mesh, glow } = C;
  const want = new Set(rocks.map((r) => r.i));
  S.meteorViews.forEach((v, i) => {
    if (!want.has(i)) { scene.remove(v.m, v.trail); C.dispose(v.m); C.dispose(v.trail); S.meteorViews.delete(i); }
  });
  rocks.forEach((r) => {
    if (S.meteorViews.has(r.i)) return;
    const m = mesh(new THREE.DodecahedronGeometry(22), glow('#f97316', 1.3), r.x, 600, r.y);
    const trail = mesh(new THREE.ConeGeometry(16, 120, 8), glow('#fde047', 0.9), r.x, 660, r.y);
    scene.add(m, trail);
    S.meteorViews.set(r.i, { m, trail, r, fall: 574 });
  });
  S.meteors = rocks;
}

// ---------------- Qasr ----------------
function loadQasr() {
  C.api('/api/game/sg/qasr').then((d) => setQasr(d.qasr)).catch(() => {});
}

function setQasr(q) {
  S.qasr = q;
  const { THREE, scene, mesh, glow } = C;
  const want = new Set((q.keys || []).filter((k) => !k.got).map((k) => k.i));
  S.keyViews.forEach((v, i) => { if (!want.has(i)) { scene.remove(v); C.dispose(v); S.keyViews.delete(i); } });
  (q.keys || []).forEach((k) => {
    if (k.got || S.keyViews.has(k.i)) return;
    const g = new THREE.Group();
    g.add(mesh(new THREE.TorusGeometry(12, 4, 8, 16), glow('#facc15', 1.4), 0, 0, 0));
    g.add(mesh(new THREE.BoxGeometry(6, 34, 6), glow('#facc15', 1.4), 0, -26, 0));
    g.add(mesh(new THREE.BoxGeometry(14, 5, 6), glow('#facc15', 1.4), 7, -38, 0));
    g.position.set(k.x, 60, k.y);
    scene.add(g);
    S.keyViews.set(k.i, g);
  });
}

// ---------------- F tugmasi ----------------
export function spot(car) {
  if (!C || !S.built || car) return null;
  const me = C.me();
  for (const v of S.meteorViews.values()) {
    if (v.fall === 0 && C.twNear(v.r, 90)) return { kind: 'fun', d: 0, text: '☄️ Meteoritni olish', act: () => pickMeteor(v.r.i) };
  }
  const W = W2();
  if (W && inR(W.qasr, me, 60)) {
    for (const [i, v] of S.keyViews.entries()) {
      if (Math.hypot(v.position.x - me.x, v.position.z - me.y) < 90) return { kind: 'fun', d: 0, text: '🗝️ Kalitni olish', act: () => pickKey(i) };
    }
    if (C.twNear(W.qasr_dragon, 220)) return { kind: 'fun', d: 0, text: '🐉 Ajdarho bilan gaplashish', act: () => C.openTw('sgQasr') };
  }
  if (W && W.shokolad_machine && inR(W.shokolad, me, 60) && C.twNear(W.shokolad_machine, 200)) {
    return { kind: 'fun', d: 0, text: '🍫 Shokolad yasash', act: () => C.openTw('sgChoco') };
  }
  const M = mineSpot();
  if (M && C.twNear(M, 90)) return { kind: 'fun', d: 0, text: '⛏️ Konda qazish', act: () => C.openTw('sgMine') };
  return null;
}

function pickMeteor(i) {
  C.twPost(`/api/game/sg/meteors/${i}`, {}, (d) => {
    C.sound.cash();
    C.toast(`☄️ Meteorit! +${fmt(d.pay)} so'm`, 'success');
    if (d.economy) C.setEconomy(d.economy);
    setMeteors(S.meteors.filter((r) => r.i !== i));
  });
}

function pickKey(i) {
  C.twPost(`/api/game/sg/qasr/key/${i}`, {}, (d) => {
    C.sound.ding();
    setQasr(d.qasr);
    C.toast(d.qasr.have >= 3 ? "🗝️ 3 ta kalit! Endi ajdarho oldiga boring 🐉" : `🗝️ Kalit topildi (${d.qasr.have}/3)`, 'success');
  });
}

// ---------------- Oynalar ----------------
export const TW_LOAD = {
  sgHub: (st) => { st.data = {}; C.api('/api/game/sg/meteors').then((d) => { st.data = { meteor: d }; C.twRe(st); }).catch(C.said); },
  sgTreasure: (st) => {
    const load = () => C.api('/api/game/sg/treasure').then((d) => { st.data = d; C.twRe(st); }).catch(C.said);
    load();
    C.twPoll(st, load, 2500);
  },
  sgMine: (st) => C.twLoad(st, '/api/game/sg/mine', (d) => d.mine),
  sgQasr: (st) => C.twLoad(st, '/api/game/sg/qasr', (d) => { setQasr(d.qasr); return d.qasr; }),
  sgChoco: (st) => C.twLoad(st, '/api/game/sg/choco', (d) => d.choco),
};

const HEAT = { here: ['🎯 Shu yerda! Qazing!', 'kitchen__ok'], hot: ['🔥 Juda yaqin!', 'kitchen__ok'], warm: ['🌤️ Iliq — yaqinlashyapsiz', 'sheet-note'], cold: ['❄️ Sovuq — uzoqdasiz', 'sheet-note'] };

export const TW_VIEWS = {
  sgHub(body, st) {
    C.setHead('map', '🗺️ Sarguzashtlar', 'Xazina, meteorlar, kon, qasr');
    const m = st.data && st.data.meteor;
    if (m) {
      body.append(C.el('p', m.active ? 'kitchen__ok' : 'sheet-note', m.active
        ? `☄️ Meteor yomg'iri hozir! Yana ${m.ends_in} soniya · ${m.rocks.length} ta tosh qoldi`
        : `☄️ Keyingi meteor yomg'iri ${Math.ceil(m.next_in / 60)} daqiqadan keyin`));
    }
    body.append(
      C.actionBtn('map', "🗺️ Xazina xaritasi va detektor", () => C.openTw('sgTreasure'), 'btn btn--primary btn--block'),
      C.actionBtn('hammer', "⛏️ G'ordagi kon", () => { const M = mineSpot(); if (M) C.setGuide(M.x, M.y, '⛏️ Kon'); C.closeSheet(); C.toast("Tog'dagi g'or yonidagi ⛏️ KON belgisiga boring", 'success'); }, 'btn btn--ghost btn--block'),
      C.actionBtn('shield', '🏰 Qasr va zindon', () => C.openTw('sgQasr'), 'btn btn--ghost btn--block'),
      C.actionBtn('gift', '🍫 Shirinlik fabrikasi', () => C.openTw('sgChoco'), 'btn btn--ghost btn--block'),
    );
  },
  sgTreasure(body, st) {
    const d = st.data;
    C.setHead('map', '🗺️ Xazina xaritasi', d ? `Bugun qoldi: ${d.left} / ${d.chests.length} ta sandiq` : '');
    if (!d) return;
    const cv = C.el('canvas', 'sg-map');
    const T = C.world();
    const plots = T.plots || [];
    const x0 = Math.min(...plots.map((p) => p.x)) - 300;
    const y0 = Math.min(...plots.map((p) => p.y)) - 300;
    const ww = Math.max(...plots.map((p) => p.x + p.w)) + 300 - x0;
    const wh = Math.max(...plots.map((p) => p.y + p.h)) + 300 - y0;
    cv.width = 336;
    cv.height = Math.round(336 * wh / ww);
    const g = cv.getContext('2d');
    const k = cv.width / ww;
    g.fillStyle = '#365314'; g.fillRect(0, 0, cv.width, cv.height);
    g.translate(-x0 * k, -y0 * k);
    plots.forEach((p) => { g.fillStyle = '#a3a3a3'; g.fillRect(p.x * k, p.y * k, Math.max(2, p.w * k), Math.max(2, p.h * k)); });
    d.chests.forEach((c) => {
      g.beginPath();
      g.arc(c.hx * k, c.hy * k, c.r * k, 0, Math.PI * 2);
      g.fillStyle = c.found ? 'rgba(148,163,184,.35)' : 'rgba(250,204,21,.4)';
      g.fill();
      g.strokeStyle = c.found ? '#94a3b8' : '#facc15'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#fff'; g.font = '14px system-ui'; g.fillText(c.found ? '✅' : '❓', c.hx * k - 7, c.hy * k + 5);
    });
    const me = C.me();
    g.beginPath(); g.arc(me.x * k, me.y * k, 5, 0, Math.PI * 2); g.fillStyle = '#ef4444'; g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
    body.append(cv);
    if (!d.left) { body.append(C.el('p', 'kitchen__ok', "🎉 Bugungi 3 ta sandiqni topdingiz! Ertaga yangi xarita.")); return; }
    const [txt, cls] = HEAT[d.heat] || HEAT.cold;
    body.append(C.el('p', cls, `📡 Detektor: ${txt}`));
    body.append(C.el('p', 'sheet-note', "Sariq doira ichida sandiq bor (aniq joyi yashirin). Doiraga boring, detektor 🔥 desa — qazing. Qizil nuqta — siz."));
    body.append(C.actionBtn('hammer', '⛏️ Shu yerni qazish', () => C.twPost('/api/game/sg/treasure/dig', {}, (x) => {
      C.sound.cash();
      C.toast(`🎁 Xazina! +${fmt(x.pay)} so'm${x.bonus ? ` va ${x.bonus}` : ''}`, 'success');
      if (x.economy) C.setEconomy(x.economy);
      C.TW_LOAD_RE(st);
    }), `btn ${d.heat === 'here' ? 'btn--primary' : 'btn--ghost'} btn--block`));
  },
  sgMine(body, st) {
    const m = st.data;
    C.setHead('hammer', '⛏️ Kon', m ? `Bugun qazish: ${m.picks} ta qoldi` : '');
    if (!m) return;
    const grid = C.el('div', 'sg-mine');
    grid.style.gridTemplateColumns = `repeat(${m.n}, 1fr)`;
    m.cells.forEach((c, i) => {
      const b = C.el('button', `sg-mine__c ${c ? 'is-open' : ''}`, c ? (c === 'tosh' ? '🪨' : m.names[c].icon) : '');
      b.type = 'button';
      b.title = c ? (c === 'tosh' ? 'Oddiy tosh' : m.names[c].name) : 'Qazish';
      b.disabled = Boolean(c) || m.picks <= 0;
      b.addEventListener('click', () => C.twPost(`/api/game/sg/mine/${i}`, {}, (x) => {
        if (x.ore === 'tosh') C.sound.ding(); else { C.sound.cash(); C.toast(`${x.mine.names[x.ore].icon} ${x.mine.names[x.ore].name} topildi!`, 'success'); }
        st.data = x.mine;
        C.twRe(st);
      }));
      grid.append(b);
    });
    body.append(grid);
    body.append(C.el('p', 'sheet-note', "Katakni bosib qazing: ⚫ ko'mir, 🔩 temir, 🟡 oltin, 💎 olmos. Topganlaringiz sumkada — bozorda sotiladi."));
  },
  sgQasr(body, st) {
    const q = st.data;
    C.setHead('shield', '🏰 Qasr va zindon', q ? `Kalitlar: ${q.have} / 3` : '');
    if (!q) return;
    const W = W2();
    const inside = W && inR(W.qasr, C.me(), 60);
    if (!inside) {
      body.append(C.el('p', 'sheet-note', "Qasr uzoqda: tog'dagi g'or yonidagi 🌀 QASR DARVOZASIdan boriladi (3 000 so'm)."));
      body.append(C.actionBtn('map-pin', "Darvozaga yo'l ko'rsatish", () => { C.setGuide(W.from.qasr.x, W.from.qasr.y, '🏰 Qasr darvozasi'); C.closeSheet(); }, 'btn btn--primary btn--block'));
    }
    if (q.won) { body.append(C.el('p', 'kitchen__ok', `🏆 Bugungi xazinani oldingiz! Ertaga ajdarho yangi savollar beradi.`)); return; }
    body.append(C.el('p', 'sheet-note', `1) Zindondagi 3 ta oltin kalitni toping (F). 2) Ajdarhoning 3 savoliga to'g'ri javob bering — ${fmt(q.pay)} so'm va 🐉 Ajdarho tangasi.`));
    if (!q.questions) return;
    if (!(W && C.twNear(W.qasr_dragon, 220))) { body.append(C.el('p', 'kitchen__ok', '🗝️ Kalitlar yig\'ildi! Endi ajdarho oldiga boring.')); return; }
    st.ans = st.ans || [];
    q.questions.forEach((qq, n) => {
      body.append(C.el('h3', 'life-h3', `${n + 1}. ${qq.question}`));
      qq.options.forEach((o, i) => {
        const b = C.el('button', `btn ${st.ans[n] === i ? 'btn--primary' : 'btn--ghost'} btn--block`, `${'ABCD'[i]}) ${o}`);
        b.type = 'button';
        b.addEventListener('click', () => { st.ans[n] = i; C.twRe(st); });
        body.append(b);
      });
    });
    const ready = q.questions.every((_, n) => st.ans[n] != null);
    const send = C.actionBtn('send', '🐉 Javob berish', () => C.twPost('/api/game/sg/qasr/dragon', { answers: st.ans }, (x) => {
      st.ans = [];
      st.data = x.qasr;
      if (x.ok) { C.sound.cash(); C.toast(`🏆 Ajdarho xursand! +${fmt(x.pay)} so'm 🐉`, 'success'); if (x.economy) C.setEconomy(x.economy); }
      else { C.sound.ding(); C.toast(`🐉 ${x.right}/${x.total} to'g'ri — hammasi to'g'ri bo'lishi kerak. Yana urinib ko'ring`, 'error'); }
      C.twRe(st);
    }), 'btn btn--primary btn--block');
    send.disabled = !ready;
    body.append(send);
  },
  sgChoco(body, st) {
    const d = st.data;
    C.setHead('gift', '🍫 Shirinlik fabrikasi', d ? `Bugun yana ${d.left} / ${d.total} ta partiya` : '');
    if (!d) return;
    const W = W2();
    const here = W && inR(W.shokolad, C.me(), 60) && C.twNear(W.shokolad_machine, 200);
    if (!here) {
      body.append(C.el('p', 'sheet-note', "Fabrika shahar tashqarisida: ko'chadagi 🌀 FABRIKA darvozasidan boriladi (2 000 so'm). Ichkarida aralashtirish mashinasi oldida shokolad yasaladi."));
      if (W && W.from && W.from.shokolad) {
        body.append(C.actionBtn('map-pin', "Darvozaga yo'l ko'rsatish", () => { C.setGuide(W.from.shokolad.x, W.from.shokolad.y, '🍫 Fabrika darvozasi'); C.closeSheet(); }, 'btn btn--primary btn--block'));
      }
    }
    st.mix = st.mix || [];
    if (here) {
      const slots = C.el('div', 'sg-choco__slots');
      for (let i = 0; i < 3; i += 1) {
        const k = st.mix[i];
        const b = C.el('button', `sg-choco__slot${k ? ' is-on' : ''}`, k ? d.ingredients[k] : '＋');
        b.type = 'button';
        if (k) b.addEventListener('click', () => { st.mix.splice(i, 1); C.twRe(st); });
        slots.append(b);
      }
      body.append(C.el('p', 'sheet-note', '3 ta masalliqni tanlang (bittasini ikki marta ham olsa bo\'ladi):'), slots);
      const chips = C.el('div', 'chips');
      Object.entries(d.ingredients).forEach(([k, name]) => {
        const b = C.el('button', 'chip', name);
        b.type = 'button';
        b.disabled = st.mix.length >= 3;
        b.addEventListener('click', () => { if (st.mix.length < 3) { st.mix.push(k); C.twRe(st); } });
        chips.append(b);
      });
      body.append(chips);
      const go = C.actionBtn('sparkles', '🔥 Pishirish', () => C.twPost('/api/game/sg/choco', { mix: st.mix }, (x) => {
        st.data = x.choco;
        st.mix = [];
        if (x.ok) { C.sound.cash(); C.toast(x.new ? `🎉 Yangi retsept! ${x.text}` : x.text, 'success'); } else C.toast(x.text, 'warn');
        C.twRe(st);
      }), 'btn btn--primary btn--block');
      go.disabled = st.mix.length !== 3 || d.left <= 0;
      body.append(go);
    }
    body.append(C.el('p', 'sheet-note', '📖 Retseptlar kitobi (topganingiz ochiladi, bozorda sotiladi):'));
    d.recipes.forEach((r) => {
      const sub = r.known ? `${r.mix.map((k) => d.ingredients[k]).join(' + ')} · ${fmt(r.sell)} so'm` : `❓ ${r.hint}`;
      body.append(C.row2(`${r.known ? r.icon : '🔒'} ${r.name}`, sub));
    });
  },
};

// ---------------- 🍫 Shirinlik fabrikasi ----------------
function buildFactory(W) {
  const R = W.shokolad;
  if (!R) return;
  const { THREE, scene, mesh, box, cyl, mat, glow, flat, placeSign } = C;
  const g = new THREE.Group();
  g.add(flat(R.w + 1200, R.h + 1200, mat('#fbcfe8', { roughness: 1 }), R.x + R.w / 2, R.y + R.h / 2, 0.16));
  g.add(flat(R.w, R.h, mat('#fdf2f8', { roughness: 0.8 }), R.x + R.w / 2, R.y + R.h / 2, 0.22));
  // Fabrika binosi (orqa devor va trubalar)
  const wall = mat('#be185d', { roughness: 0.8 });
  g.add(box(R.w - 200, 160, 40, wall, R.x + R.w / 2, 80, R.y + 140));
  [0.25, 0.5, 0.75].forEach((f, i) => {
    g.add(cyl(26, 30, 220, mat('#9d174d'), R.x + R.w * f, 190, R.y + 120, 14));
    g.add(mesh(new THREE.SphereGeometry(34, 12, 10), mat('#fdf2f8', { roughness: 1 }), R.x + R.w * f + i * 10, 330, R.y + 120));
  });
  g.add(placeSign("🍫 SHIRINLIK FABRIKASI", 460, 40, '#9d174d', R.x + R.w / 2, 200, R.y + 170));
  // Aralashtirish mashinasi
  const M = W.shokolad_machine;
  g.add(cyl(70, 80, 90, mat('#e5e7eb', { metalness: 0.6, roughness: 0.3 }), M.x, 45, M.y, 24));
  g.add(cyl(62, 62, 6, mat('#5b2c0f'), M.x, 92, M.y, 24));
  const mixer = new THREE.Group();
  mixer.position.set(M.x, 110, M.y);
  mixer.add(cyl(4, 4, 60, mat('#9ca3af'), 0, 0, 0, 8), box(90, 8, 8, mat('#9ca3af'), 0, -24, 0));
  g.add(mixer);
  S.mixer = mixer;
  g.add(placeSign('🍫 Shokolad yasash (F)', 240, 28, '#7c2d12', M.x, 190, M.y));
  // Konveyer lentasi va yurayotgan shokoladlar
  const bx = M.x + 120;
  const len = 560;
  g.add(box(len, 30, 60, mat('#374151'), bx + len / 2, 15, M.y), box(len, 2, 50, mat('#111827'), bx + len / 2, 31, M.y));
  const colors = ['#5b2c0f', '#3f1d0b', '#f5f5f4', '#b45309'];
  for (let i = 0; i < 8; i += 1) {
    const m = box(36, 8, 22, mat(colors[i % colors.length]), bx, 38, M.y);
    g.add(m);
    S.belt.push({ m, x0: bx + 20, off: i * 70, len: len - 40 });
  }
  // Shokolad daryosi va gigant shirinliklar
  const RV = W.shokolad_river;
  const river = flat(RV.w, RV.h, mat('#6b3410', { roughness: 0.3, metalness: 0.1 }), RV.x + RV.w / 2, RV.y + RV.h / 2, 0.5);
  g.add(river);
  S.river = river;
  [[R.x + 160, R.y + 420, '#f43f5e'], [R.x + R.w - 160, R.y + 420, '#22d3ee'], [R.x + 160, R.y + R.h - 120, '#a3e635'], [R.x + R.w - 160, R.y + R.h - 120, '#facc15']].forEach(([x, y, c]) => {
    g.add(cyl(5, 5, 160, mat('#f8fafc'), x, 80, y, 8));
    const candy = cyl(46, 46, 12, mat(c), x, 180, y, 24);
    candy.rotation.x = Math.PI / 2;
    g.add(candy, mesh(new THREE.TorusGeometry(30, 4, 6, 24), mat('#ffffff'), x, 180, y + 7));
  });
  scene.add(g);
  // 🌀 Shahardagi fabrika darvozasi
  const F = W.from && W.from.shokolad;
  if (F) {
    const p = new THREE.Group();
    const pink = mat('#ec4899');
    p.add(box(22, 180, 22, pink, F.x - 75, 90, F.y), box(22, 180, 22, pink, F.x + 75, 90, F.y), box(180, 24, 28, mat('#7c2d12'), F.x, 190, F.y));
    const swirl = mesh(new THREE.CircleGeometry(64, 24), glow('#f472b6', 1.3), F.x, 92, F.y);
    p.add(swirl, placeSign("🍫 FABRIKA DARVOZASI (2 000 so'm)", 340, 30, '#9d174d', F.x, 236, F.y));
    S.portal2 = swirl;
    scene.add(p);
  }
}
