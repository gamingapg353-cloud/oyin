// «Kod iloni» o'yini (kod bo'laklarini tartib bilan yig'ish) va haftalik natija kartochkasi. Ichki sahifa bolim.js dan (window.Bolim).
(() => {
  'use strict';
  const { so, el, son, titra, tugma, init } = window.Mini, B = window.Bolim, ICH = B.ich;

  // ================================================================ Kod iloni
  // [til, nima yasalishi, bo'laklari tartib bilan]. Bo'lak 9 belgidan oshmasin: ilon maydonida 3 katakka sig'adi
  const KODLAR = [
    ['HTML', 'Katta sarlavha', ['<h1>', 'Salom', '</h1>']], ['HTML', 'Oddiy matn', ['<p>', 'Matn', '</p>']], ['HTML', 'Tugma', ['<button>', 'Bosing', '</button>']],
    ['HTML', 'Havola', ['<a', 'href="/"', '>', 'Uy', '</a>']], ['HTML', 'Rasm', ['<img', 'src="a"', 'alt="b"', '>']], ['HTML', 'Ro\'yxat', ['<ul>', '<li>', 'Non', '</li>', '</ul>']],
    ['HTML', 'Qalin so\'z matn ichida', ['<p>', '<b>', 'Zo\'r', '</b>', '</p>']], ['HTML', 'Sahifa skeleti', ['<html>', '<head>', '</head>', '<body>', '</body>', '</html>']],
    ['CSS', 'Matn qizil', ['p', '{', 'color', ':', 'red', '}']], ['CSS', 'Klassga fon', ['.karta', '{', 'background', ':', 'navy', '}']], ['CSS', 'Matn o\'rtada', ['h1', '{', 'text-align', ':', 'center', '}']],
    ['CSS', 'Yonma-yon', ['.qator', '{', 'display', ':', 'flex', '}']], ['CSS', 'Burchagi yumaloq', ['img', '{', 'border-radius', ':', '8px', '}']],
    ['JavaScript', 'O\'zgaruvchi', ['let', 'yosh', '=', '12']], ['JavaScript', 'Xabar oynasi', ['alert', '(', '"Salom"', ')']], ['JavaScript', 'Shart', ['if', '(', 'a > 5', ')', '{', '}']],
    ['JavaScript', 'Funksiya', ['function', 'salom', '(', ')', '{', '}']], ['JavaScript', 'Massiv', ['let', 'son', '=', '[', '1, 2', ']']], ['JavaScript', 'Konsolga chiqarish', ['console', '.', 'log', '(', '7', ')']],
    ['Python', 'Ekranga chiqarish', ['print', '(', '"Salom"', ')']], ['Python', 'O\'nta aylanish', ['for', 'i', 'in', 'range(10)', ':']], ['Python', 'Shart', ['if', 'yosh', '>', '10', ':']],
    ['Python', 'Funksiya', ['def', 'salom', '(', ')', ':']], ['Python', 'Son so\'rash', ['n', '=', 'int', '(', 'input()', ')']],
  ];
  const TIL = { HTML: '#fb923c', CSS: '#38bdf8', JavaScript: '#facc15', Python: '#4ade80' };
  const BOLAK = 3, KENG = 15, qadam = (n) => Math.max(95, 190 - n * 3); // ms; py/mini_plus.py dagi eng_kam_vaqt bilan bir xil
  const YON = { chap: [-1, 0], ong: [1, 0], tepa: [0, -1], past: [0, 1] };

  function ilon() {
    const c = el('canvas'), x = c.getContext('2d'), tepa = el('div', 'ilon-kod'); c.id = 'ilon'; c.setAttribute('aria-label', 'Kod iloni maydoni. Barmoq bilan surib yoki klaviatura o\'qlari bilan boshqariladi');
    let W = 0, H = 0, k = 1, kat = 24, BOY = 14, raf = 0, eski = 0, yig = 0, hol = 'bosh', tana = [], yon = YON.ong, navbat = [], bol = [], kod = null, joy = 0, jon = 3, ball = 0, kodlar = [], osish = 0, chaq = 0, porla = 0, zarra = [], tayT = 0;
    const olcham = () => { const r = c.getBoundingClientRect(); k = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; c.width = Math.round(W * k); c.height = Math.round(H * k); kat = W / KENG; const b = Math.max(10, Math.floor(H / kat)); if (b !== BOY) { BOY = b; bol.forEach((q) => { q.y = Math.min(q.y, BOY - 1); }); tana.forEach((t) => { t[1] = Math.min(t[1], BOY - 1); }); } };
    const aralash = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const matnni = () => { const u = el('p'), jonlar = el('i', '', '●'.repeat(jon)); u.append(el('small', '', `${kod[0]}: ${kod[1]}`), el('b', '', String(ball)), jonlar); jonlar.append(el('s', '', '●'.repeat(3 - jon))); u.lastChild.setAttribute('aria-label', `${jon} ta jon`); tepa.replaceChildren(u); const q = el('div'); kod[2].forEach((t, i) => { const s = el('span', i < joy ? 'bor' : i === joy ? 'shu' : '', i < joy ? t : i === joy ? '?' : '·'); if (i < joy) s.style.color = TIL[kod[0]]; q.append(s); }); tepa.append(q); };
    /** Bo'sh joy: ilondan va boshqa bo'laklardan uzoqroq, boshidan kamida 5 qadam (devordan o'tib ham). */
    const joyTop = () => { const [hx, hy] = tana[0]; for (let i = 0; i < 300; i++) { const px = Math.floor(Math.random() * (KENG - BOLAK + 1)), py = Math.floor(Math.random() * BOY); const ax = Math.abs(px + 1 - hx), ay = Math.abs(py - hy); if (Math.min(ax, KENG - ax) + Math.min(ay, BOY - ay) < 6) continue; if (bol.some((b) => Math.abs(b.y - py) < 2 && Math.abs(b.x - px) < BOLAK + 1)) continue; if (tana.some(([tx, ty]) => ty === py && tx >= px && tx < px + BOLAK)) continue; return [px, py]; } return [Math.floor(Math.random() * (KENG - BOLAK + 1)), Math.floor(Math.random() * BOY)]; };
    const qoy = (t, ha) => { const [px, py] = joyTop(); bol.push({ t, ha, x: px, y: py, a: 0 }); };
    const bolaklar = () => {
      bol = []; const kerak = kod[2][joy]; qoy(kerak, true);
      const boshqa = aralash([...new Set([...kod[2], ...KODLAR[Math.floor(Math.random() * KODLAR.length)][2]])].filter((t) => t !== kerak)); boshqa.slice(0, ball < 6 ? 2 : 3).forEach((t) => qoy(t, false));
    };
    const yangiKod = () => { if (!kodlar.length) kodlar = aralash(KODLAR); const oson = ball < 4 ? kodlar.findIndex((q) => q[2].length <= 3) : 0; kod = kodlar.splice(Math.max(0, oson), 1)[0]; joy = 0; if (!tayT) matnni(); };
    const boshla = () => { const m = Math.floor(BOY / 2); tana = [[5, m], [4, m], [3, m], [2, m]]; yon = YON.ong; navbat = []; jon = 3; ball = 0; osish = 0; zarra = []; yig = 0; kodlar = aralash(KODLAR); yangiKod(); bolaklar(); hol = 'oyin'; B.rekordBosh('ilon'); };
    const tugadi = () => { hol = 'tugadi'; titra('xato'); if (ball) B.rekordYoz('ilon', ball); };
    const zarba = () => { jon -= 1; chaq = 1; titra('xato'); matnni(); if (jon <= 0) tugadi(); };
    const buril = (n) => { const o = navbat.length ? navbat[navbat.length - 1] : yon, y = YON[n]; if (hol !== 'oyin') { boshla(); return; } if (y[0] === -o[0] && y[1] === -o[1]) return; if (y !== o && navbat.length < 3) { navbat.push(y); titra('light'); } };
    const yur = () => {
      if (navbat.length) yon = navbat.shift();
      const b = [(tana[0][0] + yon[0] + KENG) % KENG, (tana[0][1] + yon[1] + BOY) % BOY];
      const oz = tana.findIndex(([px, py], i) => i < tana.length - 1 && px === b[0] && py === b[1]);
      if (oz > 0) { tana.length = Math.max(4, oz); zarba(); if (hol !== 'oyin') return; } // o'zini tishlasa: dumi uziladi va jon ketadi
      tana.unshift(b); if (osish) osish -= 1; else tana.pop();
      const q = bol.find((n) => n.y === b[1] && b[0] >= n.x && b[0] < n.x + BOLAK); if (!q) return;
      if (q.ha) {
        ball += 1; joy += 1; osish += 1; porla = 1; titra('medium'); for (let i = 0; i < 12; i++) { const a = Math.random() * 6.3, v = 40 + Math.random() * 120; zarra.push({ x: (q.x + 1.5) * kat, y: (q.y + .5) * kat, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .6 }); }
        if (joy >= kod[2].length) { matnni(); titra('zor'); tepa.classList.add('tayyor'); clearTimeout(tayT); tayT = setTimeout(() => { tayT = 0; tepa.classList.remove('tayyor'); matnni(); }, 750); yangiKod(); } else matnni(); // tayyor qator bir oz ko'rinib turadi
        bolaklar();
      } else { bol = bol.filter((n) => n !== q); tana.length = Math.max(4, tana.length - 1); zarba(); }
    };
    const quti = (px, py, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(px, py, w, h, r); else x.rect(px, py, w, h); };
    const yoz = (t, py, shrift, rang = '#f1f5f9') => { x.font = shrift; x.textAlign = 'center'; x.fillStyle = rang; x.fillText(t, W / 2, py); };
    const chiz = (dt) => {
      x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = '#0b1430'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(148,163,184,.10)'; for (let i = 0; i < KENG; i++) for (let j = 0; j < BOY; j++) x.fillRect((i + .5) * kat - 1, (j + .5) * kat - 1, 2, 2);
      const rang = kod ? TIL[kod[0]] : '#38bdf8';
      bol.forEach((b) => {
        b.a = Math.min(1, b.a + dt * 5); const px = b.x * kat + 2, py = b.y * kat + 2, w = BOLAK * kat - 4, h = kat - 4; x.globalAlpha = b.a; x.fillStyle = '#1c2a4f'; quti(px, py, w, h, 8); x.fill(); x.strokeStyle = 'rgba(148,163,184,.55)'; x.lineWidth = 1.2; x.stroke();
        let s = Math.min(15, kat * .58); x.font = `700 ${s}px ui-monospace, Menlo, Consolas, monospace`; const en = x.measureText(b.t).width; if (en > w - 8) { s *= (w - 8) / en; x.font = `700 ${s}px ui-monospace, Menlo, Consolas, monospace`; }
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f8fafc'; x.fillText(b.t, px + w / 2, py + h / 2 + 1); x.textBaseline = 'alphabetic'; x.globalAlpha = 1;
      });
      for (let i = tana.length - 1; i >= 0; i--) { const [px, py] = tana[i], q = i ? 2.2 : 1; x.fillStyle = i ? rang : '#f8fafc'; x.globalAlpha = i ? 1 - Math.min(.55, i / tana.length * .6) : 1; quti(px * kat + q, py * kat + q, kat - q * 2, kat - q * 2, kat * .32); x.fill(); }
      x.globalAlpha = 1; if (tana.length) { const [px, py] = tana[0], o = kat * .17; x.fillStyle = '#0b1430'; [-1, 1].forEach((s) => { x.beginPath(); x.arc((px + .5) * kat + yon[0] * o + (yon[1] ? s * o : 0), (py + .5) * kat + yon[1] * o + (yon[0] ? s * o : 0), kat * .09, 0, 7); x.fill(); }); }
      zarra = zarra.filter((z) => { z.t -= dt; z.x += z.vx * dt; z.y += z.vy * dt; x.globalAlpha = Math.max(0, z.t / .6); x.fillStyle = rang; x.fillRect(z.x - 2, z.y - 2, 4, 4); return z.t > 0; }); x.globalAlpha = 1;
      if (chaq > 0) { x.fillStyle = `rgba(225,29,72,${chaq * .35})`; x.fillRect(0, 0, W, H); chaq -= dt * 2.4; } if (porla > 0) { x.strokeStyle = rang; x.globalAlpha = porla; x.lineWidth = 4; x.strokeRect(2, 2, W - 4, H - 4); x.globalAlpha = 1; porla -= dt * 2.5; }
      if (hol !== 'oyin') {
        x.fillStyle = 'rgba(7,11,24,.72)'; x.fillRect(0, 0, W, H); yoz(hol === 'bosh' ? 'Kod iloni' : `${ball} ta bo'lak`, H / 2 - 40, '800 36px Montserrat, sans-serif');
        (hol === 'bosh' ? ['Kod bo\'laklarini tartibi bilan yeng.', 'Xato bo\'lak yoki o\'z dumi: bitta jon.', 'Barmoq bilan surib buriladi.'] : [kod ? `Keyingisi edi: ${kod[2][joy]}` : '']).forEach((t, i) => yoz(t, H / 2 - 4 + i * 24, '600 15px Montserrat, sans-serif', '#cbd5e6')); yoz(hol === 'bosh' ? 'Boshlash uchun bosing' : 'Yana uchun bosing', H / 2 + 88, '700 17px Montserrat, sans-serif', '#facc15');
      }
    };
    const davra = (t) => { raf = requestAnimationFrame(davra); const dt = Math.min(.05, (t - eski) / 1000 || 0); eski = t; if (hol === 'oyin') { yig += dt * 1000; while (yig >= qadam(ball) && hol === 'oyin') { yig -= qadam(ball); yur(); } } chiz(dt); };
    let bx = 0, by = 0, ush = null, surdi = false;
    c.addEventListener('pointerdown', (e) => { e.preventDefault(); ush = e.pointerId; bx = e.clientX; by = e.clientY; surdi = false; try { c.setPointerCapture(ush); } catch { /* eski brauzer */ } });
    c.addEventListener('pointermove', (e) => { if (e.pointerId !== ush || hol !== 'oyin') return; const dx = e.clientX - bx, dy = e.clientY - by; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; surdi = true; bx = e.clientX; by = e.clientY; buril(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ong' : 'chap') : dy > 0 ? 'past' : 'tepa'); });
    c.addEventListener('pointerup', (e) => { if (e.pointerId !== ush) return; ush = null; if (surdi) return; if (hol !== 'oyin') { boshla(); return; } const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / kat - tana[0][0] - .5, py = (e.clientY - r.top) / kat - tana[0][1] - .5; buril(yon[0] ? (py > 0 ? 'past' : 'tepa') : px > 0 ? 'ong' : 'chap'); }); // bosish: ilon shu tomonga buriladi
    const klav = (e) => { const n = { ArrowLeft: 'chap', KeyA: 'chap', ArrowRight: 'ong', KeyD: 'ong', ArrowUp: 'tepa', KeyW: 'tepa', ArrowDown: 'past', KeyS: 'past' }[e.code]; if (n) { e.preventDefault(); buril(n); } else if (e.code === 'Space' && hol !== 'oyin') { e.preventDefault(); boshla(); } };
    const yashir = () => { eski = 0; }; // boshqa ilovaga o'tib qaytsa, vaqt sakramaydi
    const r = B.rekordlar('ilon', 'bo\'lak'); tepa.append(el('small', '', 'HTML, CSS, JavaScript va Python'), el('div')); ICH.replaceChildren(tepa, c, ...(r ? [el('p', 'bolim', 'Eng uzunlar'), r] : []));
    olcham(); addEventListener('resize', olcham); addEventListener('keydown', klav); document.addEventListener('visibilitychange', yashir); raf = requestAnimationFrame(davra);
    B.tozala(() => { cancelAnimationFrame(raf); clearTimeout(tayT); removeEventListener('resize', olcham); removeEventListener('keydown', klav); document.removeEventListener('visibilitychange', yashir); });
    window.Qoshimcha.holat = () => ({ hol, ball, jon, joy, kod, tana, bol, yon, BOY, KENG }); // sinov uchun
  }

  // ================================================================ Haftalik kartochka
  function kartaChiz(h) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = 1080, H = c.height = 1350, F = (o, s) => { x.font = `${o} ${s}px Montserrat, Segoe UI, sans-serif`; };
    const f = x.createLinearGradient(0, 0, W, H); f.addColorStop(0, '#111c44'); f.addColorStop(.55, '#0b1230'); f.addColorStop(1, '#2a1039'); x.fillStyle = f; x.fillRect(0, 0, W, H);
    const nur = (px, py, r, rang) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, rang); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }; nur(900, 160, 560, 'rgba(56,189,248,.30)'); nur(120, 1240, 620, 'rgba(244,114,182,.24)');
    const quti = (px, py, w, hh, r, rang) => { x.fillStyle = rang; x.beginPath(); if (x.roundRect) x.roundRect(px, py, w, hh, r); else x.rect(px, py, w, hh); x.fill(); };
    const sig = (t, o, s, en) => { F(o, s); while (x.measureText(t).width > en && s > 24) { s -= 2; F(o, s); } };
    x.textAlign = 'left'; x.fillStyle = '#94a3b8'; F(600, 34); x.fillText(h.hafta, 72, 116); x.fillStyle = '#facc15'; F(700, 40); x.fillText(h.unvon, 72, 176);
    x.fillStyle = '#ffffff'; sig(h.ism, 800, 104, W - 144); x.fillText(h.ism, 72, 296);
    x.fillStyle = '#38bdf8'; F(800, 230); const joy = String(h.joy); x.fillText(joy, 64, 540); const en = x.measureText(joy).width; x.fillStyle = '#e2e8f0'; F(700, 46); x.fillText('-o\'rin', 72 + en, 540); x.fillStyle = '#94a3b8'; F(600, 34); x.fillText(`${h.jami} kishi ichida, jami ${son(h.ball)} ball`, 72, 600);
    // 7 kun: kunlik savol
    x.fillStyle = '#cbd5e1'; F(600, 34); x.fillText('Kunlik savol', 72, 700); h.kunlar.forEach((d, i) => { const px = 72 + i * 135; quti(px, 726, 117, 117, 28, d.h === 1 ? '#16a34a' : d.h === 0 ? '#be123c' : 'rgba(148,163,184,.16)'); x.textAlign = 'center'; x.fillStyle = d.h === null ? '#94a3b8' : '#ffffff'; F(700, 38); x.fillText(d.kun, px + 58, 798); x.textAlign = 'left'; });
    const katak = [[String(h.keldi), 'marta darsga keldi'], [String(h.vazifa), 'uy vazifa topshirdi'], [h.test === null ? String(h.mashq) : String(h.test).replace('.', ','), h.test === null ? 'ta mashq bajardi' : 'test bahosi, 5 dan'], [String(h.olov), 'kun ketma-ket olov']];
    katak.forEach(([a, b], i) => { const px = 72 + (i % 2) * 477, py = 896 + Math.floor(i / 2) * 176; quti(px, py, 459, 156, 34, 'rgba(255,255,255,.07)'); x.fillStyle = '#ffffff'; F(800, 76); x.fillText(a, px + 34, py + 86); x.fillStyle = '#a5b4cc'; F(600, 30); x.fillText(b, px + 34, py + 128); });
    x.fillStyle = '#94a3b8'; F(600, 32); x.fillText('Kod o\'rganamiz, o\'ynab o\'rganamiz', 72, 1304); return c;
  }
  async function hafta() {
    let d; try { d = await so('hafta'); if (document.fonts && document.fonts.load) await Promise.all([600, 700, 800].map((o) => document.fonts.load(`${o} 40px Montserrat`).catch(() => {}))); } catch (e) { B.xato(e, hafta); return; }
    const c = kartaChiz(d.hafta), r = el('img', 'karta-rasm'); r.src = c.toDataURL('image/png'); r.alt = `${d.hafta.ism}: haftalik natija, ${d.hafta.joy}-o'rin, ${d.hafta.ball} ball`;
    const fayl = await new Promise((ha) => { c.toBlob((b) => ha(b && new File([b], 'haftam.png', { type: 'image/png' })), 'image/png'); });
    const ulash = fayl && navigator.canShare && navigator.canShare({ files: [fayl] }) ? tugma('Ulashish', async () => { try { await navigator.share({ files: [fayl] }); } catch { /* bekor qildi */ } }) : null;
    ICH.replaceChildren(r, ...(ulash ? [ulash] : []), B.izoh(init ? 'Rasmni bosib tursangiz, saqlash yoki do\'stingizga yuborish chiqadi.' : 'Rasmni saqlash: ustiga o\'ng tugma.'));
  }

  window.Qoshimcha = { ilon, hafta, KODLAR, qadam };
  if (new URLSearchParams(location.search).get('bet') === 'hafta') B.sahifa('Haftalik natijam', hafta);
})();
