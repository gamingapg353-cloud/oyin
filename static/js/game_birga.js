// Mahalla o'yini: do'stlar bilan birga — Temir Dev (boss), ulkan sandiq, bekinmachoq/quvlashmachoq, do'stni chaqirish.
// game_transport.js orqali ulanadi (c — o'sha yordamchilar to'plami).
export function initBirga(c) {
  const { THREE } = c;
  const W = () => c.world() && c.world().bg;
  const me = () => c.me();
  const near = (pt, r) => pt && me() && Math.hypot(pt.x - me().x, pt.y - me().y) < r;
  const inRect = (r, x, y, pad = 0) => r && x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
  const err = (e) => { if (!c.authErr(e)) c.toast(e.message, 'warn'); };
  const S = { bg: null, robot: null, crate: null, wave: null, hitAt: 0, inv: null, rooms: null, built: false, myKey: null, lastStun: 0 };
  const MODE = { tag: ['🏃', 'Quvlashmachoq'], hide: ['🙈', 'Bekinmachoq'] };

  // ---------------------------------------------------------------- Sahna
  function robotModel() {
    const { mat, box, cyl, mesh, glow } = c;
    const g = new THREE.Group();
    const steel = mat('#94a3b8', { metalness: 0.6, roughness: 0.35 });
    const dark = mat('#334155', { metalness: 0.5, roughness: 0.5 });
    const legs = [-1, 1].map((s) => {
      const l = new THREE.Group();
      l.add(box(46, 120, 50, dark, 0, -60, 0), box(60, 20, 80, steel, 0, -120, 10));
      l.position.set(s * 50, 130, 0);
      g.add(l);
      return l;
    });
    const body = new THREE.Group();
    body.position.y = 130;
    body.add(box(170, 150, 110, steel, 0, 80, 0), box(120, 60, 4, glow('#f97316', 0.9), 0, 90, 56));
    const head = new THREE.Group();
    head.position.y = 190;
    head.add(box(90, 70, 80, steel, 0, 0, 0));
    const eyeMat = glow('#ef4444', 2.2);
    head.add(box(22, 10, 4, eyeMat, -22, 8, 41), box(22, 10, 4, eyeMat, 22, 8, 41), cyl(3, 3, 40, dark, 0, 55, 0, 6), mesh(new THREE.SphereGeometry(8, 10, 8), glow('#facc15', 1.5), 0, 78, 0));
    body.add(head);
    const arms = [-1, 1].map((s) => {
      const a = new THREE.Group();
      a.position.set(s * 110, 140, 0);
      a.add(box(40, 120, 40, dark, 0, -60, 0), box(60, 50, 60, steel, 0, -130, 0));
      body.add(a);
      return a;
    });
    g.add(body);
    g.userData = { legs, arms, body, head, eyeMat, steel };
    return g;
  }

  function build() {
    const B = W();
    if (!B || S.built) return;
    S.built = true;
    const { mat, box, cyl, mesh, flat, placeSign, glow } = c;
    const scene = c.scene();
    const A = B.arena;
    scene.add(flat(A.w, A.h, mat('#4ade80', { roughness: 1 }), A.x + A.w / 2, A.y + A.h / 2, 0.3));
    // to'siq (panjara) chetlarda
    const fence = mat('#a16207');
    for (let x = A.x; x <= A.x + A.w; x += 100) [A.y, A.y + A.h].forEach((y) => scene.add(box(8, 30, 8, fence, x, 15, y)));
    for (let y = A.y; y <= A.y + A.h; y += 100) [A.x, A.x + A.w].forEach((x) => scene.add(box(8, 30, 8, fence, x, 15, y)));
    scene.add(placeSign("🤝 BIRGA O'YIN MAYDONI", 300, 40, '#0f766e', B.spawn.x, 90, B.spawn.y - 80));
    // Qaytish darvozasi
    const ex = B.exit;
    scene.add(mesh(new THREE.TorusGeometry(50, 6, 8, 24), glow('#22d3ee', 1.4), ex.x, 55, ex.y), placeSign('🏙️ SHAHARGA (F)', 150, 24, '#0369a1', ex.x, 120, ex.y));
    // Temir Dev maydoni
    const Bo = B.boss;
    const ring = mesh(new THREE.RingGeometry(Bo.r - 12, Bo.r, 64), glow('#f97316', 0.8), Bo.x, 0.8, Bo.y);
    ring.rotation.x = -Math.PI / 2;
    scene.add(ring, flat(Bo.r * 1.8, Bo.r * 1.8, mat('#57534e', { roughness: 1 }), Bo.x, Bo.y, 0.5));
    const robot = robotModel();
    robot.position.set(Bo.x, 0, Bo.y);
    robot.rotation.y = 0;
    scene.add(robot, placeSign('🤖 TEMIR DEV — 2–4 kishi birga (F)', 300, 32, '#9a3412', Bo.x, 40, Bo.y + Bo.r + 40));
    S.robot = robot;
    const wave = mesh(new THREE.RingGeometry(B.wave_r - 20, B.wave_r, 64), new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }), Bo.x, 1.2, Bo.y);
    wave.rotation.x = -Math.PI / 2;
    const fill = mesh(new THREE.CircleGeometry(B.wave_r, 48), new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0, depthWrite: false }), Bo.x, 1, Bo.y);
    fill.rotation.x = -Math.PI / 2;
    scene.add(wave, fill);
    S.wave = { wave, fill };
    // Bog' (bekinmachoq / quvlashmachoq)
    const P = B.play;
    scene.add(flat(P.w, P.h, mat('#15803d', { roughness: 1 }), P.x + P.w / 2, P.y + P.h / 2, 0.45));
    const wall = mat('#e7e5e4');
    const bush = mat('#166534', { roughness: 1 });
    const crateMat = mat('#b45309');
    B.covers.forEach((o) => {
      if (o.kind === 'wall') scene.add(box(o.w, o.top, o.h, wall, o.x + o.w / 2, o.top / 2, o.y + o.h / 2));
      else if (o.kind === 'bush') scene.add(mesh(new THREE.SphereGeometry(o.w * 0.62, 10, 8), bush, o.x + o.w / 2, o.top * 0.6, o.y + o.h / 2));
      else scene.add(box(o.w, o.top, o.h, crateMat, o.x + o.w / 2, o.top / 2, o.y + o.h / 2));
    });
    scene.add(placeSign('🙈 BEKINMACHOQ BOG\'I', 230, 30, '#166534', P.x + P.w / 2, 70, P.y + P.h + 30));
    // O'yin xonalari taxtasi
    const bd = B.board;
    scene.add(box(160, 90, 10, mat('#1e293b'), bd.x, 70, bd.y - 20), cyl(4, 4, 40, fence, bd.x - 60, 20, bd.y - 20, 6), cyl(4, 4, 40, fence, bd.x + 60, 20, bd.y - 20, 6));
    scene.add(placeSign("🎲 O'YIN XONALARI (F)", 190, 26, '#4338ca', bd.x, 140, bd.y - 20));
    // Ulkan sandiq yo'li
    const s0 = B.crate_start;
    const g0 = B.crate_goal;
    scene.add(flat(160, s0.y - g0.y + 200, mat('#a8a29e', { roughness: 1 }), s0.x, (s0.y + g0.y) / 2, 0.5));
    scene.add(flat(260, 160, glow('#22c55e', 0.5), g0.x, g0.y, 0.7), placeSign('🏁 SANDIQ MANZILI', 200, 28, '#15803d', g0.x, 90, g0.y - 100));
    scene.add(placeSign('📦 ULKAN SANDIQ — kamida 2 kishi itaradi', 330, 30, '#92400e', s0.x, 50, s0.y + 150));
    const crate = new THREE.Group();
    crate.add(box(110, 90, 110, mat('#92400e'), 0, 45, 0), box(116, 12, 116, mat('#facc15', { metalness: 0.5 }), 0, 70, 0), box(12, 92, 116, mat('#78350f'), 0, 46, 0));
    crate.position.set(s0.x, 0, s0.y);
    scene.add(crate);
    S.crate = crate;
    S.crateTo = { x: s0.x, y: s0.y };
    // HUD
    const card = c.el('section', 'race-card tr-race bg-card');
    card.hidden = true;
    S.cardIcon = c.el('span', 'race-card__icon', '🤖');
    const txt = c.el('div', 'race-card__text');
    S.cardTitle = c.el('strong', '', '');
    S.cardSub = c.el('small', '', '');
    S.cardBar = c.el('div', 'bg-bar');
    S.cardFill = c.el('span', '');
    S.cardBar.append(S.cardFill);
    txt.append(S.cardTitle, S.cardSub, S.cardBar);
    card.append(S.cardIcon, txt);
    document.body.append(card);
    S.card = card;
    const blind = c.el('div', 'bg-blind');
    blind.hidden = true;
    S.blindText = c.el('strong', '', '');
    blind.append(c.el('div', 'bg-blind__eyes', '🙈'), S.blindText);
    document.body.append(blind);
    S.blind = blind;
    // ?ref=KOD havolasi
    const ref = new URLSearchParams(location.search).get('ref');
    if (ref) setTimeout(() => openInvite(ref), 2500);
  }

  function solids() {
    const B = W();
    if (!B) return [];
    const Bo = B.boss;
    return [...B.covers.map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.h, top: o.top })), { x: Bo.x - 90, y: Bo.y - 60, w: 180, h: 120, top: 330 }];
  }
  const areas = () => (W() ? [W().arena] : []);

  // ---------------------------------------------------------------- Amallar
  async function post(url, body) {
    return c.api(url, { method: 'POST', body: body || {} });
  }
  async function bossJoin() {
    try {
      const d = await post('/api/game/birga/boss/join');
      S.bg = { ...(S.bg || {}), boss: d.boss };
      c.toast(d.boss.me ? "🤖 Jamoaga qo'shildingiz! Yana kamida 1 do'st kerak" : 'Jamoadan chiqdingiz', 'success');
    } catch (e) {
      err(e);
    }
  }
  async function bossHit() {
    const t = performance.now();
    if (t - S.hitAt < 420) return;
    S.hitAt = t;
    try {
      const d = await post('/api/game/birga/boss/hit');
      S.bg = { ...(S.bg || {}), boss: d.boss };
      if (d.ok) {
        c.sound().hit?.();
        S.flash = 1;
        if (d.dmg > 1) c.toast('💥 Kuchli zarba! −2', 'success');
      }
      if (d.won) c.toast(d.boss.pay ? `🏆 Temir Dev yengildi! +${c.fmt(d.boss.pay)} so'm` : '🏆 Temir Dev yengildi!', 'success');
    } catch (e) {
      err(e);
    }
  }
  async function roomCatch() {
    try {
      const d = await post('/api/game/birga/rooms/catch');
      if (d.room) S.bg = { ...(S.bg || {}), room: d.room };
      if (d.ok) c.toast(d.room.mode === 'tag' ? `🏃 ${d.caught}ni ushladingiz!` : `👀 ${d.caught}ni topdingiz!`, 'success');
      else c.toast(d.room && d.room.mode === 'tag' ? "Yetib bormadingiz — yaqinroq!" : "Bu yerda hech kim yo'q 🤔");
    } catch (e) {
      err(e);
    }
  }
  async function goArena() {
    try {
      const d = await post('/api/game/birga/go');
      c.closeSheet();
      const m = me();
      if (m.car && !c.setCar(null)) return;
      m.x = d.x;
      m.y = d.y;
      c.toast("🤝 Birga o'yin maydoniga keldingiz! Temir Dev, ulkan sandiq va bekinmachoq shu yerda", 'success');
    } catch (e) {
      err(e);
    }
  }
  async function goBack() {
    try {
      const d = await post('/api/game/birga/back');
      const m = me();
      m.x = d.x;
      m.y = d.y;
      S.bg = null;
    } catch (e) {
      err(e);
    }
  }

  function spot(car) {
    const B = W();
    const m = me();
    if (!B || !m || !inRect(B.arena, m.x, m.y, 100)) return null;
    const bg = S.bg || {};
    const room = bg.room;
    if (room && room.state === 'play') {
      const key = myKey();
      if ((room.mode === 'tag' && room.it === key) || (room.mode === 'hide' && room.seeker === key)) {
        return { kind: 'fun', d: 0, text: room.mode === 'tag' ? '🏃 Ushlash!' : '👀 Topdim!', act: roomCatch };
      }
    }
    if (car) return null;
    if (near(B.exit, 120)) return { kind: 'fun', d: 1, text: '🏙️ Shaharga qaytish', act: goBack };
    if (near(B.board, 130)) return { kind: 'fun', d: 1, text: "🎲 O'yin xonalari — bekinmachoq, quvlashmachoq", act: openRooms };
    const b = bg.boss;
    if (b && near(B.boss, B.boss.r + 60)) {
      if (b.state === 'fight' && b.me) return { kind: 'fun', d: 0, text: b.stun > 0 ? '💫 Karaxtsiz…' : '👊 Zarba berish!', act: bossHit };
      if (b.state === 'idle' || b.state === 'ready') return { kind: 'fun', d: 1, text: b.me ? "🤖 Jamoadan chiqish" : `🤖 Temir Dev jamoasiga qo'shilish (${b.team.length}/4)`, act: bossJoin };
    }
    if (bg.crate && near(bg.crate, B.crate_r) && !bg.crate.done) {
      return { kind: 'fun', d: 1, text: bg.crate.n >= 2 ? `📦 Itaryapsiz! (${bg.crate.n} kishi)` : "📦 Sandiq og'ir — do'stingizni chaqiring", act: () => c.toast("Sandiq yonida birga turing — 2 kishi va undan ko'p bo'lsa o'zi yuradi 💪") };
    }
    return null;
  }

  const myKey = () => me() && me().key;

  // ---------------------------------------------------------------- Sheet
  function openRooms() { c.openSheet({ kind: 'trx-bgrooms', v: 0 }); loadRooms(); }
  function openInvite(code) { c.openSheet({ kind: 'trx-bginvite', v: 0, code: code || '' }); loadInvite(); }
  function openHub() { c.openSheet({ kind: 'trx-bg', v: 0 }); }
  async function loadRooms() {
    try {
      S.rooms = await c.api('/api/game/birga/rooms');
      c.renderSheet();
    } catch (e) {
      err(e);
    }
  }
  async function loadInvite() {
    try {
      S.inv = await c.api('/api/game/birga/invite');
      c.renderSheet();
    } catch (e) {
      err(e);
    }
  }
  function btn(text, cls, fn) {
    const b = c.el('button', `btn ${cls}`, text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }

  function sheet(body, st) {
    const { el } = c;
    if (st.kind === 'trx-bg') {
      c.setHead('users', "Do'stlar bilan o'ynash", 'Birga yengish, bekinish, quvlashish 🤝');
      const list = el('div', 'bg-hub');
      [['🤖', 'Temir Dev', '2–4 kishi birga yengadigan ulkan robot'],
        ['📦', 'Ulkan sandiq', "Kamida 2 kishi birga itaradi"],
        ['🙈', 'Bekinmachoq', '2–8 kishi, bog\'da bekinish'],
        ['🏃', 'Quvlashmachoq', '2–8 kishi, kim ushlanmaydi']].forEach(([i, t, s]) => {
        const row = el('div', 'bg-hub__row');
        row.append(el('span', 'bg-hub__icon', i), el('div', '', ''));
        row.lastChild.append(el('strong', '', t), el('small', '', s));
        list.append(row);
      });
      body.append(list, btn("🤝 Birga o'yin maydoniga borish (bepul)", 'btn--primary btn--block', goArena),
        btn("🎁 Do'stni chaqirish (taklif kodi)", 'btn--ghost btn--block', () => openInvite()));
      body.append(el('p', 'sheet-note', "Hech narsa majburiy emas — xohlaganingizcha o'ynang. Sovrinlar kuniga bir necha marta beriladi."));
      return;
    }
    if (st.kind === 'trx-bginvite') {
      c.setHead('gift', "Do'stni chaqirish", "Do'stingiz kodingizni kiritib 10 daqiqa o'ynasa — ikkalangizga sovg'a");
      const d = S.inv;
      if (!d) return;
      const link = `${location.origin}/game?ref=${d.code}`;
      const box = el('div', 'bg-code');
      box.append(el('small', '', 'Sizning kodingiz'), el('strong', 'bg-code__code', d.code));
      const copy = btn('📋 Havolani nusxalash', 'btn--primary btn--block', async () => {
        try {
          await navigator.clipboard.writeText(link);
          c.toast('Havola nusxalandi — do\'stingizga yuboring', 'success');
        } catch {
          c.toast(link);
        }
      });
      body.append(box, el('p', 'sheet-note', link), copy);
      body.append(el('p', 'sheet-note', `Sovg'a: ikkalangizga ${c.fmt(d.pay)} so'mdan. Kuniga ko'pi bilan ${d.day_limit} do'st (bugun: ${d.today}).`));
      if (d.friends.length) {
        const fl = el('div', 'bg-friends');
        d.friends.forEach((f) => fl.append(el('div', 'bg-friends__row', `${f.paid ? '✅' : '⏳'} ${f.name} — ${f.paid ? "sovg'a berildi" : `${f.min}/${d.minutes} daqiqa`}`)));
        body.append(el('h4', '', 'Taklif qilganlaringiz'), fl);
      }
      if (d.used) {
        body.append(el('p', 'sheet-note', `Sizni ${d.used.name} taklif qilgan: ${d.used.paid ? "sovg'a olindi ✅" : `${d.used.min}/${d.minutes} daqiqa o'ynadingiz`}`));
      } else if (d.can_use) {
        const row = el('form', 'bg-use');
        const inp = el('input', 'input');
        inp.placeholder = "Do'stingiz kodi";
        inp.maxLength = 8;
        inp.value = st.code || '';
        inp.autocapitalize = 'characters';
        const go = el('button', 'btn btn--primary', 'Kiritish');
        go.type = 'submit';
        row.append(inp, go);
        row.addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            S.inv = await post('/api/game/birga/invite/use', { code: inp.value });
            c.toast("🤝 Kod qabul qilindi! 10 daqiqa o'ynang — ikkalangizga sovg'a", 'success');
            c.renderSheet();
          } catch (ex) {
            err(ex);
          }
        });
        body.append(el('h4', '', "Do'stingiz kodi bormi?"), row);
      }
      return;
    }
    if (st.kind === 'trx-bgrooms') {
      c.setHead('users', "O'yin xonalari", 'Bekinmachoq va quvlashmachoq — 2–8 kishi');
      const d = S.rooms;
      if (!d) return;
      const mine = d.room;
      if (mine) {
        const [i, t] = MODE[mine.mode];
        const box = el('div', 'bg-room');
        box.append(el('strong', '', `${i} ${t} · ${mine.members.length}/${d.max}`));
        const ul = el('div', 'bg-friends');
        mine.members.forEach((m) => ul.append(el('div', 'bg-friends__row', `${m.key === mine.host ? '👑 ' : ''}${m.name}`)));
        box.append(ul);
        body.append(box);
        if (mine.state === 'lobby' && mine.me_host) body.append(btn(mine.members.length >= 2 ? "▶️ O'yinni boshlash" : "Do'stlar kutilmoqda… (kamida 2)", 'btn--primary btn--block', startRoom));
        else if (mine.state === 'lobby') body.append(el('p', 'sheet-note', 'Xona egasi boshlashini kuting…'));
        body.append(btn('Xonadan chiqish', 'btn--ghost btn--block', leaveRoom));
        return;
      }
      body.append(btn('🏃 Quvlashmachoq xonasi ochish', 'btn--primary btn--block', () => newRoom('tag')),
        btn('🙈 Bekinmachoq xonasi ochish', 'btn--primary btn--block', () => newRoom('hide')));
      if (!d.rooms.length) body.append(el('p', 'sheet-note', "Hozircha xona yo'q — o'zingiz oching va do'stlaringizni chaqiring!"));
      d.rooms.forEach((r) => {
        const [i, t] = MODE[r.mode];
        const row = el('div', 'bg-room bg-room--row');
        row.append(el('span', '', `${i} ${t} — ${r.host} (${r.n}/${d.max})${r.state !== 'lobby' ? " · o'yin ketyapti" : ''}`));
        if (r.state === 'lobby') row.append(btn("Qo'shilish", 'btn--ghost', () => joinRoom(r.id)));
        body.append(row);
      });
      body.append(el('p', 'sheet-note', "Quvlashmachoq: quvlovchi F bilan ushlaydi, ushlangan quvlovchi bo'ladi. Kim eng kam quvlovchi bo'lsa — g'olib. Bekinmachoq: qidiruvchi 20 soniya ko'zini yumadi, keyin F bilan topadi."));
    }
  }
  async function newRoom(mode) {
    try {
      await post('/api/game/birga/rooms', { mode });
      loadRooms();
    } catch (e) {
      err(e);
    }
  }
  async function joinRoom(id) {
    try {
      await post(`/api/game/birga/rooms/${id}/join`);
      loadRooms();
    } catch (e) {
      err(e);
    }
  }
  async function leaveRoom() {
    try {
      await post('/api/game/birga/rooms/leave');
      loadRooms();
    } catch (e) {
      err(e);
    }
  }
  async function startRoom() {
    try {
      await post('/api/game/birga/rooms/start');
      c.closeSheet();
    } catch (e) {
      err(e);
    }
  }

  // ---------------------------------------------------------------- Sync va kadr
  function sync(data) {
    (data.bg_msg || []).forEach((t) => c.toast(t, 'success'));
    const prev = S.bg;
    S.bg = data.bg || null;
    if (!S.bg) return;
    const b = S.bg.boss;
    if (b && b.stun > 0 && (!prev || !prev.boss || !(prev.boss.stun > 0))) c.toast('💫 Zarba to\'lqini sizni karaxt qildi! Qizil doiradan uzoqroq turing', 'warn');
    const r = S.bg.room;
    const pr = prev && prev.room;
    if (r && pr && r.state !== pr.state) {
      if (r.state === 'play' && r.mode === 'hide') c.toast(isMe(r.seeker) ? '👀 Endi qidiring! (F — topish)' : '🤫 Qidiruvchi ko\'zini ochdi!', 'success');
      if (r.state === 'end') {
        const names = r.members.filter((m) => r.winners.includes(m.key)).map((m) => m.name).join(', ');
        c.toast(`🏆 G'olib: ${names || "yo'q"}${r.pay ? ` · +${c.fmt(r.pay)} so'm` : ''}`, 'success');
      }
    }
    if (r && (!pr || pr.state === 'lobby') && r.state !== 'lobby' && r.state !== 'end') {
      c.closeSheet();
      if (r.mode === 'tag') c.toast(isMe(r.it) ? '🏃 Siz quvlovchisiz! Do\'stlaringizni ushlang (F)' : '🏃 Qoching! Quvlovchi: ' + nameOf(r, r.it), 'success');
      else c.toast(isMe(r.seeker) ? '🙈 Siz qidiruvchisiz — 20 soniya kuting' : '🤫 Bekining! Qidiruvchi: ' + nameOf(r, r.seeker), 'success');
    }
  }
  const nameOf = (r, k) => (r.members.find((m) => m.key === k) || {}).name || '?';
  const isMe = (key) => Boolean(key) && key === myKey();

  function frame(dt) {
    const B = W();
    if (!B || !S.robot) return;
    const t = performance.now() / 1000;
    const bg = S.bg;
    const u = S.robot.userData;
    const b = bg && bg.boss;
    const fight = b && b.state === 'fight';
    const sp = fight ? 4 : 1.2;
    u.legs[0].rotation.x = Math.sin(t * sp) * (fight ? 0.25 : 0.05);
    u.legs[1].rotation.x = -Math.sin(t * sp) * (fight ? 0.25 : 0.05);
    u.arms.forEach((a, i) => { a.rotation.x = Math.sin(t * sp * 1.3 + i * Math.PI) * (fight ? 0.9 : 0.15); });
    u.head.rotation.y = Math.sin(t * 0.7) * 0.5;
    S.robot.visible = !(b && b.state === 'won');
    S.flash = Math.max(0, (S.flash || 0) - dt * 4);
    u.steel.emissive && u.steel.emissive.setRGB(S.flash, S.flash * 0.3, 0);
    // zarba to'lqini ogohlantirishi
    const wv = S.wave;
    if (fight && b.wave !== null && b.wave < 2.2) {
      const k = 1 - Math.max(0, b.wave) / 2.2;
      wv.fill.material.opacity = 0.12 + 0.25 * k * (0.6 + 0.4 * Math.sin(t * 20));
      wv.wave.material.opacity = 0.9;
    } else {
      wv.fill.material.opacity = 0;
      wv.wave.material.opacity = fight ? 0.35 : 0;
    }
    if (b && fight) b.wave -= dt;
    // sandiq
    if (bg && bg.crate) {
      S.crate.position.x += (bg.crate.x - S.crate.position.x) * Math.min(1, dt * 4);
      S.crate.position.z += (bg.crate.y - S.crate.position.z) * Math.min(1, dt * 4);
    }
    updateCard(dt);
  }

  function updateCard(dt) {
    const bg = S.bg;
    const room = bg && bg.room;
    const b = bg && bg.boss;
    let show = false;
    if (room && room.state !== 'lobby') {
      show = true;
      const [i, t] = MODE[room.mode];
      S.cardIcon.textContent = i;
      if (room.left !== null) room.left = Math.max(0, room.left - dt);
      const secs = room.left !== null ? Math.ceil(room.left) : 0;
      if (room.state === 'end') {
        S.cardTitle.textContent = `${t}: tugadi`;
        S.cardSub.textContent = `G'olib: ${room.members.filter((m) => room.winners.includes(m.key)).map((m) => m.name).join(', ') || "yo'q"}`;
      } else if (room.mode === 'tag') {
        S.cardTitle.textContent = `${t} · ${secs} s`;
        S.cardSub.textContent = isMe(room.it) ? '🔴 Siz quvlovchisiz — F bilan ushlang!' : `Quvlovchi: ${nameOf(room, room.it)} — qoching!`;
      } else {
        const left = room.members.filter((m) => m.key !== room.seeker && !m.out).length;
        S.cardTitle.textContent = room.state === 'hide' ? `${t} · bekining! ${secs} s` : `${t} · ${secs} s · qoldi ${left}`;
        S.cardSub.textContent = isMe(room.seeker) ? (room.state === 'hide' ? "Ko'zingizni yuming…" : '👀 Qidiring — F bilan toping') : `Qidiruvchi: ${nameOf(room, room.seeker)}`;
      }
      S.cardBar.hidden = true;
    } else if (b && b.me && b.state !== 'idle') {
      show = true;
      S.cardIcon.textContent = '🤖';
      S.cardBar.hidden = b.state !== 'fight';
      if (b.state === 'ready') {
        S.cardTitle.textContent = `Temir Dev: jang ${Math.ceil(b.start || 0)} s dan keyin`;
        S.cardSub.textContent = `Jamoa: ${b.team.map((m) => m.name).join(', ')}`;
      } else if (b.state === 'fight') {
        S.cardTitle.textContent = `Temir Dev ❤️ ${b.hp}/${b.max} · ${Math.ceil(b.left || 0)} s`;
        S.cardSub.textContent = b.stun > 0 ? '💫 Karaxtsiz…' : (b.wave !== null && b.wave < 2.2 ? "⚠️ Zarba to'lqini! Qizil doiradan chiqing!" : 'F — zarba berish 👊');
        S.cardFill.style.width = `${(b.hp / Math.max(1, b.max)) * 100}%`;
        if (b.stun > 0) b.stun -= dt;
      } else {
        S.cardTitle.textContent = b.state === 'won' ? '🏆 Temir Dev yengildi!' : '⏰ Vaqt tugadi — yana urinib ko\'ring';
        S.cardSub.textContent = b.pay ? `+${c.fmt(b.pay)} so'm` : '';
      }
    }
    S.card.hidden = !show;
    const blind = room && room.mode === 'hide' && room.state === 'hide' && isMe(room.seeker);
    S.blind.hidden = !blind;
    if (blind) S.blindText.textContent = `Ko'zingizni yuming… ${Math.ceil(room.left || 0)}`;
  }

  // Bekinmachoqda qidiruvchi bekinganlarning ismini ko'rmaydi; quvlashmachoqda quvlovchi qizil
  function rig(r, p) {
    const room = S.bg && S.bg.room;
    if (!r.label || r.isMe || !p || !p.key) return;
    const hideName = room && room.mode === 'hide' && room.state !== 'lobby' && room.state !== 'end' && isMe(room.seeker)
      && room.members.some((m) => m.key === p.key);
    r.label.visible = !hideName;
    const it = room && room.mode === 'tag' && room.state === 'play' && room.it === p.key;
    if (it && !r.bgIt) {
      r.bgIt = c.mesh(new THREE.ConeGeometry(10, 18, 8), c.glow('#ef4444', 2), 0, 75, 0);
      r.bgIt.rotation.x = Math.PI;
      r.root.add(r.bgIt);
    }
    if (r.bgIt) r.bgIt.visible = Boolean(it);
  }

  function tiles(tile) {
    if (!W()) return;
    tile('users', "Do'stlar bilan", 'Temir Dev, bekinmachoq 🤝', openHub);
    tile('gift', "Do'stni chaqirish", "Kod — ikkalangizga sovg'a 🎁", () => openInvite());
  }

  return { build, solids, areas, spot, sheet, sync, frame, rig, tiles };
}
