// O'qish: Kurslar (dars + test), Kartalar (so'z yodlash), AI yordamchi va Tez yozish (10 barmoq)
(() => {
  const Oyin = window.Oyin;
  const { api, el, icon, avatarEl, viewLoaders } = Oyin;
  const { fail, btn, input, modal, toast, shrink } = Oyin.sx;
  const $ = (id) => document.getElementById(id);

  // =====================================================================
  //  Kurslar
  // =====================================================================
  const cs = { course: null, idx: 0, answers: {} };
  async function loadCourses(param) {
    const root = $('sx-courses');
    if (!root) return;
    if (param) { openCourse(Number(param)); return; }
    let d;
    try { d = await api('/api/study/courses'); } catch (err) { fail(err); return; }
    root.replaceChildren();
    const bar = el('div', 'hb-bar');
    bar.append(el('p', 'sx-muted sx-grow', "Darsni o'qing yoki videoni ko'ring, keyin testdan o'ting — keyingi dars ochiladi. Har bir dars uchun +50 so'm!"));
    if (d.staff) bar.append(btn('btn btn--primary', [icon('plus'), ' Kurs yaratish'], () => editCourse()));
    root.append(bar);
    if (!d.courses.length) { root.append(el('p', 'vt-empty', "Hali kurs yo'q")); return; }
    const grid = el('div', 'st-grid');
    d.courses.forEach((c) => {
      const a = el('a', 'st-course');
      a.href = `#courses/${c.id}`;
      const pct = c.lessons ? Math.round((100 * c.done) / c.lessons) : 0;
      const bar2 = el('div', 'st-progress');
      const fill = el('i');
      fill.style.width = `${pct}%`;
      bar2.append(fill);
      a.append(el('span', 'st-course__emoji', c.emoji), el('h3', '', c.title), el('p', 'sx-muted', c.about), bar2,
        el('small', 'sx-muted', c.done === c.lessons && c.lessons ? `✅ Tugatildi (${c.lessons} dars)` : `${c.done} / ${c.lessons} dars`));
      grid.append(a);
    });
    root.append(grid);
  }

  function editCourse(c) {
    const t = input('', 'Kurs nomi', c?.title || '');
    const e = input('st-emoji', 'Emoji', c?.emoji || '📘');
    e.maxLength = 4;
    const a = input('', 'Kurs haqida qisqacha', c?.about || '', 'textarea');
    a.rows = 3;
    const row = el('div', 'sx-row');
    row.append(e, t);
    modal({
      title: c ? 'Kursni tahrirlash' : 'Yangi kurs', body: [row, a],
      onOk: async () => {
        const r = await api('/api/study/course', { method: 'POST', body: { id: c?.id, title: t.value, emoji: e.value, about: a.value } });
        window.location.hash = `courses/${r.id}`;
        if (c) openCourse(c.id);
      },
    });
  }

  function quizEditor(list) {
    const box = el('div', 'st-qedit');
    const rows = [];
    function addQ(q = { q: '', options: ['', '', ''], a: 0 }) {
      const item = el('div', 'st-qedit__item');
      const qi = input('', 'Savol', q.q);
      const opts = q.options.concat(['', '', '']).slice(0, Math.max(3, q.options.length)).map((o, i) => {
        const r = el('label', 'st-qedit__opt');
        const radio = el('input');
        radio.type = 'radio';
        radio.name = `qa${rows.length}-${Math.random()}`;
        radio.checked = i === q.a;
        const oi = input('', `Javob ${i + 1}`, o);
        r.append(radio, oi);
        return { r, radio, oi };
      });
      const del = btn('sx-icon-btn', icon('trash'), () => { item.remove(); rows.splice(rows.indexOf(entry), 1); }, "Savolni o'chirish");
      const head = el('div', 'sx-row');
      head.append(qi, del);
      item.append(head, ...opts.map((o) => o.r));
      const entry = { qi, opts };
      rows.push(entry);
      box.append(item);
      opts.forEach((o) => o.radio.addEventListener('change', () => opts.forEach((x) => { x.radio.checked = x === o; })));
    }
    list.forEach(addQ);
    return {
      box, addQ,
      clear() { rows.splice(0); box.replaceChildren(); },
      value: () => rows.map(({ qi, opts }) => ({ q: qi.value.trim(), options: opts.map((o) => o.oi.value.trim()).filter(Boolean),
        a: Math.max(0, opts.filter((o) => o.oi.value.trim()).findIndex((o) => o.radio.checked)) })).filter((x) => x.q && x.options.length >= 2),
    };
  }

  function editLesson(courseId, l) {
    const t = input('', 'Dars nomi', l?.title || '');
    const yt = input('', 'YouTube havolasi (ixtiyoriy)', l?.yt ? `https://youtu.be/${l.yt}` : '');
    const b = input('hb-editor', 'Dars matni: tushuntirish, misollar...', l?.body || '', 'textarea');
    b.rows = 8;
    const quiz = quizEditor((l?.quiz || []).map((q, i) => ({ ...q, a: l.answers?.[i] ?? 0 })));
    const tools = el('div', 'sx-row');
    tools.append(btn('btn btn--ghost', [icon('plus'), ' Savol qo\'shish'], () => quiz.addQ()),
      btn('btn btn--ghost', '🤖 AI savol tuzsin', async (e) => {
        e.target.disabled = true;
        try {
          const r = await api('/api/study/ai-quiz', { method: 'POST', body: { text: `${t.value}\n${b.value}` } });
          quiz.clear();
          r.quiz.forEach((q) => quiz.addQ(q));
          toast(`🤖 AI ${r.quiz.length} ta savol tuzdi — tekshirib chiqing`);
        } catch (err) { fail(err); } finally { e.target.disabled = false; }
      }));
    modal({
      title: l ? 'Darsni tahrirlash' : 'Yangi dars', wide: true,
      body: [t, yt, b, el('h4', '', 'Test savollari (to\'g\'ri javobni belgilang)'), quiz.box, tools],
      onOk: async () => {
        await api(`/api/study/course/${courseId}/lesson`, { method: 'POST', body: { id: l?.id, title: t.value, yt: yt.value, body: b.value, quiz: quiz.value() } });
        openCourse(courseId, true);
      },
    });
  }

  async function openCourse(id, keep) {
    const root = $('sx-courses');
    let d;
    try { d = await api(`/api/study/course/${id}`); } catch (err) { fail(err); window.location.hash = 'courses'; return; }
    if (!keep || cs.course?.id !== id) {
      cs.idx = Math.max(0, d.lessons.findIndex((l) => !l.done && !l.locked));
      if (d.lessons.every((l) => l.done)) cs.idx = 0;
    }
    cs.course = d.course;
    cs.idx = Math.min(cs.idx, Math.max(0, d.lessons.length - 1));
    root.replaceChildren();
    const head = el('div', 'hb-bar');
    head.append(btn('vt-back', [icon('arrow-left'), ' Kurslar'], () => { window.location.hash = 'courses'; }),
      el('h2', 'st-title sx-grow', `${d.course.emoji} ${d.course.title}`));
    if (d.staff) {
      head.append(btn('btn btn--ghost', [icon('plus'), ' Dars'], () => editLesson(id)),
        btn('btn btn--ghost', [icon('pen'), ' Kurs'], () => editCourse(d.course)),
        btn('sx-icon-btn', icon('trash'), async () => {
          if (!window.confirm("Butun kurs o'chirilsinmi?")) return;
          try { await api(`/api/study/course/${id}/delete`, { method: 'POST' }); window.location.hash = 'courses'; } catch (err) { fail(err); }
        }, "Kursni o'chirish"));
    }
    root.append(head);
    if (!d.lessons.length) { root.append(el('p', 'vt-empty', "Bu kursda hali dars yo'q")); return; }
    const page = el('div', 'st-course-page');
    const side = el('nav', 'st-lessons');
    d.lessons.forEach((l, i) => {
      const b = btn(`st-lesson${i === cs.idx ? ' is-on' : ''}${l.done ? ' is-done' : ''}`, [
        el('span', 'st-lesson__n', l.done ? '✓' : l.locked ? '🔒' : String(i + 1)), el('span', '', l.title)], () => {
        if (l.locked) { toast("🔒 Avval oldingi darsni tugating"); return; }
        cs.idx = i; openCourse(id, true);
      });
      side.append(b);
    });
    const l = d.lessons[cs.idx];
    const main = el('article', 'st-lesson-body');
    const top = el('div', 'hb-bar');
    top.append(el('h2', 'sx-grow', `${cs.idx + 1}. ${l.title}`));
    if (d.staff) top.append(btn('btn btn--ghost', [icon('pen'), ' Tahrirlash'], () => editLesson(id, l)),
      btn('sx-icon-btn', icon('trash'), async () => {
        if (!window.confirm("Dars o'chirilsinmi?")) return;
        try { await api(`/api/study/lesson/${l.id}/delete`, { method: 'POST' }); openCourse(id, true); } catch (err) { fail(err); }
      }, "Darsni o'chirish"));
    main.append(top);
    if (l.yt) {
      const v = el('div', 'vt-player');
      const f = el('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${l.yt}?rel=0`;
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.title = l.title;
      v.append(f);
      main.append(v);
    }
    if (l.body) main.append(el('div', 'st-text', l.body));
    if (l.quiz.length) main.append(quizBlock(id, l));
    else if (!l.done) main.append(btn('btn btn--primary', '✅ Darsni tugatdim', () => submit(id, l, [])));
    const nav = el('div', 'sx-row st-nav');
    if (cs.idx > 0) nav.append(btn('btn btn--ghost', '← Oldingi', () => { cs.idx -= 1; openCourse(id, true); }));
    const nxt = d.lessons[cs.idx + 1];
    if (nxt) nav.append(btn(`btn ${nxt.locked ? 'btn--ghost' : 'btn--primary'}`, 'Keyingi →', () => {
      if (nxt.locked) { toast("🔒 Avval testdan o'ting"); return; }
      cs.idx += 1; openCourse(id, true);
    }));
    main.append(nav);
    page.append(side, main);
    root.append(page);
  }

  function quizBlock(courseId, l) {
    const box = el('section', 'st-quiz');
    box.append(el('h3', '', `📝 Test${l.done ? ` — oldingi natija: ${l.score}%` : ''}`));
    const chosen = {};
    const items = l.quiz.map((q, qi) => {
      const item = el('div', 'st-quiz__q');
      item.append(el('p', '', `${qi + 1}. ${q.q}`));
      const opts = q.options.map((o, oi) => {
        const b = btn('st-opt', o, () => {
          chosen[qi] = oi;
          opts.forEach((x, k) => x.classList.toggle('is-on', k === oi));
        });
        return b;
      });
      item.append(...opts);
      box.append(item);
      return { item, opts };
    });
    const res = el('p', 'st-result');
    const send = btn('btn btn--primary', 'Tekshirish', async () => {
      if (Object.keys(chosen).length < l.quiz.length) { toast('Hamma savolga javob bering'); return; }
      const r = await submit(courseId, l, l.quiz.map((_, i) => chosen[i]), true);
      if (!r) return;
      items.forEach(({ opts }, qi) => {
        const good = r.right.includes(qi);
        opts.forEach((o, oi) => {
          o.classList.remove('is-good', 'is-bad');
          if (oi === chosen[qi]) o.classList.add(good ? 'is-good' : 'is-bad');
          if (r.correct && oi === r.correct[qi]) o.classList.add('is-good');
        });
      });
      res.textContent = r.passed ? `🎉 ${r.score}% — o'tdingiz!${r.prize ? ` +${r.prize} so'm` : ''}` : `😕 ${r.score}% — kamida 60% kerak. Darsni qayta o'qib, yana urinib ko'ring.`;
      res.className = `st-result ${r.passed ? 'is-good' : 'is-bad'}`;
      if (r.passed) setTimeout(() => openCourse(courseId, true), 1600);
    });
    box.append(send, res);
    return box;
  }

  async function submit(courseId, l, answers, quiet) {
    try {
      const r = await api(`/api/study/lesson/${l.id}/submit`, { method: 'POST', body: { answers } });
      if (!quiet) { toast(r.prize ? `✅ Dars tugadi! +${r.prize} so'm` : '✅ Dars tugadi'); openCourse(courseId, true); }
      return r;
    } catch (err) { fail(err); return null; }
  }
  viewLoaders.courses = loadCourses;

  // =====================================================================
  //  Kartalar
  // =====================================================================
  async function loadCards(param) {
    const root = $('sx-cards');
    if (!root) return;
    if (param) { studyDeck(Number(param)); return; }
    let d;
    try { d = await api('/api/study/decks'); } catch (err) { fail(err); return; }
    root.replaceChildren();
    const bar = el('div', 'hb-bar');
    bar.append(el('p', 'sx-muted sx-grow', "Kartani bosing — orqasi ochiladi. Bilsangiz «Bilaman», bilmasangiz — «Yana ko'rsat». Bilmagan so'zlar ko'proq chiqadi."),
      btn('btn btn--primary', [icon('plus'), " To'plam yaratish"], () => editDeck()));
    root.append(bar);
    const grid = el('div', 'st-grid');
    d.decks.forEach((k) => {
      const a = el('a', 'st-deck');
      a.href = `#cards/${k.id}`;
      const pr = el('div', 'st-progress');
      const f = el('i');
      f.style.width = `${k.count ? Math.round((100 * k.learned) / k.count) : 0}%`;
      pr.append(f);
      a.append(el('span', 'st-deck__stack', '🃏'), el('h3', '', k.title), el('small', 'sx-muted', `${k.count} ta karta · ${k.mine ? 'siz yaratgansiz' : k.name}`), pr,
        el('small', 'sx-muted', `Yodlandi: ${k.learned} / ${k.count}`));
      grid.append(a);
    });
    root.append(grid);
  }

  function editDeck(k) {
    const t = input('', "To'plam nomi (masalan: Inglizcha so'zlar)", k?.title || '');
    const area = input('hb-editor', 'Har qatorga bitta karta:  so\'z - tarjimasi\napple - olma\nbook - kitob', (k?.cards || []).map((c) => `${c.front} - ${c.back}`).join('\n'), 'textarea');
    area.rows = 12;
    modal({
      title: k ? "To'plamni tahrirlash" : "Yangi to'plam", wide: true,
      body: [t, area, el('p', 'sx-muted', 'Format: oldi - orqasi (orasida tire). Kamida 2 ta karta.')],
      onOk: async () => {
        const cards = area.value.split('\n').map((line) => {
          const i = line.search(/\s[-–—=:]\s|\t/);
          return i < 0 ? null : { front: line.slice(0, i).trim(), back: line.slice(i).replace(/^\s*[-–—=:\t]\s*/, '').trim() };
        }).filter((c) => c && c.front && c.back);
        const r = await api('/api/study/deck', { method: 'POST', body: { id: k?.id, title: t.value, cards } });
        window.location.hash = `cards/${r.id}`;
        if (k) studyDeck(k.id);
      },
    });
  }

  async function studyDeck(id) {
    const root = $('sx-cards');
    let deck;
    try { ({ deck } = await api(`/api/study/deck/${id}`)); } catch (err) { fail(err); window.location.hash = 'cards'; return; }
    const boxes = deck.boxes;
    let saveTimer = 0;
    const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => api(`/api/study/progress/${id}`, { method: 'POST', body: { boxes } }).catch(() => {}), 700); };
    let reverse = false;
    let queue = [];
    const build = () => {
      queue = deck.cards.map((_, i) => i).sort((a, b) => ((boxes[a] || 0) - (boxes[b] || 0)) || Math.random() - 0.5);
    };
    build();
    root.replaceChildren();
    const head = el('div', 'hb-bar');
    head.append(btn('vt-back', [icon('arrow-left'), ' Kartalar'], () => { window.location.hash = 'cards'; }), el('h2', 'st-title sx-grow', deck.title));
    const rev = btn('vt-chip', '⇄ Teskari', () => { reverse = !reverse; rev.classList.toggle('is-on', reverse); show(); });
    head.append(rev);
    if (deck.can_edit) head.append(btn('btn btn--ghost', [icon('pen'), ' Tahrirlash'], () => editDeck(deck)),
      btn('sx-icon-btn', icon('trash'), async () => {
        if (!window.confirm("To'plam o'chirilsinmi?")) return;
        try { await api(`/api/study/deck/${id}/delete`, { method: 'POST' }); window.location.hash = 'cards'; } catch (err) { fail(err); }
      }, "O'chirish"));
    const stat = el('p', 'st-deck-stat');
    const card = el('button', 'st-flip');
    card.type = 'button';
    const inner = el('div', 'st-flip__inner');
    const front = el('div', 'st-flip__face');
    const back = el('div', 'st-flip__face st-flip__face--back');
    inner.append(front, back);
    card.append(inner);
    card.addEventListener('click', () => card.classList.toggle('is-flipped'));
    const acts = el('div', 'st-flip-acts');
    const no = btn('btn btn--ghost st-no', "😕 Yana ko'rsat", () => answer(false));
    const yes = btn('btn btn--primary st-yes', '✅ Bilaman', () => answer(true));
    const speak = btn('sx-icon-btn', icon('volume'), (e) => {
      e.stopPropagation();
      const c = deck.cards[queue[0]];
      const u = new SpeechSynthesisUtterance(c.front);
      if (/^[\x20-\x7e]+$/.test(c.front)) u.lang = 'en-US';
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    }, 'Ovoz chiqarib o\'qish');
    acts.append(no, speak, yes);
    root.append(head, stat, card, acts, el('p', 'sx-muted st-keys', 'Klaviatura: Probel — aylantirish, → — bilaman, ← — yana'));
    function show() {
      const learned = deck.cards.filter((_, i) => (boxes[i] || 0) >= 3).length;
      stat.textContent = `Yodlandi: ${learned} / ${deck.cards.length}`;
      if (learned === deck.cards.length && deck.cards.length) stat.textContent += ' 🎉 Hammasi yodlandi!';
      const c = deck.cards[queue[0]];
      card.classList.remove('is-flipped');
      front.textContent = reverse ? c.back : c.front;
      back.textContent = reverse ? c.front : c.back;
      const lvl = boxes[queue[0]] || 0;
      front.dataset.lvl = '●'.repeat(Math.min(lvl, 5)) + '○'.repeat(Math.max(0, 5 - lvl));
    }
    function answer(ok) {
      const i = queue.shift();
      boxes[i] = ok ? Math.min(5, (boxes[i] || 0) + 1) : 0;
      queue.splice(ok ? queue.length : Math.min(3, queue.length), 0, i);
      save();
      show();
    }
    const onKey = (e) => {
      if (!root.isConnected || root.closest('.view').hidden || document.querySelector('.sx-modal')) { document.removeEventListener('keydown', onKey); return; }
      if (e.target.matches('input, textarea')) return;
      if (e.key === ' ') { e.preventDefault(); card.classList.toggle('is-flipped'); } else if (e.key === 'ArrowRight') answer(true); else if (e.key === 'ArrowLeft') answer(false);
    };
    document.addEventListener('keydown', onKey);
    show();
  }
  viewLoaders.cards = loadCards;

  // =====================================================================
  //  AI yordamchi
  // =====================================================================
  const AI_KEY = 'sx-ai-chat';
  let aiMsgs = JSON.parse(sessionStorage.getItem(AI_KEY) || '[]');
  let aiChat = Number(sessionStorage.getItem(`${AI_KEY}-id`)) || null; // hozirgi suhbat (serverda saqlanadi)
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function md(text) {
    // Oddiy markdown: kod bloklari, **qalin**, `kod`, ro'yxatlar, sarlavhalar (avval hammasi xavfsiz qilinadi)
    const box = el('div', 'ai-md');
    String(text).split(/```/).forEach((part, i) => {
      if (i % 2) { const pre = el('pre'); pre.textContent = part.replace(/^[a-z]*\n/, ''); box.append(pre); return; }
      let html = '';
      let list = '';
      part.split('\n').forEach((line) => {
        let l = esc(line).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/(^|\s)\*(\S.*?)\*(?=\s|$)/g, '$1<i>$2</i>');
        const m = l.match(/^\s*([-*•]|\d+[.)])\s+(.*)/);
        if (m) {
          const tag = /\d/.test(m[1]) ? 'ol' : 'ul';
          if (list !== tag) { html += list ? `</${list}>` : ''; html += `<${tag}>`; list = tag; }
          html += `<li>${m[2]}</li>`;
          return;
        }
        if (list) { html += `</${list}>`; list = ''; }
        const h = l.match(/^#{1,4}\s+(.*)/);
        if (h) l = `<h4>${h[1]}</h4>`;
        else if (l.trim()) l = `<p>${l}</p>`;
        html += l;
      });
      if (list) html += `</${list}>`;
      const d = el('div');
      d.innerHTML = html;
      box.append(...d.childNodes);
    });
    return box;
  }
  // Rasmlar sessionStorage ni to'ldirmasin: faqat oxirgi 2 tasi saqlanadi
  function saveAi() {
    const keep = aiMsgs.slice(-30);
    let pics = 0;
    for (let i = keep.length - 1; i >= 0; i -= 1) {
      if (keep[i].img && (pics += 1) > 2) keep[i] = { ...keep[i], img: undefined, text: keep[i].text || '📷 (rasm)' };
    }
    try { if (aiChat) sessionStorage.setItem(`${AI_KEY}-id`, aiChat); else sessionStorage.removeItem(`${AI_KEY}-id`); } catch { /* */ }
    try { sessionStorage.setItem(AI_KEY, JSON.stringify(keep)); } catch { try { sessionStorage.removeItem(AI_KEY); } catch { /* */ } }
  }
  function dataFile(url) {
    const [head, b64] = url.split(',');
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) arr[i] = bin.charCodeAt(i);
    return new File([arr], 'rasm', { type: head.slice(5, head.indexOf(';')) });
  }
  // Brauzer ocha oladigan har qanday rasmni JPG ga aylantirish
  function toJpeg(file) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 1600 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        c.toBlob((b) => resolve(b ? new File([b], 'rasm.jpg', { type: 'image/jpeg' }) : null), 'image/jpeg', 0.85);
      };
      img.onerror = () => { URL.revokeObjectURL(img.src); resolve(null); };
      img.src = URL.createObjectURL(file);
    });
  }
  // AI ko'rsatgan amallar: bo'limni ochish, saytdan qidirish
  function runAiAction(a) {
    if (a.type === 'go' && /^[a-z-]+(\/[a-z0-9-]+){0,2}$/.test(a.hash)) window.location.hash = a.hash;
    if (a.type === 'search') {
      const inp = document.getElementById('gsearch-input');
      if (inp) { inp.value = a.q; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus(); }
    }
  }
  // Boshqaruv amali (ball, ban, e'lon...): faqat foydalanuvchi bosganda, saytning o'z API si orqali bajariladi
  const AI_API_OK = /^\/api\/(users\/\d+\/points|points\/gift|ban|admin\/announce|homeworks|users|ab\/build)$/;
  // AI yasagan bo'lim tayyor bo'lsa — ochish tugmasi va chap menyuni yangilash
  function builtDone(res, list) {
    if (!res || !res.hash) return;
    list?.push({ type: 'go', hash: res.hash, label: `➡ ${res.icon || '✨'} ${res.title} — ochish` });
    toast(`✨ «${res.title}» saytga qo'shildi!`);
  }
  async function runAiApi(a, b) {
    if (a.done || !AI_API_OK.test(a.url) || a.method !== 'POST') return;
    if (!window.confirm(`Bajarilsinmi?

${a.ask || a.label}`)) return;
    b.disabled = true;
    try {
      const res = a.url === '/api/ab/build' ? await Oyin.abBuild(a.body, (sec) => { b.textContent = `🛠 AI yasayapti... ${sec} s`; }) : await api(a.url, { method: 'POST', body: a.body });
      a.done = true;
      a.err = undefined;
      if (res && res.hash) { builtDone(res, null); b.after(btn('btn btn--ghost ai__act', `➡ ${res.icon || '✨'} ${res.title} — ochish`, () => runAiAction({ type: 'go', hash: res.hash }))); }
      b.classList.remove('is-err');
      b.textContent = `✔ Bajarildi: ${a.ask || a.label}`;
      b.classList.add('is-done');
      toast('✅ Bajarildi');
      saveAi();
    } catch (err) {
      b.disabled = false;
      fail(err);
    }
  }
  function aiActions(actions) {
    const row = el('div', 'ai__acts');
    actions.forEach((a) => {
      if (a.type === 'api') {
        if (!AI_API_OK.test(a.url || '')) return;
        const b = btn('btn btn--primary ai__act', a.done ? `✔ Bajarildi: ${a.ask || a.label}` : a.label, () => runAiApi(a, b));
        if (a.done) { b.disabled = true; b.classList.add('is-done'); }
        else if (a.err) { b.textContent = `❌ ${a.ask || a.label}: ${a.err} — qayta urinish`; b.classList.add('is-err'); }
        row.append(b);
      } else row.append(btn('btn btn--ghost ai__act', a.label, () => runAiAction(a)));
    });
    return row;
  }
  function loadAi() {
    const root = $('sx-ai');
    if (!root) return;
    root.replaceChildren();
    const wrap = el('div', 'ai');
    const list = el('div', 'ai__list');
    const form = el('form', 'ai__form');
    const t = input('ai__input', "Savolingizni yozing... (masalan: kasrlarni qanday qo'shamiz?)", '', 'textarea');
    t.rows = 1;
    const send = btn('btn btn--primary ai__send', icon('send'), null, 'Yuborish');
    send.type = 'submit';
    // Rasm: kitob sahifasi, daftar, masala — AI o'qib, yechib beradi
    let pic = null;
    const picIn = el('input');
    picIn.type = 'file';
    picIn.accept = 'image/*';
    picIn.hidden = true;
    const picBtn = btn('ai__pic-btn', icon('camera'), () => picIn.click(), 'Rasm yuborish (masala, kitob sahifasi)');
    const picBox = el('div', 'ai__pic');
    picBox.hidden = true;
    async function setPic(file) {
      if (!file || !/^image\//.test(file.type)) return;
      let small = await shrink(file, 1600);
      if (!/^image\/(jpeg|png|webp)$/.test(small.type)) small = (await toJpeg(small)) || small; // iPhone HEIC va boshqalar
      const url = await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(small); });
      if (!/^data:image\/(jpeg|png|webp);base64,/.test(url)) { toast("Bu rasm ochilmadi — skrinshot yoki JPG rasm yuboring"); return; }
      pic = url;
      const im = el('img');
      im.src = url;
      im.alt = '';
      picBox.replaceChildren(im, btn('ai__pic-x', icon('x'), () => { pic = null; picBox.hidden = true; picBox.replaceChildren(); }, 'Olib tashlash'));
      picBox.hidden = false;
      if (!t.value.trim()) t.placeholder = 'Rasmdagi masala haqida yozing yoki shunchaki yuboring';
      t.focus();
    }
    picIn.addEventListener('change', () => { setPic(picIn.files[0]); picIn.value = ''; });
    t.addEventListener('paste', (e) => {
      const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/'));
      if (f) { e.preventDefault(); setPic(f); }
    });
    form.addEventListener('dragover', (e) => { e.preventDefault(); form.classList.add('is-over'); });
    form.addEventListener('dragleave', () => form.classList.remove('is-over'));
    form.addEventListener('drop', (e) => { e.preventDefault(); form.classList.remove('is-over'); setPic(e.dataTransfer.files[0]); });
    const row = el('div', 'ai__row');
    row.append(picBtn, t, send, picIn);
    form.append(picBox, row);
    const left = el('small', 'sx-muted ai__left');
    function bubble(m) {
      const b = el('div', `ai__msg ai__msg--${m.role}`);
      if (m.role === 'ai') {
        const body = md(m.text);
        if (m.actions?.length) body.append(aiActions(m.actions));
        b.append(el('span', 'ai__av', '🤖'), body);
      } else {
        if (m.img) { const im = el('img', 'ai__msg-img'); im.src = m.img; im.alt = 'Yuborilgan rasm'; b.append(im); }
        if (m.text) b.append(el('p', '', m.text));
      }
      return b;
    }
    function render() {
      list.replaceChildren();
      if (!aiMsgs.length) {
        const hello = el('div', 'ai__hello');
        hello.append(el('span', 'ai__big', '🤖'), el('h2', '', "Salom! Men O'yin AI yordamchisiman"),
          el('p', 'sx-muted', "Matematika, fizika, ingliz tili, tarix, dasturlash — istalgan fandan so'rang. Tushuntirib beraman!"),
          el('p', 'sx-muted', "📷 Masala yoki kitob sahifasini rasmga olib yuboring — o'qib, bosqichma-bosqich yechib beraman."),
          el('p', 'sx-muted', "🧭 Sayt haqida ham so'rang: bo'limlarni ochib beraman, eslatma yozaman, kalendarga eslatma qo'shaman."));
        const chips = el('div', 'ai__chips');
        ["Bugun nima qilishim kerak?", "Saytda nima bo'ldi?", 'Eslatmalarni och', "Ertaga soat 17:00 da matematika tayyorlashni eslat",
          "Kasrlarni qanday qo'shamiz?", 'Fotosintez nima?', 'Present Simple qachon ishlatiladi?', 'CSS da flexbox nima?', 'Pifagor teoremasini tushuntir', 'Amir Temur haqida qisqacha']
          .forEach((q) => chips.append(btn('vt-chip', q, () => { t.value = q; form.requestSubmit(); })));
        hello.append(chips);
        list.append(hello);
      }
      aiMsgs.forEach((m) => list.append(bubble(m)));
      list.scrollTop = list.scrollHeight;
    }
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const typed = t.value.trim();
      if ((!typed && !pic) || send.disabled) return;
      const text = typed || 'Rasmdagi masalani yechib, tushuntirib ber';
      const image = pic;
      aiMsgs.push(image ? { role: 'me', text: typed, img: image } : { role: 'me', text });
      t.value = '';
      pic = null;
      picBox.hidden = true;
      picBox.replaceChildren();
      render();
      const wait = el('div', 'ai__msg ai__msg--ai ai__typing');
      wait.append(el('span', 'ai__av', '🤖'), el('span', 'ai__dots', '•••'));
      list.append(wait);
      list.scrollTop = list.scrollHeight;
      send.disabled = true;
      try {
        const history = aiMsgs.slice(-12).map((m) => ({ role: m.role, text: m.text || (m.img ? '(rasm yubordim)' : '') }));
        history[history.length - 1].text = text;
        const r = await api('/api/study/ai', { method: 'POST', body: { messages: history, image, chat: aiChat } });
        // Owner/admin buyurgan amallar darhol bajariladi (saytning o'z API si, o'z huquqlari bilan)
        for (const a of r.actions || []) {
          if (!a.run || a.type !== 'api' || !AI_API_OK.test(a.url || '')) continue;
          if (a.url === '/api/ab/build') { wait.textContent = "🛠 AI saytga yangi bo'lim yasayapti... (1–2 daqiqa)"; }
          try { const res = a.url === '/api/ab/build' ? await Oyin.abBuild(a.body, (sec) => { wait.textContent = `🛠 AI saytga yangi bo'lim yasayapti... ${sec} soniya`; }) : await api(a.url, { method: 'POST', body: a.body }); a.done = true; builtDone(res, r.actions); } catch (err) { a.err = err.message || 'Xato'; }
        }
        aiMsgs.push({ role: 'ai', text: r.text, actions: r.actions || [] });
        if (r.chat) { aiChat = r.chat.id; loadChats(); }
        if (r.auto) setTimeout(() => runAiAction({ type: 'go', hash: r.auto }), 1200);
        if (r.left != null) left.textContent = `Bugun yana ${r.left} ta savol bera olasiz`;
      } catch (err) {
        aiMsgs.pop();
        t.value = typed;
        if (image) setPic(dataFile(image));
        fail(err);
      } finally {
        send.disabled = false;
        saveAi();
        render();
        t.focus();
      }
    });
    t.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
    t.addEventListener('input', () => { t.style.height = 'auto'; t.style.height = `${Math.min(160, t.scrollHeight)}px`; });
    // Chap tomonda: oldingi suhbatlar ro'yxati (Claude/ChatGPT kabi)
    const shell = el('div', 'ai-shell');
    const side = el('aside', 'ai-side');
    const chatsBox = el('div', 'ai-side__list');
    const closeSide = () => shell.classList.remove('is-side');
    function newChat() {
      aiMsgs = [];
      aiChat = null;
      saveAi();
      render();
      markActive();
      closeSide();
      t.focus();
    }
    function markActive() {
      chatsBox.querySelectorAll('.ai-side__item').forEach((x) => x.classList.toggle('is-on', Number(x.dataset.id) === aiChat));
    }
    async function openChat(id) {
      try {
        const r = await api(`/api/study/ai/chats/${id}`);
        aiMsgs = r.msgs;
        aiChat = r.id;
        saveAi();
        render();
        markActive();
        closeSide();
      } catch (err) { fail(err); }
    }
    function chatItem(c) {
      const it = el('div', 'ai-side__item');
      it.dataset.id = c.id;
      const open = btn('ai-side__open', c.title, () => openChat(c.id), c.title);
      const ren = btn('ai-side__ic', icon('pen'), async () => {
        const v = window.prompt("Suhbat nomi", c.title);
        if (!v || !v.trim()) return;
        try { await api(`/api/study/ai/chats/${c.id}`, { method: 'POST', body: { title: v } }); loadChats(); } catch (err) { fail(err); }
      }, "Nomini o'zgartirish");
      const del = btn('ai-side__ic', icon('trash'), async () => {
        if (!window.confirm(`«${c.title}» suhbatini o'chirasizmi?`)) return;
        try {
          await api(`/api/study/ai/chats/${c.id}`, { method: 'POST', body: { delete: true } });
          if (aiChat === c.id) newChat();
          loadChats();
        } catch (err) { fail(err); }
      }, "O'chirish");
      it.append(open, ren, del);
      return it;
    }
    async function loadChats() {
      try {
        const r = await api('/api/study/ai/chats');
        if (!r.chats.length) { chatsBox.replaceChildren(el('p', 'sx-muted ai-side__empty', "Hali suhbat yo'q. Savol bering — shu yerda saqlanadi.")); return; }
        // Bugun / Kecha / Oldinroq bo'yicha guruhlash
        const day = 86400000;
        const today = new Date().setHours(0, 0, 0, 0);
        const groups = [['Bugun', (x) => x >= today], ['Kecha', (x) => x >= today - day], ['Shu hafta', (x) => x >= today - 7 * day], ['Oldinroq', () => true]];
        const out = [];
        let gi = -1;
        r.chats.forEach((c) => {
          const ms = c.updated * 1000;
          const g = groups.findIndex(([, f]) => f(ms));
          if (g !== gi) { gi = g; out.push(el('h5', 'ai-side__group', groups[g][0])); }
          out.push(chatItem(c));
        });
        chatsBox.replaceChildren(...out);
        markActive();
      } catch (err) { chatsBox.replaceChildren(el('p', 'sx-muted ai-side__empty', "Suhbatlar yuklanmadi")); }
    }
    side.append(btn('btn btn--primary ai-side__new', [icon('plus'), ' Yangi suhbat'], newChat), el('h4', 'ai-side__title', 'Suhbatlar'), chatsBox);
    const top = el('div', 'ai__top');
    top.append(btn('btn btn--ghost ai__side-btn', [icon('menu'), ' Suhbatlar'], () => shell.classList.toggle('is-side')), left,
      btn('btn btn--ghost', [icon('plus'), ' Yangi suhbat'], newChat));
    wrap.append(top, list, form);
    const shade = el('div', 'ai-shell__shade');
    shade.addEventListener('click', closeSide);
    shell.append(side, shade, wrap);
    root.append(shell);
    render();
    loadChats();
  }
  viewLoaders.ai = loadAi;

  // =====================================================================
  //  Tez yozish (10 barmoq)
  // =====================================================================
  const WORDS = {
    uz: "men sen biz kitob maktab do'st uy ota ona suv non olma bola qiz o'qish yozish o'yin kompyuter dastur sayt rang katta kichik tez sekin yaxshi chiroyli bugun ertaga kecha yil oy kun soat daqiqa shahar qishloq daraxt gul quyosh yulduz osmon dengiz tog' daryo bahor yoz kuz qish ilm bilim savol javob dars ustoz sinf daftar ruchka qalam".split(' '),
    en: 'the and you that was for are with his they this have from one had word but not what all were when your can said there use each which she how their will other about out many then them these some her would make like him into time has look two more write see number way could people than first water been call who oil now find long down day did get come made may part'.split(' '),
    code: '<div> </div> <p> </p> <a href=""> <img src="" alt=""> class="box" id="main" color: red; margin: 0; padding: 8px; display: flex; const x = 5; let i = 0; function go() {} if (a > b) {} return true; console.log(x); document.querySelector(".box") addEventListener("click", fn) for (let i = 0; i < 10; i++)'.split(' '),
  };
  const ROWS = ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./'];
  const FINGER = { q: 1, a: 1, z: 1, w: 2, s: 2, x: 2, e: 3, d: 3, c: 3, r: 4, f: 4, v: 4, t: 4, g: 4, b: 4, y: 5, h: 5, n: 5, u: 5, j: 5, m: 5, i: 6, k: 6, ',': 6, o: 7, l: 7, '.': 7, p: 8, ';': 8, '/': 8, "'": 8 };
  const ty = { lang: 'uz', secs: 60 };
  async function loadTyping() {
    const root = $('sx-typing');
    if (!root) return;
    root.replaceChildren();
    const page = el('div', 'ty');
    const main = el('div', 'ty__main');
    const side = el('aside', 'sx-card ty__side');
    const opts = el('div', 'hb-bar');
    [['uz', "O'zbekcha"], ['en', 'Inglizcha'], ['code', 'Kod']].forEach(([k, t]) => opts.append(btn(`vt-chip${ty.lang === k ? ' is-on' : ''}`, t, () => { ty.lang = k; loadTyping(); })));
    opts.append(el('span', 'sx-grow'));
    [[30, '30 s'], [60, '1 daq'], [120, '2 daq']].forEach(([k, t]) => opts.append(btn(`vt-chip${ty.secs === k ? ' is-on' : ''}`, t, () => { ty.secs = k; loadTyping(); })));
    const stats = el('div', 'ty__stats');
    const sTime = el('strong', '', String(ty.secs));
    const sWpm = el('strong', '', '0');
    const sAcc = el('strong', '', '100%');
    [[sTime, 'soniya'], [sWpm, "so'z/daq"], [sAcc, 'aniqlik']].forEach(([n, l]) => { const b = el('div'); b.append(n, el('small', '', l)); stats.append(b); });
    const words = [];
    for (let len = 0; len < 600;) { const w = WORDS[ty.lang][Math.floor(Math.random() * WORDS[ty.lang].length)]; words.push(w); len += w.length + 1; }
    const text = words.join(' ');
    const box = el('div', 'ty__text');
    const spans = [...text].map((ch) => el('span', '', ch));
    box.append(...spans);
    const hidden = el('textarea', 'ty__input');
    hidden.setAttribute('autocapitalize', 'off');
    hidden.setAttribute('autocomplete', 'off');
    hidden.spellcheck = false;
    hidden.setAttribute('aria-label', 'Shu yerga yozing');
    const hint = el('p', 'sx-muted ty__hint', '👆 Matn ustiga bosing va yozishni boshlang. Vaqt birinchi harfdan boshlanadi.');
    const kb = el('div', 'ty__kb');
    const keyEls = {};
    ROWS.forEach((r) => {
      const row = el('div', 'ty__row');
      [...r].forEach((k) => { const key = el('span', `ty__key f${FINGER[k] || 0}`, k); keyEls[k] = key; row.append(key); });
      kb.append(row);
    });
    const space = el('span', 'ty__key ty__space', 'probel');
    keyEls[' '] = space;
    const srow = el('div', 'ty__row');
    srow.append(space);
    kb.append(srow);
    const result = el('div', 'ty__result');
    result.hidden = true;
    main.append(opts, stats, box, hidden, hint, kb, result);
    page.append(main, side);
    root.append(page);

    let pos = 0;
    let errors = 0;
    let typed = 0;
    let start = 0;
    let timer = 0;
    let done = false;
    const mark = () => {
      spans.forEach((s, i) => s.classList.toggle('is-cur', i === pos));
      Object.values(keyEls).forEach((k) => k.classList.remove('is-next'));
      keyEls[(text[pos] || '').toLowerCase()]?.classList.add('is-next');
      const cur = spans[pos];
      if (cur) box.scrollTop = Math.max(0, cur.offsetTop - box.offsetTop - 40);
    };
    const wpm = () => { const m = (Date.now() - start) / 60000; return m > 0 ? Math.round(pos / 5 / m) : 0; };
    const acc = () => (typed ? Math.round((100 * (typed - errors)) / typed) : 100);
    function tick() {
      const left = Math.max(0, ty.secs - Math.floor((Date.now() - start) / 1000));
      sTime.textContent = left;
      sWpm.textContent = wpm();
      sAcc.textContent = `${acc()}%`;
      if (left <= 0) finish();
    }
    async function finish() {
      if (done) return;
      done = true;
      clearInterval(timer);
      hidden.blur();
      const secs = Math.round((Date.now() - start) / 1000);
      const w = Math.round(pos / 5 / (secs / 60));
      result.hidden = false;
      result.replaceChildren(el('h3', '', `⏱️ Natija: ${w} so'z/daqiqa, aniqlik ${acc()}%`),
        el('p', 'sx-muted', w >= 40 ? "Zo'r! Siz juda tez yozasiz 🚀" : w >= 25 ? 'Yaxshi! Har kuni mashq qilsangiz yanada tezlashasiz 💪' : "Boshlanishi yaxshi! Klaviaturaga qaramay yozishga harakat qiling 🙂"),
        btn('btn btn--primary', [icon('refresh'), ' Yana urinish'], () => loadTyping()));
      try {
        const r = await api('/api/study/typing', { method: 'POST', body: { wpm: w, acc: acc(), secs, chars: pos } });
        if (r.record) toast('🏆 Yangi rekord!');
      } catch { /* natija saqlanmadi */ }
      board();
    }
    hidden.addEventListener('keydown', (e) => {
      if (done) return;
      if (e.key === 'Backspace') { e.preventDefault(); if (pos > 0) { pos -= 1; spans[pos].classList.remove('is-ok', 'is-bad'); mark(); } return; }
      if (e.key.length !== 1 || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (!start) { start = Date.now(); timer = setInterval(tick, 250); hint.hidden = true; }
      const ok = e.key === text[pos];
      typed += 1;
      if (!ok) errors += 1;
      spans[pos].classList.add(ok ? 'is-ok' : 'is-bad');
      const k = keyEls[e.key.toLowerCase()];
      if (k) { k.classList.remove('is-hit', 'is-miss'); void k.offsetWidth; k.classList.add(ok ? 'is-hit' : 'is-miss'); }
      pos += 1;
      if (pos >= text.length) finish();
      mark();
    });
    box.addEventListener('click', () => hidden.focus());
    hidden.addEventListener('focus', () => box.classList.add('is-focus'));
    hidden.addEventListener('blur', () => box.classList.remove('is-focus'));
    mark();
    setTimeout(() => hidden.focus(), 50);

    async function board() {
      let d;
      try { d = await api('/api/study/typing'); } catch { return; }
      side.replaceChildren(el('h3', '', '🏆 Eng tezlar'));
      if (d.best) side.append(el('p', 'sx-muted', `Sizning rekordingiz: ${d.best.wpm} so'z/daq (${d.best.acc}%) · ${d.best.runs} marta`));
      if (!d.top.length) side.append(el('p', 'sx-muted', 'Hali hech kim yozmagan — birinchi bo\'ling!'));
      const ol = el('ol', 'ty__top');
      d.top.forEach((u) => {
        const li = el('li', u.me ? 'is-me' : '');
        li.append(avatarEl(u.name, u.avatar, 'avatar hb-av--sm'), el('span', 'sx-grow', u.name), el('strong', '', `${u.wpm}`), el('small', 'sx-muted', ` ${u.acc}%`));
        ol.append(li);
      });
      side.append(ol, el('p', 'sx-muted ty__fingers', "Rangli tugmalar — qaysi barmoq bosadi: chap qo'l kichik barmog'idan o'ng qo'l kichik barmog'igacha. Ko'rsatkich barmoqlar F va J ustida turadi."));
    }
    board();
  }
  viewLoaders.typing = loadTyping;
})();
