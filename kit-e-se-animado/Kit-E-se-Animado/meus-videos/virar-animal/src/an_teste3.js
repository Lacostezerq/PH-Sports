import * as THREE from 'three';
import { cena, ator, rosto, fixo, vivo, soma } from './tc_comum.js';
import * as L from './an_lugares.js';
import * as B from './an_bichos.js';
import * as E from './an_elenco.js';
import * as X from './an_fx.js';
export const CENAS = [
  cena(0, 3, { fov: 40, bg: '#000' }, (c) => { const S = L.salaExame(c); const g = ator(c, E.GUI_SEM, .6, 1.0, -.3); const gato = B.gatoPersa(); gato.g.position.set(.6, 0, 1.0); c.add(gato.g);
    const roupa = X.roupaChao(); roupa.position.set(.6, 0, 1.0); c.add(roupa);
    const up = X.transforma(c, { root: g.root, escala: g.root.scale.x, olho: (i) => { const v = new THREE.Vector3(i ? .05 : -.05, .28, .12); g.headG.localToWorld(v); return [v.x, v.y, v.z]; } }, { root: gato.g, escala: 1 }, { centro: [.6, .6, 1.0], alt: 1.4, t0: .3, dur: 1.8, roupa });
    return (t, k, cm) => { g.pose(vivo(t, 1)); rosto(g, null, t, 'surpreso'); gato.pose(t, {}); up(t); fixo(cm, [2.2, 1.3, 2.6], [.6, .6, 1.0]); return { bloom: .5, bloomT: .7 }; }; }),
  cena(3, 5, { fov: 40, bg: '#000' }, (c) => { const G = L.garagem(c); G.carro.abrePM(.15); const dog = B.pastorAlemao(); dog.g.position.set(.3, 0, -3.0); dog.g.rotation.y = Math.PI; c.add(dog.g);
    const ch = [X.cheiro(c, [[0, .8, -2.3]], '#8A5A3A', { sobe: 1.2, vento: .5 }), X.cheiro(c, [[0, .8, -2.3]], '#9A9AA0', { sobe: 1.0, vento: -.4, seed: 3 }), X.cheiro(c, [[0, .8, -2.3]], '#6AC86A', { sobe: .9, seed: 5, vento: .2 }),
      X.cheiro(c, [[0, .8, -2.3], [-1, .6, -4], [-3, .5, -6], [-6, .4, -8]], '#E8701A', { anima: true, n: 60, tam: .35, add: true, op: .7 })];
    return (t, k, cm) => { dog.pose(t, { fareja: 1 }); ch.forEach((f) => f(t, 1)); fixo(cm, [2.5, 1.4, -5.5], [0, .6, -2.5]); return { tint: '#C8D0FF', sat: .7 }; }; }),
];
