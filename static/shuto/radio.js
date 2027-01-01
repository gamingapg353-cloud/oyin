// Neon shahar: mashina radiosi (Z — keyingi kanal) hamda bo'ron va tuman kechasi. Musiqa brauzerda yasaladi
// (static/js/radio_ovoz.js — Mahalla bilan bitta), kecha jadvalini esa server aytadi: py/game_neon2.py
(() => {
  const N = window.neon, OVOZ = document.currentScript.dataset.ovoz;
  const { sin, cos, max, min, random, PI } = Math;
  let G, app, player, T;

  // =========================================================================
  //  Radio
  // =========================================================================
  let M = null, chaqirildi = null, kanal = -1, soat = 0;
  const yuk = () => (chaqirildi ||= import(OVOZ).then((m) => { M = m; return m; }));
  const nomi = () => (kanal >= 0 && M ? M.STATIONS[kanal].name : "O'chiq");
  async function qoy(n, jim = false) {
    try { await yuk(); } catch { N.say('Radio yuklanmadi', ''); return; }
    G.sound.init();
    const { R, STATIONS } = M;
    kanal = n >= STATIONS.length ? -1 : n;
    localStorage.setItem('neon.radio', kanal);
    if (!M.audio(G.sound.c, G.sound.m)) return;
    clearInterval(soat); soat = 0;
    R.out.gain.setTargetAtTime(kanal < 0 ? 0 : 0.34, R.ac.currentTime, 0.08);
    if (kanal >= 0) {
      R.st = kanal; R.step = 0; R.seed = 1000 + kanal * 77; R.next = R.ac.currentTime + 0.06;
      soat = setInterval(() => {
        const S = STATIONS[kanal], spb = 60 / S.bpm / 4; if (R.next < R.ac.currentTime - 0.5) R.next = R.ac.currentTime + 0.05;   // yorliq uxlab qolgan bo'lsa
        while (R.next < R.ac.currentTime + 0.25) { M.playStep(R.next, R.step, S.kind, spb); R.next += spb; R.step += 1; }
      }, 50);
    }
    if (!jim) N.say(kanal < 0 ? "Radio o'chdi" : nomi(), kanal < 0 ? '' : `${G.sound.on ? 'Radio · Z — keyingi kanal' : "Ovoz o'chiq — M bilan yoqing"}`);
  }
  const keyingi = N.radio = () => qoy(kanal + 1);

  // =========================================================================
  //  Bo'ron va tuman kechasi
  // =========================================================================
  const NOM = { boron: ["BO'RON KECHASI", 'Chaqmoq, sel va shamol'], tuman: ['TUMAN KECHASI', "Ko'rinish yomon — ehtiyot bo'ling"] };
  let K = null, belgi, chaqmoq = null, yorug = 0, keyin = 5, t = 0, kulrang;
  N.kecha = (k, sinov = 0) => { // k: 'boron' | 'tuman' | null
    if ((K?.k || null) === k) return;
    const sky = app.sky;
    if (K) { if (!K.ozi) sky.weather = K.eski; sky.fogK = 1; }
    K = k ? { k, eski: sky.weather, kerak: k === 'boron' ? 3 : 1, fog: 1, sinov } : null;
    if (K) { sky.weather = K.kerak; N.say(NOM[k][0], sinov ? 'Sinov: 60 soniya' : `${NOM[k][1]} · hamma pul ×${N.data.kecha.kop}`); G.sound.boom(0.8); }
    belgi.hidden = !K; if (K) belgi.textContent = `${k === 'boron' ? '⛈' : '🌫'} ${NOM[k][0]}${sinov ? '' : ` · ×${N.data.kecha.kop}`}`;
  };
  function ob(dt) { // osmon yangilangandan keyin
    const sky = app.sky; t += dt;
    if (!K) return;
    if (!K.ozi && sky.weather !== K.kerak) { K.ozi = true; sky.fogK = 1; }            // ob-havoni o'zi almashtirdi (T) — majburlamaymiz
    if (K.ozi) return;
    if (K.sinov && (K.sinov -= dt) <= 0) { N.kecha(null); return; }
    K.fog += ((K.k === 'tuman' ? 13 : 1.6) - K.fog) * min(1, dt * 0.5); sky.fogK = K.fog;
    if (K.k === 'tuman') { const q = min(1, K.fog / 13) * 0.6; G.U.uFogCol.value.lerp(kulrang, q); G.U.uZen.value.lerp(kulrang, q * 0.7); }
    if (K.k !== 'boron') return;
    if ((keyin -= dt) <= 0) { keyin = 4 + random() * 8; urdi(); }
    if (yorug > 0.002) { const y = yorug * (0.55 + 0.45 * sin(t * 90)); sky.exposure *= 1 + y * 0.8; G.U.uSkyCol.value.multiplyScalar(1 + y * 1.3); yorug *= Math.exp(-5.5 * dt); } else yorug = 0;
    if (chaqmoq) chaqmoq.visible = yorug > 0.12;
  }
  function urdi() {
    const c = G.cam.position, f = new T.Vector3(); G.cam.getWorldDirection(f);
    const a = Math.atan2(f.x, f.z) + (random() - 0.5) * 1.5, d = 500 + random() * 700, x0 = c.x + sin(a) * d, z0 = c.z + cos(a) * d, rx = cos(a), rz = -sin(a), v = [], w0 = 1.5 + d / 420;
    const shox = (x, z, y, en, tur) => { let px = x, pz = z, py = y; while (py > (tur ? y * 0.55 : 0)) { const nx = px + (random() - 0.5) * 46, nz = pz + (random() - 0.5) * 46, ny = py - 18 - random() * 30, q = en; v.push(px - rx * q, py, pz - rz * q, px + rx * q, py, pz + rz * q, nx, ny, nz); v.push(px + rx * q, py, pz + rz * q, nx + rx * q, ny, nz + rz * q, nx - rx * q * 0.6, ny, nz - rz * q * 0.6); if (!tur && random() < 0.22) shox(nx, nz, ny, en * 0.5, 1); px = nx; pz = nz; py = ny; } };
    shox(x0, z0, 420, w0, 0);
    chaqmoq ||= (() => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#dfe8ff', side: T.DoubleSide, fog: false, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); m.material.color.multiplyScalar(3); m.frustumCulled = false; G.scene.add(m); return m; })();
    chaqmoq.geometry.dispose(); chaqmoq.geometry = new T.BufferGeometry(); chaqmoq.geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    yorug = 1; setTimeout(() => momaqaldiroq(1 - d / 1600), 350 + d * 1.1);
  }
  function momaqaldiroq(k) {
    const S = G.sound, c = S.c; if (!c || !S.nb) return;
    const q = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = S.nb; s.loop = true; b.type = 'lowpass'; b.frequency.setValueAtTime(900, q); b.frequency.exponentialRampToValueAtTime(70, q + 2.6);
    g.gain.setValueAtTime(0.001, q); g.gain.linearRampToValueAtTime(0.55 * k, q + 0.06); g.gain.exponentialRampToValueAtTime(0.16 * k, q + 0.5); g.gain.linearRampToValueAtTime(0.28 * k, q + 0.8); g.gain.exponentialRampToValueAtTime(0.001, q + 3.4); s.connect(b); b.connect(g); g.connect(S.m); s.start(q, random() * 2); s.stop(q + 3.5);
  }
  function shamol(dt) { // yon shamol: tez ketayotganda sal suradi
    if (K?.k !== 'boron' || K.ozi || N.rejim?.now || app.maydon) return;
    const p = player(), v = p.speed; if (v < 12) return;
    const kuch = (sin(t * 0.9) + sin(t * 0.37 + 2)) * 0.9 * min(1, v / 40), a = t * 0.05; p.vx += cos(a) * kuch * dt; p.vz += sin(a) * kuch * dt;
  }

  addEventListener('shuto', () => {
    G = N.g; app = N.app; player = N.player; T = G.THREE;
    kulrang = new T.Color('#4d5d7c');
    belgi = N.add('<div id="nxkecha" hidden></div>');
    const { update } = app.sky, sky = app.sky;
    sky.update = function yangila(dt, ...a) { const r = update.call(this, dt, ...a); ob(dt || 0); return r; };
    N.on('keyin', shamol);
    N.on('keyin', () => { const y = !K || N.race.active; if (belgi.hidden !== y) belgi.hidden = y; });      // poygada yo'l ko'rsatkichini to'smasin
    N.on('sinx', (d) => { if (d.kecha) { if (K?.sinov) N.kecha(null); N.kecha(d.kecha.k); } else if (K && !K.sinov) N.kecha(null); });
    addEventListener('keydown', (e) => { if (e.code !== 'KeyZ' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.target.tagName === 'INPUT' || app.ui === 'map') return; keyingi(); });
    const eski = N.menu;
    N.menu = (rows) => { eski?.(rows); rows.splice(8, 0, ['Radio', nomi(), 'Z', keyingi]); };
    N.musobaqaKarta((D) => {
      const q = D.keyingi, nom = (k) => (k === 'boron' ? "Bo'ron" : 'Tuman');
      return N.karta("Bo'ron va tuman kechasi", `Chorshanba va shanba — bo'ron, juma va yakshanba — tuman: soat 19:00 dan 23:00 gacha. Shu payt shahardagi hamma pul ×${N.data.kecha.kop}.`, D.kecha ? `Hozir: ${nom(D.kecha.k)} kechasi!` : q.k ? `Keyingisi: ${nom(q.k)} — ${q.kun}, ${q.soat}` : '', D.kecha ? '' : '<button data-a="kecha" data-k="boron">BO\'RONNI KO\'RISH</button><button data-a="kecha" data-k="tuman">TUMANNI KO\'RISH</button>');
    }, (a, k) => { if (a !== 'kecha') return undefined; N.close(); N.kecha(null); N.kecha(k, 60); return null; });
    // Radio o'tgan safar yoqilgan bo'lsa — birinchi bosishda davom etadi
    const old = +(localStorage.getItem('neon.radio') ?? -1);
    if (old >= 0) { const yoq = () => { removeEventListener('keydown', yoq); removeEventListener('pointerdown', yoq); qoy(old, true); }; addEventListener('keydown', yoq); addEventListener('pointerdown', yoq); }
  });
})();
