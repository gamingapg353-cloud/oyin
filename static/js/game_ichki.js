// Ichki sahnalar: Karvon-uyning ichi, dvigatel yig'ish va eski mashinani tiklash (game_mashina.py bilan).
// Ular alohida sahna: ochilganda shahar chizilmaydi (uy ichidagidek), shuning uchun o'yin yengil ishlaydi.

let C = null;
const I = { on: null, ui: null, q: {}, kam: { yaw: 0, pitch: 0 } };
const post = (url, body, ok) => C.twPost(`/api/game/mashina/${url}`, body || {}, ok);
const fmt = (n) => C.formatNumber(n);
const TIK = () => window.innerWidth < window.innerHeight;

// =====================================================================
//  Oyna: sarlavha, pastki panel, bosish va surish
// =====================================================================
function yasaUi() {
  const { el } = C, ui = el('section', 'ichki'), bosh = el('header', 'ichki__bosh'), nom = el('div', 'ichki__nom'), maydon = el('div', 'ichki__maydon'), panel = el('div', 'ichki__panel');
  I.q = { nom: el('strong'), izoh: el('small'), maydon, panel, xabar: el('p', 'ichki__xabar'), parda: el('div', 'ichki__parda') };
  nom.append(I.q.nom, I.q.izoh);
  bosh.append(nom, C.actionBtn('log-out', 'Chiqish', chiq, 'btn btn--primary'));
  I.q.xabar.hidden = true;
  ui.append(maydon, bosh, I.q.xabar, panel, I.q.parda);
  ui.hidden = true;
  document.body.append(ui);
  I.ui = ui;
  const ray = new C.THREE.Raycaster(), v = new C.THREE.Vector2();
  const nishon = (e) => {
    v.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
    ray.setFromCamera(v, I.on.camera);
    for (const h of ray.intersectObjects(I.on.nishon || [I.on.scene], true)) {
      for (let o = h.object; o; o = o.parent) if (o.userData.ish) return { ish: o.userData.ish, o, h };
    }
    return null;
  };
  let b = null;
  maydon.addEventListener('pointerdown', (e) => { if (!I.on) return; maydon.setPointerCapture(e.pointerId); b = { x: e.clientX, y: e.clientY, yurdi: 0 }; I.on.bosildi?.(e, nishon); });
  maydon.addEventListener('pointermove', (e) => {
    if (!I.on || !b) return;
    const dx = e.clientX - b.x, dy = e.clientY - b.y;
    b.x = e.clientX; b.y = e.clientY; b.yurdi += Math.abs(dx) + Math.abs(dy);
    if (I.on.surildi?.(dx, dy, e, nishon)) return;
    I.kam.yaw -= dx * 0.005; I.kam.pitch += dy * 0.004;
  });
  maydon.addEventListener('pointerup', (e) => { const t = b; b = null; if (I.on && t && t.yurdi < 9) { const n = nishon(e); if (n) I.on.bos?.(n.ish, n); } });
  maydon.addEventListener('pointercancel', () => { b = null; });
}
function och(s) {
  if (!I.ui) yasaUi();
  if (I.on) yop(false);
  C.closeSheet();
  I.on = s;
  I.kam = { yaw: 0, pitch: 0 };
  I.q.nom.textContent = s.nom; I.q.izoh.textContent = s.izoh || '';
  I.q.panel.replaceChildren(); I.q.xabar.hidden = true;
  I.ui.hidden = false;
  document.body.classList.add('is-room', 'is-ichki');
  s.panel?.(I.q.panel);
}
function bosat(scene) {
  scene.traverse((o) => {
    if (o.userData.tashla) { o.userData.tashla(); return; }
    if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
    if (o.userData.meniki) [o.material].flat().forEach((m) => { m.map?.dispose(); m.dispose(); });
  });
}
function yop(ui = true) {
  const s = I.on;
  if (!s) return;
  I.on = null;
  s.yop?.();
  bosat(s.scene);
  if (!ui) return;
  I.ui.hidden = true;
  document.body.classList.remove('is-room', 'is-ichki');
}
function chiq() {
  const s = I.on;
  yop();
  s?.keyin?.();
}
const panelYangi = () => { if (I.on) { I.q.panel.replaceChildren(); I.on.panel?.(I.q.panel); } };
function xabar(text, tur = '') {
  const x = I.q.xabar;
  x.textContent = text; x.hidden = !text; x.className = `ichki__xabar ${tur}`;
}
export const band = () => Boolean(I.on);
export function tugma(e) {
  if (e.key === 'Escape') { e.preventDefault(); chiq(); }
}
let oldin = 0;
export function kadr() {
  const s = I.on, now = performance.now(), dt = Math.min(0.05, (now - oldin) / 1000);
  oldin = now;
  s.kadr?.(dt, now / 1000);
  const c = s.camera;
  c.aspect = window.innerWidth / window.innerHeight;
  c.updateProjectionMatrix();
  C.renderer.render(s.scene, c);
}

// ---------------- Rasm va material yordamchilari ----------------
function rasmli(en, boy, chiz, takror) {
  const c = document.createElement('canvas');
  c.width = en; c.height = boy;
  chiz(c.getContext('2d'), en, boy);
  const t = new C.THREE.CanvasTexture(c);
  t.colorSpace = C.THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (takror) { t.wrapS = t.wrapT = C.THREE.RepeatWrapping; t.repeat.set(...takror); }
  return t;
}
const yogoch = (x, n, m, asos = '#a9743f') => {
  x.fillStyle = asos; x.fillRect(0, 0, n, m);
  for (let i = 0; i < 70; i += 1) { x.fillStyle = `rgba(${i % 2 ? '60,30,10' : '255,220,170'},${0.04 + (i % 5) * 0.012})`; x.fillRect(0, (i * 53) % m, n, 1 + (i % 3)); }
  for (let i = 0; i <= 4; i += 1) { x.fillStyle = 'rgba(40,20,8,.5)'; x.fillRect(0, (i * m) / 4, n, 2); }
};
const adras = (x, n, m) => {
  const R = ['#9b1c31', '#f4c542', '#0e7c86', '#f6efe2', '#6b21a8'];
  x.fillStyle = '#7f1d2d'; x.fillRect(0, 0, n, m);
  for (let q = 0; q < 5; q += 1) for (let y = 0; y < m; y += 2) {
    const a = ((y / m) * 4 + q * 0.5) % 1, en = (Math.abs(a - 0.5) * 0.9 + 0.12) * (n / 5) + ((y * 7 + q * 13) % 5);
    x.fillStyle = R[(q + Math.floor((y / m) * 4)) % 5]; x.fillRect((q + 0.5) * (n / 5) - en / 2, y, en, 2);
  }
};
const gilam = (x, n, m) => {
  x.fillStyle = '#7f1d1d'; x.fillRect(0, 0, n, m);
  [['#f5e6c8', 10], ['#0f4c5c', 18], ['#c2410c', 34]].forEach(([r, k]) => { x.strokeStyle = r; x.lineWidth = 6; x.strokeRect(k, k, n - 2 * k, m - 2 * k); });
  for (let i = 0; i < 3; i += 1) { const cy = (m * (i + 0.5)) / 3; [[46, '#f5e6c8'], [36, '#0f4c5c'], [22, '#facc15'], [10, '#7f1d1d']].forEach(([r, c]) => { x.fillStyle = c; x.beginPath(); x.moveTo(n / 2, cy - r); x.lineTo(n / 2 + r * 1.3, cy); x.lineTo(n / 2, cy + r); x.lineTo(n / 2 - r * 1.3, cy); x.fill(); }); }
};
function asbob() {
  const { THREE } = C;
  const M = (rang, o = {}) => new THREE.MeshStandardMaterial({ color: rang, roughness: 0.75, ...o });
  const qoy = (ota, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = m.receiveShadow = true;
    m.userData.meniki = true;
    ota.add(m);
    return m;
  };
  const B = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  const S = (r1, r2, h, n = 20) => new THREE.CylinderGeometry(r1, r2, h, n);
  return { THREE, M, qoy, B, S };
}
/** Yumaloq burchakli quti (yostiq, ko'rpa). */
function yumshoq(a, b, c, r = 0.06) {
  const { THREE } = C, s = new THREE.Shape(), x = a / 2 - r, y = c / 2 - r;
  s.moveTo(-x, -y - r); s.lineTo(x, -y - r); s.quadraticCurveTo(x + r, -y - r, x + r, -y); s.lineTo(x + r, y); s.quadraticCurveTo(x + r, y + r, x, y + r); s.lineTo(-x, y + r);
  s.quadraticCurveTo(-x - r, y + r, -x - r, y); s.lineTo(-x - r, -y); s.quadraticCurveTo(-x - r, -y - r, -x, -y - r);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, b - r), bevelEnabled: true, bevelSize: r * 0.5, bevelThickness: r * 0.5, bevelSegments: 3, curveSegments: 4 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -b / 2 + r * 0.5, 0);
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 1) { uv[i * 2] = p.getX(i) / a + 0.5; uv[i * 2 + 1] = p.getZ(i) / c + 0.5; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

// ---------------- Ovoz: dutor, yomg'ir, dvigatel ----------------
const O = { ctx: null, tugat: null };
function ovoz(nima) {
  O.tugat?.();
  O.tugat = null;
  try { if (localStorage.getItem('oyin-sound') === 'off') return; } catch { /* saqlash yopiq */ }
  if (!nima || nima === 'yoq') return;
  const a = (O.ctx ||= new (window.AudioContext || window.webkitAudioContext)()), chiqish = a.createGain();
  if (a.state === 'suspended') a.resume();
  chiqish.gain.value = nima === 'dvigatel' ? 0.16 : 0.3;
  chiqish.connect(a.destination);
  if (nima === 'dutor') {
    const N = [0, 3, 5, 7, 10, 12, 15], kuy = [0, 2, 3, 2, 4, 3, 2, 0, 1, 2, 4, 5, 4, 3, 2, 1];
    let i = 0;
    const urg = () => {
      const f = 196 * 2 ** (N[kuy[i % 16]] / 12);
      [f, i % 4 === 0 ? 98 : 0].forEach((h) => {
        if (!h) return;
        const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
        o.type = 'triangle'; o.frequency.value = h;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
        o.connect(g).connect(chiqish); o.start(); o.stop(t + 0.9);
      });
      i += 1;
    };
    const id = setInterval(urg, 300);
    O.tugat = () => { clearInterval(id); chiqish.disconnect(); };
  } else if (nima === 'yomgir') {
    const n = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.004 ? 1 : 0.28);
    const s = a.createBufferSource(), f = a.createBiquadFilter();
    s.buffer = n; s.loop = true; f.type = 'lowpass'; f.frequency.value = 2400;
    s.connect(f).connect(chiqish); s.start();
    O.tugat = () => { s.stop(); chiqish.disconnect(); };
  } else {
    const o = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), l = a.createOscillator();
    o.type = 'sawtooth'; o.frequency.value = 52; o2.type = 'square'; o2.frequency.value = 26; f.type = 'lowpass'; f.frequency.value = 420;
    l.frequency.value = 13; const lg = a.createGain(); lg.gain.value = 0.4; l.connect(lg).connect(g.gain); g.gain.value = 0.7;
    o.connect(f); o2.connect(f); f.connect(g).connect(chiqish);
    o.frequency.exponentialRampToValueAtTime(95, a.currentTime + 1.2); o.frequency.exponentialRampToValueAtTime(60, a.currentTime + 2.6);
    [o, o2, l].forEach((x) => x.start());
    O.tugat = () => { [o, o2, l].forEach((x) => x.stop()); chiqish.disconnect(); };
  }
}

// =====================================================================
//  Karvon-uy ichi
// =====================================================================
const NUR = { iliq: '#ffb45e', oq: '#fff6e0', binafsha: '#b47bff', yashil: '#6ee7a0' };
const NUR_NOM = { iliq: 'Iliq', oq: 'Oq', binafsha: 'Binafsha', yashil: 'Yashil' }, KUY_NOM = { yoq: "Yo'q", dutor: 'Dutor', yomgir: "Yomg'ir" };
export function karvon(mehmonlar = []) {
  C.api('/api/game/mashina/karvon').then((d) => karvonSahna(d, mehmonlar)).catch(C.said);
}
function karvonSahna(d, mehmonlar) {
  const { THREE, M, qoy, B, S } = asbob(), sc = new THREE.Scene(), W = 2.15, L = 4.4, H = 2.1;
  const cam = new THREE.PerspectiveCamera(64, 1, 0.05, 60), tun = C.scene.fog ? C.scene.fog.color.clone() : new THREE.Color('#9fd3f7');
  sc.background = tun;
  const osmon = new THREE.HemisphereLight('#fff3df', '#4a3222', 0.55), chiroq = new THREE.PointLight(NUR.iliq, 5, 7, 1.6), kun = new THREE.DirectionalLight('#ffe9c4', 0.9);
  chiroq.position.set(0, 1.85, -0.3);
  kun.position.set(3, 3, 1);
  sc.add(osmon, chiroq, kun);
  const yog = M('#ffffff', { map: rasmli(256, 256, (x, a, b) => yogoch(x, a, b), [1, 3]) }), devor = M('#efe3cf', { roughness: 0.95 }), taxta = M('#ffffff', { map: rasmli(256, 256, (x, a, b) => yogoch(x, a, b, '#c69255'), [3, 1]) });
  const oq = M('#f8f5ee', { roughness: 0.5 }), toq = M('#30231a'), pol = M('#d8dee3', { metalness: 0.8, roughness: 0.3 }), feruza = M('#12a5b5', { roughness: 0.3 }), ad = M('#ffffff', { map: rasmli(256, 256, adras, [1, 1]), roughness: 0.9 });
  const ich = new THREE.Group();
  sc.add(ich);
  // Quti: pol, devorlar, shift
  qoy(ich, B(W, 0.06, L), yog, 0, -0.03, 0);
  qoy(ich, B(W, 0.05, L), taxta, 0, H, 0);
  // Derazali devorlar: pastki va ustki qismi, derazalar oralig'i
  const panjara = (x, oynalar, tomon) => {
    const g = new THREE.Group(); g.position.x = x; ich.add(g);
    qoy(g, B(0.06, 0.92, L), taxta, 0, 0.46, 0); qoy(g, B(0.06, 0.5, L), devor, 0, H - 0.25, 0);
    let z0 = -L / 2;
    [...oynalar, [L / 2 + 1, 0]].forEach(([z, en]) => { const oxir = Math.min(L / 2, z - en / 2); if (oxir > z0) qoy(g, B(0.06, 0.7, oxir - z0), devor, 0, 1.27, (oxir + z0) / 2); z0 = z + en / 2; });
    oynalar.forEach(([z, en]) => {
      [[0.92, 0.04, en], [1.6, 0.04, en]].forEach(([y, h, e]) => qoy(g, B(0.1, h, e + 0.06), oq, 0, y, z));
      [-1, 0, 1].forEach((s) => qoy(g, B(0.08, 0.7, 0.035), oq, 0, 1.27, z + (s * en) / 2));
      [-1, 1].forEach((s) => { const p = qoy(g, yumshoq(0.05, 0.74, 0.2, 0.02), ad, tomon * 0.06, 1.3, z + s * (en / 2 + 0.03)); p.castShadow = false; });
    });
  };
  panjara(-W / 2, [[-0.15, 1.0]], 1);
  panjara(W / 2, [[0.25, 1.3]], -1);
  // Orqa (karavot) devori — keng deraza bilan; old tomonda eshik
  qoy(ich, B(W, 1.0, 0.06), taxta, 0, 0.5, -L / 2); qoy(ich, B(W, 0.45, 0.06), devor, 0, H - 0.22, -L / 2);
  [-1, 1].forEach((s) => qoy(ich, B(0.4, 0.7, 0.06), devor, s * (W / 2 - 0.2), 1.3, -L / 2));
  qoy(ich, B(1.4, 0.04, 0.1), oq, 0, 1.0, -L / 2); qoy(ich, B(1.4, 0.04, 0.1), oq, 0, 1.64, -L / 2); qoy(ich, B(0.03, 0.66, 0.08), oq, 0, 1.32, -L / 2);
  qoy(ich, B(W, H, 0.06), devor, 0, H / 2, L / 2);
  const eshik = new THREE.Group(); eshik.userData.ish = 'chiq'; ich.add(eshik);
  qoy(eshik, B(0.72, 1.85, 0.05), M('#0e7c86', { roughness: 0.5 }), 0.5, 0.93, L / 2 - 0.05); qoy(eshik, S(0.03, 0.03, 0.1, 10), pol, 0.25, 0.95, L / 2 - 0.1, Math.PI / 2);
  // Tashqari: dala va tog'lar
  const tash = new THREE.Group(); sc.add(tash);
  qoy(tash, new THREE.CircleGeometry(40, 32), M('#7c9a5b', { roughness: 1 }), 0, -0.9, 0, -Math.PI / 2);
  for (let i = 0; i < 16; i += 1) { const a = i * 0.41, r = 22 + (i % 4) * 2; qoy(tash, new THREE.ConeGeometry(5 + (i % 3) * 1.6, 5 + (i % 4) * 1.5, 7), M(i % 2 ? '#6d8a72' : '#58786b', { roughness: 1 }), Math.cos(a) * r, 1, Math.sin(a) * r); }
  for (let i = 0; i < 12; i += 1) { const a = i * 0.57 + 0.2, r = 7 + (i % 3) * 2.2; qoy(tash, S(0.09, 0.13, 1.6, 7), toq, Math.cos(a) * r, -0.1, Math.sin(a) * r); qoy(tash, new THREE.IcosahedronGeometry(0.9 + (i % 3) * 0.2, 1), M('#3f7a3a', { roughness: 1 }), Math.cos(a) * r, 1.3, Math.sin(a) * r); }
  // Karavot
  const kar = new THREE.Group(); kar.userData.ish = 'uxla'; ich.add(kar);
  qoy(kar, B(W - 0.1, 0.42, 1.25), taxta, 0, 0.21, -L / 2 + 0.68); qoy(kar, yumshoq(W - 0.14, 0.2, 1.2, 0.08), oq, 0, 0.5, -L / 2 + 0.67); qoy(kar, yumshoq(W - 0.12, 0.12, 0.82, 0.06), ad, 0, 0.62, -L / 2 + 0.88);
  [-0.5, 0.5].forEach((x) => qoy(kar, yumshoq(0.66, 0.17, 0.34, 0.08), M('#fdf6e9', { roughness: 1 }), x, 0.67, -L / 2 + 0.3, 0.25));
  // Chap tomon: oshxona
  const osh = new THREE.Group(); osh.userData.ish = 'osh'; ich.add(osh);
  qoy(osh, B(0.58, 0.84, 1.75), M('#0f766e', { roughness: 0.55 }), -W / 2 + 0.32, 0.42, 0.25); qoy(osh, B(0.62, 0.045, 1.8), M('#ffffff', { map: rasmli(128, 128, (x, a, b) => yogoch(x, a, b, '#8a5a30')), roughness: 0.4 }), -W / 2 + 0.33, 0.865, 0.25);
  [-0.3, 0.3, 0.85].forEach((z) => { qoy(osh, B(0.02, 0.6, 0.5), M('#128278', { roughness: 0.5 }), -W / 2 + 0.62, 0.42, z + 0.0); qoy(osh, S(0.014, 0.014, 0.14, 8), pol, -W / 2 + 0.64, 0.66, z); });
  qoy(osh, B(0.46, 0.03, 0.62), M('#1c1f24', { roughness: 0.25, metalness: 0.4 }), -W / 2 + 0.33, 0.9, 0.0);
  const olov = [-0.15, 0.15].map((z) => { qoy(osh, new THREE.TorusGeometry(0.085, 0.012, 8, 20), toq, -W / 2 + 0.33, 0.925, z, Math.PI / 2); const f = qoy(osh, new THREE.ConeGeometry(0.07, 0.07, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#4aa8ff', transparent: true, opacity: 0.85 }), -W / 2 + 0.33, 0.94, z); f.visible = false; return f; });
  const choynak = new THREE.Group(); choynak.userData.ish = 'choy'; choynak.position.set(-W / 2 + 0.33, 0.95, 0.15); ich.add(choynak);
  const ch = qoy(choynak, new THREE.SphereGeometry(0.1, 20, 14), feruza, 0, 0.08, 0); ch.scale.y = 0.85; qoy(choynak, S(0.045, 0.055, 0.03, 14), feruza, 0, 0.17, 0); qoy(choynak, new THREE.SphereGeometry(0.016, 8, 8), M('#facc15'), 0, 0.195, 0);
  qoy(choynak, S(0.014, 0.024, 0.13, 10), feruza, 0.12, 0.1, 0, 0, 0, -0.9); qoy(choynak, new THREE.TorusGeometry(0.06, 0.011, 8, 16, Math.PI), feruza, -0.09, 0.08, 0, 0, 0, Math.PI / 2);
  const tova = new THREE.Group(); tova.userData.ish = 'tuxum'; tova.position.set(-W / 2 + 0.33, 0.95, -0.15); ich.add(tova);
  qoy(tova, S(0.13, 0.1, 0.045, 24), toq, 0, 0.02, 0); qoy(tova, B(0.2, 0.02, 0.03), toq, 0.22, 0.03, 0);
  const taom = qoy(tova, S(0.105, 0.105, 0.015, 20), M('#fff7e0'), 0, 0.045, 0), sariq = qoy(tova, new THREE.SphereGeometry(0.035, 12, 8), M('#f59e0b'), 0.02, 0.05, 0.01); taom.visible = sariq.visible = false;
  qoy(osh, B(0.36, 0.02, 0.4), pol, -W / 2 + 0.33, 0.892, 0.82); qoy(osh, B(0.3, 0.1, 0.34), M('#9aa4ab', { metalness: 0.7, roughness: 0.35 }), -W / 2 + 0.33, 0.85, 0.82); qoy(osh, new THREE.TorusGeometry(0.07, 0.012, 8, 14, Math.PI), pol, -W / 2 + 0.15, 1.0, 0.82, 0, 0, 0); qoy(osh, S(0.012, 0.012, 0.14, 8), pol, -W / 2 + 0.08, 0.94, 0.82);
  // Javon: piyolalar, lagan, non
  qoy(ich, B(0.24, 0.03, 1.5), taxta, -W / 2 + 0.16, 1.7, 0.1);
  for (let i = 0; i < 5; i += 1) qoy(ich, S(0.05, 0.03, 0.05, 16), i % 2 ? feruza : oq, -W / 2 + 0.16, 1.745, -0.5 + i * 0.13);
  const lagan = qoy(ich, S(0.16, 0.1, 0.025, 28), M('#ffffff', { map: rasmli(128, 128, (x, n) => { x.fillStyle = '#0c6f8a'; x.fillRect(0, 0, n, n); for (let i = 0; i < 12; i += 1) { x.save(); x.translate(64, 64); x.rotate((i * Math.PI) / 6); x.fillStyle = i % 2 ? '#f8fafc' : '#facc15'; x.beginPath(); x.ellipse(0, -36, 7, 20, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#f8fafc'; x.beginPath(); x.arc(64, 64, 12, 0, 7); x.fill(); }), roughness: 0.25 }), -W / 2 + 0.1, 1.88, 0.45, 0, 0, -1.35); lagan.rotation.order = 'ZYX';
  // O'ng tomon: divan, stol, dasturxon
  qoy(ich, B(0.5, 0.4, 1.7), taxta, W / 2 - 0.28, 0.2, 0.3); qoy(ich, yumshoq(0.52, 0.14, 1.7, 0.06), ad, W / 2 - 0.29, 0.47, 0.3); [-0.45, 0.3, 1.0].forEach((z, i) => qoy(ich, yumshoq(0.4, 0.14, 0.4, 0.07), M(['#0e7c86', '#c2410c', '#7c3aed'][i], { roughness: 1 }), W / 2 - 0.13, 0.72, z, 0, 0, 1.25));
  qoy(ich, S(0.03, 0.03, 0.62, 10), pol, 0.28, 0.31, 0.3); qoy(ich, S(0.18, 0.2, 0.03, 20), pol, 0.28, 0.015, 0.3); qoy(ich, yumshoq(0.5, 0.04, 0.8, 0.05), taxta, 0.28, 0.63, 0.3);
  qoy(ich, B(0.34, 0.006, 0.82), ad, 0.28, 0.656, 0.3); const non = qoy(ich, S(0.115, 0.12, 0.035, 24), M('#d99a4e', { roughness: 0.8 }), 0.27, 0.68, 0.18); qoy(ich, new THREE.TorusGeometry(0.095, 0.022, 8, 24), M('#b8722c', { roughness: 0.8 }), 0.27, 0.695, 0.18, Math.PI / 2); non.receiveShadow = false;
  const piyola = new THREE.Group(); piyola.userData.ish = 'choy'; ich.add(piyola); [[0.16, 0.45], [0.38, 0.5]].forEach(([x, z]) => { qoy(piyola, new THREE.CylinderGeometry(0.05, 0.028, 0.05, 18, 1, true), feruza, x, 0.685, z).material.side = THREE.DoubleSide; qoy(piyola, S(0.042, 0.042, 0.004, 16), M('#8a4b16', { roughness: 0.2 }), x, 0.7, z); });
  qoy(ich, B(0.8, 0.012, 1.7), M('#ffffff', { map: rasmli(200, 400, gilam), roughness: 1 }), -0.2, 0.006, 0.55);
  // Dutor (musiqa)
  const dutor = new THREE.Group(); dutor.userData.ish = 'musiqa'; dutor.position.set(W / 2 - 0.07, 1.25, -0.85); dutor.rotation.z = 0.06; ich.add(dutor);
  const kosa = qoy(dutor, new THREE.SphereGeometry(0.13, 20, 14), M('#b5651d', { roughness: 0.35 }), 0, -0.15, 0); kosa.scale.set(0.5, 1.35, 1); qoy(dutor, B(0.03, 0.62, 0.035), toq, -0.02, 0.3, 0); [-0.008, 0.008].forEach((z) => qoy(dutor, B(0.003, 0.72, 0.003), pol, -0.066, 0.18, z)); [0.5, 0.56].forEach((y) => qoy(dutor, S(0.01, 0.01, 0.09, 8), M('#facc15'), -0.02, y, 0, Math.PI / 2));
  // Chiroqlar ipi (rangini almashtirish)
  const ip = new THREE.Group(); ip.userData.ish = 'chiroq'; ich.add(ip);
  const lampa = new THREE.MeshStandardMaterial({ color: '#fff', emissive: NUR.iliq, emissiveIntensity: 2.2 }), lamp = [];
  for (let i = 0; i < 22; i += 1) { const t = i / 21, z = -L / 2 + 0.25 + t * (L - 0.6), x = Math.sin(t * Math.PI * 4) * 0.72; lamp.push(qoy(ip, new THREE.SphereGeometry(0.026, 10, 8), lampa, x, H - 0.12 - Math.abs(Math.sin(t * Math.PI * 7)) * 0.07, z)); }
  lamp.forEach((m) => { m.castShadow = false; });
  // Bug' (choy, ovqat)
  const bug = []; for (let i = 0; i < 9; i += 1) { const m = qoy(ich, new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 }), 0, 0, 0); m.castShadow = false; bug.push(m); }
  const pishir = { t: 0, joy: null, qaysi: '' };
  // Mehmonlar: mashinaga o'tirgan do'stlar
  mehmonlar.slice(0, 3).forEach((nom, i) => {
    const g = new THREE.Group(), r = ['#2563eb', '#db2777', '#16a34a'][i]; g.position.set(W / 2 - 0.34, 0.54, -0.25 + i * 0.55); g.rotation.y = -Math.PI / 2; ich.add(g);
    qoy(g, new THREE.CapsuleGeometry(0.14, 0.26, 6, 14), M(r), 0, 0.26, 0); qoy(g, new THREE.SphereGeometry(0.11, 18, 14), M('#e7b48c'), 0, 0.62, 0); qoy(g, new THREE.SphereGeometry(0.115, 18, 12, 0, 7, 0, 1.5), toq, 0, 0.64, 0.0);
    [-0.07, 0.07].forEach((x) => qoy(g, new THREE.CapsuleGeometry(0.055, 0.26, 4, 10), toq, x, 0.05, 0.2, Math.PI / 2)); const t = C.placeSign(nom, 0.5, 0.1, '#111827', 0, 0.86, 0); g.add(t);
  });
  const holat = { d }, S2 = { uyqu: 0 };
  const bezash = () => { const r = NUR[holat.d.bezak.chiroq]; lampa.emissive.set(r); chiroq.color.set(r); };
  const qabul = (x) => { holat.d = x; bezash(); panelYangi(); };
  bezash();
  ovoz(d.bezak.musiqa);
  const ish = (k) => {
    const x = holat.d;
    if (k === 'chiq') { chiq(); return; }
    if (k === 'chiroq' || k === 'musiqa') {
      const R = Object.keys(k === 'chiroq' ? NUR : KUY_NOM), v = R[(R.indexOf(x.bezak[k]) + 1) % R.length];
      post('karvon', { bezak: { [k]: v } }, (y) => { qabul(y); if (k === 'musiqa') ovoz(v); });
      return;
    }
    if (S2.uyqu || pishir.t > 0) return;
    if (k === 'uxla') {
      post('karvon', { ish: k }, (y) => {
        S2.uyqu = 1; I.q.parda.classList.add('is-on'); C.sound.whoosh(false);
        setTimeout(() => { I.q.parda.classList.remove('is-on'); S2.uyqu = 0; if (I.on?.scene === sc) { qabul(y); xabar(y.text, 'is-ok'); } }, 2400);
      });
      return;
    }
    post('karvon', { ish: k }, (y) => {
      pishir.t = 2.6; pishir.qaysi = k; pishir.joy = k === 'choy' ? choynak : tova; olov[k === 'choy' ? 1 : 0].visible = true;
      C.sound.pop?.();
      setTimeout(() => { if (I.on?.scene === sc) { qabul(y); xabar(y.text, 'is-ok'); C.sound.ding(); } }, 2600);
    });
  };
  och({
    nom: 'Karvon-uy', izoh: mehmonlar.length ? `Mehmonda: ${mehmonlar.join(', ')}` : 'Yo\'lda ham uydagidek', scene: sc, camera: cam, nishon: [ich], bos: ish, yop: () => ovoz(null),
    panel: (p) => {
      const { el } = C, x = holat.d, daq = (s) => (s >= 60 ? `${Math.ceil(s / 60)} daqiqa` : `${s} s`), kuch = el('div', 'ichki__kuch'), i = el('i');
      i.style.width = `${x.kuch}%`;
      kuch.append(el('span', '', `⚡ Kuch: ${x.kuch} / 100`), i);
      const q = el('div', 'ichki__qator'), t = (nom, sub, k, ochiq = true) => { const b = el('button', 'ichki__tugma'); b.type = 'button'; b.disabled = !ochiq; b.append(el('strong', '', nom), el('small', '', sub)); b.addEventListener('click', () => ish(k)); q.append(b); };
      t('😴 Uxlash', x.uyqu ? `${daq(x.uyqu)}dan keyin` : 'kuch +60', 'uxla', !x.uyqu);
      x.ovqat.forEach((o) => t(`${{ choy: '🍵', tuxum: '🍳', osh: '🍛' }[o.id]} ${o.n}`, o.qoldi ? `${daq(o.qoldi)}dan keyin` : `kuch +${o.kuch} · ${o.narx ? `${fmt(o.narx)} so'm` : 'tekin'}`, o.id, !o.qoldi));
      t('💡 Chiroq', NUR_NOM[x.bezak.chiroq], 'chiroq'); t('🎶 Musiqa', KUY_NOM[x.bezak.musiqa], 'musiqa');
      p.append(kuch, q);
    },
    kadr: (dt, t) => {
      I.kam.yaw = Math.max(-1.25, Math.min(1.25, I.kam.yaw)); I.kam.pitch = Math.max(-0.45, Math.min(0.5, I.kam.pitch));
      const tik = TIK();
      cam.fov = tik ? 82 : 64;
      cam.position.set(Math.sin(t * 0.4) * 0.012, 1.5 + Math.sin(t * 0.7) * 0.006, tik ? 2.0 : 1.75);
      const ya = I.kam.yaw, pi = -0.22 - I.kam.pitch - (tik ? 0.12 : 0);
      cam.lookAt(cam.position.x - Math.sin(ya) * Math.cos(pi), cam.position.y + Math.sin(pi), cam.position.z - Math.cos(ya) * Math.cos(pi));
      if (C.scene.fog) tun.copy(C.scene.fog.color);
      const yorug = (tun.r + tun.g + tun.b) / 3;
      kun.intensity = 0.15 + yorug * 1.5; osmon.intensity = 0.3 + yorug * 0.55; chiroq.intensity = 7.5 - yorug * 4;
      lampa.emissiveIntensity = 2 + Math.sin(t * 2.2) * 0.35;
      if (pishir.t > 0) {
        pishir.t -= dt;
        olov.forEach((f) => { if (f.visible) f.scale.y = 0.8 + Math.sin(t * 30) * 0.25; });
        bug.forEach((m, i) => { const k = (t * 0.7 + i / 9) % 1; m.position.copy(pishir.joy.position).add(new THREE.Vector3(Math.sin(i * 2.1 + t) * 0.05, 0.16 + k * 0.5, Math.cos(i * 1.7 + t) * 0.05)); m.scale.setScalar(0.6 + k * 2); m.material.opacity = 0.34 * (1 - k); });
        if (pishir.qaysi !== 'choy' && pishir.t < 1.6) { taom.visible = true; sariq.visible = pishir.qaysi === 'tuxum'; taom.material.color.set(pishir.qaysi === 'osh' ? '#e8a13c' : '#fff7e0'); }
        if (pishir.t <= 0) { olov.forEach((f) => { f.visible = false; }); bug.forEach((m) => { m.material.opacity = 0; }); taom.visible = sariq.visible = false; }
      }
    },
  });
}

// =====================================================================
//  Dvigatel yig'ish
// =====================================================================
function dvigatelQismlari(a) {
  const { THREE, M, qoy, B, S } = a, P = {}, cel = M('#9aa3ab', { metalness: 0.85, roughness: 0.35 }), chuyan = M('#5b636b', { metalness: 0.6, roughness: 0.55 }), al = M('#c9ced3', { metalness: 0.75, roughness: 0.42 }), qora = M('#22262b', { roughness: 0.6 }), mis = M('#b87333', { metalness: 0.8, roughness: 0.35 }), qizil = M('#c81e1e', { roughness: 0.35, metalness: 0.2 });
  const G = (id) => { const g = new THREE.Group(); g.userData.ish = id; P[id] = g; return g; }, Z = [-1.35, -0.45, 0.45, 1.35];
  let g = G('blok');
  const shisha = new THREE.MeshStandardMaterial({ color: '#7d8894', metalness: 0.5, roughness: 0.35, transparent: true, opacity: 0.34, depthWrite: false });
  qoy(g, B(1.5, 1.7, 3.9), shisha, 0, 0.15, 0).castShadow = false; [[-0.78, 0.15], [0.78, 0.15]].forEach(([x, y]) => { for (let i = 0; i < 4; i += 1) qoy(g, B(0.07, 1.6, 0.1), chuyan, x, y, -1.8 + i * 1.2); }); qoy(g, B(1.7, 0.16, 4.0), chuyan, 0, -0.72, 0); [-1, 1].forEach((s) => qoy(g, B(0.18, 0.14, 4.0), chuyan, s * 0.72, 0.98, 0));
  Z.forEach((z) => { const t = qoy(g, new THREE.CylinderGeometry(0.4, 0.4, 1.3, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#dfe5ea', metalness: 0.7, roughness: 0.25, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }), 0, 0.35, z); t.castShadow = false; });
  g = G('val');
  const aylan = new THREE.Group(); g.add(aylan); g.userData.aylan = aylan; aylan.position.y = -0.62;
  for (let i = 0; i < 5; i += 1) qoy(aylan, S(0.13, 0.13, 0.24, 18), cel, 0, 0, -1.8 + i * 0.9, Math.PI / 2);
  Z.forEach((z, i) => { const s = i === 0 || i === 3 ? 1 : -1; qoy(aylan, S(0.1, 0.1, 0.3, 16), cel, 0, s * 0.26, z, Math.PI / 2); [-0.2, 0.2].forEach((d) => { qoy(aylan, B(0.22, 0.5, 0.09), chuyan, 0, s * 0.1, z + d); qoy(aylan, S(0.24, 0.24, 0.09, 20, 1), chuyan, 0, -s * 0.16, z + d, Math.PI / 2); }); });
  qoy(aylan, S(0.42, 0.42, 0.12, 30), qora, 0, 0, 2.15, Math.PI / 2); qoy(aylan, S(0.12, 0.12, 0.14, 16), cel, 0, 0, 2.17, Math.PI / 2); qoy(aylan, S(0.6, 0.6, 0.1, 36), chuyan, 0, 0, -2.08, Math.PI / 2);
  g = G('porshen');
  g.userData.porshen = Z.map((z, i) => { const p = new THREE.Group(); g.add(p); p.position.z = z; p.userData.s = i === 0 || i === 3 ? 1 : -1; qoy(p, S(0.37, 0.37, 0.42, 26), al, 0, 0, 0); [0.12, 0.05].forEach((y) => qoy(p, new THREE.TorusGeometry(0.372, 0.012, 6, 28), qora, 0, y, 0, Math.PI / 2)); const sh = new THREE.Group(); p.add(sh); qoy(sh, B(0.1, 0.78, 0.13), cel, 0, -0.42, 0); qoy(sh, new THREE.TorusGeometry(0.13, 0.04, 8, 18), cel, 0, -0.82, 0); p.userData.shatun = sh; return p; });
  g = G('karter'); qoy(g, B(1.5, 0.46, 3.7), qora, 0, -1.04, 0); qoy(g, B(1.2, 0.24, 1.8), qora, 0, -1.36, -0.6); qoy(g, S(0.07, 0.07, 0.08, 6), mis, 0, -1.5, -0.6); for (let i = 0; i < 5; i += 1) [-1, 1].forEach((s) => qoy(g, S(0.04, 0.04, 0.06, 6), cel, s * 0.72, -0.79, -1.6 + i * 0.8));
  g = G('kallak'); qoy(g, B(1.5, 0.12, 3.9), al, 0, 1.11, 0); [-1, 1].forEach((s) => qoy(g, B(0.12, 0.4, 3.9), al, s * 0.69, 1.34, 0)); Z.forEach((z) => [-1, 1].forEach((s) => { qoy(g, S(0.022, 0.022, 0.4, 8), cel, s * 0.24, 1.28, z, 0, 0, s * -0.2); qoy(g, S(0.06, 0.06, 0.16, 12), mis, s * 0.27, 1.38, z, 0, 0, s * -0.2); }));
  g = G('taqsim'); g.userData.vallar = [-0.3, 0.3].map((x) => { const v = new THREE.Group(); v.position.set(x, 1.56, 0); g.add(v); qoy(v, S(0.055, 0.055, 3.9, 14), cel, 0, 0, 0, Math.PI / 2); Z.forEach((z, i) => { const k = qoy(v, S(0.1, 0.1, 0.16, 18), chuyan, 0, 0, z, Math.PI / 2); const t = qoy(v, S(0.055, 0.055, 0.16, 14), chuyan, Math.cos(i * 1.57) * 0.09, Math.sin(i * 1.57) * 0.09, z, Math.PI / 2); k.castShadow = t.castShadow = false; }); qoy(v, S(0.24, 0.24, 0.07, 24), cel, 0, 0, 2.03, Math.PI / 2); return v; });
  g = G('zanjir'); const zj = g.userData, yol = new THREE.CatmullRomCurve3([[-0.17, -0.7], [0, -0.79], [0.17, -0.7], [0.55, 1.5], [0.42, 1.76], [0.1, 1.74], [-0.1, 1.74], [-0.42, 1.76], [-0.55, 1.5]].map(([x, y]) => new THREE.Vector3(x, y, 2.03)), true); g.userData.zanjir = []; const halqa = B(0.085, 0.035, 0.07); for (let i = 0; i < 64; i += 1) { const m = qoy(g, halqa, i % 2 ? cel : qora, 0, 0, 0); m.castShadow = false; g.userData.zanjir.push(m); } g.userData.yol = yol; zj.yur = (f) => zj.zanjir.forEach((m, i) => { const t = (i / 64 + f) % 1, p = yol.getPointAt(t), q = yol.getTangentAt(t); m.position.copy(p); m.rotation.z = Math.atan2(q.y, q.x); }); zj.yur(0);
  g = G('kollektor'); Z.forEach((z) => { const k = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.74, 1.3, z), new THREE.Vector3(-1.15, 1.42, z), new THREE.Vector3(-1.35, 1.1, z * 0.9)]), t = new THREE.CatmullRomCurve3([new THREE.Vector3(0.74, 1.3, z), new THREE.Vector3(1.15, 1.2, z), new THREE.Vector3(1.25, 0.6, z * 0.5), new THREE.Vector3(1.25, 0.1, 0)]); qoy(g, new THREE.TubeGeometry(k, 14, 0.13, 12), al, 0, 0, 0); qoy(g, new THREE.TubeGeometry(t, 20, 0.11, 12), mis, 0, 0, 0); }); qoy(g, S(0.24, 0.24, 3.4, 20), al, -1.42, 1.02, 0, Math.PI / 2); qoy(g, S(0.15, 0.15, 0.8, 16), mis, 1.25, -0.25, 0);
  g = G('sham'); Z.forEach((z) => { qoy(g, S(0.05, 0.05, 0.34, 12), M('#f8fafc', { roughness: 0.25 }), 0, 1.5, z); qoy(g, S(0.075, 0.075, 0.08, 6), cel, 0, 1.3, z); qoy(g, S(0.022, 0.022, 0.16, 8), cel, 0, 1.12, z); qoy(g, S(0.06, 0.06, 0.12, 12), M('#1d4ed8'), 0, 1.72, z); });
  g = G('qopqoq'); qoy(g, yumshoq(1.44, 0.3, 3.9, 0.12), qizil, 0, 1.78, 0); for (let i = 0; i < 4; i += 1) qoy(g, B(0.06, 0.05, 3.3), al, -0.5 + i * 0.33, 1.94, 0); qoy(g, S(0.14, 0.14, 0.12, 16), qora, 0.45, 1.98, 1.4); const y = C.placeSign('MAHALLA', 1.5, 0.3, '#c81e1e', 0, 1.99, -0.3); y.rotation.set(-Math.PI / 2, 0, Math.PI / 2); g.add(y);
  return P;
}
export function dvigatel(eski = false, keyin = null) {
  post('dvigatel', { boshla: true, eski }, (d) => dvigatelSahna(d.qismlar, eski, keyin));
}
function dvigatelSahna(qismlar, eski, keyin) {
  const a = asbob(), { THREE, M, qoy, B } = a, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, 0.1, 80), P = dvigatelQismlari(a), T = {};
  sc.background = new THREE.Color('#1b2430');
  sc.fog = new THREE.Fog('#1b2430', 16, 34);
  const nur = new THREE.SpotLight('#fff3dd', 260, 30, 0.75, 0.6, 1.9); nur.position.set(3.5, 9, 5); nur.castShadow = true; nur.shadow.normalBias = 0.03; nur.shadow.mapSize.set(1024, 1024);
  sc.add(new THREE.HemisphereLight('#dbe7ff', '#3a2c20', 1.15), nur, nur.target);
  const yon = new THREE.DirectionalLight('#9cc7ff', 0.8); yon.position.set(-6, 4, -4); sc.add(yon);
  qoy(sc, B(40, 0.1, 40), M('#39424e', { roughness: 0.95 }), 0, -3.25, 0); qoy(sc, B(13, 0.22, 9.2), M('#ffffff', { map: rasmli(256, 256, (x, n, m) => yogoch(x, n, m, '#7a4f2b'), [2, 2]), roughness: 0.8 }), 0, -1.68, 0); [[-6, -4], [6, -4], [-6, 4], [6, 4]].forEach(([x, z]) => qoy(sc, B(0.3, 1.5, 0.3), M('#4b3320'), x, -2.5, z));
  const ich = new THREE.Group(); sc.add(ich);
  // Qismlar stol chetida aralash yotadi
  const JOY = [[-4.3, -2.6], [-4.4, 0.1], [-4.1, 2.7], [4.3, -2.6], [4.4, 0.1], [4.1, 2.7], [-1.7, -3.5], [1.7, -3.5], [-1.7, 3.3], [1.7, 3.3]];
  const holat = { tanlangan: null, qoyilgan: new Set(), t: 0, ishla: 0, qoldi: qismlar.length };
  qismlar.forEach((q, i) => {
    const g = P[q.id], k = new THREE.Box3().setFromObject(g), m = k.getCenter(new THREE.Vector3()), o = k.getSize(new THREE.Vector3()), kich = Math.min(0.7, 2.3 / Math.max(o.x, o.y, o.z));
    ich.add(g); g.scale.setScalar(kich);
    T[q.id] = { ...q, g, kich, uy: new THREE.Vector3(JOY[i][0] - m.x * kich, -1.55 + (o.y / 2) * kich - m.y * kich, JOY[i][1] - m.z * kich), k: 0, bor: false, silkin: 0 };
    g.position.copy(T[q.id].uy);
  });
  const tanla = (id) => { const t = T[id]; if (!t || t.bor || holat.ishla) return; if (holat.tanlangan === id) { qoyish(); return; } holat.tanlangan = id; xabar(`${t.n}. ${t.x}`); panelYangi(); };
  const qoyish = () => {
    const id = holat.tanlangan, t = T[id];
    if (!t || t.bor || holat.band) return;
    holat.band = true;
    post('dvigatel', { qism: id }, (r) => {
      if (!r.togri) { t.silkin = 0.6; C.sound.wrong(); xabar(`${r.sabab}. Xato: ${r.xato}`, 'is-xato'); return; }
      t.bor = true; holat.tanlangan = null; holat.qoldi -= 1;
      C.sound.door(); setTimeout(() => C.sound.tok?.(300), 350);
      if (r.tayyor) { setTimeout(() => tayyor(r), 900); return; }
      xabar(`✔ ${t.n}: ${t.x[0].toLowerCase()}${t.x.slice(1)}`, 'is-ok');
      panelYangi();
    }).finally(() => { holat.band = false; });
  };
  const tayyor = (r) => {
    if (I.on?.scene !== sc) return;
    holat.ishla = 0.001; ovoz('dvigatel'); setTimeout(() => { if (I.on?.scene === sc) ovoz(null); }, 7000);
    xabar(r.eski ? `Dvigatel ishladi! Sifati ${r.sifat}%` : `Dvigatel ishladi! Sifati ${r.sifat}%${r.pul ? `, +${fmt(r.pul)} so'm` : ''}${r.ber ? '. Uni mashinangizga o\'rnatishingiz mumkin' : '. Ko\'pi bilan 2 ta xato bo\'lsa, mashinaga o\'rnatiladi'}`, 'is-ok');
    C.sound.cash(); panelYangi();
  };
  och({
    nom: "Dvigatel yig'ish", izoh: "Qismni tanlang, o'qing va navbati bilan qo'ying", scene: sc, camera: cam, nishon: [ich], bos: tanla, yop: () => ovoz(null), keyin,
    panel: (p) => {
      const { el, actionBtn } = C;
      if (holat.ishla) { p.append(actionBtn('check', eski ? 'Mashinaga qaytish' : 'Zo\'r!', chiq, 'btn btn--primary btn--block')); return; }
      const q = el('div', 'ichki__qator');
      qismlar.forEach(({ id, n }) => { if (T[id].bor) return; const b = el('button', `ichki__tugma${holat.tanlangan === id ? ' is-on' : ''}`); b.type = 'button'; b.append(el('strong', '', n)); b.addEventListener('click', () => { if (holat.tanlangan !== id) tanla(id); }); q.append(b); });
      p.append(q, actionBtn('hammer', holat.tanlangan ? `Qo'yish: ${T[holat.tanlangan].n}` : 'Avval qismni tanlang', qoyish, `btn btn--primary btn--block${holat.tanlangan ? '' : ' is-xira'}`));
    },
    kadr: (dt, t) => {
      I.kam.pitch = Math.max(-0.35, Math.min(0.75, I.kam.pitch));
      const tik = TIK(), r = (tik ? 15.5 : 12.6) - holat.ishla * (tik ? 4 : 3.4), ya = I.kam.yaw + 0.55 + (holat.ishla ? t * 0.15 : 0), pi = 0.52 + I.kam.pitch;
      cam.fov = tik ? 58 : 46;
      cam.position.set(Math.sin(ya) * Math.cos(pi) * r, Math.sin(pi) * r, Math.cos(ya) * Math.cos(pi) * r); cam.lookAt(0, (tik ? -2.2 : -2.3) + holat.ishla * 1.7, 0);
      Object.values(T).forEach((x) => {
        x.k += ((x.bor ? 1 : 0) - x.k) * Math.min(1, dt * 4.5);
        x.silkin = Math.max(0, x.silkin - dt);
        const k = x.k, tanlangan = holat.tanlangan === x.id && !x.bor;
        x.g.position.lerpVectors(x.uy, new THREE.Vector3(0, 0, 0), k); x.g.position.y += Math.sin(k * Math.PI) * 2.4 + (tanlangan ? 0.35 + Math.sin(t * 4) * 0.08 : 0);
        x.g.position.x += Math.sin(t * 60) * x.silkin * 0.25;
        x.g.scale.setScalar(x.kich * (tanlangan ? 1.15 : 1) + (1 - x.kich) * k);
      });
      if (holat.ishla) holat.ishla = Math.min(1, holat.ishla + dt * 0.4);
      holat.t += dt * (holat.ishla ? 3 + holat.ishla * 9 : 0);
      const b = holat.t;
      P.val.userData.aylan.rotation.z = -b;
      P.porshen.userData.porshen.forEach((p) => { const s = p.userData.s, x = Math.sin(b) * s * 0.26, y = Math.cos(b) * s * 0.26; p.position.y = -0.62 + y + Math.sqrt(0.82 ** 2 - x * x); p.userData.shatun.rotation.z = Math.asin(-x / 0.82); });
      P.taqsim.userData.vallar.forEach((v) => { v.rotation.z = -b / 2; });
      if (holat.ishla) P.zanjir.userData.yur((b * 0.03) % 1);
    },
  });
}

// =====================================================================
//  Eski mashinani tiklash ustaxonasi
// =====================================================================
export function eskiMashina(d) {
  const a = asbob(), { THREE, M, qoy, B, S } = a, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 1, 900), H = { d, ish: null, t: 0 };
  sc.background = new THREE.Color('#232b36'); sc.fog = new THREE.Fog('#232b36', 260, 620);
  const nur = new THREE.SpotLight('#fff1d6', 90000, 420, 0.85, 0.7, 1.9); nur.position.set(60, 150, 70); nur.castShadow = true; nur.shadow.bias = -0.0004; nur.shadow.normalBias = 0.5; nur.shadow.mapSize.set(1024, 1024);
  const yon = new THREE.DirectionalLight('#d4e4ff', 1.1); yon.position.set(-50, 70, 150);
  sc.add(new THREE.HemisphereLight('#e4ecff', '#4a3a2c', 1.25), nur, nur.target, yon);
  qoy(sc, B(700, 1, 700), M('#ffffff', { map: rasmli(256, 256, (x, n) => { x.fillStyle = '#4a525c'; x.fillRect(0, 0, n, n); x.fillStyle = '#434b55'; x.fillRect(0, 0, n / 2, n / 2); x.fillRect(n / 2, n / 2, n / 2, n / 2); for (let i = 0; i < 40; i += 1) { x.fillStyle = 'rgba(0,0,0,.08)'; x.beginPath(); x.arc((i * 71) % n, (i * 113) % n, 4 + (i % 9), 0, 7); x.fill(); } }, [14, 14]), roughness: 0.9 }), 0, -0.5, 0);
  qoy(sc, B(460, 130, 4), M('#5b6673', { roughness: 0.95 }), 0, 65, -130); qoy(sc, B(4, 130, 260), M('#4f5965', { roughness: 0.95 }), -190, 65, 0); [-120, 40].forEach((x) => { qoy(sc, B(110, 3, 16), M('#7a4f2b'), x, 62, -120); for (let i = 0; i < 7; i += 1) qoy(sc, B(10, 10 + (i % 3) * 4, 10), M(['#dc2626', '#0ea5e9', '#facc15', '#94a3b8'][i % 4]), x - 44 + i * 14, 69 + (i % 3) * 2, -120); });
  const taglik = new THREE.Group(); sc.add(taglik); qoy(taglik, S(62, 64, 3, 48), M('#2f3742', { roughness: 0.6 }), 0, 1.5, 0); qoy(taglik, new THREE.TorusGeometry(62, 0.8, 8, 64), M('#f59e0b', { emissive: '#f59e0b', emissiveIntensity: 0.6 }), 0, 3, 0, Math.PI / 2);
  const ustun = new THREE.Group(); taglik.add(ustun);
  let mash = null, rang0 = null;
  const ESKI_RANG = { jiguli: '#b9a582', damas: '#9fa8a3', bmw: '#6a7a8c', mercedes: '#6f7464', porsche: '#8e6f62' };
  const mashina = () => {
    const i = H.d.hozir, r = (i.ishlar.boyoq || H.rang) || ESKI_RANG[i.model];
    if (rang0 === r) return;
    rang0 = r;
    if (mash) { taglik.remove(mash); mash.userData.tashla?.(); }
    mash = C.makeCar(i.model, { color: r }, 0, { kim: 'eski', aniq: 0.5, muhim: 3 });
    mash.position.y = 3; taglik.add(mash);
  };
  const Z = { tekis: null, n: 0 };                          // tozalangan kataklar
  const zangQayta = () => { Z.k = new Float32Array(40); Z.n = 0; };
  zangQayta();
  // Ishqalash: mashina atrofidagi ko'rinmas quti 40 katakka bo'lingan
  const quti = new THREE.Mesh(B(1, 1, 1), new THREE.MeshBasicMaterial({ visible: false })); quti.userData.ish = 'quti'; taglik.add(quti);
  const kopik = []; for (let i = 0; i < 14; i += 1) { const m = qoy(sc, new THREE.SphereGeometry(1.6, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 0 }), 0, 0, 0); m.castShadow = false; kopik.push({ m, t: 1, v: new THREE.Vector3() }); }
  let kp = 0;
  // G'ildirak: beshta bolt
  const gild = new THREE.Group(); gild.position.set(0, 30, 66); gild.visible = false; sc.add(gild);
  qoy(gild, new THREE.TorusGeometry(19, 6.5, 18, 48), M('#16181b', { roughness: 0.95 }), 0, 0, 0); qoy(gild, S(15.5, 15.5, 4, 40), M('#8f98a1', { metalness: 0.8, roughness: 0.35 }), 0, 0, 0, Math.PI / 2); for (let i = 0; i < 5; i += 1) { const q = i * 1.2566 + 0.63; qoy(gild, B(5, 13, 3), M('#c7ced4', { metalness: 0.85, roughness: 0.3 }), Math.sin(q) * 9, Math.cos(q) * 9, 2, 0, 0, -q); } qoy(gild, S(4, 4, 4, 24), M('#e5e9ec', { metalness: 0.9, roughness: 0.25 }), 0, 0, 3, Math.PI / 2);
  const bolt = [0, 1, 2, 3, 4].map((i) => { const g = new THREE.Group(), q = i * 1.2566; g.userData.ish = `bolt${i}`; g.position.set(Math.sin(q) * 7.2, Math.cos(q) * 7.2, 8); qoy(g, S(1.7, 1.7, 4, 6), M('#f59e0b', { metalness: 0.5, roughness: 0.4 }), 0, 0, 0, Math.PI / 2); const katta = qoy(g, S(4, 4, 5, 10), new THREE.MeshBasicMaterial({ visible: false }), 0, 0, 0, Math.PI / 2); katta.castShadow = false; gild.add(g); return { g, k: 0, bor: false }; });
  let tartib = [];
  const M2 = { pos: 0, urin: [], on: false };                // salon: chok
  const qabul = (x) => { H.d = x; if (!x.hozir) { H.ish = null; return; } mashina(); panelYangi(); };
  const boshla = (ish) => {
    if (ish === 'dvigatel') { post('usta', { bosh: ish }, () => dvigatel(true, () => C.api('/api/game/mashina/usta').then(eskiMashina).catch(C.said))); return; }
    post('usta', { bosh: ish }, (x) => {
      H.ish = ish; H.t0 = performance.now(); qabul(x);
      if (ish === 'zang') { zangQayta(); xabar("Mashinani ishqalab tozalang. U aylanib turadi, hamma tomoniga ulgurasiz"); }
      if (ish === 'gildirak') { tartib = []; bolt.forEach((b) => { b.bor = false; b.k = 0; }); xabar("Boltlarni yulduzcha tartibida qotiring: har safar qarshisidagisini. Shunda g'ildirak qiyshaymaydi"); }
      if (ish === 'salon') { M2.urin = []; M2.on = true; xabar("O'rindiqni tikyapmiz: belgi yashil joyga kelganda bosing (5 marta)"); }
      if (ish === 'boyoq') xabar('Xaridorlarga yoqadigan rangni tanlang');
      panelYangi();
    });
  };
  const tugat = (body) => post('usta', { ish: H.ish, ...body }, (x) => { H.ish = null; H.rang = null; M2.on = false; qabul(x); xabar(x.text, 'is-ok'); C.sound.right(); }).then((r) => {
    if (r) return;
    tartib = []; bolt.forEach((b) => { b.bor = false; }); M2.urin = []; M2.on = H.ish === 'salon'; panelYangi();   // qabul qilinmadi: shu ish boshidan
  });
  const bos = (k) => {
    if (H.ish === 'gildirak' && k.startsWith('bolt')) {
      const i = Number(k[4]), b = bolt[i];
      if (b.bor) return;
      b.bor = true; tartib.push(i); C.sound.tok(500);
      if (tartib.length === 5) setTimeout(() => tugat({ tartib }), 700);
    }
  };
  och({
    nom: d.hozir.n, izoh: 'Usta Karim ustaxonasi', scene: sc, camera: cam, nishon: [taglik, gild], bos,
    yop: () => mash?.userData.tashla?.(),
    surildi: (dx, dy, e, nishon) => {
      if (H.ish !== 'zang') return false;
      const n = nishon(e);
      if (!n || n.ish !== 'quti') return false;
      const q0 = n.h.face.normal, f = q0.x > 0.5 ? 0 : q0.x < -0.5 ? 1 : q0.y > 0.5 ? 2 : q0.y < -0.5 ? 3 : q0.z > 0 ? 4 : 5, u = n.h.uv, kat = (f > 3 ? f - 1 : f) * 8 + Math.min(3, Math.floor(u.x * 4)) + 4 * Math.min(1, Math.floor(u.y * 2)), yol = Math.abs(dx) + Math.abs(dy);
      if (f === 3 || kat > 39) return true;
      const old = Z.k[kat]; Z.k[kat] = Math.min(1, old + yol / 240);
      // yonidagi kataklar ham biroz tozalanadi
      [kat - 1, kat + 1].forEach((q) => { if (q >= 0 && q < 40 && Math.floor(q / 8) === Math.floor(kat / 8)) Z.k[q] = Math.min(1, Z.k[q] + yol / 700); });
      Z.n = Z.k.reduce((s, q) => s + q, 0) / 40;
      if (yol > 2) { const x = kopik[kp = (kp + 1) % kopik.length]; x.t = 0; x.m.position.copy(n.h.point); x.v.set((Math.random() - 0.5) * 30, 14 + Math.random() * 20, (Math.random() - 0.5) * 30); }
      if (H.foiz) H.foiz.textContent = `Tozalandi: ${Math.round(Z.n * 100)}%`;
      if (Z.n >= 0.995 && performance.now() - H.t0 > 3200 && !H.yubor) { H.yubor = true; tugat({ sifat: 100 }).finally?.(() => { H.yubor = false; }); }
      return true;
    },
    panel: (p) => {
      const { el, actionBtn, sm } = C, x = H.d, i = x.hozir;
      H.foiz = null;
      if (!i) { p.append(actionBtn('check', 'Yana mashina tiklash', chiq, 'btn btn--primary btn--block')); return; }
      if (H.ish === 'zang') {
        H.foiz = el('strong', '', `Tozalandi: ${Math.round(Z.n * 100)}%`);
        p.append(H.foiz, actionBtn('check', "Bo'ldi, shuncha yetadi", () => tugat({ sifat: Math.round(Z.n * 100) }), 'btn btn--primary btn--block'));
      } else if (H.ish === 'gildirak') p.append(el('strong', '', 'Boltni bosing. Birinchisi istagani, keyingisi qarshisidagisi'));
      else if (H.ish === 'salon') {
        const yul = el('div', 'ichki__chok'), b = el('i'); yul.append(el('span'), b); M2.el = b;
        p.append(yul, actionBtn('check', `Tikish ${M2.urin.length + 1}/5`, () => {
          const ball = Math.max(0, Math.round(100 - Math.max(0, Math.abs(M2.pos - 50) - 4) * 3)); M2.urin.push(ball);
          (ball > 70 ? C.sound.right : C.sound.wrong)(); xabar(`${ball > 90 ? 'Juda aniq!' : ball > 60 ? 'Yaxshi' : "Chok qiyshiq bo'ldi"} ${ball}%`, ball > 60 ? 'is-ok' : 'is-xato');
          if (M2.urin.length >= 5) { M2.on = false; tugat({ sifat: Math.round(M2.urin.reduce((s, q) => s + q, 0) / 5) }); } else panelYangi();
        }, 'btn btn--primary btn--block'));
      } else if (H.ish === 'boyoq') {
        const q = el('div', 'ichki__ranglar');
        x.ranglar.forEach((r) => { const b = el('button', `ichki__rang${H.rang === r.id ? ' is-on' : ''}`); b.type = 'button'; b.style.background = r.id; b.title = r.n; b.setAttribute('aria-label', r.n); b.addEventListener('click', () => { H.rang = r.id; mashina(); panelYangi(); }); q.append(b); });
        p.append(el('small', '', `Xaridorlar: ${i.xaridor.map((k) => `${k.n} ${k.rn} rangni`).join(', ')} yaxshi ko'radi`), q, actionBtn('brush', H.rang ? "Shu rangga bo'yash" : 'Rangni tanlang', () => { if (H.rang) tugat({ rang: H.rang }); }, 'btn btn--primary btn--block'));
      } else if (i.tayyor) {
        p.append(el('strong', '', '🤝 Mashina tayyor! Kimga sotamiz?'));
        const q = el('div', 'ichki__qator');
        i.xaridor.forEach((k, n) => { const b = el('button', 'ichki__tugma'); b.type = 'button'; b.append(el('strong', '', k.n), el('small', '', `${k.rn} yoqadi`), el('strong', 'ichki__narx', `${fmt(k.narx)} so'm`)); b.addEventListener('click', () => post('usta', { sot: n }, (y) => { H.ketdi = 0.001; C.sound.cash(); H.d = y; panelYangi(); xabar(`${y.text} Jami tiklaganingiz: ${y.tiklagan}`, 'is-ok'); })); q.append(b); });
        p.append(q);
      } else {
        const q = el('div', 'ichki__qator');
        x.ishlar.forEach((w) => {
          const bor = i.ishlar[w.id], b = el('button', 'ichki__tugma'); b.type = 'button'; b.disabled = bor !== undefined;
          b.append(el('strong', '', w.n), el('small', '', bor === undefined ? ((i.ishlar._tolangan || []).includes(w.id) ? 'davom etish' : `${fmt(w.narx)} so'm`) : w.id === 'boyoq' ? '✔ tayyor' : `✔ sifati ${bor}%`));
          b.addEventListener('click', () => boshla(w.id)); q.append(b);
        });
        p.append(q, sm('x', "Voz kechish (yarim narxi qaytadi)", () => { if (H.voz) { post('usta', { tashla: true }, (y) => { C.toast(y.text); chiq(); }); } else { H.voz = true; xabar('Rostdan voz kechasizmi? Yana bir marta bosing', 'is-xato'); } }, false));
      }
    },
    kadr: (dt, t) => {
      I.kam.pitch = Math.max(-0.2, Math.min(0.7, I.kam.pitch));
      const tik = TIK(), i = H.d.hozir, g = H.ish === 'gildirak', r = (tik ? 205 : 126) * (g ? 0.94 : 1), ya = (g ? 0 : I.kam.yaw) + (g ? 0.12 : 0.7), pi = (g ? 0.12 : 0.3) + (g ? 0 : I.kam.pitch);
      H.kam ||= new THREE.Vector3(0, 60, 200);
      H.kam.lerp(new THREE.Vector3(Math.sin(ya) * Math.cos(pi) * r, 18 + Math.sin(pi) * r, Math.cos(ya) * Math.cos(pi) * r + (g ? 40 : 0)), Math.min(1, dt * 5));
      cam.fov = tik ? 52 : 42; cam.position.copy(H.kam); cam.lookAt(0, g ? 26 : tik ? 4 : 10, g ? 60 : 0);
      if (!g) taglik.rotation.y += dt * (H.ish === 'zang' ? 0.32 : 0.16);
      gild.visible = g;
      bolt.forEach((b) => { b.k += ((b.bor ? 1 : 0) - b.k) * Math.min(1, dt * 7); b.g.position.z = 10 - b.k * 4.5; b.g.rotation.z = -b.k * 9; b.g.children[0].material.color.set(b.bor ? '#22c55e' : '#f59e0b'); });
      kopik.forEach((k) => { if (k.t >= 1) return; k.t += dt * 1.6; k.m.position.addScaledVector(k.v, dt); k.v.y -= 60 * dt; k.m.material.opacity = Math.max(0, 0.9 * (1 - k.t)); });
      if (M2.on) { M2.pos = 50 + 50 * Math.sin(t * (2.1 + M2.urin.length * 0.35)); if (M2.el) M2.el.style.left = `${M2.pos}%`; }
      if (!mash) { if (i) mashina(); return; }
      const u = mash.userData;
      if (u.olcham && !quti.userData.tayyor) { quti.userData.tayyor = true; quti.scale.set(u.olcham[0] + 2, u.olcham[1], u.olcham[2] + 2); quti.position.y = 3 + u.olcham[1] / 2; }
      const toza = i ? (i.ishlar.zang !== undefined ? i.ishlar.zang / 100 : H.ish === 'zang' ? Z.n : 0) : 1;
      u.kir?.(1 - toza);
      if (u.yoritgich) u.yoritgich.visible = false;
      const bor = !i || i.ishlar.gildirak !== undefined;
      u.pods?.forEach((p) => { p.visible = bor; });
      if (!bor && !ustun.children.length && u.olcham) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => { qoy(ustun, S(2, 4, 6, 8), M('#dc2626'), x * u.olcham[0] * 0.3, 6, z * u.olcham[2] * 0.3); });
      ustun.visible = !bor;
      if (H.ketdi) { H.ketdi += dt; mash.position.z += dt * 40 * H.ketdi * 3; C.animateCar(mash, dt, 200, 0); if (mash.position.z > 420) { mash.visible = false; H.ketdi = 0; } }
    },
  });
  mashina();
  if (d.text) xabar(d.text, 'is-ok');
}

export function ichkiInit(ctx) { C = ctx; }
// Sinov uchun: ochiq sahna
export const ochiq = () => I.on;
export { chiq as ichkidanChiq };
