// Atalhos usados por todas as cenas deste vídeo.
import * as THREE from 'three';
import { mk, cam, ator, rosto, fala, sentar, naMao, soma, vivo, vivoS, parado, andar, correr, kv, clamp, lerp, easeIO, easeOut, frenteDe } from './cf.js';
/** Suavização de um valor 0..1 (smoothstep). */
export const smooth = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
import { T } from './tempo.js';
export { T, THREE, cam, ator, rosto, fala, sentar, naMao, soma, vivo, vivoS, parado, andar, correr, kv, clamp, lerp, easeIO, easeOut, frenteDe };

/** Cena com k = 0..1 (progresso) além de u (segundos desde o começo). U(t, k, cm, u). */
export function cena(a, b, o, build) {
  const d = Math.max(.05, b - a);
  return mk(a, b, { bg: '#111', fov: 40, limpa: false, perto: true, ...o }, (c, s) => { const U = build(c, s); return (t, u, cm) => U(t, clamp(u / d), cm, u); });
}
/** Mãos nos bolsos (o costume do Guilherme e do Elias). */
export const BOLSO = { shL: [-8, 16], elL: 30, shR: [-8, 16], elR: 30 };
export const BOLSO_R = { shR: [-8, 16], elR: 30 };
/** Parado com as mãos no bolso, respirando. */
export const bolso = (t, seed = 0, amp = 1) => soma(vivo(t, seed, amp), BOLSO);
/** Revelação do negativo: neg=1 até t0, depois flash e positivo. */
export function revela(t, t0, d = .3) { const k = clamp((t - t0) / d); return { neg: 1 - smooth(k), flash: k > 0 && k < 1 ? Math.sin(Math.PI * k) * .85 : 0 }; }
/** Grão de filme (antes de 2000). */
export const VELHO = { old: 1, sep: .2, vig: .6 };
export const NOITE = { tint: '#C8D2FF', exposure: .85 };
/** Ponto de mira na cabeça do personagem (com altura extra dy). */
export const cabeca = (k, dy = .2, dz = 0) => { k.headG.updateMatrixWorld(true); const v = k.headG.localToWorld(new THREE.Vector3(0, dy, dz)); return [v.x, v.y, v.z]; };
/** Interpolação de chaves [[t, valor]] em segundos absolutos (números). */
export const kt = (t, K) => kv(t, K);
/** Treme (para o "tum"). */
export const tremor = (t, t0, f = 1) => { const k = clamp((t - t0) / .35); return k > 0 && k < 1 ? (1 - k) * f : 0; };
/** Câmera tremendo junto com o impacto: devolve um deslocamento [x,y,z]. */
export const sacud = (t, t0, f = .03) => { const a = tremor(t, t0, f); return [Math.sin(t * 90) * a, Math.cos(t * 77) * a, 0]; };
export const add3 = (p, d) => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
/** Cortes alternados rápidos entre duas montagens (A/B) — devolve uma lista de cenas. */
export function alterna(a, b, n, fA, fB) { const L = []; const d = (b - a) / n; for (let i = 0; i < n; i++) L.push(cena(a + i * d, a + (i + 1) * d, {}, i % 2 ? fB : fA)); return L; }
/** Plano preto vazio com mesa escura (para closes de fotos). */
export function mesaEscura(c, cor = '#2A1E18', luz = '#FFE8C8') {
  c.add(new THREE.AmbientLight('#FFFFFF', .55)); const k = new THREE.DirectionalLight(luz, 1.6); k.position.set(1, 4, 2); c.add(k);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshToonMaterial({ color: cor })); m.rotation.x = -Math.PI / 2; c.add(m); return m;
}
/** Plano que cobre a tela inteira a uma distância d da câmera (para fotos em tela cheia). */
export function telaCheia(cm, obj, d = 1, aspecto = 16 / 9) { const h = 2 * d * Math.tan(cm.fov * Math.PI / 360); obj.position.copy(cm.position).add(cm.getWorldDirection(new THREE.Vector3()).multiplyScalar(d)); obj.quaternion.copy(cm.quaternion); return h; }
