// Shahar hayoti (game_shahar.py bilan ishlaydi): oshxona, shahar byudjeti va hokim bezaklari, Qorbobo,
// savdo, sovg'a, yomg'irdagi ko'lmaklar va qor to'pi sachrashi. game.js init(ctx) orqali o'z yordamchilarini beradi.

let C = null;                 // game.js dan kelgan yordamchilar
const S = {
  ny: false, trades: 0, decorKey: '', decorGroup: null, nyGroup: null,
  puddles: [], puddleAt: null, splashes: [], built: false, tradesSeen: 0,
};

const W = () => C && C.world().shahar;
const fmt = (n) => C.formatNumber(n);

// ---------------- Qurish ----------------
export function init(ctx) {
  C = ctx;
  const w = W();
  if (!w || S.built) return;
  S.built = true;
  const { THREE, scene, mesh, box, cyl, mat, glow, placeSign, makeLabel } = C;
  const g = new THREE.Group();
  // 🍲 Oshxona rastasi (sahna va kinoteatr orasida)
  const K = w.kitchen;
  const kz = K.y - 45;
  g.add(box(90, 44, 46, mat('#b45309', { roughness: 0.8 }), K.x, 22, kz),
    box(96, 4, 50, mat('#fde68a'), K.x, 46, kz),
    box(104, 6, 64, mat('#dc2626'), K.x, 92, kz + 6));
  [[-48, -26], [48, -26], [-48, 34], [48, 34]].forEach(([a, b]) => g.add(cyl(2, 2, 90, mat('#78350f'), K.x + a, 45, kz + b, 6)));
  const pot = cyl(12, 10, 12, mat('#374151', { metalness: 0.5, roughness: 0.4 }), K.x - 20, 54, kz, 14);
  g.add(pot, mesh(new THREE.SphereGeometry(6, 10, 8), mat('#f59e0b'), K.x + 20, 52, kz));
  g.add(placeSign('🍲 OSHXONA', 150, 26, '#b45309', K.x, 120, kz + 10));
  // 🏛️ Byudjet taxtasi
  const B = w.board;
  g.add(placeSign('🏛️ SHAHAR BYUDJETI', 220, 30, '#1d4ed8', B.x, 60, B.y));
  scene.add(g);
  // 🎄 Yangi yil: archa va Qorbobo (faqat bayramda ko'rinadi)
  const ny = new THREE.Group();
  const T = w.tree;
  ny.add(cyl(6, 8, 30, mat('#78350f'), T.x, 15, T.y, 8));
  [[70, 70, 40], [56, 60, 90], [40, 50, 132], [24, 40, 168]].forEach(([r, h, y]) => ny.add(mesh(new THREE.ConeGeometry(r, h, 12), mat('#166534'), T.x, y, T.y)));
  ny.add(mesh(new THREE.OctahedronGeometry(10), glow('#facc15', 1.6), T.x, 196, T.y));
  const colors = ['#ef4444', '#3b82f6', '#f59e0b', '#a855f7', '#22c55e', '#f8fafc'];
  for (let i = 0; i < 26; i += 1) {
    const yy = 50 + (i % 13) * 10;
    const rr = Math.max(8, 62 - (yy - 40) * 0.38);
    const a = i * 2.4;
    ny.add(mesh(new THREE.SphereGeometry(3.6, 8, 6), glow(colors[i % colors.length], 0.9), T.x + Math.cos(a) * rr, yy, T.y + Math.sin(a) * rr));
  }
  const Q = w.qorbobo;
  const qb = C.makeHuman('qorbobo', '#dc2626');
  qb.position.set(Q.x, 0, Q.y);
  qb.add(box(12, 12, 4, mat('#f8fafc'), 0, 50, 6));          // soqol
  qb.add(mesh(new THREE.ConeGeometry(8, 14, 10), mat('#dc2626'), 0, 74, 0));  // qalpoq
  const bag = mesh(new THREE.SphereGeometry(11, 10, 8), mat('#a16207'), -14, 38, -6);
  qb.add(bag);
  const ql = makeLabel("🎅 Qorbobo — sovg'a (F)", 'rgba(185,28,28,.92)');
  ql.position.set(Q.x, 96, Q.y);
  ny.add(qb, ql, placeSign('🎄 YANGI YIL BILAN!', 200, 28, '#b91c1c', T.x, 230, T.y + 20));
  ny.visible = false;
  scene.add(ny);
  S.nyGroup = ny;
  // Ko'lmaklar (yomg'irda)
  const pm = new THREE.MeshBasicMaterial({ color: '#475569', transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < 48; i += 1) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(1, 18), pm);
    p.rotation.x = -Math.PI / 2;
    p.position.y = 1.4;
    p.renderOrder = 2;
    p.visible = false;
    p.userData = { r: 18 + Math.random() * 26, ph: Math.random() * 6 };
    p.scale.set(p.userData.r, p.userData.r * (0.6 + Math.random() * 0.4), 1);
    scene.add(p);
    S.puddles.push(p);
  }
  S.puddleMat = pm;
}

function buildDecor(list) {
  const key = list.map((d) => `${d.id}${d.kind}`).join(',');
  if (key === S.decorKey) return;
  S.decorKey = key;
  const { THREE, scene, mesh, box, cyl, mat } = C;
  if (S.decorGroup) { scene.remove(S.decorGroup); C.dispose(S.decorGroup); }
  const g = new THREE.Group();
  const lamp = C.lampMat() || mat('#fff7d6');
  list.forEach((d) => {
    if (d.kind === 'fonar') g.add(cyl(1.8, 2.6, 70, mat('#1f2937', { metalness: 0.5 }), d.x, 35, d.y, 8), mesh(new THREE.SphereGeometry(6, 12, 10), lamp, d.x, 72, d.y));
    else if (d.kind === 'gul') {
      g.add(cyl(18, 20, 6, mat('#78350f'), d.x, 3, d.y, 16));
      ['#ef4444', '#f472b6', '#facc15', '#a855f7', '#f97316'].forEach((c, i) => g.add(mesh(new THREE.SphereGeometry(4, 8, 6), mat(c), d.x + Math.cos(i * 1.26) * 10, 9, d.y + Math.sin(i * 1.26) * 10)));
    } else if (d.kind === 'skameyka') g.add(box(40, 4, 14, mat('#92400e'), d.x, 12, d.y), box(40, 12, 3, mat('#92400e'), d.x, 20, d.y - 7), box(3, 10, 12, mat('#1f2937'), d.x - 16, 5, d.y), box(3, 10, 12, mat('#1f2937'), d.x + 16, 5, d.y));
    else if (d.kind === 'daraxt') g.add(cyl(4, 6, 40, mat('#78350f'), d.x, 20, d.y, 8), mesh(new THREE.SphereGeometry(24, 12, 10), mat('#16a34a'), d.x, 56, d.y));
  });
  scene.add(g);
  S.decorGroup = g;
}

// ---------------- Sinxron ----------------
export function sync(d) {
  if (!d || !C) return;
  S.ny = Boolean(d.ny);
  if (S.nyGroup) S.nyGroup.visible = S.ny;
  if (d.decor) buildDecor(d.decor);
  if (d.trades > S.tradesSeen) C.toast(`🤝 Sizga ${d.trades} ta savdo taklifi bor — Menyu → Shahar → Savdo`, 'success');
  S.tradesSeen = d.trades || 0;
  S.trades = d.trades || 0;
}

// ---------------- Har kadr ----------------
export function step(dt, now) {
  if (!C || !S.built) return;
  const me = C.me();
  if (!me) return;
  // Ko'lmaklar: yomg'ir/bo'ronda paydo bo'ladi, quyosh chiqsa asta quriydi
  const wt = C.weather();
  const wet = (wt.kind === 'rain' || wt.kind === 'storm') ? wt.level : 0;
  S.wet = Math.max(wet, (S.wet || 0) - dt / 60);
  const on = S.wet > 0.05;
  if (on && (!S.puddleAt || Math.hypot(S.puddleAt.x - me.x, S.puddleAt.y - me.y) > 900)) {
    S.puddleAt = { x: me.x, y: me.y };
    S.puddles.forEach((p) => {
      const a = Math.random() * Math.PI * 2;
      const r = 60 + Math.random() * 700;
      p.position.x = me.x + Math.cos(a) * r;
      p.position.z = me.y + Math.sin(a) * r;
      p.rotation.z = Math.random() * Math.PI;
    });
  }
  if (S.puddleMat) S.puddleMat.opacity = Math.min(0.55, S.wet * 0.55);
  S.puddles.forEach((p) => {
    p.visible = on;
    if (on && wet > 0.3) {   // yomg'ir tomchilaridan mayda to'lqin
      const k = 1 + Math.sin(now / 260 + p.userData.ph) * 0.04;
      p.scale.x = p.userData.r * k;
    }
  });
  // Qor to'pi sachrashlari
  for (let i = S.splashes.length - 1; i >= 0; i -= 1) {
    const s = S.splashes[i];
    s.t += dt;
    s.parts.forEach((p) => {
      p.userData.v.y -= 260 * dt;
      p.position.addScaledVector(p.userData.v, dt);
      if (p.position.y < 1) p.position.y = 1;
    });
    s.ring.scale.setScalar(1 + s.t * 10);
    s.ring.material.opacity = Math.max(0, 0.8 - s.t * 1.6);
    if (s.t > 0.7) {
      C.scene.remove(s.g);
      C.dispose(s.g);
      S.splashes.splice(i, 1);
    }
  }
}

// Qor to'pi tekkan joyda oq uchqunlar (zarar yo'q — faqat effekt)
export function snowSplash(x, y, z = 40) {
  if (!C) return;
  const { THREE, scene } = C;
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const parts = [];
  for (let i = 0; i < 12; i += 1) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(1.8, 6, 4), m);
    p.position.set(x, z, y);
    const a = Math.random() * Math.PI * 2;
    p.userData.v = new THREE.Vector3(Math.cos(a) * (40 + Math.random() * 60), 60 + Math.random() * 90, Math.sin(a) * (40 + Math.random() * 60));
    g.add(p);
    parts.push(p);
  }
  const ring = new THREE.Mesh(new THREE.RingGeometry(3, 5, 20), new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
  ring.position.set(x, z, y);
  ring.lookAt(x, z + 100, y);
  g.add(ring);
  scene.add(g);
  S.splashes.push({ g, parts, ring, t: 0 });
}

// ---------------- F tugmasi ----------------
export function spot(car) {
  const w = W();
  if (!w || car) return null;
  if (C.twNear(w.kitchen, 130)) return { kind: 'fun', d: 1, text: "🍲 Oshxona: palov, somsa, lag'mon pishirish", act: () => C.openTw('shKitchen') };
  if (S.ny && C.twNear(w.qorbobo, 150)) return { kind: 'fun', d: 0, text: "🎅 Qorbobo — bugungi sovg'ani olish", act: qorbobo };
  if (C.twNear(w.board, 120)) return { kind: 'fun', d: 1, text: '🏛️ Shahar byudjeti', act: () => C.openTw('shBudget') };
  return null;
}

function qorbobo() {
  C.twPost('/api/game/shahar/qorbobo', {}, (d) => { C.sound.cash(); C.toast(d.msg, 'success'); });
}

function guide(pt, label) {
  C.setGuide(pt.x, pt.y, label);
  C.closeSheet();
}

// ---------------- Oynalar (sheet) ----------------
export const TW_LOAD = {
  shBudget: (st) => C.twLoad(st, '/api/game/shahar/budget'),
  shKitchen: (st) => C.twLoad(st, '/api/game/shahar/kitchen'),
  shTrade: (st) => C.twLoad(st, '/api/game/shahar/trade'),
  shGift: (st) => C.twLoad(st, '/api/game/shahar/trade'),
};

const pickSel = (list, label) => {
  const s = C.el('select', 'input-plain');
  s.append(Object.assign(C.el('option', '', label), { value: '' }));
  list.forEach(([v, t]) => { const o = C.el('option', '', t); o.value = v; s.append(o); });
  return s;
};
const numIn = (ph) => {
  const i = C.el('input', 'input-plain');
  i.type = 'number';
  i.min = '0';
  i.placeholder = ph;
  return i;
};

export const TW_VIEWS = {
  shHub(body) {
    const { el, setHead, row2, sm } = C;
    const w = W();
    setHead('building', "🏙️ Shahar hayoti", "Ish, byudjet, savdo va sovg'alar");
    body.append(
      row2("🍲 Oshxona", "Palov, somsa, lag'mon — tartib bilan pishiring", sm('navigation', "Yo'l", () => guide(w.kitchen, 'Oshxona'))),
      row2('📮 Pochtachi', "Posilkalarni uylarga yetkazing (kuniga 20 ta)", sm('send', 'Boshlash', () => C.startJob('post'))),
      row2("🏛️ Shahar byudjeti", "Soliq, jarima va hadyalar — hokim bezak quradi", sm('coins', 'Ochish', () => C.openTw('shBudget'))),
      row2('🏦 Bank', "Omonat (har soat o'sadi) va kredit", sm('coins', 'Ochish', C.openBank)),
      row2("🎁 Sovg'a", "Do'stga pul yoki narsa jo'nating", sm('gift', 'Ochish', () => C.openTw('shGift'))),
      row2(`🤝 Savdo${S.trades ? ` (${S.trades})` : ''}`, "Narsa almashish — ikkalangiz tasdiqlaysiz", sm('users', 'Ochish', () => C.openTw('shTrade'))),
    );
    if (S.ny) body.append(row2('🎅 Qorbobo', "Bosh maydondagi archa yonida — kuniga bitta sovg'a", sm('navigation', "Yo'l", () => guide(w.qorbobo, 'Qorbobo'))));
    else body.append(el('p', 'sheet-note', "🎄 15-dekabrdan 15-yanvargacha bosh maydonga Qorbobo keladi."));
  },

  shBudget(body, st) {
    const { el, setHead, row2, sm, actionBtn, twPost, twRe } = C;
    const d = st.data;
    setHead('coins', '🏛️ Shahar byudjeti', d ? `Hokim: ${d.mayor || "hali saylanmagan"}` : '');
    if (!d) return;
    body.append(el('p', 'kitchen__dish', `💰 ${fmt(d.budget.balance)} so'm`),
      el('p', 'sheet-note', `So'nggi 24 soatda tushum: ${fmt(d.today_in)} so'm. Siz bugun ${fmt(d.my_tax)} so'm soliq to'ladingiz. `
        + `Oshxonadan ${Math.round(d.tax_rate * 100)}% soliq, savdodagi puldan ${Math.round(d.gift_fee * 100)}% yig'im, jarimalar va hadyalar byudjetga tushadi.`));
    if (d.am_mayor) {
      body.append(el('h3', 'life-h3', `Hokim sifatida qurish (bo'sh joy: ${d.spots_left})`));
      Object.entries(d.catalog).forEach(([k, c]) => body.append(row2(`${c.icon} ${c.name}`, `${fmt(c.price)} so'm — bosh maydonga`,
        sm('hammer', 'Qurish', () => twPost('/api/game/shahar/decor', { kind: k }, (x) => { C.sound.cash(); C.toast(`${c.icon} ${c.name} o'rnatildi!`, 'success'); st.data = x; twRe(st); }), d.budget.balance >= c.price))));
    } else body.append(el('p', 'sheet-note', "Byudjetni faqat hokim sarflaydi: ko'cha chiroqlari, gulzor, skameyka va daraxtlar quradi."));
    const inp = numIn("Hadya summasi (so'm)");
    body.append(el('h3', 'life-h3', "Shaharga hadya qilish"), inp, actionBtn('gift', 'Hadya qilish', () => {
      const amount = Math.floor(Number(inp.value));
      twPost('/api/game/shahar/donate', { amount }, () => { C.toast(`Rahmat! Shahar byudjetiga ${fmt(amount)} so'm qo'shildi 🏛️`, 'success'); C.TW_LOAD_RE(st); });
    }, 'btn btn--ghost btn--block'));
    if (d.decor.length) body.append(el('p', 'sheet-note', `Bosh maydonda: ${d.decor.map((x) => d.catalog[x.kind] ? d.catalog[x.kind].icon : '').join(' ')}`));
    if (d.ledger.length) {
      body.append(el('h3', 'life-h3', "So'nggi yozuvlar"));
      d.ledger.forEach((l) => body.append(row2(`${l.amount > 0 ? '+' : ''}${fmt(l.amount)} so'm · ${l.kind}`, `${l.who ? `${l.who} — ` : ''}${l.note}`)));
    }
  },

  shKitchen(body, st) {
    const { el, setHead, actionBtn, api, sound } = C;
    const d = st.data;
    setHead('coffee', "🍲 Oshxona", "Masalliqlarni retsept tartibida bosing — tez bo'lsangiz 1.5 barobar");
    if (!d) return;
    const start = async () => {
      try {
        const r = await api('/api/game/shahar/kitchen/order', { method: 'POST' });
        Object.assign(st, { order: r.order, ings: r.ingredients, fast: r.fast, picked: [], result: null });
      } catch (err) { st.result = { ok: false, msg: err.message }; st.order = null; }
      C.twRe(st);
    };
    body.append(el('p', 'sheet-note', `Bugun: ${d.done}/${d.cap} buyurtma · har biri ${fmt(d.pay)} so'm (tez bo'lsa ko'proq). 5% soliq shahar byudjetiga.`));
    if (!st.order) {
      if (st.result) body.append(el('p', 'kitchen__bad', st.result.msg));
      body.append(actionBtn('coffee', 'Buyurtma olish', start, 'btn btn--primary btn--block'));
      return;
    }
    const o = st.order;
    body.append(el('p', 'kitchen__dish', `${o.icon} ${o.name}`), el('p', 'sheet-note', `Retsept: ${o.recipe.join(' → ')}`));
    const plate = el('div', 'kitchen__plate');
    st.picked.forEach((x) => plate.append(el('span', 'chip', x)));
    if (!st.picked.length) plate.append(el('small', '', 'Birinchi masalliqni bosing…'));
    body.append(plate);
    if (st.result) {
      body.append(el('p', st.result.ok ? 'kitchen__ok' : 'kitchen__bad', st.result.msg), actionBtn('refresh', 'Keyingi buyurtma', start, 'btn btn--primary btn--block'));
      return;
    }
    const grid = el('div', 'kitchen__grid');
    st.ings.forEach((ing) => {
      const b = el('button', 'btn btn--ghost', ing);
      b.type = 'button';
      b.addEventListener('click', async () => {
        st.picked.push(ing);
        if (st.picked.length >= o.recipe.length) {
          try {
            const r = await api('/api/game/shahar/kitchen/serve', { method: 'POST', body: { id: o.id, items: st.picked } });
            st.result = r;
            if (r.economy) C.setEconomy(r.economy);
            if (r.ok) { sound.cash(); d.done = r.done; } else sound.ding();
          } catch (err) { st.result = { ok: false, msg: err.message }; }
        }
        C.twRe(st);
      });
      grid.append(b);
    });
    body.append(grid, actionBtn('refresh', 'Qaytadan', () => { st.picked = []; C.twRe(st); }, 'btn btn--ghost btn--block'));
  },

  shGift(body, st) {
    const { el, setHead, actionBtn, api } = C;
    const d = st.data;
    setHead('gift', "🎁 Do'stga sovg'a", "Pul yoki narsa jo'nating — do'stingizga xabar boradi");
    if (!d) return;
    const who = pickSel(d.people.map((p) => [p.key, p.name]), 'Kimga?');
    const amt = numIn("Pul (so'm)");
    body.append(who, el('h3', 'life-h3', '💰 Pul'), amt, actionBtn('coins', "Pul jo'natish", async () => {
      if (!who.value) { C.toast('Kimga jo\'natasiz?', 'warn'); return; }
      try {
        const r = await api('/api/game/give', { method: 'POST', body: { to: who.value, amount: Math.floor(Number(amt.value)) } });
        C.setEconomy(r.economy);
        C.sound.cash();
        C.toast(`🎁 ${r.to}ga ${fmt(r.amount)} so'm jo'natildi!`, 'success');
      } catch (err) { C.said(err); }
    }, 'btn btn--primary btn--block'));
    const items = Object.entries(d.items).filter(([k]) => d.catalog[k]);
    const it = pickSel(items.map(([k, n]) => [k, `${d.catalog[k].icon} ${d.catalog[k].name} (${n})`]), items.length ? 'Narsani tanlang' : "Sizda narsa yo'q");
    body.append(el('h3', 'life-h3', '📦 Narsa'), it, actionBtn('gift', "Narsa jo'natish", async () => {
      if (!who.value || !it.value) { C.toast('Kimga va nimani?', 'warn'); return; }
      try {
        await api('/api/game/mail', { method: 'POST', body: { to: who.value, text: "🎁 Sizga sovg'a!", item: it.value } });
        C.sound.cash();
        C.toast("🎁 Sovg'a pochta orqali jo'natildi!", 'success');
        C.TW_LOAD_RE(st);
      } catch (err) { C.said(err); }
    }, 'btn btn--ghost btn--block'),
    el('p', 'sheet-note', "Chegaralar: kuniga 100 000 so'mgacha va 10 martagacha pul sovg'asi. Mashina yoki uy sovg'asi — Odamlar ro'yxatidan."));
  },

  shTrade(body, st) {
    const { el, setHead, row2, sm, twPost, twRe, actionBtn } = C;
    const d = st.data;
    setHead('users', '🤝 Savdo', "Narsa almashish: siz taklif qilasiz, do'stingiz rozi bo'lsa — almashinadi");
    if (!d) return;
    const done = (x) => { if (x.msg) { C.sound.cash(); C.toast(x.msg, 'success'); } Object.assign(st.data, x); twRe(st); };
    if (d.incoming.length) {
      body.append(el('h3', 'life-h3', 'Sizga takliflar'));
      d.incoming.forEach((t) => body.append(row2(`${t.from}: ${t.give}`, `Evaziga so'raydi: ${t.want}`,
        sm('check', 'Rozi', () => twPost(`/api/game/shahar/trade/${t.id}/accept`, {}, done)),
        sm('x', "Yo'q", () => twPost(`/api/game/shahar/trade/${t.id}/decline`, {}, done), false))));
    }
    if (d.outgoing.length) {
      body.append(el('h3', 'life-h3', 'Mening takliflarim'));
      d.outgoing.forEach((t) => body.append(row2(`${t.to}ga: ${t.give}`, `So'raysiz: ${t.want} · ${Math.ceil(t.left / 60)} daq qoldi`,
        sm('x', 'Bekor', () => twPost(`/api/game/shahar/trade/${t.id}/cancel`, {}, done), false))));
    }
    body.append(el('h3', 'life-h3', 'Yangi taklif'));
    const who = pickSel(d.people.map((p) => [p.key, p.name]), 'Kim bilan?');
    const mine = Object.entries(d.items).filter(([k]) => d.catalog[k]);
    const give = pickSel(mine.map(([k, n]) => [k, `${d.catalog[k].icon} ${d.catalog[k].name} (${n})`]), 'Men beraman: narsa');
    const giveN = numIn('Nechta');
    const giveM = numIn("Va pul (so'm)");
    const want = pickSel(Object.entries(d.catalog).map(([k, c]) => [k, `${c.icon} ${c.name}`]), "Men olaman: narsa");
    const wantN = numIn('Nechta');
    const wantM = numIn("Yoki pul (so'm)");
    const bag = (s, n) => (s.value ? { [s.value]: Math.max(1, Math.floor(Number(n.value) || 1)) } : {});
    body.append(who, give, giveN, giveM, want, wantN, wantM, actionBtn('send', 'Taklif yuborish', () => {
      if (!who.value) { C.toast('Kim bilan savdo qilasiz?', 'warn'); return; }
      twPost('/api/game/shahar/trade', {
        to: who.value, give: bag(give, giveN), want: bag(want, wantN),
        give_money: Math.floor(Number(giveM.value) || 0), want_money: Math.floor(Number(wantM.value) || 0),
      }, (x) => { C.toast("🤝 Taklif yuborildi! Narsalaringiz u rozi bo'lguncha saqlanadi", 'success'); Object.assign(st.data, x); twRe(st); });
    }, 'btn btn--primary btn--block'),
    el('p', 'sheet-note', `Taklif 1 soat turadi. Rad etilsa yoki bekor qilinsa — narsangiz qaytadi. Puldan ${Math.round(d.fee * 100)}% yig'im shahar byudjetiga.`));
  },
};
