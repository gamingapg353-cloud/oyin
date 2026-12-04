// Asboblar: Eslatmalar daftari, Fayllar (papkalar), Doska (birga chizish), Zaxira nusxa (owner) va Ovoz bilan boshqarish
(() => {
  const Oyin = window.Oyin;
  const { api, el, icon, avatarEl, viewLoaders } = Oyin;
  const { fail, btn, ago, input, modal, toast } = Oyin.sx;
  const APP = window.APP || {};
  const $ = (id) => document.getElementById(id);

  // Qisqa yasovchi: h('div.a.b', {onclick, title}, ...bolalar)
  function h(sel, props, ...kids) {
    const [tag, ...cls] = sel.split('.');
    const n = document.createElement(tag || 'div');
    if (cls.length) n.className = cls.join(' ');
    if (props != null && (typeof props !== 'object' || props instanceof Node || Array.isArray(props))) { kids.unshift(props); props = null; }
    Object.entries(props || {}).forEach(([k, v]) => {
      if (v == null || v === false) return;
      if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'style') n.style.cssText = v;
      else if (k === 'dataset') Object.assign(n.dataset, v);
      else if (k in n && typeof v !== 'string') n[k] = v;
      else if (k === 'value' || k === 'href' || k === 'src') n[k] = v;
      else n.setAttribute(k, v === true ? '' : v);
    });
    kids.flat(9).forEach((c) => { if (c != null && c !== false) n.append(c instanceof Node ? c : document.createTextNode(String(c))); });
    return n;
  }
  const hashParts = () => window.location.hash.slice(1).split('/');
  const confirmDel = (text = "O'chirilsinmi?") => window.confirm(text);
  Oyin.sx.h = h;
  Oyin.sx.hashParts = hashParts;

  // =====================================================================
  //  Eslatmalar
  // =====================================================================
  const COLORS = { yellow: '#fde68a', green: '#bbf7d0', blue: '#bfdbfe', pink: '#fbcfe8', purple: '#ddd6fe', gray: '#e5e7eb' };
  const nt = { q: '', notes: [] };

  function noteBody(note, onToggle) {
    const box = h('div.nt-body');
    note.body.split('\n').forEach((line, i) => {
      const m = line.match(/^\s*[-*] \[( |x|X)\] (.*)$/);
      if (m) {
        const cb = h('input', { type: 'checkbox', checked: m[1] !== ' ', onclick: (e) => { e.stopPropagation(); onToggle?.(i, cb.checked); } });
        box.append(h('label.nt-check', { onclick: (e) => e.stopPropagation() }, cb, h(`span${m[1] !== ' ' ? '.is-done' : ''}`, m[2])));
      } else if (line.trim()) box.append(h('p', line));
      else box.append(h('br'));
    });
    return box;
  }

  async function saveNote(note, extra = {}) {
    const form = new FormData();
    if (note.id) form.append('id', note.id);
    form.append('title', note.title || '');
    form.append('body', note.body || '');
    form.append('color', note.color || 'yellow');
    form.append('pinned', note.pinned ? '1' : '0');
    if (extra.file) form.append('img', extra.file);
    if (extra.dropImg) form.append('drop_img', '1');
    return (await api('/api/notes/save', { method: 'POST', form })).note;
  }

  function editNote(note = { title: '', body: '', color: 'yellow', pinned: false }) {
    const title = input('', 'Sarlavha', note.title);
    const body = input('nt-area', "Yozing... (ro'yxat uchun: - [ ] vazifa)", note.body, 'textarea');
    body.rows = 10;
    let color = note.color;
    let file = null;
    let dropImg = false;
    const dots = h('div.nt-colors');
    Object.entries(COLORS).forEach(([k, c]) => {
      const d = h(`button.nt-dot${k === color ? '.is-on' : ''}`, { type: 'button', style: `background:${c}`, title: k,
        onclick: () => { color = k; dots.querySelectorAll('.nt-dot').forEach((x) => x.classList.toggle('is-on', x === d)); } });
      dots.append(d);
    });
    const pin = h('input', { type: 'checkbox', checked: note.pinned });
    const imgIn = h('input', { type: 'file', accept: 'image/*', onchange: async () => { file = imgIn.files[0] ? await Oyin.sx.shrink(imgIn.files[0]) : null; } });
    const imgRow = h('div.nt-imgrow', h('label.btn.btn--ghost', icon('image'), ' Rasm', imgIn));
    if (note.img) {
      const prev = h('img.nt-prev', { src: note.img, alt: '' });
      imgRow.append(prev, btn('btn btn--ghost', 'Rasmni olib tashlash', (e) => { dropImg = true; prev.remove(); e.target.remove(); }));
    }
    imgIn.hidden = true;
    const checkBtn = btn('btn btn--ghost', '☑ Ro\'yxat qatori', () => {
      body.value += `${body.value && !body.value.endsWith('\n') ? '\n' : ''}- [ ] `;
      body.focus();
    });
    modal({
      title: note.id ? 'Eslatmani tahrirlash' : 'Yangi eslatma',
      wide: true,
      body: [title, body, h('div.sx-row', checkBtn, h('label.sx-check', pin, ' Tepaga mahkamlash')), dots, imgRow],
      onOk: async () => {
        Object.assign(note, { title: title.value.trim(), body: body.value, color, pinned: pin.checked });
        await saveNote(note, { file, dropImg });
        toast('Saqlandi');
        loadNotes();
      },
    });
  }

  function drawNotes(grid) {
    const q = nt.q.toLowerCase();
    const list = nt.notes.filter((n) => !q || `${n.title} ${n.body}`.toLowerCase().includes(q));
    grid.replaceChildren();
    if (!list.length) { grid.append(h('p.sx-empty', nt.notes.length ? 'Hech narsa topilmadi' : "Hali eslatma yo'q. Birinchisini yozing!")); return; }
    list.forEach((n) => {
      const card = h('article.nt-card', { style: `background:${COLORS[n.color] || COLORS.yellow}`, onclick: () => editNote(n) });
      if (n.pinned) card.append(h('span.nt-pin', '📌'));
      if (n.img) card.append(h('img.nt-img', { src: n.img, alt: '', loading: 'lazy' }));
      if (n.title) card.append(h('h3', n.title));
      card.append(noteBody(n, async (line, on) => {
        const lines = n.body.split('\n');
        lines[line] = lines[line].replace(/\[( |x|X)\]/, on ? '[x]' : '[ ]');
        n.body = lines.join('\n');
        try { await saveNote(n); drawNotes(grid); } catch (err) { fail(err); }
      }));
      card.append(h('div.nt-foot', h('small', ago(n.updated)),
        btn('sx-icon-btn', icon('trash'), async (e) => {
          e.stopPropagation();
          if (!confirmDel()) return;
          try { await api(`/api/notes/${n.id}/delete`, { method: 'POST' }); loadNotes(); } catch (err) { fail(err); }
        }, "O'chirish")));
      grid.append(card);
    });
  }

  async function loadNotes() {
    const root = $('sx-notes');
    if (!root) return;
    try { nt.notes = (await api('/api/notes')).notes; } catch (err) { fail(err); return; }
    const grid = h('div.nt-grid');
    const q = input('nt-search', 'Eslatmalardan qidirish', nt.q);
    q.type = 'search';
    q.addEventListener('input', () => { nt.q = q.value; drawNotes(grid); });
    root.replaceChildren(
      h('div.hb-bar', q, btn('btn btn--primary', [icon('plus'), ' Yangi eslatma'], () => editNote())),
      h('p.sx-muted', "🔒 Eslatmalarni faqat siz ko'rasiz."),
      grid,
    );
    drawNotes(grid);
  }
  viewLoaders.notes = loadNotes;

  // =====================================================================
  //  Fayllar
  // =====================================================================
  const FILE_ICON = { pdf: '📕', doc: '📘', docx: '📘', ppt: '📙', pptx: '📙', xls: '📗', xlsx: '📗', csv: '📗', zip: '🗜️', rar: '🗜️', '7z': '🗜️',
    png: '🖼️', jpg: '🖼️', jpeg: '🖼️', gif: '🖼️', webp: '🖼️', svg: '🖼️', mp3: '🎵', html: '🌐', css: '🎨', js: '⚙️', py: '🐍', txt: '📄', md: '📄', json: '🧾' };
  const VIEWABLE = ['pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'mp3', 'txt'];

  async function loadFiles(param) {
    const root = $('sx-files');
    if (!root) return;
    if (param) { openFolder(Number(param)); return; }
    let d;
    try { d = await api('/api/files'); } catch (err) { fail(err); return; }
    const grid = h('div.fl-grid');
    d.folders.forEach((f) => grid.append(h('a.fl-folder', { href: `#files/${f.id}` },
      h('span.fl-folder__icon', f.shared ? '📂' : '🔒'),
      h('strong', f.name),
      h('small', `${f.count} ta fayl · ${f.size}`),
      f.shared ? h('span.sx-tag', 'Hammaga ochiq') : h('span.sx-tag', 'Shaxsiy'))));
    if (!d.folders.length) grid.append(h('p.sx-empty', "Papka yo'q"));
    root.replaceChildren(
      h('div.hb-bar', h('div.sx-grow', h('h2', '📁 Fayllar'), h('p.sx-muted', `Siz ishlatgan joy: ${d.used} / ${d.quota}`)),
        btn('btn btn--primary', [icon('plus'), ' Yangi papka'], () => newFolder())),
      grid,
    );
  }

  function newFolder() {
    const name = input('', 'Papka nomi (masalan: Matematika)');
    const shared = h('input', { type: 'checkbox' });
    modal({
      title: 'Yangi papka',
      body: [name, h('label.sx-check', shared, " Hamma ko'ra olsin (fayllarni faqat siz qo'shasiz)")],
      ok: 'Yaratish',
      onOk: async () => {
        const r = await api('/api/files/folder', { method: 'POST', body: { name: name.value, shared: shared.checked } });
        window.location.hash = `files/${r.id}`;
      },
    });
  }

  async function openFolder(fid) {
    const root = $('sx-files');
    let d;
    try { d = await api(`/api/files/${fid}`); } catch (err) { fail(err); window.location.hash = 'files'; return; }
    const prog = h('div.fl-prog');
    const picker = h('input', { type: 'file', multiple: true, hidden: true });
    picker.addEventListener('change', async () => {
      const files = [...picker.files];
      for (let i = 0; i < files.length; i += 1) {
        prog.textContent = `Yuklanmoqda: ${files[i].name} (${i + 1}/${files.length})`;
        const form = new FormData();
        form.append('file', files[i]);
        try { await api(`/api/files/${fid}/upload`, { method: 'POST', form }); } catch (err) { fail(err); }
      }
      prog.textContent = '';
      picker.value = '';
      openFolder(fid);
    });
    const list = h('div.fl-list');
    d.files.forEach((f) => {
      const acts = h('div.fl-acts');
      if (VIEWABLE.includes(f.ext)) acts.append(h('a.btn.btn--ghost', { href: `/api/files/file/${f.id}?view=1`, target: '_blank', rel: 'noopener' }, icon('eye'), ' Ko\'rish'));
      acts.append(h('a.btn.btn--primary', { href: `/api/files/file/${f.id}` }, icon('download'), ' Yuklab olish'));
      if (f.can_del) {
        acts.append(btn('sx-icon-btn', icon('trash'), async () => {
          if (!confirmDel(`«${f.name}» o'chirilsinmi?`)) return;
          try { await api(`/api/files/file/${f.id}/delete`, { method: 'POST' }); openFolder(fid); } catch (err) { fail(err); }
        }, "O'chirish"));
      }
      list.append(h('div.fl-row', h('span.fl-ext', FILE_ICON[f.ext] || '📄'),
        h('div.sx-grow', h('strong.fl-name', f.name), h('small.sx-muted', `${f.size} · ${f.by} · ${ago(f.created)} · ${f.downloads} marta yuklangan`)), acts));
    });
    if (!d.files.length) list.append(h('p.sx-empty', "Papka bo'sh"));
    const bar = h('div.hb-bar', h('a.btn.btn--ghost', { href: '#files' }, icon('arrow-left'), ' Papkalar'),
      h('h2.sx-grow', `${d.folder.shared ? '📂' : '🔒'} ${d.folder.name}`));
    if (d.can_upload) bar.append(h('label.btn.btn--primary', icon('upload'), ' Fayl yuklash', picker));
    if (d.folder.can_edit) {
      bar.append(btn('sx-icon-btn', icon('trash'), async () => {
        if (!confirmDel("Papka va ichidagi hamma fayllar o'chirilsinmi?")) return;
        try { await api(`/api/files/folder/${fid}/delete`, { method: 'POST' }); window.location.hash = 'files'; } catch (err) { fail(err); }
      }, "Papkani o'chirish"));
    }
    // Sudrab tashlash
    const drop = h('div.fl-drop', 'Fayllarni shu yerga sudrab tashlang');
    if (d.can_upload) {
      drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('is-over'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('is-over'));
      drop.addEventListener('drop', (e) => {
        e.preventDefault();
        drop.classList.remove('is-over');
        const dt = new DataTransfer();
        [...e.dataTransfer.files].forEach((f) => dt.items.add(f));
        picker.files = dt.files;
        picker.dispatchEvent(new Event('change'));
      });
    }
    root.replaceChildren(bar, d.can_upload ? drop : '', prog, list);
  }
  viewLoaders.files = loadFiles;

  // =====================================================================
  //  Doska
  // =====================================================================
  const W = 1600;
  const H = 1000;
  const bd = { id: null, timer: 0, strokes: [], last: 0, queue: [], sending: false, tool: 'pen', color: '#111111', width: 4 };
  window.addEventListener('hashchange', () => {
    if (bd.id && !window.location.hash.startsWith(`#board/${bd.id}`)) { clearInterval(bd.timer); bd.id = null; }
  });

  async function loadBoards(param) {
    const root = $('sx-board');
    if (!root) return;
    if (param) { openBoard(Number(param)); return; }
    clearInterval(bd.timer);
    bd.id = null;
    let d;
    try { d = await api('/api/board'); } catch (err) { fail(err); return; }
    const grid = h('div.fl-grid');
    d.boards.forEach((b) => grid.append(h('a.fl-folder', { href: `#board/${b.id}` }, h('span.fl-folder__icon', '🖍️'), h('strong', b.title),
      h('small', `${b.name} · ${ago(b.updated)}`), h('span.sx-tag', b.public ? 'Hammaga ochiq' : 'Shaxsiy'))));
    if (!d.boards.length) grid.append(h('p.sx-empty', "Hali doska yo'q"));
    root.replaceChildren(h('div.hb-bar', h('div.sx-grow', h('h2', '🖍️ Doska'), h('p.sx-muted', 'Hamma birga chizadi va tushuntiradi — chizganlaringiz boshqalarda darhol ko\'rinadi.')),
      btn('btn btn--primary', [icon('plus'), ' Yangi doska'], () => {
        const t = input('', 'Doska nomi (masalan: Kasrlar)');
        const pub = h('input', { type: 'checkbox', checked: true });
        modal({ title: 'Yangi doska', body: [t, h('label.sx-check', pub, " Hamma ko'rib, chiza olsin")], ok: 'Yaratish',
          onOk: async () => { const r = await api('/api/board/new', { method: 'POST', body: { title: t.value, public: pub.checked } }); window.location.hash = `board/${r.id}`; } });
      })), grid);
  }

  function drawStroke(ctx, s) {
    const p = s.p;
    ctx.save();
    ctx.strokeStyle = s.t === 'erase' ? '#ffffff' : s.c;
    ctx.fillStyle = s.c;
    ctx.lineWidth = s.t === 'erase' ? s.w * 4 : s.w;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (s.t === 'text') {
      ctx.font = `${Math.max(14, s.w * 6)}px system-ui, sans-serif`;
      ctx.textBaseline = 'top';
      ctx.fillText(s.x || '', p[0][0], p[0][1]);
    } else if (s.t === 'line' || s.t === 'rect' || s.t === 'circle') {
      const [a, b] = [p[0], p[p.length - 1]];
      ctx.beginPath();
      if (s.t === 'line') { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      if (s.t === 'rect') ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      if (s.t === 'circle') ctx.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, Math.abs(b[1] - a[1]) / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(p[0][0], p[0][1]);
      if (p.length === 1) ctx.lineTo(p[0][0] + 0.1, p[0][1]);
      for (let i = 1; i < p.length; i += 1) ctx.lineTo(p[i][0], p[i][1]);
      ctx.stroke();
    }
    ctx.restore();
  }

  async function openBoard(id) {
    const root = $('sx-board');
    clearInterval(bd.timer);
    Object.assign(bd, { id, strokes: [], last: 0, queue: [] });
    let d;
    try { d = await api(`/api/board/${id}`); } catch (err) { fail(err); window.location.hash = 'board'; return; }
    const canvas = h('canvas.bd-canvas', { width: W, height: H });
    const ctx = canvas.getContext('2d');
    const redraw = () => {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, W, H);
      bd.strokes.forEach((s) => drawStroke(ctx, s));
    };
    const apply = (data, full) => {
      if (full) bd.strokes = [];
      data.strokes.forEach((s) => { bd.strokes.push(s); bd.last = Math.max(bd.last, s.id); });
      if (full) redraw(); else data.strokes.forEach((s) => drawStroke(ctx, s));
      if (data.count !== bd.strokes.length && !bd.queue.length && !bd.sending) {
        api(`/api/board/${id}`).then((x) => { if (bd.id === id) { bd.last = 0; apply(x, true); } }).catch(() => {});
      }
    };
    apply(d, true);
    const poll = async () => {
      if (bd.id !== id || document.hidden) return;
      try { apply(await api(`/api/board/${id}?after=${bd.last}`), false); } catch { /* tarmoq */ }
    };
    bd.timer = setInterval(poll, 1200);

    const flush = async () => {
      if (bd.sending || !bd.queue.length) return;
      bd.sending = true;
      const batch = bd.queue.splice(0, 30);
      try { await api(`/api/board/${id}/draw`, { method: 'POST', body: { strokes: batch } }); } catch (err) { fail(err); }
      bd.sending = false;
      await poll();
      if (bd.queue.length) flush();
    };
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return [Math.round(((e.clientX - r.left) / r.width) * W * 10) / 10, Math.round(((e.clientY - r.top) / r.height) * H * 10) / 10];
    };
    let cur = null;
    let snap = null;
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      const p = pos(e);
      if (bd.tool === 'text') {
        const text = window.prompt('Matn:');
        if (text && text.trim()) {
          const s = { t: 'text', c: bd.color, w: bd.width, p: [p], x: text.trim().slice(0, 200) };
          drawStroke(ctx, s);
          bd.queue.push(s);
          flush();
        }
        return;
      }
      cur = { t: bd.tool, c: bd.color, w: bd.width, p: [p] };
      if (['line', 'rect', 'circle'].includes(bd.tool)) snap = ctx.getImageData(0, 0, W, H);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!cur) return;
      const p = pos(e);
      if (snap) { ctx.putImageData(snap, 0, 0); cur.p = [cur.p[0], p]; drawStroke(ctx, cur); return; }
      const prev = cur.p[cur.p.length - 1];
      if (Math.hypot(p[0] - prev[0], p[1] - prev[1]) < 2) return;
      cur.p.push(p);
      drawStroke(ctx, { ...cur, p: [prev, p] });
      if (cur.p.length >= 700) { bd.queue.push(cur); cur = { ...cur, p: [p] }; flush(); }
    });
    const end = () => {
      if (!cur) return;
      bd.queue.push(cur);
      cur = null;
      snap = null;
      flush();
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);

    const tools = h('div.bd-tools');
    const TOOLS = [['pen', '✏️', 'Qalam'], ['line', '╱', 'Chiziq'], ['rect', '▭', "To'rtburchak"], ['circle', '◯', 'Aylana'], ['text', 'T', 'Matn'], ['erase', '🧽', "O'chirg'ich"]];
    TOOLS.forEach(([k, ic, t]) => {
      const b = btn(`bd-tool${bd.tool === k ? ' is-on' : ''}`, ic, () => { bd.tool = k; tools.querySelectorAll('.bd-tool').forEach((x) => x.classList.toggle('is-on', x === b)); }, t);
      tools.append(b);
    });
    const colors = h('div.bd-colors');
    ['#111111', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899'].forEach((c) => {
      const b = h(`button.bd-color${bd.color === c ? ' is-on' : ''}`, { type: 'button', style: `background:${c}`, title: c,
        onclick: () => { bd.color = c; colors.querySelectorAll('.bd-color').forEach((x) => x.classList.toggle('is-on', x === b)); } });
      colors.append(b);
    });
    const size = h('input', { type: 'range', min: 1, max: 30, value: bd.width, title: 'Qalinlik', oninput: () => { bd.width = Number(size.value); } });
    const acts = h('div.bd-acts',
      btn('btn btn--ghost', '↶ Ortga', async () => {
        try { await api(`/api/board/${id}/undo`, { method: 'POST' }); const x = await api(`/api/board/${id}`); bd.last = 0; apply(x, true); } catch (err) { fail(err); }
      }),
      btn('btn btn--ghost', [icon('download'), ' Rasm'], () => {
        const a = h('a', { href: canvas.toDataURL('image/png'), download: `${d.board.title}.png` });
        a.click();
      }));
    if (d.board.can_clear) {
      acts.append(btn('btn btn--ghost', '🗑 Tozalash', async () => {
        if (!confirmDel('Doskadagi hamma narsa o\'chirilsinmi?')) return;
        try { await api(`/api/board/${id}/clear`, { method: 'POST' }); bd.last = 0; apply({ strokes: [], count: 0 }, true); } catch (err) { fail(err); }
      }));
      acts.append(btn('sx-icon-btn', icon('trash'), async () => {
        if (!confirmDel("Doska butunlay o'chirilsinmi?")) return;
        try { await api(`/api/board/${id}/delete`, { method: 'POST' }); window.location.hash = 'board'; } catch (err) { fail(err); }
      }, "Doskani o'chirish"));
    }
    root.replaceChildren(
      h('div.hb-bar', h('a.btn.btn--ghost', { href: '#board' }, icon('arrow-left'), ' Doskalar'), h('h2.sx-grow', `🖍️ ${d.board.title}`)),
      h('div.bd-bar', tools, colors, h('label.bd-size', '◦', size, '●'), acts),
      h('div.bd-wrap', canvas),
    );
  }
  viewLoaders.board = loadBoards;

  // =====================================================================
  //  Zaxira nusxa (owner)
  // =====================================================================
  async function loadBackup() {
    const root = $('sx-backup');
    if (!root) return;
    let d;
    try { d = await api('/api/backup/info'); } catch (err) { fail(err); return; }
    root.replaceChildren(h('div.sx-card.bk',
      h('h2', '💾 Zaxira nusxa'),
      h('p.sx-muted', "Server buzilsa yoki xato bo'lsa — saytni shu fayldan tiklash mumkin. Haftada bir marta yuklab olib, kompyuter yoki fleshkada saqlang."),
      h('div.sx-tiles',
        h('div.sx-tile', h('b', d.db), h('span', 'Baza')),
        h('div.sx-tile', h('b', d.all), h('span', `Hammasi (${d.files} fayl)`)),
        h('div.sx-tile', h('b', d.last || '—'), h('span', 'Oxirgi nusxa'))),
      h('div.sx-row',
        h('a.btn.btn--primary', { href: '/api/backup/db', onclick: () => setTimeout(loadBackup, 3000) }, icon('download'), ' Faqat baza (.db)'),
        h('a.btn.btn--ghost', { href: '/api/backup/all', onclick: () => setTimeout(loadBackup, 3000) }, icon('download'), ' Hammasi: baza + rasmlar, videolar (.zip)')),
      h('p.sx-muted', "⚠️ Faylda hamma o'quvchilarning ma'lumoti va maxfiy kalit bor — hech kimga bermang."),
    ));
  }
  viewLoaders.backup = loadBackup;

  // =====================================================================
  //  Ovoz bilan boshqarish
  // =====================================================================
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const COMMANDS = [
    [/telegram|xabar|chat/, 'telegram'], [/video|kino|multfilm/, 'video'], [/rasm|foto|surat/, 'photos'], [/blog|maqola/, 'blog'],
    [/forum|savol/, 'forum'], [/e'?lon|yangilik/, 'news'], [/jonli|efir|stream/, 'live'], [/uy vazifa|vazifa|homework/, 'homework'],
    [/mashq/, 'learn'], [/test|imtihon/, 'exam'], [/kurs|dars/, 'courses'], [/karta|kartochka/, 'cards'], [/sun'?iy|yordamchi|\bai\b|ey ay/, 'ai'],
    [/tez yoz|klaviatura|yozish/, 'typing'], [/kalendar|taqvim/, 'calendar'], [/reyting|ball/, 'rating'], [/o'?yin|game/, 'games'],
    [/eslatma|daftar|zametka/, 'notes'], [/fayl|papka/, 'files'], [/doska|chiz/, 'board'], [/kunlik|streak|olov/, 'daily'],
    [/loyiha|ko'?rgazma/, 'showcase'], [/sertifikat/, 'certs'], [/viktorina|kahoot|quiz/, 'kahoot'], [/mini|2048|ilon|shashka|x-?o/, 'mini'],
    [/lenta|obuna|do'?st/, 'feed'], [/klub/, 'clubs'], [/profil/, 'profile'], [/sovg'?a|do'?kon/, 'shop'], [/so'?rovnoma/, 'polls'],
    [/kod/, 'code'], [/sozlama/, 'settings'],
  ];
  function runCommand(raw) {
    const text = raw.toLowerCase().replace(/[‘’ʻʼ`]/g, "'").trim();
    if (/orqaga|qaytish|back/.test(text)) { window.history.back(); return 'Orqaga'; }
    if (/pastga|tushir/.test(text)) { window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' }); return 'Pastga'; }
    if (/tepaga|yuqoriga/.test(text)) { window.scrollTo({ top: 0, behavior: 'smooth' }); return 'Tepaga'; }
    if (/yangila|qayta yukla/.test(text)) { window.location.reload(); return 'Yangilanmoqda'; }
    const q = text.match(/(?:qidir|top|izla)\w*\s+(.+)|(.+?)\s+(?:ni\s+)?(?:qidir|top|izla)\w*$/);
    if (q) {
      const term = (q[1] || q[2] || '').trim();
      const inp = $('gsearch-input');
      if (term && inp) { inp.value = term; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus(); return `Qidirilmoqda: ${term}`; }
    }
    const hit = COMMANDS.find(([re]) => re.test(text));
    if (hit && document.querySelector(`.view[data-view="${hit[1]}"]`)) {
      window.location.hash = hit[1];
      return `Ochildi: ${document.querySelector(`.view[data-view="${hit[1]}"]`).dataset.title}`;
    }
    return null;
  }
  Oyin.voiceCommand = runCommand;

  function voiceHelp() {
    modal({
      title: '🎤 Ovoz bilan boshqarish',
      body: [h('p.sx-muted', 'Mikrofon tugmasini bosib, buyruq ayting. Masalan:'),
        h('ul.vc-help', ['«Telegramni och»', '«Videolar»', '«Uy vazifa»', '«Eslatmalar»', '«Doska»', '«Kunlik vazifa»', '«Pastga» / «Tepaga» / «Orqaga»',
          '«Matematika qidir»'].map((t) => h('li', t))),
        h('p.sx-muted', "Ishlashi uchun brauzer mikrofonga ruxsat so'raydi. Eng yaxshi Chrome da ishlaydi. Tez ochish: Alt + V. Bu ro'yxat: mikrofonni o'ng tugma bilan bosing.")],
      ok: '🎤 Boshlash',
      onOk: () => { setTimeout(() => { const m = document.querySelector('.vc-mic'); if (m) listen(m); }, 50); return true; },
    });
  }

  let rec = null;
  function listen(micBtn) {
    if (!SR) { voiceHelp(); toast("Bu brauzer ovozni tanimaydi — Chrome dan foydalaning"); return; }
    if (rec) { rec.stop(); return; }
    rec = new SR();
    rec.lang = localStorage.getItem('voiceLang') || 'uz-UZ';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    micBtn.classList.add('is-on');
    rec.onresult = (e) => {
      const alts = [...e.results[0]].map((a) => a.transcript);
      let done = null;
      for (const a of alts) { done = runCommand(a); if (done) break; }
      toast(done ? `🎤 «${alts[0]}» → ${done}` : `🎤 «${alts[0]}» — tushunmadim. Mikrofonni o'ng tugma bilan bossangiz — buyruqlar ro'yxati`);
    };
    rec.onerror = (e) => {
      if (e.error === 'language-not-supported' && rec.lang === 'uz-UZ') { localStorage.setItem('voiceLang', 'ru-RU'); toast("O'zbek tili yo'q — rus tili bilan qayta bosing"); }
      else if (e.error === 'not-allowed') toast('Mikrofonga ruxsat bering');
      else if (e.error !== 'no-speech' && e.error !== 'aborted') toast(`Ovoz xatosi: ${e.error}`);
    };
    rec.onend = () => { micBtn.classList.remove('is-on'); rec = null; };
    try { rec.start(); toast('🎤 Gapiring...'); } catch { rec = null; micBtn.classList.remove('is-on'); }
  }

  const search = $('gsearch');
  if (search) {
    const mic = btn('vc-mic', icon('mic'), (e) => {
      e.preventDefault();
      if (!localStorage.getItem('voiceHelp')) { localStorage.setItem('voiceHelp', '1'); voiceHelp(); return; }
      listen(mic);
    }, "Ovoz bilan boshqarish (o'ng tugma — buyruqlar ro'yxati)");
    mic.addEventListener('contextmenu', (e) => { e.preventDefault(); voiceHelp(); });
    search.after(h('div.vc', mic));
  }
  document.addEventListener('keydown', (e) => {
    if (e.altKey && e.key.toLowerCase() === 'v') { const m = document.querySelector('.vc-mic'); if (m) listen(m); }
  });
})();
