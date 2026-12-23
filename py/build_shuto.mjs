// «Neon shahar» ni (yonidagi «2-oyin» papkasi) saytga tayyorlaydi:  node py/build_shuto.mjs
// 2-oyin papkasidan faqat o'qiydi, unda hech narsani o'zgartirmaydi. Shahar dizayni ham o'zgarmaydi: o'yin kodi
// o'z holicha yig'iladi. Yig'ish paytida faqat pastdagi patch() lar qo'shiladi: nomi, uylar paneliga ulanish,
// har kimning Mahalladagi o'z mashinasi (py/shuto_mashina.js, modellari — static/js/game.js dan) va shaharning
// kattalashgani (py/shuto_katta.mjs: atrofiga yangi tumanlar).
//   static/shuto/shahar.js   — o'yin
//   static/shuto/kvartal.js  — uning alohida oqimi: yaqin kvartallarning mayda qismlarini yasaydi (py/shuto_kvartal.js)
//   static/shuto/shahar.css  — uning ko'rinishi (style.css ning o'zi)
//   static/shuto/uylar.json  — ko'chaga qaragan binolar: joyi, manzili, narxi (server ham shundan o'qiydi)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { KATTA } from './shuto_katta.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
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

// Mahalladagi mashina modellari: game.js dan shu nomdagi funksiyalar o'z holicha olinadi, shuning uchun
// Mahallada mashina ko'rinishi o'zgarsa, qayta yig'ilganda shaharda ham o'zgaradi.
const cut = (text, name) => {
  const lines = text.split(/\r?\n/), at = lines.findIndex((l) => l.startsWith(`  function ${name}(`) || l.startsWith(`  const ${name} = `));
  if (at < 0) throw new Error(`game.js: ${name} topilmadi`);
  const fn = lines[at].startsWith('  function');
  let end = at;
  while (fn ? lines[end] !== '  }' : !lines[end].endsWith(';')) end += 1;
  return lines.slice(at, end + 1).join('\n');
};
const mahalla = {
  name: 'mahalla',
  setup(b) {
    b.onResolve({ filter: /^mahalla:/ }, (a) => ({ path: a.path, namespace: 'mahalla' }));
    b.onLoad({ filter: /^mahalla:mashina$/, namespace: 'mahalla' }, () => ({ contents: fs.readFileSync(path.join(root, 'py', 'shuto_mashina.js'), 'utf8'), resolveDir: src, loader: 'js' }));
    b.onLoad({ filter: /^mahalla:kuzov$/, namespace: 'mahalla' }, () => {
      const js1 = fs.readFileSync(path.join(root, 'static', 'js', 'game.js'), 'utf8');
      const js2 = fs.readFileSync(path.join(root, 'static', 'js', 'game_transport.js'), 'utf8');
      const code = ['materials', 'mat', 'GLASS', 'DARK_GLASS', 'CHROME', 'glow', 'mesh', 'box', 'cyl', 'textTextures', 'textTexture', 'signPlane', 'placeSign',
        'profile', 'addWheels', 'loft', 'slab', 'roundRect', 'carBMW', 'carG', 'carLambo', 'carHyper', 'carFerrari', 'carMcLaren', 'carKoenig', 'carCyber', 'carTesla',
        'carVan', 'carPlane', 'carKamaz', 'carBus', 'CAR_BUILDERS', 'addBodyKit', 'makeCar'].map((n) => cut(js1, n)).join('\n');
      const wheels = ['WHEEL_LOOK', 'decorateWheels'].map((n) => cut(js2, n)).join('\n');
      const bg = 'g.fillStyle = bg;';
      if (code.split(bg).length !== 2) throw new Error("game.js: textTexture o'zgargan");
      // BELGI — kuzov rangi o'rniga qo'yiladigan belgi rang: qaysi qism bo'yalishi shundan bilinadi
      return { resolveDir: src, loader: 'js', contents: `import * as THREE from 'three';
        export const BELGI = 0x01fe7a; const SIGN = '#01fe7a'; let real = '#ffffff', carsById = {}, catalog = { cars: [] };
        const headBeam = () => new THREE.Group();
        ${code.replace(bg, 'g.fillStyle = bg === SIGN ? real : bg;')}
        const c = { mat };
        ${wheels}
        export function kuzov(car) {
          const info = { ...car, color: SIGN }; real = (car.tune && car.tune.color) || car.color; carsById = { [car.id]: info }; catalog = { cars: [info] };
          const g = makeCar(car.id, { ...car.tune, color: SIGN }); if (car.wheels) decorateWheels(g, car.wheels); return g;
        }` };
    });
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
      ["import { Hud, fmt } from './hud.js';", "import { Hud, fmt } from './hud.js'; import { OwnCar, OWN, paints, startCar, nextCar, nextPaint } from 'mahalla:mashina';"],
      [LOGO, NOM],
      ['`shuto-ryujin-${Date.now()}.png`', '`neon-shahar-${Date.now()}.png`'],
      ['const models = []; const model = i => models[i] ||= new CarModel(i, PAINTS[set.paint][1], { interior: true });',
        'startCar(set); const models = []; const model = i => models[i] ||= new (CARS[i].own ? OwnCar : CarModel)(i, paints(i)[set.pnt[i]][1], { interior: true });'],
      ['set.car = (set.car + 1) % CARS.length; set.paint = set.pnt[set.car];', 'set.car = nextCar(set.car); set.paint = set.pnt[set.car];'],
      ['player.model = model(set.car); player.model.paint(PAINTS[set.paint][1]);', 'player.model = model(set.car); player.model.paint(paints(set.car)[set.paint][1]);'],
      ["set.paint = set.pnt[set.car] = (set.paint + 1) % PAINTS.length; player.model.paint(PAINTS[set.paint][1]); save(); hud.toast(PAINTS[set.paint][0], 'Paint');",
        "set.paint = nextPaint(set); player.model.paint(paints(set.car)[set.paint][1]); save(); hud.toast(paints(set.car)[set.paint][0], 'Paint');"],
      ["['Paint', PAINTS[set.paint][0], 'V'", "['Paint', paints(set.car)[set.paint][0], 'V'"],
      // Sifat avtomatik o'zgarganda ekran bir kadr qorayib qolmasin: o'lchov almashgach darrov qayta chiziladi
      ['scale = s; quality(); cool = 1.5;', 'scale = s; quality(); render(); cool = 1.5;'],
      [END, `window.shuto = { app, cam, cars: OWN.length, player: () => player, map: () => hud.map, edge: 1196, toast: (a, b) => hud.toast(a, b) }; dispatchEvent(new Event('shuto')); ${END}`]),
    patch('hud.js', [`</u>${LOGO}</div>';`, `</u>${NOM}</div>';`], ['<b>SHUTO</b></div><em>', '<b>NEON</b></div><em>']),
    patch('map.js', [LOGO, NOM]),
    // Katta mashinada (avtobus, KAMAZ) kamera uzoqroqdan qaraydi, kapot ko'rinishi va devor uning o'lchovida
    patch('camera.js',
      ['e = this.oy, d = D + k * 1.1, r = d * cos(e); P.set(c.x - x * r, max(.35, H + d * sin(e)), c.z - z * r); T.set(c.x + x * L * cos(e), LY, c.z + z * L * cos(e));',
        'e = this.oy, q = c.model.far || 1, d = D * q + k * 1.1, r = d * cos(e); P.set(c.x - x * r, max(.35, H * q + d * sin(e)), c.z - z * r); T.set(c.x + x * L * cos(e), LY * q, c.z + z * L * cos(e));'],
      ['P.set(0, 1.20, -.62); T.set(0 + sin(this.ox) * -6, 1.0 + this.oy * -3, -.62 - 8 * cos(this.ox));',
        'const [hy, hz] = m.hood || [1.20, -.62]; P.set(0, hy, hz); T.set(0 + sin(this.ox) * -6, hy - .2 + this.oy * -3, hz - 8 * cos(this.ox));']),
    patch('vehicle.js',
      ['for (const o of [1.35, -1.35]) {', 'const half = this.model.half || 1.35; for (const o of [half, -half]) {'],
      ['for (const a of [1.3, 0, -1.3]) for', 'const len = (this.model.half || 1.35) - .05; for (const a of [len, 0, -len]) for']),
    patch('race.js',
      ["import { CarModel, CARS } from './cars.js';", "import { CarModel, CARS } from './cars.js'; import { rivalPace } from 'mahalla:mashina';"],
      ['k: this.event.k + [.06, .03, .0][i],', 'k: (this.event.k + [.06, .03, .0][i]) * (show ? 1 : rivalPace(player.model.type)),']),
    ...bigger('main.js', 'map.js', 'vehicle.js', 'race.js'),
  ],
});
const worker = await esbuild.build({
  ...common, minify: true, format: 'iife', plugins: bigger(),
  stdin: { resolveDir: src, sourcefile: 'kvartal.js', contents: fs.readFileSync(path.join(root, 'py', 'shuto_kvartal.js'), 'utf8') },
});

// 2. Uylar: shahar quruvchisini brauzersiz ishga tushirib, har binoning joyini yozib olamiz
const SIG = 'const building = (F, g, q, x, z, w, d, h, r, sides, o = {}) => {';
const list = await esbuild.build({
  ...common, format: 'esm', platform: 'node',
  stdin: {
    resolveDir: src, sourcefile: 'uylar.js',
    contents: `import * as THREE from 'three'; import { A } from './atlas.js'; import { buildCity } from './city.js'; import { district } from './map.js'; import { NEW } from './util.js';
      const n = (k) => Array.from({ length: k }, () => [0, 0, 1, 1]); A.v.push(...n(32)); A.h.push(...n(32)); A.shop.push(...n(8)); A.bill.push(...n(8));
      globalThis.__uylar = []; buildCity(new THREE.Scene()); export { district, NEW }; export const list = globalThis.__uylar;`,
  },
  plugins: [patch('city.js', [SIG, `${SIG} if (sides.length) globalThis.__uylar.push({ x, z, w, d, h, sides });`]), ...bigger('city.js')],
});
const tmp = path.join(fs.mkdtempSync(path.join(need('node:os').tmpdir(), 'shuto-')), 'uylar.mjs');
fs.writeFileSync(tmp, list.outputFiles[0].text);
const { list: found, district, NEW } = await import(pathToFileURL(tmp));
fs.rmSync(path.dirname(tmp), { recursive: true });

const P = 120; // bitta kvartal, metr (util.js dagi P)
const blocks = new Map();
const r1 = (v) => Math.round(v * 10) / 10;
const houses = found.map((b, id) => {
  // Kvartal raqami: eski shaharda 1–100 (o'zgarmaydi — odamlar uyining manzili), yangi tumanlarda 101 dan
  const c = Math.round(b.x / P + 4.5), r = Math.round(b.z / P + 4.5), at = NEW.findIndex((q) => q[0] === c && q[1] === r);
  const block = at < 0 ? r * 10 + c + 1 : 101 + at;
  const no = (blocks.get(block) || 0) + 1; blocks.set(block, no);
  const [nx, nz] = b.sides[0], floors = Math.max(3, Math.round(b.h / 3.4));
  // Narx: yer 40 000 + har qavatning maydoni; 5 000 so'mga yaxlitlangan
  const price = Math.round((40000 + floors * b.w * b.d * 110) / 5000) * 5000;
  return { id, a: `${district(b.x + nx * b.w, b.z + nz * b.d)[0]} ${block}-${no}`, x: r1(b.x), z: r1(b.z), w: r1(b.w), d: r1(b.d), h: r1(b.h), f: floors, s: b.sides, p: price };
});

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'shahar.js'), js.outputFiles[0].text);
fs.writeFileSync(path.join(out, 'kvartal.js'), worker.outputFiles[0].text);
fs.copyFileSync(path.join(src, 'style.css'), path.join(out, 'shahar.css'));
fs.writeFileSync(path.join(out, 'uylar.json'), `[\n${houses.map((h) => JSON.stringify(h)).join(',\n')}\n]\n`);
const kb = (f) => `${Math.round(fs.statSync(path.join(out, f)).size / 1024)} KB`;
console.log(`shahar.js ${kb('shahar.js')}, kvartal.js ${kb('kvartal.js')}, shahar.css ${kb('shahar.css')}, uylar.json ${kb('uylar.json')}: ${houses.length} ta uy`);
