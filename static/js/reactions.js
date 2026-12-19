// Reaksiyalar: ❤️ 😂 🔥 👍 😮 😢 — postlar va videolar ostida. Oyin.reactBar(kind, ref) — tayyor element qaytaradi.
(() => {
  const Oyin = window.Oyin;
  const EMOJIS = ['❤️', '😂', '🔥', '👍', '😮', '😢'];
  const queue = {};
  let timer = 0;
  const flush = () => {
    timer = 0;
    Object.entries(queue).forEach(([kind, map]) => {
      delete queue[kind];
      const refs = Object.keys(map);
      for (let i = 0; i < refs.length; i += 100) {
        const part = refs.slice(i, i + 100);
        Oyin.api(`/api/rx?kind=${kind}&refs=${part.join(',')}`).then((d) => {
          part.forEach((r) => map[r].forEach((fn) => fn(d.items[r])));
        }).catch(() => {});
      }
    });
  };
  function reactBar(kind, ref) {
    const bar = document.createElement('div');
    bar.className = 'rx-bar';
    let item = { counts: {}, mine: [] };
    const paint = () => {
      bar.replaceChildren();
      EMOJIS.forEach((e) => {
        const n = item.counts[e] || 0;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `rx-btn${item.mine.includes(e) ? ' is-on' : ''}${n ? '' : ' is-zero'}`;
        b.textContent = n ? `${e} ${n}` : e;
        b.addEventListener('click', async (ev) => {
          ev.stopPropagation();
          try { item = (await Oyin.api('/api/rx', { method: 'POST', body: { kind, ref, emoji: e } })).item; paint(); } catch (err) { Oyin.sx?.fail?.(err); }
        });
        bar.append(b);
      });
    };
    paint();
    (queue[kind] ||= {})[ref] ||= [];
    queue[kind][ref].push((it) => { if (it) { item = it; paint(); } });
    if (!timer) timer = setTimeout(flush, 30);
    return bar;
  }
  Oyin.reactBar = reactBar;
})();
