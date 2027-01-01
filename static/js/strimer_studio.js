// «Strimer uyi»: Studio dasturi — birga strim va ovoz berish, homiylar, strim jadvali, kibersport, yil strimeri.
// Hisob serverda: py/game_strim2.py. Katta sahna: strimer_arena.js.
import { homiyChiz } from 'strimer-oyinlar';
import { surat, vaqtYoz } from 'strimer-seans';

const { max, min, round, floor, ceil } = Math;
const HAFTA = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'], OY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const ikki = (n) => String(n).padStart(2, '0'), kunFarq = (d) => round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(new Date().setHours(0, 0, 0, 0))) / 864e5);
export const kunNomi = (d) => { const k = kunFarq(d); return k === 0 ? 'Bugun' : k === 1 ? 'Ertaga' : `${d.getDate()}-${OY[d.getMonth()]}, ${HAFTA[d.getDay()]}`; };
const qancha = (s) => s <= 0 ? 'hozir' : s < 3600 ? `${ceil(s / 60)} daqiqadan keyin` : s < 86400 ? `${floor(s / 3600)} soatdan keyin` : `${floor(s / 86400)} kundan keyin`;
const oyinNomi = (D, o) => o === 'suhbat' ? 'Suhbat' : o === 'kocha' ? "Ko'cha" : D.oyinlar[o]?.nom || '';

// Jadvaldagi bitta strim: boshqaniki bo'lsa eslatma tugmasi, o'ziniki bo'lsa o'chirish
export function jadvalQator(y, q, keyin) {
  const { el, son } = y, d = el('div', 'jadvalq'), t = new Date(q.at * 1000), v = el('div', 'jadvalq__vaqt'), m = el('div', 'jadvalq__m'); v.append(el('b', 'son', `${ikki(t.getHours())}:${ikki(t.getMinutes())}`), el('small', '', kunNomi(t)));
  m.append(el('b', '', q.nom || oyinNomi(y.D, q.oyin)), el('small', '', `${keyin && !q.men ? q.kanal + ' · ' : ''}${q.nom && q.nom !== oyinNomi(y.D, q.oyin) ? oyinNomi(y.D, q.oyin) + ' · ' : ''}${qancha(q.qoldi)}${q.kutadi ? ` · ${son(q.kutadi)} kishi kutyapti` : ''}`)); d.append(v, m);
  const b = el('button', 'tug tug--kichik' + (q.eslat ? ' shu' : ''), q.men ? "O'chirish" : q.eslat ? 'Eslatma yoniq' : "Eslatma qo'yish"); b.type = 'button'; if (!q.men) b.setAttribute('aria-pressed', !!q.eslat);
  b.onclick = async () => { b.disabled = true; try { const r = await y.api('/jadval', { amal: q.men ? 'ochir' : 'eslat', id: q.id }); y.chal(q.men ? 'tugma' : 'yaxshi'); if (!q.men) { q.eslat = !q.eslat; b.textContent = q.eslat ? 'Eslatma yoniq' : "Eslatma qo'yish"; b.classList.toggle('shu', q.eslat); b.setAttribute('aria-pressed', q.eslat); if (q.eslat) y.xabar('Strim boshlanishidan oldin xabar keladi', 'zor'); } keyin?.(r); } catch (x) { y.xabar(x.message, 'xato'); } b.disabled = false; }; d.append(b); return d;
}

// Ovoz berish taxtasi. f(i) — bosilganda (tomoshabin), yo'q bo'lsa faqat natija. ochish(o) — strimer g'olib o'yinni ochadi
export function ovozChiz(y, joy, v, f, ochish) {
  const { el } = y, jami = max(1, v.son.reduce((a, b) => a + b, 0)), nom = (o) => y.D.oyinlar[o].nom; joy.hidden = false; const l = [el('b', '', v.golib ? (v.bajarildi ? "Tomoshabin tanlagan o'yin ketyapti" : `«${nom(v.golib)}» yutdi!`) : "Keyingi o'yin qaysi?")];
  if (!v.golib) v.oyinlar.forEach((o, i) => { const p = v.son[i] / jami, b = el(f ? 'button' : 'div', 'ovozq__b' + (v.men === i ? ' shu' : '')); if (f) { b.type = 'button'; b.onclick = () => f(i); } b.style.setProperty('--p', p); b.append(el('span', '', nom(o)), el('em', '', `${round(p * 100)}%`)); l.push(b); });
  l.push(el('small', '', v.golib ? (v.bajarildi ? "Tomoshabin ko'paydi" : `${vaqtYoz(v.muhlat)} ichida ochilsa, tomoshabin va donat ko'payadi`) : `${v.qoldi} soniya qoldi${f && v.men === null ? '. Bosib ovoz bering' : ''}`)); if (v.golib && !v.bajarildi && ochish) { const b = el('button', 'tug tug--kichik tug--asosiy', 'Shu o\'yinni ochish'); b.type = 'button'; b.onclick = () => ochish(v.golib); l.push(b); }
  joy.replaceChildren(...l);
}

export function yangiStudio(y, ich, orta) {
  const { el, son, D } = y, kat = y.asosiy, tana = el('div', 'studio' + (kat ? '' : ' studio--kichik')), menyu = el('nav', 'ilova__menyu'); let b0 = 'birga', raq = 0, koradi = false, yechish = null, sanoq = null;
  const tug = (m, f, s = '') => { const b = el('button', 'tug ' + s, m); b.type = 'button'; b.onclick = f; return b; };
  // Ikki marta bosilmasin va xato ko'rinsin
  const ish = (f) => async (e) => { const b = e?.currentTarget; if (b) b.disabled = true; try { await f(e); } catch (x) { y.xabar(x.message, 'xato'); } if (b) b.disabled = false; };
  const BOL = [['birga', 'Birga'], ['homiy', 'Homiylar'], ['jadval', 'Jadval'], ['kiber', 'Kibersport'], ['yil', 'Yil strimeri']]; for (const [k, n] of BOL) { const b = el('button', '', n); b.type = 'button'; b.dataset.b = k; b.onclick = () => { y.chal('tugma'); bor(k); }; menyu.append(b); } if (kat) orta.append(menyu); else ich.append(menyu); ich.append(tana);
  const eskimi = (n) => n !== raq;
  function bor(k, jim) { b0 = k; raq++; yechish?.(); yechish = null; clearInterval(sanoq); for (const b of menyu.children) { const shu = b.dataset.b === k; b.classList.toggle('shu', shu); if (shu) setTimeout(() => menyu.scrollTo({ left: b.offsetLeft - menyu.offsetLeft - (menyu.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }), 60); } if (!jim) { tana.replaceChildren(el('p', 'bosh', 'Yuklanyapti…')); tana.scrollTop = 0; } return SAH[k](raq).catch((x) => tana.replaceChildren(el('p', 'bosh', x.message), tug('Qayta urinish', () => bor(k)))); }
  const bolim = (nom, ...l) => { const s = el('section'); if (nom) s.append(el('h3', '', nom)); s.append(...l); return s; }, avatar = (nom) => { const a = el('i', 'avatar', [...nom.trim()][0]?.toUpperCase() || '?'); a.style.setProperty('--r', '34px'); a.style.background = `hsl(${[...nom].reduce((q, c) => q + c.charCodeAt(0) * 7, 0) % 360} 70% 70%)`; return a; };

  const SAH = {
    // ================================================================ Birga strim va ovoz berish
    async birga(n) {
      const e = y.I.efir, r = await y.api('/birga'); if (eskimi(n)) return; const l = [], m = y.I.mehmon;
      if (e && m) { const d = el('div', 'taklifk'), t = el('div'); t.append(el('b', '', `${m.nom} efirda`), el('small', '', `Mehmon donatning bir qismini oladi: hozir ${son(m.som)} so'm`)); d.append(avatar(m.nom), t, tug('Xayrlashish', ish(async () => { await y.api('/birga', { amal: 'ket' }); y.mehmonQoy(null); bor('birga'); }), 'tug--kichik')); l.push(bolim('Mehmon', d)); }
      if (e) { const o = el('div', 'ovozq ovozq--katta'); yechish = y.ovozUla(o); const bosh = Object.keys(y.H.kutub.disk).filter((k) => k !== y.I.oyin && !y.oynaBoladimi(k)).length, b = bosh < 2 ? tug("Steam'dan o'yin yuklash", () => y.och('steam')) : tug('Ovoz berishni boshlash', ish(async () => { const q = await y.api('/ovoz', { amal: 'boshla' }); y.ovozQoy(q.ovoz); y.chal('savol'); y.xabar('30 soniya ichida tomoshabin tanlaydi', 'zor'); })); l.push(bolim("O'yinni tomoshabin tanlasin", el('p', '', "Chatda uchta o'yin chiqadi. G'olibini ochsangiz, tomoshabin ham, donat ham ko'payadi." + (bosh < 2 ? " Buning uchun kompyuteringiz ko'taradigan yana kamida 2 ta o'yin yuklangan bo'lsin." : '')), o, b)); }
      if (!e) l.push(bolim('Ikki kishilik strim', el('p', '', "Efirga chiqing, keyin shu yerdan do'stingizni chaqiring: u sizning strimingizda yuz kamerasi bilan ko'rinadi. Tomoshabin 25% ko'p keladi, mehmon ham pul va obunachi oladi.")));
      if (!(e && m)) {
        const q = r.odamlar.map((o) => { const d = el('div', 'odamq'), t = el('div'); t.append(el('b', '', o.nom), el('small', '', `${son(o.obuna)} obunachi${o.dost ? " · do'st" : ''}`)); d.append(avatar(o.nom), t, el('small', o.bor ? 'bor' : '', o.efirda ? 'efirda' : o.bor ? 'shu yerda' : 'hozir yo\'q')); if (e && !o.efirda) d.append(tug('Chaqirish', async (ev) => { const b = ev.currentTarget; b.disabled = true; try { await y.api('/birga', { amal: 'chaqir', kim: o.kim }); b.textContent = 'Chaqirildi'; y.chal('chiq'); y.xabar(o.bor ? `${o.nom} javobini kuting` : `${o.nom} bildirishnomadan kiradi`, 'zor'); } catch (x) { b.disabled = false; y.xabar(x.message, 'xato'); } }, 'tug--kichik' + (o.bor ? ' tug--asosiy' : ''))); return d; });
        l.push(bolim(e ? 'Kimni chaqirasiz?' : "Do'stlar va obunachilar", ...(q.length ? q : [el('p', '', "Hali hech kim yo'q. Do'stlaringiz shu o'yinga bir marta kirsa, shu yerda chiqadi.")])));
      } tana.replaceChildren(...l);
    },
    // ================================================================ Homiylar
    async homiy(n, tayyor) {
      const r = tayyor || await y.api('/homiy'); if (eskimi(n)) return; const karta = (h) => {
        const d = el('article', 'homiyk'), c = el('canvas'), t = el('div'), x = c.getContext('2d'); c.width = 440; c.height = 64; c.style.width = '220px'; homiyChiz(x, h.homiy, 0, 2, 60); t.append(el('b', '', h.matn)); d.append(c, t, el('span', 'narx', `${son(h.som)} so'm`));
        if (h.holat === 0) d.append(tug('Shartnoma tuzish', ish(async () => { const q = await y.api('/homiy', { id: h.id }); y.chal('tiq'); y.xabar(`${h.nom} bilan shartnoma tuzildi`, 'zor'); SAH.homiy(raq, q); }), r.faol.length < r.eng ? 'tug--asosiy tug--kichik' : 'tug--kichik'));
        else if (h.holat === 1) { const i = el('i', 'foizch'); i.style.setProperty('--p', min(1, h.hisob / h.n)); t.append(i, el('small', '', `${son(floor(h.hisob))} / ${son(h.n)} · ${h.qoldi > 86400 ? `${floor(h.qoldi / 86400)} kun` : `${max(1, floor(h.qoldi / 3600))} soat`} qoldi`)); } else { t.append(el('small', '', h.holat === 2 ? "Bajarildi, pul to'landi" : 'Muddat tugadi')); d.classList.add(h.holat === 2 ? 'bor' : 'ket'); } return d; };
      const l = [], is = r.ishonch; if (r.faol.length) l.push(bolim('Faol shartnomalar', ...r.faol.map(karta))); l.push(bolim('Bugungi takliflar', el('p', '', `Shartnoma ${r.kunlar} kun turadi, birga ko'pi bilan ${r.eng} ta. Homiyning belgisi strimingizda ko'rinadi. ${is > 0 ? `Homiylar sizga ishonadi: to'lov ${is * 4}% ko'p.` : is < 0 ? `Bajarilmagan shartnomalar sabab to'lov ${-is * 4}% kam.` : "Bajarsangiz, keyingi takliflar qimmatroq bo'ladi."}`), ...(r.taklif.length ? r.taklif.map(karta) : [el('p', '', 'Bugungi takliflar tugadi, ertaga yangilari keladi.')])));
      if (!y.H.obs.homiy) { const d = el('div', 'taklifk'), t = el('div'); t.append(el('b', '', "Homiy belgisi OBS'da o'chiq"), el('small', '', "Ko'rinmasa, shartnoma hisoblanmaydi")); d.append(t, tug('Yoqish', ish(async () => { await y.obsQoy({ homiy: true }); bor('homiy'); }), 'tug--kichik tug--asosiy')); l.unshift(d); }
      if (r.tarix.length) l.push(bolim('Oldingilari', ...r.tarix.map(karta))); tana.replaceChildren(...l);
    },
    // ================================================================ Strim jadvali
    async jadval(n, tayyor) {
      const r = tayyor || await y.api('/jadval'); if (eskimi(n)) return; const yangila = (q) => SAH.jadval(raq, q), f = el('form', 'jadvalf'), kun = el('select'), vaqt = el('input'), nom = el('input'), oyin = el('select'), b = el('button', 'tug tug--asosiy', "Jadvalga qo'yish"), hz = new Date(Date.now() + 36e5);
      for (let i = 0; i < 7; i++) { const d = new Date(); d.setDate(d.getDate() + i); const o = el('option', '', kunNomi(d)); o.value = i; kun.append(o); } if (hz.getDate() !== new Date().getDate()) kun.value = 1; kun.setAttribute('aria-label', 'Kuni'); vaqt.type = 'time'; vaqt.required = true; vaqt.value = `${ikki(hz.getHours())}:${ikki(floor(hz.getMinutes() / 10) * 10)}`; vaqt.setAttribute('aria-label', 'Vaqti'); nom.maxLength = 60; nom.placeholder = 'Strim nomi (shart emas)'; nom.setAttribute('aria-label', 'Strim nomi'); oyin.setAttribute('aria-label', "O'yin"); for (const o of [...Object.keys(D.oyinlar), 'suhbat', 'kocha']) { const q = el('option', '', oyinNomi(D, o)); q.value = o; oyin.append(q); }
      f.append(kun, vaqt, oyin, nom, b); f.onsubmit = async (e) => { e.preventDefault(); const [s, m] = vaqt.value.split(':').map(Number), d = new Date(); d.setDate(d.getDate() + +kun.value); d.setHours(s, m, 0, 0); b.disabled = true; try { const q = await y.api('/jadval', { amal: 'qosh', at: d.getTime() / 1000, nom: nom.value, oyin: oyin.value }); y.chal('tiq'); y.xabar("Jadvalga qo'yildi. Vaqtida chiqing!", 'zor'); yangila(q); } catch (x) { y.xabar(x.message, 'xato'); b.disabled = false; } };
      const jami = r.vaqtida + r.chiqmadi; tana.replaceChildren(bolim('Mening jadvalim', el('p', '', `Vaqtida chiqsangiz, tomoshabin 15% ko'p keladi.${jami ? ` ${jami} ta strimdan ${r.vaqtida} tasiga vaqtida chiqqansiz.` : ''}`), ...r.meniki.map((q) => jadvalQator(y, q, yangila)), ...(r.meniki.length < r.eng ? [f] : [])), bolim('Boshqalar qachon chiqadi', ...(r.boshqalar.length ? r.boshqalar.map((q) => jadvalQator(y, q, yangila)) : [el('p', '', "Hali hech kim jadval qo'ymagan. Birinchi bo'ling!")])));
    },
    // ================================================================ Kibersport
    async kiber(n) {
      const r = await y.api('/kiber'); if (eskimi(n)) return; const o = D.oyinlar[r.oyin], b = el('div', 'kiberb'), c = el('canvas'), m = el('div', 'kiberb__m'); c.width = 640; c.height = 360; c.getContext('2d').drawImage(surat(r.oyin), 0, 0, 640, 360);
      const bor_ = tug(r.qoldi ? 'Sahnaga chiqish' : 'Ertaga yana kutamiz', ish(async () => { if (y.bandmi()) throw new Error(y.I.efir ? 'Avval efirni tugating' : "Avval yozuvni to'xtating"); await y.arena(r); }), 'tug--asosiy'); bor_.disabled = !r.qoldi; m.append(el('small', '', "Shu hafta"), el('h2', '', o.nom), el('p', '', `Katta sahna, minglab tomoshabin. Har bosqichda ${r.sek} soniya: raqibdan ko'p ball yig'ing.`), bor_, el('small', '', `Bugun ${r.qoldi} ta imkoniyat bor`)); b.append(c, m);
      const p = el('div', 'bosqichlar'); r.bosqich.forEach((q, i) => { const d = el('div'); d.append(el('small', '', q), el('b', 'son', `${son(r.pul[i])} so'm`)); p.append(d); }); const l = [b, p]; if (r.kubok) l.push(el('p', 'yutuqcha', `🏆 Sizda ${r.kubok} ta kubok bor${r.oldim ? ', shu haftaniki ham' : ''}`));
      const u = el('ol', 'reyt'); for (const q of r.top) { const li = el('li', q.men ? 'men' : ''); li.append(el('b', '', q.nom + (q.kubok ? ' 🏆' : '')), el('small', '', q.bosqich), el('b', 'son', son(q.ball))); u.append(li); } l.push(bolim('Shu hafta sahnada', r.top.length ? u : el('p', '', "Bu hafta hali hech kim chiqmadi. Birinchi bo'lib kubokni oling."))); tana.replaceChildren(...l);
    },
    // ================================================================ Yil strimeri
    async yil(n) {
      const r = await y.api('/yil'); if (eskimi(n)) return; const l = [], q = el('div', 'yilb'), u = el('ol', 'reyt reyt--yil'); q.append(el('h2', '', `${r.yil}-yil strimeri`), el('p', '', r.ovoz ? 'Ovoz berish 10-yanvargacha. Har kim bitta ovoz beradi.' : "Yil bo'yi strim, obunachi va kubok uchun ball yig'iladi. 1-yanvardan 10-yanvargacha eng yaxshi besh kanalga ovoz beriladi.")); const s = el('div', 'bosqichlar'); r.pul.forEach((p, i) => { const d = el('div'); d.append(el('small', '', `${i + 1}-o'rin`), el('b', 'son', `${son(p)} so'm`)); s.append(d); }); q.append(s);
      r.nomzodlar.forEach((k) => { const li = el('li', k.men ? 'men' : ''), t = el('button', 'reyt__k'); t.type = 'button'; t.append(avatar(k.nom), el('b', '', k.nom), el('small', '', `${son(k.obuna)} obunachi`)); t.onclick = () => y.och('youtube', { kanal: k.kim }); li.append(t); if (!r.ovoz) li.append(el('b', 'son', `${son(k.ball)} ball`)); else if (r.ovozim) li.append(el('b', 'son' + (r.ovozim === k.kim ? ' laym' : ''), `${k.ovoz} ovoz`)); else if (!k.men) li.append(tug('Ovoz berish', ish(async () => { await y.api('/yil', { kim: k.kim }); y.chal('rekord'); y.xabar(`${k.nom} uchun ovoz berdingiz`, 'zor'); bor('yil', 1); }), 'tug--kichik tug--asosiy')); u.append(li); });
      l.push(q, r.nomzodlar.length ? bolim(r.ovoz ? 'Nomzodlar' : 'Hozirgi jadval', u) : el('p', 'bosh', "Hali nomzod yo'q.")); if (r.golib.length) l.push(bolim('Oldingi g\'oliblar', ...r.golib.map((g) => el('p', 'yutuqcha yutuqcha--yil', `★ ${g.yil}: ${g.nom}`)))); tana.replaceChildren(...l);
    },
  };
  let efir0 = null; return {
    och(a) { bor(a || (y.I.efir ? 'birga' : b0)); }, yangila() { const e = y.I.efir?.bosqich === 'oyin' ? y.I.efir.id : null; if (e !== efir0) { efir0 = e; if (koradi && b0 === 'birga') bor('birga', 1); } },
    kor(k) { koradi = k; if (k && !kat) bor(b0, 1); },
  };
}
