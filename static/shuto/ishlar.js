// Neon shahardagi ishlar: taksi, Bay Port'dan KAMAZ'da yuk tashish va derbi (oxirgi butun qolgan mashina yutadi).
// jonli.js ustiga quriladi; ish, masofa va haqini server beradi (py/game_neon.py).
(() => {
  const N = window.neon, root = document.documentElement;
  const { sin, cos, abs, min, max, hypot, PI } = Math;
  const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), wrap = (a) => Math.atan2(sin(a), cos(a)), R = () => Math.random() - 0.5;
  let G, app, race, player, box, mark, person, crates;

  // =========================================================================
  //  Taksi va yuk
  // =========================================================================
  let job = null, busy = false, hits = 0, took = 0, wait = 0, was = null;
  const target = () => (job ? (job.got ? job.b : job.a) : null);
  const spot = (t) => ({ x: t.x + (t.nx || 0) * 6, z: t.z + (t.nz || 0) * 6 });

  async function ask(what, body = {}) {
    if (busy) return null;
    busy = true;
    try {
      await N.syncNow();
      const d = await N.api(`/api/neon/ish/${what}`, body);
      return d;
    } catch (e) { N.note(e.message, true); N.say(e.message, ''); return null; } finally { busy = false; }
  }
  async function begin(kind) {
    if (N.room?.state === 'run') return N.note('Avval poygani tugating', true);
    N.rejim?.yop(false);
    if (race.active) app.act.free();
    if (kind === 'taxi' && G.CARS[player().model.type].own?.id === 'kamaz') return N.note("KAMAZ'da taksi bo'lmaydi — G bilan yengil mashinaga o'ting", true);
    const d = await ask(kind);
    if (!d) return null;
    N.close();
    take(d.job);
    if (kind === 'yuk') toKamaz();
    N.say(kind === 'taxi' ? `${job.name} taksi kutyapti` : `${job.name} — ${job.b.name}`, kind === 'taxi' ? `${Math.round(job.dist / 100) / 10} km · ${N.som(job.pay)}` : "KAMAZ'da portga boring");
    return null;
  }
  function take(j) {
    if (job && !j) { app.qulf = ''; N.route(null); N.marks.length = 0; crates.visible = false; if (was !== null) { const n = was; was = null; app.act.car(n); } }
    job = N.job = j;
    if (j && !j.got) { hits = 0; took = 0; }
    show();
  }
  function toKamaz() {
    let n = G.CARS.findIndex((c) => c.own?.id === 'kamaz' && !c.own.tugadi);
    if (n < 0) n = G.qosh({ ...N.data.kamaz });
    if (player().model.type !== n) { was = G.set.car; app.act.car(n); }
    app.qulf = 'Avval yukni topshiring';
  }
  function show() {
    const t = target();
    mark.visible = !!t; person.visible = !!t && job.kind === 'taxi' && !job.got;
    box.hidden = !job;
    if (!t) return;
    const s = spot(t);
    mark.position.set(s.x, 0, s.z);
    if (job.kind === 'taxi') { person.position.set(t.x + t.nx * 10.6, 0.16, t.z + t.nz * 10.6); person.rotation.y = Math.atan2(t.nx, t.nz); }
    N.marks.length = 0; N.marks.push({ ...s, col: '#ffb347', t: job.kind === 'taxi' ? (job.got ? 'MANZIL' : job.name) : (t.name || '') });
    box.querySelector('small').textContent = job.kind === 'taxi' ? 'TAKSI' : 'YUK TASHISH';
    box.querySelector('b').textContent = job.kind === 'taxi' ? (job.got ? `${job.name}ni olib boring` : `${job.name}ni oling`) : (job.got ? t.name : "Bay Port'dan yuk oling");
    if (job.kind === 'yuk') { app.qulf = 'Avval yukni topshiring'; }
  }
  let tick = 0;
  function work(dt) {
    const p = player();
    if (!job) return;
    if (job.got) took += dt;
    mark.rotation.y += dt * 0.7;
    const t = target(), s = spot(t), d = hypot(p.x - s.x, p.z - s.z), ready = d < 13 && p.speed < 1.6 && !app.koz;
    if (person.visible) person.children[0].rotation.x = -2.6 + sin(performance.now() / 140) * 0.35;
    if ((tick += dt) > 0.25) {
      tick = 0;
      box.classList.toggle('poygada', race.active); // poyga paytida ish kartasi yashirinadi
      const way = N.route(s), left = Math.round(job.need - took);
      box.querySelector('span').textContent = `${way > 950 ? `${(way / 1000).toFixed(1)} km` : `${Math.round(way / 10) * 10} m`}${job.got ? ` · ${left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} da yetsangiz ×1.5` : 'shoshiling'}` : ''}`;
      box.querySelector('i').textContent = `${N.som(job.pay)}${hits ? ` · ${job.kind === 'taxi' ? 'mijoz qo\'rqdi' : 'yuk urildi'}: ${hits}` : ''}`;
      if (crates.parent !== p.model.body) p.model.body.add(crates);
      crates.visible = job.kind === 'yuk' && !!job.got;
    }
    wait = ready ? wait + dt : 0;
    if (wait > (job.kind === 'yuk' ? 1.6 : 0.5) && !busy) { wait = -3; arrive(); }
  }
  async function arrive() {
    if (!job.got) {
      const d = await ask('ol');
      if (!d) return;
      took = 0; take(d.job);
      G.sound.ev('gate');
      N.say(job.kind === 'taxi' ? "Ketdik!" : 'Yuk ortildi', job.kind === 'taxi' ? 'Urilmasangiz va tez yetsangiz — ko\'proq pul' : `${job.b.name} — ehtiyot haydang`);
      return;
    }
    const d = await ask('topshir', { hits });
    if (!d) return;
    const kind = job.kind;
    take(null);
    G.sound.ev('finish');
    N.say(d.pay ? `+${N.som(d.pay)}` : 'Yetkazildi', `${d.fast > 1 ? `Tez yetkazdingiz ×${d.fast}` : d.fast < 1 ? 'Kech qoldingiz' : 'Yetkazildi'}${d.keep < 100 ? ` · urilgani uchun ${d.keep}%` : ''}${d.left ? '' : ' · bugungisi tugadi'}`);
    if (d.fast > 1) N.burst(kind === 'taxi' ? '⭐' : '📦', 6);
    if (d.left) again(kind);
  }
  let next = null;
  function again(kind) { // keyingi ish: 6 soniya ichida ENTER
    next = kind;
    ask2.hidden = false;
    ask2.innerHTML = `<small>${kind === 'taxi' ? 'YANA MIJOZ BOR' : 'YANA YUK BOR'}</small><div><button class="hot" data-y="1"><k>ENTER</k>OLISH</button><button data-y="0">YETARLI</button></div>`;
    clearTimeout(again.t); again.t = setTimeout(() => { next = null; ask2.hidden = true; }, 9000);
  }
  function more(ok) { const k = next; next = null; ask2.hidden = true; clearTimeout(again.t); if (ok && k) begin(k); }
  let ask2;
  async function quit() { const d = await ask('tashla'); if (d) { take(null); N.say("Ish to'xtatildi", ''); } }

  // =========================================================================
  //  Derbi: Suzaku Arena ichida, oxirgi butun qolgan yutadi
  // =========================================================================
  const A = N.data.arena, NAMES = ['Tornado', 'Temir Ali', 'Buldozer', 'Chaqmoq', 'Qora Bars'], COLS = ['#c4101f', '#25b8d6', '#d6c81a', '#3aa655', '#8b5cf6'];
  let D = null, list, pool = [];
  const el = (a) => [A.x + (A.a - 5) * cos(a), A.z + (A.b - 5) * sin(a)];
  function setup(n) {
    N.rejim?.yop(false);
    if (race.active) app.act.free();
    if (job) quit();
    N.close(); N.watch(null);
    const p = player();
    D = { n, t: 0, back: [p.x, p.z, p.h], bots: [], hit: new Map(), cam: G.set.cam, go: 3.6, over: false, place: 0 };
    N.solid = true; N.hp = 100; p.dead = false; p.kuch = 1;
    G.set.cam = 4; G.applyCam(); app.qulf = 'Derbi ketyapti';
    root.classList.add('derbi');
    app.maydon = field;
  }
  function seat(i, n) {
    const a = i / n * PI * 2 + 0.4, [x, z] = el(a);
    return [x, z, Math.atan2(A.x - x, -(A.z - z))];
  }
  function solo() {
    const bots = 4;
    setup(bots + 1);
    app.travel(...seat(0, bots + 1), 'Suzaku Arena'); G.busy(false);
    D.run = N.api('/api/neon/run', { kind: 'derby' }).then((d) => d.id, () => null);
    for (let i = 0; i < bots; i++) {
      const [x, z, h] = seat(i + 1, bots + 1), car = pool[i] ||= new G.OwnCar(0, COLS[i], { q: 0.45 }, { id: ['bmwm5', 'charger', 'gwagon', 'mustang'][i] || 'bmwm5', style: ['sedan', 'sedan', 'suv', 'super'][i], name: NAMES[i], color: COLS[i], tune: {} });
      G.scene.add(car.root); car.root.visible = true;
      D.bots.push({ n: NAMES[i], x, z, h, v: 0, vx: 0, vz: 0, kx: 0, kz: 0, hp: 100, model: car, car, dost: true, yumshoq: false, bot: true, think: 0, far: 0, y: A.y, back: 0 });
    }
    panel();
  }
  N.on('derbi', (r) => { // do'stlar bilan
    setup(r.pl.length);
    D.room = r.id;
    app.travel(...seat(r.mine.i, r.pl.length), 'Suzaku Arena'); G.busy(false);
    D.go = max(0.7, r.start - performance.now() / 1000 + 0.6);
    panel();
  });
  function field() { // maydon cheti: ellips devor
    const p = player(), f = p.f, a = A.a - 1.1, b = A.b - 1.1;
    let hit = 0;
    p.y = A.y;
    for (const o of [1.35, -1.35]) {
      const x = p.x + f[0] * o - A.x, z = p.z + f[1] * o - A.z, d = hypot(x / a, z / b);
      if (d <= 1) continue;
      let nx = -x / (a * a), nz = -z / (b * b); const l = hypot(nx, nz); nx /= l; nz /= l;
      const pen = min(3, hypot(x - x / d, z - z / d));
      p.x += nx * pen; p.z += nz * pen;
      const vn = p.vx * nx + p.vz * nz;
      if (vn < 0) { p.vx -= nx * vn * 1.35; p.vz -= nz * vn * 1.35; p.w += clamp((-f[1] * nx + f[0] * nz) * o * -vn * 0.03, -1, 1); hit = max(hit, -vn); p.hx = p.x + f[0] * o; p.hz = p.z + f[1] * o; }
    }
    if (hit > 1.5) { p.hit = max(p.hit, clamp(hit / 14, 0.1, 1)); if (hit > 6) hurt(null, hit * 0.55); }
    p.hitN = 0;
  }
  const front = (h, nx, nz) => abs(sin(h) * nx - cos(h) * nz); // bamper bilanmi (1) yoki yoni bilanmi (0)
  function hurt(b, v) {
    if (!D || D.over) return;
    if (b) { b.hp = max(0, b.hp - v); if (!b.hp && !b.dead) { b.dead = D.t; b.think = 1e9; G.sound.boom(0.8); N.say(b.n, 'Ishdan chiqdi!'); } } else if (N.hp > 0) {
      N.hp = max(0, N.hp - v);
      if (!N.hp) { player().dead = true; D.out = D.t; G.sound.boom(1); N.say('Mashinangiz ishdan chiqdi', ''); }
    }
  }
  N.on('tegdi', (c, v) => {
    if (!D || D.go > 0.6 || (!c.bot && !c.dost)) return;
    const p = player(), last = D.hit.get(c) || -9;
    if (c.bot) { c.kx += p.nx * v * 0.75; c.kz += p.nz * v * 0.75; c.v *= 0.35; }
    if (D.t - last < 0.35 || v < 2.5) return;
    D.hit.set(c, D.t);
    hurt(null, min(38, v * 1.25 * (1.2 - 0.85 * front(p.h, p.nx, p.nz))));
    if (c.bot) hurt(c, min(38, v * 1.5 * (1.2 - 0.85 * front(c.h, p.nx, p.nz))));
  });
  function brains(dt) {
    const p = player(), all = [...(N.hp > 0 ? [{ x: p.x, z: p.z, me: true }] : []), ...D.bots.filter((b) => !b.dead)];
    for (const b of D.bots) {
      if (!b.dead && D.go <= 0.6) {
        if ((b.think -= dt) <= 0 || (b.goal && b.goal.dead)) { const o = all.filter((q) => q !== b); b.goal = o.length ? (Math.random() < 0.34 ? o.find((q) => q.me) || o[0] : o.sort((m, n) => hypot(m.x - b.x, m.z - b.z) - hypot(n.x - b.x, n.z - b.z))[Math.random() < 0.6 ? 0 : (Math.random() * o.length) | 0]) : null; b.think = 1.6 + Math.random() * 2.4; if (b.v < 2 && Math.random() < 0.6) b.back = 0.8; }
        const g = b.goal?.me ? p : b.goal, want = g ? Math.atan2(g.x - b.x, -(g.z - b.z)) : b.h;
        b.back = max(0, b.back - dt);
        const turn = clamp(wrap(want - b.h) * 3, -2.3, 2.3) * clamp(abs(b.v) / 5) * (b.back ? -1 : 1);
        b.h = wrap(b.h + turn * dt); b.steer = clamp(turn * 0.2, -0.5, 0.5);
        const top = b.back ? -7 : 11.5 + (b.hp / 100) * 3; b.v += clamp(top - b.v, -16 * dt, 9 * dt);
      } else b.v *= Math.exp(-2.5 * dt);
      const k = Math.exp(-3.2 * dt); b.kx *= k; b.kz *= k;
      b.vx = sin(b.h) * b.v + b.kx; b.vz = -cos(b.h) * b.v + b.kz; b.x += b.vx * dt; b.z += b.vz * dt;
      const x = b.x - A.x, z = b.z - A.z, d = hypot(x / (A.a - 2.2), z / (A.b - 2.2));
      if (d > 1) { b.x = A.x + x / d; b.z = A.z + z / d; if (b.v > 6) { hurt(b, 1.5); b.back = 0.7; } b.v *= 0.4; b.kx *= -0.4; b.kz *= -0.4; }
    }
    for (let i = 0; i < D.bots.length; i++) for (let j = i + 1; j < D.bots.length; j++) { // o'zaro to'qnashuv
      const a = D.bots[i], b = D.bots[j]; if (hypot(a.x - b.x, a.z - b.z) > 5) continue;
      let best = 0, nx, nz;
      for (const u of [1.3, 0, -1.3]) for (const w of [1.3, 0, -1.3]) { const dx = b.x + sin(b.h) * w - a.x - sin(a.h) * u, dz = b.z - cos(b.h) * w - a.z + cos(a.h) * u, l = hypot(dx, dz) || 0.01; if (1.92 - l > best) { best = 1.92 - l; nx = dx / l; nz = dz / l; } }
      if (!best) continue;
      a.x -= nx * best / 2; a.z -= nz * best / 2; b.x += nx * best / 2; b.z += nz * best / 2;
      const v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
      if (v <= 1) continue;
      a.kx -= nx * v * 0.55; a.kz -= nz * v * 0.55; b.kx += nx * v * 0.55; b.kz += nz * v * 0.55; a.v *= 0.5; b.v *= 0.5;
      const key = i * 9 + j; if (D.t - (D.hit.get(key) || -9) < 0.4 || v < 3) continue; D.hit.set(key, D.t);
      hurt(a, min(30, v * 0.95 * (1.2 - 0.85 * front(a.h, nx, nz)))); hurt(b, min(30, v * 0.95 * (1.2 - 0.85 * front(b.h, nx, nz))));
      if (a.far < 60) for (let n = 0; n < 6; n++) G.fx.emit((a.x + b.x) / 2, 0.9, (a.z + b.z) / 2, R() * 8, 2 + Math.random() * 3, R() * 8, 0.5, 0.035, 0.012, 1, { spark: 1, g: 12 });
    }
    for (const b of D.bots) {
      const m = b.model; m.root.position.set(b.x, A.y, b.z); m.root.rotation.y = -b.h; m.spin(b.v * dt / 0.355, b.steer || 0);
      b.far = hypot(b.x - p.x, b.z - p.z); app.extra.push(b);
      if (b.hp < 45 && Math.random() < dt * (b.dead ? 26 : 12)) puff(b, b.dead);
    }
  }
  function puff(c, fire) { G.fx.emit(c.x + sin(c.h) * 1.5 + R() * 0.5, 1.2, c.z - cos(c.h) * 1.5 + R() * 0.5, R(), 1.6 + Math.random(), R(), 1.4, 0.4, 1.9, 0.5, { red: 0 }); if (fire) G.fx.emit(c.x + sin(c.h) * 1.4 + R() * 0.6, 1.1, c.z - cos(c.h) * 1.4 + R() * 0.6, R(), 2 + Math.random(), R(), 0.45, 0.28, 0.05, 1, { spark: 1 }); }
  let beat = 0;
  function derby(dt) {
    if (!D) return;
    const p = player(), a = Math.ceil(D.go - 0.6);
    if (D.go > 0.6) { D.go -= dt; const b = Math.ceil(D.go - 0.6); if (b !== a) { G.hud.count(b > 0 ? b : 'BOSHLADIK'); G.sound.ev(b > 0 ? 'beep' : 'go'); } } else D.t += dt;
    p.kuch = N.hp <= 0 || D.go > 0.6 ? 0 : 0.8;
    if (N.hp < 45 && Math.random() < dt * (N.hp ? 12 : 26)) puff(p, !N.hp);
    if (D.bots.length) brains(dt);
    if (D.room) for (const q of N.room?.pl || []) { const f = N.friends.get(q.k); if (f) f.hp = q.hp; }
    if ((beat += dt) > 0.15) { beat = 0; panel(); }
    if (D.over || D.room) return;
    const alive = D.bots.filter((b) => !b.dead).length;
    if (N.hp <= 0 || !alive || D.t > 150) { // yolg'iz o'yin tugadi
      const better = D.bots.filter((b) => (N.hp <= 0 ? !b.dead || b.dead > D.out : !b.dead && b.hp > N.hp)).length;
      over(better + 1);
      D.run.then((id) => (id ? N.api('/api/neon/finish', { id, t: D.t, pos: min(6, better + 1) }) : null)).then((r) => { if (r) over(better + 1, r.pay); }).catch(() => {});
    }
  }
  N.on('xona', (r) => {
    if (!D?.room) return;
    if (!r || r.id !== D.room) { if (!D.over) leave(); return; }
    const me = r.pl.find((q) => q.k === r.me);
    over(me?.place || 0, me?.pay, r.pl);
  });
  function over(place, pay, rows) {
    if (!D) return;
    const first = !D.over;
    D.over = true; D.place = place;
    fin.innerHTML = `<small>DERBI TUGADI</small><h1>${place === 1 ? "G'ALABA!" : `${place}-O'RIN`}</h1>${pay === undefined ? '' : `<p>${pay ? `+${N.som(pay)}` : 'Mukofot yo\'q'}</p>`}${rows ? `<div class="nxr">${[...rows].sort((a, b) => (a.place || 9) - (b.place || 9)).map((q) => `<p class="${q.k === N.room?.me ? 'me' : ''}"><b>${q.place || '—'}</b>${N.esc(q.n)}<em>${q.pay ? `+${N.som(q.pay)}` : ''}</em></p>`).join('')}</div>` : ''}<div>${D.room ? '' : '<button class="hot" data-f="yana"><k>ENTER</k>YANA</button>'}<button data-f="chiq"><k>X</k>CHIQISH</button></div>`;
    fin.hidden = false;
    if (first) { G.sound.ev('finish'); if (place === 1) N.cheer(); }
  }
  function panel() {
    if (!D) return;
    const rows = D.room ? (N.room?.pl || []).map((q) => [q.n, q.k === N.room.me ? N.hp : q.hp, q.k === N.room.me]) : [['Siz', N.hp, true], ...D.bots.map((b) => [b.n, b.hp, false])];
    list.innerHTML = rows.map(([n, hp, me]) => `<p class="${me ? 'me' : ''}${hp > 0 ? '' : ' x'}"><span>${N.esc(n)}</span><u><i style="width:${hp}%;background:${hp > 55 ? '#4ff5e0' : hp > 25 ? '#ffb347' : '#ff5d5d'}"></i></u></p>`).join('');
  }
  function leave() {
    if (!D) return;
    const d = D, p = player(); D = null;
    for (const b of d.bots) G.scene.remove(b.model.root);
    for (const f of N.friends.values()) delete f.hp;
    app.maydon = null; N.solid = false; N.hp = undefined; p.dead = false; p.kuch = 1; p.y = 0; app.qulf = '';
    root.classList.remove('derbi'); fin.hidden = true; list.innerHTML = '';
    G.set.cam = d.cam; G.applyCam();
    if (d.room && N.room?.id === d.room) N.leaveRoom();
    app.travel(...d.back, 'Erkin haydash');
  }
  let fin;

  // =========================================================================
  function view() {
    const left = N.people()?.left || {}, n = (k) => (left[k] === undefined ? '' : `bugun yana ${left[k]} ta`);
    const card = (t, d, l, b) => `<section class="ishk"><h2>${t}</h2><p>${d}</p><small>${l}</small><div>${b}</div></section>`;
    if (job) return `<section class="xona"><small>${job.kind === 'taxi' ? 'TAKSI' : 'YUK TASHISH'}</small><h2>${N.esc(job.name)}</h2><p>${job.got ? 'Manzilga yetkazing' : 'Belgilangan joydan oling'} — xaritada sariq chiziq.</p><div><button data-a="tashla">ISHNI TASHLASH</button></div></section>`;
    return card('Taksi', "Mijozni oling va manziliga eltib qo'ying. Tez yetsangiz va urilmasangiz — ko'proq pul.", n('taxi'), '<button class="hot" data-a="taxi">BOSHLASH</button>')
      + card("KAMAZ'da yuk", `Bay Port'dan yuk olib, omborga eltasiz. O'z KAMAZ'ingiz bo'lsa to'liq haq, bo'lmasa port mashina beradi (haqning 60 foizi).`, n('yuk'), '<button class="hot" data-a="yuk">BOSHLASH</button><button data-a="port">PORTGA BORISH</button>')
      + card('Derbi', "Suzaku Arena'da mashinalar bir-birini uradi. Oxirgi butun qolgani yutadi. Bamper bilan uring, yoningizni bermang!", n('derby'), '<button class="hot" data-a="derbi">YOLG\'IZ (4 ta raqib)</button><button data-a="derbi2">DO\'STLAR BILAN</button>');
  }
  async function act(a) {
    if (a === 'taxi' || a === 'yuk') return begin(a);
    if (a === 'tashla') { await quit(); return N.draw(); }
    if (a === 'port') { N.close(); return app.travel(N.data.port.x, N.data.port.z + 60, 0, 'Bay Port'); }
    if (a === 'derbi') return solo();
    if (a === 'derbi2') { if (await N.roomDo('och', { kind: 'derby' })) { N.open('dost'); N.note("Do'stingizni chaqiring, keyin BOSHLASH bosing"); } }
    return null;
  }
  N.tab('ish', 'Ishlar', view, act);
  N.menu2 = (rows) => rows.splice(5, 0, ['Ishlar: taksi, yuk, derbi', job ? 'ish bor' : '', '', () => N.open('ish')]);

  function build() {
    const T = G.THREE;
    box = N.add('<div id="nxish" hidden><small></small><b></b><span></span><i></i></div>');
    ask2 = N.add('<div id="nxyana" hidden></div>');
    list = N.add('<div id="nxderbi"></div>');
    fin = N.add('<div id="nxfin" hidden></div>');
    ask2.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) more(b.dataset.y === '1'); });
    const end = (f) => { if (f === 'yana') { leave(); solo(); } else leave(); };
    fin.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) end(b.dataset.f); });
    // Manzil belgisi: yerdagi halqa va yuqoriga chiqqan yorug'lik
    mark = new T.Group();
    const glow = (f) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying float h, e; void main(){ h = uv.y; e = abs(normalize(normalMatrix * normal).z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying float h, e; void main(){ gl_FragColor = vec4(vec3(1., .5, .11) * ${f}, 1.); }` });
    const ring = new T.Mesh(new T.RingGeometry(3.4, 4, 6), glow('1.5')); ring.rotation.x = -PI / 2; ring.position.y = 0.06;
    const beam = new T.Mesh(new T.CylinderGeometry(3.7, 3.7, 14, 28, 1, true), glow('pow(1. - h, 2.4) * e * e * .4')); beam.position.y = 7; // tepaga qarab so'nib boradi
    mark.add(ring, beam); mark.visible = false; G.scene.add(mark);
    // Mijoz: qo'l silkitib turgan odam
    const q = new G.G(); q.set('#1f2a44', 0, 0.8); for (const s of [-1, 1]) q.cyl(0.075, 0.09, 0.8, 8, s * 0.1, 0.05, 0); q.set('#d94f3a', 0, 0.8); q.cyl(0.2, 0.22, 0.62, 10, 0, 0.82, 0); q.cyl(0.055, 0.07, 0.56, 7, 0.28, 0.84, 0); q.set('#e0b08a'); q.sphere(0.13, 0, 1.62, 0, 10, 8); q.set('#1c1614', 0, 0.7); q.sphere(0.14, 0, 1.67, 0.02, 10, 7);
    person = new T.Mesh(q.build(), G.city.T.kit);
    const h = new G.G(); h.set('#d94f3a', 0, 0.8); h.cyl(0.055, 0.06, 0.4, 7, 0, 0, 0); h.set('#e0b08a'); h.sphere(0.07, 0, 0.45, 0, 7, 6);
    const arm = new T.Mesh(h.build(), G.city.T.kit); arm.position.set(-0.25, 1.36, 0); arm.rotation.x = 0; arm.rotation.z = 0.35; person.add(arm); person.visible = false; G.scene.add(person);
    // KAMAZ ustidagi qutilar
    const k = new G.G(), cols = ['#a9743c', '#c08a4a', '#8d5f30']; for (let i = 0; i < 6; i++) { k.set(cols[i % 3], 0, 0.8); k.box(0.92, 0.72, 0.98, i % 2 ? 0.5 : -0.5, 1.5, 0.35 + (i >> 1) * 1.12); k.set('#e8d9b0', 0, 0.8); k.box(0.94, 0.08, 0.2, i % 2 ? 0.5 : -0.5, 2.17, 0.35 + (i >> 1) * 1.12); }
    crates = new T.Mesh(k.build(), G.city.T.kit); crates.position.y = 0.3; crates.visible = false;
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT' || app.kino || app.ui) return;
      const eat = () => { e.stopImmediatePropagation(); e.preventDefault(); };
      if (D) {
        if (D.over && e.code === 'Enter' && !D.room) { eat(); end('yana'); } else if (e.code === 'KeyX' || (D.over && e.code === 'Escape')) { eat(); leave(); } else if (['KeyR', 'KeyB', 'KeyJ', 'KeyY', 'KeyQ', 'KeyI', 'KeyG', 'KeyU', 'KeyE', 'KeyO', 'Home', 'Tab', 'KeyP'].includes(e.code)) eat();
        return;
      }
      if (next && e.code === 'Enter' && !e.repeat) { eat(); more(true); }
    }, true);
  }

  addEventListener('shuto', () => {
    G = N.g; app = N.app; race = N.race; player = N.player;
    build();
    N.on('keyin', (dt) => { work(dt); derby(dt); });
    N.on('kadr', () => { if (D && (N.hp <= 0 || D.go > 0.6)) Object.assign(G.inp, { gas: 0, brake: N.hp <= 0 ? 0.5 : 1, steer: 0, drift: false }); });
    N.on('kamera', () => { // maydon ichida kamera tribunaga kirib ketmasin
      if (!D) return;
      const c = G.cam, p = player(), x = c.position.x - A.x, z = c.position.z - A.z, d = hypot(x / 26, z / 20);
      if (d > 1) { c.position.x = A.x + x / d; c.position.z = A.z + z / d; c.position.y += min(3.4, (d - 1) * 9); }
      c.lookAt(p.x, 1.3 + A.y, p.z);
    });
    N.on('urildi', (h) => { if (job?.got && h > 0.2) { hits += 1; box.classList.remove('zarb'); void box.offsetWidth; box.classList.add('zarb'); } });
    N.on('poyga', () => { if (D && !D.room) leave(); });
    N.api('/api/neon/odamlar').catch(() => {});
    // Tashlab ketilgan ish (sahifa yangilangan bo'lsa) davom etadi
    setTimeout(async () => { try { await N.sync(); const d = await N.api('/api/neon/ish/bor', {}); if (d.job) { take(d.job); if (d.job.kind === 'yuk') toKamaz(); } } catch { /* keyinroq */ } }, 2500);
    N.ishlar = { begin, solo, leave, get D() { return D; }, get job() { return job; } };
  });
})();
