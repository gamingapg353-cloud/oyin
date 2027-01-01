// «Strimer uyi»: qisqa videolar. Ular ham rasm fayli emas, o'yin yozuvining 8-20 soniyalik bo'lagi: brauzer o'sha joyni tik (9:16) kadrda qayta o'ynatadi.
// lenta() — surib ko'riladigan lenta, kesish() — uzun videodan eng qizig'ini topib kesib olish.
import { yangiTakror, mehmonChiz, vaqtYoz, surat } from 'strimer-seans';
import { YUZ, yuzJoy, yuz, homiyChiz, EK } from 'strimer-oyinlar';

const { min, max, round, floor, abs } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, W = 1280, H = 720, TW = 540, TH = 960, PI2 = 7;
// Tik kadrda o'yinning qaysi joyi ko'rinsin (1280 dan): qolganlarida o'rtasi
const MARKAZ = { kub: 505 }, ERGASH = new Set(['nishon', 'kosmos']);

// Yuz kamerasini berilgan to'rtburchakka to'ldirib chizish
function katak(x, X, Y, w, h, d, f, past) { const j = yuzJoy(d, { x: .5, y: .5, k: 1 }), s = max(w / j.w, h / j.h); x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.translate(X + w / 2 - (j.X + j.w / 2) * s, past ? Y + h - (j.Y + j.h) * s : Y + h / 2 - (j.Y + j.h / 2) * s); x.scale(s, s); f({ x: .5, y: .5, k: 1 }); x.restore(); }
// x — 540x960 tuval. h: {t, jihoz, kam, homiylar, nom}. holat — kameraning sekin surilishi
export function tikKadr(x, m, h, holat = {}) {
  const kam = h.kam?.yoniq && h.jihoz.kamera, q = m.mehmon, bor = kam || q, tepa = bor ? 318 : 0, bal = TH - tepa, s = m.g ? bal / H : 1;
  x.fillStyle = '#0b0914'; x.fillRect(0, 0, TW, TH);
  if (m.g) {
    const yarim = TW / s / 2, n = clamp(ERGASH.has(m.oyin) && m.kx !== undefined ? m.kx : MARKAZ[m.oyin] ?? 640, yarim, W - yarim); holat.cx = holat.cx === undefined ? n : holat.cx + (n - holat.cx) * .06;
    x.save(); x.beginPath(); x.rect(0, tepa, TW, bal); x.clip(); x.translate(TW / 2 - holat.cx * s, tepa); x.scale(s, s); m.g.chiz(x); x.restore();
  } else if (!bor) { x.save(); x.translate(TW / 2 - 640 * 1.1, 80); x.scale(1.1, 1.1); EK.suhbat(x, h.t, { nom: h.nom, ...h.jihoz, kamera: 0 }); x.restore(); }
  if (bor) {
    const bal2 = m.g ? tepa : TH, l = []; if (kam) l.push((j) => yuz(x, h.jihoz.kamera, h.t, { kayf: m.kayf, ...h.jihoz }, j)); if (q) l.push((j) => mehmonChiz(x, q, h.t, j)); const D = [h.jihoz.kamera || 1, q?.jihoz.kamera || 1], yon = m.g ? 1 : 0;
    l.forEach((f, i) => { const d = kam ? D[i] : D[1]; if (yon) katak(x, i * TW / l.length, 0, TW / l.length, bal2, d, f, q && i === l.length - 1); else katak(x, 0, i * TH / l.length, TW, TH / l.length, d, f); }); if (m.g) { x.fillStyle = '#c6ff4a'; x.fillRect(0, tepa - 3, TW, 6); }
  }
  if (h.homiylar?.length) { let X = 20; for (const i of h.homiylar.slice(0, 2)) X += homiyChiz(x, i, X, tepa + 20, 40) + 10; }
}
// Kanal sahifasidagi kichik karta
export function qisqaRasm(v) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 270; c.height = 480; x.drawImage(surat(v.oyin), 185, 0, 203, 360, 0, 0, 270, 480); const g = x.createLinearGradient(0, 240, 0, 480); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.85)'); x.fillStyle = g; x.fillRect(0, 0, 270, 480); return c; }

// ================================================================ Lenta
// o: {tug, avatar, obunaTug, tasmaOch, bor, ovoz, eskimi} — strimer_youtube.js dagi yordamchilar. Qaytaradi: {kadr(dt), yur}
export async function lenta(y, tana, o, boshVideo) {
  const { el, son } = y; const r = await y.api('/qisqa'); if (o.eskimi()) return null;
  if (!r.qisqa.length) { const d = el('div', 'qisqa__yoq'); d.append(el('h2', '', "Hali qisqa video yo'q"), el('p', '', "Strim yoki yozuvingizning eng zo'r 8-20 soniyasini kesib oling: birinchisi sizniki bo'lsin."), o.tug('Kanalimga o\'tish', () => o.bor({ k: 'studiya' }), 'tug--asosiy')); tana.replaceChildren(d); return null; }
  let l = r.qisqa, i = max(0, l.findIndex((v) => v.id === boshVideo)), tk = null, oxir = 0, bosh = 0, t = 0, holat = {}, band = false, korT = 0;
  const q = el('div', 'qisqa'), ek = el('div', 'qisqa__ek'), cv = el('canvas'), x = cv.getContext('2d'), past = el('div', 'qisqa__past'), yon = el('div', 'qisqa__yon'), chiziq = el('i', 'qisqa__chiziq'), nav = el('div', 'qisqa__nav'); cv.width = TW; cv.height = TH;
  const tp = o.tug('↑', () => surish(-1)), ps = o.tug('↓', () => surish(1)); tp.setAttribute('aria-label', 'Oldingi video'); ps.setAttribute('aria-label', 'Keyingi video'); nav.append(tp, ps); ek.append(cv, chiziq, past, yon); q.append(ek, nav); tana.replaceChildren(q); q.tabIndex = 0;
  const P = { yur: true, kadr };
  async function och() {
    const v = l[i], n = i; band = true; korT = 0; tk = null; x.fillStyle = '#0b0914'; x.fillRect(0, 0, TW, TH); tp.disabled = !i; ps.disabled = i >= l.length - 1; panel(v); let tasma; try { tasma = await o.tasmaOch(v.tasma); } catch { band = false; return surish(1); } if (n !== i || o.eskimi()) return;
    tk = yangiTakror({ ovoz: o.ovoz }); tk.qosh(tasma); bosh = v.dan; oxir = v.tik; holat = {}; tk.ga(bosh); t = 0; P.yur = true; band = false; chiz();
  }
  function panel(v) {
    const a = el('button', 'qisqa__kanal'); a.type = 'button'; a.append(o.avatar(v.kanal, 34), el('b', '', v.kanal)); a.onclick = () => o.bor({ k: 'kanal', kim: v.kim }); const b = el('div', 'vqator'); b.append(a); if (!v.men) b.append(o.obunaTug(v.kim, v.azo, (z) => { for (const w of l) if (w.kim === v.kim) w.azo = z.azo; panel(v); })); past.replaceChildren(b, el('p', '', v.nom));
    const t_ = (belgi, yozuv, f, sinf = '') => { const d = el('button', sinf); d.type = 'button'; d.append(el('span', '', belgi), el('small', '', yozuv)); d.onclick = f; return d; };
    const lay = t_('👍', son(v.layk), async () => { if (v.men) return; try { const z = await y.api('/yt/layk', { video: v.id }); v.layk = z.layk; v.laykim = z.laykim; y.chal(z.laykim ? 'yaxshi' : 'tugma'); if (l[i] === v) panel(v); } catch (e) { y.xabar(e.message, 'xato'); } }, v.laykim ? 'shu' : ''); lay.setAttribute('aria-label', 'Layk');
    const izoh = t_('💬', 'Izoh', () => o.bor({ k: 'video', id: v.id })); yon.replaceChildren(lay, izoh, t_('👁', son(v.kor), () => {}));
  }
  function surish(k) { const n = clamp(i + k, 0, l.length - 1); if (n === i || band && tk) return; i = n; y.chal('tugma'); ek.animate([{ transform: `translateY(${k > 0 ? 60 : -60}px)`, opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 230, easing: 'cubic-bezier(.2,.8,.2,1)' }); och(); }
  const chiz = () => { const v = l[i]; if (tk) tikKadr(x, tk.m, { t: y.vaqt(), nom: v.kanal, jihoz: v.jihoz, kam: tk.m.kam || { x: v.obs.x, y: v.obs.y, k: v.obs.k, yoniq: v.obs.kam }, homiylar: v.homiylar }, holat); if (!P.yur) { x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.arc(TW / 2, TH / 2, 54, 0, PI2); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(TW / 2 - 17, TH / 2 - 26); x.lineTo(TW / 2 + 28, TH / 2); x.lineTo(TW / 2 - 17, TH / 2 + 26); x.fill(); } };
  function kadr(dt) {
    if (!tk || !P.yur) return; t = min(t + dt, .1); let n = 0; while (t >= 1 / 60) { t -= 1 / 60; tk.qadam(); n = 1; } if (tk.tik >= oxir) { tk = tk && qayta(); return; } if (n) { chiz(); chiziq.style.transform = `scaleX(${clamp((tk.tik - bosh) / (oxir - bosh), 0, 1)})`; }
    korT += dt; if (korT > 2.5 && !l[i].korildi) { l[i].korildi = 1; if (!l[i].men) y.api('/qisqa/kor', { video: l[i].id }).catch(() => {}); }
  }
  const qayta = () => { const e = yangiTakror({ ovoz: o.ovoz }); e.qosh(tk.tasma); e.ga(bosh); holat = {}; return e; };
  // Surish: g'ildirak, strelka va barmoq. Bosilsa — pauza
  let gT = 0, p0 = null; ek.addEventListener('wheel', (e) => { e.preventDefault(); if (performance.now() - gT < 450 || abs(e.deltaY) < 8) return; gT = performance.now(); surish(e.deltaY > 0 ? 1 : -1); }, { passive: false });
  cv.onpointerdown = (e) => { p0 = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointerup = (e) => { if (!p0) return; const d = e.clientY - p0[1], u = abs(d) + abs(e.clientX - p0[0]); p0 = null; if (abs(d) > 46) return surish(d < 0 ? 1 : -1); if (u < 9) { P.yur = !P.yur; chiz(); } }; cv.onpointercancel = () => { p0 = null; };
  q.onkeydown = (e) => { if (e.code === 'ArrowDown' || e.code === 'ArrowUp') { e.preventDefault(); surish(e.code === 'ArrowDown' ? 1 : -1); } else if (e.code === 'Space' && e.target === q) { e.preventDefault(); P.yur = !P.yur; chiz(); } };
  och(); q.focus({ preventScroll: true }); return P;
}

// ================================================================ Yozuvdan kesish
export async function kesish(y, tana, o, id) {
  const { el } = y, [KAM, KOP] = y.D.qisqa, r = await y.api('/yt/video/' + id); if (o.eskimi()) return null; if (!r.tasma) { tana.replaceChildren(o.orqa(), el('p', 'bosh', "Bu videoning yozuvi eskirgan, undan qisqa video chiqmaydi.")); return null; }
  const tasma = await o.tasmaOch(r.tasma), bosh = tasma.find((h) => h[1] === 'z')?.[0] ?? tasma[0]?.[0] ?? 0, oxir = r.tik, jami = max(KAM, floor((oxir - bosh) / 60)); if (o.eskimi()) return null;
  let sek = min(15, jami, KOP), dan = 0, tk = null, holat = {}, t = 0, topildi = null, sud = null, tegdi = false; const P = { yur: true, kadr };
  const d = el('div', 'kes'), cv = el('canvas', 'kes__rasm'), x = cv.getContext('2d'), ong = el('div', 'kes__ong'), yol = el('div', 'kes__yol'), oyna = el('div', 'kes__oyna'), graf = el('canvas'), joylar = el('div', 'vqator'), vaqt = el('small'), uz = el('input'), f = el('form', 'jforma'), i = el('input'), b = el('button', 'tug tug--asosiy', 'Chiqarish'); cv.width = TW; cv.height = TH; graf.width = 600; graf.height = 52;
  uz.type = 'range'; uz.min = KAM; uz.max = min(KOP, jami); uz.value = sek; uz.setAttribute('aria-label', 'Uzunligi'); i.maxLength = 60; i.placeholder = 'Qisqa video nomi'; i.setAttribute('aria-label', 'Qisqa video nomi'); i.value = r.video.nom.slice(0, 60); f.append(i, b); oyna.append(el('i')); yol.append(graf, oyna); yol.tabIndex = 0; yol.setAttribute('role', 'slider'); yol.setAttribute('aria-label', 'Qaysi joyidan');
  ong.append(el('h2', '', 'Qisqa video yasash'), el('p', '', "Ramkani suring: qaysi joy chiqishi videoda ko'rinib turadi."), yol, vaqt, el('h3', '', "Eng qizig'i"), joylar, el('h3', '', 'Uzunligi'), uz, f); d.append(cv, ong); tana.replaceChildren(o.orqa(), d); joylar.append(el('small', '', 'Qidirilyapti…'));
  const joy = () => { const a = dan / jami * 100, c = sek / jami * 100; oyna.style.left = a + '%'; oyna.style.width = c + '%'; yol.setAttribute('aria-valuenow', round(dan)); yol.setAttribute('aria-valuemax', jami); vaqt.textContent = `${vaqtYoz(dan)} — ${vaqtYoz(dan + sek)} (${sek} soniya)`; };
  const boshla = () => { dan = clamp(dan, 0, max(0, jami - sek)); joy(); const e = yangiTakror({ ovoz: o.ovoz }); e.qosh(tasma); e.ga(bosh + round(dan * 60)); tk = e; holat = {}; t = 0; };
  function kadr(dt) { topish(); if (!tk || sud) return; t = min(t + dt, .1); let n = 0; while (t >= 1 / 60) { t -= 1 / 60; tk.qadam(); n = 1; } if (n) { const k0 = { x: r.obs.x, y: r.obs.y, k: r.obs.k, yoniq: r.obs.kam }; tikKadr(x, tk.m, { t: y.vaqt(), nom: r.video.kanal, jihoz: r.jihoz, kam: tk.m.kam || k0, homiylar: r.homiylar }, holat); oyna.firstChild.style.left = clamp((tk.tik - bosh - dan * 60) / (sek * 60) * 100, 0, 100) + '%'; } if (tk.tik >= bosh + (dan + sek) * 60) boshla(); }
  // Eng qizig'ini topish: yozuv tovushsiz tez aylantiriladi va har soniyada nima bo'lgani yozib boriladi
  const ball = new Float32Array(jami + 1); let qid = yangiTakror({ hodisa: (v, tur) => { const s = floor((qid.tik - bosh) / 60); if (s >= 0 && s <= jami) ball[s] += tur === 'zor' ? 9 : tur ? 3 : max(0, v); } }); qid.qosh(tasma); qid.m.jim = true;
  function topish() {
    if (!qid) return; const t0 = performance.now(); while (qid.tik < oxir && performance.now() - t0 < 7) for (let n = 0; n < 30 && qid.tik < oxir; n++) qid.qadam(); if (qid.tik < oxir) return; qid = null; const z = graf.getContext('2d'), eng = max(1, ...ball); ball.forEach((v, n) => { z.fillStyle = `rgba(198,255,74,${.25 + .75 * v / eng})`; const h = 4 + v / eng * 46; z.fillRect(n / (jami + 1) * 600, 52 - h, max(1, 600 / (jami + 1) - 1), h); });
    topildi = []; const S = min(15, jami); const w = []; for (let a = 0; a + S <= jami; a++) { let s = 0; for (let n = 0; n < S; n++) s += ball[a + n] * (n > S * .35 ? 1.25 : 1); w.push([s, a]); } w.sort((a, c) => c[0] - a[0]); for (const [s, a] of w) { if (topildi.length > 2 || !s && topildi.length) break; if (topildi.every((q) => abs(q - a) >= S)) topildi.push(a); }
    joylar.replaceChildren(...topildi.map((a, n) => o.tug(`${n + 1}. ${vaqtYoz(a)}`, () => { dan = a; boshla(); y.chal('tugma'); }, 'tug--kichik'))); if (topildi.length) { if (!tegdi) { dan = topildi[0]; boshla(); } } else joylar.append(el('small', '', "Alohida joy topilmadi, o'zingiz tanlang"));
  }
  const sur = (e) => { const q = yol.getBoundingClientRect(); dan = clamp((e.clientX - q.left) / q.width * jami - sek / 2, 0, jami - sek); joy(); }; yol.onpointerdown = (e) => { sud = 1; tegdi = true; yol.setPointerCapture(e.pointerId); sur(e); }; yol.onpointermove = (e) => { if (sud) sur(e); }; yol.onpointerup = yol.onpointercancel = () => { if (sud) { sud = null; dan = round(dan); boshla(); } }; yol.onkeydown = (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.code]; if (!k) return; e.preventDefault(); dan = round(dan) + k; boshla(); };
  uz.oninput = () => { sek = +uz.value; dan = clamp(dan, 0, jami - sek); joy(); }; uz.onchange = boshla;
  f.onsubmit = async (e) => { e.preventDefault(); b.disabled = true; try { const z = await y.api('/qisqa', { video: id, title: i.value, dan: bosh + round(dan) * 60, sek }); y.chal('rekord'); y.xabar('Qisqa video chiqdi!', 'zor'); o.bor({ k: 'qisqa', id: z.video }); } catch (x_) { y.xabar(x_.message, 'xato'); } b.disabled = false; };
  boshla(); return P;
}
