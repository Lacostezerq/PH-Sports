// Elenco de "E se você ganhasse os poderes do Deadpool?" — visual fixo (Parte B do roteiro).
// O Guilherme é um entregador comum: nada de uniforme, máscara, cores ou símbolo de herói.
import * as THREE from 'three';
import { pessoa } from './gente.js';
import { cyl, sph, bx, rb, toon } from './motor/toon.js';
export { pessoa };

const junta = (...fs) => (k) => fs.forEach((f) => f && f(k));
const junE = (...fs) => (x, w, h) => fs.forEach((f) => f && f(x, w, h));
const Tx = (x, s, cx, cy, size, cor, peso = 900) => { x.fillStyle = cor; x.font = `${peso} ${size}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };

// ---------------------------------------------------------------- GUILHERME (19, moreno, cacheado curto)
const PELE_G = '#C99872';
const ROSTO_G = { pele: PELE_G, cabelo: 'topete', corCabelo: '#121010', nariz: true, sobr: '#121010' }; // o mesmo Guilherme dos outros vídeos
/** Jaqueta corta-vento laranja vibrante (zíper, faixa refletiva). */
const jaqueta = (x, w, h) => { x.fillStyle = '#C8501A'; x.fillRect(w / 2 - 6, 0, 12, h); x.fillStyle = '#E8ECF2'; x.fillRect(0, h * .62, w, 16); x.fillStyle = '#FFE070'; x.fillRect(w * .18, h * .3, 70, 10); x.fillRect(w * .62, h * .3, 70, 10); };
/** Bag térmica vermelha nas costas (genérica, sem marca). */
const bag = (k) => { const g = new THREE.Group(); g.position.set(0, .12, -.26); k.torsoG.add(g);
  g.add(rb(.46, .46, .3, '#D42A22', 0, 0, 0, { out: .008, r: .04 })); g.add(rb(.47, .05, .31, '#A81C16', 0, .18, 0, { r: .02 })); g.add(bx(.3, .06, .01, '#F4F1EA', 0, -.02, -.155));
  for (const s of [-1, 1]) k.torsoG.add(bx(.035, .34, .02, '#2A2A30', s * .1, .12, .13)); k.bag = g; };
/** Capacete aberto (casco + aba transparente levantada). */
const capacete = (k) => { const g = new THREE.Group(); g.position.set(0, .3, -.01); k.headG.add(g);
  const mc = new THREE.MeshToonMaterial({ color: '#202228', side: THREE.DoubleSide }); g.add(new THREE.Mesh(new THREE.SphereGeometry(.4, 24, 10, 0, Math.PI * 2, 0, Math.PI * .3), mc)); g.add(new THREE.Mesh(new THREE.SphereGeometry(.4, 24, 8, Math.PI * 1.05, Math.PI * .9, Math.PI * .3, Math.PI * .28), mc));
  const v = new THREE.Mesh(new THREE.SphereGeometry(.41, 20, 8, -Math.PI * .4, Math.PI * .8, Math.PI * .1, Math.PI * .22), new THREE.MeshToonMaterial({ color: '#9ED8FF', transparent: true, opacity: .35 })); g.add(v);
  k.capacete = g; };
export const GUI_ENT = { ...ROSTO_G, camisa: '#FF6A1A', manga: 'longa', calca: '#2A3446', meia: '#1A1A1E', tenis: '#E8E8E2', sola: '#3A3A40', escala: .94, estampa: jaqueta, extra: bag };
export const GUI_MOTO = { ...GUI_ENT, extra: junta(bag, capacete) };
/** Saindo do IML: calça de hospital azul-clara + camiseta de laboratório branca grande demais. */
const camLab = (x, w, h) => { x.fillStyle = '#E2E6EA'; x.fillRect(0, h * .88, w, h * .12); x.strokeStyle = '#D0D6DC'; x.lineWidth = 4; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(w * .2, h * (.3 + i * .2)); x.lineTo(w * .3, h * (.35 + i * .2)); x.stroke(); } };
export const GUI_LAB = { ...ROSTO_G, camisa: '#F4F6F8', manga: 'curta', calca: '#9CC8E8', meia: PELE_G, tenis: '#E8E8EC', sola: '#B8BCC4', escala: .94, estampa: camLab };
/** Galpão: chinelo (pés de pele + sola fina). */
export const GUI_CHINELO = { ...GUI_LAB, meia: PELE_G, tenis: '#2E7AD8', sola: '#1E5AA8' };
/** No saco do IML / maca: sem camisa, short escuro. */
export const GUI_SACO = { ...ROSTO_G, camisa: PELE_G, manga: 'regata', calca: '#2A2E3A', meia: PELE_G, tenis: PELE_G, sola: PELE_G, escala: .94, estampa: (x, w, h) => { x.fillStyle = '#2A2E3A'; x.fillRect(0, h * .9, w, h * .1); } };
/** Final: jaqueta laranja nova. */
export const GUI_FIM = GUI_ENT;

// ---------------------------------------------------------------- DANTE VAZ (cara de 25, cabelo raspado, jaqueta cinza, cicatrizes nos dedos)
const jaqCinza = (x, w, h) => { x.fillStyle = '#3A3E46'; x.fillRect(w / 2 - 5, 0, 10, h); x.fillStyle = '#1E2026'; x.beginPath(); x.moveTo(w / 2 - 60, 0); x.lineTo(w / 2, h * .25); x.lineTo(w / 2 + 60, 0); x.fill();
  x.strokeStyle = '#4A4E58'; x.lineWidth = 6; for (const s of [-1, 1]) x.strokeRect(w / 2 + s * 120 - 40, h * .6, 80, 50); };
const cicatrizes = (k) => { for (const s of ['L', 'R']) { const h = k.hands[s]; for (let i = 0; i < 4; i++) { const c = bx(.004, .03, .003, '#F4F0EC', (i - 1.5) * .018, -.06, .035); h.add(c); } } };
export const DANTE = { pele: '#D8A684', cabelo: 'careca', corCabelo: '#3A2A20', nariz: true, sobr: '#2A1E18', camisa: '#6A6E76', manga: 'longa', calca: '#1E2026', meia: '#141416', tenis: '#1A1A1E', sola: '#0A0A0A', escala: 1.03, estampa: jaqCinza, extra: cicatrizes };
/** Dante soldado de 1990 (cabo, farda verde-oliva). */
export const DANTE_90 = { ...DANTE, camisa: '#5A6234', calca: '#4A5230', tenis: '#1E1A14', estampa: (x, w, h) => { x.fillStyle = '#4A5228'; x.fillRect(w * .2, h * .2, 60, 40); x.fillRect(w * .66, h * .2, 60, 40); Tx(x, 'VAZ', w / 2 + 120, h * .14, 22, '#E8E4C8'); }, extra: null };

// ---------------------------------------------------------------- MAJOR RAQUEL SIQUEIRA (40, coque firme, blazer azul-marinho com colete preto por baixo)
const blazer = (x, w, h) => { x.fillStyle = '#141418'; x.beginPath(); x.moveTo(w / 2 - 75, 0); x.lineTo(w / 2, h * .6); x.lineTo(w / 2 + 75, 0); x.fill();
  x.fillStyle = '#26282E'; x.fillRect(w / 2 - 40, h * .08, 80, h * .5); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 6; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 75, 0); x.lineTo(w / 2 + s * 16, h * .62); x.stroke(); }
  x.fillStyle = '#D8B040'; x.beginPath(); x.arc(w / 2 + 130, h * .22, 10, 0, 7); x.fill(); };
export const RAQUEL = { pele: '#C88E6A', cabelo: 'coque', corCabelo: '#0E0C0C', cilios: true, nariz: true, sobr: '#0E0C0C', camisa: '#1E2A4A', manga: 'longa', calca: '#1A2440', meia: '#101014', tenis: '#141418', sola: '#0A0A0A', escala: .97, estampa: blazer };
/** De óculos escuros (final). */
export const RAQUEL_OC = { ...RAQUEL, oculos: true };

// ---------------------------------------------------------------- GENERAL (60, farda verde com estrelas)
const farda = (x, w, h) => { x.fillStyle = '#3E4628'; x.beginPath(); x.moveTo(w / 2 - 60, 0); x.lineTo(w / 2, h * .4); x.lineTo(w / 2 + 60, 0); x.fill(); x.fillStyle = '#E8E4D8'; x.fillRect(w / 2 - 10, 0, 20, h * .3);
  x.fillStyle = '#F2C838'; for (let i = 0; i < 4; i++) { const cx = w * .2 + i * 22, cy = h * .14; x.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 5 : 11, a = j * Math.PI / 5 - Math.PI / 2; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.fill(); }
  x.fillStyle = '#B82A2A'; x.fillRect(w * .62, h * .2, 80, 14); x.fillStyle = '#2A6AB8'; x.fillRect(w * .62, h * .26, 80, 14); x.fillStyle = '#C8A828'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(w / 2, h * .5 + i * 60, 8, 0, 7); x.fill(); } };
export const GENERAL = { pele: '#E0B08C', cabelo: 'curto', corCabelo: '#D8D6D0', nariz: true, rugas: true, sobr: '#B8B6B0', camisa: '#56603A', manga: 'longa', calca: '#4A5232', meia: '#141414', tenis: '#14120F', sola: '#0A0A0A', escala: 1.06, estampa: farda };
/** Oficiais de terno / farda (sala de crise). */
const terno = (gravata = '#2A3A6A') => (x, w, h) => { x.fillStyle = '#F4F1EA'; x.beginPath(); x.moveTo(w / 2 - 70, 0); x.lineTo(w / 2, h * .5); x.lineTo(w / 2 + 70, 0); x.fill(); x.fillStyle = gravata; x.beginPath(); x.moveTo(w / 2 - 12, 8); x.lineTo(w / 2 + 12, 8); x.lineTo(w / 2 + 16, h * .42); x.lineTo(w / 2, h * .48); x.lineTo(w / 2 - 16, h * .42); x.fill(); };
export const OFICIAL = (i) => i % 2 ? { ...pessoa(i + 2), cabelo: ['curto', 'careca', 'topete'][i % 3], camisa: '#22283A', manga: 'longa', calca: '#22283A', meia: '#101010', tenis: '#121212', sola: '#0A0A0A', escala: 1, estampa: terno(['#6A1E2A', '#2A5A3A', '#2A3A6A'][i % 3]) }
  : { ...pessoa(i + 4), cabelo: 'curto', camisa: '#56603A', manga: 'longa', calca: '#4A5232', meia: '#141414', tenis: '#14120F', sola: '#0A0A0A', escala: 1.02, estampa: farda };
/** Coronel de 1990 (de costas, quepe). */
const quepe = (k) => { const g = new THREE.Group(); g.position.set(0, .36, 0); k.headG.add(g); g.add(cyl(.3, .32, .14, '#3E4628', 0, .02, 0, { seg: 20, out: .004 })); g.add(cyl(.34, .34, .02, '#2A3018', 0, -.04, .06, { seg: 20 })); g.add(bx(.2, .04, .01, '#D8B040', 0, .02, .3)); };
export const CORONEL = { ...GENERAL, corCabelo: '#4A3A2A', extra: quepe };
/** Soldado de 1990. */
export const SOLDADO = (i) => ({ ...pessoa(i + 5), cabelo: 'curto', camisa: '#5A6234', manga: 'longa', calca: '#4A5230', meia: '#141414', tenis: '#1E1A14', sola: '#0A0A0A', escala: 1.0, estampa: (x, w, h) => { x.fillStyle = '#4A5228'; x.fillRect(w * .2, h * .2, 60, 40); x.fillRect(w * .66, h * .2, 60, 40); }, extra: quepe });

// ---------------------------------------------------------------- TÉCNICO DO IML (jaleco, óculos fundo de garrafa)
const jaleco = (x, w, h) => { x.strokeStyle = '#D0D6DC'; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); x.fillStyle = '#5AA8D8'; x.fillRect(w * .66, h * .3, 50, 6); x.fillStyle = '#E04040'; x.fillRect(w * .66 + 10, h * .3, 6, 30); };
const fundoGarrafa = (k) => { for (const s of [-1, 1]) { const l = cyl(.075, .075, .02, '#E8F4FF', s * .1, .27, .3, { rot: [Math.PI / 2, 0, 0], seg: 18, out: .01 }); l.material = new THREE.MeshToonMaterial({ color: '#D8EEFF', transparent: true, opacity: .55 }); k.headG.add(l); } k.headG.add(bx(.06, .015, .015, '#2A2A30', 0, .28, .3)); };
export const TECNICO = { pele: '#E8BC98', cabelo: 'careca', corCabelo: '#6A5040', nariz: true, rugas: true, camisa: '#F6F7F9', manga: 'longa', calca: '#5A7A9A', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#B8C0C8', escala: .92, estampa: jaleco, extra: fundoGarrafa };
/** Enfermeira (enfermaria do Exército). */
export const ENFERMEIRA = { pele: '#A8724E', cabelo: 'coque', corCabelo: '#1E1410', cilios: true, nariz: true, camisa: '#7EC8B8', manga: 'curta', calca: '#7EC8B8', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#C8D0D8', escala: .92, estampa: (x, w, h) => { x.strokeStyle = '#5EA898'; x.lineWidth = 5; x.beginPath(); x.moveTo(w / 2 - 60, 0); x.lineTo(w / 2, h * .3); x.lineTo(w / 2 + 60, 0); x.stroke(); } };
/** Gente de fundo (shopping, rua). */
export const FUNDO = (i) => pessoa(i + 1, { escala: [.95, .92, 1, .9, .7][i % 5] });
export const CRIANCA = (i) => pessoa(i + 3, { escala: .62 });
/** Vendedor do cachorro-quente (avental). */
export const VENDEDOR = { ...pessoa(6), cabelo: 'curto', camisa: '#F4F1EA', manga: 'curta', estampa: (x, w, h) => { x.fillStyle = '#D84A2A'; x.fillRect(w * .2, h * .3, w * .6, h * .7); }, escala: 1 };
