// Mashqlar: robot mashina (JS), CSS parkovka va Python'da rasm. Kod himoyalangan oynada yuradi, yo'lni server ham tekshiradi.
(() => {
  const Oyin = window.Oyin, L = Oyin.learn;
  if (!L) return;
  const { api, el } = Oyin;
  const { btn, area, note, som, fail, alive, card } = L;
  const h = (...a) => Oyin.sx.h(...a);
  L.TABS.push(['robot', '🤖', 'Robot mashina'], ['park', '🅿️', 'CSS parkovka'], ['rasm', '🐍', 'Python rasm']);

  function levels(d, now, go) {
    const row = el('div', 'ko-levels');
    d.levels.forEach((lv, i) => {
      const done = i in d.done, open = i === 0 || i - 1 in d.done;
      const b = el('button', `ko-level${done ? ' is-done' : ''}${i === now ? ' is-on' : ''}`, done && i !== now ? '✓' : String(i + 1));
      b.type = 'button';
      b.title = lv.name;
      b.setAttribute('aria-label', `${i + 1}-bosqich: ${lv.name}${done ? " (o'tilgan)" : open ? '' : ' (yopiq)'}`);
      b.disabled = !open;
      b.addEventListener('click', () => go(i));
      row.append(b);
    });
    return row;
  }
  const first = (d) => { const i = d.levels.findIndex((_, n) => !(n in d.done)); return i < 0 ? d.levels.length - 1 : i; };
  const lines = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((s) => s.split('//')[0].trim()).filter((s) => s && !['{', '}', '};'].includes(s)).length;
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------------ 81. Robot mashina
  const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  // Kod alohida (hech narsaga ruxsati yo'q) iframe ichidagi worker'da ishlaydi: cheksiz sikl sahifani qotirmaydi
  function runRobot(level, code) {
    return new Promise((resolve) => {
      const token = Math.random().toString(36).slice(2);
      const worker = `const M=${JSON.stringify(level.map)},D=${JSON.stringify(D)};let d=${level.d},x,y,m='',T=${JSON.stringify(token)};
M.forEach((r,j)=>{const i=r.indexOf('S');if(i>=0){x=i;y=j}});
const at=(q)=>M[y+D[(q+4)%4][1]][x+D[(q+4)%4][0]]!=='#',push=(c)=>{m+=c;if(m.length>1500)throw Error("Robot juda uzoq yurdi — u bir joyda aylanib qoldi")};
const post=self.postMessage.bind(self);
self.yur=(n=1)=>{for(let i=0;i<n;i++){push('F');if(!at(d)){const e=Error('Devorga urildi!');e.hit=1;throw e}x+=D[d][0];y+=D[d][1]}};
self.ong=()=>{push('R');d=(d+1)%4};self.chap=()=>{push('L');d=(d+3)%4};
self.yol=()=>at(d);self.yolOng=()=>at(d+1);self.yolChap=()=>at(d+3);self.marra=()=>M[y][x]==='F';
let err='',hit=0,line=0;
try{(0,eval)(${JSON.stringify(`${code}\n//# sourceURL=robot.js`)})}catch(e){err=e instanceof ReferenceError?'«'+String(e.message).split(' ')[0]+"» degan nom yo'q — to'g'ri yozdingizmi?":e instanceof SyntaxError?"Kod xato yozilgan: qavs yoki nuqta-vergulni tekshiring ("+e.message+')':String(e.message||e);hit=e.hit||0;const q=/robot\\.js:(\\d+)/.exec(e.stack||'');line=q?+q[1]:0}
post({T,m,err,hit,line})`;
      const frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.hidden = true;
      let timer = 0;
      const end = (r) => { clearTimeout(timer); window.removeEventListener('message', on); frame.remove(); resolve(r); };
      const on = (e) => { if (e.source === frame.contentWindow && e.data?.T === token) end({ moves: String(e.data.m), err: e.data.err, hit: e.data.hit, line: e.data.line }); };
      window.addEventListener('message', on);
      timer = setTimeout(() => end({ moves: '', err: "Kod to'xtamayapti — cheksiz sikl bormi? while ichida robot yurishi yoki burilishi kerak." }), 3000);
      frame.srcdoc = `<script>const w=new Worker(URL.createObjectURL(new Blob([${JSON.stringify(worker).replace(/</g, '\\u003c')}])));w.onmessage=(e)=>parent.postMessage(e.data,'*');w.onerror=(e)=>parent.postMessage({T:${JSON.stringify(token)},m:'',err:e.message},'*')</script>`;
      document.body.append(frame);
    });
  }

  function robotBoard(level) {
    const W = level.map[0].length, H = level.map.length, c = el('canvas', 'ko-board'), S = Math.min(64, Math.floor(720 / Math.max(W, H * 1.4)));
    c.width = W * S; c.height = H * S;
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', `Labirint: ${W} ga ${H} katak`);
    const g = c.getContext('2d');
    let start = [1, 1];
    level.map.forEach((r, j) => { const i = r.indexOf('S'); if (i >= 0) start = [i, j]; });
    const st = { x: start[0], y: start[1], a: (level.d - 1) * Math.PI / 2, got: new Set(), hit: 0, trail: [] };
    function draw() {
      g.fillStyle = '#0c1730'; g.fillRect(0, 0, c.width, c.height);
      level.map.forEach((r, y) => [...r].forEach((q, x) => {
        const X = x * S, Y = y * S;
        if (q === '#') {
          g.fillStyle = '#30477a'; g.fillRect(X, Y, S + 0.5, S + 0.5);
          if ((level.map[y + 1]?.[x] ?? '#') !== '#') { g.fillStyle = '#22335c'; g.fillRect(X, Y + S * 0.74, S + 0.5, S * 0.26); }
        } else {
          g.fillStyle = (x + y) % 2 ? '#14213f' : '#172648'; g.fillRect(X, Y, S, S);
          if (q === '*' && !st.got.has(`${x},${y}`)) {
            g.fillStyle = '#b7791f'; g.beginPath(); g.arc(X + S / 2, Y + S / 2 + S * 0.03, S * 0.2, 0, 7); g.fill();
            g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(X + S / 2, Y + S / 2, S * 0.2, 0, 7); g.fill();
            g.fillStyle = '#b7791f'; g.fillRect(X + S / 2 - S * 0.03, Y + S / 2 - S * 0.09, S * 0.06, S * 0.18);
          }
          if (q === 'F') {
            g.fillStyle = '#e8edf6'; g.fillRect(X + S * 0.3, Y + S * 0.14, S * 0.06, S * 0.74);
            for (let i = 0; i < 4; i += 1) for (let k = 0; k < 3; k += 1) { g.fillStyle = (i + k) % 2 ? '#0a1020' : '#ffffff'; g.fillRect(X + S * (0.36 + i * 0.11), Y + S * (0.14 + k * 0.11), S * 0.11 + 0.5, S * 0.11 + 0.5); }
          }
        }
      }));
      g.strokeStyle = 'rgba(96,165,250,.55)'; g.lineWidth = S * 0.08; g.lineJoin = g.lineCap = 'round';
      g.beginPath(); g.moveTo((start[0] + 0.5) * S, (start[1] + 0.5) * S); st.trail.forEach(([x, y]) => g.lineTo((x + 0.5) * S, (y + 0.5) * S)); g.lineTo((st.x + 0.5) * S, (st.y + 0.5) * S); g.stroke();
      g.save(); g.translate((st.x + 0.5) * S, (st.y + 0.5) * S); g.rotate(st.a);
      const b = (X, Y, w, q, col, rr = 0.06) => { g.fillStyle = col; g.beginPath(); g.roundRect(X * S, Y * S, w * S, q * S, rr * S); g.fill(); };
      b(-0.26, -0.27, 0.15, 0.54, '#05080f', 0.03); b(0.12, -0.27, 0.15, 0.54, '#05080f', 0.03);
      b(-0.38, -0.22, 0.76, 0.44, st.hit ? '#ef4444' : '#ff6a3d', 0.12); b(-0.18, -0.16, 0.36, 0.32, '#0b1730', 0.06); b(-0.08, -0.16, 0.14, 0.32, st.hit ? '#ef4444' : '#ff8a63', 0.03);
      b(0.31, -0.19, 0.07, 0.1, '#fff6c9', 0.02); b(0.31, 0.09, 0.07, 0.1, '#fff6c9', 0.02);
      g.restore();
    }
    // Yurishni ko'rsatish: qisqa yo'l sekin, uzun yo'l tez
    async function play(moves, speed, live) {
      const ms = calm() ? 0 : Math.max(18, Math.min(260, 9000 / Math.max(1, moves.length))) / speed;
      let d = level.d;
      const slide = (ox, oy, oa, k) => new Promise((done) => {
        const x = st.x, y = st.y, a = st.a, t0 = performance.now();
        const f = () => { const t = ms ? Math.min(1, (performance.now() - t0) / (ms * k)) : 1; st.x = x + ox * t; st.y = y + oy * t; st.a = a + oa * t; draw(); if (t < 1 && live()) requestAnimationFrame(f); else done(); };
        f();
      });
      for (const m of moves) {
        if (!live()) return;
        if (m === 'F') {
          const [dx, dy] = D[d];
          if (level.map[st.y + dy][st.x + dx] === '#') { st.hit = 1; await slide(dx * 0.22, dy * 0.22, 0, 1); return; }
          await slide(dx, dy, 0, 1);
          st.x = Math.round(st.x); st.y = Math.round(st.y);
          st.trail.push([st.x, st.y]);
          if (level.map[st.y][st.x] === '*') st.got.add(`${st.x},${st.y}`);
        } else { await slide(0, 0, m === 'R' ? Math.PI / 2 : -Math.PI / 2, 0.7); d = (d + (m === 'R' ? 1 : 3)) % 4; }
      }
      draw();
    }
    const reset = () => { Object.assign(st, { x: start[0], y: start[1], a: (level.d - 1) * Math.PI / 2, hit: 0, trail: [] }); st.got.clear(); draw(); };
    reset();
    return { c, play, reset, st, coins: level.map.join('').split('*').length - 1, ok: () => level.map[st.y]?.[st.x] === 'F' && st.got.size === level.map.join('').split('*').length - 1 };
  }

  const FUNS = [['yur()', "oldinga bir katak (yur(3) — uch katak)"], ['ong()', "o'ngga burilish"], ['chap()', 'chapga burilish'], ['yol()', "oldinda yo'l bormi?"],
    ['yolOng()', "o'ng tomonda yo'l bormi?"], ['yolChap()', "chap tomonda yo'l bormi?"], ['marra()', 'bayroqqa yetdimi?']];

  async function robot(body, sub, mine) {
    const d = await api('/api/kod/robot');
    if (!alive(mine)) return;
    let turn = 0;
    const show = (n) => {
      turn += 1;
      const me = turn, lv = d.levels[n], board = robotBoard(lv), out = el('div');
      const code = area(d.done[n] ?? localStorage.getItem(`robot_${n}`) ?? lv.code, 'js', 'yur();', { onRun: () => go.click() });
      code.spellcheck = false;
      code.setAttribute('aria-label', 'Robot uchun JavaScript kod');
      const count = el('span', 'ko-count');
      const tell = () => { const q = lines(code.value); count.textContent = `${q} / ${lv.max} qator`; count.classList.toggle('is-bad', q > lv.max); };
      code.addEventListener('input', () => { tell(); localStorage.setItem(`robot_${n}`, code.value); });
      tell();
      let busy = 0;
      const go = btn('▶ Yurgizish', 'btn--primary', async () => {
        const run = (busy += 1), live = () => busy === run && me === turn && alive(mine);
        out.replaceChildren(note('ok', 'Robot yuryapti…'));
        board.reset();
        const r = await runRobot(lv, code.value);
        if (!live()) return;
        await board.play(r.moves, 1, live);
        if (!live()) return;
        if (r.err) { out.replaceChildren(note('bad', `${r.line ? `${r.line}-qator: ` : ''}${r.err}`)); return; }
        if (!board.ok()) {
          out.replaceChildren(note('bad', lv.map[board.st.y][board.st.x] === 'F' ? `${board.coins - board.st.got.size} ta tanga qolib ketdi` : r.moves ? 'Robot bayroqqa yetmadi — yana urinib ko\'ring' : 'Robot qimirlamadi — kod yozing'));
          return;
        }
        if (lines(code.value) > lv.max) { out.replaceChildren(note('bad', `Yetib bordi! Lekin kod ${lv.max} qatordan oshmasin — sikl ishlating`)); return; }
        try {
          const res = await api('/api/kod/robot', { method: 'POST', body: { level: n, code: code.value, moves: r.moves } });
          if (!live()) return;
          d.done = res.done;
          chips.replaceWith(chips = levels(d, n, show));
          out.replaceChildren(note('ok', `🏁 Ajoyib!${res.pay ? ` +${som(res.pay)}` : ''}`), n + 1 < d.levels.length ? btn('Keyingi bosqich →', 'btn--primary', () => show(n + 1)) : el('p', 'muted', 'Siz hamma bosqichdan o\'tdingiz! 🏆'));
        } catch (err) { out.replaceChildren(note('bad', err.message)); }
      });
      const c = card(`${n + 1}. ${lv.name}`);
      let chips = levels(d, n, show);
      const help = el('dl', 'ko-help');
      FUNS.forEach(([a, b]) => help.append(el('dt', '', a), el('dd', '', b)));
      c.append(el('p', 'muted', lv.text), h('div.ko-two', h('div.ko-side', board.c, out),
        h('div.ko-side', code, h('div.btn-line', go, btn('Boshidan', 'btn--ghost', () => { busy += 1; board.reset(); code.value = lv.code; localStorage.removeItem(`robot_${n}`); tell(); out.replaceChildren(); }), count, el('span', 'ko-pay', n in d.done ? '✓ mukofot olingan' : `Mukofot: ${som(lv.pay)}`)), help)));
      body.replaceChildren(chips, c);
    };
    show(first(d));
  }

  // ------------------------------------------------------------------ 82. CSS parkovka
  const CAR = { q: ['Qizil', '#ff4d4d'], k: ["Ko'k", '#3b9dff'], y: ['Yashil', '#2ecc71'], s: ['Sariq', '#ffc93c'] };
  const PROPS = new Set(['justify-content', 'align-items', 'align-content', 'align-self', 'justify-items', 'place-content', 'place-items', 'flex-direction', 'flex-wrap', 'flex-flow', 'gap', 'row-gap', 'column-gap', 'order']);
  const parse = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').split(';').map((s) => s.split(':').map((q) => q.trim())).filter(([a]) => a);
  function carSvg(color) {
    return `<svg viewBox="0 0 52 72" aria-hidden="true"><rect x="6" y="14" width="6" height="13" rx="2" fill="#05080f"/><rect x="40" y="14" width="6" height="13" rx="2" fill="#05080f"/><rect x="6" y="46" width="6" height="13" rx="2" fill="#05080f"/><rect x="40" y="46" width="6" height="13" rx="2" fill="#05080f"/><rect x="9" y="5" width="34" height="62" rx="11" fill="${color}"/><path d="M14 24q12-7 24 0l-2.5 9h-19z" fill="#0b1730"/><rect x="16.5" y="34" width="19" height="13" rx="3" fill="#ffffff" opacity=".22"/><path d="M16 50h20l2 7q-12 4-24 0z" fill="#0b1730"/><rect x="13" y="7" width="7" height="4" rx="2" fill="#fff6c9"/><rect x="32" y="7" width="7" height="4" rx="2" fill="#fff6c9"/><rect x="13" y="63" width="8" height="3" rx="1.5" fill="#ff2a2a"/><rect x="31" y="63" width="8" height="3" rx="1.5" fill="#ff2a2a"/></svg>`;
  }

  async function park(body, sub, mine) {
    const d = await api('/api/kod/park');
    if (!alive(mine)) return;
    const show = (n) => {
      const lv = d.levels[n], goal = el('div', 'ko-lot__row'), row = el('div', 'ko-lot__row'), out = el('div');
      [...lv.cars].forEach((c) => {
        const s = el('div', 'ko-slot');
        s.style.setProperty('--c', CAR[c][1]);
        goal.append(s);
        const m = el('div', 'ko-car');
        m.innerHTML = carSvg(CAR[c][1]);
        row.append(m);
      });
      const pick = (box) => (lv.item ? [...box.children].filter((_, i) => lv.cars[i] === lv.item) : [box]);
      const put = (box, css) => { const bad = []; pick(box).forEach((t) => { t.style.cssText = t.style.getPropertyValue('--c') ? `--c:${t.style.getPropertyValue('--c')}` : ''; parse(css).forEach(([p, v]) => { if (!PROPS.has(p)) bad.push(`«${p}» — bu bosqichda ishlamaydi`); else if (v) { const was = t.style.getPropertyValue(p); t.style.setProperty(p, v); if (t.style.getPropertyValue(p) === was && !CSS.supports(p, v)) bad.push(`${p}: «${v}» degan qiymat yo'q`); } }); }); return bad; };
      put(goal, lv.answer);
      const code = el('textarea', 'code-ed__area ko-css');
      code.value = d.done[n] ?? '';
      code.rows = 4;
      code.spellcheck = false;
      code.placeholder = 'xossa: qiymat;';
      code.setAttribute('aria-label', 'CSS kod');
      const same = () => [...row.children].every((c, i) => { const a = c.getBoundingClientRect(), b = goal.children[i].getBoundingClientRect(); return Math.abs(a.x - b.x) < 3 && Math.abs(a.y - b.y) < 3; });
      let sent = '';
      const look = () => {
        const css = code.value, bad = put(row, css);
        out.replaceChildren();
        const ok = same() && !(n in d.done && css === d.done[n]);
        lot.classList.toggle('is-ok', same() && css.trim() !== '');
        if (bad.length && css.includes(';')) { out.append(note('bad', bad[0])); return; }
        if (ok && css.trim() && css !== sent) {
          sent = css;
          api('/api/kod/park', { method: 'POST', body: { level: n, css } }).then((r) => {
            if (!alive(mine) || !code.isConnected) return;
            d.done = r.done;
            chips.replaceWith(chips = levels(d, n, show));
            out.replaceChildren(note('ok', `🅿️ Joyiga tushdi!${r.pay ? ` +${som(r.pay)}` : ''}`), n + 1 < d.levels.length ? btn('Keyingi bosqich →', 'btn--primary', () => show(n + 1)) : el('p', 'muted', 'Hamma bosqich tugadi — endi flexbox sizniki! 🏆'));
          }).catch((err) => { out.replaceChildren(note('bad', err.message)); });
        }
      };
      code.addEventListener('input', look);
      code.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); look(); } });
      const lot = h('div.ko-lot', goal, row);
      const sel = lv.item ? `.${CAR[lv.item][0].toLowerCase().replace(/[^a-z]/g, '')}` : '.parkovka';
      let chips = levels(d, n, show);
      const c = card(`${n + 1}. ${lv.name}`);
      c.append(el('p', 'muted', lv.text), h('div.ko-two', h('div.ko-side', h('div.ko-lotbox', lot), el('p', 'muted', "Mashinalarni o'z rangidagi joylarga qo'ying")),
        h('div.ko-side', h('div.ko-code', h('pre', { 'data-no-translate': '' }, lv.item ? `.parkovka { display: flex; }\n\n${sel} {` : `${sel} {\n  display: flex;`), code, h('pre', '}')),
          h('div.btn-line', btn('Tozalash', 'btn--ghost', () => { code.value = ''; look(); code.focus(); }), el('span', 'ko-pay', n in d.done ? '✓ mukofot olingan' : `Mukofot: ${som(lv.pay)}`)), out)));
      body.replaceChildren(chips, c);
      requestAnimationFrame(look);
      code.focus({ preventScroll: true });
    };
    show(first(d));
  }

  // ------------------------------------------------------------------ 84. Python'da rasm
  const TRY = [
    ['Yulduz', "from turtle import *\n\nbgcolor('midnightblue')\ncolor('orange', 'gold')\npensize(4)\npenup()\ngoto(-120, 40)\npendown()\nbegin_fill()\nfor i in range(5):\n    forward(240)\n    right(144)\nend_fill()"],
    ['Naqsh', "from turtle import *\n\nranglar = ['red', 'orange', 'gold', 'limegreen', 'deepskyblue', 'violet']\nbgcolor('#0b1020')\npensize(2)\nfor i in range(72):\n    color(ranglar[i % 6])\n    circle(90)\n    left(5)"],
    ['Uy', "from turtle import *\n\ndef quti(x, y, en, boy, rang):\n    penup()\n    goto(x, y)\n    pendown()\n    color(rang)\n    begin_fill()\n    for i in range(2):\n        forward(en)\n        left(90)\n        forward(boy)\n        left(90)\n    end_fill()\n\nbgcolor('skyblue')\nquti(-300, -200, 600, 90, 'forestgreen')\nquti(-110, -110, 220, 150, 'bisque')\nquti(-25, -110, 50, 85, 'saddlebrown')\nquti(-85, -40, 40, 40, 'deepskyblue')\nquti(45, -40, 40, 40, 'deepskyblue')\n\n# tom\npenup()\ngoto(-135, 40)\npendown()\ncolor('firebrick')\nbegin_fill()\ngoto(0, 140)\ngoto(135, 40)\ngoto(-135, 40)\nend_fill()\n\n# quyosh\npenup()\ngoto(210, 130)\ndot(80, 'gold')"],
    ['Mashina', "from turtle import *\n\nbgcolor('lightcyan')\npenup()\n\ndef shakl(rang, nuqtalar):\n    color(rang)\n    goto(nuqtalar[0])\n    begin_fill()\n    for n in nuqtalar:\n        goto(n)\n    end_fill()\n\nshakl('dimgray', [(-300, -90), (300, -90), (300, -200), (-300, -200)])\nshakl('orangered', [(-200, -70), (-200, 0), (-110, 15), (-60, 70), (60, 70), (110, 10), (200, -5), (210, -70)])\nshakl('lightskyblue', [(-90, 15), (-52, 58), (-5, 58), (-5, 15)])\nshakl('lightskyblue', [(8, 15), (8, 58), (54, 58), (90, 12)])\nfor x in (-115, 115):\n    goto(x, -72)\n    dot(76, 'black')\n    dot(38, 'silver')"],
    ['Tasodif', "from turtle import *\nfrom random import randint, choice\n\nbgcolor('black')\npenup()\nfor i in range(120):\n    goto(randint(-290, 290), randint(-190, 190))\n    dot(randint(3, 34), choice(['gold', 'tomato', 'aqua', 'plum', 'white']))"],
  ];
  const HELP = [['forward(100)', 'oldinga yurish — oldinga(100) ham bo\'ladi'], ['left(90) / right(90)', 'chapga / o\'ngga burilish'], ['goto(x, y)', "nuqtaga borish. O'rtasi — (0, 0), eni 600, bo'yi 400"], ['penup() / pendown()', 'qalamni ko\'tarish / tushirish'],
    ["color('red', 'gold')", "chiziq va ichining rangi. '#ff8800' ham bo'ladi"], ['begin_fill() … end_fill()', "ichini bo'yash"], ['circle(50)', 'doira'], ['dot(30, "gold")', 'dumaloq nuqta'], ['pensize(5)', 'chiziq qalinligi'], ["bgcolor('skyblue')", 'orqa fon']];

  async function rasm(body, sub, mine) {
    let d = await api('/api/kod/rasm');
    if (!alive(mine)) return;
    const pic = el('canvas', 'ko-pic');
    pic.width = 900; pic.height = 600;
    pic.setAttribute('role', 'img');
    pic.setAttribute('aria-label', 'Chizilgan rasm');
    const out = el('div'), print = el('pre', 'ko-print');
    const code = el('textarea', 'code-ed__area ko-py');
    code.value = localStorage.getItem('py_rasm') ?? TRY[0][1];
    code.placeholder = 'from turtle import *';
    code.spellcheck = false;
    code.setAttribute('aria-label', 'Python kod');
    code.addEventListener('input', () => localStorage.setItem('py_rasm', code.value));
    // Tab va Enter: Python'da bo'sh joylar muhim
    code.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go.click(); return; }
      if (e.key === 'Tab' && !e.shiftKey && !esc) { e.preventDefault(); code.setRangeText('    ', code.selectionStart, code.selectionEnd, 'end'); code.dispatchEvent(new Event('input', { bubbles: true })); return; }
      esc = e.key === 'Escape';                    // Esc, keyin Tab — maydondan chiqish
      if (e.key !== 'Enter') return;
      const at = code.selectionStart, line = code.value.slice(0, at).split('\n').at(-1), pad = /^ */.exec(line)[0] + (/:\s*$/.test(line) ? '    ' : '');
      if (!pad) return;
      e.preventDefault();
      code.setRangeText(`\n${pad}`, at, code.selectionEnd, 'end');
      code.dispatchEvent(new Event('input', { bubbles: true }));
    });
    let ops = null, run = 0, esc = false;
    window.Rasm.draw(pic, { bg: '#ffffff', items: [] });
    const go = btn('▶ Chizish', 'btn--primary', () => {
      const r = window.MiniPython.run(code.value), my = (run += 1), t0 = performance.now();
      print.textContent = r.out || '';
      ops = r.error || !r.ops.items.length ? null : r.ops;
      out.replaceChildren(...(r.error ? [note('bad', `${r.line}-qator: ${r.error}`)] : ops ? [] : [note('bad', 'Kod ishladi, lekin hech narsa chizilmadi')]));
      const n = r.ops.items.reduce((s, it) => s + (it[0] === 'l' ? it[3].length / 2 : 2), 0), time = calm() ? 1 : Math.min(3500, 500 + n * 12);
      const f = () => { if (my !== run || !pic.isConnected) return; const k = (performance.now() - t0) / time; if (!window.Rasm.draw(pic, r.ops, k < 1 ? Math.max(1, n * k) : Infinity) || k < 1) requestAnimationFrame(f); };
      f();
    });
    const save = btn('💾 Saqlash', 'btn--ghost', () => {
      go.click();
      if (!ops) return;
      const name = el('input', 'input');
      name.maxLength = 40;
      name.placeholder = 'Masalan: Tungi yulduz';
      Oyin.sx.modal({ title: 'Rasmga nom bering', body: [name], ok: 'Saqlash', onOk: async () => {
        const r = await api('/api/kod/rasm', { method: 'POST', body: { title: name.value, code: code.value, ops } });
        d = r;
        gallery();
        Oyin.sx.toast(r.got ? `Birinchi rasmingiz uchun +${som(r.got)}` : 'Rasm saqlandi');
        return true;
      } });
    });
    const shelf = el('div', 'school-stack');
    const thumb = (p) => { const c = el('canvas', 'ko-thumb'); c.width = 360; c.height = 240; window.Rasm.draw(c, p.ops); return c; };
    function gallery() {
      const act = (p, what) => api(`/api/kod/rasm/${p.id}/${what}`, { method: 'POST', body: {} }).then((r) => { d = r; gallery(); if (what === 'os') Oyin.sx.toast("Rasm uyingiz devoriga osildi — Mahallada ko'ring"); }).catch(fail);
      const a = card(`Mening rasmlarim · ${d.mine.length}/${d.max}`);
      if (!d.home) a.append(el('p', 'muted', "Devorga osish uchun avval Mahallada hovli oling."));
      a.append(d.mine.length ? h('div.ko-shelf', d.mine.map((p) => h(`div.ko-item${p.wall ? '.is-wall' : ''}`, thumb(p), h('b', p.title, p.wall ? h('span.ko-tag', '🏠 devorda') : ''),
        h('div.btn-line', p.wall ? btn('Devordan olish', 'btn--ghost btn--sm', () => act(p, 'ol')) : d.home ? btn('🏠 Devorga osish', 'btn--primary btn--sm', () => act(p, 'os')) : '', btn('Kodni ochish', 'btn--ghost btn--sm', () => { code.value = p.code; code.dispatchEvent(new Event('input', { bubbles: true })); go.click(); pic.scrollIntoView({ block: 'center', behavior: 'smooth' }); }),
          btn("O'chirish", 'btn--ghost btn--sm', () => { if (window.confirm(`«${p.title}» o'chirilsinmi?`)) act(p, 'ochir'); }))))) : el('p', 'muted', "Hali rasm yo'q. Kod yozib, «Saqlash»ni bosing."));
      const kids = [a];
      if (d.others.length) { const b = card("Boshqalarning devoridagi rasmlar"); b.append(h('div.ko-shelf', d.others.map((p) => h('div.ko-item', thumb(p), h('b', p.title), h('small.muted', p.name))))); kids.push(b); }
      shelf.replaceChildren(...kids);
    }
    const c = card("Python'da rasm chizing"), help = el('dl', 'ko-help');
    HELP.forEach(([a, b]) => help.append(el('dt', '', a), el('dd', '', b)));
    c.append(el('p', 'muted', `Toshbaqa buyruqlari bilan rasm chizing va uyingiz devoriga osing.${d.pay ? ` Birinchi rasm uchun +${som(d.pay)}.` : ''}`),
      h('div.btn-line', el('span', 'muted', 'Namunalar:'), TRY.map(([t, src]) => btn(t, 'btn--ghost btn--sm', () => { code.value = src; code.dispatchEvent(new Event('input', { bubbles: true })); go.click(); }))),
      h('div.ko-two', h('div.ko-side', pic, out, print), h('div.ko-side', code, h('div.btn-line', go, save), help)));
    body.replaceChildren(c, shelf);
    gallery();
    go.click();
  }

  Object.assign(L.VIEWS, { robot, park, rasm });
})();
