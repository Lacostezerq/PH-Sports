import { cena, cam, ator, rosto, lembraPose, almaGui, almaOn, D1, D2, D3, D4, D5, D6, D7, fixo } from './tc_comum.js';
import * as L from './tc_lugares.js';
import * as E from './tc_elenco.js';
const V = (P, Q) => (cm) => fixo(cm, P, Q);
const S = (i, fn) => cena(i, i + 1, { fov: 50 }, fn);
export const TESTE2 = [
  S(0, (c) => { const Q = L.quartoValdir(c); const v = ator(c, E.VALDIR_CASA, .9, .2, -.4); return (t, k, cm) => { rosto(v, null, t, 'surpreso'); fixo(cm, [.6, 1.6, 2.6], [-.2, .9, -1]); return D1; }; }),
  S(1, (c) => { const Q = L.quartoValdir(c, { noite: true }); return (t, k, cm) => { fixo(cm, [.6, 1.6, 2.6], [-.2, .9, -1]); return {}; }; }),
  S(2, (c) => { const B = L.banheiroValdir(c); const v = lembraPose(ator(c, E.VALDIR_CASA, -.15, -.3, Math.PI)); const A = almaGui(c, E.GUI); return (t, k, cm) => { v.pose({}); rosto(v, null, t, 'surpreso'); A.segue(v, t); B.esp.alma(t > 2.5, v, A.k, A.brilho); fixo(cm, [.75, 1.75, .9], [0, 1.5, -1.1]); return D1; }; }),
  S(3, (c) => { const R = L.ruaOnibus(c, { zPonto: -10 }); const o = L.onibus12(); o.position.set(2, 0, 0); c.add(o); return (t, k, cm) => { o.anda(t); fixo(cm, [-4, 2.2, -14], [2, 1.2, -2]); return D1; }; }),
  S(4, (c) => { const R = L.ruaOnibus(c, { zPonto: -10 }); const o = L.onibus12(); o.position.set(2, 0, 0); c.add(o); const v = ator(c, E.VALDIR, 2 - .7, -6 + 1.15 - .05, Math.PI); return (t, k, cm) => { o.anda(t); v.place(2 - .7, -6 + 1.25, .38 + .2, Math.PI); fixo(cm, [2.4, 1.9, -4.2], [1.3, 1.4, -5.6]); return D1; }; }),
  S(5, (c) => { L.quartoBia(c); return (t, k, cm) => { fixo(cm, [.4, 1.6, 2.4], [0, 1, -1]); return D2; }; }),
  S(6, (c) => { const H = L.hemocentro(c); const a = ator(c, E.ATENDENTE, 0, -1.7, 0); return (t, k, cm) => { H.led(t); fixo(cm, [0, 1.7, 4], [0, 1.4, -2]); return D2; }; }),
  S(7, (c) => { const Q = L.quartoRafa(c); return (t, k, cm) => { Q.sacoAnda(t); fixo(cm, [-1.2, 1.5, 1.6], [1.9, 1.1, .5]); return D3; }; }),
  S(8, (c) => { const Q = L.cozinhaSonia(c); Q.abreGel(.8); return (t, k, cm) => { fixo(cm, [.8, 1.7, 3.0], [-.4, 1, -1]); return D4; }; }),
  S(9, (c) => { const Q = L.salaTC(c); return (t, k, cm) => { fixo(cm, [0, 2.5, 3.5], [0, .7, -.5]); return D3; }; }),
  S(10, (c) => { const Q = L.descanso(c); return (t, k, cm) => { Q.pisca(t); fixo(cm, [1, 1.6, 2.4], [-.4, .8, -1]); return D5; }; }),
  S(11, (c) => { const Q = L.leito7(c); const g = ator(c, E.GUI_HOSP, 0, 0, 0); L.domino; return (t, k, cm) => { Q.mon.desenha(t); fixo(cm, [1.6, 1.7, 2.6], [-.5, .9, -1.2]); return D6; }; }),
  S(12, (c) => { const Q = L.leito7(c, { noite: true }); return (t, k, cm) => { Q.mon.desenha(t); fixo(cm, [-.5, 1.6, 1.5], [1.4, 1.6, -2.5]); return D6; }; }),
  S(13, (c) => { const Q = L.leito7(c, { dourado: true }); return (t, k, cm) => { Q.mon.desenha(t); fixo(cm, [0, 1.6, 2.2], [0, 1, -1.5]); return D7; }; }),
  S(14, (c) => { const Q = L.corredorEscola(c); return (t, k, cm) => { fixo(cm, [.6, 1.6, 3], [-.5, 1.2, -4]); return D3; }; }),
];
