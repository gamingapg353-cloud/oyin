// Jonli efir (owner/admin kamerasi yoki ekrani -> o'quvchilar, WebRTC) va Kalendar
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

  // =====================================================================
  //  Jonli efir (WebRTC kamera/ekran + OBS LiveKit)
  // =====================================================================
  const lv = { sid: null, role: null, mode: null, timer: 0, pcs: {}, pc: null, room: null, audioEl: null, stream: null, cam: null, screen: null, after: 0, n: 0, applied: 0, badAt: 0 };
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
      navigator.clipboard.writeText(text).then(() => toast(`${label} nusxalandi ✓`)).catch(() => toast('Nusxalab bo\'lmadi'));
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
  function stopLive(sendStop, forceStopObs = false) {
    clearInterval(lv.timer);
    lv.timer = 0;
    Object.values(lv.pcs).forEach((p) => p.pc.close());
    lv.pcs = {};
    lv.pc?.close();
    lv.pc = null;
    if (lv.room) { try { lv.room.disconnect(); } catch { /* */ } lv.room = null; }
    if (lv.audioEl) { lv.audioEl.remove(); lv.audioEl = null; }
    [lv.cam, lv.screen].forEach((s) => s?.getTracks().forEach((t) => t.stop()));
    lv.cam = lv.screen = lv.stream = null;
    if (lv.sid && lv.role === 'host' && sendStop && (lv.mode !== 'obs' || forceStopObs)) {
      api(`/api/live/${lv.sid}/stop`, { method: 'POST' }).catch(() => {});
    }
    if (lv.sid && lv.role === 'viewer') api(`/api/live/${lv.sid}/leave`, { method: 'POST' }).catch(() => {});
    lv.sid = lv.role = lv.mode = null;
  }
  window.addEventListener('hashchange', () => {
    if (lv.sid && window.location.hash !== `#live/${lv.sid}`) stopLive(true, false);
  });
  window.addEventListener('beforeunload', () => {
    if (lv.sid && lv.role === 'host' && lv.mode !== 'obs') navigator.sendBeacon?.(`/api/live/${lv.sid}/stop`);
  });

  async function liveBadge() {
    try {
      const { streams } = await api('/api/live');
      const b = $('live-nav-badge');
      if (b) b.hidden = !streams.some((s) => !s.mine);
    } catch { /* */ }
  }
  liveBadge();
  setInterval(liveBadge, 30000);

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
        ? "OBS Studio → Settings → Stream → Service: WHIP → Server va Bearer Token ni qo'ying → OK → Start Streaming (eng tez va tejamli: 0.5 soniya kechikish)."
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

  async function loadLive(param) {
    const root = $('sx-live');
    if (!root) return;
    if (param) { openStream(Number(param)); return; }
    let d;
    try { d = await api('/api/live'); } catch (err) { fail(err); return; }
    root.replaceChildren();
    const hero = el('div', 'lv-hero');
    hero.append(el('span', 'lv-hero__icon', '🔴'), el('div', 'sx-grow'));
    hero.lastChild.append(el('h2', '', 'Jonli efir'), el('p', 'sx-muted', d.can_host
      ? "Kamerangiz, ekraningiz yoki OBS Studio orqali o'quvchilarga jonli efir qiling."
      : "Ustoz jonli dars boshlaganda shu yerda ko'rinadi va bildirishnoma keladi."));
    let obsPanel = null;
    if (d.can_host) {
      const t = input('lv-title', 'Efir mavzusi (masalan: CSS Flexbox)');
      const go = btn('btn btn--danger', '🔴 Kamera / Ekran', async () => {
        if (!navigator.mediaDevices?.getUserMedia) { toast("Brauzer kamerani qo'llamaydi"); return; }
        try {
          const r = await api('/api/live/start', { method: 'POST', body: { title: t.value.trim(), mode: 'webrtc' } });
          window.location.hash = `live/${r.stream.id}`;
        } catch (err) { fail(err); }
      });
      const f = el('div', 'sx-row');
      f.append(t, go);
      if (d.obs_ready) {
        obsPanel = el('div', 'lv-obs');
        obsPanel.hidden = true;
        const obsToggle = btn('btn btn--primary', '🎬 OBS bilan efir', async () => {
          obsPanel.hidden = !obsPanel.hidden;
          if (!obsPanel.hidden && !obsPanel.dataset.loaded) {
            obsPanel.textContent = 'OBS kodlari yuklanmoqda…';
            try {
              const cfg = await api('/api/live/obs/config');
              obsPanel.dataset.loaded = '1';
              obsPanel.replaceChildren();
              const head = el('div', 'lv-obs__head');
              head.append(el('strong', '', '🎬 OBS Studio ulanish kodlari'), el('span', 'sx-muted', 'Kodni hech kimga bermang'));
              const creds = el('div');
              renderObsCreds(creds, cfg);
              const startObs = btn('btn btn--danger', '🔴 OBS efirni boshlash (o\'quvchilarga xabar berish)', async () => {
                try {
                  const r = await api('/api/live/start', { method: 'POST', body: { title: t.value.trim(), mode: 'obs' } });
                  window.location.hash = `live/${r.stream.id}`;
                } catch (err) { fail(err); }
              });
              obsPanel.append(head, creds, startObs);
            } catch (err) {
              obsPanel.hidden = true;
              fail(err);
            }
          }
        });
        f.append(obsToggle);
      }
      hero.lastChild.append(f);
    }
    root.append(hero);
    if (obsPanel) root.append(obsPanel);
    if (!d.streams.length) { root.append(el('p', 'vt-empty', "📭 Hozir jonli efir yo'q")); return; }
    const grid = el('div', 'st-grid');
    d.streams.forEach((s) => {
      const a = el('a', 'lv-card');
      a.href = `#live/${s.id}`;
      const th = el('div', 'lv-card__thumb');
      th.append(el('span', 'lv-tag', s.mode === 'obs' ? '● LIVE · OBS' : '● LIVE'), el('span', 'lv-card__eye', `👁 ${s.viewers}`), avatarEl(s.name, s.avatar, 'avatar lv-card__av'));
      a.append(th, el('h3', '', s.title), el('small', 'sx-muted', `${s.name} · ${ago(s.started)} boshlandi`));
      grid.append(a);
    });
    root.append(grid);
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
    return {
      box,
      add(msgs) {
        msgs.forEach((m) => {
          lv.after = Math.max(lv.after, m.id);
          const row = el('div', `lv-msg${m.host ? ' is-host' : ''}`);
          row.append(avatarEl(m.name, m.avatar, 'avatar hb-av--sm'));
          const b = el('p');
          b.append(el('strong', '', `${m.name}${m.host ? ' 🎙️' : ''} `), document.createTextNode(m.text));
          row.append(b);
          list.append(row);
        });
        if (msgs.length) list.scrollTop = list.scrollHeight;
      },
    };
  }

  async function openStream(sid) {
    const root = $('sx-live');
    if (lv.sid === sid) return;
    stopLive(true);
    let info;
    try { info = await api('/api/live'); } catch (err) { fail(err); return; }
    const s = info.streams.find((x) => x.id === sid);
    root.replaceChildren();
    if (!s) {
      root.append(btn('vt-back', [icon('arrow-left'), ' Orqaga'], () => { window.location.hash = 'live'; }), el('p', 'vt-empty', '📴 Bu efir tugagan'));
      return;
    }
    lv.sid = sid;
    lv.after = 0;
    lv.role = s.mine ? 'host' : 'viewer';
    lv.mode = s.mode || 'webrtc';
    const page = el('div', 'lv-page');
    const main = el('div', 'lv-main');
    const stage = el('div', 'lv-stage');
    const video = el('video', 'lv-video');
    video.autoplay = true;
    video.playsInline = true;
    const tag = el('span', 'lv-tag lv-stage__tag', lv.mode === 'obs' ? '● LIVE · OBS' : '● LIVE');
    const eye = el('span', 'lv-card__eye lv-stage__eye', `👁 ${s.viewers}`);
    const status = el('div', 'lv-status', lv.mode === 'obs'
      ? "🎬 OBS efiriga ulanmoqda… (OBS'da Start Streaming bosing)"
      : (lv.role === 'host' ? 'Kamera yoqilmoqda...' : 'Ulanmoqda...'));
    stage.append(video, tag, eye, status);
    const head = el('div', 'hb-bar');
    head.append(btn('vt-back', [icon('arrow-left'), ' Chiqish'], () => { window.location.hash = 'live'; }));
    const t = el('div', 'sx-grow');
    t.append(el('h2', 'st-title', s.title), el('small', 'sx-muted', s.name));
    head.append(t);
    const ctrls = el('div', 'lv-ctrls');
    main.append(head, stage, ctrls);
    const chat = chatBox(sid);
    page.append(main, chat.box);
    root.append(page);
    if (lv.mode === 'obs') obsWatch(sid, video, status, eye, ctrls, chat, main, s.mine);
    else if (lv.role === 'host') host(sid, video, status, eye, ctrls, chat);
    else viewer(sid, video, status, eye, ctrls, chat);
  }

  async function obsWatch(sid, video, status, eye, ctrls, chat, main, isHost) {
    const sound = btn('lv-btn', [icon('volume'), ' Ovozni yoqish'], () => {
      video.muted = false;
      if (lv.audioEl) { lv.audioEl.muted = false; lv.audioEl.play().catch(() => {}); }
      video.play().catch(() => {});
      sound.hidden = true;
    });
    sound.hidden = true;
    const full = btn('lv-btn', '⛶ To\'liq ekran', () => {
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
      const stop = btn('btn btn--danger', '⏹ Efirni tugatish', () => {
        stopLive(true, true);
        window.location.hash = 'live';
      });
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
      if (lv.sid !== sid) return;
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
        if (track.kind === LK.Track.Kind.Video) {
          hasVideo = false;
          showWait();
        }
      });
      room.on(LK.RoomEvent.Reconnecting, () => { status.hidden = false; status.textContent = 'Qayta ulanmoqda…'; });
      room.on(LK.RoomEvent.Reconnected, () => { if (hasVideo) status.hidden = true; else showWait(); });
      room.on(LK.RoomEvent.Disconnected, () => { if (lv.sid === sid) { status.hidden = false; status.textContent = 'Aloqa uzildi'; } });
      await room.connect(tok.url, tok.token);
      if (lv.sid !== sid) { room.disconnect(); return; }
      room.remoteParticipants.forEach((p) => p.trackPublications.forEach((pub) => { if (pub.track) attachTrack(pub.track); }));
      if (!hasVideo) showWait();
    } catch (err) {
      status.hidden = false;
      status.textContent = `⚠️ Ulanib bo'lmadi: ${err.message || err}`;
    }

    async function poll() {
      if (lv.sid !== sid) return;
      try {
        const r = await api(`/api/live/${sid}/watch?after=${lv.after}`);
        if (r.ended) {
          status.hidden = false;
          status.textContent = '📴 Efir tugadi. Rahmat!';
          clearInterval(lv.timer);
          if (lv.room) { try { lv.room.disconnect(); } catch { /* */ } lv.room = null; }
          return;
        }
        eye.textContent = `👁 ${r.stream.viewers}`;
        chat.add(r.chat);
      } catch { /* tarmoq */ }
    }
    poll();
    lv.timer = setInterval(poll, 2000);
  }

  async function host(sid, video, status, eye, ctrls, chat) {
    try {
      lv.cam = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 960 }, height: { ideal: 540 }, frameRate: { ideal: 24 } }, audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      status.textContent = "📷 Kameraga ruxsat berilmadi. Brauzer manzil qatoridagi kamera belgisidan ruxsat bering.";
      return;
    }
    if (lv.sid !== sid) { lv.cam.getTracks().forEach((x) => x.stop()); return; }
    lv.stream = lv.cam;
    video.muted = true;
    video.srcObject = lv.stream;
    status.hidden = true;
    const curVideo = () => (lv.screen || lv.cam).getVideoTracks()[0];
    const swapVideo = () => {
      const track = curVideo();
      video.srcObject = new MediaStream([track]);
      Object.values(lv.pcs).forEach(({ pc }) => pc.getSenders().find((x) => x.track?.kind === 'video')?.replaceTrack(track));
    };
    const mic = btn('lv-btn is-on', [icon('mic'), ' Mikrofon'], () => {
      const a = lv.cam.getAudioTracks()[0];
      if (!a) return;
      a.enabled = !a.enabled;
      mic.classList.toggle('is-on', a.enabled);
    });
    const cam = btn('lv-btn is-on', [icon('camera'), ' Kamera'], () => {
      const v = lv.cam.getVideoTracks()[0];
      v.enabled = !v.enabled;
      cam.classList.toggle('is-on', v.enabled);
    });
    const scr = btn('lv-btn', [icon('image'), ' Ekranni ko\'rsatish'], async () => {
      if (lv.screen) { lv.screen.getTracks().forEach((x) => x.stop()); lv.screen = null; scr.classList.remove('is-on'); swapVideo(); return; }
      try {
        lv.screen = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 15 } });
        lv.screen.getVideoTracks()[0].addEventListener('ended', () => { lv.screen = null; scr.classList.remove('is-on'); swapVideo(); });
        scr.classList.add('is-on');
        swapVideo();
      } catch { /* bekor qildi */ }
    });
    if (!navigator.mediaDevices.getDisplayMedia) scr.hidden = true;
    const stop = btn('btn btn--danger', '⏹ Efirni tugatish', () => { stopLive(true); window.location.hash = 'live'; });
    ctrls.append(mic, cam, scr, el('span', 'sx-grow'), stop);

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
      if (lv.sid !== sid) return;
      try {
        const r = await api(`/api/live/${sid}/host?after=${lv.after}`);
        eye.textContent = `👁 ${r.viewers}`;
        chat.add(r.chat);
        r.pending.forEach((p) => {
          const key = `${p.vk}:${p.n}`;
          if (busy.has(key)) return;
          busy.add(key);
          answer(p).finally(() => setTimeout(() => busy.delete(key), 8000));
        });
      } catch (err) {
        if (err.message?.includes('tugagan')) { stopLive(false); toast('Efir tugadi'); window.location.hash = 'live'; }
      }
    }
    poll();
    lv.timer = setInterval(poll, 1500);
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
      if (lv.sid !== sid) return;
      try {
        const r = await api(`/api/live/${sid}/watch?after=${lv.after}`);
        if (r.ended) {
          status.hidden = false;
          status.textContent = '📴 Efir tugadi. Rahmat!';
          clearInterval(lv.timer);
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
    lv.timer = setInterval(poll, 1500);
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
