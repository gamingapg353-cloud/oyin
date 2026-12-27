// Neon shahardagi uylarning egalari: ko'chada ism yozuvi, yonidagi uy, «Uylar» paneli va xaritadagi belgilar.
// O'yinning o'zi (shahar.js) o'zgarmagan — bu fayl uning ustiga qo'shiladi (window.shuto orqali).
// Pul va egalik faqat serverda hal bo'ladi: py/game_shuto.py
(() => {
  const root = document.documentElement;
  const P = 120; // kvartal, metr
  const COLOR = { my: '#ffb347', sale: '#ff5d92', other: '#4ff5e0' };
  const listUrl = document.currentScript.dataset.uylar;
  const som = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const houses = new Map(); // id -> uy
  const own = new Map();    // id -> { name, mine, home, price }
  let me = { money: 0, infinite: false, max: 0 };
  let game = null;

  async function api(url, body) {
    let res;
    try {
      res = await fetch(url, body === undefined ? { credentials: 'same-origin' } : {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin',
      });
    } catch { throw new Error("Server bilan aloqa yo'q"); }
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) location.href = '/';      // akkauntdan chiqilgan
    if (res.status === 423) location.reload();        // imtihon kuni — o'yin yopiq
    if (!res.ok) throw new Error(data.error || 'Xatolik yuz berdi');
    return data;
  }

  function take(data) {
    me = { money: data.money, infinite: data.infinite, max: data.max };
    own.clear();
    for (const h of data.houses) own.set(h.id, h);
    if (game) { drawMap(); near(); }
  }
  const refresh = () => api('/api/game/shuto').then(take);
  // uylar.json ixcham (tuzilishi — static/js/build_shuto.mjs da): uyning raqami — ro'yxatdagi tartibi
  const SIDE = [null, [1, 0], [-1, 0], [0, 1], [0, -1]];
  function unpack({ t, b }) {
    let id = 0;
    for (const [block, ...list] of b) {
      list.forEach(([d, x, z, w, dep, f, s, p], i) => {
        houses.set(id, { id, a: `${t[d]} ${block}-${i + 1}`, x: x / 10, z: z / 10, w: w / 10, d: dep / 10, f, s: [...String(s)].map((k) => SIDE[k]), p: p * 5000 });
        id += 1;
      });
    }
  }
  const ready = Promise.all([
    fetch(listUrl).then((r) => r.json()).then(unpack),
    refresh(),
  ]);
  ready.catch(() => {}); // xatosi start() da ko'rsatiladi

  const kind = (o) => (o.mine ? 'my' : o.price ? 'sale' : 'other');
  const mine = () => [...own.values()].filter((o) => o.mine).sort((a, b) => b.home - a.home || a.id - b.id);
  const priceOf = (id) => own.get(id)?.price ?? houses.get(id).p;

  // ---- Joylar ----
  // Uyning ko'chaga qaragan tomonlari: devor o'rtasi va yo'nalishi
  const fronts = (h) => h.s.map(([nx, nz]) => ({ nx, nz, x: h.x + nx * h.w / 2, z: h.z + nz * h.d / 2 }));
  const away = (h, x, z) => Math.hypot(Math.max(Math.abs(x - h.x) - h.w / 2, 0), Math.max(Math.abs(z - h.z) - h.d / 2, 0));

  function goTo(id) { // uy oldidagi yo'lga, uyga yaqin qatorga
    const h = houses.get(id);
    const [nx, nz] = h.s[0];
    const lim = (v) => Math.max(-game.edge, Math.min(game.edge, v));
    let x, z, a;
    if (nx) {
      x = Math.round((h.x + nx * P / 4) / P) * P - nx * 2.3; a = nx > 0 ? 0 : Math.PI; z = lim(h.z + nx * 16);
    } else {
      z = Math.round((h.z + nz * P / 4) / P) * P - nz * 2.3; a = nz * Math.PI / 2; x = lim(h.x - nz * 16);
    }
    close();
    game.app.travel(x, z, a, h.a);
  }

  // ---- Ko'chadagi yozuvlar ----
  let tags = [], tagBox, nearBox, here = null;
  function near() {
    const car = game.player(), cam = game.cam.position;
    // Ism yozuvlari: kamera turgan ko'chaga qaragan, 130 metrgacha bo'lgan uylar
    const seen = [];
    for (const [id, o] of own) {
      const h = houses.get(id);
      if (!h || Math.abs(h.x - cam.x) > 150 || Math.abs(h.z - cam.z) > 150) continue;
      let best = null;
      for (const f of fronts(h)) {
        const out = (cam.x - f.x) * f.nx + (cam.z - f.z) * f.nz;
        if (out > 1 && out < 34 && (!best || out < best.out)) best = { ...f, out };
      }
      if (best) seen.push({ id, o, f: best, far: Math.hypot(cam.x - best.x, cam.z - best.z) });
    }
    seen.sort((a, b) => a.far - b.far);
    const show = seen.filter((s) => s.far < 130).slice(0, 10);
    const key = show.map((s) => `${s.id}${s.o.name}${s.o.price}${s.o.mine}`).join('|');
    if (tagBox.dataset.key !== key) {
      tagBox.dataset.key = key;
      tagBox.innerHTML = show.map(({ o }) => `<b class="${kind(o)}">${esc(o.name)}<small>${o.price ? `SOTUVDA · ${som(o.price)}` : o.mine ? 'SIZNING UYINGIZ' : 'UY EGASI'}</small></b>`).join('');
    }
    tags = show.map((s, i) => { const el = tagBox.children[i]; el.style.display = ''; return { ...s, el, w: el.offsetWidth, h: el.offsetHeight }; });
    // Eng yaqin uy: mashina oldidagi nuqtadan 24 metrgacha (haydovchi oldinga qaraydi)
    const [fx, fz] = game.player().f, x = car.x + fx * 16, z = car.z + fz * 16;
    let best = null, d = 24;
    if (!game.app.race.active) for (const h of houses.values()) {
      if (Math.abs(h.x - x) > 60 || Math.abs(h.z - z) > 60) continue;
      const v = away(h, x, z);
      if (v < d) { d = v; best = h; }
    }
    here = best;
    nearBox.hidden = !best;
    if (best) {
      const o = own.get(best.id);
      const html = `<small>${o ? (o.mine ? 'SIZNING UYINGIZ' : `EGASI: ${esc(o.name)}`) : "BO'SH UY"}</small><b>${best.a}</b>`
        + `<span>${o && !o.price ? `${best.f} qavat` : `${o ? 'Sotuvda: ' : ''}${som(priceOf(best.id))}`}</span><em><k>E</k>${o && (o.mine || !o.price) ? "KO'RISH" : 'SOTIB OLISH'}</em>`;
      if (nearBox.dataset.html !== html) { nearBox.dataset.html = html; nearBox.innerHTML = html; }
    }
  }
  let corners = null, cornersAt = 0;
  function busyCorners() { // chap yuqoridagi yozuvlar, ob-havo, yonidagi uy, xaritacha, spidometr
    if (!corners || Date.now() - cornersAt > 500) {
      cornersAt = Date.now();
      corners = [...document.querySelectorAll('#hud .tl, #hud .tr, #hud .bl, #hud .br, #uynear, #touch b')].map((e) => e.getBoundingClientRect())
        .filter((r) => r.width).map((r) => [r.left - 6, r.top - 6, r.right + 6, r.bottom + 6]);
    }
    return [...corners];
  }
  let v3 = null;
  function place() { // har kadrda yozuvlarni uylar ustida ushlab turadi
    requestAnimationFrame(place);
    if (game.app.ui || !tags.length) return;
    v3 ||= game.cam.position.clone();
    const W = innerWidth, H = innerHeight;
    const used = busyCorners(); // yozuvlar bir-birining va o'yin ko'rsatkichlarining ustiga chiqmasin
    for (const t of tags) {
      v3.set(t.f.x + t.f.nx, 7.6, t.f.z + t.f.nz).project(game.cam);
      const far = Math.hypot(game.cam.position.x - t.f.x, game.cam.position.z - t.f.z);
      const k = Math.max(.7, Math.min(1.1, 34 / far)), w = t.w * k, h = t.h * k;
      const l = (v3.x + 1) / 2 * W - w / 2, y = (1 - v3.y) / 2 * H - h;
      const on = v3.z < 1 && l > -w && l < W && y > -h && y < H
        && !used.some((u) => l < u[2] && l + w > u[0] && y < u[3] && y + h > u[1]);
      t.el.style.visibility = on ? '' : 'hidden';
      if (!on) continue;
      used.push([l, y, l + w, y + h]);
      t.el.style.opacity = Math.min(1, (135 - far) / 40);
      t.el.style.transform = `translate(${l.toFixed(1)}px,${y.toFixed(1)}px) scale(${k.toFixed(3)})`;
    }
  }

  // ---- Xarita ----
  let mapBox, legend;
  function drawMap() {
    if (!mapBox || !root.classList.contains('map')) return;
    const b = mapBox.parentNode.getBoundingClientRect(), D = Math.min(devicePixelRatio || 1, 2), g = mapBox.getContext('2d');
    const { s, ox, oz } = game.map(); // o'yin xaritasining o'lchami va o'rtasi (yaqinlashtirilgan bo'lishi mumkin)
    mapBox.width = b.width * D; mapBox.height = b.height * D;
    g.setTransform(D * s, 0, 0, D * s, (b.width / 2 - ox * s) * D, (b.height / 2 - oz * s) * D);
    const n = { my: 0, sale: 0, other: 0 };
    for (const [id, o] of own) {
      const h = houses.get(id), k = kind(o);
      if (!h) continue;
      n[o.mine ? 'my' : 'other'] += 1;
      if (o.price) n.sale += 1;
      g.fillStyle = COLOR[k];
      g.fillRect(h.x - h.w / 2, h.z - h.d / 2, h.w, h.d);
      g.lineWidth = 3; g.strokeStyle = '#04121a';
      g.strokeRect(h.x - h.w / 2, h.z - h.d / 2, h.w, h.d);
    }
    legend.innerHTML = `<span><i style="background:${COLOR.my}"></i>Meniki ${n.my}</span><span><i style="background:${COLOR.other}"></i>Boshqalarniki ${n.other}</span><span><i style="background:${COLOR.sale}"></i>Sotuvda ${n.sale}</span>`;
  }

  // ---- Panel ----
  const TABS = [['mine', 'Uylarim'], ['sale', 'Sotuvda'], ['free', "Bo'sh uylar"], ['all', 'Egalari']];
  let panel, tab = 'mine', one = null, listed = false, sure = false, selling = false, busy = false;
  const isOpen = () => root.classList.contains('uy');
  const $ = (s) => panel.querySelector(s);

  function close() {
    if (isOpen()) game.app.menuOpen(false);
  }
  function open(id = null) {
    if (game.app.ui === 'photo') return;
    game.app.menuOpen(false);
    game.app.ui = 'menu';               // o'yin to'xtab turadi (PIT LANE ochiqdagidek)
    root.classList.add('uy');
    one = id; listed = id === null; sure = selling = false;
    say('');
    draw();
    refresh().then(draw).catch((e) => say(e.message, true));
  }
  function say(text, bad = false) {
    $('.xabar').textContent = text;
    $('.xabar').classList.toggle('xato', bad);
  }

  function row(id) {
    const h = houses.get(id), o = own.get(id);
    return `<button data-uy="${id}" class="${o ? kind(o) : ''}">${h.a}<span>${o ? (o.mine ? (o.home ? 'Bepul uyingiz' : 'Sizniki') : esc(o.name)) : `${h.f} qavat`}</span><span>${o && !o.price ? '' : som(priceOf(id))}</span></button>`;
  }
  function draw() {
    if (!isOpen()) return;
    $('.pul').innerHTML = `<small>PULINGIZ</small>${me.infinite ? '∞' : som(me.money)}`;
    const sale = [...own.values()].filter((o) => o.price);
    const count = { mine: mine().length, sale: sale.length, free: houses.size - own.size, all: own.size };
    $('nav').innerHTML = TABS.map(([k, t]) => `<button data-tab="${k}" class="${one === null && k === tab ? 'on' : ''}">${t} ${count[k]}</button>`).join('');
    const box = $('.kor');
    if (one !== null) { box.innerHTML = card(one); return; }
    const at = game.player();
    const ids = {
      mine: () => mine().map((o) => o.id),
      sale: () => sale.sort((a, b) => a.price - b.price).map((o) => o.id),
      free: () => [...houses.values()].filter((h) => !own.has(h.id)).map((h) => [away(h, at.x, at.z), h.id]).sort((a, b) => a[0] - b[0]).slice(0, 40).map((v) => v[1]),
      all: () => [...own.values()].sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id).map((o) => o.id),
    }[tab]().filter((id) => houses.has(id));
    const none = { mine: "Hozircha uyingiz yo'q.", sale: "Hozir hech kim uy sotmayapti. O'zingiznikini sotuvga qo'ysangiz, shu yerda ko'rinadi.", free: "Bo'sh uy qolmadi.", all: "Hali hech kimda uy yo'q." }[tab];
    box.innerHTML = (tab === 'free' && ids.length ? '<p class="yoq" style="padding:0 0 10px">Sizga eng yaqin 40 ta bo\'sh uy:</p>' : '')
      + (ids.map(row).join('') || `<p class="yoq">${none}</p>`);
  }
  function card(id) {
    const h = houses.get(id), o = own.get(id), price = priceOf(id);
    const full = me.max && mine().length >= me.max;
    const can = !o || (!o.mine && o.price);
    const short = !me.infinite && me.money < price;
    const facts = [['Egasi', o ? esc(o.name) + (o.mine ? ' (siz)' : '') : "Yo'q — bo'sh"], ['Kattaligi', `${h.f} qavat, ${Math.round(h.w)} × ${Math.round(h.d)} metr`]];
    if (can || o?.price) facts.push(['Narxi', som(price)]);
    let act = '<button data-do="go">BORISH</button>';
    if (can) {
      act = `<button class="hot" data-do="buy"${short || full || busy ? ' disabled' : ''}>${sure ? `HA, ${som(price)} TO'LAYMAN` : 'SOTIB OLISH'}</button>${act}`;
      if (full) facts.push(['', `Sizda ${me.max} ta uy bor — bundan ko'p bo'lmaydi`]);
      else if (short) facts.push(['', `Yana ${som(price - me.money)} kerak`]);
    } else if (o.mine && o.home) facts.push(['', 'Bu sizga berilgan bepul uy — u sotilmaydi']);
    else if (o.mine && selling) act = `<input inputmode="numeric" maxlength="24" placeholder="Narxi, so'm" aria-label="Narxi, so'm"><button class="hot" data-do="list"${busy ? ' disabled' : ''}>SOTUVGA QO'YISH</button><button data-do="cancel">BEKOR</button>`;
    else if (o.mine) act = (o.price ? `<button class="hot" data-do="unlist"${busy ? ' disabled' : ''}>SOTUVDAN OLISH</button>` : '<button class="hot" data-do="sell">SOTISH</button>') + act;
    return `<section class="bitta"><h2>${h.a}</h2><dl>${facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl><div>${act}</div></section>`;
  }
  async function send(url, body) {
    if (busy) return;
    busy = true;
    try {
      const data = await api(url, body);
      take(data);
      selling = sure = false;
      say(data.ok);
    } catch (e) {
      sure = false;
      say(e.message, true);
      if (!selling) await refresh().catch(() => {}); // narx yoki egasi o'zgargan bo'lishi mumkin
    }
    busy = false;
    if (!selling) draw();
  }
  function act(what) {
    const url = `/api/game/shuto/${one}/`;
    if (what === 'go') return goTo(one);
    if (what === 'buy') {
      if (!sure) { sure = true; say(''); return draw(); }
      return send(`${url}buy`, { price: priceOf(one) });
    }
    if (what === 'unlist') return send(`${url}sell`, { price: null });
    if (what === 'list') {
      const n = Number($('.bitta input').value.replace(/\D/g, ''));
      return n ? send(`${url}sell`, { price: n }) : say('Narxini yozing', true);
    }
    selling = what === 'sell';
    say('');
    draw();
    if (selling) $('.bitta input').focus();
    return null;
  }

  function back() { // uy varag'idan ro'yxatga
    one = null; sure = selling = false;
    say('');
    draw();
  }

  function build() {
    const ui = document.getElementById('ui');
    const add = (html) => { ui.insertAdjacentHTML('beforeend', html); return ui.lastElementChild; };
    tagBox = add('<div id="uytag"></div>');
    nearBox = add('<button type="button" id="uynear" hidden></button>');
    panel = add('<div id="uy"><header><h1>UYLAR<em>家</em></h1><div class="pul"></div></header><nav></nav><div class="kor"></div><p class="xabar" role="status"></p><footer><button data-do="close"><k>ESC</k>YOPISH</button></footer></div>');
    nearBox.addEventListener('click', () => { nearBox.blur(); if (here) open(here.id); });
    panel.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.tab) { tab = b.dataset.tab; listed = true; back(); $('.kor').scrollTop = 0; } else if (b.dataset.uy) { one = Number(b.dataset.uy); sure = selling = false; say(''); draw(); } else if (b.dataset.do === 'close') close(); else act(b.dataset.do);
    });
    panel.addEventListener('input', (e) => { // 1500000 → 1 500 000
      e.target.value = e.target.value.replace(/\D/g, '').slice(0, 18).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    });

    // Xarita: uylar bitta qatlam bo'lib ustiga chiziladi
    const main = document.querySelector('#map main');
    main.querySelector('canvas').insertAdjacentHTML('afterend', '<canvas class="uyxarita"></canvas>');
    mapBox = main.querySelector('.uyxarita');
    document.querySelector('#map .sp').insertAdjacentHTML('beforebegin', '<div class="card uycard"><small>UYLAR</small><p></p><div class="bt"><button type="button"><k>U</k>UYLAR RO\'YXATI</button></div></div>');
    legend = document.querySelector('#map .uycard p');
    document.querySelector('#map .uycard button').addEventListener('click', () => open());
    document.getElementById('ky').insertAdjacentHTML('beforeend', '<span><k>U</k>UYLAR</span>');

    // O'yinning o'z menyusi va xaritasi ochilganda/yopilganda panel ham yopiladi
    const { menuOpen, mapOpen, rows } = game.app;
    game.app.menuOpen = (v) => { root.classList.remove('uy'); menuOpen(v); };
    game.app.mapOpen = (v) => { root.classList.remove('uy'); mapOpen(v); if (v) refresh().catch(() => {}); };
    game.app.onmap = drawMap; // o'yin xaritasi har chizilganda (yaqinlashtirish, surish) uylar ham qayta chiziladi
    game.app.rows = () => {
      const all = rows();
      all.splice(2, 0, ['Uylar', `${mine().length} ta uyingiz bor`, 'U', () => open()]);
      return [...all, ['Saytga qaytish', '', '', () => { location.href = '/panel#games'; }]];
    };
    // Tugmalar: panel ochiq payt o'yin tugmalari (R — poyga va h.k.) ishlamaydi
    addEventListener('keydown', (e) => {
      if (isOpen()) {
        e.stopImmediatePropagation();
        const typing = e.target.tagName === 'INPUT';
        if (e.code === 'Escape' || (e.code === 'KeyU' && !typing)) { e.preventDefault(); if (selling && e.code === 'Escape') act('cancel'); else if (one !== null && listed && e.code === 'Escape') back(); else close(); } else if (e.key === 'Enter' && typing) act('list'); else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') {
          e.preventDefault();
          const all = [...panel.querySelectorAll('.kor button:not(:disabled)')], i = all.indexOf(document.activeElement);
          all[Math.max(0, Math.min(all.length - 1, i + (e.code === 'ArrowDown' ? 1 : -1)))]?.focus();
        }
        return;
      }
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || game.app.ui === 'photo') return;
      if (e.code === 'KeyU') open(); else if (e.code === 'KeyE' && !game.app.ui && !game.app.rig.fly && here) open(here.id);
    }, true);
  }

  addEventListener('shuto', async () => {
    game = window.shuto;
    build();
    try { await ready; } catch (e) { setTimeout(() => game.toast('Uylar', e.message), 1500); }
    near();
    setInterval(() => { if (!document.hidden && !game.app.ui) near(); }, 200);
    setInterval(() => { if (!document.hidden) refresh().catch(() => {}); }, 60000);
    place();
    const home = mine().find((o) => o.home), touch = root.classList.contains('touch');
    if (touch && innerHeight > innerWidth) setTimeout(() => game.toast('Telefonni yonboshlang', 'Tugmalar shunda sig\'adi'), 1400);
    else if (home && houses.has(home.id)) setTimeout(() => game.toast(houses.get(home.id).a, `Sizning uyingiz — ${touch ? 'MENU ichida' : 'U tugmasida'}`), 1400);
    // Mashinasi yo'q odam shaharning mashinasida yuradi
    if (!game.cars) setTimeout(() => game.toast('Shahar mashinasi', "Mahallada mashina olsangiz, shu yerda o'zingiznikini haydaysiz"), 4800);
  });
})();
