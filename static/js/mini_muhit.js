// Mini poyga joylari: ko'prik, tog', dengiz bo'yi va ular orasidagi tunnel; kun vaqti va ob-havo ranglari. mini_poyga.js ulaydi.
// Joy raqami (uMuh): 0 — shahar, 2 — ko'prik, 3 — tog', 4 — dengiz bo'yi. Tunnel alohida: uTun = (boshlanishi, oxiri) z bo'yicha.
import { BoxGeometry, BufferAttribute, BufferGeometry, DoubleSide, PlaneGeometry, Points } from 'three';

export const JOY = { shahar: 0, koprik: 2, tog: 3, dengiz: 4 };
export const VAQT = {
  tun: { os0: [.105, .05, .175], os1: [.008, .013, .045], os2: [.62, .13, .34], kun: 0, chir: 1 },
  tong: { os0: [.50, .30, .33], os1: [.10, .14, .34], os2: [1.25, .50, .16], kun: .55, chir: .4 },
  kun: { os0: [.40, .56, .80], os1: [.06, .20, .58], os2: [.30, .26, .20], kun: 1, chir: 0 },
};
export const HAVO = {
  toza: { tum: 1, hol: .45, qor: 0, yog: 0, kul: 0 }, yomgir: { tum: 1.15, hol: 1, qor: 0, yog: 1, kul: .75 },
  qor: { tum: 1.35, hol: .55, qor: 1, yog: 2, kul: .6 }, tuman: { tum: 2.7, hol: .7, qor: 0, yog: 0, kul: .8 },
};
/** Kun vaqti + ob-havo -> shader sonlari. */
export function rangla(U, vaqt, havo) {
  const v = VAQT[vaqt] || VAQT.tun, h = HAVO[havo] || HAVO.toza, k = h.kul * v.kun;
  const kul = (c, m) => { const l = (c[0] * .3 + c[1] * .55 + c[2] * .15) * m; return c.map((x, i) => x + (l * [1, 1.02, 1.08][i] - x) * k); };
  U.uOs0.value.set(...kul(v.os0, .92)); U.uOs1.value.set(...kul(v.os1, 1.7)); U.uOs2.value.set(...v.os2.map((x) => x * (1 - k * .75)));
  if (havo === 'tuman' && !v.kun) U.uOs0.value.set(.13, .10, .19);
  U.uKun.value = v.kun; U.uChir.value = Math.max(v.chir, v.kun && h.kul > .5 ? .22 : 0); U.uTum.value = h.tum * (1 - v.kun * (havo === 'toza' ? .68 : .3)); U.uQor.value = h.qor; U.uHol.value = h.hol * (havo === 'toza' ? 1 - v.kun * .86 : 1); U.uYog.value = h.yog; U.uQuy.value = v.kun * (1 - h.kul);
}

// Tog' balandligi va daraxtlar bir xil hisobdan: shu matn ikkala shaderga ham qo'shiladi
const TOG = /* glsl */`
float hp(vec2 i){ return fract(sin(dot(vec2(i.x, mod(i.y, 208.)), vec2(12.9898, 78.233))) * 43758.5453); }
float np(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hp(i), hp(i + vec2(1., 0.)), f.x), mix(hp(i + vec2(0., 1.)), hp(i + vec2(1., 1.)), f.x), f.y); }
float balx(float x, float s){ float d = abs(x) - 8.9, n = np(vec2(x * .06, s / 34.)), m = np(vec2(x * .16 + 5., s / 17.)); if (x > 0.) return smoothstep(0., 5., d) * (3.5 + 6. * m) + smoothstep(4., 46., d) * (16. + 46. * n) - .06; return -smoothstep(0., 7., d) * (3. + 5. * m) - smoothstep(6., 60., d) * (24. + 16. * n) + smoothstep(60., 110., d) * (52. + 60. * n) - .06; }`;
const SHAFFOF = 'gl_Position = vec4(0., 0., -2., 1.); return;';

export function qur({ mat, add, OXIR, nusxa, qutilar, U, scene, random, olchamlar }) {
  const joylar = { 2: [], 3: [], 4: [] }, qosh = (m, ...j) => { for (const k of j) joylar[k].push(m); m.visible = false; return m; };
  const D = { side: DoubleSide };
  // --- suv: ko'prik ostida va dengizda
  const sg = new PlaneGeometry(1, 1, 16, 46); { const p = sg.attributes.position; for (let i = 0; i < p.count; i += 1) { const t = p.getY(i) + .5, x = p.getX(i) * 2; p.setXYZ(i, Math.sign(x) * (Math.abs(x) ** 1.7) * 620, 0, 40 - 640 * (t ** 1.8)); } }
  const suv = add(sg, mat({ ...D, vertexShader: 'varying vec3 vB, vW; void main(){ vec3 p = position; p.y = uMuh > 3. ? -2.3 : -9.5; if (uMuh > 3.) p.x = 15. + (p.x + 620.) * .7; vW = p; vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }',
    fragmentShader: `varying vec3 vB, vW; float h2(vec2 p){ return fract(sin(dot(mod(p, 1024.), vec2(12.9898, 78.233))) * 43758.5453); } float sh(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
void main(){ float s = uS - vW.z, d = length(vB - cameraPosition), y = smoothstep(260., 20., d); vec2 q = vec2(vW.x, s) * .16; float t = uTime * .55;
  float uz = smoothstep(420., 60., d) * .8 + .2; vec3 N = normalize(vec3((sh(q * 1.3 + t) - .5) * .16 * uz + (sh(q * 5. - t * 1.7) - .5) * .12 * y * y, 1., (sh(q * vec2(1.1, 1.7) - t * .8 + 7.) - .5) * .20 * uz + (sh(q * 6. + t) - .5) * .14 * y * y));
  vec3 V = normalize(vB - cameraPosition), R = reflect(V, N); R.y = abs(R.y) + .02; float fr = .06 + .94 * pow(1. - clamp(-dot(V, N), 0., 1.), 4.);
  vec3 c = mix(mix(vec3(.006, .012, .030), vec3(.020, .10, .13), uKun), osmon(R), fr); vec3 L = normalize(vec3(.34, .30, -1.)); float g = pow(max(dot(R, L), 0.), 160.); c += mix(vec3(.9, .85, .75) * .9, vec3(1.6, 1.3, .9) * 2.6, uKun) * g * (1. - .7 * uQor) * uz;
  if (uMuh < 3.) { float a = vW.x > 0. ? 1. : -1.; vec3 lp = pal(h1(floor(s / 26.) + a * 3.)); c += (1. - uKun) * lp * .16 * smoothstep(40., 150., abs(vW.x)) * smoothstep(320., 170., abs(vW.x)) * (.35 + sh(vec2(vW.x * .09, s * .7 + t))); }
  else { float k = smoothstep(21., 15.6, vW.x + sin(s * .11 + uTime * .7) * 1.2); c = mix(c, vec3(.55, .62, .70) * (.10 + uKun), k * (.35 + .65 * sh(vec2(vW.x * 2.4, s * 1.6 + t)))); }
  ${OXIR} }` })); qosh(suv, 2, 4);
  // --- ko'prik: ustunlar, simlar, panjara. 136 metrda bir takrorlanadi
  const K = []; const DAVR = 136;
  for (const s of [1, -1]) {
    K.push([1.2, 48, 1.6, s * 10.1, 14.5, 0], [.5, .1, 1.7, s * 10.1, 38.6, 0, 1]);
    for (let i = 0; i < 17; i += 1) { const z = -68 + i * 8 + 4; K.push([.10, .10, 8, s * 9.05, 1.05, z], [.07, .07, 8, s * 9.05, .62, z], [.09, 1.1, .09, s * 9.05, .52, z], [.7, .5, 8, s * 9.2, -.27, z]); }
  }
  K.push([19.4, 1.1, 1.2, 0, 12.4, 0], [17.4, .10, .12, 0, 11.8, .6, 1], [17.4, .10, .12, 0, 11.8, -.6, 1], [19.4, 1, 1.1, 0, 33, 0]);
  const kg = qutilar(K, []), P = [...kg.attributes.position.array], N = [...kg.attributes.normal.array], E = [...kg.attributes.aE.array]; // simlar: ustun tepasidan yo'l chetiga
  for (const s of [1, -1]) for (const z of [-1, 1]) for (let i = 0; i < 6; i += 1) {
    const a = [s * 10.1, 37 - i * 2.2, z * .6], b = [s * 9.35, .4, z * (14 + i * 10.4)], w = .07, q = [[0, -w], [0, w], [-w, 0], [w, 0]];
    for (let j = 0; j < 4; j += 2) { const [o, p] = [q[j], q[j + 1]]; const v = [[a, o], [b, o], [b, p], [a, o], [b, p], [a, p]]; for (const [k, m] of v) { P.push(k[0] + m[0], k[1] + m[1], k[2]); N.push(s, .2, 0); E.push(.34); } }
  }
  const kop = nusxa(new BufferGeometry(), [-1, 0, 1, 2, 3].flatMap((i) => [i, 0, 0])); kop.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); kop.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); kop.setAttribute('aE', new BufferAttribute(new Float32Array(E), 1));
  const DAVRIY = (d) => `attribute vec3 aI; attribute float aE; varying vec3 vB, vN, vW; varying float vE; void main(){ vec3 p = position; p.z += mod(uS, ${d}.) - aI.x * ${d}. - ${d / 2}.; p.x *= aI.z > .5 ? -1. : 1.; if (tunel(p.z) > .5) { ${SHAFFOF} } vE = aE; vN = normal; vW = p; vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }`;
  const TEMIR = (rang, nurRang) => `varying vec3 vB, vN, vW; varying float vE; void main(){ vec3 N = normalize(vN); float a = chiroq(vW.z); vec3 asos = ${rang}; vec3 c = asos * (mix(vec3(.10, .09, .14), (uOs0 + uOs1 + .3) * (.55 + .45 * N.y) + (uOs2 + .4) * .8 * max(0., dot(N, vec3(.45, .55, .70))), uKun) + uChir * vec3(1., .78, .5) * .8 * exp(-a * a * .012) * exp(-max(vW.y - 8., 0.) * .2)); c = mix(c, vec3(.5, .55, .64) * (uKun + .08), uQor * smoothstep(.6, .9, N.y)); c += ${nurRang} * vE * (1. - uKun * .8); ${OXIR} }`;
  qosh(add(kop, mat({ ...D, vertexShader: DAVRIY(DAVR), fragmentShader: TEMIR('vec3(.34, .36, .42)', 'mix(vec3(.04, .72, 1.), vec3(1., .10, .40), step(0., vW.x)) * 1.9') })), 2);
  // --- tog': o'ngda qoya, chapda jar va uzoq tog'lar. Panjara yo'lga mahkam (sirpanmaydi), qirralari toshdek
  const X = [8.9, 9.6, 11, 13, 16, 20, 26, 34, 46, 62, 84, 110, 150], R = 62, q = 6.5, tp = [], ti = []; const nX = X.length;
  for (const s of [1, -1]) { const b = tp.length / 3; for (let r = 0; r <= R; r += 1) for (const x of X) tp.push(s * x, 0, r); for (let r = 0; r < R; r += 1) for (let i = 0; i < nX - 1; i += 1) { const a = b + r * nX + i; ti.push(a, a + 1, a + nX, a + 1, a + nX + 1, a + nX); } }
  const tg = new BufferGeometry(); tg.setAttribute('position', new BufferAttribute(new Float32Array(tp), 3)); tg.setIndex(ti);
  qosh(add(tg, mat({ ...D, vertexShader: `${TOG} varying vec3 vB, vW; varying float vS; void main(){ float z = mod(uS, ${q}) + 13. - position.z * ${q}, s = uS - z; vec3 p = vec3(position.x, balx(position.x, s), z); if (abs(p.x) > 9. ) p.x += (np(vec2(p.x, s / 17.)) - .5) * min(6., abs(p.x) * .12); vS = s; vW = p; vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }`,
    fragmentShader: `${TOG} varying vec3 vB, vW; varying float vS; void main(){ vec3 N = normalize(cross(dFdx(vB), dFdy(vB))); if (dot(N, cameraPosition - vB) < 0.) N = -N; float n = np(vec2(vW.x * .8 + vW.y * .9, vS / 1.7)), m = np(vec2(vW.x * .11, vS / 17.));
  vec3 tosh = mix(vec3(.17, .145, .13), vec3(.30, .27, .24), n) , ot = mix(vec3(.050, .090, .035), vec3(.11, .14, .05), n); vec3 asos = mix(tosh, ot, smoothstep(.62, .86, N.y) * smoothstep(.2, .6, m)); asos = mix(asos, vec3(.75, .80, .90), max(uQor * smoothstep(.45, .75, N.y), smoothstep(34., 52., vW.y + n * 10.)) );
  float a = chiroq(vW.z); vec3 nur = mix(vec3(.10, .09, .17), (uOs0 + uOs1 * .8 + .25) * (.55 + .45 * N.y) + (uOs2 * 1.2 + .65) * max(0., dot(N, normalize(vec3(-.45, .55, .60)))), uKun) + uChir * vec3(1., .78, .5) * 1.1 * exp(-a * a * .010 - pow(max(abs(vW.x) - 6., 0.) * .16, 2.) - max(vW.y - 5., 0.) * .12);
  vec3 c = asos * nur; ${OXIR} }` })), 3);
  // archalar: uch qavat konus, tanasi quti
  const ap = [], an = [], ae = []; for (const [r, y0, y1] of [[1.5, 1, 3.4], [1.15, 2.5, 4.7], [.75, 3.9, 6]]) for (let i = 0; i < 7; i += 1) { const a = i / 7 * 6.2832, b = (i + 1) / 7 * 6.2832; for (const [x, y, z] of [[Math.cos(a) * r, y0, Math.sin(a) * r], [Math.cos(b) * r, y0, Math.sin(b) * r], [0, y1, 0]]) { ap.push(x, y, z); an.push(Math.cos((a + b) / 2) * .86, .5, Math.sin((a + b) / 2) * .86); ae.push(0); } }
  { const g = new BoxGeometry(.3, 1.2, .3).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i += 1) { ap.push(p.getX(i), p.getY(i) + .5, p.getZ(i)); an.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); ae.push(1); } }
  const daraxt = (inst, pos, nor, em) => { const g = nusxa(new BufferGeometry(), inst); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('aE', new BufferAttribute(new Float32Array(em), 1)); return g; };
  const ai = []; for (let i = -1; i < 38; i += 1) for (const j of [0, 1]) ai.push(i, j, 0);
  qosh(add(daraxt(ai, ap, an, ae), mat({ ...D, vertexShader: `${TOG} attribute vec3 aI; attribute float aE; varying vec3 vB, vN, vW; varying float vE; void main(){ float n = floor(uS / 8.5) + aI.x, k = mod(n, 416.) * 2. + aI.y, sd = aI.y > .5 && h1(k + 3.) > .35 ? 1. : -1.; float x = sd * (13.5 + 22. * h1(k + 8.) * h1(k + 9.)), s = n * 8.5 + h1(k + 5.) * 7., z = uS - s; float b = .8 + h1(k + 2.) * .9; vec3 p = vec3(x, balx(x, s) - .2, z) + position * b; if (tunel(z) > .5) { ${SHAFFOF} } vE = aE; vN = normal; vW = p; vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }`,
    fragmentShader: `varying vec3 vB, vN, vW; varying float vE; void main(){ vec3 N = normalize(vN); vec3 as = mix(vec3(.030, .075, .042), vec3(.10, .06, .035), vE); as = mix(as, vec3(.70, .76, .86), uQor * (1. - vE) * .62); float a = chiroq(vW.z); vec3 c = as * (mix(vec3(.12, .11, .20), (uOs0 + uOs1 + .3) * (.6 + .4 * N.y) + (uOs2 + .55) * max(0., dot(N, vec3(-.45, .5, .7))), uKun) + uChir * vec3(1., .78, .5) * .7 * exp(-a * a * .010 - max(abs(vW.x) - 10., 0.) * .12)); ${OXIR} }` })), 3);
  // yo'l chetidagi temir to'siq: tog'da chapda, dengizda o'ngda
  const tos = []; for (let i = 0; i < 4; i += 1) { const z = -13 + i * 6.5 + 3.25; tos.push([.06, .34, 6.5, 8.72, .72, z], [.12, .8, .14, 8.8, .4, z], [.02, .10, .22, 8.66, .74, z, .9]); }
  const panjara = (tomon) => { const inst = []; for (let i = -1; i < 14; i += 1) inst.push(i, 0, tomon < 0 ? 1 : 0); return mat && qutilar(tos, inst); };
  const pm = () => mat({ ...D, vertexShader: DAVRIY(26), fragmentShader: TEMIR('vec3(.55, .57, .60)', 'vec3(1., .22, .05)') });
  qosh(add(panjara(-1), pm()), 3); qosh(add(panjara(1), pm()), 4);
  // --- dengiz bo'yi: qumloq va palmalar
  const qg = new PlaneGeometry(1, 1, 4, 60); { const p = qg.attributes.position; for (let i = 0; i < p.count; i += 1) { const t = p.getY(i) + .5, x = p.getX(i) + .5; p.setXYZ(i, 8.9 + x * 13.5, -2.7 * x * x - .03, 26 - 420 * t); } }
  qosh(add(qg, mat({ ...D, vertexShader: 'varying vec3 vB, vW; void main(){ vW = position; vB = egil(position); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }',
    fragmentShader: `varying vec3 vB, vW; float h2(vec2 p){ return fract(sin(dot(mod(p, 1024.), vec2(12.9898, 78.233))) * 43758.5453); } float sh(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
void main(){ float s = uS - vW.z, x = vW.x, n = sh(vec2(x * 1.4, s * 1.1)), nam = smoothstep(16., 18.6, x + sin(s * .11 + uTime * .7) * 1.1), a = chiroq(vW.z); vec3 as = mix(vec3(.30, .235, .15), vec3(.42, .34, .22), n) * mix(1., .45, nam); if (x < 11.6) as = mix(vec3(.13, .12, .13), vec3(.19, .175, .17), step(.5, fract(floor(x / .9) * .5 + floor(s / .9) * .5))) ; as = mix(as, vec3(.70, .75, .84), uQor * .8 * (1. - nam));
  vec3 c = as * (mix(vec3(.07, .06, .11), uOs0 * 1.2 + uOs1 * .6 + .55 + uOs2 * .4, uKun) + uChir * vec3(1., .78, .5) * 1.1 * exp(-a * a * .010 - pow(max(x - 6., 0.) * .13, 2.))); ${OXIR} }` })), 4);
  const pp = [], pn = [], pe = []; { const tri = (a, b, c, n, e) => { for (const v of [a, b, c]) { pp.push(...v); pn.push(...n); pe.push(e); } }; const H = 7.4; let o = [0, 0]; // tana: egilgan 5 bo'g'in
    for (let i = 0; i < 5; i += 1) { const y0 = i / 5 * H, y1 = (i + 1) / 5 * H, x0 = o[0], x1 = -.9 * ((i + 1) / 5) ** 2, r0 = .24 - i * .02, r1 = r0 - .02; for (let k = 0; k < 6; k += 1) { const a = k / 6 * 6.2832, b = (k + 1) / 6 * 6.2832, n = [Math.cos(a + .5), 0, Math.sin(a + .5)], A = [x0 + Math.cos(a) * r0, y0, Math.sin(a) * r0], B = [x0 + Math.cos(b) * r0, y0, Math.sin(b) * r0], C = [x1 + Math.cos(b) * r1, y1, Math.sin(b) * r1], Dd = [x1 + Math.cos(a) * r1, y1, Math.sin(a) * r1]; tri(A, B, C, n, 1); tri(A, C, Dd, n, 1); } o = [x1, 0]; }
    for (let k = 0; k < 9; k += 1) { const a = k / 9 * 6.2832, c = Math.cos(a), s = Math.sin(a); let old = null; for (let i = 0; i <= 5; i += 1) { const t = i / 5, r = t * 3.1, y = H + .55 * Math.sin(t * 2.6) - t * t * 1.7, w = .42 * Math.sin(Math.min(1, t * 1.15 + .12) * 3.0) + .03; const L = [-.9 + c * r - s * w, y - .12, s * r + c * w], M = [-.9 + c * r, y + .06, s * r], Rr = [-.9 + c * r + s * w, y - .12, s * r - c * w]; if (old) { const n = [c * .3, .9, s * .3]; tri(old[0], old[1], M, n, 0); tri(old[0], M, L, n, 0); tri(old[1], old[2], Rr, n, 0); tri(old[1], Rr, M, n, 0); } old = [L, M, Rr]; } } }
  const pi = []; for (let i = -1; i < 18; i += 1) pi.push(i, 0, 0);
  qosh(add(daraxt(pi, pp, pn, pe), mat({ ...D, vertexShader: `attribute vec3 aI; attribute float aE; varying vec3 vB, vN, vW; varying float vE; void main(){ float n = floor(uS / 17.) + aI.x, k = mod(n, 208.), a = h1(k + 4.) * 6.28, c = cos(a), d = sin(a); vec3 q = position * (.85 + .35 * h1(k)); q.xz = mat2(c, d, -d, c) * q.xz; q.x += sin(uTime * 1.3 + k) * .012 * q.y; float z = uS - n * 17. - 4.; if (tunel(z) > .5) { ${SHAFFOF} } vec3 p = vec3(12.4, 0., z) + q; vE = aE; vN = vec3(mat2(c, d, -d, c) * normal.xz, normal.y).xzy; vW = p; vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }`,
    fragmentShader: `varying vec3 vB, vN, vW; varying float vE; void main(){ vec3 N = normalize(vN); vec3 as = mix(vec3(.045, .12, .040), vec3(.17, .12, .08), vE); as = mix(as, vec3(.7, .75, .85), uQor * .5 * max(N.y, 0.)); float a = chiroq(vW.z); vec3 c = as * (mix(vec3(.12, .10, .18), (uOs0 + uOs1 + .35) * (.6 + .4 * abs(N.y)) + (uOs2 + .6) * max(0., dot(N, vec3(.45, .55, .7))), uKun) + uChir * vec3(1., .78, .5) * 1.5 * exp(-a * a * .012)); ${OXIR} }` })), 4);
  // --- tunnel: gumbazli yo'lak va kirish devori
  const prof = [[-8.95, -.2], [-8.95, 2.2], [-8.95, 4.4], [-8.2, 5.6], [-6.4, 6.6], [-3.4, 7.2], [0, 7.4], [3.4, 7.2], [6.4, 6.6], [8.2, 5.6], [8.95, 4.4], [8.95, 2.2], [8.95, -.2]], TZ = 56, up = [], ui = [];
  for (let r = 0; r <= TZ; r += 1) for (const [x, y] of prof) up.push(x, y, r / TZ); for (let r = 0; r < TZ; r += 1) for (let i = 0; i < prof.length - 1; i += 1) { const a = r * prof.length + i, b = a + prof.length; ui.push(a, a + 1, b, a + 1, b + 1, b); }
  const ug = new BufferGeometry(); ug.setAttribute('position', new BufferAttribute(new Float32Array(up), 3)); ug.setIndex(ui);
  const ich = add(ug, mat({ ...D, vertexShader: 'varying vec3 vB, vW; void main(){ float a = min(uTun.x, 16.), b = max(uTun.y, -380.); vec3 p = vec3(position.xy, mix(a, b, pow(position.z, 1.5))); vW = p; vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }',
    fragmentShader: `varying vec3 vB, vW; void main(){ float s = uS - vW.z, y = vW.y, ax = abs(vW.x), dv = step(8.9, ax), e = fwidth(s); float q = fract(s / 9.), lam = smoothstep(.0, .03 + e / 9., q) * smoothstep(.62 + e / 9., .60, q);
  float pl = max(smoothstep(.10 + e, .02, abs(fract(s / 1.5) - .5) * 1.5 - .70 + .02), smoothstep(.05, .0, abs(fract(y / .62) - .5) * .62 - .27)); vec3 as = dv > .5 ? mix(vec3(.30, .30, .33), vec3(.52, .50, .48), step(y, 3.0)) * (1. - .28 * pl * smoothstep(90., 20., -vW.z)) : vec3(.12, .115, .125);
  float d = abs(ax - 3.4), k = exp(-pow((ax - 3.4) / 5.2, 2.)) * exp(-(7.2 - y) * .10); vec3 c = as * vec3(1., .84, .58) * (.16 + .95 * k * (.55 + .45 * lam)); c += vec3(1., .88, .66) * 4.6 * lam * smoothstep(.46, .40, d) * step(6.4, y);
  c += pal(h1(floor(s / 26.) * 2. + step(0., vW.x))) * 1.7 * smoothstep(.10, .05, abs(y - 3.12)) * dv + pal(h1(floor(s / 26.) * 2. + step(0., vW.x))) * .09 * exp(-abs(y - 3.12) * 2.) * dv; ${OXIR} }` }));
  const yp = [], yi = []; prof.forEach(([x, y], i) => { const t = i / (prof.length - 1); const o = t < .25 ? [-70, -.2 + t * 4 * 17] : t > .75 ? [70, -.2 + (1 - t) * 4 * 17] : [-70 + (t - .25) * 280, 17]; yp.push(x, y, 0, o[0], o[1], 0); if (i) { const a = i * 2 - 2; yi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  const yg = new BufferGeometry(); yg.setAttribute('position', new BufferAttribute(new Float32Array(yp), 3)); yg.setIndex(yi);
  const eshik = add(yg, mat({ ...D, vertexShader: 'varying vec3 vB, vW; void main(){ vec3 p = position + vec3(0., 0., uTun.x); vW = p; vB = egil(p); gl_Position = projectionMatrix * viewMatrix * vec4(vB, 1.); }',
    fragmentShader: `varying vec3 vB, vW; float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } void main(){ float ax = abs(vW.x), y = vW.y; vec2 g = vec2(vW.x / 2.4 + .5 * mod(floor(y / 1.1), 2.), y / 1.1), f = fract(g); float ch = smoothstep(.0, .05, f.x) * smoothstep(0., .1, f.y); vec3 as = vec3(.21, .195, .185) * (.75 + .35 * h2(floor(g))) * (.6 + .4 * ch); float r = length(vec2(vW.x / 8.95, max(y - 4.4, 0.) / 3.)); float ch2 = y > 4.4 ? r : ax / 8.95;
  vec3 c = as * (mix(vec3(.16, .14, .22), uOs0 * .9 + uOs1 + .35, uKun) + vec3(1., .80, .52) * .9 * exp(-pow(max(ch2 - 1., 0.) * 3., 2.))); c += vec3(.04, .72, 1.) * 2.2 * smoothstep(1.075, 1.055, ch2) * smoothstep(1.02, 1.03, ch2) * (1. - uKun * .5); c = mix(c, vec3(.55, .6, .68) * (uKun + .1), uQor * smoothstep(16., 16.8, y)); ${OXIR} }` }));
  ich.visible = eshik.visible = false;
  // --- qor
  const n = innerWidth < 700 ? 420 : 700, qr = new Float32Array(n * 3); for (let i = 0; i < n * 3; i += 1) qr[i] = random();
  const qor = new BufferGeometry(); qor.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3)); qor.setAttribute('aR', new BufferAttribute(qr, 3));
  const qm = new Points(qor, mat({ vertexShader: 'attribute vec3 aR; uniform float uRes; varying float vA; void main(){ vec3 p = vec3((aR.x - .5) * 30. + sin(uTime * .9 + aR.y * 40.) * .6, mod(aR.y * 11. - uTime * 1.5, 11.), -mod(aR.z * 62. - uS * 1.0, 62.) + 8.); vA = 1. - tunel(p.z); vec4 q = viewMatrix * vec4(egil(p), 1.); gl_PointSize = clamp(58. / max(.5, -q.z), 1.2, 9.) * uRes; gl_Position = projectionMatrix * q; }',
    fragmentShader: 'varying float vA; void main(){ float r = length(gl_PointCoord - .5); if (r > .5 || vA < .5) discard; gl_FragColor = vec4(vec3(.86, .90, 1.) * mix(.62, 1., uKun), smoothstep(.5, .15, r) * .8); }', transparent: true, depthWrite: false })); qm.frustumCulled = false; qm.renderOrder = 5; scene.add(qm);
  return {
    /** Qaysi joy ko'rinadi. */
    joy(m) { U.uMuh.value = m; U.uDev.value.set(m === 0 || m === 4 ? 1 : 0, m === 0 ? 1 : 0); for (const [k, list] of Object.entries(joylar)) for (const o of list) o.visible = false; for (const o of joylar[m] || []) o.visible = true; },
    yogin() { qm.visible = U.uYog.value > 1.5; olchamlar?.yomgir(U.uYog.value === 1); },
    tunel(a, b) { U.uTun.value.set(a, b); const bor = a > b && b < 16 && a > -380; ich.visible = bor; eshik.visible = bor && a < 12; },
  };
}

/** Osmon: oy yoki quyosh, yulduz, bulut, uzoqdagi tog'lar. */
export const OSMON_F = /* glsl */`varying vec3 vD;
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float sh(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
void main(){ vec3 d = normalize(vD), c = osmon(d); vec3 o = normalize(vec3(.34, mix(.30, .16, smoothstep(.2, .55, uKun) * (1. - smoothstep(.6, 1., uKun))), -1.)); float m = dot(d, o), ob = step(2.2, uTum);
  vec3 oy = vec3(1., .93, .82) * (smoothstep(.99955, .99965, m) * .9 + .16 * pow(max(m, 0.), 700.) + .05 * pow(max(m, 0.), 60.));
  vec3 qu = mix(vec3(1.6, .75, .30), vec3(1.7, 1.45, 1.1), smoothstep(.6, 1., uKun)) * (smoothstep(.9988, .9992, m) * 3. + .55 * pow(max(m, 0.), 500.) + .20 * pow(max(m, 0.), 26.)) * uQuy; c += mix(oy * (1. - ob), qu, step(.3, uKun));
  vec2 g = d.xy / max(.2, abs(d.z)) * 90.; float y = h1(floor(g.x) * 37. + floor(g.y) * 113.); c += (1. - smoothstep(.2, .7, uKun)) * (1. - ob) * vec3(.7, .8, 1.) * step(.986, y) * smoothstep(.45, .0, length(fract(g) - .5)) * smoothstep(.12, .5, d.y) * .5;
  if (uKun > .3 && d.y > .02) { vec2 b = d.xz / (d.y + .12) * 1.1 + uTime * .006; float n = sh(b) * .55 + sh(b * 2.1 + 4.) * .28 + sh(b * 4.3) * .17; c = mix(c, (uOs0 * .6 + uOs2 * .4 + .55) * mix(1., .72, smoothstep(.55, .85, n)), smoothstep(mix(.52, .30, 1. - uQuy / max(uKun, .1)), .80, n) * smoothstep(.02, .16, d.y) * .8); }
  if (uMuh > 2.5 && uMuh < 3.5) { float a = atan(d.x, -d.z); for (int i = 0; i < 2; i += 1) { float f = float(i), h = .055 + .16 * sh(vec2(a * (5. - f * 1.6) + f * 9., 1.)) + .05 * sh(vec2(a * 17., 4.)); h *= 1. - f * .32; float k = smoothstep(h + .004, h - .004, d.y); vec3 t = mix(vec3(.030, .030, .062), uOs0 * .42 + vec3(.02, .05, .09), uKun) * (1.25 - f * .4); t = mix(t, mix(vec3(.12, .13, .20), vec3(.85, .88, .95), uKun), smoothstep(h - .055, h - .02, d.y + .02 * sh(vec2(a * 60., d.y * 80.))) * (1. - f) * .8); c = mix(c, mix(osmon(vec3(0., .02, 0.)), t, .72), k); } }
  gl_FragColor = vec4(yakun(c), 1.); }`;
