// «Strimer uyi»: muqova ustaxonasi. Muqova — rasm emas, qisqa JSON: {f: fon, r: [rang, rang], k: ramka, q: [[tur, nima, x, y, kat, bur, rang, uslub], ...]}.
// tur: m — yozuv, s — stiker, y — yuz. Tekshiruvi va kuchi py/game_strim2.py da (dizayn_ol, muqova_kuchi) — bu yerdagi kuchi() o'sha hisobning o'zi.
import { surat } from 'strimer-seans';

const { PI, sin, cos, min, max, round, hypot, atan2, abs } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, W = 640, H = 360, MAX = 8;
export const RANG = ['#ffffff', '#0b0b12', '#ff2f55', '#ff6a00', '#ffd34d', '#c6ff4a', '#0fa958', '#4ff5e0', '#2b8cff', '#5b2bff', '#e11dff', '#8a5a3b'];
const FON = ["O'yin", 'Rang', 'Nurlar', 'Nuqtalar', 'Yarim', 'Yaqin', 'Tezlik', 'Katak'];

// ---------------------------------------------------------------- Stikerlar: [yo'l, rang] qatlamlari, 100 x 100 maydonda. null — tanlangan rang
const P = (s) => new Path2D(s), yul = (n, r1, r2) => { let s = ''; for (let i = 0; i < n * 2; i++) { const a = -PI / 2 + i * PI / n, r = i % 2 ? r2 : r1; s += `${i ? 'L' : 'M'}${50 + cos(a) * r} ${50 + sin(a) * r}`; } return s + 'Z'; };
const STIKER = [
  ['Strelka', () => [[P('M6 62 C18 26 44 18 62 26 L66 8 L96 42 L54 62 L57 46 C42 40 28 46 22 70 Z'), null]]],
  ['Doira', () => [[P('M50 6 A44 44 0 1 0 50.1 6 Z M50 20 A30 30 0 1 1 49.9 20 Z'), null]]],
  ['Olov', () => [[P('M52 4 C60 30 86 40 82 68 C80 88 64 97 50 97 C34 97 18 87 18 66 C18 50 30 46 32 30 C40 38 43 45 43 52 C54 40 55 22 52 4 Z'), '#ff6a00'], [P('M52 48 C58 62 70 66 68 80 C66 91 58 95 50 95 C40 95 32 89 33 78 C34 70 40 69 41 61 C46 65 48 68 48 72 C53 66 54 56 52 48 Z'), '#ffd34d']]],
  ['Yulduz', () => [[P(yul(5, 48, 21)), null]]],
  ['Chaqmoq', () => [[P('M58 3 L16 58 L44 58 L36 97 L84 38 L54 38 Z'), null]]],
  ['Toj', () => [[P('M8 82 L2 28 L28 50 L50 12 L72 50 L98 28 L92 82 Z'), '#ffc933'], [P('M8 74 L92 74 L91 88 L9 88 Z'), '#e07b00'], [P('M50 54 A9 9 0 1 0 50.1 54 Z'), '#ff2f55']]],
  ['Savol', () => [[P('M28 34 C28 2 78 2 76 36 C75 54 58 54 58 70 L40 70 C40 46 57 48 57 35 C57 23 46 24 46 36 Z M40 78 L59 78 L59 96 L40 96 Z'), null]]],
  ['Undov', () => [[P('M36 4 L66 4 L60 66 L42 66 Z M40 76 L62 76 L62 96 L40 96 Z'), null]]],
  ['VS', () => [[P(yul(9, 49, 37)), null], [P('M22 32 L33 32 L39 56 L45 32 L56 32 L44 70 L34 70 Z M78 40 C76 36 66 36 66 42 C66 50 82 47 81 59 C80 73 60 74 56 62 L65 59 C67 65 72 64 72 60 C72 54 57 57 57 43 C57 29 77 28 81 38 Z'), '#fff']]],
  ['Bosh suyak', () => [[P('M50 6 C20 6 8 28 10 48 C11 62 20 68 26 72 L28 92 L72 92 L74 72 C80 68 89 62 90 48 C92 28 80 6 50 6 Z'), '#fff'], [P('M33 38 A11 12 0 1 0 33.1 38 Z M67 38 A11 12 0 1 0 67.1 38 Z M50 62 L44 74 L56 74 Z M40 82 L43 82 L43 92 L40 92 Z M49 82 L52 82 L52 92 L49 92 Z M58 82 L61 82 L61 92 L58 92 Z'), '#1b1428']]],
  ['Kubok', () => [[P('M24 8 L76 8 C77 42 70 56 56 62 L56 76 L72 80 L72 94 L28 94 L28 80 L44 76 L44 62 C30 56 23 42 24 8 Z M22 16 L4 16 C4 36 12 46 28 48 L26 38 C18 36 14 32 13 25 L22 25 Z M78 16 L96 16 C96 36 88 46 72 48 L74 38 C82 36 86 32 87 25 L78 25 Z'), '#ffc933'], [P('M34 14 L42 14 C42 34 44 42 50 50 C38 46 34 34 34 14 Z'), '#fff1b8']]],
  ['Tanga', () => [[P('M50 4 A46 46 0 1 0 50.1 4 Z'), '#ffc933'], [P('M50 14 A36 36 0 1 0 50.1 14 Z'), '#e69a00'], [P('M30 38 L70 38 L70 47 L55 47 L55 76 L45 76 L45 47 L30 47 Z M30 26 L70 26 L70 33 L30 33 Z'), '#fff6cf']]],
  ["Ko'zlar", () => [[P('M28 14 A23 34 0 1 0 28.1 14 Z M73 14 A23 34 0 1 0 73.1 14 Z'), '#fff'], [P('M36 38 A11 15 0 1 0 36.1 38 Z M81 38 A11 15 0 1 0 81.1 38 Z'), '#14101f']]],
  ['100', () => [[P('M8 24 L24 14 L32 14 L24 70 L10 70 L16 34 L6 38 Z M50 14 C66 12 66 40 60 56 C56 70 36 74 34 56 C33 40 38 16 50 14 Z M50 28 C46 30 43 46 45 54 C47 60 52 56 54 46 C55 36 54 27 50 28 Z M84 10 C99 8 99 36 93 52 C89 66 70 70 68 52 C67 36 72 12 84 10 Z M84 24 C80 26 77 42 79 50 C81 56 86 52 88 42 C89 32 88 23 84 24 Z M12 82 L88 72 L86 80 L12 90 Z'), '#ff2f55']]],
];
const keshS = []; const qatlam = (i) => keshS[i] ||= STIKER[i][1]();
export const STIKER_NOM = STIKER.map((s) => s[0]), YUZ_NOM = ['Hayrat', 'Kulgi', 'Jahl', 'Yulduz ko\'z', "Yig'i", "Zo'r"];

// ---------------------------------------------------------------- Yuzlar: bosh, soch va kayfiyat
const BOSH = 'M50 10 C22 10 14 32 16 52 C18 80 34 95 50 95 C66 95 82 80 84 52 C86 32 78 10 50 10 Z', SOCH = 'M12 48 C4 8 34 -2 54 3 C86 0 96 24 88 50 C84 38 78 32 70 30 C56 36 34 34 24 30 C18 36 15 42 12 48 Z';
const keshY = {}; const yp = (s) => keshY[s] ||= P(s);
function yuzChiz(x, n) {
  const T = (s, c) => { x.fillStyle = c; x.fill(yp(s)); }, chiz = (s, c, k) => { x.strokeStyle = c; x.lineWidth = k; x.lineCap = x.lineJoin = 'round'; x.stroke(yp(s)); }; T(BOSH, '#f0b78a'); T(SOCH, '#2a1b14'); x.fillStyle = 'rgba(255,90,90,.28)'; for (const s of [27, 73]) { x.beginPath(); x.arc(s, 66, 8, 0, 7); x.fill(); }
  const kozlar = (r, q, dy = 0) => { for (const s of [35, 65]) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(s, 51 + dy, r, r * 1.1, 0, 0, 7); x.fill(); x.fillStyle = '#1b120d'; x.beginPath(); x.arc(s, 51 + dy, q, 0, 7); x.fill(); } };
  if (n === 0) { kozlar(12, 4.5); chiz('M24 32 Q34 25 44 32 M56 32 Q66 25 76 32', '#2a1b14', 4); T('M50 66 C62 66 64 92 50 92 C36 92 38 66 50 66 Z', '#5a1414'); T('M41 85 C45 79 55 79 59 85 C55 93 45 93 41 85 Z', '#ff6b7d'); }
  else if (n === 1) { chiz('M25 52 Q35 40 45 52 M55 52 Q65 40 75 52', '#1b120d', 5); T('M28 64 L72 64 C72 88 28 88 28 64 Z', '#5a1414'); T('M31 64 L69 64 L67 71 L33 71 Z', '#fff'); x.fillStyle = '#7fd6ff'; for (const s of [[20, 60], [80, 60]]) { x.beginPath(); x.ellipse(s[0], s[1], 5, 8, 0, 0, 7); x.fill(); } }
  else if (n === 2) { kozlar(9, 4, 2); chiz('M22 36 L45 46 M78 36 L55 46', '#2a1b14', 6); T('M32 72 L68 72 L64 86 L36 86 Z', '#5a1414'); T('M34 73 L66 73 L65 78 L35 78 Z', '#fff'); T('M36 86 L64 86 L64 82 L36 82 Z', '#fff'); x.fillStyle = 'rgba(255,40,30,.25)'; x.fill(yp(BOSH)); }
  else if (n === 3) { for (const s of [35, 65]) { x.save(); x.translate(s, 50); x.scale(.32, .32); x.translate(-50, -50); x.fillStyle = '#ffce2e'; x.strokeStyle = '#d98200'; x.lineWidth = 7; x.stroke(yp(yul(5, 48, 21))); x.fill(yp(yul(5, 48, 21))); x.restore(); } T('M30 68 L70 68 C70 90 30 90 30 68 Z', '#5a1414'); T('M33 68 L67 68 L65 74 L35 74 Z', '#fff'); }
  else if (n === 4) { chiz('M25 50 Q35 58 45 50 M55 50 Q65 58 75 50', '#1b120d', 5); chiz('M24 40 L42 34 M76 40 L58 34', '#2a1b14', 4); T('M34 84 C36 68 64 68 66 84 Z', '#5a1414'); x.fillStyle = '#58c4ff'; x.fillRect(28, 56, 9, 34); x.fillRect(63, 56, 9, 34); }
  else { T('M14 42 L86 42 L84 56 C80 66 60 66 56 54 L50 50 L44 54 C40 66 20 66 16 56 Z', '#111018'); T('M22 46 L36 46 L30 58 Z M62 46 L76 46 L70 58 Z', 'rgba(255,255,255,.35)'); chiz('M36 78 Q54 86 68 72', '#5a1414', 5); }
}

// ---------------------------------------------------------------- Muqovani chizish (x — 640x360 tuval)
export function dizaynChiz(x, d, oyin, tanlangan = -1) {
  const [a, b] = d.r.map((i) => RANG[i]), s = surat(oyin); x.save(); x.clearRect(0, 0, W, H); const toldir = (c) => { x.fillStyle = c; x.fillRect(0, 0, W, H); };
  if (d.f === 0 || d.f === 5) { if (d.f) x.drawImage(s, 160, 60, 320, 180, 0, 0, W, H); else x.drawImage(s, 0, 0, W, H); const g = x.createLinearGradient(0, 0, d.f ? W : 0, H); g.addColorStop(0, a + (d.f ? 'dd' : '00')); g.addColorStop(d.f ? .75 : .35, a + (d.f ? '00' : '00')); g.addColorStop(1, d.f ? b + '66' : a + 'ee'); toldir(g); }
  else if (d.f === 1) { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, a); g.addColorStop(1, b); toldir(g); }
  else if (d.f === 2) { toldir(a); x.fillStyle = b; x.globalAlpha = .55; for (let i = 0; i < 14; i++) { const u = i * PI / 7; x.beginPath(); x.moveTo(W / 2, H / 2 + 20); x.lineTo(W / 2 + cos(u) * 700, H / 2 + 20 + sin(u) * 700); x.lineTo(W / 2 + cos(u + PI / 14) * 700, H / 2 + 20 + sin(u + PI / 14) * 700); x.fill(); } x.globalAlpha = 1; }
  else if (d.f === 3) { toldir(a); x.fillStyle = b; for (let i = 0; i < 27; i++) for (let j = 0; j < 15; j++) { const r = 11 * clamp((i * .6 + j) / 26, .05, 1); x.beginPath(); x.arc(i * 25 + (j % 2) * 12.5, j * 25 + 5, r, 0, 7); x.fill(); } }
  else if (d.f === 4) { x.drawImage(s, 100, 0, 440, 360, 200, 0, 440, H); x.fillStyle = a; x.beginPath(); x.moveTo(0, 0); x.lineTo(370, 0); x.lineTo(270, H); x.lineTo(0, H); x.fill(); x.fillStyle = b; x.beginPath(); x.moveTo(370, 0); x.lineTo(392, 0); x.lineTo(292, H); x.lineTo(270, H); x.fill(); }
  else if (d.f === 6) { const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, a); g.addColorStop(1, b); toldir(g); x.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 22; i++) { const y = (i * 53) % 360, w = 120 + (i * 97) % 300, X = (i * 173) % 640 - 80; x.beginPath(); x.moveTo(X, y); x.lineTo(X + w, y - 3 - i % 4); x.lineTo(X + w, y + 3 + i % 4); x.fill(); } }
  else { toldir('#0d0a1c'); const g = x.createRadialGradient(W / 2, H, 20, W / 2, H, 420); g.addColorStop(0, b + 'cc'); g.addColorStop(1, b + '00'); toldir(g); x.strokeStyle = a; x.lineWidth = 2; x.globalAlpha = .75; for (let i = -16; i <= 16; i++) { x.beginPath(); x.moveTo(W / 2 + i * 18, 190); x.lineTo(W / 2 + i * 92, H); x.stroke(); } for (let i = 0; i < 8; i++) { const y = 190 + 170 * (i / 7) ** 1.9; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } x.globalAlpha = 1; }
  d.q.forEach((q, i) => qatlamChiz(x, q, i === tanlangan));
  if (d.k === 1) { x.strokeStyle = b; x.lineWidth = 20; x.strokeRect(10, 10, W - 20, H - 20); } else if (d.k === 2) { x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.roundRect(14, 14, W - 28, H - 28, 16); x.stroke(); } else if (d.k === 3) { x.fillStyle = b; x.fillRect(0, H - 16, W, 16); x.fillRect(0, 0, W, 8); } x.restore();
}
const shrift = (k) => `900 ${k}px "Unbounded","Segoe UI",Arial`;
const olch = document.createElement('canvas').getContext('2d');
// Qatlamning eni va bo'yi (burilmagan)
export function olcham(q) { if (q[0] !== 'm') return [q[4], q[4]]; olch.font = shrift(q[4]); return [olch.measureText(q[1].toUpperCase()).width + q[4] * .5, q[4] * 1.35]; }
function qatlamChiz(x, [tur, nima, X, Y, kat, bur, rang, uslub], tan) {
  x.save(); x.translate(X, Y); x.rotate(bur * PI / 180); const c = RANG[rang];
  if (tur === 'm') {
    const s = nima.toUpperCase(); x.font = shrift(kat); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const w = x.measureText(s).width;
    if (uslub === 1) { x.fillStyle = c; x.beginPath(); x.roundRect(-w / 2 - kat * .25, -kat * .68, w + kat * .5, kat * 1.36, kat * .16); x.fill(); x.fillStyle = rang === 1 || rang === 9 || rang === 2 || rang === 8 || rang === 10 || rang === 11 || rang === 6 ? '#fff' : '#0b0b12'; x.fillText(s, 0, kat * .04); }
    else { const chet = rang === 1 ? '#fff' : '#0b0b12'; if (uslub === 2) for (let i = 7; i > 0; i--) { x.fillStyle = chet; x.fillText(s, i * kat * .018, i * kat * .018); } if (uslub === 3) { x.shadowColor = c; x.shadowBlur = kat * .5; x.fillStyle = c; x.fillText(s, 0, 0); } x.lineWidth = kat * (uslub === 0 ? .26 : .12); x.strokeStyle = chet; x.strokeText(s, 0, 0); x.shadowBlur = 0; x.fillStyle = c; x.fillText(s, 0, 0); }
  } else {
    if (uslub & 1) x.scale(-1, 1); x.scale(kat / 100, kat / 100); x.translate(-50, -50); x.lineJoin = 'round'; const qalin = uslub < 2;
    if (tur === 's') { const l = qatlam(nima); if (qalin) { x.strokeStyle = '#fff'; x.lineWidth = 13; for (const [p] of l) x.stroke(p); } for (const [p, r] of l) { x.fillStyle = r || c; x.fill(p, 'evenodd'); } }
    else { if (qalin) { x.strokeStyle = '#fff'; x.lineWidth = 13; x.stroke(yp(BOSH)); x.stroke(yp(SOCH)); } yuzChiz(x, nima); }
  }
  x.restore(); if (!tan) return; const [w, h] = olcham([tur, nima, X, Y, kat]); x.save(); x.translate(X, Y); x.rotate(bur * PI / 180); x.strokeStyle = '#c6ff4a'; x.lineWidth = 3; x.setLineDash([9, 6]); x.strokeRect(-w / 2, -h / 2, w, h); x.setLineDash([]); x.fillStyle = '#c6ff4a'; x.strokeStyle = '#0b0b12'; x.beginPath(); x.arc(w / 2, h / 2, 12, 0, 7); x.fill(); x.stroke(); x.restore();
}

// Muqova qanchalik diqqat tortadi: 0..100 va nima yetishmaydi
export function kuchi(d) {
  const m = d.q.filter((q) => q[0] === 'm'), s = d.q.filter((q) => q[0] === 's').length, y = d.q.filter((q) => q[0] === 'y').length, n = m.reduce((a, q) => a + [...q[1]].length, 0);
  const l = [['Bitta katta yuz', y === 1 ? 25 : y ? 15 : 0, 25], ['Qisqa yozuv (3-18 harf)', n >= 3 && n <= 18 ? 25 : n > 0 && n <= 30 ? 12 : 0, 25], ['1-2 ta stiker', s >= 1 && s <= 2 ? 20 : s === 3 ? 10 : 0, 20], ['Yozuvi yirik', m.some((q) => q[4] >= 56) ? 10 : 0, 10], ['Yozuv rangi fondan ajralib turadi', m.length && m.every((q) => !d.r.includes(q[6])) ? 10 : 0, 10]];
  const ortiq = d.q.length > 6; return { ball: min(100, 10 + l.reduce((a, q) => a + q[1], 0)) - (ortiq ? 10 : 0), l, ortiq };
}
// Boshida faqat fon va o'rtacha yozuv: yuz, stiker va kattalashtirishni o'yinchining o'zi qo'shadi
export const boshlangich = (nom) => { const q = ['m', [...(nom || 'REKORD!')].slice(0, 14).join('').trim() || 'REKORD!', 320, 180, 52, -5, 4, 0]; while (q[4] > 26 && olcham(q)[0] > 560) q[4] -= 2; return { f: 2, r: [9, 7], k: 0, q: [q] }; };

// ================================================================ Ustaxona sahifasi
// o: {oyin, nom, dizayn, saqla(dizayn), orqa()}
export function ustaxona(y, tana, o) {
  const { el } = y, d = structuredClone(o.dizayn || boshlangich(o.nom.replace(/^.*?:\s*/, ''))); let tan = d.q.findIndex((q) => q[0] === 'm'), sud = null, bol = 'q', oldingi = '';
  const tug = (m, f, s = '') => { const b = el('button', 'tug ' + s, m); b.type = 'button'; b.onclick = f; return b; };
  const quti = el('div', 'ustax'), chap = el('div', 'ustax__chap'), ong = el('div', 'ustax__ong'), cv = el('canvas', 'ustax__rasm'), x = cv.getContext('2d'), olchov = el('div', 'ustax__kuch'), menyu = el('div', 'ilova__menyu'), ich = el('div', 'ustax__ich'); cv.width = W; cv.height = H; cv.setAttribute('aria-label', 'Muqova');
  const ber = () => { dizaynChiz(x, d, o.oyin, tan); const k = kuchi(d), s = JSON.stringify(k); if (s === oldingi) return; oldingi = s; const i = el('i'); i.style.setProperty('--p', k.ball / 100); i.style.setProperty('--c', k.ball >= 75 ? '#c6ff4a' : k.ball >= 45 ? '#ffce4a' : '#ff7b86'); const u = el('ul'); for (const [n, b, t] of k.l) u.append(el('li', b >= t ? 'bor' : b ? 'yarim' : '', n)); if (k.ortiq) u.append(el('li', '', "Juda ko'p narsa: 6 tadan oshmasin")); olchov.replaceChildren(el('b', '', `Muqova kuchi: ${k.ball}%`), i, u, el('small', '', `Ko'rishlar ${round(k.ball / 4)}% ko'payadi`)); };
  const nuqta = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  const ichki = (q, p) => { const a = -q[5] * PI / 180, dx = p[0] - q[2], dy = p[1] - q[3]; return [dx * cos(a) - dy * sin(a), dx * sin(a) + dy * cos(a)]; };
  cv.onpointerdown = (e) => {
    const p = nuqta(e); e.preventDefault(); cv.setPointerCapture(e.pointerId);
    if (tan >= 0) { const q = d.q[tan], [w, h] = olcham(q), [a, b] = ichki(q, p); if (hypot(a - w / 2, b - h / 2) < 26 * W / max(200, cv.clientWidth)) { sud = { kat: 1, d0: hypot(p[0] - q[2], p[1] - q[3]), k0: q[4], a0: atan2(p[1] - q[3], p[0] - q[2]) - q[5] * PI / 180 }; return; } }
    for (let i = d.q.length - 1; i >= 0; i--) { const q = d.q[i], [w, h] = olcham(q), [a, b] = ichki(q, p); if (abs(a) < w / 2 && abs(b) < h / 2) { tan = i; sud = { dx: p[0] - q[2], dy: p[1] - q[3] }; bol = 'q'; panel(); return ber(); } } if (tan >= 0) { tan = -1; panel(); ber(); }
  };
  cv.onpointermove = (e) => { if (!sud) return; const p = nuqta(e), q = d.q[tan]; if (!q) return; if (sud.kat) { q[4] = clamp(round(sud.k0 * hypot(p[0] - q[2], p[1] - q[3]) / max(8, sud.d0)), 16, q[0] === 'm' ? 140 : 260); let b = round((atan2(p[1] - q[3], p[0] - q[2]) - sud.a0) * 180 / PI); b = ((b + 540) % 360) - 180; q[5] = abs(b) < 4 ? 0 : clamp(b, -45, 45); } else { q[2] = clamp(round(p[0] - sud.dx), 0, W); q[3] = clamp(round(p[1] - sud.dy), 0, H); } ber(); };
  cv.onpointerup = cv.onpointercancel = () => { if (!sud) return; sud = null; panel(); };
  const ranglar = (tanl, f) => { const g = el('div', 'rangq'); RANG.forEach((c, i) => { const b = el('button', i === tanl ? 'shu' : ''); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', `${i + 1}-rang`); b.onclick = () => { f(i); ber(); panel(); }; g.append(b); }); return g; };
  const qosh = (q) => { if (d.q.length >= MAX) return y.xabar(`Ko'pi bilan ${MAX} ta narsa qo'yiladi`, 'xato'); d.q.push(q); tan = d.q.length - 1; bol = 'q'; y.chal('tiq'); panel(); ber(); };
  const kichikRasm = (q) => { const c = el('canvas'); c.width = c.height = 92; const z = c.getContext('2d'); qatlamChiz(z, [q[0], q[1], 46, 46, 74, 0, q[2] ?? 2, 0]); return c; };
  const guruh = (nom, ...l) => { const s = el('div', 'ustax__g'); s.append(el('small', '', nom), ...l); return s; }, tanlov = (l, i, f) => { const g = el('div', 'tanlov'); l.forEach((n, k) => { const b = el('button', k === i ? 'shu' : '', n); b.type = 'button'; b.onclick = () => { f(k); ber(); panel(); y.chal('tugma'); }; g.append(b); }); return g; };
  function panel() {
    for (const b of menyu.children) b.classList.toggle('shu', b.dataset.b === bol); const l = [];
    if (bol === 'f') l.push(guruh('Fon', tanlov(FON, d.f, (k) => { d.f = k; })), guruh('Birinchi rang', ranglar(d.r[0], (i) => { d.r[0] = i; })), guruh('Ikkinchi rang', ranglar(d.r[1], (i) => { d.r[1] = i; })), guruh('Ramka', tanlov(["Yo'q", 'Qalin', 'Ingichka', 'Chiziq'], d.k, (k) => { d.k = k; })));
    else if (bol === 's' || bol === 'y') { const g = el('div', 'stikerlar'); (bol === 's' ? STIKER_NOM : YUZ_NOM).forEach((n, i) => { const b = el('button'); b.type = 'button'; b.title = n; b.setAttribute('aria-label', n); b.append(kichikRasm([bol, i, 2])); b.onclick = () => qosh(bol === 's' ? ['s', i, 320, 180, 120, 0, 2, 0] : ['y', i, 480, 190, 230, 0, 0, 0]); g.append(b); }); l.push(g); }
    else { const q = d.q[tan];
      if (!q) l.push(el('p', '', "Rasmdagi narsani bosing yoki yuqoridan yangisini qo'shing."));
      else {
        if (q[0] === 'm') { const i = el('input'); i.value = q[1]; i.maxLength = 24; i.setAttribute('aria-label', 'Yozuv'); i.oninput = () => { const s = i.value.replace(/\s+/g, ' ').trimStart(); q[1] = s || ' '; ber(); }; i.onchange = () => { q[1] = q[1].trim(); if (!q[1]) { d.q.splice(tan, 1); tan = -1; panel(); } ber(); }; l.push(i, guruh('Rangi', ranglar(q[6], (k) => { q[6] = k; })), guruh("Ko'rinishi", tanlov(['Hoshiya', 'Quticha', 'Hajmli', 'Neon'], q[7], (k) => { q[7] = k; }))); }
        else { if (q[0] === 's' && qatlam(q[1]).some((z) => !z[1])) l.push(guruh('Rangi', ranglar(q[6], (k) => { q[6] = k; }))); l.push(guruh("Ko'rinishi", tanlov(['Oq hoshiya', 'Hoshiyasiz'], q[7] >> 1, (k) => { q[7] = q[7] & 1 | k << 1; })), tug("Ko'zgudek burish", () => { q[7] ^= 1; ber(); }, 'tug--kichik')); }
        const s = el('input'); s.type = 'range'; s.min = 16; s.max = q[0] === 'm' ? 140 : 260; s.value = q[4]; s.setAttribute('aria-label', 'Kattaligi'); s.oninput = () => { q[4] = +s.value; ber(); }; const a = el('input'); a.type = 'range'; a.min = -45; a.max = 45; a.value = q[5]; a.setAttribute('aria-label', 'Burish'); a.oninput = () => { q[5] = +a.value; ber(); }; l.push(guruh('Kattaligi', s), guruh('Burish', a));
        const r = el('div', 'vqator'); r.append(tug('Oldinga', () => { d.q.push(...d.q.splice(tan, 1)); tan = d.q.length - 1; ber(); }, 'tug--kichik'), tug("O'chirish", () => { d.q.splice(tan, 1); tan = -1; ber(); panel(); }, 'tug--kichik')); l.push(r);
      } }
    ich.replaceChildren(...l);
  }
  for (const [k, n] of [['q', 'Tanlangan'], ['f', 'Fon'], ['m', '+ Yozuv'], ['s', '+ Stiker'], ['y', '+ Yuz']]) { const b = el('button', '', n); b.type = 'button'; b.dataset.b = k; b.onclick = () => { y.chal('tugma'); if (k === 'm') return qosh(['m', 'YOZUV', 220, 90, 64, 0, 0, 0]); bol = k; panel(); }; menyu.append(b); }
  const past = el('div', 'vqator'), sb = tug('Muqovani saqlash', async () => { d.q = d.q.filter((q) => q[0] !== 'm' || q[1].trim()); sb.disabled = true; try { await o.saqla(d); } catch (e) { y.xabar(e.message, 'xato'); } sb.disabled = false; }, 'tug--asosiy'); past.append(sb, tug('Bekor qilish', o.orqa)); chap.append(cv, olchov); ong.append(menyu, ich, past); quti.append(chap, ong); tana.replaceChildren(el('h2', '', 'Muqova ustaxonasi'), quti); panel(); ber(); document.fonts?.ready.then(ber);
}
