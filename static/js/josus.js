// Josusni top: maxfiy so'z hammaga ko'rinadi, faqat josus bilmaydi. Navbat bilan ishora, keyin ovoz (server: py/josus.py)
(() => {
  const Oyin = window.Oyin, root = document.getElementById('sx-josus');
  if (!root) return;
  const { api, viewLoaders, handleAuthError, formatNumber } = Oyin;
  const { btn, fail, modal, toast, h, hashParts } = Oyin.sx;
  const on = () => hashParts()[0] === 'josus';
  let timer = 0, sig = '', last = null, gotAt = 0, typed = '', secret = false;

  const post = async (what, body = {}) => {
    try { const d = await api(`/api/josus/${what}`, { method: 'POST', body }); if (on()) draw(d.room ? { room: d.room } : await api('/api/josus')); return d; } catch (err) { fail(err); return null; }
  };
  async function tick() {
    if (!on()) { stop(); return; }
    if (document.hidden) return;
    try { const d = await api('/api/josus'); if (on()) draw(d); } catch (err) { if (handleAuthError(err)) stop(); }
  }
  const stop = () => { clearInterval(timer); timer = 0; };
  window.addEventListener('hashchange', () => { if (!on()) stop(); });
  const som = (n) => `${formatNumber(n)} so'm`;

  viewLoaders.josus = async (param) => {
    sig = '';
    stop();
    timer = setInterval(tick, 1600);
    const code = Number(param || hashParts()[1]);
    if (code) {
      window.history.replaceState(null, '', '#josus');
      const d = await api('/api/josus/kir', { method: 'POST', body: { id: code } }).catch((err) => { toast(err.message); return null; });
      if (d) { draw(d); return; }
    }
    tick();
  };

  function draw(d) {
    last = d;
    gotAt = performance.now();
    const r = d.room, s = r ? JSON.stringify({ ...r, left: 0 }) : JSON.stringify(d);
    clock();
    if (s === sig) return;
    sig = s;
    const field = root.querySelector('.js-hint');
    if (field) typed = field.value;
    const focus = field && document.activeElement === field;
    root.replaceChildren(...(r ? room(r) : hall(d)));
    clock();
    if (focus) root.querySelector('.js-hint')?.focus();
  }
  // Soniyalar serverdan kelgan qoldiqdan sanaladi (sahifa qayta chizilmaydi)
  function clock() {
    const t = root.querySelector('.js-time');
    if (!t || !last?.room) return;
    const s = Math.max(0, Math.ceil(last.room.left - (performance.now() - gotAt) / 1000));
    t.textContent = `${s} s`;
    t.classList.toggle('is-hot', s <= 10);
  }
  setInterval(() => { if (timer) clock(); }, 500);

  function hall(d) {
    typed = '';
    const code = h('input.input', { inputMode: 'numeric', maxLength: 4, placeholder: 'Xona kodi', 'aria-label': 'Xona kodi' });
    const enter = () => { if (/^\d{4}$/.test(code.value.trim())) post('kir', { id: Number(code.value) }); else toast('4 xonali kodni yozing'); };
    code.addEventListener('keydown', (e) => { if (e.key === 'Enter') enter(); });
    return [
      h('div.sx-card.js-hero', h('div.js-hero__pic', '🕵️'), h('div.sx-grow', h('h2', 'Oramizda josus bor'),
        h('p.sx-muted', `Hammaga bitta maxfiy so'z ko'rinadi — faqat josus uni bilmaydi. Navbat bilan ishora yozing, keyin ovoz berib josusni toping! ${d.min}–${d.max} kishi, 3–6 daqiqa.`),
        h('div.js-row', btn('btn btn--primary', "Xona ochish", () => post('och')), code, btn('btn btn--ghost', 'Kirish', enter)))),
      h('div.js-grid',
        h('div.sx-card', h('h3', 'Kutayotgan xonalar'), d.rooms.length ? d.rooms.map((x) => h('div.js-line', h('span.sx-grow', `${x.host}ning xonasi`), h('span.sx-tag', `${x.n} / ${d.max}`), btn('btn btn--primary btn--sm', 'Kirish', () => post('kir', { id: x.id })))) : h('p.sx-muted', "Hozir ochiq xona yo'q. O'zingiz oching va do'stlarni chaqiring.")),
        h('div.sx-card', h('h3', "🏆 Eng ko'p yutganlar"), d.top.length ? h('ol.js-top', d.top.map((t) => h(`li${t.me ? '.is-me' : ''}`, h('span.sx-grow', t.n), h('b', `${t.won} g'alaba`), h('small.sx-muted', ` / ${t.played} o'yin`)))) : h('p.sx-muted', "Hali hech kim yutmagan — birinchi bo'ling!")),
        h('div.sx-card', h('h3', 'Qoidasi'), h('ol.js-rules', h('li', "So'zni ko'rgan bo'lsangiz — uni bilishingizni bildiring, lekin josusga oshkor qilmang."), h('li', "Josus bo'lsangiz — boshqalarning ishorasiga qarab o'zingizni bilgandek tuting."),
          h('li', "Ikki aylanadan keyin ovoz beriladi. Topilgan josusda oxirgi imkon bor: so'zni topsa, baribir yutadi!")), h('p.sx-muted', `Mukofot: topganlarga ${som(d.pay)}, yutgan josusga ${som(d.pay_spy)} (kuniga ${d.day} martagacha).`))),
    ];
  }

  const NAME = (r, k) => r.pl.find((p) => p.k === k)?.n || '—';
  function room(r) {
    const head = h('div.js-head', h('b', '🕵️ Josusni top'), h('span.sx-tag', `Xona: ${r.id}`), h('span.sx-grow'), r.state === 'lobby' || r.state === 'over' ? '' : h('span.js-time'),
      btn('btn btn--ghost btn--sm', 'Chiqish', () => { if (['lobby', 'over'].includes(r.state) || window.confirm("O'yin tugamadi. Chiqasizmi?")) post('chiq'); }));
    const alive = r.pl.filter((p) => !p.left).length;
    if (r.state === 'lobby') {
      return [h('div.sx-card', head, h('p.js-code', String(r.id)), h('p.sx-muted.js-mid', "Do'stlaringiz shu kod bilan kiradi yoki ularni chaqiring"),
        h('div.js-people', r.pl.map((p) => h('span.js-man', p.n))),
        h('div.js-row.js-mid', r.host ? btn('btn btn--primary', alive < 3 ? `Yana ${3 - alive} kishi kerak` : "O'yinni boshlash", () => post('boshla')) : h('span.sx-muted', "Xona egasi boshlashini kuting…"), btn('btn btn--ghost', "Do'st chaqirish", invite)))];
    }
    const over = r.state === 'over', card = h(`div.js-word${r.spy ? '.is-spy' : ''}${over || secret ? '.is-open' : ''}`,
      h('small', r.cat), h('b', over ? r.word : r.spy ? 'Siz — JOSUS!' : r.word), h('span', over ? "maxfiy so'z shu edi" : r.spy ? "So'zni bilmaysiz. Bilgandek tuting!" : "Josusga oshkor qilmang"));
    if (!over) {
      card.append(btn('btn btn--ghost btn--sm', secret ? 'Yashirish' : "So'zni ko'rish", (e) => { secret = !secret; card.classList.toggle('is-open', secret); e.currentTarget.textContent = secret ? 'Yashirish' : "So'zni ko'rish"; }));
    }
    const log = h('div.js-log', { 'aria-live': 'polite' }, r.log.length ? r.log.map((l) => (l.n ? h('p', h('b', `${l.n}: `), l.t) : h('p.sx-muted', l.t))) : h('p.sx-muted', "Ishoralar shu yerda chiqadi"));
    requestAnimationFrame(() => { log.scrollTop = 1e6; });
    const men = h('div.js-people', r.pl.map((p) => h(`span.js-man${p.left ? '.is-out' : ''}${r.turn === p.k ? '.is-turn' : ''}${over && p.k === r.who ? '.is-spy' : ''}`, p.n, r.state === 'vote' && p.voted ? ' ✓' : '', over && p.vote ? h('small', `→ ${NAME(r, p.vote)}`) : '', over && p.pay ? h('small.js-pay', `+${som(p.pay)}`) : '')));
    let act;
    if (r.state === 'hint') {
      if (r.turn === r.me) {
        const t = h('input.input.js-hint', { maxLength: 60, placeholder: 'Bir-ikki so\'zlik ishora…', value: typed, 'aria-label': 'Ishorangiz' });
        const send = async () => { if (await post('ishora', { text: t.value })) typed = ''; };
        t.addEventListener('input', () => { typed = t.value; });
        t.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
        act = h('div.js-row', h('b', 'Sizning navbatingiz!'), t, btn('btn btn--primary', 'Yuborish', send));
        setTimeout(() => { if (t.isConnected && !document.activeElement?.matches('input, textarea')) t.focus(); }, 30);
      } else act = h('p.sx-muted', `${NAME(r, r.turn)} ishora yozyapti… (${r.round}-aylana, jami ${r.rounds})`);
    } else if (r.state === 'vote') {
      act = h('div', h('h3', 'Kim josus?'), h('div.js-row', r.pl.filter((p) => !p.left && p.k !== r.me).map((p) => btn(`btn ${r.my === p.k ? 'btn--primary' : 'btn--ghost'}`, p.n, () => post('ovoz', { to: p.k })))), h('p.sx-muted', r.my ? 'Ovozingiz qabul qilindi — fikringizni o\'zgartirsangiz bo\'ladi' : 'Shubhali odamni tanlang'));
    } else if (r.state === 'guess') {
      act = r.opts ? h('div', h('h3', "Sizni topishdi! Oxirgi imkon — so'zni toping:"), h('div.js-row', r.opts.map((w) => btn('btn btn--ghost', w, () => post('top', { word: w })))))
        : h('p', h('b', `${NAME(r, r.out)} — josus ekan!`), " Endi u so'zni topishga urinyapti…");
    } else {
      const me = r.me === r.who, won = r.win && me === (r.win === 'spy');
      act = h('div.js-end', h('h2', !r.win ? "O'yin to'xtadi" : won ? '🎉 Siz yutdingiz!' : r.win === 'spy' ? '🕵️ Josus yutdi!' : '🔎 Josus topildi!'),
        h('p', `Josus — ${NAME(r, r.who)}. `, !r.win ? '' : r.win === 'spy' ? (r.guess ? `Uni topishdi, lekin «${r.guess}» so'zini bilib oldi!` : r.out ? `Aybsiz ${NAME(r, r.out)}ga ovoz berildi.` : "Ovozlar teng bo'ldi — u qutulib qoldi.") : r.guess ? `U «${r.guess}» dedi — xato!` : "U so'zni topolmadi."),
        h('div.js-row.js-mid', r.host ? btn('btn btn--primary', 'Yana o\'ynash', () => { secret = false; post('boshla'); }) : h('span.sx-muted', 'Xona egasi yana boshlashi mumkin…')));
    }
    if (over) secret = false;
    return [h('div.sx-card', head, h('div.js-play', h('div.js-left', card, men), h('div.js-right', log, act)))];
  }

  async function invite() {
    try {
      const d = await api('/api/josus/odamlar');
      const m = modal({ title: "Do'st chaqirish", body: [d.rows.length ? h('div.js-invite', d.rows.map((p) => h('div.js-line', h('span.sx-grow', p.n), btn('btn btn--primary btn--sm', 'Chaqirish', async (e) => { const b = e.currentTarget; if (await post('chaqir', { to: p.k })) { b.disabled = true; b.textContent = 'Chaqirildi'; } })))) : h('p.sx-muted', "Hozir saytda boshqa hech kim yo'q. Xona kodini yuboring.")] });
      m.box.querySelector('.sx-modal__row button').textContent = 'Yopish';
    } catch (err) { fail(err); }
  }
})();
