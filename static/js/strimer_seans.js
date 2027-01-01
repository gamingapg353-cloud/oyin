// «Strimer uyi»: o'yin seansi. O'yin 1/60 soniyalik tiklarda yuradi, har tugma «tasma»ga yoziladi: [tik, tur, ...].
// Shu tasma bilan o'yinni xuddi o'shanday qaytadan o'ynatsa bo'ladi — video va birovning jonli efiri shunday ko'rsatiladi.
// tur: b — o'yin boshlandi (nomi, urug', yordam), s — o'yinsiz, k — yo'nalish tugmalari, n — kursor (o'yinga ta'sir qiladi),
//      p — kursor (faqat ko'rinishi), d — bosish, t — maxsus tugma, j — joystik, c — kamera joyi, z — video shu yerdan boshlanadi.
//      g — birga strimdagi mehmon: nomi ('' — chiqib ketdi), jihozi, harakati (KAYF dagi tartib raqami).
//      Ko'cha efirida: y — qayerda turibdi, x — zum, m — qaysi kamera, q — jihozi, e — salomlashdi, f — muxlis keldi (strimer_yol.js).
import { OYIN1, urugli, yuz, yuzJoy, tusi, homiyChiz, SUHBAT2, EK, W, H, matn } from 'strimer-oyinlar';
import { OYIN2 } from 'strimer-oyinlar2';
import { yangiYol } from 'strimer-yol';

// Ko'cha efiri ham «o'yin»: rasmini strimer_tel.js 3D ko'chadan chizib beradi
export const kochaRasm = { f: null };
const kocha = (o) => { const g = yangiYol(o); g.chiz = (x) => kochaRasm.f?.(g, x); return g; };
const HAMMA = { ...OYIN1, ...OYIN2, kocha }, TIK = 1 / 60, { round, floor, cos, sin, PI, max } = Math;
const urug32 = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// O'yinni yurituvchi: hodisani bajaradi va bir tik oldinga suradi
function yuritma(o = {}) {
  const m = { tik: 0, g: null, oyin: '', kir: null, kayf: 0, kayfT: 0, kam: null, mehmon: null, jim: false }; let r = Math.random;
  const hodisa = (b, tur) => { if (tur === 'zor') { m.kayf = 1; m.kayfT = 1.6; } else if (tur) { m.kayf = -1; m.kayfT = 1.3; } else if (b > 4) { m.kayf = 1; m.kayfT = .7; } o.hodisa?.(b, tur); }, ovoz = (...a) => { if (!m.jim) o.ovoz?.(...a); };
  m.bajar = (h) => {
    const [, tur, a, b, c, d] = h, g = m.g;
    if (tur === 'b') { m.kir = { chap: 0, ong: 0, tepa: 0, past: 0, x: W / 2, y: H * .7, jx: 0, jy: 0 }; r = urug32(b); m.oyin = a; m.g = HAMMA[a] ? urugli(r, () => HAMMA[a]({ hodisa, ovoz, kir: m.kir, yordam: (c || 0) / 100 })) : null; }
    else if (tur === 's') { m.g = null; m.oyin = ''; } else if (tur === 'c') m.kam = { x: a / 1000, y: b / 1000, k: c / 100, yoniq: !!d };
    else if (tur === 'g') m.mehmon = a ? { nom: a, jihoz: { kamera: b & 7, bezak: b >> 3 & 7, chiroq: b >> 6 & 7, quloqchin: b >> 9 & 7 }, kayf: c || 0, kayfT: c ? KAYF_SEK : 0 } : null;
    else if (!g) return; else if (tur === 'k') { m.kir.chap = a & 1; m.kir.ong = a >> 1 & 1; m.kir.tepa = a >> 2 & 1; m.kir.past = a >> 3 & 1; } else if (tur === 'n') { m.kx = m.kir.x = a; m.kir.y = b; } else if (tur === 'p') { m.kx = a; g.kochir?.(a, b); }
    else if (tur === 'j') { m.kir.jx = b ? cos(a / 32 * PI * 2) : 0; m.kir.jy = b ? sin(a / 32 * PI * 2) : 0; } else if (tur === 'd') { if (a !== undefined) m.kx = a; urugli(r, () => g.bos(a, b)); } else if (tur === 't') urugli(r, () => g.tugma?.(a)); else if (g.ol) urugli(r, () => g.ol(tur, a, b, c, d));
  };
  m.yur = () => { if (m.kayfT > 0 && (m.kayfT -= TIK) <= 0) m.kayf = 0; if (m.mehmon?.kayfT > 0) m.mehmon.kayfT -= TIK; if (m.g) urugli(r, () => m.g.yangila(TIK)); m.tik++; };
  return m;
}

// O'yinchining o'zi o'ynayotgan seans: har tugma yozib boriladi
export function yangiSeans(o) {
  const m = yuritma(o), s = { m, tasma: [], olindi: 0, yozilyapti: false }; let bayt = 0, oxirgiP = -99, oxirgiN = -99, oxirgi = {};
  const yoz = (...h) => { s.tasma.push([m.tik, ...h]); bayt += 14; m.bajar(s.tasma.at(-1)); };
  Object.defineProperties(s, { tik: { get: () => m.tik }, g: { get: () => m.g }, oyin: { get: () => m.oyin } });
  const yangi = () => { if (s.yozilyapti) return; s.tasma = []; s.olindi = 0; bayt = 0; m.tik = 0; oxirgiP = oxirgiN = -99; };
  s.boshla = (oyin, yordam, urug) => { oxirgi = {}; yangi(); yoz('b', oyin, urug ?? floor(Math.random() * 2 ** 31), round((yordam || 0) * 100)); };
  s.hodisa = (...h) => { if (m.g) yoz(...h); };
  s.yop = () => { yangi(); yoz('s'); };
  s.kir = (tur, a, b) => { if (!m.g) return; if (tur === 'k' || tur === 'j') { const x = `${a},${b}`; if (oxirgi[tur] === x) return; oxirgi[tur] = x; } if (tur === 'p') { m.g.kochir?.(a, b); if (m.tik - oxirgiP < 6) return; oxirgiP = m.tik; } if (tur === 'n') { if (m.tik - oxirgiN < 3) return false; oxirgiN = m.tik; } if (a === undefined) yoz(tur); else if (b === undefined) yoz(tur, typeof a === 'number' ? round(a) : a); else yoz(tur, round(a), round(b)); return true; };
  s.kamera = (j, yoniq) => { m.kam = { ...j, yoniq }; if (s.yozilyapti) yoz('c', round(j.x * 1000), round(j.y * 1000), round(j.k * 100), yoniq ? 1 : 0); };
  s.mehmon = (nom, j, kayf = 0) => { if (!nom && !m.mehmon) return; yoz('g', [...(nom || '')].slice(0, 12).join(''), j ? j.kamera | j.bezak << 3 | j.chiroq << 6 | j.quloqchin << 9 : 0, kayf); };
  s.qadam = () => m.yur();
  // Yozish boshlandi: o'yin ketayotgan bo'lsa, boshidan beri bosilgan tugmalar ham kerak (shundan qayta tiklanadi)
  s.yozishniBoshla = () => { if (!m.g) yangi(); if (bayt > 90000 || m.tik > 90000) return false; s.yozilyapti = true; s.olindi = 0; if (!m.g) yoz('s'); s.tasma.push([m.tik, 'z']); s.bosh = m.tik; if (m.kam) s.kamera(m.kam, m.kam.yoniq); return true; };
  s.ol = () => { const l = s.tasma.slice(s.olindi); s.olindi = s.tasma.length; return l; };
  s.qaytar = (l) => { s.olindi -= l.length; };
  s.yozishniTugat = () => { s.yozilyapti = false; m.mehmon = null; };
  return s;
}

// Tasmadan qayta ko'rsatish: video va birovning efiri
export function yangiTakror(o) {
  const m = yuritma(o), t = { m, tasma: [] }; let i = 0;
  Object.defineProperties(t, { tik: { get: () => m.tik }, bosh: { get: () => t.tasma.find((h) => h[1] === 'z')?.[0] ?? t.tasma[0]?.[0] ?? 0 } });
  t.qosh = (l) => { for (const h of l) t.tasma.push(h); };
  t.qadam = () => { while (i < t.tasma.length && t.tasma[i][0] <= m.tik) m.bajar(t.tasma[i++]); m.yur(); };
  t.ga = (tik) => { let k = -1; for (let n = 0; n < t.tasma.length && t.tasma[n][0] <= tik; n++) if ((t.tasma[n][1] === 'b' || t.tasma[n][1] === 's') && (tik < m.tik || t.tasma[n][0] > m.tik)) k = n; if (k >= 0) { i = k; m.g = null; m.tik = t.tasma[k][0]; m.mehmon = null; for (const tur of ['c', 'g']) { const c = t.tasma.slice(0, k).findLast((h) => h[1] === tur); if (c) m.bajar(tur === 'g' ? [...c.slice(0, 4), 0] : c); } } m.jim = true; while (m.tik < tik) t.qadam(); m.jim = false; };
  return t;
}

// O'yin o'zini o'zi o'ynaydi: Steam sahifasida va muqovada ko'rinadi
export function yangiNamoyish(oyin, urugi = 1, m_ = .97) { const m = yuritma(); m.bajar([0, 'b', oyin, urugi, 50]); return { m, qadam() { for (const h of m.g.avto?.(m_) || []) m.bajar([m.tik, ...h]); m.yur(); }, chiz: (x) => m.g.chiz(x) }; }
const suratlar = {};
export function surat(oyin) {
  if (suratlar[oyin]) return suratlar[oyin]; const c = document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d'); x.scale(.5, .5); if (!HAMMA[oyin]) { EK.suhbat(x, 1, { nom: '', kamera: 0 }); return suratlar[oyin] = c; }
  const n = yangiNamoyish(oyin, SURAT[oyin]?.[0] || 7), g = n.m.g; if (g.ol) { g.asbob.operator = 2; g.kam = 2; g.joy(-1.2, 26.9, 2.35, .02); } const kerak = SURAT[oyin]?.[1] || 900; for (let i = 0; i < kerak || (i < kerak + 400 && n.m.g.olikmi?.()); i++) n.qadam(); n.chiz(x); return suratlar[oyin] = c;
}
const SURAT = { kub: [11, 620], nishon: [5, 900], poyga: [9, 700], ilon: [3, 1500], minora: [4, 1500], ritm: [2, 900], penalti: [6, 700], menejer: [5, 1180], kosmos: [8, 1100], omon: [5, 2400], kocha: [21, 90] };

// Birga strimdagi mehmon: yuzi (kamerasi bo'lmasa ismi), nomi va yuborgan harakati uchib chiqadi
export const KAYF = ['😂', '😮', '👏', '🔥', '❤️', '👋'], KAYF_SEK = 2.8;
export function mehmonChiz(x, q, t, joy) {
  const d = q.jihoz.kamera, k = q.kayfT > 0 ? q.kayf : 0, tus = tusi(q.nom), { X, Y, w, h } = yuzJoy(d || 1, joy);
  if (d) yuz(x, d, t + 1.7, { ...q.jihoz, tus, kayf: !k ? 0 : k === 2 ? -1 : 1, gap: k === 6 }, joy);
  else { const g = x.createLinearGradient(X, Y, X + w, Y + h); g.addColorStop(0, '#2b2054'); g.addColorStop(1, '#151029'); x.fillStyle = g; x.beginPath(); x.roundRect(X, Y, w, h, 14); x.fill(); x.fillStyle = `hsl(${tus * 67} 70% 62%)`; x.beginPath(); x.arc(X + w / 2, Y + h * .42, h * .25, 0, 7); x.fill(); matn(x, [...q.nom][0].toUpperCase(), X + w / 2, Y + h * .43, h * .28, '#171028', { t: 'center' }); for (let i = 0; i < 9; i++) { const b = h * (.03 + Math.abs(sin(t * 6 + i) * sin(t * 2.1 + i * 2)) * .09); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(X + w / 2 + (i - 4) * w * .035 - 2, Y + h * .76 - b, w * .016, b * 2); } }
  const s = h / 172; x.font = `800 ${21 * s}px "Segoe UI",Arial,sans-serif`; const n = x.measureText(q.nom).width + 20 * s; x.fillStyle = 'rgba(10,8,24,.78)'; x.beginPath(); x.roundRect(X + 7 * s, Y + h - 35 * s, n, 28 * s, 8 * s); x.fill(); matn(x, q.nom, X + 17 * s, Y + h - 20 * s, 21 * s, '#fff');
  if (k) { const u = 1 - q.kayfT / KAYF_SEK; x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 4; i++) { const v = u * 1.5 - i * .14; if (v <= 0 || v >= 1) continue; x.globalAlpha = v < .15 ? v / .15 : 1 - Math.max(0, v - .6) / .4; x.font = `${(52 - i * 5) * s}px "Segoe UI Emoji","Noto Color Emoji","Apple Color Emoji",sans-serif`; x.fillText(KAYF[k - 1], X + w * (.5 + (i - 1.5) * .2) + sin(v * 9 + i) * 9 * s, Y + h * .25 - v * 120 * s); } x.restore(); }
}

// Mehmon kamerasi strimernikining ro'parasida turadi
const qarshi = (a) => Math.abs(a - .5) < .16 ? .885 : 1 - a;

// Efir yoki video kadri: o'yin, yuz kamerasi va yozuvlar
export function kadrChiz(x, m, h) {
  if (m.g) m.g.chiz(x); else EK.suhbat(x, h.t, { nom: h.nom, ...h.jihoz, kamera: h.kam?.yoniq ? h.jihoz.kamera : 0, gap: h.gap, mehmon: m.mehmon });
  if (m.g && h.kam?.yoniq) yuz(x, h.jihoz.kamera, h.t, { kayf: m.kayf, gap: h.gap, ...h.jihoz }, h.kam); if (m.mehmon) mehmonChiz(x, m.mehmon, h.t, m.g ? { x: qarshi(h.kam?.x ?? .115), y: h.kam?.y ?? .845, k: h.kam?.k || 1 } : { x: SUHBAT2[1], y: .52, k: 1.85 });
  if (h.homiylar?.length) { let X = W / 2 - h.homiylar.length * 130; for (const i of h.homiylar) X += homiyChiz(x, i, X, H - 134, 42) + 12; } if (h.pauza) EK.pauza(x, h.pauza === true ? 'Pauza' : h.pauza); EK.ust(x, { fps: m.g ? h.fps : 0, t: h.t, qotdi: h.qotdi, belgi: h.belgi });
  if (h.chat) h.chat.forEach((c, i) => { const y = 250 + i * 42, s = c.gap.length > 34 ? c.gap.slice(0, 33) + '…' : c.gap; x.font = '800 24px "Segoe UI",Arial,sans-serif'; const w = x.measureText(c.ism).width, w2 = x.measureText(s).width; x.fillStyle = 'rgba(8,6,20,.55)'; x.beginPath(); x.roundRect(24, y - 19, w + w2 + 36, 38, 9); x.fill(); matn(x, c.ism, 36, y, 24, c.rang || '#c4a8ff'); matn(x, s, 46 + w, y, 24, '#fff'); });
  if (h.donat) { const s = `${h.donat.som.toLocaleString('ru')} so'm`; x.font = '800 40px "Segoe UI",Arial,sans-serif'; const w = max(300, x.measureText(s).width + 90, h.donat.ism.length * 17 + 80), g = x.createLinearGradient(0, 80, 0, 190); g.addColorStop(0, '#ffdf7a'); g.addColorStop(1, '#f7a723'); x.fillStyle = g; x.beginPath(); x.roundRect(W / 2 - w / 2, 84, w, 106, 24); x.fill(); matn(x, h.donat.ism, W / 2, 116, 28, '#5a3a06', { t: 'center' }); matn(x, s, W / 2, 158, 40, '#2c1a02', { t: 'center' }); }
}
export const vaqtYoz = (s) => `${floor(max(0, s) / 60)}:${String(floor(max(0, s) % 60)).padStart(2, '0')}`;

// O'yinni boshqarish: kompyuterda va telefonda
export const BOSHQAR = { bos: ['Probel yoki bosish', 'Ekranni bosing'], nishon: ['Sichqoncha bilan nishonga olib bosing', 'Kerakli joyni bosing'], rul: ['A va D, yoki chap va o\'ng strelka', 'Chap yoki o\'ng tomonni bosib turing'], toj: ['W A S D yoki strelkalar', 'Barmoqni kerakli tomonga suring'], yolak: ['D F J K tugmalari', 'To\'rtta tugmani bosing'], kuzat: ['Kema sichqoncha ortidan yuradi', 'Barmoqni suring'], yur: ['W A S D bilan yuring', 'Barmoqni surib yuring'] };
export const TURI = { kub: 'bos', minora: 'bos', nishon: 'nishon', penalti: 'nishon', menejer: 'nishon', poyga: 'rul', ilon: 'toj', ritm: 'yolak', kosmos: 'kuzat', omon: 'yur' };
// «Ekranni bosing» -> «ekranni bosing», «W A S D» o'zgarmaydi
export const kichik = (s) => /^.[a-z']/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
