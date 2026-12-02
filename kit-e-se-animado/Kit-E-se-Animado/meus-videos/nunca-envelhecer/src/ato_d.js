// ATO D — o aprendizado, 2036 viral, a doutora Helena, o contrato, o laboratório, "bisavô vivo", o sebo destruído e a foto rasgada (falas 33 a 49).
import { T, THREE, cena, cam, ator, rosto, fala, sentar, naMao, soma, vivo, vivoS, parado, andar, correr, kv, clamp, lerp, easeIO, easeOut, smooth, BOLSO, bolso, VELHO, NOITE, cabeca, tremor, sacud, add3, mesaEscura } from './env_comum.js';
import { GUI, ELIAS, VO, VO82, TIAGO36, FILHA_TIAGO, HELENA, HOMEM60, pessoa } from './env_elenco.js';
import { sebo, estudio, fachadaEstudio, laboratorio, vazio, emis } from './env_lugares.js';
import { rua } from './lugares2.js';
import { quarto } from './lugares.js';
import { pFesta, boneco, fotoPapel, negativo, livro, tablet, contrato, caneta, bengala, gota, globo, dna, caixaDocs, carroPreto, celular2, tela, txt } from './env_pecas.js';
import { rb, bx, cyl, sph } from './motor/toon.js';

const ZB = -5.2, ZE = -5.62, ZG = -4.38;
const PI = Math.PI;
const GUI2D = { roupa: '#2E5A45', cicatriz: true, boca: 'ri' };
const MONO = "'IBM Plex Mono'";

// ------------------------------------------------------------------ peças deste ato
/** Sebo com Elias atrás do balcão e (opcional) o Guilherme na frente. */
function balcao(c, o = {}) { const S = sebo(c, o); const e = o.semElias ? null : ator(c, ELIAS, 0, ZE, 0); const g = o.semGui ? null : ator(c, GUI, o.gx ?? 0, o.gz ?? ZG, PI); const lv = livro('#6A2A2A'); c.add(lv); lv.visible = !!e; return { S, e, g, lv }; }
const lendo = (e, t, lv, aberto = 1, extra = {}) => { e.pose(soma(vivoS(t, 3, .3), { shR: [55, 14], elR: 85, shL: [-8, 16], elL: 30, headX: 22 }, extra)); naMao(lv, e, 'R', [0, -.03, .06], false); lv.rotation.set(-1.1, 0, PI / 2); lv.abre(aberto); };
/** Boca mexendo sem voz (ensinando, conversando). */
const papo = (t, f = 9, a = .45) => ({ open: Math.max(0, Math.sin(t * f) * Math.sin(t * 2.3 + 1)) * a, round: .2 });
/** Luz de dia entrando pela porta do sebo (atrás da folha da porta). */
const luzPorta = (c, cor = '#FFF0CC') => { const p = new THREE.Mesh(new THREE.PlaneGeometry(.92, 2.2), emis(cor, 1.3)); p.position.set(.9, 1.1, 6.18); p.rotation.y = PI; c.add(p); return p; };
/** Mesinha simples (tampo + 4 pés). */
function mesinha(c, x, z, w = 1.0, d = .6, h = .74, cor = '#6A4A34') { const g = new THREE.Group(); g.position.set(x, 0, z); c.add(g); g.add(rb(w, .05, d, cor, 0, h, 0, { r: .01, out: .006 })); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(cyl(.025, .025, h, '#3A2A1E', a * (w / 2 - .06), h / 2, b * (d / 2 - .06), { seg: 6 })); return g; }
/** Xícara de café. */
const xicara = (c, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); c.add(g); g.add(cyl(.04, .032, .07, '#F4F1EA', 0, .035, 0, { seg: 12, out: .003 })); g.add(cyl(.035, .035, .005, '#3A2014', 0, .066, 0, { seg: 12 })); g.add(cyl(.06, .06, .008, '#F4F1EA', 0, .004, 0, { seg: 14 })); return g; };
/** Bolo de aniversário com velinhas (chamas: .chamas). */
function bolo(c, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); c.add(g); g.add(cyl(.2, .2, .14, '#F4E6D0', 0, .07, 0, { seg: 20, out: .005 })); g.add(cyl(.205, .205, .03, '#E2607A', 0, .13, 0, { seg: 20 })); g.add(cyl(.26, .26, .015, '#F4F1EA', 0, .0, 0, { seg: 20 }));
  const ch = []; for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; g.add(cyl(.008, .008, .07, ['#4FAEE8', '#F2C230', '#E2443A'][i % 3], Math.cos(a) * .11, .18, Math.sin(a) * .11, { seg: 6 })); const f = new THREE.Mesh(new THREE.ConeGeometry(.012, .035, 8), emis('#FFC850', 1.8)); f.position.set(Math.cos(a) * .11, .235, Math.sin(a) * .11); g.add(f); ch.push(f); }
  const l = new THREE.PointLight('#FFB860', 1.5, 2, 1.5); l.position.y = .4; g.add(l); g.chamas = (t, on = 1) => { ch.forEach((f, i) => { f.visible = on > .5; f.scale.set(1, 1 + Math.sin(t * 20 + i) * .25 * on, 1); }); l.intensity = on * (1.4 + Math.sin(t * 17) * .3); }; return g; }

// ------------------------------------------------------------------ desenhos (telas, papéis)
/** Página do calendário de parede. */
function pCal(x, w, h, sem) { x.fillStyle = '#FAF6EC'; x.fillRect(0, 0, w, h); x.fillStyle = '#B8302A'; x.fillRect(0, 0, w, h * .22); txt(x, 'SEMANA', w / 2, h * .11, h * .08, '#FAF6EC', 900); txt(x, String(sem), w / 2, h * .48, h * .3, '#2A2A30', 900, 'center', 'Fraunces');
  x.fillStyle = '#C8C0B0'; for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) x.fillRect(w * (.08 + i * .125), h * (.72 + r * .1), w * .09, h * .06); }
/** Árvore de mentiras desenhada no caderno (k = progresso). */
function pMentiras(x, w, h, k) { x.fillStyle = '#F4EEDC'; x.fillRect(0, 0, w, h); x.strokeStyle = '#A8C0D8'; x.lineWidth = 2; for (let i = 1; i < 12; i++) { x.beginPath(); x.moveTo(0, i * h / 12); x.lineTo(w, i * h / 12); x.stroke(); }
  const N = [['NOME', 'JOÃO SOUZA', .5, .16], ['CIDADE', 'RECIFE', .2, .52], ['PROFISSÃO', 'RELOJOEIRO', .8, .52], ['NASCEU', '1990', .5, .86]];
  x.strokeStyle = '#1E2A6A'; x.lineWidth = 4; N.forEach(([a, b, cx, cy], i) => { const v = clamp(k * 4 - i); if (v <= 0) return; if (i) { x.beginPath(); x.moveTo(w * .5, h * .24); x.lineTo(w * .5 + (w * cx - w * .5) * v, h * .24 + (h * cy - h * .08 - h * .24) * v); x.stroke(); }
    x.globalAlpha = v; x.strokeRect(w * cx - w * .17, h * cy - h * .08, w * .34, h * .16); txt(x, a, w * cx, h * cy - h * .03, h * .045, '#5A6A8A', 700, 'center', MONO); txt(x, b, w * cx, h * cy + h * .035, h * .06, '#1E2A6A', 900, 'center', 'Caveat'); x.globalAlpha = 1; }); }
/** Retrato antigo do Elias; a borracha apaga o rosto (k 0..1). */
function pApaga(x, w, h, k) { x.fillStyle = '#E8DCC0'; x.fillRect(0, 0, w, h); x.fillStyle = '#C8B490'; x.fillRect(w * .08, h * .08, w * .84, h * .84); boneco(x, w / 2, h * .82, 1.5, { roupa: '#9AA0A8', suspensorio: true, boca: 'reta', cicatriz: true });
  x.save(); x.globalAlpha = k; x.fillStyle = '#E8DCC0'; x.beginPath(); x.ellipse(w / 2, h * .38, w * .28, h * .3, 0, 0, 7); x.fill(); x.restore();
  x.strokeStyle = 'rgba(200,180,150,.6)'; x.lineWidth = 6; for (let i = 0; i < k * 14; i++) { x.beginPath(); x.moveTo(w * (.3 + (i % 3) * .05), h * (.15 + i * .045)); x.lineTo(w * (.7 - (i % 2) * .05), h * (.17 + i * .045)); x.stroke(); } }
/** Post do Tiago: duas fotos lado a lado (2026 / 2036), legenda digitando, curtidas. */
const LEG = 'meu amigo não envelhece há 10 anos e ninguém me explica 😂';
function pPost(x, w, h, o = {}) { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); x.fillStyle = '#F27AA0'; x.beginPath(); x.arc(w * .1, h * .06, w * .05, 0, 7); x.fill(); txt(x, 'tiago.36', w * .18, h * .06, w * .05, '#1A1A20', 800, 'left');
  const ph = (px, ano, on) => { x.fillStyle = '#D8C8A8'; x.fillRect(px, h * .12, w * .48, h * .42); x.fillStyle = '#C8B48C'; for (let i = 0; i < 6; i++) x.fillRect(px + i * w * .08, h * .12, w * .035, h * .42); x.fillStyle = '#9A1A22'; x.fillRect(px + w * .3, h * .12, w * .18, h * .42);
    boneco(x, px + w * .22, h * .5, w / 420, GUI2D); if (on > 0) { x.save(); x.globalAlpha = on; x.fillStyle = '#FF8A2A'; x.fillRect(px + w * .02, h * .13, w * .17, h * .06); txt(x, ano, px + w * .105, h * .16, w * .045, '#FFFFFF', 900, 'center', MONO); x.restore(); } };
  ph(w * .01, '2026', o.a ?? 1); ph(w * .51, '2036', o.b ?? 1);
  if (o.marca != null) { x.strokeStyle = '#E2262E'; x.lineWidth = w * .012; const R = [[.38, .62, .09, .12], [.12, .2, .08, .06], [.22, .3, .07, .07]][o.marca]; for (const dx of [0, .5]) { x.beginPath(); x.ellipse(w * (R[0] + dx - .17 + .17), h * R[1] * 1.0, w * R[2], h * R[3], 0, 0, 7); x.stroke(); } }
  txt(x, '♥ ' + (o.likes || '12'), w * .04, h * .6, w * .045, '#E2262E', 900, 'left'); const n = Math.round((o.n ?? 1) * LEG.length); const s = LEG.slice(0, n);
  x.font = `600 ${Math.round(w * .042)}px Inter`; x.fillStyle = '#1A1A20'; x.textAlign = 'left'; const pal = s.split(' '); let ln = '', y = h * .67; for (const p of pal) { if (x.measureText(ln + p).width > w * .9) { x.fillText(ln, w * .04, y); ln = ''; y += h * .045; } ln += p + ' '; } x.fillText(ln + (o.cursor ? '|' : ''), w * .04, y);
  (o.coment || []).forEach((cm, i) => { x.fillStyle = '#F0F0F4'; x.fillRect(w * .04, h * (.8 + i * .055), w * .92, h * .045); txt(x, cm, w * .07, h * (.822 + i * .055), w * .036, '#2A2A30', 700, 'left'); }); }
/** Notificações empilhando no celular. */
function pNotif(x, w, h, n) { x.fillStyle = '#101018'; x.fillRect(0, 0, w, h); txt(x, '9:41', w / 2, h * .05, w * .06, '#FFFFFF', 700); for (let i = 0; i < Math.min(n, 9); i++) { const y = h * (.1 + i * .095); x.fillStyle = 'rgba(255,255,255,.92)'; x.fillRect(w * .05, y, w * .9, h * .08); x.fillStyle = '#F27AA0'; x.fillRect(w * .08, y + h * .015, w * .1, h * .05);
  txt(x, ['nova curtida', '+1.000 curtidas', 'comentou: É FILTRO', 'comentou: VAMPIRO', '+50 mil seguidores', 'comentou: ME PASSA O CREME', 'compartilhou', 'comentou: ALGUÉM INVESTIGA', '+1 milhão'][(n - 1 - i + 90) % 9], w * .22, y + h * .04, w * .045, '#1A1A20', 700, 'left'); } }
/** TV de jornal "VIRALIZOU". */
function pTV(x, w, h, t) { x.fillStyle = '#1E2A4A'; x.fillRect(0, 0, w, h); x.save(); x.translate(w * .15, h * .05); x.scale(.7, .7); pPost(x, w, h * 1.1, { n: 1 }); x.restore(); x.fillStyle = '#D8262E'; x.fillRect(0, h * .78, w, h * .14); txt(x, 'VIRALIZOU: "O RAPAZ QUE NÃO ENVELHECE"', w * .03, h * .85, h * .07, '#FFFFFF', 900, 'left'); x.fillStyle = '#F2C230'; x.fillRect(0, h * .92, w, h * .08); }
/** Tubarão-da-Groenlândia nadando (tablet). */
function pTubarao(x, w, h, t) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0E3A5A'); g.addColorStop(1, '#041420'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(180,220,255,.25)'; for (let i = 0; i < 30; i++) x.fillRect((i * 97 + t * 20) % w, (i * 53) % h, 3, 3);
  const cx = w * (.75 - ((t * .06) % .6)), cy = h * .5 + Math.sin(t * 1.2) * 8; x.fillStyle = '#5A6A72'; x.beginPath(); x.ellipse(cx, cy, w * .22, h * .1, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(cx + w * .2, cy); x.lineTo(cx + w * .32, cy - h * .12 + Math.sin(t * 3) * 6); x.lineTo(cx + w * .3, cy + h * .1); x.fill();
  x.beginPath(); x.moveTo(cx - w * .02, cy - h * .08); x.lineTo(cx + w * .04, cy - h * .2); x.lineTo(cx + w * .08, cy - h * .08); x.fill(); x.fillStyle = '#0A0A10'; x.beginPath(); x.arc(cx - w * .16, cy - h * .02, 4, 0, 7); x.fill();
  txt(x, 'TUBARÃO-DA-GROENLÂNDIA', w / 2, h * .14, h * .07, '#BEE0F6', 800, 'center', MONO); txt(x, '400 ANOS', w / 2, h * .86, h * .14, '#FFFFFF', 900); }
/** Rosto do Guilherme com ∞. */
function pInf(x, w, h, k) { x.fillStyle = '#0E1A2A'; x.fillRect(0, 0, w, h); boneco(x, w * .3, h * .55, h / 300, GUI2D); txt(x, 'GUILHERME', w * .7, h * .2, h * .08, '#BEE0F6', 800, 'center', MONO); x.save(); x.globalAlpha = k; txt(x, '∞', w * .7, h * .55, h * .5, '#F2C230', 900); x.restore(); }
/** Fichas de hospital passando (achou: para e uma fica vermelha). */
function pFichas(x, w, h, t, o = {}) { x.fillStyle = '#06121A'; x.fillRect(0, 0, w, h); const off = o.achou ? 0 : (t * 900) % 120; const R = (i) => (Math.sin(i * 91.7) * 43758.5) % 1;
  for (let r = -1; r < 6; r++) for (let c2 = 0; c2 < 6; c2++) { const i = r * 6 + c2 + Math.floor(t * 7.5) * (o.achou ? 0 : 6); const X = 20 + c2 * 166, Y = 40 + r * 120 - off; x.globalAlpha = o.achou ? .25 : .9; x.fillStyle = '#12324A'; x.fillRect(X, Y, 150, 104); x.fillStyle = '#3A6A8A'; x.fillRect(X + 8, Y + 10, 40, 50);
    x.fillStyle = '#7AB8D8'; x.beginPath(); x.arc(X + 28, Y + 30, 12, 0, 7); x.fill(); for (let l = 0; l < 4; l++) { x.fillStyle = '#5A8AA8'; x.fillRect(X + 56, Y + 14 + l * 14, 40 + Math.abs(R(i + l)) * 50, 6); } txt(x, '#' + (100000 + Math.abs(Math.round(R(i) * 89999))), X + 75, Y + 88, 14, '#9AD0F0', 700, 'center', MONO); }
  x.globalAlpha = 1; x.fillStyle = '#0A1A28'; x.fillRect(0, 0, w, 34); const p = o.pct ?? 0; txt(x, o.achou ? 'COMPATIBILIDADE ENCONTRADA' : `BUSCANDO COMPATIBILIDADE... ${Math.round(p)}%`, 20, 17, 18, o.achou ? '#FF5A5A' : '#3EF08A', 800, 'left', MONO); x.fillStyle = '#3EF08A'; x.fillRect(w * .55, 12, w * .42 * p / 100, 10); x.strokeStyle = '#3EF08A'; x.strokeRect(w * .55, 12, w * .42, 10);
  if (o.achou) { const bl = o.pisca ? (Math.sin(t * 14) > 0 ? 1 : .55) : 1; x.fillStyle = `rgba(200,30,40,${bl})`; x.fillRect(w * .3, h * .22, w * .4, h * .62); x.fillStyle = '#FFE0E0'; x.fillRect(w * .33, h * .28, w * .12, h * .3); x.fillStyle = '#8A1A20'; x.beginPath(); x.arc(w * .39, h * .38, 26, 0, 7); x.fill();
    for (let l = 0; l < 5; l++) { x.fillStyle = '#FFD0D0'; x.fillRect(w * .47, h * (.3 + l * .055), w * .19 - l * 12, 8); } txt(x, 'SEM IDENTIFICAÇÃO', w / 2, h * .7, 22, '#FFFFFF', 900, 'center', MONO); txt(x, '2008', w / 2, h * .77, 22, '#FFFFFF', 900, 'center', MONO); } }
/** Ficha grande do menino de 2008 (linhas aparecendo, carimbo EVADIU-SE). */
function pFicha(x, w, h, t, n, carimbo = 0) { x.fillStyle = '#F4F0E8'; x.fillRect(0, 0, w, h); x.fillStyle = '#B8302A'; x.fillRect(0, 0, w, h * .12); txt(x, 'HOSPITAL MUNICIPAL — FICHA DE ATENDIMENTO', w / 2, h * .06, h * .045, '#FFFFFF', 900, 'center', MONO);
  x.fillStyle = '#C8BCA8'; x.fillRect(w * .05, h * .18, w * .3, h * .52); x.save(); x.filter = 'blur(5px)'; boneco(x, w * .2, h * .66, h / 340, { roupa: '#9AA0A8', boca: 'reta', cicatriz: false }); x.restore();
  const gl = .6 + .4 * Math.sin(t * 6); x.save(); x.translate(w * .228, h * .3); x.rotate(-.5); x.fillStyle = '#D8262E'; x.fillRect(-2, -14, 5, 28); x.globalAlpha = gl; const rg = x.createRadialGradient(0, 0, 2, 0, 0, 40); rg.addColorStop(0, 'rgba(255,240,180,1)'); rg.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = rg; x.fillRect(-40, -40, 80, 80); x.restore();
  const L = ['PACIENTE: SEM IDENTIFICAÇÃO', 'ANO: 2008', 'IDADE APARENTE: 17', 'QUEIMADURA NO BRAÇO', 'INCÊNDIO — CENTRO', 'DOCUMENTO: NENHUM']; L.forEach((s, i) => { if (i < n) txt(x, s, w * .4, h * (.22 + i * .085), h * .045, i === 3 ? '#B8302A' : '#2A2A30', 800, 'left', MONO); });
  if (carimbo > 0) { const s = 1 + (1 - carimbo) * 1.4; x.save(); x.translate(w * .62, h * .84); x.rotate(-.12); x.scale(s, s); x.globalAlpha = Math.min(1, carimbo * 1.5); x.strokeStyle = '#D8262E'; x.lineWidth = 8; x.strokeRect(-w * .2, -h * .07, w * .4, h * .14); txt(x, 'EVADIU-SE', 0, 4, h * .09, '#D8262E', 900); x.restore(); } }
/** Telão com a fita de DNA (logo do laboratório). */
function pTelao(x, w, h, t) { x.fillStyle = '#081420'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const y = h * .1 + i * h * .02, a = i * .4 + t * 1.5; const ax = w * .3 + Math.cos(a) * 60, bx2 = w * .3 - Math.cos(a) * 60; x.strokeStyle = 'rgba(200,230,255,.4)'; x.beginPath(); x.moveTo(ax, y); x.lineTo(bx2, y); x.stroke(); x.fillStyle = '#4FD8FF'; x.beginPath(); x.arc(ax, y, 5, 0, 7); x.fill(); x.fillStyle = '#FF6AA8'; x.beginPath(); x.arc(bx2, y, 5, 0, 7); x.fill(); }
  txt(x, 'LABORATÓRIO VIANA', w * .66, h * .42, h * .09, '#FFFFFF', 900); txt(x, 'PESQUISA DE LONGEVIDADE', w * .66, h * .55, h * .05, '#7AC8F0', 700, 'center', MONO); }
/** Árvore genealógica (k = progresso; bisavo = mostra o topo). */
function pArvore(x, w, h, k, bisavo = 0, t = 0) { x.fillStyle = '#081420'; x.fillRect(0, 0, w, h); const N = [['GUILHERME', .5, .85], ['MÃE', .5, .62], ['AVÓ LOURDES', .5, .39], ['BISAVÔ: VIVO', .5, .14]];
  x.lineWidth = 5; N.forEach(([s, cx, cy], i) => { const v = clamp(k * 4 - i); if (v <= 0) return; if (i) { x.strokeStyle = i === 3 ? '#F2C230' : '#7AC8F0'; x.beginPath(); x.moveTo(w * cx, h * N[i - 1][2] - h * .06); x.lineTo(w * cx, h * N[i - 1][2] - h * .06 - (h * N[i - 1][2] - h * cy - h * .14) * v); x.stroke(); }
    x.globalAlpha = v; x.fillStyle = i === 3 ? '#3A2A0A' : '#12324A'; x.fillRect(w * cx - w * .2, h * cy - h * .07, w * .4, h * .14); x.strokeStyle = i === 3 ? '#F2C230' : '#3E8AB8'; x.strokeRect(w * cx - w * .2, h * cy - h * .07, w * .4, h * .14);
    if (i === 3) { x.save(); x.filter = 'blur(6px)'; x.fillStyle = '#E8B898'; x.beginPath(); x.arc(w * cx - w * .14, h * cy, h * .05, 0, 7); x.fill(); x.restore(); x.globalAlpha = v * (bisavo ? (.75 + .25 * Math.sin(t * 8)) : 1); }
    txt(x, s, w * cx + (i === 3 ? w * .03 : 0), h * cy + 2, h * .055, i === 3 ? '#F2C230' : '#FFFFFF', 900, 'center', MONO); x.globalAlpha = 1; }); }
/** Conta do hospital com valor enorme circulado. */
function pConta(x, w, h) { x.fillStyle = '#FDFDFB'; x.fillRect(0, 0, w, h); txt(x, 'ORÇAMENTO — CARDIOLOGIA', w / 2, h * .08, h * .05, '#2A4A7A', 900); for (let i = 0; i < 8; i++) { x.fillStyle = '#B8BCC4'; x.fillRect(w * .08, h * (.18 + i * .06), w * (.5 + (i % 3) * .1), h * .02); }
  txt(x, 'TOTAL', w * .1, h * .75, h * .05, '#2A2A30', 900, 'left'); txt(x, 'R$ 1.280.000,00', w * .62, h * .75, h * .075, '#1A1A20', 900); x.strokeStyle = '#D8262E'; x.lineWidth = 6; x.beginPath(); x.ellipse(w * .62, h * .75, w * .36, h * .07, -.04, 0, 7); x.stroke(); txt(x, 'Paciente: Lourdes — 82 anos', w * .08, h * .9, h * .035, '#5A5A64', 700, 'left'); }
/** Contrato com assinatura (k 0..1). */
function pContrato(x, w, h, k) { x.fillStyle = '#FAF8F2'; x.fillRect(0, 0, w, h); txt(x, 'CONTRATO', w / 2, 26, 20, '#1A1A20', 900); for (let i = 0; i < 16; i++) { x.fillStyle = '#9A9AA4'; x.fillRect(22, 52 + i * 12, w - 44 - (i % 3) * 30, 4); } x.fillStyle = '#1A1A20'; x.fillRect(30, h - 40, 140, 2); txt(x, 'LABORATÓRIO VIANA', w / 2, h - 16, 11, '#5A5A64', 700);
  if (k > 0) { x.strokeStyle = '#1A2A6A'; x.lineWidth = 2.4; x.beginPath(); const N = Math.floor(k * 60); for (let i = 0; i <= N; i++) { const u = i / 60; const X = 36 + u * 125, Y = h - 50 + Math.sin(u * 26) * 7 * (1 - u * .4) - (u < .15 ? (.15 - u) * 60 : 0); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); } }
/** Placa de madeira REGRA 3 que racha (k). */
function pRegra(x, w, h, k) { x.fillStyle = '#8A5A34'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6A4224'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, h * (.1 + i * .1)); x.bezierCurveTo(w * .3, h * (.08 + i * .1), w * .6, h * (.14 + i * .1), w, h * (.1 + i * .1)); x.stroke(); }
  txt(x, 'REGRA 3', w / 2, h * .32, h * .2, '#3A2010', 900, 'center', 'Fraunces'); txt(x, 'NUNCA AME NINGUÉM', w / 2, h * .68, h * .14, '#3A2010', 900, 'center', 'Fraunces');
  if (k > 0) { x.strokeStyle = '#140A04'; x.lineWidth = 7; x.beginPath(); const P = [[.47, 0], [.52, .15], [.45, .3], [.55, .48], [.48, .62], [.54, .8], [.5, 1]]; const n = k * (P.length - 1); x.moveTo(w * P[0][0], 0); for (let i = 1; i <= Math.ceil(n); i++) { const a = P[i - 1], b = P[i], u = Math.min(1, n - i + 1); x.lineTo(w * (a[0] + (b[0] - a[0]) * u), h * (a[1] + (b[1] - a[1]) * u)); } x.stroke(); } }

// ------------------------------------------------------------------ a foto rasgada
const CORTE = .6; // onde a foto rasgou (fração da largura)
const rasgo = (y) => CORTE + Math.sin(y * 31) * .012 + Math.sin(y * 73) * .007;
let _festa = null; const festaCv = () => { if (!_festa) { _festa = document.createElement('canvas'); _festa.width = 1024; _festa.height = 700; pFesta(_festa.getContext('2d'), 1024, 700); } return _festa; };
/** Metade da foto de 1958 ('esq' = mulher com a bebê; 'dir' = menino no poste). verso(k) escreve "Lourdes, 1958 — me perdoa". */
function metade(lado, W = .32, H = .22) { const fr = lado === 'esq' ? CORTE : 1 - CORTE; const w = W * fr; const f = fotoPapel(w, H, 512); f.frente.material.transparent = true; f.frente.material.alphaTest = .5; f.frente.material.side = THREE.FrontSide;
  f.paint('m', (x, cw, ch) => { const src = festaCv(); x.clearRect(0, 0, cw, ch); x.save(); x.beginPath(); const N = 40; if (lado === 'esq') { x.moveTo(0, 0); for (let i = 0; i <= N; i++) x.lineTo(cw * rasgo(i / N) / CORTE, ch * i / N); x.lineTo(0, ch); } else { x.moveTo(cw, 0); for (let i = 0; i <= N; i++) x.lineTo(cw * (rasgo(i / N) - CORTE) / (1 - CORTE), ch * i / N); x.lineTo(cw, ch); } x.closePath(); x.clip();
    const sx = lado === 'esq' ? 0 : src.width * CORTE; x.drawImage(src, sx, 0, src.width * fr, src.height, 0, 0, cw, ch); x.strokeStyle = '#F4EEDC'; x.lineWidth = cw * .04 / fr; x.strokeRect(0, 0, cw, ch); x.restore(); });
  f.children[1].material.transparent = true; f.children[1].material.alphaTest = .5;
  f.escreve = (k) => f.verso('v' + Math.round(k * 200), (x, cw, ch) => { x.clearRect(0, 0, cw, ch); x.save(); x.beginPath(); const N = 40; x.moveTo(0, 0); for (let i = 0; i <= N; i++) x.lineTo(cw * (1 - (rasgo(i / N) - CORTE) / (1 - CORTE)), ch * i / N); x.lineTo(0, ch); x.closePath(); x.clip(); x.fillStyle = '#EDE4D0'; x.fillRect(0, 0, cw, ch);
    const L = [['Lourdes,', .3], ['1958', .52], ['me perdoa', .76]]; x.font = `400 ${Math.round(ch * .17)}px Caveat`; x.fillStyle = '#2A3A7A'; x.textAlign = 'left'; x.textBaseline = 'middle'; let tot = 0; L.forEach(([s]) => tot += s.length); let feito = k * tot;
    L.forEach(([s, y], i) => { const n = Math.max(0, Math.min(s.length, Math.floor(feito))); feito -= s.length; if (!n) return; x.save(); x.translate(cw * .1, ch * y); x.rotate(-.06); for (let j = 0; j < n; j++) { x.fillText(s[j], 0, Math.sin(j * 2.7 + i) * 2.5); x.translate(x.measureText(s[j]).width, 0); } x.restore(); }); x.restore(); });
  f.escreve(0); return f; }
/** Mesa escura com as duas metades lado a lado (gap = distância entre elas). */
function metades(c, cor = '#3A2A1E') { mesaEscura(c, cor, '#FFF0D8'); const E = metade('esq'), D = metade('dir'); for (const m of [E, D]) { m.rotation.x = -PI / 2; c.add(m); }
  const pos = (gap) => { E.position.set(-.32 * CORTE / 2 - gap / 2, .002, 0); D.position.set(.32 * (1 - CORTE) / 2 + gap / 2, .002, 0); };
  pos(.04); return { E, D, pos }; }

export const ATO_D = [
  // ================================================================= 33 — o aprendizado
  // D1 — "E ele não falou mais nada sobre isso": Elias volta a ler; Gui vai embora pelo corredor.
  cena(T(33, 0), T(33, 13), { fov: 38 }, (c) => { const { S, e, g, lv } = balcao(c); luzPorta(c);
    return (t, k, cm) => { S.poeira(t); lendo(e, t, lv); rosto(e, null, t, 'tedio', { look: [0, -.7] }); const a = smooth(clamp((k - .15) * 1.4)); g.place(lerp(0, .2, a), lerp(ZG, 2.2, a), 0, a > .02 ? 0 : PI); g.pose(a > .02 && a < .99 ? soma(andar(t, { f: 1.5 }), BOLSO) : bolso(t, 2)); rosto(g, null, t, 'preocupado');
      cam(cm, [[0, [.45, 1.18, -6.0]], [1, [.4, 1.2, -5.95]]], [[0, [0, 1.1, -4]], [1, [.1, 1.1, 1.5]]], k, 0, .15); return { focus: lerp(1.8, 6, a), range: 2.5 }; }; }),
  // D2 — "o Guilherme voltou no sebo toda semana": a porta abre de novo e de novo, o sino toca, a luz muda.
  cena(T(33, 13), T(33, 18), { fov: 40 }, (c) => { const S = sebo(c); const lp = luzPorta(c); const g = ator(c, GUI, .9, 6.6, PI);
    return (t, k, cm) => { const i = Math.floor(k * 3), f = (k * 3) % 1; const ab = smooth(clamp(f * 6)) * (1 - smooth(clamp((f - .8) * 5))); S.pf.rotation.y = ab * 1.25; S.sino.rotation.z = Math.sin(t * 15) * .5 * ab; g.place(1.05, lerp(7.0, 4.6, smooth(f)), 0, PI); g.pose(soma(andar(t, { f: 1.5 }), { shR: [40 * ab, 10], elR: 20 })); rosto(g, null, t, ['neutro', 'feliz', 'neutro'][i]);
      lp.material.emissive.set(['#FFF0CC', '#FFD8A0', '#E8F0FF'][i]); cam(cm, [[0, [.1, 1.45, 2.9]], [1, [.15, 1.4, 3.2]]], [.9, 1.3, 5.6], f, 0, .1); return { exposure: [1, .95, 1.05][i], flash: f < .06 ? .35 : 0 }; }; }),
  // D3 — calendário de parede virando as semanas.
  cena(T(33, 18), T(33, 20), { fov: 30 }, (c) => { const S = sebo(c); const cal = tela(.3, .42, 384, false); cal.position.set(-.55, 1.85, -6.17); c.add(cal); const piv = new THREE.Group(); piv.position.set(-.55, 2.06, -6.15); c.add(piv); const pg = tela(.3, .42, 384, false); pg.position.y = -.21; piv.add(pg); pg.material.side = THREE.DoubleSide;
    return (t, k, cm) => { const n = Math.floor(k * 10), f = (k * 10) % 1; const sem = [1, 3, 6, 10, 15, 20, 28, 36, 44, 52, 52][n]; const prox = [1, 3, 6, 10, 15, 20, 28, 36, 44, 52, 52][Math.min(10, n + 1)]; pg.paint('p' + sem, (x, w, h) => pCal(x, w, h, sem)); cal.paint('c' + prox, (x, w, h) => pCal(x, w, h, prox)); piv.rotation.x = smooth(f) * 2.6;
      cam(cm, [[0, [-.4, 1.82, -5.2]], [1, [-.45, 1.85, -5.45]]], [-.55, 1.85, -6.17], k, 0, .1); return { focus: .8, range: .8 }; }; }),
  // D4 — "e o Elias, que não conversava com ninguém há sessenta anos": café no balcão, Elias falando, quase sorrindo.
  cena(T(33, 20), T(33, 31), { fov: 32 }, (c) => { const { S, e, g, lv } = balcao(c, { gz: ZG - .05 }); lv.visible = false; const x1 = xicara(c, -.18, .76, ZB - .12), x2 = xicara(c, .16, .76, ZB + .16);
    return (t, k, cm) => { S.poeira(t); const sr = smooth(clamp((k - .55) * 3)); e.pose(soma(vivoS(t, 3, .4), { shL: [35, 8], elL: 70, shR: [40, 12], elR: 60 + Math.sin(t * 2) * 15, headX: 4 })); rosto(e, null, t, sr > .5 ? 'feliz' : 'neutro', { mouth: papo(t), look: [0, .1] });
      g.pose(soma(vivoS(t, 2, .3), { shR: [40, 10], elR: 70, lean: 6 })); rosto(g, null, t, 'feliz', { look: [0, .1] }); naMao(x2, g, 'R', [0, -.04, .02], false); x2.rotation.set(0, 0, 0);
      cam(cm, [[0, [-1.6, 1.55, -4.2]], [1, [-1.3, 1.5, -4.5]]], [[0, [0, 1.0, -5.0]], [1, [0, 1.05, -5.3]]], k, 0, .2); return { focus: lerp(1.9, 1.5, k), range: 1.4 }; }; }),
  // D5 — "foi ensinando tudo, como trocar de documento": caixa com 14 documentos, todos com o mesmo rosto.
  cena(T(33, 31), T(33, 38), { fov: 30 }, (c) => { const S = sebo(c); const cx = caixaDocs(); cx.position.set(0, .76, ZB); c.add(cx); const docs = cx.children.slice(1);
    return (t, k, cm) => { docs.forEach((d, i) => { const a = smooth(clamp(k * 3 - i * .2)); if (!d.userData.y0) d.userData.y0 = d.position.y; d.position.y = d.userData.y0 + (i === 4 ? a * .08 : 0); }); cam(cm, [[0, [.1, 1.4, ZB + .55]], [1, [.02, 1.15, ZB + .28]]], [0, .8, ZB], k, 0, .1); return { focus: .5, range: .5 }; }; }),
  // D6 — "como inventar uma história": a árvore de mentiras desenhada no caderno.
  cena(T(33, 38), T(33, 42), { fov: 28 }, (c) => { mesaEscura(c, '#5A3A26'); const cad = tela(.42, .3, 768, false); cad.rotation.x = -PI / 2; cad.position.y = .002; c.add(cad); const cn = caneta(); c.add(cn);
    return (t, k, cm) => { cad.paint('m' + Math.round(k * 60), (x, w, h) => pMentiras(x, w, h, k * 1.15)); const ph = (k * 4.6) % 1; cn.position.set(Math.sin(t * 5) * .08 + (ph - .5) * .1, .06, -.05 + k * .1); cn.rotation.set(.5, 0, -.4);
      cam(cm, [[0, [0, .55, .25]], [1, [0, .46, .2]]], [0, 0, 0], k, 0, .1); return { focus: .5, range: .4 }; }; }),
  // D7 — "como sumir sem deixar rastro": a borracha apaga o rosto do Elias da foto.
  cena(T(33, 42), T(34, 0), { fov: 26 }, (c) => { mesaEscura(c, '#4A3020'); const f = tela(.2, .26, 512, false); f.rotation.x = -PI / 2; f.position.y = .002; c.add(f); const bor = new THREE.Group(); bor.add(rb(.06, .02, .03, '#F27AA0', 0, .01, 0, { r: .005, out: .003 })); bor.add(bx(.03, .021, .031, '#4FAEE8', .02, .01, 0)); c.add(bor);
    return (t, k, cm) => { const a = smooth(clamp(k * 1.15)); f.paint('a' + Math.round(a * 40), (x, w, h) => pApaga(x, w, h, a)); bor.position.set(Math.sin(t * 18) * .035, .004, -.02 + Math.sin(t * 3) * .01); bor.rotation.y = .3; bor.visible = k < .9;
      cam(cm, [[0, [0, .42, .16]], [1, [0, .32, .1]]], [0, 0, -.01], k, 0, .1); return { focus: .35, range: .3, sat: 1 - a * .4 }; }; }),

  // ================================================================= 34 — Elias: "O pior não é ver todo mundo envelhecer..."
  // D8 — Elias na porta de vidro, falando, olhando pra fora.
  cena(T(34, 0), T(34, 8), { fov: 32 }, (c) => { const S = sebo(c); luzPorta(c, '#FFE8C0'); const e = ator(c, ELIAS, .55, 4.65, .15);
    return (t, k, cm) => { S.poeira(t); fala(e, 'elias', t, 'triste', BOLSO, .7, { look: [.2, 0] }); cam(cm, [[0, [-.1, 1.3, 6.1]], [1, [0, 1.28, 6.05]]], cabeca(e, .05), k, 0, .2); return { focus: 1.0, range: .7, tint: '#FFE8D0' }; }; }),
  // D9 — "é quando eles começam a perceber": uma senhora passa na calçada, para e encara a vitrine.
  cena(T(34, 8), T(34, 13), { fov: 34 }, (c) => { const R = rua(c, { hora: 'dia', tipo: 'lojas' }); const v = ator(c, pessoa(44, { cabelo: 'coque', corCabelo: '#E8E6E2', rugas: true, oculos: true, camisa: '#8A6A9A', saia: '#4A3A4A', calca: '#4A3A4A', escala: .86 }), 5.4, -4, 0, .16);
    const vid = new THREE.Mesh(new THREE.PlaneGeometry(3, 2), new THREE.MeshBasicMaterial({ color: '#CFE6F4', transparent: true, opacity: .12, depthWrite: false })); c.add(vid);
    return (t, k, cm) => { const a = smooth(clamp(k * 1.7)); const para = k > .6; v.place(5.4, lerp(-4, -.2, a), .16, para ? PI / 2 : 0); v.pose(para ? soma(vivo(t, 4, .5), { headX: 4 }) : andar(t, { f: 1.2, amp: .6 })); rosto(v, null, t, para ? 'bravo' : 'neutro', { look: para ? [0, 0] : [.5, 0], brow: para ? -1 : 0 });
      cam(cm, [6.75, 1.35, .3], [lerp(5.4, 5.3, k), 1.2, lerp(-2.5, -.2, a)], 0, 0, .15); vid.position.set(6.6, 1.35, .3); vid.lookAt(0, 1.35, .3); return { focus: 1.4, range: 1, tint: '#E8F0FF', vig: .5 }; }; }),
  // D10 — "que você não": Elias vira o rosto.
  cena(T(34, 13), T(35, 0), { fov: 30 }, (c) => { const S = sebo(c); luzPorta(c, '#FFE8C0'); const e = ator(c, ELIAS, .55, 4.65, .15);
    return (t, k, cm) => { const a = smooth(clamp(k * 2)); fala(e, 'elias', t, 'triste', soma(BOLSO, { headY: -a * 55, headX: a * 14 }), .5, { look: [-.4 * a, -.3 * a] }); cam(cm, [[0, [0, 1.28, 6.08]], [1, [.05, 1.26, 6.0]]], cabeca(e, .05), k, 0, .15); return { focus: .95, range: .6, exposure: 1 - a * .15 }; }; }),

  // ================================================================= 35 — "Só que o Guilherme tinha um problema..."
  // D11 — Gui andando na calçada, de tarde, sozinho.
  cena(T(35, 0), T(35, 12), { fov: 36 }, (c) => { const R = rua(c, { hora: 'tarde', tipo: 'lojas' }); const g = ator(c, GUI, 5.3, -6, 0, .16);
    return (t, k, cm) => { const z = lerp(-8, -2, k); g.place(5.3, z, .16, 0); g.pose(soma(andar(t, { f: 1.4 }), BOLSO)); rosto(g, null, t, 'preocupado', { look: [0, -.2] }); cam(cm, [lerp(4.3, 4.6, k), 1.45, z + 3.2], [5.3, 1.25, z], 0, 0, .25); return { focus: 3.2, range: 2 }; }; }),
  // D12 — "ele não queria sumir": Gui balança a cabeça, decidido.
  cena(T(35, 12), T(35, 16), { fov: 28 }, (c) => { const R = rua(c, { hora: 'tarde', tipo: 'lojas' }); const g = ator(c, GUI, 5.3, -1, 0, .16);
    return (t, k, cm) => { g.pose(soma(bolso(t, 2), { headY: Math.sin(t * 7) * 18 * (1 - k) })); rosto(g, null, t, 'bravo', { brow: .5 }); cam(cm, [[0, [5.0, 1.42, 1.0]], [1, [5.05, 1.4, .6]]], cabeca(g, .14), k, 0, .2); return { focus: 1.4, range: 1 }; }; }),
  // D13 — "ele tinha a avó": a Vó rindo no estúdio (flash quente).
  cena(T(35, 16), T(35, 20), { fov: 30 }, (c) => { const E = estudio(c); const v = ator(c, VO, .7, -.7, -.3);
    return (t, k, cm) => { v.pose(soma(vivoS(t, 5, .7), { shR: [70, 20], elR: 110, headX: -6 + Math.sin(t * 9) * 4, lean: -3 })); rosto(v, null, t, 'feliz', { mouth: { open: .5 + Math.sin(t * 11) * .2, smile: 1 } }); cam(cm, [[0, [.3, 1.3, .6]], [1, [.35, 1.27, .35]]], cabeca(v, .08), k, 0, .2); return { exposure: 1.1, bloom: .5, flash: k < .1 ? .5 : 0, tint: '#FFE4C0' }; }; }),
  // D14 — "tinha o Tiago": o Tiago e a filha dele nos ombros do Guilherme.
  cena(T(35, 20), T(35, 23), { fov: 36 }, (c) => { const E = estudio(c); const g = ator(c, GUI, .5, -.9, -.15); const ti = ator(c, TIAGO36, -.3, -.75, .35); const fi = ator(c, FILHA_TIAGO, .5, -.9, -.15);
    return (t, k, cm) => { g.pose(soma(vivoS(t, 2, .5), { shR: [70, 10], elR: 40, shL: [30, 30], elL: 30 })); rosto(g, null, t, 'feliz', { look: [0, .5] });
      g.root.updateMatrixWorld(true); const hp = g.headG.getWorldPosition(new THREE.Vector3()); fi.place(hp.x + .28, hp.z + .1, 0, -.4); fi.pose(soma(vivo(t, 6, .8), { shL: [150, 30], elL: 20, shR: [150, 30], elR: 20, bob: Math.abs(Math.sin(t * 7)) * .06 })); rosto(fi, null, t, 'feliz', { mouth: { open: .5, smile: 1 } });
      ti.pose(soma(vivoS(t, 4, .6), { shR: [90, 20], elR: 70, lean: -4 })); rosto(ti, null, t, 'feliz', { mouth: { open: .4 + Math.sin(t * 10) * .2, smile: 1 } }); cam(cm, [[0, [.6, 1.3, 1.6]], [1, [.55, 1.28, 1.3]]], [.25, 1.0, -.85], k, 0, .2); return { exposure: 1.1, bloom: .5, flash: k < .12 ? .45 : 0, tint: '#FFE4C0' }; }; }),
  // D15 — "tinha uma vida": aniversário, todos em volta do bolo.
  cena(T(35, 23), T(35, 26), { fov: 34 }, (c) => { const E = estudio(c); mesinha(c, 0, -.3, .9, .6); const b = bolo(c, 0, .77, -.3); const v = ator(c, VO, -.75, -.4, PI / 2 - .2), g = ator(c, GUI, 0, .2, PI), ti = ator(c, TIAGO36, .78, -.35, -PI / 2 + .2), fi = ator(c, FILHA_TIAGO, .45, .15, PI - .4);
    return (t, k, cm) => { b.chamas(t); for (const [p, s] of [[v, 5], [g, 2], [ti, 4], [fi, 6]]) { p.pose(soma(vivoS(t, s, .6), { shL: [60 + Math.sin(t * 8 + s) * 30, 20], elL: 60, shR: [60 + Math.sin(t * 8 + s + 1) * 30, 20], elR: 60 })); rosto(p, null, t, 'feliz', { mouth: { open: .4 + Math.sin(t * 9 + s) * .3, smile: 1 } }); }
      cam(cm, [[0, [1.2, 1.5, -2.0]], [1, [.9, 1.4, -1.7]]], [0, 1.0, -.1], k, 0, .2); return { exposure: 1.05, bloom: .6, flash: k < .12 ? .45 : 0, tint: '#FFE0B8' }; }; }),
  // D16 — "e em dois mil e trinta e seis, essa vida" → "explodiu": velinhas, tudo estoura em branco.
  cena(T(35, 26), T(36, 0), { fov: 30 }, (c) => { const E = estudio(c); mesinha(c, 0, -.3, .9, .6); const b = bolo(c, 0, .77, -.3); const g = ator(c, GUI, 0, .2, PI);
    return (t, k, cm) => { const ex = T(35, 36); const br = smooth(clamp((t - ex + .05) / .25)); b.chamas(t, t < ex - .4 ? 1 : 0); g.pose(soma(vivoS(t, 2, .4), { lean: 12, headX: 10 })); rosto(g, null, t, 'feliz', { mouth: t > ex - 1.1 && t < ex - .4 ? { open: .3, round: 1 } : { open: 0, smile: 1 } });
      const sh = sacud(t, ex, .06); cam(cm, add3(kv(t, [[T(35, 26), [1.0, 1.25, -1.1]], [ex, [.7, 1.15, -.85]]]), sh), [0, 1.0, -.05], 0, 0, .1); return { focus: .7, range: .6, tint: '#FFE0B8', exposure: 1 + br * 3.5, flash: br * .9, bloom: .5 + br }; }; }),

  // ================================================================= 36 — 2036 viral
  // D17 — "O Tiago, de brincadeira, postou duas fotos lado a lado": Tiago rindo com o celular.
  cena(T(36, 0), T(36, 10), { fov: 34 }, (c) => { const Q = quarto(c, { hora: 'noite' }); const ti = ator(c, TIAGO36, 0, 0, 0); const ph = celular2(); c.add(ph);
    return (t, k, cm) => { const post = k > .7; ti.pose(soma(vivoS(t, 4, .4), { shR: [70, 6], elR: 95, shL: [60, 6], elL: 100 + (post ? 0 : Math.sin(t * 22) * 6), headX: 18, lean: post ? -6 : 0 })); rosto(ti, null, t, 'feliz', { look: [0, -.8], mouth: { open: post ? .5 + Math.sin(t * 12) * .2 : 0, smile: 1 } });
      naMao(ph, ti, 'R', [0, -.05, .05], false); ph.rotation.set(-1.0, 0, 0); ph.tela.paint(post ? 'p' : 'q', (x, w, h) => pPost(x, w, h, { n: post ? 1 : 0, likes: '1' }));
      cam(cm, [[0, [.9, 1.3, 1.3]], [1, [.6, 1.25, 1.0]]], [[0, cabeca(ti, 0)], [1, cabeca(ti, -.15)]], k, 0, .2); return { ...NOITE, exposure: 1, focus: 1.1, range: .8 }; }; }),
  // D18 — "o Guilherme em 2026 e em 2036": o post no celular, etiquetas carimbando.
  cena(T(36, 10), T(36, 27), { fov: 26 }, (c) => { mesaEscura(c, '#1E1E26', '#E8F0FF'); const ph = celular2(); ph.position.set(0, .3, 0); ph.rotation.x = -.25; c.add(ph); ph.scale.setScalar(2.2);
    return (t, k, cm) => { const a = clamp((t - T(36, 13)) / .25), b = clamp((t - T(36, 20)) / .25); ph.tela.paint('a' + Math.round(a * 4) + Math.round(b * 4), (x, w, h) => pPost(x, w, h, { a, b, n: 0, likes: '12' }));
      cam(cm, [[0, [0, .42, .55]], [.5, [-.05, .38, .38]], [1, [.04, .37, .36]]], [[0, [0, .32, 0]], [.5, [-.04, .37, .02]], [1, [.04, .37, .02]]], k, 0, .2); return { flash: tremor(t, T(36, 13), .25) + tremor(t, T(36, 20), .25) }; }; }),
  // D19 — "mesma roupa, mesmo lugar, mesma cara": três zooms, círculos vermelhos nas duas fotos.
  cena(T(36, 27), T(36, 33), { fov: 24 }, (c) => { mesaEscura(c, '#1E1E26', '#E8F0FF'); const ph = celular2(); ph.position.set(0, .3, 0); ph.rotation.x = -.25; c.add(ph); ph.scale.setScalar(2.2);
    return (t, k, cm) => { const i = t < T(36, 29) ? 0 : t < T(36, 31) ? 1 : 2; ph.tela.paint('m' + i, (x, w, h) => pPost(x, w, h, { n: 0, marca: i })); const y = [.335, .41, .375][i]; const z0 = [T(36, 27), T(36, 29), T(36, 31)][i]; const u = clamp((t - z0) / 1.6);
      cam(cm, [0, y + .02, lerp(.42, .33, easeOut(u))], [0, y, .02], 0, 0, .1); return { flash: u < .1 ? .3 : 0 }; }; }),
  // D20 — "com a legenda meu amigo não envelhece há dez anos e ninguém me explica": legenda digitando.
  cena(T(36, 33), T(36, 47), { fov: 26 }, (c) => { mesaEscura(c, '#1E1E26', '#E8F0FF'); const ph = celular2(); ph.position.set(0, .3, 0); ph.rotation.x = -.25; c.add(ph); ph.scale.setScalar(2.2);
    return (t, k, cm) => { const n = clamp((t - T(36, 35)) / (T.e(36, 46) - T(36, 35))); const lk = Math.round(12 + Math.pow(k, 3) * 980); ph.tela.paint('l' + Math.round(n * 80) + '-' + lk + (Math.floor(t * 3) % 2), (x, w, h) => pPost(x, w, h, { n, cursor: Math.floor(t * 3) % 2, likes: lk.toLocaleString('pt-BR'), coment: k > .75 ? ['É FILTRO', 'VAMPIRO KKKK'] : [] }));
      cam(cm, [[0, [0, .3, .5]], [1, [0, .24, .42]]], [[0, [0, .3, 0]], [1, [0, .23, .03]]], k, 0, .15); return {}; }; }),
  // D21 — "trinta milhões": o celular vibrando sem parar, notificações empilhando.
  cena(T(36, 47), T(36, 50), { fov: 30 }, (c) => { mesaEscura(c, '#2A2620'); const ph = celular2(); ph.rotation.x = -PI / 2; ph.position.y = .01; c.add(ph); ph.scale.setScalar(2);
    return (t, k, cm) => { const n = 1 + Math.floor(k * 30); ph.tela.paint('n' + n, (x, w, h) => pNotif(x, w, h, n)); ph.position.x = Math.sin(t * 90) * .006; ph.rotation.z = Math.sin(t * 70) * .03; cam(cm, [[0, [0, .55, .2]], [1, [0, .42, .12]]], [0, 0, 0], k, 0, .3); return { flash: (Math.floor(t * 6) % 2) * .06 }; }; }),
  // D22 — "de visualizações em uma semana": parede de telas (ônibus, sala, quarto, TV de jornal).
  cena(T(36, 50), T(37, 0), { fov: 40 }, (c) => { const V = vazio(c, { cor: '#8AB8FF', corChao: '#101018' }); const S = [];
    for (let i = 0; i < 15; i++) { const tv = i === 7; const s = tela(tv ? 1.6 : .8, tv ? .9 : .5, tv ? 768 : 384); s.position.set(((i % 5) - 2) * 1.75, 1.0 + Math.floor(i / 5) * 1.05, -2 - (i % 2) * .4); c.add(s); s.userData.tv = tv; S.push(s); }
    return (t, k, cm) => { V.anima(t); S.forEach((s, i) => s.paint(s.userData.tv ? 'tv' + Math.floor(t * 4) : 'p' + i, (x, w, h) => s.userData.tv ? pTV(x, w, h, t) : pPost(x, w, h, { n: 1, likes: (1 + i * 2) + ' mi' })));
      cam(cm, [[0, [0, 2.0, 1.2]], [1, [0, 2.0, 4.2]]], [0, 2.0, -2], k, 0, .1); return { bloom: .4, exposure: .95 }; }; }),

  // ================================================================= 37 — Elias: "Foi exatamente assim que me acharam em 1960"
  // D23 — Elias bate o celular no balcão; os livros pulam.
  cena(T(37, 0), T(37, 6), { fov: 34 }, (c) => { const { S, e, g, lv } = balcao(c, { gx: .1 }); lv.visible = false; const ph = celular2(); c.add(ph); const lvs = [0, 1, 2].map(i => { const l = livro(['#2A4A6A', '#8A2A22', '#3A5A3A'][i]); l.abre(0); l.position.set(-.45 + i * .02, .77 + i * .022, ZB - .1); c.add(l); return l; });
    return (t, k, cm) => { const bat = T(37, 0) + .35; const a = smooth(clamp((t - T(37, 0)) / .3)); const pul = tremor(t, bat, 1); e.pose(soma(vivoS(t, 3, .3), { shR: [100 - a * 60, 10], elR: 30 + a * 30, lean: a * 10, shL: [-8, 16], elL: 30 })); fala(e, 'elias', t, 'bravo', { shR: [100 - a * 60, 10], elR: 30 + a * 30, lean: a * 10 }, .6);
      naMao(ph, e, 'R', [0, -.05, .05], false); ph.rotation.set(t > bat ? -PI / 2 : -.4, 0, 0); if (t > bat) ph.position.y = .735; lvs.forEach((l, i) => l.position.y = .77 + i * .022 + Math.sin(pul * PI) * .05 * pul); g.pose(bolso(t, 2)); rosto(g, null, t, 'medo');
      cam(cm, add3([.9, 1.25, -3.85], sacud(t, bat, .04)), [0, 1.05, ZE + .1], 0, 0, .1); return { flash: tremor(t, bat, .25) }; }; }),
  // D24 — flashback 1960 (grão de filme): um homem de chapéu fotografa o Elias escondido; carro preto antigo.
  cena(T(37, 6), T(38, 0), { fov: 34 }, (c) => { const R = rua(c, { hora: 'tarde', tipo: 'lojas' }); const h = ator(c, HOMEM60, 3.2, 2, -PI / 2 - .3, 0); const e = ator(c, ELIAS, -5.3, -3, PI / 2, .16); const car = carroPreto(true); car.position.set(2.2, 0, 4.8); c.add(car); const cmr = new THREE.Group(); cmr.add(rb(.12, .08, .06, '#1A1A1E', 0, 0, 0, { r: .01 })); cmr.add(cyl(.025, .025, .05, '#2A2A30', 0, 0, .05, { rot: [PI / 2, 0, 0], seg: 10 })); c.add(cmr);
    return (t, k, cm) => { const cl = T(37, 6) + (T(38, 0) - T(37, 6)) * .55; h.pose(soma(vivoS(t, 1, .2), { shR: [95, -15], elR: 110, shL: [95, 15], elL: 110, headX: 4 })); rosto(h, null, t, 'neutro', { look: [0, 0] }); naMao(cmr, h, 'R', [-.05, .02, .08], false); cmr.rotation.set(0, -PI / 2 - .3, 0);
      e.place(-5.3, lerp(-4, -1, k), .16, 0); e.pose(soma(andar(t, { f: 1.3 }), BOLSO)); rosto(e, null, t, 'neutro');
      cam(cm, [[0, [3.6, 2.05, 3.3]], [1, [3.4, 2.0, 3.0]]], [-5.3, 1.1, lerp(-4, -1, k)], k, 0, .15); return { ...VELHO, old: 1, sep: .55, focus: 9, range: 6, flash: tremor(t, cl, .9) }; }; }),

  // ================================================================= 38 — o carro preto e a doutora Helena
  // D25 — "E acharam, três dias depois, um carro preto parou na frente do estúdio": mesmo enquadramento do flashback.
  cena(T(38, 0), T(38, 15), { fov: 34 }, (c) => { const F = fachadaEstudio(c); const car = carroPreto(false); car.rotation.y = PI / 2; c.add(car);
    return (t, k, cm) => { const a = easeOut(clamp((t - T(38, 5)) / 3.2)); car.position.set(lerp(-14, .2, a), 0, 10.4); cam(cm, [[0, [-1.6, 1.35, 1.2]], [1, [-1.5, 1.3, 1.6]]], [lerp(-6, .2, a), .8, 10.4], k, 0, .15); return { tint: '#E8ECF4', sat: .8, vig: .55 }; }; }),
  // D26 — "e desceu uma mulher de jaleco por baixo do casaco": o sapato toca o chão; ela se levanta e ajeita o casaco.
  cena(T(38, 15), T(38, 25), { fov: 30 }, (c) => { const F = fachadaEstudio(c); const car = carroPreto(false); car.rotation.y = PI / 2; car.position.set(.2, 0, 10.4); c.add(car); const h = ator(c, HELENA, .4, 9.35, PI);
    return (t, k, cm) => { const a = smooth(clamp(k * 1.6)); h.place(.4, lerp(9.5, 9.1, a), lerp(-.2, 0, a), PI); h.pose(soma(vivoS(t, 6, .3), { shR: [30 + Math.sin(t * 3) * 8, 20], elR: 70 * smooth(clamp((k - .5) * 3)), shL: [20, 20], elL: 60 * smooth(clamp((k - .5) * 3)), hipL: [(1 - a) * 40, 0], knL: (1 - a) * 50 })); rosto(h, null, t, 'neutro', { look: [0, 0] });
      cam(cm, [[0, [.9, .2, 8.4]], [.45, [.9, .3, 8.2]], [1, [.95, 1.1, 7.6]]], [[0, [.4, .1, 9.2]], [.45, [.4, .4, 9.1]], [1, cabeca(h, .1)]], k, 0, .15); return { tint: '#E8ECF4', sat: .85, focus: 1.4, range: 1.2 }; }; }),
  // D27 — "a doutora Helena Viana": contra-plongée, ela caminha até a porta do estúdio.
  cena(T(38, 25), T(38, 29), { fov: 32 }, (c) => { const F = fachadaEstudio(c); const car = carroPreto(false); car.rotation.y = PI / 2; car.position.set(.2, 0, 10.4); c.add(car); const h = ator(c, HELENA, .9, 7, PI);
    return (t, k, cm) => { const z = lerp(7.6, 4.0, k); h.place(1.2, z, 0, PI); h.pose(andar(t, { f: 1.2, amp: .6 })); rosto(h, null, t, 'neutro', { look: [0, .1] }); cam(cm, [1.35, .45, z - 1.6], [1.2, 1.4, z], 0, 0, .1); return { tint: '#E8ECF4', sat: .85, vig: .6 }; }; }),
  // D28 — "dona do maior laboratório de pesquisa sobre envelhecimento do país": o laboratório dela, telão com o logo.
  cena(T(38, 29), T(39, 0), { fov: 42 }, (c) => { const L = laboratorio(c);
    return (t, k, cm) => { L.monitores.forEach(m => m.userData.draw(t)); L.telao((x, w, h) => pTelao(x, w, h, t)); cam(cm, [[0, [4.2, 2.6, 4.5]], [1, [-.5, 2.2, 3.6]]], [0, 1.6, -4.5], k, 0, .1); return { bloom: .3 }; }; }),

  // ================================================================= 39–41 — a proposta (estúdio, luz vermelha)
  // D29 — Helena: "Guilherme, o tubarão-da-Groenlândia vive quatrocentos anos": de frente pro Gui, tablet na mão.
  cena(T(39, 0), T(39, 5), { fov: 34 }, (c) => { const E = estudio(c, { vermelho: true, noite: true }); mesinha(c, 0, -.4, .8, .6); const h = ator(c, HELENA, .7, -.4, -PI / 2), g = ator(c, GUI, -.72, -.4, PI / 2), v = ator(c, VO, 1.1, -1.75, -.7); const tb = tablet(); c.add(tb);
    return (t, k, cm) => { fala(h, 'helena', t, 'neutro', { shR: [60, 10], elR: 70 }, .5); naMao(tb, h, 'R', [0, -.06, .07], false); tb.rotation.set(-.3, -PI / 2, 0); tb.tela.paint('t' + Math.round(t * 20), (x, w, hh) => pTubarao(x, w, hh, t));
      g.pose(bolso(t, 2)); rosto(g, null, t, 'preocupado'); v.pose(parado(t, 5, .4)); rosto(v, null, t, 'preocupado');
      cam(cm, [[0, [-1.55, 1.35, .35]], [1, [-1.4, 1.32, .25]]], cabeca(h, 0), k, 0, .15); return { focus: 2.2, range: 1.2 }; }; }),
  // D30 — o tablet: o tubarão nadando, "400 ANOS".
  cena(T(39, 5), T(39, 9), { fov: 26 }, (c) => { mesaEscura(c, '#180808', '#FF8A7A'); const tb = tablet(); tb.position.set(0, .3, 0); tb.scale.setScalar(2.4); c.add(tb);
    return (t, k, cm) => { tb.tela.paint('t' + Math.round(t * 24), (x, w, h) => pTubarao(x, w, h, t)); cam(cm, [[0, [0, .32, .9]], [1, [0, .31, .68]]], [0, .3, 0], k, 0, .1); return {}; }; }),
  // D31 — "mas ele envelhece, você não": o rosto do Gui com ∞.
  cena(T(39, 9), T(39, 11), { fov: 26 }, (c) => { mesaEscura(c, '#180808', '#FF8A7A'); const tb = tablet(); tb.position.set(0, .3, 0); tb.scale.setScalar(2.4); c.add(tb);
    return (t, k, cm) => { const a = smooth(clamp((t - T(39, 10)) / .4)); tb.tela.paint('i' + Math.round(a * 20), (x, w, h) => pInf(x, w, h, a)); cam(cm, [[0, [0, .31, .7]], [1, [0, .31, .6]]], [0, .3, 0], k, 0, .1); return { flash: tremor(t, T(39, 10), .3) }; }; }),
  // D32 — "dentro do seu sangue pode estar o fim da velhice": uma gota de sangue em câmera lenta.
  cena(T(39, 11), T(39, 21), { fov: 30 }, (c) => { const V = vazio(c, { cor: '#FF8A8A', corChao: '#0A0408', chao: false }); const gt = gota(.12); c.add(gt); const l = new THREE.PointLight('#FF6A6A', 4, 4); l.position.set(.6, .8, 1); c.add(l);
    return (t, k, cm) => { V.anima(t); gt.position.set(0, 1.2 - k * .25, 0); gt.rotation.y = t * .4; cam(cm, [[0, [0, 1.3, 1.6]], [1, [.15, 1.05, .75]]], [0, gt.position.y, 0], k, 0, .1); return { bloom: .6, vig: .6 }; }; }),
  // D33 — "pra humanidade inteira": a gota vira um globo girando.
  cena(T(39, 21), T(40, 0), { fov: 32 }, (c) => { const V = vazio(c, { cor: '#BEE0FF', corChao: '#04060C', chao: false }); const gt = gota(.12); c.add(gt); const gb = globo(.45); c.add(gb);
    return (t, k, cm) => { V.anima(t); const a = smooth(clamp(k * 2.2)); gt.scale.setScalar(Math.max(.001, 1 - a)); gt.position.set(0, .95, 0); gb.scale.setScalar(Math.max(.001, a)); gb.position.set(0, .95, 0); gb.gira(t); cam(cm, [[0, [0, 1.0, .8]], [1, [0, 1.05, 2.1]]], [0, .95, 0], k, 0, .1); return { bloom: .5, flash: tremor(t, T(39, 21) + .3, .2) }; }; }),
  // D34 — Gui: "E o que você quer?": braços cruzados; a Vó ao fundo ouvindo.
  cena(T(40, 0), T(41, 0), { fov: 30 }, (c) => { const E = estudio(c, { vermelho: true, noite: true }); mesinha(c, 0, -.4, .8, .6); const h = ator(c, HELENA, .7, -.4, -PI / 2), g = ator(c, GUI, -.72, -.4, PI / 2), v = ator(c, VO, -1.4, -1.9, .7);
    return (t, k, cm) => { const CR = { shL: [55, -25], elL: 110, shR: [55, -25], elR: 110 }; fala(g, 'gui', t, 'bravo', CR, .4, { brow: -.4 }); h.pose(vivoS(t, 6, .3)); rosto(h, null, t, 'neutro'); v.pose(parado(t, 5, .4)); rosto(v, null, t, 'preocupado', { look: [.6, 0] });
      cam(cm, [[0, [.9, 1.28, .3]], [1, [.75, 1.27, .15]]], cabeca(g, .02), k, 0, .15); return { focus: 1.75, range: 1 }; }; }),
  // D35 — Helena: "Só um tubo de sangue por mês": sorriso que não chega nos olhos.
  cena(T(41, 0), T(41, 7), { fov: 30 }, (c) => { const E = estudio(c, { vermelho: true, noite: true }); mesinha(c, 0, -.4, .8, .6); const h = ator(c, HELENA, .7, -.4, -PI / 2), g = ator(c, GUI, -.72, -.4, PI / 2);
    return (t, k, cm) => { fala(h, 'helena', t, 'neutro', { shR: [40, 10], elR: 90 }, .5, { smile: .7, brow: -.3 }); g.pose(bolso(t, 2)); rosto(g, null, t, 'preocupado');
      cam(cm, [[0, [-.6, 1.33, .45]], [1, [-.4, 1.32, .25]]], cabeca(h, .05), k, 0, .15); return { focus: 1.0, range: .8 }; }; }),
  // D36 — "e em troca, eu pago tudo o que sua família precisar": o contrato desliza; caneta dourada em cima ("ting").
  cena(T(41, 7), T(42, 0), { fov: 30 }, (c) => { const E = estudio(c, { vermelho: true, noite: true }); mesinha(c, 0, -.4, .8, .6); const h = ator(c, HELENA, .7, -.4, -PI / 2); const ct = contrato(); c.add(ct); const cn = caneta(); c.add(cn);
    return (t, k, cm) => { const a = smooth(clamp(k * 1.5)); h.pose(soma(vivoS(t, 6, .2), { shR: [55 + a * 10, 5], elR: 40, lean: 12 })); fala(h, 'helena', t, 'neutro', { shR: [55 + a * 10, 5], elR: 40, lean: 12 }, .3, { smile: .6, look: [-.4, -.3] });
      ct.position.set(lerp(.28, -.18, a), .775, -.4); ct.rotation.y = .15 - a * .15; cn.position.set(ct.position.x + .02, .785, -.4); cn.rotation.set(0, 0, PI / 2); cn.rotation.y = .3;
      cam(cm, [[0, [-.65, 1.15, -.05]], [1, [-.55, 1.05, -.15]]], [[0, [.1, .78, -.4]], [1, [-.15, .78, -.4]]], k, 0, .1); return { focus: .7, range: .5, flash: tremor(t, T(41, 7) + (T(42, 0) - T(41, 7)) * .7, .15) }; }; }),

  // ================================================================= 42–43 — a família precisava
  // D37 — "E a família dele precisava": a Vó, agora de bengala, sentada, mão no peito, respirando com dificuldade.
  cena(T(42, 0), T(42, 9), { fov: 32 }, (c) => { const E = estudio(c); const v = ator(c, VO82, -.4, -1.7, .2); sentar(v, -.4, -1.62, .2, .84); const bg = bengala(); c.add(bg);
    return (t, k, cm) => { const r = Math.sin(t * 2.6); v.pose({ hipL: [85, 8], hipR: [85, 8], knL: 85, knR: 85, shR: [50, -20], elR: 100, shL: [30, 15], elL: 50, lean: 8 + r * 3, headX: 10 + r * 3 }); rosto(v, null, t, 'triste', { look: [0, -.4], mouth: { open: .15 + (r > 0 ? r * .15 : 0) } });
      bg.position.set(-.05, .66, -1.45); bg.rotation.z = .15; cam(cm, [[0, [.6, 1.3, .6]], [1, [.4, 1.25, .2]]], cabeca(v, 0), k, 0, .15); return { sat: .8, exposure: .92, vig: .55 }; }; }),
  // D38 — "a Dona Lourdes, com oitenta e dois anos": close do rosto cansado.
  cena(T(42, 9), T(42, 17), { fov: 28 }, (c) => { const E = estudio(c); const v = ator(c, VO82, -.4, -1.7, .2); sentar(v, -.4, -1.62, .2, .84);
    return (t, k, cm) => { const r = Math.sin(t * 2.6); v.pose({ hipL: [85, 8], hipR: [85, 8], knL: 85, knR: 85, shR: [50, -20], elR: 100, shL: [30, 15], elL: 50, lean: 8 + r * 3, headX: 6 + r * 2 }); rosto(v, null, t, 'triste', { look: [.3, 0], lento: .6 });
      cam(cm, [[0, [.2, 1.22, -.2]], [1, [.1, 1.2, -.45]]], cabeca(v, .06), k, 0, .1); return { sat: .8, exposure: .92, focus: .7, range: .5 }; }; }),
  // D39 — "tinha descoberto um problema no coração": a mão no peito, o mundo pulsando com o coração irregular.
  cena(T(42, 17), T(42, 23), { fov: 30 }, (c) => { const E = estudio(c); const v = ator(c, VO82, -.4, -1.7, .2); sentar(v, -.4, -1.62, .2, .84);
    return (t, k, cm) => { const u = t - T(42, 17); const bt = [.2, .55, 1.4, 1.65, 2.7, 3.6, 3.85, 4.9, 5.6]; let p = 0; for (const b of bt) p = Math.max(p, tremor(u, b, 1)); v.pose({ hipL: [85, 8], hipR: [85, 8], knL: 85, knR: 85, shR: [55, -25], elR: 105, shL: [30, 15], elL: 50, lean: 10, headX: 12 }); rosto(v, null, t, 'medo', { look: [0, -.5] });
      v.root.updateMatrixWorld(true); const hp = v.hands.R.getWorldPosition(new THREE.Vector3()); cam(cm, [hp.x + .5, hp.y + .25, hp.z + .85 - p * .06], [hp.x, hp.y + .15, hp.z], 0, 0, .1); return { sat: .7, exposure: .9 + p * .2, vig: .5 + p * .3, focus: 1.0, range: .6 }; }; }),
  // D40 — "e o tratamento custava um dinheiro que eles nunca iam ter": a conta do hospital, depois o contrato ao lado.
  cena(T(42, 23), T(43, 0), { fov: 28 }, (c) => { mesaEscura(c, '#3A2A20'); const cta = tela(.21, .29, 512, false); cta.rotation.x = -PI / 2; cta.position.set(-.13, .002, 0); cta.paint('c', pConta); c.add(cta); const ct = contrato(); ct.position.set(.14, .002, 0); ct.rotation.y = -.08; c.add(ct); const cn = caneta(); cn.position.set(.16, .01, .02); cn.rotation.set(0, .4, PI / 2); c.add(cn);
    return (t, k, cm) => { cam(cm, [[0, [-.13, .38, .18]], [.6, [-.12, .34, .14]], [1, [.12, .38, .2]]], [[0, [-.13, 0, -.02]], [.6, [-.1, 0, .06]], [1, [.13, 0, 0]]], k, 0, .1); return { focus: .4, range: .3, sat: .85 }; }; }),
  // D41 — "O Guilherme aceitou": a caneta dourada assinando.
  cena(T(43, 0), T(43, 3), { fov: 26 }, (c) => { mesaEscura(c, '#3A2A20'); const ct = contrato(); ct.position.y = .003; c.add(ct); const cn = caneta(); c.add(cn);
    return (t, k, cm) => { const a = smooth(clamp((k - .1) * 1.3)); ct.folha.paint('s' + Math.round(a * 60), (x, w, h) => pContrato(x, w, h, a)); const u = a; cn.position.set(-.07 + u * .125, .06, .1 - Math.sin(u * 26) * .007); cn.rotation.set(.6, 0, -.5);
      cam(cm, [[0, [0, .3, .3]], [1, [.03, .22, .25]]], [0, 0, .1], k, 0, .1); return { focus: .3, range: .25, flash: tremor(t, T.e(43, 2), .25) }; }; }),
  // D42 — "sem contar pro Elias": o Elias sozinho no balcão, lendo, sem saber.
  cena(T(43, 3), T(44, 0), { fov: 36 }, (c) => { const { S, e, lv } = balcao(c, { semGui: true });
    return (t, k, cm) => { S.poeira(t); lendo(e, t, lv); rosto(e, null, t, 'neutro', { look: [0, -.7] }); cam(cm, [[0, [0, 1.45, -3.6]], [1, [0, 1.6, -1.2]]], [0, 1.0, ZE], k, 0, .1); return { ...NOITE, exposure: .8, sat: .7, vig: .65 }; }; }),

  // ================================================================= 44–46 — o laboratório
  // D43 — "Foram três meses de exame": tubos de sangue sendo enfileirados.
  cena(T(44, 0), T(44, 5), { fov: 30 }, (c) => { const L = laboratorio(c);
    return (t, k, cm) => { L.tubos.forEach((tb, i) => { const a = smooth(clamp(k * 3.2 - i * .25)); tb.visible = a > 0; tb.position.y = .95 + (1 - a) * .15; }); cam(cm, [[0, [-4.1, 1.3, -.2]], [1, [-4.2, 1.25, -1.0]]], [[0, [-4.9, 1.0, -.2]], [1, [-4.9, 1.0, -1.0]]], k, 0, .1); return { focus: .9, range: .6 }; }; }),
  // D44 — "e o laboratório da Helena fez uma coisa que ninguém tinha feito antes": vidro, luz fria, a Helena passando.
  cena(T(44, 5), T(44, 18), { fov: 38 }, (c) => { const L = laboratorio(c); const h = ator(c, HELENA, 3, 3, 0);
    return (t, k, cm) => { L.monitores.forEach(m => m.userData.draw(t)); L.telao((x, w, hh) => pTelao(x, w, hh, t)); h.place(2.4, lerp(3.5, -2.5, k), 0, PI); h.pose(andar(t, { f: 1.1, amp: .6 })); rosto(h, null, t, 'neutro');
      cam(cm, [[0, [4.6, 1.5, 4.5]], [1, [3.8, 1.9, 1.5]]], [[0, [2.4, 1.3, 2.5]], [1, [0, 1.6, -4]]], k, 0, .15); return {}; }; }),
  // D45 — "pegou o DNA do Guilherme": a fita de DNA girando.
  cena(T(44, 18), T(44, 24), { fov: 32 }, (c) => { const V = vazio(c, { cor: '#8AD0FF', corChao: '#040A14', chao: false }); const d = dna(); d.position.set(0, 1, 0); c.add(d);
    return (t, k, cm) => { V.anima(t); d.anima(t); d.rotation.z = .3; cam(cm, [[0, [.2, 1.2, 1.6]], [1, [-.1, 1.0, 1.0]]], [0, 1, 0], k, 0, .1); return { bloom: .7, vig: .5 }; }; }),
  // D46 — "e cruzou com todos os registros de hospital do país, procurando alguém parecido": fichas voando no telão.
  cena(T(44, 24), T(45, 0), { fov: 40 }, (c) => { const L = laboratorio(c); const h = ator(c, HELENA, .4, -3.2, PI);
    return (t, k, cm) => { const p = Math.min(99, 12 + Math.pow(k, 1.5) * 87); L.telao((x, w, hh) => pFichas(x, w, hh, t, { pct: p })); h.pose(soma(parado(t, 6, .3), { headX: -10 })); rosto(h, null, t, 'neutro', { look: [0, .4] });
      cam(cm, [[0, [-.6, 1.5, -.2]], [1, [-.2, 1.7, -1.6]]], [0, 2.0, -5.4], k, 0, .1); return { focus: 4, range: 3 }; }; }),
  // D47 — "E achou, um único registro": tudo para; uma ficha fica vermelha e pisca.
  cena(T(45, 0), T(45, 5), { fov: 34 }, (c) => { const L = laboratorio(c);
    return (t, k, cm) => { L.telao((x, w, hh) => pFichas(x, w, hh, t, { pct: 100, achou: true, pisca: true })); cam(cm, [[0, [0, 2.0, -2.2]], [1, [0, 2.0, -3.2]]], [0, 2.0, -5.4], k, 0, .05); return { flash: tremor(t, T(45, 0) + .15, .4) }; }; }),
  // D48 — "um menino atendido com queimadura no braço... sem documento": a ficha de perto; a cicatriz brilha.
  cena(T(45, 5), T(45, 23), { fov: 30 }, (c) => { const L = laboratorio(c);
    return (t, k, cm) => { const n = t < T(45, 7) ? 1 : t < T(45, 9) ? 2 : t < T(45, 12) ? 3 : t < T(45, 15) ? 4 : t < T(45, 21) ? 5 : 6; L.telao((x, w, hh) => pFicha(x, w, hh, t, n)); cam(cm, [[0, [0, 2.0, -1.4]], [1, [-.2, 2.05, -2.4]]], [[0, [0, 2.0, -5.45]], [1, [-.3, 2.05, -5.45]]], k, 0, .1); return { bloom: .3 }; }; }),
  // D49 — "que fugiu do hospital antes da alta": o carimbo EVADIU-SE bate na ficha.
  cena(T(45, 23), T(45, 30), { fov: 32 }, (c) => { const L = laboratorio(c);
    return (t, k, cm) => { const cb = clamp((t - T(45, 24)) / .3); L.telao((x, w, hh) => pFicha(x, w, hh, t, 6, cb)); cam(cm, add3(kv(t, [[T(45, 23), [0, 2.0, -1.5]], [T(45, 30), [.3, 1.95, -2.2]]]), sacud(t, T(45, 24) + .3, .03)), [.3, 1.95, -5.45], 0, 0, .05); return { flash: tremor(t, T(45, 24) + .3, .3) }; }; }),
  // D50 — "o DNA batia, e não batia só como alguém com a mesma condição": duas fitas se encaixam como zíper.
  cena(T(45, 30), T(45, 43), { fov: 32 }, (c) => { const V = vazio(c, { cor: '#8AD0FF', corChao: '#040A14', chao: false }); const d = dna(30, '#4FD8FF', '#F2C230'); d.position.set(0, 1, 0); c.add(d);
    return (t, k, cm) => { V.anima(t); const sep = lerp(.75, 0, smooth(clamp((t - T(45, 31)) / 3.5))); d.anima(t * .6, sep); d.rotation.z = PI / 2 - .2; cam(cm, [[0, [0, 1.1, 2.4]], [1, [0, 1.0, 1.6]]], [0, 1, 0], k, 0, .1); return { bloom: .7, flash: tremor(t, T(45, 31) + 3.5, .35) }; }; }),
  // D51 — "batia como família": a árvore genealógica sendo desenhada no telão.
  cena(T(45, 43), T(46, 0), { fov: 36 }, (c) => { const L = laboratorio(c);
    return (t, k, cm) => { L.telao((x, w, hh) => pArvore(x, w, hh, k * .74)); cam(cm, [[0, [0, 1.8, -1.6]], [1, [0, 1.9, -2.7]]], [0, 2.0, -5.45], k, 0, .05); return { bloom: .3 }; }; }),
  // D52 — Helena: "Você sabia que tem um bisavô vivo?": ela vira o tablet pra ele, sorrindo.
  cena(T(46, 0), T(46, 4), { fov: 32 }, (c) => { const L = laboratorio(c); const h = ator(c, HELENA, .65, 3, -PI / 2), g = ator(c, GUI, -.65, 3, PI / 2); const tb = tablet(); c.add(tb);
    return (t, k, cm) => { const a = smooth(clamp(k * 2)); fala(h, 'helena', t, 'neutro', { shR: [70, 6], elR: 60 }, .4, { smile: .7 }); naMao(tb, h, 'R', [0, -.06, .07], false); tb.rotation.set(0, -PI / 2 + PI * a, 0); tb.tela.paint('b' + Math.round(t * 8), (x, w, hh) => pArvore(x, w, hh, 1, 1, t));
      g.pose(bolso(t, 2)); rosto(g, null, t, a > .8 ? 'surpreso' : 'preocupado'); cam(cm, [[0, [-1.5, 1.35, 3.6]], [1, [-1.35, 1.32, 3.45]]], [.3, 1.15, 3], k, 0, .15); return { focus: 1.8, range: 1.2 }; }; }),
  // D53 — tablet: "BISAVÔ: VIVO" (rosto borrado).
  cena(T(46, 4), T(47, 0), { fov: 26 }, (c) => { mesaEscura(c, '#0A1018', '#BEE0FF'); const tb = tablet(); tb.position.set(0, .3, 0); tb.scale.setScalar(2.4); c.add(tb);
    return (t, k, cm) => { tb.tela.paint('v' + Math.round(t * 10), (x, w, h) => pArvore(x, w, h, 1, 1, t)); cam(cm, [[0, [0, .3, .75]], [1, [0, .41, .5]]], [[0, [0, .3, 0]], [1, [0, .4, 0]]], k, 0, .1); return { flash: tremor(t, T(46, 5), .3) }; }; }),

  // ================================================================= 47 — a corrida e o sebo destruído
  // D54 — "O Guilherme saiu correndo do laboratório".
  cena(T(47, 0), T(47, 6), { fov: 36 }, (c) => { const L = laboratorio(c); const g = ator(c, GUI, 2.6, -3, 0);
    return (t, k, cm) => { const z = lerp(-3.5, 4.2, k); g.place(2.6, z, 0, 0); g.pose(correr(t)); rosto(g, null, t, 'medo'); cam(cm, [2.3, 1.35, z + 2.2], [2.6, 1.1, z], 0, 0, .35); return { focus: 2.2, range: 1.5 }; }; }),
  // D55 — "atravessou o centro": correndo na calçada, câmera de lado.
  cena(T(47, 6), T(47, 9), { fov: 36 }, (c) => { const R = rua(c, { hora: 'tarde', tipo: 'lojas' }); const g = ator(c, GUI, 5.3, 0, PI, .16);
    return (t, k, cm) => { const z = lerp(4, -10, k); g.place(5.3, z, .16, PI); g.pose(correr(t)); rosto(g, null, t, 'medo'); cam(cm, [2.0, 1.3, z + .5], [5.3, 1.1, z], 0, 0, .4); return { focus: 3.3, range: 2 }; }; }),
  // D56 — "chegou no sebo, e encontrou a porta arrombada": porta pendurada, o vento.
  cena(T(47, 9), T(47, 17), { fov: 36 }, (c) => { const S = sebo(c, { destruido: true }); const g = ator(c, GUI, .9, 8.3, PI);
    return (t, k, cm) => { S.poeira(t); S.pf.rotation.set(0, -1.2 + Math.sin(t * 1.7) * .06, .12); const a = smooth(clamp(k * 2)); g.place(.9, lerp(8.6, 7.0, a), 0, PI); g.pose(a < .99 ? soma(andar(t, { f: 1.6 }), {}) : soma(vivoS(t, 2, .6), { shR: [20, 20], elR: 30 })); rosto(g, null, t, 'medo');
      cam(cm, [[0, [1.3, 1.5, 9.8]], [1, [1.1, 1.45, 9.0]]], [.9, 1.2, 5], k, 0, .2); return { sat: .75, exposure: .9, vig: .55 }; }; }),
  // D57 — "livros no chão": travelling baixo pelo corredor destruído.
  cena(T(47, 17), T(47, 20), { fov: 44 }, (c) => { const S = sebo(c, { destruido: true });
    return (t, k, cm) => { S.poeira(t); const z = lerp(4.5, -1.5, k); cam(cm, [Math.sin(t * 1.4) * .08, .35, z], [0, .2, z - 2.5], 0, 0, .1); return { sat: .7, exposure: .85, vig: .6, focus: 1.6, range: 1.4 }; }; }),
  // D58 — "a cadeira caída".
  cena(T(47, 20), T(47, 23), { fov: 32 }, (c) => { const S = sebo(c, { destruido: true });
    return (t, k, cm) => { S.banquinho.position.set(-.4, .2, -4.3); cam(cm, [[0, [.6, .75, -3.2]], [1, [.4, .65, -3.5]]], [-.4, .25, -4.3], k, 0, .1); return { sat: .7, exposure: .85, vig: .6 }; }; }),
  // D59 — "e no balcão, a foto de 1958, rasgada no meio".
  cena(T(47, 23), T(48, 0), { fov: 30 }, (c) => { const S = sebo(c, { destruido: true }); const E = metade('esq'), D = metade('dir'); for (const m of [E, D]) { m.rotation.x = -PI / 2; c.add(m); } E.position.set(-.13, .765, ZB + .05); D.position.set(.08, .765, ZB + .07); D.rotation.z = -.12;
    return (t, k, cm) => { cam(cm, [[0, [.05, 1.45, -3.9]], [1, [0, 1.0, ZB + .45]]], [0, .77, ZB + .05], easeIO(k), 0, .1); return { sat: .75, exposure: .9, vig: .55, focus: lerp(1.6, .5, k), range: .6 }; }; }),

  // ================================================================= 48 — a foto rasgada
  // D60 — "Mas foi rasgada num lugar estranho, separando o menino do poste": câmera desliza pelo rasgo.
  cena(T(48, 0), T(48, 11), { fov: 26 }, (c) => { const M = metades(c); M.pos(.05);
    return (t, k, cm) => { const x0 = M.D.position.x - .32 * (1 - CORTE) / 2; cam(cm, [[0, [x0 - .02, .2, .14]], [1, [x0 + .03, .16, -.1]]], [[0, [x0, 0, .05]], [1, [x0 + .02, 0, -.05]]], k, 0, .05); return { focus: .2, range: .2 }; }; }),
  // D61 — "da mulher com a bebê no colo".
  cena(T(48, 11), T(48, 18), { fov: 24 }, (c) => { const M = metades(c); M.pos(.05);
    return (t, k, cm) => { const x = M.E.position.x - .32 * CORTE / 2 + .32 * .45; cam(cm, [[0, [x, .3, .1]], [1, [x, .2, .06]]], [x, 0, .01], k, 0, .05); return { focus: .2, range: .2 }; }; }),
  // D62 — "e no verso, escrito à caneta, com uma letra antiga e tremida": a metade do menino vira; a letra aparece traço por traço.
  cena(T(48, 18), T(48, 30), { fov: 28 }, (c) => { const M = metades(c); M.pos(.05); const D = M.D; const piv = new THREE.Group(); c.add(piv); piv.position.copy(D.position); c.remove(D); D.position.set(0, 0, 0); piv.add(D);
    return (t, k, cm) => { const a = smooth(clamp((t - T(48, 18)) / 1.2)); piv.rotation.set(0, 0, a * PI); piv.position.y = .002 + Math.sin(a * PI) * .06; const p = kv(t, [[T(48, 21), 0], [T.e(48, 29), .3]]); D.escreve(p);
      cam(cm, [[0, [.05, .34, .2]], [1, [.08, .26, .12]]], [D.parent.position.x, 0, 0], k, 0, .05); return { focus: .3, range: .25 }; }; }),
  // D63 — "Lourdes, mil novecentos e cinquenta e oito, me perdoa": a frase do verso completa.
  cena(T(48, 30), T(49, 0), { fov: 24 }, (c) => { const M = metades(c, '#2A1E16'); M.pos(.05); const D = M.D; const piv = new THREE.Group(); c.add(piv); piv.position.copy(D.position); c.remove(D); D.position.set(0, .001, 0); piv.add(D); piv.rotation.z = PI;
    return (t, k, cm) => { const p = kv(t, [[T(48, 30), .3], [T.e(48, 30), .38], [T(48, 31), .38], [T.e(48, 36), .68], [T(48, 37), .68], [T.e(48, 38), 1]]); D.escreve(p); cam(cm, [[0, [piv.position.x, .26, .1]], [1, [piv.position.x, .2, .07]]], [piv.position.x, 0, 0], k, 0, .05); return { focus: .2, range: .2, vig: .6 }; }; }),

  // ================================================================= 49 — tudo encaixou
  // D64 — "E aí tudo encaixou": os olhos do Gui se arregalam, a câmera avança.
  cena(T(49, 0), T(49, 4), { fov: 30 }, (c) => { const S = sebo(c, { destruido: true }); const g = ator(c, GUI, 0, ZG, PI);
    return (t, k, cm) => { g.pose(soma(vivoS(t, 2, .2), { shR: [45, 10], elR: 60, headX: 8 })); rosto(g, null, t, k > .35 ? 'surpreso' : 'preocupado', { look: [0, -.2] }); const q = easeIO(k); cam(cm, [0, 1.28, lerp(ZG - 1.4, ZG - .55, q)], cabeca(g, .08), 0, 0, .1); cm.fov = lerp(40, 26, q); cm.updateProjectionMatrix(); return { sat: .8, vig: .6 }; }; }),
  // D65 — "a regra que o Elias quebrou": a placa REGRA 3 racha.
  cena(T(49, 4), T(49, 10), { fov: 30 }, (c) => { mesaEscura(c, '#0A0806', '#FFE8C8'); const pl = tela(1.2, .5, 1024, false); pl.position.set(0, .8, 0); c.add(pl); const sp = new THREE.SpotLight('#FFE0B0', 12, 6, .4, .6); sp.position.set(0, 3, 2); sp.target = pl; c.add(sp);
    return (t, k, cm) => { const r = clamp((t - T(49, 8)) / .4); pl.paint('r' + Math.round(r * 30), (x, w, h) => pRegra(x, w, h, r)); cam(cm, add3(kv(t, [[T(49, 4), [0, .85, 2.2]], [T(49, 10), [0, .82, 1.5]]]), sacud(t, T(49, 8) + .2, .03)), [0, .8, 0], 0, 0, .05); return { vig: .7, flash: tremor(t, T(49, 8) + .2, .2) }; }; }),
  // D66 — "a mulher que ele amou": a foto inteira, zoom na mulher de chita.
  cena(T(49, 10), T(49, 15), { fov: 28 }, (c) => { mesaEscura(c, '#2A1E16'); const f = fotoPapel(.32, .22, 1024); f.paint('f', (x, w, h) => pFesta(x, w, h)); f.rotation.x = -PI / 2; f.position.y = .002; c.add(f);
    return (t, k, cm) => { cam(cm, [[0, [0, .34, .12]], [1, [-.015, .14, .04]]], [[0, [0, 0, 0]], [1, [-.016, 0, -.012]]], easeIO(k), 0, .05); return { focus: .2, range: .2, tint: '#FFE8D0' }; }; }),
  // D67 — "a bebê no colo".
  cena(T(49, 15), T(49, 19), { fov: 24 }, (c) => { mesaEscura(c, '#2A1E16'); const f = fotoPapel(.32, .22, 1024); f.paint('f', (x, w, h) => pFesta(x, w, h)); f.rotation.x = -PI / 2; f.position.y = .002; c.add(f);
    return (t, k, cm) => { cam(cm, [[0, [-.005, .12, .03]], [1, [-.005, .08, .02]]], [-.005, 0, -.005], k, 0, .05); return { focus: .1, range: .1, tint: '#FFE8D0' }; }; }),
  // D68 — "a avó que devolveu o negativo rápido demais": a mão da Vó empurrando o negativo, em câmera lenta.
  cena(T(49, 19), T(49, 27), { fov: 30 }, (c) => { const E = estudio(c); const g = ator(c, GUI, -2.2, -.45, -PI / 2); const v = ator(c, VO, -2.15, .2, -PI / 2 + .5); const ng = negativo(pFesta); c.add(ng);
    return (t, k, cm) => { const a = smooth(clamp((k - .2) * 1.4)); v.pose(soma(vivoS(t * .4, 5, .2), { shR: [60 + a * 10, 10], elR: 40 - a * 20, twist: -a * 20, lean: 2, headX: 4 })); rosto(v, null, t * .4, 'bravo', { look: [-.4, 0] });
      g.pose(soma(vivoS(t * .4, 1, .3), { shL: [55, 20], elL: 50 })); rosto(g, null, t * .4, 'surpreso', { look: [.5, -.2] }); naMao(ng, v, 'R', [0, -.06, .06], false); ng.rotation.set(-PI / 2 + .3, -PI / 2 - .3 - a * .5, 0);
      cam(cm, [[0, [-2.95, 1.4, 1.05]], [1, [-2.95, 1.36, .95]]], [-2.2, 1.0, -.1], k); return { ...VELHO, old: .6, sep: .5, focus: 1.1, range: .6 }; }; }),
  // D69 — "o menino encostado no poste era o pai da Dona Lourdes": as metades se juntam; uma linha dourada liga o menino à bebê.
  cena(T(49, 27), T(50, 0), { fov: 30 }, (c) => { const M = metades(c, '#2A1E16'); const lin = tela(.32, .22, 1024); lin.material.transparent = true; lin.rotation.x = -PI / 2; lin.position.y = .004; c.add(lin);
    return (t, k, cm) => { const a = smooth(clamp(k * 2.5)); M.pos(lerp(.08, 0, a)); const l = smooth(clamp((t - T(49, 33)) / 1.2));
      lin.paint('l' + Math.round(l * 40), (x, w, h) => { x.clearRect(0, 0, w, h); if (l <= 0) return; const P0 = [w * .78 + 30, h * .5], P1 = [w * .45 + 30, h * .52]; x.strokeStyle = '#FFD24A'; x.lineWidth = 10; x.shadowColor = '#FFE08A'; x.shadowBlur = 30; x.beginPath(); x.moveTo(...P0); const cx = (P0[0] + P1[0]) / 2, cy = h * .2; const n = 40; for (let i = 1; i <= n * l; i++) { const u = i / n; x.lineTo((1 - u) * (1 - u) * P0[0] + 2 * (1 - u) * u * cx + u * u * P1[0], (1 - u) * (1 - u) * P0[1] + 2 * (1 - u) * u * cy + u * u * P1[1]); } x.stroke(); });
      cam(cm, [[0, [0, .2, .16]], [1, [0, .36, .2]]], [0, 0, 0], k, 0, .05); return { focus: .3, range: .3, bloom: .3 + l * .4, flash: tremor(t, T(49, 34), .3) }; }; }),
];
