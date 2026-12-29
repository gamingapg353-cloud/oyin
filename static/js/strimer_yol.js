// «Strimer uyi»: ko'chaning o'zi (rasmsiz). Do'konlar joyi, yurib yurgan odamlar, mashinalar, telefon kamerasi va kadrda nima ko'rinayotgani.
// 3D ko'rinishi strimer_kocha.js da, telefon va efir strimer_tel.js da. Ko'cha ham «o'yin» kabi 1/60 soniyalik tiklarda yuradi va
// tasmaga yoziladi (strimer_seans.js), shuning uchun ko'cha efirini YouTube'da ham, birovning kompyuterida ham qayta ko'rsatsa bo'ladi.
// O'qlar: x — ko'cha bo'ylab, z — uydan qarshidagi do'konlarga qarab. Darvoza (0, 12.4) da. yaw = 0 bo'lsa odam -z ga qaraydi.
import { random } from 'strimer-oyinlar';

const { PI, sin, cos, min, max, abs, hypot, atan2, atan, tan, floor, round, sqrt } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, oraliq = (a, b) => a + random() * (b - a), tanla = (l) => l[floor(random() * l.length)];
export const burFarq = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };

// ---------------------------------------------------------------- Joylar
export const YO = { x: 45.4, chet0: 12.9, yol0: 16.6, yol1: 25.4, fasad: 30.4, tom: 11.5, eni: 92, lamp: [[9, 16.9], [3, 25.1]] };
export const DOKON = [
  { id: 'kino', x: -40.5, nom: 'KINO', rang: '#ff4660' }, { id: 'muzqaymoq', x: -31.5, nom: 'MUZQAYMOQ', rang: '#ff8fd0' }, { id: 'kitob', x: -22.5, nom: 'KITOBLAR', rang: '#ffb45a' },
  { id: 'klub', x: -13.5, nom: "O'YIN KLUBI", rang: '#8d4dff' }, { id: 'choyxona', x: -4.5, nom: 'CHOYXONA', rang: '#ffc063' }, { id: 'tandir', x: 4.5, nom: 'SOMSA', rang: '#ff7a33' },
  { id: 'texno', x: 13.5, nom: "TEXNO DO'KON", rang: '#5cc4ff' }, { id: 'gullar', x: 22.5, nom: 'GULLAR', rang: '#ff6fa8' }, { id: 'meva', x: 31.5, nom: 'MEVA-CHEVA', rang: '#7be04a' }, { id: 'sartarosh', x: 40.5, nom: 'SARTAROSH', rang: '#4fe0d0' },
];
// Tomoshabin «ko'rsating» deydigan narsalar: r — kattaligi (metr), uz — necha metrdan taniladi. Ro'yxat serverdagi NARSA bilan bir xil
export const NARSA = {
  tandir: { nom: 'Tandir', ni: 'Tandirni', x: 5.7, y: .9, z: 28.8, r: .9, uz: 12, gap: ['Somsa issiqmi? 😋', 'Qornim ochdi', "Tandir somsaga yetmaydi", 'Bittasini menga!'] },
  choyxona: { nom: 'Choyxona', ni: 'Choyxonani', x: -4.2, y: 1.2, z: 28.8, r: 1.9, uz: 16, gap: ['Bir choynak ko\'k choy!', 'Osh ham bormi?', 'Tapchanda o\'tirgim keldi'] },
  klub: { nom: "O'yin klubi", ni: "O'yin klubini", x: -13.5, y: 3.4, z: 30.2, r: 2.4, uz: 22, gap: ['Klubga kiramizmi?', 'Neon zo\'r ekan', 'Bir soati necha pul?'] },
  gullar: { nom: 'Gullar', ni: 'Gullarni', x: 22.5, y: .8, z: 29.2, r: 1.8, uz: 14, gap: ['Oyimga olib bering 🌷', 'Chiroyli!', 'Lolalar zo\'r'] },
  meva: { nom: 'Mevalar', ni: 'Mevalarni', x: 31.5, y: 1, z: 28.9, r: 1.9, uz: 14, gap: ['Tarvuz necha pul?', 'Anor qizil ekan', 'Qovun bormi?'] },
  kino: { nom: 'Kinoteatr', ni: 'Kinoteatrni', x: -40.5, y: 4.2, z: 30, r: 2.8, uz: 26, gap: ['Bugun nima kino?', 'Popkorn olaylik 🍿', 'Birga boramiz'] },
  kitob: { nom: "Kitob do'koni", ni: "Kitob do'konini", x: -22.5, y: 1.9, z: 30, r: 2.2, uz: 18, gap: ['Kitob o\'qish zo\'r', 'Komikslar bormi?', 'Maktab uchun daftar oling 😄'] },
  sartarosh: { nom: 'Sartaroshxona', ni: 'Sartaroshxonani', x: 39.6, y: 2, z: 30, r: 2, uz: 17, gap: ['Sochni oldiramizmi?', 'Kalta qiling 😂', 'Aylanib turgan ustun zo\'r'] },
  muzqaymoq: { nom: 'Muzqaymoq', ni: 'Muzqaymoqni', x: -30.6, y: 1.4, z: 29.2, r: 1.6, uz: 15, gap: ['Menga shokoladlisi 🍦', 'Qishda ham muzqaymoq!', 'Ukam yig\'layapti, xohlayapti'] },
  favvora: { nom: 'Favvora', ni: 'Favvorani', x: 26, y: 1.2, z: 7.8, r: 1.9, uz: 20, gap: ['Voy, chiroyli!', 'Tanga tashlang, tilak tilang', 'Suvi rang-barang ekan'] },
  musiqachi: { nom: 'Musiqachi', ni: 'Musiqachini', x: 18, y: 1.1, z: 10.9, r: 1, uz: 12, gap: ['Zo\'r chalyapti 🎶', 'Dutormi bu?', 'Unga ham donat!', 'Ovozini balandroq qiling'] },
  mushuk: { nom: 'Mushuk', ni: 'Mushukni', x: -28.1, y: .62, z: 13.6, r: .28, uz: 5, gap: ['MUSHUK!!! 😻', 'Silab qo\'ying', 'Ismi nima?', 'Voy, shirin'] },
  devor: { nom: 'Rasmli devor', ni: 'Rasmli devorni', x: -18.5, y: 1.3, z: 12.6, r: 2.2, uz: 17, gap: ['Kim chizgan buni?', 'Zo\'r rasm!', 'Oldida suratga tushing'] },
  kupe: { nom: 'Mashina', ni: 'Turgan mashinani', x: -9.5, y: .6, z: 17.75, r: 1.7, uz: 14, gap: ['Mashina kimniki?!', 'Minaylik!', 'Rangi zo\'r', 'Necha ot kuchi?'] },
  bekat: { nom: 'Bekat', ni: 'Bekatni', x: -36, y: 1.4, z: 14.2, r: 1.7, uz: 15, gap: ['Avtobus kelyaptimi?', '67-avtobus qayerga boradi?', 'Shu yerdan maktabga borardim'] },
  oy: { nom: 'Oy', ni: 'Oyni', yon: [-.62, .42, -.66], r: 0, uz: 0, gap: ['Oyni ko\'ryapman!', 'Zumi zo\'r ekan', 'Kraterlari ham ko\'rinyapti'] },
};
export const SHAVA = { x: 13.5, z: 29.6 };                         // telefon do'koni eshigi
const q = (x, z, w, d) => [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
// Ko'chada o'tib bo'lmaydigan joylar
export const TOSIQ_K = [
  [-60, 30.25, 60, 34], [-60, 11, -45.6, 32], [45.6, -4, 60, 32], [-46, 11.6, -8.6, 12.62], [8.6, 11.6, 13.8, 12.62], [36, 11.6, 46, 12.62], [13.2, -2, 13.9, 12.6], [36, -2, 36.6, 12.6], [13, 1.2, 37, 2.2],
  q(5.7, 28.9, 1.5, 1.4), q(3.1, 29.4, 2, .8), q(-3.7, 28.75, 2.7, 1.8), q(-7.3, 29.6, .9, .8), q(20.6, 29.45, 2, 1), q(24.4, 29.45, 2, 1), q(31.5, 29.2, 5, 1.5), q(-29.6, 29.2, 1.5, .9), q(-20.4, 29.6, 2, .8), q(-43.4, 29.9, .5, .4), q(-37.6, 29.9, .5, .4),
  q(-36, 13.45, 4.4, .5), q(-33.4, 16, .3, .3), q(-28.5, 13.45, 1.9, .7), q(-9.5, 17.75, 5, 2.05), q(15.6, 5.2, .5, .5), q(34.4, 5.2, .5, .5), q(34.4, 10.6, .5, .5), q(-26.2, 13.35, .4, .4), q(11.4, 13.35, .4, .4), q(26, 7.8, 4.9, 4.9), q(18, 10.7, .8, .8), q(21, 3.4, 2, .7), q(31, 3.4, 2, .7), q(1.75, 11.6, .4, .5),
  ...[-39, -27, -15, -3, 9, 21, 33, 45].map((x) => q(x, 16.2, .3, .3)), ...[-45, -33, -21, -9, 3, 15, 27, 39].map((x) => q(x, 25.85, .3, .3)), ...[-36, -18, 18, 36].map((x) => q(x, 26.3, .9, .9)),
];
export const yerY = (x, z) => z > YO.yol0 && z < YO.yol1 ? -.17 : z > 12.9 ? -.05 : x > 13.6 && x < 36.2 && z > 1 ? -.05 : -.17;
export const kochadami = (o) => o.z > 12.5 || o.x > 9;

// ---------------------------------------------------------------- Odamlar
const TERI = ['#e8b48c', '#d79e74', '#c98a5e', '#f0c4a0', '#b87a52'], SOCH = ['#17120f', '#2a1c14', '#3d2817', '#100e10', '#5a3a1f', '#8a8a92'], USTI = ['#c23b3b', '#2f5fb0', '#e0a63a', '#2f7d63', '#6b4aa8', '#d8d4cc', '#23252e', '#c96a9a', '#4a8fa8', '#7a4a34', '#e8773a', '#3a4a2e'], SHIM = ['#23283a', '#17181d', '#3a3f4e', '#4a3a2e', '#5a5f6e', '#2a3a5a'], QOSH_ = ['#14161c', '#c23b3b', '#e9e6e0', '#2f7d63', '#e0a63a', '#6b4aa8'];
// Bayroqlar: nimasi bor (3D da shu qismlar ko'rinadi)
export const B = { uzunSoch: 1, doppi: 2, kepka: 4, yubka: 8, telefon: 16, sumka: 32, soch: 64, romol: 128, quloq: 256, fartuk: 512, asbob: 1024 };
function kiyim() {
  const ayol = random() < .5, r = random(); let b = 0; if (ayol) b = r < .28 ? B.romol : B.soch | B.uzunSoch; else b = r < .22 ? B.doppi | B.soch : r < .42 ? B.kepka : B.soch; if (ayol && random() < .55) b |= B.yubka; if (random() < .25) b |= B.sumka;
  return { teri: tanla(TERI), usti: tanla(USTI), shim: tanla(SHIM), soch: tanla(SOCH), qosh: tanla(QOSH_), b, boy: ayol ? oraliq(.9, .97) : oraliq(.96, 1.05) };
}
const odamcha = (o) => ({ x: 0, z: 0, y: null, yaw: 0, faza: random() * 7, amp: 0, bosh: 0, boshP: 0, otir: 0, r: [0, 0, 0, 0], yoy: 0, salom: 0, fan: 0, ...kiyim(), ...o });
// Joyida turganlar: [x, z, qaraydigan tomoni, holati, qo'shimcha]
const TURGAN = [
  [4.6, 29.7, 0, 'nonvoy', { b: B.doppi | B.soch | B.fartuk, usti: '#e9e6e0' }], [2.4, 28.3, PI, 'navbat'], [3.4, 28.1, PI - .3, 'navbat'], [-4.5, 28.85, PI / 2, 'choy', { b: B.doppi | B.soch, y: -.27 }], [-2.9, 28.95, -PI / 2, 'choy', { b: B.doppi | B.soch, y: -.27 }], [-3.7, 29.25, 0, 'choy', { b: B.kepka, y: -.27 }],
  [22.5, 29.5, 0, 'sotuvchi', { b: B.soch | B.uzunSoch | B.fartuk, usti: '#2f7d63' }], [31.5, 30, 0, 'sotuvchi', { b: B.doppi | B.soch | B.fartuk, usti: '#2f5fb0' }], [30.4, 27.9, PI, 'navbat'], [-29.6, 29.85, 0, 'sotuvchi', { b: B.kepka | B.fartuk, usti: '#ff8fd0', qosh: '#ff6fa8' }], [-30.6, 28.2, PI - .4, 'navbat', { boy: .72 }], [-29.4, 28, PI, 'navbat', { boy: .66 }],
  [-36.9, 13.75, PI, 'otir', { y: -.47 }], [-35, 14.6, PI - .2, 'telefon', { b: B.soch | B.telefon }], [18, 10.7, PI, 'dutor', { b: B.doppi | B.soch, y: -.42, usti: '#6b4aa8' }], [16.4, 12.4, -.8, 'tinglar'], [17.6, 13, -.15, 'tinglar'], [19, 12.9, .35, 'tinglar', { boy: .74 }], [20.1, 12.1, .95, 'tinglar'], [20.6, 3.55, PI, 'otir', { y: -.47 }], [21.4, 3.55, PI, 'otir', { y: -.47, b: B.soch | B.uzunSoch }], [-41.6, 28.6, PI, 'telefon', { b: B.soch | B.telefon }], [-12.4, 28.9, .5, 'telefon', { b: B.kepka | B.telefon }], [-13.3, 28.7, -.7, 'gap'],
];
export const MASHINA = ['jiguli', 'damas', 'taxi', 'tesla', 'range', 'bmw', 'kamaz', 'bus'], UZUN = [4.17, 3.5, 4.17, 4.97, 5.05, 5, 6.7, 10.5];
const BO = ['#f1f3f5', '#f1f3f5', '#e4e7ea', '#c2c8cf', '#8b929b', '#2a2d33', '#14161a', '#8f1d24', '#1e3a7f', '#d9c9a3', '#3f7d4a'];

// ================================================================ Ko'cha
export function yangiYol({ ovoz = () => {}, yordam = 0 } = {}) {
  const t0 = yordam * 100, g = { t: t0, boshqar: '', o: { x: 0, z: 14.4, yaw: PI, pitch: -.02, v: 0, tana: PI, faza: 0, mx: 0, mz: 14.4, my: PI, mp: -.02 }, kam: 0, zum: 1, asbob: { telefon: 0, stabil: 0, operator: 0 }, jonli: false, odamlar: [], mosh: [], salomT: 0, op: { x: .9, z: 13.6, yaw: PI, faza: 0, v: 0 }, k: { x: 0, y: 1.7, z: 12.4 }, qol: 0 };
  // Yurib yurganlar: x = boshi + tezlik * vaqt (shuning uchun istalgan vaqtdan boshlasa bo'ladi)
  for (let i = 0; i < 32; i++) { const uz = i % 5 < 3, yon = random() < .5 ? 1 : -1, tez = oraliq(.95, 1.55), z = uz ? oraliq(26.75, 27.75) : oraliq(13.7, 15.6), p = odamcha({ yon, tez, yolak: z, z }); if (random() < .2) p.b |= B.telefon; p.x = ((random() * 116 + yon * tez * t0) % 116 + 116) % 116 - 58; p.yaw = -yon * PI / 2; g.odamlar.push(p); }
  for (const [x, z, yaw, ish, o] of TURGAN) g.odamlar.push(odamcha({ x, z, yaw, yaw0: yaw, ish, ...o }));
  for (let i = 0; i < 15; i++) { const yon = i % 2 ? 1 : -1, tur = i === 4 ? 7 : i === 3 ? 2 : i === 7 ? 6 : tanla([0, 0, 1, 1, 2, 3, 4, 5]), vm = tur > 5 ? oraliq(6.5, 7.5) : oraliq(8, 11.5); g.mosh.push({ tur, yon, z: yon > 0 ? 23.6 : 20.5, x: ((i * 29.4 + oraliq(-6, 6) + yon * vm * t0) % 220 + 220) % 220 - 110, v: vm, vm, rang: tur === 2 ? '#e8b51c' : tur === 7 ? '#2f8f5a' : tanla(BO), tor: 0, kut: 0, sig: 0, torm: 0 }); }

  // Tasmadagi hodisalar: y — qayerda turibdi, x — zum, m — kamera turi, q — jihozlari, e — kimdir bilan salomlashdi, f — muxlis keldi
  g.ol = (tur, a, b, c, d) => {
    const o = g.o; if (tur === 'y') { o.mx = a / 100; o.mz = b / 100; o.my = c / 1000; o.mp = d / 1000; if (hypot(o.mx - o.x, o.mz - o.z) > 4) { o.x = o.mx; o.z = o.mz; o.yaw = o.my; o.pitch = o.mp; g.k.y = 0; } }
    else if (tur === 'x') g.zum = a / 100; else if (tur === 'm') { g.kam = a; g.k.y = 0; } else if (tur === 'q') g.asbob = { telefon: a, stabil: b, operator: c }; else if (tur === 'e') { const p = g.odamlar[a]; if (p) { p.salom = 3.6; p.fan = 0; p.tanish = 1; g.salomT = 2.2; } } else if (tur === 'f') { const p = g.odamlar[a]; if (p) p.fan = 16; }
  };
  g.joy = (x, z, yaw, pitch) => Object.assign(g.o, { x, z, yaw, pitch, mx: x, mz: z, my: yaw, mp: pitch });
  const sil = (a, b, k) => a + burFarq(a, b) * k;

  g.yangila = (dt) => {
    g.t += dt; g.salomT = max(0, g.salomT - dt); const o = g.o, t = g.t; if (!g.jonli) { const k = min(1, dt * 7); o.x += (o.mx - o.x) * k; o.z += (o.mz - o.z) * k; o.yaw = sil(o.yaw, o.my, k); o.pitch += (o.mp - o.pitch) * k; }
    const vx = (o.x - (o.ox ?? o.x)) / dt, vz = (o.z - (o.oz ?? o.z)) / dt, v = min(5, hypot(vx, vz)); o.ox = o.x; o.oz = o.z; o.v += (v - o.v) * min(1, dt * 8); { const e = yerY(o.x, o.z) + .05; o.yer = abs((o.yer ?? 9) - e) > .5 ? e : o.yer + (e - o.yer) * min(1, dt * 9); } o.faza += o.v * dt * 4.1;
    const uchinchi = g.kam > 1; o.tana = uchinchi ? sil(o.tana, o.v > .35 ? atan2(-vx, -vz) : o.yaw + PI, min(1, dt * (o.v > .35 ? 9 : 3))) : o.yaw; g.qol += ((g.kam < 2 ? 1 : 0) - g.qol) * min(1, dt * 5);
    // Operator: suratga olayotganda kamera o'rnida, bo'lmasa yonida yuradi
    const f = [-sin(o.yaw), -cos(o.yaw)], op = g.op, ox = g.kam === 2 ? g.k.x : o.x - f[0] * .7 - f[1] * 1.15, oz = chetda(g.kam === 2 ? g.k.z : o.z - f[1] * .7 + f[0] * 1.15), dx = ox - op.x, dz = oz - op.z, d = hypot(dx, dz); if (d > 9) { op.x = ox; op.z = oz; } else if (d > .12) { const s = min(d, min(4.6, d * 2.6) * dt); op.x += dx / d * s; op.z += dz / d * s; op.v += (s / dt - op.v) * min(1, dt * 7); } else op.v += -op.v * min(1, dt * 7);
    op.faza += op.v * dt * 4.1; op.yaw = sil(op.yaw, op.v > .5 && g.kam !== 2 ? atan2(-dx, -dz) : atan2(-(o.x - op.x), -(o.z - op.z)), min(1, dt * 6)); kamJoy(dt); g.odamlar.forEach((p, i) => p.ish ? turgan(p, i, t, dt) : yurgan(p, t, dt)); mashinalar(dt);
  };
  // Operator yo'lga chiqib ketmasin: o'yinchi qaysi trotuarda bo'lsa, u ham o'sha yerda
  const chetda = (z) => g.o.z > YO.yol1 ? max(z, YO.yol1 + .5) : g.o.z < YO.yol0 ? min(z, YO.yol0 - .5) : z;
  // Operator va dron kamerasi asta ergashadi
  function kamJoy(dt) {
    const o = g.o, k = g.k, dr = g.kam === 3, L = dr ? 8.5 : 2.9; let x = o.x + sin(o.yaw) * L, z = o.z + cos(o.yaw) * L; if (!dr && chetda(z) !== z) { z = chetda(z); const s = sin(o.yaw); x = o.x + (abs(s) > .3 ? Math.sign(s) : k.x < o.x ? -1 : 1) * sqrt(max(0, L * L - (z - o.z) ** 2)); }
    const y = dr ? clamp(6.2 - o.pitch * 9, 2.6, 15) : clamp(1.62 - o.pitch * 2.2, .55, 3.4), e = !k.y || g.kam < 2 ? 1 : min(1, dt * (dr ? 1.7 : [0, 5, 3.2, 3.2][g.asbob.operator] || 4));
    k.x += (x - k.x) * e; k.y += (y - k.y) * e; k.z += (z - k.z) * e; if (!dr) { k.z = clamp(k.z, k.x > 13.9 && k.x < 36 ? 2.4 : 12.85, 30); k.x = clamp(k.x, -46, 46); }
  }
  function yurgan(p, t, dt) {
    const o = g.o, dx = o.x - p.x, dz = o.z - p.z, d = hypot(dx, dz); let vx = 0, vz = 0, qara = null;
    if (p.salom > 0) { p.salom -= dt; qara = atan2(-dx, -dz); } else if (p.fan > 0) { p.fan -= dt; qara = atan2(-dx, -dz); if (d > 1.75) { vx = dx / d * 2; vz = dz / d * 2; if (d > 16) p.fan = 0; } }
    else { const chet = abs(p.x - o.x) < 2.6 && abs(p.yolak - o.z) < .85 ? (p.yolak > o.z ? .95 : -.95) : 0; vx = p.yon * p.tez; vz = clamp((clamp(p.yolak + chet, p.yolak > 20 ? 25.9 : 13.3, p.yolak > 20 ? 27.9 : 15.9) - p.z) * 1.6, -1, 1); }
    p.x += vx * dt; p.z += vz * dt; if (p.x * p.yon > 58) p.x -= 116 * p.yon; const v = hypot(vx, vz); p.amp += (min(1, v / 1.3) - p.amp) * min(1, dt * 7); p.faza += v * dt * 4.4; p.yaw = sil(p.yaw, qara ?? atan2(-vx, -vz), min(1, dt * 6)); const yaqin = d < 4.2 && !p.salom ? clamp(burFarq(p.yaw, atan2(-dx, -dz)), -1, 1) * .8 : 0; p.bosh += (yaqin - p.bosh) * min(1, dt * 4); qolYur(p, t, p.salom > 0 || p.fan > 0 && d < 5);
  }
  // Qo'llar: salomlashsa o'ng qo'lini silkitadi, telefoni bo'lsa ko'tarib turadi
  function qolYur(p, t, salom) { const r = p.r; if (salom) { r[0] = 2.75; r[1] = .45 + .4 * sin(t * 9 + p.faza % 1); p.yoy = .32; } else if (p.b & B.telefon) { r[0] = .55; r[1] = 1.55; p.yoy = 0; } else { r[0] = 0; r[1] = .18; p.yoy = 0; } r[2] = 0; r[3] = .18; }
  function turgan(p, i, t, dt) {
    const o = g.o, dx = o.x - p.x, dz = o.z - p.z, d = hypot(dx, dz), r = p.r, s = sin(t * 1.3 + i), b = clamp(burFarq(p.yaw0, atan2(-dx, -dz)), -1.2, 1.2), salom = p.salom > 0; if (salom) p.salom -= dt; p.bosh += ((d < 5 ? b * .85 : sin(t * .37 + i * 2) * .35) - p.bosh) * min(1, dt * 3); p.boshP = 0; r[0] = r[2] = .06 + s * .02; r[1] = r[3] = .22; p.yoy = 0; const q_ = p.ish;
    if (q_ === 'nonvoy') { r[0] = .75 + .55 * sin(t * 2.2); r[1] = .7; r[2] = .6; r[3] = .9; p.boshP = -.25; } else if (q_ === 'choy' || q_ === 'otir') { p.otir = q_ === 'choy' ? .93 : 1; r[0] = .5; r[1] = q_ === 'choy' && (t * .16 + i * .37) % 1 < .3 ? 1.75 : .9; r[2] = .5; r[3] = .85; } else if (q_ === 'telefon') { r[0] = .55; r[1] = 1.6; p.boshP = d < 5 ? 0 : -.32; }
    else if (q_ === 'dutor') { p.otir = 1; r[0] = .55 + .16 * sin(t * 12); r[1] = 1.15; r[2] = .7; r[3] = 1.25 + .1 * sin(t * 3); p.boshP = -.2 + .08 * sin(t * 6); } else if (q_ === 'gap') { r[0] = .5 + .3 * sin(t * 2.7); r[1] = 1.1 + .3 * sin(t * 3.3); } else if (q_ === 'tinglar') { const c = abs(sin(t * 3 + i)); r[0] = r[2] = .75; r[1] = r[3] = 1.25 + c * .1; } else if (q_ === 'sotuvchi') { r[0] = .45 + .1 * s; r[1] = .9; r[2] = .4; r[3] = .8; }
    if (salom) { r[0] = 2.75; r[1] = .45 + .4 * sin(t * 9); p.yoy = .32; } p.yaw = p.yaw0;
  }
  function mashinalar(dt) {
    const o = g.o, yolda = o.z > YO.yol0 - .2 && o.z < YO.yol1 + .2, zebra = abs(o.x) < 2.3 && o.z > 15.9 && o.z < 26.1;
    for (const a of g.mosh) {
      const L = UZUN[a.tur] / 2; let ist = a.vm, sabab = 0; for (const b of g.mosh) { if (b === a || b.yon !== a.yon) continue; const d = (b.x - a.x) * a.yon; if (d > 0 && d < 26) ist = min(ist, max(0, (d - L - UZUN[b.tur] / 2 - 2) * .9)); }
      if (yolda && abs(o.z - a.z) < 1.7) { const d = (o.x - a.x) * a.yon; if (d > 0 && d < 22) { ist = min(ist, max(0, (d - L - 1.6) * .8)); sabab = 1; } } if (zebra) { const d = -3.1 - a.x * a.yon; if (d > L - 1 && d < 24) { ist = min(ist, max(0, (d - L) * .8)); if (d < L + 6) sabab = 0; } }
      if (a.tur === 7) { const d = -(a.x + 36); if (a.kut >= 0 && a.x > -36.2 && a.x < 2) ist = min(ist, max(.5, (a.x + 36) * .8)); if (abs(d) < .6 && a.kut >= 0) { a.kut += dt; ist = 0; if (a.kut > 7) a.kut = -1; } if (a.x > 10) a.kut = 0; a.z = 20.5 - 2.1 * max(0, 1 - ((a.x + 36) / 15) ** 2); }
      const dv = clamp(ist - a.v, -10 * dt, 3.2 * dt); a.torm += ((dv < -1.5 * dt || a.v < .4 ? 1 : 0) - a.torm) * min(1, dt * 9); a.v = max(0, a.v + dv); a.x += a.v * a.yon * dt; if (a.x * a.yon > 110) a.x -= 220 * a.yon;
      if (sabab && a.v < 1.2) { a.sig += dt; if (a.sig > 1.3) { a.sig = -2.6; ovoz('signal', a.tur > 5 ? 1 : 0); g.signal = 1; } } else if (a.sig > 0) a.sig = 0; else a.sig = min(0, a.sig + dt);
    }
  }

  // ---------------------------------------------------------------- Telefon kamerasi: qayerda va qayoqqa qarab turibdi
  g.kamera = () => {
    const o = g.o, t = g.t, a = g.asbob, yur = .35 + min(1, o.v / 2.4) * 1.5, s = (g.kam === 3 ? .0012 : g.kam === 2 ? [0, .011, .0028, .002][a.operator] : [.017, .012, .0035, .0008][a.stabil]) * yur, n1 = (sin(t * 6.1) + .6 * sin(t * 10.7 + 1.3) + .3 * sin(t * 23.1)) * s, n2 = (sin(t * 8.2 + 2) + .5 * sin(t * 14.3)) * s, n3 = sin(t * 4.1 + .7) * s * .8;
    const y = o.yaw + n1, p = clamp(o.pitch + n2, -1.35, 1.35), yer = o.yer ?? yerY(o.x, o.z) + .05, K = (f, z = 1) => 2 * atan(tan(f * PI / 360) * (g.keng || 1) / z) * 180 / PI, b = abs(sin(o.faza)) * .02 * (a.stabil > 1 ? .25 : 1) * min(1, o.v);
    if (g.kam === 1) { const L = [.78, 1.2, .95, 1][a.stabil], f = [-sin(y), -cos(y)], r = [cos(y), -sin(y)]; return { p: [o.x + f[0] * L, 1.63 + yer + b - p * .35, o.z + f[1] * L], t: [o.x + r[0] * -.16, 1.53 + yer + b, o.z + r[1] * -.16], fov: K(60), bur: n3 }; }
    if (g.kam > 1) { const k = g.k, u = g.kam === 3 ? .6 : 1.25; return { p: [k.x + n1 * 2, k.y + yer + n2 * 2, k.z], t: [o.x + n1 * 3, u + yer + n2 * 3, o.z], fov: K(g.kam === 3 ? 52 : 50), bur: n3 }; }
    const f = [-sin(y) * cos(p), sin(p), -cos(y) * cos(p)], P = [o.x - sin(o.yaw) * .34, 1.52 + yer + b, o.z - cos(o.yaw) * .34]; return { p: P, t: [P[0] + f[0], P[1] + f[1], P[2] + f[2]], fov: K(57, g.zum), bur: n3 };
  };
  // Kadrda nimalar ko'rinyapti: eng aniq ko'ringani birinchi
  g.kadrda = (asp = 16 / 9) => {
    const k = g.kamera(), f = [k.t[0] - k.p[0], k.t[1] - k.p[1], k.t[2] - k.p[2]], l = hypot(...f); f[0] /= l; f[1] /= l; f[2] /= l; const rl = hypot(f[2], f[0]) || 1, r = [-f[2] / rl, 0, f[0] / rl], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], T = tan(k.fov * PI / 360), out = [];
    for (const id in NARSA) {
      const n = NARSA[id]; let v, uz; if (n.yon) { if (g.kam !== 0 || g.zum < 3) continue; v = n.yon; uz = 0; } else { v = [n.x - k.p[0], n.y - k.p[1], n.z - k.p[2]]; uz = hypot(...v); if (uz > n.uz * (g.kam === 0 ? sqrt(g.zum) : g.kam === 3 ? 1.6 : 1)) continue; }
      const d = v[0] * f[0] + v[1] * f[1] + v[2] * f[2]; if (d < (uz ? .3 : .2)) continue; const sx = (v[0] * r[0] + v[1] * r[1] + v[2] * r[2]) / (d * T * asp), sy = (v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) / (d * T), kat = uz ? n.r / (d * T) : g.zum / 7; if (abs(sx) > .86 || abs(sy) > 1.05 || kat < .1) continue; out.push({ id, sx, sy, uz, kat, kuch: min(1, kat * 1.5) * (1 - min(.9, hypot(sx, sy * .7) * .75)) });
    } return out.sort((a, b) => b.kuch - a.kuch);
  };
  // Yaqinda turgan odam (salomlashish uchun)
  g.yaqin = (uz = 2.7) => { let eng = uz, j = -1; g.odamlar.forEach((p, i) => { if (p.salom > 0 || p.ish === 'dutor') return; const d = hypot(p.x - g.o.x, p.z - g.o.z); if (d < eng) { eng = d; j = i; } }); return j; };
  // Muxlis bo'ladigan odam: shu tomondagi trotuarda, 4-13 metr narida
  g.muxlis = () => { const o = g.o, l = g.odamlar.map((p, i) => [p, i]).filter(([p]) => !p.ish && !p.tanish && !p.fan && (p.z > 20) === (o.z > 20) && hypot(p.x - o.x, p.z - o.z) > 4 && hypot(p.x - o.x, p.z - o.z) < 13); return l.length && (o.z < 16.6 || o.z > 25.4) ? l[floor(Math.random() * l.length)][1] : -1; };
  g.ball = () => 0; g.kochir = () => {}; g.bos = () => {}; return g;
}
