// Mini app poygasining ovozlari: hammasi brauzerning o'zida yasaladi (fayl yuklanmaydi) — motor, shamol, zarba va kuy.
let ctx = null, out = null, eng = null, wind = null, noise = null, on = true, next = 0, step = 0, playing = false;

export const yoniq = () => on;
export function yoq(v) { on = v; if (out) out.gain.setTargetAtTime(v ? 0.55 : 0, ctx.currentTime, 0.05); }

/** Birinchi bosishda chaqiriladi: telefon ovozni faqat bosilgandan keyin yoqadi. */
export function uygot() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
  ctx = new AC(); out = ctx.createGain(); out.gain.value = on ? 0.55 : 0;
  const comp = ctx.createDynamicsCompressor(); out.connect(comp); comp.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
  const g = ctx.createGain(), f = ctx.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 500; f.Q.value = 2;
  const osc = [1, 0.503, 1.997].map((k, i) => { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = i === 1 ? 'square' : 'sawtooth'; v.gain.value = [0.5, 0.35, 0.16][i]; o.connect(v); v.connect(f); o.start(); return [o, k]; });
  f.connect(g); g.connect(out); eng = { g, f, osc };
  const w = ctx.createBufferSource(), wf = ctx.createBiquadFilter(), wg = ctx.createGain(); w.buffer = noise; w.loop = true; wf.type = 'bandpass'; wf.frequency.value = 900; wf.Q.value = 0.5; wg.gain.value = 0; w.connect(wf); wf.connect(wg); wg.connect(out); w.start(); wind = { g: wg, f: wf };
}
export const uxlat = () => { if (ctx && ctx.state === 'running') ctx.suspend(); };

/** Har kadrda: tezlik (m/s), nitro 0…1, mashina haydalyaptimi. */
export function motor(v, nitro, run) {
  if (!ctx) return;
  const t = ctx.currentTime, gear = v < 16 ? 0 : v < 30 ? 1 : v < 44 ? 2 : v < 60 ? 3 : 4, lo = [0, 10, 22, 34, 48][gear], hi = [16, 30, 44, 60, 90][gear];
  const rpm = 48 + 74 * (v - lo) / (hi - lo) + nitro * 22;
  for (const [o, k] of eng.osc) o.frequency.setTargetAtTime(rpm * k, t, 0.05);
  eng.f.frequency.setTargetAtTime(320 + v * 11 + nitro * 900, t, 0.08); eng.g.gain.setTargetAtTime(run ? 0.15 + nitro * 0.07 : 0, t, 0.12);
  wind.g.gain.setTargetAtTime(run ? Math.min(0.12, v * v * 0.000022) + nitro * 0.1 : 0, t, 0.15); wind.f.frequency.setTargetAtTime(600 + v * 14, t, 0.2);
  if (playing) kuy();
}

let sir = null; // politsiya sirenasi: ikki ohang orasida suriladi
export function sirena(k) {
  if (!ctx) return; const t = ctx.currentTime;
  if (!sir) { if (!k) return; const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'square'; o.frequency.value = 820; l.type = 'triangle'; l.frequency.value = 1.5; lg.gain.value = 260; l.connect(lg); lg.connect(o.frequency); f.type = 'lowpass'; f.frequency.value = 1500; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(out); o.start(); l.start(); sir = g; }
  sir.gain.setTargetAtTime(k * 0.055, t, 0.15);
}

function tone(f, t, len, vol, type = 'square', to = 0, cut = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  if (cut) { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = cut; o.connect(b); b.connect(g); } else o.connect(g);
  g.connect(out); o.start(t); o.stop(t + len + 0.02);
}
function hiss(t, len, vol, f0, f1, q = 0.8) {
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.Q.value = q;
  b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
}
export function ovoz(name, k = 1) {
  if (!ctx || !on) return;
  const t = ctx.currentTime;
  if (name === 'tanga') { tone(1175, t, 0.07, 0.09); tone(1568 * (1 + 0.03 * k), t + 0.055, 0.16, 0.09); }
  if (name === 'yaqin') { hiss(t, 0.32, 0.5, 2600, 500); tone(392 * 2 ** (k / 6), t, 0.12, 0.06, 'triangle'); }
  if (name === 'zarba') { hiss(t, 0.45, 1.1, 900, 120, 0.4); tone(120, t, 0.3, 0.5, 'sine', 38); hiss(t + 0.05, 0.5, 0.35, 5200, 2600, 3); }
  if (name === 'nitro') { hiss(t, 1.1, 0.55, 500, 3400); tone(90, t, 0.6, 0.25, 'sawtooth', 220, 900); }
  if (name === 'sakra') { hiss(t, 0.7, 0.4, 400, 2600); tone(180, t, 0.5, 0.16, 'triangle', 620); }
  if (name === 'aylan') hiss(t, 0.45, 0.4, 700, 3000, 1.4);
  if (name === 'qondi') { tone(95, t, 0.22, 0.4, 'sine', 45); hiss(t, 0.25, 0.4, 1200, 300, 0.6); tone(784, t + 0.08, 0.2, 0.07, 'triangle'); }
  if (name === 'kuch') [523, 784, 1175].forEach((f, i) => tone(f, t + i * 0.06, 0.2, 0.08, 'triangle'));
  if (name === 'qalqon') { hiss(t, 0.5, 0.6, 5200, 1400, 2); tone(1400, t, 0.4, 0.08, 'triangle', 300); }
  if (name === 'xato') { tone(196, t, 0.18, 0.12, 'square', 0, 900); tone(147, t + 0.16, 0.3, 0.12, 'square', 0, 900); }
  if (name === 'balon') { tone(660, t, 0.1, 0.08, 'triangle'); tone(990, t + 0.08, 0.18, 0.08, 'triangle'); }
  if (name === 'sana') tone(523, t, 0.16, 0.14, 'square', 0, 2400);
  if (name === 'ketdik') tone(1046, t, 0.45, 0.16, 'square', 0, 3200);
  if (name === 'tugadi') [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.11, 0.35, 0.09, 'triangle'));
}

// Kuy: 112 zarb, to'rt akkordli sintveyv. Poyga davomidagina chaladi
const AKKORD = [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]], hz = (n) => 440 * 2 ** ((n - 69) / 12);
export function kuyni(v) { playing = v; if (v && ctx) { next = ctx.currentTime + 0.05; step = 0; } }
function kuy() {
  const S = 60 / 112 / 4;
  if (next < ctx.currentTime - 0.3) next = ctx.currentTime + 0.05;
  while (next < ctx.currentTime + 0.12) {
    const b = step % 16, a = AKKORD[(step >> 4) % 4], t = next;
    if (b % 4 === 0) tone(130, t, 0.16, 0.26, 'sine', 42);
    if (b % 8 === 4) hiss(t, 0.13, 0.16, 1900, 1500, 0.6);
    if (b % 2 === 0) { hiss(t, 0.03, 0.05, 8200, 7600, 2); tone(hz(a[0] - 12 + (b % 4 === 2 ? 12 : 0)), t, 0.2, 0.13, 'sawtooth', 0, 520); }
    if (step >= 32) tone(hz(a[1 + [0, 1, 2, 1, 2, 0, 1, 2][b % 8]] + (b > 9 ? 12 : 0)), t, 0.14, 0.032, 'square', 0, 2600);
    next += S; step += 1;
  }
}
