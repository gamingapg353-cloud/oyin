// Profil: musiqa (🎵) va do'stlik darajasi
(() => {
  const Oyin = window.Oyin;
  const { api } = Oyin;
  const { fail, btn, h, toast } = Oyin.sx;
  const $ = (id) => document.getElementById(id);

  async function render(param) {
    const uid = Number(param) || window.APP?.id;
    if (!uid) return;
    const key = `u${uid}`;
    if (!$('profile-plus')) ($('profile-social') || $('profile-extra3'))?.after(h('div.profile-extra.sx', { id: 'profile-plus' }));
    const root = $('profile-plus');
    if (!root) return;
    let music;
    let fr = null;
    let list = null;
    try {
      music = await api(`/api/music/${key}`);
      if (music.mine) list = await api('/api/friendship');
      else fr = (await api(`/api/friendship/${key}`)).friendship;
    } catch (err) { fail(err); return; }
    const cards = [];
    // Musiqa
    const mc = h('div.sx-card', h('h3', '🎵 Profil musiqasi'));
    if (music.has) {
      const audio = h('audio', { src: music.url, controls: true, preload: 'none', loop: true });
      audio.style.width = '100%';
      mc.append(h('p', h('b', music.title)), audio);
    } else mc.append(h('p.sx-muted', music.mine ? "Profilingizga sevimli qo'shig'ingizni qo'ying — mehmonlar eshitadi." : "Hali musiqa qo'yilmagan."));
    if (music.mine) {
      const file = h('input', { type: 'file', accept: 'audio/mpeg,audio/ogg,audio/mp4,audio/wav,.mp3,.ogg,.m4a,.wav', hidden: true });
      file.addEventListener('change', async () => {
        const f = file.files[0];
        if (!f) return;
        if (f.size > 6 * 1024 * 1024) { toast('Fayl juda katta (6 MB gacha)'); return; }
        const form = new FormData();
        form.append('file', f);
        try { await api('/api/music', { method: 'POST', form }); toast('🎵 Musiqa qo\'yildi'); render(param); } catch (err) { fail(err); }
      });
      mc.append(h('div.sx-row', file, btn('btn btn--primary', music.has ? '🔁 Almashtirish' : '⬆️ Musiqa yuklash', () => file.click()),
        music.has ? btn('btn btn--ghost', "O'chirish", async () => { try { await api('/api/music/delete', { method: 'POST' }); render(param); } catch (err) { fail(err); } }) : ''));
    }
    cards.push(mc);
    // Do'stlik
    const bar = (f) => {
      const pct = f.next ? Math.min(100, Math.round((f.points / f.next) * 100)) : 100;
      const b = h('div.fr-bar', h('span'));
      b.firstChild.style.width = `${pct}%`;
      return b;
    };
    if (list) {
      const fc = h('div.sx-card', h('h3', "💞 Do'stlik darajalari"));
      if (!list.friends.length) fc.append(h('p.sx-muted', "Hali do'stingiz yo'q. O'yinda Telefon → Do'stlar orqali qo'shing."));
      list.friends.forEach((f) => fc.append(h('div.fr-row', h('div.sx-grow', h('b', f.name), h('small.sx-muted', ` · ${f.title} (${f.level}-daraja)`), bar(f)),
        h('small.sx-muted', f.next ? `${f.points}/${f.next}` : 'MAX'))));
      fc.append(h('p.sx-muted', "Daraja birga yozishgan xabarlar va do'st bo'lganingizga necha kun bo'lganiga qarab oshadi."));
      cards.push(fc);
    } else if (fr) {
      cards.push(h('div.sx-card', h('h3', "💞 Do'stligingiz"), h('p', h('b', `${fr.title}`), ` — ${fr.level}-daraja`), bar(fr),
        h('p.sx-muted', `${fr.msgs} ta xabar · ${fr.days} kundan beri do'st${fr.next ? ` · keyingi darajaga ${fr.next - fr.points} ochko` : ''}`)));
    }
    root.replaceChildren(...cards);
  }

  const extra = Oyin.extraLoaders || (Oyin.extraLoaders = {});
  const prev = extra.profile;
  extra.profile = async (param) => {
    await prev?.(param);
    render(param);
  };
})();
