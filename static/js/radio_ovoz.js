// Radio musiqasi: brauzerning o'zida yasaladi (hech qanday yozuv yuklanmaydi). Mahalla (game_yol.js) va Neon shahar
// (static/shuto/radio.js) bitta shu faylni ishlatadi: 4 ta kanal, har 16-lik notada nima chalinishi — playStep.
export const STATIONS = [
  { name: 'Mahalla FM', bpm: 108, kind: 'pop' },
  { name: 'Chill FM', bpm: 76, kind: 'lofi' },
  { name: 'Tezlik FM', bpm: 128, kind: 'techno' },
  { name: 'Doira FM', bpm: 100, kind: 'doira' },
];
export const R = { ac: null, out: null, noise: null, st: -1, want: -1, timer: null, next: 0, step: 0, seed: 1 };
const mf = (m) => 440 * 2 ** ((m - 69) / 12);
/** Ovoz chiqarishga tayyorlaydi. ctx, dest — tayyor AudioContext va chiqish (Neon shaharda o'yinniki ishlatiladi). */
export function audio(ctx, dest) {
  if (R.ac) return R.ac;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ctx && !AC) return null;
  R.ac = ctx || new AC();
  R.out = R.ac.createGain();
  R.out.gain.value = 0;
  R.out.connect(dest || R.ac.destination);
  const len = R.ac.sampleRate;
  R.noise = R.ac.createBuffer(1, len, R.ac.sampleRate);
  const ch = R.noise.getChannelData(0);
  for (let i = 0; i < len; i += 1) ch[i] = Math.random() * 2 - 1;
  return R.ac;
}
function env(g, t, a, peak, dec) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
}
function tone(t, freq, type, dur, vol, cutoff = 0) {
  const o = R.ac.createOscillator();
  const g = R.ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  let node = o;
  if (cutoff) {
    const f = R.ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = cutoff;
    o.connect(f);
    node = f;
  }
  node.connect(g);
  g.connect(R.out);
  env(g, t, 0.01, vol, dur);
  o.start(t);
  o.stop(t + dur + 0.05);
}
function kick(t, vol = 0.9) {
  const o = R.ac.createOscillator();
  const g = R.ac.createGain();
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  o.connect(g);
  g.connect(R.out);
  env(g, t, 0.003, vol, 0.18);
  o.start(t);
  o.stop(t + 0.25);
}
export function noise(t, hp, dur, vol, band = false) {
  const s = R.ac.createBufferSource();
  s.buffer = R.noise;
  const f = R.ac.createBiquadFilter();
  f.type = band ? 'bandpass' : 'highpass';
  f.frequency.value = hp;
  const g = R.ac.createGain();
  s.connect(f);
  f.connect(g);
  g.connect(R.out);
  env(g, t, 0.002, vol, dur);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.05);
}
export function drum(t, f0, f1, dur, vol) { // doira «dum»
  const o = R.ac.createOscillator();
  const g = R.ac.createGain();
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  o.connect(g);
  g.connect(R.out);
  env(g, t, 0.002, vol, dur);
  o.start(t);
  o.stop(t + dur + 0.05);
}
export function rnd() { R.seed = (R.seed * 16807) % 2147483647; return R.seed / 2147483647; }

// Kanallar: har 16-lik nota uchun nima chalinadi
const PROG = {
  pop: [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]],             // C G Am F
  lofi: [[50, 53, 57, 60], [43, 47, 50, 53], [48, 52, 55, 59], [45, 48, 52, 55]], // Dm7 G7 Cmaj7 Am7
  techno: [[45, 48, 52], [45, 48, 52], [41, 45, 48], [43, 47, 50]],
};
const HIJAZ = [62, 63, 66, 67, 69, 70, 72, 74];   // D hijoz pardasi
export function playStep(t, s, kind, spb) {
  const bar = Math.floor(s / 16) % 4;
  const k = s % 16;
  if (kind === 'pop') {
    const ch = PROG.pop[bar];
    if (k % 4 === 0) kick(t, 0.7);
    if (k === 4 || k === 12) noise(t, 1800, 0.14, 0.35);
    if (k % 2 === 0) noise(t, 7000, 0.03, 0.12);
    if (k === 0) ch.forEach((m) => tone(t, mf(m + 12), 'triangle', spb * 15, 0.06));
    if (k % 4 === 0 || k === 6) tone(t, mf(ch[0] - 12), 'sawtooth', spb * 1.6, 0.16, 500);
    if (k % 2 === 0 && rnd() < 0.6) tone(t, mf(ch[Math.floor(rnd() * 3)] + 24), 'square', spb * 0.9, 0.035, 2600);
  } else if (kind === 'lofi') {
    const ch = PROG.lofi[bar];
    if (k === 0 || k === 7 || k === 10) kick(t, 0.55);
    if (k === 4 || k === 12) noise(t, 1200, 0.18, 0.18);
    if (k % 2 === 1) noise(t, 6000, 0.02, 0.05);
    noise(t, 3000, 0.01, rnd() < 0.15 ? 0.03 : 0.0001, true); // plastinka shitirlashi
    if (k === 0) ch.forEach((m) => tone(t, mf(m), 'sine', spb * 15, 0.07, 1400));
    if (k === 0 || k === 8) tone(t, mf(ch[0] - 12), 'triangle', spb * 6, 0.14, 400);
    if ((k === 2 || k === 6 || k === 11) && rnd() < 0.7) tone(t, mf(ch[Math.floor(rnd() * 4)] + 12), 'sine', spb * 3, 0.05);
  } else if (kind === 'techno') {
    const ch = PROG.techno[bar];
    if (k % 4 === 0) kick(t, 0.95);
    if (k % 4 === 2) noise(t, 8000, 0.05, 0.16);
    if (k === 4 || k === 12) noise(t, 2000, 0.1, 0.22);
    const bassNotes = [0, 0, 12, 0, 7, 0, 12, 10];
    if (k % 2 === 1) tone(t, mf(ch[0] - 12 + bassNotes[(k >> 1) % 8]), 'sawtooth', spb * 0.9, 0.13, 700 + 500 * Math.sin(s / 10));
    if (k % 4 === 3) tone(t, mf(ch[(k >> 2) % 3] + 24), 'square', spb * 0.5, 0.03, 3000);
  } else if (kind === 'doira') {
    // 6/8 usul: dum . tak tak dum tak
    const six = s % 12;
    if (six === 0 || six === 6) drum(t, 140, 70, 0.22, 0.8);
    if (six === 3 || six === 4 || six === 9 || six === 10) noise(t, 3200, 0.07, 0.28, true);
    if (six === 8) drum(t, 220, 150, 0.1, 0.35);
    if (s % 12 === 0) tone(t, mf(50), 'sawtooth', spb * 11, 0.07, 600); // dron (bo'g'iq ovoz)
    if (s % 2 === 0 && rnd() < 0.75) {
      R.mel = Math.max(0, Math.min(HIJAZ.length - 1, (R.mel || 0) + Math.floor(rnd() * 5) - 2));
      tone(t, mf(HIJAZ[R.mel]), 'triangle', spb * 1.8, 0.07, 2400);
    }
  }
}
