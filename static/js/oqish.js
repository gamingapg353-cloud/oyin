// Mashqlar: o'qish yo'li, sinov testi, kodni qadam-baqadam ko'rish, atamalar, haftalik loyiha, savol tuzish (server: oqish.py)
(() => {
  const Oyin = window.Oyin, L = Oyin.learn;
  if (!L) return;
  const { api, el, avatarEl } = Oyin;
  const { btn, area, note, som, fail, alive, card } = L;
  L.TABS.splice(1, 0, ['yol', '🛤️', "O'qish yo'li"], ['sinov', '📝', 'Sinov testi'], ['qadam', '👣', 'Qadam-baqadam'], ['atama', '🃏', 'Atamalar'], ['loyiha', '🏗️', 'Haftalik loyiha'], ['savol', '✍️', 'Savol tuzish']);
  const post = (url, body) => api(url, { method: 'POST', body: body || {} });
  const sana = (t) => { const d = new Date(t * 1000), i = (n) => String(n).padStart(2, '0'); return `${i(d.getDate())}.${i(d.getMonth() + 1)}.${d.getFullYear()}`; };
  const p = (cls, text) => el('p', cls, text);
  const line = (...x) => { const d = el('div', 'btn-line'); d.append(...x); return d; };
  const koz = (matn, cls = '') => el('pre', `oq-kod ${cls}`, matn);
  const quloq = (b, fn) => b.addEventListener('click', async () => { b.disabled = true; try { await fn(); } catch (err) { fail(err); } finally { b.disabled = false; } });

  // Savol matni: birinchi qatordan keyingisi kod bo'lsa — alohida ko'rinadi
  function savolMatni(q) {
    const [bosh, ...kod] = String(q).split('\n'), d = el('div');
    d.append(p('quiz-q', bosh));
    if (kod.length) d.append(koz(kod.join('\n')));
    return d;
  }
  function variantlar(options, onPick, tanlov = null) {
    const box = el('div', 'quiz-opts');
    options.forEach((o, i) => {
      const b = el('button', `quiz-opt${tanlov === i ? ' is-pick' : ''}`);
      b.type = 'button';
      b.append(el('span', 'quiz-opt__l', 'ABCD'[i]), el('span', '', o));
      b.addEventListener('click', () => { box.querySelectorAll('.quiz-opt').forEach((x) => x.classList.toggle('is-pick', x === b)); onPick(i, box); });
      box.append(b);
    });
    return box;
  }

  // ------------------------------------------------------------------ O'qish yo'li
  async function yol(body, sub, mine) {
    if (sub) { await darsOyna(body, sub, mine); return; }
    const d = await api('/api/yol');
    if (!alive(mine)) return;
    const jami = d.yol.reduce((n, b) => n + b.darslar.length + 1, 0), bor = d.yol.reduce((n, b) => n + b.darslar.filter((x) => x.otdi).length + Number(b.otdi), 0);
    const bosh = card("🛤️ O'qish yo'li");
    const bar = el('progress', 'oq-bar');
    bar.max = jami; bar.value = bor;
    bosh.append(p('muted', `HTML'dan boshlab Python'gacha. Har bosqichda 4 dars va sinov (${d.savol} savoldan ${d.kerak} tasi to'g'ri). Hammasini tugatsangiz, sertifikat olasiz.`), bar, el('small', 'muted', `${bor} / ${jami} qadam`));
    if (d.cert) {
      const a = el('a', 'btn btn--primary', '🎓 Sertifikatim');
      a.href = '#certs';
      bosh.append(line(a));
    }
    body.append(bosh);
    d.yol.forEach((b, i) => {
      const c = card(`${b.emoji} ${i + 1}-bosqich: ${b.nom}`, `oq-bosqich${b.ochiq ? '' : ' is-yopiq'}${b.otdi ? ' is-otdi' : ''}`);
      c.append(p('muted', b.ochiq ? b.about : `🔒 Avval ${d.yol[i - 1].nom} sinovidan o'ting`));
      const r = el('div', 'oq-darslar');
      b.darslar.forEach((x, n) => {
        const a = el('button', `oq-dars${x.otdi ? ' is-otdi' : ''}`);
        a.type = 'button';
        a.disabled = !b.ochiq;
        a.append(el('b', '', x.otdi ? '✓' : String(n + 1)), el('span', '', x.nom));
        a.addEventListener('click', () => { window.location.hash = `#learn/yol/${x.id}`; });
        r.append(a);
      });
      const s = el('button', `oq-dars oq-dars--sinov${b.otdi ? ' is-otdi' : ''}`);
      s.type = 'button';
      s.disabled = !b.ochiq || !b.sinov;
      s.append(el('b', '', b.otdi ? '🏅' : '🎯'), el('span', '', b.otdi ? "Sinovdan o'tdingiz" : `Bosqich sinovi (+${som(d.pul.sinov)})`));
      quloq(s, async () => { const t = await post('/api/sinov', { yol: b.id }); body.replaceChildren(); testYech(body, t, mine, () => { window.location.hash = '#learn/yol'; L.VIEWS.yol(body, '', mine).catch(fail); }); });
      r.append(s);
      c.append(r);
      body.append(c);
    });
  }

  async function darsOyna(body, id, mine) {
    const d = await api(`/api/yol/${encodeURIComponent(id)}`);
    if (!alive(mine)) return;
    const { dars } = d, c = card(`${dars.mavzu}: ${dars.nom}`), j = dars.savollar.map(() => null);
    dars.bloklar.forEach((b) => {
      if (b.t) { c.append(p('oq-matn', b.t)); return; }
      c.append(koz(b.kod));
      if (b.til === 'python' && !/input\(/.test(b.kod)) c.append(line(btn("👣 Qadam-baqadam ko'rish", 'btn--ghost btn--sm', () => { misol = { til: 'py', kod: b.kod }; window.location.hash = '#learn/qadam'; })));
      if (b.til === 'js') c.append(line(btn("👣 Qadam-baqadam ko'rish", 'btn--ghost btn--sm', () => { misol = { til: 'js', kod: b.kod }; window.location.hash = '#learn/qadam'; })));
    });
    const s = card('Tekshirib ko\'ring');
    const qutilar = dars.savollar.map((q, i) => { const w = el('div', 'oq-savol'); w.append(savolMatni(`${i + 1}. ${q.q}`), variantlar(q.o, (n) => { j[i] = n; w.classList.remove('is-xato'); })); s.append(w); return w; });
    const natija = el('div');
    const ok = btn('Tekshirish', 'btn--primary');
    quloq(ok, async () => {
      if (j.includes(null)) { natija.replaceChildren(note('bad', 'Hamma savolga javob bering')); return; }
      const r = await post(`/api/yol/${id}`, { j });
      if (!alive(mine)) return;
      r.togri.forEach((x, i) => { qutilar[i].classList.toggle('is-xato', !x); qutilar[i].classList.toggle('is-togri', x); });
      natija.replaceChildren(note(r.otdi ? 'ok' : 'bad', r.otdi ? `Dars o'tildi!${r.pul ? ` +${som(r.pul)}` : ''}` : "Qizil savollarni qayta o'qib, yana urinib ko'ring"));
      if (r.otdi) natija.append(line(btn('Keyingisi', 'btn--primary', () => { window.location.hash = '#learn/yol'; })));
    });
    const ort = btn("← Yo'lga qaytish", 'btn--ghost', () => { window.location.hash = '#learn/yol'; });
    s.append(line(ok, ort), natija);
    if (d.otdi) c.append(note('ok', "Bu darsni o'tgansiz. Xohlasangiz, takrorlang."));
    body.append(c, s);
  }

  // ------------------------------------------------------------------ Sinov testi
  async function sinov(body, _sub, mine) {
    const d = await api('/api/sinov');
    if (!alive(mine)) return;
    body.replaceChildren();
    const c = card('📝 Imtihondan oldin sinov testi');
    if (d.imtihon) c.append(note('ok', `Hozir imtihon ketyapti: «${d.imtihon.nom}» (${d.imtihon.mavzu.join(', ')}). Avval shu yerda mashq qilib oling.`));
    c.append(p('muted', `Natija reytingga qo'shilmaydi, xatolaringiz esa xatolar daftariga tushadi. Har to'g'ri javob ${som(d.pul)} (bugun yana ${d.qoldi} ta pullik test).`));
    const m = new Set((d.imtihon?.mavzu || ['HTML', 'CSS']).map((x) => x.toLowerCase())), chip = el('div', 'chips');
    let n = 10;
    [['html', 'HTML'], ['css', 'CSS'], ['js', 'JS'], ['python', 'Python']].forEach(([id, nom]) => {
      const b = el('button', `chip${m.has(id) ? ' is-on' : ''}`, nom);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(m.has(id)));
      b.addEventListener('click', () => { if (m.has(id)) m.delete(id); else m.add(id); b.classList.toggle('is-on', m.has(id)); b.setAttribute('aria-pressed', String(m.has(id))); });
      chip.append(b);
    });
    const soni = el('div', 'chips');
    d.soni.forEach((x) => { const b = el('button', `chip${x === n ? ' is-on' : ''}`, `${x} ta savol`); b.type = 'button'; b.addEventListener('click', () => { n = x; soni.querySelectorAll('.chip').forEach((y) => y.classList.toggle('is-on', y === b)); }); soni.append(b); });
    const go = btn('Testni boshlash');
    quloq(go, async () => { const t = await post('/api/sinov', { mavzu: [...m], n }); if (!alive(mine)) return; body.replaceChildren(); testYech(body, t, mine, () => sinov(body, '', mine).catch(fail)); });
    c.append(el('h3', 'oq-h3', 'Mavzular'), chip, el('h3', 'oq-h3', 'Nechta savol'), soni, line(go));
    body.append(c);
    if (d.mavzu.length) {
      const k = card('Qaysi mavzu kuchsiz?');
      d.mavzu.forEach((x) => { const r = el('div', 'oq-foiz'), b = el('progress', `oq-bar${x.foiz < 60 ? ' is-past' : ''}`); b.max = 100; b.value = x.foiz; r.append(el('b', '', x.nom), b, el('span', '', `${x.foiz}%`)); k.append(r); });
      k.append(p('muted', `Eng ko'p e'tibor kerak: ${d.mavzu[0].nom}`));
      body.append(k);
    }
    if (d.tarix.length) {
      const t = card('Oxirgi testlar');
      d.tarix.forEach((x) => { const r = el('div', 'group-row'); r.append(el('span', '', sana(x.t)), el('span', '', x.tur ? `${x.tur.toUpperCase()} bosqich sinovi` : 'Sinov testi'), el('strong', '', `${x.togri} / ${x.n}`)); t.append(r); });
      body.append(t);
    }
  }

  function testYech(body, t, mine, ortga) {
    const j = t.savollar.map(() => null), oxiri = Date.now() + t.soniya * 1000;
    let i = 0, tamom = false;
    const c = card('', 'oq-test'), bosh = el('div', 'oq-test__bosh'), vaqt = el('b', 'oq-vaqt'), nuqta = el('div', 'oq-nuqta'), joy = el('div');
    bosh.append(nuqta, vaqt);
    c.append(bosh, joy);
    body.append(c);
    const tugat = async () => {
      if (tamom) return;
      tamom = true;
      clearInterval(soat);
      try { const r = await post(`/api/sinov/${t.id}`, { j }); if (alive(mine)) natija(r); } catch (err) { fail(err); ortga(); }
    };
    const soat = setInterval(() => {
      if (!c.isConnected) { clearInterval(soat); return; }
      const s = Math.max(0, Math.round((oxiri - Date.now()) / 1000));
      vaqt.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      vaqt.classList.toggle('is-kam', s < 30);
      if (!s) tugat();
    }, 250);
    const chiz = () => {
      const q = t.savollar[i];
      nuqta.replaceChildren(...t.savollar.map((_, n) => { const b = el('button', `oq-nuqta__b${n === i ? ' is-on' : ''}${j[n] !== null ? ' is-bor' : ''}`, String(n + 1)); b.type = 'button'; b.setAttribute('aria-label', `${n + 1}-savol`); b.addEventListener('click', () => { i = n; chiz(); }); return b; }));
      joy.replaceChildren(el('small', 'muted', q.kim ? `${q.topic} · savol muallifi: ${q.kim}` : q.topic), savolMatni(q.question), variantlar(q.options, (n) => { j[i] = n; nuqta.children[i].classList.add('is-bor'); }, j[i]));
      const b = [];
      if (i) b.push(btn('← Oldingi', 'btn--ghost', () => { i -= 1; chiz(); }));
      if (i < t.savollar.length - 1) b.push(btn('Keyingi →', 'btn--primary', () => { i += 1; chiz(); }));
      const bosh2 = btn('Topshirish', i === t.savollar.length - 1 ? 'btn--primary' : 'btn--ghost', () => { const q2 = j.filter((x) => x === null).length; if (!q2 || window.confirm(`${q2} ta savol javobsiz. Baribir topshirasizmi?`)) tugat(); });
      joy.append(line(...b, bosh2));
    };
    const natija = (r) => {
      body.replaceChildren();
      const foiz = Math.round((r.togri / r.n) * 100), k = card(`Natija: ${r.togri} / ${r.n}`);
      const bar = el('progress', `oq-bar${foiz < 60 ? ' is-past' : ''}`);
      bar.max = 100; bar.value = foiz;
      k.append(bar);
      if (r.otdi !== null) k.append(note(r.otdi ? 'ok' : 'bad', r.otdi ? (r.tamom ? "Tabriklaymiz! Butun yo'lni tugatdingiz, sertifikatingiz tayyor 🎓" : "Bosqichdan o'tdingiz, keyingisi ochildi!") : `O'tish uchun ${r.kerak} ta to'g'ri javob kerak. Xatolarni ko'rib, yana urinib ko'ring.`));
      if (r.pul) k.append(p('muted', `+${som(r.pul)}`));
      k.append(line(btn('Davom etish', 'btn--primary', ortga)));
      body.append(k);
      r.tahlil.forEach((q, n) => {
        const ok = q.tanlov === q.correct, w = card('', `oq-savol ${ok ? 'is-togri' : 'is-xato'}`);
        w.append(savolMatni(`${n + 1}. ${q.question}`), p('', `✔ ${q.options[q.correct]}`));
        if (!ok) w.append(p('oq-xato', q.tanlov === null ? 'Javob berilmagan' : `✘ ${q.options[q.tanlov]}`));
        if (q.explain) w.append(p('muted', `💡 ${q.explain}`));
        body.append(w);
      });
      window.scrollTo({ top: 0 });
    };
    chiz();
  }

  // ------------------------------------------------------------------ Kodni qadam-baqadam ko'rish
  let misol = null;
  const NAMUNA = {
    py: [["Yig'indi", "jami = 0\nfor son in range(1, 6):\n    jami += son\nprint('Jami:', jami)"], ['Eng kattasi', 'sonlar = [4, 9, 2, 7]\nkatta = sonlar[0]\nfor s in sonlar:\n    if s > katta:\n        katta = s\nprint(katta)'],
      ['Funksiya', 'def kvadrat(x):\n    natija = x * x\n    return natija\n\na = kvadrat(3)\nb = kvadrat(a)\nprint(a, b)'], ['Faktorial (rekursiya)', 'def f(n):\n    if n <= 1:\n        return 1\n    return n * f(n - 1)\n\nprint(f(4))'],
      ["Saralash (pufakcha)", 'a = [5, 2, 4, 1]\nfor i in range(len(a)):\n    for j in range(len(a) - 1 - i):\n        if a[j] > a[j + 1]:\n            a[j], a[j + 1] = a[j + 1], a[j]\nprint(a)']],
    js: [["Yig'indi", "let jami = 0;\nfor (let i = 1; i <= 5; i++) {\n  jami += i;\n}\nconsole.log('Jami:', jami);"], ['Massiv', "const mevalar = ['olma', 'nok'];\nmevalar.push('uzum');\nlet uzun = '';\nfor (const m of mevalar) {\n  if (m.length > uzun.length) {\n    uzun = m;\n  }\n}\nconsole.log(uzun);"],
      ['Funksiya', 'function katta(a, b) {\n  if (a > b) {\n    return a;\n  }\n  return b;\n}\nconst x = katta(3, 8);\nconsole.log(x);'], ['FizzBuzz', "for (let n = 1; n <= 6; n++) {\n  let s = '';\n  if (n % 2 === 0) s += 'Fizz';\n  if (n % 3 === 0) s += 'Buzz';\n  console.log(s || n);\n}"]],
  };
  const QADAM_MAX = 500;

  // JS: har buyruq oldiga __t(qator, o'zgaruvchilar) qo'yiladi. Himoyalangan oynadagi worker'da yuradi.
  function izJS(src) {
    const RX = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|[A-Za-z_$][\w$]*|\d[\w.]*|=>|\+\+|--|\.\.\.|[^\s]/g;
    const tok = [];
    for (const m of src.matchAll(RX)) if (!m[0].startsWith('//') && !m[0].startsWith('/*')) tok.push({ v: m[0], at: m.index, line: src.slice(0, m.index).split('\n').length, w: /^[A-Za-z_$]/.test(m[0]) });
    const names = new Set(), KW = new Set('if else for while do return break continue switch case default function class const let var new typeof instanceof in of try catch finally throw this null true false undefined async await yield delete void extends super static get set'.split(' '));
    const add = (t) => { if (t && t.w && !KW.has(t.v)) names.add(t.v); };
    tok.forEach((t, i) => {
      if (['let', 'const', 'var'].includes(t.v)) {
        let k = i + 1;
        if (tok[k] && '[{'.includes(tok[k].v)) { while (tok[k] && !']}'.includes(tok[k].v)) { add(tok[k]); k += 1; } } else {
          let d = 0;
          add(tok[k]);
          for (k += 1; tok[k] && !(d === 0 && (tok[k].v === ';' || tok[k].v === 'of' || tok[k].v === 'in' || tok[k].v === ')')) && tok[k].line - tok[i].line < 4; k += 1) {
            if ('([{'.includes(tok[k].v)) d += 1; else if (')]}'.includes(tok[k].v)) d -= 1; else if (d === 0 && tok[k].v === ',') add(tok[k + 1]); else if (d === 0 && tok[k].line > tok[k - 1].line && tok[k].w) break;
          }
        }
      }
      if (t.v === 'function') { let k = i + 1; if (tok[k] && tok[k].w) { add(tok[k]); k += 1; } for (k += 1; tok[k] && tok[k].v !== ')'; k += 1) if (tok[k - 1].v === '(' || tok[k - 1].v === ',') add(tok[k]); }
      if (t.v === '=>') { let k = i - 1; if (tok[k] && tok[k].w) add(tok[k]); else for (k -= 1; tok[k] && tok[k].v !== '('; k -= 1) if (',('.includes(tok[k - 1]?.v)) add(tok[k]); }
    });
    const vars = `{${[...names].map((n) => `${n}:()=>${n}`).join(',')}}`, joy = [], st = [];
    const NO = new Set(['else', 'catch', 'finally', 'case', 'default', 'function', 'class', 'in', 'of', 'instanceof']), STMT = new Set(['return', 'break', 'continue', 'throw', 'let', 'const', 'var', 'if', 'for', 'while', 'do', 'switch', 'try']);
    let prev = null, klass = false;
    tok.forEach((t, i) => {
      const top = st.at(-1), blok = !top || top.k === 'B', yangi = prev && t.line > prev.line;
      if (blok && !(prev && prev.v === '.') && t.v !== '}' && t.v !== '{' && t.v !== ';') {
        const bosh = !prev || prev.v === ';' || (prev.v === '{' && top?.i === i - 1) || prev.blokOxiri;
        const asi = yangi && t.w && prev && !prev.bosh && (prev.w ? !KW.has(prev.v) || ['this', 'null', 'true', 'false', 'break', 'continue', 'return'].includes(prev.v) : /^[\w'"`)\]}]/.test(prev.v) || ['++', '--'].includes(prev.v));
        if ((bosh || asi) && !NO.has(t.v) && !(t.v === 'while' && prev?.doOxiri)) joy.push([t.at, `__t(${t.line},${vars});`]);
        else if (prev && (prev.bosh || prev.v === 'else') && t.w && !NO.has(t.v) && !STMT.has(t.v)) joy.push([t.at, `__t(${t.line},${vars}),`]);
      }
      if (t.v === 'class') klass = true;
      if (t.v === '(') st.push({ k: '(', bosh: prev && ['if', 'for', 'while', 'switch', 'with'].includes(prev.v), f: prev?.v === 'for', line: t.line });
      else if (t.v === '[') st.push({ k: '[' });
      else if (t.v === '{') {
        const b = klass ? 'C' : !prev || [')', '=>', 'else', 'try', 'finally', 'do', ';'].includes(prev.v) || prev.blokOxiri || (prev.v === '{' && st.at(-1)?.k === 'B') ? (top?.sw ? 'S' : 'B') : 'O';
        st.push({ k: prev?.sw ? 'S' : b, i, do: prev?.v === 'do' });
        klass = false;
      } else if (t.v === ')') { const o = st.pop(); t.bosh = Boolean(o?.bosh); t.sw = Boolean(o?.bosh && src.slice(0, t.at).match(/switch\s*\([^()]*$/)); } else if (t.v === ']') st.pop();
      else if (t.v === '}') { const o = st.pop(); t.blokOxiri = o?.k === 'B' || o?.k === 'S' || o?.k === 'C'; t.doOxiri = Boolean(o?.do); }
      if (t.v === ';' && top?.k === '(' && top.f && !top.shart) { top.shart = true; if (tok[i + 1]?.v !== ';') joy.push([t.at + 1, `__t(${top.line},${vars}),`]); }
      if (t.v === '(' && prev?.v === 'while') joy.push([t.at + 1, `__t(${t.line},${vars}),`]);
      prev = t;
    });
    let out = src;
    joy.sort((a, b) => b[0] - a[0]).forEach(([at, s]) => { out = out.slice(0, at) + s + out.slice(at); });
    return out;
  }
  function yurJS(src) {
    return new Promise((resolve) => {
      let kod;
      try { kod = izJS(src); } catch { kod = src; }
      const T = Math.random().toString(36).slice(2);
      const worker = `const S=[],O=[];const post=self.postMessage.bind(self);
const R=(v,d=0)=>{if(typeof v==='function')return 'funksiya';if(typeof v==='string')return d||1?JSON.stringify(v).slice(0,90):v;if(v===null||typeof v!=='object')return String(v);if(d>2)return '…';if(Array.isArray(v))return '['+v.slice(0,30).map(x=>R(x,d+1)).join(', ')+']';return '{'+Object.entries(v).slice(0,20).map(([k,x])=>k+': '+R(x,d+1)).join(', ')+'}'};
const __t=(line,q)=>{const vars=[];for(const n in q){try{const v=q[n]();if(v!==undefined&&typeof v!=='function')vars.push([n,R(v)])}catch(e){}}S.push({line,vars,out:O.length});if(S.length>${QADAM_MAX})throw {juda:1}};
const log=(...a)=>{O.push(a.map(v=>typeof v==='string'?v:R(v)).join(' '))};
let err='';
const yur=(k)=>new Function('__t','console','alert',k)(__t,{log,info:log,warn:log,error:log},log);
try{try{yur(${JSON.stringify(kod)})}catch(e){if(e instanceof SyntaxError&&!S.length){new Function(${JSON.stringify(src)});err='Bu kodni qadamlab bo\\'lmadi, soddaroq yozib ko\\'ring'}else throw e}}catch(e){err=e&&e.juda?'juda':e instanceof SyntaxError?'Kod xato yozilgan: '+e.message:e instanceof ReferenceError?'«'+String(e.message).split(' ')[0]+"» degan nom yo'q":String(e&&e.message||e)}
S.push({line:0,vars:S.length?S[S.length-1].vars:[],out:O.length});post({T:${JSON.stringify(T)},S,O,err})`;
      const f = document.createElement('iframe');
      f.setAttribute('sandbox', 'allow-scripts');
      f.hidden = true;
      let timer = 0;
      const end = (r) => { clearTimeout(timer); window.removeEventListener('message', on); f.remove(); resolve(r); };
      const on = (e) => { if (e.source === f.contentWindow && e.data?.T === T) end({ qadam: e.data.S, out: e.data.O, xato: String(e.data.err || '') }); };
      window.addEventListener('message', on);
      timer = setTimeout(() => end({ qadam: [], out: [], xato: "Kod to'xtamayapti: cheksiz sikl bormi?" }), 3500);
      f.srcdoc = `<script>const w=new Worker(URL.createObjectURL(new Blob([${JSON.stringify(worker).replace(/</g, '\\u003c')}])));w.onmessage=(e)=>parent.postMessage(e.data,'*')<\/script>`;
      document.body.append(f);
    });
  }
  function yurPy(src) {
    const qadam = [], JUDA = { juda: 1 };
    let r;
    try { r = window.MiniPython.run(src, null, (q) => { if (qadam.length > QADAM_MAX) throw JUDA; qadam.push({ ...q, vars: q.vars.filter((x) => x[1] !== 'funksiya') }); }); } catch (e) { r = { error: e === JUDA ? 'juda' : String(e.message || e), out: '' }; }
    return { qadam, out: (r.out || '').split('\n').filter((x, i, a) => a.length > 1 || x), xato: r.error ? (qadam.length > QADAM_MAX ? 'juda' : r.error) : '', qator: r.line };
  }

  async function qadamKor(body, _sub, mine) {
    let til = misol?.til || 'py', taymer = 0;
    const c = card('👣 Kodni qadam-baqadam ko\'rish');
    c.append(p('muted', "Kompyuter kodni qatorma-qator qanday bajarishini va o'zgaruvchilar qanday o'zgarishini ko'ring."));
    const tillar = el('div', 'chips'), tanla = el('select', 'input'), joy = el('div', 'oq-tahrir'), koro = el('div', 'oq-qadam');
    tanla.setAttribute('aria-label', 'Tayyor misol');
    let ed = null;
    const yoz = (kod) => { ed = area(kod, til === 'py' ? 'python' : 'js', 'Kodingizni yozing'); ed.rows = 9; joy.replaceChildren(ed); };
    const almash = (t, kod) => {
      til = t;
      [...tillar.children].forEach((b) => b.classList.toggle('is-on', b.dataset.t === t));
      tanla.replaceChildren(new Option('Tayyor misol tanlang', ''), ...NAMUNA[t].map(([n], i) => new Option(n, String(i))));
      yoz(kod ?? NAMUNA[t][0][1]);
      koro.replaceChildren();
    };
    [['py', 'Python'], ['js', 'JavaScript']].forEach(([t, n]) => { const b = el('button', 'chip', n); b.type = 'button'; b.dataset.t = t; b.addEventListener('click', () => almash(t)); tillar.append(b); });
    tanla.addEventListener('change', () => { if (tanla.value) { yoz(NAMUNA[til][Number(tanla.value)][1]); koro.replaceChildren(); } });
    const go = btn('👣 Boshlash');
    quloq(go, async () => {
      const src = ed.value.replace(/\s+$/, '');
      if (!src.trim()) return;
      const r = til === 'py' ? yurPy(src) : await yurJS(src);
      if (alive(mine)) kor(src, r);
    });
    c.append(tillar, tanla, joy, line(go));
    body.append(c, koro);
    almash(til, misol?.kod);
    misol = null;
    L.onLeave(() => clearInterval(taymer));

    function kor(src, r) {
      clearInterval(taymer);
      const q = r.qadam.filter((x, i, a) => !i || JSON.stringify([x.line, x.vars, x.out]) !== JSON.stringify([a[i - 1].line, a[i - 1].vars, a[i - 1].out]));
      let i = 0;
      const k = card(''), xato = r.xato === 'juda' ? `Kod ${QADAM_MAX} qadamdan oshdi, faqat boshi ko'rsatilyapti` : r.xato;
      koro.replaceChildren(k);
      if (!q.length) { k.append(note('bad', xato || "Bajariladigan qator yo'q")); return; }
      const kodQ = el('ol', 'oq-qator'), rows = src.split('\n').map((s) => { const li = el('li', '', s || ' '); kodQ.append(li); return li; });
      const vars = el('div', 'oq-vars'), out = koz('', 'oq-out'), izoh = p('oq-izoh', ''), sur = el('input', 'oq-sur');
      sur.type = 'range'; sur.min = 0; sur.max = q.length - 1; sur.value = 0; sur.setAttribute('aria-label', 'Qadam');
      const qoy = (n) => {
        i = Math.max(0, Math.min(q.length - 1, n));
        const s = q[i], keyin = q[i + 1], oldin = new Map(q[i - 1]?.vars || []);
        sur.value = i;
        rows.forEach((li, n2) => li.classList.toggle('is-on', n2 + 1 === s.line));
        if (s.line) { const li = rows[s.line - 1]; kodQ.scrollTo({ top: li.offsetTop - kodQ.clientHeight / 2 }); }
        vars.replaceChildren(...(s.vars.length ? s.vars.map(([n2, v]) => { const d = el('div', `oq-var${oldin.get(n2) !== v ? ' is-yangi' : ''}`); d.append(el('b', '', n2), el('code', '', v)); return d; }) : [p('muted', "Hali o'zgaruvchi yo'q")]));
        out.textContent = r.out.slice(0, s.out).join('\n') || ' ';
        const farq = [];
        if (keyin) { const h = new Map(s.vars); keyin.vars.forEach(([n2, v]) => { if (h.get(n2) !== v) farq.push(h.has(n2) ? `${n2}: ${h.get(n2)} → ${v}` : `${n2} = ${v} paydo bo'ladi`); }); if (keyin.out > s.out) farq.push(`ekranga «${r.out.slice(s.out, keyin.out).join(' / ')}» chiqadi`); }
        izoh.textContent = !s.line ? (xato ? `To'xtadi: ${xato}` : '✅ Kod tugadi') : `${i + 1}-qadam, ${s.line}-qator${s.fn ? ` (${s.fn} ichida)` : ''}. ${farq.length ? `Shundan keyin ${farq.join(', ')}` : 'Bu qator hech narsani o\'zgartirmaydi, faqat tekshiradi'}`;
        izoh.classList.toggle('oq-xato', !s.line && Boolean(xato));
      };
      const toxta = () => { clearInterval(taymer); taymer = 0; play.textContent = "▶ O'zi yursin"; };
      const play = btn("▶ O'zi yursin", 'btn--primary', () => {
        if (taymer) { toxta(); return; }
        if (i >= q.length - 1) qoy(0);
        play.textContent = "⏸ To'xtatish";
        taymer = setInterval(() => { if (!k.isConnected || i >= q.length - 1) { toxta(); return; } qoy(i + 1); }, 900);
      });
      const yur = (n) => () => { toxta(); qoy(n()); };
      sur.addEventListener('input', () => { toxta(); qoy(Number(sur.value)); });
      if (xato) k.append(note('bad', xato));
      const ikki = el('div', 'oq-ikki'), ong = el('div', 'oq-ong');
      ong.append(el('h3', 'oq-h3', "O'zgaruvchilar"), vars, el('h3', 'oq-h3', 'Ekran'), out);
      ikki.append(kodQ, ong);
      k.append(ikki, izoh, sur, line(btn('⏮', 'btn--ghost', yur(() => 0)), btn('← Orqaga', 'btn--ghost', yur(() => i - 1)), btn('Keyingi →', 'btn--ghost', yur(() => i + 1)), play));
      qoy(0);
      k.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  // ------------------------------------------------------------------ Atamalar
  async function atama(body, sub, mine) {
    const d = await api('/api/atama');
    if (!alive(mine)) return;
    body.replaceChildren();
    const m = d.mavzular.find((x) => x.id === sub);
    if (!m) {
      const c = card('🃏 Atamalar kartochkasi');
      c.append(p('muted', `Atamani o'qing, ma'nosini eslang, keyin kartani ag'daring. Bilganingiz kamroq, bilmaganingiz tezroq qaytadi. Har bilgan karta ${som(d.pul)} (bugun yana ${d.qoldi} ta).`));
      const r = el('div', 'oq-darslar');
      d.mavzular.forEach((x) => {
        const b = el('button', 'oq-dars'), bar = el('progress', 'oq-bar');
        b.type = 'button';
        bar.max = x.jami; bar.value = x.yod;
        b.append(el('b', '', String(x.navbat.length)), el('span', '', `${x.nom}: ${x.yod}/${x.jami} yod`), bar);
        b.addEventListener('click', () => { window.location.hash = `#learn/atama/${x.id}`; });
        r.append(b);
      });
      c.append(r);
      body.append(c);
      return;
    }
    const nav = [...m.navbat], jami = nav.length;
    let bilgan = 0, pul = 0;
    const c = card(`🃏 ${m.nom}`), joy = el('div');
    c.append(joy);
    body.append(c);
    const chiz = () => {
      if (!nav.length) {
        joy.replaceChildren(note('ok', jami ? `Bugungi kartalar tugadi: ${bilgan} tasini bildingiz${pul ? `, +${som(pul)}` : ''}` : "Hozircha hammasi yod. Ertaga yana kiring!"), line(btn('Boshqa mavzu', 'btn--primary', () => { window.location.hash = '#learn/atama'; })));
        return;
      }
      const k = nav[0], karta = el('button', 'oq-karta');
      karta.type = 'button';
      karta.append(el('span', 'oq-karta__old', k.old), el('span', 'oq-karta__orqa', k.orqa));
      const javob = (bildi) => async () => {
        nav.shift();
        if (!bildi) nav.push(k);
        try { const r = await post('/api/atama', { k: k.k, bildi }); pul += r.pul; if (bildi) bilgan += 1; } catch (err) { fail(err); }
        if (alive(mine)) chiz();
      };
      const tugma = line(btn('😕 Bilmadim', 'btn--ghost', javob(false)), btn('😎 Bildim', 'btn--primary', javob(true)));
      tugma.hidden = true;
      karta.addEventListener('click', () => { karta.classList.add('is-orqa'); tugma.hidden = false; });
      joy.replaceChildren(el('small', 'muted', `${nav.length} ta qoldi${k.yangi ? ' · yangi' : ''}`), karta, p('muted', "Kartani bosing, ma'nosi ochiladi"), tugma);
    };
    chiz();
  }

  // ------------------------------------------------------------------ Haftalik loyiha
  function rasm(html, css) {
    const f = el('iframe', 'code-preview');
    f.setAttribute('sandbox', '');
    f.title = 'Natija';
    f.srcdoc = `<!doctype html><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;margin:12px}${(css || '').replace(/<\/style/gi, '')}</style>${html || ''}`;
    return f;
  }
  async function loyiha(body, _sub, mine, d = null) {
    d = d || await api('/api/loyiha');
    if (!alive(mine)) return;
    const eski = body.querySelectorAll('.oq-loyiha textarea'), yozgan = eski.length ? [eski[0].value, eski[1].value] : null;
    body.replaceChildren();
    const kun = Math.floor(d.qoldi / 86400), c = card(`${d.emoji} Bu hafta: ${d.nom}`, 'oq-loyiha');
    c.append(p('', d.text), p('muted', `${kun ? `${kun} kun` : `${Math.ceil(d.qoldi / 3600)} soat`} qoldi. Topshirsangiz ${som(d.pul)}, eng ko'p yulduz olgan uchtasi: ${d.yutuq.map(som).join(', ')}.`));
    const ul = el('ul', 'oq-talab');
    d.talab.forEach((t) => ul.append(el('li', '', t)));
    const kalit = 'oq-loyiha';
    let saqla = {};
    try { saqla = JSON.parse(localStorage.getItem(kalit)) || {}; } catch { /* bo'sh */ }
    const bosh = yozgan || (d.men ? [d.men.html, d.men.css] : saqla.nom === d.nom ? [saqla.html, saqla.css] : ['', '']);
    const html = area(bosh[0], 'html', '<h1>...</h1>'), css = area(bosh[1], 'css', 'body { ... }'), koz2 = el('div'), natija = el('div');
    const chiz = () => { koz2.replaceChildren(rasm(html.value, css.value)); try { localStorage.setItem(kalit, JSON.stringify({ nom: d.nom, html: html.value, css: css.value })); } catch { /* joy yo'q */ } };
    let t = 0;
    [html, css].forEach((x) => { x.rows = 10; x.addEventListener('input', () => { clearTimeout(t); t = setTimeout(chiz, 400); }); });
    const go = btn(d.men ? 'Yangilash' : 'Tekshirish va topshirish');
    quloq(go, async () => {
      const r = await post('/api/loyiha', { html: html.value, css: css.value });
      if (!alive(mine)) return;
      [...ul.children].forEach((li) => { li.className = r.ok || !r.kam.includes(li.textContent) ? 'is-togri' : 'is-xato'; });
      if (!r.ok) { natija.replaceChildren(note('bad', 'Hali tayyor emas: qizil talablarni bajaring')); return; }
      await loyiha(body, '', mine);
      if (alive(mine)) body.firstChild.append(note('ok', `Topshirildi!${r.pul ? ` +${som(r.pul)}` : ''} Endi sinfdoshlaringiz yulduz qo'yadi.`));
    });
    const ikki = el('div', 'oq-ikki');
    ikki.append(html, css);
    c.append(ul, ikki, koz2, line(go), natija);
    body.append(c);
    if (bosh[0] || bosh[1]) chiz();
    const royxat = (sarlavha, ishlar, ochiq) => {
      const g = card(sarlavha);
      ishlar.forEach((x, i) => {
        const r = el('div', 'group-row');
        r.append(el('b', '', String(i + 1)), avatarEl(x.name, x.avatar, 'avatar avatar--sm'), el('span', '', x.men ? `${x.name} (siz)` : x.name), btn("Ko'rish", 'btn--ghost btn--sm', () => ishKor(x, body, mine, d.staff)));
        const y = btn(`${x.yulduz ? '⭐' : '☆'} ${x.n}`, `btn--sm ${x.yulduz ? 'btn--primary' : 'btn--ghost'}`);
        y.disabled = x.men || !ochiq;
        y.setAttribute('aria-label', `Yulduz: ${x.n}`);
        quloq(y, async () => { const n = await post(`/api/loyiha/${x.id}`, { yulduz: !x.yulduz }); if (alive(mine)) await loyiha(body, '', mine, n); });
        r.append(y);
        g.append(r);
      });
      if (!ishlar.length) g.append(p('muted', "Hali hech kim topshirmadi. Birinchi bo'ling!"));
      body.append(g);
    };
    royxat("Sinfdoshlar ishi", d.ishlar, true);
    if (d.otgan.ishlar.length) royxat(`🏆 O'tgan hafta g'oliblari: ${d.otgan.nom}`, d.otgan.ishlar, false);
  }
  async function ishKor(x, body, mine, staff) {
    try {
      const d = await api(`/api/loyiha/${x.id}`), dlg = el('dialog', 'dialog oq-oyna'), box = el('div', 'dialog__box');
      const b = [btn('Yopish', 'btn--primary', () => dlg.close())];
      if (staff || x.men) { const o = btn("O'chirish", 'btn--ghost'); quloq(o, async () => { if (!window.confirm("Bu ish o'chirilsinmi?")) return; const n = await post(`/api/loyiha/${x.id}`, { ochir: true }); dlg.close(); if (alive(mine)) await loyiha(body, '', mine, n); }); b.push(o); }
      const kod = el('details');
      kod.append(el('summary', '', 'Kodini ko\'rish'), koz(`${d.html}\n\n/* CSS */\n${d.css}`));
      box.append(el('h2', '', d.nom), el('small', 'muted', d.name), rasm(d.html, d.css), kod, line(...b));
      dlg.append(box);
      document.body.append(dlg);
      dlg.addEventListener('close', () => dlg.remove());
      dlg.showModal();
    } catch (err) { fail(err); }
  }

  // ------------------------------------------------------------------ Savol tuzish
  async function savol(body, _sub, mine, d = null) {
    d = d || await api('/api/savollar');
    if (!alive(mine)) return;
    body.replaceChildren();
    const amal = (id, x) => async () => { const n = await post(`/api/savollar/${id}`, x()); if (alive(mine)) await savol(body, '', mine, n); };
    const korinish = (q) => { const w = el('div', 'oq-savol'); w.append(el('small', 'muted', `${q.topic} · ${q.kim}`), p('quiz-q', q.question)); const u = el('ul', 'oq-var-list'); q.options.forEach((o, i) => u.append(el('li', i === q.correct ? 'is-togri' : '', o))); w.append(u, p('muted', `💡 ${q.explain}`)); return w; };
    if (d.staff) {
      const k = card(`Tekshirishni kutayotgan savollar: ${d.navbat.length}`);
      d.navbat.forEach((q) => {
        const w = korinish(q), s = el('input', 'input'), ok = btn('✅ Tasdiqlash', 'btn--primary btn--sm'), yoq = btn('Qaytarish', 'btn--ghost btn--sm');
        s.placeholder = 'Qaytarsangiz, sababini yozing';
        s.setAttribute('aria-label', 'Qaytarish sababi');
        quloq(ok, amal(q.id, () => ({ ok: true })));
        quloq(yoq, amal(q.id, () => ({ ok: false, sabab: s.value })));
        w.append(s, line(ok, yoq));
        k.append(w);
      });
      if (!d.navbat.length) k.append(p('muted', "Yangi savol yo'q."));
      body.append(k);
    }
    const c = card("✍️ O'zingiz savol tuzing");
    c.append(p('muted', `Ustoz tasdiqlasa, savolingiz hammaning sinov testiga tushadi va sizga ${som(d.pul)} beriladi. Hozir ${d.jami} ta o'quvchi savoli bor.`));
    const f = el('form', 'oq-forma'), top = el('select', 'input'), q = el('textarea', 'input'), iz = el('input', 'input'), o = [0, 1, 2, 3].map((i) => { const r = el('label', 'oq-variant'), rad = el('input'), t = el('input', 'input'); rad.type = 'radio'; rad.name = 'oq-togri'; rad.value = i; rad.setAttribute('aria-label', `${'ABCD'[i]} to'g'ri javob`); t.placeholder = `${'ABCD'[i]} variant`; t.maxLength = 120; r.append(rad, t); return { r, rad, t }; });
    d.topics.forEach((t) => top.append(new Option(t, t)));
    top.setAttribute('aria-label', 'Mavzu');
    q.rows = 2; q.maxLength = 300; q.placeholder = 'Savol matni';
    iz.maxLength = 300; iz.placeholder = "Nega shu javob to'g'ri?";
    const go = btn('Ustozga yuborish');
    go.type = 'submit';
    f.append(top, q, p('muted', "4 ta variant yozing va to'g'risini belgilang:"), ...o.map((x) => x.r), iz, line(go));
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      go.disabled = true;
      try {
        const n = await post('/api/savollar', { topic: top.value, question: q.value, options: o.map((x) => x.t.value), correct: o.findIndex((x) => x.rad.checked), explain: iz.value });
        if (alive(mine)) { await savol(body, '', mine, n); body.prepend(note('ok', d.staff ? "Savol qo'shildi" : 'Yuborildi. Ustoz tekshirgach xabar keladi.')); }
      } catch (err) { fail(err); } finally { go.disabled = false; }
    });
    c.append(f);
    body.append(c);
    if (d.meniki.length) {
      const k = card('Mening savollarim');
      d.meniki.forEach((x) => { const w = korinish(x), y = btn("O'chirish", 'btn--ghost btn--sm'); quloq(y, async () => { if (window.confirm("Savol o'chirilsinmi?")) await amal(x.id, () => ({ ochir: true }))(); }); w.prepend(el('strong', '', ['⏳ Kutilyapti', '✅ Testda', `↩️ Qaytdi${x.sabab ? `: ${x.sabab}` : ''}`][x.holat])); w.append(line(y)); k.append(w); });
      body.append(k);
    }
    if (d.top.length) {
      const k = card("Eng ko'p savol tuzganlar");
      d.top.forEach((x) => { const r = el('div', 'group-row'); r.append(avatarEl(x.name, x.avatar, 'avatar avatar--sm'), el('span', '', x.name), el('strong', '', `${x.n} ta`)); k.append(r); });
      body.append(k);
    }
  }

  Object.assign(L.VIEWS, { yol, sinov, qadam: qadamKor, atama, loyiha, savol });
  Oyin.oqishSinov = { izJS, yurJS, yurPy }; // sinov skriptlari uchun
})();
