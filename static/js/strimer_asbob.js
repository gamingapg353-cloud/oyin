// «Strimer uyi» asboblari: chizuvchi (porlash bilan), shakllar, materiallar va kod bilan chizilgan rasmlar.
// Tayyor 3D fayl yoki rasm yo'q — hammasi shu yerda va strimer_uy.js / strimer_pc.js da yasaladi.
import * as THREE from 'three';

export const { PI, sin, cos, min, max, abs, random, floor, round, hypot, atan2 } = Math;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const aralash = (a, b, t) => a + (b - a) * t;
export const yumshoq = (t) => t * t * (3 - 2 * t);
export const chiqish = (t) => 1 - (1 - t) ** 3;
export const sakrab = (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
export const urug = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

// ---------------------------------------------------------------- Chizuvchi
const FS_V = 'out vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const ekranMat = (frag, uniforms) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FS_V, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
const PASTGA = `precision highp float; in vec2 v; out vec4 o; uniform sampler2D t; uniform vec2 p; uniform float chek;
void main(){ vec3 c = vec3(0.); float w = 0.;
  for (int i = 0; i < 5; i++) { vec2 d = i == 0 ? vec2(0.) : vec2(i < 3 ? -1. : 1., i % 2 == 0 ? -1. : 1.);
    vec3 s = min(texture(t, v + d * p).rgb, vec3(24.)); float k = i == 0 ? 4. : 1.;
    if (chek > 0.) { float l = max(s.r, max(s.g, s.b)); s *= smoothstep(chek, chek * 2.2, l); k /= 1. + l * .25; }
    c += s * k; w += k; }
  o = vec4(c / w, 1.); }`;
const YUQORIGA = `precision highp float; in vec2 v; out vec4 o; uniform sampler2D t, u; uniform vec2 p; uniform float k;
void main(){ vec3 c = vec3(0.);
  c += texture(t, v + vec2(-p.x, 0.) * 2.).rgb + texture(t, v + vec2(p.x, 0.) * 2.).rgb + texture(t, v + vec2(0., -p.y) * 2.).rgb + texture(t, v + vec2(0., p.y) * 2.).rgb;
  c += (texture(t, v + vec2(-p.x, p.y)).rgb + texture(t, v + p).rgb + texture(t, v + vec2(p.x, -p.y)).rgb + texture(t, v - p).rgb) * 2.;
  o = vec4(c / 12. * k + texture(u, v).rgb, 1.); }`;
const YAKUN = `precision highp float; in vec2 v; out vec4 o; uniform sampler2D t, b; uniform float kuch, ekv, vaqt, qora; uniform vec3 tus; uniform vec2 p; uniform vec4 tel; uniform float telK, telS;
// Yorug' chetlar zinapoya bo'lib qolmasin: chet yo'nalishi topilib, shu bo'ylab silliqlanadi
vec3 o1(vec2 q){ vec3 c = texture(t, q).rgb; return c / (1. + max(c.r, max(c.g, c.b))); }
float yo(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
vec3 silliq(){ float a = yo(o1(v + vec2(-p.x, p.y))), b1 = yo(o1(v + p)), c = yo(o1(v - p)), d = yo(o1(v + vec2(p.x, -p.y))); vec3 M = o1(v); float m = yo(M), lo = min(m, min(min(a, b1), min(c, d))), hi = max(m, max(max(a, b1), max(c, d)));
  // Mayda yorug' nuqta (oyna, harf) chet emas — unga tegilmaydi
  if (hi - lo > max(.02, hi * .09) && m < max(max(a, b1), max(c, d)) - .004 && m > min(min(a, b1), min(c, d)) + .004) { vec2 y = vec2(-((a + b1) - (c + d)), (a + c) - (b1 + d)); y = clamp(y / (min(abs(y.x), abs(y.y)) + max((a + b1 + c + d) * .03, .008)), -4., 4.) * p;
    vec3 A = .5 * (o1(v - y / 6.) + o1(v + y / 6.)), B = A * .5 + .25 * (o1(v - y * .5) + o1(v + y * .5)); float l = yo(B); M = l < lo || l > hi ? A : B; }
  return M / max(1. - max(M.r, max(M.g, M.b)), .004); }
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
// telK > 0 bo'lsa qo'lda telefon: tel to'rtburchagi ichi telefon kamerasidagidek (telS — sifati), atrofi xira
vec3 T(vec2 q){ return min(texture(t, q).rgb, vec3(5.)); }
vec3 K(vec2 q, vec2 h){ h *= .27; return (T(q + h) + T(q - h) + T(q + vec2(h.x, -h.y)) + T(q + vec2(-h.x, h.y))) * .25; }
void main(){ vec3 c; vec2 q = v - .5; float ich = 0.; if (telK > 0.) { vec2 a = smoothstep(tel.xy - p, tel.xy + p, v) - smoothstep(tel.zw - p, tel.zw + p, v); ich = a.x * a.y; }
  if (telK > 0. && ich < .5) { c = vec3(0.); for (int i = 0; i < 14; i++) { float f = float(i) * 2.4; c += T(v + vec2(cos(f), sin(f)) * sqrt((float(i) + .5) / 14.) * 30. * p * telK) / 14.; } c = (c + texture(b, v).rgb * kuch) * mix(1., .3, telK); }
  else { if (telK > 0. && telS < .97) { vec2 s = tel.zw - tel.xy, N = floor(s / p * mix(.27, .95, telS)), u = (v - tel.xy) / s * N - .5, f = fract(u), g0 = tel.xy + (floor(u) + .5) / N * s, h = s / N; c = mix(mix(K(g0, h), K(g0 + vec2(h.x, 0.), h), f.x), mix(K(g0 + vec2(0., h.y), h), K(g0 + h, h), f.x), f.y); } else c = silliq();
    c += texture(b, v).rgb * kuch; if (telK > 0.) { q = (v - (tel.xy + tel.zw) * .5) / (tel.zw - tel.xy); c = mix(vec3(yo(c)), c, 1. + telK * mix(-.32, .14, telS)) * mix(vec3(1.), mix(vec3(1.06, 1., .84), vec3(1.), telS), telK); } }
  c += tus * .06; c *= 1. - dot(q, q) * .62; c = aces(c * ekv);
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(.0031308, c));
  float g = fract(sin(dot(gl_FragCoord.xy + vaqt * 61., vec2(12.9898, 78.233))) * 43758.5453); c += (g - .5) * (.014 + ich * telK * (1. - telS) * .1);
  o = vec4(c * qora, 1.); }`;

export function chizuvchi(canvas, past) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  r.shadowMap.autoUpdate = false;
  r.info.autoReset = false;
  const sahna = new THREE.Scene(), kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const uch = new THREE.Mesh(geo); uch.frustumCulled = false; sahna.add(uch);
  const U = (v) => ({ value: v });
  const mP = ekranMat(PASTGA, { t: U(null), p: U(new THREE.Vector2()), chek: U(0) });
  const mY = ekranMat(YUQORIGA, { t: U(null), u: U(null), p: U(new THREE.Vector2()), k: U(.75) });
  const mO = ekranMat(YAKUN, { t: U(null), b: U(null), kuch: U(.62), ekv: U(1), vaqt: U(0), qora: U(1), tus: U(new THREE.Color(0, 0, 0)), p: U(new THREE.Vector2()), tel: U(new THREE.Vector4()), telK: U(0), telS: U(1) });
  const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  let asosiy, past_ = [], yuq = [], W = 1, H = 1, kic = null;
  const otish = (m, nishon) => { uch.material = m; r.setRenderTarget(nishon); r.render(sahna, kam); };
  const o = {
    r, yakun: mO.uniforms, olchov: 1, w: 1, h: 1, past,
    // w, h — CSS o'lchovi; olchov — necha barobar aniqlik
    olcham(w, h, k) {
      o.w = w; o.h = h; o.olchov = k;
      // Sahna k barobar chiziladi, oxirgi qatlam esa hech qachon ekran o'lchovidan past emas (katta donalar ko'rinmaydi)
      const kf = max(k, 1); r.setPixelRatio(1); r.setSize(max(2, round(w * kf)), max(2, round(h * kf)), false);
      W = max(2, round(w * k)); H = max(2, round(h * k)); mO.uniforms.p.value.set(1 / W, 1 / H);
      asosiy?.dispose(); [...past_, ...yuq].forEach((x) => x.dispose()); past_ = []; yuq = [];
      asosiy = rt(W, H, { depthBuffer: true, samples: o.past ? 2 : 4 });
      let a = W, b = H;
      for (let i = 0; i < 6 && min(a, b) > 12; i++) { a = max(2, a >> 1); b = max(2, b >> 1); past_.push(rt(a, b)); if (i) yuq.push(rt(past_[i - 1].width, past_[i - 1].height)); }
    },
    chiz(scene, cam, t) {
      r.info.reset();
      r.setRenderTarget(asosiy); r.render(scene, cam);
      let src = asosiy.texture, sw = W, sh = H;
      past_.forEach((d, i) => { mP.uniforms.t.value = src; mP.uniforms.p.value.set(1 / sw, 1 / sh); mP.uniforms.chek.value = i ? 0 : 1.05; otish(mP, d); src = d.texture; sw = d.width; sh = d.height; });
      for (let i = past_.length - 1; i > 0; i--) {
        mY.uniforms.t.value = src; mY.uniforms.u.value = past_[i - 1].texture; mY.uniforms.p.value.set(.5 / past_[i].width, .5 / past_[i].height); otish(mY, yuq[i - 1]); src = yuq[i - 1].texture;
      }
      mO.uniforms.t.value = asosiy.texture; mO.uniforms.b.value = src; mO.uniforms.vaqt.value = t % 10; otish(mO, null);
    },
    // Qo'ldagi telefon: k — qancha ko'tarilgan (0..1), j — ekrani [chap, past, o'ng, tepa] 0..1 da, s — kamerasi sifati
    telefon(k, j, s = 1) { const u = mO.uniforms; u.telK.value = k; u.telS.value = s; if (j) u.tel.value.set(...j); },
    // Kichik kadr: kanvasning chap pastki burchagiga chiziladi (YouTube'dagi ko'cha videosi shundan nusxa oladi)
    kichik(scene, cam, w, h, t) {
      if (!kic || kic[0].width !== w || kic[0].height !== h) { kic?.forEach((x) => x.dispose()); kic = [rt(w, h, { depthBuffer: true, samples: o.past ? 0 : 4 }), rt(w >> 2, h >> 2), rt(w >> 4, h >> 4)]; }
      const u = mO.uniforms, eski = [u.p.value.x, u.p.value.y, u.telK.value, u.qora.value]; r.setRenderTarget(kic[0]); r.render(scene, cam); mP.uniforms.t.value = kic[0].texture; mP.uniforms.p.value.set(1.6 / w, 1.6 / h); mP.uniforms.chek.value = 1.05; otish(mP, kic[1]); mP.uniforms.t.value = kic[1].texture; mP.uniforms.p.value.set(4 / w, 4 / h); mP.uniforms.chek.value = 0; otish(mP, kic[2]);
      u.t.value = kic[0].texture; u.b.value = kic[2].texture; u.vaqt.value = t % 10; u.p.value.set(1 / w, 1 / h); u.telK.value = 0; u.qora.value = 1; r.setViewport(0, 0, w, h); otish(mO, null); r.setViewport(0, 0, r.domElement.width, r.domElement.height); [u.p.value.x, u.p.value.y, u.telK.value, u.qora.value] = eski;
    },
  };
  return o;
}

// ---------------------------------------------------------------- Shakllar
const geoKesh = new Map();
const kesh = (k, f) => { let g = geoKesh.get(k); if (!g) geoKesh.set(k, g = f()); return g; };

// Burchagi yumaloq quti. UV metrda: naqsh har doim bir xil kattalikda chiqadi
export function quti(w, h, d, r = .006, s = 1) {
  r = min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  return kesh(`q${w}|${h}|${d}|${r}|${s}`, () => {
    const n = s * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, N = g.attributes.normal, u = g.attributes.uv, y = .5 / n, face = (n + 1) ** 2;
    const bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), f = floor(i / face);
      v.set(X - Math.sign(X) * y, Y - Math.sign(Y) * y, Z - Math.sign(Z) * y);
      if (abs(v.x) < 1e-6) v.x = 0; if (abs(v.y) < 1e-6) v.y = 0; if (abs(v.z) < 1e-6) v.z = 0;
      v.normalize(); N.setXYZ(i, v.x, v.y, v.z);
      const x = bx * Math.sign(X) + v.x * r, yy = by * Math.sign(Y) + v.y * r, z = bz * Math.sign(Z) + v.z * r;
      p.setXYZ(i, x, yy, z);
      u.setXY(i, f === 0 ? -z : f === 1 ? z : f === 5 ? -x : x, f === 2 ? -z : f === 3 ? z : yy);
    }
    g.clearGroups(); return g;
  });
}
export const silindr = (a, b, h, n = 24, ochiq = false) => kesh(`s${a}|${b}|${h}|${n}|${ochiq}`, () => new THREE.CylinderGeometry(a, b, h, n, 1, ochiq));
export const shar = (r, n = 24, k = 16) => kesh(`o${r}|${n}|${k}`, () => new THREE.SphereGeometry(r, n, k));
export const halqa = (r, t, n = 40, k = 10, yoy = PI * 2) => kesh(`h${r}|${t}|${n}|${k}|${yoy}`, () => new THREE.TorusGeometry(r, t, k, n, yoy));
export const tekis = (w, h, n = 1) => kesh(`t${w}|${h}|${n}`, () => new THREE.PlaneGeometry(w, h, n, 1));
export const disk = (r, n = 32) => kesh(`d${r}|${n}`, () => new THREE.CircleGeometry(r, n));
export const truba = (nuqta, r, n = 20, k = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nuqta.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', .4), n, r, k);
export const aylanma = (nuqta, n = 28) => new THREE.LatheGeometry(nuqta.map((p) => new THREE.Vector2(...p)), n);
export function qirqim(nuqta, qalin, r = .004) {
  const s = new THREE.Shape(nuqta.map((p) => new THREE.Vector2(...p)));
  const g = new THREE.ExtrudeGeometry(s, { depth: qalin - r * 2, bevelEnabled: r > 0, bevelThickness: r, bevelSize: r, bevelSegments: 2, curveSegments: 12 });
  g.translate(0, 0, -(qalin - r * 2) / 2); return g;
}
// Egri ekran yoki panel: markazi (0,0), qavariq tomoni orqada
export function egri(w, h, R, n = 24) {
  return kesh(`e${w}|${h}|${R}|${n}`, () => {
    const g = new THREE.PlaneGeometry(w, h, n, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i) / R; p.setX(i, sin(a) * R); p.setZ(i, R - cos(a) * R); }
    g.computeVertexNormals(); return g;
  });
}

export function qosh(g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (rx || ry || rz) m.rotation.set(rx, ry, rz);
  m.castShadow = !mat.transparent && !mat.userData.nur; m.receiveShadow = !mat.userData.nur; g.add(m); return m;
}
export const guruh = (ota, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; ota?.add(g); return g; };

// Guruhdagi hamma shaklni material bo'yicha bitta qilib qo'yadi (chizish tez bo'lsin). userData.erkin — alohida qoladi
export function birlashtir(g) {
  g.updateMatrixWorld(true);
  const teskari = new THREE.Matrix4().copy(g.matrixWorld).invert(), bor = new Map(), olib = [];
  const yur = (o) => {
    if (o !== g && o.userData.erkin) return;
    if (o.isMesh && !o.isInstancedMesh && o !== g) { const k = o.material.uuid + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + o.renderOrder; if (!bor.has(k)) bor.set(k, []); bor.get(k).push(o); olib.push(o); }
    o.children.slice().forEach(yur);
  };
  yur(g);
  const m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3(), yangi = [];
  for (const list of bor.values()) {
    if (list.length < 2) continue;
    let nv = 0, ni = 0;
    for (const o of list) { nv += o.geometry.attributes.position.count; ni += (o.geometry.index || o.geometry.attributes.position).count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), T = new Float32Array(nv * 2), I = new Uint32Array(ni);
    let a = 0, b = 0;
    for (const o of list) {
      const q = o.geometry, p = q.attributes.position, nn = q.attributes.normal, u = q.attributes.uv;
      m4.multiplyMatrices(teskari, o.matrixWorld); n3.getNormalMatrix(m4);
      const ters = m4.determinant() < 0;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m4).toArray(P, (a + i) * 3);
        v.fromBufferAttribute(nn, i).applyMatrix3(n3).normalize().toArray(N, (a + i) * 3);
        if (u) { T[(a + i) * 2] = u.getX(i); T[(a + i) * 2 + 1] = u.getY(i); }
      }
      const c = q.index ? q.index.count : p.count;
      for (let i = 0; i < c; i += 3) for (let j = 0; j < 3; j++) I[b++] = a + (q.index ? q.index.getX(i + (ters ? 2 - j : j)) : i + (ters ? 2 - j : j));
      a += p.count;
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.BufferAttribute(T, 2)); G.setIndex(new THREE.BufferAttribute(I, 1));
    const m = new THREE.Mesh(G, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; m.renderOrder = list[0].renderOrder; m.userData.oziniki = true;
    yangi.push(m); list.forEach((o) => { o.removeFromParent(); o.userData.ketdi = true; });
  }
  yangi.forEach((m) => g.add(m));
  return g;
}
export const tozala = (g) => { g.traverse((o) => { if (o.userData.oziniki) o.geometry.dispose(); }); g.removeFromParent(); };

// ---------------------------------------------------------------- Rasmlar
export function kanvas(w, h, chiz) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); chiz?.(x, w, h); return c; }
export function rasm(c, o = {}) {
  const t = new THREE.CanvasTexture(c); if (!o.chiziqli) t.colorSpace = THREE.SRGBColorSpace;
  if (o.takror) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.takror[0], o.takror[1] ?? o.takror[0]); }
  t.anisotropy = o.aniq ?? 8; return t;
}
// Yorug'-qorong'i rasmdan bo'rtma (normal map)
export function bortma(c, kuch = 2, o = {}) {
  const { width: w, height: h } = c, a = c.getContext('2d').getImageData(0, 0, w, h).data, q = kanvas(w, h), x = q.getContext('2d'), im = x.createImageData(w, h), L = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = (a[i * 4] * .3 + a[i * 4 + 1] * .59 + a[i * 4 + 2] * .11) / 255;
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
    const dx = (L[y * w + (i + 1) % w] - L[y * w + (i + w - 1) % w]) * kuch, dy = (L[((y + 1) % h) * w + i] - L[((y + h - 1) % h) * w + i]) * kuch, k = 1 / hypot(dx, dy, 1), j = (y * w + i) * 4;
    im.data[j] = (-dx * k * .5 + .5) * 255; im.data[j + 1] = (dy * k * .5 + .5) * 255; im.data[j + 2] = (k * .5 + .5) * 255; im.data[j + 3] = 255;
  }
  x.putImageData(im, 0, 0); return rasm(q, { ...o, chiziqli: true });
}
const donador = (x, w, h, n, kuch, R = random) => { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},${R() * kuch})`; const s = 1 + R() * 2; x.fillRect(R() * w, R() * h, s, s); } };

const RASM = {
  // Yog'och pol taxtalari: 2 x 2 metr
  pol: () => kanvas(1024, 1024, (x, w, h) => {
    const R = urug(7), n = 11, q = h / n;
    for (let j = 0; j < n; j++) {
      let a = -R() * 500;
      while (a < w) {
        const len = 380 + R() * 420, l = 30 + R() * 11, hue = 25 + R() * 6;
        x.save(); x.beginPath(); x.rect(a, j * q, len, q); x.clip(); x.fillStyle = `hsl(${hue} 30% ${l}%)`; x.fillRect(a, j * q, len, q);
        for (let i = 0; i < 34; i++) { const y = j * q + R() * q; x.strokeStyle = `hsla(${hue - 4} 45% ${l - 9 + R() * 14}% / ${.1 + R() * .22})`; x.lineWidth = .6 + R() * 2; x.beginPath(); x.moveTo(a, y); x.bezierCurveTo(a + len * .3, y + (R() - .5) * 14, a + len * .7, y + (R() - .5) * 14, a + len, y + (R() - .5) * 6); x.stroke(); }
        if (R() < .4) { const X = a + R() * len, Y = j * q + q / 2; for (let k = 9; k > 1; k--) { x.strokeStyle = `hsla(${hue - 5} 45% ${l - 12}% / .22)`; x.beginPath(); x.ellipse(X, Y, k * 5, k * 2.2, 0, 0, 7); x.stroke(); } }
        x.restore(); x.fillStyle = 'rgba(8,3,0,.85)'; x.fillRect(a, j * q, len, 2.5); x.fillRect(a, j * q, 2.5, q); a += len;
      }
    }
  }),
  yogoch: () => kanvas(512, 512, (x, w, h) => {
    const R = urug(3); x.fillStyle = '#b99a7c'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const y = R() * h, l = 40 + R() * 34; x.strokeStyle = `hsla(${26 + R() * 8} 26% ${l}% / ${.12 + R() * .25})`; x.lineWidth = .5 + R() * 2.6; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * .3, y + (R() - .5) * 26, w * .7, y + (R() - .5) * 26, w, y); x.stroke(); }
  }),
  // G'isht devor: 1.2 x 1.2 metr
  gisht: () => kanvas(768, 768, (x, w, h) => {
    const R = urug(11), n = 16, q = h / n, b = w / 6; x.fillStyle = '#0c0b0f'; x.fillRect(0, 0, w, h);
    for (let j = 0; j < n; j++) for (let i = -1; i < 7; i++) {
      const a = i * b + (j % 2) * b / 2, l = 30 + R() * 15, g = 3; x.fillStyle = `hsl(${250 + R() * 30} ${5 + R() * 6}% ${l}%)`; x.beginPath(); x.roundRect(a + g, j * q + g, b - g * 2, q - g * 2, 4); x.fill();
      x.fillStyle = `rgba(255,255,255,${.03 + R() * .04})`; x.fillRect(a + g + 2, j * q + g + 1, b - g * 2 - 4, 3); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(a + g + 2, (j + 1) * q - g - 5, b - g * 2 - 4, 4);
    }
    donador(x, w, h, 16000, .13, R);
  }),
  suvoq: () => kanvas(512, 512, (x, w, h) => { const R = urug(5); x.fillStyle = '#8d8d8d'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${R() < .5 ? '40,40,40' : '225,225,225'},${R() * .07})`; x.beginPath(); x.ellipse(R() * w, R() * h, 4 + R() * 26, 3 + R() * 12, R() * 3, 0, 7); x.fill(); } donador(x, w, h, 9000, .12, R); }),
  mato: () => kanvas(256, 256, (x, w, h) => { const R = urug(9); x.fillStyle = '#777'; x.fillRect(0, 0, w, h); for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { x.fillStyle = (i + j) % 2 ? `rgba(255,255,255,${.15 + R() * .16})` : `rgba(0,0,0,${.18 + R() * .16})`; x.fillRect(i * 4, j * 4, 3.4, 3.4); } }),
  maysa: () => kanvas(512, 512, (x, w, h) => { const R = urug(17); x.fillStyle = '#16240f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 15000; i++) { const a = R() * w, b = R() * h; x.strokeStyle = `hsla(${88 + R() * 34} ${34 + R() * 24}% ${11 + R() * 20}% / .55)`; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (R() - .5) * 7, b - 3 - R() * 9); x.stroke(); } }),
  // Adras naqshli gilam (o'zbekcha ikat)
  gilam: () => kanvas(1024, 720, (x, w, h) => {
    const R = urug(21), C = ['#f0e4cf', '#c8323c', '#1d2b57', '#e0a63a', '#1f8073']; x.fillStyle = '#5d1322'; x.fillRect(0, 0, w, h);
    const romb = (X, Y, a, b, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, y = Y - b + t * 2 * b, u = a * (1 - abs(t * 2 - 1)) + (R() - .5) * 13; x.lineTo(X + u, y); } for (let i = 60; i >= 0; i--) { const t = i / 60, y = Y - b + t * 2 * b, u = a * (1 - abs(t * 2 - 1)) + (R() - .5) * 13; x.lineTo(X - u, y); } x.fill(); };
    for (let i = 0; i < 5; i++) for (let j = -1; j < 3; j++) { const X = 104 + i * 204, Y = 160 + j * 300 + (i % 2) * 150; romb(X, Y, 104, 150, C[0]); romb(X, Y, 86, 124, C[1 + (i + j + 5) % 2]); romb(X, Y, 58, 86, C[3]); romb(X, Y, 40, 60, C[4]); romb(X, Y, 18, 30, C[0]); }
    x.strokeStyle = '#1a1026'; x.lineWidth = 54; x.strokeRect(27, 27, w - 54, h - 54); x.strokeStyle = C[3]; x.lineWidth = 5; x.strokeRect(58, 58, w - 116, h - 116); x.strokeRect(12, 12, w - 24, h - 24);
    for (let i = 0; i < 26; i++) for (const y of [27, h - 27]) { x.fillStyle = C[i % 2 ? 1 : 0]; x.beginPath(); x.moveTo(28 + i * 38.7, y - 13); x.lineTo(41 + i * 38.7, y); x.lineTo(28 + i * 38.7, y + 13); x.lineTo(15 + i * 38.7, y); x.fill(); }
    donador(x, w, h, 40000, .16, R);
  }),
  // Plata: yo'lakchalar
  plata: () => kanvas(512, 512, (x, w, h) => {
    const R = urug(31); x.fillStyle = '#0b0d12'; x.fillRect(0, 0, w, h); x.lineWidth = 1.4;
    for (let i = 0; i < 210; i++) { x.strokeStyle = `rgba(${120 + R() * 60},${130 + R() * 60},${150 + R() * 60},${.08 + R() * .14})`; let a = R() * w, b = R() * h; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 4; k++) { const d = floor(R() * 8) * PI / 4, l = 12 + R() * 60; a += cos(d) * l; b += sin(d) * l; x.lineTo(a, b); } x.stroke(); x.fillStyle = 'rgba(200,190,140,.35)'; x.fillRect(a - 1.5, b - 1.5, 3, 3); }
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${R() < .5 ? '150,150,160' : '40,42,50'},.6)`; x.fillRect(R() * w, R() * h, 5 + R() * 12, 3 + R() * 7); }
  }),
  // Tungi bino oynalari
  oynalar: () => kanvas(256, 512, (x, w, h) => {
    const R = urug(41); x.fillStyle = '#05070d'; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 32; j++) for (let i = 0; i < 12; i++) if (R() < .42) { const s = R(); x.fillStyle = s < .62 ? `rgba(255,${190 + R() * 40},${110 + R() * 60},${.35 + R() * .65})` : s < .85 ? `rgba(160,200,255,${.3 + R() * .6})` : `rgba(${s > .93 ? '255,90,170' : '90,255,220'},${.4 + R() * .5})`; x.fillRect(4 + i * 21, 4 + j * 16, 14, 9); }
  }),
  // Yumshoq soya dog'i (buyum tagiga)
  soya: () => kanvas(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.55, 'rgba(0,0,0,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }),
  nur: () => kanvas(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(.6, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }),
};
const rasmKesh = {};
export const chizma = (n) => rasmKesh[n] ||= RASM[n]();

// ---------------------------------------------------------------- Materiallar
const matKesh = new Map();
export function M(nom, yasa) { let m = matKesh.get(nom); if (!m) { matKesh.set(nom, m = yasa()); m.name = nom; } return m; }
export const rangli = (c, r = .6, m = 0, o = {}) => M(`c${c}|${r}|${m}|${JSON.stringify(o)}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o }));
// Yonib turadigan: k > 1 bo'lsa atrofiga porlaydi. Har bir nom — alohida, keyin rangini o'zgartirsa bo'ladi
export const nurli = (nom, c, k = 2) => M(`n${nom}`, () => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false }); m.userData.nur = true; return m; });
export const shisha = (o = .12, c = '#9fc4ff') => M(`g${o}${c}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: .04, metalness: .1, transparent: true, opacity: o, depthWrite: false, envMapIntensity: 1.6 }));
export const MAT = {
  pol: () => M('pol', () => new THREE.MeshStandardMaterial({ map: rasm(chizma('pol'), { takror: [.5] }), normalMap: bortma(chizma('pol'), 1.5, { takror: [.5] }), roughness: .5, envMapIntensity: .8 })),
  gisht: () => M('gisht', () => new THREE.MeshStandardMaterial({ map: rasm(chizma('gisht'), { takror: [1 / 1.2] }), normalMap: bortma(chizma('gisht'), 5, { takror: [1 / 1.2] }), roughness: .82 })),
  devor: (c = '#c9c4d2') => M('devor' + c, () => new THREE.MeshStandardMaterial({ color: c, normalMap: bortma(chizma('suvoq'), .9, { takror: [.8] }), roughness: .92 })),
  yogoch: (c = '#ffffff', r = .45) => M('yogoch' + c + r, () => new THREE.MeshStandardMaterial({ color: c, map: rasm(chizma('yogoch'), { takror: [1.1] }), roughness: r })),
  mato: (c, t = 9, r = .95) => M('mato' + c + t, () => new THREE.MeshStandardMaterial({ color: c, normalMap: bortma(chizma('mato'), 2.2, { takror: [t] }), roughness: r })),
  gilam: () => M('gilam', () => new THREE.MeshStandardMaterial({ color: '#8f8a90', map: rasm(chizma('gilam')), normalMap: bortma(chizma('mato'), 2.4, { takror: [14, 10] }), roughness: 1 })),
  maysa: () => M('maysa', () => new THREE.MeshStandardMaterial({ map: rasm(chizma('maysa'), { takror: [.55] }), roughness: 1 })),
  plata: () => M('plata', () => new THREE.MeshStandardMaterial({ map: rasm(chizma('plata'), { takror: [4.5] }), roughness: .5, metalness: .25 })),
  qora: () => rangli('#121216', .55, .1), qoraYal: () => rangli('#0c0c10', .22, .3), kulrang: () => rangli('#3a3b44', .5, .3), oq: () => rangli('#e9e8ee', .5), metall: () => rangli('#b9bcc6', .28, 1), xrom: () => rangli('#e6e8ee', .08, 1), tilla: () => rangli('#d9b25c', .3, 1), mis: () => rangli('#c67b4e', .28, 1),
  soya: () => M('soya', () => new THREE.MeshBasicMaterial({ map: rasm(chizma('soya')), transparent: true, depthWrite: false, opacity: .75, polygonOffset: true, polygonOffsetFactor: -2 })),
};
// Buyum tagidagi yumshoq soya
export const tagSoya = (g, w, d, x = 0, y = .004, z = 0) => { const m = qosh(g, tekis(w, d), MAT.soya(), x, y, z, -PI / 2); m.renderOrder = 1; m.receiveShadow = false; return m; };
// Matnli yuza (yorliq, ekran): fon va chizish funksiyasi bilan
export const yozuvli = (nom, w, h, chiz, o = {}) => M('y' + nom, () => new THREE.MeshStandardMaterial({ map: rasm(kanvas(w, h, chiz)), roughness: .5, ...o }));

// Yaltiroq narsalarda aks etadigan xona (rangli chiroqlar bilan)
export function aks(r) {
  const s = new THREE.Scene(), p = new THREE.PMREMGenerator(r), b = (w, h, d, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); s.add(m); };
  const x = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 16), new THREE.MeshBasicMaterial({ color: '#0b0a12', side: THREE.BackSide })); s.add(x);
  b(5, .1, 3, 0, 3.8, 0, '#ffd9ad', 5); b(.1, 4, 6, -7.8, .5, 0, '#5a78c8', 1.6); b(9, .25, .1, 0, 1.6, -7.8, '#a26bff', 9); b(.1, .25, 7, 7.8, .4, 0, '#ff5fa8', 6); b(3, 2, .1, 1, 0, 7.8, '#ffb778', 1.6); b(16, .1, 16, 0, -3.9, 0, '#2a1a10', .8);
  const t = p.fromScene(s, .03).texture; p.dispose(); return t;
}
