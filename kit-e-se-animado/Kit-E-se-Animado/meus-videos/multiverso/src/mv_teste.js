import { cena, ator, move } from './mv_comum.js';
import * as L from './mv_lugares.js';
import * as E from './mv_elenco.js';
export const TESTE = [cena(0, 1, { fov: 35, bg: '#000' }, (c) => { L.palco(c, '#203040'); ator(c, E.GUI, -.5, 0, 0); ator(c, E.GUI, .5, 0, Math.PI); ator(c, E.DOM, 1.4, 0, 0); ator(c, E.GUARDA(0), -1.4, 0, 0); return (t, k, cm) => { move(cm, [0, 1, 4.5], [0, 1, 4.5], [0, .8, 0], [0, .8, 0], 0); return {}; }; })];
