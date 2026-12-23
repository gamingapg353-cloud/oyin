// Alohida oqim (Worker): bitta kvartalning mayda qismlarini (rom, tom, ustun, do'kon peshtoqi) yasab beradi.
// Shahar kattalashganda haydash paytida kadrlar tushmasin deb asosiy oqimdan chiqarilgan. py/build_shuto.mjs yig'adi.
import * as THREE from 'three';
import { A } from './atlas.js';
import { buildCity } from './city.js';

A.tex = null; // rasmlar bu yerda kerak emas, faqat ularning soni bir xil bo'lsin
for (const [k, n] of [['v', 32], ['h', 32], ['shop', 8], ['bill', 8]]) for (let i = 0; i < n; i++) A[k].push([0, 0, 1, 1]);
const { kit } = buildCity(new THREE.Group(), true);

onmessage = ({ data: [c, rr] }) => {
  const g = kit(c, rr).build(), a = g.attributes, b = g.boundingSphere;
  const d = { c, rr, p: a.position.array, n: a.normal.array, k: a.aC.array, m: a.aP.array, s: [b.center.x, b.center.y, b.center.z, b.radius] };
  postMessage(d, [d.p.buffer, d.n.buffer, d.k.buffer, d.m.buffer]);
};
