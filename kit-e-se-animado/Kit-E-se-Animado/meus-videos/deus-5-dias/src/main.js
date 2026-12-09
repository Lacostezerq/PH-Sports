// Não precisa mexer: carrega as cenas de cenas.js e desenha cada quadro no tempo pedido pelo HyperFrames.
import * as THREE from 'three';
import { Stage } from './motor/core.js';
import { CENAS } from './cenas.js';
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.film = (async () => {
  await Promise.all(["900 40px Fraunces", "700 40px Caveat", "700 40px Inter", "800 40px Inter", "600 40px Inter", "700 40px 'IBM Plex Mono'", "600 40px 'IBM Plex Mono'"].map(f => document.fonts.load(f))).catch(() => {});
  const st = new Stage(document.getElementById('film3d'));
  for (const s of CENAS) st.add(s);
  window.CORTES = CENAS.map(s => [s.t0, s.t1]); window.ST = st; window.THREE3 = THREE;
  window.addEventListener('hf-seek', (e) => st.render(e.detail.time)); st.render(0);
})();
