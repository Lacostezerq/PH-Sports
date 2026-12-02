import * as THREE from 'three';
import { mk, cam, ator, rosto } from './cf.js';
import { GUI, ELIAS, VO, BISAVO, MEDICA, SEGURANCA } from './env_elenco.js';
import { festa1958, praca1964, desfile1979, varzea1995, incendio2008, casa1960, quintal1960, consultorio, formatura, vazio } from './env_lugares.js';
const O = { bg: '#222', fov: 50, limpa: false, perto: true };
export const TESTE = [
  mk(0, 1, O, (c) => { const F = festa1958(c); const e = ator(c, ELIAS, 2.0, -5.0, 0); const b = ator(c, BISAVO, .4, -2.0, 0);
    return (t, u, cm) => { F.anima(t); rosto(e, null, t, 'neutro'); rosto(b, null, t, 'feliz'); cam(cm, [0, 1.6, 2.5], [1, 1.2, -4], 0, 0, 0); return F.FX; }; }),
  mk(1, 2, O, (c) => { const P = praca1964(c); const e = ator(c, ELIAS, 1.8, -1.6, -.3); return (t, u, cm) => { P.corta(.5); rosto(e, null, t, 'neutro'); cam(cm, [0, 1.6, 4], [0, 1.1, -1.5], 0, 0, 0); return P.FX; }; }),
  mk(2, 3, O, (c) => { const D = desfile1979(c); const e = ator(c, ELIAS, 3.6, 2, 1.57); return (t, u, cm) => { D.anima(t); rosto(e, null, t, 'neutro'); cam(cm, [5, 1.6, 6], [0, 1.4, -6], 0, 0, 0); return D.FX; }; }),
  mk(3, 4, O, (c) => { const V = varzea1995(c); const e = ator(c, ELIAS, 1, 7, Math.PI); return (t, u, cm) => { rosto(e, null, t, 'neutro'); cam(cm, [0, 1.6, 10], [0, 1.2, 0], 0, 0, 0); return V.FX; }; }),
  mk(4, 5, O, (c) => { const I = incendio2008(c); const e = ator(c, ELIAS, 4, 1, Math.PI); return (t, u, cm) => { I.anima(t); rosto(e, null, t, 'medo'); cam(cm, [2, 1.8, 11], [1, 4, -6], 0, 0, 0); return I.FX; }; }),
  mk(5, 6, O, (c) => { const C = casa1960(c); const e = ator(c, ELIAS, 1.2, 2.2, Math.PI * .8); return (t, u, cm) => { rosto(e, null, t, 'triste'); cam(cm, [-2, 1.5, 6], [0, 1.5, 0], 0, 0, 0); return C.FX; }; }),
  mk(6, 7, O, (c) => { const Q = quintal1960(c); const e = ator(c, ELIAS, .7, .3, -1.2); return (t, u, cm) => { Q.anima(t); rosto(e, null, t, 'triste'); cam(cm, [0, 1.3, 3], [0, .8, 0], 0, 0, 0); return Q.FX; }; }),
  mk(7, 8, O, (c) => { consultorio(c); const m = ator(c, MEDICA, 0, -.7, 0); const g = ator(c, GUI, 0, .75, Math.PI); return (t, u, cm) => { rosto(m, null, t, 'preocupado'); rosto(g, null, t, 'neutro'); cam(cm, [1.8, 1.6, 2.2], [0, 1.0, 0], 0, 0, 0); return {}; }; }),
  mk(8, 9, O, (c) => { formatura(c); const s = ator(c, SEGURANCA, 0, 0, 0); const g = ator(c, GUI, .4, 2, Math.PI); return (t, u, cm) => { rosto(s, null, t, 'bravo'); rosto(g, null, t, 'triste'); cam(cm, [2, 1.6, 4.5], [0, 1.3, 0], 0, 0, 0); return {}; }; }),
  mk(9, 10, O, (c) => { const V = vazio(c); return (t, u, cm) => { V.anima(t); cam(cm, [0, 2, 6], [0, 1, 0], 0, 0, 0); return {}; }; }),
];
