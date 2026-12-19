// AI hakam: «falonchi nima qildi» — AI tekshiradi va rost bo'lsa ban beradi. Owner uchun: AI shikoyatlari va kirishlar hisoboti.
(() => {
  const Oyin = window.Oyin;
  const { api, viewLoaders } = Oyin;
  const { fail, btn, h, toast, modal } = Oyin.sx;
  const APP = window.APP || {};

  async function openReport() {
    let people = [];
    try { people = (await api('/api/game/people')).people.filter((p) => !p.me && p.key !== 'owner'); } catch (err) { fail(err); return; }
    const sel = h('select.input', h('option', { value: '' }, '— Kim haqida? —'), people.map((p) => h('option', { value: p.key }, p.name)));
    const text = h('textarea.input', { rows: 4, maxlength: 1000, placeholder: "Nima qildi? Masalan: «Telegramda meni so'kdi», «chatda haqorat qildi»" });
    modal({
      title: '🛡 AI ga xabar berish',
      body: [h('p.sx-muted', "AI o'sha odamning saytdagi haqiqiy yozganlarini (xabar, chat, post, izoh) tekshiradi. Rost bo'lsa — ban oladi. Yolg'on shikoyat tasdiqlanmaydi. Natija owner ga ham boradi."),
        sel, text],
      ok: 'AI ga yuborish',
      onOk: async (msg) => {
        if (!sel.value) { msg.textContent = 'Odamni tanlang'; return false; }
        msg.textContent = '🤖 AI tekshiryapti...';
        const r = await api('/api/ai-report', { method: 'POST', body: { target: sel.value, text: text.value } });
        toast(`🛡 ${r.verdict}`);
        return true;
      },
    });
  }
  function addMenu() {
    const menu = document.getElementById('account-menu');
    if (!menu || menu.querySelector('[data-ai-report]')) return;
    const sep = menu.querySelector('.menu__sep');
    const b = h('button.menu__item', { type: 'button', role: 'menuitem', 'data-ai-report': '' }, '🛡 AI ga xabar berish');
    b.addEventListener('click', () => { menu.hidden = true; openReport(); });
    menu.insertBefore(b, sep);
  }
  addMenu();
  Oyin.aiReport = openReport;

  // ---------------- Owner: Shikoyatlar bo'limiga qo'shimcha ----------------
  if (APP.role !== 'owner') return;
  const prev = viewLoaders.reports;
  viewLoaders.reports = async (...args) => {
    await prev?.(...args);
    const root = document.getElementById('sx-reports');
    if (!root) return;
    const box = h('div.sx-card', h('h3', '🕒 Kim qachon kirdi — AI hisoboti'));
    const days = h('select.input.sx-w-auto', [[1, 'Bugun (24 soat)'], [3, '3 kun'], [7, '7 kun']].map(([v, t]) => h('option', { value: v }, t)));
    const out = h('div.aj-out', h('p.sx-muted', "Tugmani bosing — AI kirishlarni yig'ib, qisqa hisobot yozadi."));
    const run = (send) => async () => {
      out.replaceChildren(h('p.sx-muted', '🤖 AI hisobot yozyapti...'));
      try {
        const d = await api(`/api/ai-logins?days=${days.value}${send ? '&send=1' : ''}`);
        out.replaceChildren(h('pre.aj-text', d.text), h('details', h('summary', `Batafsil ro'yxat (${d.lines.length} kishi)`), h('ul', d.lines.map((l) => h('li', l)))));
        if (send) toast("Bildirishnomaga yuborildi");
      } catch (err) { fail(err); }
    };
    box.append(h('div.sx-row', days, btn('btn btn--primary', '🤖 AI hisobot', run(false)), btn('btn btn--ghost', '🔔 Menga bildirishnoma qilib yubor', run(true))), out);
    const jbox = h('div.sx-card', h('h3', '🛡 AI hakam — odamlar haqidagi shikoyatlar'));
    try {
      const d = await api('/api/ai-reports');
      if (!d.items.length) jbox.append(h('p.sx-muted', "Hali shikoyat yo'q"));
      const tag = { banned: '⛔ Ban', warned: '⚠️ Ogohlantirildi', rejected: '✅ Tasdiqlanmadi', owner: '👀 Siz ko\'ring' };
      d.items.forEach((r) => jbox.append(h('div.aj-row', h('div', h('b', `${r.reporter} → ${r.target}`), h('small.sx-muted', ` · ${r.when}`)),
        h('p', `«${r.text}»`), h('p', h('span.sx-tag', tag[r.status] || r.status), ' ', r.verdict))));
    } catch (err) { fail(err); }
    root.prepend(box, jbox);
  };
})();
