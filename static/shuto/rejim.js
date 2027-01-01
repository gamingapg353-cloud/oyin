// Neon shahar rejimlari: bir vaqtda bitta o'yin ketadi (tomdan sakrash, kater, quvish, berkinmachoq, drift vaqti, ko'rgazma).
// Bu yerda: rejimni boshlash va yopish, ekrandagi holat kartasi, natija kartasi, tomdan sakrash va kater sayri.
// Quvish, berkinmachoq, garajlar — quvish.js; musobaqalar — musobaqa.js. Pul va natijani server hisoblaydi: py/game_neon2.py
(() => {
  const N = window.neon, root = document.documentElement;
  const { sin, cos, abs, min, max, hypot, tan, atan2, sign, round, PI } = Math;
  const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), wrap = (a) => atan2(sin(a), cos(a));
  const R = () => Math.random() - 0.5, P = 120, KUCH = 14;     // tortishish: o'yinda sal kuchliroq — uzoq osilib qolmasin
  let G, app, race, player, T, box, nat, M = null;
  N.HOLAT = ['', 'Poygada', 'Katerda', 'Politsiya', 'Quvishda', 'Berkinmachoqda', "Ko'rgazmada", 'Driftda', 'Tomda'];

  // =========================================================================
  //  Rejim: { id, nom, holat, kocha (ko'chada mashinalar yursinmi), kamera0, kadr(dt), keyin(dt), kamera(dt), maydon(h), yop(), yana() }
  // =========================================================================
  function band() {
    if (N.room?.state === 'run') return "Avval do'stlar bilan o'yinni tugating";
    if (N.job) return "Avval ishni tugating (P — Ishlar)";
    if (N.ishlar?.D) return 'Avval derbini tugating';
    return '';
  }
  function och(m, xona = false) {
    const yoq = xona ? '' : band();
    if (yoq) { N.note(yoq, true); N.say(yoq, ''); return false; }
    const joy = M?.qaytish;
    if (M) yop(false);
    if (race.active) app.act.free();
    N.close(); N.watch(null);
    const p = player();
    M = m;
    m.qaytish = joy || [p.x, p.z, p.h]; m.cam = G.set.cam;
    if (m.kamera0 !== undefined && m.kamera0 !== G.set.cam) { G.set.cam = m.kamera0; G.applyCam(); }
    N.holat = m.holat || 1;
    app.qulf = `${m.nom} ketyapti`;
    if (m.maydon) app.maydon = m.maydon;
    if (!m.kocha) G.busy(false);
    root.classList.add('rejim', `r-${m.id}`);
    nat.hidden = true; box.hidden = !!m.hudsiz;
    hud({ k: m.nom, b: '', s: '', p: null });
    return true;
  }
  function yop(qayt = true) {
    const m = M, p = player();
    if (!m) return;
    M = null;
    app.maydon = null; app.qulf = ''; N.holat = 0; p.y = 0; p.kuch = 1; p.dead = false;
    p.model.root.rotation.x = 0; p.model.root.visible = true;
    root.classList.remove('rejim', `r-${m.id}`);
    nat.hidden = true; box.hidden = true;
    N.marks.length = 0; N.route(null);
    G.busy(true);
    if (G.set.cam !== m.cam) { G.set.cam = m.cam; G.applyCam(); }
    m.yop?.();
    if (qayt) app.travel(...m.qaytish, 'Erkin haydash');
  }
  const yozilgan = {};
  function hud(o) { // k — nomi, b — katta yozuv, s — izoh, p — chiziq (0..1)
    for (const [k, v] of Object.entries(o)) {
      if (yozilgan[k] === v) continue;
      yozilgan[k] = v;
      if (k === 'p') { box.querySelector('u').hidden = v === null; if (v !== null) box.querySelector('u i').style.width = `${clamp(v) * 100}%`; } else if (k === 'rang') box.style.setProperty('--r', v || ''); else box.querySelector({ k: 'small', b: 'b', s: 'span' }[k]).textContent = v;
    }
  }
  function natija({ nom, katta, satr = '', pay, rows, yana = true }) {
    if (!M) return;
    M.tugadi = true;
    box.hidden = true;
    nat.innerHTML = `<small>${N.esc(nom || M.nom)}</small><h1>${N.esc(katta)}</h1>${satr ? `<p class="iz">${satr}</p>` : ''}${pay === undefined ? '' : `<p>${pay ? `+${N.som(pay)}` : 'Bugungi mukofotlar tugagan'}</p>`}${rows ? `<div class="nxr">${rows.map((r) => `<p class="${r.me ? 'me' : ''}"><b>${r.i}</b>${N.esc(r.n)}<span>${N.esc(r.v || '')}</span><em>${r.pay ? `+${N.som(r.pay)}` : ''}</em></p>`).join('')}</div>` : ''}<div>${yana && M.yana ? '<button class="hot" data-r="yana"><k>ENTER</k>YANA</button>' : ''}<button data-r="x"><k>X</k>CHIQISH</button></div>`;
    nat.hidden = false;
  }
  function tanla(a) { const m = M; if (!m) return; if (a === 'yana' && m.yana) { nat.hidden = true; m.yana(); } else yop(); }

  /** Yolg'iz o'yinni serverda boshlash va tugatish. */
  N.oyin = {
    async boshla(tur) { try { return (await N.api('/api/neon/oyin/boshla', { tur })).id; } catch (e) { N.say(e.message, ''); return null; } },
    async tugat(id, body) { const i = await id; if (!i) return null; try { return await N.api('/api/neon/oyin/tugat', { id: i, ...body }); } catch (e) { N.say(e.message, ''); return null; } },
  };
  /** Mashinani joyida ushlab turadi (tormoz — orqaga yurib ketmasin). */
  function toxta() {
    const p = player(), yur = p.vx * sin(p.h) - p.vz * cos(p.h);
    Object.assign(G.inp, { gas: 0, brake: yur > 2 ? 0.9 : 0, steer: 0, drift: false });
    if (yur <= 2) { p.vx *= 0.85; p.vz *= 0.85; }
  }
  N.rejim = { toxta, och, yop, hud, natija, band, get now() { return M; } };

  // Tugmalar: rejimda X va ESC — chiqish, o'yinni buzadiganlari yopiq. Bu fayl jonli.js dan oldin eshitadi
  const YOPIQ = ['KeyR', 'KeyB', 'KeyJ', 'KeyY', 'KeyQ', 'KeyI', 'KeyG', 'KeyU', 'KeyE', 'KeyO', 'KeyP', 'Home', 'Tab'];
  addEventListener('keydown', (e) => {
    if (!M || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT' || app.kino) return;
    const eat = () => { e.stopImmediatePropagation(); e.preventDefault(); };
    if (M.tugma?.(e)) { eat(); return; }
    if (e.code === 'KeyX' || e.code === 'Escape') { eat(); if (!e.repeat) yop(); } else if (e.code === 'Enter' && M.tugadi) { eat(); if (!e.repeat) tanla('yana'); } else if (YOPIQ.includes(e.code)) eat();
  }, true);

  // ---- Umumiy shakllar ----
  const nurMat = (rang, kuch) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(rang) } },
    vertexShader: 'varying float h, e; void main(){ h = uv.y; e = abs(normalize(normalMatrix * normal).z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying float h, e; uniform vec3 c; void main(){ gl_FragColor = vec4(c * 1.6, ${kuch}); }` });
  /** Yerdagi halqa va tepaga chiqqan nur. */
  N.nur = (rang, r = 4, b = 14) => {
    const g = new T.Group(), ring = new T.Mesh(new T.RingGeometry(r * 0.86, r, 40), nurMat(rang, '1.')), beam = new T.Mesh(new T.CylinderGeometry(r * 0.93, r * 0.93, b, 28, 1, true), nurMat(rang, 'pow(1. - h, 2.4) * e * e * .4'));
    ring.rotation.x = -PI / 2; ring.position.y = 0.07; beam.position.y = b / 2; g.add(ring, beam); G.scene.add(g); g.visible = false;
    return g;
  };
  /** Havodagi yozuv (masofa belgisi, joy nomi). */
  N.yozuv = (matn, boyi = 2, rang = '#4ff5e0') => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), F = 'italic 900 92px "Arial Black","Segoe UI Black",Arial';
    x.font = F; c.width = x.measureText(matn).width + 50; c.height = 128; x.font = F; x.textBaseline = 'middle';
    x.shadowColor = rang; x.shadowBlur = 16; x.fillStyle = rang; x.fillText(matn, 22, 68); x.shadowBlur = 0; x.fillStyle = 'rgba(255,255,255,.75)'; x.fillText(matn, 22, 68);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(boyi * c.width / c.height, boyi), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }));
    return m;
  };
  const kit = (g) => { const m = new T.Mesh(g.build(), G.city.T.kit); m.layers.enable(1); return m; };
  N.kit = kit;

  // =========================================================================
  //  Tomdan sakrash: baland yo'lak, tramplin, uchish va qo'nish joyigacha masofa
  // =========================================================================
  const EN = 8, RAMP = 26;
  let J = null;
  const yolaklar = new Map();
  function yolak(i) { // mashina yo'nalishi bo'ylab -z ga qaragan; joyiga keyin qo'yiladi
    if (yolaklar.has(i)) return yolaklar.get(i);
    const j = N.data.sakrash[i], g = new G.G(), tg = tan(j.a * PI / 180), y = (s) => j.H + (s > j.L ? tg * (s - j.L) ** 2 / (2 * RAMP) : 0), past = j.H - 1.3;
    g.set('#171d2c', 0, 0.5); g.box(EN * 2, 1.3, j.L, 0, past, -j.L / 2);
    for (let k = 0; k < 12; k += 1) {
      const a = j.L + RAMP * k / 12, b = j.L + RAMP * (k + 1) / 12, ya = y(a), yb = y(b);
      g.set('#202840', 0, 0.45); g.quad([-EN, ya, -a], [EN, ya, -a], [EN, yb, -b], [-EN, yb, -b]); g.quad([-EN, past, -b], [EN, past, -b], [EN, past, -a], [-EN, past, -a]);
      for (const s of [-EN, EN]) g.dquad([s, past, -a], [s, past, -b], [s, yb, -b], [s, ya, -a]);
      g.set('#ff5d92', 2.4, 0.4); for (const s of [-1, 1]) g.beam([s * (EN - 0.12), ya + 0.1, -a], [s * (EN - 0.12), yb + 0.1, -b], 0.22, 0.22);
      if (k % 2) { g.set('#ffb347', 1.7, 0.4); for (const s of [-1, 1]) g.dquad([0, yb + 0.05, -b], [0, yb - (yb - ya) * 0.5 + 0.05, -b + 1], [s * 3.4, ya + 0.05, -a + 0.6], [s * 3.4, ya + (yb - ya) * 0.5 + 0.05, -a - 0.5]); }
    }
    g.set('#171d2c', 0, 0.5); g.dquad([-EN, past, -j.L - RAMP], [EN, past, -j.L - RAMP], [EN, y(j.L + RAMP), -j.L - RAMP], [-EN, y(j.L + RAMP), -j.L - RAMP]);
    g.set('#2ff5dc', 2.2, 0.4); for (const s of [-1, 1]) { g.box(0.2, 0.2, j.L, s * (EN - 0.12), j.H, -j.L / 2); g.box(0.14, 0.14, j.L, s * (EN - 0.12), j.H + 0.95, -j.L / 2); } g.box(EN * 2, 0.2, 0.2, 0, j.H, -0.1);
    g.set('#2b3350', 0, 0.5); for (let s = 2; s < j.L; s += 7) for (const k of [-1, 1]) g.box(0.14, 0.95, 0.14, k * (EN - 0.12), j.H, -s);
    g.set('#dfe7f5', 0.7, 0.5); for (let s = 14; s < j.L - 4; s += 12) g.box(0.24, 0.03, 5, 0, j.H, -s);
    g.set('#ffb347', 1.7, 0.4); for (let s = j.L - 42; s < j.L - 2; s += 9) for (const k of [-1, 1]) g.dquad([0, j.H + 0.05, -s - 3.4], [0, j.H + 0.05, -s - 2.2], [k * 3.2, j.H + 0.05, -s], [k * 3.2, j.H + 0.05, -s - 1.2]);
    for (let s = 6; s <= j.L + 12; s += (j.L + 6) / 4) { g.set('#121725', 0, 0.5); for (const k of [-1, 1]) g.cyl(0.45, 0.55, past, 10, k * 11.6, 0, -s); g.box(24, 0.8, 0.9, 0, past - 0.8, -s); g.set('#2ff5dc', 1.3, 0.4); g.box(23, 0.1, 0.1, 0, past - 0.9, -s + 0.5); }
    const o = new T.Group(); o.add(kit(g));
    const uch = j.L + RAMP;
    for (let m = 50; m <= j.nishon * 1.7 + 50; m += 50) { const t = N.yozuv(`${m} m`, 4.4, '#4ff5e0'); t.rotation.x = -PI / 2; t.position.set(0, 0.09, -uch - m); o.add(t); }   // yo'lga yozilgan masofa
    const nishon = N.nur('#ffb347', 11, 24), ich = N.nur('#ff5d92', 4.5, 10); nishon.visible = ich.visible = true; nishon.position.set(0, 0, -uch - j.nishon); ich.position.copy(nishon.position); o.add(nishon, ich);
    o.position.set(j.x, 0, j.z); o.rotation.y = -j.h; o.visible = false; G.scene.add(o);
    const v = { j, o, y, uch, tg, f: [sin(j.h), -cos(j.h)] };
    yolaklar.set(i, v);
    return v;
  }
  function sakra(i) {
    if (!och({ id: 'sakra', nom: N.data.sakrash[i].n, holat: 8, kadr: sakraKadr, keyin: sakraKeyin, kamera: balandKamera, maydon: sakraMaydon, yana: () => sakra(i), yop: () => { if (J) { J.y.o.visible = false; J = null; } } })) return;
    for (const v of yolaklar.values()) v.o.visible = false;
    const y = yolak(i), p = player(), { j, f } = y;
    y.o.visible = true;
    app.travel(j.x + f[0] * 7, j.z + f[1] * 7, j.h, j.n);
    p.place(j.x + f[0] * 7, j.z + f[1] * 7, j.h); p.y = j.H;
    J = { i, y, t: 0, id: N.oyin.boshla('sakra'), tepa: j.H };
    G.rig.snap(p); N.fill(1);
    N.say(j.n, `${j.H} metr balandlik · aniq qo'nish belgisi — ${j.nishon} m`);
  }
  function sakraMaydon(h) {
    const p = player(), { j, f, y, uch, tg } = J.y, rx = -f[1], rz = f[0];
    let s = (p.x - j.x) * f[0] + (p.z - j.z) * f[1], l = (p.x - j.x) * rx + (p.z - j.z) * rz;
    if (J.qondi) { // qo'ngandan keyin: yo'l ichida to'xtaguncha
      p.y = 0;
      const c = clamp(l, -8.6, 8.6); if (c !== l) { p.x += rx * (c - l); p.z += rz * (c - l); const v = p.vx * rx + p.vz * rz; if (v * l > 0) { p.vx -= rx * v; p.vz -= rz * v; } }
      return;
    }
    if (J.uchdi) {
      J.vy -= KUCH * h; p.y += J.vy * h;
      J.vl = damp(J.vl, J.rul * 9, 2.5, h); J.s += J.v * h; J.l = clamp(J.l + J.vl * h, -8.4, 8.4);
      p.x = j.x + f[0] * J.s + rx * J.l; p.z = j.z + f[1] * J.s + rz * J.l;
      p.vx = f[0] * J.v + rx * J.vl; p.vz = f[1] * J.v + rz * J.vl; p.h = wrap(p.h + wrap(j.h - p.h) * min(1, h * 2)); p.w = 0; p.slip = 0;
      if (p.y <= 0) qon();
      return;
    }
    const W = EN - 1.25;
    if (abs(l) > W) { const c = clamp(l, -W, W), v = p.vx * rx + p.vz * rz; p.x += rx * (c - l); p.z += rz * (c - l); if (v * l > 0) { p.vx -= rx * v * 1.25; p.vz -= rz * v * 1.25; if (abs(v) > 3) p.hit = max(p.hit, clamp(abs(v) / 20, 0.12, 0.6)); p.hx = p.x + rx * sign(l); p.hz = p.z + rz * sign(l); } l = c; }
    if (s < 2.6) { p.x += f[0] * (2.6 - s); p.z += f[1] * (2.6 - s); s = 2.6; const v = p.vx * f[0] + p.vz * f[1]; if (v < 0) { p.vx -= f[0] * v; p.vz -= f[1] * v; } }
    p.y = y(s); J.egil = atan2(tg * max(0, s - j.L) / RAMP, 1); p.hitN = 0;
    if (s >= uch) {
      const v = max(3, p.vx * f[0] + p.vz * f[1]);
      J.uchdi = J.t; J.v = v * cos(J.egil); J.vy = v * sin(J.egil); J.s = s; J.l = l; J.vl = p.vx * rx + p.vz * rz; J.rul = 0; J.kmh = v * 3.6;
      G.sound.tone(300, 0.5, 'triangle', 0.1, 900);
      for (let n = 0; n < 24; n += 1) G.fx.emit(p.x + R() * 3, p.y + 0.3, p.z + R() * 3, p.vx * 0.3 + R() * 5, 1 + Math.random() * 3, p.vz * 0.3 + R() * 5, 0.7, 0.05, 0.02, 1, { spark: 1, g: 8 });
    }
  }
  function qon() {
    const p = player(), { uch, j } = J.y;
    p.y = 0; J.qondi = J.t; J.m = max(0, round(J.s - uch)); J.v *= 0.82; p.vx *= 0.82; p.vz *= 0.82;
    G.rig.shake = 1; G.sound.boom(0.75);
    for (let n = 0; n < 40; n += 1) G.fx.emit(p.x + R() * 2.4, 0.25, p.z + R() * 2.4, p.vx * 0.4 + R() * 12, 1 + Math.random() * 4, p.vz * 0.4 + R() * 12, 0.6, 0.05, 0.015, 1, { spark: 1, g: 12 });
    for (let n = 0; n < 12; n += 1) N.smoke(p);
    J.aniq = abs(J.m - j.nishon) <= N.data.nishon;
    N.say(`${J.m} METR`, J.aniq ? "Aniq qo'nish — ×1.6!" : J.m > j.nishon ? `Belgidan ${J.m - j.nishon} m oshdi` : `Belgiga ${j.nishon - J.m} m yetmadi`);
  }
  function sakraKadr(dt) {
    J.t += dt;
    const q = G.inp;
    if (J.uchdi && !J.qondi) { J.rul = q.steer; Object.assign(q, { gas: 0, brake: 0, steer: 0, drift: false }); }
    if (J.qondi) { const s = q.steer * 0.3; if (J.t - J.qondi > 0.5) toxta(); else Object.assign(q, { gas: 0, brake: 0, drift: false }); q.steer = s; }
  }
  function sakraKeyin(dt) {
    const p = player(), o = p.model.root, havo = J.uchdi && !J.qondi;
    o.rotation.order = 'YXZ';
    J.qiya = damp(J.qiya || 0, havo ? atan2(J.vy, max(6, J.v)) * 0.62 : J.qondi ? 0 : J.egil || 0, havo ? 3 : 12, dt); o.rotation.x = J.qiya;
    const s = (p.x - J.y.j.x) * J.y.f[0] + (p.z - J.y.j.z) * J.y.f[1];
    hud(havo ? { b: `${max(0, round(s - J.y.uch))} m`, s: `balandlik ${round(p.y)} m · ${(J.t - J.uchdi).toFixed(1)} s`, p: null } : { b: `${round(p.kmh)} km/soat`, s: J.qondi ? '' : 'GAZ va NITRO — tramplindan uching', p: J.qondi ? null : s / J.y.uch });
    if (J.qondi && !J.yubor && (J.t - J.qondi > 1.5)) {
      J.yubor = true;
      const { i, m, kmh } = J, mazmun = `Tramplindan ${round(kmh)} km/soat bilan uchdingiz`;
      N.oyin.tugat(J.id, { joy: i, m }).then((d) => {
        if (M?.id !== 'sakra' || J?.m !== m) return;
        natija({ katta: `${m} METR`, satr: `${d?.aniq ? "Aniq qo'nish! " : ''}${d?.rekord ? 'Shahar rekordi!' : d?.better ? "O'zingizning eng uzun sakrashingiz" : d ? `Eng yaxshi natijangiz: ${d.best} m` : mazmun}`, pay: d?.pay });
        if (d?.rekord || d?.aniq) N.cheer(); else if (d?.better) N.burst('🚀', 6);
      });
    }
  }
  function balandKamera() { // kamera balandlikni o'zi bilmaydi (kapot va salon kamerasi bundan mustasno — ular mashinaga bog'langan)
    const p = player(), m = G.rig.mode;
    if (p.y && (m === 0 || m === 1 || m === 4)) { G.cam.position.y += p.y; G.cam.updateMatrixWorld(); }
  }

  // =========================================================================
  //  Kater: Neon Bay bo'ylab sayr. Suv ko'chalar bilan bo'lingan — ularning ustidan tramplinda sakraladi
  // =========================================================================
  const CHET = 41.5, mk = (c) => (c - 4.5) * P;
  const GID = { 0: ['Bay Port', 'Belgilar orasidan o\'ting. Ko\'cha ustidan — tramplinda'], 4: ['Shimoliy qirg\'oq', 'O\'ng tomonda — Neon Bay minorasi'], 8: ['Ochiq suv', 'Shaharning eng keng joyi'], 11: ['Sharqiy burilish', 'Minora endi chap tomonda'], 15: ['Janubiy yo\'l', 'Yarmidan ko\'pi ortda qoldi'], 19: ['Port chiroqlari', 'Oxirgi belgi yaqin'] };
  let K = null, kater = null, dengiz = null;
  function katerShakli() {
    const g = new G.G(), suyri = [[-1.25, 2.9], [-1.3, 0.4], [-0.95, -1.7], [0, -3.5]], yuq = 0.78, tub = 0.05;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i += 1) {
      const [x0, z0] = suyri[i], [x1, z1] = suyri[i + 1], a = [s * -x0, yuq, z0], b = [s * -x1, yuq + (i === 2 ? 0.16 : 0), z1], c = [s * -x1 * 0.62, tub + (i === 2 ? 0.3 : 0), z1 + (i === 2 ? 0.5 : 0)], d = [s * -x0 * 0.62, tub, z0];
      g.set('#eef3fa', 0.05, 0.25); g.dquad(a, b, c, d);
      g.set('#2ff5dc', 2.3, 0.4); g.beam([a[0], a[1] - 0.2, a[2]], [b[0], b[1] - 0.2, b[2]], 0.07, 0.07);
      g.set('#232b42', 0, 0.4); g.dquad([0, yuq - 0.06, z0], [0, yuq - 0.02, z1], [b[0], b[1] - 0.04, z1], [a[0], a[1] - 0.04, z0]);
    }
    g.set('#dfe6f2', 0.03, 0.3); g.dquad([-1.25, yuq, 2.9], [1.25, yuq, 2.9], [0.78, tub, 2.9], [-0.78, tub, 2.9]);
    g.set('#0c1422', 0, 0.08); g.dquad([-0.95, yuq, -0.9], [0.95, yuq, -0.9], [0.8, yuq + 0.62, -0.25], [-0.8, yuq + 0.62, -0.25]);
    for (const s of [-1, 1]) g.dquad([s * 0.95, yuq, -0.9], [s * 0.8, yuq + 0.62, -0.25], [s * 1.0, yuq + 0.3, 0.9], [s * 1.02, yuq, 0.9]);
    g.set('#ff5d92', 0.1, 0.5); for (const z of [0.35, 1.55]) { g.box(1.5, 0.34, 0.5, 0, yuq - 0.05, z); g.box(1.5, 0.5, 0.14, 0, yuq + 0.1, z + 0.3); }
    g.set('#20283c', 0, 0.4); for (const s of [-0.5, 0.5]) { g.box(0.42, 0.72, 0.5, s, yuq - 0.1, 2.98); g.cyl(0.05, 0.05, 0.7, 6, s, 0, 3.1); }
    g.set('#4ff5e0', 3); g.box(0.1, 0.1, 0.1, 0, yuq + 0.62, 2.6); g.set('#8fa3c7', 0, 0.4); g.cyl(0.03, 0.03, 0.62, 6, 0, yuq, 2.6);
    g.set('#fff2d8', 3); g.box(0.5, 0.08, 0.1, 0, yuq + 0.06, -2.75);
    return g;
  }
  const katerYasa = () => { kater ||= kit(katerShakli()); const m = new T.Mesh(kater.geometry, kater.material); m.layers.enable(1); m.rotation.order = 'YXZ'; m.visible = false; G.scene.add(m); return m; };
  function dengizYasa() { // belgilar va tramplinlar
    const yol = N.data.kema, o = new T.Group(), gr = new G.G(), ram = [];
    const suvda = yol.map(([c, w], i) => { const ora = w === 21 || i === 0 || i === yol.length - 1 ? 0 : (i % 2 ? 1 : -1) * 13, q = yol[i + 1] || yol[i - 1], tik = q[0] === c; return { x: mk(c) + (tik ? ora : 0), z: mk(w) + (tik ? 0 : ora) }; });
    suvda.forEach((b, i) => { // suzib turgan darvoza: ikki belgi
      const [c, w] = yol[i], [c1, w1] = yol[i + 1] || [2 * c - yol[i - 1][0], 2 * w - yol[i - 1][1]], dx = c1 - c, dz = w1 - w;
      for (const s of [-1, 1]) { const x = b.x - dz * 6.5 * s, z = b.z + dx * 6.5 * s; gr.set(s < 0 ? '#e8403a' : '#36c26a', 0.25, 0.5); gr.cyl(0.9, 0.75, 0.8, 12, x, -0.1, z); gr.cyl(0.34, 0.1, 2.3, 8, x, 0.7, z); gr.set('#ffe9a8', 3.2); gr.sphere(0.22, x, 3.2, z, 8, 6); }
    });
    for (let i = 0; i < yol.length - 1; i += 1) for (const [a, b] of [[yol[i], yol[i + 1]], [yol[i + 1], yol[i]]]) {
      const dx = b[0] - a[0], dz = b[1] - a[1], k = `${a}:${dx},${dz}`; if (ram.some((r) => r.k === k)) continue;
      const x = mk(a[0]) + dx * 37.5, z = mk(a[1]) + dz * 37.5; ram.push({ k, a, dx, dz });
      gr.push(x, 0, z, 0, atan2(-dx, -dz), 0); gr.set('#202840', 0, 0.45); gr.quad([-4, 0.05, 4.5], [4, 0.05, 4.5], [4, 2.1, -3], [-4, 2.1, -3]); gr.dquad([-4, -0.2, -3], [4, -0.2, -3], [4, 2.1, -3], [-4, 2.1, -3]);
      for (const s of [-4, 4]) { gr.dquad([s, 0.05, 4.5], [s, -0.2, 4.5], [s, -0.2, -3], [s, 2.1, -3]); gr.set('#ff5d92', 2.3, 0.4); gr.beam([s, 0.14, 4.5], [s, 2.2, -3], 0.18, 0.18); gr.set('#202840', 0, 0.45); }
      gr.set('#ffb347', 1.8, 0.4); for (const t of [3, 0.6]) for (const s of [-1, 1]) { const y = (q) => 0.05 + (4.5 - q) * 2.05 / 7.5 + 0.06; gr.dquad([0, y(t - 1.6), t - 1.6], [0, y(t - 0.8), t - 0.8], [s * 2.2, y(t), t], [s * 2.2, y(t - 0.8), t - 0.8]); }
      gr.pop();
    }
    o.add(kit(gr)); o.visible = false; G.scene.add(o);
    dengiz = { o, suvda, ram, nur: N.nur('#4ff5e0', 7.5, 16) };
  }
  function kemaBoshla() {
    if (!och({ id: 'kema', nom: 'Neon Bay sayri', holat: 2, kamera0: 4, kadr: kemaKadr, keyin: kemaKeyin, kamera: balandKamera, maydon: kemaMaydon, yana: kemaBoshla, yop: () => { K.m.visible = false; dengiz.o.visible = dengiz.nur.visible = false; K = null; } })) return;
    if (!dengiz) dengizYasa();
    const a = dengiz.suvda[0], p = player();
    dengiz.o.visible = true;
    app.travel(a.x, a.z + 22, 0, 'Neon Bay'); p.place(a.x, a.z + 22, 0);
    K = { m: K?.m || katerYasa(), x: a.x, z: a.z + 22, h: 0, v: 0, yon: 0, w: 0, y: 0, vy: 0, t: 0, n: 0, go: false, id: N.oyin.boshla('kema'), q: { gas: 0, brake: 0, steer: 0 }, chay: 0 };
    K.m.visible = true; G.rig.snap(p); N.fill(0.6);
  }
  function kemaMaydon(h) {
    const p = player(), k = K, q = k.q, nit = p.nitro || 0;
    if (k.havo) {
      k.havo -= h; k.vy -= KUCH * h; k.y += k.vy * h; k.x += k.vx * h; k.z += k.vz * h;
      if (k.havo <= 0 || k.y < 0) { k.havo = 0; k.y = 0; k.vy = 0; G.rig.shake = max(G.rig.shake, 0.55); sachra(26, 1); G.sound.boom(0.4); }
    } else {
      const top = 36 * (1 + 0.25 * nit);
      k.v += (q.gas * 13 * (1 - k.v / top) + nit * 5 - q.brake * (k.v > 0 ? 15 : 5) - k.v * 0.05) * h; k.v = clamp(k.v, -6, 42);
      k.w = damp(k.w, q.steer * clamp(abs(k.v) / 7) * 1.9 * sign(k.v || 1) * (q.drift ? 1.5 : 1), 5, h); k.h = wrap(k.h + k.w * h);
      k.yon = damp(k.yon, k.w * k.v * 0.34, 3, h);                       // burilganda suvda yonga suriladi
      k.vx = sin(k.h) * k.v - cos(k.h) * k.yon; k.vz = -cos(k.h) * k.v - sin(k.h) * k.yon; k.x += k.vx * h; k.z += k.vz * h;
      const c = round(k.x / P + 4.5), w = round(k.z / P + 4.5);
      for (const [d, o, i] of [[k.x - mk(c), k.z - mk(w), 0], [k.z - mk(w), k.x - mk(c), 1]]) {
        if (abs(d) < 33) continue;
        const s = sign(d), r = dengiz.ram.find((e) => e.a[0] === c && e.a[1] === w && (i ? e.dz === s && !e.dx : e.dx === s && !e.dz)), tez = (i ? k.vz : k.vx) * s;
        if (r && abs(o) < 5.6 && tez > 3) { // tramplin: ko'cha ustidan albatta yetib borsin
          const v = max(tez, 18), vaqt = max(1.75, 42 / v); k.havo = vaqt; k.vy = KUCH * vaqt / 2; k.vx = r.dx * v; k.vz = r.dz * v; k.v = v; k.yon = 0; k.h = wrap(k.h + wrap(atan2(r.dx, -r.dz) - k.h) * 0.8); G.sound.tone(260, 0.4, 'triangle', 0.09, 700); break;
        }
        const z = r && abs(o) < 5.6 ? 99 : CHET; if (abs(d) > z) { if (i) { k.z = mk(w) + s * z; } else k.x = mk(c) + s * z; if (tez > 2) { p.hit = max(p.hit, clamp(tez / 22, 0.1, 0.7)); p.hx = k.x; p.hz = k.z; } if (tez > 0) k.v *= 0.35; k.h = wrap(k.h + wrap((i ? (s > 0 ? 0 : PI) : s > 0 ? -PI / 2 : PI / 2) - k.h) * min(1, h * 5)); }
      }
      for (const [ox, oz, or] of window.__suv || []) { const dx = k.x - ox, dz = k.z - oz, l = hypot(dx, dz), pen = or + 1.6 - l; if (pen > 0) { k.x += dx / l * pen; k.z += dz / l * pen; if (k.v > 5) { p.hit = max(p.hit, clamp(k.v / 30, 0.1, 0.5)); p.hx = ox + dx / l * or; p.hz = oz + dz / l * or; } k.v *= 0.8; } }
    }
    p.x = k.x; p.z = k.z; p.h = k.h; p.vx = k.vx; p.vz = k.vz; p.y = k.y; p.slip = 0; p.w = 0; p.hitN = 0;
  }
  function kemaKadr(dt) {
    const q = G.inp; Object.assign(K.q, { gas: K.tugadi ? 0 : q.gas, brake: K.tugadi ? 0.3 : q.brake, steer: q.steer, drift: q.drift });
    if (K.q.gas) K.go = true;
    if (K.go && !K.tugadi) K.t += dt;
    Object.assign(q, { steer: 0, drift: false });
  }
  function sachra(n, kuch) { const k = K, a = sin(k.h), b = -cos(k.h); for (let i = 0; i < n; i += 1) { const s = R() * 2.6; G.fx.emit(k.x - a * 2.6 - b * s, 0.2 + k.y, k.z - b * 2.6 + a * s, k.vx * 0.25 + R() * 6 * kuch, 1 + Math.random() * 3.4 * kuch, k.vz * 0.25 + R() * 6 * kuch, 0.8, 0.3, 1.5, 0.45, { red: -1 }); } }
  function kemaKeyin(dt) {
    const k = K, p = player(), m = k.m, yol = dengiz.suvda;
    p.model.root.visible = false;
    k.chay += dt; m.position.set(k.x, 0.02 + k.y + (k.havo ? 0 : sin(k.chay * 2.1) * 0.05), k.z);
    k.ogma = damp(k.ogma || 0, clamp(-k.w * 0.3, -0.4, 0.4), 5, dt); k.burun = damp(k.burun || 0, k.havo ? clamp(k.vy * 0.035, -0.4, 0.5) : clamp(k.v * 0.006, 0, 0.16), 6, dt); m.rotation.set(k.burun + sin(k.chay * 1.7) * 0.012, -k.h, k.ogma);
    if (!k.havo && k.v > 5 && Math.random() < dt * (20 + k.v * 2)) sachra(1, 0.5 + k.v / 50);
    const b = yol[k.n];
    if (b && !k.tugadi) {
      dengiz.nur.visible = true; dengiz.nur.position.set(b.x, 0, b.z); N.marks.length = 0; N.marks.push({ ...b, col: '#4ff5e0', t: `${k.n + 1}` });
      if (hypot(k.x - b.x, k.z - b.z) < 10.5 && k.y < 4) {
        const g = GID[k.n]; if (g) N.say(...g); k.n += 1; G.sound.ev('gate'); N.fill(0.12);
        if (k.n === yol.length) { k.tugadi = true; dengiz.nur.visible = false; kemaTugat(); }
      }
    }
    hud({ b: app.fmt(k.t).slice(0, 8), s: k.go ? `${k.n} / ${yol.length} belgi · ${round(k.v * 3.6)} km/soat` : 'GAZ bosing — vaqt shunda boshlanadi', p: k.n / yol.length });
  }
  async function kemaTugat() {
    G.sound.ev('finish'); N.burst('⛵', 8);
    const t = Math.round(K.t * 1000) / 1000, d = await N.oyin.tugat(K.id, { t });
    if (M?.id !== 'kema') return;
    natija({ katta: app.fmt(t), satr: d ? `${d.place === 1 && d.better ? 'Eng tez sayr — sizniki!' : `Jadvalda ${d.place}-o'rin`}` : '', pay: d?.pay });
    if (d?.place === 1 && d.better) N.cheer();
  }
  const katerlar = new Map();
  function dostKaterlari() { // do'st kemada bo'lsa — mashinasi o'rniga kateri ko'rinadi
    for (const f of N.friends.values()) {
      let m = katerlar.get(f.k);
      const on = f.busy === 2 && f.model && f.far < 280;
      if (on) { if (!m) katerlar.set(f.k, m = katerYasa()); f.model.root.visible = false; m.position.set(f.x, 0.02 + (f.y || 0), f.z); m.rotation.set(f.y > 0.3 ? 0.12 : 0.06, -f.h, 0); }
      if (m) m.visible = !!on;
    }
    for (const [k, m] of katerlar) if (!N.friends.has(k)) { G.scene.remove(m); katerlar.delete(k); }
  }

  // =========================================================================
  //  «O'yinlar» bo'limi
  // =========================================================================
  let D = null, xatosi = '';
  N.oyinlar = async () => { try { D = await N.api('/api/neon/oyinlar'); xatosi = ''; } catch (e) { xatosi = e.message; } N.draw(); return D; };
  N.oyinD = () => D;
  const karta = N.karta = (t, d, l, b) => `<section class="ishk"><h2>${t}</h2><p>${d}</p>${l ? `<small>${l}</small>` : ''}<div>${b}</div></section>`;
  const TAB = [];
  N.oyinKarta = (fn, act) => TAB.push([fn, act]);
  function korinish() {
    if (!D) { if (!xatosi) N.oyinlar(); return `<p class="yoq">${xatosi || 'Yuklanmoqda…'}</p>`; }
    const s = N.data.sakrash, kun = (k) => (D.left[k] ? `mukofotli: bugun yana ${D.left[k]} ta` : 'bugungi mukofotlar tugagan — mashq uchun ochiq');
    return `${karta('Tomdan sakrash', "Baland tomdan tezlanib uching. Qancha uzoq uchsangiz — shuncha ko'p pul, belgiga aniq qo'nsangiz — ×1.6.", kun('sakra'), s.map((j, i) => `<button data-a="sakra" data-k="${i}"${i ? '' : ' class="hot"'}>${N.esc(j.n)} · ${j.H} m${D.sakra[i]?.men ? ` · siz: ${D.sakra[i].men} m` : ''}</button>`).join('') + D.sakra.map((r, i) => (r.top ? `<em class="rek">${N.esc(s[i].n)}: ${N.esc(r.top[0])} — ${r.top[1]} m</em>` : '')).join(''))}
      ${karta('Kemada port sayri', "Neon Bay atrofida katerda aylanasiz: 21 ta belgi, ko'chalar ustidan tramplinda sakraysiz.", `${kun('kema')}${D.kema.top ? ` · eng tez: ${N.esc(D.kema.top[0])} — ${app.fmt(D.kema.top[1])}` : ''}${D.kema.men ? ` · siz: ${app.fmt(D.kema.men)}` : ''}`, '<button class="hot" data-a="kema">SUVGA TUSHISH</button>')}
      ${TAB.map(([fn]) => fn(D, kun)).join('')}`;
  }
  N.tab('oyin', "O'yinlar", korinish, async (a, k, el) => {
    if (a === 'sakra') return sakra(+k);
    if (a === 'kema') return kemaBoshla();
    for (const [, act] of TAB) { const r = act(a, k, el); if (r !== undefined) return r; }
    return null;
  });
  N.sakra = sakra; N.kema = kemaBoshla;

  addEventListener('shuto', () => {
    G = N.g; app = N.app; race = N.race; player = N.player; T = G.THREE;
    box = N.add('<div id="nxrej" hidden><small></small><b></b><span></span><u hidden><i></i></u><button type="button">CHIQISH</button></div>');
    nat = N.add('<div id="nxnat" hidden></div>');
    box.querySelector('button').addEventListener('click', (e) => { e.currentTarget.blur(); yop(); });
    nat.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { b.blur(); tanla(b.dataset.r); } });
    N.on('kadr', (dt) => M?.kadr?.(dt));
    N.on('keyin', (dt) => { M?.keyin?.(dt); dostKaterlari(); });
    N.on('kamera', (dt) => M?.kamera?.(dt));
    N.on('poyga', () => { if (M) yop(false); });
    // Telefonda menyu tugmasi rejimdan chiqaradi; panel ochilganda ro'yxat yangilanadi
    const { menuOpen } = app;
    app.menuOpen = (v) => { if (v && M) { yop(); return; } menuOpen(v); };
    const eski = N.menu;
    N.menu = (rows) => { eski?.(rows); rows.splice(6, 0, ["O'yinlar: sakrash, kater, quvish", '', '', () => { D = null; N.open('oyin'); }]); };
  });
})();
