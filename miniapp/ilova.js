// Neon poyga mini app: sahifalar, server bilan aloqa va AI suhbati. Poyganing o'zi — poyga.js (py/mini_poyga.js dan yig'iladi).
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
  let men = null, top = null, garaj = BEPUL, at = 0, chat = [], run = null, turi = 'week', tab = 'poyga', band = false;

  function garajni() {
    const bor = new Set((men ? men.cars : []).map((c) => c.id));
    garaj = [...(men ? men.cars : []).map((c) => ({ ...c, name: c.name.replace(/\(.*?\)/g, '').trim(), own: true })), ...BEPUL.filter((c) => !bor.has(c.id))];
    const id = xotira.get('mini_avto', null); at = Math.max(0, garaj.findIndex((c) => c.id === id));
  }
  function mashinani() {
    const c = garaj[at]; $('mashina-nomi').textContent = c.name; $('mashina-izoh').textContent = c.own ? 'Saytdagi o\'z mashinangiz' : men && men.linked ? 'Hammaga ochiq mashina' : 'Bepul mashina';
    if (window.Poyga && window.Poyga.tayyor()) window.Poyga.mashina(c);
  }
  function uyni() {
    const best = men ? men.best : xotira.get('mini_rekord', 0), w = top && top.week; $('rekord').textContent = son(best);
    $('orin').textContent = w && w.place ? `${w.place}-o'rin` : '–'; $('qoldi').textContent = men ? `${men.paid} ta` : '–';
    const u = $('ulash'); u.hidden = !men; if (!men) return;
    if (men.linked) { $('ulash-nom').textContent = men.linked; $('ulash-izoh').textContent = `Saytdagi hisob: ${men.money > 1e15 ? 'cheksiz' : son(men.money)} so'm${men.x2 ? ' · hozir 2 barobar pul' : ''}`; } else { $('ulash-nom').textContent = 'Saytdagi hisobga ulash'; $('ulash-izoh').textContent = men.wait ? `${son(men.wait)} so'm sizni kutib turibdi` : 'So\'m hisobingizga tushadi, o\'z mashinangizda poyga qilasiz'; }
  }

  const ism = () => (men && (men.linked || men.name)) || '';

  async function kir() {
    if (!init) { $('shior').textContent = 'Sinov rejimi: ball va so\'m yozilishi uchun o\'yinni Telegram botdan oching.'; chizAI(); return; }
    try { const d = await so('boshla'); men = d.me; top = d.top; chat = d.chat; garajni(); mashinani(); uyni(); chizTop(); chizAI(); $('shior').textContent = `Salom, ${ism()}! 60 soniya: mashinalarga yaqin o'tsangiz, ball ko'payadi.`; } catch (e) { tost(e.message); setTimeout(() => { if (!men) kir(); }, 8000); }
  }

  // ---------------------------------------------------------------- Sahifalar
  function och(name) {
    if (name === tab) return; tab = name; document.body.dataset.tab = name;
    document.querySelectorAll('[data-view]').forEach((v) => { v.hidden = v.dataset.view !== name; });
    document.querySelectorAll('#menyu button').forEach((b) => { if (b.dataset.tab === name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (window.Poyga && window.Poyga.tayyor()) window.Poyga.toxta(name !== 'poyga');
    try { if (init && has('6.1')) { if (name === 'poyga') tg.BackButton.hide(); else tg.BackButton.show(); } } catch { /* yo'q */ }
    if (name === 'jadval') { chizTop(); if (init) so('top').then((d) => { top = d.top; men = d.me; chizTop(); uyni(); }).catch(() => {}); }
    if (name === 'ai') pastga();
  }
  document.querySelectorAll('#menyu button').forEach((b) => b.addEventListener('click', () => { titra('light'); och(b.dataset.tab); }));
  try { if (init && has('6.1')) tg.BackButton.onClick(() => { if (!$('kod-oyna').hidden) $('kod-oyna').hidden = true; else och('poyga'); }); } catch { /* yo'q */ }

  // ---------------------------------------------------------------- Jadval
  function chizTop() {
    const ol = $('top'), d = top && top[turi]; ol.replaceChildren(); $('top-men').hidden = true;
    if (!d) { ol.append(el('li', 'bosh', init ? 'Yuklanyapti…' : 'Jadvalni ko\'rish uchun o\'yinni Telegram botdan oching.')); return; }
    if (!d.rows.length) { ol.append(el('li', 'bosh', 'Bu hafta hali hech kim o\'ynamadi. Birinchi bo\'ling!')); return; }
    d.rows.forEach((r, i) => { const li = el('li', r.me ? 'men' : ''); li.append(el('span', '', String(i + 1)), el('span', '', r.me ? `${r.name} (siz)` : r.name), el('b', '', son(r.score))); ol.append(li); });
    if (d.place && d.place > d.rows.length) { $('top-men').textContent = `Siz ${d.place}-o'rindasiz: ${son(d.score)} ball (${d.n} kishidan)`; $('top-men').hidden = false; }
  }
  document.querySelectorAll('[data-top]').forEach((b) => b.addEventListener('click', () => { turi = b.dataset.top; document.querySelectorAll('[data-top]').forEach((x) => x.setAttribute('aria-selected', String(x === b))); chizTop(); }));

  // ---------------------------------------------------------------- Garaj, ovoz
  const almash = (d) => { at = (at + d + garaj.length) % garaj.length; xotira.set('mini_avto', garaj[at].id); titra('light'); mashinani(); };
  $('oldingi').addEventListener('click', () => almash(-1)); $('keyingi').addEventListener('click', () => almash(1));
  let tovush = xotira.get('mini_ovoz', true);
  const tovushni = () => { $('tovush').setAttribute('aria-pressed', String(tovush)); $('tovush').setAttribute('aria-label', tovush ? 'Ovozni o\'chirish' : 'Ovozni yoqish'); if (window.Poyga) window.Poyga.tovush(tovush); };
  $('tovush').addEventListener('click', () => { tovush = !tovush; xotira.set('mini_ovoz', tovush); tovushni(); });

  // ---------------------------------------------------------------- Poyga
  const hud = $('hud'); let ball = 0, eski = {};
  const yoz = (id, v) => { if (eski[id] !== v) { eski[id] = v; $(id).textContent = v; } };
  function xabar(text, cls) { const s = el('span', cls, text); $('xabar').replaceChildren(s); }
  function boshla() {
    const P = window.Poyga; if (!P || !P.tayyor() || !hud.hidden) return;
    $('natija').hidden = true; if (tab !== 'poyga') och('poyga'); document.body.classList.add('poygada'); hud.hidden = false; eski = {}; $('xabar').replaceChildren(); jonlar(3);
    const marta = xotira.get('mini_marta', 0); xotira.set('mini_marta', marta + 1);
    $('yoriq').hidden = marta > 2; $('yoriq').textContent = matchMedia('(pointer: coarse)').matches ? 'Barmog\'ingizni chapga-o\'ngga suring' : '← → — qator almashtirish, bo\'sh joy (Space) — nitro';
    run = init ? so('poyga').then((d) => d.run) : Promise.resolve(null); run.catch(() => {});
    P.tovush(tovush); P.boshla(); titra('medium');
  }
  const jonlar = (n) => [...$('jonlar').children].forEach((x, i) => x.classList.toggle('yoq', i >= n));
  $('boshla').addEventListener('click', boshla); $('n-yana').addEventListener('click', boshla);
  const uyga = () => { window.Poyga.uyga(); document.body.classList.remove('poygada'); hud.hidden = true; $('natija').hidden = true; $('pauza-oyna').hidden = true; if (window.Poyga.toxtagan()) window.Poyga.toxta(false); uyni(); };
  $('n-uyga').addEventListener('click', uyga);

  function ulan() { // poyga.js tayyor bo'lganda
    const P = window.Poyga;
    P.on('sana', (n) => { const s = el('span', '', n ? String(n) : 'Ketdik!'); if (!n) s.style.fontSize = '66px'; $('sana').replaceChildren(s); titra(n ? 'light' : 'heavy'); if (!n) setTimeout(() => { $('yoriq').hidden = true; }, 3500); });
    P.on('kadr', (g) => {
      if (hud.hidden) return; const qoldi = Math.max(0, P.SECS - g.t); ball = Math.round(g.dist + g.near + g.coins * 25);
      yoz('ball', son(ball)); yoz('tezlik', String(Math.round(g.v * 3.6))); yoz('vaqt', String(Math.ceil(qoldi)));
      const v = (Math.round(qoldi / P.SECS * 200) / 200).toFixed(3); if (eski.yoy !== v) { eski.yoy = v; $('vaqt-yoy').style.setProperty('--v', v); $('vaqt').parentElement.classList.toggle('oz', qoldi <= 10); }
      const n = (Math.round(g.nitro * 60) / 60).toFixed(3); if (eski.nit !== n) { eski.nit = n; $('nitro').firstElementChild.style.setProperty('--v', n); $('nitro').classList.toggle('tayyor', g.nitro >= 1 && !(g.nitT > 0)); }
    });
    P.on('yaqin', ({ b, k }) => { xabar(k > 1 ? `Yaqin o'tdingiz ×${k}  +${b}` : `Yaqin o'tdingiz  +${b}`); titra('light'); });
    P.on('balon', () => { xabar('Nitro', 'kok'); titra('medium'); });
    P.on('nitro', () => { xabar('NITRO!', 'kok'); titra('heavy'); });
    P.on('zarba', (n) => { jonlar(n); const c = $('chet'); c.classList.remove('ur'); void c.offsetWidth; c.classList.add('ur'); titra('xato'); if (n) xabar(`Urildingiz: ${n} ta jon qoldi`, 'qizil'); });
    P.on('tugadi', tugadi);
    P.ochil($('maydon'), garaj[at]).then(() => { $('yukla').style.opacity = 0; setTimeout(() => $('yukla').remove(), 700); $('boshla').disabled = false; mashinani(); tovushni(); if (tab !== 'poyga') P.toxta(true); })
      .catch((e) => { console.error(e); $('yukla').className = 'xato'; $('yukla').lastElementChild.textContent = '3D sahna ochilmadi. Internetni tekshirib, qayta oching. AI va jadval ishlayveradi.'; });
  }
  if (window.Poyga) ulan(); else addEventListener('poyga', ulan, { once: true });

  let sanoq = 0;
  function sana(id, dan, ga) { cancelAnimationFrame(sanoq); const t0 = performance.now(); (function q(t) { const k = Math.min(1, (t - t0) / 700), e = 1 - (1 - k) ** 3; $(id).textContent = son(dan + (ga - dan) * e); if (k < 1) sanoq = requestAnimationFrame(q); })(t0); }
  async function tugadi(r) {
    hud.hidden = true; const jami = r.dist + r.near + r.coins * 25, n = $('natija'), som = $('n-som'), bosh = $('n-sarlavha');
    bosh.className = ''; bosh.textContent = r.lives > 0 ? 'Marraga yetdingiz!' : 'Mashina yurmay qoldi'; som.textContent = init ? 'Natija yozilyapti…' : '';
    $('n-qator').replaceChildren(...[['Bosib o\'tilgan yo\'l', `${son(r.dist)} m`, r.dist], ['Yaqindan o\'tishlar', '', r.near], ['Tangalar', `${r.coins} ta`, r.coins * 25]].map(([a, b, c]) => { const li = el('li'); li.append(el('span', '', b ? `${a}, ${b}` : a), el('b', '', `+${son(c)}`)); return li; }));
    setTimeout(() => { n.hidden = false; sana('n-ball', 0, jami); }, r.lives > 0 ? 500 : 900);
    const rekord = (yangi) => { if (yangi) { bosh.className = 'zor'; bosh.textContent = 'Yangi rekord!'; titra('zor'); } };
    if (!init) { const e = xotira.get('mini_rekord', 0); if (jami > e) { xotira.set('mini_rekord', jami); rekord(e > 0); } som.append(el('small', '', 'So\'m yutish uchun o\'yinni Telegram botdan oching.')); return; }
    try {
      const id = await run, d = await so('natija', { run: id, ...r }); men = d.me; top = d.top; uyni(); rekord(d.record && men.runs > 1);
      if (d.score !== jami) sana('n-ball', jami, d.score);
      som.replaceChildren(); const joy = top.week.place ? `Shu hafta ${top.week.place}-o'rindasiz.` : '';
      if (d.pay) { const p = el('span', '', ''); p.append(el('b', '', `+${son(d.pay)} so'm`)); som.append(p, el('small', '', `${men.linked ? 'Saytdagi hisobingizga tushdi.' : `Jami ${son(men.wait)} so'm kutib turibdi: bosh sahifada saytdagi hisobingizni ulang.`} ${joy}`)); } else som.append(el('small', '', men.paid ? `Bu safar so'm berilmadi. ${joy}` : `Bugungi so'mli poygalar tugadi, ertaga yana ochiladi. ${joy}`));
    } catch (e) { som.replaceChildren(el('small', '', e.message)); }
  }
  $('n-ulash').addEventListener('click', () => {
    const matn = `Neon poygada ${$('n-ball').textContent} ball yig'dim. Meni yutib ko'r!`, url = men && men.bot ? `https://t.me/${men.bot}` : location.origin + location.pathname, s = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(matn)}`;
    if (init && has('6.1')) tg.openTelegramLink(s); else window.open(s, '_blank', 'noopener');
  });

  // Boshqaruv: suriladi — mashina barmoqqa ergashadi, tez bosib qo'yilsa — bitta qatorga o'tadi
  let q = null; const maydon = $('maydon');
  maydon.addEventListener('pointerdown', (e) => { if (hud.hidden) return; q = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: window.Poyga.holat.tx, t: performance.now(), sur: false }; try { maydon.setPointerCapture(e.pointerId); } catch { /* yo'q */ } });
  maydon.addEventListener('pointermove', (e) => { if (!q || q.id !== e.pointerId) return; const dx = e.clientX - q.x; if (Math.abs(dx) > 8) q.sur = true; if (q.sur) window.Poyga.sur(q.tx + dx * 15.5 / Math.min(innerWidth, 520)); });
  const qoy = (e) => { if (!q || q.id !== e.pointerId) return; if (!q.sur && e.type === 'pointerup' && performance.now() - q.t < 260) window.Poyga.yolak(e.clientX < innerWidth / 2 ? -1 : 1); q = null; };
  maydon.addEventListener('pointerup', qoy); maydon.addEventListener('pointercancel', qoy);
  const nitro = () => { if (!hud.hidden) window.Poyga.nitro(); };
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
  $('k-yop').addEventListener('click', () => { $('kod-oyna').hidden = true; if (init) so('top').then((d) => { const oldin = men && men.linked; men = d.me; top = d.top; if (men.linked !== oldin) { garajni(); mashinani(); } uyni(); }).catch(() => {}); });
  $('ulash').addEventListener('click', async () => {
    const b = $('k-ichi'); b.replaceChildren(); $('kod-oyna').hidden = false;
    if (men.linked) {
      $('k-sarlavha').textContent = `Ulangan: ${men.linked}`; const uz = el('button', 'katta', 'Uzib qo\'yish'); uz.type = 'button';
      uz.addEventListener('click', async () => { uz.disabled = true; try { men = (await so('uz')).me; garajni(); mashinani(); uyni(); $('kod-oyna').hidden = true; tost('Hisob uzildi'); } catch (e) { uz.disabled = false; tost(e.message); } });
      b.append(el('small', '', 'Poygada yutgan so\'mingiz shu hisobga tushadi. Uzsangiz, so\'m yangi hisob ulanguncha yig\'ilib turadi.'), uz); return;
    }
    $('k-sarlavha').textContent = 'Saytdagi hisobga ulash'; b.append(el('small', '', 'Kod olinyapti…'));
    try {
      const d = await so('kod'), ol = el('ol'), manzil = d.url.replace(/^https?:\/\//, '');
      const q1 = el('li', '', 'Saytga o\'zingiz o\'ynaydigan qurilmada kiring'), q2 = el('li', '', 'Shu manzilni oching: '), q3 = el('li', '', 'Kodni yozib, «Ulash»ni bosing'); q2.append(el('b', '', manzil)); ol.append(q1, q2, q3);
      const ochiq = el('button', 'katta', 'Shu telefonda ochish'); ochiq.type = 'button'; ochiq.addEventListener('click', () => { const u = `${d.url}?kod=${d.code}`; if (has('6.1')) tg.openLink(u); else window.open(u, '_blank', 'noopener'); });
      b.replaceChildren(el('div', 'kod-son', d.code), ol, ochiq, el('small', '', `Kod ${d.minutes} daqiqa ishlaydi. Uni boshqalarga bermang.`));
    } catch (e) { b.replaceChildren(el('small', '', e.message)); }
  });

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
  function pufak(m) { const d = el('div', `gap ${m.r === 'me' ? 'men' : 'u'}`); if (m.r === 'me') d.textContent = m.t; else d.append(matn(m.t)); return d; }
  function chizAI() {
    const s = $('suhbat'); s.replaceChildren(...chat.map(pufak)); $('ai-tozala').hidden = !chat.length; $('ai-qoldi').textContent = !init ? '' : men && men.ai === null ? 'Savollar cheklanmagan' : men ? `Bugun yana ${men.ai} ta savol` : '';
    if (!chat.length) {
      const w = el('div', 'salom'); w.append(el('p', '', init ? `${ism() ? `Salom, ${ism()}! ` : ''}Dars, kod yoki o'yin haqida so'rang — sodda qilib tushuntiraman.` : 'AI bilan yozishish uchun o\'yinni Telegram botdan oching.'));
      if (init) MISOL.forEach((t) => { const b = el('button', '', t); b.type = 'button'; b.addEventListener('click', () => yubor(t)); w.append(b); }); s.append(w);
    }
    pastga();
  }
  const kirit = $('ai-matn'), jonat = $('ai-forma').querySelector('button');
  const boy = () => { kirit.style.height = 'auto'; kirit.style.height = `${Math.min(132, kirit.scrollHeight + 2)}px`; jonat.disabled = band || !kirit.value.trim() || !init; };
  async function yubor(text) {
    text = text.trim(); if (!text || band || !init) return; band = true; kirit.value = ''; boy(); titra('light');
    const s = $('suhbat'); if (!chat.length) s.replaceChildren(); const men1 = pufak({ r: 'me', t: text }), kut = el('div', 'yozyapti'); kut.setAttribute('aria-label', 'AI yozyapti'); kut.append(el('i'), el('i'), el('i')); s.append(men1, kut); pastga();
    try {
      const d = await so('ai', { text }, 90000); chat.push({ r: 'me', t: text }, { r: 'ai', t: d.text }); if (men) men.ai = d.left;
      const j = pufak({ r: 'ai', t: d.text }); kut.replaceWith(j); $('ai-tozala').hidden = false; $('ai-qoldi').textContent = d.left === null ? 'Savollar cheklanmagan' : `Bugun yana ${d.left} ta savol`; s.scrollTop = Math.min(s.scrollHeight, men1.offsetTop - s.offsetTop - 8);
    } catch (e) { kut.remove(); men1.remove(); kirit.value = text; if (!chat.length) chizAI(); tost(e.message); titra('xato'); } finally { band = false; boy(); }
  }
  $('ai-forma').addEventListener('submit', (e) => { e.preventDefault(); yubor(kirit.value); });
  kirit.addEventListener('input', boy);
  kirit.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !matchMedia('(pointer: coarse)').matches) { e.preventDefault(); yubor(kirit.value); } });
  kirit.addEventListener('focus', () => { if (matchMedia('(pointer: coarse)').matches) { document.body.classList.add('klaviatura'); setTimeout(pastga, 300); } });
  kirit.addEventListener('blur', () => document.body.classList.remove('klaviatura'));
  $('ai-tozala').addEventListener('click', () => {
    const ha = () => so('ai/tozala').then(() => { chat = []; chizAI(); }).catch((e) => tost(e.message));
    if (init && has('6.2')) tg.showConfirm('Suhbat o\'chirilsinmi?', (ok) => { if (ok) ha(); }); else if (window.confirm('Suhbat o\'chirilsinmi?')) ha();
  });

  garajni(); mashinani(); uyni(); boy(); tovushni(); kir();
})();
