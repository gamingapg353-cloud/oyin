// Neon mini poyga (Telegram mini app): 60 soniya, 4 qatorli tungi yo'l. py/build_mini.mjs yig'adi -> miniapp/poyga.js
// Mashina doim z = 0 da turadi, dunyo unga qarab suriladi: yo'ldagi joy s (metr), ekrandagi z = -(s - S).
// Yo'lning burilishi va balandligi shaderda egiladi (uBend), shuning uchun hisob-kitob to'g'ri yo'ldagidek oddiy.
import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CustomBlending, CylinderGeometry, DoubleSide, DynamicDrawUsage, Group, InstancedBufferAttribute,
  InstancedBufferGeometry, InstancedMesh, LineSegments, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';
import * as snd from './mini_ovoz.js';

const { PI, sin, cos, abs, min, max, exp, floor, hypot, random, sign } = Math;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - exp(-k * dt));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rnd = (a, b) => a + (b - a) * random(), pick = (a) => a[floor(random() * a.length)];

const SECS = 60, LANE = 3.5, LANES = [-5.25, -1.75, 1.75, 5.25], EDGE = 6.95, LEN = 26, LAMP = 34, WRAP = LEN * LAMP * 4; // WRAP — ranglar shu masofada takrorlanadi
const v1 = (value) => ({ value });
const U = { uS: v1(0), uBase: v1(0), uFr: v1(0), uBend: v1(new Vector2()), uTime: v1(0), uCar: v1(new Vector3(0, 0, 1)), uSpeed: v1(0), uRes: v1(1) };

// --------------------------------------------------------------------------- //
//  Shaderlar: shahar ranglari bitta joyda — binolar, ho'l yo'l va mashina bo'yog'idagi aks bir xil manzaradan olinadi
// --------------------------------------------------------------------------- //
const BASE = /* glsl */`
precision highp float;
uniform float uS, uTime, uSpeed; uniform vec2 uBend; uniform vec3 uCar;
const float LEN = 26., LAMP = 34., WALL = 15.;
float h1(float n){ return fract(sin(mod(n, 3571.) * 12.9898 + 1.7) * 43758.5453); }
float bandlik(vec3 w){ return max(0., -w.z); }
vec3 egil(vec3 w){ float d = max(0., -w.z - 4.); return w + vec3(uBend.x * d * d, uBend.y * d * d, 0.); }
vec3 pal(float h){ return h < .27 ? vec3(1., .10, .40) : h < .52 ? vec3(.04, .72, 1.) : h < .70 ? vec3(.42, .20, 1.) : h < .88 ? vec3(1., .52, .07) : vec3(.10, .95, .62); }
float hgt(float k){ float a = h1(k + 1.3); return 15. + 58. * a * a + 8. * h1(k + 7.9); }
vec3 osmon(vec3 d){ float y = max(d.y, 0.); vec3 c = mix(vec3(.105, .050, .175), vec3(.008, .013, .045), smoothstep(0., .5, y)); return c + vec3(.62, .13, .34) * .26 * exp(-y * 8.) + vec3(.9, .35, .2) * .10 * exp(-y * 26.); }
vec3 tuman(vec3 c, vec3 w){ vec3 d = w - cameraPosition; float L = length(d); return mix(c, osmon(vec3(0., max(0., d.y / L) * .6 + .015, 0.)), 1. - exp(-pow(L * .0056, 1.55))); }
vec3 devor(float side, float y, float s, vec3 d){
  float id = floor(s / LEN), k = id * 2. + side, q = (s - id * LEN) / LEN, H = hgt(k), chet = smoothstep(0., .06, q) * smoothstep(1., .94, q);
  vec3 w = vec3(.012, .012, .024) + mix(vec3(1., .60, .28), vec3(.42, .62, 1.), step(.6, h1(k + 3.1))) * .085 * (.4 + h1(k + 5.3));
  w += pal(h1(k + .7)) * exp(-pow((y - 3.7) / .9, 2.)) * 1.5 * chet + vec3(1., .74, .46) * .34 * smoothstep(3.4, 2.6, y) * chet;
  w += pal(h1(k + 9.1)) * exp(-pow((q - .5) * LEN / 1.3, 2.)) * smoothstep(5.4, 6.2, y) * smoothstep(12.8, 12., y) * step(.42, h1(k + 2.2)) * 1.7;
  w += pal(h1(k + .7)) * exp(-pow((y - H + .5) / .5, 2.)) * step(.45, h1(k + 4.4)) * 1.2;
  return mix(osmon(d), w, smoothstep(H + 1.2, H - 1.2, y));
}
float chiroq(float z){ return mod(uS - z, LAMP) - LAMP * .5; }
vec3 atrof(vec3 p, vec3 r, float yol){
  vec3 c = osmon(r); float X = r.x > 0. ? WALL : -WALL, t = (X - p.x) / (abs(r.x) < 1e-3 ? 1e-3 : r.x);
  if (t > 0. && t < 240.) { float y = p.y + r.y * t; c = y < 0. ? vec3(.018, .017, .03) : mix(devor(step(0., r.x), y, uS - (p.z + r.z * t), r), c, smoothstep(70., 240., t)); }
  if (r.y > .02) { float u = (8. - p.y) / r.y; if (u < 90.) { vec3 q = p + r * u; float a = chiroq(q.z), b = abs(q.x) - 6.4; c += vec3(1., .80, .52) * mix(7., 1.5, yol) * exp(-(a * a * mix(.5, .020, yol) + b * b * mix(.55, .30, yol))) * smoothstep(90., 20., u); } }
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
  float s = uS - vW.z, x = vW.x, ax = abs(x), dist = length(vW - cameraPosition), yaqin = smoothstep(90., 12., dist);
  float katta = shov(vec2(x * .55, s * .16)), mayda = shov(vec2(x * 9., s * 9.)), yolka = step(8.35, ax);
  vec3 V = normalize(vW - cameraPosition); float hol = mix(.5, 1., smoothstep(.36, .62, katta));
  vec3 N = normalize(vec3((shov(vec2(x * 3., s * 1.1)) - .5) * .055 + (mayda - .5) * .075 * yaqin, 1., (shov(vec2(x * 2.3 + 9., s * 1.4)) - .5) * .085 + (shov(vec2(x * 11., s * 6.)) - .5) * .10 * yaqin));
  vec3 R = reflect(V, N); R.y = abs(R.y); float fr = .05 + .95 * pow(1. - clamp(dot(-V, N), 0., 1.), 4.);
  vec3 asos = mix(vec3(.022, .022, .030), vec3(.034, .034, .044), mayda * yaqin + (1. - yaqin) * .5);
  float bet = 0.;
  if (yolka < .5) {
    float bo = mod(s, 12.), uz = smoothstep(0., .25 + fwidth(s), bo) * smoothstep(4.2 + fwidth(s), 4., bo);
    bet = (chiz(ax, 3.5, .075) + chiz(ax, 0., .075)) * uz + chiz(ax, 7.35, .09); bet *= .55 + .45 * shov(vec2(x * 14., s * 5.));
  } else { float g = max(chiz(fract(s / 1.6) - .5, 0., .012), chiz(fract(ax / 1.2) - .5, 0., .014)) * yaqin; asos = vec3(.045, .042, .058) * (1. - g * .5); hol *= .55; }
  float a = chiroq(vW.z); vec3 nur = vec3(.055, .045, .085) + vec3(1., .78, .50) * 1.25 * exp(-(a * a * .011 + pow(ax - 5.6, 2.) * .035));
  float dz = -vW.z - 1.9, fx = x - uCar.x, kon = 1.15 + max(dz, 0.) * .17; nur += vec3(1., .95, .86) * 2.6 * uCar.z * smoothstep(0., 4., dz) * exp(-dz * .045) * exp(-fx * fx / (kon * kon));
  vec3 c = (asos + bet * vec3(.62)) * nur + atrof(vec3(x, 0., vW.z), R, 1.) * fr * hol * mix(1., .55, bet);
  float k = floor(s / LEN) * 2. + step(0., x), q = fract(s / LEN); vec3 rang = pal(h1(k + .7));
  c += rang * asos * 9. * smoothstep(7., 15., ax) * smoothstep(0., .1, q) * smoothstep(1., .9, q);
  c += mix(vec3(1., .10, .40), vec3(.04, .72, 1.), step(0., x)) * (chiz(ax, 8.42, .07) * 2.2 + exp(-pow((ax - 8.42) * 1.9, 2.)) * .13);
  ${OXIR}
}`,
});

const BINO_V = /* glsl */`
attribute vec3 aI; uniform float uBase, uFr; varying vec3 vB, vN, vQ; varying float vK, vH, vR;
void main(){ float id = uBase + aI.x, k = id * 2. + aI.y + aI.z * 601.; vK = k; vR = aI.z; float H = aI.z > .5 ? hgt(k) * 1.5 + 26. : hgt(k); vH = H;
  float sd = aI.y * 2. - 1., w = aI.z > .5 ? 24. : 14., x = sd * (WALL + w * .5 + aI.z * 25.), L = aI.z > .5 ? 20. : LEN - .9 - 2.4 * step(.7, h1(k + 6.6));
  vec3 p = vec3(x + position.x * w, position.y * H, uFr - aI.x * LEN - LEN * .5 + position.z * L); vN = normal; vQ = vec3(p.x, p.y, id * LEN + LEN * .5 - position.z * L);
  vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }`;
const BINO_F = /* glsl */`
varying vec3 vB, vN, vQ; varying float vK, vH, vR;
float qut(float f, float a, float b, float w){ return smoothstep(a - w, a + w, f) * smoothstep(b + w, b - w, f); }
void main(){
  vec3 c = vec3(.012, .012, .02); float k = vK, y = vQ.y, yon = abs(vN.x), a = yon > .5 ? vQ.z : vQ.x + 40.; vec3 V = normalize(vB - cameraPosition), rang = pal(h1(k + .7));
  if (vN.y < .5) {
    float st = h1(k + 11.); vec2 cs = st < .4 ? vec2(2.17, 3.3) : st < .75 ? vec2(3.71, 3.3) : vec2(1.3, 3.3); vec2 g = vec2(a, y - 4.9) / cs, id = floor(g), f = g - id, fw = max(fwidth(g), vec2(1e-4)); float uz = smoothstep(.30, 1.1, max(fw.x, fw.y));
    vec2 b = st < .75 ? vec2(.14, .24) : vec2(.10, .10); float win = qut(f.x, b.x, 1. - b.x * .8, fw.x) * qut(f.y, b.y, .86, fw.y); float r = h1(id.x * 7. + id.y * 131. + k * 17.), lit = step(mix(.52, .74, st), r);
    vec3 wc = mix(vec3(1., .62, .30), vec3(.46, .68, 1.), step(.66, h1(id.x * 3. + id.y * 57. + k)));
    vec3 past = mix(vec3(.030, .028, .046), vec3(.055, .046, .062), h1(k + 21.)); past *= .6 + .7 * exp(-y * .05);
    c = past * (.55 + .45 * yon) + rang * .05 * exp(-y * .13);
    vec3 ichi = wc * (.28 + .95 * r * r) * (.72 + .28 * smoothstep(.2, .8, f.y)); float parda = step(.8, h1(r * 91.)) * step(f.x, .5);
    c = mix(c, lit > .5 ? ichi * (1. - parda * .55) : vec3(.010, .013, .026) + osmon(reflect(V, vN)) * .45, win * (1. - uz)); c += wc * .11 * uz * (1. - st * .4) * step(4.9, y) * step(y, vH - 1.);
    if (y < 4.6 && vR < .5) {
      float u = a / 6.5, d = floor(u), q = u - d, e = fwidth(u) + 1e-4, h = h1(d * 5. + k * 3.); vec3 vit = pal(h1(d + k)); float oyna = qut(q, .05, .95, e) * qut(y, .5, 3.0, .04);
      vec3 ich = mix(vec3(1., .60, .27), vit, step(.66, h) * .75) * (.10 + .34 * h) * (.80 + .20 * step(.07, fract(q * 3.))) * (.45 + .55 * smoothstep(.3, 2.8, y)) * (.75 + .5 * h1(floor(q * 7.) + d * 3.)); if (h < .16) ich = vec3(.06, .065, .08) * (.7 + .3 * step(.5, fract(y * 7.)));
      c = mix(vec3(.02, .018, .028), ich, oyna); c = mix(c, vit * vit * (.80 + .12 * sin(uTime * 2. + d * 2.)), qut(y, 3.28, 4.12, .05) * qut(q, .03, .97, e) * step(.16, h)); c += vit * .10 * exp(-abs(y - 3.7) * 1.6);
    }
    c += rang * smoothstep(.34, .10, abs(y - vH + .7)) * step(.45, h1(k + 4.4)) * 1.7;
    if (vR < .5 && h1(k + 31.) > .62) { float t = abs(fract(a / LEN) - .06); c += rang * smoothstep(.007, .003, t) * step(4.9, y) * 1.5; }
    float lamp = chiroq(vB.z); c += vec3(1., .78, .5) * past * 2.6 * exp(-lamp * lamp * .012) * exp(-pow((y - 5.) * .22, 2.)) * yon * (1. - vR);
  }
  ${OXIR}
}`;

const CHIROQ_V = 'attribute vec3 aI; attribute float aE; uniform float uFr; varying vec3 vB; varying float vE; varying vec3 vN; void main(){ float sd = aI.y * 2. - 1.; float fr = mod(uS, LAMP); vec3 p = vec3(sd * (8.95 + position.x), position.y, fr - aI.x * LAMP - LAMP * .5 + position.z); vE = aE; vN = normal; vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }';
const CHIROQ_F = `varying vec3 vB, vN; varying float vE; void main(){ vec3 c = vec3(.05, .05, .065) * (.6 + .4 * vN.y) + vec3(1., .82, .56) * vE * 5.; ${OXIR} }`;

const LAVHA_V = 'attribute vec3 aI; uniform float uBase, uFr; varying vec3 vB; varying vec2 vU; varying float vG; void main(){ float id = uBase + aI.x, k = id * 2. + aI.y, sd = aI.y * 2. - 1.; float bor = step(.42, h1(k + 2.2)); vec3 p = vec3(sd * (WALL - 1.35) + position.x * 1.9, 9.1 + position.y * 7., uFr - aI.x * LEN - LEN * .5 + position.z) * bor; float n = floor(h1(k + 9.1) * 4.99); float t = n < 1.35 ? 0. : 0.; float ch = floor(h1(k + 41.) * 1.999); vec3 c = pal(h1(k + 9.1)); float r = c.x > .9 && c.y < .2 ? 0. : c.z > .9 && c.x < .1 ? 1. : c.z > .9 ? 2. : c.x > .9 ? 3. : 4.; vG = 1.; vU = vec2((r * 2. + ch + uv.x) / 10., uv.y); vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }';
const LAVHA_F = `uniform sampler2D uTex; varying vec3 vB; varying vec2 vU; varying float vG; void main(){ vec3 t = texture2D(uTex, vU).rgb; vec3 c = t * t * 2.6; ${OXIR} }`;

const AVTO_V = /* glsl */`
attribute vec4 aC, aP; uniform vec3 uPaint; varying vec3 vB, vW, vN, vC; varying vec4 vP;
void main(){
  mat4 m = modelMatrix;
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
uniform float uTorm; varying vec3 vB, vW, vN, vC; varying vec4 vP;
void main(){
  vec3 N = normalize(vN), V = normalize(vB - cameraPosition); if (dot(N, V) > 0.) N = -N; vec3 R = reflect(V, N); float nv = clamp(-dot(N, V), 0., 1.), metal = clamp(vP.w, 0., 1.), silliq = 1. - vP.z;
  vec3 e = atrof(vW, R, 0.); float a = chiroq(vW.z), tepa = exp(-a * a * .010);
  vec3 yon = devor(step(0., N.x), 3.4, uS - vW.z, vec3(0., .1, -1.)) * abs(N.x);
  vec3 nur = mix(vec3(.030, .028, .045), vec3(.150, .135, .215), N.y * .5 + .5) + yon * .26 + vec3(1., .80, .54) * (.10 + .75 * tepa) * max(N.y, 0.) + vec3(.55, .60, .80) * .16 * max(0., dot(N, normalize(cameraPosition - vW)));
  float F0 = mix(.045, 1., metal * (1. - vP.x)), F = F0 + (1. - F0) * pow(1. - nv, 4.5);
  vec3 c = vC * nur * (1. - metal * .55) * 1.25 + e * mix(vec3(1.), vC * 1.6, metal * (1. - vP.x)) * F * silliq * silliq * 1.35 + e * vC * vP.x * .35 * silliq;
  c += vC * vP.y * (vP.w < -.5 ? uTorm : 1.);
  ${OXIR}
}`;

// Yorug'lik dog'lari va soyalar: hammasi bitta chizishda. aCol.a = 0 — nur qo'shadi, 1 — qoraytiradi
const NUR_V = 'attribute vec3 aAt; attribute vec3 aSz; attribute vec4 aCol; varying vec2 vU; varying vec4 vC; varying float vT; void main(){ vU = uv * 2. - 1.; vC = aCol; vT = aSz.z; vec3 p = aAt; vec4 q; if (aSz.z > .5) { p += vec3(position.x * aSz.x, 0., -position.y * aSz.y); q = viewMatrix * vec4(egil(p), 1.); } else { q = viewMatrix * vec4(egil(p), 1.); q.xy += position.xy * aSz.xy; } float L = length(q.xyz); vC.rgb *= exp(-pow(L * .0056, 1.55)); gl_Position = projectionMatrix * q; }';
const NUR_F = 'varying vec2 vU; varying vec4 vC; varying float vT; void main(){ float r = dot(vU, vU); if (r > 1.) discard; float k = pow(1. - sqrt(r), 2.); if (vT > 1.5) k = smoothstep(1., .35, r); gl_FragColor = vec4(vC.rgb * k, vC.a * k); }';

const YOMGIR_V = 'attribute vec4 aR; varying float vA; void main(){ float v = 9. + uSpeed; vec3 p = vec3((aR.x - .5) * 26., mod(aR.y * 11. - uTime * 11., 11.), -mod(aR.z * 60. - uS * 1.25, 60.) + 8.); vA = aR.w > .5 ? 0. : .20; p.z -= (aR.w > .5 ? 1. : 0.) * (.25 + uSpeed * .022); p.y += (aR.w > .5 ? 1. : 0.) * .42; gl_Position = projectionMatrix * viewMatrix * vec4(egil(p), 1.); }';

// --------------------------------------------------------------------------- //
//  Tayyor shakllar
// --------------------------------------------------------------------------- //
async function ochish(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const raw = new Uint8Array(await r.arrayBuffer()), d = raw[0] === 0x1f && raw[1] === 0x8b ? gunzipSync(raw) : raw; // server o'zi ochib yuborgan bo'lishi ham mumkin
  const n = new DataView(d.buffer, d.byteOffset).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(d.subarray(4, 4 + n))), pad = (k) => k + ((4 - (k % 4)) % 4); let at = d.byteOffset + 4 + n;
  const buf = at % 4 ? d.slice().buffer : d.buffer; if (buf !== d.buffer) at = 4 + n;
  const ol = (A, len) => { const a = new A(buf, at, len); at += pad(a.byteLength); return a; };
  head.parts = head.parts.map((p) => {
    const q = ol(Uint16Array, p.n * 3), pos = new Float32Array(p.n * 3); for (let i = 0; i < pos.length; i += 1) pos[i] = p.lo[i % 3] + q[i] / 65535 * p.size[i % 3];
    const g = new BufferGeometry(), B = BufferAttribute;
    g.setAttribute('position', new B(pos, 3)); g.setAttribute('normal', new B(ol(Int8Array, p.n * 4), 4, true)); g.setAttribute('aC', new B(ol(Uint8Array, p.n * 4), 4, true)); g.setAttribute('aP', new B(ol(Uint8Array, p.n * 4), 4, true)); g.setIndex(new B(ol(Uint16Array, p.i), 1));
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
const nusxa = (src, inst) => { const g = new InstancedBufferGeometry(); g.index = src.index; for (const k of ['position', 'normal', 'uv']) if (src.attributes[k]) g.setAttribute(k, src.attributes[k]); g.setAttribute('aI', new InstancedBufferAttribute(new Float32Array(inst), 3)); g.instanceCount = inst.length / 3; return g; };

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
let R3, scene, cam, dpr = 1, papka = './avto/', car = null, carOy = null, KIND = [], nur, tangaM, balonM, oqim = [], koprik, tayyor = false;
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
    fragmentShader: 'varying vec3 vD; void main(){ vec3 d = normalize(vD), c = osmon(d); vec3 o = normalize(vec3(.34, .30, -1.)); float m = dot(d, o); c += vec3(1., .93, .82) * (smoothstep(.99955, .99965, m) * .9 + .16 * pow(max(m, 0.), 700.) + .05 * pow(max(m, 0.), 60.)); vec2 g = d.xy / max(.2, abs(d.z)) * 90.; float y = h1(floor(g.x) * 37. + floor(g.y) * 113.); c += vec3(.7, .8, 1.) * step(.986, y) * smoothstep(.45, .0, length(fract(g) - .5)) * smoothstep(.12, .5, d.y) * .5; gl_FragColor = vec4(yakun(c), 1.); }', depthWrite: false }));
  osm.renderOrder = -1;
  // yo'l ustidagi ko'rsatkich: bittasi, o'tib ketgach yana oldinga qo'yiladi
  koprik = new Group(); koprik.s = 380; koprik.n = 0; const temir = boya(new BoxGeometry(1, 1, 1), [.10, .10, .13], 0, .5, .6); const avm = avtoMat(false, '#ffffff');
  for (const [w, h, l, x, y] of [[.3, 7.2, .3, -8.7, 3.6], [.3, 7.2, .3, 8.7, 3.6], [17.7, .3, .3, 0, 7.1], [17.7, .3, .3, 0, 6.0]]) { const m = new Mesh(temir, avm); m.scale.set(w, h, l); m.position.set(x, y, 0); m.frustumCulled = false; koprik.add(m); }
  const tx = taxta(); koprik.t = [-1, 1].map((s) => { const m = new Mesh(new PlaneGeometry(5.6, 2.8), mat({ vertexShader: 'uniform vec2 uAt; varying vec2 vU; varying vec3 vB; void main(){ vU = uv * vec2(.5, 1. / 3.) + uAt; vB = egil((modelMatrix * vec4(position, 1.)).xyz); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }', fragmentShader: `uniform sampler2D uTex; varying vec2 vU; varying vec3 vB; void main(){ vec3 t = texture2D(uTex, vU).rgb, c = t * t * .85; ${OXIR} }`, uniforms: { uTex: v1(tx), uAt: v1(new Vector2()) } })); m.position.set(s * 3.6, 6.6, .3); m.frustumCulled = false; koprik.add(m); return m; });
  scene.add(koprik);
  // yomg'ir
  const n = innerWidth < 700 ? 170 : 260, a = new Float32Array(n * 8); for (let i = 0; i < n; i += 1) { const r = [random(), random(), random()]; a.set([...r, 0, ...r, 1], i * 8); }
  const yg = new BufferGeometry(); yg.setAttribute('position', new BufferAttribute(new Float32Array(n * 6), 3)); yg.setAttribute('aR', new BufferAttribute(a, 4)); const ym = new LineSegments(yg, mat({ vertexShader: YOMGIR_V, fragmentShader: 'varying float vA; void main(){ gl_FragColor = vec4(vec3(.62, .70, 1.) * vA, vA); }', transparent: true, depthWrite: false, blending: AdditiveBlending })); ym.frustumCulled = false; ym.renderOrder = 5; scene.add(ym);
  // nurlar
  const N = 150, g = new InstancedBufferGeometry(), pl = new PlaneGeometry(1, 1); g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv);
  const at = ['aAt', 'aSz', 'aCol'].map((k, i) => { const b = new InstancedBufferAttribute(new Float32Array(N * (i === 2 ? 4 : 3)), i === 2 ? 4 : 3); b.setUsage(DynamicDrawUsage); g.setAttribute(k, b); return b; });
  const m = add(g, mat({ vertexShader: NUR_V, fragmentShader: NUR_F, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor })); m.renderOrder = 3;
  nur = { n: 0, boshla() { this.n = 0; }, qosh(x, y, z, w, h, t, r, gg, b, a = 0) { if (this.n >= N) return; const i = this.n; at[0].setXYZ(i, x, y, z); at[1].setXYZ(i, w, h, t); at[2].setXYZW(i, r, gg, b, a); this.n += 1; }, tugat() { g.instanceCount = this.n; for (const b of at) b.needsUpdate = true; } };
  // tanga va nitro balonlari
  const tg = boya(new CylinderGeometry(.44, .44, .10, 22).rotateX(PI / 2), [1, .66, .12], .5, .16, .95); tangaM = new InstancedMesh(tg, avtoMat(true, '#ffffff'), 60);
  const bl = boya(new CylinderGeometry(.26, .26, .95, 16), [.05, .72, 1], 2.4, .2, 0); balonM = new InstancedMesh(bl, avtoMat(true, '#ffffff'), 6);
  for (const x of [tangaM, balonM]) { x.frustumCulled = false; x.count = 0; scene.add(x); }
}
const avtoMat = (inst, c) => mat({ vertexShader: AVTO_V, fragmentShader: AVTO_F, side: DoubleSide, uniforms: { uPaint: v1(new Color(c)), uTorm: v1(.75) } });

// Yo'ldagi mashinalar: turi bo'yicha bittadan chizish
const RANG = ['#f1f3f5', '#f1f3f5', '#e4e7ea', '#c2c8cf', '#8b929b', '#2a2d33', '#14161a', '#7f1d1d', '#1e3a5f', '#d9c9a3'], KOP = 7;
async function yoldagilar() {
  const d = await ochish(`${papka}oqim.bin`);
  KIND = d.parts.map((p) => { const m = new InstancedMesh(p.g, avtoMat(true, '#ffffff'), KOP); m.frustumCulled = false; m.count = 0; for (let i = 0; i < KOP; i += 1) m.setColorAt(i, new Color('#ffffff')); scene.add(m); return { id: p.id, L: p.o[0], W: p.o[1], H: p.o[2], own: p.id === 'taxi' ? '#e8b51c' : null, m }; });
}

/** O'yinchining mashinasi: id/style bo'yicha haqiqiy modeli, rangi saytdagidek. */
async function mashina(c) {
  const id = MODEL.includes(c.id) ? c.id : TUR[c.style] || 'bmw', key = `${id}|${c.color}`; if (carOy === key) return; carOy = key;
  const d = await ochish(`${papka}${id}.bin`); if (carOy !== key) return;
  const g = new Group(), body = new Group(), m = avtoMat(false, c.color || d.color); g.add(body);
  g.wheels = []; for (const p of d.parts) {
    if (!p.w) { const b = new Mesh(p.g, m); b.frustumCulled = false; body.add(b); continue; }
    for (const s of [1, -1]) { const h = new Group(), k = new Mesh(p.g, m); h.position.set(s * p.w[0], p.w[1], p.w[2]); h.scale.x = s; k.frustumCulled = false; h.add(k); g.add(h); g.wheels.push({ h, k, r: p.w[3], turn: p.turn, front: p.front }); }
  }
  const pg = boya(new PlaneGeometry(.52, .112), [.85, .86, .88], .12, .5, 0); d.plate.forEach(([y, z, tilt], i) => { const t = new Mesh(pg, m); t.position.set(0, y, z); t.rotation.set(i ? -tilt : tilt, i ? 0 : PI, 0, 'YXZ'); t.frustumCulled = false; body.add(t); });
  if (car) { scene.remove(car); car.traverse((o) => { o.geometry?.dispose(); }); }
  car = g; car.body = body; car.mat = m; [car.L, car.W, car.H] = d.o; car.hw = min(car.W / 2, 1.12); car.hl = min(car.L / 2, 3.4); scene.add(car);
}

// --------------------------------------------------------------------------- //
//  O'yin
// --------------------------------------------------------------------------- //
const G = { mode: 'uy', S: 0, x: 0, tx: 1.75, vx: 0, v: 24, t: 0, count: 0, nitro: 0, nit: 0, lives: 3, inv: 0, combo: 0, comboT: 0, dist: 0, near: 0, coins: 0, shake: 0, fov: 0, k: 0, spin: 0, hold: 0 };
let cars = [], tanga = [], balon = [], uchqun = [], rel = 0, free = 1, coinS = 0, balS = 0, burX = 0, burY = 0, burT = 0, bx = 0, by = 0, toxta = false, oxir = 0, sek = 0;

function tozala() { cars = []; tanga = []; balon = []; rel = 60; free = 2; coinS = G.S + 90; balS = G.S + 330; }
function qator() { // bitta qatorda 1–3 mashina: "free" yo'lagi doim ochiq, u har safar ko'pi bilan ikki yo'lakka suriladi
  const t = G.t, n = t < 9 ? 1 : t < 24 ? (random() < .55 ? 1 : 2) : t < 42 ? (random() < .3 ? 1 : random() < .75 ? 2 : 3) : random() < .45 ? 2 : 3; free = clamp(free + pick([-1, 0, 1, 1, -1, 2, -2]), 0, 3);
  const joy = [0, 1, 2, 3].filter((l) => l !== free).sort(() => random() - .5).slice(0, n), v = rnd(14.5, 17.5); let oldi = 0;
  for (const l of joy) {
    let k = floor(random() * KIND.length); if (KIND[k].L > 6.5 && (n > 2 || random() < .45)) k = floor(random() * 6); if (cars.filter((c) => c.k === k).length >= KOP) k = KIND.findIndex((_, i) => cars.filter((c) => c.k === i).length < KOP); if (k < 0) continue;
    oldi += rnd(0, 5); cars.push({ k, l, s: G.S + 300 + oldi, x: LANES[l] + rnd(-.25, .25), v, w: 0, y: 0, col: new Color(KIND[k].own || pick(RANG)), hw: KIND[k].W / 2, hl: KIND[k].L / 2, buril: t > 18 && n < 3 && KIND[k].L < 6 && random() < .22 ? rnd(55, 95) : 0, to: null });
  }
}
function boshla() { Object.assign(G, { mode: 'sana', t: 0, count: 2.7, tx: G.x, nitro: 0, nit: 0, lives: 3, inv: 0, combo: 0, comboT: 0, dist: 0, near: 0, coins: 0, spin: 0 }); tozala(); sek = 4; toxta = false; snd.uygot(); }
function tugat() { G.mode = 'tugadi'; G.k = 0; snd.kuyni(false); snd.ovoz('tugadi'); emit('tugadi', { secs: min(SECS, G.t), dist: Math.round(G.dist), near: Math.round(G.near), coins: G.coins, lives: G.lives }); }
const uch = (x, z, n, c) => { for (let i = 0; i < n; i += 1) uchqun.push({ x: x + rnd(-.4, .4), y: rnd(.2, .9), z: z + rnd(-.5, .5), vx: rnd(-6, 6), vy: rnd(1, 6), vz: rnd(-4, 9), t: rnd(.25, .7), c }); };

function haydash(dt) {
  const oyin = G.mode === 'oyin', bor = oyin || G.mode === 'sana';
  // tezlik
  const top = !bor ? 24 : G.mode === 'sana' ? 30 : lerp(34, 63, (G.t / SECS) ** .8) + 21 * G.nit; G.v = damp(G.v, top, G.v < top ? (G.inv > 0 ? .9 : 1.7) + G.nit * 1.4 : 1.1, dt); G.S += G.v * dt; if (oyin) { G.t += dt; G.dist += G.v * dt; }
  if (G.nit > 0 && G.nitT > 0) { G.nitT -= dt; G.nitro = max(0, G.nitT / 2.8); if (G.nitT <= 0) G.nitro = 0; } G.nit = damp(G.nit, G.nitT > 0 && bor ? 1 : 0, 6, dt); if (G.nit < .01) G.nit = 0;
  if (oyin && !(G.nitT > 0)) G.nitro = min(1, G.nitro + dt * .035);
  // rul
  if (bor && G.hold) G.tx += G.hold * 12 * dt; if (!bor) G.tx = 1.75 + sin(G.S * .006) * .5; const lim = EDGE - (car?.hw || .95); G.tx = clamp(G.tx, -lim, lim);
  const old = G.x; G.x += clamp((G.tx - G.x) * (1 - exp(-11 * dt)), -15 * dt, 15 * dt); G.vx = damp(G.vx, (G.x - old) / max(dt, .001), 14, dt);
  if (G.inv > 0) G.inv -= dt; if (G.spin) G.spin = abs(G.spin) < .01 ? 0 : damp(G.spin, 0, 3.4, dt); if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) { G.combo = 0; } }
  // yo'l burilishi
  burT -= dt; if (burT < 0) { burT = rnd(3.5, 7); bx = rnd(-.00085, .00085); by = rnd(-.00028, .00020); } burX = damp(burX, bx, .55, dt); burY = damp(burY, by, .5, dt);
}
function trafik(dt) {
  const oyin = G.mode === 'oyin'; if (oyin || G.mode === 'sana') { rel += (G.v - 16) * dt; const gap = lerp(56, 37, clamp(G.t / 48)) * (.8 + .2 * G.v / 60); if (rel > gap && G.t < SECS - 2.5) { rel = 0; qator(); } }
  for (const c of cars) {
    c.s += c.v * dt; const z = G.S - c.s; // manfiy — oldinda
    if (c.buril && -z < c.buril && c.to === null) { const y = [c.l - 1, c.l + 1].filter((l) => l >= 0 && l < 4 && !cars.some((o) => o !== c && (o.l === l || o.to === l) && abs(o.s - c.s) < 24)); c.buril = 0; if (y.length) { c.to = pick(y); c.bt = .9; } }
    if (c.to !== null) { if (c.bt > 0) c.bt -= dt; else { const d = LANES[c.to] - c.x; c.x += clamp(d, -3.1 * dt, 3.1 * dt); c.w = damp(c.w, clamp(-d * .06, -.07, .07), 5, dt); if (abs(d) < .05) { c.l = c.to; c.to = null; c.w = 0; } } }
    if (c.hit) { c.x += c.hx * dt; c.y += c.hy * dt; c.hx = damp(c.hx, 0, 1.6, dt); c.hy = damp(c.hy, 0, 1.4, dt); c.v = damp(c.v, 8, .8, dt); if (abs(c.x) > 7.4) { c.x = 7.4 * sign(c.x); c.hx *= -.4; } }
    if (!oyin || !car || c.hit) continue;
    const dx = c.x - G.x, yon = abs(dx) - c.hw - car.hw, boy = abs(z) - c.hl - car.hl;
    if (G.inv <= 0 && yon < -.10 && boy < -.22) {
      const orqadan = -z > c.hl; c.hit = true; c.hx = (sign(dx) || 1) * rnd(3, 5.5); c.hy = rnd(-2.4, 2.4); if (orqadan) c.v = G.v * .82 + 6; G.v *= orqadan ? .42 : .62; G.nitT = 0; G.inv = 1.7; G.lives -= 1; G.combo = 0; G.comboT = 0; G.shake = 1; G.spin = (sign(-dx) || 1) * .5; G.tx = clamp(G.x - sign(dx || 1) * 1.2, -5.9, 5.9);
      uch((G.x + c.x) / 2, orqadan ? -car.hl : z * .5, 26, 0); snd.ovoz('zarba'); emit('zarba', G.lives); if (G.lives <= 0) { tugat(); return; } continue;
    }
    if (z > 0 && !c.otdi) { c.otdi = true; if (yon < 1.02 && G.v - c.v > 5 && G.inv <= 0) { G.combo = min(5, G.combo + 1); G.comboT = 3; const b = 30 * G.combo * (G.nit > .5 ? 2 : 1); G.near += b; if (!(G.nitT > 0)) G.nitro = min(1, G.nitro + .085); snd.ovoz('yaqin', G.combo); emit('yaqin', { b, k: G.combo, x: sign(dx) }); } }
  }
  cars = cars.filter((c) => c.s > G.S - 28);
  if (oyin) {
    if (G.S > coinS - 300 && G.t < SECS - 5) { const l = random() < .7 ? free : floor(random() * 4); for (let i = 0; i < 5; i += 1) tanga.push({ s: coinS + i * 6, x: LANES[l] }); coinS += rnd(95, 150); }
    if (G.S > balS - 300 && G.t < SECS - 6) { balon.push({ s: balS, x: LANES[floor(random() * 4)] }); balS += rnd(420, 560); }
    const ol = (o) => abs(o.s - G.S) < (car?.hl || 2.2) + .6 && abs(o.x - G.x) < (car?.hw || 1) + .62;
    tanga = tanga.filter((o) => { if (!ol(o)) return o.s > G.S - 14; G.coins += 1; snd.ovoz('tanga', G.coins % 5); for (let i = 0; i < 3; i += 1) uchqun.push({ x: o.x, y: 1, z: 0, vx: rnd(-3, 3), vy: rnd(2, 5), vz: 0, t: .3, c: 1 }); emit('tanga', G.coins); return false; });
    balon = balon.filter((o) => { if (!ol(o)) return o.s > G.S - 14; G.nitro = min(1, G.nitro + .5); snd.ovoz('balon'); emit('balon'); return false; });
  }
}
/** To'lgan bo'lsa nitro ishga tushadi. */
function nitro() { if (G.mode !== 'oyin' || G.nitro < 1 || G.nitT > 0) return false; G.nitT = 2.8; G.nit = max(G.nit, .02); snd.ovoz('nitro'); emit('nitro'); return true; }

// Kamera: uyda — oldidan qiyshayib aylanadi, poygada — orqadan. G.k: 0 — uy, 1 — poyga
const kp = new Vector3(), kt = new Vector3(), up = new Vector3(), ut = new Vector3();
function kamera(dt, T) {
  const tik = cam.aspect < .8, uy = G.mode === 'uy' || G.mode === 'tugadi'; G.k = damp(G.k, uy ? 0 : 1, uy ? 1.6 : 2.6, dt); const k = smooth(0, 1, G.k);
  const L = car ? car.L : 4.5, H = car ? car.H : 1.3, a = -.62 + sin(T * .16) * .30, r = (tik ? 11.4 : 7.4) * (L / 4.5) ** .75;
  up.set(G.x + sin(a) * r, 1.15 + H * .5 + sin(T * .11) * .18, -cos(a) * r); ut.set(G.x, H * .42 - (tik ? 1.05 : .55), 0);
  kp.set(G.x * .80, (tik ? 4.1 : 3.0) + max(0, H - 1.6) * .8, (tik ? 8.1 : 7.2) + L * .22 + G.nit * .7); kt.set(G.x * .86 + G.vx * .05, 1.0, -11);
  cam.position.lerpVectors(up, kp, k); ut.lerp(kt, k); G.shake = damp(G.shake, 0, 4.5, dt); const q = G.shake * .22 + G.nit * .022 + (uy ? 0 : max(0, G.v - 45) * .00045); cam.position.x += sin(T * 71) * q; cam.position.y += sin(T * 83 + 1) * q * .7;
  cam.up.set(sin(-G.vx * .0035 * k), 1, 0); cam.lookAt(ut);
  const kerak = lerp(tik ? 44 : 50, (tik ? 74 : 60) + smooth(30, 66, G.v) * 9 + G.nit * 11, k); G.fov = damp(G.fov || kerak, kerak, 5, dt); if (abs(cam.fov - G.fov) > .01) { cam.fov = G.fov; cam.updateProjectionMatrix(); }
}

function chiz(dt, T) {
  const S = ((G.S % WRAP) + WRAP) % WRAP, b = floor(S / LEN); U.uS.value = S + LEN * 40; U.uBase.value = b + 40; U.uFr.value = S - b * LEN; U.uTime.value = T % 1000; U.uSpeed.value = G.v; U.uBend.value.set(burX, burY); U.uCar.value.set(G.x, 0, 1);
  nur.boshla(); const uy = G.mode === 'uy' || G.mode === 'tugadi';
  // soyalar avval, nurlar keyin
  if (car) nur.qosh(G.x, .015, 0, car.W * 1.42, car.L * 1.22, 2, 0, 0, 0, .82);
  for (const c of cars) nur.qosh(c.x, .015, -(c.s - G.S), c.hw * 2.8, c.hl * 2.4, 2, 0, 0, 0, .78);
  for (const o of tanga) nur.qosh(o.x, .015, G.S - o.s, 1, .7, 2, 0, 0, 0, .4);
  const son = new Array(KIND.length).fill(0);
  for (const c of cars) {
    const K = KIND[c.k], i = son[c.k], z = G.S - c.s; if (i >= KOP) continue; son[c.k] += 1; M.compose(P3.set(c.x, 0, z), Q.setFromAxisAngle(Yq, c.w + c.y), S3); K.m.setMatrixAt(i, M); K.m.setColorAt(i, c.col);
    if (z > 12) continue; const y = K.H > 2 ? .95 : K.H > 1.6 ? .9 : .72, w = c.hw * .74;
    for (const s of [1, -1]) { nur.qosh(c.x + s * w, y, z + c.hl + .08, .85, .6, 0, .95, .04, .07); if (c.to !== null && s === sign(LANES[c.to] - LANES[c.l]) && T % .56 < .3) nur.qosh(c.x + s * (w + .12), y, z + c.hl + .1, 1.7, 1.3, 0, 1.7, .72, .05); }
    nur.qosh(c.x, .03, z + c.hl + 1.6, c.hw * 2.2, 4.6, 1, .30, .012, .03); if (z > -130) nur.qosh(c.x, .03, z - c.hl - 5, 3.4, 11, 1, .17, .16, .14);
  }
  KIND.forEach((K, i) => { K.m.count = son[i]; K.m.instanceMatrix.needsUpdate = true; if (K.m.instanceColor) K.m.instanceColor.needsUpdate = true; });
  tangaM.count = 0; for (const o of tanga) { if (tangaM.count >= 60) break; M.compose(P3.set(o.x, .95 + sin(T * 3 + o.s) * .06, G.S - o.s), Q.setFromAxisAngle(Yq, T * 3.2 + o.s * .1), S3); tangaM.setMatrixAt(tangaM.count, M); tangaM.count += 1; if (G.S - o.s > -60) nur.qosh(o.x, .95, G.S - o.s, 1.9, 1.9, 0, .30, .19, .03); } tangaM.instanceMatrix.needsUpdate = true;
  balonM.count = 0; for (const o of balon) { if (balonM.count >= 6) break; M.compose(P3.set(o.x, 1.05 + sin(T * 3.4) * .1, G.S - o.s), Q.setFromAxisAngle(P3.clone().set(.3, 1, 0).normalize(), T * 2.4), S3); M.setPosition(o.x, 1.05 + sin(T * 3.4) * .1, G.S - o.s); balonM.setMatrixAt(balonM.count, M); balonM.count += 1; nur.qosh(o.x, 1.05, G.S - o.s, 3.4, 3.4, 0, .02, .34, .60); nur.qosh(o.x, .03, G.S - o.s, 3, 3, 1, .01, .22, .40); } balonM.instanceMatrix.needsUpdate = true;
  // ko'cha chiroqlari yorug'i
  const fr = S % LAMP; for (let i = uy ? -1 : 0; i < 8; i += 1) { const z = fr - i * LAMP - LAMP / 2; for (const s of [1, -1]) nur.qosh(s * 6.5, 8, z, 5.4, 4.2, 0, .55, .41, .22); }
  if (car) {
    car.position.set(G.x, 0, 0); car.rotation.set(0, -clamp(G.vx * .016, -.17, .17) + G.spin * sin(G.inv * 9) * .5, 0); car.body.rotation.set((uy ? 0 : -.006) - G.nit * .012, 0, clamp(G.vx * .0042, -.05, .05)); car.body.position.y = sin(T * 23) * .003 * (G.v / 30);
    for (const w of car.wheels) { if (w.front) w.h.rotation.y = -clamp(G.vx * .02, -.22, .22) ; if (w.turn) w.k.rotation.x = -((G.S / w.r) % (2 * PI)); }
    car.visible = !(G.inv > 0 && G.mode === 'oyin' && T % .16 < .055); car.mat.uniforms.uTorm.value = G.mode === 'oyin' && G.v > 0 && G.inv > 1.1 ? 1.5 : .75;
    const zl = car.L / 2, y = car.H > 2 ? 1 : car.H > 1.6 ? .95 : .74; for (const s of [1, -1]) { nur.qosh(G.x + s * car.W * .36, y, zl + .1, .8, .5, 0, .8, .03, .06); if (uy) nur.qosh(G.x + s * car.W * .37, y * .9, -zl - .06, 1.5, 1.1, 0, .85, .82, .72); }
    nur.qosh(G.x, .03, zl + 1.5, car.W * 1.1, 4, 1, .26, .01, .03);
    if (G.nit > .05) for (const s of [1, -1]) { const f = .8 + random() * .4; nur.qosh(G.x + s * .42, .38, zl + .35, .75 * f, .6 * f, 0, .25 * G.nit, .9 * G.nit, 1.7 * G.nit); nur.qosh(G.x + s * .42, .38, zl + .95, .5 * f, .42, 0, .55 * G.nit, .3 * G.nit, 1.5 * G.nit); nur.qosh(G.x + s * .42, .03, zl + 2, 1.4, 4.4, 1, .03 * G.nit, .16 * G.nit, .5 * G.nit); }
  }
  uchqun = uchqun.filter((u) => { u.t -= dt; u.vy -= 14 * dt; u.x += u.vx * dt; u.y = max(.05, u.y + u.vy * dt); u.z += u.vz * dt; if (u.t > 0) { const k = min(1, u.t * 4); if (u.c) nur.qosh(u.x, u.y, u.z, .5, .5, 0, 1.2 * k, .8 * k, .15 * k); else nur.qosh(u.x, u.y, u.z, .34, .34, 0, 2 * k, 1.1 * k, .35 * k); } return u.t > 0; });
  nur.tugat();
  // yo'l ko'rsatkichi
  if (koprik.s < G.S - 20 || koprik.s > G.S + 900) { koprik.s = G.S + rnd(430, 620); koprik.t.forEach((m) => { const i = floor(random() * 6); m.material.uniforms.uAt.value.set((i % 2) * .5, 1 - (floor(i / 2) + 1) / 3); }); } koprik.position.z = G.S - koprik.s; koprik.visible = koprik.s - G.S < 360;
  R3.render(scene, cam);
}

let old = 0, hisob = 0, kadr = 0, T = 0, raf = 0;
function olcham() { const w = R3.domElement.clientWidth || innerWidth, h = R3.domElement.clientHeight || innerHeight; R3.setPixelRatio(dpr); R3.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
function qadam(dt) {
  if (G.mode === 'sana') { G.count -= dt; const n = Math.ceil(G.count / .9); if (n !== sek && n >= 0) { sek = n; if (n > 0) snd.ovoz('sana'); emit('sana', n); if (n === 0) { G.mode = 'oyin'; G.t = 0; snd.ovoz('ketdik'); snd.kuyni(true); } } }
  haydash(dt); trafik(dt); if (G.mode === 'oyin' && G.t >= SECS) { G.t = SECS; tugat(); }
}
function davra(now) {
  raf = requestAnimationFrame(davra); const ms = now - old; old = now; if (toxta) return; let dt = min(.1, ms / 1000); T += dt; const d0 = dt;
  while (dt > 1e-5) { const h = min(dt, 1 / 60); qadam(h); dt -= h; } kamera(d0, T); chiz(d0, T); snd.motor(G.v, G.nit, G.mode === 'oyin' || G.mode === 'sana'); emit('kadr', G);
  // telefon sekin bo'lsa — aniqligi asta pasayadi
  hisob += min(ms, 100); kadr += 1; if (kadr >= 45) { const o = hisob / kadr; hisob = kadr = 0; if (o > 25 && dpr > .85 && !document.hidden) { dpr = max(.85, dpr * .84); olcham(); } }
}

globalThis.Poyga = {
  SECS, on: (n, f) => { (quloq[n] ||= []).push(f); },
  async ochil(canvas, c) {
    R3 = new WebGLRenderer({ canvas, antialias: (globalThis.devicePixelRatio || 1) < 2, powerPreference: 'high-performance', alpha: false }); dpr = min(globalThis.devicePixelRatio || 1, 2); scene = new Scene(); cam = new PerspectiveCamera(50, 1, .15, 700);
    try { await Promise.race([Promise.all([document.fonts.load(`800 60px ${SHRIFT}`), document.fonts.load(`700 60px ${SHRIFT}`)]), new Promise((r) => { setTimeout(r, 1500); })]); } catch { /* shrift kelmasa ham bo'ladi */ }
    shahar(); olcham(); new ResizeObserver(olcham).observe(canvas); await Promise.all([mashina(c), yoldagilar()]); tayyor = true; old = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(davra);
  },
  mashina: (c) => mashina(c).catch(() => { carOy = null; }), tayyor: () => tayyor, holat: G, cars: () => cars,
  boshla, nitro, uyga() { G.mode = 'uy'; cars = []; tanga = []; balon = []; G.nitT = 0; G.nit = 0; G.inv = 0; snd.kuyni(false); }, tashla() { if (G.mode === 'oyin' || G.mode === 'sana') { this.uyga(); toxta = false; snd.uygot(); } },
  sur: (x) => { G.tx = clamp(x, -5.95, 5.95); }, yolak(d) { let i = 0; LANES.forEach((l, k) => { if (abs(l - G.tx) < abs(LANES[i] - G.tx)) i = k; }); G.tx = LANES[clamp(i + d, 0, 3)]; }, ushla: (d) => { G.hold = d; },
  toxta(v) { toxta = v; if (v) snd.uxlat(); else { old = performance.now(); snd.uygot(); } }, toxtagan: () => toxta, tovush: (v) => snd.yoq(v), LANES,
};
globalThis.dispatchEvent(new Event('poyga'));
