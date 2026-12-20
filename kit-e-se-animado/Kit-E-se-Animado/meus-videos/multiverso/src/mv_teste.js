import { cena, ator, rosto, move, soma, vivo } from './mv_comum.js';
import * as C from './mv_comum.js';
import * as L from './mv_lugares.js';
import * as E from './mv_elenco.js';
const sc = (a, fn, pal, cam) => cena(a, a + 1, { fov: 45, bg: '#000' }, (c) => { const S = fn(c); return (t, k, cm) => { S.upd?.(t, {}); move(cm, cam[0], cam[0], cam[1], cam[1], 0); return pal; }; });
export const TESTE = [
  sc(0, (c) => { const S = L.salaAvo(c); const g = ator(c, E.GUI, -1.6, .3, -PI2); const v = ator(c, E.CIDINHA, .3, -1.6, 0); return S; }, C.AVO, [[1.8, 1.5, 2.0], [-1, 1.1, -.6]]),
  sc(1, (c) => L.salaAvo(c), C.AVO, [[1.6, 1.4, .2], [-2.6, 1.7, 0]]),
  sc(2, (c) => L.paulista(c), C.SP, [[0, 30, 40], [0, 20, -60]]),
  sc(3, (c) => L.marginal(c, { rachBaixa: [8, -3] }), C.SP, [[-6, 1.5, 12], [6, 4, -2]]),
  sc(4, (c) => L.viaduto(c), C.SP, [[3, 3, 20], [0, 4, -20]]),
  sc(5, (c) => L.rua7(c), C.U7, [[0, 2, 12], [0, 3, -10]]),
  sc(6, (c) => L.correio(c), C.U3, [[3, 1.8, 3.2], [0, 1.4, -2]]),
  sc(7, (c) => L.beco41(c), C.U41, [[0, 1.6, 10], [0, 2.2, -6]]),
  sc(8, (c) => L.estadio(c), C.U10, [[0, 6, 30], [0, 6, -30]]),
  sc(9, (c) => L.rua70(c), C.U70, [[2, 2, 14], [0, 4, -10]]),
  sc(10, (c) => L.palacio(c), C.PAL, [[0, 2.5, 14], [0, 3, -10]]),
  sc(11, (c) => L.sal(c), C.SAL, [[0, 1.6, 6], [0, 1.2, 0]]),
  sc(12, (c) => L.nuvens(c), C.NUV, [[0, 0, 10], [0, 0, 0]]),
  sc(13, (c) => L.mar(c), C.MAR, [[0, 2, 8], [0, 0, 0]]),
  sc(14, (c) => L.neve(c), C.NEVE, [[0, 3, 10], [0, 0, 0]]),
  sc(15, (c) => L.marginal(c, { u5: true, rachBaixa: [8, -3] }), C.U5, [[-6, 1.5, 12], [6, 4, -2]]),
  sc(16, (c) => { const S = L.palacio(c); ator(c, E.DOM, 0, -15.4, 0); for (let i = 0; i < 2; i++) ator(c, E.GUARDA(i), i ? 3 : -3, -12, 0); ator(c, E.GUI, 0, -10, Math.PI); return S; }, C.PAL, [[2, 2, -7], [0, 1.6, -14]]),
  sc(17, (c) => { L.palco(c); const a = ator(c, E.PRINCESA, -1.5, 0, 0); ator(c, E.VENDEDOR, -.5, 0, 0); ator(c, E.COCHEIRO, .5, 0, 0); ator(c, E.MENINO, 1.3, 0, 0); ator(c, E.MOTORISTA, 2, 0, 0); ator(c, E.GUI, -2.3, 0, Math.PI); ator(c, E.DOM, -3.1, 0, 0); ator(c, E.GUARDA(0), 3.6, 0, 0); ator(c, E.CIDINHA, 2.8, 0, 0); return {}; }, {}, [[.2, 1.1, 7.5], [.2, .9, 0]]),
];
const PI2 = Math.PI / 2;
