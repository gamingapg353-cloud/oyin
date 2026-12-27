// Oy yakuni (video), «Birga 1000 km» jamoasi va G'oyalar: panelda ham, Mahalla menyusida ham ishlaydi. Server tomoni — py/oylik.py
(() => {
  const Oyin = window.Oyin || {};
  const api = (...a) => Oyin.api(...a);
  function h(sel, props, ...kids) {
    const [tag, ...cls] = sel.split('.');
    const n = document.createElement(tag || 'div');
    if (cls.length) n.className = cls.join(' ');
    if (props != null && (typeof props !== 'object' || props instanceof Node || Array.isArray(props))) { kids.unshift(props); props = null; }
    Object.entries(props || {}).forEach(([k, v]) => {
      if (v == null || v === false) return;
      if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k in n && k !== 'list') n[k] = v; else n.setAttribute(k, v === true ? '' : v);
    });
    kids.flat(9).forEach((c) => { if (c != null && c !== false) n.append(c instanceof Node ? c : document.createTextNode(String(c))); });
    return n;
  }
  const son = (v) => Math.round(v).toLocaleString('ru-RU').replace(/\u00a0/g, ' ');
  const kmYoz = (v) => (v < 100 ? String(Math.round(v * 10) / 10).replace('.', ',') : son(v));
  const xabar = (t, tur) => { const f = Oyin.sx?.toast || Oylik.toast; if (f) f(t, tur); };
  const xato = (e) => xabar(e.message || 'Xato', 'warn');
  const tugma = (cls, t, fn, qosh) => h(`button.${cls}`, { type: 'button', onclick: fn, ...qosh }, t);

  // =====================================================================
  //  Birga 1000 km
  // =====================================================================
  function jamoa(root) {
    const joy = h('div.oy');
    root.append(joy);
    const yubor = (amal, body) => api(`/api/oylik/jamoa/${amal}`, { method: 'POST', body: body || {} }).then(chiz).catch(xato);
    function chiz(d) {
      const j = d.jamoa, kun = Math.floor(d.qoldi / 86400), soat = Math.floor((d.qoldi % 86400) / 3600), bolaklar = [];
      bolaklar.push(h('p.oy-izoh', `Do'stlaringiz bilan jamoa tuzing va bir haftada birga ${son(d.maqsad)} km yuring. Mahalla, Neon shahar va Telegram'dagi poyga hisoblanadi. Hafta tugashiga ${kun ? `${kun} kun ` : ''}${soat} soat qoldi.`));
      d.takliflar.forEach((t) => bolaklar.push(h('div.oy-karta.oy-taklif', h('span', h('b', t.kim), ` sizni «${t.nom}» jamoasiga chaqirdi`),
        h('span.oy-tugmalar', tugma('btn.btn--primary.btn--sm', 'Qabul qilish', () => yubor('qabul', { id: t.id })), tugma('btn.btn--ghost.btn--sm', "Yo'q", () => yubor('rad', { id: t.id }))))));
      if (!j) {
        const nom = h('input.input', { type: 'text', maxLength: 24, placeholder: "Masalan: Yo'lbarslar", 'aria-label': 'Jamoa nomi' });
        nom.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') yubor('yarat', { nom: nom.value }); });
        bolaklar.push(h('div.oy-karta', h('h3', 'Jamoa tuzish'), h('p.oy-izoh', `Bu hafta o'zingiz ${kmYoz(d.km)} km yurdingiz.`), h('div.oy-qator', nom, tugma('btn.btn--primary', 'Tuzish', () => yubor('yarat', { nom: nom.value })))));
      } else {
        const foiz = Math.min(100, j.km / d.maqsad * 100), yol = h('div.oy-yol', { role: 'progressbar', 'aria-valuenow': Math.round(j.km), 'aria-valuemin': 0, 'aria-valuemax': d.maqsad, 'aria-label': 'Jamoa yurgan yo\'l' }, h('div.oy-yol__t', { style: `width:${foiz}%` }), h('span.oy-yol__m', { style: `left:${foiz}%` }, '🚗'));
        d.bosqich.forEach(([km]) => yol.append(h(`i.oy-yol__b${j.km >= km ? '.is-on' : ''}`, { style: `left:${km / d.maqsad * 100}%` })));
        const eng = Math.max(1, ...j.azo.map((a) => a.km));
        bolaklar.push(h('div.oy-karta', h('div.oy-bosh', h('h3', j.nom), h('strong', `${kmYoz(j.km)} / ${son(d.maqsad)} km`)), yol,
          h('div.oy-bosqich', d.bosqich.map(([km, pul]) => h(`span${j.km >= km ? '.is-on' : ''}`, h('b', `${son(km)} km`), `+${son(pul)} so'm`))),
          h('p.oy-izoh', `Mukofot bosqichda kamida ${d.hissa} km yurgan har bir a'zoga beriladi.`),
          h('ul.oy-azo', j.azo.map((a) => h('li', h('span', a.nom, a.key === j.ega ? h('small', ' boshliq') : '', a.key === d.men ? h('small', ' siz') : ''), h('span.oy-tasma', h('i', { style: `width:${a.km / eng * 100}%` })), h('b', `${kmYoz(a.km)} km`)))),
          j.kutilgan.length ? h('p.oy-izoh', `Javob kutilmoqda: ${j.kutilgan.join(', ')}`) : ''));
        if (j.azo.length < d.max) {
          bolaklar.push(h('div.oy-karta', h('h3', "Do'st chaqirish"), j.dostlar.length ? h('div.oy-dostlar', j.dostlar.map((q) => tugma('btn.btn--ghost.btn--sm', q.band ? `${q.nom} (boshqa jamoada)` : `+ ${q.nom}`, () => yubor('chaqir', { key: q.key }), { disabled: q.band })))
            : h('p.oy-izoh', "Chaqiradigan do'st qolmadi. O'yinda «Odamlar» tugmasidan yangi do'st qo'shing.")));
        }
        bolaklar.push(tugma('btn.btn--ghost.btn--sm.oy-chiq', 'Jamoadan chiqish', () => { if (window.confirm("Jamoadan chiqasizmi? Yurgan yo'lingiz jamoa hisobidan ayriladi.")) yubor('chiq'); }));
      }
      if (d.top.length) bolaklar.push(h('div.oy-karta', h('h3', 'Bu haftaning jamoalari'), h('ol.oy-top', d.top.map((t) => h(`li${t.men ? '.is-men' : ''}`, h('span', t.nom, h('small', ` ${t.azo} kishi`)), h('b', `${kmYoz(t.km)} km`))))));
      joy.replaceChildren(...bolaklar);
    }
    return api('/api/oylik/jamoa').then(chiz).catch(xato);
  }

  // =====================================================================
  //  G'oyalar
  // =====================================================================
  function goyalar(root) {
    const joy = h('div.oy'), S = { holat: '', tartib: 'ovoz', d: null };
    root.append(joy);
    const yukla = () => api('/api/oylik/goya').then((d) => { S.d = d; chiz(); }).catch(xato);
    const amal = (g, nima, body) => api(`/api/oylik/goya/${g.id}/${nima}`, { method: 'POST', body: body || {} }).then(yukla).catch(xato);
    const sarlavha = h('input.input', { type: 'text', maxLength: 80, placeholder: "Masalan: qishda chana poygasi bo'lsin", 'aria-label': "G'oya" }), matn = h('textarea.input.oy-matn', { rows: 3, maxLength: 500, placeholder: "Qanday ishlaydi? (yozish shart emas)", 'aria-label': 'Batafsil' });
    [sarlavha, matn].forEach((x) => x.addEventListener('keydown', (e) => e.stopPropagation()));
    const yozish = h('div.oy-karta', h('h3', "Sizning g'oyangiz"), sarlavha, matn, tugma('btn.btn--primary', "G'oyani yuborish", (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      api('/api/oylik/goya', { method: 'POST', body: { title: sarlavha.value, text: matn.value } }).then(() => { sarlavha.value = matn.value = ''; xabar("G'oyangiz qo'shildi. Do'stlaringiz ovoz bersin!", 'success'); return yukla(); }).catch(xato).finally(() => { b.disabled = false; });
    }));
    const royxat = h('div.oy');
    function karta(g) {
      const yopiq = g.status === 'tayyor' || g.status === 'rad';
      const k = h('article.oy-karta.oy-goya', h(`button.oy-ovoz${g.men ? '.is-on' : ''}`, { type: 'button', disabled: g.meniki || yopiq, title: g.meniki ? "O'z g'oyangiz" : 'Ovoz berish', 'aria-pressed': String(g.men), 'aria-label': `Ovoz berish: ${g.title}. ${g.ovoz} ta ovoz`, onclick: () => amal(g, 'ovoz') }, h('span', '▲'), h('b', g.ovoz)),
        h('div.oy-goya__m', h('div.oy-bosh', h('h3', g.title), h(`span.oy-holat.oy-holat--${g.status}`, g.holat)), g.text ? h('p', g.text) : '', h('small', g.kim), g.javob ? h('p.oy-javob', h('b', 'Ustoz: '), g.javob) : ''));
      const m = k.lastChild;
      if (S.d.owner) {
        const tan = h('select.input', { 'aria-label': 'Holati' }, Object.entries(S.d.holat).map(([v, t]) => h('option', { value: v, selected: v === g.status }, t))), jav = h('input.input', { type: 'text', maxLength: 300, value: g.javob, placeholder: 'Javobingiz', 'aria-label': 'Javob' });
        m.append(h('div.oy-qator', tan, jav, tugma('btn.btn--primary.btn--sm', 'Saqlash', () => amal(g, 'holat', { status: tan.value, javob: jav.value }))));
      }
      if (S.d.owner || g.meniki) m.append(tugma('btn.btn--ghost.btn--sm.oy-chiq', "O'chirish", () => { if (window.confirm(`«${g.title}» o'chirilsinmi?`)) amal(g, 'ochir'); }));
      return k;
    }
    function chiz() {
      const q = S.d.rows.filter((g) => (S.holat ? g.status === S.holat : true)).sort((a, b) => (S.tartib === 'ovoz' ? b.ovoz - a.ovoz || b.id - a.id : b.id - a.id));
      const chip = (t, on, fn) => tugma(`oy-chip${on ? '.is-on' : ''}`, t, fn, { 'aria-pressed': String(on) });
      royxat.replaceChildren(h('div.oy-chiplar', chip("Ko'p ovozli", S.tartib === 'ovoz', () => { S.tartib = 'ovoz'; chiz(); }), chip('Eng yangi', S.tartib !== 'ovoz', () => { S.tartib = 'yangi'; chiz(); }), h('i.oy-ajrat'),
        Object.entries(S.d.holat).filter(([v]) => S.d.rows.some((g) => g.status === v)).map(([v, t]) => chip(t, S.holat === v, () => { S.holat = S.holat === v ? '' : v; chiz(); }))),
        ...(q.length ? q.map(karta) : [h('p.oy-izoh', "Hali g'oya yo'q. Birinchi bo'lib yozing!")]));
    }
    joy.append(h('p.oy-izoh', "O'yin yoki saytga nima qo'shilsin? Yozing va boshqalarnikiga ovoz bering. G'oyangiz tayyor bo'lsa, 20 000 so'm olasiz."), yozish, royxat);
    return yukla();
  }

  // =====================================================================
  //  Oy yakuni: raqamlar + video (720×1280)
  // =====================================================================
  const W = 720, H = 1280, SAHNA = 3.4;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), yum = (t) => 1 - (1 - cl(t, 0, 1)) ** 3;
  function unvon(s) {
    const b = [["Yo'l qiroli", '🏎️', s.km / 300], ['Kod ustasi', '💻', (s.kod + s.mashq) / 12], ['Bilimdon', '🎓', (s.savol + s.vazifa * 3) / 20], ["Do'stlar yuragi", '🤝', s.dost / 3 + s.xabar / 150], ['Zindon qahramoni', '🗝️', s.zindon / 4], ['Poygachi', '🏁', s.poyga / 25], ["Eng faol o'quvchi", '🔥', s.daqiqa / 1500]];
    return b.sort((x, y) => y[2] - x[2])[0];
  }
  function sahnalar(d) {
    const s = d.s, out = [];
    out.push({ r: ['#1e1b4b', '#7c3aed'], f: (g, t) => { yozuv(g, d.nom.toUpperCase(), 430, 40, 700, '#c4b5fd', t, 0); yozuv(g, d.ism, 560, 84, 800, '#fff', t, 0.15); yozuv(g, 'Bu oyda nima qildingiz?', 660, 42, 600, '#ddd6fe', t, 0.45); } });
    if (s.daqiqa) {
      out.push({ r: ['#052e2b', '#0d9488'], f: (g, t) => {
        yozuv(g, 'Saytda', 230, 44, 600, '#99f6e4', t, 0); yozuv(g, `${son(s.daqiqa * yum(t / 1.4))} daqiqa`, 340, 92, 800, '#fff', t, 0.1); yozuv(g, `${s.kunlar} kun kirdingiz`, 430, 44, 600, '#ccfbf1', t, 0.4);
        const n = d.grafik.length, eng = Math.max(1, ...d.grafik), w = 600 / n;
        d.grafik.forEach((v, i) => { const b = v / eng * 380 * yum((t - 0.5 - i * 0.02) / 0.8); g.fillStyle = s.engkun && s.engkun.kun === i + 1 ? '#fde047' : 'rgba(255,255,255,.75)'; g.beginPath(); g.roundRect(60 + i * w + 2, 960 - Math.max(4, b), w - 4, Math.max(4, b), 4); g.fill(); });
        if (s.engkun) yozuv(g, `Eng faol kun: ${s.engkun.kun}-kun, ${s.engkun.daqiqa} daqiqa`, 1040, 36, 600, '#fde047', t, 1.2);
      } });
    }
    if (s.km >= 0.5) {
      out.push({ r: ['#0c1a3a', '#1d4ed8'], f: (g, t) => {
        yozuv(g, 'Mashinada', 230, 44, 600, '#bfdbfe', t, 0); yozuv(g, `${kmYoz(s.km * yum(t / 1.8))} km`, 350, 112, 800, '#fff', t, 0.1);
        const m = s.km / 300; yozuv(g, m >= 1 ? `Toshkentdan Samarqandgacha ${m < 10 ? String(Math.round(m * 10) / 10).replace('.', ',') : son(m)} marta` : "Yo'l endi boshlandi!", 440, 38, 600, '#dbeafe', t, 0.5);
        g.fillStyle = '#111827'; g.fillRect(0, 800, W, 170); g.fillStyle = '#fde047'; for (let i = -1; i < 8; i += 1) g.fillRect(i * 120 - (t * 520) % 120, 880, 64, 10);
        mashina(g, 210 + yum(t / 1.6) * 60, 852 + Math.sin(t * 26) * 2, t);
      } });
    }
    const oqish = [['📚', s.vazifa, 'uy vazifa'], ['⭐', s.ball + s.vazifa_ball, 'ball'], ['❓', s.savol, "to'g'ri javob"], ['💻', s.kod, 'kod bosqichi'], ['✏️', s.mashq, 'mashq']].filter((x) => x[1] > 0).slice(0, 4);
    if (oqish.length) out.push({ r: ['#3b0764', '#be185d'], f: (g, t) => kartalar(g, "O'qishda", oqish, t) });
    const oyin = [['🏁', s.poyga, 'poyga'], ['🗝️', s.zindon, 'zindon yengildi'], ['🏠', s.uy, 'uy va bino'], ['🎨', s.rasm, 'rasm'], ['🤝', s.dost, "yangi do'st"], ['💬', s.xabar, 'xabar'], ['💡', s.goya, "g'oya"]].filter((x) => x[1] > 0).slice(0, 4);
    if (oyin.length) out.push({ r: ['#431407', '#ea580c'], f: (g, t) => kartalar(g, "O'yinda", oyin, t) });
    const u = unvon(s);
    out.push({ r: ['#0f172a', '#4c1d95'], uzun: 1.2, f: (g, t) => {
      for (let i = 0; i < 70; i += 1) { const x = (i * 97.3) % W, y = ((i * 53.7 + t * (120 + (i % 5) * 40)) % (H + 60)) - 30; g.fillStyle = ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#fb923c'][i % 5]; g.save(); g.translate(x, y); g.rotate(t * 3 + i); g.fillRect(-7, -4, 14, 8); g.restore(); }
      yozuv(g, 'Bu oygi unvoningiz', 330, 42, 600, '#ddd6fe', t, 0); g.save(); const k = yum((t - 0.2) / 0.6); g.globalAlpha = k; g.font = `${Math.round(200 * k) + 1}px system-ui, "Segoe UI Emoji"`; g.textAlign = 'center'; g.fillText(u[1], W / 2, 600); g.restore();
      yozuv(g, u[0], 740, 76, 800, '#fff', t, 0.5);
      if (s.orin) yozuv(g, `Faollikda ${s.jami} kishidan ${s.orin}-o'rin`, 830, 42, 600, '#fde047', t, 0.9);
      yozuv(g, "O'yin platformasi", 1130, 38, 700, '#c4b5fd', t, 1.1);
    } });
    return out;
  }
  let shrift = 'system-ui';
  function yozuv(g, matn, y, olcham, qalin, rang, t, kech) {
    const k = yum((t - kech) / 0.55);
    if (k <= 0) return;
    g.save();
    g.globalAlpha = k; g.fillStyle = rang; g.textAlign = 'center';
    let o = olcham;
    do { g.font = `${qalin} ${o}px ${shrift}`; o -= 2; } while (g.measureText(matn).width > W - 60 && o > 18);
    g.fillText(matn, W / 2, y + (1 - k) * 46);
    g.restore();
  }
  function kartalar(g, nom, xs, t) {
    yozuv(g, nom, 250, 70, 800, '#fff', t, 0);
    xs.forEach(([e, v, izoh], i) => {
      const k = yum((t - 0.25 - i * 0.18) / 0.6), y = 340 + i * 200;
      if (k <= 0) return;
      g.save(); g.globalAlpha = k; g.translate((1 - k) * 260, 0); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.roundRect(60, y, W - 120, 170, 34); g.fill();
      g.textAlign = 'left'; g.font = '76px system-ui, "Segoe UI Emoji"'; g.fillStyle = '#fff'; g.fillText(e, 92, y + 112);
      g.font = `800 72px ${shrift}`; g.fillText(son(v * yum((t - 0.3 - i * 0.18) / 1.1)), 220, y + 88); g.font = `600 36px ${shrift}`; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText(izoh, 222, y + 138); g.restore();
    });
  }
  function mashina(g, x, y, t) {
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(150, 62, 170, 14, 0, 0, 7); g.fill();
    g.fillStyle = '#ef4444'; g.beginPath(); g.moveTo(0, 46); g.quadraticCurveTo(0, 6, 46, 2); g.quadraticCurveTo(96, -48, 170, -46); g.quadraticCurveTo(220, -42, 246, 0); g.quadraticCurveTo(300, 8, 302, 46); g.closePath(); g.fill();
    g.fillStyle = '#0f172a'; g.beginPath(); g.moveTo(70, 0); g.quadraticCurveTo(110, -34, 156, -34); g.lineTo(156, 0); g.closePath(); g.moveTo(166, -34); g.quadraticCurveTo(204, -32, 226, 0); g.lineTo(166, 0); g.closePath(); g.fill();
    g.fillStyle = '#fef9c3'; g.beginPath(); g.ellipse(292, 18, 10, 7, 0, 0, 7); g.fill();
    [66, 236].forEach((a) => { g.save(); g.translate(a, 46); g.fillStyle = '#111827'; g.beginPath(); g.arc(0, 0, 32, 0, 7); g.fill(); g.rotate(t * 16); g.strokeStyle = '#cbd5e1'; g.lineWidth = 6; for (let i = 0; i < 5; i += 1) { g.rotate(1.2566); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 19); g.stroke(); } g.restore(); });
    g.restore();
  }
  function kadr(g, S, T) {
    let t = T, i = 0;
    while (i < S.length - 1 && t > SAHNA * (S[i].uzun || 1)) { t -= SAHNA * (S[i].uzun || 1); i += 1; }
    const s = S[i], q = g.createLinearGradient(0, 0, W * 0.4, H);
    q.addColorStop(0, s.r[0]); q.addColorStop(1, s.r[1]);
    g.fillStyle = q; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let k = 0; k < 6; k += 1) { g.beginPath(); g.arc((k * 173 + T * 26) % (W + 240) - 120, 160 + k * 210, 90 + k * 14, 0, 7); g.fill(); }
    s.f(g, t);
    const jami = S.reduce((a, x) => a + SAHNA * (x.uzun || 1), 0);
    S.forEach((_, k) => { g.fillStyle = 'rgba(255,255,255,.28)'; const w = (W - 60) / S.length; g.beginPath(); g.roundRect(30 + k * w + 3, 40, w - 6, 8, 4); g.fill(); if (k <= i) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(30 + k * w + 3, 40, (w - 6) * (k < i ? 1 : cl(t / (SAHNA * (s.uzun || 1)), 0.02, 1)), 8, 4); g.fill(); } });
    return T >= jami;
  }
  // O'zimiz chalgan oddiy kuy (hech qanday fayl yuklanmaydi)
  function kuy(ac, chiqish, uzun) {
    const t0 = ac.currentTime + 0.06, akk = [[220, 262, 330], [175, 220, 262], [262, 330, 392], [196, 247, 294]], v = ac.createGain();
    v.gain.setValueAtTime(0.5, t0); v.gain.setValueAtTime(0.5, t0 + uzun - 1); v.gain.linearRampToValueAtTime(0, t0 + uzun); v.connect(chiqish);
    const nota = (f, a, b, tur, k) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = tur; o.frequency.setValueAtTime(f, a); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(k, a + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, b); o.connect(g).connect(v); o.start(a); o.stop(b + 0.02); return o; };
    for (let i = 0, a = 0; a < uzun; i += 1, a = i * 0.25) {
      const x = akk[Math.floor(i / 8) % 4], t = t0 + a;
      nota(x[[0, 2, 1, 2, 0, 1, 2, 1][i % 8]] * 2, t, t + 0.3, 'triangle', 0.16);
      if (i % 8 === 0) x.forEach((f) => nota(f, t, t + 1.9, 'sine', 0.07));
      if (i % 2 === 0) { const o = nota(130, t, t + 0.16, 'sine', 0.34); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); }
      if (i % 4 === 0) nota(x[0] / 2, t, t + 0.45, 'sawtooth', 0.05);
    }
    return v;
  }

  function yakun(root) {
    const joy = h('div.oy');
    root.append(joy);
    let raf = 0, ac = null, rec = null;
    const toxta = () => { cancelAnimationFrame(raf); raf = 0; if (rec && rec.state !== 'inactive') { rec.bekor = true; rec.stop(); } rec = null; if (ac) ac.close().catch(() => {}); ac = null; };
    window.addEventListener('hashchange', toxta);
    const yukla = (oy) => api(`/api/oylik/yakun${oy ? `?oy=${oy}` : ''}`).then(chiz).catch(xato);
    function chiz(d) {
      toxta();
      shrift = getComputedStyle(document.body).fontFamily || 'system-ui';
      const s = d.s, cv = h('canvas.oy-video', { width: W, height: H, 'aria-label': `${d.nom} videosi` }), g = cv.getContext('2d'), S = sahnalar(d), jami = S.reduce((a, x) => a + SAHNA * (x.uzun || 1), 0);
      const holat = h('p.oy-izoh', { role: 'status' }, `${Math.round(jami)} soniyalik video. Uni do'stlaringizga yuborishingiz mumkin.`), fayl = h('div.oy-tugmalar');
      kadr(g, S, 1.2);
      function oyna(yozib) {
        toxta();
        fayl.replaceChildren();
        const AC = window.AudioContext || window.webkitAudioContext;
        let oqim = null;
        try { ac = new AC(); const chiq = ac.createGain(); chiq.connect(ac.destination); if (yozib) { oqim = ac.createMediaStreamDestination(); chiq.connect(oqim); } kuy(ac, chiq, jami); } catch { ac = null; }
        const t0 = performance.now(), qism = [];
        if (yozib) {
          const mime = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((m) => window.MediaRecorder?.isTypeSupported(m));
          if (!mime || !cv.captureStream) { holat.textContent = "Bu brauzer video yozolmaydi. Chrome'da ochib ko'ring yoki ekranni yozib oling."; return; }
          const st = cv.captureStream(30);
          if (oqim) oqim.stream.getAudioTracks().forEach((x) => st.addTrack(x));
          const r = rec = new MediaRecorder(st, { mimeType: mime, videoBitsPerSecond: 5e6 });
          r.ondataavailable = (e) => { if (e.data.size) qism.push(e.data); };
          r.onstop = () => { if (!r.bekor) tayyor(new Blob(qism, { type: mime.split(';')[0] })); };
          r.start(500);
        }
        const aylan = () => {
          const T = (performance.now() - t0) / 1000, tugadi = kadr(g, S, T);
          if (yozib) holat.textContent = `Yozilyapti: ${Math.min(Math.round(T), Math.round(jami))} / ${Math.round(jami)} soniya. Oynani yopmang.`;
          if (!tugadi) { raf = requestAnimationFrame(aylan); return; }
          raf = 0;
          if (rec && rec.state !== 'inactive') { const r = rec; rec = null; r.stop(); }
          if (ac) { const a = ac; ac = null; setTimeout(() => a.close().catch(() => {}), 300); }
        };
        raf = requestAnimationFrame(aylan);
      }
      function tayyor(blob) {
        const nom = `oy-yakuni-${d.oy}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`, url = URL.createObjectURL(blob), f = new File([blob], nom, { type: blob.type });
        holat.textContent = `Video tayyor: ${(blob.size / 1048576).toFixed(1).replace('.', ',')} MB`;
        fayl.replaceChildren(h('a.btn.btn--primary', { href: url, download: nom }, 'Yuklab olish'));
        if (navigator.canShare?.({ files: [f] })) fayl.append(tugma('btn.btn--ghost', 'Yuborish', () => navigator.share({ files: [f], title: `${d.nom}: oy yakuni` }).catch(() => {})));
      }
      const farq = s.oldin ? Math.round((s.daqiqa / s.oldin - 1) * 100) : null;
      const raqam = [['Saytda', `${son(s.daqiqa)} daqiqa`, farq === null ? `${s.kunlar} kun` : `${s.kunlar} kun, o'tgan oydan ${Math.abs(farq)}% ${farq >= 0 ? "ko'p" : 'kam'}`], ['Mashinada', `${kmYoz(s.km)} km`, "Mahalla, Neon shahar, mini app"], ['Uy vazifa', son(s.vazifa), `${son(s.vazifa_ball)} ball`], ['Ball', son(s.ball), 'darsda olingan'], ["To'g'ri javob", son(s.savol), 'kunlik savol'], ['Kod', son(s.kod + s.mashq), 'bosqich va mashq'], ['Zindon', son(s.zindon), 'marta yengildi'], ["Yangi do'st", son(s.dost), `${son(s.xabar)} xabar`]];
      joy.replaceChildren(h('div.oy-chiplar', d.oylar.slice().reverse().map((o) => tugma(`oy-chip${o.oy === d.oy ? '.is-on' : ''}`, o.nom, () => yukla(o.oy)))),
        h('div.oy-yakun', h('div.oy-karta.oy-ekran', cv, h('div.oy-tugmalar', tugma('btn.btn--primary', "Ko'rish", () => oyna(false)), tugma('btn.btn--ghost', 'Videoni saqlash', () => oyna(true))), holat, fayl),
          h('div.oy-raqamlar', raqam.map(([a, b, c]) => h('div.oy-karta.oy-raqam', h('small', a), h('strong', b), h('span', c))))));
    }
    return yukla();
  }

  const Oylik = window.Oylik = { jamoa, goyalar, yakun, toast: null, kadr, sahnalar };

  // ---------------- Paneldagi bo'limlar ----------------
  if (Oyin.viewLoaders) {
    const bor = (id, f) => () => { const r = document.getElementById(id); if (r) { r.replaceChildren(); f(r); } };
    Oyin.viewLoaders.km = bor('sx-km', jamoa);
    Oyin.viewLoaders.goyalar = bor('sx-goyalar', goyalar);
    Oyin.viewLoaders.yakun = bor('sx-yakun', yakun);
    // Oy oxirida bosh sahifada eslatma
    const kun = new Date().getDate(), extra = Oyin.extraLoaders || (Oyin.extraLoaders = {}), old = extra.games;
    if (kun >= 26 || kun <= 4) {
      extra.games = async (...a) => {
        await old?.(...a);
        const root = document.getElementById('home-extra');
        if (!root) return;
        root.querySelector('.oy-eslatma')?.remove();
        root.prepend(h('a.sx-card.oy-eslatma', { href: '#yakun' }, h('b', '🎬 Oy yakuni'), h('span', "Bu oyda nima qilganingizni qisqa videoda ko'ring")));
      };
    }
  }
})();
