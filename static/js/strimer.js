// «Strimer uyi» — asosiy fayl: yurish, kamera, do'kon va PC yig'ish. Pul, narx va FPS hisobi serverda (py/game_strim.py).
// 3D: strimer_uy.js (uy), strimer_pc.js (PC), strimer_asbob.js (chizuvchi). Ovoz: strimer_ovoz.js.
// Kompyuterga o'tirgandagi hamma narsa (ish stoli, o'yin, efir, chat, pauza) strimer_ish.js da. Ko'cha: strimer_yol.js, strimer_kocha.js, telefon: strimer_tel.js.
import * as THREE from 'three';
import { chizuvchi, aks, kanvas, tozala, clamp, aralash, yumshoq, chiqish, sakrab, rangli, nurli } from 'strimer-asbob';
import { yangiPC, aylantir, RGB, joyi, qismNamuna } from 'strimer-pc';
import { yangiUy, neonMat, ekranJoyi, ekranHaddi, yonJoyi, YON, plaket, jihozNamuna, TOSIQ, KALIT, NB, PCJ, POCHTA, STOL } from 'strimer-uy';
import { EK, homiyChiz } from 'strimer-oyinlar';
import { surat } from 'strimer-seans';
import { yangiIsh } from 'strimer-ish';
import { yangiTel } from 'strimer-tel';
import { TOSIQ_K, SHAVA, NARSA, yerY } from 'strimer-yol';
import { chal, muhit, ovozBoshla, ovozAlmash, ovozYoniq } from 'strimer-ovoz';

const { PI, sin, cos, tan, atan, atan2, min, max, abs, hypot, random, floor, round } = Math;
const $ = (s) => document.getElementById(s), D = JSON.parse($('malumot').textContent), KAT = D.katalog;
let H = D.holat;                                                      // kanal: pul, obuna, o'rnatilgan buyumlar, PC kuchi
const son = (n) => Math.round(n).toLocaleString('ru').replace(/,/g, ' '), el = (t, c, m) => { const e = document.createElement(t); if (c) e.className = c; if (m !== undefined) e.textContent = m; return e; };
const kut = (s) => new Promise((r) => setTimeout(r, s * 1000)), barmoq = matchMedia('(pointer: coarse)').matches;
const PCSLOT = ['gpu', 'cpu', 'plata', 'sovutgich', 'ram', 'ssd', 'quvvat', 'korpus'], STOLSLOT = ['mikrofon', 'kamera', 'monitor', 'ekran', 'chiroq', 'klaviatura', 'sichqoncha', 'quloqchin', 'kreslo', 'internet', 'bezak', 'studiya'], TELSLOT = ['telefon', 'stabil', 'petlichka', 'powerbank', 'operator'], OY = D.korsat;

function xabar(matn, tur = '') { const d = el('div', tur, matn); $('xabar').append(d); while ($('xabar').children.length > 2) $('xabar').firstChild.remove(); setTimeout(() => d.remove(), 2600 + matn.length * 32); }
async function api(yol, body) {
  let r; try { r = await fetch('/api/game/strimer' + yol, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}); } catch { throw new Error("Internet uzildi, qayta urinib ko'ring"); }
  const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(d.error || 'Server javob bermadi'), { kod: r.status }); return d;
}

// ================================================================ Sahna
const kanva = $('sahna'), ch = chizuvchi(kanva, barmoq || innerWidth * innerHeight > 1.6e6), sahna = new THREE.Scene(), kam = new THREE.PerspectiveCamera(60, 1, .03, 400);
sahna.environment = aks(ch.r); sahna.environmentIntensity = .42; sahna.fog = new THREE.Fog('#1a1430', 40, 210);
// Rang turi berilmagan chizma videokarta ichida ko'chadi (4-5 barobar tez), sRGB esa shaderda ochiladi
const tekst = (w, h) => {
  const c = kanvas(w, h), t = new THREE.CanvasTexture(c), m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'vec4 ek = texture2D(map, vMapUv); diffuseColor.rgb *= mix(ek.rgb / 12.92, pow((ek.rgb + .055) / 1.055, vec3(2.4)), step(.04045, ek.rgb));'); }; m.customProgramCacheKey = () => 'ekran';
  return { c, x: c.getContext('2d'), t, m };
};
const ek1 = tekst(1280, 720), ek2 = tekst(640, 360), ek3 = tekst(640, 360), ekN = tekst(640, 400), neon = neonMat(); neon.userData.yoz(H.nom);
const matlar = { ekranMat: ek1.m, ekran2Mat: ek2.m, ekran3Mat: ek3.m, nbMat: ekN.m, neon };
const uy = yangiUy(sahna, matlar), pc = yangiPC(uy.uy); pc.g.position.set(PCJ.x, STOL + .012, PCJ.z); pc.g.rotation.y = PCJ.ry;
const soya = () => { ch.r.shadowMap.needsUpdate = true; };
uy.hammasi(H.buyum); pc.hammasi(H.buyum); uy.knopka(H.knopka); soya();
TOSIQ.push([-4.3, -3.3, -4, 3.3], [4, -3.3, 4.3, 3.3], [-4.3, -3.4, 4.3, -3], [-4.3, 3, -.5, 3.25], [.5, 3, 4.3, 3.25]);

// Uchib tushadigan tangalar (donatda)
const TANGA = 90, tangalar = new THREE.InstancedMesh(new THREE.CylinderGeometry(.013, .013, .003, 18), rangli('#ffc83a', .25, 1, { emissive: '#ff9d00', emissiveIntensity: .35 }), TANGA), tq = []; tangalar.frustumCulled = false; tangalar.count = 0; sahna.add(tangalar);
function tangaSoch(n) { const e = ekranJoyi(H.buyum.monitor), uzoq = clamp((hoz.p.z - e.z) * .28, .06, .36); for (let i = 0; i < n && tq.length < TANGA; i++) tq.push({ x: (random() - .5) * e.w * 1.5, y: e.yuq + .12 + random() * .5, z: e.z + .03 + random() * uzoq, vx: (random() - .5) * .5, vy: random() * .4, vz: random() * uzoq * .5, a: random() * 7, b: random() * 7, va: 4 + random() * 9, t: -random() * .5 }); }
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v3 = new THREE.Vector3(), bir = new THREE.Vector3(1, 1, 1);
function tangaYur(dt) {
  if (!tq.length && !tangalar.count) return; let n = 0;
  for (let i = tq.length - 1; i >= 0; i--) { const p = tq[i]; p.t += dt; if (p.t < 0) continue; p.vy -= 3.4 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < STOL + .012 && p.vy < 0 && abs(p.x) < 1.15 && p.z < -2.2) { p.y = STOL + .012; p.vy *= -.42; p.va *= .5; } p.a += p.va * dt; if (p.t > 2.6) { tq.splice(i, 1); continue; } m4.compose(v3.set(p.x, p.y, p.z), q4.setFromEuler(e4.set(p.a, p.b, p.a * .7)), bir); tangalar.setMatrixAt(n++, m4); }
  tangalar.count = n; tangalar.instanceMatrix.needsUpdate = true;
}

// Animatsiya: anim(soniya, f(0..1), egri) -> tugaganda bajariladi
const animlar = []; const anim = (sek, f, egri = yumshoq) => new Promise((ok) => animlar.push({ t: 0, sek, f, egri, ok }));
const animYur = (dt) => { for (let i = animlar.length - 1; i >= 0; i--) { const a = animlar[i]; a.t += dt; const k = min(1, a.t / a.sek); a.f(a.egri(k)); if (k >= 1) { animlar.splice(animlar.indexOf(a), 1); a.ok(); } } };

// ================================================================ Kamera
let ish = null, tel = null, VW = innerWidth, VH = innerHeight, rejim = 'yukla', joy = { x: 0, y: 0, w: 1, h: 1 }, sich = { x: 0, y: 0 }, silkin = { x: 0, y: 0 };
const odam = { x: 0, z: 1.8, yaw: 0, pitch: -.08, qadam: 0 }, yur = { x: 0, z: 0 };
const nuqta = (p, t, fov, ox = 0, oy = 0) => { const o = new THREE.PerspectiveCamera(); o.position.set(...p); o.lookAt(...t); return { p: o.position, q: o.quaternion, fov, ox, oy }; };
const fovga = (g, eng = 40) => clamp(2 * atan(tan(g * PI / 360) / (VW / VH)) * 180 / PI, eng, 92);        // gorizontal burchakdan tikka burchak (telefon uchun)
const joyOl = () => { const r = $('ekranJoy').getBoundingClientRect(); if (r.width > 20 && r.height > 20) joy = { x: r.left, y: r.top, w: r.width, h: r.height }; };
// w x h metrli narsani #ekranJoy ichiga aniq sig'dirish: qancha uzoqdan qarash va ekranda qancha surish
function sigdir(w, h, fov) { const s = min(joy.w / w, joy.h / h), D_ = VH / (2 * s * tan(fov * PI / 360)); return { s, d: D_, ox: VW / 2 - (joy.x + joy.w / 2), oy: VH / 2 - (joy.y + joy.h / 2) }; }
// Keng ekranda qo'shimcha monitorlar ham ko'rinib turadi, telefonda faqat asosiysi
const yonSoni = () => VW >= 1000 && VW > VH * 1.3 ? H.buyum.ekran : 0;
// Monitorlarning ekrandagi (pikseldagi) joyi: ustiga ish stoli va oynalar qo'yiladi
function ekranlarJoyi() {
  const d = H.buyum.monitor, n = yonSoni(), h = ekranHaddi(d, n), e = ekranJoyi(d), k = sigdir(h.w * 1.015, h.h * 1.02, 40), cx = joy.x + joy.w / 2, cy = joy.y + joy.h / 2, R = [0, 0, 1.15, 1.35][d], a = R ? e.w / R / 2 : 0, w = R ? 2 * R * sin(a) : e.w;
  const r = (x, y, w_, h_) => ({ x: cx + (x - w_ / 2 - h.x) * k.s, y: cy - (y + h_ / 2 - h.y) * k.s, w: w_ * k.s, h: h_ * k.s }), j = { 1: r(0, e.y, w, e.h) }; yonJoyi(d, n).forEach((p, i) => { j[i + 2] = r(p.x, p.y, YON.w, YON.h); }); return j;
}
const JOYLAR = {
  kirish: () => { const a = soniya * .05; return VW > 900 ? nuqta([-1.7 + sin(a) * .9, 1.5, 11.6 + cos(a) * .3], [-3 + sin(a) * .4, 1.95, 2], fovga(72, 44)) : nuqta([sin(a) * .7, 1.6, 12.4], [0, .7, 2], fovga(64, 46)); },
  yur: () => { const b = hypot(yur.x, yur.z) > .1 ? sin(odam.qadam) * .018 : 0, dir = [-sin(odam.yaw) * cos(odam.pitch), sin(odam.pitch), -cos(odam.yaw) * cos(odam.pitch)], p = [odam.x, 1.62 + b + (odam.yer || 0), odam.z]; return nuqta(p, [p[0] + dir[0], p[1] + dir[1], p[2] + dir[2]], fovga(82, 58)); },
  otir: () => { const h = ekranHaddi(H.buyum.monitor, yonSoni()), k = sigdir(h.w * 1.015, h.h * 1.02, 40); return nuqta([h.x, h.y, h.z + k.d], [h.x, h.y, h.z], 40, k.ox, k.oy); },
  efir: () => JOYLAR.otir(),
  pochta: () => { const a = POCHTA.ry + .25 + sin(soniya * .5) * .06; return nuqta([POCHTA.x + sin(a) * 1.45, 1.4, POCHTA.z + cos(a) * 1.45], [POCHTA.x, .8, POCHTA.z], fovga(62, 44)); },
  devor: () => nuqta([2.25, 1.6, -1.1], [2.95, 1.5, -3.2], fovga(56, 40)),
  tel: () => tel.joy(),
  yakun: () => tel.kochada() ? nuqta(...tel.yakunJoy(soniya), fovga(74, 46)) : nuqta([1.7 + sin(soniya * .2) * .15, 1.62, .5], [VW > 900 ? -.75 : 0, VW > 900 ? 1.25 : .62, -2.7], fovga(80, 50)),
  dokon: () => { if (tel.kochada()) return nuqta([SHAVA.x + .3, 1.6, 26.6], [SHAVA.x, 1.6, 30.4], fovga(84, 52)); const r = NB.ry, f = VW > 900 ? .62 : .8; return nuqta([NB.x + sin(r) * f, STOL + .42, NB.z + cos(r) * f], [NB.x, STOL + .1, NB.z - .06], 50); },
  pc: () => { const k = sigdir(.56, .58, 34), a = PCJ.ry + silkin.x * .16, c = [PCJ.x, STOL + .247, PCJ.z], d = k.d + .113; return nuqta([c[0] + sin(a) * d, c[1] + .06 + silkin.y * -.06, c[2] + cos(a) * d], c, 34, k.ox, k.oy); },
};
// Yangi jihozni ko'rsatish joylari
const KORISH = { kreslo: [[1.35, 1.5, .5], [-.35, .62, -1.6]], internet: [[1.45, 1.25, -1.35], [1.5, .68, -2.76]], bezak: [[0, 1.55, 1.5], [0, 1.35, -3]], studiya: [[2.1, 1.85, 2.55], [-1.05, 1.35, -1.6]], chiroq: [[0, 1.55, 1], [0, 1.35, -3]], monitor: [[.35, 1.35, -1.25], [0, 1.1, -2.66]], ekran: [[.35, 1.3, -1.2], [.32, 1.06, -2.66]], quloqchin: [[.5, 1.2, -1.7], [.42, .85, -2.5]], mikrofon: [[-.15, 1.25, -1.65], [-.42, .95, -2.5]], kamera: [[.2, 1.4, -1.75], [0, 1.24, -2.66]] };
const korJoy = (s) => { const k = KORISH[s] || [[0, 1.32, -1.75], [.05, .8, -2.4]]; return nuqta(k[0], k[1], fovga(64, 42)); };

let maqsad = JOYLAR.kirish, otish = null, hoz = { p: new THREE.Vector3(), q: new THREE.Quaternion(), fov: 60, ox: 0, oy: 0 };
function kochir(f, sek = 1) { maqsad = f; otish?.ok?.(); return new Promise((ok) => { otish = { a: { p: hoz.p.clone(), q: hoz.q.clone(), fov: hoz.fov, ox: hoz.ox, oy: hoz.oy }, t: 0, sek, ok }; }); }
function kamera(dt) {
  const n = maqsad(); if (otish) { otish.t += dt; const k = min(1, otish.t / otish.sek), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, a = otish.a; hoz.p.lerpVectors(a.p, n.p, e); hoz.q.slerpQuaternions(a.q, n.q, e); for (const s of ['fov', 'ox', 'oy']) hoz[s] = aralash(a[s], n[s], e); if (k >= 1) { const ok = otish.ok; otish = null; ok(); } } else { hoz.p.copy(n.p); hoz.q.copy(n.q); hoz.fov = n.fov; hoz.ox = n.ox; hoz.oy = n.oy; }
  kam.position.copy(hoz.p); kam.quaternion.copy(hoz.q); kam.fov = hoz.fov; kam.aspect = VW / VH; if (abs(hoz.ox) + abs(hoz.oy) > .5) kam.setViewOffset(VW, VH, hoz.ox, hoz.oy, VW, VH); else kam.clearViewOffset(); kam.updateProjectionMatrix(); kam.updateMatrixWorld();
}

// ---------------------------------------------------------------- Aniqlik: sekin qurilmada o'zi pasayadi
const engAniq = min(devicePixelRatio || 1, barmoq ? 1.5 : 1.35); let aniq = min(engAniq, Math.sqrt(1.15e6 / (innerWidth * innerHeight))), tezO = 16, sekinT = 0, tezT = 0, kotar = 0;
// Kichik ekran (telefon) kam nuqta chizadi — uni xira qilish foyda bermaydi. Efirda monitordagi o'yin ham tiniq turishi kerak
const engPast = () => clamp(Math.sqrt(4.2e5 / (innerWidth * innerHeight)), .6, 1), efirAniq = () => max(aniq, innerWidth * innerHeight < 6e5 ? min(engAniq, 1.15) : .82);
const olcham = () => { VW = innerWidth; VH = innerHeight; aniq = max(aniq, engPast()); ch.olcham(VW, VH, tiniq(rejim) ? efirAniq() : aniq); joyla(); tel?.olcham(); };
const tiniq = (r) => r === 'efir' || r === 'otir';
function joyla() { joyOl(); if (!ish || !tiniq(rejim)) return; ish.joyla(ekranlarJoyi()); }
function moslash(dt) {
  if (document.hidden || dt > .12) return; tezO += (dt * 1000 - tezO) * .06; if (tezO > 21.5) { sekinT += dt; tezT = 0; } else { sekinT = 0; tezT = tezO < 17.6 ? tezT + dt : 0; }
  if (sekinT > 1.3) { sekinT = 0; tezO = 17; if (!ch.past) ch.past = true; else if (aniq > engPast() + .01) aniq = max(engPast(), aniq * .86); else return; kotar = 9; olcham(); } else if (tezT > 7 && kotar < 2 && aniq < engAniq) { tezT = 0; kotar++; aniq = min(engAniq, aniq * 1.15); olcham(); }
}

// ================================================================ Rejimlar
let eshik = 0, chiroq = 1, quvvat = 1, oltin = 0, yonT = 0, soniya = 0, band = false;
const KRESLOLI = ['yur', 'kirish', 'yakun', 'pochta', 'devor', 'tel'];
// Pastdagi tugmalardan qaysi biri yonib turadi va xona yoki ko'cha tovushi
let tashda = false; const navYangi = () => { for (const b of $('yol').children) b.classList.toggle('shu', b.dataset.yol === (rejim === 'yur' && tashda ? 'kocha' : rejim)); };
const muhitQoy = () => muhit(tashda || rejim === 'tel' ? .05 : rejim === 'efir' ? .16 : rejim === 'kirish' ? .1 : .3, rejim === 'pc' ? .11 : rejim === 'kirish' || tashda ? 0 : .035);
function tashYangi(m) { const t = tel.kochada(); if (t === tashda && !m) return; tashda = t; document.body.dataset.kocha = t ? 1 : ''; navYangi(); muhitQoy(); }
function rejimQoy(r, sek = 1) {
  if (rejim === r) return Promise.resolve(); const eski = rejim; rejim = r; document.body.dataset.rejim = r; if (tiniq(eski) && !tiniq(r)) ish.ket(); ish.body(); joyla(); tashYangi(1);
  if (tiniq(r) !== tiniq(eski) && aniq < efirAniq()) olcham(); uy.kreslo.visible = KRESLOLI.includes(r); if (KRESLOLI.includes(r) !== KRESLOLI.includes(eski)) soya();
  if (r === 'yur' && ['otir', 'dokon', 'pc', 'yakun', 'efir'].includes(eski) && !tashda) Object.assign(odam, { x: 0, z: -.55, yaw: 0, pitch: -.12 });
  if (r === 'dokon') dokonOch(); if (r === 'pc') pcOch(); else { pc.eshikM = 0; nurQuti(null); } if (eski === 'dokon') $('dokon').classList.remove('chetda');
  if (!tiniq(r)) return kochir(JOYLAR[r], sek);
  document.body.dataset.kochyapti = 1; return kochir(JOYLAR[r], sek).then(() => { if (rejim === r) { delete document.body.dataset.kochyapti; joyla(); } });
}
// Qorong'ilashish: uzoqdan (ko'chadan) uyga qaytganda
const parda = (yop) => anim(.26, (k) => { ch.yakun.qora.value = yop ? 1 - k : k; });
async function yolga(r) {
  const tash = tel.kochada(); if (band || rejim === 'pochta' || rejim === 'tel' || tel.I.efir || rejim === r && !(r === 'yur' && tash)) return; if (ish.bandmi() && r !== 'otir') return xabar(ish.I.efir ? 'Avval efirni tugating' : "Avval yozuvni to'xtating", 'xato'); chal('tugma'); $('yakun').hidden = true; if (r === 'kocha') return kochaga();
  // Ko'chada do'kon shu yerning o'zida ochiladi, qolganlari uchun uyga qaytiladi
  if (tash) { if (r === 'dokon' || r === 'yur' && rejim !== 'yur') return rejimQoy(r, .8); if (r === 'yur') return ichkariga(); band = true; await parda(1); Object.assign(odam, { x: 0, z: 1.2, yaw: 0, pitch: -.1 }); band = false; const q = rejimQoy(r, .02); await parda(0); return q; }
  if (rejim === 'yur' && odam.z > 3) await ichkariga(); return rejimQoy(r);
}
const burchak = (y) => y - round(y / (2 * PI)) * 2 * PI;
async function ichkariga() { band = true; if (tel.kochada()) { await parda(1); Object.assign(odam, { x: 0, z: 11.2, yaw: 0, pitch: -.03, yer: undefined }); await parda(0); } const z0 = odam.z, x0 = odam.x, y0 = burchak(odam.yaw), p0 = odam.pitch, s = max(.9, z0 * .2); await anim(s, (k) => { odam.x = x0 * (1 - k); odam.z = aralash(z0, 1.8, k); odam.yaw = y0 * (1 - k); odam.pitch = aralash(p0, -.08, k); }); band = false; }
// Uydan ko'chaga: eshikdan chiqib, darvozadan o'tadi
async function kochaga() {
  if (rejim !== 'yur') await rejimQoy('yur', .9); if (tel.kochada() || band) return; band = true; const z0 = odam.z, x0 = odam.x, y0 = burchak(odam.yaw), y1 = y0 < 0 ? -PI : PI, p0 = odam.pitch;
  await anim(clamp((14.2 - z0) * .21, 1, 3), (k) => { odam.x = x0 * (1 - min(1, k * 2.4)); odam.z = z0 + (14.2 - z0) * k; odam.yaw = aralash(y0, y1, min(1, k * 2.4)); odam.pitch = aralash(p0, .02, k); odam.qadam += .16; }); band = false; if (!kochdi) { kochdi = 1; xabar(barmoq ? "Telefonni oling va ko'chani efirda ko'rsating" : "F ni bosib telefonni oling va ko'chani efirda ko'rsating"); }
}
let kochdi = 0;
async function kir(togri) {
  if (rejim !== 'kirish' || band) return; band = true; ovozBoshla(); chal('eshik'); Object.assign(odam, { x: 0, z: 9.4, yaw: 0, pitch: -.02 }); await rejimQoy('yur', 1.5); await ichkariga(); if (togri || efirga || birga) { await rejimQoy('otir', 1.2); if (birga) { const kim = birga; birga = ''; if (!await ish.taklifSora(kim)) xabar('Bu chaqiruv tugagan', 'xato'); } else if (efirga) { ish.och('youtube', { efir: efirga }); efirga = ''; } } else xabar(barmoq ? "Yorliqni bosing yoki pastdan tanlang" : "Yaqin borib E ni bosing yoki pastdan tanlang");
}

// ================================================================ Yurish
const tug = new Set(); const QO = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
function yurish(dt) {
  let a = joys.x, b = joys.y; const yura = !band && (rejim === 'yur' || tel.yuradimi()); if (yura) for (const k of tug) if (QO[k]) { a += QO[k][0]; b += QO[k][1]; } if (!yura) a = b = 0; const u = hypot(a, b); if (u > 1) { a /= u; b /= u; } const tez = (tug.has('ShiftLeft') ? 4.4 : 2.7) * (tashda && rejim === 'yur' ? 1.25 : 1), s = sin(odam.yaw), c = cos(odam.yaw);
  yur.x += ((a * c + b * s) * tez - yur.x) * min(1, dt * 11); yur.z += ((-a * s + b * c) * tez - yur.z) * min(1, dt * 11); const yer = odam.z > 3.4 ? yerY(odam.x, odam.z) : 0; odam.yer = odam.yer === undefined ? yer : odam.yer + (yer - odam.yer) * min(1, dt * 9); if (rejim !== 'yur' && rejim !== 'tel') return; const oldin = odam.qadam; odam.x += yur.x * dt; odam.z += yur.z * dt; odam.qadam += hypot(yur.x, yur.z) * dt * 4.4; if (hypot(yur.x, yur.z) > .5 && floor(oldin / PI) !== floor(odam.qadam / PI)) chal('qadam');
  if (!band) for (const l of odam.z > 8 || abs(odam.x) > 8 ? [TOSIQ, TOSIQ_K] : [TOSIQ]) for (const [x0, z0, x1, z1] of l) { const R = .26, px = clamp(odam.x, x0, x1), pz = clamp(odam.z, z0, z1), dx = odam.x - px, dz = odam.z - pz, d = hypot(dx, dz); if (d >= R) continue; if (d > 1e-5) { odam.x = px + dx / d * R; odam.z = pz + dz / d * R; } else { const m = [odam.x - x0, x1 - odam.x, odam.z - z0, z1 - odam.z], i = m.indexOf(min(...m)); if (i === 0) odam.x = x0 - R; else if (i === 1) odam.x = x1 + R; else if (i === 2) odam.z = z0 - R; else odam.z = z1 + R; } }
}
// Yorliqlar: yaqin kelganda va shu tomonga qaraganda chiqadi
const YORLIQ = [['otir', 'Kompyuter', () => [0, ekranJoyi(H.buyum.monitor).yuq + .16, -2.6], 4.8], ['dokon', "Do'kon", () => [NB.x, STOL + .36, NB.z], 4.8], ['pc', 'PC ichi', () => [PCJ.x, STOL + .6, PCJ.z], 4.8], ['chiroq', 'Chiroq', () => [KALIT.x, KALIT.y + .16, KALIT.z], 2.4], ['pochta', 'Qutini ochish', () => [POCHTA.x, .6, POCHTA.z], 4], ['kocha', "Ko'chaga chiqish", () => [0, 1.75, 3.3], 3.6],
  ['uyga', 'Uyga kirish', () => [0, 1.5, 12.4], 4.2, 1], ['shava', "Telefon do'koni", () => [SHAVA.x, 1.9, 30.2], 5, 1], ['mushuk', 'Silash', () => [NARSA.mushuk.x, 1.05, NARSA.mushuk.z], 2.6, 1]].map(([id, matn, joy_, uzoq, tash]) => { const b = el('button'); b.type = 'button'; b.append(el('kbd', '', 'E'), matn); b.onclick = () => ishlat(id); $('yorliqlar').append(b); return { id, b, joy: joy_, uzoq, tash }; });
let yaqin = null;
function yorliqlar() {
  if (rejim !== 'yur') return; let eng = .62; const oldin = yaqin; yaqin = null; const old = new THREE.Vector3(-sin(odam.yaw) * cos(odam.pitch), sin(odam.pitch), -cos(odam.yaw) * cos(odam.pitch));
  for (const y of YORLIQ) { const j = y.joy(), d = hypot(j[0] - odam.x, j[2] - odam.z); v3.set(...j); const yon = v3.clone().sub(hoz.p).normalize().dot(old); v3.project(kam); const kor = d < y.uzoq && (y.id !== 'pochta' || uy.pochta.visible) && yon > .25 && v3.z < 1 && (y.tash ? tashda : odam.z <= 3.1); y.b.style.visibility = kor ? 'visible' : 'hidden'; if (!kor) continue; const w = y.b.offsetWidth; y.b.style.transform = `translate(${clamp((v3.x + 1) / 2 * VW - w / 2, 8, VW - w - 8)}px,${clamp((1 - v3.y) / 2 * VH - 44, 66, VH - 130)}px)`; if (d < 2.7 && yon > eng) { eng = yon; yaqin = y; } }
  if (yaqin !== oldin) for (const y of YORLIQ) y.b.classList.toggle('yaqin', y === yaqin);
}
function ishlat(id) { if (id === 'chiroq') { chiroq = 1 - chiroq; chal('kalit'); xabar(chiroq ? 'Chiroq yoniq' : "Chiroq o'chiq"); } else if (id === 'pochta') pochtaOch(); else if (id === 'mushuk') tel.silash(); else if (id === 'uyga') yolga('yur'); else if (id === 'shava') { slot = 'telefon'; yolga('dokon'); } else yolga(id); }

// ================================================================ Ekranlar (monitor, notebook, ikkinchi monitor)
let ekT = 1, nbT = 9;
const nomi = (s) => KAT[s].d[H.buyum[s]].nom;
function ekranlar(dt) {
  ish.yur(dt); ekT += dt; const tez = ish.tez();
  if (ekT >= 1 / tez && rejim !== 'kirish' && !tashda) { ekT = min(ekT % (1 / tez), .02); const x = ek1.x; if (quvvat < .5 || pcOchiq) EK.ochiq(x); else if (yonT > 0) EK.yon(x, 2.7 - yonT, { cpu: nomi('cpu'), gpu: nomi('gpu'), ram: nomi('ram'), ssd: nomi('ssd'), harorat: H.pc.harorat }); else ish.chiz(x, soniya); ek1.t.needsUpdate = true; }
  nbT += dt; if (!tashda && nbT > (ish.I.efir ? .5 : 1.2)) { nbT = 0; nbChiz(); uy.yon.forEach((_, i) => yonChiz([ek2, ek3][i], ish.E[i + 2].ilova)); }
}
function nbChiz() {
  const x = ekN.x, W = 640, Q = 400, efir = ish.I.efir; x.textBaseline = 'middle';
  if (efir) { x.fillStyle = '#12101d'; x.fillRect(0, 0, W, Q); x.fillStyle = '#ff3b4e'; x.fillRect(0, 0, W, 50); yoz(x, `Chat · ${son(efir.odam)} kishi`, 20, 27, 26, '#fff'); ish.chatTar.slice(-8).forEach((c, i) => { yoz(x, c.ism, 20, 82 + i * 41, 22, c.rang); const w = x.measureText(c.ism).width; yoz(x, c.gap, 32 + w, 82 + i * 41, 22, '#e9e4f7', 500, W - 50 - w); }); }
  else { x.fillStyle = '#f3f1ea'; x.fillRect(0, 0, W, Q); x.fillStyle = '#17211a'; x.fillRect(0, 0, W, 62); yoz(x, "Texno do'kon", 22, 33, 30, '#c6ff4a'); yoz(x, `${son(H.pul)} so'm`, W - 22, 33, 24, '#fff', 800, 260, 'right'); [['Videokarta', '#5b3fd0'], ['Mikrofon', '#e2553a'], ['Monitor', '#1f8a6d']].forEach(([n, c], i) => { x.fillStyle = c; x.beginPath(); x.roundRect(22 + i * 202, 84, 192, 200, 16); x.fill(); yoz(x, n, 118 + i * 202, 256, 26, '#fff', 800, 170, 'center'); x.fillStyle = 'rgba(255,255,255,.9)'; if (i === 0) { x.beginPath(); x.roundRect(52, 128, 132, 66, 10); x.fill(); x.fillStyle = c; for (const k of [86, 150]) { x.beginPath(); x.arc(k, 161, 23, 0, 7); x.fill(); } } else if (i === 1) { x.beginPath(); x.roundRect(300, 108, 40, 78, 20); x.fill(); x.fillRect(316, 190, 8, 28); x.fillRect(296, 214, 48, 8); } else { x.beginPath(); x.roundRect(460, 116, 124, 76, 8); x.fill(); x.fillRect(516, 192, 12, 22); x.fillRect(496, 212, 52, 8); } }); yoz(x, 'Ochish uchun bosing', W / 2, 340, 30, '#17211a', 800, 500, 'center'); }
  ekN.t.needsUpdate = true;
}
const yoz = (x, s, a, b, k, c, q = 800, eng = 600, t = 'left') => { x.font = `${q} ${k}px "Plus Jakarta Sans","Segoe UI",Arial`; x.textAlign = t; x.fillStyle = c; x.fillText(s, a, b, eng); };
// Yon monitorlar xonadan qaraganda: OBS — efir tasviri va grafik, YouTube — chat yoki kanal, Steam — o'yinlar
function yonChiz(k, ilova) {
  const x = k.x, e = ish.I.efir, l = ish.odamlar; x.textBaseline = 'middle'; const g = x.createLinearGradient(0, 0, 640, 360); g.addColorStop(0, '#1d1038'); g.addColorStop(1, '#0b0914'); x.fillStyle = g; x.fillRect(0, 0, 640, 360); if (pcOchiq || quvvat < .5) { x.fillStyle = '#020203'; x.fillRect(0, 0, 640, 360); k.t.needsUpdate = true; return; }
  if (ilova === 'obs') { x.drawImage(ek1.c, 20, 20, 384, 216); yoz(x, e ? 'JONLI' : 'OBS', 424, 44, 30, e ? '#ff5a6b' : '#fff'); yoz(x, son(e ? e.odam : H.obuna), 424, 100, 48, '#fff', 800, 200); yoz(x, e ? 'tomoshabin' : 'obunachi', 424, 140, 22, '#a9a3bd', 700); if (e) yoz(x, `${son(e.som)} so'm`, 424, 200, 30, '#ffce4a', 800, 200); const m = max(10, ...l), n = max(2, l.length); x.beginPath(); l.forEach((v, i) => x.lineTo(20 + i / (n - 1) * 600, 344 - v / m * 90)); x.strokeStyle = '#c4a8ff'; x.lineWidth = 5; x.stroke(); }
  else if (ilova === 'youtube') { x.fillStyle = e ? '#ff3b4e' : '#fff'; x.fillRect(0, 0, 640, 46); yoz(x, e ? `Chat · ${son(e.odam)} kishi` : 'YouTube', 20, 25, 26, e ? '#fff' : '#17131f'); if (e) ish.chatTar.slice(-7).forEach((c, i) => { yoz(x, c.ism, 20, 78 + i * 41, 23, c.rang); const w = x.measureText(c.ism).width; yoz(x, c.gap, 32 + w, 78 + i * 41, 23, '#e9e4f7', 500, 590 - w); }); else { yoz(x, H.nom, 320, 160, 56, '#fff', 800, 580, 'center'); yoz(x, `${son(H.obuna)} obunachi`, 320, 230, 32, '#c4a8ff', 700, 580, 'center'); } }
  else if (ilova === 'studio') { yoz(x, 'Studio', 24, 40, 36, '#c4a8ff'); yoz(x, H.nom, 24, 120, 50, '#fff', 800, 590); yoz(x, e ? (ish.I.mehmon ? `Mehmon: ${ish.I.mehmon.nom}` : 'Jonli efir') : `${H.strim} ta strim`, 24, 178, 28, e ? '#ff5a6b' : '#a9a3bd', 700, 590); const n = H.yutuq?.kubok || 0; yoz(x, n ? `${n} ta kubok` : 'Kibersport sahnasi kutyapti', 24, 250, 30, '#ffce4a', 800, 590); (e?.homiylar || []).slice(0, 2).forEach((h, i) => homiyChiz(x, h, 24 + i * 290, 290, 46)); }
  else { yoz(x, 'Steam', 24, 34, 32, '#7fd0ff'); Object.keys(H.kutub.disk).slice(0, 6).forEach((o, i) => { x.drawImage(surat(o), 24 + i % 3 * 204, 70 + floor(i / 3) * 140, 184, 104); }); }
  k.t.needsUpdate = true;
}

// ================================================================ Yuqori hisob
let korPul = H.pul, korOb = H.obuna;
function hisobYur(dt) { const y = (a, b) => abs(b - a) < 1 ? b : a + (b - a) * min(1, dt * 6); const p = y(korPul, H.pul), o = y(korOb, H.obuna); if (p !== korPul || !$('pul').dataset.b) { korPul = p; $('pul').textContent = son(p); $('pul').dataset.b = 1; } if (o !== korOb || !$('obuna').dataset.b) { korOb = o; $('obuna').textContent = son(o); $('obuna').dataset.b = 1; } }
function holatQoy(h) { H = { ...H, ...h }; const n = Object.keys(H.ombor).length; $('omborSoni').hidden = !n; $('omborSoni').textContent = n; const q = kutilgan(); const sv = uy.sovrin(H.yutuq); if (uy.knopka(H.knopka) || sv || uy.pochta.visible !== q) { uy.pochta.visible = q; soya(); } }
const kutilgan = () => D.plaket.filter((p) => H.obuna >= p).length > H.knopka;
const zarb = () => { const h = $('pul').parentElement; h.classList.remove('zarb'); void h.offsetWidth; h.classList.add('zarb'); };

// ================================================================ Strim yakuni
const fpsRang = (f) => f >= 55 ? 'fps2' : f >= 30 ? 'fps1' : 'fps0';
function yakun(r, kocha) {
  const b = $('yakun'), dl = el('dl'); for (const [k, v] of [["Eng ko'p tomoshabin", son(r.eng)], ['Yangi obunachi', '+' + son(r.obuna)], ['Donatlar', r.donat + ' ta'], ['Efir vaqti', (r.sek > 59 ? `${floor(r.sek / 60)} daqiqa ` : '') + `${r.sek % 60} soniya`]]) dl.append(el('dt', '', k), el('dd', '', v)); const t = el('div', 'son tushum', '0'), q = el('div', 'qator'), tug_ = (m, s, f) => { const c = el('button', 'tug' + s, m); c.type = 'button'; c.onclick = f; return c; };
  q.append(tug_("Do'konga o'tish", ' tug--asosiy', () => { if (kocha) slot = 'telefon'; yolga('dokon'); }), kocha ? tug_("Ko'chada qolish", '', () => yolga('yur')) : tug_('Kompyuterga', '', () => yolga('otir'))); if (r.video) q.append(tug_("Yozuvini ko'rish", '', async () => { await yolga('otir'); ish.och('youtube', { video: r.video }); }));
  const xl = r.xulosa?.length ? [el('ul', 'xulosa')] : []; for (const m of r.xulosa || []) xl[0].append(el('li', '', m)); b.replaceChildren(...(r.rekord && H.strim > 1 ? [el('span', 'rek', 'Yangi rekord!')] : []), el('h2', '', kocha ? "Ko'cha efiri tugadi" : 'Strim tugadi'), t, dl, ...xl, q); b.hidden = false; rejimQoy('yakun', 1.5); chal(r.rekord ? 'rekord' : 'tugadi'); if (r.som && !kocha) tangaSoch(40); anim(1.4, (k) => { t.replaceChildren(son(r.som * k), el('small', '', "so'm donat")); }, chiqish);
}

// YouTube qutisi: qopqog'i ochiladi, knopka ko'tariladi va devorga osiladi
async function pochtaOch() {
  if (band || !kutilgan()) return; if (ish.bandmi()) return xabar(ish.I.efir ? 'Avval efirni tugating' : "Avval yozuvni to'xtating", 'xato'); band = true; let r; try { r = await api('/yt/knopka', {}); } catch (x) { band = false; return xabar(x.message, 'xato'); }
  const qayt = tiniq(rejim), Q = uy.pochta.userData.qop, i = r.qaysi; if (rejim === 'yur' && odam.z > 3) await ichkariga(); await rejimQoy('pochta', 1.3); chal('chiq'); await anim(.7, (k) => { Q[0].rotation.x = -2.35 * k; Q[1].rotation.x = 2.35 * k; }); soya();
  const g = plaket(i); g.position.set(POCHTA.x, .16, POCHTA.z); uy.uy.add(g); chal('rekord'); oltin = 1.4; $('sovrin').replaceChildren(el('h2', '', `${D.knopka[i]} knopka`), el('p', '', `${son(D.plaket[i])} obunachi uchun YouTube'dan`)); $('sovrin').hidden = false;
  await anim(1.5, (k) => { g.position.y = .16 + k * .94; g.rotation.y = POCHTA.ry + .25 + (1 - k) * PI * 4; g.scale.setScalar(.55 + k * .75); }, chiqish); uchqun(g); await kut(1.9); $('sovrin').hidden = true;
  rejim = 'devor'; kochir(JOYLAR.devor, 1.3); const a = g.position.clone(), z = uy.plaketlar.position, b = new THREE.Vector3(z.x - .21 + i % 2 * .42, z.y + (i < 2 ? .02 : -.5), z.z + .1); const y0 = g.rotation.y; await anim(1.35, (k) => { g.position.lerpVectors(a, b, k); g.position.y += sin(k * PI) * .3; g.rotation.y = y0 * (1 - k); g.scale.setScalar(1.3 - .3 * k); }); chal('tiq'); tozala(g); for (const q of Q) q.rotation.x = 0; holatQoy(r.holat); soya(); await kut(1.1); band = false; rejim = 'pochta';
  await rejimQoy(qayt ? 'otir' : 'yur', 1.2); if (qayt) ish.och('youtube', { studiya: 1 });
}

// ================================================================ Do'kon
let slot = 'gpu', oxirgiRaf = '';
const olsaBoladi = (s) => { const k = keyingi(s); return k && !(s in H.ombor) && KAT[s].d[k].narx <= H.pul && !H.tosiq[s]?.[k]; }, keyingi = (s) => { const d = max(H.buyum[s], H.ombor[s] ?? 0) + 1; return d < KAT[s].d.length ? d : 0; };
function dokonOch(s) { if (s) slot = s; $('raf').scrollTop = 0; rafChiz(); vitrinaChiz(); requestAnimationFrame(() => $('raf').querySelector('.shu')?.scrollIntoView({ block: 'nearest', inline: 'center' })); }
function rafChiz() {
  const qat = (s) => { const b = el('button', s === slot ? 'shu' : ''), n = el('span', 'nuq'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', s === slot); KAT[s].d.slice(1).forEach((_, i) => n.append(el('i', i + 1 <= H.buyum[s] ? 'b' : (i + 1 === keyingi(s) && olsaBoladi(s)) || i + 1 <= (H.ombor[s] ?? 0) ? 'k' : ''))); b.append(KAT[s].nom, n); b.onclick = () => { slot = s; chal('tugma'); rafChiz(); vitrinaChiz(); $('raf').querySelector('.shu')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }; return b; };
  const y = $('raf').scrollTop, x = $('raf').scrollLeft; $('raf').replaceChildren(el('h3', '', 'PC ichi'), ...PCSLOT.map(qat), el('h3', '', 'Strim uchun'), ...STOLSLOT.map(qat), el('h3', '', "Telefon va ko'cha"), ...TELSLOT.map(qat)); $('raf').scrollTop = y; $('raf').scrollLeft = x;
}
const foiz = (k) => `${round(k * 100)}%`;
function foyda(s, d) {
  const b = KAT[s].d[d], e = KAT[s].d[H.buyum[s]]; if (KAT[s].tur === 'pc') { const f = H.keyin[s]?.[d]; if (f) { const o = OY.reduce((a, k) => f[k] - H.hozir[k] > f[a] - H.hozir[a] ? k : a), q = f[o] - H.hozir[o]; if (q > 0) return `${D.oyinlar[o].nom}: ${H.hozir[o]} → ${f[o]} FPS${f.tor ? `. ${s === 'gpu' ? 'Protsessor' : 'Videokarta'} orqada qoladi` : ''}`; if (f.tor) return `${s === 'gpu' ? 'Protsessor' : 'Videokarta'} kuchsiz, FPS hozircha oshmaydi`; } return s === 'quvvat' ? `${b.k} W quvvat` : s === 'sovutgich' || s === 'korpus' ? 'PC salqinroq ishlaydi' : 'Kuchliroq qismlarga yo\'l ochadi'; }
  if (s === 'telefon') return `${son(b.net)} tomoshabingacha, zum ${b.zum}×, ${b.sek / 60} daqiqa`; if (s === 'powerbank') return `Efir ${b.sek / 60} daqiqa uzunroq`; if (KAT[s].tur === 'tel') return `Ko'cha efiri sifati +${foiz((b.k || 0) - (e.k || 0))}`;
  if (s === 'internet') return `${son(b.k)} tomoshabingacha`; if (s === 'kreslo') return `Efir +${d - H.buyum[s]} daqiqa uzunroq`; if (s === 'quloqchin') return `Qiziqish ${foiz(b.k)} sekin tushadi`; if (s === 'klaviatura' || s === 'sichqoncha') return `Qiziqish +${foiz(b.k)} tez o'sadi`; return `Strim sifati +${foiz((b.k || 0) - (e.k || 0))}`;
}
function vitrinaChiz() {
  const k = KAT[slot], b = el('div', 'vitrina__bosh'), g = el('div', 'kartalar'), bor = H.buyum[slot], om = H.ombor[slot]; b.append(el('h3', '', k.nom), el('p', '', `Hozir: ${k.d[bor].nom}`)); $('vitrina').replaceChildren(b, g); $('vitrina').scrollTop = 0; const rasmlar = [];
  k.d.forEach((q, d) => {
    if (d < bor && d !== 0 || d === 0 && bor > 0) return; const c = el('article', 'karta' + (d === bor ? ' karta--bor' : '')), cv = el('canvas'); cv.width = 440; cv.height = 319; rasmlar.push([d, cv]); c.append(cv, el('h4', '', q.nom), el('p', '', q.izoh));
    if (d === bor) c.append(el('span', 'holat', slot === 'operator' ? d ? 'Yollangan' : 'Hozircha yolg\'iz' : k.tur === 'tel' ? 'Sizda bor' : "O'rnatilgan")); else if (d === om) { const t = el('button', 'tug tug--asosiy', "PC'ga qo'yish"); t.type = 'button'; t.onclick = () => yolga('pc'); c.append(el('span', 'holat', 'Omborda'), t); } else { c.append(el('span', 'foyda', foyda(slot, d)), el('span', 'narx', `${son(q.narx)} so'm`)); const x = H.tosiq[slot]?.[d], t = el('button', 'tug' + (!x && om === undefined && H.pul >= q.narx ? ' tug--asosiy' : ''), slot === 'operator' ? 'Yollash' : 'Olish'); t.type = 'button'; t.dataset.ol = d; if (x) { t.disabled = true; c.append(el('span', 'kerak', x)); } else if (om !== undefined) { t.disabled = true; c.append(el('span', 'kerak', "Avval omborda turganini PC'ga qo'ying")); } else if (H.pul < q.narx) { t.disabled = true; c.append(el('span', 'kerak', `Yana ${son(q.narx - H.pul)} so'm kerak`)); } t.onclick = () => sotibOl(slot, d, t); c.append(t); } g.append(c);
  }); const s0 = slot; requestAnimationFrame(() => { if (slot === s0) namunalar(slot, rasmlar); });
}
async function sotibOl(s, d, t) {
  if (band) return; band = true; t.disabled = true; let r; try { r = await api('/ol', { buyum: s, daraja: d }); } catch (e) { band = false; t.disabled = false; return xabar(e.message, 'xato'); }
  chal('oldi'); zarb(); holatQoy(r.holat); if (KAT[s].tur === 'pc') { xabar(`${KAT[s].d[d].nom} omborda. Endi PC'ga qo'ying`); band = false; rafChiz(); vitrinaChiz(); return; }
  if (KAT[s].tur === 'tel' || tashda) { if (KAT[s].tur !== 'tel') { uy.hammasi(H.buyum); soya(); } const n = KAT[s].d[d].nom; xabar(s === 'operator' ? `${n} yollandi. Ko'chada telefonni ushlab, yoningizda yuradi` : `${n} endi sizniki${r.eski ? `. Eskisi ${son(r.eski)} so'mga sotildi` : ''}`, 'zor'); band = false; rafChiz(); vitrinaChiz(); return; }
  // Xonaga qo'yiladi: do'kon chetga chiqadi, yangi jihoz ustidan tushadi
  $('dokon').classList.add('chetda'); await kochir(() => korJoy(s), .8); uy.kreslo.visible = s === 'kreslo'; const eskiG = uy.bor[s]; if (eskiG) { chal('uchdi'); await anim(.35, (k) => eskiG.scale.setScalar(max(.001, 1 - k))); } uy.hammasi(H.buyum); const g = uy.bor[s]; if (s === 'kreslo') g.visible = true; else uy.kreslo.visible = false; const y0 = g.position.y; const yumaloq = s === 'bezak' || s === 'chiroq' || s === 'studiya';
  chal(yumaloq ? 'yondi' : 'chiq'); await anim(yumaloq ? .7 : .55, (k) => { g.position.y = y0 + (yumaloq ? 0 : (1 - k) * .35); if (yumaloq) oltin = (1 - k) * .6; }, yumaloq ? yumshoq : sakrab); g.position.y = y0; soya(); chal('tiq'); xabar(`${KAT[s].d[d].nom} qo'yildi${r.eski ? `. Eskisi ${son(r.eski)} so'mga sotildi` : ''}`, 'zor'); await kut(1.3); band = false; if (rejim !== 'dokon') return; uy.kreslo.visible = false; rafChiz(); vitrinaChiz(); $('dokon').classList.remove('chetda'); kochir(JOYLAR.dokon, .7);
}
// Buyum rasmi: shu sahnaning o'zida, chetda chiziladi (yorug'lik soni bir xil — qayta yig'ilmaydi)
const rasmKesh = {}, namKam = new THREE.PerspectiveCamera(30, 440 / 319, .02, 60), NUR = Object.values(uy.nur), QARA = { gpu: [.35, .45, 1], ssd: [.4, .5, 1], ram: [.6, .35, 1], plata: [.35, .2, 1], cpu: [.35, .3, 1], quvvat: [.7, .5, 1], korpus: [.55, .22, 1], monitor: [.3, .18, 1], bezak: [.25, .16, 1], studiya: [.5, .3, 1], chiroq: [.2, .1, 1], ekran: [.3, .16, 1], klaviatura: [.25, 1.1, 1], sichqoncha: [.35, 1.1, 1], kreslo: [.7, .4, 1], internet: [.5, .7, 1], telefon: [.1, .12, 1], stabil: [.3, .15, 1], petlichka: [.25, .35, 1], powerbank: [.45, .3, 1], operator: [.35, .1, 1] };
function namunalar(s, l) {
  const chizil = l.filter(([d, c]) => { const k = rasmKesh[s + d]; if (k) c.getContext('2d').drawImage(k, 0, 0, c.width, c.height); return !k; }); if (!chizil.length) return;
  const bekit = sahna.children.filter((o) => !NUR.includes(o) && !o.isLight && o.visible); bekit.forEach((o) => { o.visible = false; }); const nurlar = NUR.map((n) => [n, n.intensity, n.position.clone(), n.isSpotLight ? n.target.position.clone() : null]), aniqE = [sahna.environmentIntensity, sahna.fog, sahna.background, RGB.quvvat.value, RGB.oltin.value, ch.yakun.ekv.value];
  sahna.environmentIntensity = 2; sahna.fog = null; sahna.background = new THREE.Color('#0a0812'); RGB.quvvat.value = 1; RGB.oltin.value = 0; const Y = -40; uy.nur.osmon.intensity = 1.1; uy.nur.oy.intensity = 0; uy.nur.eshik.intensity = 0; uy.nur.ekran.intensity = 0; ch.olcham(440, 319, 1);
  for (const [d, c] of chizil) {
    const g = KAT[s].tur === 'pc' ? qismNamuna(s, d) : KAT[s].tur === 'tel' ? tel.namuna(s, d) : jihozNamuna(s, d, { ...matlar, monitor: s === 'kamera' ? 0 : H.buyum.monitor }), o = new THREE.Group(); o.add(g); sahna.add(o); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) { sahna.remove(o); const x = c.getContext('2d'); x.fillStyle = '#14111f'; x.fillRect(0, 0, 440, 319); yoz(x, "Hali yo'q", 220, 160, 26, '#a9a3bd', 700, 300, 'center'); rasmKesh[s + d] = c; continue; }
    if (s === 'operator') b.min.y = .92; const m = b.getCenter(new THREE.Vector3()), e = b.getSize(new THREE.Vector3()); o.position.set(-m.x, Y - m.y, -m.z); const q = new THREE.Vector3(...(QARA[s] || [.5, .5, 1])).normalize(), r = max(e.length() / 2 * (s === 'stabil' ? 1.04 : .92), .02), u = r / sin(15 * PI / 180); namKam.near = u * .05; namKam.far = u * 4; namKam.updateProjectionMatrix(); namKam.position.set(q.x * u, Y + q.y * u, q.z * u); namKam.lookAt(0, Y, 0); namKam.updateMatrixWorld();
    const kuch = r * r * (s === 'operator' ? .6 : 1); uy.nur.shift.position.set(r * 1.6, Y + r * 3.2, r * 3); uy.nur.shift.target.position.set(0, Y, 0); uy.nur.shift.intensity = 46 * kuch; uy.nur.led1.position.set(-r * 2.4, Y + r * .6, r * .6); uy.nur.led1.intensity = 16 * kuch; uy.nur.led2.position.set(r * 2.4, Y - r * .4, -r * .4); uy.nur.led2.intensity = 14 * kuch; uy.nur.pc.position.set(0, Y + r, r * 2); uy.nur.pc.intensity = 2 * kuch; ch.chiz(sahna, namKam, 1); ch.chiz(sahna, namKam, 1); const k = rasmKesh[s + d] = kanvas(440, 319); k.getContext('2d').drawImage(kanva, 0, 0); c.getContext('2d').drawImage(k, 0, 0); tozala(g); sahna.remove(o);
  }
  bekit.forEach((o) => { o.visible = true; }); nurlar.forEach(([n, i, p, t]) => { n.intensity = i; n.position.copy(p); if (t) n.target.position.copy(t); }); [sahna.environmentIntensity, sahna.fog, sahna.background, RGB.quvvat.value, RGB.oltin.value, ch.yakun.ekv.value] = aniqE; olcham(); kamera(0); ch.chiz(sahna, kam, soniya);
}

// ================================================================ PC ichi
let pcOchiq = false, sudra = null; const TARTIB = ['korpus', 'quvvat', 'plata', 'cpu', 'sovutgich', 'ram', 'ssd', 'gpu'];
const quti3 = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: new THREE.Color('#c6ff4a').multiplyScalar(2.4), transparent: true, toneMapped: false, depthTest: false })); quti3.visible = false; quti3.renderOrder = 20; pc.g.add(quti3);
// Qism turgan (yoki turadigan) joyni yonib turgan quti bilan ko'rsatish
function nurQuti(s, g, d) {
  quti3.visible = !!s; if (!s) return; if (s === 'korpus') { quti3.scale.set(.48, .49, .24); quti3.position.set(0, .24, 0); return; } g ||= pc.bor[s]; const b = new THREE.Box3(), c = new THREE.Box3(), ters = pc.g.matrixWorld.clone().invert(), j = joyi(s, d ?? H.buyum[s]); g.updateWorldMatrix(true, true);
  g.traverse((o) => { if (!o.isMesh) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(c.copy(o.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(ters, o.matrixWorld))); }); b.getSize(quti3.scale).addScalar(.012); b.getCenter(quti3.position); quti3.position.x += j[0] - g.position.x; quti3.position.y += j[1] - g.position.y; quti3.position.z += j[2] - g.position.z;
}
function pcOch() { pc.eshikM = Object.keys(H.ombor).length ? 1 : 0; pcPanel(); }
const olchov = (nom, qiymat, ulush, rang, kam_) => { const d = el('div', 'olch ' + rang + (kam_ ? ' kam' : '')), s = el('span'), i = el('i'), a = el('div', '', nom); a.style.color = 'var(--matn)'; i.style.width = clamp(ulush * 100, 3, 100) + '%'; s.append(i); d.append(a, el('b', '', qiymat), s); return d; };
function pcPanel() {
  const p = H.pc, t = el('button', 'tug', pc.eshikM ? 'Qopqoqni yopish' : 'Qopqoqni ochish'); t.type = 'button'; t.onclick = () => { if (band) return; pc.eshikM = 1 - pc.eshikM; chal('eshik'); pcPanel(); };
  $('ichiHolat').replaceChildren(el('h2', '', 'PC kuchi'), ...OY.map((o) => olchov(D.oyinlar[o].nom, `${p.fps[o]} FPS`, p.fps[o] / 144, fpsRang(p.fps[o]))), olchov('Harorat', `${p.harorat}°${p.sekin < 1 ? ', qizib sekinlashyapti' : ''}`, p.harorat / 100, p.harorat > 88 ? 'fps0' : p.harorat > 74 ? 'fps1' : 'fps2', 1), olchov('Quvvat', `${p.vatt} / ${p.blok} W`, p.vatt / p.blok, p.vatt > p.blok ? 'fps0' : 'fps2', 1), t);
  $('ichiQism').replaceChildren(...TARTIB.map((s) => { const b = el('button'), k = keyingi(s); b.type = 'button'; b.append(el('small', '', KAT[s].nom), el('b', '', nomi(s)), el('em', '', s in H.ombor ? 'omborda' : k ? 'Yaxshilash' : 'eng zo\'ri')); b.onpointerenter = () => { if (!band && !sudra) nurQuti(s); }; b.onpointerleave = () => { if (!sudra && !band) nurQuti(null); }; b.onclick = () => { if (band) return; if (s in H.ombor) return ornat(s); slot = s; yolga('dokon'); }; return b; }));
  const l = []; $('ichiOmbor').replaceChildren(...TARTIB.filter((s) => s in H.ombor).map((s) => { const d = H.ombor[s], x = H.qoyish[s], b = el('button'), c = el('canvas'), m = el('div'); b.type = 'button'; c.width = 440; c.height = 319; l.push([s, d, c]); if (x) b.setAttribute('aria-disabled', 'true'); m.append(KAT[s].d[d].nom, el('small', '', x || 'Bosing yoki suring')); b.append(c, m); b.onpointerdown = (e) => suraBoshla(e, s, b); b.onclick = (e) => { if (e.detail === 0) ornat(s); }; return b; })); for (const [s, d, c] of l) namunalar(s, [[d, c]]);
}
// Ombordagi qismni barmoq/sichqoncha bilan olib borish: qisqa bosilsa o'zi borib o'rnashadi
function suraBoshla(e, s, b) { if (band || e.button > 0) return; const d = H.ombor[s]; sudra = { s, d, b, x0: e.clientX, y0: e.clientY, id: e.pointerId, g: null, uzoq: 0 }; b.setPointerCapture(e.pointerId); b.onpointermove = suraYur; b.onpointerup = b.onpointercancel = suraTugat; }
const nur3 = new THREE.Raycaster(), tek = new THREE.Plane(), v2 = new THREE.Vector2(); const nurga = (x, y) => { nur3.setFromCamera(v2.set(x / VW * 2 - 1, 1 - y / VH * 2), kam); return nur3; };
function suraYur(e) {
  const s = sudra; if (!s || e.pointerId !== s.id) return; s.uzoq = max(s.uzoq, hypot(e.clientX - s.x0, e.clientY - s.y0)); if (s.uzoq < 9) return; if (!s.g) { if (H.qoyish[s.s]) { sudra = null; return xabar(H.qoyish[s.s], 'xato'); } pc.eshikM = 1; s.g = pc.yasa(s.s, s.d); pc.g.add(s.g); s.b.style.opacity = '.35'; nurQuti(s.s, s.g, s.d); chal('chiq'); }
  const n = v3.set(0, 0, 1).applyQuaternion(pc.g.quaternion).clone(), o = pc.g.localToWorld(new THREE.Vector3(0, .24, .22)); tek.setFromNormalAndCoplanarPoint(n, o); const p = nurga(e.clientX, e.clientY).ray.intersectPlane(tek, new THREE.Vector3()); if (!p) return; pc.g.worldToLocal(p); const m = s.s === 'gpu' ? .1 : 0; s.g.position.set(p.x - m, p.y - (s.s === 'korpus' ? .24 : 0), p.z); const j = s.s === 'korpus' ? [0, 0] : joyi(s.s, s.d); s.yaqin = hypot(s.g.position.x - j[0], s.g.position.y - j[1]) < .13; quti3.material.color.set(s.yaqin ? '#c6ff4a' : '#ffffff').multiplyScalar(s.yaqin ? 3 : 1.4);
}
function suraTugat(e) { const s = sudra; if (!s || e.pointerId !== s.id) return; sudra = null; s.b.onpointermove = s.b.onpointerup = s.b.onpointercancel = null; s.b.style.opacity = ''; quti3.material.color.set('#c6ff4a').multiplyScalar(2.4); if (s.uzoq < 9 && e.type === 'pointerup') return ornat(s.s); if (!s.g) return; if (s.yaqin) return ornat(s.s, s.g); nurQuti(null); const p0 = s.g.position.clone(); anim(.3, (k) => { s.g.position.set(p0.x, p0.y - k * .5, p0.z + k * .3); }).then(() => tozala(s.g)); xabar('Yonib turgan joyga olib boring'); }

const sil = (g, dan, ga, sek, egri) => anim(sek, (k) => { g.position.set(aralash(dan[0], ga[0], k), aralash(dan[1], ga[1], k), aralash(dan[2], ga[2], k)); }, egri);
async function ornat(s, qol) {
  if (band) return; if (H.qoyish[s]) { if (qol) tozala(qol); return xabar(H.qoyish[s], 'xato'); } band = true; const d = H.ombor[s]; let r; try { r = await api('/qoy', { buyum: s }); } catch (e) { band = false; if (qol) tozala(qol); nurQuti(null); return xabar(e.message, 'xato'); }
  $('ichiOmbor').replaceChildren(); $('farq').hidden = true; pcOchiq = true; quvvat = 0; chal('uchdi'); muhit(.2, .01); pc.eshikM = s === 'korpus' ? pc.eshikM : 1; await kut(pc.eshik < .8 && s !== 'korpus' ? .75 : .25); const P = (g) => g.position.toArray();
  // Avval xalaqit beradigan qismlar chiqadi, keyin eskisi, keyin yangisi joyiga tushadi
  const chet = { cpu: ['sovutgich'], plata: ['gpu'] }[s] || [], joylar = new Map(); for (const c of chet) { const g = pc.bor[c]; joylar.set(c, P(g)); const p = P(g); chal('chiq'); await sil(g, p, [p[0] + (c === 'gpu' ? .02 : -.02), p[1] + (c === 'gpu' ? -.03 : .03), p[2] + .3], .4); await sil(g, P(g), [p[0] - .42, p[1] + .1, p[2] + .28], .35); }
  const eski = pc.bor[s], pe = P(eski); if (s === 'korpus') { chal('chiq'); eski.traverse((o) => { o.castShadow = false; }); await sil(eski, pe, [0, .95, 0], .7); eski.visible = false; } else { chal('chiq'); const taxta0 = s === 'plata' ? pc.taxta : null; if (taxta0) { await sil(taxta0, [0, 0, 0], [0, 0, .3], .45); } else { await sil(eski, pe, [pe[0], pe[1], pe[2] + .26], .35); const p1 = P(eski); await anim(.35, (k) => { eski.position.set(p1[0] + k * .1, p1[1] - k * .55, p1[2] + k * .12); eski.scale.setScalar(1 - k * .5); }); eski.visible = false; } }
  if (s === 'plata') { for (const c of ['cpu', 'sovutgich', 'ram', 'ssd']) if (pc.bor[c]) pc.bor[c].visible = false; pc.taxta.position.set(0, 0, 0); eski.visible = false; }
  const j = s === 'korpus' ? [0, 0, 0] : joyi(s, d), g = qol || pc.yasa(s, d); if (!qol) { pc.g.add(g); if (s === 'korpus') g.position.set(0, 1.05, 0); else g.position.set(j[0] + .05, j[1] - .5, j[2] + .5); } nurQuti(s, g, d); const old = s === 'korpus' ? [0, 1.05, 0] : [j[0], j[1], j[2] + .17];
  if (s !== 'korpus') await sil(g, P(g), old, qol ? .15 : .55, chiqish); await kut(.08); await sil(g, P(g), j, s === 'korpus' ? .65 : .28, (k) => k * k); chal('tiq'); if (s !== 'korpus') uchqun(g); pc.qoy(s, d, g); if (s === 'sovutgich') pc.qoy('korpus', H.buyum.korpus); nurQuti(null);
  if (s === 'plata') { for (const c of ['cpu', 'ram', 'ssd', 'sovutgich']) { const q = pc.bor[c], p = joyi(c, H.buyum[c]); q.visible = true; await sil(q, [p[0], p[1], p[2] + .2], p, .18, (k) => k * k); chal('tiq'); } } for (const c of [...chet].reverse()) { const q = pc.bor[c], p = joylar.get(c); await sil(q, P(q), [p[0], p[1], p[2] + .2], .32); await sil(q, P(q), p, .22, (k) => k * k); chal('tiq'); }
  holatQoy(r.holat); soya(); await kut(.25); pc.eshikM = Object.keys(H.ombor).length ? 1 : 0; if (!pc.eshikM) chal('eshik'); await kut(.35); pcOchiq = false; quvvat = 1; yonT = 2.7; chal('yondi'); muhit(.3, .11);
  const b = $('farq'); b.replaceChildren(el('h3', '', `${KAT[s].d[d].nom} ishlayapti`), ...OY.map((o) => [D.oyinlar[o].nom, `${r.oldin.fps[o]} FPS`, `${H.pc.fps[o]} FPS`, r.oldin.fps[o] !== H.pc.fps[o]]).concat([['Harorat', `${r.oldin.harorat}°`, `${H.pc.harorat}°`, r.oldin.harorat !== H.pc.harorat], ['Quvvat bloki', `${r.oldin.blok} W`, `${H.pc.blok} W`, r.oldin.blok !== H.pc.blok]]).filter((q) => q[3]).map(([n, x, y]) => { const p = el('p'), v = el('b', '', y); p.append(el('span', '', n), v); v.before(el('span', '', `${x} →`)); return p; })); if (r.eski) b.append(el('p', '', `Eskisi ${son(r.eski)} so'mga sotildi`)); b.hidden = false; clearTimeout(b._t); b._t = setTimeout(() => { b.hidden = true; }, 5200); pcPanel(); band = false;
}
// O'rnashganda chiqadigan uchqun
const uchq = new THREE.InstancedMesh(new THREE.BoxGeometry(.003, .003, .003), nurli('uchqun', '#c6ff4a', 5), 26), uq = []; uchq.count = 0; uchq.frustumCulled = false; sahna.add(uchq);
function uchqun(g) { const p = g.getWorldPosition(new THREE.Vector3()); for (let i = 0; i < 26; i++) { const a = random() * 7, v = .25 + random() * .5; uq.push({ x: p.x, y: p.y, z: p.z + .04, vx: cos(a) * v, vy: sin(a) * v, vz: .2 + random() * .4, t: 0 }); } }
function uchqunYur(dt) { if (!uq.length && !uchq.count) return; let n = 0; for (let i = uq.length - 1; i >= 0; i--) { const p = uq[i]; p.t += dt; if (p.t > .55) { uq.splice(i, 1); continue; } p.vy -= 1.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = 1 - p.t / .55; m4.compose(v3.set(p.x, p.y, p.z), q4.identity(), new THREE.Vector3(k, k, k)); uchq.setMatrixAt(n++, m4); } uchq.count = n; uchq.instanceMatrix.needsUpdate = true; }

// ================================================================ Oyna: kanal, top
const oyna = $('oyna'); const oynaOch = (...e) => { $('oynaIchi').replaceChildren(...e); if (!oyna.open) oyna.showModal(); };
function kanalOyna() {
  if (ish.I.efir) return; const f = el('form'), i = el('input'), b = el('button', 'tug tug--asosiy', 'Saqlash'); i.value = H.nom; i.maxLength = 18; i.setAttribute('aria-label', 'Kanal nomi'); f.append(i, b); f.onsubmit = async (e) => { e.preventDefault(); try { const r = await api('/kanal', { nom: i.value }); holatQoy({ nom: r.nom }); neon.userData.yoz(r.nom); xabar('Kanal nomi saqlandi', 'zor'); } catch (x) { xabar(x.message, 'xato'); } };
  const l = [el('h2', '', 'Kanalim'), f, el('h3', '', 'Hisob'), el('p', '', `${son(H.obuna)} obunachi, ${H.strim} ta strim, eng ko'pi ${son(H.rekord)} tomoshabin. Jami donat: ${son(H.jami)} so'm.`)];
  if (D.owner) { const o = el('button', 'tug', "+1 000 000 so'm"); o.type = 'button'; o.style.marginTop = '8px'; o.onclick = async () => { try { holatQoy((await api('/owner', { ol: 1 })).holat); chal('oldi'); zarb(); kanalOyna(); if (rejim === 'dokon') { rafChiz(); vitrinaChiz(); } } catch (x) { xabar(x.message, 'xato'); } }; l.push(el('h3', '', 'Owner'), el('p', '', "Hamma narsani sinab ko'rish uchun. Buni faqat siz ko'rasiz."), o); } else { const g = el('form'), n = el('input'), t = el('button', 'tug', "O'tkazish"); n.type = 'number'; n.inputMode = 'numeric'; n.min = 100; n.step = 100; n.placeholder = "Necha so'm"; n.setAttribute('aria-label', "Necha so'm"); g.append(n, t); g.onsubmit = async (e) => { e.preventDefault(); try { const r = await api('/otkaz', { som: round(+n.value) }); holatQoy(r.holat); xabar(`Mahallaga ${son(r.som)} so'm o'tdi`, 'zor'); chal('oldi'); kanalOyna(); } catch (x) { xabar(x.message, 'xato'); } }; l.push(el('h3', '', "Mahallaga pul o'tkazish"), el('p', '', `Donat pulingizni Mahalladagi hisobga o'tkazasiz. Kuniga ${son(D.otkazKun)} so'mgacha, bugun ${son(max(0, D.otkazKun - H.otkazdi))} qoldi.`), g); g.style.marginTop = '10px'; } oynaOch(...l);
}
async function topOyna() { const u = el('ol', 'top'), yl = el('button', 'tug', 'Yil strimeri'); yl.type = 'button'; yl.onclick = async () => { oyna.close(); if (rejim === 'kirish') await kir(1); else await yolga('otir'); ish.och('studio', 'yil'); }; oynaOch(el('h2', '', 'Top strimerlar'), u, yl); try { const r = await api('/top'); if (!r.top.length) return u.append(el('p', '', "Hali hech kim strim qilmagan. Birinchi bo'ling!")); r.top.forEach((q, i) => { const li = el('li', q.men ? 'men' : ''), d = el('div'); d.append(el('b', '', q.nom), el('small', '', `${q.kim}, eng ko'pi ${son(q.rekord)} tomoshabin`)); li.append(el('b', '', i + 1), d, el('b', '', son(q.obuna))); u.append(li); }); } catch (x) { u.append(el('p', '', x.message)); } }

// ================================================================ Tugma, sichqoncha, barmoq
const joys = { x: 0, y: 0 }, bosil = new Map(); let nishonda = null;
const ekranda = (x, y) => { const r = nurga(x, y).intersectObject(uy.ekran, false)[0]; return r?.uv ? [r.uv.x * 1280, (1 - r.uv.y) * 720] : null; };
kanva.addEventListener('pointerdown', (e) => {
  ovozBoshla(); kanva.setPointerCapture(e.pointerId); const p = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, tel: e.pointerType === 'touch', t: performance.now(), uz: 0 }; bosil.set(e.pointerId, p); if (tiniq(rejim)) { p.ish = ish.bosildi(e); return; }
  if ((rejim === 'yur' || rejim === 'tel') && p.tel && e.clientX < VW * .45 && e.clientY > VH * .35 && ![...bosil.values()].some((b) => b.joy)) { p.joy = 1; Object.assign($('tegish').style, { left: e.clientX + 'px', top: e.clientY + 'px', opacity: 1 }); }
});
kanva.addEventListener('pointermove', (e) => {
  sich = { x: e.clientX / VW * 2 - 1, y: e.clientY / VH * 2 - 1 }; if (tiniq(rejim)) ish.surildi(e); const p = bosil.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.uz = max(p.uz, hypot(p.x - p.x0, p.y - p.y0)); if (p.ish) return;
  if (p.joy) { let a = (p.x - p.x0) / 50, b = (p.y - p.y0) / 50; const u = hypot(a, b); if (u > 1) { a /= u; b /= u; } joys.x = a; joys.y = b; $('tegish').firstChild.style.transform = `translate(${a * 44}px,${b * 44}px)`; } else if ((rejim === 'yur' || tel.yuradimi()) && !band) { if (rejim === 'tel' && p.tel) { const l = [...bosil.values()].filter((b) => !b.joy); if (l.length > 1) { const u = hypot(l[0].x - l[1].x, l[0].y - l[1].y); if (p.or) tel.zumla(tel.I.zumM * u / p.or); for (const b of l) b.or = u; return; } p.or = 0; } const k = (p.tel ? .0052 : .0038) * (rejim === 'tel' ? tel.tez() : 1); odam.yaw += dx * k; odam.pitch = clamp(odam.pitch + dy * k, -1.1, 1.1); }
});
const qoyib = (e) => { const p = bosil.get(e.pointerId); bosil.delete(e.pointerId); ish.qoyib(e); if (!p || p.ish) return; if (p.joy) { joys.x = joys.y = 0; $('tegish').style.opacity = 0; $('tegish').firstChild.style.transform = ''; } else if (e.type === 'pointerup' && p.uz < 8 && performance.now() - p.t < 400) tegdi(e.clientX, e.clientY); };
kanva.addEventListener('wheel', (e) => { if (rejim !== 'tel') return; e.preventDefault(); tel.zumla(tel.I.zumM * (e.deltaY < 0 ? 1.14 : 1 / 1.14)); }, { passive: false });
kanva.addEventListener('pointerup', qoyib); kanva.addEventListener('pointercancel', qoyib);
// Xonadagi narsaning o'zini bosish
function tegdi(x, y) { if (band || tashda) return; const n = nurga(x, y); if (rejim === 'yur') { const l = [[uy.ekran, 'otir'], [uy.nb, 'dokon'], [pc.g, 'pc']].map(([o, id]) => [n.intersectObject(o, true)[0]?.distance ?? 99, id]).sort((a, b) => a[0] - b[0])[0]; if (l[0] < 5) yolga(l[1]); else { const j = v3.set(KALIT.x, KALIT.y, KALIT.z); if (n.ray.distanceToPoint(j) < .12 && hoz.p.distanceTo(j) < 5) ishlat('chiroq'); } } else if (rejim === 'otir') { if (n.intersectObject(uy.nb, true)[0]) yolga('dokon'); else if (n.intersectObject(pc.g, true)[0]) yolga('pc'); } }
addEventListener('keydown', (e) => {
  if (oyna.open || e.ctrlKey || e.metaKey || e.altKey) return; if (tel.tugma(e) || ish.tugma(e)) return void ovozBoshla(); if (e.target.closest?.('input')) return; const k = e.code; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k) && (rejim === 'yur' || rejim === 'tel')) e.preventDefault(); if (e.repeat) return; tug.add(k); ovozBoshla();
  if (rejim === 'kirish' && (k === 'Enter' || k === 'KeyE')) return kir(); if (k === 'KeyE' && yaqin && rejim === 'yur') return ishlat(yaqin.id); if (k === 'KeyL') return ishlat('chiroq'); if (k === 'KeyM') return ovozTug(); if (k === 'Escape' && ['dokon', 'pc', 'yakun'].includes(rejim)) return yolga('yur');
});
addEventListener('keyup', (e) => { tug.delete(e.code); ish.tugmaYuq(e); }); addEventListener('blur', () => { tug.clear(); if (tel.I.efir) tel.pauza(true); ish.qoyvor(); if (ish.I.holat === 'oyin' && ish.I.korin === 'oyin' && tiniq(rejim) && !ish.I.pauza) ish.pauza(true); });
const ovozTug = () => { const y = ovozAlmash(); $('t-ovoz').setAttribute('aria-pressed', y); $('t-ovoz').title = y ? 'Ovoz yoniq' : "Ovoz o'chiq"; };
$('t-ovoz').setAttribute('aria-pressed', ovozYoniq()); $('t-ovoz').title = ovozYoniq() ? 'Ovoz yoniq' : "Ovoz o'chiq"; $('t-ovoz').onclick = ovozTug; $('t-kir').onclick = () => kir(); $('t-togri').onclick = () => kir(1); $('t-top').onclick = topOyna; $('t-kanal').onclick = kanalOyna; $('t-oyop').onclick = () => oyna.close(); oyna.onclick = (e) => { if (e.target === oyna) oyna.close(); }; $('t-dyop').onclick = () => yolga('yur');
for (const b of $('yol').children) b.onclick = () => { ovozBoshla(); yolga(b.dataset.yol); }; addEventListener('resize', olcham); addEventListener('contextmenu', (e) => { if (e.target === kanva) e.preventDefault(); });

// ================================================================ Asosiy aylanish
let oldin = 0;
// Kibersport: uy o'rniga katta sahna chiziladi (strimer_arena.js faqat kerak bo'lganda yuklanadi)
let arena = null;
async function arenaga(r) {
  if (band || arena) return; band = true; const qayt = async (tozalash) => { await parda(1); arena = null; tozalash?.(); muhit(.3, .035); ish.body(); joyla(); await parda(0); ish.och('studio', 'kiber'); };
  try { const { yangiArena } = await import('strimer-arena'); await parda(1); ish.qoyvor(); muhit(0, .02); arena = await yangiArena({ D, el, son, api, xabar, chal, barmoq, joy: $('arena'), get H() { return H; }, holatQoy, chiqish: qayt }, r); ch.chiz(arena.sahna, arena.kam, soniya); await parda(0); } catch (x) { arena = null; await parda(0); throw x; } finally { band = false; }
}
function kadr(ms) {
  requestAnimationFrame(kadr); const xom = (ms - oldin) / 1000; oldin = ms; if (document.hidden) return; moslash(xom); const dt = clamp(xom, .001, .05); soniya += dt;
  if (arena) { animYur(dt); arena.kadr(dt); return ch.chiz(arena.sahna, arena.kam, soniya); }
  yurish(dt); tashYangi(); tel.yur(dt); animYur(dt); const yaqinE = hypot(odam.x, odam.z - 3.1) < 1.9 && rejim === 'yur' ? 1 : 0; if (yaqinE !== eshik) { eshik = yaqinE; chal('eshik'); } if (abs(uy.eshik - eshik) > .02 && floor(ms / 90) !== floor((ms - xom * 1000) / 90)) soya();
  yonT = max(0, yonT - dt); oltin = max(0, oltin - dt * .55); RGB.vaqt.value += dt; RGB.oltin.value = min(1, oltin); RGB.quvvat.value += (quvvat - RGB.quvvat.value) * min(1, dt * (quvvat ? 2.2 : 7)); aylantir(dt, RGB.quvvat.value * (ish.I.holat === 'oyin' ? 1.5 : 1)); pc.yangila(dt);
  uy.yangila(soniya, dt, { eshik, chiroq, quvvat: 1, oltin: min(1, oltin), efir: !!ish.I.efir }); const b = H.buyum.korpus, ich = rejim === 'pc' ? 1 : 0; uy.nur.pc.intensity += ((ich ? (pc.eshikM ? .62 : b ? .3 : .08) : [0, .05, .09, .13][b] * RGB.quvvat.value) - uy.nur.pc.intensity) * min(1, dt * 4); uy.nur.pc.position.z += (PCJ.z + (ich ? .55 : .2) - uy.nur.pc.position.z) * min(1, dt * 4); uy.nur.ekran.intensity = pcOchiq ? .05 : .5 + (ish.I.efir ? .5 : 0); if (quti3.visible) quti3.material.opacity = .55 + .45 * sin(soniya * 7);
  silkin.x += (sich.x - silkin.x) * min(1, dt * 3); silkin.y += (sich.y - silkin.y) * min(1, dt * 3); kamera(dt); ekranlar(dt); yorliqlar(); hisobYur(dt); tangaYur(dt); uchqunYur(dt); ch.chiz(sahna, kam, soniya);
}
ish = yangiIsh({ D, KAT, $, el, son, api, xabar, barmoq, ekranda, yolga, rejimQoy, holatQoy, tangaSoch, zarb, yakun, kutilgan, pochtaOch, muhit, yonSoni, joyla: () => joyla(), qayta: () => { ish?.body(); joyla(); }, arena: arenaga, oltin: (v) => { oltin = max(oltin, v); }, dokon: (s) => { if (s) slot = s; yolga('dokon'); }, get H() { return H; }, get rejim() { return rejim; }, get joy() { return joy; } });
tel = yangiTel({ D, KAT, $, el, son, api, xabar, barmoq, odam, sahna, ch, uy, pc, rejimQoy, holatQoy, yakun, bandmi: () => ish.bandmi(), diskYangi: () => ish.diskYangi(), toxta: () => { tug.clear(); joys.x = joys.y = 0; }, get H() { return H; }, get rejim() { return rejim; }, get band() { return band; } });
let efirga = new URLSearchParams(location.search).get('efir') || ''; if (efirga) { $('t-kir').textContent = "Efirni ko'rish"; history.replaceState(null, '', location.pathname); }
let birga = new URLSearchParams(location.search).get('birga') || ''; if (birga) { $('t-kir').textContent = "Birga strimga qo'shilish"; history.replaceState(null, '', location.pathname); }
document.body.dataset.rejim = rejim = 'kirish'; holatQoy({}); olcham(); hoz = { ...hoz, ...maqsad() }; EK.stol(ek1.x, 0, H); ek1.t.needsUpdate = true; nbChiz(); uy.yon.forEach((_, i) => yonChiz([ek2, ek3][i], ish.E[i + 2].ilova));
ch.chiz(sahna, kam, 0); requestAnimationFrame((ms) => { oldin = ms; requestAnimationFrame(kadr); setTimeout(() => $('parda').classList.add('ketdi'), 250); });
document.fonts?.ready.then(() => { nbT = 9; });
if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') window.__s = { get H() { return H; }, get efir() { return ish.I.efir; }, get rejim() { return rejim; }, get band() { return band; }, get arena() { return arena; }, ish, tel, odam, uy, pc, ch, kam, sahna, holatQoy, rejimQoy, yolga, pochtaOch, ekranlarJoyi, chol: () => tezO, donat: (som, zor) => ish.donatQosh({ id: 999, ism: 'neon_fox', som, zor, gap: 'Yangi videokartaga' }), aniq: () => [aniq, ch.past] };
