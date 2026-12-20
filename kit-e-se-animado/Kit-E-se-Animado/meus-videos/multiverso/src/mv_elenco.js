// Elenco de "E se você viajasse pelo multiverso?" — visual fixo (Parte B do roteiro). Nenhum rosto real, nenhuma marca.
import * as THREE from 'three';
import { pessoa } from './gente.js';
import { cyl, sph, bx, rb, toon, tm } from './motor/toon.js';
export { pessoa };

const junta = (...fs) => (k) => fs.forEach((f) => f && f(k));
const ouroM = () => new THREE.MeshToonMaterial({ color: '#F2C040', emissive: '#7A5410', emissiveIntensity: .35 });

// ---------------------------------------------------------------- GUILHERME (19, moreno; o mesmo rosto dos outros vídeos)
const PELE_G = '#C99872';
const ROSTO_G = { pele: PELE_G, cabelo: 'topete', corCabelo: '#121010', nariz: true, sobr: '#121010' };
/** Pinta no lado esquerdo do pescoço (o imperador tem igual). */
const pintaPescoco = (k) => { const p = sph(.017, '#3A2018', .052, .41, .035, { seg: 10 }); k.torsoG.add(p); k.pinta = p; };
/** Camiseta amarelo-mostarda com um raio pequeno no peito. */
const raio = (x, w, h) => { x.fillStyle = '#1B1420'; x.beginPath(); const cx = w * .5, cy = h * .4, s = 2.2; x.moveTo(cx + 10 * s, cy - 34 * s); x.lineTo(cx - 14 * s, cy + 4 * s); x.lineTo(cx + 2 * s, cy + 4 * s); x.lineTo(cx - 8 * s, cy + 34 * s); x.lineTo(cx + 18 * s, cy - 6 * s); x.lineTo(cx + 2 * s, cy - 6 * s); x.closePath(); x.fill();
  x.fillStyle = '#B8861A'; x.fillRect(0, h * .9, w, h * .1); x.strokeStyle = '#B8861A'; x.lineWidth = 8; x.beginPath(); x.arc(w / 2, -20, 90, .3, Math.PI - .3); x.stroke(); };
/** Guilherme em casa: camiseta mostarda, bermuda jeans, chinelo azul. */
export const GUI = { ...ROSTO_G, camisa: '#FFD21A', manga: 'curta', calca: '#4A6E9E', meia: PELE_G, tenis: '#2E7AD8', sola: '#1E5AA8', escala: .94, estampa: raio, extra: pintaPescoco };
/** Depois dos pulos: sal no cabelo (pontinhos brancos). */
const sal = (k) => { for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .22 + (i % 5) * .03; const s = sph(.011, '#FFFFFF', Math.cos(a) * .2, .3 + y * .4, Math.sin(a) * .2, { seg: 6 }); k.headG.add(s); } };
export const GUI_SAL = { ...GUI, extra: junta(pintaPescoco, sal) };

// ---------------------------------------------------------------- DOM GUILHERME (imperador, mesmo rosto, gel, capa vermelha, coroa)
/** Coroa dourada com pedras verdes (presa na cabeça). k.coroa (grupo) pra girar/entortar. */
export function coroa(par, y = .5) { const g = new THREE.Group(); g.position.set(0, y, 0); par.add(g); const o = ouroM();
  g.add(tm(new THREE.CylinderGeometry(.2, .19, .1, 24, 1, true), o, { out: .006 })); const pts = 8;
  for (let i = 0; i < pts; i++) { const a = i / pts * Math.PI * 2; const p = tm(new THREE.ConeGeometry(.035, .11, 6), o, { out: .004 }); p.position.set(Math.cos(a) * .19, .1, Math.sin(a) * .19); g.add(p);
    const b = sph(.016, '#F4F1EA', Math.cos(a) * .19, .16, Math.sin(a) * .19, { seg: 8 }); g.add(b); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3; const e = sph(.024, '#1EB85A', Math.cos(a) * .2, 0, Math.sin(a) * .2, { seg: 10 }); e.material = new THREE.MeshToonMaterial({ color: '#1EC86A', emissive: '#0A6A30', emissiveIntensity: .6 }); g.add(e); }
  g.add(tm(new THREE.CylinderGeometry(.18, .18, .04, 24), new THREE.MeshToonMaterial({ color: '#8A1020' }), { pos: [0, .02, 0] })); return g; }
/** Capa de veludo vermelho com bordado dourado: 4 segmentos que balançam (k.capa.vento(t, f)). */
export function capa(k, cor = '#B0142A') {
  const tex = (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const x = cv.getContext('2d'); x.fillStyle = cor; x.fillRect(0, 0, 256, 512);
    x.strokeStyle = '#F2C040'; x.lineWidth = 12; x.strokeRect(10, -10, 236, 512); x.lineWidth = 4; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(128, 80 + i * 75, 22, 0, 7); x.stroke(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const root = new THREE.Group(); root.position.set(0, .32, -.17); k.torsoG.add(root); const segs = []; let par = root;
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.y = i ? -.17 : 0; par.add(g);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.5 + i * .04, .18), new THREE.MeshToonMaterial({ map: tex, side: THREE.DoubleSide })); m.position.y = -.085; m.material.map = tex; m.castShadow = true; g.add(m); segs.push(g); par = g; }
  root.add(tm(new THREE.TorusGeometry(.1, .025, 8, 20, Math.PI), ouroM(), { pos: [0, 0, .04], rot: [0, 0, Math.PI] }));
  const c = { root, segs, vento(t, f = 1, base = .25) { segs.forEach((s, i) => { s.rotation.x = (i ? .08 : base) * f + Math.sin(t * 5 + i * .9) * .07 * f + (i === 0 ? .1 : 0); }); } }; c.vento(0, 0); k.capa = c; root.userData.capa = c; c.k = k;
  // física da capa: se a ponta de um gomo for entrar no chão, ele dobra pra trás e deita no chão (em vez de atravessar)
  const tip = new THREE.Vector3(), cen = new THREE.Vector3();
  const fix = []; c.chao = (y00) => { const Y = (p) => (c.chaoF ? c.chaoF(p.x, p.z) : y00); segs.forEach((s, i) => { if (fix[i] && s.rotation.x === fix[i][1]) s.rotation.x = fix[i][0]; fix[i] = null; });
    k.torsoG.getWorldPosition(cen); for (const [i, s] of segs.entries()) { s.updateWorldMatrix(true, false); tip.set(0, -.175, 0); s.localToWorld(tip); const y0 = Y(tip); if (tip.y >= y0 + .015) continue;
      const r0 = s.rotation.x; let melhor = null;
      for (let d = .05; d <= 2.2 && !melhor; d += .05) for (const sg of [-1, 1]) { s.rotation.x = r0 + sg * d; s.updateWorldMatrix(false, false); tip.set(0, -.175, 0); s.localToWorld(tip);
        if (tip.y >= Y(tip) + .015) { const dist = Math.hypot(tip.x - cen.x, tip.z - cen.z); if (!melhor || dist > melhor.dist) melhor = { r: s.rotation.x, dist }; } }
      s.rotation.x = melhor ? melhor.r : r0; fix[i] = [r0, s.rotation.x]; s.updateWorldMatrix(false, true); } };
  return c; }
/** Gibão branco com faixas e dragonas douradas. */
const gibao = (x, w, h) => { x.fillStyle = '#F4EEE2'; x.fillRect(w * .36, 0, w * .28, h); x.fillStyle = '#F2C040'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(w / 2 - 40, 50 + i * 72, 10, 0, 7); x.fill(); x.beginPath(); x.arc(w / 2 + 40, 50 + i * 72, 10, 0, 7); x.fill(); }
  x.fillStyle = '#1E8A4A'; x.beginPath(); x.moveTo(w * .25, 0); x.lineTo(w * .75, h * .7); x.lineTo(w * .68, h * .76); x.lineTo(w * .18, h * .06); x.fill(); x.fillStyle = '#F2C040'; x.fillRect(0, h * .86, w, h * .06); };
const corImp = (k) => { pintaPescoco(k); k.coroa = coroa(k.headG, .54); capa(k); for (const s of ['L', 'R']) { const d = tm(new THREE.CylinderGeometry(.075, .065, .04, 14), ouroM(), { pos: [0, .02, 0] }); k.arms[s].sh.add(d); }
  for (const s of ['L', 'R']) for (let i = 0; i < 2; i++) { const a = tm(new THREE.TorusGeometry(.018, .006, 6, 12), ouroM(), { pos: [.02 - i * .03, -.05, .03] }); k.hands[s].add(a); } };
export const DOM = { ...ROSTO_G, cabelo: 'curto', corCabelo: '#0A0808', camisa: '#E8E0D0', manga: 'longa', calca: '#F4EEE2', meia: '#1A1418', tenis: '#121014', sola: '#2A2228', escala: .94, estampa: gibao, extra: corImp };

// ---------------------------------------------------------------- DONA CIDINHA (81, baixinha, coque branco com grampo de pérola, óculos dourados, vestido florido azul, PINTA NO QUEIXO)
const florido = (x, w, h) => { const cores = ['#F4F1EA', '#F2C8D8', '#FFE08A']; for (let i = 0; i < 60; i++) { const px = (i * 97) % w, py = (i * 53) % h; x.fillStyle = cores[i % 3]; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; x.beginPath(); x.arc(px + Math.cos(a) * 9, py + Math.sin(a) * 9, 7, 0, 7); x.fill(); } x.fillStyle = '#E8A020'; x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill(); }
  x.strokeStyle = '#F4F1EA'; x.lineWidth = 10; x.beginPath(); x.arc(w / 2, -30, 110, .35, Math.PI - .35); x.stroke(); };
const perola = (k) => { const p = sph(.03, '#F8F4EC', .1, .62, -.16, { seg: 12 }); p.material = new THREE.MeshToonMaterial({ color: '#FFFFFF', emissive: '#A8A098', emissiveIntensity: .3 }); k.headG.add(p);
  // óculos dourados (armação fina por cima do desenho)
  for (const s of [-1, 1]) { const o = tm(new THREE.TorusGeometry(.055, .007, 6, 20), ouroM(), { pos: [s * .1, .27, .275] }); k.headG.add(o); }
  k.headG.add(tm(new THREE.CylinderGeometry(.005, .005, .07, 6), ouroM(), { pos: [0, .28, .29], rot: [0, 0, Math.PI / 2] })); };
export const CIDINHA = { pele: '#D9A88A', cabelo: 'coque', corCabelo: '#F2F0EA', rugas: true, cilios: true, nariz: true, pinta: true, tronco: 'senhora', camisa: '#3E6EC8', calca: '#3E6EC8', saia: '#3E6EC8', manga: 'curta', meia: '#D9A88A', tenis: '#F4B8C8', sola: '#E890A8', escala: .8, estampa: florido, extra: perola };

// ---------------------------------------------------------------- PRINCESA MARIA APARECIDA (a avó aos 20: vestido branco, tiara, pinta no queixo) — flashback
const tiara = (k) => { const g = new THREE.Group(); g.position.set(0, .5, .05); k.headG.add(g); const o = ouroM(); g.add(tm(new THREE.TorusGeometry(.22, .012, 6, 24, Math.PI), o, { rot: [-.4, 0, 0] })); for (let i = 0; i < 5; i++) { const a = .3 + i * .64; const p = sph(.02, '#E8F4FF', Math.cos(a) * .22, Math.sin(a) * .22 * .9, 0, { seg: 8 }); g.add(p); } };
export const PRINCESA = { pele: '#E0B092', cabelo: 'coque', corCabelo: '#3A2418', cilios: true, nariz: true, pinta: true, tronco: 'senhora', camisa: '#F8F6F2', calca: '#F8F6F2', saia: '#F4F2EE', manga: 'longa', meia: '#F8F6F2', tenis: '#F4F2EE', sola: '#D8D4CC', escala: .88,
  estampa: (x, w, h) => { x.strokeStyle = '#E8DCC8'; x.lineWidth = 6; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, h * .5 + i * 30); x.lineTo(w, h * .5 + i * 30); x.stroke(); } }, extra: tiara };

// ---------------------------------------------------------------- VENDEDOR DE CHOCOLATE (sobretudo bege enorme, chapéu, óculos escuros)
const chapeu = (k) => { const g = new THREE.Group(); g.position.set(0, .52, 0); k.headG.add(g); g.add(cyl(.34, .34, .02, '#5A4A3A', 0, 0, 0, { seg: 24, out: .004 })); g.add(cyl(.2, .22, .16, '#5A4A3A', 0, .08, 0, { seg: 20, out: .004 })); g.add(cyl(.225, .225, .03, '#2A2018', 0, .02, 0, { seg: 20 })); };
const sobretudo = (x, w, h) => { x.fillStyle = '#A8946A'; x.beginPath(); x.moveTo(w / 2 - 70, 0); x.lineTo(w / 2, h * .5); x.lineTo(w / 2 + 70, 0); x.fill(); x.fillStyle = '#6A5A40'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(w / 2 - 40, h * .3 + i * 60, 9, 0, 7); x.fill(); x.beginPath(); x.arc(w / 2 + 40, h * .3 + i * 60, 9, 0, 7); x.fill(); } x.fillStyle = '#7A6A4A'; x.fillRect(0, h * .55, w, 24); };
export const VENDEDOR = { pele: '#C08A6A', cabelo: 'curto', corCabelo: '#2A2018', nariz: true, oculosEscuros: true, bigode: '#2A2018', tronco: 'barriga', camisa: '#C8B48A', manga: 'longa', calca: '#B8A47A', meia: '#B8A47A', tenis: '#3A2A20', sola: '#1A1410', escala: 1.02, estampa: sobretudo, extra: chapeu };

// ---------------------------------------------------------------- GUARDA IMPERIAL (armadura dourada, elmo, espada)
const elmo = (k) => { const o = ouroM(); const g = new THREE.Group(); g.position.set(0, .3, 0); k.headG.add(g); g.add(tm(new THREE.SphereGeometry(.33, 20, 10, 0, Math.PI * 2, 0, Math.PI * .5), o, { out: .006 })); const pl = tm(new THREE.BoxGeometry(.04, .14, .3), new THREE.MeshToonMaterial({ color: '#C8102A' }), { pos: [0, .36, -.05] }); g.add(pl); };
export const espada = (cor = '#E8EEF4') => { const g = new THREE.Group(); g.add(bx(.04, .62, .012, cor, 0, .38, 0, { out: .003 })); g.add(bx(.2, .03, .04, '#F2C040', 0, .06, 0, { out: .003 })); g.add(cyl(.018, .018, .12, '#5A2A1A', 0, -.02, 0, { seg: 8 })); return g; };
const armadura = (x, w, h) => { x.fillStyle = '#D8A830'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8A6410'; x.lineWidth = 6; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, h * .2 + i * 60); x.lineTo(w, h * .2 + i * 60); x.stroke(); } x.fillStyle = '#C8102A'; x.fillRect(w * .46, 0, w * .08, h); };
export const GUARDA = (i = 0) => ({ ...pessoa(i + 3), cabelo: 'curto', camisa: '#E2B640', manga: 'longa', calca: '#8A1020', meia: '#3A2A20', tenis: '#2A1E18', sola: '#1A1410', escala: 1.02, estampa: armadura, extra: (k) => { elmo(k); const e = espada(); e.rotation.x = -.3; k.hands.R.add(e); k.espada = e; } });

// ---------------------------------------------------------------- COCHEIRO (peruca branca, casaca vermelha)
export const COCHEIRO = { pele: '#E8C0A0', cabelo: 'cacheado', corCabelo: '#F4F2EE', nariz: true, rugas: true, camisa: '#B01A2A', manga: 'longa', calca: '#F4EEE2', meia: '#F4F4F4', tenis: '#1A1418', sola: '#0A0A0A', escala: .95,
  estampa: (x, w, h) => { x.fillStyle = '#F2C040'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(w / 2 - 30, 60 + i * 80, 9, 0, 7); x.fill(); } x.fillStyle = '#F4F1EA'; x.beginPath(); x.moveTo(w / 2 - 40, 0); x.lineTo(w / 2, h * .2); x.lineTo(w / 2 + 40, 0); x.fill(); } };

// ---------------------------------------------------------------- GENTE (São Paulo, universos)
export const GENTE = (i, extra = {}) => pessoa(i + 1, { escala: [.95, .92, 1, .9, .97][i % 5], ...extra });
/** Menino do universo 3 (boné, papel com o meme). */
export const MENINO = { ...pessoa(5), bone: '#C8402A', escala: .72, camisa: '#5A8AC8' };
/** Motorista de ônibus / gente com celular erguido etc. usam GENTE(i). */
export const MOTORISTA = { ...pessoa(7), cabelo: 'curto', bigode: '#2A2420', camisa: '#6A8AB8', escala: 1 };
