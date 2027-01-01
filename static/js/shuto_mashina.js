// Shahardagi o'z mashinangiz: Mahalladagi mashina (modeli, rangi, tyuningi, tezligi) shaharda ham o'sha.
// Ko'rinishi — haqiqiy mashinaniki (shuto_mashinalar.js). Bu fayl brauzerga alohida yuklanmaydi: static/js/build_shuto.mjs
// uni o'yinga qo'shib yig'adi. Mashinalarni alohida oqim (ustaxona.js) yasaydi, shunda o'yin qotib qolmaydi.
import * as THREE from 'three';
import { CarModel, CARS, PAINTS } from './cars.js';
import { reg, U } from './mats.js';
import { PI, clamp, max } from './util.js';
import { modeli, olcham } from 'mahalla:avto';
import { kuzovMat, oynaMat } from 'mahalla:boyoq';
import { fayldan } from 'mahalla:fayl';

const MANZIL = globalThis.document?.currentScript?.dataset.ustaxona; // ustaxona.js manzili (shuto.html)
const FAYLLAR = JSON.parse(globalThis.document?.currentScript?.dataset.avto || '{}'); // Blender'da yasalganlari: { id: { toliq, yengil } }
const QOL = globalThis.matchMedia?.('(pointer: coarse)').matches;   // telefon: mashina sal yengilroq yasaladi
const v = (value) => ({ value });
const read = () => { try { return JSON.parse(document.getElementById('mashinalar').textContent) || []; } catch { return []; } };
// Tezlik (Mahalladagi koeffitsient, tyuning bilan) -> [km/soat, tezlanish]
const POWER = [[1.2, 130, 6], [1.45, 160, 7.4], [1.9, 215, 9.8], [2.2, 270, 11.8], [2.5, 308, 13], [3, 335, 14], [3.6, 360, 15], [5, 375, 15.8], [12, 390, 16.5]];
const power = (s) => {
  if (s <= POWER[0][0]) return POWER[0].slice(1);
  for (let i = 1; i < POWER.length; i += 1) {
    const [a, b] = [POWER[i - 1], POWER[i]];
    if (s <= b[0]) { const t = (s - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  }
  return POWER.at(-1).slice(1);
};
const FEEL = { truck: [0.84, 0.8, 0.8], bus: [0.84, 0.8, 0.8], van: [0.88, 1, 0.95], suv: [0.93, 1, 1], sedan: [0.98, 1, 1.05], cyber: [0.95, 1, 1], super: [1.02, 1, 1.05], hyper: [1.05, 1, 1.05], sport: [1.01, 1.03, 1.06], bagi: [0.9, 1.06, 1.15] }; // ushlash, tezlanish, drift

export const OWN = read();
const FIRST = CARS.length;             // undan oldingilari — shaharning o'z mashinalari (poygadagi raqiblar ham o'shalar)
function royxatga(car) {
  const [top, acc] = power(car.speed), [grip, k, drift] = FEEL[car.id] || FEEL[car.style] || [1, 1, 1];
  CARS.push({ ...CARS[0], name: car.name.replace(/\(.*?\)|[^\p{L}\p{N} .'’-]/gu, '').trim().toUpperCase().slice(0, 24) || 'MASHINA', top, acc: acc * k, grip, drift, own: car });
}
OWN.forEach(royxatga);
/** Vaqtincha mashina (sinov, portning KAMAZi): ro'yxat oxiriga qo'shiladi, G tugmasi unga o'tmaydi. */
export function qosh(own, set) { own.vaqtincha = true; royxatga(own); set.pnt[CARS.length - 1] = 0; return CARS.length - 1; }
const colorOf = (car) => (car.tune && car.tune.color) || car.color;
/** V tugmasi: o'z mashinasida birinchi rang — Mahalladagi rangi. */
export const paints = (i) => (CARS[i].own ? [["O'z rangi", colorOf(CARS[i].own)], ...PAINTS] : PAINTS);
/** Poygada raqiblar mashinangiz kuchiga qarab yuradi. */
export const rivalPace = (i) => (CARS[i].own ? clamp(0.42 + 0.58 * CARS[i].top / 310, 0.6, 1.06) : 1);

// Qaysi mashina: Mahallada oxirgi tanlangani ("eCar" — ikkala o'yinda bitta), bo'lmasa eng qimmati
const remember = (id) => { try { localStorage.setItem('eCar', id); } catch { /* xotira yopiq */ } };
export function startCar(set) {
  set.rang = set.rang || {};
  set.pnt = [set.pnt[0] || 0, set.pnt[1] || 0, ...OWN.map((c) => set.rang[c.id] || 0)];
  if (OWN.length) {
    let last = null;
    try { last = localStorage.getItem('eCar'); } catch { /* xotira yopiq */ }
    set.car = FIRST + Math.max(0, OWN.findIndex((c) => c.id === last));
  } else set.car = set.car === 1 ? 1 : 0;
  set.paint = set.pnt[set.car];
}
export function nextCar(i) {
  if (!OWN.length) return (i + 1) % FIRST;
  let n = i;
  for (let k = 0; k < OWN.length; k++) { // muddati tugagan (sinov, do'stniki) — o'tkazib yuboriladi
    n = n + 1 < FIRST + OWN.length ? n + 1 : FIRST;
    if (!CARS[n].own.tugadi) break;
  }
  remember(CARS[n].own.id);
  return n;
}
export function nextPaint(set) {
  const n = (set.paint + 1) % paints(set.car).length, { own } = CARS[set.car];
  set.pnt[set.car] = n;
  if (own) set.rang[own.id] = n;
  return n;
}

// ---- Ustaxona: mashinalarni alohida oqimda yasatadi ----
let oqim = null, son = 0; const kutgan = new Map();
const yasat = (ish) => new Promise((ok, yoq) => {
  if (!oqim) {
    oqim = new Worker(MANZIL);
    oqim.onmessage = ({ data }) => { const k = kutgan.get(data.n); kutgan.delete(data.n); k[0](data); };
    oqim.onerror = (e) => { for (const k of kutgan.values()) k[1](e); kutgan.clear(); };
  }
  ish.n = son += 1; kutgan.set(ish.n, [ok, yoq]); oqim.postMessage(ish);
});
const shakl = ({ p, n, c, a, i }) => {
  const g = new THREE.BufferGeometry(), B = THREE.BufferAttribute;
  g.setAttribute('position', new B(p, 3)); g.setAttribute('normal', new B(n, 4, true)); g.setAttribute('aC', new B(c, 4, true)); g.setAttribute('aP', new B(a, 4, true));
  g.setIndex(new B(i, 1)); g.computeBoundingSphere(); return g;
};

// ---- Raqam taxtasi: O'zbekistonniki. own.raqam — o'yinchi tanlagani ("01 A 777 AA"), bo'lmasa mashinaning o'ziniki ----
function raqam(own) {
  let h = 7; for (const ch of own.id + own.name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const L = 'ABCDEFGHJKLMNOPQRSTUVXYZ', at = (k) => L[(h >>> k) % L.length], tan = /^(\d\d) (.+)$/.exec(own.raqam || ''), c = document.createElement('canvas'); c.width = 520; c.height = 112;
  const x = c.getContext('2d'); x.fillStyle = '#f4f5f6'; x.beginPath(); x.roundRect(0, 0, 520, 112, 12); x.fill(); x.lineWidth = 5; x.strokeStyle = '#111318'; x.beginPath(); x.roundRect(5, 5, 510, 102, 9); x.stroke(); x.fillStyle = '#111318'; x.fillRect(100, 8, 4, 96);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 74px "Arial Narrow", Arial, sans-serif'; x.fillText(tan ? tan[1] : '01', 54, 60); x.font = '700 82px "Arial Narrow", Arial, sans-serif'; x.fillText(tan ? tan[2] : `${at(3)} ${100 + (h % 900)} ${at(9)}${at(14)}`, 278, 61, 318);
  for (const [y, k] of [['#1eb0e6', 0], ['#ffffff', 1], ['#1a9c4b', 2]]) { x.fillStyle = y; x.fillRect(454, 24 + k * 11, 48, 11); } x.strokeStyle = '#9aa0a8'; x.lineWidth = 1; x.strokeRect(454, 24, 48, 33); x.fillStyle = '#1eb0e6'; x.font = '700 30px Arial, sans-serif'; x.fillText('UZ', 478, 80);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---- Blender'da yasalgan mashina (Lochin): shakli tayyor fayldan. Ochilmasa — turiga yaqinini ustaxona yasaydi ----
const mashina = (own, ish) => (FAYLLAR[own.id] ? fayldan(FAYLLAR[own.id], ish.tune, ish.q).catch((e) => { console.warn(`${own.id} fayli ochilmadi:`, e); return yasat(ish); }) : yasat(ish));
/** Fayldagi mashinaning o'lchamlari — ustaxonanikidek { L, H, tepa(z) }: tepasi shaklining o'zidan o'lchanadi. */
function olchamFayl({ o: [L, , H], body: { p } }) {
  const Q = 0.08, h = new Float32Array(Math.ceil(L / Q) + 2), at = (z) => clamp(Math.round((z + L / 2) / Q), 0, h.length - 1);
  for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i]) < 0.45) { const k = at(p[i + 2]); h[k] = max(h[k], p[i + 1]); }
  for (let k = 1; k < h.length; k += 1) if (!h[k]) h[k] = h[k - 1];   // uchlar orasidagi tekis joy
  return { L, H, tepa: (z) => h[at(z)] };
}

let soft = null; // mashina tagidagi neon: chetlari yumshoq yorug'lik
const softMap = () => {
  if (soft) return soft;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 14, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  soft = new THREE.CanvasTexture(c); return soft;
};
let nur = null; // tom chiroqlarining nuri: mashina oldidan boshlanib, uzoqlashgan sari kengayadi va so'nadi
const nurMap = () => {
  if (nur) return nur;
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N;
  const x = c.getContext('2d'), d = x.createImageData(N, N);
  for (let j = 0; j < N; j += 1) for (let i = 0; i < N; i += 1) {
    const u = 1 - (j + 0.5) / N, eni = 0.08 + 0.42 * u, s = ((i + 0.5) / N - 0.5) / eni;   // u: 0 — mashina oldi, 1 — uzog'i
    const k = Math.exp(-s * s * 2.2) * Math.min(1, u * 5) * (1 - u) ** 1.7 * clamp((0.5 - Math.abs((i + 0.5) / N - 0.5)) * 12);
    d.data.set([255, 255, 255, Math.round(k * 255)], (j * N + i) * 4);
  }
  x.putImageData(d, 0, 0);
  nur = new THREE.CanvasTexture(c); return nur;
};

/** Haqiqiy mashina: own — { id, name, style, color, tune, wheels }. Shakli tayyor bo'lguncha (bir lahza) ko'rinmay turadi. */
export class OwnCar extends CarModel {
  constructor(type, paint, o, own = CARS[type].own) {
    super(0, paint, o); // salon va rul — shaharniki, tashqi ko'rinish — o'z mashinangizniki
    this.type = type;
    const id = modeli(own), D = olcham(id), tune = own.tune || {};
    this.inner = this.wheels; this.wheels = [];
    this.body.remove(this.shell, this.plate);
    this.shell = new THREE.Group(); this.body.add(this.shell);
    const U2 = { uPaint: this.uPaint, uBrakeL: this.uBrakeL }, mat = kuzovMat(U2), oyna = oynaMat({ ...U2, drops: true });
    const mesh = (g, to) => { const m = new THREE.Mesh(shakl(g), mat); m.layers.enable(1); to.add(m); return m; };

    this.ready = mashina(own, { id, tune: { ...tune, wheels: own.wheels }, q: o.q || (QOL ? 0.5 : 1) }).then((d) => {
      if (d.o) this.olchov(olchamFayl(d));
      this.osma = d.osma || 0;
      if (d.tomChiroq) this.tomNuri = this.yerga(26, 34, -d.o[0] / 2 - 16.4, '#ffe9c4', 0, nurMap());
      mesh(d.body, this.shell);
      if (d.shisha) mesh(d.shisha, this.shell).material = oyna;
      const taxta = reg(new THREE.MeshBasicMaterial({ map: raqam(own), color: '#a9aeb8' }), null, 'ownsign'), geo = new THREE.PlaneGeometry(0.52, 0.112);
      d.plate.forEach(([y, z, tilt], i) => { const m = new THREE.Mesh(geo, taxta); m.position.set(0, y, z); m.rotation.set(i ? -tilt : tilt, i ? 0 : PI, 0, 'YXZ'); m.layers.enable(1); this.shell.add(m); });
      for (const w of d.wheels) for (const s of [1, -1]) {
        const p = new THREE.Group(), side = new THREE.Group(), turn = new THREE.Group();
        p.position.set(s * w.x, w.y, w.z); side.scale.x = s; p.add(side); side.add(turn); this.root.add(p);
        const a = mesh(w.geo, turn), b = mesh(w.still, side); if (s < 0 && this.twin) { a.geometry = this.twin[0]; b.geometry = this.twin[1]; } this.twin = [a.geometry, b.geometry];
        this.wheels.push({ p, w: turn, r: w.r, front: w.front });
      }
      this.view(this.mode || 0);
    }).catch((e) => { console.error(e); super.view(0); this.body.add(new THREE.Mesh(new CarModel(0, paint).shell.geometry, this.mat)); });

    const { neon, underglow } = tune;
    if (neon || underglow) { this.keng = underglow ? 1.5 : 1.1; this.nur = this.yerga(1, 1, 0, neon || '#22d3ee', underglow ? 1 : 0.75); }
    this.olchov(D);
    this.view(0);
  }

  /** Yerdagi yumshoq yorug'lik: mashina tagidagi neon, tom chiroqlarining nuri. */
  yerga(eni, boyi, z, color, opacity, map = softMap()) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(eni, boyi), reg(new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }), null, 'ownglow'));
    m.rotation.x = -PI / 2; m.position.set(0, 0.05, z); this.root.add(m); return m;
  }

  /** O'lchovi: kamera, kapot ko'rinishi va devorga tegish shunga moslanadi (avtobus — yengil mashina emas). */
  olchov(D) {
    const front = -D.L / 2;
    this.far = 1 + max(0, D.H - 1.62) * 0.42 + max(0, D.L - 5) * 0.08;
    this.half = max(1.35, D.L / 2 - 0.96);
    // Kapot kamerasi: tepasi tekis mashinada (avtobus) — tomning old chetida, qolganida — oyna oldida, kapot ustida
    let nose = 0;
    for (let z = front + 0.06; z < front * 0.55; z += 0.12) nose = max(nose, D.tepa(z));
    if (nose > 1.7) this.hood = [nose + 0.16, front + 0.5];
    else {
      let z = -0.62;
      while (z > front * 0.6 && D.tepa(z) > nose + 0.35) z -= 0.06;
      this.hood = [max(1.2, nose + 0.16, D.tepa(z) + 0.14), z];
    }
    if (this.nur) this.nur.scale.set(2.2 + this.keng, D.L + this.keng, 1);
  }

  view(mode) {
    super.view(mode); this.mode = mode;
    const inside = !!this.int && (mode === 1 || mode === 2);
    for (const w of this.wheels) w.p.visible = !inside;
    for (const w of this.inner) w.p.visible = inside;
  }

  spin(d, steer) {
    const own = this.wheels;
    for (const w of own) { w.w.rotation.x -= d * 0.355 / w.r; if (w.front) w.p.rotation.y = -steer; }
    this.wheels = this.inner; super.spin(d, steer); this.wheels = own;
    // Yumshoq, baland osma (Lochin): tashqaridan qaraganda kuzov gaz, tormoz va burilishda ko'proq egiladi, g'ildiraklar yerda qoladi
    if (this.osma) { const k = this.mode ? 0 : this.osma, r = this.body.rotation; this.shell.rotation.set(r.x * k * 0.5, 0, r.z * k); }
    if (this.tomNuri) this.tomNuri.material.opacity = Math.min(0.38, 0.6 * U.uNight.value);
  }
}

/** Poygadagi raqiblar ham haqiqiy mashinalar. */
const RAQIB = [['ferrari', 'super'], ['mclaren', 'hyper'], ['lambo', 'super']];
export const raqib = (i, paint) => { const [id, style] = RAQIB[i % 3]; return new OwnCar(0, paint, { q: 0.5 }, { id, style, name: `raqib${i}`, color: paint }); };

/** Ko'chadagi yo'lovchi mashinalar: turi, yaqindan va uzoqdan ko'rinishi. Tayyor bo'lguncha eski ko'rinishi turadi. */
export const KOCHA = ['bmw', 'range', 'damas', 'tesla', 'taxi', 'jiguli', 'mercedes', 'maybach'];
export async function kochaga(ms) {
  for (const hi of [false, true]) for (let k = 0; k < KOCHA.length; k += 1) {
    try { const d = await yasat({ id: KOCHA[k], q: hi ? (QOL ? 0.2 : 0.31) : 0.1, bitta: QOL ? 0.09 : 0.06 }); const m = ms[k][hi ? 0 : 1]; m.geometry.dispose(); m.geometry = shakl(d.body); } catch { return; }
  }
}
