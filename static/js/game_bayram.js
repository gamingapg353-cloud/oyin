// Mahalla bayramlari (game_bayram.py bilan ishlaydi): archa atrofidagi davra, hamma birga ko'radigan mushak,
// Qorboboning savoli, Navro'z sumalagi. Tomdagi qor va qishda muzlagan ko'l ham shu yerda. game.js init(ctx) orqali ulanadi.

let C = null, W = null;
const S = { b: '', shou: null, farq: 0, otilgan: -1, d: null, burchak: null, q: null, salyut: new Set(), dovra: false, bezak: null, xabar: 0, korildi: '', kuyT: 0, kuyN: 0 };
const fmt = (n) => C.formatNumber(n);
const hozir = () => Date.now() / 1000 + S.farq;
const post = (url, body, ok) => C.twPost(`/api/game/bayram/${url}`, body || {}, ok);
const yoz = (d) => { if (d.text) C.toast(d.text, 'success'); };
const NOM = { yangiyil: 'Yangi yil', navroz: "Navro'z" };
const RANG = ['#ff4d4d', '#ffd23f', '#4dd2ff', '#7dff6b', '#ff6bd6', '#b18cff', '#ff9a3d', '#ffffff'];

export const faol = () => NOM[S.b] || '';
export const qorKam = () => (S.b === 'yangiyil' ? 0.6 : 0);                       // Yangi yilda qor butunlay erib ketmaydi
export const muzOy = () => [11, 0, 1].includes(new Date((hozir() + 5 * 3600)* 1000).getUTCMonth()); // Toshkent vaqti: dekabr–fevral
const shouBor = () => Boolean(S.shou && hozir() >= S.shou.t0 && hozir() < S.shou.t0 + S.shou.s);
export function tun(kun) {                                                        // mushak paytida osmon qorayadi
  if (!S.shou) return kun;
  const t = hozir(), a = S.shou.t0 - t, b = t - S.shou.t0 - S.shou.s;
  if (a > 12 || b > 12) return kun;
  return kun * Math.max(0, Math.min(1, Math.max(a, b) / 12));
}
const tasodif = (urug) => { let x = (Math.imul(urug ^ 0x9e3779b9, 0x85ebca6b) >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };

// =====================================================================
//  Qurish
// =====================================================================
export function init(ctx) {
  C = ctx;
  W = C.world().bayram;
  if (!W || S.tayyor) return;
  S.tayyor = true;
  mushakQur();
  muzQur();
  qozonQur();
  const { THREE, scene } = C, n = 48;                                             // davra o'rni: chiroqli halqa
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(3, 8, 6);
  S.chiroq = RANG.slice(0, 4).map((c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
  for (let i = 0; i < n; i += 1) { const a = (i / n) * Math.PI * 2, m = new THREE.Mesh(geo, S.chiroq[i % 4]); m.position.set(W.archa.x + Math.cos(a) * (W.r + 26), 3, W.archa.y + Math.sin(a) * (W.r + 26)); g.add(m); }
  g.visible = false;
  scene.add(g);
  S.halqa = g;
}

// ---- Qishda muzlagan ko'l ----
function muzQur() {
  const { THREE, scene, placeSign } = C, p = C.world().pond, r = tasodif(7), cv = document.createElement('canvas');
  cv.width = cv.height = 512;
  const c = cv.getContext('2d'), gr = c.createRadialGradient(256, 256, 20, 256, 256, 256);
  gr.addColorStop(0, '#d8f1fb'); gr.addColorStop(1, '#b4dcee');
  c.fillStyle = gr; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i += 1) { // konki izlari
    c.strokeStyle = `rgba(255,255,255,${0.25 + r() * 0.45})`; c.lineWidth = 0.6 + r() * 1.4;
    c.beginPath(); c.ellipse(r() * 512, r() * 512, 30 + r() * 120, 20 + r() * 90, r() * 3, r() * 3, 2 + r() * 4); c.stroke();
  }
  c.strokeStyle = 'rgba(70,130,160,.35)'; c.lineWidth = 1.2;
  for (let i = 0; i < 9; i += 1) { let x = r() * 512, y = r() * 512; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k += 1) { x += (r() - 0.5) * 110; y += (r() - 0.5) * 110; c.lineTo(x, y); } c.stroke(); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group(), cx = p.x + p.w / 2, cz = p.y + p.h / 2;
  const muz = new THREE.Mesh(new THREE.CircleGeometry(1, 56), new THREE.MeshStandardMaterial({ map: t, roughness: 0.12, metalness: 0.1 }));
  muz.rotation.x = -Math.PI / 2; muz.scale.set(p.w / 2 + 2, p.h / 2 + 2, 1); muz.position.set(cx, 1.6, cz); muz.receiveShadow = true;
  g.add(muz, placeSign("⛸️ KO'L MUZLADI", 170, 26, '#0369a1', cx, 46, p.y - 34));
  g.visible = false;
  scene.add(g);
  S.muz = g;
}
function muzda(me) {
  const p = C.world().pond;
  if (muzOy() && Math.hypot((me.x - p.x - p.w / 2) / (p.w / 2), (me.y - p.y - p.h / 2) / (p.h / 2)) < 1) return true;
  const N = C.world().town && C.world().town.north, k = N && N.rink;
  return Boolean(k && me.x > k.x && me.x < k.x + k.w && me.y > k.y && me.y < k.y + k.h);
}
// Muzda sirpanish: yurishdan yig'ilgan tezlik tugma qo'yib yuborilgandan keyin ham olib ketadi
function sirpan(dt, me) {
  if (me.car || me.h > 5 || me.sit || !muzda(me)) { S.vx = S.vy = 0; S.ox = null; return; }
  if (S.ox === null || S.ox === undefined) { S.ox = me.x; S.oy = me.y; S.vx = S.vy = 0; if (!S.konki) { S.konki = true; C.toast("⛸️ Muzda sirpanasiz! Konki uchganga so'm ham beriladi"); } return; }
  const ax = (me.x - S.ox) / Math.max(dt, 0.004), ay = (me.y - S.oy) / Math.max(dt, 0.004), k = Math.min(1, dt * (me.moving ? 1.6 : 0.55));
  if (Math.hypot(ax, ay) > 900) { S.ox = me.x; S.oy = me.y; return; }             // teleport
  const nis = me.moving ? 0.55 : 0;
  S.vx += (ax * nis - S.vx) * k; S.vy += (ay * nis - S.vy) * k;
  const nx = me.x + S.vx * dt, ny = me.y + S.vy * dt;
  if (!C.blocked(nx, ny, 14, me.h || 0)) { me.x = nx; me.y = ny; } else { S.vx *= -0.4; S.vy *= -0.4; }
  S.ox = me.x; S.oy = me.y;
}

// ---- Tomdagi qor: hamma tekis va nishab tomlar ustida bitta umumiy qatlam ----
function tomQor() {
  const { THREE, scene } = C, w = C.world(), nomzod = [], v = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), e = new THREE.Euler();
  const yaqin = (r, x, z, p) => r && x > r.x - p && x < r.x + r.w + p && z > r.y - p && z < r.y + r.h + p;
  scene.updateMatrixWorld();
  scene.traverseVisible((o) => {
    const p = o.isMesh && !o.isInstancedMesh && o.geometry && o.geometry.parameters, tom = o.userData.tom;
    if (!tom && !(p && o.geometry.type === 'BoxGeometry' && p.width >= 44 && p.depth >= 30)) return;
    if (!tom && (o.material.transparent || Array.isArray(o.material))) return;
    o.matrixWorld.decompose(v, q, s);
    if (!yaqin({ x: 0, y: 0, w: w.w, h: w.h }, v.x, v.z, 300) && !yaqin(w.town && w.town.north && w.town.north.rect, v.x, v.z, 50)) return;
    e.setFromQuaternion(q, 'YXZ');
    if (Math.abs(e.x) > 0.02 || Math.abs(e.z) > 0.02) return;
    if (tom) nomzod.push({ o, x: v.x, y: v.y, z: v.z, b: e.y, tom });
    else if (v.y + p.height / 2 > 24) nomzod.push({ o, x: v.x, y: v.y + p.height / 2, z: v.z, b: e.y, w: p.width * s.x, d: p.depth * s.z });
  });
  return nomzod;
}
function tomChiz(nomzod) { // bir oz kutib, joyidan qimirlaganlar (mashina, tramvay) chiqarib tashlanadi
  const { THREE, scene } = C, v = new THREE.Vector3(), qatlam = [];
  nomzod.forEach((n) => {
    let ota = n.o; while (ota.parent) ota = ota.parent;
    if (ota !== scene) return;
    v.setFromMatrixPosition(n.o.matrixWorld);
    if (Math.abs(v.x - n.x) > 0.5 || Math.abs(v.z - n.z) > 0.5) return;
    if (!n.tom) { qatlam.push([n.x, n.y + 1, n.z, n.b, 0, n.w + 1.5, 2.4, n.d + 1.5]); return; }
    const [tw, td, th] = n.tom, uz = Math.hypot(td / 2, th), qiya = Math.atan2(th, td / 2); // nishab tom: ikki qiya taxta
    [1, -1].forEach((t) => { const z0 = (td / 4) * t; qatlam.push([n.x + Math.sin(n.b) * z0, n.y + th / 2 + 1.4, n.z + Math.cos(n.b) * z0, n.b, qiya * t, tw + 2, 2.4, uz + 2]); });
  });
  if (S.qor) { scene.remove(S.qor); S.qor.dispose(); }
  S.qorMat = S.qorMat || new THREE.MeshStandardMaterial({ color: '#f8fbff', roughness: 1, transparent: true, opacity: 0 });
  S.qorGeo = S.qorGeo || new THREE.BoxGeometry(1, 1, 1);
  const im = new THREE.InstancedMesh(S.qorGeo, S.qorMat, qatlam.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  qatlam.forEach(([x, y, z, b, qi, a, h, d], i) => im.setMatrixAt(i, m.compose(v.set(x, y, z).clone(), q.setFromEuler(e.set(qi, b, 0, 'YXZ')), new THREE.Vector3(a, h, d))));
  im.receiveShadow = true;
  im.frustumCulled = false;
  scene.add(im);
  S.qor = im;
}
function qorStep(now) {
  const c = C.weather().cover;
  if (c > 0.01 && now > (S.qorAt || 0)) {
    S.qorAt = now + 4000;
    let imzo = '';
    C.plots().forEach((r) => { imzo += `${r.plot}:${r.kind}${r.level}${r.variant || ''},`; });
    if (S.nomzod) { tomChiz(S.nomzod); S.nomzod = null; } else if (imzo !== S.imzo) { S.imzo = imzo; S.nomzod = tomQor(); S.qorAt = now + 1500; }
  }
  if (!S.qor) return;
  S.qor.visible = c > 0.03;
  S.qorMat.opacity = Math.min(1, c * 1.15);
  const zich = c > 0.85;                                                           // to'liq qoplaganda shaffoflik kerak emas (tezroq)
  if (S.qorMat.transparent === zich) { S.qorMat.transparent = !zich; S.qorMat.needsUpdate = true; }
}

// =====================================================================
//  Mushak: bitta nuqtalar to'plami, harakatni videokarta hisoblaydi
// =====================================================================
const M = { quti: 34, dona: window.matchMedia('(pointer: coarse)').matches ? 60 : 120, iz: 12, navbat: 0 };
function mushakQur() {
  const { THREE, scene } = C, n = M.quti * (M.dona + M.iz), g = new THREE.BufferGeometry();
  const at = (nom, k) => { const a = new THREE.BufferAttribute(new Float32Array(n * k), k); g.setAttribute(nom, a); return a; };
  M.p = at('position', 3); M.v = at('aV', 3); M.c = at('aC', 3); M.t = at('aT', 4); // aT: tug'ilgan vaqt, umr, turi (0 portlash, 1 ko'tarilayotgan iz), og'irlik
  M.t.array.fill(-999);
  M.mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uK: { value: 900 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false,
    vertexShader: `attribute vec3 aV; attribute vec3 aC; attribute vec4 aT; uniform float uT; uniform float uK; varying vec4 vC;
      void main(){ float y=uT-aT.x; vec3 p=position; float a=0.; float s=1.;
        if(y>=0.&&y<aT.y){ float k=y/aT.y; if(aT.z<.5){ p+=aV*(1.-exp(-2.2*y))/2.2; p.y-=aT.w*y*y; a=pow(1.-k,1.4)*(k>.55?.55+.45*sin(uT*38.+position.x+aV.x*3.1):1.); s=1.25-k*.6; } else { p-=aV*(1.-k); a=.75*(1.-k*.5); s=.75; } }
        vC=vec4(aC*(1.+1.4*exp(-y*5.)),a); vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=a<=0.?vec4(9.,9.,9.,1.):projectionMatrix*m; gl_PointSize=clamp(uK*s*30./max(1.,-m.z),3.,64.); }`,
    fragmentShader: 'varying vec4 vC; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; float g=exp(-d*d*22.)+.9*exp(-d*d*150.); gl_FragColor=vec4(vC.rgb*g*1.5,vC.a); }',
  });
  M.view = new THREE.Points(g, M.mat);
  M.view.frustumCulled = false;
  M.view.visible = false;
  M.view.renderOrder = 6;
  scene.add(M.view);
}
// Bitta mushak: (x, y, z) da t vaqtda ochiladi
function ot(x, y, z, t, urug) {
  const r = tasodif(urug), T = C.THREE, b = M.navbat, bosh = b * (M.dona + M.iz), c1 = new T.Color(RANG[Math.floor(r() * RANG.length)]), c2 = new T.Color(RANG[Math.floor(r() * RANG.length)]);
  M.navbat = (b + 1) % M.quti;
  const tur = r() < 0.34 ? 'shar' : r() < 0.4 ? 'halqa' : r() < 0.5 ? 'tol' : 'ikki', kuch = 300 + r() * 190, qiya = r() * 3, qiya2 = r() * 3;
  if (tur === 'tol') { c1.set('#ffcf6b'); c2.set('#ff9d3d'); }
  for (let i = 0; i < M.dona + M.iz; i += 1) {
    const j = bosh + i;
    M.p.setXYZ(j, x, y, z);
    if (i >= M.dona) { M.v.setXYZ(j, 0, y * 0.8, 0); M.c.setXYZ(j, 1, 0.75, 0.4); M.t.setXYZW(j, t - 0.95 + (i - M.dona) * 0.028, 0.95 - (i - M.dona) * 0.028, 1, 0); continue; }
    let vx, vy, vz;
    if (tur === 'halqa') { const a = (i / M.dona) * Math.PI * 2; vx = Math.cos(a); vy = Math.sin(a) * Math.sin(qiya); vz = Math.sin(a) * Math.cos(qiya); [vx, vy] = [vx * Math.cos(qiya2) - vy * Math.sin(qiya2), vx * Math.sin(qiya2) + vy * Math.cos(qiya2)]; } else {
      const u = 1 - (2 * (i + 0.5)) / M.dona, f = i * 2.39996 + qiya, h = Math.sqrt(1 - u * u); vx = Math.cos(f) * h; vy = u; vz = Math.sin(f) * h;
    }
    const ichki = tur === 'ikki' && i % 3 === 0, k = kuch * (ichki ? 0.5 : tur === 'tol' ? 0.72 : 0.93 + r() * 0.14), c = ichki || (tur === 'shar' && i % 2) ? c2 : c1;
    M.v.setXYZ(j, vx * k, vy * k, vz * k);
    M.c.setXYZ(j, c.r, c.g, c.b);
    M.t.setXYZW(j, t, tur === 'tol' ? 3.6 : 2.5, 0, tur === 'tol' ? 34 : 20);
  }
  [M.p, M.v, M.c, M.t].forEach((a) => { a.addUpdateRange(bosh * a.itemSize, (M.dona + M.iz) * a.itemSize); a.needsUpdate = true; });
  M.gacha = Math.max(M.gacha || 0, t + 3.8);
  gumbur(x, z, t);
}
function gumbur(x, z, t) { // ovoz masofaga qarab kech va past keladi
  const me = C.me(), a = C.sound.audio && C.sound.audio();
  if (!a || !me) return;
  const m = Math.hypot(me.x - x, me.y - z), kuch = Math.max(0, 1 - m / 3200) * 0.4, kech = Math.max(0, t - S.soat) + m / 2600;
  if (kuch < 0.02) return;
  if (!S.shovqin) { S.shovqin = a.ctx.createBuffer(1, a.ctx.sampleRate, a.ctx.sampleRate); const d = S.shovqin.getChannelData(0); for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.14)); }
  const s = a.ctx.createBufferSource(), f = a.ctx.createBiquadFilter(), g = a.ctx.createGain();
  s.buffer = S.shovqin; s.playbackRate.value = 0.55 + Math.random() * 0.4; f.type = 'lowpass'; f.frequency.value = 500 + kuch * 1600; g.gain.value = kuch;
  s.connect(f); f.connect(g); g.connect(a.out); s.start(a.ctx.currentTime + kech);
}
function mushakStep(dt) {
  S.soat = (S.soat || 0) + dt;                                                    // kichik son: videokartada aniqlik yo'qolmasin
  const t = hozir(), me = C.me(), yaqin = Math.hypot(me.x - W.osmon.x, me.y - W.osmon.y) < 4200;
  if (shouBor()) {
    const o = t - S.shou.t0, qol = S.shou.s - o, qadam = qol < 20 ? 0.2 : 0.45, i = Math.floor(o / qadam), id = (qol < 20 ? 100000 : 0) + i;
    if (id !== S.otilgan) {
      S.otilgan = id;
      const r = tasodif(S.shou.t0 + id * 131);
      if (yaqin && qol > 3) ot(W.osmon.x + (r() - 0.5) * 1300, 270 + r() * 260, W.osmon.y - 160 + (r() - 0.5) * 760, S.soat + 0.9, S.shou.t0 + id * 977);
    }
    if (S.xabar !== S.shou.t0) { S.xabar = S.shou.t0; C.toast('🎆 Bayram mushagi boshlandi! Bosh maydonga keling', 'success'); }
  } else if (S.shou && S.shou.t0 - t < 60 && S.shou.t0 > t && S.eslat !== S.shou.t0) { S.eslat = S.shou.t0; C.toast('🎆 1 daqiqadan keyin bosh maydonda mushak!', 'success'); }
  M.view.visible = (M.gacha || 0) > S.soat;
  M.mat.uniforms.uT.value = S.soat;
}

// =====================================================================
//  Davra
// =====================================================================
const KUY = [392, 0, 494, 494, 440, 0, 392, 0, 440, 440, 494, 440, 392, 0, 330, 0, 392, 0, 494, 494, 587, 0, 494, 0, 440, 494, 440, 392, 392, 0, 392, 0]; // o'zimiz yozgan sodda kuy
function kuy(now) {
  const a = C.sound.audio && C.sound.audio();
  if (!a || now < S.kuyT) return;
  S.kuyT = now + 230;
  const n = S.kuyN % KUY.length, chal = (f, uz, v, tur) => { const o = a.ctx.createOscillator(), g = a.ctx.createGain(), t = a.ctx.currentTime; o.type = tur; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + uz); o.connect(g); g.connect(a.out); o.start(t); o.stop(t + uz + 0.05); };
  S.kuyN += 1;
  if (KUY[n]) { chal(KUY[n], 0.34, 0.1, 'triangle'); chal(KUY[n] * 2, 0.2, 0.025, 'sine'); }
  if (n % 4 === 0) chal(98, 0.2, 0.16, 'sine'); else if (n % 4 === 2) chal(196, 0.07, 0.05, 'square');
}
function davraKir(kir) {
  if (!kir) S.dovra = false;
  post('davra', { kir }, (d) => { if (kir) { S.dovra = true; S.burchak = null; S.kirdi = performance.now(); } yoz(d); });
}
function davraStep(dt, me, now) {
  if (!S.dovra) return;
  if (me.car || S.b !== 'yangiyil' || (me.moving && now - S.kirdi > 600)) { davraKir(false); me.dance = false; return; }
  const n = Math.max(1, S.d ? S.d.n : 1), i = Math.max(0, S.d ? S.d.i : 0), nis = (hozir() * 0.2 + (i / n) * Math.PI * 2) % (Math.PI * 2);
  if (S.burchak === null) S.burchak = Math.atan2(me.y - W.archa.y, me.x - W.archa.x);
  const f = Math.atan2(Math.sin(nis - S.burchak), Math.cos(nis - S.burchak));
  S.burchak += Math.max(-1.1 * dt, Math.min(1.1 * dt, f));                       // o'z o'rniga yugurib emas, yurib boradi
  const x = W.archa.x + Math.cos(S.burchak) * W.r, y = W.archa.y + Math.sin(S.burchak) * W.r, k = Math.min(1, dt * 5);
  me.x += (x - me.x) * k; me.y += (y - me.y) * k;
  me.dir = Math.atan2(W.archa.y - me.y, W.archa.x - me.x);                       // hamma archaga qaraydi
  me.dance = true;
  kuy(now);
}

// =====================================================================
//  Navro'z: sumalak qozoni
// =====================================================================
function qozonQur() {
  const { THREE, scene, mesh, box, cyl, mat, glow, placeSign } = C, Q = W.qozon, g = new THREE.Group();
  const qora = mat('#1f2937', { metalness: 0.6, roughness: 0.45 });
  g.add(cyl(34, 38, 16, mat('#9a5b34', { roughness: 1 }), 0, 8, 0, 20), cyl(33, 22, 24, qora, 0, 27, 0, 24), mesh(new THREE.TorusGeometry(33, 2.4, 8, 28), qora, 0, 39, 0));
  g.children[2].rotation.x = Math.PI / 2;
  S.ovqat = cyl(30, 30, 2, mat('#7a3d16', { roughness: 0.35 }), 0, 36, 0, 24);
  S.olov = [0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * 6.28, m = mesh(new THREE.ConeGeometry(6, 18, 7), glow(i % 2 ? '#fb923c' : '#facc15', 1.6), Math.cos(a) * 36, 9, Math.sin(a) * 36, false); return m; });
  S.kapgir = new THREE.Group();
  S.kapgir.add(cyl(1.6, 1.6, 60, mat('#a16207'), 0, 30, 0, 8), box(12, 3, 8, mat('#a16207'), 0, 1, 0));
  S.kapgir.position.set(12, 34, 0); S.kapgir.rotation.z = -0.35;
  g.add(S.ovqat, ...S.olov, S.kapgir, placeSign('🍯 SUMALAK', 130, 26, '#15803d', 0, 104, -30));
  for (let i = 0; i < 26; i += 1) { const a = (i / 26) * 6.28, r = 78 + (i % 3) * 9, c = ['#ef4444', '#facc15', '#ec4899'][i % 3]; g.add(cyl(0.7, 0.7, 13, mat('#15803d'), Math.cos(a) * r, 6.5, Math.sin(a) * r, 5), mesh(new THREE.SphereGeometry(4, 8, 7), mat(c), Math.cos(a) * r, 15, Math.sin(a) * r)); }
  g.position.set(Q.x, 0, Q.y);
  g.visible = false;
  scene.add(g);
  S.qozon = g;
}
function kovla() {
  if (S.kovBand) return;
  S.kovBand = true;
  setTimeout(() => { S.kovBand = false; }, 2600);
  S.aylan = performance.now();
  post('sumalak', {}, (d) => { if (d.economy) C.sound.cash(); S.q = d.sumalak; yoz(d); if (!d.text) C.toast(`🥄 Kovladingiz: qozon ${Math.round((d.sumalak.n / d.sumalak.kerak) * 100)}% pishdi (siz ${d.sumalak.men} marta)`); });
}

// =====================================================================
//  O'yin bilan bog'lanish
// =====================================================================
export function sync(d, pul) {
  if (!S.tayyor) return;
  if (pul) { C.sound.cash(); C.toast(`💃 Davra: +${fmt(pul)} so'm`, 'success'); }
  const b = d ? d.b : '';
  if (d) S.farq = d.t - Date.now() / 1000;
  if (b !== S.b) { S.b = b; S.halqa.visible = b === 'yangiyil'; S.qozon.visible = b === 'navroz'; }
  S.shou = d ? d.s : null;
  S.d = d ? d.d || null : null;
  if (S.dovra && !(S.d && S.d.i >= 0) && performance.now() - S.kirdi > 6000) S.dovra = false;
  if (d && d.q) S.q = d.q;
  (d && d.o ? d.o : []).forEach((o) => { // odamlar otgan mushaklar: 7 ta ketma-ket
    if (S.salyut.has(o.id)) return;
    S.salyut.add(o.id);
    for (let i = 0; i < 7; i += 1) { const r = tasodif(o.id * 53 + i); ot(o.x + (r() - 0.5) * 260, 250 + r() * 170, o.y - 120 + (r() - 0.5) * 260, S.soat + 1 + i * 0.45, o.id * 911 + i); }
  });
}

export function step(dt) {
  const me = C && C.me();
  if (!S.tayyor || !me) return;
  const now = performance.now();
  S.muz.visible = muzOy();
  qorStep(now);
  mushakStep(dt);
  sirpan(dt, me);
  davraStep(dt, me, now);
  if (S.halqa.visible) S.chiroq.forEach((m, i) => { const k = 0.45 + 0.55 * Math.max(0, Math.sin(now / 260 + i * 1.57)); m.color.set(RANG[i]).multiplyScalar(k); });
  if (S.qozon.visible) {
    S.olov.forEach((m, i) => { m.scale.y = 0.8 + 0.4 * Math.sin(now / 90 + i * 2); });
    const a = now - (S.aylan || -9999) < 2200 ? now / 240 : S.kBurchak || 0;
    S.kBurchak = a;
    S.kapgir.position.set(Math.cos(a) * 14, 34, Math.sin(a) * 14);
  }
}

export function spot(car) {
  if (!S.tayyor || car || !S.b) return null;
  const me = C.me();
  if (S.b === 'navroz' && C.twNear(W.qozon, 120)) return { kind: 'fun', d: 0, text: S.q && S.q.n >= S.q.kerak ? (S.q.oldi ? '🍯 Sumalak: bugungisini oldingiz' : '🍯 Sumalak pishdi — kosani olish') : '🥄 Sumalakni kovlash', act: kovla };
  if (S.b !== 'yangiyil') return null;
  if (S.dovra) return { kind: 'fun', d: 0, text: '💃 Davradan chiqish', act: () => davraKir(false) };
  const m = Math.hypot(me.x - W.archa.x, me.y - W.archa.y), Q = C.world().shahar && C.world().shahar.qorbobo;
  if (m < W.r + 90 && !(Q && Math.hypot(me.x - Q.x, me.y - Q.y) < 60)) return { kind: 'fun', d: 0, text: S.d && S.d.n ? `💃 Davraga qo'shilish (${S.d.n} kishi aylanyapti)` : "💃 Archa atrofida davra boshlash", act: () => davraKir(true) };
  return null;
}

const guide = (p, nom) => { C.setGuide(p.x, p.y, nom); C.closeSheet(); };
const soat = (t) => new Date((t + 5 * 3600) * 1000).toISOString().slice(11, 16);

function bayramView(body, st) {
  const { el, setHead, sm, row2, actionBtn } = C, d = st.data;
  setHead('gift', d && d.nom ? `${d.nom} 🎉` : '🎉 Bayramlar', 'Mushak, davra, sumalak va qishki ko\'l');
  if (!d) return;
  if (d.tur) {
    const bor = d.shou && d.hozir >= d.shou.t0;
    body.append(row2('🎆 Bayram mushagi', bor ? "Hozir ketyapti! Bosh maydonga keling" : `Bugun soat ${soat(d.shou.t0)} da, bosh maydonda. Har kuni 18:00 dan 23:00 gacha soat boshida`, sm('navigation', "Yo'l", () => guide(W.osmon, 'Mushak'))));
    if (bor && !d.tomosha) body.append(actionBtn('gift', "Tomosha sovg'asi: 2 500 so'm", () => post('tomosha', {}, (x) => { C.sound.cash(); yoz(x); d.tomosha = true; C.twRe(st); }), 'btn btn--primary btn--block'));
    body.append(row2("🎇 O'zim mushak otaman", `${fmt(d.salyut_narx)} so'm. Turgan joyingizdan 7 ta otiladi, hamma ko'radi`, sm('sparkles', 'Otish', () => { C.closeSheet(); post('salyut', {}, yoz); })));
  }
  if (d.tur === 'yangiyil') {
    body.append(row2('💃 Davra', `Bosh maydondagi archa atrofida aylaning. Odam ko'paysa, sovg'a ham ko'payadi (bugun ${d.davra}/${d.davra_max})`, sm('navigation', "Yo'l", () => guide({ x: W.archa.x, y: W.archa.y + W.r + 30 }, 'Archa'))));
    const Q = C.world().shahar && C.world().shahar.qorbobo;
    if (Q) body.append(row2('🎅 Qorbobo', "Savoliga to'g'ri javob bersangiz, sovg'a ko'payadi", sm('navigation', "Yo'l", () => guide(Q, 'Qorbobo'))));
  }
  if (d.sumalak) body.append(row2('🍯 Sumalak', `Qozon ${Math.round((d.sumalak.n / d.sumalak.kerak) * 100)}% pishdi, ${d.sumalak.odam} kishi kovladi. Siz: ${d.sumalak.men} marta (kosa uchun kamida ${d.sumalak.kam})`, sm('navigation', "Yo'l", () => guide(W.qozon, 'Sumalak'))));
  if (muzOy()) { const p = C.world().pond; body.append(row2("⛸️ Muzlagan ko'l", "Bog'dagi ko'l ustida konki uching", sm('navigation', "Yo'l", () => guide({ x: p.x + p.w / 2, y: p.y + p.h / 2 }, "Muzlagan ko'l")))); }
  if (!d.tur) body.append(el('p', 'sheet-note', "Hozir bayram emas. Yangi yil: 15-dekabrdan 15-yanvargacha, Navro'z: 18–25-mart. Shahar o'zi bezanadi."));
  body.append(row2('🌙 Ramazon va Hayit', 'Iftorlik, hayitlik', sm('navigation', 'Ochish', () => C.openTw('mdBayram'))));
  if (d.owner) {
    body.append(el('h3', 'life-h3', "Owner: bayramni qo'lda yoqish"));
    const c = el('div', 'chips');
    [['auto', "Taqvim bo'yicha"], ['yangiyil', 'Yangi yil'], ['navroz', "Navro'z"], ['yoq', "O'chiq"]].forEach(([k, n]) => { const b = el('button', `chip${d.rejim === k ? ' is-on' : ''}`, n); b.type = 'button'; b.addEventListener('click', () => post('rejim', { rejim: k }, () => { C.toast(`Bayram: ${n}`, 'success'); C.TW_LOAD_RE(st); })); c.append(b); });
    body.append(c);
  }
}

function qorboboView(body, st) {
  const { el, setHead, actionBtn } = C, d = st.data;
  setHead('gift', "🎅 Qorbobo", "Savolga javob bering, sovg'a oling");
  if (!d) return;
  if (st.j) {
    body.append(el('p', st.j.togri ? 'kitchen__ok' : 'sheet-note', st.j.msg));
    if (!st.j.togri) body.append(el('p', 'sheet-note', `To'g'ri javob: ${d.variant[st.j.javob]}`));
    body.append(el('p', 'sheet-note', st.j.izoh));
    return;
  }
  if (!d.faol) { body.append(el('p', 'sheet-note', 'Qorbobo 15-dekabrda keladi.')); return; }
  if (d.oldi) { body.append(el('p', 'sheet-note', "Bugungi sovg'ani oldingiz. Ertaga yangi savol bilan kutaman! 🎄")); return; }
  body.append(el('p', 'sheet-note', `Sovg'a baribir beriladi, to'g'ri javobga esa yana +${fmt(d.pul)} so'm. (${d.mavzu})`), el('h3', 'life-h3', d.savol));
  d.variant.forEach((v, i) => body.append(actionBtn('check', `${'ABCD'[i]}) ${v}`, () => { if (st.band) return; st.band = true; post('qorbobo', { javob: i }, (x) => { st.j = x; if (x.togri) C.sound.right(); C.sound.cash(); C.twRe(st); }).finally(() => { st.band = false; }); }, 'btn btn--ghost btn--block')));
}

export const TW_LOAD = { byBayram: (st) => C.twLoad(st, '/api/game/bayram'), byQorbobo: (st) => C.twLoad(st, '/api/game/bayram/qorbobo') };
export const TW_VIEWS = { byBayram: bayramView, byQorbobo: qorboboView };
export const joylar = () => [[`🎉 Bayramlar${S.b ? `: ${NOM[S.b]}` : ''}`, "Mushak, davra, sumalak, muzlagan ko'l", () => C.openTw('byBayram')]];
