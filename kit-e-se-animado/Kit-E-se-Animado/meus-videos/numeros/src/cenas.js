import { BLOCO_A } from "./nu_a.js";
import { BLOCO_B } from "./nu_b.js";
import { BLOCO_C } from "./nu_c.js";
import { BLOCO_D } from "./nu_d.js";
import { BLOCO_E } from "./nu_e.js";
import { BLOCO_F } from "./nu_f.js";
import { numero, numeroPadrao } from "./nu_comum.js";
import * as E from "./nu_elenco.js";
import { QUADRO } from "./base.js";
import { vivo, parado, soma } from "./mov.js";
export const CENAS = [...BLOCO_A, ...BLOCO_B, ...BLOCO_C, ...BLOCO_D, ...BLOCO_E, ...BLOCO_F];
// Todo mundo que aparece ganha número em cima da cabeça (menos o Guilherme, que só tem no reflexo, e os hologramas).
const SEM = new Set([E.GU, E.GU_SEM, E.GU_HOSP, E.HOLO]);
for (const s of CENAS) { const u0 = s.update; let L = null; s.update = function (t, ...a) { QUADRO.n++; const r = u0.call(this, t, ...a); const sc = this.scene || s.scene;
  if (sc && !L) { L = []; let i = 0; sc.traverse((n) => { const k = n.userData && n.userData.ator; if (!k || k._num || k._semNum || SEM.has(k.def) || (k.def && k.def.pele === '#5AE8FF')) return; L.push(numero(sc, k, [[0, numeroPadrao(s.t0, i++ + Math.round(s.t0))]])); }); }
  if (sc) vidaGeral(sc, t);
  if (L) for (const N of L) N.upd(t); return r; }; }
// Ninguém fica congelado: quem a cena não animou neste quadro continua respirando, trocando o peso e mexendo os braços em cima da última pose.
function vidaGeral(sc, t) { const A = sc.userData._todos || (sc.userData._todos = (() => { const l = []; sc.traverse((n) => { const k = n.userData && n.userData.ator; if (k) l.push(k); }); return l; })());
  for (const k of A) { if (k._posF === QUADRO.n || k.congelado || k.semVida || !k.root.visible) continue; let deitado = false; for (let p = k.root; p; p = p.parent) if (Math.abs(p.rotation.x) > .35 || Math.abs(p.rotation.z) > .35) { deitado = true; break; }
    const amp = deitado ? .25 : .8; k.pose(k._ultP ? soma(k._ultP, vivo(t, k.seed || 0, amp)) : parado(t, k.seed || 0, amp), true); } }
