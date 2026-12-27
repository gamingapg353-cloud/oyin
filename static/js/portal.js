// Panel: baho berish, ovozli izoh, profil bezagi, sozlamalar (Telegram), telefonga o'rnatish
(() => {
  const Oyin = window.Oyin;
  const { api, handleAuthError, el, icon, avatarEl, formatNumber, viewLoaders } = Oyin;
  const APP = window.APP || {};
  const isOwner = APP.role === 'owner';
  const $ = (id) => document.getElementById(id);
  const fail = (err) => { if (!handleAuthError(err)) window.alert(err.message); };
  const btn = (text, cls, fn) => {
    const b = el('button', `btn ${cls || 'btn--primary'}`, text);
    b.type = 'button';
    if (fn) b.addEventListener('click', fn);
    return b;
  };
  function card(title, iconName) {
    const c = el('section', 'card school-card');
    const h = el('div', 'school-card__head');
    const i = el('span', 'card__icon');
    i.append(icon(iconName));
    h.append(i, el('h2', '', title));
    c.append(h);
    return c;
  }

  // ================= Bezak: ism rangi, ramka, unvon =================
  Oyin.applyDeco = (avatar, name, deco) => {
    if (avatar) {
      [...avatar.classList].filter((c) => c.startsWith('avatar--f')).forEach((c) => avatar.classList.remove(c));
      if (deco?.frame) avatar.classList.add('avatar--framed', `avatar--f-${deco.frame}`);
    }
    if (name) name.style.color = deco?.color || '';
  };
  // Tepadagi hisob belgisi (va menyusi) — bezak bilan
  function paintMe(deco) {
    const chip = $('account-btn');
    if (!chip) return;
    Oyin.applyDeco($('my-avatar'), chip.querySelector('strong'), deco);
    Oyin.applyDeco(null, document.querySelector('#account-menu .menu__head strong'), deco);
    const small = chip.querySelector('small');
    small.dataset.role = small.dataset.role || small.textContent;
    small.textContent = deco?.title || small.dataset.role;
  }
  paintMe(APP.deco);

  async function decoCard(root) {
    const c = card('Profil bezagi', 'sparkles');
    const draw = (d) => {
      c.querySelectorAll('.deco-body').forEach((x) => x.remove());
      const now = { frame: d.frame, color: (d.colors.find((x) => x.id === d.color) || {}).hex, title: d.title ? (d.titles.find((x) => x.id === d.title) || {}).name : '' };
      paintMe(now); // tepada darhol ko'rinsin
      const body = el('div', 'deco-body');
      const prev = el('div', 'deco-prev');
      const av = avatarEl(APP.name, APP.avatar, 'avatar avatar--lg');
      const nm = el('strong', '', APP.name);
      Oyin.applyDeco(av, nm, now);
      const info = el('div', '');
      info.append(nm, el('small', 'muted', (d.titles.find((x) => x.id === d.title) || {}).name || 'Unvonsiz'));
      prev.append(av, info);
      body.append(prev, el('p', 'muted', `Profilda, reytingda, chatda va o'yinda ko'rinadi. Hamyoningiz: ${APP.role === 'owner' ? '$' : `${formatNumber(Math.floor(d.money))} so'm`}`));
      const set = (kind, id, x) => {
        if (!x.own && x.price && !window.confirm(`«${x.name}» — ${formatNumber(x.price)} so'm (o'yin puli). Olasizmi?`)) return;
        api('/api/deco', { method: 'POST', body: { kind, id } }).then(draw).catch(fail);
      };
      const group = (title, kind, list, cur, look) => {
        body.append(el('h3', 'deco-h', title));
        const g = el('div', 'deco-grid');
        list.forEach((x) => {
          const b = el('button', `deco-item${x.id === cur ? ' is-on' : ''}${x.own ? '' : ' is-locked'}`);
          b.type = 'button';
          b.append(look(x), el('span', '', x.name), el('small', 'muted', x.id === cur ? 'Kiyilgan ✓' : x.own ? '' : `${formatNumber(x.price)} so'm`));
          b.addEventListener('click', () => set(kind, x.id, x));
          g.append(b);
        });
        body.append(g);
      };
      group('Ramka', 'frame', d.frames, d.frame, (x) => { const a = avatarEl(APP.name, APP.avatar); if (x.id) a.classList.add('avatar--framed', `avatar--f-${x.id}`); return a; });
      group('Ism rangi', 'color', d.colors, d.color, (x) => { const s = el('strong', '', 'Aa'); if (x.hex) s.style.color = x.hex; return s; });
      body.append(el('h3', 'deco-h', 'Unvon'));
      const tg = el('div', 'deco-grid deco-grid--titles');
      [{ id: '', name: 'Unvonsiz', about: '', own: true }, ...d.titles].forEach((x) => {
        const b = el('button', `deco-item${x.id === d.title ? ' is-on' : ''}${x.own ? '' : ' is-locked'}`);
        b.type = 'button';
        b.disabled = !x.own;
        b.append(el('strong', '', x.name), el('small', 'muted', x.own ? x.about : `🔒 ${x.about}${x.need > 1 ? ` (${x.have}/${x.need})` : ''}`));
        b.addEventListener('click', () => api('/api/deco', { method: 'POST', body: { kind: 'title', id: x.id } }).then(draw).catch(fail));
        tg.append(b);
      });
      body.append(tg);
      c.append(body);
    };
    try {
      draw(await api('/api/deco'));
      root.replaceChildren(c);
    } catch (err) { handleAuthError(err); }
  }

  const extra = Oyin.extraLoaders || (Oyin.extraLoaders = {});
  const prevProfile = extra.profile;
  extra.profile = async (param) => {
    await prevProfile?.(param);
    const root = $('profile-extra3');
    if (!root) return;
    root.replaceChildren();
    const uid = Number(param) || APP.id;
    if (!isOwner && uid === APP.id) {
      const a = el('a', 'btn btn--primary', "👑 Profilimni bezash: ramka, ism rangi, unvon");
      a.href = '#deco';
      root.append(a);
    }
    if (isOwner && uid) {
      // Admin qilish: «Ball berish» bo'limi ochiladi, unvoni «🛡️ Admin»
      const ad = card('Admin', 'shield');
      const adBody = el('div', '');
      ad.append(el('p', 'muted', "Admin o'quvchi hammaga e'lon yuboradi (30 daqiqada bir) va o'yin chatida qoida buzganni 5–30 daqiqaga jim qiladi. Ismi ostida «🛡️ Admin» chiqadi."), adBody);
      const drawAdmin = (on) => {
        adBody.replaceChildren(el('p', '', on ? '🛡️ Bu o\'quvchi — admin' : 'Oddiy o\'quvchi'),
          btn(on ? 'Adminlikni olib tashlash' : '🛡️ Admin qilish', on ? 'btn--ghost' : 'btn--primary', () => api(`/api/users/${uid}/admin`, { method: 'POST', body: { on: !on } })
            .then((r) => drawAdmin(r.admin)).catch(fail)));
      };
      api(`/api/users/${uid}/admin`).then((r) => drawAdmin(r.admin)).catch(() => {});
      root.append(ad);
      const c = card('Ota-ona uchun Telegram', 'send');
      c.append(el('p', 'muted', "Havolani ota-onaga yuboring: botni ochib «Start» bossa, har yakshanba hisobot boradi."));
      const out = el('div', '');
      c.append(btn('Havola olish', 'btn--primary', () => api(`/api/users/${uid}/tg-link`).then((r) => {
        const inp = el('input', 'input-plain');
        inp.readOnly = true;
        inp.value = r.url;
        out.replaceChildren(inp, btn('Nusxa olish', 'btn--ghost', (e) => { navigator.clipboard?.writeText(r.url); e.target.textContent = 'Olindi ✓'; }));
      }).catch(fail)), out);
      root.append(c);
    }
  };

  // ---- Reyting: haftaning eng zo'ri va uning sovg'asi ----
  const prevRating = extra.rating;
  extra.rating = async () => {
    await prevRating?.();
    const bar = $('rating-groups');
    if (!bar) return;
    let box = $('weekly-top');
    try {
      const { top } = await api('/api/weekly-top');
      if (!top) { box?.remove(); return; }
      if (!box) {
        box = el('div', 'weekly-top');
        box.id = 'weekly-top';
        bar.before(box);
      }
      box.replaceChildren(el('strong', '', `🏆 Haftaning eng zo'ri: ${top.name}${top.me ? ' (siz!)' : ''}`),
        el('span', '', `Sovg'a: ${top.gift}. Har dushanba reytingdagi 1-o'ringa tasodifiy sovg'a va 2 kunlik 🛡️ Adminlik beriladi.`));
    } catch { /* keyin */ }
  };

  // ---- 🛡️ Admin bo'limi: e'lon va chatda jim qilish ----
  if (APP.admin) {
    const loadAdmin = async () => {
      const root = $('admin-root');
      if (!root) return;
      let d;
      try { d = await api('/api/admin'); } catch (err) { fail(err); return; }
      root.replaceChildren();
      const c1 = card("📢 Hammaga e'lon", 'megaphone');
      const ta = el('textarea', 'input-plain');
      ta.rows = 3;
      ta.maxLength = 200;
      ta.placeholder = "Masalan: Bugun 17:00 da o'yinda drift musobaqasi!";
      const send = btn("E'lon yuborish", 'btn--primary', () => api('/api/admin/announce', { method: 'POST', body: { text: ta.value } })
        .then(() => { window.alert("E'lon hammaga yuborildi 📢"); loadAdmin(); }).catch(fail));
      send.disabled = d.next_announce > 0;
      c1.append(el('p', 'muted', d.next_announce > 0 ? `Keyingi e'lon ${Math.ceil(d.next_announce / 60)} daqiqadan keyin.` : "Hamma o'quvchiga bildirishnoma va o'yin chatiga boradi. 30 daqiqada bitta."), ta, send);
      const c2 = card('🔇 Chat tartibi', 'shield');
      c2.append(el('p', 'muted', "O'yin chatida so'kingan yoki xalaqit bergan o'quvchini vaqtincha jim qiling. Hamma ko'radi kim jim qilingani."));
      const sel = el('select', 'input-plain');
      try {
        const { people } = await api('/api/game/people');
        people.filter((p) => !p.me && p.key !== 'owner').forEach((p) => { const o = el('option', '', p.name); o.value = p.key; sel.append(o); });
      } catch { /* bo'sh */ }
      const why = el('input', 'input-plain');
      why.placeholder = 'Sabab (masalan: so\'kindi)';
      why.maxLength = 80;
      const row = el('div', 'admin-mute');
      d.minutes.forEach((m) => row.append(btn(`${m} daqiqa`, 'btn--ghost', () => api('/api/admin/mute', { method: 'POST', body: { key: sel.value, minutes: m, reason: why.value } })
        .then(() => loadAdmin()).catch(fail))));
      c2.append(sel, why, row);
      if (d.mutes.length) {
        c2.append(el('h3', '', 'Hozir jim qilinganlar'));
        d.mutes.forEach((m) => {
          const r = el('div', 'admin-mute');
          r.append(el('span', '', `${m.name} — yana ${Math.ceil(m.left)} daq. (${m.by}: ${m.reason})`),
            btn('Ochish', 'btn--ghost', () => api('/api/admin/mute', { method: 'POST', body: { key: m.key, off: true } }).then(() => loadAdmin()).catch(fail)));
          c2.append(r);
        });
      }
      root.append(c1, c2);
    };
    Oyin.viewLoaders.admin = loadAdmin;
  }

  // ================= 8. Baho berish =================
  const stars = (n) => '★★★★★'.slice(0, Math.round(n)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(n));
  Oyin.peerBox = (hwId, label) => {
    const wrap = el('details', 'peer');
    const sum = el('summary', '', label || "⭐ Boshqalarning ishi — baho berish");
    const body = el('div', 'peer__body');
    wrap.append(sum, body);
    const load = async () => {
      body.replaceChildren(el('p', 'muted', 'Yuklanmoqda…'));
      try {
        const d = await api(`/api/homeworks/${hwId}/peers`);
        body.replaceChildren();
        if (!d.on && !isOwner) { body.append(el('p', 'muted', "Ustoz baho berishni o'chirib qo'ygan")); return; }
        if (d.locked) { body.append(el('p', 'muted', "Avval o'z ishingizni topshirib, tekshirtiring — keyin boshqalarnikini ko'rasiz")); return; }
        if (!d.items.length) body.append(el('p', 'muted', "Hali tekshirilgan ish yo'q"));
        d.items.forEach((x) => {
          const r = el('div', 'peer-row');
          const info = el('div', 'peer-row__info');
          info.append(el('strong', '', `${x.name}${x.mine ? ' (siz)' : ''}`), el('small', 'muted', x.n ? `${stars(x.avg)} ${x.avg} · ${x.n} ta baho` : "Hali baho yo'q"));
          r.append(avatarEl(x.name, x.avatar, 'avatar avatar--sm'), info, btn(x.mine ? 'Izohlar' : x.my ? `${x.my}★ · ochish` : "Ko'rish", 'btn--ghost btn--sm', () => showPeer(x.id, load)));
          body.append(r);
        });
      } catch (err) { if (!handleAuthError(err)) body.replaceChildren(el('p', 'muted', err.message)); }
    };
    wrap.addEventListener('toggle', () => { if (wrap.open) load(); });
    return wrap;
  };

  async function showPeer(id, after) {
    let d;
    try { d = await api(`/api/peers/${id}`); } catch (err) { fail(err); return; }
    const dlg = el('dialog', 'dialog site-dialog');
    const box = el('div', 'dialog__body');
    box.append(el('h2', '', `${d.name}ning ishi`));
    const html = d.files.filter((f) => /\.html?$/i.test(f.name));
    const css = d.files.filter((f) => /\.css$/i.test(f.name)).map((f) => f.text).join('\n');
    if (html.length) {
      const out = el('div', 'code-out');
      const f = el('iframe', 'code-preview');
      f.setAttribute('sandbox', '');
      f.title = 'Natija';
      f.srcdoc = `${html[0].text}<style>${css.replace(/<\/style/gi, '')}</style>`;
      out.append(f);
      box.append(out);
    }
    d.files.forEach((f) => {
      const x = el('details', '');
      x.append(el('summary', '', f.name), el('pre', 'code-pre', f.text));
      box.append(x);
    });
    if (!d.files.length) {
      box.append(el('p', 'muted', "Ko'rish uchun faylni yuklab oling:"));
      d.all_files.forEach((name, i) => { const a = el('a', 'file-chip', name); a.href = `/api/submissions/${id}/files/${i}`; a.setAttribute('download', name); box.append(a); });
    }
    if (!d.mine) {
      const my = d.reviews.find((r) => r.me);
      let val = my ? my.stars : 0;
      const line = el('div', 'star-pick');
      const paint = () => [...line.children].forEach((b, i) => { b.textContent = i < val ? '★' : '☆'; b.setAttribute('aria-pressed', String(i < val)); });
      for (let i = 1; i <= 5; i += 1) {
        const b = el('button', '', '☆');
        b.type = 'button';
        b.setAttribute('aria-label', `${i} yulduz`);
        b.addEventListener('click', () => { val = i; paint(); });
        line.append(b);
      }
      paint();
      const t = el('textarea', 'textarea');
      t.rows = 2;
      t.maxLength = 300;
      t.placeholder = "Nimasi yaxshi, nimani yaxshilash kerak? (10 belgidan ko'p yozsangiz +1 000 so'm)";
      t.value = my ? my.text : '';
      box.append(line, t, btn('Baho berish', 'btn--primary', () => {
        if (!val) { window.alert("Yulduz tanlang"); return; }
        api(`/api/peers/${id}`, { method: 'POST', body: { stars: val, text: t.value } }).then((r) => { dlg.close(); after?.(); if (r.pay) window.alert(`Rahmat! +${formatNumber(r.pay)} so'm`); }).catch(fail);
      }));
    }
    d.reviews.forEach((r) => {
      const row = el('div', 'group-row');
      row.append(el('span', '', `${stars(r.stars)} ${r.name}${r.text ? `: ${r.text}` : ''}`));
      if (isOwner || r.me) row.append(btn("O'chirish", 'btn--ghost btn--sm', () => api(`/api/peer-reviews/${r.id}`, { method: 'DELETE' }).then(() => { dlg.close(); after?.(); }).catch(fail)));
      box.append(row);
    });
    box.append(btn('Yopish', 'btn--ghost', () => dlg.close()));
    dlg.append(box);
    document.body.append(dlg);
    dlg.addEventListener('close', () => dlg.remove());
    dlg.showModal();
  }

  // ================= AI natijani o'qib beradi (ElevenLabs yoki brauzerning o'zbekcha ovozi) =================
  const uzVoice = () => ('speechSynthesis' in window ? window.speechSynthesis.getVoices().find((v) => /^uz/i.test(v.lang)) : null);
  if ('speechSynthesis' in window) window.speechSynthesis.getVoices(); // ro'yxat keyinroq yuklanadi
  let playing = null;
  Oyin.speakBox = (sub) => {
    if (sub.status !== 'checked' || !(sub.feedback || (sub.mistakes && sub.mistakes.length))) return document.createDocumentFragment();
    const w = el('div', 'voice speak');
    const b = btn("🔊 AI o'qib bersin", 'btn--ghost', go);
    w.append(b);
    async function go() {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      b.disabled = true;
      b.textContent = '🔊 Tayyorlanyapti…';
      try {
        const r = await api(`/api/submissions/${sub.id}/speech`, { method: 'POST' });
        if (r.url) {
          const a = el('audio', 'voice-player');
          a.controls = true;
          a.src = r.url;
          a.addEventListener('play', () => { if (playing && playing !== a) playing.pause(); playing = a; });
          w.replaceChildren(a);
          a.play().catch(() => {});
          return;
        }
        const v = uzVoice();
        if (!v) throw new Error(isOwner ? "Avval Sozlamalar → «AI ovozi (ElevenLabs)» ga kalitni qo'ying" : "Ovoz hali yoqilmagan — ustozga ayting");
        const u = new SpeechSynthesisUtterance(r.text);
        u.voice = v;
        u.lang = v.lang;
        window.speechSynthesis.speak(u);
      } catch (err) { fail(err); }
      b.disabled = false;
      b.textContent = "🔊 AI o'qib bersin";
    }
    return w;
  };

  // ================= 13. Ovozli izoh =================
  function player(subId) {
    const a = el('audio', 'voice-player');
    a.controls = true;
    a.preload = 'none';
    a.src = `/api/submissions/${subId}/voice?t=${Date.now()}`;
    return a;
  }
  Oyin.voiceBox = (sub) => {
    const w = el('div', 'voice');
    if (!isOwner) {
      if (!sub.voice) return document.createDocumentFragment();
      w.append(el('strong', '', '🎤 Ustozning ovozli izohi'), player(sub.id));
      return w;
    }
    let rec = null;
    let timer = null;
    const draw = () => {
      w.replaceChildren();
      const b = btn('🎤 Ovozli izoh yozish', 'btn--ghost', start);
      w.append(b);
      if (sub.voice) {
        w.append(player(sub.id), btn("O'chirish", 'btn--ghost btn--sm', () => window.confirm("Ovozli izoh o'chirilsinmi?") && api(`/api/submissions/${sub.id}/voice`, { method: 'DELETE' }).then(() => { sub.voice = false; draw(); }).catch(fail)));
        b.textContent = '🎤 Qayta yozish';
      }
    };
    async function start() {
      if (!navigator.mediaDevices || !window.MediaRecorder) { window.alert("Brauzeringiz ovoz yozishni qo'llamaydi"); return; }
      let stream;
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { window.alert('Mikrofonga ruxsat bering'); return; }
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((m) => MediaRecorder.isTypeSupported(m)) || '';
      rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), audioBitsPerSecond: 48000 });
      const parts = [];
      let sec = 0;
      let keep = true;
      const stop = btn('⏹ Tugatish', 'btn--primary', () => rec.stop());
      const label = el('strong', 'voice__rec', '🔴 0:00');
      w.replaceChildren(label, stop, btn('Bekor', 'btn--ghost', () => { keep = false; rec.stop(); }));
      rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      rec.onstop = async () => {
        clearInterval(timer);
        stream.getTracks().forEach((t) => t.stop());
        if (!keep) { draw(); return; }
        const type = (rec.mimeType || mime || 'audio/webm').split(';')[0];
        const form = new FormData();
        form.append('audio', new File([new Blob(parts, { type })], 'izoh', { type }));
        w.replaceChildren(el('span', 'muted', 'Yuborilmoqda…'));
        try {
          await api(`/api/submissions/${sub.id}/voice`, { method: 'POST', form });
          sub.voice = true;
        } catch (err) { fail(err); }
        draw();
      };
      rec.start();
      timer = setInterval(() => {
        sec += 1;
        label.textContent = `🔴 ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} / 2:00`;
        if (sec >= 120) rec.stop();
      }, 1000);
    }
    draw();
    return w;
  };

  // ================= Sozlamalar (owner) =================
  viewLoaders.settings = async () => {
    const root = $('settings-root');
    if (!root || !isOwner) return;
    root.replaceChildren();
    // Mini app (neon poyga va AI): Vercel'dagi havolani shu yerga qo'ysa, botdagi tugmalar o'shani ochadi
    const miniLink = (m) => {
      const w = el('div', 'tg-own');
      if (!m) return w;
      const inp = el('input', 'input-plain'), out = el('div', 'muted', m.url ? '' : "Hozir botdagi «O'yinni ochish» tugmasi saytdagi nusxasini ochadi. Vercel havolasini qo'ysangiz, o'shani ochadi.");
      inp.type = 'url'; inp.value = m.url; inp.placeholder = 'https://neon-poyga.vercel.app'; inp.setAttribute('aria-label', 'Mini app havolasi');
      const line = el('div', 'btn-line');
      const save = btn('Saqlash', 'btn--primary', () => {
        save.disabled = true;
        api('/api/telegram/mini', { method: 'POST', body: { url: inp.value.trim() } }).then((r) => { out.textContent = r.note || 'Saqlandi'; inp.value = r.mini.url; }).catch(fail).finally(() => { save.disabled = false; });
      });
      line.append(save);
      if (m.own) { const a = el('a', 'btn btn--ghost', "O'yinni ko'rish"); a.href = m.url || m.own; a.target = '_blank'; a.rel = 'noopener'; line.append(a); }
      w.append(el('h4', '', `Mini app: neon poyga va AI${m.users ? ` — ${m.users} kishi o'ynagan` : ''}`), inp, line, out);
      return w;
    };
    const c = card('Telegram bot: ota-onaga hisobot, viktorina kodi, sizga AI xabarlari', 'send');
    const draw = (d) => {
      [...c.children].slice(1).forEach((x) => x.remove());
      if (!d.connected) {
        const ol = el('ol', 'muted steps');
        ["Telegramda @BotFather ni oching va /newbot yozing", 'Botga nom bering — u sizga uzun token beradi', "Tokenni pastga qo'ying va «Ulash»ni bosing"].forEach((t) => ol.append(el('li', '', t)));
        const inp = el('input', 'input-plain');
        inp.type = 'password';
        inp.autocomplete = 'off';
        inp.placeholder = 'Bot tokeni';
        c.append(ol, inp, btn('Ulash', 'btn--primary', (e) => {
          e.target.disabled = true;
          api('/api/telegram', { method: 'POST', body: { token: inp.value } }).then(draw).catch((err) => { e.target.disabled = false; fail(err); });
        }));
        return;
      }
      c.append(el('p', '', `✅ Ulangan: @${d.username}`));
      if (d.owner?.queued) c.append(el('p', 'muted', `🕓 Navbatda ${d.owner.queued} ta xabar: Telegram'ga yo'l ochilganda o'zi ketadi`));
      const fixOut = el('div', 'muted');
      const fix = el('div', 'btn-line');
      fix.append(btn('🔄 Botni yangilash (menyu va ulanish)', 'btn--ghost', (e) => {
        e.target.disabled = true;
        fixOut.textContent = 'Tekshirilmoqda…';
        api('/api/telegram/refresh', { method: 'POST' }).then((r) => {
          fixOut.replaceChildren(...r.lines.map((t) => el('div', '', t)), el('div', 'muted', r.hint));
        }).catch((err) => { fixOut.textContent = ''; fail(err); }).finally(() => { e.target.disabled = false; });
      }));
      c.append(fix, fixOut, miniLink(d.owner?.mini));
      // Owner'ning o'z Telegrami: AI xabarlari, shikoyatlar va «Ustozga xabar»lar keladi
      const o = d.owner || { linked: false, kinds: [] };
      // Havola bir martalik: birinchi bo'lib ochib «Start»ni bosgan Telegram botda owner bo'ladi
      const ownerLink = (label, cls) => {
        const wrap = el('div', 'tg-own');
        wrap.append(btn(label, cls, (e) => {
          e.target.disabled = true;
          api('/api/telegram/owner-link', { method: 'POST' }).then((r) => {
            const inp = el('input', 'input-plain');
            inp.readOnly = true;
            inp.value = r.url;
            inp.addEventListener('focus', () => inp.select());
            const go = el('a', 'btn btn--primary', 'Telegramda ochish');
            go.href = r.url;
            go.target = '_blank';
            go.rel = 'noopener';
            const line = el('div', 'btn-line');
            line.append(go, btn('Nusxa olish', 'btn--ghost', (x) => { navigator.clipboard?.writeText(r.url); x.target.textContent = 'Olindi ✓'; }),
              btn('Ulandimi? Tekshirish', 'btn--ghost', () => api('/api/telegram').then(draw).catch(fail)));
            wrap.replaceChildren(el('p', '', "👑 Havolani oching va «Start»ni bosing — o'sha Telegram botda owner bo'ladi."), inp, line,
              el('p', 'muted', "Havola 15 daqiqa va faqat bir marta ishlaydi. Uni hech kimga bermang: kim birinchi ochsa, o'sha owner bo'lib, hammaning hisobini ko'radi."));
          }).catch((err) => { e.target.disabled = false; fail(err); });
        }));
        return wrap;
      };
      c.append(el('h3', 'deco-h', '👑 Botda owner'));
      if (!o.linked) {
        c.append(el('p', 'muted', "Owner botda «📊 Hisobot»ni bossa, hammaning hisobi chiqadi. AI xabarlari, shikoyatlar va botga yozilgan xabarlar ham unga keladi (saytda ham qoladi)."),
          ownerLink('👑 Owner havolasini olish', 'btn--primary'));
      } else {
        c.append(el('p', '', `✅ Owner Telegrami: ${o.name || 'siz'} · botdan ${o.users} kishi foydalanmoqda`),
          el('p', 'muted', "Botda «📊 Hisobot»ni bossangiz, hammaning hisobi chiqadi."));
        o.kinds.forEach((k) => {
          const kl = el('label', 'pick');
          const kc = el('input', '');
          kc.type = 'checkbox';
          kc.checked = k.on;
          kc.addEventListener('change', () => {
            const on = [...c.querySelectorAll('input[data-kind]')].filter((x) => x.checked).map((x) => x.dataset.kind);
            api('/api/telegram/owner', { method: 'POST', body: { kinds: on } }).catch(fail);
          });
          kc.dataset.kind = k.id;
          kl.append(kc, el('span', '', k.label));
          c.append(kl);
        });
        const line1 = el('div', 'btn-line');
        line1.append(btn('Sinov xabari', 'btn--ghost', (e) => api('/api/telegram/owner/test', { method: 'POST' }).then(() => { e.target.textContent = 'Yuborildi ✓'; }).catch(fail)),
          btn('Uzish', 'btn--ghost', () => window.confirm("Bu Telegram botda owner bo'lmay qoladi va xabarlar kelishi to'xtaydi. Uzilsinmi?") && api('/api/telegram/owner', { method: 'DELETE' }).then(() => api('/api/telegram')).then(draw).catch(fail)));
        c.append(line1, ownerLink("Ownerni boshqa Telegramga o'tkazish", 'btn--ghost'), el('p', 'muted', "Kimdir botga «✍️ Ustozga xabar» yozsa, Telegramingizga keladi — o'sha xabarga «Reply» qilib javob bersangiz, bot unga yetkazadi."));
      }
      c.append(el('h3', 'deco-h', '👨‍👩‍👧 Ota-onalarga haftalik hisobot'));
      const l = el('label', 'pick');
      const cb = el('input', '');
      cb.type = 'checkbox';
      cb.checked = d.on;
      cb.addEventListener('change', () => api('/api/telegram/toggle', { method: 'POST', body: { on: cb.checked } }).then(draw).catch(fail));
      l.append(cb, el('span', '', 'Har yakshanba 18:00 da hisobot yuborilsin'));
      c.append(l);
      const line = el('div', 'btn-line');
      line.append(btn('Hozir hammaga yuborish', 'btn--primary', () => window.confirm(`${d.parents.length} ta ota-onaga hozir hisobot yuborilsinmi?`) && api('/api/telegram/send', { method: 'POST' }).then((r) => window.alert(`Yuborildi: ${r.sent} ta${r.queued ? `\nNavbatda: ${r.queued} ta — Telegram'ga yo'l ochilganda o'zi ketadi` : ''}`)).catch(fail)),
        btn('Botni uzish', 'btn--ghost', () => window.confirm('Bot uzilsinmi?') && api('/api/telegram', { method: 'DELETE' }).then(draw).catch(fail)));
      c.append(line, el('h3', 'deco-h', "Ota-onaga havola"));
      const sel = el('select', 'input-plain');
      sel.append(new Option("O'quvchini tanlang", ''));
      d.students.forEach((s) => sel.append(new Option(s.name, s.id)));
      const out = el('input', 'input-plain');
      out.readOnly = true;
      out.placeholder = "Havola shu yerda chiqadi — ota-onaga yuboring";
      sel.addEventListener('change', () => sel.value && api(`/api/users/${sel.value}/tg-link`).then((r) => { out.value = r.url; out.select(); }).catch(fail));
      c.append(sel, out, btn('Nusxa olish', 'btn--ghost', (e) => { if (out.value) { navigator.clipboard?.writeText(out.value); e.target.textContent = 'Olindi ✓'; } }));
      c.append(el('h3', 'deco-h', `Ulangan ota-onalar: ${d.parents.length}`));
      d.parents.forEach((p) => {
        const r = el('div', 'group-row');
        r.append(el('span', '', `${p.student} — ${p.name}`), btn('Uzish', 'btn--ghost btn--sm', () => api(`/api/telegram/parents/${p.id}`, { method: 'DELETE' }).then(draw).catch(fail)));
        c.append(r);
      });
    };
    root.append(c);
    try { draw(await api('/api/telegram')); } catch (err) { handleAuthError(err); }
    Oyin.signinSettings?.(root);
    // ElevenLabs: uy vazifa natijasini o'qib berish
    const v = card("AI ovozi (ElevenLabs): uy vazifa natijasini o'qib beradi", 'volume');
    const drawV = (d) => {
      [...v.children].slice(1).forEach((x) => x.remove());
      const key = el('input', 'input-plain');
      key.type = 'password';
      key.autocomplete = 'off';
      key.placeholder = d.connected ? "Yangi kalit (almashtirish uchun)" : 'ElevenLabs API kaliti';
      const save = (body, b) => {
        b.disabled = true;
        const old = b.textContent;
        b.textContent = 'Sinab ko\'rilyapti…';
        api('/api/tts', { method: 'POST', body }).then((r) => { drawV(r); new Audio(r.audio).play().catch(() => {}); APP.tts = true; }).catch((err) => { b.disabled = false; b.textContent = old; fail(err); });
      };
      if (!d.connected) {
        const ol = el('ol', 'muted steps');
        ['elevenlabs.io saytida hisob oching', 'Developers → API Keys → Create key («Text to Speech» ruxsati bilan)', "Kalitni pastga qo'ying va «Saqlash»ni bosing — darhol bitta gap o'qib beradi"].forEach((t) => ol.append(el('li', '', t)));
        v.append(ol, key, btn('Saqlash', 'btn--primary', (e) => save({ key: key.value }, e.target)));
        return;
      }
      v.append(el('p', '', `✅ Ulangan${d.env ? ' (.env faylidan)' : ''}. O'quvchi uy vazifasida «🔊 AI o'qib bersin» tugmasini ko'radi.`));
      if (d.usage) v.append(el('p', 'muted', `Bu oy ishlatildi: ${formatNumber(d.usage.used)} / ${formatNumber(d.usage.limit)} belgi`));
      v.append(el('p', 'muted', `Har natija bir marta o'qiladi va saqlanadi — qayta tinglash limitni yemaydi. O'quvchi kuniga ${d.per_day} ta yangi natija o'qitadi.`));
      let pick;
      if (d.voices.length) {
        pick = el('select', 'input-plain');
        d.voices.forEach((x) => pick.append(new Option(x.name, x.id)));
        if (!d.voices.some((x) => x.id === d.voice)) pick.append(new Option('Hozirgi ovoz', d.voice));
      } else {
        pick = el('input', 'input-plain');
        pick.placeholder = 'Voice ID';
      }
      pick.value = d.voice;
      v.append(el('h3', 'deco-h', 'Ovoz'), pick, btn("Shu ovozni saqlash va eshitib ko'rish", 'btn--primary', (e) => save({ voice: pick.value }, e.target)));
      if (!d.env) {
        v.append(el('h3', 'deco-h', 'Kalit'), key);
        const line = el('div', 'btn-line');
        line.append(btn('Kalitni almashtirish', 'btn--ghost', (e) => save({ key: key.value }, e.target)),
          btn("Kalitni o'chirish", 'btn--ghost', () => window.confirm("Kalit o'chirilsinmi?") && api('/api/tts', { method: 'DELETE' }).then((r) => { APP.tts = false; drawV(r); }).catch(fail)));
        v.append(line);
      }
    };
    root.append(v);
    api('/api/tts').then(drawV).catch(handleAuthError);
    // AI boshqaruvchi: qaysi AI ishlayapti, qaysi biri band, kim almashtirildi
    const bx = card('AI boshqaruvchi', 'bot');
    bx.classList.add('ai-boss');
    const ago = (s) => (s < 60 ? 'hozir' : s < 3600 ? `${Math.round(s / 60)} daqiqa oldin` : s < 86400 ? `${Math.round(s / 3600)} soat oldin` : `${Math.round(s / 86400)} kun oldin`);
    const wait = (s) => (s < 60 ? `${s} soniyadan` : s < 5400 ? `${Math.ceil(s / 60)} daqiqadan` : `${Math.round(s / 3600)} soatdan`);
    const drawB = (d) => {
      [...bx.children].slice(1).forEach((x) => x.remove());
      bx.append(el('p', 'muted', "Bir AI band bo'lsa yoki limiti tugasa, boshqasini o'zi ishga qo'yadi. Kimni qo'yishni saytning o'zi hal qiladi, buning uchun boshqa AI'dan so'ramaydi. Google yangi «Flash» model chiqarsa, sinab ko'rib ro'yxatga o'zi qo'shadi."));
      const now = el('div', 'ai-boss__now');
      [['Uy vazifani tekshiradi', d.strong], ['Chatda javob beradi', d.fast], ['Navbatdagi uy vazifalar', `${d.queue} ta`]].forEach(([k, v]) => {
        const c = el('div', '');
        c.append(el('small', 'muted', k), el('strong', v ? '' : 'is-off', v || 'Hamma AI band'));
        now.append(c);
      });
      const list = el('ul', 'ai-boss__list');
      d.items.forEach((x) => {
        const [cls, text] = !x.linked ? ['off', "kalit yo'q"]
          : x.why ? ['rest', `${x.why} · ${wait(x.left)} keyin yana sinaladi`]
            : x.ok === null ? ['new', 'hali sinalmagan'] : ['ok', `ishlayapti · ${(x.ms / 1000).toFixed(1)} s`];
        const li = el('li', `is-${cls}`);
        li.append(el('i', ''), el('b', '', x.title + (x.new ? ' 🆕' : '')), el('span', '', text));
        list.append(li);
      });
      bx.append(now, list, btn('Hammasini hozir tekshirish', 'btn--primary', (e) => {
        const b = e.target;
        b.disabled = true;
        b.textContent = 'Tekshirilyapti… (20 soniyagacha)';
        api('/api/ai/manager/check', { method: 'POST' }).then(drawB)
          .catch((err) => { b.disabled = false; b.textContent = 'Hammasini hozir tekshirish'; fail(err); });
      }));
      if (d.log.length) {
        bx.append(el('h3', 'deco-h', "Nimalarni o'zgartirdi"));
        const lg = el('ul', 'ai-boss__log');
        d.log.forEach((x) => { const li = el('li', ''); li.append(el('span', '', x.text), el('small', 'muted', ago(x.ago))); lg.append(li); });
        bx.append(lg);
      }
    };
    root.append(bx);
    api('/api/ai/manager').then(drawB).catch(handleAuthError);
    // Zaxira AI kalitlari: ChatGPT va Qwen
    const zx = card('Zaxira AI kalitlari: ChatGPT va Qwen', 'sparkles');
    zx.classList.add('ai-backup');
    const drawZ = (d) => {
      [...zx.children].slice(1).forEach((x) => x.remove());
      zx.append(el('p', 'muted', "Asosiy Gemini band bo'lsa, ChatGPT javob beradi, u ham bo'lmasa Qwen. Shu payt boshqaruvchi navbatdagi Gemini'ni tayyorlaydi. Kalitlar faqat serverda saqlanadi — bu yerda faqat oxirgi 4 belgisi ko'rinadi."));
      zx.append(el('p', '', d.gemini ? '1) Gemini — ✅ ulangan' : "1) Gemini — ❌ kalit yo'q (.env faylida GEMINI_API_KEY)"));
      if (d.last) zx.append(el('p', 'muted', `Oxirgi marta zaxiradan javob berdi: ${d.last.provider} (${d.last.model}), ${d.last.ago < 60 ? `${d.last.ago} s` : `${Math.round(d.last.ago / 60)} daq`} oldin`));
      d.providers.forEach((p, i) => {
        const box = el('div', 'ai-backup__row');
        box.append(el('h3', 'deco-h', `${i + 2}) ${p.title} — ${p.connected ? `✅ ulangan (…${p.tail})${p.env ? ' · .env' : ''}${p.resting ? ' · ⏳ hozir limitda (kredit yoki daqiqalik limit)' : ''}` : "kalit yo'q"}`));
        const key = el('input', 'input-plain');
        key.type = 'password';
        key.autocomplete = 'off';
        key.placeholder = p.connected ? 'Yangi kalit (almashtirish uchun)' : `${p.title} API kaliti`;
        const model = el('input', 'input-plain');
        model.value = p.model;
        model.placeholder = `Model (odatda ${p.default_model})`;
        const base = el('input', 'input-plain');
        base.value = p.base;
        base.placeholder = p.default_base;
        const link = el('a', 'muted', 'Kalitni shu yerdan olasiz ↗');
        link.href = p.keys_url;
        link.target = '_blank';
        link.rel = 'noopener';
        if (!p.env) box.append(key);
        box.append(el('small', 'muted', 'Model'), model);
        if (p.id === 'qwen') box.append(el('small', 'muted', "Manzil (Xitoy hisobi: https://dashscope.aliyuncs.com/compatible-mode/v1)"), base);
        const line = el('div', 'btn-line');
        line.append(btn('Saqlash va sinash', 'btn--primary', (e) => {
          const b = e.target;
          b.disabled = true;
          const old = b.textContent;
          b.textContent = "Sinab ko'rilyapti…";
          api('/api/ai/backup', { method: 'POST', body: { provider: p.id, key: key.value, model: model.value, base: p.id === 'qwen' ? base.value : '' } })
            .then((r) => { drawZ(r); (Oyin.sx?.toast || window.alert)(r.tested); })
            .catch((err) => { b.disabled = false; b.textContent = old; fail(err); });
        }));
        if (p.connected && !p.env) {
          line.append(btn("Kalitni o'chirish", 'btn--ghost', () => window.confirm(`${p.title} kaliti o'chirilsinmi?`)
            && api('/api/ai/backup/remove', { method: 'POST', body: { provider: p.id } }).then(drawZ).catch(fail)));
        }
        box.append(line, link);
        zx.append(box);
      });
    };
    root.append(zx);
    api('/api/ai/backup').then(drawZ).catch(handleAuthError);
    const p = card('Baho berish', 'star');
    const l = el('label', 'pick');
    const cb = el('input', '');
    cb.type = 'checkbox';
    l.append(cb, el('span', '', "O'quvchilar bir-birining uy ishini ko'rib, baho bersin (o'zi topshirgandan keyin)"));
    p.append(l);
    api('/api/homeworks/0/peers').then((d) => { cb.checked = d.on; }).catch(() => {});
    cb.addEventListener('change', () => api('/api/peer-settings', { method: 'POST', body: { on: cb.checked } }).catch(fail));
    root.append(p);
  };
  viewLoaders.deco = () => decoCard($('deco-root'));

  // ================= 30. Telefonga o'rnatish va bildirishnoma =================
  const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  let deferred = null;
  const menu = $('account-menu');
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; paintInstall(); });
  window.addEventListener('appinstalled', () => { deferred = null; paintInstall(); });
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  let installBtn;
  let pushBtn;
  function paintInstall() { if (installBtn) installBtn.hidden = standalone() || !(deferred || ios); }
  if (menu) {
    const sep = menu.querySelector('.menu__sep');
    installBtn = el('button', 'menu__item');
    installBtn.type = 'button';
    installBtn.append(icon('download'), el('span', '', "Telefonga o'rnatish"));
    installBtn.addEventListener('click', async () => {
      if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; paintInstall(); } else if (ios) window.alert("Safari'da pastdagi «Ulashish» (⬆️) tugmasini bosing → «Bosh ekranga qo'shish».");
    });
    pushBtn = el('button', 'menu__item');
    pushBtn.type = 'button';
    pushBtn.append(icon('bell'), el('span', '', 'Bildirishnomani yoqish'));
    pushBtn.hidden = true;
    pushBtn.addEventListener('click', togglePush);
    menu.insertBefore(installBtn, sep);
    menu.insertBefore(pushBtn, sep);
    paintInstall();
    initPush();
    // chiqishda bu telefonga boshqa odamning xabari kelmasin
    $('logout-btn')?.addEventListener('click', () => {
      navigator.serviceWorker?.getRegistration().then((r) => r?.pushManager?.getSubscription()).then((s) => {
        if (s) fetch('/api/push/off', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: s.endpoint }), keepalive: true });
      }).catch(() => {});
    }, true);
  }
  async function currentSub() {
    const reg = await navigator.serviceWorker.ready;
    return { reg, sub: await reg.pushManager.getSubscription() };
  }
  async function initPush() {
    if (!canPush()) return;
    try {
      const { sub } = await currentSub();
      if (sub && Notification.permission === 'granted') await api('/api/push', { method: 'POST', body: { endpoint: sub.endpoint } }); // akkaunt almashgan bo'lsa ham to'g'ri odamga
      paintPush(Boolean(sub));
    } catch { paintPush(false); }
  }
  function paintPush(on) {
    pushBtn.hidden = false;
    pushBtn.dataset.on = on ? '1' : '';
    pushBtn.lastChild.textContent = on ? "Bildirishnomani o'chirish" : 'Bildirishnomani yoqish';
  }
  async function togglePush() {
    try {
      const { reg, sub } = await currentSub();
      if (sub) {
        await api('/api/push/off', { method: 'POST', body: { endpoint: sub.endpoint } });
        await sub.unsubscribe();
        paintPush(false);
        return;
      }
      if (await Notification.requestPermission() !== 'granted') { window.alert('Brauzer sozlamasida bildirishnomaga ruxsat bering'); return; }
      const { key } = await api('/api/push');
      const raw = atob(key.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(key.length / 4) * 4, '='));
      const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, (ch) => ch.charCodeAt(0)) });
      await api('/api/push', { method: 'POST', body: { endpoint: s.endpoint } });
      await api('/api/push/test', { method: 'POST' });
      paintPush(true);
    } catch (err) {
      if (!handleAuthError(err)) window.alert(err.message || "Bildirishnomani yoqib bo'lmadi");
    }
  }
})();
