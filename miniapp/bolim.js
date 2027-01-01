// «O'qish» va «Men» bo'limlari hamda ularning ichki sahifalari: dars, kartochka, mini o'yinlar, garaj, uy vazifa, viktorina, ota-ona, owner.
(() => {
  'use strict';
  const { $, so, el, son, tost, titra, tugma, oyna, matn, kichraytir, init, tg, has } = window.Mini, M = window.Mini;
  const ICH = $('ichki-ichi');
  const IK = {
    ilon: 'M5 18.5h7a3 3 0 0 0 0-6H9a3.5 3.5 0 0 1 0-7h7.5M19.5 5.5a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 0 1 3.2 0z', kubok: 'M8 4.5h8v5a4 4 0 0 1-8 0zM8 6H4.5c0 3 1.2 4.6 3.7 4.8M16 6h3.5c0 3-1.2 4.6-3.7 4.8M12 13.5v3.5M8.5 19.5h7M10 17h4',
    ong: 'm9.5 6 6 6-6 6', kitob: 'M12 6.6C10 5.2 7.4 4.7 4 5v13c3.4-.3 6 .2 8 1.6 2-1.4 4.6-1.9 8-1.6V5c-3.4-.3-6 .2-8 1.6zM12 6.6v13', karta: 'M8.5 4.5h11v11h-11zM8.5 8.5h-4v11h11v-4', savol: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5.5l-3 13', chiroq: 'M12 3.5a4 4 0 0 1 4 4v9a4 4 0 0 1-8 0v-9a4 4 0 0 1 4-4zM12 8h.01M12 12h.01M12 16h.01',
    qavat: 'M5 19.5h14M7 19.5v-5h11v5M5.5 14.5v-5h10v5M8 9.5v-5h9v5', uy: 'M7 4h7.5L18 7.5V20H7zM14 4v4h4M10 12h5M10 15.5h5', qong: 'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4', mashina: 'M4 16.5v-4l2-5h12l2 5v4zM4 12.5h16M7 16.5V19M17 16.5V19M7.5 14.5h.01M16.5 14.5h.01',
    oila: 'M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19.5c.3-3.5 2.5-5.5 5.5-5.5s5.2 2 5.5 5.5M17 13a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4zM15.5 15.5c2.7-.7 5 .8 5.5 4', toj: 'M4 18.5h16M4.5 15.5 3.5 7l5 3.5L12 5l3.5 5.5 5-3.5-1 8.5z', telefon: 'M7.5 3.5h9v17h-9zM11 17.5h2', ulash: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  };
  const belgi = (n) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', IK[n]); s.append(p); return s; };
  /** Ro'yxat qatori: belgi, nom, izoh va o'ngda qiymat yoki strelka. */
  function qator(ikon, nom, izoh, fn, ong) {
    const b = el(fn ? 'button' : 'div', 'qator'), s = el('span'); if (fn) { b.type = 'button'; b.addEventListener('click', () => { titra('light'); fn(b); }); }
    if (ikon) b.append(belgi(ikon)); s.append(el('b', '', nom)); if (izoh) s.append(el('small', '', izoh)); b.append(s); if (ong) b.append(typeof ong === 'string' ? el('em', '', ong) : ong); else if (fn) b.append(belgi('ong')); return b;
  }
  const royxat = (...x) => { const d = el('div', 'qatorlar'); d.append(...x.filter(Boolean)); return d; };
  const izoh = (t) => el('p', 'izoh', t), bosh = (t) => el('p', 'bosh-xabar', t);
  const som = (n) => `${n > 1e15 ? 'cheksiz' : son(n)} so'm`;
  const kun = (d) => { const m = /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d:\d\d))?/.exec(d || ''); return m ? `${m[3]}.${m[2]}${m[4] ? `, ${m[4]}` : ''}` : ''; };
  const botdan = () => { ICH.replaceChildren(bosh('Bu bo\'lim uchun o\'yinni Telegram botdan oching.')); };

  // ---------------------------------------------------------------- Ichki sahifa
  let toza = null, orqa = null; // toza: sahifadan chiqqanda to'xtatiladigan narsa; orqa: ichkaridagi oldingi sahifa
  function sahifa(nom, chiz, oldingi = null) { if (toza) { toza(); toza = null; } $('ichki-nom').textContent = nom; ICH.replaceChildren(el('div', 'yozyapti')); ICH.firstChild.append(el('i'), el('i'), el('i')); ICH.scrollTop = 0; $('ichki').hidden = false; orqa = oldingi; if (!init && chiz !== chizMinora && chiz !== chizSvetofor) { botdan(); return; } chiz(); }
  function yop() { if ($('ichki').hidden) return false; if (toza) { toza(); toza = null; } $('ichki').hidden = true; ICH.replaceChildren(); orqa = null; return true; }
  function orqaga() { if ($('ichki').hidden) return false; const f = orqa; if (f) f(); else { yop(); och(M.tab); } return true; }
  $('orqaga').addEventListener('click', orqaga);
  const xato = (e, qayta) => { ICH.replaceChildren(bosh(e.message)); if (qayta) ICH.append(tugma('Qayta urinish', qayta)); };
  const pulli = (n) => { if (n) { tost(`+${son(n)} so'm`); titra('zor'); } };

  // ================================================================ O'qish
  let oq = null; // {mavzular, otgan, karta, rekord, pay}
  function chizOqish() {
    const q = $('oqish-ichi'), ulangan = M.men && M.men.linked;
    q.replaceChildren(el('p', 'bolim', 'Mini darslar, har biri 5 daqiqa'));
    const nom = oq ? oq.mavzular : [['html', 'HTML', 'Sahifaning skeleti'], ['css', 'CSS', 'Sahifaning ko\'rinishi'], ['js', 'JavaScript', 'Sahifani jonlantirish'], ['python', 'Python', 'Eng sodda kuchli til']].map(([id, n, i]) => ({ id, nom: n, izoh: i, darslar: [] }));
    q.append(royxat(...nom.map((m) => { const bor = oq ? m.darslar.filter((d) => oq.otgan.includes(d.id)).length : 0; return qator('kitob', m.nom, m.izoh, () => chizMavzu(m.id), oq ? `${bor} / ${m.darslar.length}` : null); })));
    q.append(el('p', 'bolim', 'O\'ynab o\'rganish'), royxat(
      qator('karta', 'Kod kartochkalari', 'Bir tomoni savol, bir tomoni javob', () => sahifa('Kod kartochkalari', chizKartaTanlov)),
      qator('savol', 'Bu kod nima chiqaradi?', oq ? `Har to'g'ri javob ${oq.pay.chiqar} so'm, bugun yana ${oq.pay.chiqar_qoldi} ta` : 'JavaScript va Python', () => sahifa('Nima chiqaradi?', () => chiqar())),
      qator('chiroq', 'Svetofor', oq && oq.rekord.svetofor.men ? `Rekordingiz ${oq.rekord.svetofor.men} ms` : 'Yashil yonishi bilan bosing', () => sahifa('Svetofor', chizSvetofor)),
      qator('qavat', 'Minora', oq && oq.rekord.minora.men ? `Rekordingiz ${oq.rekord.minora.men} qavat` : 'Yuklarni ustma-ust qo\'ying', () => sahifa('Minora', chizMinora)),
      qator('ilon', 'Kod iloni', oq && oq.rekord.ilon && oq.rekord.ilon.men ? `Rekordingiz ${oq.rekord.ilon.men} bo'lak` : 'Kod bo\'laklarini tartibi bilan yeng', () => sahifa('Kod iloni', window.Qoshimcha.ilon))));
    q.append(el('p', 'bolim', 'Darslarim'), royxat(
      qator('uy', 'Uy vazifa', ulangan ? 'Ko\'rish va topshirish' : 'Hisobingiz ulangan bo\'lsa ochiladi', () => sahifa('Uy vazifa', vazifalar)),
      qator('qong', 'Jonli viktorina', 'Ustoz bergan PIN bilan kiriladi', () => sahifa('Jonli viktorina', viktorina))));
  }
  const oqishni = async () => { if (!init) return; try { oq = await so('oquv'); if (M.tab === 'oqish') chizOqish(); } catch { /* keyingi ochilishda */ } };

  // ---------------------------------------------------------------- Darslar
  function chizMavzu(id) {
    const m = oq && oq.mavzular.find((x) => x.id === id);
    sahifa(m ? m.nom : 'Darslar', () => {
      if (!m) { xato(new Error('Darslar hali yuklanmadi.'), async () => { await oqishni(); chizMavzu(id); }); return; }
      ICH.replaceChildren(izoh(`Har bir yangi dars uchun ${son(oq.pay.dars)} so'm.`), royxat(...m.darslar.map((d, i) => { const otdi = oq.otgan.includes(d.id), b = otdi ? el('span', 'belgi ha', 'O\'tilgan') : null; if (b) b.style.flex = 'none'; return qator(null, `${i + 1}. ${d.nom}`, '', () => darsni(d.id, m.id), b); })));
    });
  }
  const kodi = (til, kod) => { const k = el('div', 'kod ochiq'), h = el('div'), p = el('pre'); h.append(el('span', '', til)); h.style.minHeight = '34px'; p.append(kod); k.append(h, p); return k; };
  async function darsni(id, mavzu) {
    sahifa('Dars', async () => {
      let d; try { d = (await so('dars', { id })).dars; } catch (e) { xato(e, () => darsni(id, mavzu)); return; }
      $('ichki-nom').textContent = d.nom; ICH.replaceChildren(); ICH.scrollTop = 0;
      d.bloklar.forEach((b) => ICH.append(b.kod ? kodi(b.til, b.kod) : el('p', 'matn', b.t)));
      const javob = d.savollar.map(() => -1), qism = []; ICH.append(el('p', 'bolim', 'Tekshiramiz'));
      d.savollar.forEach((q, i) => {
        const w = el('div', 'javoblar'); ICH.append(el('b', '', `${i + 1}. ${q.q}`), w); qism.push(w);
        q.o.forEach((o, k) => { const b = tugma(o, () => { javob[i] = k; [...w.children].forEach((x, n) => { x.className = ''; x.setAttribute('aria-pressed', String(n === k)); }); titra('light'); tek.disabled = javob.includes(-1); }, ''); w.append(b); });
      });
      const tek = tugma('Tekshirish', async () => {
        tek.disabled = true;
        try {
          const r = await so('dars', { id, j: javob }); r.togri.forEach((t, i) => { qism[i].children[javob[i]].className = t ? 'ha' : 'yoq'; if (r.javob && !t) qism[i].children[r.javob[i]].className = 'ha'; }); M.yangi(r.me);
          if (r.otdi) { if (oq && !oq.otgan.includes(id)) oq.otgan.push(id); if (r.pay) pulli(r.pay); else tost('Barakalla, dars o\'tildi'); titra('zor'); keyin(); } else { tost('Ikkita to\'g\'ri javob kerak. Matnni yana bir o\'qing.'); titra('xato'); tek.disabled = false; }
        } catch (e) { tost(e.message); tek.disabled = false; }
      }); tek.disabled = true; ICH.append(tek);
      const keyin = () => { const m = oq && oq.mavzular.find((x) => x.id === mavzu), n = m ? m.darslar.findIndex((x) => x.id === id) + 1 : 0, y = m && m.darslar[n]; tek.replaceWith(y ? tugma(`Keyingi dars: ${y.nom}`, () => darsni(y.id, mavzu)) : tugma('Mavzu tugadi, orqaga', () => chizMavzu(mavzu))); };
    }, () => chizMavzu(mavzu));
  }

  // ---------------------------------------------------------------- Kartochkalar
  function chizKartaTanlov() {
    if (!oq) { oqishni().then(() => (oq ? chizKartaTanlov() : xato(new Error('Kartochkalar yuklanmadi.'), chizKartaTanlov))); return; }
    ICH.replaceChildren(izoh('Savolni o\'qing, javobini ichingizda ayting, keyin kartochkani bosib tekshiring. Bilmaganlaringiz oxirida yana chiqadi.'), royxat(...oq.mavzular.map((m) => qator('karta', m.nom, `${oq.karta[m.id].length} ta kartochka`, () => sahifa(m.nom, () => kartalar(m.id), () => sahifa('Kod kartochkalari', chizKartaTanlov))))));
  }
  function kartalar(id) {
    let navbat = oq.karta[id].map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), bildi = 0, yozilmagan = 0; const jami = navbat.length;
    const yoz = () => { if (yozilmagan) { so('karta', { n: yozilmagan }).catch(() => {}); yozilmagan = 0; } }; toza = yoz;
    const chiz = () => {
      if (!navbat.length) { yoz(); ICH.replaceChildren(bosh(`Hamma ${jami} ta kartochkani bildingiz!`), tugma('Yana bir marta', () => kartalar(id))); titra('zor'); return; }
      const [s, j] = navbat[0], k = el('button', 'karta'), ich = el('span'), y = el('div', 'yoy'), yi = el('i'); k.type = 'button'; ich.append(el('i', '', s), el('i', '', j)); k.append(ich); k.setAttribute('aria-label', `Savol: ${s}. Javobni ko'rish uchun bosing`); yi.style.width = `${bildi / jami * 100}%`; y.append(yi);
      const past = el('div', 'ikki'), bil = tugma('Bildim', () => { bildi += 1; yozilmagan += 1; if (yozilmagan >= 5) yoz(); navbat.shift(); chiz(); }, 'kichik'), yoq = tugma('Bilmadim', () => { navbat.push(navbat.shift()); chiz(); }, 'kichik xira'); past.append(yoq, bil); past.style.visibility = 'hidden';
      k.addEventListener('click', () => { k.classList.toggle('ag'); past.style.visibility = 'visible'; k.setAttribute('aria-label', `Javob: ${j}`); titra('light'); }); ICH.replaceChildren(izoh(`${bildi} / ${jami} tasini bildingiz. Kartochkani bosib ag'daring.`), y, k, past);
    }; chiz();
  }

  // ---------------------------------------------------------------- Bu kod nima chiqaradi?
  let til = null, tanga = 0;
  async function chiqar(j) {
    let d; try { d = await so('chiqar', { ...(j === undefined ? {} : { j }), til }); } catch (e) { xato(e, () => chiqar()); return; }
    const chiz = () => {
      const t = el('div', 'soz'), tq = el('div'), w = el('div', 'javoblar mono'); t.append(tq); [[null, 'Hammasi'], ['js', 'JavaScript'], ['python', 'Python']].forEach(([k, n]) => { const b = tugma(n, () => { til = k; chiqar(); }, ''); b.setAttribute('aria-pressed', String(til === k)); tq.append(b); });
      d.q.o.forEach((o, k) => w.append(tugma(o, async () => {
        [...w.children].forEach((x) => { x.disabled = true; }); let y; try { y = await so('chiqar', { j: k, til }); } catch (e) { tost(e.message); [...w.children].forEach((x) => { x.disabled = false; }); return; }
        w.children[y.oldin.r].className = 'ha'; if (!y.oldin.ok) w.children[k].className = 'yoq'; titra(y.oldin.ok ? 'zor' : 'xato'); if (y.oldin.pay) { tanga += y.oldin.pay; if (oq) oq.pay.chiqar_qoldi = Math.max(0, oq.pay.chiqar_qoldi - 1); } d = y; setTimeout(() => { if (!$('ichki').hidden && $('ichki-nom').textContent === 'Nima chiqaradi?') chiz(); }, y.oldin.ok ? 750 : 1900);
      }, '')));
      ICH.replaceChildren(t, izoh(`${d.ketma ? `Ketma-ket ${d.ketma} ta to'g'ri javob. ` : ''}${tanga ? `Hozir +${son(tanga)} so'm yutdingiz.` : 'Kodni o\'qing va ekranga nima chiqishini toping.'}`), kodi({ js: 'JavaScript', python: 'Python' }[d.q.til], d.q.kod), w);
    }; chiz();
  }

  // ---------------------------------------------------------------- Mini o'yinlar
  const rekordlar = (o, birlik) => { const r = oq && oq.rekord[o]; return r && r.top.length ? royxat(...r.top.map((x, i) => qator(null, `${i + 1}. ${x.name}${x.me ? ' (siz)' : ''}`, '', null, `${x.v} ${birlik}`))) : null; };
  // O'yin boshida serverdan raqam olinadi: natija shu raqam bilan yoziladi. O'z rekordidan past natija yuborilmaydi
  let raqam = null; const rekordBosh = (o) => { raqam = init ? so('rekord', { o, bosh: 1 }).then((d) => d.run, () => null) : null; };
  async function rekordYoz(o, v) { if (!init) return; const men = oq && oq.rekord[o].men; if (men && (o === 'svetofor' ? v >= men : v <= men)) return; try { const run = await raqam; if (!run) { tost('Internet uzildi, natija yozilmadi'); return; } const d = await so('rekord', { o, v, run }); if (d.rekord) { pulli(d.pay); if (!d.pay) tost('Yangi rekord!'); oqishni(); } } catch (e) { tost(e.message); } }

  function chizSvetofor() {
    const s = el('button', 'svet bosh'); s.type = 'button'; let hol = 'bosh', t0 = 0, kut = 0, natijalar = [];
    const yoz = (sinf, katta, kichik) => { s.className = `svet ${sinf}`; s.replaceChildren(...(katta ? [el('strong', '', katta)] : []), el('span', '', kichik)); };
    const boshla = () => { hol = 'kut'; yoz('kut', '', 'Yashil yonishini kuting…'); kut = setTimeout(() => { requestAnimationFrame(() => { yoz('yashil', '', 'Bosing!'); hol = 'yashil'; t0 = performance.now(); }); }, 1200 + Math.random() * 2800); };
    yoz('bosh', 'Svetofor', 'Boshlash uchun bosing. 5 ta urinish bor, eng tezi yoziladi.');
    s.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (hol === 'bosh') { natijalar = []; rekordBosh('svetofor'); boshla(); } else if (hol === 'kut') { clearTimeout(kut); hol = 'dam'; yoz('kut', '', 'Shoshildingiz! Qaytadan uchun bosing.'); titra('xato'); } else if (hol === 'yashil') {
        const v = Math.round(performance.now() - t0); natijalar.push(v); titra('medium'); const eng = Math.min(...natijalar);
        if (natijalar.length < 5) { hol = 'dam'; yoz('bosh', `${v} ms`, `${natijalar.length} / 5. Davom etish uchun bosing.`); } else { hol = 'bosh'; yoz('bosh', `${eng} ms`, `Eng tez natijangiz. ${eng < 250 ? 'Zo\'r reaksiya!' : eng < 350 ? 'Yaxshi natija.' : 'Yana urinib ko\'ring.'} Qaytadan uchun bosing.`); if (eng >= 120) rekordYoz('svetofor', eng); }
      } else if (hol === 'dam') boshla();
    });
    toza = () => clearTimeout(kut); const r = rekordlar('svetofor', 'ms'); ICH.replaceChildren(s, ...(r ? [el('p', 'bolim', 'Eng tezlar'), r] : []));
  }

  function chizMinora() {
    const c = el('canvas'); c.id = 'minora'; const x = c.getContext('2d'); let W = 0, H = 0, k = 1, raf = 0, eski = 0, q = [], y = null, uchgan = [], kam = 0, hol = 'bosh', mukammal = 0; const BAL = 34;
    const olcham = () => { const r = c.getBoundingClientRect(); k = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; c.width = Math.round(W * k); c.height = Math.round(H * k); };
    const rang = (n) => `hsl(${(200 + n * 13) % 360} 70% 56%)`;
    const yangi = () => { const o = q[q.length - 1], n = q.length; y = { w: o.w, x: n % 2 ? -o.w : W, v: (n % 2 ? 1 : -1) * Math.min(150 + n * 9, 460) }; };
    const boshla = () => { q = [{ x: W / 2 - Math.min(170, W * .5) / 2, w: Math.min(170, W * .5) }]; uchgan = []; kam = 0; mukammal = 0; hol = 'oyin'; yangi(); rekordBosh('minora'); };
    const qoy = () => {
      if (hol !== 'oyin') { boshla(); titra('light'); return; } const o = q[q.length - 1]; let a = Math.max(o.x, y.x), b = Math.min(o.x + o.w, y.x + y.w);
      if (b - a <= 0) { uchgan.push({ x: y.x, w: y.w, n: q.length, y: q.length * BAL, vy: 0 }); hol = 'tugadi'; titra('xato'); rekordYoz('minora', Math.max(1, q.length - 1)); return; }
      if (Math.abs(y.x - o.x) < 5) { a = o.x; b = o.x + o.w; mukammal += 1; if (mukammal % 3 === 0) { const kop = Math.min(14, Math.min(170, W * .5) - (b - a)); if (kop > 0) { a -= kop / 2; b += kop / 2; } } titra('heavy'); } else { mukammal = 0; titra('light'); uchgan.push(y.x < o.x ? { x: y.x, w: o.x - y.x, n: q.length, y: q.length * BAL, vy: 0 } : { x: b, w: y.x + y.w - b, n: q.length, y: q.length * BAL, vy: 0 }); }
      q.push({ x: a, w: b - a }); yangi();
    };
    const quti = (bx, by, w, n) => { x.fillStyle = rang(n); x.fillRect(bx, by, w, BAL - 2); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(bx, by, w, 5); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(bx, by + BAL - 8, w, 6); };
    const yoz = (t, yy, o, r = '#f1f5f9') => { x.font = `${o} Montserrat, sans-serif`; x.textAlign = 'center'; x.fillStyle = r; x.fillText(t, W / 2, yy); };
    const davra = (t) => {
      raf = requestAnimationFrame(davra); const dt = Math.min(.05, (t - eski) / 1000 || 0); eski = t; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H);
      if (hol === 'oyin') { y.x += y.v * dt; if (y.v > 0 && y.x > W) y.v *= -1; if (y.v < 0 && y.x < -y.w) y.v *= -1; } const baland = Math.max(0, q.length * BAL - H * .5); kam += (baland - kam) * Math.min(1, dt * 5);
      const Y = (n) => H - 26 - (n + 1) * BAL + kam; q.forEach((b, i) => { if (Y(i) < H + BAL) quti(b.x, Y(i), b.w, i); });
      uchgan = uchgan.filter((u) => { u.vy += 1500 * dt; u.y -= u.vy * dt; const yy = H - 26 - u.y - BAL + kam; quti(u.x, yy, u.w, u.n); return yy < H + 60; });
      if (hol === 'oyin') { quti(y.x, Y(q.length), y.w, q.length); yoz(String(q.length - 1), 60, '800 44px'); if (mukammal > 1) yoz(`Aniq ×${mukammal}`, 88, '700 16px', '#facc15'); } else { x.fillStyle = 'rgba(7,11,24,.6)'; x.fillRect(0, 0, W, H); yoz(hol === 'bosh' ? 'Minora' : `${Math.max(0, q.length - 1)} qavat`, H / 2 - 14, '800 40px'); yoz(hol === 'bosh' ? 'Boshlash uchun bosing' : 'Yana bir marta uchun bosing', H / 2 + 22, '600 16px', '#cbd5e6'); }
    };
    c.addEventListener('pointerdown', (e) => { e.preventDefault(); qoy(); }); const r = rekordlar('minora', 'qavat'); ICH.replaceChildren(c, ...(r ? [el('p', 'bolim', 'Eng balandlar'), r] : [])); olcham(); addEventListener('resize', olcham); raf = requestAnimationFrame(davra); toza = () => { cancelAnimationFrame(raf); removeEventListener('resize', olcham); };
  }

  // ---------------------------------------------------------------- Uy vazifa
  const ulaXato = (e, qayta) => { xato(e, M.men && !M.men.linked ? null : qayta); if (M.men && !M.men.linked) ICH.append(tugma('Hisobni ulash', () => M.hisobniUla())); };
  const HOLAT = { checking: ['Tekshirilyapti', 'kut'], checked: ['Baholandi', 'ha'], error: ['Xato', 'yoq'] };
  async function vazifalar() {
    let d; try { d = await so('uyvazifa'); } catch (e) { ulaXato(e, vazifalar); return; }
    if (!d.vazifalar.length) { ICH.replaceChildren(bosh('Hozircha uy vazifa yo\'q.')); return; }
    ICH.replaceChildren(royxat(...d.vazifalar.map((v) => { const h = v.ish ? (v.ish.holat === 'checked' ? [`${v.ish.ball} / ${v.ish.max}`, 'ha'] : HOLAT[v.ish.holat] || ['Yuborildi', 'kut']) : d.ozi ? ['Topshirilmagan', ''] : [`${v.topshirdi || 0} ta ish`, '']; const b = el('span', `belgi ${h[1]}`, h[0]); b.style.flex = 'none'; return qator('uy', v.nom, v.muddat ? `Muddati: ${kun(v.muddat)}` : '', () => vazifa(v, d), b); })));
  }
  function vazifa(v, d) {
    sahifa('Uy vazifa', () => {
      ICH.replaceChildren(el('b', '', v.nom)); if (v.matn) { const m = el('div', 'gap u'); m.append(matn(v.matn)); ICH.append(m); } if (v.muddat) ICH.append(izoh(`Muddati: ${kun(v.muddat)}`));
      if (v.link) ICH.append(tugma('Havolani ochish', () => { if (init && has('6.1')) tg.openLink(v.link); else window.open(v.link, '_blank', 'noopener'); }, 'kichik xira'));
      const i = v.ish;
      if (i && i.holat !== 'error') {
        if (i.holat === 'checked') { const b = el('div', 'baho'); b.append(el('strong', '', String(i.ball)), el('span', '', `/ ${i.max} ball`)); ICH.append(b); } else ICH.append(izoh('Ishingiz tekshirilyapti. Bahosi shu yerda chiqadi.'));
        if (i.fikr) { const f = el('div', 'gap u'); f.append(matn(i.fikr)); ICH.append(f); } if (i.xatolar.length) ICH.append(el('p', 'bolim', 'Xatolar'), royxat(...i.xatolar.map((x) => qator(null, typeof x === 'string' ? x : x.title || x.problem || x.text || 'Xato', typeof x === 'string' ? '' : x.fix || x.explain || x.why || ''))));
        ICH.append(izoh(`Yuborilgan: ${i.fayllar.join(', ')}`)); return;
      }
      if (!d.ozi) { ICH.append(izoh('Uy vazifani o\'quvchilar topshiradi.')); return; }
      if (i) ICH.append(izoh(`Oldingi yuborishda xato bo'lgan: ${i.xato || 'tekshirib bo\'lmadi'}. Qaytadan yuboring.`));
      const fayllar = [], f = el('input'), qo = el('div', 'fayllar'), t = el('textarea', 'maydon-m'); f.type = 'file'; f.multiple = true; f.hidden = true; f.accept = (d.accept || []).join(','); t.placeholder = 'Javobingizni yozing yoki fayl qo\'shing'; t.maxLength = 20000; t.setAttribute('aria-label', 'Javob matni');
      const korsat = () => { qo.replaceChildren(...fayllar.map((x) => { const s = el('span', '', x.nom), b = tugma('', () => { fayllar.splice(fayllar.indexOf(x), 1); korsat(); }, ''); b.setAttribute('aria-label', `${x.nom}: olib tashlash`); b.textContent = '✕'; b.style.padding = '4px 6px'; s.append(b); return s; })); yub.disabled = !fayllar.length && !t.value.trim(); };
      f.addEventListener('change', async () => {
        for (const x of [...f.files]) {
          if (fayllar.length >= 9) { tost('Ko\'pi bilan 9 ta fayl'); break; }
          try { let dd; if (x.type.startsWith('image/') && x.size > 700000) dd = await kichraytir(x, 2000); else dd = await new Promise((ok, yoq) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = yoq; r.readAsDataURL(x); }); fayllar.push({ nom: dd.startsWith('data:image/jpeg') && !/\.jpe?g$/i.test(x.name) ? `${x.name.replace(/\.\w+$/, '')}.jpg` : x.name, d: dd }); } catch { tost(`${x.name} o'qilmadi`); }
        } f.value = ''; korsat();
      });
      t.addEventListener('input', korsat); klav(t);
      const yub = tugma('Topshirish', async () => { yub.disabled = true; yub.textContent = 'Yuborilyapti…'; try { const r = await so('uyvazifa', { id: v.id, matn: t.value, fayllar }, 120000); v.ish = null; tost(r.deadline_points > 0 ? 'Yuborildi, vaqtida topshirdingiz: +1 ball' : 'Yuborildi, tekshirilyapti'); titra('zor'); sahifa('Uy vazifa', vazifalar); } catch (e) { tost(e.message); yub.textContent = 'Topshirish'; yub.disabled = false; } });
      yub.disabled = true; ICH.append(t, qo, f, tugma('Rasm yoki fayl qo\'shish', () => f.click(), 'kichik xira'), yub);
    }, () => sahifa('Uy vazifa', vazifalar));
  }
  const klav = (t) => { t.addEventListener('focus', () => { if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('klaviatura'); }); t.addEventListener('blur', () => document.body.classList.remove('klaviatura')); };

  // ---------------------------------------------------------------- Jonli viktorina
  async function viktorina() {
    let d; try { d = await so('viktorina'); } catch (e) { ulaXato(e, viktorina); return; }
    const i = el('input', 'maydon-m pin'); i.inputMode = 'numeric'; i.maxLength = 8; i.placeholder = 'PIN'; i.setAttribute('aria-label', 'Viktorina PIN kodi'); i.autocomplete = 'off'; klav(i);
    const k = tugma('Kirish', async () => { k.disabled = true; try { const r = await so('viktorina', { kir: i.value.trim() }); if (r.host) { tost('Bu viktorinani o\'zingiz boshlagansiz: uni saytda boshqaring'); k.disabled = false; return; } sahifa('Jonli viktorina', () => jonli(r.pin)); } catch (e) { tost(e.message); titra('xato'); k.disabled = false; } });
    i.addEventListener('keydown', (e) => { if (e.key === 'Enter') k.click(); }); ICH.replaceChildren(izoh('Ustoz doskada ko\'rsatgan 6 xonali sonni yozing.'), i, k, d.jonli.length ? izoh(`Hozir ochiq: ${d.jonli.map((g) => `«${g.title}» (${g.players} kishi)`).join(', ')}`) : izoh('Hozir ochiq viktorina yo\'q.'));
  }
  function jonli(pin) {
    let t = 0, tirik = true, oxirgi = ''; toza = () => { tirik = false; clearTimeout(t); };
    const chiz = (g) => {
      const m = g.me || {}, kalit = `${g.state}|${g.i}|${m.choice}|${g.state === 'lobby' || g.state === 'end' ? g.players + g.state : ''}`; if (g.state === 'q') { const s = ICH.querySelector('[data-vaqt]'); if (s) s.textContent = `${Math.ceil(g.q.left)}`; } if (kalit === oxirgi) return; oxirgi = kalit;
      const jad = () => royxat(...(g.board || []).slice(0, 10).map((b, n) => qator(null, `${n + 1}. ${b.name}${b.me ? ' (siz)' : ''}`, '', null, son(b.score))));
      if (g.state === 'lobby') ICH.replaceChildren(el('b', '', g.title), bosh(`Kirdingiz! ${g.players} kishi kutyapti. Ustoz boshlashi bilan savol chiqadi.`));
      else if (g.state === 'q') {
        const w = el('div', 'maydon-q'), u = el('div', 'uch'); [[`${g.i + 1} / ${g.total}`, 'savol'], [String(Math.ceil(g.q.left)), 'soniya'], [son(m.score), 'ball']].forEach(([a, b], n) => { const x = el('div'), y = el('b', '', a); if (n === 1) y.dataset.vaqt = '1'; x.append(y, el('small', '', b)); u.append(x); });
        g.q.options.forEach((o, n) => { const b = tugma(o, async () => { [...w.children].forEach((x) => { x.disabled = true; }); b.classList.add('tanlangan'); titra('medium'); try { chiz(await so('viktorina', { pin, i: g.i, j: n })); } catch (e) { tost(e.message); } }, m.choice === n ? 'tanlangan' : ''); b.disabled = m.choice !== null && m.choice !== undefined; w.append(b); }); ICH.replaceChildren(u, el('b', '', g.q.q), w);
      } else if (g.state === 'reveal') { const ok = m.choice === g.a; ICH.replaceChildren(bosh(m.choice === null ? 'Javob berishga ulgurmadingiz' : ok ? `To'g'ri! +${son(m.gained)}` : 'Bu safar xato'), izoh(`To'g'ri javob: ${g.q.options[g.a]}`), izoh(`Siz ${m.place}-o'rindasiz, ${son(m.score)} ball`), jad()); titra(ok ? 'zor' : 'xato'); } else { ICH.replaceChildren(bosh(m.place === 1 ? 'G\'alaba sizniki!' : `Viktorina tugadi. Siz ${m.place}-o'rindasiz.`), jad()); tirik = false; }
    };
    const ol = async () => { try { chiz(await so('viktorina', { pin })); } catch (e) { if (tirik) { tirik = false; xato(e, () => sahifa('Jonli viktorina', viktorina)); } } if (tirik) t = setTimeout(ol, 1500); }; ol();
  }

  // ================================================================ Men
  function chizHisob() {
    const q = $('hisob-ichi'), m = M.men; if (!m) { q.replaceChildren(bosh(init ? 'Yuklanyapti…' : 'Sovg\'a, vazifa va garaj uchun o\'yinni Telegram botdan oching.')); return; }
    const kim = el('div', 'kim'), chap = el('div'), pul = el('div', 'pul', m.linked ? som(m.money) : som(m.wait)); chap.append(el('h2', '', m.linked || m.name), el('small', '', m.linked ? 'Saytdagi hisobingiz ulangan' : 'So\'mingiz yig\'ilib turibdi')); kim.append(chap, pul); q.replaceChildren(kim);
    // kunlik sovg'a: ketma-ket kirgan sari kattalashadi
    const s = m.sovga, w = el('div', 'sovga'), k = el('div', 'kunlar'), bor = s.kun, shu = Math.min(s.bor ? bor : bor - 1, 6); s.hammasi.forEach((n, i) => { const x = el('span', i < bor ? (i === shu && !s.bor ? 'bugun' : 'ol') : i === shu ? 'bugun' : '', n >= 1000 ? `${String(n / 1000).replace('.', ',')}k` : String(n)); x.append(el('small', '', `${i + 1}-kun`)); k.append(x); });
    w.append(el('h3', '', 'Kunlik sovg\'a'), el('p', '', s.bor ? (bor ? `${bor} kun ketma-ket kirdingiz. Bugungisini oling!` : 'Har kuni kiring, sovg\'a kattalashib boradi.') : `${bor} kun ketma-ket. Ertaga ${son(s.hammasi[Math.min(bor, 6)] * m.x)} so'm kutadi.`), k);
    const ol = tugma(s.bor ? `${son(s.som * m.x)} so'm olish` : 'Bugun olindi', async () => { ol.disabled = true; try { const d = await so('hadya'); M.yangi(d.me); pulli(d.pay); chizHisob(); } catch (e) { tost(e.message); ol.disabled = false; } }); ol.disabled = !s.bor; w.append(ol); q.append(w);
    // kunlik vazifalar
    q.append(el('p', 'bolim', `Bugungi 3 ta vazifa, har biri ${son(m.ish_pay * m.x)} so'm`)); const olish = (id, matn1, tayyor, oldi) => { const b = tugma(oldi ? 'Olindi' : matn1, async (x) => { x.disabled = true; try { const d = await so('ish', { id }); M.yangi(d.me); pulli(d.pay); chizHisob(); } catch (e) { tost(e.message); x.disabled = false; } }, 'kichik'); b.disabled = oldi || !tayyor; return b; };
    q.append(royxat(...m.ishlar.map((v) => { const r = qator(null, v.nom, '', null, olish(v.id, 'Olish', v.bor >= v.kerak, v.ol)), y = el('div', `yoy${v.bor >= v.kerak ? ' tayyor' : ''}`), i = el('i'); i.style.width = `${v.bor / v.kerak * 100}%`; y.append(i); r.firstChild.append(el('small', '', `${son(v.bor)} / ${son(v.kerak)}`), y); return r; }), qator(null, 'Uchalasini bajarsangiz', `Yana ${son(m.ish_all.som * m.x)} so'm`, null, olish('all', 'Olish', m.ish_all.bor, m.ish_all.ol))));
    q.append(el('p', 'bolim', 'Bo\'limlar'), royxat(
      m.linked && !m.owner && qator('kubok', 'Haftalik natijam', 'O\'rningiz, darslar va kartochka', () => sahifa('Haftalik natijam', window.Qoshimcha.hafta)),
      qator('mashina', 'Garaj va do\'kon', 'Mashina olish, bo\'yash va ijara puli', () => sahifa('Garaj va do\'kon', garaj)),
      (m.ota || m.linked) && !(m.owner && !m.ota) && qator('oila', 'Ota-ona sahifasi', 'Ball, davomat va uy vazifa', () => sahifa('Ota-ona sahifasi', oila)),
      m.owner && qator('toj', 'Owner sahifasi', 'Ball berish, e\'lon, kim onlayn', () => sahifa('Owner sahifasi', owner)),
      qator('ulash', m.linked ? 'Ulangan hisob' : 'Saytdagi hisobga ulash', m.linked || (m.wait ? `${son(m.wait)} so'm sizni kutib turibdi` : 'So\'m hisobingizga tushadi, o\'z mashinangizda poyga qilasiz'), () => M.hisobniUla()),
      has('8.0') && tg.addToHomeScreen && qator('telefon', 'Telefon ekraniga qo\'yish', 'O\'yin belgisi ilovalar qatorida turadi', () => { try { tg.addToHomeScreen(); } catch { tost('Bu telefonda ishlamadi'); } }),
      qator('qong', 'Bot xabarlari', m.jim ? 'O\'chirilgan. Yoqish uchun bosing' : 'Yoniq: sizdan o\'tib ketishsa, bot aytadi', async (b) => { b.disabled = true; try { const d = await so('jim', { yoq: m.jim }); m.jim = d.jim; tost(d.jim ? 'Bot xabarlari o\'chirildi' : 'Bot xabarlari yoqildi'); } catch (e) { tost(e.message); } chizHisob(); })));
  }

  // ---------------------------------------------------------------- Garaj va do'kon
  async function garaj() {
    let d; try { d = await so('garaj'); } catch (e) { ulaXato(e, garaj); return; } chizGaraj(d);
  }
  function chizGaraj(d) {
    const g = d.garaj; M.yangi(d.me); if (d.xabar) { tost(d.xabar); titra('zor'); }
    const amal = (x) => async (b) => { b.disabled = true; try { const y = $('ichki-ichi').scrollTop; chizGaraj(await so('garaj', x)); ICH.scrollTop = y; } catch (e) { tost(e.message); titra('xato'); b.disabled = false; } };
    const p = el('div', 'kim'); p.append(el('b', '', 'Hisobingizda'), el('div', 'pul', g.cheksiz ? 'cheksiz' : som(g.pul))); ICH.replaceChildren(p);
    if (g.ijara.uylar) { const b = tugma(g.ijara.olgan ? 'Olindi' : 'Yig\'ish', amal({ amal: 'ijara' }), 'kichik'); b.disabled = g.ijara.olgan; ICH.append(royxat(qator('uy', 'Mahalladagi ijara puli', `${g.ijara.uylar} ta uydan ${son(g.ijara.som)} so'm, har kuni`, null, b))); }
    ICH.append(el('p', 'bolim', 'Mashinalarim')); const nuqta = (r) => { const s = el('i', 'rang'); s.style.background = r; return s; };
    if (!g.mashinalar.length) ICH.append(izoh('Hali mashinangiz yo\'q. Pastdagi do\'kondan oling.'));
    g.mashinalar.forEach((c) => {
      const w = el('div', 'avto'), b = el('div'), s = el('span'); s.append(el('b', '', c.name), el('small', '', c.oz ? '' : 'Do\'stingiz bergan')); b.append(nuqta(c.color), s); w.append(b);
      if (c.oz) b.append(tugma('Bo\'yash', (x) => { const bor = w.querySelector('.ranglar'); if (bor) { bor.nextSibling.remove(); bor.remove(); x.textContent = 'Bo\'yash'; return; } x.textContent = 'Yopish'; let tan = null; const r = el('div', 'ranglar'), sot = tugma('Rangni tanlang', (y) => amal({ amal: 'boya', id: c.id, rang: tan })(y), 'kichik'); sot.disabled = true; g.ranglar.forEach((k) => { const n = tugma('', () => { tan = k; [...r.children].forEach((z) => z.setAttribute('aria-pressed', String(z === n))); sot.disabled = k === c.color; sot.textContent = k === c.color ? 'Hozirgi rangi' : `Bo'yash, ${son(g.boyoq)} so'm`; }, ''); n.style.background = k; n.setAttribute('aria-label', `Rang ${k}`); n.setAttribute('aria-pressed', 'false'); r.append(n); }); w.append(r, sot); }, 'kichik xira')); ICH.append(w);
    });
    ICH.append(el('p', 'bolim', 'Do\'kon')); if (!g.dokon.length) ICH.append(izoh('Hamma mashina sizda bor!'));
    g.dokon.forEach((c) => {
      const w = el('div', 'avto'), b = el('div'), s = el('span'), yetadi = g.cheksiz || g.pul >= c.narx; s.append(el('b', '', c.name), el('small', '', c.guvohnoma ? `${son(c.narx)} so'm, haydovchilik guvohnomasi kerak` : `${son(c.narx)} so'm`)); b.append(nuqta(c.color), s); w.append(b);
      const t = tugma(yetadi ? 'Olish' : 'Pul yetmaydi', () => { oyna(c.name, el('div', 'kod-son', som(c.narx)), el('small', '', g.cheksiz ? 'Sizda pul cheksiz.' : `Olganingizdan keyin ${som(g.pul - c.narx)} qoladi.`), tugma('Sotib olish', async (x) => { x.disabled = true; try { const y = await so('garaj', { amal: 'ol', id: c.id }); $('kod-oyna').hidden = true; chizGaraj(y); ICH.scrollTop = 0; } catch (e) { tost(e.message); x.disabled = false; } })); }, 'kichik'); t.disabled = !yetadi || c.guvohnoma; b.append(t); ICH.append(w);
    });
    if (g.dokon.some((c) => c.guvohnoma)) ICH.append(izoh('Haydovchilik guvohnomasini saytdagi Mahallada olasiz: Menyu, keyin «Haydovchilik testi».'));
  }

  // ---------------------------------------------------------------- Ota-ona sahifasi
  const DAV = { keldi: ['Keldi', 'ha'], kechikdi: ['Kechikdi', 'kut'], kelmadi: ['Kelmadi', 'yoq'], sababli: ['Sababli', ''] };
  async function oila() {
    let d; try { d = await so('oila'); } catch (e) { xato(e); return; } ICH.replaceChildren();
    d.bolalar.forEach((b) => {
      const u = el('div', 'uch'), oy = b.oy; [[son(b.ball), 'jami ball'], [b.orin ? `${b.orin} / ${b.jami}` : '–', 'reyting'], [`${(oy.keldi || 0) + (oy.kechikdi || 0)} / ${Object.values(oy).reduce((x, y) => x + y, 0)}`, 'dars, 30 kunda']].forEach(([x, y]) => { const k = el('div'); k.append(el('b', '', x), el('small', '', y)); u.append(k); }); const h = el('div'); h.append(el('b', '', b.ism)); if (b.guruh) h.append(el('small', 'izoh', ` ${b.guruh}`)); ICH.append(h, u);
      ICH.append(el('p', 'bolim', 'Davomat'), b.kunlar.length ? royxat(...b.kunlar.map((k) => { const [t, c] = DAV[k.holat] || [k.holat, '']; const s = el('span', `belgi ${c}`, t); s.style.flex = 'none'; return qator(null, kun(k.kun), k.ball ? `Dars balli: ${k.ball}` : '', null, s); })) : izoh('Hali davomat belgilanmagan.'));
      ICH.append(el('p', 'bolim', 'Uy vazifalar'), b.vazifalar.length ? royxat(...b.vazifalar.map((v) => { const t = v.holat === 'checked' ? [`${v.ball} / ${b.max}`, 'ha'] : v.holat ? HOLAT[v.holat] || ['Yuborildi', 'kut'] : ['Topshirilmagan', 'yoq'], s = el('span', `belgi ${t[1]}`, t[0]); s.style.flex = 'none'; return qator(null, v.nom, v.muddat ? `Muddati: ${kun(v.muddat)}` : '', null, s); })) : izoh('Hali uy vazifa berilmagan.'));
    });
  }

  // ---------------------------------------------------------------- Owner sahifasi
  async function owner(body) {
    let d; try { d = await so('owner', body && body.amal ? body : {}); } catch (e) { if (body && body.amal) { tost(e.message); return false; } xato(e, owner); return false; } if (d.xabar) { tost(d.xabar); titra('zor'); }
    const y = ICH.scrollTop, u = el('div', 'uch'); [[d.onlayn.length, 'saytda onlayn'], [d.odamlar.length, 'o\'quvchi'], [`${d.mini.bugun} / ${d.mini.jami}`, 'mini app, bugun']].forEach(([a, b]) => { const k = el('div'); k.append(el('b', '', String(a)), el('small', '', b)); u.append(k); }); ICH.replaceChildren(u);
    const t = el('textarea', 'maydon-m'), yub = tugma('Hammaga yuborish', async () => { yub.disabled = true; if (await owner({ amal: 'elon', matn: t.value.trim() }) === false) yub.disabled = false; }); t.maxLength = 200; t.placeholder = 'Masalan: Ertaga dars soat 10 da boshlanadi'; t.setAttribute('aria-label', 'E\'lon matni'); t.style.minHeight = '84px'; yub.disabled = true; t.addEventListener('input', () => { yub.disabled = t.value.trim().length < 5; }); klav(t); ICH.append(el('p', 'bolim', 'E\'lon'), t, yub);
    ICH.append(el('p', 'bolim', 'Hozir onlayn'), d.onlayn.length ? royxat(...d.onlayn.map((o) => qator(null, o.name, o.game ? 'O\'yinda' : 'Saytda'))) : izoh('Hozir hech kim yo\'q.'));
    const qidir = el('input', 'maydon-m'), jo = el('div', 'qatorlar'); qidir.type = 'search'; qidir.placeholder = 'Ism bo\'yicha qidirish'; qidir.setAttribute('aria-label', 'O\'quvchini qidirish'); klav(qidir);
    const chiz = () => { const s = qidir.value.trim().toLowerCase(); jo.replaceChildren(...d.odamlar.filter((o) => o.name.toLowerCase().includes(s)).slice(0, 60).map((o) => qator(null, o.name, `${o.guruh || 'Guruhsiz'}, ${son(o.ball)} ball`, () => ballBer(o)))); }; qidir.addEventListener('input', chiz); chiz(); ICH.append(el('p', 'bolim', 'Ball berish'), qidir, jo); ICH.scrollTop = body && body.amal ? y : 0; return true;
  }
  function ballBer(o) {
    const w = el('div', 'soz'), q = el('div'); w.append(q); let n = 5; const i = el('input', 'maydon-m'); i.type = 'number'; i.value = '5'; i.setAttribute('aria-label', 'Necha ball'); klav(i); [1, 3, 5, 10, -1, -5].forEach((k) => q.append(tugma(k > 0 ? `+${k}` : String(k), () => { n = k; i.value = String(k); b.textContent = yoz(); }, ''))); const yoz = () => (n < 0 ? `${-n} ball ayirish` : `${n} ball berish`); i.addEventListener('input', () => { n = Math.trunc(Number(i.value)) || 0; b.textContent = yoz(); b.disabled = !n; });
    const b = tugma(yoz(), async () => { b.disabled = true; if (await owner({ amal: 'ball', id: o.id, n })) $('kod-oyna').hidden = true; else b.disabled = false; }); oyna(`${o.name}: ${son(o.ball)} ball`, w, i, b);
  }

  // ---------------------------------------------------------------- Bo'lim almashganda
  function och(name) { if (name === 'oqish') { chizOqish(); oqishni(); } else if (name === 'hisob') { chizHisob(); if (init) so('top').then((d) => { M.yangi(d.me); if (M.tab === 'hisob' && $('ichki').hidden) chizHisob(); }).catch(() => {}); } }
  window.Bolim = { och, yop, orqaga, sahifa, ich: ICH, izoh, xato, rekordlar, rekordBosh, rekordYoz, tozala: (f) => { toza = f; } };
  if (M.tab !== 'poyga') och(M.tab);
})();
