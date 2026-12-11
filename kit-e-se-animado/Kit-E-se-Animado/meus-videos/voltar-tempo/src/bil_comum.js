// Atalhos das cenas de "E se você ficasse bilionário?".
import * as THREE from 'three';
export * from './env_comum.js';
import { cena as cena0, cam, clamp, smooth, lerp, easeIO, cabeca, T } from './env_comum.js';
import { G } from './mov.js';
import { tela } from './objetos.js';
export { G };
/** VERDE × CINZA: dinheiro dominando (saturado e dourado) / perdeu tudo (frio e sem cor). */
export const RICO = { sat: 1.38, tint: '#FFF0C8', bloom: .45, bloomT: .8 };
export const RICO2 = { sat: 1.6, tint: '#FFE2A0', bloom: .7, bloomT: .7, exposure: 1.06 };
export const CINZA = { sat: .3, tint: '#D4DEEC', vig: .6, exposure: .92 };
export const CCTV = { cctv: 1, vig: .5 };
export const GRAO = { old: 1, sep: .25, vig: .6 };
/** Ajoelhado na frente da prateleira, mexendo nas latas. */
export const ajoelhaLata = (t, a = 1) => ({ ...G.ajoelhado, lean: 14, headX: 10, shR: [62 + Math.sin(t * 4) * 6 * a, 10], elR: 40 + Math.sin(t * 4 + 1) * 10 * a, shL: [30, 10], elL: 30 });
/** Tela 2D cheia (gravação de câmera, mapa, revista, gráficos): draw(x, w, h, t, k, u) a cada quadro.
 *  o.zoom (aproximação ao longo do plano), o.pan [dx, dy] (deriva da câmera), o.fx (FX fixo ou fn(t,k)), o.fps. */
export function tela2D(a, b, draw, o = {}) {
  return cena(a, b, { fov: 30, bg: o.bg || '#000' }, (c) => {
    const W = 1.6, H = .9; const s = tela(W, H, o.res || 1280, true); c.add(s); const d = (H / 2) / Math.tan(15 * Math.PI / 180);
    const z0 = o.z0 ?? .99, z1 = z0 - (o.zoom ?? .07); const p = o.pan || [0, 0];
    return (t, k, cm, u) => { s.paint(o.parado ? 'p' : Math.round(t * (o.fps || 15)), (x, w, h) => draw(x, w, h, t, k, u));
      const e = o.ease ? smooth(k) : k; const P = [p[0] * .1 * e, p[1] * .1 * e, d * lerp(z0, z1, e)]; cam(cm, [[0, P], [1, P]], [P[0], P[1], 0], k, o.roll ? o.roll * (k - .5) : 0, 0);
      return { blur: 0, bloom: .2, ...(typeof o.fx === 'function' ? o.fx(t, k) : (o.fx || {})) }; };
  });
}
/** Linhas de cena de vídeo (VHS) por cima de um desenho 2D. */
export function linhasVHS(x, w, h, t, f = 1) { for (let y = 0; y < h; y += 4) { x.fillStyle = `rgba(0,0,0,${.12 * f})`; x.fillRect(0, y, w, 2); } const yb = ((t * .37) % 1) * h; x.fillStyle = `rgba(255,255,255,${.06 * f})`; x.fillRect(0, yb, w, h * .05); }
/** Câmera lenta: tempo "lento" a partir de t0 (velocidade v). */
export const lento = (t, t0, v = .3) => t < t0 ? t : t0 + (t - t0) * v;
/** Pisca 0/1 a partir de t0 (para "freeze" curto). */
export const congela = (t, t0) => Math.min(t, t0);
/** Rampa 0..1 entre a e a+d. */
export const rp = (t, a, d = .4) => smooth(clamp((t - a) / d));
/** Ponto [x,y,z] somado. */
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
/** Contraluz/rim para dramatizar. */
export function rim(c, cor = '#FFFFFF', i = 1.2, pos = [0, 3, -4]) { const l = new THREE.DirectionalLight(cor, i); l.position.set(...pos); c.add(l); return l; }
export { T };
/** Cena com rede de segurança: se a câmera mira um rosto, ela se afasta até a cabeça caber (~45% da altura). */
import { assentar } from './chao.js';
export function cena(a, b, o, build) { return cena0(a, b, { perto: .62, ...o }, (c, st) => { const U = build(c, st); return (t, k, cm, u) => { const r = U(t, k, cm, u); if (!o || o.chao !== false) assentar(c); return r; }; }); }
/** Câmera em volta de um personagem: d = distância [início, fim] do centro da cabeça, a = ângulo [início, fim] em graus
 *  em relação ao lado que ele olha (0 = de frente, 90 = do lado esquerdo dele), y = altura extra [ini, fim], ay = altura do alvo (no pescoço = 0, centro da cabeça = .26).
 *  Close de rosto: d ≈ 2.0 com fov 34. Meio corpo: d ≈ 3. */
export function camK(cm, k, u, o = {}) {
  const D = o.d || [2.2, 1.9], A = o.a || [0, 0], Y = o.y || [0, 0]; const h = cabeca(k, o.ay ?? .22); const ry = (o.ry ?? k.root.rotation.y);
  const q = o.ease === false ? u : easeIO(u); const d = lerp(D[0], D[1], q), a = lerp(A[0], A[1], q) * Math.PI / 180, y = lerp(Y[0], Y[1], q);
  const p = [h[0] + Math.sin(ry + a) * d, h[1] + y, h[2] + Math.cos(ry + a) * d]; if (o.xlim) p[0] = clamp(p[0], -o.xlim, o.xlim); const alvo = o.alvo || [h[0] + (o.dx || 0), h[1] + (o.dyA || 0), h[2]];
  cam(cm, [[0, p], [1, p]], [[0, alvo], [1, alvo]], 0, o.roll || 0, o.viva ?? .5); return h;
}
/** Dois personagens no quadro: câmera no meio deles, afastada pelo lado (a em graus em volta do ponto médio). */
export function cam2(cm, k1, k2, u, o = {}) {
  const h1 = cabeca(k1, .15), h2 = cabeca(k2, .15); const m = [(h1[0] + h2[0]) / 2, (h1[1] + h2[1]) / 2, (h1[2] + h2[2]) / 2]; const dx = h2[0] - h1[0], dz = h2[2] - h1[2];
  const base = Math.atan2(dz, -dx); const q = easeIO(u); const D = o.d || [3.2, 2.8], A = o.a || [0, 0], Y = o.y || [.1, .1]; const d = lerp(D[0], D[1], q), a = base + lerp(A[0], A[1], q) * Math.PI / 180;
  const p = [m[0] + Math.sin(a) * d, m[1] + lerp(Y[0], Y[1], q), m[2] + Math.cos(a) * d]; if (o.xlim) p[0] = clamp(p[0], -o.xlim, o.xlim); cam(cm, [[0, p], [1, p]], [[0, [m[0], m[1] + (o.dyA || 0), m[2]]], [1, [m[0], m[1] + (o.dyA || 0), m[2]]]], 0, 0, o.viva ?? .5); return m;
}
