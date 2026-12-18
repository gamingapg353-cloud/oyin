// Jonli efir (Video/YouTube ichida: WebRTC kamera/ekran + OBS LiveKit, fonda uzilmaydi) va Kalendar
(() => {
  const Oyin = window.Oyin;
  const { api, el, icon, avatarEl, viewLoaders, MONTHS } = Oyin;
  const { fail, btn, ago, input, modal, toast } = Oyin.sx;
  const $ = (id) => document.getElementById(id);
  const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];
  function waitIce(pc) {
    return new Promise((resolve) => {
      if (pc.iceGatheringState === 'complete') { resolve(); return; }
      const done = () => { if (pc.iceGatheringState === 'complete') { pc.removeEventListener('icegatheringstatechange', done); resolve(); } };
      pc.addEventListener('icegatheringstatechange', done);
      setTimeout(resolve, 2500);
    });
  }

  // Rasmni 16:9 (960x540) JPEG prevyuga kichraytirish
  function resizeThumb(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const w = 960;
        const h = 540;
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const sw = w / scale;
        const sh = h / scale;
        const sx = (img.naturalWidth - sw) / 2;
        const sy = (img.naturalHeight - sh) / 2;
        c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
        c.toBlob((b) => (b ? resolve(b) : reject(new Error("Prevyu tayyorlab bo'lmadi"))), 'image/jpeg', 0.85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Rasmni o'qib bo'lmadi")); };
      img.src = url;
    });
  }
  Oyin.resizeVideoThumb = resizeThumb;

  // =====================================================================
  //  Jonli efir (fonda uzilmaydigan WebRTC + OBS LiveKit)
  // =====================================================================
  const lv = {
    // Hozir ko'rilayotgan efir sahifasi
    viewSid: null, viewRole: null, viewMode: null,
    viewTimer: 0, pc: null, room: null, audioEl: null,
    after: 0, n: 0, applied: 0, badAt: 0, joinedAt: 0,
    // Hostning faol efiri (boshqa bo'limga o'tsa ham UZILMAYDI!)
    hostSid: null, hostMode: null, hostTitle: '', hostTimer: 0,
    pcs: {}, cam: null, screen: null, hostMsgs: [], hostAfter: 0, hostViewers: 0,
    hostUi: null, // { video, status, eye, chat } — sahifaga qaytganda qayta ulanadi
    dock: null,
  };

  let lkPromise = null;
  function loadLiveKit() {
    if (window.LivekitClient) return Promise.resolve(window.LivekitClient);
    if (!lkPromise) {
      lkPromise = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = '/static/vendor/livekit-client.umd.min.js';
        s.onload = () => (window.LivekitClient ? resolve(window.LivekitClient) : reject(new Error('LiveKit SDK yuklanmadi')));
        s.onerror = () => reject(new Error('LiveKit SDK yuklanmadi'));
        document.head.append(s);
      });
    }
    return lkPromise;
  }
  function copyText(text, label) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(`${label} nusxalandi ✓`)).catch(() => toast("Nusxalab bo'lmadi"));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.append(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast(`${label} nusxalandi ✓`);
    }
  }

  // Host boshqa bo'limda yurganda pastda suzib turadigan mini-panel (efir uzilmaganini ko'rsatadi)
  function updateDock() {
    const onLivePage = lv.hostSid && window.location.hash === `#live/${lv.hostSid}`;
    if (!lv.hostSid || onLivePage) {
      if (lv.dock) { lv.dock.remove(); lv.dock = null; }
      return;
    }
    if (!lv.dock) {
      const d = el('div', 'lv-dock');
      const dot = el('span', 'lv-dock__dot', '● LIVE');
      const txt = el('strong', 'lv-dock__title', '');
      const back = btn('btn btn--primary btn--sm', '📺 Efirga qaytish', () => { window.location.hash = `live/${lv.hostSid}`; });
      const end = btn('btn btn--danger btn--sm', '⏹ Tugatish', () => {
        if (window.confirm('Jonli efirni tugatasizmi?')) stopHost(true);
      });
      d.append(dot, txt, back, end);
      document.body.append(d);
      lv.dock = d;
    }
    lv.dock.querySelector('.lv-dock__title').textContent = `${lv.hostTitle || 'Jonli efir'} · 👁 ${lv.hostViewers}`;
  }

  // Faqat ko'rish (tomoshabin yoki OBS preview) ulanishini yopadi — host efirini O'CHIRMAYDI!
  function detachView() {
    clearInterval(lv.viewTimer);
    lv.viewTimer = 0;
    lv.pc?.close();
    lv.pc = null;
    if (lv.room) { try { lv.room.disconnect(); } catch { /* */ } lv.room = null; }
    if (lv.audioEl) { lv.audioEl.remove(); lv.audioEl = null; }
    if (lv.viewSid && lv.viewRole === 'viewer') {
      api(`/api/live/${lv.viewSid}/leave`, { method: 'POST' }).catch(() => {});
    }
    lv.hostUi = null;
    lv.viewSid = lv.viewRole = lv.viewMode = null;
    updateDock();
  }

  // Host efirini BUTUNLAY to'xtatish (faqat "Efirni tugatish" bosilganda!)
  function stopHost(sendStop = true) {
    const sid = lv.hostSid;
    clearInterval(lv.hostTimer);
    lv.hostTimer = 0;
    Object.values(lv.pcs).forEach((p) => p.pc.close());
    lv.pcs = {};
    [lv.cam, lv.screen].forEach((s) => s?.getTracks().forEach((t) => t.stop()));
    lv.cam = lv.screen = null;
    lv.hostMsgs = [];
    lv.hostAfter = 0;
    lv.hostViewers = 0;
    lv.hostSid = lv.hostMode = null;
    lv.hostTitle = '';
    if (lv.viewSid === sid) detachView();
    if (sid && sendStop) api(`/api/live/${sid}/stop`, { method: 'POST' }).catch(() => {});
    updateDock();
    liveBadge();
    if (window.location.hash === `#live/${sid}` || window.location.hash === '#video') {
      window.location.hash = 'video';
      viewLoaders.video?.();
    }
  }

  window.addEventListener('hashchange', () => {
    if (lv.viewSid && window.location.hash !== `#live/${lv.viewSid}`) detachView();
    else updateDock();
  });
  window.addEventListener('beforeunload', () => {
    // OBS efiri brauzer yopilsa ham davom etadi; faqat WebRTC (kamera) tab yopilsa to'xtaydi
    if (lv.hostSid && lv.hostMode !== 'obs') navigator.sendBeacon?.(`/api/live/${lv.hostSid}/stop`);
  });

  async function liveBadge() {
    try {
      const { streams } = await api('/api/live');
      const b = $('live-nav-badge');
      if (b) b.hidden = !streams.length;
      // Agar sahifa qayta yuklanganda OBS efirim hali faol bo'lsa — dock'da ko'rsatamiz
      const myObs = streams.find((s) => s.mine && s.mode === 'obs');
      if (myObs && !lv.hostSid) {
        lv.hostSid = myObs.id;
        lv.hostMode = 'obs';
        lv.hostTitle = myObs.title;
        lv.hostViewers = myObs.viewers;
        updateDock();
      } else if (lv.hostMode === 'obs' && lv.hostSid && !streams.some((s) => s.id === lv.hostSid)) {
        lv.hostSid = lv.hostMode = null;
        lv.hostTitle = '';
        updateDock();
      }
    } catch { /* */ }
  }
  liveBadge();
  setInterval(liveBadge, 20000);

  function renderObsCreds(box, cfg) {
    box.replaceChildren();
    const hasWhip = Boolean(cfg.whip);
    const hasRtmp = Boolean(cfg.rtmp);
    let proto = hasWhip ? 'whip' : 'rtmp';
    const tabs = el('div', 'lv-obs__tabs');
    const body = el('div', 'lv-obs__fields');
    const guide = el('p', 'sx-muted lv-obs__guide');

    function draw() {
      const cur = proto === 'whip' ? cfg.whip : cfg.rtmp;
      body.replaceChildren();
      const row = (label, value, secret) => {
        const r = el('div', 'lv-obs__row');
        r.append(el('small', 'sx-muted', label));
        const grp = el('div', 'sx-row');
        const inp = el('input', 'sx-in');
        inp.readOnly = true;
        inp.type = secret ? 'password' : 'text';
        inp.value = value;
        inp.addEventListener('focus', () => inp.select());
        grp.append(inp);
        if (secret) {
          const eyeBtn = btn('btn btn--ghost', '👁', () => {
            inp.type = inp.type === 'password' ? 'text' : 'password';
            eyeBtn.textContent = inp.type === 'password' ? '👁' : '🙈';
          }, "Kodni ko'rsatish");
          grp.append(eyeBtn);
        }
        grp.append(btn('btn btn--ghost', 'Nusxalash', () => copyText(value, label)));
        r.append(grp);
        return r;
      };
      body.append(
        row('Server URL', cur.url, false),
        row(proto === 'whip' ? 'Bearer Token (Efir kodi)' : 'Stream Key (Efir kodi)', cur.key, true),
      );
      guide.textContent = proto === 'whip'
        ? "OBS Studio → Settings → Stream → Service: WHIP → Server va Bearer Token ni qo'ying → OK → Start Streaming (eng tez: 0.5s)."
        : "OBS Studio → Settings → Stream → Service: Custom... → Server va Stream Key ni qo'ying → OK → Start Streaming.";
      tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('is-on', b.dataset.p === proto));
    }

    if (hasWhip) {
      const b = btn('lv-btn', '⚡ WHIP (tavsiya — tez)', () => { proto = 'whip'; draw(); });
      b.dataset.p = 'whip';
      tabs.append(b);
    }
    if (hasRtmp) {
      const b = btn('lv-btn', '📡 RTMP (klassik OBS)', () => { proto = 'rtmp'; draw(); });
      b.dataset.p = 'rtmp';
      tabs.append(b);
    }
    box.append(tabs, body, guide);
    draw();
  }

  // Video ("YouTube") bo'limidagi "Video yuklash -> Jonli efir" oynasi
  async function openLiveModal() {
    let d;
    try { d = await api('/api/live'); } catch (err) { fail(err); return; }
    if (!d.can_host) { toast('Jonli efirni faqat ustoz yoki admin boshlay oladi'); return; }
    const back = el('div', 'vt-modal');
    const box = el('form', 'vt-modal__box');
    const close = () => back.remove();
    back.addEventListener('click', (e) => { if (e.target === back) close(); });

    let mode = d.obs_ready ? 'obs' : 'webrtc';
    let thumbFile = null;

    const title = el('input', 'input');
    title.placeholder = 'Jonli efir mavzusi (masalan: Yangi dars)';
    title.maxLength = 80;

    // Prevyu tanlash
    const thumbWrap = el('div', 'vt-thumb-pick');
    const thumbLabel = el('label', 'vt-drop vt-drop--sm');
    const thumbInp = el('input');
    thumbInp.type = 'file';
    thumbInp.accept = 'image/jpeg,image/png,image/webp';
    const thumbTxt = el('span', null, '🖼️ Prevyu rasmi tanlash (ixtiyoriy)');
    thumbLabel.append(thumbInp, thumbTxt);
    const thumbPrev = el('div', 'vt-thumb-pick__prev');
    thumbPrev.hidden = true;
    const thumbImg = el('img');
    const thumbDel = btn('vt-thumb-pick__del', '✕', () => {
      thumbFile = null;
      thumbInp.value = '';
      thumbPrev.hidden = true;
      thumbLabel.hidden = false;
    }, "Prevyuni o'chirish");
    thumbPrev.append(thumbImg, thumbDel);
    thumbInp.addEventListener('change', () => {
      const f = thumbInp.files[0];
      if (!f) return;
      thumbFile = f;
      thumbImg.src = URL.createObjectURL(f);
      thumbPrev.hidden = false;
      thumbLabel.hidden = true;
    });
    thumbWrap.append(thumbLabel, thumbPrev);

    // Rejim tanlash: OBS yoki Kamera/Ekran
    const modes = el('div', 'vt-tabs');
    const bCam = btn(`vt-chip${mode === 'webrtc' ? ' is-on' : ''}`, '📷 Kamera / Ekran', () => setMode('webrtc'));
    const bObs = btn(`vt-chip${mode === 'obs' ? ' is-on' : ''}`, '🎬 OBS Studio', () => setMode('obs'));
    if (d.obs_ready) modes.append(bObs, bCam);
    else modes.append(bCam);

    const obsBox = el('div', 'lv-obs lv-obs--compact');
    obsBox.hidden = mode !== 'obs';

    async function loadObsCfg() {
      if (!d.obs_ready || obsBox.dataset.loaded) return;
      obsBox.textContent = 'OBS kodlari yuklanmoqda…';
      try {
        const cfg = await api('/api/live/obs/config');
        obsBox.dataset.loaded = '1';
        renderObsCreds(obsBox, cfg);
      } catch (err) { obsBox.textContent = err.message || 'Xatolik'; }
    }
    function setMode(m) {
      mode = m;
      bCam.classList.toggle('is-on', m === 'webrtc');
      bObs.classList.toggle('is-on', m === 'obs');
      obsBox.hidden = m !== 'obs';
      if (m === 'obs') loadObsCfg();
    }
    if (mode === 'obs') loadObsCfg();

    const msg = el('p', 'vt-modal__msg');
    const send = btn('btn btn--danger', '🔴 Efirni boshlash');
    send.type = 'submit';
    const row = el('div', 'vt-modal__row');
    row.append(btn('btn btn--ghost', 'Bekor qilish', close), send);

    box.append(el('h3', null, '🔴 Jonli efir boshlash'), modes, title, thumbWrap, obsBox, msg, row);

    box.addEventListener('submit', async (e) => {
      e.preventDefault();
      msg.textContent = '';
      if (mode === 'webrtc' && !navigator.mediaDevices?.getUserMedia) {
        msg.textContent = "Brauzer kamerani qo'llamaydi";
        return;
      }
      send.disabled = true;
      send.textContent = 'Boshlanmoqda…';
      try {
        if (lv.hostSid) stopHost(true);
        const fd = new FormData();
        fd.append('title', title.value.trim());
        fd.append('mode', mode);
        if (thumbFile) {
          const blob = await resizeThumb(thumbFile);
          fd.append('thumb', blob, 'thumb.jpg');
        }
        const r = await api('/api/live/start', { method: 'POST', form: fd });
        close();
        liveBadge();
        window.location.hash = `live/${r.stream.id}`;
      } catch (err) {
        msg.textContent = err.message || 'Xatolik yuz berdi';
        send.disabled = false;
        send.textContent = '🔴 Efirni boshlash';
      }
    });

    back.append(box);
    document.body.append(back);
    title.focus();
  }
  Oyin.openLiveModal = openLiveModal;

  async function loadLive(param) {
    if (!param) {
      window.location.hash = 'video';
      return;
    }
    openStream(Number(param));
  }

  function chatBox(sid) {
    const box = el('aside', 'lv-chat');
    const list = el('div', 'lv-chat__list');
    list.append(el('p', 'sx-muted lv-chat__hello', '💬 Efir chati. Savolingizni yozing!'));
    const form = el('form', 'lv-chat__form');
    const t = input('', 'Xabar yozing...');
    t.maxLength = 200;
    const s = btn('btn btn--primary', icon('send'), null, 'Yuborish');
    s.type = 'submit';
    form.append(t, s);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = t.value.trim();
      if (!text) return;
      t.value = '';
      try { await api(`/api/live/chat/${sid}`, { method: 'POST', body: { text } }); } catch (err) { fail(err); t.value = text; }
    });
    box.append(el('h3', '', 'Chat'), list, form);
    const seen = new Set();
    return {
      box,
      add(msgs) {
        let added = false;
        msgs.forEach((m) => {
          if (seen.has(m.id)) return;
          seen.add(m.id);
          lv.after = Math.max(lv.after, m.id);
          const row = el('div', `lv-msg${m.host ? ' is-host' : ''}`);
          row.append(avatarEl(m.name, m.avatar, 'avatar hb-av--sm'));
          const b = el('p');
          b.append(el('strong', '', `${m.name}${m.host ? ' 🎙️' : ''} `), document.createTextNode(m.text));
          row.append(b);
          list.append(row);
          added = true;
        });
        if (added) list.scrollTop = list.scrollHeight;
      },
    };
  }

  async function openStream(sid) {
    const root = $('sx-live');
    if (!root) return;
    if (lv.viewSid === sid) return;
    detachView();
    let info;
    try { info = await api('/api/live'); } catch (err) { fail(err); return; }
    const s = info.streams.find((x) => x.id === sid);
    root.replaceChildren();
    if (!s) {
      root.append(btn('vt-back', [icon('arrow-left'), ' Videolar'], () => { window.location.hash = 'video'; }), el('p', 'vt-empty', '📴 Bu efir tugagan'));
      return;
    }
    lv.viewSid = sid;
    lv.after = 0;
    lv.viewRole = s.mine ? 'host' : 'viewer';
    lv.viewMode = s.mode || 'webrtc';
    const page = el('div', 'lv-page');
    const main = el('div', 'lv-main');
    const stage = el('div', 'lv-stage');
    const video = el('video', 'lv-video');
    video.autoplay = true;
    video.playsInline = true;
    if (s.thumb) video.poster = s.thumb;
    const tag = el('span', 'lv-tag lv-stage__tag', lv.viewMode === 'obs' ? '● LIVE · OBS' : '● LIVE');
    const eye = el('span', 'lv-card__eye lv-stage__eye', `👁 ${s.viewers}`);
    const status = el('div', 'lv-status', lv.viewMode === 'obs'
      ? "🎬 OBS efiriga ulanmoqda… (OBS'da Start Streaming bosing)"
      : (lv.viewRole === 'host' ? 'Kamera yoqilmoqda...' : 'Ulanmoqda...'));
    stage.append(video, tag, eye, status);
    const head = el('div', 'hb-bar');
    head.append(btn('vt-back', [icon('arrow-left'), ' Videolar'], () => { window.location.hash = 'video'; }));
    const t = el('div', 'sx-grow');
    t.append(el('h2', 'st-title', s.title), el('small', 'sx-muted', s.name));
    head.append(t);
    const ctrls = el('div', 'lv-ctrls');
    main.append(head, stage, ctrls);
    const chat = chatBox(sid);
    page.append(main, chat.box);
    root.append(page);

    if (lv.viewMode === 'obs') {
      if (s.mine) { lv.hostSid = sid; lv.hostMode = 'obs'; lv.hostTitle = s.title; lv.hostViewers = s.viewers; updateDock(); }
      obsWatch(sid, video, status, eye, ctrls, chat, main, s.mine);
    } else if (lv.viewRole === 'host') {
      host(sid, s.title, video, status, eye, ctrls, chat);
    } else {
      viewer(sid, video, status, eye, ctrls, chat);
    }
  }

  async function obsWatch(sid, video, status, eye, ctrls, chat, main, isHost) {
    const sound = btn('lv-btn', [icon('volume'), ' Ovozni yoqish'], () => {
      video.muted = false;
      if (lv.audioEl) { lv.audioEl.muted = false; lv.audioEl.play().catch(() => {}); }
      video.play().catch(() => {});
      sound.hidden = true;
    });
    sound.hidden = true;
    const full = btn('lv-btn', "⛶ To'liq ekran", () => {
      if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
    });
    ctrls.append(sound, full);

    let credsBox = null;
    if (isHost) {
      credsBox = el('div', 'lv-obs');
      credsBox.hidden = true;
      const showKeys = btn('lv-btn', '🔑 OBS kodlari', async () => {
        credsBox.hidden = !credsBox.hidden;
        if (!credsBox.hidden && !credsBox.dataset.loaded) {
          credsBox.textContent = 'Yuklanmoqda…';
          try {
            const cfg = await api('/api/live/obs/config');
            credsBox.dataset.loaded = '1';
            renderObsCreds(credsBox, cfg);
          } catch (err) { credsBox.hidden = true; fail(err); }
        }
      });
      const stop = btn('btn btn--danger', '⏹ Efirni tugatish', () => stopHost(true));
      ctrls.append(showKeys, el('span', 'sx-grow'), stop);
      main.append(credsBox);
    }

    let hasVideo = false;
    function showWait() {
      status.hidden = false;
      status.textContent = isHost
        ? "🎬 OBS efiri kutilmoqda… OBS Studio'da «Start Streaming» tugmasini bosing"
        : "🎬 Efir kutilmoqda… Ustoz OBS'dan videoni yoqishi bilan ko'rinadi";
    }

    try {
      const [LK, tok] = await Promise.all([loadLiveKit(), api(`/api/live/${sid}/obs/token`)]);
      if (lv.viewSid !== sid) return;
      const room = new LK.Room({ adaptiveStream: true, dynacast: true });
      lv.room = room;
      const attachTrack = (track) => {
        if (track.kind === LK.Track.Kind.Video) {
          track.attach(video);
          hasVideo = true;
          status.hidden = true;
          video.play().catch(() => { video.muted = true; video.play().catch(() => {}); sound.hidden = false; });
        } else if (track.kind === LK.Track.Kind.Audio) {
          if (lv.audioEl) lv.audioEl.remove();
          const a = track.attach();
          a.autoplay = true;
          a.hidden = true;
          document.body.append(a);
          lv.audioEl = a;
          a.play().catch(() => { sound.hidden = false; });
        }
      };
      room.on(LK.RoomEvent.TrackSubscribed, (track) => attachTrack(track));
      room.on(LK.RoomEvent.TrackUnsubscribed, (track) => {
        track.detach();
        if (track.kind === LK.Track.Kind.Video) { hasVideo = false; showWait(); }
      });
      room.on(LK.RoomEvent.Reconnecting, () => { status.hidden = false; status.textContent = 'Qayta ulanmoqda…'; });
      room.on(LK.RoomEvent.Reconnected, () => { if (hasVideo) status.hidden = true; else showWait(); });
      room.on(LK.RoomEvent.Disconnected, () => { if (lv.viewSid === sid) { status.hidden = false; status.textContent = 'Aloqa uzildi'; } });
      await room.connect(tok.url, tok.token);
      if (lv.viewSid !== sid) { room.disconnect(); return; }
      room.remoteParticipants.forEach((p) => p.trackPublications.forEach((pub) => { if (pub.track) attachTrack(pub.track); }));
      if (!hasVideo) showWait();
    } catch (err) {
      status.hidden = false;
      status.textContent = `⚠️ Ulanib bo'lmadi: ${err.message || err}`;
    }

    async function poll() {
      if (lv.viewSid !== sid) return;
      try {
        const r = await api(`/api/live/${sid}/watch?after=${lv.after}`);
        if (r.ended) {
          status.hidden = false;
          status.textContent = '📴 Efir tugadi. Rahmat!';
          clearInterval(lv.viewTimer);
          if (lv.room) { try { lv.room.disconnect(); } catch { /* */ } lv.room = null; }
          if (lv.hostSid === sid) { lv.hostSid = lv.hostMode = null; updateDock(); }
          return;
        }
        eye.textContent = `👁 ${r.stream.viewers}`;
        if (lv.hostSid === sid) lv.hostViewers = r.stream.viewers;
        chat.add(r.chat);
      } catch { /* tarmoq */ }
    }
    poll();
    lv.viewTimer = setInterval(poll, 2000);
  }

  // WebRTC Host — boshqa sahifaga o'tsa ham kamera/ekran va tomoshabinlar UZILMAYDI!
  async function host(sid, title, video, status, eye, ctrls, chat) {
    const resuming = lv.hostSid === sid && lv.cam;
    if (!resuming) {
      if (lv.hostSid && lv.hostSid !== sid) stopHost(true);
      try {
        lv.cam = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 960 }, height: { ideal: 540 }, frameRate: { ideal: 24 } },
          audio: { echoCancellation: true, noiseSuppression: true },
        });
      } catch {
        status.textContent = "📷 Kameraga ruxsat berilmadi. Brauzer manzil qatoridagi kamera belgisidan ruxsat bering.";
        return;
      }
      if (lv.viewSid !== sid) { lv.cam.getTracks().forEach((x) => x.stop()); lv.cam = null; return; }
      lv.hostSid = sid;
      lv.hostMode = 'webrtc';
      lv.hostTitle = title;
      lv.hostMsgs = [];
      lv.hostAfter = 0;
      lv.hostViewers = 0;
    }

    lv.hostUi = { video, status, eye, chat };
    if (lv.hostMsgs.length) chat.add(lv.hostMsgs);
    eye.textContent = `👁 ${lv.hostViewers}`;
    updateDock();

    const curVideo = () => (lv.screen || lv.cam).getVideoTracks()[0];
    const bindPreview = () => {
      if (!lv.hostUi) return;
      lv.hostUi.video.muted = true;
      lv.hostUi.video.srcObject = new MediaStream([curVideo()]);
      lv.hostUi.status.hidden = true;
    };
    const swapVideo = () => {
      const track = curVideo();
      bindPreview();
      Object.values(lv.pcs).forEach(({ pc }) => pc.getSenders().find((x) => x.track?.kind === 'video')?.replaceTrack(track));
    };
    bindPreview();

    const aTrack = lv.cam.getAudioTracks()[0];
    const vTrack = lv.cam.getVideoTracks()[0];
    const mic = btn(`lv-btn${!aTrack || aTrack.enabled ? ' is-on' : ''}`, [icon('mic'), ' Mikrofon'], () => {
      const a = lv.cam?.getAudioTracks()[0];
      if (!a) return;
      a.enabled = !a.enabled;
      mic.classList.toggle('is-on', a.enabled);
    });
    const cam = btn(`lv-btn${!vTrack || vTrack.enabled ? ' is-on' : ''}`, [icon('camera'), ' Kamera'], () => {
      const v = lv.cam?.getVideoTracks()[0];
      if (!v) return;
      v.enabled = !v.enabled;
      cam.classList.toggle('is-on', v.enabled);
    });
    const scr = btn(`lv-btn${lv.screen ? ' is-on' : ''}`, [icon('image'), " Ekranni ko'rsatish"], async () => {
      if (lv.screen) { lv.screen.getTracks().forEach((x) => x.stop()); lv.screen = null; scr.classList.remove('is-on'); swapVideo(); return; }
      try {
        lv.screen = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 15 } });
        lv.screen.getVideoTracks()[0].addEventListener('ended', () => { lv.screen = null; scr.classList.remove('is-on'); swapVideo(); });
        scr.classList.add('is-on');
        swapVideo();
      } catch { /* bekor qildi */ }
    });
    if (!navigator.mediaDevices.getDisplayMedia) scr.hidden = true;
    const stop = btn('btn btn--danger', '⏹ Efirni tugatish', () => stopHost(true));
    ctrls.append(mic, cam, scr, el('span', 'sx-grow'), stop);

    if (resuming) return; // fonda ishlab turgan hostTimer va peer'lar o'z holicha davom etadi!

    async function answer(p) {
      lv.pcs[p.vk]?.pc.close();
      const pc = new RTCPeerConnection({ iceServers: ICE });
      lv.pcs[p.vk] = { pc, n: p.n };
      pc.addTrack(curVideo(), lv.cam);
      const a = lv.cam.getAudioTracks()[0];
      if (a) pc.addTrack(a, lv.cam);
      pc.addEventListener('connectionstatechange', () => {
        if (['failed', 'closed'].includes(pc.connectionState) && lv.pcs[p.vk]?.pc === pc) { pc.close(); delete lv.pcs[p.vk]; }
      });
      try {
        await pc.setRemoteDescription(JSON.parse(p.offer));
        await pc.setLocalDescription(await pc.createAnswer());
        await waitIce(pc);
        await api(`/api/live/${sid}/answer`, { method: 'POST', body: { vk: p.vk, n: p.n, answer: JSON.stringify(pc.localDescription) } });
      } catch { pc.close(); delete lv.pcs[p.vk]; }
    }
    const busy = new Set();
    async function poll() {
      if (lv.hostSid !== sid) return;
      try {
        const r = await api(`/api/live/${sid}/host?after=${lv.hostAfter}`);
        lv.hostViewers = r.viewers;
        if (r.chat.length) {
          lv.hostMsgs.push(...r.chat);
          if (lv.hostMsgs.length > 200) lv.hostMsgs.splice(0, lv.hostMsgs.length - 200);
          lv.hostAfter = Math.max(lv.hostAfter, r.chat[r.chat.length - 1].id);
        }
        if (lv.hostUi) {
          lv.hostUi.eye.textContent = `👁 ${r.viewers}`;
          lv.hostUi.chat.add(r.chat);
        }
        updateDock();
        r.pending.forEach((p) => {
          const key = `${p.vk}:${p.n}`;
          if (busy.has(key)) return;
          busy.add(key);
          answer(p).finally(() => setTimeout(() => busy.delete(key), 8000));
        });
      } catch (err) {
        if (err.message?.includes('tugagan')) { stopHost(false); toast('Efir tugadi'); }
      }
    }
    poll();
    lv.hostTimer = setInterval(poll, 1500);
  }

  async function viewer(sid, video, status, eye, ctrls, chat) {
    const sound = btn('lv-btn', [icon('volume'), ' Ovozni yoqish'], () => { video.muted = false; video.play().catch(() => {}); sound.hidden = true; });
    sound.hidden = true;
    ctrls.append(sound);
    async function join() {
      lv.pc?.close();
      const pc = new RTCPeerConnection({ iceServers: ICE });
      lv.pc = pc;
      lv.applied = 0;
      pc.addTransceiver('video', { direction: 'recvonly' });
      pc.addTransceiver('audio', { direction: 'recvonly' });
      const ms = new MediaStream();
      pc.addEventListener('track', (e) => {
        ms.addTrack(e.track);
        video.srcObject = ms;
        video.play().then(() => { status.hidden = true; }).catch(() => {
          video.muted = true;
          video.play().catch(() => {});
          sound.hidden = false;
          status.hidden = true;
        });
      });
      pc.addEventListener('connectionstatechange', () => {
        if (pc.connectionState === 'connected') { status.hidden = true; lv.badAt = 0; }
        if (['failed', 'disconnected'].includes(pc.connectionState)) { status.hidden = false; status.textContent = 'Aloqa uzildi, qayta ulanmoqda...'; lv.badAt = lv.badAt || Date.now(); }
      });
      await pc.setLocalDescription(await pc.createOffer());
      await waitIce(pc);
      if (lv.pc !== pc) return;
      const r = await api(`/api/live/${sid}/join`, { method: 'POST', body: { offer: JSON.stringify(pc.localDescription) } });
      lv.n = r.n;
      lv.joinedAt = Date.now();
    }
    try { await join(); } catch (err) { fail(err); return; }
    async function poll() {
      if (lv.viewSid !== sid) return;
      try {
        const r = await api(`/api/live/${sid}/watch?after=${lv.after}`);
        if (r.ended) {
          status.hidden = false;
          status.textContent = '📴 Efir tugadi. Rahmat!';
          clearInterval(lv.viewTimer);
          lv.pc?.close();
          return;
        }
        eye.textContent = `👁 ${r.stream.viewers}`;
        chat.add(r.chat);
        if (r.answer && r.n === lv.n && lv.applied !== lv.n && lv.pc) {
          lv.applied = lv.n;
          await lv.pc.setRemoteDescription(JSON.parse(r.answer));
        }
        const stuck = (!lv.applied && Date.now() - lv.joinedAt > 15000) || (lv.badAt && Date.now() - lv.badAt > 8000);
        if (stuck) { lv.badAt = 0; status.hidden = false; status.textContent = 'Qayta ulanmoqda...'; join().catch(() => {}); }
      } catch { /* tarmoq */ }
    }
    poll();
    lv.viewTimer = setInterval(poll, 1500);
  }
  viewLoaders.live = loadLive;

  // =====================================================================
  //  Kalendar
  // =====================================================================
  const cal = { month: null, sel: null, data: null };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const KINDS = [['eslatma', '📌 Eslatma'], ['dars', '📚 Dars'], ['imtihon', '📝 Imtihon'], ['tadbir', '🎉 Tadbir']];
  async function loadCal() {
    const root = $('sx-calendar');
    if (!root) return;
    const today = iso(new Date());
    if (!cal.month) cal.month = today.slice(0, 7);
    if (!cal.sel) cal.sel = today;
    try { cal.data = await api(`/api/cal?month=${cal.month}`); } catch (err) { fail(err); return; }
    const [y, m] = cal.month.split('-').map(Number);
    root.replaceChildren();
    const page = el('div', 'cl');
    const head = el('div', 'hb-bar');
    const shift = (k) => () => { const d = new Date(y, m - 1 + k, 1); cal.month = iso(d).slice(0, 7); loadCal(); };
    head.append(btn('sx-icon-btn', icon('chevron-left'), shift(-1), 'Oldingi oy'), el('h2', 'st-title', `${MONTHS[m - 1]} ${y}`),
      btn('sx-icon-btn', icon('chevron-right'), shift(1), 'Keyingi oy'),
      btn('vt-chip', 'Bugun', () => { cal.month = today.slice(0, 7); cal.sel = today; loadCal(); }), el('span', 'sx-grow'),
      btn('btn btn--primary', [icon('plus'), ' Qo\'shish'], () => addEvent()));
    const grid = el('div', 'cl-grid');
    ['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'].forEach((d) => grid.append(el('div', 'cl-dow', d)));
    const first = new Date(y, m - 1, 1);
    const pad = (first.getDay() + 6) % 7;
    const days = new Date(y, m, 0).getDate();
    const by = {};
    cal.data.events.forEach((e) => { (by[e.day] ||= []).push(e); });
    for (let i = 0; i < pad; i++) grid.append(el('div', 'cl-cell is-empty'));
    for (let d = 1; d <= days; d++) {
      const key = `${cal.month}-${String(d).padStart(2, '0')}`;
      const cell = btn(`cl-cell${key === today ? ' is-today' : ''}${key === cal.sel ? ' is-sel' : ''}`, [el('span', 'cl-num', String(d))], () => { cal.sel = key; loadCal(); });
      const evs = by[key] || [];
      evs.slice(0, 3).forEach((e) => cell.append(el('span', `cl-ev cl-ev--${e.kind}`, `${e.icon} ${e.title}`)));
      if (evs.length > 3) cell.append(el('span', 'cl-more', `+${evs.length - 3}`));
      grid.append(cell);
    }
    const side = el('aside', 'sx-card cl-side');
    const [sy, sm, sd] = cal.sel.split('-').map(Number);
    side.append(el('h3', '', `${sd} ${MONTHS[sm - 1]}${cal.sel === today ? ' (bugun)' : ''}`));
    const list = cal.sel.startsWith(cal.month) ? by[cal.sel] || [] : [];
    if (!list.length) side.append(el('p', 'sx-muted', "Bu kunda hech narsa yo'q"));
    list.forEach((e) => {
      const it = el('div', `cl-item cl-ev--${e.kind}`);
      const t = el('div', 'sx-grow');
      const title = e.link ? el('a', '', e.title) : el('strong', '', e.title);
      if (e.link) title.href = e.link;
      t.append(title, el('small', 'sx-muted', [e.time, e.public ? `hammaga · ${e.by}` : e.auto ? '' : 'faqat siz uchun'].filter(Boolean).join(' · ')));
      if (e.about) t.append(el('p', 'sx-muted', e.about));
      it.append(el('span', 'cl-item__i', e.icon), t);
      if (e.can_delete) it.append(btn('sx-icon-btn', icon('trash'), async () => {
        try { await api(`/api/cal/${e.id}/delete`, { method: 'POST' }); loadCal(); } catch (err) { fail(err); }
      }, "O'chirish"));
      side.append(it);
    });
    side.append(btn('btn btn--ghost', [icon('plus'), ' Shu kunga qo\'shish'], () => addEvent(cal.sel)));
    page.append(grid, side);
    root.append(head, page);
    void sy;
  }
  function addEvent(day) {
    const t = input('', 'Nima? (masalan: Matematika imtihoni)');
    const d = input('', '');
    d.type = 'date';
    d.value = day || cal.sel || iso(new Date());
    const tm = input('', '');
    tm.type = 'time';
    const kind = el('select', 'input');
    KINDS.forEach(([k, l]) => { const o = el('option', '', l); o.value = k; kind.append(o); });
    const about = input('', 'Izoh (ixtiyoriy)', '', 'textarea');
    about.rows = 2;
    const row = el('div', 'sx-row');
    row.append(d, tm, kind);
    const body = [t, row, about];
    let pub = null;
    if (cal.data?.staff) {
      const l = el('label', 'sx-check');
      pub = el('input');
      pub.type = 'checkbox';
      pub.checked = true;
      l.append(pub, document.createTextNode(" Hammaga ko'rsatish (o'quvchilarga bildirishnoma boradi)"));
      body.push(l);
    } else body.push(el('p', 'sx-muted', "Bu eslatma faqat sizga ko'rinadi"));
    modal({
      title: '📅 Kalendarga qo\'shish', body,
      onOk: async () => {
        await api('/api/cal/add', { method: 'POST', body: { title: t.value, day: d.value, time: tm.value, kind: kind.value, about: about.value, public: !!pub?.checked } });
        cal.sel = d.value;
        cal.month = d.value.slice(0, 7);
        loadCal();
      },
    });
  }
  viewLoaders.calendar = loadCal;
})();
