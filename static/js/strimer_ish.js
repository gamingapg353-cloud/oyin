// «Strimer uyi»: kompyuterda nima bo'lsa shu yerda — ish stoli, uch ekran, o'yin seansi, pauza, efir, chat va OBS yozuvi.
// Oynalar: strimer_youtube.js, strimer_steam.js, strimer_obs.js. O'yinning yurishi va yozib olinishi: strimer_seans.js.
// strimer.js bu modulga `c` (sahna, api, xabar...) beradi va har kadrda yur(dt) ni chaqiradi.
import { EK, belgiChiz } from 'strimer-oyinlar';
import { yangiSeans, kadrChiz, vaqtYoz, kichik, BOSHQAR } from 'strimer-seans';
import { GAP, SAVOL, JAVOB, ismRang } from 'strimer-gap';
import { chal, ovozBoshla } from 'strimer-ovoz';
import { yangiYoutube } from 'strimer-youtube';
import { yangiSteam } from 'strimer-steam';
import { yangiObs } from 'strimer-obs';
import { yangiStudio, ovozChiz } from 'strimer-studio';

const { min, max, floor, round, random, abs, hypot, atan2, PI, log10 } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, tanla = (l) => l[floor(random() * l.length)], kut = (s) => new Promise((r) => setTimeout(r, s * 1000));

export const BELGI = { youtube: 'YouTube', steam: 'Steam', obs: 'OBS', studio: 'Studio' };

export function yangiIsh(c) {
  const { D, KAT, $, el, son, api, xabar, barmoq } = c, O = D.oyinlar;
  // holat: yoq | yukla | oyin. korin: monitorda o'yinmi yoki ish stoli
  const I = { oyin: '', holat: 'yoq', yukT: 0, korin: 'stol', pauza: false, chatda: false, hype: 30, hypeJ: 0, hypeN: 0, efir: null, yozuv: null, band: false, qotT: 9, qotdi: 0, gapT: 0, acc: 0, nx: 640, ny: 400 };
  const kuch = (s) => KAT[s].d[c.H.buyum[s]].k, tegishli = () => ['otir', 'efir'].includes(c.rejim);
  const seans = yangiSeans({ ovoz: (...a) => { if (!toxtaganmi()) chal(...a); }, hodisa });
  const toxtaganmi = () => I.holat === 'oyin' && (I.pauza || I.korin !== 'oyin' || I.chatda || !tegishli());
  const obsJoy = () => ({ x: c.H.obs.x, y: c.H.obs.y, k: c.H.obs.k }), kamYoniq = () => c.H.obs.kam && c.H.obs.kamYoniq && c.H.buyum.kamera > 0;
  const jihoz = () => { const b = c.H.buyum; return { kamera: b.kamera, bezak: b.bezak, chiroq: b.chiroq, quloqchin: b.quloqchin }; };
  const fps = () => I.holat === 'oyin' ? c.H.pc.fps[I.oyin] : 60;

  // ================================================================ Ekranlar va oynalar
  const E = { 1: { d: $('ekr1'), ilova: null }, 2: { d: $('ekr2'), ilova: null }, 3: { d: $('ekr3'), ilova: null } }, oynalar = {}, YASA = { youtube: yangiYoutube, steam: yangiSteam, obs: yangiObs, studio: yangiStudio };
  for (const n of [2, 3]) { let q = null; try { q = localStorage.getItem('strimer-ekran' + n); } catch { /* xotira yopiq */ } E[n].ilova = YASA[q] ? q : n === 2 ? 'obs' : 'youtube'; }
  const nechta = () => 1 + c.yonSoni();
  const belgi = (nom, s) => { const k = document.createElement('canvas'), q = 2; k.width = k.height = s * q; k.style.width = k.style.height = s + 'px'; k.className = 'belgi'; belgiChiz(k.getContext('2d'), nom, 0, 0, s * q); return k; };
  const nusxa = (a, b) => Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(a), ...Object.getOwnPropertyDescriptors(b) });   // H o'zgarganda oyna ham yangisini ko'radi
  const ilovaCtx = (n) => nusxa(yordam, { ekran: n, asosiy: n === 1, yop: () => yop(n), och: (nom, arg) => och(nom, arg), boshqaEkran: (nom, arg) => och(nom, arg, 1) });
  function oyna(nom, n) {
    const k = nom + n; if (oynalar[k]) return oynalar[k]; const r = el('section', `ilova ilova--${nom}`), b = el('header', 'ilova__bosh'), ich = el('div', 'ilova__ich'), x = el('button', 'ilova__x', n === 1 ? '✕' : ''); r.setAttribute('aria-label', BELGI[nom]); x.type = 'button'; x.setAttribute('aria-label', 'Yopish'); x.onclick = () => yop(n);
    b.append(belgi(nom, n === 1 ? 22 : 18), el('b', '', BELGI[nom]), el('span', 'ilova__orta')); if (n === 1) b.append(x); else b.append(almash(nom, n)); r.append(b, ich); r.hidden = true; (n === 1 ? $('oynalar') : E[n].d).append(r); const o = oynalar[k] = { nom, n, r, orta: b.children[2], i: null, kor: false }; o.i = YASA[nom](ilovaCtx(n), ich, o.orta); return o;
  }
  // Yon ekranda qaysi oyna turishini tanlash
  function almash(nom, n) { const d = el('span', 'ilova__almash'); for (const k of ['obs', 'youtube', 'studio', 'steam']) { const b = el('button', k === nom ? 'shu' : ''); b.type = 'button'; b.title = BELGI[k]; b.setAttribute('aria-label', `${n}-ekranda ${BELGI[k]}`); b.append(belgi(k, 18)); b.onclick = () => { if (k === nom) return; chal('tugma'); yonQoy(n, k); try { localStorage.setItem('strimer-ekran' + n, k); } catch { /* xotira yopiq */ } c.qayta(); }; d.append(b); } return d; }
  const korsat = (o, k) => { if (o.kor === k) return; o.kor = k; o.r.hidden = !k; o.i.kor?.(k); };
  function yonQoy(n, nom) { E[n].ilova = nom; for (const k in YASA) if (oynalar[k + n]) korsat(oynalar[k + n], k === nom && E[n].kor); if (nom && E[n].kor) korsat(oyna(nom, n), true); body(); }
  function och(nom, arg, n = 1) {
    if (n > nechta()) n = 1; chal('tugma'); if (n > 1) { yonQoy(n, nom); c.qayta(); return oynalar[nom + n].i.och?.(arg); }
    if (I.holat === 'oyin' && I.korin === 'oyin') I.pauza = false; I.korin = 'stol'; E[1].ilova = nom; const o = oyna(nom, 1); for (const k in YASA) if (k !== nom && oynalar[k + 1]) korsat(oynalar[k + 1], false); korsat(o, true); if (arg !== undefined || !o.ochilgan) o.i.och?.(arg); o.ochilgan = 1; stolYangila();
  }
  function yop(n = 1) { if (n > 1) return; const o = E[1].ilova && oynalar[E[1].ilova + 1]; if (o) korsat(o, false); E[1].ilova = null; chal('tugma'); if (I.holat !== 'yoq' && I.tor) return davom(); stolYangila(); }
  const ich = (f) => { for (const k in oynalar) if (oynalar[k].kor) oynalar[k].i[f]?.(); };

  // Ish stoli: belgilar va pastdagi qator
  const stol = $('stol'), panel = $('panel1'); const belgilar = el('div', 'stol__belgi');
  for (const k in BELGI) { const b = el('button'); b.type = 'button'; b.append(belgi(k, 76), el('span', '', BELGI[k])); b.onclick = () => { ovozBoshla(); och(k); }; b.dataset.ilova = k; belgilar.append(b); } stol.prepend(belgilar);
  const pBosh = el('button', 'panel__stol', 'Ish stoli'), pIl = el('div', 'panel__il'), pOyin = el('button', 'panel__oyin'), pHolat = el('span', 'panel__holat'), pSoat = el('time', 'panel__soat'); pBosh.type = pOyin.type = 'button'; pBosh.onclick = () => yop(1); pOyin.onclick = davom; for (const k in BELGI) { const b = el('button'); b.type = 'button'; b.title = BELGI[k]; b.setAttribute('aria-label', BELGI[k]); b.dataset.ilova = k; b.append(belgi(k, 24)); b.onclick = () => E[1].ilova === k ? yop(1) : och(k); pIl.append(b); } panel.append(pBosh, pIl, pOyin, el('span', 'bosh'), pHolat, pSoat);
  function body() {
    const b = document.body.dataset, e0 = b.ish; b.ish = I.korin === 'oyin' && I.holat !== 'yoq' ? 'oyin' : 'stol'; if (I.tor && e0 !== b.ish) queueMicrotask(c.joyla); b.ilova = E[1].ilova || ''; if (I.efir) b.efir = I.efir.bosqich; else delete b.efir; if (I.yozuv) b.yozuv = 1; else delete b.yozuv; b.ekran = nechta(); b.chat = [2, 3].some((n) => n <= nechta() && E[n].ilova === 'youtube') ? 'yon' : 'hud';
    $('pauza').hidden = !(I.pauza && I.korin === 'oyin' && I.holat === 'oyin' && tegishli() && !I.chatda); b.boshqar = seans.g?.boshqar || ''; b.pauza = toxtaganmi() ? 1 : ''; if (c.rejim === 'otir') c.muhit(b.ish === 'oyin' ? .15 : .3, .035);
  }
  function stolYangila() {
    body(); for (const b of pIl.children) b.classList.toggle('shu', b.dataset.ilova === E[1].ilova); pBosh.classList.toggle('shu', !E[1].ilova); pOyin.hidden = I.holat === 'yoq'; if (I.holat !== 'yoq') pOyin.textContent = `${O[I.oyin].nom} — davom etish`; const s = new Date(); pSoat.textContent = `${String(s.getHours()).padStart(2, '0')}:${String(s.getMinutes()).padStart(2, '0')}`;
    const y = Object.entries(c.H.kutub.disk).map(([o, t]) => [o, qoldi(o)]).filter((q) => q[1] > 0)[0]; pHolat.textContent = I.efir ? `Jonli · ${son(I.efir.odam)} kishi` : I.yozuv ? `Yozilyapti ${vaqtYoz(yozuvSek())}` : y ? `${O[y[0]].nom} yuklanyapti ${floor(yukFoiz(y[0]) * 100)}%` : ''; pHolat.className = 'panel__holat' + (I.efir || I.yozuv ? ' jonli2' : '');
    const n = c.H.obuna && c.kutilgan() ? 1 : 0; belgilar.firstChild.dataset.son = n || ''; pIl.firstChild.dataset.son = n || '';
  }
  // Yuklab olish: server qachon tugashini aytgan, brauzer sanab boradi
  let diskVaqt = performance.now(); const qoldi = (o) => max(0, (c.H.kutub.disk[o] ?? 0) - (performance.now() - diskVaqt) / 1000), yukFoiz = (o) => { const s = c.H.kutub.sek[o] || 1; return clamp(1 - qoldi(o) / s, 0, 1); }, ornatilgan = (o) => o in c.H.kutub.disk && qoldi(o) <= 0;
  const YUKLANGAN = new Set(Object.keys(c.H.kutub.disk).filter((o) => c.H.kutub.disk[o] <= 0));

  // Monitorlarning ekrandagi joyi (strimer.js hisoblab beradi). Kichik ekranda oynalar butun ekranga ochiladi
  function joyla(j) {
    I.tor = !j[1] || j[1].w < 520; document.body.dataset.tor = I.tor ? 1 : ''; for (const n of [1, 2, 3]) { const r = j[n], d = E[n].d; E[n].kor = !!r; d.hidden = !r; if (r) Object.assign(d.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); }
    const j1 = $('oynalar'), kerak = I.tor ? $('varaq') : E[1].d; if (j1.parentElement !== kerak) kerak.append(j1); const s = document.documentElement.style; if (j[1]) { s.setProperty('--mx', j[1].x + 'px'); s.setProperty('--my', j[1].y + 'px'); s.setProperty('--mw', j[1].w + 'px'); s.setProperty('--mh', j[1].h + 'px'); }
    for (const n of [2, 3]) { if (!E[n].kor) { for (const k in YASA) if (oynalar[k + n]) korsat(oynalar[k + n], false); continue; } yonQoy(n, E[n].ilova); } stolYangila();
  }

  // ================================================================ O'yin
  const oynaBoladimi = (o) => !O[o] ? "Bunday o'yin yo'q" : !ornatilgan(o) ? "Avval o'yinni yuklab oling" : c.H.pc.fps[o] < D.minFps ? `PC bu o'yinni ko'tarmaydi: ${c.H.pc.fps[o]} FPS` : '';
  async function oyna_(o) {
    const x = oynaBoladimi(o); if (x) return xabar(x, 'xato'); ovozBoshla(); if (!tegishli()) await c.yolga('otir'); if (I.holat === 'oyin' && I.oyin === o) return davom(); rekordSaqla(); if (I.holat === 'oyin') seans.yop(); I.oyin = o; I.holat = 'yukla'; I.yukT = 0; I.pauza = false; ichkariYop(); I.korin = 'oyin'; I.nx = 640; I.ny = 500; if (!I.efir && !I.yozuv) I.hype = 30; stolYangila(); chal('kalit'); return true;
  }
  const ichkariYop = () => { const o = E[1].ilova && oynalar[E[1].ilova + 1]; if (o) korsat(o, false); E[1].ilova = null; };
  function davom() { if (I.holat === 'yoq') return; ichkariYop(); I.korin = 'oyin'; I.pauza = false; I.chatda = false; $('chatYoz').blur(); chal('tugma'); stolYangila(); ich('yangila'); }
  function pauza(v = !I.pauza) { if (I.holat !== 'oyin' || I.korin !== 'oyin') return; I.pauza = v; chal('tugma'); if (v) { rekordSaqla(); pauzaChiz(); if (I.efir && random() < .6) kopGap('pauza', 1); } stolYangila(); ich('yangila'); if (v && !barmoq) $('pauza').querySelector('button')?.focus({ preventScroll: true }); }
  function pauzaChiz() {
    const t = (m, f, k, a) => { const b = el('button', 'tug' + (a ? ' tug--asosiy' : ''), m); b.type = 'button'; if (k && !barmoq) b.append(el('kbd', '', k)); b.onclick = f; return b; }, l = [t('Davom etish', davom, 'Esc', 1)]; if (I.efir) l.push(t('Chatga yozish', () => chatFokus(), 'T')); l.push(t('Ish stoli', () => { I.pauza = false; I.korin = 'stol'; stolYangila(); }), t("O'yindan chiqish", oyindanChiq));
    $('pauza').replaceChildren(el('h2', '', 'Pauza'), el('p', '', `${O[I.oyin].nom}: ${kichik(BOSHQAR[seans.g.boshqar][barmoq ? 1 : 0])}`), ...l);
  }
  function oyindanChiq() { rekordSaqla(); I.holat = 'yoq'; I.oyin = ''; I.korin = 'stol'; I.pauza = false; seans.yop(); chal('tugma'); stolYangila(); ich('yangila'); if (I.efir) xabar("O'yinsiz efir: tomoshabin bilan gaplashing"); }
  let rekKet = false; async function rekordSaqla() { const o = I.oyin, b = round(seans.g?.ball() || 0); if (I.holat !== 'oyin' || rekKet || b <= (c.H.kutub.rekord[o] || 0)) return; c.H.kutub.rekord[o] = b; rekKet = true; try { await api('/steam', { oyin: o, amal: 'rekord', ball: b }); } catch { /* keyingi safar */ } rekKet = false; }

  // O'yin yaxshi yoki yomon chiqdi — qiziqish shundan
  function hodisa(b, tur) {
    const e = I.efir; I.hype = clamp(I.hype + (b > 0 ? b * (1 + kuch('klaviatura') + kuch('sichqoncha')) : b), 0, 100); if (tur === 'yiqildi') rekordSaqla(); if (e?.bosqich !== 'oyin') return;
    if (tur === 'zor') kopGap('zor', min(6, 2 + floor(log10(e.odam + 1) * 2))); else if (tur && random() < .7) kopGap('yiqildi', 1 + floor(random() * 3));
  }

  // ================================================================ Har kadr
  let sekT = 0, stolT = 0;
  function yur(dt) {
    stolT += dt; if (stolT > .5) { stolT = 0; if (tegishli()) stolYangila(); for (const o in c.H.kutub.disk) if (!YUKLANGAN.has(o) && qoldi(o) <= 0) { YUKLANGAN.add(o); xabar(`${O[o].nom} yuklab olindi`, 'zor'); chal('oldi'); ich('yangila'); } }
    if ((taklifT -= dt) < 0) { taklifT = 24; if (!I.efir && !document.hidden) taklifSora(); }
    I.gapT = max(0, I.gapT - dt); if (I.holat === 'yukla') { I.yukT += dt; if (I.yukT > c.H.pc.och + .5) oyinBoshla(); } if (I.efir) efirYur(dt);
    const yuradi = (I.holat === 'oyin' ? !toxtaganmi() : I.holat === 'yoq' && seans.yozilyapti) && (!I.efir || I.efir.bosqich === 'oyin') && !document.hidden;
    if (yuradi) { if (I.qotdi > 0) I.qotdi -= dt; else { I.acc = min(I.acc + dt, .1); while (I.acc >= 1 / 60) { I.acc -= 1 / 60; boshqarYur(); seans.qadam(); } if (I.holat === 'oyin' && fps() < 30 && (I.qotT -= dt) < 0) { I.qotT = 8 + random() * 9; I.qotdi = .35; I.hype = max(0, I.hype - 3); if (I.efir && random() < .6) kopGap('qotdi', 1); } } }
    if (I.efir?.bosqich === 'oyin' || I.yozuv || I.holat === 'oyin' && yuradi) { I.hype = max(0, I.hype - (1.5 + I.hype * .038) * (1 - kuch('quloqchin')) * dt * (I.holat === 'yoq' ? .72 : 1)); I.hypeJ += I.hype * dt; I.hypeN += dt; }
    if (I.yozuv && yozuvSek() >= I.yozuv.sek) yozuvTugat(); for (const k in oynalar) if (oynalar[k].kor) oynalar[k].i.kadr?.(dt);
  }
  const strimBilan = async (o) => { if (await oyna_(o)) I.strimga = o; else if (I.oyin === o && I.holat === 'oyin') efirBoshla(); };
  function oyinBoshla() { I.holat = 'oyin'; seans.boshla(I.oyin, kuch('sichqoncha') / .25); I.acc = 0; bosilgan.clear(); stolYangila(); pauzaChiz(); if (!barmoq || !I.efir) maslahat(BOSHQAR[seans.g.boshqar][barmoq ? 1 : 0] + (barmoq ? '' : '. Pauza — Esc')); if (I.strimga === I.oyin) efirBoshla(); I.strimga = ''; }
  const maslahat = (s) => { const m = $('maslahat'); m.textContent = s; m.classList.add('chiq'); clearTimeout(m._t); m._t = setTimeout(() => m.classList.remove('chiq'), 4200); };
  const tez = () => I.holat === 'oyin' && !toxtaganmi() ? min(60, fps()) : I.holat === 'yukla' || I.efir?.bosqich === 'sanoq' ? 30 : tegishli() ? (toxtaganmi() ? 6 : 12) : 6;
  // Asosiy monitordagi rasm
  function chiz(x, t) {
    const e = I.efir, sanoq = e?.bosqich === 'sanoq', stolmi = I.korin !== 'oyin' || I.holat === 'yoq';
    if (stolmi && !(I.tor && I.holat === 'yoq' && (e || I.yozuv))) EK.stol(x, t, c.H, !tegishli() || document.body.dataset.kochyapti ? true : 'nom'); else if (I.holat === 'yukla') return EK.yukla(x, min(1, I.yukT / c.H.pc.och), O[I.oyin].nom, c.H.pc.och); else chiqish(x, t); if (sanoq) EK.sanoq(x, max(1, 3 - floor(e.t / .75)));
  }
  // OBS ga chiqadigan rasm (tomoshabin ko'radigani)
  const chiqish = (x, t, obs) => kadrChiz(x, seans.m, { t, nom: c.H.nom, jihoz: jihoz(), kam: { ...obsJoy(), yoniq: kamYoniq() && (obs || !!I.efir || !!I.yozuv || I.holat === 'yoq') }, gap: I.gapT > 0, fps: I.qotdi > 0 ? floor(fps() * .4) : fps(), qotdi: I.qotdi > 0, belgi: I.efir?.bosqich === 'oyin' ? 'JONLI' : I.yozuv ? 'YOZUV' : '', pauza: !obs && toxtaganmi() && I.pauza && (tegishli() ? ' ' : true), donat: obs && c.H.obs.donat && I.efir?.donat, homiylar: obs && c.H.obs.homiy && I.efir ? I.efir.homiylar : null, chat: obs && c.H.obs.chat && I.efir ? chatTar.slice(-4) : null });

  // ================================================================ Boshqarish: klaviatura, sichqoncha, barmoq
  const bosilgan = new Set(), barmoqlar = new Map(); let joyst = null;
  const YONLAR = { KeyA: 1, ArrowLeft: 1, KeyD: 2, ArrowRight: 2, KeyW: 4, ArrowUp: 4, KeyS: 8, ArrowDown: 8 }, TOJ = { 1: 'chap', 2: 'ong', 4: 'tepa', 8: 'past' }, YOLAK = { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
  const faol = () => I.holat === 'oyin' && !toxtaganmi() && (!I.efir || I.efir.bosqich === 'oyin');
  function boshqarYur() {
    const g = seans.g; if (!g) return; const b = g.boshqar; if (['rul', 'kuzat', 'yur'].includes(b)) { let k = 0; for (const q of bosilgan) k |= YONLAR[q] || 0; if (b === 'rul') { for (const p of barmoqlar.values()) k |= p.x < innerWidth / 2 ? 1 : 2; $('rul').children[0].classList.toggle('bos', !!(k & 1)); $('rul').children[1].classList.toggle('bos', !!(k & 2)); } seans.kir('k', k); }
    if (b === 'kuzat' && I.surildi && !bosilgan.size && seans.kir('n', I.nx, I.ny)) I.surildi = 0; if (b === 'yur') { const d = joyst; seans.kir('j', d ? (round(atan2(d.y, d.x) / PI * 16) + 32) % 32 : 0, d && hypot(d.x, d.y) > 12 ? 1 : 0); }
  }
  // true — tugma shu yerda ishlatildi
  function tugma(e) {
    const k = e.code; if (!tegishli()) return false; if (e.repeat && ['Escape', 'Enter', 'KeyT', 'KeyF'].includes(k) && !e.target.closest?.('input,textarea')) return true; if (e.target.closest?.('input,textarea')) { if (k === 'Escape') { e.target.blur(); if (e.target.id === 'chatYoz' && I.holat === 'oyin' && I.korin === 'oyin') pauza(true); return true; } return true; }
    if (I.savol && /^(Digit|Numpad)[1-3]$/.test(k)) { javob(+k.at(-1) - 1); return true; } if (k === 'Escape') { if (I.holat === 'oyin' && I.korin === 'oyin') pauza(); else if (E[1].ilova) yop(1); else if (I.holat !== 'yoq') davom(); else if (!bandmi()) c.yolga('yur'); return true; }
    if (I.efir && k === 'Enter' && I.efir.donat && !$('pauza').contains(e.target)) { rahmat(); return true; } if (I.efir && k === 'KeyT' && seans.g?.boshqar !== 'yolak') { e.preventDefault(); chatFokus(); return true; } if (I.efir?.donat && k === 'KeyF' && !(faol() && seans.g.boshqar === 'yolak')) { rahmat(); return true; }
    if (!faol()) return false; const b = seans.g.boshqar; if (/^Arrow|Space/.test(k)) e.preventDefault(); if (e.repeat) return true; bosilgan.add(k);
    if (b === 'bos' && ['Space', 'ArrowUp', 'KeyW', 'Enter'].includes(k)) seans.kir('d'); else if (b === 'nishon') { if (k === 'Space') seans.kir('d', I.nx, I.ny); else if (k === 'KeyR') seans.kir('t', 'KeyR'); } else if (b === 'toj' && YONLAR[k]) seans.kir('t', TOJ[YONLAR[k]]); else if (b === 'yolak' && k in YOLAK) seans.kir('t', 'y' + YOLAK[k]); return true;
  }
  const tugmaYuq = (e) => bosilgan.delete(e.code), qoyvor = () => { bosilgan.clear(); barmoqlar.clear(); joyst = null; };
  function bosildi(e) {
    if (!faol()) { if (I.holat === 'oyin' && I.korin === 'oyin' && I.chatda) $('chatYoz').blur(); return I.korin === 'oyin' && I.holat !== 'yoq'; } const b = seans.g.boshqar, q = c.ekranda(e.clientX, e.clientY); barmoqlar.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, tel: e.pointerType === 'touch' });
    if (b === 'bos') seans.kir('d'); else if (b === 'nishon') { if (q) { I.nx = q[0]; I.ny = q[1]; seans.kir('d', q[0], q[1]); } } else if (b === 'yolak') { if (q) seans.kir('d', q[0], q[1]); } else if (b === 'yur') { if (e.pointerType === 'touch') { joyst = { x: 0, y: 0 }; Object.assign($('tegish').style, { left: e.clientX + 'px', top: e.clientY + 'px', opacity: 1 }); } else sichYur(q); } return true;
  }
  const sichYur = (q) => { if (q) joyst = { x: q[0] - 640, y: q[1] - 360 }; };
  function surildi(e) {
    if (!faol()) return; const b = seans.g.boshqar, p = barmoqlar.get(e.pointerId), q = c.ekranda(e.clientX, e.clientY); if (b === 'nishon' && q) { I.nx = q[0]; I.ny = q[1]; seans.kir('p', q[0], q[1]); }
    if (b === 'kuzat') { if (e.pointerType === 'touch') { if (p) { const k = 1280 / max(200, c.joy.w) * 1.15; I.nx = clamp(I.nx + (e.clientX - p.x) * k, 0, 1280); I.ny = clamp(I.ny + (e.clientY - p.y) * k, 0, 720); I.surildi = 1; } } else if (q) { I.nx = q[0]; I.ny = q[1]; I.surildi = 1; } }
    if (!p) return; if (b === 'yur') { if (p.tel) { const a = clamp(hypot(e.clientX - p.x0, e.clientY - p.y0), 0, 44), u = atan2(e.clientY - p.y0, e.clientX - p.x0); joyst = { x: Math.cos(u) * a, y: Math.sin(u) * a }; $('tegish').firstChild.style.transform = `translate(${joyst.x}px,${joyst.y}px)`; } else sichYur(q); }
    if (b === 'toj') { const dx = e.clientX - p.x0, dy = e.clientY - p.y0; if (max(abs(dx), abs(dy)) > 22) { seans.kir('t', abs(dx) > abs(dy) ? (dx > 0 ? 'ong' : 'chap') : dy > 0 ? 'past' : 'tepa'); p.x0 = e.clientX; p.y0 = e.clientY; } } p.x = e.clientX; p.y = e.clientY;
  }
  function qoyib(e) { if (!barmoqlar.delete(e.pointerId)) return; joyst = null; $('tegish').style.opacity = 0; $('tegish').firstChild.style.transform = ''; }
  for (const [i, b] of [...$('yolak').children].entries()) b.onpointerdown = (e) => { e.preventDefault(); if (faol()) seans.kir('t', 'y' + i); };

  // ================================================================ Efir
  const chatlar = new Set([$('chat')]), chatTar = [], odamlar = [];
  function chatQosh(ism, gap, tur = '') {
    const rang = ismRang(ism); chatTar.push({ ism, gap, rang, tur }); if (chatTar.length > 40) chatTar.shift(); for (const u of chatlar) { u.append(chatQator({ ism, gap, rang, tur })); while (u.children.length > 40) u.firstChild.remove(); }
  }
  const chatQator = ({ ism, gap, rang, tur }) => { const li = el('li', tur), b = el('b', '', ism); if (tur !== 'd') b.style.color = rang; li.append(b, gap); return li; };
  // Yon ekrandagi yoki YouTube oynasidagi chat ham shu yozuvlarni ko'rsatadi
  const chatUla = (u) => { chatlar.add(u); u.replaceChildren(...chatTar.slice(-24).map(chatQator)); return () => chatlar.delete(u); };
  const kopGap = (tur, n) => { for (let i = 0; i < n; i++) setTimeout(() => I.efir && chatQosh(tanla(D.ismlar), tanla(GAP[tur])), 120 + i * 260 + random() * 200); };
  const bandmi = () => !!I.efir || !!I.yozuv;
  // Kompyuterdan turib ketdi: o'yin pauzada kutib turadi
  const ket = () => { qoyvor(); if (I.holat === 'oyin') { rekordSaqla(); I.pauza = true; pauzaChiz(); } body(); };
  async function efirBoshla() {
    if (I.band || I.efir) return; if (I.yozuv) return xabar("Avval yozuvni to'xtating", 'xato'); if (I.holat === 'yukla') return xabar("O'yin ochilsin, keyin", 'xato'); I.band = true; ovozBoshla(); const oyin = I.holat === 'oyin' ? I.oyin : 'suhbat'; let r; try { r = await api('/boshla', { oyin }); } catch (e) { I.band = false; return xabar(e.message, 'xato'); } I.band = false;
    chatTar.length = 0; odamlar.length = 0; odamlar.push(0); for (const u of chatlar) u.replaceChildren(); I.hype = 30; I.hypeJ = I.hypeN = 0; I.haqiqiy = [];
    I.efir = { id: r.id, davom: r.davom, nom: r.nom, bosqich: 'sanoq', t: 0, sn: 0, odam: 0, odamM: 0, som: 0, chatT: 1, savolT: 12 + random() * 5, savollar: [...SAVOL].sort(() => random() - .5), donatlar: [], rahmat: [], qoshimcha: 0, pauzaJ: 0, yozT: 0, homiylar: r.homiylar || [] }; I.mehmon = null; ovozQoy(null); if (r.jadval) setTimeout(() => xabar("Jadvaldagi vaqtida chiqdingiz: tomoshabin ko'proq keladi", 'zor'), 1200); $('savol').hidden = $('donat').hidden = true; hud(); if (I.holat === 'oyin') { ichkariYop(); I.korin = 'oyin'; I.pauza = false; } await Promise.resolve(); c.rejimQoy('efir', .9); chal('kalit'); stolYangila(); ich('yangila');
    const u = c.H.obs, b = c.H.buyum; if (b.kamera && !u.kam || b.mikrofon && !u.mik) setTimeout(() => xabar(`${b.kamera && !u.kam ? 'Kamera' : 'Mikrofon'} OBS'ga ulanmagan. OBS'da «Ulash»ni bosing`), 3600);
  }
  function efirYur(dt) {
    const e = I.efir; e.t += dt; e.odam += (e.odamM - e.odam) * min(1, dt * 1.4);
    if (e.bosqich === 'sanoq') { const n = 3 - floor(e.t / .75); if (n !== e.sn && n > 0) { e.sn = n; chal('sanoq'); } if (e.t > 2.25) { e.bosqich = 'oyin'; e.bosh = e.pulsV = performance.now(); if (!seans.yozishniBoshla()) { seans.boshla(I.oyin, kuch('sichqoncha') / .25); seans.yozishniBoshla(); } seans.kamera(obsJoy(), kamYoniq()); chal('efir'); kopGap('yangi', 2); xabar('Siz efirdasiz!', 'zor'); stolYangila(); ich('yangila'); } return; }
    if (e.bosqich !== 'oyin') return; const p = toxtaganmi(); if (p && e.pauzaJ < D.pauza) { e.pauzaJ += dt; e.qoshimcha += dt; } const qol = e.davom + e.qoshimcha - (performance.now() - e.bosh) / 1000; if (qol <= 0) return efirTugat();
    if (performance.now() - e.pulsV > D.puls * 1000) { e.pulsV = performance.now(); puls(); } const oyinsiz = I.holat === 'yoq';
    if ((e.chatT -= dt) < 0) { e.chatT = clamp(2.6 - log10(e.odam + 1) * .62, .32, 2.6) * (.6 + random() * .8); chatQosh(tanla(D.ismlar), tanla(p && random() < .2 ? GAP.pauza : I.hype < 14 && random() < .5 ? GAP.zerik : I.hype > 78 && random() < .4 ? GAP.zor : oyinsiz && random() < .5 ? GAP.suhbat : GAP.oddiy)); }
    if (!I.savol && (e.savolT -= dt * (oyinsiz ? 1.6 : 1)) < 0 && qol > 10 && !p) savolBer(); if (I.savol) { if (p) I.savol.tugaydi += dt * 1000; if (performance.now() > I.savol.tugaydi) savolYop(-4); } if (e.donatlar.length && !e.donat) donatKor(e.donatlar.shift()); e.hudT = (e.hudT || 0) + dt; if (e.hudT > .12) { e.hudT = 0; hud(qol); }
  }
  function hud(q = I.efir.davom) { const e = I.efir; e.qol = q; $('e-odam').textContent = son(e.odam); $('e-som').textContent = son(e.som); $('e-vaqt').textContent = vaqtYoz(q); $('hayp').style.transform = `scaleX(${I.hype / 100})`; $('haypSon').textContent = round(I.hype); }
  async function puls() {
    const e = I.efir, rahmat_ = e.rahmat, tasma = seans.ol(); e.rahmat = []; let r;
    try { r = await api('/puls', { id: e.id, hype: round(I.hype * 10) / 10, rahmat: rahmat_, tasma, tik: seans.tik, oyin: I.holat === 'oyin' ? I.oyin : 'suhbat', pauza: toxtaganmi() }); } catch (x) { if (I.efir !== e) return; if (x.kod === 409) return efirTugat(); seans.qaytar(tasma); e.rahmat = rahmat_; return xabar(x.message, 'xato'); }
    if (r.pul !== null) c.holatQoy({ pul: r.pul, obuna: c.H.obuna + r.obuna, jami: c.H.jami + r.donat.reduce((a, d) => a + d.som, 0) }); if (I.efir !== e) return; e.odamM = r.odam; e.som = r.jami; odamlar.push(r.odam); mehmonQoy(r.mehmon); ovozQoy(r.ovoz); e.donatlar.push(...r.donat); for (const g of r.gaplar) chatQosh(g.ism, g.matn, 'haq');
    for (const n of r.haqiqiy) if (!I.haqiqiy.includes(n)) { chatQosh(n, 'efirga kirdi', 'haq'); xabar(`${n} efiringizni ko'ryapti`, 'zor'); chal('yaxshi'); I.hype = clamp(I.hype + 6, 0, 100); } I.haqiqiy = r.haqiqiy; if (r.plaket) { xabar(`${son(r.plaket)} obunachi! YouTube sizga knopka yubordi`, 'zor'); chal('rekord'); c.tangaSoch(50); }
  }
  function savolBer() {
    const e = I.efir, s = e.savollar.pop(); e.savolT = 13 + random() * 7; if (!s) return; const [gap, ...jav] = s, ism = tanla(D.ismlar), SEK = 9; jav.sort(() => random() - .5); I.savol = { ism, jav, tugaydi: performance.now() + SEK * 1000 }; chatQosh(ism, gap); const b = $('savol'), p = el('p'), d = el('div'); p.append(el('b', '', ism), gap);
    jav.forEach(([t], i) => { const q = el('button'); q.type = 'button'; q.append(el('kbd', '', i + 1), t); q.onclick = () => javob(i); d.append(q); }); b.replaceChildren(p, d); b.style.setProperty('--t', SEK + 's'); b.hidden = true; void b.offsetWidth; b.hidden = false; chal('savol');
  }
  function javob(i) { const s = I.savol; if (!s?.jav[i]) return; const [t, ball] = s.jav[i]; if (t === 'Bloklash') chatQosh(s.ism, 'bloklandi', 'men'); else chatQosh(c.H.nom, t, 'men'); I.gapT = 1.6; savolYop(ball); chal(ball > 5 ? 'yaxshi' : ball > 0 ? 'tugma' : 'yomon'); if (ball > 5) kopGap('zor', 2); }
  function savolYop(ball) { I.savol = null; $('savol').hidden = true; I.hype = clamp(I.hype + ball * (ball > 0 ? 1 + (c.H.obs.mik && c.H.obs.mikYoniq ? c.H.buyum.mikrofon : 0) * .15 : 1), 0, 100); }
  function donatKor(d) {
    const e = I.efir, b = $('donat'), q = el('button', 'tug tug--kichik'); e.donat = d; q.type = 'button'; q.textContent = barmoq ? 'Rahmat!' : 'Rahmat! (Enter)'; q.onclick = rahmat; b.className = 'donat' + (d.zor ? ' zor' : '') + (d.haq ? ' haq' : ''); b.replaceChildren(el('b', '', d.ism), el('span', 'son', `${son(d.som)} so'm`), el('p', '', d.gap), q); b.hidden = false; chal('donat', d.zor); chatQosh(d.ism, `${son(d.som)} so'm tashladi: ${d.gap}`, 'd'); c.tangaSoch(d.zor ? 80 : 16 + min(34, d.som / 900)); c.oltin(d.zor ? 1.4 : 1); seans.m.kayf = 1; seans.m.kayfT = 1.8; if (d.zor) kopGap('donat', 5); else if (random() < .5) kopGap('donat', 1); c.zarb();
    clearTimeout(e.donatT); e.donatT = setTimeout(donatYop, e.donatlar.length > 2 ? 3200 : 5200);
  }
  function donatYop() { if (!I.efir) return; clearTimeout(I.efir.donatT); I.efir.donat = null; $('donat').hidden = true; }
  function rahmat() { const e = I.efir; if (!e?.donat) return; e.rahmat.push(e.donat.id); chatQosh(c.H.nom, `Rahmat, ${e.donat.ism}!`, 'men'); I.hype = clamp(I.hype + 5, 0, 100); I.gapT = 1.4; chal('yaxshi'); donatYop(); }
  async function efirTugat() {
    const e = I.efir; if (!e || e.bosqich === 'tugadi') return; const sanoq = e.bosqich === 'sanoq'; e.bosqich = 'tugadi'; I.mehmon = null; ovozQoy(null); clearTimeout(e.donatT); I.savol = null; $('savol').hidden = $('donat').hidden = true; rekordSaqla(); let r = null; const tasma = sanoq ? [] : seans.ol(), tik = seans.tik; for (let i = 0; i < 3 && !r; i++) try { r = await api('/tugat', { id: e.id, tasma, tik }); } catch (x) { if (x.kod) break; await kut(1.2); }
    seans.yozishniTugat(); I.efir = null; I.holat = 'yoq'; I.oyin = ''; I.pauza = I.chatda = false; I.korin = 'stol'; seans.yop(); ichkariYop(); stolYangila(); if (!r) { try { c.holatQoy(await api('')); } catch { /* keyin yangilanadi */ } xabar('Strim uzildi, donat saqlandi', 'xato'); return c.rejimQoy('otir'); } diskYangi(); c.holatQoy(r.holat); ich('yangila'); c.yakun(r);
  }
  // ---------------------------------------------------------------- Birga strim: mehmon serverdan keladi va tasmaga yoziladi (tomoshabin ham, yozuv ham uni ko'rsin)
  let taklifT = 3; I.mehmon = null;
  function mehmonQoy(q) {
    const m = I.mehmon; I.mehmon = q || null; if (!q) { if (m) { seans.mehmon(''); chatQosh(m.nom, 'efirdan chiqdi', 'haq'); xabar(`${m.nom} efirdan chiqdi`); ich('yangila'); } return; }
    if (!m || m.kim !== q.kim) { seans.mehmon(q.nom, q.jihoz); chatQosh(q.nom, 'mehmon bo\'lib kirdi', 'haq'); xabar(`${q.nom} efiringizda!`, 'zor'); chal('rekord'); I.hype = clamp(I.hype + 15, 0, 100); kopGap('zor', 4); ich('yangila'); } else if (q.kayf[0] !== m.kayf[0]) { seans.mehmon(q.nom, q.jihoz, D.kayf.indexOf(q.kayf[1]) + 1); chal('tugma'); I.hype = clamp(I.hype + 2, 0, 100); if (random() < .5) kopGap('zor', 1); }
  }
  // Birov chaqirdimi? jim = false bo'lsa natijasini qaytaradi
  async function taklifSora(darrov) {                        // darrov: havoladagi kanal, tugmani bosib kelgan odam qayta bosmaydi
    let r; try { r = await api('/yangi'); } catch { return null; } const t = r.taklif, q = $('taklif'); if (!t || I.efir) { q.hidden = true; return null; } if (!q.hidden && q.dataset.kim === t.kim && darrov !== t.kim) return t; q.dataset.kim = t.kim; const a = el('button', 'tug tug--asosiy tug--kichik', "Qo'shilish"), b = el('button', 'tug tug--kichik', "Yo'q"), m = el('div'); a.type = b.type = 'button'; m.append(el('b', '', t.nom), el('span', '', 'sizni birga strimga chaqiryapti'));
    b.onclick = () => { q.hidden = true; chal('tugma'); api('/birga', { amal: 'yoq' }).catch(() => {}); }; a.onclick = async () => { if (bandmi()) return xabar("Avval yozuvni to'xtating", 'xato'); a.disabled = true; try { const z = await api('/birga', { amal: 'ha' }); q.hidden = true; if (!tegishli()) { await c.yolga('otir'); } och('youtube', { efir: z.kanal }); } catch (x) { xabar(x.message, 'xato'); q.hidden = true; } };
    q.replaceChildren(m, a, b); q.hidden = false; if (darrov && darrov === t.kim) a.onclick(); else chal('savol'); return t;
  }
  // ---------------------------------------------------------------- Keyingi o'yinga ovoz berish
  const ovozlar = new Set([$('ovozq')]); I.ovoz = null;
  const ovozJoy = (u) => { const v = I.ovoz, e = I.efir; if (!v || !e || v.golib && !v.muhlat && !v.bajarildi || v.bajarildi && performance.now() - (I.ovozT || 0) > 12000) u.hidden = true; else ovozChiz(yordam, u, v, null, (o) => oyna_(o)); };
  function ovozQoy(v) { const m = I.ovoz; I.ovoz = v || null; if (v?.golib && !(m?.id === v.id && m.golib)) { chal('rekord'); xabar(`Tomoshabinlar «${O[v.golib].nom}»ni tanladi`, 'zor'); } if (v?.bajarildi && !(m?.id === v.id && m.bajarildi)) { I.ovozT = performance.now(); kopGap('zor', 5); I.hype = clamp(I.hype + 12, 0, 100); } for (const u of ovozlar) ovozJoy(u); }
  const ovozUla = (u) => { ovozlar.add(u); ovozJoy(u); return () => ovozlar.delete(u); };

  // Chatga yozish: o'yin ketayotgan bo'lsa pauza bo'lib turadi
  function chatFokus() { if (!I.efir) return xabar("Chat efir paytida ishlaydi"); const yon = [2, 3].map((n) => oynalar['youtube' + n]).find((o) => o?.kor); if (yon) { I.chatda = true; I.pauza = false; yon.i.chatFokus?.(); } else { if (I.tor && E[1].ilova) yop(1); $('chatYoz').focus(); } body(); }
  const chatInput = (i) => { i.addEventListener('focus', () => { I.chatda = true; body(); }); i.addEventListener('blur', () => { I.chatda = false; if (I.pauza) pauzaChiz(); body(); }); };
  async function chatYoz(matn) {
    const s = matn.trim(); if (!s) return true; const e = I.efir; if (!e) return false; let r; try { r = await api('/yt/gap', { kanal: D.men, text: s }); } catch (x) { xabar(x.message, 'xato'); return false; } chatQosh(c.H.nom, r.gap.matn, 'men'); I.gapT = 1.6; chal('tugma'); if (performance.now() - e.yozT > 5000) { e.yozT = performance.now(); I.hype = clamp(I.hype + 5, 0, 100); }
    const l = JAVOB.find(([q]) => q.test(s))[1], n = min(4, 1 + floor(log10(e.odam + 2) * 1.6)); for (let i = 0; i < n; i++) setTimeout(() => I.efir === e && chatQosh(tanla(D.ismlar), tanla(l).replaceAll('{nom}', c.H.nom).replace(/\{oyin\}/g, () => O[tanla(Object.keys(O))].nom)), 700 + i * 500 + random() * 700); return true;
  }
  chatInput($('chatYoz')); $('chatForm').onsubmit = async (e) => { e.preventDefault(); const i = $('chatYoz'); if (!i.value.trim()) return i.blur(); if (await chatYoz(i.value)) { i.value = ''; if (barmoq || I.korin === 'oyin') i.blur(); } };

  // ================================================================ OBS yozuvi (efirsiz video)
  const yozuvSek = () => I.yozuv ? min(I.yozuv.sek, (performance.now() - I.yozuv.bosh) / 1000) : 0;
  async function yozuvBoshla() {
    if (I.band || I.yozuv) return; if (I.efir) return xabar("Efir o'zi video bo'lib saqlanadi", 'xato'); if (I.holat === 'yukla') return xabar("O'yin ochilsin, keyin", 'xato'); I.band = true; ovozBoshla(); let r; try { r = await api('/yozuv', { amal: 'boshla', oyin: I.holat === 'oyin' ? I.oyin : 'suhbat' }); } catch (e) { I.band = false; return xabar(e.message, 'xato'); } I.band = false;
    I.yozuv = { id: r.id, sek: r.sek, bosh: performance.now(), oyinlar: {} }; I.hype = max(I.hype, 30); I.hypeJ = I.hypeN = 0; if (!seans.yozishniBoshla()) { seans.boshla(I.oyin, kuch('sichqoncha') / .25); seans.yozishniBoshla(); } seans.kamera(obsJoy(), kamYoniq()); chal('efir'); xabar(I.holat === 'oyin' ? "Yozuv ketdi. O'yinga qayting" : "Yozuv ketdi. Steam'dan o'yin oching", 'zor'); if (I.holat === 'oyin') davom(); stolYangila(); ich('yangila');
  }
  async function yozuvTugat() {
    const y = I.yozuv; if (!y || y.tugadi) return; y.tugadi = 1; const tasma = seans.ol(), tik = seans.tik, hype = clamp(I.hypeN ? I.hypeJ / I.hypeN : 30, 0, 100), oyin = I.holat === 'oyin' ? I.oyin : tasma.findLast((h) => h[1] === 'b')?.[2] || 'suhbat'; seans.yozishniTugat(); let r = null, xato = ''; for (let i = 0; i < 3 && !r; i++) try { r = await api('/yozuv', { amal: 'tugat', id: y.id, tasma, tik, hype: round(hype * 10) / 10, oyin }); } catch (x) { xato = x.message; if (x.kod) break; await kut(1); }
    I.yozuv = null; if (I.holat === 'oyin' && I.korin === 'oyin') pauza(true); stolYangila(); ich('yangila'); if (!r) return xabar(xato, 'xato'); chal('rekord'); xabar(`Video tayyor (${vaqtYoz(r.sek)}). Endi YouTube'ga yuklang`, 'zor'); if (!I.tor || I.korin !== 'oyin') och('youtube', { yukla: r.video }); else { I.korin = 'stol'; och('youtube', { yukla: r.video }); }
  }
  // OBS sozlamasi: ulangan jihozlar, kameraning joyi, nom
  async function obsQoy(o, jim) { Object.assign(c.H.obs, o); if ('x' in o || 'k' in o || 'kam' in o || 'kamYoniq' in o) seans.kamera(obsJoy(), kamYoniq()); try { const r = await api('/obs', o); c.H.obs = r.obs; c.H.pc.sifat = r.sifat; } catch (x) { xabar(x.message, 'xato'); try { c.holatQoy(await api('')); } catch { /* keyin */ } } if (!jim) ich('yangila'); }
  const diskYangi = () => { diskVaqt = performance.now(); };

  const yordam = nusxa(c, { get H() { return c.H; }, get rejim() { return c.rejim; }, get joy() { return c.joy; }, I, O, seans, son, el, belgi, chatUla, chatYoz, chatInput, chatQosh, efirBoshla, efirTugat, yozuvBoshla, yozuvTugat, yozuvSek, obsQoy, oyna: oyna_, strimBilan, oynaBoladimi, davom, chal, vaqt: () => performance.now() / 1000, qoldi, yukFoiz, ornatilgan, kamYoniq, obsJoy, jihoz, chiqish, odamlar, toxtaganmi, bandmi, arena: (r) => c.arena(r), mehmonQoy, ovozQoy, ovozUla, ovozChiz: (u, v, f) => ovozChiz(yordam, u, v, f), tor: () => I.tor, holatQoyJim: (h) => { if (h.kutub) diskYangi(); c.holatQoy(h); }, holatQoy: (h) => { if (h.kutub) diskYangi(); c.holatQoy(h); for (const o in c.H.kutub.disk) if (qoldi(o) > 0) YUKLANGAN.delete(o); stolYangila(); ich('yangila'); } });
  $('t-pauza').onclick = () => pauza(); $('t-pauza2').onclick = () => pauza(); $('t-birga').onclick = () => och('studio', 'birga'); $('t-tugat').onclick = efirTugat; $('t-tozuv').onclick = yozuvTugat;
  return { I, E, seans, yur, chiz, tez, tugma, tugmaYuq, bosildi, surildi, qoyib, qoyvor, joyla, och, yop, davom, pauza, oyna: oyna_, efirBoshla, efirTugat, yozuvBoshla, yozuvTugat, bandmi, ket, chatTar, odamlar, hodisa, savolBer, donatQosh: (d) => I.efir.donatlar.push(d), yangila: () => { stolYangila(); ich('yangila'); }, taklifSora, chiqish, body, tegishli, oynalar, diskYangi, yordam };
}
