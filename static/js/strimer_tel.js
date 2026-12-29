// «Strimer uyi»: telefon. Ko'chada telefonni olib efirga chiqish: kamera, zum, selfi, operator va dron, chat topshiriqlari, muxlislar.
// Ko'chaning o'zi strimer_yol.js da, 3D ko'rinishi strimer_kocha.js da. Pul, tomoshabin va topshiriqlar serverda (py/game_strim.py).
// strimer.js har kadrda yur(dt) ni chaqiradi. Efir ham kompyuterdagidek «tasma»ga yoziladi: YouTube'da xuddi shunday qayta ko'rinadi.
import * as THREE from 'three';
import { MAT, birlashtir, halqa, nurli, qosh, quti, rangli, shar, silindr } from 'strimer-asbob';
import { yangiYol, kochadami, burFarq, NARSA, SHAVA, YO } from 'strimer-yol';
import { yangiKocha } from 'strimer-kocha';
import { yangiSeans, vaqtYoz, kochaRasm } from 'strimer-seans';
import { GAP, SAVOL, KSAVOL, JAVOB, MUXLIS, SALOM, ismRang } from 'strimer-gap';
import { chal, kochaOvoz, ovozBoshla } from 'strimer-ovoz';

const { PI, min, max, abs, floor, round, random, hypot, atan, atan2, tan, sin, cos, log10 } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, tanla = (l) => l[floor(random() * l.length)], kut = (s) => new Promise((r) => setTimeout(r, s * 1000));
const NOTA = [0, 2, 4, 2, 5, 4, 2, 0, 3, 5, 7, 5, 4, 2, 1, 0], KAMNOM = ['Orqa kamera', 'Selfi', 'Operator', 'Dron'];

export function yangiTel(c) {
  const { D, KAT, $, el, son, api, xabar, barmoq, odam } = c;
  // kam: 0 — orqa kamera, 1 — selfi, 2 — operator, 3 — dron
  const T = { kam: 0, zum: 1, zumM: 1, efir: null, hype: 30, pauza: false, chatda: false, band: false, kadr: [], yangi: {}, vaz: null, savol: null, dokon: false, qol: 0 };
  const kuch = (s, x = 'k') => KAT[s].d[c.H.buyum[s]][x] || 0, URUG = floor(random() * 2 ** 31), telda = () => c.rejim === 'tel';
  const seans = yangiSeans({ ovoz: (...a) => { if (korin()) chal(...a); } }); seans.boshla('kocha', 0, URUG);
  const kocha = yangiKocha(c.sahna, c.ch, { mashina: D.moshina, yengil: barmoq }); kocha.aksOl([c.uy.uy]);

  // ================================================================ Qayerda turibmiz
  const kochada = () => kochadami(odam) && ['yur', 'tel', 'dokon', 'yakun'].includes(c.rejim);
  // Ko'cha qachon chiziladi: tashqarida, yoki xonadan oyna va eshik tomonga qaraganda
  const korin = () => c.rejim === 'kirish' || telda() || c.rejim === 'yur' && (odam.z > 3 || cos(odam.yaw) < .5) || kochada();
  let acc = 0, oxY = -99, oxZ = 0, notaT = 0, notaN = 0, kadrT = 0, hudT = 0, joyT = 0, P = { x: 0, y: 0, w: innerWidth, h: innerHeight };
  const asp = () => P.w / P.h;
  function olcham() { const r = $('telEkran').getBoundingClientRect(); if (r.width > 40) P = { x: r.left, y: r.top, w: r.width, h: r.height }; }

  function yur(dt) {
    const ko = korin(), g = seans.g, o = g.o; kocha.g.visible = ko; if (!ko) { c.ch.telefon(0); return kochaOvoz(0, 0); } g.jonli = true; g.keng = asp() < 1 ? 1.32 : 1; Object.assign(o, { x: odam.x, z: odam.z, yaw: odam.yaw, pitch: odam.pitch });
    if (T.kam === 0) T.zum += (T.zumM - T.zum) * min(1, dt * 10); else T.zum = 1; g.zum = T.zum; const b = c.H.buyum; if (!T.efir) { g.asbob = { telefon: b.telefon, stabil: b.stabil, operator: b.operator }; g.kam = telda() ? T.kam : 0; }
    if (!T.pauza) { acc = min(acc + dt, .1); while (acc >= 1 / 60) { acc -= 1 / 60; seans.qadam(); yozJoy(); } }
    tovush(dt, g); if (T.efir) efirYur(dt); if (telda()) telYur(dt); c.ch.telefon(telda() ? T.qol = min(1, T.qol + dt * 4) : T.qol = 0, telda() ? [P.x / innerWidth, 1 - (P.y + P.h) / innerHeight, (P.x + P.w) / innerWidth, 1 - P.y / innerHeight] : null, [.1, .52, .8, .93, 1][b.telefon]);
    const uch = telda() && T.kam > 0 || c.rejim === 'yakun'; kocha.qoy(g, { men: uch, op: !(telda() && T.kam === 2), dron: !(telda() && T.kam === 3) });
  }
  // Tasmaga: qayerda turibmiz va qayoqqa qarayapmiz (qimirlasa tez-tez, turgan bo'lsa siyrak)
  function yozJoy() {
    if (!seans.yozilyapti) return; const h = [round(odam.x * 100), round(odam.z * 100), round(odam.yaw * 1000), round(odam.pitch * 1000)], f = !oxirgi || h.some((v, i) => abs(v - oxirgi[i]) > (i < 2 ? 1 : 3)); if (seans.tik - oxY >= 10 && f) { oxY = seans.tik; oxirgi = h; seans.hodisa('y', ...h); }
    if (seans.tik - oxZ >= 6 && abs(T.zum - yozZum) > .02 * yozZum) { oxZ = seans.tik; yozZum = T.zum; seans.hodisa('x', round(T.zum * 100)); }
  }
  let oxirgi = null, yozZum = 1;
  function tovush(dt, g) {
    const tash = odam.z > 3.2 ? 1 : .18, m = NARSA.musiqachi, f = NARSA.favvora, uz = hypot(odam.x - m.x, odam.z - m.z); kochaOvoz(c.rejim === 'kirish' ? 0 : tash, tash * clamp(1 - hypot(odam.x - f.x, odam.z - f.z) / 17, 0, 1) ** 1.5);
    if ((notaT -= dt) < 0) { notaT = .19; const n = NOTA[notaN++ % 16]; if (uz < 24 && !T.pauza && c.rejim !== 'kirish' && notaN % 16 !== 11) chal('dutor', n + (floor(notaN / 32) % 2 ? 2 : 0), clamp(1 - uz / 24, 0, 1) ** 1.4 * tash); }
    for (const a of g.mosh) { const d = hypot(a.x - odam.x, a.z - odam.z); if (d < 7 && a.v > 4 && !a.shov && tash === 1) { a.shov = 1; chal('mashina', a.tur > 5 ? 1 : 0, 1 - d / 9); } else if (d > 16) a.shov = 0; }
  }

  // ================================================================ Kamera
  const v0 = new THREE.PerspectiveCamera(), qz = new THREE.Quaternion(), oq = new THREE.Vector3(0, 0, 1);
  function joy() {
    const k = seans.g.kamera(), f = 2 * atan(tan(k.fov * PI / 360) * innerHeight / P.h) * 180 / PI; v0.position.set(...k.p); v0.lookAt(...k.t); return { p: v0.position.clone(), q: v0.quaternion.clone().multiply(qz.setFromAxisAngle(oq, k.bur)), fov: min(f, 118), ox: innerWidth / 2 - (P.x + P.w / 2), oy: innerHeight / 2 - (P.y + P.h / 2) };
  }
  // Efir tugaganda: o'zingiz ko'rinasiz
  const yakunJoy = (t) => { const a = odam.yaw + PI + .5 + sin(t * .16) * .3, tor = innerWidth < 900; return [[clamp(odam.x + sin(a) * 2.7, -45, 45), 1.55, clamp(odam.z + cos(a) * 2.7, 12.9, 30)], [odam.x + (tor ? 0 : cos(a) * -.9), tor ? .55 : 1.15, odam.z + (tor ? 0 : -sin(a) * -.9)]]; };

  // ================================================================ Telefonni olish va qo'yish
  const kameralar = () => [0, 1, ...(c.H.buyum.operator ? [2] : []), ...(c.H.buyum.operator === 3 ? [3] : [])];
  async function ol() { if (telda() || c.band || T.band || !kochada()) return; ovozBoshla(); if (c.bandmi()) return xabar("Kompyuterdagi efir yoki yozuvni avval to'xtating", 'xato'); chal('kalit'); T.qol = 0; T.kam = c.H.buyum.operator ? 2 : 0; T.zum = T.zumM = 1; T.pauza = false; $('telTana').dataset.d = c.H.buyum.telefon; const r = c.rejimQoy('tel', .5); olcham(); tugmalar(); hud(); await r; olcham(); }
  function qoy() { if (!telda()) return; if (T.efir) return pauza(true); chal('tugma'); return c.rejimQoy('yur', .4); }
  function kamAlmash(k) {
    if (T.pauza || !telda()) return; const l = kameralar(); k ??= l[(l.indexOf(T.kam) + 1) % l.length]; if (k === T.kam || !l.includes(k)) return; T.kam = k; T.zum = T.zumM = 1; if (k > 0) odam.pitch = clamp(odam.pitch, -.4, .3); chal('kalit'); if (seans.yozilyapti) seans.hodisa('m', k); else seans.g.ol('m', k); seans.g.kam = k; tugmalar(); $('telEkran').animate([{ backdropFilter: 'blur(14px)' }, { backdropFilter: 'blur(0)' }], 320);
  }
  const zumla = (z) => { if (T.kam !== 0 || !telda()) return; const eng = kuch('telefon', 'zum'); z = clamp(z, 1, eng); if (floor(z * 2) !== floor(T.zumM * 2)) chal('zum'); T.zumM = z; zumChiz(); };
  function zumChiz() { const q = $('tl-zum'); q.hidden = T.kam !== 0 || kuch('telefon', 'zum') < 2; for (const b of q.children) b.classList.toggle('shu', abs(+b.dataset.z - T.zumM) < .3); }
  function tugmalar() {
    const l = kameralar(), k = l[(l.indexOf(T.kam) + 1) % l.length]; $('tl-kam').querySelector('span').textContent = KAMNOM[k]; $('tl-kam').title = `${KAMNOM[k]}ga o'tish (C)`; $('tl-hozir').textContent = KAMNOM[T.kam];
    $('tl-zum').replaceChildren(...[1, 2, 3, 5, 10].filter((z) => z <= kuch('telefon', 'zum')).map((z) => { const b = el('button', '', `${z}×`); b.type = 'button'; b.dataset.z = z; b.onclick = () => { T.zumM = z; chal('zum'); zumChiz(); }; return b; })); zumChiz(); const e = T.efir, t = c.H.tel; $('tl-boshla').hidden = !!e; $('tl-malumot').textContent = `${vaqtYoz(t.davom)} efir, ${son(t.chegara)} tomoshabingacha`; $('tel').dataset.efir = e ? e.bosqich : '';
  }

  // ================================================================ Kadrda nima bor
  function telYur(dt) {
    if ((joyT -= dt) < 0) { joyT = .6; olcham(); } if ((kadrT -= dt) > 0 || T.pauza) return; const d = .1; kadrT = d; const g = seans.g, e = T.efir?.bosqich === 'oyin' ? T.efir : null, l = T.kadr = g.kadrda(asp()), eng = l[0]?.kuch > .15 ? l[0] : null; for (const k in T.yangi) T.yangi[k] = min(1, T.yangi[k] + d / 75);
    const nima = $('tl-nima'); nima.textContent = eng ? NARSA[eng.id].nom : ''; nima.classList.toggle('bor', !!eng); const i = T.savol || T.chatda ? -1 : g.yaqin(), s = $('tl-salom'); T.yonida = i; s.hidden = i < 0; if (i >= 0) s.classList.toggle('muxlis', g.odamlar[i].fan > 0); if (!e) return;
    // Yangi narsa ko'rsatilsa qiziqish oshadi, bitta joyda uzoq tursa kamayadi
    const yordam = 1 + kuch('petlichka') * .5 + kuch('stabil') * .35; let osh = min(.9, g.o.v * .3) + (T.kam ? .5 : 0);
    for (const q of l.slice(0, 2)) { if (q.kuch < .15) continue; const y = T.yangi[q.id] ?? 1, n = NARSA[q.id]; osh += q.kuch * y * 11; T.yangi[q.id] = max(0, y - d * (.06 + q.kuch * .12)); e.korildi[q.id] = (e.korildi[q.id] || 0) + d; if (e.korildi[q.id] >= .8 && y > .55 && !(e.aytildi[q.id] > e.t - 40)) { e.aytildi[q.id] = e.t; T.hype = min(100, T.hype + 7); chal('tanga'); gaplar(n.gap, min(3, 1 + floor(log10(e.odam + 1)))); } }
    T.hype = clamp(T.hype + (osh * yordam - (1.7 + T.hype * .04)) * d, 0, 100); T.nima = eng?.id;
    const v = T.vaz; if (v && !v.bajarildi) { const q = l.find((x) => x.id === v.nima && x.kuch > .12); v.t = clamp(v.t + (q ? d * (.7 + q.kuch) : -d * .4), 0, 1.5); $('tl-vazifa').style.setProperty('--k', v.t / 1.5); if (v.t >= 1.5) bajardi(); else yonalish(v); }
    if ((e.fanT -= d) < 0 && e.odam >= 6) { const j = g.muxlis(); if (j < 0) e.fanT = 3; else { e.fanT = 15 + random() * 14; seans.hodisa('f', j); if (!e.fanN++) xabar("Muxlisingiz kelyapti. Yaqinlashsa salomlashing"); } }
  }
  // Topshiriqdagi narsa qayerda: strelka va masofa
  function yonalish(v) { const n = NARSA[v.nima], b = $('tl-yon'); if (!b) return; const o = seans.g.kamera(), kq = atan2(-(o.t[0] - o.p[0]), -(o.t[2] - o.p[2])), nq = n.yon ? atan2(-n.yon[0], -n.yon[2]) : atan2(-(n.x - o.p[0]), -(n.z - o.p[2])); b.firstChild.style.transform = `rotate(${-burFarq(kq, nq)}rad)`; b.lastChild.textContent = n.yon ? 'osmonda' : `${round(hypot(n.x - odam.x, n.z - odam.z))} m`; }
  function vazifaChiz() {
    const v = T.vaz, b = $('tl-vazifa'); b.hidden = !v; if (!v) return; const p = el('p'), y = el('span', 'tel__strelka'); y.id = 'tl-yon'; y.append(el('i', '', '↑'), el('b', '', '')); p.append(el('b', '', v.ism), v.bajarildi ? "Ko'rsatdingiz, rahmat!" : `${NARSA[v.nima].ni} ko'rsating`); b.replaceChildren(p, y, el('strong', '', `${son(v.som)} so'm`)); b.classList.toggle('bajarildi', !!v.bajarildi); b.style.setProperty('--t', `${v.qoldi}s`); if (!v.bajarildi) yonalish(v);
  }
  function bajardi() { const v = T.vaz; v.bajarildi = 1; T.hype = min(100, T.hype + 10); chal('yaxshi'); vazifaChiz(); chatQosh(v.ism, "Ko'rdim! Rahmat 😍"); T.efir.pulsV -= 1200; }
  // Yonidagi odam bilan salomlashish
  function salomlash() {
    const i = T.yonida, g = seans.g, p = g.odamlar[i]; if (!telda() || T.pauza || !p || i < 0) return; const fan = p.fan > 0, yangi = !p.tanish; if (seans.yozilyapti) seans.hodisa('e', i); else g.ol('e', i); chal(fan ? 'rekord1' : 'yaxshi'); const b = $('tl-gap'); b.textContent = tanla(fan ? MUXLIS : SALOM); b.classList.remove('chiq'); void b.offsetWidth; b.classList.add('chiq');
    if (T.efir?.bosqich === 'oyin' && (fan || yangi)) { T.hype = min(100, T.hype + (fan ? 11 : 3)); if (fan) kopGap('muxlis', 2); } T.yonida = -1; $('tl-salom').hidden = true;
  }
  function silash() { chal('mushuk'); if (T.efir?.bosqich === 'oyin' && !(T.efir.silandi > T.efir.t - 45)) { T.efir.silandi = T.efir.t; T.hype = min(100, T.hype + 8); gaplar(NARSA.mushuk.gap, 2); } else if (!T.efir) xabar("Mushuk xurillayapti"); }

  // ================================================================ Chat
  const chatTar = [];
  function chatQosh(ism, gap, tur = '') { const li = el('li', tur), b = el('b', '', ism); if (tur !== 'd') b.style.color = ismRang(ism); li.append(b, gap); $('tl-chat').append(li); while ($('tl-chat').children.length > 14) $('tl-chat').firstChild.remove(); chatTar.push({ ism, gap }); if (chatTar.length > 30) chatTar.shift(); }
  const gaplar = (l, n) => { const e = T.efir; [...l].sort(() => random() - .5).slice(0, n).forEach((s, i) => setTimeout(() => T.efir === e && e && chatQosh(tanla(D.ismlar), s), 250 + i * 420 + random() * 300)); }, kopGap = (tur, n) => gaplar(GAP[tur], n);
  async function chatYoz(matn) {
    const s = matn.trim(), e = T.efir; if (!s || !e) return false; let r; try { r = await api('/yt/gap', { kanal: D.men, text: s }); } catch (x) { xabar(x.message, 'xato'); return false; } chatQosh(c.H.nom, r.gap.matn, 'men'); chal('tugma'); if (e.t - e.yozT > 5) { e.yozT = e.t; T.hype = min(100, T.hype + 5); }
    const l = JAVOB.find(([q]) => q.test(s))[1], n = min(4, 1 + floor(log10(e.odam + 2) * 1.6)); for (let i = 0; i < n; i++) setTimeout(() => T.efir === e && chatQosh(tanla(D.ismlar), tanla(l).replaceAll('{nom}', c.H.nom).replace(/\{oyin\}/g, () => NARSA[tanla(Object.keys(NARSA))].nom)), 700 + i * 500 + random() * 700); return true;
  }

  // ================================================================ Efir
  async function efirBoshla() {
    if (T.band || T.efir || !telda()) return; T.band = true; ovozBoshla(); let r; try { r = await api('/boshla', { oyin: 'kocha' }); } catch (e) { T.band = false; return xabar(e.message, 'xato'); } T.band = false; if (!telda()) return;
    $('tl-chat').replaceChildren(); chatTar.length = 0; T.hype = 30; T.yangi = {}; T.vaz = T.savol = null; T.zum = T.zumM = 1;
    T.efir = { id: r.id, davom: r.davom, bosqich: 'sanoq', t: 0, sn: 0, odam: 0, odamM: 0, som: 0, chatT: 1, savolT: 15 + random() * 6, savollar: [...KSAVOL, ...SAVOL.slice(0, 7)].sort(() => random() - .5), donatlar: [], rahmat: [], qoshimcha: 0, pauzaJ: 0, yozT: -9, fanT: 7, fanN: 0, korildi: {}, aytildi: {}, haqiqiy: [] }; tugmalar(); vazifaChiz(); hud(r.davom); $('tl-savol').hidden = $('tl-donat').hidden = true;
  }
  function efirYur(dt) {
    const e = T.efir, g = seans.g; if (!T.pauza) e.t += dt; e.odam += (e.odamM - e.odam) * min(1, dt * 1.4);
    if (e.bosqich === 'sanoq') {
      const n = 3 - floor(e.t / .75), s = $('tl-sanoq'); if (n !== e.sn && n > 0) { e.sn = n; s.hidden = false; s.textContent = n; s.classList.remove('ur'); void s.offsetWidth; s.classList.add('ur'); chal('sanoq'); } if (e.t < 2.25 || g.t % 1 > .06 && e.t < 3.4) return;
      // Ko'cha shu daqiqadan qayta boshlanadi: odam va mashinalar o'z joyida, endi hammasi yozib boriladi
      s.hidden = true; const t = g.t, b = c.H.buyum; seans.boshla('kocha', round(t) / 100, URUG); seans.yozishniBoshla(); oxirgi = null; oxY = oxZ = -99; yozZum = 1; seans.hodisa('q', b.telefon, b.stabil, b.operator); seans.hodisa('m', T.kam); const h = seans.g; h.jonli = true; h.joy(odam.x, odam.z, odam.yaw, odam.pitch); h.k = { ...g.k }; h.op = { ...g.op }; h.asbob = { ...g.asbob }; e.bosqich = 'oyin'; e.t = 0; e.bosh = e.pulsV = performance.now(); chal('efir'); kopGap('yangi', 2); xabar(barmoq ? "Siz efirdasiz! Ko'chani ko'rsating" : "Siz efirdasiz! Yuring va atrofni ko'rsating", 'zor'); tugmalar(); return;
    }
    if (e.bosqich !== 'oyin') return; const p = T.pauza; if (p && e.pauzaJ < D.pauza) { e.pauzaJ += dt; e.qoshimcha += dt; } const qol = e.davom + e.qoshimcha - (performance.now() - e.bosh) / 1000; if (qol <= 0) return efirTugat();
    if (performance.now() - e.pulsV > D.puls * 1000) { e.pulsV = performance.now(); puls(); }
    if ((e.chatT -= dt) < 0) { e.chatT = clamp(2.7 - log10(e.odam + 1) * .62, .34, 2.7) * (.6 + random() * .8); const n = T.nima && NARSA[T.nima]; chatQosh(tanla(D.ismlar), tanla(p && random() < .3 ? GAP.pauza : T.hype < 14 && random() < .5 ? GAP.zerikK : T.hype > 78 && random() < .35 ? GAP.zor : n && random() < .4 ? n.gap : random() < .6 ? GAP.kocha : GAP.oddiy)); }
    if (!T.savol && !p && (e.savolT -= dt) < 0 && qol > 11 && !T.chatda) savolBer(); if (T.savol) { if (p) T.savol.tugaydi += dt * 1000; if (performance.now() > T.savol.tugaydi) savolYop(-4); } if (e.donatlar.length && !e.donat) donatKor(e.donatlar.shift()); if ((hudT -= dt) < 0) { hudT = .12; hud(qol); }
  }
  function hud(q) { const e = T.efir; if (q !== undefined) T.qoldi = q; $('tl-odam').textContent = son(e?.odam || 0); $('tl-som').textContent = son(e?.som || 0); const t = e ? T.qoldi : c.H.tel.davom; $('tl-vaqt').textContent = vaqtYoz(t); const k = e ? clamp(t / e.davom, 0, 1) : 1; $('tl-bat').style.transform = `scaleX(${k})`; $('tl-bat').classList.toggle('kam', k < .2); $('tl-hayp').style.transform = `scaleX(${T.hype / 100})`; $('tl-hson').textContent = round(T.hype); }
  async function puls() {
    const e = T.efir, rahmat_ = e.rahmat, tasma = seans.ol(), v = T.vaz; e.rahmat = []; let r;
    try { r = await api('/puls', { id: e.id, hype: round(T.hype * 10) / 10, rahmat: rahmat_, tasma, tik: seans.tik, oyin: 'kocha', pauza: T.pauza, bajardi: v?.bajarildi ? v.id : null }); } catch (x) { if (T.efir !== e) return; if (x.kod === 409) return efirTugat(); seans.qaytar(tasma); e.rahmat = rahmat_; return xabar(x.message, 'xato'); }
    if (r.pul !== null) c.holatQoy({ pul: r.pul, obuna: c.H.obuna + r.obuna, jami: c.H.jami + r.donat.reduce((a, d) => a + d.som, 0) }); if (T.efir !== e) return; e.odamM = r.odam; e.som = r.jami; e.donatlar.push(...r.donat); for (const g of r.gaplar) chatQosh(g.ism, g.matn, 'haq');
    for (const n of r.haqiqiy) if (!e.haqiqiy.includes(n)) { chatQosh(n, 'efirga kirdi', 'haq'); xabar(`${n} efiringizni ko'ryapti`, 'zor'); chal('yaxshi'); T.hype = min(100, T.hype + 6); } e.haqiqiy = r.haqiqiy; if (r.plaket) { xabar(`${son(r.plaket)} obunachi! YouTube sizga knopka yubordi`, 'zor'); chal('rekord'); }
    if ('vazifa' in r) { const y = r.vazifa; if (y && y.id !== T.vaz?.id && NARSA[y.nima]) { T.vaz = { ...y, t: 0 }; chal('savol'); chatQosh(y.ism, `${NARSA[y.nima].ni} ko'rsating, ${son(y.som)} so'm tashlayman!`, 'd'); vazifaChiz(); } else if (!y && T.vaz) { if (!T.vaz.bajarildi) chatQosh(T.vaz.ism, "Mayli, keyingi safar ko'rarman"); T.vaz = null; vazifaChiz(); } }
  }
  function savolBer() {
    const e = T.efir, s = e.savollar.pop(); e.savolT = 17 + random() * 9; if (!s) return; const [gap, ...jav] = s, ism = tanla(D.ismlar), SEK = 10; jav.sort(() => random() - .5); T.savol = { ism, jav, tugaydi: performance.now() + SEK * 1000 }; chatQosh(ism, gap); const b = $('tl-savol'), p = el('p'), d = el('div'); p.append(el('b', '', ism), gap);
    jav.forEach(([t], i) => { const q = el('button'); q.type = 'button'; q.append(el('kbd', '', i + 1), t); q.onclick = () => javob(i); d.append(q); }); b.replaceChildren(p, d); b.style.setProperty('--t', SEK + 's'); b.hidden = true; void b.offsetWidth; b.hidden = false; chal('savol');
  }
  function javob(i) { const s = T.savol; if (!s?.jav[i]) return; const [t, ball] = s.jav[i]; if (t === 'Bloklash') chatQosh(s.ism, 'bloklandi', 'men'); else chatQosh(c.H.nom, t, 'men'); savolYop(ball); chal(ball > 5 ? 'yaxshi' : ball > 0 ? 'tugma' : 'yomon'); if (ball > 5) kopGap('zor', 2); }
  function savolYop(ball) { T.savol = null; $('tl-savol').hidden = true; T.hype = clamp(T.hype + ball * (ball > 0 ? 1 + kuch('petlichka') : 1), 0, 100); }
  function donatKor(d) {
    const e = T.efir, b = $('tl-donat'), q = el('button', 'tug tug--kichik', barmoq ? 'Rahmat!' : 'Rahmat! (Enter)'); e.donat = d; q.type = 'button'; q.onclick = rahmat; b.className = 'donat' + (d.zor ? ' zor' : '') + (d.haq ? ' haq' : ''); const t = el('span', 'tangalar'); for (let i = 0; i < (d.zor ? 26 : 12); i++) { const x = el('i'); x.style.cssText = `left:${random() * 100}%;animation-delay:${random() * .5}s;--b:${(random() - .5) * 90}px`; t.append(x); }
    b.replaceChildren(t, el('b', '', d.ism), el('span', 'son', `${son(d.som)} so'm`), el('p', '', d.gap), q); b.hidden = true; void b.offsetWidth; b.hidden = false; chal('donat', d.zor); chatQosh(d.ism, `${son(d.som)} so'm tashladi: ${d.gap}`, 'd'); if (d.zor) kopGap('donat', 4); else if (random() < .5) kopGap('donat', 1); clearTimeout(e.donatT); e.donatT = setTimeout(donatYop, e.donatlar.length > 2 ? 3000 : 4800);
  }
  function donatYop() { if (!T.efir) return; clearTimeout(T.efir.donatT); T.efir.donat = null; $('tl-donat').hidden = true; }
  function rahmat() { const e = T.efir; if (!e?.donat) return; e.rahmat.push(e.donat.id); chatQosh(c.H.nom, `Rahmat, ${e.donat.ism}!`, 'men'); T.hype = min(100, T.hype + 5); chal('yaxshi'); donatYop(); }
  function pauza(v = !T.pauza) {
    if (T.efir?.bosqich !== 'oyin') return; T.pauza = v; chal('tugma'); $('tl-menyu').hidden = !v; $('tel').dataset.pauza = v ? 1 : ''; c.toxta(); if (!v) return; if (random() < .6) kopGap('pauza', 1);
    const t = (m, f, k, a) => { const b = el('button', 'tug' + (a ? ' tug--asosiy' : ''), m); b.type = 'button'; if (k && !barmoq) b.append(el('kbd', '', k)); b.onclick = f; return b; }; $('tl-menyu').replaceChildren(el('h2', '', 'Pauza'), el('p', '', "Tomoshabinlar kutib turibdi"), t('Davom etish', () => pauza(false), 'Esc', 1), t('Efirni tugatish', () => efirTugat())); if (!barmoq) $('tl-menyu').querySelector('button').focus({ preventScroll: true });
  }
  async function efirTugat() {
    const e = T.efir; if (!e || e.bosqich === 'tugadi') return; const sanoq = e.bosqich === 'sanoq'; e.bosqich = 'tugadi'; clearTimeout(e.donatT); T.savol = T.vaz = null; for (const i of ['tl-savol', 'tl-donat', 'tl-vazifa', 'tl-menyu', 'tl-sanoq']) $(i).hidden = true; let r = null; const tasma = sanoq ? [] : seans.ol(), tik = seans.tik; for (let i = 0; i < 3 && !r; i++) try { r = await api('/tugat', { id: e.id, tasma, tik }); } catch (x) { if (x.kod) break; await kut(1.2); }
    seans.yozishniTugat(); T.efir = null; T.pauza = T.chatda = false; $('tel').dataset.pauza = ''; tugmalar(); hud(); if (!r) { try { c.holatQoy(await api('')); } catch { /* keyin yangilanadi */ } xabar('Efir uzildi, donat saqlandi', 'xato'); return c.rejimQoy('yur'); } c.diskYangi(); c.holatQoy(r.holat); c.yakun(r, true);
  }

  // ================================================================ Tugmalar
  const yoziladi = (e) => e.target.closest?.('input,textarea');
  function tugma(e) {
    const k = e.code; if (!telda()) { if (k === 'KeyF' && c.rejim === 'yur' && kochada() && !yoziladi(e)) { if (!e.repeat) ol(); return true; } return false; }
    if (yoziladi(e)) { if (k === 'Escape') e.target.blur(); return true; } if (e.repeat) return !/^(Key[WASD]|Arrow|Shift)/.test(k); if (k === 'Escape') { if (T.efir) pauza(); else qoy(); return true; } if (T.pauza) return !['Enter', 'Space', 'Tab'].includes(k);
    if (T.savol && /^(Digit|Numpad)[1-3]$/.test(k)) { javob(+k.at(-1) - 1); return true; } if (k === 'KeyC') { kamAlmash(); return true; } if (k === 'KeyE') { salomlash(); return true; } if (k === 'KeyX' || k === 'KeyZ') { zumla(T.zumM * (k === 'KeyX' ? 1.5 : 1 / 1.5)); return true; }
    if (k === 'Enter' || k === 'KeyF') { if (T.efir?.donat) rahmat(); else if (!T.efir) k === 'Enter' ? efirBoshla() : qoy(); return true; } if (k === 'KeyT' && T.efir) { e.preventDefault(); $('tl-yoz').focus(); return true; } return false;
  }
  $('t-tel').onclick = ol; $('tl-yop').onclick = () => T.efir ? pauza(true) : qoy(); $('tl-kam').onclick = () => kamAlmash(); $('tl-efir').onclick = efirBoshla; $('tl-salom').onclick = salomlash; $('tl-yoz').addEventListener('focus', () => { T.chatda = true; c.toxta(); }); $('tl-yoz').addEventListener('blur', () => { T.chatda = false; });
  $('tl-form').onsubmit = async (e) => { e.preventDefault(); const i = $('tl-yoz'); if (!i.value.trim()) return i.blur(); if (await chatYoz(i.value)) { i.value = ''; i.blur(); } };

  // ================================================================ YouTube uchun: birovning yoki eski efirning ko'chasini kichik rasmga chizish
  const kk = new THREE.PerspectiveCamera(60, 16 / 9, .05, 400);
  kochaRasm.f = (g, x) => {
    const f = g.kamera(), kor = kocha.g.visible, w = min(640, c.ch.r.domElement.width), h = round(w * 9 / 16), ichi = [c.pc.g, ...Object.values(c.uy.bor)].filter((q) => q.visible); kocha.g.visible = true; ichi.forEach((q) => { q.visible = false; }); kocha.qoy(g, { men: g.kam > 0, op: g.kam !== 2, dron: g.kam !== 3 });
    kk.position.set(...f.p); kk.lookAt(...f.t); kk.rotateZ(f.bur); kk.fov = f.fov; kk.updateProjectionMatrix(); kk.updateMatrixWorld(); c.ch.kichik(c.sahna, kk, w, h, g.t); x.drawImage(c.ch.r.domElement, 0, c.ch.r.domElement.height - h, w, h, 0, 0, 1280, 720); kocha.g.visible = kor; ichi.forEach((q) => { q.visible = true; });
  };

  return { I: T, seans, kocha, kochada, korin, yur, joy, yakunJoy, olcham, ol, qoy, tugma, zumla, kamAlmash, salomlash, silash, pauza, efirBoshla, efirTugat, chatTar, SHAVA, YO, bajardi: () => T.vaz && bajardi(), donatQosh: (d) => T.efir.donatlar.push(d), savolBer, namuna: (s, d) => telNamuna(s, d, kocha), tez: () => 1 / T.zum, yuradimi: () => telda() && !T.pauza && !T.chatda && T.efir?.bosqich !== 'tugadi' };
}

// ================================================================ Do'kondagi 3D ko'rinishi: telefon, stabilizator, mikrofon, powerbank, operator
const TELRANG = ['#4a4f5c', '#2f6fd0', '#7b4bd8', '#d8d2c4', '#2b2d34'], EKRANR = ['#5a7a9a', '#35c0ff', '#ff5fa8', '#ffb13d', '#8d4dff'];
function telNamuna(s, d, kocha) {
  const g = new THREE.Group(), Q = (geo, m, ...a) => qosh(g, geo, m, ...a), qora = rangli('#15161b', .35, .3), po = rangli('#c9ccd6', .22, .9);
  const telefon = (o, k, x, y, z, ry, dr) => { // orqasi bilan turadi: kameralari ko'rinsin
    const t = new THREE.Group(); t.position.set(x, y, z); t.rotation.y = ry; o.add(t); const q = (geo, m, ...a) => qosh(t, geo, m, ...a), W = k ? .074 : .068, H = k ? .154 : .132, n = [1, 2, 3, 3, 4][k], u = [.01, .024, .03, .034, .042][k];
    q(quti(W, H, .0095, .0045, 3), rangli(TELRANG[k], k > 2 ? .2 : .32, k > 2 ? .65 : .25), 0, 0, 0); q(quti(W + .0008, H - .03, .004, .001), po, 0, 0, 0); if (k) q(quti(k > 2 ? W * .86 : u + .008, k > 2 ? u : .014 + n * .016, .0035, .0015, 2), rangli(TELRANG[k], .15, .7), k > 2 ? 0 : -W / 2 + u / 2 + .009, H / 2 - (k > 2 ? u / 2 + .008 : .012 + n * .008), .006);
    for (let i = 0; i < n; i++) { const r = [.005, .0075, .0085, .0105, .0115][k], a = k > 2 ? [-.022 + (i % 3) * .022 - (k > 3 ? (i % 3) * .001 : 0), H / 2 - .024 + (i > 2 ? -.024 : 0)] : k ? [-W / 2 + .021, H / 2 - .02 - i * .0195] : [-W / 2 + .013, H / 2 - .013], K = (geo, m, z_) => q(geo, m, a[0], a[1], z_, PI / 2); K(silindr(r, r, .004, 22), po, .0085); K(silindr(r * .84, r * .84, .0046, 22), qora, .0086); K(silindr(r * .5, r * .5, .005, 18), rangli('#1b2c66', .05, .4), .0087); q(shar(r * .16, 8, 6), nurli('linza', '#a8c8ff', 1.6), a[0] - r * .2, a[1] + r * .22, .0112); }
    q(shar(.0028, 8, 6), nurli('chaqmoq', '#fff0c8', 2.6), k > 2 ? W / 2 - .012 : W / 2 - .014, H / 2 - .014, .0052); if (dr) { q(quti(W * .93, H * .95, .002, .001), nurli('telek' + k, EKRANR[k], .9), 0, 0, -.0045); q(silindr(.012, .012, .002, 20), nurli('teltug', '#ff3b4e', 1.6), 0, -H / 2 + .03, -.0058, PI / 2); } return t;
  };
  if (s === 'telefon') { telefon(g, d, -.028, 0, 0, .42); const t = telefon(g, d, .056, -.004, -.03, PI + .35, 1); t.rotation.z = -.04; }
  else if (s === 'stabil' && d) {
    telefon(g, 2, 0, .215, 0, .3).rotation.z = PI / 2; if (d === 1) { for (let i = 0; i < 4; i++) Q(silindr(.0045 + i * .0014, .0045 + i * .0014, .072, 12), po, 0, .13 - i * .068, 0); Q(silindr(.0135, .0125, .12, 16), qora, 0, -.16, 0); Q(silindr(.005, .005, .006, 12), nurli('selfitug', '#ff4f6b', 1.4), 0, -.13, .013, PI / 2); Q(quti(.05, .02, .02, .004), qora, 0, .17, 0); }
    else { const r = d === 3 ? .019 : .016; Q(silindr(r, r * .88, .16, 22), qora, 0, -.1, 0); Q(silindr(r * 1.05, r * 1.05, .012, 22), d === 3 ? MAT.tilla() : po, 0, -.018, 0); Q(shar(.0085, 14, 10), rangli('#d8dbe2', .4), 0, -.045, r); Q(silindr(.004, .004, .004, 12), nurli('stabtug', '#ff3b4e', 1.6), 0, -.07, r, PI / 2); Q(silindr(.021, .021, .032, 22), qora, 0, .008, 0); Q(quti(.018, .13, .016, .006, 2), qora, .052, .085, -.02, 0, 0, -.5); Q(silindr(.019, .019, .03, 22), qora, .09, .15, -.02, PI / 2); Q(quti(.016, .085, .014, .005, 2), qora, .096, .19, -.02); Q(silindr(.017, .017, .03, 22), po, .088, .222, -.012, 0, 0, PI / 2); if (d === 3) { Q(halqa(.0195, .0018, 26, 6), nurli('stabled', '#5cf0ff', 2.4), 0, .025, 0, PI / 2); for (const a of [0, 2.1, 4.2]) Q(quti(.012, .012, .1, .004), qora, sin(a) * .045, -.187, cos(a) * .045, .2, a); } }
  } else if (s === 'petlichka' && d) { Q(silindr(.011, .011, .03, 18), qora, -.03, .03, 0); Q(shar(.0145, 18, 14), MAT.mato('#17181c', 40), -.03, .05, 0); Q(quti(.006, .03, .014, .002), po, -.03, .022, -.013); if (d === 1) { for (let i = 0; i < 26; i++) { const a = i * .5; Q(shar(.0024, 6, 5), qora, -.03 + a * .009, .012 - sin(a * .8) * .006 - a * .0022, .004 + cos(a) * .01); } Q(silindr(.0035, .0035, .02, 10), MAT.tilla(), .094, -.024, .01, 0, 0, PI / 2); } else { Q(quti(.066, .04, .034, .012, 3), rangli('#22242c', .3, .3), .045, .012, 0); Q(quti(.04, .02, .001, .0005), nurli('mikek', '#5cf0c8', 1.6), .045, .014, .0175); Q(quti(.024, .026, .012, .005, 2), rangli('#22242c', .3, .3), 0, -.012, .03); Q(shar(.0025, 8, 6), nurli('mikled', '#40ff80', 3), 0, -.006, .037); } }
  else if (s === 'powerbank' && d) { const w = .06 + d * .009, h = .1 + d * .018; Q(quti(w, h, .02 + d * .003, .008, 3), rangli(['', '#2f7d63', '#23252e', '#c9ccd6'][d], .35, d > 1 ? .5 : .1), 0, 0, 0); for (let i = 0; i < 4; i++) Q(shar(.0022, 8, 6), nurli('pbled', '#7dffb0', 3), -w / 2 + .014 + i * .008, h / 2 - .014, .011 + d * .0015); Q(quti(w * .5, .009, .001, .0004), rangli('#e8eaf0', .5), 0, -h / 2 + .022, .0112 + d * .0015); if (d === 3) Q(quti(.03, .014, .001, .0004), nurli('pbek', '#8fd8ff', 1.8), .012, h / 2 - .018, .0157); for (const x of [-.012, .012]) Q(quti(.012, .006, .006, .001), qora, x, h / 2 - .001, 0); }
  else if (s === 'operator' && d) { g.add(kocha.odamNamuna(d)); if (d === 3) { const x = .62, y = 1.62; Q(quti(.24, .08, .3, .035, 3), po, x, y, 0, .1); Q(shar(.045, 16, 12), qora, x, y - .045, .14); Q(shar(.02, 12, 10), nurli('dronkoz', '#8fd8ff', 1.4), x, y - .045, .175); for (const i of [-1, 1]) for (const j of [-1, 1]) { Q(quti(.22, .022, .03, .006, 2), qora, x + i * .15, y + .02, j * .13, 0, -i * j * .7); Q(silindr(.02, .02, .06, 12), po, x + i * .23, y + .035, j * .2); Q(silindr(.125, .125, .004, 26), rangli('#8a8fa0', .4, .2), x + i * .23, y + .07, j * .2); Q(shar(.014, 8, 6), nurli(j < 0 ? 'dronq' : 'drony', j < 0 ? '#ff3040' : '#40ff80', 2.4), x + i * .23, y, j * .2); } } }
  birlashtir(g); return g;
}
