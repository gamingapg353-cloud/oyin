// Alohida oqim (Worker): bitta kvartalning binolarini yasab beradi (devorlari va yozuvlari yoki mayda qismlari),
// haydash paytida kadrlar tushmasin deb asosiy oqimdan chiqarilgan. static/js/build_shuto.mjs yig'adi, chaqiruvchisi — shuto_oqim.js
import * as THREE from 'three';
import { A } from './atlas.js';
import { buildCity } from './city.js';

A.tex = null; // rasmning o'zi bu yerda kerak emas, faqat yozuvlarning undagi joyi keladi
const { yasa } = buildCity(new THREE.Group(), true);

onmessage = ({ data }) => {
  if (!Array.isArray(data)) { for (const k in data) A[k].push(...data[k]); return; }
  const [c, r, mayda] = data, buf = [];
  const g = yasa(c, r, mayda).map((x) => {
    if (!x) return null; const b = x.boundingSphere;
    return { a: Object.entries(x.attributes).map(([n, a]) => { buf.push(a.array.buffer); return [n, a.array, a.itemSize, a.normalized]; }), s: [b.center.x, b.center.y, b.center.z, b.radius] };
  });
  postMessage({ c, r, mayda, g }, buf);
};
