// Atalhos das cenas de "E se você voltasse no tempo?".
import * as THREE from 'three';
export * from './deus_comum.js';
import { cam, clamp, smooth, lerp, easeIO, cena } from './deus_comum.js';
import { ctex } from './motor/toon.js';
import { sprite } from './efeitos.js';
export { sprite, ctex };

/** Visual de cada época (grade). */
export const MUSEU = { tint: '#E8EEFF', sat: 1.05, bloom: .4, bloomT: .8 };
export const ESCURO = { vig: .75, exposure: .92, bloom: .45, bloomT: .8 };
export const CASA = { tint: '#FFF2E2', sat: 1.08 };
export const E2018 = { tint: '#E6ECFF', sat: .92 };
export const E2010 = { tint: '#FFF0DE', sat: 1.1 };
export const E94 = { tint: '#FFE8C0', sat: 1.3, old: .35, vig: .5 };
export const E62 = { old: 1, sep: .45, sat: .55, vig: .62, tint: '#F4E2C0' };
export const E1898 = { old: .7, sep: .7, sat: .45, vig: .65, tint: '#F0D8B0' };
export const E1770 = { tint: '#DCE8D4', sat: .85, vig: .62 };
export const E1514 = { tint: '#FFF2DA', sat: 1.12, vig: .5 };
export const MATA = { tint: '#E4F2DC', sat: 1.05, vig: .55 };
export const GELO = { tint: '#F2F0E6', sat: 1.0, vig: .55, bloom: .5, bloomT: .75 };
export const PRE = { tint: '#FFF0D0', sat: 1.12, vig: .55 };
export const CRET = { tint: '#FFD8B0', sat: 1.2, vig: .6, bloom: .55, bloomT: .7 };
export const FUTURO = { vig: 1.0, sat: .7, tint: '#C8D8FF', old: .4, exposure: .9 };
export const LEMBRA = { bloom: .7, bloomT: .55, exposure: 1.12, sat: .55, vig: .2, tint: '#FFF6EC' };

/** Câmera fixa / trajeto simples. */
export const fixo = (cm, P, Q, roll = 0, viva) => cam(cm, [[0, P], [1, P]], [[0, Q], [1, Q]], 0, roll, viva);
export const traj = (cm, P0, P1, Q0, Q1, k, roll = 0, viva) => cam(cm, [[0, P0], [1, P1]], [[0, Q0], [1, Q1]], k, roll, viva);
/** Tremor contínuo da câmera (chão tremendo, passos). */
export const chacoalha = (cm, f = .02, t = 0, hz = 13) => { cm.position.x += Math.sin(t * hz * 6.28) * f; cm.position.y += Math.sin(t * hz * 5.1 + 1) * f * .8; };
/** Passos pesados: 0..1 com pico a cada período. */
export const baque = (t, per = 1.6, ph = 0) => { const f = ((t + ph) / per) % 1; return Math.exp(-f * 10); };

/** TELA DIVIDIDA: monta uma segunda cena (build2(c2, cam2) → upd(t, k, cam2)) renderizada na metade direita do quadro.
 *  Devolve (t, k, cm) a chamar DEPOIS de posicionar a câmera principal. o.entra: tempo (s) da cortina abrindo. */
export function divisao(c, build2, o = {}) {
  const c2 = new THREE.Scene(); c2.background = new THREE.Color(o.bg || '#8AB0D8'); const cam2 = new THREE.PerspectiveCamera(o.fov || 40, 960 / 1080, .1, 900);
  const U2 = build2(c2, cam2) || (() => {});
  const rt = new THREE.WebGLRenderTarget(960, 1080, { samples: 4 }); rt.texture.colorSpace = THREE.LinearSRGBColorSpace;
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: rt.texture, depthTest: false, depthWrite: false, toneMapped: false }));
  tela.renderOrder = 998; tela.frustumCulled = false; c.add(tela);
  const barra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#FFFFFF', depthTest: false, depthWrite: false, toneMapped: false })); barra.renderOrder = 999; barra.frustumCulled = false; c.add(barra);
  const dir = new THREE.Vector3(), dx = new THREE.Vector3(), up = new THREE.Vector3();
  return (t, k, cm, u = 0) => { U2(t, k, cam2, u);
    const r = window.ST && window.ST.r; if (r) { const ant = r.getRenderTarget(); r.setRenderTarget(rt); r.clear(); r.render(c2, cam2); r.setRenderTarget(ant); }
    cm.updateMatrixWorld(true); const d = .3, h = 2 * d * Math.tan(cm.fov * Math.PI / 360), w = h * cm.aspect; const e = smooth(clamp((u - (o.atraso || 0)) / (o.entra ?? .45)));
    cm.getWorldDirection(dir); dx.set(1, 0, 0).applyQuaternion(cm.quaternion); up.set(0, 1, 0).applyQuaternion(cm.quaternion);
    const ww = w / 2 * e; tela.position.copy(cm.position).addScaledVector(dir, d).addScaledVector(dx, w / 2 - ww / 2); tela.quaternion.copy(cm.quaternion); tela.scale.set(Math.max(1e-4, ww), h, 1);
    tela.material.map.repeat.set(e, 1); tela.material.map.offset.set(0, 0);
    barra.position.copy(cm.position).addScaledVector(dir, d * .999).addScaledVector(dx, w / 2 - ww); barra.quaternion.copy(cm.quaternion); barra.scale.set(w * .006, h, 1); barra.visible = e > .01; };
}

/** Partículas genéricas (espirro, poeira, faíscas): n sprites saindo de p0 com velocidade aleatória num cone. */
export function jato(c, p0, dir, o = {}) {
  const n = o.n || 60, S = []; let s0 = o.seed || 7; const R = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; };
  for (let i = 0; i < n; i++) { const s = sprite(o.cor || '#E8F4FF', (o.size || .02) * (.5 + R()), 0); const v = new THREE.Vector3(dir[0] + (R() - .5) * (o.abre ?? .6), dir[1] + (R() - .5) * (o.abre ?? .6), dir[2] + (R() - .5) * (o.abre ?? .6)).normalize().multiplyScalar((o.vel || 2) * (.4 + R() * .8)); s.userData = { v, d: R() * (o.espalha || .12) }; c.add(s); S.push(s); }
  return (u) => S.forEach((s) => { const q = s.userData, t = u - q.d; s.visible = t > 0 && t < (o.vida || 2.2); if (!s.visible) return; const arr = Math.exp(-t * (o.atrito ?? 1.6));
    s.position.set(p0[0] + q.v.x * (1 - arr) / (o.atrito ?? 1.6), p0[1] + q.v.y * (1 - arr) / (o.atrito ?? 1.6) - (o.g ?? .15) * t * t, p0[2] + q.v.z * (1 - arr) / (o.atrito ?? 1.6)); s.material.opacity = (o.op ?? .9) * Math.min(1, t * 8) * (1 - t / (o.vida || 2.2)); });
}
/** Onda de calor/zumbido saindo da pedra: anéis translúcidos crescendo. */
export function zumbido(c, pos, o = {}) {
  const tx = ctex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 90, 128, 128, 128); g.addColorStop(0, 'rgba(160,210,255,0)'); g.addColorStop(.8, 'rgba(170,220,255,.9)'); g.addColorStop(1, 'rgba(160,210,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  const A = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: o.cor || '#FFFFFF' })); m.position.set(...pos); c.add(m); return m; });
  return (u, f = 1, cm) => A.forEach((m, i) => { const q = ((u * (o.vel || .9) + i / 4) % 1); m.scale.setScalar((o.r || .2) + q * (o.R || 1.4)); m.material.opacity = f * .5 * Math.sin(q * Math.PI); if (cm) m.quaternion.copy(cm.quaternion); else m.rotation.x = -Math.PI / 2; });
}
