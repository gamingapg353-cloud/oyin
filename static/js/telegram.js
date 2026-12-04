// Telegram: shaxsiy yozishma, guruhlar, kanallar, ovozli/video xabar, rasm, stiker, reaksiya, qo'ng'iroq
(() => {
  const Oyin = window.Oyin;
  const { api, handleAuthError, el, icon, avatarEl, viewLoaders } = Oyin;
  const $ = (id) => document.getElementById(id);
  const GROUP = '__group';
  const REACTIONS = ['❤️', '😂', '👍', '🔥', '😮', '😢', '👏', '🎉'];
  const STICKERS = ['😀', '😂', '🥰', '😎', '🤩', '😭', '😡', '🤔', '😴', '🥳', '👍', '👏', '🙏', '💪', '🔥', '❤️',
    '🎉', '⚽', '🏀', '🚗', '🏆', '🎮', '💻', '🐶', '🐱', '🌹', '🍕', '☕', '🚀', '⭐'];
  const ANIMS = ['bounce', 'spin', 'pulse', 'shake', 'float', 'wave'];
  const st = {
    chats: [], group: null, me: null, open: null, peer: null, msgs: [], lastId: 0, readTo: 0, reacts: {},
    filter: '', listTimer: null, chatTimer: null, rec: null, built: false, loadingChat: false, canChannel: false, typingAt: 0,
  };
  const fail = (err) => { if (!handleAuthError(err)) window.alert(err.message); };
  const pad = (n) => String(n).padStart(2, '0');
  const hm = (t) => { const d = new Date(t * 1000); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const mmss = (s) => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
  const isConv = (k) => typeof k === 'string' && /^c\d+$/.test(k);
  const fileUrl = (m) => `${m.from_key ? '/api/tg/gfile/' : '/api/tg/file/'}${m.id}`;
  const scopeOf = (m) => (m.from_key ? 'grp' : 'pm');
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
  const btn = (cls, content, title, fn) => {
    const b = el('button', cls);
    b.type = 'button';
    if (typeof content === 'string') b.textContent = content; else if (content) b.append(content);
    if (title) { b.title = title; b.setAttribute('aria-label', title); }
    if (fn) b.addEventListener('click', fn);
    return b;
  };
  function convAvatar(c, cls = 'avatar tg__av') {
    if (c.kind === 'group' || c.kind === 'channel') return el('span', `${cls} tg__av--${c.kind}`, c.emoji || (c.kind === 'channel' ? '📢' : '👥'));
    return avatarEl(c.name, c.avatar, cls);
  }

  // ---------------- Yon menyudagi son va kiruvchi qo'ng'iroq (har 3 soniyada) ----------------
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
      onCall(d.call);
    } catch { /* jim */ }
  }
  pollUnread();
  // Ochiq tabda — har 3 soniyada, yashirin tabda — har 9 soniyada (kiruvchi qo'ng'iroq kechikmasin)
  let pollTick = 0;
  setInterval(() => { pollTick += 1; if (!document.hidden || call.pc || pollTick % 3 === 0) pollUnread(); }, 3000);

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
    const plus = btn('tg__newbtn', icon('plus'), 'Yangi guruh yoki kanal', (e) => { e.stopPropagation(); newMenu(plus); });
    head.append(logo, el('strong', '', 'Telegram'), plus);
    const search = el('input', 'tg__search');
    search.type = 'search';
    search.placeholder = '🔍 Qidirish';
    search.value = st.filter;
    search.addEventListener('input', () => { st.filter = search.value.trim().toLowerCase(); renderList(); });
    const list = el('div', 'tg__list');
    list.id = 'tg-list';
    side.append(head, search, list);

    const main = el('section', 'tg__main');
    main.id = 'tg-main';
    const empty = el('div', 'tg__empty');
    const bubble = el('span', 'tg__empty-icon');
    bubble.append(icon('send'));
    empty.append(bubble, el('strong', '', 'Chatni tanlang'), el('small', '', "Do'stlaringizga yozing, guruh oching, stiker va ovozli xabar yuboring 🎤"));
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
      st.canChannel = d.can_channel;
      setNavBadge(d.chats.reduce((a, c) => a + c.unread, 0));
      renderList();
    } catch (err) { if (err.status === 401) handleAuthError(err); }
  }
  function lastText(m, isGroupConv) {
    if (!m) return '';
    const LBL = { voice: '🎤 Ovozli xabar', photo: '📷 Rasm', video: '🎥 Video xabar', sticker: `${stickerEmoji(m.text)} Stiker` };
    const who = m.me ? 'Siz: ' : (isGroupConv && m.name && m.kind !== 'service' ? `${m.name}: ` : '');
    if (LBL[m.kind]) return `${who}${LBL[m.kind]}`;
    return `${m.kind === 'service' ? '' : who}${m.text}`;
  }
  function chatItem(c) {
    const b = el('button', `tg__item${st.open === c.key ? ' is-on' : ''}`);
    b.type = 'button';
    const wrap = el('span', 'tg__av-wrap');
    wrap.append(c.key === GROUP ? el('span', 'avatar tg__av tg__av--game', '🌍') : convAvatar(c));
    if (c.online) wrap.append(el('i', 'tg__dot'));
    const info = el('span', 'tg__info');
    const top = el('span', 'tg__row');
    const title = el('strong', '', c.name);
    if (c.kind === 'channel') title.prepend(el('span', 'tg__kindmark', '📢 '));
    else if (c.kind === 'group') title.prepend(el('span', 'tg__kindmark', '👥 '));
    top.append(title, el('small', 'tg__time', c.time || ''));
    const bot = el('span', 'tg__row');
    const typing = c.kind === 'user' ? c.typing : (c.typing && c.typing.length ? c.typing : null);
    if (typing) bot.append(el('small', 'tg__last is-typing', c.kind === 'user' ? 'yozmoqda…' : `${typing.join(', ')} yozmoqda…`));
    else bot.append(el('small', 'tg__last', c.sub || (c.online ? 'onlayn' : '')));
    if (c.unread) bot.append(el('b', 'tg__unread', c.unread > 99 ? '99+' : String(c.unread)));
    info.append(top, bot);
    b.append(wrap, info);
    b.addEventListener('click', () => openChat(c.key));
    return b;
  }
  function renderList() {
    const list = $('tg-list');
    if (!list) return;
    const items = [];
    const g = st.group;
    if (!st.filter || "o'yin chati".includes(st.filter)) {
      items.push(chatItem({ key: GROUP, name: "O'yin chati", sub: g && g.last ? `${g.last.name}: ${g.last.text}` : 'Hamma uchun umumiy chat', time: g && g.last ? shortTime(g.last.t) : '' }));
    }
    st.chats.filter((c) => !st.filter || c.name.toLowerCase().includes(st.filter)).forEach((c) => {
      items.push(chatItem({ ...c, sub: lastText(c.last, c.kind !== 'user') || (c.kind !== 'user' ? `${c.members} a'zo` : ''), time: c.last ? shortTime(c.last.t) : '' }));
    });
    list.replaceChildren(...items);
  }

  // ---------------- Yozishma ----------------
  function openChat(key) {
    st.open = key;
    st.msgs = [];
    st.lastId = 0;
    st.readTo = 0;
    st.reacts = {};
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
          const list = d.messages.map((m) => ({ ...m, kind: 'text', group: true, game: true }));
          st.msgs.push(...list);
          st.lastId = d.messages[d.messages.length - 1].id;
          appendMessages(list, first);
        }
      } else {
        const d = await api(`/api/tg/chat/${encodeURIComponent(key)}?since=${st.lastId}`);
        if (st.open !== key) return;
        const peerChanged = !st.peer || st.peer.can_post !== d.peer.can_post || st.peer.joined !== d.peer.joined;
        st.peer = d.peer;
        setPeerHead();
        if (peerChanged && !first) renderComposer();
        const conv = isConv(key);
        const fresh = d.messages.filter((m) => !st.msgs.some((x) => x.id === m.id)).map((m) => ({ ...m, group: conv && d.peer.kind === 'group' }));
        if (fresh.length) {
          st.msgs.push(...fresh);
          st.lastId = Math.max(st.lastId, ...fresh.map((m) => m.id));
          appendMessages(fresh, first);
          const c = st.chats.find((x) => x.key === key);
          if (c) { c.unread = 0; c.last = st.msgs[st.msgs.length - 1]; renderList(); }
        }
        if (d.read_to !== st.readTo) { st.readTo = d.read_to; updateTicks(); }
        setReacts(d.reacts || {});
      }
      if (first && !st.msgs.length) showHello();
    } catch (err) {
      if (!handleAuthError(err) && first) window.alert(err.message);
    } finally {
      st.loadingChat = false;
    }
  }
  function peerStatus() {
    const p = st.peer;
    if (!p) return '';
    if (p.kind === 'user') return p.typing ? 'yozmoqda…' : (p.online ? 'onlayn' : "yaqinda bo'lgan");
    if (p.typing && p.typing.length) return `${p.typing.join(', ')} yozmoqda…`;
    return p.kind === 'channel' ? `${p.members} obunachi` : `${p.members} a'zo${p.online_n ? `, ${p.online_n} onlayn` : ''}`;
  }
  function setPeerHead() {
    const sub = $('tg-peer-sub');
    if (sub && st.peer) {
      const text = peerStatus();
      if (sub.textContent !== text) sub.textContent = text;
      sub.classList.toggle('is-online', Boolean(st.peer.online || (st.peer.typing && st.peer.typing.length !== 0 && st.peer.typing !== false)));
      sub.classList.toggle('is-typing', text.endsWith('yozmoqda…'));
    }
  }
  function renderChat() {
    const main = $('tg-main');
    main.replaceChildren();
    const isGame = st.open === GROUP;
    const c = st.chats.find((x) => x.key === st.open) || {};
    const head = el('header', 'tg__head');
    const back = btn('tg__back', icon('arrow-left'), 'Orqaga', closeChat);
    const av = isGame ? el('span', 'avatar tg__av tg__av--game', '🌍') : convAvatar(c);
    const info = el('div', 'tg__head-info');
    const sub = el('small', `tg__head-sub${c.online ? ' is-online' : ''}`, isGame ? `${st.group ? st.group.online : 0} kishi onlayn` : (c.kind === 'user' ? (c.online ? 'onlayn' : "yaqinda bo'lgan") : `${c.members || ''} a'zo`));
    sub.id = 'tg-peer-sub';
    info.append(el('strong', '', isGame ? "O'yin chati" : (c.name || '')), sub);
    head.append(back, av, info);
    if (isConv(st.open)) {
      info.classList.add('is-click');
      info.title = "Ma'lumot va a'zolar";
      info.addEventListener('click', openInfo);
      head.append(btn('tg__headbtn', icon('users'), "A'zolar", openInfo));
    } else if (!isGame) {
      head.append(btn('tg__headbtn tg__headbtn--call', '📞', "Qo'ng'iroq qilish", () => startCall(st.open, c.name, c.avatar)));
    }
    const msgs = el('div', 'tg__msgs');
    msgs.id = 'tg-msgs';
    const slot = el('div', 'tg__slot');
    slot.id = 'tg-slot';
    main.append(head, msgs, slot);
    renderComposer();
  }
  function renderComposer() {
    const slot = $('tg-slot');
    if (!slot) return;
    slot.replaceChildren();
    const isGame = st.open === GROUP;
    const conv = isConv(st.open);
    const c = st.chats.find((x) => x.key === st.open) || {};
    // Kanal: yozish huquqi bo'lmasa — obuna paneli
    const canPost = isGame || !conv || (st.peer ? st.peer.can_post : (c.kind === 'group' || ['owner', 'admin'].includes(c.role)));
    if (!canPost) {
      const bar = el('div', 'tg__readonly');
      const joined = st.peer ? st.peer.joined : true;
      bar.append(btn('tg__readonly-btn', joined ? "🔕 Obunadan chiqish" : "➕ Obuna bo'lish", '', () => {
        const id = st.open.slice(1);
        api(`/api/tg/group/${id}/${joined ? 'leave' : 'join'}`, { method: 'POST' }).then(() => {
          if (joined) { closeChat(); loadList(); } else { loadChat(false); loadList(); }
        }).catch(fail);
      }));
      slot.append(bar);
      return;
    }
    const comp = el('form', 'tg__composer');
    comp.id = 'tg-composer';
    const input = el('textarea', 'tg__input');
    input.rows = 1;
    input.placeholder = conv && c.kind === 'channel' ? 'Kanalga post yozing...' : 'Xabar yozing...';
    input.maxLength = isGame ? 200 : 1000;
    const sendBtn = el('button', 'tg__send');
    sendBtn.type = 'submit';
    sendBtn.setAttribute('aria-label', 'Yuborish');
    const setBtn = () => {
      const has = input.value.trim().length > 0;
      sendBtn.replaceChildren(icon(has || isGame ? 'send' : 'mic'));
      sendBtn.classList.toggle('is-mic', !has && !isGame);
      sendBtn.title = has || isGame ? 'Yuborish' : 'Ovozli xabar yozish';
    };
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = `${Math.min(input.scrollHeight, 140)}px`;
      setBtn();
      // "yozmoqda..." — har 3 soniyada bir marta xabar beramiz
      if (!isGame && input.value.trim() && Date.now() - st.typingAt > 3000) {
        st.typingAt = Date.now();
        api('/api/tg/typing', { method: 'POST', body: { to: st.open } }).catch(() => {});
      }
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); comp.requestSubmit(); }
    });
    comp.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) { if (!isGame) startRecording(); return; }
      input.value = '';
      input.style.height = 'auto';
      st.typingAt = 0;
      setBtn();
      sendText(text);
    });
    setBtn();
    if (isGame) comp.append(input, sendBtn);
    else {
      const attach = btn('tg__tool', icon('paperclip'), 'Rasm yuborish');
      const file = el('input');
      file.type = 'file';
      file.accept = 'image/*';
      file.hidden = true;
      attach.addEventListener('click', () => file.click());
      file.addEventListener('change', () => { if (file.files[0]) sendPhoto(file.files[0]); file.value = ''; });
      const stick = btn('tg__tool tg__tool--emoji', '😊', 'Stikerlar', (e) => { e.stopPropagation(); toggleStickers(comp); });
      const cam = btn('tg__tool', icon('video'), 'Dumaloq video yozish', startVideo);
      comp.append(attach, file, input, stick, cam, sendBtn);
    }
    slot.append(comp);
    input.focus();
  }
  function showHello() {
    const box = $('tg-msgs');
    if (!box || box.querySelector('.tg__msg')) return;
    const h = el('div', 'tg__hello');
    h.append(el('span', '', '👋'), el('strong', '', "Hali xabar yo'q"), el('small', '', st.open === GROUP ? "O'yindagi hamma ko'radi — birinchi bo'lib yozing!" : 'Salom deb yozing, stiker tashlang yoki mikrofonni bosib ovozli xabar yuboring'));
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
  // ---------------- Stikerlar ----------------
  function stickerEmoji(text) { const p = String(text || '').split(':'); return p[p.length - 1] || '🎨'; }
  function stickerEl(text) {
    const p = String(text || '').split(':');
    const s = el('span', `tg__sticker${p[0] === 'a' ? ` is-${p[1]}` : ''}`, stickerEmoji(text));
    return s;
  }
  function toggleStickers(comp) {
    const old = $('tg-stickers');
    if (old) { old.remove(); return; }
    const panel = el('div', 'tg__stickers');
    panel.id = 'tg-stickers';
    const tabs = el('div', 'tg__stabs');
    const grid = el('div', 'tg__sgrid');
    let tab = 's';
    const draw = () => {
      tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('is-on', b.dataset.t === tab));
      grid.replaceChildren(...STICKERS.map((e, i) => {
        const code = tab === 's' ? `s:${e}` : `a:${ANIMS[i % ANIMS.length]}:${e}`;
        const b = btn('tg__sbtn', stickerEl(code), 'Yuborish', () => { panel.remove(); sendSticker(code); });
        return b;
      }));
    };
    [['s', 'Stikerlar'], ['a', '✨ Animatsion (GIF)']].forEach(([t, label]) => {
      const b = btn('tg__stab', label, '', () => { tab = t; draw(); });
      b.dataset.t = t;
      tabs.append(b);
    });
    panel.append(tabs, grid, el('small', 'tg__shint', "📎 orqali o'zingizning GIF rasmingizni ham yuborishingiz mumkin"));
    panel.addEventListener('click', (e) => e.stopPropagation());
    comp.before(panel);
    draw();
    setTimeout(() => document.addEventListener('click', function off() { panel.remove(); document.removeEventListener('click', off); }), 0);
  }
  async function sendSticker(code) {
    const key = st.open;
    try {
      const d = await api('/api/tg/send', { method: 'POST', body: { to: key, kind: 'sticker', text: code } });
      pushMine(d.message, key);
    } catch (err) { fail(err); }
  }

  // ---------------- Reaksiyalar ----------------
  function reactsEl(m) {
    const box = el('div', 'tg__reacts');
    box.dataset.mid = `${scopeOf(m)}${m.id}`;
    fillReacts(box, m);
    return box;
  }
  function fillReacts(box, m) {
    const r = st.reacts[String(m.id)] || {};
    box.replaceChildren(...Object.entries(r).map(([e, [n, mine]]) => btn(`tg__react${mine ? ' is-mine' : ''}`, `${e} ${n}`, '', (ev) => { ev.stopPropagation(); react(m, e); })));
    box.hidden = !box.childElementCount;
  }
  function setReacts(map) {
    const sig = JSON.stringify(map);
    if (sig === st.reactSig) return;
    st.reactSig = sig;
    st.reacts = map;
    st.msgs.forEach((m) => {
      const box = document.querySelector(`#tg-msgs .tg__reacts[data-mid="${scopeOf(m)}${m.id}"]`);
      if (box) fillReacts(box, m);
    });
  }
  async function react(m, emoji) {
    try {
      const d = await api('/api/tg/react', { method: 'POST', body: { scope: scopeOf(m), id: m.id, emoji } });
      const next = { ...st.reacts };
      if (d.reacts[String(m.id)]) next[String(m.id)] = d.reacts[String(m.id)]; else delete next[String(m.id)];
      st.reactSig = '';
      setReacts(next);
    } catch (err) { fail(err); }
  }
  function msgMenu(e, m, row) {
    e.preventDefault();
    document.querySelector('.tg__menu')?.remove();
    const menu = el('div', 'tg__menu');
    const bar = el('div', 'tg__menu-reacts');
    REACTIONS.forEach((r) => bar.append(btn('tg__menu-r', r, '', () => { menu.remove(); react(m, r); })));
    menu.append(bar);
    const canDel = m.me || (m.from_key && st.peer && ['owner', 'admin'].includes(st.peer.role));
    if (m.kind === 'text') menu.append(btn('tg__menu-item', '📋 Nusxa olish', '', () => { menu.remove(); navigator.clipboard?.writeText(m.text).catch(() => {}); }));
    if (!m.me && m.kind === 'text' && m.text && window.Oyin.sx) menu.append(btn('tg__menu-item', '🚩 Shikoyat qilish', '', () => { menu.remove(); window.Oyin.sx.report(m.from_key ? 'tg' : 'pm', m.id); }));
    if (canDel) {
      menu.append(btn('tg__menu-item is-danger', "🗑️ O'chirish", '', () => {
        menu.remove();
        if (!window.confirm("Bu xabarni o'chirasizmi?")) return;
        api(`/api/tg/delete/${m.id}${m.from_key ? '?s=g' : ''}`, { method: 'POST' }).then(() => {
          row.remove();
          st.msgs = st.msgs.filter((x) => x.id !== m.id);
        }).catch(fail);
      }));
    }
    document.body.append(menu);
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    menu.style.left = `${Math.max(8, Math.min(e.clientX, window.innerWidth - w - 8))}px`;
    menu.style.top = `${Math.max(8, Math.min(e.clientY, window.innerHeight - h - 8))}px`;
    setTimeout(() => document.addEventListener('click', function off() { menu.remove(); document.removeEventListener('click', off); }), 0);
  }

  function messageEl(m) {
    if (m.kind === 'service') return el('div', 'tg__service', m.text);
    const cls = { video: ' tg__msg--video', photo: ' tg__msg--photo', sticker: ' tg__msg--sticker', call: ' tg__msg--call' }[m.kind] || '';
    const row = el('div', `tg__msg${m.me ? ' is-me' : ''}${cls}`);
    row.dataset.id = m.id;
    if (m.group && !m.me) row.append(avatarEl(m.name, m.avatar, 'avatar tg__mav'));
    const b = el('div', 'tg__bubble');
    if (m.group && !m.me && m.kind !== 'sticker') {
      const n = el('b', 'tg__name', m.name);
      if (m.color) n.style.color = m.color;
      b.append(n);
    }
    if (m.kind === 'voice') b.append(voiceEl(m));
    else if (m.kind === 'photo') b.append(photoEl(m));
    else if (m.kind === 'video') b.append(roundEl(m));
    else if (m.kind === 'sticker') b.append(stickerEl(m.text));
    else if (m.kind === 'call') b.append(el('span', 'tg__text tg__calltext', m.text));
    else b.append(linkify(m.text));
    if (!m.game) b.append(reactsEl(m));
    const meta = el('span', 'tg__meta', hm(m.t));
    if (m.me && !m.from_key && !m.game) meta.append(ticks(m));
    b.append(meta);
    if (!m.game) {
      b.addEventListener('contextmenu', (e) => msgMenu(e, m, row));
      b.addEventListener('dblclick', (e) => { if (!e.target.closest('a,button,video')) react(m, '❤️'); });
      b.title = "O'ng tugma — reaksiya va boshqalar · 2 marta bosish — ❤️";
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
        audio = new Audio(fileUrl(m));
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
      pushMine(d.message, key);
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
      pushMine(d.message, to);
    } catch (err) { fail(err); }
  }

  // ---------------- Rasm ----------------
  function photoEl(m) {
    const img = el('img', 'tg__photo');
    img.src = m.local || fileUrl(m);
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
    if (msg.from_key && st.peer && st.peer.kind === 'group') msg.group = true;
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
    v.src = m.local || fileUrl(m);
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

  // ---------------- Oyna (dialog) ----------------
  function modal(title, build) {
    document.querySelector('.tg__modal-back')?.remove();
    const back = el('div', 'tg__modal-back');
    const box = el('div', 'tg__modal');
    const head = el('div', 'tg__modal-head');
    head.append(el('strong', '', title), btn('tg__modal-x', '✕', 'Yopish', () => back.remove()));
    const body = el('div', 'tg__modal-body');
    box.append(head, body);
    back.append(box);
    back.addEventListener('click', (e) => { if (e.target === back) back.remove(); });
    document.body.append(back);
    build(body, () => back.remove());
    return back;
  }

  // ---------------- "+" menyusi: guruh, kanal, kanallar ro'yxati ----------------
  function newMenu(anchor) {
    document.querySelector('.tg__menu')?.remove();
    const menu = el('div', 'tg__menu');
    menu.append(btn('tg__menu-item', '👥 Yangi guruh', '', () => { menu.remove(); createDialog('group'); }));
    if (st.canChannel) menu.append(btn('tg__menu-item', '📢 Yangi kanal', '', () => { menu.remove(); createDialog('channel'); }));
    menu.append(btn('tg__menu-item', '🔎 Kanallar', '', () => { menu.remove(); channelsDialog(); }));
    document.body.append(menu);
    const r = anchor.getBoundingClientRect();
    menu.style.left = `${Math.min(r.left, window.innerWidth - menu.offsetWidth - 8)}px`;
    menu.style.top = `${r.bottom + 6}px`;
    setTimeout(() => document.addEventListener('click', function off() { menu.remove(); document.removeEventListener('click', off); }), 0);
  }
  function peoplePicker(list, picked) {
    const box = el('div', 'tg__pick');
    list.forEach((p) => {
      const row = el('label', 'tg__pick-row');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.checked = picked.has(p.key);
      cb.addEventListener('change', () => { if (cb.checked) picked.add(p.key); else picked.delete(p.key); });
      row.append(cb, avatarEl(p.name, p.avatar, 'avatar tg__pick-av'), el('span', '', p.name));
      box.append(row);
    });
    return box;
  }
  function createDialog(kind) {
    const EMO = kind === 'channel' ? ['📢', '📚', '🏆', '🎮', '⭐'] : ['👥', '🎮', '⚽', '📚', '💻', '🚗', '🏆', '🎵', '🔥', '⭐'];
    modal(kind === 'channel' ? '📢 Yangi kanal' : '👥 Yangi guruh', (body, close) => {
      let emoji = EMO[0];
      const name = el('input', 'tg__field');
      name.placeholder = kind === 'channel' ? 'Kanal nomi (masalan: Maktab yangiliklari)' : 'Guruh nomi (masalan: 7-A sinf)';
      name.maxLength = 40;
      const emos = el('div', 'tg__emos');
      const drawEmo = () => emos.replaceChildren(...EMO.map((e) => btn(`tg__emo${e === emoji ? ' is-on' : ''}`, e, '', () => { emoji = e; drawEmo(); })));
      drawEmo();
      const about = el('input', 'tg__field');
      about.placeholder = 'Tavsif (ixtiyoriy)';
      about.maxLength = 200;
      body.append(name, emos, about);
      const picked = new Set();
      if (kind === 'group') {
        body.append(el('small', 'tg__modal-note', "A'zolarni tanlang:"));
        const people = st.chats.filter((c) => c.kind === 'user');
        body.append(peoplePicker(people, picked));
      } else body.append(el('small', 'tg__modal-note', "Kanalga hamma avtomatik obuna bo'ladi. Unga faqat siz yozasiz."));
      const go = btn('btn btn--primary btn--block', kind === 'channel' ? 'Kanal ochish' : 'Guruh yaratish', '', async () => {
        try {
          const d = await api('/api/tg/group/create', { method: 'POST', body: { kind, title: name.value, emoji, about: about.value, members: [...picked] } });
          close();
          await loadList();
          openChat(d.key);
        } catch (err) { fail(err); }
      });
      body.append(go);
      name.focus();
    });
  }
  function channelsDialog() {
    modal('🔎 Kanallar', async (body) => {
      body.append(el('small', 'tg__modal-note', 'Yuklanmoqda…'));
      try {
        const d = await api('/api/tg/channels');
        body.replaceChildren();
        if (!d.channels.length) body.append(el('p', 'tg__modal-note', "Hali kanal yo'q. Owner yoki admin ochishi mumkin."));
        d.channels.forEach((c) => {
          const row = el('div', 'tg__pick-row');
          row.append(el('span', 'avatar tg__pick-av tg__av--channel', c.emoji || '📢'));
          const info = el('span', 'tg__info');
          info.append(el('strong', '', c.name), el('small', 'tg__last', `${c.members} obunachi${c.about ? ` · ${c.about}` : ''}`));
          row.append(info, btn(`btn ${c.joined ? 'btn--ghost' : 'btn--primary'} btn--sm`, c.joined ? 'Ochish' : "Obuna bo'lish", '', async () => {
            try {
              if (!c.joined) await api(`/api/tg/group/${c.key.slice(1)}/join`, { method: 'POST' });
              document.querySelector('.tg__modal-back')?.remove();
              await loadList();
              openChat(c.key);
            } catch (err) { fail(err); }
          }));
          body.append(row);
        });
      } catch (err) { fail(err); }
    });
  }
  // Guruh/kanal ma'lumoti: a'zolar, qo'shish, chiqish, o'chirish
  function openInfo() {
    const id = st.open.slice(1);
    modal('Ma\'lumot', async (body, close) => {
      try {
        const d = await api(`/api/tg/group/${id}/members`);
        body.replaceChildren();
        const head = el('div', 'tg__info-head');
        const c = st.chats.find((x) => x.key === st.open) || {};
        head.append(convAvatar({ ...c, kind: d.kind }, 'avatar tg__av tg__av--big'), el('strong', '', d.title),
          el('small', '', d.kind === 'channel' ? `${d.members.length} obunachi` : `${d.members.length} a'zo`));
        if (d.about) head.append(el('p', 'tg__modal-note', d.about));
        body.append(head);
        if (d.can_add && d.others.length) {
          const picked = new Set();
          const det = el('details', 'tg__add');
          det.append(el('summary', '', "➕ A'zo qo'shish"), peoplePicker(d.others, picked),
            btn('btn btn--primary btn--sm', "Qo'shish", '', async () => {
              try {
                for (const k of picked) await api(`/api/tg/group/${id}/add`, { method: 'POST', body: { key: k } });
                close();
                loadChat(false);
                loadList();
              } catch (err) { fail(err); }
            }));
          body.append(det);
        }
        const list = el('div', 'tg__pick');
        d.members.forEach((m) => {
          const row = el('div', 'tg__pick-row');
          const wrap = el('span', 'tg__av-wrap');
          wrap.append(avatarEl(m.name, m.avatar, 'avatar tg__pick-av'));
          if (m.online) wrap.append(el('i', 'tg__dot'));
          row.append(wrap, el('span', '', m.name));
          if (m.role !== 'member') row.append(el('small', 'tg__role', m.role === 'owner' ? 'egasi' : 'admin'));
          else if (d.role === 'owner' && d.kind === 'group') {
            row.append(btn('tg__role tg__role--x', 'chiqarish', '', async () => {
              try { await api(`/api/tg/group/${id}/remove`, { method: 'POST', body: { key: m.key } }); row.remove(); } catch (err) { fail(err); }
            }));
          }
          list.append(row);
        });
        body.append(list);
        const acts = el('div', 'tg__modal-acts');
        if (d.role === 'owner') {
          acts.append(btn('btn btn--danger btn--sm', d.kind === 'channel' ? "Kanalni o'chirish" : "Guruhni o'chirish", '', async () => {
            if (!window.confirm("Rostdan o'chirasizmi? Hamma xabarlar o'chadi.")) return;
            try { await api(`/api/tg/group/${id}/delete`, { method: 'POST' }); close(); closeChat(); loadList(); } catch (err) { fail(err); }
          }));
        } else {
          acts.append(btn('btn btn--ghost btn--sm', d.kind === 'channel' ? 'Obunadan chiqish' : 'Guruhdan chiqish', '', async () => {
            try { await api(`/api/tg/group/${id}/leave`, { method: 'POST' }); close(); closeChat(); loadList(); } catch (err) { fail(err); }
          }));
        }
        body.append(acts);
      } catch (err) { fail(err); }
    });
  }

  // ---------------- Ovozli qo'ng'iroq (WebRTC) ----------------
  const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];
  const call = { id: null, pc: null, stream: null, ui: null, audio: null, timer: null, ring: null, muted: false, shownIncoming: null, state: null };
  function waitIce(pc) {
    return new Promise((resolve) => {
      if (pc.iceGatheringState === 'complete') { resolve(); return; }
      const done = () => { if (pc.iceGatheringState === 'complete') { pc.removeEventListener('icegatheringstatechange', done); resolve(); } };
      pc.addEventListener('icegatheringstatechange', done);
      setTimeout(resolve, 2500);
    });
  }
  function ringTone(on) {
    clearInterval(call.ring);
    call.ring = null;
    if (!on) return;
    const beep = () => {
      try {
        const ac = call.ac || (call.ac = new (window.AudioContext || window.webkitAudioContext)());
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.frequency.value = 440;
        g.gain.setValueAtTime(0.08, ac.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.9);
        o.connect(g).connect(ac.destination);
        o.start();
        o.stop(ac.currentTime + 0.9);
      } catch { /* ovoz yo'q */ }
    };
    beep();
    call.ring = setInterval(beep, 2000);
  }
  function callUi(name, avatar, status, buttons) {
    if (!call.ui) {
      call.ui = el('div', 'tg__call');
      document.body.append(call.ui);
    }
    const ui = call.ui;
    ui.replaceChildren();
    const av = avatarEl(name, avatar, 'avatar tg__call-av');
    const st2 = el('small', 'tg__call-status', status);
    st2.id = 'tg-call-status';
    const row = el('div', 'tg__call-btns');
    buttons.forEach((b) => row.append(b));
    ui.append(av, el('strong', '', name), st2, row);
  }
  function endUi(text) {
    ringTone(false);
    clearInterval(call.timer);
    if (call.ui) {
      const s = $('tg-call-status');
      if (s && text) s.textContent = text;
      const ui = call.ui;
      call.ui = null;
      setTimeout(() => ui.remove(), text ? 1500 : 0);
    }
  }
  function cleanupCall(text) {
    try { call.pc?.close(); } catch { /* yopilgan */ }
    call.stream?.getTracks().forEach((t) => t.stop());
    call.audio?.remove();
    Object.assign(call, { id: null, pc: null, stream: null, audio: null, muted: false, state: null });
    endUi(text);
  }
  function makePc() {
    const pc = new RTCPeerConnection({ iceServers: ICE });
    pc.addEventListener('track', (e) => {
      if (!call.audio) {
        call.audio = el('audio');
        call.audio.autoplay = true;
        document.body.append(call.audio);
      }
      call.audio.srcObject = e.streams[0];
      call.audio.play().catch(() => {});
    });
    pc.addEventListener('connectionstatechange', () => {
      if (pc.connectionState === 'failed') {
        if (call.id) api(`/api/tg/call/${call.id}/end`, { method: 'POST' }).catch(() => {});
        cleanupCall("Ulanib bo'lmadi (internet tarmog'i ruxsat bermadi)");
      }
    });
    return pc;
  }
  function activeButtons() {
    const mute = btn('tg__cbtn', '🎤', "Mikrofonni o'chirish", () => {
      call.muted = !call.muted;
      call.stream?.getAudioTracks().forEach((t) => { t.enabled = !call.muted; });
      mute.textContent = call.muted ? '🔇' : '🎤';
      mute.classList.toggle('is-off', call.muted);
    });
    return [mute, btn('tg__cbtn tg__cbtn--end', '📞', 'Tugatish', hangUp)];
  }
  function startTimer(since) {
    clearInterval(call.timer);
    const t0 = since ? since * 1000 : Date.now();
    call.timer = setInterval(() => { const s = $('tg-call-status'); if (s) s.textContent = mmss((Date.now() - t0) / 1000); }, 500);
  }
  async function startCall(to, name, avatar) {
    if (call.id || call.pc) return;
    if (!window.RTCPeerConnection) { window.alert("Brauzeringiz qo'ng'iroqni qo'llamaydi"); return; }
    try {
      call.stream = await getMedia(false);
    } catch (err) { window.alert(mediaError(err, false)); return; }
    call.pc = makePc();
    call.stream.getTracks().forEach((t) => call.pc.addTrack(t, call.stream));
    callUi(name, avatar, "Qo'ng'iroq qilinmoqda…", [btn('tg__cbtn tg__cbtn--end', '📞', 'Bekor qilish', hangUp)]);
    ringTone(true);
    try {
      const offer = await call.pc.createOffer();
      await call.pc.setLocalDescription(offer);
      await waitIce(call.pc);
      const d = await api('/api/tg/call/start', { method: 'POST', body: { to, offer: call.pc.localDescription.sdp } });
      call.id = d.call.id;
      call.state = 'ring';
    } catch (err) { cleanupCall(''); fail(err); }
  }
  async function acceptCall(c) {
    ringTone(false);
    try {
      call.stream = await getMedia(false);
    } catch (err) {
      window.alert(mediaError(err, false));
      api(`/api/tg/call/${c.id}/end`, { method: 'POST' }).catch(() => {});
      cleanupCall('');
      return;
    }
    call.id = c.id;
    call.pc = makePc();
    call.stream.getTracks().forEach((t) => call.pc.addTrack(t, call.stream));
    callUi(c.name, c.avatar, 'Ulanmoqda…', activeButtons());
    try {
      await call.pc.setRemoteDescription({ type: 'offer', sdp: c.offer });
      const answer = await call.pc.createAnswer();
      await call.pc.setLocalDescription(answer);
      await waitIce(call.pc);
      const d = await api(`/api/tg/call/${c.id}/answer`, { method: 'POST', body: { answer: call.pc.localDescription.sdp } });
      call.state = 'active';
      startTimer(d.call.since);
    } catch (err) { cleanupCall(''); fail(err); }
  }
  function hangUp() {
    const id = call.id;
    if (id) api(`/api/tg/call/${id}/end`, { method: 'POST' }).catch(() => {});
    cleanupCall("Qo'ng'iroq tugadi");
  }
  // Har so'rovda kelgan qo'ng'iroq holati
  async function onCall(c) {
    if (!c) return;
    if (c.state === 'ring' && !c.outgoing && !call.id && !call.pc && call.shownIncoming !== c.id) {
      call.shownIncoming = c.id;
      call.incoming = c;
      callUi(c.name, c.avatar, "📞 Sizga qo'ng'iroq qilyapti…", [
        btn('tg__cbtn tg__cbtn--end', '📞', 'Rad etish', () => { api(`/api/tg/call/${c.id}/end`, { method: 'POST' }).catch(() => {}); endUi(''); }),
        btn('tg__cbtn tg__cbtn--ok', '📞', 'Javob berish', () => acceptCall(c)),
      ]);
      ringTone(true);
      return;
    }
    if (c.state === 'ended') {
      if (call.id === c.id) {
        cleanupCall({ declined: 'Rad etildi', missed: 'Javob bermadi', hangup: "Qo'ng'iroq tugadi", cancel: 'Bekor qilindi' }[c.reason] || "Qo'ng'iroq tugadi");
      } else if (call.shownIncoming === c.id && call.ui && !call.pc) endUi("O'tkazib yuborilgan qo'ng'iroq");
      return;
    }
    if (c.state === 'active' && c.outgoing && call.id === c.id && call.state === 'ring' && c.answer) {
      call.state = 'active';
      ringTone(false);
      try {
        await call.pc.setRemoteDescription({ type: 'answer', sdp: c.answer });
        callUi(c.name, c.avatar, '0:00', activeButtons());
        startTimer(c.since);
      } catch { hangUp(); }
    }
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
