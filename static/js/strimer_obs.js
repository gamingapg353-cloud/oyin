// «Strimer uyi»: OBS oynasi — mikrofon va kamerani ulash, kamerani istagan joyga qo'yish, efir, video yozish.
// Kichik (ikkinchi yoki uchinchi) ekranda faqat tasvir, holat va eng kerakli tugmalar turadi.
import { yuzJoy } from 'strimer-oyinlar';
import { vaqtYoz } from 'strimer-seans';

const { min, max, hypot, round, abs } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x;

export function yangiObs(y, ich, orta) {
  const { el, son, KAT } = y, kat = y.asosiy, tepa = el('div', 'obs' + (kat ? '' : ' obs--kichik')); ich.append(tepa);
  // Tasvir: tomoshabin nimani ko'rsa shu
  const quti = el('div', 'obs__tasvir'), cv = el('canvas'), x = cv.getContext('2d'), belgi = el('span', 'obs__holat'); cv.width = kat ? 960 : 640; cv.height = cv.width * 9 / 16; cv.setAttribute('aria-label', 'Efir tasviri'); quti.append(cv, belgi); const m = cv.width / 1280;
  let t = 0, chT = 9, sud = null, ustida = false;
  const kamBor = () => y.H.obs.kam && y.H.buyum.kamera > 0, joyi = () => yuzJoy(y.H.buyum.kamera, y.obsJoy());
  const nuqta = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1280, (e.clientY - r.top) / r.height * 720]; };
  const burchak = (q, p) => hypot(p[0] - q.X - q.w, p[1] - q.Y - q.h) < 1280 / max(1, cv.clientWidth) * 26, ichida = (q, p) => p[0] > q.X && p[0] < q.X + q.w && p[1] > q.Y && p[1] < q.Y + q.h;
  const suhbatmi = () => y.I.holat === 'yoq';
  cv.onpointerdown = (e) => {
    if (!kat || !kamBor() || !y.H.obs.kamYoniq || suhbatmi()) return; const p = nuqta(e), q = joyi(); if (burchak(q, p)) sud = { kat: 1, k0: y.H.obs.k, d0: hypot(p[0] - q.X - q.w / 2, p[1] - q.Y - q.h / 2) }; else if (ichida(q, p)) sud = { dx: p[0] - q.X - q.w / 2, dy: p[1] - q.Y - q.h / 2 }; else return; cv.setPointerCapture(e.pointerId); e.preventDefault();
  };
  cv.onpointermove = (e) => {
    const p = nuqta(e), o = y.H.obs; if (!sud) { if (kat && kamBor() && !suhbatmi()) { const q = joyi(); ustida = ichida(q, p) || burchak(q, p); cv.style.cursor = burchak(q, p) ? 'nwse-resize' : ustida ? 'move' : ''; } return; }
    const q = joyi(); if (sud.kat) o.k = clamp(sud.k0 * hypot(p[0] - q.X - q.w / 2, p[1] - q.Y - q.h / 2) / sud.d0, .5, 2.6); else { let a = p[0] - sud.dx, b = p[1] - sud.dy; const Q = 24; if (abs(a - q.w / 2 - 28) < Q) a = q.w / 2 + 28; if (abs(1280 - 28 - a - q.w / 2) < Q) a = 1252 - q.w / 2; if (abs(b - q.h / 2 - 22) < Q) b = q.h / 2 + 22; if (abs(720 - 22 - b - q.h / 2) < Q) b = 698 - q.h / 2; o.x = clamp(a / 1280, 0, 1); o.y = clamp(b / 720, 0, 1); } chT = 9; katta.value = o.k;
  };
  cv.onpointerup = cv.onpointercancel = () => { if (!sud) return; sud = null; const o = y.H.obs; y.obsQoy({ x: o.x, y: o.y, k: o.k }, true); }; cv.onpointerleave = () => { ustida = false; };

  // Tugmalar
  const efirT = el('button', 'tug'), yozT = el('button', 'tug'), holat = el('dl', 'obs__son'); efirT.type = yozT.type = 'button'; efirT.onclick = () => y.I.efir ? y.efirTugat() : y.efirBoshla(); yozT.onclick = () => y.I.yozuv ? y.yozuvTugat() : y.yozuvBoshla();
  const almash = (yoniq, nom, f) => { const b = el('button', 'almash'); b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', !!yoniq); b.setAttribute('aria-label', nom); b.append(el('i')); b.onclick = f; return b; };
  const manbalar = el('div', 'obs__manba'), nomF = el('form', 'obs__nom'), nomI = el('input'); nomI.maxLength = 60; nomI.placeholder = 'Strim nomi (masalan: Rekord qilamiz!)'; nomI.setAttribute('aria-label', 'Strim nomi'); nomF.append(nomI); nomI.value = y.H.obs.nom; const nomSaqla = () => { const s = nomI.value.trim(); if (s !== y.H.obs.nom) y.obsQoy({ nom: s }, true).then(() => { nomI.value = y.H.obs.nom; }); }; nomI.onchange = nomSaqla; nomF.onsubmit = (e) => { e.preventDefault(); nomI.blur(); };
  const katta = el('input'); katta.type = 'range'; katta.min = .5; katta.max = 2.6; katta.step = .05; katta.setAttribute('aria-label', "Kamera kattaligi"); katta.oninput = () => { y.H.obs.k = +katta.value; chT = 9; }; katta.onchange = () => y.obsQoy({ k: +katta.value }, true);
  const JOY = [['Chap tepa', .115, .16], ["O'ng tepa", .885, .22], ['Chap past', .115, .845], ["O'ng past", .885, .845]];
  function manba(s, nom, ulangan, yoniq, kalit, izoh) {
    const d = el('div', 'manba' + (ulangan && yoniq ? ' bor' : '')), t_ = el('div'); t_.append(el('b', '', nom), el('small', '', izoh)); d.append(t_);
    if (!y.H.buyum[s]) { const b = el('button', 'tug tug--kichik', "Do'kondan olish"); b.type = 'button'; b.onclick = () => y.dokon(s); d.append(b); }
    else if (!ulangan) { const b = el('button', 'tug tug--kichik tug--asosiy', 'Ulash'); b.type = 'button'; b.dataset.ula = s; b.onclick = async () => { b.disabled = true; await y.obsQoy({ [kalit]: true, [kalit + 'Yoniq']: true }); y.chal('tiq'); y.xabar(`${nom} ulandi`, 'zor'); }; d.append(b); }
    else d.append(almash(yoniq, nom, () => { y.chal('kalit'); y.obsQoy({ [kalit + 'Yoniq']: !yoniq }); })); return d;
  }
  function manbaChiz() {
    const o = y.H.obs, b = y.H.buyum, oyin = y.I.oyin, l = []; const oy = el('div', 'manba' + (oyin ? ' bor' : '')), q = el('div'); q.append(el('b', '', "O'yin"), el('small', '', oyin ? y.O[oyin].nom : "Steam'dan oching. O'yinsiz ham gaplashib o'tirsa bo'ladi")); oy.append(q); if (kat) { const s = el('button', 'tug tug--kichik', oyin ? "O'yinga qaytish" : 'Steam'); s.type = 'button'; s.onclick = () => oyin ? y.davom() : y.och('steam'); oy.append(s); } l.push(oy);
    l.push(manba('kamera', 'Kamera', o.kam, o.kamYoniq, 'kam', b.kamera ? KAT.kamera.d[b.kamera].nom : "Hali yo'q"), manba('mikrofon', 'Mikrofon', o.mik, o.mikYoniq, 'mik', b.mikrofon ? KAT.mikrofon.d[b.mikrofon].nom : 'Notebook mikrofoni: ovoz past'));
    for (const [k, nom, izoh] of [['donat', 'Donat oynasi', 'Donat kelsa tasvirda chiqadi'], ['chat', 'Chat tasvirda', "Oxirgi xabarlar tomoshabinga ko'rinadi"], ['homiy', 'Homiylar belgisi', "Shartnoma bo'lsa, pastda belgisi chiqadi"]]) { const d = el('div', 'manba' + (o[k] ? ' bor' : '')), n = el('div'); n.append(el('b', '', nom), el('small', '', izoh)); d.append(n, almash(o[k], nom, () => { y.chal('kalit'); y.obsQoy({ [k]: !o[k] }); })); l.push(d); }
    if (kamBor() && o.kamYoniq) { const d = el('div', 'manba manba--joy'), n = el('div', 'joylar'), s = el('label', '', 'Kattaligi'); katta.value = o.k; s.append(katta); for (const [nom, a, c] of JOY) { const e = el('button', abs(o.x - a) < .02 && abs(o.y - c) < .02 ? 'shu' : ''); e.type = 'button'; e.title = nom; e.setAttribute('aria-label', `Kamera: ${nom}`); const i = el('i'); i.style.left = a * 100 + '%'; i.style.top = c * 100 + '%'; e.append(i); e.onclick = () => { y.chal('tugma'); y.obsQoy({ x: a, y: c }); }; n.append(e); } d.append(el('b', '', 'Kamera joyi'), el('small', '', 'Tasvirda surib ham qo\'yasiz'), n, s); l.push(d); }
    manbalar.replaceChildren(...l);
  }
  function holatChiz() {
    const e = y.I.efir, z = y.I.yozuv; efirT.className = 'tug ' + (e ? 'tug--qizil' : 'tug--asosiy'); efirT.textContent = e ? 'Efirni tugatish' : 'Efirga chiqish'; efirT.disabled = !!z || e?.bosqich === 'sanoq'; yozT.className = 'tug' + (z ? ' tug--qizil' : ''); yozT.textContent = z ? `To'xtatish ${vaqtYoz(y.yozuvSek())}` : kat ? 'Video yozish' : 'Yozish'; yozT.disabled = !!e;
    belgi.textContent = e ? (e.bosqich === 'oyin' ? 'JONLI' : 'Tayyorlanmoqda') : z ? 'YOZILYAPTI' : "Ko'rinishi"; belgi.className = 'obs__holat' + (e || z ? ' jonli2' : '');
    const s = e ? [['Tomoshabin', son(e.odam)], ['Donat', son(e.som)], ['Qoldi', vaqtYoz(e.qol ?? e.davom)]] : z ? [['Yozildi', vaqtYoz(y.yozuvSek())], ["Ko'pi", vaqtYoz(z.sek)], ['Qiziqish', round(y.I.hype)]] : [['Strim sifati', `${round(min(1, y.H.pc.sifat / y.D.sifatEng) * 100)}%`], ['FPS', y.I.oyin ? y.H.pc.fps[y.I.oyin] : '—'], ['Obunachi', son(y.H.obuna)]]; holat.replaceChildren(...s.map(([a, b]) => { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); return d; }));
  }
  const tugmalar = el('div', 'obs__tug'); tugmalar.append(efirT, yozT); const yon = el('div', 'obs__yon'), chap = el('div', 'obs__chap'); if (kat) { orta.append(tugmalar); chap.append(quti, nomF, holat, el('p', 'obs__izoh', "Efir tugagach, u o'zi video bo'lib YouTube kanalingizga tushadi.")); yon.append(el('h3', '', 'Manbalar'), manbalar); tepa.append(chap, yon); } else { tepa.append(quti, holat, tugmalar); }
  const chiz = () => { x.setTransform(m, 0, 0, m, 0, 0); y.chiqish(x, y.vaqt(), true); if (kat && kamBor() && y.H.obs.kamYoniq && !suhbatmi() && (sud || ustida || y.barmoq)) { const q = joyi(); x.strokeStyle = '#c6ff4a'; x.lineWidth = 4; x.setLineDash([14, 9]); x.strokeRect(q.X - 6, q.Y - 6, q.w + 12, q.h + 12); x.setLineDash([]); x.fillStyle = '#c6ff4a'; x.beginPath(); x.arc(q.X + q.w + 3, q.Y + q.h + 3, 13, 0, 7); x.fill(); } };
  const yangila = () => { if (kat) manbaChiz(); holatChiz(); if (document.activeElement !== nomI) nomI.value = y.H.obs.nom; chT = 9; };
  yangila();
  return { yangila, och() { yangila(); }, kor(k) { if (k) yangila(); }, kadr(dt) { t += dt; chT += dt; if (chT > (sud ? 0 : kat ? 1 / 24 : 1 / 14)) { chT = 0; chiz(); } if (t > .5) { t = 0; holatChiz(); } } };
}
