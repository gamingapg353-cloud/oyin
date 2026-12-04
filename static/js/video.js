// Video: o'quvchilar videolari (yuklash yoki YouTube havolasi), layk, izohlar — YouTube uslubida
(() => {
  const Oyin = window.Oyin;
  const { api, handleAuthError, el, icon, avatarEl, viewLoaders } = Oyin;
  const root = document.getElementById('vt-root');
  if (!root) return;
  const st = { tab: 'new', q: '', list: [], staff: false, open: null };
  const fail = (err) => { if (!handleAuthError(err)) window.alert(err.message); };
  const TABS = [['new', 'Yangi'], ['top', 'Ommabop'], ['liked', 'Yoqqanlar'], ['mine', 'Mening videolarim']];

  const btn = (cls, content, fn, title) => {
    const b = el('button', cls);
    b.type = 'button';
    [].concat(content).forEach((c) => b.append(typeof c === 'string' ? document.createTextNode(c) : c));
    if (title) { b.title = title; b.setAttribute('aria-label', title); }
    if (fn) b.addEventListener('click', fn);
    return b;
  };
  function num(n) {
    if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace('.0', '')} mln`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace('.0', '')} ming`;
    return String(n);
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
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const go = (id) => { window.location.hash = id ? `video/${id}` : 'video'; };

  function thumbEl(v) {
    const box = el('div', 'vt-thumb');
    if (v.thumb) {
      const img = el('img');
      img.src = v.thumb;
      img.alt = '';
      img.loading = 'lazy';
      box.append(img);
    } else {
      box.append(el('span', 'vt-thumb__ph', '▶'));
    }
    if (v.dur) box.append(el('span', 'vt-thumb__dur', mmss(v.dur)));
    if (v.yt) box.append(el('span', 'vt-thumb__yt', 'YouTube'));
    return box;
  }
  function card(v) {
    const a = el('a', 'vt-card');
    a.href = `#video/${v.id}`;
    const info = el('div', 'vt-card__info');
    const text = el('div', 'vt-card__text');
    text.append(el('strong', 'vt-card__title', v.title), el('span', 'vt-card__author', v.author),
      el('span', 'vt-card__meta', `${num(v.views)} marta ko'rildi · ${ago(v.created)}`));
    info.append(avatarEl(v.author, v.avatar, 'avatar vt-av'), text);
    a.append(thumbEl(v), info);
    return a;
  }

  // ---------------- Bosh sahifa: qidiruv, bo'limlar, videolar to'ri ----------------
  function head() {
    const bar = el('div', 'vt-bar');
    const form = el('form', 'vt-search');
    const input = el('input', 'vt-search__input');
    input.type = 'search';
    input.placeholder = 'Video qidirish';
    input.value = st.q;
    form.append(input, btn('vt-search__btn', '🔍', null, 'Qidirish'));
    form.addEventListener('submit', (e) => { e.preventDefault(); st.q = input.value.trim(); go(); loadList(); });
    const tabs = el('div', 'vt-tabs');
    TABS.forEach(([k, label]) => tabs.append(btn(`vt-chip${st.tab === k ? ' is-on' : ''}`, label, () => { st.tab = k; go(); loadList(); })));
    bar.append(form, btn('btn btn--primary vt-add', [icon('upload'), ' Video joylash'], openUpload), tabs);
    return bar;
  }
  async function loadList() {
    st.open = null;
    root.replaceChildren(head(), el('div', 'vt-empty', 'Yuklanmoqda...'));
    try {
      const d = await api(`/api/video/list?tab=${st.tab}&q=${encodeURIComponent(st.q)}`);
      st.list = d.videos;
      st.staff = d.staff;
      if (st.open) return;
      const grid = el('div', 'vt-grid');
      d.videos.forEach((v) => grid.append(card(v)));
      const empty = st.tab === 'mine' ? "Siz hali video qo'ymagansiz. «Video joylash» tugmasini bosing!" : 'Hech narsa topilmadi';
      root.replaceChildren(head(), d.videos.length ? grid : el('div', 'vt-empty', empty));
    } catch (err) { fail(err); }
  }

  // ---------------- Ko'rish sahifasi ----------------
  async function openVideo(id) {
    st.open = id;
    try {
      const d = await api(`/api/video/${id}`);
      if (st.open !== id) return;
      renderWatch(d.video, d.comments);
      if (!st.list.length) {
        const l = await api('/api/video/list?tab=new');
        st.list = l.videos;
        if (st.open === id) renderWatch(d.video, d.comments);
      }
    } catch (err) {
      fail(err);
      go();
    }
  }
  function player(v) {
    const box = el('div', 'vt-player');
    if (v.yt) {
      const f = el('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${v.yt}?autoplay=1&rel=0`;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.title = v.title;
      box.append(f);
    } else {
      const vid = el('video');
      vid.src = v.src;
      vid.controls = true;
      vid.autoplay = true;
      vid.playsInline = true;
      if (v.thumb) vid.poster = v.thumb;
      box.append(vid);
    }
    return box;
  }
  function renderWatch(v, comments) {
    const page = el('div', 'vt-watch');
    const main = el('div', 'vt-watch__main');
    main.append(btn('vt-back', [icon('arrow-left'), ' Videolar'], () => go()), player(v), el('h2', 'vt-watch__title', v.title));
    const row = el('div', 'vt-watch__row');
    const who = el('div', 'vt-who');
    const whoText = el('div');
    whoText.append(el('strong', null, v.author), el('small', null, `${num(v.views)} marta ko'rildi · ${ago(v.created)}`));
    who.append(avatarEl(v.author, v.avatar, 'avatar vt-av vt-av--lg'), whoText);
    const acts = el('div', 'vt-acts');
    const like = btn(`vt-like${v.liked ? ' is-on' : ''}`, `👍 ${num(v.likes)}`, async () => {
      like.disabled = true;
      try {
        const r = await api(`/api/video/${v.id}/like`, { method: 'POST' });
        v.likes = r.likes;
        v.liked = r.liked;
        like.textContent = `👍 ${num(r.likes)}`;
        like.classList.toggle('is-on', r.liked);
      } catch (err) { fail(err); }
      like.disabled = false;
    }, 'Yoqdi');
    const share = btn('vt-pill', '🔗 Ulashish', () => {
      const url = `${window.location.origin}/panel#video/${v.id}`;
      navigator.clipboard?.writeText(url).then(() => { share.textContent = '✅ Nusxa olindi'; }, () => window.prompt('Havola:', url));
    });
    acts.append(like, share);
    if (!v.mine && v.kind === 'file') acts.append(btn('vt-pill', [icon('flag'), ' Shikoyat'], () => Oyin.sx.report('video', v.id)));
    if (v.can_delete) {
      acts.append(btn('vt-pill vt-pill--danger', [icon('trash'), " O'chirish"], async () => {
        if (!window.confirm(`«${v.title}» videosini o'chirasizmi? Qaytarib bo'lmaydi.`)) return;
        try {
          await api(`/api/video/${v.id}/delete`, { method: 'POST' });
          st.list = [];
          go();
        } catch (err) { fail(err); }
      }));
    }
    row.append(who, acts);
    main.append(row);
    if (v.about) main.append(el('p', 'vt-about', v.about));
    main.append(commentsBlock(v, comments));
    const side = el('aside', 'vt-side');
    side.append(el('h3', 'vt-side__title', 'Keyingi videolar'));
    st.list.filter((x) => x.id !== v.id).slice(0, 12).forEach((x) => {
      const c = card(x);
      c.classList.add('vt-card--row');
      side.append(c);
    });
    page.append(main, side);
    root.replaceChildren(page);
    window.scrollTo(0, 0);
  }
  function commentsBlock(v, comments) {
    const box = el('section', 'vt-comments');
    box.append(el('h3', null, `${comments.length} ta izoh`));
    const form = el('form', 'vt-cform');
    const input = el('input', 'input vt-cform__input');
    input.placeholder = 'Izoh yozing...';
    input.maxLength = 300;
    const send = btn('btn btn--primary', 'Yuborish');
    send.type = 'submit';
    form.append(input, send);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      send.disabled = true;
      try {
        await api(`/api/video/${v.id}/comment`, { method: 'POST', body: { text } });
        const d = await api(`/api/video/${v.id}`);
        box.replaceWith(commentsBlock(d.video, d.comments));
      } catch (err) { fail(err); }
      send.disabled = false;
    });
    box.append(form);
    comments.forEach((c) => {
      const item = el('div', 'vt-comment');
      const body = el('div', 'vt-comment__body');
      const top = el('div', 'vt-comment__top');
      top.append(el('strong', null, c.name), el('small', null, ago(c.created)));
      body.append(top, el('p', null, c.text));
      item.append(avatarEl(c.name, c.avatar, 'avatar vt-av'), body);
      if (!c.mine) item.append(Oyin.sx.reportBtn('vid_comment', c.id, 'vt-comment__del'));
      if (c.can_delete) {
        item.append(btn('vt-comment__del', icon('trash'), async () => {
          if (!window.confirm("Izohni o'chirasizmi?")) return;
          try {
            await api(`/api/video/comment/${c.id}/delete`, { method: 'POST' });
            item.remove();
          } catch (err) { fail(err); }
        }, "O'chirish"));
      }
      box.append(item);
    });
    return box;
  }

  // ---------------- Video joylash oynasi ----------------
  function grabThumb(file) {
    // Videodan 1-soniyadagi kadrni rasm qilib oladi (muqova uchun)
    return new Promise((resolve) => {
      const v = document.createElement('video');
      const url = URL.createObjectURL(file);
      let done = false;
      const finish = (r) => { if (done) return; done = true; URL.revokeObjectURL(url); resolve(r); };
      v.muted = true;
      v.preload = 'auto';
      v.src = url;
      v.addEventListener('loadedmetadata', () => { v.currentTime = Math.min(1, (v.duration || 2) / 2); });
      v.addEventListener('seeked', () => {
        const w = 480;
        const h = Math.round((w * (v.videoHeight || 270)) / (v.videoWidth || 480));
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        c.getContext('2d').drawImage(v, 0, 0, w, h);
        c.toBlob((b) => finish({ thumb: b, dur: v.duration || 0 }), 'image/jpeg', 0.8);
      });
      v.addEventListener('error', () => finish({ thumb: null, dur: 0 }));
      setTimeout(() => finish({ thumb: null, dur: 0 }), 8000);
    });
  }
  function openUpload() {
    const back = el('div', 'vt-modal');
    const box = el('form', 'vt-modal__box');
    let mode = 'file';
    const close = () => back.remove();
    back.addEventListener('click', (e) => { if (e.target === back) close(); });
    const modes = el('div', 'vt-tabs');
    const bFile = btn('vt-chip is-on', '📁 Fayldan', () => setMode('file'));
    const bLink = btn('vt-chip', '▶ YouTube havola', () => setMode('link'));
    modes.append(bFile, bLink);
    const fileWrap = el('label', 'vt-drop');
    const file = el('input');
    file.type = 'file';
    file.accept = 'video/mp4,video/webm';
    const dropText = el('span', null, '🎬 Video tanlang (MP4 yoki WEBM, 25 MB gacha)');
    fileWrap.append(file, dropText);
    file.addEventListener('change', () => {
      const f = file.files[0];
      if (!f) return;
      dropText.textContent = `✅ ${f.name} (${(f.size / 1048576).toFixed(1)} MB)`;
      if (!title.value) title.value = f.name.replace(/\.[^.]+$/, '').slice(0, 80);
    });
    const link = el('input', 'input');
    link.placeholder = 'https://www.youtube.com/watch?v=...';
    link.hidden = true;
    const title = el('input', 'input');
    title.placeholder = 'Video nomi';
    title.maxLength = 80;
    const about = el('textarea', 'input vt-modal__about');
    about.placeholder = 'Tavsif (ixtiyoriy)';
    about.maxLength = 500;
    const bar = el('div', 'vt-progress');
    const fill = el('i');
    bar.append(fill);
    bar.hidden = true;
    const msg = el('p', 'vt-modal__msg');
    const send = btn('btn btn--primary', 'Joylash');
    send.type = 'submit';
    const row = el('div', 'vt-modal__row');
    row.append(btn('btn btn--ghost', 'Bekor qilish', close), send);
    box.append(el('h3', null, 'Video joylash'), modes, fileWrap, link, title, about, bar, msg, row);
    function setMode(m) {
      mode = m;
      bFile.classList.toggle('is-on', m === 'file');
      bLink.classList.toggle('is-on', m === 'link');
      fileWrap.hidden = m !== 'file';
      link.hidden = m !== 'link';
    }
    box.addEventListener('submit', async (e) => {
      e.preventDefault();
      msg.textContent = '';
      const fd = new FormData();
      fd.append('title', title.value.trim());
      fd.append('about', about.value.trim());
      if (mode === 'link') {
        fd.append('link', link.value.trim());
      } else {
        const f = file.files[0];
        if (!f) { msg.textContent = 'Video faylni tanlang'; return; }
        if (f.size > 25 * 1048576) { msg.textContent = 'Video juda katta (25 MB gacha)'; return; }
        send.disabled = true;
        send.textContent = 'Tayyorlanmoqda...';
        const { thumb, dur } = await grabThumb(f);
        fd.append('file', f);
        if (thumb) fd.append('thumb', thumb, 'thumb.jpg');
        fd.append('dur', String(Math.round(dur || 0)));
      }
      send.disabled = true;
      send.textContent = 'Yuklanmoqda...';
      bar.hidden = mode === 'link';
      // Yuklash jarayonini ko'rsatish uchun XHR
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/video/upload');
      xhr.upload.onprogress = (ev) => { if (ev.lengthComputable) fill.style.width = `${(ev.loaded / ev.total) * 100}%`; };
      xhr.onload = () => {
        let d = {};
        try { d = JSON.parse(xhr.responseText); } catch { d = {}; }
        if (xhr.status >= 200 && xhr.status < 300) {
          close();
          st.list = [];
          go(d.id);
        } else {
          msg.textContent = d.error || (xhr.status === 413 ? 'Video juda katta' : 'Xatolik yuz berdi');
          send.disabled = false;
          send.textContent = 'Joylash';
          bar.hidden = true;
        }
      };
      xhr.onerror = () => { msg.textContent = "Server bilan aloqa yo'q"; send.disabled = false; send.textContent = 'Joylash'; };
      xhr.send(fd);
    });
    back.append(box);
    document.body.append(back);
    title.focus();
  }

  viewLoaders.video = (param) => {
    const id = Number(param);
    if (id) openVideo(id);
    else loadList();
  };
})();
