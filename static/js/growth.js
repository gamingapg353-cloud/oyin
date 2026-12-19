// Haftalik turnir (bosh sahifa), o'sish grafigi (profil), Ustoz yordamchisi (owner), telefon uchun pastki menyu
(() => {
  const Oyin = window.Oyin;
  const { api, viewLoaders } = Oyin;
  const { fail, btn, h, toast } = Oyin.sx;
  const $ = (id) => document.getElementById(id);
  const APP = window.APP || {};
  const COLORS = ['#7c5cff', '#22c55e', '#f97316', '#ec4899', '#06b6d4', '#eab308', '#ef4444', '#3b82f6'];

  // ---------------- Haftalik turnir ----------------
  async function weekCup() {
    const d = await api('/api/week-cup');
    const days = Math.floor(d.left / 86400);
    const hrs = Math.floor((d.left % 86400) / 3600);
    const card = h('div.sx-card.wc', h('div.wc__head', h('h3', '🏆 Haftalik turnir'), h('small.sx-muted', `Tugashiga ${days} kun ${hrs} soat`)),
      h('p.sx-muted', `Dushanbadan yakshanbagacha eng ko'p ball yig'ganlar sovg'a oladi: 🥇 +${d.prize[0]}, 🥈 +${d.prize[1]}, 🥉 +${d.prize[2]} ball.`));
    if (!d.top.length) card.append(h('p', "Bu hafta hali hech kim ball olmadi — birinchi bo'ling! 💪"));
    const medal = ['🥇', '🥈', '🥉'];
    d.top.forEach((t, i) => card.append(h(`div.wc__row${t.id === d.me ? '.is-me' : ''}`, h('b.wc__pos', medal[i] || `${i + 1}`),
      t.avatar ? h('img.wc__ava', { src: t.avatar, alt: '' }) : h('span.wc__ava', t.name[0]), h('span.sx-grow', t.name), h('b', `${t.score} ball`))));
    if (d.last.length) card.append(h('p.sx-muted.wc__last', `O'tgan hafta g'olibi: 🏆 ${d.last[0].name} (${d.last[0].score} ball)`));
    return card;
  }
  const extra = Oyin.extraLoaders || (Oyin.extraLoaders = {});
  const prevHome = extra.games;
  extra.games = async (...a) => {
    await prevHome?.(...a);
    const root = $('home-extra');
    if (!root) return;
    try { const c = await weekCup(); root.querySelector('.wc')?.remove(); root.prepend(c); } catch (err) { fail(err); }
  };

  // ---------------- O'sish grafigi ----------------
  function chart(months, series, avg) {
    const W = 640; const H = 260; const L = 40; const B = 30; const T = 14; const R = 14;
    const max = Math.max(5, ...series.flatMap((s) => s.data), ...(avg || []));
    const x = (i) => L + (i * (W - L - R)) / Math.max(1, months.length - 1);
    const y = (v) => T + (H - T - B) * (1 - v / max);
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.classList.add('gr-chart');
    const add = (tag, attrs, text) => {
      const e = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
      if (text != null) e.textContent = text;
      svg.append(e);
      return e;
    };
    for (let k = 0; k <= 4; k += 1) {
      const v = (max * k) / 4;
      add('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'gr-grid' });
      add('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'gr-lbl' }, Math.round(v));
    }
    months.forEach((m, i) => add('text', { x: x(i), y: H - 8, 'text-anchor': 'middle', class: 'gr-lbl' }, m));
    const line = (data, color, dash) => {
      add('polyline', { points: data.map((v, i) => `${x(i)},${y(v)}`).join(' '), fill: 'none', stroke: color, 'stroke-width': dash ? 2 : 3,
        'stroke-dasharray': dash ? '6 5' : '', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      if (!dash) data.forEach((v, i) => { const c = add('circle', { cx: x(i), cy: y(v), r: 4, fill: color }); c.append(Object.assign(document.createElementNS(NS, 'title'), { textContent: `${months[i]}: ${v} ball` })); });
    };
    if (avg) line(avg, '#94a3b8', true);
    series.forEach((s, i) => line(s.data, COLORS[i % COLORS.length]));
    return svg;
  }
  function legend(series, avg) {
    return h('div.gr-legend', series.map((s, i) => h('span', h('i', { style: `background:${COLORS[i % COLORS.length]}` }), s.name)),
      avg ? h('span', h('i.is-dash'), "Sinf o'rtachasi") : '');
  }
  async function growthCard(ids) {
    const d = await api(`/api/growth${ids ? `?ids=${ids}` : ''}`);
    const box = h('div.gr-box');
    box.append(chart(d.months, d.series, d.avg), legend(d.series, d.avg));
    return { d, box };
  }

  const prevProfile = extra.profile;
  extra.profile = async (param) => {
    await prevProfile?.(param);
    const uid = Number(param) || APP.id;
    if (!uid) return;
    if (APP.role !== 'owner' && uid !== APP.id) { $('profile-growth')?.remove(); return; }
    if (!$('profile-growth')) ($('profile-plus') || $('profile-social') || $('profile-extra3'))?.after(h('div.profile-extra.sx', { id: 'profile-growth' }));
    try {
      const { d, box } = await growthCard(APP.role === 'owner' ? String(uid) : '');
      const s = d.series[0];
      const lastV = s ? s.data[s.data.length - 1] : 0;
      const prevV = s ? s.data[s.data.length - 2] : 0;
      const diff = Math.round((lastV - prevV) * 10) / 10;
      $('profile-growth').replaceChildren(h('div.sx-card', h('h3', "📈 O'sish grafigi (oyma-oy)"),
        h('p.sx-muted', diff >= 0 ? `Bu oy o'tgan oydan +${diff} ball ko'proq 🚀` : `Bu oy o'tgan oydan ${Math.abs(diff)} ball kam — harakat qiling! 💪`), box));
    } catch (err) { fail(err); }
  };

  // ---------------- Ustoz yordamchisi (owner) ----------------
  viewLoaders.ustoz = async () => {
    const root = $('sx-ustoz');
    if (!root || APP.role !== 'owner') return;
    root.replaceChildren();
    // AI dars rejasi
    const topic = h('input.input', { placeholder: "Mavzu: masalan «JavaScript sikllar» yoki «CSS Flexbox»", maxlength: 300 });
    const minutes = h('select.input.sx-w-auto', [45, 60, 90, 120].map((m) => h('option', { value: m, selected: m === 60 }, `${m} daqiqa`)));
    const level = h('select.input.sx-w-auto', ["boshlang'ich", "o'rta", 'kuchli'].map((l) => h('option', { value: l }, l)));
    const out = h('div');
    const go = btn('btn btn--primary', '✨ Reja tuzish', async () => {
      if (!topic.value.trim()) { toast('Mavzuni yozing'); return; }
      go.disabled = true;
      out.replaceChildren(h('p.sx-muted', '🤖 AI dars rejasi va test tuzyapti...'));
      try {
        const r = await api('/api/ai-plan', { method: 'POST', body: { topic: topic.value, minutes: minutes.value, level: level.value } });
        out.replaceChildren(h('pre.aj-text', r.text), btn('btn btn--ghost', '📋 Nusxa olish', () => navigator.clipboard.writeText(r.text).then(() => toast('Nusxa olindi'))));
      } catch (err) { out.replaceChildren(); fail(err); } finally { go.disabled = false; }
    });
    root.append(h('div.sx-card', h('h3', '✨ AI dars rejasi'), h('p.sx-muted', "Mavzuni yozing — AI daqiqalarga bo'lingan dars rejasi, misol, 5 ta test savoli va uy vazifasini tuzib beradi."),
      topic, h('div.sx-row', minutes, level, go), out));
    // Xavf belgisi
    const risk = h('div.sx-card', h('h3', '⚠️ Orqada qolayotganlar'));
    root.append(risk);
    try {
      const d = await api('/api/risk');
      if (!d.items.length) risk.append(h('p', "Hamma yaxshi — orqada qolayotgan o'quvchi yo'q 🎉"));
      const lv = ['', '🟡 Diqqat', '🟠 Xavf', '🔴 Jiddiy'];
      d.items.forEach((r) => risk.append(h('div.rk-row', h('div.rk-head', h('b', r.name), h(`span.rk-lv.rk-lv--${r.level}`, lv[r.level])),
        h('ul', r.reasons.map((t) => h('li', t))))));
      const tip = h('div');
      if (d.items.length) {
        risk.append(btn('btn btn--primary', '🤖 AI maslahat bersin', async (e) => {
          e.target.disabled = true;
          tip.replaceChildren(h('p.sx-muted', '🤖 AI o\'ylayapti...'));
          try { const r = await api('/api/risk/ai', { method: 'POST' }); tip.replaceChildren(h('pre.aj-text', r.text)); } catch (err) { fail(err); } finally { e.target.disabled = false; }
        }), tip);
      }
    } catch (err) { fail(err); }
    // O'quvchilarni solishtirish
    const cmp = h('div.sx-card', h('h3', "📈 O'quvchilarni solishtirish (oyma-oy)"));
    root.append(cmp);
    try {
      const first = await api('/api/growth');
      const picks = h('div.gr-picks');
      const top = first.series.slice().sort((a, b) => b.data.reduce((x, y) => x + y, 0) - a.data.reduce((x, y) => x + y, 0)).slice(0, 4).map((s) => s.id);
      const chosen = new Set(top);
      const area = h('div');
      const draw = async () => {
        if (!chosen.size) { area.replaceChildren(h('p.sx-muted', "O'quvchi tanlang")); return; }
        try { const { box } = await growthCard([...chosen].join(',')); area.replaceChildren(box); } catch (err) { fail(err); }
      };
      first.people.forEach((p) => {
        const cb = h('input', { type: 'checkbox', checked: chosen.has(p.id) });
        cb.addEventListener('change', () => { if (cb.checked) { if (chosen.size >= 8) { cb.checked = false; toast("Ko'pi bilan 8 kishi"); return; } chosen.add(p.id); } else chosen.delete(p.id); draw(); });
        picks.append(h('label.gr-pick', cb, ` ${p.name}`));
      });
      cmp.append(h('p.sx-muted', "Kimlarni solishtirishni belgilang (8 tagacha). Kulrang chiziq — sinf o'rtachasi."), picks, area);
      draw();
    } catch (err) { fail(err); }
  };

  // ---------------- Pastki menyu: faol bo'limni belgilash ----------------
  function markNav() {
    const v = (location.hash.slice(1) || 'games').split('/')[0];
    document.querySelectorAll('.mnav__item[data-mnav]').forEach((a) => a.classList.toggle('is-active', a.dataset.mnav === v));
  }
  window.addEventListener('hashchange', markNav);
  markNav();
})();
