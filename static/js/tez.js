// Rust'da yozilgan tez hisoblar (rust/ papkasi -> static/rust/oyin.wasm): bilyard, shaxmat va shashka AI'si.
// window.Tez.* — brauzer WebAssembly'ni ochmasa xato qaytaradi, chaqiruvchi o'zining JS hisobiga o'tadi.
(() => {
  const url = document.currentScript.dataset.wasm;
  const VERSIYA = 2;
  let kod = null;
  const yukla = () => {
    if (!kod) kod = fetch(url).then((r) => { if (!r.ok) throw new Error(`wasm ${r.status}`); return r.arrayBuffer(); }).then((b) => WebAssembly.compile(b));
    return kod;
  };

  // ---- Shaxmat va shashka: alohida oqimda o'ylaydi, sahifa qotib qolmaydi
  const ISHCHI = `let w = null;
    onmessage = async (e) => {
      const { id, kod, ish, taxta, args } = e.data;
      try {
        if (kod) w = (await WebAssembly.instantiate(kod, {})).exports;
        const joy = w.oyin_xotira(), m = new Uint8Array(w.memory.buffer);
        m.set(taxta, joy);
        const n = w[ish](joy, ...args);
        postMessage({ id, n, javob: Array.from(new Uint8Array(w.memory.buffer, joy, 128)) });
      } catch (x) { postMessage({ id, xato: String(x) }); }
    };`;
  let ishchi = null, raqam = 0;
  const kutgan = new Map();
  const yiqildi = (x) => { kutgan.forEach((k) => k.rad(new Error(x))); kutgan.clear(); if (ishchi) ishchi.w.terminate(); ishchi = null; };
  async function sora(ish, taxta, args, kut = 15000) {
    const k = await yukla();
    let yangi = null;
    if (!ishchi) {
      const u = URL.createObjectURL(new Blob([ISHCHI], { type: 'text/javascript' }));
      ishchi = { w: new Worker(u) };
      URL.revokeObjectURL(u);
      ishchi.w.onmessage = (e) => { const q = kutgan.get(e.data.id); if (!q) return; kutgan.delete(e.data.id); if (e.data.xato) q.rad(new Error(e.data.xato)); else q.ha(e.data); };
      ishchi.w.onerror = (e) => yiqildi(e.message || 'oqim ochilmadi');
      yangi = k;
    }
    raqam += 1;
    const id = raqam;
    return new Promise((ha, rad) => {
      const t = setTimeout(() => { if (kutgan.has(id)) yiqildi('juda uzoq'); }, kut);
      kutgan.set(id, { ha: (d) => { clearTimeout(t); ha(d); }, rad: (x) => { clearTimeout(t); rad(x); } });
      ishchi.w.postMessage({ id, kod: yangi, ish, taxta, args });
    });
  }
  const urug = () => Math.floor(Math.random() * 0x7fffffff);

  const DONA = { P: 1, N: 2, B: 3, R: 4, Q: 5, K: 6 };
  async function shaxmat(st, daraja) {
    const taxta = Uint8Array.from(st.b, (p) => (p ? DONA[p[1]] + (p[0] === 'b' ? 8 : 0) : 0)), c = st.castle;
    const { n } = await sora('shaxmat_yur', taxta, [st.turn === 'w' ? 1 : 0, (c.wK ? 1 : 0) | (c.wQ ? 2 : 0) | (c.bK ? 4 : 0) | (c.bQ ? 8 : 0), st.ep, daraja, urug()]);
    return n < 0 ? null : { from: n & 63, to: n >> 6 };
  }
  async function shashka(taxta, kim, daraja) {
    const { n, javob } = await sora('shashka_yur', Uint8Array.from(taxta), [kim, daraja, urug()]);
    return Array.from({ length: n }, (_, k) => ({ from: javob[64 + k * 3], to: javob[65 + k * 3], cap: javob[66 + k * 3] === 255 ? null : javob[66 + k * 3] }));
  }

  // ---- Bilyard: har kadrda bir necha qadam, shuning uchun asosiy oqimda
  let bil = null;
  function bilyard() {
    if (bil) return Promise.resolve(bil);
    return yukla().then((k) => WebAssembly.instantiate(k, {})).then(({ exports: w }) => {
      if (w.oyin_versiya() !== VERSIYA) throw new Error('eski wasm');
      const joy = w.oyin_xotira(), f = new Float64Array(w.memory.buffer, joy, 65), n = new Int32Array(w.memory.buffer, joy + 65 * 8, 34);
      // zarbaYurgiz() (game_maydon.js) bilan bir xil ko'rinish: b — sharlar, kir — tushganlar, qadam() — bitta qadam
      bil = (shar, dx, dy) => {
        n.fill(0); f.fill(0);
        shar.forEach((s, i) => { if (s) { f[i * 4] = s[0]; f[i * 4 + 1] = s[1]; n[i] = 1; } });
        w.bil_boshla(joy, dx, dy);
        const b = shar.map((s) => (s ? [s[0], s[1]] : null)), kir = [];
        return { b, kir, qadam() {
          const davom = w.bil_yur(joy, 1) === 1;
          for (let i = 0; i < b.length; i += 1) if (b[i]) { if (n[i]) { b[i][0] = f[i * 4]; b[i][1] = f[i * 4 + 1]; } else b[i] = null; }
          while (kir.length < n[32]) kir.push(n[16 + kir.length]);
          b.urildi = f[64]; f[64] = 0;
          return davom;
        } };
      };
      return bil;
    });
  }
  window.Tez = { shaxmat, shashka, bilyard };
})();
