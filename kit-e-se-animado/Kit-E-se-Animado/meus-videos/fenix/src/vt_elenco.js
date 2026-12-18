// Elenco de "E se você voltasse no tempo?" — visual fixo de cada personagem (guia geral do roteiro).
// O RASGO do tênis é SEMPRE no pé DIREITO, do lado de fora, perto do dedinho. Os cortes são na mão DIREITA (dia 14+),
// a manga rasgada é a ESQUERDA (dia 14+).
import * as THREE from 'three';
import { pessoa, crianca } from './gente.js';
import { tm, cyl, sph, bx, rb, toon } from './motor/toon.js';
import { mochila } from './objs.js';
export { pessoa, crianca };

const gola = (cor, a = .9) => (x, w, h) => { x.fillStyle = cor; x.fillRect(0, h * a, w, h * (1 - a)); };
const junta = (...fs) => (k) => fs.forEach((f) => f && f(k));
const Tx = (x, s, cx, cy, size, cor, peso = 900) => { x.fillStyle = cor; x.font = `${peso} ${size}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };

// ---------------------------------------------------------------- tênis: listra azul + RASGO no pé direito
/** Listra azul nos dois lados dos dois tênis; rasgo escuro no lado de fora do pé direito (perto do dedinho).
 *  o.lama: tênis enlameado (0..1); o.lamaRasgo: um pouco de lama vermelha só no rasgo; o.semRasgo: tênis novo. */
export const tenisGui = (o = {}) => (k) => {
  for (const s of ['L', 'R']) { const an = k.legs[s].an;
    for (const l of [-1, 1]) { const f = bx(.004, .016, .15, '#2E62C8', l * .066, -.04, .03); f.rotation.x = .12; an.add(f); }
    if (o.lama) { const m = toon(new THREE.Color('#6A4A2E').lerp(new THREE.Color('#E8E4DA'), 1 - o.lama).getStyle()); const sola = new THREE.Mesh(new THREE.BoxGeometry(.138, .05, .24), m); sola.position.set(0, -.06, .035); an.add(sola);
      for (let i = 0; i < 6; i++) { const p = sph(.02 + (i % 3) * .008, '#5A3E26', (i % 2 ? 1 : -1) * .062, -.035 + (i % 3) * .012, -.05 + i * .035, { seg: 6 }); p.scale.set(.4, 1, 1.4); an.add(p); } }
  }
  if (o.semRasgo) return;
  // lado de fora do pé direito = -x do personagem (perna direita fica em x = -.085)
  const an = k.legs.R.an; const g = new THREE.Group(); g.position.set(-.067, -.03, .1); an.add(g); k.rasgo = g;
  const r = new THREE.Mesh(new THREE.CircleGeometry(.024, 14), new THREE.MeshBasicMaterial({ color: '#2A1E18' })); r.scale.set(1.5, .55, 1); r.rotation.y = -Math.PI / 2; r.rotation.z = .2; g.add(r);
  const borda = new THREE.Mesh(new THREE.RingGeometry(.024, .03, 14), toon('#BDB6AA')); borda.scale.copy(r.scale); borda.rotation.copy(r.rotation); borda.position.x = -.0005; g.add(borda);
  for (let i = 0; i < 4; i++) { const fio = bx(.002, .002, .012, '#F4F1EA', -.002, (i - 1.5) * .006, .028 * (i % 2 ? 1 : -1)); g.add(fio); }
  if (o.lamaRasgo) { const lm = new THREE.Mesh(new THREE.CircleGeometry(.018, 12), new THREE.MeshBasicMaterial({ color: '#9A4A28' })); lm.scale.set(1.4, .5, 1); lm.rotation.copy(r.rotation); lm.position.x = -.001; g.add(lm); }
};
/** Mochila preta nas costas. */
const mochilaPreta = (k) => { const m = mochila('#1E1E22'); m.position.set(0, .08, -.2); k.torsoG.add(m); for (const s of [-1, 1]) k.torsoG.add(bx(.03, .3, .02, '#141416', s * .09, .12, .12)); k.mochila = m; };
/** Pinta na bochecha esquerda (prova de que o menino de 9 anos é ele mesmo). */
const pinta = (k) => { const p = sph(.012, '#4A2A1E', .1, .13, .235, { seg: 8 }); k.headG.add(p); };
/** Cortes na mão DIREITA (riscos vermelhos). cicatriz=true: rosados, já fechando. */
const cortesMao = (cic = false) => (k) => { const h = k.hands.R; for (const lz of [.05, -.05]) for (let i = 0; i < 4; i++) { const c = bx(.004, .05 - i * .006, .004, cic ? '#B05A56' : '#B8302A', -.02 + i * .013, -.01, lz); c.rotation.z = .5 - i * .15; h.add(c); } };
/** Manga ESQUERDA rasgada (pele aparecendo + fiapos). */
const mangaRasgada = (k) => { const sh = k.arms.L.sh; const p = new THREE.Mesh(new THREE.CircleGeometry(.03, 10), toon(k._pele || '#C98C66')); p.position.set(.066, -.07, .01); p.rotation.y = Math.PI / 2; p.scale.set(1, 1.4, 1); sh.add(p);
  for (let i = 0; i < 3; i++) sh.add(bx(.003, .02, .003, '#6E737A', .067, -.1 - i * .006, -.01 + i * .01)); };
/** Sujeira no rosto e na roupa (dias 7+). */
const sujo = (n = 1) => (k) => { for (let i = 0; i < 4 * n; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(.018 + (i % 3) * .008, 8), new THREE.MeshBasicMaterial({ color: '#4A3826', transparent: true, opacity: .35 })); const a = i * 1.7; s.position.set(Math.sin(a) * .13, .1 + (i % 4) * .05, .22 + Math.cos(a) * .02); s.lookAt(s.position.clone().multiplyScalar(2)); k.headG.add(s); } };

const PELE_G = '#C98C66';
const camisetaCinza = (x, w, h) => { gola('#868C94', .92)(x, w, h); x.strokeStyle = '#8E949C'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, 0, 70, 0, Math.PI); x.stroke(); };
const camisetaSuja = (x, w, h) => { camisetaCinza(x, w, h); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(80,58,38,${.12 + (i % 4) * .05})`; x.beginPath(); x.ellipse((i * 157) % w, (i * 89) % h, 24 + (i % 5) * 9, 14 + (i % 3) * 8, i, 0, 7); x.fill(); } };
const ROSTO_G = { pele: PELE_G, cabelo: 'topete', corCabelo: '#1E1410', nariz: true, sobr: '#1E1410', _pele: PELE_G };
/** Guilherme, 17 anos: camiseta cinza lisa, bermuda jeans, mochila preta, tênis branco (listra azul, rasgo no pé direito). Dias 0–6. */
export const GUI = { ...ROSTO_G, camisa: '#9AA0A6', manga: 'curta', calca: '#4A6A9A', meia: PELE_G, tenis: '#F4F2EC', sola: '#D8D2C6', escala: .93, estampa: camisetaCinza, extra: junta(tenisGui(), pinta) };
export const GUI_MOCHILA = { ...GUI, extra: junta(tenisGui(), pinta, mochilaPreta) };
/** De pijama (dias 1–3). Tênis só quando calça (o pé fica descalço = cor da pele). */
export const GUI_PIJAMA = { ...ROSTO_G, camisa: '#6E8AB0', manga: 'curta', calca: '#3E5476', meia: PELE_G, tenis: PELE_G, sola: PELE_G, escala: .93, estampa: (x, w, h) => { for (let i = 0; i < 40; i++) { x.fillStyle = '#F2C230'; x.beginPath(); x.arc((i * 131) % w, (i * 71) % h, 6, 0, 7); x.fill(); } gola('#5A7498', .9)(x, w, h); }, extra: pinta };
/** Pijama com o tênis calçado (sai correndo no dia 3 com o tênis). */
export const GUI_PIJAMA_T = { ...GUI_PIJAMA, tenis: '#F4F2EC', sola: '#D8D2C6', extra: junta(tenisGui(), pinta) };
/** Voz fina, 2022: igual, mais novo (um pouco menor). */
export const GUI_13 = { ...GUI_PIJAMA, escala: .86 };
/** Dias 7–13: sujo, cabelo desgrenhado, olheira. */
const pijamaSujo = (x, w, h) => { GUI_PIJAMA.estampa(x, w, h); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(70,52,34,${.14 + (i % 4) * .05})`; x.beginPath(); x.ellipse((i * 157) % w, (i * 89) % h, 24 + (i % 5) * 9, 14 + (i % 3) * 8, i, 0, 7); x.fill(); } };
export const GUI_SUJO = { ...ROSTO_G, olheiras: true, camisa: '#68819F', manga: 'curta', calca: '#3E5070', meia: PELE_G, tenis: '#E2DCCF', sola: '#BCB2A0', escala: .93, estampa: pijamaSujo, extra: junta(tenisGui({ lama: .35 }), pinta, sujo(1)) };
/** Dia 14 em diante: arranhões na mão direita, manga esquerda rasgada. */
export const GUI_ARRANHADO = { ...GUI_SUJO, extra: junta(tenisGui({ lama: .5 }), pinta, sujo(1), cortesMao(), mangaRasgada) };
/** Dias 25–26: magro, queimado de sol, tênis todo enlameado. */
export const GUI_MAGRO = { ...GUI_SUJO, pele: '#B8704A', _pele: '#B8704A', camisa: '#62788E', escala: .92, extra: junta(tenisGui({ lama: .85 }), pinta, sujo(2), cortesMao(), mangaRasgada) };
/** De volta ao museu: limpo, MAS com os cortes cicatrizando na mão direita e lama vermelha no rasgo. */
export const GUI_VOLTA = { ...GUI, extra: junta(tenisGui({ lamaRasgo: true }), pinta, mochilaPreta, cortesMao(true)) };
/** Final: tênis novo, sem rasgo. */
export const GUI_NOVO = { ...GUI, camisa: '#2E3A4E', estampa: gola('#26303F', .92), tenis: '#F4F2EC', extra: junta(tenisGui({ semRasgo: true }), pinta, cortesMao(true)) };
/** Guilherme criança (2018): 9 anos, mesma cara (mesma pinta), pijama de dinossauro. */
export const GUI_CRIANCA = { ...ROSTO_G, camisa: '#7AC8A8', manga: 'curta', calca: '#4E8A9A', meia: PELE_G, tenis: PELE_G, sola: PELE_G, escala: .62, estampa: gola('#5AA888', .9), extra: pinta };
/** Guilherme bebê (2010) no carrinho — só cabeça e manta. */

/** Mãe: 40 anos, cabelo cacheado preso, avental de cozinha. */
const avental = (x, w, h) => { x.fillStyle = '#F4EEE0'; x.beginPath(); x.roundRect(w * .28, h * .2, w * .44, h * .8, 24); x.fill(); x.fillStyle = '#E2443A'; for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2) x.fillRect(w * .28 + i * w * .055, h * .2 + j * h * .08, w * .055, h * .08);
  x.fillStyle = '#F4EEE0'; x.fillRect(w * .3, h * .55, w * .4, h * .16); x.strokeStyle = '#E2443A'; x.lineWidth = 7; x.beginPath(); x.moveTo(w * .28, h * .5); x.lineTo(0, h * .5); x.moveTo(w * .72, h * .5); x.lineTo(w, h * .5); x.stroke(); };
const ROSTO_M = { pele: '#A86E4A', cabelo: 'coque', corCabelo: '#24160F', cilios: true, nariz: true, brincos: '#E8D8A0' };
const fiosBrancos = (k) => { for (let i = 0; i < 3; i++) { const f = bx(.06, .006, .006, '#D8D4CC', -.08 + i * .07, .37, .14 - i * .02); f.rotation.z = .3 * (i - 1); k.headG.add(f); } };
const cachos = (k) => { for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; k.headG.add(sph(.06, '#24160F', Math.cos(a) * .11, .52 + Math.sin(a) * .03, -.12 + Math.sin(a) * .1, { seg: 8 })); } };
export const MAE = { ...ROSTO_M, camisa: '#C86A4A', manga: 'curta', calca: '#3A3A4A', meia: '#A86E4A', tenis: '#A86E4A', sola: '#5A3A2A', chinelo: '#5A3A2A', escala: .9, estampa: avental, extra: junta(cachos, fiosBrancos) };
/** Mãe em 2025 (igual, um ano mais nova = sem diferença visível). */
export const MAE_2025 = { ...MAE, extra: cachos };
/** Mãe em 2018: oito anos mais nova, cabelo comprido solto (rabo), de camisola. */
export const MAE_2018 = { ...ROSTO_M, cabelo: 'rabo', laco: '#24160F', camisa: '#E8C8E0', manga: 'curta', calca: '#E8C8E0', saia: '#E8C8E0', meia: '#A86E4A', tenis: '#A86E4A', sola: '#C86A8A', chinelo: '#C86A8A', escala: .9, estampa: gola('#D8B0CC', .9) };

/** Tiago: boné virado, celular na mão, sempre rindo. */
const time = (x, w, h) => { x.fillStyle = '#F4F1EA'; for (const s of [-1, 1]) x.fillRect(w / 2 + s * 150 - 30, 0, 60, h); Tx(x, '9', w / 2, h * .5, 120, '#F4F1EA'); gola('#1E6A3A', .9)(x, w, h); };
export const TIAGO = { pele: '#7A4A30', cabelo: 'curto', corCabelo: '#120C0A', bone: '#E2443A', boneTras: true, nariz: true, tronco: 'barriga', camisa: '#2E8B4E', manga: 'curta', calca: '#2E3A5A', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#E2443A', escala: .95, estampa: time };
/** Guia do museu: 30 anos, polo verde com crachá "MONITORA", rabo de cavalo, prancheta. */
const polo = (x, w, h) => { x.fillStyle = '#2A7A4A'; x.beginPath(); x.moveTo(w / 2 - 40, 0); x.lineTo(w / 2, 90); x.lineTo(w / 2 + 40, 0); x.fill(); x.fillStyle = '#F4F1EA'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(w / 2, 30 + i * 22, 5, 0, 7); x.fill(); }
  x.fillStyle = '#F4F6F8'; x.fillRect(w / 2 + 70, h * .3, 130, 64); x.fillStyle = '#2A7A4A'; x.fillRect(w / 2 + 70, h * .3, 130, 18); Tx(x, 'MONITORA', w / 2 + 135, h * .3 + 42, 22, '#1E2A22'); gola('#25704A', .9)(x, w, h); };
export const GUIA = { pele: '#D9A07A', cabelo: 'rabo', corCabelo: '#3A2418', laco: '#2A7A4A', cilios: true, nariz: true, camisa: '#2F8A56', manga: 'curta', calca: '#3A3E4A', meia: '#3A3E4A', tenis: '#F4F1EA', sola: '#2A2A30', escala: .92, estampa: polo };
/** Alunos da excursão (uniforme). */
const escola = (x, w, h) => { gola('#2F4E86', .88)(x, w, h); x.fillStyle = '#2F4E86'; x.beginPath(); x.arc(w / 2 + 120, h * .4, 30, 0, 7); x.fill(); };
export const ALUNO = (i, extra = {}) => pessoa(i, { camisa: '#F6F4EE', calca: '#2F4E86', escala: .9, estampa: escola, ...extra });

// ---------------------------------------------------------------- épocas
const terno = (cor, gravata = '#7A1E1E') => (x, w, h) => { x.fillStyle = '#F4F1EA'; x.beginPath(); x.moveTo(w / 2 - 70, 0); x.lineTo(w / 2, h * .5); x.lineTo(w / 2 + 70, 0); x.fill(); x.fillStyle = gravata; x.fillRect(w / 2 - 10, 10, 20, h * .4); x.fillStyle = '#1A1A1E'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(w / 2, h * .6 + i * 40, 7, 0, 7); x.fill(); } };
const chapeuCoco = (cor = '#1A1A1E') => (k) => { const g = new THREE.Group(); g.position.set(0, .44, -.01); k.headG.add(g); g.add(sph(.2, cor, 0, .04, 0, { seg: 18 })); g.children[0].scale.set(1, .7, 1); g.add(cyl(.27, .27, .02, cor, 0, -.04, 0, { seg: 24 })); k.chapeu = g; };
const chapeuPalha = (k) => { const g = new THREE.Group(); g.position.set(0, .44, -.01); k.headG.add(g); g.add(cyl(.14, .19, .16, '#D8B870', 0, .06, 0, { seg: 16 })); g.add(cyl(.36, .36, .02, '#D8B870', 0, -.03, 0, { seg: 24 })); g.add(cyl(.195, .195, .03, '#7A4A2A', 0, .0, 0, { seg: 16 })); k.chapeu = g; };
const chapeuFeltro = (cor = '#4A3A2E') => (k) => { const g = new THREE.Group(); g.position.set(0, .44, -.01); k.headG.add(g); g.add(cyl(.15, .19, .18, cor, 0, .07, 0, { seg: 16 })); g.add(cyl(.3, .3, .02, cor, 0, -.03, 0, { seg: 24 })); g.add(cyl(.195, .195, .03, '#1A1A1E', 0, .0, 0, { seg: 16 })); k.chapeu = g; };
/** 1898: homem de chapéu-coco, bigode, terno e bengala. */
export const CORONEL = { pele: '#E0A884', cabelo: 'curto', corCabelo: '#3A2A20', bigode: '#2A1E16', nariz: true, rugas: true, tronco: 'barriga', camisa: '#3A3430', manga: 'longa', calca: '#3A3430', meia: '#1A1614', tenis: '#1A1614', sola: '#0E0C0A', escala: 1.0, estampa: terno('#3A3430'), extra: chapeuCoco() };
export const CAPATAZ = { pele: '#B8805A', cabelo: 'curto', corCabelo: '#1A1212', bigode: '#1A1212', nariz: true, camisa: '#C8B898', manga: 'longa', calca: '#5A4A3A', meia: '#3A2A20', tenis: '#3A2A20', sola: '#2A1E16', escala: 1.0, estampa: gola('#B8A888', .9), extra: chapeuFeltro('#6A5240') };
/** 1770: tropeiro com chapéu de palha. */
export const TROPEIRO = (i) => pessoa(i + 1, { camisa: ['#E8DCC0', '#C8B48A', '#D8C8A8'][i % 3], manga: 'longa', calca: ['#6A5A42', '#5A4A3A', '#7A6A52'][i % 3], tenis: '#5A3E26', sola: '#3A2A1A', bigode: i % 2 ? '#2A1E16' : undefined, barba: i % 2 ? undefined : '#2A1E16', extra: chapeuPalha, escala: 1.0 });
/** 1514: povos indígenas do interior, roupas simples e pintura de urucum/jenipapo — com respeito, sem cocar de filme. */
const pinturaCorpo = (cor = '#2A1A14') => (x, w, h) => { x.strokeStyle = cor; x.lineWidth = 9; for (let i = 0; i < 4; i++) { x.beginPath(); for (let j = 0; j <= 12; j++) { const px = j * w / 12, py = h * (.25 + i * .14) + (j % 2 ? 14 : -14); j ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } x.fillStyle = '#B8402A'; x.fillRect(0, h * .9, w, h * .1); };
export const INDIGENA = (i) => { const pele = ['#9A5E3A', '#8A5234', '#A8683E', '#94583A'][i % 4];
  return { pele, cabelo: i % 3 === 1 ? 'chanel' : 'tigela', corCabelo: '#120C0A', nariz: true, cilios: i % 3 === 1, camisa: pele, manga: 'regata', calca: '#B8402A', saia: i % 3 === 1 ? '#C8B080' : undefined, meia: pele, tenis: pele, sola: pele, escala: .95, estampa: pinturaCorpo() }; };
export const CRIANCA_IND = (i) => ({ ...INDIGENA(i), escala: .6, calca: '#B8402A', saia: undefined });
/** 1994 e 1962: figurantes de época. */
export const POVO_94 = (i) => pessoa(i, { camisa: ['#F2C230', '#2E8B4E', '#F2C230', '#2F5EA8'][i % 4], estampa: (x, w, h) => { if (i % 2) { x.fillStyle = '#2E8B4E'; x.fillRect(0, h * .4, w, h * .2); } }, escala: .95 });
export const POVO_62 = (i) => pessoa(i + 2, { camisa: ['#E8E0D0', '#C8D0D8', '#D8C8B0'][i % 3], manga: 'longa', calca: ['#4A4A52', '#5A4A3A', '#3A3A44'][i % 3], estampa: gola('#C8C0B0', .9), extra: chapeuFeltro(['#3A3A3A', '#5A4A3A', '#2A2A30'][i % 3]), escala: .98 });
/** Mãe de 2010 empurrando carrinho (figurante). */
export const MAE_2010 = { ...pessoa(5), camisa: '#E8A0B8', escala: .92 };
/** Humanos primitivos na savana africana (260 mil anos): pele, cabelo crespo, tanga de couro. */
export const SAPIENS = (i) => { const pele = ['#5A3420', '#6A3E26', '#4E2E1C'][i % 3]; return { pele, cabelo: 'afro', corCabelo: '#120C0A', nariz: true, camisa: pele, manga: 'regata', calca: '#8A6A4A', meia: pele, tenis: pele, sola: pele, escala: [1, .96, .7][i % 3], estampa: (x, w, h) => { x.fillStyle = '#8A6A4A'; x.fillRect(0, h * .82, w, h * .18); } }; };
/** Turistas/visitantes do museu (epílogo). */
export const VISITANTE = (i) => pessoa(i + 3, { escala: [.95, .92, .66, 1, .64][i % 5] });
export const CRIANCA = crianca;
