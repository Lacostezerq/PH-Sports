import * as THREE from 'three';
import { cena, ator, rosto, fixo, vivo } from './tc_comum.js';
import * as B from './an_bichos.js';
import * as E from './an_elenco.js';
const chao = (c) => { c.add(new THREE.HemisphereLight('#DDEEFF', '#6A5A3A', .9)); const s = new THREE.DirectionalLight('#FFF0D8', 2.2); s.position.set(3, 6, 4); s.castShadow = true; c.add(s);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshToonMaterial({ color: '#B8B4A8' })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; c.add(m); };
const T = (a, mk, P, Q, f) => cena(a, a + 1, { fov: 35, bg: '#AFC8E8' }, (c) => { chao(c); const k = mk(); c.add(k.g); return (t, kk, cm, u) => { f(k, t, u); fixo(cm, P, Q); return {}; }; });
export const CENAS = [
  T(0, B.pastorAlemao, [1.2, .7, 1.2], [0, .4, 0], (k, t) => { k.g.rotation.y = .3; k.pose(t, { rabo: .6 }); }),
  T(1, B.pastorAlemao, [1.6, .6, 0], [0, .35, 0], (k, t, u) => { k.g.position.z = u * .8; k.anda(u * .8 * 3, t, { fareja: .8 }); }),
  T(2, B.pastorAlemao, [1.2, .6, 1.0], [0, .4, 0], (k, t) => { k.pose(t, { senta: 1, ofega: 1 }); }),
  T(3, B.gatoPersa, [.55, .3, .55], [0, .15, 0], (k, t) => { k.g.rotation.y = .3; k.pose(t, {}); }),
  T(4, B.gatoPersa, [.6, .25, .1], [0, .15, 0], (k, t, u) => { k.anda(u * 2, t); }),
  T(5, B.ratoBranco, [.18, .1, .18], [0, .03, 0], (k, t) => { k.g.rotation.y = .4; k.pose(t, {}); }),
  T(6, B.gamba, [.45, .25, .45], [0, .1, 0], (k, t) => { k.g.rotation.y = .3; k.pose(t, {}); }),
  T(7, B.gamba, [.45, .3, .3], [0, .08, 0], (k, t) => { k.morto(t, 1, { espia: false }); }),
  T(8, B.onca, [2.2, 1.0, 2.2], [0, .6, 0], (k, t) => { k.g.rotation.y = .3; k.pose(t, { ruge: .6 }); }),
  T(9, B.onca, [2.6, .9, 0], [0, .55, 0], (k, t, u) => { k.anda(u * 3, t); }),
  T(10, B.pombo, [.7, .35, .7], [0, .2, 0], (k, t) => { k.g.rotation.y = .4; k.pose(t, { bob: 1 }); }),
  T(11, B.pombo, [.9, .6, .9], [0, .3, 0], (k, t) => { k.g.position.y = .1; k.pose(t, { voando: true }); }),
  T(12, B.falcao, [1.1, .5, 1.1], [0, .3, 0], (k, t) => { k.g.rotation.y = .4; k.pose(t, { abre: .9 }); }),
  T(13, B.urubu, [1.8, 1.0, 1.8], [0, .5, 0], (k, t) => { k.g.position.y = .2; k.pose(t, { voando: true }); }),
  T(14, B.jiboia, [1.2, 1.0, 1.2], [0, 0, -.6], (k, t) => { k.g.position.y = .05; k.pose(t, {}); }),
  cena(15, 16, { fov: 35, bg: '#AFC8E8' }, (c) => { chao(c); const L = [E.GUI, E.FONTES, E.OTAVIO, E.KAREN, E.MARINA, E.VET, E.OTAVIO_NU, E.AGENTE(0)].map((d, i) => ator(c, d, -3.5 + i, 0, 0));
    return (t, k, cm) => { L.forEach((a) => { a.pose(vivo(t, 1)); rosto(a, null, t, 'neutro'); }); fixo(cm, [0, 1.3, 6], [0, 1, 0]); return {}; }; }),
  cena(16, 17, { fov: 25, bg: '#AFC8E8' }, (c) => { chao(c); const L = [E.GUI, E.FONTES, E.OTAVIO, E.KAREN].map((d, i) => ator(c, d, -1.5 + i, 0, 0));
    return (t, k, cm) => { L.forEach((a) => { a.pose(vivo(t, 1)); rosto(a, null, t, 'feliz'); }); fixo(cm, [0, 1.5, 4], [0, 1.4, 0]); return {}; }; }),
];
