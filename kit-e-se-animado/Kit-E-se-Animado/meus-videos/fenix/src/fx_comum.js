// Base comum do vídeo "Poderes do Deadpool" (Fênix): reaproveita as ferramentas e define as paletas por lugar (Parte B do roteiro).
export * from './an_comum.js';
export const CRISE = { tint: '#B8D0FF', sat: 1.35, vig: .6, bloom: .6, bloomT: .7, exposure: 1.05 };   // sala de crise: azul elétrico + vermelho
export const NOVENTA = { old: .5, sep: .45, vig: .85, sat: .8, tint: '#FFD8A0' };                       // arquivo 1990 (VHS âmbar)
export const NEON = { tint: '#E8C8FF', sat: 1.55, vig: .55, bloom: .75, bloomT: .62, exposure: 1.1 };   // Eixo à noite: magenta e ciano
export const IML = { tint: '#D0FFF8', sat: 1.25, vig: .45, bloom: .45, bloomT: .8, exposure: 1.08 };    // IML: ciano frio
export const ENTARDECER = { tint: '#FFD0C0', sat: 1.45, bloom: .55, bloomT: .72, exposure: 1.06 };      // rua roxa e laranja
export const CARRO = { tint: '#D8C8FF', sat: 1.4, vig: .7, bloom: .7, bloomT: .62 };                     // carro à noite
export const SHOP = { tint: '#FFF4E8', sat: 1.6, vig: .3, bloom: .45, bloomT: .78, exposure: 1.08 };    // praça de alimentação
export const GELO = { tint: '#C8E4FF', sat: 1.3, vig: .65, bloom: .6, bloomT: .7, exposure: 1.02 };     // galpão 4
export const FUNDO = { tint: '#A8C8FF', sat: 1.2, vig: .9, bloom: .7, bloomT: .6, exposure: .95 };      // subsolo
export const QUENTE = { tint: '#FFE0C0', sat: 1.25, vig: .4, bloom: .4, bloomT: .8 };                   // enfermaria
export const POR = { tint: '#FFC8B0', sat: 1.5, bloom: .55, bloomT: .72, exposure: 1.05 };              // estacionamento ao pôr do sol
export const PAUSA = { sat: 0, vig: .6, exposure: .95 };                                                // quarta parede (preto e branco)
export { sentado, poseSentado } from './tc_planos.js';
export { linhasVHS, rp, lento as lentoT, congela } from './bil_comum.js';
import { smooth as _sm, clamp as _cl } from './env_comum.js';
/** 0→1 suave a partir do instante a (duração d). */
export const ss = (t, a, d = .4) => _sm((t - a) / d);
/** Pisca rápido (alerta). */
export const piscaR = (t, hz = 3) => (Math.sin(t * hz * 6.283) > 0 ? 1 : 0);
/** Queda de costas (n 0..1): gira o corpo inteiro pra trás até deitar. dir = -1 de costas, 1 de bruços. */
export function tomba(k, n, dir = -1, x, z, ry = 0) { const e = _cl(n); k.root.rotation.order = 'YXZ'; k.root.rotation.set(dir * e * Math.PI / 2, ry, 0); k.root.position.set(x, .2 * e * e, z + (-dir) * 0); if (k.sombra) k.sombra.visible = e < .5; }
/** Volta de pé (zera a rotação). */
export function dePe(k) { k.root.rotation.order = 'XYZ'; k.root.rotation.x = 0; k.root.rotation.z = 0; if (k.sombra) k.sombra.visible = true; }
/** Valor que vai de a até b em degraus a cada 'p' segundos (contador). */
export const degrau = (t, t0, p) => Math.max(0, Math.floor((t - t0) / p) + 1);
export { treme, ofego, rir, pular, acenar, sacode } from './mov.js';
