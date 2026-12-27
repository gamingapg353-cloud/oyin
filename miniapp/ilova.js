// Neon poyga mini app: poyga ekrani, jadval, do'st bilan o'yin va AI suhbati. O'qish va «Men» bo'limlari — bolim.js, poyganing o'zi — poyga.js (py/mini_poyga.js dan yig'iladi).
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id), root = document.documentElement;
  const API = location.pathname.startsWith('/mini/') ? '' : root.dataset.api; // saytning o'zida ochilsa — o'sha sayt, Vercel'da — to'liq manzil
  const tg = window.Telegram && window.Telegram.WebApp, init = (tg && tg.initData) || '';
  const has = (v) => !!(tg && tg.isVersionAtLeast && tg.isVersionAtLeast(v));
  const son = (n) => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const xotira = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yopiq */ } } };

  if (tg && init) {
    try { tg.ready(); tg.expand(); if (has('6.9')) { tg.setHeaderColor('#070b18'); tg.setBackgroundColor('#070b18'); } if (has('7.7')) tg.disableVerticalSwipes(); if (has('7.10')) tg.setBottomBarColor('#090f21'); } catch { /* eski Telegram */ }
  }
  const titra = (kind) => { try { if (init && has('6.1')) { if (kind === 'xato' || kind === 'zor') tg.HapticFeedback.notificationOccurred(kind === 'zor' ? 'success' : 'error'); else tg.HapticFeedback.impactOccurred(kind); } } catch { /* yo'q */ } };

  let tostT = 0;
  function tost(text) { const t = $('tost'); t.textContent = text; t.classList.add('bor'); clearTimeout(tostT); tostT = setTimeout(() => t.classList.remove('bor'), 3600); }

  async function so(yol, body = {}, vaqt = 20000) {
    const c = new AbortController(), id = setTimeout(() => c.abort(), vaqt);
    let r;
    try {
      r = await fetch(`${API}/api/mini/${yol}`, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ init, ...body }), signal: c.signal });
    } catch { throw new Error('Internetga ulanib bo\'lmadi. Aloqani tekshirib, qayta urinib ko\'ring.'); } finally { clearTimeout(id); }
    const d = await r.json().catch(() => null);
    if (!r.ok || !d) throw new Error((d && d.error) || 'Sayt javob bermadi. Birozdan keyin qayta urinib ko\'ring.');
    return d;
  }

  // ---------------------------------------------------------------- Holat
  const BEPUL = [{ id: 'porsche', style: 'super', name: 'Porsche 911', color: '#f5b400' }, { id: 'bmw', style: 'sedan', name: 'BMW M5', color: '#1d4ed8' }, { id: 'jiguli', style: 'sedan', name: 'Jiguli', color: '#e8ecef' }];
  let men = null, top = null, garaj = BEPUL, at = 0, chat = [], run = null, turi = 'week', tab = 'poyga', band = false, taklif = null;

  function garajni() {
    const bor = new Set((men ? men.cars : []).map((c) => c.id));
    garaj = [...(men ? men.cars : []).map((c) => ({ ...c, name: c.name.replace(/\(.*?\)/g, '').trim(), own: true })), ...BEPUL.filter((c) => !bor.has(c.id))];
    const id = xotira.get('mini_avto', null); at = Math.max(0, garaj.findIndex((c) => c.id === id));
  }
  function mashinani() {
    const c = garaj[at]; $('mashina-nomi').textContent = c.name; $('mashina-izoh').textContent = c.own ? 'Saytdagi o\'z mashinangiz' : men && men.linked ? 'Hammaga ochiq mashina' : 'Bepul mashina';
    if (window.Poyga && window.Poyga.tayyor()) window.Poyga.mashina(c);
  }
  /** Server yangi holat bersa (pul, sovg'a, vazifa) — hamma joyda yangilanadi. */
  function yangi(m) { if (!m) return; const oldin = men; men = m; if (!oldin || oldin.linked !== m.linked || JSON.stringify(oldin.cars) !== JSON.stringify(m.cars)) { garajni(); mashinani(); } uyni(); }
  function uyni() {
    const best = men ? men.best : xotira.get('mini_rekord', 0), w = top && top.week; $('rekord').textContent = son(best);
    $('orin').textContent = w && w.place ? `${w.place}-o'rin` : '–'; $('qoldi').textContent = men ? `${men.paid} ta` : '–';
    $('t-kunlik').textContent = !men ? 'hammaga bir xil' : men.kun.qoldi ? `${men.kun.qoldi} ta urinish` : 'ertaga yangi yo\'l';
    $('m-hisob').querySelector('i').hidden = !men || !(men.sovga.bor || men.ishlar.some((v) => !v.ol && v.bor >= v.kerak) || (men.ish_all.bor && !men.ish_all.ol));
  }

  const ism = () => (men && (men.linked || men.name)) || '';

  async function kir() {
    if (!init) { $('shior').textContent = 'Sinov rejimi: ball va so\'m yozilishi uchun o\'yinni Telegram botdan oching.'; chizAI(); return; }
    try { const d = await so('boshla', { p: (tg.initDataUnsafe && tg.initDataUnsafe.start_param) || '' }); men = d.me; top = d.top; chat = d.chat; garajni(); mashinani(); manzarani(); uyni(); chizTop(); chizAI(); if (d.taklif) { taklif = d.taklif; taklifni(); } $('shior').textContent = `Salom, ${ism()}! 60 soniya: mashinalarga yaqin o'tsangiz, ball ko'payadi.`; } catch (e) { tost(e.message); setTimeout(() => { if (!men) kir(); }, 8000); }
  }

  // ---------------------------------------------------------------- Sahifalar
  function och(name) {
    if (window.Bolim) window.Bolim.yop();
    if (name === tab) return; tab = name; document.body.dataset.tab = name;
    document.querySelectorAll('[data-view]').forEach((v) => { v.hidden = v.dataset.view !== name; });
    document.querySelectorAll('#menyu button').forEach((b) => { if (b.dataset.tab === name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (window.Poyga && window.Poyga.tayyor()) window.Poyga.toxta(name !== 'poyga');
    try { if (init && has('6.1')) { if (name === 'poyga') tg.BackButton.hide(); else tg.BackButton.show(); } } catch { /* yo'q */ }
    if (name === 'jadval') { chizTop(); if (init) so('top').then((d) => { top = d.top; men = d.me; chizTop(); uyni(); }).catch(() => {}); }
    if (name === 'ai') pastga();
    if (window.Bolim) window.Bolim.och(name);
  }
  document.querySelectorAll('#menyu button').forEach((b) => b.addEventListener('click', () => { titra('light'); och(b.dataset.tab); }));
  try { if (init && has('6.1')) tg.BackButton.onClick(() => { if (!$('kod-oyna').hidden) $('k-yop').click(); else if (!window.Bolim || !window.Bolim.orqaga()) och('poyga'); }); } catch { /* yo'q */ }

  // ---------------------------------------------------------------- Jadval
  function chizTop() {
    const ol = $('top'), d = top && top[turi]; ol.replaceChildren(); $('top-men').hidden = true;
    $('top-izoh').textContent = { week: 'Dushanba kuni yangidan boshlanadi.', kun: 'Bugungi kunlik yo\'l: hammaga bir xil, 3 ta urinish. Birinchi uchlik ertaga so\'m oladi: 3 000, 2 000, 1 000.', guruh: 'Guruhdagi hamma o\'quvchining haftalik balli qo\'shiladi. Hisobingiz ulangan bo\'lsa, ballingiz guruhingizga ham yoziladi.', all: 'Har kimning eng yaxshi natijasi.' }[turi];
    if (!d) { ol.append(el('li', 'bosh', init ? 'Yuklanyapti…' : 'Jadvalni ko\'rish uchun o\'yinni Telegram botdan oching.')); return; }
    if (!d.rows.length) { ol.append(el('li', 'bosh', turi === 'kun' ? 'Bugungi yo\'lda hali hech kim o\'ynamadi. Birinchi bo\'ling!' : turi === 'guruh' ? 'Bu hafta guruhlardan hali hech kim o\'ynamadi.' : 'Bu hafta hali hech kim o\'ynamadi. Birinchi bo\'ling!')); return; }
    d.rows.forEach((r, i) => { const li = el('li', r.me ? 'men' : ''); const kim = el('span', '', r.me ? `${r.name} (siz${r.izoh ? 'niki' : ''})` : r.name); if (r.izoh) kim.append(el('small', 'izoh', ` ${r.izoh}`)); li.append(el('span', '', String(i + 1)), kim, el('b', '', son(r.score))); ol.append(li); });
    if (d.place && d.place > d.rows.length) { $('top-men').textContent = `Siz ${d.place}-o'rindasiz: ${son(d.score)} ball (${d.n} kishidan)`; $('top-men').hidden = false; }
  }
  document.querySelectorAll('[data-top]').forEach((b) => b.addEventListener('click', () => { turi = b.dataset.top; document.querySelectorAll('[data-top]').forEach((x) => x.setAttribute('aria-selected', String(x === b))); chizTop(); }));

  // ---------------------------------------------------------------- Garaj, ovoz
  const almash = (d) => { at = (at + d + garaj.length) % garaj.length; xotira.set('mini_avto', garaj[at].id); titra('light'); mashinani(); };
  $('oldingi').addEventListener('click', () => almash(-1)); $('keyingi').addEventListener('click', () => almash(1));
  let tovush = xotira.get('mini_ovoz', true);
  const tovushni = () => { $('tovush').setAttribute('aria-pressed', String(tovush)); $('tovush').setAttribute('aria-label', tovush ? 'Ovozni o\'chirish' : 'Ovozni yoqish'); if (window.Poyga) window.Poyga.tovush(tovush); };
  $('tovush').addEventListener('click', () => { tovush = !tovush; xotira.set('mini_ovoz', tovush); tovushni(); });

  // ---------------------------------------------------------------- Poyga sozlamasi: yo'l, vaqt, ob-havo, boshqaruv
  const YOL = { aralash: 'Aralash', shahar: 'Shahar', koprik: 'Ko\'prik', tog: 'Tog\'', dengiz: 'Dengiz bo\'yi' }, VAQT = { auto: 'Hozirgidek', tun: 'Tun', tong: 'Tong', kun: 'Kunduz' }, HAVO = { bugun: 'Bugungi', toza: 'Ochiq', yomgir: 'Yomg\'ir', qor: 'Qor', tuman: 'Tuman' }, RUL = { barmoq: 'Barmoq bilan', burash: 'Telefonni burab' };
  const soz = { yol: 'aralash', vaqt: 'auto', havo: 'bugun', rul: 'barmoq', ...xotira.get('mini_soz', {}) };
  const soat = () => new Date(Date.now() + 5 * 36e5).getUTCHours();
  const hozir = () => ({ yol: soz.yol, vaqt: soz.vaqt !== 'auto' ? soz.vaqt : soat() >= 8 && soat() < 18 ? 'kun' : soat() >= 5 && soat() < 20 ? 'tong' : 'tun', havo: soz.havo !== 'bugun' ? soz.havo : (men && men.kun.havo) || 'toza' });
  const manzarani = () => { if (window.Poyga && window.Poyga.tayyor()) window.Poyga.manzara(hozir()); };
  /** Pastdan chiqadigan oyna: sarlavha va ichidagi narsalar. */
  let yopilsa = null;
  function oyna(nom, ...ichi) { $('k-sarlavha').textContent = nom; $('k-ichi').replaceChildren(...ichi); $('k-yop').textContent = 'Yopish'; yopilsa = null; $('kod-oyna').hidden = false; return $('k-ichi'); }
  const tugma = (text, fn, cls = 'katta') => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', () => fn(b)); return b; };
  $('sozla').addEventListener('click', () => {
    const qism = (nom, k, hammasi, keyin) => {
      const d = el('div', 'soz'), q = el('div'); d.append(el('b', '', nom), q);
      Object.entries(hammasi).forEach(([id, t]) => { const b = tugma(t, () => { soz[k] = id; xotira.set('mini_soz', soz); [...q.children].forEach((x) => x.setAttribute('aria-pressed', String(x === b))); titra('light'); manzarani(); if (keyin) keyin(id); }, ''); b.setAttribute('aria-pressed', String(soz[k] === id)); q.append(b); }); return d;
    };
    const kun = men ? `Bugun ${HAVO[men.kun.havo].toLowerCase()}. ` : '';
    oyna('Poyga sozlamalari', qism('Yo\'l', 'yol', YOL), qism('Kun vaqti', 'vaqt', VAQT), qism('Ob-havo', 'havo', HAVO), qism('Boshqaruv', 'rul', RUL, (id) => { if (id === 'burash') rul.ruxsat(); }), el('small', '', `${kun}Ob-havo har kuni o\'zgaradi. Kunlik yo\'lda sozlama hammaga bir xil.`)); $('k-yop').textContent = 'Tayyor';
  });

  // Telefonni burab haydash: og'irlik kuchi qaysi tomonga tortayotganiga qarab
  const rul = {
    bor: 0, on: false, manba: '', daraja: false,
    ber(b, g) { // radian
      const a = (window.screen.orientation && window.screen.orientation.angle) || 0, x = a === 90 ? Math.sin(b) : a === 270 ? -Math.sin(b) : Math.cos(b) * Math.sin(g);
      rul.bor = performance.now(); if (!hud.hidden && rul.on) window.Poyga.sur(Math.max(-1, Math.min(1, Math.asin(Math.max(-1, Math.min(1, x))) / .38)) * 5.95);
    },
    // ikki manba: Telegram'ning o'zi va brauzer; qaysi biri birinchi xabar bersa — o'sha ishlaydi
    brauzer(e) { if (e.beta === null || e.gamma === null || rul.manba === 'tg') return; rul.manba = 'br'; rul.ber(e.beta * Math.PI / 180, e.gamma * Math.PI / 180); },
    telegram() { if (rul.manba === 'br') return; rul.manba = 'tg'; const d = tg.DeviceOrientation; if (Math.abs(d.beta) > 6.4 || Math.abs(d.gamma) > 6.4) rul.daraja = true; const k = rul.daraja ? Math.PI / 180 : 1; rul.ber(d.beta * k, d.gamma * k); },
    async ruxsat() { try { const D = window.DeviceOrientationEvent; if (D && D.requestPermission) await D.requestPermission(); } catch { /* ruxsat yo'q: barmoq bilan */ } },
    yoq() {
      if (soz.rul !== 'burash' || rul.on) return; rul.on = true; rul.bor = 0; rul.manba = ''; addEventListener('deviceorientation', rul.brauzer);
      if (init && has('8.0') && tg.DeviceOrientation) { tg.onEvent('deviceOrientationChanged', rul.telegram); tg.DeviceOrientation.start({ refresh_rate: 20 }); }
      setTimeout(() => { if (rul.on && !rul.bor) { rul.ochir(); tost('Bu telefonda burash sezilmadi: barmoq bilan boshqaring'); } }, 3000);
    },
    ochir() { if (!rul.on) return; rul.on = false; removeEventListener('deviceorientation', rul.brauzer); if (init && has('8.0') && tg.DeviceOrientation) { tg.offEvent('deviceOrientationChanged', rul.telegram); tg.DeviceOrientation.stop(); } },
  };

  // ---------------------------------------------------------------- Poyga
  const hud = $('hud'); let ball = 0, eski = {};
  const yoz = (id, v) => { if (eski[id] !== v) { eski[id] = v; $(id).textContent = v; } };
  function xabar(text, cls) { const s = el('span', cls, text); $('xabar').replaceChildren(s); }
  let poygam = {}, tayyorlash = false; // poygam: hozirgi poyganing turi (oddiy, kunlik, savol, chaqiriq, jonli)
  /** o: {tur, kod, name, score, kech, t}. Oddiy poyga serverni kutmaydi, qolganlarining yo'lini server beradi. */
  async function boshla(o = {}) {
    const P = window.Poyga; if (!P || !P.tayyor() || !hud.hidden || tayyorlash) return; const tur = o.tur || 'oddiy'; let q = { urug: 1 + Math.floor(Math.random() * 2e9), ...hozir() };
    if (soz.rul === 'burash') rul.ruxsat();
    if (tur === 'oddiy') { run = init ? so('poyga', { urug: q.urug, soz: { yol: q.yol, vaqt: q.vaqt, havo: q.havo } }).then((d) => d.run) : Promise.resolve(null); run.catch(() => {}); } else {
      if (!init) { tost('Bu poyga uchun o\'yinni Telegram botdan oching'); return; }
      tayyorlash = true; document.querySelectorAll('.turlar button, #boshla, #n-yana').forEach((b) => { b.disabled = true; });
      try { q = await so('poyga', { tur, kod: o.kod }); run = Promise.resolve(q.run); } catch (e) { tost(e.message); titra('xato'); return; } finally { tayyorlash = false; document.querySelectorAll('.turlar button, #boshla, #n-yana').forEach((b) => { b.disabled = false; }); }
    }
    poygam = { ...o, tur }; $('natija').hidden = true; $('kod-oyna').hidden = true; if (tab !== 'poyga') och('poyga'); else if (window.Bolim) window.Bolim.yop();
    document.body.classList.add('poygada'); hud.hidden = false; eski = {}; $('xabar').replaceChildren(); $('kuchlar').replaceChildren(); $('savol').hidden = true; $('polis').hidden = true; $('raqib').hidden = tur !== 'jonli'; jonlar(3);
    const marta = xotira.get('mini_marta', 0); xotira.set('mini_marta', marta + 1);
    const yoriq = tur === 'savol' ? 'To\'g\'ri javob yozilgan taxta ostidan o\'ting' : tur === 'chaqiriq' ? `${o.name} natijasi: ${son(o.score)} ball` : marta > 4 ? '' : marta > 2 ? 'Tramplindan sakraganda ekranni bosing: mashina aylanadi' : soz.rul === 'burash' ? 'Telefonni chapga-o\'ngga buring, nitro uchun ekranni bosing' : matchMedia('(pointer: coarse)').matches ? 'Barmog\'ingizni chapga-o\'ngga suring' : '← → — qator almashtirish, bo\'sh joy (Space) — nitro';
    $('yoriq').hidden = !yoriq; $('yoriq').textContent = yoriq;
    P.tovush(tovush); if (P.toxtagan()) P.toxta(false); if (tur !== 'jonli') P.raqib(null); rul.yoq();
    P.boshla({ urug: q.urug, yol: q.yol, vaqt: q.vaqt, havo: q.havo, savollar: q.savollar || null, ...(o.kech ? { kech: Math.max(.9, o.kech - (performance.now() - o.t) / 1000) } : {}) }); titra('medium');
  }
  const jonlar = (n) => [...$('jonlar').children].forEach((x, i) => x.classList.toggle('yoq', i >= n));
  $('boshla').addEventListener('click', () => boshla());
  $('n-yana').addEventListener('click', () => { if (poygam.tur === 'jonli' && xona) yanaJonli(); else boshla(poygam.tur === 'kunlik' && men && !men.kun.qoldi ? {} : poygam); });
  document.querySelectorAll('[data-tur]').forEach((b) => b.addEventListener('click', () => { titra('light'); if (b.dataset.tur === 'dost') dostlar(); else boshla({ tur: b.dataset.tur }); }));
  const uyga = () => { chiqJonli(); rul.ochir(); window.Poyga.uyga(); manzarani(); document.body.classList.remove('poygada'); hud.hidden = true; $('natija').hidden = true; $('pauza-oyna').hidden = true; if (window.Poyga.toxtagan()) window.Poyga.toxta(false); uyni(); };
  $('n-uyga').addEventListener('click', uyga);

  function ulan() { // poyga.js tayyor bo'lganda
    const P = window.Poyga;
    P.on('sana', (n) => { const s = el('span', '', n ? String(n) : 'Ketdik!'); if (!n) s.style.fontSize = '66px'; $('sana').replaceChildren(s); titra(n ? 'light' : 'heavy'); if (!n) setTimeout(() => { $('yoriq').hidden = true; }, 3500); });
    P.on('kadr', (g) => {
      if (hud.hidden) return; const qoldi = Math.max(0, P.SECS - g.t); ball = Math.round(g.dist + g.near + g.coins * 25);
      kuchlarni(g); yoz('ball', son(ball)); yoz('tezlik', String(Math.round(g.v * 3.6))); yoz('vaqt', String(Math.ceil(qoldi)));
      const v = (Math.round(qoldi / P.SECS * 200) / 200).toFixed(3); if (eski.yoy !== v) { eski.yoy = v; $('vaqt-yoy').style.setProperty('--v', v); $('vaqt').parentElement.classList.toggle('oz', qoldi <= 10); }
      const n = (Math.round(g.nitro * 60) / 60).toFixed(3); if (eski.nit !== n) { eski.nit = n; $('nitro').firstElementChild.style.setProperty('--v', n); $('nitro').classList.toggle('tayyor', g.nitro >= 1 && !(g.nitT > 0)); }
    });
    P.on('yaqin', ({ b, k }) => { xabar(k > 1 ? `Yaqin o'tdingiz ×${k}  +${b}` : `Yaqin o'tdingiz  +${b}`); titra('light'); });
    P.on('sakradi', () => titra('medium'));
    P.on('qondi', ({ b, n, yomon }) => { if (yomon) { xabar('Teskari qo\'ndingiz', 'qizil'); titra('xato'); } else { xabar(n ? `Havoda ${n} marta aylandingiz  +${b}` : `Sakrash  +${b}`); titra('heavy'); } });
    P.on('ustidan', (b) => { xabar(`Ustidan o'tdingiz  +${b}`); titra('light'); });
    P.on('kuch', (k) => { xabar(['Magnit: tangalar o\'zi keladi', 'Qalqon: bitta zarbadan saqlaydi', 'Vaqt sekinlashdi'][k], 'kok'); titra('medium'); });
    P.on('qalqon', () => { xabar('Qalqon saqlab qoldi', 'kok'); titra('heavy'); });
    P.on('politsiya', (bor) => { $('polis').hidden = !bor; if (bor) titra('heavy'); });
    P.on('tutdi', () => { xabar('Politsiya yetib oldi', 'qizil'); titra('xato'); });
    P.on('qochdi', (b) => { xabar(`Qochib qutuldingiz  +${b}`); titra('zor'); });
    P.on('savol', (q1) => { $('savol').textContent = q1.q; $('savol').hidden = false; $('yoriq').hidden = true; });
    P.on('javob', ({ ok }) => { $('savol').hidden = true; xabar(ok ? 'To\'g\'ri  +150' : 'Xato javob', ok ? '' : 'qizil'); titra(ok ? 'zor' : 'xato'); });
    P.on('balon', () => { xabar('Nitro', 'kok'); titra('medium'); });
    P.on('nitro', () => { xabar('NITRO!', 'kok'); titra('heavy'); });
    P.on('zarba', (n) => { jonlar(n); const c = $('chet'); c.classList.remove('ur'); void c.offsetWidth; c.classList.add('ur'); titra('xato'); if (n) xabar(`Urildingiz: ${n} ta jon qoldi`, 'qizil'); });
    P.on('tugadi', tugadi);
    P.ochil($('maydon'), garaj[at], hozir()).then(() => { taklifni(); $('yukla').style.opacity = 0; setTimeout(() => $('yukla').remove(), 700); $('boshla').disabled = false; mashinani(); tovushni(); if (tab !== 'poyga') P.toxta(true); })
      .catch((e) => { console.error(e); $('yukla').className = 'xato'; $('yukla').lastElementChild.textContent = '3D sahna ochilmadi. Internetni tekshirib, qayta oching. AI va jadval ishlayveradi.'; });
  }
  if (window.Poyga) ulan(); else addEventListener('poyga', ulan, { once: true });

  /** Poyga paytidagi kichik belgilar: kuchlar, politsiya qancha orqada, raqib bilan farq. */
  function kuchlarni(g) {
    const k = [g.mag > 0 && `Magnit ${Math.ceil(g.mag)}`, g.qal && 'Qalqon bor', g.sek > 0 && `Sekin vaqt ${Math.ceil(g.sek)}`].filter(Boolean), j = k.join('|');
    if (eski.kuch !== j) { eski.kuch = j; $('kuchlar').replaceChildren(...k.map((t) => el('span', t[0] === 'Q' ? 'oltin' : '', t))); }
    if (g.pol) yoz('polis', `Politsiya ${Math.round(g.pol.g)} m orqada: nitro bosing yoki yaqin o'ting`);
    if (poygam.tur === 'jonli' && xona && xona.r && g.mode !== 'oyin') yoz('raqibf', 'tayyor'); else if (poygam.tur === 'jonli' && xona && xona.r) { const f = Math.round(xona.r.d + xona.r.v * Math.min(2, (performance.now() - xona.rt) / 1000) - g.dist); $('raqib').className = f > 0 ? 'oldinda' : ''; if (eski.rq !== f) { eski.rq = f; eski.raqibf = ''; $('raqibf').textContent = xona.r.tugadi ? `${son(xona.r.b)} ball` : f > 0 ? `${son(f)} m oldinda` : `${son(-f)} m orqada`; } }
  }

  let sanoq = 0;
  function sana(id, dan, ga) { cancelAnimationFrame(sanoq); const t0 = performance.now(); (function q(t) { const k = Math.min(1, (t - t0) / 700), e = 1 - (1 - k) ** 3; $(id).textContent = son(dan + (ga - dan) * e); if (k < 1) sanoq = requestAnimationFrame(q); })(t0); }
  async function tugadi(r) {
    hud.hidden = true; rul.ochir(); const o = poygam, dost = $('n-dost'); dost.hidden = true; const jami = r.dist + r.near + r.coins * 25, n = $('natija'), som = $('n-som'), bosh = $('n-sarlavha');
    bosh.className = ''; bosh.textContent = r.lives > 0 ? 'Marraga yetdingiz!' : 'Mashina yurmay qoldi'; som.textContent = init ? 'Natija yozilyapti…' : '';
    $('n-qator').replaceChildren(...[['Bosib o\'tilgan yo\'l', `${son(r.dist)} m`, r.dist], ['Yaqin o\'tish va tryuklar', '', r.near], ['Tangalar', `${r.coins} ta`, r.coins * 25], r.sakrash && ['Tramplindan sakrash', '', `${r.sakrash} marta`], r.qochdi && ['Politsiyadan qochish', '', `${r.qochdi} marta`], o.tur === 'savol' && ['To\'g\'ri javoblar', '', `${r.togri} / ${r.javob.length}`]].filter(Boolean).map(([a, b, c]) => { const li = el('li'); li.append(el('span', '', b ? `${a}, ${b}` : a), el('b', '', typeof c === 'string' ? c : `+${son(c)}`)); return li; }));
    $('n-yana').textContent = o.tur === 'jonli' ? 'Yana poyga qilish' : 'Yana bir marta'; $('n-ulash').hidden = o.tur === 'jonli'; $('n-ulash').parentElement.classList.toggle('bitta', o.tur === 'jonli');
    if (o.tur === 'jonli') { dost.hidden = false; dost.textContent = `${o.name || 'Raqib'} marraga yetishi kutilyapti…`; }
    setTimeout(() => { n.hidden = false; sana('n-ball', 0, jami); }, r.lives > 0 ? 500 : 900);
    const rekord = (yangi) => { if (yangi) { bosh.className = 'zor'; bosh.textContent = 'Yangi rekord!'; titra('zor'); } };
    if (!init) { const e = xotira.get('mini_rekord', 0); if (jami > e) { xotira.set('mini_rekord', jami); rekord(e > 0); } som.append(el('small', '', 'So\'m yutish uchun o\'yinni Telegram botdan oching.')); return; }
    try {
      const id = await run, d = await so('natija', { run: id, ...r }); men = d.me; top = d.top; uyni(); rekord(d.record && men.runs > 1);
      if (d.score !== jami) sana('n-ball', jami, d.score);
      if (o.tur === 'jonli' && xona) xona.yozildi = true;
      if (o.tur === 'kunlik') { dost.hidden = false; dost.textContent = `Bugungi eng yaxshi natijangiz ${son(men.kun.best)} ball, ${top.kun.place}-o'rin. ${men.kun.qoldi ? `Yana ${men.kun.qoldi} ta urinish bor.` : 'Urinishlar tugadi, ertaga yangi yo\'l.'}`; if (!men.kun.qoldi) $('n-yana').textContent = 'Oddiy poyga'; }
      if (d.chal) { dost.hidden = false; dost.textContent = d.chal.oz ? `Bu o'zingizning chaqiruvingiz: ${son(d.chal.score)} ball.` : d.chal.yutdi ? `Yutdingiz! ${d.chal.name} ${son(d.chal.score)} ball yig'gan edi.` : `${d.chal.name} hali oldinda: ${son(d.chal.score)} ball. Yana urinib ko'ring!`; if (d.chal.yutdi && !d.chal.oz) titra('zor'); }
      som.replaceChildren(); const joy = top.week.place ? `Shu hafta ${top.week.place}-o'rindasiz.` : '';
      if (d.pay) { const p = el('span', '', ''); p.append(el('b', '', `+${son(d.pay)} so'm`)); som.append(p, el('small', '', `${men.linked ? 'Saytdagi hisobingizga tushdi.' : `Jami ${son(men.wait)} so'm kutib turibdi: bosh sahifada saytdagi hisobingizni ulang.`} ${joy}`)); } else som.append(el('small', '', men.paid ? `Bu safar so'm berilmadi. ${joy}` : `Bugungi so'mli poygalar tugadi, ertaga yana ochiladi. ${joy}`));
    } catch (e) { som.replaceChildren(el('small', '', e.message)); }
  }
  const ulashish = (url, matn1) => { const u = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(matn1)}`; if (init && has('6.1')) tg.openTelegramLink(u); else window.open(u, '_blank', 'noopener'); };
  /** Oxirgi natijadan chaqiruv: do'st aynan shu yo'lda o'ynaydi. */
  async function chaqir(b) {
    if (!init) { ulashish(location.origin + location.pathname, `Neon poygada ${$('n-ball').textContent} ball yig'dim. Meni yutib ko'r!`); return; }
    b.disabled = true; try { const d = await so('chaqir'); ulashish(d.url, `Neon poygada ${son(d.score)} ball yig'dim. Aynan shu yo'lda mening ballimdan o'tib ko'r!`); } catch (e) { tost(e.message); } finally { b.disabled = false; }
  }
  $('n-ulash').addEventListener('click', () => chaqir($('n-ulash')));

  // ---------------------------------------------------------------- Do'st bilan: jonli 1 ga 1 va chaqiruv
  let xona = null, xonaT = 0; // xona: {kod, raund, r: raqibning oxirgi holati, rt: qachon keldi, yozildi}
  function dostlar() {
    if (!init) { tost('Do\'st bilan o\'ynash uchun o\'yinni Telegram botdan oching'); return; }
    oyna('Do\'st bilan poyga', el('small', '', 'Ikkovingiz bir vaqtda, bir xil yo\'lda poyga qilasiz va bir-biringizni ko\'rasiz.'), tugma('Do\'stni jonli poygaga chaqirish', () => jonli('och')), tugma('Tasodifiy raqib topish', () => jonli('top'), 'kichik xira'),
      tugma('Oxirgi natijam bilan chaqirish', (b) => chaqir(b), 'kichik xira'), el('small', '', 'Oxirgisida do\'stingiz xohlagan paytida o\'ynaydi va ballingizdan o\'tishga urinadi.'));
  }
  const mashinam = () => { const c = garaj[at]; return { id: c.id, style: c.style, color: c.color }; };
  async function jonli(amal, kod) {
    chiqJonli(); oyna('Jonli poyga', el('small', '', 'Xona ochilyapti…')); yopilsa = chiqJonli;
    try {
      const d = await so('jonli', { amal, kod, mashina: mashinam() }); xona = { kod: d.kod, raund: 0, r: null, rt: 0, yozildi: false };
      if (d.kech === null) {
        const kut = el('div', 'yozyapti'); kut.style.justifyContent = 'center'; kut.append(el('i'), el('i'), el('i'));
        if (amal === 'top') oyna('Raqib qidirilyapti', kut, el('small', '', 'Hozir o\'yinda bo\'lgan birov ham «Tasodifiy raqib»ni bossa, poyga darrov boshlanadi.'));
        else { const link = () => ulashish(d.url, `${ism()} sizni jonli neon poygaga chaqiryapti. Hoziroq kiring!`); oyna('Do\'stingiz kutilyapti', kut, tugma('Havolani yuborish', link), el('small', '', 'Do\'stingiz havolani bosishi bilan poyga o\'zi boshlanadi. Shu oynani yopmang.')); }
        $('k-yop').textContent = 'Bekor qilish'; yopilsa = chiqJonli;
      }
      jonliHolat(d); aylan();
    } catch (e) { xona = null; oyna('Jonli poyga', el('small', '', e.message)); }
  }
  function aylan() { clearTimeout(xonaT); if (!xona) return; const x = xona; xonaT = setTimeout(async () => {
    const g = window.Poyga.holat, oyinda = !hud.hidden && poygam.tur === 'jonli';
    try { const d = await so('jonli', { kod: x.kod, ...(oyinda ? { d: Math.round(g.dist), x: Math.round(g.x * 100) / 100, v: Math.round(g.v * 10) / 10, l: g.lives, b: ball } : {}) }, 8000); if (xona === x) { x.xato = 0; jonliHolat(d); } } catch (e) { x.xato = (x.xato || 0) + 1; if (xona === x && x.xato > 4) { xona = null; if (hud.hidden && !$('kod-oyna').hidden) oyna('Jonli poyga', el('small', '', e.message)); } }
    if (xona === x) aylan();
  }, 1000); }
  function jonliHolat(d) {
    const x = xona, r = d.raqib; if (!x) return;
    if (r) { x.r = r; x.rt = performance.now() - r.ago * 1000; x.nom = r.name; $('raqib').firstElementChild.textContent = r.name; if (!hud.hidden) window.Poyga.raqibHolat({ dist: r.d + r.v * r.ago, x: r.x, v: r.v }); }
    if (d.kech !== null && d.raund !== x.raund && d.kech > -4) { x.raund = d.raund; x.yozildi = false; if (!hud.hidden) return; window.Poyga.raqib(r.mashina); boshla({ tur: 'jonli', kod: x.kod, name: r.name, kech: Math.max(.9, d.kech), t: performance.now() }); return; }
    if (d.pay) { tost(`G'alaba uchun +${son(d.pay)} so'm`); so('top').then((q1) => { men = q1.me; top = q1.top; uyni(); }).catch(() => {}); }
    if (d.natija && hud.hidden && !$('natija').hidden && x.korsat !== d.raund) {
      x.korsat = d.raund; const t = $('n-dost'), b = `${r.name}: ${son(r.b)} ball.`; t.hidden = false; t.textContent = r.ketdi ? `${r.name} poygadan chiqib ketdi. G'alaba sizniki!` : d.natija === 'durang' ? `Durang! ${b}` : d.natija === 'mag\'lub' ? `Bu safar ${r.name} yutdi. ${b}` : `Siz yutdingiz! ${b}`; titra(d.natija === 'mag\'lub' ? 'xato' : 'zor');
    }
    if (r && r.yana && hud.hidden && x.yana !== d.raund) { x.yana = d.raund; tost(`${r.name} yana poyga qilmoqchi`); }
  }
  async function yanaJonli() { const b = $('n-yana'); if (xona.r && xona.r.ketdi) { dostlar(); return; } b.textContent = 'Raqib kutilyapti…'; try { jonliHolat(await so('jonli', { kod: xona.kod, amal: 'yana' })); } catch (e) { tost(e.message); xona = null; } }
  function chiqJonli() { clearTimeout(xonaT); if (!xona) return; const k = xona.kod; xona = null; so('jonli', { kod: k, amal: 'chiq' }).catch(() => {}); if (window.Poyga && window.Poyga.tayyor()) window.Poyga.raqib(null); }
  /** Havola bilan ochilgan: chaqiruv yoki jonli xona. */
  function taklifni() {
    const t = taklif; if (!t) return; if (t.xato) { tost(t.xato); taklif = null; return; }
    if (!window.Poyga || !window.Poyga.tayyor()) return; taklif = null;
    if (t.tur === 'jonli') oyna(t.name ? `${t.name} sizni poygaga chaqiryapti` : 'Jonli poyga', el('small', '', 'Bosishingiz bilan ikkovingizda poyga boshlanadi.'), tugma('Poygaga kirish', () => jonli('kir', t.kod)));
    else oyna(t.oz ? 'Bu sizning chaqiruvingiz' : `${t.name} sizni chaqirdi`, el('div', 'kod-son', `${son(t.score)} ball`), el('small', '', `Yo'l: ${YOL[t.yol].toLowerCase()}. Vaqt: ${VAQT[t.vaqt].toLowerCase()}. Ob-havo: ${HAVO[t.havo].toLowerCase()}. Siz ham aynan shu yo'lda o'ynaysiz.`), tugma('Poygani boshlash', () => boshla(t)));
  }

  // Boshqaruv: suriladi — mashina barmoqqa ergashadi, tez bosib qo'yilsa — bitta qatorga o'tadi
  let q = null; const maydon = $('maydon');
  maydon.addEventListener('pointerdown', (e) => { if (hud.hidden) return; q = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: window.Poyga.holat.tx, t: performance.now(), sur: false }; try { maydon.setPointerCapture(e.pointerId); } catch { /* yo'q */ } });
  maydon.addEventListener('pointermove', (e) => { if (!q || q.id !== e.pointerId) return; const dx = e.clientX - q.x; if (Math.abs(dx) > 8) q.sur = true; if (q.sur && !rul.on) window.Poyga.sur(q.tx + dx * 15.5 / Math.min(innerWidth, 520)); });
  const qoy = (e) => { if (!q || q.id !== e.pointerId) return; if (!q.sur && e.type === 'pointerup' && performance.now() - q.t < 260) { if (window.Poyga.holat.y > .5 || rul.on) window.Poyga.bos(); else window.Poyga.yolak(e.clientX < innerWidth / 2 ? -1 : 1); } q = null; };
  maydon.addEventListener('pointerup', qoy); maydon.addEventListener('pointercancel', qoy);
  const nitro = () => { if (!hud.hidden) window.Poyga.bos(); };
  $('nitro').addEventListener('pointerdown', (e) => { e.preventDefault(); nitro(); }); $('nitro').addEventListener('click', (e) => { if (!e.detail) nitro(); });
  let ushT = 0; const tomon = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }, bosiq = new Set();
  addEventListener('keydown', (e) => {
    if (hud.hidden || !$('pauza-oyna').hidden) return; const d = tomon[e.code];
    if (d) { e.preventDefault(); if (e.repeat) return; bosiq.add(e.code); window.Poyga.yolak(d); clearTimeout(ushT); ushT = setTimeout(() => { if (bosiq.has(e.code)) window.Poyga.ushla(d); }, 230); }
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); nitro(); }
    if (e.code === 'Escape') pauza();
  });
  addEventListener('keyup', (e) => { bosiq.delete(e.code); if (tomon[e.code] && window.Poyga) window.Poyga.ushla(0); });

  function pauza() { if (hud.hidden || !$('pauza-oyna').hidden) return; window.Poyga.toxta(true); window.Poyga.ushla(0); $('pauza-oyna').hidden = false; $('p-davom').focus({ preventScroll: true }); }
  $('pauza').addEventListener('click', pauza);
  $('p-davom').addEventListener('click', () => { $('pauza-oyna').hidden = true; window.Poyga.toxta(false); });
  $('p-chiq').addEventListener('click', uyga);
  document.addEventListener('visibilitychange', () => { const P = window.Poyga; if (!P || !P.tayyor()) return; if (document.hidden) { if (!hud.hidden) pauza(); else P.toxta(true); } else if (hud.hidden && tab === 'poyga') P.toxta(false); });

  // ---------------------------------------------------------------- Saytdagi hisobga ulash
  $('k-yop').addEventListener('click', () => { $('kod-oyna').hidden = true; const f = yopilsa; yopilsa = null; if (f) f(); });
  const qaytaOl = () => so('top').then((d) => { top = d.top; yangi(d.me); if (window.Bolim) window.Bolim.och(tab); }).catch(() => {});
  async function hisobniUla() {
    const b = oyna(''); yopilsa = qaytaOl;
    if (men.linked) {
      $('k-sarlavha').textContent = `Ulangan: ${men.linked}`; const uz = el('button', 'katta', 'Uzib qo\'yish'); uz.type = 'button';
      uz.addEventListener('click', async () => { uz.disabled = true; try { yangi((await so('uz')).me); $('k-yop').click(); tost('Hisob uzildi'); } catch (e) { uz.disabled = false; tost(e.message); } });
      b.append(el('small', '', 'Poygada yutgan so\'mingiz shu hisobga tushadi. Uzsangiz, so\'m yangi hisob ulanguncha yig\'ilib turadi.'), uz); return;
    }
    $('k-sarlavha').textContent = 'Saytdagi hisobga ulash'; b.append(el('small', '', 'Kod olinyapti…'));
    try {
      const d = await so('kod'), ol = el('ol'), manzil = d.url.replace(/^https?:\/\//, '');
      const q1 = el('li', '', 'Saytga o\'zingiz o\'ynaydigan qurilmada kiring'), q2 = el('li', '', 'Shu manzilni oching: '), q3 = el('li', '', 'Kodni yozib, «Ulash»ni bosing'); q2.append(el('b', '', manzil)); ol.append(q1, q2, q3);
      const ochiq = el('button', 'katta', 'Shu telefonda ochish'); ochiq.type = 'button'; ochiq.addEventListener('click', () => { const u = `${d.url}?kod=${d.code}`; if (has('6.1')) tg.openLink(u); else window.open(u, '_blank', 'noopener'); });
      b.replaceChildren(el('div', 'kod-son', d.code), ol, ochiq, el('small', '', `Kod ${d.minutes} daqiqa ishlaydi. Uni boshqalarga bermang.`));
    } catch (e) { b.replaceChildren(el('small', '', e.message)); }
  }

  // ---------------------------------------------------------------- AI
  /** AI javobi: qalin yozuv, ro'yxat, sarlavha va kod. Hech qachon HTML sifatida qo'yilmaydi. */
  function matn(text) {
    const out = document.createDocumentFragment(); let royxat = null, gap = null;
    const ichki = (to, s) => { for (const p of s.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/)) { if (!p) continue; if (p[0] === '`' && p.length > 2) to.append(el('code', '', p.slice(1, -1))); else if (p.startsWith('**') && p.length > 4) to.append(el('b', '', p.slice(2, -2))); else to.append(p); } };
    text.split(/(```[\s\S]*?(?:```|$))/).forEach((blok) => {
      if (blok.startsWith('```')) {
        const m = /^```([\w+#-]*)[ \t]*\n?([\s\S]*?)(?:```)?$/.exec(blok), k = el('div', 'kod'), h = el('div'), nus = el('button', '', 'Nusxalash'), pre = el('pre'); nus.type = 'button'; royxat = gap = null;
        nus.addEventListener('click', () => { const ok = () => { nus.textContent = 'Nusxalandi'; setTimeout(() => { nus.textContent = 'Nusxalash'; }, 1600); }; (navigator.clipboard ? navigator.clipboard.writeText(m[2]) : Promise.reject()).then(ok, () => { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); if (document.execCommand('copy')) ok(); }); });
        h.append(el('span', '', m[1] || 'kod'), nus); pre.append(el('code', '', m[2].replace(/\n$/, ''))); k.append(h, pre); out.append(k); return;
      }
      blok.split('\n').forEach((q0) => {
        const s = q0.trim(); if (!s) { royxat = gap = null; return; }
        const b = /^(?:[-*•]|(\d+)[.)])\s+(.*)$/.exec(s), h = /^#{1,4}\s+(.*)$/.exec(s);
        if (h) { const x = el('h3'); ichki(x, h[1]); out.append(x); royxat = gap = null; } else if (b) { const tag = b[1] ? 'ol' : 'ul'; if (!royxat || royxat.localName !== tag) { royxat = el(tag); if (b[1] && b[1] !== '1') royxat.start = Number(b[1]); out.append(royxat); } const li = el('li'); ichki(li, b[2]); royxat.append(li); gap = null; } else if (gap) { gap.append(el('br')); ichki(gap, s); } else { gap = el('p'); ichki(gap, s); out.append(gap); royxat = null; }
      });
    });
    return out;
  }
  const MISOL = ['Men kimman va nechta so\'mim bor?', 'Poygada ko\'p ball yig\'ish siri nima?', 'Flexbox nima? Sodda qilib tushuntir', 'Menga Python\'dan bitta savol ber'];
  const pastga = () => { const s = $('suhbat'); s.scrollTop = s.scrollHeight; };
  function pufak(m) { const d = el('div', `gap ${m.r === 'me' ? 'men' : 'u'}`); if (m.r === 'me') { if (m.rasm) { const i = el('img'); i.src = m.rasm; i.alt = ''; d.append(i); } else if (m.f) d.append(el('span', 'fayl', m.f === 'rasm' ? 'Rasm' : 'Ovozli xabar')); d.append(m.t); } else d.append(matn(m.t)); return d; }
  function chizAI() {
    const s = $('suhbat'); s.replaceChildren(...chat.map(pufak)); $('ai-tozala').hidden = !chat.length; $('ai-qoldi').textContent = !init ? '' : men && men.ai === null ? 'Savollar cheklanmagan' : men ? `Bugun yana ${men.ai} ta savol` : '';
    if (!chat.length) {
      const w = el('div', 'salom'); w.append(el('p', '', init ? `${ism() ? `Salom, ${ism()}! ` : ''}Dars, kod yoki o'yin haqida so'rang. Vazifa rasmini yuborsangiz yoki ovoz bilan so'rasangiz ham bo'ladi.` : 'AI bilan yozishish uchun o\'yinni Telegram botdan oching.'));
      if (init) MISOL.forEach((t) => { const b = el('button', '', t); b.type = 'button'; b.addEventListener('click', () => yubor(t)); w.append(b); }); s.append(w);
    }
    pastga();
  }
  const kirit = $('ai-matn'), forma = $('ai-forma'), jonat = forma.querySelector('[type="submit"]'); let rasm = null;
  const boy = () => { kirit.style.height = 'auto'; kirit.style.height = `${Math.min(132, kirit.scrollHeight + 2)}px`; jonat.disabled = band || !init || (!kirit.value.trim() && !rasm); forma.classList.toggle('bosh', !kirit.value.trim() && !rasm); $('ai-rasm').disabled = $('ai-ovoz').disabled = band || !init; };
  function rasmni(v) { rasm = v; $('ai-ilova').hidden = !v; if (v) $('ai-ilova').firstElementChild.src = v; boy(); }
  async function yubor(text, ovoz) {
    text = text.trim(); const r1 = rasm; if ((!text && !r1 && !ovoz) || band || !init) return; band = true; kirit.value = ''; rasmni(null); titra('light');
    const s = $('suhbat'); if (!chat.length) s.replaceChildren(); let men1 = pufak({ r: 'me', t: text || (ovoz ? 'Ovozli xabar' : ''), rasm: r1 }); const kut = el('div', 'yozyapti'); kut.setAttribute('aria-label', 'AI yozyapti'); kut.append(el('i'), el('i'), el('i')); s.append(men1, kut); pastga();
    try {
      const d = await so('ai', { text, rasm: r1 || undefined, ovoz: ovoz || undefined }, 100000); const m1 = d.savol || { r: 'me', t: text }; chat.push(m1, { r: 'ai', t: d.text }); if (men) men.ai = d.left;
      if (ovoz) { const y = pufak(m1); men1.replaceWith(y); men1 = y; }
      const j = pufak({ r: 'ai', t: d.text }); kut.replaceWith(j); $('ai-tozala').hidden = false; $('ai-qoldi').textContent = d.left === null ? 'Savollar cheklanmagan' : `Bugun yana ${d.left} ta savol`; s.scrollTop = Math.min(s.scrollHeight, men1.offsetTop - s.offsetTop - 8);
    } catch (e) { kut.remove(); men1.remove(); kirit.value = text; rasmni(r1); if (!chat.length) chizAI(); tost(e.message); titra('xato'); } finally { band = false; boy(); }
  }
  /** Rasm tarmoqni bandlamasin: eng uzun tomoni 1600 pikselgacha kichraytiriladi. */
  async function kichraytir(fayl, eng = 1600) {
    const u = URL.createObjectURL(fayl);
    try { const i = new Image(); i.src = u; await i.decode(); const k = Math.min(1, eng / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .85); } catch { throw new Error('Bu rasm ochilmadi. Boshqa rasm tanlang.'); } finally { URL.revokeObjectURL(u); }
  }
  $('ai-rasm').addEventListener('click', () => $('ai-fayl').click()); $('ai-ilova').querySelector('button').addEventListener('click', () => rasmni(null));
  $('ai-fayl').addEventListener('change', async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { rasmni(await kichraytir(f)); } catch (x) { tost(x.message); } });
  // Ovozli xabar: yozib olinadi va oddiy WAV qilib yuboriladi (AI hamma telefondagini bir xil eshitadi)
  let yozuv = null;
  async function wav(blob) {
    const A = window.AudioContext || window.webkitAudioContext, a = new A(), b = await a.decodeAudioData(await blob.arrayBuffer()); a.close(); const n = Math.min(Math.ceil(b.duration * 16000), 16000 * 90), o = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, n, 16000), m = o.createBufferSource(); m.buffer = b; m.connect(o.destination); m.start();
    const d = (await o.startRendering()).getChannelData(0), v = new DataView(new ArrayBuffer(44 + n * 2)), t = (p, x) => [...x].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0))); t(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i += 1) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true); return new Promise((ok, yoq) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = yoq; r.readAsDataURL(new Blob([v], { type: 'audio/wav' })); });
  }
  $('ai-ovoz').addEventListener('click', async () => {
    const b = $('ai-ovoz'); if (yozuv) { yozuv.stop(); return; } let oqim;
    try { oqim = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { tost('Mikrofonga ruxsat berilmadi. Telegram sozlamasidan ruxsat bering yoki savolni yozing.'); return; }
    const bolak = []; yozuv = new MediaRecorder(oqim); const t0 = performance.now(), chek = setTimeout(() => yozuv && yozuv.stop(), 60000), soniya = setInterval(() => { const s1 = Math.floor((performance.now() - t0) / 1000); kirit.placeholder = `Yozilyapti… ${Math.floor(s1 / 60)}:${String(s1 % 60).padStart(2, '0')}`; }, 500);
    b.classList.add('yozyapti-o'); b.setAttribute('aria-label', 'Yozishni tugatish va yuborish'); titra('medium'); kirit.placeholder = 'Gapiring…';
    yozuv.addEventListener('dataavailable', (e) => { if (e.data.size) bolak.push(e.data); });
    yozuv.addEventListener('stop', async () => {
      const tur = yozuv.mimeType; clearTimeout(chek); clearInterval(soniya); yozuv = null; oqim.getTracks().forEach((x) => x.stop()); b.classList.remove('yozyapti-o'); b.setAttribute('aria-label', 'Ovozli xabar'); kirit.placeholder = 'Savolingizni yozing';
      if (performance.now() - t0 < 700) { tost('Juda qisqa. Bosib, savolingizni ayting, keyin yana bosing.'); return; }
      try { yubor('', await wav(new Blob(bolak, { type: tur }))); } catch { tost('Ovoz o\'qilmadi. Qayta urinib ko\'ring.'); }
    });
    yozuv.start();
  });
  $('ai-forma').addEventListener('submit', (e) => { e.preventDefault(); yubor(kirit.value); });
  kirit.addEventListener('input', boy);
  kirit.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !matchMedia('(pointer: coarse)').matches) { e.preventDefault(); yubor(kirit.value); } });
  kirit.addEventListener('focus', () => { if (matchMedia('(pointer: coarse)').matches) { document.body.classList.add('klaviatura'); setTimeout(pastga, 300); } });
  kirit.addEventListener('blur', () => document.body.classList.remove('klaviatura'));
  $('ai-tozala').addEventListener('click', () => {
    const ha = () => so('ai/tozala').then(() => { chat = []; chizAI(); }).catch((e) => tost(e.message));
    if (init && has('6.2')) tg.showConfirm('Suhbat o\'chirilsinmi?', (ok) => { if (ok) ha(); }); else if (window.confirm('Suhbat o\'chirilsinmi?')) ha();
  });

  /** bolim.js uchun: umumiy yordamchilar va holat. */
  window.Mini = { $, so, el, son, tost, titra, tugma, oyna, matn, kichraytir, xotira, init, tg, has, yangi, och, hisobniUla, ulashish, get men() { return men; }, get tab() { return tab; }, get oyinda() { return !hud.hidden; } };
  garajni(); mashinani(); uyni(); boy(); tovushni(); kir();
})();
