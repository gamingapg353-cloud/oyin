// «Strimer uyi»: hovli, uy, xona va undagi jihozlar. Hammasi kod bilan yasaladi. Xona 8 x 6 metr: stol orqa devorda (z = -3),
// eshik old devorda (z = 3), chap devorda katta oyna. Jihozlar KATALOG dagi darajasiga qarab almashadi: uy.jihoz(slot, daraja).
import * as THREE from 'three';
import { M, MAT, PI, abs, aylanma, birlashtir, chizma, clamp, cos, disk, egri, floor, guruh, halqa, kanvas, max, min, nurli, qirqim, qosh, quti, rangli, rasm, shar, shisha, silindr, sin, tagSoya, tekis, tozala, truba, urug, yozuvli } from 'strimer-asbob';
import { rgb } from 'strimer-pc';

export const X = 4, Z = 3, BAL = 2.9;                  // xonaning yarim eni, yarim bo'yi, balandligi
export const STOL = .75;
export const NB = { x: -.76, z: -2.42, ry: .5 }, PCJ = { x: 1.01, z: -2.56, ry: -.22 };
export const POCHTA = { x: 1.02, z: 1.3, ry: -.35 };         // YouTube yuborgan quti (eshik yonida)
export const TOSIQ = [];                               // yurganda o'tib bo'lmaydigan joylar: [x0, z0, x1, z1]
export const KALIT = { x: .74, y: 1.24, z: 2.985 };          // chiroq tugmasi (eshik yonida)
const tosiq = (x, z, w, d) => TOSIQ.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);

// Teshikli devor: a..b oralig'ida, teshiklar [a, b, pastki, yuqori]
function devor(g, mat, oq, joy, a, b, h, q, tesh = []) {
  const bol = [...new Set([a, b, ...tesh.flatMap((t) => [t[0], t[1]])])].sort((x, y) => x - y);
  const P = (s, e, y0, y1) => { if (e - s < .01 || y1 - y0 < .01) return; const w = e - s, m = (s + e) / 2; qosh(g, oq === 'x' ? quti(w, y1 - y0, q, .0015) : quti(q, y1 - y0, w, .0015), mat, oq === 'x' ? m : joy, (y0 + y1) / 2, oq === 'x' ? joy : m); };
  for (let i = 0; i < bol.length - 1; i++) { const s = bol[i], e = bol[i + 1], t = tesh.find((x) => x[0] <= s + .001 && x[1] >= e - .001); if (t) { P(s, e, 0, t[2]); P(s, e, t[3], h); } else P(s, e, 0, h); }
}
function oynaRomi(g, oq, joy, a, b, y0, y1, n = 2, c = rangli('#1c1d22', .4, .5)) {
  const P = (w, h, u, y, d = .07) => qosh(g, oq === 'x' ? quti(w, h, d, .004) : quti(d, h, w, .004), c, oq === 'x' ? u : joy, y, oq === 'x' ? joy : u), m = (a + b) / 2, h = y1 - y0, w = b - a;
  P(w, .05, m, y0 + .025); P(w, .05, m, y1 - .025); for (let i = 0; i <= n; i++) P(.05, h, a + .025 + (w - .05) * i / n, (y0 + y1) / 2);
  const s = qosh(g, oq === 'x' ? quti(w, h, .008, .001) : quti(.008, h, w, .001), shisha(.07), oq === 'x' ? m : joy, (y0 + y1) / 2, oq === 'x' ? joy : m); s.renderOrder = 4; s.castShadow = false;
}
const parda = (w, h, n, c) => { const g = new THREE.PlaneGeometry(w, h, n * 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + .5; p.setZ(i, sin(u * n * PI * 2) * .032 * (p.getY(i) > 0 ? .8 : 1.1)); } g.computeVertexNormals(); return new THREE.Mesh(g, M('parda' + c, () => new THREE.MeshStandardMaterial({ color: c, roughness: .95, side: 2, normalMap: MAT.mato(c, 12).normalMap }))); };

// ---------------------------------------------------------------- Osmon va shahar
function osmon(sahna) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: { v: { value: 0 } },
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 p; uniform float v; float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
      void main(){ vec3 d = normalize(p); float y = max(d.y, 0.); vec3 c = mix(vec3(.13, .072, .17), vec3(.013, .018, .058), smoothstep(0., .5, y)); c += vec3(.34, .13, .09) * exp(-y * 9.) * .75;
        vec2 q = vec2(atan(d.z, d.x) * 90., d.y * 120.), i = floor(q); float s = h(i); vec2 f = fract(q) - .5; c += step(.986, s) * smoothstep(.16, 0., length(f)) * smoothstep(.06, .4, y) * (.5 + .5 * sin(v * 2. + s * 900.)) * vec3(.9, .95, 1.1) * 1.5;
        vec3 o = normalize(vec3(-.62, .42, -.66)); float a = dot(d, o); c += smoothstep(.99905, .9993, a) * vec3(1.6, 1.5, 1.3) * (.82 + .18 * n(d.xy * 60.)) + pow(max(a, 0.), 260.) * vec3(.2, .22, .34);
        vec2 y2 = normalize(d.xz + 1e-5); float b = n(vec2(y2.x * 3. + v * .004, d.y * 11. + y2.y * 3.)) * .6 + n(vec2(y2.x * 8. - y2.y * 5., d.y * 26. + y2.y * 8. + v * .006)) * .4; c += smoothstep(.52, .9, b) * smoothstep(.02, .2, y) * (1. - smoothstep(.3, .7, y)) * vec3(.075, .055, .1);
        gl_FragColor = vec4(c, 1.); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(230, 32, 20), m); s.renderOrder = -5; sahna.add(s); return m;
}
function shahar(sahna) {
  const R = urug(77), P = [], N = [], U = [], I = [], C = [];
  const bino = (x, z, w, d, h, ry) => {
    if (abs(z - 22) < 20 && abs(x) < 130) { for (let i = 0; i < 4; i++) R(); return; }      // bu yerda ko'cha bor
    const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); g.rotateY(ry); g.translate(x, -.5, z);
    const b = P.length / 3, u0 = floor(R() * 12) / 12, v0 = floor(R() * 32) / 32, k = .5 + R() * .7, t = R();
    for (let i = 0; i < 24; i++) {
      for (let j = 0; j < 3; j++) { P.push(g.attributes.position.array[i * 3 + j]); N.push(g.attributes.normal.array[i * 3 + j]); }
      const f = floor(i / 4), eni = f < 2 ? d : w; U.push(u0 + g.attributes.uv.array[i * 2] * (f === 2 || f === 3 ? 0 : max(1, floor(eni / 1.5)) / 12), v0 + g.attributes.uv.array[i * 2 + 1] * (f === 2 || f === 3 ? 0 : max(1, floor(h / 2.4)) / 32)); C.push(k * (t < .3 ? .8 : 1), k * .92, k * (t < .3 ? 1.2 : .95));
    }
    for (const i of g.index.array) I.push(b + i); g.dispose();
  };
  for (let i = 0; i < 270; i++) { const a = R() * PI * 2, r = 56 + R() ** .7 * 110, h = 7 + R() ** 2.4 * (r > 70 ? 74 : 26); if (cos(a - PI / 2) > .8 && r < 80) continue; bino(cos(a) * r, sin(a) * r, 7 + R() * 9, 7 + R() * 9, h, floor(R() * 4) * .4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  sahna.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: rasm(chizma('oynalar'), { takror: [1, 1] }), vertexColors: true, color: new THREE.Color(1.15, 1.15, 1.15) })));
  // Minora: qizil chirog'i bilan
  const mg = guruh(sahna, -34, 0, -86), q = rangli('#20222b', .7); qosh(mg, silindr(.8, 3.4, 62, 8), q, 0, 31, 0); qosh(mg, silindr(5, 3, 5, 20), rangli('#2a2d3a', .5), 0, 58, 0); qosh(mg, silindr(5.1, 5.1, 1, 24), nurli('minora', '#ff5fa8', 2.4), 0, 58.4, 0); qosh(mg, silindr(.15, .5, 26, 6), q, 0, 74, 0); const c = qosh(mg, shar(.6, 10, 8), nurli('minoraQizil', '#ff2436', 6), 0, 87, 0); return c;
}
function hovli(sahna, uy) {
  const g = guruh(sahna), R = urug(5), tosh = rangli('#6d6c74', .85);
  const yer = new THREE.PlaneGeometry(130, 78); { const u = yer.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 130, u.getY(i) * 78); }
  qosh(g, yer, MAT.maysa(), 0, -.17, -26.05, -PI / 2);          // ko'cha tomoni strimer_kocha.js da
  for (let i = 0; i < 9; i++) qosh(g, quti(1.35, .05, .72, .02), tosh, (R() - .5) * .06, -.155, 4.75 + i * .85, 0, (R() - .5) * .04);
  qosh(g, quti(2.6, .1, 1.1, .015), rangli('#8a8890', .8), 0, -.12, 3.75); qosh(g, quti(1.9, .1, .55, .015), rangli('#8a8890', .8), 0, -.05, 3.45);
  qosh(g, quti(.95, .015, .5, .005), MAT.mato('#2b2a30', 16), 0, .008, 3.45);
  // Panjara, butalar, daraxtlar
  const yog = MAT.yogoch('#8a6a4c', .7);
  for (const [x, z, w, ry] of [[-4.9, 12.4, 7.4, 0], [4.9, 12.4, 7.4, 0], [-8.6, 4, 16.8, PI / 2], [8.6, 4, 16.8, PI / 2]]) { const f = guruh(g, x, 0, z, ry); for (let i = 0; i < w / .16; i++) qosh(f, quti(.09, 1.15, .025, .006), yog, -w / 2 + i * .16 + .05, .42, 0); for (const y of [.1, .8]) qosh(f, quti(w, .07, .03, .006), yog, 0, y, -.03); }
  tosiq(-4.9, 12.4, 7.4, .3); tosiq(4.9, 12.4, 7.4, .3); tosiq(-8.6, 4, .3, 17); tosiq(8.6, 4, .3, 17);
  const barg = ['#1c3a1e', '#244a22', '#17301f'].map((c) => rangli(c, .95)), top = (x, y, z, r) => { for (let i = 0; i < 9; i++) { const a = R() * 7, b = R() * r * .75; qosh(g, new THREE.IcosahedronGeometry(r * (.42 + R() * .35), 1), barg[floor(R() * 3)], x + cos(a) * b, y + (R() - .4) * r * .9, z + sin(a) * b, R() * 3, R() * 3); } };
  for (const [x, z, h] of [[-5.6, 7.4, 3.1], [5.9, 8.6, 3.5], [-6.9, 1.2, 2.8], [6.9, -1.6, 3.4]]) { qosh(g, silindr(.09, .16, h, 9), rangli('#3a2a1e', .95), x, h / 2 - .2, z); top(x, h, z, 1.25); tosiq(x, z, .5, .5); }
  for (let i = 0; i < 9; i++) { const x = (i < 5 ? -1.6 - i * .62 : 1.6 + (i - 5) * .75); top(x, .1, 3.72 + (i % 2) * .1, .3); }
  tosiq(-2.75, 3.6, 3, .8); tosiq(2.75, 3.6, 3, .8);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const x = s * 1, z = 4.9 + i * 2; qosh(g, silindr(.028, .034, .42, 12), MAT.qora(), x, .04, z); qosh(g, silindr(.034, .034, .07, 14), nurli('yolak', '#ffc78a', 3.2), x, .27, z); qosh(g, silindr(.05, .044, .02, 16), MAT.qora(), x, .315, z); }
  // Pochta qutisi
  qosh(g, quti(.07, 1, .07, .008), yog, 1.75, .3, 11.6); qosh(g, quti(.24, .2, .4, .05, 2), rangli('#c23b3b', .45), 1.75, .88, 11.6); tosiq(1.75, 11.6, .4, .5);
  birlashtir(g);
  // Uyning tashqarisi
  const t = guruh(uy), oqd = MAT.devor('#d9d5dc'), yq = MAT.yogoch('#a8744a', .6), qor = rangli('#17181d', .6, .2);
  const tesh = [[-3.4, -1.15, .5, 2.35], [-.5, .5, 0, 2.15], [1.15, 3.4, .5, 2.35]];
  devor(t, oqd, 'x', Z + .16, -X - .22, X + .22, BAL + .1, .1, tesh); devor(t, oqd, 'x', -Z - .16, -X - .22, X + .22, BAL + .1, .1); devor(t, oqd, 'z', -X - .16, -Z - .2, Z + .2, BAL + .1, .1, [[-2.2, 1.4, .7, 2.45]]); devor(t, oqd, 'z', X + .16, -Z - .2, Z + .2, BAL + .1, .1);
  for (let i = 0; i < 9; i++) { const y = .09 + i * .322; for (const s of [-1, 1]) qosh(t, quti(.58, .3, .03, .004), yq, s * .82, y, Z + .225); } qosh(t, quti(2.22, .72, .03, .004), yq, 0, 2.53, Z + .225);
  qosh(t, quti(9.9, .24, 8.4, .02), qor, 0, BAL + .3, .55); qosh(t, quti(9.7, .03, 8.2, .005), MAT.yogoch('#c08d5e', .55), 0, BAL + .165, .55);
  qosh(t, quti(9.72, .02, .02, .004), nurli('tomLed', '#ffb46b', 4.2), 0, BAL + .165, 4.72); for (const s of [-1, 1]) qosh(t, quti(.02, .02, 8.2, .004), nurli('tomLed', '#ffb46b', 4.2), s * 4.9, BAL + .165, .6);
  for (const s of [-1, 1]) qosh(t, quti(.1, BAL + .3, .1, .01), qor, s * 4.6, BAL / 2, 4.5);
  for (const s of [-1, 1]) { qosh(t, silindr(.05, .05, .26, 16), qor, s * .82, 1.8, Z + .3); for (const k of [-1, 1]) qosh(t, disk(.042, 18), nurli('eshikChiroq', '#ffcf96', 7), s * .82, 1.8 + k * .131, Z + .3, -k * PI / 2); }
  qosh(t, tekis(.24, .24), yozuvli('uyRaqam', 256, 256, (x) => { x.fillStyle = '#17181d'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#ffd9a8'; x.font = '800 150px "Segoe UI",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('14', 128, 138); }, { emissive: '#ffd9a8', emissiveIntensity: .05 }), .82, 1.4, Z + .245);
  oynaRomi(t, 'x', Z + .1, -3.4, -1.15, .5, 2.35); oynaRomi(t, 'x', Z + .1, 1.15, 3.4, .5, 2.35); oynaRomi(t, 'z', -X - .1, -2.2, 1.4, .7, 2.45, 3); birlashtir(t);
}

// ---------------------------------------------------------------- Xona
const adras = () => M('adras', () => new THREE.MeshStandardMaterial({ map: rasm(chizma('gilam'), { takror: [1.6, 1.6] }), roughness: 1 }));
function xona(uy) {
  const g = guruh(uy), dv = MAT.devor('#8f879c'), oq = rangli('#d8d4de', .55), yq = MAT.yogoch('#8f7a64', .5);
  qosh(g, quti(X * 2, .08, Z * 2, .001), MAT.pol(), 0, -.04, 0);
  const shift = MAT.devor('#a39dac'); qosh(g, quti(X * 2, .06, Z * 2, .001), shift, 0, BAL + .03, 0); for (const x of [-2.6, 0, 2.6]) qosh(g, quti(.16, .14, Z * 2, .01), yq, x, BAL - .07, 0);
  devor(g, MAT.gisht(), 'x', -Z - .05, -X, X, BAL, .1); devor(g, dv, 'z', -X - .05, -Z, Z, BAL, .1, [[-2.2, 1.4, .7, 2.45]]); devor(g, dv, 'z', X + .05, -Z, Z, BAL, .1); devor(g, dv, 'x', Z + .05, -X, X, BAL, .1, [[-3.4, -1.15, .5, 2.35], [-.5, .5, 0, 2.15], [1.15, 3.4, .5, 2.35]]);
  for (const [x, z, w, d] of [[0, -Z + .01, X * 2, .02], [-X + .01, 0, .02, Z * 2], [X - .01, 0, .02, Z * 2], [-2.27, Z - .01, 3.46, .02], [2.27, Z - .01, 3.46, .02]]) qosh(g, quti(w, .09, d, .003), oq, x, .045, z);
  for (const s of [-1, 1]) qosh(g, quti(.09, 2.2, .28, .006), oq, s * .52, 1.1, Z + .05); qosh(g, quti(1.13, .09, .28, .006), oq, 0, 2.19, Z + .05);
  qosh(g, quti(.22, .04, 3.8, .006), oq, -X + .09, .69, -.4);                                                                                // deraza tokchasi
  // Pardalar
  const karniz = rangli('#1d1e24', .4, .6); qosh(g, silindr(.013, .013, 4.4, 10), karniz, -X + .13, 2.6, -.4, PI / 2); for (const z of [-2.35, 1.55]) { const p = parda(.62, 2.5, 5, '#54406e'); p.position.set(-X + .13, 1.33, z); p.rotation.y = PI / 2; p.castShadow = p.receiveShadow = true; g.add(p); }
  qosh(g, quti(.085, .085, .014, .008, 2), oq, KALIT.x, KALIT.y, KALIT.z - .002); qosh(g, quti(.05, .056, .014, .005, 2), rangli('#f4f2f6', .3), KALIT.x, KALIT.y, KALIT.z - .01, .1); qosh(g, quti(.012, .004, .003, .001), nurli('kalitLed', '#c6ff4a', 3), KALIT.x, KALIT.y - .034, KALIT.z - .01);
  // Karavot
  const k = guruh(g, 3.02, 0, .35); qosh(k, quti(1.75, .26, 2.12, .03), MAT.yogoch('#6e4a33'), 0, .19, 0); qosh(k, quti(1.62, .2, 2, .07, 3), rangli('#e8e4ea', .95), 0, .4, 0); qosh(k, quti(1.7, .12, 1.42, .055, 3), MAT.mato('#3d3560', 7), 0, .49, .3); qosh(k, quti(1.71, .03, .34, .014, 2), rangli('#e9e5ee', .95), 0, .552, -.31); qosh(k, quti(1.75, .95, .09, .035, 3), MAT.mato('#5a4b7c', 8), 0, .62, -1.05);
  for (const x of [-.4, .4]) qosh(k, quti(.58, .15, .38, .07, 3), rangli('#f1eef4', .95), x, .58, -.76, -.28); qosh(k, quti(.4, .13, .3, .06, 3), adras(), .02, .62, -.5, -.5); tagSoya(k, 2.3, 2.7); tosiq(3.02, .35, 1.75, 2.15);
  // Gilam va yumshoq kreslo
  const gl = qosh(g, new THREE.PlaneGeometry(3, 2.1), MAT.gilam(), -.1, .006, .35, -PI / 2); gl.castShadow = false; qosh(g, quti(3.02, .01, 2.12, .004), rangli('#3b0d18', 1), -.1, .0005, .35);
  const bb = guruh(g, -2.35, 0, 1.55, .5); { const s = new THREE.SphereGeometry(.46, 28, 20), p = s.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i); const z = p.getZ(i); if (y < -.2) y = -.2 - (y + .2) * -.12; p.setXYZ(i, p.getX(i) * 1.02, y + (z < 0 ? -z * .55 : 0) - (z > 0 && y > 0 ? y * .42 : 0), z * 1.05); } s.computeVertexNormals(); qosh(bb, s, MAT.mato('#b8462f', 7), 0, .23, 0); } tagSoya(bb, 1.4, 1.4); tosiq(-2.35, 1.55, .9, .9);
  // Kitob javoni (old devor, chapda)
  const jv = guruh(g, -2.3, 0, Z - .2, PI), R = urug(13), KR = ['#c94f3d', '#e0a63a', '#2f7d73', '#3b4e8f', '#e8e2d2', '#6b3f7e', '#1f2130', '#8fb35a']; for (const s of [-1, 1]) qosh(jv, quti(.03, .46, .3, .003), yq, s * .85, .23, 0); for (const y of [.02, .45]) qosh(jv, quti(1.72, .03, .3, .003), yq, 0, y, 0);
  { let x = -.8; while (x < .4) { const w = .018 + R() * .03, h = .22 + R() * .13; qosh(jv, quti(w, h, .19 + R() * .04, .003), rangli(KR[floor(R() * 8)], .7), x + w / 2, .035 + h / 2, -.02); x += w + .002; } } qosh(jv, shar(.1, 24, 16), yozuvli('top', 256, 128, (x) => { x.fillStyle = '#f2f2f4'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#17181d'; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { x.beginPath(); for (let k = 0; k < 5; k++) x.lineTo(i * 44 + (j % 2) * 22 + cos(k * 1.257) * 11, 16 + j * 32 + sin(k * 1.257) * 11); x.fill(); } }), .62, .135, 0); tagSoya(jv, 2, .6); tosiq(-2.3, Z - .2, 1.75, .36);
  // O'simlik
  const os = guruh(g, -3.45, 0, -2.45); qosh(os, aylanma([[0, 0], [.15, 0], [.2, .3], [.21, .36], [.18, .36], [.17, .3], [0, .3]]), rangli('#d9d2c4', .8), 0, 0, 0); { const b = new THREE.SphereGeometry(.17, 12, 8), p = b.attributes.position; for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) * .52); p.setZ(i, p.getZ(i) * .07); p.setY(i, p.getY(i) * 1.35 + .2); } b.computeVertexNormals(); for (let i = 0; i < 13; i++) { const a = i * 2.4, e = .25 + (i % 4) * .22, h = .55 + (i % 5) * .2, x = cos(a) * e * .55, z = sin(a) * e * .55; qosh(os, truba([[0, .3, 0], [x * .3, h * .7, z * .3], [x, h, z]], .006, 8, 5), rangli('#4d6b32', .8)); const m = qosh(os, b, rangli(i % 3 ? '#2f6b3a' : '#418a45', .55), x, h, z); m.rotation.set(0, -a + PI / 2, 0); m.rotateX(.6 + e); } } tagSoya(os, .8, .8); tosiq(-3.45, -2.45, .5, .5);
  // Tortmali tumba: choynak va piyola, ustida router
  const tm = guruh(g, 1.66, 0, -2.72); qosh(tm, quti(.62, .58, .46, .012), rangli('#e6e2ea', .5), 0, .31, 0); for (let i = 0; i < 2; i++) { qosh(tm, quti(.56, .24, .012, .006), rangli('#f3f0f6', .45), 0, .18 + i * .27, .235); qosh(tm, quti(.16, .012, .018, .005), MAT.tilla(), 0, .26 + i * .27, .248); } tagSoya(tm, .9, .8);
  const ch = guruh(tm, .2, .6, .1, -.6), ko = rangli('#1f4f9c', .18), op = rangli('#f4f5f8', .15); qosh(ch, aylanma([[0, 0], [.03, 0], [.034, .006], [.056, .04], [.05, .075], [.03, .09], [.028, .096], [0, .1]]), ko); qosh(ch, shar(.008, 10, 8), MAT.tilla(), 0, .108, 0); qosh(ch, truba([[.05, .035, 0], [.075, .05, 0], [.088, .085, 0]], .008, 10, 8), ko); qosh(ch, truba([[-.048, .07, 0], [-.085, .07, 0], [-.08, .035, 0], [-.052, .028, 0]], .005, 14, 6), ko); qosh(ch, aylanma([[0, 0], [.016, 0], [.018, .006], [.036, .035], [.034, .035], [.016, .009], [0, .009]]), op, .1, 0, .07);
  // Kichik muzlatgich, konditsioner, soat, chiroq tugmasi, surat
  const mz = guruh(g, 3.6, 0, -2.6); qosh(mz, quti(.55, .82, .55, .03, 2), rangli('#c9ccd6', .25, .7), 0, .43, 0); qosh(mz, quti(.5, .72, .02, .008), rangli('#15171e', .12, .4), 0, .43, .276); qosh(mz, quti(.012, .4, .03, .005), MAT.metall(), -.21, .45, .3); for (let i = 0; i < 4; i++) qosh(mz, silindr(.028, .028, .12, 16), rangli(['#c6ff4a', '#ff4f6d', '#49c6ff', '#ffb13d'][i], .3, .6), -.12 + i * .08, .9, .05 + (i % 2) * .08); tagSoya(mz, .85, .85); tosiq(3.6, -2.6, .6, .6);
  qosh(g, quti(.95, .28, .21, .05, 3), rangli('#eceaf0', .4), 3.2, 2.55, Z - .12); qosh(g, quti(.86, .015, .02, .004), rangli('#8a8892', .5), 3.2, 2.44, Z - .225);
  qosh(g, quti(.08, .12, .012, .006), rangli('#f2f0f5', .4), .78, 1.15, Z - .007); qosh(g, quti(.035, .055, .012, .004), rangli('#ffffff', .3), .78, 1.15, Z - .016);
  // Afishalar: strimdagi uchta o'yin
  const af = (nom, chiz, z, y) => { const p = guruh(g, X - .012, y, z, -PI / 2); qosh(p, quti(.66, .92, .02, .004), rangli('#141519', .4)); qosh(p, tekis(.61, .87), yozuvli('afisha' + nom, 488, 696, (x, w, h) => { chiz(x, w, h); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '900 74px "Segoe UI",Arial'; x.fillText(nom, w / 2, h - 58, w - 50); }), 0, 0, .0112); };
  const gr = (x, w, h, ...c) => { const q = x.createLinearGradient(0, 0, 0, h); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); x.fillStyle = q; x.fillRect(0, 0, w, h); };
  af('KUB YUGUR', (x, w, h) => { gr(x, w, h, '#3a7bd5', '#8fd3ff', '#ffe3a3'); x.fillStyle = '#3f8f3a'; x.fillRect(0, 470, w, 40); x.fillStyle = '#7a4f2d'; x.fillRect(0, 505, w, 200); x.save(); x.translate(250, 330); x.rotate(-.18); x.fillStyle = '#ff9a3d'; x.fillRect(-85, -85, 170, 170); x.fillStyle = '#e07a1f'; x.fillRect(-85, 45, 170, 40); x.fillStyle = '#23160c'; x.fillRect(-45, -30, 26, 44); x.fillRect(25, -30, 26, 44); x.restore(); }, 1.75, 1.62);
  af('NISHON', (x, w, h) => { gr(x, w, h, '#2b1030', '#c0392b', '#ff9d4d'); x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.arc(244, 290, 128, 0, 7); x.moveTo(244, 110); x.lineTo(244, 230); x.moveTo(244, 350); x.lineTo(244, 470); x.moveTo(64, 290); x.lineTo(184, 290); x.moveTo(304, 290); x.lineTo(424, 290); x.stroke(); x.fillStyle = '#17181d'; x.beginPath(); x.roundRect(174, 222, 140, 130, 26); x.fill(); x.fillStyle = '#4ff5e0'; x.fillRect(196, 262, 96, 24); }, .85, 1.62);
  af('TUNGI POYGA', (x, w, h) => { gr(x, w, h, '#0a0a24', '#4b1c7a', '#ff4f8b'); x.fillStyle = '#ffd34d'; x.beginPath(); x.arc(244, 330, 110, 0, 7); x.fill(); x.fillStyle = '#12122a'; x.beginPath(); x.moveTo(0, 700); x.lineTo(210, 360); x.lineTo(278, 360); x.lineTo(488, 700); x.fill(); x.fillStyle = '#4ff5e0'; for (let i = 0; i < 6; i++) x.fillRect(241 - i, 375 + i * i * 9, 6 + i * 2, 8 + i * 5); x.fillStyle = '#e8203a'; x.beginPath(); x.roundRect(170, 480, 150, 62, 18); x.fill(); x.fillStyle = '#fff'; x.fillRect(182, 508, 28, 10); x.fillRect(280, 508, 28, 10); }, -.05, 1.62);
  tosiq(0, -2.6, 2.4, .82); tosiq(1.66, -2.72, .64, .5);
  // Poyabzal gilamchasi, skeytbord
  qosh(g, quti(.8, .012, .5, .004), MAT.mato('#2a2832', 14), 0, .007, Z - .35); const sk = new THREE.Group(); qosh(sk, quti(.018, .78, .2, .009), rangli('#e2553a', .6), 0, 0, 0, 0, 0, .1); for (const y of [-.24, .24]) for (const z of [-.06, .06]) qosh(sk, silindr(.026, .026, .03, 14), rangli('#f4e9cf', .5), -.05 - y * .1, y, z, PI / 2);
  // Devordagi soat o'qlari (haqiqiy vaqt)
  const st = guruh(uy, X - .02, 2.05, -1.3, -PI / 2); qosh(st, silindr(.17, .17, .03, 40), rangli('#f1eee8', .6), 0, 0, 0, PI / 2); qosh(st, halqa(.172, .012, 44, 8), rangli('#17181d', .4), 0, 0, .008); for (let i = 0; i < 12; i++) qosh(st, quti(.006, i % 3 ? .014 : .028, .002, .0005), MAT.qora(), sin(i * PI / 6) * .145, cos(i * PI / 6) * .145, .017, 0, 0, -i * PI / 6);
  const oqlar = [[.085, .009], [.125, .006]].map(([l, w]) => { const q = guruh(st, 0, 0, .021); q.userData.erkin = true; qosh(q, quti(w, l, .003, .001), MAT.qora(), 0, l / 2 - .012, 0); return q; }); birlashtir(st);
  birlashtir(g);
  // Shift chirog'i
  const l = guruh(uy, 0, BAL, .3), lamp = nurli('lampa', '#ffdcae', 5); qosh(l, silindr(.05, .05, .02, 20), MAT.qora(), 0, -.15, 0); qosh(l, silindr(.004, .004, .42, 8), MAT.qora(), 0, -.36, 0); qosh(l, aylanma([[.02, .13], [.05, .12], [.2, 0], [.205, 0], [.055, .135], [.02, .15]], 36), M('soyabon', () => new THREE.MeshStandardMaterial({ color: '#23242b', roughness: .5, side: 2 })), 0, -.7, 0); qosh(l, shar(.055, 18, 12), lamp, 0, -.65, 0); birlashtir(l);
  // Eshik
  const es = guruh(uy, -.49, 0, Z + .1); es.userData.erkin = true; qosh(es, quti(.98, 2.12, .05, .006), MAT.yogoch('#7a4a2c', .4), .49, 1.07, 0); for (const y of [.55, 1.1, 1.65]) for (const z of [-.027, .027]) qosh(es, quti(.6, .34, .008, .003), shisha(.5, '#ffdcae'), .5, y, z); for (const z of [-.05, .05]) { qosh(es, silindr(.012, .012, .13, 12), MAT.tilla(), .87, 1.03, z, 0, 0, PI / 2); qosh(es, quti(.05, .18, .01, .004), MAT.tilla(), .9, 1.03, z * .6); } birlashtir(es);
  return { oqlar, eshik: es, lamp };
}

// ---------------------------------------------------------------- Jihozlar (daraja 0 — boshidagi eskisi)
const tugmalar = (g, qat, eni, q, mat, o = {}) => { for (let j = 0; j < qat; j++) { let x = -eni / 2; const n = o.n || 15; for (let i = 0; i < n; i++) { const w = j === 0 && i === 5 ? eni / n * 6 : eni / n; if (x + w > eni / 2 + .001) break; const m = o.rang && ((j === qat - 1 && i === 0) || (j === 1 && i === n - 2)) ? o.rang : mat; qosh(g, quti(w - .0025, .008, q - .0025, .002), m, x + w / 2, o.y || .014, (qat / 2 - .5 - j) * q); x += w; } } };
const monitorYasa = (g, w, h, y, R, c, o = {}) => {
  const scr = qosh(g, R ? egri(w, h, R) : tekis(w, h), o.mat, 0, y, 0); scr.userData.erkin = true; scr.castShadow = scr.receiveShadow = false; const b = o.b || .012;
  if (R) { const n = 14; for (let i = 0; i < n; i++) { const a = ((i + .5) / n - .5) * (w + b * 2) / R; qosh(g, quti((w + b * 2) / n + .003, h + b * 2, .02, .003), c, sin(a) * R, y, R - cos(a) * R - .013, 0, -a, 0); } } else qosh(g, quti(w + b * 2, h + b * 2 + (o.past || 0), o.q || .022, o.r || .006), c, 0, y - (o.past || 0) / 2, -(o.q || .022) / 2 - .002);
  return scr;
};
const oyoq = (g, y, c) => { qosh(g, quti(.05, y - STOL + .02, .022, .006), c, 0, (y + STOL) / 2, -.075); qosh(g, quti(.09, .07, .06, .01), c, 0, y, -.045); };
const ushlagich = (g, x0, z0, x1, y1, z1, c) => { qosh(g, silindr(.017, .02, .05, 16), c, x0, STOL + .025, z0); const a = [x0, STOL + .05, z0], b = [x0 - .03, STOL + .42, z0 + .1], d = [x1, y1, z1]; for (const [p, q] of [[a, b], [b, d]]) for (const s of [-.009, .009]) qosh(g, truba([[p[0] + s, p[1], p[2]], [(p[0] + q[0]) / 2 + s, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [q[0] + s, q[1], q[2]]], .0055, 4, 8), c); qosh(g, shar(.017, 14, 10), c, ...b); qosh(g, shar(.013, 14, 10), c, ...d); };
const karniz6 = (r) => [...Array(6)].map((_, i) => [cos(i * PI / 3) * r, sin(i * PI / 3) * r]);
const EKRAN = { w: [.42, .531, .6, .75], h: [.236, .299, .3375, .422], y: [1.03, 1.06, 1.07, 1.105], R: [0, 0, 1.15, 1.35] };
export const ekranJoyi = (d) => ({ w: EKRAN.w[d], h: EKRAN.h[d], y: EKRAN.y[d], z: -2.66, yuq: EKRAN.y[d] + EKRAN.h[d] / 2 });
// Qo'shimcha ekranlar asosiy monitorning o'ng yonida: bittasi yonma-yon, ikkitasi ustma-ust. Hammasi bitta tekislikda
export const YON = { w: .42, h: .236, ora: .024 };
export const yonJoyi = (d, n) => { const e = ekranJoyi(d), x = e.w / 2 + YON.ora + YON.w / 2, y = max(e.y, 1.02), q = (YON.h + YON.ora) / 2; return n === 0 ? [] : n === 1 ? [{ x, y }] : [{ x, y: y + q }, { x, y: y - q }]; };
// Kamera sig'dirishi kerak bo'lgan to'rtburchak (metrda)
export const ekranHaddi = (d, n) => { const e = ekranJoyi(d), l = yonJoyi(d, n), q = d === 0 ? .03 : .01; let x0 = -e.w / 2 - q, x1 = e.w / 2 + q, y0 = e.y - e.h / 2 - q, y1 = e.y + e.h / 2 + q; for (const p of l) { x1 = max(x1, p.x + YON.w / 2 + .01); y0 = min(y0, p.y - YON.h / 2 - .01); y1 = max(y1, p.y + YON.h / 2 + .01); } return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, z: e.z }; };

const JIHOZ = {
  monitor(g, d, u) {
    const e = ekranJoyi(d), q = guruh(g, 0, 0, e.z), c = [rangli('#8d897d', .55), MAT.qora(), rangli('#1a1b21', .35, .4), rangli('#e4e5ec', .35, .3)][d];
    g.userData.ekran = monitorYasa(q, e.w, e.h, e.y, e.R, c, { mat: u.ekranMat, b: [.03, .007, .009, .008][d], past: [.03, .012, 0, 0][d], q: d ? .02 : .05, r: d ? .006 : .015 });
    oyoq(q, e.y, c); if (d === 0) { qosh(q, silindr(.11, .12, .018, 28), c, 0, STOL + .009, -.05); qosh(q, silindr(.004, .004, .003, 8), nurli('monLed', '#54ff8a', 3), .2, e.y - e.h / 2 - .044, .0015, PI / 2); }
    if (d === 1) { qosh(q, quti(.22, .012, .17, .005), c, 0, STOL + .007, -.03); }
    if (d >= 2) { for (const s of [-1, 1]) qosh(q, quti(.028, .014, .24, .005), c, s * .1, STOL + .008, .01, 0, s * .75, 0); const l = qosh(q, halqa(.075, .004, 40, 8), rgb('monOrqa', { tez: .2 }), 0, e.y, -.075); l.castShadow = false; }
  },
  // Ikkinchi va uchinchi ekran: ustunga osilgan ingichka monitorlar
  ekran(g, d, u) {
    if (!d) return; const l = u.namuna ? [{ x: d === 2 ? -.225 : 0, y: 1.02 }, { x: .225, y: 1.02 }].slice(0, d) : yonJoyi(u.monitor || 0, d), z = ekranJoyi(0).z, c = MAT.qora(), px = l[0].x, yb = max(...l.map((p) => p.y)); g.userData.yon = l.map((p, i) => monitorYasa(guruh(g, 0, 0, z), YON.w, YON.h, 0, 0, rangli('#1a1b21', .35, .4), { mat: [u.ekran2Mat, u.ekran3Mat][i] || u.ekranMat, b: .006, q: .016, r: .005 })); g.userData.yon.forEach((s, i) => s.parent.position.set(l[i].x, l[i].y, z));
    for (const x of u.namuna ? l.map((p) => p.x) : [px]) { qosh(g, silindr(.016, .016, yb - STOL + .06, 16), MAT.metall(), x, (yb + STOL) / 2 + .03, z - .1); qosh(g, silindr(.05, .055, .016, 24), c, x, STOL + .009, z - .1); } for (const p of l) { qosh(g, quti(.05, .05, .07, .008), c, p.x, p.y, z - .06); qosh(g, quti(.12, .1, .012, .004), c, p.x, p.y, z - .024); }
  },
  klaviatura(g, d) {
    const k = guruh(g, 0, STOL, -2.27), W = [.44, .44, .38, .33][d], D = [.15, .142, .135, .125][d];
    if (d === 0) { qosh(k, quti(W, .016, D, .006), rangli('#cfc7b2', .7), 0, .008, 0, .03); tugmalar(k, 5, W - .03, .025, rangli('#e4dfd0', .65), { y: .018 }); return; }
    qosh(k, quti(W, .02, D, .006), [0, MAT.qora(), rangli('#1b1c23', .4, .4), rangli('#c9ccd8', .28, .85)][d], 0, .01, 0, .045);
    if (d >= 2) { const l = qosh(k, tekis(W - .016, D - .014), rgb('klav' + d, { yoyi: d === 2 ? 1 / .38 : 1 / .33, tez: .3, kuch: 2.8 }), 0, .0212, 0, -PI / 2 + .045); l.castShadow = false; qosh(k, quti(W + .002, .003, D + .002, .001), rgb('klavT', { yoyi: 3 }), 0, .003, 0); }
    tugmalar(k, d === 3 ? 6 : 5, W - .022, d === 3 ? .0185 : .0245, d === 3 ? rangli('#f1f1f6', .5) : rangli('#26272f', .5), { y: .029, n: d === 1 ? 17 : 15, rang: d === 3 ? rangli('#8b5cff', .5) : rangli('#c6ff4a', .5) });
    if (d === 3) qosh(k, silindr(.009, .009, .012, 18), MAT.tilla(), W / 2 - .02, .033, -D / 2 + .02);
  },
  sichqoncha(g, d) {
    const k = guruh(g, .335, STOL, -2.27), c = [rangli('#d6cfbc', .55), MAT.qora(), rangli('#1d1e26', .3, .3), rangli('#f0f0f6', .35)][d];
    if (d) { const gl = d > 1; qosh(g, quti(gl ? .92 : .3, .004, gl ? .38 : .26, .002), M('gilamcha' + d, () => new THREE.MeshStandardMaterial({ color: '#17181f', roughness: .95, normalMap: MAT.mato('#17181f', 16).normalMap })), gl ? .03 : .335, STOL + .002, gl ? -2.3 : -2.27); if (d === 3) for (const z of [-2.489, -2.111]) qosh(g, quti(.92, .003, .003, .001), rgb('gilL', { yoyi: 1.4 }), .03, STOL + .005, z); }
    const s = new THREE.SphereGeometry(1, 24, 16), p = s.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i); const z = p.getZ(i); if (y < 0) y *= .16; p.setXYZ(i, p.getX(i) * .031 * (1 - .12 * z * z), y * .034 * (1 - .18 * z), z * .058); } s.computeVertexNormals(); qosh(k, s, c, 0, .009, 0); qosh(k, silindr(.0055, .0055, .008, 14), d > 1 ? rgb('gild') : MAT.kulrang(), 0, .034, -.032, 0, 0, PI / 2);
    if (d === 2) qosh(k, halqa(.03, .0016, 30, 6), rgb('sich'), 0, .008, .018, PI / 2); if (d < 3) qosh(k, truba([[0, .012, -.058], [.02, .006, -.15], [-.05, .006, -.28], [.05, .006, -.38]], .0022, 20, 6), d ? MAT.qora() : rangli('#bdb59f', .7)); else qosh(k, quti(.012, .002, .03, .0008), rgb('sich3'), 0, .036, .03, .3);
  },
  mikrofon(g, d) {
    if (d === 0) return; const m = MAT.qora(), tor = M('tor', () => new THREE.MeshStandardMaterial({ color: '#8f939e', roughness: .35, metalness: .9, normalMap: MAT.mato('#777', 30).normalMap }));
    if (d === 1) { const k = guruh(g, -.4, STOL, -2.3, .3); for (let i = 0; i < 3; i++) qosh(k, truba([[0, .05, 0], [cos(i * 2.1) * .05, .004, sin(i * 2.1) * .05]], .004, 4, 7), m); qosh(k, silindr(.004, .004, .07, 8), m, 0, .08, 0); qosh(k, silindr(.02, .02, .07, 22), m, 0, .14, 0); qosh(k, shar(.021, 20, 14), tor, 0, .185, 0); qosh(k, silindr(.003, .003, .003, 8), nurli('mikLed', '#ff3b4e', 4), 0, .15, .0205, PI / 2); return; }
    const c = d === 2 ? m : rangli('#26272f', .3, .7), h = [-.42, 1.035, -2.14]; ushlagich(g, -1.08, -2.86, h[0] - .05, h[1] + .05, h[2] - .1, c); const k = guruh(g, ...h, .72);
    if (d === 2) { qosh(k, silindr(.026, .026, .075, 26), rangli('#2c2d35', .35, .6), 0, -.035, 0); qosh(k, silindr(.0265, .0265, .07, 26), tor, 0, .035, 0); qosh(k, silindr(.027, .027, .006, 26), MAT.tilla(), 0, .002, 0); qosh(k, halqa(.045, .004, 34, 8), m, 0, 0, 0, PI / 2); qosh(k, halqa(.055, .003, 36, 6), m, .01, .03, .085); qosh(k, disk(.054, 32), M('filtr', () => new THREE.MeshStandardMaterial({ color: '#101015', transparent: true, opacity: .55, side: 2, roughness: 1 })), .01, .03, .085); } else { k.rotation.x = .25; qosh(k, silindr(.031, .031, .1, 30), rangli('#1b1c22', .55), 0, 0, 0, PI / 2); qosh(k, silindr(.0325, .0325, .052, 30), MAT.mato('#23242b', 30), 0, 0, .072, PI / 2); qosh(k, shar(.0325, 24, 14), MAT.mato('#23242b', 30), 0, 0, .096); qosh(k, halqa(.0325, .0028, 40, 8), rgb('mik', { tez: .4 }), 0, 0, .046); qosh(k, silindr(.026, .02, .03, 24), rangli('#2f303a', .3, .6), 0, 0, -.063, PI / 2); qosh(k, quti(.085, .012, .03, .004), c, 0, .04, -.01); }
  },
  kamera(g, d, u) {
    if (d === 0) return; const e = ekranJoyi(u.monitor || 0), k = guruh(g, 0, e.yuq + [0, .03, .03, .012][d], e.z + .005), c = MAT.qoraYal(), linza = rangli('#0a0d1c', .02, .4), q = nurli('kamLed', '#ff3b4e', 5);
    if (d === 1) { qosh(k, shar(.024, 22, 16), rangli('#d8dae2', .4), 0, .016, 0); qosh(k, quti(.03, .02, .04, .004), MAT.kulrang(), 0, -.008, -.012); qosh(k, silindr(.013, .013, .006, 20), c, 0, .016, .022, PI / 2); qosh(k, shar(.0085, 14, 10), linza, 0, .016, .022); qosh(k, silindr(.0018, .0018, .002, 8), q, .014, .026, .0205, PI / 2); return; }
    if (d === 2) { qosh(k, quti(.095, .03, .028, .012, 3), rangli('#17181f', .3, .4), 0, .008, 0); qosh(k, silindr(.0125, .0125, .006, 24), c, 0, .008, .015, PI / 2); qosh(k, shar(.0088, 16, 10), linza, 0, .008, .015); for (const s of [-1, 1]) qosh(k, quti(.016, .004, .002, .0008), nurli('kamYor', '#ffe9c9', 4), s * .032, .008, .0142); qosh(k, silindr(.0018, .0018, .002, 8), q, .026, .017, .0142, PI / 2); return; }
    qosh(k, quti(.02, .02, .02, .004), MAT.kulrang(), 0, 0, -.01); qosh(k, quti(.118, .068, .036, .01, 2), rangli('#1c1d23', .6), 0, .046, -.008); qosh(k, quti(.05, .02, .03, .006), rangli('#1c1d23', .6), .0, .086, -.008); qosh(k, silindr(.032, .034, .05, 32), c, -.012, .044, .034, PI / 2); qosh(k, silindr(.034, .032, .014, 32), rangli('#2b2c34', .5), -.012, .044, .062, PI / 2); qosh(k, shar(.026, 22, 14), linza, -.012, .044, .052); qosh(k, halqa(.0325, .0014, 34, 6), rangli('#d2362f', .4), -.012, .044, .0695); qosh(k, silindr(.0024, .0024, .003, 8), q, .04, .07, .0108, PI / 2);
  },
  chiroq(g, d) {
    const oq = nurli('halqaNur', '#ffeeda', 3.2), p = nurli('panelNur', '#fff0de', 1.35), m = MAT.qora();
    if (d === 1) { const k = guruh(g, -1.42, 0, -2.5, .62); for (let i = 0; i < 3; i++) qosh(k, truba([[0, .3, 0], [cos(i * 2.1) * .26, .01, sin(i * 2.1) * .26]], .008, 4, 7), m); qosh(k, silindr(.009, .011, 1.25, 12), m, 0, .8, 0); qosh(k, halqa(.17, .02, 50, 10), m, 0, 1.6, -.008); const h = qosh(k, halqa(.17, .015, 50, 10), oq, 0, 1.6, .008); h.castShadow = false; }
    if (d >= 2) for (const s of [-1, 1]) { const x = s * 1.2 + (s > 0 ? .04 : 0), k = guruh(g, x, 0, -2.86, -s * .5); qosh(k, silindr(.011, .011, 1.02, 12), m, 0, STOL + .5, 0); qosh(k, quti(.05, .04, .06, .006), m, 0, STOL + .02, 0); const h = guruh(k, 0, 1.78, .04); h.rotation.x = .3; qosh(h, quti(.3, .21, .02, .008), rangli('#e8e9ef', .4), 0, 0, 0); qosh(h, quti(.278, .188, .006, .004), p, 0, 0, .0105); }
    if (d === 3) { const s = qirqim(karniz6(.122), .022, .004), r = [[-2.05, 1.95], [-2.27, 1.823], [-2.05, 1.696], [-2.27, 2.077], [-2.49, 1.95], [-1.83, 2.077], [1.98, 2.2], [2.2, 2.327], [2.2, 2.073], [2.42, 2.2], [2.64, 2.327]]; r.forEach(([x, y], i) => { qosh(g, s, m, x, y, -Z + .02); const h = qosh(g, new THREE.ShapeGeometry(new THREE.Shape(karniz6(.112).map((q) => new THREE.Vector2(...q)))), M('olti' + i, () => { const q = rgb('oltiA' + i, { bosh: i * .09, yoyi: .02, tez: .06, kuch: 1.25 }); return q; }), x, y, -Z + .0355); h.castShadow = false; }); }
  },
  quloqchin(g, d, u) {
    const k = u.ekran && !u.namuna ? guruh(g, -.5, STOL, -2.76, .3) : guruh(g, .545, STOL, -2.74, -.35), c = [MAT.oq(), rangli('#1d1e25', .5), rangli('#1b1c22', .35, .4), rangli('#ededf3', .35)][d], y = MAT.mato('#22232b', 20);
    if (d === 0) { const e = guruh(g, .5, STOL, -2.36); for (const s of [0, 1]) { qosh(e, shar(.007, 12, 8), MAT.oq(), s * .03, .008, s * .012); qosh(e, truba([[s * .03, .007, s * .012], [.02 + s * .02, .003, .05], [-.02, .003, .06], [.01, .003, .1 - s * .02]], .0012, 18, 5), MAT.oq()); } return; }
    qosh(k, silindr(.055, .06, .012, 30), d === 3 ? rangli('#1b1c22', .3, .5) : MAT.qora(), 0, .006, 0); qosh(k, silindr(.007, .007, .24, 12), MAT.qora(), 0, .125, 0); qosh(k, quti(.05, .012, .035, .005), MAT.qora(), 0, .247, 0); if (d === 3) qosh(k, halqa(.058, .0025, 40, 6), rgb('tag'), 0, .012, 0, PI / 2);
    qosh(k, halqa(.078, .0085, 36, 8, PI), c, 0, .178, 0); qosh(k, halqa(.0745, .006, 32, 8, PI * .7), y, 0, .179, 0, 0, 0, PI * .15);
    for (const s of [-1, 1]) { qosh(k, silindr(.036, .036, .028, 28), c, s * .078, .155, 0, 0, 0, PI / 2); qosh(k, silindr(.033, .036, .018, 28), y, s * .058, .155, 0, 0, 0, s * PI / 2); if (d >= 2) qosh(k, halqa(.026, .0022, 32, 6), rgb('qul'), s * .0925, .155, 0, 0, PI / 2); }
    if (d < 3) { qosh(k, truba([[-.08, .14, .02], [-.075, .1, .06], [-.03, .085, .085]], .003, 14, 6), MAT.qora()); qosh(k, shar(.008, 12, 8), y, -.03, .085, .085); }
  },
  kreslo(g, d) {
    const k = guruh(g, 0, 0, 0), m = MAT.qora(), S = .47;
    if (d === 0) { const y = MAT.yogoch('#b5835a', .6); qosh(k, quti(.42, .035, .4, .01), y, 0, S - .02, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) qosh(k, quti(.035, b > 0 ? .95 : S - .03, .035, .005), y, a * .18, b > 0 ? .475 : (S - .03) / 2, b * .17); for (const h of [.62, .76, .9]) qosh(k, quti(.34, .055, .018, .006), y, 0, h, .17); tagSoya(k, .75, .75); return; }
    for (let i = 0; i < 5; i++) { const a = i * PI * .4 + .3; qosh(k, quti(.3, .03, .045, .012), d === 3 ? MAT.metall() : m, cos(a) * .15, .085, sin(a) * .15, 0, -a, .08); qosh(k, shar(.028, 14, 10), m, cos(a) * .3, .03, sin(a) * .3); } qosh(k, silindr(.028, .028, .26, 16), MAT.metall(), 0, .22, 0); qosh(k, quti(.24, .03, .22, .008), m, 0, S - .09, 0);
    if (d === 1) { const t = MAT.mato('#33343f', 12); qosh(k, quti(.48, .08, .46, .035, 3), t, 0, S - .03, 0); qosh(k, quti(.44, .5, .06, .03, 3), t, 0, S + .36, .23, .14); qosh(k, quti(.05, .3, .025, .008), m, 0, S + .1, .25); } else {
      const t = rangli(d === 2 ? '#17181e' : '#eceaf2', .42, .05), r = d === 2 ? rangli('#c8202f', .4) : rangli('#7a55ff', .4); qosh(k, quti(.4, .09, .48, .035, 3), t, 0, S - .03, 0); for (const s of [-1, 1]) { qosh(k, quti(.09, .11, .46, .04, 3), r, s * .225, S - .005, 0, 0, 0, s * .22); qosh(k, quti(.1, .46, .09, .04, 3), r, s * .215, S + .33, .235, .14, -s * .3); qosh(k, quti(.13, .2, .07, .03, 3), t, s * .16, S + .68, .285, .14, -s * .18); qosh(k, quti(.055, .03, .24, .012), m, s * .31, S + .2, .02); qosh(k, quti(.03, .22, .06, .008), m, s * .31, S + .08, .04); }
      qosh(k, quti(.34, .82, .075, .03, 3), t, 0, S + .43, .25, .14); qosh(k, quti(.26, .13, .06, .028, 3), r, 0, S + .72, .245, .14); qosh(k, quti(.3, .16, .07, .032, 3), t, 0, S + .15, .19, .1); if (d === 3) { for (const s of [-1, 1]) { const l = qosh(k, quti(.007, .74, .007, .002), rgb('kres', { yoyi: 2 }), s * .262, S + .4, .285, .14); l.castShadow = false; } qosh(k, halqa(.2, .005, 44, 6), rgb('kresT'), 0, S - .105, 0, PI / 2); }
    } tagSoya(k, .95, .95);
  },
  internet(g, d) {
    const k = guruh(g, 1.52, .6, -2.76), m = MAT.qora(), L = nurli('rLed', '#4affc4', 4);
    if (d === 0) { qosh(k, quti(.072, .008, .15, .004, 2), MAT.qoraYal(), 0, .004, .1, 0, .3); const e = qosh(k, tekis(.064, .136), M('telefon', () => { const q = new THREE.MeshBasicMaterial({ map: rasm(kanvas(128, 272, (x) => { x.fillStyle = '#0d1430'; x.fillRect(0, 0, 128, 272); x.strokeStyle = '#6fd0ff'; x.lineWidth = 8; x.lineCap = 'round'; for (let i = 1; i < 4; i++) { x.beginPath(); x.arc(64, 160, i * 18, -2.4, -.75); x.stroke(); } x.fillStyle = '#6fd0ff'; x.beginPath(); x.arc(64, 160, 7, 0, 7); x.fill(); })), toneMapped: false, color: new THREE.Color(1.4, 1.4, 1.4) }); q.userData.nur = true; return q; }), 0, .0086, .1, -PI / 2, 0, .3); e.castShadow = false; return; }
    const c = [0, rangli('#eeedf2', .4), rangli('#1a1b21', .35, .3), rangli('#16171d', .3, .5)][d], w = [0, .2, .26, .24][d]; qosh(k, quti(w, .03, d === 3 ? .24 : .15, .01, 2), c, 0, .02, 0); for (let i = 0; i < 4; i++) qosh(k, quti(.008, .003, .003, .001), L, -.05 + i * .02, .026, d === 3 ? .1205 : .0755);
    const n = [0, 2, 4, 8][d]; for (let i = 0; i < n; i++) { const a = d === 3 ? i / 8 * PI * 2 : 0, x = d === 3 ? cos(a) * .1 : -w / 2 + .02 + i * (w - .04) / (n - 1), z = d === 3 ? sin(a) * .1 : -.07; const t = qosh(k, quti(d === 3 ? .024 : .012, .17, .008, .004), d === 1 ? c : m, x, .11, z, 0, -a + (d === 3 ? PI / 2 : 0), d === 3 ? 0 : (i - (n - 1) / 2) * -.12); if (d === 3) t.rotateX(.18); } if (d === 3) { qosh(k, halqa(.06, .004, 40, 8), rgb('rout', { tez: .3 }), 0, .037, 0, PI / 2); }
  },
  bezak(g, d, u) {
    // Stol: boshida yog'och, keyin qora o'yin stoli
    const s = guruh(g, 0, 0, -2.56), qora = d >= 2;
    if (!qora) { const y = MAT.yogoch('#d6c3a6', .5); qosh(s, quti(2.36, .035, .78, .006), y, 0, STOL - .018, 0); for (const x of [-1.1, 1.1]) for (const z of [-.32, .32]) qosh(s, quti(.055, STOL - .035, .055, .006), y, x, (STOL - .035) / 2, z); qosh(s, quti(2.2, .09, .02, .004), y, 0, STOL - .09, -.33); } else { qosh(s, quti(2.36, .035, .78, .01), M('stolQora', () => new THREE.MeshStandardMaterial({ color: '#1b1c22', roughness: .42, normalMap: MAT.mato('#333', 26).normalMap, normalScale: new THREE.Vector2(.35, .35) })), 0, STOL - .018, 0); for (const x of [-1, 1]) { qosh(s, quti(.09, STOL - .06, .09, .01), MAT.qora(), x, (STOL - .06) / 2 + .02, 0); qosh(s, quti(.08, .03, .68, .01), MAT.qora(), x, .02, 0); qosh(s, quti(.012, STOL - .2, .004, .001), rgb('stolO', { yoyi: 80 }), x, STOL / 2, .047); } const l = qosh(s, quti(2.34, .006, .006, .002), rgb('stolL', { yoyi: .7 }), 0, STOL - .03, .391); l.castShadow = false; }
    tagSoya(s, 2.7, 1.2);
    if (d >= 1) { const l = qosh(g, quti(2.3, .012, .008, .003), nurli('led1', '#8a4dff', 5), 0, STOL + .03, -Z + .012); l.castShadow = false; for (const s_ of [-1, 1]) { const q = qosh(g, quti(.012, 2.05, .008, .003), nurli(s_ < 0 ? 'led1' : 'led2', s_ < 0 ? '#8a4dff' : '#ff3d9a', 5), s_ * 1.36, STOL + 1.02, -Z + .012); q.castShadow = false; } }
    if (d >= 2 && u.neon) { const n = qosh(g, tekis(1.9, .475), u.neon, 0, 2.05, -Z + .05); n.castShadow = n.receiveShadow = false; n.renderOrder = 3; }
    if (d === 3) {
      const pn = MAT.mato('#26242f', 10); for (const s_ of [-1, 1]) for (let i = 0; i < 6; i++) qosh(g, quti(.3, .3, .05, .012), i % 2 ? pn : MAT.mato('#3a2f55', 10), s_ * (1.72 + (i % 2) * .32) + (s_ > 0 ? .1 : 0), 1.02 + floor(i / 2) * .32 - (s_ < 0 ? 0 : 0), -Z + .03);
      const t = guruh(g, -2.95, 1.62, -Z + .12), y = MAT.yogoch('#6e4a33'); qosh(t, quti(.95, .03, .22, .005), y, 0, 0, 0); qosh(t, quti(.95, .03, .22, .005), y, 0, -.42, 0); const l = qosh(t, quti(.9, .006, .01, .002), nurli('tokcha', '#ffb46b', 4), 0, -.018, .09); l.castShadow = false;
      const f = (x, y0, c, h) => { qosh(t, silindr(.03, .034, .02, 18), MAT.qora(), x, y0 + .01, 0); qosh(t, quti(.045, .06, .03, .012, 2), rangli(c, .45), x, y0 + .06, 0); qosh(t, quti(.06, .055, .05, .018, 3), rangli(h, .5), x, y0 + .12, 0); for (const q of [-1, 1]) { qosh(t, quti(.012, .05, .016, .005), rangli(c, .45), x + q * .032, y0 + .062, 0); qosh(t, shar(.005, 8, 6), MAT.qora(), x + q * .013, y0 + .122, .025); } }; f(-.36, .015, '#e2553a', '#f1c9a5'); f(-.2, .015, '#3b6fe0', '#d9d9e2'); f(-.04, .015, '#35a06a', '#ffd34d'); f(.3, -.405, '#8b5cff', '#f1c9a5');
      const kub = aylanma([[0, 0], [.035, 0], [.035, .012], [.01, .022], [.009, .05], [.03, .07], [.042, .12], [.038, .12], [.026, .075], [0, .065]]); qosh(t, kub, MAT.tilla(), .2, .015, 0); qosh(t, kub, MAT.metall(), .33, .015, 0); for (let i = 0; i < 9; i++) qosh(t, quti(.024, .17 + (i % 3) * .02, .13, .003), rangli(['#e0a63a', '#c94f3d', '#2f7d73', '#e8e2d2'][i % 4], .7), -.4 + i * .028, -.32 + (i % 3) * .01, 0);
    }
  },
  // Uyni studiyaga aylantirish: har daraja oldingilarini ham o'z ichiga oladi. n — do'kon kartochkasi (bitta asosiy narsasi ko'rinadi)
  studiya(g, d, u) {
    const n = u.namuna, pn = [MAT.mato('#26242f', 10), MAT.mato('#3a2f55', 10), MAT.mato('#4a2f6b', 10)], qora = MAT.qora(), met = rangli('#4b4e5a', .4, .7);
    const panel = (x, y, z, ry, i) => qosh(g, quti(.28, .28, .05, .012), pn[i % 3], x, y, z, 0, ry);
    if (n && d === 0) { qosh(g, quti(1.2, .04, 1, .004), MAT.pol(), 0, 0, 0); qosh(g, quti(1.2, .8, .04, .004), MAT.gisht(), 0, .42, -.5); qosh(g, quti(.04, .8, 1, .004), MAT.devor('#8f879c'), -.6, .42, 0); qosh(g, quti(.34, .3, .03, .004), shisha(.5, '#9fc4ff'), .15, .5, -.47); return; }
    if (d >= 1 && (!n || d === 1)) {
      if (n) { for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) panel(i * .3 - .45, j * .3 + .3, 0, 0, i + j * 2); } else {
        for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) panel(X - .03, 1.15 + j * .3, -2.8 + i * .3, -PI / 2, i + j * 2); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) panel(s * (2.2 + i * .3), 2.42 + (i % 2) * .02, -Z + .03, 0, i + (s > 0 ? 1 : 0));
        for (const x of [-1.3, 1.3]) { qosh(g, quti(1.5, .06, .62, .02), pn[0], x, 2.56, -1.45); qosh(g, quti(1.44, .012, .56, .004), pn[2], x, 2.526, -1.45); for (const a of [-.6, .6]) qosh(g, silindr(.004, .004, .3, 6), met, x + a, 2.73, -1.45); }
      }
    }
    if (d >= 2 && (!n || d === 2)) {
      // Ferma va oltita sofit
      const f = guruh(g, 0, n ? 1.6 : 2.5, n ? 0 : -.72), w = n ? 1.5 : 7.5, k = n ? 3 : 6; for (const [y, z] of [[0, -.07], [0, .07], [.12, 0]]) qosh(f, silindr(.014, .014, w, 10), met, 0, y, z, 0, 0, PI / 2); for (let i = 0; i < w / .25; i++) { const x = -w / 2 + .125 + i * .25; qosh(f, silindr(.006, .006, .17, 6), met, x, .06, i % 2 ? .035 : -.035, i % 2 ? -.5 : .5, 0, i % 2 ? .5 : -.5); }
      if (!n) for (const x of [-3.3, -1.1, 1.1, 3.3]) qosh(f, silindr(.006, .006, .3, 6), met, x, .26, 0); for (let i = 0; i < k; i++) { const x = (i - (k - 1) / 2) * (n ? .5 : 1.16), q = guruh(f, x, -.12, 0); q.rotation.set(.62, 0, x * -.09); qosh(q, silindr(.055, .07, .17, 18), qora, 0, 0, 0); qosh(q, disk(.056, 18), nurli('sofit' + i % 3, ['#ffd9a8', '#c4a8ff', '#9fe0ff'][i % 3], 6), 0, -.0865, 0, PI / 2); qosh(f, quti(.02, .1, .02, .004), qora, x, -.04, 0); }
      // Yashil fon
      const y = guruh(g, n ? 0 : -3.1, 0, n ? -.5 : -1.05, n ? 0 : 1.02), ys = rangli('#18b64c', .95); qosh(y, quti(1.5, 1.9, .012, .004), ys, 0, 1.08, 0); qosh(y, quti(1.6, .07, .09, .02), qora, 0, .06, 0); qosh(y, quti(1.56, .03, .03, .008), qora, 0, 2.05, 0); for (const s of [-1, 1]) { qosh(y, silindr(.009, .009, 2, 8), met, s * .5, 1.05, -.03); qosh(y, quti(.05, .025, .5, .008), qora, s * .6, .02, 0); } if (!n) tagSoya(y, 1.8, .6);
    }
    if (d >= 3 && (!n || d === 3)) {
      // Mehmon stoli: ikkita kreslo va ikkita qo'lli mikrofon
      const p = guruh(g, n ? 0 : -2.12, 0, n ? 0 : -.12); qosh(p, silindr(.4, .4, .035, 40), MAT.yogoch('#6e4a33', .35), 0, .66, 0); qosh(p, silindr(.035, .05, .62, 16), qora, 0, .33, 0); qosh(p, silindr(.24, .26, .025, 30), qora, 0, .013, 0); const l = qosh(p, halqa(.402, .006, 48, 6), nurli('podkast', '#c6ff4a', 3), 0, .655, 0, PI / 2); l.castShadow = false; if (!n) tagSoya(p, 1.5, 2.4);
      for (const s of [-1, 1]) {
        const k = guruh(p, 0, 0, s * .76, s > 0 ? PI : 0), m = MAT.mato(s > 0 ? '#3d6a74' : '#7c3f52', 8); qosh(k, quti(.56, .2, .5, .06, 3), m, 0, .36, 0); qosh(k, quti(.56, .5, .13, .05, 3), m, 0, .66, -.24, -.14); for (const a of [-1, 1]) { qosh(k, quti(.1, .2, .46, .04, 2), m, a * .29, .5, .01); for (const b of [-1, 1]) qosh(k, silindr(.014, .01, .28, 8), MAT.yogoch('#3a2a1e'), a * .22, .14, b * .2); }
        const a = guruh(p, s * .2, .68, s * .14, s > 0 ? PI : 0); qosh(a, silindr(.045, .05, .015, 18), qora, 0, .006, 0); qosh(a, truba([[0, .01, 0], [0, .2, .02], [.02, .28, .0], [.06, .27, -.08]], .007, 14, 7), met); qosh(a, silindr(.024, .024, .09, 16), qora, .065, .26, -.12, PI / 2 - .3); qosh(a, shar(.03, 16, 12), rangli('#2a2b33', .8), .065, .245, -.165);
        qosh(p, aylanma([[0, 0], [.026, 0], [.03, .08], [.027, .08], [.024, .006], [0, .006]]), rangli(s > 0 ? '#c6ff4a' : '#ff7a59', .35), s * -.16, .678, s * .2);
      }
    }
    if (d >= 4) {
      // Kinokamera tirgakda, jonli efir tablosi, ko'chada kanal nomi
      const c = guruh(g, n ? 0 : 1.42, 0, n ? 0 : -1.02, n ? .5 : -1.9); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; qosh(c, truba([[0, 1.16, 0], [cos(a) * .34, .02, sin(a) * .34]], .014, 4, 8), qora); qosh(c, shar(.02, 10, 8), met, cos(a) * .34, .02, sin(a) * .34); } qosh(c, silindr(.05, .06, .09, 18), met, 0, 1.19, 0);
      const k = guruh(c, 0, 1.36, 0); qosh(k, quti(.15, .19, .34, .018, 2), qora, 0, 0, 0); qosh(k, silindr(.062, .062, .2, 26), rangli('#1b1c22', .3, .5), 0, 0, .27, PI / 2); qosh(k, silindr(.074, .074, .05, 26), met, 0, 0, .3, PI / 2); qosh(k, disk(.056, 26), rangli('#2a1f5a', .05, .6), 0, 0, .3705); qosh(k, quti(.19, .15, .05, .006), qora, 0, .005, .4); qosh(k, quti(.012, .11, .16, .005), rangli('#0c0c10', .2), .115, .05, -.06); qosh(k, tekis(.145, .09), nurli('kinoEkran', '#7fb4ff', 1.6), .1225, .05, -.06, 0, PI / 2); qosh(k, quti(.05, .03, .26, .01), met, 0, .13, 0); qosh(k, shar(.008, 8, 6), nurli('kinoRec', '#ff2d3f', 6), .06, .1, .172); if (!n) tagSoya(c, 1, 1);
      if (!n) {
        const t = guruh(g, 0, 2.47, Z - .05, PI); qosh(t, quti(.92, .27, .06, .012), qora, 0, 0, 0); const e = qosh(t, tekis(.84, .2), tablo(), 0, 0, .0315); e.castShadow = false;
        const o = guruh(g, 0, 2.53, Z + .25); qosh(o, quti(2.12, .6, .035, .01), rangli('#101116', .4, .3), 0, 0, .018); for (const y of [-1, 1]) { const l = qosh(o, quti(2.12, .012, .012, .003), nurli('tashNeon', '#c6ff4a', 4), 0, y * .3, .04); l.castShadow = false; } if (u.neon) { const q = qosh(o, tekis(2.2, .55), u.neon, 0, 0, .05); q.castShadow = q.receiveShadow = false; q.renderOrder = 3; }
      }
    }
    // Yurganda urilmaslik uchun
    if (!n) { for (const t of STUD) { const i = TOSIQ.indexOf(t); if (i >= 0) TOSIQ.splice(i, 1); } STUD.length = 0; const k = TOSIQ.length; if (d >= 2) tosiq(-3.1, -1.05, 1, 1.1); if (d >= 3) tosiq(-2.12, -.12, .8, 2); if (d >= 4) tosiq(1.42, -1.02, .5, .5); STUD.push(...TOSIQ.slice(k)); }
  },
};
const STUD = [], tablo = () => M('jonliTablo', () => { const m = new THREE.MeshBasicMaterial({ toneMapped: false, map: rasm(kanvas(512, 128, (x) => { x.fillStyle = '#120205'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#ff5263'; x.font = '900 72px "Segoe UI",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('JONLI EFIR', 268, 68); x.beginPath(); x.arc(38, 64, 15, 0, 7); x.fill(); })) }); m.userData.nur = true; return m; });
// Sovrinlar (kitob javoni ustida): kibersport kubogi va yil strimeri haykalchasi
const oltinR = () => rangli('#ffc94a', .32, .55);
export function kubok(k = 1) { const g = new THREE.Group(), t = oltinR(); qosh(g, quti(.11, .05, .11, .006), rangli('#1b1612', .35), 0, .025, 0); qosh(g, aylanma([[0, .05], [.04, .05], [.036, .062], [.012, .08], [.011, .12], [.02, .135], [.052, .17], [.068, .24], [.07, .275], [.064, .275], [.06, .24], [.044, .175], [0, .15]], 32), t); for (const s of [-1, 1]) qosh(g, truba([[s * .062, .255, 0], [s * .105, .25, 0], [s * .1, .2, 0], [s * .05, .175, 0]], .006, 14, 7), t); g.scale.setScalar(k); return birlashtir(g); }
function yulduz(yil) { const g = new THREE.Group(), n = []; for (let i = 0; i < 10; i++) { const a = i * PI / 5 + PI / 2, r = i % 2 ? .034 : .08; n.push([cos(a) * r, sin(a) * r]); } qosh(g, quti(.12, .06, .08, .006), rangli('#15161b', .25, .3), 0, .03, 0); qosh(g, tekis(.1, .038), yozuvli('yil' + yil, 256, 96, (x) => { x.fillStyle = '#d9b25c'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#15161b'; x.font = '900 70px "Segoe UI",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(yil, 128, 52); }), 0, .03, .0405); qosh(g, silindr(.008, .014, .09, 12), oltinR(), 0, .1, 0); qosh(g, qirqim(n, .022, .004), oltinR(), 0, .21, -.011); return birlashtir(g); }

// Do'kon kartochkasi uchun bitta jihoz (soyasiz)
export function jihozNamuna(slot, d, u) { const g = new THREE.Group(); JIHOZ[slot](g, d, { ...u, namuna: 1 }); g.traverse((o) => { if (o.material?.name === 'soya') o.visible = false; }); [...g.children].forEach((o) => { if (!o.visible) o.removeFromParent(); }); return birlashtir(g); }

const PLAKET = [['#c98d5a', '100'], ['#cfd3dd', '1 000'], ['#e8bd57', '10 000'], ['#9fe8ff', '100 000']];
export function plaket(i) {
  const g = new THREE.Group(), [c, t] = PLAKET[i]; qosh(g, quti(.34, .44, .025, .006), rangli('#121318', .3, .3)); qosh(g, quti(.29, .39, .006, .003), rangli('#23252e', .6), 0, 0, .012); qosh(g, quti(.2, .14, .014, .02, 3), rangli(c, .3, .45), 0, .07, .02); const u = qosh(g, qirqim([[-.022, -.032], [.036, 0], [-.022, .032]], .008, .002), rangli('#15161b', .3), 0, .07, .03); u.castShadow = false;
  qosh(g, tekis(.26, .12), yozuvli('plaket' + i, 416, 192, (x) => { x.fillStyle = '#23252e'; x.fillRect(0, 0, 416, 192); x.textAlign = 'center'; x.fillStyle = c; x.font = '800 74px "Segoe UI",Arial'; x.fillText(t, 208, 88); x.font = '600 40px "Segoe UI",Arial'; x.fillStyle = '#c9ccd6'; x.fillText('OBUNACHI', 208, 146); }), 0, -.1, .0158); birlashtir(g); return g;
}

// YouTube yuborgan quti: karton, qizil lenta, ochiladigan ikki qopqoq
function pochta() {
  const g = new THREE.Group(), kr = M('karton', () => new THREE.MeshStandardMaterial({ color: '#b98a58', roughness: .92, normalMap: MAT.mato('#b98a58', 9).normalMap, normalScale: new THREE.Vector2(.25, .25) })), W = .52, H = .4, D = .4, q = .012, ich = guruh(g, 0, 0, 0);
  qosh(ich, quti(W, q, D, .002), kr, 0, q / 2, 0); for (const s of [-1, 1]) { qosh(ich, quti(q, H, D, .002), kr, s * (W - q) / 2, H / 2, 0); qosh(ich, quti(W, H, q, .002), kr, 0, H / 2, s * (D - q) / 2); }
  const logo = yozuvli('pochtaLogo', 512, 384, (x) => { x.fillStyle = '#b98a58'; x.fillRect(0, 0, 512, 384); x.fillStyle = '#e01f36'; x.beginPath(); x.roundRect(136, 92, 240, 164, 46); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(228, 132); x.lineTo(302, 174); x.lineTo(228, 216); x.fill(); x.fillStyle = '#4a3218'; x.font = '800 40px "Segoe UI",Arial'; x.textAlign = 'center'; x.fillText('YouTube', 256, 318); });
  qosh(ich, tekis(W - .06, H - .04), logo, 0, H / 2, D / 2 + .0015); birlashtir(ich); g.userData.qop = [-1, 1].map((s) => { const p = guruh(g, 0, H, s * D / 2); p.userData.erkin = true; qosh(p, quti(W, q, D / 2, .002), kr, 0, 0, -s * D / 4); if (s > 0) qosh(p, quti(.07, .002, D - .004, .0008), rangli('#e01f36', .4), 0, .0075, -D / 2); return p; }); tagSoya(g, .8, .7); return g;
}

// ---------------------------------------------------------------- Hammasi birga
export function yangiUy(sahna, u) {
  const osm = osmon(sahna), qizil = shahar(sahna), uy = guruh(sahna); hovli(sahna, uy); const x = xona(uy), bor = {}, dar = {}, o = { uy, bor, kreslo: null, eshik: 0, chiroq: 1 };
  // Tez chizish: avval yaqindagi jihozlar, keyin devor-pol, oxirida tashqari (devor ortidagi shahar bekorga bo'yalmaydi)
  uy.traverse((q) => { if (q.isMesh && !q.material.transparent && /^(pol|gisht|devor)/.test(q.material.name)) q.renderOrder = 1; }); sahna.children.forEach((c) => { if (c !== uy) c.traverse((q) => { if (q.isMesh && !q.material.transparent) q.renderOrder = 2; }); });
  // Notebook
  const nb = guruh(uy, NB.x, STOL, NB.z, NB.ry), al = rangli('#b9bcc7', .3, .85); qosh(nb, quti(.34, .012, .235, .006, 2), al, 0, .008, 0); qosh(nb, quti(.285, .002, .1, .001), MAT.qora(), 0, .0142, -.035); for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) qosh(nb, quti(.0205, .003, .0205, .001), rangli('#1a1b20', .6), -.127 + i * .0231, .0155, -.07 + j * .0231); qosh(nb, quti(.1, .001, .062, .0005), rangli('#a4a7b3', .25, .8), 0, .0142, .068);
  const qop = guruh(nb, 0, .012, -.115); qop.rotation.x = -.32; qosh(qop, quti(.34, .226, .007, .005, 2), al, 0, .113, -.003); qosh(qop, quti(.332, .218, .002, .001), MAT.qora(), 0, .113, .0008); o.nbEkran = qosh(qop, tekis(.318, .199), u.nbMat, 0, .115, .0022); o.nbEkran.userData.erkin = true; o.nbEkran.castShadow = o.nbEkran.receiveShadow = false; o.nb = nb; birlashtir(nb); tagSoya(nb, .46, .34, 0, .002);
  o.plaketlar = guruh(uy, 2.95, 1.62, -Z + .02);
  // Yorug'lik. Soni o'zgarmaydi (shader qayta yasalmasin), faqat kuchi va rangi
  const L = o.nur = {};
  sahna.add(L.osmon = new THREE.HemisphereLight('#8b8fd0', '#8a5a3c', .8));
  L.oy = new THREE.DirectionalLight('#8ea6ff', .55); L.oy.position.set(-14, 16, 15); L.oy.castShadow = true; Object.assign(L.oy.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 }); L.oy.shadow.mapSize.set(1536, 1536); L.oy.shadow.bias = -.0008; L.oy.shadow.normalBias = .03; sahna.add(L.oy);
  L.shift = new THREE.SpotLight('#ffd3a0', 30, 9, 1.32, .75, 1.7); L.shift.position.set(0, 2.32, .3); L.shift.target.position.set(0, 0, .1); L.shift.castShadow = true; L.shift.shadow.mapSize.set(2048, 2048); L.shift.shadow.bias = -.0006; L.shift.shadow.normalBias = .012; L.shift.shadow.radius = 4; L.shift.shadow.camera.near = .25; sahna.add(L.shift, L.shift.target);
  const P = (n, c, i, d, x_, y, z) => { L[n] = new THREE.PointLight(c, i, d, 1.7); L[n].position.set(x_, y, z); sahna.add(L[n]); };
  P('led1', '#8a4dff', 0, 6, -1.3, 1.5, -2.75); P('led2', '#ff3d9a', 0, 6, 1.45, 1.6, -2.75); P('ekran', '#8fb4ff', .5, 4, 0, 1.1, -2.3); P('eshik', '#ffc890', 5, 8, 0, 2.2, 4.1); P('pc', '#b48cff', 0, 1.6, PCJ.x, STOL + .3, PCJ.z + .2);
  o.jihoz = (s, d, u2) => { if (bor[s]) tozala(bor[s]); const g = new THREE.Group(); if (s === 'kreslo') { g.position.set(-.42, 0, -1.55); g.rotation.y = .55; } JIHOZ[s](g, d, { ...u, ...u2 }); birlashtir(g); uy.add(g); bor[s] = g; dar[s] = d; if (s === 'kreslo') o.kreslo = g; if (s === 'monitor') o.ekran = g.userData.ekran; if (s === 'ekran') o.yon = g.userData.yon || []; return g; };
  // u2: hamma darajalar. O'zgargani qayta yasaladi
  o.hammasi = (d) => { const mon = dar.monitor !== d.monitor, ekr = dar.ekran !== d.ekran; for (const s of ['monitor', ...Object.keys(JIHOZ).filter((k) => k !== 'monitor')]) if (dar[s] !== d[s] || !bor[s] || (mon && (s === 'kamera' || s === 'ekran')) || (ekr && s === 'quloqchin')) o.jihoz(s, d[s], d); o.daraja = d; };
  // Ochilgan knopkalar devorda, ochilmagani bo'lsa eshik yonida quti turadi
  o.pochta = pochta(); o.pochta.position.set(POCHTA.x, 0, POCHTA.z); o.pochta.rotation.y = POCHTA.ry; o.pochta.visible = false; uy.add(o.pochta);
  o.knopka = (k) => { if (o.plaketlar.children.length === k) return false; while (o.plaketlar.children.length < k) { const i = o.plaketlar.children.length, p = plaket(i); p.position.set(-.21 + (i % 2) * .42, i < 2 ? .02 : -.5, .012); o.plaketlar.add(p); } return true; };
  // Kubok va yil strimeri sovrinlari: ko'pi bilan yettitasi sig'adi
  const sov = guruh(uy, -2.3, .466, Z - .2, PI); let sovH = ''; o.sovrin = (y) => { const l = [...(y?.yil || []).map((v) => [1, v]), ...Array(y?.kubok || 0).fill([0])].slice(0, 7), h = JSON.stringify(l); if (h === sovH) return false; sovH = h; [...sov.children].forEach(tozala); l.forEach(([t, v], i) => { const g = t ? yulduz(v) : kubok(1); g.position.set((i - (l.length - 1) / 2) * .225, 0, 0); sov.add(g); }); return true; };
  o.yangila = (t, dt, h) => {
    if ((o.daraja?.studiya || 0) > 3) tablo().color.setScalar(h.efir ? 2.1 + .5 * sin(t * 3) : .1);
    osm.uniforms.v.value = t; qizil.visible = t % 2 < 1.1; const s = new Date(), m = s.getMinutes() + s.getSeconds() / 60; x.oqlar[1].rotation.z = -m * PI / 30; x.oqlar[0].rotation.z = -(s.getHours() % 12 + m / 60) * PI / 6;
    o.eshik += (h.eshik - o.eshik) * min(1, dt * 5); x.eshik.rotation.y = o.eshik * 1.75;
    o.chiroqM = (o.chiroqM ?? 1) + ((h.chiroq ? 1 : 0) - (o.chiroqM ?? 1)) * min(1, dt * 7); const b = o.daraja?.bezak || 0, k = [0, 1.5, 2.6, 3.4][b] * (h.quvvat ?? 1), ol = h.oltin || 0, c = o.chiroqM;
    L.shift.intensity = 17 * c; x.lamp.color.setRGB(5 * c + .05, 4.1 * c + .04, 3 * c + .03); L.osmon.intensity = .34 + .5 * c;
    L.led1.color.set('#8a4dff').lerp(OLTIN, ol); L.led2.color.set('#ff3d9a').lerp(OLTIN, ol); L.led1.intensity = k + ol * 5; L.led2.intensity = k * .9 + ol * 5; const q = 5 * (h.quvvat ?? 1); nurli('led1', '#8a4dff', 5).color.set('#8a4dff').lerp(OLTIN, ol).multiplyScalar(q + ol * 4); nurli('led2', '#ff3d9a', 5).color.set('#ff3d9a').lerp(OLTIN, ol).multiplyScalar(q + ol * 4);
  };
  return o;
}
const OLTIN = new THREE.Color('#ffb02e');
// Devordagi neon yozuv: kanal nomi
export function neonMat() {
  const c = kanvas(1024, 256), t = rasm(c), m = new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, color: new THREE.Color(2.6, 2.6, 2.6) }); m.userData.nur = true;
  m.userData.yoz = (s) => { const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 256); let k = 170; x.lineJoin = x.lineCap = 'round'; do { x.font = `italic 700 ${k}px "Segoe Script","Brush Script MT","Snell Roundhand","Dancing Script",cursive`; k -= 6; } while (x.measureText(s).width > 900 && k > 40); x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#ff2f92'; x.shadowBlur = 46; x.strokeStyle = 'rgba(255,40,140,.55)'; x.lineWidth = 15; x.strokeText(s, 512, 128); x.shadowBlur = 18; x.strokeStyle = '#ff4fa3'; x.lineWidth = 8; x.strokeText(s, 512, 128); x.shadowBlur = 0; x.strokeStyle = '#ffd9ec'; x.lineWidth = 2.6; x.strokeText(s, 512, 128); t.needsUpdate = true; };
  return m;
}
