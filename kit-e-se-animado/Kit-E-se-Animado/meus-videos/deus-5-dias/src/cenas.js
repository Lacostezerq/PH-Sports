// Lista de todos os planos do vídeo, na ordem.
import { ATO_A } from './deus_a.js';
import { ATO_B } from './deus_b.js';
import { ATO_C } from './deus_c.js';
import { ATO_D } from './deus_d.js';
import { ATO_E } from './deus_e.js';
export const CENAS = [...ATO_A, ...ATO_B, ...ATO_C, ...ATO_D, ...ATO_E];
if (typeof window !== 'undefined') window.ATOS = [ATO_A.length, ATO_B.length, ATO_C.length, ATO_D.length, ATO_E.length];
