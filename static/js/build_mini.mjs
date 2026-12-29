// Telegram mini app'ni (miniapp/ papkasi) yig'adi:  node static/js/build_mini.mjs
//   miniapp/poyga.js    — neon poyga: static/js/mini_poyga.js + mini_muhit.js + mini_ovoz.js + three.js (kutubxonalar 2-oyin/node_modules dan, u yerda hech narsa o'zgarmaydi)
//   miniapp/avto/*.bin  — mashinalar: Neon shahardagi haqiqiy modellarning yengil nusxasi (static/shuto/ustaxona.js yasaydi)
// Qolgan fayllar (index.html, ilova.js, uslub.css) qo'lda yozilgan, yig'ilmaydi. Mashina shakli o'zgarsa: avval build_shuto.mjs, keyin shu.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const faqatJs = process.argv.includes('--js'); // mashinalar o'zgarmagan bo'lsa: faqat poyga.js
const game = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) || path.join(root, '..', '2-oyin'));
const out = path.join(root, 'miniapp'), avto = path.join(out, 'avto');
const need = createRequire(path.join(game, 'package.json'));
const esbuild = need('esbuild');

// 1. Mashinalar
globalThis.self = globalThis;
let javob = null; globalThis.postMessage = (m) => { javob = m; };
if (!faqatJs) (0, eval)(fs.readFileSync(path.join(root, 'static', 'shuto', 'ustaxona.js'), 'utf8'));
const yasa = (ish) => { javob = null; globalThis.onmessage({ data: { n: 1, tune: {}, ...ish } }); return javob; };

const FAYL = { mashina: 'shuto_mashina.js', avto: 'shuto_mashinalar.js', zavod: 'shuto_kuzov.js', boyoq: 'shuto_boyoq.js', oqim: 'shuto_oqim.js', yangi: 'shuto_yangi.js' };
const royxat = await esbuild.build({
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
  stdin: { resolveDir: path.join(game, 'src'), contents: "export { HAQIQIY, modeli, olcham } from 'mahalla:avto';" },
  plugins: [{ name: 'mahalla', setup(b) {
    b.onResolve({ filter: /^mahalla:/ }, (a) => ({ path: a.path, namespace: 'mahalla' }));
    b.onLoad({ filter: /./, namespace: 'mahalla' }, (a) => ({ contents: fs.readFileSync(path.join(root, 'static', 'js', FAYL[a.path.slice(8)]), 'utf8'), resolveDir: path.join(game, 'src'), loader: 'js' }));
  } }],
});
const tmp = path.join(fs.mkdtempSync(path.join(need('node:os').tmpdir(), 'mini-')), 'avto.mjs');
fs.writeFileSync(tmp, royxat.outputFiles[0].text);
const { HAQIQIY, modeli, olcham } = await import(pathToFileURL(tmp));
fs.rmSync(path.dirname(tmp), { recursive: true });

// Yaqindan ko'rinadigan mashinada yorug'lik yo'nalishi aniqroq: uchta emas, ikkita 16 bitli son (sakkizyoqqa yoyilgan), joyi 8 bitlinikicha
const okta = (N) => {
  const n = N.length / 4, A = new Int16Array(n * 2);
  for (let i = 0; i < n; i += 1) {
    const [x, y, z] = [0, 1, 2].map((k) => N[i * 4 + k]), l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let u = x / l, v = y / l;
    if (z < 0) [u, v] = [(1 - Math.abs(v)) * (u < 0 ? -1 : 1), (1 - Math.abs(u)) * (v < 0 ? -1 : 1)];
    A[i * 2] = Math.round(u * 1023) * 32; A[i * 2 + 1] = Math.round(v * 1023) * 32;
  }
  return A;
};
const pad = (n) => (4 - (n % 4)) % 4;
/** Bir nechta bo'lak -> bitta siqilgan fayl: sarlavha (JSON), keyin sonlar. Nuqtalar 16 bitli songa yaxlitlanadi (xatosi 0,1 mm). */
function joyla(head, parts) {
  const bufs = [], list = parts.map(({ g, ...o }) => {
    const n = g.p.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    if (n > 65535) throw new Error('nuqtalar juda ko\'p');
    for (let i = 0; i < n * 3; i += 1) { lo[i % 3] = Math.min(lo[i % 3], g.p[i]); hi[i % 3] = Math.max(hi[i % 3], g.p[i]); }
    const size = hi.map((v, k) => Math.max(1e-4, v - lo[k])), pos = new Uint16Array(n * 3);
    for (let i = 0; i < n * 3; i += 1) pos[i] = Math.round((g.p[i] - lo[i % 3]) / size[i % 3] * 65535);
    const okt = g.n instanceof Int16Array;
    for (const a of [pos, okt ? okta(g.n) : g.n, g.c, g.a, Uint16Array.from(g.i)]) { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); bufs.push(b, Buffer.alloc(pad(b.length))); }
    return { ...o, ...(okt ? { okt: 1 } : {}), n, i: g.i.length, lo: lo.map((v) => +v.toFixed(5)), size: size.map((v) => +v.toFixed(5)) };
  });
  let text = JSON.stringify({ ...head, parts: list }); text += ' '.repeat(pad(text.length + 4));
  const len = Buffer.alloc(4); len.writeUInt32LE(text.length);
  return zlib.gzipSync(Buffer.concat([len, Buffer.from(text, 'latin1'), ...bufs]), { level: 9 });
}
let jami = 0, oqim = Buffer.alloc(0);
if (!faqatJs) {
fs.rmSync(avto, { recursive: true, force: true }); fs.mkdirSync(avto, { recursive: true });
for (const id of HAQIQIY) {
  if (id === 'taxi') continue;
  const d = yasa({ id, q: .5 }), D = olcham(id);
  const parts = [{ g: d.body }, ...(d.shisha ? [{ g: d.shisha, oyna: 1 }] : []), ...d.wheels.flatMap((w) => [w.geo, w.still].map((g, k) => ({ g, w: [w.x, w.y, w.z, w.r].map((v) => +v.toFixed(4)), front: w.front, turn: !k })))];
  const f = joyla({ o: [D.L, D.W, D.H], color: D.color, plate: d.plate.map((p) => p.map((v) => +v.toFixed(4))) }, parts);
  fs.writeFileSync(path.join(avto, `${id}.bin`), f); jami += f.length;
}
// Yo'ldagi mashinalar: hammasi bitta faylda, har biri bitta bo'lak
const OQIM = ['jiguli', 'damas', 'taxi', 'tesla', 'range', 'bmw', 'kamaz', 'bus'];
oqim = joyla({}, OQIM.map((id) => { const D = olcham(id); return { id, o: [D.L, D.W, D.H], color: D.color, g: yasa({ id, q: .16, bitta: .05 }).body }; }));
fs.writeFileSync(path.join(avto, 'oqim.bin'), oqim);
}

// 2. Poyga
const TUR = Object.fromEntries(['sedan', 'suv', 'super', 'hyper', 'van', 'truck', 'bus', 'cyber', 'fly'].map((style) => [style, modeli({ id: '-', style })]));
const js = await esbuild.build({
  entryPoints: [path.join(root, 'static', 'js', 'mini_poyga.js')], bundle: true, write: false, minify: true, format: 'iife', target: 'es2020', legalComments: 'none', logLevel: 'error',
  nodePaths: [path.join(game, 'node_modules')], define: { MODEL: JSON.stringify([...HAQIQIY].filter((id) => id !== 'taxi')), TUR: JSON.stringify(TUR) },
});
fs.writeFileSync(path.join(out, 'poyga.js'), js.outputFiles[0].text);
const kb = (n) => `${Math.round(n / 1024)} KB`;
console.log(`poyga.js ${kb(js.outputFiles[0].text.length)} (siqilganda ${kb(zlib.gzipSync(js.outputFiles[0].text).length)}), yo'ldagi mashinalar ${kb(oqim.length)}, ${HAQIQIY.size - 1} ta mashina ${kb(jami)}`);
