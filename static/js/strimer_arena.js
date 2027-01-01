// «Strimer uyi»: kibersport. Katta sahna, minglab tomoshabin, ikki kabina va uch bosqich (chorak final, yarim final, final).
// Ikkala o'yinchi bir xil urug'dagi o'yinni o'ynaydi, 60 soniyada kim ko'p ball yig'sa — o'sha o'tadi. Natija serverda: py/game_strim2.py.
import * as THREE from 'three';
import { MAT, PI, birlashtir, cos, disk, guruh, halqa, kanvas, max, min, floor, nurli, qosh, quti, rangli, rasm, shar, silindr, sin, tekis, tozala, urug } from 'strimer-asbob';
import { kubok } from 'strimer-uy';
import { yangiSeans, yangiNamoyish, yangiTakror, surat, BOSHQAR, TURI, kichik } from 'strimer-seans';
import { tasmaOch } from 'strimer-youtube';

const { round, random, abs, hypot } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, MENKI = '#c6ff4a', UNIKI = '#ff4f9a', TIK = 1 / 60;
// Bot: bosqich bo'yicha necha marta chalg'iydi va «Minora»da qanchalik aniq (qolgan o'yinlar .97)
const UZILISH = [3, 2, 1], ANIQ = [.84, .9, .93];
const TOJ = { ArrowLeft: 'chap', KeyA: 'chap', ArrowRight: 'ong', KeyD: 'ong', ArrowUp: 'tepa', KeyW: 'tepa', ArrowDown: 'past', KeyS: 'past' };

// ================================================================ Sahna (3D)
function yangiSahna(barmoq, nomlar) {
  const s = new THREE.Scene(), kam = new THREE.PerspectiveCamera(50, 1, .1, 120), R = urug(11), g = guruh(s), q = { s, kam, kuch: .3, pirT: 0 }; s.background = new THREE.Color('#05040b'); s.fog = new THREE.Fog('#120b26', 20, 70);
  s.add(new THREE.HemisphereLight('#8f84ff', '#3a1f5c', 2.6)); const old = new THREE.DirectionalLight('#e6e0ff', 2.4); old.position.set(3, 9, 12); s.add(old); const nurA = new THREE.PointLight(MENKI, 60, 16, 1.7), nurB = new THREE.PointLight(UNIKI, 60, 16, 1.7); nurA.position.set(-4.6, 4.2, 1.5); nurB.position.set(4.6, 4.2, 1.5); s.add(nurA, nurB);
  // Sahna maydonchasi, zinapoya, orqa devor
  const qora = rangli('#221d33', .35, .3), met = rangli('#4b4e5a', .4, .7); qosh(g, quti(17, 1, 9, .03), qora, 0, -.5, -2.5); qosh(g, quti(90, .1, 80, .01), rangli('#0b0912', .8), 0, -1.1, 18); qosh(g, quti(30, 13, .3, .02), rangli('#1d1733', .8), 0, 5, -7.4); for (let i = 0; i < 15; i++) for (let j = 0; j < 5; j++) if ((i * 7 + j * 5) % 4 < 2) qosh(g, quti(1.84, 1.84, .08, .03), rangli((i + j) % 3 ? '#271e45' : '#33265c', .6, .2), (i - 7) * 1.96, .6 + j * 1.96, -7.2);
  for (const y of [-.06, -.94]) qosh(g, quti(17.04, .03, .03, .006), nurli('arLed', '#8a4dff', 4), 0, y, 2.01); for (const x of [-8.5, 8.5]) qosh(g, quti(.03, .03, 9, .006), nurli('arLed', '#8a4dff', 4), x, -.06, -2.5); for (let i = 0; i < 3; i++) qosh(g, quti(3, .33, .4, .02), qora, 0, -.94 + i * .22 - .06, 2.9 - i * .36);
  for (let i = 0; i < 5; i++) { const h = qosh(g, halqa(1.3 + i * .55, .012, 60, 6), nurli('arLed', '#8a4dff', 4), 0, .006, -1.6, PI / 2); h.castShadow = false; }
  // Ekranlar: o'rtada hisob, ikki yonda o'yinlar
  const ek = (w, h, x, y, z, ry, W, H) => { const c = kanvas(W, H), t = rasm(c), m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false }); m.color.setScalar(1.35); const p = guruh(s, x, y, z, ry); qosh(p, quti(w + .16, h + .16, .14, .02), qora, 0, 0, -.08); qosh(p, tekis(w, h), m); return { c, t, x: c.getContext('2d') }; };
  q.orta = ek(5.2, 2.93, 0, 5.3, -6.9, 0, 1024, 576); q.men = ek(5.6, 3.15, -5.9, 4.3, -5.9, .42, 640, 360); q.u = ek(5.6, 3.15, 5.9, 4.3, -5.9, -.42, 640, 360);
  // Ferma, aylanadigan projektorlar
  for (const z of [-.4, 1.9]) for (const y of [8.6, 9]) qosh(g, silindr(.04, .04, 19, 8), met, 0, y, z, 0, 0, PI / 2); for (let i = 0; i < 46; i++) qosh(g, silindr(.018, .018, .56, 6), met, -9.3 + i * .41, 8.8, i % 2 ? -.4 : 1.9, 0, 0, i % 2 ? .78 : -.78); for (const x of [-9.3, 9.3]) { qosh(g, quti(.3, 10, .3, .02), met, x, 4, 1.9); qosh(g, quti(.3, 10, .3, .02), met, x, 4, -.4); }
  const konus = new THREE.ConeGeometry(1.25, 12, 26, 6, true); konus.translate(0, -6, 0); { const p = konus.attributes.position, r = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = max(0, 1 + p.getY(i) / 12) ** 1.6; r.set([k, k, k], i * 3); } konus.setAttribute('color', new THREE.BufferAttribute(r, 3)); }
  const nur = []; for (let i = 0; i < 10; i++) { const b = guruh(s, -8.1 + i * 1.8, 8.6, i % 2 ? 1.9 : -.4), m = new THREE.MeshBasicMaterial({ color: i < 5 ? MENKI : UNIKI, vertexColors: true, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }); b.add(new THREE.Mesh(konus, m)); const d = qosh(b, disk(.16, 16), nurli(i < 5 ? 'prA' : 'prB', i < 5 ? MENKI : UNIKI, 7), 0, -.02, 0, PI / 2); d.castShadow = false; nur.push({ b, m, f: R() * 7, rang: i < 5 ? 0 : 1 }); }
  // Ikki kabina: stol, monitor, kreslo va o'yinchi
  q.odam = [-1, 1].map((k, n) => {
    const p = guruh(s, k * 4.1, 0, -1.4, -k * .22), c = n ? UNIKI : MENKI, kiy = rangli(n ? '#7a2450' : '#3f5f1c', .8), teri = rangli('#d9a98a', .7); qosh(p, quti(2.3, .07, .85, .02), qora, 0, .78, .35); qosh(p, quti(2.3, .74, .05, .015), qora, 0, .4, .74); const l = qosh(p, quti(2.3, .025, .025, .006), nurli(n ? 'kabB' : 'kabA', c, 4), 0, .8, .775); l.castShadow = false;
    const y = kanvas(512, 128, (x) => { x.fillStyle = '#15131f'; x.fillRect(0, 0, 512, 128); x.fillStyle = c; x.font = '900 66px "Segoe UI",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(nomlar[n], 256, 68, 480); }), m = new THREE.MeshBasicMaterial({ map: rasm(y), toneMapped: false }); qosh(p, tekis(1.9, .475), m, 0, .42, .767);
    qosh(p, quti(.68, .4, .04, .01), qora, 0, 1.12, .5); qosh(p, quti(.05, .2, .05, .01), qora, 0, .88, .5); qosh(p, quti(.58, .72, .12, .05, 2), rangli('#1b1c26', .6), 0, 1, -.62); const o = guruh(p, 0, 0, -.38); o.userData.erkin = true; qosh(o, quti(.42, .52, .25, .1, 3), kiy, 0, .98, 0); const b = guruh(o, 0, 1.4, 0); b.userData.erkin = true; qosh(b, shar(.125, 22, 16), teri, 0, 0, 0); qosh(b, new THREE.SphereGeometry(.132, 22, 12, 0, 7, 0, 1.7), rangli(n ? '#2a1a14' : '#14141c', .8), 0, .008, -.008, -.3); for (const a of [-1, 1]) { qosh(b, silindr(.05, .05, .035, 16), qora, a * .13, 0, 0, 0, 0, PI / 2); qosh(b, shar(.016, 8, 6), rangli('#17131f', .3), a * .045, .01, .115); } const h = qosh(b, halqa(.137, .014, 24, 6), qora, 0, .005, 0); h.castShadow = false;
    const ql = [-1, 1].map((a) => { const e = guruh(o, a * .24, 1.16, 0); e.userData.erkin = true; qosh(e, quti(.11, .36, .11, .045, 2), kiy, 0, -.15, .02); qosh(e, quti(.09, .09, .34, .035, 2), teri, -a * .02, -.3, .2); return e; }); birlashtir(p); return { p, o, b, ql };
  });
  // Kubok o'rtada
  const tag = guruh(s, 0, 0, .55); qosh(tag, silindr(.3, .36, .8, 28), qora, 0, .4, 0); const th = qosh(tag, halqa(.305, .012, 36, 6), nurli('tilNur', '#ffce4a', 4), 0, .8, 0, PI / 2); th.castShadow = false; q.kubok = kubok(2.3); q.kubok.position.y = .81; tag.add(q.kubok); birlashtir(g);
  // Tomoshabinlar: qator-qator, qo'lida yorug' tayoqcha
  const N = barmoq ? 420 : 900, ota = new THREE.Object3D(), tana = new THREE.InstancedMesh(quti(.44, .62, .28, .12, 2), new THREE.MeshStandardMaterial({ roughness: .9 }), N), bosh = new THREE.InstancedMesh(new THREE.SphereGeometry(.14, 10, 8), new THREE.MeshStandardMaterial({ roughness: .8 }), N), tay = new THREE.InstancedMesh(new THREE.CylinderGeometry(.018, .018, .34, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), N), rg = new THREE.Color(), jy = []; let n = 0;
  for (let qat = 0; n < N; qat++) { const z = 5 + qat * 1.05, y = -1.05 + max(0, qat - 1) * .16, w = 9 + qat * .9, son = floor(w / .62); for (let i = 0; i < son && n < N; i++) { const x = (i - (son - 1) / 2) * .78 + (qat % 2) * .36 + (R() - .5) * .16; if (abs(x) < .7) continue; jy.push({ x, y, z: z + (R() - .5) * .25, f: R() * 7, t: R(), k: R() < .45 }); n++; } }
  jy.forEach((j, i) => { ota.position.set(j.x, j.y + .95, j.z); ota.rotation.set(0, PI + Math.atan2(j.x, j.z) * .6, 0); ota.scale.setScalar(.92 + j.t * .2); ota.updateMatrix(); tana.setMatrixAt(i, ota.matrix); tana.setColorAt(i, rg.setHSL(j.t, .35, .16 + R() * .18)); ota.position.y = j.y + 1.43; ota.updateMatrix(); bosh.setMatrixAt(i, ota.matrix); bosh.setColorAt(i, rg.set(['#d9a98a', '#b98363', '#e8c4a6', '#2a1a14', '#17131f'][floor(R() * 5)])); tay.setColorAt(i, rg.set(j.x < 0 ? MENKI : UNIKI).multiplyScalar(2.4)); }); for (const m of [tana, bosh, tay]) { m.frustumCulled = false; s.add(m); }
  const bosM = bosh.instanceMatrix, tanM = tana.instanceMatrix, yashir = new THREE.Matrix4().makeScale(0, 0, 0);
  // Uchqun va konfetti
  const Z = barmoq ? 260 : 620, pz = new Float32Array(Z * 3).fill(-50), pr = new Float32Array(Z * 3), zar = Array.from({ length: Z }, () => ({ u: 0 })), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pz, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pr, 3)); const pn = new THREE.Points(pg, new THREE.PointsMaterial({ size: .09, vertexColors: true, toneMapped: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); pn.frustumCulled = false; s.add(pn); let zi = 0;
  const otil = (x, y, z, vx, vy, vz, c, u, og) => { const k = zi++ % Z, w = zar[k]; Object.assign(w, { u, og, vx, vy, vz }); pz.set([x, y, z], k * 3); rg.set(c); pr.set([rg.r * 3, rg.g * 3, rg.b * 3], k * 3); };
  q.olov = (sek = 1.4) => { q.pirT = sek; }; q.konfetti = (k = 260) => { for (let i = 0; i < k; i++) otil((random() - .5) * 15, 8 + random() * 2, random() * 5 - 2, (random() - .5) * 2, -random(), (random() - .5) * 2, ['#c6ff4a', '#ff4f9a', '#ffce4a', '#9fe0ff', '#c4a8ff'][floor(random() * 5)], 5 + random() * 3, 1.1); };
  let t = 0; q.yur = (dt, h) => {
    t += dt; q.kuch += (h.jon - q.kuch) * min(1, dt * 2); const J = q.kuch; jy.forEach((j, i) => { const o = J * (j.k ? 1 : .5), a = abs(sin(t * (4 + j.t * 2.4) + j.f)) * .24 * o; tanM.array[i * 16 + 13] = j.y + .95 + a; bosM.array[i * 16 + 13] = j.y + 1.43 + a; if (!j.k) tay.setMatrixAt(i, yashir); else { ota.position.set(j.x + .2 + sin(t * 3 + j.f) * .14 * J, j.y + 1.78 + a * 1.2, j.z - .1); ota.rotation.set(0, 0, sin(t * 3 + j.f) * .55 * (J + .2)); ota.scale.setScalar(1); ota.updateMatrix(); tay.setMatrixAt(i, ota.matrix); } }); tanM.needsUpdate = bosM.needsUpdate = tay.instanceMatrix.needsUpdate = true;
    for (const [i, n_] of nur.entries()) { n_.b.rotation.set(.35 + sin(t * .9 + n_.f) * .4, 0, sin(t * .7 + n_.f * 2) * .55); const ust = h.ustun === undefined ? .5 : n_.rang ? 1 - h.ustun : h.ustun; n_.m.opacity = .025 + .1 * ust * (.5 + J * .6); } nurA.intensity = 30 + 60 * (h.ustun ?? .5); nurB.intensity = 30 + 60 * (1 - (h.ustun ?? .5)); q.kubok.rotation.y = t * .7;
    q.odam.forEach((o, i) => { const g_ = h.golib === i, y = h.golib === (i ? 0 : 1); o.o.position.y = g_ ? abs(sin(t * 7)) * .16 + .14 : 0; o.b.rotation.x = y ? .6 : .16 + sin(t * 2.3 + i) * .04; o.b.rotation.y = sin(t * 1.1 + i * 2) * .1; o.ql.forEach((e, k) => { e.rotation.x = g_ ? -2.7 + sin(t * 9 + k) * .2 : sin(t * 11 + k * 2 + i) * .05 * (h.oyin ? 1 : .2); }); });
    if (q.pirT > 0) { q.pirT -= dt; for (const x of [-7.6, -2.6, 2.6, 7.6]) for (let i = 0; i < 2; i++) otil(x + (random() - .5) * .2, .05, 1.5, (random() - .5) * 1.3, 7 + random() * 3.4, (random() - .5) * 1.3, random() < .6 ? '#ffce4a' : '#ff8a3d', .7 + random() * .6, 9); }
    for (let i = 0; i < Z; i++) { const w = zar[i]; if (w.u <= 0) continue; w.u -= dt; if (w.u <= 0) { pz[i * 3 + 1] = -50; continue; } w.vy -= w.og * dt; if (w.og < 2) { w.vx += sin(t * 5 + i) * dt * 1.4; w.vy = max(w.vy, -1.5); } pz[i * 3] += w.vx * dt; pz[i * 3 + 1] += w.vy * dt; pz[i * 3 + 2] += w.vz * dt; } pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true;
  };
  q.tashla = () => { for (const e of [q.orta, q.men, q.u]) e.t.dispose(); for (const m of [tana, bosh, tay]) { m.dispose(); m.material.dispose(); } pg.dispose(); pn.material.dispose(); konus.dispose(); nur.forEach((n_) => n_.m.dispose()); tozala(g); }; return q;
}

// ================================================================ O'yin
// y: {D, el, son, api, xabar, chal, barmoq, joy, H (o'qish), holatQoy, chiqish()}
export async function yangiArena(y, kiber) {
  const { el, son, D, chal, joy, barmoq } = y; let r = await y.api('/kiber', { amal: 'boshla' }); const oyin = r.oyin, O = D.oyinlar[oyin], tur = TURI[oyin];
  let S = yangiSahna(barmoq, [y.H.nom, r.raqib.nom]), b = { bosqich: r.bosqich, urug: r.urug, raqib: r.raqib }, hol = 'kirish', t = 0, jon = .5, men = null, u = null, uzil = [], acc = 0, ekT = 0, natija = null, golib, ogoh = 0, raqibB = 0, oldingi = 0, vaqtS = -1, tashlandi = false, orqaT = 0, nx = 640, ny = 360, W0 = 0;
  const A = {}, tug = (m, f, s = '') => { const q = el('button', 'tug ' + s, m); q.type = 'button'; q.onclick = f; return q; };
  const ust = el('div', 'arena__ust'), n1 = el('div', 'arena__n arena__n--men'), n2 = el('div', 'arena__n arena__n--u'), vq = el('div', 'arena__vaqt son'), c1 = el('canvas', 'arena__men'), c2 = el('canvas', 'arena__raq'), qat = el('div', 'arena__qat'), karta = el('div', 'arena__karta'), chiq = tug('Chiqish', () => { if (['oyin', 'sanoq'].includes(hol) && t_() - ogoh > 3000) { ogoh = t_(); return y.xabar("Chiqsangiz, yutqazgan hisoblanasiz. Chiqish uchun yana bosing"); } A.yop(); }, 'tug--kichik arena__chiq'), t_ = () => performance.now();
  c1.width = 1280; c1.height = 720; c2.width = 640; c2.height = 360; const x1 = c1.getContext('2d'), x2 = c2.getContext('2d'), b1 = el('b', 'son', '0'), b2 = el('b', 'son', '0'); n1.append(el('span', '', y.H.nom), b1); n2.append(b2, el('span', '', r.raqib.nom)); ust.append(n1, vq, n2); qat.append(c1, c2); joy.replaceChildren(ust, qat, karta, chiq); joy.hidden = false; joy.tabIndex = -1; document.body.dataset.arena = 1; joy.focus({ preventScroll: true });

  // Katta ekrandagi yozuvlar
  const yoz = (x, m, X, Y, k, c, w = 1000) => { x.font = `900 ${k}px "Segoe UI",Arial`; x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(m, X, Y, w); };
  const fon = (x, W, H, a, c) => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, a); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  function katta() {
    const x = S.orta.x; fon(x, 1024, 576, '#1d1038', '#0b0914'); x.fillStyle = MENKI; x.fillRect(0, 0, 14, 576); x.fillStyle = UNIKI; x.fillRect(1010, 0, 14, 576); yoz(x, kiber.bosqich[b.bosqich].toUpperCase(), 512, 84, 62, '#fff');
    if (natija) { const g = natija.yutdi; yoz(x, g ? y.H.nom : b.raqib.nom, 512, 250, 110, g ? MENKI : UNIKI, 900); yoz(x, natija.kubok ? 'KUBOK EGASI' : "G'OLIB", 512, 372, 64, '#ffce4a'); yoz(x, `${son(natija.ball)} : ${son(natija.raqib)}`, 512, 480, 70, '#fff'); } else if (hol === 'kirish' || hol === 'sanoq') { yoz(x, y.H.nom, 512, 220, 88, MENKI, 900); yoz(x, 'VS', 512, 318, 56, '#a9a3bd'); yoz(x, b.raqib.nom, 512, 416, 88, UNIKI, 900); yoz(x, O.nom, 512, 520, 40, '#c4a8ff'); } else { const q = max(0, r.sek - floor((men?.tik || 0) / 60)); yoz(x, String(q), 512, 250, 190, q < 11 ? '#ff5a6b' : '#fff'); yoz(x, son(men?.g?.ball() || 0), 270, 450, 130, MENKI, 440); yoz(x, son(raqibB), 754, 450, 130, UNIKI, 440); } S.orta.t.needsUpdate = true;
  }
  const yonlar = () => { for (const [e, o] of [[S.men, men], [S.u, u]]) { if (o?.m?.g || o?.g) { e.x.save(); e.x.scale(.5, .5); (o.g || o.m.g).chiz(e.x); e.x.restore(); } else e.x.drawImage(surat(oyin), 0, 0, 640, 360); e.t.needsUpdate = true; } };
  const qoy = (...l) => { karta.replaceChildren(...l); karta.hidden = !l.length; };

  async function tayyorla() {
    hol = 'kirish'; t = 0; natija = null; golib = undefined; men = u = null; acc = 0; raqibB = 0; oldingi = 0; joy.dataset.hol = hol; b1.textContent = b2.textContent = '0'; vq.textContent = r.sek; n2.lastChild.textContent = b.raqib.nom; katta(); yonlar(); const bsh = tug('Tayyorman', () => { chal('tugma'); hol = 'sanoq'; t = 0; vaqtS = -1; joy.dataset.hol = hol; qoy(el('div', 'arena__sanoq son', '3')); joy.focus({ preventScroll: true }); tayyorO(); }, 'tug--asosiy'), h = BOSHQAR[tur][barmoq ? 1 : 0];
    qoy(el('small', '', kiber.bosqich[b.bosqich]), el('h2', '', `${y.H.nom} — ${b.raqib.nom}`), el('p', '', `${O.nom}: ${r.sek} soniya ichida raqibdan ko'p ball yig'ing. Yiqilsangiz ham o'yin qaytadan boshlanadi, eng yaxshi natijangiz hisobga o'tadi.`), el('p', 'arena__tur', h), el('p', '', b.raqib.haq ? `Raqib — haqiqiy o'yinchi, natijasi ${son(b.raqib.ball)}` : 'Raqib — jamoa a\'zosi'), bsh); bsh.focus({ preventScroll: true }); S.olov(1); chal('rekord'); chal('olqish', .6);
  }
  // Ikkala o'yin oldindan tayyorlanadi, sanoq tugagach yuradi
  async function tayyorO() {
    men = yangiSeans({ hodisa: (v, tr) => { jon = clamp(jon + (tr === 'zor' ? .3 : v * .012), 0, 1); if (tr === 'zor') chal('olqish', .35); }, ovoz: chal }); men.boshla(oyin, .5, b.urug); const q = b.raqib;
    if (q.haq) { const tp = yangiTakror({}); tp.m.jim = true; try { tp.qosh(await tasmaOch(q.tasma)); } catch { /* yozuvi buzilgan: faqat balli ko'rinadi */ } u = tp; uzil = []; } else { u = yangiNamoyish(oyin, b.urug, oyin === 'minora' ? ANIQ[b.bosqich] : .97); uzil = Array.from({ length: UZILISH[b.bosqich] }, () => 480 + random() * 2700); u.qadam2 = () => { if (uzil.some((v) => u.m.tik >= v && u.m.tik < v + 150)) u.m.yur(); else u.qadam(); }; }
  }
  async function tugat() {
    hol = 'hisob'; joy.dataset.hol = hol; t = 0; const ball = round(men.g.ball()), rb = round(raqibB); chal('tugadi'); qoy(el('h2', '', 'Vaqt tugadi'), el('p', '', 'Hakamlar hisoblayapti…')); let z; for (let i = 0; i < 3 && !z; i++) { try { z = await y.api('/kiber', { amal: 'natija', id: r.id, ball, raqib: rb, tasma: men.tasma }); } catch (x) { if (x.kod || i === 2) { if (tashlandi) return; qoy(el('h2', '', 'Natija saqlanmadi'), el('p', '', x.message), tug('Uyga qaytish', () => A.yop(), 'tug--asosiy')); return; } await new Promise((ok) => setTimeout(ok, 1200)); } } if (tashlandi) return;
    y.holatQoy(z.holat); natija = z; golib = z.yutdi ? 0 : 1; hol = 'natija'; t = 0; joy.dataset.hol = hol; raqibB = z.raqib; b1.textContent = son(z.ball); b2.textContent = son(z.raqib); katta(); yonlar(); jon = 1; S.olov(z.yutdi ? 3.4 : 1); chal('olqish', z.yutdi ? 1 : .5); if (z.yutdi) { chal('gol'); S.konfetti(z.kubok ? 420 : 200); }
    const l = [el('small', '', kiber.bosqich[z.bosqich]), el('h2', z.yutdi ? 'laym' : '', z.kubok ? 'Kubok sizniki!' : z.yutdi ? 'Yutdingiz!' : 'Bu safar raqib kuchli chiqdi'), el('div', 'arena__hisob son', `${son(z.ball)} : ${son(z.raqib)}`)]; if (z.yutdi) l.push(el('p', '', `+${son(z.pul)} so'm, +${son(z.obuna)} obunachi${z.kubok ? ". Kubok kitob javoni ustida turadi" : ''}`)); else l.push(el('p', '', 'Natijangiz reytingda qoldi. Yana urinib ko\'ring!'));
    if (z.keyingi) l.push(tug(`${kiber.bosqich[z.keyingi.bosqich]}ga o'tish`, () => { b = z.keyingi; S.tashla(); S = yangiSahna(barmoq, [y.H.nom, b.raqib.nom]); A.sahna = S.s; A.kam = S.kam; W0 = 0; tayyorla(); }, 'tug--asosiy')); else l.push(tug('Uyga qaytish', () => A.yop(), 'tug--asosiy')); setTimeout(() => { if (!tashlandi && natija === z) { qoy(...l); l.at(-1).focus({ preventScroll: true }); } }, z.kubok ? 2600 : 1500); qoy();
  }

  // ---------------------------------------------------------------- Kamera: kirishda zal ustidan uchadi, o'yinda sahna ortda turadi, yutganda g'olibga yaqinlashadi
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), q0 = new THREE.Vector3(0, 4, 20), q1 = new THREE.Vector3(0, 3, -4);
  function kamera(dt, hoz) {
    const a = S.kam, tor = innerWidth / innerHeight, uz = tor < 1 ? 1.5 : 1, chet = innerWidth > 700 ? 1 : 0; if (W0 !== innerWidth * 1e4 + innerHeight) { W0 = innerWidth * 1e4 + innerHeight; a.aspect = tor; a.fov = tor < 1 ? 68 : 46; a.updateProjectionMatrix(); }
    if (hol === 'kirish') { const k = min(1, t / 5), e = 1 - (1 - k) ** 3; P.set(sin(t * .22) * 2.4 + (1 - e) * 9, 8 - 4 * e, (25 - 12.4 * e) * uz ** .5); Q.set(-chet * 2.6, 2.9, -4); } else if (hol === 'natija') { const x = golib ? 4.1 : -4.1; if (natija.kubok && t < 2.4) { P.set(sin(t * .6) * 1.6, 1.7, 3.6); Q.set(0, 1.35, .5); } else { P.set(x * .45 + sin(t * .4) * .8, 2.5, 5.2 * uz); Q.set(x * .9 - chet * 2.1, 2.2, -1.8); } } else { P.set(sin(t * .12) * 2.2, 3.4, 12.5 * uz ** .5); Q.set(0, 3.3, -5); }
    const k = hoz ? 1 : min(1, dt * (hol === 'natija' ? 3.2 : 2)); q0.lerp(P, k); q1.lerp(Q, k); a.position.copy(q0); a.lookAt(q1);
  }
  A.sahna = S.s; A.kam = S.kam; A.men = () => men; A.holat = () => ({ hol, t, tik: men?.tik, ball: men?.g?.ball(), raqib: raqibB, uTik: u?.m.tik, natija }); A.tez = (n) => { for (let i = 0; i < n && hol === 'oyin'; i++) qadam(); };
  function qadam() {
    if (men.tik >= r.sek * 60) return tugat(); men.qadam(); if (u.qadam2) u.qadam2(); else if (u.tasma?.length) u.qadam(); const z = u.m.g ? u.m.g.ball() : 0; raqibB = b.raqib.haq ? min(z, b.raqib.ball) : z;
  }
  A.kadr = (dt) => {
    t += dt; jon = max(.25, jon - dt * .12); const mb = men?.g?.ball() || 0;
    if (hol === 'sanoq') { const s = floor(t / .9); if (s !== vaqtS) { vaqtS = s; if (s < 3) { chal('sanoq'); karta.firstChild.textContent = 3 - s; } else if (u) { hol = 'oyin'; joy.dataset.hol = hol; t = 0; acc = 0; qoy(); chal('efir'); chal('olqish', .7); S.olov(.8); y.api('/kiber/tayyor', { id: r.id }).catch(() => {}); } else vaqtS = -1; } }
    if (hol === 'oyin') {
      acc = min(acc + dt, .1); while (acc >= TIK && hol === 'oyin') { acc -= TIK; qadam(); } const q = r.sek - floor(men.tik / 60); if (vq.textContent !== String(q)) { vq.textContent = max(0, q); vq.classList.toggle('oz', q < 11); if (q < 6 && q > 0) chal('sanoq'); katta(); }
      const f = Math.sign(mb - raqibB); if (f && oldingi && f !== oldingi) { jon = 1; chal(f > 0 ? 'olqish' : 'yomon', .5); y.xabar(f > 0 ? 'Oldinga chiqdingiz!' : "Raqib o'zib ketdi", f > 0 ? 'zor' : ''); } if (f) oldingi = f; b1.textContent = son(mb); b2.textContent = son(raqibB); n1.classList.toggle('old', f > 0); n2.classList.toggle('old', f < 0);
      if (men.g) men.g.chiz(x1); if (u.m.g) { x2.save(); x2.scale(.5, .5); u.m.g.chiz(x2); x2.restore(); } else if (orqaT === 0) x2.drawImage(surat(oyin), 0, 0, 640, 360); orqaT = 1; if ((ekT -= dt) < 0) { ekT = .25; S.men.x.drawImage(c1, 0, 0, 640, 360); S.u.x.drawImage(c2, 0, 0, 640, 360); S.men.t.needsUpdate = S.u.t.needsUpdate = true; }
    }
    const jm = mb + raqibB; S.yur(dt, { jon: hol === 'natija' ? 1 : jon, golib: hol === 'natija' ? golib : undefined, oyin: hol === 'oyin', ustun: hol === 'natija' ? (golib ? 0 : 1) : jm ? clamp(.5 + (mb - raqibB) / jm, 0, 1) : .5 }); kamera(dt);
  };

  // ---------------------------------------------------------------- Boshqaruv: bosish, nishonga olish yoki to'rt tomon
  const joyi = (e) => { const q = c1.getBoundingClientRect(); return [(e.clientX - q.left) / q.width * 1280, (e.clientY - q.top) / q.height * 720]; }; let p0 = null;
  const tugma = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; if (hol !== 'oyin') { if (hol !== 'sanoq') return e.stopImmediatePropagation(); e.stopImmediatePropagation(); return e.preventDefault(); } e.stopImmediatePropagation(); const k = e.code; if (k === 'Tab') return; if (/^Arrow|Space|Enter/.test(k)) e.preventDefault(); if (e.repeat) return;
    if (k === 'Escape') return chiq.click(); if (tur === 'bos' && ['Space', 'ArrowUp', 'KeyW', 'Enter'].includes(k)) men.kir('d'); else if (tur === 'nishon') { if (k === 'Space') men.kir('d', nx, ny); else if (k === 'KeyR') men.kir('t', 'KeyR'); } else if (tur === 'toj' && TOJ[k]) men.kir('t', TOJ[k]);
  }, toxta = (e) => e.stopImmediatePropagation(); addEventListener('keydown', tugma, true); addEventListener('keyup', toxta, true);
  qat.onpointerdown = (e) => { if (hol !== 'oyin') return; e.preventDefault(); qat.setPointerCapture(e.pointerId); p0 = [e.clientX, e.clientY]; if (tur === 'bos') men.kir('d'); else if (tur === 'nishon') { [nx, ny] = joyi(e); if (nx >= 0 && nx <= 1280 && ny >= 0 && ny <= 720) men.kir('d', nx, ny); } };
  qat.onpointermove = (e) => { if (hol !== 'oyin') return; if (tur === 'nishon') { [nx, ny] = joyi(e).map((v, i) => clamp(v, 0, i ? 720 : 1280)); men.kir('p', nx, ny); } else if (tur === 'toj' && p0) { const dx = e.clientX - p0[0], dy = e.clientY - p0[1]; if (max(abs(dx), abs(dy)) > 22) { men.kir('t', abs(dx) > abs(dy) ? (dx > 0 ? 'ong' : 'chap') : dy > 0 ? 'past' : 'tepa'); p0 = [e.clientX, e.clientY]; } } }; qat.onpointerup = qat.onpointercancel = () => { p0 = null; };
  A.yop = () => { if (tashlandi) return; tashlandi = true; removeEventListener('keydown', tugma, true); removeEventListener('keyup', toxta, true); y.chiqish(() => { S.tashla(); joy.hidden = true; joy.replaceChildren(); delete document.body.dataset.arena; }); };
  tayyorla(); kamera(0, 1); return A;
}
