// «Strimer uyi»: PC korpusi va ichidagi qismlar. Har qism har darajada o'z ko'rinishida; oynali tomoni +z ga, oldi +x ga qaragan.
// O'lchovlar metrda va haqiqiyga yaqin (ona plata 30 sm, videokarta 34 sm gacha). Narx va kuchlar serverda (py/game_strim.py).
import * as THREE from 'three';
import { M, MAT, PI, aylanma, birlashtir, cos, disk, guruh, halqa, kanvas, min, nurli, qirqim, qosh, quti, rangli, rasm, shisha, silindr, sin, tekis, tozala, truba, yozuvli } from 'strimer-asbob';

// ---------------------------------------------------------------- RGB: halqa va lentalarda aylanib turadigan rang
export const RGB = { vaqt: { value: 0 }, oltin: { value: 0 }, quvvat: { value: 1 } };
export const rgb = (nom, o = {}) => M('rgb' + nom, () => {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...RGB, bosh: { value: o.bosh || 0 }, tez: { value: o.tez ?? .12 }, yoyi: { value: o.yoyi ?? 1 }, kuch: { value: o.kuch ?? 2.4 } }, toneMapped: false, side: o.ikki ? THREE.DoubleSide : THREE.FrontSide,
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 v; uniform float vaqt, oltin, quvvat, bosh, tez, yoyi, kuch;
      void main(){ float h = fract(v.x * yoyi + bosh - vaqt * tez); vec3 c = clamp(abs(fract(h + vec3(0., .667, .333)) * 6. - 3.) - 1., 0., 1.);
        c = mix(c, vec3(.42, .1, 1.), .22); c = mix(c, vec3(1., .62, .12) * (1.2 + .6 * sin(vaqt * 22.)), oltin); gl_FragColor = vec4(c * c * kuch * quvvat + c * .1 * quvvat + .012, 1.); }`,
  });
  m.userData.nur = true; return m;
});

const parraklar = [];           // aylanadigan kulerlar
const parrakGeo = (() => { const kesh = {}; return (R, n) => kesh[R + '|' + n] ||= (() => {
  const g = new THREE.Group(), uch = [[.26, -.1], [.62, -.23], [.97, -.12], [.96, .13], [.6, .1], [.26, .14]].map(([a, b]) => [a * R, b * R]), q = qirqim(uch, R * .045, 0);
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(q); m.rotation.set(0, 0, i / n * PI * 2); const k = new THREE.Group(); k.add(m); m.rotateX(.42); g.add(k); }
  const mat = new THREE.MeshBasicMaterial(); g.traverse((o) => { if (o.isMesh) o.material = mat; }); birlashtir(g); return g.children.find((c) => c.isMesh).geometry;
})(); })();
// Kuler: R — parrak radiusi, yonar — RGB halqasi bormi
export function kuler(ota, R, o = {}) {
  const g = guruh(ota), ram = o.ram || MAT.qora(), q = o.qalin || R * .42;
  if (o.kvadrat !== false) {
    const a = R * 1.08, s = new THREE.Shape([[-a, -a], [a, -a], [a, a], [-a, a]].map((p) => new THREE.Vector2(...p))), h = new THREE.Path(); h.absarc(0, 0, R * 1.01, 0, PI * 2, true); s.holes.push(h);
    const e = new THREE.ExtrudeGeometry(s, { depth: q, bevelEnabled: false, curveSegments: 28 }); e.translate(0, 0, -q / 2); qosh(g, e, ram);
  }
  if (o.yonar) for (const z of [q / 2 + .0006, -q / 2 - .0006]) qosh(g, halqa(R * 1.01, R * .05, 48, 6), rgb('kul' + (o.bosh || 0), { bosh: o.bosh || 0, tez: .22 }), 0, 0, z);
  const p = qosh(g, parrakGeo(R * .97, o.n || 9), o.yonar ? rangli('#cfd3ea', .35, 0, { transparent: true, opacity: .55, side: 2 }) : rangli(o.rang || '#24252c', .5, .05, { side: 2 }));
  p.userData.erkin = true; p.userData.tez = o.tez || (12 + R * 40); p.castShadow = false; parraklar.push(p);
  qosh(g, silindr(R * .27, R * .27, q * .9, 24), o.yonar ? rangli('#e9e9f2', .3) : rangli('#17181d', .4), 0, 0, 0, PI / 2);
  for (let i = 0; i < 4; i++) qosh(g, quti(R * .78, R * .05, .003, .001), ram, cos(i * PI / 2 + .6) * R * .62, sin(i * PI / 2 + .6) * R * .62, -q * .42, 0, 0, i * PI / 2 + .6);
  return g;
}
export const aylantir = (dt, tez = 1) => { for (let i = parraklar.length - 1; i >= 0; i--) { const p = parraklar[i]; if (p.userData.ketdi) parraklar.splice(i, 1); else p.rotation.z -= dt * p.userData.tez * tez; } };

const matn = (nom, w, h, t, o = {}) => yozuvli('pc' + nom, w, h, (x) => {
  x.fillStyle = o.fon || '#15161b'; x.fillRect(0, 0, w, h); if (o.chiz) o.chiz(x); x.fillStyle = o.rang || '#e8e9f0'; x.textAlign = 'center'; x.textBaseline = 'middle';
  t.forEach(([s, y, k, c, f]) => { x.font = `${f || 800} ${k}px "Segoe UI",Arial,sans-serif`; if (c) x.fillStyle = c; x.fillText(s, w / 2, y, w * .94); });
}, o.mat);
const nurYozuv = (nom, w, h, t, c, k = 2.2) => M('pcn' + nom, () => { const m = new THREE.MeshBasicMaterial({ map: rasm(kanvas(w, h, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `italic 900 ${h * .72}px "Segoe UI",Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w / 2, h * .54, w * .96); })), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(c).multiplyScalar(k) }); m.userData.nur = true; return m; });

// ---------------------------------------------------------------- Qismlar. Har biri o'z joyi markazida (JOY) yasaladi
export const JOY = {
  plata: [-.085, .287, -.068], cpu: [-.1, .36, -.06], sovutgich: [-.1, .36, -.054], ram: [-.022, .36, -.06], gpu: [-.205, .198, -.004],
  ssd: [-.1, .287, -.058], quvvat: [-.142, .055, .008], korpus: [0, .235, 0],
};
const HDD_JOY = [.145, .175, .045];
export const joyi = (slot, d) => slot === 'ssd' && d < 2 ? HDD_JOY : JOY[slot];

const YASA = {
  plata(g, d) {
    const w = d ? .24 : .2, h = d ? .3 : .235, dy = d ? 0 : .03, pcb = d ? MAT.plata() : rangli('#1f4a2c', .6, .1);
    qosh(g, quti(w, h, .003, .001), pcb, d ? 0 : .015, dy, 0);
    const q = [MAT.kulrang(), rangli('#4a4d58', .35, .8), rangli('#c9ccd6', .3, .85), rangli('#1a1b22', .25, .8)][d], z = .002;
    qosh(g, quti(.05, .05, .003, .001), rangli('#d8d3c0', .5), -.015, .073, z); qosh(g, quti(.043, .043, .004, .001), MAT.metall(), -.015, .073, z);                    // soket
    for (let i = 0; i < 4; i++) qosh(g, quti(.0055, .137, .007, .001), i % 2 && d > 1 ? q : MAT.qora(), .046 + i * .0115, .073, z + .002);                                        // RAM joylari
    qosh(g, quti(.09, .008, .009, .001), d > 1 ? MAT.metall() : MAT.qora(), -.02, -.054, z + .003); qosh(g, quti(.09, .008, .009, .001), MAT.qora(), -.02, -.105, z + .003);           // PCIe
    if (d) {
      qosh(g, quti(.018, .1, .024, .003), q, -.105, .085, .011); qosh(g, quti(.075, .017, .02, .003), q, -.03, .134, .009);                                                      // VRM radiatorlari
      qosh(g, quti(.056, .062, .009, .003), q, .055, -.075, .005); qosh(g, quti(.024, .1, .034, .002), rangli('#23242b', .5, .4), -.112, .09, .018);
      qosh(g, quti(.012, .05, .011, .002), rangli('#e8e8ee', .5), .113, .04, .005);
    } else for (let i = 0; i < 7; i++) qosh(g, silindr(.004, .004, .012, 10), i % 2 ? rangli('#3a57a8', .4) : rangli('#2b2b2b', .4), -.055 + (i % 4) * .013, .115 - floorDiv(i, 4) * .013, .007, PI / 2);
    if (d >= 2) { qosh(g, quti(.09, .024, .005, .002), q, -.015, -.024, .004); qosh(g, tekis(.044, .012), nurYozuv('plata' + d, 220, 60, d === 2 ? 'X-PLATA' : 'Z PRO', d === 2 ? '#7fe9ff' : '#ffffff'), .055, -.075, .0102); }
    if (d === 3) { qosh(g, quti(.0025, .28, .004, .001), rgb('pl', { yoyi: 3 }), .1185, 0, .003); qosh(g, quti(.012, .085, .003, .001), rgb('pl2', { yoyi: 9, bosh: .3 }), -.105, .085, .0245); }
  },
  cpu(g, d) {
    qosh(g, quti(.04, .04, .002, .0005), rangli(d ? '#17452a' : '#3a4a2a', .5)); qosh(g, quti(.033, .033, .004, .0015), rangli('#c3c6cf', .25, .95), 0, 0, .0025);
    qosh(g, tekis(.028, .028), matn('cpu' + d, 128, 128, d ? [['RYZEN', 42, 27, '#50535c'], [String(d * 2 + 1), 84, 52, '#d2562b']] : [['2 yadro', 64, 26, '#60636c']], { fon: '#c0c3cc', mat: { roughness: .3, metalness: .85 } }), 0, 0, .0047);
  },
  sovutgich(g, d) {
    if (d === 0) { for (let i = 0; i < 28; i++) qosh(g, quti(.001, .03, .026, .0003), MAT.metall(), cos(i / 28 * PI * 2) * .024, sin(i / 28 * PI * 2) * .024, .015, 0, 0, i / 28 * PI * 2); const k = kuler(g, .034, { kvadrat: false, n: 7, rang: '#2f3036' }); k.position.z = .036; qosh(g, halqa(.035, .002, 30, 6), MAT.qora(), 0, 0, .036); return; }
    if (d === 1) {
      for (let i = 0; i < 24; i++) qosh(g, quti(.05, .122, .0012, .0003), rangli('#aeb2bd', .3, .9), -.006, 0, .03 + i * .0043); qosh(g, quti(.052, .124, .004, .001), rangli('#1a1b20', .4, .5), -.006, 0, .134);
      for (const y of [-.03, -.01, .01, .03]) { qosh(g, silindr(.003, .003, .13, 10), MAT.mis(), -.006, y, .068, PI / 2); qosh(g, silindr(.0035, .0035, .004, 10), MAT.mis(), -.006, y, .137, PI / 2); }
      qosh(g, quti(.04, .04, .012, .002), MAT.mis(), 0, 0, .006); const k = kuler(g, .056, { rang: '#8d1f2b' }); k.position.set(.036, 0, .078); k.rotation.y = PI / 2; return;
    }
    const uch = d === 3, n = uch ? 3 : 2, X = uch ? .1 : .075, Y = .079, Z = .068;
    qosh(g, silindr(.034, .036, .03, 36), MAT.qoraYal(), 0, 0, .015, PI / 2); qosh(g, silindr(.031, .034, .008, 36), rangli('#23242b', .3, .5), 0, 0, .034, PI / 2);
    qosh(g, halqa(.032, .0022, 48, 8), rgb('pompa', { tez: .3 }), 0, 0, .038);
    qosh(g, disk(.0295, 36), uch ? M('pompaEkran', () => { const m = new THREE.MeshBasicMaterial({ map: rasm(kanvas(256, 256, (x) => { x.fillStyle = '#05060b'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#38e1ff'; x.lineWidth = 12; x.beginPath(); x.arc(128, 128, 98, 2.3, 6.3); x.stroke(); x.strokeStyle = '#ff4fa3'; x.beginPath(); x.arc(128, 128, 98, 6.4, 7.1); x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '800 78px "Segoe UI",Arial'; x.fillText('41°', 134, 146); x.font = '700 25px "Segoe UI",Arial'; x.fillStyle = '#8fdcff'; x.fillText('SOVUQ', 128, 188); })), toneMapped: false, color: new THREE.Color(1.5, 1.5, 1.5) }); m.userData.nur = true; return m; }) : MAT.qoraYal(), 0, 0, .0385);
    // Radiator tepada, kulerlari pastga qaragan
    qosh(g, quti(n * .12 + .022, .026, .12, .003), rangli('#131318', .5, .5), X, Y, Z); for (let i = 0; i < n * 14; i++) qosh(g, quti(.0012, .02, .104, .0003), rangli('#33353f', .4, .7), X - n * .06 + .006 + i * n * .12 / (n * 14), Y, Z);
    for (let i = 0; i < n; i++) { const k = kuler(g, .055, { yonar: uch, bosh: i * .2, ram: MAT.qora(), qalin: .022 }); k.position.set(X + (i - (n - 1) / 2) * .12, Y - .0245, Z); k.rotation.x = PI / 2; }
    const tr = rangli('#17181d', .75); for (const s of [0, 1]) qosh(g, truba([[.022, -.012 + s * .022, .02], [.06, -.02 + s * .03, .035 + s * .012], [.1 + s * .02, .02, .05], [X + n * .06 - .02 + s * .012, .06, .05 + s * .03]], .0058, 26, 9), tr);
  },
  ram(g, d) {
    const n = [1, 1, 2, 2, 4][d], bor = [[1], [1], [1, 3], [1, 3], [0, 1, 2, 3]][d];
    for (let i = 0; i < n; i++) {
      const x = -.0175 + bor[i] * .0115 + .0005;
      if (d < 2) { qosh(g, quti(.0016, .133, .031, .0004), rangli(d ? '#0d0f14' : '#1f5a33', .55), x, 0, .0175); for (let k = 0; k < 8; k++) qosh(g, quti(.0034, .011, .009, .0006), MAT.qora(), x, -.055 + k * .0157, .018); } else {
        qosh(g, quti(.0074, .134, .036, .0018), d === 2 ? rangli('#1b1c22', .35, .6) : d === 3 ? rangli('#d9dbe4', .3, .7) : rangli('#2a2b33', .2, .9), x, 0, .0175);
        qosh(g, quti(.0062, .128, .007, .0015), rgb('ram' + i, { yoyi: 7, bosh: i * .14, tez: .35 }), x, 0, .0385);
      }
    }
  },
  gpu(g, d) {
    const L = [.145, .175, .242, .3, .334][d], H = [.068, .108, .114, .122, .134][d], T = [.018, .036, .042, .05, .062][d], cx = L / 2, qora = rangli('#17181d', .42, .25);
    qosh(g, quti(.0015, H + .012, T + .006, .0005), MAT.metall(), 0, 0, 0);                                                                                                         // qistirma
    qosh(g, quti(L, H * .94, .0018, .0005), d ? rangli('#0c0e13', .5, .2) : rangli('#1f5a33', .55), cx, 0, -T / 2 - .002); qosh(g, quti(.085, .01, .0016, .0003), MAT.tilla(), .07, H * .47 + .004, -T / 2 - .002);
    if (d === 0) { for (let i = 0; i < 12; i++) qosh(g, quti(.05, .0012, .014, .0003), MAT.metall(), .075, -.024 + i * .0044, 0); const k = kuler(g, .021, { kvadrat: false, n: 7, rang: '#3a3b42' }); k.position.set(.075, 0, .009); return; }
    qosh(g, quti(L - .008, H * .86, T * .62, .002), rangli('#8b8f9b', .4, .8), cx + .002, 0, -T * .08);                                                                             // radiator
    const kul = [0, 1, 2, 3, 3][d], R = [0, .046, .05, .046, .051][d], kuz = [0, qora, rangli('#24262e', .3, .55), rangli('#1b1c24', .25, .6), rangli('#8f939f', .24, .92)][d];
    const mk = [...Array(kul)].map((_, i) => L * (i + .5) / kul + .001);
    // Old qopqoq: kulerlar uchun teshikli
    const s = new THREE.Shape(), a = H / 2, k = .012, uz = d > 2 ? .014 : .006;
    s.moveTo(.003, -a + k); s.lineTo(.003 + k, -a); s.lineTo(L - uz - k, -a); s.lineTo(L, -a + uz + k); s.lineTo(L, a - uz - k); s.lineTo(L - uz - k, a); s.lineTo(.003 + k, a); s.lineTo(.003, a - k);
    for (const x of mk) { const p = new THREE.Path(); p.absarc(x, 0, R + .0015, 0, PI * 2, true); s.holes.push(p); }
    const e = new THREE.ExtrudeGeometry(s, { depth: T * .3, bevelEnabled: true, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 2, curveSegments: 30 }); qosh(g, e, kuz, 0, 0, T / 2 - T * .3);
    mk.forEach((x, i) => { const f = kuler(g, R, { kvadrat: false, yonar: d === 4, bosh: i * .25, n: d > 2 ? 11 : 9, rang: d > 2 ? '#30323c' : '#26272e' }); f.position.set(x, 0, T / 2 - T * .16); });
    if (d === 2) for (const x of [L * .5]) qosh(g, quti(.006, H * .82, .003, .001), rangli('#d2362f', .4), x, 0, T / 2 + .002, 0, 0, .3);
    if (d === 3) { qosh(g, quti(L * .9, .0035, .002, .001), rgb('gpu3', { yoyi: 3 }), cx, a - .004, T / 2 + .0022); qosh(g, quti(L * .9, .0035, .002, .001), rgb('gpu3b', { yoyi: 3, bosh: .5 }), cx, -a + .004, T / 2 + .0022); }
    if (d === 4) { for (const [x, r] of [[mk[0] + L / 6, .62], [mk[1] + L / 6, -.62]]) { qosh(g, quti(.007, H * .9, .004, .001), rangli('#15161b', .3, .7), x, 0, T / 2 + .002, 0, 0, r); qosh(g, quti(.0018, H * .84, .002, .0005), rgb('gpu4', { yoyi: 6 }), x, 0, T / 2 + .0045, 0, 0, r); } }
    const nomi = ['', 'GTX 1650', 'RTX 3060', 'RTX 4070', 'RTX 5090'][d];
    qosh(g, quti(L * .96, .0016, T * .9, .0006), rangli('#101116', .35, .6), cx, a + .0006, -.002);
    qosh(g, tekis(d > 2 ? .085 : .06, d > 2 ? .017 : .012), nurYozuv('gpu' + d, 420, 84, nomi, d > 2 ? '#ffffff' : '#9fd6ff', d > 2 ? 2.4 : 1.2), d === 1 ? .045 : L - .055, d === 1 ? -a + .009 : -a + .011, T / 2 + (d === 4 ? .003 : .0024));
    // Quvvat simi
    const sx = L * .72, c = d > 2 ? rangli('#e4e4ee', .6) : rangli('#1c1d23', .7); qosh(g, quti(.02, .01, .009, .001), MAT.qora(), sx, a + .005, -.004);
    for (let i = 0; i < (d > 2 ? 4 : 3); i++) qosh(g, truba([[sx - .006 + i * .004, a + .009, -.004], [sx + .004 + i * .004, a + .032, -.022], [min(L + .02, .33) - .02 + i * .004, a + .012, -.046], [min(L + .02, .33) - .012 + i * .004, -.09, -.05]], .0019, 20, 6), c);
  },
  ssd(g, d) {
    if (d === 0) { qosh(g, quti(.1, .118, .026, .003), rangli('#9fa3ad', .35, .85)); qosh(g, tekis(.082, .09), matn('hdd', 200, 220, [['HDD', 60, 54, '#333'], ['500 GB', 112, 34, '#555'], ['5400 rpm', 160, 22, '#888', 600]], { fon: '#e6e3d8' }), 0, .004, .0133); return; }
    if (d === 1) { qosh(g, quti(.1, .07, .007, .002), rangli('#1a1c24', .3, .7)); qosh(g, tekis(.086, .056), matn('ssd', 240, 156, [['SATA SSD', 60, 40, '#fff'], ['480 GB', 108, 32, '#8fd0ff']], { fon: '#20232e' }), 0, 0, .0037); qosh(g, truba([[.045, -.03, 0], [.05, -.05, -.02], [.04, -.075, -.03]], .003, 12, 6), rangli('#c23b3b', .6)); return; }
    qosh(g, quti(.08, .022, .002, .0005), rangli('#10151c', .5)); for (let i = 0; i < 4; i++) qosh(g, quti(.014, .016, .002, .0005), MAT.qora(), -.026 + i * .017, 0, .002);
    if (d === 2) qosh(g, tekis(.062, .015), matn('nvme', 256, 60, [['NVMe 1 TB', 32, 40, '#0b0c10']], { fon: '#c6ff4a' }), .002, 0, .0033);
    else { qosh(g, quti(.082, .026, .009, .002), rangli('#d8dae3', .28, .9), 0, 0, .0065); for (let i = 0; i < 9; i++) qosh(g, quti(.002, .024, .003, .0005), MAT.qora(), -.034 + i * .0085, 0, .0112); qosh(g, quti(.07, .002, .002, .0005), rgb('nvme', { yoyi: 8 }), 0, .0125, .0112); }
  },
  quvvat(g, d) {
    qosh(g, quti(.15, .084, .14, .003), [rangli('#8d8f95', .5, .6), rangli('#1a1b20', .5, .3), rangli('#131419', .35, .5), rangli('#dcdee6', .3, .6)][d]);
    qosh(g, tekis(.13, .062), matn('psu' + d, 420, 200, [[['300 W', 80, 84, '#333'], ['ESKI BLOK', 150, 32, '#777', 700]], [['500 W', 100, 96, '#fff']], [['750 W', 82, 92, '#ffd76a'], ['GOLD', 156, 40, '#c9a13f']], [['1200 W', 82, 92, '#1a1b22'], ['PLATINUM', 156, 38, '#7a5cff']]][d], { fon: ['#ded9c6', '#23252d', '#17181e', '#eceef5'][d] }), 0, 0, .0706);
    for (let i = 0; i < 5; i++) qosh(g, truba([[.076, -.02 + i * .009, .02 - i * .012], [.11, -.026 + i * .008, .02 - i * .014], [.16, -.03 + i * .006, -.02 - i * .008], [.2, -.03, -.05]], .0032, 14, 6), rangli(['#b98b2b', '#222329', '#222329', '#cfd0da'][d], .7));
  },
};
const floorDiv = (a, b) => Math.floor(a / b);

// ---------------------------------------------------------------- Korpus
const KW = .46, KH = .47, KD = .226;
function korpus(d, suvli) {
  const g = new THREE.Group(), eshik = guruh(g, -KW / 2, 0, KD / 2), t = d === 0 ? .004 : .006;
  const c = [rangli('#c3b99f', .62, .05), rangli('#15161b', .42, .45), rangli('#e7e8ef', .34, .25), rangli('#101116', .3, .6)][d], ich = [rangli('#8f8a7c', .7, .3), rangli('#1c1d24', .6, .3), rangli('#d5d7e0', .5, .2), rangli('#16171d', .5, .4)][d];
  const P = (w, h, dd, x, y, z, m = c, r = .003) => qosh(g, quti(w, h, dd, r), m, x, y, z);
  P(KW, t, KD, 0, t / 2, 0); P(KW - .004, KH - .008, .004, 0, KH / 2, -KD / 2 + .004, ich, .001); P(t, KH, KD, -KW / 2 + t / 2, KH / 2, 0);
  for (const x of [-.17, .17]) for (const z of [-.08, .08]) qosh(g, silindr(.014, .012, .012, 16), MAT.qora(), x, -.005, z);
  for (let i = 0; i < 7; i++) qosh(g, quti(.002, .011, .06, .0005), MAT.metall(), -KW / 2 + .001, .15 + i * .016, -.01);                                  // orqa teshiklar
  if (d < 3) P(KW, t, KD, 0, KH - t / 2, 0); else { P(KW, t, .02, 0, KH - t / 2, -KD / 2 + .01); P(KW, t, .012, 0, KH - t / 2, KD / 2 - .006); P(.012, t, KD, -KW / 2 + .006, KH - t / 2, 0); P(.012, t, KD, KW / 2 - .006, KH - t / 2, 0); for (let i = 0; i < 30; i++) P(.003, .002, KD - .03, -KW / 2 + .02 + i * .0145, KH - .004, 0, MAT.qora(), .0005); }
  if (d === 0) {
    P(t, KH, KD, KW / 2 - t / 2, KH / 2, 0); P(.012, KH - .01, KD - .006, KW / 2 + .004, KH / 2, 0, rangli('#cfc5ab', .6));
    for (const y of [.42, .37]) { P(.006, .042, .15, KW / 2 + .011, y, 0, rangli('#b7ad93', .55)); P(.004, .004, .02, KW / 2 + .015, y - .012, .05, MAT.kulrang(), .001); }
    P(.006, .02, .1, KW / 2 + .011, .32, 0, MAT.qora()); qosh(g, silindr(.013, .013, .008, 20), rangli('#a79d84', .5), KW / 2 + .012, .25, 0, 0, 0, PI / 2); qosh(g, silindr(.003, .003, .004, 10), nurli('eskiLed', '#3dff6a', 3), KW / 2 + .013, .22, 0, 0, 0, PI / 2);
    for (let i = 0; i < 9; i++) P(.003, .004, .13, KW / 2 + .011, .06 + i * .013, 0, MAT.kulrang(), .001);
  } else {
    // Quvvat bloki qopqog'i: chap tomoni ochiq, blok yozuvi ko'rinadi
    P(KW - .012, .004, KD - .016, 0, .108, 0, ich, .001); P(.27, .096, .003, .091, .058, KD / 2 - .01, ich, .001);
    if (d === 1) { P(t, KH, KD, KW / 2 - t / 2, KH / 2, 0); for (let i = 0; i < 26; i++) P(.003, .004, KD - .03, KW / 2 + .001, .05 + i * .015, 0, MAT.kulrang(), .001); for (const y of [.18, .32]) { const f = kuler(g, .056, {}); f.position.set(KW / 2 - .024, y, 0); f.rotation.y = -PI / 2; } }
    if (d === 2) { for (const z of [-KD / 2 + .005, KD / 2 - .005]) P(t, KH, .01, KW / 2 - t / 2, KH / 2, z); P(t, .02, KD, KW / 2 - t / 2, KH - .01, 0); P(t, .05, KD, KW / 2 - t / 2, .025, 0); for (let i = 0; i < 3; i++) { const f = kuler(g, .056, { yonar: true, bosh: i * .2, ram: MAT.oq() }); f.position.set(KW / 2 - .022, .115 + i * .122, 0); f.rotation.y = -PI / 2; } qosh(g, quti(.003, .37, .004, .001), rgb('kor2', { yoyi: 2 }), KW / 2 + .002, KH / 2, -KD / 2 + .012); }
    if (d === 3) {
      for (let i = 0; i < 3; i++) { const a = kuler(g, .054, { yonar: true, bosh: i * .2 }); a.position.set(.158, .172 + i * .116, -.09); const b = kuler(g, .054, { yonar: true, bosh: .4 + i * .15 }); b.position.set(-.13 + i * .118, .124, .034); b.rotation.x = -PI / 2; if (suvli < 2) { const e = kuler(g, .054, { yonar: true, bosh: .1 + i * .18 }); e.position.set(-.12 + i * .118, .452, .02); e.rotation.x = PI / 2; } }
      const old = qosh(g, quti(.004, KH - .03, KD - .006, .001), shisha(.1), KW / 2 - .003, KH / 2 + .01, 0); old.renderOrder = 6; P(.008, .016, KD, KW / 2 - .004, .008, 0); qosh(g, quti(KW - .02, .003, .003, .001), rgb('kor3', { yoyi: 2.5 }), 0, .012, KD / 2 + .001); qosh(g, quti(.003, .003, KD - .02, .001), rgb('kor3b', { yoyi: 5 }), KW / 2 + .001, .012, 0);
    }
    qosh(g, silindr(.007, .007, .004, 18), MAT.metall(), KW / 2 - .05, KH + .001, .06); qosh(g, halqa(.0085, .001, 22, 6), nurli('tugma', '#c6ff4a', 2.5), KW / 2 - .05, KH + .002, .06, PI / 2);
  }
  birlashtir(g);
  // Yon eshik: eskisi tunuka, qolgani shisha
  const em = d ? shisha(d === 3 ? .08 : .13) : c, e = qosh(eshik, quti(KW - (d ? .012 : 0), KH - (d ? .016 : 0), .004, .002), em, KW / 2, KH / 2, 0); e.renderOrder = 7; e.castShadow = !d;
  if (d) for (const [x, y] of [[.012, .02], [.012, KH - .02], [KW - .012, .02], [KW - .012, KH - .02]]) qosh(eshik, silindr(.0055, .0055, .008, 14), MAT.metall(), x, y, .002, PI / 2); else for (let i = 0; i < 8; i++) qosh(eshik, quti(.12, .004, .002, .0005), rangli('#8f866f', .6), KW / 2, .12 + i * .012, .002);
  eshik.userData.erkin = true; g.userData.eshik = eshik; return g;
}

// ---------------------------------------------------------------- Yig'ilgan PC
const TAXTA = ['plata', 'cpu', 'sovutgich', 'ram', 'ssd'];          // ona plata chiqsa, shular birga chiqadi
export function yangiPC(ota) {
  const g = guruh(ota), taxta = guruh(g), bor = {}, pc = { g, taxta, bor, eshik: 0, eshikM: 0, daraja: {} };
  pc.yasa = (slot, d) => { const q = new THREE.Group(); if (slot === 'korpus') return korpus(d, pc.daraja.sovutgich || 0); YASA[slot](q, d); birlashtir(q); q.position.set(...joyi(slot, d)); return q; };
  pc.uyi = (slot) => TAXTA.includes(slot) ? taxta : g;
  pc.qoy = (slot, d, q) => { if (bor[slot]) tozala(bor[slot]); pc.daraja[slot] = d; bor[slot] = q || pc.yasa(slot, d); bor[slot].position.set(...(slot === 'korpus' ? [0, 0, 0] : joyi(slot, d))); bor[slot].rotation.set(0, 0, 0); bor[slot].scale.setScalar(1); pc.uyi(slot).add(bor[slot]); return bor[slot]; };
  pc.hammasi = (u) => { for (const s of ['sovutgich', 'korpus', 'plata', 'cpu', 'ram', 'gpu', 'ssd', 'quvvat']) if (pc.daraja[s] !== u[s] || !bor[s]) pc.qoy(s, u[s]); };
  pc.yangila = (dt) => { pc.eshik += (pc.eshikM - pc.eshik) * min(1, dt * 5); const e = bor.korpus?.userData.eshik; if (e) { e.rotation.y = -pc.eshik * 1.9; e.children.forEach((c) => { c.visible = pc.eshik < .985 || pc.eshikM < .5; }); } };
  return pc;
}
// Do'kon kartochkasi va yorliq uchun bitta qism (o'rtaga keltirilgan)
export function qismNamuna(slot, d) {
  const q = new THREE.Group(); if (slot === 'korpus') q.add(korpus(d, 0)); else YASA[slot](q, d);
  const b = new THREE.Box3().setFromObject(q), c = b.getCenter(new THREE.Vector3()), o = new THREE.Group(); q.position.sub(c); o.add(q); o.userData.r = b.getSize(new THREE.Vector3()).length() / 2; return o;
}
