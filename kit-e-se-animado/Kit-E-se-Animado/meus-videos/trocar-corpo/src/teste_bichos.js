import * as THREE from 'three';
import { cena, cam, ator, vivo } from './bil_comum.js';
import { titanossauro, preguica, smilodon, aveTerror, mula } from './vt_bichos.js';
import { GUI_ARRANHADO } from './vt_elenco.js';
const chao = (c) => { c.add(new THREE.HemisphereLight('#DDEEFF', '#6A5A3A', .9)); const s = new THREE.DirectionalLight('#FFF0D8', 2.2); s.position.set(8, 14, 6); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); const sc = s.shadow.camera; sc.left = sc.bottom = -20; sc.right = sc.top = 20; sc.far = 60; c.add(s);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshToonMaterial({ color: '#8AA060' })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; c.add(m); };
const B = (a, b, mk, P, Q, f) => cena(a, b, { fov: 40, bg: '#AFC8E8' }, (c) => { chao(c); const k = mk(); c.add(k.g); const g = ator(c, GUI_ARRANHADO, 2.5, 0, -.5);
  return (t, kk, cm, u) => { f(k, t, u); g.pose(vivo(t, 1)); cam(cm, [[0, P], [1, P]], [[0, Q], [1, Q]], 0); return {}; }; });
export const CENAS = [
  B(0, 1, titanossauro, [26, 8, 16], [0, 5, 0], (k, t, u) => { k.g.position.z = u * 2; k.anda(u * 2, t); }),
  B(1, 2, titanossauro, [18, 4, 2], [0, 4, 0], (k, t) => { k.parado(t, { come: 1 }); }),
  B(2, 3, preguica, [6, 3, 9], [0, 3, 0], (k, t) => { k.pose(t, { alcanca: 1, mastiga: 1 }); }),
  B(3, 4, smilodon, [5, 1.2, 0], [0, .8, 0], (k, t, u) => { k.g.position.z = u; k.anda(u * 1.2, t); }),
  B(4, 5, smilodon, [5, 1.2, 1], [0, .8, 0], (k, t) => { k.pose(t, { agachado: 1 }); }),
  B(5, 6, aveTerror, [4, 2, 5], [0, 1.2, 0], (k, t, u) => { k.g.position.z = u; k.anda(u * 1.5, t); }),
  B(6, 7, mula, [3, 1.6, 4], [0, .9, 0], (k, t, u) => { k.g.position.z = u; k.anda(u, t); }),
];
