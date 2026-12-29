// Neon mini poyga (Telegram mini app): 60 soniya, 4 qatorli yo'l — shahar, tunnel, ko'prik, tog' va dengiz bo'yi; tun, tong, kunduz; yomg'ir, qor, tuman. static/js/build_mini.mjs yig'adi -> miniapp/poyga.js
// Mashina doim z = 0 da turadi, dunyo unga qarab suriladi: yo'ldagi joy s (metr), ekrandagi z = -(s - S).
// Yo'lning burilishi va balandligi shaderda egiladi (uBend), shuning uchun hisob-kitob to'g'ri yo'ldagidek oddiy.
import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CustomBlending, CylinderGeometry, DoubleSide, DynamicDrawUsage, Group, InstancedBufferAttribute,
  InstancedBufferGeometry, InstancedMesh, LineSegments, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, SphereGeometry, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';
import * as snd from './mini_ovoz.js';
import { JOY, OSMON_F, qur, rangla } from './mini_muhit.js';

const { PI, sin, cos, abs, min, max, exp, floor, hypot, random, sign } = Math;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - exp(-k * dt));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rnd = (a, b) => a + (b - a) * random(), pick = (a) => a[floor(random() * a.length)];

const SECS = 60, LANE = 3.5, LANES = [-5.25, -1.75, 1.75, 5.25], EDGE = 6.95, LEN = 26, LAMP = 34, WRAP = LEN * LAMP * 4; // WRAP — ranglar shu masofada takrorlanadi
const v1 = (value) => ({ value });
const U = { uS: v1(0), uBase: v1(0), uFr: v1(0), uBend: v1(new Vector2()), uTime: v1(0), uCar: v1(new Vector3(0, 0, 1)), uSpeed: v1(0), uRes: v1(1),
  uOs0: v1(new Vector3(.105, .05, .175)), uOs1: v1(new Vector3(.008, .013, .045)), uOs2: v1(new Vector3(.62, .13, .34)), uKun: v1(0), uTum: v1(1), uQor: v1(0), uHol: v1(1), uChir: v1(1), uMuh: v1(0), uDev: v1(new Vector2(1, 1)), uUzoq: v1(1), uYog: v1(1), uQuy: v1(0), uTun: v1(new Vector2(-9999, -9998)) };
/** Urug'li tasodif: bir xil urug' — hammaga bir xil yo'l (kunlik yo'l, do'stga chaqiruv, jonli poyga). */
const urug = (a) => { let t = a >>> 0; return () => { t = (t + 0x6D2B79F5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };

// --------------------------------------------------------------------------- //
//  Shaderlar: shahar ranglari bitta joyda — binolar, ho'l yo'l va mashina bo'yog'idagi aks bir xil manzaradan olinadi
// --------------------------------------------------------------------------- //
const BASE = /* glsl */`
precision highp float;
uniform float uS, uTime, uSpeed, uKun, uTum, uQor, uHol, uChir, uMuh, uUzoq, uYog, uQuy; uniform vec2 uBend, uDev, uTun; uniform vec3 uCar, uOs0, uOs1, uOs2;
const float LEN = 26., LAMP = 34., WALL = 15.;
float h1(float n){ return fract(sin(mod(n, 3571.) * 12.9898 + 1.7) * 43758.5453); }
float tunel(float z){ return step(z, uTun.x) * step(uTun.y, z); }
vec3 egil(vec3 w){ float d = max(0., -w.z - 4.); return w + vec3(uBend.x * d * d, uBend.y * d * d, 0.); }
vec3 pal(float h){ return h < .27 ? vec3(1., .10, .40) : h < .52 ? vec3(.04, .72, 1.) : h < .70 ? vec3(.42, .20, 1.) : h < .88 ? vec3(1., .52, .07) : vec3(.10, .95, .62); }
float hgt(float k){ float a = h1(k + 1.3); return 15. + 58. * a * a + 8. * h1(k + 7.9); }
vec3 osmon(vec3 d){ float y = max(d.y, 0.); vec3 c = mix(uOs0, uOs1, smoothstep(0., .5, y)); return c + uOs2 * (.26 * exp(-y * 8.) + .06 * exp(-y * 26.)); }
float bormi(float side){ return side > .5 ? uDev.y : uDev.x; }
vec3 tuman(vec3 c, vec3 w){ vec3 d = w - cameraPosition; float L = length(d); return mix(c, osmon(vec3(0., max(0., d.y / L) * .6 + .015, 0.)), 1. - exp(-pow(L * .0056 * mix(uTum, .62, tunel(-2.) * tunel(w.z)), 1.55))); }
vec3 devor(float side, float y, float s, vec3 d){
  float id = floor(s / LEN), k = mod(id, 136.) * 2. + side, q = (s - id * LEN) / LEN, H = hgt(k), chet = smoothstep(0., .06, q) * smoothstep(1., .94, q);
  vec3 w = vec3(.012, .012, .024) + mix(vec3(1., .60, .28), vec3(.42, .62, 1.), step(.6, h1(k + 3.1))) * .085 * (.4 + h1(k + 5.3));
  w += pal(h1(k + .7)) * exp(-pow((y - 3.7) / .9, 2.)) * 1.5 * chet + vec3(1., .74, .46) * .34 * smoothstep(3.4, 2.6, y) * chet;
  w += pal(h1(k + 9.1)) * exp(-pow((q - .5) * LEN / 1.3, 2.)) * smoothstep(5.4, 6.2, y) * smoothstep(12.8, 12., y) * step(.42, h1(k + 2.2)) * 1.7;
  w += pal(h1(k + .7)) * exp(-pow((y - H + .5) / .5, 2.)) * step(.45, h1(k + 4.4)) * 1.2;
  w = mix(w, (vec3(.20, .20, .21) + .16 * h1(k + 21.)) * (uOs0 * .9 + .25), uKun);
  return mix(osmon(d), w, smoothstep(H + 1.2, H - 1.2, y));
}
float chiroq(float z){ return mod(uS - z, LAMP) - LAMP * .5; }
vec3 atrof(vec3 p, vec3 r, float yol){
  vec3 c = osmon(r); float X = r.x > 0. ? WALL : -WALL, t = (X - p.x) / (abs(r.x) < 1e-3 ? 1e-3 : r.x);
  if (t > 0. && t < 240. && bormi(step(0., r.x)) > .5) { float y = p.y + r.y * t; c = y < 0. ? vec3(.018, .017, .03) : mix(devor(step(0., r.x), y, uS - (p.z + r.z * t), r), c, smoothstep(70., 240., t)); }
  if (tunel(p.z) > .5) { c = vec3(.030, .027, .026); if (r.y > .02) { float u = (6.6 - p.y) / r.y; vec3 q = p + r * u; c += vec3(1., .86, .62) * 2.6 * exp(-pow((abs(q.x) - 3.4) / mix(.4, 1.1, yol), 2.)) * smoothstep(.30, .36, abs(fract((uS - q.z) / 9.) - .5) * -1. + .72) * smoothstep(120., 30., u); } }
  else if (r.y > .02) { float u = (8. - p.y) / r.y; if (u < 90.) { vec3 q = p + r * u; float a = chiroq(q.z), b = abs(q.x) - 6.4; c += uChir * vec3(1., .80, .52) * mix(7., 1.5, yol) * exp(-(a * a * mix(.5, .020, yol) + b * b * mix(.55, .30, yol))) * smoothstep(90., 20., u); } }
  if (r.y < 0.) c *= smoothstep(-.25, 0., r.y);
  return c;
}
vec3 yakun(vec3 c){ c *= 1.12; c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(.4545)); }
`;
const mat = (o) => new ShaderMaterial({ ...o, uniforms: { ...U, ...(o.uniforms || {}) }, vertexShader: BASE + o.vertexShader, fragmentShader: BASE + o.fragmentShader });
const OXIR = 'gl_FragColor = vec4(yakun(tuman(c, vB)), 1.);';

const yolMat = () => mat({
  vertexShader: 'varying vec3 vW, vB; void main(){ vW = (modelMatrix * vec4(position, 1.)).xyz; vB = egil(vW); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }',
  fragmentShader: /* glsl */`
varying vec3 vW, vB;
float h2(vec2 p){ return fract(sin(dot(mod(p, 1024.), vec2(12.9898, 78.233))) * 43758.5453); }
float shov(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
float chiz(float x, float c, float w){ float e = fwidth(x) + 1e-4; return smoothstep(w + e, w - e * .2, abs(x - c)); }
void main(){
  float ich = tunel(vW.z); if (abs(vW.x) > 8.95 && (ich > .5 || uMuh > 1.5 && (uMuh < 3.5 || vW.x > 0.))) discard;
  float s = uS - vW.z, x = vW.x, ax = abs(x), dist = length(vW - cameraPosition), yaqin = smoothstep(90., 12., dist);
  float katta = shov(vec2(x * .55, s * .16)), mayda = shov(vec2(x * 9., s * 9.)), yolka = step(8.35, ax);
  vec3 V = normalize(vW - cameraPosition); float hol = mix(.5, 1., smoothstep(.36, .62, katta)) * uHol;
  vec3 N = normalize(vec3((shov(vec2(x * 3., s * 1.1)) - .5) * .055 + (mayda - .5) * .075 * yaqin, 1., (shov(vec2(x * 2.3 + 9., s * 1.4)) - .5) * .085 + (shov(vec2(x * 11., s * 6.)) - .5) * .10 * yaqin));
  vec3 R = reflect(V, N); R.y = abs(R.y); float fr = .05 + .95 * pow(1. - clamp(dot(-V, N), 0., 1.), 4.);
  vec3 asos = mix(vec3(.022, .022, .030), vec3(.034, .034, .044), mayda * yaqin + (1. - yaqin) * .5);
  float bet = 0.;
  if (yolka < .5) {
    float bo = mod(s, 12.), uz = smoothstep(0., .25 + fwidth(s), bo) * smoothstep(4.2 + fwidth(s), 4., bo);
    bet = (chiz(ax, 3.5, .075) + chiz(ax, 0., .075)) * uz + chiz(ax, 7.35, .09); bet *= .55 + .45 * shov(vec2(x * 14., s * 5.));
  } else { float g = max(chiz(fract(s / 1.6) - .5, 0., .012), chiz(fract(ax / 1.2) - .5, 0., .014)) * yaqin; asos = vec3(.045, .042, .058) * (1. - g * .5); hol *= .55; }
  float qor = uQor * (1. - ich) * clamp(smoothstep(6.9, 8.0, ax) * .95 + smoothstep(.45, .75, shov(vec2(x * 1.3, s * .12))) * .42 * smoothstep(.55, 1.3, abs(abs(abs(x) - 3.5) - 1.75)), 0., 1.); asos = mix(asos, vec3(.42, .46, .56), qor); bet *= 1. - qor; hol *= 1. - qor;
  float a = chiroq(vW.z); vec3 kunN = (uOs0 * 1.5 + uOs1 * .8 + .55) * 1.7, nur = mix(vec3(.055, .045, .085), kunN, uKun) + uChir * vec3(1., .78, .50) * 1.25 * exp(-(a * a * .011 + pow(ax - 5.6, 2.) * .035));
  float dz = -vW.z - 1.9, fx = x - uCar.x, kon = 1.15 + max(dz, 0.) * .17; if (ich > .5) { qor = 0.; nur = vec3(.20, .17, .13) + vec3(1., .82, .56) * (.30 + .5 * exp(-pow((ax - 3.4) / 2.4, 2.))); } nur += vec3(1., .95, .86) * 2.6 * (1. - uKun * .9 * (1. - ich)) * uCar.z * smoothstep(0., 4., dz) * exp(-dz * .045) * exp(-fx * fx / (kon * kon));
  vec3 c = (asos + bet * vec3(.62)) * nur + atrof(vec3(x, 0., vW.z), R, 1.) * fr * hol * mix(1., .55, bet);
  float k = mod(floor(s / LEN), 136.) * 2. + step(0., x), q = fract(s / LEN); vec3 rang = pal(h1(k + .7));
  c += (1. - uKun) * (1. - ich) * bormi(step(0., x)) * rang * asos * (1. - qor) * 9. * smoothstep(7., 15., ax) * smoothstep(0., .1, q) * smoothstep(1., .9, q);
  c += (1. - uKun * .8) * mix(vec3(1., .10, .40), vec3(.04, .72, 1.), step(0., x)) * (chiz(ax, 8.42, .07) * 2.2 + exp(-pow((ax - 8.42) * 1.9, 2.)) * .13);
  ${OXIR}
}`,
});

const BINO_V = /* glsl */`
attribute vec3 aI; uniform float uBase, uFr; varying vec3 vB, vN, vQ; varying float vK, vH, vR;
void main(){ float id = uBase + aI.x, k = mod(id, 136.) * 2. + aI.y + aI.z * 601.; vK = k; vR = aI.z; if ((aI.z > .5 ? uUzoq * step(uMuh, 2.5) : bormi(aI.y)) < .5) { gl_Position = vec4(0., 0., -2., 1.); return; } float H = aI.z > .5 ? hgt(k) * 1.5 + 26. : hgt(k); vH = H;
  float sd = aI.y * 2. - 1., w = aI.z > .5 ? 24. : 14., x = sd * (WALL + w * .5 + aI.z * 25.), L = aI.z > .5 ? 20. : LEN - .9 - 2.4 * step(.7, h1(k + 6.6));
  if (uMuh > 1.5 && uMuh < 2.5) x *= 3.6; vec3 p = vec3(x + position.x * w, position.y * H - (uMuh > 1.5 && uMuh < 2.5 ? 9.6 : 0.), uFr - aI.x * LEN - LEN * .5 + position.z * L); vN = normal; vQ = vec3(p.x, p.y, id * LEN + LEN * .5 - position.z * L);
  vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }`;
const BINO_F = /* glsl */`
varying vec3 vB, vN, vQ; varying float vK, vH, vR;
float qut(float f, float a, float b, float w){ return smoothstep(a - w, a + w, f) * smoothstep(b + w, b - w, f); }
void main(){
  vec3 c = vec3(.012, .012, .02); float k = vK, y = vQ.y, yon = abs(vN.x), a = yon > .5 ? vQ.z : vQ.x + 40.; vec3 V = normalize(vB - cameraPosition), rang = pal(h1(k + .7));
  if (vN.y < .5) {
    float st = h1(k + 11.); vec2 cs = st < .4 ? vec2(2.17, 3.3) : st < .75 ? vec2(3.71, 3.3) : vec2(1.3, 3.3); vec2 g = vec2(a, y - 4.9) / cs, id = floor(g), f = g - id, fw = max(fwidth(g), vec2(1e-4)); float uz = smoothstep(.30, 1.1, max(fw.x, fw.y));
    vec2 b = st < .75 ? vec2(.14, .24) : vec2(.10, .10); float win = qut(f.x, b.x, 1. - b.x * .8, fw.x) * qut(f.y, b.y, .86, fw.y); float r = h1(id.x * 7. + id.y * 131. + k * 17.), lit = step(mix(.52, .74, st) + uKun * .5, r);
    vec3 wc = mix(vec3(1., .62, .30), vec3(.46, .68, 1.), step(.66, h1(id.x * 3. + id.y * 57. + k)));
    vec3 past = mix(vec3(.030, .028, .046), vec3(.055, .046, .062), h1(k + 21.)); past *= .6 + .7 * exp(-y * .05);
    c = past * (.55 + .45 * yon) + rang * .05 * exp(-y * .13) * (1. - uKun);
    c = mix(c, mix(vec3(.30, .25, .21), vec3(.42, .43, .46), h1(k + 21.)) * (.72 + .5 * h1(k + 77.)) * (uOs0 * .75 + uOs2 * .35 + .18) * (yon > .5 ? 1.05 : .8), uKun);
    vec3 ichi = wc * (.28 + .95 * r * r) * (.72 + .28 * smoothstep(.2, .8, f.y)); float parda = step(.8, h1(r * 91.)) * step(f.x, .5);
    c = mix(c, lit > .5 ? ichi * (1. - parda * .55) : vec3(.010, .013, .026) + osmon(reflect(V, vN)) * .45, win * (1. - uz)); c += wc * .11 * uz * (1. - uKun) * (1. - st * .4) * step(4.9, y) * step(y, vH - 1.);
    if (y < 4.6 && vR < .5) {
      float u = a / 6.5, d = floor(u), q = u - d, e = fwidth(u) + 1e-4, h = h1(d * 5. + k * 3.); vec3 vit = pal(h1(d + k)); float oyna = qut(q, .05, .95, e) * qut(y, .5, 3.0, .04);
      vec3 ich = mix(vec3(1., .60, .27), vit, step(.66, h) * .75) * (.10 + .34 * h) * (.80 + .20 * step(.07, fract(q * 3.))) * (.45 + .55 * smoothstep(.3, 2.8, y)) * (.75 + .5 * h1(floor(q * 7.) + d * 3.)); if (h < .16) ich = vec3(.06, .065, .08) * (.7 + .3 * step(.5, fract(y * 7.)));
      c = mix(vec3(.02, .018, .028), ich, oyna); c = mix(c, vit * vit * (.80 + .12 * sin(uTime * 2. + d * 2.)), qut(y, 3.28, 4.12, .05) * qut(q, .03, .97, e) * step(.16, h)); c += vit * .10 * exp(-abs(y - 3.7) * 1.6);
    }
    c += (1. - uKun * .85) * rang * smoothstep(.34, .10, abs(y - vH + .7)) * step(.45, h1(k + 4.4)) * 1.7;
    if (vR < .5 && h1(k + 31.) > .62) { float t = abs(fract(a / LEN) - .06); c += (1. - uKun * .85) * rang * smoothstep(.007, .003, t) * step(4.9, y) * 1.5; }
    float lamp = chiroq(vB.z); c += uChir * vec3(1., .78, .5) * past * 2.6 * exp(-lamp * lamp * .012) * exp(-pow((y - 5.) * .22, 2.)) * yon * (1. - vR);
  } else c = mix(c, vec3(.55, .60, .70) * (uKun * 1.1 + .10), uQor) + (1. - uQor) * uKun * vec3(.16);
  ${OXIR}
}`;

const CHIROQ_V = 'attribute vec3 aI; attribute float aE; uniform float uFr; varying vec3 vB; varying float vE; varying vec3 vN; void main(){ float sd = aI.y * 2. - 1.; float fr = mod(uS, LAMP); vec3 p = vec3(sd * (8.95 + position.x), position.y, fr - aI.x * LAMP - LAMP * .5 + position.z); if (tunel(p.z) > .5 || uMuh > 2.5 && uMuh < 3.5 && aI.y > .5) { gl_Position = vec4(0., 0., -2., 1.); return; } vE = aE; vN = normal; vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }';
const CHIROQ_F = `varying vec3 vB, vN; varying float vE; void main(){ vec3 c = vec3(.05, .05, .065) * (.6 + .4 * vN.y) * (1. + uKun * 4.) + vec3(1., .82, .56) * vE * (5. * uChir + .3); ${OXIR} }`;

const LAVHA_V = 'attribute vec3 aI; uniform float uBase, uFr; varying vec3 vB; varying vec2 vU; varying float vG; void main(){ float id = uBase + aI.x, k = mod(id, 136.) * 2. + aI.y, sd = aI.y * 2. - 1.; float bor = step(.42, h1(k + 2.2)) * bormi(aI.y); vec3 p = vec3(sd * (WALL - 1.35) + position.x * 1.9, 9.1 + position.y * 7., uFr - aI.x * LEN - LEN * .5 + position.z) * bor; float ch = floor(h1(k + 41.) * 1.999); vec3 c = pal(h1(k + 9.1)); float r = c.x > .9 && c.y < .2 ? 0. : c.z > .9 && c.x < .1 ? 1. : c.z > .9 ? 2. : c.x > .9 ? 3. : 4.; vG = 1.; vU = vec2((r * 2. + ch + uv.x) / 10., uv.y); vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }';
const LAVHA_F = `uniform sampler2D uTex; varying vec3 vB; varying vec2 vU; varying float vG; void main(){ vec3 t = texture2D(uTex, vU).rgb; vec3 c = t * t * (2.6 - uKun * 1.6); ${OXIR} }`;

const AVTO_V = /* glsl */`
attribute vec4 aC, aP; uniform vec3 uPaint; varying vec3 vB, vW, vN, vC; varying vec4 vP; varying float vO;
void main(){
  mat4 m = modelMatrix; vO = aC.w;
  #ifdef USE_INSTANCING
  m = m * instanceMatrix;
  #endif
  vec3 kc = aC.rgb * aC.rgb, bo = uPaint;
  #ifdef USE_INSTANCING_COLOR
  bo = instanceColor.rgb;
  #endif
  vC = mix(kc, bo * kc, aP.x); vP = vec4(aP.x, aP.y * 8., aP.z, aP.w * 2. - 1.);
  vW = (m * vec4(position, 1.)).xyz; vN = mat3(m) * normal; vB = egil(vW); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.);
}`;
const AVTO_F = /* glsl */`
uniform float uTorm; varying vec3 vB, vW, vN, vC; varying vec4 vP; varying float vO;
void main(){
  vec3 N = normalize(vN), V = normalize(vB - cameraPosition); if (dot(N, V) > 0.) N = -N; vec3 R = reflect(V, N); float nv = clamp(-dot(N, V), 0., 1.), metal = clamp(vP.w, 0., 1.), silliq = 1. - vP.z;
  vec3 e = atrof(vW, R, 0.); float a = chiroq(vW.z), tepa = exp(-a * a * .010);
  vec3 yon = (bormi(step(0., N.x)) > .5 ? devor(step(0., N.x), 3.4, uS - vW.z, vec3(0., .1, -1.)) : osmon(vec3(0., .1, -1.))) * abs(N.x); float ich = tunel(vW.z); if (ich > .5) { yon = vec3(.16, .13, .10) * abs(N.x); tepa = 1.; }
  vec3 nur = mix(mix(vec3(.030, .028, .045), vec3(.150, .135, .215), N.y * .5 + .5), (uOs0 + uOs1 + .25) * mix(.35, 1.0, N.y * .5 + .5) + (uOs2 + .4) * .6 * max(0., dot(N, vec3(.45, .55, .70))), uKun * (1. - ich)) + yon * .26 + max(uChir, ich) * vec3(1., .80, .54) * (.10 + .75 * tepa) * max(N.y, 0.) + vec3(.55, .60, .80) * .16 * max(0., dot(N, normalize(cameraPosition - vW)));
  float F0 = mix(.045, 1., metal * (1. - vP.x)), F = F0 + (1. - F0) * pow(1. - nv, 4.5);
  vec3 c = vC * nur * (1. - metal * .55) * 1.25 + e * mix(vec3(1.), vC * 1.6, metal * (1. - vP.x)) * F * silliq * silliq * 1.35 + e * vC * vP.x * .35 * silliq;
  if (!gl_FrontFacing && vP.x > .5) c = vec3(.012, .013, .017) * nur; // tomning ichi: bo'yoq emas, qoplama
  c += vC * vP.y * (vP.w < -.5 ? uTorm : 1.);
  #ifdef OYNA
  c = vC * vO * nur + e * F * 1.5 + vC * vP.y; float o = clamp(max(vO + (1. - vO) * pow(1. - nv, 4.) * .7, max(c.r, max(c.g, c.b)) * .8), .03, 1.); c /= o;
  #endif
  ${OXIR}
  #ifdef OYNA
  gl_FragColor = vec4(gl_FragColor.rgb * o, o);
  #endif
}`;

// Yorug'lik dog'lari va soyalar: hammasi bitta chizishda. aCol.a = 0 — nur qo'shadi, 1 — qoraytiradi
const NUR_V = 'attribute vec3 aAt; attribute vec3 aSz; attribute vec4 aCol; varying vec2 vU; varying vec4 vC; varying float vT; void main(){ vU = uv * 2. - 1.; vC = aCol; vT = aSz.z; vec3 p = aAt; vec4 q; if (aSz.z > .5) { p += vec3(position.x * aSz.x, 0., -position.y * aSz.y); q = viewMatrix * vec4(egil(p), 1.); } else { q = viewMatrix * vec4(egil(p), 1.); q.xy += position.xy * aSz.xy; } float L = length(q.xyz); vC.rgb *= exp(-pow(L * .0056 * uTum, 1.55)); gl_Position = projectionMatrix * q; }';
const NUR_F = 'varying vec2 vU; varying vec4 vC; varying float vT; void main(){ float r = dot(vU, vU); if (r > 1.) discard; float k = pow(1. - sqrt(r), 2.); if (vT > 1.5) k = smoothstep(1., .35, r); gl_FragColor = vec4(vC.rgb * k, vC.a * k); }';

const YOMGIR_V = 'attribute vec4 aR; varying float vA; void main(){ float v = 9. + uSpeed; vec3 p = vec3((aR.x - .5) * 26., mod(aR.y * 11. - uTime * 11., 11.), -mod(aR.z * 60. - uS * 1.25, 60.) + 8.); vA = (aR.w > .5 ? 0. : .20) * (1. - tunel(p.z)); p.z -= (aR.w > .5 ? 1. : 0.) * (.25 + uSpeed * .022); p.y += (aR.w > .5 ? 1. : 0.) * .42; gl_Position = projectionMatrix * viewMatrix * vec4(egil(p), 1.); }';

// --------------------------------------------------------------------------- //
//  Tayyor shakllar
// --------------------------------------------------------------------------- //
/** Yo'nalish ikki sondan uchtaga: build_mini.mjs dagi okta() ning teskarisi. */
const oktOch = (q) => { const n = q.length / 2, A = new Int16Array(n * 4); for (let i = 0; i < n; i += 1) { let u = q[i * 2] / 32736, v = q[i * 2 + 1] / 32736; const z = 1 - Math.abs(u) - Math.abs(v); if (z < 0) [u, v] = [(1 - Math.abs(v)) * (u < 0 ? -1 : 1), (1 - Math.abs(u)) * (v < 0 ? -1 : 1)]; const l = Math.hypot(u, v, z) || 1; A[i * 4] = Math.round(u / l * 32767); A[i * 4 + 1] = Math.round(v / l * 32767); A[i * 4 + 2] = Math.round(z / l * 32767); } return A; };
async function ochish(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const raw = new Uint8Array(await r.arrayBuffer()), d = raw[0] === 0x1f && raw[1] === 0x8b ? gunzipSync(raw) : raw; // server o'zi ochib yuborgan bo'lishi ham mumkin
  const n = new DataView(d.buffer, d.byteOffset).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(d.subarray(4, 4 + n))), pad = (k) => k + ((4 - (k % 4)) % 4); let at = d.byteOffset + 4 + n;
  const buf = at % 4 ? d.slice().buffer : d.buffer; if (buf !== d.buffer) at = 4 + n;
  const ol = (A, len) => { const a = new A(buf, at, len); at += pad(a.byteLength); return a; };
  head.parts = head.parts.map((p) => {
    const q = ol(Uint16Array, p.n * 3), pos = new Float32Array(p.n * 3); for (let i = 0; i < pos.length; i += 1) pos[i] = p.lo[i % 3] + q[i] / 65535 * p.size[i % 3];
    const g = new BufferGeometry(), B = BufferAttribute;
    g.setAttribute('position', new B(pos, 3)); g.setAttribute('normal', new B(p.okt ? oktOch(ol(Int16Array, p.n * 2)) : ol(Int8Array, p.n * 4), 4, true)); g.setAttribute('aC', new B(ol(Uint8Array, p.n * 4), 4, true)); g.setAttribute('aP', new B(ol(Uint8Array, p.n * 4), 4, true)); g.setIndex(new B(ol(Uint16Array, p.i), 1));
    return { ...p, g };
  });
  return head;
}
/** Oddiy shaklga mashina materialining belgilarini beradi: rang (0…1), porlash, g'adir-budurlik, metall. */
function boya(g, [r, gg, b], em = 0, ro = .3, me = 0) {
  const n = g.attributes.position.count, C = new Uint8Array(n * 4), P = new Uint8Array(n * 4);
  for (let i = 0; i < n; i += 1) { C.set([r, gg, b, 0].map((v) => Math.round(Math.sqrt(v) * 255)), i * 4); P.set([0, em / 8 * 255, ro * 255, (me + 1) * 127.5].map(Math.round), i * 4); }
  g.setAttribute('aC', new BufferAttribute(C, 4, true)); g.setAttribute('aP', new BufferAttribute(P, 4, true)); return g;
}
/** Bir nechta qutidan bitta shakl: [eni, bo'yi, uzunligi, x, y, z, porlashi]. */
function qutilar(list, inst) {
  const P = [], N = [], E = []; for (const [w, h, l, x, y, z, e = 0] of list) { const g = new BoxGeometry(w, h, l).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i += 1) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); E.push(e); } }
  const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aE', new BufferAttribute(new Float32Array(E), 1));
  g.setAttribute('aI', new InstancedBufferAttribute(new Float32Array(inst), 3)); g.instanceCount = inst.length / 3; return g;
}
const nusxa = (src, inst) => { const g = new InstancedBufferGeometry(); if (src.index) g.index = src.index; for (const k of ['position', 'normal', 'uv']) if (src.attributes[k]) g.setAttribute(k, src.attributes[k]); g.setAttribute('aI', new InstancedBufferAttribute(new Float32Array(inst), 3)); g.instanceCount = inst.length / 3; return g; };

const SHRIFT = '"Montserrat", "Arial Black", Arial, sans-serif';
function lavhalar() { // tik neon yozuvlar: har rangda ikkitadan
  const c = document.createElement('canvas'), W = 102.4, H = 384; c.width = 1024; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#06060c'; x.fillRect(0, 0, 1024, H); x.textAlign = 'center'; x.textBaseline = 'middle';
  const soz = [['SOMSA', 'KINO'], ['KOD', 'TAKSI'], ['NEON', 'MUZEY'], ['CHOY', 'NON'], ['BOZOR', 'OSH']], ranglar = ['#ff3f86', '#33c4ff', '#9a6bff', '#ffa62b', '#3df0a8'];
  soz.flat().forEach((s, i) => {
    const X = (i + .5) * W, r = ranglar[i >> 1]; x.shadowColor = r; x.shadowBlur = 14; x.strokeStyle = r; x.lineWidth = 4; x.beginPath(); x.roundRect(X - W / 2 + 12, 12, W - 24, H - 24, 14); x.stroke();
    x.fillStyle = '#fff'; x.shadowBlur = 20; const n = s.length, h = min(78, (H - 60) / n); x.font = `800 ${Math.round(min(h * .92, 66))}px ${SHRIFT}`; for (let k = 0; k < 2; k += 1) [...s].forEach((ch, j) => { x.fillStyle = k ? r : '#ffffff'; x.globalAlpha = k ? .5 : 1; x.fillText(ch, X, H / 2 + (j - (n - 1) / 2) * h + 2); }); x.globalAlpha = 1;
  });
  const t = new CanvasTexture(c); t.anisotropy = 4; return t;
}
const YOZUV = [['TOSHKENT', '12 km'], ['SAMARQAND', '296 km'], ['BUXORO', '568 km'], ['CHILONZOR', '4 km'], ['XIVA', '1010 km'], ['FARG\'ONA', '320 km']];
function taxta() { // yo'l ustidagi yashil ko'rsatkichlar
  const c = document.createElement('canvas'); c.width = 1024; c.height = 768; const x = c.getContext('2d'); x.textBaseline = 'middle';
  YOZUV.forEach(([a, b], i) => { const X = (i % 2) * 512, Y = floor(i / 2) * 256; x.fillStyle = '#0a5a3c'; x.fillRect(X, Y, 512, 256); x.strokeStyle = '#e8f3ee'; x.lineWidth = 7; x.beginPath(); x.roundRect(X + 14, Y + 14, 484, 228, 22); x.stroke(); x.fillStyle = '#f4fbf8'; x.textAlign = 'left'; x.font = `700 64px ${SHRIFT}`; x.fillText(a, X + 40, Y + 90, 430); x.font = `600 56px ${SHRIFT}`; x.fillText(b, X + 40, Y + 176); x.font = `700 84px ${SHRIFT}`; x.textAlign = 'right'; x.fillText('↑', X + 470, Y + 176); });
  const t = new CanvasTexture(c); t.anisotropy = 4; return t;
}

// --------------------------------------------------------------------------- //
//  Sahna
// --------------------------------------------------------------------------- //
const quloq = {}, emit = (n, d) => { for (const f of quloq[n] || []) f(d); };
const OQ = new Color('#ffffff'), KR = [[1, .12, .22], [.10, .95, .45], [.55, .25, 1]], JR = [[1, .16, .22], [.12, .45, 1], [1, .62, .06], [.10, .85, .40]]; // kuchlar va javoblar ranglari
let R3, scene, cam, dpr = 1, papka = './avto/', car = null, carOy = null, KIND = [], nur, tangaM, balonM, trampM, kuchM, qalqonM, eshik, koprik, muhit, tayyor = false;
const M = new Matrix4(), Q = new Quaternion(), Yq = new Vector3(0, 1, 0), P3 = new Vector3(), S3 = new Vector3(1, 1, 1);

function shahar() {
  const yol = new PlaneGeometry(30.2, 1, 1, 110); { const p = yol.attributes.position; for (let i = 0; i < p.count; i += 1) { const t = p.getY(i) + .5; p.setXYZ(i, p.getX(i), 0, 110 - 540 * (1 - (1 - t) ** 1.35)); } }
  const add = (g, m) => { const o = new Mesh(g, m); o.frustumCulled = false; scene.add(o); return o; };
  add(yol, yolMat()).material.side = DoubleSide;
  const list = []; for (let i = -4; i < 15; i += 1) for (const s of [0, 1]) { list.push(i, s, 0); if (i > -3) list.push(i, s, 1); }
  const quti = new BoxGeometry(1, 1, 1).translate(0, .5, 0); add(nusxa(quti, list), mat({ vertexShader: BINO_V, fragmentShader: BINO_F }));
  const ch = []; for (let i = -3; i < 10; i += 1) for (const s of [0, 1]) ch.push(i, s, 0);
  add(qutilar([[.16, 8.2, .16, 0, 4.1, 0], [2.7, .09, .09, -1.3, 8.15, 0], [1.1, .10, .34, -2.45, 8.06, 0, 1], [.34, .5, .34, 0, .25, 0]], ch), mat({ vertexShader: CHIROQ_V.replace('8.95 + position.x', '8.95 + position.x'), fragmentShader: CHIROQ_F, side: DoubleSide }));
  const lv = []; for (let i = -1; i < 11; i += 1) for (const s of [0, 1]) lv.push(i, s, 0);
  add(nusxa(new PlaneGeometry(1, 1), lv), mat({ vertexShader: LAVHA_V, fragmentShader: LAVHA_F, side: DoubleSide, uniforms: { uTex: v1(lavhalar()) } }));
  // osmon: eng orqada, ekranni to'liq yopadi
  const osm = add(new PlaneGeometry(2, 2), mat({ vertexShader: 'varying vec3 vD; void main(){ vec4 a = vec4(position.xy, 1., 1.); mat4 ip = inverse(projectionMatrix); vec4 e = ip * a; vD = (inverse(viewMatrix) * vec4(e.xyz / e.w, 0.)).xyz; gl_Position = vec4(position.xy, .99999, 1.); }',
    fragmentShader: OSMON_F, depthWrite: false }));
  osm.renderOrder = -1;
  // yo'l ustidagi ko'rsatkich: bittasi, o'tib ketgach yana oldinga qo'yiladi
  koprik = new Group(); koprik.s = 380; koprik.n = 0; const temir = boya(new BoxGeometry(1, 1, 1), [.10, .10, .13], 0, .5, .6); const avm = avtoMat(false, '#ffffff');
  for (const [w, h, l, x, y] of [[.3, 7.2, .3, -8.7, 3.6], [.3, 7.2, .3, 8.7, 3.6], [17.7, .3, .3, 0, 7.1], [17.7, .3, .3, 0, 6.0]]) { const m = new Mesh(temir, avm); m.scale.set(w, h, l); m.position.set(x, y, 0); m.frustumCulled = false; koprik.add(m); }
  const tx = taxta(); koprik.t = [-1, 1].map((s) => { const m = new Mesh(new PlaneGeometry(5.6, 2.8), mat({ vertexShader: 'uniform vec2 uAt; varying vec2 vU; varying vec3 vB; void main(){ vU = uv * vec2(.5, 1. / 3.) + uAt; vB = egil((modelMatrix * vec4(position, 1.)).xyz); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }', fragmentShader: `uniform sampler2D uTex; varying vec2 vU; varying vec3 vB; void main(){ vec3 t = texture2D(uTex, vU).rgb, c = t * t * .85; ${OXIR} }`, uniforms: { uTex: v1(tx), uAt: v1(new Vector2()) } })); m.position.set(s * 3.6, 6.6, .3); m.frustumCulled = false; koprik.add(m); return m; });
  scene.add(koprik);
  // yomg'ir
  const n = innerWidth < 700 ? 170 : 260, a = new Float32Array(n * 8); for (let i = 0; i < n; i += 1) { const r = [random(), random(), random()]; a.set([...r, 0, ...r, 1], i * 8); }
  const yg = new BufferGeometry(); yg.setAttribute('position', new BufferAttribute(new Float32Array(n * 6), 3)); yg.setAttribute('aR', new BufferAttribute(a, 4)); const ym = new LineSegments(yg, mat({ vertexShader: YOMGIR_V, fragmentShader: 'varying float vA; void main(){ gl_FragColor = vec4(vec3(.62, .70, 1.) * vA, vA); }', transparent: true, depthWrite: false, blending: AdditiveBlending })); ym.frustumCulled = false; ym.renderOrder = 5; scene.add(ym);
  muhit = qur({ mat, add, OXIR, nusxa, qutilar, U, scene, random, olchamlar: { yomgir: (v) => { ym.visible = v; } } });
  // nurlar
  const N = 150, g = new InstancedBufferGeometry(), pl = new PlaneGeometry(1, 1); g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv);
  const at = ['aAt', 'aSz', 'aCol'].map((k, i) => { const b = new InstancedBufferAttribute(new Float32Array(N * (i === 2 ? 4 : 3)), i === 2 ? 4 : 3); b.setUsage(DynamicDrawUsage); g.setAttribute(k, b); return b; });
  const m = add(g, mat({ vertexShader: NUR_V, fragmentShader: NUR_F, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor })); m.renderOrder = 3;
  nur = { n: 0, boshla() { this.n = 0; }, qosh(x, y, z, w, h, t, r, gg, b, a = 0) { if (this.n >= N) return; const i = this.n; at[0].setXYZ(i, x, y, z); at[1].setXYZ(i, w, h, t); at[2].setXYZW(i, r, gg, b, a); this.n += 1; }, tugat() { g.instanceCount = this.n; for (const b of at) b.needsUpdate = true; } };
  // tanga va nitro balonlari
  const tg = boya(new CylinderGeometry(.44, .44, .10, 22).rotateX(PI / 2), [1, .66, .12], .5, .16, .95); tangaM = new InstancedMesh(tg, avtoMat(true, '#ffffff'), 60);
  const bl = boya(new CylinderGeometry(.26, .26, .95, 16), [.05, .72, 1], 2.4, .2, 0); balonM = new InstancedMesh(bl, avtoMat(true, '#ffffff'), 6);
  trampM = new InstancedMesh(trampShakl(), avtoMat(true, '#ffffff'), 4);
  for (const x of [tangaM, balonM, trampM]) { x.frustumCulled = false; x.count = 0; scene.add(x); }
  // kuch belgilari va savol taxtalari: rasm chizilgan yassi shakllar
  const RASM_V = 'uniform vec2 uAt, uKes; varying vec2 vU; varying vec3 vB; void main(){ vU = uv * uKes + uAt; vB = egil((modelMatrix * vec4(position, 1.)).xyz); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }';
  const kt = belgilar(); kuchM = [0, 1, 2].map(() => { const m = add(new PlaneGeometry(1.9, 1.9), mat({ vertexShader: RASM_V, fragmentShader: `uniform sampler2D uTex; varying vec2 vU; varying vec3 vB; void main(){ vec4 t = texture2D(uTex, vU); if (t.a < .3) discard; vec3 c = t.rgb * t.rgb * 1.7; ${OXIR} }`, uniforms: { uTex: v1(kt), uAt: v1(new Vector2()), uKes: v1(new Vector2(1 / 3, 1)) } })); m.visible = false; return m; });
  eshik = new Group(); eshik.visible = false; const ec = document.createElement('canvas'); ec.width = 2048; ec.height = 256; const et = new CanvasTexture(ec); et.anisotropy = 4;
  LANES.forEach((x, i) => { const m = new Mesh(new PlaneGeometry(3.3, 1.65), mat({ vertexShader: RASM_V, fragmentShader: `uniform sampler2D uTex; varying vec2 vU; varying vec3 vB; void main(){ vec3 t = texture2D(uTex, vU).rgb, c = t * t * 1.5; ${OXIR} }`, uniforms: { uTex: v1(et), uAt: v1(new Vector2(i / 4, 0)), uKes: v1(new Vector2(.25, 1)) } })); m.position.set(x, 4.6, .2); m.frustumCulled = false; eshik.add(m); });
  for (const [w, h, l, x, y] of [[.3, 5.8, .3, -8.2, 2.9], [.3, 5.8, .3, 8.2, 2.9], [16.7, .28, .28, 0, 5.75]]) { const m = new Mesh(temir, avm); m.scale.set(w, h, l); m.position.set(x, y, 0); m.frustumCulled = false; eshik.add(m); }
  eshik.yoz = (o) => { const x = ec.getContext('2d'); o.forEach((s, i) => { const X = i * 512, r = ['#e11d48', '#2563eb', '#d97706', '#059669'][i]; x.fillStyle = r; x.fillRect(X, 0, 512, 256); x.strokeStyle = '#fff'; x.lineWidth = 9; x.strokeRect(X + 12, 12, 488, 232); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; let h = 116; do { h -= 6; x.font = `800 ${h}px ${SHRIFT}`; } while (h > 40 && x.measureText(s).width > 450); x.fillText(s, X + 256, 132, 460); }); et.needsUpdate = true; };
  scene.add(eshik);
  // qalqon: yupqa yashil pufak
  qalqonM = add(new SphereGeometry(1, 24, 16), mat({ vertexShader: 'varying vec3 vN, vB; void main(){ vec3 p = (modelMatrix * vec4(position, 1.)).xyz; vN = normalize(mat3(modelMatrix) * normal); vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }', fragmentShader: 'varying vec3 vN, vB; void main(){ float f = pow(1. - abs(dot(normalize(vN), normalize(vB - cameraPosition))), 2.4); gl_FragColor = vec4(vec3(.10, .95, .50) * (f * .75 + .035) * (.85 + .15 * sin(uTime * 5.)), 0.); }', transparent: true, depthWrite: false, blending: AdditiveBlending })); qalqonM.renderOrder = 4; qalqonM.visible = false;
}
/** Tramplin: qiya taxta, ustida yonib turgan o'qlar. */
function trampShakl() {
  const P = [], N = [], C = [], A = [], yuz = (v, n, rang, em) => { for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...v[k]); N.push(...n.map((x) => Math.round(x * 127)), 0); C.push(...rang.map((x) => Math.round(Math.sqrt(x) * 255)), 0); A.push(0, Math.round(em / 8 * 255), 120, 150); } }, W = 1.65, L = 3.5, H = 1.3, y = (z) => (L - z) / 7 * H, n = [0, .983, .183];
  yuz([[-W, 0, L], [W, 0, L], [W, H, -L], [-W, H, -L]], n, [.05, .05, .07], 0); yuz([[-W, 0, -L], [W, 0, -L], [W, H, -L], [-W, H, -L]], [0, 0, -1], [.05, .05, .07], 0);
  for (const s of [1, -1]) { yuz([[s * W, 0, L], [s * W, 0, -L], [s * W, H, -L], [s * W, H, -L]], [s, 0, 0], [.08, .07, .08], 0); yuz([[s * (W - .1), y(L) + .02, L], [s * W, y(L) + .02, L], [s * W, H + .02, -L], [s * (W - .1), H + .02, -L]], n, [.05, .75, 1], 2.6); }
  for (let i = 0; i < 3; i += 1) for (const s of [1, -1]) { const z = 2.2 - i * 2, q = (x, zz) => [x, y(zz) + .025, zz]; yuz([q(0, z - .9), q(0, z - .35), q(s * 1.15, z + .55), q(s * 1.15, z)], n, [1, .55, .05], 2.4); }
  const g = new BufferGeometry(), B = BufferAttribute; g.setAttribute('position', new B(new Float32Array(P), 3)); g.setAttribute('normal', new B(new Int8Array(N), 4, true)); g.setAttribute('aC', new B(new Uint8Array(C), 4, true)); g.setAttribute('aP', new B(new Uint8Array(A), 4, true)); return g;
}
/** Kuch belgilari: magnit, qalqon, soat. */
function belgilar() {
  const c = document.createElement('canvas'); c.width = 768; c.height = 256; const x = c.getContext('2d'); x.lineCap = 'round'; x.lineJoin = 'round';
  ['#f43f5e', '#22c55e', '#8b5cf6'].forEach((r, i) => { const X = i * 256 + 128; x.fillStyle = '#0b1020'; x.beginPath(); x.arc(X, 128, 116, 0, 7); x.fill(); x.strokeStyle = r; x.lineWidth = 16; x.stroke(); });
  x.strokeStyle = '#ff5c78'; x.lineWidth = 34; x.beginPath(); x.moveTo(88, 78); x.lineTo(88, 128); x.arc(128, 128, 40, PI, 0, true); x.lineTo(168, 78); x.stroke(); x.strokeStyle = '#fff'; x.lineCap = 'butt'; for (const a of [88, 168]) { x.beginPath(); x.moveTo(a, 62); x.lineTo(a, 90); x.stroke(); }
  x.fillStyle = '#4ade80'; x.beginPath(); x.moveTo(384, 54); x.quadraticCurveTo(418, 78, 444, 78); x.quadraticCurveTo(448, 164, 384, 204); x.quadraticCurveTo(320, 164, 324, 78); x.quadraticCurveTo(350, 78, 384, 54); x.fill(); x.strokeStyle = '#052e16'; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); x.moveTo(356, 128); x.lineTo(378, 152); x.lineTo(416, 104); x.stroke();
  x.strokeStyle = '#c4b5fd'; x.lineWidth = 16; x.beginPath(); x.arc(640, 128, 66, 0, 7); x.stroke(); x.beginPath(); x.moveTo(640, 86); x.lineTo(640, 130); x.lineTo(668, 148); x.stroke();
  const t = new CanvasTexture(c); t.anisotropy = 4; return t;
}
const avtoMat = (inst, c) => mat({ vertexShader: AVTO_V, fragmentShader: AVTO_F, side: DoubleSide, uniforms: { uPaint: v1(new Color(c)), uTorm: v1(.75) } });

/** Oyna: ichi ko'rinadi, qiyalagan sari ko'proq aks beradi. */
const oynaMat = () => mat({ vertexShader: AVTO_V, fragmentShader: '\n#define OYNA\n' + AVTO_F, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { uPaint: v1(new Color('#ffffff')), uTorm: v1(.75) } });

// Yo'ldagi mashinalar: turi bo'yicha bittadan chizish
const RANG = ['#f1f3f5', '#f1f3f5', '#e4e7ea', '#c2c8cf', '#8b929b', '#2a2d33', '#14161a', '#7f1d1d', '#1e3a5f', '#d9c9a3'], KOP = 7;
async function yoldagilar() {
  const d = await ochish(`${papka}oqim.bin`);
  KIND = d.parts.map((p) => { const m = new InstancedMesh(p.g, avtoMat(true, '#ffffff'), KOP); m.frustumCulled = false; m.count = 0; for (let i = 0; i < KOP; i += 1) m.setColorAt(i, new Color('#ffffff')); scene.add(m); return { id: p.id, L: p.o[0], W: p.o[1], H: p.o[2], own: p.id === 'taxi' ? '#e8b51c' : null, m }; });
}

/** O'yinchining mashinasi: id/style bo'yicha haqiqiy modeli, rangi saytdagidek. */
const modelId = (c) => (MODEL.includes(c.id) ? c.id : TUR[c.style] || 'bmw');
async function modelOl(c) {
  const d = await ochish(`${papka}${modelId(c)}.bin`);
  const g = new Group(), body = new Group(), m = avtoMat(false, c.color || d.color); g.add(body);
  g.wheels = []; for (const p of d.parts) {
    if (!p.w) { const b = new Mesh(p.g, p.oyna ? oynaMat() : m); b.frustumCulled = false; body.add(b); continue; }
    for (const s of [1, -1]) { const h = new Group(), k = new Mesh(p.g, m); h.position.set(s * p.w[0], p.w[1], p.w[2]); h.scale.x = s; k.frustumCulled = false; h.add(k); g.add(h); g.wheels.push({ h, k, r: p.w[3], turn: p.turn, front: p.front }); }
  }
  const pg = boya(new PlaneGeometry(.52, .112), [.85, .86, .88], .12, .5, 0); d.plate.forEach(([y, z, tilt], i) => { const t = new Mesh(pg, m); t.position.set(0, y, z); t.rotation.set(i ? -tilt : tilt, i ? 0 : PI, 0, 'YXZ'); t.frustumCulled = false; body.add(t); });
  g.body = body; g.mat = m; [g.L, g.W, g.H] = d.o; g.hw = min(g.W / 2, 1.12); g.hl = min(g.L / 2, 3.4); return g;
}
async function mashina(c) {
  const key = `${modelId(c)}|${c.color}`; if (carOy === key) return; carOy = key; const g = await modelOl(c); if (carOy !== key) return;
  if (car) { scene.remove(car); car.traverse((o) => { o.geometry?.dispose(); }); } car = g; scene.add(car);
}

// --------------------------------------------------------------------------- //
//  O'yin
// --------------------------------------------------------------------------- //
const G = { mode: 'uy', S: 0, x: 0, tx: 1.75, vx: 0, v: 24, t: 0, count: 0, nitro: 0, nit: 0, nitT: 0, lives: 3, inv: 0, combo: 0, comboT: 0, dist: 0, near: 0, coins: 0, shake: 0, fov: 0, k: 0, spin: 0, hold: 0,
  y: 0, vy: 0, pit: 0, rolT: 0, rolY: 1, rolN: 0, yer: 0, mag: 0, qal: 0, sek: 0, vq: 1, sakrash: 0, qochdi: 0, togri: 0, javob: [], pol: null };
const NOL = { nitro: 0, nit: 0, nitT: 0, inv: 0, combo: 0, comboT: 0, spin: 0, y: 0, vy: 0, pit: 0, rolT: 0, rolN: 0, yer: 0, mag: 0, qal: 0, sek: 0, vq: 1, pol: null };
let cars = [], tanga = [], balon = [], tramp = [], kuch = [], uchqun = [], rel = 0, F = 0, qatorN = 0, free = 1, coinS = 0, balS = 0, trS = 0, kuS = 0, burX = 0, burY = 0, burT = 0, bx = 0, by = 0, toxta = false, sek = 0;
let S0 = 0, tunel = [], joyHozir = 0, polT = 99, polN = 0, eshikT = 0;
const SOZ = { yol: 'shahar', vaqt: 'tun', havo: 'yomgir', urug: 0, savollar: null };
let R = {}; // har bir ish uchun alohida tasodif: bir xil urug' — bir xil yo'l
const oqimlar = (u) => { R = Object.fromEntries(['c', 'b', 't', 'k', 'y', 'p', 'j'].map((k, i) => [k, urug((u || floor(random() * 4e9)) + i * 7717)])); R.u = u || floor(random() * 4e9); };
const rr = (f, a, b) => a + (b - a) * f(), tan = (f, a) => a[floor(f() * a.length)];
oqimlar(0);

const HAMMA = ['shahar', 'koprik', 'tog', 'dengiz'];
function joyga(nom) { joyHozir = JOY[nom] ?? 0; muhit.joy(joyHozir); }
/** Yo'l rejasi: aralash bo'lsa har tunneldan keyin yangi joy chiqadi. */
function reja() {
  const f = R.y; let ish = SOZ.yol === 'aralash' ? HAMMA.map((n) => [f(), n]).sort((x, y) => x[0] - y[0]).map((x) => x[1]) : [SOZ.yol, SOZ.yol];
  if (SOZ.savollar) ish = ish.slice(0, 1); tunel = []; let s = S0 + rr(f, 560, 680);
  for (let i = 1; i < ish.length && i < 4; i += 1) { const u = rr(f, 330, 400); tunel.push({ a: s, b: s + u, nom: ish[i] }); s += u + rr(f, 460, 560); if (SOZ.yol !== 'aralash') break; }
  joyga(ish[0]);
}
const tunelda = (s, old = 0, orqa = 0) => tunel.some((t) => s > t.a - old && s < t.b + orqa);
/** Uy sahifasidagi manzara va keyingi poyganing sozlamasi. */
function manzara(o = {}) { for (const k of ['yol', 'vaqt', 'havo']) if (o[k]) SOZ[k] = o[k]; if (!muhit) return; rangla(U, SOZ.vaqt, SOZ.havo); muhit.yogin(); if (G.mode === 'uy') { tunel = []; joyga(SOZ.yol === 'aralash' ? 'shahar' : SOZ.yol); } }

function tozala() { cars = []; tanga = []; balon = []; tramp = []; kuch = []; rel = 60; F = 0; qatorN = 0; free = 2; coinS = G.S + 90; balS = G.S + 330; trS = G.S + 430; kuS = G.S + 250; polT = 15 + R.p() * 6; polN = 0; eshik.s = -1; eshik.i = 0; eshik.visible = false; eshikT = 1.6; G.javob = []; Object.assign(G, NOL); }
function qator() { // bitta qatorda 1–3 mashina: "free" yo'lagi doim ochiq, u har safar ko'pi bilan ikki yo'lakka suriladi
  const f = urug(R.u + (qatorN += 1) * 9176), t = F / 34, n = SOZ.savollar ? 1 : t < 9 ? 1 : t < 24 ? (f() < .55 ? 1 : 2) : t < 42 ? (f() < .3 ? 1 : f() < .75 ? 2 : 3) : f() < .45 ? 2 : 3; free = clamp(free + tan(f, [-1, 0, 1, 1, -1, 2, -2]), 0, 3);
  const joy = [0, 1, 2, 3].filter((l) => l !== free).map((l) => [f(), l]).sort((a, b) => a[0] - b[0]).map((a) => a[1]).slice(0, n), v = rr(f, 14.5, 17.5); let oldi = 0;
  for (const l of joy) {
    let k = floor(f() * KIND.length); if (KIND[k].L > 6.5 && (n > 2 || f() < .45)) k = floor(f() * 6); if (cars.filter((c) => c.k === k).length >= KOP) k = KIND.findIndex((_, i) => cars.filter((c) => c.k === i).length < KOP); if (k < 0) continue;
    oldi += rr(f, 0, 5); cars.push({ k, l, s: G.S + 300 + oldi, x: LANES[l] + rr(f, -.25, .25), v, w: 0, y: 0, col: new Color(KIND[k].own || tan(f, RANG)), hw: KIND[k].W / 2, hl: KIND[k].L / 2, buril: t > 18 && n < 3 && KIND[k].L < 6 && f() < .22 ? rr(f, 55, 95) : 0, to: null });
  }
}
/** o: {urug, yol, vaqt, havo, savollar, kech}. urug bir xil bo'lsa — yo'l ham bir xil. */
function boshla(o = {}) {
  Object.assign(SOZ, { savollar: null }, o); oqimlar(o.urug || 0); rangla(U, SOZ.vaqt, SOZ.havo); muhit.yogin(); S0 = G.S; Object.assign(G, { mode: 'sana', t: 0, count: o.kech || 2.7, tx: G.x, lives: 3, dist: 0, near: 0, coins: 0, sakrash: 0, qochdi: 0, togri: 0 }); reja(); tozala(); sek = 4; toxta = false; if (raqib) Object.assign(raqib, { d: 0, x: 0, v: 24, nd: 0, nx: 0 }); snd.uygot();
}
function tugat() { G.mode = 'tugadi'; G.k = 0; G.pol = null; eshik.visible = false; snd.kuyni(false); snd.sirena(0); snd.ovoz('tugadi'); emit('tugadi', { secs: min(SECS, G.t), dist: Math.round(G.dist), near: Math.round(G.near), coins: G.coins, lives: G.lives, sakrash: G.sakrash, qochdi: G.qochdi, togri: G.togri, javob: G.javob }); }
const uch = (x, z, n, c) => { for (let i = 0; i < n; i += 1) uchqun.push({ x: x + rnd(-.4, .4), y: rnd(.2, .9) + G.y, z: z + rnd(-.5, .5), vx: rnd(-6, 6), vy: rnd(1, 6), vz: rnd(-4, 9), t: rnd(.25, .7), c }); };
/** Urildi: qalqon bo'lsa u sinadi, bo'lmasa bitta yurak ketadi. false — poyga tugadi. */
function urildi(tomon, sekin, z) {
  G.shake = 1; uch(G.x + tomon, z, 26, 0);
  if (G.qal) { G.qal = 0; G.inv = 1.1; snd.ovoz('qalqon'); emit('qalqon'); return true; }
  G.v *= sekin; G.nitT = 0; G.inv = 1.7; G.lives -= 1; G.combo = 0; G.comboT = 0; G.spin = -(tomon || 1) * .5; G.tx = clamp(G.x - tomon * 1.2, -5.9, 5.9); if (G.pol) G.pol.g = max(9, G.pol.g - 9);
  snd.ovoz('zarba'); emit('zarba', G.lives); if (G.lives <= 0) { tugat(); return false; } return true;
}

function haydash(dt, dr) { // dt — o'yin vaqti (sekinlashgan bo'lishi mumkin), dr — haqiqiy vaqt: rul doim tez ishlaydi
  const oyin = G.mode === 'oyin', bor = oyin || G.mode === 'sana';
  // tezlik
  const top = !bor ? 24 : G.mode === 'sana' ? 30 : SOZ.savollar ? 35 + 12 * G.nit : lerp(34, 63, (G.t / SECS) ** .8) + 21 * G.nit; G.v = damp(G.v, top, G.v < top ? (G.inv > 0 ? .9 : 1.7) + G.nit * 1.4 : 1.1, dt); G.S += G.v * dt; if (oyin) { G.t += dt; G.dist += G.v * dt; }
  if (G.nit > 0 && G.nitT > 0) { G.nitT -= dt; G.nitro = max(0, G.nitT / 2.8); if (G.nitT <= 0) G.nitro = 0; } G.nit = damp(G.nit, G.nitT > 0 && bor ? 1 : 0, 6, dt); if (G.nit < .01) G.nit = 0;
  if (oyin && !(G.nitT > 0)) G.nitro = min(1, G.nitro + dt * .035);
  // rul
  if (bor && G.hold) G.tx += G.hold * 12 * dr; if (!bor) G.tx = 1.75 + sin(G.S * .006) * .5; const lim = EDGE - (car?.hw || .95); G.tx = clamp(G.tx, -lim, lim);
  const old = G.x; G.x += clamp((G.tx - G.x) * (1 - exp(-11 * dr)), -15 * dr, 15 * dr); G.vx = damp(G.vx, (G.x - old) / max(dr, .001), 14, dr);
  if (G.inv > 0) G.inv -= dt; if (G.yer > 0) G.yer -= dt; if (G.mag > 0) G.mag -= dr; if (G.sek > 0) G.sek -= dr; if (G.spin) G.spin = abs(G.spin) < .01 ? 0 : damp(G.spin, 0, 3.4, dt); if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) { G.combo = 0; } }
  // tramplin, havo va qo'nish
  let q = -1; if (oyin && car) for (const o of tramp) { const p = G.S + car.hl - (o.s - 3.5); if (o.otdi || p < 0 || (G.y > 1.4 && p < 6)) continue; if (p > 7 + G.v * .1) { o.otdi = true; continue; } if (abs(o.x - G.x) > 1.6 + car.hw * .25) continue; q = min(1, p / 7); if (p >= 7) { o.otdi = true; q = -1; G.y = 1.3; G.vy = 6.8 + G.v * .038; G.rolN = 0; G.sakrash += 1; snd.ovoz('sakra'); emit('sakradi'); } }
  if (q >= 0) { G.y = max(G.y, 1.3 * q); G.vy = 0; G.pit = damp(G.pit, .19, 24, dt); }
  else if (G.y > 0 || G.vy > 0) {
    G.vy -= 13.5 * dt; G.y += G.vy * dt; G.pit = damp(G.pit, clamp(G.vy * .022, -.10, .19), 5, dt); if (G.rolT > 0) G.rolT = max(0, G.rolT - dt);
    if (G.y <= 0) {
      G.y = 0; G.vy = 0; G.yer = .75; G.shake = max(G.shake, .45); const yomon = G.rolT > .13, b = yomon ? 0 : 50 + 100 * G.rolN; G.rolT = 0; if (yomon) { G.v *= .72; G.shake = .9; G.combo = 0; } else { G.near += b; if (!(G.nitT > 0)) G.nitro = min(1, G.nitro + .12 + .1 * G.rolN); }
      uch(G.x, 1.6, yomon ? 20 : 9, 0); snd.ovoz(yomon ? 'zarba' : 'qondi'); emit('qondi', { b, n: G.rolN, yomon });
    }
  } else G.pit = damp(G.pit, 0, 9, dt);
  // yo'l burilishi; tunnel ichida joy almashadi
  burT -= dt; if (burT < 0) { burT = rr(R.b, 3.5, 7); bx = rr(R.b, -.00085, .00085); by = rr(R.b, -.00028, .00020); } const tz = tunelda(G.S + 60, 60) ? .45 : 1; burX = damp(burX, bx * tz, .55, dt); burY = damp(burY, by * tz * (joyHozir ? .5 : 1), .5, dt);
  for (const t of tunel) if (!t.otdi && G.S > (t.a + t.b) / 2) { t.otdi = true; joyga(t.nom); }
}
/** Havoda bosilsa mashina yonboshiga aylanadi. */
function aylan() { if (G.mode !== 'oyin' || G.y < .5 || G.rolT > 0 || G.rolN > 2) return false; G.rolT = .56; G.rolY = sign(G.vx) || 1; G.rolN += 1; snd.ovoz('aylan'); return true; }

function trafik(dt) {
  const oyin = G.mode === 'oyin', sav = SOZ.savollar;
  if (oyin || G.mode === 'sana') { const q = (G.v - 16) * dt; rel += q; F += q; const gap = lerp(56, 37, clamp(F / 1630)) * .97 * (sav ? 1.9 : 1); if (rel > gap && G.t < SECS - 2.5 && !(eshik.visible && eshik.s > G.S + 215)) { rel = 0; qator(); } }
  for (const c of cars) {
    c.s += c.v * dt; const z = G.S - c.s; // manfiy — oldinda
    if (c.buril && -z < c.buril && c.to === null) { const y = [c.l - 1, c.l + 1].filter((l) => l >= 0 && l < 4 && !cars.some((o) => o !== c && (o.l === l || o.to === l) && abs(o.s - c.s) < 24)); c.buril = 0; if (y.length) { c.to = pick(y); c.bt = .9; } }
    if (c.to !== null) { if (c.bt > 0) c.bt -= dt; else { const d = LANES[c.to] - c.x; c.x += clamp(d, -3.1 * dt, 3.1 * dt); c.w = damp(c.w, clamp(-d * .06, -.07, .07), 5, dt); if (abs(d) < .05) { c.l = c.to; c.to = null; c.w = 0; } } }
    if (c.hit) { c.x += c.hx * dt; c.y += c.hy * dt; c.hx = damp(c.hx, 0, 1.6, dt); c.hy = damp(c.hy, 0, 1.4, dt); c.v = damp(c.v, 8, .8, dt); if (abs(c.x) > 7.4) { c.x = 7.4 * sign(c.x); c.hx *= -.4; } }
    if (!oyin || !car || c.hit) continue;
    const dx = c.x - G.x, yon = abs(dx) - c.hw - car.hw, boy = abs(z) - c.hl - car.hl, tepa = G.y > KIND[c.k].H * .72 || G.yer > 0;
    if (G.inv <= 0 && !tepa && yon < -.10 && boy < -.22) {
      const orqadan = -z > c.hl; c.hit = true; c.hx = (sign(dx) || 1) * rnd(3, 5.5); c.hy = rnd(-2.4, 2.4); if (orqadan) c.v = G.v * .82 + 6;
      if (!urildi(sign(dx || 1) * min(1, abs(dx) / 2), orqadan ? .42 : .62, orqadan ? -car.hl : z * .5)) return; continue;
    }
    if (z > 0 && !c.otdi) { c.otdi = true; if (yon < 1.02 && G.v - c.v > 5 && G.inv <= 0 && !tepa) { G.combo = min(5, G.combo + 1); G.comboT = 3; const b = 30 * G.combo * (G.nit > .5 ? 2 : 1); G.near += b; if (G.pol) G.pol.g += 3.5; if (!(G.nitT > 0)) G.nitro = min(1, G.nitro + .085); snd.ovoz('yaqin', G.combo); emit('yaqin', { b, k: G.combo, x: sign(dx) }); } else if (tepa && yon < 0 && G.y > 1) { G.near += 40; emit('ustidan', 40); } }
  }
  cars = cars.filter((c) => c.s > G.S - 28);
  if (!oyin) return;
  if (G.S > coinS - 300 && G.t < SECS - 5) { const l = R.c() < .7 ? free : floor(R.c() * 4); for (let i = 0; i < 5; i += 1) tanga.push({ s: coinS + i * 6, x: LANES[l] }); coinS += rr(R.c, 95, 150); }
  if (G.S > balS - 300 && G.t < SECS - 6) { balon.push({ s: balS, x: LANES[floor(R.b() * 4)] }); balS += rr(R.b, 420, 560); }
  if (!sav && G.S > trS - 300 && G.t < SECS - 7) { const l = floor(R.t() * 4), tn = tunel.find((t) => trS > t.a - 150 && trS < t.b + 40); if (tn && tn.b + 60 > trS) trS = tn.b + 60; else { tramp.push({ s: trS, x: LANES[l] }); for (let i = 0; i < 4; i += 1) tanga.push({ s: trS + 16 + i * 8, x: LANES[l], y: 2.6 + sin((i + 1) / 5 * PI) * 1.5 }); cars = cars.filter((c) => abs(c.s - c.v * 5 - trS) > 400 || c.l !== l || c.s < G.S + 200); trS += rr(R.t, 480, 680); } }
  if (!sav && G.S > kuS - 300 && G.t < SECS - 8) { kuch.push({ s: kuS, x: LANES[floor(R.k() * 4)], k: floor(R.k() * 3) }); kuS += rr(R.k, 430, 600); }
  const H = G.y + .3, ol = (o, r = .62) => abs(o.s - G.S) < (car?.hl || 2.2) + .6 && abs(o.x - G.x) < (car?.hw || 1) + r && abs((o.y || .95) - .95 - G.y) < 1.5;
  if (G.mag > 0) for (const o of tanga) if (o.s - G.S < 34 && o.s > G.S - 3) { const k = 1 - exp(-7 * dt); o.x += (G.x - o.x) * k; o.y = lerp(o.y || .95, H + .65, k); }
  tanga = tanga.filter((o) => { if (!ol(o)) return o.s > G.S - 14; G.coins += 1; snd.ovoz('tanga', G.coins % 5); for (let i = 0; i < 3; i += 1) uchqun.push({ x: o.x, y: o.y || 1, z: 0, vx: rnd(-3, 3), vy: rnd(2, 5), vz: 0, t: .3, c: 1 }); emit('tanga', G.coins); return false; });
  balon = balon.filter((o) => { if (!ol(o)) return o.s > G.S - 14; G.nitro = min(1, G.nitro + .5); snd.ovoz('balon'); emit('balon'); return false; });
  kuch = kuch.filter((o) => { if (!ol(o, .8)) return o.s > G.S - 14; if (o.k === 0) G.mag = 8; else if (o.k === 1) G.qal = 1; else G.sek = 4.5; snd.ovoz('kuch'); uch(o.x, 0, 12, 1); emit('kuch', o.k); return false; });
  tramp = tramp.filter((o) => o.s > G.S - 20);
  politsiya(dt); if (sav) savol(dt);
}

// Politsiya: orqadan yaqinlashadi. Nitro va yaqin o'tishlar uzoqlashtiradi; yetib olsa — bitta yurak
function politsiya(dt) {
  if (!G.pol && !SOZ.savollar && polN < 2 && G.t > polT && G.t < SECS - 12) { polN += 1; G.pol = { g: 22, x: G.x, t: 13 }; snd.sirena(1); emit('politsiya', true); }
  const P = G.pol; if (!P) return; P.t -= dt; P.g = min(60, P.g - (1.9 + .4 * polN) * dt + G.nit * 13 * dt); P.x = damp(P.x, G.x, 2.4, dt); snd.sirena(clamp(1.25 - P.g / 45, .25, 1));
  const tutdi = P.g < (car?.hl || 2.2) + 3 && G.y < 1 && G.inv <= 0;
  if (tutdi) { G.pol = null; polT = G.t + 16; snd.sirena(0); emit('politsiya', false); if (!G.qal) emit('tutdi'); urildi(0, .5, 2.6); } else if (P.t <= 0 || P.g > 42) { G.pol = null; polT = G.t + 11; G.qochdi += 1; G.near += 200; snd.sirena(0); snd.ovoz('balon'); emit('politsiya', false); emit('qochdi', 200); }
}
// Savolli poyga: to'rtta yo'lak ustida to'rtta javob, to'g'risining tagidan o'tiladi
function savol(dt) {
  if (!eshik.visible) { eshikT -= dt; if (eshikT > 0 || G.t > SECS - 8.5 || eshik.i >= SOZ.savollar.length) return; const q = SOZ.savollar[eshik.i]; eshik.yoz(q.o); eshik.s = G.S + 292; eshik.q = q; eshik.visible = true; cars = cars.filter((c) => c.s < G.S + 200); emit('savol', q); return; }
  if (G.S < eshik.s) return;
  let l = 0; LANES.forEach((x, i) => { if (abs(x - G.x) < abs(LANES[l] - G.x)) l = i; }); const ok = l === eshik.q.r; eshik.visible = false; eshik.i += 1; eshikT = .9; G.javob.push([eshik.q.id, l]);
  if (ok) { G.togri += 1; G.near += 150; G.nitro = min(1, G.nitro + .35); snd.ovoz('balon'); uch(G.x, 0, 16, 1); } else { G.v *= .72; G.combo = 0; G.shake = .5; snd.ovoz('xato'); } emit('javob', { ok, l, r: eshik.q.r });
}
/** To'lgan bo'lsa nitro ishga tushadi. */
function nitro() { if (G.mode !== 'oyin' || G.nitro < 1 || G.nitT > 0) return false; G.nitT = 2.8; G.nit = max(G.nit, .02); snd.ovoz('nitro'); emit('nitro'); return true; }

// Jonli raqib: holati serverdan soniyada bir keladi, orasi silliq to'ldiriladi
let raqib = null;
async function raqibniQoy(c) { if (raqib) { scene.remove(raqib.g); raqib = null; } if (!c) return; const g = await modelOl(c); raqib = { g, d: 0, x: 0, v: 24, nd: 0, nx: 0 }; scene.add(g); }
function raqibHolat(o) { if (!raqib) return; raqib.nd = o.dist; raqib.nx = o.x; raqib.v = o.v; if (abs(raqib.d - o.dist) > 90) raqib.d = o.dist; }

// Kamera: uyda — oldidan qiyshayib aylanadi, poygada — orqadan. G.k: 0 — uy, 1 — poyga
let polK = 0; const kp = new Vector3(), kt = new Vector3(), up = new Vector3(), ut = new Vector3();
function kamera(dt, T) {
  const tik = cam.aspect < .8, uy = G.mode === 'uy' || G.mode === 'tugadi'; G.k = damp(G.k, uy ? 0 : 1, uy ? 1.6 : 2.6, dt); const k = smooth(0, 1, G.k);
  const L = car ? car.L : 4.5, H = car ? car.H : 1.3, a = -.62 + sin(T * .16) * .30, r = (tik ? 11.4 : 7.4) * (L / 4.5) ** .75; const ichT = tunelda(G.S, -2, -6);
  up.set(G.x + sin(a) * r, 1.15 + H * .5 + sin(T * .11) * .18, -cos(a) * r); ut.set(G.x, H * .42 - (tik ? 1.05 : .55), 0);
  polK = damp(polK, G.pol ? 1 : 0, 2.2, dt); kp.set(G.x * .80, min(ichT ? 5.6 : 99, (tik ? 4.1 : 3.0) + polK * .8 + max(0, H - 1.6) * .8 + G.y * .62), (tik ? 8.1 : 7.2) + L * .22 + G.nit * .7 + G.y * .35 + polK * 3.4); kt.set(G.x * .86 + G.vx * .05, 1.0 + G.y * .5, -11);
  cam.position.lerpVectors(up, kp, k); ut.lerp(kt, k); G.shake = damp(G.shake, 0, 4.5, dt); const q = G.shake * .22 + G.nit * .022 + (uy ? 0 : max(0, G.v - 45) * .00045); cam.position.x += sin(T * 71) * q; cam.position.y += sin(T * 83 + 1) * q * .7;
  cam.up.set(sin(-G.vx * .0035 * k), 1, 0); cam.lookAt(ut);
  const kerak = lerp(tik ? 44 : 50, (tik ? 74 : 60) + smooth(30, 66, G.v) * 9 + G.nit * 11 - (1 - G.vq) * 9, k); G.fov = damp(G.fov || kerak, kerak, 5, dt); if (abs(cam.fov - G.fov) > .01) { cam.fov = G.fov; cam.updateProjectionMatrix(); }
}

function chiz(dt, T) {
  const S = ((G.S % WRAP) + WRAP) % WRAP, b = floor(S / LEN); U.uS.value = S + LEN * 40; U.uBase.value = b + 40; U.uFr.value = S - b * LEN; U.uTime.value = T % 1000; U.uSpeed.value = G.v; U.uBend.value.set(burX, burY); U.uCar.value.set(G.x, 0, 1); U.uRes.value = dpr;
  const tn = tunel.find((t) => t.b > G.S - 14); muhit.tunel(tn ? G.S - tn.a : -9999, tn ? G.S - tn.b : -9998);
  const uy = G.mode === 'uy' || G.mode === 'tugadi', kech = 1 - U.uKun.value * .8, tz = (z) => tn && z < G.S - tn.a && z > G.S - tn.b; nur.boshla();
  // soyalar avval, nurlar keyin
  if (car) nur.qosh(G.x, .015, 0, car.W * (1.42 + G.y * .12), car.L * (1.22 + G.y * .05), 2, 0, 0, 0, .82 / (1 + G.y * .55));
  for (const c of cars) nur.qosh(c.x, .015, -(c.s - G.S), c.hw * 2.8, c.hl * 2.4, 2, 0, 0, 0, .78);
  for (const o of tanga) if (!o.y) nur.qosh(o.x, .015, G.S - o.s, 1, .7, 2, 0, 0, 0, .4);
  const son = new Array(KIND.length).fill(0);
  for (const c of cars) {
    const K = KIND[c.k], i = son[c.k], z = G.S - c.s; if (i >= KOP) continue; son[c.k] += 1; M.compose(P3.set(c.x, 0, z), Q.setFromAxisAngle(Yq, c.w + c.y), S3); K.m.setMatrixAt(i, M); K.m.setColorAt(i, c.col);
    if (z > 12) continue; const y = K.H > 2 ? .95 : K.H > 1.6 ? .9 : .72, w = c.hw * .74;
    for (const s of [1, -1]) { nur.qosh(c.x + s * w, y, z + c.hl + .08, .85, .6, 0, .95 * kech, .04, .07 * kech); if (c.to !== null && s === sign(LANES[c.to] - LANES[c.l]) && T % .56 < .3) nur.qosh(c.x + s * (w + .12), y, z + c.hl + .1, 1.7, 1.3, 0, 1.7, .72, .05); }
    if (kech > .4) { nur.qosh(c.x, .03, z + c.hl + 1.6, c.hw * 2.2, 4.6, 1, .30, .012, .03); if (z > -130) nur.qosh(c.x, .03, z - c.hl - 5, 3.4, 11, 1, .17, .16, .14); }
  }
  // politsiya: oq mashina, tepasida qizil-ko'k chiroq
  if (G.pol) {
    const i = KIND.findIndex((K) => K.id === 'bmw'), K = KIND[i], P = G.pol, z = P.g + .4, f = T * 7 % 2 < 1; if (son[i] < KOP) { M.compose(P3.set(P.x, 0, z), Q.setFromAxisAngle(Yq, clamp((G.x - P.x) * -.05, -.12, .12)), S3); K.m.setMatrixAt(son[i], M); K.m.setColorAt(son[i], OQ); son[i] += 1; }
    const y = clamp(1.3 - P.g / 40, .25, 1); nur.qosh(P.x - .42, K.H + .1, z, f ? 2.6 : 1, 1.4, 0, f ? 2.4 : .3, .05, .08); nur.qosh(P.x + .42, K.H + .1, z, f ? 1 : 2.6, 1.4, 0, .05, .12, f ? .3 : 2.6); nur.qosh(P.x, .03, z, 7, 9, 2, 0, 0, 0, 0);
    nur.qosh(G.x + (f ? -3 : 3), .03, 1, 11, 20, 1, f ? .55 * y : 0, 0, f ? 0 : .8 * y); for (const s of [1, -1]) nur.qosh(P.x + s * K.W * .36, .7, z - K.L / 2 - .1, 1.5, 1.1, 0, 1, .96, .85); nur.qosh(P.x, .03, z - K.L / 2 - 4, 3.6, 10, 1, .30 * kech, .28 * kech, .25 * kech);
  }
  KIND.forEach((K, i) => { K.m.count = son[i]; K.m.instanceMatrix.needsUpdate = true; if (K.m.instanceColor) K.m.instanceColor.needsUpdate = true; });
  tangaM.count = 0; for (const o of tanga) { if (tangaM.count >= 60) break; const y = o.y || .95; M.compose(P3.set(o.x, y + sin(T * 3 + o.s) * .06, G.S - o.s), Q.setFromAxisAngle(Yq, T * 3.2 + o.s * .1), S3); tangaM.setMatrixAt(tangaM.count, M); tangaM.count += 1; if (G.S - o.s > -60) nur.qosh(o.x, y, G.S - o.s, 1.9, 1.9, 0, .30 * kech, .19 * kech, .03); } tangaM.instanceMatrix.needsUpdate = true;
  balonM.count = 0; for (const o of balon) { if (balonM.count >= 6) break; M.compose(P3.set(o.x, 1.05 + sin(T * 3.4) * .1, G.S - o.s), Q.setFromAxisAngle(P3.clone().set(.3, 1, 0).normalize(), T * 2.4), S3); M.setPosition(o.x, 1.05 + sin(T * 3.4) * .1, G.S - o.s); balonM.setMatrixAt(balonM.count, M); balonM.count += 1; nur.qosh(o.x, 1.05, G.S - o.s, 3.4, 3.4, 0, .02, .34, .60); nur.qosh(o.x, .03, G.S - o.s, 3, 3, 1, .01, .22, .40); } balonM.instanceMatrix.needsUpdate = true;
  trampM.count = 0; for (const o of tramp) { if (trampM.count >= 4) break; M.makeTranslation(o.x, 0, G.S - o.s); trampM.setMatrixAt(trampM.count, M); trampM.count += 1; nur.qosh(o.x, .03, G.S - o.s + 5, 4.2, 7, 1, .34 * kech, .15 * kech, .01); } trampM.instanceMatrix.needsUpdate = true;
  kuchM.forEach((m, i) => { const o = kuch[i]; m.visible = !!o; if (!o) return; const z = G.S - o.s, r = KR[o.k]; m.position.set(o.x, 1.25 + sin(T * 3 + i) * .12, z); m.material.uniforms.uAt.value.set(o.k / 3, 0); nur.qosh(o.x, 1.2, z, 4, 4, 0, r[0] * .55, r[1] * .55, r[2] * .55); nur.qosh(o.x, .03, z, 3.2, 3.2, 1, r[0] * .3, r[1] * .3, r[2] * .3); });
  if (eshik.visible) { eshik.position.z = G.S - eshik.s; LANES.forEach((x, i) => { const r = JR[i]; nur.qosh(x, .03, G.S - eshik.s, 3.4, 9, 1, r[0] * .4, r[1] * .4, r[2] * .4); }); }
  // ko'cha chiroqlari yorug'i
  const ch = U.uChir.value, fr = S % LAMP; if (ch > .05) for (let i = uy ? -1 : 0; i < 8; i += 1) { const z = fr - i * LAMP - LAMP / 2; if (!tz(z)) for (const s of [1, -1]) if (s < 0 || joyHozir !== 3) nur.qosh(s * 6.5, 8, z, 5.4, 4.2, 0, .55 * ch, .41 * ch, .22 * ch); }
  if (car) {
    const rol = G.rolT > 0 ? G.rolY * 2 * PI * smooth(0, 1, 1 - G.rolT / .56) : 0, my = G.y + (rol ? car.H * .5 * (1 - cos(rol)) : 0), mx = G.x + (rol ? sin(rol) * car.H * .5 : 0);
    car.position.set(mx, my, 0); car.rotation.set(G.pit, -clamp(G.vx * .016, -.17, .17) + G.spin * sin(G.inv * 9) * .5, -rol, 'YXZ'); car.body.rotation.set((uy ? 0 : -.006) - G.nit * .012, 0, clamp(G.vx * .0042, -.05, .05)); car.body.position.y = sin(T * 23) * .003 * (G.v / 30);
    gildir(car, G.S, G.vx);
    car.visible = !(G.inv > 0 && G.mode === 'oyin' && T % .16 < .055); car.mat.uniforms.uTorm.value = G.mode === 'oyin' && G.v > 0 && G.inv > 1.1 ? 1.5 : .75;
    const zl = car.L / 2, y = (car.H > 2 ? 1 : car.H > 1.6 ? .95 : .74) + G.y; if (!rol) for (const s of [1, -1]) { nur.qosh(G.x + s * car.W * .36, y, zl + .1, .8, .5, 0, .8 * kech, .03, .06 * kech); if (uy) nur.qosh(G.x + s * car.W * .37, y * .9, -zl - .06, 1.5, 1.1, 0, .85 * kech, .82 * kech, .72 * kech); }
    if (kech > .4 && !G.y) nur.qosh(G.x, .03, zl + 1.5, car.W * 1.1, 4, 1, .26, .01, .03);
    if (G.nit > .05) for (const s of [1, -1]) { const f = .8 + random() * .4; nur.qosh(G.x + s * .42, .38 + G.y, zl + .35, .75 * f, .6 * f, 0, .25 * G.nit, .9 * G.nit, 1.7 * G.nit); nur.qosh(G.x + s * .42, .38 + G.y, zl + .95, .5 * f, .42, 0, .55 * G.nit, .3 * G.nit, 1.5 * G.nit); nur.qosh(G.x + s * .42, .03, zl + 2, 1.4, 4.4, 1, .03 * G.nit, .16 * G.nit, .5 * G.nit); }
    if (!uy && G.mag > 0) for (let i = 0; i < 3; i += 1) { const r = (T * .9 + i / 3) % 1, q = min(1, G.mag) * (1 - r); nur.qosh(G.x, .04, 0, 3 + (1 - r) * 9, 4 + (1 - r) * 9, 1, .30 * q, .03 * q, .06 * q); }
    qalqonM.visible = !uy && !!G.qal; if (qalqonM.visible) { qalqonM.position.set(G.x, G.y + car.H * .45, 0); qalqonM.scale.set(car.W * .78, car.H * .95, car.L * .66); }
  }
  if (raqib) { raqib.g.visible = !uy; if (!uy) { const r = raqib; r.nd += r.v * dt; r.d = damp(r.d + r.v * dt, r.nd, 1.8, dt); r.x = damp(r.x, r.nx, 3.5, dt); const z = G.S - S0 - r.d; r.g.position.set(r.x, 0, z); r.g.visible = z > -330 && z < 14; gildir(r.g, S0 + r.d, 0); if (r.g.visible) { nur.qosh(r.x, .015, z, r.g.W * 1.42, r.g.L * 1.22, 2, 0, 0, 0, .8); nur.qosh(r.x, r.g.H + .9 + sin(T * 4) * .12, z, .9, .9, 0, .05, 1.1, .8); for (const s of [1, -1]) nur.qosh(r.x + s * r.g.W * .36, .74, z + r.g.L / 2 + .1, .85, .55, 0, .9, .03, .06); } } }
  uchqun = uchqun.filter((u) => { u.t -= dt; u.vy -= 14 * dt; u.x += u.vx * dt; u.y = max(.05, u.y + u.vy * dt); u.z += u.vz * dt; if (u.t > 0) { const k = min(1, u.t * 4); if (u.c) nur.qosh(u.x, u.y, u.z, .5, .5, 0, 1.2 * k, .8 * k, .15 * k); else nur.qosh(u.x, u.y, u.z, .34, .34, 0, 2 * k, 1.1 * k, .35 * k); } return u.t > 0; });
  nur.tugat();
  // yo'l ko'rsatkichi (savolli poygada va tunnelda yo'q)
  if (koprik.s < G.S - 20 || koprik.s > G.S + 900) { koprik.s = G.S + rnd(430, 620); koprik.t.forEach((m) => { const i = floor(random() * 6); m.material.uniforms.uAt.value.set((i % 2) * .5, 1 - (floor(i / 2) + 1) / 3); }); } koprik.position.z = G.S - koprik.s; koprik.visible = koprik.s - G.S < 360 && !SOZ.savollar && !tunelda(koprik.s, 25, 25);
  R3.render(scene, cam);
}
const gildir = (g, S, vx) => { for (const w of g.wheels) { if (w.front) w.h.rotation.y = -clamp(vx * .02, -.22, .22); if (w.turn) w.k.rotation.x = -((S / w.r) % (2 * PI)); } };

let old = 0, hisob = 0, kadr = 0, T = 0, raf = 0;
function olcham() { const w = R3.domElement.clientWidth || innerWidth, h = R3.domElement.clientHeight || innerHeight; R3.setPixelRatio(dpr); R3.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
function qadam(dt) {
  if (G.mode === 'sana') { G.count -= dt; const n = Math.ceil(G.count / .9); if (n !== sek && n >= 0 && n < 4) { sek = n; if (n > 0) snd.ovoz('sana'); emit('sana', n); if (n === 0) { G.mode = 'oyin'; G.t = 0; snd.ovoz('ketdik'); snd.kuyni(true); } } }
  G.vq = damp(G.vq, G.sek > 0 && G.mode === 'oyin' ? .5 : 1, 8, dt); const d = dt * G.vq; haydash(d, dt); trafik(d); if (G.mode === 'oyin' && G.t >= SECS) { G.t = SECS; tugat(); }
}
function davra(now) {
  raf = requestAnimationFrame(davra); const ms = now - old; old = now; if (toxta) return; let dt = min(.1, ms / 1000); T += dt; const d0 = dt;
  while (dt > 1e-5) { const h = min(dt, 1 / 60); qadam(h); dt -= h; } kamera(d0, T); chiz(d0, T); snd.motor(G.v * (.7 + .3 * G.vq), G.nit, G.mode === 'oyin' || G.mode === 'sana'); emit('kadr', G);
  // telefon sekin bo'lsa — aniqligi asta pasayadi
  hisob += min(ms, 100); kadr += 1; if (kadr >= 45) { const o = hisob / kadr; hisob = kadr = 0; if (o > 25 && dpr > .85 && !document.hidden) { dpr = max(.85, dpr * .84); olcham(); } }
}

globalThis.Poyga = {
  SECS, on: (n, f) => { (quloq[n] ||= []).push(f); },
  async ochil(canvas, c, o) {
    R3 = new WebGLRenderer({ canvas, antialias: (globalThis.devicePixelRatio || 1) < 2, powerPreference: 'high-performance', alpha: false }); dpr = min(globalThis.devicePixelRatio || 1, 2); scene = new Scene(); cam = new PerspectiveCamera(50, 1, .15, 700);
    try { await Promise.race([Promise.all([document.fonts.load(`800 60px ${SHRIFT}`), document.fonts.load(`700 60px ${SHRIFT}`)]), new Promise((r) => { setTimeout(r, 1500); })]); } catch { /* shrift kelmasa ham bo'ladi */ }
    shahar(); manzara(o); olcham(); new ResizeObserver(olcham).observe(canvas); await Promise.all([mashina(c), yoldagilar()]); tayyor = true; old = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(davra);
  },
  mashina: (c) => mashina(c).catch(() => { carOy = null; }), tayyor: () => tayyor, holat: G, cars: () => cars, narsa: () => ({ tanga, balon, tramp, kuch, eshik, tunel, joy: joyHozir, S0 }), manzara, soz: SOZ,
  boshla, nitro, aylan, bos: () => (G.y > .5 ? aylan() : nitro()), uyga() { Object.assign(G, NOL, { mode: 'uy' }); cars = []; tanga = []; balon = []; tramp = []; kuch = []; eshik.visible = false; SOZ.savollar = null; snd.kuyni(false); snd.sirena(0); raqibniQoy(null); manzara(); }, tashla() { if (G.mode === 'oyin' || G.mode === 'sana') { this.uyga(); toxta = false; snd.uygot(); } },
  sur: (x) => { G.tx = clamp(x, -5.95, 5.95); }, yolak(d) { let i = 0; LANES.forEach((l, k) => { if (abs(l - G.tx) < abs(LANES[i] - G.tx)) i = k; }); G.tx = LANES[clamp(i + d, 0, 3)]; }, ushla: (d) => { G.hold = d; },
  toxta(v) { toxta = v; if (v) snd.uxlat(); else { old = performance.now(); snd.uygot(); } }, toxtagan: () => toxta, tovush: (v) => snd.yoq(v), LANES, raqib: raqibniQoy, raqibHolat,
};
globalThis.dispatchEvent(new Event('poyga'));
