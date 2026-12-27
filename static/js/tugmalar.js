// Ekrandagi tugmalar joyi va kattaligi: o'yinchi o'zi surib qo'yadi. Tik va yotiq holat alohida saqlanadi (faqat shu telefonda).
const KALIT = 'tugma_joy';
const vis = () => (window.innerWidth > window.innerHeight ? 'l' : 'p');
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const NOMI = { dpad: "Yo'nalish tugmalari", prompt: 'F tugmasi', 'btn-drift': 'DRIFT' };
let joy = { p: {}, l: {} }, ochiq = null;

try { const j = JSON.parse(localStorage.getItem(KALIT)); if (j && j.p && j.l) joy = j; } catch { /* yopiq yoki buzuq */ }

const hamma = () => [...document.querySelectorAll('.hud-actions .action-btn[id], #dpad, #prompt, #btn-drift')];
const korinadi = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };

function qoy(e) {
  const j = joy[vis()][e.id];
  e.style.translate = j ? `${Math.round(j[0] * window.innerWidth)}px ${Math.round(j[1] * window.innerHeight)}px` : '';
  e.style.scale = j && j[2] !== 1 ? String(j[2]) : '';
}
// Ekrandan chiqib ketgan tugmani qaytaradi
function sigdir(e) {
  const j = joy[vis()][e.id];
  if (!j || !korinadi(e)) return;
  const r = e.getBoundingClientRect(), w = window.innerWidth, h = window.innerHeight;
  const dx = r.left < 4 ? 4 - r.left : r.right > w - 4 ? w - 4 - r.right : 0, dy = r.top < 4 ? 4 - r.top : r.bottom > h - 4 ? h - 4 - r.bottom : 0;
  if (dx || dy) { j[0] += dx / w; j[1] += dy / h; qoy(e); }
}
export function qollash() { hamma().forEach(qoy); hamma().forEach(sigdir); }
const saqla = () => { try { localStorage.setItem(KALIT, JSON.stringify(joy)); } catch { /* yopiq */ } };

export function init() {
  qollash();
  window.addEventListener('resize', () => { if (ochiq) ochiq.yop(); qollash(); });
}

export function tahrir({ el, toast }) {
  if (ochiq) return;
  const parda = el('div', 'tg-parda'), oyna = el('div', 'tg-oyna'), nom = el('strong', 'tg-nom', 'Tugmani ushlab suring'), foiz = el('span', 'tg-foiz', '100%');
  parda.setAttribute('role', 'dialog');
  parda.setAttribute('aria-label', 'Tugmalar joyini sozlash');
  document.body.classList.add('tg-tahrir');
  const pr = document.getElementById('prompt-text'), eski = pr ? pr.textContent : '';
  if (pr && !eski) pr.textContent = 'Amal';
  let tanlov = null, sur = null;
  const olchov = (e) => joy[vis()][e.id] || [0, 0, 1];
  const tanla = (e) => {
    if (tanlov) tanlov.classList.remove('tg-tanlangan');
    tanlov = e;
    if (!e) return;
    e.classList.add('tg-tanlangan');
    nom.textContent = NOMI[e.id] || e.querySelector('span:not(.action-btn__icon)')?.textContent || 'Tugma';
    foiz.textContent = `${Math.round(olchov(e)[2] * 100)}%`;
  };
  const ozgar = (e, x, y, s) => { joy[vis()][e.id] = [x, y, s]; qoy(e); };
  const kattala = (d) => {
    if (!tanlov) { toast('Avval tugmani bosing'); return; }
    const [x, y, s] = olchov(tanlov);
    ozgar(tanlov, x, y, cl(Math.round((s + d) * 10) / 10, 0.7, 1.8)); sigdir(tanlov); tanla(tanlov); saqla();
  };
  const tugma = (cls, t, fn, yorliq) => { const b = el('button', cls, t); b.type = 'button'; if (yorliq) b.setAttribute('aria-label', yorliq); b.addEventListener('click', fn); return b; };
  const ustida = (x, y) => hamma().filter(korinadi).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 6 && y <= r.bottom + 6).sort((a, b) => a[1].width * a[1].height - b[1].width * b[1].height)[0]?.[0];
  parda.addEventListener('pointerdown', (ev) => {
    if (sur || ev.target !== parda) return;
    ev.preventDefault();
    const e = ustida(ev.clientX, ev.clientY);
    if (!e) return;
    tanla(e);
    const [x, y, s] = olchov(e);
    sur = { e, id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, x, y, s };
    parda.setPointerCapture(ev.pointerId);
  });
  parda.addEventListener('pointermove', (ev) => {
    if (sur && ev.pointerId === sur.id) ozgar(sur.e, sur.x + (ev.clientX - sur.sx) / window.innerWidth, sur.y + (ev.clientY - sur.sy) / window.innerHeight, sur.s);
  });
  const tashla = (ev) => { if (!sur || ev.pointerId !== sur.id) return; sigdir(sur.e); sur = null; saqla(); };
  parda.addEventListener('pointerup', tashla);
  parda.addEventListener('pointercancel', tashla);
  const klav = (ev) => {
    ev.stopPropagation();
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
    if (ev.key === 'Escape') yop();
    else if (k && tanlov) { ev.preventDefault(); const [x, y, s] = olchov(tanlov); ozgar(tanlov, x + k[0] * 8 / window.innerWidth, y + k[1] * 8 / window.innerHeight, s); sigdir(tanlov); saqla(); }
  };
  window.addEventListener('keydown', klav, true);
  function yop() {
    window.removeEventListener('keydown', klav, true);
    tanla(null);
    document.body.classList.remove('tg-tahrir');
    if (pr && !eski) pr.textContent = '';
    parda.remove();
    ochiq = null;
  }
  const q1 = el('div', 'tg-qator'), q2 = el('div', 'tg-qator');
  q1.append(tugma('tg-kichik', '−', () => kattala(-0.1), 'Kichikroq'), foiz, tugma('tg-kichik', '+', () => kattala(0.1), 'Kattaroq'));
  q2.append(tugma('btn btn--ghost', 'Boshiga qaytarish', () => { joy[vis()] = {}; saqla(); hamma().forEach(qoy); tanla(null); nom.textContent = 'Tugmani ushlab suring'; foiz.textContent = '100%'; }),
    tugma('btn btn--primary', 'Tayyor', () => { yop(); toast('Tugmalar joyi saqlandi', 'success'); }));
  oyna.append(nom, el('p', 'tg-izoh', window.innerWidth > window.innerHeight ? 'Telefon yotiq holatdagi joylar' : 'Telefon tik holatdagi joylar'), q1, q2);
  parda.append(oyna);
  document.body.append(parda);
  ochiq = { yop };
}
