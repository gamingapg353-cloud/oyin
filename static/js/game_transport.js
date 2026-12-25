// Mahalla — transport qo'shimchalari (py/game_transport.py bilan ishlaydi):
// metro tunnel animatsiyasi, mototsikl va sport velosiped, ko'ldagi qayiq, aeroport chipta kassasi,
// poyga treki (vaqtga, top-10), avtoservis (disk shakli) va superqahramon kiyimi (plash + 60 s uchish).
// game.js ichidan initTransport(ctx) bilan ulanadi: ctx — o'yinning kerakli funksiyalari.

import { initBirga } from 'game_birga';

export function initTransport(c) {
  const { THREE } = c;
  const S = {
    data: null, built: false, race: null, raceView: [], flight: null, heroUntil: 0, heroCdUntil: 0, heroAlt: 0,
    landing: false, hud: null, card: null, fly: null, metro: null, motos: [],
  };
  const W = () => c.world().tr;
  const bg = initBirga(c);
  const me = () => c.me();
  const near = (pt, r) => pt && Math.hypot(pt.x - me().x, pt.y - me().y) < r;
  const now = () => performance.now();
  const fmtTime = (s) => {
    const m = Math.floor(s / 60);
    const r = s - m * 60;
    return `${m}:${r < 10 ? '0' : ''}${r.toFixed(2)}`;
  };
  const err = (e) => { if (!c.authErr(e)) c.toast(e.message, 'warn'); };

  async function load() {
    try {
      applyState(await c.api('/api/game/transport'));
    } catch (e) {
      c.authErr(e);
    }
  }
  function applyState(d) {
    S.data = d;
    if (d.hero_left > 0) {
      S.heroUntil = now() + d.hero_left * 1000;
      if (!S.heroAlt) S.heroAlt = 160;
    }
    S.heroCdUntil = now() + (d.hero_cd || 0) * 1000;
    if (d.economy) c.setEconomy(d.economy);
    updateHeroBtn();
    syncItems();
  }

  // ---------------- Modellar ----------------
  function motoModel(color, kind) {
    const { mat, box, cyl, mesh, glow } = c;
    const g = new THREE.Group();
    const paint = mat(color, { metalness: 0.45, roughness: 0.3 });
    const dark = mat('#111827', { roughness: 0.8 });
    const chrome = mat('#e5e7eb', { metalness: 0.9, roughness: 0.2 });
    const small = kind === 'moped';
    const R = small ? 6.5 : 8;
    const wheels = [];
    [-17, 17].forEach((z) => {
      const spin = new THREE.Group();
      spin.position.set(0, R, z);
      const tire = mesh(new THREE.TorusGeometry(R - 1.6, small ? 1.8 : 2.6, 8, 22), dark, 0, 0, 0);
      tire.rotation.y = Math.PI / 2;
      const hub = cyl(R * 0.4, R * 0.4, 3, chrome, 0, 0, 0, 10);
      hub.rotation.z = Math.PI / 2;
      spin.add(tire, hub, box(1.2, R * 1.4, 1.2, chrome));
      g.add(spin);
      wheels.push(spin);
    });
    const fork = box(1.6, 18, 1.6, chrome, 0, R + 8, 15);
    fork.rotation.x = -0.35;
    g.add(fork, box(18, 1.6, 1.6, dark, 0, R + 18, 12));
    if (small) {
      g.add(box(9, 4, 26, paint, 0, R + 2, 0), box(8, 12, 4, paint, 0, R + 9, 12), box(8, 3, 12, dark, 0, R + 12, -8));
    } else {
      g.add(box(9, 9, 15, paint, 0, R + 11, 3), box(8, 3, 15, dark, 0, R + 13, -10), box(8, 8, 12, mat('#475569', { metalness: 0.6 }), 0, R + 3, 0));
      const pipe = cyl(1.4, 1.4, 22, chrome, 5, R, -8, 8);
      pipe.rotation.x = Math.PI / 2;
      g.add(pipe);
      if (kind === 'moto_sport') {
        const fair = box(11, 12, 12, paint, 0, R + 12, 13);
        fair.rotation.x = -0.4;
        const screen = box(9, 7, 1, mat('#93c5fd', { transparent: true, opacity: 0.6 }), 0, R + 19, 17);
        screen.rotation.x = -0.6;
        g.add(fair, screen, box(8, 4, 6, paint, 0, R + 15, -17));
      }
    }
    g.add(box(4, 3, 1, glow('#fef9c3', 1.2), 0, R + 14, 19), box(4, 2, 1, glow('#ef4444', 0.8), 0, R + 12, -19));
    g.userData = { wheels, pods: [], r: R, roof: 30 };
    return g;
  }

  function registerCars() {
    const B = c.carBuilders();
    (W().motos || []).forEach((id) => {
      if (id === 'velo_sport') B[id] = B.bike;
      else B[id] = (color) => motoModel(color, id);
    });
    if (B.heli) B.heli_mini = B.heli;
    S.motos = (W().motos || []).filter((id) => id !== 'velo_sport');
  }

  // Disk shakli (avtoservis): g'ildirak ichiga bezak qo'shamiz
  const WHEEL_LOOK = { sport: ['#9ca3af', 5, false], yulduz: ['#f8fafc', 5, true], neon: ['#22d3ee', 0, false], oltin: ['#facc15', 6, false] };
  function decorateWheels(car, style) {
    const u = car.userData;
    if (u.haqiqiy) { u.haqiqiy({ wheels: style }); return; } // haqiqiy mashina: disk o'sha shaklda yasaladi
    if (u.trWh === style || !u.wheels) return;
    (u.trDeco || []).forEach((o) => o.parent && o.parent.remove(o));
    u.trDeco = [];
    u.trWh = style;
    const look = WHEEL_LOOK[style];
    if (!look) return;
    const [color, spokes, star] = look;
    const material = style === 'neon'
      ? new THREE.MeshBasicMaterial({ color })
      : c.mat(color, { metalness: 0.85, roughness: 0.2 });
    u.wheels.forEach((spin) => {
      const rim = spin.children.find((o) => o.userData && o.userData.rim);
      if (!rim) return;
      const r = u.r || 6;
      const wd = (rim.geometry.parameters && rim.geometry.parameters.height) || 5;
      if (style === 'oltin') rim.material = material;
      [-1, 1].forEach((side) => {
        const holder = new THREE.Group();
        holder.position.x = side * (wd / 2 + 0.15);
        if (style === 'neon') {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, 0.45, 6, 24), material);
          ring.rotation.y = Math.PI / 2;
          holder.add(ring);
        }
        for (let i = 0; i < spokes; i += 1) {
          const p = new THREE.Group();
          p.rotation.x = (i / spokes) * Math.PI * 2;
          const sp = new THREE.Mesh(new THREE.BoxGeometry(0.5, r * 0.5, star ? 1.6 : 0.9), material);
          sp.position.y = r * 0.3;
          p.add(sp);
          holder.add(p);
        }
        if (star) holder.add(new THREE.Mesh(new THREE.BoxGeometry(0.6, r * 0.3, r * 0.3), material));
        spin.add(holder);
        u.trDeco.push(holder);
      });
    });
  }

  // Superqahramon plashi
  function makeCape(color) {
    const g = new THREE.Group();
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(20, 36, 1, 6), c.mat(color, { side: THREE.DoubleSide, roughness: 0.7 }));
    cloth.position.set(0, -18, 0);
    const pivot = new THREE.Group();
    pivot.position.set(0, 47, -6.2);
    pivot.add(cloth);
    const clasp = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 6), c.mat('#facc15', { metalness: 0.8, roughness: 0.3 }));
    clasp.position.set(0, 46, 6);
    g.add(pivot, clasp);
    g.userData = { pivot, color };
    return g;
  }

  // ---------------- Sahna: ko'l, trek, avtoservis, chipta kassasi ----------------
  function build() {
    const T = W();
    if (!T || S.built) return;
    S.built = true;
    registerCars();
    const { mat, box, cyl, flat, placeSign, glow } = c;
    const scene = c.scene();
    const grass = mat('#4d7c0f', { roughness: 1 });
    // Ko'l
    const L = T.lake;
    const Wt = T.water;
    scene.add(flat(L.w, L.h, grass, L.x + L.w / 2, L.y + L.h / 2, 0.1));
    const shore = new THREE.Mesh(new THREE.CircleGeometry(1, 40), mat('#d9c08c', { roughness: 1 }));
    shore.rotation.x = -Math.PI / 2;
    shore.scale.set(Wt.w / 2 + 40, Wt.h / 2 + 40, 1);
    shore.position.set(Wt.x + Wt.w / 2, 0.3, Wt.y + Wt.h / 2);
    scene.add(shore, flat(Wt.w, Wt.h, mat('#1d4ed8', { roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.9 }), Wt.x + Wt.w / 2, Wt.y + Wt.h / 2, 0.6));
    const wood = mat('#92400e', { roughness: 0.9 });
    const P = T.pier;
    scene.add(box(60, 4, 130, wood, P.x, 6, P.y + 40));
    for (let z = P.y - 20; z <= P.y + 100; z += 40) [-27, 27].forEach((dx) => scene.add(cyl(2.5, 2.5, 14, wood, P.x + dx, 4, z, 6)));
    scene.add(placeSign("⛵ KO'L — QAYIQ (F)", 170, 26, '#0369a1', P.x, 50, P.y - 40));
    // Qirg'oqdagi daraxtlar
    for (let i = 0; i < 14; i += 1) {
      const a = (i / 14) * Math.PI * 2;
      const x = Wt.x + Wt.w / 2 + Math.cos(a) * (Wt.w / 2 + 95);
      const z = Wt.y + Wt.h / 2 + Math.sin(a) * (Wt.h / 2 + 95);
      if (Math.hypot(x - P.x, z - P.y) < 140 || x > L.x + L.w - 30 || x < L.x + 30) continue;
      scene.add(cyl(4, 5, 24, mat('#6b3f1d'), x, 12, z, 6));
      const crown = new THREE.Mesh(new THREE.ConeGeometry(28, 60, 7), mat('#166534'));
      crown.position.set(x, 50, z);
      scene.add(crown);
    }
    // Poyga treki
    const R = T.track;
    const O = T.loop;
    scene.add(flat(R.w, R.h, mat('#3f6212', { roughness: 1 }), R.x + R.w / 2, R.y + R.h / 2, 0.1));
    const asphalt = mat('#374151', { roughness: 0.9 });
    const curb = mat('#ef4444', { roughness: 0.7 });
    [O.cy - O.r, O.cy + O.r].forEach((y) => {
      scene.add(flat(O.half * 2, O.w, asphalt, O.cx, y, 0.4));
      [-1, 1].forEach((s) => scene.add(flat(O.half * 2, 6, curb, O.cx, y + s * (O.w / 2 + 3), 0.45)));
    });
    [-1, 1].forEach((side) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(O.r - O.w / 2, O.r + O.w / 2, 40, 1, side > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), asphalt);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(O.cx + side * O.half, 0.4, O.cy);
      ring.receiveShadow = true;
      scene.add(ring);
    });
    // Start/marra chizig'i (shaxmat)
    const s0 = T.points[0];
    for (let i = 0; i < 10; i += 1) {
      for (let j = 0; j < 2; j += 1) {
        scene.add(flat(10, O.w / 10, mat((i + j) % 2 ? '#f8fafc' : '#111827'), s0.x - 5 + j * 10, s0.y - O.w / 2 + (i + 0.5) * (O.w / 10), 0.5));
      }
    }
    // Tribuna
    const stand = mat('#1e3a8a');
    for (let i = 0; i < 4; i += 1) scene.add(box(700, 10, 22, i % 2 ? stand : mat('#2563eb'), O.cx, 5 + i * 10, O.cy - O.r - O.w / 2 - 50 - i * 22));
    scene.add(placeSign('🏁 POYGA TREKI', 220, 34, '#b91c1c', O.cx, 95, O.cy - O.r - O.w / 2 - 140));
    // Nazorat nuqtalari (darvozalar)
    S.raceView = T.points.map((p, i) => {
      const g = new THREE.Group();
      const vertical = i === 2 || i === 5;   // burilish cho'qqisi
      const poleMat = mat('#e5e7eb');
      const bannerMat = glow(i === 0 ? '#facc15' : '#22c55e', 0.4);
      const span = O.w + 30;
      [-1, 1].forEach((s) => g.add(cyl(2.5, 2.5, 60, poleMat, vertical ? s * span / 2 : 0, 30, vertical ? 0 : s * span / 2, 6)));
      g.add(vertical ? box(span, 12, 3, bannerMat, 0, 58, 0) : box(3, 12, span, bannerMat, 0, 58, 0));
      g.position.set(p.x, 0, p.y);
      scene.add(g);
      g.userData.banner = bannerMat;
      return g;
    });
    scene.add(placeSign(i0text(), 150, 24, '#111827', s0.x, 85, s0.y - O.w / 2 - 20));
    // Avtoservis
    const Sv = T.service;
    const shell = mat('#334155', { roughness: 0.6 });
    scene.add(box(Sv.w, 80, Sv.h, shell, Sv.x + Sv.w / 2, 40, Sv.y + Sv.h / 2));
    scene.add(box(Sv.w * 0.7, 58, 2, mat('#0f172a'), Sv.x + Sv.w / 2, 29, Sv.y + Sv.h + 1));
    for (let y = 8; y < 58; y += 9) scene.add(box(Sv.w * 0.7, 1.2, 2.4, mat('#64748b'), Sv.x + Sv.w / 2, y, Sv.y + Sv.h + 1.6));
    scene.add(placeSign('🔧 AVTOSERVIS', 170, 28, '#ea580c', Sv.x + Sv.w / 2, 98, Sv.y + Sv.h + 2));
    const ringMat = new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.6 });
    const spotRing = new THREE.Mesh(new THREE.RingGeometry(40, 48, 32), ringMat);
    spotRing.rotation.x = -Math.PI / 2;
    spotRing.position.set(Sv.door.x, 0.7, Sv.door.y);
    scene.add(spotRing);
    // Aeroport: chipta kassasi
    const K = T.kiosk;
    scene.add(box(80, 50, 40, mat('#0ea5e9'), K.x, 25, K.y - 50), box(70, 8, 46, mat('#f8fafc'), K.x, 54, K.y - 50));
    scene.add(box(50, 22, 1, mat('#bae6fd', { transparent: true, opacity: 0.7 }), K.x, 32, K.y - 29.5));
    scene.add(placeSign('🎫 CHIPTA KASSASI', 150, 24, '#0369a1', K.x, 78, K.y - 50));
    const kRing = new THREE.Mesh(new THREE.RingGeometry(30, 36, 32), new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.6 }));
    kRing.rotation.x = -Math.PI / 2;
    kRing.position.set(K.x, 0.7, K.y);
    scene.add(kRing);
    buildHud();
    build2();
    bg.build();
    load();
  }
  function i0text() { return 'START / MARRA'; }

  function solids() {
    const T = W();
    if (!T) return [];
    const K = T.kiosk;
    const Sv = T.service;
    const O = T.loop;
    const stand = { x: O.cx - 350, y: O.cy - O.r - O.w / 2 - 50 - 3 * 22 - 11, w: 700, h: 88, top: 40 };
    return [{ x: Sv.x, y: Sv.y, w: Sv.w, h: Sv.h, top: 80 }, { x: K.x - 40, y: K.y - 70, w: 80, h: 40, top: 58 }, stand, ...bg.solids()];
  }
  function areas() {
    const T = c.world() && W();
    return T ? [T.lake, T.track, ...(T.sky1 ? [T.sky1, T.bridge, T.sky2] : []), ...bg.areas()] : [];
  }
  function boatAreas() {
    const T = W();
    if (!T || !me().boat) return null;
    const sa = subAreas();
    if (sa) return sa;
    const Wt = T.water;
    return me().x >= Wt.x - 30 && me().x <= Wt.x + Wt.w + 30 && me().y >= Wt.y - 30 && me().y <= Wt.y + Wt.h + 30 ? [Wt] : null;
  }

  // ---------------- HUD: poyga kartasi, superqahramon tugmasi, uchish oynalari ----------------
  function buildHud() {
    const { el } = c;
    const card = el('section', 'race-card tr-race');
    card.hidden = true;
    card.setAttribute('aria-live', 'polite');
    const txt = el('div', 'race-card__text');
    S.cardTitle = el('strong', '', '');
    S.cardSub = el('small', '', '');
    txt.append(S.cardTitle, S.cardSub);
    const quit = el('button', 'btn btn--ghost race-card__quit', 'Chiqish');
    quit.type = 'button';
    quit.addEventListener('click', quitRace);
    card.append(el('span', 'race-card__icon', '🏁'), txt, quit);
    document.body.append(card);
    S.card = card;

    const btn = el('button', 'action-btn tr-hero-btn');
    btn.type = 'button';
    btn.hidden = true;
    S.heroLabel = el('span', '', 'Uchish');
    const kbd = el('kbd', '', 'U');
    btn.append('🦸', S.heroLabel, kbd);
    btn.addEventListener('click', heroBtn);
    const bar = document.querySelector('.hud-actions');
    if (bar) bar.insertBefore(btn, document.getElementById('btn-menu'));
    S.hud = btn;
    window.addEventListener('keydown', (e) => {
      if (e.repeat || c.sheetState() || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select')) return;
      if (e.code === 'KeyU' || (e.key || '').toLowerCase() === 'u' || e.key === 'г') heroBtn();
    });

    const fly = el('div', 'tr-fly');
    fly.hidden = true;
    fly.innerHTML = '<div class="tr-fly__clouds"></div><div class="tr-fly__plane">✈️</div>';
    S.flyTitle = el('strong', 'tr-fly__title', '');
    const barEl = el('div', 'tr-fly__bar');
    S.flyFill = el('span', '');
    barEl.append(S.flyFill);
    fly.append(S.flyTitle, barEl);
    document.body.append(fly);
    S.fly = fly;

    const metro = el('div', 'tr-metro');
    metro.hidden = true;
    metro.innerHTML = '<div class="tr-metro__lights"></div><div class="tr-metro__train">🚇</div>';
    S.metroTitle = el('strong', 'tr-metro__title', '');
    metro.append(S.metroTitle);
    document.body.append(metro);
    S.metro = metro;
  }

  const heroOn = () => now() < S.heroUntil;
  function updateHeroBtn() {
    if (!S.hud) return;
    const d = S.data;
    const m = me();
    S.hud.hidden = !(d && d.hero) || Boolean(m && (m.car || m.boat || m.seat));
    if (S.hud.hidden) return;
    const t = now();
    if (heroOn()) S.heroLabel.textContent = `Uchyapsiz ${Math.ceil((S.heroUntil - t) / 1000)}s`;
    else if (t < S.heroCdUntil) S.heroLabel.textContent = `Kuch ${Math.ceil((S.heroCdUntil - t) / 1000)}s`;
    else S.heroLabel.textContent = 'Uchish';
    S.hud.classList.toggle('is-on', heroOn());
  }

  async function heroBtn() {
    const m = me();
    if (!m || !S.data || !S.data.hero) return;
    if (heroOn()) {
      S.heroAlt = Math.min(700, S.heroAlt + 140); // uchayotganda — yanada yuqoriga
      return;
    }
    if (m.car || m.boat) { c.toast('Avval mashinadan tushing', 'warn'); return; }
    try {
      const d = await c.api('/api/game/transport/hero/fly', { method: 'POST' });
      S.heroAlt = 180;
      applyState(d);
      m.dance = false;
      c.sound().whoosh(true);
      c.toast(`🦸 Superqahramon! ${d.hero_left | 0} soniya uchasiz. Probel / U — yuqoriga, o'zi asta pastlaydi`, 'success');
    } catch (e) {
      err(e);
    }
  }

  // Uchish fizikasi (game.js step ichidan): true — balandlikni shu yerda boshqardik
  function hero(dt, car) {
    const m = me();
    if (car || m.seat) {
      if (heroOn()) S.heroUntil = now();
      return false;
    }
    if (heroOn()) {
      S.heroAlt = Math.max(70, S.heroAlt - 22 * dt);
      const rate = S.heroAlt > m.h ? 320 : 160;
      m.h = m.h < S.heroAlt ? Math.min(S.heroAlt, m.h + rate * dt) : Math.max(S.heroAlt, m.h - rate * dt);
      m.vh = 0;
      m.para = false;
      S.landing = true;
      return true;
    }
    if (S.landing && m.h > 0) {
      const floor = c.topUnder(m.x, m.y, 10);
      m.h = Math.max(floor, m.h - 140 * dt);
      m.vh = 0;
      if (m.h <= floor + 0.5) {
        S.landing = false;
        if (floor > 0) m.roofT = true;
        c.toast('Qo\'ndingiz 🦸', 'success');
      }
      return true;
    }
    S.landing = false;
    return false;
  }
  const speedK = (car) => (!car && heroOn() ? 1.6 : 1);
  function jump() {
    if (S2.sub && me().boat) {
      S2.dive = S2.dive > 0.5 ? 0 : 1;
      c.toast(S2.dive ? "🫧 Sho'ng'iyapmiz…" : '⬆️ Yuzaga chiqyapmiz', 'success');
      return true;
    }
    if (!heroOn() || me().car) return false;
    S.heroAlt = Math.min(700, S.heroAlt + 140);
    return true;
  }

  // ---------------- O'yinchilar: plash, disk, mototsiklda o'tirish ----------------
  function rig(r, p) {
    const isMe = r.isMe;
    const capeColor = isMe ? (S.data && S.data.hero && S.data.cape_on !== false ? S.data.cape : null) : (p.ex && p.ex.cape) || null;
    const showCape = capeColor && (!p.car || !r.car);
    if (showCape) {
      if (!r.trCape || r.trCape.userData.color !== capeColor) {
        if (r.trCape) r.root.remove(r.trCape);
        r.trCape = makeCape(capeColor);
        r.root.add(r.trCape);
      }
      r.trCape.visible = r.human.visible;
      r.trCape.rotation.y = r.heading;
      r.trCape.position.y = r.human.position.y;
      const flying = (p.h || 0) > 30;
      const t = now() / 1000;
      const moving = isMe ? me().moving : r.trLast && Math.hypot(p.x - r.trLast.x, p.y - r.trLast.y) > 0.5;
      r.trCape.userData.pivot.rotation.x = -(flying ? 1.1 : moving ? 0.55 : 0.12) - Math.sin(t * (moving ? 12 : 3)) * (moving ? 0.12 : 0.04);
      if (flying && !p.car) {
        // Uchish pozasi: oldinga engashgan, qo'llar oldinga cho'zilgan
        const { armL, armR, legL, legR } = r.human.userData;
        r.human.rotation.x = moving ? 1.15 : 0.25;
        r.trCape.rotation.x = r.human.rotation.x;
        armL.rotation.x = -3.0;
        armR.rotation.x = moving ? -3.0 : -0.4;
        armL.rotation.z = 0;
        armR.rotation.z = 0;
        legL.rotation.x = 0.1;
        legR.rotation.x = -0.1;
      } else r.trCape.rotation.x = 0;
    } else if (r.trCape) {
      r.root.remove(r.trCape);
      r.trCape = null;
    }
    r.trLast = { x: p.x, y: p.y };
    // Disk shakli
    if (r.car && p.car) {
      const wh = isMe ? (S.data && S.data.wheels) || {} : (p.ex && p.ex.wh) || {};
      decorateWheels(r.car, wh[p.car] || null);
    }
    // Mototsiklda: oyoqlar pedalda emas, qo'llar rulda
    if (r.trTilt && !(r.car && S.motos.includes(p.car))) {
      r.trTilt = false;
      r.human.rotation.x = 0;
    }
    if (r.car && S.motos.includes(p.car)) {
      r.trTilt = true;
      const { legL, legR, armL, armR } = r.human.userData;
      legL.rotation.x = -1.2;
      legR.rotation.x = -1.2;
      armL.rotation.x = -1.3;
      armR.rotation.x = -1.3;
      r.human.position.y = p.car === 'moped' ? 7 : 10;
      r.human.rotation.x = p.car === 'moto_sport' ? 0.35 : 0.1;
    }
    rig2(r, p);
    bg.rig(r, p);
  }

  // ---------------- Yaqin joylar (F) ----------------
  function spot(car) {
    const T = W();
    const m = me();
    if (!T || !m) return null;
    const sb = bg.spot(car);
    if (sb) return sb;
    const s2 = spot2(car);
    if (s2) return s2;
    // Ko'l: qayiq
    if (!car && (m.boat ? near(T.pier, 230) && boatAreas() : near(T.pier, 110))) {
      return { kind: 'fun', d: 1, text: m.boat ? "Qirg'oqqa chiqish" : "Ko'lda qayiq ⛵ (bepul)", act: toggleLakeBoat };
    }
    if (S.race) return null;
    const s0 = T.points[0];
    if (car && near(s0, 190)) {
      return { kind: 'fun', d: 1, text: `🏁 Poyga treki — vaqtga (${T.laps} aylana)`, act: openTrack };
    }
    if (!car && near(s0, 130)) return { kind: 'fun', d: 1, text: '🏁 Trek rekordlari (boshlash uchun mashinada keling)', act: openTrack };
    if (near(T.service.door, car ? 170 : 110)) return { kind: 'fun', d: 1, text: '🔧 Avtoservis — disk, rang, neon', act: openService };
    if (!car && near(T.kiosk, 110)) return { kind: 'fun', d: 1, text: '🎫 Chipta kassasi — boshqa joyga uchish', act: openTickets };
    return null;
  }

  function toggleLakeBoat() {
    const T = W();
    const m = me();
    if (m.boat) {
      m.boat = false;
      m.x = T.pier.x;
      m.y = T.pier.y - 40;
      c.toast("Qirg'oqqa chiqdingiz");
      return;
    }
    if (m.car && !c.setCar(null)) return;
    m.boat = true;
    m.dance = false;
    m.x = T.pier.x;
    m.y = T.water.y + 130;
    c.toast("Qayiqdasiz! ⛵ Ko'lda suzing. Iskala yonida F — qirg'oqqa chiqish", 'success');
  }

  // ---------------- Oynalar ----------------
  function openTrack() { c.openSheet({ kind: 'trx-track', v: 0 }); load().then(() => c.renderSheet()); }
  function openService() { c.openSheet({ kind: 'trx-service', v: 0, car: me().car || null }); load().then(() => c.renderSheet()); }
  function openTickets() { c.openSheet({ kind: 'trx-ticket', v: 0 }); }
  function openHero() { c.openSheet({ kind: 'trx-hero', v: 0 }); load().then(() => c.renderSheet()); }

  function sheet(body, st) {
    const { el } = c;
    const d = S.data;
    if (st.kind.startsWith('trx-bg')) { bg.sheet(body, st); return; }
    if (st.kind === 'trx-ticket') {
      c.setHead('plane', 'Chipta kassasi', "Samolyotda boshqa joyga uching ✈️");
      if (!d) { load().then(() => c.renderSheet()); return; }
      const list = el('div', 'tr-tickets');
      d.tickets.forEach((t) => {
        list.append(c.priceButton(t.name, t.price, () => buyTicket(t)));
      });
      body.append(list, el('p', 'sheet-note', "Uchish 4 soniya davom etadi. Qaytish uchun — o'sha yerdagi metro yoki aeroportdan."));
      return;
    }
    if (st.kind === 'trx-track') {
      c.setHead('trophy', 'Poyga treki', `${W().laps} aylana, vaqtga · eng yaxshi 10 ta`);
      if (!d) return;
      body.append(el('p', 'sheet-note', d.pb ? `Sizning rekordingiz: ${fmtTime(d.pb)}` : "Sizda hali rekord yo'q — birinchi bo'ling!"));
      if (me().car) {
        const go = c.actionBtn('trophy', 'Boshlash! 🏁', startRace);
        go.classList.add('btn--block');
        body.append(go);
      } else body.append(el('p', 'sheet-note', 'Boshlash uchun mashina yoki mototsiklda keling (E).'));
      const ol = el('ol', 'tr-top');
      if (!d.top.length) ol.append(el('li', '', 'Hali hech kim yugurmadi'));
      d.top.forEach((r, i) => ol.append(el('li', i === 0 ? 'is-first' : '', `${r.name} — ${fmtTime(r.best)} · ${r.car}`)));
      body.append(el('strong', '', '🏆 Eng tezlar'), ol,
        el('p', 'sheet-note', `Har marra — 2 000 so'm (kuniga 5 marta), rekordni yangilasangiz +3 000 so'm.`));
      return;
    }
    if (st.kind === 'trx-service') {
      c.setHead('hammer', 'Avtoservis', 'Disk shakli — hamma ko\'radi');
      if (!d) return;
      const cars = (c.economy().cars || []).filter((id) => {
        const info = c.cars()[id];
        return info && !['bike', 'skate', 'horse', 'carpet', 'plane'].includes(info.style);
      });
      if (!cars.length) {
        body.append(el('p', 'sheet-note', "Sizda disk qo'yiladigan mashina yo'q — avval Avtosalondan oling."));
        return;
      }
      if (!st.car || !cars.includes(st.car)) st.car = cars[0];
      const chips = el('div', 'garage-cars');
      cars.forEach((id) => {
        const b = el('button', `chip${id === st.car ? ' is-on' : ''}`, c.cars()[id].name);
        b.type = 'button';
        b.addEventListener('click', () => { st.car = id; st.v += 1; c.renderSheet(); });
        chips.append(b);
      });
      body.append(chips, el('strong', '', 'Disk shakli'));
      const cur = (d.wheels || {})[st.car] || 'oddiy';
      const grid = el('div', 'tr-wheels');
      Object.entries(d.wheel_styles).forEach(([id, w]) => {
        const b = el('button', `chip${cur === id ? ' is-on' : ''}`, `${w.name}${w.price ? ` · ${c.fmt(w.price)} so'm` : ''}`);
        b.type = 'button';
        b.disabled = cur === id;
        b.addEventListener('click', () => setWheels(st, id));
        grid.append(b);
      });
      body.append(grid);
      const more = c.actionBtn('hammer', "Rang, neon va disk rangi (Garaj) →", () => c.openGarage(), 'btn btn--ghost btn--block');
      body.append(more, el('p', 'sheet-note', "Rang va neon Garajda o'zgartiriladi — u ham shu yerda ochiladi."));
      return;
    }
    if (st.kind === 'trx-sub') {
      c.setHead('navigation', 'Suv osti kemasi', "Dengiz, ko'l va suv osti shahrida suzing 🟡");
      if (!d) return;
      if (d.sub) {
        body.append(el('p', 'sheet-note', "Kema sizda bor. Bekatda F — kemaga tushish."));
        return;
      }
      body.append(el('p', 'sheet-note', "Probel — sho'ng'ish. Portdagi tunneldan suv osti shahriga bepul suzasiz. U yerda chig'anoqlarni yig'ing — hammasini topsangiz, marvarid sandig'i ochiladi!"));
      body.append(c.priceButton('Sotib olish', d.sub_price, buySub));
      return;
    }
    if (st.kind === 'trx-hero') {
      c.setHead('sparkles', 'Superqahramon kiyimi', 'Plash + 60 soniya uchish 🦸');
      if (!d) return;
      if (!d.hero) {
        body.append(el('p', 'sheet-note', `Kiyimni kiysangiz, orqangizda plash paydo bo'ladi va ${d.hero_seconds} soniya ucha olasiz. Keyin ${Math.round(120 / 60)} daqiqa kuch yig'iladi.`));
        body.append(c.priceButton('Sotib olish', d.hero_price, buyHero));
        return;
      }
      body.append(el('strong', '', 'Plash rangi'));
      const sw = el('div', 'swatches');
      d.cape_colors.forEach((col) => {
        const b = el('button', `swatch${d.cape === col ? ' is-on' : ''}`);
        b.type = 'button';
        b.style.setProperty('--sw', col);
        b.setAttribute('aria-label', `Plash ${col}`);
        b.addEventListener('click', () => capeCall({ color: col }));
        sw.append(b);
      });
      body.append(sw);
      const wear = c.actionBtn('user', d.cape_on ? 'Plashni yechish' : 'Plashni kiyish', () => capeCall({ on: !d.cape_on }), 'btn btn--ghost btn--block');
      const fly = c.actionBtn('sparkles', 'Uchish! (U)', () => { c.closeSheet(); heroBtn(); });
      fly.classList.add('btn--block');
      body.append(wear, fly, el('p', 'sheet-note', "Uchayotganda Probel yoki U — yuqoriga ko'tarilish."));
    }
  }

  async function buyTicket(t) {
    const d = await c.api('/api/game/transport/ticket', { method: 'POST', body: { dest: t.id } });
    c.bump();
    c.setEconomy(d.economy);
    c.closeSheet();
    c.sound().cash();
    S.flight = { name: d.name, start: now(), ms: d.seconds * 1000, landing: false };
    S.flyTitle.textContent = `${d.name}ga uchyapmiz…`;
    S.fly.hidden = false;
    c.sound().whoosh(true);
  }
  async function landFlight() {
    S.flight.landing = true;
    try {
      const d = await c.api('/api/game/transport/land', { method: 'POST' });
      c.bump();
      const m = me();
      m.x = d.x;
      m.y = d.y;
      m.h = 0;
      m.boat = false;
      S.flight = null;
      S.fly.hidden = true;
      c.toast(`${d.name}ga yetib keldingiz! ✈️`, 'success');
    } catch (e) {
      if (c.authErr(e)) return;
      S.flight.landing = false;
      S.flight.start = now() - S.flight.ms + 800;
    }
  }
  async function buyHero() {
    const d = await c.api('/api/game/transport/hero/buy', { method: 'POST' });
    c.bump();
    applyState(d);
    c.sound().cash();
    c.toast('🦸 Superqahramon kiyimi sizniki! U tugmasi — uchish', 'success');
    c.renderSheet();
  }
  async function capeCall(body) {
    try {
      applyState(await c.api('/api/game/transport/hero/cape', { method: 'POST', body }));
      c.renderSheet();
    } catch (e) {
      err(e);
    }
  }
  async function setWheels(st, style) {
    try {
      const d = await c.api('/api/game/transport/wheels', { method: 'POST', body: { car: st.car, style } });
      c.bump();
      applyState(d);
      c.sound().cash();
      c.toast('Yangi disklar qo\'yildi! 🛞', 'success');
      st.v += 1;
      c.renderSheet();
    } catch (e) {
      err(e);
    }
  }

  // ---------------- Poyga ----------------
  async function startRace() {
    try {
      const d = await c.api('/api/game/transport/race/start', { method: 'POST' });
      c.closeSheet();
      S.race = { t0: now(), next: 1, total: d.total, n: d.points.length, laps: d.laps };
      S.card.hidden = false;
      c.sound().ding();
      c.toast('🏁 Ketdik! Yashil darvozalardan o\'ting', 'success');
    } catch (e) {
      err(e);
    }
  }
  async function quitRace() {
    S.race = null;
    S.card.hidden = true;
    try { await c.api('/api/game/transport/race/quit', { method: 'POST' }); } catch (e) { c.authErr(e); }
  }
  function sync(data) {
    bg.sync(data);
    const r = data.tr_race;
    if (r && S.race) {
      if (r.next) S.race.next = r.next;
      if (r.fail) {
        S.race = null;
        S.card.hidden = true;
        c.toast(r.fail, 'warn');
      } else if (r.done) {
        S.race = null;
        S.card.hidden = true;
        c.sound().cash();
        if (S.data) { S.data.top = r.top; S.data.pb = r.pb; }
        c.toast(`🏁 Marra! ${fmtTime(r.time)}${r.best ? ' — yangi rekord! 🏆' : ''}${r.pay ? ` +${c.fmt(r.pay)} so'm` : ''}`, 'success');
        c.openSheet({ kind: 'trx-track', v: 0 });
      }
    }
    if (typeof data.tr_hero === 'number' && data.tr_hero > 0 && !heroOn()) {
      S.heroUntil = now() + data.tr_hero * 1000; // sahifa qayta ochilganda ham davom etadi
      if (!S.heroAlt) S.heroAlt = me().h || 120;
    }
  }

  function frame(dt) {
    const T = W();
    if (!T) return;
    const m = me();
    if (m.boat && !boatAreas()) {
      const sea = c.world().port.sea;
      if (!(m.x >= sea.x - 30 && m.x <= sea.x + sea.w + 30 && m.y >= sea.y - 30 && m.y <= sea.y + sea.h + 30)) { m.boat = false; S2.sub = false; } // teleportdan keyin quruqlikda
    }
    updateHeroBtn();
    frame2(dt);
    bg.frame(dt);
    if (S.race) {
      const secs = (now() - S.race.t0) / 1000;
      const lap = Math.min(S.race.laps, Math.floor((S.race.next - 1) / S.race.n) + 1);
      S.cardTitle.textContent = fmtTime(secs);
      S.cardSub.textContent = `${lap}/${S.race.laps}-aylana · darvoza ${Math.min(S.race.next, S.race.total)}/${S.race.total}`;
    }
    const nextIdx = S.race ? S.race.next % T.points.length : -1;
    const pulse = 0.4 + Math.sin(now() / 160) * 0.35;
    S.raceView.forEach((g, i) => {
      const on = i === nextIdx;
      g.userData.banner.emissiveIntensity = on ? 1.2 + pulse : 0.3;
      g.scale.setScalar(on ? 1.15 : 1);
    });
    if (S.flight) {
      const k = Math.min(1, (now() - S.flight.start) / S.flight.ms);
      S.flyFill.style.width = `${Math.round(k * 100)}%`;
      if (k >= 1 && !S.flight.landing) landFlight();
    }
  }

  // Metro: qisqa tunnel animatsiyasi
  function metroFx(name, title = null, iconText = '🚇') {
    if (!S.metro) return;
    S.metroTitle.textContent = title || `🚇 ${name} bekatiga ketyapmiz…`;
    S.metro.querySelector('.tr-metro__train').textContent = iconText;
    S.metro.hidden = false;
    S.metro.classList.remove('is-go');
    void S.metro.offsetWidth;
    S.metro.classList.add('is-go');
    clearTimeout(S.metroT);
    S.metroT = setTimeout(() => { S.metro.hidden = true; }, 1700);
  }

  // Menyudagi plitkalar
  function tiles(tile) {
    const T = W();
    if (!T) return;
    tile('sparkles', 'Superqahramon', 'Plash va 60 s uchish 🦸', openHero);
    tile('trophy', 'Poyga treki', 'Vaqtga, top-10 🏁', () => { const s = T.points[0]; c.setGuide(s.x, s.y, 'Poyga treki'); c.closeSheet(); c.toast("Metroning «Ko'l va poyga treki» bekatidan tez borasiz 🚇"); });
    tile('navigation', "Ko'lda qayiq", 'Bepul, iskaladan ⛵', () => { c.setGuide(T.pier.x, T.pier.y, "Ko'l"); c.closeSheet(); });
    tile('hammer', 'Avtoservis', 'Disk shakli, rang, neon 🔧', () => { c.setGuide(T.service.door.x, T.service.door.y, 'Avtoservis'); c.closeSheet(); });
    bg.tiles(tile);
    if (T.docks) {
      tile('navigation', 'Suv osti kemasi', 'Sho\'ng\'ish, suv osti shahri 🟡', () => { const d = T.docks.port; c.setGuide(d.x, d.y, 'Suv osti kemasi'); c.closeSheet(); });
      tile('sparkles', 'Bulutlar oroli', 'Vertolyotda oltin halqaga ☁️', () => { const g = T.sky_gate; c.setGuide(g.x, g.y, 'Oltin halqa (balandda)'); c.closeSheet(); c.toast("Vertolyot yoki superqahramon bilan bog' tepasidagi oltin halqaga uching ☁️"); });
    }
    tile('plane', 'Chipta kassasi', 'Aeroportdan boshqa joylarga ✈️', () => { c.setGuide(T.kiosk.x, T.kiosk.y, 'Chipta kassasi'); c.closeSheet(); });
  }

  // =====================================================================
  //  2-to'lqin: suv osti kemasi, suv osti shahri, bulutlar ustidagi orol
  // =====================================================================
  const inRect = (r, x, y, pad = 0) => r && x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
  const S2 = { sub: false, depth: 0, dive: 0, itemViews: new Map(), fish: [], gate: null, bubbles: [], tint: null };

  function subModel() {
    const { mat, box, cyl, mesh, glow } = c;
    const g = new THREE.Group();
    const hull = mesh(new THREE.CapsuleGeometry(13, 46, 6, 14), mat('#facc15', { metalness: 0.4, roughness: 0.35 }), 0, 14, 0);
    hull.rotation.x = Math.PI / 2;
    const tower = box(12, 14, 20, mat('#eab308', { metalness: 0.4 }), 0, 30, 2);
    const scope = cyl(1.5, 1.5, 18, mat('#475569'), 0, 44, 8, 6);
    const glassMat = glow('#67e8f9', 0.6);
    [-14, 0, 14].forEach((z) => [-1, 1].forEach((s) => {
      const port = cyl(3.2, 3.2, 1, glassMat, s * 12.6, 16, z, 10);
      port.rotation.z = Math.PI / 2;
      g.add(port);
    }));
    const prop = new THREE.Group();
    prop.position.set(0, 14, -38);
    prop.add(box(1.2, 16, 3, mat('#334155')), box(16, 1.2, 3, mat('#334155')));
    g.add(hull, tower, scope, prop, box(2, 12, 10, mat('#eab308'), 0, 26, -30), box(2, 12, 10, mat('#eab308'), 0, 14, -30));
    g.add(box(6, 3, 1, glow('#fef9c3', 1.4), 0, 16, 31));
    g.userData = { prop };
    return g;
  }

  function subDocks() {
    const T = W();
    return T && T.docks ? Object.entries(T.docks) : [];
  }
  function nearDock(r) {
    return subDocks().find(([, d]) => near(d, r)) || null;
  }
  function subAreas() {
    const T = W();
    const m = me();
    if (!S2.sub || !T || !T.under) return null;
    if (inRect(T.under, m.x, m.y, 20)) return [T.under];
    if (inRect(T.water, m.x, m.y, 30)) return [T.water];
    return null;   // portdagi dengiz — game.js o'zi beradi
  }

  function boardSub(dock) {
    const m = me();
    if (m.car && !c.setCar(null)) return;
    m.boat = true;
    m.dance = false;
    S2.sub = true;
    S2.dive = 0;
    m.x = dock.board.x;
    m.y = dock.board.y;
    c.sound().door();
    c.toast('🟡 Suv osti kemasidasiz! Probel (⬆️) — sho\'ng\'ish / suzib chiqish. Bekatda F — tushish', 'success');
  }
  function leaveSub(dock) {
    const m = me();
    m.boat = false;
    S2.sub = false;
    S2.dive = 0;
    S2.depth = 0;
    m.x = dock.x;
    m.y = dock.y;
    c.toast('Kemadan tushdingiz');
  }
  async function voyage(to) {
    try {
      const d = await c.api('/api/game/transport/sub/voyage', { method: 'POST', body: { to } });
      c.bump();
      const m = me();
      metroFx(to === 'under' ? '🐠 Suv osti shahri' : '⚓ Port', to === 'under' ? '🫧 Chuqurlikka sho\'ng\'iyapmiz…' : '🫧 Yuzaga suzib chiqyapmiz…', '🟡');
      m.x = d.x;
      m.y = d.y;
      m.boat = true;
      S2.dive = to === 'under' ? 1 : 0;
    } catch (e) {
      err(e);
    }
  }

  function openSub() { c.openSheet({ kind: 'trx-sub', v: 0 }); load().then(() => c.renderSheet()); }
  async function buySub() {
    const d = await c.api('/api/game/transport/sub/buy', { method: 'POST' });
    c.bump();
    applyState(d);
    c.sound().cash();
    c.toast('🟡 Suv osti kemasi sizniki! Bekatda F — kemaga tushish', 'success');
    c.closeSheet();
  }

  async function pickItem(kind, it) {
    try {
      const d = await c.api(`/api/game/transport/${kind}`, { method: 'POST', body: { i: it.i } });
      c.bump();
      applyState(d);
      c.sound().cash();
      const left = kind === 'shell' ? d.shells.length : d.stars.length;
      c.toast(d.bonus
        ? (kind === 'shell' ? `🦪 Hammasi topildi! Marvarid sandig'i: +${c.fmt(d.pay)} so'm` : `🏆 Barcha yulduzlar! Osmon sandig'i: +${c.fmt(d.pay)} so'm`)
        : `${kind === 'shell' ? '🐚 Chig\'anoq' : '⭐ Yulduz'} +${c.fmt(d.pay)} so'm · qoldi: ${left}`, 'success');
    } catch (e) {
      err(e);
    }
  }
  async function skyGo(auto = false) {
    const m = me();
    try {
      const d = await c.api('/api/game/transport/sky/go', {
        method: 'POST',
        body: { x: Math.round(m.x), y: Math.round(m.y), h: Math.round(m.h), car: m.car || null },
      });
      S2.gateAt = now() + 8000;
      c.bump();
      metroFx('☁️ Bulutlar oroli', '☁️ Bulutlar orasidan uchyapmiz…', '🚁');
      m.fly = false;
      m.h = 0;
      m.vx = 0;
      m.vz = 0;
      if (m.car) c.setCar(null);
      m.x = d.x;
      m.y = d.y;
      c.toast('☁️ Bulutlar ustidagi orolga xush kelibsiz! Yulduzlarni yig\'ing, kamalak ko\'prikdan o\'ting', 'success');
    } catch (e) {
      S2.gateAt = now() + 1000;
      if (!auto) err(e);
    }
  }
  async function skyBack() {
    const m = me();
    try {
      const d = await c.api('/api/game/transport/sky/back', {
        method: 'POST',
        body: { x: Math.round(m.x), y: Math.round(m.y) },
      });
      c.bump();
      metroFx('🏙️ Shahar', '☁️ Bulutdan pastga sirg\'anyapmiz…', '🪂');
      m.fly = false;
      m.x = d.x;
      m.y = d.y;
      m.h = 0;
      m.vx = 0;
      m.vz = 0;
    } catch (e) {
      err(e);
    }
  }

  function spot2(car) {
    const T = W();
    const m = me();
    if (!T || !T.docks) return null;
    const flyingNow = (car && car.flies) || heroOn();
    // Oltin halqa (shahar tepasida)
    if (flyingNow && m.h >= 70 && near(T.sky_gate, 300)) return { kind: 'fun', d: 0, text: '☁️ Bulutlar oroliga uchish', act: () => skyGo(false) };
    if (car && car.flies && m.h < 70 && near(T.sky_gate, 260)) return { kind: 'fun', d: 1, text: "☁️ Bulutlar oroli — Probel bilan ko'tariling", act: () => c.toast("Probel tugmasini bosib oltin halqaga ko'tariling ☁️") };
    if (!car && !m.boat && near(T.sky_down, 180)) return { kind: 'fun', d: 1, text: '⬇️ Shaharga tushish (bulut sirpanchig\'i)', act: skyBack };
    // Suv osti kemasi
    if (S2.sub) {
      const dk = nearDock(230);
      if (dk && S2.depth < 0.3) return { kind: 'fun', d: 1, text: 'Kemadan tushish ⚓', act: () => leaveSub(dk[1]) };
      if (near(T.tunnel, 220)) return { kind: 'fun', d: 0, text: '🐠 Suv osti shahriga suzish (tunnel)', act: () => voyage('under') };
      if (inRect(T.under, m.x, m.y) && near(T.docks.under.board, 200)) return { kind: 'fun', d: 0, text: '⚓ Portga suzib qaytish', act: () => voyage('port') };
    } else if (!car && !m.boat) {
      const dk = nearDock(120);
      if (dk) {
        const own = S.data && S.data.sub;
        return { kind: 'fun', d: 1, text: own ? '🟡 Suv osti kemasiga tushish' : `🟡 Suv osti kemasi — ${c.fmt((S.data && S.data.sub_price) || 120000)} so'm`, act: own ? () => boardSub(dk[1]) : openSub };
      }
    }
    // Chig'anoqlar va yulduzlar
    const d = S.data;
    if (d && d.shells && inRect(T.under, m.x, m.y, 20)) {
      const it = d.shells.find((s) => near(s, S2.sub ? 120 : 90));
      if (it) return { kind: 'fun', d: 0, text: '🐚 Chig\'anoqni olish', act: () => pickItem('shell', it) };
    }
    if (d && d.stars && !car) {
      const it = d.stars.find((s) => near(s, 90));
      if (it) return { kind: 'fun', d: 0, text: '⭐ Yulduzni olish', act: () => pickItem('star', it) };
    }
    return null;
  }

  function build2() {
    const T = W();
    if (!T || !T.docks) return;
    const { mat, box, cyl, mesh, flat, placeSign, glow } = c;
    const scene = c.scene();
    // Suv osti kemasi bekatlari
    Object.entries(T.docks).forEach(([id, d]) => {
      scene.add(box(70, 6, 70, mat('#facc15'), d.x, 3, d.y));
      scene.add(placeSign('🟡 SUV OSTI KEMASI (F)', 190, 26, '#a16207', d.x, 48, d.y - 40));
      if (id !== 'under') scene.add(cyl(5, 5, 40, mat('#94a3b8'), d.x + 40, 20, d.y, 8));
    });
    // Portdagi tunnel (suzuvchi buy)
    const tu = T.tunnel;
    const buoy = new THREE.Group();
    buoy.add(mesh(new THREE.TorusGeometry(70, 8, 10, 32), glow('#22d3ee', 1.1), 0, 4, 0));
    buoy.children[0].rotation.x = Math.PI / 2;
    buoy.add(cyl(10, 14, 30, mat('#ef4444'), 0, 14, 0, 10), placeSign('🐠 SUV OSTI SHAHRIGA', 190, 26, '#0e7490', 0, 52, 0));
    buoy.position.set(tu.x, 0, tu.y);
    scene.add(buoy);
    // Suv osti shahri: cho'kkan kema va marvarid saroyi
    const wr = T.wreck;
    const ship = new THREE.Group();
    const wood = mat('#5b3a1e', { roughness: 1 });
    ship.add(box(70, 40, 200, wood, 0, 16, 0), box(60, 8, 160, mat('#3f2a14'), 0, 38, -10), cyl(4, 4, 120, wood, 0, 90, 20, 6));
    const sail = mesh(new THREE.PlaneGeometry(70, 60), mat('#e7e5e4', { side: THREE.DoubleSide, transparent: true, opacity: 0.6 }), 0, 100, 20);
    ship.add(sail);
    ship.rotation.z = 0.25;
    ship.rotation.y = 0.6;
    ship.position.set(wr.x, 0, wr.y);
    scene.add(ship, placeSign('⚓ CHO\'KKAN KEMA', 170, 26, '#7c2d12', wr.x, 120, wr.y + 120));
    const pl = T.palace;
    const pearlMat = glow('#f5f5f4', 0.9);
    scene.add(cyl(90, 110, 60, mat('#0f766e'), pl.x, 30, pl.y), mesh(new THREE.SphereGeometry(80, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#5eead4', { transparent: true, opacity: 0.55 }), pl.x, 60, pl.y));
    const pearl = mesh(new THREE.SphereGeometry(20, 18, 14), pearlMat, pl.x, 90, pl.y);
    scene.add(pearl, placeSign('🦪 MARVARID SAROYI', 180, 26, '#0f766e', pl.x, 165, pl.y + 100));
    S2.pearl = pearl;
    [-1, 1].forEach((s) => scene.add(cyl(8, 10, 140, mat('#14b8a6'), pl.x + s * 100, 70, pl.y + 60, 8)));
    // Baliq to'dalari
    const U = T.under;
    for (let i = 0; i < 24; i += 1) {
      const f = new THREE.Group();
      const col = ['#f472b6', '#fde047', '#60a5fa', '#fb923c'][i % 4];
      f.add(box(12, 7, 5, mat(col)), box(1, 7, 6, mat(col), -8, 0, 0));
      scene.add(f);
      S2.fish.push({ m: f, cx: U.x + 200 + (i % 4) * 260, cz: U.y + 250 + Math.floor(i / 4) * 140, r: 60 + (i % 3) * 30, a: i, s: 0.6 + (i % 5) * 0.15, y: 30 + (i % 6) * 14 });
    }
    // Bulutlar ustidagi orol
    const sea = flat(3200, 2600, mat('#f8fafc', { roughness: 1 }), 15700, 1850, 0.25);
    scene.add(sea);
    const puff = mat('#ffffff', { roughness: 1 });
    for (let i = 0; i < 70; i += 1) {
      const x = 14150 + ((i * 397) % 3000);
      const z = 650 + ((i * 541) % 2400);
      if (inRect(T.sky1, x, z, 60) || inRect(T.sky2, x, z, 60) || inRect(T.bridge, x, z, 60)) continue;
      const r = 40 + (i % 5) * 18;
      scene.add(mesh(new THREE.SphereGeometry(r, 12, 8), puff, x, r * 0.3, z));
    }
    const grass = mat('#86efac', { roughness: 1 });
    [T.sky1, T.sky2].forEach((r) => {
      scene.add(flat(r.w, r.h, grass, r.x + r.w / 2, r.y + r.h / 2, 0.6));
      for (let x = r.x; x <= r.x + r.w; x += 90) [r.y, r.y + r.h].forEach((z) => scene.add(mesh(new THREE.SphereGeometry(45, 10, 8), puff, x, 6, z)));
      for (let z = r.y; z <= r.y + r.h; z += 90) [r.x, r.x + r.w].forEach((x) => scene.add(mesh(new THREE.SphereGeometry(45, 10, 8), puff, x, 6, z)));
    });
    // Kamalak ko'prik
    const B = T.bridge;
    ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#8b5cf6'].forEach((col, i) => {
      scene.add(flat(B.w + 40, B.h / 6, glow(col, 0.5), B.x + B.w / 2, B.y + (i + 0.5) * (B.h / 6), 0.9));
    });
    scene.add(placeSign('🌈 KAMALAK KO\'PRIK', 180, 26, '#7c3aed', B.x + B.w / 2, 60, B.y - 20));
    // Osmon qasri va sandiq
    const ch = T.sky_chest;
    scene.add(cyl(120, 140, 30, mat('#e0f2fe'), ch.x, 15, ch.y - 60), cyl(26, 30, 150, mat('#f8fafc'), ch.x - 100, 75, ch.y - 120, 12), cyl(26, 30, 150, mat('#f8fafc'), ch.x + 100, 75, ch.y - 120, 12));
    scene.add(mesh(new THREE.ConeGeometry(34, 60, 12), mat('#60a5fa'), ch.x - 100, 180, ch.y - 120), mesh(new THREE.ConeGeometry(34, 60, 12), mat('#60a5fa'), ch.x + 100, 180, ch.y - 120));
    S2.chest = box(50, 34, 34, mat('#b45309'), ch.x, 47, ch.y);
    scene.add(S2.chest, box(52, 8, 36, mat('#facc15', { metalness: 0.6 }), ch.x, 66, ch.y), placeSign('🏰 OSMON QASRI', 160, 26, '#0369a1', ch.x, 230, ch.y - 120));
    // Pastga tushish buluti va qo'nish joyi
    const dn = T.sky_down;
    scene.add(mesh(new THREE.SphereGeometry(60, 14, 10), mat('#bae6fd'), dn.x, 10, dn.y), placeSign('⬇️ SHAHARGA (F)', 140, 24, '#0369a1', dn.x, 70, dn.y));
    scene.add(placeSign('☁️ BULUTLAR OROLI', 240, 34, '#0284c7', T.sky_land.x + 200, 80, T.sky_land.y + 60));
    // Shahar tepasidagi oltin halqa
    const gt = T.sky_gate;
    const gate = new THREE.Group();
    const ring = mesh(new THREE.TorusGeometry(110, 10, 12, 40), glow('#facc15', 1.3), 0, 0, 0);
    gate.add(ring);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      gate.add(mesh(new THREE.SphereGeometry(40, 10, 8), puff, Math.cos(a) * 150, Math.sin(a) * 40 - 20, Math.sin(a) * 60));
    }
    gate.add(placeSign('☁️ BULUTLAR OROLIGA (F)', 230, 30, '#ca8a04', 0, 150, 0));
    gate.position.set(gt.x, gt.h, gt.y);
    scene.add(gate);
    S2.gate = gate;
    // Suv ostida: ko'k parda
    const tint = c.el('div', 'tr-deep');
    tint.hidden = true;
    document.body.append(tint);
    S2.tint = tint;
  }

  // Yig'iladigan narsalar (chig'anoq / yulduz) ko'rinishlari
  function syncItems() {
    const d = S.data;
    if (!d || !c.scene()) return;
    const want = new Map();
    (d.shells || []).forEach((s) => want.set(`sh${s.i}`, { ...s, kind: 'shell' }));
    (d.stars || []).forEach((s) => want.set(`st${s.i}`, { ...s, kind: 'star' }));
    S2.itemViews.forEach((v, k) => {
      if (!want.has(k)) {
        c.scene().remove(v);
        S2.itemViews.delete(k);
      }
    });
    want.forEach((it, k) => {
      if (S2.itemViews.has(k)) return;
      const v = it.kind === 'shell'
        ? c.mesh(new THREE.ConeGeometry(9, 16, 8), c.glow('#fda4af', 0.8), it.x, 10, it.y)
        : c.mesh(new THREE.OctahedronGeometry(14), c.glow('#facc15', 1.2), it.x, 30, it.y);
      c.scene().add(v);
      S2.itemViews.set(k, v);
    });
  }

  function frame2(dt) {
    const T = W();
    if (!T || !T.docks) return;
    const t = now() / 1000;
    const m = me();
    if (S2.sub && !m.boat) S2.sub = false;
    S2.depth += (S2.dive - S2.depth) * Math.min(1, dt * 1.5);
    if (!S2.sub) S2.depth = 0;
    const deep = S2.sub && (S2.depth > 0.4 || inRect(T.under, m.x, m.y));
    if (S2.tint) S2.tint.hidden = !deep;
    S2.fish.forEach((f, i) => {
      f.a += dt * f.s;
      f.m.position.set(f.cx + Math.cos(f.a) * f.r, f.y + Math.sin(t * 2 + i) * 4, f.cz + Math.sin(f.a) * f.r);
      f.m.rotation.y = -f.a;
    });
    if (S2.pearl) S2.pearl.position.y = 90 + Math.sin(t * 1.5) * 6;
    if (S2.gate) S2.gate.rotation.y += dt * 0.3;
    // Oltin halqadan uchib o'tish — o'zi bulutlar oroliga olib chiqadi
    const flyNow = (m.car && c.cars()[m.car]?.flies) || heroOn();
    if (flyNow && m.h >= 80 && near(T.sky_gate, 180) && !S2.gateBusy && now() > (S2.gateAt || 0)) {
      S2.gateBusy = true;
      skyGo(true).finally(() => { S2.gateBusy = false; });
    }
    S2.itemViews.forEach((v) => { v.rotation.y += dt * 2; });
    if (S2.chest) S2.chest.visible = !(S.data && S.data.sky_prize);
  }

  function rig2(r, p) {
    const depth = r.isMe ? (S2.sub ? S2.depth : null) : (p.boat && p.ex && typeof p.ex.sub === 'number' ? p.ex.sub : null);
    if (depth !== null && p.boat) {
      if (!r.trSub) {
        r.trSub = subModel();
        r.holder.add(r.trSub);
      }
      r.trSub.visible = true;
      if (r.boatView) r.boatView.visible = false;
      r.human.visible = false;
      r.root.position.y = -depth * 30 + Math.sin(now() / 500) * 1.2;
      r.trSub.userData.prop.rotation.z += 0.3;
      r.label.position.y = 70;
    } else if (r.trSub) {
      r.trSub.visible = false;
    }
  }

  const flying = () => heroOn() || S.landing;
  const subDepth = () => (S2.sub ? Math.round(S2.depth * 100) / 100 : null);

  return { flying, subDepth, build, frame, spot, areas, boatAreas, solids, rig, sheet, sync, hero, speedK, jump, tiles, metroFx };
}
