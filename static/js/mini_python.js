// Kichik Python: kod brauzerning o'zida o'qiladi va bajariladi (hech narsa yuklanmaydi). Toshbaqa (turtle) bilan rasm chizish uchun.
// MiniPython.run(kod) -> { ops, out } yoki { error, line }. Bor narsalar: o'zgaruvchi, if/elif/else, for, while, def, ro'yxat, lug'at, print, random, math, turtle.
window.MiniPython = (() => {
  class PyError extends Error { constructor(msg, line) { super(msg); this.line = line; } }
  const KEY = new Set(['if', 'elif', 'else', 'for', 'while', 'def', 'return', 'break', 'continue', 'pass', 'import', 'from', 'as', 'global', 'in', 'not', 'and', 'or', 'is', 'True', 'False', 'None', 'lambda']);
  const OPS = ['**=', '//=', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '**', '//', '->', '+', '-', '*', '/', '%', '<', '>', '=', '(', ')', '[', ']', '{', '}', ',', ':', '.', ';'];

  function tokens(src) {
    const out = [], stack = [0], rows = src.replace(/\r/g, '').replace(/\t/g, '    ').split('\n');
    let depth = 0;
    rows.forEach((row, r) => {
      const line = r + 1;
      let i = 0;
      if (!depth) {
        const w = /^ */.exec(row)[0].length;
        if (!row.trim() || row.trim()[0] === '#') return;
        if (w > stack.at(-1)) { stack.push(w); out.push({ t: 'in', line }); }
        while (w < stack.at(-1)) { stack.pop(); out.push({ t: 'out', line }); }
        if (w !== stack.at(-1)) throw new PyError("Qator boshidagi bo'sh joylar mos emas", line);
        i = w;
      }
      while (i < row.length) {
        const rest = row.slice(i), c = row[i];
        let m;
        if (c === ' ') { i += 1; continue; }
        if (c === '#') break;
        if ((m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(rest))) { out.push({ t: 'num', v: Number(m[0]), line }); i += m[0].length; continue; }
        if ((m = /^([fF]?)(["'])((?:\\.|(?!\2).)*)\2/.exec(rest))) {
          const v = m[3].replace(/\\(.)/g, (_, x) => ({ n: '\n', t: '\t' }[x] ?? x));
          out.push({ t: 'str', v, f: Boolean(m[1]), line }); i += m[0].length; continue;
        }
        if (c === '"' || c === "'") throw new PyError("Qo'shtirnoq yopilmagan", line);
        if ((m = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(rest))) { out.push({ t: KEY.has(m[0]) ? 'key' : 'name', v: m[0], line }); i += m[0].length; continue; }
        const op = OPS.find((o) => rest.startsWith(o));
        if (!op) throw new PyError(`«${c}» belgisi tushunarsiz`, line);
        if ('([{'.includes(op)) depth += 1;
        if (')]}'.includes(op)) depth -= 1;
        out.push({ t: 'op', v: op, line }); i += op.length;
      }
      if (!depth) out.push({ t: 'nl', line });
    });
    while (stack.length > 1) { stack.pop(); out.push({ t: 'out', line: rows.length }); }
    if (depth > 0) throw new PyError('Qavs yopilmagan', rows.length);
    out.push({ t: 'end', line: rows.length });
    return out;
  }

  function parse(src) {
    const T = tokens(src);
    let p = 0;
    const cur = () => T[p], is = (v) => (cur().t === 'op' || cur().t === 'key') && cur().v === v;
    const eat = (v) => { if (!is(v)) return false; p += 1; return true; };
    const need = (v, why) => { if (!eat(v)) throw new PyError(why || `Bu yerda «${v}» bo'lishi kerak`, cur().line); };
    const name = () => { if (cur().t !== 'name') throw new PyError('Bu yerda nom kerak', cur().line); return T[p++].v; };

    function block() {
      need(':', "Qator oxirida ikki nuqta (:) yo'q");
      if (cur().t !== 'nl') return simple();
      p += 1;
      if (cur().t !== 'in') throw new PyError("Ichkaridagi qatorlar oldiga 4 ta bo'sh joy qo'ying", cur().line);
      p += 1;
      const out = [];
      while (cur().t !== 'out' && cur().t !== 'end') out.push(...stmt());
      if (cur().t === 'out') p += 1;
      return out;
    }
    function simple() {
      const out = [];
      do { if (cur().t === 'nl') break; out.push(small()); } while (eat(';'));
      if (cur().t !== 'nl' && cur().t !== 'end') throw new PyError('Qatorda ortiqcha narsa bor', cur().line);
      if (cur().t === 'nl') p += 1;
      return out;
    }
    function stmt() {
      const line = cur().line;
      if (cur().t === 'in') throw new PyError("Bu qator oldida ortiqcha bo'sh joy bor", line);
      if (eat('if')) {
        const arms = [[expr(), block()]];
        while (eat('elif')) arms.push([expr(), block()]);
        return [{ k: 'if', arms, other: eat('else') ? block() : null, line }];
      }
      if (eat('while')) return [{ k: 'while', test: expr(), body: block(), line }];
      if (eat('for')) { const to = targets(); need('in'); return [{ k: 'for', to, over: list(), body: block(), line }]; }
      if (eat('def')) { const n = name(), args = params(')'); return [{ k: 'def', n, args, body: block(), line }]; }
      return simple();
    }
    function params(end) {
      if (end === ')') need('(');
      const args = [];
      while (!is(end)) { const n = name(); args.push([n, eat('=') ? expr() : null]); if (!eat(',')) break; }
      need(end);
      return args;
    }
    function targets() { const a = [primary()]; while (eat(',')) if (!is('in')) a.push(primary()); return a.length > 1 ? { k: 'tuple', a, line: a[0].line } : a[0]; }
    function small() {
      const line = cur().line;
      if (eat('pass')) return { k: 'pass', line };
      if (eat('break')) return { k: 'break', line };
      if (eat('continue')) return { k: 'continue', line };
      if (eat('return')) return { k: 'return', e: cur().t === 'nl' || is(';') ? null : list(), line };
      if (eat('global')) { const a = [name()]; while (eat(',')) a.push(name()); return { k: 'global', a, line }; }
      if (eat('import')) { const m = name(), as = eat('as') ? name() : m; return { k: 'import', m, as, line }; }
      if (eat('from')) { const m = name(); need('import'); if (eat('*')) return { k: 'from', m, a: null, line }; const a = []; do { const n = name(); a.push([n, eat('as') ? name() : n]); } while (eat(',')); return { k: 'from', m, a, line }; }
      const e = list();
      if (cur().t === 'op' && /^(\+|-|\*|\/|%|\/\/|\*\*)=$/.test(cur().v)) { const op = T[p++].v.slice(0, -1); return { k: 'aug', to: e, op, e: list(), line }; }
      if (is('=')) { const to = [e]; let v = e; while (eat('=')) { v = list(); to.push(v); } to.pop(); return { k: 'set', to, e: v, line }; }
      return { k: 'expr', e, line };
    }
    function list() { const line = cur().line, a = [expr()]; let many = false; while (eat(',')) { many = true; if (cur().t === 'nl' || is('=') || is(')') || is(':')) break; a.push(expr()); } return many ? { k: 'tuple', a, line } : a[0]; }
    function expr() {
      if (is('lambda')) { const line = cur().line; p += 1; const args = params(':'); return { k: 'lambda', args, e: expr(), line }; }
      const a = or();
      if (is('if')) { const line = cur().line; p += 1; const test = or(); need('else'); return { k: 'cond', test, a, b: expr(), line }; }
      return a;
    }
    function or() { let a = and(); while (is('or')) { const line = T[p++].line; a = { k: 'or', a, b: and(), line }; } return a; }
    function and() { let a = not(); while (is('and')) { const line = T[p++].line; a = { k: 'and', a, b: not(), line }; } return a; }
    function not() { if (is('not')) { const line = T[p++].line; return { k: 'not', a: not(), line }; } return compare(); }
    function compare() {
      const a = sum(), rest = [], line = cur().line;
      for (;;) {
        let op = null;
        if (cur().t === 'op' && ['==', '!=', '<', '>', '<=', '>='].includes(cur().v)) op = T[p++].v;
        else if (eat('in')) op = 'in';
        else if (is('not') && T[p + 1].v === 'in') { p += 2; op = 'not in'; } else if (eat('is')) op = eat('not') ? '!=' : '==';
        if (!op) break;
        rest.push([op, sum()]);
      }
      return rest.length ? { k: 'cmp', a, rest, line } : a;
    }
    const level = (ops, next) => () => { let a = next(); while (cur().t === 'op' && ops.includes(cur().v)) { const { v: op, line } = T[p++]; a = { k: 'bin', op, a, b: next(), line }; } return a; };
    function unary() { if (is('-') || is('+')) { const { v, line } = T[p++]; return { k: 'neg', op: v, a: unary(), line }; } return power(); }
    const mul = level(['*', '/', '//', '%'], () => unary()), sum = level(['+', '-'], mul);
    function power() { const a = primary(); if (is('**')) { const line = T[p++].line; return { k: 'bin', op: '**', a, b: unary(), line }; } return a; }
    function primary() {
      let a = atom();
      for (;;) {
        const line = cur().line;
        if (eat('(')) {
          const args = [], kw = [];
          while (!is(')')) { if (cur().t === 'name' && T[p + 1].v === '=' && T[p + 1].t === 'op') { const n = name(); p += 1; kw.push([n, expr()]); } else args.push(expr()); if (!eat(',')) break; }
          need(')', 'Qavs yopilmagan yoki vergul tushib qolgan');
          a = { k: 'call', f: a, args, kw, line };
        } else if (eat('[')) {
          let from = null, to = null, slice = false;
          if (!is(':')) from = expr();
          if (eat(':')) { slice = true; if (!is(']')) to = expr(); }
          need(']');
          a = slice ? { k: 'slice', a, from, to, line } : { k: 'index', a, i: from, line };
        } else if (eat('.')) a = { k: 'attr', a, n: name(), line };
        else return a;
      }
    }
    function atom() {
      const t = cur(), { line } = t;
      if (t.t === 'num') { p += 1; return { k: 'val', v: t.v, line }; }
      if (t.t === 'str') {
        let v = null;
        while (cur().t === 'str') { const s = T[p++]; const part = s.f ? fstring(s) : { k: 'val', v: s.v, line }; v = v ? { k: 'bin', op: '+', a: v, b: part, line } : part; }
        return v;
      }
      if (t.t === 'name') { p += 1; return { k: 'name', n: t.v, line }; }
      if (eat('True')) return { k: 'val', v: true, line };
      if (eat('False')) return { k: 'val', v: false, line };
      if (eat('None')) return { k: 'val', v: null, line };
      if (eat('(')) { if (eat(')')) return { k: 'tuple', a: [], line }; const e = list(); need(')', 'Qavs yopilmagan'); return e; }
      if (eat('[')) {
        const a = [];
        if (!is(']')) {
          a.push(expr());
          if (eat('for')) { const to = targets(); need('in'); const over = or(), test = eat('if') ? or() : null; need(']'); return { k: 'comp', e: a[0], to, over, test, line }; }
          while (eat(',')) { if (is(']')) break; a.push(expr()); }
        }
        need(']', 'Kvadrat qavs yopilmagan');
        return { k: 'list', a, line };
      }
      if (eat('{')) { const a = []; while (!is('}')) { const key = expr(); need(':'); a.push([key, expr()]); if (!eat(',')) break; } need('}'); return { k: 'dict', a, line }; }
      throw new PyError(t.t === 'nl' || t.t === 'end' ? 'Qator tugallanmagan' : `«${t.v ?? ''}» bu yerda bo'lishi mumkin emas`, line);
    }
    function fstring(s) {
      let out = { k: 'val', v: '', line: s.line };
      s.v.split(/(\{[^{}]*\})/).forEach((x) => {
        if (!x) return;
        const e = x[0] === '{' ? { k: 'text', e: parse(x.slice(1, -1).split(':')[0])[0].e, line: s.line } : { k: 'val', v: x, line: s.line };
        out = { k: 'bin', op: '+', a: out, b: e, line: s.line };
      });
      return out;
    }
    const body = [];
    while (cur().t !== 'end') body.push(...stmt());
    return body;
  }

  // ------------------------------------------------------------------ Toshbaqa
  const RAD = Math.PI / 180;
  function turtleKit(ops, line, api) {
    let points = 0;
    const add = (it, n) => { points += n; if (ops.items.length > 2900 || points > 14000) throw new PyError("Rasm juda katta bo'lib ketdi — sikllarni kamaytiring", line()); ops.items.push(it); };
    const color = (c) => { const s = String(Array.isArray(c) ? `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v <= 1 && c.every((q) => q <= 1) ? v * 255 : v))).toString(16).padStart(2, '0')).join('')}` : c).toLowerCase().replace(/\s/g, ''); if (!/^(#[0-9a-f]{3,8}|[a-z]{3,24})$/.test(s) || (typeof CSS !== 'undefined' && !CSS.supports('color', s))) throw new PyError(`«${c}» degan rang yo'q. Masalan: 'red', 'gold', '#ff8800'`, line()); return s; };
    const num = (v) => { if (typeof v !== 'number' || !Number.isFinite(v)) throw new PyError('Bu yerda son kerak', line()); return v; };
    const r1 = (v) => Math.round(v * 10) / 10;
    function make() {
      const s = { x: 0, y: 0, h: 0, down: true, w: 2, c: '#111111', f: '#111111', fill: null, path: null };
      const cut = () => { s.path = null; };
      const go = (x, y) => {
        x = Math.max(-1900, Math.min(1900, x)); y = Math.max(-1900, Math.min(1900, y));
        if (s.down) {
          if (!s.path || s.path[3].length > 400) { s.path = ['l', s.c, s.w, [r1(s.x), r1(s.y)]]; add(s.path, 1); }
          s.path[3].push(r1(x), r1(y)); points += 1; if (points > 14000) add(null, 1);
        }
        s.x = x; s.y = y;
        if (s.fill) s.fill.push(r1(x), r1(y));
      };
      const T = {
        forward: (d) => go(s.x + Math.cos(s.h * RAD) * num(d), s.y + Math.sin(s.h * RAD) * d),
        backward: (d) => T.forward(-num(d)), left: (a) => { s.h += num(a); }, right: (a) => { s.h -= num(a); },
        penup: () => { s.down = false; cut(); }, pendown: () => { s.down = true; cut(); },
        goto: (x, y) => { if (Array.isArray(x)) [x, y] = x; go(num(x), num(y)); }, setx: (x) => go(num(x), s.y), sety: (y) => go(s.x, num(y)),
        setheading: (a) => { s.h = num(a); }, home: () => { go(0, 0); s.h = 0; },
        circle: (r, ext = 360) => {
          num(r); num(ext);
          const n = Math.max(6, Math.min(72, Math.ceil(Math.abs(ext) / 360 * (12 + Math.abs(r) / 4)))), a = ext / n * Math.sign(r || 1), step = 2 * Math.abs(r) * Math.sin(Math.abs(ext / n) / 2 * RAD);
          for (let i = 0; i < n; i += 1) { s.h += a / 2; T.forward(step); s.h += a / 2; }
        },
        dot: (d = 6, c = null) => { if (typeof d === 'string') { c = d; d = 6; } add(['d', color(c ?? s.c), r1(Math.min(600, num(d) / 2)), r1(s.x), r1(s.y)], 1); cut(); },
        pensize: (w) => { if (w === undefined) return s.w; s.w = Math.max(0.5, Math.min(200, num(w))); cut(); return null; },
        pencolor: (...c) => { if (!c.length) return s.c; s.c = color(c.length === 3 ? c : c[0]); cut(); return null; },
        fillcolor: (...c) => { if (!c.length) return s.f; s.f = color(c.length === 3 ? c : c[0]); return null; },
        color: (...c) => { if (!c.length) return [s.c, s.f]; if (c.length === 2) { s.c = color(c[0]); s.f = color(c[1]); } else s.c = s.f = color(c.length === 3 ? c : c[0]); cut(); return null; },
        begin_fill: () => { s.fill = [r1(s.x), r1(s.y)]; s.at = ops.items.length; cut(); },
        end_fill: () => { if (s.fill && s.fill.length >= 6) { add(['f', s.f, s.fill], 4); ops.items.splice(s.at, 0, ops.items.pop()); } s.fill = null; cut(); },
        bgcolor: (...c) => { ops.bg = color(c.length === 3 ? c : c[0]); }, xcor: () => s.x, ycor: () => s.y, heading: () => ((s.h % 360) + 360) % 360, position: () => [s.x, s.y],
        distance: (x, y) => { if (Array.isArray(x)) [x, y] = x; return Math.hypot(x - s.x, y - s.y); }, towards: (x, y) => { if (Array.isArray(x)) [x, y] = x; return Math.atan2(y - s.y, x - s.x) / RAD; },
        isdown: () => s.down, clear: () => { ops.items.length = 0; cut(); }, reset: () => { ops.items.length = 0; Object.assign(s, { x: 0, y: 0, h: 0, down: true, w: 2, c: '#111111', f: '#111111', fill: null, path: null }); },
        write: () => { throw new PyError("write() bu yerda yo'q — faqat chizish mumkin", line()); },
      };
      const same = { fd: 'forward', oldinga: 'forward', bk: 'backward', back: 'backward', orqaga: 'backward', lt: 'left', chap: 'left', chapga: 'left', rt: 'right', ong: 'right', ongga: 'right', pu: 'penup', up: 'penup', qalam_kotar: 'penup', pd: 'pendown', down: 'pendown', qalam_tushir: 'pendown', setpos: 'goto', setposition: 'goto', borish: 'goto', seth: 'setheading', doira: 'circle', nuqta: 'dot', width: 'pensize', qalinlik: 'pensize', rang: 'color', toldir: 'begin_fill', toldir_tugat: 'end_fill', fon: 'bgcolor', pos: 'position' };
      for (const [a, b] of Object.entries(same)) T[a] = T[b];
      for (const q of ['speed', 'hideturtle', 'ht', 'showturtle', 'st', 'done', 'mainloop', 'exitonclick', 'shape', 'shapesize', 'tracer', 'update', 'delay', 'setup', 'title', 'colormode', 'screensize', 'listen', 'onkey', 'bye']) T[q] = () => null;
      return T;
    }
    const main = make();
    main.Turtle = main.Pen = () => ({ obj: 'Turtle', at: make() });
    main.Screen = main.getscreen = () => ({ obj: 'Screen', at: main });
    return main;
  }

  // ------------------------------------------------------------------ Bajarish
  // kit — qo'shimcha buyruqlar (masalan, robotniki): kit({ bad, son }) -> { nom: funksiya }
  // iz — har qator oldidan chaqiriladi (qadam-baqadam ko'rish): iz({ line, fn, vars: [[nom, qiymat]], out })
  function run(src, kit = null, iz = null) {
    const ops = { bg: '#ffffff', items: [] }, out = [];
    let line = 1, steps = 0, depth = 0;
    const bad = (msg) => { throw new PyError(msg, line); };
    const tick = (n) => { line = n.line; steps += 1; if (steps > 400000) bad("Kod to'xtamayapti — cheksiz sikl bormi?"); };
    const BREAK = {}, CONT = {};
    class Return { constructor(v) { this.v = v; } }
    const truth = (v) => (Array.isArray(v) ? v.length > 0 : v instanceof Map ? v.size > 0 : Boolean(v));
    const type = (v) => (v === null || v === undefined ? 'None' : typeof v === 'number' ? 'son' : typeof v === 'string' ? 'matn' : typeof v === 'boolean' ? 'bool' : Array.isArray(v) ? "ro'yxat" : v instanceof Map ? "lug'at" : 'funksiya');
    const str = (v, q) => (v === null || v === undefined ? 'None' : v === true ? 'True' : v === false ? 'False' : typeof v === 'string' ? (q ? `'${v}'` : v) : typeof v === 'number' ? String(Math.round(v * 1e10) / 1e10) : Array.isArray(v) ? `[${v.map((x) => str(x, true)).join(', ')}]` : v instanceof Map ? `{${[...v].map(([a, b]) => `${str(a, true)}: ${str(b, true)}`).join(', ')}}` : `<${v.obj || 'funksiya'}>`);
    const int = (v) => { if (typeof v === 'boolean') return Number(v); if (typeof v !== 'number') bad(`Son kerak edi, ${type(v)} berildi`); return v; };
    const eq = (a, b) => a === b || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => eq(x, b[i])));
    const iter = (v) => (Array.isArray(v) ? v : typeof v === 'string' ? [...v] : v instanceof Map ? [...v.keys()] : bad(`for uchun ro'yxat kerak, ${type(v)} berildi`));
    const T = turtleKit(ops, () => line);
    const range = (a, b, s = 1) => { if (b === undefined) { b = a; a = 0; } [a, b, s] = [a, b, s].map(int); if (!s) bad("range qadami 0 bo'lmaydi"); const r = []; for (let i = a; s > 0 ? i < b : i > b; i += s) { r.push(i); if (r.length > 100000) bad('range juda katta'); } return r; };
    const randint = (a, b) => Math.floor(Math.random() * (int(b) - int(a) + 1)) + a;
    const MOD = {
      turtle: T,
      random: { randint, choice: (a) => a[Math.floor(Math.random() * a.length)] ?? bad("Ro'yxat bo'sh"), random: () => Math.random(), uniform: (a, b) => a + Math.random() * (b - a), randrange: (a, b) => (b === undefined ? randint(0, a - 1) : randint(a, b - 1)), shuffle: (a) => { a.sort(() => Math.random() - 0.5); }, seed: () => null },
      math: { pi: Math.PI, e: Math.E, sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, floor: Math.floor, ceil: Math.ceil, radians: (d) => d * RAD, degrees: (r) => r / RAD, hypot: Math.hypot, atan2: Math.atan2, pow: Math.pow, fabs: Math.abs },
      time: { sleep: () => null, time: () => Date.now() / 1000 },
    };
    MOD.colorsys = { hsv_to_rgb: (h, s, v) => { const f = (n) => { const k = (n + h * 6) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)]; } };
    const BUILT = {
      ...T, print: (...a) => { out.push(a.map((v) => str(v)).join(' ')); if (out.length > 200) bad("print juda ko'p"); }, range, len: (v) => (v instanceof Map ? v.size : v?.length ?? bad(`len() uchun ro'yxat yoki matn kerak`)),
      int: (v = 0) => { const n = Math.trunc(Number(v)); if (Number.isNaN(n)) bad(`«${v}» songa aylanmaydi`); return n; }, float: (v) => { const n = Number(v); if (Number.isNaN(n)) bad(`«${v}» songa aylanmaydi`); return n; }, str: (v) => str(v), bool: truth,
      abs: (v) => Math.abs(int(v)), min: (...a) => Math.min(...(a.length === 1 ? a[0] : a)), max: (...a) => Math.max(...(a.length === 1 ? a[0] : a)), sum: (a) => a.reduce((x, y) => x + y, 0),
      round: (v, n = 0) => { const k = 10 ** n; return Math.round(int(v) * k) / k; }, list: (v = []) => [...iter(v)], tuple: (v = []) => [...iter(v)], enumerate: (v, s = 0) => iter(v).map((x, i) => [i + s, x]), zip: (...a) => iter(a[0]).map((_, i) => a.map((q) => q[i])).slice(0, Math.min(...a.map((q) => q.length))),
      reversed: (v) => [...iter(v)].reverse(), sorted: (v) => [...iter(v)].sort((a, b) => (a > b ? 1 : a < b ? -1 : 0)), randint, input: () => bad("input() bu yerda yo'q — qiymatni kodga yozing"),
    };
    if (kit) { const q = kit({ bad, son: int }); Object.assign(BUILT, q); MOD.robot = q; }
    const top = new Map(Object.entries(BUILT));
    const find = (env, n) => { for (let e = env; e; e = e.up) if (e.v.has(n)) return e; return null; };
    const LISTS = { append: (a) => (v) => { a.push(v); if (a.length > 50000) bad("Ro'yxat juda katta"); return null; }, pop: (a) => (i = -1) => (a.length ? a.splice(i < 0 ? a.length + i : i, 1)[0] : bad("Ro'yxat bo'sh")), insert: (a) => (i, v) => { a.splice(i, 0, v); return null; }, reverse: (a) => () => { a.reverse(); return null; }, sort: (a) => () => { a.sort((x, y) => (x > y ? 1 : x < y ? -1 : 0)); return null; }, index: (a) => (v) => a.indexOf(v), count: (a) => (v) => a.filter((x) => eq(x, v)).length, extend: (a) => (b) => { a.push(...b); return null; }, clear: (a) => () => { a.length = 0; return null; }, remove: (a) => (v) => { const i = a.indexOf(v); if (i < 0) bad("Ro'yxatda bunday narsa yo'q"); a.splice(i, 1); return null; } };
    const TEXTS = { upper: (s) => () => s.toUpperCase(), lower: (s) => () => s.toLowerCase(), split: (s) => (d) => (d === undefined ? s.trim().split(/\s+/) : s.split(d)), join: (s) => (a) => a.join(s), replace: (s) => (a, b) => s.split(a).join(b), strip: (s) => () => s.trim() };
    const DICTS = { keys: (m) => () => [...m.keys()], values: (m) => () => [...m.values()], items: (m) => () => [...m.entries()], get: (m) => (k, d = null) => (m.has(k) ? m.get(k) : d) };

    function attr(o, n) {
      if (o && typeof o === 'object' && o.at && o.obj) { if (n in o.at) return o.at[n]; bad(`${o.obj}da «${n}» yo'q`); }
      const kit = Array.isArray(o) ? LISTS : typeof o === 'string' ? TEXTS : o instanceof Map ? DICTS : null;
      if (kit) return Object.hasOwn(kit, n) ? kit[n](o) : bad(`${type(o)}da «${n}» yo'q`);
      if (o && typeof o === 'object' && Object.hasOwn(o, n)) return o[n];
      return bad(`«${n}» topilmadi`);
    }
    function bin(op, a, b) {
      if (op === '+') { if (typeof a === 'string' || typeof b === 'string') { if (typeof a !== typeof b) bad('Matn bilan sonni qo\'shib bo\'lmaydi — str() ishlating'); return a + b; } if (Array.isArray(a) && Array.isArray(b)) return [...a, ...b]; }
      if (op === '*') { if (typeof a === 'string' && typeof b === 'number') return a.repeat(Math.max(0, Math.min(10000, b))); if (Array.isArray(a) && typeof b === 'number') { const r = []; for (let i = 0; i < b && r.length < 50000; i += 1) r.push(...a); return r; } }
      a = int(a); b = int(b);
      if ((op === '/' || op === '//' || op === '%') && b === 0) bad("0 ga bo'lib bo'lmaydi");
      return { '+': a + b, '-': a - b, '*': a * b, '/': a / b, '//': Math.floor(a / b), '%': ((a % b) + b) % b, '**': a ** b }[op];
    }
    function call(f, args, kw = {}) {
      if (typeof f === 'function') { const r = f(...args, ...Object.values(kw)); return r === undefined ? null : r; }
      if (!f || !f.def) bad('Bu funksiya emas');
      if ((depth += 1) > 180) bad("Funksiya o'zini juda ko'p chaqirdi");
      const env = { v: new Map(), up: f.env, glob: new Set(), fn: f.n };
      if (args.length > f.args.length) bad(`${f.n || 'lambda'}() ga ortiqcha qiymat berildi`);
      f.args.forEach(([n, d], i) => { if (i < args.length) env.v.set(n, args[i]); else if (n in kw) env.v.set(n, kw[n]); else if (d) env.v.set(n, ev(d, f.env)); else bad(`${f.n}() uchun «${n}» berilmadi`); });
      const r = f.e ? new Return(ev(f.e, env)) : exec(f.body, env);
      depth -= 1;
      return r instanceof Return ? r.v : null;
    }
    const at = (a, i) => { if (a instanceof Map) return a.has(i) ? a.get(i) : bad(`Lug'atda «${str(i)}» yo'q`); if (!Array.isArray(a) && typeof a !== 'string') bad(`${type(a)}dan [ ] bilan olib bo'lmaydi`); const n = int(i) < 0 ? a.length + i : i; if (n < 0 || n >= a.length) bad(`Ro'yxatda ${i}-o'rin yo'q (uzunligi ${a.length})`); return a[n]; };
    function ev(e, env) {
      tick(e);
      switch (e.k) {
        case 'val': return e.v;
        case 'name': { const s = find(env, e.n); if (!s) bad(`«${e.n}» degan nom yo'q — to'g'ri yozdingizmi?`); return s.v.get(e.n); }
        case 'text': return str(ev(e.e, env));
        case 'list': case 'tuple': return e.a.map((x) => ev(x, env));
        case 'dict': return new Map(e.a.map(([a, b]) => [ev(a, env), ev(b, env)]));
        case 'comp': { const r = [], sub = { v: new Map(), up: env, glob: new Set() }; for (const v of iter(ev(e.over, env))) { put(e.to, v, sub); if (!e.test || truth(ev(e.test, sub))) r.push(ev(e.e, sub)); } return r; }
        case 'lambda': return { def: true, args: e.args, e: e.e, env };
        case 'cond': return truth(ev(e.test, env)) ? ev(e.a, env) : ev(e.b, env);
        case 'or': { const a = ev(e.a, env); return truth(a) ? a : ev(e.b, env); }
        case 'and': { const a = ev(e.a, env); return truth(a) ? ev(e.b, env) : a; }
        case 'not': return !truth(ev(e.a, env));
        case 'neg': return e.op === '-' ? -int(ev(e.a, env)) : int(ev(e.a, env));
        case 'bin': { const a = ev(e.a, env), b = ev(e.b, env); line = e.line; return bin(e.op, a, b); }
        case 'cmp': {
          let a = ev(e.a, env);
          for (const [op, x] of e.rest) {
            const b = ev(x, env);
            line = e.line;
            if (['<', '>', '<=', '>='].includes(op) && typeof a !== typeof b) bad(`${type(a)} bilan ${type(b)}ni solishtirib bo'lmaydi`);
            const has = () => (b instanceof Map ? b.has(a) : typeof b === 'string' ? b.includes(a) : iter(b).some((q) => eq(a, q)));
            const ok = { '==': () => eq(a, b), '!=': () => !eq(a, b), '<': () => a < b, '>': () => a > b, '<=': () => a <= b, '>=': () => a >= b, in: has, 'not in': () => !has() }[op]();
            if (!ok) return false;
            a = b;
          }
          return true;
        }
        case 'attr': { const o = ev(e.a, env); line = e.line; return attr(o, e.n); }
        case 'index': { const a = ev(e.a, env), i = ev(e.i, env); line = e.line; return at(a, i); }
        case 'slice': return ev(e.a, env).slice(e.from ? ev(e.from, env) : 0, e.to ? ev(e.to, env) : undefined);
        case 'call': { const f = ev(e.f, env), a = e.args.map((x) => ev(x, env)), kw = Object.fromEntries(e.kw.map(([n, x]) => [n, ev(x, env)])); line = e.line; return call(f, a, kw); }
        default: return bad('Tushunarsiz ifoda');
      }
    }
    function put(to, v, env) {
      if (to.k === 'name') { (env.glob.has(to.n) ? globals : env).v.set(to.n, v); return; }
      if (to.k === 'tuple' || to.k === 'list') { const a = iter(v); if (a.length !== to.a.length) bad(`Chapda ${to.a.length} ta, o'ngda ${a.length} ta qiymat`); to.a.forEach((t, i) => put(t, a[i], env)); return; }
      if (to.k === 'index') { const o = ev(to.a, env), i = ev(to.i, env); if (o instanceof Map) o.set(i, v); else { at(o, i); o[i < 0 ? o.length + i : i] = v; } return; }
      bad("Bunga qiymat berib bo'lmaydi");
    }
    const kor = (s, env) => {
      const vars = [];
      for (let e = env; e; e = e.up) e.v.forEach((v, n) => { if (!(e === globals && BUILT[n] === v) && typeof v !== 'function' && !(v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Map) && !v.def) && !vars.some((x) => x[0] === n)) vars.push([n, v && v.def ? 'funksiya' : str(v, true)]); });
      iz({ line: s ? s.line : 0, fn: env.fn || '', vars, out: out.length });
    };
    function exec(body, env) {
      for (const s of body) {
        tick(s);
        if (iz) kor(s, env);
        switch (s.k) {
          case 'expr': ev(s.e, env); break;
          case 'set': { const v = ev(s.e, env); s.to.forEach((t) => put(t, v, env)); break; }
          case 'aug': { const v = bin(s.op, ev(s.to, env), ev(s.e, env)); put(s.to, v, env); break; }
          case 'if': { const arm = s.arms.find(([t]) => truth(ev(t, env))); const b = arm ? arm[1] : s.other; if (b) { const r = exec(b, env); if (r) return r; } break; }
          case 'while': while (truth(ev(s.test, env))) { const r = exec(s.body, env); if (r === BREAK) break; if (r && r !== CONT) return r; if (iz) kor(s, env); } break;
          case 'for': for (const v of [...iter(ev(s.over, env))]) { put(s.to, v, env); const r = exec(s.body, env); if (r === BREAK) break; if (r && r !== CONT) return r; } break;
          case 'def': env.v.set(s.n, { def: true, n: s.n, args: s.args, body: s.body, env }); break;
          case 'return': return new Return(s.e ? ev(s.e, env) : null);
          case 'break': return BREAK;
          case 'continue': return CONT;
          case 'global': s.a.forEach((n) => env.glob.add(n)); break;
          case 'import': case 'from': {
            const m = Object.hasOwn(MOD, s.m) ? MOD[s.m] : bad(`«${s.m}» moduli bu yerda yo'q (turtle, random, math bor)`);
            if (s.k === 'import') env.v.set(s.as, m); else if (!s.a) Object.entries(m).forEach(([n, v]) => env.v.set(n, v)); else s.a.forEach(([n, as]) => env.v.set(as, attr(m, n)));
            break;
          }
          default:
        }
      }
      return null;
    }
    const globals = { v: top, up: null, glob: new Set() };
    try {
      exec(parse(src), globals);
      if (iz) kor(null, globals);
      ops.items = ops.items.filter((it) => it[0] === 'd' || (it[0] === 'l' ? it[3] : it[2]).length >= 4);
      return { ops, out: out.join('\n') };
    } catch (e) {
      if (e instanceof PyError) return { error: e.message, line: e.line || line, ops, out: out.join('\n') };
      return { error: e instanceof RangeError ? "Funksiya o'zini juda ko'p chaqirdi" : `Xato: ${e.message}`, line, ops, out: out.join('\n') };
    }
  }
  return { run };
})();
