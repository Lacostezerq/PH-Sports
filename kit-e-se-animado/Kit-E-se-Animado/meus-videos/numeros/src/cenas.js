import { BLOCO_A } from "./nu_a.js";
import { numero, numeroPadrao } from "./nu_comum.js";
import * as E from "./nu_elenco.js";
export const CENAS = [...BLOCO_A];
// Todo mundo que aparece ganha número em cima da cabeça (menos o Guilherme, que só tem no reflexo, e os hologramas).
const SEM = new Set([E.GU, E.GU_SEM, E.GU_HOSP, E.HOLO]);
for (const s of CENAS) { const u0 = s.update; let L = null; s.update = function (t, ...a) { const r = u0.call(this, t, ...a); const sc = this.scene || s.scene;
  if (sc && !L) { L = []; let i = 0; sc.traverse((n) => { const k = n.userData && n.userData.ator; if (!k || k._num || k._semNum || SEM.has(k.def) || (k.def && k.def.pele === '#5AE8FF')) return; L.push(numero(sc, k, [[0, numeroPadrao(s.t0, i++ + Math.round(s.t0))]])); }); }
  if (L) for (const N of L) N.upd(t); return r; }; }
