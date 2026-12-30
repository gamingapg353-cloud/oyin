// «Neon shahar» ni (yonidagi «2-oyin» papkasi) saytga tayyorlaydi:  node static/js/build_shuto.mjs
// 2-oyin papkasidan faqat o'qiydi, unda hech narsani o'zgartirmaydi. Shahar dizayni ham o'zgarmaydi: o'yin kodi
// o'z holicha yig'iladi. Yig'ish paytida faqat pastdagi patch() lar qo'shiladi: nomi, uylar paneliga ulanish,
// har kimning Mahalladagi o'z mashinasi (static/js/shuto_mashina.js), haqiqiy mashinalarning shakli (static/js/shuto_mashinalar.js,
// ularni yasaydigan zavod — static/js/shuto_kuzov.js, bo'yog'i va oynasi — static/js/shuto_boyoq.js, Blender'da
// yasalganlarining faylini o'qish — static/js/avto_fayl.js) va shaharning kattalashgani (static/js/shuto_katta.mjs).
//   static/shuto/shahar.js   — o'yin
//   static/shuto/kvartal.js  — uning alohida oqimi: yaqin kvartallarning mayda qismlarini yasaydi (static/js/shuto_kvartal.js)
//   static/shuto/ustaxona.js — ikkinchi oqim: mashinalarni yasaydi (static/js/shuto_ustaxona.js)
//   static/shuto/shahar.css  — uning ko'rinishi (style.css ning o'zi)
//   static/shuto/poygalar.json — poygalar yo'li (server uzunligini shundan biladi)
//   static/shuto/uylar.json  — ko'chaga qaragan binolar: joyi, manzili, narxi (server ham shundan o'qiydi)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { KATTA } from './shuto_katta.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const game = path.resolve(process.argv[2] || path.join(root, '..', '2-oyin'));
const src = path.join(game, 'src');
const out = path.join(root, 'static', 'shuto');
const need = createRequire(path.join(game, 'package.json'));
const esbuild = need('esbuild');

// Faylning ko'rsatilgan joylarini almashtiradi: [nima, nimaga]. Joy topilmasa (2-oyin o'zgargan bo'lsa) to'xtaydi.
// KATTA (shaharni kattalashtirish) dagi almashtirishlar har doim birinchi qo'yiladi. bigger() — faqat shular kerak
// bo'lgan qolgan fayllar uchun.
const patch = (file, ...own) => ({
  name: file,
  setup(b) {
    const edits = [...(KATTA[file] || []), ...own];
    b.onLoad({ filter: new RegExp(`[\\\\/]src[\\\\/]${file.replace('.', '\\.')}$`) }, (a) => {
      let text = fs.readFileSync(a.path, 'utf8').replace(/\r\n/g, '\n');
      for (const [find, put] of edits) {
        if (text.split(find).length !== 2) throw new Error(`${file}: joy topilmadi (2-oyin o'zgargan): ${find.slice(0, 80)}`);
        text = text.replace(find, () => put);
      }
      return { contents: text, loader: 'js' };
    });
  },
});
const bigger = (...but) => Object.keys(KATTA).filter((f) => !but.includes(f)).map((f) => patch(f));
const common = { bundle: true, write: false, target: 'es2022', legalComments: 'none', logLevel: 'silent' };

// O'zimizning qo'shimchalar (static/js papkasida), import nomi -> fayl
const FAYL = { mashina: 'shuto_mashina.js', avto: 'shuto_mashinalar.js', zavod: 'shuto_kuzov.js', boyoq: 'shuto_boyoq.js', fayl: 'avto_fayl.js', oqim: 'shuto_oqim.js', yangi: 'shuto_yangi.js' };
const mahalla = {
  name: 'mahalla',
  setup(b) {
    b.onResolve({ filter: /^mahalla:/ }, (a) => ({ path: a.path, namespace: 'mahalla' }));
    b.onLoad({ filter: /./, namespace: 'mahalla' }, (a) => ({ contents: fs.readFileSync(path.join(root, 'static', 'js', FAYL[a.path.slice(8)]), 'utf8'), resolveDir: src, loader: 'js' }));
  },
};

// 1. O'yin
const LOGO = '<b>SHUTO</b><span>RYUJIN</span>', NOM = '<b>NEON</b><span>SHAHAR</span>'; // shahar nomi shu yerda
const END = "cls.remove('load'); const L = $('#load');";
const js = await esbuild.build({
  ...common, entryPoints: [path.join(src, 'main.js')], minify: true, format: 'iife',
  plugins: [
    mahalla,
    patch('main.js',
      ["import { Hud, fmt } from './hud.js';", "import { Hud, fmt } from './hud.js'; import { OwnCar, OWN, paints, startCar, nextCar, nextPaint, qosh } from 'mahalla:mashina';"],
      ["import { U, makeNoise, kitMat } from './mats.js';", "import { U, makeNoise, kitMat, reg } from './mats.js'; import { G, QG } from './geo.js';"],
      ["import { Race, EVENTS, at } from './race.js';", "import { Race, EVENTS, at, buildPath } from './race.js';"],
      [LOGO, NOM],
      ['`shuto-ryujin-${Date.now()}.png`', '`neon-shahar-${Date.now()}.png`'],
      ['const models = []; const model = i => models[i] ||= new CarModel(i, PAINTS[set.paint][1], { interior: true });',
        'startCar(set); const models = []; const model = i => models[i] ||= new (CARS[i].own ? OwnCar : CarModel)(i, paints(i)[set.pnt[i]][1], { interior: true });'],
      ['car() { set.car = (set.car + 1) % CARS.length; set.paint = set.pnt[set.car];', 'car(n) { if (app.qulf && !(n >= 0)) return hud.toast(app.qulf, ""); set.car = n >= 0 ? n : nextCar(set.car); set.paint = set.pnt[set.car] || 0;'],
      ['player.model = model(set.car); player.model.paint(PAINTS[set.paint][1]);', 'player.model = model(set.car); player.model.paint(paints(set.car)[set.paint][1]);'],
      ["set.paint = set.pnt[set.car] = (set.paint + 1) % PAINTS.length; player.model.paint(PAINTS[set.paint][1]); save(); hud.toast(PAINTS[set.paint][0], 'Paint');",
        "if (CARS[set.car].own?.vaqtincha) return; set.paint = nextPaint(set); player.model.paint(paints(set.car)[set.paint][1]); save(); hud.toast(paints(set.car)[set.paint][0], 'Paint');"],
      ["['Paint', PAINTS[set.paint][0], 'V'", "['Paint', paints(set.car)[set.paint][0], 'V'"],
      // Sifat avtomatik o'zgarganda ekran bir kadr qorayib qolmasin: o'lchov almashgach darrov qayta chiziladi
      ['scale = s; quality(); cool = 1.5;', 'scale = s; quality(); render(); cool = 1.5;'],
      ["await say('CALLING THE RIVALS', .9);", "await say('POLISHING THE CAR', .86); await Promise.race([player.model.ready, new Promise((r) => setTimeout(r, 8000))]); await say('CALLING THE RIVALS', .9);"],
      // Jonli qism (static/shuto/jonli.js va boshqalar) uchun ulanish joylari. Ular bo'lmasa o'yin avvalgidek ishlaydi
      ["touch: {}, ui: null, act: {} };", "touch: {}, ui: null, act: {}, extra: [] };"],
      ['const step = dt => {', 'const step = dt => { app.onstep?.(dt);'],
      ['player.walls(h, race.bars);', 'if (app.maydon) app.maydon(h); else player.walls(h, race.bars);'],
      ['const rv = player.collide(c, c.m ? .7 : .8); if (rv > .5 && !c.m) {', 'const rv = c.yumshoq ? 0 : player.collide(c, c.m ? .7 : .8); if (rv > .5) app.ontegdi?.(c, rv); if (rv > .5 && !c.m && !c.dost) {'],
      ['for (const c of [...race.rivals, ...(busyRoad', 'for (const c of [...race.rivals, ...app.extra, ...(busyRoad'],
      ['player.apply(dt); if (busyRoad)', 'player.apply(dt); app.after?.(dt); if (busyRoad)'],
      ['if (player.hit > 0) { const h = player.hit;', 'if (player.hit > 0) { const h = player.hit; app.onhit?.(h);'],
      ["if (n === 'finish') hud.finish(race.done, race.show); };", "if (n === 'finish') hud.finish(race.done, race.show); app.onev?.(n); };"],
      ['post.finish(cam); qEnd();', 'post.finish(cam); app.oyna?.(); qEnd();'],
      ['if (window.__hold) return; input();', 'if (window.__hold) return; if (app.kino) return app.kino(dt, raw); input();'],
      ["if (app.ui !== 'menu') rig.update(dt, player, inp.look, dragon);", "if (app.ui !== 'menu') rig.update(dt, app.koz || player, inp.look, dragon); if (!app.ui) app.kamera?.(dt);"],
      [END, `window.shuto = { app, cam, cars: OWN.length, player: () => player, map: () => hud.map, edge: 2996, toast: (a, b) => hud.toast(a, b),
        THREE, scene, renderer, render, post, U, G, QG, kitMat, reg, city, hud, rig, race, fx, sound, dragon, people, lands, air, keys, inp, set, near, ui, busy, road, models, applyCam, Vehicle, OwnCar, CARS, OWN, EVENTS, buildPath, at, qosh: (own) => qosh(own, set) }; dispatchEvent(new Event('shuto')); ${END}`]),
    patch('hud.js', [`</u>${LOGO}</div>';`, `</u>${NOM}</div>';`], ['if (this.n % 2) this.mini.draw(a); else', 'if (this.n % 2) { this.mini.draw(a); a.onmini?.(this.mini); } else'], ['<b>SHUTO</b></div><em>', '<b>NEON</b></div><em>']),
    patch('map.js', [LOGO, NOM]),
    // Katta mashinada (avtobus, KAMAZ) kamera uzoqroqdan qaraydi, kapot ko'rinishi va devor uning o'lchovida
    patch('camera.js',
      ['e = this.oy, d = D + k * 1.1, r = d * cos(e); P.set(c.x - x * r, max(.35, H + d * sin(e)), c.z - z * r); T.set(c.x + x * L * cos(e), LY, c.z + z * L * cos(e));',
        'e = this.oy, q = c.model.far || 1, d = D * q + k * 1.1, r = d * cos(e); P.set(c.x - x * r, max(.35, H * q + d * sin(e)), c.z - z * r); T.set(c.x + x * L * cos(e), LY * q, c.z + z * L * cos(e));'],
      ['P.set(0, 1.20, -.62); T.set(0 + sin(this.ox) * -6, 1.0 + this.oy * -3, -.62 - 8 * cos(this.ox));',
        'const [hy, hz] = m.hood || [1.20, -.62]; P.set(0, hy, hz); T.set(0 + sin(this.ox) * -6, hy - .2 + this.oy * -3, hz - 8 * cos(this.ox));']),
    patch('vehicle.js',
      // Nitro (player.nitro 0..1) va shikastlangan mashinaning kuchi (player.kuch); maydon balandligi (player.y)
      ['sp = abs(vf), top = S.top / 3.6;', 'sp = abs(vf), nit = this.nitro || 0, top = S.top / 3.6 * (1 + .2 * nit);'],
      ['acc += inp.gas * S.acc * (1 - k * k)', 'acc += inp.gas * S.acc * (this.kuch ?? 1) * (1 + .75 * nit) * (1 - k * k)'],
      ['m.root.position.set(this.x, 0, this.z);', 'm.root.position.set(this.x, this.y || 0, this.z);'],
      // Uzun mashinaning (avtobus, KAMAZ) o'rtasi ham tekshiriladi: burchakni kesib, ustunning ichidan o'tib ketmasin
      ['for (const o of [1.35, -1.35]) {', 'const half = this.model.half || 1.35; for (const o of half > 2.2 ? [half, -half, 0] : [half, -half]) {'],
      // Yo'lak burchagi 3.2 m yoy bilan yumaloqlangan (ground.js dagi k), devor esa to'rtburchak edi: burchakda bo'm-bo'sh
      // asfaltda 1.8 m gacha ko'rinmas to'siq turardi. Endi devor yo'lakning ko'rinib turgan chetiga aynan mos
      ['{ if (ax < az) { nx = -sign(gx); d = ax; } else { nz = -sign(gz); d = az; } }',
        '{ const R = 3.2 + 1.18, ux = R - ax, uz = R - az; if (ux > 0 && uz > 0) { const l = hypot(ux, uz); if (l < R) { nx = -sign(gx) * ux / l; nz = -sign(gz) * uz / l; d = R - l; } } else if (ax < az) { nx = -sign(gx); d = ax; } else { nz = -sign(gz); d = az; } }'],
      ['for (const a of [1.3, 0, -1.3]) for', 'const len = (this.model.half || 1.35) - .05; for (const a of [len, 0, -len]) for']),
    patch('race.js',
      ["import { CarModel, CARS } from './cars.js';", "import { CarModel, CARS } from './cars.js'; import { rivalPace, raqib } from 'mahalla:mashina';"],
      ['new CarModel(i % 2 ? 1 : i === 2 ? 1 : 0, cols[i])', 'raqib(i, cols[i])'],
      // race.solo — do'stlar bilan poyga: kompyuter raqiblari yo'q, o'rinni race.orin() aytadi
      ['this.rivals = [[7.5, 2.5], [4.2, 6.7], [-1.4, -6.6]].map(', 'this.rivals = (this.solo ? [] : [[7.5, 2.5], [4.2, 6.7], [-1.4, -6.6]].slice(0, this.nechta ?? 3)).map('],
      ['this.pool = this.rivals.map(r => r.m);', 'if (!this.solo && !(this.pool?.length > this.rivals.length)) this.pool = this.rivals.map(r => r.m);'],
      ["if (this.state === 'race') this.pos = 1 + this.rivals.filter", "if (this.state === 'race') this.pos = this.orin ? this.orin() : 1 + this.rivals.filter"],
      ['k: this.event.k + [.06, .03, .0][i],', 'k: (this.event.k + [.06, .03, .0][i]) * (show ? 1 : rivalPace(player.model.type)),']),
    // Yomg'ir tomchilari faqat oynada: bo'yoqda ular oq nuqta va chiziqcha bo'lib, tirnalganga o'xshab qolardi.
    // Bir pikseldan mayda bo'lib qolsa (uzoqdan) asta yo'qoladi
    patch('mats.js',
      ['float k = step(.58, h) * smoothstep(r, r * .55, d) * up * smoothstep(14., 5., vViewPosition.z);',
        'float k = step(.58, h) * smoothstep(r, r * .55, d) * up * smoothstep(14., 5., vViewPosition.z) * step(vP.x, .5) * step(vP.z, .06) * smoothstep(.30, .12, max(fwidth(q.x), fwidth(q.y)));'],
      ['export function shinyMat(o = {}) {', 'export const AKS = { t: null };\nexport function shinyMat(o = {}) {'],
      ['  m.userData.paint = o.uPaint;', '  m.userData.paint = o.uPaint; if (o.coat) { m.envMap = AKS.t; m.envMapIntensity = 1; m.onBeforeRender = () => { m.envMap = AKS.t; }; }']),
    // Mashinalar uchun alohida aks xaritasi: shaharnikida ikkita yorqin chiroq tasmasi bor, ular kapot egilgan joyda
    // "tabassum"ga o'xshagan oq chiziq bo'lib qolardi. Mashinanikida — tepadan tushgan yumshoq yorug'lik. Shaharniki o'zgarmaydi
    patch('cars.js',
      ["import { shinyMat, U, reg } from './mats.js';", "import { shinyMat, U, reg, AKS } from './mats.js';"],
      ['const pm = new THREE.PMREMGenerator(renderer); let rt = null;', 'const pm = new THREE.PMREMGenerator(renderer); let rt = null, rtM = null;'],
      ['n: v(q.neon) }, vertexShader:', 'n: v(q.neon), yu: v(0) }, vertexShader:'],
      ['uniform vec3 a, b, c; uniform float n;', 'uniform vec3 a, b, c; uniform float n, yu;'],
      ['k += n * (vec3(.1, 2.2, 1.9)', 'k += n * mix(1., .3, yu) * (vec3(.1, 2.2, 1.9)'],
      ['k += vec3(1.5, 1.35, 1.15) * smoothstep(.985, .995, e.y) * 2.;', 'if (yu > .5) k += vec3(1.5, 1.38, 1.2) * .12 * smoothstep(.10, 1., e.y); else { k += vec3(1.5, 1.35, 1.15) * smoothstep(.985, .995, e.y) * 2.;'],
      ['smoothstep(.06, .03, abs(e.x + .32)) * smoothstep(.55, .75, e.y); gl_FragColor', 'smoothstep(.06, .03, abs(e.x + .32)) * smoothstep(.55, .75, e.y); } gl_FragColor'],
      ['if (rt) rt.dispose(); rt = n;', 'if (rt) rt.dispose(); rt = n; m.uniforms.yu.value = 1; const nM = pm.fromScene(s, .05, .1, 50); AKS.t = nM.texture; if (rtM) rtM.dispose(); rtM = nM;']),
    // Ko'chadagi yo'lovchi mashinalar ham haqiqiylari: 8 xil
    patch('actors.js',
      ["import { trafficGeo } from './cars.js';", "import { trafficGeo } from './cars.js'; import { KOCHA, kochaga } from 'mahalla:mashina';"],
      ['this.ms = [0, 1, 2, 3, 4].map(k => [true, false].map(hi => { const m = new THREE.InstancedMesh(trafficGeo(k, hi), this.mat, 14);', 'this.ms = KOCHA.map((_, k) => [true, false].map(hi => { const m = new THREE.InstancedMesh(trafficGeo(k % 5, false), this.mat, 14);'],
      ['for (let i = 0; i < 34; i++) { const k = i % 5;', 'kochaga(this.ms); for (let i = 0; i < 34; i++) { const k = i % KOCHA.length;']),
    ...bigger('main.js', 'map.js', 'vehicle.js', 'race.js', 'actors.js'),
  ],
});
const worker = await esbuild.build({
  ...common, minify: true, format: 'iife', plugins: [mahalla, ...bigger()],
  stdin: { resolveDir: src, sourcefile: 'kvartal.js', contents: fs.readFileSync(path.join(root, 'static', 'js', 'shuto_kvartal.js'), 'utf8') },
});

const ustaxona = await esbuild.build({
  ...common, minify: true, format: 'iife', plugins: [mahalla],
  stdin: { resolveDir: src, sourcefile: 'ustaxona.js', contents: fs.readFileSync(path.join(root, 'static', 'js', 'shuto_ustaxona.js'), 'utf8') },
});

// Poygalar ro'yxati serverga ham kerak (uzunligi — mukofot va eng kam vaqt shundan): race.js dagi EVENTS
{
  let text = fs.readFileSync(path.join(src, 'race.js'), 'utf8').replace(/\r\n/g, '\n');
  for (const [find, put] of KATTA['race.js']) text = text.replace(find, () => put);
  const list = new Function(`return ${text.match(/export const EVENTS = (\[[\s\S]*?\n\]);/)[1]}`)();
  fs.writeFileSync(path.join(out, 'poygalar.json'), `[\n${list.map((e) => JSON.stringify({ name: e.name, cls: e.cls, pts: e.pts })).join(',\n')}\n]\n`);
}

// 2. Uylar: shahar quruvchisini brauzersiz ishga tushirib, har binoning joyini yozib olamiz
const SIG = 'const building = (F, g, q, x, z, w, d, h, r, sides, o = {}) => {';
const list = await esbuild.build({
  ...common, format: 'esm', platform: 'node',
  stdin: {
    resolveDir: src, sourcefile: 'uylar.js',
    contents: `import * as THREE from 'three'; import { A } from './atlas.js'; import { buildCity } from './city.js'; import { district } from './map.js'; import { BLOCKS } from './util.js';
      const n = (k) => Array.from({ length: k }, () => [0, 0, 1, 1]); A.v.push(...n(32)); A.h.push(...n(32)); A.shop.push(...n(8)); A.bill.push(...n(8));
      globalThis.__uylar = []; const { yasa, special } = buildCity(new THREE.Scene(), true); for (const [c, r] of BLOCKS) if (!special(c, r)) yasa(c, r, 0); export { district, BLOCKS }; export const list = globalThis.__uylar;`,
  },
  plugins: [mahalla, patch('city.js', [SIG, `${SIG} if (sides.length) globalThis.__uylar.push({ x, z, w, d, h, sides });`]), ...bigger('city.js')],
});
const tmp = path.join(fs.mkdtempSync(path.join(need('node:os').tmpdir(), 'shuto-')), 'uylar.mjs');
fs.writeFileSync(tmp, list.outputFiles[0].text);
const { list: found, district, BLOCKS } = await import(pathToFileURL(tmp));
fs.rmSync(path.dirname(tmp), { recursive: true });

const P = 120; // bitta kvartal, metr (util.js dagi P)
const r1 = (v) => Math.round(v * 10);
// uylar.json — ixcham: { t: tumanlar nomi, b: [[kvartal raqami, uy, uy ...]] }, uy = [tuman, x, z, eni, bo'yi (10 sm da),
// qavati, qaragan tomonlari, narxi (5000 so'mda)]. Uyning raqami (id) — ro'yxatdagi tartibi: o'zgarmasin, egalari shunga bog'langan.
const tuman = [], at = new Map(BLOCKS.map(([c, r], i) => [`${c},${r}`, i])), bloklar = [];
const tomon = ([nx, nz]) => (nx ? (nx > 0 ? 1 : 2) : nz > 0 ? 3 : 4);
let oxirgi = null, soni = 0;
for (const b of found) {
  // Kvartal raqami: eski shaharda 1–100 (odamlar uyining manzili), keyingi tumanlarda 101 dan boshlab
  const c = Math.round(b.x / P + 4.5), r = Math.round(b.z / P + 4.5), i = at.get(`${c},${r}`), block = i < 100 ? r * 10 + c + 1 : i + 1;
  if (oxirgi?.[0] !== block) bloklar.push(oxirgi = [block]);
  const [nx, nz] = b.sides[0], floors = Math.max(3, Math.round(b.h / 3.4)), [nom] = district(b.x + nx * b.w, b.z + nz * b.d);
  if (!tuman.includes(nom)) tuman.push(nom);
  // Narx: yer 40 000 + har qavatning maydoni; 5 000 so'mga yaxlitlangan
  oxirgi.push([tuman.indexOf(nom), r1(b.x), r1(b.z), r1(b.w), r1(b.d), floors, b.sides.reduce((a, s) => a * 10 + tomon(s), 0), Math.round((40000 + floors * b.w * b.d * 110) / 5000)]); soni += 1;
}

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'shahar.js'), js.outputFiles[0].text);
fs.writeFileSync(path.join(out, 'kvartal.js'), worker.outputFiles[0].text);
fs.writeFileSync(path.join(out, 'ustaxona.js'), ustaxona.outputFiles[0].text);
fs.copyFileSync(path.join(src, 'style.css'), path.join(out, 'shahar.css'));
fs.writeFileSync(path.join(out, 'uylar.json'), `{"t":${JSON.stringify(tuman)},"b":[\n${bloklar.map((b) => JSON.stringify(b)).join(',\n')}\n]}\n`);
const kb = (f) => `${Math.round(fs.statSync(path.join(out, f)).size / 1024)} KB`;
console.log(`shahar.js ${kb('shahar.js')}, kvartal.js ${kb('kvartal.js')}, ustaxona.js ${kb('ustaxona.js')}, shahar.css ${kb('shahar.css')}, uylar.json ${kb('uylar.json')}: ${soni} ta uy, ${bloklar.length} ta kvartal`);
