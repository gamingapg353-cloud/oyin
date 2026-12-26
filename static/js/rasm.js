// Python'da chizilgan rasmni kanvasga chizish: { bg, items: [['l', rang, qalinlik, [x, y, …]] | ['f', rang, [x, y, …]] | ['d', rang, radius, x, y]] }
// Rasm maydoni 600 × 400, o'rtasi — (0, 0), y tepaga qaraydi. Mashqlar va Mahalla (uy devori) shu bitta fayldan foydalanadi.
window.Rasm = {
  draw(canvas, ops, upto = Infinity) {
    const g = canvas.getContext('2d'), k = Math.min(canvas.width / 600, canvas.height / 400);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = ops.bg || '#ffffff';
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.setTransform(k, 0, 0, -k, canvas.width / 2, canvas.height / 2);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    let n = 0;                                     // nechta nuqta chizildi (jonli chizish uchun)
    for (const it of ops.items) {
      if (n >= upto) break;
      const pts = it[0] === 'l' ? it[3] : it[2];
      g.beginPath();
      if (it[0] === 'd') { g.fillStyle = it[1]; g.arc(it[3], it[4], it[2], 0, 7); g.fill(); n += 1; continue; }
      const last = it[0] === 'l' ? Math.min(pts.length, Math.max(4, Math.ceil(upto - n) * 2)) : pts.length;
      for (let i = 0; i < last; i += 2) if (i) g.lineTo(pts[i], pts[i + 1]); else g.moveTo(pts[i], pts[i + 1]);
      if (it[0] === 'l') { g.strokeStyle = it[1]; g.lineWidth = it[2]; g.stroke(); n += pts.length / 2; } else { g.fillStyle = it[1]; g.fill(); n += 4; }
    }
    return n < upto;                               // true — hammasi chizildi
  },
};
