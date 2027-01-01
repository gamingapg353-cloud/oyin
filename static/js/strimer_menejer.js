// «Strimer uyi»: Futbol menejeri. Jamoani o'zingiz tuzasiz: o'yindan oldin taktika, o'yin paytida hujum va himoyada qaror, keyin transfer bozori.
// Qoidalar strimer_oyinlar.js boshida: 1280 x 720, tasodif faqat `random` orqali (chiz ichida Math.random mumkin).
import { W, H, random, oraliq, tanla, clamp, zarralar, fon, matn } from 'strimer-oyinlar';
const { PI, sin, cos, min, max, abs, floor, hypot, atan2, round } = Math;
const xona = (x, a, b, w, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const doira = (x, a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, max(0, r), 0, 7); x.fill(); };
// Maydon va odamlarning joyi (chapdan o'ngga hujum qiladigan jamoa uchun)
const MX = 60, MY = 88, MW = 1160, MH = 530, TUR = [[.05, .5], [.2, .14], [.16, .38], [.16, .62], [.2, .86], [.38, .24], [.35, .5], [.38, .76], [.58, .16], [.62, .5], [.58, .84]];
const JOY = [[930, 185], [1000, 355], [930, 525]], RAQIB = ['Registon', 'Moviy Shamol', 'Qizil Tosh', 'Chorsu', 'Temir Yo\'l', 'Bahor', 'Oltin Vodiy', 'Sharq Yulduzi', 'Qoraqum', 'Anhor'], RANG = ['#4aa8ff', '#ff5b5b', '#ffb02e', '#9b6bff', '#2fc98f', '#f06bb8'];
const USLUB = ['himoyaviy', 'muvozanatli', 'hujumkor'], TAK = ['Himoya', 'Muvozanat', 'Hujum'], ISM = ['Sardor', 'Jasur', 'Diyor', 'Otabek', 'Shohruh', 'Eldor', 'Azizbek', 'Rustam', 'Farrux', 'Islom', 'Bekzod', 'Umid', 'Doston', 'Nodir'];
const ORIN = [['Hujumchi', 5, 0], ['Himoyachi', 0, 5], ['Yarim himoyachi', 3, 3], ['Darvozabon', 0, 6], ['Qanot hujumchisi', 4, 1]];

export function menejer(o) {
  const z = zarralar(), P = [0, 1].map((j) => TUR.map(([a, b]) => ({ x: MX + (j ? 1 - a : a) * MW, y: MY + b * MH }))), top = { x: 640, y: 353 };
  let holat = 'tanla', t = 0, vaqt = 0, h = 50, m = 50, pul = 40, jon = 3, ball = 0, eng = 0, liga = 1, tur = 0, jadval, r, tak = 1, daq = 0, gol = [0, 0], kuch = 100, almash = 2, slot = 0, sahna = null, kozda = { x: 640, y: 353 }, xabar = '', xabT = 0, bozor = [], ket = 0, titra = 0, nx = 640, ny = 360, natija = '', yut = 0;
  const TUG = { boshla: [700, 560, 470, 84], tak: [0, 1, 2].map((i) => [700 + i * 160, 430, 150, 92]), pTak: [0, 1, 2].map((i) => [330 + i * 168, 638, 158, 58]), almash: [850, 638, 330, 58], karta: [0, 1, 2].map((i) => [330 + i * 300, 210, 280, 300]), keyingi: [630, 560, 330, 76] };
  const ich = ([a, b, w, q], X, Y) => X >= a && X <= a + w && Y >= b && Y <= b + q, de = (s) => { xabar = s; xabT = 1.5; };
  const mavsum = () => { tur = 0; const l = [...RAQIB].sort((a, b) => a < b ? -1 : 1); jadval = [{ nom: 'Siz', och: 0, men: 1 }]; for (let i = 0; i < 5; i++) jadval.push({ nom: l.splice(floor(random() * l.length), 1)[0], och: 0, kuch: 40 + liga * 9 + i * 3 + oraliq(-2, 2), uslub: floor(random() * 3), rang: RANG[i] }); };
  const keyingi = () => { r = jadval[1 + tur]; holat = 'tanla'; t = 0; };
  const boshla = () => { holat = 'oyin'; t = 0; daq = 0; slot = 0; gol = [0, 0]; kuch = 100; almash = 2; sahna = null; ket = 0; Object.assign(top, { x: 640, y: 353 }); o.ovoz('savol'); o.hodisa(3, ''); de('O\'yin boshlandi'); };
  mavsum(); keyingi();
  // Taktika raqib uslubiga to'g'ri kelsa — ustunlik
  const mos = () => (tak === 2 - r.uslub ? 9 : abs(tak - (2 - r.uslub)) === 1 ? 0 : -6), hujum = () => h + mos() + (tak - 1) * 5 - (100 - kuch) * .16, himoya = () => m + mos() - (tak - 1) * 5 - (100 - kuch) * .16;
  const qaror = (kim) => { const q = floor(random() * 3); sahna = { kim, ochiq: q, t: 0, sek: 3.1 + (o.yordam || 0) * .9, tanlov: -1, aldov: random() < min(.65, liga * .14) ? (q + 1 + floor(random() * 2)) % 3 : -1, tugadi: 0, chiqdi: '' }; o.ovoz('sanoq'); o.hodisa(2.5, ''); };
  const bosildi = (i) => {
    const s = sahna; if (s.tanlov >= 0) return; s.tanlov = i; s.tt = 0; const ok = i === s.ochiq, f = (hujum() - r.kuch) * .007, g = (r.kuch - himoya()) * .007;
    if (s.kim === 0) s.chiqdi = ok ? (random() < clamp(.68 + f, .3, .93) ? 'gol' : 'ushladi') : random() < clamp(.05 + f * .5, .01, .2) ? 'gol' : 'kesildi'; else s.chiqdi = ok ? (random() < clamp(.07 + g * .5, .02, .3) ? 'gol' : 'kesildi') : random() < clamp(.7 + g, .35, .93) ? 'gol' : 'ushladi';
    s.qul = ok; o.ovoz('tep');
  };
  const sahnaTugadi = () => {
    const s = sahna, biz = s.kim === 0; if (s.chiqdi === 'gol') { gol[s.kim]++; titra = .25; o.ovoz(biz ? 'gol' : 'yomon'); if (biz) { o.hodisa(14, 'zor'); de('GOOOL!'); z.sep(1180, 353, 46, ['#fff', '#c6ff4a', '#ffd34d'], 1.1); } else { o.hodisa(-9, 'yiqildi'); de('Gol o\'tkazdik'); } }
    else if (biz) { o.hodisa(s.qul ? 6 : -2, ''); de(s.chiqdi === 'ushladi' ? 'Darvozabon ushladi' : 'To\'p kesildi'); o.ovoz('tegdi'); } else { o.hodisa(s.qul ? 9 : 4, ''); de(s.chiqdi === 'kesildi' ? 'To\'p bizda!' : 'Darvozabon qutqardi!'); o.ovoz('yaxshi'); }
    sahna = null; kozda = { x: 640, y: oraliq(200, 500) };
  };
  const yakunla = () => {
    const d = gol[0] - gol[1]; for (const q of jadval) if (!q.men && q !== r) q.och += tanla([0, 1, 3]); jadval[0].och += d > 0 ? 3 : d ? 0 : 1; if (d <= 0) r.och += d ? 3 : 1;
    ball += d > 0 ? 3 : d ? 0 : 1; yut = d > 0 ? yut + 1 : 0; if (d < 0) jon--; else if (yut && yut % 3 === 0) jon = min(3, jon + 1); pul += d > 0 ? 60 + liga * 10 : d ? 20 : 35; natija = d > 0 ? 'G\'alaba!' : d ? 'Mag\'lubiyat' : 'Durang'; o.hodisa(d > 0 ? 13 : d ? -10 : 3, d > 0 ? 'zor' : d ? 'yiqildi' : ''); o.ovoz(d > 0 ? 'rekord1' : d ? 'yomon' : 'tugadi'); tur++;
    if (tur >= 5) { const o1 = [...jadval].sort((a, b) => b.och - a.och || (a.men ? -1 : 1)); if (o1[0].men) { ball += 10; pul += 80; liga++; natija = 'KUBOK SIZNIKI!'; o.hodisa(20, 'zor'); z.sep(640, 300, 70, ['#ffd34d', '#fff3c4', '#c6ff4a'], 1.3); } else natija = `Mavsum tugadi: ${o1.findIndex((q) => q.men) + 1}-o'rin`; mavsum(); }
    holat = jon > 0 ? 'bozor' : 'tamom'; t = 0; bozor = [0, 1, 2].map(() => { const [nom, a, b] = tanla(ORIN), k = oraliq(.55, 1.2) + liga * .08; return { ism: tanla(ISM), orin: nom, h: round(a * k), m: round(b * k), narx: round((a + b) * k * 7.4 + 8), olindi: 0 }; }); if (holat === 'tamom') o.hodisa(-8, 'yiqildi');
  };
  return {
    rang: () => '#3ee87a', boshqar: 'nishon', ball: () => max(eng, ball), olikmi: () => holat === 'tamom', kochir(a, b) { nx = a; ny = b; },
    bos(a, b) {
      if (holat === 'tanla') { const i = a === undefined ? -1 : TUG.tak.findIndex((q) => ich(q, a, b)); if (i >= 0) { tak = i; o.ovoz('tugma'); } else if (a === undefined || ich(TUG.boshla, a, b)) boshla(); }
      else if (holat === 'oyin' && a !== undefined) {
        const i = TUG.pTak.findIndex((q) => ich(q, a, b)); if (i >= 0) { if (tak !== i) { tak = i; o.ovoz('tugma'); o.hodisa(1.5, ''); de(`Taktika: ${TAK[i]}`); } return; }
        if (ich(TUG.almash, a, b)) { if (almash && kuch < 95) { almash--; kuch = min(100, kuch + 40); o.ovoz('oldi'); o.hodisa(3, ''); de('Maydonga yangi o\'yinchi tushdi'); } return; }
        if (sahna) { const X = sahna.kim ? W - a : a; let k = -1, e = 190; JOY.forEach((q, n) => { const d = hypot(q[0] - X, q[1] - b); if (d < e) { e = d; k = n; } }); if (k >= 0) bosildi(k); }
      } else if (holat === 'bozor' && t > .5) { const i = a === undefined ? -1 : TUG.karta.findIndex((q) => ich(q, a, b)), q = bozor[i]; if (q) { if (!q.olindi && pul >= q.narx) { q.olindi = 1; pul -= q.narx; h += q.h; m += q.m; o.ovoz('oldi'); o.hodisa(5, ''); z.sep(TUG.karta[i][0] + 140, 360, 22, ['#c6ff4a', '#fff'], .8); } else o.ovoz('xato'); } else if (a === undefined || ich(TUG.keyingi, a, b)) keyingi(); }
    },
    avto(k = .9) {
      const c = ([a, b, w, q]) => [['d', round(a + w / 2), round(b + q / 2)]];
      if (holat === 'tanla' && t > .8) return tak !== 2 - r.uslub && t < 1.4 ? c(TUG.tak[2 - r.uslub]) : t > 1.5 ? c(TUG.boshla) : null;
      if (holat === 'oyin' && sahna && sahna.tanlov < 0 && sahna.t > (sahna.aldov >= 0 || sahna.aldandi ? 1.9 : 1.1)) { const i = Math.random() < k ? sahna.ochiq : (sahna.ochiq + 1) % 3, [a, b] = JOY[i]; return [['p', sahna.kim ? W - a : a, b], ['d', sahna.kim ? W - a : a, b]]; }
      if (holat === 'oyin' && almash && kuch < 58 && !sahna) return c(TUG.almash); if (holat === 'bozor' && t > 1) { const i = bozor.findIndex((q) => !q.olindi && q.narx <= pul); return i >= 0 && t < 3 ? c(TUG.karta[i]) : c(TUG.keyingi); }
    },
    yangila(dt) {
      vaqt += dt; t += dt; z.yur(dt); titra = max(0, titra - dt); xabT = max(0, xabT - dt); if (holat === 'tamom') { if (t > 2.4) { eng = max(eng, ball); ball = 0; h = m = 50; pul = 40; jon = 3; liga = 1; yut = 0; mavsum(); keyingi(); } return; }
      if (holat !== 'oyin') return; const s = sahna;
      if (s) {
        s.t += dt; if (s.aldov >= 0 && s.t > 1.15 && s.tanlov < 0) { s.ochiq = s.aldov; s.aldov = -1; s.aldandi = 1; } if (s.tanlov < 0 && s.t > s.sek) bosildi((s.ochiq + 1) % 3);
        const ax = (x) => s.kim ? W - x : x; if (s.tanlov < 0) { top.x += (ax(706) - top.x) * min(1, dt * 7); top.y += (355 - top.y) * min(1, dt * 7); }
        else { s.tt += dt; const q = JOY[s.tanlov], kes = s.chiqdi === 'kesildi', maq = s.kim && !s.qul ? JOY[s.ochiq] : q; if (s.tt < .42) { const p = s.tt / .42; top.x = ax(706 + (maq[0] - 706) * p); top.y = 355 + (maq[1] - 355) * p; } else if (kes) { top.x += (ax(860) - top.x) * min(1, dt * 5); } else { const p = min(1, (s.tt - .42) / .34); top.x = ax(maq[0] + (1188 - maq[0]) * p); top.y = maq[1] + (353 + (s.chiqdi === 'gol' ? 34 : 6) - maq[1]) * p; } if (s.tt > (kes ? .8 : .92)) sahnaTugadi(); }
      } else {
        daq += dt * 3.9; kuch = max(20, kuch - dt * (1.5 + tak * .7)); top.x += (kozda.x - top.x) * min(1, dt * 2.6); top.y += (kozda.y - top.y) * min(1, dt * 2.6);
        if (daq >= 90) return yakunla(); if (daq > 7 + slot * 10.4 && slot < 8) { slot++; const a = clamp(.46 + (hujum() - r.kuch) * .008 + (tak - 1) * .1, .15, .8), b = clamp(.34 + (r.kuch - himoya()) * .008 + (r.uslub - 1) * .08 + (tak - 1) * .05, .1, .7), q = random(); if (q < a) qaror(0); else if (q < a + b * (1 - a) * 1.25) qaror(1); else { kozda = { x: oraliq(360, 920), y: oraliq(170, 540) }; o.hodisa(3, ''); } }
      }
      // Odamlar: o'z joyida, to'pga qarab siljiydi; qaror paytida sahnadagi joyiga yuguradi
      for (let j = 0; j < 2; j++) TUR.forEach(([a, b], i) => {
        let X = MX + (j ? 1 - a : a) * MW + (top.x - 640) * (i ? .42 : .04) + sin(vaqt * 1.3 + i * 2 + j) * 12, Y = MY + b * MH + (top.y - 353) * (i ? .2 : .25) + cos(vaqt * 1.1 + i * 1.7) * 12;
        if (s) { const biz = j === s.kim, f = (x) => s.kim ? W - x : x; if (biz) { if (i === 9) [X, Y] = [f(680), 355]; else if (i >= 5 && i <= 8 && i !== 6) { const q = JOY[i === 5 ? 0 : i === 7 ? 2 : 1]; [X, Y] = [f(q[0]), q[1]]; } else if (i === 10) [X, Y] = [f(600), 480]; } else if (s.kim === 0 || i !== 2) { const yop = [0, 1, 2].filter((n) => n !== s.ochiq); if (s.kim === 0 && i >= 1 && i <= 4) { const q = JOY[yop[i < 3 ? 0 : 1]]; [X, Y] = [f(q[0] + (i % 2 ? 46 : -58)), q[1] + (i % 2 ? 20 : -26)]; } else if (i === 0) [X, Y] = [f(1180), 353 + (s.tanlov >= 0 && s.tt > .42 ? (JOY[s.tanlov][1] - 353) * .18 : 0)]; else if (s.kim === 1 && i < 5) [X, Y] = [f(1050 + i * 22), 150 + i * 82]; } else { const q = s.tanlov >= 0 ? JOY[s.tanlov] : [850, 355]; [X, Y] = [f(q[0] - 24), q[1]]; } }
        const p = P[j][i], v = s ? 6.5 : 3; p.x += (X - p.x) * min(1, dt * v); p.y += (Y - p.y) * min(1, dt * v);
      });
    },
    chiz(x) {
      x.save(); if (titra) x.translate((Math.random() - .5) * 12, (Math.random() - .5) * 12);
      x.drawImage(fon('mMaydon', W, H, (x) => {
        x.fillStyle = '#14241c'; x.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { const a = (i * 7919) % W, b = i % 2 ? 72 + (i * 31) % 14 : 626 + (i * 37) % 90; doira(x, a, b, 5, ['#e85a5a', '#f1f1f6', '#5aa7e8', '#ffd34d', '#8a5ae8', '#3b4a78'][i % 6]); } x.fillStyle = 'rgba(8,14,12,.55)'; x.fillRect(0, 0, W, H);
        for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#2f8a3e' : '#37994a'; x.fillRect(MX - 20 + i * (MW + 40) / 12, MY - 12, (MW + 40) / 12 + 1, MH + 24); } x.strokeStyle = 'rgba(255,255,255,.72)'; x.lineWidth = 4; x.strokeRect(MX, MY, MW, MH); x.beginPath(); x.moveTo(640, MY); x.lineTo(640, MY + MH); x.stroke(); x.beginPath(); x.arc(640, 353, 76, 0, 7); x.stroke(); doira(x, 640, 353, 6, '#fff');
        for (const s of [0, 1]) { const f = (a, w) => s ? MX + MW - a - w : MX + a; x.strokeRect(f(0, 150), 353 - 140, 150, 280); x.strokeRect(f(0, 58), 353 - 68, 58, 136); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(f(-26, 26), 353 - 48, 26, 96); x.strokeRect(f(-26, 26), 353 - 48, 26, 96); }
      }), 0, 0);
      const s = sahna, ax = (v) => s?.kim ? W - v : v, odam = (p, c, n, d) => { x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(p.x + 3, p.y + 15, 16, 7, 0, 0, 7); x.fill(); doira(x, p.x, p.y, 17, '#101319'); doira(x, p.x, p.y, 14.5, c); matn(x, String(n), p.x, p.y + 1, 15, d || '#fff', { t: 'center' }); };
      if (s && s.tanlov < 0) JOY.forEach(([a, b], i) => { const X = ax(a), us = hypot(nx - X, ny - b) < 90; x.strokeStyle = `rgba(255,255,255,${us ? .95 : .5})`; x.lineWidth = us ? 5 : 3; x.setLineDash([12, 10]); x.lineDashOffset = -vaqt * 50; x.beginPath(); x.moveTo(ax(706), 355); x.lineTo(X, b); x.stroke(); x.setLineDash([]); x.beginPath(); x.arc(X, b, (us ? 44 : 38) + sin(vaqt * 6) * 3, 0, 7); x.stroke(); if (us) { x.fillStyle = 'rgba(198,255,74,.25)'; x.fill(); } });
      P[1].forEach((p, i) => odam(p, i ? r.rang : '#23242d', i + 1)); P[0].forEach((p, i) => odam(p, i ? '#c6ff4a' : '#ff8a2e', i + 1, '#15200a')); if (s?.kim && s.tanlov < 0) { const p = P[0][2]; x.strokeStyle = '#c6ff4a'; x.lineWidth = 4; x.beginPath(); x.arc(p.x, p.y, 25 + sin(vaqt * 8) * 3, 0, 7); x.stroke(); }
      if (s && s.tanlov < 0) { const X = ax(680); x.strokeStyle = s.sek - s.t < 1 ? '#ff5b5b' : '#ffd34d'; x.lineWidth = 6; x.beginPath(); x.arc(X, 355, 30, -PI / 2, -PI / 2 + PI * 2 * max(0, 1 - s.t / s.sek)); x.stroke(); if (s.kim) { const q = JOY[s.ochiq], a = atan2(q[1] - 355, ax(q[0]) - X) + sin(s.t * 6) * max(0, .95 - s.t * .7); x.save(); x.translate(X, 355); x.rotate(a); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(74, 0); x.lineTo(44, -15); x.lineTo(44, 15); x.fill(); x.restore(); } }
      const bur = vaqt * 9; doira(x, top.x + 2, top.y + 8, 9, 'rgba(0,0,0,.3)'); doira(x, top.x, top.y, 9.5, '#fff'); x.fillStyle = '#20222c'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(top.x + cos(bur + i * 1.57) * 5.5, top.y + sin(bur + i * 1.57) * 5.5, 2.2, 0, 7); x.fill(); }
      // Hisob va pastdagi tugmalar
      xona(x, 360, 14, holat === 'oyin' ? 640 : 560, 58, 16, 'rgba(8,10,20,.82)'); matn(x, 'Siz', 500, 43, 27, '#c6ff4a', { t: 'center' }); matn(x, r.nom, 790, 43, 25, '#fff', { t: 'center' }); xona(x, 588, 20, 104, 46, 10, '#fff'); matn(x, `${gol[0]} : ${gol[1]}`, 640, 44, 32, '#10131a', { t: 'center' });
      const tug = ([a, b, w, q], s_, shu, c) => { const us = nx >= a && nx <= a + w && ny >= b && ny <= b + q; xona(x, a, b, w, q, 13, shu ? '#c6ff4a' : us ? 'rgba(60,66,92,.96)' : c || 'rgba(22,25,40,.94)'); matn(x, s_, a + w / 2, b + q / 2 + 1, 23, shu ? '#15200a' : '#fff', { t: 'center' }); };
      if (holat === 'oyin') {
        TUG.pTak.forEach((q, i) => tug(q, TAK[i], tak === i)); tug(TUG.almash, `Almashtirish (${almash})`, 0, almash ? 0 : 'rgba(22,25,40,.5)'); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(850, 702, 330, 7); x.fillStyle = kuch > 55 ? '#c6ff4a' : kuch > 35 ? '#ffd34d' : '#ff5b5b'; x.fillRect(850, 702, 3.3 * kuch, 7); matn(x, `${min(90, floor(daq))}'`, 950, 44, 25, '#ffd34d', { t: 'center' });
        if (s && s.tanlov < 0) matn(x, s.kim ? 'Himoya: raqib qayerga uzatadi?' : 'Hujum: bo\'sh turgan o\'yinchiga uzating', W / 2, 118, 30, '#fff', { t: 'center', s: 'rgba(0,0,0,.7)' }); if (xabT && !s) matn(x, xabar, W / 2, 250, xabar[0] === 'G' ? 92 : 46, xabar[0] === 'G' && xabar[1] === 'O' ? '#c6ff4a' : '#fff', { t: 'center', s: 'rgba(0,0,0,.65)' });
      } else if (holat !== 'tamom') {
        x.fillStyle = 'rgba(7,12,12,.78)'; x.fillRect(0, 76, W, H - 76); const kut = holat === 'bozor';
        if (kut) {
          matn(x, natija, W / 2, 128, 54, natija[0] === 'M' ? '#ffb3ba' : '#c6ff4a', { t: 'center' }); matn(x, `Transfer bozori · hisobingizda ${pul} mln`, W / 2, 180, 27, '#ffd34d', { t: 'center', q: 700 });
          bozor.forEach((q, i) => { const [a, b, w, v] = TUG.karta[i], us = ich(TUG.karta[i], nx, ny), yet = pul >= q.narx; xona(x, a, b, w, v, 20, q.olindi ? '#2c4a1c' : us ? '#2b3050' : '#1b1f36'); doira(x, a + w / 2, b + 84, 46, '#eab084'); x.fillStyle = '#2a1b14'; x.beginPath(); x.arc(a + w / 2, b + 74, 47, PI, 0); x.fill(); for (const e of [-15, 15]) doira(x, a + w / 2 + e, b + 86, 5, '#1b120d'); x.strokeStyle = '#6b2018'; x.lineWidth = 4; x.beginPath(); x.arc(a + w / 2, b + 98, 13, .2, PI - .2); x.stroke(); matn(x, q.ism, a + w / 2, b + 158, 29, '#fff', { t: 'center' }); matn(x, q.orin, a + w / 2, b + 189, 20, '#aab0cc', { t: 'center', q: 600 }); matn(x, [q.h && `Hujum +${q.h}`, q.m && `Himoya +${q.m}`].filter(Boolean).join('   '), a + w / 2, b + 222, 21, '#c6ff4a', { t: 'center' }); matn(x, q.olindi ? 'Jamoada' : `${q.narx} mln`, a + w / 2, b + 266, 27, q.olindi ? '#c6ff4a' : yet ? '#ffd34d' : '#ff8a8a', { t: 'center' }); }); tug(TUG.keyingi, 'Keyingi o\'yin', 1);
        } else {
          matn(x, `${liga}-liga, ${tur + 1}-tur`, 700, 130, 26, '#aab0cc', { q: 700 }); matn(x, `Siz — ${r.nom}`, 700, 176, 44, '#fff'); const ust = (s_, k, y, c) => { matn(x, s_, 700, y, 23, '#cfd3e6', { q: 600 }); xona(x, 850, y - 8, 300, 16, 8, 'rgba(255,255,255,.14)'); xona(x, 850, y - 8, min(300, k * 3), 16, 8, c); matn(x, String(round(k)), 1168, y, 22, '#fff'); }; ust('Hujum', h, 232, '#c6ff4a'); ust('Himoya', m, 266, '#5ee0ff'); ust('Raqib kuchi', r.kuch, 300, r.rang); matn(x, `Raqib ${USLUB[r.uslub]} o'ynaydi`, 700, 346, 27, '#ffd34d', { q: 700 }); matn(x, 'Taktika tanlang', 700, 402, 25, '#fff', { q: 700 }); TUG.tak.forEach((q, i) => tug(q, TAK[i], tak === i)); tug(TUG.boshla, 'O\'yinni boshlash', 1);
          xona(x, 320, 110, 340, 400, 20, 'rgba(22,25,40,.94)'); matn(x, 'Jadval', 346, 146, 27, '#fff'); [...jadval].sort((a, b) => b.och - a.och || (a.men ? -1 : 1)).forEach((q, i) => { const y = 192 + i * 50; if (q.men) xona(x, 332, y - 21, 316, 42, 10, 'rgba(198,255,74,.2)'); matn(x, `${i + 1}`, 350, y, 22, '#aab0cc'); matn(x, q.nom, 382, y, 23, q.men ? '#c6ff4a' : '#fff', { q: 700 }); matn(x, String(q.och), 630, y, 24, '#fff', { t: 'right' }); });
        }
      }
      z.chiz(x); x.restore(); xona(x, 28, 76, 200, 92, 14, 'rgba(8,8,18,.72)'); matn(x, 'Ochko', 46, 100, 22, 'rgba(255,255,255,.7)', { q: 600 }); matn(x, String(ball), 210, 100, 30, '#c6ff4a', { t: 'right' }); for (let i = 0; i < 3; i++) doira(x, 58 + i * 34, 142, 11, i < jon ? '#ffd34d' : 'rgba(255,255,255,.2)'); matn(x, 'ishonch', 210, 142, 19, 'rgba(255,255,255,.6)', { t: 'right', q: 600 });
      if (holat === 'tamom') { x.fillStyle = 'rgba(8,6,18,.72)'; x.fillRect(0, 0, W, H); matn(x, 'Shartnoma bekor qilindi', W / 2, 310, 66, '#fff', { t: 'center' }); matn(x, `${ball} ochko to'pladingiz`, W / 2, 388, 36, '#c6ff4a', { t: 'center' }); }
    },
  };
}
