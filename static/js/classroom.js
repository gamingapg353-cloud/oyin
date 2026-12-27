// Panel: qo'ng'iroq (bildirishnomalar), kim kirgani (owner), ball sovg'asi,
// «Ball berish» (davomat + dars savollari, owner) va «Dars savollari» (o'quvchi)
(() => {
  const Oyin = window.Oyin;
  const { api, handleAuthError, el, icon, avatarEl, viewLoaders } = Oyin;
  const APP = window.APP || {};
  const isOwner = APP.role === 'owner';
  const $ = (id) => document.getElementById(id);

  function ago(t) {
    const s = Math.max(0, Math.floor(Date.now() / 1000 - t));
    if (s < 60) return 'hozirgina';
    if (s < 3600) return `${Math.floor(s / 60)} daqiqa oldin`;
    if (s < 86400) return `${Math.floor(s / 3600)} soat oldin`;
    return `${Math.floor(s / 86400)} kun oldin`;
  }

  // Tepadagi ochiladigan oynachalar (qo'ng'iroq, kirganlar)
  function popup(btn, menuEl, onOpen) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = menuEl.hidden;
      document.querySelectorAll('.pop__menu').forEach((m) => { m.hidden = true; });
      menuEl.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      if (open) onOpen();
    });
    document.addEventListener('click', (e) => {
      if (!menuEl.hidden && !menuEl.contains(e.target)) {
        menuEl.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ---------------- Qo'ng'iroq ----------------
  const bellBtn = $('bell-btn');
  const bellMenu = $('bell-menu');
  const bellBadge = $('bell-badge');
  let bellItems = [];

  function renderBell() {
    bellMenu.replaceChildren(el('div', 'menu__head'));
    bellMenu.firstChild.append(el('strong', '', 'Bildirishnomalar'),
      el('small', '', "O'yinda @ismingiz yozilsa, test yoki savollar boshlansa — shu yerga keladi"));
    if (!bellItems.length) bellMenu.append(el('p', 'bell__empty', "Hozircha xabar yo'q"));
    bellItems.forEach((n) => {
      const item = el(n.link ? 'a' : 'div', `bell__item${n.seen ? '' : ' is-new'}`);
      if (n.link) item.href = n.link;
      item.append(el('span', '', n.text), el('small', '', ago(n.t)));
      item.addEventListener('click', () => { bellMenu.hidden = true; });
      bellMenu.append(item);
    });
  }

  async function loadBell(markRead = false) {
    try {
      const d = await api('/api/notifications');
      bellItems = d.items;
      bellBadge.hidden = !d.unread;
      bellBadge.textContent = d.unread > 9 ? '9+' : String(d.unread);
      if (markRead && d.unread) {
        await api('/api/notifications/read', { method: 'POST' });
        bellBadge.hidden = true;
      }
      if (!bellMenu.hidden) renderBell();
    } catch (err) {
      handleAuthError(err);
    }
  }
  if (bellBtn) {
    popup(bellBtn, bellMenu, () => { renderBell(); loadBell(true); });
    loadBell();
    setInterval(() => loadBell(), 20000);
  }

  // ---------------- Kim kirgan (owner) ----------------
  if (isOwner && $('online-btn')) {
    const menuEl = $('online-menu');
    let data = null;
    const render = () => {
      menuEl.replaceChildren(el('div', 'menu__head'));
      menuEl.firstChild.append(el('strong', '', `Hozir kirganlar: ${data ? data.accounts.length : 0}`),
        el('small', '', "Birinchi kirgan qurilma — asosiy. Boshqa qurilmadan uy sotsa yoki sovg'a qilsa — himoya chiqarib yuboradi"));
      if (!data) return;
      if (!data.accounts.length) menuEl.append(el('p', 'bell__empty', "Hozir hech kim kirmagan"));
      data.accounts.forEach((a) => {
        const row = el('div', `online-acc${a.shared ? ' is-shared' : ''}`);
        const head = el('div', 'online-acc__head');
        head.append(el('strong', '', a.name), el('span', 'pill', `${a.devices.length} qurilma`));
        row.append(head);
        a.devices.forEach((d) => {
          const ok = d.primary || d.trusted;
          row.append(el('small', ok ? '' : 'online-acc__other',
            `${d.primary ? '✓ Asosiy' : d.trusted ? "✓ O'zining akkaunti" : '⚠ Boshqa qurilma'} · ${d.label} · ${ago(Date.now() / 1000 - d.ago)}`));
          if (d.primary) return;
          // Owner tasdiqlasa — bu qurilmaga ham hamma narsa ruxsat (uy sotish, sovg'a, ball)
          const b = el('button', d.trusted ? 'link-btn' : 'btn btn--primary btn--sm online-acc__trust',
            d.trusted ? 'Tasdiqni bekor qilish' : "✓ O'zining akkaunti");
          b.type = 'button';
          b.addEventListener('click', async (e) => {
            e.stopPropagation();
            try {
              await api('/api/devices/trust', { method: 'POST', body: { id: d.id, trusted: !d.trusted } });
            } catch (err) {
              if (!handleAuthError(err)) window.alert(err.message);
            }
            load();
          });
          row.append(b);
        });
        if (a.shared) {
          const reset = el('button', 'link-btn', "Qurilmalarni tozalash (yangi telefon bo'lsa)");
          reset.type = 'button';
          reset.addEventListener('click', async (e) => {
            e.stopPropagation();
            if (!window.confirm(`${a.name}: qurilmalar tozalansinmi? Keyingi kirgan qurilma asosiy bo'ladi.`)) return;
            await api('/api/devices/reset', { method: 'POST', body: { key: a.key } }).catch(() => null);
            load();
          });
          row.append(reset);
        }
        menuEl.append(row);
      });
      if (data.log.length) {
        menuEl.append(el('div', 'menu__sep'), el('small', 'online-log__title', 'Himoya tarixi'));
        const names = { sell: 'uy sotmoqchi bo\'ldi', gift: "sovg'a qilmoqchi bo'ldi", points: 'ball bermoqchi bo\'ldi' };
        data.log.forEach((l) => menuEl.append(el('small', 'online-log', `🛡️ ${l.name} — ${names[l.action] || l.action} · ${ago(l.t)}`)));
      }
    };
    async function load() {
      try {
        data = await api('/api/online-accounts');
        $('online-count').textContent = data.accounts.length;
        $('online-warn').hidden = !data.accounts.some((a) => a.shared);
        if (!menuEl.hidden) render();
      } catch (err) {
        handleAuthError(err);
      }
    }
    popup($('online-btn'), menuEl, () => { render(); load(); });
    load();
    setInterval(load, 30000);
  }

  // ---------------- Ball sovg'asi (reytingda) ----------------
  Oyin.giftPoints = async (user, reload) => {
    const raw = window.prompt(`${user.name}ga necha ball sovg'a qilasiz? (o'z ballingizdan, 1–100)`, '1');
    if (raw === null) return;
    const amount = Math.trunc(Number(raw));
    if (!Number.isFinite(amount) || amount < 1 || amount > 100) {
      window.alert("1 dan 100 gacha son yozing");
      return;
    }
    try {
      const d = await api('/api/points/gift', { method: 'POST', body: { to: user.id, amount } });
      window.alert(`${d.to}ga ${d.amount} ball sovg'a qildingiz! Sizda qoldi: ${d.my_total} ball`);
      reload();
    } catch (err) {
      if (!handleAuthError(err)) window.alert(err.message);
    }
  };

  // ---------------- Ball berish: avto-davomat + integratsiya qilingan Test (owner) ----------------
  const WEEK = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
  const STATUS = [['keldi', 'Keldi', '✅'], ['kechikdi', 'Kechikdi', '⏰'], ['kelmadi', 'Kelmadi', '❌']];
  const TEST_TOPICS = ['HTML', 'CSS', 'JS'];
  const RECOMMENDED_SIZE = 5;
  const att = { day: null, month: null, group: null, data: null, step: 'date', bank: null };
  const draft = { title: '', topics: new Set(['HTML', 'CSS']), picked: [], custom: [], editing: null, search: '' };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const topicBadge = (t) => el('span', `exam-topic exam-topic--${String(t || 'html').toLowerCase()}`, t);
  const draftTotal = () => draft.picked.length + draft.custom.length;

  function attUrl(day, sync = false) {
    const q = new URLSearchParams();
    if (day) q.set('day', day);
    if (sync) q.set('sync', '1');
    if (att.group) q.set('group', String(att.group));
    const qs = q.toString();
    return qs ? `/api/attendance?${qs}` : '/api/attendance';
  }

  async function ensureBank() {
    if (att.bank) return att.bank;
    const b = await api('/api/exams/bank');
    att.bank = b.questions || [];
    return att.bank;
  }

  async function loadAttendance(day, { sync = false, full = true } = {}) {
    // Sanani brauzer soatidan emas, serverdan olamiz (kompyuter soati boshqa sana bo'lsa ham xato bo'lmasin!)
    const targetDay = day || att.day || null;
    try {
      const reqs = [api(attUrl(targetDay, sync))];
      if (att.step === 'mark' && !att.bank) reqs.push(ensureBank().catch(() => null));
      const [data] = await Promise.all(reqs);
      att.data = data;
      att.day = data.day;
      if (!att.month || !targetDay) att.month = att.day.slice(0, 7);
      if (att.month !== att.day.slice(0, 7)) {
        const other = await api(`/api/attendance?day=${att.month}-01`);
        att.monthRecorded = other.recorded;
      } else att.monthRecorded = att.data.recorded;
      if (full || att.step === 'date') renderAttendance();
      else updateMarkDynamic();
    } catch (err) {
      if (!handleAuthError(err)) window.alert(err.message);
    }
  }

  function calendar() {
    const d = att.data;
    const [y, m] = att.month.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const days = new Date(y, m, 0).getDate();
    const box = el('div', 'card att-cal');
    const head = el('div', 'att-cal__head');
    const nav = (delta) => {
      const b = el('button', 'icon-btn');
      b.type = 'button';
      b.append(icon(delta < 0 ? 'chevron-left' : 'chevron-right'));
      b.addEventListener('click', () => {
        const nd = new Date(y, m - 1 + delta, 1);
        att.month = iso(nd).slice(0, 7);
        loadAttendance(att.day);
      });
      return b;
    };
    head.append(nav(-1), el('strong', '', `${Oyin.MONTHS[m - 1]} ${y}`), nav(1));
    const grid = el('div', 'att-cal__grid');
    WEEK.forEach((w) => grid.append(el('span', 'att-cal__wd', w)));
    const offset = (first.getDay() + 6) % 7;
    for (let i = 0; i < offset; i += 1) grid.append(el('span', ''));
    const recorded = new Set(att.monthRecorded || []);
    for (let n = 1; n <= days; n += 1) {
      const dayIso = `${att.month}-${String(n).padStart(2, '0')}`;
      const wd = (new Date(y, m - 1, n).getDay() + 6) % 7;
      const past = dayIso <= d.today;
      let cls = 'att-cal__day';
      if (recorded.has(dayIso)) cls += ' is-done';
      else if (past && d.lesson_days.includes(wd) && dayIso !== d.today) cls += ' is-missed';
      if (dayIso === att.day) cls += ' is-selected';
      if (dayIso === d.today) cls += ' is-today';
      const b = el('button', cls, String(n));
      b.type = 'button';
      b.disabled = !past;
      b.addEventListener('click', () => { att.step = 'date'; loadAttendance(dayIso); });
      grid.append(b);
    }
    const legend = el('div', 'att-cal__legend');
    legend.append(el('span', 'is-done', "Dars bo'lgan"), el('span', 'is-missed', 'Belgilanmay qolgan dars kuni'));
    const days2 = el('div', 'att-days');
    days2.append(el('small', '', 'Dars kunlari:'));
    WEEK.forEach((w, i) => {
      const c = el('button', `chip${d.lesson_days.includes(i) ? ' is-on' : ''}`, w);
      c.type = 'button';
      c.disabled = !isOwner;
      c.addEventListener('click', async () => {
        const set = new Set(d.lesson_days);
        if (set.has(i)) set.delete(i); else set.add(i);
        await api('/api/attendance/settings', { method: 'POST', body: { days: [...set] } }).catch(() => null);
        loadAttendance(att.day);
      });
      days2.append(c);
    });
    box.append(head, grid, legend, days2);
    return box;
  }

  async function saveMark(u, status, points) {
    try {
      const r = await api('/api/attendance', { method: 'POST', body: { day: att.day, user_id: u.id, status, points } });
      u.status = status;
      u.manual = Boolean(status);
      u.points = r.points;
      if (!att.monthRecorded.includes(att.day) && status) att.monthRecorded.push(att.day);
      updateMarkDynamic();
    } catch (err) {
      if (!handleAuthError(err)) window.alert(err.message);
    }
  }

  function homeworkCell(h) {
    const cell = el('div', 'att-hw');
    if (!h) {
      cell.append(el('small', 'muted', 'Uy vazifa topshirmagan'));
      return cell;
    }
    const label = h.status === 'checked'
      ? `${h.by === 'ai' ? '🤖 AI tekshirdi' : '👤 Owner baholadi'}: ${h.score > 0 ? '+' : ''}${h.score}`
      : (h.status === 'checking' ? '⏳ AI tekshiryapti' : (h.status === 'error' ? "⚠ Tekshirib bo'lmadi" : '⏳ Kutilmoqda'));
    cell.append(el('strong', h.status === 'checked' && h.score < 0 ? 'att-hw__bad' : '', label), el('small', 'muted', h.title));
    return cell;
  }

  const dayTitle = (dayIso) => {
    const [y, m, dd] = dayIso.split('-').map(Number);
    return `${dd}-${Oyin.MONTHS[m - 1].toLowerCase()} ${y}`;
  };

  function renderTestBuilderContent() {
    const d = att.data;
    const bank = att.bank || [];
    const wrap = el('div', 'att-test__builder');

    const title = el('input', 'exam-input');
    title.placeholder = 'Test mavzusi (ixtiyoriy, masalan: HTML teglar)';
    title.maxLength = 80;
    title.value = draft.title;
    title.addEventListener('input', () => { draft.title = title.value; });
    wrap.append(el('label', 'field__label', 'Test mavzusi (ixtiyoriy)'), title);

    const chips = el('div', 'chips');
    TEST_TOPICS.forEach((t) => {
      const on = draft.topics.has(t);
      const chip = el('button', on ? 'chip is-on' : 'chip', t);
      chip.type = 'button';
      chip.setAttribute('aria-pressed', String(on));
      chip.addEventListener('click', () => {
        if (draft.topics.has(t)) draft.topics.delete(t); else draft.topics.add(t);
        renderTestCard();
      });
      chips.append(chip);
    });
    wrap.append(el('label', 'field__label', "Bo'limlar"), chips);

    const cnt = draftTotal();
    wrap.append(el('div', cnt >= RECOMMENDED_SIZE ? 'exam-counter is-full' : 'exam-counter',
      `Tanlangan savollar: ${cnt} ta (tavsiya: ${RECOMMENDED_SIZE} ta)`));

    if (cnt) {
      const chosen = el('ol', 'exam-chosen');
      draft.picked.forEach((qid) => {
        const q = bank[qid];
        if (!q) return;
        const li = el('li');
        const rm = el('button', 'icon-btn icon-btn--sm');
        rm.type = 'button';
        rm.title = 'Olib tashlash';
        rm.append(icon('x'));
        rm.addEventListener('click', () => { draft.picked = draft.picked.filter((x) => x !== qid); renderTestCard(); });
        li.append(topicBadge(q.topic), el('span', '', q.question), rm);
        chosen.append(li);
      });
      draft.custom.forEach((q, i) => {
        const li = el('li');
        const rm = el('button', 'icon-btn icon-btn--sm');
        rm.type = 'button';
        rm.title = 'Olib tashlash';
        rm.append(icon('x'));
        rm.addEventListener('click', () => { draft.custom.splice(i, 1); renderTestCard(); });
        li.append(topicBadge(q.topic), el('span', '', `${q.question} (o'zim yozdim)`), rm);
        chosen.append(li);
      });
      wrap.append(chosen);
    }

    const actions = el('div', 'exam-actions');
    const fill = el('button', 'btn btn--ghost');
    fill.type = 'button';
    fill.disabled = !draft.topics.size || cnt >= 20;
    fill.append(icon('sparkles'), el('span', '', cnt < RECOMMENDED_SIZE ? `Tasodifiy to'ldirish (${RECOMMENDED_SIZE} ta)` : '+1 tasodifiy savol'));
    fill.addEventListener('click', () => {
      const target = cnt < RECOMMENDED_SIZE ? RECOMMENDED_SIZE : Math.min(20, cnt + 1);
      const pool = bank.filter((q) => draft.topics.has(q.topic) && !draft.picked.includes(q.qid));
      while (draftTotal() < target && pool.length) {
        const [q] = pool.splice(Math.floor(Math.random() * pool.length), 1);
        draft.picked.push(q.qid);
      }
      renderTestCard();
    });
    const write = el('button', 'btn btn--ghost');
    write.type = 'button';
    write.disabled = cnt >= 20;
    write.append(icon('plus'), el('span', '', "O'zim savol yozaman"));
    write.addEventListener('click', () => {
      draft.editing = { question: '', options: ['', '', '', ''], correct: 0, topic: [...draft.topics][0] || 'HTML' };
      renderTestCard();
    });
    actions.append(fill, write);
    if (cnt) {
      const clr = el('button', 'btn btn--ghost');
      clr.type = 'button';
      clr.append(icon('trash'), el('span', '', 'Tozalash'));
      clr.addEventListener('click', () => { draft.picked = []; draft.custom = []; renderTestCard(); });
      actions.append(clr);
    }
    wrap.append(actions);

    if (draft.editing) {
      const e = draft.editing;
      const box = el('div', 'exam-editor');
      box.append(el('strong', '', 'Yangi savol'));
      const tRow = el('div', 'chips');
      TEST_TOPICS.forEach((t) => {
        const c = el('button', e.topic === t ? 'chip is-on' : 'chip', t);
        c.type = 'button';
        c.addEventListener('click', () => { e.topic = t; renderTestCard(); });
        tRow.append(c);
      });
      const qArea = el('textarea', 'textarea');
      qArea.rows = 2;
      qArea.maxLength = 300;
      qArea.placeholder = 'Savol matni, masalan: Havola qaysi teg bilan yoziladi?';
      qArea.value = e.question;
      qArea.addEventListener('input', () => { e.question = qArea.value; });
      box.append(tRow, qArea, el('small', 'exam-muted', "4 ta variant yozing va to'g'risini belgilang:"));
      e.options.forEach((opt, i) => {
        const row = el('label', 'exam-opt');
        const radio = el('input');
        radio.type = 'radio';
        radio.name = 'att-exam-correct';
        radio.checked = e.correct === i;
        radio.addEventListener('change', () => { e.correct = i; });
        const inp = el('input', 'exam-input');
        inp.placeholder = `${'ABCD'[i]} variant`;
        inp.maxLength = 150;
        inp.value = opt;
        inp.addEventListener('input', () => { e.options[i] = inp.value; });
        row.append(radio, inp);
        box.append(row);
      });
      const edBtns = el('div', 'exam-actions');
      const add = el('button', 'btn btn--primary');
      add.type = 'button';
      add.append(icon('check'), el('span', '', "Savolni qo'shish"));
      add.addEventListener('click', () => {
        const opts = e.options.map((o) => o.trim());
        if (!e.question.trim() || opts.some((o) => !o)) { window.alert("Savol matni va 4 ta variantni to'ldiring"); return; }
        if (new Set(opts).size !== 4) { window.alert("Variantlar bir xil bo'lmasin"); return; }
        draft.custom.push({ topic: e.topic, question: e.question.trim(), options: opts, correct: e.correct });
        draft.editing = null;
        renderTestCard();
      });
      const cancel = el('button', 'btn btn--ghost');
      cancel.type = 'button';
      cancel.append(icon('x'), el('span', '', 'Bekor qilish'));
      cancel.addEventListener('click', () => { draft.editing = null; renderTestCard(); });
      edBtns.append(add, cancel);
      box.append(edBtns);
      wrap.append(box);
    }

    // Savollar bazasi + qidiruv
    if (draft.topics.size) {
      const qFilter = el('input', 'exam-input att-bank-search');
      qFilter.type = 'search';
      qFilter.placeholder = 'Savollar bazasidan qidirish…';
      qFilter.value = draft.search;
      const list = el('div', 'exam-bank');
      const drawBankRows = () => {
        list.replaceChildren();
        const term = draft.search.trim().toLowerCase();
        const filtered = bank.filter((q) => draft.topics.has(q.topic) && (!term || q.question.toLowerCase().includes(term) || q.answer.toLowerCase().includes(term)));
        filtered.forEach((q) => {
          const row = el('label', 'exam-bank__row');
          const cb = el('input');
          cb.type = 'checkbox';
          cb.checked = draft.picked.includes(q.qid);
          cb.disabled = !cb.checked && draftTotal() >= 20;
          cb.addEventListener('change', () => {
            if (cb.checked) draft.picked.push(q.qid);
            else draft.picked = draft.picked.filter((x) => x !== q.qid);
            renderTestCard();
          });
          const text = el('span', 'exam-bank__text');
          text.append(el('span', '', q.question), el('small', '', `To'g'ri javob: ${q.answer}`));
          row.append(cb, topicBadge(q.topic), text);
          list.append(row);
        });
        if (!filtered.length) list.append(el('p', 'exam-muted', 'Mos savol topilmadi'));
      };
      qFilter.addEventListener('input', () => { draft.search = qFilter.value; drawBankRows(); });
      drawBankRows();
      wrap.append(el('h3', 'exam-sub', `Savollar bazasi — tanlang`), qFilter, list);
    } else {
      wrap.append(el('p', 'exam-muted', "Savollar bazasini ko'rish uchun bo'lim tanlang (HTML / CSS / JS)."));
    }

    const presentCount = (d.users || []).filter((u) => u.online || u.status === 'keldi' || u.status === 'kechikdi').length;
    const startBtn = el('button', 'btn btn--primary btn--lg att-start-test');
    startBtn.type = 'button';
    startBtn.disabled = cnt === 0;
    startBtn.append(icon('target'), el('span', '', cnt
      ? `Boshlash — kirganlarga yuborish (${presentCount} kishi · ${cnt} ta savol)`
      : 'Avval savollarni tanlang'));
    startBtn.addEventListener('click', async () => {
      if (!draftTotal()) { window.alert('Avval kamida 1 ta savol tanlang yoki yozing'); return; }
      startBtn.disabled = true;
      try {
        const r = await api('/api/attendance/start-test', {
          method: 'POST',
          body: { day: att.day, title: draft.title, bank: draft.picked, custom: draft.custom, group: att.group },
        });
        await loadAttendance(att.day, { sync: true, full: true });
        const msg = r.sent
          ? `Test boshlandi! 📝 ${r.sent} ta kirgan o'quvchiga yuborildi${r.skipped ? ` (kirmagan ${r.skipped} kishiga yuborilmadi)` : ''}.`
          : `Test boshlandi! 📝 Hozircha kirgan o'quvchi yo'q — kim kirsa test unga boradi (1 soat ichida ✅ Keldi, 1 soatdan keyin ⏰ Kechikdi).`;
        window.alert(msg);
      } catch (err) {
        startBtn.disabled = false;
        if (!handleAuthError(err)) window.alert(err.message);
      }
    });
    wrap.append(
      el('p', 'exam-muted', "Kirganlar avtomatik ✅ Keldi bo'ladi va test ularga boradi. Boshlashdan keyin 1 soat ichida kirganlar ham ✅ Keldi, 1 soatdan keyin kirganlar ⏰ Kechikdi bo'ladi. Kirmaganlarga test bormaydi."),
      startBtn,
    );
    return wrap;
  }

  function renderTestCard() {
    const box = $('att-test-box');
    if (!box || !att.data) return;
    const d = att.data;
    const card = el('div', `card att-test${d.session?.active ? ' exam-card--live' : ''}`);
    const head = el('div', 'card__head');
    const ic = el('span', 'card__icon');
    ic.append(icon('target'));
    const ht = el('div');
    ht.append(
      el('h2', '', 'Test savollarini tanlash'),
      el('p', '', "Savollarni tanlab «Boshlash» ni bosing — kirgan o'quvchilarning hammasiga boradi, kirmaganlarga bormaydi."),
    );
    head.append(ic, ht);
    card.append(head);

    if (d.session?.active) {
      const live = el('div', 'att-test__live', '');
      const lhead = el('div', 'exam-head');
      lhead.append(el('span', 'exam-live', 'Hozir davom etyapti'), el('strong', '', `${d.session.title} · ${d.session.count} ta savol`));
      const tags = el('div', 'exam-tags');
      (d.session.topics || []).forEach((t) => tags.append(topicBadge(t)));
      live.append(lhead, tags, el('small', 'exam-muted', "1 soat ichida kirganlar ✅ Keldi, 1 soatdan keyin kirganlar ⏰ Kechikdi bo'lib testni oladi. Har to'g'ri javob darhol +1 ball (ko'k), xato — ball yo'q (qizil)."));
      card.append(live);

      const det = el('details', 'att-test__reopen');
      det.append(el('summary', '', '🔄 Boshqa savollar tanlab yangi test boshlash'), renderTestBuilderContent());
      card.append(det);
    } else {
      card.append(renderTestBuilderContent());
    }
    box.replaceChildren(card);
  }

  const davomatSoni = (d) => {
    const n = (f) => d.users.filter(f).length;
    return `✅ Keldi: ${n((u) => u.status === 'keldi')} · ⏰ Kechikdi: ${n((u) => u.status === 'kechikdi')} · ⚪ Kirmagan: ${n((u) => !u.status || u.status === 'kelmadi')}`;
  };

  // Bitta o'quvchining qatori. eski — oldingi holati: yangi kelgan javob miltillab ko'rinadi (+1 ball ko'k, xato qizil)
  function studentRow(u, eski) {
    const d = att.data;
    const row = el('div', `att-row${u.status ? '' : ' is-absent'}`);
    row.dataset.uid = u.id;
    const who = el('div', 'att-row__who');
    const meta = el('div', 'att-row__meta');
    meta.append(el('strong', '', u.name));
    const tag = u.online
      ? el('small', 'att-presence is-online', u.status && !u.manual ? '🟢 Kirgan · avto' : '🟢 Kirgan')
      : el('small', 'att-presence', u.status ? (u.manual ? 'Qo‘lda belgilangan' : 'Avval kirgan') : '⚪ Kirmagan');
    meta.append(tag);
    who.append(avatarEl(u.name, u.avatar), meta);

    const st = el('div', 'att-status');
    STATUS.forEach(([id, label, pic]) => {
      const b = el('button', `att-status__btn att-status__btn--${id}${u.status === id ? ' is-on' : ''}`);
      b.append(el('span', 'att-status__pic', pic), el('small', '', label));
      b.title = label;
      b.setAttribute('aria-label', label);
      b.type = 'button';
      b.addEventListener('click', () => saveMark(u, u.status === id ? null : id, u.status === id ? 0 : null));  // null — ball o'zgarmaydi
      st.append(b);
    });

    const pts = el('div', 'att-points');
    if (u.status === 'kelmadi') {
      pts.append(el('strong', 'att-points__minus', '−1 ball'));
    } else {
      const q = u.quiz;
      const oldingi = q && eski?.quiz?.id === q.id ? eski.quiz.marks : null;
      const yangi = q ? q.marks.map((mk, i) => mk !== null && oldingi?.[i] === null) : [];
      if (q) {
        const qinfo = el('div', 'att-qinfo');
        const oxirgi = yangi.lastIndexOf(true);
        const jami = el('strong', 'att-ball', `${u.points || 0} ball`);
        if (oxirgi >= 0) {
          const nechta = q.marks.filter((mk, i) => yangi[i] && mk).length;
          jami.append(el('span', `att-ball__pop ${nechta ? 'is-plus' : 'is-zero'}`, nechta ? `+${nechta}` : '✗'));
        }
        const stateText = q.status === 'done' || q.saved
          ? `${q.marks.includes(null) ? '⏹ Test yopildi' : '✅ Tugatdi'}: ${q.correct}/${q.total} to'g'ri`
          : (q.status === 'running' ? `✏️ Yechmoqda: ${q.correct}/${q.total} to'g'ri` : '📩 Test yuborildi');
        qinfo.append(jami, el('small', q.saved ? 'att-qstate is-saved' : 'att-qstate', stateText));
        pts.append(qinfo);
      }
      const scale = el('div', 'att-pts');
      for (let i = 0; i <= Math.max(d.max, q ? q.total : 0); i += 1) {
        // Test bo'lsa: 1, 2, 3… tugmalar — shu raqamli savol: to'g'ri = ko'k, xato = qizil
        const mk = q && i > 0 ? q.marks[i - 1] : undefined;
        const qCls = mk === true ? ' is-ok' : (mk === false ? ' is-bad' : '');
        const b = el('button', `att-pt${!q && Math.max(0, u.points || 0) === i && u.status ? ' is-selected' : ''}${!q && i > 0 && i <= (u.points || 0) && u.status ? ' is-filled' : ''}${qCls}${yangi[i - 1] ? ' is-new' : ''}`, String(i));
        if (mk !== undefined && mk !== null) b.title = `${i}-savol: ${mk ? "to'g'ri (+1 ball)" : 'xato (ball yo\'q)'}`;
        b.type = 'button';
        b.disabled = !u.status;
        if (!b.title) b.title = u.status ? `${i} ball` : "O'quvchi hali kirmagan";
        b.addEventListener('click', () => saveMark(u, u.status, i));
        scale.append(b);
      }
      pts.append(scale);
    }
    row.append(who, st, pts, homeworkCell(u.homework));
    return row;
  }

  function saveBar(d) {
    const tested = d.users.filter((u) => u.quiz);
    if (!tested.length && !d.session?.active) return null;
    if (d.session ? d.session.saved : tested.every((u) => u.quiz.status === 'done')) {
      return el('div', 'notice notice--success att-saved-note', `✅ Saqlangan: ${tested.length} ta o'quvchi o'z ballini oldi.`);
    }
    const tugatgan = tested.filter((u) => u.quiz.status === 'done').length;
    const save = el('button', 'btn btn--primary btn--lg att-save');
    save.type = 'button';
    save.append(icon('check'), el('span', '', `Saqlash va testni tugatish (${tugatgan}/${tested.length} tugatdi)`));
    save.title = "Ballar har javobda darhol beriladi. Bu tugma testni tugatadi: tugatmaganlar boshqa javob bera olmaydi";
    save.addEventListener('click', async () => {
      const open = att.data.users.filter((u) => u.quiz && u.quiz.status !== 'done').length;
      if (open && !window.confirm(`${open} ta o'quvchi hali tugatmagan. Saqlansa, ularning testi tugaydi, olgan ballari qoladi. Saqlaymizmi?`)) return;
      save.disabled = true;
      try {
        const r = await api('/api/attendance/save', { method: 'POST', body: { day: att.day } });
        await loadAttendance(att.day, { sync: false, full: true });
        window.alert(`Test saqlandi ✅ ${r.saved} ta o'quvchi, jami ${r.total} ball.`);
      } catch (err) {
        save.disabled = false;
        if (!handleAuthError(err)) window.alert(err.message);
      }
    });
    return save;
  }

  function renderStudentListCard() {
    const box = $('att-list-box');
    if (!box || !att.data) return;
    const d = att.data;
    const card = el('div', 'card att-table');
    const isLiveDay = att.day === d.today || Boolean(d.session?.active);
    const head = el('div', 'list-card__head');
    head.append(
      el('h2', '', 'Davomat va ball'),
      el('span', 'pill att-auto-pill', isLiveDay ? '🟢 Avto-davomat faol' : '📅 Tarix'),
      el('span', 'list-card__hint', davomatSoni(d)),
    );
    card.append(head);

    if (!d.users.length) card.append(el('p', 'empty empty--inline', "Hali o'quvchi yo'q"));
    d.users.forEach((u) => card.append(studentRow(u)));
    const bar = saveBar(d);
    if (bar) card.append(bar);
    box.replaceChildren(card);
  }

  // Jonli yangilanish: faqat o'zgargan o'quvchining qatori almashadi (ro'yxat qimirlamaydi, bosilayotgan tugma yo'qolmaydi)
  function applyLive(fresh) {
    const d = att.data;
    const box = $('att-list-box');
    const eskilar = new Map(d.users.map((u) => [u.id, { ...u }]));
    if (!box?.firstChild || fresh.users.length !== d.users.length || fresh.users.some((u) => !eskilar.has(u.id))) return false;
    const sessiya = JSON.stringify(fresh.session) !== JSON.stringify(d.session);
    d.session = fresh.session;
    const yangilar = new Map(fresh.users.map((u) => [u.id, u]));
    d.users.forEach((u) => {
      const eski = eskilar.get(u.id);
      Object.assign(u, yangilar.get(u.id));  // o'sha obyektning o'zi: qatordagi tugmalar shunga bog'langan
      if (JSON.stringify(eski) === JSON.stringify(u)) return;
      box.querySelector(`.att-row[data-uid="${u.id}"]`)?.replaceWith(studentRow(u, eski));
    });
    box.querySelector('.list-card__hint').textContent = davomatSoni(d);
    const tugma = box.querySelector('.att-save'), yangi = saveBar(d);
    if (tugma && yangi?.matches('.att-save')) tugma.lastChild.textContent = yangi.lastChild.textContent;
    else {
      box.querySelectorAll('.att-save, .att-saved-note').forEach((x) => x.remove());
      if (yangi) box.firstChild.append(yangi);
    }
    if (sessiya) renderTestCard();
    boshlashMatni();
    return true;
  }

  function boshlashMatni() {
    const span = document.querySelector('.att-start-test span');
    if (!span || !att.data || !draftTotal()) return;
    const n = (att.data.users || []).filter((u) => u.online || u.status === 'keldi' || u.status === 'kechikdi').length;
    span.textContent = `Boshlash — kirganlarga yuborish (${n} kishi · ${draftTotal()} ta savol)`;
  }

  function updateMarkDynamic() {
    renderStudentListCard();
    boshlashMatni();
  }

  function renderAttendance() {
    const root = $('att-root');
    const d = att.data;
    if ($('att-extra')) $('att-extra').hidden = att.step !== 'date';
    if (att.step === 'date') {
      const go = el('button', 'btn btn--primary btn--lg att-start');
      go.type = 'button';
      go.append(icon('star'), el('span', '', `${dayTitle(att.day)} — ball berish va test`));
      go.addEventListener('click', async () => {
        att.step = 'mark';
        await loadAttendance(att.day, { sync: true, full: true });
        window.scrollTo(0, 0);
      });
      root.replaceChildren(calendar(), go);
      return;
    }

    const bar = el('div', 'att-bar');
    const back = el('button', 'btn btn--ghost');
    back.type = 'button';
    back.append(icon('arrow-left'), el('span', '', "Sanani o'zgartirish"));
    back.addEventListener('click', () => { att.step = 'date'; renderAttendance(); });
    bar.append(back, el('strong', 'att-bar__day', `📅 ${dayTitle(att.day)}`));
    if (d.groups && d.groups.length) {
      const gRow = el('div', 'chips att-groups');
      const allChip = el('button', `chip${!att.group ? ' is-on' : ''}`, 'Hammasi');
      allChip.type = 'button';
      allChip.addEventListener('click', () => { att.group = null; loadAttendance(att.day, { sync: true, full: true }); });
      gRow.append(allChip);
      d.groups.forEach((g) => {
        const c = el('button', `chip${att.group === g.id ? ' is-on' : ''}`, g.name);
        c.type = 'button';
        c.addEventListener('click', () => { att.group = g.id; loadAttendance(att.day, { sync: true, full: true }); });
        gRow.append(c);
      });
      bar.append(gRow);
    }

    const testBox = el('div', 'att-slot');
    testBox.id = 'att-test-box';
    const listBox = el('div', 'att-slot');
    listBox.id = 'att-list-box';
    root.replaceChildren(bar, testBox, listBox);
    renderTestCard();
    renderStudentListCard();
  }

  if (isOwner) {
    viewLoaders.attendance = () => {
      loadAttendance(att.day, { sync: att.step === 'mark', full: true });
      Oyin.loadPeople?.();
    };
    // Jonli: test ketayotganda har soniyada, aks holda har 4 soniyada. O'zgarish bo'lmasa server bir necha bayt qaytaradi.
    // Uy vazifa holati va yangi o'quvchilar uchun har 20 soniyada to'liq ro'yxat olinadi (test tanlovini buzmasdan).
    let belgi = '', toliq = Date.now();
    const jonli = async () => {
      const view = document.querySelector('.view[data-view="attendance"]');
      const kun = att.day, guruh = att.group;
      let kut = 4000;
      if (view && !view.hidden && !document.hidden && att.step === 'mark' && att.data) {
        try {
          if (Date.now() - toliq > 20000) {
            toliq = Date.now();
            const fresh = await api(attUrl(kun, true));
            if (kun === att.day && guruh === att.group && att.step === 'mark' && !applyLive(fresh)) {
              att.data = fresh;
              renderTestCard();
              updateMarkDynamic();
            }
          } else {
            const q = new URLSearchParams({ day: kun, v: belgi });
            if (guruh) q.set('group', String(guruh));
            const r = await api(`/api/attendance/live?${q}`);
            if (r.users && kun === att.day && guruh === att.group && att.step === 'mark') {
              if (applyLive(r)) belgi = r.v;
              else toliq = 0;
            }
          }
        } catch { /* keyingi safar */ }
        if (att.data?.session?.active) kut = 1000;
      }
      setTimeout(jonli, kut);
    };
    jonli();
  }

  // ---------------- Test (o'quvchi — Ball berishdan yuborilgan test) ----------------
  const lesson = { quiz: null, last: null, busy: false, timer: null };
  const stopQuizTimer = () => { if (lesson.timer) { clearInterval(lesson.timer); lesson.timer = null; } };
  async function loadLesson() {
    try {
      lesson.quiz = (await api('/api/lesson-quiz')).quiz;
      renderLesson();
    } catch (err) {
      handleAuthError(err);
    }
  }

  function renderLessonResult(q) {
    const card = el('div', 'card exam-card exam-card--result');
    const score = q.score ?? lesson.last?.score ?? 0;
    const total = q.count ?? lesson.last?.total ?? 0;
    const review = q.review || lesson.last?.review || [];
    card.append(
      el('span', 'exam-live', 'Natija'),
      el('h2', '', q.title || 'Test tugadi! 🎉'),
      el('div', 'exam-score', `${score} / ${total}`),
      el('p', '', q.saved
        ? `✅ Ustoz saqladi — +${score} ball reytingga qo'shildi!`
        : `✅ +${score} ball darhol reytingga qo'shildi!`),
    );
    if (review.length) {
      const list = el('ol', 'exam-review');
      review.forEach((r) => {
        const ok = r.chosen === r.correct;
        const li = el('li', ok ? 'is-right' : 'is-wrong');
        li.append(
          el('strong', '', r.question),
          el('span', '', ok ? `✓ ${r.options[r.correct]}` : `✗ Siz: ${r.chosen == null ? '—' : r.chosen < 0 ? '⏰ vaqt tugadi' : r.options[r.chosen]} · To'g'ri: ${r.options[r.correct]}`),
        );
        if (r.explain) li.append(el('small', '', r.explain));
        list.append(li);
      });
      card.append(list);
    }
    return card;
  }

  function renderLesson() {
    const root = $('lesson-root');
    if (!root) return;
    stopQuizTimer();
    root.replaceChildren();
    const q = lesson.quiz;
    if (!q) {
      const card = el('div', 'card empty');
      const ic = el('span', 'empty__icon');
      ic.append(icon('target'));
      card.append(ic, el('h3', '', "Hozircha test yo'q"),
        el('p', 'muted', "Ustoz «Ball berish» dan test boshlaganda shu yerda chiqadi."));
      root.append(card);
      return;
    }
    if (q.status === 'done') {
      root.append(renderLessonResult(q));
      return;
    }
    if (q.status === 'sent') {
      const card = el('div', 'card exam-card exam-card--intro');
      const info = el('ul', 'exam-info');
      [
        `${q.count} ta savol`,
        "Har bir to'g'ri javob — 1 ball",
        "Har to'g'ri javob darhol +1 ball beradi (ko'k), xato — 0 ball (qizil)",
        "Javobni tanlagach o'zgartirib bo'lmaydi",
        `Har savolga ${q.seconds || 30} soniya ⏰ — vaqt tugasa, javob 0 ball bo'ladi`,
      ].forEach((t) => {
        const li = el('li');
        li.append(icon('check'), el('span', '', t));
        info.append(li);
      });
      const go = el('button', 'btn btn--primary btn--lg btn--block');
      go.type = 'button';
      go.append(icon('target'), el('span', '', 'Boshlash'));
      go.addEventListener('click', async () => {
        go.disabled = true;
        try {
          lesson.last = null;
          lesson.quiz = (await api(`/api/lesson-quiz/${q.id}/begin`, { method: 'POST' })).quiz;
          Oyin.hideLessonBanner?.();
          renderLesson();
        } catch (err) {
          go.disabled = false;
          if (!handleAuthError(err)) window.alert(err.message);
        }
      });
      card.append(el('span', 'exam-live', 'Test boshlandi'), el('h2', '', q.title || 'Dars testi'), info, go);
      root.append(card);
      return;
    }
    const cur = q.question;
    if (!cur) { root.append(renderLessonResult(q)); return; }
    const card = el('div', 'card exam-card exam-card--lesson');
    const progress = el('div', 'exam-progress');
    (q.marks || []).forEach((mk, i) => {
      progress.append(el('span', mk === true ? 'is-right' : (mk === false ? 'is-wrong' : (i === q.index ? 'is-now' : ''))));
    });
    const right = (q.marks || []).filter((m) => m === true).length;
    card.append(
      el('div', 'exam-step', `Savol ${q.index + 1} / ${q.count} · to'g'ri: ${right}`),
      progress,
      topicBadge(cur.topic),
      el('p', 'exam-q', cur.question),
    );
    // Taymer: har savolga vaqt (server ham tekshiradi)
    const total = q.seconds || 30;
    const timeBox = el('div', 'quiz-timer');
    const timeFill = el('i', 'quiz-timer__fill');
    const timeNum = el('b', 'quiz-timer__num');
    timeBox.append(el('span', 'quiz-timer__icon', '⏰'), el('span', 'quiz-timer__bar'), timeNum);
    timeBox.children[1].append(timeFill);
    card.append(timeBox);
    const opts = el('div', 'quiz__options');
    const buttons = [];
    async function answer(i, b) {
      if (lesson.busy) return;
      lesson.busy = true;
      stopQuizTimer();
      buttons.forEach((x) => { x.disabled = true; });
      b?.classList.add('is-chosen');
      try {
        const r = await api(`/api/lesson-quiz/${q.id}/answer`, { method: 'POST', body: i < 0 ? { timeout: true, savol: q.index } : { choice: i, savol: q.index } });
        if (r.yopildi) {
          lesson.busy = false;
          lesson.quiz = r.quiz;
          renderLesson();
          window.alert("Ustoz testni tugatdi. Olgan ballaringiz saqlandi ✅");
          return;
        }
        if (r.chosen >= 0 && buttons[r.chosen] !== b) {  // birinchi bosilgan javob hisoblanadi
          b?.classList.remove('is-chosen');
          b = buttons[r.chosen];
        }
        if (r.timeout) {
          b?.classList.remove('is-chosen');
          timeBox.classList.add('is-over');
          timeNum.textContent = '0';
          card.append(el('p', 'quiz-timer__over', "⏰ Vaqt tugadi — 0 ball"));
        } else {
          b.classList.remove('is-chosen');
          b.classList.add(r.correct ? 'is-right' : 'is-wrong');
          b.append(el('span', `quiz__gain ${r.gained ? 'is-plus' : 'is-zero'}`, r.gained ? '+1 ball' : '0 ball'));
        }
        if (!r.correct && buttons[r.right]) buttons[r.right].classList.add('is-right');
        if (progress.children[q.index]) progress.children[q.index].className = r.correct ? 'is-right' : 'is-wrong';
        Oyin.sfx?.(r.correct ? 'ok' : 'bad');
        await new Promise((res) => setTimeout(res, r.correct ? 650 : 1200));
        lesson.last = r;
        lesson.quiz = r.quiz;
        lesson.busy = false;
        renderLesson();
      } catch (err) {
        lesson.busy = false;
        buttons.forEach((x) => { x.disabled = false; });
        b?.classList.remove('is-chosen');
        if (!handleAuthError(err)) window.alert(err.message);
      }
    }
    cur.options.forEach((o, i) => {
      const b = el('button', 'quiz__opt');
      b.type = 'button';
      b.append(el('span', 'quiz__letter', 'ABCD'[i]), el('code', '', o));
      b.addEventListener('click', () => answer(i, b));
      buttons.push(b);
      opts.append(b);
    });
    const ends = Date.now() + (q.left ?? total) * 1000;
    const tick = () => {
      const left = Math.max(0, (ends - Date.now()) / 1000);
      timeNum.textContent = String(Math.ceil(left));
      timeFill.style.width = `${(left / total) * 100}%`;
      timeBox.classList.toggle('is-low', left <= 10);
      if (left <= 0 && !lesson.busy) answer(-1, null);
    };
    tick();
    lesson.timer = setInterval(tick, 250);
    card.append(opts, el('p', 'exam-muted', q.index === q.count - 1
      ? 'Oxirgi savol — javob bersangiz test topshiriladi.'
      : "Javobni bosing — keyingi savolga o'tasiz."));
    root.append(card);
  }
  if (!isOwner) {
    viewLoaders.lesson = () => { lesson.last = null; lesson.busy = false; loadLesson(); };
    // «Test» bo'limi ochiq turganda ustoz test boshlasa yoki tugatsa — sahifani yangilamasdan darhol ko'rinadi
    window.addEventListener('oyin:dars-testi', (e) => {
      const view = document.querySelector('.view[data-view="lesson"]');
      const yangi = e.detail, eski = lesson.quiz;
      if (!view || view.hidden || lesson.busy) return;
      const boshqa = (yangi?.id ?? 0) !== (eski?.id ?? 0);
      const tugadi = yangi?.status === 'done' && (eski?.status !== 'done' || eski.saved !== yangi.saved);
      if (!boshqa && !tugadi) return;
      lesson.quiz = yangi;
      renderLesson();
    });
  }
  // Boshqa bo'limga o'tsa — taymer to'xtaydi (server vaqtni baribir hisoblaydi)
  window.addEventListener('hashchange', () => { if (!window.location.hash.startsWith('#lesson')) stopQuizTimer(); });
})();
