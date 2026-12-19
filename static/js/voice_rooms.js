// Ovozli xonalar: bir nechta odam birga jonli gaplashadi (WebRTC, har kim har kim bilan to'g'ridan-to'g'ri)
(() => {
  const Oyin = window.Oyin;
  const { api, viewLoaders } = Oyin;
  const { fail, btn, h, toast } = Oyin.sx;
  const $ = (id) => document.getElementById(id);
  const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];
  let vr = null; // { id, name, me, stream, peers: Map, out: [], timer, muted, people }

  function send(to, data) { vr?.out.push({ to, data }); }
  function peer(key) {
    if (vr.peers.has(key)) return vr.peers.get(key);
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const audio = new Audio();
    audio.autoplay = true;
    const p = { pc, audio, level: 0 };
    vr.stream.getTracks().forEach((t) => pc.addTrack(t, vr.stream));
    pc.onicecandidate = (e) => { if (e.candidate) send(key, { ice: e.candidate.toJSON() }); };
    pc.ontrack = (e) => { audio.srcObject = e.streams[0]; audio.play().catch(() => {}); watchLevel(p, e.streams[0]); };
    pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) drop(key); paint(); };
    vr.peers.set(key, p);
    return p;
  }
  function drop(key) {
    const p = vr?.peers.get(key);
    if (!p) return;
    try { p.pc.close(); } catch { /* */ }
    p.audio.srcObject = null;
    vr.peers.delete(key);
  }
  let actx = null;
  function watchLevel(p, stream) {
    try {
      actx = actx || new AudioContext();
      const an = actx.createAnalyser();
      an.fftSize = 256;
      actx.createMediaStreamSource(stream).connect(an);
      p.an = an;
    } catch { /* */ }
  }
  function levelOf(an) {
    if (!an) return 0;
    const d = new Uint8Array(an.frequencyBinCount);
    an.getByteFrequencyData(d);
    return d.reduce((a, b) => a + b, 0) / d.length;
  }
  async function offer(key) {
    const p = peer(key);
    const o = await p.pc.createOffer();
    await p.pc.setLocalDescription(o);
    send(key, { sdp: p.pc.localDescription.toJSON() });
  }
  async function onSignal(from, data) {
    const p = peer(from);
    try {
      if (data.sdp) {
        await p.pc.setRemoteDescription(data.sdp);
        if (data.sdp.type === 'offer') {
          const a = await p.pc.createAnswer();
          await p.pc.setLocalDescription(a);
          send(from, { sdp: p.pc.localDescription.toJSON() });
        }
        (p.pending || []).forEach((c) => p.pc.addIceCandidate(c).catch(() => {}));
        p.pending = [];
      } else if (data.ice) {
        if (p.pc.remoteDescription) await p.pc.addIceCandidate(data.ice);
        else (p.pending = p.pending || []).push(data.ice);
      }
    } catch { /* eski signal */ }
  }
  async function tick() {
    if (!vr) return;
    const out = vr.out.splice(0);
    let d;
    try { d = await api(`/api/vr/${vr.id}/poll`, { method: 'POST', body: { signals: out, muted: vr.muted } }); } catch (err) {
      if (/xonada emassiz/.test(err.message)) { leave(true); toast('Xonadan chiqdingiz'); }
      return;
    }
    vr.people = d.people;
    const keys = new Set(d.people.map((p) => p.key));
    [...vr.peers.keys()].forEach((k) => { if (!keys.has(k)) drop(k); });
    // Kalit kichigi taklif yuboradi (ikki tomon birdan yubormasin)
    for (const p of d.people) if (p.key !== vr.me && !vr.peers.has(p.key) && vr.me < p.key) await offer(p.key);
    for (const s of d.signals) await onSignal(s.from, s.data);
    paint();
  }
  async function join(room) {
    if (vr) await leave();
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch {
      toast('🎙 Mikrofonga ruxsat bering (brauzer tepasidagi belgi)');
      return;
    }
    try {
      const d = await api(`/api/vr/${room.id}/join`, { method: 'POST' });
      vr = { id: room.id, name: room.name, me: d.me, stream, peers: new Map(), out: [], muted: false, people: d.people };
      watchLevel(vr, stream);
      vr.timer = setInterval(tick, 1200);
      vr.anim = setInterval(paintLevels, 200);
      tick();
      render();
    } catch (err) { stream.getTracks().forEach((t) => t.stop()); fail(err); }
  }
  async function leave(silent) {
    if (!vr) return;
    const cur = vr;
    vr = null;
    clearInterval(cur.timer);
    clearInterval(cur.anim);
    cur.peers.forEach((p) => { try { p.pc.close(); } catch { /* */ } });
    cur.stream.getTracks().forEach((t) => t.stop());
    if (!silent) await api(`/api/vr/${cur.id}/leave`, { method: 'POST' }).catch(() => {});
    $('vr-bar')?.remove();
    if (location.hash.startsWith('#voice')) render();
  }
  window.addEventListener('pagehide', () => { if (vr) navigator.sendBeacon(`/api/vr/${vr.id}/leave`); });

  function paintLevels() {
    if (!vr) return;
    document.querySelectorAll('[data-vr-key]').forEach((el) => {
      const k = el.dataset.vrKey;
      const lv = k === vr.me ? (vr.muted ? 0 : levelOf(vr.an)) : levelOf(vr.peers.get(k)?.an);
      el.classList.toggle('is-talk', lv > 18);
    });
  }
  function paint() {
    // Pastdagi kichik panel (boshqa bo'limga o'tsangiz ham suhbat davom etadi)
    if (!vr) return;
    let bar = $('vr-bar');
    if (!bar) { bar = h('div.vr-bar', { id: 'vr-bar' }); document.body.append(bar); }
    bar.replaceChildren(h('a', { href: '#voice' }, `🎙 ${vr.name} · ${vr.people.length} kishi`),
      btn(`btn btn--sm ${vr.muted ? 'btn--primary' : 'btn--ghost'}`, vr.muted ? '🔇' : '🎤', toggleMute),
      btn('btn btn--sm btn--danger', '📞 Chiqish', () => leave()));
    const list = $('vr-people');
    if (list) list.replaceChildren(...vr.people.map((p) => h('div.vr-person', { 'data-vr-key': p.key }, h('span.vr-ava', p.name[0]),
      h('b', p.key === vr.me ? `${p.name} (Siz)` : p.name), p.muted ? h('small', '🔇') : '',
      p.key !== vr.me && !vr.peers.get(p.key)?.pc.connectionState?.match(/connected/) ? h('small.sx-muted', 'ulanmoqda…') : '')));
  }
  function toggleMute() {
    if (!vr) return;
    vr.muted = !vr.muted;
    vr.stream.getAudioTracks().forEach((t) => { t.enabled = !vr.muted; });
    paint();
  }

  async function render() {
    const root = $('sx-voice');
    if (!root) return;
    if (vr) {
      root.replaceChildren(h('div.sx-card', h('div.ab-head', h('h2', `🎙 ${vr.name}`), h('div.ab-tools',
        btn('btn btn--ghost', vr.muted ? '🔇 Mikrofon o\'chiq' : '🎤 Mikrofon yoniq', () => { toggleMute(); render(); }),
        btn('btn btn--danger', '📞 Xonadan chiqish', () => leave()))),
      h('p.sx-muted', "Gapirayotgan odam yashil bo'lib yonadi. Boshqa bo'limga o'tsangiz ham suhbat davom etadi (pastdagi panel)."),
      h('div.vr-people', { id: 'vr-people' })));
      paint();
      return;
    }
    let d;
    try { d = await api('/api/vr'); } catch (err) { fail(err); return; }
    const name = h('input.input', { placeholder: "Xona nomi: masalan «Uy vazifa ustida» yoki «Futbol haqida»", maxlength: 40 });
    const cards = d.rooms.map((r) => h('div.sx-card.vr-room', h('div.ab-head', h('h3', `🎙 ${r.name}`), h('div.ab-tools',
      btn('btn btn--primary', r.people.length >= d.max ? "To'la" : '🎧 Kirish', () => join(r)),
      r.mine || window.APP?.role === 'owner' ? btn('btn btn--ghost', '🗑', async () => { await api(`/api/vr/${r.id}/delete`, { method: 'POST' }).catch(fail); render(); }) : '')),
    h('p.sx-muted', r.people.length ? `Ichkarida: ${r.people.map((p) => p.name).join(', ')}` : "Hozir hech kim yo'q")));
    root.replaceChildren(h('div.sx-card', h('h3', '🎙 Ovozli xonalar'),
      h('p.sx-muted', `Xonaga kiring va do'stlar bilan jonli gaplashing (${d.max} kishigacha). Mikrofonga ruxsat so'raladi. Odobli bo'ling — shikoyat qilinsa ban beriladi.`),
      h('div.sx-row', name, btn('btn btn--primary', '➕ Xona ochish', async () => {
        try { const r = await api('/api/vr', { method: 'POST', body: { name: name.value } }); join({ id: r.id, name: name.value }); } catch (err) { fail(err); }
      }))), ...(cards.length ? cards : [h('p.sx-muted', "Hali xona yo'q — birinchi bo'lib oching!")]));
  }
  viewLoaders.voice = render;
})();
