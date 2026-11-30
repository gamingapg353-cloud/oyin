// Telegram: o'yindagilar bilan shaxsiy yozishma (matn, ovozli xabar) va o'yindagi umumiy chat
(() => {
  const Oyin = window.Oyin;
  const { api, handleAuthError, el, icon, avatarEl, viewLoaders } = Oyin;
  const $ = (id) => document.getElementById(id);
  const GROUP = '__group';
  const st = {
    chats: [], group: null, me: null, open: null, peer: null, msgs: [], lastId: 0, readTo: 0,
    filter: '', listTimer: null, chatTimer: null, rec: null, built: false, loadingChat: false,
  };
  const fail = (err) => { if (!handleAuthError(err)) window.alert(err.message); };
  const pad = (n) => String(n).padStart(2, '0');
  const hm = (t) => { const d = new Date(t * 1000); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const mmss = (s) => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
  function dayLabel(t) {
    const d = new Date(t * 1000);
    const today = new Date();
    const y = new Date();
    y.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Bugun';
    if (d.toDateString() === y.toDateString()) return 'Kecha';
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
  }
  function shortTime(t) {
    const d = new Date(t * 1000);
    return d.toDateString() === new Date().toDateString() ? hm(t) : `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`;
  }
  const visible = () => { const v = document.querySelector('[data-view="telegram"].view'); return v && !v.hidden; };

  // ---------------- Yon menyudagi o'qilmagan xabarlar soni ----------------
  function setNavBadge(n) {
    const b = $('tg-nav-badge');
    if (!b) return;
    b.hidden = !n;
    b.textContent = n > 99 ? '99+' : String(n);
  }
  async function pollUnread() {
    try {
      const d = await api('/api/tg/unread');
      setNavBadge(d.unread);
    } catch { /* jim */ }
  }
  pollUnread();
  setInterval(() => { if (!visible()) pollUnread(); }, 20000);

  // ---------------- Tuzilma ----------------
  function build() {
    const root = $('tg-root');
    if (!root || st.built) return;
    st.built = true;
    root.innerHTML = '';
    const side = el('aside', 'tg__side');
    const head = el('div', 'tg__side-head');
    const logo = el('span', 'tg__logo');
    logo.append(icon('send'));
    head.append(logo, el('strong', '', 'Telegram'));
    const search = el('input', 'tg__search');
    search.type = 'search';
    search.placeholder = '🔍 Qidirish';
    search.addEventListener('input', () => { st.filter = search.value.trim().toLowerCase(); renderList(); });
    const list = el('div', 'tg__list');
    list.id = 'tg-list';
    side.append(head, search, list);

    const main = el('section', 'tg__main');
    main.id = 'tg-main';
    const empty = el('div', 'tg__empty');
    const bubble = el('span', 'tg__empty-icon');
    bubble.append(icon('send'));
    empty.append(bubble, el('strong', '', 'Chatni tanlang'), el('small', '', "O'yindagi do'stlaringizga yozing yoki ovozli xabar yuboring 🎤"));
    main.append(empty);
    root.append(side, main);
  }

  // ---------------- Chatlar ro'yxati ----------------
  async function loadList() {
    try {
      const d = await api('/api/tg/chats');
      st.chats = d.chats;
      st.group = d.group;
      st.me = d.me;
      setNavBadge(d.chats.reduce((a, c) => a + c.unread, 0));
      renderList();
    } catch (err) { if (err.status === 401) handleAuthError(err); }
  }
  function lastText(m) {
    if (!m) return '';
    const LBL = { voice: '🎤 Ovozli xabar', photo: '📷 Rasm', video: '🎥 Video xabar' };
    if (LBL[m.kind]) return `${m.me ? 'Siz: ' : ''}${LBL[m.kind]}`;
    return `${m.me ? 'Siz: ' : ''}${m.text}`;
  }
  function chatItem(key, name, avatar, sub, time, unread, online, special) {
    const b = el('button', `tg__item${st.open === key ? ' is-on' : ''}`);
    b.type = 'button';
    const av = special ? el('span', 'avatar tg__av tg__av--group', '🌍') : avatarEl(name, avatar, 'avatar tg__av');
    const wrap = el('span', 'tg__av-wrap');
    wrap.append(av);
    if (online) wrap.append(el('i', 'tg__dot'));
    const info = el('span', 'tg__info');
    const top = el('span', 'tg__row');
    top.append(el('strong', '', name), el('small', 'tg__time', time || ''));
    const bot = el('span', 'tg__row');
    bot.append(el('small', 'tg__last', sub || (online ? 'onlayn' : '')));
    if (unread) bot.append(el('b', 'tg__unread', unread > 99 ? '99+' : String(unread)));
    info.append(top, bot);
    b.append(wrap, info);
    b.addEventListener('click', () => openChat(key));
    return b;
  }
  function renderList() {
    const list = $('tg-list');
    if (!list) return;
    const items = [];
    const g = st.group;
    if (!st.filter || "o'yin chati".includes(st.filter)) {
      items.push(chatItem(GROUP, "O'yin chati", null, g && g.last ? `${g.last.name}: ${g.last.text}` : 'Hamma uchun umumiy chat',
        g && g.last ? shortTime(g.last.t) : '', 0, false, true));
    }
    st.chats.filter((c) => !st.filter || c.name.toLowerCase().includes(st.filter)).forEach((c) => {
      items.push(chatItem(c.key, c.name, c.avatar, lastText(c.last), c.last ? shortTime(c.last.t) : '', c.unread, c.online));
    });
    list.replaceChildren(...items);
  }

  // ---------------- Yozishma ----------------
  function openChat(key) {
    st.open = key;
    st.msgs = [];
    st.lastId = 0;
    st.readTo = 0;
    st.peer = null;
    stopRecording(true);
    stopVideo(true);
    $('tg-root').classList.add('is-chat');
    renderList();
    renderChat();
    loadChat(true);
    clearInterval(st.chatTimer);
    st.chatTimer = setInterval(() => { if (visible()) loadChat(false); }, 2000);
  }
  function closeChat() {
    st.open = null;
    clearInterval(st.chatTimer);
    stopRecording(true);
    stopVideo(true);
    $('tg-root').classList.remove('is-chat');
    st.built = false;
    build();
    renderList();
  }
  async function loadChat(first) {
    const key = st.open;
    if (!key || st.loadingChat) return;
    st.loadingChat = true;
    try {
      if (key === GROUP) {
        const d = await api(`/api/tg/group?since=${st.lastId}`);
        if (st.open !== key) return;
        if (d.messages.length) {
          st.msgs.push(...d.messages.map((m) => ({ ...m, kind: 'text', group: true })));
          st.lastId = d.messages[d.messages.length - 1].id;
          appendMessages(d.messages.map((m) => ({ ...m, kind: 'text', group: true })), first);
        }
      } else {
        const d = await api(`/api/tg/chat/${encodeURIComponent(key)}?since=${st.lastId}`);
        if (st.open !== key) return;
        st.peer = d.peer;
        setPeerHead();
        const fresh = d.messages.filter((m) => !st.msgs.some((x) => x.id === m.id));
        if (fresh.length) {
          st.msgs.push(...fresh);
          st.lastId = Math.max(st.lastId, ...fresh.map((m) => m.id));
          appendMessages(fresh, first);
          const c = st.chats.find((x) => x.key === key);
          if (c) { c.unread = 0; c.last = st.msgs[st.msgs.length - 1]; renderList(); }
        }
        if (d.read_to !== st.readTo) { st.readTo = d.read_to; updateTicks(); }
      }
      if (first && !st.msgs.length) showHello();
    } catch (err) {
      if (!handleAuthError(err) && first) window.alert(err.message);
    } finally {
      st.loadingChat = false;
    }
  }
  function setPeerHead() {
    const sub = $('tg-peer-sub');
    if (sub && st.peer) {
      sub.textContent = st.peer.online ? 'onlayn' : "yaqinda bo'lgan";
      sub.classList.toggle('is-online', st.peer.online);
    }
  }
  function renderChat() {
    const main = $('tg-main');
    main.replaceChildren();
    const isGroup = st.open === GROUP;
    const c = st.chats.find((x) => x.key === st.open);
    const head = el('header', 'tg__head');
    const back = el('button', 'tg__back');
    back.type = 'button';
    back.append(icon('arrow-left'));
    back.setAttribute('aria-label', 'Orqaga');
    back.addEventListener('click', closeChat);
    const av = isGroup ? el('span', 'avatar tg__av tg__av--group', '🌍') : avatarEl(c ? c.name : '?', c ? c.avatar : null, 'avatar tg__av');
    const info = el('div', 'tg__head-info');
    const sub = el('small', `tg__head-sub${c && c.online ? ' is-online' : ''}`, isGroup ? `${st.group ? st.group.online : 0} kishi onlayn` : (c && c.online ? 'onlayn' : "yaqinda bo'lgan"));
    sub.id = 'tg-peer-sub';
    info.append(el('strong', '', isGroup ? "O'yin chati" : (c ? c.name : '')), sub);
    head.append(back, av, info);

    const msgs = el('div', 'tg__msgs');
    msgs.id = 'tg-msgs';
    const comp = el('form', 'tg__composer');
    comp.id = 'tg-composer';
    const input = el('textarea', 'tg__input');
    input.rows = 1;
    input.placeholder = 'Xabar yozing...';
    input.maxLength = isGroup ? 200 : 1000;
    const sendBtn = el('button', 'tg__send');
    sendBtn.type = 'submit';
    sendBtn.setAttribute('aria-label', 'Yuborish');
    const setBtn = () => {
      const has = input.value.trim().length > 0;
      sendBtn.replaceChildren(icon(has || isGroup ? 'send' : 'mic'));
      sendBtn.classList.toggle('is-mic', !has && !isGroup);
      sendBtn.title = has || isGroup ? 'Yuborish' : 'Ovozli xabar yozish';
    };
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = `${Math.min(input.scrollHeight, 140)}px`;
      setBtn();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); comp.requestSubmit(); }
    });
    comp.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) { if (!isGroup) startRecording(); return; }
      input.value = '';
      input.style.height = 'auto';
      setBtn();
      sendText(text);
    });
    setBtn();
    if (isGroup) comp.append(input, sendBtn);
    else {
      // Rasm biriktirish va dumaloq video
      const attach = el('button', 'tg__tool');
      attach.type = 'button';
      attach.title = 'Rasm yuborish';
      attach.setAttribute('aria-label', 'Rasm yuborish');
      attach.append(icon('paperclip'));
      const file = el('input');
      file.type = 'file';
      file.accept = 'image/*';
      file.hidden = true;
      attach.addEventListener('click', () => file.click());
      file.addEventListener('change', () => { if (file.files[0]) sendPhoto(file.files[0]); file.value = ''; });
      const cam = el('button', 'tg__tool');
      cam.type = 'button';
      cam.title = 'Dumaloq video yozish';
      cam.setAttribute('aria-label', 'Dumaloq video yozish');
      cam.append(icon('video'));
      cam.addEventListener('click', startVideo);
      comp.append(attach, file, input, cam, sendBtn);
    }
    main.append(head, msgs, comp);
    input.focus();
  }
  function showHello() {
    const box = $('tg-msgs');
    if (!box || box.querySelector('.tg__msg')) return;
    const h = el('div', 'tg__hello');
    h.append(el('span', '', '👋'), el('strong', '', "Hali xabar yo'q"), el('small', '', st.open === GROUP ? "O'yindagi hamma ko'radi — birinchi bo'lib yozing!" : 'Salom deb yozing yoki mikrofonni bosib ovozli xabar yuboring'));
    box.append(h);
  }
  function appendMessages(list, first) {
    const box = $('tg-msgs');
    if (!box) return;
    box.querySelector('.tg__hello')?.remove();
    const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
    list.forEach((m) => {
      const day = dayLabel(m.t);
      if (box.dataset.day !== day) {
        box.dataset.day = day;
        box.append(el('div', 'tg__day', day));
      }
      box.append(messageEl(m));
    });
    if (first || nearBottom || list.some((m) => m.me)) box.scrollTop = box.scrollHeight;
  }
  function ticks(m) {
    const t = el('span', `tg__ticks${m.id <= st.readTo ? ' is-read' : ''}`, m.id <= st.readTo ? '✓✓' : '✓');
    t.dataset.id = m.id;
    return t;
  }
  function updateTicks() {
    document.querySelectorAll('#tg-msgs .tg__ticks').forEach((t) => {
      const read = Number(t.dataset.id) <= st.readTo;
      t.textContent = read ? '✓✓' : '✓';
      t.classList.toggle('is-read', read);
    });
  }
  function messageEl(m) {
    const row = el('div', `tg__msg${m.me ? ' is-me' : ''}${m.kind === 'video' ? ' tg__msg--video' : ''}${m.kind === 'photo' ? ' tg__msg--photo' : ''}`);
    row.dataset.id = m.id;
    if (m.group && !m.me) row.append(avatarEl(m.name, m.avatar, 'avatar tg__mav'));
    const b = el('div', 'tg__bubble');
    if (m.group && !m.me) {
      const n = el('b', 'tg__name', m.name);
      if (m.color) n.style.color = m.color;
      b.append(n);
    }
    if (m.kind === 'voice') b.append(voiceEl(m));
    else if (m.kind === 'photo') b.append(photoEl(m));
    else if (m.kind === 'video') b.append(roundEl(m));
    else b.append(linkify(m.text));
    const meta = el('span', 'tg__meta', hm(m.t));
    if (m.me && !m.group) meta.append(ticks(m));
    b.append(meta);
    if (m.me && !m.group) {
      b.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (!window.confirm("Bu xabarni o'chirasizmi?")) return;
        api(`/api/tg/delete/${m.id}`, { method: 'POST' }).then(() => {
          row.remove();
          st.msgs = st.msgs.filter((x) => x.id !== m.id);
        }).catch(fail);
      });
      b.title = "O'ng tugma — o'chirish";
    }
    row.append(b);
    return row;
  }

  // ---------------- Havolalar: bosilsa Chrome'da yangi oynada (tab) ochiladi ----------------
  const URL_RE = /(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+\.[^\s<>"']+)/gi;
  function linkify(text) {
    const span = el('span', 'tg__text');
    let last = 0;
    text.replace(URL_RE, (raw, _m, at) => {
      let url = raw.replace(/[.,!?;:)\]]+$/, '');   // oxiridagi tinish belgisi havolaga kirmaydi
      if (at > last) span.append(document.createTextNode(text.slice(last, at)));
      const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
      let ok = false;
      try { ok = ['http:', 'https:'].includes(new URL(href).protocol); } catch { ok = false; }
      if (ok) {
        const a = el('a', 'tg__link', url);
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.addEventListener('click', (e) => e.stopPropagation());
        span.append(a);
      } else span.append(document.createTextNode(url));
      last = at + url.length;
      return raw;
    });
    if (last < text.length) span.append(document.createTextNode(text.slice(last)));
    return span;
  }

  // ---------------- Ovozli xabar: tinglash ----------------
  let playing = null;
  function voiceEl(m) {
    const w = el('div', 'tg__voice');
    const play = el('button', 'tg__play', '▶');
    play.type = 'button';
    play.setAttribute('aria-label', 'Tinglash');
    const wave = el('span', 'tg__wave');
    let seed = m.id * 9301 + 49297;
    const bars = [];
    for (let i = 0; i < 28; i += 1) {
      seed = (seed * 9301 + 49297) % 233280;
      const bar = el('i');
      bar.style.height = `${20 + (seed / 233280) * 80}%`;
      wave.append(bar);
      bars.push(bar);
    }
    const time = el('small', 'tg__vtime', mmss(m.dur || 0));
    let audio = null;
    const paint = (k) => bars.forEach((bar, i) => bar.classList.toggle('is-done', i / bars.length < k));
    play.addEventListener('click', () => {
      if (!audio) {
        audio = new Audio(`/api/tg/voice/${m.id}`);
        audio.addEventListener('timeupdate', () => {
          const d = Number.isFinite(audio.duration) ? audio.duration : (m.dur || 1);
          paint(audio.currentTime / d);
          time.textContent = mmss(audio.currentTime);
        });
        audio.addEventListener('ended', () => { play.textContent = '▶'; paint(0); time.textContent = mmss(m.dur || 0); playing = null; });
        audio.addEventListener('pause', () => { play.textContent = '▶'; });
      }
      if (audio.paused) {
        if (playing && playing !== audio) playing.pause();
        playing = audio;
        audio.play().then(() => { play.textContent = '❚❚'; }).catch(() => window.alert("Ovozni ijro etib bo'lmadi"));
      } else {
        audio.pause();
        play.textContent = '▶';
      }
    });
    w.append(play, wave, time);
    return w;
  }

  // ---------------- Yuborish ----------------
  async function sendText(text) {
    const key = st.open;
    try {
      if (key === GROUP) {
        await api('/api/game/chat', { method: 'POST', body: { text, channel: 'all' } });
        loadChat(false);
        return;
      }
      const d = await api('/api/tg/send', { method: 'POST', body: { to: key, text } });
      if (st.open !== key) return;
      st.msgs.push(d.message);
      st.lastId = Math.max(st.lastId, d.message.id);
      appendMessages([d.message], false);
      const c = st.chats.find((x) => x.key === key);
      if (c) { c.last = d.message; st.chats.sort((a, b) => (b.last ? b.last.t : 0) - (a.last ? a.last.t : 0)); renderList(); }
    } catch (err) { fail(err); }
  }

  // ---------------- Ovozli xabar: yozib olish ----------------
  async function startRecording() {
    if (st.rec) return;
    if (!navigator.mediaDevices || !window.MediaRecorder) {
      window.alert("Brauzeringiz ovoz yozishni qo'llamaydi");
      return;
    }
    let stream;
    try {
      stream = await getMedia(false);
    } catch (err) {
      window.alert(mediaError(err, false));
      return;
    }
    const type = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
    const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const chunks = [];
    rec.addEventListener('dataavailable', (e) => { if (e.data.size) chunks.push(e.data); });
    st.rec = { rec, stream, chunks, t0: performance.now(), cancel: false, to: st.open };
    rec.addEventListener('stop', () => {
      const r = st.rec;
      st.rec = null;
      stream.getTracks().forEach((t) => t.stop());
      clearInterval(r.timer);
      showComposer();
      if (r.cancel) return;
      const dur = (performance.now() - r.t0) / 1000;
      if (dur < 0.6) return;
      const blob = new Blob(chunks, { type: (rec.mimeType || 'audio/webm').split(';')[0] });
      sendVoice(blob, dur, r.to);
    });
    rec.start(250);
    showRecorder();
  }
  function stopRecording(cancel) {
    if (!st.rec) return;
    st.rec.cancel = cancel;
    if (st.rec.rec.state !== 'inactive') st.rec.rec.stop();
  }
  function showRecorder() {
    const comp = $('tg-composer');
    if (!comp) return;
    comp.hidden = true;
    const bar = el('div', 'tg__recbar');
    bar.id = 'tg-recbar';
    const cancel = el('button', 'tg__rec-cancel', 'Bekor qilish');
    cancel.type = 'button';
    cancel.addEventListener('click', () => stopRecording(true));
    const dot = el('i', 'tg__rec-dot');
    const time = el('strong', 'tg__rec-time', '0:00');
    const send = el('button', 'tg__send');
    send.type = 'button';
    send.append(icon('send'));
    send.setAttribute('aria-label', 'Ovozli xabarni yuborish');
    send.addEventListener('click', () => stopRecording(false));
    bar.append(dot, time, el('span', 'tg__rec-hint', 'Yozilmoqda…'), cancel, send);
    comp.after(bar);
    st.rec.timer = setInterval(() => {
      const s = (performance.now() - st.rec.t0) / 1000;
      time.textContent = mmss(s);
      if (s >= 120) stopRecording(false);
    }, 200);
  }
  function showComposer() {
    $('tg-recbar')?.remove();
    const comp = $('tg-composer');
    if (comp) comp.hidden = false;
  }
  async function sendVoice(blob, dur, to) {
    const form = new FormData();
    form.append('to', to);
    form.append('dur', String(Math.round(dur * 10) / 10));
    form.append('audio', blob, 'voice.webm');
    try {
      const d = await api('/api/tg/voice', { method: 'POST', form });
      if (st.open !== to) return;
      st.msgs.push(d.message);
      st.lastId = Math.max(st.lastId, d.message.id);
      appendMessages([d.message], false);
      const c = st.chats.find((x) => x.key === to);
      if (c) { c.last = d.message; renderList(); }
    } catch (err) { fail(err); }
  }

  // ---------------- Rasm ----------------
  function photoEl(m) {
    const img = el('img', 'tg__photo');
    img.src = m.local || `/api/tg/file/${m.id}`;
    img.alt = 'Rasm';
    img.loading = 'lazy';
    img.addEventListener('load', () => {
      const box = $('tg-msgs');
      if (box && box.scrollHeight - box.scrollTop - box.clientHeight < img.height + 160) box.scrollTop = box.scrollHeight;
    });
    img.addEventListener('click', () => {
      const lb = el('div', 'tg__lightbox');
      const big = el('img');
      big.src = img.src;
      big.alt = 'Rasm';
      lb.append(big);
      lb.addEventListener('click', () => lb.remove());
      document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { lb.remove(); document.removeEventListener('keydown', esc); } });
      document.body.append(lb);
    });
    return img;
  }
  // Katta rasmni yuborishdan oldin kichraytiramiz (1600 px, JPEG)
  function shrink(file) {
    return new Promise((resolve) => {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 400 * 1024) { resolve(file); return; }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 1600 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob((b) => resolve(b && b.size < file.size ? b : file), 'image/jpeg', 0.86);
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }
  function pending(text) {
    const box = $('tg-msgs');
    if (!box) return { remove() {} };
    const row = el('div', 'tg__msg is-me tg__pending');
    const b = el('div', 'tg__bubble');
    b.append(el('span', 'tg__text', text));
    row.append(b);
    box.append(row);
    box.scrollTop = box.scrollHeight;
    return row;
  }
  async function sendPhoto(file) {
    if (!file.type.startsWith('image/')) { window.alert('Faqat rasm yuborish mumkin'); return; }
    const to = st.open;
    const wait = pending('📷 Rasm yuborilmoqda…');
    try {
      const blob = await shrink(file);
      const form = new FormData();
      form.append('to', to);
      form.append('kind', 'photo');
      form.append('file', blob, blob.type === 'image/jpeg' ? 'photo.jpg' : file.name);
      const d = await api('/api/tg/media', { method: 'POST', form });
      wait.remove();
      pushMine(d.message, to);
    } catch (err) { wait.remove(); fail(err); }
  }
  function pushMine(msg, to) {
    if (st.open !== to) return;
    st.msgs.push(msg);
    st.lastId = Math.max(st.lastId, msg.id);
    appendMessages([msg], false);
    const c = st.chats.find((x) => x.key === to);
    if (c) { c.last = msg; st.chats.sort((a, b) => (b.last ? b.last.t : 0) - (a.last ? a.last.t : 0)); renderList(); }
  }

  // ---------------- Dumaloq video: ko'rish ----------------
  const RING = 2 * Math.PI * 118;
  function ringSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 240 240');
    svg.classList.add('tg__ring');
    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('cx', '120');
    c.setAttribute('cy', '120');
    c.setAttribute('r', '118');
    c.style.strokeDasharray = String(RING);
    c.style.strokeDashoffset = String(RING);
    svg.append(c);
    return { svg, set: (k) => { c.style.strokeDashoffset = String(RING * (1 - Math.max(0, Math.min(1, k)))); } };
  }
  function roundEl(m) {
    const w = el('div', 'tg__round');
    const v = el('video');
    v.src = m.local || `/api/tg/file/${m.id}`;
    v.muted = true;
    v.loop = true;
    v.autoplay = true;
    v.playsInline = true;
    v.preload = 'metadata';
    v.setAttribute('playsinline', '');
    const ring = ringSvg();
    const time = el('small', 'tg__round-time', mmss(m.dur || 0));
    const sound = el('span', 'tg__round-mute', '🔇');
    v.addEventListener('timeupdate', () => {
      const d = Number.isFinite(v.duration) ? v.duration : (m.dur || 1);
      if (!v.muted) { ring.set(v.currentTime / d); time.textContent = mmss(v.currentTime); }
    });
    v.addEventListener('ended', () => {
      v.muted = true;
      v.loop = true;
      ring.set(0);
      sound.hidden = false;
      time.textContent = mmss(m.dur || 0);
      v.play().catch(() => {});
    });
    w.addEventListener('click', () => {
      if (v.muted) {
        if (playing && playing !== v) playing.pause();
        playing = v;
        document.querySelectorAll('.tg__round video').forEach((o) => { if (o !== v && !o.muted) { o.muted = true; o.loop = true; } });
        v.muted = false;
        v.loop = false;
        v.currentTime = 0;
        sound.hidden = true;
        v.play().catch(() => {});
      } else if (v.paused) v.play().catch(() => {});
      else v.pause();
    });
    w.append(v, ring.svg, sound, time);
    return w;
  }

  // ---------------- Kamera/mikrofon: bir necha usulda urinib ko'ramiz, xatoni tushunarli aytamiz ----------------
  async function getMedia(video) {
    const tries = video
      ? [{ video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 480 } }, audio: true }, { video: true, audio: true }, { video: true }]
      : [{ audio: true }];
    let last = null;
    for (const c of tries) {
      try {
        return await navigator.mediaDevices.getUserMedia(c);
      } catch (err) {
        last = err;
        if (err.name === 'NotAllowedError' || err.name === 'SecurityError') break; // ruxsat yo'q — boshqasini so'rash befoyda
      }
    }
    throw last;
  }
  function mediaError(err, video) {
    const what = video ? 'Kamera' : 'Mikrofon';
    const name = err && err.name;
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      return `${what}ga ruxsat berilmagan.

Manzil satrining chap tomonidagi belgini (🔒 yoki ⚙️) bosing → «${video ? 'Kamera' : 'Mikrofon'}» → «Ruxsat berish». Keyin sahifani yangilang (F5) va qayta bosing.`;
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
      return video
        ? 'Bu kompyuterda kamera topilmadi 📷\n\nDumaloq video uchun kamerasi bor noutbuk yoki telefondan kiring. Rasm va ovozli xabar yuborish ishlayveradi.'
        : 'Bu kompyuterda mikrofon topilmadi 🎤\n\nQuloqchin yoki mikrofon ulang va qayta urining.';
    }
    if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
      return `${what} boshqa dasturda band (Zoom, Telegram, Kamera ilovasi yoki boshqa brauzer oynasi).

O'shalarni yoping va qayta urining.`;
    }
    return `${what}ni yoqib bo'lmadi${name ? ` (${name})` : ''}. Sahifani yangilab, qayta urining.`;
  }
  function toast2(text) {
    const t = el('div', 'tg__note', text);
    $('tg-main')?.append(t);
    setTimeout(() => t.remove(), 3500);
  }

  // ---------------- Dumaloq video: yozib olish ----------------
  async function startVideo() {
    if (st.vrec || st.rec) return;
    if (!navigator.mediaDevices || !window.MediaRecorder) { window.alert("Brauzeringiz video yozishni qo'llamaydi"); return; }
    let stream;
    try {
      stream = await getMedia(true);
    } catch (err) {
      window.alert(mediaError(err, true));
      return;
    }
    if (!stream.getAudioTracks().length) toast2('Mikrofon topilmadi — video ovozsiz yoziladi');
    const to = st.open;
    const box = el('div', 'tg__vrec');
    const circle = el('div', 'tg__vrec-circle');
    const v = el('video');
    v.muted = true;
    v.autoplay = true;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.srcObject = stream;
    const ring = ringSvg();
    circle.append(v, ring.svg);
    const time = el('strong', 'tg__rec-time', '0:00');
    const bar = el('div', 'tg__vrec-bar');
    const cancel = el('button', 'tg__rec-cancel', 'Bekor qilish');
    cancel.type = 'button';
    cancel.addEventListener('click', () => stopVideo(true));
    const send = el('button', 'tg__send');
    send.type = 'button';
    send.append(icon('send'));
    send.setAttribute('aria-label', 'Videoni yuborish');
    send.addEventListener('click', () => stopVideo(false));
    const dot = el('i', 'tg__rec-dot');
    bar.append(dot, time, cancel, send);
    box.append(circle, bar);
    $('tg-main').append(box);
    const type = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
    const rec = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: 900000 });
    const chunks = [];
    rec.addEventListener('dataavailable', (e) => { if (e.data.size) chunks.push(e.data); });
    st.vrec = { rec, stream, box, t0: performance.now(), cancel: false };
    st.vrec.timer = setInterval(() => {
      const s = (performance.now() - st.vrec.t0) / 1000;
      time.textContent = mmss(s);
      ring.set(s / 60);
      if (s >= 60) stopVideo(false);
    }, 100);
    rec.addEventListener('stop', () => {
      const r = st.vrec;
      st.vrec = null;
      clearInterval(r.timer);
      stream.getTracks().forEach((t) => t.stop());
      box.remove();
      if (r.cancel) return;
      const dur = (performance.now() - r.t0) / 1000;
      if (dur < 1) return;
      const blob = new Blob(chunks, { type: (rec.mimeType || 'video/webm').split(';')[0] });
      sendVideo(blob, dur, to);
    });
    rec.start(500);
  }
  function stopVideo(cancel) {
    if (!st.vrec) return;
    st.vrec.cancel = cancel;
    if (st.vrec.rec.state !== 'inactive') st.vrec.rec.stop();
  }
  async function sendVideo(blob, dur, to) {
    const wait = pending('🎥 Video yuborilmoqda…');
    const form = new FormData();
    form.append('to', to);
    form.append('kind', 'video');
    form.append('dur', String(Math.round(dur * 10) / 10));
    form.append('file', blob, blob.type === 'video/mp4' ? 'round.mp4' : 'round.webm');
    try {
      const d = await api('/api/tg/media', { method: 'POST', form });
      wait.remove();
      pushMine(d.message, to);
    } catch (err) { wait.remove(); fail(err); }
  }

  // ---------------- Sahifa ochilganda ----------------
  viewLoaders.telegram = () => {
    build();
    loadList();
    clearInterval(st.listTimer);
    st.listTimer = setInterval(() => { if (visible()) loadList(); else clearInterval(st.listTimer); }, 4000);
    if (st.open) loadChat(false);
  };
})();
