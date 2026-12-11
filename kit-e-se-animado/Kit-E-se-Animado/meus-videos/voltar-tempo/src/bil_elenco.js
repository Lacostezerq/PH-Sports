// Elenco de "E se você ficasse bilionário?" — visual fixo de cada personagem (roteiro, guia geral).
import * as THREE from 'three';
import { pessoa, crianca } from './gente.js';
import { tm, rb, cyl, sph, bx, toon } from './motor/toon.js';
export { pessoa, crianca };

const gola = (cor, a = .9) => (x, w, h) => { x.fillStyle = cor; x.fillRect(0, h * a, w, h * (1 - a)); };
const T = (x, s, cx, cy, size, cor, peso = 900) => { x.fillStyle = cor; x.font = `${peso} ${size}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };
const ouro = () => toon('#E8B828', { emissive: '#6A4A08', emissiveIntensity: .25 });

// ---------------------------------------------------------------- acessórios presos no corpo
/** Relógio no pulso (mão esquerda). grande = relógio dourado gigante da fase rica. */
const relogio = (grande = false, cor = '#E8B828') => (k) => { const h = k.hands.L; const r = grande ? .052 : .04;
  const pul = tm(new THREE.TorusGeometry(r, grande ? .014 : .01, 8, 20), cor === '#E8B828' ? ouro() : toon(cor), { out: .003 }); pul.rotation.x = Math.PI / 2; pul.position.set(0, .07, 0); h.add(pul);
  const mo = cyl(grande ? .034 : .024, grande ? .034 : .024, .014, cor === '#E8B828' ? ouro() : toon(cor), 0, .07, grande ? .05 : .04, { rot: [Math.PI / 2, 0, 0], seg: 16, out: .003 }); h.add(mo);
  h.add(cyl(grande ? .026 : .018, grande ? .026 : .018, .004, '#F4F1E6', 0, .07, (grande ? .05 : .04) + .008, { rot: [Math.PI / 2, 0, 0], seg: 16 })); k.relogio = pul; };
/** Corrente de ouro no pescoço. */
const corrente = (k) => { const c = tm(new THREE.TorusGeometry(.105, .012, 8, 30, Math.PI * 1.1), ouro(), { out: .003 }); c.rotation.set(Math.PI / 2 + .9, 0, Math.PI + (Math.PI * 1.1 - Math.PI) / 2 + Math.PI * .45); c.position.set(0, .34, .06); k.torsoG.add(c); };
/** Pano de prato no ombro esquerdo. */
const pano = (k) => { const g = new THREE.Group(); g.position.set(.17, .36, 0); k.torsoG.add(g); const tex = document.createElement('canvas'); tex.width = 64; tex.height = 64; const x = tex.getContext('2d'); x.fillStyle = '#F4F1EA'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#E2443A'; for (let i = 0; i < 64; i += 16) { x.fillRect(i, 0, 6, 64); x.fillRect(0, i, 64, 6); }
  const m = new THREE.MeshToonMaterial({ map: new THREE.CanvasTexture(tex) }); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.1, .2, .012), m); p.position.set(0, -.08, s * .1); p.rotation.x = s * .25; g.add(p); } const t = new THREE.Mesh(new THREE.BoxGeometry(.1, .012, .2), m); g.add(t); k.pano = g; };
/** Canetas no bolso da camisa. */
const canetas = (k) => { ['#2E6FB8', '#E2443A', '#1E1E22'].forEach((c, i) => k.torsoG.add(cyl(.007, .007, .09, c, -.06 + i * .018, .26, .165, { seg: 6, out: .002 }))); };
/** Óculos escuros de grife (fase rica) — já vem do motor (oculosEscuros). Boné: motor. */
const junta = (...fs) => (k) => fs.forEach((f) => f && f(k));

// ---------------------------------------------------------------- roupas (estampa do tronco)
/** Colete verde de repositor por cima da camiseta branca, com crachá. */
const colete = (nome = 'GUILHERME') => (x, w, h) => {
  x.fillStyle = '#2E8B4E'; x.fillRect(0, 0, w / 2 - 70, h); x.fillRect(w / 2 + 70, 0, w / 2 - 70, h);
  x.fillStyle = '#26763F'; x.fillRect(w / 2 - 82, 0, 12, h); x.fillRect(w / 2 + 70, 0, 12, h);
  x.fillStyle = '#F4F1EA'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(w / 2 - 92, h * (.25 + i * .18), 6, 0, 7); x.fill(); }
  // bolso com a banana aparecendo
  x.fillStyle = '#26763F'; x.fillRect(w / 2 - 220, h * .6, 120, 90);
  // crachá
  x.fillStyle = '#F8F6F0'; x.fillRect(w / 2 + 96, h * .2, 150, 74); x.fillStyle = '#C8302A'; x.fillRect(w / 2 + 96, h * .2, 150, 18);
  T(x, nome, w / 2 + 171, h * .2 + 42, nome.length > 9 ? 17 : 20, '#1A1A1E'); T(x, 'REPOSIÇÃO', w / 2 + 171, h * .2 + 62, 13, '#5A5A66', 800);
  x.fillStyle = '#1E1E22'; x.fillRect(0, h * .94, w, h * .06);
};
/** Camisa de marca (fase rica): preta com logo dourado. */
const marca = (x, w, h) => { x.fillStyle = '#E8B828'; x.font = '900 70px Fraunces'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('V$', w / 2, h * .42); x.strokeStyle = '#E8B828'; x.lineWidth = 4; x.strokeRect(w / 2 - 70, h * .28, 140, 110); };
/** Moletom cinza com capuz (fundo do poço / investigação). */
const moletom = (x, w, h) => { x.fillStyle = '#6E747C'; x.beginPath(); x.roundRect(w * .3, h * .56, w * .4, h * .3, 26); x.fill(); x.strokeStyle = '#F4F1EA'; x.lineWidth = 7; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 34, 0); x.lineTo(w / 2 + s * 40, h * .3); x.stroke(); } x.fillStyle = '#6A7078'; x.fillRect(0, h * .92, w, h * .08); };
/** Pijama listrado. */
const pijama = (x, w, h) => { x.fillStyle = '#9EC0E6'; for (let i = 0; i < w; i += 60) x.fillRect(i, 0, 26, h); x.fillStyle = '#F4F1EA'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(w / 2, h * (.2 + i * .18), 8, 0, 7); x.fill(); } };
/** Jaqueta jeans surrada (Seu Mané / Guilherme disfarçado no fim). */
const jaqueta = (x, w, h) => { x.fillStyle = '#5E7FA6'; x.fillRect(0, 0, w, h); x.fillStyle = '#8AA4C4'; for (let i = 0; i < 300; i++) x.fillRect((i * 97) % w, (i * 53) % h, 3, 8);
  x.fillStyle = '#D8D2C6'; x.beginPath(); x.moveTo(w / 2 - 70, 0); x.lineTo(w / 2, 120); x.lineTo(w / 2 + 70, 0); x.fill(); // camisa por baixo
  x.strokeStyle = '#C9A24A'; x.lineWidth = 3; x.setLineDash([8, 6]); for (const s of [-1, 1]) { x.strokeRect(w / 2 + s * 150 - 60, h * .28, 120, 80); x.beginPath(); x.moveTo(w / 2 + s * 8, 120); x.lineTo(w / 2 + s * 8, h); x.stroke(); } x.setLineDash([]);
  x.fillStyle = '#C9A24A'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(w / 2 + 22, 150 + i * 70, 7, 0, 7); x.fill(); }
  x.fillStyle = '#4A6A90'; x.fillRect(0, h * .9, w, h * .1); x.fillStyle = '#7A6A5A'; x.fillRect(w / 2 + 120, h * .5, 26, 20); }; // remendo
/** Terno (cor, camisa, gravata). */
const terno = (cor, gravata = '#7A1E22', camisa = '#F4F6F8') => (x, w, h) => { x.fillStyle = camisa; x.beginPath(); x.moveTo(w / 2 - 80, 0); x.lineTo(w / 2, h * .62); x.lineTo(w / 2 + 80, 0); x.fill();
  x.fillStyle = gravata; x.beginPath(); x.moveTo(w / 2 - 14, 30); x.lineTo(w / 2 + 14, 30); x.lineTo(w / 2 + 9, h * .5); x.lineTo(w / 2, h * .56); x.lineTo(w / 2 - 9, h * .5); x.fill();
  const esc = new THREE.Color(cor).multiplyScalar(.78).getStyle(); x.strokeStyle = esc; x.lineWidth = 8; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 80, 0); x.lineTo(w / 2 + s * 4, h * .64); x.stroke(); }
  x.fillStyle = esc; for (let i = 0; i < 2; i++) { x.beginPath(); x.arc(w / 2 + 16, h * (.72 + i * .12), 7, 0, 7); x.fill(); } x.fillRect(w / 2 - 180, h * .2, 70, 8); };
/** Colete da polícia por cima da camisa (delegada). */
const policia = (x, w, h) => { x.fillStyle = '#1E2430'; x.fillRect(0, h * .1, w / 2 - 50, h); x.fillRect(w / 2 + 50, h * .1, w / 2 - 50, h); T(x, 'POLÍCIA', w / 2 - 170, h * .4, 34, '#F2C230'); T(x, 'POLÍCIA', w * .02 + 10, h * .4, 34, '#F2C230'); T(x, 'POLÍCIA', w * .98 - 10, h * .4, 34, '#F2C230');
  x.fillStyle = '#C9A24A'; x.beginPath(); x.arc(w / 2 + 160, h * .32, 20, 0, 7); x.fill(); };
/** Camisa social com bolso (Seu Jorge). */
const social = (x, w, h) => { x.fillStyle = '#C6D2DE'; x.fillRect(w / 2 - 3, 0, 6, h); x.strokeStyle = '#9AAAB8'; x.lineWidth = 4; x.strokeRect(w / 2 - 110, h * .25, 70, 70); x.fillStyle = '#F4F6F8'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(w / 2 + 12, h * (.12 + i * .17), 6, 0, 7); x.fill(); } };
/** Camiseta larga da Dona Cláudia. */
const largona = (x, w, h) => { x.fillStyle = '#E8D8B8'; x.beginPath(); x.arc(w / 2, h * .5, 70, 0, 7); x.fill(); x.fillStyle = '#E2443A'; x.beginPath(); x.moveTo(w / 2, h * .62); x.bezierCurveTo(w / 2 - 50, h * .48, w / 2 - 26, h * .36, w / 2, h * .46); x.bezierCurveTo(w / 2 + 26, h * .36, w / 2 + 50, h * .48, w / 2, h * .62); x.fill(); gola('#5A8AB0', .9)(x, w, h); };
/** Camiseta do Tiago (mercado): laranja com colete verde. */

// ---------------------------------------------------------------- personagens
const PELE_G = '#C98C66';
const ROSTO_G = { pele: PELE_G, cabelo: 'topete', corCabelo: '#1E1410', nariz: true, sobr: '#1E1410' };
/** Guilherme: 19 anos, repositor. Colete verde com crachá, camiseta branca, calça preta, tênis gasto. */
export const GUI = { ...ROSTO_G, camisa: '#F4F1EA', manga: 'curta', calca: '#1E1E22', meia: '#1E1E22', tenis: '#CFC8BA', sola: '#8A8478', escala: .95, estampa: colete() };
/** Guilherme rico: camisa preta de marca, corrente, relógio dourado enorme, óculos escuros. */
export const GUI_RICO = { ...ROSTO_G, camisa: '#16161A', manga: 'curta', calca: '#E8E2D6', meia: '#E8E2D6', tenis: '#F8F8F8', sola: '#E8B828', escala: .95, estampa: marca, extra: junta(corrente, relogio(true)) };
export const GUI_RICO_OC = { ...GUI_RICO, oculosEscuros: true };
/** Guilherme na TV/revista: colete verde + óculos escuros. */
export const GUI_FAMA = { ...GUI, oculosEscuros: true };
/** Guilherme de pijama (a polícia na porta). */
export const GUI_PIJAMA = { ...ROSTO_G, camisa: '#D8E6F4', manga: 'longa', calca: '#9EC0E6', meia: PELE_G, tenis: PELE_G, sola: '#2A3A6A', chinelo: '#2A3A6A', escala: .95, estampa: pijama };
/** Guilherme no fundo do poço: moletom cinza, sem corrente nem relógio. */
export const GUI_MOLETOM = { ...ROSTO_G, camisa: '#80868E', manga: 'longa', calca: '#2A2E38', meia: '#2A2E38', tenis: '#CFC8BA', sola: '#8A8478', escala: .95, estampa: moletom, capuz: '#6A7078' };
/** Guilherme disfarçado no final (jaqueta jeans e boné desbotado, igual ao Seu Mané). */
export const GUI_DISF = { ...ROSTO_G, camisa: '#5E7FA6', manga: 'longa', calca: '#5A5048', meia: '#5A5048', tenis: '#6A5A48', sola: '#3A2E24', bone: '#9A8C70', escala: .95, estampa: jaqueta };
/** Guilherme com 12 anos (flashback do papel de parede). */
export const GUI12 = { ...ROSTO_G, camisa: '#3E7CC8', calca: '#3A3A44', tenis: '#F4F1EA', sola: '#E2443A', escala: .7, estampa: gola('#2E5EA0') };

/** Dona Cláudia: 45 anos, cabelo preso com elástico, camiseta larga, chinelo, pano de prato no ombro. */
export const MAE = { pele: '#B87A52', cabelo: 'rabo', corCabelo: '#2A1A14', laco: '#E2443A', cilios: true, nariz: true, olheiras: true, camisa: '#6FA8D8', manga: 'curta', calca: '#3A4458', meia: '#B87A52', tenis: '#B87A52', sola: '#E2443A', chinelo: '#E2443A', escala: .9, estampa: largona, extra: pano };
/** Dona Cláudia sem o pano (quando segura o balde ou lê). */
export const MAE_SP = { ...MAE, extra: undefined };

/** Seu Mané (Armando disfarçado): 80 anos, jaqueta jeans surrada, boné desbotado, barba branca curta, pinta embaixo do olho esquerdo. */
export const MANE = { pele: '#E0A884', cabelo: 'curto', corCabelo: '#E8E4DC', barba: '#E8E4DC', rugas: true, nariz: true, sobr: '#D8D4CC', pinta: true, bone: '#9A8C70', camisa: '#5E7FA6', manga: 'longa', calca: '#5A5048', meia: '#5A5048', tenis: '#6A5A48', sola: '#3A2E24', tronco: 'senhora', escala: .86, estampa: jaqueta };
/** Armando em 1998 (foto da revista): terno, sem boné, cabelo grisalho, mesmo rosto mais novo, mesma pinta, relógio de ouro. */
export const ARMANDO98 = { pele: '#E0A884', cabelo: 'curto', corCabelo: '#7A746E', corCabelo2: '#B8B2AA', nariz: true, sobr: '#5A544E', pinta: true, camisa: '#2A2E38', manga: 'longa', calca: '#2A2E38', meia: '#1A1A1E', tenis: '#1A1410', sola: '#0E0A08', escala: .95, estampa: terno('#2A2E38', '#7A1E22'), extra: relogio(false) };
/** Armando jovem (abrindo o primeiro mercadinho). */
export const ARMANDO_JOVEM = { ...ARMANDO98, corCabelo: '#2A1E16', corCabelo2: undefined, sobr: '#2A1E16', camisa: '#F4F1EA', manga: 'curta', calca: '#4A4A52', estampa: (x, w, h) => { x.fillStyle = '#E8E2D6'; x.fillRect(w / 2 - 3, 0, 6, h); }, extra: undefined };
/** Esposa do Armando (memória, saindo de casa com mala). */
export const ESPOSA = pessoa(1, { cabelo: 'coque', corCabelo: '#3A2418', camisa: '#B23A5A', saia: '#B23A5A', calca: '#B23A5A', escala: .9 });

/** Tiago: 20 anos, colega repositor da seção de bebidas, boné virado, sempre comendo. */
export const TIAGO = { pele: '#7A4A30', cabelo: 'curto', corCabelo: '#120C0A', bone: '#E2443A', boneTras: true, nariz: true, tronco: 'barriga', camisa: '#F4F1EA', manga: 'curta', calca: '#2E3A5A', meia: '#2E3A5A', tenis: '#F4F1EA', sola: '#E2443A', escala: .97, estampa: colete('TIAGO') };
/** Tiago fora do mercado (camiseta amarela). */
export const TIAGO_CASA = { ...TIAGO, camisa: '#F2C230', estampa: (x, w, h) => { T(x, '10', w / 2, h * .48, 120, '#1E1E22'); gola('#D9A520', .9)(x, w, h); } };

/** Dr. Paulo: advogado da família, terno cinza impecável, óculos finos, pasta de couro. */
export const PAULO = { pele: '#E8B898', cabelo: 'curto', corCabelo: '#3A3430', corCabelo2: '#8A8480', nariz: true, oculos: true, camisa: '#7E858E', manga: 'longa', calca: '#7E858E', meia: '#2A2A30', tenis: '#1A1410', sola: '#0E0A08', escala: 1.0, estampa: terno('#7E858E', '#1E3A6A') };
/** Ricardo Vitorino: 45 anos, terno preto caro, cabelo grisalho nas laterais, cara fechada, relógio antigo de ouro do pai. */
export const RICARDO = { pele: '#E0A884', cabelo: 'curto', corCabelo: '#2A2420', corCabelo2: '#A8A29A', nariz: true, sobr: '#2A2420', sobrW: 1.3, camisa: '#16161A', manga: 'longa', calca: '#16161A', meia: '#0E0E10', tenis: '#0E0A08', sola: '#0E0A08', escala: 1.0, estampa: terno('#16161A', '#2A2A30', '#E8EAEE'), extra: relogio(false) };
/** Ricardo de óculos escuros (saindo da delegacia). */
export const RICARDO_OC = { ...RICARDO, oculosEscuros: true };
/** Ricardo de gravata afrouxada (madrugada na salinha). */
export const RICARDO_NOITE = { ...RICARDO, estampa: terno('#16161A', '#4A4A52', '#E8EAEE') };
/** Ricardo criança (esperando na janela com a bola). */
export const RICARDO_CRI = crianca(1, { pele: '#E0A884', cabelo: 'curto', corCabelo: '#2A2420', camisa: '#3E7CC8', calca: '#3A3A44', escala: .6 });

/** Delegada: 50 anos, colete da polícia por cima da camisa, cabelo curto, firme. */
export const DELEGADA = { pele: '#9A6444', cabelo: 'curto', corCabelo: '#1A1412', cilios: true, nariz: true, brincos: '#D8D8E0', camisa: '#E8EAEE', manga: 'longa', calca: '#2A2E38', meia: '#2A2E38', tenis: '#14100E', sola: '#14100E', escala: .96, estampa: policia };
/** Policial (figurante). */
export const POLICIAL = (i) => pessoa(i, { camisa: '#2A3A5A', manga: 'curta', calca: '#1E2430', tenis: '#14100E', sola: '#14100E', bone: '#1E2430', estampa: (x, w, h) => { T(x, 'POLÍCIA', w / 2, h * .4, 50, '#F2C230'); } });
/** Seu Jorge: gerente, 60 anos, camisa social com bolso cheio de caneta, bigode, óculos na ponta do nariz. */
export const JORGE = { pele: '#D9A07A', cabelo: 'careca', corCabelo: '#B8B2AA', bigode: '#8A8480', rugas: true, nariz: true, oculos: true, tronco: 'barriga', camisa: '#E4ECF4', manga: 'curta', calca: '#3A3A44', meia: '#3A3A44', tenis: '#2A1E16', sola: '#1A1210', escala: .98, estampa: social, extra: canetas };
/** Caixa do mercado (figurante com camiseta vermelha). */
export const CAIXA = (i) => pessoa(i, { camisa: '#C8302A', manga: 'curta', estampa: (x, w, h) => { T(x, 'VITÓRIA', w / 2, h * .4, 46, '#FFE08A'); gola('#A8261E', .9)(x, w, h); } });
/** Repositora nova (final). */
export const REPOSITORA = { ...pessoa(5), camisa: '#F4F1EA', manga: 'curta', calca: '#1E1E22', estampa: colete('BIA'), escala: .92 };
/** Paramédico. */
export const PARAMEDICO = (i) => pessoa(i, { camisa: '#E8582E', manga: 'curta', calca: '#2A2E38', estampa: (x, w, h) => { x.fillStyle = '#F4F1EA'; x.fillRect(0, h * .45, w, 26); } });
/** Porteiro do prédio do Tiago. */
export const PORTEIRO = { pele: '#8A5A3E', cabelo: 'curto', corCabelo: '#9A9690', bigode: '#8A8680', nariz: true, rugas: true, camisa: '#3E5A7A', calca: '#2A2E38', tenis: '#1E1A18', sola: '#1E1A18', escala: 1.0, estampa: (x, w, h) => { x.fillStyle = '#F2C230'; x.fillRect(w * .6, h * .3, 60, 30); gola('#2E4A68', .9)(x, w, h); } };
/** Figurante elegante de festa / velório. */
export const FESTA = (i) => pessoa(i, { camisa: ['#E2443A', '#F2C230', '#9B6CC4', '#2FB5A8', '#F27AA0', '#3E7CC8'][i % 6], oculosEscuros: i % 3 === 0 });
export const LUTO = (i) => pessoa(i, { camisa: '#1E1E24', manga: 'longa', calca: '#1E1E24', saia: i % 2 ? '#1E1E24' : undefined, tenis: '#14100E', sola: '#14100E' });
export const REPORTER = (i) => pessoa(i, { camisa: ['#3E5A8A', '#8A3E4A', '#4A6A4A'][i % 3], manga: 'longa' });
