// Do'stlar bilan birga (game_dostlar.py bilan ishlaydi): hamma quradigan minora, birga musiqa, do'stlar albomi va
// surat tanlovi, rahmat aytish, klanlar reytingi. game.js dagi QOSH ro'yxati orqali ulanadi.

let C = null, W = null;
const S = { no: 0, n: 0, qavat: 0, m: null, y: '', uchgan: [], band: 0, surat: null, sabab: 0 };
const fmt = (n) => C.formatNumber(n);
const post = (url, body, ok) => C.twPost(`/api/game/ds/${url}`, body || {}, ok);
const OY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const vaqt = (t) => { const d = new Date(t * 1000); return `${d.getDate()}-${OY[d.getMonth()]}`; };

// =====================================================================
//  Minora: tayyor qavatlar, qurilayotgan qavatning g'ishtlari, kran
// =====================================================================
const GISHT_TOMON = 15;                                          // har tomonda 15 ta g'isht (jami 60)
function gishtJoyi(i) {
  const B = W.bino, t = Math.floor(i / GISHT_TOMON), k = (i % GISHT_TOMON) - (GISHT_TOMON - 1) / 2, u = k * (B.w / GISHT_TOMON), c = B.w / 2 - 3;
  return t === 0 ? [u, -c, 0] : t === 1 ? [c, u, 1] : t === 2 ? [-u, c, 0] : [-c, -u, 1];
}
export function init(ctx) {
  C = ctx;
  W = C.world().ds;
  if (!W || S.g) return;
  const { THREE, scene, mat, placeSign, box, cyl } = C, B = W.bino, g = new THREE.Group();
  g.position.set(B.x, 0, B.y);
  const poydevor = box(B.w + 60, 3, B.h + 60, mat('#8b949e', { roughness: 0.95 }), 0, 1.5, 0);
  poydevor.receiveShadow = true;
  S.oyna = new THREE.InstancedMesh(new THREE.BoxGeometry(B.w - 6, B.qavat_h - 4, B.h - 6), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.18, metalness: 0.55, emissive: '#1b3a5c', emissiveIntensity: 0.35 }), W.qavatlar);
  S.plita = new THREE.InstancedMesh(new THREE.BoxGeometry(B.w + 4, 4, B.h + 4), mat('#e5e7eb', { roughness: 0.7 }), W.qavatlar);
  const M = new THREE.Matrix4(), rang = new THREE.Color();
  for (let i = 0; i < W.qavatlar; i += 1) {
    M.makeTranslation(0, 3 + i * B.qavat_h + (B.qavat_h - 4) / 2, 0); S.oyna.setMatrixAt(i, M);
    M.makeTranslation(0, 3 + (i + 1) * B.qavat_h - 2, 0); S.plita.setMatrixAt(i, M);
    S.oyna.setColorAt(i, rang.setHSL(0.52 + (i % 10) * 0.014, 0.55, 0.42 + (i % 2) * 0.08));
  }
  S.gisht = new THREE.InstancedMesh(new THREE.BoxGeometry(B.w / GISHT_TOMON - 0.8, B.qavat_h - 5, 6), mat('#c2532d', { roughness: 0.9 }), W.kerak);
  [S.oyna, S.plita, S.gisht].forEach((m) => { m.count = 0; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; });
  // Kran: minora bilan birga balandlaydi
  const sariq = mat('#f5b301', { roughness: 0.6 }), kran = new THREE.Group();
  S.ustun = box(12, 1, 12, sariq, 0, 0.5, 0);
  S.boshi = new THREE.Group();
  S.boshi.add(box(230, 8, 8, sariq, 75, 0, 0), box(26, 20, 20, mat('#64748b'), -44, -8, 0), box(18, 18, 18, mat('#1f2937'), 0, -12, 12), cyl(0.8, 0.8, 60, mat('#111827'), 150, -34, 0, 6), box(12, 8, 8, mat('#c2532d'), 150, -66, 0));
  kran.add(S.ustun, S.boshi);
  kran.position.set(-B.w / 2 - 50, 3, -B.h / 2 - 10);
  g.add(poydevor, S.oyna, S.plita, S.gisht, kran);
  // G'isht uyumi (olinadigan joy)
  const uyum = new THREE.InstancedMesh(new THREE.BoxGeometry(12, 6, 6), S.gisht.material, 40);
  for (let i = 0; i < 40; i += 1) { M.makeTranslation(-60 + (i % 5) * 13, 6 + Math.floor(i / 10) * 6.4, B.h / 2 + 46 + (Math.floor(i / 5) % 2) * 7); uyum.setMatrixAt(i, M); }
  uyum.castShadow = true;
  g.add(uyum);
  S.belgi = placeSign("🏗️ BIRGA QURAMIZ", 260, 30, '#b45309', 20, 62, B.h / 2 + 60);
  g.add(S.belgi);
  scene.add(g);
  S.g = g;
  S.uchGeo = S.gisht.geometry;
  chiz();
}
function chiz() {
  if (!S.g) return;
  const { THREE } = C, B = W.bino, q = Math.floor(S.n / W.kerak), r = S.n % W.kerak, M = new THREE.Matrix4(), R = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), bir = new THREE.Vector3(1, 1, 1), y = 3 + q * B.qavat_h + (B.qavat_h - 5) / 2;
  S.oyna.count = S.plita.count = Math.min(q, W.qavatlar);
  for (let i = 0; i < r; i += 1) { const [x, z, b] = gishtJoyi(i); S.gisht.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), R.setFromAxisAngle(Y, b ? Math.PI / 2 : 0), bir)); }
  S.gisht.count = r;
  S.gisht.instanceMatrix.needsUpdate = true;
  const kb = (q + 1) * B.qavat_h + 70;
  S.ustun.scale.y = kb; S.ustun.position.y = kb / 2; S.boshi.position.y = kb;
  if (S.qavat !== q) { S.qavat = q; C.rebuildSolids(); }
}
export const solids = () => (W ? [{ x: W.bino.x - W.bino.w / 2, y: W.bino.y - W.bino.h / 2, w: W.bino.w, h: W.bino.h, top: Math.max(26, (S.qavat + 1) * W.bino.qavat_h) }] : []);

function gishtQoy() {
  const now = performance.now(), me = C.me();
  if (now - S.band < 1900) return;
  S.band = now;
  C.doAct?.('bow');
  post('gisht', {}, (d) => {
    const { THREE, scene } = C, B = W.bino, i = Math.max(0, d.bino.q - 1), [x, z, b] = gishtJoyi(i), m = new THREE.Mesh(S.uchGeo, S.gisht.material);
    m.rotation.y = b ? Math.PI / 2 : 0;
    scene.add(m);
    S.uchgan.push({ m, t0: performance.now(), a: [me.x, 40, me.y], b: [B.x + x, 3 + d.bino.qavat * B.qavat_h + 8, B.y + z], bino: d.bino });
    C.sound?.pop?.();
    if (d.text) C.toast(d.text, 'success');
  });
}

// =====================================================================
//  O'yin bilan bog'lanish
// =====================================================================
export function sync(data) {
  const d = data.ds;
  if (!d || !C) return;
  if (d.b[0] !== S.no || d.b[1] !== S.n) { S.no = d.b[0]; S.n = d.b[1]; if (!S.uchgan.length) chiz(); }
  S.y = d.y;
  if (d.m && (!S.m || S.m.id !== d.m.id || S.m.t0 !== d.m.t0)) C.toast(`🎧 ${d.m.ega}: ${['Mahalla', 'Chill', 'Tezlik', 'Doira'][d.m.k]} kuyi`);
  S.m = d.m;
  C.birgaTingla(d.m);
}
export function step(dt) {
  if (!S.g) return;
  S.boshi.rotation.y += dt * 0.12;
  for (let i = S.uchgan.length - 1; i >= 0; i -= 1) {
    const u = S.uchgan[i], k = (performance.now() - u.t0) / 700;
    if (k >= 1) { C.scene.remove(u.m); S.uchgan.splice(i, 1); S.no = u.bino.no; S.n = Math.max(S.n, u.bino.n); chiz(); continue; }
    u.m.position.set(u.a[0] + (u.b[0] - u.a[0]) * k, u.a[1] + (u.b[1] - u.a[1]) * k + Math.sin(k * Math.PI) * 60, u.a[2] + (u.b[2] - u.a[2]) * k);
  }
}
export function spot(car) {
  if (car || !W) return null;
  const me = C.me(), B = W.bino;
  if (Math.hypot(me.x - B.x, me.y - B.y) > 190) return null;
  return { kind: 'fun', d: 1, text: `G'isht qo'yish 🧱 ${S.n % W.kerak}/${W.kerak} — ${Math.floor(S.n / W.kerak) + 1}-qavat`, act: gishtQoy };
}

// =====================================================================
//  Oynalar
// =====================================================================
function hub(body) {
  const { setHead, row2, sm, openTw, el } = C;
  setHead('users', 'Birga 🤝', "Do'stlar bilan qilinadigan ishlar");
  if (S.y) body.append(el('p', 'kitchen__ok', `🤝 Haftaning eng yordamchi odami: ${S.y}`));
  [['🏗️ Birga quriladigan minora', `${Math.floor(S.n / W.kerak)}-qavatgacha qurildi. Qavat eng ko'p g'isht qo'yganniki`, 'dsBino'],
    ['🎧 Birga musiqa eshitish', S.m ? `Hozir ${S.m.n} kishi eshityapti` : 'Hammada bir xil kuy bir vaqtda chalinadi', 'dsMusiqa'],
    ["📸 Do'stlar albomi", 'Suratlar va haftalik surat tanlovi', 'dsAlbom'],
    ['🙏 Rahmat aytish', 'Haftaning eng yordamchi odamini tanlaymiz', 'dsRahmat'],
    ['🏆 Klanlar reytingi', "O'qisangiz va qursangiz, klaningizga ball", 'dsKlan']].forEach(([t, i, v]) => body.append(row2(t, i, sm('navigation', 'Ochish', () => openTw(v)))));
}
function binoView(body, st) {
  const { setHead, row2, sm, el, actionBtn, twRe } = C, d = st.data;
  setHead('building', '🏗️ Birga quriladigan minora', "Shimoliy shaharda, hamma g'isht qo'yadi");
  if (!d) return;
  body.append(el('p', 'sheet-note', `${d.no}-minora: ${d.qavat} / ${d.jami} qavat. ${d.qavat + 1}-qavatga yana ${d.kerak - d.q} ta g'isht kerak. Siz ${d.men} ta qo'ygansiz.`),
    el('p', 'sheet-note', `Minora yonida F bosing: har g'ishtga ${fmt(d.pul)} so'm (bugun yana ${d.qoldi} tasiga). Qavat bitganda eng ko'p g'isht qo'ygan odam nomida bo'ladi.`),
    actionBtn('navigation', "Minoraga yo'l", () => { C.setGuide(W.bino.x, W.bino.y + 150, 'Minora'); C.closeSheet(); }, 'btn btn--primary btn--block'));
  const c = el('div', 'chips');
  [10, 50, 100].forEach((n) => c.append(sm('coins', `${n} ta: ${fmt(n * d.narx)}`, () => post('gisht', { olish: n }, (x) => { C.sound.cash(); C.toast(x.text, 'success'); S.no = x.bino.no; S.n = x.bino.n; chiz(); C.TW_LOAD_RE(st); }), false)));
  body.append(el('h3', 'life-h3', "Tayyor g'isht olib qo'yish"), c);
  if (d.top.length) body.append(el('h3', 'life-h3', 'Eng yaxshi quruvchilar'));
  d.top.forEach((t, i) => body.append(row2(`${i + 1}. ${t.name}${t.men ? ' (siz)' : ''}`, `${fmt(t.n)} ta g'isht`)));
  if (d.egalar.length) {
    body.append(el('h3', 'life-h3', 'Qavatlar kimniki'));
    d.egalar.slice(0, st.hamma ? 50 : 6).forEach((e) => body.append(row2(`${e.q}-qavat`, e.name)));
    if (d.egalar.length > 6 && !st.hamma) body.append(actionBtn('navigation', "Hammasini ko'rish", () => { st.hamma = true; twRe(st); }, 'btn btn--ghost btn--block'));
  }
}
function musiqaView(body, st) {
  const { setHead, row2, sm, el } = C, d = st.data;
  setHead('mic', '🎧 Birga musiqa', 'Hammada bir vaqtda bir xil kuy');
  if (!d) return;
  const set = (x) => { st.data = x; S.m = x.men; C.birgaTingla(x.men); C.twRe(st); };
  if (d.men) body.append(el('p', 'kitchen__ok', `Hozir: ${d.kuylar[d.men.k]} kuyi, ${d.men.n} kishi${d.ega ? ' (siz qo\'ydingiz)' : ''}`), sm('x', 'Chiqish', () => post('musiqa', { chiq: true }, set), false));
  body.append(el('h3', 'life-h3', d.ega ? 'Kuyni almashtirish' : "Kuy qo'yish"));
  const c = el('div', 'chips');
  d.kuylar.forEach((k, i) => { const b = el('button', `chip${d.men && d.ega && d.men.k === i ? ' is-on' : ''}`, ['🎶', '🌙', '⚡', '🥁'][i] + ' ' + k); b.type = 'button'; b.addEventListener('click', () => post('musiqa', { kuy: i }, set)); c.append(b); });
  body.append(c, el('p', 'sheet-note', "Do'stlaringizga xabar boradi. Ovoz chiqmasa, 🔈 tugmasini tekshiring."));
  const boshqa = d.xonalar.filter((x) => !x.men);
  if (boshqa.length) body.append(el('h3', 'life-h3', "Qo'shilish"));
  boshqa.forEach((x) => body.append(row2(`${x.dost ? '⭐ ' : ''}${x.ega}: ${x.nom}`, x.odam.join(', '), sm('mic', "Qo'shilish", () => post('musiqa', { id: x.id }, set)))));
}
function rahmatView(body, st) {
  const { setHead, row2, sm, el, twRe } = C, d = st.data;
  setHead('users', '🙏 Rahmat aytish', "Sizga yordam bergan odamga ayting");
  if (!d) return;
  body.append(el('p', 'sheet-note', `Bugun yana ${d.qoldi} kishiga rahmat ayta olasiz. Haftada eng ko'p odamdan rahmat olgan kishiga ${fmt(d.yutuq)} so'm beriladi.`));
  if (d.golib) body.append(el('p', 'kitchen__ok', `O'tgan hafta: ${d.golib} 🏅`));
  if (d.men.length) body.append(el('p', 'kitchen__ok', `Sizga aytilgan: ${d.men.map((m) => `«${m.sabab}» × ${m.n}`).join(', ')}`));
  d.top.forEach((t, i) => body.append(row2(`${['🥇', '🥈', '🥉'][i] || `${i + 1}.`} ${t.name}${t.men ? ' (siz)' : ''}`, `${t.odam} kishi rahmat aytdi`)));
  body.append(el('h3', 'life-h3', 'Nima uchun?'));
  const c = el('div', 'chips');
  d.sabab.forEach((s, i) => { const b = el('button', `chip${S.sabab === i ? ' is-on' : ''}`, s); b.type = 'button'; b.addEventListener('click', () => { S.sabab = i; twRe(st); }); c.append(b); });
  body.append(c, el('h3', 'life-h3', 'Kimga?'));
  d.odam.slice(0, st.hamma ? 500 : 12).forEach((o) => body.append(row2(`${o.dost ? '⭐ ' : ''}${o.name}`, o.aytdi ? 'Bugun aytdingiz' : '', ...(o.aytdi || !d.qoldi ? [] : [sm('check', 'Rahmat', () => post('rahmat', { key: o.key, sabab: S.sabab }, (x) => { C.sound.right?.(); C.toast(`🙏 ${o.name}ga rahmat aytdingiz`, 'success'); st.data = x; twRe(st); }))]))));
  if (d.odam.length > 12 && !st.hamma) body.append(C.actionBtn('users', 'Hammani ko\'rish', () => { st.hamma = true; twRe(st); }, 'btn btn--ghost btn--block'));
}
function klanView(body, st) {
  const { setHead, row2, el } = C, d = st.data;
  setHead('users', '🏆 Klanlar reytingi', 'Har dushanbada yangidan boshlanadi');
  if (!d) return;
  body.append(el('p', 'sheet-note', `Ball: mashq va testlar, minoraga g'isht, olingan rahmatlar. Hafta oxirida xazinaga: 1-o'rin ${fmt(d.yutuq[0])}, 2-o'rin ${fmt(d.yutuq[1])}, 3-o'rin ${fmt(d.yutuq[2])} so'm.`));
  if (!d.top.length) body.append(el('p', 'sheet-note', "Bu hafta hali hech kim ball yig'madi. Birinchi bo'ling!"));
  d.top.forEach((t, i) => { const r = row2(`${['🥇', '🥈', '🥉'][i] || `${i + 1}.`} [${t.tag}] ${t.name}`, `${fmt(t.n)} ball, ${t.odam} kishi`); if (t.men) r.classList.add('is-owned'); body.append(r); });
  if (d.azolar.length) { body.append(el('h3', 'life-h3', 'Klaningizda')); d.azolar.forEach((a) => body.append(row2(`${a.name}${a.men ? ' (siz)' : ''}`, `${a.n} ball`))); }
  if (!d.klan) body.append(el('p', 'sheet-note', "Siz klanda emassiz. Menyu → Klanlar: qo'shiling yoki o'zingiz tuzing."));
  if (d.otgan.length) body.append(el('h3', 'life-h3', "O'tgan hafta"), el('p', 'sheet-note', d.otgan.map((o, i) => `${i + 1}. ${o.name} (${o.n})`).join(', ')));
}

// ---- Suratlar ----
/** Ekrandagi sahnadan kichik JPEG (server chegarasidan oshmaydi). */
export function suratOl(renderer, scene, camera, max = 250 * 1024) {
  renderer.render(scene, camera);
  const a = renderer.domElement, k = Math.min(1, 960 / Math.max(a.width, a.height)), cv = document.createElement('canvas');
  cv.width = Math.round(a.width * k); cv.height = Math.round(a.height * k);
  cv.getContext('2d').drawImage(a, 0, 0, cv.width, cv.height);
  for (let q = 0.86; q > 0.3; q -= 0.1) { const u = cv.toDataURL('image/jpeg', q); if (u.length < max * 1.33) return u; }
  return cv.toDataURL('image/jpeg', 0.3);
}
function suratga(st) {
  C.closeSheet();
  [3, 2, 1].forEach((n, i) => setTimeout(() => C.toast(`📸 ${n}…`), i * 1000));
  setTimeout(() => { S.surat = suratOl(C.renderer, C.scene, C.camera); C.sound?.ding?.(); C.openTw('dsAlbom', { bet: st.bet }); }, 3000);
}
function suratKarta(st, s) {
  const { el } = C, k = el('figure', 'ds-surat'), i = el('img');
  i.src = `/api/surat/${s.id}.jpg`; i.alt = s.matn || `${s.kim} surati`; i.loading = 'lazy';
  const t = el('figcaption'), yur = el('button', `chip${s.yurak ? ' is-on' : ''}`, `❤️ ${s.n}`), amal = (b) => C.api(`/api/surat/${s.id}`, { method: 'POST', body: b }).then((x) => { st.data = x; C.twRe(st); }).catch(C.said);
  yur.type = 'button'; yur.disabled = s.men; yur.addEventListener('click', () => amal({ yurak: !s.yurak }));
  t.append(el('b', '', s.kim), el('span', '', s.matn), el('small', '', `${s.joy}, ${vaqt(s.at)}`), yur);
  if (s.men || st.data.staff) { const o = el('button', 'chip', "O'chirish"); o.type = 'button'; o.addEventListener('click', () => { if (window.confirm("Surat o'chirilsinmi?")) amal({ ochir: true }); }); t.append(o); }
  k.append(i, t);
  return k;
}
function albomView(body, st) {
  const { setHead, el, actionBtn, twRe } = C, d = st.data;
  setHead('users', "📸 Do'stlar albomi", 'Suratlar va haftalik tanlov');
  if (S.surat) {
    const f = el('form', 'ds-yangi'), i = el('img'), m = el('input', 'input-plain');
    i.src = S.surat; i.alt = 'Yangi surat'; m.maxLength = 80; m.placeholder = 'Surat nomi (ixtiyoriy)'; m.setAttribute('aria-label', 'Surat nomi');
    const yubor = (tanlov) => { if (st.band) return; st.band = true; C.api('/api/surat', { method: 'POST', body: { rasm: S.surat, matn: m.value, joy: 'mahalla', tanlov } }).then((x) => { S.surat = null; C.toast(x.text, 'success'); st.bet = tanlov ? 1 : 0; C.TW_LOAD_RE(st); }).catch((e) => { C.said(e); }).finally(() => { st.band = false; }); };
    f.addEventListener('submit', (e) => { e.preventDefault(); yubor(false); });
    f.append(i, m, actionBtn('check', 'Albomga', () => yubor(false)), actionBtn('star', 'Tanlovga', () => yubor(true), 'btn btn--ghost'), actionBtn('x', 'Kerak emas', () => { S.surat = null; twRe(st); }, 'btn btn--ghost'));
    body.append(f);
  } else body.append(actionBtn('star', '📸 Surat olish (3 soniya)', () => suratga(st), 'btn btn--primary btn--block'));
  if (!d) return;
  const c = el('div', 'chips');
  [`Do'stlar (${d.albom.length})`, `Hafta tanlovi (${d.tanlov.length})`].forEach((n, i) => { const b = el('button', `chip${(st.bet || 0) === i ? ' is-on' : ''}`, n); b.type = 'button'; b.addEventListener('click', () => { st.bet = i; twRe(st); }); c.append(b); });
  body.append(c);
  if (st.bet) {
    body.append(el('p', 'sheet-note', `Eng ko'p yurak olgan suratlar: ${d.yutuq.map(fmt).join(', ')} so'm. Dushanbada yangi tanlov.`));
    if (d.otgan.length) body.append(el('p', 'kitchen__ok', `O'tgan hafta: ${d.otgan.map((o, i) => `${['🥇', '🥈', '🥉'][i]} ${o.kim}`).join(', ')}`));
  }
  const r = st.bet ? d.tanlov : d.albom, g = el('div', 'ds-suratlar');
  r.forEach((s) => g.append(suratKarta(st, s)));
  body.append(r.length ? g : el('p', 'sheet-note', st.bet ? 'Hali surat yo\'q. Birinchi bo\'lib qo\'ying!' : "Hali surat yo'q. Sizning va do'stlaringizning suratlari shu yerda turadi."));
}

export const TW_LOAD = {
  dsBino: (st) => C.twLoad(st, '/api/game/ds/bino'), dsMusiqa: (st) => C.twLoad(st, '/api/game/ds/musiqa'), dsRahmat: (st) => C.twLoad(st, '/api/game/ds/rahmat'),
  dsKlan: (st) => C.twLoad(st, '/api/game/ds/klan'), dsAlbom: (st) => C.twLoad(st, '/api/surat'),
};
export const TW_VIEWS = { dsHub: hub, dsBino: binoView, dsMusiqa: musiqaView, dsRahmat: rahmatView, dsKlan: klanView, dsAlbom: albomView };
export const joylar = () => [["🏗️ Hamma birga quradigan minora", "Shimoliy shaharda g'isht qo'ying", () => C.openTw('dsBino')]];
export const kafel = (tile) => tile('users', 'Birga 🤝', "Minora, musiqa, albom, rahmat, klanlar reytingi", () => C.openTw('dsHub'));
