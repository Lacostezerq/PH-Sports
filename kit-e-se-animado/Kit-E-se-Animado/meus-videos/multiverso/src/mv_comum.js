// Base comum do vídeo "E se você viajasse pelo multiverso?": reaproveita as ferramentas e define a paleta de cada universo.
export * from './fx_comum.js';
export const AVO = { tint: '#FFF0DE', sat: 1.18, vig: .45, bloom: .4, bloomT: .8, exposure: 1.0 };          // sala da avó: tarde quente
export const SP = { tint: '#FFEAD0', sat: 1.2, vig: .3, bloom: .5, bloomT: .76, exposure: 1.03 };           // São Paulo dourado
export const U7 = { tint: '#E6CCFF', sat: 1.55, vig: .35, bloom: .5, bloomT: .74, exposure: 1.04 };          // lilás e verde-limão
export const U3 = { sep: .8, old: .4, vig: .7, sat: .75, tint: '#FFE0B0', exposure: 1.02 };                  // sépia
export const U41 = { tint: '#B4C4FF', sat: 1.35, vig: .85, bloom: .85, bloomT: .55, exposure: .95 };         // noir azul + neon rosa
export const U10 = { tint: '#F4FAEE', sat: 1.05, vig: .4, bloom: .35, bloomT: .86, exposure: .9 };          // estádio
export const U70 = { sat: .9, vig: .75, tint: '#D8E0EA', exposure: .93, bloom: .35, bloomT: .86 };          // silencioso (cinza)
export const PAL = { tint: '#FFF2E4', sat: 1.25, vig: .55, bloom: .45, bloomT: .8, exposure: .98 };           // palácio ouro e vinho
export const SAL = { tint: '#F4F8FF', sat: 1.25, vig: .3, bloom: .35, bloomT: .88, exposure: .96 };          // deserto de sal
export const NUV = { tint: '#FFD8D0', sat: 1.35, vig: .3, bloom: .6, bloomT: .72, exposure: 1.06 };          // nuvens
export const MAR = { tint: '#DCFFF8', sat: 1.4, vig: .3, bloom: .4, bloomT: .8, exposure: 1.04 };            // mar turquesa
export const NEVE = { tint: '#E2F0FF', sat: 1.15, vig: .35, bloom: .3, bloomT: .9, exposure: .94 };         // neve
export const U5 = { sat: 1.05, vig: .4, bloom: .3, bloomT: .88, exposure: .93 };          // Marginal tomada pelo verde (o céu amarelo vem da luz)
export const FLASH74 = { old: .6, sep: .5, vig: .9, sat: .7, tint: '#C8D8FF', exposure: .9 };               // flashback 1974
/** Cor do pulo (anel de luz) de cada destino. */
export const COR_PULO = { 7: '#C89AFF', 3: '#D8A868', 41: '#FF4AB8', 10: '#5AE05A', 70: '#B8C4D0', 1822: '#F2C040', sal: '#F4F8FF', nuv: '#FF9AB8', mar: '#2AD8C8', neve: '#BFE4FF', 5: '#3AB04A', casa: '#FFC860' };
/** HUD: bateria, minutos e sinal em cada instante (tabela do roteiro). Usado nos close-ups do visor 3D. */
export const HUD_T = [ // [t, bat, min, sinal]
  [103.6, 12, 57, 1], [140.3, 11, 54.5, 1], [146.5, 10, 52, 1], [154.5, 9, 49.5, 1], [164.8, 9, 47, 2], [175.9, 9, 40, 2], [176.6, 8, 40, 2], [198.1, 7, 37, 2], [216.6, 7, 31, 2], [218.0, 7, 31, 5], [219.9, 6, 31, 5],
  [288.0, 5, 15, 5], [291.9, 4, 13.5, 5], [293.8, 3, 12, 5], [295.4, 2, 11, 5], [330.0, 2, 9, 5], [350.4, 1, 3, 5], [376.2, 1, .5, 5], [402.5, 0, .2, 5]];
export function hudEm(t) { let r = HUD_T[0]; for (const h of HUD_T) if (t >= h[0]) r = h; const [t0, bat, min, sinal] = r; const prox = HUD_T[HUD_T.indexOf(r) + 1];
  const m = Math.max(prox ? prox[2] : 0, min - (t - t0) / 60);
  const seta = t >= 332.7 ? (t < 336.2 ? (t - 332.7) * 9 : .35) : null; return { bat, min: Math.max(0, m), sinal, seta }; }
// Física de apoio: o "sentado no chão" original afundava o quadril ~25 cm no chão (medido pelo detector de colisão). Neste vídeo ele encosta no chão.
import { G as _G } from './fx_comum.js';
_G.sentadoChao.bob = -.22;
