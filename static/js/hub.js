// Rasmlar (Instagram uslubida, 24 soatlik stories), Blog, Forum (savol-javob) va E'lonlar
(() => {
  const Oyin = window.Oyin;
  const { api, el, icon, avatarEl, viewLoaders } = Oyin;
  const { fail, btn, ago, num, input, modal, shrink, toast, reportBtn } = Oyin.sx;

  const CFG = {
    photos: { kind: 'photo', add: 'Rasm joylash', tabs: [['new', 'Yangi'], ['top', 'Ommabop'], ['mine', 'Mening rasmlarim']], empty: "Hali rasm yo'q — birinchi bo'lib joylang!" },
    blog: { kind: 'blog', add: 'Maqola yozish', tabs: [['new', 'Yangi'], ['top', 'Ommabop'], ['mine', 'Mening maqolalarim']], empty: "Hali maqola yo'q — birinchisini yozing!" },
    forum: { kind: 'forum', add: 'Savol berish', tabs: [['new', 'Yangi'], ['open', 'Javobsiz'], ['top', 'Ommabop'], ['mine', 'Mening savollarim']], empty: "Hali savol yo'q. Tushunmagan narsangizni so'rang!" },
    news: { kind: 'news', add: "E'lon yozish", tabs: [], empty: "Hali e'lon yo'q" },
  };
  const st = { photos: { tab: 'new', q: '' }, blog: { tab: 'new', q: '' }, forum: { tab: 'new', q: '' }, news: { tab: 'new', q: '' } };
  const root = (view) => document.getElementById(`sx-${view}`);

  function who(p, extra) {
    const w = el('div', 'hb-who');
    const t = el('div', 'hb-who__t');
    const name = p.uid ? el('a', '', p.name) : el('strong', '', p.name);
    if (p.uid) name.href = `#profile/${p.uid}`;
    t.append(name, el('small', '', [ago(p.created), extra].filter(Boolean).join(' · ')));
    w.append(avatarEl(p.name, p.avatar, 'avatar hb-av'), t);
    return w;
  }
  function likeBtn(p, onChange) {
    const b = btn(`hb-like${p.liked ? ' is-on' : ''}`, [icon('heart'), el('span', '', num(p.likes))], async () => {
      try {
        const r = await api(`/api/hub/${p.id}/like`, { method: 'POST' });
        Object.assign(p, r);
        b.classList.toggle('is-on', r.liked);
        b.querySelector('span').textContent = num(r.likes);
        b.classList.remove('is-pop'); void b.offsetWidth; if (r.liked) b.classList.add('is-pop');
        onChange?.(r);
      } catch (err) { fail(err); }
    }, 'Yoqdi');
    return b;
  }
  function delBtn(p, view) {
    return btn('sx-icon-btn', icon('trash'), async (e) => {
      e.preventDefault(); e.stopPropagation();
      if (!window.confirm("O'chirilsinmi?")) return;
      try { await api(`/api/hub/${p.id}/delete`, { method: 'POST' }); toast("O'chirildi"); window.location.hash = view; load(view); } catch (err) { fail(err); }
    }, "O'chirish");
  }
  function img(src, cls) { const i = el('img', cls); i.src = src; i.alt = ''; i.loading = 'lazy'; return i; }
  function paragraphs(text) {
    const box = el('div', 'hb-text');
    String(text || '').split(/\n{2,}/).forEach((para) => { if (para.trim()) box.append(el('p', '', para.trim())); });
    return box;
  }

  // ---------------- Ro'yxat ----------------
  async function load(view, param) {
    const box = root(view);
    if (!box) return;
    if (param) { openPost(view, Number(param)); return; }
    const cfg = CFG[view];
    const s = st[view];
    let data;
    try { data = await api(`/api/hub/list?kind=${cfg.kind}&tab=${s.tab}&q=${encodeURIComponent(s.q)}`); } catch (err) { fail(err); return; }
    box.replaceChildren();
    const bar = el('div', 'hb-bar');
    const form = el('form', 'vt-search hb-search');
    const q = el('input', 'vt-search__input');
    q.type = 'search';
    q.placeholder = 'Qidirish';
    q.value = s.q;
    const sb = btn('vt-search__btn', '🔍', null, 'Qidirish');
    sb.type = 'submit';
    form.append(q, sb);
    form.addEventListener('submit', (e) => { e.preventDefault(); s.q = q.value.trim(); load(view); });
    bar.append(form);
    if (view !== 'news' || data.staff) bar.append(btn('btn btn--primary hb-add', [icon('plus'), ` ${cfg.add}`], () => compose(view)));
    if (cfg.tabs.length) {
      const tabs = el('div', 'vt-tabs');
      cfg.tabs.forEach(([k, t]) => tabs.append(btn(`vt-chip${s.tab === k ? ' is-on' : ''}`, t, () => { s.tab = k; load(view); })));
      bar.append(tabs);
    }
    if (view === 'photos') box.append(await storiesBar());
    box.append(bar);
    if (!data.items.length) { box.append(el('p', 'vt-empty', s.q ? 'Hech narsa topilmadi' : cfg.empty)); return; }
    const list = el('div', `hb-list hb-list--${view}`);
    data.items.forEach((p) => list.append(view === 'photos' ? photoCard(p) : view === 'forum' ? forumRow(p) : articleCard(p, view)));
    box.append(list);
  }

  function photoCard(p) {
    const c = el('article', 'hb-photo');
    const head = el('div', 'hb-photo__head');
    head.append(who(p), p.mine ? delBtn(p, 'photos') : reportBtn('post', p.id));
    const pic = el('div', 'hb-photo__img');
    pic.append(img(p.img));
    const heart = el('span', 'hb-photo__heart', '❤');
    pic.append(heart);
    const like = likeBtn(p);
    pic.addEventListener('dblclick', () => {
      heart.classList.remove('is-on'); void heart.offsetWidth; heart.classList.add('is-on');
      if (!p.liked) like.click();
    });
    const acts = el('div', 'hb-acts');
    const com = el('a', 'hb-act');
    com.href = `#photos/${p.id}`;
    com.append(icon('message'), el('span', '', num(p.comments)));
    acts.append(like, com);
    c.append(head, pic, acts, Oyin.reactBar('post', p.id));
    if (p.body) { const cap = el('p', 'hb-caption'); cap.append(el('strong', '', `${p.name} `), document.createTextNode(p.body)); c.append(cap); }
    if (p.comments) { const a = el('a', 'hb-more', `Barcha izohlar (${p.comments})`); a.href = `#photos/${p.id}`; c.append(a); }
    return c;
  }

  function articleCard(p, view) {
    const a = el('a', `hb-art${p.pinned ? ' is-pinned' : ''}`);
    a.href = `#${view}/${p.id}`;
    if (p.img) { const cov = el('div', 'hb-art__cover'); cov.append(img(p.img)); a.append(cov); }
    const body = el('div', 'hb-art__body');
    if (p.pinned) { const pin = el('span', 'sx-tag is-new'); pin.append(icon('pin'), document.createTextNode(' Muhim')); body.append(pin); }
    body.append(el('h3', '', p.title), el('p', 'hb-art__ex', p.body));
    const meta = el('div', 'hb-art__meta');
    meta.append(who(p, p.read ? `${p.read} daqiqa o'qish` : ''), el('span', 'hb-art__stats', `❤ ${num(p.likes)}  💬 ${num(p.comments)}  👁 ${num(p.views)}`));
    body.append(meta);
    a.append(body);
    return a;
  }

  function forumRow(p) {
    const a = el('a', `hb-q${p.best ? ' is-solved' : ''}`);
    a.href = `#forum/${p.id}`;
    const n = el('div', 'hb-q__n');
    n.append(el('strong', '', String(p.comments)), el('small', '', 'javob'));
    const t = el('div', 'hb-q__t');
    t.append(el('h3', '', p.title));
    if (p.body) t.append(el('p', 'sx-muted', p.body.slice(0, 140)));
    const meta = el('div', 'hb-q__meta');
    meta.append(avatarEl(p.name, p.avatar, 'avatar hb-av--sm'), el('span', '', `${p.name} · ${ago(p.created)}`));
    if (p.best) meta.append(el('span', 'sx-tag is-ok', '✅ Javob topildi'));
    t.append(meta);
    a.append(n, t);
    return a;
  }

  // ---------------- Bitta post (izohlar bilan) ----------------
  async function openPost(view, id) {
    const box = root(view);
    let d;
    try { d = await api(`/api/hub/${id}`); } catch (err) { fail(err); window.location.hash = view; return; }
    const p = d.post;
    box.replaceChildren();
    const back = btn('vt-back', [icon('arrow-left'), ' Orqaga'], () => { window.location.hash = view; });
    const page = el('div', `hb-page hb-page--${view}`);
    const main = el('article', 'hb-page__main');
    const tools = el('div', 'hb-tools');
    if (p.can_pin) tools.append(btn('btn btn--ghost', [icon('pin'), p.pinned ? ' Olib tashlash' : ' Tepaga mahkamlash'], async () => {
      try { await api(`/api/hub/${p.id}/pin`, { method: 'POST' }); openPost(view, id); } catch (err) { fail(err); }
    }));
    if (!p.mine) tools.append(reportBtn('post', p.id, 'btn btn--ghost'));
    if (p.can_delete) tools.append(delBtn(p, view));

    if (view === 'photos') {
      const pic = el('div', 'hb-page__img');
      pic.append(img(p.img));
      main.append(pic);
      const side = el('div', 'hb-page__side');
      const head = el('div', 'hb-photo__head');
      head.append(who(p), tools);
      side.append(head);
      if (p.body) side.append(el('p', 'hb-caption', p.body));
      const acts = el('div', 'hb-acts');
      acts.append(likeBtn(p));
      side.append(acts, Oyin.reactBar('post', p.id), comments(view, p, d.comments));
      page.append(main, side);
    } else {
      if (p.img) { const cov = el('div', 'hb-page__cover'); cov.append(img(p.img)); main.append(cov); }
      const kind = { blog: 'Maqola', forum: 'Savol', news: "E'lon" }[view];
      main.append(el('span', 'sx-tag', kind), el('h1', 'hb-page__title', p.title));
      const head = el('div', 'hb-page__head');
      head.append(who(p, p.read ? `${p.read} daqiqa o'qish · 👁 ${num(p.views)}` : `👁 ${num(p.views)}`), tools);
      main.append(head, paragraphs(p.body));
      const acts = el('div', 'hb-acts');
      acts.append(likeBtn(p));
      main.append(acts, Oyin.reactBar('post', p.id), comments(view, p, d.comments));
      page.append(main);
    }
    box.append(back, page);
  }

  function comments(view, p, list) {
    const wrap = el('section', 'hb-comments');
    const forum = view === 'forum';
    wrap.append(el('h3', '', forum ? `${list.length} ta javob` : `Izohlar (${list.length})`));
    const form = el('form', 'vt-cform');
    const t = input('vt-cform__input', forum ? 'Javobingizni yozing...' : 'Izoh yozing...', '', forum ? 'textarea' : 'input');
    t.maxLength = 1000;
    if (forum) t.rows = 3;
    form.append(t, btn('btn btn--primary', forum ? 'Javob berish' : 'Yuborish'));
    form.querySelector('button').type = 'submit';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = t.value.trim();
      if (!text) return;
      try { await api(`/api/hub/${p.id}/comment`, { method: 'POST', body: { text } }); openPost(view, p.id); } catch (err) { fail(err); }
    });
    wrap.append(form);
    list.forEach((c) => {
      const row = el('div', `vt-comment${c.best ? ' hb-best' : ''}`);
      const body = el('div', 'vt-comment__body');
      const top = el('div', 'vt-comment__top');
      top.append(el('strong', '', c.name), el('small', '', ago(c.created)));
      if (c.best) top.append(el('span', 'sx-tag is-ok', '🏆 Eng yaxshi javob'));
      body.append(top, el('p', '', c.text));
      row.append(avatarEl(c.name, c.avatar, 'avatar vt-av'), body);
      const acts = el('div', 'hb-cacts');
      if (p.can_best && !c.mine) acts.append(btn(`sx-icon-btn${c.best ? ' is-on' : ''}`, icon('check'), async () => {
        try { await api(`/api/hub/${p.id}/best`, { method: 'POST', body: { cid: c.id } }); openPost(view, p.id); } catch (err) { fail(err); }
      }, c.best ? 'Belgini olib tashlash' : 'Eng yaxshi javob'));
      if (!c.mine) acts.append(reportBtn('comment', c.id));
      if (c.can_delete) acts.append(btn('sx-icon-btn', icon('trash'), async () => {
        if (!window.confirm("O'chirilsinmi?")) return;
        try { await api(`/api/hub/comment/${c.id}/delete`, { method: 'POST' }); openPost(view, p.id); } catch (err) { fail(err); }
      }, "O'chirish"));
      row.append(acts);
      wrap.append(row);
    });
    return wrap;
  }

  // ---------------- Yangi post ----------------
  function picker(label, required) {
    const drop = el('label', 'vt-drop hb-drop');
    const f = el('input');
    f.type = 'file';
    f.accept = 'image/png,image/jpeg,image/webp,image/gif';
    const prev = el('img', 'hb-drop__prev');
    prev.hidden = true;
    const txt = el('span', '', label + (required ? '' : ' (ixtiyoriy)'));
    drop.append(f, prev, txt);
    f.addEventListener('change', () => {
      const file = f.files[0];
      if (!file) return;
      prev.src = URL.createObjectURL(file);
      prev.hidden = false;
      txt.textContent = file.name;
    });
    return { drop, file: () => f.files[0] };
  }
  function compose(view, story) {
    const kind = story ? 'story' : CFG[view].kind;
    const body = [];
    const fields = {};
    let pic = null;
    if (kind === 'photo' || kind === 'story') {
      pic = picker('📷 Rasm tanlang', true);
      fields.body = input('', kind === 'story' ? 'Rasm ustidagi yozuv (ixtiyoriy)' : 'Izoh yozing...', '', 'textarea');
      fields.body.rows = 2;
      body.push(pic.drop, fields.body);
    } else {
      fields.title = input('', kind === 'forum' ? 'Savolingiz (qisqa)' : 'Sarlavha');
      fields.title.maxLength = 120;
      fields.body = input('hb-editor', kind === 'blog' ? 'Maqola matni... (abzatslar orasida bo\'sh qator qoldiring)' : kind === 'forum' ? 'Batafsil yozing: nima qildingiz, nima chiqmayapti?' : "E'lon matni", '', 'textarea');
      fields.body.rows = kind === 'blog' ? 12 : 5;
      pic = picker(kind === 'blog' ? '🖼️ Muqova rasmi' : '🖼️ Rasm', false);
      body.push(fields.title, fields.body, pic.drop);
    }
    const title = { photo: 'Rasm joylash', story: 'Story qo\'shish (24 soat turadi)', blog: 'Maqola yozish', forum: 'Savol berish', news: "E'lon yozish" }[kind];
    const note = kind === 'news' ? "E'lon hamma o'quvchiga bildirishnoma bo'lib boradi" : '🤖 AI tekshiradi: yomon so\'z yoki yomon rasm bo\'lsa — qabul qilinmaydi';
    body.push(el('p', 'sx-muted', note));
    modal({
      title, body, ok: 'Joylash', wide: kind === 'blog',
      onOk: async (msg) => {
        const form = new FormData();
        form.append('kind', kind);
        if (fields.title) form.append('title', fields.title.value.trim());
        form.append('body', fields.body.value.trim());
        const file = pic?.file();
        if (file) form.append('img', await shrink(file));
        msg.textContent = '⏳ Tekshirilmoqda...';
        const r = await api('/api/hub/post', { method: 'POST', form });
        toast('✅ Joylandi');
        if (kind === 'story') load('photos');
        else window.location.hash = `${view}/${r.id}`;
        return true;
      },
    });
  }

  // ---------------- Stories ----------------
  async function storiesBar() {
    const bar = el('div', 'hb-stories');
    let stories = [];
    try { ({ stories } = await api('/api/hub/stories')); } catch { /* */ }
    const seen = JSON.parse(localStorage.getItem('sx-seen') || '{}');
    const add = btn('hb-story hb-story--add', [el('span', 'hb-story__ring', '+'), el('small', '', 'Story')], () => compose('photos', true));
    bar.append(add);
    stories.forEach((g, gi) => {
      const fresh = g.items.some((x) => !seen[x.id]);
      const b = btn(`hb-story${fresh ? ' is-new' : ''}`, [], () => viewStory(stories, gi));
      const ring = el('span', 'hb-story__ring');
      ring.append(avatarEl(g.name, g.avatar, 'avatar hb-story__av'));
      b.append(ring, el('small', '', g.mine ? 'Siz' : g.name));
      bar.append(b);
    });
    return bar;
  }
  function viewStory(stories, gi, ii = 0) {
    const seen = JSON.parse(localStorage.getItem('sx-seen') || '{}');
    const wrap = el('div', 'hb-sv');
    let timer = 0;
    const close = () => { clearTimeout(timer); wrap.remove(); document.removeEventListener('keydown', onKey); load('photos'); };
    const onKey = (e) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev(); };
    function next() { const g = stories[gi]; if (ii < g.items.length - 1) ii += 1; else if (gi < stories.length - 1) { gi += 1; ii = 0; } else { close(); return; } show(); }
    function prev() { if (ii > 0) ii -= 1; else if (gi > 0) { gi -= 1; ii = stories[gi].items.length - 1; } show(); }
    function show() {
      clearTimeout(timer);
      const g = stories[gi];
      const it = g.items[ii];
      seen[it.id] = 1;
      localStorage.setItem('sx-seen', JSON.stringify(seen));
      wrap.replaceChildren();
      const box = el('div', 'hb-sv__box');
      const bars = el('div', 'hb-sv__bars');
      g.items.forEach((_, i) => { const b = el('i', i < ii ? 'is-done' : i === ii ? 'is-run' : ''); bars.append(b); });
      const head = el('div', 'hb-sv__head');
      head.append(avatarEl(g.name, g.avatar, 'avatar hb-av'), el('strong', '', g.name), el('small', '', ago(it.created)));
      if (!g.mine) head.append(reportBtn('post', it.id, 'sx-icon-btn hb-sv__x'));
      else head.append(btn('sx-icon-btn hb-sv__x', icon('trash'), async () => {
        if (!window.confirm("Story o'chirilsinmi?")) return;
        try { await api(`/api/hub/${it.id}/delete`, { method: 'POST' }); close(); } catch (err) { fail(err); }
      }, "O'chirish"));
      head.append(btn('sx-icon-btn hb-sv__x', icon('x'), close, 'Yopish'));
      const pic = img(it.img, 'hb-sv__img');
      box.append(bars, head, pic);
      if (it.text) box.append(el('p', 'hb-sv__text', it.text));
      const l = el('button', 'hb-sv__nav hb-sv__nav--l'); l.type = 'button'; l.addEventListener('click', prev);
      const r = el('button', 'hb-sv__nav hb-sv__nav--r'); r.type = 'button'; r.addEventListener('click', next);
      box.append(l, r);
      wrap.append(box);
      timer = setTimeout(next, 5000);
    }
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
    document.addEventListener('keydown', onKey);
    document.body.append(wrap);
    show();
  }

  Object.keys(CFG).forEach((view) => { viewLoaders[view] = (param) => load(view, param); });
})();
