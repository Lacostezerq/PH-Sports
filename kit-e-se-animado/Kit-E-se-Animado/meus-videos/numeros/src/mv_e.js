// BLOCO E — "tem gente assistindo", a revelação da avó (flashback de 1974: a princesa quebrando o zero), o imperador preso no universo 5,
// a chamada final (SIM ou NÃO, like, inscreve) e a rachadurinha na janela antes do preto (linhas 36 a 45).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, clamp, lerp, smooth, sprite, P, PM, seq, F, move, orbita, G, andar, correr, sentar, sentado,
  ss, treme, pular, ofego, FLASH74, PAL, AVO, COR_PULO, hudEm } from './mv_comum.js';
import { sala, SOFA_H, avSentada, closeCtrl, palcoC, tela, naMaoDe, poeiraPouso, queda } from './mv_base.js';
import { pal } from './mv_c.js';
import { u5 } from './mv_d.js';
import * as L from './mv_lugares.js';
import * as E from './mv_elenco.js';
import * as X from './mv_pecas.js';
import * as TL from './mv_telas.js';

const PI = Math.PI;
const FIM = 489.9;
const PALACIO = { on: 1, bat: 99, min: 59, sinal: 5 };
const ZERADO = { on: 0, bat: 0, min: 0, sinal: 0 };
function comCtrl(c, k, rot = [-1.25, 0, 0], off = [0, -.06, .035], zero = 'rachado', lado = 'R') { const ct = X.controle({ zero }); const up = naMaoDe(c, k, ct, lado, off, rot); return { ct, up }; }

// ------------------------------------------------------------------ sala da avó (Guilherme com sal no cabelo; o controle azul no bolso)
/** o.sofa: o Guilherme sentado no sofá ao lado da avó (o controle azul aparece no bolso). Fora do sofá o controle fica guardado (invisível). */
function salaE(a, b, fn, o = {}) { return sala(a, b, (Q) => { const az = X.controle({ zero: 'azul' }); Q.c.add(az); Q.az = az; Q.e = { tv: 1, abre: 0, violeta: 0 };
  Q.bolso = () => { Q.gu.root.updateWorldMatrix(true, true); az.position.copy(Q.gu.root.localToWorld(new THREE.Vector3(.15, .36, .2))); az.quaternion.copy(Q.gu.root.quaternion); az.rotateX(-1.2); };
  const U = fn(Q); return (t, k, cm, u) => { if (o.sofa) sentar(Q.gu, -.5, -1.55, .15, SOFA_H); const r = U(t, k, cm, u) || {}; if (!Q.azSolto) { az.visible = !!o.sofa; if (o.sofa) Q.bolso(); } az.upd(t, PALACIO); return r; }; }, { guDef: E.GUI_SAL, gu: o.gu || [-1.1, .4, .5] }); }
const guSofa = (Q, t, extra = {}, emo = 'feliz', o = {}) => { Q.gu.pose(sentado(soma({ shL: [30, 10], elL: 40, shR: [30, 10], elR: 40 }, vivoS(t, 1, .6), extra))); rosto(Q.gu, null, t, emo, o); };

// ------------------------------------------------------------------ flashback 1974: o corredor do palácio à noite, a princesa jovem fugindo
function corredor(a, b, fn) { return cena(a, b, { fov: 44, bg: '#000' }, (c) => { const S = L.palacio(c, { noite: true }); const lua = new THREE.DirectionalLight('#9AB0FF', 1.4); lua.position.set(-6, 8, 4); c.add(lua); c.add(new THREE.HemisphereLight('#4A5A8A', '#1A1020', .6));
  const pr = ator(c, E.PRINCESA, 2.4, 6, PI); const cp = comCtrl(c, pr, [-1.25, 0, 0], [0, -.06, .035], 'azul'); const pedra = new THREE.Mesh(new THREE.DodecahedronGeometry(.22, 0), new THREE.MeshToonMaterial({ color: '#9A94A0' })); pedra.position.set(2.4, .14, -4.15); pedra.scale.set(1.3, .7, 1); c.add(pedra);
  const gd = [0, 1, 2].map((i) => ator(c, E.GUARDA(i), 1.2 + i * 1.1, 14, PI)); const tocha = new THREE.PointLight('#FFB060', 0, 14, 1.6); tocha.position.set(2.4, 2.4, 12); c.add(tocha); const fa = []; for (let i = 0; i < 16; i++) { const s = sprite(i % 2 ? '#FFE8A0' : '#FFFFFF', .04, 0); c.add(s); fa.push(s); }
  const Q = { S, pr, cp, pedra, gd, tocha, fa, c }; const U = fn(Q); return (t, k, cm, u) => { const r = U(t, k, cm, u) || {}; cp.up(); cp.ct.upd(t, PALACIO); S.upd(t); return { ...FLASH74, ...r }; }; }); }
/** A princesa ajoelhada batendo o controle na pedra (f: força de 0 a 1). Retorna se bateu agora (pra faísca). */
function bate(Q, t, f = 1) { const ciclo = (t * (1.6 + f)) % 1; const ar = Math.sin(ciclo * PI); Q.pr.root.position.set(2.4, 0, -3.6); Q.pr.root.rotation.y = PI;
  Q.pr.pose(soma(G.ajoelhado, { shR: [60 + 110 * ar * f, 10], elR: 20, lean: 24 + 10 * (1 - ar), headX: 20 }, treme(t, .3 * f))); rosto(Q.pr, null, t, 'bravo', { look: [0, -.6] }); return ciclo > .92; }
function faisca(Q, t, on) { const p = Q.pedra.position; Q.fa.forEach((s, i) => { const f = (t * 3 + i / 16) % 1; s.position.set(p.x + Math.sin(i * 2.1) * f * .5, p.y + .3 + f * .4 - f * f * .5, p.z + Math.cos(i * 1.3) * f * .5); s.material.opacity = on ? (1 - f) * .9 : 0; }); }

export const BLOCO_E = seq([
  // ===== GUILHERME: "Narrador, é o meu universo?" — sentado no tapete, ofegante, sal no cabelo, olhando pra cima
  [F(36, 0), (a, b) => salaE(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(-1.1, 0, .4); Q.gu.root.rotation.y = .5; fala(Q.gu, 'gu', t, 'preocupado', soma(G.sentadoChao, { lean: -20, headX: -40, shL: [-40, 30], shR: [-40, 30] }, ofego(t, 1.2)), 1.2, { look: [0, .9] });
    Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'neutro', { look: [-.5, -.2] }); const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + .5, f[1] + 1.4, f[2] + .7], [f[0] + .4, f[1] + 1.2, f[2] + .5], f, f, k); return {}; })],
  // NARRADOR: "Tem gente assistindo" — a câmera se afasta (na tela vira a tela de um celular cheio de balões CASA)
  [F(37, 0), (a, b) => salaE(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(-1.1, 0, .4); Q.gu.root.rotation.y = .5; Q.gu.pose(soma(G.sentadoChao, { headX: -30 }, ofego(t, .6))); rosto(Q.gu, null, t, 'surpreso', { look: [0, .8] });
    Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'neutro', { look: [-.5, -.2] }); move(cm, [-.9, 1.6, 1.0], [-.2, 2.3, 2.0], [-1.1, .6, .2], [-.6, .6, -.6], k); return {}; })],
  // "e eles comentaram": os balões estouram como fogos em volta dele
  [F(37, 'e eles comentaram'), (a, b) => salaE(a, b, (Q) => { const fg = []; for (let i = 0; i < 40; i++) { const s = sprite(['#FFD23A', '#7AF0FF', '#FF8AC8', '#9AFF8A'][i % 4], .05, 0); Q.c.add(s); fg.push(s); } return (t, k, cm, u) => { Q.gu.root.position.set(-1.1, 0, .4); Q.gu.root.rotation.y = .5;
    Q.gu.pose(soma(G.sentadoChao, { headX: -20, headY: 30 * Math.sin(t * 1.5) }, vivo(t, 1, .5))); rosto(Q.gu, null, t, 'feliz', { look: [Math.sin(t * 1.5), .6] }); Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'neutro');
    fg.forEach((s, i) => { const c0 = i % 5, f = ((u - c0 * .25) * .9) % 1; const ok = u > c0 * .25; const a2 = i * 2.4; s.position.set(-1.1 + Math.cos(a2) * (.4 + c0 * .15) + Math.cos(a2) * f * .5, 1.5 + c0 * .12 + Math.sin(a2) * f * .5 - f * f * .3, .4 + Math.sin(a2 * 1.3) * .5); s.material.opacity = ok ? (1 - f) : 0; });
    const f = P(Q.gu, 0, .1, 0); move(cm, [f[0] + 1.1, f[1] + .3, f[2] + 1.3], [f[0] + .9, f[1] + .25, f[2] + 1.0], [f[0], f[1] + .2, f[2]], [f[0], f[1] + .1, f[2]], k); return { bloom: .45 }; }; })],
  // GUILHERME: "Vocês existem, eu tô em casa" — olha pra câmera de olhos marejados, rindo
  [F(38, 0), (a, b) => salaE(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(-1.1, 0, .4); Q.gu.root.rotation.y = .5; fala(Q.gu, 'gu', t, 'feliz', soma(G.sentadoChao, { lean: 6, shL: [40, 20], elL: 50, shR: [40, 20], elR: 50 }, { bob: Math.abs(Math.sin(t * 8)) * .015 }), 1.2, { look: [0, 0] });
    Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'feliz', { look: [-.5, -.2] }); const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + 1.6, f[1] + .2, f[2] + 1.05], [f[0] + 1.45, f[1] + .15, f[2] + .95], f, f, k); return {}; })],
  // "valeu, de verdade": coração com as mãos
  [F(38, 'valeu'), (a, b) => salaE(a, b, (Q) => (t, k, cm, u) => { Q.gu.root.position.set(-1.1, 0, .4); Q.gu.root.rotation.y = .5; const co = ss(u, 0, .4); fala(Q.gu, 'gu', t, 'feliz', soma(G.sentadoChao, { shL: [lerp(40, 85, co), lerp(20, -28, co)], shR: [lerp(40, 85, co), lerp(20, -28, co)], elL: lerp(50, 100, co), elR: lerp(50, 100, co), headZ: 8 }), .8, { look: [0, 0] });
    Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'feliz'); const f = P(Q.gu, 0, -.15, 0); move(cm, [f[0] + 1.5, f[1] + .15, f[2] + 1.15], [f[0] + 1.4, f[1] + .12, f[2] + 1.0], f, f, k); return { bloom: .4 }; })],

  // ===== NARRADOR: "No sofá, a dona Cidinha olhou pro controle do palácio aparecendo no bolso do neto"
  [F(39, 0), (a, b) => salaE(a, b, (Q) => (t, k, cm) => { guSofa(Q, t, {}, 'cansado', { look: [0, 0] }); Q.av.pose(avSentada(t, { headY: -30 })); rosto(Q.av, null, t, 'desconfiado', { look: [-.8, -.6] });
    move(cm, [-.4, 1.15, .7], [-.2, 1.05, .45], [-.15, .7, -1.6], [-.1, .7, -1.6], k); return {}; }, { sofa: true })],
  // close: o controle de zero azul aparecendo no bolso
  [F(39, 0) + 2.2, (a, b) => salaE(a, b, (Q) => (t, k, cm) => { guSofa(Q, t, {}, 'cansado'); Q.av.pose(avSentada(t)); const p = Q.az.position; move(cm, [p.x + .25, p.y + .12, p.z + .45], [p.x + .18, p.y + .08, p.z + .32], [p.x, p.y, p.z], [p.x, p.y, p.z], k, { ease: 'out' }); return {}; }, { sofa: true })],
  // "olhou pro cabelo dele cheio de sal": ela tira um grãozinho de sal com dois dedos
  [F(39, 'olhou pro cabelo'), (a, b) => salaE(a, b, (Q) => { const gr = sprite('#FFFFFF', .02, 1); Q.c.add(gr); return (t, k, cm, u) => { const r = ss(u, .2, .8), vo = ss(u, 1.3, .7);
    guSofa(Q, t, { headZ: -10 }, 'desconfiado', { look: [.6, .3] }); Q.av.pose(avSentada(t, { shR: [lerp(38, 120, r * (1 - vo * .6)), lerp(10, -45, r)], elR: lerp(70, 40, r), headY: -25 })); rosto(Q.av, null, t, 'desconfiado', { look: [-.7, .2] });
    const m = PM(Q.av, 'R'); const h = P(Q.gu, 0, .2, 0); gr.position.set(...(u < 1.2 ? h : m)); gr.material.opacity = u > 1.0 ? 1 : 0;
    move(cm, [-.05, 1.35, .35], [-.05, 1.3, .2], [-.15, 1.05, -1.55], [-.1, 1.05, -1.55], k); return {}; }; }, { sofa: true })],
  // "e passou o dedo na pinta do próprio queixo": câmera lenta no dedo na pinta
  [F(39, 'e passou o dedo'), (a, b) => salaE(a, b, (Q) => (t, k, cm, u) => { const d = ss(u, .1, .6); guSofa(Q, t, {}, 'desconfiado', { look: [.6, 0] }); Q.av.pose(avSentada(t, { shL: [lerp(38, 95, d), lerp(10, -30, d)], elL: lerp(70, 135, d), headX: -4 })); rosto(Q.av, null, t, 'neutro', { look: [0, 0] });
    const f = P(Q.av, 0, -.08, 0); move(cm, [f[0] + .1, f[1] + .02, f[2] + .6], [f[0] + .06, f[1] + .02, f[2] + .45], f, f, k, { ease: 'out' }); return {}; }, { sofa: true })],
  // AVÓ: "Eu quebrei o meu zero em 1974" — FLASH: a pinta da princesa no quadro, as duas se sobrepondo
  [F(40, 0), (a, b) => pal(a, b, (Q) => (t, k, cm, u) => { Q.domSentado = false; Q.dom.place(0, -10.6, 0, 0); move(cm, [.03, 5.36, -16.75], [0, 5.37, -16.95], [0, 5.37, -17.9], [0, 5.37, -17.9], k); return { flash: u < .15 ? (1 - u / .15) * .7 : 0, sep: .3 }; })],
  // FLASHBACK 1974: a princesa jovem de vestido branco correndo no corredor do palácio à noite, ajoelha e bate o controle numa pedra
  [F(40, 0) + 1.3, (a, b) => corredor(a, b, (Q) => (t, k, cm, u) => { const z = lerp(6, -3.6, ss(u, 0, 1.0)); Q.pr.root.position.set(2.4, 0, z); Q.pr.root.rotation.y = PI;
    if (u < 1.0) Q.pr.pose(correr(t, 3)); else { bate(Q, t, .8); faisca(Q, t, Math.sin(t * 30) > .3); }
    rosto(Q.pr, null, t, 'bravo', { look: [0, -.3] }); Q.gd.forEach((g) => g.root.position.z = 30); move(cm, [4.0, 1.2, z - 3.2], [3.6, .9, -6.2], [2.4, .9, z], [2.4, .5, -3.8], k); return { flash: u < .1 ? .6 : 0 }; })],
  // "pra ninguém conseguir me levar de volta": ela olha pra trás — sombras de guardas se aproximando — e bate mais forte
  [F(40, 'pra ninguem'), (a, b) => corredor(a, b, (Q) => (t, k, cm, u) => { Q.tocha.intensity = 6; Q.gd.forEach((g, i) => { g.root.position.set(1.2 + i * 1.1, 0, lerp(14, 8, clamp(u / 2.4))); g.root.rotation.y = PI; g.pose(correr(t, 2.4 + i * .2)); rosto(g, null, t, 'bravo'); });
    if (u < 1.0) { Q.pr.root.position.set(2.4, 0, -3.6); Q.pr.root.rotation.y = PI - 2.4 * ss(u, .1, .3); Q.pr.pose(soma(G.ajoelhado, { headY: -40 })); rosto(Q.pr, null, t, 'medo', { look: [-.6, 0] }); } else { bate(Q, t, 1.2); faisca(Q, t, Math.sin(t * 34) > 0); }
    const f = P(Q.pr, 0, 0, 0); move(cm, [f[0] + 1.0, f[1] + .95, f[2] - 2.6], [f[0] + .9, f[1] + .9, f[2] - 2.3], [f[0], f[1] + .3, f[2] + 2], [f[0], f[1] + .25, f[2] + 1.6], k); return {}; })],
  // close no zero rachando com faísca
  [F(40, 'pra ninguem') + 2.0, (a, b) => closeCtrl(a, b, { zero: 'rachado', faisca: true, estado: PALACIO, rx: -.4, ry: .2, rz: .3, fundo: '#05060E', rim: '#9AB0FF', fx: { ...FLASH74, flash: 0 },
    cam: (cm, k) => move(cm, [.0, -.03, .22], [0, -.05, .14], [0, -.058, 0], [0, -.062, 0], k, { treme: .003 }) })],
  // "e agora o outro controle tá na minha casa": o Guilherme tira o controle azul do bolso e mostra
  [F(40, 'e agora o outro'), (a, b) => salaE(a, b, (Q) => (t, k, cm, u) => { const er = ss(u, .2, .7); Q.azSolto = er > .05; guSofa(Q, t, { shR: [lerp(30, 75, er), 0], elR: lerp(40, 60, er) }, 'surpreso', { look: [.3, -.3] }); if (Q.azSolto) { const m = PM(Q.gu, 'R'); Q.az.visible = true; Q.az.position.set(m[0], m[1] + .02, m[2] + .04); Q.az.rotation.set(-.4, .3, 0); }
    fala(Q.av, 'av', t, 'neutro', avSentada(t, { headY: -20 }), .8, { look: [-.6, -.3] }); move(cm, [.55, 1.2, .4], [.4, 1.15, .25], [-.05, 1.0, -1.55], [-.1, 1.0, -1.55], k); return {}; }, { sofa: true })],
  // "e o meu bisneto do outro lado tá sem nenhum": FLASH do imperador correndo do dinossauro no universo 5
  [F(40, 'e o meu bisneto'), (a, b) => u5(a, b, (Q) => (t, k, cm, u) => { Q.donoG = 'solto'; Q.donoD = 'solto'; Q.cg.ct.visible = false; Q.cd.ct.visible = false; Q.gu.root.visible = false; Q.dpose = { ergue: .2 + Math.sin(t * 2) * .2 };
    const x = Q.hp.x + 6 + u * 4; Q.D.g.position.x = x - 15; Q.D.anda(x - 15, t); Q.dom.root.position.set(x, 0, -3.6); Q.dom.root.rotation.y = PI / 2; Q.dom.pose(soma(correr(t, 3.6), { shL: [160, 40], shR: [160, 40] })); rosto(Q.dom, null, t, 'medo', { mouth: { open: 1, round: 1 } }); Q.dom.capa?.vento(t, 2.6, .9);
    move(cm, [x + 4, 1.0, 1.5], [x + 5, 1.0, 1.0], [x - 2, 2.5, -3.6], [x, 2.0, -3.6], k); return { flash: u < .12 ? .6 : 0 }; })],
  // o Guilherme de queixo caído, apontando pra avó e depois pro nada
  [F(40, 'e o meu bisneto') + 2.0, (a, b) => salaE(a, b, (Q) => (t, k, cm, u) => { const ap = u < 1 ? 1 : 0; guSofa(Q, t, { shR: [95, ap ? -20 : 40], elR: 5, headY: ap ? 20 : -30 }, 'surpreso', { mouth: { open: 1, round: .9 }, look: [ap ? .8 : -.6, .1] }); Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'feliz', { look: [0, 0] });
    const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + .3, f[1] + .05, f[2] + 1.1], [f[0] + .25, f[1] + .05, f[2] + .9], f, f, k); return {}; }, { sofa: true })],
  // GUILHERME: "Vó, você é a princesa do quadro?"
  [F(41, 0), (a, b) => salaE(a, b, (Q) => (t, k, cm) => { fala(Q.gu, 'gu', t, 'surpreso', sentado(soma({ shR: [90, -30], elR: 10, shL: [30, 10], elL: 40, lean: 10, headY: 25 }, vivoS(t, 1, .8))), .4, { look: [.8, 0] }); Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'feliz', { look: [-.6, 0] });
    move(cm, [.15, 1.05, -.35], [.05, 1.0, -.5], [-.2, .9, -1.55], [-.2, .9, -1.55], k); return {}; }, { sofa: true })],
  // AVÓ: "Era, Vossa Alteza" — uma pequena reverência com a cabeça
  [F(42, 0), (a, b) => salaE(a, b, (Q) => (t, k, cm, u) => { guSofa(Q, t, {}, 'surpreso', { look: [.8, 0], mouth: { open: .7, round: .8 } }); fala(Q.av, 'av', t, 'feliz', avSentada(t, { headX: 24 * Math.sin(clamp((u - .6) / .9) * PI), headY: -25 }), .8, { look: [-.6, -.2] });
    const f = P(Q.av, 0, 0, 0); move(cm, [f[0] - .2, f[1], f[2] + 1.0], [f[0] - .15, f[1], f[2] + .85], f, f, k); return {}; }, { sofa: true })],
  // "agora esconde isso na gaveta": pega o controle da TV e aumenta a novela, apontando pra cômoda sem olhar
  [F(42, 'agora esconde'), (a, b) => salaE(a, b, (Q) => { const tvc = X.controle({ zero: 'rachado' }); tvc.scale.setScalar(.9); const ut = naMaoDe(Q.c, Q.av, tvc, 'R', [0, -.06, .035], [-1.25, 0, 0]); return (t, k, cm, u) => { guSofa(Q, t, { headY: -30 }, 'desconfiado', { look: [.6, 0] });
    fala(Q.av, 'av', t, 'feliz', avSentada(t, { shR: [70, -5], elR: 50, shL: [80, 60], elL: 5, headY: 10 }), .7, { look: [.1, .2] }); ut(); tvc.upd(t, ZERADO);
    move(cm, [.9, 1.2, .4], [.7, 1.1, .2], [0, .8, -1.3], [.4, .8, -1.0], k); return {}; }; }, { sofa: true })],
  // "embaixo das toalhas": ele guarda o controle azul na gaveta da cômoda
  [F(42, 'embaixo'), (a, b) => salaE(a, b, (Q) => (t, k, cm, u) => { Q.azSolto = true; Q.az.visible = true; const cmd = Q.S.cmd.position; Q.gu.root.position.set(cmd.x - .8, 0, cmd.z); Q.gu.root.rotation.y = PI / 2; Q.gu.pose(soma({ shR: [70 - 20 * ss(u, .6, .6), 0], elR: 30, lean: 12, headX: 20 }, vivo(t, 1, .4))); rosto(Q.gu, null, t, 'desconfiado', { look: [0, -.5] });
    const m = PM(Q.gu, 'R'); Q.az.position.set(m[0] + .05, m[1], m[2]); Q.az.rotation.set(-PI / 2, 0, 0); Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'feliz', { look: [0, .2] });
    move(cm, [cmd.x - 1.9, 1.4, cmd.z + 1.3], [cmd.x - 1.5, 1.2, cmd.z + 1.0], [cmd.x - .4, .8, cmd.z], [cmd.x - .2, .7, cmd.z], k); return {}; })],

  // ===== NARRADOR: "E num universo longe dali, um imperador de coroa torta continuou correndo de um titanossauro na Marginal"
  [F(43, 0), (a, b) => u5(a, b, (Q) => (t, k, cm, u) => { Q.donoG = 'solto'; Q.donoD = 'solto'; Q.cg.ct.visible = false; Q.cd.ct.visible = false; Q.gu.root.visible = false; Q.dpose = { ergue: .3 };
    const x = Q.hp.x + 4 + u * 4.2; Q.D.g.position.x = x - 13; Q.D.anda(x - 13, t); Q.dom.root.position.set(x, 0, -3.6); Q.dom.root.rotation.y = PI / 2; Q.dom.pose(soma(correr(t, 3.6), { shL: [150, 40], shR: [150, 40] })); rosto(Q.dom, null, t, 'medo', { mouth: { open: 1, round: 1 } }); Q.dom.capa?.vento(t, 2.6, .9); Q.dom.coroa.rotation.z = -.35;
    orbita(cm, [x - 5, 3, -3.6], [22, 20], [4, 5], 70, 100, k); return {}; })],
  // a coroa cai e ele volta pra pegar (o titanossauro trotando atrás)
  [F(43, 0) + 3.0, (a, b) => u5(a, b, (Q) => (t, k, cm, u) => { Q.donoG = 'solto'; Q.donoD = 'solto'; Q.cg.ct.visible = false; Q.cd.ct.visible = false; Q.gu.root.visible = false; Q.dpose = { ergue: .3 + .3 * Math.sin(t * 3) };
    const x0 = Q.hp.x + 10; const ida = ss(u, 0, 1.0), volta = ss(u, 1.5, .8); const x = x0 + ida * 3 - volta * 2.2; Q.dom.root.position.set(x, 0, -3.6); Q.dom.root.rotation.y = u < 1.3 ? PI / 2 : -PI / 2; Q.D.g.position.x = x0 - 16 + u * 2; Q.D.anda(x0 - 16 + u * 2, t);
    const pega = u > 2.3 && u < 3.0; Q.dom.pose(pega ? soma(G.pegaChao, { bob: .15 }) : u > 3 ? soma(correr(t, 3.6), { shR: [170, 10], elR: 10 }) : soma(correr(t, 3.4), { shL: [150, 40], shR: [150, 40] })); rosto(Q.dom, null, t, 'medo', { mouth: { open: .8, round: 1 } }); Q.dom.capa?.vento(t, 2.2, .9);
    const cr = Q.dom.coroa, pai = cr.parent; if (u > .5 && u < 2.6) { const q = u - .5; const xc = x0 + 1.5; const y = Math.max(.14, 2.0 - 9 * q * q) + (q > .47 ? Math.abs(Math.sin((q - .47) * 9)) * .15 * Math.exp(-(q - .47) * 4) : 0);
      Q.dom.root.updateWorldMatrix(true, true); const w = new THREE.Vector3(xc + Math.min(q, .47) * .8, y, -3.6); cr.position.copy(pai.worldToLocal(w)); const pq = Math.min(q, .47); cr.rotation.set(pq * 6.68, 0, pq * 4); if (q > .47) cr.rotation.set(.18, q * .5, .12); } else { cr.position.set(0, .54, 0); cr.rotation.set(0, 0, u > 2.6 ? -.45 : 0); }
    move(cm, [x0 + 3.5, 1.1, 0], [x0 + 3.2, 1.0, -.4], [x0 + .5, 1.0, -3.6], [x0 + .5, .9, -3.6], k); return {}; })],
  // "sem controle, sem guarda, preso no único mundo onde ninguém obedece ele": ele grita GUARDAS e só um passarinho responde
  [F(43, 'sem controle'), (a, b) => u5(a, b, (Q) => { const ave = new THREE.Group(); const cp = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 10), new THREE.MeshToonMaterial({ color: '#F2C040' })); cp.scale.set(1.2, 1, 1); ave.add(cp);
    const cb = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshToonMaterial({ color: '#F2C040' })); cb.position.set(.08, .07, 0); ave.add(cb); const bi = new THREE.Mesh(new THREE.ConeGeometry(.02, .06, 6), new THREE.MeshToonMaterial({ color: '#E87A20' })); bi.rotation.z = -PI / 2; bi.position.set(.15, .07, 0); ave.add(bi);
    for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.012, 6, 6), new THREE.MeshBasicMaterial({ color: '#111' })); o.position.set(.11, .1, s * .035); ave.add(o); } Q.c.add(ave);
    return (t, k, cm, u) => { Q.donoG = 'solto'; Q.donoD = 'solto'; Q.cg.ct.visible = false; Q.cd.ct.visible = false; Q.gu.root.visible = false; Q.D.g.visible = false; const x = Q.hp.x + 9;
      Q.dom.root.position.set(x, 0, -2.2); Q.dom.root.rotation.y = .3; const gr = u < 1.6; fala(Q.dom, 'dg', t, gr ? 'bravo' : 'triste', gr ? soma({ shL: [120, 40], shR: [120, 40], elL: 60, elR: 60, lean: -14, headX: -20 }, treme(t, 1)) : soma(G.ombros, vivo(t, 7)), gr ? 1.4 : 0); Q.dom.coroa.rotation.z = -.45; Q.dom.capa?.vento(t, .5);
      const pul = u > 1.7 ? Math.abs(Math.sin((u - 1.7) * 10)) * .05 : 0; ave.position.set(x + .9, .8 + .09 + pul, -.6); ave.rotation.y = -PI / 2 - .4; cb.rotation.z = u > 1.7 ? Math.sin(t * 20) * .3 : 0;
      move(cm, [x + .9, 1.3, 1.8], [x + .7, 1.2, 1.5], [x + .3, 1.2, -1.4], [x + .5, 1.0, -1.0], k); return {}; }; })],

  // ===== GUILHERME (chamada final): "E aí, você desconfiou da vó antes do final?" — em pé na sala, a janela atrás
  [F(44, 0), (a, b) => salaE(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(-1.4, 0, .1); Q.gu.root.rotation.y = PI / 2; fala(Q.gu, 'gu', t, 'desconfiado', soma(G.bracoCruzado, vivo(t, 1, .8)), 1.3, { look: [0, 0] });
    Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'feliz', { look: [0, .2] }); const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + 1.5, f[1] - .1, f[2] + .4], [f[0] + 1.2, f[1] - .1, f[2] + .3], [f[0], f[1] - .15, f[2]], [f[0], f[1] - .1, f[2]], k); return {}; })],
  // "Comenta SIM ou NÃO": aponta pros dois lados (os botões aparecem na tela)
  [F(44, 'comenta sim'), (a, b) => salaE(a, b, (Q) => (t, k, cm, u) => { Q.gu.root.position.set(-1.4, 0, .1); Q.gu.root.rotation.y = PI / 2; const lado = u < .6 ? 'L' : 'R';
    fala(Q.gu, 'gu', t, 'feliz', soma(lado === 'L' ? { shL: [90, 60], elL: 5 } : { shR: [90, 60], elR: 5 }, pular(t, 1.2)), 1.3, { look: [0, 0] }); Q.av.pose(avSentada(t));
    const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + 1.9, f[1] - .2, f[2] - .2], [f[0] + 1.7, f[1] - .2, f[2] - .1], [f[0], f[1] - .3, f[2]], [f[0], f[1] - .3, f[2]], k); return {}; })],
  // "e se você pudesse visitar um universo só, qual seria": os mundos dentro dos números do controle
  [F(44, 'e se voce pudesse'), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaMosaico(x, w, h, t, u, 99), { zoom: .1 })],
  // "o mais doido vira vídeo": ele esfrega as mãos
  [F(44, 'o mais doido'), (a, b) => salaE(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(-1.4, 0, .1); Q.gu.root.rotation.y = PI / 2;
    fala(Q.gu, 'gu', t, 'feliz', soma({ shL: [60, -20], shR: [60, -20], elL: 100 + Math.sin(t * 14) * 8, elR: 100 - Math.sin(t * 14) * 8, lean: 8 }), 1.2, { look: [0, 0] }); Q.av.pose(avSentada(t));
    const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + 1.0, f[1], f[2] + .5], [f[0] + .85, f[1], f[2] + .35], [f[0], f[1] - .1, f[2]], [f[0], f[1] - .1, f[2]], k); return {}; })],
  // "deixa o like pra eu comprar pilha": aponta pra cima (a pilha cai no like, na tela)
  [F(44, 'deixa o like') - .2, (a, b) => salaE(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(-1.4, 0, .1); Q.gu.root.rotation.y = PI / 2;
    fala(Q.gu, 'gu', t, 'feliz', soma({ shR: [165, 20], elR: 5, shL: [40, 10], elL: 30 }, pular(t, 1.4)), 1.3, { look: [0, .3] }); Q.av.pose(avSentada(t));
    const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + 1.6, f[1] - .4, f[2] - .3], [f[0] + 1.4, f[1] - .35, f[2] - .2], [f[0], f[1] - .1, f[2]], [f[0], f[1] - .1, f[2]], k); return {}; })],
  // "e se inscreve": aperta o botão de inscrever com o controle do imperador
  [F(44, 'e se inscreve') - .7, (a, b) => closeCtrl(a, b, { zero: 'azul', n: 1, tp: .3, cor: '#FF3A3A', estado: PALACIO, fundo: '#2A1A10', rim: '#FF6A4A', cam: (cm, k) => move(cm, [.03, .02, .3], [0, .01, .24], [0, .0, 0], [0, 0, 0], k) })],
  // "que agora eu tenho dois controles e nenhum juízo": um controle em cada mão, cara de travessura
  [F(44, 'que agora'), (a, b) => salaE(a, b, (Q) => { const cv = X.controle({ zero: 'rachado' }); const uv = naMaoDe(Q.c, Q.gu, cv, 'L', [0, -.06, .035], [-1.25, 0, 0]); const ua = naMaoDe(Q.c, Q.gu, Q.az, 'R', [0, -.06, .035], [-1.25, 0, 0]);
    return (t, k, cm, u) => { Q.azSolto = true; Q.az.visible = true; Q.gu.root.position.set(-1.4, 0, .1); Q.gu.root.rotation.y = PI / 2; const er = ss(u, .1, .6);
      fala(Q.gu, 'gu', t, 'desconfiado', soma({ shL: [lerp(40, 115, er), 35], shR: [lerp(40, 115, er), 35], elL: 40, elR: 40, headZ: 10 * Math.sin(t * 2) }, vivo(t, 1, .6)), 1.2, { look: [0, 0] }); uv(); ua(); cv.upd(t, ZERADO);
      Q.av.pose(avSentada(t)); const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + 1.3, f[1] - .1, f[2] + .2], [f[0] + 1.05, f[1] - .1, f[2] + .1], [f[0], f[1] - .2, f[2]], [f[0], f[1] - .15, f[2]], k); return {}; }; })],
  // NARRADOR: "Isso vai dar problema" — a janela atrás dele dá uma rachadurinha minúscula e fecha de novo; ele olha pra trás assustado
  [F(45, 0), (a, b) => salaE(a, b, (Q) => { const cv = X.controle({ zero: 'rachado' }); const uv = naMaoDe(Q.c, Q.gu, cv, 'L', [0, -.06, .035], [-1.25, 0, 0]); const ua = naMaoDe(Q.c, Q.gu, Q.az, 'R', [0, -.06, .035], [-1.25, 0, 0]);
    return (t, k, cm, u) => { Q.azSolto = true; Q.az.visible = true; const ab = Math.sin(clamp((u - .5) / 1.1) * PI) * .14; Q.e = { tv: 1, abre: ab, violeta: 1.2 }; Q.gu.root.position.set(-1.4, 0, .1); const vira = ss(u, 1.1, .3); Q.gu.root.rotation.y = PI / 2 + PI * .8 * vira;
      Q.gu.pose(soma({ shL: [70, 35], shR: [70, 35], elL: 40, elR: 40, lean: -6 * vira }, treme(t, .5 * vira))); rosto(Q.gu, null, t, vira > .3 ? 'medo' : 'desconfiado', { look: [0, 0], mouth: vira > .3 ? { open: .8, round: 1 } : undefined }); uv(); ua(); cv.upd(t, ZERADO);
      Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'feliz'); const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + 2.4, f[1] - .2, f[2] - .1], [f[0] + 2.2, f[1] - .15, f[2] - .1], [f[0] - .6, f[1] + .1, f[2]], [f[0] - .7, f[1] + .1, f[2]], k); return {}; }; })],
  // corta pra preto
  [FIM - .9, (a, b) => tela(a, b, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); })],
], FIM);
