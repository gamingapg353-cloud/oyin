// Alohida oqim (Worker): shahardagi haqiqiy mashinalarni yasab beradi, shunda o'yin qotib qolmaydi.
// static/js/build_shuto.mjs yig'adi -> static/shuto/ustaxona.js
//   { n, id, tune, q }      -> o'z mashinangiz: kuzovi va g'ildiraklari alohida
//   { ..., style }          -> Mahalla uchun: aniq modeli bo'lmasa turiga yaqini, o — o'lchamlari (uzunligi, eni, balandligi, o'rtasi)
//   javobda shisha         -> oynalar va fara qopqoqlari (tiniq qatlam): alohida chiziladi, uzoqdagi mashinada yo'q
//   { n, id, q, bitta: e }  -> yo'lovchi mashina: hammasi bitta bo'lakda (q kichik bo'lsa e metrgacha soddalashadi)
import { avto, modeli, olcham } from 'mahalla:avto';

const NOM = ['position', 'normal', 'aC', 'aP'];
const ol = (g) => NOM.map((n) => g.attributes[n].array);

// Yo'nalishi (normali) nol bo'lib qolgan uchga o'z uchburchaginikini beradi: nol yo'nalish ekranda oq dog' bo'lib chiqadi
function yonalish(P, N) {
  const M = N instanceof Int16Array ? 32767 : 127;
  for (let i = 0; i < P.length / 3; i += 1) if (!N[i * 4] && !N[i * 4 + 1] && !N[i * 4 + 2]) {
    const t = (i - (i % 3)) * 3, [ax, ay, az, bx, by, bz] = [3, 4, 5, 6, 7, 8].map((k) => P[t + k] - P[t + (k % 3)]);
    const n = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx], l = Math.hypot(...n);
    for (let k = 0; k < 3; k += 1) N[i * 4 + k] = l > 1e-9 ? Math.round((n[k] / l) * M) : k === 1 ? M : 0;
  }
}

// Bir xil uchlarni birlashtiradi: xotira ham, chizish ham yengillashadi
function zich([P, N, C, A]) {
  yonalish(P, N);
  const n = P.length / 3, n32 = new Int32Array(N.buffer), w = n32.length / n, c32 = new Int32Array(C.buffer), a32 = new Int32Array(A.buffer), q = new Int32Array(n * 3), idx = new Uint32Array(n), size = 1 << Math.ceil(Math.log2(n * 2 + 2)), T = new Int32Array(size).fill(-1), from = [];
  for (let i = 0; i < n * 3; i += 1) q[i] = Math.round(P[i] * 5000);
  for (let i = 0; i < n; i += 1) {
    const a = q[i * 3], b = q[i * 3 + 1], c = q[i * 3 + 2]; let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791) ^ Math.imul(n32[i * w], 2654435) ^ Math.imul(n32[i * w + w - 1], 40503) ^ c32[i] ^ Math.imul(a32[i], 31)) >>> 0; h &= size - 1;
    for (;;) { const k = T[h]; if (k < 0) { T[h] = from.length; idx[i] = from.length; from.push(i); break; } const j = from[k]; if (q[j * 3] === a && q[j * 3 + 1] === b && q[j * 3 + 2] === c && n32[j * w] === n32[i * w] && n32[j * w + w - 1] === n32[i * w + w - 1] && c32[j] === c32[i] && a32[j] === a32[i]) { idx[i] = k; break; } h = (h + 1) & (size - 1); }
  }
  const m = from.length, p = new Float32Array(m * 3), out = [new Int32Array(m * w), new Int32Array(m), new Int32Array(m)];
  from.forEach((i, k) => { p[k * 3] = P[i * 3]; p[k * 3 + 1] = P[i * 3 + 1]; p[k * 3 + 2] = P[i * 3 + 2]; for (let e = 0; e < w; e += 1) out[0][k * w + e] = n32[i * w + e]; out[1][k] = c32[i]; out[2][k] = a32[i]; });
  return { p, n: new N.constructor(out[0].buffer), c: new Uint8Array(out[1].buffer), a: new Uint8Array(out[2].buffer), i: m < 65536 ? Uint16Array.from(idx) : idx };
}

// G'ildiraklari bilan bitta bo'lak: ikkala tomoni ham (chapi — aksi)
function bitta(car) {
  const L = [[ol(car.body), 1, 0, 0, 0]]; for (const w of car.wheels) for (const g of [w.geo, w.still]) for (const s of [1, -1]) L.push([ol(g), s, s * w.x, w.y, w.z]);
  const n = L.reduce((a, [g]) => a + g[0].length / 3, 0), P = new Float32Array(n * 3), R = [new L[0][0][1].constructor(n * 4), new Uint8Array(n * 4), new Uint8Array(n * 4)]; let at = 0;
  for (const [g, s, x, y, z] of L) for (let i = 0, m = g[0].length / 3; i < m; i += 1, at += 1) {
    const j = s < 0 && i % 3 ? i + (i % 3 === 1 ? 1 : -1) : i; P[at * 3] = g[0][j * 3] * s + x; P[at * 3 + 1] = g[0][j * 3 + 1] + y; P[at * 3 + 2] = g[0][j * 3 + 2] + z;
    for (let k = 0; k < 3; k += 1) for (let e = 0; e < 4; e += 1) R[k][at * 4 + e] = g[k + 1][j * 4 + e] * (s < 0 && !k && !e ? -1 : 1);
  }
  return [P, ...R];
}

// Uzoqdagi mashina uchun: e metrdan yaqin uchlar bitta nuqtaga yig'iladi, yo'qolib ketgan uchburchaklar tashlanadi
function sodda([P, ...R], e) {
  const m = P.length / 3, T = new Map(), at = new Int32Array(m), S = [];
  for (let i = 0; i < m; i += 1) {
    const h = [0, 1, 2].map((k) => Math.round(P[i * 3 + k] / e + (k ? .5 : 0))), key = ((h[0] + 512) * 1024 + h[1] + 512) * 1024 + h[2] + 512; let j = T.get(key); if (j === undefined) { T.set(key, j = S.length); S.push([0, 0, 0, 0]); }
    const s = S[j]; at[i] = j; for (let k = 0; k < 3; k += 1) s[k] += P[i * 3 + k]; s[3] += 1;
  }
  const qol = []; for (let i = 0; i < m; i += 3) if (at[i] !== at[i + 1] && at[i + 1] !== at[i + 2] && at[i] !== at[i + 2]) qol.push(i, i + 1, i + 2);
  const p = new Float32Array(qol.length * 3), out = R.map((a) => new a.constructor(qol.length * 4));
  qol.forEach((i, t) => { const s = S[at[i]]; for (let k = 0; k < 3; k += 1) p[t * 3 + k] = s[k] / s[3]; out.forEach((a, r) => { for (let k = 0; k < 4; k += 1) a[t * 4 + k] = R[r][i * 4 + k]; }); });
  return [p, ...out];
}

onmessage = ({ data: { n, id, style, tune, q, bitta: b } }) => {
  const nom = style ? modeli({ id, style }) : id, car = b ? avto(nom, tune, q, false) : avto(nom, tune, q), d = { n, plate: car.plate };
  if (style) { const D = olcham(nom); d.o = [D.L, D.W, D.H, D.tepa(0)]; }
  if (b) d.body = zich(q < .2 ? sodda(bitta(car), b) : bitta(car));
  else { d.body = zich(ol(car.body)); if (car.shisha) d.shisha = zich(ol(car.shisha)); d.wheels = car.wheels.map((w) => ({ x: w.x, y: w.y, z: w.z, r: w.r, front: w.front, geo: zich(ol(w.geo)), still: zich(ol(w.still)) })); }
  const list = [d.body, ...(d.shisha ? [d.shisha] : []), ...(d.wheels || []).flatMap((w) => [w.geo, w.still])].flatMap((g) => Object.values(g).map((v) => v.buffer));
  postMessage(d, list);
};
