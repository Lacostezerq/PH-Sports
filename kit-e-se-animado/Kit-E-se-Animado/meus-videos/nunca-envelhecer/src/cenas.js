import { ATO_A } from './ato_a.js';
import { ATO_B } from './ato_b.js';
import { ATO_C } from './ato_c.js';
import { ATO_D } from './ato_d.js';
import { ATO_E } from './ato_e.js';
import { TESTE } from './teste_elenco.js';
export const CENAS = location.search.includes('teste') ? TESTE : [...ATO_A, ...ATO_B, ...ATO_C, ...ATO_D, ...ATO_E];
