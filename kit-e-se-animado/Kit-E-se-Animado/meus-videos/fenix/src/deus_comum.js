// Atalhos das cenas de "E se você fosse um Deus por 5 dias?".
import * as THREE from 'three';
export * from './bil_comum.js';
import { clamp, smooth, lerp, cam } from './bil_comum.js';
import { sprite } from './efeitos.js';
import { ctex } from './motor/toon.js';
export { deitar } from './lib.js';

/** Visual fixo do vídeo. */
export const OURO = { tint: '#FFF0C8', bloom: .5, bloomT: .75, sat: 1.25 };          // usando o poder
export const FILME = { old: 1, sep: 0, tint: '#B8E8B0', sat: .55, vig: .8, grain: .06 }; // visão do futuro: filme velho esverdeado
export const MEMO = { bloom: .4, bloomT: .8, exposure: .98, sat: .65, vig: .3, tint: '#FFF6EC' }; // flash de memória
export const NOITE = { tint: '#C8D2FF', exposure: .88 };
export const FRIO = { tint: '#C8D6EC', sat: .75, vig: .6 };
export const QUENTE = { tint: '#FFE8C8', sat: 1.12 };                                  // a vida real do dia 5
export const TENSO = { vig: .72, sat: .8 };

/** Personagem deitado de costas em (x, y, z) com a cabeça para o lado ry (0 = cabeça para -z). */
export function deitado(k, x, y, z, ry = 0, rola = 0) { k.root.rotation.order = 'YXZ'; k.root.rotation.set(-Math.PI / 2, ry, rola); k.root.position.set(x, y + .2, z); if (k.sombra) k.sombra.visible = false; return k; }
/** Volta o personagem a ficar em pé (depois de deitado). */
export function emPe(k) { k.root.rotation.order = 'XYZ'; k.root.rotation.x = 0; k.root.rotation.z = 0; if (k.sombra) k.sombra.visible = true; return k; }

/** EFEITO PODER: onda de luz dourada em círculo (casca + anel no chão) saindo de pos. u = segundos desde o disparo.
 *  o.r raio final, o.dur, o.dentro (onda indo PARA dentro). */
export function ondaOuro(c, pos, o = {}) {
  const g = new THREE.Group(); g.position.set(...pos); g.visible = false; c.add(g);
  const sh = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), new THREE.MeshBasicMaterial({ color: '#FFD45A', transparent: true, opacity: .25, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); g.add(sh);
  const rt = ctex(256, 256, (x) => { const gr = x.createRadialGradient(128, 128, 80, 128, 128, 128); gr.addColorStop(0, 'rgba(255,220,120,0)'); gr.addColorStop(.7, 'rgba(255,214,90,.95)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); });
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); ring.rotation.x = -Math.PI / 2; ring.position.y = (o.y0 ?? -pos[1]) + .03; g.add(ring);
  const ring2 = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), ring.material.clone()); g.add(ring2); // anel em pé virado pra câmera (pega bem de frente)
  const nucleo = sprite('#FFE69A', 1, 0); g.add(nucleo);
  const dur = o.dur || 1.3, R = o.r || 12;
  return (u, cm) => { const on = u > -.25 && u < dur; g.visible = on; if (!on) return 0; const k = clamp(u / dur), q = o.dentro ? 1 - Math.pow(k, .7) : Math.pow(k, .55);
    const r = Math.max(.05, R * q); sh.scale.setScalar(r); ring.scale.setScalar(r); ring2.scale.setScalar(r * .9); if (cm) ring2.quaternion.copy(cm.quaternion);
    const f = u < 0 ? 0 : (o.dentro ? k : 1 - k); sh.material.opacity = .1 * f; ring.material.opacity = .85 * f; ring2.material.opacity = .3 * f * clamp(r / 3);
    const pre = clamp((u + .25) / .25); nucleo.material.opacity = (u < .15 ? pre : Math.max(0, 1 - (u - .15) / .4)) * .55; nucleo.scale.setScalar(.4 + pre * .7);
    return f; };
}
/** Pó dourado: partículas que se desfazem/sobem de uma caixa (tudo que o poder fez "virando pó"). */
export function poOuro(c, box, o = {}) {
  const n = o.n || 160, S = []; let s0 = 3; const R = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; };
  for (let i = 0; i < n; i++) { const s = sprite(i % 4 ? '#FFD45A' : '#FFFFFF', (o.size || .1) * (.5 + R()), 0); s.position.set(box[0] + R() * (box[1] - box[0]), box[2] + R() * (box[3] - box[2]), box[4] + R() * (box[5] - box[4])); s.userData = { b: s.position.clone(), v: new THREE.Vector3((R() - .5) * .6, .4 + R() * .8, (R() - .5) * .6), d: R() * .5 }; c.add(s); S.push(s); }
  return (u) => S.forEach((s) => { const q = s.userData, t = u - q.d; s.visible = t > 0 && t < 2.2; if (!s.visible) return; s.position.copy(q.b).addScaledVector(q.v, t); s.material.opacity = Math.sin(Math.min(1, t / 2.2) * Math.PI) * .95; });
}
/** "Trava" do tempo: devolve o tempo da história congelado por meio segundo a partir de t0 (efeito poder). */
export const trava = (t, t0, d = .5) => t < t0 ? t : t < t0 + d ? t0 : t - d;
/** Batimento (0..1) num ritmo bpm. */
export const pulso = (t, bpm = 70) => { const f = (t * bpm / 60) % 1; return Math.exp(-f * 9) + .5 * Math.exp(-Math.abs(f - .18) * 18); };
/** Câmera girando em volta de um ponto: raio r, altura y, ângulo a0→a1 (graus). */
export function orbita(cm, alvo, r, y, a0, a1, k) { const a = lerp(a0, a1, k) * Math.PI / 180; const p = [alvo[0] + Math.sin(a) * r, alvo[1] + y, alvo[2] + Math.cos(a) * r]; cam(cm, [[0, p], [1, p]], [[0, alvo], [1, alvo]], 0, 0, 0); }
/** Ritmo de compressão (100–120/min): devolve 0..1 (1 = braço embaixo). */
export const compr = (t, bpm = 110) => { const f = (t * bpm / 60) % 1; return f < .45 ? smooth(f / .45) : 1 - smooth((f - .45) / .55); };
