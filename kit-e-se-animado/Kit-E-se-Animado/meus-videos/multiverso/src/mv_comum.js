// Base comum do vídeo "E se você viajasse pelo multiverso?": reaproveita as ferramentas e define a paleta de cada universo.
export * from './fx_comum.js';
export const AVO = { tint: '#FFF0DE', sat: 1.18, vig: .45, bloom: .4, bloomT: .8, exposure: 1.0 };          // sala da avó: tarde quente
export const SP = { tint: '#FFEAD0', sat: 1.2, vig: .3, bloom: .5, bloomT: .76, exposure: 1.03 };           // São Paulo dourado
export const U7 = { tint: '#E6CCFF', sat: 1.5, vig: .35, bloom: .35, bloomT: .82, exposure: 1.0 };          // lilás e verde-limão
export const U3 = { sep: .8, old: .4, vig: .7, sat: .75, tint: '#FFE0B0', exposure: 1.02 };                  // sépia
export const U41 = { tint: '#B4C4FF', sat: 1.35, vig: .85, bloom: .85, bloomT: .55, exposure: .95 };         // noir azul + neon rosa
export const U10 = { tint: '#F4FAEE', sat: 1.05, vig: .4, bloom: .35, bloomT: .86, exposure: .9 };          // estádio
export const U70 = { sat: .9, vig: .75, tint: '#D8E0EA', exposure: .93, bloom: .35, bloomT: .86 };          // silencioso (cinza)
export const PAL = { tint: '#FFF4EA', sat: 1.25, vig: .55, bloom: .32, bloomT: .86, exposure: .96 };           // palácio ouro e vinho
export const SAL = { tint: '#F4F8FF', sat: 1.25, vig: .3, bloom: .35, bloomT: .88, exposure: .96 };          // deserto de sal
export const NUV = { tint: '#FFD8D0', sat: 1.35, vig: .3, bloom: .6, bloomT: .72, exposure: 1.06 };          // nuvens
export const MAR = { tint: '#DCFFF8', sat: 1.4, vig: .3, bloom: .4, bloomT: .8, exposure: 1.04 };            // mar turquesa
export const NEVE = { tint: '#E2F0FF', sat: 1.15, vig: .35, bloom: .3, bloomT: .9, exposure: .94 };         // neve
export const U5 = { sat: 1.05, vig: .4, bloom: .3, bloomT: .88, exposure: .93 };          // Marginal tomada pelo verde (o céu amarelo vem da luz)
export const FLASH74 = { old: .6, sep: .5, vig: .9, sat: .7, tint: '#C8D8FF', exposure: .9 };               // flashback 1974
/** Cor do pulo (anel de luz) de cada destino. */
export const COR_PULO = { 7: '#C89AFF', 3: '#D8A868', 41: '#FF4AB8', 10: '#5AE05A', 70: '#B8C4D0', 1822: '#F2C040', sal: '#F4F8FF', nuv: '#FF9AB8', mar: '#2AD8C8', neve: '#BFE4FF', 5: '#3AB04A', casa: '#FFC860' };
/** HUD: bateria, minutos e sinal em cada instante (tabela do roteiro). Usado nos close-ups do visor 3D. */
import { HUD_T, SETA } from './hud_t.js'; export { HUD_T };
export function hudEm(t) { let r = HUD_T[0]; for (const h of HUD_T) if (t >= h[0]) r = h; const [t0, bat, min, sinal] = r; const prox = HUD_T[HUD_T.indexOf(r) + 1];
  const m = Math.max(prox ? prox[2] : 0, min - (t - t0) / 60);
  const seta = t >= SETA[0] ? (t < SETA[1] ? (t - SETA[0]) * 9 : .35) : null; return { bat, min: Math.max(0, m), sinal, seta }; }
// Física de apoio: o "sentado no chão" original afundava o quadril ~25 cm no chão (medido pelo detector de colisão). Neste vídeo ele encosta no chão.
import { G as _G } from './fx_comum.js';
_G.sentadoChao.bob = -.22;
