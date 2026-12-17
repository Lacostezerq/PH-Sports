import * as THREE from 'three';
import { cena, fixo, traj } from './tc_comum.js';
import * as L from './an_lugares.js';
const C = (a, f, P, Q, o = {}) => cena(a, a + 1, { fov: o.fov || 40, bg: '#000' }, (c) => { const r = f(c); return (t, k, cm, u) => { if (r.upd) r.upd(t); if (r.pisca) r.pisca(t); if (r.bandeira) r.bandeira.upd(t); fixo(cm, P, Q); return {}; }; });
export const CENAS = [
  C(0, (c) => L.cidadeNoite(c), [60, 70, 90], [0, 30, 0], { fov: 50 }),
  C(1, (c) => { const r = L.cidadeNoite(c); r.torre.hora('03:12'); return r; }, [8, 40, 22], [1.5, 40, 7]),
  C(2, (c) => L.escritorio14(c), [2.2, 1.6, 1.6], [0, .9, 0]),
  C(3, (c) => L.ruaClinica(c, {}), [6, 3, 6], [0, 1.5, -6]),
  C(4, (c) => L.ruaClinica(c, { hora: 'tarde', cercada: true }), [-2, 5.4, 12], [0, 0, -4]),
  C(5, (c) => L.recepcao(c), [1.5, 1.7, 2.2], [0, 1, -1]),
  C(6, (c) => L.salaExame(c), [1.6, 1.8, 2.1], [0, .8, -.8]),
  C(7, (c) => L.banheiro(c), [.2, 1.5, 1.1], [0, 1.2, -1]),
  C(8, (c) => L.quartoGui(c), [.5, 1.5, 1.6], [-.2, .4, -.5]),
  C(9, (c) => L.praca(c), [2, 1.6, 3], [0, .6, -1]),
  C(10, (c) => L.gabinete(c), [1, 1.6, 2], [0, 1, -.8]),
  C(11, (c) => L.embaixada(c), [6, 3, 10], [0, 2, -8]),
  C(12, (c) => L.sacada(c), [0, 1.5, -.5], [0, 1.4, 3]),
  C(13, (c) => L.corregedoria(c), [1, 1.6, 1.6], [0, .9, -.5]),
  C(14, (c) => L.garagem(c), [3, 1.6, -5], [0, .6, -1]),
  C(15, (c) => L.eixo(c), [8, 10, 20], [0, 2, -60], { fov: 50 }),
  C(16, (c) => L.ponte(c), [20, 12, 40], [0, 6, 0], { fov: 50 }),
  C(17, (c) => L.estradaTerra(c), [1, 1.5, 6], [0, .5, -20]),
  C(18, (c) => L.chacaraFora(c), [2, 1.8, 8], [0, 1.5, -4]),
  C(19, (c) => L.chacaraSala(c), [2.4, 1.7, 2.4], [-.3, .3, -.3]),
  C(20, (c) => L.pantanal(c), [6, 3, 8], [0, 1, 0]),
  C(21, (c) => L.condominio(c), [2, 1.7, 10], [1, 1.2, 0]),
  C(22, (c) => L.interrogatorio(c), [1.6, 1.7, 1.8], [0, .8, 0]),
  C(23, (c) => L.padaria(c), [0, 1.6, 2], [.5, 1.4, -1.5]),
  C(24, (c) => L.cano(c), [0, 0, .05], [0, 0, -3], { fov: 70 }),
];
