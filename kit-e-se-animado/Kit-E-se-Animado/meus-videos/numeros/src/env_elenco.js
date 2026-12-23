// Elenco de "E se você nunca mais envelhecesse?" — visual fixo de cada personagem.
import * as THREE from 'three';
import { pessoa, crianca } from './gente.js';
export { pessoa, crianca };

const gola = (cor, a = .9) => (x, w, h) => { x.fillStyle = cor; x.fillRect(0, h * a, w, h * (1 - a)); };
const ROSTO = { pele: '#E3AE86', cabelo: 'topete', corCabelo: '#4A2A18', nariz: true, sobr: '#3A2014', cicatriz: true };

/** Moletom verde-escuro com bolso canguru e cordão. */
const moletomVerde = (x, w, h) => {
  x.fillStyle = '#25473A'; x.beginPath(); x.roundRect(w * .3, h * .56, w * .4, h * .3, 26); x.fill();
  x.strokeStyle = '#1E3C30'; x.lineWidth = 6; x.beginPath(); x.moveTo(w * .33, h * .6); x.lineTo(w * .33, h * .82); x.moveTo(w * .67, h * .6); x.lineTo(w * .67, h * .82); x.stroke();
  x.strokeStyle = '#F4F1EA'; x.lineWidth = 7; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 34, 0); x.lineTo(w / 2 + s * 40, h * .3); x.stroke(); x.fillStyle = '#F4F1EA'; x.beginPath(); x.arc(w / 2 + s * 40, h * .31, 9, 0, 7); x.fill(); }
  x.fillStyle = '#22402F'; x.fillRect(0, h * .92, w, h * .08);
};
/** Guilherme: 17 anos de aparência para sempre. Moletom verde-escuro, jeans, tênis gasto, cicatriz na sobrancelha esquerda. */
export const GUI = { ...ROSTO, camisa: '#2E5A45', manga: 'longa', calca: '#4D6E9E', meia: '#4D6E9E', tenis: '#E2DCCE', sola: '#8A8478', escala: .95, estampa: moletomVerde, capuz: '#22402F' };
/** Guilherme criança (10 anos), caindo de bicicleta. */
export const GUI10 = { ...ROSTO, cicatriz: false, camisa: '#E2443A', calca: '#3E6EC8', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#2D8CD6', escala: .7, estampa: gola('#B83228') };

/** Camisa cinza de botão com suspensório. */
const suspensorio = (x, w, h) => { x.fillStyle = '#7E858E'; x.fillRect(w / 2 - 3, 0, 6, h); x.fillStyle = '#E8E4DA'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(w / 2 + 12, h * (.12 + i * .17), 7, 0, 7); x.fill(); }
  x.fillStyle = '#3A2A22'; for (const s of [-1, 1]) x.fillRect(w / 2 + s * 120 - 16, 0, 32, h); x.fillStyle = '#C9A24A'; for (const s of [-1, 1]) x.fillRect(w / 2 + s * 120 - 12, h * .2, 24, 18);
  x.fillStyle = '#868D96'; x.beginPath(); x.moveTo(w / 2 - 80, 0); x.lineTo(w / 2, 60); x.lineTo(w / 2 + 80, 0); x.fill(); };
/** Elias: o bisavô. Mesmo rosto e mesma cicatriz do Guilherme, roupa antiga e sóbria. */
export const ELIAS = { ...ROSTO, corCabelo: '#3E2414', camisa: '#9AA0A8', manga: 'longa', calca: '#34343C', meia: '#2A2A30', tenis: '#3A2A20', sola: '#1E1612', escala: .95, estampa: suspensorio };
/** Elias em 1938/1958 (fotos antigas): mesma roupa. */
export const ELIAS58 = ELIAS;

/** Cardigã bege com avental de fotógrafa (Vó Lourdes). */
const cardiga = (x, w, h) => { x.fillStyle = '#C8B08A'; x.fillRect(w / 2 - 50, 0, 100, h); x.fillStyle = '#5A4A3E'; x.beginPath(); x.roundRect(w * .26, h * .36, w * .48, h * .64, 18); x.fill();
  x.fillStyle = '#6A584A'; x.fillRect(w * .32, h * .5, w * .14, h * .12); x.strokeStyle = '#8A7868'; x.lineWidth = 5; x.strokeRect(w * .32, h * .5, w * .14, h * .12);
  x.fillStyle = '#F4F1EA'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(w / 2 - 66, h * (.1 + i * .1), 8, 0, 7); x.fill(); } };
/** Dona Lourdes: 72 anos, cabelo branco curto, óculos de armação grossa, cardigã bege e avental. */
export const VO = { pele: '#E8B898', cabelo: 'chanel', corCabelo: '#ECEAE6', oculos: true, rugas: true, cilios: true, nariz: true, camisa: '#DCC6A0', manga: 'longa', calca: '#5A4A3E', saia: '#5A4A3E', meia: '#E8B898', tenis: '#6A4A36', sola: '#3A2A20', escala: .86, estampa: cardiga };
/** Dona Lourdes aos 82 (2036): mais curvada, de bengala. */
export const VO82 = { ...VO, escala: .84 };
/** Lourdes bebê/criança/moça/adulta nas fotos antigas. */
export const LOURDES6 = crianca(1, { cabelo: 'rabo', corCabelo: '#4A2A18', laco: '#E2443A', camisa: '#F2D6A0', saia: '#C0392B', calca: '#C0392B', cilios: true, escala: .55 });
export const LOURDES14 = pessoa(2, { cabelo: 'rabo', corCabelo: '#4A2A18', laco: '#2E6FB8', camisa: '#F4F1EA', saia: '#2E3A6A', calca: '#2E3A6A', cilios: true, escala: .86 });
export const LOURDES40 = pessoa(3, { cabelo: 'chanel', corCabelo: '#4A2A18', camisa: '#E57A5A', saia: '#3A3A44', calca: '#3A3A44', cilios: true, escala: .9 });

/** Vestido de chita (bisavó, a mulher da foto de 1958). */
const chita = (x, w, h) => { x.fillStyle = '#D8463A'; x.fillRect(0, 0, w, h); const C = ['#F2C230', '#2E8E5A', '#F4F1EA', '#2E6FB8'];
  for (let i = 0; i < 60; i++) { const cx = (i * 137) % w, cy = (i * 59) % h; x.fillStyle = C[i % 4]; for (let p = 0; p < 5; p++) { const a = p * 1.256; x.beginPath(); x.arc(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, 7, 0, 7); x.fill(); } x.fillStyle = '#F2C230'; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill(); } };
export const BISAVO = { pele: '#D9A07A', cabelo: 'coque', corCabelo: '#2E1E16', laco: '#F4F1EA', cilios: true, nariz: true, camisa: '#D8463A', manga: 'curta', saia: '#D8463A', calca: '#D8463A', meia: '#D9A07A', tenis: '#5A3A28', sola: '#3A2A20', escala: .9, estampa: chita };

/** Tiago em 2026 (boné virado), 2031 (barba, sem boné) e 2036 (mais gordinho, camisa social). */
export const TIAGO = { pele: '#8A5A3E', cabelo: 'curto', corCabelo: '#1A1212', bone: '#E2443A', boneTras: true, nariz: true, camisa: '#F2A23A', calca: '#3E5A7A', tenis: '#F4F1EA', sola: '#E2443A', escala: .97, estampa: gola('#D8862A', .9) };
export const TIAGO31 = { ...TIAGO, bone: undefined, cabelo: 'careca', barba: '#1A1212', sobr: '#1A1212', camisa: '#3E7CB8', estampa: gola('#2E6AA0', .9) };
export const TIAGO36 = { ...TIAGO31, tronco: 'barriga', camisa: '#F4F6F8', manga: 'longa', calca: '#2A2E38', tenis: '#2A1E16', sola: '#1A1210', escala: .99,
  estampa: (x, w, h) => { x.fillStyle = '#DCE0E6'; x.fillRect(w / 2 - 3, 0, 6, h); x.fillStyle = '#2E5EB8'; x.beginPath(); x.moveTo(w / 2 - 14, 40); x.lineTo(w / 2 + 14, 40); x.lineTo(w / 2 + 8, h * .55); x.lineTo(w / 2, h * .6); x.lineTo(w / 2 - 8, h * .55); x.fill(); } };
/** Filha do Tiago (bebê / criança de 5 anos em 2036). */
export const FILHA_TIAGO = crianca(3, { pele: '#8A5A3E', cabelo: 'afro', corCabelo: '#1A1212', laco: '#F27AA0', camisa: '#F27AA0', saia: '#F27AA0', calca: '#F27AA0', cilios: true, escala: .5 });

/** Dra. Helena Viana: 50 anos, cabelo preso perfeito, casaco preto longo com jaleco branco por baixo. */
export const HELENA = { pele: '#EAC2A2', cabelo: 'coque', corCabelo: '#2A1E1A', cilios: true, nariz: true, rugas: false, camisa: '#1A1A20', manga: 'longa', calca: '#1A1A20', saia: '#1A1A20', meia: '#1A1A20', tenis: '#121216', sola: '#121216', escala: 1.0, brincos: '#D8D8E0',
  estampa: (x, w, h) => { x.fillStyle = '#F4F6F8'; x.beginPath(); x.moveTo(w / 2 - 110, 0); x.lineTo(w / 2 + 110, 0); x.lineTo(w / 2 + 70, h); x.lineTo(w / 2 - 70, h); x.fill(); x.fillStyle = '#1A1A20'; x.beginPath(); x.moveTo(w / 2 - 50, 0); x.lineTo(w / 2, 90); x.lineTo(w / 2 + 50, 0); x.fill(); x.fillStyle = '#9AA4B0'; x.fillRect(w / 2 + 30, h * .3, 50, 10); } };
/** Médica do exame (jaleco, prancheta, óculos na testa). */
export const MEDICA = { pele: '#B8805A', cabelo: 'rabo', corCabelo: '#2A1A14', cilios: true, nariz: true, oculos: true, camisa: '#F4F6F8', manga: 'longa', calca: '#4FA3B8', tenis: '#F4F6F8', sola: '#9AA4B0', escala: .96,
  estampa: (x, w, h) => { x.fillStyle = '#DCE2E8'; x.fillRect(w / 2 - 3, 0, 6, h); x.fillStyle = '#4FA3B8'; x.fillRect(w / 2 + 50, h * .3, 70, 50); } };
/** Homem de chapéu de 1960 (fotógrafo do governo) e o médico da época. */
export const HOMEM60 = pessoa(5, { cabelo: 'curto', corCabelo: '#2A2020', bone: '#2A2A30', camisa: '#4A4A52', manga: 'longa', calca: '#2A2A30', tenis: '#1A1412', sola: '#1A1412', escala: 1.02 });
export const SEGURANCA = pessoa(6, { cabelo: 'careca', corCabelo: '#1A1212', camisa: '#1E1E26', manga: 'longa', calca: '#1E1E26', tenis: '#121216', tronco: 'barriga', escala: 1.06 });
export const MAE_GUI = pessoa(4, { cabelo: 'chanel', corCabelo: '#4A2A18', camisa: '#6FA8D8', saia: '#3A3A44', calca: '#3A3A44', cilios: true, escala: .92 });
