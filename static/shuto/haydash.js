// Neon shahar — haydash: nitro, drift va quvib o'tish balli, 20 ta radar, 400 metrlik drag, orqa ko'zgu, titrash,
// savolli poyga, poygadan keyin kinodek takror va driftni 10 soniyalik video qilib saqlash. jonli.js ustiga quriladi.
(() => {
  const N = window.neon, root = document.documentElement;
  const { sin, cos, abs, min, max, hypot, PI, exp } = Math;
  const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), damp = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
  const wrap = (a) => Math.atan2(sin(a), cos(a)), P = 120, rel = (v) => v - Math.round(v / P) * P;
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* xotira yopiq */ } };
  const load = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const R = () => Math.random() - 0.5;
  let G, app, race, player, time = 0;

  // =========================================================================
  //  Nitro (N): drift, quvib o'tish va to'g'ri javob to'ldiradi
  // =========================================================================
  let tank = 0.4, held = false, burn = 0, hiss = null;
  const fill = N.fill = (v) => { tank = clamp(tank + v); };
  function nitro(dt) {
    const p = player(), can = (held || app.touch.n) && tank > 0.01 && G.inp.gas > 0 && !p.dead && race.state !== 'count' && !app.koz;
    burn = damp(burn, can ? 1 : 0, can ? 9 : 5, dt);
    p.nitro = burn > 0.02 ? burn : 0;
    if (can) {
      tank = max(0, tank - dt * 0.27);
      const f = p.f;
      for (const w of [-0.42, 0.42]) if (Math.random() < dt * 70) G.fx.emit(p.x - f[0] * 2.35 - f[1] * w, 0.36, p.z - f[1] * 2.35 + f[0] * w, p.vx * 0.82 + R() * 1.5, 0.3 + R(), p.vz * 0.82 + R() * 1.5, 0.16, 0.16, 0.04, 1, { spark: 1 });
      if (G.rig.shake < 0.24) G.rig.shake = 0.24;
    }
    const s = G.sound;
    if (s.c && !hiss) { // shovullash ovozi
      const src = s.c.createBufferSource(), b = s.c.createBiquadFilter(), g = s.c.createGain();
      src.buffer = s.nb; src.loop = true; b.type = 'bandpass'; b.frequency.value = 2300; b.Q.value = 0.7; g.gain.value = 0;
      src.connect(b); b.connect(g); g.connect(s.m); src.start(); hiss = g;
    }
    hiss?.gain.setTargetAtTime(burn * 0.13, s.c.currentTime, 0.04);
  }

  // =========================================================================
  //  Drift va quvib o'tish balli
  // =========================================================================
  const C = { pts: 0, drift: 0, mult: 1, idle: 0, near: 0 };
  let ball = null, lostAt = 0;
  const seen = new Map(); // mashina -> eng yaqin kelgani
  function combo(dt) {
    const p = player(), on = !app.koz && !race.show && race.state !== 'count' && race.state !== 'done' && !N.solid && p.gear !== 'R';
    const sliding = on && p.slip > 0.24 && p.speed > 7;
    if (sliding) {
      const add = p.speed * min(1, p.slip) * 13 * C.mult * dt;
      C.pts += add; C.drift += add; C.idle = 0;
      C.mult = min(5, C.mult + dt * 0.32);
      fill(dt * (0.1 + p.slip * 0.13));
    } else C.idle += dt;
    // Tegmay quvib o'tish: yonidan 1,9–3,4 metr oraliqda, tez o'tilsa
    for (const c of on ? G.near : []) {
      const f = p.f, dx = c.x - p.x, dz = c.z - p.z, a = dx * f[0] + dz * f[1], b = abs(-dx * f[1] + dz * f[0]);
      const v = hypot(p.vx - (c.vx ?? sin(c.h) * (c.v || 0)), p.vz - (c.vz ?? -cos(c.h) * (c.v || 0)));
      const old = seen.get(c);
      if (abs(a) < 5 && b < 3.4 && b > 1.5 && v > 11 && p.speed > 13) { if (!old) seen.set(c, { t: time, a }); } else if (old && abs(a) > 5.5) {
        seen.delete(c);
        if (old.a * a <= 0 && time - lostAt > 0.7 && !c.stun) { const add = Math.round(120 * C.mult * clamp(v / 25, 0.7, 2)); C.pts += add; C.near += 1; C.idle = 0; C.mult = min(5, C.mult + 0.35); fill(0.07); flash(`QUVIB O'TISH +${add}`); G.sound.tone(980, 0.1, 'triangle', 0.09); }
      }
    }
    if (C.pts && C.idle > 2.1) bank();
    draw();
  }
  function reset() { Object.assign(C, { pts: 0, drift: 0, mult: 1, idle: 0, near: 0 }); }
  async function bank() {
    const pts = Math.round(C.pts), best = Math.round(C.drift), near = C.near;
    reset();
    if (pts < 300) return;
    flash(`${pts.toLocaleString('ru')} BALL${best > 2500 && !root.classList.contains('touch') ? ' · O — VIDEO' : ''}`, 'ok');
    G.sound.tone(660, 0.1, 'triangle', 0.1); setTimeout(() => G.sound.tone(990, 0.16, 'triangle', 0.1), 80);
    try {
      const d = await N.api('/api/neon/ball', { points: pts, best });
      if (d.record && !near) { N.say('Eng uzun driftingiz', `${best.toLocaleString('ru')} ball${d.pay ? ` · +${N.som(d.pay)}` : ''}`); N.burst('🔥', 5); } else if (d.pay) flash(`+${N.som(d.pay)}`, 'pul');
    } catch { /* aloqa yo'q — ball o'yinda ko'rindi, xolos */ }
  }
  let flashT = 0;
  function flash(t, k = '') { ball.b.textContent = t; ball.b.className = k; ball.b.dataset.on = '1'; clearTimeout(flashT); flashT = setTimeout(() => { delete ball.b.dataset.on; }, 1500); }
  function draw() {
    const on = C.pts > 40;
    if (ball.on !== on) { ball.on = on; ball.el.classList.toggle('on', on); }
    if (on) { ball.i.textContent = Math.round(C.pts).toLocaleString('ru'); ball.u.textContent = `×${C.mult.toFixed(1)}`; ball.s.style.width = `${clamp(1 - C.idle / 2.1) * 100}%`; ball.t.textContent = C.near && !C.drift ? "QUVIB O'TISH" : 'DRIFT'; }
    const w = Math.round(tank * 100);
    if (ball.w !== w || ball.f !== burn > 0.1) { ball.w = w; ball.f = burn > 0.1; ball.n.style.width = `${w}%`; ball.n.parentNode.parentNode.classList.toggle('on', ball.f); }
  }

  // =========================================================================
  //  Radarlar
  // =========================================================================
  const HOT = new Map();
  let prev = null;
  function radars() {
    const p = player(), now = [p.x, p.z];
    if (prev && !app.koz && hypot(now[0] - prev[0], now[1] - prev[1]) < 12 && p.kmh >= N.data.min) {
      N.data.radars.forEach((r, i) => {
        const [a, b, c] = r.ns ? [prev[1] - r.z, now[1] - r.z, now[0] - r.x] : [prev[0] - r.x, now[0] - r.x, now[1] - r.z];
        if (a * b > 0 || abs(c) > 10.5 || time - (HOT.get(i) || -9) < 5) return;
        HOT.set(i, time); shoot(i, Math.round(p.kmh));
      });
    }
    prev = now;
  }
  async function shoot(i, kmh) {
    ball.flash.classList.remove('a'); void ball.flash.offsetWidth; ball.flash.classList.add('a');
    G.sound.tone(2400, 0.05, 'square', 0.08); setTimeout(() => G.sound.tone(1800, 0.07, 'square', 0.06), 70);
    N.say(`${kmh} KM/H`, `Radar ${i + 1}`);
    try {
      await N.syncNow();
      const d = await N.api('/api/neon/radar', { i, kmh });
      N.say(`${kmh} KM/H`, `Radar ${i + 1} · ${d.first ? "shu yerdagi eng tez — siz!" : `rekord: ${d.topn} — ${d.top}`}${d.pay ? ` · +${N.som(d.pay)}` : ''}${d.new ? ` · ${d.found}/20 topildi` : ''}`);
      if (d.first && d.pay) N.burst('📸', 4);
    } catch { /* yozilmadi */ }
  }
  function radarModels() { // ko'cha chetidagi ustun: kamera, chirog'i va tezlik belgisi
    const g = new G.G();
    g.set('#1b2130', 0, 0.4); g.box(0.5, 0.18, 0.5, 0, 0, 0); g.cyl(0.07, 0.09, 4.2, 8, 0, 0.1, 0); g.beam([0, 4.1, 0], [-1.5, 4.35, 0], 0.09, 0.09);
    g.set('#e9edf3', 0, 0.35); g.box(0.62, 0.46, 0.84, -1.55, 4.1, 0); g.set('#ffcf2e', 0.6, 0.4); g.box(0.64, 0.09, 0.86, -1.55, 4.32, 0);
    g.set('#0b0f18', 0, 0.15); g.box(0.36, 0.26, 0.06, -1.55, 4.18, 0.43); g.box(0.36, 0.26, 0.06, -1.55, 4.18, -0.43); g.set('#ff3b30', 3); g.box(0.07, 0.07, 0.07, -1.34, 4.2, 0.44); g.box(0.07, 0.07, 0.07, -1.34, 4.2, -0.44);
    const geo = g.build(), mat = G.city.T.kit;
    N.data.radars.forEach((r) => {
      const m = new G.THREE.Mesh(geo, mat); m.layers.enable(1);
      m.position.set(r.x + (r.ns ? 10.4 : 0), 0, r.z + (r.ns ? 0 : 10.4)); m.rotation.y = r.ns ? 0 : -PI / 2;
      G.scene.add(m); shapes.push(m);
    });
  }
  const shapes = N.shapes = [];
  function farShapes() { const c = G.cam.position; for (const m of shapes) m.visible = hypot(m.position.x - c.x, m.position.z - c.z) < 320; }

  // =========================================================================
  //  400 metrlik drag: start reaksiyasi va oraliq vaqtlar
  // =========================================================================
  let D = null;
  function drag() {
    if (!race.event.drag || race.show || !race.active) { D = null; return; }
    const p = player();
    if (race.state === 'count') { D = { hold: 0, top: 0 }; if (G.inp.gas > 0.5) D.hold ||= race.cd; if (!G.inp.gas) D.hold = 0; return; }
    if (!D) return;
    if (race.state === 'race') {
      if (D.go === undefined) {
        D.go = time;
        if (D.hold) { const early = D.hold - 0.6; if (early < 0.45) { D.start = 'ZO\'R START'; fill(0.35); G.sound.tone(1200, 0.12, 'triangle', 0.1); } else { D.start = "Erta gaz — g'ildirak aylandi"; D.spin = time + 0.9; } flash(D.start, early < 0.45 ? 'ok' : ''); }
      }
      if (D.react === undefined && p.speed > 0.6) D.react = time - D.go;
      p.kuch = D.spin > time ? 0.45 : 1;
      if (D.spin > time) N.smoke(p);
      if (D.h100 === undefined && p.kmh >= 100) D.h100 = race.t;
      if (D.m200 === undefined && race.s >= 200) { D.m200 = race.t; flash(`200 m: ${race.t.toFixed(2)} s`); }
      D.top = max(D.top, p.kmh);
    } else p.kuch = 1;
  }
  N.on('marra', () => {
    if (!D) return;
    const rows = [['Start', D.start || `${(D.react || 0).toFixed(2)} s da qo'zg'aldi`], ['0–100', D.h100 ? `${D.h100.toFixed(2)} s` : '—'], ['200 m', D.m200 ? `${D.m200.toFixed(2)} s` : '—'], ['Eng tezi', `${Math.round(D.top)} km/soat`]];
    setTimeout(() => G.hud.e.fin.insertAdjacentHTML('beforeend', `<div class="nxd">${rows.map(([a, b]) => `<span><i>${a}</i>${b}</span>`).join('')}</div>`), 0);
  });

  // =========================================================================
  //  Titrash
  // =========================================================================
  function buzz(h) {
    if (h < 0.15) return;
    if (root.classList.contains('touch')) navigator.vibrate?.(Math.round(30 + h * 170));
    const pad = navigator.getGamepads?.()[0];
    pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: 90 + h * 200, strongMagnitude: clamp(h), weakMagnitude: clamp(h * 0.7) }).catch(() => {});
  }

  // =========================================================================
  //  Orqa ko'zgu (K)
  // =========================================================================
  let M = null;
  function mirrorMake() {
    const T = G.THREE, rt = new T.WebGLRenderTarget(640, 176, { type: T.HalfFloatType, depthBuffer: true, generateMipmaps: false });
    const mat = new T.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, toneMapped: false, uniforms: { t: { value: rt.texture }, e: { value: 1 }, a: { value: 3.6 } },
      vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `varying vec2 q; uniform sampler2D t; uniform float e, a; vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
        void main(){ vec2 p = (q - .5) * vec2(a, 1.); vec2 d = abs(p) - vec2(a * .5 - .2, .3); float r = length(max(d, 0.)) - .2; if (r > 0.) discard;
          vec3 c = aces(texture2D(t, vec2(1. - q.x, q.y)).rgb * e * .82); c = pow(c, vec3(1. / 2.2)); c = mix(c, vec3(.05, .07, .11), smoothstep(-.055, -.04, r)); gl_FragColor = vec4(c, 1.); }` });
    const scene = new T.Scene(), mesh = new T.Mesh(new T.PlaneGeometry(2, 2), mat); mesh.frustumCulled = false; scene.add(mesh);
    const cam = new T.PerspectiveCamera(30, 3.64, 0.3, 700); cam.layers.enable(1);
    M = { rt, mat, scene, cam, flat: new T.Camera(), n: 0 };
  }
  const mirrorOn = () => M?.on && !app.ui && !G.rig.fly && !app.kino && !app.koz && G.rig.mode !== 5 && !root.classList.contains('nohud');
  function mirror() {
    if (!mirrorOn()) return;
    const p = player(), r = G.renderer, f = p.f, c = M.cam;
    if (M.n++ % 2 === 0) {
      c.position.set(p.x - f[0] * 0.4, (p.y || 0) + 1.5, p.z - f[1] * 0.4);
      c.lookAt(p.x - f[0] * 30, (p.y || 0) + 0.6, p.z - f[1] * 30); c.updateMatrixWorld();
      const m = p.model.root, was = m.visible; m.visible = false;
      r.setRenderTarget(M.rt); r.clear(); r.render(G.scene, c); m.visible = was;
    }
    const css = innerWidth, w = clamp(css * 0.25, 190, 330), h = w / 3.64, dpr = r.domElement.width / css, y = race.active ? 76 : 14;
    M.mat.uniforms.e.value = G.app.sky.exposure;
    r.setRenderTarget(null); r.setViewport((css - w) / 2 * dpr, (innerHeight - y - h) * dpr, w * dpr, h * dpr);
    const auto = r.autoClear; r.autoClear = false; r.render(M.scene, M.flat); r.autoClear = auto;
    r.setViewport(0, 0, r.domElement.width, r.domElement.height);
  }
  function toggleMirror() { if (!M) mirrorMake(); M.on = !M.on; save('neon.oyna', M.on ? '1' : '0'); N.say("Orqa ko'zgu", M.on ? 'Yoniq' : "O'chiq"); }

  // =========================================================================
  //  Savolli poyga
  // =========================================================================
  let Q = null, list = [];
  async function quizStart() {
    Q = null; quiz.el.hidden = true;
    if (!N.quiz) return;
    try { list = (await N.api('/api/neon/savollar')).rows; Q = { next: 4, i: 0, ok: 0, n: 0 }; } catch (e) { N.say(e.message, ''); }
  }
  function quizTick(dt) {
    if (!Q || race.state !== 'race') { if (Q && race.state === 'free') quizEnd(); return; }
    if (Q.now) {
      Q.left -= dt; quiz.bar.style.width = `${clamp(Q.left / 9) * 100}%`;
      if (Q.left <= 0) reply(-1);
    } else if ((Q.next -= dt) <= 0) {
      const q = Q.now = list[Q.i++ % list.length]; Q.left = 9;
      quiz.q.textContent = q.q; [...quiz.o.children].forEach((b, i) => { b.className = ''; b.lastChild.textContent = q.o[i]; });
      quiz.el.hidden = false; quiz.el.className = ''; G.sound.ev('ui');
    }
  }
  function reply(i) {
    const q = Q?.now;
    if (!q) return;
    Q.now = null; Q.next = 6; Q.n += 1;
    const ok = i === q.r, p = player();
    quiz.o.children[q.r].className = 'ok'; if (!ok && i >= 0) quiz.o.children[i].className = 'bad';
    quiz.el.className = 'done';
    if (ok) { Q.ok += 1; fill(0.6); auto = time + 1.6; flash("TO'G'RI! NITRO", 'ok'); G.sound.ev('gate'); } else { p.kuch = 0.7; setTimeout(() => { p.kuch = 1; }, 1600); flash(i < 0 ? 'VAQT TUGADI' : "NOTO'G'RI"); G.sound.tone(180, 0.3, 'sawtooth', 0.08); }
    setTimeout(() => { if (!Q?.now) quiz.el.hidden = true; }, 1500);
  }
  let auto = 0; // to'g'ri javobdan keyin nitro o'zi bir oz yonadi
  function quizEnd() { if (Q?.n) { const { ok, n } = Q; setTimeout(() => G.hud.e.fin.insertAdjacentHTML('beforeend', `<small class="nxq">To'g'ri javoblar: ${ok} / ${n}</small>`), 0); } Q = null; quiz.el.hidden = true; }
  N.on('marra', quizEnd);
  N.on('poyga', ({ show }) => { reset(); if (show) N.quiz = false; quizStart(); });
  let quiz = null;

  // =========================================================================
  //  Yozib borish va kinodek takror
  // =========================================================================
  const HZ = 30, KEEP = 200; // oxirgi 200 soniya
  let film = [], due = 0, from = 0;
  function record(dt) {
    due += dt;
    if (due < 1 / HZ) return;
    due %= 1 / HZ;
    const p = player(), cars = app.traffic.cars, t = new Float32Array(cars.length * 3);
    cars.forEach((c, i) => { t[i * 3] = c.dead ? 1e9 : c.x; t[i * 3 + 1] = c.z; t[i * 3 + 2] = c.h; });
    film.push({ at: time, p: [p.x, p.z, p.h, p.vx, p.vz, p.steer, p.brake, p.slip, p.roll, p.pitch, p.rpm, p.y || 0], gear: p.gear, m: p.model,
      r: race.rivals.map((r) => [r.m, r.x, r.z, r.h, r.steer, r.v, 0]), e: app.extra.map((f) => [f.model, f.x, f.z, f.h, f.steer, f.speed, f.y || 0]), t });
    if (film.length > HZ * KEEP) film.splice(0, HZ * 20);
  }
  N.on('poyga', () => { from = time; });
  const mix = (a, b, k) => a + (b - a) * k, turn = (a, b, k) => a + wrap(b - a) * k;

  /** Takror: `sec` — oxirgi necha soniya; video — true bo'lsa yozib olinadi. */
  let K = null;
  function replay(sec, opt = {}) {
    const all = film.filter((f) => f.at >= time - sec && f.at >= (opt.from || 0));
    if (all.length < HZ * 2) return N.say("Takror uchun yozuv yo'q", 'Avval biroz haydang');
    if (all.some((f) => f.m !== all[0].m)) while (all[0].m !== all.at(-1).m) all.shift(); // mashina almashgan
    if (N.watch) N.watch(null);
    N.close(); app.menuOpen(false);
    const p = player();
    K = { all, t: all[0].at, end: min(all.at(-1).at, all[0].at + (opt.len || 1e9)), shot: -1, left: 0, i: 0, opt, back: ['x', 'z', 'h', 'vx', 'vz', 'steer', 'brake', 'slip', 'roll', 'pitch', 'rpm', 'gear', 'y'].map((k) => [k, p[k]]), eye: new G.THREE.Vector3(), aim: new G.THREE.Vector3(), order: opt.video ? [2, 0, 1, 4] : [0, 3, 1, 2, 0, 4] };
    p.model.view(0); app.kino = play; root.classList.add('kino');
    kino.querySelector('p').textContent = opt.video ? 'Video yozilmoqda…' : 'TAKROR';
    kino.querySelector('[data-v]').hidden = !!opt.video;
    return K;
  }
  function stop() {
    if (!K) return;
    const p = player();
    for (const [k, v] of K.back) p[k] = v;
    p.apply(0.016);
    app.kino = null; root.classList.remove('kino'); G.applyCam(); G.rig.snap(p);
    if (!race.active) G.busy(true); else for (const c of app.traffic.cars) c.dead = true;
    const { opt } = K; K = null; prev = null;
    opt.done?.();
  }
  function play(dt, raw) {
    dt = min(raw ?? dt, 0.12);                                      // sekin kompyuterda ham haqiqiy tezlikda
    const { U, cam, fx } = G, p = player(), { all } = K;
    K.t += dt;
    if (K.t >= K.end) return stop();
    while (K.i < all.length - 2 && all[K.i + 1].at <= K.t) K.i += 1;
    const a = all[K.i], b = all[K.i + 1], k = clamp((K.t - a.at) / (b.at - a.at || 1)), v = a.p.map((x, i) => (i === 2 ? turn(x, b.p[i], k) : mix(x, b.p[i], k)));
    [p.x, p.z, p.h, p.vx, p.vz, p.steer, p.brake, p.slip, p.roll, p.pitch, p.rpm, p.y] = v; p.gear = a.gear; p.dist += p.speed * dt; p.thr = p.brake > 0.5 ? 0 : 1;
    U.uTime.value += dt; app.sky.update(dt); G.lands.update(dt, U.uTime.value); app.dragon.update(dt); p.apply(dt);
    const shadow = [];
    for (const key of ['r', 'e']) a[key].forEach((q, i) => {
      const n = b[key][i]?.[0] === q[0] ? b[key][i] : q, m = q[0], x = mix(q[1], n[1], k), z = mix(q[2], n[2], k), h = turn(q[3], n[3], k);
      m.root.position.set(x, q[6], z); m.root.rotation.y = -h; m.spin(q[5] * dt / 0.355, q[4]); shadow.push([x, z, h]);
    });
    app.traffic.cars.forEach((c, i) => { const x = a.t[i * 3], x2 = b.t[i * 3]; c.dead = x > 1e8; if (c.dead) return; const far = hypot(x2 - x, b.t[i * 3 + 1] - a.t[i * 3 + 1]) > 6 ? 0 : k; c.x = mix(x, x2, far); c.z = mix(a.t[i * 3 + 1], b.t[i * 3 + 1], far); c.h = turn(a.t[i * 3 + 2], b.t[i * 3 + 2], far); shadow.push([c.x, c.z, c.h]); });
    G.people.update(dt, p.x, p.z, false); G.air.update(U.uTime.value, p.x, p.z);
    if (p.slip > 0.16 && p.speed > 5) for (let i = 0; i < 2; i++) if (Math.random() < dt * 46 * p.slip) N.smoke(p);
    fx.update(dt);
    U.uCar.value.set(p.x, p.z, p.h, 1); U.uBrake.value = 0.4 + p.brake; U.uPlayer.value.set(p.x, 0, p.z);
    shadow.sort((m, n) => hypot(m[0] - p.x, m[1] - p.z) - hypot(n[0] - p.x, n[1] - p.z));
    for (let i = 0; i < 8; i++) { const c = shadow[i], u = U.uCars.value[i]; c ? u.set(...c, 1) : (u.w = 0); }
    shoot3(dt, p);
    app.traffic.render(cam.position.x, cam.position.z);
    const F = G.post.fin; F.uExp.value = app.sky.exposure; F.uOutl.value = 1; F.uSpeed.value = K.shot === 2 || K.shot === 4 ? clamp((p.speed - 14) / 62) : 0;
    G.render();
    G.sound.update(p, { rain: app.sky.wx.rain, wet: app.sky.wx.wet });
    kino.querySelector('i').style.width = `${clamp((K.t - all[0].at) / (K.end - all[0].at)) * 100}%`;
    K.opt.frame?.(p);
    return null;
  }
  function ahead(sec) { const { all } = K, t = min(K.end, K.t + sec); let i = K.i; while (i < all.length - 1 && all[i].at < t) i += 1; return all[i].p; }
  function shoot3(dt, p) { // kinodek kameralar: yo'l chetida, oldinda past, orqada, yonida, tepadan aylanib
    const { cam } = G, f = p.f, r = [-f[1], f[0]], y = p.y || 0;
    K.left -= dt;
    if (K.left <= 0) {
      const o = K.order; K.n = (K.n ?? -1) + 1; K.shot = o[K.n % o.length]; K.left = K.shot === 0 ? 3.4 : 2.9; K.go = 0; K.cut = true; K.side = Math.random() < 0.5 ? -1 : 1;
      if (K.shot === 0) { // yo'l chetidagi kamera: mashina ~1,3 soniyadan keyin yonidan o'tadi
        const q = ahead(1.3), s = sin(q[2]), c = -cos(q[2]), d = K.side * 5.2; let x = q[0] - c * d, z = q[1] + s * d;
        const gx = rel(x), gz = rel(z); if (min(abs(gx), abs(gz)) > 8.8) { if (abs(gx) < abs(gz)) x -= Math.sign(gx) * (abs(gx) - 8.8); else z -= Math.sign(gz) * (abs(gz) - 8.8); }
        K.eye.set(x, 0.75 + y, z);
      }
    }
    K.go += dt;
    const put = (a, b, h, la, lb, lh, fov, k = 14) => {
      const E = K.eye2 ||= new G.THREE.Vector3(), A = K.aim, ex = p.x + f[0] * a + r[0] * b, ez = p.z + f[1] * a + r[1] * b, ax = p.x + f[0] * la + r[0] * lb, az = p.z + f[1] * la + r[1] * lb, w = K.cut ? 1 : 1 - exp(-k * dt);
      E.set(mix(E.x, ex, w), mix(E.y, h + y, w), mix(E.z, ez, w)); A.set(mix(A.x, ax, w), mix(A.y, lh + y, w), mix(A.z, az, w)); cam.position.copy(E); cam.lookAt(A); cam.fov = fov;
    };
    if (K.shot === 0) { cam.position.copy(K.eye); const d = hypot(p.x - K.eye.x, p.z - K.eye.z); K.aim.set(p.x, 0.75 + y, p.z); cam.lookAt(K.aim); cam.fov = clamp(1500 / max(d, 12), 22, 62); if (K.go > 1.3 && d > 60) K.left = 0; }
    if (K.shot === 1) put(5.6 - K.go * 0.35, K.side * (1.7 + K.go * 0.5), 0.55, 0, 0, 0.72, 52);
    if (K.shot === 2) put(-5.4, K.side * 0.9, 0.85, 3, 0, 1, 62);
    if (K.shot === 3) { const t = K.go * 0.5 + K.side; put(cos(t) * 9, sin(t) * 9 * 0.8, 3.6 + K.go * 0.5, 0, 0, 0.8, 48); }
    if (K.shot === 4) put(0.3, K.side * (3.2 + K.go * 0.4), 0.7, 0.4, 0, 0.68, 56);
    K.cut = false;
    if (abs(cam.near - 0.1) > 0.001) cam.near = 0.1;
    cam.updateProjectionMatrix();
  }

  // ---- Video: takrorni 10 soniya yozib olish ----
  async function video(sec = 10) {
    const mime = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find((m) => window.MediaRecorder?.isTypeSupported(m));
    if (!mime) return N.say('Bu brauzer video yoza olmaydi', "Chrome yoki Edge'da sinab ko'ring");
    const src = G.renderer.domElement, W = 1280, H = 720, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), stream = c.captureStream(HZ), s = G.sound, parts = [];
    s.init();
    let tap = null;
    if (s.c) { tap = s.c.createMediaStreamDestination(); s.m.connect(tap); stream.addTrack(tap.stream.getAudioTracks()[0]); }
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 7e6 }), name = G.CARS[player().model.type].name;
    rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    const ready = new Promise((ok) => { rec.onstop = ok; });
    const frame = (p) => {
      const k = max(W / src.width, H / src.height), w = src.width * k, h = src.height * k;
      g.drawImage(src, (W - w) / 2, (H - h) / 2, w, h);
      const v = g.createLinearGradient(0, H - 150, 0, H); v.addColorStop(0, 'rgba(4,8,20,0)'); v.addColorStop(1, 'rgba(4,8,20,.8)'); g.fillStyle = v; g.fillRect(0, H - 150, W, 150);
      g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = '#ffb347'; g.font = 'italic 900 42px "Arial Black",Arial'; g.fillText('NEON SHAHAR', 40, H - 58);
      g.fillStyle = '#4ff5e0'; g.font = '700 22px "Segoe UI",Arial'; g.fillText(`${name} · ${location.host}`, 42, H - 26);
      g.textAlign = 'right'; g.fillStyle = '#fff'; g.font = 'italic 900 58px "Arial Black",Arial'; g.fillText(`${Math.round(p.kmh)}`, W - 128, H - 34); g.font = '700 22px "Segoe UI",Arial'; g.fillText('km/soat', W - 36, H - 36);
    };
    const ok = replay(sec, { video: true, len: 10, frame, done: () => { if (rec.state !== 'inactive') rec.stop(); if (tap) s.m.disconnect(tap); } });
    if (!ok) return null;
    rec.start(500);
    await ready;
    show(new Blob(parts, { type: mime.split(';')[0] }), mime.includes('mp4') ? 'mp4' : 'webm');
    return null;
  }
  let url = null;
  function show(blob, ext) {
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    const file = new File([blob], `neon-drift-${new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-')}.${ext}`, { type: blob.type });
    const share = navigator.canShare?.({ files: [file] });
    vid.innerHTML = `<div><video src="${url}" controls autoplay loop playsinline></video><p>Video tayyor: ${(blob.size / 1048576).toFixed(1)} MB</p><div><a class="hot" href="${url}" download="${file.name}">YUKLAB OLISH</a>${share ? '<button data-s="1">YUBORISH</button>' : ''}<button data-s="0">YOPISH</button></div></div>`;
    vid.hidden = false; app.ui = 'menu';
    vid.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s === '1') navigator.share({ files: [file], title: 'Neon shahar' }).catch(() => {}); else closeVideo(); };
  }
  // ---- Poyga natijasi rasm bo'lib: o'yinning hozirgi ko'rinishi ustida o'rin, vaqt va raqiblar ----
  async function card() {
    const d = race.done, W = 1080, H = 1080, c = document.createElement('canvas'), g = c.getContext('2d'), src = G.renderer.domElement, r = N.room?.kind === 'race' && N.room.state === 'over' ? N.room : null;
    if (!d) return;
    const place = r?.pl.find((p) => p.k === r.me)?.place || d.pos;
    c.width = W; c.height = H;
    const oyna = M?.on;
    if (M) M.on = false;                          // rasmda ko'zgu bo'lmasin
    G.render();
    if (M) M.on = oyna;
    const k = max(W / src.width, H / src.height), w = src.width * k, h = src.height * k;
    g.drawImage(src, (W - w) / 2, (H - h) / 2, w, h);
    const shade = (y0, y1, a, b) => { const v = g.createLinearGradient(0, y0, 0, y1); v.addColorStop(0, `rgba(4,8,20,${a})`); v.addColorStop(1, `rgba(4,8,20,${b})`); g.fillStyle = v; g.fillRect(0, Math.min(y0, y1), W, abs(y1 - y0)); };
    shade(0, 260, 0.9, 0); shade(430, H, 0, 0.96);
    const text = (t, x, y, size, col, o = {}) => { g.textAlign = o.right ? 'right' : 'left'; g.fillStyle = col; let s = size; do { g.font = `${o.thin ? '700' : 'italic 900'} ${s}px ${o.thin ? '"Segoe UI",Arial' : '"Arial Black",Arial'}`; s -= 2; } while (o.max && g.measureText(t).width > o.max && s > 18); g.fillText(t, x, y); };
    text('NEON SHAHAR', 60, 104, 54, '#ffb347'); text(N.data.me || '', W - 60, 98, 38, '#ffffff', { right: true, thin: true, max: 420 });
    const rows = r ? [...r.pl].sort((a, b) => (a.place || 9) - (b.place || 9)).slice(0, 5) : [], up = rows.length * 52;
    text(`${place}-O'RIN`, 56, 800 - up, 150, place === 1 ? '#ffd34d' : '#ffffff', { max: W - 120 });
    text(race.event.name, 60, 868 - up, 46, '#4ff5e0', { max: 620 }); text(app.fmt(d.t), W - 60, 868 - up, 60, '#ffffff', { right: true });
    text(G.CARS[player().model.type].name, 60, 922 - up, 34, '#dbe7f8', { thin: true, max: W - 120 });
    rows.forEach((p, i) => { const y = 984 - up + i * 52, me = p.k === r.me ? '#ffb347' : '#ffffff'; text(`${p.place || '—'}  ${p.n}`, 60, y, 34, me, { thin: true, max: 620 }); text(p.t ? app.fmt(p.t) : 'yetib kelmadi', W - 60, y, 34, me, { right: true, thin: true }); });
    g.fillStyle = '#ffb347'; g.fillRect(60, H - 76, 120, 6);
    text(`${location.host}  ·  Sen ham sinab ko'r!`, 60, H - 30, 30, '#ffffff', { thin: true });
    const blob = await new Promise((ok) => { c.toBlob(ok, 'image/png'); });
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    const file = new File([blob], `neon-shahar-${place}-orin.png`, { type: 'image/png' }), phone = matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] });
    const say = `Neon shahar: «${race.event.name}» poygasida ${place}-o'rin, ${app.fmt(d.t)}! Sen ham sinab ko'r:`;
    vid.innerHTML = `<div class="r"><img src="${url}" alt="${place}-o'rin, ${app.fmt(d.t)}"><p>${phone ? 'Telegramni tanlab, do\'stingizga yoki kanalingizga yuboring' : 'Nusxalang va Telegram\'da Ctrl+V bosing'}</p><div>${phone ? '<button data-s="1" class="hot">TELEGRAMGA YUBORISH</button>' : '<button data-s="2" class="hot">NUSXALASH</button><button data-s="3">TELEGRAMNI OCHISH</button>'}<a href="${url}" download="${file.name}">SAQLASH</a><button data-s="0">YOPISH</button></div></div>`;
    vid.hidden = false; app.ui = 'menu';
    vid.onclick = (e) => {
      const b = e.target.closest('button'), s = b?.dataset.s;
      if (!b) return;
      if (s === '1') navigator.share({ files: [file], text: `${say} ${location.origin}` }).catch(() => {});
      else if (s === '2') navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(() => { b.textContent = 'NUSXALANDI'; }, () => { b.textContent = "BO'LMADI — SAQLANG"; });
      else if (s === '3') window.open(`https://t.me/share/url?url=${encodeURIComponent(location.origin)}&text=${encodeURIComponent(say)}`, '_blank', 'noopener');
      else closeVideo();
    };
  }
  function closeVideo() { vid.hidden = true; vid.innerHTML = ''; if (app.ui === 'menu') app.menuOpen(false); }
  let kino, vid;

  // =========================================================================
  N.menu = (rows) => {
    const k = [["Drift videosi (10 soniya)", '', 'O', () => { app.menuOpen(false); video(); }], ["Orqa ko'zgu", M?.on ? 'Yoniq' : "O'chiq", 'K', toggleMirror], ['Kinodek takror', 'oxirgi 20 soniya', '', () => { app.menuOpen(false); replay(20); }]];
    rows.splice(-1, 0, ...k);
    N.menu2?.(rows);
  };

  function build() {
    const box = N.add('<div id="nxhay"><div class="c"><small></small><b><i></i><u></u></b><s><em></em></s></div><p></p><div class="n"><small><k>N</k>NITRO</small><span><i></i></span></div></div>');
    const $ = (q) => box.querySelector(q);
    ball = { el: $('.c'), t: $('.c small'), i: $('.c i'), u: $('.c u'), s: $('.c em'), b: $('p'), n: $('.n i'), flash: N.add('<div id="nxflash"></div>') };
    const q = N.add('<div id="nxsavol" hidden><s><i></i></s><b></b><div><button><k>1</k><span></span></button><button><k>2</k><span></span></button><button><k>3</k><span></span></button></div></div>');
    quiz = { el: q, q: q.querySelector('b'), o: q.querySelector('div'), bar: q.querySelector('s i') };
    q.addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (b) { e.preventDefault(); reply([...quiz.o.children].indexOf(b)); } });
    kino = N.add('<div id="nxkino"><p></p><div><button data-v="1"><k>ENTER</k>VIDEO QILIB SAQLASH</button><button data-x="1"><k>ESC</k>YOPISH</button></div><s><i></i></s></div>');
    kino.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; b.blur(); if (b.dataset.v) again(); else stop(); });
    vid = N.add('<div id="nxvideo" hidden></div>');
    document.getElementById('touch').insertAdjacentHTML('beforeend', '<b data-n="1" style="right:206px;bottom:110px">NITRO</b>');
    const nb = document.querySelector('#touch b[data-n]');
    for (const [ev, on] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false], ['pointerleave', false]]) nb.addEventListener(ev, (e) => { e.preventDefault(); app.touch.n = on; nb.classList.toggle('on', on); });
    G.hud.e.fin.addEventListener('click', (e) => { const b = e.target.closest('.nxt'); if (!b) return; b.blur(); if (b.dataset.rasm) { b.textContent = 'TAYYORLANYAPTI…'; b.disabled = true; card().finally(() => { b.textContent = 'RASM QILIB YUBORISH'; b.disabled = false; }); } else replay(KEEP, { from }); });
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT') return;
      const end = () => { e.stopImmediatePropagation(); e.preventDefault(); };
      if (!vid.hidden) { end(); if (e.code === 'Escape') closeVideo(); return; }
      if (app.kino) { end(); if (e.code === 'Escape' || e.code === 'KeyX') stop(); else if (e.code === 'Enter' && !K?.opt.video) again(); return; }
      if (app.ui) return;
      if (e.code === 'KeyN') { held = true; return; }
      if (e.repeat || app.koz) return;
      if (Q?.now && /^(Digit|Numpad)[123]$/.test(e.code)) { end(); reply(+e.code.at(-1) - 1); return; }
      if (e.code === 'KeyK') toggleMirror(); else if (e.code === 'KeyO') video(); else if (e.code === 'Enter' && race.state === 'done' && !N.show) { end(); replay(KEEP, { from }); }
    }, true);
    addEventListener('keyup', (e) => { if (e.code === 'KeyN') held = false; });
    addEventListener('blur', () => { held = false; });
  }
  function again() { const ago = time - (K ? K.t : time) + 1; stop(); video(max(10, ago)); } // takrorda ko'rib turgan joyidan 10 soniya

  addEventListener('shuto', () => {
    G = N.g; app = N.app; race = N.race; player = N.player;
    build(); radarModels();
    if (load('neon.oyna') === '1' || (load('neon.oyna') === null && !root.classList.contains('touch') && G.set.gfx !== 3)) { mirrorMake(); M.on = true; }
    app.oyna = mirror;
    N.on('kadr', (dt) => { time += dt; if (auto > time) app.touch.n = true; else if (auto) { auto = 0; app.touch.n = false; } nitro(dt); });
    N.on('keyin', (dt) => { combo(dt); radars(); drag(); quizTick(dt); record(dt); if (app.n % 20 === 0) farShapes(); });
    N.on('urildi', (h) => { buzz(h); lostAt = time; if (h > 0.22 && C.pts) { reset(); if (h > 0.3) flash('KUYDI'); } });
    N.on('qaytdi', reset);
    N.on('marra', () => { if (C.pts > 300) bank(); else reset(); setTimeout(() => { if (!N.show) G.hud.e.fin.insertAdjacentHTML('beforeend', '<div class="nxtt"><button class="nxt"><k>ENTER</k>KINODEK TAKROR</button><button class="nxt" data-rasm="1">RASM QILIB YUBORISH</button></div>'); }, 0); });
    N.on('ozod', () => { player().kuch = 1; });
    N.haydash = { replay, video, stop, card, get tank() { return tank; }, C, kino: () => K };
  });
})();
