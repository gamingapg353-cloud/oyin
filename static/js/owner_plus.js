// Owner «Boshqaruv»: buyurtmalar, reklama videosi, tilla yomg'iri va 2 barobar pul (site_plus.js kartalar qatoriga qo'shadi)
window.OwnerPlus = ({ h, btn, toast, fail }) => {
  const { api } = window.Oyin;
  const when = (t) => new Date(t * 1000).toLocaleString('ru', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

  function tillaCard() {
    const now = h('p.sx-muted'), row = h('div.sx-row');
    const draw = (t) => {
      now.textContent = [t?.rain ? "Tilla yomg'iri yog'yapti" : '', t?.x2 ? `2 barobar pul yoniq: yana ${Math.ceil(t.x2 / 60)} daqiqa` : ''].filter(Boolean).join(' · ') || "Hozir ikkalasi ham o'chiq";
      row.replaceChildren(btn('btn btn--primary', "🌧 Tilla yomg'iri", () => go('yomgir')),
        ...(t?.x2 ? [btn('btn btn--ghost', "2x ni o'chirish", () => go('x2', { min: 0 }))] : [10, 30, 60].map((m) => btn('btn btn--ghost', `2x · ${m} daq`, () => go('x2', { min: m })))));
      window.Tilla?.set(t);
    };
    const go = async (what, body = {}) => { try { draw((await api(`/api/tilla/${what}`, { method: 'POST', body })).tilla); toast(what === 'yomgir' ? "Hammaga tilla yog'yapti!" : body.min ? '2 barobar pul yondi' : "2 barobar pul o'chdi"); } catch (err) { fail(err); } };
    draw(null);
    api('/api/tilla').then((d) => draw(d.tilla)).catch(fail);
    return h('div.sx-card', h('h3', "💰 Hammaga sovg'a"),
      h('p.sx-muted', "Tilla yomg'iri — bir daqiqa davomida saytda, Mahallada va Neon shaharda tanga yog'adi, kim bossa o'shaniki (bir kishiga 10 000 so'mgacha). 2 barobar pul — ishlar, poygalar va o'yinlar mukofoti ikki marta ko'p."), row, now);
  }

  function orderCard() {
    const list = h('div.bq-orders'), note = h('p.sx-muted');
    const act = (o, what) => async () => { if (what === 'ochir' && !window.confirm(`${o.name}ning buyurtmasi o'chirilsinmi?`)) return; try { draw(await api(`/api/buyurtma/${o.id}/${what}`, { method: 'POST', body: {} })); } catch (err) { fail(err); } };
    const reach = (c) => { // raqam yoki @username bosilsa — Telegram ochiladi
      const u = /^@?([A-Za-z]\w{3,31})$/.exec(c) || /t\.me\/([\w+]{4,})/.exec(c), n = c.replace(/\D/g, '');
      const href = u ? `https://t.me/${u[1]}` : n.length >= 9 ? `https://t.me/+${n.length === 9 ? `998${n}` : n}` : c.includes('@') ? `mailto:${c}` : '';
      return href ? h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, c) : c;
    };
    const draw = (d) => {
      note.textContent = d.tg ? "Yangi buyurtma Telegramingizga ham keladi." : "Telegramingizga ham kelishi uchun Sozlamalarda botni ulang.";
      list.replaceChildren(...(d.rows.length ? d.rows.map((o) => h(`div.bq-order${o.done ? '.is-done' : ''}`, h('div.bq-order__top', h('b', o.name), h('span.bq-tag', o.kind), h('small.sx-muted', when(o.t))), h('p', reach(o.contact)), h('p.bq-order__wish', o.wish),
        h('div.sx-row', btn('btn btn--ghost btn--sm', o.done ? 'Qayta ochish' : '✓ Bajarildi', act(o, 'tayyor')), btn('btn btn--ghost btn--sm', "O'chirish", act(o, 'ochir'))))) : [h('p.sx-muted', "Hali buyurtma yo'q. Havolani Telegram kanalingizga qo'ying.")]));
    };
    api('/api/buyurtma').then(draw).catch(fail);
    const url = `${window.location.origin}/buyurtma`;
    return h('div.sx-card', h('h3', '🛠 Buyurtmalar'), note, h('div.sx-row', h('a.sx-grow', { href: '/buyurtma', target: '_blank' }, url.replace(/^https?:\/\//, '')),
      btn('btn btn--ghost btn--sm', 'Havolani nusxalash', () => navigator.clipboard.writeText(url).then(() => toast('Nusxalandi'), () => toast(url)))), list);
  }

  function adCard() {
    const box = h('div.bq-ad'), file = h('input', { type: 'file', accept: 'video/mp4,video/webm', hidden: true });
    const pick = btn('btn btn--primary', 'Video tanlash', () => file.click());
    const draw = (ad) => {
      box.replaceChildren(ad ? h('video', { src: `/reklama/${ad.file}`, controls: true, muted: true, playsinline: true, preload: 'metadata' }) : h('p.sx-muted', "Hali video yo'q — kirish sahifasida hech narsa ko'rinmaydi."));
      pick.textContent = ad ? 'Boshqa video' : 'Video tanlash';
      del.hidden = !ad;
    };
    const del = btn('btn btn--ghost', 'Olib tashlash', async () => { if (!window.confirm('Reklama videosi kirish sahifasidan olib tashlansinmi?')) return; try { draw((await api('/api/reklama/ochir', { method: 'POST', body: {} })).ad); } catch (err) { fail(err); } });
    del.hidden = true;
    let max = 24;
    file.addEventListener('change', async () => {
      const f = file.files[0];
      file.value = '';
      if (!f) return;
      if (f.size > max * 1048576) { toast(`Video ${max} MB dan oshmasin (bu — ${(f.size / 1048576).toFixed(0)} MB)`); return; }
      pick.disabled = true;
      pick.textContent = 'Yuklanyapti…';
      const v = document.createElement('video');
      v.preload = 'metadata';
      v.src = URL.createObjectURL(f);
      await new Promise((ok) => { v.onloadedmetadata = v.onerror = ok; setTimeout(ok, 4000); });
      const form = new FormData();
      form.append('video', f);
      form.append('tall', v.videoHeight > v.videoWidth ? '1' : '0');
      URL.revokeObjectURL(v.src);
      try { draw((await api('/api/reklama', { method: 'POST', form })).ad); toast('Video kirish sahifasida!'); } catch (err) { fail(err); }
      pick.disabled = false;
      if (pick.textContent === 'Yuklanyapti…') pick.textContent = 'Video tanlash';
    });
    api('/api/reklama').then((d) => { max = d.max; draw(d.ad); }).catch(fail);
    return h('div.sx-card', h('h3', '🎬 Bosh sahifadagi reklama videosi'), h('p.sx-muted', 'Kirish sahifasida, oyna tagida ovozsiz aylanadi; mehmon bossa ovozi chiqadi. mp4, 24 MB gacha.'), box, h('div.sx-row', pick, del, file));
  }
  return [orderCard(), tillaCard(), adCard()];
};
