// «Strimer uyi»: monitorda o'ynaladigan uchta o'yin (Kub yugur, Nishon, Tungi poyga), yuz kamerasi va ekran holatlari.
// Qolgan olti o'yin strimer_oyinlar2.js da, tugmalar yozuvi va qayta ko'rsatish strimer_seans.js da.
// Hammasi 1280 x 720 lik chizmada. O'yin yaxshi yoki yomon chiqqanini hodisa(ball, matn) bilan aytadi — strimga qiziqish shundan.
// MUHIM: yangila, bos, tugma va yaratish ichida faqat shu yerdagi random ishlatiladi — u urug'li, shuning uchun bir xil tugmalar
// har doim bir xil o'yin beradi (video va jonli efir shunga tayanadi). setTimeout va soat ishlatilmaydi.
const { PI, sin, cos, min, max, abs, floor } = Math;
let tasodif = Math.random;
export const random = () => tasodif();
export const urugli = (r, f) => { const eski = tasodif; tasodif = r; try { return f(); } finally { tasodif = eski; } };
export const W = 1280, H = 720;
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const oraliq = (a, b) => a + random() * (b - a);
export const tanla = (l) => l[floor(random() * l.length)];
const yasa = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
export const matn = (x, s, a, b, k, c, o = {}) => { x.font = `${o.q || 800} ${k}px "Segoe UI",Arial,sans-serif`; x.textAlign = o.t || 'left'; x.textBaseline = 'middle'; if (o.s) { x.fillStyle = o.s; x.fillText(s, a + 2, b + 3); } x.fillStyle = c; x.fillText(s, a, b); };
const FON = {};
export const fon = (nom, w, h, f) => FON[nom] ||= yasa(w, h, f);

// Uchib chiqadigan zarralar va yozuvlar
export function zarralar() {
  const l = [];
  return {
    sep(x, y, n, c, k = 1) { for (let i = 0; i < n; i++) { const a = random() * 7, v = oraliq(80, 420) * k; l.push({ x, y, vx: cos(a) * v, vy: sin(a) * v - 160 * k, t: 0, u: oraliq(.35, .8), r: oraliq(4, 12) * k, c: Array.isArray(c) ? tanla(c) : c }); } },
    yoz(x, y, s, c, k = 34) { l.push({ x, y, vx: 0, vy: -90, t: 0, u: .9, s, c, k }); },
    yur(dt) { for (let i = l.length - 1; i >= 0; i--) { const p = l[i]; p.t += dt; if (p.t > p.u) { l.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (!p.s) p.vy += 900 * dt; } },
    chiz(x) { for (const p of l) { x.globalAlpha = 1 - (p.t / p.u) ** 2; if (p.s) matn(x, p.s, p.x, p.y, p.k, p.c, { t: 'center', s: 'rgba(0,0,0,.55)' }); else { x.fillStyle = p.c; x.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); } } x.globalAlpha = 1; },
  };
}

// ---------------------------------------------------------------- 1. Kub yugur
function kub(o) {
  const K = 64, YER = 560, GR = 3700, SAK = 1180, z = zarralar(); let qat = [], bosh = 0, surish = 0, tez = 470, y = YER, vy = 0, yerda = true, ikki = 1, olik = 0, bur = 0, tanga = 0, ket = 0, masofa = 0, vaqt = 0, xavf = 0, titra = 0;
  const FASL = [['#4a90e2', '#a8dcff', '#e8f6ff', '#4f9b45', '#7a5233'], ['#ff7e5f', '#ffb37a', '#ffe0a8', '#a8823a', '#6b4226'], ['#141a45', '#3b2a78', '#8a4fb0', '#2f7d73', '#3a3056']];
  const qosh = (h, o_ = {}) => qat.push({ h, ...o_ });
  const yarat = () => {
    const n = floor(oraliq(3, max(4, 7 - vaqt / 40))), h = qat.length ? max(0, qat.at(-1).h) : 0; for (let i = 0; i < n; i++) qosh(h, { t: i === 1 && random() < .5 ? 1 : 0 });
    const s = random(); if (vaqt < 3) return qosh(h);
    if (s < .3) { const k = random() < min(.7, vaqt / 60) ? 3 : 2; for (let i = 0; i < k; i++) qosh(-1, { t: i === 1 || k === 2 ? 2 : 0, x: i === k - 1 }); qosh(h); }
    else if (s < .62) { const k = random() < min(.6, vaqt / 70) ? 2 : 1; for (let i = 0; i < k; i++) qosh(h, { tikan: 1, x: i === k - 1, t: i ? 0 : 2 }); }
    else if (s < .84 && h < 2) { const u = floor(oraliq(3, 6)); for (let i = 0; i < u; i++) qosh(h + 1, { t: i && i < u - 1 ? 1 : 0, x: i === 0 }); qosh(0); }
    else { qosh(h, { tikan: 1 }); qosh(h); qosh(h, { t: 2 }); qosh(h, { tikan: 1, x: 1 }); }
  };
  const ust = (i) => { const q = qat[i - bosh]; return !q ? YER : q.h < 0 ? 9999 : YER - q.h * K; };
  for (let i = 0; i < 12; i++) qosh(0);
  const yiqil = () => { if (olik) return; olik = 1.15; titra = .3; z.sep(300, y - 28, 26, ['#ff9a3d', '#e07a1f', '#ffd34d']); o.ovoz('yiqil'); o.hodisa(-15, 'yiqildi'); xavf = 0; };
  let eng = 0;
  return {
    rang: () => FASL[floor(masofa / 260) % 3][1], boshqar: 'bos', ball: () => floor(max(eng, masofa)), olikmi: () => olik > 0,
    // O'zi o'ynaydi (muqova va namoyish uchun): to'siqqa yaqinlashsa sakraydi
    avto(m = 1) { if (olik) return; const bo = (300 + surish) / K; let d = 9e3; for (let a = floor(bo); a < bo + 5; a++) { const q = qat[a], p = qat[a - 1]; if (q && (q.tikan || q.h < 0 || (p && p.h >= 0 && q.h > p.h)) && a > bo - .4) { d = a * K - surish - 300; break; } } if (yerda ? d < tez * .12 + 26 && Math.random() < m : ikki && vy > 420 && d < 60) return [['d']]; },
    bos() { if (olik) return; if (yerda) { vy = -SAK; yerda = false; ikki = 1; o.ovoz('sakra'); } else if (ikki) { ikki = 0; vy = -SAK * .86; z.sep(300, y, 7, '#ffffff', .4); o.ovoz('sakra2'); } },
    yangila(dt) {
      vaqt += dt; z.yur(dt); titra = max(0, titra - dt);
      if (olik) { olik -= dt; if (olik <= 0) { olik = 0; eng = max(eng, masofa); y = YER - 260; vy = 0; yerda = false; ikki = 1; tez = max(470, tez * .82); for (const q of qat.slice(0, 14)) { q.h = max(q.h, 0); q.tikan = 0; } qat.slice(0, 14).forEach((q) => { q.h = 0; }); } return; }
      tez = min(880, tez + dt * 6.5); surish += tez * dt; masofa += tez * dt / K / 1.5; while (surish >= K) { surish -= K; qat.shift(); bosh++; } while (qat.length < 26) yarat();
      const px = 300, eski = y; vy += GR * dt; y += vy * dt; const i0 = bosh + floor((px - 22 + surish) / K), i1 = bosh + floor((px + 22 + surish) / K), u = min(ust(i0), ust(i1));
      if (y >= u) { if (eski <= u + 20) { y = u; if (vy > 700) z.sep(px, y, 4, '#ffffff', .3); vy = 0; yerda = true; ikki = 1; } else if (u < 9000) return yiqil(); } else if (y > u - 2 || y < u - 6) yerda = yerda && y > u - 6;
      if (y > H + 60) return yiqil();
      bur = yerda ? Math.round(bur / (PI / 2)) * (PI / 2) : bur + dt * 7.2;
      for (let i = i0; i <= i1; i++) {
        const q = qat[i - bosh]; if (!q) continue; const qx = (i - bosh) * K - surish + K / 2;
        if (q.tikan && abs(qx - px) < 40 && y > ust(i) - 40) return yiqil();
        if (q.t && y - 30 < YER - max(q.h, 0) * K - (q.t === 2 ? 130 : 20) + 36 && y > YER - max(q.h, 0) * K - (q.t === 2 ? 230 : 110)) { z.sep(qx, YER - max(q.h, 0) * K - (q.t === 2 ? 170 : 45), 8, '#ffd34d', .6); q.t = 0; tanga++; o.ovoz('tanga'); o.hodisa(1.7, ''); }
        if (q.x && qx < px) { q.x = 0; ket++; xavf++; o.hodisa(2.1 + min(2, xavf * .12), ''); if (ket % 8 === 0) { z.yoz(px + 90, y - 120, tanla(["ZO'R!", 'OLOV!', 'YANA!', 'QOYIL!']), '#ffd34d', 46); o.hodisa(4, 'zor'); } }
      }
    },
    chiz(x) {
      const f = floor(masofa / 260) % 3, [a, b, c, ot, tup] = FASL[f]; x.save(); if (titra) x.translate(oraliq(-9, 9), oraliq(-9, 9)); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(.6, b); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(-10, -10, W + 20, H + 20);
      x.fillStyle = f === 2 ? '#f4f0ff' : '#fff3c4'; x.fillRect(960, 90, 96, 96); if (f === 2) { x.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 40; i++) x.fillRect((i * 337) % W, (i * 91) % 330, 4, 4); }
      const j = surish + bosh * K; x.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 6; i++) { const X = ((i * 290 - j * .06) % 1740 + 1740) % 1740 - 200, Y = 80 + (i * 67) % 170; x.fillRect(X, Y, 170, 32); x.fillRect(X + 36, Y - 26, 90, 28); }
      for (const [k, h, al] of [[.14, 230, .22], [.28, 150, .34]]) { x.fillStyle = `rgba(20,30,60,${al})`; for (let i = -1; i < 24; i++) { const n = floor(j * k / 64) + i, H_ = h + ((n * 7919) % 5 + 5) % 5 * 32; x.fillRect(i * 64 - (j * k) % 64, YER - H_ + 120, 65, H_); } }
      for (let i = 0; i < 23; i++) { const q = qat[i], X = i * K - surish; if (!q) continue; if (q.h >= 0) { const Y = YER - q.h * K; x.fillStyle = tup; x.fillRect(X, Y, K + 1, H - Y + 10); x.fillStyle = 'rgba(0,0,0,.14)'; const n = bosh + i; for (let r = 0; r < 5; r++) for (let s = 0; s < 4; s++) if ((n * 31 + r * 17 + s * 7) % 3 === 0) x.fillRect(X + s * 16, Y + 24 + r * 32, 16, 16); x.fillStyle = ot; x.fillRect(X, Y, K + 1, 18); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(X, Y, K + 1, 5); for (let s = 0; s < 4; s++) if ((n + s) % 3) { x.fillStyle = ot; x.fillRect(X + s * 16, Y + 18, 16, 8); } }
        const Y0 = YER - max(q.h, 0) * K; if (q.h < 0) { x.fillStyle = '#ff5a2a'; x.fillRect(X, H - 44 + sin(vaqt * 4 + i) * 5, K + 1, 60); x.fillStyle = '#ffc14d'; x.fillRect(X, H - 44 + sin(vaqt * 4 + i) * 5, K + 1, 8); }
        if (q.tikan) { x.fillStyle = f === 2 ? '#d14fff' : '#2c3a2a'; for (let s = 0; s < 3; s++) { x.beginPath(); x.moveTo(X + 4 + s * 19, Y0); x.lineTo(X + 13 + s * 19, Y0 - 52 + (s % 2) * 12); x.lineTo(X + 22 + s * 19, Y0); x.fill(); } x.fillStyle = '#ff4f6d'; for (let s = 0; s < 3; s++) x.fillRect(X + 10 + s * 19, Y0 - 52 + (s % 2) * 12, 6, 9); }
        if (q.t) { const Y = Y0 - (q.t === 2 ? 170 : 45) + sin(vaqt * 5 + i) * 6, w = abs(cos(vaqt * 4 + i)) * 15 + 5; x.fillStyle = '#c98a12'; x.fillRect(X + 32 - w, Y - 17, w * 2, 34); x.fillStyle = '#ffd34d'; x.fillRect(X + 32 - w + 3, Y - 13, max(2, w * 2 - 6), 26); } }
      if (!olik) { x.save(); x.translate(300, y - 29); x.rotate(bur); const e = yerda ? 1 : 1.04; x.scale(2 - e, e); x.fillStyle = '#ff9a3d'; x.fillRect(-29, -29, 58, 58); x.fillStyle = '#e07a1f'; x.fillRect(-29, 13, 58, 16); x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(-29, -29, 58, 8); x.rotate(-bur); x.fillStyle = '#23160c'; x.fillRect(2, -12, 9, 16); x.fillRect(17, -12, 9, 16); x.fillStyle = '#fff'; x.fillRect(4, -10, 4, 5); x.fillRect(19, -10, 4, 5); x.fillStyle = '#23160c'; x.fillRect(5, 10, 18, yerda ? 4 : 9); x.restore(); }
      z.chiz(x); x.restore(); matn(x, `${floor(masofa)} m`, 36, 96, 52, '#fff', { s: 'rgba(0,0,0,.4)' }); x.fillStyle = '#ffd34d'; x.fillRect(38, 138, 26, 26); matn(x, String(tanga), 78, 152, 32, '#fff', { s: 'rgba(0,0,0,.4)' });
      if (olik) matn(x, 'YIQILDI', W / 2, 260, 84, '#fff', { t: 'center', s: 'rgba(0,0,0,.6)' }); else if (vaqt < 3.4) matn(x, "Bosing — sakraydi, yana bosing — ikki marta", W / 2, 240, 38, '#fff', { t: 'center', s: 'rgba(0,0,0,.5)' });
    },
  };
}

// ---------------------------------------------------------------- 2. Nishon
function robotRasm(yov) {
  return fon('robot' + yov, 220, 330, (x) => {
    const A = yov ? '#3a3d4d' : '#dfe6ee', B = yov ? '#262835' : '#b3c0cc', G = yov ? '#ff3b4e' : '#3dffa0'; x.lineJoin = 'round';
    x.fillStyle = B; x.beginPath(); x.roundRect(28, 130, 34, 120, 14); x.roundRect(158, 130, 34, 120, 14); x.fill(); x.fillStyle = A; x.beginPath(); x.roundRect(52, 118, 116, 150, 26); x.fill(); x.fillStyle = B; x.beginPath(); x.roundRect(70, 200, 80, 50, 12); x.fill(); x.fillRect(66, 262, 34, 68); x.fillRect(120, 262, 34, 68); x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.roundRect(60, 124, 100, 18, 9); x.fill();
    x.fillStyle = G; x.beginPath(); x.arc(110, 168, 13, 0, 7); x.fill(); x.fillStyle = A; x.beginPath(); x.roundRect(62, 26, 96, 84, 24); x.fill(); x.fillStyle = '#0b0d15'; x.beginPath(); x.roundRect(72, 46, 76, 34, 14); x.fill(); x.fillStyle = G; if (yov) { x.beginPath(); x.roundRect(80, 56, 60, 14, 7); x.fill(); } else { x.beginPath(); x.arc(92, 63, 8, 0, 7); x.arc(128, 63, 8, 0, 7); x.fill(); } x.fillStyle = B; x.fillRect(104, 6, 12, 22); x.fillStyle = G; x.beginPath(); x.arc(110, 8, 8, 0, 7); x.fill();
    if (yov) { x.fillStyle = '#14151d'; x.beginPath(); x.roundRect(84, 214, 128, 22, 6); x.fill(); x.fillRect(104, 232, 20, 34); x.fillStyle = '#ff7a3d'; x.fillRect(196, 218, 16, 8); }
  });
}
function nishon(o) {
  const z = zarralar(), QAT = [{ y: 392, k: .52, x: [190, 420, 640, 860, 1090] }, { y: 480, k: .78, x: [300, 640, 985] }, { y: 610, k: 1.16, x: [180, 1100] }]; let yov = [], keyin = .8, jon = 100, olik = 0, oq = 12, qayta = 0, urdi = 0, ket = 0, ketT = 0, vaqt = 0, nx = W / 2, ny = H / 2, tepki = 0, chaqna = 0, qizil = 0, titra = 0, eng = 0;
  const YASHIK = ['#8a5a34', '#3f6f7d', '#a8433a'];
  const sahna = fon('nishon', W, H, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, '#2a1c4e'); g.addColorStop(.5, '#c2496b'); g.addColorStop(1, '#ffb26b'); x.fillStyle = g; x.fillRect(0, 0, W, 400); x.fillStyle = '#ffe9b0'; x.beginPath(); x.arc(900, 270, 62, 0, 7); x.fill();
    for (let i = 0; i < 15; i++) { const h = 60 + (i * 73) % 130; x.fillStyle = i % 2 ? '#4a2a5e' : '#5b3468'; x.fillRect(i * 88 - 20, 340 - h, 78, h + 40); x.fillStyle = '#ffd28a'; for (let k = 0; k < 5; k++) x.fillRect(i * 88 + (k % 2) * 34, 352 - h + k * 22, 12, 9); }
    const y = x.createLinearGradient(0, 340, 0, H); y.addColorStop(0, '#9a6a55'); y.addColorStop(1, '#4b3340'); x.fillStyle = y; x.fillRect(0, 340, W, 380); x.strokeStyle = 'rgba(255,210,160,.13)'; x.lineWidth = 3; for (let i = -12; i < 13; i++) { x.beginPath(); x.moveTo(W / 2 + i * 60, 340); x.lineTo(W / 2 + i * 300, H); x.stroke(); } for (const k of [360, 392, 440, 512, 620]) { x.beginPath(); x.moveTo(0, k); x.lineTo(W, k); x.stroke(); }
    const kont = (a, b, w, h, c, d) => { x.fillStyle = c; x.fillRect(a, b, w, h); x.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < w; i += 16) x.fillRect(a + i, b, 7, h); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(a, b, w, 7); x.fillStyle = d; x.font = `900 ${h * .34}px "Segoe UI",Arial`; x.textAlign = 'center'; x.fillText('SAMO', a + w / 2, b + h * .62); }; kont(-60, 190, 210, 190, '#2f6f86', 'rgba(255,255,255,.35)'); kont(1125, 170, 220, 210, '#a63d35', 'rgba(255,255,255,.35)'); kont(500, 262, 190, 92, '#c08a2e', 'rgba(0,0,0,.25)');
  });
  const chiq = () => { const bosh = QAT.flatMap((q, i) => q.x.map((x) => ({ i, x }))).filter((p) => !yov.some((e) => e.i === p.i && e.x === p.x)); if (!bosh.length) return; const p = tanla(bosh), d = vaqt > 9 && random() < .16; yov.push({ ...p, t: 0, dost: d, u: d ? 1.5 : max(1.05, oraliq(1.7, 2.4) - vaqt * .006), tush: 0 }); };
  const chegara = (e) => { const q = QAT[e.i], h = 330 * q.k, k = e.tush ? 1 - e.tush : min(1, e.t / .16); return { x: e.x, y: q.y - h * .8 * k + (e.tush ? e.tush * 90 : 0), k: q.k, h }; };
  const ot = () => {
    if (olik || qayta) return; if (!oq) { qayta = .8; o.ovoz('qayta'); return; } oq--; tepki = 1; chaqna = .07; o.ovoz('ot'); if (!oq) { qayta = .85; o.ovoz('qayta'); }
    const y = o.yordam * 16; for (const e of [...yov].sort((a, b) => b.i - a.i)) { if (e.tush) continue; const r = chegara(e), dx = abs(nx - r.x), boshY = r.y + 66 * r.k, tan = r.y + 195 * r.k; const bosh = Math.hypot(nx - r.x, ny - boshY) < 52 * r.k + y, tana = dx < 66 * r.k + y && abs(ny - tan) < 82 * r.k + y && ny < QAT[e.i].y - 40 * r.k + 14; if (!bosh && !tana) continue;
      e.tush = .01; z.sep(nx, ny, 14, e.dost ? '#3dffa0' : ['#ff7a3d', '#ffd34d', '#8f93a8'], .8); if (e.dost) { o.hodisa(-9, 'dost'); z.yoz(r.x, r.y - 20, "Do'st edi!", '#ff8a8a', 40); ket = 0; o.ovoz('xato'); return; }
      urdi++; ket = ketT > 0 ? ket + 1 : 1; ketT = 2.2; o.ovoz(bosh ? 'bosh' : 'tegdi'); o.hodisa((bosh ? 5.2 : 3.4) + min(2.5, ket * .35), ket === 4 ? 'zor' : ''); z.yoz(r.x, r.y - 14, bosh ? 'BOSHIGA!' : ket > 2 ? `${ket}× ketma-ket` : '+1', bosh ? '#ffd34d' : '#fff', bosh ? 44 : 34); return; }
    o.hodisa(-.8, ''); ket = 0;
  };
  return {
    rang: () => '#ff9a6b', boshqar: 'nishon', ball: () => max(eng, urdi), olikmi: () => olik > 0,
    avto(m = 1) { if (olik || qayta || Math.random() > .05 * (1 + m)) return; const e = yov.find((e) => !e.dost && !e.tush && e.t > .3); if (!e) return; const r = chegara(e); return [['d', Math.round(r.x + (Math.random() - .5) * 60 * r.k), Math.round(r.y + 100 * r.k)]]; },
    kochir(a, b) { nx = a; ny = b; }, bos(a, b) { if (a !== undefined) { nx = a; ny = b; } ot(); }, tugma(k) { if (k === 'KeyR' && !qayta && oq < 12) { qayta = .8; o.ovoz('qayta'); } },
    yangila(dt) {
      vaqt += dt; z.yur(dt); tepki = max(0, tepki - dt * 7); chaqna = max(0, chaqna - dt); qizil = max(0, qizil - dt * 1.6); titra = max(0, titra - dt); ketT -= dt; if (qayta) { qayta -= dt; if (qayta <= 0) { qayta = 0; oq = 12; } }
      if (olik) { olik -= dt; if (olik <= 0) { olik = 0; jon = 100; yov = []; eng = max(eng, urdi); urdi = 0; } return; }
      keyin -= dt; if (keyin <= 0) { chiq(); if (vaqt > 25 && random() < .3) chiq(); keyin = max(.55, 1.35 - vaqt * .008) * oraliq(.8, 1.2); } jon = min(100, jon + dt * 2.5);
      for (let i = yov.length - 1; i >= 0; i--) { const e = yov[i]; if (e.tush) { e.tush += dt * 4; if (e.tush >= 1) yov.splice(i, 1); continue; } e.t += dt; if (e.t > e.u) { if (!e.dost) { jon -= 24; qizil = 1; titra = .2; o.ovoz('zarba'); o.hodisa(-5, ''); if (jon <= 0) { olik = 1.4; o.hodisa(-9, 'yiqildi'); ket = 0; } } e.tush = .01; } }
    },
    chiz(x) {
      x.save(); if (titra) x.translate(oraliq(-8, 8), oraliq(-8, 8)); x.drawImage(sahna, 0, 0);
      QAT.forEach((q, i) => { for (const e of yov) if (e.i === i) { const r = chegara(e), im = robotRasm(!e.dost); x.save(); x.beginPath(); x.rect(0, 0, W, q.y - 20 * q.k); x.clip(); x.globalAlpha = e.tush ? 1 - e.tush : 1; x.drawImage(im, r.x - 110 * r.k, r.y, 220 * r.k, 330 * r.k); x.restore(); if (!e.tush && !e.dost && e.t > e.u - .55) { const s = (e.t - e.u + .55) / .55; x.strokeStyle = '#ff3b4e'; x.lineWidth = 5; x.beginPath(); x.arc(r.x, r.y + 60 * r.k, 74 * r.k * (1.6 - s * .6), -PI / 2, -PI / 2 + s * PI * 2); x.stroke(); } }
        q.x.forEach((X, j) => { const w = 170 * q.k, h = 98 * q.k, Y = q.y - h * .72; x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(X, Y + h, w * .62, h * .16, 0, 0, 7); x.fill(); x.fillStyle = YASHIK[(i + j) % 3]; x.fillRect(X - w / 2, Y, w, h); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 6 * q.k; x.strokeRect(X - w / 2 + 4, Y + 4, w - 8, h - 8); x.beginPath(); x.moveTo(X - w / 2 + 6, Y + 6); x.lineTo(X + w / 2 - 6, Y + h - 6); x.stroke(); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(X - w / 2, Y, w, 6 * q.k); }); });
      z.chiz(x);
      // Qurol
      const gx = 880 + (nx - W / 2) * .22, gy = 640 + (ny - H / 2) * .1 + tepki * 26 + (qayta ? sin((1 - qayta / .85) * PI) * 120 : 0); x.save(); x.translate(gx, gy); x.rotate(-.42 + (nx - W / 2) * -.00012 - tepki * .07); x.fillStyle = '#1b1d28'; x.beginPath(); x.roundRect(-40, -34, 330, 66, 14); x.fill(); x.fillStyle = '#2c3040'; x.beginPath(); x.roundRect(-150, -20, 130, 30, 8); x.fill(); x.fillStyle = '#c6ff4a'; x.fillRect(20, -22, 130, 6); x.fillStyle = '#12131b'; x.beginPath(); x.roundRect(60, 20, 56, 120, 12); x.fill(); x.fillStyle = '#3a3f54'; x.beginPath(); x.roundRect(0, -58, 120, 26, 10); x.fill(); if (chaqna) { x.fillStyle = '#fff3c4'; x.beginPath(); for (let i = 0; i < 12; i++) { const r = i % 2 ? 26 : 74; x.lineTo(-170 + cos(i * PI / 6) * r, -5 + sin(i * PI / 6) * r); } x.fill(); } x.restore();
      if (qizil) { const g = x.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 760); g.addColorStop(0, 'rgba(255,0,30,0)'); g.addColorStop(1, `rgba(255,0,30,${qizil * .75})`); x.fillStyle = g; x.fillRect(0, 0, W, H); }
      const r = 20 + tepki * 16; x.strokeStyle = '#eaffd0'; x.lineWidth = 4; x.beginPath(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { x.moveTo(nx + a * r, ny + b * r); x.lineTo(nx + a * (r + 18), ny + b * (r + 18)); } x.stroke(); x.fillStyle = '#ff3b4e'; x.fillRect(nx - 2.5, ny - 2.5, 5, 5); x.restore();
      x.fillStyle = 'rgba(8,8,16,.55)'; x.beginPath(); x.roundRect(30, 74, 250, 74, 14); x.roundRect(W - 216, H - 96, 186, 66, 14); x.fill(); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(48, 122, 214, 12); x.fillStyle = jon > 40 ? '#c6ff4a' : '#ff4f6d'; x.fillRect(48, 122, 2.14 * max(0, jon), 12); matn(x, `${urdi} ta robot`, 48, 98, 28, '#fff'); matn(x, qayta ? 'qayta...' : `${oq} / 12`, W - 123, H - 62, 34, oq > 3 ? '#fff' : '#ff8a8a', { t: 'center' });
      if (olik) { x.fillStyle = 'rgba(10,4,12,.6)'; x.fillRect(0, 0, W, H); matn(x, "O'YIN TUGADI", W / 2, 330, 78, '#ff5a6b', { t: 'center' }); matn(x, 'qayta boshlanyapti', W / 2, 400, 32, '#fff', { t: 'center', q: 600 }); } else if (vaqt < 3.2) matn(x, "Qizil robotni bosing. Yashili — do'st", W / 2, 200, 40, '#fff', { t: 'center', s: 'rgba(0,0,0,.6)' });
    },
  };
}

// ---------------------------------------------------------------- 3. Tungi poyga
function mashina(c) {
  return fon('car' + c, 300, 210, (x) => {
    x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.ellipse(150, 192, 142, 15, 0, 0, 7); x.fill(); x.fillStyle = '#0a0a10'; x.beginPath(); x.roundRect(18, 128, 50, 66, 10); x.roundRect(232, 128, 50, 66, 10); x.fill();
    x.fillStyle = c; x.beginPath(); x.moveTo(14, 162); x.lineTo(20, 98); x.quadraticCurveTo(28, 82, 62, 78); x.lineTo(92, 30); x.quadraticCurveTo(150, 18, 208, 30); x.lineTo(238, 78); x.quadraticCurveTo(272, 82, 280, 98); x.lineTo(286, 162); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.moveTo(62, 78); x.lineTo(238, 78); x.lineTo(258, 88); x.lineTo(42, 88); x.fill(); x.fillStyle = '#0d1226'; x.beginPath(); x.moveTo(78, 74); x.lineTo(100, 38); x.quadraticCurveTo(150, 28, 200, 38); x.lineTo(222, 74); x.fill(); x.fillStyle = 'rgba(150,200,255,.25)'; x.beginPath(); x.moveTo(88, 72); x.lineTo(108, 40); x.lineTo(136, 36); x.lineTo(118, 72); x.fill();
    x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.roundRect(28, 132, 244, 40, 10); x.fill(); x.fillStyle = '#ff2a3f'; x.beginPath(); x.roundRect(26, 100, 74, 17, 8); x.roundRect(200, 100, 74, 17, 8); x.fill(); x.fillStyle = '#ffb0b8'; x.fillRect(36, 105, 54, 4); x.fillRect(210, 105, 54, 4); x.fillStyle = '#e8eaf2'; x.beginPath(); x.roundRect(112, 122, 76, 22, 4); x.fill(); x.fillStyle = '#20222c'; x.font = '800 17px "Segoe UI",Arial'; x.textAlign = 'center'; x.fillText('01 777', 150, 139); x.fillStyle = '#8a8fa0'; x.beginPath(); x.arc(74, 168, 8, 0, 7); x.arc(226, 168, 8, 0, 7); x.fill();
  });
}
function poyga(o) {
  const S = 200, YOL = 2000, KO = 130, N = 1600, CAM = 1000, DEP = .84, z = zarralar(), seg = []; let joy = 0, x0 = 0, tez = 0, ket = 0, zarba = 0, vaqt = 0, nitro = 0, qiy = 0, jami = 0, keyinN = 3000, osmon = 0, titra = 0, nit = null, eng = 0;
  { let y = 0; const q = (n, b, h) => { const y0 = y; for (let i = 0; i < n; i++) { const t = i / n, e = sin(t * PI); y = y0 + h * (1 - cos(t * PI)) / 2; seg.push({ b: b * e, y }); } }; while (seg.length < N - 120) q(floor(oraliq(40, 110)), tanla([0, 0, 2.6, -2.6, 4.4, -4.4, 1.5, -1.5]), oraliq(-1500, 1500) - y * .5); const y1 = y; while (seg.length < N) { const t = 1 - (N - seg.length) / 120; seg.push({ b: 0, y: y1 * (1 + cos(t * PI)) / 2 }); } seg.forEach((s, i) => { s.d = i % 14 === 0 ? [i % 28 ? 'chiroq' : 'chiroqO'] : i % 9 === 4 ? [random() < .5 ? 'palma' : 'bino' + floor(random() * 3), random() < .5 ? -1 : 1] : null; }); }
  const RANG = ['#e8203a', '#2a6be8', '#f0b429', '#e9ebf2', '#2fae66', '#8b4dff'], mosh = [...Array(26)].map((_, i) => ({ z: 6000 + i * N * S / 26 + random() * 4000, x: tanla([-.62, 0, .62]), v: oraliq(3600, 5600), c: tanla(RANG) })), MAX = 13200;
  const bez = { chiroq: () => fon('chiroq', 160, 420, (x) => { x.strokeStyle = '#3b3f57'; x.lineWidth = 9; x.beginPath(); x.moveTo(30, 420); x.lineTo(30, 60); x.quadraticCurveTo(30, 22, 80, 22); x.lineTo(130, 22); x.stroke(); const g = x.createRadialGradient(126, 30, 2, 126, 30, 34); g.addColorStop(0, '#fff'); g.addColorStop(.3, '#4ff5e0'); g.addColorStop(1, 'rgba(79,245,224,0)'); x.fillStyle = g; x.fillRect(86, 0, 74, 70); }), palma: () => fon('palma', 260, 420, (x) => { x.strokeStyle = '#2b1f3f'; x.lineWidth = 20; x.beginPath(); x.moveTo(130, 420); x.quadraticCurveTo(112, 260, 140, 130); x.stroke(); x.lineWidth = 17; x.strokeStyle = '#1f7a68'; for (let i = 0; i < 8; i++) { const a = -PI + i * PI / 7; x.beginPath(); x.moveTo(140, 130); x.quadraticCurveTo(140 + cos(a) * 70, 130 + sin(a) * 90 - 26, 140 + cos(a) * 124, 130 + sin(a) * 50 + 34); x.stroke(); } x.strokeStyle = '#ff4fa3'; x.lineWidth = 3; x.beginPath(); x.moveTo(124, 420); x.quadraticCurveTo(106, 260, 134, 130); x.stroke(); }) };
  for (let k = 0; k < 3; k++) bez['bino' + k] = () => fon('bino' + k, 300, 620, (x) => { x.fillStyle = ['#171433', '#1c1030', '#101c36'][k]; x.fillRect(20, 40, 260, 580); x.strokeStyle = ['#ff4fa3', '#4ff5e0', '#ffb13d'][k]; x.lineWidth = 7; x.strokeRect(20, 40, 260, 590); for (let j = 0; j < 15; j++) for (let i = 0; i < 6; i++) if ((i * 7 + j * 13 + k * 5) % 5 < 3) { x.fillStyle = ['#ffd28a', '#8fd0ff', '#ff9ad0'][(i + j + k) % 3]; x.fillRect(44 + i * 37, 70 + j * 36, 22, 18); } x.save(); x.translate(150, 200); x.fillStyle = '#0b0a18'; x.fillRect(-90, -40, 180, 76); matn(x, ['PLOV', 'EFIR', 'CHOY'][k], 0, 0, 52, ['#ff4fa3', '#4ff5e0', '#ffd34d'][k], { t: 'center' }); x.restore(); });
  bez.chiroqO = bez.chiroq;
  const orqa = fon('poygaFon', 2560, 460, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#090a24'); g.addColorStop(.55, '#3a1a6b'); g.addColorStop(1, '#ff4f8b'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (let i = 0; i < 160; i++) x.fillRect((i * 619) % w, (i * 137) % 240, 3, 3); for (const X of [820, 2100]) { const q = x.createLinearGradient(0, 190, 0, 420); q.addColorStop(0, '#ffe27a'); q.addColorStop(1, '#ff3d8f'); x.fillStyle = q; x.beginPath(); x.arc(X, 310, 112, 0, 7); x.fill(); x.fillStyle = '#7a2a7d'; for (let i = 0; i < 6; i++) x.fillRect(X - 115, 320 + i * 17, 230, 3 + i * 1.6); } for (let i = 0; i < 74; i++) { const W_ = 40 + (i * 37) % 46, H_ = 60 + (i * i * 17) % 190; x.fillStyle = i % 3 ? '#160f35' : '#1f1244'; x.fillRect(i * 36, h - H_, W_, H_); x.fillStyle = ['#ffd28a', '#4ff5e0', '#ff7ab8'][i % 3]; for (let k = 0; k < 9; k++) if ((i * k) % 4 < 2) x.fillRect(i * 36 + 6 + (k % 3) * 13, h - H_ + 12 + floor(k / 3) * 22, 6, 8); } });
  const yolda = (p) => seg[floor(p / S) % N];
  return {
    rang: () => '#c04bff', boshqar: 'rul', ball: () => max(eng, ket), olikmi: () => zarba > 0,
    avto(m = 1) { const xavf = (x) => mosh.some((q) => { const f = ((q.z - joy) % (N * S) + N * S) % (N * S); return f < 9000 * m + 1500 && abs(q.x - x) < .5; }), l = [-.62, 0, .62].filter((x) => !xavf(x)).sort((a, b) => abs(a - x0) - abs(b - x0))[0] ?? x0; return [['k', l < x0 - .05 ? 1 : l > x0 + .05 ? 2 : 0]]; },
    yangila(dt) {
      vaqt += dt; z.yur(dt); titra = max(0, titra - dt); const k = o.kir, s = yolda(joy), ch = (k.chap ? -1 : 0) + (k.ong ? 1 : 0); nitro = max(0, nitro - dt); const M = MAX * (nitro ? 1.28 : 1) * (abs(x0) > 1.05 ? .42 : 1); tez += (M - tez) * dt * (tez > M ? 2.4 : .55); if (zarba) zarba = max(0, zarba - dt);
      const p = tez / MAX; x0 += ch * dt * 1.75 * (.35 + p * .65) - s.b * p * p * dt * .118; x0 = clamp(x0, -1.7, 1.7); qiy += (ch - qiy) * min(1, dt * 9); const oldin = joy; joy = (joy + tez * dt) % (N * S); jami += tez * dt; osmon += s.b * p * dt * 26;
      for (const m of mosh) { if (m.kut && (m.kut -= dt) <= 0) { m.kut = 0; m.v = 4600; } const f0 = ((m.z - oldin) % (N * S) + N * S) % (N * S); m.z = (m.z + m.v * dt) % (N * S); const f = ((m.z - joy) % (N * S) + N * S) % (N * S), dx = abs(m.x - x0); if (f0 < 2600 && f > N * S - 2600 && !zarba) { ket++; const y = dx < .52; o.hodisa((y ? 5 : 2.6) + min(3, ket * .13), ''); if (y) { z.yoz(W / 2 + (m.x > x0 ? 210 : -210), 430, "BIR QADAMDA!", '#4ff5e0', 38); o.ovoz('yel'); } if (ket % 10 === 0) { z.yoz(W / 2, 300, `${ket} ta quvildi!`, '#ffd34d', 52); o.hodisa(4, 'zor'); } }
        if (f > 500 && f < 1300 && dx < .43 && !zarba) { zarba = 1.1; tez *= .22; titra = .4; m.v = 7000; m.kut = 1.5; eng = max(eng, ket); ket = 0; o.ovoz('zarba'); o.hodisa(-15, 'yiqildi'); z.sep(W / 2, 560, 26, ['#ffd34d', '#ff7a3d', '#fff']); } }
      if (jami > keyinN) { keyinN = jami + oraliq(60000, 110000); nit = { z: (joy + 40000) % (N * S), x: tanla([-.6, 0, .6]) }; }
      if (nit) { const f = ((nit.z - joy) % (N * S) + N * S) % (N * S); if (f < 1400 && abs(nit.x - x0) < .36) { nitro = 2.6; nit = null; o.ovoz('nitro'); o.hodisa(5, ''); z.yoz(W / 2, 330, 'NITRO!', '#4ff5e0', 60); } else if (f > N * S - 4000) nit = null; }
      if (abs(x0) > 1.05 && tez > 4000) { titra = .06; if (random() < dt * 2) o.hodisa(-1.2, ''); }
    },
    chiz(x) {
      x.save(); if (titra) x.translate(oraliq(-7, 7) * min(1, titra * 6), oraliq(-7, 7) * min(1, titra * 6)); const b0 = floor(joy / S), q = (joy % S) / S, s0 = seg[b0 % N], y0 = s0.y + (seg[(b0 + 1) % N].y - s0.y) * q + CAM, uf = 330 + clamp((seg[(b0 + 12) % N].y - s0.y) * -.02, -60, 60);
      x.drawImage(orqa, ((osmon % 1280) + 1280) % 1280, 0, 1280, 460, 0, uf - 380, W, 460); x.fillStyle = '#0c0820'; x.fillRect(0, uf + 60, W, H); let cx = 0, dx = -(s0.b * q), maxY = H; const P = [];
      for (let n = 0; n < KO; n++) { const s = seg[(b0 + n) % N], Z = (n * S - joy % S) + 0.001 + S * .4, k = DEP / Z; const X = W / 2 + k * (cx - x0 * YOL) * W / 2, Y = H / 2 - 30 - k * (s.y - y0) * H / 2 * 1.15, w = k * YOL * W / 2; P.push({ X, Y, w, s, n: b0 + n, k, clip: maxY }); cx += dx; dx += s.b; if (n) { const a = P[n - 1], b = P[n]; if (b.Y < maxY && b.Y < a.Y) { const t = floor((b0 + n) / 3) % 2; x.fillStyle = t ? '#140c30' : '#180f3a'; x.fillRect(0, b.Y, W, a.Y - b.Y + 1.5); const T = (e, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(a.X - a.w * e[0], a.Y + 1); x.lineTo(a.X - a.w * e[1], a.Y + 1); x.lineTo(b.X - b.w * e[1], b.Y); x.lineTo(b.X - b.w * e[0], b.Y); x.fill(); }; T([1.1, -1.1], t ? '#ff3d9a' : '#4ff5e0'); T([1.03, -1.03], t ? '#25233f' : '#2a2847'); if (t) { T([.345, .32], '#d9d4ff'); T([-.32, -.345], '#d9d4ff'); } maxY = b.Y; } } }
      const rasm = (im, X, Y, w, h, cl) => { if (w < 2 || Y - h > cl) return; const ko = max(0, Y - cl); if (ko >= h) return; const ulush = (h - ko) / h; x.drawImage(im, 0, 0, im.width, im.height * ulush, X, Y - h, w, h * ulush); };
      for (let n = KO - 2; n > 0; n--) { const p = P[n], s = p.s; if (s.d) { const im = bez[s.d[0]](), kat = s.d[0].startsWith('bino') ? 1.5 : .72, w = p.w * kat * (im.width / 300), h = w * im.height / im.width; if (s.d[0].startsWith('chiroq')) { const l = s.d[0] === 'chiroq'; if (l) rasm(im, p.X - p.w * 1.32, p.Y, w, h, p.clip); else { x.save(); x.translate(p.X + p.w * 1.32, 0); x.scale(-1, 1); rasm(im, 0, p.Y, w, h, p.clip); x.restore(); } } else rasm(im, s.d[1] < 0 ? p.X - p.w * 1.55 - w : p.X + p.w * 1.55, p.Y, w, h, p.clip); }
        for (const m of mosh) if (floor(m.z / S) % N === p.n % N) { const w = p.w * .46; rasm(mashina(m.c), p.X + m.x * p.w - w / 2, p.Y, w, w * .7, p.clip); } if (nit && floor(nit.z / S) % N === p.n % N) { const w = p.w * .3; x.fillStyle = `rgba(79,245,224,${.6 + .4 * sin(vaqt * 12)})`; x.beginPath(); const X = p.X + nit.x * p.w, Y = p.Y - w * .5; if (Y < p.clip) { x.moveTo(X - w * .2, Y - w * .5); x.lineTo(X + w * .3, Y - w * .5); x.lineTo(X + w * .05, Y - w * .05); x.lineTo(X + w * .3, Y - w * .05); x.lineTo(X - w * .2, Y + w * .5); x.lineTo(X - w * .02, Y + w * .06); x.lineTo(X - w * .3, Y + w * .06); x.fill(); } } }
      const p = tez / MAX; if (p > .75) { x.strokeStyle = `rgba(255,255,255,${(p - .75) * .9})`; x.lineWidth = 3; for (let i = 0; i < 16; i++) { const a = random() * 7, r = oraliq(420, 620); x.beginPath(); x.moveTo(W / 2 + cos(a) * r, 380 + sin(a) * r * .7); x.lineTo(W / 2 + cos(a) * (r + 150), 380 + sin(a) * (r + 150) * .7); x.stroke(); } }
      x.save(); x.translate(W / 2 + qiy * 34, 700 + sin(vaqt * 38) * p * 1.6); x.rotate(qiy * .055 + (zarba ? sin(zarba * 26) * .16 * zarba : 0)); if (nitro) { x.fillStyle = '#4ff5e0'; for (const k of [-74, 74]) { x.beginPath(); x.moveTo(k - 13, -22); x.lineTo(k + 13, -22); x.lineTo(k + oraliq(-5, 5), oraliq(20, 62)); x.fill(); } } x.drawImage(mashina('#c6ff4a'), -165, -222, 330, 231); x.restore(); z.chiz(x); x.restore();
      const kmh = floor(tez / MAX * 262); x.fillStyle = 'rgba(8,6,22,.6)'; x.beginPath(); x.roundRect(W - 252, H - 128, 222, 98, 16); x.fill(); matn(x, String(kmh), W - 118, H - 82, 66, '#fff', { t: 'right' }); matn(x, 'km/s', W - 104, H - 68, 26, '#4ff5e0'); x.fillStyle = 'rgba(8,6,22,.6)'; x.beginPath(); x.roundRect(30, 72, 226, 50, 14); x.fill(); matn(x, `${ket} ta quvildi`, 48, 97, 30, '#fff'); if (vaqt < 3.4) matn(x, "Chapga va o'ngga buring", W / 2, 210, 42, '#fff', { t: 'center', s: 'rgba(0,0,0,.6)' });
    },
  };
}
export const OYIN1 = { kub, nishon, poyga };

// ---------------------------------------------------------------- Yuz kamerasi: daraja oshgani sari tiniqroq
export const YUZ = { w: [0, 230, 270, 310], h: [0, 172, 176, 196] };
export const yuzJoy = (d, j) => { const k = j?.k || 1, w = YUZ.w[d] * k, h = YUZ.h[d] * k; return { w, h, X: clamp((j?.x ?? .115) * W - w / 2, 6, W - w - 6), Y: clamp((j?.y ?? .845) * H - h / 2, 6, H - h - 6) }; };
// Kiyim va soch rangi: 0 — strimerning o'zi, qolganlari mehmon va raqiblar uchun (h.tus)
const TUS = [['#5b3fd0', '#4a31b0', '#2a1b14'], ['#d0563f', '#b04431', '#15100e'], ['#2f9e6e', '#237e57', '#5a3a22'], ['#d09a2f', '#a87a1f', '#3a2418'], ['#3f7fd0', '#3163a8', '#1c1c22'], ['#c9ccd6', '#9a9eac', '#7a4a2a']];
export const tusi = (nom) => 1 + [...nom].reduce((a, c) => a + c.charCodeAt(0), 0) % 5;
export function yuz(x, d, t, h, joy) {
  if (!d) return; const { w, h: q, X, Y } = yuzJoy(d, joy), T = TUS[h.tus || 0]; x.save(); x.beginPath(); x.roundRect(X, Y, w, q, d > 1 ? 18 : 6); x.clip();
  const g = x.createLinearGradient(X, Y, X + w, Y + q), b = h.bezak; g.addColorStop(0, b ? '#3d1f86' : '#2b2833'); g.addColorStop(1, b ? '#a02468' : '#1b1922'); x.fillStyle = g; x.fillRect(X, Y, w, q); if (b > 1) { x.fillStyle = '#ffb3da'; x.fillRect(X + w * .62, Y + q * .13, w * .28, q * .034); x.fillStyle = '#ff5fae'; x.fillRect(X + w * .66, Y + q * .21, w * .2, q * .034); }
  const k = q / 176, hay = h.kayf, sak = hay === 1 ? abs(sin(t * 9)) * 7 : 0, cx = X + w * .46 + sin(t * 1.3) * 4, cy = Y + q * .5 - sak + (hay === -1 ? 6 : 0) + sin(t * 2) * 1.5; x.translate(cx, cy); x.scale(k, k); x.rotate(sin(t * 1.1) * .03 + (hay === -1 ? .06 : 0));
  x.fillStyle = T[0]; x.beginPath(); x.moveTo(-84, 120); x.quadraticCurveTo(-78, 54, -26, 48); x.lineTo(26, 48); x.quadraticCurveTo(78, 54, 84, 120); x.fill(); x.fillStyle = T[1]; x.beginPath(); x.ellipse(0, 52, 34, 14, 0, 0, 7); x.fill(); x.fillStyle = '#d99a6c'; x.fillRect(-13, 28, 26, 24); x.fillStyle = '#eab084'; x.beginPath(); x.roundRect(-36, -42, 72, 84, 32); x.fill(); x.fillStyle = T[2]; x.beginPath(); x.moveTo(-40, -8); x.quadraticCurveTo(-46, -62, 0, -62); x.quadraticCurveTo(46, -62, 40, -8); x.quadraticCurveTo(30, -34, 4, -30); x.quadraticCurveTo(-22, -26, -40, -8); x.fill();
  const yum = t % 3.7 < .12, ko = hay === -1 ? 7 : 5; x.fillStyle = '#1b120d'; for (const s of [-15, 15]) { if (yum) x.fillRect(s - 6, -4, 12, 3); else { x.beginPath(); x.ellipse(s, -2, ko * .85, ko, 0, 0, 7); x.fill(); } } if (!yum) { x.fillStyle = '#fff'; for (const s of [-13, 17]) x.fillRect(s, -5, 3, 3); } x.strokeStyle = T[2]; x.lineWidth = 4; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 8, -16 - (hay === -1 ? 5 : 0)); x.lineTo(s * 23, -17 + (hay === 1 ? 2 : -3)); x.stroke(); }
  x.fillStyle = '#6b2018'; x.beginPath(); if (hay === -1) x.ellipse(0, 22, 8, 10, 0, 0, 7); else if (h.gap) x.ellipse(0, 20, 9, 3 + abs(sin(t * 17)) * 7, 0, 0, 7); else if (hay === 1) { x.arc(0, 15, 14, 0, PI); } else x.roundRect(-9, 19, 18, 4, 2); x.fill();
  const n = ['#2b2c34', '#1f2028', '#23242d', '#f0f0f6'][h.quloqchin]; if (h.quloqchin) { x.strokeStyle = n; x.lineWidth = 8; x.beginPath(); x.arc(0, -18, 46, PI * 1.02, PI * 1.98); x.stroke(); x.fillStyle = n; x.beginPath(); x.roundRect(-55, -24, 19, 40, 9); x.roundRect(36, -24, 19, 40, 9); x.fill(); if (h.quloqchin > 1) { x.fillStyle = `hsl(${(t * 70) % 360} 95% 62%)`; x.fillRect(-52, -10, 5, 14); x.fillRect(47, -10, 5, 14); } } else { x.fillStyle = '#fff'; x.fillRect(-39, 2, 5, 12); x.fillRect(34, 2, 5, 12); } x.restore();
  x.save(); x.beginPath(); x.roundRect(X, Y, w, q, d > 1 ? 18 : 6); x.clip(); const qor = [.5, .2, .06, 0][h.chiroq]; if (qor) { x.fillStyle = `rgba(6,5,16,${qor})`; x.fillRect(X, Y, w, q); } if (d === 1) { x.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 70; i++) x.fillRect(X + Math.random() * w, Y + Math.random() * q, 5, 3); } x.restore(); x.strokeStyle = d === 3 ? `hsl(${(t * 50) % 360} 90% 65%)` : d === 2 ? '#c6ff4a' : 'rgba(255,255,255,.35)'; x.lineWidth = d === 1 ? 3 : 5; x.beginPath(); x.roundRect(X, Y, w, q, d > 1 ? 18 : 6); x.stroke();
}

// ---------------------------------------------------------------- Dastur belgilari (o'zimiz chizgan)
export function belgiChiz(x, nom, X, Y, s) {
  x.save(); x.translate(X, Y); x.scale(s / 100, s / 100); const r = (a, b, w, h, q, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, q); x.fill(); };
  if (nom === 'youtube') { r(4, 4, 92, 92, 24, '#fff'); r(16, 27, 68, 47, 15, '#ff1f3d'); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(42, 38); x.lineTo(62, 50.5); x.lineTo(42, 63); x.fill(); }
  else if (nom === 'steam') { const g = x.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, '#1b3a63'); g.addColorStop(1, '#0c1626'); r(4, 4, 92, 92, 24, g); x.strokeStyle = '#d9ecff'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(33, 65); x.lineTo(62, 38); x.stroke(); x.fillStyle = '#0c1626'; x.lineWidth = 6; x.beginPath(); x.arc(64, 36, 14, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.arc(32, 66, 10, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#7fd0ff'; x.beginPath(); x.arc(64, 36, 6, 0, 7); x.fill(); }
  else if (nom === 'studio') { const g = x.createLinearGradient(0, 0, 100, 100); g.addColorStop(0, '#a77bff'); g.addColorStop(1, '#4a1fc0'); r(4, 4, 92, 92, 24, g); r(21, 46, 58, 33, 6, '#fff'); x.save(); x.translate(21, 44); x.rotate(-.22); r(0, -15, 58, 14, 4, '#fff'); x.fillStyle = '#4a1fc0'; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(6 + i * 19, -15); x.lineTo(15 + i * 19, -15); x.lineTo(9 + i * 19, -1); x.lineTo(i * 19, -1); x.fill(); } x.restore(); x.fillStyle = '#4a1fc0'; x.beginPath(); x.moveTo(44, 54); x.lineTo(60, 62.5); x.lineTo(44, 71); x.fill(); }
  else { r(4, 4, 92, 92, 24, '#23232b'); x.fillStyle = '#f1f1f6'; x.beginPath(); x.arc(50, 50, 33, 0, 7); x.fill(); x.fillStyle = '#23232b'; for (let i = 0; i < 3; i++) { x.save(); x.translate(50, 50); x.rotate(i * PI * 2 / 3); x.beginPath(); x.arc(0, -16, 12.5, 0, 7); x.fill(); x.beginPath(); x.arc(9, -25, 8, 0, 7); x.fill(); x.restore(); } }
  x.restore();
}

// ---------------------------------------------------------------- Homiylar: nomi, rangi va belgisi (tartibi py/game_strim2.py dagi HOMIY bilan bir xil)
const HOMIY = [['Navvot choyi', '#4a230c', '#ffc46b'], ['Tandir Express', '#c8391d', '#fff1dc'], ['Zilol suv', '#0f6fc0', '#e6f7ff'], ['Yulduz daftar', '#5a3ad6', '#ffe27a'], ['Tezkor velosiped', '#0d8a5b', '#eafff4'], ['Bulut kreslo', '#dfeaf6', '#2a4a78'], ['Samo quloqchin', '#14162c', '#8fe0ff'], ['Limon gazak', '#ffdf2e', '#2f4a10']];
const SHAKL = [
  (x) => { x.beginPath(); x.moveTo(14, 42); x.lineTo(86, 42); x.quadraticCurveTo(82, 82, 50, 84); x.quadraticCurveTo(18, 82, 14, 42); x.fill(); x.fillRect(34, 84, 32, 7); x.lineWidth = 6; x.lineCap = 'round'; for (const k of [36, 50, 64]) { x.beginPath(); x.moveTo(k, 32); x.quadraticCurveTo(k - 9, 22, k, 10); x.stroke(); } },
  (x) => { x.beginPath(); x.moveTo(50, 6); x.bezierCurveTo(56, 30, 84, 38, 80, 66); x.bezierCurveTo(78, 86, 62, 94, 50, 94); x.bezierCurveTo(34, 94, 20, 84, 20, 64); x.bezierCurveTo(20, 50, 30, 46, 32, 32); x.bezierCurveTo(40, 38, 42, 44, 42, 50); x.bezierCurveTo(52, 38, 52, 22, 50, 6); x.fill(); },
  (x) => { x.beginPath(); x.moveTo(50, 6); x.bezierCurveTo(66, 32, 82, 46, 82, 64); x.arc(50, 64, 32, 0, PI); x.bezierCurveTo(18, 46, 34, 32, 50, 6); x.fill(); },
  (x) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 19 : 46; x.lineTo(50 + cos(a) * r, 53 + sin(a) * r); } x.fill(); },
  (x) => { x.lineWidth = 9; x.beginPath(); x.arc(50, 50, 40, 0, 7); x.stroke(); x.lineWidth = 5; x.beginPath(); for (let i = 0; i < 4; i++) { const a = i * PI / 4 + .3; x.moveTo(50 - cos(a) * 38, 50 - sin(a) * 38); x.lineTo(50 + cos(a) * 38, 50 + sin(a) * 38); } x.stroke(); x.beginPath(); x.arc(50, 50, 10, 0, 7); x.fill(); },
  (x) => { x.beginPath(); x.arc(30, 58, 20, 0, 7); x.arc(52, 42, 26, 0, 7); x.arc(74, 60, 18, 0, 7); x.fill(); x.fillRect(28, 56, 48, 22); },
  (x) => { x.lineWidth = 10; x.beginPath(); x.arc(50, 54, 36, PI, 0); x.stroke(); x.beginPath(); x.roundRect(5, 50, 22, 38, 10); x.roundRect(73, 50, 22, 38, 10); x.fill(); },
  (x) => { x.save(); x.translate(50, 52); x.rotate(-.5); x.beginPath(); x.ellipse(0, 0, 42, 30, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(42, 0, 9, 8, 0, 0, 7); x.fill(); x.restore(); },
];
// h balandlikdagi yorliq; enini qaytaradi. nomsiz = true — faqat belgisi
export function homiyChiz(x, i, X, Y, h, nomsiz) {
  const H_ = HOMIY[i]; if (!H_) return 0; x.save(); x.font = `800 ${h * .46}px "Segoe UI",Arial,sans-serif`; const w = nomsiz ? h : h * 1.18 + x.measureText(H_[0]).width; x.fillStyle = H_[1]; x.beginPath(); x.roundRect(X, Y, w, h, h * .26); x.fill();
  x.save(); x.translate(X + h * .18, Y + h * .18); x.scale(h * .0064, h * .0064); x.fillStyle = x.strokeStyle = H_[2]; SHAKL[i](x); x.restore(); if (!nomsiz) { x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = H_[2]; x.fillText(H_[0], X + h * .94, Y + h * .53); } x.restore(); return w;
}
export const SUHBAT2 = [.275, .725];                   // birga suhbatda ikkita yuzning joyi

// ---------------------------------------------------------------- Ekran holatlari
export const EK = {
  // Ish stoli: fon va belgilar (kompyuterga o'tirganda belgilar o'rnida haqiqiy tugmalar turadi — strimer_stol.js)
  stol(x, t, h, belgi = true) {
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1b1145'); g.addColorStop(.55, '#5b2a8c'); g.addColorStop(1, '#ff7a5c'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { x.fillStyle = `rgba(20,10,50,${.18 + i * .09})`; x.beginPath(); x.moveTo(0, H); for (let k = 0; k <= 32; k++) x.lineTo(k * 40, 420 + i * 58 + sin(k * .42 + i * 2.1 + t * .12) * (46 - i * 5)); x.lineTo(W, H); x.fill(); }
    if (!belgi) return; matn(x, h.nom, W / 2, 170, 86, '#fff', { t: 'center', s: 'rgba(0,0,0,.35)' }); matn(x, `${h.obuna.toLocaleString('ru')} obunachi`, W / 2, 242, 34, '#ffe3c9', { t: 'center', q: 600 }); if (belgi === 'nom') return;
    ['youtube', 'steam', 'obs', 'studio'].forEach((n, i) => { belgiChiz(x, n, W / 2 + (i - 1.5) * 243 - 66, 299, 132); }); x.fillStyle = 'rgba(10,8,24,.75)'; x.fillRect(0, H - 62, W, 62); const s = new Date(); matn(x, `${String(s.getHours()).padStart(2, '0')}:${String(s.getMinutes()).padStart(2, '0')}`, W - 30, H - 30, 28, '#fff', { t: 'right' }); x.fillStyle = '#c6ff4a'; x.beginPath(); x.arc(40, H - 31, 13, 0, 7); x.fill();
  },
  // O'yinsiz efir: strimer kamerada gaplashib o'tiradi
  suhbat(x, t, h) {
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#181038'); g.addColorStop(1, '#4a1d63'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const a = t * (.1 + i * .013) + i * 1.7, r = 60 + i * 14; x.fillStyle = `rgba(${i % 2 ? '155,107,255' : '255,95,174'},.09)`; x.beginPath(); x.arc(640 + cos(a) * (240 + i * 44), 360 + sin(a * 1.3) * 250, r, 0, 7); x.fill(); }
    // Mehmon bo'lsa ekran ikkiga bo'linadi: strimer chapda, mehmon o'ngda (uni strimer_seans.js chizadi)
    const m = h.mehmon, O = W * (m ? SUHBAT2[0] : .5), q_ = m ? .58 : 1;
    if (h.kamera) yuz(x, h.kamera, t, h, { x: O / W, y: .52, k: m ? 1.85 : 2.5 }); else { matn(x, h.nom, O, 330, 96 * q_, '#fff', { t: 'center', s: 'rgba(0,0,0,.4)' }); for (let i = 0; i < 25; i++) { const q = 10 + abs(sin(t * 5 + i * .7) * sin(t * 2.3 + i)) * (h.gap ? 90 : 30); x.fillStyle = i % 2 ? '#c6ff4a' : '#9b6bff'; x.fillRect(O + (i * 20 - 250) * q_, 470 - q / 2, 12 * q_, q); } }
    matn(x, m ? 'Birga strim' : 'Suhbat', W / 2, 74, 44, '#e9dfff', { t: 'center' });
  },
  pauza(x, s = 'Pauza') { x.fillStyle = 'rgba(8,6,20,.62)'; x.fillRect(0, 0, W, H); if (s === ' ') return; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(W / 2 - 50, 250, 34, 118, 9); x.roundRect(W / 2 + 16, 250, 34, 118, 9); x.fill(); matn(x, s, W / 2, 432, 46, '#fff', { t: 'center' }); },
  ochiq(x) { x.fillStyle = '#020203'; x.fillRect(0, 0, W, H); },
  // PC yonayotganda
  yon(x, t, h) { x.fillStyle = '#04050a'; x.fillRect(0, 0, W, H); const l = [['PROTSESSOR', h.cpu], ['VIDEOKARTA', h.gpu], ['XOTIRA', h.ram], ['DISK', h.ssd], ['HARORAT', `${h.harorat}°`]]; l.forEach(([a, b], i) => { if (t > .25 + i * .22) { matn(x, a, 120, 190 + i * 66, 34, '#6f7690', { q: 700 }); matn(x, b, 470, 190 + i * 66, 34, '#e9ecf7'); matn(x, 'OK', W - 120, 190 + i * 66, 34, '#c6ff4a', { t: 'right' }); } }); if (t > 1.6) { x.fillStyle = '#1b1e2b'; x.fillRect(120, 560, W - 240, 12); x.fillStyle = '#c6ff4a'; x.fillRect(120, 560, (W - 240) * min(1, (t - 1.6) / .9), 12); } },
  yukla(x, p, nom, sek) { x.fillStyle = '#07070f'; x.fillRect(0, 0, W, H); matn(x, nom.toUpperCase(), W / 2, 300, 92, '#fff', { t: 'center', q: 900 }); x.fillStyle = '#1d1e2c'; x.beginPath(); x.roundRect(240, 420, 800, 18, 9); x.fill(); x.fillStyle = '#c6ff4a'; x.beginPath(); x.roundRect(240, 420, max(18, 800 * p), 18, 9); x.fill(); matn(x, sek > 3 ? "Eski disk sekin o'qiyapti..." : 'Yuklanyapti...', W / 2, 482, 30, '#8a90a8', { t: 'center', q: 600 }); },
  sanoq(x, n, s = 'Efirga chiqyapsiz') { x.fillStyle = 'rgba(5,5,14,.55)'; x.fillRect(0, 0, W, H); matn(x, String(n), W / 2, 350, 300, '#c6ff4a', { t: 'center', q: 900, s: 'rgba(0,0,0,.6)' }); matn(x, s, W / 2, 560, 40, '#fff', { t: 'center' }); },
  // O'yin ustidagi yozuvlar
  ust(x, h) {
    if (h.fps) { x.fillStyle = 'rgba(8,8,18,.6)'; x.beginPath(); x.roundRect(W - 176, 22, 150, 46, 10); x.fill(); matn(x, `${h.fps} FPS`, W - 101, 46, 28, h.fps >= 55 ? '#c6ff4a' : h.fps >= 35 ? '#ffd34d' : '#ff6b6b', { t: 'center' }); }
    if (h.belgi) { const s = h.belgi, w = s === 'YOZUV' ? 142 : 126; x.fillStyle = '#ff3b4e'; x.beginPath(); x.roundRect(28, 22, w, 40, 9); x.fill(); x.fillStyle = `rgba(255,255,255,${.55 + .45 * sin(h.t * 5)})`; x.beginPath(); x.arc(50, 42, 7, 0, 7); x.fill(); matn(x, s, 66, 43, 25, '#fff'); }
    if (h.qotdi) { x.fillStyle = 'rgba(8,8,18,.7)'; x.beginPath(); x.roundRect(W / 2 - 110, 22, 220, 46, 10); x.fill(); matn(x, 'Qotib qoldi...', W / 2, 46, 26, '#ff8a8a', { t: 'center' }); } },
};
