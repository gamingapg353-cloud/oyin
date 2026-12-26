// Garaj oynasi: davlat raqamini tanlash, mashinani do'stga 1 soatga berish, sotib olishdan oldin 2 daqiqa sinash.
// Mahallada ham, Neon shaharda ham bitta: window.Garaj.open({ car, onChange(data), shop }). Hamma hisob serverda: py/game_garaj.py
(() => {
  const som = (n) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const LETTERS = 'ABCDEFGHJKLMNOPQRSTUVXYZ';
  const rnd = (s) => s[Math.floor(Math.random() * s.length)];

  async function call(url, body) {
    let res;
    try {
      res = await fetch(url, body === undefined ? { credentials: 'same-origin' } : {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin',
      });
    } catch { throw new Error("Server bilan aloqa yo'q"); }
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) location.href = '/';
    if (!res.ok) throw new Error(data.error || 'Xatolik yuz berdi');
    return data;
  }

  let box = null;
  let state = null;     // serverdan kelgani
  let at = 0;           // qachon keldi (qolgan vaqt uchun)
  let opt = {};
  let car = null;
  let plate = ['01', 'A', '777', 'AA'];

  const minutes = (left) => { const s = Math.max(0, left - (Date.now() - at) / 1000); return s >= 90 ? `${Math.round(s / 60)} daqiqa qoldi` : `${Math.round(s)} soniya qoldi`; };
  const nice = (n) => new Set(n).size === 1 || n.startsWith('00') || n.endsWith('00');   // serverdagi nice() bilan bir xil
  const price = () => (nice(plate[2]) ? state.nice : state.price);

  function view() {
    const cars = state.cars, out = state.guests.filter((g) => g.out), inn = state.guests.filter((g) => !g.out);
    const cur = cars.find((c) => c.id === car);
    const options = cars.map((c) => `<option value="${c.id}"${c.id === car ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
    const rows = [...inn.map((g) => [g, g.test ? 'Avtosalon sinovi' : `${g.name} berib turibdi`, g.test ? 'Tugatish' : 'Qaytarish']), ...out.map((g) => [g, `${g.name}da`, 'Qaytarib olish'])];
    const names = Object.fromEntries([...cars, ...state.shop].map((c) => [c.id, c.name]));
    return `${rows.length ? `<section><h3>Hozir</h3><ul>${rows.map(([g, who, t]) => `<li><span>${esc(g.model)}<small>${esc(who)} · ${minutes(g.left)}</small></span><button type="button" data-do="qaytar" data-id="${g.id}">${t}</button></li>`).join('')}</ul></section>` : ''}
      ${cars.length ? `<section><h3>Davlat raqami</h3><div class="garaj__qator"><select data-car aria-label="Mashina">${options}</select></div>
        <div class="garaj__taxta"><select data-p="0" aria-label="Viloyat kodi">${state.regions.map((r) => `<option${r === plate[0] ? ' selected' : ''}>${r}</option>`).join('')}</select><input data-p="1" maxlength="1" value="${plate[1]}" aria-label="Birinchi harf"><input data-p="2" maxlength="3" inputmode="numeric" value="${plate[2]}" aria-label="Uchta son"><input data-p="3" maxlength="2" value="${plate[3]}" aria-label="Ikkita harf"><i>UZ</i></div>
        <p>${cur?.plate ? `Hozirgi raqami: ${cur.plate}. ` : ''}Oddiy raqam — ${som(state.price)}, chiroylisi (777, 007, 100) — ${som(state.nice)}.</p>
        <div class="garaj__qator"><button type="button" class="asos" data-do="raqam">Olish — <span data-narx>${som(price())}</span></button><button type="button" data-do="tasodif">Tasodifiy</button></div></section>
        <section><h3>Do'stga berib turish</h3><p>Tanlangan mashinangizni do'stingiz 1 soat haydaydi. Istagan payt qaytarib olasiz.</p>
        ${state.friends.length ? `<div class="garaj__qator"><select data-friend aria-label="Do'st">${state.friends.map((f) => `<option value="${esc(f.key)}">${esc(f.name)}</option>`).join('')}</select><button type="button" class="asos" data-do="ber">1 soatga berish</button></div>` : "<p>Hali do'stingiz yo'q — saytdagi «Do'stlar» bo'limidan qo'shing.</p>"}</section>` : ''}
      ${opt.shop && state.shop.length ? `<section><h3>Sinab haydash</h3><p>Sotib olishdan oldin istagan mashinani 2 daqiqa bepul haydab ko'ring.</p><ul>${state.shop.map((c) => `<li><span>${esc(c.name)}<small>${som(c.price)}</small></span><button type="button" data-do="sinov" data-id="${c.id}">Sinash</button></li>`).join('')}</ul></section>` : ''}
      ${!cars.length && !opt.shop ? `<section><p>Avval Avtosalondan mashina oling. ${esc(names.x || '')}</p></section>` : ''}`;
  }
  function draw() {
    const main = box.querySelector('.garaj__main'), y = main.scrollTop;
    main.innerHTML = state ? view() : '<p>Yuklanmoqda…</p>';
    main.scrollTop = y;
  }
  const say = (t, bad = false) => { const x = box.querySelector('.garaj__xabar'); x.textContent = t; x.classList.toggle('xato', bad); };

  async function act(url, body, what) {
    try {
      const data = await call(url, body);
      take(data);
      say(data.ok || '');
      opt.onChange?.(data, what, body);
    } catch (e) { say(e.message, true); }
  }
  function take(data) {
    state = data; at = Date.now();
    if (!state.cars.some((c) => c.id === car)) car = state.cars[0]?.id || null;
    draw();
  }
  function build() {
    box = document.createElement('dialog');
    box.className = 'garaj';
    box.innerHTML = '<div class="garaj__in"><header><h2>Garaj</h2><button type="button" class="x" data-do="yop" aria-label="Yopish">×</button></header><div class="garaj__main"></div><p class="garaj__xabar" role="status"></p></div>';
    document.body.append(box);
    box.addEventListener('click', (e) => {
      if (e.target === box) { box.close(); return; }
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if (d.do === 'yop') box.close();
      if (d.do === 'tasodif') { plate = [plate[0], rnd(LETTERS), String(1 + Math.floor(Math.random() * 999)).padStart(3, '0'), rnd(LETTERS) + rnd(LETTERS)]; draw(); }
      if (d.do === 'raqam') act('/api/garaj/raqam', { car, plate: plate.join(' ') }, 'raqam');
      if (d.do === 'ber') act('/api/garaj/ber', { car, to: box.querySelector('[data-friend]').value }, 'ber');
      if (d.do === 'qaytar') act('/api/garaj/qaytar', { id: +d.id }, 'qaytar');
      if (d.do === 'sinov') act('/api/garaj/sinov', { car: d.id }, 'sinov');
    });
    box.addEventListener('input', (e) => {
      const t = e.target;
      if (t.dataset.car !== undefined) { car = t.value; draw(); return; }
      if (!t.dataset.p) return;
      const i = +t.dataset.p;
      if (i) t.value = t.value.toUpperCase().replace(i === 2 ? /\D/g : /[^A-Z]/g, '');
      plate[i] = t.value;
      box.querySelector('[data-narx]').textContent = som(price());
      if (i && t.value.length === t.maxLength) box.querySelector(`[data-p="${i + 1}"]`)?.focus();
    });
    // O'yin tugmalari (W, R, Esc...) oyna ochiqligida ishlamasin
    for (const ev of ['keydown', 'keyup', 'keypress']) addEventListener(ev, (e) => { if (box.open) { if (e.key === 'Escape' && ev === 'keydown') { e.preventDefault(); box.close(); } e.stopImmediatePropagation(); } }, true);
    box.addEventListener('close', () => opt.onClose?.());
    setInterval(() => { if (box.open && state?.guests.length && !box.contains(document.activeElement?.closest('input, select'))) draw(); }, 5000);
  }

  window.Garaj = {
    async open(o = {}) {
      if (!box) build();
      opt = o; car = o.car || car;
      say('');
      draw();
      if (!box.open) box.showModal();
      try { take(await call('/api/garaj')); } catch (e) { say(e.message, true); }
    },
    test: (id) => call('/api/garaj/sinov', { car: id }),
    minutes: (g, since) => { at = since ?? at; return minutes(g.left); },
  };
})();
