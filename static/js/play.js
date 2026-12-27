// Kunlik vazifa (streak), Loyihalar ko'rgazmasi, Sertifikatlar, Jonli viktorina (PIN bilan) va Mini-o'yinlar
(() => {
  const Oyin = window.Oyin;
  const { api, el, icon, avatarEl, viewLoaders } = Oyin;
  const { fail, btn, ago, num, input, modal, toast, shrink, reportBtn, h, hashParts } = Oyin.sx;
  const APP = window.APP || {};
  const $ = (id) => document.getElementById(id);
  const isStaff = APP.role === 'owner' || APP.admin;
  const timers = {};
  const stopTimer = (k) => { clearInterval(timers[k]); clearTimeout(timers[k]); timers[k] = 0; };
  window.addEventListener('hashchange', () => {
    const v = hashParts()[0];
    if (v !== 'kahoot') stopTimer('kh');
    if (v !== 'mini') { stopTimer('room'); stopTimer('snake'); stopTimer('chx'); }
    else if (hashParts()[1] !== 'sea' && hashParts()[1] !== 'room') stopTimer('room');
  });

  // =====================================================================
  //  Kunlik vazifa
  // =====================================================================
  async function loadDaily() {
    const root = $('sx-daily');
    if (!root) return;
    let d;
    try { d = await api('/api/daily'); } catch (err) { fail(err); return; }
    const s = d.streak;
    const week = h('div.dl-week', d.week.map((w) => h(`div.dl-day${w.ok ? '.is-ok' : w.tried ? '.is-miss' : ''}`,
      h('span', w.ok ? '🔥' : w.tried ? '✖' : '·'), h('small', ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'][new Date(w.day).getDay()]))));
    const hero = h('div.dl-hero',
      h('div.dl-flame', h('b', s.streak), h('span', '🔥')),
      h('div.sx-grow', h('h2', s.streak ? `${s.streak} kun ketma-ket!` : 'Bugundan boshlang!'),
        h('p.sx-muted', `Rekord: ${s.best} kun · Jami: ${s.total} kun. Har kuni 3 ta dasturlash savoli — 2 tasiga to'g'ri javob bersangiz, olov yonadi va +${d.prize + 10 * Math.min(s.streak + 1, 10)} o'yin puli olasiz.`),
        week));
    const qbox = h('div.dl-qs');
    const answers = d.questions.map(() => null);
    const submit = btn('btn btn--primary', 'Javoblarni yuborish', async () => {
      if (answers.some((a) => a == null)) { toast('Hamma savolga javob bering'); return; }
      submit.disabled = true;
      try {
        const r = await api('/api/daily', { method: 'POST', body: { answers } });
        toast(r.prize ? `🔥 ${r.correct}/3 to'g'ri! +${r.prize} o'yin puli` : `${r.correct}/3 — bugun olov yonmadi. Ertaga yana urinib ko'ring!`);
        loadDaily();
      } catch (err) { fail(err); submit.disabled = false; }
    });
    d.questions.forEach((q, i) => {
      const opts = h('div.dl-opts');
      q.options.forEach((o, j) => {
        const done = d.done && q.a != null;
        const cls = done ? (j === q.a ? ' dl-ok' : '') : '';
        const b = btn(`dl-opt${cls}`, o, done ? null : () => {
          answers[i] = j;
          opts.querySelectorAll('.dl-opt').forEach((x, k) => x.classList.toggle('is-on', k === j));
        });
        opts.append(b);
      });
      qbox.append(h('div.sx-card.dl-q', h('span.sx-tag', q.type), h('h3', q.q), q.code ? h('pre.dl-code', q.code) : '', opts));
    });
    const top = h('div.sx-card', h('h3', '🏆 Eng uzun olovlar'), h('ol.dl-top', d.top.length ? d.top.map((t) => h('li', avatarEl(t.name, t.avatar, 'avatar'), h('span.sx-grow', t.name), h('b', `🔥 ${t.streak}`))) : h('p.sx-muted', "Hali hech kim yo'q")));
    root.replaceChildren(hero,
      d.done ? h('div.sx-card.dl-done', h('h3', d.done.correct >= 2 ? `✅ Bugungi vazifa bajarildi (${d.done.correct}/3)` : `❌ Bugun ${d.done.correct}/3 — olov yonmadi`), h('p.sx-muted', 'Ertaga yangi savollar chiqadi. To\'g\'ri javoblar yashil rangda.')) : '',
      qbox, d.done ? '' : submit, top);
  }
  viewLoaders.daily = loadDaily;

  // =====================================================================
  //  Loyihalar ko'rgazmasi
  // =====================================================================
  const pj = { tab: 'new' };
  async function loadShowcase() {
    const root = $('sx-showcase');
    if (!root) return;
    let d;
    try { d = await api(`/api/showcase?tab=${pj.tab}`); } catch (err) { fail(err); return; }
    const tabs = h('div.vt-tabs', [['new', 'Yangi'], ['top', '⭐ Eng yaxshi'], ['mine', 'Mening loyihalarim']].map(([k, t]) =>
      btn(`vt-chip${pj.tab === k ? ' is-on' : ''}`, t, () => { pj.tab = k; loadShowcase(); })));
    const grid = h('div.pj-grid');
    d.items.forEach((p, i) => {
      const vote = btn(`pj-vote${p.voted ? ' is-on' : ''}`, `⭐ ${p.votes}`, async () => {
        try { const r = await api(`/api/showcase/${p.id}/vote`, { method: 'POST' }); vote.textContent = `⭐ ${r.votes}`; vote.classList.toggle('is-on', r.voted); } catch (err) { fail(err); }
      }, p.mine ? "O'z loyihangiz" : 'Ovoz berish');
      if (p.mine) vote.disabled = true;
      const cover = p.img ? h('img.pj-img', { src: p.img, alt: '', loading: 'lazy' }) : h('div.pj-img.pj-img--empty', { style: `--h:${(p.id * 47) % 360}` }, p.title.slice(0, 1).toUpperCase());
      const acts = h('div.pj-acts', vote, h('a.btn.btn--primary', { href: p.url, target: '_blank', rel: 'noopener noreferrer' }, icon('link'), ' Ochish'));
      if (!p.mine) acts.append(reportBtn('project', p.id));
      if (p.mine || d.staff) {
        acts.append(btn('sx-icon-btn', icon('trash'), async () => {
          if (!window.confirm("Loyiha o'chirilsinmi?")) return;
          try { await api(`/api/showcase/${p.id}/delete`, { method: 'POST' }); loadShowcase(); } catch (err) { fail(err); }
        }, "O'chirish"));
      }
      grid.append(h('article.pj-card', pj.tab === 'top' && i < 3 ? h('span.pj-medal', ['🥇', '🥈', '🥉'][i]) : '', cover,
        h('div.pj-body', h('h3', p.title), h('p.sx-muted', p.about || ''),
          h('div.hb-who', avatarEl(p.name, p.avatar, 'avatar hb-av'), h('div.hb-who__t', p.owner.startsWith('u') ? h('a', { href: `#profile/${p.owner.slice(1)}` }, p.name) : h('strong', p.name), h('small', ago(p.created))))),
        acts));
    });
    if (!d.items.length) grid.append(h('p.sx-empty', "Hali loyiha yo'q. Saytingizni birinchi bo'lib ko'rsating!"));
    root.replaceChildren(h('div.hb-bar', h('div.sx-grow', h('h2', '🚀 Loyihalar ko\'rgazmasi'), h('p.sx-muted', "Yasagan saytingiz yoki o'yiningizni ko'rsating, boshqalar ⭐ ovoz beradi.")),
      btn('btn btn--primary', [icon('plus'), ' Loyiha qo\'shish'], addProject)), tabs, grid);
  }
  function addProject() {
    const title = input('', 'Loyiha nomi');
    const url = input('', 'Havola: https://...');
    url.type = 'url';
    const about = input('', 'Qisqacha: nima qiladi, nimada yasalgan', '', 'textarea');
    about.rows = 3;
    let file = null;
    const pic = h('input', { type: 'file', accept: 'image/*', onchange: async () => { file = pic.files[0] ? await shrink(pic.files[0]) : null; } });
    modal({
      title: "🚀 Loyiha qo'shish",
      body: [title, url, about, h('label.sx-muted', 'Rasm (sayt skrinshoti, ixtiyoriy): ', pic)],
      ok: "Qo'shish",
      onOk: async () => {
        const form = new FormData();
        form.append('title', title.value);
        form.append('url', url.value.trim());
        form.append('about', about.value);
        if (file) form.append('img', file);
        await api('/api/showcase/new', { method: 'POST', form });
        toast("Loyiha qo'shildi!");
        pj.tab = 'new';
        loadShowcase();
      },
    });
  }
  viewLoaders.showcase = loadShowcase;

  // =====================================================================
  //  Sertifikatlar
  // =====================================================================
  function certCanvas(c, name) {
    const cv = h('canvas', { width: 1600, height: 1130 });
    const x = cv.getContext('2d');
    const g = x.createLinearGradient(0, 0, 1600, 1130);
    g.addColorStop(0, '#fffdf5');
    g.addColorStop(1, '#fff7e0');
    x.fillStyle = g;
    x.fillRect(0, 0, 1600, 1130);
    x.strokeStyle = '#b8860b';
    x.lineWidth = 14;
    x.strokeRect(40, 40, 1520, 1050);
    x.lineWidth = 3;
    x.strokeRect(70, 70, 1460, 990);
    x.textAlign = 'center';
    x.fillStyle = '#7c5a00';
    x.font = 'bold 92px Georgia, serif';
    x.fillText('SERTIFIKAT', 800, 230);
    x.font = '34px Georgia, serif';
    x.fillStyle = '#555';
    x.fillText('Ushbu sertifikat', 800, 320);
    x.font = 'bold 76px Georgia, serif';
    x.fillStyle = '#1e293b';
    x.fillText(name, 800, 430, 1300);
    x.fillStyle = '#b8860b';
    x.fillRect(450, 460, 700, 3);
    x.font = '34px Georgia, serif';
    x.fillStyle = '#555';
    x.fillText('quyidagi kursni muvaffaqiyatli tugatgani uchun beriladi:', 800, 540);
    x.font = 'bold 60px Georgia, serif';
    x.fillStyle = '#1d4ed8';
    x.fillText(`${c.emoji} ${c.title}`, 800, 640, 1300);
    x.font = '32px Georgia, serif';
    x.fillStyle = '#444';
    const d = new Date(c.date * 1000);
    x.fillText(`${c.lessons} ta dars · o'rtacha natija ${c.score}% · ${d.toLocaleDateString('uz')}`, 800, 720);
    // Muhr
    x.beginPath();
    x.arc(1300, 900, 95, 0, Math.PI * 2);
    x.fillStyle = '#b91c1c';
    x.fill();
    x.fillStyle = '#fff';
    x.font = 'bold 64px Georgia, serif';
    x.fillText('★', 1300, 925);
    x.textAlign = 'left';
    x.fillStyle = '#666';
    x.font = '24px monospace';
    x.fillText(`Tekshirish: ${window.location.origin}/cert/${c.code}`, 130, 960);
    x.font = 'italic 30px Georgia, serif';
    x.fillText("O'yin — o'quv markazi", 130, 900);
    return cv;
  }
  async function loadCerts() {
    const root = $('sx-certs');
    if (!root) return;
    let d;
    try { d = await api('/api/certs'); } catch (err) { fail(err); return; }
    const list = h('div.ct-list');
    d.certs.forEach((c) => {
      const cv = certCanvas(c, d.name);
      cv.className = 'ct-canvas';
      list.append(h('div.sx-card.ct-item', cv, h('div.sx-row',
        btn('btn btn--primary', [icon('download'), ' Rasm (PNG)'], () => h('a', { href: cv.toDataURL('image/png'), download: `sertifikat-${c.title}.png` }).click()),
        btn('btn btn--ghost', '🖨 Chop etish / PDF', () => {
          const w = window.open('', '_blank');
          if (!w) { toast('Oyna ochilmadi — brauzerda ruxsat bering'); return; }
          w.document.write(`<title>Sertifikat</title><style>@page{size:A4 landscape;margin:0}body{margin:0}img{width:100%;display:block}</style><img src="${cv.toDataURL('image/png')}">`);
          w.document.close();
          setTimeout(() => w.print(), 400);
        }),
        btn('btn btn--ghost', [icon('link'), ' Havolani nusxalash'], async () => {
          try { await navigator.clipboard.writeText(`${window.location.origin}/cert/${c.code}`); toast('Nusxalandi'); } catch { window.prompt('Havola:', `${window.location.origin}/cert/${c.code}`); }
        }))));
    });
    root.replaceChildren(h('div.hb-bar', h('div.sx-grow', h('h2', '🎓 Sertifikatlarim'), h('p.sx-muted', "Kursning hamma darsidan o'tsangiz — chiroyli sertifikat olasiz. Uni chop etish yoki PDF qilib saqlash mumkin."))),
      d.certs.length ? list : h('div.sx-card', h('p', "Hali sertifikat yo'q."), h('a.btn.btn--primary', { href: '#courses' }, icon('cap'), ' Kurslarga o\'tish')));
  }
  viewLoaders.certs = loadCerts;

  // =====================================================================
  //  Jonli viktorina
  // =====================================================================
  const KH_COLORS = ['#e11d48', '#2563eb', '#ca8a04', '#16a34a'];
  const KH_SHAPES = ['▲', '◆', '●', '■'];
  async function loadKahoot(param) {
    const root = $('sx-kahoot');
    if (!root) return;
    stopTimer('kh');
    const parts = hashParts();
    if (parts[1] === 'edit') { editQuiz(parts[2] ? Number(parts[2]) : null); return; }
    if (parts[1] === 'play' && parts[2]) { joinGame(parts[2]); return; }
    if (param && /^\d{6}$/.test(param)) { joinGame(param); return; }
    let d;
    try { d = await api('/api/kahoot'); } catch (err) { fail(err); return; }
    const pin = input('kh-pin', 'Kirish kodi');
    pin.maxLength = 12;
    pin.autocapitalize = 'characters';
    pin.autocomplete = 'off';
    pin.spellcheck = false;
    const joinForm = h('form.kh-join', { onsubmit: (e) => {
      e.preventDefault();
      const v = pin.value.trim().replace(/\s+/g, '');
      if (/^\d{6}$/.test(v) || /^[A-Za-z]{3,10}\d{0,2}$/.test(v)) window.location.hash = `kahoot/play/${v.toUpperCase()}`;
      else toast("Telegram bot bergan harfli kodni yozing (masalan: KITOB)");
    } },
      h('h2', '🎯 Jonli viktorina'), h('p.sx-muted', "Ustoz ko'rsatgan PIN'ni Telegram botga yuboring (/viktorinapin 123456) — bot bergan harfli kodni shu yerga yozing. Tezroq javob — ko'proq ball!"),
      d.bot ? h('a.kh-botlink', { href: `https://t.me/${d.bot}`, target: '_blank', rel: 'noopener' }, `✈️ Telegram botni ochish: @${d.bot}`) : '',
      h('div.sx-row', pin, h('button.btn.btn--primary', { type: 'submit' }, 'Kirish')));
    const live = d.live.length ? h('div.sx-card', h('h3', '🔴 Hozir boshlanayotganlar'), h('p.sx-muted', "Kirish kodini olish uchun PIN'ni Telegram botga yuboring"),
      d.live.map((g) => h('a.kh-live', d.bot ? { href: `https://t.me/${d.bot}`, target: '_blank', rel: 'noopener' } : {},
        h('b', g.title), h('span.sx-muted', `${g.host} · ${g.players} o'yinchi`), h('span.sx-tag', `PIN ${g.pin}`)))) : '';
    const list = h('div.kh-list');
    d.quizzes.forEach((q) => {
      const acts = h('div.sx-row', btn('btn btn--primary', '▶ Boshlash', async () => {
        try {
          const announce = isStaff && window.confirm("Hammaga bildirishnoma yuborilsinmi? (O'quvchilar PIN bilan darhol kiradi)");
          const r = await api(`/api/kahoot/${q.id}/host`, { method: 'POST', body: { announce } });
          window.location.hash = `kahoot/play/${r.pin}`;
        } catch (err) { fail(err); }
      }));
      if (q.can_edit) {
        acts.append(h('a.btn.btn--ghost', { href: `#kahoot/edit/${q.id}` }, icon('pen'), ' Tahrirlash'),
          btn('sx-icon-btn', icon('trash'), async () => {
            if (!window.confirm("Viktorina o'chirilsinmi?")) return;
            try { await api(`/api/kahoot/${q.id}/delete`, { method: 'POST' }); loadKahoot(); } catch (err) { fail(err); }
          }, "O'chirish"));
      }
      list.append(h('div.sx-card.kh-quiz', h('div.sx-grow', h('h3', q.title), h('p.sx-muted', `${q.count} ta savol · ${q.name} · ${q.plays} marta o'ynalgan`)), acts));
    });
    root.replaceChildren(h('div.kh-top', joinForm, d.hosting ? h('a.btn.btn--ghost', { href: `#kahoot/play/${d.hosting}` }, `↩ O'yiningizga qaytish (PIN ${d.hosting})`) : ''), live,
      h('div.hb-bar', h('h2.sx-grow', 'Viktorinalar'), h('a.btn.btn--primary', { href: '#kahoot/edit' }, icon('plus'), ' Yangi viktorina')), list);
  }

  async function editQuiz(id) {
    const root = $('sx-kahoot');
    let data = { title: '', questions: [{ q: '', options: ['', '', '', ''], a: 0, time: 20 }] };
    if (id) { try { data = await api(`/api/kahoot/${id}`); } catch (err) { fail(err); window.location.hash = 'kahoot'; return; } }
    const title = input('', 'Viktorina nomi', data.title);
    const qbox = h('div.kh-qs');
    const draw = () => {
      qbox.replaceChildren();
      data.questions.forEach((q, i) => {
        while (q.options.length < 4) q.options.push('');
        const qi = input('', `${i + 1}-savol`, q.q);
        qi.addEventListener('input', () => { q.q = qi.value; });
        const opts = h('div.kh-eopts', q.options.map((o, j) => {
          const r = h('input', { type: 'radio', name: `kh-a-${i}`, checked: q.a === j, title: "To'g'ri javob", onchange: () => { q.a = j; } });
          const oi = input('', `${KH_SHAPES[j]} variant${j < 2 ? '' : ' (ixtiyoriy)'}`, o);
          oi.addEventListener('input', () => { q.options[j] = oi.value; });
          return h('label.kh-eopt', { style: `--c:${KH_COLORS[j]}` }, r, oi);
        }));
        const time = h('select.input.sx-w-auto', [5, 10, 20, 30, 60, 90].map((t) => h('option', { value: t, selected: q.time === t }, `${t} soniya`)));
        time.addEventListener('change', () => { q.time = Number(time.value); });
        qbox.append(h('div.sx-card.kh-eq', h('div.sx-row', h('b', `${i + 1}.`), h('div.sx-grow', qi), time,
          btn('sx-icon-btn', icon('trash'), () => { data.questions.splice(i, 1); draw(); }, "Savolni o'chirish")), opts,
          h('small.sx-muted', "Doirachani bosib to'g'ri javobni belgilang")));
      });
    };
    draw();
    const bar = h('div.sx-row',
      btn('btn btn--ghost', [icon('plus'), " Savol qo'shish"], () => { data.questions.push({ q: '', options: ['', '', '', ''], a: 0, time: 20 }); draw(); }));
    if (isStaff && APP.aiEnabled) {
      bar.append(btn('btn btn--ghost', '🤖 AI bilan savol tuzish', () => {
        const text = input('', "Mavzu matnini yozing yoki dars matnini qo'ying (kamida 40 harf)", '', 'textarea');
        text.rows = 8;
        modal({ title: '🤖 AI savol tuzadi', wide: true, body: [text], ok: 'Tuzish',
          onOk: async () => {
            const r = await api('/api/study/ai-quiz', { method: 'POST', body: { text: text.value } });
            data.questions = data.questions.filter((q) => q.q.trim()).concat(r.quiz.map((q) => ({ ...q, time: 20 })));
            draw();
            toast(`${r.quiz.length} ta savol qo'shildi`);
          } });
      }));
    }
    const save = btn('btn btn--primary', 'Saqlash', async () => {
      try {
        const qs = data.questions.map((q) => ({ ...q, options: q.options.filter((o) => o.trim()) }));
        await api('/api/kahoot/save', { method: 'POST', body: { id, title: title.value, questions: qs } });
        toast('Saqlandi');
        window.location.hash = 'kahoot';
      } catch (err) { fail(err); }
    });
    root.replaceChildren(h('div.hb-bar', h('a.btn.btn--ghost', { href: '#kahoot' }, icon('arrow-left'), ' Orqaga'), h('h2.sx-grow', id ? 'Viktorinani tahrirlash' : 'Yangi viktorina'), save),
      title, qbox, bar);
  }

  async function joinGame(pin) {
    const root = $('sx-kahoot');
    try {
      const r = await api('/api/kahoot/join', { method: 'POST', body: { pin } });
      if (r.pin && r.pin !== pin) { pin = r.pin; window.history.replaceState(null, '', `#kahoot/play/${pin}`); } // harfli kod → PIN
    } catch (err) { fail(err); window.location.hash = 'kahoot'; return; }
    let lastKey = '';
    const tick = async () => {
      let g;
      try { g = await api(`/api/kahoot/g/${pin}`); } catch (err) { stopTimer('kh'); fail(err); return; }
      if (hashParts()[0] !== 'kahoot') return;
      const key = `${g.state}-${g.i}-${g.answered}-${g.players}-${g.me?.choice}-${g.state === 'q' ? Math.ceil(g.q.left) : ''}`;
      if (key === lastKey) return;
      lastKey = key;
      root.replaceChildren(g.host ? hostView(g, pin) : playerView(g, pin));
    };
    stopTimer('kh');
    await tick();
    timers.kh = setInterval(tick, 900);
  }

  function board(list, limit = 10) {
    return h('ol.kh-board', list.slice(0, limit).map((b, i) => h(`li${b.me ? '.is-me' : ''}`, h('span.kh-place', i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1),
      avatarEl(b.name, b.avatar, 'avatar'), h('span.sx-grow', b.name), b.streak > 1 ? h('small', `🔥${b.streak}`) : '', h('b', num(b.score)))));
  }
  function bars(g) {
    const max = Math.max(1, ...g.counts);
    return h('div.kh-bars', g.q.options.map((o, j) => h(`div.kh-barcol${j === g.a ? '.is-ok' : ''}`, { style: `--c:${KH_COLORS[j]}` },
      h('b', g.counts[j]), h('i', { style: `height:${(g.counts[j] / max) * 100}%` }), h('span', `${KH_SHAPES[j]} ${j === g.a ? '✔' : ''}`))));
  }
  function hostView(g, pin) {
    const next = (label) => btn('btn btn--primary kh-next', label, async () => {
      try { await api(`/api/kahoot/g/${pin}/next`, { method: 'POST' }); } catch (err) { fail(err); }
    });
    const end = btn('btn btn--ghost', 'Tugatish', async () => {
      if (!window.confirm('Viktorina tugatilsinmi?')) return;
      try { await api(`/api/kahoot/g/${pin}/end`, { method: 'POST' }); } catch (err) { fail(err); }
    });
    const wrap = h('div.kh-stage');
    if (g.state === 'lobby') {
      wrap.append(h('div.kh-pinbox', h('small', 'PIN — Telegram botga yuboriladi:'), h('b.kh-bigpin', pin),
        h('div.kh-code', h('small', `O'quvchilar Telegram botga yozadi: /viktorinapin ${pin} — bot ularga kirish kodini beradi`)), h('p', g.title)),
        h('h3', `👥 ${g.players} o'yinchi kirdi`), h('div.kh-lobby', (g.board || []).map((b) => h('span.kh-chip', b.name))),
        h('div.sx-row', next('▶ Boshlash'), end));
    } else if (g.state === 'q') {
      wrap.append(h('div.kh-qhead', h('span.sx-tag', `${g.i + 1} / ${g.total}`), h('span.kh-timer', Math.ceil(g.q.left)), h('span.sx-tag', `${g.answered}/${g.players} javob`)),
        h('h2.kh-q', g.q.q), h('div.kh-opts', g.q.options.map((o, j) => h('div.kh-opt', { style: `--c:${KH_COLORS[j]}` }, h('span', KH_SHAPES[j]), o))),
        h('div.sx-row', next('Javobni ko\'rsatish'), end));
    } else if (g.state === 'reveal') {
      wrap.append(h('h2.kh-q', g.q.q), bars(g), h('p.kh-answer', `✔ To'g'ri javob: ${g.q.options[g.a]}`), board(g.board || [], 5),
        h('div.sx-row', next(g.i + 1 >= g.total ? '🏁 Natijalar' : 'Keyingi savol →'), end));
    } else {
      wrap.append(podium(g), board(g.board || [], 50), h('a.btn.btn--primary', { href: '#kahoot' }, 'Viktorinalarga qaytish'));
    }
    return wrap;
  }
  function podium(g) {
    const top = (g.board || []).slice(0, 3);
    return h('div.kh-podium', h('h2', `🏁 ${g.title} — natijalar`), h('div.kh-pod', [1, 0, 2].map((i) => top[i] ? h(`div.kh-pod__col.kh-pod__col--${i + 1}`,
      avatarEl(top[i].name, top[i].avatar, 'avatar'), h('b', top[i].name), h('small', num(top[i].score)), h('div.kh-pod__bar', ['🥇', '🥈', '🥉'][i])) : '')));
  }
  function playerView(g, pin) {
    const me = g.me || {};
    const wrap = h('div.kh-stage.kh-stage--player');
    const head = h('div.kh-qhead', h('span.sx-tag', g.title), h('span.sx-tag', `${num(me.score || 0)} ball`), me.streak > 1 ? h('span.sx-tag', `🔥 ${me.streak}`) : '');
    if (g.state === 'lobby') {
      wrap.append(head, h('div.kh-wait', h('div.kh-spin'), h('h2', 'Siz o\'yindasiz! ✔'), h('p.sx-muted', `${g.host_name} boshlashini kuting... (${g.players} o'yinchi)`)));
    } else if (g.state === 'q') {
      if (me.choice != null) {
        wrap.append(head, h('div.kh-wait', h('div.kh-spin'), h('h2', 'Javob qabul qilindi'), h('p.sx-muted', 'Boshqalarni kutyapmiz...')));
      } else {
        wrap.append(head, h('div.kh-qhead', h('span.sx-tag', `${g.i + 1} / ${g.total}`), h('span.kh-timer', Math.ceil(g.q.left))), h('h2.kh-q', g.q.q),
          h('div.kh-opts.kh-opts--play', g.q.options.map((o, j) => btn('kh-opt', [h('span', KH_SHAPES[j]), o], async (e) => {
            e.currentTarget.closest('.kh-opts').querySelectorAll('button').forEach((b) => { b.disabled = true; });
            try { await api(`/api/kahoot/g/${pin}/answer`, { method: 'POST', body: { i: g.i, choice: j } }); } catch (err) { toast(err.message); }
          }))));
        wrap.querySelectorAll('.kh-opt').forEach((b, j) => b.style.setProperty('--c', KH_COLORS[j]));
      }
    } else if (g.state === 'reveal') {
      const ok = me.choice === g.a;
      wrap.append(head, h(`div.kh-result${ok ? '.is-ok' : '.is-bad'}`, h('div.kh-result__icon', ok ? '✔' : '✖'),
        h('h2', ok ? `To'g'ri! +${me.gained}` : me.choice == null ? 'Vaqt tugadi' : "Noto'g'ri"),
        h('p', `To'g'ri javob: ${g.q.options[g.a]}`), h('p', `Siz ${me.place}-o'rindasiz`)));
    } else {
      wrap.append(podium(g), h('div.kh-result.is-ok', h('h2', `Siz ${me.place}-o'rin · ${num(me.score || 0)} ball`), me.place <= 3 && g.players >= 2 ? h('p', "🎁 Mukofot: o'yin puli hisobingizga tushdi!") : ''),
        h('a.btn.btn--primary', { href: '#kahoot' }, 'Viktorinalarga qaytish'));
    }
    return wrap;
  }
  viewLoaders.kahoot = loadKahoot;

  // =====================================================================
  //  Mini-o'yinlar
  // =====================================================================
  const GAMES = [['2048', '🔢', '2048', 'Raqamlarni qo\'shib 2048 ga yeting'], ['snake', '🐍', 'Ilon', 'Olmalarni yeb, uzunroq bo\'ling'],
    ['xo', '❌', 'X-O', "Do'st bilan onlayn yoki kompyuterga qarshi"], ['checkers', '⚫', 'Shashka', "AI ga qarshi, do'st bilan onlayn yoki bir telefonda"],
    ['chess', '♛', 'Shaxmat', 'AI, onlayn reyting, darslar'], ['sea', '🚢', 'Dengiz jangi', "Do'st bilan onlayn yoki kompyuterga qarshi"],
    ['reaction', '⚡', 'Reaksiya testi', 'Qanchalik tez bosasiz?']];

  async function loadMini(param) {
    const root = $('sx-mini');
    if (!root) return;
    stopTimer('room');
    stopTimer('snake');
    stopTimer('chx');
    const parts = hashParts();
    if (param === 'chess') { chessHub(root, parts[2] || 'home', parts[3]); return; }
    if (param === '2048') { game2048(root); return; }
    if (param === 'snake') { gameSnake(root); return; }
    if (param === 'reaction') { gameReaction(root); return; }
    if (param === 'sea') { if (parts[2]) seaRoom(parts[2]); else seaMenu(root); return; }
    if (param === 'room' && parts[2]) { openRoom(parts[2]); return; }
    if (param === 'xo' || param === 'checkers' || param === 'chess') { chooseMode(root, param); return; }
    let d;
    let rooms;
    try { [d, rooms] = await Promise.all([api('/api/mini/top'), api('/api/mini/rooms')]); } catch (err) { fail(err); return; }
    const tiles = h('div.mg-tiles', GAMES.map(([k, e, t, s]) => h('a.mg-tile', { href: `#mini/${k}` }, h('span.mg-tile__e', k === 'chess' ? chxPieceImg('wN', 'mg-tile__img') : e), h('b', t), h('small', s),
      d.mine[k] ? h('span.sx-tag', k === 'reaction' ? `Rekordingiz: ${1000 - d.mine[k]} ms` : `Rekordingiz: ${num(d.mine[k])}`) : '')));
    const open = rooms.open.filter((r) => r.seat == null);
    const roomsBox = h('div.sx-card', h('h3', '🎮 Sizni kutayotgan o\'yinlar'),
      open.length ? open.map((r) => h('div.mg-room', h('span.sx-grow', `${r.label}: ${r.names[0]}`), btn('btn btn--primary', "Qo'shilish", async () => {
        try { await api(`/api/mini/rooms/${r.id}/join`, { method: 'POST' }); window.location.hash = `mini/room/${r.id}`; } catch (err) { fail(err); }
      }))) : h('p.sx-muted', "Hozir ochiq xona yo'q. X-O yoki Shashkani tanlab, o'zingiz oching!"),
      rooms.mine.filter((r) => r.winner == null).map((r) => h('a.mg-room', { href: `#mini/room/${r.id}` }, h('span.sx-grow', `▶ ${r.label}: ${r.names.join(' vs ')}`), h('span.sx-tag', 'Davom etish'))));
    const tops = h('div.mg-tops', ['2048', 'snake', 'reaction'].map((k) => h('div.sx-card', h('h3', `🏆 ${{ 2048: '2048', snake: 'Ilon', reaction: 'Reaksiya' }[k]} rekordlari`),
      h('ol.dl-top', (d.top[k] || []).length ? d.top[k].map((t) => h(`li${t.me ? '.is-me' : ''}`, h('span.sx-grow', t.name), h('b', k === 'reaction' ? `${1000 - t.best} ms` : num(t.best)))) : h('p.sx-muted', "Hali rekord yo'q")))));
    root.replaceChildren(h('h2', '🕹 Mini-o\'yinlar'), tiles, roomsBox, tops);
  }

  async function saveScore(game, score) {
    if (!score) return;
    try {
      const r = await api('/api/mini/score', { method: 'POST', body: { game, score } });
      const f = (v) => (game === 'reaction' ? `${1000 - v} ms` : num(v));
      toast(r.record ? `🏆 Yangi rekord: ${f(score)}!` : `Natija: ${f(score)} (rekordingiz ${f(r.best)})`);
    } catch { /* */ }
  }
  function swipe(elm, fn) {
    let sx = 0;
    let sy = 0;
    elm.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    elm.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return;
      fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    }, { passive: true });
  }
  const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down' };
  const back = () => h('a.btn.btn--ghost', { href: '#mini' }, icon('arrow-left'), " O'yinlar");

  // ---------------- 2048 ----------------
  function game2048(root) {
    let grid;
    let score;
    let over;
    const board = h('div.g2-board');
    const scoreEl = h('b');
    const reset = () => {
      grid = Array(16).fill(0);
      score = 0;
      over = false;
      add(); add(); draw();
    };
    function add() {
      const empty = grid.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      if (empty.length) grid[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < 0.9 ? 2 : 4;
    }
    function draw() {
      board.replaceChildren(...grid.map((v) => h(`div.g2-cell${v ? `.g2-${Math.min(v, 4096)}` : ''}`, v || '')));
      scoreEl.textContent = score;
    }
    function slide(row) {
      const a = row.filter(Boolean);
      for (let i = 0; i < a.length - 1; i += 1) if (a[i] === a[i + 1]) { a[i] *= 2; score += a[i]; a.splice(i + 1, 1); }
      while (a.length < 4) a.push(0);
      return a;
    }
    function move(dir) {
      if (over) return;
      const before = grid.join();
      for (let k = 0; k < 4; k += 1) {
        const idx = [0, 1, 2, 3].map((j) => (dir === 'left' || dir === 'right' ? k * 4 + j : j * 4 + k));
        if (dir === 'right' || dir === 'down') idx.reverse();
        slide(idx.map((i) => grid[i])).forEach((v, j) => { grid[idx[j]] = v; });
      }
      if (grid.join() === before) return;
      add();
      draw();
      const canMove = grid.some((v, i) => !v || (i % 4 < 3 && v === grid[i + 1]) || (i < 12 && v === grid[i + 4]));
      if (!canMove) { over = true; toast("O'yin tugadi!"); saveScore('2048', score); }
    }
    const onKey = (e) => {
      if (hashParts()[1] !== '2048') { document.removeEventListener('keydown', onKey); return; }
      if (KEYS[e.key]) { e.preventDefault(); move(KEYS[e.key]); }
    };
    document.addEventListener('keydown', onKey);
    swipe(board, move);
    reset();
    root.replaceChildren(h('div.hb-bar', back(), h('h2.sx-grow', '🔢 2048'), h('span.sx-tag', 'Ball: ', scoreEl),
      btn('btn btn--ghost', 'Yangi o\'yin', () => { if (!over && score) saveScore('2048', score); reset(); })),
    h('p.sx-muted', "Strelkalar yoki barmoq bilan suring. Bir xil raqamlar qo'shiladi."), board);
  }

  // ---------------- Ilon ----------------
  function gameSnake(root) {
    const N = 20;
    const S = 22;
    const cv = h('canvas.sn-canvas', { width: N * S, height: N * S });
    const x = cv.getContext('2d');
    const scoreEl = h('b', '0');
    let snake;
    let dir;
    let next;
    let food;
    let score;
    let alive;
    const place = () => {
      do { food = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)]; } while (snake.some((p) => p[0] === food[0] && p[1] === food[1]));
    };
    const reset = () => {
      snake = [[10, 10], [9, 10], [8, 10]];
      dir = next = 'right';
      score = 0;
      alive = true;
      place();
      stopTimer('snake');
      timers.snake = setInterval(step, 130);
    };
    const D = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
    const OPP = { left: 'right', right: 'left', up: 'down', down: 'up' };
    function turn(d) { if (d !== OPP[dir]) next = d; }
    function step() {
      if (!alive) return;
      dir = next;
      const head = [snake[0][0] + D[dir][0], snake[0][1] + D[dir][1]];
      if (head[0] < 0 || head[1] < 0 || head[0] >= N || head[1] >= N || snake.some((p) => p[0] === head[0] && p[1] === head[1])) {
        alive = false;
        stopTimer('snake');
        toast(`🐍 O'yin tugadi! ${score} ball`);
        saveScore('snake', score);
        paint();
        return;
      }
      snake.unshift(head);
      if (head[0] === food[0] && head[1] === food[1]) {
        score += 10;
        place();
        if (score % 50 === 0) { stopTimer('snake'); timers.snake = setInterval(step, Math.max(60, 130 - score / 5)); }
      } else snake.pop();
      paint();
    }
    function paint() {
      x.fillStyle = '#0f172a';
      x.fillRect(0, 0, N * S, N * S);
      x.fillStyle = '#ef4444';
      x.beginPath();
      x.arc(food[0] * S + S / 2, food[1] * S + S / 2, S / 2 - 2, 0, Math.PI * 2);
      x.fill();
      snake.forEach((p, i) => {
        x.fillStyle = i === 0 ? '#4ade80' : '#22c55e';
        x.fillRect(p[0] * S + 1, p[1] * S + 1, S - 2, S - 2);
      });
      if (!alive) {
        x.fillStyle = 'rgba(0,0,0,.6)';
        x.fillRect(0, 0, N * S, N * S);
        x.fillStyle = '#fff';
        x.font = 'bold 30px system-ui';
        x.textAlign = 'center';
        x.fillText("O'yin tugadi", N * S / 2, N * S / 2);
      }
      scoreEl.textContent = score;
    }
    const onKey = (e) => {
      if (hashParts()[1] !== 'snake') { document.removeEventListener('keydown', onKey); return; }
      if (KEYS[e.key]) { e.preventDefault(); turn(KEYS[e.key]); }
    };
    document.addEventListener('keydown', onKey);
    swipe(cv, turn);
    const pad = h('div.sn-pad', [['up', '▲'], ['left', '◀'], ['down', '▼'], ['right', '▶']].map(([d, t]) => btn(`sn-btn sn-btn--${d}`, t, () => turn(d))));
    reset();
    paint();
    root.replaceChildren(h('div.hb-bar', back(), h('h2.sx-grow', '🐍 Ilon'), h('span.sx-tag', 'Ball: ', scoreEl), btn('btn btn--ghost', 'Qaytadan', reset)),
      h('div.sn-wrap', cv), pad);
  }

  // ---------------- X-O va Shashka: rejim tanlash ----------------
  async function chooseMode(root, game) {
    const label = game === 'xo' ? 'X-O' : 'Shashka';
    const info = game === 'checkers' ? await aiInfo('checkers') : null;
    let people = [];
    try { people = (await api('/api/game/people')).people.filter((p) => !p.me); } catch { /* */ }
    const sel = h('select.input', h('option', { value: '' }, 'Hamma uchun ochiq xona'), people.map((p) => h('option', { value: p.key }, `${p.online ? '🟢 ' : ''}${p.name}`)));
    const create = btn('btn btn--primary', '🌐 Onlayn xona ochish', async () => {
      try { const r = await api('/api/mini/rooms/new', { method: 'POST', body: { game, invite: sel.value || null } }); window.location.hash = `mini/room/${r.id}`; } catch (err) { fail(err); }
    });
    root.replaceChildren(h('div.hb-bar', back(), h('h2.sx-grow', `${game === 'xo' ? '❌' : '⚫'} ${label}`)),
      info ? aiCard(root, 'checkers', info) : '',
      h('div.sx-card.mg-mode', h('h3', "🌐 Do'st bilan onlayn"), h('p.sx-muted', "Kimni chaqirasiz? Unga bildirishnoma boradi. G'olib +40 o'yin puli oladi."), sel, create),
      h('div.sx-card.mg-mode', h('h3', '📱 Bir qurilmada 2 kishi'), btn('btn btn--ghost', 'Boshlash', () => localGame(root, game, false))),
      game === 'xo' ? h('div.sx-card.mg-mode', h('h3', '🤖 Kompyuterga qarshi'), btn('btn btn--ghost', 'Boshlash', () => localGame(root, game, true))) : '');
  }

  // ---------------- X-O mantiqi ----------------
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const xoWin = (b) => {
    for (const [a, c, d] of LINES) if (b[a] != null && b[a] === b[c] && b[a] === b[d]) return b[a];
    return b.every((v) => v != null) ? 2 : null;
  };
  function xoBest(b, me) {
    let best = { s: -2, i: -1 };
    b.forEach((v, i) => {
      if (v != null) return;
      b[i] = me;
      const w = xoWin(b);
      const s = w === me ? 1 : w === 2 ? 0 : -xoBest(b, 1 - me).s;
      b[i] = null;
      if (s > best.s) best = { s, i };
    });
    return best;
  }
  function xoBoard(state, canPlay, onCell, last = []) {
    return h('div.xo-board', state.map((v, i) => btn(`xo-cell${last.includes(i) ? ' is-last' : ''}${v === 0 ? ' is-x' : v === 1 ? ' is-o' : ''}`, v === 0 ? '✕' : v === 1 ? '○' : '',
      canPlay && v == null ? () => onCell(i) : null)));
  }

  // ---------------- Shashka mantiqi ----------------
  const own = (v, seat) => (seat === 0 ? v === 1 || v === 3 : v === 2 || v === 4);
  function ckMoves(b, i, seat) {
    const v = b[i];
    const r = Math.floor(i / 8);
    const c = i % 8;
    const king = v === 3 || v === 4;
    const fwd = seat === 0 ? -1 : 1;
    const moves = [];
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([dr, dc]) => {
      const r1 = r + dr;
      const c1 = c + dc;
      if (r1 < 0 || r1 > 7 || c1 < 0 || c1 > 7) return;
      const t = r1 * 8 + c1;
      if (b[t] === 0) { if (king || dr === fwd) moves.push({ to: t, cap: null }); return; }
      if (own(b[t], 1 - seat)) {
        const r2 = r1 + dr;
        const c2 = c1 + dc;
        if (r2 >= 0 && r2 <= 7 && c2 >= 0 && c2 <= 7 && b[r2 * 8 + c2] === 0) moves.push({ to: r2 * 8 + c2, cap: t });
      }
    });
    return moves;
  }
  function ckAll(b, seat, only = null) {
    const out = [];
    b.forEach((v, i) => { if (own(v, seat) && (only == null || only === i)) ckMoves(b, i, seat).forEach((m) => out.push({ from: i, ...m })); });
    const caps = out.filter((m) => m.cap != null);
    return caps.length ? caps : (only == null ? out : []);
  }
  function ckApply(b, m, seat) {
    const nb = b.slice();
    nb[m.to] = nb[m.from];
    nb[m.from] = 0;
    if (m.cap != null) nb[m.cap] = 0;
    const row = Math.floor(m.to / 8);
    if (nb[m.to] === 1 && row === 0) nb[m.to] = 3;
    if (nb[m.to] === 2 && row === 7) nb[m.to] = 4;
    const more = m.cap != null && ckMoves(nb, m.to, seat).some((x) => x.cap != null);
    return { board: nb, more };
  }
  function ckBoard(state, mySeat, canPlay, onMove, lock, last = []) {
    let sel = null;
    const wrap = h('div.ck-board');
    const flip = mySeat === 1;
    const legal = canPlay ? ckAll(state, mySeat, lock) : [];
    const paint = () => {
      wrap.replaceChildren();
      for (let k = 0; k < 64; k += 1) {
        const i = flip ? 63 - k : k;
        const dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
        const v = state[i];
        const target = sel != null && legal.some((m) => m.from === sel && m.to === i);
        const cell = h(`div.ck-cell${dark ? '.is-dark' : ''}${sel === i ? '.is-sel' : ''}${target ? '.is-target' : ''}${last.includes(i) ? '.is-last' : ''}`);
        if (v) cell.append(h(`span.ck-piece.ck-piece--${v === 1 || v === 3 ? 'w' : 'b'}${v > 2 ? '.is-king' : ''}`, v > 2 ? '♛' : ''));
        if (canPlay) {
          cell.addEventListener('click', () => {
            if (target) { onMove(legal.find((m) => m.from === sel && m.to === i)); return; }
            if (legal.some((m) => m.from === i)) { sel = i; paint(); }
          });
        }
        wrap.append(cell);
      }
    };
    paint();
    return wrap;
  }

  // ---------------- Bir qurilmada yoki kompyuterga qarshi ----------------
  function localGame(root, game, ai, aiLevel = null) {
    let state = game === 'xo' ? Array(9).fill(null) : null;
    if (game === 'checkers') {
      state = Array(64).fill(0);
      for (let i = 0; i < 64; i += 1) { const r = Math.floor(i / 8); if ((r + (i % 8)) % 2 === 1) { if (r < 3) state[i] = 2; else if (r > 4) state[i] = 1; } }
    }
    let turn = 0;
    let lock = null;
    let winner = null;
    const status = h('p.mg-status');
    const area = h('div');
    const names = game === 'xo' ? ['✕', '○'] : ['Oq', 'Qora'];
    const vsAi = game === 'checkers' && aiLevel != null;
    if (vsAi) aiStart('checkers');
    const ckEnd = () => {
      if (!ckAll(state, turn, lock).length) {
        winner = 1 - turn;
        if (vsAi) aiFinish('checkers', winner === 0 ? 'win' : 'loss');
      }
    };
    const aiTurn = () => {
      setTimeout(async () => {
        const t = await ckTurnFast(state, aiLevel);
        if (winner != null || !area.isConnected) return; // o'ylab turganda taslim bo'lgan yoki sahifadan chiqqan
        if (!t) { ckEnd(); draw(); return; }
        let k = 0;
        const step = () => {
          const m = t.path[k];
          state = ckApply(state, m, 1).board;
          lastAi = [m.from, m.to];
          k += 1;
          if (k < t.path.length) { draw(); setTimeout(step, 350); return; }
          turn = 0;
          ckEnd();
          draw();
        };
        step();
      }, 300);
    };
    let lastAi = [];
    const draw = () => {
      if (vsAi) {
        status.textContent = winner == null ? (turn === 1 ? '🤖 AI o\'ylayapti...' : '👉 Sizning navbatingiz (oq toshlar)') : winner === 0 ? '🏆 Siz AI ni yutdingiz!' : '😔 AI yutdi. Yana urinib ko\'ring!';
      } else {
        status.textContent = winner == null ? `Navbat: ${names[turn]}${ai && turn === 1 ? ' (kompyuter o\'ylayapti...)' : ''}` : winner === 2 ? 'Durang!' : `🏆 ${names[winner]} yutdi!`;
      }
      if (game === 'xo') {
        area.replaceChildren(xoBoard(state, winner == null && !(ai && turn === 1), (i) => {
          state[i] = turn;
          winner = xoWin(state);
          turn = 1 - turn;
          draw();
          if (ai && winner == null && turn === 1) {
            setTimeout(() => {
              const m = Math.random() < 0.15 ? state.map((v, i) => (v == null ? i : -1)).filter((i) => i >= 0)[0] : xoBest(state, 1).i;
              state[m] = 1;
              winner = xoWin(state);
              turn = 0;
              draw();
            }, 450);
          }
        }));
      } else {
        area.replaceChildren(ckBoard(state, 0, winner == null && !(vsAi && turn === 1), (m) => {
          const r = ckApply(state, m, turn);
          state = r.board;
          if (r.more) lock = m.to;
          else { lock = null; turn = 1 - turn; }
          if (vsAi) ckEnd(); else if (!ckAll(state, turn, lock).length) winner = 1 - turn;
          draw();
          if (vsAi && winner == null && turn === 1) aiTurn();
        }, lock, vsAi ? lastAi : []));
        if (turn === 1) area.firstChild.classList.add('is-turn-b');
      }
    };
    draw();
    root.replaceChildren(h('div.hb-bar', h('a.btn.btn--ghost', { href: `#mini/${game}` }, icon('arrow-left'), ' Orqaga'),
      h('h2.sx-grow', game === 'xo' ? '❌ X-O' : vsAi ? `⚫ Shashka — AI ${aiLevel}-daraja` : '⚫ Shashka'), btn('btn btn--ghost', 'Qaytadan', () => localGame(root, game, ai, aiLevel)),
      vsAi ? btn('btn btn--ghost', "Taslim bo'lish", () => { if (winner == null && window.confirm("Taslim bo'lasizmi?")) { winner = 1; aiFinish('checkers', 'loss'); draw(); } }) : ''), status, area,
    game === 'checkers' ? h('p.sx-muted', "Qoidalar: oddiy tosh oldinga yuradi, urish majburiy, ketma-ket urish mumkin. Oxirgi qatorga yetsa — damka (♛) bo'ladi.") : '');
  }

  // =====================================================================
  //  AI bilan o'ynash: shashka va shaxmat. Daraja 1–10, AI ni yutsangiz oshadi.
  // =====================================================================
  const AI_NAMES = { checkers: 'Shashka', chess: 'Shaxmat' };
  async function aiInfo(game) {
    try { return (await api('/api/mini/ai')).levels[game]; } catch { return { level: 1, wins: 0, losses: 0 }; }
  }
  function aiCard(root, game, info) {
    return h('div.sx-card.mg-mode', h('h3', `🤖 AI ga qarshi — ${info.level}-daraja`),
      h('div.ai-meter', Array.from({ length: 10 }, (_, i) => h(`span${i < info.level ? '.is-on' : ''}`))),
      h('p.sx-muted', `AI ni yutsangiz, u kuchayib boradi (eng yuqori — 10). Yutuq: +${20 * info.level} o'yin puli. Siz ${info.wins} marta yutgansiz, ${info.losses} marta yutqazgansiz.`),
      btn('btn btn--primary', '🤖 Boshlash', () => localGame(root, 'checkers', false, info.level)));
  }
  async function aiStart(game) {
    try { await api('/api/mini/ai/start', { method: 'POST', body: { game } }); } catch { /* */ }
  }
  async function aiFinish(game, result) {
    try {
      const r = await api('/api/mini/ai/result', { method: 'POST', body: { game, result } });
      if (result === 'win') toast(r.up ? `🎉 AI ni yutdingiz! AI endi ${r.level}-darajada · +${r.prize} o'yin puli` : r.prize ? `🎉 Yutdingiz! +${r.prize} o'yin puli` : '🎉 Yutdingiz!');
      return r;
    } catch { return null; }
  }
  const aiParams = (level) => ({
    depth: [1, 1, 2, 2, 3, 4, 5, 5, 6, 7][level - 1],
    blunder: [0.5, 0.35, 0.25, 0.15, 0.1, 0.06, 0.03, 0, 0, 0][level - 1],
  });

  // ---------------- Shashka AI (qora = 1) ----------------
  function ckTurns(b, seat) {
    const out = [];
    const rec = (board, lock, path) => {
      const ms = ckAll(board, seat, lock);
      if (lock != null && !ms.length) { out.push({ board, path }); return; }
      ms.forEach((m) => {
        const r = ckApply(board, m, seat);
        const p = path.concat([m]);
        if (r.more) rec(r.board, m.to, p); else out.push({ board: r.board, path: p });
      });
    };
    rec(b, null, []);
    return out;
  }
  function ckEval(b, seat) {
    let s = 0;
    b.forEach((v, i) => {
      if (!v) return;
      const r = Math.floor(i / 8);
      const c = i % 8;
      const mine = own(v, seat);
      let val = v > 2 ? 32 : 10 + (v === 1 ? 7 - r : r) * 0.6;
      if (c > 1 && c < 6 && r > 1 && r < 6) val += 0.8;
      if (v <= 2 && (v === 1 ? r === 7 : r === 0)) val += 1.5; // orqa qatorni qo'riqlash
      s += mine ? val : -val;
    });
    return s;
  }
  function ckBestTurn(b, seat, level) {
    const { depth, blunder } = aiParams(level);
    const turns = ckTurns(b, seat);
    if (!turns.length) return null;
    if (Math.random() < blunder) return turns[Math.floor(Math.random() * turns.length)];
    let nodes = 0;
    const search = (board, s, d, a, beta) => {
      nodes += 1;
      const ts = ckTurns(board, s);
      if (!ts.length) return -1000 - d;
      if (d === 0 || nodes > 250000) return ckEval(board, s);
      let best = -Infinity;
      for (const t of ts) {
        const v = -search(t.board, 1 - s, d - 1, -beta, -a);
        if (v > best) best = v;
        if (v > a) a = v;
        if (a >= beta) break;
      }
      return best;
    };
    let best = null;
    let bestV = -Infinity;
    turns.forEach((t) => {
      const v = -search(t.board, 1 - seat, depth - 1, -Infinity, Infinity) + Math.random() * 0.3;
      if (v > bestV) { bestV = v; best = t; }
    });
    return best;
  }

  // Rust'dagi AI (tez.js): chuqurroq va tezroq o'ylaydi. Brauzer ochmasa — yuqoridagi JS nusxasi yuradi.
  async function ckTurnFast(b, level) {
    if (window.Tez) {
      try { const path = await window.Tez.shashka(b, 1, level); return path.length ? { path } : null; } catch { /* JS nusxasi */ }
    }
    return ckBestTurn(b, 1, level);
  }
  async function csMoveFast(st, level) {
    if (window.Tez) {
      try { const m = await window.Tez.shaxmat(st, level), mv = m && csLegal(st).find((x) => x.from === m.from && x.to === m.to); if (mv) return mv; } catch { /* JS nusxasi */ }
    }
    return csBestMove(st, level);
  }

  // ---------------- Shaxmat ----------------
  const CS_VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
  const CS_GLYPH = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
  const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const KD = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const inB = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const opp = (col) => (col === 'w' ? 'b' : 'w');
  function csNew() {
    const back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
    const b = Array(64).fill('');
    for (let c = 0; c < 8; c += 1) { b[c] = `b${back[c]}`; b[8 + c] = 'bP'; b[48 + c] = 'wP'; b[56 + c] = `w${back[c]}`; }
    return { b, turn: 'w', castle: { wK: true, wQ: true, bK: true, bQ: true }, ep: -1, ply: 0 };
  }
  function csAttacked(b, sq, by) {
    const r = sq >> 3;
    const c = sq & 7;
    const pr = by === 'w' ? r + 1 : r - 1;
    for (const dc of [-1, 1]) if (inB(pr, c + dc) && b[pr * 8 + c + dc] === `${by}P`) return true;
    for (const [dr, dc] of KN) if (inB(r + dr, c + dc) && b[(r + dr) * 8 + c + dc] === `${by}N`) return true;
    for (const [dr, dc] of KD) if (inB(r + dr, c + dc) && b[(r + dr) * 8 + c + dc] === `${by}K`) return true;
    for (const [dr, dc] of KD) {
      let rr = r + dr;
      let cc = c + dc;
      while (inB(rr, cc)) {
        const p = b[rr * 8 + cc];
        if (p) {
          if (p[0] === by) {
            const t = p[1];
            const diag = dr !== 0 && dc !== 0;
            if (t === 'Q' || (diag && t === 'B') || (!diag && t === 'R')) return true;
          }
          break;
        }
        rr += dr;
        cc += dc;
      }
    }
    return false;
  }
  function csPseudo(st) {
    const { b, turn: me } = st;
    const ms = [];
    const en = opp(me);
    for (let i = 0; i < 64; i += 1) {
      const p = b[i];
      if (!p || p[0] !== me) continue;
      const t = p[1];
      const r = i >> 3;
      const c = i & 7;
      if (t === 'P') {
        const d = me === 'w' ? -1 : 1;
        const start = me === 'w' ? 6 : 1;
        const last = me === 'w' ? 0 : 7;
        const f = (r + d) * 8 + c;
        if (inB(r + d, c) && !b[f]) {
          ms.push({ from: i, to: f, promo: r + d === last });
          if (r === start && !b[(r + 2 * d) * 8 + c]) ms.push({ from: i, to: (r + 2 * d) * 8 + c, dbl: true });
        }
        for (const dc of [-1, 1]) {
          if (!inB(r + d, c + dc)) continue;
          const to = (r + d) * 8 + c + dc;
          if (b[to] && b[to][0] === en) ms.push({ from: i, to, promo: r + d === last, cap: b[to] });
          else if (to === st.ep) ms.push({ from: i, to, ep: true, cap: `${en}P` });
        }
      } else if (t === 'N' || t === 'K') {
        for (const [dr, dc] of t === 'N' ? KN : KD) {
          if (!inB(r + dr, c + dc)) continue;
          const to = (r + dr) * 8 + c + dc;
          if (!b[to] || b[to][0] === en) ms.push({ from: i, to, cap: b[to] || null });
        }
        if (t === 'K') {
          const home = me === 'w' ? 60 : 4;
          if (i === home && !csAttacked(b, home, en)) {
            if (st.castle[`${me}K`] && !b[home + 1] && !b[home + 2] && b[home + 3] === `${me}R`
              && !csAttacked(b, home + 1, en) && !csAttacked(b, home + 2, en)) ms.push({ from: i, to: home + 2, castle: 'K' });
            if (st.castle[`${me}Q`] && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === `${me}R`
              && !csAttacked(b, home - 1, en) && !csAttacked(b, home - 2, en)) ms.push({ from: i, to: home - 2, castle: 'Q' });
          }
        }
      } else {
        const dirs = t === 'B' ? KD.filter(([a, z]) => a && z) : t === 'R' ? KD.filter(([a, z]) => !a || !z) : KD;
        for (const [dr, dc] of dirs) {
          let rr = r + dr;
          let cc = c + dc;
          while (inB(rr, cc)) {
            const to = rr * 8 + cc;
            if (b[to]) { if (b[to][0] === en) ms.push({ from: i, to, cap: b[to] }); break; }
            ms.push({ from: i, to });
            rr += dr;
            cc += dc;
          }
        }
      }
    }
    return ms;
  }
  function csMake(st, m) {
    const b = st.b.slice();
    const p = b[m.from];
    const me = p[0];
    b[m.to] = m.promo ? `${me}Q` : p;
    b[m.from] = '';
    if (m.ep) b[(m.from & ~7) + (m.to & 7)] = '';
    if (m.castle === 'K') { b[m.to - 1] = b[m.to + 1]; b[m.to + 1] = ''; }
    if (m.castle === 'Q') { b[m.to + 1] = b[m.to - 2]; b[m.to - 2] = ''; }
    const castle = { ...st.castle };
    if (p[1] === 'K') { castle[`${me}K`] = false; castle[`${me}Q`] = false; }
    [[63, 'wK'], [56, 'wQ'], [7, 'bK'], [0, 'bQ']].forEach(([sq, k]) => { if (m.from === sq || m.to === sq) castle[k] = false; });
    return { b, turn: opp(st.turn), castle, ep: m.dbl ? (m.from + m.to) / 2 : -1, ply: st.ply + 1 };
  }
  const csKing = (b, col) => b.indexOf(`${col}K`);
  const csInCheck = (st, col) => csAttacked(st.b, csKing(st.b, col), opp(col));
  function csLegal(st) {
    return csPseudo(st).filter((m) => { const n = csMake(st, m); return !csAttacked(n.b, csKing(n.b, st.turn), n.turn); });
  }
  function csEval(b) { // oq nuqtai nazaridan
    let s = 0;
    for (let i = 0; i < 64; i += 1) {
      const p = b[i];
      if (!p) continue;
      const r = i >> 3;
      const c = i & 7;
      const adv = p[0] === 'w' ? 7 - r : r;
      const center = 3.5 - Math.max(Math.abs(3.5 - r), Math.abs(3.5 - c));
      let v = CS_VAL[p[1]];
      if (p[1] === 'P') v += adv * 6 + (c > 1 && c < 6 ? adv * 2 : 0);
      else if (p[1] === 'N' || p[1] === 'B') v += center * 8 - (adv === 0 ? 10 : 0);
      else if (p[1] === 'Q') v += center * 3;
      else if (p[1] === 'K') v += adv === 0 ? 10 : -adv * 8;
      s += p[0] === 'w' ? v : -v;
    }
    return s;
  }
  function csBestMove(st, level) {
    const depth = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4][level - 1];
    const blunder = [0.55, 0.4, 0.25, 0.3, 0.15, 0.06, 0.12, 0.04, 0, 0][level - 1];
    const quiet = level >= 5;
    const moves = csLegal(st);
    if (!moves.length) return null;
    if (Math.random() < blunder) return moves[Math.floor(Math.random() * moves.length)];
    const sign = (s) => (s.turn === 'w' ? 1 : -1);
    const order = (ms) => ms.sort((a, z) => (z.cap ? CS_VAL[z.cap[1]] * 10 - CS_VAL[st.b[z.from]?.[1] || 'P'] : 0) + (z.promo ? 800 : 0)
      - ((a.cap ? CS_VAL[a.cap[1]] * 10 - CS_VAL[st.b[a.from]?.[1] || 'P'] : 0) + (a.promo ? 800 : 0)));
    let nodes = 0;
    const qs = (s, a, beta, d) => {
      const stand = sign(s) * csEval(s.b);
      if (stand >= beta || d === 0) return stand;
      if (stand > a) a = stand;
      for (const m of order(csPseudo(s).filter((x) => x.cap))) {
        const n = csMake(s, m);
        if (csAttacked(n.b, csKing(n.b, s.turn), n.turn)) continue;
        const v = -qs(n, -beta, -a, d - 1);
        if (v >= beta) return v;
        if (v > a) a = v;
      }
      return a;
    };
    const search = (s, d, a, beta) => {
      nodes += 1;
      if (d === 0 || nodes > 120000) return quiet ? qs(s, a, beta, 4) : sign(s) * csEval(s.b);
      const ms = order(csLegal(s));
      if (!ms.length) return csInCheck(s, s.turn) ? -100000 - d : 0;
      let best = -Infinity;
      for (const m of ms) {
        const v = -search(csMake(s, m), d - 1, -beta, -a);
        if (v > best) best = v;
        if (v > a) a = v;
        if (a >= beta) break;
      }
      return best;
    };
    let best = moves[0];
    let bestV = -Infinity;
    // Tasodif bestV dan oshirib yubormasligi uchun chegara shu miqdorga pastroq olinadi (aks holda yomon yurish ham «yaxshi» bo'lib qolardi)
    const noise = level < 8 ? 12 : 3;
    order(moves).forEach((m) => {
      const v = -search(csMake(st, m), depth - 1, -Infinity, noise - bestV) + Math.random() * noise;
      if (v > bestV) { bestV = v; best = m; }
    });
    return best;
  }
  function csOnlyKings(b) { return b.every((p) => !p || p[1] === 'K' || p[1] === 'N' || p[1] === 'B') && b.filter((p) => p && p[1] !== 'K').length <= 1; }

  // ---------------- Shaxmat donalari: o'zimiz chizgan rasmli figuralar (SVG) ----------------
  // Oq jamoa — kumush zirh, ko'k libos, oltin bezak, oq ot; qora jamoa — to'q zirh, qizil libos, qora ot.
  // Ot — chavandozli to'liq ot, ruh — tosh minora (jamoa bayrog'i bilan).
  const CHX_TEAM = {
    w: { l: '#8db4ff', m: '#2f63e0', d: '#16348c', trim: '#f7cf4a', trimD: '#a8770a', s1: '#ffffff', s2: '#8f9cb3', t1: '#f6f3ea', t2: '#9ea4ae', h1: '#eef3ff', h2: '#8ea6d8', hair: '#f2c14e', beard: '#e5e7eb', mane: '#f7cf4a' },
    b: { l: '#f2687c', m: '#b0142f', d: '#4a0612', trim: '#e0ac4a', trimD: '#6e4c10', s1: '#8a93a3', s2: '#1d222c', t1: '#9aa0ab', t2: '#383d48', h1: '#7a5246', h2: '#1c1214', hair: '#2e1a10', beard: '#4b2e1a', mane: '#120a0b' },
  };
  const CHX_PIECE_CACHE = {};
  function chxPieceSrc(code) {
    if (CHX_PIECE_CACHE[code]) return CHX_PIECE_CACHE[code];
    const c = CHX_TEAM[code[0]];
    const k = 'stroke="#1b1020" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
    const defs = `<defs>
      <linearGradient id="m" x1="0" x2="1"><stop offset="0" stop-color="${c.l}"/><stop offset=".55" stop-color="${c.m}"/><stop offset="1" stop-color="${c.d}"/></linearGradient>
      <linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="${c.s1}"/><stop offset="1" stop-color="${c.s2}"/></linearGradient>
      <linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="${c.trim}"/><stop offset="1" stop-color="${c.trimD}"/></linearGradient>
      <linearGradient id="t" x1="0" x2="1"><stop offset="0" stop-color="${c.t1}"/><stop offset="1" stop-color="${c.t2}"/></linearGradient>
      <linearGradient id="hz" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${c.h1}"/><stop offset="1" stop-color="${c.h2}"/></linearGradient>
      <radialGradient id="k" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffe2c4"/><stop offset="1" stop-color="#e0a878"/></radialGradient></defs>`;
    const base = `<ellipse cx="50" cy="93" rx="31" ry="5" fill="rgba(0,0,0,.28)"/>
      <path d="M21 80 h58 v7 q-29 8 -58 0z" fill="url(#g)" ${k}/><ellipse cx="50" cy="80" rx="29" ry="6.5" fill="url(#m)" ${k}/>`;
    const eyes = (y, x1 = 46, x2 = 54) => `<circle cx="${x1}" cy="${y}" r="1.4" fill="#1b1020"/><circle cx="${x2}" cy="${y}" r="1.4" fill="#1b1020"/>`;
    const body = {
      // Piyoda: zirhli askar — dubulg'a (patli), nayza, jamoa rangidagi qalqon
      P: `<line x1="70" y1="82" x2="70" y2="22" stroke="#6b3f1d" stroke-width="3" stroke-linecap="round"/><path d="M70 9 l-4.5 13 h9z" fill="url(#s)" ${k}/>
        <path d="M34 80 Q35 55 50 51 Q65 55 66 80z" fill="url(#s)" ${k}/><path d="M43 53 Q50 56 57 53 L60 80 H40z" fill="url(#m)" ${k}/>
        <rect x="38" y="66" width="24" height="4" rx="1.5" fill="url(#g)" ${k}/><circle cx="70" cy="60" r="3.6" fill="url(#k)" ${k}/>
        <circle cx="50" cy="42" r="9.5" fill="url(#k)" ${k}/>${eyes(44)}
        <path d="M39 42.5 Q38 26 50 25 Q62 26 61 42.5 L57 42.5 Q57 34 50 34 Q43 34 43 42.5z" fill="url(#s)" ${k}/>
        <rect x="48.7" y="33" width="2.6" height="9" rx="1" fill="url(#s)" ${k}/>
        <path d="M50 25.5 Q54 13 63 15 Q57 19 53 26z" fill="url(#m)" ${k}/>
        <path d="M26 58 Q36.5 53.5 47 58 Q47 72 36.5 80 Q26 72 26 58z" fill="url(#m)" ${k}/>
        <path d="M30 60.5 Q36.5 58 43 60.5 Q43 70 36.5 75.5 Q30 70 30 60.5z" fill="none" stroke="url(#g)" stroke-width="1.7"/><circle cx="36.5" cy="66" r="2.6" fill="url(#g)"/>`,
      // Ruh: tosh minora — g'ishtlar, darvoza, derazacha, jamoa bayrog'i
      R: `<path d="M31 80 L34 41 H66 L69 80z" fill="url(#t)" ${k}/>
        <path d="M28 43 V23 h9 v6 h8.5 v-6 h9 v6 h8.5 v-6 h9 V43z" fill="url(#t)" ${k}/>
        <path d="M33 36 h9 M47 36 h8 M60 36 h7 M36 54 h10 M53 54 h11 M34 63 h7 M47 63 h10 M62 63 h4 M35 72 h6 M59 72 h8" stroke="rgba(0,0,0,.28)" stroke-width="1.3"/>
        <rect x="31.5" y="43" width="37" height="5" fill="url(#m)" ${k}/>
        <path d="M43 80 V69 Q50 60 57 69 V80z" fill="#2a1a10" ${k}/><path d="M50 63.5 V80" stroke="#5a3a20" stroke-width="1"/>
        <path d="M47 59 V54 Q50 50.5 53 54 V59z" fill="#1b1020"/>
        <line x1="50" y1="23" x2="50" y2="4" stroke="#3b2a1a" stroke-width="2"/><path d="M50 4 Q57 3 65 7.5 Q57 10 50 13.5z" fill="url(#m)" ${k}/>`,
      // Ot: chavandozli ot — oyoqlari, dumi, yoli, jamoa yopinchig'i; chavandoz bayroqli nayza bilan
      N: `<path d="M74 51 Q87 54 84 75 Q79 66 72 59z" fill="${c.mane}" ${k}/>
        <rect x="36" y="61" width="5" height="18" rx="2" fill="url(#hz)" ${k}/><rect x="43.5" y="61" width="5" height="18" rx="2" fill="url(#hz)" ${k}/>
        <rect x="61" y="61" width="5" height="18" rx="2" fill="url(#hz)" ${k}/><rect x="68.5" y="61" width="5" height="18" rx="2" fill="url(#hz)" ${k}/>
        <path d="M35.5 76.5 h6 v3 h-6z M43 76.5 h6 v3 h-6z M60.5 76.5 h6 v3 h-6z M68 76.5 h6 v3 h-6z" fill="#2a1a10"/>
        <path d="M33 59 Q31 47 42 46 H66 Q77 47 77 56 Q77 65 67 65 H42 Q34 65 33 59z" fill="url(#hz)" ${k}/>
        <path d="M34 55 Q27 43 29 31 L40 27 Q41 40 47 48z" fill="url(#hz)" ${k}/>
        <path d="M40 27.5 Q35 20 28 22 L16 33 Q13 37 15.5 40.5 Q19 42 24 39 L31 35 Q36 33 40 27.5z" fill="url(#hz)" ${k}/>
        <path d="M32 22.5 L34 14 L37.5 23z" fill="url(#hz)" ${k}/>
        <path d="M38 23.5 Q47 31 49 47 L44.5 47.5 Q43 35 36 26z" fill="${c.mane}" ${k}/>
        <circle cx="27" cy="28" r="1.6" fill="#1b1020"/><circle cx="17.6" cy="37" r="1" fill="#1b1020"/>
        <path d="M21 36 L30 27.5 M30 27.5 L33 33" fill="none" stroke="url(#g)" stroke-width="1.6"/>
        <path d="M45 46 H68 V59 Q56.5 64 45 59z" fill="url(#m)" ${k}/><path d="M45 57.5 Q56.5 62.5 68 57.5" fill="none" stroke="url(#g)" stroke-width="2"/>
        <path d="M52 49 L50 63 h5 l1.5 -13z" fill="url(#s)" ${k}/>
        <path d="M48.5 48 Q47.5 33 56 31 Q64.5 33 63.5 48z" fill="url(#s)" ${k}/><path d="M52.5 33 H59.5 L62 48 H50z" fill="url(#m)" ${k}/>
        <line x1="66" y1="54" x2="66" y2="9" stroke="#6b3f1d" stroke-width="2.6" stroke-linecap="round"/><path d="M66 1 l-3.5 9 h7z" fill="url(#s)" ${k}/>
        <path d="M66 10 L78 13 L66 17z" fill="url(#m)" ${k}/>
        <path d="M60 35 L65.5 40" stroke="url(#s)" stroke-width="4" stroke-linecap="round"/><circle cx="66" cy="40.5" r="3" fill="url(#k)" ${k}/>
        <circle cx="56" cy="24" r="7" fill="url(#k)" ${k}/><circle cx="53.5" cy="25" r="1.1" fill="#1b1020"/>
        <path d="M48.5 25 Q48 15 56 14 Q64 15 63.5 25 L60.5 25 Q60 20 56 20 Q52 20 51.5 25z" fill="url(#s)" ${k}/><circle cx="56" cy="13.5" r="2.2" fill="url(#g)" ${k}/>`,
      B: `<line x1="72" y1="81" x2="72" y2="26" stroke="#7a4a22" stroke-width="3" stroke-linecap="round"/><circle cx="72" cy="22" r="5" fill="url(#g)" ${k}/>
        <path d="M30 80 Q33 52 50 47 Q67 52 70 80z" fill="url(#m)" ${k}/><path d="M48 50 V80" stroke="url(#g)" stroke-width="3"/>
        <circle cx="50" cy="40" r="9" fill="url(#k)" ${k}/>${eyes(39)}
        <path d="M42 42 Q50 62 58 42 Q50 47 42 42z" fill="${c.beard}" ${k}/>
        <path d="M36 35 Q48 -2 62 6 Q55 13 64 35z" fill="url(#m)" ${k}/><ellipse cx="50" cy="35" rx="16" ry="4" fill="${c.d}" ${k}/>
        <path d="M52 16 l1.6 3.4 3.7.4 -2.8 2.5 .8 3.7 -3.3-1.9 -3.3 1.9 .8-3.7 -2.8-2.5 3.7-.4z" fill="url(#g)"/>`,
      Q: `<path d="M27 80 Q31 57 42 52 H58 Q69 57 73 80z" fill="url(#m)" ${k}/><path d="M42 52 L44 43 H56 L58 52z" fill="url(#m)" ${k}/>
        <path d="M33 70 Q50 76 67 70" fill="none" stroke="url(#g)" stroke-width="2.4"/>
        <path d="M40.5 46 Q37 30 50 23 Q63 30 59.5 46 Q56 38 50 36 Q44 38 40.5 46z" fill="${c.hair}" ${k}/>
        <circle cx="50" cy="35" r="8.5" fill="url(#k)" ${k}/>${eyes(35, 46.5, 53.5)}<path d="M47.5 39 Q50 40.5 52.5 39" fill="none" stroke="#a0442a" stroke-width="1.1"/>
        <path d="M41 27 L43 15 L46.5 21 L50 12 L53.5 21 L57 15 L59 27z" fill="url(#g)" ${k}/><circle cx="50" cy="22" r="1.8" fill="${c.m}"/>
        <path d="M45 45 Q50 48 55 45" fill="none" stroke="url(#g)" stroke-width="1.8"/>`,
      K: `<path d="M29 80 Q31 52 50 48 Q69 52 71 80z" fill="url(#m)" ${k}/>
        <path d="M37 54 Q50 62 63 54 Q61 47 50 46 Q39 47 37 54z" fill="#f8fafc" ${k}/><circle cx="44" cy="53" r=".9" fill="#1b1020"/><circle cx="50" cy="56" r=".9" fill="#1b1020"/><circle cx="56" cy="53" r=".9" fill="#1b1020"/>
        <path d="M50 58 V80" stroke="url(#g)" stroke-width="3"/>
        <circle cx="50" cy="38" r="9" fill="url(#k)" ${k}/>${eyes(37)}
        <path d="M41 39 Q50 58 59 39 Q50 45 41 39z" fill="${c.beard}" ${k}/>
        <path d="M38.5 31 L39.5 17 L45 24 L50 13 L55 24 L60.5 17 L61.5 31z" fill="url(#g)" ${k}/><circle cx="50" cy="26" r="2.2" fill="${c.m}" ${k}/>
        <path d="M50 13 V4 M45.5 7.5 H54.5" stroke="url(#g)" stroke-width="3" stroke-linecap="round"/>`,
    }[code[1]];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${defs}${base}${body}</svg>`;
    CHX_PIECE_CACHE[code] = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    return CHX_PIECE_CACHE[code];
  }
  const chxPieceImg = (code, cls = 'chx-pc-img') => h(`img.${cls}`, { src: chxPieceSrc(code), alt: code, draggable: 'false' });

  // =====================================================================
  //  Shaxmat markazi: Asosiy (AI / 2 kishi) · O'rganish · Onlayn · Statistika · Profil
  // =====================================================================
  const CHX_TABS = [['home', '🏠', 'Asosiy'], ['learn', '🎓', "O'rganish"], ['online', '🏆', 'Onlayn'], ['stats', '📊', 'Statistika'], ['profile', '👤', 'Profil']];
  const chxSet = () => { try { return { mode: 'ai', time: 10, color: 'w', ...JSON.parse(localStorage.getItem('chx-set') || '{}') }; } catch { return { mode: 'ai', time: 10, color: 'w' }; } };
  const chxSave = (v) => localStorage.setItem('chx-set', JSON.stringify(v));
  const chxStars = () => { try { return JSON.parse(localStorage.getItem('chx-stars') || '{}'); } catch { return {}; } };
  const sqIdx = (n) => (8 - Number(n[1])) * 8 + 'abcdefgh'.indexOf(n[0]);

  function chxShell(root, tab, ...body) {
    const nav = h('nav.chx-nav', CHX_TABS.map(([k, e, t]) => h(`a.chx-nav__i${k === tab ? '.is-on' : ''}`, { href: k === 'home' ? '#mini/chess' : `#mini/chess/${k}` }, h('span', e), h('small', t))));
    const head = h('div.chx-head', h('a.chx-icon', { href: '#mini', title: 'Mini-o\'yinlar' }, icon('arrow-left')),
      h('div.chx-logo', chxPieceImg('wN', 'chx-logo-img'), h('span.chx-logo__crown', '👑')), h('div.chx-title', h('h2', 'Shaxmat'), h('small', "O'yla. Yur. Yut.")));
    const wrap = h('div.chx', head, ...body, nav);
    root.replaceChildren(wrap);
    return { wrap, head };
  }

  async function chessHub(root, tab, arg) {
    if (tab === 'game' && arg) { chessGame(root, { online: Number(arg) }); return; }
    if (tab === 'learn') { chxLearn(root, arg); return; }
    if (tab === 'home') {
      const set = chxSet();
      if (set.mode === 'local') { chessGame(root, { level: null, time: set.time }); return; }
      const info = await aiInfo('chess');
      chessGame(root, { level: info.level, time: set.time, color: set.color });
      return;
    }
    chxShell(root, tab, h('div.chx-load', 'Yuklanmoqda…'));
    let d;
    try { d = await api('/api/chess/hub'); } catch (err) { fail(err); return; }
    if (tab === 'online') chxOnline(root, d);
    else if (tab === 'stats') chxStats(root, d);
    else chxProfile(root, d);
  }

  // ---------------- Doska (umumiy) ----------------
  function chxBoard({ st, flip, sel, last, legal, kingSq, onSq, stars, collected }) {
    const el2 = h('div.chx-board');
    for (let k = 0; k < 64; k += 1) {
      const i = flip ? 63 - k : k;
      const r = i >> 3;
      const c = i & 7;
      const dr = k >> 3;
      const dc = k & 7;
      const dark = (r + c) % 2 === 1;
      const tgt = sel != null && legal.find((m) => m.from === sel && m.to === i);
      const p = st.b[i];
      const cell = h(`div.chx-sq${dark ? '.is-dark' : ''}${sel === i ? '.is-sel' : ''}${tgt ? (p ? '.is-hit' : '.is-target') : ''}${last.includes(i) ? '.is-last' : ''}${i === kingSq ? '.is-check' : ''}`);
      if (dc === 0) cell.append(h('span.chx-rank', String(8 - r)));
      if (dr === 7) cell.append(h('span.chx-file', 'abcdefgh'[c]));
      if (stars && stars.includes(i) && !collected.includes(i)) cell.append(h('span.chx-star', '⭐'));
      if (p) cell.append(h(`span.chx-pc.chx-pc--${p[0]}${legal.some((m) => m.from === i) ? '.can' : ''}`, chxPieceImg(p)));
      cell.addEventListener('click', () => onSq(i, tgt));
      el2.append(cell);
    }
    return el2;
  }

  // ---------------- O'yin: AI, 2 kishi yoki onlayn ----------------
  function chessGame(root, opts) {
    const online = opts.online || null;
    const ai = !online && opts.level != null;
    const level = opts.level;
    let mySide = ai ? (opts.color === 'b' ? 'b' : opts.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : 'w') : 'w';
    let st = csNew();
    let sel = null;
    let last = [];
    let over = null; // 'w' | 'b' | 'draw'
    let overWhy = '';
    let thinking = false;
    let og = null; // onlayn o'yin ma'lumoti
    let sending = false;
    const START = (opts.time || 10) * 60;
    const clock = { w: START, b: START };
    const taken = { w: [], b: [] };
    const VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
    const me = window.APP || {};
    const rating = ai ? 600 + level * 120 : null;
    const fmt = (t) => `${Math.floor(Math.max(0, t) / 60)}:${String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')}`;

    const boardBox = h('div.chx-frame');
    const status = h('div.chx-status');
    const mkCard = () => {
      const ava = h('div.chx-ava');
      const nm = h('span');
      const sub = h('small.chx-sub');
      const time = h('b.chx-time');
      const caps = h('div.chx-caps');
      const card = h('div.chx-card', ava, h('div.chx-who', h('strong', h('i.chx-dot'), nm), sub, caps), h('div.chx-clock', icon('clock'), time));
      return { card, ava, nm, sub, time, caps, side: 'w' };
    };
    const top = mkCard();
    const bot = mkCard();
    const setCards = () => {
      bot.side = online ? (og?.seat || 'w') : (ai ? mySide : 'w');
      top.side = opp(bot.side);
      const who = (side) => {
        if (online) {
          const nm = side === 'w' ? og?.wname : og?.bname;
          return { name: nm || '…', sub: `${(side === 'w' ? og?.wr : og?.br) ?? 1200} ELO`, ava: (nm || '?')[0].toUpperCase(), mine: side === og?.seat };
        }
        if (ai) {
          return side === mySide ? { name: me.name || 'Siz', sub: side === 'w' ? 'Oq donalar' : 'Qora donalar', ava: (me.name || 'S')[0].toUpperCase(), img: me.avatar, mine: true }
            : { name: 'Kompyuter', sub: `${rating} ELO · ${level}-daraja`, ava: '🤖' };
        }
        return { name: side === 'w' ? 'Oq' : 'Qora', sub: side === 'w' ? 'Oq donalar' : 'Qora donalar', ava: chxPieceImg(`${side}K`, 'chx-ava-img') };
      };
      [top, bot].forEach((c) => {
        const w = who(c.side);
        c.nm.textContent = w.name;
        c.sub.textContent = w.sub;
        c.ava.replaceChildren(w.img ? h('img', { src: w.img, alt: '' }) : w.ava);
        c.card.classList.toggle('chx-card--me', Boolean(w.mine));
      });
    };

    const finish = (res, why = '') => {
      if (over) return;
      over = res;
      overWhy = why;
      if (ai) aiFinish('chess', res === mySide ? 'win' : res === 'draw' ? 'draw' : 'loss');
    };
    const endOf = (s) => {
      const legal = csLegal(s);
      if (!legal.length) return csInCheck(s, s.turn) ? 'mat' : 'pat';
      if (s.ply >= 300 || csOnlyKings(s.b)) return 'durang';
      return null;
    };
    const after = () => {
      const e = endOf(st);
      if (e === 'mat') finish(opp(st.turn), 'mat');
      else if (e) finish('draw', e);
    };
    const move = (m) => {
      const victim = st.b[m.to] || (m.ep ? `${opp(st.turn)}P` : null);
      if (victim) taken[st.turn].push(victim[1]);
      st = csMake(st, m);
      last = [m.from, m.to];
      sel = null;
    };
    const aiTurn = () => {
      if (!ai || over || st.turn === mySide) return;
      thinking = true;
      paint();
      setTimeout(async () => {
        if (over || !boardBox.isConnected) return;
        const mv = await csMoveFast(st, level);
        if (over || !boardBox.isConnected) return;
        thinking = false;
        if (mv) { move(mv); after(); }
        paint();
      }, 350);
    };
    const play = async (m) => {
      if (online) {
        if (sending) return;
        const prev = { st, last, taken: { w: [...taken.w], b: [...taken.b] } };
        move(m);
        const end = endOf(st);
        sending = true;
        paint();
        try {
          og = (await api(`/api/chess/${online}/move`, { method: 'POST', body: { state: st, last, end } })).game;
          applyOnline();
        } catch (err) { ({ st, last } = prev); taken.w = prev.taken.w; taken.b = prev.taken.b; toast(err.message); }
        sending = false;
        paint();
        return;
      }
      move(m);
      after();
      paint();
      aiTurn();
    };
    // Onlayn: serverdagi holatni olish
    const recount = () => {
      const start = { P: 8, N: 2, B: 2, R: 2, Q: 1 };
      ['w', 'b'].forEach((col) => {
        const have = {};
        st.b.forEach((p) => { if (p && p[0] === col) have[p[1]] = (have[p[1]] || 0) + 1; });
        taken[opp(col)] = Object.entries(start).flatMap(([k, n]) => Array(Math.max(0, n - (have[k] || 0))).fill(k));
      });
    };
    const applyOnline = () => {
      if (!og) return;
      if (og.state) st = og.state;
      last = og.last || [];
      clock.w = og.clock_w;
      clock.b = og.clock_b;
      recount();
      if (og.status === 'done' && !over) {
        over = og.result === 'd' ? 'draw' : og.result;
        overWhy = og.reason || '';
      }
      setCards();
    };
    const poll = async () => {
      if (!boardBox.isConnected) { stopTimer('chx'); return; }
      try {
        const g = (await api(`/api/chess/${online}`)).game;
        const changed = !og || g.moves !== og.moves || g.status !== og.status;
        og = g;
        if (changed && !sending) { applyOnline(); paint(); }
      } catch { /* keyingi safar */ }
    };
    let tick = 0;
    timers.chx = setInterval(() => {
      if (!boardBox.isConnected) { stopTimer('chx'); return; }
      tick += 1;
      if (online) { if (tick % 2 === 0) poll(); if (!og || og.status !== 'play' || og.moves < 1) return; }
      if (over || st.ply === 0) return;
      clock[st.turn] -= 0.5;
      if (!online && clock[st.turn] <= 0) { finish(opp(st.turn), 'vaqt'); paint(); return; }
      paintClocks();
    }, 500);

    const paintClocks = () => {
      [top, bot].forEach((c) => {
        c.time.textContent = fmt(clock[c.side]);
        c.card.classList.toggle('is-turn', !over && st.turn === c.side);
        c.card.classList.toggle('is-low', clock[c.side] < 60);
      });
    };
    const WHY = { mat: ' — MAT!', vaqt: ' — vaqt tugadi', taslim: ' — taslim bo\'ldi' };
    const paint = () => {
      const check = !over && csInCheck(st, st.turn);
      const nameOf = (side) => (online ? (side === 'w' ? og?.wname : og?.bname) : ai ? (side === mySide ? 'Siz' : 'Kompyuter') : side === 'w' ? 'Oq' : 'Qora');
      let text;
      if (online && og?.status === 'open') text = '⏳ Raqib kutilmoqda…';
      else if (over) {
        const delta = online && og ? (og.seat === 'w' ? og.dw : og.db) : null;
        text = over === 'draw' ? `🤝 Durang${overWhy === 'pat' ? ' (pat)' : ''}!` : `🏆 ${nameOf(over)} yutdi${WHY[overWhy] || ''}`;
        if (delta != null) text += ` · reyting ${delta >= 0 ? '+' : ''}${delta}`;
      } else if (thinking) text = '🤖 Kompyuter o\'ylayapti…';
      else if (online) text = `${st.turn === og?.seat ? 'Sizning navbatingiz' : 'Raqib o\'ylayapti…'}${check ? ' — SHAX! ♚' : ''}`;
      else text = `${ai ? (st.turn === mySide ? 'Sizning navbatingiz' : '') : `Navbat: ${nameOf(st.turn)}`}${check ? ' — SHAX! ♚' : ''}`;
      status.textContent = text;
      status.className = `chx-status${over ? ' is-over' : ''}${check ? ' is-check' : ''}`;
      const score = (col) => taken[col].reduce((a, k) => a + VAL[k], 0);
      [top, bot].forEach((c) => {
        const diff = score(c.side) - score(opp(c.side));
        c.caps.replaceChildren(...[...taken[c.side]].sort((a, b) => VAL[b] - VAL[a]).map((k) => chxPieceImg(`${opp(c.side)}${k}`, 'chx-cap')),
          diff > 0 ? h('em', `+${diff}`) : '');
      });
      paintClocks();
      const myTurn = online ? (og?.status === 'play' && st.turn === og.seat && !sending) : ai ? st.turn === mySide : true;
      const legal = over || thinking || !myTurn ? [] : csLegal(st);
      const kingSq = check ? csKing(st.b, st.turn) : -1;
      boardBox.replaceChildren(chxBoard({
        st, flip: bot.side === 'b', sel, last, legal, kingSq,
        onSq: (i, tgt) => {
          if (tgt) { play(tgt); return; }
          if (legal.some((m) => m.from === i)) { sel = sel === i ? null : i; paint(); }
        },
      }));
      acts.replaceChildren(...actButtons());
    };
    const acts = h('div.chx-acts');
    const actButtons = () => {
      if (online) {
        if (!og) return [];
        if (og.status === 'open') return [btn('btn btn--ghost', '✖ Taklifni bekor qilish', async () => { await api(`/api/chess/${online}/cancel`, { method: 'POST' }).catch(() => {}); location.hash = 'mini/chess/online'; })];
        if (og.status === 'play' && og.seat) return [btn('btn btn--ghost', "🏳️ Taslim bo'lish", async () => {
          if (!window.confirm("Taslim bo'lasizmi?")) return;
          try { og = (await api(`/api/chess/${online}/resign`, { method: 'POST' })).game; applyOnline(); paint(); } catch (err) { fail(err); }
        })];
        return [h('a.btn.btn--primary', { href: '#mini/chess/online' }, '🏆 Onlayn bo\'limiga')];
      }
      return [btn('btn btn--ghost', '🔄 Yangi o\'yin', () => { stopTimer('chx'); chessHub(root, 'home'); }),
        ai && !over ? btn('btn btn--ghost', "🏳️ Taslim bo'lish", () => { if (window.confirm("Taslim bo'lasizmi?")) { finish(opp(mySide), 'taslim'); paint(); } }) : ''];
    };

    // Sozlamalar (⚙️): rejim, vaqt, rang
    const setBox = h('div.chx-set', { hidden: true });
    const paintSet = () => {
      const s = chxSet();
      const chip = (key, val, label) => h(`button.chx-chip${s[key] === val ? '.is-on' : ''}`, { type: 'button', onclick: () => { chxSave({ ...s, [key]: val }); paintSet(); } }, label);
      setBox.replaceChildren(
        h('div.chx-set__row', h('b', 'Rejim'), chip('mode', 'ai', '🤖 Kompyuterga qarshi'), chip('mode', 'local', '👥 Bir telefonda 2 kishi')),
        h('div.chx-set__row', h('b', 'Vaqt'), [3, 5, 10, 15].map((t) => chip('time', t, `${t} daq`))),
        s.mode === 'ai' ? h('div.chx-set__row', h('b', 'Rangingiz'), chip('color', 'w', '♔ Oq'), chip('color', 'r', '🎲 Tasodifiy'), chip('color', 'b', '♚ Qora')) : '',
        btn('btn btn--primary btn--block', '▶️ Shu sozlamalar bilan boshlash', () => { stopTimer('chx'); chessHub(root, 'home'); }));
    };
    const { head } = chxShell(root, online ? 'online' : 'home', top.card, boardBox, bot.card, status, acts,
      online ? '' : h('p.chx-rules', `Har tomonga ${opts.time || 10} daqiqa. ${ai ? `Kompyuter ${level}-darajada — yutsangiz u kuchayadi (eng yuqori 10).` : 'Navbatma-navbat bitta telefonda o\'ynang.'}`));
    if (!online) {
      head.append(h('button.chx-icon', { type: 'button', title: 'Sozlamalar', onclick: () => { setBox.hidden = !setBox.hidden; if (!setBox.hidden) paintSet(); } }, '⚙️'));
      head.after(setBox);
      head.append(h('span.chx-tag', ai ? `🤖 ${level}-daraja` : '👥 2 kishi'));
    } else head.append(h('span.chx-tag', '🌐 Onlayn'));
    setCards();
    if (ai) aiStart('chess');
    if (online) poll();
    paint();
    aiTurn();
  }

  // ---------------- O'rganish: darslar va yulduzlar ----------------
  const chxList = (s) => s.split(' ').filter(Boolean);
  const CHX_LESSONS = [
    { group: '1. Donalar qanday yuradi', sub: "Yulduzlarni yig'ib, har bir donani o'rganing", items: [
      { id: 'rook', name: 'Ruh', glyph: '♜', piece: 'wR', at: 'a1', stars: chxList('a5 e5 e8'), par: 3, tip: "Ruh to'g'ri chiziq bo'ylab yuradi: yuqoriga, pastga, chapga, o'ngga — istagancha katak." },
      { id: 'bishop', name: 'Fil', glyph: '♝', piece: 'wB', at: 'c1', stars: chxList('e3 g5 d8'), par: 3, tip: "Fil faqat qiya (diagonal) yuradi va doim bir xil rangdagi kataklarda qoladi." },
      { id: 'queen', name: 'Farzin', glyph: '♛', piece: 'wQ', at: 'd1', stars: chxList('d5 h1 a8'), par: 3, tip: "Farzin eng kuchli dona: ruh va fil yurishlarini birga qiladi." },
      { id: 'knight', name: 'Ot', glyph: '♞', piece: 'wN', at: 'b1', stars: chxList('c3 e4 f6'), par: 3, tip: "Ot «G» harfi shaklida yuradi: 2 katak bir tomonga, 1 katak yonga. Boshqa donalar ustidan sakraydi." },
      { id: 'king', name: 'Shoh', glyph: '♚', piece: 'wK', at: 'e1', stars: chxList('e2 f3 g4'), par: 3, tip: "Shoh istalgan tomonga faqat 1 katak yuradi." },
      { id: 'pawn', name: 'Piyoda', glyph: '♟', piece: 'wP', at: 'e2', stars: chxList('e4 e5 e6'), par: 3, tip: "Piyoda oldinga 1 katak yuradi, birinchi yurishda 2 katak ham mumkin. Qiya tomonga uradi." },
    ] },
    { group: '2. Maxsus yurishlar', sub: 'Rokirovka, aylanish va boshqalar', items: [
      { id: 'castle', name: 'Rokirovka', glyph: '♚', pos: { wK: 'e1', wR: 'h1 a1', bK: 'e8' }, goal: 'castle', tip: "Shohni ruh tomonga 2 katak suring — ruh shohning ustidan sakrab o'tadi. Shoh va ruh hali yurmagan bo'lishi kerak." },
      { id: 'promo', name: 'Piyodaning aylanishi', glyph: '♟', pos: { wK: 'e1', wP: 'b7', bK: 'h8' }, goal: 'promo', tip: "Piyoda oxirgi qatorga yetsa — farzinga aylanadi! b7 piyodani oldinga suring." },
      { id: 'ep', name: "O'tib ketayotgan piyodani olish", glyph: '♟', pos: { wK: 'e1', wP: 'e5', bK: 'e8', bP: 'd5' }, ep: 'd6', goal: 'ep', tip: "Qora piyoda hozirgina d7 dan d5 ga 2 katak yurdi. Uni e5 piyoda bilan «o'tib ketayotganda» olib qo'ying: e5 → d6." },
    ] },
    { group: "3. Hiyla yo'llari", sub: "Mat, vilka, bog'lash", items: [
      { id: 'backrank', name: 'Oxirgi qatorda mat', glyph: '♜', pos: { wK: 'g1', wR: 'a1', bK: 'g8', bP: 'f7 g7 h7' }, goal: 'mate', tip: "Qora shoh o'z piyodalari orqasida qamalgan. Bitta yurishda mat qiling!" },
      { id: 'qmate', name: 'Farzin bilan mat', glyph: '♛', pos: { wK: 'g6', wQ: 'a7', bK: 'h8' }, goal: 'mate', tip: "Shoh farzinni himoya qiladi. Farzinni qora shoh yoniga qo'yib mat qiling." },
      { id: 'scholar', name: 'Bolalar mati', glyph: '♛', pos: { wK: 'e1', wQ: 'h5', wB: 'c4', wP: 'a2 b2 c2 d2 e4 f2 g2 h2', wR: 'a1 h1', wN: 'b1 g1', bK: 'e8', bQ: 'd8', bR: 'a8 h8', bB: 'c8 f8', bN: 'c6 f6', bP: 'a7 b7 c7 d7 e5 f7 g7 h7' }, goal: 'mate', tip: "f7 katagi faqat shoh himoyasida. Farzin va fil birga hujum qilmoqda — mat qiling!" },
      { id: 'fork', name: 'Vilka (ikki tomonlama hujum)', glyph: '♞', pos: { wK: 'h1', wN: 'd5', bK: 'e8', bQ: 'a8' }, goal: 'to:c7', tip: "Ot bilan bir vaqtda shohga ham, farzinga ham hujum qiling." },
      { id: 'pin', name: "Bog'lash", glyph: '♝', pos: { wK: 'g1', wB: 'f1', bK: 'e8', bN: 'c6', bP: 'a7 b7' }, goal: 'to:b5', tip: "Filni shunday qo'yingki, qora ot yura olmay qolsin (orqasida shoh turibdi)." },
    ] },
  ];
  const CHX_GL = { '♜': 'R', '♝': 'B', '♛': 'Q', '♞': 'N', '♚': 'K', '♟': 'P' };
  const chxAllLessons = () => CHX_LESSONS.flatMap((g) => g.items);

  function chxLearn(root, id) {
    const stars = chxStars();
    const total = chxAllLessons().length * 3;
    const got = Object.values(stars).reduce((a, b) => a + b, 0);
    if (id) { chxLesson(root, chxAllLessons().find((l) => l.id === id)); return; }
    const bar = h('span.chx-prog', h('i', { style: `width:${(got / total) * 100}%` }));
    chxShell(root, 'learn',
      h('div.chx-box.chx-school', h('span.chx-badge', '⭐'), h('div.sx-grow', h('b', 'Shaxmat maktabi'), bar), h('b.chx-gold', `${got}/${total} ⭐`)),
      ...CHX_LESSONS.map((g) => h('div.chx-box', h('h3', g.group), h('small.chx-sub', g.sub),
        h('div.chx-lessons', g.items.map((l) => h('a.chx-lesson', { href: `#mini/chess/learn/${l.id}` }, h('span.chx-lesson__ic', chxPieceImg(`w${CHX_GL[l.glyph]}`)),
          h('span', h('b', l.name), h('small.chx-lesson__st', [1, 2, 3].map((n) => h(`i${(stars[l.id] || 0) >= n ? '.on' : ''}`, '★'))))))))));
  }

  function chxLesson(root, L) {
    if (!L) { location.hash = 'mini/chess/learn'; return; }
    const b = Array(64).fill('');
    if (L.piece) b[sqIdx(L.at)] = L.piece;
    Object.entries(L.pos || {}).forEach(([p, list]) => chxList(list).forEach((n) => { b[sqIdx(n)] = p; }));
    const castle = { wK: L.goal === 'castle', wQ: L.goal === 'castle', bK: false, bQ: false };
    let st = { b, turn: 'w', castle, ep: L.ep ? sqIdx(L.ep) : -1, ply: 0 };
    const stars = (L.stars || []).map(sqIdx);
    const collected = [];
    let moves = 0;
    let tries = 0;
    let sel = null;
    let last = [];
    let done = false;
    const info = h('div.chx-lesson-foot');
    const boardBox = h('div.chx-frame');
    const save = (n) => { const s = chxStars(); s[L.id] = Math.max(s[L.id] || 0, n); localStorage.setItem('chx-stars', JSON.stringify(s)); };
    const legalNow = () => {
      if (done) return [];
      if (L.piece) return csPseudo(st).filter((m) => !st.b[m.to]);
      return csLegal(st);
    };
    const reset = () => { chxLesson(root, L); };
    const win = (n) => {
      done = true;
      save(n);
      toast(`🎉 Dars tugadi: ${'⭐'.repeat(n)}`);
    };
    const paintFoot = () => {
      const nextL = chxAllLessons()[chxAllLessons().indexOf(L) + 1];
      if (L.piece) {
        info.replaceChildren(h('span.sx-grow', `Yurishlar: ${moves} / ${L.par} ta ⭐⭐⭐ uchun`), h('b.chx-gold', `${collected.length}/${stars.length} ⭐`));
      } else info.replaceChildren(h('span.sx-grow', done ? '✅ To\'g\'ri!' : tries ? `❌ Xato yurish — yana urinib ko'ring (${tries})` : 'Bitta to\'g\'ri yurishni toping'), h('b.chx-gold', done ? `${'⭐'.repeat(Math.max(1, 3 - tries))}` : ''));
      if (done) info.append(btn('btn btn--ghost btn--sm', '🔄 Qayta', reset), nextL ? h('a.btn.btn--primary.btn--sm', { href: `#mini/chess/learn/${nextL.id}` }, 'Keyingi ▶') : '');
    };
    const paint = () => {
      const legal = legalNow();
      boardBox.replaceChildren(chxBoard({
        st, flip: false, sel, last, legal, kingSq: -1, stars, collected,
        onSq: (i, tgt) => {
          if (tgt) {
            const prev = st;
            st = csMake(st, tgt);
            last = [tgt.from, tgt.to];
            sel = null;
            if (L.piece) {
              st.turn = 'w';
              st.b[tgt.to] = L.piece; // piyoda oxirgi qatorda ham piyoda bo'lib qoladi
              moves += 1;
              if (stars.includes(tgt.to) && !collected.includes(tgt.to)) collected.push(tgt.to);
              if (collected.length === stars.length) win(moves <= L.par ? 3 : moves <= L.par + 2 ? 2 : 1);
            } else {
              let ok = false;
              if (L.goal === 'castle') ok = Boolean(tgt.castle);
              else if (L.goal === 'promo') ok = Boolean(tgt.promo);
              else if (L.goal === 'ep') ok = Boolean(tgt.ep);
              else if (L.goal === 'mate') ok = !csLegal(st).length && csInCheck(st, st.turn);
              else if (L.goal.startsWith('to:')) ok = tgt.to === sqIdx(L.goal.slice(3));
              if (ok) win(Math.max(1, 3 - tries));
              else { tries += 1; setTimeout(() => { st = prev; last = []; paint(); }, 700); }
            }
            paint();
            return;
          }
          if (legal.some((m) => m.from === i)) { sel = sel === i ? null : i; paint(); }
        },
      }));
      paintFoot();
    };
    chxShell(root, 'learn',
      h('div.chx-box.chx-ltop', h('a.chx-icon', { href: '#mini/chess/learn', title: 'Darslar' }, icon('arrow-left')),
        h('div', h('b.chx-ltitle', chxPieceImg(`w${CHX_GL[L.glyph]}`, 'chx-inl'), L.name), h('p.chx-sub', L.tip))),
      boardBox, h('div.chx-box', info));
    paint();
  }

  // ---------------- Onlayn ----------------
  function chxOnline(root, d) {
    const s = chxSet();
    let tc = s.tc || '5+0';
    let color = 'r';
    const TC = { '1+0': ['1 daq', 'BULLET'], '3+0': ['3 daq', 'BLITZ'], '3+2': ['3 | 2', 'BLITZ'], '5+0': ['5 daq', 'BLITZ'], '10+0': ['10 daq', 'RAPID'], '15+10': ['15 | 10', 'RAPID'] };
    const tcBox = h('div.chx-tc');
    const colBox = h('div.chx-colors');
    const paintPick = () => {
      tcBox.replaceChildren(...d.tcs.map((k) => h(`button.chx-tc__i${k === tc ? '.is-on' : ''}`, { type: 'button', onclick: () => { tc = k; chxSave({ ...chxSet(), tc: k }); paintPick(); } }, h('b', TC[k][0]), h('small', TC[k][1]))));
      colBox.replaceChildren(...[['w', 'wK', 'Oq'], ['r', '', 'Tasodifiy'], ['b', 'bK', 'Qora']].map(([k, g, t]) => h(`button.chx-col${k === color ? '.is-on' : ''}`, { type: 'button', onclick: () => { color = k; paintPick(); } }, g ? chxPieceImg(g, 'chx-col-img') : h('span', '🎲'), h('small', t))));
    };
    paintPick();
    const who = h('select.input', h('option', { value: '' }, '🌐 Hamma uchun ochiq taklif'), d.people.map((p) => h('option', { value: p.key }, p.name)));
    const create = btn('btn btn--primary btn--block', '⚔️ Taklif yuborish', async () => {
      try { const r = await api('/api/chess/new', { method: 'POST', body: { tc, color, invite: who.value || null } }); location.hash = `mini/chess/game/${r.id}`; } catch (err) { fail(err); }
    });
    const join = (g) => btn('btn btn--primary btn--sm', '✓ Qabul', async () => {
      try { await api(`/api/chess/${g.id}/join`, { method: 'POST' }); location.hash = `mini/chess/game/${g.id}`; } catch (err) { fail(err); }
    });
    const gameRow = (g, actions) => h('div.chx-row', h('div.chx-ava.chx-ava--sm', (g.host_name || '?')[0].toUpperCase()),
      h('div.sx-grow', h('b', g.host_name), h('small.chx-sub', ` ⏱ ${g.tc}`)), ...actions);
    const m = d.me;
    const boxes = [];
    if (d.invites.length) {
      boxes.push(h('div.chx-box.chx-box--gold', h('h3', '📩 Sizga takliflar ', h('span.chx-count', String(d.invites.length))),
        ...d.invites.map((g) => gameRow(g, [btn('btn btn--ghost btn--sm', '✕', async () => { await api(`/api/chess/${g.id}/cancel`, { method: 'POST' }).catch(() => {}); chessHub(root, 'online'); }), join(g)]))));
    }
    if (d.mine.length) {
      boxes.push(h('div.chx-box', h('h3', '♟ Mening o\'yinlarim'), ...d.mine.map((g) => h('div.chx-row', h('span.sx-grow',
        g.status === 'open' ? `⏳ Taklifingiz (${g.tc}) — raqib kutilmoqda` : `▶️ ${g.wname} vs ${g.bname} · ${g.tc}`),
      h('a.btn.btn--primary.btn--sm', { href: `#mini/chess/game/${g.id}` }, 'Ochish')))));
    }
    boxes.push(h('div.chx-box.chx-me', h('div.chx-ava', (m.name || '?')[0].toUpperCase()), h('div.sx-grow', h('b', m.name), h('small.chx-sub', `Reyting ${m.rating} · ${m.place}-o'rin`),
      h('div.chx-lvl', h('span.chx-lvl__n', String(m.level)), h('span.sx-grow', h('small', `${m.level}-daraja`), h('span.chx-prog', h('i', { style: `width:${m.xp_in}%` }))), h('small.chx-sub', `${m.xp_in}/100 XP`)))));
    boxes.push(h('div.chx-box', h('h3', '⚔️ Yangi o\'yin'), h('p.chx-sub', 'Vaqt va rangni tanlang, keyin do\'stingizni taklif qiling.'),
      h('small.chx-label', 'VAQT NAZORATI'), tcBox, h('small.chx-label', 'RANGINGIZ'), colBox, h('small.chx-label', 'KIMGA'), who, create));
    boxes.push(h('div.chx-box', h('h3', 'Ochiq takliflar ', h('span.chx-count', String(d.open.filter((g) => !g.mine).length))),
      ...(d.open.filter((g) => !g.mine).length ? d.open.filter((g) => !g.mine).map((g) => gameRow(g, [join(g)])) : [h('p.chx-sub', "Hozircha taklif yo'q. Birinchi bo'lib yarating!")])));
    boxes.push(h('div.chx-box', h('h3', '🏆 Reyting'), ...(d.top.length ? d.top.map((t) => h(`div.chx-row${t.me ? '.is-me' : ''}`, h('b.chx-place', ['🥇', '🥈', '🥉'][t.place - 1] || String(t.place)),
      h('div.sx-grow', h('b', t.name), h('small.chx-sub', ` ${t.level}-dr · ${t.xp} XP · ${t.w}G ${t.l}M ${t.d}D`)), h('b.chx-gold', String(t.rating)))) : [h('p.chx-sub', 'Hali onlayn o\'yin bo\'lmagan.')])));
    if (d.recent.length) {
      const RES = { mat: 'mat', vaqt: 'vaqt', pat: 'pat', taslim: 'taslim', durang: 'durang' };
      boxes.push(h('div.chx-box', h('h3', "So'nggi natijalar"), ...d.recent.map((r) => h('div.chx-row.chx-res',
        h('span', `${r.wname} `, h('em', `${r.dw >= 0 ? '+' : ''}${r.dw}`)), h('b', r.result === 'd' ? '½–½' : r.result === 'w' ? '1–0' : '0–1'),
        h('span', `${r.bname} `, h('em', `${r.db >= 0 ? '+' : ''}${r.db}`)), h('small.chx-sub', RES[r.reason] || '')))));
    }
    chxShell(root, 'online', ...boxes);
    timers.chx = setInterval(async () => {
      if (!document.querySelector('.chx-tc')) { stopTimer('chx'); return; }
      try {
        const n = await api('/api/chess/hub');
        const started = n.mine.find((g) => g.status === 'play' && !d.mine.some((x) => x.id === g.id && x.status === 'play'));
        if (started) { toast('♞ O\'yin boshlandi!'); location.hash = `mini/chess/game/${started.id}`; return; }
        if (n.invites.length !== d.invites.length || n.open.length !== d.open.length) chxOnline(root, n);
      } catch { /* */ }
    }, 4000);
  }

  // ---------------- Statistika ----------------
  function chxStats(root, d) {
    const m = d.me;
    const games = m.wins + m.losses + m.draws;
    const pct = games ? Math.round((m.wins / games) * 100) : 0;
    const aiGames = d.ai.wins + d.ai.losses;
    const tile = (t, v, cls = '') => h('div.chx-box.chx-tile', h('small', t), h(`b${cls}`, String(v)));
    const RES = { win: ['G\'alaba', 'is-win'], loss: ['Mag\'lubiyat', 'is-loss'], draw: ['Durang', 'is-draw'] };
    chxShell(root, 'stats',
      h('div.chx-grid', tile('Onlayn reyting', m.rating, '.chx-gold'), tile("G'alaba", m.wins), tile("Mag'lubiyat", m.losses), tile('Durang', m.draws)),
      h('div.chx-box', h('div.chx-row', h('b.sx-grow', "G'alaba foizi"), h('small.chx-sub', `${games} o'yin`)), h('span.chx-prog.chx-prog--big', h('i', { style: `width:${pct}%` })), h('b.chx-big', `${pct}%`)),
      h('div.chx-box', h('h3', '🤖 Kompyuterga qarshi'), h('div.chx-grid', tile('AI darajasi', `${d.ai.level}/10`, '.chx-gold'), tile('Yutgan', d.ai.wins), tile('Yutqazgan', d.ai.losses),
        tile("G'alaba foizi", `${aiGames ? Math.round((d.ai.wins / aiGames) * 100) : 0}%`))),
      h('div.chx-box', h('h3', "So'nggi onlayn o'yinlar"), ...(d.my_games.length ? d.my_games.map((g) => h('div.chx-row', h(`span.chx-pill.${RES[g.res][1]}`, RES[g.res][0]),
        h('span.sx-grow', ` vs ${g.rival}`, h('small.chx-sub', ` · ${g.reason || ''}`)), h('b', `${g.delta >= 0 ? '+' : ''}${g.delta ?? 0}`)))
        : [h('p.chx-sub', 'Onlayn o\'ynang — natijalar shu yerda chiqadi.')])));
  }

  // ---------------- Profil ----------------
  function chxProfile(root, d) {
    const m = d.me;
    const s = chxSet();
    const games = m.wins + m.losses + m.draws;
    const ava = window.APP?.avatar ? h('div.chx-ava', h('img', { src: window.APP.avatar, alt: '' })) : h('div.chx-ava', (m.name || '?')[0].toUpperCase());
    const row = (k, v) => h('div.chx-row', h('span.sx-grow.chx-sub', k), h('b', v));
    chxShell(root, 'profile',
      h('div.chx-box.chx-me', ava, h('div.sx-grow', h('b', m.name), h('div.chx-lvl', h('span.chx-lvl__n', String(m.level)), h('span.sx-grow', h('small', `${m.level}-daraja`), h('span.chx-prog', h('i', { style: `width:${m.xp_in}%` }))), h('small.chx-sub', `${m.xp_in}/100 XP`))),
        h('div.chx-rt', h('small', 'Reyting'), h('b.chx-gold', String(m.rating)))),
      h('div.chx-grid.chx-grid--3', h('div.chx-box.chx-tile', h('b.chx-gold', String(m.rating)), h('small', 'Onlayn reyting')),
        h('div.chx-box.chx-tile', h('b', `${m.place}-o'rin`), h('small', 'Markazda')),
        h('div.chx-box.chx-tile', h('b', `${d.ai.level}/10`), h('small', 'AI darajasi'))),
      h('div.chx-box', h('div.chx-row', h('b.sx-grow', 'Onlayn natijalar'), h('small.chx-sub', `${games} o'yin · ${games ? Math.round((m.wins / games) * 100) : 0}% g'alaba`)),
        h('div.chx-wld', h('div', h('b.is-win', String(m.wins)), h('small', "G'alaba")), h('div', h('b', String(m.draws)), h('small', 'Durang')), h('div', h('b.is-loss', String(m.losses)), h('small', "Mag'lubiyat")))),
      h('small.chx-label', "O'YIN SOZLAMALARI"),
      h('div.chx-box', row('Rejim', s.mode === 'local' ? 'Bir telefonda 2 kishi' : 'Kompyuterga qarshi'), row('Daraja', `${d.ai.level}-daraja`),
        row('Rang', { w: 'Oq', b: 'Qora', r: 'Tasodifiy' }[s.color] || 'Oq'), row('Vaqt', `${s.time} daqiqa`),
        h('a.btn.btn--ghost.btn--block', { href: '#mini/chess', onclick: () => setTimeout(() => document.querySelector('.chx-head button.chx-icon')?.click(), 400) }, '⚙️ Sozlamalarni o\'zgartirish')));
  }

  // =====================================================================
  //  Reaksiya testi
  // =====================================================================
  function gameReaction(root) {
    let state = 'idle';
    let t0 = 0;
    let wait = 0;
    const results = [];
    const pad = h('button.rx-pad', { type: 'button' });
    const info = h('p.sx-muted', "5 marta urinib ko'ring — o'rtacha natija rekord bo'ladi. Erta bossangiz hisoblanmaydi.");
    const list = h('div.sx-row');
    const set = (cls, big, small) => { pad.className = `rx-pad ${cls}`; pad.replaceChildren(h('b', big), h('small', small)); };
    set('', 'Boshlash', 'Bosing');
    pad.addEventListener('pointerdown', () => {
      if (state === 'idle' || state === 'done') {
        state = 'wait';
        set('is-wait', 'Kuting...', "Yashil bo'lganda bosing");
        wait = setTimeout(() => { state = 'go'; t0 = performance.now(); set('is-go', 'BOS!', ''); }, 1200 + Math.random() * 2500);
      } else if (state === 'wait') {
        clearTimeout(wait);
        state = 'idle';
        set('is-bad', 'Erta bosdingiz!', 'Qaytadan bosing');
      } else if (state === 'go') {
        const ms = Math.round(performance.now() - t0);
        results.push(ms);
        list.append(h('span.sx-tag', `${ms} ms`));
        if (results.length >= 5) {
          const avg = Math.round(results.reduce((a, b) => a + b, 0) / results.length);
          state = 'done';
          set('is-done', `${avg} ms`, "O'rtacha natija · yana bosing");
          if (avg < 999) saveScore('reaction', 1000 - avg);
          results.length = 0;
          setTimeout(() => list.replaceChildren(), 1500);
        } else {
          state = 'idle';
          set('', `${ms} ms`, `${results.length}/5 · yana bosing`);
        }
      }
    });
    root.replaceChildren(h('div.hb-bar', back(), h('h2.sx-grow', '⚡ Reaksiya testi')), info, pad, list);
  }

  // =====================================================================
  //  Dengiz jangi
  // =====================================================================
  const SEA_SIZES = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1];
  function seaRandom() {
    for (;;) {
      const board = Array(100).fill(0);
      const ships = [];
      let ok = true;
      for (const size of SEA_SIZES) {
        let placed = false;
        for (let t = 0; t < 300 && !placed; t += 1) {
          const hor = Math.random() < 0.5;
          const r = Math.floor(Math.random() * (hor ? 10 : 11 - size));
          const c = Math.floor(Math.random() * (hor ? 11 - size : 10));
          const cells = Array.from({ length: size }, (_, k) => (hor ? r * 10 + c + k : (r + k) * 10 + c));
          const free = cells.every((x) => {
            const xr = Math.floor(x / 10);
            const xc = x % 10;
            for (let dr = -1; dr <= 1; dr += 1) for (let dc = -1; dc <= 1; dc += 1) {
              const rr = xr + dr;
              const cc = xc + dc;
              if (rr >= 0 && rr < 10 && cc >= 0 && cc < 10 && board[rr * 10 + cc]) return false;
            }
            return true;
          });
          if (free) { cells.forEach((x) => { board[x] = ships.length + 1; }); ships.push(cells); placed = true; }
        }
        if (!placed) { ok = false; break; }
      }
      if (ok) return { board, ships };
    }
  }
  function seaGrid(board, shots, onFire, showShips) {
    const g = h('div.sea-grid');
    for (let i = 0; i < 100; i += 1) {
      const s = shots[i];
      const ship = showShips && board && board[i] > 0;
      const cell = h(`div.sea-cell${ship ? '.is-ship' : ''}${s === 'miss' ? '.is-miss' : ''}${s === 'hit' ? '.is-hit' : ''}${s === 'sunk' ? '.is-sunk' : ''}${onFire && !s ? '.is-aim' : ''}`,
        s === 'miss' ? '•' : s ? '✖' : '');
      if (onFire && !s) cell.addEventListener('click', () => onFire(i));
      g.append(cell);
    }
    return g;
  }
  function seaShots(board, set) {
    const out = {};
    set.forEach((c) => {
      const hit = board[c] > 0;
      const sunk = hit && board.every((v, k) => v !== board[c] || set.has(k));
      out[c] = sunk ? 'sunk' : hit ? 'hit' : 'miss';
    });
    return out;
  }
  async function seaMenu(root) {
    let people = [];
    let rooms = { open: [], mine: [] };
    try { [people, rooms] = await Promise.all([api('/api/game/people').then((d) => d.people.filter((p) => !p.me)), api('/api/mini/sea')]); } catch { /* */ }
    const sel = h('select.input', h('option', { value: '' }, 'Hamma uchun ochiq xona'), people.map((p) => h('option', { value: p.key }, `${p.online ? '🟢 ' : ''}${p.name}`)));
    root.replaceChildren(h('div.hb-bar', back(), h('h2.sx-grow', '🚢 Dengiz jangi')),
      h('div.sx-card.mg-mode', h('h3', "🌐 Do'st bilan onlayn"), h('p.sx-muted', "Kemalaringizni raqib ko'rmaydi. Tegizsangiz — yana otasiz. G'olib +40 o'yin puli."), sel,
        btn('btn btn--primary', '🌐 Xona ochish', async () => {
          try { const r = await api('/api/mini/sea/new', { method: 'POST', body: { invite: sel.value || null } }); window.location.hash = `mini/sea/${r.id}`; } catch (err) { fail(err); }
        })),
      rooms.open.length || rooms.mine.length ? h('div.sx-card', h('h3', '🎮 Xonalar'),
        rooms.mine.map((r) => h('a.mg-room', { href: `#mini/sea/${r.id}` }, h('span.sx-grow', `▶ ${r.names.filter(Boolean).join(' vs ')}`), h('span.sx-tag', 'Davom etish'))),
        rooms.open.map((r) => h('a.mg-room', { href: `#mini/sea/${r.id}` }, h('span.sx-grow', `${r.name} kutyapti`), h('span.sx-tag', "Qo'shilish")))) : '',
      h('div.sx-card.mg-mode', h('h3', '🤖 Kompyuterga qarshi'), btn('btn btn--ghost', 'Boshlash', () => seaAi(root))));
  }
  function seaAi(root) {
    const mine = seaRandom();
    const enemy = seaRandom();
    const myShots = new Set();
    const aiShots = new Set();
    let hunt = [];
    let over = null;
    let busy = false;
    const status = h('p.mg-status');
    const area = h('div.sea-two');
    const done = (board, set) => board.every((v, k) => !v || set.has(k));
    const aiFire = () => {
      let c;
      while (hunt.length) { const x = hunt.shift(); if (!aiShots.has(x)) { c = x; break; } }
      if (c == null) { do { c = Math.floor(Math.random() * 100); } while (aiShots.has(c)); }
      aiShots.add(c);
      if (mine.board[c]) {
        const r = Math.floor(c / 10);
        const k = c % 10;
        [[r - 1, k], [r + 1, k], [r, k - 1], [r, k + 1]].forEach(([a, b]) => { if (a >= 0 && a < 10 && b >= 0 && b < 10) hunt.push(a * 10 + b); });
        if (mine.board.every((v, i) => v !== mine.board[c] || aiShots.has(i))) hunt = [];
        if (done(mine.board, aiShots)) { over = 'ai'; busy = false; paint(); return; }
        paint();
        setTimeout(aiFire, 600);
        return;
      }
      busy = false;
      paint();
    };
    const paint = () => {
      status.textContent = over === 'me' ? "🏆 Siz yutdingiz! Hamma kemalar cho'kdi" : over === 'ai' ? '😔 Kompyuter yutdi' : busy ? '🤖 Kompyuter otyapti...' : '👉 Raqib maydoniga oting';
      area.replaceChildren(
        h('div', h('h3', 'Raqib maydoni'), seaGrid(enemy.board, seaShots(enemy.board, myShots), over || busy ? null : (i) => {
          myShots.add(i);
          if (done(enemy.board, myShots)) { over = 'me'; paint(); return; }
          if (!enemy.board[i]) { busy = true; paint(); setTimeout(aiFire, 500); } else paint();
        }, !!over)),
        h('div', h('h3', 'Sizning kemalaringiz'), seaGrid(mine.board, seaShots(mine.board, aiShots), null, true)));
    };
    paint();
    root.replaceChildren(h('div.hb-bar', h('a.btn.btn--ghost', { href: '#mini/sea' }, icon('arrow-left'), ' Orqaga'), h('h2.sx-grow', '🚢 Dengiz jangi — kompyuter'),
      btn('btn btn--ghost', 'Qaytadan', () => seaAi(root))), status, area);
  }
  async function seaRoom(rid) {
    const root = $('sx-mini');
    let draft = seaRandom();
    let lastKey = '';
    const draw = (r) => {
      const me = r.seat;
      const opp = r.names[1 - me] || '...';
      const status = h('p.mg-status');
      const area = h('div.sea-two');
      if (!r.players[1]) status.textContent = "⏳ Raqib kutilmoqda... Do'stingizga ayting: Mini-o'yinlar → Dengiz jangi";
      if (r.my_board == null) {
        status.textContent = r.players[1] ? '🚢 Kemalaringizni joylang' : status.textContent;
        area.append(h('div', h('h3', 'Kemalaringiz'), seaGrid(draft.board, {}, null, true),
          h('div.sx-row', btn('btn btn--ghost', '🎲 Boshqacha joylash', () => { draft = seaRandom(); draw(r); }),
            btn('btn btn--primary', '✅ Tayyor', async () => {
              try { draw((await api(`/api/mini/sea/${rid}/place`, { method: 'POST', body: { ships: draft.ships } })).room); } catch (err) { fail(err); }
            }))));
      } else {
        const ready = r.ready.every(Boolean) && r.players[1];
        const myTurn = ready && r.winner == null && r.turn === me;
        if (r.winner != null) status.textContent = r.winner === me ? "🏆 Siz yutdingiz! +40 o'yin puli" : `😔 ${opp} yutdi`;
        else if (!ready) status.textContent = `⏳ ${opp} kemalarini joylayapti...`;
        else status.textContent = myTurn ? '👉 Navbat sizda — raqib maydoniga oting' : `⏳ ${opp} otyapti...`;
        area.append(
          h('div', h('h3', `${opp} maydoni`), seaGrid(r.enemy_board, r.my_shots, myTurn ? async (i) => {
            try { draw((await api(`/api/mini/sea/${rid}/fire`, { method: 'POST', body: { cell: i } })).room); } catch (err) { fail(err); }
          } : null, r.enemy_board != null)),
          h('div', h('h3', 'Sizning kemalaringiz'), seaGrid(r.my_board, r.their_shots, null, true)));
      }
      const acts = h('div.sx-row', btn('btn btn--ghost', r.winner == null && r.players[1] ? "Taslim bo'lish" : 'Chiqish', async () => {
        if (r.winner == null && r.players[1] && !window.confirm("Taslim bo'lasizmi? Raqib yutadi.")) return;
        try { await api(`/api/mini/sea/${rid}/leave`, { method: 'POST' }); } catch { /* */ }
        window.location.hash = 'mini/sea';
      }));
      root.replaceChildren(h('div.hb-bar', h('a.btn.btn--ghost', { href: '#mini/sea' }, icon('arrow-left'), ' Orqaga'),
        h('h2.sx-grow', `🚢 ${r.names[0]} vs ${r.names[1] || '...'}`)), status, area, acts);
    };
    const tick = async () => {
      let r;
      try { r = (await api(`/api/mini/sea/${rid}`)).room; } catch (err) { stopTimer('room'); fail(err); window.location.hash = 'mini/sea'; return; }
      if (hashParts()[2] !== rid) return;
      const key = `${r.moves}-${r.players.join()}-${r.ready.join()}-${r.winner}-${r.my_board ? 1 : 0}`;
      if (key === lastKey) return;
      lastKey = key;
      draw(r);
    };
    stopTimer('room');
    try { await api(`/api/mini/sea/${rid}/join`, { method: 'POST' }); } catch (err) { fail(err); window.location.hash = 'mini/sea'; return; }
    await tick();
    timers.room = setInterval(tick, 1200);
  }

  // ---------------- Onlayn xona ----------------
  async function openRoom(rid) {
    const root = $('sx-mini');
    let lastKey = '';
    const tick = async () => {
      let r;
      try { r = (await api(`/api/mini/rooms/${rid}`)).room; } catch (err) { stopTimer('room'); fail(err); window.location.hash = 'mini'; return; }
      if (hashParts()[2] !== rid) return;
      const key = `${r.moves}-${r.players.join()}-${r.winner}`;
      if (key === lastKey) return;
      lastKey = key;
      drawRoom(root, r);
    };
    stopTimer('room');
    try {
      const r = (await api(`/api/mini/rooms/${rid}`)).room;
      if (r.seat == null) await api(`/api/mini/rooms/${rid}/join`, { method: 'POST' });
    } catch (err) { fail(err); window.location.hash = 'mini'; return; }
    await tick();
    timers.room = setInterval(tick, 1000);
  }
  function drawRoom(root, r) {
    const me = r.seat;
    const myTurn = r.winner == null && r.players[1] && r.turn === me;
    const opp = r.names[1 - me] || '...';
    let status;
    if (!r.players[1]) status = '⏳ Raqib kutilmoqda... Do\'stingizga ayting: Mini-o\'yinlar → «Qo\'shilish»';
    else if (r.winner === 2) status = '🤝 Durang!';
    else if (r.winner != null) status = r.winner === me ? "🏆 Siz yutdingiz! +40 o'yin puli" : `😔 ${opp} yutdi`;
    else status = myTurn ? '👉 Sizning navbatingiz' : `⏳ ${opp} o'ylayapti...`;
    const area = h('div');
    if (r.game === 'xo') {
      area.append(xoBoard(r.state, myTurn, async (i) => {
        try { drawRoom(root, (await api(`/api/mini/rooms/${r.id}/move`, { method: 'POST', body: { cell: i } })).room); } catch (err) { fail(err); }
      }, r.last || []));
    } else {
      const last = r.last || [];
      const lock = r.turn === me && r.by === me && last.length >= 2 ? last[last.length - 1] : null;
      area.append(ckBoard(r.state, me, myTurn, async (m) => {
        const res = ckApply(r.state, m, me);
        const turn = res.more ? me : 1 - me;
        const stuck = !res.more && !ckAll(res.board, 1 - me).length;
        try {
          drawRoom(root, (await api(`/api/mini/rooms/${r.id}/move`, { method: 'POST', body: { board: res.board, turn, last: [m.from, m.to], stuck } })).room);
        } catch (err) { fail(err); }
      }, lock, last));
    }
    const acts = h('div.sx-row');
    if (r.winner != null && r.players[1]) acts.append(btn('btn btn--primary', 'Yana o\'ynash', async () => { try { drawRoom(root, (await api(`/api/mini/rooms/${r.id}/again`, { method: 'POST' })).room); } catch (err) { fail(err); } }));
    acts.append(btn('btn btn--ghost', r.winner == null && r.players[1] ? 'Taslim bo\'lish' : 'Chiqish', async () => {
      if (r.winner == null && r.players[1] && !window.confirm("Taslim bo'lasizmi? Raqib yutadi.")) return;
      try { await api(`/api/mini/rooms/${r.id}/leave`, { method: 'POST' }); } catch { /* */ }
      window.location.hash = 'mini';
    }));
    root.replaceChildren(h('div.hb-bar', back(), h('h2.sx-grow', `${r.game === 'xo' ? '❌ X-O' : '⚫ Shashka'}: ${r.names[0]} vs ${r.names[1] || '...'}`)),
      h('p.mg-status', status), r.game === 'checkers' ? h('p.sx-muted', `Siz: ${me === 0 ? 'oq ⚪' : 'qora ⚫'} toshlar`) : h('p.sx-muted', `Siz: ${me === 0 ? '✕' : '○'}`),
      area, acts);
  }
  viewLoaders.mini = loadMini;
})();
