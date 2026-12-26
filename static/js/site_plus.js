// Sayt qo'shimchalari: yuklanish ekrani va silliq o'tish, tepada yuklanish chizig'i, ovoz effektlari (o'chirsa bo'ladi),
// e'lon banneri, promo-kod, telefonga o'rnatish, profil statistikasi va owner uchun «Boshqaruv» (onlayn, e'lon, promo, zaxira).
// common.js dan keyin darhol ulanadi (boshqa fayllar Oyin.api ni olishidan oldin).
(() => {
  const Oyin = window.Oyin;
  if (!Oyin) return;
  const APP = window.APP || {};
  const isOwner = APP.role === 'owner';
  const $ = (id) => document.getElementById(id);
  const { el } = Oyin;

  // =====================================================================
  //  Yuklanish ekrani (splash) va sahifalar orasida silliq o'tish
  // =====================================================================
  const splash = $('splash');
  const hideSplash = () => {
    if (!splash || splash.classList.contains('is-done')) return;
    splash.classList.add('is-done');
    setTimeout(() => splash.remove(), 450);
  };
  document.addEventListener('DOMContentLoaded', () => setTimeout(hideSplash, 150));
  setTimeout(hideSplash, 4000);
  // Boshqa sahifaga ketayotganda (o'yin, chiqish) — yumshoq qorong'ilashish
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, window.location.href);
    if (url.origin !== window.location.origin || url.pathname === window.location.pathname || url.pathname.startsWith('/api/')) return;
    document.documentElement.classList.add('is-leaving');
    setTimeout(() => document.documentElement.classList.remove('is-leaving'), 3000);
  });
  window.addEventListener('pageshow', () => document.documentElement.classList.remove('is-leaving'));

  // =====================================================================
  //  Tepadagi yuklanish chizig'i (so'rov uzoq cho'zilsa)
  // =====================================================================
  const bar = el('div', 'topprog');
  bar.setAttribute('aria-hidden', 'true');
  document.addEventListener('DOMContentLoaded', () => document.body.append(bar));
  let pending = 0;
  let showT = null;
  const rawApi = Oyin.api;
  Oyin.api = async (...args) => {
    pending += 1;
    if (pending === 1) {
      clearTimeout(showT);
      showT = setTimeout(() => { if (pending) bar.classList.add('is-on'); }, 180);
    }
    try {
      return await rawApi(...args);
    } finally {
      pending -= 1;
      if (!pending) {
        clearTimeout(showT);
        if (bar.classList.contains('is-on')) {
          bar.classList.add('is-end');
          setTimeout(() => bar.classList.remove('is-on', 'is-end'), 320);
        }
      }
    }
  };

  // =====================================================================
  //  Ovoz effektlari (brauzerda yasaladi, sozlamasi saqlanadi)
  // =====================================================================
  let sfxOn = true;
  try { sfxOn = localStorage.getItem('oyin-sfx') !== 'off'; } catch { /* e'tiborsiz */ }
  let ac = null;
  function ctx() {
    if (ac) return ac;
    const AC = window.AudioContext || window.webkitAudioContext;
    ac = AC ? new AC() : null;
    return ac;
  }
  function beep(freq, at, dur, type = 'sine', vol = 0.06) {
    const a = ctx();
    if (!a) return;
    const t = a.currentTime + at;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(a.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  const SOUNDS = {
    tap: () => beep(660, 0, 0.05, 'sine', 0.025),
    ok: () => { beep(660, 0, 0.12); beep(990, 0.08, 0.18); },
    bad: () => { beep(220, 0, 0.18, 'triangle', 0.07); beep(165, 0.1, 0.22, 'triangle', 0.06); },
    ding: () => { beep(1046, 0, 0.25, 'sine', 0.05); beep(1318, 0.12, 0.35, 'sine', 0.04); },
    coin: () => { beep(988, 0, 0.08, 'square', 0.03); beep(1319, 0.07, 0.25, 'square', 0.03); },
  };
  Oyin.sfx = (kind) => {
    if (!sfxOn || !SOUNDS[kind]) return;
    try { ctx()?.resume?.(); SOUNDS[kind](); } catch { /* ovoz bo'lmasa ham ishlayversin */ }
  };
  Oyin.sfxEnabled = () => sfxOn;
  function setSfx(on) {
    sfxOn = on;
    try { localStorage.setItem('oyin-sfx', on ? 'on' : 'off'); } catch { /* e'tiborsiz */ }
    paintSfx();
    if (on) Oyin.sfx('ok');
  }
  function paintSfx() {
    document.querySelectorAll('[data-sfx-toggle] span').forEach((s) => { s.textContent = `Ovoz effektlari: ${sfxOn ? 'yoqiq 🔊' : "o'chiq 🔇"}`; });
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('.btn--primary, .mnav__item, .side__link, .quiz__opt');
    if (t && !t.disabled && !t.closest('[data-sfx-toggle]')) Oyin.sfx('tap');
  }, true);

  // =====================================================================
  //  Hisob menyusi: promo-kod va ovoz effektlari («Telefonga o'rnatish» — portal.js da)
  // =====================================================================
  function closeAccount() {
    const m = $('account-menu');
    if (m && !m.hidden) { m.hidden = true; $('account-btn')?.setAttribute('aria-expanded', 'false'); }
  }
  function promoDialog() {
    const { modal, input } = Oyin.sx;
    const inp = input('', 'Masalan: BAYRAM2026');
    inp.maxLength = 60;
    inp.style.textTransform = 'uppercase';
    modal({
      title: '🎟️ Promo-kod',
      body: [el('p', 'sx-muted', "Ustoz bergan kodni yozing — o'yin hisobingizga pul tushadi."), inp],
      ok: 'Tekshirish',
      onOk: async (msg) => {
        const code = inp.value.trim();
        if (!code) { msg.textContent = 'Kodni yozing'; return false; }
        const d = await Oyin.api('/api/site/promo/redeem', { method: 'POST', body: { code } });
        Oyin.sfx('coin');
        Oyin.sx.toast(d.text);
        return true;
      },
    });
  }
  document.addEventListener('DOMContentLoaded', () => {
    const menu = $('account-menu');
    if (!menu) return;
    const sep = menu.querySelector('.menu__sep');
    const item = (attr, text) => {
      const b = el('button', 'menu__item');
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.setAttribute(attr, '');
      b.append(el('span', '', text));
      sep ? sep.before(b) : menu.append(b);
      return b;
    };
    if (!isOwner) item('data-promo', '🎟️ Promo-kod kiritish').addEventListener('click', () => { closeAccount(); promoDialog(); });
    item('data-sfx-toggle', '').addEventListener('click', (e) => { e.stopPropagation(); setSfx(!sfxOn); });
    paintSfx();
  });

  // =====================================================================
  //  E'lon banneri (owner yozadi — hammaga tepada chiqadi)
  // =====================================================================
  const COLORS = { info: "Ko'k — ma'lumot", success: 'Yashil — yaxshi xabar', warn: 'Sariq — muhim', party: '🎉 Bayram' };
  let bannerEl = null;
  function dismissed() { try { return localStorage.getItem('oyin-banner-hide'); } catch { return null; } }
  function paintBanner(b) {
    if (!b || dismissed() === b.id) { bannerEl?.remove(); bannerEl = null; return; }
    if (!bannerEl) {
      bannerEl = el('div', 'site-banner');
      bannerEl.setAttribute('role', 'status');
      const main = document.querySelector('.main');
      const top = main && main.querySelector('.topbar');
      if (top) top.after(bannerEl); else document.body.prepend(bannerEl);
    }
    bannerEl.className = `site-banner site-banner--${b.color || 'info'}`;
    const x = el('button', 'site-banner__x', '✕');
    x.type = 'button';
    x.title = 'Yopish';
    x.setAttribute('aria-label', "E'lonni yopish");
    x.addEventListener('click', () => {
      try { localStorage.setItem('oyin-banner-hide', b.id); } catch { /* e'tiborsiz */ }
      paintBanner(null);
    });
    bannerEl.replaceChildren(el('span', 'site-banner__icon', b.color === 'party' ? '🎉' : b.color === 'warn' ? '⚠️' : '📢'),
      el('span', 'site-banner__text', b.text), x);
  }
  async function loadBanner() {
    try { paintBanner((await rawApi('/api/site/banner')).banner); } catch { /* jim */ }
  }
  if (document.body?.classList.contains('page-panel') || document.querySelector('.page-panel')) loadBanner();
  else document.addEventListener('DOMContentLoaded', () => { if (document.body.classList.contains('page-panel')) loadBanner(); });
  setInterval(() => { if (document.body.classList.contains('page-panel')) loadBanner(); }, 5 * 60 * 1000);

  // =====================================================================
  //  Hamma fayllar yuklangach: profil kartasi va owner bo'limi
  // =====================================================================
  document.addEventListener('DOMContentLoaded', () => {
    const { viewLoaders } = Oyin;
    if (!viewLoaders || !Oyin.sx || !Oyin.sx.h) return;
    const { h, fail, toast, btn } = Oyin.sx;
    const fmt = (n) => (Oyin.formatNumber ? Oyin.formatNumber(n) : String(n));
    const extra = Oyin.extraLoaders || (Oyin.extraLoaders = {});

    // ---------------- Profil: statistika kartasi ----------------
    async function statsCard(param) {
      const uid = Number(param) || APP.id;
      let box = $('profile-stats');
      if (!uid) { box?.remove(); return; }
      if (!box) {
        box = h('div.profile-extra.sx', { id: 'profile-stats' });
        $('profile-root')?.after(box);
      }
      try {
        const { stats: s } = await Oyin.api(`/api/profile/${uid}/stats`);
        const pct = s.asked ? Math.round((s.correct / s.asked) * 100) : 0;
        const tiles = [
          ['📝', s.tests, 'Test yechdi'],
          ['💡', `${s.correct}${s.asked ? ` (${pct}%)` : ''}`, "To'g'ri javob"],
          ['✅', s.came, `Darsga keldi${s.late ? ` · ${s.late} kechikdi` : ''}`],
          ['♟️', s.chess_rating ? `${s.chess_rating}` : '—', `Shaxmat reytingi · ${s.chess_wins} g'alaba`],
          ['⛀', s.checkers_wins, "Shashkada g'alaba"],
          ['🔥', s.streak_best, 'Eng uzun streak (kun)'],
          ['⌨️', s.typing ? `${s.typing}` : '—', "Tez yozish (so'z/daq)"],
          ['⏱️', s.minutes >= 60 ? `${Math.floor(s.minutes / 60)} soat` : `${s.minutes} daq`, 'Saytda vaqt'],
        ];
        if (s.cars != null) tiles.push(['🚗', s.cars, "O'yinda mashina"], ['🏠', s.plots, "O'yinda yer"]);
        tiles.push(['🗝️', `${s.chests}/20`, 'Yashirin sandiq']);
        if (s.money != null) tiles.push(['💰', fmt(s.money), "O'yin puli (faqat sizga ko'rinadi)"]);
        box.replaceChildren(h('div.sx-card.pstats',
          h('h3', '📊 Umumiy statistika'),
          h('div.pstats__grid', tiles.map(([e, v, t]) => h('div.pstats__tile', h('span.pstats__e', e), h('b', String(v)), h('small', t))))));
      } catch (err) { box.replaceChildren(); if (err.status !== 404) fail(err); }
    }
    const prevProfile = extra.profile;
    extra.profile = async (param) => { await prevProfile?.(param); await statsCard(param); };
    // Sahifa to'g'ridan-to'g'ri profilda ochilgan bo'lsa (panel.js bizdan oldin chizgan)
    const [hv, hp] = window.location.hash.slice(1).split('/');
    if (hv === 'profile') statsCard(hp);

    // ---------------- Owner: Boshqaruv ----------------
    if (!isOwner) return;
    let onlineTimer = null;
    const ago = (s) => (s < 15 ? 'hozir' : s < 60 ? `${s} s oldin` : `${Math.floor(s / 60)} daq oldin`);

    async function onlineCard(card) {
      try {
        const d = await Oyin.api('/api/site/online');
        const list = h('div.bq-online');
        if (!d.items.length) list.append(h('p.sx-muted', 'Hozir hech kim onlayn emas 😴'));
        d.items.forEach((u) => list.append(h('div.bq-online__row',
          Oyin.avatarEl ? Oyin.avatarEl(u.name, u.avatar) : h('span', u.name[0]),
          u.id ? h('a.sx-grow', { href: `#profile/${u.id}` }, u.name) : h('span.sx-grow', u.name),
          u.game ? h('span.bq-tag.bq-tag--game', "🎮 o'yinda") : h('span.bq-tag', '🌐 saytda'),
          h('small.sx-muted', ago(u.ago)))));
        card.replaceChildren(h('div.bq-head', h('h3', '🟢 Hozir onlayn'),
          h('div.bq-big', h('b', String(d.total)), h('small', `odam · ${d.in_game} tasi o'yinda`))),
        h('p.sx-muted', "Har 10 soniyada o'zi yangilanadi. Oxirgi 2 daqiqada saytda bo'lganlar."), list);
      } catch (err) { if (err.status) fail(err); }
    }

    function bannerCard() {
      const text = h('textarea.input', { rows: 2, maxlength: 200, placeholder: "Masalan: Ertaga dars soat 15:00 da! 📚" });
      const color = h('select.input.sx-w-auto', Object.entries(COLORS).map(([k, v]) => h('option', { value: k }, v)));
      const hours = h('select.input.sx-w-auto', [['', 'O\'zim olib tashlaguncha'], ['1', '1 soat'], ['24', '1 kun'], ['72', '3 kun'], ['168', '7 kun']]
        .map(([v, t]) => h('option', { value: v }, t)));
      const now = h('div.bq-now');
      const paintNow = (b) => {
        now.replaceChildren(b ? h('div', { class: `site-banner site-banner--${b.color}` }, h('span.site-banner__text', b.text))
          : h('p.sx-muted', "Hozir e'lon yo'q"));
        if (b) { text.value = b.text; color.value = b.color; }
      };
      rawApi('/api/site/banner').then((d) => paintNow(d.banner)).catch(() => {});
      const save = async (clear) => {
        try {
          const d = await Oyin.api('/api/site/banner', { method: 'POST', body: clear ? { text: '' } : { text: text.value, color: color.value, hours: hours.value ? Number(hours.value) : null } });
          if (clear) text.value = '';
          paintNow(d.banner);
          paintBanner(d.banner);
          toast(clear ? "E'lon olib tashlandi" : "📢 E'lon hammaga ko'rinadi");
        } catch (err) { fail(err); }
      };
      return h('div.sx-card', h('h3', "📢 Sayt tepasidagi e'lon"),
        h('p.sx-muted', "Hamma o'quvchilarga har bir sahifa tepasida chiqadi. O'quvchi ✕ bossa — unga yopiladi."),
        text, h('div.sx-row', color, hours, btn('btn btn--primary', 'Joylash', () => save(false)), btn('btn btn--ghost', 'Olib tashlash', () => save(true))),
        h('small.sx-muted', 'Hozirgi:'), now);
    }

    function promoCard() {
      const code = h('input.input', { placeholder: "Kod — istalgan so'z (bo'sh qolsa, o'zi yasaydi)", maxlength: 40 });
      const amount = h('input.input', { inputmode: 'numeric', value: '5000', placeholder: "Pul (so'm) — xohlagancha" });
      const uses = h('input.input', { type: 'number', min: 1, max: 100000, value: 10, placeholder: 'Necha kishi' });
      // Katta sonni bo'shliq bilan ko'rsatamiz: 1000000 → 1 000 000
      amount.addEventListener('input', () => {
        const digits = amount.value.replace(/\D/g, '').replace(/^0+/, '');
        amount.value = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      });
      const days = h('select.input.sx-w-auto', [['', 'Muddatsiz'], ['1', '1 kun'], ['3', '3 kun'], ['7', '7 kun'], ['30', '30 kun']].map(([v, t]) => h('option', { value: v }, t)));
      const list = h('div.bq-promos');
      async function loadList() {
        try {
          const d = await Oyin.api('/api/site/promo');
          list.replaceChildren();
          if (!d.items.length) list.append(h('p.sx-muted', "Hali promo-kod yo'q"));
          d.items.forEach((p) => list.append(h(`div.bq-promo${p.active ? '' : '.is-off'}`,
            h('div.bq-promo__main',
              h('code.bq-promo__code', p.code),
              h('strong.bq-promo__sum', `+${p.amount_text || fmt(p.amount)} so'm`),
              h('small.sx-muted', `${p.used}/${p.uses_max} ishlatildi${p.until ? ` · ${new Date(p.until * 1000).toLocaleDateString('uz')} gacha` : ''}${p.active ? '' : ' · tugagan'}`)),
            btn('btn btn--ghost btn--sm', '📋', () => { navigator.clipboard?.writeText(p.code); toast(`${p.code} nusxalandi`); }, 'Nusxalash'),
            btn('btn btn--ghost btn--sm', '🗑️', async () => {
              if (!window.confirm(`${p.code} o'chirilsinmi?`)) return;
              try { await Oyin.api('/api/site/promo/delete', { method: 'POST', body: { code: p.code } }); loadList(); } catch (err) { fail(err); }
            }, "O'chirish"))));
        } catch (err) { fail(err); }
      }
      loadList();
      const make = btn('btn btn--primary', 'Yaratish', async () => {
        try {
          const d = await Oyin.api('/api/site/promo', { method: 'POST', body: {
            code: code.value.trim(), amount: amount.value.replace(/\D/g, ''), uses: Math.trunc(Number(uses.value)),
            days: days.value ? Number(days.value) : null } });
          code.value = '';
          toast(`🎟️ ${d.item.code} tayyor — o'quvchilarga ayting`);
          loadList();
        } catch (err) { fail(err); }
      });
      return h('div.sx-card', h('h3', '🎟️ Promo-kodlar'),
        h('p.sx-muted', "O'quvchi kodni «Hisob menyusi → Promo-kod kiritish» ga yozadi va o'yin puli oladi. Har kishi bitta kodni bir marta ishlatadi."),
        h('div.bq-form', code, amount, uses, days, make), list);
    }

    function backupCard() {
      const list = h('div.bq-backups', h('p.sx-muted', 'Yuklanmoqda…'));
      Oyin.api('/api/site/backups').then((d) => {
        list.replaceChildren();
        if (!d.items.length) list.append(h('p.sx-muted', "Hali avtomatik nusxa yo'q — bugun birinchi kirishda o'zi olinadi."));
        d.items.forEach((b) => list.append(h('div.bq-promo', h('span', '💾'), h('span.sx-grow', `${b.name} · ${b.size} MB`),
          h('a.btn.btn--ghost.btn--sm', { href: `/api/site/backups/${b.name}` }, 'Yuklab olish'))));
      }).catch(fail);
      return h('div.sx-card', h('h3', '💾 Avtomatik zaxira (har kuni)'),
        h('p.sx-muted', "Sayt har kuni bazaning nusxasini serverda saqlaydi (oxirgi 5 kun). Rasm va videolar bilan to'liq nusxa — «Zaxira nusxa» bo'limida."),
        list, h('a.btn.btn--ghost.btn--sm', { href: '#backup' }, "Zaxira nusxa bo'limi →"));
    }

    viewLoaders.boshqaruv = () => {
      const root = $('sx-boshqaruv');
      if (!root) return;
      const online = h('div.sx-card.bq-live', h('p.sx-muted', 'Yuklanmoqda…'));
      root.replaceChildren(h('div.bq-grid', online, ...(window.OwnerPlus?.({ h, btn, toast, fail }) || []), bannerCard(), promoCard(), backupCard()));
      onlineCard(online);
      clearInterval(onlineTimer);
      onlineTimer = setInterval(() => {
        if (!document.body.contains(online) || root.closest('.view')?.hidden) { clearInterval(onlineTimer); return; }
        onlineCard(online);
      }, 10000);
    };
    if (hv === 'boshqaruv') viewLoaders.boshqaruv();
  });
})();
