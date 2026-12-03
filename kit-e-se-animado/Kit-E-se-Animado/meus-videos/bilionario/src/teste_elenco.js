import * as THREE from 'three';
import { mk, cam, ator, rosto } from './cf.js';
import { GUI, GUI_RICO_OC, GUI_PIJAMA, GUI_MOLETOM, GUI_DISF, MAE, MANE, ARMANDO98, TIAGO, PAULO, RICARDO, DELEGADA, JORGE, POLICIAL, CAIXA } from './bil_elenco.js';
import { mesaEscura } from './env_comum.js';
const O = { bg: '#3A3A44', fov: 40, limpa: false, perto: true };
const L1 = [GUI, MAE, MANE, TIAGO, PAULO, RICARDO, DELEGADA, JORGE];
const L2 = [GUI_RICO_OC, GUI_PIJAMA, GUI_MOLETOM, GUI_DISF, ARMANDO98, POLICIAL(4), CAIXA(1)];
const fila = (L) => (c) => { mesaEscura(c, '#6A6A74'); const A = L.map((d, i) => ator(c, d, (i - (L.length - 1) / 2) * .75, 0, 0));
  return (t, u, cm) => { A.forEach((a, i) => rosto(a, null, t, i % 2 ? 'feliz' : 'neutro')); cam(cm, [0, 1.1, 4.2], [0, .75, 0], 0, 0, 0); return {}; }; };
const close = (d) => (c) => { mesaEscura(c, '#6A6A74'); const a = ator(c, d, 0, 0, 0); return (t, u, cm) => { rosto(a, null, t, 'neutro'); cam(cm, [.25, 1.15, 1.5], [0, 1.08, 0], 0, 0, 0); return {}; }; };
export const TESTE = [mk(0, 1, O, fila(L1)), mk(1, 2, O, fila(L2)), mk(2, 3, O, close(MANE)), mk(3, 4, O, close(GUI)), mk(4, 5, O, close(MAE)), mk(5, 6, O, close(RICARDO))];
import * as LG from './bil_lugares.js';
const P = (f, cpos, alvo, fx = {}) => (c) => { const r = f(c); const a = ator(c, GUI, 0, 0, 0); return (t, u, cm) => { if (r && r.anima) r.anima(t); if (r && r.goteira) r.goteira(t); rosto(a, null, t, 'neutro'); cam(cm, cpos, alvo, 0, 0, 0); return fx; }; };
export const TESTE2 = [
  mk(0, 1, O, P(LG.corredor7, [0, 1.6, 4.5], [0, 1.2, -3])),
  mk(1, 2, O, P(LG.entradaMercado, [3, 1.8, 9], [0, 2, 0])),
  mk(2, 3, O, P(LG.hortifruti, [0, 1.7, 3.5], [0, .9, 0])),
  mk(3, 4, O, P((c) => LG.salinha(c, { escura: true }), [.4, 1.5, 2.2], [0, 1.0, -1])),
  mk(4, 5, O, P(LG.casaAntiga, [0, 1.6, 5.5], [0, 1.1, 0])),
  mk(5, 6, O, P(LG.mansaoSala, [3, 2.2, 6.5], [-1, 1.4, -1])),
  mk(6, 7, O, P(LG.corredorMansao, [0, 1.6, 3.5], [0, 1.2, -6])),
  mk(7, 8, O, P((c) => LG.piscina(c, { noite: true }), [3, 2.5, 7], [0, 1, -2])),
  mk(8, 9, O, P((c) => LG.mansaoFachada(c, { madrugada: true, policia: true }), [3, 2, 10], [0, 2, -2])),
  mk(9, 10, O, P(LG.velorio, [1, 1.8, 4.5], [0, 1, -3])),
  mk(10, 11, O, P(LG.quartoHospital, [1, 1.7, 4], [-1, 1, -1.5])),
  mk(11, 12, O, P(LG.escritorioAdv, [1, 1.7, 3.5], [0, 1, -1])),
  mk(12, 13, O, P(LG.delegacia, [4, 2.5, 9], [0, 2, -2])),
  mk(13, 14, O, P(LG.cobertura, [2, 1.7, 4], [0, 1.6, -4])),
  mk(14, 15, O, P(LG.apartamento, [0, 1.6, 2.4], [0, 1, -1.2])),
  mk(15, 16, O, P(LG.garagem, [3, 1.7, 4], [0, .7, -.6])),
  mk(16, 17, O, P(LG.estudioTV, [0, 2.2, 7], [0, 1, -1])),
];
