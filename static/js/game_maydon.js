// Mahalladagi yangi joylar (game_maydon.py bilan ishlaydi): voleybol 3×3, bilyard, karaoke, cho'l rallisi, rassom devori,
// bog'bonlar tanlovi, Ramazon va Hayit bayrami. game.js init(ctx) orqali o'z yordamchilarini beradi.

let C = null, W = null;
const S = { built: false, v: null, vb: null, vSent: 0, vView: null, bots: [], k: null, kStart: 0, kar: null, b: '', eshik: new Set(), bayram: null, dv: 0, devor: null, ralli: null, chang: [], last: 0 };
const fmt = (n) => C.formatNumber(n);
const now = () => performance.now() / 1000;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const post = (url, body, ok) => C.twPost(`/api/game/maydon/${url}`, body || {}, ok);
const guide = (x, y, nom) => { C.setGuide(x, y, nom); C.closeSheet(); };

// =====================================================================
//  Qurish
// =====================================================================
export function init(ctx) {
  C = ctx;
  W = C.world().maydon;
  if (!W || S.built) return;
  S.built = true;
  buildVol();
  buildBil();
  buildKar();
  buildRalli();
  buildDevor();
}

export function solids() {
  if (!W) return [];
  const D = W.devor, b = W.bil;
  return [{ x: D.x, y: D.y, w: D.w, h: D.h, top: 120 }, { x: b.x - 62, y: b.y - 22, w: 50, h: 44, top: 24 }, { x: b.x + 12, y: b.y - 22, w: 50, h: 44, top: 24 }];
}

// =====================================================================
//  Voleybol: to'p yo'li serverdan keladi, zarba — to'p tushayotganda F
// =====================================================================
function buildVol() {
  const { THREE, scene, mesh, box, cyl, mat, flat, placeSign } = C, V = W.vol, g = new THREE.Group();
  const cx = V.x + V.w / 2, cz = V.y + V.h / 2, oq = mat('#f8fafc');
  g.add(flat(V.w + 70, V.h + 60, mat('#d9b36c', { roughness: 1 }), cx, cz, 0.5), flat(V.w, V.h, mat('#ecc98a', { roughness: 1 }), cx, cz, 0.6));
  [[V.w, 3, cx, V.y], [V.w, 3, cx, V.y + V.h], [3, V.h, V.x, cz], [3, V.h, V.x + V.w, cz]].forEach(([a, b, x, z]) => g.add(flat(a, b, oq, x, z, 0.9)));
  [V.y - 8, V.y + V.h + 8].forEach((z) => g.add(cyl(2, 2.4, 62, mat('#1d4ed8'), cx, 31, z, 10)));
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 64;
  const c = cv.getContext('2d');
  c.strokeStyle = 'rgba(248,250,252,.85)'; c.lineWidth = 2;
  for (let i = 0; i <= 256; i += 10) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 64); c.stroke(); }
  for (let i = 0; i <= 64; i += 10) { c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); }
  c.fillStyle = '#facc15'; c.fillRect(0, 0, 256, 7); c.fillStyle = '#f8fafc'; c.fillRect(0, 58, 256, 6);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  const net = new THREE.Mesh(new THREE.PlaneGeometry(V.h + 16, 26), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  net.rotation.y = Math.PI / 2;
  net.position.set(cx, 47, cz);
  g.add(net, placeSign('🏐 VOLEYBOL 3×3', 200, 28, '#1d4ed8', cx, 96, V.y - 34));
  scene.add(g);
  const cb = document.createElement('canvas');
  cb.width = cb.height = 64;
  const q = cb.getContext('2d');
  q.fillStyle = '#fde047'; q.fillRect(0, 0, 64, 64); q.fillStyle = '#2563eb'; q.fillRect(0, 22, 64, 9); q.fillRect(27, 0, 9, 64); q.fillStyle = '#f8fafc'; q.fillRect(0, 44, 64, 8);
  const bt = new THREE.CanvasTexture(cb);
  bt.colorSpace = THREE.SRGBColorSpace;
  S.vView = mesh(new THREE.SphereGeometry(6, 18, 12), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.6 }), cx, 6, cz);
  const halqa = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40), new THREE.MeshBasicMaterial({ color: '#22c55e', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
  halqa.rotation.x = -Math.PI / 2;
  halqa.visible = false;
  const nuqta = new THREE.Mesh(new THREE.CircleGeometry(9, 24), new THREE.MeshBasicMaterial({ color: '#0f172a', transparent: true, opacity: 0.35, depthWrite: false }));
  nuqta.rotation.x = -Math.PI / 2;
  nuqta.visible = false;
  S.vHalqa = halqa; S.vNuqta = nuqta;
  scene.add(S.vView, halqa, nuqta);
}

function botlar(on) {
  if (!on) { S.bots.forEach((b) => { b.h.visible = false; }); return; }
  const V = W.vol, uy = [[0.72, 0.5], [0.3, 0.24], [0.3, 0.76]];
  if (!S.bots.length) {
    ['A', 'B'].forEach((t) => uy.forEach(([fx, fz], i) => {
      const h = C.makeHuman(`vbot${t}${i}`, t === 'A' ? '#2563eb' : '#dc2626');
      const hx = t === 'A' ? V.x + (V.w / 2) * fx : V.x + V.w - (V.w / 2) * fx;
      const b = { t, i, h, hx, hz: V.y + V.h * fz, x: hx, z: V.y + V.h * fz, walk: i, sakra: 0 };
      h.position.set(b.x, 0, b.z);
      C.scene.add(h);
      S.bots.push(b);
    }));
  }
}

function volSync(v) {
  const old = S.v;
  S.v = v;
  if (!v) { S.vb = null; return; }
  if (v.ball) {
    const st = now() - v.ball.yosh;
    if (!S.vb || S.vb.id !== v.ball.id) {
      if (S.vb && old && old.phase === 'play' && now() - st < 0.7) C.sound.hit();
      S.vb = { ...v.ball, t0: st };
      S.bots.forEach((b) => { if (b.t !== v.ball.side && Math.hypot(b.x - v.ball.x0, b.z - v.ball.y0) < 30) b.sakra = 0.35; });
    } else S.vb.t0 = Math.min(S.vb.t0, st);
  } else S.vb = null;
  if (old && old.phase === 'play' && v.phase === 'play' && (old.score[0] !== v.score[0] || old.score[1] !== v.score[1])) {
    const t = v.score[0] > old.score[0] ? 'A' : 'B';
    if (v.me) C.toast(t === v.me ? `🏐 Ochko sizlarniki! ${v.score[0]} : ${v.score[1]}` : `Ochko raqibga: ${v.score[0]} : ${v.score[1]}`, t === v.me ? 'success' : 'warn');
  }
  if (old && old.phase === 'play' && v.phase === 'done') {
    if (v.me === v.win) C.sound.cash();
    C.toast(v.me ? (v.me === v.win ? `🏆 Yutdingiz! ${v.score[0]} : ${v.score[1]}` : `O'yin tugadi: ${v.score[0]} : ${v.score[1]}`) : `🏐 ${v.win === 'A' ? "Ko'klar" : 'Qizillar'} yutdi`, 'success');
  }
}

function volStep(dt) {
  const v = S.v, b = S.vb, V = W.vol, on = v && v.phase === 'play';
  botlar(on);
  if (on) {
    const n = { A: v.teams.A.length, B: v.teams.B.length };
    let eng = null;
    S.bots.forEach((q) => {
      q.on = q.i < 3 - n[q.t];
      q.h.visible = q.on;
      if (q.on && b && b.side === q.t) { const d = Math.hypot(q.x - b.x1, q.z - b.y1); if (!eng || d < eng.d) eng = { q, d }; }
    });
    S.bots.forEach((q) => {
      if (!q.on) return;
      const tx = eng && eng.q === q ? b.x1 : q.hx, tz = eng && eng.q === q ? b.y1 : q.hz, dx = tx - q.x, dz = tz - q.z, d = Math.hypot(dx, dz), v2 = Math.min(d, 175 * dt), yur = d > 4;
      if (yur) { q.x += (dx / d) * v2; q.z += (dz / d) * v2; q.walk += dt * 11; }
      q.sakra = Math.max(0, q.sakra - dt);
      q.h.position.set(q.x, Math.sin((q.sakra / 0.35) * Math.PI) * 16, q.z);
      q.h.rotation.y = yur ? Math.atan2(dx, dz) : (q.t === 'A' ? Math.PI / 2 : -Math.PI / 2);
      C.animateHuman(q.h, q.walk, yur, q.sakra > 0);
    });
  }
  const bv = S.vView;
  S.vHalqa.visible = S.vNuqta.visible = Boolean(on && b);
  if (on && b) {
    const u = (now() - b.t0) / b.T, k = cl(u, 0, 1), H = b.tez ? 62 : 104;
    bv.position.set(b.x0 + (b.x1 - b.x0) * k, u > 1 ? Math.max(6, 30 - (u - 1) * b.T * 90) : 38 + (30 - 38) * k + 4 * H * k * (1 - k), b.y0 + (b.y1 - b.y0) * k);
    bv.rotation.x += dt * 7; bv.rotation.z += dt * 4;
    S.vNuqta.position.set(bv.position.x, 1.1, bv.position.z);
    const mening = v.me === b.side, qol = b.T * (1 - u), vaqt = Math.abs(qol) < 0.16;
    S.vHalqa.position.set(b.x1, 1.3, b.y1);
    S.vHalqa.scale.setScalar(20 + cl(qol, 0, 1.8) * 34);
    S.vHalqa.material.color.set(!mening ? '#f8fafc' : vaqt ? '#22c55e' : '#facc15');
    S.vHalqa.material.opacity = mening ? 0.95 : 0.4;
  } else bv.position.set(V.x + V.w / 2, 6, V.y + V.h + 30);
}

function volUr() {
  const b = S.vb;
  if (!b || S.vSent === b.id) return;
  const err = now() - b.t0 - b.T;
  if (err < -0.6) { C.toast("Hali erta: halqa kichrayib yashil bo'lganda bosing", 'warn'); return; }
  S.vSent = b.id;
  C.sound.hit();
  C.api('/api/game/maydon/voley/ur', { method: 'POST', body: { id: b.id, err } }).then((d) => { if (Math.abs(err) < 0.13) C.toast('🔥 Aniq zarba!', 'success'); volSync(d.v); }).catch((e) => { S.vSent = 0; C.said(e); });
}

function voleyView(body, st) {
  const { el, setHead, actionBtn } = C, v = S.v;
  setHead('target', '🏐 Voleybol 3×3', `${v ? v.max : 7} ochkogacha. Bo'sh o'rinlarda botlar o'ynaydi`);
  if (!v) { body.append(el('p', 'sheet-note', 'Maydonga yaqinroq keling…')); return; }
  const go = (amal, b) => C.api(`/api/game/maydon/voley/${amal}`, { method: 'POST', body: b || {} }).then((d) => { volSync(d.v); if (amal === 'boshla') { C.closeSheet(); C.sound.ding(); } else C.twRe(st); }).catch(C.said);
  const jamoa = (t, nom) => {
    const c = el('div', `md-jamoa md-jamoa--${t}`);
    c.append(el('strong', '', nom));
    for (let i = 0; i < 3; i += 1) c.append(el('span', v.teams[t][i] ? '' : 'md-bot', v.teams[t][i] || 'Bot'));
    if (v.phase !== 'play') c.append(actionBtn('users', v.me === t ? 'Siz shu yerdasiz' : "Qo'shilish", () => go('kir', { team: t }), `btn btn--sm btn--block ${v.me === t ? 'btn--ghost' : 'btn--primary'}`));
    return c;
  };
  const r = el('div', 'md-jamoalar');
  r.append(jamoa('A', "Ko'klar"), jamoa('B', 'Qizillar'));
  body.append(el('p', 'md-hisob', v.phase === 'play' ? `${v.score[0]} : ${v.score[1]}` : v.phase === 'done' ? `Yakun ${v.score[0]} : ${v.score[1]}` : 'Jamoani tanlang'), r);
  if (v.me && v.phase !== 'play') body.append(actionBtn('target', "O'yinni boshlash", () => go('boshla'), 'btn btn--primary btn--block'));
  if (v.me) body.append(actionBtn('x', 'Jamoadan chiqish', () => go('chiq'), 'btn btn--ghost btn--block'));
  body.append(el('p', 'sheet-note', "Sariq halqa — to'p tushadigan joy. O'sha yerga yuguring va halqa yashil bo'lganda F ni bosing: aynan vaqtida bossangiz, zarba kuchli chiqadi. Do'stlar bilan yutsangiz 3 000, botlardan yutsangiz 1 200 so'm (kuniga 6 marta)."));
}

// =====================================================================
//  Bilyard: hisob serverdagi bil_zarba() bilan bitta-bitta bir xil
// =====================================================================
const BR = 2.6, BW = 200, BH = 100, BDT = 1 / 90, BTOR = 26, BMAX = 260;
const CHONTAK = [[0, 0, 6.6], [100, -1.2, 5.6], [200, 0, 6.6], [0, 100, 6.6], [100, 101.2, 5.6], [200, 100, 6.6]];
const SHAR_RANG = ['#f8fafc', '#facc15', '#2563eb', '#dc2626', '#7c3aed', '#f97316', '#16a34a', '#9f1239', '#111827', '#eab308', '#3b82f6', '#ef4444', '#a855f7', '#fb923c', '#22c55e', '#be123c'];

export function zarbaYurgiz(shar, dx, dy) {
  const b = shar.map((s) => (s ? [s[0], s[1], 0, 0] : null)), kir = [];
  b[0][2] = dx; b[0][3] = dy;
  let n = 0;
  const qadam = () => {
    if (n >= 1500) return false;
    n += 1;
    let yur = false;
    for (let i = 0; i < b.length; i += 1) {
      const s = b[i];
      if (!s || (s[2] === 0 && s[3] === 0)) continue;
      yur = true;
      s[0] += s[2] * BDT;
      s[1] += s[3] * BDT;
      const v = Math.sqrt(s[2] * s[2] + s[3] * s[3]), k = v - BTOR * BDT;
      if (k <= 0) { s[2] = 0; s[3] = 0; } else { s[2] = (s[2] * k) / v; s[3] = (s[3] * k) / v; }
      let tushdi = false;
      for (const [px, py, pr] of CHONTAK) { const a = s[0] - px, c = s[1] - py; if (a * a + c * c < pr * pr) { tushdi = true; break; } }
      if (tushdi) { b[i] = null; kir.push(i); continue; }
      if (s[0] < BR) { s[0] = BR; s[2] = -s[2] * 0.8; } else if (s[0] > BW - BR) { s[0] = BW - BR; s[2] = -s[2] * 0.8; }
      if (s[1] < BR) { s[1] = BR; s[3] = -s[3] * 0.8; } else if (s[1] > BH - BR) { s[1] = BH - BR; s[3] = -s[3] * 0.8; }
    }
    if (!yur) return false;
    for (let i = 0; i < b.length; i += 1) {
      const p = b[i];
      if (!p) continue;
      let pm = p[2] !== 0 || p[3] !== 0;
      for (let j = i + 1; j < b.length; j += 1) {
        const q = b[j];
        if (!q || !(pm || q[2] !== 0 || q[3] !== 0)) continue;
        const a = q[0] - p[0], c = q[1] - p[1], d2 = a * a + c * c;
        if (d2 >= 4 * BR * BR || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = a / d, ny = c / d, o = (2 * BR - d) / 2;
        p[0] -= nx * o; p[1] -= ny * o; q[0] += nx * o; q[1] += ny * o;
        const rel = (p[2] - q[2]) * nx + (p[3] - q[3]) * ny;
        if (rel > 0) { const im = rel * 0.97; p[2] -= im * nx; p[3] -= im * ny; q[2] += im * nx; q[3] += im * ny; pm = true; b.urildi = Math.max(b.urildi || 0, rel); }
      }
    }
    return true;
  };
  return { b, kir, qadam };
}

function buildBil() {
  const { THREE, scene, mesh, box, cyl, mat, flat, placeSign } = C, B = W.bil, g = new THREE.Group();
  g.add(flat(200, 150, mat('#a8a29e', { roughness: 0.9 }), B.x, B.y, 0.6));
  [[-92, -66], [92, -66], [-92, 66], [92, 66]].forEach(([a, b]) => g.add(cyl(3, 3.4, 78, mat('#78350f'), B.x + a, 39, B.y + b, 8)));
  [-66, 66].forEach((b) => g.add(box(212, 5, 6, mat('#7c2d12'), B.x, 80, B.y + b)));
  for (let i = -4; i <= 4; i += 1) g.add(box(4, 4, 156, mat('#9a3412'), B.x + i * 24, 84, B.y));
  [-37, 37].forEach((o, k) => {
    g.add(box(50, 6, 30, mat('#5b2c0f'), B.x + o, 20, B.y), box(45, 1, 25, mat('#15803d', { roughness: 1 }), B.x + o, 23.4, B.y));
    [[-21, -11], [21, -11], [-21, 11], [21, 11]].forEach(([a, b]) => g.add(cyl(1.6, 1.3, 18, mat('#5b2c0f'), B.x + o + a, 9, B.y + b, 6)));
    [[-22, -12], [0, -12.6], [22, -12], [-22, 12], [0, 12.6], [22, 12]].forEach(([a, b]) => g.add(cyl(1.6, 1.6, 0.4, mat('#0b0b0b'), B.x + o + a, 24, B.y + b, 10)));
    for (let i = 0; i < 9; i += 1) g.add(mesh(new THREE.SphereGeometry(0.95, 10, 8), mat(SHAR_RANG[(i + k * 5) % 16], { roughness: 0.25 }), B.x + o - 16 + ((i * 37) % 33), 24.8, B.y - 9 + ((i * 23) % 19)));
    g.add(box(16, 3, 8, mat('#14532d'), B.x + o, 62, B.y), mesh(new THREE.SphereGeometry(3, 10, 8), C.glow('#fef3c7', 1.2), B.x + o, 59, B.y, false), cyl(0.4, 0.4, 16, mat('#1f2937'), B.x + o, 71, B.y, 5));
  });
  g.add(placeSign('🎱 BILYARD', 150, 26, '#14532d', B.x, 100, B.y + 78));
  scene.add(g);
}

function bilView(body, st) {
  const { el, setHead, actionBtn, sm, row2 } = C, d = st.data;
  setHead('target', '🎱 Bilyard', 'Kim birinchi 8 ta sharni kiritsa — yutadi');
  if (!d) return;
  const bosh = (amal, b) => C.api(`/api/game/maydon/bilyard/${amal}`, { method: 'POST', body: b || {} }).then((x) => { bilQabul(st, x); C.twRe(st); }).catch(C.said);
  if (!st.x) {
    body.append(actionBtn('bot', 'Bot bilan o\'ynash', () => bosh('bot'), 'btn btn--primary btn--block'), actionBtn('users', "Do'st uchun stol ochish", () => bosh('och'), 'btn btn--ghost btn--block'));
    if (d.ochiq.length) body.append(el('h3', 'life-h3', 'Raqib kutayotganlar'));
    d.ochiq.forEach((o) => body.append(row2(o.name, 'Stol yonida kutyapti', sm('target', "O'ynash", () => bosh('kir', { id: o.id })))));
    body.append(el('p', 'sheet-note', "Botdan yutsangiz 1 500 so'm (kuniga 3 marta), do'stdan yutsangiz 2 500 so'm (kuniga 5 marta). Oq shar cho'ntakka tushsa, navbat raqibga o'tadi."));
    return;
  }
  const x = st.x;
  if (!st.cv) bilTuval(st);
  const kutish = !x.bot && x.ism.length < 2;
  const h = el('div', 'md-bil__hisob');
  x.ism.forEach((n, i) => { const c = el('div', `md-bil__kim${x.navbat === i && x.win === null ? ' is-on' : ''}`); c.append(el('span', '', i === x.men ? 'Siz' : n), el('b', '', String(st.koz ? st.koz[i] : x.ball[i]))); h.append(c); });
  const holat = el('p', 'md-bil__holat', kutish ? "Raqib kutilyapti. Do'stingizni shu ayvonga chaqiring" : '');
  st.holat = holat;
  body.append(h, st.cv, holat);
  if (x.win !== null && !st.anim) {
    body.append(el('p', 'md-hisob', x.win === x.men ? '🏆 Yutdingiz!' : 'Bu safar raqib yutdi'), el('p', 'sheet-note', `${x.sabab ? `${x.sabab}. ` : ''}${x.pul ? `+${fmt(x.pul)} so'm hisobingizga tushdi.` : ''}`),
      actionBtn('refresh', x.bot ? 'Yana o\'ynash' : 'Yangi stol', () => { st.x = null; st.koz = null; bosh(x.bot ? 'bot' : 'och'); }, 'btn btn--primary btn--block'));
    return;
  }
  if (!kutish) {
    const p = el('div', 'md-bil__kuch'), r = el('input');
    r.type = 'range'; r.min = '12'; r.max = String(BMAX); r.value = String(st.kuch || 130);
    r.setAttribute('aria-label', 'Zarba kuchi');
    r.addEventListener('input', () => { st.kuch = Number(r.value); });
    p.append(sm('arrow-left', '', () => { st.a -= 0.012; }, false), el('span', '', 'Kuch'), r, sm('rotate', '', () => { st.a += 0.012; }, false));
    st.tugma = actionBtn('target', 'Zarba', () => bilUr(st), 'btn btn--primary btn--block');
    body.append(p, st.tugma, actionBtn('x', "O'yindan chiqish", () => { C.api('/api/game/maydon/bilyard/chiq', { method: 'POST', body: { id: x.id } }).catch(() => {}); st.x = null; st.cv = null; st.koz = null; C.TW_LOAD_RE(st); }, 'btn btn--ghost btn--block'));
  }
  bilHolat(st);
}

function bilQabul(st, d) {
  const x = d.xona;
  if (!x) { st.x = null; return; }
  if (!st.x || st.x.id !== x.id) { st.n = x.n; st.koz = [...x.ball]; st.shar = x.shar; st.nav = []; st.anim = null; st.a = st.a ?? 0; st.kuch = st.kuch || 130; }
  st.x = x;
  x.yur.filter((z) => z.n > st.n).forEach((z) => { st.nav.push(z); st.n = z.n; });
  if (d.economy) C.setEconomy(d.economy);
}

const bilMening = (st) => st.x && st.x.win === null && !st.anim && !st.nav.length && st.x.navbat === st.x.men && (st.x.bot || st.x.ism.length > 1);

function bilHolat(st) {
  if (!st.holat || !st.x) return;
  const m = bilMening(st);
  if (st.tugma) st.tugma.disabled = !m || st.busy;
  const kim = st.anim ? st.anim.kim : st.x.navbat;
  if (st.x.bot || st.x.ism.length > 1) st.holat.textContent = st.x.win !== null && !st.anim ? '' : m ? 'Sizning navbatingiz: stolga bosib nishonga oling' : `${kim === st.x.men ? 'Zarbangiz' : `${st.x.ism[kim]} o'ynayapti`}…`;
}

function bilUr(st) {
  if (!bilMening(st) || st.busy) return;
  st.busy = true;
  const v = st.kuch, dx = Math.cos(st.a) * v, dy = Math.sin(st.a) * v;
  C.api('/api/game/maydon/bilyard/zarba', { method: 'POST', body: { id: st.x.id, dx, dy, dan: st.n } }).then((d) => { bilQabul(st, d); }).catch(C.said).finally(() => { st.busy = false; });
  bilHolat(st);
}

function bilTuval(st) {
  const cv = st.cv = document.createElement('canvas'), P = 9, K = 3;
  cv.className = 'md-bil';
  cv.width = (BW + P * 2) * K; cv.height = (BH + P * 2) * K;
  const g = cv.getContext('2d');
  const nishon = (e) => {
    if (!bilMening(st) || !st.shar[0]) return;
    const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * cv.width / K - P, y = ((e.clientY - r.top) / r.height) * cv.height / K - P;
    if (Math.hypot(x - st.shar[0][0], y - st.shar[0][1]) > 2) st.a = Math.atan2(y - st.shar[0][1], x - st.shar[0][0]);
  };
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); st.ush = true; nishon(e); });
  cv.addEventListener('pointermove', (e) => { if (st.ush || e.pointerType === 'mouse') nishon(e); });
  cv.addEventListener('pointerup', () => { st.ush = false; });
  const shar = (i, x, y) => {
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(x + 0.9, y + 1.1, BR, 0, 7); g.fill();
    g.fillStyle = SHAR_RANG[i]; g.beginPath(); g.arc(x, y, BR, 0, 7); g.fill();
    if (i > 8) { g.fillStyle = '#f8fafc'; g.beginPath(); g.arc(x, y, BR, -0.5, 0.5); g.fill(); g.beginPath(); g.arc(x, y, BR, Math.PI - 0.5, Math.PI + 0.5); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.arc(x - 0.9, y - 0.9, 0.7, 0, 7); g.fill();
  };
  let last = performance.now(), q = 0;
  const kadr = (t) => {
    if (C.sheetState() !== st || st.cv !== cv) return;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (!st.anim && st.nav.length) { const z = st.nav.shift(); st.anim = { ...z, s: (S.tezBil || zarbaYurgiz)(z.oldin, z.dx, z.dy), kut: 0.45, kn: 0 }; bilHolat(st); }
    if (st.anim) {
      const a = st.anim;
      if (a.kut > 0) { a.kut -= dt; st.shar = a.oldin; if (a.kut <= 0) C.sound.hit(); } else {
        q += dt * 1.25;
        let davom = true;
        while (q >= BDT && davom) { q -= BDT; davom = a.s.qadam(); }
        if (a.s.b.urildi > 25) C.sound.tok(a.s.b.urildi);
        a.s.b.urildi = 0;
        st.shar = a.s.b;
        while (a.kn < a.s.kir.length) { const i = a.s.kir[a.kn]; a.kn += 1; if (i) { st.koz[a.kim] += 1; C.sound.ding(); } else C.toast('Oq shar tushdi: navbat almashadi', 'warn'); C.twRe(st); }
        if (!davom) { q = 0; st.anim = null; st.shar = st.nav.length ? st.nav[0].oldin : st.x.shar; if (!st.nav.length) { st.koz = [...st.x.ball]; C.twRe(st); if (st.x.win === st.x.men && st.x.win !== null) C.sound.cash(); } }
      }
    }
    g.setTransform(K, 0, 0, K, 0, 0);
    g.fillStyle = '#4a2410'; g.fillRect(0, 0, BW + P * 2, BH + P * 2);
    g.fillStyle = '#6b3516'; g.fillRect(2, 2, BW + P * 2 - 4, BH + P * 2 - 4);
    g.translate(P, P);
    g.fillStyle = '#0f7a3d'; g.fillRect(-1.5, -1.5, BW + 3, BH + 3); g.fillStyle = '#12924a'; g.fillRect(0, 0, BW, BH);
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(50, 0); g.lineTo(50, BH); g.stroke();
    CHONTAK.forEach(([x, y, r]) => { g.fillStyle = '#0a0a0a'; g.beginPath(); g.arc(x, y, r * 0.86, 0, 7); g.fill(); });
    const oq = st.shar[0];
    if (bilMening(st) && oq && !st.busy) {
      const ux = Math.cos(st.a), uy = Math.sin(st.a);
      let l = 400, tegdi = null;
      st.shar.forEach((s, i) => { if (!i || !s) return; const a = s[0] - oq[0], c = s[1] - oq[1], p = a * ux + c * uy, e = a * a + c * c - p * p; if (p > 0 && e < 4 * BR * BR) { const m = p - Math.sqrt(4 * BR * BR - e); if (m > 0 && m < l) { l = m; tegdi = s; } } });
      for (const [k, o, m] of [[ux, oq[0], BW], [uy, oq[1], BH]]) { if (k > 0) { const m2 = (m - BR - o) / k; if (m2 < l) { l = m2; tegdi = null; } } else if (k < 0) { const m2 = (BR - o) / k; if (m2 < l) { l = m2; tegdi = null; } } }
      const gx = oq[0] + ux * l, gy = oq[1] + uy * l;
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.6; g.setLineDash([2.4, 2]); g.beginPath(); g.moveTo(oq[0], oq[1]); g.lineTo(gx, gy); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.arc(gx, gy, BR, 0, 7); g.stroke();
      if (tegdi) { const a = tegdi[0] - gx, c = tegdi[1] - gy, d = Math.hypot(a, c) || 1; g.strokeStyle = '#fde047'; g.beginPath(); g.moveTo(tegdi[0], tegdi[1]); g.lineTo(tegdi[0] + (a / d) * 22, tegdi[1] + (c / d) * 22); g.stroke(); }
      const k = 5 + (st.kuch / BMAX) * 20;
      g.strokeStyle = '#d6a45c'; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(oq[0] - ux * k, oq[1] - uy * k); g.lineTo(oq[0] - ux * (k + 62), oq[1] - uy * (k + 62)); g.stroke();
    }
    st.shar.forEach((s, i) => { if (s) shar(i, s[0], s[1]); });
    if (st.tugma && st.tugma.disabled !== (!bilMening(st) || Boolean(st.busy))) bilHolat(st);
    requestAnimationFrame(kadr);
  };
  requestAnimationFrame(kadr);
}

// =====================================================================
//  Karaoke: so'zlari va kuyi o'zimizniki; hamma bir vaqtda eshitadi
// =====================================================================
// kuy: [nota (yarim ton, 0 = A3), uzunlik (chorak)]; 32 zarb = 16 soniya, ikki marta aylanadi
const KUY = {
  mahalla: { b: 0.5, tur: 'triangle', akk: [0, 5, 7, 0], n: [[12, 1], [12, 0.5], [14, 0.5], [16, 1], [16, 1], [17, 1], [16, 0.5], [14, 0.5], [12, 2], [9, 1], [12, 1], [14, 1], [16, 1], [14, 2], [12, 2], [12, 1], [14, 1], [16, 1], [19, 1], [17, 1], [16, 1], [14, 2], [16, 1], [14, 0.5], [12, 0.5], [11, 1], [14, 1], [12, 4]],
    s: ['Ko\'chalar to\'la kulgi, quyosh ham shu yerda', 'Do\'stlarim bilan men har kuni safarda', 'Eshiklar ochiqdir, dasturxon kutadi', 'Mahallam bor ekan, ko\'nglim xotirjamdir', 'Yugur-yugur ertalab, maydonda to\'p bor', 'Kechqurun chiroqlar, hamma yana bir qator', 'Mahallam, mahallam, eng yaqin manzilim', 'Mahallam, mahallam, seni sevar dilim'] },
  kod: { b: 0.5, tur: 'square', akk: [-3, 1, -5, 0], n: [[9, 0.5], [9, 0.5], [12, 0.5], [14, 0.5], [16, 1], [14, 1], [12, 0.5], [14, 0.5], [12, 0.5], [9, 0.5], [7, 2], [9, 0.5], [9, 0.5], [12, 0.5], [14, 0.5], [16, 1], [19, 1], [17, 1], [16, 1], [14, 2], [16, 1], [16, 0.5], [17, 0.5], [16, 1], [14, 1], [12, 1], [14, 1], [16, 2], [14, 0.5], [12, 0.5], [11, 1], [12, 1], [9, 1], [9, 4]],
    s: ['Ochaman ekran, yozaman satr', 'Har bitta xato meni o\'rgatar', 'Ikki qavs ichida kichkina dunyo', 'Bir tugma bosilsa, yonadi go\'yo', 'Kod yozaman, kod yozaman', 'Bugun kichik, ertaga katta', 'Kod yozaman, to\'xtamayman', 'O\'z o\'yinim ishlaydi, mana'] },
  dost: { b: 0.5, tur: 'triangle', akk: [3, 0, 5, 7], n: [[15, 1], [12, 1], [15, 1], [17, 1], [19, 2], [17, 2], [15, 1], [17, 0.5], [15, 0.5], [12, 1], [10, 1], [12, 4], [15, 1], [12, 1], [15, 1], [17, 1], [19, 1], [20, 1], [22, 2], [20, 1], [19, 1], [17, 1], [15, 1], [15, 4]],
    s: ['Yo\'lim uzoq bo\'lsa ham, yonimda do\'stim bor', 'Yomg\'ir yog\'sa ustimga, bitta soyabon bor', 'Kulgisi baland uning, so\'zi doim rost', 'Yiqilsam, qo\'l beradi mening eng yaxshi do\'st', 'Do\'stim bor, do\'stim bor', 'Bitta nonni bo\'lamiz', 'Do\'stim bor, do\'stim bor', 'Birga marraga boramiz'] },
  bahor: { b: 0.5, tur: 'sine', akk: [0, 7, 9, 5], n: [[16, 0.5], [17, 0.5], [19, 1], [19, 1], [21, 1], [19, 1], [16, 1], [14, 1], [12, 1], [14, 0.5], [16, 0.5], [17, 1], [17, 1], [19, 1], [17, 1], [14, 3], [16, 0.5], [17, 0.5], [19, 1], [19, 1], [21, 1], [24, 1], [23, 1], [21, 1], [19, 1], [17, 1], [16, 1], [14, 1], [14, 1], [12, 3]],
    s: ['Novdalar uchida oppoq gul ochildi', 'Qaldirg\'och keldi-yu, osmon ham kuldi', 'Ariqda suv oqar, shoshilib chopib', 'Bolalar varrakni uchirar topib', 'Bahor keldi, bahor keldi', 'Yashil ko\'ylak kiydi yer', 'Bahor keldi, bahor keldi', 'Quyosh bizga salom der'] },
  neon: { b: 0.5, tur: 'sawtooth', akk: [-3, 5, 0, 7], n: [[21, 0.5], [21, 0.5], [21, 1], [19, 0.5], [16, 0.5], [16, 1], [14, 0.5], [16, 0.5], [19, 1], [16, 2], [21, 0.5], [21, 0.5], [21, 1], [24, 1], [23, 0.5], [19, 0.5], [21, 4], [17, 1], [17, 0.5], [19, 0.5], [21, 1], [19, 1], [17, 1], [16, 1], [14, 2], [12, 1], [14, 1], [16, 1], [14, 1], [9, 4]],
    s: ['Shahar uxlamaydi, chiroqlar yonar', 'Ko\'zgu kabi yo\'lda ranglar oqar', 'Rulni ushla mahkam, burilish yaqin', 'Shamol bilan birga uchamiz sekin', 'Neon tun, neon tun', 'Yulduzlar yerga tushgan', 'Neon tun, neon tun', 'Biz uchun yo\'l ochilgan'] },
};
const QATOR = 4.25;     // har bir misra necha soniya; oldida 2 soniya kirish

function buildKar() {
  const { THREE, scene, mesh, box, cyl, mat, glow, placeSign } = C, K = W.kar, g = new THREE.Group();
  g.add(cyl(9, 11, 3, mat('#1f2937'), K.x, 1.5, K.y, 20), cyl(0.9, 0.9, 40, mat('#94a3b8', { metalness: 0.7, roughness: 0.3 }), K.x, 22, K.y, 8), mesh(new THREE.SphereGeometry(3.6, 14, 10), mat('#111827', { roughness: 0.6 }), K.x, 44, K.y), cyl(2.4, 1.2, 9, mat('#334155'), K.x, 38, K.y, 10));
  [-1, 1].forEach((s) => g.add(box(12, 24, 11, mat('#111827'), K.x - 26, 12, K.y + s * 26), cyl(3.8, 3.8, 0.8, glow('#ec4899', 0.8), K.x - 19.5, 16, K.y + s * 26, 16)));
  g.children.slice(-1)[0].rotation.z = Math.PI / 2;
  g.children.slice(-3)[0].rotation.z = Math.PI / 2;
  g.add(placeSign('🎤 KARAOKE', 110, 20, '#be185d', K.x, 66, K.y));
  scene.add(g);
}

function karSync(k) {
  const old = S.k;
  S.k = k || null;
  if (!k) { if (old) karToxta(); return; }
  S.kStart = now() - k.yosh;
  if (!old || old.key !== k.key || old.song !== k.song) { karToxta(); S.kNota = 0; }
}
function karToxta() { if (S.kGain) { try { S.kGain.gain.setTargetAtTime(0, S.kCtx.currentTime, 0.08); } catch { /* yopilgan */ } S.kGain = null; } if (S.kar) S.kar.hidden = true; }

function karKuy(t, uzoq) {
  // Kuy oldindan 0,6 soniya navbatga qo'yiladi: tarmoq sekin bo'lsa ham uzilmaydi
  const a = C.sound.audio();
  if (!a) return;
  const { ctx, out } = a, q = KUY[S.k.song];
  if (!S.kGain) { S.kGain = ctx.createGain(); S.kGain.gain.value = 0; S.kGain.connect(out); S.kCtx = ctx; const s = Math.max(0, t); let z = 0; S.kLoop = q.n.reduce((x, y) => x + y[1], 0) * q.b; S.kIx = 0; S.kT = 2; while (S.kT < s) { S.kT += q.n[S.kIx % q.n.length][1] * q.b; S.kIx += 1; z += 1; if (z > 400) break; } S.kA = Math.floor(s / 2) + 1; }
  S.kGain.gain.setTargetAtTime(cl(1 - uzoq / 780, 0, 1) * 0.5, ctx.currentTime, 0.2);
  const nota = (yt, at, dur, tur, vol) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), w = ctx.currentTime + (at - t);
    o.type = tur; o.frequency.value = 220 * 2 ** (yt / 12);
    g.gain.setValueAtTime(0.0001, w); g.gain.linearRampToValueAtTime(vol, w + 0.03); g.gain.setValueAtTime(vol, w + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, w + dur);
    o.connect(g); g.connect(S.kGain); o.start(Math.max(ctx.currentTime, w)); o.stop(w + dur + 0.05);
  };
  while (S.kT < t + 0.6 && S.kT < S.k.secs - 1) { const [yt, d] = q.n[S.kIx % q.n.length]; if (S.kT >= t) nota(yt, S.kT, d * q.b * 0.95, q.tur, q.tur === 'sine' || q.tur === 'triangle' ? 0.3 : 0.1); S.kT += d * q.b; S.kIx += 1; }
  while (S.kA * 2 < t + 0.6 && S.kA * 2 < S.k.secs) { const r = q.akk[(S.kA - 1) % 4] - 12, at = S.kA * 2; if (at >= t) { [0, r === -8 + 1 ? 3 : 4, 7].forEach((x) => nota(r + x, at, 1.9, 'triangle', 0.1)); [0, 1].forEach((x) => nota(r - 12, at + x, 0.5, 'sine', 0.3)); } S.kA += 1; }
}

function karStep() {
  const k = S.k;
  if (!k) return;
  const t = now() - S.kStart, me = C.me(), uzoq = Math.hypot(me.x - W.kar.x, me.y - W.kar.y), q = KUY[k.song], tugadi = t > k.secs;
  if (t > k.secs + k.baho || uzoq > 880) { karSync(null); return; }
  if (!tugadi && t > -3) karKuy(t, uzoq); else if (tugadi && S.kGain) { S.kGain.gain.setTargetAtTime(0, S.kCtx.currentTime, 0.3); }
  if (!S.kar) {
    S.kar = C.el('section', 'md-kar');
    S.kar.append(C.el('small', 'md-kar__bosh'), C.el('p', 'md-kar__misra'), C.el('p', 'md-kar__keyin'), C.el('div', 'md-kar__baho'));
    document.body.append(S.kar);
  }
  const [bosh, mis, key, baho] = S.kar.children, i = Math.floor((t - 2) / QATOR);
  S.kar.hidden = false;
  const yoz = (e, x) => { if (e.textContent !== x) e.textContent = x; };
  yoz(bosh, `🎤 ${k.me ? 'Siz aytyapsiz' : k.name}${k.n ? ` · ${k.avg} yulduz, ${k.n} kishi` : ''}${k.me && k.pul ? ` · +${fmt(k.pul)} so'm` : ''}`);
  yoz(mis, tugadi ? (k.me ? 'Qarsaklar! Tomoshabinlar baho beryapti' : 'Qanday aytdi? Baho bering') : i < 0 ? `Boshlanishiga ${Math.max(1, Math.ceil(2 - t))}` : q.s[i] || '');
  mis.style.setProperty('--k', tugadi || i < 0 ? '0%' : `${cl(((t - 2) / QATOR - i) * 108, 0, 100)}%`);
  yoz(key, tugadi ? '' : k.me && t < 2 ? 'Mikrofonni yoqing (V) va kuylang' : q.s[i + 1] || '');
  const bh = !k.me && t > 5;
  if (baho.hidden !== !bh) baho.hidden = !bh;
  const sig = `${k.men || 0}`;
  if (bh && baho.dataset.sig !== sig) {
    baho.dataset.sig = sig;
    baho.replaceChildren(...[1, 2, 3, 4, 5].map((n) => { const b = C.el('button', n <= (k.men || 0) ? 'is-on' : '', '★'); b.type = 'button'; b.setAttribute('aria-label', `${n} yulduz`); b.addEventListener('click', () => post('karaoke/baho', { n }, (d) => { karSync(d.k); C.sound.ding(); })); return b; }));
  }
}

function karView(body, st) {
  const { el, setHead, row2, sm, actionBtn } = C, d = st.data;
  setHead('mic', '🎤 Karaoke', "So'zi ekranda chiqadi, do'stlar 1–5 yulduz beradi");
  if (!d) return;
  if (S.k && S.k.me) { body.append(el('p', 'sheet-note', 'Hozir siz aytyapsiz.'), actionBtn('x', "To'xtatish", () => post('karaoke/toxta', {}, () => C.closeSheet()), 'btn btn--ghost btn--block')); return; }
  d.kuylar.forEach((k) => body.append(row2(k.nom, `${KUY[k.id].s[0]}…`, sm('mic', 'Aytish', () => post('karaoke/boshla', { song: k.id }, (x) => { karSync(x.k); C.closeSheet(); C.toast('Mikrofonni yoqing (V): 3 soniyadan keyin boshlanadi 🎤', 'success'); })))));
  body.append(el('h3', 'life-h3', 'Shu haftaning ovozlari'));
  if (!d.top.length) body.append(el('p', 'sheet-note', "Hali hech kim kuylamadi. Birinchi bo'ling!"));
  d.top.forEach((t, i) => body.append(row2(`${i + 1}. ${t.name}`, `«${t.kuy}»: ${t.stars} yulduz, ${t.votes} kishi baho berdi`)));
  body.append(el('p', 'sheet-note', "Har bir yulduz uchun 200 so'm. O'zingizga baho berib bo'lmaydi."));
}

// =====================================================================
//  Ralli: tog' va cho'l orqali; yo'lboshchi keyingi burilishni aytib turadi
// =====================================================================
function buildRalli() {
  const { THREE, scene, box, cyl, mat, placeSign } = C, P = W.ralli.points, g = new THREE.Group();
  P.forEach((p, i) => {
    const q = P[(i + P.length - 1) % P.length], a = Math.atan2(p.y - q.y, p.x - q.x), nx = -Math.sin(a), nz = Math.cos(a);
    [-1, 1].forEach((s) => {
      const x = p.x + nx * 78 * s, z = p.y + nz * 78 * s;
      g.add(cyl(2, 2, i ? 44 : 78, mat(i ? '#f8fafc' : '#dc2626'), x, i ? 22 : 39, z, 8));
      const b = box(18, 12, 1.2, mat(i % 2 ? '#dc2626' : '#f97316'), x + Math.cos(a) * 9, i ? 38 : 70, z + Math.sin(a) * 9);
      b.rotation.y = -a;
      g.add(b);
    });
    if (!i) { const s = placeSign('🏜️ RALLI — START', 156, 26, '#b91c1c', p.x, 84, p.y, -a + Math.PI / 2); g.add(s); const s2 = placeSign('🏜️ RALLI — START', 156, 26, '#b91c1c', p.x, 84, p.y, -a - Math.PI / 2); g.add(s2); }
  });
  // Yo'l izi: nuqtalar orasidagi qumloq chiziq
  const eg = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(p.x, 0, p.y)), true, 'centripetal'), n = 260, v = [], ix = [];
  for (let i = 0; i <= n; i += 1) { const p = eg.getPointAt((i % n) / n), t = eg.getTangentAt((i % n) / n); v.push(p.x - t.z * 34, 0.9, p.z + t.x * 34, p.x + t.z * 34, 0.9, p.z - t.x * 34); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  const iz = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#8a6a3f', transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }));
  g.add(iz);
  scene.add(g);
  const tm = new THREE.SpriteMaterial({ map: chang(), color: '#d6b27a', transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < 34; i += 1) { const s = new THREE.Sprite(tm.clone()); s.visible = false; scene.add(s); S.chang.push({ s, t: 9 }); }
}
function chang() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = q; g.fillRect(0, 0, 64, 64);
  return new C.THREE.CanvasTexture(c);
}
function burilish(i) {
  const P = W.ralli.points, n = P.length, a = P[i % n], b = P[(i + 1) % n], c = P[(i + 2) % n];
  let d = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x);
  d = Math.atan2(Math.sin(d), Math.cos(d));
  const k = Math.abs(d) * 57.3, tomon = d > 0 ? "o'ngga" : 'chapga';
  return k < 18 ? "↑ To'g'ri, gazni bosing" : `${d > 0 ? '↱' : '↰'} ${k < 45 ? `Yengil ${tomon}` : k < 85 ? `Burilish ${tomon}` : `Keskin ${tomon}, sekinlang`}`;
}
function ralliBoshla() {
  C.api('/api/game/maydon/ralli/boshla', { method: 'POST' }).then(() => { S.ralli = { t0: now() + 3, i: 0, busy: false }; ralliNur(); C.sound.ding(); C.toast('3 soniyadan keyin start! Yashil nurlar bo\'ylab 3 aylana', 'success'); }).catch(C.said);
}
function ralliNur() {
  S.nur = C.dropBeacon(S.nur);
  if (!S.ralli) return;
  const P = W.ralli.points, p = P[(S.ralli.i + 1) % P.length];
  S.nur = C.makeBeacon(p.x, p.y, '#22c55e', 78);
}
function ralliChiq(sabab) {
  S.ralli = null; ralliNur();
  if (S.rHud) S.rHud.hidden = true;
  if (sabab) { C.toast(sabab, 'warn'); C.api('/api/game/maydon/ralli/chiq', { method: 'POST' }).catch(() => {}); }
}
function ralliStep(dt) {
  const me = C.me(), v = Math.hypot(me.vx || 0, me.vz || 0), qum = me.x < -120 && me.y > 2140 && me.y < 3710 && me.x > -2910;
  S.changAt = (S.changAt || 0) - dt;
  if (C.car() && qum && v > 160 && me.h < 8 && S.changAt <= 0) {
    S.changAt = 0.045;
    const q = S.chang.reduce((a, b) => (b.t > a.t ? b : a)), k = v ? 1 / v : 0;
    q.t = 0; q.r = 12 + Math.random() * 12;
    q.s.position.set(me.x - me.vx * k * 26 + (Math.random() - 0.5) * 18, 5, me.y - me.vz * k * 26 + (Math.random() - 0.5) * 18);
    q.s.visible = true;
    const O = C.world().town?.world2?.oasis; // vohada chang emas, suv sachraydi
    q.s.material.color.set(O && me.x > O.x && me.x < O.x + O.w && me.y > O.y && me.y < O.y + O.h ? '#e0f2fe' : '#d6b27a');
  }
  S.chang.forEach((q) => { if (!q.s.visible) return; q.t += dt; if (q.t > 1.1) { q.s.visible = false; return; } q.s.position.y += dt * 13; q.s.scale.setScalar(q.r * (1 + q.t * 2.6)); q.s.material.opacity = 0.42 * (1 - q.t / 1.1); });
  const r = S.ralli;
  if (!r) return;
  if (!C.car()) { ralliChiq('Mashinadan tushdingiz: ralli to\'xtadi'); return; }
  const P = W.ralli.points, n = P.length, p = P[(r.i + 1) % n], t = now() - r.t0, d = Math.hypot(p.x - me.x, p.y - me.y);
  if (!S.rHud) { S.rHud = C.el('div', 'md-ralli'); S.rHud.append(C.el('b'), C.el('span'), C.el('small')); document.body.append(S.rHud); }
  const [a, b, c] = S.rHud.children, yoz = (e, x) => { if (e.textContent !== x) e.textContent = x; };
  if (S.rHud.hidden || (S.rJoy = (S.rJoy || 0) - dt) <= 0) { // spidometr va uzatmani yopmasin
    S.rJoy = 0.5;
    const g = document.querySelector('.gearbox:not([hidden])') || document.querySelector('.speedo:not([hidden])'), q = g && g.getBoundingClientRect(), past = window.innerHeight < 760; // past ekranda mashinani to'smasin: yon tomonda
    S.rHud.classList.toggle('is-yon', past);
    S.rHud.style.top = past ? '' : `${Math.round((q && q.height ? q.bottom : 92) + 8)}px`;
  }
  S.rHud.hidden = false;
  yoz(a, t < 0 ? `Start: ${Math.ceil(-t)}` : `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`);
  yoz(b, burilish(r.i));
  yoz(c, `${Math.min(W.ralli.laps, Math.floor(r.i / n) + 1)}/${W.ralli.laps} aylana · nuqta ${(r.i % n) + 1}/${n}`);
  if (d < 150 && !r.busy && t > 0) {
    r.busy = true;
    C.api('/api/game/maydon/ralli/nuqta', { method: 'POST' }).then((x) => {
      if (S.ralli !== r) return;
      if (x.done) {
        ralliChiq(); C.sound.cash();
        if (x.economy) C.setEconomy(x.economy);
        C.toast(`🏁 Marra! ${x.time} soniya${x.best ? ', haftalik rekordingiz' : ''}${x.pay ? ` · +${fmt(x.pay)} so'm` : ''}`, 'success');
      } else { r.i = x.i; C.sound.ding(); ralliNur(); }
    }).catch((e) => { if (/boshlanmagan/.test(e.message)) ralliChiq(); }).finally(() => { setTimeout(() => { r.busy = false; }, 120); });
  }
}
function ralliView(body, st) {
  const { el, setHead, row2, actionBtn } = C, d = st.data, p = W.ralli.points[0];
  setHead('car', '🏜️ Tog\' va cho\'l rallisi', `${W.ralli.laps} aylana, ${W.ralli.points.length} ta nazorat nuqtasi`);
  body.append(actionBtn('navigation', "Startga yo'l", () => guide(p.x, p.y, 'Ralli starti'), 'btn btn--primary btn--block'));
  if (d) { body.append(el('h3', 'life-h3', 'Haftalik eng tezlar')); if (!d.top.length) body.append(el('p', 'sheet-note', "Bu hafta hali hech kim marraga yetmadi.")); d.top.forEach((t, i) => body.append(row2(`${i + 1}. ${t.name}`, `${t.best} soniya`))); }
  body.append(el('p', 'sheet-note', "Mashinada boring (uchadigan mashina bo'lmaydi). Yo'lboshchi keyingi burilishni aytib turadi. Marra uchun 4 000 so'm, kuniga 5 marta."));
}

// =====================================================================
//  Rassom devori: 48×32 katak, 16 rang
// =====================================================================
const RANG = ['#f8fafc', '#94a3b8', '#334155', '#0b0f19', '#7c2d12', '#ef4444', '#f97316', '#facc15', '#84cc16', '#16a34a', '#14b8a6', '#38bdf8', '#2563eb', '#7c3aed', '#ec4899', '#fcd9b6'];
const RW = 48, RH = 32;
function pxChiz(cv, px, x0 = 0, y0 = 0, k = 1) { const g = cv.getContext('2d'); for (let i = 0; i < RW * RH; i += 1) { g.fillStyle = RANG[parseInt(px[i], 16)]; g.fillRect(x0 + (i % RW) * k, y0 + Math.floor(i / RW) * k, k, k); } }

function buildDevor() {
  const { THREE, scene, box, mat, placeSign } = C, D = W.devor, g = new THREE.Group(), cx = D.x + D.w / 2, cz = D.y + D.h / 2;
  g.add(box(D.w, 116, D.h, mat('#b45309', { roughness: 1 }), cx, 58, cz), box(D.w + 10, 5, D.h + 8, mat('#78350f'), cx, 118.5, cz));
  const cv = document.createElement('canvas');
  cv.width = 5 * 200; cv.height = 2 * 140;
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  S.devor = { cv, t };
  const old = new THREE.Mesh(new THREE.PlaneGeometry(D.w - 8, 108), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
  old.position.set(cx, 58, D.y + D.h + 0.6);
  g.add(old, placeSign('🎨 RASSOM DEVORI', 210, 28, '#be185d', cx, 142, cz));
  // Bo'yoq chelaklari
  ['#ef4444', '#facc15', '#2563eb', '#16a34a'].forEach((c, i) => g.add(C.cyl(6, 5, 10, mat('#cbd5e1', { metalness: 0.5, roughness: 0.4 }), D.x + 24 + i * 17, 5, D.y + 34, 12), C.cyl(5.2, 5.2, 0.6, mat(c), D.x + 24 + i * 17, 10.2, D.y + 34, 12)));
  scene.add(g);
  devorBoya([]);
}
function devorBoya(rasm) {
  const { cv, t } = S.devor, g = cv.getContext('2d');
  g.fillStyle = '#c2410c'; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = '#9a3412';
  for (let y = 0; y < 14; y += 1) for (let x = -1; x < 26; x += 1) g.fillRect(x * 40 + (y % 2) * 20, y * 20, 38, 1.6), g.fillRect(x * 40 + (y % 2) * 20, y * 20, 1.6, 20);
  for (let i = 0; i < 10; i += 1) {
    const x = (i % 5) * 200 + 4, y = Math.floor(i / 5) * 140 + 6;
    g.fillStyle = '#f8fafc'; g.fillRect(x, y, 192, 128);
    if (rasm[i]) pxChiz(cv, rasm[i].px, x, y, 4); else { g.fillStyle = '#e2e8f0'; g.fillRect(x + 4, y + 4, 184, 120); g.fillStyle = '#94a3b8'; g.font = '600 17px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText("Bo'sh joy: siz chizing", x + 96, y + 70); }
  }
  t.needsUpdate = true;
}
function devorYukla() { C.api('/api/game/maydon/devor').then((d) => { S.dv = d.v; devorBoya(d.rasm); }).catch(() => {}); }

function devorView(body, st) {
  const { el, setHead, actionBtn, sm } = C, d = st.data;
  setHead('sparkles', '🎨 Rassom devori', d ? `Bugun yana ${d.qoldi} ta rasm qo'ya olasiz` : '');
  if (!d) return;
  const tab = el('div', 'chips');
  [['kor', 'Rasmlar'], ['chiz', 'Chizish']].forEach(([k, n]) => { const b = el('button', `chip${(st.tab || 'kor') === k ? ' is-on' : ''}`, n); b.type = 'button'; b.addEventListener('click', () => { st.tab = k; C.twRe(st); }); tab.append(b); });
  body.append(tab);
  if (st.tab === 'chiz') { chizish(body, st); return; }
  const kart = (r) => {
    const c = el('div', 'md-rasm'), cv = el('canvas');
    cv.width = RW * 4; cv.height = RH * 4;
    pxChiz(cv, r.px, 0, 0, 4);
    const q = el('div', 'md-rasm__past'), nom = el('span', '', r.title ? `${r.title}. ${r.name}` : r.name), am = (a) => C.api(`/api/game/maydon/devor/${r.id}/${a}`, { method: 'POST' }).then(() => { C.TW_LOAD_RE(st); if (a === 'ochir') devorYukla(); }).catch(C.said);
    q.append(nom);
    if (!r.meniki) { const b = el('button', `md-yurak${r.men ? ' is-on' : ''}`, `♥ ${r.likes}`); b.type = 'button'; b.disabled = r.men; b.setAttribute('aria-label', 'Yoqdi'); b.addEventListener('click', () => am('yoqdi')); q.append(b); } else q.append(el('span', 'md-yurak is-on', `♥ ${r.likes}`));
    if (r.meniki || C.owner()) { const b = el('button', 'md-yurak', 'O\'chirish'); b.type = 'button'; b.addEventListener('click', () => { if (window.confirm("Rasm devordan o'chirilsinmi?")) am('ochir'); }); q.append(b); }
    c.append(cv, q);
    return c;
  };
  if (d.top.some((r) => r.likes)) { body.append(el('h3', 'life-h3', 'Haftaning eng yaxshilari')); const g = el('div', 'md-rasmlar'); d.top.filter((r) => r.likes).forEach((r) => g.append(kart(r))); body.append(g); }
  body.append(el('h3', 'life-h3', 'Devordagi rasmlar'));
  const g = el('div', 'md-rasmlar');
  d.rasm.forEach((r) => g.append(kart(r)));
  if (!d.rasm.length) body.append(el('p', 'sheet-note', "Devor hali bo'sh. Birinchi rasmni siz chizing!"));
  body.append(g, actionBtn('sparkles', 'Rasm chizish', () => { st.tab = 'chiz'; C.twRe(st); }, 'btn btn--primary btn--block'), el('p', 'sheet-note', "Kunning birinchi rasmi uchun 800 so'm, har bir yurak uchun 150 so'm. Haftaning eng yaxshi rasmiga 10 000 so'm."));
}

function chizish(body, st) {
  const { el, actionBtn, sm } = C;
  if (!st.px) { let q = ''; try { q = localStorage.getItem('md_rasm') || ''; } catch { /* yopiq */ } st.px = /^[0-9a-f]{1536}$/.test(q) ? [...q] : new Array(RW * RH).fill('0'); st.rang = 5; st.qalam = 1; st.asbob = 'qalam'; st.orqa = []; }
  const cv = el('canvas', 'md-tuval'), K = 10, g = cv.getContext('2d');
  cv.width = RW * K; cv.height = RH * K;
  const toliq = () => { pxChiz(cv, st.px.join(''), 0, 0, K); g.strokeStyle = 'rgba(15,23,42,.1)'; g.lineWidth = 1; for (let i = 8; i < RW; i += 8) { g.beginPath(); g.moveTo(i * K + 0.5, 0); g.lineTo(i * K + 0.5, RH * K); g.stroke(); } for (let i = 8; i < RH; i += 8) { g.beginPath(); g.moveTo(0, i * K + 0.5); g.lineTo(RW * K, i * K + 0.5); g.stroke(); } };
  const saqla = () => { try { localStorage.setItem('md_rasm', st.px.join('')); } catch { /* yopiq */ } };
  const qoy = (x, y) => { const h = st.rang.toString(16), o = Math.floor((st.qalam - 1) / 2); for (let a = -o; a < st.qalam - o; a += 1) for (let b = -o; b < st.qalam - o; b += 1) { const u = x + a, w = y + b; if (u >= 0 && w >= 0 && u < RW && w < RH && st.px[w * RW + u] !== h) { st.px[w * RW + u] = h; g.fillStyle = RANG[st.rang]; g.fillRect(u * K, w * K, K, K); } } };
  const joy = (e) => { const r = cv.getBoundingClientRect(); return [Math.floor(((e.clientX - r.left) / r.width) * RW), Math.floor(((e.clientY - r.top) / r.height) * RH)]; };
  let ush = null;
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
    st.orqa.push(st.px.join('')); if (st.orqa.length > 30) st.orqa.shift();
    const [x, y] = joy(e);
    if (st.asbob === 'toldir') {
      const eski = st.px[y * RW + x], h = st.rang.toString(16);
      if (eski !== h) { const q = [[x, y]]; while (q.length) { const [a, b] = q.pop(); if (a < 0 || b < 0 || a >= RW || b >= RH || st.px[b * RW + a] !== eski) continue; st.px[b * RW + a] = h; q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } toliq(); }
      saqla(); return;
    }
    ush = [x, y]; qoy(x, y);
  });
  cv.addEventListener('pointermove', (e) => { if (!ush) return; const [x, y] = joy(e), n = Math.max(Math.abs(x - ush[0]), Math.abs(y - ush[1]), 1); for (let i = 1; i <= n; i += 1) qoy(Math.round(ush[0] + ((x - ush[0]) * i) / n), Math.round(ush[1] + ((y - ush[1]) * i) / n)); ush = [x, y]; });
  const tugat = () => { if (ush) { ush = null; toliq(); saqla(); } };
  cv.addEventListener('pointerup', tugat); cv.addEventListener('pointercancel', tugat);
  toliq();
  const pal = el('div', 'md-palitra');
  RANG.forEach((c, i) => { const b = el('button', st.rang === i ? 'is-on' : ''); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', `${i + 1}-rang`); b.addEventListener('click', () => { st.rang = i; pal.querySelectorAll('button').forEach((x, j) => x.classList.toggle('is-on', j === i)); }); pal.append(b); });
  const as = el('div', 'chips'), chip = (n, on, f) => { const b = el('button', `chip${on ? ' is-on' : ''}`, n); b.type = 'button'; b.addEventListener('click', () => { f(); C.twRe(st); }); as.append(b); };
  [1, 2, 4].forEach((n, i) => chip(['Ingichka', "O'rtacha", 'Yo\'g\'on'][i], st.asbob === 'qalam' && st.qalam === n, () => { st.asbob = 'qalam'; st.qalam = n; }));
  chip("To'ldirish", st.asbob === 'toldir', () => { st.asbob = 'toldir'; });
  chip('Bekor qilish', false, () => { const q = st.orqa.pop(); if (q) { st.px = [...q]; saqla(); } });
  chip('Tozalash', false, () => { st.orqa.push(st.px.join('')); st.px.fill('0'); saqla(); });
  const nom = el('input', 'input');
  nom.placeholder = 'Rasm nomi (ixtiyoriy)'; nom.maxLength = 40; nom.value = st.nom || '';
  nom.addEventListener('input', () => { st.nom = nom.value; });
  nom.addEventListener('keydown', (e) => e.stopPropagation());
  body.append(cv, pal, as, nom, actionBtn('check', "Devorga qo'yish", () => post('devor', { px: st.px.join(''), title: st.nom || '' }, (x) => {
    C.sound.cash(); C.toast(x.pay ? `Rasmingiz devorda! +${fmt(x.pay)} so'm` : 'Rasmingiz devorda!', 'success');
    st.tab = 'kor'; st.nom = ''; st.px = null; try { localStorage.removeItem('md_rasm'); } catch { /* yopiq */ }
    C.TW_LOAD_RE(st); devorYukla();
  }), 'btn btn--primary btn--block'));
}

// =====================================================================
//  Bog'bonlar tanlovi
// =====================================================================
function bogView(body, st) {
  const { el, setHead, row2, sm } = C, d = st.data;
  setHead('sparkles', "🌷 Bog'bonlar tanlovi", d ? `Haftaning eng chiroyli hovlisi. Yana ${d.qoldi} ta ovozingiz bor` : '');
  if (!d) return;
  if (d.otgan && d.otgan.length) body.append(el('p', 'sheet-note', `O'tgan hafta g'oliblari: ${d.otgan.map((x) => `${x.name} (${x.n} ovoz)`).join(', ')}`));
  if (!d.hovli.length) body.append(el('p', 'sheet-note', "Hali hech kim qatnashmayapti. Hovlingizga kamida 3 ta gul eking yoki 10 ta blok qo'ying — tanlovga o'zi qo'shiladi."));
  d.hovli.forEach((h, i) => {
    const p = C.world().plots[h.plot], me = C.me(), yaqin = Math.hypot(me.x - p.x - p.w / 2, me.y - p.y - p.h / 2) < 230;
    const r = row2(`${i + 1}. ${h.meniki ? 'Sizning hovlingiz' : h.name}`, `${h.ovoz} ovoz · ${h.gul} ta gul, ${h.blok} ta blok`);
    if (!h.meniki && !h.men) r.append(yaqin ? sm('check', 'Ovoz berish', () => post(`bog/${h.plot}`, {}, (x) => { C.sound.ding(); C.toast(x.pay ? `Ovozingiz qabul qilindi! +${fmt(x.pay)} so'm` : 'Ovozingiz qabul qilindi!', 'success'); C.TW_LOAD_RE(st); })) : sm('navigation', "Borib ko'rish", () => guide(p.x + p.w / 2, p.gate === 'top' ? p.y - 20 : p.y + p.h + 20, `${h.name}ning hovlisi`), false));
    else if (h.men) r.append(el('span', 'md-yurak is-on', 'Ovoz berdingiz'));
    body.append(r);
  });
  body.append(el('p', 'sheet-note', `Ovoz berish uchun hovliga borib ko'ring. Dushanba kuni birinchi uchlik ${d.sovrin.map(fmt).join(', ')} so'm oladi.`));
}

// =====================================================================
//  Ramazon va Hayit
// =====================================================================
function bayramKor(tur) {
  if (S.b === tur) return;
  S.b = tur;
  if (S.bayram) { C.scene.remove(S.bayram); C.dispose(S.bayram); S.bayram = null; }
  if (!tur) return;
  const { THREE, scene, mesh, box, cyl, mat, glow, placeSign } = C, g = new THREE.Group(), R = tur === 'ramazon';
  const nuqta = [[2010, 480], [2330, 470], [2690, 480], [2700, 800], [2690, 1100], [2330, 1108], [2010, 1100], [2000, 800]];
  nuqta.forEach(([x, z], i) => {
    const [x2, z2] = nuqta[(i + 1) % nuqta.length], n = 9;
    g.add(cyl(1.6, 2, 112, mat('#334155'), x, 56, z, 8), mesh(new THREE.SphereGeometry(3.4, 10, 8), glow('#fde68a', 1.2), x, 114, z, false));
    for (let k = 1; k < n; k += 1) {
      const q = k / n, y = 110 - Math.sin(q * Math.PI) * 26, px = x + (x2 - x) * q, pz = z + (z2 - z) * q;
      if (R && k % 2 === 0) { // fonus
        const f = new THREE.Group(), c = ['#f59e0b', '#22c55e', '#38bdf8', '#e879f9'][(i + k) % 4];
        f.add(cyl(4.2, 3, 9, glow(c, 0.9), 0, 0, 0, 6), mesh(new THREE.ConeGeometry(4.6, 5, 6), mat('#b45309', { metalness: 0.6, roughness: 0.4 }), 0, 7, 0), cyl(0.3, 0.3, 8, mat('#475569'), 0, 13, 0, 4));
        f.position.set(px, y - 10, pz); f.userData.ph = i + k; g.add(f);
      } else if (R) g.add(mesh(new THREE.OctahedronGeometry(2.6), glow('#fde68a', 1), px, y, pz, false));
      else { const f = mesh(new THREE.ConeGeometry(5, 10, 3), mat(['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#ec4899'][(i + k) % 5]), px, y - 3, pz); f.rotation.x = Math.PI; g.add(f); }
    }
  });
  // Hilol va yulduz
  const h = new THREE.Shape(); h.absarc(0, 0, 26, 0.9, Math.PI * 2 - 0.9, false); h.absarc(11, 0, 20.6, Math.PI * 2 - 1.42, 1.42, true);
  const hil = new THREE.Mesh(new THREE.ExtrudeGeometry(h, { depth: 4, bevelEnabled: false, curveSegments: 30 }), glow('#fde047', 1.1));
  hil.position.set(2370, 172, 640);
  const yul = mesh(new THREE.OctahedronGeometry(7), glow('#fef9c3', 1.4), 2386, 172, 642, false);
  g.add(hil, yul, cyl(1.6, 2.2, 146, mat('#475569'), 2370, 73, 642, 8), placeSign({ ramazon: '🌙 RAMAZON MUBORAK', hayit: '🌙 HAYIT MUBORAK!', qurbon: '🐑 QURBON HAYITI MUBORAK!' }[tur], 250, 32, R ? '#065f46' : '#7c3aed', 2370, 126, 646));
  if (R) { // iftorlik dasturxoni
    const I = W.iftor;
    g.add(box(84, 1, 40, mat('#b91c1c'), I.x, 1.2, I.y), box(74, 1, 32, mat('#fef3c7'), I.x, 2, I.y));
    [[-26, -6], [0, 6], [26, -4], [-12, 9], [14, -9]].forEach(([a, b], i) => g.add(cyl(6, 5, 2, mat('#f8fafc'), I.x + a, 3.4, I.y + b, 16), cyl(4.6, 5.2, 2.4, mat(['#d97706', '#7c2d12', '#facc15', '#16a34a', '#dc2626'][i]), I.x + a, 5, I.y + b, 14)));
    g.add(cyl(3, 4.4, 9, mat('#1d4ed8', { roughness: 0.3 }), I.x + 36, 6.5, I.y + 9, 14), placeSign('🍽️ IFTORLIK', 96, 18, '#065f46', I.x, 34, I.y - 26));
  }
  S.bayram = g; S.hilol = hil;
  scene.add(g);
}
function bayramSpot() {
  if (!S.b) return null;
  const me = C.me();
  if (S.b === 'ramazon' && C.twNear(W.iftor, 95)) return { kind: 'fun', d: 0, text: '🌙 Iftorlik dasturxoni', act: () => post('bayram/iftor', {}, (d) => { C.sound.cash(); C.toast(d.text, 'success'); }) };
  if (S.eshik.size >= 10) return null;
  for (const r of C.plots().values()) {
    if (!r.owner || r.home === undefined || S.eshik.has(r.plot) || r.owner === C.myKey()) continue;
    const p = C.world().plots[r.plot], gx = p.x + p.w / 2, gz = p.gate === 'top' ? p.y : p.y + p.h;
    if (Math.abs(me.x - gx) < 60 && Math.abs(me.y - gz) < 60) return { kind: 'fun', d: 0, text: S.b === 'ramazon' ? "🌙 «Ramazon aytib keldik eshigingizga…»" : "🎁 Hayitlikka kirish", act: () => post('bayram/eshik', { plot: r.plot }, (d) => { S.eshik = new Set(d.plots); C.sound.cash(); C.toast(`${d.text} (${d.eshik}/${d.max})`, 'success'); }) };
  }
  return null;
}
function bayramView(body, st) {
  const { el, setHead, sm, row2 } = C, d = st.data;
  setHead('gift', '🌙 Bayramlar', 'Ramazon oyi, Ramazon hayiti va Qurbon hayiti');
  if (!d) return;
  if (d.bayram) {
    body.append(el('p', 'md-hisob', `${d.bayram.nom}${d.bayram.kun ? `, ${d.bayram.kun}-kun` : ''}`));
    if (d.bayram.tur === 'ramazon') body.append(row2('Iftorlik dasturxoni', d.iftor ? 'Bugun iftorlik qildingiz' : "Soat 17:00 dan keyin, 2 000 so'm", sm('navigation', "Yo'l", () => guide(W.iftor.x, W.iftor.y, 'Iftorlik'))), row2('Ramazon aytish', `Uylarga boring va F bosing: bugun ${d.eshik}/${d.eshik_max} uy`));
    else body.append(row2('Hayitlik', `Qo'shnilar eshigiga boring va F bosing: bugun ${d.eshik}/${d.eshik_max} uy`));
  } else body.append(el('p', 'sheet-note', d.keyingi.nom ? `Keyingisi: ${d.keyingi.nom}, ${d.keyingi.sana} atrofida (${d.keyingi.kun} kundan keyin). O'shanda shahar o'zi bezanadi.` : 'Hozir bayram emas.'));
  if (d.owner) {
    body.append(el('h3', 'life-h3', "Owner: bezakni qo'lda yoqish"));
    const c = el('div', 'chips');
    [['auto', 'Taqvim bo\'yicha'], ['ramazon', 'Ramazon'], ['hayit', 'Ramazon hayiti'], ['qurbon', 'Qurbon hayiti'], ['yoq', "O'chiq"]].forEach(([k, n]) => { const b = el('button', `chip${d.rejim === k ? ' is-on' : ''}`, n); b.type = 'button'; b.addEventListener('click', () => post('bayram/rejim', { rejim: k }, () => { C.toast('Bir necha soniyada hamma uchun o\'zgaradi', 'success'); C.TW_LOAD_RE(st); })); c.append(b); });
    body.append(c, el('p', 'sheet-note', "Taqvim hisobi rasmiy sanadan 1 kun farq qilishi mumkin."));
  }
}

// =====================================================================
//  O'yin bilan bog'lanish: sinxron, har kadr, F tugmasi, oynalar
// =====================================================================
export function sync(d) {
  if (!d || !S.built) return;
  volSync(d.v || null);
  karSync(d.k || null);
  bayramKor(d.b || '');
  if (d.e) S.eshik = new Set(d.e);
  if (d.d !== S.dv && !S.dvBusy) { S.dvBusy = true; S.dv = d.d; setTimeout(() => { S.dvBusy = false; devorYukla(); }, 400); }
}

export function step(dt) {
  if (!S.built || !C.me()) return;
  const me = C.me(), V = W.vol, yaqin = S.v && Math.hypot(me.x - V.x - V.w / 2, me.y - V.y - V.h / 2) < 700;
  volStep(dt);
  karStep();
  ralliStep(dt);
  if (S.bayram) { const t = now(); S.bayram.children.forEach((f) => { if (f.userData.ph) f.rotation.z = Math.sin(t * 1.4 + f.userData.ph) * 0.12; }); S.hilol.rotation.y = Math.sin(t * 0.5) * 0.25; }
  if (!S.vHud) { S.vHud = C.el('div', 'town-hud md-vhud'); S.vHud.hidden = true; document.body.append(S.vHud); }
  const kor = yaqin && S.v.phase !== 'lobby' && !S.ralli;
  if (S.vHud.hidden === kor) S.vHud.hidden = !kor;
  if (kor) { const x = `🏐 Ko'klar ${S.v.score[0]} : ${S.v.score[1]} Qizillar`; if (S.vHud.textContent !== x) S.vHud.textContent = x; }
}

export function spot(car) {
  if (!S.built) return null;
  const me = C.me(), V = W.vol, v = S.v;
  if (car) {
    if (!S.ralli && W.ralli.cars.includes(car.id) && C.twNear(W.ralli.points[0], 150)) return { kind: 'fun', d: 0, text: '🏜️ Ralli — start olish', act: ralliBoshla };
    return null;
  }
  if (v && v.phase === 'play' && v.me && S.vb && S.vb.side === v.me && S.vSent !== S.vb.id && Math.hypot(me.x - S.vb.x1, me.y - S.vb.y1) < 105) return { kind: 'fun', d: 0, text: '🏐 Urish!', act: volUr };
  if (me.x > V.x - 70 && me.x < V.x + V.w + 60 && me.y > V.y - 60 && me.y < V.y + V.h + 60 && !(v && v.phase === 'play' && v.me)) return { kind: 'fun', d: 1, text: v && v.me ? "🏐 Voleybol — o'yinni boshlash" : "🏐 Voleybol — jamoaga qo'shilish", act: () => C.openTw('mdVoley') };
  if (C.twNear(W.bil, 120)) return { kind: 'fun', d: 1, text: "🎱 Bilyard o'ynash", act: () => C.openTw('mdBil') };
  if (C.twNear(W.kar, 62)) return { kind: 'fun', d: 0, text: S.k && S.k.me ? "🎤 Karaokeni to'xtatish" : "🎤 Karaoke — qo'shiq aytish", act: () => C.openTw('mdKar') };
  const D = W.devor;
  if (me.x > D.x - 30 && me.x < D.x + D.w + 30 && me.y > D.y && me.y < D.y + 130) return { kind: 'fun', d: 1, text: '🎨 Rassom devori — rasm chizish', act: () => C.openTw('mdDevor') };
  return bayramSpot();
}

export const TW_LOAD = {
  mdVoley: () => {},
  mdBil: (st) => {
    st.x = null; st.cv = null;
    if (window.Tez && !S.tezBil) window.Tez.bilyard().then((f) => { S.tezBil = f; }).catch(() => {}); // Rust hisobi; ochilmasa JS nusxasi
    C.api('/api/game/maydon/bilyard').then((d) => { st.data = d; if (d.xona) bilQabul(st, d); C.twRe(st); }).catch(C.said);
    if (st.timer) return;
    C.twPoll(st, () => {
      if (!st.x) { C.api('/api/game/maydon/bilyard').then((d) => { if (st.x) return; const a = JSON.stringify(d.ochiq); if (a !== JSON.stringify(st.data && st.data.ochiq)) { st.data = d; C.twRe(st); } }).catch(() => {}); return; }
      if (st.x.bot || st.x.win !== null || st.busy || st.anim) return;
      if (st.x.ism.length > 1 && st.x.navbat === st.x.men && st.x.vaqt > 3 && Math.random() < 0.6) return;
      const eski = `${st.x.ism.length}${st.x.navbat}${st.x.win}`;
      C.api('/api/game/maydon/bilyard/holat', { method: 'POST', body: { id: st.x.id, dan: st.n } }).then((d) => { bilQabul(st, d); if (`${st.x.ism.length}${st.x.navbat}${st.x.win}` !== eski && !st.nav.length) { st.shar = st.x.shar; st.koz = [...st.x.ball]; C.twRe(st); } }).catch((e) => { if (/topilmadi/.test(e.message)) { C.TW_LOAD_RE(st); } });
    }, 1500);
  },
  mdKar: (st) => C.twLoad(st, '/api/game/maydon/karaoke'),
  mdRalli: (st) => C.twLoad(st, '/api/game/maydon/ralli'),
  mdDevor: (st) => C.twLoad(st, '/api/game/maydon/devor'),
  mdBog: (st) => C.twLoad(st, '/api/game/maydon/bog'),
  mdBayram: (st) => C.twLoad(st, '/api/game/maydon/bayram'),
};
export const TW_VIEWS = { mdVoley: voleyView, mdBil: bilView, mdKar: karView, mdRalli: ralliView, mdDevor: devorView, mdBog: bogView, mdBayram: bayramView };

// Menyudagi «Yangi joylar» bo'limi
export function joylar() {
  const V = W.vol, D = W.devor;
  return [
    ['🏐 Voleybol 3×3', "Do'stlar yoki botlar bilan", () => guide(V.x + V.w / 2, V.y + V.h + 20, 'Voleybol')],
    ['🎱 Bilyard', "Bot yoki do'st bilan", () => guide(W.bil.x, W.bil.y + 60, 'Bilyard')],
    ['🎤 Karaoke', "Voleybol maydoni yonida", () => guide(W.kar.x, W.kar.y, 'Karaoke')],
    ['🏜️ Ralli', "Tog' va cho'l orqali uzoq poyga", () => C.openTw('mdRalli')],
    ['🎨 Rassom devori', 'Shahar devoriga rasm chizing', () => guide(D.x + D.w / 2, D.y + 60, 'Rassom devori')],
    ["🌷 Bog'bonlar tanlovi", 'Eng chiroyli hovliga ovoz bering', () => C.openTw('mdBog')],
    ['🌙 Bayramlar', 'Ramazon va Hayit: bezak, hayitlik', () => C.openTw('mdBayram')],
  ];
}
