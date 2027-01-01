// «Strimer uyi» ovozlari: hammasi shu yerda kod bilan yasaladi (tayyor ovoz fayli yo'q). Sokin musiqa ham shu yerda.
let ac = null, chiq = null, mus = null, hum = null, shovq = null, soat = 0, qadam = 0, yoniq = true;
try { yoniq = localStorage.getItem('strimer-ovoz') !== '0'; } catch { /* xotira yopiq */ }

function ton(f, d, o = {}) {
  const t = ac.currentTime + Math.max(0, o.kech || 0), q = ac.createOscillator(), g = ac.createGain();
  q.type = o.tur || 'sine'; q.frequency.setValueAtTime(f, t); if (o.f2) q.frequency.exponentialRampToValueAtTime(o.f2, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.v || .15, t + (o.bosh || .006)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  q.connect(g).connect(o.yol || chiq); q.start(t); q.stop(t + d + .05);
}
function shuv(d, o = {}) {
  const t = ac.currentTime + Math.max(0, o.kech || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = shovq; s.loop = true; f.type = o.tur || 'lowpass'; f.frequency.setValueAtTime(o.f || 1200, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + d); f.Q.value = o.q || .7;
  g.gain.setValueAtTime(o.v || .15, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f).connect(g).connect(o.yol || chiq); s.start(t, Math.random()); s.stop(t + d + .05);
}
const OV = {
  tugma: () => ton(1250, .05, { v: .05, tur: 'triangle' }),
  // Katta zal: olomon gurullashi va qarsak (k — 0..1)
  olqish: (k = .6) => { shuv(1.2 + k * 1.6, { tur: 'bandpass', f: 700, f2: 1150, v: .2 * k, q: .5 }); shuv(1 + k * 1.3, { tur: 'bandpass', f: 1700, f2: 2300, v: .1 * k, q: .8, kech: .05 }); for (let i = 0; i < 8 + k * 26; i++) shuv(.025, { tur: 'bandpass', f: 1300 + Math.random() * 1900, v: .07 * k, q: 1.5, kech: .1 + Math.random() * (1 + k * 1.4) }); },
  qadam: () => shuv(.09, { f: 320, v: .09 }),
  eshik: () => { shuv(.5, { f: 500, f2: 180, v: .06 }); ton(120, .12, { v: .08, kech: .02 }); },
  kalit: () => { shuv(.03, { tur: 'highpass', f: 2600, v: .16 }); ton(900, .03, { v: .05 }); },
  oldi: () => { [880, 1174, 1568].forEach((f, i) => ton(f, .16, { v: .1, tur: 'triangle', kech: i * .07 })); shuv(.05, { tur: 'highpass', f: 4000, v: .08, kech: .22 }); },
  chiq: () => { shuv(.16, { f: 900, v: .16 }); ton(210, .1, { v: .1, f2: 130 }); },
  tiq: () => { shuv(.035, { tur: 'bandpass', f: 2200, v: .5, q: 1.4 }); ton(170, .09, { v: .25, f2: 90 }); ton(2400, .04, { v: .05, tur: 'square' }); },
  yondi: () => { ton(110, 1.1, { v: .12, f2: 440, tur: 'triangle' }); ton(660, .5, { v: .07, kech: .8 }); ton(990, .7, { v: .06, kech: .95 }); shuv(1.4, { f: 200, f2: 900, v: .05 }); },
  uchdi: () => ton(520, .4, { v: .09, f2: 90, tur: 'triangle' }),
  sanoq: () => ton(700, .13, { v: .13, tur: 'square' }), efir: () => [523, 659, 784, 1046].forEach((f, i) => ton(f, .35, { v: .09, tur: 'triangle', kech: i * .08 })),
  donat: (zor) => { const n = zor ? [784, 988, 1175, 1568, 1976, 2349] : [1046, 1318, 1568]; n.forEach((f, i) => { ton(f, .42, { v: .11, tur: 'triangle', kech: i * .075 }); ton(f * 2.01, .2, { v: .03, kech: i * .075 }); }); for (let i = 0; i < (zor ? 14 : 5); i++) ton(3200 + Math.random() * 2600, .09, { v: .03, kech: .2 + i * .06 }); },
  savol: () => { ton(660, .1, { v: .08 }); ton(880, .16, { v: .08, kech: .1 }); }, yaxshi: () => { ton(740, .09, { v: .08, tur: 'triangle' }); ton(1108, .16, { v: .08, tur: 'triangle', kech: .08 }); }, yomon: () => ton(260, .3, { v: .1, f2: 140, tur: 'sawtooth' }),
  tugadi: () => [784, 659, 523, 1046].forEach((f, i) => ton(f, .5, { v: .09, tur: 'triangle', kech: i * .14 })), rekord: () => [523, 659, 784, 1046, 1318].forEach((f, i) => ton(f, .5, { v: .1, tur: 'triangle', kech: i * .1 })),
  // Ko'cha va telefon: k — qanchalik yaqin (0..1)
  dutor: (n = 0, k = 1) => { const f = [294, 330, 370, 392, 440, 494, 587, 659, 740, 784][n % 10]; if (k < .02) return; ton(f, .34, { v: .12 * k, tur: 'triangle', bosh: .003 }); ton(f * 2, .16, { v: .035 * k, tur: 'square', bosh: .002 }); ton(147, .22, { v: .05 * k, tur: 'triangle', bosh: .003 }); }, mashina: (og, k = 1) => { shuv(1.3, { tur: 'bandpass', f: og ? 240 : 420, f2: og ? 130 : 210, v: .34 * k, q: .5 }); ton(og ? 62 : 92, 1.1, { v: .09 * k, f2: og ? 44 : 66, tur: 'sawtooth', bosh: .25 }); },
  signal: (og) => { for (const f of og ? [196, 247] : [392, 494]) { ton(f, .2, { v: .06, tur: 'square', bosh: .01 }); ton(f, .34, { v: .06, tur: 'square', bosh: .01, kech: .3 }); } }, zum: () => ton(1900, .025, { v: .035, tur: 'square' }), mushuk: () => { ton(620, .34, { v: .1, f2: 880, tur: 'triangle', bosh: .08 }); ton(900, .3, { v: .07, f2: 480, tur: 'triangle', kech: .26, bosh: .05 }); for (let i = 0; i < 12; i++) shuv(.05, { f: 190, v: .2, kech: .75 + i * .075 }); },
  // O'yinlar
  sakra: () => ton(320, .16, { v: .06, f2: 620, tur: 'square' }), sakra2: () => ton(480, .16, { v: .06, f2: 900, tur: 'square' }), tanga: () => { ton(988, .07, { v: .05, tur: 'square' }); ton(1318, .16, { v: .05, tur: 'square', kech: .06 }); }, yiqil: () => { ton(330, .4, { v: .1, f2: 70, tur: 'sawtooth' }); shuv(.25, { f: 700, v: .13 }); },
  ot: () => { shuv(.11, { f: 2600, f2: 400, v: .2 }); ton(190, .08, { v: .13, f2: 60, tur: 'square' }); }, qayta: () => { shuv(.04, { tur: 'highpass', f: 2000, v: .13 }); shuv(.05, { tur: 'highpass', f: 1500, v: .15, kech: .5 }); }, tegdi: () => ton(620, .09, { v: .09, f2: 300, tur: 'square' }), bosh: () => { ton(1200, .06, { v: .1, tur: 'square' }); ton(1800, .14, { v: .08, tur: 'square', kech: .05 }); }, xato: () => ton(200, .3, { v: .1, tur: 'sawtooth' }),
  zarba: () => { shuv(.4, { f: 1400, f2: 120, v: .3 }); ton(90, .3, { v: .2, f2: 40 }); }, yel: () => shuv(.3, { tur: 'bandpass', f: 600, f2: 2400, v: .16 }), nitro: () => { shuv(1.1, { f: 400, f2: 3800, v: .18 }); ton(120, 1, { v: .09, f2: 520, tur: 'sawtooth' }); },
  nota: (n = 0) => { const f = [392, 440, 523, 587, 659, 784, 880, 1046][((n % 8) + 8) % 8]; ton(f, .26, { v: .1, tur: 'triangle' }); ton(f * 2, .12, { v: .03 }); }, zarb: (n = 0) => (n % 2 ? shuv(.06, { tur: 'highpass', f: 5000, v: .06 }) : ton(95, .16, { v: .2, f2: 44 })),
  lazer: () => ton(980, .11, { v: .045, f2: 260, tur: 'sawtooth' }), portla: () => { shuv(.32, { f: 1600, f2: 90, v: .2 }); ton(120, .24, { v: .12, f2: 38, tur: 'square' }); }, tep: () => { ton(150, .1, { v: .22, f2: 60 }); shuv(.05, { f: 1200, v: .2 }); }, gol: () => { [523, 659, 784, 1046].forEach((f, i) => ton(f, .3, { v: .08, tur: 'triangle', kech: i * .07 })); shuv(1.1, { tur: 'bandpass', f: 900, f2: 1500, v: .12 }); }, rekord1: () => { ton(880, .1, { v: .07, tur: 'triangle' }); ton(1320, .2, { v: .07, tur: 'triangle', kech: .09 }); },
};
export const chal = (n, ...a) => { if (ac && yoniq && ac.state === 'running' && OV[n]) OV[n](...a); };

// Sokin musiqa: to'rtta akkord, yumshoq zarb
const AKKORD = [[220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [130.8, 196, 246.9, 329.6], [196, 246.9, 293.7, 440]];
function musiqa() {
  if (!yoniq || ac.state !== 'running' || document.hidden) return; const sakkizlik = .37; if (soat < ac.currentTime) soat = ac.currentTime + .05;
  while (soat < ac.currentTime + .4) {
    const k = soat - ac.currentTime, a = AKKORD[Math.floor(qadam / 16) % 4], q = qadam % 16;
    if (q === 0) a.forEach((f, i) => ton(f, sakkizlik * 15, { v: .05, tur: 'triangle', bosh: .5, kech: k + i * .02, yol: mus })); if (q % 8 === 0) ton(88, .22, { v: .3, f2: 42, kech: k, yol: mus }); if (q % 8 === 4) shuv(.12, { tur: 'bandpass', f: 1700, v: .11, kech: k, yol: mus }); if (q % 2 === 1) shuv(.035, { tur: 'highpass', f: 6500, v: .04, kech: k, yol: mus });
    if ([0, 3, 6, 10, 13].includes(q) && Math.random() < .7) ton(a[Math.floor(Math.random() * 4)] * 2, .6, { v: .06, kech: k + (Math.random() - .5) * .02, yol: mus }); if (q === 0 || q === 10) ton(a[0] / 2, .7, { v: .14, tur: 'triangle', kech: k, yol: mus }); soat += sakkizlik; qadam++;
  }
}
export function ovozBoshla() {
  if (!yoniq) return; if (ac) { if (ac.state !== 'running') ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); const kom = ac.createDynamicsCompressor(); chiq = ac.createGain(); chiq.gain.value = .8; chiq.connect(kom).connect(ac.destination); shovq = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = shovq.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; mus = ac.createGain(); mus.gain.value = 0; mus.connect(f).connect(chiq); const s = ac.createBufferSource(), hf = ac.createBiquadFilter(); s.buffer = shovq; s.loop = true; hf.type = 'lowpass'; hf.frequency.value = 260; hum = ac.createGain(); hum.gain.value = 0; s.connect(hf).connect(hum).connect(chiq); s.start(); setInterval(musiqa, 120);
}
// Xonadagi doimiy tovush: musiqa balandligi va PC kulerlari
export const muhit = (m, h) => { if (!ac) return; const t = ac.currentTime; mus.gain.setTargetAtTime(m, t, .6); hum.gain.setTargetAtTime(h, t, .3); };
export const ovozYoniq = () => yoniq;
export function ovozAlmash() { yoniq = !yoniq; try { localStorage.setItem('strimer-ovoz', yoniq ? '1' : '0'); } catch { /* xotira yopiq */ } if (yoniq) ovozBoshla(); else ac?.suspend(); return yoniq; }
// Ko'cha shovqini va favvora suvi: k — tashqaridamizmi, f — favvoraga yaqinmi (0..1)
let kg = null, kk = -1, kf = -1;
export function kochaOvoz(k, f) {
  if (!ac || Math.abs(k - kk) + Math.abs(f - kf) < .015) return; if (!kg) kg = [['lowpass', 380, .3], ['bandpass', 2300, .5]].map(([tur, fr, q]) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = shovq; s.loop = true; b.type = tur; b.frequency.value = fr; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(chiq); s.start(0, Math.random()); return g; });
  kk = k; kf = f; kg[0].gain.setTargetAtTime(k * .075, ac.currentTime, .4); kg[1].gain.setTargetAtTime(f * .085, ac.currentTime, .4);
}
