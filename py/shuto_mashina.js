// Shahardagi o'z mashinangiz: Mahalladagi mashina (modeli, rangi, tyuningi, tezligi) shaharda ham o'sha.
// Bu fayl brauzerga alohida yuklanmaydi: py/build_shuto.mjs uni o'yinga qo'shib yig'adi.
//   mahalla:kuzov — static/js/game.js dagi mashina modellari (yig'ish paytida o'sha koddan olinadi)
//   qolgani       — shahar o'yinining o'zi (2-oyin/src)
import * as THREE from 'three';
import { CarModel, CARS, PAINTS } from './cars.js';
import { shinyMat, reg } from './mats.js';
import { clamp } from './util.js';
import { kuzov, BELGI } from 'mahalla:kuzov';

const METR = 0.061;                    // Mahalla o'lchovi -> metr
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
const FEEL = { truck: [0.84, 0.8, 0.8], bus: [0.84, 0.8, 0.8], van: [0.88, 1, 0.95], suv: [0.93, 1, 1], sedan: [0.98, 1, 1.05], cyber: [0.95, 1, 1], super: [1.02, 1, 1.05], hyper: [1.05, 1, 1.05] }; // ushlash, tezlanish, drift

export const OWN = read();
const FIRST = CARS.length;             // undan oldingilari — shaharning o'z mashinalari (poygadagi raqiblar ham o'shalar)
for (const car of OWN) {
  const [top, acc] = power(car.speed), [grip, k, drift] = FEEL[car.style] || [1, 1, 1];
  CARS.push({ ...CARS[0], name: car.name.replace(/\(.*?\)|[^\p{L}\p{N} .'’-]/gu, '').trim().toUpperCase().slice(0, 24) || 'MASHINA', top, acc: acc * k, grip, drift, own: car });
}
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
  const n = i + 1 < CARS.length ? i + 1 : FIRST;
  remember(CARS[n].own.id);
  return n;
}
export function nextPaint(set) {
  const n = (set.paint + 1) % paints(set.car).length, { own } = CARS[set.car];
  set.pnt[set.car] = n;
  if (own) set.rang[own.id] = n;
  return n;
}

// Mahalla modelini shahar materialiga o'giradi: rang, yaltirash va chiroqlar har uchning o'zida yoziladi
const TURN = new THREE.Matrix4().makeRotationY(Math.PI).scale(new THREE.Vector3(METR, METR, METR)); // Mahallada old tomon +z, shaharda -z
class Baker {
  constructor() { this.p = []; this.n = []; this.c = []; this.a = []; }

  add(geometry, group, material, matrix) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry, P = g.attributes.position, N = g.attributes.normal;
    const nm = new THREE.Matrix3().getNormalMatrix(matrix), q = new THREE.Vector3();
    const basic = material.isMeshBasicMaterial, color = material.color, own = color.getHex() === BELGI;
    const light = basic ? material.opacity * 2 : (material.emissive && material.emissive.getHex() === color.getHex() ? material.emissiveIntensity * 2.4 : 0);
    const red = light && color.r > 0.4 && color.g < color.r * 0.35 && color.b < color.r * 0.35;
    let ro = basic ? 0.5 : material.roughness, me = basic ? 0 : material.metalness;
    if (own && me < 1) { ro = 0.22; me = 0.25; } // shahar mashinalarining lakidek
    const from = group ? group.start : 0, to = Math.min(P.count, from + (group ? group.count : Infinity));
    for (let i = from; i < to; i += 1) {
      q.fromBufferAttribute(P, i).applyMatrix4(matrix); this.p.push(q.x, q.y, q.z);
      const back = q.z > 0; // orqadagi qizil chiroqlar tormozda yorqinlashadi
      q.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(q.x * 127, q.y * 127, q.z * 127, 0);
      if (own) this.c.push(255, 255, 255, 0); else this.c.push(Math.sqrt(color.r) * 255, Math.sqrt(color.g) * 255, Math.sqrt(color.b) * 255, 0);
      this.a.push(own ? 255 : 0, clamp(light / 8) * 255, clamp(ro, 0.05, 1) * 255, red && back ? 0 : (clamp(me) + 1) * 127.5);
    }
  }

  build() {
    const g = new THREE.BufferGeometry(), r = Math.round;
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(this.n, r), 4, true));
    g.setAttribute('aC', new THREE.BufferAttribute(Uint8Array.from(this.c, r), 4, true));
    g.setAttribute('aP', new THREE.BufferAttribute(Uint8Array.from(this.a, r), 4, true));
    g.computeBoundingSphere();
    return g;
  }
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

export class OwnCar extends CarModel {
  constructor(type, paint, o) {
    super(0, paint, o); // salon va rul — shaharniki, tashqi ko'rinish — o'z mashinangizniki
    this.type = type;
    const { own } = CARS[type], car = kuzov(own), info = car.userData;
    this.inner = this.wheels; this.wheels = [];
    this.body.remove(this.shell, this.plate);
    this.shell = new THREE.Group(); this.body.add(this.shell);
    const mat = shinyMat({ coat: 1, uPaint: this.uPaint, uBrakeL: this.uBrakeL, key: 'own', env: 0.5, side: THREE.DoubleSide });
    const mesh = (baker, to) => { if (baker.p.length) to.add(new THREE.Mesh(baker.build(), mat)); };
    car.updateMatrixWorld(true);

    // Qismlarni yig'ib chiqadi: into(mesh, uning shahar o'lchovidagi o'rni)
    const collect = (root, back, skip, baker, signs) => root.traverse((m) => {
      if (!m.isMesh || !m.visible) return;
      for (let p = m; p; p = p.parent) if (skip.has(p)) return;
      const matrix = new THREE.Matrix4().multiplyMatrices(m.matrixWorld, new THREE.Matrix4());
      if (back) matrix.premultiply(back);
      if (Math.abs(matrix.determinant()) < 0.05) return; // yig'ilib turgan qismlar (qanotlar)
      matrix.premultiply(TURN);
      const list = Array.isArray(m.material) ? m.material : [m.material];
      if (list[0].map) { signs?.push([m, matrix]); return; }
      if (list[0].blending === THREE.AdditiveBlending || list[0].opacity === 0) return; // neon — pastda alohida
      if (Array.isArray(m.material)) m.geometry.groups.forEach((g) => baker.add(m.geometry, g, m.material[g.materialIndex], matrix));
      else baker.add(m.geometry, null, m.material, matrix);
    });

    const body = new Baker(), signs = [];
    collect(car, null, new Set(info.pods), body, signs);
    mesh(body, this.shell);
    for (const [m, matrix] of signs) {
      const s = new THREE.Mesh(m.geometry, reg(new THREE.MeshBasicMaterial({ map: m.material.map, color: '#b9bec8', side: m.material.side }), null, 'ownsign'));
      s.matrixAutoUpdate = false; s.matrix.copy(matrix); this.shell.add(s);
    }
    info.pods.forEach((pod, i) => {
      const spin = info.wheels[i], back = new THREE.Matrix4().makeTranslation(-pod.position.x, -pod.position.y, -pod.position.z);
      const p = new THREE.Group(), w = new THREE.Group(), still = new Baker(), turn = new Baker();
      p.position.copy(pod.position).applyMatrix4(TURN);
      collect(pod, back, new Set([spin]), still); collect(spin, back, new Set(), turn);
      mesh(still, p); mesh(turn, w); p.add(w); this.root.add(p);
      this.wheels.push({ p, w, r: info.r * METR, front: p.position.z < -0.3 });
    });

    // O'lchovi: kamera, kapot ko'rinishi va devorga tegish shunga moslanadi (avtobus — yengil mashina emas)
    const P = body.p; let front = 0, rear = 0, high = 0;
    for (let i = 0; i < P.length; i += 3) { front = Math.min(front, P[i + 2]); rear = Math.max(rear, P[i + 2]); high = Math.max(high, P[i + 1]); }
    this.far = 1 + Math.max(0, high - 1.62) * 0.42 + Math.max(0, rear - front - 5) * 0.08;
    this.half = Math.max(1.35, (rear - front) / 2 - 0.96);
    // Kapot kamerasi: tepasi tekis mashinada (avtobus) — tomning old chetida, qolganida — oyna oldida, kapot ustida
    const ray = new THREE.Raycaster(), from = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);
    const top = (z) => { ray.set(from.set(0.05, 9, z), down); return ray.intersectObject(this.shell.children[0])[0]?.point.y || 0; };
    let nose = 0;
    for (let z = front + 0.06; z < front * 0.55; z += 0.12) nose = Math.max(nose, top(z));
    for (const [m, matrix] of signs) { // tom ustidagi yozuv (KAMAZ) ko'rinishni to'smasin
      const b = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(matrix);
      if (b.min.z < -0.5 && b.min.y > nose - 0.1) nose = Math.max(nose, b.max.y);
    }
    if (nose > 1.7) this.hood = [nose + 0.16, front + 0.5];
    else {
      let z = -0.62;
      while (z > front * 0.6 && top(z) > nose + 0.35) z -= 0.06;
      this.hood = [Math.max(1.2, nose + 0.16, top(z) + 0.14), z];
    }

    const { neon, underglow } = own.tune || {};
    if (neon || underglow) {
      const wide = underglow ? 1.5 : 1.1;
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.2 + wide, rear - front + wide), reg(new THREE.MeshBasicMaterial({ map: softMap(), color: neon || '#22d3ee', transparent: true, opacity: underglow ? 1 : 0.75, depthWrite: false, blending: THREE.AdditiveBlending }), null, 'ownglow'));
      glow.rotation.x = -Math.PI / 2; glow.position.set(0, 0.05, (front + rear) / 2); this.root.add(glow);
    }
    this.shell.traverse((m) => m.isMesh && m.layers.enable(1));
    for (const w of this.wheels) w.p.traverse((m) => m.isMesh && m.layers.enable(1));
    this.view(0);
  }

  view(mode) {
    super.view(mode);
    const inside = mode === 1 || mode === 2;
    for (const w of this.wheels) w.p.visible = !inside;
    for (const w of this.inner) w.p.visible = inside;
  }

  spin(d, steer) {
    const own = this.wheels;
    for (const w of own) { w.w.rotation.x -= d * 0.355 / w.r; if (w.front) w.p.rotation.y = -steer; }
    this.wheels = this.inner; super.spin(d, steer); this.wheels = own;
  }
}
