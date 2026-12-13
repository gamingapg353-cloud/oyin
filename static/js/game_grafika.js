// Grafika: sifat sozlamasi (Past / O'rta / Yuqori), jonli suv, quyosh nuri, yulduzlar va oy,
// effektlar (pul tangalari sachrashi, mashina changi, yomg'irda yaltiroq yo'l). game.js init(ctx) orqali beradi.

let C = null;
const G = {
  q: 'mid', stars: null, moon: null, sunGlow: null, fx: [], pool: [], waterMats: new Set(), scanAt: 0,
  t: { value: 0 }, lastPos: null, dustAt: 0, dayAt: 0, wetMats: [], wet: 0, day: 1,
};

export const QUALITY = {
  low: { name: 'Past', desc: "Kuchsiz telefon uchun — tez ishlaydi, soyasiz", ratio: 1, shadow: 0, fx: 0.4 },
  mid: { name: "O'rta", desc: 'Soyalar va effektlar — ko\'p qurilmaga mos', ratio: 1.5, shadow: 1024, fx: 1 },
  high: { name: 'Yuqori', desc: "Eng chiroyli: tiniq soya, ko'p effekt (kuchli kompyuter)", ratio: 2, shadow: 4096, fx: 1.6 },
};

export function init(ctx) {
  C = ctx;
  let saved = null;
  try { saved = localStorage.getItem('gfx'); } catch { /* yopiq */ }
  G.q = QUALITY[saved] ? saved : (C.TOUCH ? 'mid' : 'high');
  buildSky();
  applyQuality(G.q, false);
  scanWater();
}

// ---------------- Sifat ----------------
export function applyQuality(q, save = true) {
  if (!QUALITY[q]) return;
  G.q = q;
  if (save) { try { localStorage.setItem('gfx', q); } catch { /* yopiq */ } }
  const Q = QUALITY[q];
  const { renderer, sun } = C;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.ratio));
  renderer.shadowMap.enabled = Q.shadow > 0;
  sun.castShadow = Q.shadow > 0;
  if (Q.shadow) {
    const size = C.TOUCH ? Math.min(Q.shadow, 2048) : Q.shadow;
    if (sun.shadow.mapSize.x !== size) {
      sun.shadow.mapSize.set(size, size);
      if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    }
    renderer.shadowMap.type = q === 'high' ? C.THREE.PCFSoftShadowMap : C.THREE.PCFShadowMap;
  }
  // Materiallar soya rejimi o'zgarganda qayta yig'iladi
  C.scene.traverse((o) => { if (o.material && o.material.needsUpdate !== undefined) o.material.needsUpdate = true; });
  if (C.resize) C.resize();
}

export const quality = () => G.q;

// ---------------- Osmon: yulduzlar, oy, quyosh nuri ----------------
function buildSky() {
  const { THREE, scene } = C;
  const n = 900;
  const pos = new Float32Array(n * 3);
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < n; i += 1) {
    const th = rnd() * Math.PI * 2;
    const ph = Math.acos(0.15 + rnd() * 0.85);   // faqat ufqdan yuqorida
    pos[i * 3] = Math.sin(ph) * Math.cos(th) * 8000;
    pos[i * 3 + 1] = Math.cos(ph) * 8000;
    pos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * 8000;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  G.stars = new THREE.Points(geo, new THREE.PointsMaterial({
    color: '#ffffff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false,
  }));
  G.stars.frustumCulled = false;
  G.stars.renderOrder = -1;
  scene.add(G.stars);
  G.moon = new THREE.Mesh(new THREE.SphereGeometry(160, 24, 16), new THREE.MeshBasicMaterial({ color: '#f1f5f9', fog: false, transparent: true, opacity: 0 }));
  G.moon.frustumCulled = false;
  scene.add(G.moon);
  G.sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture(), color: '#fff3c4', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0.9,
  }));
  G.sunGlow.scale.set(1500, 1500, 1);
  G.sunGlow.frustumCulled = false;
  scene.add(G.sunGlow);
}

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.12, 'rgba(255,250,220,0.95)');
  r.addColorStop(0.35, 'rgba(255,220,150,0.25)');
  r.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new C.THREE.CanvasTexture(c);
  t.colorSpace = C.THREE.SRGBColorSpace;
  return t;
}

// ---------------- Jonli suv ----------------
// Sahnadagi tekis ko'k sirtlarni (ko'l, daryo, dengiz, hovuz) topib, to'lqin va yaltiroq qo'shadi
function isWater(o) {
  const m = o.material;
  if (!o.isMesh || !m || !m.isMeshStandardMaterial || m.userData.gfxWater === false) return false;
  const geo = o.geometry && o.geometry.type;
  if (geo !== 'CircleGeometry' && geo !== 'PlaneGeometry' && geo !== 'ShapeGeometry') return false;
  if (Math.abs(Math.abs(o.rotation.x) - Math.PI / 2) > 0.05) return false;
  const hsl = {};
  m.color.getHSL(hsl);
  return hsl.h > 0.5 && hsl.h < 0.7 && hsl.s > 0.35 && hsl.l > 0.12 && hsl.l < 0.65 && m.roughness <= 0.4;
}

function waterize(m) {
  if (G.waterMats.has(m)) return;
  G.waterMats.add(m);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uT = G.t;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp;\nuniform float uT;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float w1 = sin(vWp.x * 0.045 + uT * 1.3) + sin(vWp.z * 0.06 - uT * 1.1);
        float w2 = sin((vWp.x + vWp.z) * 0.11 + uT * 2.1);
        normal = normalize(normal + vec3(w1 * 0.07 + w2 * 0.04, 0.0, w2 * 0.06));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float sp = sin(vWp.x * 0.21 + uT * 2.3) * sin(vWp.z * 0.19 - uT * 1.9);
        totalEmissiveRadiance += vec3(0.85, 0.95, 1.0) * pow(max(sp, 0.0), 14.0) * 0.55;`);
  };
  m.customProgramCacheKey = () => 'gfx-water';
  m.needsUpdate = true;
}

function scanWater() {
  C.scene.traverse((o) => { if (isWater(o)) waterize(o.material); });
}

// ---------------- Effektlar (zarrachalar) ----------------
function spawn(kind, x, y, z, vx, vy, vz, life, size, color) {
  const { THREE, scene } = C;
  let p = G.pool.find((s) => !s.visible && s.userData.kind === kind);
  if (!p) {
    const geo = kind === 'coin' ? new THREE.CylinderGeometry(1, 1, 0.25, 12) : new THREE.IcosahedronGeometry(1, 0);
    const material = kind === 'coin'
      ? new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.8, roughness: 0.25, emissive: '#a16207', emissiveIntensity: 0.4 })
      : new THREE.MeshStandardMaterial({ color, roughness: 1, transparent: true, opacity: 0.6, depthWrite: false });
    p = new THREE.Mesh(geo, material);
    p.userData.kind = kind;
    scene.add(p);
    G.pool.push(p);
  }
  if (kind !== 'coin') p.material.color.set(color);
  p.visible = true;
  p.position.set(x, y, z);
  p.scale.setScalar(size);
  p.rotation.set(Math.random() * 3, Math.random() * 3, 0);
  G.fx.push({ p, vx, vy, vz, life, t: 0, size, kind });
}

// Pul tushganda o'yinchi ustida tangalar sachraydi
export function coins(amount = 1) {
  if (!C) return;
  const me = C.me();
  if (!me) return;
  const n = Math.round(Math.min(18, 6 + Math.log10(Math.max(10, amount)) * 2) * QUALITY[G.q].fx);
  for (let i = 0; i < n; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const s = 40 + Math.random() * 60;
    spawn('coin', me.x, 70, me.y, Math.cos(a) * s, 140 + Math.random() * 90, Math.sin(a) * s, 1.3, 4.5, null);
  }
}

function stepFx(dt) {
  for (let i = G.fx.length - 1; i >= 0; i -= 1) {
    const f = G.fx[i];
    f.t += dt;
    const p = f.p;
    if (f.kind === 'coin') {
      f.vy -= 420 * dt;
      p.rotation.x += dt * 9;
      p.rotation.z += dt * 6;
      if (p.position.y < 3) { f.vy = Math.abs(f.vy) * 0.35; f.vx *= 0.6; f.vz *= 0.6; }
    } else {
      f.vy += 8 * dt;
      p.scale.setScalar(f.size * (1 + f.t * 2.2));
      p.material.opacity = 0.55 * Math.max(0, 1 - f.t / f.life);
    }
    p.position.x += f.vx * dt;
    p.position.y += f.vy * dt;
    p.position.z += f.vz * dt;
    if (f.t >= f.life) {
      p.visible = false;
      G.fx.splice(i, 1);
    }
  }
}

// Mashina tez yurganda orqasidan chang/tutun chiqadi
function stepDust(dt, now) {
  const me = C.me();
  if (!me) return;
  const last = G.lastPos;
  G.lastPos = { x: me.x, y: me.y };
  if (!last || !me.car || me.fly || (me.h || 0) > 5) return;
  const v = Math.hypot(me.x - last.x, me.y - last.y) / Math.max(dt, 0.001);
  const every = 70 / QUALITY[G.q].fx;
  if (v < 260 || now - G.dustAt < every) return;
  G.dustAt = now;
  const back = me.dir + Math.PI;
  const wet = G.wet > 0.3;
  [-1, 1].forEach((k) => {
    const x = me.x + Math.cos(back) * 30 + Math.cos(back + Math.PI / 2) * k * 12;
    const y = me.y + Math.sin(back) * 30 + Math.sin(back + Math.PI / 2) * k * 12;
    spawn('dust', x, 4, y, Math.cos(back) * 30 + (Math.random() - 0.5) * 20, 20 + Math.random() * 15,
      Math.sin(back) * 30 + (Math.random() - 0.5) * 20, 0.9, 4 + Math.random() * 3, wet ? '#cbd5e1' : '#d6c3a3');
  });
}

// ---------------- Har kadr ----------------
export function step(dt, now) {
  if (!C) return;
  G.t.value = now / 1000;
  const cam = C.camera.position;
  // Osmon jismlari kameraga bog'langan (uzoqdagi osmon)
  if (now - G.dayAt > 250) {
    G.dayAt = now;
    G.day = C.dayLight();
    const night = Math.max(0, 1 - G.day * 2.2);
    const cloud = C.weatherCloud();
    G.stars.material.opacity = night * (1 - cloud);
    G.moon.material.opacity = Math.min(1, night * 1.3) * (1 - cloud * 0.7);
    G.sunGlow.material.opacity = Math.max(0, G.day - 0.1) * 0.9 * (1 - cloud * 0.85);
    // Yomg'irda yo'l va maydonlar yaltiraydi
    const rain = C.weatherRain();
    G.wet += (rain - G.wet) * 0.2;
    if (!G.wetMats.length) {
      ['#374151', '#4b5563', '#3f3f46', '#52525b', '#d6d3d1', '#e7e5e4'].forEach((c) => {
        const m = C.mat(c);
        G.wetMats.push({ m, r: m.roughness });
      });
    }
    G.wetMats.forEach(({ m, r }) => { m.roughness = r - (r - 0.25) * G.wet; });
  }
  G.stars.position.copy(cam);
  const sd = C.SUN_DIR.clone().normalize();
  G.sunGlow.position.set(cam.x + sd.x * 7000, cam.y + sd.y * 7000, cam.z + sd.z * 7000);
  G.moon.position.set(cam.x - sd.x * 7000, cam.y + sd.y * 5200, cam.z - sd.z * 7000);
  if (now - G.scanAt > 4000) { G.scanAt = now; scanWater(); }
  stepFx(dt);
  stepDust(dt, now);
}

// ---------------- Oyna: grafika sozlamasi ----------------
export const TW_LOAD = { gfx: (st) => { st.data = {}; C.twRe(st); } };

export const TW_VIEWS = {
  gfx(body) {
    C.setHead('sparkles', '✨ Grafika', "O'yin qotsa — «Past» ni tanlang");
    Object.entries(QUALITY).forEach(([k, q]) => {
      const on = G.q === k;
      const r = C.row2(`${on ? '✅ ' : ''}${q.name}`, q.desc);
      if (!on) {
        r.append(C.sm('check', 'Tanlash', () => {
          applyQuality(k);
          C.toast(`Grafika: ${q.name} ✨`, 'success');
          C.renderSheet();
        }));
      }
      body.append(r);
    });
    body.append(C.el('p', 'sheet-note', "Tanlov shu qurilmada eslab qolinadi. Telefonda «O'rta» yoki «Past» tezroq ishlaydi."));
  },
};
