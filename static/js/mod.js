// Umumiy yordamchilar (yangi bo'limlar uchun), saytdan qidirish, shikoyat tugmasi,
// «Shikoyatlar» (owner/admin: AI qarori, ban) va «Statistika» (owner: kim qancha vaqt saytda, nima qilgan)
(() => {
  const Oyin = window.Oyin;
  const { api, handleAuthError, el, icon, avatarEl, viewLoaders } = Oyin;
  const APP = window.APP || {};

  // ---------------- Yordamchilar ----------------
  const fail = (err) => { if (!handleAuthError(err)) window.alert(err.message); };
  function btn(cls, content, fn, title) {
    const b = el('button', cls);
    b.type = 'button';
    [].concat(content).forEach((c) => { if (c != null) b.append(typeof c === 'string' ? document.createTextNode(c) : c); });
    if (title) { b.title = title; b.setAttribute('aria-label', title); }
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  function ago(t) {
    const s = Date.now() / 1000 - t;
    if (s < 60) return 'hozirgina';
    if (s < 3600) return `${Math.floor(s / 60)} daqiqa oldin`;
    if (s < 86400) return `${Math.floor(s / 3600)} soat oldin`;
    if (s < 86400 * 30) return `${Math.floor(s / 86400)} kun oldin`;
    if (s < 86400 * 365) return `${Math.floor(s / (86400 * 30))} oy oldin`;
    return `${Math.floor(s / (86400 * 365))} yil oldin`;
  }
  function num(n) {
    if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace('.0', '')} mln`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace('.0', '')} ming`;
    return String(n);
  }
  function input(cls, placeholder, value = '', tag = 'input') {
    const i = el(tag, `input ${cls || ''}`);
    i.placeholder = placeholder;
    i.value = value;
    return i;
  }
  // Oyna (modal): {title, body: [nodes], ok: 'Saqlash', onOk: async () => true}
  function modal({ title, body = [], ok = 'Saqlash', onOk, wide }) {
    const wrap = el('div', 'sx-modal');
    const box = el('div', `sx-modal__box${wide ? ' sx-modal__box--wide' : ''}`);
    const msg = el('p', 'sx-modal__msg');
    const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const okBtn = btn('btn btn--primary', ok, async () => {
      msg.textContent = '';
      okBtn.disabled = true;
      try {
        if ((await onOk?.(msg)) !== false) close();
      } catch (err) {
        if (!handleAuthError(err)) msg.textContent = err.message;
      } finally { okBtn.disabled = false; }
    });
    const row = el('div', 'sx-modal__row');
    row.append(btn('btn btn--ghost', 'Bekor qilish', close));
    if (onOk) row.append(okBtn);
    box.append(el('h3', '', title), ...body, msg, row);
    wrap.append(box);
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
    document.addEventListener('keydown', onKey);
    document.body.append(wrap);
    box.querySelector('input, textarea')?.focus();
    return { close, msg, box };
  }
  // Rasmni kichraytirish (telefondagi katta rasm ham tez yuklansin)
  function shrink(file, max = 1600) {
    return new Promise((resolve) => {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { resolve(file); return; }
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        if (k === 1 && file.size < 900 * 1024) { URL.revokeObjectURL(img.src); resolve(file); return; }
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        c.toBlob((b) => resolve(b ? new File([b], 'rasm.jpg', { type: 'image/jpeg' }) : file), 'image/jpeg', 0.85);
      };
      img.onerror = () => resolve(file);
      img.src = URL.createObjectURL(file);
    });
  }
  function toast(text) {
    const t = el('div', 'sx-toast', text);
    document.body.append(t);
    setTimeout(() => t.classList.add('is-out'), 2600);
    setTimeout(() => t.remove(), 3100);
  }

  // ---------------- Shikoyat ----------------
  const REASONS = [['sokinish', "So'kinish / haqorat"], ['qorqitish', "Qo'rqitish / bezorilik"], ['rasm', 'Yomon rasm yoki video'],
    ['spam', 'Spam / reklama'], ['boshqa', 'Boshqa']];
  function report(kind, ref) {
    const list = el('div', 'sx-reasons');
    let reason = 'sokinish';
    REASONS.forEach(([k, label], i) => {
      const l = el('label', 'sx-reason');
      const r = el('input');
      r.type = 'radio';
      r.name = 'sx-reason';
      r.checked = i === 0;
      r.addEventListener('change', () => { reason = k; });
      l.append(r, document.createTextNode(label));
      list.append(l);
    });
    modal({
      title: '🚩 Shikoyat qilish',
      body: [el('p', 'sx-muted', 'AI darhol tekshiradi. Rostdan yomon bo\'lsa — o\'chiriladi va muallif ban oladi.'), list],
      ok: 'Yuborish',
      onOk: async () => {
        const res = await api('/api/report', { method: 'POST', body: { kind, ref, reason } });
        toast(res.verdict || 'Shikoyat yuborildi');
        if (res.status === 'bad') window.dispatchEvent(new CustomEvent('sx:removed', { detail: { kind, ref } }));
        return true;
      },
    });
  }
  const reportBtn = (kind, ref, cls = 'sx-icon-btn') => btn(cls, icon('flag'), (e) => { e.preventDefault(); e.stopPropagation(); report(kind, ref); }, 'Shikoyat');

  Oyin.sx = { fail, btn, ago, num, input, modal, shrink, toast, report, reportBtn };

  // ---------------- Ban bo'lsa — tepada ogohlantirish ----------------
  async function banBanner() {
    if (APP.role === 'owner') return;
    try {
      const { ban } = await api('/api/ban/me');
      document.getElementById('sx-ban')?.remove();
      if (!ban) return;
      const d = new Date(ban.until * 1000);
      const bar = el('div', 'sx-ban');
      bar.id = 'sx-ban';
      bar.textContent = `⛔ Sizda ban bor: ${d.toLocaleDateString('uz')} ${d.toTimeString().slice(0, 5)} gacha hech narsa yoza olmaysiz. Sabab: ${ban.reason}`;
      document.querySelector('.content')?.prepend(bar);
    } catch { /* tarmoq */ }
  }
  banBanner();
  setInterval(banBanner, 120000);

  // ---------------- Saytdan qidirish ----------------
  const form = document.getElementById('gsearch');
  if (form) {
    const inp = document.getElementById('gsearch-input');
    const menu = document.getElementById('gsearch-menu');
    let timer = 0;
    let seq = 0;
    const SECTIONS = [...document.querySelectorAll('.nav__link')].map((a) => ({ title: a.textContent.trim(), link: a.getAttribute('href') }));
    const hide = () => { menu.hidden = true; };
    async function run() {
      const q = inp.value.trim();
      if (q.length < 2) { hide(); return; }
      const my = ++seq;
      let results = [];
      try { ({ results } = await api(`/api/search?q=${encodeURIComponent(q)}`)); } catch { return; }
      if (my !== seq) return;
      const low = q.toLowerCase();
      const secs = SECTIONS.filter((s) => s.title.toLowerCase().includes(low)).map((s) => ({ type: "Bo'lim", title: s.title, link: s.link }));
      const all = [...secs, ...results];
      menu.replaceChildren();
      if (!all.length) menu.append(el('p', 'gsearch__empty', 'Hech narsa topilmadi'));
      all.forEach((r) => {
        const a = el('a', 'gsearch__item');
        a.href = r.link;
        if (r.av) a.append(avatarEl(r.title, r.img, 'avatar gsearch__av'));
        else if (r.img) { const im = el('img', 'gsearch__img'); im.src = r.img; im.alt = ''; a.append(im); } else a.append(el('span', 'gsearch__dot', '🔎'));
        const t = el('span', 'gsearch__text');
        t.append(el('strong', '', r.title), el('small', '', [r.type, r.sub].filter(Boolean).join(' · ')));
        a.append(t);
        a.addEventListener('click', () => { hide(); inp.value = ''; inp.blur(); });
        menu.append(a);
      });
      menu.hidden = false;
    }
    inp.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 250); });
    inp.addEventListener('focus', () => { if (inp.value.trim().length >= 2) run(); });
    form.addEventListener('submit', (e) => { e.preventDefault(); menu.querySelector('a')?.click(); });
    document.addEventListener('click', (e) => { if (!form.contains(e.target)) hide(); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Escape') { hide(); inp.blur(); } });
  }

  // ---------------- Shikoyatlar (owner/admin) ----------------
  const STATUS = { new: ['Yangi', 'is-new'], bad: ["O'chirildi", 'is-bad'], ok: ["Muammo yo'q", 'is-ok'], gone: ["O'chirilgan", 'is-ok'] };
  async function loadReports() {
    const root = document.getElementById('sx-reports');
    if (!root) return;
    let data;
    try { data = await api('/api/reports'); } catch (err) { fail(err); return; }
    root.replaceChildren();
    const badge = document.getElementById('rep-nav-badge');
    const fresh = data.reports.filter((r) => r.status === 'new').length;
    if (badge) { badge.hidden = !fresh; badge.textContent = fresh; }

    // Ban berish
    const banBox = el('div', 'sx-card');
    banBox.append(el('h3', '', '⛔ Banlar'));
    const row = el('div', 'sx-row');
    const sel = el('select', 'input');
    data.users.forEach((u) => { const o = el('option', '', u.name); o.value = u.key; sel.append(o); });
    const days = el('select', 'input sx-w-auto');
    [[0.042, '1 soat'], [1, '1 kun'], [3, '3 kun'], [7, '7 kun'], [30, '30 kun']].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; days.append(o); });
    days.value = '1';
    const why = input('', 'Sabab');
    row.append(sel, days, why, btn('btn btn--danger', 'Ban berish', async () => {
      try {
        await api('/api/ban', { method: 'POST', body: { key: sel.value, days: Number(days.value), reason: why.value.trim() || 'Qoidabuzarlik' } });
        loadReports();
      } catch (err) { fail(err); }
    }));
    banBox.append(row);
    if (!data.bans.length) banBox.append(el('p', 'sx-muted', "Hozir hech kimda ban yo'q"));
    data.bans.forEach((b) => {
      const it = el('div', 'sx-ban-item');
      const d = new Date(b.until * 1000);
      const t = el('div', 'sx-grow');
      t.append(el('strong', '', b.name), el('small', 'sx-muted', ` · ${d.toLocaleDateString('uz')} ${d.toTimeString().slice(0, 5)} gacha · ${b.by} · ${b.times}-marta`), el('div', 'sx-muted', b.reason));
      it.append(avatarEl(b.name, b.avatar), t, btn('btn btn--ghost', 'Olib tashlash', async () => {
        try { await api('/api/ban', { method: 'POST', body: { key: b.key, off: true } }); loadReports(); } catch (err) { fail(err); }
      }));
      banBox.append(it);
    });

    const list = el('div', 'sx-card');
    list.append(el('h3', '', '🚩 Shikoyatlar'), el('p', 'sx-muted', 'AI har bir shikoyatni darhol tekshiradi: yomon bo\'lsa — o\'chiradi va ban beradi. AI band bo\'lsa — «Yangi» bo\'lib qoladi.'));
    if (!data.reports.length) list.append(el('p', 'sx-empty', "Shikoyat yo'q 🎉"));
    data.reports.forEach((r) => {
      const it = el('div', 'sx-report');
      const [label, cls] = STATUS[r.status] || [r.status, ''];
      const top = el('div', 'sx-report__top');
      top.append(el('span', `sx-tag ${cls}`, label), el('strong', '', r.target_name), el('small', 'sx-muted', `· ${r.reason} · shikoyatchi: ${r.reporter_name} · ${ago(r.created)}`));
      it.append(top, el('blockquote', 'sx-quote', r.text || '(rasm/video)'));
      if (r.verdict) it.append(el('p', 'sx-verdict', r.verdict));
      const acts = el('div', 'sx-row');
      if (r.link && r.alive) { const a = el('a', 'btn btn--ghost', "Ko'rish"); a.href = r.link; acts.append(a); }
      if (r.status === 'new' || r.status === 'ok') {
        const act = (action) => async () => { try { const res = await api(`/api/reports/${r.id}/${action}`, { method: 'POST' }); if (res.verdict) toast(res.verdict); loadReports(); } catch (err) { fail(err); } };
        acts.append(btn('btn btn--ghost', '🤖 AI qayta tekshirsin', act('ai')));
        if (r.alive) acts.append(btn('btn btn--danger', "O'chirish", act('remove')));
        if (r.status === 'new') acts.append(btn('btn btn--ghost', "Muammo yo'q", act('dismiss')));
      }
      it.append(acts);
      list.append(it);
    });
    root.append(list, banBox);
  }
  viewLoaders.reports = loadReports;
  if (APP.role === 'owner' || APP.admin) setTimeout(() => api('/api/reports').then((d) => {
    const b = document.getElementById('rep-nav-badge');
    const n = d.reports.filter((r) => r.status === 'new').length;
    if (b) { b.hidden = !n; b.textContent = n; }
  }).catch(() => {}), 1500);

  // ---------------- Statistika (owner) ----------------
  function mins(m) { return m >= 60 ? `${Math.floor(m / 60)} soat ${m % 60} daq` : `${m} daq`; }
  async function loadStats() {
    const root = document.getElementById('sx-stats');
    if (!root) return;
    let d;
    try { d = await api('/api/stats'); } catch (err) { fail(err); return; }
    root.replaceChildren();
    const tiles = el('div', 'sx-tiles');
    [['👥', 'Jami o\'quvchi', d.totals.users], ['🟢', 'Bugun kirdi', d.totals.today], ['📅', '7 kunda kirdi', d.totals.week],
      ['⏱️', '7 kunda jami vaqt', mins(d.totals.mins_week)], ['🚩', 'Yangi shikoyat', d.totals.reports], ['⛔', 'Ban', d.totals.bans]]
      .forEach(([e, t, v]) => { const x = el('div', 'sx-tile'); x.append(el('span', 'sx-tile__e', e), el('strong', '', String(v)), el('small', '', t)); tiles.append(x); });

    const chart = el('div', 'sx-card');
    chart.append(el('h3', '', '📈 Oxirgi 14 kun: nechta o\'quvchi kirdi'));
    const bars = el('div', 'sx-bars');
    const max = Math.max(1, ...d.chart.map((c) => c.users));
    d.chart.forEach((c) => {
      const col = el('div', 'sx-bar');
      col.title = `${c.day}: ${c.users} o'quvchi, ${mins(c.mins)}`;
      const fill = el('i');
      fill.style.height = `${Math.max(2, (c.users / max) * 100)}%`;
      col.append(el('b', '', c.users || ''), fill, el('small', '', c.day.slice(8, 10)));
      bars.append(col);
    });
    chart.append(bars);

    const table = el('div', 'sx-card');
    table.append(el('h3', '', '🧑‍🎓 Har bir o\'quvchi (oxirgi 7 kun)'));
    const t = el('table', 'sx-table');
    const head = el('tr');
    ['O\'quvchi', 'Bugun', '7 kun', 'Kun', 'Oxirgi marta', 'Nima qildi'].forEach((h) => head.append(el('th', '', h)));
    t.append(head);
    d.users.forEach((u) => {
      const tr = el('tr');
      const who = el('td', 'sx-who');
      const a = el('a', '', u.name);
      a.href = u.id ? `#profile/${u.id}` : '#stats';
      who.append(avatarEl(u.name, u.avatar), a);
      if (u.banned) who.append(el('span', 'sx-tag is-bad', 'ban'));
      const acts = Object.entries(u.acts).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(' · ') || '—';
      tr.append(who, el('td', '', u.today ? mins(u.today) : '—'), el('td', '', u.week ? mins(u.week) : '—'), el('td', '', `${u.days}/7`),
        el('td', '', u.last ? ago(u.last) : 'hali kirmagan'), el('td', 'sx-muted', acts));
      t.append(tr);
    });
    const scroll = el('div', 'sx-table-wrap');
    scroll.append(t);
    table.append(scroll);
    root.append(tiles, chart, table);
  }
  viewLoaders.stats = loadStats;
})();
