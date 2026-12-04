// Ijtimoiy: Lenta (obunalar), profildagi obuna tugmasi va devor (tilaklar), Klublar, ota-ona kabineti havolasi
(() => {
  const Oyin = window.Oyin;
  const { api, el, icon, avatarEl, viewLoaders } = Oyin;
  const { fail, btn, ago, num, input, modal, toast, shrink, reportBtn, h } = Oyin.sx;
  const APP = window.APP || {};
  const $ = (id) => document.getElementById(id);
  const myKey = APP.role === 'owner' ? 'owner' : `u${APP.id}`;
  const profLink = (p) => (p.uid ? h('a', { href: `#profile/${p.uid}` }, p.name) : h('strong', p.name));

  function followBtn(key, on, after) {
    const b = btn(`btn ${on ? 'btn--ghost' : 'btn--primary'} fw-btn`, on ? '✔ Obunasiz' : '+ Obuna bo\'lish', async () => {
      try {
        const r = await api(`/api/social/${key}/follow`, { method: 'POST' });
        b.textContent = r.on ? '✔ Obunasiz' : '+ Obuna bo\'lish';
        b.className = `btn ${r.on ? 'btn--ghost' : 'btn--primary'} fw-btn`;
        after?.(r);
      } catch (err) { fail(err); }
    });
    return b;
  }

  // =====================================================================
  //  Lenta
  // =====================================================================
  async function loadFeed() {
    const root = $('sx-feed');
    if (!root) return;
    let d;
    try { d = await api('/api/feed'); } catch (err) { fail(err); return; }
    const list = h('div.fd-list');
    d.items.forEach((it) => list.append(h('a.sx-card.fd-item', { href: it.link },
      h('div.hb-who', avatarEl(it.name, it.avatar, 'avatar hb-av'), h('div.hb-who__t', h('strong', it.name), h('small', `${it.type} · ${ago(it.t)}`))),
      it.title ? h('h3', it.title) : '', it.text ? h('p.fd-text', it.text) : '', it.img ? h('img.fd-img', { src: it.img, alt: '', loading: 'lazy' }) : '')));
    if (!d.items.length) {
      list.append(h('div.sx-card.sx-empty', d.following ? "Obunalaringiz hali hech narsa joylamagan." : "Lenta bo'sh. Quyidagi odamlarga obuna bo'ling — ularning yangi rasm, blog, video va loyihalari shu yerda chiqadi."));
    }
    const sug = h('div.sx-card.fd-sug', h('h3', '👥 Kimga obuna bo\'lish mumkin'), h('div.fd-people', d.suggest.map((p) => h('div.fd-person',
      avatarEl(p.name, p.avatar, 'avatar'), profLink(p), followBtn(p.key, false)))));
    root.replaceChildren(h('div.fd-layout', h('div.fd-main', h('h2', `📰 Lenta · ${d.following} ta obuna`), list), d.suggest.length ? sug : ''));
  }
  viewLoaders.feed = loadFeed;

  // =====================================================================
  //  Profil: obuna, devor, klublar, ota-ona kabineti
  // =====================================================================
  function peopleList(key, type, title) {
    api(`/api/social/${key}/list?type=${type}`).then((d) => {
      modal({ title, body: [h('div.fd-people.fd-people--list', d.people.length ? d.people.map((p) => h('div.fd-person', avatarEl(p.name, p.avatar, 'avatar'), profLink(p))) : h('p.sx-muted', "Hech kim yo'q"))] });
      document.querySelectorAll('.sx-modal a').forEach((a) => a.addEventListener('click', () => a.closest('.sx-modal')?.remove()));
    }).catch(fail);
  }

  async function profileSocial(param) {
    const holder = $('profile-social');
    if (!holder) return;
    holder.replaceChildren();
    const uid = Number(param) || APP.id;
    const key = uid ? `u${uid}` : 'owner';
    let d;
    try { d = await api(`/api/social/${key}`); } catch { return; }
    if ((Number(window.location.hash.split('/')[1]) || APP.id) !== uid) return;
    const stats = h('div.fw-stats',
      btn('fw-stat', [h('b', num(d.followers)), h('span', 'obunachi')], () => peopleList(key, 'followers', 'Obunachilar')),
      btn('fw-stat', [h('b', num(d.following)), h('span', 'obuna')], () => peopleList(key, 'following', 'Obunalar')),
      h('div.fw-stat', h('b', `🔥 ${d.streak}`), h('span', 'kunlik olov')),
      h('a.fw-stat', { href: d.me ? '#certs' : null }, h('b', `🎓 ${d.certs}`), h('span', 'sertifikat')));
    const top = h('div.sx-card.fw-card', stats);
    if (!d.me) {
      top.append(h('div.sx-row', followBtn(key, d.i_follow, (r) => { stats.firstChild.querySelector('b').textContent = num(r.followers); }),
        d.follows_me ? h('span.sx-tag', 'Sizga obuna') : '',
        h('a.btn.btn--ghost', { href: '#mini/xo' }, "🎮 O'yinga chaqirish")));
    } else if (APP.role === 'user') {
      top.append(h('div.sx-row', btn('btn btn--ghost', '👨‍👩‍👦 Ota-ona kabineti havolasi', async () => {
        try {
          const r = await api('/api/me/report-link', { method: 'POST' });
          modal({ title: '👨‍👩‍👦 Ota-ona kabineti', body: [h('p.sx-muted', "Bu havolani ota-onangizga yuboring. Ular baho, davomat, uy vazifa va saytdagi faolligingizni ko'radi (parolsiz)."),
            h('input.input', { value: r.url, readOnly: true, onclick: (e) => e.target.select() }),
            h('div.sx-row', btn('btn btn--primary', 'Nusxalash', async () => { try { await navigator.clipboard.writeText(r.url); toast('Nusxalandi'); } catch { /* */ } }),
              h('a.btn.btn--ghost', { href: r.url, target: '_blank', rel: 'noopener' }, 'Ochib ko\'rish'))] });
        } catch (err) { fail(err); }
      })));
    }
    if (d.clubs.length) top.append(h('div.fw-clubs', d.clubs.map((c) => h('a.sx-tag', { href: `#clubs/${c.id}` }, `${c.emoji} ${c.name}`))));
    // Devor
    const text = input('', d.me ? "Devoringizga nimadir yozing..." : 'Tilak yoki salom yozing...', '', 'textarea');
    text.rows = 2;
    text.maxLength = 500;
    const wall = h('div.wl-list');
    d.wall.forEach((w) => wall.append(h('div.wl-item', avatarEl(w.name, w.avatar, 'avatar hb-av'),
      h('div.sx-grow', h('div', profLink(w), h('small.sx-muted', ` · ${ago(w.created)}`)), h('p', w.text)),
      w.key !== myKey ? reportBtn('wall', w.id) : '',
      w.can_del ? btn('sx-icon-btn', icon('trash'), async () => {
        try { await api(`/api/wall/item/${w.id}/delete`, { method: 'POST' }); profileSocial(param); } catch (err) { fail(err); }
      }, "O'chirish") : '')));
    if (!d.wall.length) wall.append(h('p.sx-muted', "Devor bo'sh. Birinchi bo'lib yozing!"));
    const send = btn('btn btn--primary', [icon('send'), ' Yozish'], async () => {
      if (!text.value.trim()) return;
      send.disabled = true;
      try { await api(`/api/wall/${key}`, { method: 'POST', body: { text: text.value } }); profileSocial(param); } catch (err) { fail(err); send.disabled = false; }
    });
    holder.append(top, h('div.sx-card.wl-card', h('h3', '💬 Devor'), h('div.wl-form', text, send), wall));
  }
  const extra = Oyin.extraLoaders || (Oyin.extraLoaders = {});
  const prevProfile = extra.profile;
  extra.profile = async (param) => {
    await prevProfile?.(param);
    if (!$('profile-social')) $('profile-extra3')?.after(h('div.profile-extra.sx', { id: 'profile-social' }));
    profileSocial(param);
  };

  // =====================================================================
  //  Klublar
  // =====================================================================
  const CLUB_COLORS = { blue: '#3b82f6', green: '#22c55e', red: '#ef4444', purple: '#8b5cf6', orange: '#f97316', pink: '#ec4899' };
  async function loadClubs(param) {
    const root = $('sx-clubs');
    if (!root) return;
    if (param) { openClub(Number(param)); return; }
    let d;
    try { d = await api('/api/clubs'); } catch (err) { fail(err); return; }
    const grid = h('div.cb-grid');
    d.clubs.forEach((c) => grid.append(h('a.cb-card', { href: `#clubs/${c.id}`, style: `--c:${CLUB_COLORS[c.color] || CLUB_COLORS.blue}` },
      h('span.cb-emoji', c.emoji), h('h3', c.name), h('p.sx-muted', c.about.slice(0, 120)),
      h('div.sx-row', h('small', `👥 ${c.members} a'zo · ${c.posts} post`), c.joined ? h('span.sx-tag', "✔ A'zosiz") : ''))));
    if (!d.clubs.length) grid.append(h('p.sx-empty', "Hali klub yo'q"));
    root.replaceChildren(h('div.hb-bar', h('div.sx-grow', h('h2', '⭐ Klublar'), h('p.sx-muted', "Qiziqishingiz bo'yicha klubga qo'shiling yoki o'zingiz oching.")),
      btn('btn btn--primary', [icon('plus'), ' Klub ochish'], () => editClub())), grid);
  }
  function editClub(c = { name: '', about: '', emoji: '⭐', color: 'blue' }) {
    const name = input('', 'Klub nomi', c.name);
    const about = input('', 'Klub haqida', c.about, 'textarea');
    about.rows = 3;
    const emoji = input('cb-emoji-in', 'Emoji', c.emoji);
    emoji.maxLength = 4;
    let color = c.color;
    const dots = h('div.nt-colors', Object.entries(CLUB_COLORS).map(([k, v]) => {
      const dot = h(`button.nt-dot${k === color ? '.is-on' : ''}`, { type: 'button', style: `background:${v}`, onclick: () => { color = k; dots.querySelectorAll('.nt-dot').forEach((x) => x.classList.toggle('is-on', x === dot)); } });
      return dot;
    }));
    modal({ title: c.id ? 'Klubni tahrirlash' : 'Yangi klub', body: [name, about, h('div.sx-row', emoji, dots)], ok: 'Saqlash',
      onOk: async () => {
        const r = await api('/api/clubs/new', { method: 'POST', body: { id: c.id, name: name.value, about: about.value, emoji: emoji.value, color } });
        window.location.hash = `clubs/${r.id}`;
        if (c.id) openClub(c.id);
      } });
  }
  async function openClub(cid) {
    const root = $('sx-clubs');
    let d;
    try { d = await api(`/api/clubs/${cid}`); } catch (err) { fail(err); window.location.hash = 'clubs'; return; }
    const c = d.club;
    const join = btn(`btn ${c.joined ? 'btn--ghost' : 'btn--primary'}`, c.joined ? "✔ A'zosiz (chiqish)" : "+ Qo'shilish", async () => {
      if (c.joined && !window.confirm('Klubdan chiqasizmi?')) return;
      try { await api(`/api/clubs/${cid}/join`, { method: 'POST' }); openClub(cid); } catch (err) { fail(err); }
    });
    const head = h('div.cb-head', { style: `--c:${CLUB_COLORS[c.color] || CLUB_COLORS.blue}` }, h('span.cb-emoji', c.emoji),
      h('div.sx-grow', h('h2', c.name), h('p', c.about), h('small', `👥 ${c.members} a'zo · ochgan: ${c.owner_name}`)), join);
    if (d.can_edit) {
      head.append(btn('sx-icon-btn', icon('pen'), () => editClub(c), 'Tahrirlash'), btn('sx-icon-btn', icon('trash'), async () => {
        if (!window.confirm("Klub va hamma postlari o'chirilsinmi?")) return;
        try { await api(`/api/clubs/${cid}/delete`, { method: 'POST' }); window.location.hash = 'clubs'; } catch (err) { fail(err); }
      }, "Klubni o'chirish"));
    }
    let form = '';
    if (c.joined) {
      const text = input('', 'Klubga yozing...', '', 'textarea');
      text.rows = 2;
      let file = null;
      const pic = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async () => { file = pic.files[0] ? await shrink(pic.files[0]) : null; picLbl.lastChild.textContent = file ? ' 1 ta rasm' : ' Rasm'; } });
      const picLbl = h('label.btn.btn--ghost', pic, icon('image'), ' Rasm');
      const send = btn('btn btn--primary', [icon('send'), ' Joylash'], async () => {
        const fd = new FormData();
        fd.append('text', text.value);
        if (file) fd.append('img', file);
        send.disabled = true;
        try { await api(`/api/clubs/${cid}/post`, { method: 'POST', form: fd }); openClub(cid); } catch (err) { fail(err); send.disabled = false; }
      });
      form = h('div.sx-card.wl-form', text, h('div.sx-row', picLbl, send));
    }
    const posts = h('div.cb-posts', d.posts.map((p) => h('div.sx-card.cb-post',
      h('div.hb-who', avatarEl(p.name, p.avatar, 'avatar hb-av'), h('div.hb-who__t', profLink(p), h('small', ago(p.created))),
        h('span.sx-grow'), p.key !== myKey ? reportBtn('club_post', p.id) : '',
        p.can_del ? btn('sx-icon-btn', icon('trash'), async () => {
          if (!window.confirm("Post o'chirilsinmi?")) return;
          try { await api(`/api/clubs/post/${p.id}/delete`, { method: 'POST' }); openClub(cid); } catch (err) { fail(err); }
        }, "O'chirish") : ''),
      p.text ? h('p.cb-text', p.text) : '', p.img ? h('img.fd-img', { src: p.img, alt: '', loading: 'lazy' }) : '')));
    if (!d.posts.length) posts.append(h('p.sx-empty', c.joined ? "Hali post yo'q — birinchi bo'lib yozing!" : "Hali post yo'q"));
    const members = h('div.sx-card.cb-members', h('h3', "A'zolar"), h('div.fd-people.fd-people--list', d.members.slice(0, 60).map((m) => h('div.fd-person', avatarEl(m.name, m.avatar, 'avatar'), profLink(m)))));
    root.replaceChildren(h('div.hb-bar', h('a.btn.btn--ghost', { href: '#clubs' }, icon('arrow-left'), ' Klublar')), head,
      h('div.fd-layout', h('div.fd-main', form, posts), members));
  }
  viewLoaders.clubs = loadClubs;
})();
