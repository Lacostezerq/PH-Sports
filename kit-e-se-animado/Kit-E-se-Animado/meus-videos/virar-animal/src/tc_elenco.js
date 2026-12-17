// Elenco de "E se você trocasse de corpo todo dia?" — visual fixo de cada personagem (guia geral do roteiro).
import * as THREE from 'three';
import { pessoa } from './gente.js';
import { cyl, sph, bx, rb, toon, tm } from './motor/toon.js';
import { mochila } from './objs.js';
export { pessoa };

/** Casca de esfera aberta na frente (capuz, capacete) ou só o topo (touca). abre = meia-abertura do rosto (rad), topo = quanto desce (0..1). */
const casca = (r, cor, abre = 1, topo = .62) => { const g = new THREE.SphereGeometry(r, 28, 18, Math.PI / 2 + abre, Math.PI * 2 - abre * 2, 0, Math.PI * topo); const m = tm(g, toon(cor, { side: THREE.DoubleSide }), { out: .005 }); return m; };
const gola = (cor, a = .9) => (x, w, h) => { x.fillStyle = cor; x.fillRect(0, h * a, w, h * (1 - a)); };
const junta = (...fs) => (k) => fs.forEach((f) => f && f(k));
const Tx = (x, s, cx, cy, size, cor, peso = 900) => { x.fillStyle = cor; x.font = `${peso} ${size}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };
/** Crachá desenhado na camisa (lado esquerdo do peito). */
const cracha = (x, w, h, l1, l2, cor = '#2E5E9E') => { x.fillStyle = '#F6F6F2'; x.fillRect(w / 2 + 70, h * .24, 150, 70); x.fillStyle = cor; x.fillRect(w / 2 + 70, h * .24, 150, 20); Tx(x, l1, w / 2 + 145, h * .24 + 38, 19, '#1E2430', 900); if (l2) Tx(x, l2, w / 2 + 145, h * .24 + 58, 14, '#3A4250', 800); };

// ---------------------------------------------------------------- GUILHERME (corpo real)
const PELE_G = '#D9A27C';
/** Moletom cinza com bolso canguru e cordão. */
const moletom = (x, w, h) => { x.fillStyle = '#7C828A'; x.beginPath(); x.roundRect(w * .3, h * .56, w * .4, h * .3, 26); x.fill();
  x.strokeStyle = '#F4F1EA'; x.lineWidth = 7; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 34, 0); x.lineTo(w / 2 + s * 40, h * .3); x.stroke(); } x.fillStyle = '#767C84'; x.fillRect(0, h * .92, w, h * .08); };
/** Fone de ouvido branco no pescoço (arco + duas conchas). */
export const fone = (k) => { const g = new THREE.Group(); g.position.set(0, .3, .02); k.torsoG.add(g); const a = tm(new THREE.TorusGeometry(.12, .014, 8, 24, Math.PI), toon('#F4F4F0'), { out: .004 }); a.rotation.x = -Math.PI / 2 + .35; a.rotation.z = Math.PI; g.add(a);
  for (const s of [-1, 1]) g.add(cyl(.05, .05, .035, '#F4F4F0', s * .13, -.01, .05, { rot: [0, 0, Math.PI / 2], seg: 12, out: .004 })); k.fone = g; };
const ROSTO_G = { pele: PELE_G, cabelo: 'curto', corCabelo: '#141010', nariz: true, sobr: '#141010' };
/** Guilherme, 17: magro, moletom cinza, fone branco no pescoço. */
export const GUI = { ...ROSTO_G, camisa: '#8E949C', manga: 'longa', calca: '#2A2E36', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#C8C2B8', escala: .92, estampa: moletom, capuz: '#7C828A', extra: fone };
/** No hospital: camisola de paciente azul-clara, faixa na cabeça, tubo fino no nariz (cateter), acesso no braço. */
const camisola = (x, w, h) => { for (let i = 0; i < 40; i++) { x.fillStyle = '#9EC0D8'; x.beginPath(); x.arc((i * 131) % w, (i * 71) % h, 6, 0, 7); x.fill(); } gola('#B4D0E2', .94)(x, w, h); };
const bandagem = (k) => { const f = tm(new THREE.TorusGeometry(.33, .05, 10, 36), toon('#F6F4EE'), { out: .005 }); f.rotation.x = Math.PI / 2 - .12; f.position.set(0, .4, -.01); k.headG.add(f); k.faixa = f; };
/** Cateter de oxigênio: tubinho transparente das narinas até atrás das orelhas. */
const cateter = (k) => { const m = new THREE.MeshBasicMaterial({ color: '#CFE8F4', transparent: true, opacity: .85 });
  const c = new THREE.Mesh(new THREE.TorusGeometry(.27, .006, 6, 30, Math.PI * 1.05), m); c.rotation.set(Math.PI / 2 + .06, 0, -Math.PI * .025); c.position.set(0, .125, 0); k.headG.add(c);
  for (const s of [-1, 1]) k.headG.add(cyl(.006, .006, .035, '#CFE8F4', s * .02, .13, .27, { seg: 6 })); k.cateter = c; };
/** Acesso venoso (esparadrapo branco + tubinho) no antebraço esquerdo. */
const acesso = (k) => { const el = k.arms.L.el; el.add(bx(.05, .06, .02, '#F6F4EE', 0, -.1, .045)); el.add(cyl(.004, .004, .3, '#D8EEF8', 0, -.02, .06, { seg: 6 })); };
export const GUI_HOSP = { ...ROSTO_G, camisa: '#C8DCEA', manga: 'curta', calca: '#C8DCEA', meia: PELE_G, tenis: PELE_G, sola: PELE_G, escala: .92, estampa: camisola, extra: junta(bandagem, cateter, acesso) };
/** Dia 7, acordado: sem o cateter (respira sozinho), faixa e acesso ficam. */
export const GUI_HOSP7 = { ...GUI_HOSP, extra: junta(bandagem, acesso) };
/** Guilherme pequeno (flash: chorando no banheiro da escola). */
export const GUI_PEQ = { ...ROSTO_G, camisa: '#F6F4EE', manga: 'curta', calca: '#2F4E86', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#2F4E86', escala: .7, estampa: gola('#2F4E86', .88) };

// ---------------------------------------------------------------- SEU VALDIR (dia 1)
const alianca = (k) => { const h = k.hands.L; const a = tm(new THREE.TorusGeometry(.016, .005, 6, 14), toon('#F2C230'), { out: .002 }); a.position.set(.02, -.06, .02); a.rotation.y = Math.PI / 2; h.add(a); };
const uniformeAzul = (x, w, h) => { x.fillStyle = '#2E4E86'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2, 40); x.lineTo(w / 2 + s * 70, 0); x.lineTo(w / 2 + s * 90, 0); x.lineTo(w / 2, 70); x.fill(); } for (let i = 0; i < 4; i++) { x.fillStyle = '#E8ECF2'; x.beginPath(); x.arc(w / 2, 90 + i * 70, 7, 0, 7); x.fill(); }
  cracha(x, w, h, 'VALDIR', 'LINHA 12'); gola('#2A4878', .92)(x, w, h); };
const ROSTO_V = { pele: '#C08A62', cabelo: 'curto', corCabelo: '#8A8682', bigode: '#B8B4AE', nariz: true, rugas: true, sobr: '#9A9690', tronco: 'barriga' };
export const VALDIR = { ...ROSTO_V, camisa: '#4A72B4', manga: 'curta', calca: '#26324A', meia: '#1E1E22', tenis: '#1E1A18', sola: '#141210', escala: 1.0, estampa: uniformeAzul, extra: alianca };
/** De regata branca e cueca samba-canção (acordando). */
const sambaCancao = (k) => { for (const s of ['L', 'R']) { const th = k.legs[s].hip; if (th) { const m = cyl(.085, .09, .2, '#7AA0D0', 0, -.08, 0, { seg: 12, out: .005 }); th.add(m); } } };
export const VALDIR_CASA = { ...ROSTO_V, camisa: '#F4F2EC', manga: 'regata', calca: '#C08A62', meia: '#C08A62', tenis: '#C08A62', sola: '#C08A62', escala: 1.0, estampa: (x, w, h) => { x.fillStyle = '#7AA0D0'; x.fillRect(0, h * .9, w, h * .1); for (let i = 0; i < 14; i++) { x.fillStyle = '#F4F2EC'; x.fillRect((i * 70) % w, h * .9, 20, h * .1); } }, extra: junta(alianca, sambaCancao) };
/** Colega na moto: capacete laranja, jaqueta. */
const capacete = (cor) => (k) => { const g = new THREE.Group(); g.position.set(0, .32, -.01); k.headG.add(g); g.add(casca(.37, cor, .95, .78)); k.capacete = g; };
export const COLEGA = { pele: '#8A5A3E', cabelo: 'curto', corCabelo: '#1A1212', nariz: true, camisa: '#3A3A40', manga: 'longa', calca: '#2A3A5A', meia: '#1E1E22', tenis: '#1E1E22', sola: '#141414', escala: 1.0, estampa: gola('#2A2A30', .9) };
export const COLEGA_CAP = { ...COLEGA, extra: capacete('#E2862E') };
/** Passageiro: terno, pasta, olha o relógio toda hora. */
const terno = (gravata = '#8A1E2A') => (x, w, h) => { x.fillStyle = '#F4F1EA'; x.beginPath(); x.moveTo(w / 2 - 70, 0); x.lineTo(w / 2, h * .5); x.lineTo(w / 2 + 70, 0); x.fill(); x.fillStyle = gravata; x.fillRect(w / 2 - 10, 10, 20, h * .42); x.fillStyle = '#14161C'; for (let i = 0; i < 2; i++) { x.beginPath(); x.arc(w / 2, h * .66 + i * 50, 7, 0, 7); x.fill(); } };
export const PASSAGEIRO = { pele: '#E0B08C', cabelo: 'topete', corCabelo: '#3A2A20', nariz: true, oculos: true, camisa: '#2E3440', manga: 'longa', calca: '#2E3440', meia: '#14161C', tenis: '#14161C', sola: '#0A0A0C', escala: 1.0, estampa: terno() };
export const SENHORA_PONTO = { ...pessoa(5), cabelo: 'coque', corCabelo: '#C8C4BC', rugas: true, tronco: 'senhora', camisa: '#B86A8A', saia: '#5A4A6A', escala: .9 };

// ---------------------------------------------------------------- BIA (dia 2)
const unhasLilas = (k) => { for (const s of ['L', 'R']) { const h = k.hands[s]; for (let i = 0; i < 4; i++) h.add(bx(.012, .006, .014, '#B48AE8', (i - 1.5) * .014, -.085, .028)); } };
const jaleco = (texto = 'ESTAGIÁRIA') => (x, w, h) => { x.strokeStyle = '#D8DCE2'; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); x.fillStyle = '#E4E8EE'; x.fillRect(w * .62, h * .6, 110, 80);
  x.fillStyle = '#7A4AC8'; x.font = 'italic 800 26px Inter'; x.textAlign = 'center'; x.fillText(texto, w / 2 + 150, h * .3); };
const mochilaRoxa = (k) => { const m = mochila('#7A4AC8'); m.position.set(0, .08, -.2); k.torsoG.add(m); for (const s of [-1, 1]) k.torsoG.add(bx(.03, .3, .02, '#5A3498', s * .09, .12, .12)); k.mochila = m; };
const ROSTO_B = { pele: '#E2B08A', cabelo: 'rabo', corCabelo: '#6A4026', laco: '#7A4AC8', cilios: true, nariz: true };
export const BIA = { ...ROSTO_B, camisa: '#F6F7F9', manga: 'longa', calca: '#3A4A6A', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#B48AE8', escala: .9, estampa: (x, w, h) => { jaleco()(x, w, h); cracha(x, w, h, 'ESTAGIÁRIA', 'HEMOCENTRO', '#C0303A'); }, extra: junta(unhasLilas, mochilaRoxa) };
export const BIA_SEM = { ...BIA, extra: unhasLilas };
/** Bia de pijama (acordando no quarto rosa). */
export const BIA_PIJ = { ...ROSTO_B, camisa: '#F4B8CC', manga: 'curta', calca: '#F4B8CC', meia: '#E2B08A', tenis: '#E2B08A', sola: '#E2B08A', escala: .9, estampa: (x, w, h) => { for (let i = 0; i < 30; i++) { x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc((i * 131) % w, (i * 71) % h, 8, 0, 7); x.fill(); } }, extra: unhasLilas };
/** Enfermeira-chefe: pijama azul, coque, folha na mão. */
export const ENF_CHEFE = { pele: '#9A6444', cabelo: 'coque', corCabelo: '#1A1212', cilios: true, nariz: true, oculos: true, camisa: '#3E7CC8', manga: 'curta', calca: '#3E7CC8', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#C8D0D8', escala: .95, estampa: (x, w, h) => { cracha(x, w, h, 'ENFERMEIRA', 'CHEFE', '#C0303A'); gola('#356EB4', .92)(x, w, h); } };
/** Atendente do hemocentro: gentil, cardigã vermelho. */
export const ATENDENTE = { pele: '#E8B898', cabelo: 'chanel', corCabelo: '#2A1A14', cilios: true, nariz: true, camisa: '#C8303A', manga: 'longa', calca: '#2A2A33', meia: '#2A2A33', tenis: '#2A2A33', sola: '#141418', escala: .92, estampa: (x, w, h) => { cracha(x, w, h, 'ATENDIMENTO', 'HEMOCENTRO', '#C0303A'); } };
/** Doadores / gente na recepção. */
export const DOADOR = (i) => pessoa(i + 1, { escala: [.95, .92, 1, .9][i % 4] });

// ---------------------------------------------------------------- RAFA (dia 3)
const corrente = (k) => { const c = tm(new THREE.TorusGeometry(.13, .006, 6, 28, Math.PI), toon('#D8D8D0'), { out: .002 }); c.rotation.x = -Math.PI / 2 + .5; c.rotation.z = Math.PI; c.position.set(0, .3, .06); k.torsoG.add(c); };
const moletomPreto = (x, w, h) => { x.fillStyle = '#26262C'; x.beginPath(); x.roundRect(w * .3, h * .56, w * .4, h * .3, 26); x.fill(); x.strokeStyle = '#3A3A42'; x.lineWidth = 7; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 34, 0); x.lineTo(w / 2 + s * 40, h * .3); x.stroke(); } };
/** Cabelo raspado nas laterais: sombra mais clara dos lados da cabeça. */
const raspado = (k) => { for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(.335, 16, 12, s < 0 ? Math.PI * .85 : -Math.PI * .15, Math.PI * .3, .7, .9), new THREE.MeshBasicMaterial({ color: '#4A3C36', transparent: true, opacity: .22, depthWrite: false })); m.position.set(0, .3, 0); k.headG.add(m); } };
const ROSTO_R = { pele: '#B87E58', cabelo: 'curto', corCabelo: '#120C0A', nariz: true, sobr: '#120C0A', sobrW: 18 };
export const RAFA = { ...ROSTO_R, camisa: '#1E1E24', manga: 'longa', calca: '#2A2A33', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#1E1E22', forte: 1.3, escala: .98, estampa: moletomPreto, capuz: '#1E1E24', extra: junta(raspado, corrente) };
/** Capuz levantado (dia 6, na porta do quarto). */
const capuzCabeca = (k) => { const c = casca(.37, '#1E1E24', .85, .8); c.position.set(0, .31, -.03); k.headG.add(c); k.capuzCab = [c]; };
const curativo = (k) => { const el = k.arms.L.el; const p = bx(.05, .035, .012, '#F0D8B8', 0, -.005, .048); el.add(p); k.curativo = p; };
export const RAFA_CAPUZ = { ...RAFA, extra: junta(raspado, corrente, capuzCabeca, curativo) };
export const RAFA_CURATIVO = { ...RAFA, extra: junta(raspado, corrente, curativo) };
/** Rafa de manga arregaçada (curativo na dobra do braço à mostra). */
export const RAFA_MANGA = { ...RAFA, manga: 'curta', extra: junta(raspado, corrente, curativo) };

// ---------------------------------------------------------------- DONA SÔNIA (dia 4)
const touca = (k) => { const t = casca(.37, '#F6F6F2', 0, .4); t.position.set(0, .2, -.02); t.scale.set(1.03, 1.2, 1.03); k.headG.add(t); const b = tm(new THREE.TorusGeometry(.31, .022, 8, 30), toon('#E4E4DE'), { out: .004 }); b.rotation.x = Math.PI / 2 - .08; b.position.set(0, .4, -.02); b.scale.setScalar(1.12); k.headG.add(b); k.touca = t; };
const aventalAzul = (x, w, h) => { x.fillStyle = '#3E6EB4'; x.beginPath(); x.roundRect(w * .28, h * .18, w * .44, h * .82, 26); x.fill(); x.fillStyle = '#5A88C8'; x.fillRect(w * .34, h * .6, w * .32, h * .14); x.strokeStyle = '#3E6EB4'; x.lineWidth = 8; x.beginPath(); x.moveTo(w * .28, h * .5); x.lineTo(0, h * .5); x.moveTo(w * .72, h * .5); x.lineTo(w, h * .5); x.stroke(); };
const ROSTO_S = { pele: '#A8724E', cabelo: 'curto', corCabelo: '#1E1410', cilios: true, nariz: true, olheiras: true, tronco: 'senhora' };
export const SONIA = { ...ROSTO_S, camisa: '#E8E2D4', manga: 'curta', calca: '#4A4A58', meia: '#A8724E', tenis: '#A8724E', sola: '#3E6EB4', chinelo: '#3E6EB4', escala: .92, estampa: aventalAzul, extra: touca };

// ---------------------------------------------------------------- DOUTORA HELENA (dia 5)
const pijamaCir = (x, w, h) => { x.fillStyle = '#4E9A7A'; x.beginPath(); x.moveTo(w / 2 - 60, 0); x.lineTo(w / 2, 70); x.lineTo(w / 2 + 60, 0); x.fill(); x.fillStyle = '#5EAA8A'; x.fillRect(w * .62, h * .3, 70, 60); };
const ROSTO_H = { pele: '#E4B896', cabelo: 'chanel', corCabelo: '#B4B0AA', cilios: true, nariz: true, rugas: true };
export const HELENA = { ...ROSTO_H, olheiras: true, camisa: '#6ABA96', manga: 'curta', calca: '#6ABA96', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#D8E4DE', escala: .94, estampa: pijamaCir };
/** Dia 7: descansada, jaleco branco limpo. */
export const HELENA_7 = { ...ROSTO_H, camisa: '#F6F7F9', manga: 'longa', calca: '#3A4A5A', meia: '#2A2A33', tenis: '#2A2A33', sola: '#141418', escala: .94, estampa: (x, w, h) => { jaleco('DRA. HELENA')(x, w, h); x.fillStyle = '#6ABA96'; x.beginPath(); x.moveTo(w / 2 - 50, 0); x.lineTo(w / 2, 60); x.lineTo(w / 2 + 50, 0); x.fill(); } };

// ---------------------------------------------------------------- DONA ANA (mãe do Guilherme, dia 6)
const blusaAmassada = (x, w, h) => { x.strokeStyle = 'rgba(180,140,30,.5)'; x.lineWidth = 5; for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo((i * 137) % w, (i * 61) % h); x.quadraticCurveTo((i * 137) % w + 30, (i * 61) % h + 20, (i * 137) % w + 10, (i * 61) % h + 60); x.stroke(); } gola('#E0B830', .92)(x, w, h); };
export const ANA = { pele: '#D8A47E', cabelo: 'cacheado', corCabelo: '#2A1A12', cilios: true, nariz: true, olheiras: true, camisa: '#F2CC40', manga: 'curta', calca: '#3A4A6A', meia: '#D8A47E', tenis: '#D8A47E', sola: '#5A3A2A', chinelo: '#5A3A2A', escala: .9, estampa: blusaAmassada };
/** Enfermeira do quarto. */
export const ENFERMEIRA = { pele: '#C88A62', cabelo: 'rabo', corCabelo: '#2A1A12', laco: '#3E7CC8', cilios: true, nariz: true, camisa: '#7AB0E0', manga: 'curta', calca: '#7AB0E0', meia: '#F4F1EA', tenis: '#F4F1EA', sola: '#C8D0D8', escala: .92, estampa: gola('#6AA0D4', .92) };
/** Alunos da escola. */
const uniforme = (x, w, h) => { gola('#2F4E86', .88)(x, w, h); x.fillStyle = '#2F4E86'; x.beginPath(); x.arc(w / 2 + 120, h * .4, 30, 0, 7); x.fill(); };
export const ALUNO = (i, extra = {}) => pessoa(i, { camisa: '#F6F4EE', calca: '#2F4E86', escala: .9, estampa: uniforme, ...extra });
export const PROFESSORA = { pele: '#E0B08C', cabelo: 'coque', corCabelo: '#5A3A22', cilios: true, nariz: true, oculos: true, camisa: '#8A5AA8', manga: 'longa', calca: '#2A2A33', saia: '#2A2A33', meia: '#2A2A33', tenis: '#2A2A33', sola: '#141418', escala: .93 };
