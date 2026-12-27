// «Kod maktabi»: Kod zindoni (har eshikda bitta kod savoli) va Python robot — o'yinchi yozgan kod robotni yurgizadi.
// Server tomoni — py/game_kod.py. Python brauzerning o'zida bajariladi (mini_python.js), serverga faqat robotning izi boradi.
let C = null, W = null;
const S = { built: false, z: null, eshik: [], rob: null, anim: null, chiroq: [] };
const now = () => performance.now() / 1000;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const TIL = { html: 'HTML', css: 'CSS', js: 'JavaScript', python: 'Python' };

export function init(ctx) {
  C = ctx;
  W = C.world().kod;
  if (!W || S.built) return;
  S.built = true;
  buildOgiz();
  buildZindon();
  buildMaydon();
}

// ---- To'siqlar: yopiq eshikning balandligi 60, ochilganda 0 (shu obyektning o'zi o'zgaradi)
export function solids() {
  if (!W) return [];
  const Z = W.zin, out = [], m = W.maydon, O = W.ogiz;
  S.eshik = [];
  for (let i = 0; i < Z.eshik; i += 1) {
    const y = Z.y + Z.xona * (i + 1) - 6, yarim = (Z.w - 110) / 2;
    out.push({ x: Z.x, y, w: yarim, h: 12, top: 60 }, { x: Z.x + Z.w - yarim, y, w: yarim, h: 12, top: 60 });
    const e = { x: Z.x + yarim, y, w: 110, h: 12, top: 60 };
    S.eshik.push(e);
    out.push(e);
  }
  out.push({ x: O.x - 62, y: O.y - 40, w: 124, h: 44, top: 110 }, { x: m.x + 128, y: m.y - 22, w: 30, h: 10, top: 20 });
  eshikHolat();
  return out;
}
function eshikHolat() {
  S.eshik.forEach((e, i) => { e.top = S.z && S.z.d > i ? 0 : 60; });
}

// =====================================================================
//  Kod zindoni
// =====================================================================
function tosh(rang, a, b) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = b; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 4; y += 1) for (let x = -1; x < 3; x += 1) { g.fillStyle = (x * 7 + y * 5) % 3 ? rang : a; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); }
  const t = new C.THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = C.THREE.RepeatWrapping;
  t.colorSpace = C.THREE.SRGBColorSpace;
  return t;
}
function buildOgiz() {
  const { THREE, scene, box, cyl, mat, glow, mesh, placeSign } = C, O = W.ogiz, g = new THREE.Group(), q = mat('#475569', { roughness: 1 }), t = mat('#334155', { roughness: 1 });
  g.add(box(124, 100, 40, q, O.x, 50, O.y - 18), box(136, 12, 48, t, O.x, 104, O.y - 18));
  for (let i = -2; i <= 2; i += 1) g.add(box(16, 14, 48, t, O.x + i * 28, 117, O.y - 18));
  g.add(box(56, 74, 4, mat('#0b0f19'), O.x, 37, O.y + 3));
  for (let i = -2; i <= 2; i += 1) g.add(cyl(1.4, 1.4, 74, mat('#94a3b8', { metalness: 0.7, roughness: 0.35 }), O.x + i * 11, 37, O.y + 6, 6));
  [-1, 1].forEach((s) => g.add(cyl(2, 1.4, 16, mat('#78350f'), O.x + s * 42, 44, O.y + 8, 6), mesh(new THREE.SphereGeometry(5, 10, 8), glow('#fb923c', 1.6), O.x + s * 42, 55, O.y + 8, false)));
  g.add(placeSign('🗝️ KOD ZINDONI', 170, 28, '#4c1d95', O.x, 142, O.y));
  scene.add(g);
}
function buildZindon() {
  const { THREE, scene, box, cyl, mat, glow, mesh } = C, Z = W.zin, g = new THREE.Group(), cx = Z.x + Z.w / 2, cz = Z.y + Z.h / 2;
  const pol = tosh('#3b4252', '#434c5e', '#2b303b'), dv = tosh('#4b5568', '#566176', '#333a47');
  pol.repeat.set(7, 43); dv.repeat.set(3, 1);
  const yer = new THREE.Mesh(new THREE.PlaneGeometry(Z.w + 900, Z.h + 900), new THREE.MeshBasicMaterial({ color: '#05070d' }));
  yer.rotation.x = -Math.PI / 2; yer.position.set(cx, 0.3, cz);
  const p2 = new THREE.Mesh(new THREE.PlaneGeometry(Z.w, Z.h), new THREE.MeshStandardMaterial({ map: pol, roughness: 1 }));
  p2.rotation.x = -Math.PI / 2; p2.position.set(cx, 0.8, cz); p2.receiveShadow = true;
  const devor = new THREE.MeshStandardMaterial({ map: dv, roughness: 1 }), uzun = tosh('#4b5568', '#566176', '#333a47');
  uzun.repeat.set(40, 1);
  const um = new THREE.MeshStandardMaterial({ map: uzun, roughness: 1 });
  g.add(yer, p2, box(12, 96, Z.h, um, Z.x - 6, 48, cz), box(12, 96, Z.h, um, Z.x + Z.w + 6, 48, cz), box(Z.w + 24, 96, 12, devor, cx, 48, Z.y - 6), box(Z.w + 24, 96, 12, devor, cx, 48, Z.y + Z.h + 6));
  const yarim = (Z.w - 110) / 2, temir = mat('#64748b', { metalness: 0.7, roughness: 0.4 }), oltin = mat('#fbbf24', { metalness: 0.7, roughness: 0.3 });
  S.panjara = [];
  for (let i = 0; i < Z.eshik; i += 1) {
    const z = Z.y + Z.xona * (i + 1);
    g.add(box(yarim, 60, 12, devor, Z.x + yarim / 2, 30, z), box(yarim, 60, 12, devor, Z.x + Z.w - yarim / 2, 30, z), box(126, 12, 16, mat('#1e293b'), cx, 66, z));
    const e = new THREE.Group();
    for (let k = -4; k <= 4; k += 1) e.add(cyl(1.7, 1.7, 58, temir, k * 12, 29, 0, 6));
    [16, 42].forEach((y) => e.add(box(108, 4, 4, temir, 0, y, 0)));
    e.add(box(16, 14, 7, oltin, 0, 29, 2));
    e.position.set(cx, 0, z);
    g.add(e, raqam(i + 1, cx, 66, z + 9));
    S.panjara.push(e);
    [-1, 1].forEach((s) => { const o = mesh(new THREE.SphereGeometry(4.6, 10, 8), glow(['#fb923c', '#a78bfa', '#38bdf8'][i % 3], 1.7), cx + s * (Z.w / 2 - 14), 50, z - 130, false); g.add(cyl(1.8, 1.2, 15, mat('#78350f'), cx + s * (Z.w / 2 - 12), 40, z - 130, 6), o); S.chiroq.push(o); });
  }
  const K = W.sandiq, q = new THREE.Group();
  q.add(box(64, 26, 40, mat('#92400e', { roughness: 0.7 }), 0, 13, 0), box(68, 5, 44, oltin, 0, 27, 0), box(9, 13, 4, oltin, 0, 21, 22), box(6, 28, 43, oltin, -24, 14, 0), box(6, 28, 43, oltin, 24, 14, 0));
  S.qopqoq = new THREE.Group();
  S.qopqoq.add(cyl(20, 20, 64, mat('#a16207', { roughness: 0.6 }), 0, 0, 20, 18));
  S.qopqoq.children[0].rotation.z = Math.PI / 2;
  S.qopqoq.position.set(0, 28, -20);
  q.add(S.qopqoq, mesh(new THREE.CylinderGeometry(78, 78, 1, 30), glow('#fde047', 0.35), 0, 1.4, 0, false));
  q.position.set(K.x, 0, K.y);
  g.add(q);
  scene.add(g);
}
function raqam(n, x, y, z) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#0f172a'; g.fillRect(0, 0, 128, 64);
  g.fillStyle = '#fde047'; g.font = '800 44px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(`${n}`, 64, 34);
  const m = new C.THREE.Mesh(new C.THREE.PlaneGeometry(24, 12), new C.THREE.MeshBasicMaterial({ map: new C.THREE.CanvasTexture(c) })), o = m.clone(), q = new C.THREE.Group();
  o.rotation.y = Math.PI; o.position.z = -18;
  q.add(m, o);
  q.position.set(x, y, z);
  return q;
}

const zin = (amal, body) => C.api(`/api/game/kod/zindon/${amal}`, { method: 'POST', body: body || {} });
function zinQabul(z) {
  const old = S.z;
  S.z = z && z.d >= 0 ? { ...z, t0: now() - z.t } : null;
  if (S.z && old && old.t0 && Math.abs(old.t0 - S.z.t0) < 1.5) S.z.t0 = old.t0;
  eshikHolat();
}
export const ichida = () => { if (!S.built) return false; const m = C.me(), Z = W.zin; return m && m.x > Z.x - 40 && m.x < Z.x + Z.w + 40 && m.y > Z.y - 40 && m.y < Z.y + Z.h + 40; };
function kir() { zin('kir').then((d) => { zinQabul(d.z); C.closeSheet(); C.sound.ding(); C.toast("Zindonga kirdingiz: 8 ta eshik, 3 ta yurak. Eshikka borib F bosing 🗝️", 'success'); }).catch(C.said); }
function chiq() { zin('chiq').then(() => { zinQabul(null); C.closeSheet(); }).catch(C.said); }
function sandiq() {
  zin('sandiq').then((d) => {
    S.ochiq = now();
    C.sound.cash();
    if (d.economy) C.setEconomy(d.economy);
    zinQabul(null);
    C.toast(`🏆 Zindondan chiqdingiz: ${d.secs} soniya${d.best ? ', haftalik rekordingiz' : ''}${d.pay ? ` · +${C.formatNumber(d.pay)} so'm` : ''}`, 'success');
  }).catch(C.said);
}

function savolView(body, st) {
  const { el, setHead } = C, d = st.data;
  setHead('key', S.z ? `${S.z.d + 1}-eshik` : 'Eshik', "To'g'ri javob bersangiz, eshik ochiladi");
  if (!d || !d.savol) return;
  const q = d.savol, yu = el('p', 'kd-yurak', `${'❤️'.repeat(d.h)}${'🖤'.repeat(Math.max(0, W.zin.yurak - d.h))}`);
  yu.setAttribute('aria-label', `${d.h} ta yurak qoldi`);
  body.append(yu);
  if (st.eski) body.append(el('p', 'kd-xato', `Oldingi savolning to'g'ri javobi: ${st.eski}`));
  body.append(el('span', 'kd-til', TIL[q.til] || q.til));
  if (q.kod) body.append(el('pre', 'kd-kod', q.kod));
  body.append(el('p', 'kd-savol', q.q));
  const r = el('div', 'kd-javob');
  q.o.forEach((o, i) => {
    const b = el('button', 'kd-tugma', o);
    b.type = 'button';
    b.addEventListener('click', () => {
      if (st.busy) return;
      st.busy = true;
      zin('javob', { i }).then((x) => {
        st.busy = false;
        if (x.togri) {
          if (x.economy) C.setEconomy(x.economy);
          zinQabul(x); C.sound.cash(); C.closeSheet();
          C.toast(x.d >= W.zin.eshik ? '🗝️ Oxirgi eshik ochildi! Sandiq oldinda' : `🔓 Eshik ochildi: ${x.d}/${W.zin.eshik}${x.pay ? ` · +${C.formatNumber(x.pay)} so'm` : ''}`, 'success');
        } else if (x.tugadi) {
          zinQabul(null); C.closeSheet();
          C.toast(`Yuraklar tugadi. To'g'ri javob: ${x.javob}. Yana urinib ko'ring!`, 'warn');
        } else { zinQabul(x); st.eski = x.javob; st.data = x; C.toast('Xato: bitta yurak ketdi, savol almashdi', 'warn'); C.twRe(st); }
      }).catch((e) => { st.busy = false; C.said(e); });
    });
    r.append(b);
  });
  body.append(r);
}

// =====================================================================
//  Python robot
// =====================================================================
const YON = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const joyi = (lv, h) => { for (let y = 0; y < 8; y += 1) for (let x = 0; x < 8; x += 1) if (lv.xarita[y][x] === h) return [x, y]; return null; };
const gullar = (lv) => { const s = new Set(); lv.xarita.forEach((q, y) => [...q].forEach((c, x) => { if (c === 'G') s.add(y * 8 + x); })); return s; };

// Kodni bajaradi: { iz: 'FFLRO…', xato, qator, out, javob, joy }
export function bajar(lv, kod) {
  const iz = [], g = gullar(lv);
  let [x, y] = joyi(lv, 'S'), d = lv.d ?? 1, javob = null;
  const r = window.MiniPython.run(kod, ({ bad, son }) => {
    const yoz = (a) => { if (iz.length >= 1500) bad("Robot juda ko'p yurdi: sikl to'xtamayaptimi?"); iz.push(a); };
    const bosh = (k) => { const q = (d + k + 4) % 4, u = x + YON[q][0], v = y + YON[q][1]; return u >= 0 && v >= 0 && u < 8 && v < 8 && lv.xarita[v][u] !== '#'; };
    const T = {
      yur: (n = 1) => { for (let i = 0, m = son(n); i < m; i += 1) { if (!bosh(0)) { iz.push('X'); bad("Robot to'siqqa urildi"); } yoz('F'); x += YON[d][0]; y += YON[d][1]; } return null; },
      chap: () => { yoz('L'); d = (d + 3) % 4; return null; }, ong: () => { yoz('R'); d = (d + 1) % 4; return null; },
      ol: () => { if (!g.has(y * 8 + x)) { iz.push('X'); bad("Bu katakda gul yo'q"); } yoz('O'); g.delete(y * 8 + x); return null; },
      yol_bor: () => bosh(0), yol_ong: () => bosh(1), yol_chap: () => bosh(-1), gul_bor: () => g.has(y * 8 + x), marra: () => lv.xarita[y][x] === 'F',
      javob: (n) => { javob = son(n); return null; },
    };
    Object.assign(T, { oldinga: T.yur, chapga: T.chap, ongga: T.ong, forward: T.yur, left: T.chap, right: T.ong });
    return { ...T, robot: T };
  });
  return { iz: iz.join(''), xato: r.error || null, qator: r.line, out: r.out, javob, gul: g.size, marra: lv.xarita[y][x] === 'F' || !joyi(lv, 'F') };
}

function buildMaydon() {
  const { THREE, scene, box, cyl, mat, glow, mesh, placeSign } = C, M = W.maydon, g = new THREE.Group(), k = M.k, L = k * 8;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const q = cv.getContext('2d');
  for (let y = 0; y < 8; y += 1) for (let x = 0; x < 8; x += 1) { q.fillStyle = (x + y) % 2 ? '#1e3a5f' : '#24466f'; q.fillRect(x * 32, y * 32, 32, 32); q.strokeStyle = 'rgba(125,211,252,.35)'; q.strokeRect(x * 32 + 0.5, y * 32 + 0.5, 31, 31); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  const pol = new THREE.Mesh(new THREE.PlaneGeometry(L, L), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
  pol.rotation.x = -Math.PI / 2; pol.position.set(M.x + L / 2, 2.2, M.y + L / 2); pol.receiveShadow = true;
  const cha = mat('#0ea5e9', { roughness: 0.4 });
  g.add(pol, box(L + 10, 2, 5, cha, M.x + L / 2, 1.4, M.y - 2.5), box(L + 10, 2, 5, cha, M.x + L / 2, 1.4, M.y + L + 2.5), box(5, 2, L, cha, M.x - 2.5, 1.4, M.y + L / 2), box(5, 2, L, cha, M.x + L + 2.5, 1.4, M.y + L / 2));
  g.add(placeSign('🐍 PYTHON ROBOT', 180, 28, '#1d4ed8', M.x + L / 2, 74, M.y - 16), box(30, 20, 8, mat('#1f2937'), M.x + 143, 10, M.y - 17));
  const tm = new THREE.InstancedMesh(new THREE.BoxGeometry(k - 5, 20, k - 5), mat('#64748b', { roughness: 0.9 }), 64), gm = new THREE.InstancedMesh(new THREE.SphereGeometry(5.4, 10, 8), glow('#f472b6', 0.7), 64), pm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.9, 0.9, 11, 5), mat('#16a34a'), 64);
  [tm, gm, pm].forEach((m) => { m.frustumCulled = false; m.castShadow = true; g.add(m); });
  const by = new THREE.Group();
  by.add(cyl(1, 1, 38, mat('#f8fafc'), 0, 19, 0, 6), box(19, 12, 1, mat('#ef4444'), 10, 32, 0));
  g.add(by);
  // Robot: g'ildirakli kichkina quti, ko'zlari old tomonda (+x)
  const r = new THREE.Group(), oq = mat('#e2e8f0', { roughness: 0.35, metalness: 0.2 });
  r.add(box(17, 12, 15, mat('#2563eb', { roughness: 0.4 }), 0, 10, 0), box(14, 11, 14, oq, 1, 22, 0), box(2, 6, 11, mat('#0b1220'), 8, 22, 0), cyl(0.7, 0.7, 7, mat('#94a3b8'), 0, 31, 0, 5));
  r.add(mesh(new THREE.SphereGeometry(1.9, 8, 6), glow('#facc15', 1.4), 0, 35, 0, false));
  [-3, 3].forEach((z) => r.add(mesh(new THREE.SphereGeometry(1.7, 8, 6), glow('#22d3ee', 1.6), 9, 22.5, z, false)));
  [[-5, -8], [5, -8], [-5, 8], [5, 8]].forEach(([a, b]) => { const w = cyl(4, 4, 3, mat('#111827'), a, 4.4, b, 12); w.rotation.x = Math.PI / 2; r.add(w); });
  g.add(r);
  scene.add(g);
  S.rob = { g: r, tm, gm, pm, by };
  sahna({ xarita: W.xarita, d: 1 });
}
const kx = (x) => W.maydon.x + (x + 0.5) * W.maydon.k;
const kz = (y) => W.maydon.y + (y + 0.5) * W.maydon.k;
function sahna(lv) {
  const { tm, gm, pm, by, g } = S.rob, m = new C.THREE.Matrix4(), nol = new C.THREE.Matrix4().makeScale(0, 0, 0), f = joyi(lv, 'F'), s = joyi(lv, 'S');
  for (let i = 0; i < 64; i += 1) {
    const x = i % 8, y = Math.floor(i / 8), c = lv.xarita[y][x];
    tm.setMatrixAt(i, c === '#' ? m.makeTranslation(kx(x), 12, kz(y)) : nol);
    gm.setMatrixAt(i, c === 'G' ? m.makeTranslation(kx(x), 14, kz(y)) : nol);
    pm.setMatrixAt(i, c === 'G' ? m.makeTranslation(kx(x), 7, kz(y)) : nol);
  }
  [tm, gm, pm].forEach((q) => { q.instanceMatrix.needsUpdate = true; });
  by.visible = Boolean(f);
  if (f) by.position.set(kx(f[0]) + 9, 2, kz(f[1]) - 9);
  g.position.set(kx(s[0]), 2.4, kz(s[1]));
  g.rotation.set(0, -(lv.d - 1) * Math.PI / 2, 0);
  S.lv = lv;
}
// Izni jonlantiradi: sahnadagi robot va oynadagi doska bir xil yuradi
function yurgiz(lv, iz, tugadi, kadr) {
  sahna(lv);
  const s = joyi(lv, 'S');
  S.anim = { lv, iz, i: 0, q: 0, dt: cl(8 / Math.max(1, iz.length), 0.045, 0.24), x: s[0], y: s[1], d: lv.d, a: lv.d, gul: gullar(lv), tugadi, kadr };
}
function animStep(dt) {
  const a = S.anim, r = S.rob;
  if (!a) return;
  a.q += dt / a.dt;
  while (a.q >= 1 && a.i < a.iz.length) {
    a.q -= 1;
    const c = a.iz[a.i];
    a.i += 1;
    if (c === 'F') { a.x += YON[a.d % 4][0]; a.y += YON[a.d % 4][1]; } else if (c === 'L') { a.d = (a.d + 3) % 4; a.a -= 1; } else if (c === 'R') { a.d = (a.d + 1) % 4; a.a += 1; } else if (c === 'O') {
      a.gul.delete(a.y * 8 + a.x);
      const nol = new C.THREE.Matrix4().makeScale(0, 0, 0);
      r.gm.setMatrixAt(a.y * 8 + a.x, nol); r.pm.setMatrixAt(a.y * 8 + a.x, nol);
      r.gm.instanceMatrix.needsUpdate = r.pm.instanceMatrix.needsUpdate = true;
      if (a.dt > 0.1) C.sound.ding();
    }
  }
  const c = a.iz[a.i], q = a.i < a.iz.length ? cl(a.q, 0, 1) : 0, f = c === 'F' ? q : c === 'X' ? Math.sin(q * Math.PI) * 0.35 : 0, b = c === 'L' ? -q : c === 'R' ? q : 0;
  const px = a.x + YON[a.d % 4][0] * f, py = a.y + YON[a.d % 4][1] * f, bur = a.a + b;
  r.g.position.set(kx(px), 2.4 + (c === 'O' ? Math.sin(q * Math.PI) * 6 : 0), kz(py));
  r.g.rotation.y = -(bur - 1) * Math.PI / 2;
  if (a.kadr) a.kadr({ x: px, y: py, a: bur, gul: a.gul });
  if (a.i >= a.iz.length) { S.anim = null; if (a.tugadi) a.tugadi(); }
}

function doska(cv, lv, h) {
  const K = cv.width / 8, g = cv.getContext('2d'), f = joyi(lv, 'F');
  for (let y = 0; y < 8; y += 1) {
    for (let x = 0; x < 8; x += 1) {
      const c = lv.xarita[y][x], X = x * K, Y = y * K;
      g.fillStyle = c === '#' ? '#475569' : (x + y) % 2 ? '#dbeafe' : '#eff6ff';
      g.fillRect(X, Y, K, K);
      if (c === '#') { g.fillStyle = '#64748b'; g.fillRect(X + 3, Y + 3, K - 6, K - 10); }
      if (h.gul.has(y * 8 + x)) { g.fillStyle = '#16a34a'; g.fillRect(X + K / 2 - 1.5, Y + K * 0.5, 3, K * 0.36); g.fillStyle = '#ec4899'; for (let i = 0; i < 5; i += 1) { g.beginPath(); g.arc(X + K / 2 + Math.cos(i * 1.257) * K * 0.13, Y + K * 0.4 + Math.sin(i * 1.257) * K * 0.13, K * 0.1, 0, 7); g.fill(); } g.fillStyle = '#facc15'; g.beginPath(); g.arc(X + K / 2, Y + K * 0.4, K * 0.08, 0, 7); g.fill(); }
    }
  }
  if (f) { const X = f[0] * K, Y = f[1] * K; g.fillStyle = '#0f172a'; g.fillRect(X + K * 0.3, Y + K * 0.14, 3, K * 0.72); g.fillStyle = '#ef4444'; g.beginPath(); g.moveTo(X + K * 0.3 + 3, Y + K * 0.14); g.lineTo(X + K * 0.82, Y + K * 0.32); g.lineTo(X + K * 0.3 + 3, Y + K * 0.5); g.fill(); }
  g.save();
  g.translate((h.x + 0.5) * K, (h.y + 0.5) * K);
  g.rotate((h.a - 1) * Math.PI / 2);
  g.fillStyle = '#111827'; g.fillRect(-K * 0.3, -K * 0.37, K * 0.6, K * 0.74);
  g.fillStyle = '#2563eb'; g.beginPath(); g.roundRect(-K * 0.34, -K * 0.29, K * 0.68, K * 0.58, K * 0.12); g.fill();
  g.fillStyle = '#e2e8f0'; g.fillRect(-K * 0.12, -K * 0.2, K * 0.38, K * 0.4);
  g.fillStyle = '#22d3ee'; g.beginPath(); g.arc(K * 0.26, -K * 0.1, K * 0.055, 0, 7); g.arc(K * 0.26, K * 0.1, K * 0.055, 0, 7); g.fill();
  g.restore();
}

const BUYRUQ = [['yur()', 'oldinga'], ['chap()', 'chapga'], ['ong()', "o'ngga"], ['ol()', 'gulni olish'], ['yol_bor()', "oldi ochiqmi"], ['yol_ong()', "o'ng tomoni"], ['yol_chap()', 'chap tomoni'], ['gul_bor()', 'gul bormi'], ['marra()', 'bayroqdami']];
const kalit = (n) => `kd_kod_${n}`;

function robotView(body, st) {
  const { el, setHead, actionBtn } = C, d = st.data;
  setHead('bot', '🐍 Python robot', 'Kodni yozing, robot maydonda shuni bajaradi');
  if (!d) return;
  const done = Object.keys(d.done).map(Number), ochiq = Math.min(d.bosqich.length - 1, done.length ? Math.max(...done) + 1 : 0);
  if (st.n === undefined) st.n = ochiq;
  const lv = d.bosqich[st.n], qator = el('div', 'kd-bosqich');
  d.bosqich.forEach((x, i) => {
    const b = el('button', `kd-raqam${i === st.n ? ' is-on' : ''}${done.includes(i) ? ' is-done' : ''}`, done.includes(i) ? '✓' : String(i + 1));
    b.type = 'button'; b.disabled = i > ochiq; b.title = x.nom; b.setAttribute('aria-label', `${i + 1}-bosqich: ${x.nom}`);
    b.addEventListener('click', () => { S.anim = null; st.n = i; st.kod = undefined; st.natija = null; C.twRe(st); });
    qator.append(b);
  });
  body.append(qator, el('h3', 'life-h3', `${st.n + 1}. ${lv.nom}`), el('p', 'sheet-note', lv.izoh));
  if (st.kod === undefined) { let q = null; try { q = localStorage.getItem(kalit(st.n)); } catch { /* yopiq */ } st.kod = q || d.done[st.n] || lv.kod; }
  const ikki = el('div', 'kd-ikki'), cv = el('canvas', 'kd-doska'), s = joyi(lv, 'S');
  cv.width = cv.height = 384;
  cv.setAttribute('aria-label', 'Robot maydoni');
  const boshi = () => doska(cv, lv, { x: s[0], y: s[1], a: lv.d, gul: gullar(lv) });
  boshi();
  if (!S.anim) sahna(lv);
  const ong = el('div', 'kd-yozish'), ta = el('textarea', 'kd-matn');
  ta.value = st.kod; ta.spellcheck = false; ta.autocapitalize = 'off'; ta.setAttribute('autocorrect', 'off'); ta.setAttribute('aria-label', 'Python kodi');
  const saqla = () => { st.kod = ta.value; try { localStorage.setItem(kalit(st.n), ta.value); } catch { /* yopiq */ } };
  const qoy = (t, siljit = t.length) => { const a = ta.selectionStart, b = ta.selectionEnd; ta.setRangeText(t, a, b, 'end'); ta.selectionStart = ta.selectionEnd = a + siljit; saqla(); ta.focus(); };
  ta.addEventListener('input', saqla);
  ta.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Tab') { e.preventDefault(); qoy('    '); } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); yur(); } else if (e.key === 'Enter') {
      const q = ta.value.slice(0, ta.selectionStart).split('\n').pop(), b = /^ */.exec(q)[0] + (q.trimEnd().endsWith(':') ? '    ' : '');
      e.preventDefault(); qoy(`\n${b}`);
    }
  });
  const chip = el('div', 'kd-buyruq');
  BUYRUQ.concat(lv.javob ? [['javob(soni)', 'javob berish']] : []).forEach(([k, n]) => { const b = el('button', 'kd-chip', k); b.type = 'button'; b.title = n; b.addEventListener('click', () => qoy(k)); chip.append(b); });
  const nat = el('p', `kd-natija${st.natija ? ` is-${st.natija.t}` : ''}`, st.natija ? st.natija.m : `Kod ${lv.max} qatordan oshmasin. Mukofot: ${C.formatNumber(lv.pay)} so'm`);
  nat.setAttribute('role', 'status');
  const ayt = (t, m) => { st.natija = { t, m }; nat.className = `kd-natija is-${t}`; nat.textContent = m; };
  const yur = () => {
    if (S.anim || !window.MiniPython) return;
    saqla();
    const r = bajar(lv, ta.value), n = st.n, chiqdi = r.out ? `\nprint: ${r.out}` : '';
    ayt('kut', 'Robot yuryapti…');
    yurgiz(lv, r.iz, () => {
      if (C.sheetState() !== st || st.n !== n) return;
      if (r.xato) { C.sound.hit(); ayt('xato', `${r.qator}-qator: ${r.xato}${chiqdi}`); return; }
      if (r.gul && !lv.javob) { ayt('xato', `${r.gul} ta gul qolib ketdi${chiqdi}`); return; }
      if (!r.marra) { ayt('xato', `Robot bayroqqa yetmadi${chiqdi}`); return; }
      C.api('/api/game/kod/robot', { method: 'POST', body: { level: n, kod: ta.value, iz: r.iz, javob: r.javob } }).then((x) => {
        d.done = x.done;
        if (x.economy) C.setEconomy(x.economy);
        C.sound.cash();
        st.natija = { t: 'zor', m: `Bajarildi!${x.pay ? ` +${C.formatNumber(x.pay)} so'm` : ''}${chiqdi}` };
        C.twRe(st);
      }).catch((e) => ayt('xato', e.message));
    }, (h) => { if (cv.isConnected) doska(cv, lv, h); });
  };
  const tug = el('div', 'kd-tugmalar');
  tug.append(nat, actionBtn('zap', 'Ishga tushirish', yur, 'btn btn--primary'), actionBtn('refresh', 'Boshidan', () => { S.anim = null; ta.value = lv.kod; saqla(); st.natija = null; sahna(lv); C.twRe(st); }, 'btn btn--ghost'));
  if (st.natija && st.natija.t === 'zor' && st.n + 1 < d.bosqich.length) tug.append(actionBtn('chevron-right', 'Keyingi bosqich', () => { st.n += 1; st.kod = undefined; st.natija = null; C.twRe(st); }, 'btn btn--primary'));
  ong.append(ta, chip);
  ikki.append(cv, ong);
  body.append(ikki, tug);
}

// =====================================================================
//  Oynalar, F tugmasi, sinxron
// =====================================================================
export const TW_LOAD = {
  kdRobot: (st) => C.api('/api/game/kod/robot').then((d) => { st.data = d; C.twRe(st); }).catch(C.said),
  kdZindon: (st) => C.api('/api/game/kod/zindon').then((d) => { st.data = d; C.twRe(st); }).catch(C.said),
  kdSavol: (st) => zin('savol').then((d) => { st.data = d; zinQabul(d); C.twRe(st); }).catch((e) => { C.closeSheet(); C.said(e); }),
};
export const TW_VIEWS = {
  kdRobot: robotView,
  kdSavol: savolView,
  kdZindon(body, st) {
    const { el, setHead, row2, actionBtn } = C, d = st.data, O = W.ogiz;
    setHead('key', '🗝️ Kod zindoni', `${W.zin.eshik} ta eshik, har birida bitta kod savoli`);
    if (C.twNear(O, 150)) body.append(actionBtn('key', 'Zindonga kirish', kir, 'btn btn--primary btn--block'));
    else body.append(actionBtn('navigation', "Zindonga yo'l", () => { C.setGuide(O.x, O.y + 60, 'Kod zindoni'); C.closeSheet(); }, 'btn btn--primary btn--block'));
    if (d) { body.append(el('h3', 'life-h3', 'Haftalik eng tezlar')); if (!d.top.length) body.append(el('p', 'sheet-note', "Bu hafta hali hech kim oxirigacha yetmadi.")); d.top.forEach((t, i) => body.append(row2(`${i + 1}. ${t.name}`, `${t.best} soniya`))); }
    body.append(el('p', 'sheet-note', "3 ta yurak bor: xato javob bittasini oladi. Har eshik 300 so'm, kunning birinchi sandig'i 5 000 so'm."));
  },
};
export const joylar = () => [
  ['🗝️ Kod zindoni', 'Kod savollari bilan 8 ta eshik', () => C.openTw('kdZindon')],
  ['🐍 Python robot', 'Kodingiz robotni yurgizadi', () => C.openTw('kdRobot')],
];

export function spot(car) {
  if (!S.built || car) return null;
  const me = C.me(), M = W.maydon, L = M.k * 8;
  if (ichida()) {
    if (!S.z) return { kind: 'fun', d: 0, text: '🚪 Zindondan chiqish', act: chiq };
    if (S.z.d >= W.zin.eshik) return C.twNear(W.sandiq, 110) ? { kind: 'fun', d: 0, text: '🏆 Sandiqni ochish', act: sandiq } : null;
    const y = W.zin.y + W.zin.xona * (S.z.d + 1);
    if (Math.abs(me.y - y) < 95) return { kind: 'fun', d: 0, text: `🗝️ ${S.z.d + 1}-eshik savoli`, act: () => C.openTw('kdSavol') };
    return C.twNear(W.bosh, 60) && S.z.d === 0 ? { kind: 'fun', d: 0, text: '🚪 Zindondan chiqish', act: chiq } : null;
  }
  if (C.twNear({ x: W.ogiz.x, y: W.ogiz.y + 30 }, 90)) return { kind: 'fun', d: 0, text: '🗝️ Kod zindoni', act: () => C.openTw('kdZindon') };
  if (me.x > M.x - 60 && me.x < M.x + L + 60 && me.y > M.y - 60 && me.y < M.y + L + 60) return { kind: 'fun', d: 1, text: '🐍 Python robot: kod yozish', act: () => C.openTw('kdRobot') };
  return null;
}

export function sync(d) {
  if (!S.built) return;
  if (d && d.z) zinQabul(d.z); else if (S.z && !ichida()) zinQabul(null);
  if (d && d.r && d.r.id !== S.oxirgi) { // boshqa o'yinchining robotini ham ko'rasiz
    S.oxirgi = d.r.id;
    const st = C.sheetState();
    if (!S.anim && !(st && st.view === 'kdRobot')) C.api('/api/game/kod/robot').then((x) => { yurgiz(x.bosqich[d.r.l], d.r.iz); C.toast(`🐍 ${d.r.name} yozgan kod robotni yurgizyapti`); }).catch(() => {});
  }
}

export function step(dt) {
  if (!S.built || !C.me()) return;
  animStep(dt);
  const ich = ichida(), t = now();
  if (ich) {
    S.panjara.forEach((e, i) => { const y = S.z && S.z.d > i ? -62 : 0; e.position.y += (y - e.position.y) * Math.min(1, dt * 5); });
    S.chiroq.forEach((o, i) => o.scale.setScalar(1 + Math.sin(t * 9 + i * 2.1) * 0.12));
  }
  if (!S.hud) { S.hud = C.el('div', 'kd-hud'); S.hud.hidden = true; document.body.append(S.hud); }
  const kor = Boolean(ich && S.z);
  if (S.hud.hidden === kor) S.hud.hidden = !kor;
  if (kor) { const q = Math.floor(t - S.z.t0), x = `${'❤️'.repeat(S.z.h)}  🗝️ ${S.z.d}/${W.zin.eshik}  ⏱ ${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; if (S.hud.textContent !== x) S.hud.textContent = x; }
}
