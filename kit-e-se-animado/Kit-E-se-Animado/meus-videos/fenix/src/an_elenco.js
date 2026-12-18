// Elenco de "E se você pudesse virar qualquer animal?" — visual fixo (guia geral do roteiro, Parte B).
import * as THREE from 'three';
import { pessoa } from './gente.js';
import { cyl, sph, bx, rb, toon, tm } from './motor/toon.js';
import { mochila } from './objs.js';
export { pessoa };

const gola = (cor, a = .9) => (x, w, h) => { x.fillStyle = cor; x.fillRect(0, h * a, w, h * (1 - a)); };
const junta = (...fs) => (k) => fs.forEach((f) => f && f(k));
const junE = (...fs) => (x, w, h) => fs.forEach((f) => f && f(x, w, h));
const Tx = (x, s, cx, cy, size, cor, peso = 900) => { x.fillStyle = cor; x.font = `${peso} ${size}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };
const cracha = (x, w, h, l1, l2, cor = '#2E5E9E') => { x.fillStyle = '#F6F6F2'; x.fillRect(w / 2 + 70, h * .24, 150, 70); x.fillStyle = cor; x.fillRect(w / 2 + 70, h * .24, 150, 20); Tx(x, l1, w / 2 + 145, h * .24 + 38, 19, '#1E2430', 900); if (l2) Tx(x, l2, w / 2 + 145, h * .24 + 58, 14, '#3A4250', 800); };
/** Relógio no pulso esquerdo. cor = pulseira, mostrador. */
const relogio = (cor = '#1E1E22', mostra = '#F4F1E6', r = .036) => (k) => { const h = k.hands.L; const pul = new THREE.Group(); pul.position.set(0, .06, 0); h.add(pul);
  pul.add(cyl(.042, .042, .03, cor, 0, 0, 0, { seg: 14, out: .003 })); pul.add(cyl(r * .7, r * .7, .012, cor, 0, 0, .045, { rot: [Math.PI / 2, 0, 0], seg: 16, out: .003 }));
  pul.add(cyl(r * .55, r * .55, .004, mostra, 0, 0, .053, { rot: [Math.PI / 2, 0, 0], seg: 16 })); k.relogio = pul; };
/** Terno com gravata (lapela branca da camisa + gravata + 2 botões). */
const terno = (gravata = '#6A1E2A', camisa = '#F4F1EA') => (x, w, h) => { x.fillStyle = camisa; x.beginPath(); x.moveTo(w / 2 - 70, 0); x.lineTo(w / 2, h * .5); x.lineTo(w / 2 + 70, 0); x.fill();
  if (gravata) { x.fillStyle = gravata; x.beginPath(); x.moveTo(w / 2 - 12, 8); x.lineTo(w / 2 + 12, 8); x.lineTo(w / 2 + 16, h * .42); x.lineTo(w / 2, h * .48); x.lineTo(w / 2 - 16, h * .42); x.fill(); }
  x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 5; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 70, 0); x.lineTo(w / 2 + s * 14, h * .52); x.stroke(); }
  x.fillStyle = '#14161C'; for (let i = 0; i < 2; i++) { x.beginPath(); x.arc(w / 2, h * .62 + i * 50, 7, 0, 7); x.fill(); } };
/** Colete tático preto com letreiro branco nas costas e na frente. */
const colete = (frente = 'POLÍCIA', sub = 'FEDERAL', cor = '#1E2026') => (x, w, h) => { x.fillStyle = cor; x.beginPath(); x.roundRect(w * .14, h * .08, w * .72, h * .84, 18); x.fill();
  x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 3; i++) x.fillRect(w * .2, h * (.56 + i * .1), w * .6, 10);
  x.fillStyle = '#E8E8E2'; x.font = '900 44px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(frente, w / 2, h * .32); x.font = '800 26px Inter'; x.fillText(sub, w / 2, h * .43);
  x.fillStyle = '#F2C230'; x.beginPath(); x.arc(w / 2 - 150, h * .2, 16, 0, 7); x.fill(); };

// ---------------------------------------------------------------- GUILHERME
const PELE_G = '#C99872';
const ROSTO_G = { pele: PELE_G, cabelo: 'topete', corCabelo: '#121010', nariz: true, sobr: '#121010' };
/** Camiseta verde-oliva da clínica, patinha bordada no peito. */
const patinha = (x, w, h) => { const cx = w / 2 + 110, cy = h * .3; x.fillStyle = '#F2E8C8'; x.beginPath(); x.ellipse(cx, cy + 10, 22, 18, 0, 0, 7); x.fill();
  for (const [dx, dy] of [[-22, -16], [-8, -26], [8, -26], [22, -16]]) { x.beginPath(); x.ellipse(cx + dx, cy + dy, 7, 9, 0, 0, 7); x.fill(); } x.fillStyle = '#56622E'; x.fillRect(0, h * .93, w, h * .07); };
/** Mochila preta (a da muda de roupa) nas costas. */
const mochilaPreta = (k) => { const m = mochila('#1C1C20'); m.position.set(0, .08, -.2); k.torsoG.add(m); for (const s of [-1, 1]) k.torsoG.add(bx(.03, .3, .02, '#121214', s * .09, .12, .12)); k.mochila = m; };
export const GUI = { ...ROSTO_G, camisa: '#6E7A3A', manga: 'curta', calca: '#3E5E8E', meia: '#F4F1EA', tenis: '#F4F4F0', sola: '#C8C2B8', escala: .94, estampa: patinha, extra: mochilaPreta };
export const GUI_SEM = { ...GUI, extra: null };
/** Guilherme com relógio de alarme (final). */
export const GUI_REL = { ...GUI, extra: junta(mochilaPreta, relogio('#2A2A30', '#B8F0C8')) };
/** Sem roupa (enrolado no lençol / de cueca): torso nu, cueca escura. */
const corte = (k) => { const c = bx(.1, .025, .02, '#C02A2A', .13, .3, .1); c.rotation.z = -.6; k.torsoG.add(c); };
export const GUI_CUECA = { ...ROSTO_G, camisa: PELE_G, manga: 'regata', calca: '#2A2E3A', meia: PELE_G, tenis: PELE_G, sola: PELE_G, escala: .94, estampa: (x, w, h) => { x.fillStyle = '#2A2E3A'; x.fillRect(0, h * .9, w, h * .1); }, extra: corte };
export const GUI_NU = { ...GUI_CUECA, extra: null };

// ---------------------------------------------------------------- DELEGADO IVAN FONTES (55, alto, grisalho, terno azul-marinho, gravata vinho, relógio de ouro)
const ROSTO_F = { pele: '#DDAA86', cabelo: 'curto', corCabelo: '#B8B6B0', nariz: true, rugas: true, sobr: '#8A8884' };
export const FONTES = { ...ROSTO_F, camisa: '#1C2640', manga: 'longa', calca: '#1C2640', meia: '#101218', tenis: '#14120F', sola: '#0A0A0A', escala: 1.06, estampa: terno('#6A1E2A'), extra: relogio('#D8A830', '#F4E8C0') };
/** De colete da polícia (foto das buscas no Pantanal). */
export const FONTES_COL = { ...ROSTO_F, camisa: '#3A4048', manga: 'longa', calca: '#3A4A3A', meia: '#101218', tenis: '#2A2016', sola: '#141008', escala: 1.06, estampa: colete('POLÍCIA', 'FEDERAL'), extra: relogio('#D8A830', '#F4E8C0') };
/** De pijama listrado (preso na porta de casa). */
export const FONTES_PIJ = { ...ROSTO_F, camisa: '#9EB4D0', manga: 'longa', calca: '#9EB4D0', meia: '#DDAA86', tenis: '#5A4030', sola: '#3A2A20', escala: 1.06, estampa: (x, w, h) => { x.fillStyle = '#7A94B8'; for (let i = 0; i < 12; i++) x.fillRect(i * w / 12, 0, w / 30, h); } };

// ---------------------------------------------------------------- OTÁVIO BRANDÃO (54)
/** Casaco bege (o MESMO no prédio e na chácara): lapelas e dois bolsos. */
const casacoBege = (x, w, h) => { x.fillStyle = '#3A3430'; x.beginPath(); x.moveTo(w / 2 - 60, 0); x.lineTo(w / 2, h * .42); x.lineTo(w / 2 + 60, 0); x.fill();
  x.strokeStyle = '#A48A64'; x.lineWidth = 7; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 60, 0); x.lineTo(w / 2 + s * 10, h * .5); x.lineTo(w / 2 + s * 10, h); x.stroke(); x.strokeRect(w / 2 + s * 130 - 45, h * .62, 90, 60); }
  x.fillStyle = '#7A6448'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(w / 2 + 26, h * .56 + i * 60, 8, 0, 7); x.fill(); } };
export const OTAVIO = { pele: '#D2A07C', cabelo: 'rabo', corCabelo: '#9C988E', barba: 'rgba(90,86,80,.55)', nariz: true, rugas: true, olheiras: true, sobr: '#6A665E', camisa: '#C8AE84', manga: 'longa', calca: '#4A4440', meia: '#1E1C1A', tenis: '#3A2A1E', sola: '#1A120C', escala: 1.0, estampa: casacoBege };
/** Na chácara: magro, barba comprida, sem roupa (sempre coberto por sombra/enquadramento). */
const barbaLonga = (k) => { const b = sph(.16, '#8E8A82', 0, -.02, .2, { seg: 14, out: .005 }); b.scale.set(1.15, 1.35, .7); k.headG.add(b); k.barbaLonga = b; };
export const OTAVIO_NU = { pele: '#C89A78', cabelo: 'rabo', corCabelo: '#8E8A82', barba: '#8E8A82', nariz: true, rugas: true, olheiras: true, sobr: '#6A665E', camisa: '#C89A78', manga: 'regata', calca: '#3A3430', meia: '#C89A78', tenis: '#C89A78', sola: '#C89A78', escala: .97, tronco: 'magro', estampa: gola('#3A3430', .9), extra: barbaLonga };
/** Preso: camiseta cinza, algemado (sala de interrogatório). */
export const OTAVIO_PRESO = { ...OTAVIO_NU, camisa: '#8A8E94', manga: 'curta', calca: '#5A5E66', meia: '#3A3A40', tenis: '#2A2A30', sola: '#1A1A1E', estampa: gola('#7A7E84', .9) };

// ---------------------------------------------------------------- KAREN HALE (45, americana, loiro escuro preso, terno cinza, crachá, relógio esportivo preto)
export const KAREN = { pele: '#F0C6A6', cabelo: 'coque', corCabelo: '#A07E4E', cilios: true, nariz: true, sobr: '#7A5E3A', camisa: '#868A92', manga: 'longa', calca: '#6E727A', meia: '#2A2A30', tenis: '#1E1E22', sola: '#0E0E10', escala: .97,
  estampa: junE(terno(null, '#EEF0F4'), (x, w, h) => cracha(x, w, h, 'EMBAIXADA', 'K. HALE', '#2A3A6A')), extra: relogio('#141416', '#1E2A24', .04) };
/** Karen de sobretudo em casa (sacada à noite). */
export const KAREN_CASA = { ...KAREN, camisa: '#3A3E48', calca: '#3A3E48', estampa: terno(null, '#C8CCD4') };

// ---------------------------------------------------------------- DELEGADA MARINA TELES (50, cabelo preto curto, colete da Corregedoria, séria)
export const MARINA = { pele: '#C08A66', cabelo: 'chanel', corCabelo: '#121010', cilios: true, nariz: true, rugas: true, sobr: '#121010', camisa: '#2A2E36', manga: 'longa', calca: '#262A32', meia: '#1A1A1E', tenis: '#1A1A1E', sola: '#0A0A0A', escala: .96, estampa: colete('CORREGEDORIA', 'POLÍCIA FEDERAL') };
/** Marina na mesa (sem colete, camisa social). */
export const MARINA_MESA = { ...MARINA, camisa: '#E8ECF2', estampa: (x, w, h) => { x.strokeStyle = '#C8CED8'; x.lineWidth = 5; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); cracha(x, w, h, 'MARINA TELES', 'CORREGEDORIA', '#1E2A44'); } };

// ---------------------------------------------------------------- VETERINÁRIA (35, jaleco branco, cacheado preso, risonha)
export const VET = { pele: '#A8724E', cabelo: 'coque', corCabelo: '#1E1410', cilios: true, nariz: true, sobr: '#1E1410', camisa: '#F6F7F9', manga: 'longa', calca: '#4A6A8A', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#9EC0D8', escala: .92,
  estampa: (x, w, h) => { x.strokeStyle = '#D8DCE2'; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); cracha(x, w, h, 'VETERINÁRIA', 'CLÍNICA', '#3E8A6A'); x.fillStyle = '#3E8A6A'; x.fillRect(w * .2, h * .58, 6, 60); } };
/** Recepcionista da clínica. */
export const RECEP = { pele: '#E4B490', cabelo: 'rabo', corCabelo: '#5A3420', cilios: true, nariz: true, camisa: '#6E7A3A', manga: 'curta', calca: '#2A2E36', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#C8C2B8', escala: .9, estampa: patinha };
/** Agente (colete preto, boné). i varia o rosto. */
const bone = (cor = '#1A1C22') => (k) => { const g = new THREE.Group(); g.position.set(0, .36, 0); k.headG.add(g); const c = new THREE.Mesh(new THREE.SphereGeometry(.335, 24, 12, 0, Math.PI * 2, 0, Math.PI * .42), toon(cor)); g.add(c); const a = rb(.32, .02, .2, cor, 0, -.06, .3, { out: .004 }); a.rotation.x = -.15; g.add(a); };
export const AGENTE = (i = 0, txt = 'POLÍCIA') => ({ ...pessoa(i + 3), cabelo: 'curto', corCabelo: '#1A1414', camisa: '#2A2E36', manga: 'longa', calca: '#2A2E36', meia: '#141414', tenis: '#141414', sola: '#0A0A0A', escala: 1.0, estampa: colete(txt, 'FEDERAL'), extra: bone() });
export const AGENTE_COR = (i = 0) => ({ ...AGENTE(i, 'CORREGEDORIA'), estampa: colete('CORREGEDORIA', 'POLÍCIA FEDERAL') });
/** Fuzileiro na guarita da embaixada. */
export const FUZILEIRO = { pele: '#E8BC98', cabelo: 'careca', corCabelo: '#6A5040', nariz: true, camisa: '#B8A47C', manga: 'curta', calca: '#2A3046', meia: '#141414', tenis: '#141414', sola: '#0A0A0A', escala: 1.04, estampa: (x, w, h) => { x.fillStyle = '#9A8A64'; x.fillRect(w * .2, h * .2, 60, 40); x.fillRect(w * .66, h * .2, 60, 40); }, extra: bone('#2A3046') };
/** Advogado (delação). */
export const ADVOGADO = { pele: '#8A5A3E', cabelo: 'curto', corCabelo: '#141010', nariz: true, oculos: true, camisa: '#2E3440', manga: 'longa', calca: '#2E3440', meia: '#141414', tenis: '#141414', sola: '#0A0A0A', escala: 1.0, estampa: terno('#2E5E9E') };
/** Gente de fundo. */
export const FUNDO = (i) => pessoa(i + 1, { escala: [.95, .92, 1, .9][i % 4] });
