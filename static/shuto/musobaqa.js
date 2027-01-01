// Neon shahar musobaqalari: haftalik chempionat, 60 soniyalik drift, arvoh bilan poyga, mashinalar ko'rgazmasi
// va surat tanlovi. rejim.js ustiga quriladi; jadval, ovoz va mukofotlar serverda: py/game_neon2.py, game_dostlar.py
(() => {
  const N = window.neon, $ = (s) => document.querySelector(s);
  const { sin, cos, abs, min, max, hypot, atan2, round, floor, ceil, PI } = Math;
  const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), wrap = (a) => atan2(sin(a), cos(a)), ball = (v) => round(v).toLocaleString('ru');
  let G, app, race, player, T;

  // =========================================================================
  //  Drift: 60 soniya, hamma ball haftalik jadvalga
  // =========================================================================
  const SEK = 60;
  let F = null;
  function drift() {
    const p = player(), j = N.yolga(p.x, p.z, p.h), h = j.d * PI / 2;
    if (!N.rejim.och({ id: 'drift60', nom: 'Drift musobaqasi', holat: 7, kadr: driftKadr, keyin: driftKeyin, yana: drift, yop: () => { F = null; } })) return;
    app.travel(j.x, j.z, h, 'Drift'); p.place(j.x, j.z, h); G.rig.snap(p); N.fill(0.5);
    F = { go: 3, t: 0, ball: 0, mult: 1, kut: 9, id: null };
    N.say('60 soniya', "Probel bilan sirpaning: uzoq drift — ×3 gacha");
  }
  function driftKadr(dt) {
    if (F.go > 0) {
      const a = ceil(F.go); F.go -= dt; const b = ceil(F.go);
      if (a !== b) { G.hud.count(b > 0 ? b : 'DRIFT!'); G.sound.ev(b > 0 ? 'beep' : 'go'); if (b <= 0) F.id = N.oyin.boshla('drift60'); }
      N.rejim.toxta(); return;
    }
    if (F.tugadi) { N.rejim.toxta(); return; }
    F.t += dt;
  }
  function driftKeyin(dt) {
    const p = player(), q = max(0, SEK - F.t);
    if (F.go <= 0 && !F.tugadi) {
      if (p.slip > 0.24 && p.speed > 7) { F.ball += min(880, min(p.speed, 27) * min(1, p.slip * 1.15) * 11 * F.mult) * dt; F.mult = min(3, F.mult + dt * 0.32); F.kut = 0; } else if ((F.kut += dt) > 1.3) F.mult = 1;
      if (p.hit > 0.3) F.mult = 1;
      N.rejim.hud({ b: ball(F.ball), s: `×${F.mult.toFixed(1)} · ${ceil(q)} soniya`, p: q / SEK, rang: F.kut === 0 ? '#ff5d92' : '' });
      if (q < 5 && ceil(q) !== F.oxir) { F.oxir = ceil(q); if (F.oxir) G.sound.ev('beep'); }
      if (!q) driftTugadi();
    }
  }
  async function driftTugadi() {
    F.tugadi = true; G.sound.ev('finish');
    const me = F, d = await N.oyin.tugat(F.id, { ball: round(F.ball) });
    if (F !== me) return;
    N.rejim.natija({ katta: `${ball(me.ball)} BALL`, satr: d?.place ? `Haftalik jadvalda ${d.place}-o'rin${d.better ? " — yangi natijangiz!" : ''}` : '', pay: d?.pay });
    if (d?.place === 1 && d.better) N.cheer(); else if (d?.better) N.burst('🔥', 6);
  }

  // =========================================================================
  //  Arvoh: o'zingizning (yoki 1-o'rinning) eng yaxshi poygasi yoningizda ketadi
  // =========================================================================
  const TURLAR = { men: "O'zim", top: "1-o'rin", yoq: "O'chiq" };
  let tur = localStorage.getItem('neon.arvoh') || 'men', A = null, iz = null, hologram, farq;
  if (!TURLAR[tur]) tur = 'men';
  const arvohTanla = (k) => { tur = k; localStorage.setItem('neon.arvoh', k); if (k === 'yoq') arvohOl(); };
  function arvohOl() { if (A) { G.scene.remove(A.m.root); A = null; } farq.hidden = true; }
  N.on('poyga', ({ show, solo }) => {
    arvohOl(); iz = null;
    if (show) return;
    iz = [];
    if (solo || tur === 'yoq') return;
    const ev = N.evId(), path = race.path;
    N.api(`/api/neon/arvoh?ev=${encodeURIComponent(ev)}`).then((d) => {
      const a = tur === 'top' ? d.top : d.men || null;
      if (!a || a.izi.length < 12 || N.evId() !== ev || !race.active || N.show) return;
      const m = new G.OwnCar(0, '#4ff5e0', { q: 0.4 }, a.car || { id: 'bmwm5', style: 'sedan', name: '', color: '#4ff5e0', tune: {} }), n = a.izi.length / 3, s = [];
      const boya = () => m.root.traverse((o) => { if (o.isMesh) { o.material = hologram; o.castShadow = false; } else if (o.isSprite) o.visible = false; });
      boya(); m.ready?.then(boya); m.root.visible = false; G.scene.add(m.root);
      for (let i = 0, was = 0; i < n; i += 1) { // har nuqtasi yo'lning qayerida: vaqt farqini shundan bilamiz
        let b = 1e9, bs = was; for (let q = was; q < was + 46; q += 2) { const w = G.at(path, q), e = hypot(w.x - a.izi[i * 3] / 10, w.z - a.izi[i * 3 + 1] / 10); if (e < b) { b = e; bs = q; } if (q > path.len) break; }
        was = bs; s.push(bs);
      }
      A = { m, izi: a.izi, n, s, t: a.t, kim: a.men ? "O'zingiz" : a.n };
      N.say(`Arvoh: ${A.kim}`, app.fmt(a.t));
    }).catch(() => {});
  });
  const nuqta = (a, t) => { const i = clamp(t / 0.25, 0, a.n - 1.001), k = floor(i), f = i - k, v = a.izi, q = k * 3, l = (o, d) => (v[q + o] + (v[q + 3 + o] - v[q + o]) * f) / d; return { x: l(0, 10), z: l(1, 10), h: v[q + 2] / 100 + wrap((v[q + 5] - v[q + 2]) / 100) * f }; };
  function arvohKeyin(dt) {
    if (iz && race.active && race.state === 'race') { const p = player(); while (iz.length / 3 * 0.25 <= race.t && iz.length < 3900) iz.push(round(p.x * 10), round(p.z * 10), round(wrap(p.h) * 100)); }
    if (!A) return;
    if (!race.active || race.show) { arvohOl(); return; }
    const t = race.state === 'race' || race.state === 'done' ? race.t : 0, o = nuqta(A, t), r = A.m.root, p = player(), old = r.position, yur = hypot(o.x - old.x, o.z - old.z), d = hypot(o.x - p.x, o.z - p.z);
    r.visible = d < 260; r.position.set(o.x, 0, o.z); r.rotation.y = -o.h; if (yur < 20) A.m.spin(yur / 0.355, 0);
    hologram.uniforms.k.value = clamp(d / 9, 0.25, 1); hologram.uniforms.t.value += dt;
    if (race.state !== 'race') return;
    let i = A.i || 0; while (i < A.n - 1 && A.s[i + 1] <= race.s) i += 1; A.i = i;
    const f = race.t - (i + clamp((race.s - A.s[i]) / max(0.1, (A.s[i + 1] ?? A.s[i] + 1) - A.s[i]))) * 0.25, matn = `${f > 0 ? '+' : '−'}${abs(f).toFixed(1)} s`;
    if (farq.hidden || farq.dataset.t !== matn) { farq.hidden = false; farq.dataset.t = matn; farq.innerHTML = `<small>ARVOH · ${N.esc(A.kim)}</small><b class="${f > 0 ? 'x' : ''}">${matn}</b>`; }
  }
  N.on('natija', (r, d) => { if (r.better && iz?.length >= 12) N.api('/api/neon/arvoh', { ev: N.evId(), t: d.t, izi: iz }).catch(() => {}); iz = null; });
  N.on('ozod', () => { iz = null; if (A) arvohOl(); });

  // =========================================================================
  //  Mashinalar ko'rgazmasi: Suzaku Arena'da, kamera mashinalarni aylanib chiqadi
  // =========================================================================
  const JOY = 8;
  let K = null, sahna = null, kBar;
  const supa = (i) => { const a = N.data.arena, u = (i / JOY) * PI * 2 - PI / 2; return { x: a.x + cos(u) * 15.5, z: a.z + sin(u) * 11, y: a.y || 0.43, u }; };
  function sahnaYasa() {
    const g = new G.G(), o = new T.Group();
    for (let i = 0; i < JOY; i += 1) { const s = supa(i); g.set('#151b2b', 0, 0.25); g.cyl(3.5, 3.35, 0.34, 40, s.x, s.y, s.z); g.set(i % 2 ? '#ff5d92' : '#2ff5dc', 2.3, 0.4); g.cyl(3.56, 3.56, 0.07, 40, s.x, s.y + 0.2, s.z); g.set('#202840', 0, 0.3); g.cyl(3.3, 3.3, 0.03, 40, s.x, s.y + 0.34, s.z); }
    o.add(N.kit(g)); G.scene.add(o); sahna = { o };
  }
  async function korgazma() {
    const p = player(), a = N.data.arena;
    if (!N.rejim.och({ id: 'korgazma', nom: "Mashinalar ko'rgazmasi", holat: 6, hudsiz: true, kamera0: 0, kadr: () => N.rejim.toxta(), maydon: () => { p.vx = p.vz = 0; }, kamera: kKamera, tugma: kTugma, yop: () => { for (const m of K.ms.values()) G.scene.remove(m.root); K = null; sahna.o.visible = false; kBar.hidden = true; } })) return;
    if (!sahna) sahnaYasa();
    sahna.o.visible = true;
    app.travel(a.x, a.z, 0, 'Suzaku Arena'); p.place(a.x, a.z, 0); p.model.root.visible = false;
    K = { rows: [], i: 0, ms: new Map(), a: 0, x: null };
    kBar.hidden = false; kChiz();
    try { kYoz(await N.api('/api/neon/korgazma')); } catch (e) { N.say(e.message, ''); }
  }
  function kYoz(d) {
    if (!K) return;
    const eski = K.rows[K.i]?.k; K.qoldi = d.qoldi;
    if (!K.tartib) K.tartib = d.rows.slice(0, JOY).map((r) => r.k); else for (const r of d.rows) if (!K.tartib.includes(r.k) && K.tartib.length < JOY) K.tartib.push(r.k); // ovoz berganda joylari almashmasin
    const bor = new Map(d.rows.map((r) => [r.k, r])); K.rows = K.tartib.map((k) => bor.get(k)).filter(Boolean);
    K.i = max(0, K.rows.findIndex((r) => r.k === (K.ber || eski))); K.ber = null;
    K.rows.forEach((r, i) => {
      const imzo = JSON.stringify(r.car); let m = K.ms.get(r.k);
      if (m?.imzo !== imzo) { if (m) G.scene.remove(m.root); m = new G.OwnCar(0, (r.car.tune && r.car.tune.color) || r.car.color, { q: 0.7 }, r.car); m.imzo = imzo; G.scene.add(m.root); K.ms.set(r.k, m); }
      const s = supa(i); m.root.position.set(s.x, s.y + 0.37, s.z); m.root.rotation.y = -s.u + 0.9; m.root.visible = true;
    });
    kChiz();
  }
  function kChiz() {
    const r = K.rows[K.i], eng = max(0, ...K.rows.map((x) => x.ovoz));
    kBar.innerHTML = `<div class="o">${r ? `<button data-k="-1" aria-label="Oldingi">◀</button><p><small>${K.i + 1} / ${K.rows.length}${r.ovoz && r.ovoz === eng ? ' · OLDINDA' : ''}</small><b>${N.esc(r.car.name)}</b><span>${N.esc(r.n)}${r.men ? ' (siz)' : ''} · ❤ ${r.ovoz}</span></p><button data-k="1" aria-label="Keyingi">▶</button>` : "<p><small>BUGUNGI KO'RGAZMA</small><b>Hali bo'sh</b><span>Birinchi bo'lib mashinangizni qo'ying</span></p>"}</div>
      <div>${r && !r.men ? `<button class="${r.berdim ? '' : 'hot'}" data-k="ovoz">${r.berdim ? '❤ OVOZ BERDINGIZ' : `🤍 OVOZ BERISH (${K.qoldi ?? 3})`}</button>` : ''}<button data-k="qoy"${r ? '' : ' class="hot"'}>MASHINAMNI QO'YISH</button><button data-k="x"><k>X</k>CHIQISH</button></div>`;
  }
  async function kBos(k) {
    if (!K) return;
    if (k === 'x') { N.rejim.yop(); return; }
    if (k === '1' || k === '-1') { const n = K.rows.length; if (n) { K.i = (K.i + +k + n) % n; G.sound.ev('ui'); kChiz(); } return; }
    try {
      if (k === 'qoy') { const d = await N.api('/api/neon/korgazma', { car: N.ownId() }); if (K) K.ber = d.rows.find((r) => r.men)?.k; kYoz(d); N.say("Mashinangiz ko'rgazmada", "Kechasi 12 gacha ovoz yig'adi"); }
      if (k === 'ovoz' && K.rows[K.i]) { const d = await N.api('/api/neon/korgazma', { ovoz: K.rows[K.i].k }); kYoz(d); if (K?.rows[K.i]?.berdim) N.burst('❤️', 5); }
    } catch (e) { N.say(e.message, ''); }
  }
  const kTugma = (e) => { const k = { ArrowLeft: '-1', KeyA: '-1', ArrowRight: '1', KeyD: '1', Enter: 'ovoz', KeyE: 'ovoz' }[e.code]; if (k && !e.repeat) kBos(k); return !!k; };
  function kKamera(dt) {
    if (!K) return;
    const s = supa(K.i), a = N.data.arena, x = K.x ||= { x: a.x, z: a.z, y: a.y + 1 }, q = 1 - Math.exp(-3.2 * dt);
    K.a += dt * 0.22; x.x += (s.x - x.x) * q; x.z += (s.z - x.z) * q;
    const r = innerWidth < innerHeight ? 11 : 7.4, c = G.cam; c.position.set(x.x + sin(K.a) * r, a.y + 2.3 + sin(K.a * 0.7) * 0.5, x.z + cos(K.a) * r); c.lookAt(x.x, a.y + 0.75, x.z); c.fov = 46; c.updateProjectionMatrix(); c.updateMatrixWorld();
  }

  // =========================================================================
  //  Surat tanlovi: foto rejimidan to'g'ridan-to'g'ri yuboriladi
  // =========================================================================
  let rasm, SR = null;
  function ol() {
    G.render();
    const c = G.renderer.domElement, k = min(1, 1100 / max(c.width, c.height)), o = document.createElement('canvas'); o.width = round(c.width * k); o.height = round(c.height * k); o.getContext('2d').drawImage(c, 0, 0, o.width, o.height);
    let q = 0.86, d = o.toDataURL('image/jpeg', q); while (d.length > 480000 && q > 0.4) { q -= 0.12; d = o.toDataURL('image/jpeg', q); }
    rasm.innerHTML = `<section><small>SURAT TANLOVI</small><img alt="Suratingiz" src="${d}"><input maxlength="80" placeholder="Nomi (ixtiyoriy)" aria-label="Surat nomi"><p></p><div><button class="hot" data-k="ha">TANLOVGA YUBORISH</button><button data-k="yoq">BEKOR</button></div></section>`;
    rasm.hidden = false; rasm.data = d;
  }
  async function yubor() {
    const m = rasm.querySelector('p'), b = rasm.querySelector('.hot'); b.disabled = true; m.textContent = 'Yuborilyapti…';
    try { const r = await N.api('/api/surat', { rasm: rasm.data, matn: rasm.querySelector('input').value, joy: 'neon', tanlov: true }); rasm.hidden = true; app.photo(false); SR = null; N.say("Surat tanlovga qo'yildi", String(r.text || '').replace(/^\S+\s/, '')); N.burst('📸', 5); } catch (e) { m.textContent = e.message; b.disabled = false; }
  }
  const suratlar = async () => { try { SR = await N.api('/api/surat'); } catch { SR = { tanlov: [] }; } N.draw(); };

  // =========================================================================
  //  «Musobaqa» bo'limi
  // =========================================================================
  const rasta = (i, n, v, me, izoh = '') => `<p class="rasta${me ? ' me' : ''}"><b>${i}</b><span>${N.esc(n)}</span>${izoh ? `<i>${izoh}</i>` : ''}<em>${v}</em></p>`;
  const KARTA = [];
  N.musobaqaKarta = (fn, act) => KARTA.push([fn, act]);
  function korinish() {
    const D = N.oyinD();
    if (!D) { N.oyinlar(); return '<p class="yoq">Yuklanmoqda…</p>'; }
    if (!SR) { SR = { tanlov: [] }; suratlar(); }
    const kun = ceil(D.qoldi / 86400), y = D.yutuq, oldin = (t) => { const r = D.otgan.find((o) => o.tur === t && o.orin === 1); return r ? ` · o'tgan hafta: ${N.esc(r.n)}` : ''; }, pullar = (t) => y[t].map((v) => N.som(v)).join(' / ');
    const kg = D.korgazma, g = D.kecha_g[0];
    return N.karta('Haftalik chempionat', `Hafta davomida 3 ta poyga. Har birida o'rningizga qarab ball: 25, 18, 15… Yig'indisi katta bo'lgan yutadi.`, `${kun} kun qoldi · mukofot: ${pullar('chempion')}${oldin('chempion')}`,
      D.chemp.evs.map((e, i) => `<button${e.men ? '' : ' class="hot"'} data-a="ev" data-k="${i}">${N.esc(e.ev)}${e.men ? ` · ${app.fmt(e.men)}` : ''}</button>`).join('') + D.chemp.rows.map((r, i) => rasta(i + 1, r.n, `${r.s} ball`, r.me, r.b.join(' + '))).join('') + (D.chemp.men && D.chemp.men.place > 6 ? rasta(D.chemp.men.place, 'Siz', `${D.chemp.men.s} ball`, true) : ''))
      + N.karta('Drift musobaqasi', "60 soniya ichida eng ko'p drift balli. Istalgan ko'chada boshlanadi.", `bugun mukofotli: ${D.left.drift60} ta · hafta mukofoti: ${pullar('drift')}${oldin('drift')}`,
        `<button class="hot" data-a="drift">60 SONIYA — BOSHLASH</button>${D.drift.rows.map((r, i) => rasta(i + 1, r.n, ball(r.v), r.me, N.esc(r.car || ''))).join('')}${D.drift.men && D.drift.men.place > 5 ? rasta(D.drift.men.place, 'Siz', ball(D.drift.men.v), true) : ''}`)
      + N.karta('Arvoh bilan poyga', "Yolg'iz poygada eng yaxshi natijangiz havorang arvoh bo'lib yoningizda ketadi. Uni quvib o'ting!", '', Object.entries(TURLAR).map(([k, t]) => `<button${tur === k ? ' class="hot"' : ''} data-a="arvoh" data-k="${k}">${t.toUpperCase()}</button>`).join(''))
      + N.karta("Mashinalar ko'rgazmasi", "Har kecha Suzaku Arena'da: mashinangizni qo'ying, boshqalarnikiga yurak bering. Yarim tunda g'olib aniqlanadi.", `mukofot: ${pullar('korgazma')}${g ? ` · kecha: ${N.esc(g.n)}` : ''}`,
        `<button class="hot" data-a="korgazma">KO'RGAZMAGA KIRISH${kg.rows.length ? ` · ${kg.rows.length} ta` : ''}</button>${kg.rows.slice(0, 3).map((r, i) => rasta(i + 1, r.car.name, `❤ ${r.ovoz}`, r.men, N.esc(r.n))).join('')}`)
      + N.karta('Surat tanlovi', "Foto rejimida chiroyli surat oling va «TANLOVGA» tugmasini bosing. Eng ko'p yurak yig'gan suratlar haftada yutadi.", SR.yutuq ? `mukofot: ${SR.yutuq.map((v) => N.som(v)).join(' / ')}` : '',
        `<button class="hot" data-a="foto">SURATGA OLISH</button><div class="suratlar">${SR.tanlov.slice(0, 12).map((s) => `<figure><img loading="lazy" alt="${N.esc(s.matn || 'Surat')}" src="/api/surat/${s.id}.jpg"><figcaption><span>${N.esc(s.matn || s.kim)}<small>${N.esc(s.kim)}${s.joy ? ` · ${N.esc(s.joy)}` : ''}</small></span><button data-a="yurak" data-k="${s.id}"${s.men ? ' disabled' : ''}>${s.yurak ? '❤' : '🤍'} ${s.n}</button></figcaption></figure>`).join('')}</div>`)
      + KARTA.map(([fn]) => fn(D)).join('');
  }
  N.tab('musobaqa', 'Musobaqa', korinish, async (a, k) => {
    const D = N.oyinD();
    if (a === 'drift') return drift();
    if (a === 'korgazma') return korgazma();
    if (a === 'arvoh') { arvohTanla(k); return N.draw(); }
    if (a === 'foto') { N.close(); return app.photo(true); }
    if (a === 'ev') { const e = D.chemp.evs[+k].ev; N.rejim.yop(false); if (!N.pick(e)) return N.note("Bu poyga topilmadi", true); N.close(); return app.act.race(); }
    if (a === 'yurak') { const s = SR.tanlov.find((q) => q.id === +k); if (!s) return null; SR = await N.api(`/api/surat/${s.id}`, { yurak: !s.yurak }); return N.draw(); }
    for (const [, act] of KARTA) { const r = act?.(a, k); if (r !== undefined) return r; }
    return null;
  });
  N.drift = drift; N.korgazma = korgazma;

  addEventListener('shuto', () => {
    G = N.g; app = N.app; race = N.race; player = N.player; T = G.THREE;
    hologram = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 1 }, t: { value: 0 } },
      vertexShader: '#include <common>\nvarying vec3 n, w; void main(){\n#include <beginnormal_vertex>\n#include <begin_vertex>\nvec4 q = vec4(transformed, 1.); vec3 o = objectNormal;\n#ifdef USE_INSTANCING\nq = instanceMatrix * q; o = mat3(instanceMatrix) * o;\n#endif\nn = normalize(normalMatrix * o); vec4 v = modelViewMatrix * q; w = v.xyz; gl_Position = projectionMatrix * v; }',
      fragmentShader: 'varying vec3 n, w; uniform float k, t; void main(){ float e = 1. - abs(dot(normalize(n), normalize(-w))); float l = .75 + .25 * sin(w.y * 42. - t * 9.); gl_FragColor = vec4(vec3(.18, .95, .88) * (.05 + pow(e, 1.8) * .62) * l * k, 1.); }' });
    farq = N.add('<div id="nxarv" hidden></div>');
    kBar = N.add('<div id="nxkor" hidden></div>');
    rasm = N.add('<div id="nxrasm" hidden></div>');
    kBar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { b.blur(); kBos(b.dataset.k); } });
    rasm.addEventListener('click', (e) => { const k = e.target.closest('button')?.dataset.k; if (k === 'ha') yubor(); if (k === 'yoq') rasm.hidden = true; });
    for (const t of ['keydown', 'keyup']) rasm.addEventListener(t, (e) => { e.stopPropagation(); if (t === 'keydown' && e.code === 'Enter') yubor(); if (t === 'keydown' && e.code === 'Escape') rasm.hidden = true; });
    $('#pho .d')?.insertAdjacentHTML('afterbegin', '<button data-tanlov="1">TANLOVGA</button>');
    $('#pho')?.addEventListener('click', (e) => { if (e.target.closest('[data-tanlov]')) { e.stopPropagation(); e.target.blur?.(); ol(); } }, true);
    N.on('keyin', arvohKeyin);
    const eski = N.menu;
    N.menu = (rows) => { eski?.(rows); rows.splice(6, 0, ['Musobaqalar: chempionat, drift', '', '', () => { N.oyinlar(); SR = null; N.open('musobaqa'); }], ['Arvoh bilan poyga', TURLAR[tur], '', () => { const k = Object.keys(TURLAR); arvohTanla(k[(k.indexOf(tur) + 1) % 3]); }]); };
  });
})();
