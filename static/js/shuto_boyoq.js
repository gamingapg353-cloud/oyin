// Haqiqiy mashinaning bo'yog'i va oynasi (Neon shahar). Shaharning yaltiroq materiali (2-oyin, mats.js) ustiga quriladi.
// Brauzerga alohida yuklanmaydi: static/js/build_shuto.mjs o'yinga qo'shib yig'adi.
import * as THREE from 'three';
import * as mats from './mats.js';

const { shinyMat } = mats;

const ustiga = (m, kalit, f) => { const eski = m.onBeforeCompile, id = `${m.customProgramCacheKey()}-${kalit}`; m.onBeforeCompile = (s) => { eski(s); f(s); }; m.customProgramCacheKey = () => id; return m; };

/** Kuzov: lak ostidagi bo'yoq. Tomning ichki tomoni (orqa yuzasi) bo'yoq rangida emas, salon qoplamasidek to'q. */
export function kuzovMat(o = {}) {
  return ustiga(shinyMat({ coat: 1, key: 'own', env: .62, side: THREE.DoubleSide, ...o }), 'kuzov', (s) => {
    s.fragmentShader = s.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n float ichi = gl_FrontFacing ? 0. : step(.5, vP.x);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>')
      .replace('#include <normal_fragment_begin>', 'if (ichi > .5) diffuseColor.rgb = vec3(.012, .013, .016);\n#include <normal_fragment_begin>')
      .replace('material.clearcoat *= step(.5, vP.x);', 'material.clearcoat *= step(.5, vP.x) * (1. - ichi);');
  });
}

/** Oyna va fara qopqog'i: ichi ko'rinadi, qiyalagan sari ko'proq aks beradi. Qoramtirligi — aC.w da. */
export function oynaMat(o = {}) {
  const m = shinyMat({ coat: 0, key: 'own', env: 1, ...o }); m.transparent = true; m.premultipliedAlpha = true; m.depthWrite = false;
  if (mats.AKS) m.onBeforeRender = () => { m.envMap = mats.AKS.t; }; // aksi kuzovniki bilan bir xil
  return ustiga(m, 'oyna', (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTiniq;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vTiniq = aC.w;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTiniq;')
      .replace('#include <normal_fragment_begin>', 'diffuseColor.rgb *= vTiniq;\n#include <normal_fragment_begin>')
      .replace('#include <opaque_fragment>', 'float qiya = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 4.); diffuseColor.a = clamp(vTiniq + (1. - vTiniq) * qiya * .85, 0., 1.);\n#include <opaque_fragment>\n gl_FragColor.a = diffuseColor.a;')
      .replace('#include <fog_fragment>', '#ifdef USE_FOG\n gl_FragColor.rgb = fogMix(gl_FragColor.rgb, vFogW) - fogMix(vec3(0.), vFogW) * (1. - gl_FragColor.a);\n#endif')
      .replace('#include <premultiplied_alpha_fragment>', '');
  });
}
