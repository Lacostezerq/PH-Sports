import { BLOCO_A } from "./mv_a.js";
import { BLOCO_B } from "./mv_b.js";
import { BLOCO_C } from "./mv_c.js";
import { BLOCO_D } from "./mv_d.js";
import { BLOCO_E } from "./mv_e.js";
export const CENAS = [...BLOCO_A, ...BLOCO_B, ...BLOCO_C, ...BLOCO_D, ...BLOCO_E];
// Depois de cada quadro: a capa do imperador não atravessa o chão (dobra e deita nele). Vale para quem está de pé ou sentado no chão.
for (const s of CENAS) { const u0 = s.update; s.update = function (...a) { const r = u0.apply(this, a); const sc = this.scene || s.scene; if (sc) { sc.updateMatrixWorld(true);
  sc.traverse((n) => { const c = n.userData?.capa; if (!c || !c.chao) return; const raiz = c.k.root; const y = raiz.getWorldPosition(n.position.clone()).y; if (y < .3 || c.chaoF) c.chao(Math.max(0, y)); }); } return r; }; }
