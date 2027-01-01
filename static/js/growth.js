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
    try {
      const d = await api('/api/league');
      root.querySelector('.lg')?.remove();
      if (d.rows.length >= 2) {
        const card = h('div.sx-card.wc.lg', h('div.wc__head', h('h3', '🏟 Guruhlar ligasi'), h('small.sx-muted', "Bu hafta, o'rtacha ball bo'yicha")),
          h('p.sx-muted', `G'olib guruhning har bir a'zosi hafta oxirida +${d.prize} ball oladi.`));
        d.rows.forEach((g, i) => card.append(h(`div.wc__row${g.id === d.mine ? '.is-me' : ''}`, h('b.wc__pos', ['🥇', '🥈', '🥉'][i] || `${i + 1}`),
          h('span.sx-grow', `${g.name}`, h('small.sx-muted', ` · ${g.members} kishi`)), h('b', `${g.avg} o'rtacha`))));
        if (d.last.length) card.append(h('p.sx-muted.wc__last', `O'tgan hafta g'olibi: 🏆 ${d.last[0].name}`));
        root.querySelector('.wc')?.after(card);
      }
    } catch (err) { fail(err); }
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

  // ---------------- Qiyin mavzular xaritasi, guruhlarni solishtirish (owner) ----------------
  const daraja = (f) => (f < 50 ? 'past' : f < 75 ? 'orta' : 'yaxshi');
  async function qiyinKarta(karta, rejaga) {
    const tanlov = h('div.sx-row'), joy = h('div');
    karta.append(h('p.sx-muted', "Imtihon, dars testi va sinov testlaridagi javoblardan. Katakda to'g'ri javoblar foizi: qizil qiyin, yashil oson."), tanlov, joy);
    const st = { kun: 30, guruh: '' };
    const chiz = async () => {
      const d = await api(`/api/qiyin?kun=${st.kun}&guruh=${st.guruh}`);
      const kun = h('select.input.sx-w-auto', { 'aria-label': 'Muddat' }, d.kunlar.map((k) => h('option', { value: k, selected: k === d.kun }, k === 365 ? '1 yil' : `${k} kun`)));
      const gr = h('select.input.sx-w-auto', { 'aria-label': 'Guruh' }, h('option', { value: '' }, 'Hamma guruhlar'), d.guruhlar.map((g) => h('option', { value: g.id, selected: g.id === d.guruh }, g.name)));
      kun.addEventListener('change', () => { st.kun = kun.value; chiz().catch(fail); });
      gr.addEventListener('change', () => { st.guruh = gr.value; chiz().catch(fail); });
      tanlov.replaceChildren(kun, gr);
      if (!d.qatorlar.length) { joy.replaceChildren(h('p', "Bu muddatda test yechilmagan. Imtihon yoki dars testi o'tkazsangiz, xarita o'zi to'ladi.")); return; }
      const eng = d.ustunlar[0];
      joy.replaceChildren(
        h('p', h('b', `Eng qiyin: ${eng.topic} — ${eng.nom}`), ` (${eng.foiz}% to'g'ri, ${eng.n} ta javob) `, btn('btn btn--ghost btn--sm', '✨ Shu mavzuga reja', () => rejaga(`${eng.topic}: ${eng.nom}`))),
        h('div.qm-quti', h('table.qm', h('thead', h('tr', h('th', "O'quvchi"), d.ustunlar.map((u) => h('th', h('small', u.topic), u.nom)))),
          h('tbody', h('tr.qm-jami', h('th', 'Hamma'), d.ustunlar.map((u) => h(`td.qm--${daraja(u.foiz)}`, { title: `${u.n} ta javob` }, `${u.foiz}%`))),
            d.qatorlar.map((q) => h('tr', h('th', q.name), q.h.map((k) => (k ? h(`td.qm--${daraja(k[0])}`, { title: `${k[1]} ta javob` }, `${k[0]}%`) : h('td.qm--yoq', '·')))))))),
        d.savollar.length ? h('h4', 'Eng ko\'p xato qilingan savollar') : '',
        ...d.savollar.map((s) => h('div.rk-row', h('div.rk-head', h('b', s.savol), h('span.sx-muted', `${s.foiz}% to'g'ri, ${s.n} ta javob`)), h('small.sx-muted', `${s.topic}, ${s.nom}. Javobi: ${s.javob}`))));
    };
    await chiz();
  }
  async function guruhKarta(karta) {
    const d = await api('/api/guruhlar/solishtir');
    if (d.guruhlar.length < 2) { karta.append(h('p.sx-muted', "Solishtirish uchun o'quvchisi bor kamida 2 ta guruh kerak. Guruhlar bo'limida tuzasiz.")); if (!d.guruhlar.length) return; }
    const f = (v) => (v === null ? h('td.qm--yoq', '·') : h(`td.qm--${daraja(v)}`, `${v}%`));
    karta.append(h('p.sx-muted', "Chiziq: bitta o'quvchiga to'g'ri keladigan haftalik ball. Jadval: so'nggi 30 kun."), h('div.gr-box', chart(d.haftalar, d.guruhlar), legend(d.guruhlar)),
      h('div.qm-quti', h('table.qm', h('thead', h('tr', ['Guruh', "O'quvchi", 'Shu hafta ball', 'Davomat', 'Uy vazifa', 'Testlar', '7 kunda kirgan'].map((t) => h('th', t)))),
        h('tbody', d.guruhlar.map((g) => h('tr', h('th', g.name), h('td', g.odam), h('td', g.data[g.data.length - 1]), f(g.davomat), f(g.vazifa), f(g.test), f(g.faol)))))));
    if (d.guruhsiz) karta.append(h('p.sx-muted', `Guruhga qo'shilmagan o'quvchilar: ${d.guruhsiz} ta.`));
  }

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
    // Qiyin mavzular xaritasi va guruhlar (ustoz.py)
    const xarita = h('div.sx-card', h('h3', '🗺️ Qiyin mavzular xaritasi'));
    root.append(xarita);
    const rejaga = (mavzu) => { topic.value = mavzu; topic.scrollIntoView({ block: 'center' }); toast('Mavzu rejaga yozildi, «Reja tuzish» ni bosing'); };
    await qiyinKarta(xarita, rejaga).catch(fail);
    const guruhlar = h('div.sx-card', h('h3', '👥 Guruhlarni solishtirish'));
    root.append(guruhlar);
    await guruhKarta(guruhlar).catch(fail);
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

  // ---------------- Darsda «Tushundim / Tushunmadim» ----------------
  let pulseSeen = null;
  async function pulseTick() {
    if (document.hidden) return;
    let d;
    try { d = await api('/api/pulse'); } catch { return; }
    window.Tilla?.set(d.tilla);
    let w = $('pulse-w');
    if (APP.role === 'owner') { paintOwnerPulse(d); return; }
    if (!d.active || d.mine || pulseSeen === d.id) { w?.remove(); return; }
    if (!w) {
      w = h('div.pulse-w', { id: 'pulse-w' });
      document.body.append(w);
    }
    const vote = (v) => async () => {
      try { await api('/api/pulse', { method: 'POST', body: { id: d.id, vote: v } }); toast(v === 'yes' ? "👍 Zo'r!" : "🤔 Ustoz yana tushuntiradi"); pulseSeen = d.id; w.remove(); } catch (err) { fail(err); }
    };
    w.replaceChildren(h('b', `🙋 «${d.topic}» — tushundingizmi?`), h('div.pulse-w__row', btn('btn btn--primary', '👍 Tushundim', vote('yes')), btn('btn btn--ghost', '🤔 Tushunmadim', vote('no'))),
      h('button.pulse-w__x', { type: 'button', title: 'Yopish', onclick: () => { pulseSeen = d.id; w.remove(); } }, '×'));
  }
  function paintOwnerPulse(d) {
    const box = $('pulse-owner');
    if (!box) return;
    const out = box.querySelector('.pulse-out');
    if (!d.active) { out.replaceChildren(h('p.sx-muted', "Hozir savol yo'q. Mavzuni yozib «Boshlash» ni bosing — o'quvchilar ekranida tugmalar chiqadi.")); return; }
    const y = d.yes.length; const n = d.no.length; const all = Math.max(1, y + n);
    const bar = h('div.pulse-bar', h('span.pulse-bar__y', { style: `width:${(y / all) * 100}%` }), h('span.pulse-bar__n', { style: `width:${(n / all) * 100}%` }));
    out.replaceChildren(h('p', h('b', `«${d.topic}»`), ` — 👍 ${y} tushundi · 🤔 ${n} tushunmadi`), bar,
      n ? h('p.sx-muted', `Tushunmaganlar: ${d.no.join(', ')}`) : '', y ? h('p.sx-muted', `Tushunganlar: ${d.yes.join(', ')}`) : '');
  }
  setInterval(pulseTick, APP.role === 'owner' ? 3000 : 8000);
  setTimeout(pulseTick, 2000);

  if (APP.role === 'owner') {
    const prevU = viewLoaders.ustoz;
    viewLoaders.ustoz = async (...a) => {
      await prevU?.(...a);
      const root = $('sx-ustoz');
      if (!root) return;
      const topic = h('input.input', { placeholder: "Mavzu: masalan «for sikli»", maxlength: 80 });
      const box = h('div.sx-card', { id: 'pulse-owner' }, h('h3', '🙋 Darsda: tushundingizmi?'),
        h('div.sx-row', topic, btn('btn btn--primary', '▶️ Boshlash', async () => { try { await api('/api/pulse', { method: 'POST', body: { topic: topic.value } }); pulseTick(); } catch (err) { fail(err); } }),
          btn('btn btn--ghost', '⏹ Tugatish', async () => { try { await api('/api/pulse', { method: 'POST', body: { stop: true } }); pulseTick(); } catch (err) { fail(err); } })),
        h('div.pulse-out'));
      // Avtomatik guruhlash
      const n = h('select.input.sx-w-auto', [3, 2].map((v) => h('option', { value: v }, `${v} ta guruh`)));
      const gout = h('div');
      let plan = null;
      const make = btn('btn btn--primary', '🧠 Taklif tuzish', async () => {
        try {
          plan = (await api(`/api/auto-groups?n=${n.value}`)).groups;
          gout.replaceChildren(h('div.ag-grid', plan.map((g) => h('div.ag-col', h('b', `${g.name} (${g.people.length})`),
            h('ul', g.people.map((p) => h('li', `${p.name} — ${p.score} ball, vazifa ${p.hw}%`)))))),
          btn('btn btn--primary', '✅ Shu guruhlarga bo\'lish', async () => {
            if (!window.confirm("O'quvchilar shu guruhlarga o'tkazilsinmi? (eski guruhi o'zgaradi)")) return;
            try { await api('/api/auto-groups', { method: 'POST', body: { groups: plan.map((g) => ({ name: g.name, ids: g.people.map((p) => p.id) })) } }); toast("✅ Guruhlarga bo'lindi"); } catch (err) { fail(err); }
          }));
        } catch (err) { fail(err); }
      });
      const ag = h('div.sx-card', h('h3', "🧠 Avtomatik guruhlash"),
        h('p.sx-muted', "Oxirgi 2 oydagi ball va uy vazifa topshirish foiziga qarab o'quvchilarni darajasi bo'yicha guruhlarga bo'ladi. Avval taklifni ko'rasiz, keyin tasdiqlaysiz."),
        h('div.sx-row', n, make), gout);
      root.querySelector('.sx-card')?.after(box);
      root.append(ag);
      pulseTick();
    };
  }

  // ---------------- Pastki menyu: faol bo'limni belgilash ----------------
  function markNav() {
    const v = (location.hash.slice(1) || 'games').split('/')[0];
    document.querySelectorAll('.mnav__item[data-mnav]').forEach((a) => a.classList.toggle('is-active', a.dataset.mnav === v));
  }
  window.addEventListener('hashchange', markNav);
  markNav();
})();
