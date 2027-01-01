// Neon shahar: politsiya bo'lib quvish, mashinada berkinmachoq (yolg'iz ham, do'stlar bilan ham) va 12 ta yashirin garaj.
// rejim.js ustiga quriladi; xonadagi hisobni (kim ushladi, kim topildi) server yuritadi: py/game_neon2.py
(() => {
  const N = window.neon, P = 120;
  const { sin, cos, abs, min, max, hypot, floor, ceil, atan2, sign, round, random, PI } = Math;
  const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), wrap = (a) => atan2(sin(a), cos(a)), R = () => random() - 0.5;
  const now = () => performance.now() / 1000, DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0], LO = -17, HI = 27;
  let G, app, race, player, T, koz, sig;
  const uzoq = (a, b) => hypot(a.x - b.x, a.z - b.z);
  const tomon = (o) => { const p = player(), a = wrap(atan2(o.x - p.x, -(o.z - p.z)) - p.h); return abs(a) < 0.5 ? 'oldinda' : abs(a) > 2.5 ? 'orqada' : a > 0 ? "o'ngda" : 'chapda'; };

  // ---- Umumiy: yo'l, mashina, politsiya chirog'i va sirenasi ----
  /** Joyni eng yaqin yo'lga tushiradi: {x, z, d} — d yo'nalish (0 — shimol, 1 — sharq…), chorrahadan nariroq. */
  function yolga(x, z, h, yon = 3.4) {
    let d = ((round(h / (PI / 2)) % 4) + 4) % 4;
    const ns = d % 2 === 0, a = ns ? x : z, b = ns ? z : x, yol = round(a / P) * P;
    if (abs(a - yol) > 12) d = (d + 1) % 4;
    const tik = d % 2 === 0, k = tik ? z : x, r = clamp(round((tik ? x : z) / P), LO - 5, HI - 5) * P, blok = (floor(k / P) + 0.5) * P, u = blok + clamp(k - blok, -36, 36);
    return tik ? { x: r + cos(d * PI / 2) * yon, z: u, d } : { x: u, z: r + sin(d * PI / 2) * yon, d };
  }
  /** Shahar ko'chalari bo'ylab tasodifiy yo'l (G.buildPath uchun nuqtalar). */
  function tasodifiyYol(j, n = 46) {
    let { d } = j, i, k;
    const pts = [[j.x / P + 5, j.z / P + 5]];
    if (d % 2 === 0) { i = round(j.x / P) + 5; k = (d === 0 ? floor : ceil)(j.z / P) + 5; pts[0][0] = i; } else { k = round(j.z / P) + 5; i = (d === 1 ? ceil : floor)(j.x / P) + 5; pts[0][1] = k; }
    const eski = [];
    while (pts.length < n) {
      pts.push([i, k]); eski.push(`${i},${k}`);
      const yol = [d, d, (d + 1) % 4, (d + 3) % 4].filter((q) => { const a = i + DX[q], b = k + DZ[q]; return a >= LO && a <= HI && b >= LO && b <= HI && !eski.slice(-10).includes(`${a},${b}`); });
      d = yol.length ? yol[(random() * yol.length) | 0] : (d + 1) % 4; i += DX[d]; k += DZ[d];
    }
    return pts.filter((q, m) => !m || m === pts.length - 1 || !(pts[m - 1][0] === q[0] && pts[m + 1][0] === q[0]) && !(pts[m - 1][1] === q[1] && pts[m + 1][1] === q[1]));
  }
  const garaj = new Map();
  const bot = (key, nom, rang, id, style) => { let c = garaj.get(key); if (!c) { c = new G.OwnCar(0, rang, { q: 0.5 }, { id, style, name: nom, color: rang, tune: {} }); G.scene.add(c.root); garaj.set(key, c); } c.root.visible = true; return c; };
  const YORUG = () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 64; const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); };
  let yorug;
  function chiroq(model) { // tom chirog'i: qizil va ko'k, navbat bilan; yerga ham tushadi
    yorug ||= YORUG();
    const o = new T.Group(), yon = [];
    const g = new G.G(); g.set('#0b0e16', 0, 0.3); g.box(1.24, 0.07, 0.3, 0, 0, 0); g.box(0.2, 0.16, 0.26, 0, 0.05, 0); o.add(N.kit(g));
    for (const s of [-1, 1]) {
      const rang = s < 0 ? '#ff2436' : '#2a6bff', q = new T.Group(), b = new G.G();
      b.set(rang, 5, 0.3); b.box(0.48, 0.15, 0.24, s * 0.36, 0.06, 0); q.add(N.kit(b));
      const m = new T.SpriteMaterial({ map: yorug, color: rang, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85 }), sp = new T.Sprite(m); sp.scale.setScalar(2.6); sp.position.set(s * 0.36, 0.14, 0); q.add(sp);
      const yer = new T.Mesh(new T.PlaneGeometry(9, 9), new T.MeshBasicMaterial({ map: yorug, color: rang, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.34 })); yer.rotation.x = -PI / 2; yer.position.set(s * 2.6, -1.36, 0); q.add(yer);
      o.add(q); yon.push(q);
    }
    o.position.set(0, 1.43, 0.1); model.root.add(o);
    model.ready?.then(() => { const b = new T.Box3(); model.root.updateMatrixWorld(true); model.shell?.traverse((m) => { if (m.isMesh && m.visible) b.expandByObject(m); }); const y = b.max.y - model.root.position.y; if (y > 0.9 && y < 3.4) { o.position.y = y + 0.01; for (const q of yon) q.children[2].position.y = -y + 0.06; } });
    return { o, kadr(t) { const a = (t * 2.6) % 1; yon[0].visible = a < 0.5 && (a * 8) % 1 < 0.7; yon[1].visible = a >= 0.5 && (a * 8) % 1 < 0.7; }, olib() { model.root.remove(o); } };
  }
  function sirena() {
    const c = G.sound.c; if (!c || !G.sound.m) return { kadr() {}, olib() {} };
    const o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = 820; l.type = 'triangle'; l.frequency.value = 0.32; lg.gain.value = 330; f.type = 'bandpass'; f.frequency.value = 1150; f.Q.value = 0.8; g.gain.value = 0;
    l.connect(lg); lg.connect(o.frequency); o.connect(f); f.connect(g); g.connect(G.sound.m); o.start(); l.start();
    return { kadr(yaqin) { l.frequency.setTargetAtTime(yaqin ? 2.6 : 0.32, c.currentTime, 0.1); g.gain.setTargetAtTime(0.05, c.currentTime, 0.2); }, olib() { g.gain.setTargetAtTime(0, c.currentTime, 0.08); setTimeout(() => { o.stop(); l.stop(); g.disconnect(); }, 500); } };
  }

  // =========================================================================
  //  Politsiya quvishi
  // =========================================================================
  const VAQT = 110, YAQIN = 13, USHLA = 4.6;
  const OGRI = [['Qora Ajdar', '#15171d', 'charger', 'sedan'], ['Tungi Shamol', '#3a0f4d', 'mustang', 'super'], ['Kumush Tulki', '#8b93a3', 'bmwm5', 'sedan'], ['Qizil Chaqmoq', '#a31220', 'mustang', 'super']];
  let Q = null;
  const qismlar = () => { const p = player(); Q.chiroq = chiroq(p.model); Q.sirena = sirena(); };
  const tozala = () => { Q.chiroq?.olib(); Q.sirena?.olib(); for (const c of Q.dostlar?.values() || []) c.olib(); if (Q.b) Q.b.model.root.visible = false; if (Q.room && N.room?.id === Q.room) N.leaveRoom(); Q = null; };
  function quvish() {
    const p = player(), boshi = yolga(p.x, p.z, p.h), h = boshi.d * PI / 2;
    if (!N.rejim.och({ id: 'quvish', nom: 'Politsiya quvishi', holat: 3, kocha: true, kadr: quvKadr, keyin: quvKeyin, yana: quvish, yop: tozala })) return;
    const [nom, rang, id, style] = OGRI[(random() * OGRI.length) | 0], path = G.buildPath({ pts: tasodifiyYol(boshi), k: 1 });
    app.travel(boshi.x, boshi.z, h, 'Quvish'); p.place(boshi.x, boshi.z, h); G.rig.snap(p); N.fill(0.6);
    const a = G.at(path, 95), model = bot(`o${id}${rang}`, nom, rang, id, style);
    Q = { t: 0, go: 2.6, m: 0, path, s: 95, siltov: 0, dam: 0, b: { n: nom, k: 'ogri', x: a.x, z: a.z, h: a.h, v: 0, vx: 0, vz: 0, y: 0, model, dost: true, yumshoq: false, bot: true, far: 95, off: 0 }, id: N.oyin.boshla('quvish') };
    qismlar();
    N.rejim.hud({ rang: '#4aa3ff' });
    N.say(nom, "O'g'rini ushlang: yoniga yaqinlashib, qochirmang");
  }
  function quvKadr(dt) {
    if (Q.room) return;
    if (Q.go > 0) { const a = ceil(Q.go); Q.go -= dt; const b = ceil(Q.go); if (a !== b) { G.hud.count(b > 0 ? b : 'QUVING!'); G.sound.ev(b > 0 ? 'beep' : 'go'); } N.rejim.toxta(); return; }
    if (!Q.tugadi) Q.t += dt; else N.rejim.toxta();
  }
  function ogriYur(dt) {
    const p = player(), b = Q.b, q = G.at(Q.path, Q.s), old = G.at(Q.path, Q.s + 14), far = uzoq(b, p), bor = Q.go <= 0 && !Q.tugadi;
    // tezligi: burilishlarda yo'lga qarab, o'yinchi uzoqda qolsa — sekinlaydi, tegib tursa — zo'r beradi
    if (bor && Q.m > 0.35 && Q.dam <= 0) { Q.dam = 11; Q.siltov = 2.4; N.say(`${b.n} nitro bosdi!`, ''); G.sound.tone(180, 0.7, 'sawtooth', 0.06, 520); }   // siqib qo'ysangiz — siltanib qochadi
    Q.dam -= dt; Q.siltov = max(0, Q.siltov - dt);
    const tez = min(q.v, old.v, 52) * (far > 190 ? 0.55 : far > 110 ? 0.74 : far > 45 ? 0.88 : 0.98) * (Q.siltov ? 1.3 : 1 - Q.m * 0.2);
    b.v += clamp((bor ? max(9, tez) : 0) - b.v, -18 * dt, (Q.siltov ? 19 : 12) * dt);
    if (Q.siltov && b.far < 120) G.fx.emit(b.x - sin(b.h) * 2.3, 0.4, b.z + cos(b.h) * 2.3, b.vx * 0.6 + R() * 2, 0.4 + random(), b.vz * 0.6 + R() * 2, 0.3, 0.16, 0.05, 1, { spark: 1 }); Q.s = min(Q.path.len - 1, Q.s + b.v * dt);
    let off = 0; // oldidagi mashinani chetlab o'tadi
    for (const c of app.traffic?.cars || []) { const dx = c.x - b.x, dz = c.z - b.z, a = dx * sin(b.h) - dz * cos(b.h), y = dx * cos(b.h) + dz * sin(b.h); if (a > -3 && a < 26 && abs(y) < 3.2) { off = y + b.off > 0 ? -4 : 4; break; } }
    b.off = damp(b.off, off, 2.4, dt);
    const n = G.at(Q.path, Q.s), x = n.x + cos(n.h) * b.off, z = n.z + sin(n.h) * b.off; b.vx = (x - b.x) / max(dt, 0.001); b.vz = (z - b.z) / max(dt, 0.001); b.x = x; b.z = z; b.steer = clamp(wrap(n.h - b.h) * 6, -0.5, 0.5); b.h = n.h;
    b.far = far; b.speed = b.v; b.gear = 1;
    const m = b.model; m.root.position.set(b.x, 0, b.z); m.root.rotation.y = -b.h; m.spin(b.v * dt / 0.355, b.steer); m.uBrakeL.value = tez < b.v - 1 || !bor ? 1.8 : 0.55;
    app.extra.push(b);
    return far;
  }
  function quvKeyin(dt) {
    const t = now(), p = player();
    Q.chiroq?.kadr(t); dostChiroq(t);
    if (Q.room) return xonaQuvish(dt);
    const far = ogriYur(dt), yaqin = far < YAQIN;
    Q.sirena?.kadr(far < 45);
    if (!Q.tugadi && Q.go <= 0) Q.m = clamp(Q.m + (yaqin ? dt / USHLA : -dt * 0.07));
    N.marks.length = 0; N.marks.push({ x: Q.b.x, z: Q.b.z, col: '#ff3d5a', t: "O'G'RI" });
    N.rejim.hud({ b: `${round(far)} m · ${tomon(Q.b)}`, s: yaqin ? "USHLAYAPSIZ — qochirmang!" : `${ceil(max(0, VAQT - Q.t))} soniya qoldi`, p: Q.m });
    if (!Q.tugadi && (Q.m >= 1 || Q.t > VAQT)) quvTugadi(Q.m >= 1);
    return null;
  }
  async function quvTugadi(ok) {
    Q.tugadi = true; const { t, b, id } = Q, nom = b.n;
    G.sound.ev('finish'); if (ok) { N.burst('🚔', 7); for (let i = 0; i < 20; i += 1) N.smoke(b); }
    const d = await N.oyin.tugat(id, { ok, t: round(t * 10) / 10 });
    if (N.rejim.now?.id !== 'quvish' || Q?.b !== b) return;
    N.rejim.natija({ katta: ok ? 'USHLANDI!' : 'QOCHIB KETDI', satr: ok ? `${N.esc(nom)} ${t.toFixed(1)} soniyada qo'lga tushdi` : "Burilishlarda tezroq bo'ling — nitroni to'g'ri yo'lda bosing", pay: ok ? d?.pay : undefined });
    if (ok) N.cheer();
  }
  N.on('tegdi', (c, v) => { if (Q?.b === c && !Q.tugadi && Q.go <= 0) { Q.m = clamp(Q.m + clamp(v / 40, 0.03, 0.3)); c.v *= 0.72; } });

  // ---- Do'stlar bilan: bittasi o'g'ri, qolgani politsiya ----
  const vaqti = () => { const x = N.room?.x; if (!x) return 0; if (Q.oxir !== N.room) { Q.oxir = N.room; Q.tugash = now() + x.left; } return max(0, Q.tugash - now()); };
  const ismi = (k) => N.room?.pl.find((q) => q.k === k)?.n || '?';
  const bormi = (r) => Q?.room === r.id;
  N.on('quvish', (r) => {
    if (!N.rejim.och({ id: 'quvish', nom: 'Politsiya quvishi', holat: r.x.kim === r.me ? 4 : 3, kocha: true, kadr: kutKadr, keyin: quvKeyin, yop: tozala }, true)) return;
    const men = r.x.kim === r.me, j = yolga(r.x.joy[0], r.x.joy[1], r.x.joy[2]), h = j.d * PI / 2, pol = r.pl.filter((q) => q.k !== r.x.kim).findIndex((q) => q.k === r.me);
    const oldin = men ? 34 : -pol * 8, yon = men ? 0 : (pol % 2 ? 5 : -1); // o'g'ri oldinda, politsiyachilar orqada
    const x = j.x + sin(h) * oldin - cos(h) * yon, z = j.z - cos(h) * oldin - sin(h) * yon;
    app.travel(x, z, h, 'Quvish'); player().place(x, z, h); G.rig.snap(player()); N.fill(0.6);
    Q = { room: r.id, men, go: max(0.7, r.start - now()), dostlar: new Map() };
    if (!men) qismlar();
    N.rejim.hud({ rang: men ? '#ff3d5a' : '#4aa3ff' });
    N.say(men ? "Siz — o'g'risiz!" : 'Siz — politsiyasiz', men ? '2 daqiqa qo\'lga tushmang' : `${ismi(r.x.kim)}ni ushlang`);
  });
  function kutKadr(dt) {
    if (Q.go <= 0) return;
    const a = ceil(Q.go); Q.go -= dt; const b = ceil(Q.go); if (a !== b && b < 4) { G.hud.count(b > 0 ? b : 'BOSHLADIK'); G.sound.ev(b > 0 ? 'beep' : 'go'); }
    N.rejim.toxta();
  }
  function dostChiroq(t) {
    if (!Q.dostlar) return;
    for (const f of N.friends.values()) {
      const on = f.busy === 3 && f.model && N.room?.pl.some((q) => q.k === f.k); let c = Q.dostlar.get(f.k);
      if (on && (!c || c.model !== f.model)) { c?.olib(); c = chiroq(f.model); c.model = f.model; Q.dostlar.set(f.k, c); }
      c?.kadr(t + 0.2);
    }
  }
  function xonaQuvish() {
    const r = N.room, x = r?.x; if (!x || r.state === 'over') return;
    const ogri = N.friends.get(x.kim), pol = r.pl.filter((q) => q.k !== x.kim && !q.left).map((q) => N.friends.get(q.k)).filter((f) => f?.x !== undefined), qoldi = `${ceil(vaqti())} soniya qoldi`;
    N.marks.length = 0;
    if (Q.men) {
      const y = [...pol].sort((a, b) => uzoq(a, player()) - uzoq(b, player()))[0];
      for (const f of pol) N.marks.push({ x: f.x, z: f.z, col: '#4aa3ff', t: f.n });
      N.rejim.hud({ b: y ? `${round(uzoq(y, player()))} m · ${tomon(y)}` : 'Qoching!', s: x.m > 0.05 ? "USHLAB OLISHYAPTI — uzoqlashing!" : qoldi, p: x.m });
    } else {
      if (ogri?.x !== undefined) N.marks.push({ x: ogri.x, z: ogri.z, col: '#ff3d5a', t: "O'G'RI" });
      const far = ogri?.x === undefined ? 999 : uzoq(ogri, player()); Q.sirena?.kadr(far < 45);
      N.rejim.hud({ b: far < 900 ? `${round(far)} m · ${tomon(ogri)}` : 'Qidirilmoqda…', s: far < 15 ? 'USHLAYAPSIZ — qochirmang!' : qoldi, p: x.m });
    }
  }

  // =========================================================================
  //  Mashinada berkinmachoq
  // =========================================================================
  const B_VAQT = 180, B_SON = 4, ISMLAR = ['Sariq «Matiz»', 'Yashil «Bobo»', 'Ko\'k «Nexia»', 'Jigarrang «Tico»'], RANG = ['#8a7420', '#2b4a33', '#26405e', '#4d3526'], TUR = [['gwagon', 'suv'], ['charger', 'sedan'], ['bmwm5', 'sedan'], ['mustang', 'super']];
  let B = null;
  const harorat = (d) => (d < 30 ? ['QAYNOQ!', '#ff3d3d'] : d < 60 ? ['Issiq', '#ff8a2a'] : d < 110 ? ['Iliq', '#ffd23f'] : d < 180 ? ['Sovuq', '#4ff5e0'] : ['Muzdek', '#4aa3ff']);
  const bYop = () => { for (const c of B.bots || []) { c.model.root.visible = false; N.yashir.delete(c.k); } for (const k of B.berk || []) N.yashir.delete(k); koz.hidden = true; if (B.room && N.room?.id === B.room) N.leaveRoom(); B = null; };
  N.yashir = new Set();
  function berkin() {
    if (!N.rejim.och({ id: 'berkin', nom: 'Berkinmachoq', holat: 5, kocha: true, kadr: bKadr, keyin: bKeyin, yana: berkin, yop: bYop })) return;
    const p = player(), j = yolga(p.x, p.z, p.h), joy = [];
    for (let n = 0; n < 600 && joy.length < B_SON; n += 1) { // ko'cha chetidagi yo'lak ustida, bir-biridan va sizdan uzoqroq
      const d = random() < 0.5 ? 0 : 1, a = round((d ? j.z : j.x) / P + R() * 4) * P, u = (floor((d ? j.x : j.z) / P + R() * 4) + 0.5) * P + R() * 64, yon = random() < 0.5 ? -12.6 : 12.6;
      const q = d ? { x: u, z: a + yon, h: PI / 2 } : { x: a + yon, z: u, h: 0 }; q.h += random() < 0.5 ? PI : 0;
      if (uzoq(q, j) > 80 && uzoq(q, j) < 290 && max(abs(q.x), abs(q.z)) < 2800 && joy.every((o) => uzoq(o, q) > 95)) joy.push(q);
    }
    app.travel(j.x, j.z, j.d * PI / 2, 'Berkinmachoq');
    B = { t: 0, top: 0, bots: joy.map((q, i) => { const model = bot(`b${i}`, ISMLAR[i], RANG[i], ...TUR[i]), k = `bot${i}`; model.root.position.set(q.x, 0.15, q.z); model.root.rotation.y = -q.h; model.uBrakeL.value = 0; N.yashir.add(k); return { n: ISMLAR[i], k, ...q, v: 0, vx: 0, vz: 0, y: 0.15, speed: 0, model, dost: true, yumshoq: false, bot: true, gear: 1 }; }), id: N.oyin.boshla('berkin') };
    N.say('4 ta mashina berkindi', "Atrofdagi ko'chalarda. Yaqinlashsangiz — «issiq» bo'ladi");
  }
  function bKadr(dt) {
    if (B.room) { if (B.go > 0) { B.go -= dt; N.rejim.toxta(); } if (B.tugadi || (B.izla && N.room?.x?.yashirin)) N.rejim.toxta(); return; }
    if (!B.tugadi) B.t += dt; else N.rejim.toxta();
  }
  function topildi(c) {
    c.topildi = true; N.yashir.delete(c.k); B.top += 1;
    G.sound.ev('gate'); N.burst('👀', 5); N.say('TOPILDI!', `${c.n} · ${B.top} / ${B.bots.length}`);
    for (let n = 0; n < 16; n += 1) G.fx.emit(c.x + R() * 3, 1.4, c.z + R() * 3, R() * 7, 2 + random() * 4, R() * 7, 0.9, 0.05, 0.02, 1, { spark: 1, g: 7 });
  }
  function bKeyin(dt) {
    if (B.room) return xonaBerkin(dt);
    const p = player(); let yaqin = 1e9;
    for (const c of B.bots) {
      c.far = uzoq(c, p); app.extra.push(c);
      c.model.uBrakeL.value = c.topildi ? (now() * 3 % 1 < 0.5 ? 2.4 : 0.1) : 0;
      if (c.topildi) continue;
      yaqin = min(yaqin, c.far);
      if (!B.tugadi && c.far < 11 && p.kmh < 25) topildi(c);
    }
    const qoldi = max(0, B_VAQT - B.t), [s, rang] = harorat(yaqin);
    if (!B.tugadi) N.rejim.hud({ b: s, s: `${B.top} / ${B.bots.length} topildi · ${ceil(qoldi)} s`, p: clamp(1 - yaqin / 220), rang });
    if (!B.tugadi && (B.top === B.bots.length || !qoldi)) bTugadi();
    return null;
  }
  async function bTugadi() {
    B.tugadi = true; const { top, t, id, bots } = B; for (const c of bots) N.yashir.delete(c.k);
    G.sound.ev('finish');
    const d = await N.oyin.tugat(id, { n: top, t: round(t) });
    if (N.rejim.now?.id !== 'berkin' || B?.bots !== bots) return;
    N.marks.length = 0; for (const c of bots) if (!c.topildi) N.marks.push({ x: c.x, z: c.z, col: '#ffb347', t: c.n });
    N.rejim.natija({ katta: top === bots.length ? 'HAMMASI TOPILDI!' : `${top} / ${bots.length}`, satr: top === bots.length ? `${round(t)} soniyada` : "Topilmaganlari xaritada ko'rsatildi", pay: top ? d?.pay : undefined });
    if (top === bots.length) N.cheer();
  }
  N.on('berkin', (r) => {
    const izla = r.x.kim === r.me;
    if (!N.rejim.och({ id: 'berkin', nom: 'Berkinmachoq', holat: 5, kocha: true, kadr: bKadr, keyin: bKeyin, yop: bYop }, true)) return;
    const j = yolga(r.x.joy[0], r.x.joy[1], r.x.joy[2]), h = j.d * PI / 2, i = r.mine.i, x = j.x - sin(h) * 8 * i, z = j.z + cos(h) * 8 * i;
    app.travel(x, z, h, 'Berkinmachoq'); player().place(x, z, h); G.rig.snap(player());
    B = { room: r.id, izla, joy: j, go: max(0.5, r.start - now()), berk: r.pl.filter((q) => q.k !== r.x.kim).map((q) => q.k), top: new Set() };
    if (izla) for (const k of B.berk) N.yashir.add(k);
    N.say(izla ? 'Siz qidirasiz' : 'Yashirining!', izla ? 'Hamma yashirinib bo\'lguncha kuting' : `${ismi(r.x.kim)} qidiradi — 40 soniya vaqtingiz bor`);
  });
  const bQoldi = () => { const x = N.room?.x; if (!x) return 0; if (B.oxir !== N.room) { B.oxir = N.room; B.tugash = now() + x.left; } return max(0, B.tugash - now()); };
  function xonaBerkin() {
    const r = N.room, x = r?.x; if (!x || r.state === 'over') return;
    const p = player(), qoldi = ceil(bQoldi()), men = x.top.includes(r.me);
    for (const k of x.top) if (!B.top.has(k)) { B.top.add(k); N.yashir.delete(k); G.sound.ev('gate'); N.say(k === r.me ? 'Sizni topishdi!' : `${ismi(k)} topildi`, `${x.top.length} / ${B.berk.length}`); }
    N.marks.length = 0;
    if (B.izla) {
      koz.hidden = !x.yashirin; if (x.yashirin) { koz.querySelector('b').textContent = qoldi; N.rejim.hud({ b: `${qoldi}`, s: 'Hamma yashirinyapti…', p: null }); return; }
      const d = min(1e9, ...B.berk.filter((k) => !x.top.includes(k)).map((k) => N.friends.get(k)).filter((f) => f?.x !== undefined).map((f) => uzoq(f, p))), [s, rang] = harorat(d);
      N.rejim.hud({ b: d > 9e8 ? 'Qidiring' : s, s: `${x.top.length} / ${B.berk.length} topildi · ${qoldi} s`, p: clamp(1 - d / 300), rang });
    } else {
      const f = N.friends.get(x.kim), d = f?.x === undefined ? null : round(uzoq(f, p)), chet = uzoq(p, B.joy);
      if (!x.yashirin && f?.x !== undefined) N.marks.push({ x: f.x, z: f.z, col: '#ff3d5a', t: 'QIDIRUVCHI' });
      N.rejim.hud({ b: men ? 'Topildingiz' : x.yashirin ? `Yashirining: ${qoldi}` : d === null ? 'Jim turing' : `Qidiruvchi ${d} m`, s: !men && chet > 520 ? "Chegaradan chiqyapsiz — orqaga qayting!" : x.yashirin ? '600 metrdan uzoqqa ketmang' : `${qoldi} soniya qoldi`, p: null, rang: men ? '#94a7c5' : d !== null && d < 60 ? '#ff3d3d' : '' });
    }
  }
  // Xona tugadi yoki undan chiqildi
  N.on('xona', (r) => {
    const q = Q?.room ? Q : B?.room ? B : null; if (!q) return;
    if (!r || r.id !== q.room) { if (!q.tugadi) N.rejim.yop(); return; }
    q.tugadi = true; koz.hidden = true;
    const me = r.pl.find((a) => a.k === r.me), yutdi = me?.place === 1, rows = [...r.pl].sort((a, b) => (a.place || 9) - (b.place || 9)).map((a) => ({ i: a.k === r.x.kim ? (r.kind === 'quvish' ? '🏃' : '👀') : r.kind === 'quvish' ? '🚔' : '🚗', n: a.n, me: a.k === r.me, pay: a.pay, v: a.left ? 'chiqib ketdi' : r.kind === 'berkin' && a.k !== r.x.kim ? (r.x.top.includes(a.k) ? 'topildi' : 'topilmadi') : '' }));
    G.sound.ev('finish'); if (yutdi) N.cheer();
    N.rejim.natija({ katta: r.kind === 'quvish' ? (r.x.ushlandi ? "O'G'RI USHLANDI" : "O'G'RI QOCHDI") : yutdi ? "G'ALABA!" : 'TUGADI', satr: r.x.tez && yutdi ? "15 soniyadan tez tugagan quvishga pul berilmaydi" : '', pay: me?.pay || (yutdi && !r.x.tez ? 0 : undefined), rows, yana: false });
  });

  // =========================================================================
  //  Yashirin garajlar
  // =========================================================================
  const Y = { top: new Set(), g: [], band: false, keyin: 0, ping: 0 };
  function darvoza() { // umumiy shakl: ramka va ichkari; eshik alohida
    const g = new G.G();
    g.set('#1c2233', 0, 0.6); for (const s of [-1, 1]) g.box(0.5, 3.7, 0.7, s * 2.85, 0, 0.35); g.box(6.2, 0.55, 0.7, 0, 3.5, 0.35);
    g.set('#7d4dff', 1.1, 0.4); g.box(5.2, 0.05, 0.05, 0, 3.5, 0.72);
    g.set('#3a4058', 0, 0.8); g.quad([-2.6, 0.02, 0.05], [2.6, 0.02, 0.05], [2.6, 3.5, 0.05], [-2.6, 3.5, 0.05]);
    g.set('#fff0cf', 1.5); g.box(4.2, 0.06, 0.08, 0, 3.3, 0.12);
    g.set('#8a5a34', 0.25, 0.7); for (const y of [1.1, 1.9, 2.6]) g.box(4.4, 0.07, 0.3, 0, y, 0.2);
    const ranglar = ['#ff5d92', '#4ff5e0', '#ffb347', '#e6e9ee', '#7d4dff']; for (let i = 0; i < 15; i += 1) { g.set(ranglar[i % 5], 0.5, 0.5); g.box(0.24 + (i * 7 % 4) * 0.06, 0.24 + (i * 5 % 3) * 0.08, 0.2, -1.95 + (i % 5) * 0.95, 1.17 + floor(i / 5) * 0.76, 0.2); }
    g.set('#ffd23f', 1.6, 0.3); g.cyl(0.34, 0.3, 0.12, 20, 0, 0.25, 0.42); g.set('#232a3f', 0, 0.4); g.box(1, 0.26, 0.5, 0, 0, 0.42);
    const e = new G.G(); for (let i = 0; i < 14; i += 1) { e.set(i % 2 ? '#3b4258' : '#333a4f', 0.03, 0.5); e.box(5.2, 0.245, 0.09, 0, i * 0.25, 0); } e.set('#2a3044', 0, 0.5); e.box(0.7, 0.08, 0.14, 0, 0.35, 0.02);
    return [g.build(), e.build()];
  }
  function qur() {
    const [ram, esh] = darvoza(), yangi = (geo) => { const m = new T.Mesh(geo, G.city.T.kit); m.layers.enable(1); return m; };
    Y.g = N.data.garajlar.map((j, n) => {
      const o = new T.Group(), e = yangi(esh); o.add(yangi(ram), e); e.position.z = 0.46; o.position.set(j.x + j.nx * 0.06, 0.16, j.z + j.nz * 0.06); o.rotation.y = atan2(j.nx, j.nz); G.scene.add(o); N.shapes.push(o); o.visible = false;
      return { ...j, n, o, e, och: 0, cx: j.x + j.nx * 6, cz: j.z + j.nz * 6 };
    });
  }
  async function kir(g) {
    Y.band = true;
    try {
      await N.syncNow().catch(() => {});
      const d = await N.api('/api/neon/garaj', { n: g.n });
      Y.top = new Set(d.topildi); G.sound.ev('finish');
      if (d.yangi) { N.say(d.narsa, `Yashirin garaj ${d.topildi.length} / 12${d.pay ? ` · +${N.som(d.pay)}` : ''}`); N.burst('🔑', 6); if (d.hammasi) N.cheer(); }
    } catch (e) { N.say(e.message, ''); Y.keyin = now() + 6; }
    Y.band = false;
  }
  function garajlar(dt) {
    const p = player(); let yaqin = null, masofa = 1e9;
    for (const g of Y.g) {
      const d = hypot(g.cx - p.x, g.cz - p.z); if (d > 340) continue;
      const bor = Y.top.has(g.n), och = bor ? d < 45 : false;
      g.och = damp(g.och, och ? 1 : 0, 2.2, dt); g.e.scale.y = max(0.02, 1 - g.och); g.e.position.y = g.och * 3.5;
      if (!bor && d < masofa) { masofa = d; yaqin = g; }
    }
    const erkin = yaqin && masofa < 170 && !N.rejim.now && !race.active && !N.job && !app.ui && !app.koz && Y.tayyor;
    sig.hidden = !erkin;
    if (!erkin) return;
    const k = clamp(1 - masofa / 170), daraja = ceil(k * 5);
    if (sig.dataset.d !== `${daraja}`) { sig.dataset.d = daraja; sig.querySelector('i').textContent = '▮'.repeat(daraja) + '▯'.repeat(5 - daraja); }
    if ((Y.ping -= dt) <= 0) { Y.ping = 2.6 - k * 2.1; G.sound.tone(520 + k * 620, 0.07, 'sine', 0.03); }
    if (masofa < 13 && p.kmh < 12 && !Y.band && now() > Y.keyin) kir(yaqin);
  }

  // =========================================================================
  N.quvish = quvish; N.berkin = berkin; N.yolga = yolga;
  N.oyinKarta((D, kun) => {
    const p = player(), topilgan = new Set(D.garaj.map((g) => g.n)), qolgan = Y.g.filter((g) => !topilgan.has(g.n)).sort((a, b) => uzoq(a, p) - uzoq(b, p))[0];
    Y.top = topilgan;
    const taraf = (g) => { const a = atan2(g.x - p.x, -(g.z - p.z)), n = ((round(a / (PI / 4)) % 8) + 8) % 8; return ['shimolda', 'shimoli-sharqda', 'sharqda', 'janubi-sharqda', 'janubda', "janubi-g'arbda", "g'arbda", "shimoli-g'arbda"][n]; };
    return N.karta('Politsiya quvishi', "Siz politsiyachisiz: sirena yoqiladi, o'g'rini ushlab olasiz. Do'stlar bilan o'ynasangiz, bittangiz o'g'ri bo'ladi.", kun('quvish'), '<button class="hot" data-a="quvish">QUVISH</button><button data-a="quvish2">DO\'STLAR BILAN</button>')
      + N.karta('Mashinada berkinmachoq', "Atrofda 4 ta mashina berkinadi. «Sovuq — issiq» belgisiga qarab toping. Do'stlar bilan: bittangiz qidiradi, qolgani yashirinadi.", kun('berkin'), '<button class="hot" data-a="berkin">BOSHLASH</button><button data-a="berkin2">DO\'STLAR BILAN</button>')
      + N.karta(`Yashirin garajlar: ${topilgan.size} / 12`, "Shaharda 12 ta eski garaj berkingan. Yaqinlashsangiz — signal chiqadi, oldida to'xtang — eshigi ochiladi. Hammasini topsangiz — katta mukofot.", qolgan ? `Eng yaqini: ${(uzoq(qolgan, p) / 1000).toFixed(1)} km, ${taraf(qolgan)}` : 'Hammasini topdingiz!', D.garaj.map((g) => `<em class="rek">🔑 ${N.esc(g.narsa)}</em>`).join(''));
  }, (a) => {
    if (a === 'quvish') { quvish(); return null; }
    if (a === 'berkin') { berkin(); return null; }
    if (a === 'quvish2' || a === 'berkin2') { N.rejim.yop(); return N.roomDo('och', { kind: a.slice(0, -1) }).then((d) => { if (d) N.open('dost'); return null; }); }
    return undefined;
  });
  addEventListener('shuto', () => {
    G = N.g; app = N.app; race = N.race; player = N.player; T = G.THREE;
    koz = N.add('<div id="nxkoz" hidden><small>BERKINMACHOQ</small><b>40</b><span>Qarama! Hamma yashirinyapti</span></div>');
    sig = N.add('<div id="nxsig" hidden><small>YASHIRIN GARAJ SIGNALI</small><i></i></div>');
    qur();
    N.on('keyin', garajlar);
    N.api('/api/neon/oyinlar').then((d) => { Y.top = new Set(d.garaj.map((g) => g.n)); Y.tayyor = true; }).catch(() => {});
  });
})();
