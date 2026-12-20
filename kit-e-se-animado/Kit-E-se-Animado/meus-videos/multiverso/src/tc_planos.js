// Planos reaproveitados em todo o vídeo: mira no rosto, close no olho da meia-noite, vazio azul, sentado no ônibus.
import * as THREE from 'three';
import { cena, ator, rosto, cam, clamp, smooth, lerp, easeIO, deitado, fixo, traj, sprite } from './tc_comum.js';
import { sentado } from './cf.js';
export { sentado };

/** Ponto no espaço da cabeça do personagem (x lado, y altura, z frente) → mundo [x,y,z]. */
export const P = (k, x = 0, y = .25, z = 0) => { // a mira ignora o balanço automático (vida/energia): a câmera não chacoalha junto com a cabeça
  const H = k.headG.rotation, To = k.torsoG.rotation, V = k._viva && k._viva.d, en = k._en || { dx: 0, dy: 0, dz: 0 }; const s = [H.x, H.y, H.z, To.x, To.y, To.z];
  if (V) { H.x -= V[0]; H.y -= V[1]; H.z -= V[2]; To.x -= V[3]; To.z -= V[4]; } To.x -= en.dx; To.y -= en.dy; To.z -= en.dz;
  k.headG.updateWorldMatrix(true, false); const v = k.headG.localToWorld(new THREE.Vector3(x, y, z));
  H.set(s[0], s[1], s[2]); To.set(s[3], s[4], s[5]); k.headG.updateWorldMatrix(true, false); return [v.x, v.y, v.z]; };
/** Ponto no espaço de uma mão. */
export const PM = (k, lado = 'R', x = 0, y = -.06, z = 0) => { const h = k.hands[lado]; h.updateWorldMatrix(true, false); const v = h.localToWorld(new THREE.Vector3(x, y, z)); return [v.x, v.y, v.z]; };
/** Ponto no espaço do corpo (raiz). */
export const PR = (k, x = 0, y = 1, z = 0) => { k.root.updateWorldMatrix(true, false); const v = k.root.localToWorld(new THREE.Vector3(x, y, z)); return [v.x, v.y, v.z]; };
export const mixP = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
/** Câmera que vai de A a B olhando para C→D (pontos já em mundo), k 0..1. */
export const vai = (cm, A, B, C, D, k, roll = 0) => cam(cm, [[0, A], [1, B]], [[0, C], [1, D]], k, roll, 0);

/** Olhos fechando devagar (k 0..1) com piscadas pesadas antes. */
export const fechaOlho = (k) => k < .5 ? (Math.sin(k * 30) > .7 ? .9 : .25 * k) : smooth((k - .5) / .5);

/** MEIA-NOITE: close no olho do personagem deitado (o efeito de tela — relógio, bipe, linha, flash — é da UI).
 *  monta(c) → { k, upd(t,u) } monta o cenário e devolve o ator deitado. o.lado: 1 = câmera à direita do rosto. */
export function meiaNoite(a, b, monta, o = {}) {
  return cena(a, b, { fov: o.fov || 30, bg: '#000' }, (c) => { const M = monta(c); const k = M.k;
    return (t, kk, cm, u) => { if (M.upd) M.upd(t, u); const q = clamp((t - a) / Math.max(.6, (o.fecha ?? b) - a)); rosto(k, null, t, o.emo || 'sono', { blink: fechaOlho(q), look: [0, .1] });
      const s = o.lado || 1; const d = lerp(o.d0 || .9, o.d1 || .5, easeIO(kk)); vai(cm, P(k, s * .4, .32, d), P(k, s * .35, .3, d * .9), P(k, s * .1, .32, 0), P(k, s * .12, .32, 0), kk);
      return { ...(o.fx || { tint: '#B8C4F0', exposure: .78, vig: .85, sat: .75 }), focus: d, range: .25, blur: 6 }; }; });
}

/** Vazio azul escuro com luz azulada de cima (abertura). */
export function vazioAzul(c, o = {}) {
  c.add(new THREE.AmbientLight('#6A8AC8', o.amb ?? .5)); const k = new THREE.DirectionalLight('#9AC8FF', 1.4); k.position.set(1, 4, 3); c.add(k); const r = new THREE.DirectionalLight('#3A5AFF', .8); r.position.set(-3, 1, -2); c.add(r);
  const n = 140; let s0 = 11; const R = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; }; const S = [];
  for (let i = 0; i < n; i++) { const s = sprite(i % 5 ? '#4A7AFF' : '#BFE0FF', .02 + R() * .05, .35 + R() * .4); s.position.set((R() - .5) * 8, R() * 4, -1 - R() * 6); c.add(s); S.push([s, R() * 6.28]); }
  return (t) => S.forEach(([s, f]) => { s.position.y += Math.sin(t * .6 + f) * .0006; s.material.opacity = .25 + .3 * (.5 + .5 * Math.sin(t * 1.3 + f)); });
}

/** Personagem sentado no banco do ônibus / cadeira (altura h do assento no mundo). Mantém a pose sentada e soma extras. */
export function poseSentado(k, t, extra = {}, seed = 0) { k.pose({ ...sentado({}), ...extra, headY: (extra.headY || 0) + Math.sin(t * .7 + seed) * 4 }); }
