// Elenco de "E se você pudesse ver quantos dias cada pessoa ainda tem de vida?" — visual fixo (Parte C do roteiro).
// Nenhum rosto real, nenhuma marca, nenhum brasão.
import * as THREE from 'three';
import { pessoa } from './gente.js';
import { cyl, sph, bx, rb, tm } from './motor/toon.js';
export { pessoa };
const junta = (...fs) => (k) => fs.forEach((f) => f && f(k));
const PI = Math.PI;

// ---------------------------------------------------------------- acessórios
/** Mochila térmica quadrada verde nas costas (k.mochila). */
export const mochilaTermica = (k) => { const g = new THREE.Group(); g.position.set(0, .3, -.24); k.torsoG.add(g); g.add(rb(.42, .44, .3, '#3AB84A', 0, 0, -.06, { r: .04, out: .008 })); g.add(rb(.44, .05, .32, '#2A8A38', 0, .2, -.06, { r: .02 }));
  g.add(rb(.3, .2, .02, '#2E9A3E', 0, -.02, -.215, { r: .02 })); for (const s of [-1, 1]) g.add(bx(.04, .4, .03, '#1E5A28', s * .12, .02, .1)); k.mochila = g; };
/** Mochila roxa com chaveiro de estrela amarela (k.mochila, k.estrela balança). */
export const mochilaRoxa = (k) => { const g = new THREE.Group(); g.position.set(0, .28, -.22); k.torsoG.add(g); g.add(rb(.32, .38, .18, '#7A3AC8', 0, 0, -.04, { r: .07, out: .008 })); g.add(rb(.24, .16, .06, '#6A2AB0', 0, -.08, -.14, { r: .04 }));
  for (const s of [-1, 1]) g.add(bx(.035, .36, .03, '#4A1A80', s * .1, .02, .07)); const e = new THREE.Group(); e.position.set(.12, -.12, -.16); g.add(e); e.add(cyl(.004, .004, .06, '#C8C8C8', 0, -.03, 0, { seg: 4 }));
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 - PI / 2, r = i % 2 ? .016 : .036; i ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const em = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: .01, bevelEnabled: false }), new THREE.MeshToonMaterial({ color: '#FFD21A', emissive: '#806000', emissiveIntensity: .4 })); em.position.y = -.08; em.rotation.z = PI; e.add(em); k.mochila = g; k.estrela = e; };
/** Crachá pendurado no peito. virado: só o verso branco. */
const cracha = (virado, cor = '#2A6AC8') => (k) => { const g = new THREE.Group(); g.position.set(0, .3, .2); k.torsoG.add(g); g.add(tm(new THREE.TorusGeometry(.13, .006, 4, 20, PI), new THREE.MeshToonMaterial({ color: '#1A1A20' }), { rot: [0, 0, PI], pos: [0, .14, -.03] }));
  g.add(bx(.08, .11, .006, virado ? '#F8F8F6' : '#FFFFFF', 0, 0, 0, { out: .003 })); if (!virado) { g.add(bx(.08, .025, .007, cor, 0, .04, 0)); g.add(bx(.03, .035, .007, '#C8A890', -.018, -.005, 0)); } k.cracha = g; };
/** Capacete branco de segurança (k.capacete pra tirar). */
export const capaceteBranco = (y = .5) => (k) => { const g = new THREE.Group(); g.position.set(0, y, 0); k.headG.add(g); g.add(tm(new THREE.SphereGeometry(.31, 20, 10, 0, PI * 2, 0, PI * .5), new THREE.MeshToonMaterial({ color: '#F8F8F4' }), { out: .006 }));
  g.add(cyl(.34, .34, .02, '#F0F0EC', 0, .0, .04, { seg: 24 })); g.add(bx(.05, .04, .4, '#E8E8E4', 0, .29, 0)); k.capacete = g; };
/** Boné. */
const bone = (cor, aba = cor) => (k) => { const g = new THREE.Group(); g.position.set(0, .46, 0); k.headG.add(g); g.add(tm(new THREE.SphereGeometry(.3, 18, 8, 0, PI * 2, 0, PI * .45), new THREE.MeshToonMaterial({ color: cor }), { out: .005 })); const a = cyl(.2, .2, .02, aba, 0, .0, .24, { seg: 16 }); a.scale.set(1, 1, .6); g.add(a); k.bone = g; };
/** Fone de ouvido grande. */
const fone = (k) => { const o = new THREE.MeshToonMaterial({ color: '#E83A6A' }); k.headG.add(tm(new THREE.TorusGeometry(.33, .025, 6, 20, PI), o, { pos: [0, .28, 0], rot: [0, PI / 2, 0] })); for (const s of [-1, 1]) k.headG.add(cyl(.08, .08, .07, '#1A1A22', s * .33, .27, 0, { rot: [0, 0, PI / 2], seg: 14 })); };
/** Óculos de proteção na testa. */
const oculosTesta = (k) => { const g = new THREE.Group(); g.position.set(0, .45, .24); g.rotation.x = -.5; k.headG.add(g); g.add(rb(.34, .09, .05, '#A8D8F0', 0, 0, 0, { r: .03 })); g.add(cyl(.3, .3, .02, '#2A2A30', 0, -.02, -.22, { seg: 20 })); };
/** Rádio preto na cintura (k.radio: grupo que pode ir pra mão). */
const radioCintura = (k) => { const g = new THREE.Group(); g.position.set(.2, -.02, .08); k.torsoG.add(g); g.add(rb(.06, .13, .035, '#1A1A1E', 0, 0, 0, { r: .01, out: .004 })); g.add(cyl(.008, .008, .08, '#1A1A1E', .02, .1, 0, { seg: 6 })); g.add(sph(.008, '#3AFF5A', -.015, .05, .019, { seg: 6 })); k.radio = g; };
/** Coldre na cintura (arma nunca aparece fora). */
const coldre = (k) => { k.torsoG.add(rb(.08, .16, .07, '#1A1A1A', .26, -.06, .02, { r: .02, out: .004 })); };

// ---------------------------------------------------------------- estampas
/** Jaqueta verde-limão aberta por cima da camiseta mostarda (faixa do meio) com zíper e gola. */
const jaqueta = (x, w, h) => { x.fillStyle = '#A8E02A'; x.fillRect(0, 0, w, h); x.fillStyle = '#E0A82A'; x.beginPath(); x.moveTo(w * .4, 0); x.lineTo(w * .6, 0); x.lineTo(w * .56, h); x.lineTo(w * .44, h); x.fill();
  x.strokeStyle = '#6A9A1A'; x.lineWidth = 6; x.beginPath(); x.moveTo(w * .4, 0); x.lineTo(w * .44, h); x.moveTo(w * .6, 0); x.lineTo(w * .56, h); x.stroke(); x.fillStyle = '#C8F05A'; x.fillRect(0, h * .9, w, h * .1);
  x.fillStyle = '#7AAA1A'; x.fillRect(w * .12, h * .55, w * .16, 8); x.fillRect(w * .72, h * .55, w * .16, 8); };
const camisaMotorista = (x, w, h) => { x.fillStyle = '#2A4A7A'; x.fillRect(w * .62, h * .25, w * .1, 14); x.fillStyle = '#F4F4F8'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(w / 2, 40 + i * 70, 6, 0, 7); x.fill(); } x.strokeStyle = '#7AA8D8'; x.lineWidth = 4; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); };
const moletom = (x, w, h) => { x.fillStyle = '#8A8C94'; x.fillRect(w * .3, h * .62, w * .4, h * .22); x.strokeStyle = '#7A7C84'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, -10, 70, .2, PI - .2); x.stroke(); x.fillStyle = '#F4F4F4'; x.fillRect(w * .44, h * .06, 5, h * .22); x.fillRect(w * .54, h * .06, 5, h * .22); };
const terninho = (x, w, h) => { x.fillStyle = '#FFFFFF'; x.beginPath(); x.moveTo(w * .38, 0); x.lineTo(w / 2, h * .42); x.lineTo(w * .62, 0); x.fill(); x.strokeStyle = '#B8A480'; x.lineWidth = 6; x.beginPath(); x.moveTo(w * .38, 0); x.lineTo(w / 2, h * .42); x.lineTo(w * .62, 0); x.stroke(); };
const suspensorio = (x, w, h) => { x.fillStyle = '#7A1A1A'; x.fillRect(w * .28, 0, 18, h); x.fillRect(w * .68, 0, 18, h); x.fillStyle = '#E8E8EC'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(w / 2, 40 + i * 70, 5, 0, 7); x.fill(); } };
const ternoGravata = (x, w, h) => { x.fillStyle = '#F4F4F6'; x.beginPath(); x.moveTo(w * .4, 0); x.lineTo(w / 2, h * .5); x.lineTo(w * .6, 0); x.fill(); x.fillStyle = '#121216'; x.beginPath(); x.moveTo(w * .485, h * .05); x.lineTo(w * .515, h * .05); x.lineTo(w * .52, h * .46); x.lineTo(w / 2, h * .5); x.lineTo(w * .48, h * .46); x.fill();
  x.strokeStyle = '#2E3038'; x.lineWidth = 5; x.beginPath(); x.moveTo(w * .4, 0); x.lineTo(w / 2, h * .5); x.lineTo(w * .6, 0); x.stroke(); };
const ternoPreto = (x, w, h) => { x.fillStyle = '#F4F4F6'; x.beginPath(); x.moveTo(w * .43, 0); x.lineTo(w / 2, h * .38); x.lineTo(w * .57, 0); x.fill(); x.fillStyle = '#0A0A0C'; x.fillRect(w * .49, h * .04, w * .02, h * .32); };
const macacaoLaranja = (x, w, h) => { x.fillStyle = '#E0E4EA'; x.fillRect(0, h * .5, w, 22); x.fillRect(w * .2, 0, 18, h * .5); x.fillRect(w * .76, 0, 18, h * .5); x.fillStyle = '#B85A10'; x.fillRect(w * .48, 0, 8, h); x.fillStyle = '#FFFFFF'; x.fillRect(w * .6, h * .2, w * .14, 26); };
const macacaoAzul = (x, w, h) => { x.fillStyle = '#1E4A8A'; x.fillRect(w * .48, 0, 8, h); x.fillRect(w * .6, h * .2, w * .14, w * .12); x.fillStyle = '#E8C030'; x.fillRect(w * .62, h * .22, 10, 30); };
const colete = (x, w, h) => { x.fillStyle = '#16161A'; x.fillRect(w * .1, 0, w * .8, h * .82); x.fillStyle = '#2A2A30'; for (let i = 0; i < 3; i++) x.fillRect(w * .2, h * .5 + i * 30, w * .6, 14); x.fillStyle = '#FFFFFF'; x.font = '900 46px Inter'; x.textAlign = 'center'; x.fillText('POLÍCIA', w / 2, h * .35); };
const blazerVermelho = (x, w, h) => { x.fillStyle = '#1A1A1E'; x.beginPath(); x.moveTo(w * .4, 0); x.lineTo(w / 2, h * .4); x.lineTo(w * .6, 0); x.fill(); x.strokeStyle = '#8A0A16'; x.lineWidth = 6; x.beginPath(); x.moveTo(w * .4, 0); x.lineTo(w / 2, h * .4); x.lineTo(w * .6, 0); x.stroke(); };
const uniformeAzul = (x, w, h) => { x.fillStyle = '#F4F4F8'; x.beginPath(); x.moveTo(w * .42, 0); x.lineTo(w / 2, h * .3); x.lineTo(w * .58, 0); x.fill(); x.fillStyle = '#E8C030'; x.fillRect(w * .62, h * .25, 30, 8); };
const jaquetaMoto = (cor) => (x, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(w * .48, 0, 8, h); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0, h * .45, w, 14); };

// ---------------------------------------------------------------- personagens
/** Figurante. O topete é só do Guilherme: quem sortear topete vira cabelo curto. */
export const GENTE = (i, extra = {}) => { const p = pessoa(i + 1, { escala: [.95, .92, 1, .9, .97][i % 5], ...extra }); if (p.cabelo === 'topete') p.cabelo = 'curto'; return p; };

const PELE_G = '#C99872';
/** GUILHERME: 19, moreno, cacheado curto, jaqueta verde-limão sobre camiseta mostarda, jeans escuro, tênis branco de cadarço vermelho, mochila térmica verde. */
const cadarco = (k) => { for (const s of ['L', 'R']) { const f = k.legs?.[s]?.an; if (f) f.add(bx(.08, .012, .07, '#E8202A', 0, .014, .07)); } };
export const GU = { pele: PELE_G, cabelo: 'topete', corCabelo: '#121010', nariz: true, sobr: '#121010', camisa: '#A8E02A', manga: 'longa', calca: '#26334E', meia: '#F4F2EC', tenis: '#F6F4EE', sola: '#D8D4CC', escala: .95, estampa: jaqueta, extra: junta(mochilaTermica, cadarco), escala: .94 };
/** Guilherme sem a mochila (quarto, maca, van sem mochila). */
export const GU_SEM = { ...GU, extra: cadarco };
/** Guilherme no hospital: camisola verde-menta. */
export const GU_HOSP = { ...GU, camisa: '#B8E8D8', manga: 'curta', calca: '#B8E8D8', estampa: null, extra: null };

export const VALDIR = { pele: '#D2A47E', cabelo: 'curto', corCabelo: '#B4ACA4', bigode: '#A8A098', sobr: '#8A847C', rugas: true, nariz: true, camisa: '#A8D0F2', manga: 'curta', calca: '#2A3242', meia: '#2A3242', tenis: '#1A1A1E', sola: '#101012', escala: 1.0, tronco: 'barriga', estampa: camisaMotorista, extra: cracha(false, '#2A6AC8') };
export const BIANCA = { pele: '#E2B698', cabelo: 'chanel', corCabelo: '#0E0C0E', cilios: true, nariz: true, camisa: '#A4A6AE', manga: 'longa', calca: '#92B6DC', meia: '#F4F4F4', tenis: '#F4F2EC', sola: '#D8D4CC', escala: .88, estampa: moletom, extra: mochilaRoxa };
export const CLIENTE = { pele: '#DDAE8C', cabelo: 'coque', corCabelo: '#4A2A18', cilios: true, nariz: true, camisa: '#DCC8A2', manga: 'longa', calca: '#D2BE98', meia: '#DDAE8C', tenis: '#5A3A28', sola: '#3A2418', escala: .9, estampa: terninho, extra: cracha(false, '#C83A3A') };
export const MATOS = { pele: '#E2B28E', cabelo: 'careca', nariz: true, sobr: '#5A4030', tronco: 'barriga', camisa: '#F4F4F6', manga: 'longa', calca: '#3A3A44', meia: '#2A2A30', tenis: '#1A1410', sola: '#0E0A08', escala: 1.04, estampa: suspensorio };
export const FERRAZ = { pele: '#E4BC9C', cabelo: 'curto', corCabelo: '#A4A4AA', sobr: '#8A8A90', oculos: true, nariz: true, camisa: '#474B55', manga: 'longa', calca: '#42464F', meia: '#1A1A1E', tenis: '#0E0E10', sola: '#060606', escala: 1.02, estampa: ternoGravata, extra: cracha(true) };
export const RECEP = { pele: '#C68E6A', cabelo: 'coque', corCabelo: '#1A1210', cilios: true, nariz: true, camisa: '#1E2A5A', manga: 'longa', calca: '#1E2A5A', meia: '#C68E6A', tenis: '#121218', sola: '#0A0A0E', escala: .9, estampa: uniformeAzul };
export const SEGURANCA = (i = 0) => ({ pele: ['#B47A56', '#E0B494'][i % 2], cabelo: i % 2 ? 'careca' : 'curto', corCabelo: '#121010', oculosEscuros: true, nariz: true, camisa: '#18181C', manga: 'longa', calca: '#18181C', meia: '#0A0A0A', tenis: '#0A0A0A', sola: '#050505', escala: 1.07, estampa: ternoPreto });
export const HELENA = { pele: '#DCAE8E', cabelo: 'curto', corCabelo: '#C8C2BA', cilios: true, rugas: true, nariz: true, camisa: '#F07A1A', manga: 'longa', calca: '#F07A1A', meia: '#E06A10', tenis: '#3A2A1E', sola: '#1A120C', escala: .92, estampa: macacaoLaranja, extra: junta(capaceteBranco(.5), oculosTesta, radioCintura) };
export const HELENA_SEM = { ...HELENA, extra: junta(radioCintura) };
export const JOEL = { pele: '#C8946E', cabelo: 'curto', corCabelo: '#E8E4DE', bigode: '#F2F0EA', sobr: '#D8D4CC', rugas: true, nariz: true, camisa: '#2A5AA8', manga: 'longa', calca: '#2A5AA8', meia: '#1E3E7A', tenis: '#2A2018', sola: '#140E0A', escala: .98, tronco: 'barriga', estampa: macacaoAzul, extra: bone('#5A7AA8', '#4A6A98') };
export const ROCHA = { pele: '#B88462', cabelo: 'careca', barba: '#2A2018', sobr: '#2A2018', nariz: true, camisa: '#26262C', manga: 'curta', calca: '#26262C', meia: '#141414', tenis: '#0E0E0E', sola: '#060606', escala: 1.1, estampa: colete, extra: coldre };
export const POLICIAL = (i = 0) => ({ ...GENTE(i + 10), cabelo: ['curto', 'careca', 'curto'][i % 3], camisa: '#26262C', manga: 'curta', calca: '#26262C', meia: '#141414', tenis: '#0E0E0E', sola: '#060606', escala: [1, 1.04, .97][i % 3], estampa: colete, extra: coldre });
export const REPORTER = { pele: '#E4BA9A', cabelo: 'rabo', corCabelo: '#6A3A1E', cilios: true, nariz: true, camisa: '#D8202E', manga: 'longa', calca: '#1A1A1E', meia: '#E4BA9A', tenis: '#1A1A1E', sola: '#0A0A0A', escala: .9, estampa: blazerVermelho };
export const SENHORA = { pele: '#E0B496', cabelo: 'coque', corCabelo: '#F2F0EA', rugas: true, cilios: true, nariz: true, oculos: true, tronco: 'senhora', camisa: '#C85A7A', manga: 'longa', calca: '#5A4A6A', saia: '#5A4A6A', meia: '#E0B496', tenis: '#4A3A30', sola: '#2A2018', escala: .82 };
export const MENINO_FONE = { ...GENTE(7), cabelo: 'curto', camisa: '#2AA8E8', manga: 'curta', escala: .85, extra: fone };
export const OPERARIO = (i = 0) => ({ ...GENTE(i + 20), camisa: '#F07A1A', manga: 'longa', calca: '#F07A1A', meia: '#E06A10', tenis: '#3A2A1E', sola: '#1A120C', estampa: macacaoLaranja, extra: capaceteBranco(.5) });
export const MOTOBOY = (i = 0) => ({ ...GENTE(i + 30), camisa: ['#E8302A', '#2A7AE8', '#F0C020', '#E8E8E8', '#3AB84A', '#F07A1A'][i % 6], manga: 'longa', estampa: jaquetaMoto(['#E8302A', '#2A7AE8', '#F0C020', '#E8E8E8', '#3AB84A', '#F07A1A'][i % 6]) });
export const SOCORRISTA = (i = 0) => ({ ...GENTE(i + 40), camisa: '#E8E8EC', manga: 'curta', calca: '#F07A1A', estampa: (x, w, h) => { x.fillStyle = '#E8202A'; x.fillRect(w * .44, h * .2, w * .12, w * .04); x.fillRect(w * .48, h * .2 - w * .04, w * .04, w * .12); } });
/** Pastor da praça com a Bíblia. */
export const PASTOR = { ...GENTE(50), cabelo: 'curto', camisa: '#F4F4F6', manga: 'longa', calca: '#1A1A22', estampa: ternoPreto };
/** Silhueta-holograma (Sala do Mapa). */
export const HOLO = { pele: '#5AE8FF', cabelo: 'careca', camisa: '#3AC8F0', manga: 'longa', calca: '#2AA8D8', meia: '#2AA8D8', tenis: '#1A88B8', sola: '#1A88B8', escala: .9 };

// ---------------------------------------------------------------- objetos de mão
/** Capacete preto fechado com viseira escura (solto: segurar, pendurar). */
export function capacetePreto() { const g = new THREE.Group(); const c = tm(new THREE.SphereGeometry(.17, 20, 14), new THREE.MeshToonMaterial({ color: '#141418' }), { out: .006 }); c.scale.set(1, 1.05, 1.15); g.add(c);
  const v = tm(new THREE.SphereGeometry(.172, 18, 10, -PI * .32, PI * .64, PI * .35, PI * .28), new THREE.MeshToonMaterial({ color: '#0A0E18', emissive: '#1A2A48', emissiveIntensity: .4 }), {}); v.scale.set(1.02, 1.07, 1.18); g.add(v); g.add(bx(.2, .03, .03, '#2A2A30', 0, -.15, .02)); return g; }
/** Copo de papel de café com vapor opcional. */
export function copoCafe() { const g = new THREE.Group(); g.add(cyl(.035, .028, .1, '#F4EEE2', 0, .05, 0, { seg: 14, out: .003 })); g.add(cyl(.037, .037, .015, '#2A2A30', 0, .105, 0, { seg: 14 })); g.add(cyl(.036, .031, .035, '#8A5A2A', 0, .045, 0, { seg: 14 })); return g; }
/** Caneta azul. */
export function caneta() { const g = new THREE.Group(); g.add(cyl(.006, .006, .14, '#2A5AE8', 0, 0, 0, { seg: 8 })); g.add(cyl(.0065, .0065, .03, '#1A3AB8', 0, .06, 0, { seg: 8 })); return g; }
/** Celular (tela desenhável): cel.tela(fn(x,W,H)). */
export function celular() { const g = new THREE.Group(); g.add(rb(.075, .15, .01, '#1A1A1E', 0, 0, 0, { r: .01, out: .003 })); const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.068, .138), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); m.position.z = .0056; g.add(m); let ult = null;
  g.tela = (fn, chave) => { if (chave != null && chave === ult) return; ult = chave; const x = cv.getContext('2d'); x.clearRect(0, 0, 256, 512); fn(x, 256, 512); tx.needsUpdate = true; }; g.tela((x, W, H) => { x.fillStyle = '#0A0A0E'; x.fillRect(0, 0, W, H); }, 'preto'); return g; }
/** Mochila térmica solta (pra pôr no colo / no banco / segurar). Origem no meio da base. */
export function mochilaSolta() { const g = new THREE.Group(); g.add(rb(.42, .44, .3, '#3AB84A', 0, .22, 0, { r: .04, out: .008 })); g.add(rb(.44, .05, .32, '#2A8A38', 0, .42, 0, { r: .02 })); g.add(rb(.3, .2, .02, '#2E9A3E', 0, .2, .16, { r: .02 })); for (const s of [-1, 1]) g.add(bx(.04, .38, .03, '#1E5A28', s * .12, .22, -.165)); return g; }
/** Agulhas de tricô (uma por mão) + novelo. */
export function agulha() { const g = new THREE.Group(); g.add(cyl(.004, .004, .3, '#D8D8E0', 0, .1, 0, { seg: 6 })); g.add(sph(.008, '#E85A8A', 0, -.05, 0, { seg: 8 })); return g; }
export function novelo(cor = '#E85A8A') { const g = new THREE.Group(); g.add(sph(.07, cor, 0, .07, 0, { seg: 14 })); return g; }
/** Pedaço de tricô (cachecol) pendurado nas agulhas. */
export function tricoPano(cor = '#E85A8A') { return rb(.16, .12, .015, cor, 0, 0, 0, { r: .01 }); }
