// «Strimer uyi»: YouTube oynasi — bosh sahifa, video ko'rish, kanallar, birovning jonli efiri (chat va donat), o'z kanalim (yuklash, daromad, knopka).
// Video — rasm fayli emas, o'yin yozuvi: brauzer o'yinni xuddi o'shanday qaytadan o'ynatadi (strimer_seans.js).
import { surat, yangiTakror, yangiNamoyish, kadrChiz, vaqtYoz, KAYF } from 'strimer-seans';
import { GAP, ismRang } from 'strimer-gap';
import { dizaynChiz, ustaxona } from 'strimer-muqova';
import { lenta, kesish, qisqaRasm } from 'strimer-qisqa';
import { jadvalQator } from 'strimer-studio';

const { round, max, min, floor, random, abs } = Math, tanla = (l) => l[floor(random() * l.length)], clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const oldin = (s) => s < 60 ? 'hozirgina' : s < 3600 ? `${floor(s / 60)} daqiqa oldin` : s < 86400 ? `${floor(s / 3600)} soat oldin` : s < 2592000 ? `${floor(s / 86400)} kun oldin` : `${floor(s / 2592000)} oy oldin`;
const MISOL = { kub: 'Kub yugur: tikanlar orasidan', nishon: 'Nishon: bitta ham o\'q ketmaydi', poyga: 'Tungi poyga: 200 km/soat', ilon: 'Neon ilon: eng uzun dum', minora: 'Minora: osmongacha qurdik', ritm: 'Ritm: xatosiz chalindi', penalti: 'Penalti: beshta gol ketma-ket', kosmos: 'Kosmos: boshliq bilan jang', omon: 'Omon qol: to\'da ichida', menejer: 'Futbol menejeri: final kuni' };
// Knopka ranglari: bronza, kumush, oltin, olmos
export const KNRANG = ['#c98d5a', '#cfd3dd', '#e8bd57', '#9fe8ff'];

// Muqova: 6 xil tayyor ko'rinish yoki ustaxonada yasalgani (dizayn). x — 640x360 tuval
export function muqovaChiz(x, { oyin, muqova = 0, nom = '', dizayn = null }) {
  if (dizayn) return dizaynChiz(x, dizayn, oyin);
  const W = 640, H = 360, s = surat(oyin); x.save(); x.clearRect(0, 0, W, H); const RG = [['#ff2f55', '#ffd34d'], ['#5b2bff', '#4ff5e0'], ['#0fa958', '#e9ff7a'], ['#ff6a00', '#fff1a8'], ['#e11dff', '#ffd6fb'], ['#0b0b12', '#c6ff4a']][muqova % 6];
  const yoz = (t, a, b, k, c, eni, al = 'left', chet = 'rgba(0,0,0,.85)') => { let q = k; x.textAlign = al; x.textBaseline = 'middle'; x.lineJoin = 'round'; const so = t.toUpperCase().split(' '); let l; do { x.font = `900 ${q}px "Unbounded","Segoe UI",Arial`; l = ['']; for (const w of so) { const y = l.at(-1) ? l.at(-1) + ' ' + w : w; if (x.measureText(y).width <= eni || !l.at(-1)) l[l.length - 1] = y; else l.push(w); } q -= 3; } while (q > 18 && (l.length > 2 || l.some((w) => x.measureText(w).width > eni))); l.slice(0, 3).forEach((w, i) => { const y = b + (i - (l.length - 1) / 2) * q * 1.2; x.lineWidth = q * .26; x.strokeStyle = chet; x.strokeText(w, a, y); x.fillStyle = c; x.fillText(w, a, y); }); };
  if (muqova === 1) { x.drawImage(s, 160, 40, 360, 270, 0, 0, W, H); const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, RG[0]); g.addColorStop(.62, 'rgba(91,43,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); yoz(nom, 34, 180, 58, '#fff', 330); }
  else if (muqova === 2) { x.fillStyle = RG[0]; x.fillRect(0, 0, W, H); x.save(); x.translate(400, 176); x.rotate(.06); x.fillStyle = '#fff'; x.fillRect(-216, -128, 432, 256); x.drawImage(s, -206, -118, 412, 236); x.restore(); yoz(nom, 30, 282, 44, RG[1], 580); }
  else if (muqova === 3) { x.drawImage(s, 0, 0, W, H); x.fillStyle = RG[0]; x.beginPath(); x.moveTo(0, 232); x.lineTo(W, 196); x.lineTo(W, H); x.lineTo(0, H); x.fill(); yoz(nom, W / 2, 274, 48, '#fff', 590, 'center', '#7a2f00'); }
  else if (muqova === 4) { x.drawImage(s, 100, 60, 440, 247, 0, 0, W, H); x.strokeStyle = RG[0]; x.lineWidth = 20; x.strokeRect(10, 10, W - 20, H - 20); yoz(nom, W / 2, 78, 48, RG[1], 570, 'center', '#5d0070'); }
  else if (muqova === 5) { x.fillStyle = '#0b0b12'; x.fillRect(0, 0, W, H); x.drawImage(s, 120, 0, 400, 360, 270, 0, 370, H); x.fillStyle = '#0b0b12'; x.beginPath(); x.moveTo(250, 0); x.lineTo(340, 0); x.lineTo(270, H); x.lineTo(250, H); x.fill(); yoz(nom, 28, 170, 46, RG[1], 270); x.fillStyle = RG[1]; x.fillRect(28, 320, 90, 8); }
  else { x.drawImage(s, 0, 0, W, H); const g = x.createLinearGradient(0, 120, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.88)'); x.fillStyle = g; x.fillRect(0, 0, W, H); yoz(nom, 28, 270, 46, RG[1], 584); }
  x.restore();
}
export async function tasmaOch(b64) { const b = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).json(); }

export function yangiYoutube(y, ich, orta) {
  const { el, son, D } = y, O = D.oyinlar, kat = y.asosiy, tana = el('div', 'yt' + (kat ? '' : ' yt--kichik')); let sah = { k: 'bosh' }, tarix = [], pl = null, jonli = null, uz = null, raq = 0, koradi = false;
  const tug = (matn, f, sinf = '') => { const b = el('button', 'tug ' + sinf, matn); b.type = 'button'; b.onclick = f; return b; };
  const menyu = el('nav', 'ilova__menyu'), BOL = [['bosh', 'Bosh sahifa'], ['qisqa', 'Qisqa'], ['studiya', 'Kanalim'], ['jonlim', 'Efirim']]; for (const [k, n] of BOL) { const b = el('button', '', n); b.type = 'button'; b.dataset.b = k; b.onclick = () => { y.chal('tugma'); tarix = []; bor({ k }); }; menyu.append(b); } if (kat) orta.append(menyu); else ich.append(menyu); ich.append(tana);
  const avatar = (nom, r = 36) => { const a = el('i', 'avatar', [...nom.trim()][0]?.toUpperCase() || '?'); a.style.background = ismRang(nom); a.style.setProperty('--r', r + 'px'); return a; };
  const knopkalar = (n) => { const s = el('span', 'knlar'); for (let i = 0; i < n; i++) { const b = el('i'); b.style.background = KNRANG[i]; b.title = `${D.knopka[i]} knopka`; s.append(b); } return s; };
  const xatoda = (f) => async (...a) => { try { return await f(...a); } catch (x) { y.xabar(x.message, 'xato'); } };

  // ---------------------------------------------------------------- Sahifalar orasida yurish
  function bor(yangi, orqaga) {
    if (!orqaga && sah.k !== yangi.k && ['video', 'efir', 'kanal', 'treyler', 'kes', 'muqova'].includes(yangi.k)) tarix.push(sah); const j = jonli; if (j?.mehmonman && !(yangi.k === 'efir' && yangi.kim === j.kim)) y.api('/birga', { amal: 'ket', kanal: j.kim }).catch(() => {}); sah = yangi; raq++; pl = null; jonli = null; uz?.(); uz = null; for (const b of menyu.children) { b.classList.toggle('shu', b.dataset.b === sah.k); if (b.dataset.b === 'jonlim') b.hidden = !y.I.efir; if (b.dataset.b === 'studiya') b.dataset.son = y.kutilgan() ? 1 : ''; } tana.scrollTop = 0; return SAH[sah.k](sah, raq).catch((x) => { tana.replaceChildren(el('p', 'bosh', x.message), tug('Qayta urinish', () => bor(sah, 1))); });
  }
  const orqa = () => tug('Orqaga', () => { y.chal('tugma'); bor(tarix.pop() || { k: 'bosh' }, 1); }, 'tug--kichik');
  const eskimi = (n) => n !== raq; const kutamiz = () => { if (!tana.children.length || sah.k !== 'studiya') tana.replaceChildren(el('p', 'bosh', 'Yuklanyapti…')); };

  // ---------------------------------------------------------------- Kartalar
  function rasm(v, vaqt, efirda) { const q = el('span', 'vkarta__rasm'), c = el('canvas'); c.width = 640; c.height = 360; muqovaChiz(c.getContext('2d'), v); q.append(c, el('b', efirda ? 'jonli2' : '', vaqt)); return q; }
  const vkarta = (v, f) => { const b = el('button', 'vkarta'), m = el('span', 'vkarta__matn'); b.type = 'button'; b.dataset.video = v.id; m.append(el('b', '', v.nom), el('small', '', v.kanal), el('small', '', v.pastki ?? `${son(v.kor)} ko'rish · ${oldin(v.yosh)}`)); b.append(rasm(v, vaqtYoz(v.sek)), m); b.onclick = () => { y.chal('tugma'); f ? f() : bor({ k: 'video', id: v.id }); }; return b; };
  const jkarta = (j) => { const b = el('button', 'vkarta vkarta--jonli'), m = el('span', 'vkarta__matn'); b.type = 'button'; b.dataset.efir = j.kim; m.append(el('b', '', j.nom), el('small', '', j.men ? 'Sizning efiringiz' : j.kanal), el('small', '', `${son(j.odam)} kishi ko'ryapti`)); b.append(rasm({ oyin: j.oyin, nom: j.nom, muqova: 0 }, 'JONLI', 1), m); b.onclick = () => { y.chal('tugma'); bor(j.men && y.I.efir ? { k: 'jonlim' } : { k: 'efir', kim: j.kim }); }; return b; };
  const qkarta = (v) => { const b = el('button', 'qkarta'), m = el('span'); b.type = 'button'; m.append(el('b', '', v.nom), el('small', '', `${son(v.kor)} ko'rish`)); b.append(qisqaRasm(v), m); b.onclick = () => { y.chal('tugma'); bor({ k: 'qisqa', id: v.id }); }; return b; };
  const bolim = (nom, l, sinf = 'vtur') => { const s = el('section'), g = el('div', sinf); s.append(el('h3', '', nom)); g.append(...l); s.append(g); return s; };
  const treyler = (o) => ({ id: 't-' + o, oyin: o, nom: MISOL[o], muqova: Object.keys(O).indexOf(o) % 6, kanal: `${O[o].nom} · rasmiy`, sek: 60, pastki: 'O\'yin treyleri' });

  // ---------------------------------------------------------------- O'ynatgich
  function oynatgich(o) {
    const q = el('div', 'pleyer'), cv = el('canvas'), x = cv.getContext('2d'), past = el('div', 'pleyer__past'), b = el('button', 'pleyer__tug'), r = el('input'), v = el('span'), katta = el('button', 'pleyer__katta'); cv.width = kat ? 960 : 640; cv.height = cv.width * 9 / 16; const m = cv.width / 1280; b.type = katta.type = 'button'; r.type = 'range'; r.min = 0; r.max = 1000; r.setAttribute('aria-label', 'Videoni surish'); past.append(b, r, v); q.append(cv, katta, past);
    const p = { q, cv, x, yur: true, t: 0, chiz() { x.setTransform(m, 0, 0, m, 0, 0); o.chiz(x); }, uzunlik: o.uzunlik, joy: 0, belgi() { b.dataset.h = p.yur ? 'pauza' : p.joy >= p.uzunlik ? 'qayta' : 'yur'; b.setAttribute('aria-label', p.yur ? 'Pauza' : "O'ynatish"); katta.dataset.h = b.dataset.h; katta.hidden = p.yur; } };
    const al = () => { if (!p.yur && p.joy >= p.uzunlik) { o.ga(0); p.joy = 0; } p.yur = !p.yur; p.belgi(); }; b.onclick = katta.onclick = cv.onclick = al; r.oninput = () => { p.joy = r.value / 1000 * p.uzunlik; o.ga(p.joy); p.chiz(); yozuv(); }; const yozuv = () => { v.textContent = `${vaqtYoz(p.joy)} / ${vaqtYoz(p.uzunlik)}`; r.style.setProperty('--p', p.joy / p.uzunlik * 100 + '%'); }; let hT = 0;
    p.kadr = (dt) => { if (!p.yur) return; p.t = min(p.t + dt, .1); let n = 0; while (p.t >= 1 / 60) { p.t -= 1 / 60; o.qadam(); p.joy += 1 / 60; n = 1; } if (n) p.chiz(); if (p.joy >= p.uzunlik) { p.yur = false; p.joy = p.uzunlik; p.belgi(); } if ((hT += dt) > .25) { hT = 0; if (document.activeElement !== r || p.yur) r.value = p.joy / p.uzunlik * 1000; yozuv(); } };
    p.belgi(); yozuv(); return p;
  }
  const ovoz = (...a) => { if (kat && koradi && pl?.yur !== false) y.chal(...a); };

  const yordamchi = (n) => ({ tug, avatar, obunaTug, tasmaOch, bor, ovoz, orqa, eskimi: () => eskimi(n) });

  const SAH = {
    // ================================================================ Qisqa videolar lentasi, kesish va muqova ustaxonasi
    async qisqa({ id }, n) { kutamiz(); const p = await lenta(y, tana, yordamchi(n), id); if (!eskimi(n)) pl = p; },
    async kes({ id }, n) { kutamiz(); const p = await kesish(y, tana, yordamchi(n), id); if (!eskimi(n)) pl = p; },
    async muqova({ v, nom, qayt }) { ustaxona(y, tana, { oyin: v.oyin, nom: nom || v.nom || '', dizayn: v.dizayn, saqla: async (d) => { if (v.chiqdi) { await y.api('/yt/yukla', { video: v.id, title: v.nom, muqova: v.muqova, dizayn: d }); y.xabar('Muqova almashdi', 'zor'); } y.chal('yaxshi'); tarix.pop(); bor({ k: 'studiya', yukla: v.chiqdi ? 0 : v.id, dizayn: d, nom }, 1); }, orqa: () => { y.chal('tugma'); tarix.pop(); bor(qayt || { k: 'studiya' }, 1); } }); },
    // ================================================================ Bosh sahifa
    async bosh(_, n) {
      if (!tana.querySelector('.vtur')) kutamiz(); const r = await y.api('/yt'); if (eskimi(n)) return; yangiPul(r.yangi); const l = [], birov = r.jonli.filter((j) => !j.men), men = r.jonli.filter((j) => j.men && y.I.efir);
      if (y.kutilgan()) l.push(posilka()); if (birov.length + men.length) l.push(bolim('Hozir efirda', [...birov, ...men].map(jkarta)));
      if (r.obunalar.length) l.push(bolim('Obunalarim', r.obunalar.map((k) => { const b = el('button', 'kanalcha'); b.type = 'button'; b.append(avatar(k.nom, 30), el('b', '', k.nom)); b.onclick = () => bor({ k: 'kanal', kim: k.kim }); return b; }), 'kanallar'));
      if (r.videolar.length) l.push(bolim('Yangi videolar', r.videolar.map((v) => vkarta(v)))); l.push(bolim("O'yinlar", Object.keys(O).map((o) => vkarta(treyler(o), () => bor({ k: 'treyler', oyin: o })))));
      if (!r.videolar.length) l.unshift(el('p', 'bosh', "Hali hech kim video qo'ymagan. OBS'da video yozing yoki strim qiling: birinchi video sizniki bo'lsin.")); tana.replaceChildren(...l);
    },
    // ================================================================ O'yin treyleri
    async treyler({ oyin: o }) {
      const nm = () => yangiNamoyish(o, 1 + floor(random() * 9999), .985); let q = nm(), joy = 0; pl = oynatgich({ uzunlik: 60, qadam: () => { q.qadam(); joy++; }, ga: (s) => { const k = floor(s * 60); if (k < joy) { q = nm(); joy = 0; } while (joy < k) { q.qadam(); joy++; } }, chiz: (x) => q.chiz(x) });
      const b = el('div', 'vbosh'); b.append(el('h2', '', MISOL[o]), el('p', 'bosh', O[o].izoh)); const t = el('div', 'vqator'); t.append(tug("Steam'da ochish", () => y.och('steam', o), 'tug--asosiy')); tana.replaceChildren(orqa(), pl.q, b, t);
    },
    // ================================================================ Video
    async video({ id }, n) {
      kutamiz(); const r = await y.api('/yt/video/' + id); if (eskimi(n)) return; const v = r.video, l = [orqa()]; let tasma = null; if (r.tasma) try { tasma = await tasmaOch(r.tasma); } catch { /* yozuv buzilgan */ } if (eskimi(n)) return;
      if (tasma) { const tk = yangiTakror({ ovoz }); tk.qosh(tasma); const bosh = r.dan || tk.bosh; tk.ga(bosh); const kam0 = { x: r.obs.x, y: r.obs.y, k: r.obs.k, yoniq: r.obs.kam }; pl = oynatgich({ uzunlik: max(1, (r.tik - bosh) / 60), qadam: () => tk.qadam(), ga: (s) => tk.ga(bosh + round(s * 60)), chiz: (x) => kadrChiz(x, tk.m, { t: y.vaqt(), nom: v.kanal, jihoz: r.jihoz, kam: tk.m.kam || kam0, fps: min(r.fps, 240), homiylar: r.homiylar }) }); l.push(pl.q); }
      else { const q = el('div', 'pleyer'); q.append(rasm(v, 'Yozuvi eskirgan')); l.push(q); }
      const b = el('div', 'vbosh'); b.append(el('h2', '', v.nom), el('p', 'bosh', `${son(v.kor)} ko'rish · ${v.chiqdi ? oldin(v.yosh) : 'hali yuklanmagan'}${v.tur === 'strim' ? ' · strim yozuvi' : ''}${r.eng ? ` · eng ko'pi ${son(r.eng)} kishi` : ''}${r.mehmon.length ? ` · mehmon: ${r.mehmon.join(', ')}` : ''}`)); l.push(b, kanalQator(r.kanal, r, () => bor({ k: 'video', id }, 1), v)); if (v.chiqdi) l.push(izohlar(v, r)); tana.replaceChildren(...l);
    },
    // ================================================================ Kanal
    async kanal({ kim }, n) {
      if (kim === D.men) return bor({ k: 'studiya' }, 1); kutamiz(); const r = await y.api('/yt/kanal/' + encodeURIComponent(kim)); if (eskimi(n)) return; const b = el('div', 'kbosh'), m = el('div'), t = el('div', 'vqator'); m.append(el('h2', '', r.nom), el('p', 'bosh', `${son(r.obuna)} obunachi · ${son(r.kor)} ko'rish · rekord ${son(r.rekord)} tomoshabin`), knopkalar(r.knopka), ...yutuqlar(r.yutuq)); t.append(obunaTug(r.kim, r.azo, () => bor({ k: 'kanal', kim }, 1))); b.append(avatar(r.nom, 64), m, t);
      tana.replaceChildren(orqa(), b, ...(r.jonli ? [bolim('Hozir efirda', [jkarta(r.jonli)])] : []), ...(r.jadval.length ? [bolim('Strim jadvali', r.jadval.map((q) => jadvalQator(y, q)), 'jadval')] : []), ...(r.qisqa.length ? [bolim('Qisqa videolar', r.qisqa.map(qkarta), 'qtur')] : []), r.videolar.length ? bolim('Videolar', r.videolar.map((v) => vkarta(v))) : el('p', 'bosh', 'Bu kanalda hali video yo\'q.'));
    },
    // ================================================================ O'z kanalim
    async studiya({ yukla, dizayn, nom }, n) {
      kutamiz(); const r = await y.api('/yt/studiya'); if (eskimi(n)) return; yangiPul(r.yangi, r.holat); const h = y.H, l = [], b = el('div', 'kbosh'), m = el('div'); m.append(el('h2', '', h.nom), el('p', 'bosh', `${son(h.obuna)} obunachi · ${son(h.yt.kor)} ko'rish${r.azo ? ` · ${son(r.azo)} ta o'quvchi obuna` : ''}`), knopkalar(h.knopka), ...yutuqlar(h.yutuq)); b.append(avatar(h.nom, 64), m);
      if (y.kutilgan()) l.push(posilka()); l.push(b); if (r.qoralama.length) l.push(bolim('Yuklanmagan yozuvlar', r.qoralama.map((v) => qoralama(v, v.id === yukla, v.id === yukla ? dizayn : null, v.id === yukla ? nom : '')), 'qoralar')); l.push(daromad(h.yt, h)); const uzun = r.videolar.filter((v) => v.tur !== 'qisqa'), qis = r.videolar.filter((v) => v.tur === 'qisqa'); if (qis.length) l.push(bolim('Qisqa videolarim', qis.map(menikim), 'meniki'));
      if (uzun.length) l.push(bolim('Videolarim', uzun.map(menikim), 'meniki')); else l.push(el('p', 'bosh', "Kanalingizda hali video yo'q. OBS'da «Video yozish»ni bosing yoki strim qiling: strim o'zi shu yerga tushadi.")); tana.replaceChildren(...l); if (yukla) tana.querySelector('.qora.och')?.scrollIntoView({ block: 'center' });
    },
    // ================================================================ O'z efirim: chat va hisob
    async jonlim() {
      if (!y.I.efir) return bor({ k: 'studiya' }, 1); const u = el('ol', 'jchat'), f = chatForma(async (s) => y.chatYoz(s)), h = el('div', 'jsonlar'); const ov = el('div', 'ovozq'), yech = y.ovozUla(ov); tana.replaceChildren(h, ov, u, f); const uzil = y.chatUla(u); y.chatInput(f.firstChild); const yoz = () => { const e = y.I.efir; if (e) h.replaceChildren(...[['Tomoshabin', son(e.odam)], ['Donat', son(e.som)], ['Qiziqish', round(y.I.hype)]].map(([a, b]) => { const d = el('div'); d.append(el('small', '', a), el('b', '', b)); return d; })); }; yoz(); const i = setInterval(yoz, 500); uz = () => { uzil(); yech(); clearInterval(i); };
    },
    // ================================================================ Birovning efiri
    async efir({ kim }, n) {
      kutamiz(); const r = await y.api(`/yt/efir/${encodeURIComponent(kim)}?dan=-1&gap=0`); if (eskimi(n)) return; if (!r.tirik) { tana.replaceChildren(orqa(), el('p', 'bosh', `${r.kanal} hozir efirda emas.`), tug("Kanalini ko'rish", () => bor({ k: 'kanal', kim }, 1), 'tug--asosiy')); return; }
      const cv = el('canvas'), x = cv.getContext('2d'), q = el('div', 'pleyer pleyer--jonli'), odam = el('span', 'pleyer__odam'), u = el('ol', 'jchat'), t = el('div', 'jtomosha'), chap = el('div', 'jtomosha__chap'), ong = el('div', 'jtomosha__ong'); cv.width = kat ? 960 : 640; cv.height = cv.width * 9 / 16; q.append(cv, odam);
      jonli = { kim, x, m: cv.width / 1280, tk: yangiTakror({ ovoz }), r, dan: 0, gap: 0, oxir: r.tik, t: 0, sor: 0, n, donatlar: [], donat: null, dT: 0, chatT: 1.5, chat: [], korgan: new Set(r.ovozlar.map((d) => d.id + d.ism)), u, odam }; const nom = el('h2', '', r.nom); jonli.nomi = nom; const kq = el('div'); jonli.kq = kq; const bq = jonli.bq = el('div', 'birgaq'), ov = jonli.ov = el('div', 'ovozq'); bq.hidden = ov.hidden = true;
      const f = chatForma(async (s) => { const g = await y.api('/yt/gap', { kanal: kim, text: s }); jonli.gap = max(jonli.gap, g.gap.id); qatorQosh(g.gap.ism, g.gap.matn, 'men'); return true; }); const nq = el('div', 'vqator'); nq.append(nom); chap.append(q, nq); if (!r.men) { const d = donatForma(kim), b = tug('Donat', () => { d.hidden = !d.hidden; y.chal('tugma'); if (!d.hidden) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 'tug--tilla'); d.hidden = true; nq.append(b); chap.append(d); } chap.prepend(bq); chap.append(kq); ong.append(el('h3', '', 'Chat'), ov, u, f); t.append(chap, ong); tana.replaceChildren(orqa(), t); kqYangi(r); qabul(r, true);
    },
  };

  // ---------------------------------------------------------------- Umumiy bo'laklar
  const yutuqlar = (q) => { const l = []; if (q?.kubok) l.push(el('span', 'yutuqcha', `🏆 ${q.kubok} ta kibersport kubogi`)); for (const g of q?.yil || []) l.push(el('span', 'yutuqcha yutuqcha--yil', `★ ${g}-yil strimeri`)); return l; };
  function obunaTug(kim, azo, keyin) { const b = tug(azo ? 'Obuna bo\'lgansiz' : "Obuna bo'lish", xatoda(async () => { b.disabled = true; try { const r = await y.api('/yt/obuna', { kanal: kim }); y.chal(r.azo ? 'yaxshi' : 'tugma'); if (r.azo) y.xabar('Obuna bo\'ldingiz. Efirga chiqsa xabar keladi', 'zor'); keyin(r); } finally { b.disabled = false; } }), azo ? '' : 'tug--qizil'); b.dataset.obuna = kim; return b; }
  function kanalQator(k, r, keyin, v) {
    const d = el('div', 'vqator'), a = el('button', 'kanalcha'); a.type = 'button'; const m = el('span'); m.append(el('b', '', k.nom), el('small', '', `${son(k.obuna)} obunachi`)); a.append(avatar(k.nom), m, knopkalar(k.knopka)); a.onclick = () => bor({ k: 'kanal', kim: k.kim }); d.append(a); if (!r.men) d.append(obunaTug(k.kim, r.azo, keyin));
    if (v?.chiqdi) { const l = tug(`👍 ${son(v.layk)}`, xatoda(async () => { const q = await y.api('/yt/layk', { video: v.id }); l.textContent = `👍 ${son(q.layk)}`; l.classList.toggle('shu', q.laykim); y.chal(q.laykim ? 'yaxshi' : 'tugma'); }), r.laykim ? 'shu' : ''); l.setAttribute('aria-label', 'Layk'); if (r.men) l.disabled = true; d.append(el('span', 'bosh'), l); if (!r.men) d.append(shikoyat('strim_video', v.id)); } return d;
  }
  // Shikoyat: sababini tanlaydi, mod.py ko'radi
  const shikoyat = (kind, ref) => { const b = tug('Shikoyat', () => { const q = el('span', 'shik'); for (const [k, n] of [['sokinish', "So'kinish"], ['spam', 'Reklama'], ['boshqa', 'Boshqa']]) { const c = tug(n, async () => { try { const r = await fetch('/api/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, ref, reason: k }) }), d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Yuborilmadi'); y.xabar('Shikoyat yuborildi, rahmat'); } catch (x) { y.xabar(x.message, 'xato'); } q.replaceWith(b); }, 'tug--kichik'); q.append(c); } b.replaceWith(q); }, 'tug--kichik tug--sokin'); return b; };
  function chatForma(yubor) { const f = el('form', 'jforma'), i = el('input'), b = el('button', 'tug tug--asosiy tug--kichik', 'Yuborish'); i.maxLength = 120; i.placeholder = 'Chatga yozish…'; i.setAttribute('aria-label', 'Chatga yozish'); i.autocomplete = 'off'; f.append(i, b); f.onsubmit = xatoda(async (e) => { e.preventDefault(); const s = i.value.trim(); if (!s) return i.blur(); i.value = ''; try { if (await yubor(s) === false) i.value = s; } catch (x) { i.value = s; throw x; } }); return f; }
  function izohlar(v, r) {
    const s = el('section', 'izohlar'), f = el('form', 'jforma'), i = el('input'), b = el('button', 'tug tug--asosiy tug--kichik', 'Yozish'), u = el('ul'); i.maxLength = 200; i.placeholder = 'Izoh yozing…'; i.setAttribute('aria-label', 'Izoh'); f.append(i, b); const chiz = (l) => { s.firstChild.textContent = l.length ? `Izohlar: ${l.length}` : 'Izohlar'; u.replaceChildren(...l.map((q) => { const li = el('li'), d = el('div'), p = el('p', '', q.matn), h = el('small', '', ` ${oldin(q.yosh)}`), n = el('b', '', q.ism); n.append(h); d.append(n, p); li.append(avatar(q.ism, 30), d); if (q.kim === D.men || r.men || D.owner) li.append(tug("O'chirish", xatoda(async () => chiz((await y.api('/yt/ochir', { izoh: q.id })).izohlar)), 'tug--kichik tug--sokin')); else li.append(shikoyat('strim_izoh', q.id)); return li; })); if (!l.length) u.append(el('p', 'bosh', "Birinchi izohni siz yozing.")); };
    f.onsubmit = xatoda(async (e) => { e.preventDefault(); if (!i.value.trim()) return; const q = await y.api('/yt/izoh', { video: v.id, text: i.value }); i.value = ''; chiz(q.izohlar); y.chal('tugma'); }); s.append(el('h3', '', 'Izohlar'), f, u); chiz(r.izohlar); return s;
  }
  function posilka() { const n = y.H.knopka, d = el('div', 'posilka'), i = el('i'), m = el('div'); i.style.setProperty('--c', KNRANG[n]); m.append(el('b', '', `YouTube sizga ${D.knopka[n].toLowerCase()} knopka yubordi!`), el('small', '', `${son(D.plaket[n])} obunachi uchun mukofot. Quti eshik yonida turibdi.`)); d.append(i, m, tug('Qutini ochish', () => y.pochtaOch(), 'tug--asosiy')); return d; }
  const yangiPul = (q, h) => { if (h) y.holatQoyJim(h); if (!q) return; if (q.pul >= 1) y.xabar(`YouTube: +${son(q.kor)} ko'rish, +${son(q.pul)} so'm`, 'zor'); };

  // Daromad: ariza -> tekshiruv -> har ko'rish uchun so'm
  function daromad(m, h) {
    const s = el('section', 'daromad'), q = D.mon, d = el('div', 'daromad__ich'); s.append(el('h3', '', 'Daromad'), d); const shart = (nom, bor_, ker) => { const p = el('div', 'shart' + (bor_ >= ker ? ' bor' : '')), i = el('i'); i.style.setProperty('--p', min(1, bor_ / ker)); p.append(el('span', '', nom), el('b', '', `${son(min(bor_, ker))} / ${son(ker)}`), i); return p; };
    if (m.mon < 0) { const n = el('div'); n.append(el('small', '', "Yig'ilgan pul"), el('b', 'son', `${son(m.pul)} so'm`), el('small', '', `Har bir ko'rish uchun ${q.som} so'm. Jami: ${son(m.jami)} so'm`)); const b = tug('Hamyonga olish', xatoda(async () => { b.disabled = true; try { const r = await y.api('/yt/yech', {}); y.holatQoy(r.holat); y.chal('oldi'); y.zarb(); y.xabar(`${son(r.som)} so'm hamyonga tushdi`, 'zor'); } finally { b.disabled = false; } }), 'tug--asosiy'); b.disabled = m.pul < 1000; if (b.disabled) b.title = "Kamida 1 000 so'm yig'ilsin"; d.append(n, b); }
    else if (m.mon > 0) { d.append(el('p', '', `Arizangiz ko'rib chiqilyapti. Javob ${round(m.mon)} soniyada keladi.`)); const n = raq; setTimeout(() => { if (!eskimi(n)) { y.xabar('YouTube daromadni yoqdi! Endi ko\'rishlar uchun pul tushadi', 'zor'); y.chal('rekord'); bor({ k: 'studiya' }, 1); } }, (m.mon + 1) * 1000); }
    else { const yet = h.obuna >= q.obuna && m.kor >= q.kor, b = tug('Ariza berish', xatoda(async () => { b.disabled = true; try { const r = await y.api('/yt/ariza', {}); y.holatQoyJim(r.holat); y.chal('yaxshi'); bor({ k: 'studiya' }, 1); } finally { b.disabled = false; } }), 'tug--asosiy'); b.disabled = !yet; const n = el('div'); n.append(el('p', '', `Daromadni yoqsangiz, har ko'rish uchun ${q.som} so'm tushadi.`), shart('Obunachi', h.obuna, q.obuna), shart("Ko'rish", m.kor, q.kor)); d.append(n, b); } return s;
  }
  // Yuklash: nom va muqova
  function qoralama(v, och, yangiD, yangiNom) {
    const d = el('article', 'qora' + (och ? ' och' : '')), c = el('canvas'), f = el('form'), i = el('input'), mq = el('div', 'muqovalar'), q = el('div', 'vqator'); let mu = v.muqova, diz = yangiD || v.dizayn; c.width = 640; c.height = 360; const x = c.getContext('2d'); i.maxLength = 60; i.placeholder = 'Video nomi'; i.setAttribute('aria-label', 'Video nomi'); i.value = yangiNom || v.nom || (v.oyin === 'suhbat' ? '' : `${v.oyin === 'kocha' ? "Ko'cha" : O[v.oyin]?.nom || ''}: `); const chiz = () => muqovaChiz(x, { oyin: v.oyin, nom: i.value || 'Nomsiz', muqova: mu, dizayn: diz });
    for (let k = 0; k < 6; k++) { const b = el('button', k === mu && !diz ? 'shu' : ''), e = el('canvas'); b.type = 'button'; e.width = 160; e.height = 90; b.setAttribute('aria-label', `${k + 1}-muqova`); const z = e.getContext('2d'); z.scale(.25, .25); muqovaChiz(z, { oyin: v.oyin, nom: 'Nomi', muqova: k }); b.append(e); b.onclick = () => { mu = k; diz = null; ust.textContent = "O'zim yasayman"; [...mq.children].forEach((w, j) => w.classList.toggle('shu', j === k)); chiz(); y.chal('tugma'); }; mq.append(b); } const ust = tug(diz ? 'Muqovani tuzatish' : "O'zim yasayman", () => { y.chal('tugma'); bor({ k: 'muqova', v: { ...v, dizayn: diz }, nom: i.value, qayt: { k: 'studiya', yukla: v.id, dizayn: diz, nom: i.value } }); }, 'tug--kichik'); mq.append(ust); i.oninput = chiz; chiz(); const yb = el('button', 'tug tug--asosiy', "YouTube'ga yuklash");
    f.onsubmit = xatoda(async (e) => { e.preventDefault(); yb.disabled = true; try { await y.api('/yt/yukla', { video: v.id, title: i.value, muqova: mu, dizayn: diz }); y.chal('rekord'); y.xabar("Video chiqdi! Ko'rishlar asta-sekin yig'iladi", 'zor'); bor({ k: 'studiya' }, 1); } finally { yb.disabled = false; } }); q.append(yb, tug("Ko'rish", () => bor({ k: 'video', id: v.id })), ochir(v)); f.append(el('small', '', `Uzunligi ${vaqtYoz(v.sek)}`), i, mq, q); d.append(c, f); return d;
  }
  // Ikki marta bosilsa o'chadi
  const ochir = (v) => { const b = tug("O'chirish", xatoda(async () => { if (!b.dataset.aniq) { b.dataset.aniq = 1; b.textContent = "Rostdan o'chirilsinmi?"; setTimeout(() => { delete b.dataset.aniq; b.textContent = "O'chirish"; }, 3000); return; } await y.api('/yt/ochir', { video: v.id }); y.xabar("Video o'chirildi"); bor({ k: 'studiya' }, 1); }), 'tug--kichik tug--sokin'); return b; };
  function menikim(v) { const d = el('article', 'menv'), b = el('button', 'menv__och'), m = el('span'); b.type = 'button'; m.append(el('b', '', v.nom), el('small', '', `${son(v.kor)} ko'rish${v.osyapti ? ' ↑' : ''} · ${son(v.layk)} layk · ${oldin(v.yosh)}`)); const q = v.tur === 'qisqa'; b.append(q ? qisqaRasm(v) : rasm(v, vaqtYoz(v.sek)), m); b.onclick = () => { y.chal('tugma'); bor({ k: q ? 'qisqa' : 'video', id: v.id }); }; d.append(b, el('b', 'narx', v.pul ? `${son(v.pul)} so'm` : '')); if (v.yozuv) d.append(tug('Qisqa video', () => { y.chal('tugma'); bor({ k: 'kes', id: v.id }); }, 'tug--kichik')); if (!q) d.append(tug('Muqova', () => { y.chal('tugma'); bor({ k: 'muqova', v }); }, 'tug--kichik')); d.append(ochir(v)); return d; }

  // ---------------------------------------------------------------- Birovning efirini ko'rish
  const kqYangi = (r) => jonli.kq.replaceChildren(kanalQator({ kim: jonli.kim, nom: r.kanal, obuna: r.obuna, knopka: r.knopka }, r, (q) => { jonli.r.azo = q.azo; jonli.r.obuna = q.obuna; kqYangi(jonli.r); }));
  function qatorQosh(ism, gap, tur = '') { const j = jonli, li = el('li', tur), b = el('b', '', ism); if (tur !== 'd') b.style.color = ismRang(ism); li.append(b, gap); j.u.append(li); while (j.u.children.length > 40) j.u.firstChild.remove(); j.chat.push({ ism, gap, rang: ismRang(ism) }); if (j.chat.length > 6) j.chat.shift(); }
  function donatForma(kim) {
    const d = el('div', 'dforma'), f = el('form'), i = el('input'), g = el('input'), q = el('div', 'dforma__q'); let n = 1000; i.type = 'number'; i.inputMode = 'numeric'; i.min = 500; i.step = 100; i.placeholder = "Boshqa"; i.setAttribute('aria-label', "Necha so'm"); g.maxLength = 80; g.placeholder = 'Donat bilan birga gap (shart emas)'; g.setAttribute('aria-label', 'Donat xabari'); const b = el('button', 'tug tug--tilla'), yoz = () => { b.textContent = `${son(n)} so'm donat`; [...q.children].forEach((w) => w.classList.toggle('shu', +w.dataset.n === n && !i.value)); }; for (const k of [500, 1000, 5000, 20000]) { const w = tug(son(k), () => { n = k; i.value = ''; yoz(); }, 'tug--kichik'); w.dataset.n = k; q.append(w); } q.append(i); i.oninput = () => { n = max(0, round(+i.value) || 0); yoz(); }; yoz();
    f.append(q, g, b); f.onsubmit = xatoda(async (e) => { e.preventDefault(); b.disabled = true; try { const r = await y.api('/yt/donat', { kanal: kim, som: n, text: g.value }); g.value = ''; y.holatQoyJim({ pul: r.pul }); y.chal('donat', n >= 20000); y.zarb(); y.xabar(`${son(n)} so'm tashladingiz. Strimer hozir ko'radi!`, 'zor'); } finally { b.disabled = false; } }); d.append(el('b', '', 'Donat qilish'), f); return d;
  }
  function qabul(r, boshi) {
    const j = jonli; j.r = { ...j.r, ...r }; if (!r.tirik) return tugadi(); if (r.son !== j.r.sonB && j.r.sonB) return bor(sah, 1); j.r.sonB = r.son; for (const b of r.bolak) j.tk.qosh(b); j.dan = r.dan; j.oxir = max(j.oxir, r.tik); j.kam0 = { x: r.obs.x, y: r.obs.y, k: r.obs.k, yoniq: r.obs.kam };
    if (boshi) { j.tk.ga(max(j.tk.tasma[0]?.[0] ?? 0, r.tik - 240)); } for (const g of r.gaplar) { j.gap = max(j.gap, g.id); if (g.kim !== D.men || boshi) qatorQosh(g.ism, g.matn, g.kim === j.kim ? 'ega' : g.kim === D.men ? 'men' : 'haq'); } for (const d of r.ovozlar) { const k = d.id + d.ism; if (!j.korgan.has(k)) { j.korgan.add(k); j.donatlar.push(d); } }
    j.nomi.textContent = r.nom; j.odam.textContent = `JONLI · ${son(r.odam)} kishi · ${vaqtYoz(r.sek)}`; y.holatQoyJim({ pul: r.pul }); birgaQ(r.mehmon); ovozQ(r.ovoz);
  }
  // Men shu efirda mehmonman: harakat tugmalari va chiqish
  function birgaQ(q) {
    const j = jonli, men = !!q?.men; if (j.mehmonman && !men) { y.xabar(q ? 'Efirda endi boshqa mehmon' : 'Birga strim tugadi'); } if (men && !j.mehmonman) { y.xabar("Siz efirdasiz! Tomoshabinlar sizni ko'ryapti", 'zor'); y.chal('efir'); } const yangi = `${men}|${q?.nom || ''}`; j.mehmonman = men; if (j.bqh === yangi) { if (men) j.bqs.textContent = q.som ? `+${son(q.som)} so'm` : ''; return; } j.bqh = yangi; j.bq.hidden = !q; if (!q) return j.bq.replaceChildren();
    if (!men) return j.bq.replaceChildren(el('b', '', `Birga strim: ${q.nom} mehmon`)); j.bqs = el('b', 'son', q.som ? `+${son(q.som)} so'm` : ''); const t = el('div', 'kayflar'); D.kayf.forEach((tur, i) => { const b = el('button', '', KAYF[i]); b.type = 'button'; b.setAttribute('aria-label', tur); b.onclick = xatoda(async () => { b.disabled = true; setTimeout(() => { b.disabled = false; }, 1500); y.chal('tugma'); b.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], 300); await y.api('/birga', { amal: 'kayf', kanal: j.kim, tur }); }); t.append(b); });
    j.bq.replaceChildren(el('b', '', 'Siz shu efirda mehmonsiz'), j.bqs, t, tug('Chiqish', xatoda(async () => { const r = await y.api('/birga', { amal: 'ket', kanal: j.kim }); j.mehmonman = false; j.bqh = ''; j.bq.hidden = true; y.xabar(r.som ? `Birga strimdan ${son(r.som)} so'm topdingiz` : 'Efirdan chiqdingiz', r.som ? 'zor' : ''); }), 'tug--kichik'));
  }
  // Keyingi o'yinga ovoz berish
  function ovozQ(v) {
    const j = jonli; if (!v || v.golib && !v.muhlat && !v.bajarildi) { j.ov.hidden = true; j.ovh = ''; return; } y.ovozChiz(j.ov, v, v.golib || j.r.men ? null : xatoda(async (i) => { const r = await y.api('/ovoz', { kanal: j.kim, i }); y.chal('yaxshi'); ovozQ(r.ovoz); }));
  }
  function tugadi() {
    if (jonli?.mehmonman) { if (jonli.bqs?.textContent) y.xabar(`Birga strimdan ${jonli.bqs.textContent} topdingiz`, 'zor'); jonli.mehmonman = false; } if (jonli?.bq) jonli.bq.hidden = jonli.ov.hidden = true; const j = jonli; jonli = null; const d = el('div', 'tugadi'); d.append(el('b', '', 'Efir tugadi'), el('small', '', "Yozuvi strimerning kanaliga tushadi"), tug("Kanalini ko'rish", () => bor({ k: 'kanal', kim: j.kim }), 'tug--asosiy')); j.x.canvas.parentElement.append(d); }
  async function sora() { const j = jonli; if (!j || j.band) return; j.band = 1; try { const r = await y.api(`/yt/efir/${encodeURIComponent(j.kim)}?dan=${j.dan}&gap=${j.gap}`); if (jonli === j) qabul(r); } catch { /* keyingi safar */ } j.band = 0; }
  function jonliKadr(dt) {
    const j = jonli; if ((j.sor += dt) > 3.6) { j.sor = 0; sora(); } const qol = j.oxir - j.tk.tik, tez = qol > 900 ? 6 : qol > 660 ? 1.25 : qol < 150 ? .85 : 1; j.t = min(j.t + dt * tez, .25); let n = 0; while (j.t >= 1 / 60) { j.t -= 1 / 60; if (j.tk.tik < j.oxir) j.tk.qadam(); n = 1; }
    if (j.donat && (j.dT -= dt) < 0) j.donat = null; if (!j.donat && j.donatlar.length) { j.donat = j.donatlar.shift(); j.dT = 4; qatorQosh(j.donat.ism, `${son(j.donat.som)} so'm tashladi: ${j.donat.gap}`, 'd'); if (kat) y.chal('donat', j.donat.zor); } if ((j.chatT -= dt) < 0) { j.chatT = clamp(3.4 - Math.log10(j.r.odam + 1) * .7, .6, 3.4) * (.6 + random() * .8); qatorQosh(tanla(D.ismlar), tanla(j.r.oyin === 'kocha' && !j.r.pauza ? GAP[random() < .75 ? 'kocha' : 'yangi'] : j.r.hype > 75 && random() < .4 ? GAP.zor : j.r.pauza && random() < .3 ? GAP.pauza : GAP.oddiy)); }
    if (n) { j.x.setTransform(j.m, 0, 0, j.m, 0, 0); kadrChiz(j.x, j.tk.m, { t: y.vaqt(), nom: j.r.kanal, jihoz: j.r.jihoz, kam: j.tk.m.kam || j.kam0, fps: min(j.r.fps || 60, 240), pauza: j.r.pauza && qol < 2, donat: j.r.obs.donat && j.donat, chat: j.r.obs.chat ? j.chat.slice(-4) : null, homiylar: j.r.homiylar }); }
  }

  const boshi = () => ({ k: !kat && y.I.efir ? 'jonlim' : 'bosh' }); let efirda = false;
  return {
    och(a) { tarix = []; bor(a?.yukla ? { k: 'studiya', yukla: a.yukla } : a?.efir ? { k: 'efir', kim: a.efir } : a?.video ? { k: 'video', id: a.video } : a?.studiya ? { k: 'studiya' } : a?.kanal ? { k: 'kanal', kim: a.kanal } : a?.qisqa ? { k: 'qisqa' } : boshi()); },
    // Efir boshlansa yon ekrandagi YouTube o'z chatini ochadi, tugasa bosh sahifaga qaytadi
    yangila() { const e = !!y.I.efir; menyu.lastChild.hidden = !e; menyu.querySelector('[data-b="studiya"]').dataset.son = y.kutilgan() ? 1 : ''; if (e !== efirda) { efirda = e; if (!kat && koradi && (e || sah.k === 'jonlim')) { tarix = []; return bor(boshi(), 1); } if (sah.k === 'jonlim' && !e) return bor({ k: 'studiya' }, 1); } if (koradi && sah.k === 'studiya' && !tana.querySelector('input:focus') && !tana.querySelector('.qora')) bor(sah, 1); },
    kor(k) { koradi = k; if (k) { efirda = !!y.I.efir; if (!kat && !jonli && !pl) bor(boshi(), 1); else if (jonli) sora(); } },
    kadr(dt) { if (pl) pl.kadr(dt); if (jonli) jonliKadr(dt); }, chatFokus() { if (sah.k !== 'jonlim') bor({ k: 'jonlim' }, 1); tana.querySelector('.jforma input')?.focus(); },
  };
}
