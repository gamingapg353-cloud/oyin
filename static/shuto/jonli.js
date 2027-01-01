// Neon shahar jonli: do'stlar mashinasi yoningizda yuradi, birga poyga va derbi, top-10, o'zingiz chizgan yo'l, tomosha.
// O'yinning o'zi (shahar.js) o'zgarmagan — bu fayl uning ustiga qo'shiladi (window.shuto orqali).
// Haydash (nitro, drift, radar, takror) — haydash.js; taksi, yuk va derbi — ishlar.js. Pul va natija — serverda: py/game_neon.py
(() => {
  const root = document.documentElement;
  const N = window.neon = { data: JSON.parse(document.getElementById('neon').textContent), hooks: {}, room: null, friends: new Map(), marks: [], quiz: false };
  const som = N.som = (n) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;
  const esc = N.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const { sin, cos, abs, min, max, hypot, atan2, PI } = Math;
  const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), wrap = (a) => atan2(sin(a), cos(a));
  const P = 120, W = (i) => (i - 5) * P;                       // kvartal; yo'l raqami -> metr
  const now = () => performance.now() / 1000;
  let G, app, race, player;                                    // o'yin tayyor bo'lganda to'ladi

  /** Boshqa fayllar ham ulanadi: N.on('kadr', fn). Hodisalar: kadr, keyin, urildi, tegdi, poyga, marra, ozod, xona, sinx. */
  N.on = (name, fn) => { (N.hooks[name] ||= []).push(fn); };
  N.call = (name, ...a) => { for (const fn of N.hooks[name] || []) fn(...a); };

  N.api = async (url, body) => {
    let res;
    try {
      res = await fetch(url, body === undefined ? { credentials: 'same-origin' } : {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin',
      });
    } catch { throw new Error("Server bilan aloqa yo'q"); }
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) location.href = '/';
    if (res.status === 423) location.reload();
    if (!res.ok) throw new Error(data.error || 'Xatolik yuz berdi');
    return data;
  };
  N.say = (a, b = '') => G?.toast(a, b);
  const fail = (e) => N.say(e.message, '');

  // =========================================================================
  //  Do'stlar mashinasi
  // =========================================================================
  const SEE = 280, CARS_MAX = 6;
  N.ownId = () => G.CARS[player().model.type].own?.id || '';
  const paintNow = () => `#${player().model.uPaint.value.getHexString()}`;

  function feed(f, r, t) { // serverdan kelgan holat: [x, z, h, vx, vz, rul, tormoz, sirpanish, y]
    const [, name, x, z, h, vx, vz, steer, brake, slip, y, age, ver, col, busy] = r, at = t - age;
    f.n = name; f.busy = busy;
    if (f.got && abs(at - f.got.at) < 0.03) return;
    const w = f.got && at - f.got.at < 2.5 ? clamp(wrap(h - f.got.h) / (at - f.got.at), -1.6, 1.6) : 0;
    f.got = { x, z, h, vx, vz, steer, brake, slip, y, at, w };
    if (f.ver !== ver || f.col !== col) { f.need = true; f.newVer = ver; f.newCol = col; }
  }
  function guess(f, t) { // hozir qayerda bo'lishi kerak: oxirgi joyi + tezligi
    const g = f.got, a = clamp(t - g.at, 0, 1.1), th = g.w * min(a, 0.55), k = th / 2;
    const dx = g.vx * a, dz = g.vz * a;
    return [g.x + dx * cos(k) - dz * sin(k), g.z + dx * sin(k) + dz * cos(k), g.h + th];
  }
  async function dress(f) { // mashinasining o'zi (modeli, rangi, tyuningi, raqami)
    f.need = false;
    try {
      if (f.descVer !== f.newVer) { f.desc = (await N.api(`/api/neon/mashina/${f.k}`)).car; f.descVer = f.newVer; }
    } catch { setTimeout(() => { f.need = true; }, 4000); return; }
    f.ver = f.newVer; f.col = f.newCol;
    const old = f.model, own = { ...f.desc }, base = (own.tune && own.tune.color) || own.color;
    f.model = new G.OwnCar(0, f.col || base, { q: 0.5 }, own);
    f.model.root.visible = false;
    G.scene.add(f.model.root);
    f.model.ready.then(() => { if (old) G.scene.remove(old.root); });
  }
  function moveFriends(dt) {
    const t = now(), me = player(), eye = app.koz || me, list = [];
    for (const f of N.friends.values()) {
      const [x, z, h] = guess(f, t), jump = f.x === undefined || hypot(x - f.x, z - f.z) > 40;
      const k = jump ? 1 : 1 - Math.exp(-9 * dt), ox = f.x, oz = f.z;
      if (jump) { f.x = x; f.z = z; f.h = h; f.dist = 0; } else {
        f.x += f.got.vx * dt; f.z += f.got.vz * dt;                 // o'z tezligida ketadi, xatosi sekin tuzatiladi
        f.x += (x - f.x) * k; f.z += (z - f.z) * k; f.h = wrap(f.h + wrap(h - f.h) * k);
      }
      f.y = (f.y || 0) + (f.got.y - (f.y || 0)) * k;
      f.vx = f.got.vx; f.vz = f.got.vz; f.speed = hypot(f.vx, f.vz);
      f.steer = (f.steer || 0) + (f.got.steer - (f.steer || 0)) * min(1, dt * 8);
      f.gear = f.speed < 0.5 ? 1 : (f.vx * sin(f.h) - f.vz * cos(f.h) < -0.5 ? 'R' : 1);
      f.far = hypot(f.x - eye.x, f.z - eye.z);
      f.go = jump ? 0 : (f.x - ox) * sin(f.h) - (f.z - oz) * cos(f.h);
      f.dist = (f.dist || 0) + abs(f.go);
      if (f.far < SEE) list.push(f); else if (f.model) f.model.root.visible = false;
    }
    list.sort((a, b) => a.far - b.far);
    app.extra.length = 0;
    list.forEach((f, i) => {
      const on = i < CARS_MAX;
      if (on && (f.need || !f.model)) dress(f);
      if (!f.model) return;
      f.model.root.visible = on;
      if (!on) return;
      const m = f.model, fwd = f.go;
      m.root.position.set(f.x, f.y, f.z); m.root.rotation.y = -f.h;
      m.spin(fwd / 0.355, f.steer); m.uBrakeL.value = 0.55 + f.got.brake * 1.25;
      m.body.rotation.z += (clamp(f.got.w * f.speed * 0.0024, -0.055, 0.055) - m.body.rotation.z) * min(1, dt * 6);
      f.dost = true; f.yumshoq = !(N.solid || f.speed < 3);          // yurib ketayotgan do'st bilan urilmaysiz (derbidan boshqa)
      app.extra.push(f);
      if (f.got.slip > 0.2 && f.speed > 5 && f.far < 90 && Math.random() < dt * 26) smoke(f);
    });
  }
  const R = () => Math.random() - 0.5;
  function smoke(c) {
    const a = sin(c.h), b = -cos(c.h), w = Math.random() < 0.5 ? -0.8 : 0.8;
    G.fx.emit(c.x - a * 1.36 - b * w, 0.25, c.z - b * 1.36 + a * w, c.vx * 0.15 + R() * 1.6, 0.5 + Math.random() * 0.9, c.vz * 0.15 + R() * 1.6, 1, 0.35, 2.3, 0.4, { red: -1 });
  }
  N.smoke = smoke;
  function drop(k) {
    const f = N.friends.get(k);
    if (f?.model) G.scene.remove(f.model.root);
    if (app.koz === f) watch(null);
    N.friends.delete(k);
  }

  // ---- Server bilan aloqa ----
  let timer = 0, sending = null, lost = 0;
  const pos = () => {
    const p = player(), r = (v) => Math.round(v * 1000) / 1000;
    return [p.x, p.z, p.h, p.vx, p.vz, p.steer, p.brake, p.slip, p.y || 0].map(r);
  };
  async function send() {
    const body = { p: pos(), car: N.ownId(), col: paintNow(), busy: N.holat || race.active || !!N.job };
    if (N.room?.state === 'run') { body.s = N.done ? race.path.len + 10 : race.s; if (N.hp !== undefined) body.hp = N.hp; }
    const t0 = now(), d = await N.api('/api/neon/sync', body), t = now() - (now() - t0) * 0.4;
    const seen = new Set();
    for (const r of d.pl) {
      seen.add(r[0]);
      let f = N.friends.get(r[0]);
      if (!f) { f = { k: r[0], n: r[1] }; N.friends.set(r[0], f); if (N.live && !d.back) N.say(r[1], 'shaharga kirdi'); }
      feed(f, r, t);
    }
    for (const k of [...N.friends.keys()]) if (!seen.has(k)) drop(k);
    if (!N.live && !race.active) { // boshlanish joyida kimdir turibdi — orqarog'iga qo'yiladi
      const p = player(), all = [...N.friends.values()].map((f) => f.got), free = (x, z) => all.every((f) => hypot(f.x - x, f.z - z) > 6);
      for (let i = 0; i < 7 && p.speed < 1; i++) { const x = p.x - sin(p.h) * 9 * i, z = p.z + cos(p.h) * 9 * i; if (free(x, z)) { if (i) { p.place(x, z, p.h); G.rig.snap(p); } break; } }
    }
    N.live = true;
    takeRoom(d.room, t);
    for (const e of [...(d.back || []), ...d.ev]) onMsg(e);
    window.Tilla?.set(d.tilla);
    loans(d.guests || [], t0);
    N.call('sinx', d);
  }
  N.sync = () => (sending ||= send().then(() => { lost = 0; }, (e) => { lost += 1; if (lost === 4) N.say("Aloqa yo'q", "Do'stlar vaqtincha ko'rinmaydi"); throw e; }).finally(() => { sending = null; }));
  function pace() {
    if (lost) return min(8000, 1200 * lost);
    if (N.room?.state === 'run') return 280;
    let d = 1e9;
    for (const f of N.friends.values()) d = min(d, f.far ?? 1e9);
    return d < 420 || app.koz ? 330 : N.friends.size ? 900 : N.room ? 1000 : 2500;
  }
  async function loop() {
    if (!document.hidden || N.room) await N.sync().catch(() => {});
    clearTimeout(timer);
    timer = setTimeout(loop, document.hidden ? 4000 : pace());
  }
  N.syncNow = async () => { await sending?.catch(() => {}); return N.sync(); };

  // =========================================================================
  //  Birga poyga: xona, chaqirish, birga start
  // =========================================================================
  const asks = [];
  function onMsg(e) {
    if (e.k === 'xona') { if (!asks.some((a) => a.id === e.id)) asks.push({ ...e, t: now() }); showAsk(); G.sound.ev('gate'); }
    if (e.k === 'yol') N.say(e.name, `${e.n} sizga yo'l yubordi — P tugmasi`);
    if (e.k === 'rad') N.say(e.n, "hozir o'ynay olmaydi");
    if (e.k === 'qars') clap(e.n);
  }
  let askBox;
  function showAsk() {
    const a = asks[0];
    askBox.hidden = !a;
    if (!a) return;
    askBox.innerHTML = `<small>${{ derby: 'DERBIGA', quvish: 'QUVISHGA', berkin: 'BERKINMACHOQQA' }[a.kind] || (a.quiz ? 'SAVOLLI POYGAGA' : 'POYGAGA')} CHAQIRYAPTI</small><b>${esc(a.n)}</b><span>${esc(a.name)}</span><div><button class="hot" data-ok="1"><k>ENTER</k>KIRISH</button><button data-ok="0">YO'Q</button></div>`;
  }
  function answer(ok) {
    const a = asks.shift();
    showAsk();
    if (!a) return;
    if (ok) room('kir', { id: a.id }).then(() => open('dost')); else room('rad', { id: a.id });
  }
  const room = N.roomDo = async (what, body = {}) => {
    try {
      if (what === 'kir' || what === 'och') await N.syncNow().catch(() => {});
      const d = await N.api(`/api/neon/xona/${what}`, body);
      takeRoom(d.room, now());
      draw();
      return d;
    } catch (e) { note(e.message, true); if (!isOpen()) fail(e); return null; }
  };
  function takeRoom(r, t) {
    const old = N.room;
    if (!r && !old) return;
    N.room = r;
    if (r) { r.start = r.go === null ? null : t + r.go; r.mine = r.pl.find((p) => p.k === r.me); }
    if (r?.state === 'run' && (old?.id !== r.id || old.state === 'lobby')) startRoom(r);
    else if (r?.state === 'run' && race.state === 'count' && N.racing === r.id && r.go !== null) race.cd = max(0.61, 0.6 + r.go - (now() - t));
    if (old && (!r || r.id !== old.id) && N.racing === old.id) { N.racing = 0; N.call('xona', null); }
    if (r?.state === 'over' && old?.state !== 'over') { N.call('xona', r); if (r.kind === 'race') results(r); }
    if (JSON.stringify([old?.pl.map((p) => [p.k, p.left]), old?.state, old?.id]) !== JSON.stringify([r?.pl.map((p) => [p.k, p.left]), r?.state, r?.id])) draw();
  }
  const SLOT = [[-2.3, 0], [2.3, 0], [-6.6, 0], [6.6, 0]];
  function startRoom(r) {
    close();
    watch(null);
    N.done = false;
    N.racing = r.id;
    if (r.kind !== 'race') { N.call(r.kind === 'derby' ? 'derbi' : r.kind, r); return; }   // ishlar.js, quvish.js
    pick(r.ev, r.pts, r.name);
    N.quiz = r.quiz;
    race.solo = true;
    race.orin = () => 1 + N.room.pl.filter((p) => p.k !== N.room.me && !p.left && (p.t || p.s > race.s)).length;
    app.act.race();
    race.cd = max(0.7, 0.6 + r.start - now());
    const o = G.at(race.path, 0), [side] = SLOT[r.mine.i % 4];
    player().place(o.x + cos(o.h) * side, o.z + sin(o.h) * side, o.h);
    G.rig.snap(player());
    race.pos = r.mine.i + 1;
    G.hud.e.rp.querySelector('u').textContent = `/ ${r.pl.length}`;
  }
  function results(r) {
    if (race.state !== 'done') return;
    const box = G.hud.e.fin, me = r.pl.find((p) => p.k === r.me);
    if (me?.place) box.querySelector('h1').textContent = `${me.place}-O'RIN`;
    box.querySelectorAll('.nxr, .nxf').forEach((x) => x.remove());
    const rows = [...r.pl].sort((a, b) => (a.place || 9) - (b.place || 9));
    box.insertAdjacentHTML('beforeend', `<div class="nxr">${rows.map((p) => `<p class="${p.k === r.me ? 'me' : ''}"><b>${p.place || '—'}</b>${esc(p.n)}<span>${p.t ? app.fmt(p.t) : 'yetib kelmadi'}</span><em>${p.pay ? `+${som(p.pay)}` : ''}</em></p>`).join('')}</div>`);
    if (me?.place === 1) cheer();
  }
  N.leaveRoom = () => { if (N.room) { N.racing = 0; room('chiq'); } };

  /** Poygani tanlash: ro'yxatdagi nomi yoki 'y12' (chizilgan yo'l — pts bilan). */
  function pick(id, pts, name) {
    let i = G.EVENTS.findIndex((e) => (e.id || e.name) === id);
    if (i < 0 && pts) {
      const ev = { id, name, cls: "O'z yo'li", k: 0.8, pts, km: (length(pts) / 1000).toFixed(2), loop: String(pts[0]) === String(pts.at(-1)) ? 1 : 0 };
      G.EVENTS.push(ev); race.paths.push(G.buildPath(ev));
      i = G.EVENTS.length - 1;
    }
    if (i < 0) return false;
    if (race.active) app.act.free();
    race.ev = i;
    return true;
  }
  N.pick = pick;
  const length = (pts) => pts.slice(1).reduce((s, p, i) => s + hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0) * P;
  const evId = N.evId = () => race.event.id || race.event.name;

  // ---- Yolg'iz poyga: boshlanishi va natijasi serverga ----
  let run = null;
  function wrapRace() {
    const { start, clear, reset } = race;
    race.start = (p, show) => {
      if (N.room?.state === 'run' && N.racing === N.room.id && !race.solo) N.leaveRoom(); // xonadan chiqib, o'zi poyga boshladi
      race.nechta = race.event.drag ? 1 : 3;
      start.call(race, p, show);
      const solo = race.solo;
      race.solo = false;
      if (!solo) { race.orin = null; G.hud.e.rp.querySelector('u').textContent = `/ ${race.rivals.length + 1}`; }
      N.show = show;
      run = null;
      if (!show && !solo) run = N.api('/api/neon/run', { ev: evId() }).then((d) => d.id, () => null);
      N.call('poyga', { show, solo });
    };
    race.clear = () => {
      const was = race.state;
      clear.call(race);
      if (was === 'free') return;
      if (N.room?.state === 'run' && N.room.kind === 'race' && N.racing === N.room.id && was !== 'done' && !race.solo) N.leaveRoom();
      N.call('ozod');
    };
    race.reset = (p) => { reset.call(race, p); N.call('qaytdi'); };
  }
  async function finished() {
    const d = race.done, box = G.hud.e.fin;
    if (N.show) return;
    box.querySelector('h1').textContent = `${d.pos}-O'RIN`;
    const line = (html) => { box.querySelector('.nxf')?.remove(); box.insertAdjacentHTML('beforeend', `<small class="nxf">${html}</small>`); };
    if (N.racing && N.room?.kind === 'race') {
      N.done = true;
      line('Qolganlar kutilmoqda…');
      await room('marra', { t: d.t });
      if (N.room?.state === 'over') box.querySelector('.nxf')?.remove();
      return;
    }
    const id = await run;
    if (!id) return line("Aloqa bo'lmagani uchun mukofot yozilmadi");
    try {
      const r = await N.api('/api/neon/finish', { id, t: d.t, pos: d.pos });
      N.last = r;
      N.call('natija', r, d, run);
      line(`${r.pay ? `<b>+${som(r.pay)}</b> · ` : r.left ? '' : 'Bugungi poyga mukofotlari tugadi · '}jadvalda ${r.place}-o'rin${r.better && r.old ? ` · o'zingizdan ${(r.old - d.t).toFixed(2)} s tez` : ''}`);
      if (r.place === 1 && r.better) { N.say('Rekord!', `${race.event.name} — jadvalda 1-o'rin`); cheer(); }
    } catch (e) { line(esc(e.message)); }
  }

  // =========================================================================
  //  Tomosha va qarsak
  // =========================================================================
  let camWas = 0;
  function watch(f) {
    if (!f === !app.koz) { if (f && app.koz !== f) { app.koz = f; watchBar(); } return; }
    if (f) {
      app.act.free(); close();
      camWas = G.set.cam; if (![0, 1, 4].includes(camWas)) { G.set.cam = 0; G.applyCam(); }
    } else { G.set.cam = camWas; G.applyCam(); }
    app.koz = f;
    root.classList.toggle('tomosha', !!f);
    G.rig.snap(f || player());
    if (f) { watchBar(); N.sync().catch(() => {}); }
  }
  N.watch = watch;
  let bar;
  function watchBar() {
    const f = app.koz;
    if (!f) return;
    const html = `<small>TOMOSHA</small><b>${esc(f.n)}</b><span>${Math.round(f.speed * 3.6 || 0)} km/soat${f.busy ? ` · ${(N.HOLAT?.[f.busy] || 'Poygada').toLowerCase()}` : ''}</span><button data-w="q" class="hot"><k>SPACE</k>👏 QARSAK</button><button data-w="x"><k>ESC</k>CHIQISH</button>`;
    if (bar.dataset.html !== html) { bar.dataset.html = html; bar.innerHTML = html; }
  }
  let clapAt = 0;
  function doClap() {
    if (!app.koz || now() - clapAt < 1.2) return;
    clapAt = now();
    burst('👏', 5); claps(6);
    N.api('/api/neon/qars', { to: app.koz.k }).catch(fail);
  }
  function clap(n) { burst('👏', 9); claps(12); N.say('👏👏👏', `${n} qarsak chalyapti`); }
  function claps(n) { // qarsak ovozi: qisqa shovqinlar
    const s = G.sound;
    if (!s.c) return;
    for (let i = 0; i < n; i++) {
      const t = s.c.currentTime + i * 0.09 + Math.random() * 0.05, src = s.c.createBufferSource(), b = s.c.createBiquadFilter(), g = s.c.createGain();
      src.buffer = s.nb; b.type = 'bandpass'; b.frequency.value = 1100 + Math.random() * 900; b.Q.value = 1.2;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.3, t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      src.connect(b); b.connect(g); g.connect(s.m); src.start(t, Math.random() * 2, 0.1);
    }
  }
  function burst(e, n) {
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i');
      b.className = 'nxe'; b.textContent = e;
      b.style.cssText = `left:${20 + Math.random() * 60}%;animation-delay:${Math.random() * 0.5}s;font-size:${26 + Math.random() * 26}px`;
      document.getElementById('ui').append(b);
      setTimeout(() => b.remove(), 2600);
    }
  }
  N.burst = burst;
  const cheer = N.cheer = () => { burst('🏆', 4); burst('✨', 8); claps(14); };

  // =========================================================================
  //  Xarita: do'stlar, yo'l chizish
  // =========================================================================
  let mapBox, drawing = null;
  const LO = N.data.lo, HI = N.data.hi;
  function onMap() {
    if (!mapBox || !root.classList.contains('map')) return;
    const b = mapBox.parentNode.getBoundingClientRect(), D = min(devicePixelRatio || 1, 2), g = mapBox.getContext('2d'), { s, ox, oz } = G.map();
    mapBox.width = b.width * D; mapBox.height = b.height * D;
    g.setTransform(D * s, 0, 0, D * s, (b.width / 2 - ox * s) * D, (b.height / 2 - oz * s) * D);
    const px = 1 / s;
    for (const m of [...N.marks, ...(N.showRadars ? N.data.radars.map((r) => ({ ...r, col: '#ffe14d' })) : [])]) dot(g, m.x, m.z, 6 * px, m.col || '#ffe14d', m.t, px);
    for (const f of N.friends.values()) if (f.x !== undefined && !N.yashir?.has(f.k)) dot(g, f.x, f.z, 7 * px, '#ff5d92', f.n, px);
    if (N.way) line(g, N.way, '#ffb347', 4 * px);
    if (drawing) {
      line(g, drawing.pts.map(([i, j]) => [W(i), W(j)]), '#ff5d92', 6 * px);
      drawing.pts.forEach(([i, j], n) => dot(g, W(i), W(j), 6 * px, n ? '#fff' : '#ffb347', n ? '' : 'START', px));
      if (drawing.over) line(g, [drawing.pts.at(-1), ...bend(drawing.pts, drawing.over)].filter(Boolean).map(([i, j]) => [W(i), W(j)]), 'rgba(255,93,146,.55)', 5 * px);
    }
  }
  function dot(g, x, z, r, col, text, px) {
    g.fillStyle = col; g.strokeStyle = '#04121a'; g.lineWidth = 2 * px;
    g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); g.stroke();
    if (!text) return;
    g.font = `900 ${13 * px}px "Segoe UI",Arial`; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.lineWidth = 4 * px;
    g.strokeText(text, x, z - r - 3 * px); g.fillStyle = '#fff'; g.fillText(text, x, z - r - 3 * px);
  }
  function line(g, pts, col, w) { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); g.stroke(); }

  function bend(pts, [i, j]) { // oxirgi nuqtadan yangi chorrahagacha: to'g'ri yoki bitta burilish bilan, orqaga qaytmasdan
    const a = pts.at(-1);
    if (!a) return [[i, j]];
    if (a[0] === i && a[1] === j) return [];
    const p = pts.at(-2), back = (b) => p && (a[0] - p[0]) * (b[0] - a[0]) + (a[1] - p[1]) * (b[1] - a[1]) < 0;
    const ways = a[0] === i || a[1] === j ? [[[i, j]]] : [[[i, a[1]], [i, j]], [[a[0], j], [i, j]]];
    return ways.find((w) => !back(w[0])) || null;
  }
  function straighten(pts) {
    const out = [];
    for (const q of pts) {
      const [a, b] = [out.at(-2), out.at(-1)];
      if (a && (b[0] - a[0]) * (q[0] - b[0]) + (b[1] - a[1]) * (q[1] - b[1]) > 0 && (a[0] === q[0] || a[1] === q[1])) out.pop();
      out.push(q);
    }
    return out;
  }
  const cross = (e) => { // sichqoncha tagidagi chorraha
    const b = mapBox.getBoundingClientRect(), { s, ox, oz } = G.map();
    const f = (v) => max(LO, min(HI, Math.round(v / P) + 5));
    return [f(ox + (e.clientX - b.left - b.width / 2) / s), f(oz + (e.clientY - b.top - b.height / 2) / s)];
  };
  function drawMode(on) {
    drawing = on ? { pts: [], over: null } : null;
    root.classList.toggle('chiz', on);
    if (on && !root.classList.contains('map')) app.mapOpen(true);
    if (on && G.map().lv === 0) G.map().zoom(player().x, player().z, 1);
    bar2(); onMap();
  }
  let tools;
  function bar2(msg = '') {
    const p = drawing?.pts || [], km = length(p) / 1000, ok = km >= 0.4 && km <= 12;
    tools.hidden = !drawing;
    if (!drawing) return;
    tools.querySelector('p').innerHTML = msg ? `<b class="bad">${esc(msg)}</b>` : p.length < 2 ? "Xaritada chorrahalarni birin-ketin bosing: birinchisi — start, oxirgisi — marra." : `Yo'l: <b>${km.toFixed(2)} km</b>${ok ? '' : ' — 0,4–12 km bo\'lsin'}`;
    tools.querySelector('[data-c=save]').disabled = !ok;
    tools.querySelector('[data-c=undo]').disabled = !p.length;
  }
  function addPoint(q) {
    const w = bend(drawing.pts, q);
    if (!w) return bar2("Orqaga qaytib bo'lmaydi — boshqa chorrahani tanlang");
    if (drawing.pts.length + w.length > 40) return bar2("Burilishlar juda ko'p");
    drawing.pts = straighten([...drawing.pts, ...w]);
    drawing.over = null;
    G.sound.ev('ui'); bar2(); onMap();
  }
  async function saveRoute() {
    const name = tools.querySelector('input').value.trim();
    if (name.length < 2) { tools.querySelector('input').focus(); return bar2("Yo'lga nom yozing"); }
    try {
      const d = await N.api('/api/neon/yol', { name, pts: drawing.pts });
      drawMode(false); app.mapOpen(false);
      people = { ...(people || {}), routes: d.routes };
      const r = d.routes[0];
      pick(r.id, r.pts, r.name);
      open('yol'); note(`«${r.name}» tayyor — endi poyga qiling yoki do'stingizga yuboring`);
    } catch (e) { bar2(e.message); }
    return null;
  }

  // =========================================================================
  //  Panel (P)
  // =========================================================================
  let panel, tab = 'dost', people = null, top = null, topOf = null, msg = ['', false];
  const TABS = [['dost', "Do'stlar"], ['top', 'Jadval'], ['yol', "Yo'llarim"]];
  N.tab = (id, title, view, act) => { TABS.push([id, title]); VIEWS[id] = view; ACTS[id] = act; };
  const VIEWS = {}, ACTS = {};
  const isOpen = () => root.classList.contains('nx');
  const $ = (s) => panel.querySelector(s);
  function open(t = tab) {
    if (app.ui === 'photo' || app.kino) return;
    if (app.koz) watch(null);
    app.menuOpen(false);
    app.ui = 'menu';
    root.classList.add('nx');
    tab = t; note('');
    draw();
    load();
  }
  N.open = open;
  const close = N.close = () => { if (isOpen()) app.menuOpen(false); };
  const note = N.note = (text, bad = false) => { msg = [text, bad]; const x = panel?.querySelector('.xabar'); if (x) { x.textContent = text; x.classList.toggle('xato', bad); } };
  async function load() {
    try { people = await N.api('/api/neon/odamlar'); draw(); } catch (e) { note(e.message, true); }
  }
  N.people = () => people;
  async function loadTop(ev) {
    topOf = ev; top = null; draw();
    try { const d = await N.api(`/api/neon/top?ev=${encodeURIComponent(ev)}`); if (topOf === ev) { top = d; draw(); } } catch (e) { note(e.message, true); }
  }
  const lobby = () => (N.room && N.room.state !== 'over' ? N.room : null);
  const racePick = () => `<div class="tanla"><button data-a="prev" aria-label="Oldingi poyga">◀</button><p><small>POYGA</small><b>${esc(race.event.name)}</b><span>${race.event.km} km · ${esc(race.event.cls)}</span></p><button data-a="next" aria-label="Keyingi poyga">▶</button></div>`;
  VIEWS.dost = () => {
    const r = lobby();
    let html = '';
    if (r) {
      const who = r.pl.map((p) => `<li class="${p.left ? 'left' : ''}">${esc(p.n)}${p.k === r.me ? ' (siz)' : ''}</li>`).join('');
      html += `<section class="xona"><small>${{ derby: 'DERBI', quvish: 'QUVISH', berkin: 'BERKINMACHOQ' }[r.kind] || (r.quiz ? 'SAVOLLI POYGA' : 'BIRGA POYGA')}</small><h2>${esc(r.name)}</h2><ul>${who}</ul><div>${r.state !== 'lobby' ? '' : r.host ? `<button class="hot" data-a="boshla"${r.pl.length < 2 ? ' disabled' : ''}>BOSHLASH</button>` : '<p>Boshlanishini kuting…</p>'}<button data-a="chiq">CHIQISH</button></div>${r.state === 'lobby' && r.host ? "<p>Pastdagi ro'yxatdan do'stingizni chaqiring.</p>" : ''}</section>`;
    } else {
      html += `<section class="xona">${racePick()}<div><button class="hot" data-a="yolgiz">YOLG'IZ BOSHLASH</button><button data-a="och">DO'STLAR BILAN</button><button data-a="derbi">DERBI</button><label><input type="checkbox" data-a="quiz"${N.quizOn ? ' checked' : ''}> Savolli poyga — to'g'ri javob nitro beradi</label></div></section>`;
    }
    if (!people?.rows) return `${html}<p class="yoq">Yuklanmoqda…</p>`;
    if (!people.rows.length) return `${html}<p class="yoq">Saytda hali boshqa odam yo'q.</p>`;
    return html + people.rows.map((p) => {
      const f = N.friends.get(p.key), here = !!f || p.here, busy = r?.pl.some((q) => q.k === p.key);
      return `<div class="odam ${here ? 'here' : p.on ? 'on' : ''}"><b>${esc(p.name)}</b><span>${here ? (f?.busy ? N.HOLAT?.[f.busy] || 'Poygada' : 'Shaharda') : p.on ? 'Saytda' : p.friend ? "Do'stingiz" : 'Hozir yo\'q'}</span><i>${busy ? '<em>SHU YERDA</em>' : `<button data-a="chaqir" data-k="${p.key}">CHAQIRISH</button>`}${here && f ? `<button data-a="bor" data-k="${p.key}">YONIGA</button><button data-a="kor" data-k="${p.key}">TOMOSHA</button>` : ''}</i></div>`;
    }).join('');
  };
  ACTS.dost = async (a, k, el) => {
    if (a === 'prev' || a === 'next') {
      const n = G.EVENTS.length;
      if (!race.active) race.ev = (race.ev + (a === 'next' ? 1 : n - 1)) % n;
      return draw();
    }
    if (a === 'quiz') { N.quizOn = el.checked; return null; }
    if (a === 'yolgiz') { close(); N.quiz = N.quizOn; return app.act.race(); }
    if (a === 'och') return room('och', { kind: 'race', ev: evId(), quiz: !!N.quizOn });
    if (a === 'derbi') { tab = 'ish'; return draw(); }
    if (a === 'boshla') return room('boshla');
    if (a === 'chiq') { N.racing = 0; return room('chiq'); }
    if (a === 'chaqir') {
      if (!lobby() && !(await room('och', { kind: 'race', ev: evId(), quiz: !!N.quizOn }))) return null;
      const d = await room('chaqir', { to: k });
      if (d) note(`${people.rows.find((p) => p.key === k)?.name || ''} chaqirildi — kirishini kuting`);
      return null;
    }
    const f = N.friends.get(k);
    if (!f) return note('U shahardan chiqib ketdi', true);
    if (a === 'bor') {
      const back = 9, x = f.x - sin(f.h) * back, z = f.z + cos(f.h) * back;
      close();
      return app.travel(x, z, f.h, f.n);
    }
    if (a === 'kor') watch(f);
    return null;
  };
  VIEWS.top = () => {
    const ev = topOf ?? evId();
    const names = [...G.EVENTS.map((e) => [e.id || e.name, e.name]), ['drift', 'Eng uzun drift'], ['radar', '20 ta radar']];
    let html = `<nav class="kichik">${names.map(([id, n]) => `<button data-a="ev" data-k="${esc(id)}" class="${id === ev ? 'on' : ''}">${esc(n)}</button>`).join('')}</nav>`;
    if (!top) return `${html}<p class="yoq">Yuklanmoqda…</p>`;
    if (ev === 'radar') return `${html}<p class="yoq">Radar yonidan ${N.data.min} km/soatdan tez o'ting. Yangi radar — 1 000 so'm, birovning rekordini yangilasangiz — yana 1 500.</p>${top.rows.map((r) => `<div class="satr"><b>${r.i + 1}</b><span>${r.n ? esc(r.n) : "Hali hech kim o'tmagan"}</span><em>${r.v ? `${r.v} km/soat` : ''}</em><i>${r.me ? `siz: ${r.me}` : ''}</i><button data-a="radar" data-k="${r.i}">BORISH</button></div>`).join('')}`;
    if (!top.rows.length) return `${html}<p class="yoq">Hali hech kim yo'q — birinchi bo'ling!</p>`;
    const val = (v) => (ev === 'drift' ? `${Math.round(v).toLocaleString('ru')} ball` : app.fmt(v));
    return html + top.rows.map((r, i) => `<div class="satr ${r.me ? 'me' : ''}"><b>${i + 1}</b><span>${esc(r.n)}</span><i>${esc(r.car || '')}</i><em>${val(r.v)}</em></div>`).join('')
      + (top.my && top.my.place > 10 ? `<div class="satr me"><b>${top.my.place}</b><span>Siz</span><i></i><em>${val(top.my.v)}</em></div>` : '');
  };
  ACTS.top = (a, k) => {
    if (a === 'ev') return loadTop(k);
    const r = N.data.radars[k];
    close();
    return app.travel(r.ns ? r.x - 2.3 : r.x - 60, r.ns ? r.z + 60 : r.z - 2.3, r.ns ? 0 : PI / 2, `Radar ${+k + 1}`);
  };
  let sendId = null;
  VIEWS.yol = () => {
    const list = people?.routes;
    if (sendId) return `<p class="yoq">Kimga yuboramiz?</p>${(people.rows || []).map((p) => `<div class="odam ${p.here ? 'here' : p.on ? 'on' : ''}"><b>${esc(p.name)}</b><span>${p.here ? 'Shaharda' : p.on ? 'Saytda' : ''}</span><i><button class="hot" data-a="kimga" data-k="${p.key}">YUBORISH</button></i></div>`).join('')}<div class="tag2"><button data-a="orqa">ORQAGA</button></div>`;
    return `<p class="yoq">Xaritada o'z poyga yo'lingizni chizing, uni do'stingizga yuboring yoki birga poyga qiling.</p><div class="tag2"><button class="hot" data-a="chiz">YANGI YO'L CHIZISH</button></div>${!list ? '<p class="yoq">Yuklanmoqda…</p>' : list.map((r) => `<div class="odam"><b>${esc(r.name)}</b><span>${r.km} km</span><i><button class="hot" data-a="poyga" data-k="${r.id}">POYGA</button><button data-a="yubor" data-k="${r.id}">DO'STGA</button><button data-a="ochir" data-k="${r.id}">O'CHIRISH</button></i></div>`).join('')}`;
  };
  ACTS.yol = async (a, k) => {
    const r = people?.routes?.find((q) => q.id === k);
    if (a === 'chiz') { close(); return drawMode(true); }
    if (a === 'poyga') { pick(r.id, r.pts, r.name); close(); N.quiz = N.quizOn; return app.act.race(); }
    if (a === 'yubor') { sendId = k; return draw(); }
    if (a === 'orqa') { sendId = null; return draw(); }
    try {
      if (a === 'kimga') { await N.api(`/api/neon/yol/${sendId.slice(1)}/yubor`, { to: k }); sendId = null; draw(); note("Yuborildi — unga xabar bordi"); }
      if (a === 'ochir') { const d = await N.api(`/api/neon/yol/${k.slice(1)}/ochir`, {}); people.routes = d.routes; forgetRoute(k); draw(); note("Yo'l o'chirildi"); }
    } catch (e) { note(e.message, true); }
    return null;
  };
  function forgetRoute(id) {
    const i = G.EVENTS.findIndex((e) => e.id === id);
    if (i < 0) return;
    if (race.active) app.act.free();
    G.EVENTS.splice(i, 1); race.paths.splice(i, 1); race.ev = 0;
  }
  function draw() {
    if (!isOpen()) return;
    $('nav').innerHTML = TABS.map(([k, t]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${t}</button>`).join('');
    const box = $('.kor'), y = box.scrollTop;
    if (tab === 'top' && topOf === null) { loadTop(evId()); return; }
    box.innerHTML = VIEWS[tab]();
    box.scrollTop = y;
  }
  N.draw = draw;

  // =========================================================================
  //  Ism yozuvlari va kichik xarita
  // =========================================================================
  let tagBox, v3;
  function tags() {
    requestAnimationFrame(tags);
    v3 ||= new G.THREE.Vector3();
    const list = root.classList.contains('nohud') || app.ui || app.kino ? [] : app.extra.filter((f) => (f.model?.root.visible || f.busy === 2) && f !== app.koz && !N.yashir?.has(f.k));
    while (tagBox.children.length < list.length) tagBox.append(document.createElement('b'));
    [...tagBox.children].forEach((el, i) => {
      const f = list[i];
      if (!f) { el.style.visibility = 'hidden'; return; }
      v3.set(f.x, (f.y || 0) + 2.15, f.z).project(G.cam);
      const on = v3.z < 1 && abs(v3.x) < 1.05 && abs(v3.y) < 1.05;
      el.style.visibility = on ? 'visible' : 'hidden';
      if (!on) return;
      const html = `${esc(f.n)}${f.hp !== undefined ? `<u><i style="width:${f.hp}%"></i></u>` : `<small>${Math.round(f.far)} m</small>`}`;
      if (el.dataset.html !== html) { el.dataset.html = html; el.innerHTML = html; }
      el.style.transform = `translate(-50%,-100%) translate(${((v3.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v3.y) / 2 * innerHeight).toFixed(1)}px) scale(${clamp(26 / max(f.far, 1), 0.72, 1.05).toFixed(3)})`;
    });
    if (app.koz) watchBar();
  }
  function onMini(m) {
    const g = m.g, D = min(devicePixelRatio || 1, 2), S = 166, RR = S / 2 - 8, k = 0.58, p = app.koz || player(), me = player();
    g.save(); g.setTransform(D, 0, 0, D, 0, 0); g.translate(S / 2, S / 2); g.beginPath(); g.arc(0, 0, RR, 0, 7); g.clip(); g.translate(0, 14); g.rotate(-me.h);
    const to = (x, z) => [(x - me.x) * k, (z - me.z) * k];
    if (N.way) { g.strokeStyle = '#ffb347'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); N.way.forEach((q, i) => (i ? g.lineTo(...to(...q)) : g.moveTo(...to(...q)))); g.stroke(); }
    const put = (x, z, col, r, rim) => {
      let [a, b] = to(x, z); const d = hypot(a, b), lim = RR - 16;
      if (d > lim) { if (!rim) return; a *= lim / d; b *= lim / d; }
      g.fillStyle = col; g.strokeStyle = '#04121a'; g.lineWidth = 1.5; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); g.stroke();
    };
    if (!race.active) for (const r of N.data.radars) put(r.x, r.z, '#ffe14d', 2.6, false);
    for (const q of N.marks) put(q.x, q.z, q.col || '#ffb347', 5, true);
    for (const f of N.friends.values()) if (f.x !== undefined && !N.yashir?.has(f.k)) put(f.x, f.z, '#ff5d92', 4.5, f.far < 900 || !!N.racing);
    void p;
    g.restore();
  }

  /** Manzilgacha yo'l (ko'chalar bo'ylab, bitta burilish): xaritalarda chizig'i chiqadi. */
  N.route = (to) => {
    if (!to) { N.way = null; return 0; }
    const p = player(), near = (v) => Math.round(v / P) * P, rel = (v) => abs(v - near(v));
    const ns = rel(p.x) < rel(p.z), tns = rel(to.x) < rel(to.z), a = ns ? [near(p.x), p.z] : [p.x, near(p.z)], b = tns ? [near(to.x), to.z] : [to.x, near(to.z)];
    let mid;
    if (ns && tns) mid = abs(a[0] - b[0]) < 1 ? [] : [[a[0], near(b[1])], [b[0], near(b[1])]];
    else if (!ns && !tns) mid = abs(a[1] - b[1]) < 1 ? [] : [[near(b[0]), a[1]], [near(b[0]), b[1]]];
    else mid = ns ? [[a[0], b[1]]] : [[b[0], a[1]]];
    N.way = [a, ...mid, b];
    return N.way.slice(1).reduce((s, q, i) => s + abs(q[0] - N.way[i][0]) + abs(q[1] - N.way[i][1]), 0);
  };

  // ---- Vaqtincha mashinalar: sinov va do'stniki — muddati tugasa mashina almashadi ----
  function guests() {
    for (const g of N.data.guests) {
      if (g.out) continue;
      const end = now() + g.left, own = G.OWN.find((c) => c.id === g.car);
      if (!own) continue;
      own.muddat = end; timed.add(own);
      if (g.test) setTimeout(() => N.say(own.name, 'Sinov: 2 daqiqa'), 6000);
    }
    setInterval(() => {
      const own = G.CARS[player().model.type].own;
      for (const c of timed) if (!c.tugadi && now() > c.muddat) { gone(c); if (c === own) N.say(c.name, 'Vaqti tugadi — mashina qaytdi'); }
      clock.hidden = !(own?.muddat && !own.tugadi);
      if (!clock.hidden) { const s = max(0, Math.round(own.muddat - now())); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
    }, 1000);
  }
  let clock, loanAt = -9;
  const timed = new Set();
  function loans(list, at) { // egasi qaytarib olsa yoki do'st qaytarsa — shu zahoti (at — so'rov yuborilgan payt)
    if (at < loanAt) return;
    const inn = new Map(), out = new Set();
    for (const g of list) if (g.out) out.add(g.car); else inn.set(g.car, g.left);
    for (const o of [...timed]) if (!inn.has(o.id)) { const mine = G.CARS[player().model.type].own === o; gone(o); if (mine) N.say(o.name, 'Egasi mashinasini qaytarib oldi'); }
    for (const o of G.OWN) {
      if (o.muddat) { if (o.tugadi && inn.get(o.id) > 5) { o.tugadi = false; o.muddat = now() + inn.get(o.id); timed.add(o); } } else if (out.has(o.id) && !o.tugadi) gone(o); else o.tugadi = out.has(o.id);
    }
  }
  function gone(own) { // mashina qaytdi: haydab turgan bo'lsa — o'zinikiga o'tadi
    own.tugadi = true; timed.delete(own);
    if (G.CARS[player().model.type].own !== own) return;
    if (N.job?.kind !== 'yuk') app.qulf = '';
    if (race.active) app.act.free();
    const n = G.CARS.findIndex((c) => c.own && !c.own.tugadi && !c.own.vaqtincha);
    app.act.car(n < 0 ? 0 : n);
  }
  N.garaj = () => {
    if (app.koz) watch(null);
    app.menuOpen(false); app.ui = 'menu';
    window.Garaj.open({
      car: N.ownId(), shop: true,
      onClose: () => { if (app.ui === 'menu') app.menuOpen(false); },
      onChange: (d, what, b) => {
        loanAt = now();
        const mine = G.OWN.find((c) => c.id === (b.car || ''));
        if (what === 'raqam' && mine) { mine.raqam = d.economy.plates[mine.id]; const n = G.CARS.findIndex((c) => c.own === mine); delete G.models[n]; if (player().model.type === n) app.act.car(n); }
        if (what === 'ber' && mine) gone(mine);
        if (what === 'sinov' && d.own) { const own = d.own, n = G.qosh(own); own.muddat = now() + d.test; timed.add(own); document.querySelector('.garaj').close(); if (race.active) app.act.free(); app.act.car(n); N.say(own.name, 'Sinov: 2 daqiqa'); }
        if (what === 'qaytar') { // qaytarib olingan mashina yana yuradi, qaytarilgani esa ketadi
          loans(d.guests, now());
        }
      },
    });
  };

  // =========================================================================
  function build() {
    const ui = document.getElementById('ui');
    const add = (html) => { ui.insertAdjacentHTML('beforeend', html); return ui.lastElementChild; };
    N.add = add;
    tagBox = add('<div id="nxtag"></div>');
    askBox = add('<div id="nxask" hidden></div>');
    bar = add('<div id="nxbar"></div>');
    clock = add('<div id="nxsoat" hidden></div>');
    panel = add('<div id="nx"><header><h1>POYGA<em>仲間</em></h1></header><nav></nav><div class="kor"></div><p class="xabar" role="status"></p><footer><button data-do="close"><k>ESC</k>YOPISH</button></footer></div>');
    askBox.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) answer(b.dataset.ok === '1'); });
    bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { b.blur(); if (b.dataset.w === 'q') doClap(); else watch(null); } });
    const press = (e) => {
      const b = e.target.closest(e.type === 'change' ? 'input[data-a]' : 'button');
      if (!b) return;
      if (b.dataset.tab) { tab = b.dataset.tab; sendId = null; note(''); if (tab === 'top') topOf = null; draw(); $('.kor').scrollTop = 0; } else if (b.dataset.do === 'close') close(); else if (b.dataset.a) ACTS[tab]?.(b.dataset.a, b.dataset.k, b);
    };
    panel.addEventListener('click', press);
    panel.addEventListener('change', press);

    // Xarita: do'stlar va yo'l chizish qatlami
    const main = document.querySelector('#map main');
    main.querySelector('.mk').insertAdjacentHTML('beforebegin', '<canvas class="nxxarita"></canvas>');
    mapBox = main.querySelector('.nxxarita');
    document.querySelector('#map .sp').insertAdjacentHTML('beforebegin', '<div class="card nxcard"><small>O\'Z YO\'LINGIZ</small><div class="bt"><button type="button">YO\'L CHIZISH</button></div></div>');
    document.querySelector('#map .nxcard button').addEventListener('click', () => drawMode(true));
    main.insertAdjacentHTML('beforeend', `<div id="nxchiz" hidden><p></p><div><input maxlength="30" placeholder="Yo'l nomi" aria-label="Yo'l nomi"><button data-c="undo">ORQAGA</button><button data-c="save" class="hot">SAQLASH</button><button data-c="x">BEKOR</button></div></div>`);
    tools = document.getElementById('nxchiz');
    tools.addEventListener('click', (e) => {
      const c = e.target.closest('button')?.dataset.c;
      if (c === 'undo') { drawing.pts.pop(); bar2(); onMap(); } else if (c === 'save') saveRoute(); else if (c === 'x') drawMode(false);
    });
    let from = null; // surish bilan bosishni ajratish
    main.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; }, true);
    main.addEventListener('pointermove', (e) => { if (drawing && e.target.tagName === 'CANVAS') { drawing.over = cross(e); onMap(); } });
    main.addEventListener('click', (e) => {
      if (!drawing || e.target.closest('#nxchiz, .zm')) return;
      e.stopPropagation(); e.preventDefault();
      if (from && hypot(e.clientX - from[0], e.clientY - from[1]) < 8) addPoint(cross(e));
    }, true);

    const { menuOpen, mapOpen, onmap, rows } = app;
    app.menuOpen = (v) => { root.classList.remove('nx'); if (drawing) drawMode(false); menuOpen(v); };
    app.mapOpen = (v) => { root.classList.remove('nx'); if (!v && drawing) drawMode(false); mapOpen(v); };
    app.onmap = () => { onmap?.(); onMap(); };
    app.rows = () => { const all = rows(); all.splice(4, 0, ["Do'stlar, jadval, yo'llar", N.friends.size ? `${N.friends.size} kishi shaharda` : '', 'P', () => open()], ['Garaj: raqam, sinash, do\'stga berish', '', '', () => N.garaj()]); N.menu?.(all); return all; };
    document.getElementById('ky').insertAdjacentHTML('beforeend', "<span><k>P</k>POYGA</span>");

    // Xonada poyga ketayotganda R qayta boshlamaydi
    const { race: go, free } = app.act;
    app.act.race = () => {
      if (N.room?.state === 'run' && N.racing === N.room.id && !race.solo && race.state !== 'done') return N.say("Do'stlar bilan poyga ketyapti", 'Chiqish — X');
      if (!race.solo && app.koz) watch(null);
      return go();
    };
    app.act.free = () => { free(); };
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const typing = e.target.tagName === 'INPUT' && e.target.type !== 'checkbox';
      const stop = () => { e.stopImmediatePropagation(); e.preventDefault(); };
      if (typing) { e.stopImmediatePropagation(); if (e.code === 'Escape') { drawing ? drawMode(false) : e.target.blur(); } if (e.key === 'Enter' && drawing) saveRoute(); return; }
      if (drawing && root.classList.contains('map')) { if (e.code === 'Escape') { stop(); drawMode(false); } else if (e.code === 'Backspace' || (e.code === 'KeyZ' && e.shiftKey)) { stop(); drawing.pts.pop(); bar2(); onMap(); } else if (e.code === 'KeyR' || e.code === 'KeyQ') stop(); return; }
      if (isOpen()) {
        if (e.code === 'Escape' || e.code === 'KeyP') { stop(); if (sendId) { sendId = null; draw(); } else close(); } else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') {
          stop();
          const all = [...panel.querySelectorAll('.kor button:not(:disabled), .kor input')], i = all.indexOf(document.activeElement);
          all[max(0, min(all.length - 1, i + (e.code === 'ArrowDown' ? 1 : -1)))]?.focus();
        } else e.stopImmediatePropagation();
        return;
      }
      if (app.koz) {
        if (e.code === 'Escape' || e.code === 'KeyX') { stop(); watch(null); return; }
        if (e.code === 'Space' || e.code === 'Enter') { stop(); if (!e.repeat) doClap(); return; }
        if (!['KeyC', 'KeyL', 'KeyT', 'KeyM', 'KeyF', 'KeyH', 'KeyP', 'F3'].includes(e.code)) { stop(); return; }
      }
      if (e.repeat || app.ui === 'photo') return;
      if (e.code === 'KeyP' && app.ui !== 'map') { stop(); open(); } else if (e.code === 'Enter' && asks.length && !app.ui) { stop(); answer(true); }
    }, true);
  }

  addEventListener('shuto', () => {
    G = N.g = window.shuto; app = N.app = G.app; race = N.race = G.race; player = N.player = G.player;
    const drag = N.data.drag;
    drag.km = (length(drag.pts) / 1000).toFixed(2);
    G.EVENTS.push(drag); race.paths.push(G.buildPath(drag));
    build(); wrapRace();
    app.onstep = (dt) => {
      if (app.koz) Object.assign(G.inp, { gas: 0, brake: 1, steer: 0, drift: false });
      N.call('kadr', dt);
    };
    app.after = (dt) => { moveFriends(dt); N.call('keyin', dt); };
    app.onhit = (h) => N.call('urildi', h);
    app.ontegdi = (c, v) => N.call('tegdi', c, v);
    app.onmini = onMini;
    app.onev = (n) => { N.call('ev', n); if (n === 'finish') { N.call('marra'); finished(); } };
    app.kamera = (dt) => N.call('kamera', dt);
    requestAnimationFrame(tags);
    guests();
    setTimeout(loop, 300);
    setInterval(() => { while (asks.length && now() - asks[0].t > 45) { asks.shift(); showAsk(); } }, 2000);
    addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
    // Havola bilan kelganlar: /shuto#xona=12 (chaqiriq), /shuto#yol=5 (do'st yuborgan yo'l)
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.has('xona')) room('kir', { id: +h.get('xona') }).then((d) => { if (d) open('dost'); });
    if (h.has('yol')) {
      N.api(`/api/neon/yol/${+h.get('yol')}`).then(({ route: r }) => { pick(r.id, r.pts, r.name); N.say(r.name, `${r.by} yo'li · ${r.km} km · boshlash — R`); }).catch(fail);
    }
    if (h.has('xona') || h.has('yol')) history.replaceState(null, '', location.pathname);
  });
})();
