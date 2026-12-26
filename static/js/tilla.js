// Tilla yomg'iri va «2 barobar pul» belgisi: sayt, Mahalla va Neon shaharda bir xil. Tilla.set({ x2: soniya, rain: { id, left, more } })
window.Tilla = (() => {
  let box = null, badge = null, x2 = 0, rain = null, took = 0, wait = 0, drop = 0, sending = 0, done = 0;
  const now = () => performance.now() / 1000;
  const css = `#tilla{position:fixed;inset:0;z-index:2147483000;overflow:hidden;pointer-events:none;font-family:"Plus Jakarta Sans","Segoe UI",system-ui,sans-serif}
#tilla button{position:absolute;top:-70px;width:52px;height:52px;padding:0;border:0;background:none;pointer-events:auto;cursor:pointer;touch-action:manipulation;animation:tl-tush var(--t) linear forwards}
#tilla button i{display:block;width:44px;height:44px;margin:4px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b8 0 12%,#ffd34d 34%,#e9a81b 78%,#b7791f);box-shadow:inset 0 0 0 4px rgba(151,92,10,.45),0 4px 10px rgba(0,0,0,.35);animation:tl-ayl 1.1s linear infinite alternate}
#tilla em{position:absolute;color:#ffd34d;font:800 20px/1 inherit;font-style:normal;text-shadow:0 2px 6px rgba(0,0,0,.8);animation:tl-ol .8s ease-out forwards}
#tilla p{position:absolute;left:50%;top:84px;margin:0;padding:9px 18px;border-radius:999px;background:rgba(10,16,32,.9);color:#fff;font-weight:700;font-size:14px;white-space:nowrap;transform:translateX(-50%)}
#tilla p b{color:#ffd34d}
#tilla-x2{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147482999;padding:7px 14px;border-radius:999px;background:linear-gradient(90deg,#ffd34d,#ff9d2e);color:#3b2200;font:800 13px/1.2 "Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;transform:translateX(-50%);pointer-events:none;white-space:nowrap}
@media(max-width:900px){#tilla-x2{bottom:calc(82px + env(safe-area-inset-bottom))}}
.page-game #tilla-x2{top:calc(130px + env(safe-area-inset-top));bottom:auto}
@media(max-width:640px){.page-game #tilla-x2{top:calc(70px + env(safe-area-inset-top));left:auto;right:14px;transform:none}}
@keyframes tl-tush{to{transform:translateY(calc(100vh + 90px))}}
@keyframes tl-ayl{from{transform:scaleX(1)}to{transform:scaleX(.35)}}
@keyframes tl-ol{to{transform:translateY(-60px);opacity:0}}
@media(prefers-reduced-motion:reduce){#tilla button{top:var(--y);animation:none}#tilla button i{animation:none}}`;
  const style = () => { if (!document.getElementById('tilla-css')) { const s = document.createElement('style'); s.id = 'tilla-css'; s.textContent = css; document.head.append(s); } };

  async function send() {
    if (!took || sending || now() < wait) return;
    const n = took;
    sending = 1; took = 0; wait = now() + 1.2;
    try {
      const res = await fetch('/api/tilla/ol', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ n }) }), d = await res.json();
      if (res.ok && rain) { rain.more = d.more; rain.sum = d.total; line(); }
    } catch { took += n; }
    sending = 0;
  }
  const line = () => { const p = box?.querySelector('p'); if (p) p.innerHTML = rain.end <= now() || rain.more <= 0 ? `Tilla yomg'iri tugadi · <b>+${(rain.sum || 0).toLocaleString('ru')} so'm</b> terdingiz` : `Tilla yomg'iri! Tangalarni bosing · <b>${(rain.sum || 0).toLocaleString('ru')} so'm</b>`; };
  function coin() {
    const b = document.createElement('button'), t = 5 + Math.random() * 3;
    b.type = 'button';
    b.setAttribute('aria-label', 'Tilla tanga');
    b.style.cssText = `left:${4 + Math.random() * 88}%;--t:${t}s;--y:${20 + Math.random() * 60}%`;
    b.append(document.createElement('i'));
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      if (!rain || rain.more - took <= 0) { b.remove(); return; }
      const r = b.getBoundingClientRect(), em = document.createElement('em');
      em.textContent = '+250';
      em.style.cssText = `left:${r.left}px;top:${r.top}px`;
      em.addEventListener('animationend', () => em.remove());
      box.append(em);
      b.remove();
      took += 1;
      send();
    });
    setTimeout(() => b.remove(), t * 1000);
    box.append(b);
  }
  let timer = 0;
  function tick() {
    const t = now();
    if (rain) {
      if (t < rain.end && rain.more - took > 0) { if (t >= drop && !document.hidden) { drop = t + 0.45 + Math.random() * 0.35; coin(); } } else if (!rain.off) { rain.off = t + 4; }
      send();
      if (rain.off) { line(); if (t > rain.off && !took) { done = rain.id; box.remove(); box = null; rain = null; } }
    }
    const left = Math.ceil(x2 - t);
    if (left > 0) {
      if (!badge) { badge = document.createElement('div'); badge.id = 'tilla-x2'; badge.setAttribute('role', 'status'); document.body.append(badge); }
      badge.textContent = `2x pul · ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    } else if (badge) { badge.remove(); badge = null; }
    if (!rain && left <= 0) { clearInterval(timer); timer = 0; }
  }
  function set(s) {
    const t = now();
    x2 = s?.x2 ? t + s.x2 : 0;
    if (s?.rain && s.rain.id !== done && s.rain.more > 0 && !rain) {
      style();
      rain = { id: s.rain.id, end: t + s.rain.left, more: s.rain.more, sum: 0 };
      box = document.createElement('div');
      box.id = 'tilla';
      box.append(document.createElement('p'));
      document.body.append(box);
      line();
    }
    if (x2) style();
    if ((rain || x2 || badge) && !timer) timer = setInterval(tick, 200);
  }
  return { set };
})();
