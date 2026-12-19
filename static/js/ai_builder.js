// AI yasagan bo'limlar: chap menyuda, alohida sahifada va bosh sahifada (izolyatsiyalangan oynada ishlaydi)
(() => {
  const Oyin = window.Oyin;
  const { api, viewLoaders } = Oyin;
  const { fail, btn, h, toast } = Oyin.sx;
  const $ = (id) => document.getElementById(id);
  const APP = window.APP || {};
  const isOwner = APP.role === 'owner';
  let pages = [];

  // Yasash: server orqa fonda ishlaydi, biz natijani kutib turamiz
  async function build(body, onTick) {
    const { job } = await api('/api/ab/build', { method: 'POST', body });
    const t0 = Date.now();
    for (;;) {
      await new Promise((r) => setTimeout(r, 3000));
      const r = await api(`/api/ab/job/${job}`);
      if (r.status === 'done') { window.dispatchEvent(new Event('ab-changed')); return r; }
      if (r.status === 'error') throw new Error(r.error || 'Xato');
      onTick?.(Math.round((Date.now() - t0) / 1000));
      if (Date.now() - t0 > 420000) throw new Error("AI juda uzoq ishladi — qayta urinib ko'ring");
    }
  }
  Oyin.abBuild = build;

  // Oyna balandligini ichidagi sahifa o'zi aytadi (boshqa "origin" bo'lgani uchun tashqaridan o'lchab bo'lmaydi)
  const SIZER = '<script>(function(){function s(){parent.postMessage({abH:Math.ceil(document.documentElement.scrollHeight)},"*")}'
    + 'addEventListener("load",s);new ResizeObserver(s).observe(document.documentElement);setInterval(s,1500)})()<\/script>';
  function frame(html, minH) {
    const f = document.createElement('iframe');
    f.className = 'ab-frame';
    f.setAttribute('sandbox', 'allow-scripts allow-forms allow-popups allow-modals');
    f.setAttribute('referrerpolicy', 'no-referrer');
    f.srcdoc = html.includes('</body>') ? html.replace('</body>', `${SIZER}</body>`) : html + SIZER;
    f.style.height = `${minH}px`;
    f.dataset.min = minH;
    return f;
  }
  window.addEventListener('message', (e) => {
    const hgt = e.data && e.data.abH;
    if (!hgt) return;
    document.querySelectorAll('iframe.ab-frame').forEach((f) => {
      if (f.contentWindow === e.source) f.style.height = `${Math.max(Number(f.dataset.min) || 120, Math.min(4000, hgt + 4))}px`;
    });
  });

  async function loadList() {
    try { pages = (await api('/api/ab/pages')).pages; } catch { pages = []; }
    const side = $('ab-side');
    if (!side) return;
    side.querySelectorAll('a').forEach((a) => a.remove());
    const menu = pages.filter((p) => p.place === 'page' && (p.visible || isOwner));
    menu.forEach((p) => {
      const a = h('a.nav__link.side__link', { href: `#apage/${p.id}`, 'data-ab': p.id }, h('span.ab-ico', p.icon), h('span', p.title + (p.visible ? '' : ' (yashirin)')));
      side.append(a);
    });
    side.hidden = !menu.length;
    markActive();
  }
  function markActive() {
    const [v, id] = location.hash.slice(1).split('/');
    document.querySelectorAll('#ab-side a').forEach((a) => a.classList.toggle('is-active', v === 'apage' && a.dataset.ab === id));
  }
  window.addEventListener('hashchange', markActive);
  window.addEventListener('ab-changed', loadList);
  loadList();

  // ---------------- Alohida sahifa ----------------
  viewLoaders.apage = async (param) => {
    const root = $('sx-apage');
    if (!root) return;
    root.replaceChildren(h('p.sx-muted', 'Yuklanmoqda...'));
    try {
      const { page } = await api(`/api/ab/pages/${Number(param) || 0}`);
      document.title = `${page.title} — O'yin`;
      const te = $('view-title');
      if (te) te.textContent = page.title;
      const head = h('div.ab-head', h('h2', `${page.icon} ${page.title}`));
      if (isOwner) head.append(ownerTools(page, () => viewLoaders.apage(param)));
      root.replaceChildren(head, frame(page.html, 520));
    } catch (err) { root.replaceChildren(h('p.sx-muted', err.message || "Bo'lim topilmadi")); }
    markActive();
  };

  // ---------------- Bosh sahifa vidjetlari ----------------
  const extra = Oyin.extraLoaders || (Oyin.extraLoaders = {});
  const prevHome = extra.games;
  extra.games = async (...a) => {
    await prevHome?.(...a);
    const root = $('home-extra');
    if (!root) return;
    root.querySelectorAll('.ab-widget').forEach((w) => w.remove());
    const home = pages.length ? pages : (await api('/api/ab/pages').catch(() => ({ pages: [] }))).pages;
    for (const p of home.filter((x) => x.place === 'home' && x.visible)) {
      try {
        const { page } = await api(`/api/ab/pages/${p.id}`);
        root.append(h('div.sx-card.ab-widget', isOwner ? h('div.ab-head', h('b', `${page.icon} ${page.title}`), ownerTools(page, () => extra.games())) : '', frame(page.html, 160)));
      } catch { /* o'chirilgan */ }
    }
  };

  // ---------------- Owner: boshqaruv ----------------
  function ownerTools(page, reload) {
    const act = async (body, msg) => {
      try { await api(`/api/ab/pages/${page.id}`, { method: 'POST', body }); toast(msg); window.dispatchEvent(new Event('ab-changed')); reload?.(); } catch (err) { fail(err); }
    };
    const edit = btn('btn btn--primary btn--sm', '✏️ AI bilan o\'zgartirish', async () => {
      const text = window.prompt(`«${page.title}» da nimani o'zgartiray?`);
      if (!text || !text.trim()) return;
      edit.disabled = true;
      edit.textContent = '🛠 AI o\'zgartiryapti...';
      try { await build({ id: page.id, text }, (sec) => { edit.textContent = `🛠 AI o'zgartiryapti... ${sec} s`; }); toast('✨ Yangilandi'); reload?.(); } catch (err) { fail(err); edit.disabled = false; edit.textContent = '✏️ AI bilan o\'zgartirish'; }
    });
    return h('div.ab-tools', edit,
      page.can_undo ? btn('btn btn--ghost btn--sm', '↩️ Orqaga', () => act({ action: 'undo' }, 'Oldingi nusxa qaytarildi')) : '',
      btn('btn btn--ghost btn--sm', page.visible ? '🙈 Yashirish' : '👁 Ko\'rsatish', () => act({ action: 'toggle' }, 'Saqlandi')),
      btn('btn btn--ghost btn--sm', page.place === 'home' ? '📄 Alohida bo\'lim qilish' : '🏠 Bosh sahifaga', () => act({ action: 'place', place: page.place === 'home' ? 'page' : 'home' }, 'Joyi o\'zgardi')),
      btn('btn btn--ghost btn--sm', '🗑 O\'chirish', () => { if (window.confirm(`«${page.title}» o'chirilsinmi? Qaytarib bo'lmaydi.`)) act({ action: 'delete' }, "O'chirildi").then(() => { if (location.hash.startsWith('#apage')) location.hash = 'games'; }); }));
  }

  if (isOwner) {
    const prevUstoz = viewLoaders.ustoz;
    viewLoaders.ustoz = async (...a) => {
      await prevUstoz?.(...a);
      const root = $('sx-ustoz');
      if (!root) return;
      const text = h('textarea.input', { rows: 3, maxlength: 1500, placeholder: "Masalan: «Saytga ko'paytirish jadvali o'yinini qo'sh: 10 ta savol, taymer, oxirida natija» yoki «Bosh sahifaga Yangi yilgacha qolgan vaqtni ko'rsatadigan taymer qo'y»" });
      const out = h('div');
      const go = btn('btn btn--primary', '🛠 AI yasab, saytga qo\'shsin', async () => {
        if (text.value.trim().length < 5) { toast("Nima qo'shishni batafsilroq yozing"); return; }
        go.disabled = true;
        out.replaceChildren(h('p.sx-muted', "🛠 AI yasayapti... 1–2 daqiqa kuting"));
        try {
          const r = await build({ text: text.value }, (sec) => out.replaceChildren(h('p.sx-muted', `🛠 AI yasayapti... ${sec} soniya (odatda 1–2 daqiqa)`)));
          out.replaceChildren(h('p', `✅ «${r.title}» qo'shildi! `, h('a', { href: `#${r.hash}` }, 'Ochish →')));
          text.value = '';
          setTimeout(draw, 300);
        } catch (err) { out.replaceChildren(); fail(err); } finally { go.disabled = false; }
      });
      const list = h('div');
      async function draw() {
        await loadList();
        list.replaceChildren(...(pages.length ? pages.map((p) => h('div.ab-row', h('a', { href: p.place === 'home' ? '#games' : `#apage/${p.id}` }, `${p.icon} ${p.title}`),
          h('small.sx-muted', ` · ${p.place === 'home' ? 'bosh sahifada' : 'chap menyuda'}${p.visible ? '' : ' · yashirin'}`))) : [h('p.sx-muted', "Hali AI qo'shgan bo'lim yo'q")]));
      }
      draw();
      root.prepend(h('div.sx-card', h('h3', "🛠 Saytga AI bilan narsa qo'shish"),
        h('p.sx-muted', "Nima kerakligini yozing — AI o'zi yasaydi va u darhol saytda paydo bo'ladi (chap menyuda yoki bosh sahifada). AI yordamchiga «saytga ... qo'sh» deb yozsangiz ham bo'ladi. Xavfsizlik uchun bu bo'limlar alohida oynada ishlaydi: o'quvchilar ma'lumotiga, parollarga tegolmaydi."),
        text, h('div.sx-row', go), out, h('h4', "Qo'shilgan bo'limlar"), list));
    };
  }
})();
