// Atalhos das cenas de "E se você pudesse virar qualquer animal?".
import * as THREE from 'three';
export * from './tc_comum.js';
import { cena, cam, clamp, lerp, smooth, easeIO, ator, rosto, soma, vivo, sprite } from './tc_comum.js';
import { T } from './tempo.js';
import { tela2D } from './bil_comum.js';
import { transforma, roupaChao, flutua } from './an_fx.js';
export { T, tela2D };
export { P, PM, PR, vai, mixP } from './tc_planos.js';

// ------------------------------------------------------------------ CORES (grade)
export const NOITE = { tint: '#B8C6FF', sat: .95, vig: .62, bloom: .55, bloomT: .72 };           // madrugada no prédio, thriller
export const CLIN = { tint: '#F6FFF8', sat: 1.12, vig: .3 };                                      // clínica de manhã
export const TARDE = { tint: '#FFD8B0', sat: 1.15, bloom: .4, bloomT: .78 };
export const POMBO = { sat: 1.75, vig: .55, bloom: .35, bloomT: .78, exposure: 1.04 };             // visão de pombo: ultra saturada
export const RATO = { exposure: .72, vig: 1.0, sat: .6, tint: '#D8E4FF' };                         // túnel escuro
export const GATO = { tint: '#86FF9E', sat: .35, exposure: 1.12, vig: .8, bloom: .5, bloomT: .7 };   // visão noturna verde
export const CAO = { tint: '#DCE0FF', sat: .6, vig: .55, bloom: .5, bloomT: .7 };                 // cachorro: menos cor (azul/amarelo) — o cheiro brilha
export const GAMBA = { vig: 1.15, exposure: .72, sat: .45, tint: '#E8E0FF' };
export const FLASHB = { old: .55, sep: .35, vig: .85, sat: .7, tint: '#FFD8A8' };                 // flashback do Pantanal (bordas escuras)
export const TENSO = { tint: '#A8B8E8', sat: .8, vig: .78, bloom: .5, bloomT: .7, exposure: .92 };  // chácara / onça
export const IMAG = { sat: .55, tint: '#F4F4FF', vig: .3, bloom: .3, bloomT: .86, exposure: .9 }; // imaginação (borda branca)
export const AMANH = { tint: '#FFD0A0', sat: 1.1, bloom: .5, bloomT: .75 };                       // amanhecer laranja
export const FRIO = { tint: '#D8E4F0', sat: .6, vig: .7 };                                        // interrogatório

// ------------------------------------------------------------------ SEQUÊNCIA DE PLANOS
/** Monta uma lista de planos encostados: L = [[início, (a, b) => cena], ...]; cada plano vai até o começo do próximo (o último até `fim`). */
export function seq(L, fim) { return L.map(([a, mk], i) => mk(a, i < L.length - 1 ? L[i + 1][0] : fim)); }
/** Tempo de uma frase da narração (atalho): F(linha, 'frase', n). */
export const F = (l, p, n) => T(l, p, n);

// ------------------------------------------------------------------ CÂMERA
/** Órbita em volta de um ponto: r raio, h altura, a0→a1 ângulos (graus), alvo. */
export function orbita(cm, alvo, r, h, a0, a1, k, o = {}) { const a = lerp(a0, a1, o.ease === false ? k : easeIO(k)) * Math.PI / 180; const rr = Array.isArray(r) ? lerp(r[0], r[1], easeIO(k)) : r; const hh = Array.isArray(h) ? lerp(h[0], h[1], easeIO(k)) : h;
  const p = [alvo[0] + Math.sin(a) * rr, alvo[1] + hh, alvo[2] + Math.cos(a) * rr]; cam(cm, [[0, p], [1, p]], [[0, alvo], [1, alvo]], 0, o.roll || 0, o.viva ?? .4); }
/** Câmera de P0→P1 olhando Q0→Q1 (com easing), com tremida opcional (tensão). */
export function move(cm, P0, P1, Q0, Q1, k, o = {}) { const e = o.ease === false ? k : o.ease === 'out' ? 1 - (1 - k) * (1 - k) : easeIO(k); const P = P0.map((v, i) => lerp(v, P1[i], e)), Q = Q0.map((v, i) => lerp(v, Q1[i], e));
  cam(cm, [[0, P], [1, P]], [[0, Q], [1, Q]], 0, o.roll || 0, o.viva ?? .5); if (o.treme) { const t = o.t || 0; cm.position.x += Math.sin(t * 23) * o.treme + Math.sin(t * 37) * o.treme * .5; cm.position.y += Math.sin(t * 29 + 1) * o.treme * .8; } }
/** Câmera lenta: remapeia o tempo do plano em volta de um instante (fator f < 1 = mais lento perto de tc). */
export const lento = (u, uc, f = .25) => u < uc ? u * 1 : uc + (u - uc) * f;

// ------------------------------------------------------------------ TRANSFORMAÇÕES PRONTAS
/** Guilherme (ator) → bicho, ou bicho → Guilherme. Devolve { upd(t), roupa }. o.cor 'dourado' (padrão) | 'escuro'. */
export function vira(c, de, para, centro, o = {}) {
  const roupa = o.roupa === false ? null : (o.roupa || roupaChao(o.roupaCor || {})); if (roupa) { roupa.position.set(centro[0] + (o.roupaDx || 0), o.chao ?? 0, centro[2] + (o.roupaDz || 0)); roupa.visible = false; c.add(roupa); }
  const ref = (k) => k ? (k.root ? { root: k.root, escala: k.root.scale.x, olho: k.headG ? (i) => { const v = new THREE.Vector3(i ? .055 : -.055, .27, .13); k.headG.localToWorld(v); return [v.x, v.y, v.z]; } : (k.olhoPos || null) } : { root: k.g, escala: k.g.scale.x || 1, olho: k.olhoPos || null }) : null;
  const up = transforma(c, ref(de), ref(para), { centro, alt: o.alt || 1.3, raio: o.raio || .55, cor: o.cor || 'dourado', t0: o.t0 || 0, dur: o.dur || 1.8, roupa: o.cai === false ? null : roupa, n: o.n || 110, tam: o.tam || .05, flash: o.flash || 2.2, ry0: o.ry0 || 0 });
  return { upd: up, roupa };
}

// ------------------------------------------------------------------ AR COM PARTÍCULAS (todo plano bonito tem)
export const poeira = (c, box, o = {}) => flutua(c, box, { n: o.n || 50, tam: o.tam || .025, op: o.op ?? .5, cor: o.cor || '#FFF2D8', seed: o.seed || 3 });
export const penasAr = (c, box, o = {}) => flutua(c, box, { n: o.n || 24, pena: true, cor: o.cor || '#C8CCD4', seed: o.seed || 8, cai: o.cai });

/** Pose de pé com vida forte (nunca parado). */
export const vivoF = (t, s = 0, a = 1.3) => soma({ shL: [0, 9], shR: [0, 9], elL: 12, elR: 12 }, vivo(t, s, a));
/** Olhar num ponto do mundo (só gira a cabeça/tronco em y). Devolve o ângulo relativo em graus. */
export function olharPara(k, p) { const r = k.root.position; const a = Math.atan2(p[0] - r.x, p[2] - r.z) - k.root.rotation.y; let d = ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return clamp(d * 180 / Math.PI, -70, 70); }
