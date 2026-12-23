import * as THREE from 'three';
import { cena, cam, ator, vivo } from './bil_comum.js';
import { salaPedra, salaTitan, fachada, onibusEscolar } from './vt_museu.js';
import { GUI_MOCHILA, GUIA, TIAGO, ALUNO } from './vt_elenco.js';
const fix = (P, Q) => (cm) => cam(cm, [[0, P], [1, P]], [[0, Q], [1, Q]], 0);
export const CENAS = [
  cena(0, 1, { fov: 40 }, (c) => { const S = salaPedra(c); const g = ator(c, GUI_MOCHILA, .6, 1.2, Math.PI + .4); const gu = ator(c, GUIA, -1, .9, Math.PI * .8); const ti = ator(c, TIAGO, 1.2, 1.5, Math.PI + .6); for (let i = 0; i < 6; i++) ator(c, ALUNO(i), -1.8 + i * .7, 2.2 + (i % 2) * .5, Math.PI);
    return (t, k, cm) => { S.anima(t); fix([2.5, 2.0, 4.6], [0, 1.1, 0])(cm); return {}; }; }),
  cena(1, 2, { fov: 30 }, (c) => { const S = salaPedra(c); return (t, k, cm) => { fix([0, 1.9, .9], [0, 1.08, 0])(cm); return { focus: 1, range: .5 }; }; }),
  cena(2, 3, { fov: 30 }, (c) => { const S = salaPedra(c, { escuro: true }); return (t, k, cm) => { fix([.5, 1.6, 1.4], [0, 1.08, 0])(cm); return {}; }; }),
  cena(3, 4, { fov: 40 }, (c) => { const S = salaTitan(c); for (let i = 0; i < 5; i++) ator(c, ALUNO(i), -1 + i * .8, 0, Math.PI); return (t, k, cm) => { fix([0, 1.8, 5], [0, 1, -2])(cm); return {}; }; }),
  cena(4, 5, { fov: 40 }, (c) => { const F = fachada(c); const o = onibusEscolar(); o.position.set(1.8, 0, 6); c.add(o); ator(c, GUI_MOCHILA, 3.6, 8, -Math.PI / 2); return (t, k, cm) => { fix([10, 3, 22], [-4, 2, 0])(cm); return {}; }; }),
];
