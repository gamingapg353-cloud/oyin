// Haqiqiy mashinalar: Mahallada ham Neon shahardagi mashinalar yuradi (shakli va o'lchami haqiqiysiniki).
// Mashinani alohida oqim yasaydi (static/shuto/ustaxona.js — shahar bilan bitta), shunda o'yin qotib qolmaydi.
// game.js: avtoInit(ctx) — bir marta, avtoMi(info) — shunaqa mashinami, avto(...) — modelning o'zi.
import * as THREE from 'three';
import { fayldan } from 'avto-fayl';     // Blender'da yasalgan mashinalar

const TURLAR = new Set(['sedan', 'suv', 'super', 'hyper', 'cyber', 'van', 'truck', 'bus', 'fly']);
const M = 16;                 // 1 metr — o'yinda necha birlik
const BUS = 13;               // avtobus uzun (10,5 m) — ko'chaga sig'ishi uchun sal kichikroq
const PI = Math.PI;
const OXIRGI = 14;            // shuncha tayyor shakl xotirada turadi (hech kim haydamasa ham)
let C = null;
let muhit = null;             // mashina bo'yog'ida aks etadigan osmon
const kun = { kuch: { value: 1 }, fara: { value: 1 } };

export function avtoInit(ctx) { C = ctx; }
export const avtoMi = (info) => Boolean(C && !buzuq && C.manzil && info && TURLAR.has(info.style));

/** Kun va tunga qarab: aks yorug'ligi va faralar (kunduzi xira, kechasi yorqin). */
export function avtoKun(day, cloud) {
  kun.kuch.value = (0.2 + 0.8 * day) * (1 - cloud * 0.45);
  kun.fara.value = 0.35 + (1 - day) * 0.9;
}

// ---------------- Ustaxona (alohida oqim) ----------------
let oqim = null;
let buzuq = false;            // oqim ishlamadi — hammaga eski model
let ishda = null;             // hozir yasalayotgani
const navbatda = [];          // { ish, muhim, ok, yoq } — muhimi (o'zimizniki) birinchi yasaladi
function keyingi() {
  if (ishda || !navbatda.length) return;
  let i = 0;
  navbatda.forEach((x, k) => { if (x.muhim > navbatda[i].muhim) i = k; });
  [ishda] = navbatda.splice(i, 1);
  oqim.postMessage({ ...ishda.ish, n: 1 });
}
function yasat(ish, muhim) {
  return new Promise((ok, yoq) => {
    if (!oqim) {
      oqim = new Worker(C.manzil);
      oqim.onmessage = ({ data }) => { const x = ishda; ishda = null; keyingi(); x.ok(data); };
      oqim.onerror = (e) => {
        buzuq = true;
        [ishda, ...navbatda.splice(0)].forEach((x) => x && x.yoq(e));
        ishda = null;
      };
    }
    navbatda.push({ ish, muhim, ok, yoq });
    keyingi();
  });
}
function shakl({ p, n, c, a, i }) {
  const g = new THREE.BufferGeometry();
  const B = THREE.BufferAttribute;
  g.setAttribute('position', new B(p, 3));
  g.setAttribute('normal', new B(n, 4, true));
  g.setAttribute('aC', new B(c, 4, true));
  g.setAttribute('aP', new B(a, 4, true));
  g.setIndex(new B(i, 1));
  g.computeBoundingSphere();
  g.userData.shared = true;   // disposeTree tegmaydi: bitta shaklni bir necha mashina ishlatadi
  return g;
}
// Tayyor shakllar: bir xil mashina ikki marta yasalmaydi
const ombor = new Map();
function ol(ish, muhim) {
  const kalit = JSON.stringify(ish);
  let x = ombor.get(kalit);
  if (!x) {
    x = { band: 0, d: null };
    // Blender'dagisi ochilmasa (eski brauzer, uzilgan internet) — turiga yaqin mashinani ustaxona yasaydi
    const bor = C.fayllar && C.fayllar[ish.id];
    x.tayyor = (bor ? fayldan(bor, ish.tune, ish.q).catch((e) => { console.warn(`${ish.id} fayli ochilmadi:`, e); return yasat(ish, muhim); }) : yasat(ish, muhim)).then((d) => {
      x.d = { o: d.o, plate: d.plate, osma: d.osma, tomChiroq: d.tomChiroq, body: shakl(d.body), shisha: d.shisha ? shakl(d.shisha) : null, wheels: d.wheels.map((w) => ({ ...w, geo: shakl(w.geo), still: shakl(w.still) })) };
      return x.d;
    });
    x.tayyor.catch(() => ombor.delete(kalit));
  }
  ombor.delete(kalit);
  ombor.set(kalit, x);        // oxirgi ishlatilgani — oxirida
  x.band += 1;
  if (ombor.size > OXIRGI) {
    for (const [k, y] of ombor) {
      if (ombor.size <= OXIRGI) break;
      if (y.band || !y.d) continue;
      ombor.delete(k);
      [y.d.body, ...(y.d.shisha ? [y.d.shisha] : []), ...y.d.wheels.flatMap((w) => [w.geo, w.still])].forEach((g) => g.dispose());
    }
  }
  return x;
}

// ---------------- Ko'rinishi ----------------
// Bo'yoqda aks etadigan osmon: tepasi ko'k, ufqi oq, yeri to'q; tepada quyosh va yumshoq bulutlar
function osmon() {
  if (muhit) return muhit;
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 v; void main() { v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 v;
      void main() {
        vec3 d = normalize(v); float h = d.y;
        vec3 sky = mix(vec3(.80, .90, 1.02), vec3(.13, .30, .66), pow(clamp(h, 0., 1.), .55));
        float a = atan(d.z, d.x);
        float bulut = smoothstep(.35, .95, sin(a * 3. + 1.3) * .5 + sin(a * 7. + h * 9.) * .3 + .45) * smoothstep(.05, .2, h) * smoothstep(.75, .3, h);
        sky = mix(sky, vec3(1.15), bulut * .55);
        // ufqda uylar va daraxtlar: yonlarida aks "sinib" ko'rinadi — haqiqiy ko'chadagidek
        float uy = .03 + .10 * step(.2, sin(floor(a * 6.) * 12.9)) + .07 * step(.5, sin(floor(a * 11.) * 7.7));
        vec3 yer = mix(vec3(.10, .11, .11), vec3(.20, .22, .20), smoothstep(-.6, 0., h));
        vec3 c = h < 0. ? yer : (h < uy ? vec3(.17, .19, .22) : sky);
        float q = dot(d, normalize(vec3(-.45, .72, .52)));
        // Quyosh — keng va yumshoq: kichkina yorqin doira kapot egilgan joyda oq yoy ("tabassum") bo'lib cho'zilardi.
        // Oyna va xromdagi yaltiroq nuqtani quyosh chirog'ining o'zi beradi
        c += vec3(1., .93, .78) * smoothstep(-.1, 1., q) * .28;
        gl_FragColor = vec4(c, 1.);
      }`,
  })));
  const p = new THREE.PMREMGenerator(C.renderer);
  muhit = p.fromScene(s, 0.03).texture;
  p.dispose();
  return muhit;
}

function boyoq(rang) {
  const u = { uPaint: { value: new THREE.Color(rang) }, uKir: { value: 0 }, uTormoz: { value: 0.5 } };
  const opt = { envMap: osmon(), envMapIntensity: 1, side: THREE.DoubleSide };
  // Telefonda — yengilroq material (lak qatlamisiz)
  const m = C.TOUCH ? new THREE.MeshStandardMaterial(opt) : new THREE.MeshPhysicalMaterial({ ...opt, clearcoat: 1, clearcoatRoughness: 0.05 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, { uKun: kun.kuch, uFara: kun.fara });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aP, aC; varying vec4 vP; varying vec3 vK; varying vec3 vJ; uniform vec3 uPaint;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vec3 kC = aC.rgb * aC.rgb; vK = mix(kC, uPaint * kC * .86, aP.x); vP = vec4(aP.x, aP.y * 8., aP.z, aP.w * 2. - 1.); vJ = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vP; varying vec3 vK; varying vec3 vJ; uniform float uKir, uTormoz, uKun, uFara; float kir = 0.;')
      // kir: pastdan yuqoriga kamayib boradi, dog'-dog'
      .replace('#include <color_fragment>', `diffuseColor.rgb *= vK;
        float ichi = gl_FrontFacing ? 0. : step(.5, vP.x);   // tomning ichi: bo'yoq emas, qoplama
        if (ichi > .5) diffuseColor.rgb = vec3(.012, .013, .016);
        if (uKir > .01) { float n = sin(vJ.z * 9. + sin(vJ.y * 13.) * 2.) * .5 + sin(vJ.z * 23. + vJ.x * 17.) * .3 + sin(vJ.y * 41. + vJ.x * 29.) * .2; kir = uKir * clamp(smoothstep(1.35, .15, vJ.y) * 1.05 + n * .28, 0., .93); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.155, .105, .058), kir); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(vP.z, .95, kir);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = clamp(vP.w, 0., 1.) * (1. - kir);')
      .replace('#include <emissivemap_fragment>', 'vec3 nuri = vK * vP.y * (1. - kir) * (vP.w < -.5 ? uTormoz + uFara * .5 : uFara); if (vK.r > vK.g * 2.5) nuri = min(nuri, vec3(1.5)) * vec3(1., .35, .35); totalEmissiveRadiance += nuri;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n material.clearcoat *= step(.5, vP.x) * (1. - kir) * (1. - ichi);\n#endif')
      // Quyosh chirog'i bo'yoqda deyarli yaltiramaydi (yaltirashni osmon aksi beradi): aks holda, kapot egilgan chiziq bo'ylab oq yoy chizib qo'yadi
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directSpecular *= mix(1., .05, step(.5, vP.x));
        #ifdef USE_CLEARCOAT
          clearcoatSpecularDirect *= mix(1., .03, step(.5, vP.x));
        #endif`)
      // aks — kunduzgi osmonniki: kechasi va bulutda xiralashadi
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#if defined( RE_IndirectSpecular )\n radiance *= uKun * mix(1., .55, vP.x);\n#ifdef USE_CLEARCOAT\n clearcoatRadiance *= uKun * .9;\n#endif\n#endif\n#if defined( RE_IndirectDiffuse )\n iblIrradiance *= uKun * .3;\n#endif');
  };
  m.customProgramCacheKey = () => 'mahalla-avto';
  m.userData.u = u;
  return m;
}

// Oyna va fara qopqog'i: ichi ko'rinadi, qiyalagan sari ko'proq aks beradi. Qoramtirligi — aC.w da
function oyna(u) {
  const m = new THREE.MeshStandardMaterial({ envMap: osmon(), envMapIntensity: 1, transparent: true, premultipliedAlpha: true, depthWrite: false });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uKir: u.uKir, uTormoz: u.uTormoz, uKun: kun.kuch, uFara: kun.fara });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aP, aC; varying vec4 vP, vK;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vK = vec4(aC.rgb * aC.rgb, aC.w); vP = vec4(aP.x, aP.y * 8., aP.z, aP.w * 2. - 1.);');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vP, vK; uniform float uKir, uTormoz, uKun, uFara;')
      .replace('#include <color_fragment>', 'float tiniq = mix(vK.a, .8, uKir * .55); diffuseColor.rgb = mix(vK.rgb, vec3(.155, .105, .058), uKir * .55) * tiniq;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(vP.z, .6, uKir * .55);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = 0.;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vK.rgb * vP.y * (vP.w < -.5 ? uTormoz + uFara * .5 : uFara);')
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#if defined( RE_IndirectSpecular )\n radiance *= uKun;\n#endif\n#if defined( RE_IndirectDiffuse )\n iblIrradiance *= uKun * .3;\n#endif')
      // rang ekranga darrov yoziladi: aks yorqin joyda oyna xiraroq (quyuqroq) bo'ladi, qolgan joyda ichi ko'rinadi
      .replace('#include <opaque_fragment>', `float qiya = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 4.);
        float quyuq = clamp(max(tiniq + (1. - tiniq) * qiya * .7, max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)) * .8), .02, 1.);
        gl_FragColor = vec4(outgoingLight / quyuq, quyuq);`);
  };
  m.customProgramCacheKey = () => 'mahalla-oyna';
  return m;
}

// Raqam taxtasi: O'zbekistonniki (01 — Toshkent)
function raqam(kalit, tanlangan) {
  let h = 7;
  for (const ch of kalit) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const L = 'ABCDEFGHJKLMNOPQRSTUVXYZ';
  const at = (k) => L[(h >>> k) % L.length];
  const c = document.createElement('canvas');
  c.width = 520;
  c.height = 112;
  const x = c.getContext('2d');
  const shrift = (kg, px) => { x.font = `${kg} ${px}px "Arial Narrow", Arial, sans-serif`; };
  x.fillStyle = '#f4f5f6';
  x.fillRect(0, 0, 520, 112);
  x.lineWidth = 6;
  x.strokeStyle = '#111318';
  x.strokeRect(5, 5, 510, 102);
  x.fillStyle = '#111318';
  x.fillRect(100, 8, 4, 96);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  shrift(700, 74);
  const t2 = /^(\d\d) (\S+ \S+ \S+)$/.exec(tanlangan || '');   // Garajda tanlangan raqam: «01 A 777 AA»
  x.fillText(t2 ? t2[1] : '01', 54, 60);
  shrift(700, 82);
  x.fillText(t2 ? t2[2] : `${at(3)} ${100 + (h % 900)} ${at(9)}${at(14)}`, 278, 61, 318);
  [['#1eb0e6', 0], ['#ffffff', 1], ['#1a9c4b', 2]].forEach(([r, k]) => { x.fillStyle = r; x.fillRect(454, 24 + k * 11, 48, 11); });
  x.fillStyle = '#1eb0e6';
  shrift(700, 30);
  x.fillText('UZ', 478, 80);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// ---------------- Kuzovdagi stiker ----------------
// Kuzov yon tomondan «paypaslab» chiqiladi (har katakda eng tashqi nuqta), eng tekis joy tanlanadi va rasm shu shakl
// bo'ylab yotqiziladi. Xarita shaklning o'zida saqlanadi: bir xil mashinalar qayta hisoblamaydi.
const KATAK = 0.04;
function yonXarita(d, s) {
  const nom = s > 0 ? 'yonO' : 'yonC';
  if (d[nom]) return d[nom];
  const [L, W, H] = d.o;
  const n = Math.ceil(L / KATAK);
  const m = Math.ceil(H / KATAK);
  const x = new Float32Array(n * m);
  const p = d.body.attributes.position.array;
  const ix = d.body.index.array;
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3;
    const xa = p[a] * s, xb = p[b] * s, xc = p[c] * s;
    if (Math.max(xa, xb, xc) < W * 0.3) continue;
    const za = (p[a + 2] + L / 2) / KATAK, zb = (p[b + 2] + L / 2) / KATAK, zc = (p[c + 2] + L / 2) / KATAK;
    const ya = p[a + 1] / KATAK, yb = p[b + 1] / KATAK, yc = p[c + 1] / KATAK;
    const D = (yb - yc) * (za - zc) + (zc - zb) * (ya - yc);
    if (Math.abs(D) < 1e-6) continue;
    const z1 = Math.min(n - 1, Math.floor(Math.max(za, zb, zc))), y1 = Math.min(m - 1, Math.floor(Math.max(ya, yb, yc)));
    for (let y = Math.max(0, Math.ceil(Math.min(ya, yb, yc))); y <= y1; y += 1) {
      for (let z = Math.max(0, Math.ceil(Math.min(za, zb, zc))); z <= z1; z += 1) {
        const u = ((yb - yc) * (z - zc) + (zc - zb) * (y - yc)) / D, v = ((yc - ya) * (z - zc) + (za - zc) * (y - yc)) / D;
        if (u < -1e-3 || v < -1e-3 || u + v > 1.001) continue;
        const q = u * xa + v * xb + (1 - u - v) * xc;
        if (q > x[y * n + z]) x[y * n + z] = q;
      }
    }
  }
  d[nom] = { n, m, x };
  return d[nom];
}
function stikerJoyi(d) {
  if (d.stikerJoyi) return d.stikerJoyi;
  const [L, W] = d.o;
  const { n, m, x } = yonXarita(d, 1);
  const J = new Float32Array((n + 1) * (m + 1));       // «yaxshi» kataklar yig'indisi
  for (let y = 0; y < m; y += 1) {
    let qator = 0;
    for (let z = 0; z < n; z += 1) {
      const q = x[y * n + z];
      if (q > W * 0.36 && z && y && Math.abs(q - x[y * n + z - 1]) < 0.022 && Math.abs(q - x[(y - 1) * n + z]) < 0.03) qator += 1;
      J[(y + 1) * (n + 1) + z + 1] = J[y * (n + 1) + z + 1] + qator;
    }
  }
  let eng = { ball: -1 };
  for (const k of [1, 0.84, 0.7, 0.58, 0.48, 0.4]) {
    const en = Math.round((Math.min(2.7, L * 0.36) * k) / KATAK), boy = Math.round(en / 2);
    for (let y = 2; y + boy < m; y += 1) {
      for (let z = Math.round(n * 0.14); z + en < n * 0.86; z += 2) {
        const soni = J[(y + boy) * (n + 1) + z + en] - J[y * (n + 1) + z + en] - J[(y + boy) * (n + 1) + z] + J[y * (n + 1) + z];
        const ball = soni / (en * boy) - Math.abs((z + en / 2) / n - 0.5) * 0.16;
        if (ball > eng.ball) eng = { ball, toza: soni / (en * boy), z, y, en, boy };
      }
    }
    if (eng.toza > 0.95) break;
  }
  d.stikerJoyi = eng;
  return eng;
}
function stikerShakl(d, s) {
  const [L] = d.o;
  const { n, x } = yonXarita(d, s);
  const J = stikerJoyi(d);
  const A = 30, B = 15, pos = [], uv = [], ix = [], bor = [];
  for (let j = 0; j <= B; j += 1) {
    for (let i = 0; i <= A; i += 1) {
      const z = J.z + (i / A) * J.en, y = J.y + (j / B) * J.boy, q = x[Math.round(y) * n + Math.round(z)];
      pos.push(s * (q + 0.008), y * KATAK, z * KATAK - L / 2);
      uv.push(s > 0 ? 1 - i / A : i / A, j / B);       // yozuv ikkala tomonda ham to'g'ri o'qiladi
      bor.push(q);
    }
  }
  for (let j = 0; j < B; j += 1) {
    for (let i = 0; i < A; i += 1) {
      const a = j * (A + 1) + i, t = [a, a + 1, a + A + 1, a + A + 2], v = t.map((k) => bor[k]);
      if (Math.min(...v) > 0.2 && Math.max(...v) - Math.min(...v) < 0.12) ix.push(t[0], t[1], t[2], t[1], t[3], t[2]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

// Chetlari yumshoq dog': mashina ostidagi soya va neon
let dog = null;
function yumshoq() {
  if (dog) return dog;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 14, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.55, 'rgba(255,255,255,.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  dog = new THREE.CanvasTexture(c);
  return dog;
}
function yotiq(en, boy, y, opt) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), new THREE.MeshBasicMaterial({ map: yumshoq(), transparent: true, depthWrite: false, ...opt }));
  m.rotation.x = -PI / 2;
  m.position.y = y;
  return m;
}

/**
 * Mashina. Darrov bo'sh guruh qaytadi, shakli tayyor bo'lishi bilan ichida paydo bo'ladi.
 * o: { aniq — shakl aniqligi, muhim — navbatdagi o'rni (kattasi oldin yasaladi), yuk — KAMAZ kuzovidagi qutilar, kim — raqam taxtasi uchun, eski() — oqim ishlamasa eski model }
 */
export function avto(info, tune = null, o = {}) {
  const car = new THREE.Group();
  const t = tune || {};
  const k = info.style === 'bus' ? BUS : M;
  const uchar = info.style === 'fly';
  const mat = boyoq(t.color || info.color);
  const oynasi = oyna(mat.userData.u);
  const ustki = new THREE.Group();           // shakl o'zgarganda qayta to'ladi
  car.add(ustki);
  const u = { wheels: [], pods: [], old: [], r: 0.35 * k, roof: 1.5 * k, wing: true, haqiqiy: null };
  car.userData = u;
  const tashla = [mat, oynasi];                      // mashina ketganda bo'shatiladi
  const tyuning = { kit: Boolean(t.kit), spoiler: Boolean(t.spoiler), tint: Boolean(t.tint), finish: Boolean(t.finish), rims: t.rims || null, wheels: null };
  const aniq = o.aniq || (C.TOUCH ? 0.4 : 0.7);
  let hozir = null;                          // ombordagi shaklimiz
  let navbat = false;
  let ketdi = false;

  if (uchar) {
    // Uchadigan Tesla: qanotlari va tagidagi nur
    const po = C.mat(t.color || info.color, { roughness: 0.25, metalness: 0.5 });
    const nur = C.glow('#22d3ee', 1.4);
    u.flies = true;
    u.fly = 0;
    u.wings = [-1, 1].map((s) => {
      const p = new THREE.Group();
      p.position.set(s * 14.6, 9.4, -4);
      p.add(C.box(18, 0.8, 18, po, s * 9, 0, 0), C.box(1.1, 1.2, 18, nur, s * 18, 0, 0));
      p.scale.x = 0.01;
      car.add(p);
      return p;
    });
    u.under = yotiq(74, 100, 0.5, { color: '#22d3ee', opacity: 0, blending: THREE.AdditiveBlending });
    u.ringMat = new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0 });
    tashla.push(u.under.material, u.ringMat);
    car.add(u.under);
  }

  const mesh = (g, to) => {
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    to.add(m);
    return m;
  };
  // Osma (amortizator): gaz berganda tumshug'i ko'tariladi, tormozda cho'kadi, burilishda kuzov yonga yotadi.
  // G'ildiraklar yerda qoladi — faqat kuzov prujinada. Kuchi mashina faylida: d.osma
  let osma = null;
  const prujina = (x, kerak, dt) => { x.v += ((kerak - x.a) * 95 - x.v * 9) * dt; x.a += x.v * dt; };
  u.osma = (dt, tezlik, burilish) => {
    if (!osma) return;
    const q = Math.min(dt, 1 / 30);
    osma.tez += (tezlik - osma.tez) * Math.min(1, q * 3.5);
    osma.yol += tezlik * q;
    const gaz = THREE.MathUtils.clamp((tezlik - osma.tez) / 220, -1, 1);
    const yurish = Math.min(1, osma.tez / 160);
    prujina(osma.bosh, -gaz * 0.05 + Math.sin(osma.yol * 0.061) * 0.004 * yurish, q);
    prujina(osma.yon, burilish * 0.11 * yurish + Math.sin(osma.yol * 0.043) * 0.005 * yurish, q);
    osma.kuzov.rotation.x = osma.bosh.a * osma.kuch;
    osma.kuzov.rotation.z = -osma.yon.a * osma.kuch;       // kuzov teskari qarab turadi (PI), shuning uchun minus
    osma.kuzov.position.y = Math.sin(osma.yol * 0.083) * 0.09 * yurish * osma.kuch;
  };

  function kiy(d) {
    ustki.clear();
    u.wheels.length = 0;
    u.pods.length = 0;
    u.old.length = 0;
    const [L, W, H, tepa] = d.o;
    // Ustaxonada mashinaning oldi -z tomonda, bu yerda +z
    const kuzov = new THREE.Group();
    kuzov.scale.setScalar(k);
    kuzov.rotation.y = PI;
    ustki.add(kuzov);
    osma = d.osma ? { kuzov, kuch: d.osma, tez: 0, yol: 0, bosh: { a: 0, v: 0 }, yon: { a: 0, v: 0 } } : null;
    mesh(d.body, kuzov);
    if (d.shisha) { const m = mesh(d.shisha, kuzov); m.material = oynasi; m.castShadow = false; }
    d.plate.forEach(([y, z, qiya], i) => {
      const m = new THREE.Mesh(u.taxtaG, u.taxta);
      m.position.set(0, y, z);
      m.rotation.set(i ? -qiya : qiya, i ? 0 : PI, 0, 'YXZ');
      kuzov.add(m);
    });
    d.wheels.forEach((w) => [1, -1].forEach((s) => {
      const pod = new THREE.Group();
      pod.position.set(-s * w.x * k, w.y * k, -w.z * k);
      const spin = new THREE.Group();
      const yon = [spin, pod].map((to) => {
        const g = new THREE.Group();
        g.rotation.y = PI;
        g.scale.set(s * k, k, k);
        to.add(g);
        return g;
      });
      mesh(w.geo, yon[0]);
      mesh(w.still, yon[1]);
      pod.add(spin);
      if (uchar) {
        const halqa = new THREE.Mesh(new THREE.TorusGeometry(w.r * k * 0.82, 0.7, 8, 28), u.ringMat);
        halqa.rotation.y = PI / 2;
        halqa.position.x = -s * 2.2;
        pod.add(halqa);
      }
      ustki.add(pod);
      u.wheels.push(spin);
      u.pods.push(pod);
      if (w.front) u.old.push(pod);
    }));
    if (u.stiker) {
      [1, -1].forEach((s) => {
        const m = new THREE.Mesh(stikerShakl(d, s), u.stiker);
        m.renderOrder = 1;
        kuzov.add(m);
      });
    }
    ustki.add(yotiq(W * k * 1.3, L * k * 1.12, 0.9, { color: '#000000', opacity: 0.62 }));
    u.r = d.wheels[0].r * k;
    u.roof = tepa * k;
    u.olcham = [W * k, H * k, L * k];
    // KAMAZ kuzovidagi yuk qutilari
    if (info.id === 'kamaz') {
      const quti = C.mat('#b45309', { roughness: 0.9 });
      const lenta = C.mat('#fcd34d', { roughness: 0.9 });
      for (let i = 0; i < Math.min(o.yuk || 0, 6); i += 1) {
        const x = i % 2 ? 7.8 : -7.8;
        const z = 5 - Math.floor(i / 2) * 18;
        ustki.add(C.box(14, 19, 16, quti, x, 28.5, z), C.box(2.4, 19.2, 16.2, lenta, x, 28.5, z));
      }
    }
    if (!u.yoritgich && !uchar) { u.yoritgich = C.headBeam((L * k) / 2 - 1); car.add(u.yoritgich); }
    if (d.tomChiroq && !u.tomNuri) {       // tomdagi chiroqlar: kechasi faradan kengroq va uzoqroq yoritadi
      u.tomNuri = C.headBeam(0);
      u.tomNuri.scale.set(2.1, 1.5, 1);
      u.tomNuri.position.set(0, 1, (L * k) / 2 + 118);
      car.add(u.tomNuri);
    }
    if (!u.neon && (t.neon || t.underglow)) {
      const keng = t.underglow ? 26 : 18;
      u.neon = yotiq(W * k + keng * 1.5, L * k + keng, 1.3, { color: t.neon || '#22d3ee', opacity: t.underglow ? 1 : 0.8, blending: THREE.AdditiveBlending });
      tashla.push(u.neon.material);
      car.add(u.neon);
    }
  }
  u.taxtaG = new THREE.PlaneGeometry(0.52, 0.112);
  u.taxta = new THREE.MeshStandardMaterial({ map: raqam(`${info.id}${o.kim || ''}`, t.raqam), roughness: 0.6 });
  tashla.push(u.taxta.map, u.taxta);

  if (t.stiker && !uchar) {
    u.stiker = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0, roughness: 0.42, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    tashla.push(u.stiker);
    new THREE.TextureLoader().load(`/api/game/mashina/stiker/${Number(t.stiker)}.img`, (x) => {
      if (ketdi) { x.dispose(); return; }
      x.colorSpace = THREE.SRGBColorSpace;
      x.anisotropy = 4;
      u.stiker.map = x;
      u.stiker.opacity = 1;
      u.stiker.needsUpdate = true;
      tashla.push(x);
    }, undefined, () => {});
  }

  async function yangila() {
    navbat = false;
    if (ketdi) return;
    const eski = hozir;
    const x = ol({ id: info.id, style: info.style, tune: tyuning, q: aniq }, o.muhim || 0);
    hozir = x;
    try {
      const d = x.d || await x.tayyor;
      if (!ketdi && hozir === x) kiy(d);
    } catch (e) {
      console.error('Mashina yasalmadi:', e);
      if (!ketdi && hozir === x && o.eski) { ustki.clear(); const m = o.eski(); ustki.add(m); Object.assign(u, m.userData, { haqiqiy: null }); }
    }
    if (eski) eski.band -= 1;
  }
  const sorov = () => { if (!navbat) { navbat = true; queueMicrotask(yangila); } };
  /** Tyuning o'zgardi: { spoiler, wheels, ... } — shakl faqat rostdan o'zgargan bo'lsa qayta yasaladi. */
  u.haqiqiy = (yangi) => {
    let farq = false;
    Object.entries(yangi).forEach(([n, v]) => { if (tyuning[n] !== v) { tyuning[n] = v; farq = true; } });
    if (farq) sorov();
  };
  u.kir = (daraja) => { mat.userData.u.uKir.value = daraja; u.stiker?.color.setRGB(1 - daraja * 0.5, 1 - daraja * 0.58, 1 - daraja * 0.68); };
  u.tormoz = (v) => { mat.userData.u.uTormoz.value = v; };
  u.tashla = () => {
    if (ketdi) return;
    ketdi = true;
    if (hozir) hozir.band -= 1;
    u.taxtaG.dispose();
    tashla.forEach((m) => m.dispose());
  };
  sorov();
  return car;
}
