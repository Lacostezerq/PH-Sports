// Elenco de "E se você fosse um Deus por 5 dias?" — visual fixo de cada personagem (guia geral do roteiro).
import * as THREE from 'three';
import { pessoa, crianca } from './gente.js';
import { tm, cyl, sph, bx, toon } from './motor/toon.js';
import { sprite } from './efeitos.js';
export { pessoa, crianca };

const gola = (cor, a = .9) => (x, w, h) => { x.fillStyle = cor; x.fillRect(0, h * a, w, h * (1 - a)); };
const T = (x, s, cx, cy, size, cor, peso = 900) => { x.fillStyle = cor; x.font = `${peso} ${size}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };
const junta = (...fs) => (k) => fs.forEach((f) => f && f(k));

/** Brilho dourado do poder: aura na cabeça + pontos de luz nos olhos + pontas dos dedos. k.ouro(a 0..1, maos 0..1). */
const poder = (k) => {
  const g = new THREE.Group(); k.headG.add(g); const aura = sprite('#FFD45A', .9, 0); aura.position.set(0, .2, .05); aura.renderOrder = 4; g.add(aura);
  const olhos = [-1, 1].map((s) => { const o = sprite('#FFE070', .11, 0); o.position.set(s * .075, .2, .24); o.renderOrder = 5; g.add(o); return o; });
  const dedos = ['L', 'R'].map((s) => { const o = sprite('#FFD45A', .16, 0); o.position.set(0, -.07, .02); o.renderOrder = 5; k.hands[s].add(o); return o; });
  k.ouro = (a = 0, m = 0) => { aura.material.opacity = .35 * a; olhos.forEach((o) => { o.material.opacity = a; o.scale.setScalar(.11 + .03 * a); }); dedos.forEach((o) => { o.material.opacity = .9 * m; o.scale.setScalar(.12 + .1 * m); }); };
  k.ouro(0, 0);
};
/** Crachá pendurado no pescoço (o crachá do SAMU — importante no dia 5). */
const cracha = (k) => { const g = new THREE.Group(); g.position.set(0, .2, .15); k.torsoG.add(g); g.add(bx(.075, .1, .006, '#F4F6F8', 0, 0, 0, { out: .002 })); g.add(bx(.075, .022, .007, '#C8302A', 0, .04, .001)); g.add(bx(.04, .035, .007, '#9AB0C8', 0, 0, .002));
  for (const s of [-1, 1]) { const c = bx(.006, .18, .004, '#2E5EA0', s * .045, .1, -.02); c.rotation.z = s * .35; g.add(c); } k.cracha = g; };

// ---------------------------------------------------------------- roupas (estampa do tronco)
/** Moletom azul-marinho com capuz: bolso canguru, cordões claros. */
const moletomAzul = (x, w, h) => { x.fillStyle = '#1E2A48'; x.beginPath(); x.roundRect(w * .3, h * .56, w * .4, h * .3, 26); x.fill(); x.strokeStyle = '#E8E2D6'; x.lineWidth = 7; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 34, 0); x.lineTo(w / 2 + s * 40, h * .3); x.stroke(); } x.fillStyle = '#1C2640'; x.fillRect(0, h * .92, w, h * .08); };
/** Macacão azul do SAMU com faixas refletivas. */
const samu = (nome = 'SAMU 192') => (x, w, h) => { x.fillStyle = '#E8EEF4'; for (const y of [.5, .78]) x.fillRect(0, h * y, w, 22); x.fillStyle = '#F2C230'; for (const y of [.5, .78]) { x.fillRect(0, h * y + 22, w, 6); x.fillRect(0, h * y - 6, w, 6); }
  x.fillStyle = '#E8EEF4'; x.fillRect(w / 2 - 3, 0, 6, h * .5); T(x, nome, w / 2 - 190, h * .3, 30, '#F4F6F8'); x.fillStyle = '#C8302A'; x.fillRect(w / 2 + 150, h * .22, 44, 14); x.fillRect(w / 2 + 165, h * .22 - 15, 14, 44); };
/** Camiseta larga de casa da Dona Sandra. */
const largona = (x, w, h) => { x.fillStyle = '#F4F1EA'; x.beginPath(); x.arc(w / 2, h * .45, 64, 0, 7); x.fill(); x.fillStyle = '#E2443A'; x.beginPath(); x.moveTo(w / 2, h * .56); x.bezierCurveTo(w / 2 - 46, h * .43, w / 2 - 24, h * .32, w / 2, h * .41); x.bezierCurveTo(w / 2 + 24, h * .32, w / 2 + 46, h * .43, w / 2, h * .56); x.fill(); gola('#8A5AA8', .9)(x, w, h); };
/** Camiseta de time genérica do Tiago. */
const time = (x, w, h) => { x.fillStyle = '#F4F1EA'; for (const s of [-1, 1]) x.fillRect(w / 2 + s * 150 - 30, 0, 60, h); x.fillStyle = '#F4F1EA'; x.beginPath(); x.arc(w / 2 + 120, h * .3, 34, 0, 7); x.fill(); T(x, '9', w / 2, h * .5, 120, '#F4F1EA'); gola('#1E6A3A', .9)(x, w, h); };
/** Uniforme de escola (figurantes). */
const escola = (x, w, h) => { gola('#2F4E86', .88)(x, w, h); x.fillStyle = '#2F4E86'; x.beginPath(); x.arc(w / 2 + 120, h * .4, 30, 0, 7); x.fill(); };

// ---------------------------------------------------------------- personagens
const PELE_G = '#C98C66';
const ROSTO_G = { pele: PELE_G, cabelo: 'topete', corCabelo: '#1E1410', nariz: true, sobr: '#1E1410' };
/** Guilherme: 17 anos, moletom azul-marinho com capuz, bermuda cinza (canela à mostra), tênis branco gasto. */
export const GUI = { ...ROSTO_G, camisa: '#26345A', manga: 'longa', calca: '#8A8E96', meia: '#F4F1EA', tenis: '#E8E4DA', sola: '#B8B0A0', escala: .93, estampa: moletomAzul, capuz: '#22304F', extra: poder };
/** Guilherme ensopado de chuva (capuz na cabeça seria escondido pela câmera; o moletom fica mais escuro). */
export const GUI_MOLHADO = { ...GUI, camisa: '#1A2440', calca: '#6E727A', capuz: '#18213A' };
/** Guilherme de pijama (camiseta velha), noite no quarto. */
export const GUI_CASA = { ...ROSTO_G, camisa: '#8A9AA8', manga: 'curta', calca: '#4A5262', meia: PELE_G, tenis: PELE_G, sola: '#2A3A6A', chinelo: '#2A3A6A', escala: .93, estampa: gola('#7A8A98', .9), extra: poder };

/** Dona Sandra: 44 anos, enfermeira do SAMU, coque, crachá. Em casa: camiseta larga e chinelo. */
const ROSTO_M = { pele: '#A86E4A', cabelo: 'coque', corCabelo: '#24160F', cilios: true, nariz: true, brincos: '#E8D8A0' };
export const MAE = { ...ROSTO_M, camisa: '#2A4E8E', manga: 'curta', calca: '#2A4E8E', meia: '#1E1E22', tenis: '#1E1E22', sola: '#0E0E10', escala: .9, estampa: samu(), extra: cracha };
export const MAE_SEMCRACHA = { ...MAE, extra: undefined };
export const MAE_CASA = { ...ROSTO_M, camisa: '#C9A6D8', manga: 'curta', calca: '#4A4A5A', meia: '#A86E4A', tenis: '#A86E4A', sola: '#E2443A', chinelo: '#E2443A', escala: .9, estampa: largona };
/** Mãe de camisola de hospital / volta pra casa (camiseta + casaquinho). */
export const MAE_VOLTA = { ...MAE_CASA, camisa: '#9AB8D8', estampa: gola('#7A98B8', .9) };

/** Tiago: 17 anos, boné virado, camiseta de time genérica, sempre comendo. */
export const TIAGO = { pele: '#7A4A30', cabelo: 'curto', corCabelo: '#120C0A', bone: '#E2443A', boneTras: true, nariz: true, tronco: 'barriga', camisa: '#2E8B4E', manga: 'curta', calca: '#2E3A5A', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#E2443A', escala: .95, estampa: time };
/** Socorrista: colega da mãe, macacão do SAMU, barba, uns 35 anos. */
export const SOCORRISTA = { pele: '#D9A07A', cabelo: 'curto', corCabelo: '#2A1E16', barba: '#2A1E16', nariz: true, camisa: '#2A4E8E', manga: 'curta', calca: '#2A4E8E', meia: '#1E1E22', tenis: '#1E1E22', sola: '#0E0E10', escala: 1.0, estampa: samu() };
export const SOCORRISTA2 = { ...pessoa(3), camisa: '#2A4E8E', manga: 'curta', calca: '#2A4E8E', tenis: '#1E1E22', sola: '#0E0E10', estampa: samu(), escala: .95 };
/** Diretora: séria, de óculos. */
export const DIRETORA = { pele: '#E0A884', cabelo: 'chanel', corCabelo: '#5A4A40', oculos: true, cilios: true, nariz: true, camisa: '#5A3A5E', manga: 'longa', calca: '#2A2E38', saia: '#2A2E38', tenis: '#14100E', sola: '#14100E', escala: .92, estampa: gola('#4A2E4E', .9) };
/** Senhora do pastel. */
export const SENHORA = { pele: '#D9A07A', cabelo: 'coque', corCabelo: '#C9C6C0', rugas: true, cilios: true, nariz: true, tronco: 'senhora', camisa: '#C86A8A', calca: '#5A6A8A', saia: '#5A6A8A', tenis: '#8A6A5A', sola: '#5A4A3A', escala: .84 };
/** Velhinho do oxigênio, criança com febre, homem engessado, mãe com criança, figurantes. */
export const VELHINHO = { pele: '#E0A884', cabelo: 'careca', corCabelo: '#D8D4CC', rugas: true, nariz: true, bigode: '#D8D4CC', camisa: '#B8D0E0', manga: 'curta', calca: '#B8D0E0', tenis: '#B8D0E0', sola: '#8AA0B0', escala: .86 };
export const ENGESSADO = { ...pessoa(2), calca: '#3A4A6A' };
export const ALUNO = (i, extra = {}) => pessoa(i, { camisa: '#F6F4EE', calca: '#2F4E86', escala: .9, estampa: escola, ...extra });
export const PACIENTE = (i) => pessoa(i + 3, { manga: 'longa' });
export const MEDICO = (i) => pessoa(i, { camisa: '#F4F6F8', manga: 'longa', calca: '#8AB8C8', estampa: (x, w, h) => { x.fillStyle = '#8AB8C8'; x.beginPath(); x.moveTo(w / 2 - 60, 0); x.lineTo(w / 2, 120); x.lineTo(w / 2 + 60, 0); x.fill(); } });
export const ENFERMEIRA = (i) => pessoa(i, { camisa: '#7AC8B8', manga: 'curta', calca: '#7AC8B8', tenis: '#F4F6F8', sola: '#D8DCE0' });
export const PASSAGEIRO = (i) => pessoa(i + 1, { manga: 'longa' });
export const CRIANCA = (i, extra = {}) => crianca(i, extra);
