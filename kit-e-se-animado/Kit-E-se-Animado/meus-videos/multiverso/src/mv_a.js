// BLOCO A — abertura (rachadura + título), o espectador em risco, Guilherme na janela, a cidade invadida (16:17, 16:18, 16:19),
// "não sai não", a avó Cidinha, o lenço M.A., o controle prateado e as regras (linhas 0 a 8).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, vivoF, clamp, lerp, smooth, easeIO, sprite, P, PM, seq, F, move, orbita, poeira, G, andar, correr, sentado,
  ss, treme, ofego, pular, AVO, SP, MEMO, PAL, hudEm, sentar } from './mv_comum.js';
import { sala, SOFA_H, avSentada, closeCtrl, palcoC, tela, naMaoDe, dedo } from './mv_base.js';
import * as L from './mv_lugares.js';
import * as E from './mv_elenco.js';
import * as X from './mv_pecas.js';
import * as TL from './mv_telas.js';
import { onibus12 } from './tc_lugares.js';

const PI = Math.PI;
const JAN = [-2.5, 1.55, 0];

// ------------------------------------------------------------------ cidade: gente apontando pro céu com celular
function gentePaulista(c, n = 10, x0 = 7.7, seed = 0) { const K = []; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; const k = ator(c, E.GENTE(i + seed), s * (x0 + (i % 3) * .45), -6 - i * 2.4, s > 0 ? -PI / 2 + .4 : PI / 2 - .4, .16); K.push(k); } return K; }
const aponta = (t, i) => (i % 3 === 0 ? soma(G.filmar, vivo(t, i, .6), { headX: -28 }) : i % 3 === 1 ? soma(G.apontar, { shR: [150, 10], headX: -30 }, vivo(t, i, .8)) : soma(G.maosCabeca, { headX: -26 }, vivo(t, i, 1)));
/** Paulista: fn(Q) → U. Q = { S, K (gente), c, e }. */
function paulista(a, b, fn, o = {}) { return cena(a, b, { fov: o.fov || 46, bg: '#000' }, (c) => { const S = L.paulista(c); const K = o.gente === false ? [] : gentePaulista(c, 12);
  const Q = { S, K, c, e: {} }; const U = fn(Q);
  return (t, k, cm, u) => { K.forEach((p, i) => { p.pose(aponta(t, i)); rosto(p, null, t, i % 2 ? 'surpreso' : 'medo', { look: [0, .6] }); }); const r = U(t, k, cm, u) || {}; S.upd(t, Q.e); return { ...SP, ...r }; }; }); }
/** Marginal com o titanossauro parado no trânsito (cauda atravessando a rachadura baixa). Q = { S, D, mot, c }. */
function marginal(a, b, fn, o = {}) { return cena(a, b, { fov: o.fov || 50, bg: '#000' }, (c) => { const S = L.marginal(c, { rachBaixa: [-14, -2], rachRy: PI / 2, livreX: 0 }); const D = X.titanossauro(); c.add(D.g); D.g.position.set(0, 0, 0); D.g.rotation.y = PI / 2;
  const mot = ator(c, E.MOTORISTA, 7.4, 1.4, -PI / 2); const Q = { S, D, mot, c, e: {} }; const U = fn(Q);
  return (t, k, cm, u) => { D.parado(t, Q.dpose || { ergue: .5, vira: Math.sin(t * .6) * .3 }); Q.mot.pose(soma(G.maosCabeca, vivo(t, 2, 1))); rosto(Q.mot, null, t, 'medo', { look: [-.6, .5], mouth: { open: .8, round: .6 } }); const r = U(t, k, cm, u) || {}; S.upd(t, Q.e); return { ...SP, ...r }; }; }); }
/** Viaduto do Chá: carruagem com dois cavalos brancos e o cocheiro, ônibus passando. Q = { S, car, cav, co, bus, gente }. */
function viaduto(a, b, fn, o = {}) { return cena(a, b, { fov: o.fov || 44, bg: '#000' }, (c) => { const S = L.viaduto(c); const car = X.carruagem(); c.add(car); const cav = [0, 1].map(() => { const m = X.cavalo(); c.add(m.g); return m; });
  const co = ator(c, E.COCHEIRO, 0, 0, 0); const onib = [0, 1].map((i) => { const o2 = onibus12(); o2.position.set(i ? -4.1 : 1.6, 0, 0); o2.rotation.y = i ? 0 : PI; c.add(o2); return o2; });
  const gente = [0, 1, 2, 3].map((i) => ator(c, E.GENTE(i + 4), (i % 2 ? 1 : -1) * 7.2, -4 + i * 3, i % 2 ? -PI / 2 : PI / 2, .3)); const Q = { S, car, cav, co, gente, c, onib };
  Q.pos = (z) => { car.position.set(-1.6, 0, z); car.anda(z); cav.forEach((m, i) => { m.g.position.set(-1.6 + (i ? .45 : -.45), 0, z + 3.4); m.anda(z * 1.2, 0); }); co.root.position.set(-1.6, 1.68, z + 1.25); };
  Q.bus = (z1, z2) => { onib[0].position.z = z1; onib[1].position.z = z2; }; Q.bus(-40, 40); const U = fn(Q); return (t, k, cm, u) => { co.pose(sentado(soma({ shL: [60, 10], shR: [60, 10], elL: 40, elR: 40 }, vivoS(t, 1, .8)))); co.sombra.visible = false; gente.forEach((p, i) => { p.pose(soma(G.filmar, vivo(t, i, .6))); rosto(p, null, t, 'surpreso', { look: [i % 2 ? -.6 : .6, 0] }); });
    const r = U(t, k, cm, u) || {}; S.upd(t, {}); return { ...SP, ...r }; }; }); }

// ------------------------------------------------------------------ Guilherme na janela
const guJanela = (Q, t, amp = 1) => { Q.gu.pose(soma({ shL: [62, 8], shR: [62, 8], elL: 30, elR: 30, lean: 8, headX: -10 }, vivo(t, 1, amp))); rosto(Q.gu, null, t, 'surpreso', { look: [0, .4], mouth: { open: .9, round: .8 } }); };
const avCalma = (Q, t, emo = 'neutro', look = [0, .1]) => { Q.av.pose(avSentada(t)); rosto(Q.av, null, t, emo, { look }); };

export const BLOCO_A = seq([
  // TÍTULO: tela preta, estalo de vidro, a rachadura abre de cima a baixo e mostra universos passando (o título sai da fresta na camada de tela)
  [0, (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaTitulo(x, w, h, t, u), { zoom: .12, fx: { bloom: .7, bloomT: .55 } })],
  // "você que tá assistindo esse vídeo": a câmera vira pro espectador — silhueta com celular se desfazendo em pixels
  [F(0, 'voce que ta assistindo'), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaEspectador(x, w, h, t, u), { zoom: .1, fx: { vig: .7 } })],
  // "e o único que pode impedir isso": a cidade escura, o céu começando a rachar
  [F(0, 'e o unico'), (a, b) => paulista(a, b, (Q) => (t, k, cm) => { Q.e = { abre: .6 + .4 * k }; move(cm, [0, 40, 60], [0, 36, 44], [0, 50, -150], [0, 52, -160], k); return { exposure: .75, sat: .9, vig: .7 }; }, { gente: false })],
  // "um entregador de dezenove anos de chinelo": o pé de chinelo azul batendo no chão
  [F(0, 'um entregador'), (a, b) => sala(a, b, (Q) => (t, k, cm, u) => { Q.gu.root.position.set(-1.85, 0, 0); const bate = Math.max(0, Math.sin(t * 9)) ; Q.gu.pose(soma({ shL: [62, 8], shR: [62, 8], elL: 30, elR: 30, lean: 8 }, { knR: bate * 20, hipR: [bate * 12, 0] }, vivo(t, 1, .5))); rosto(Q.gu, null, t, 'surpreso');
    avCalma(Q, t); const p = PR3(Q.gu, -.08, .05, .1); move(cm, [p[0] + .55, .22, p[2] + .7], [p[0] + .45, .18, p[2] + .55], p, [p[0], .08, p[2]], k); return {}; })],
  // "que neste exato momento": Guilherme na janela, boca aberta, luz violeta no rosto
  [F(0, 'que neste exato'), (a, b) => sala(a, b, (Q) => (t, k, cm) => { guJanela(Q, t, 1.2); avCalma(Q, t); Q.e = { violeta: 1.4 }; const f = P(Q.gu, 0, .2, 0); move(cm, [f[0] - .2, f[1] + .02, f[2] + 1.3], [f[0] - .3, f[1], f[2] + .95], [f[0] - .2, f[1], f[2]], [f[0] - .2, f[1], f[2]], k); return {}; })],
  // "pela janela da avó e vendo o céu de São Paulo rachar": por cima do ombro, pela janela, o céu racha ao vivo
  [F(0, 'tá olhando pela janela'), (a, b) => sala(a, b, (Q) => (t, k, cm, u) => { guJanela(Q, t, 1.4); avCalma(Q, t); const r = ss(u, (F(0, 'rachar') - a), .9); Q.e = { abre: .15 + .85 * r, violeta: 1.2 };
    move(cm, [-.9, 1.8, .45], [-1.35, 1.78, .3], [-8, 3.4, -.3], [-9, 4.4, -.2], k, { treme: r > 0 && r < 1 ? .01 : 0, t }); return {}; })],

  // ===== 16:17 — PAULISTA: o céu racha em zigue-zague, dois sóis
  [F(1, 'quatro e dezessete'), (a, b) => paulista(a, b, (Q) => (t, k, cm, u) => { Q.e = { abre: ss(u, .4, 1.2) }; move(cm, [-8, 34, 50], [6, 40, 20], [0, 30, -100], [0, 50, -170], k, { treme: ss(u, .4, .3) * (1 - ss(u, 1.3, .5)) * .03, t }); return {}; })],
  // gente na calçada para e aponta, celulares pra cima
  [F(1, 'atravessa o ceu'), (a, b) => paulista(a, b, (Q) => (t, k, cm) => { Q.e = { abre: 1 }; move(cm, [5.6, 1.2, -1], [4.6, 1.0, -6], [9.5, 2.6, -12], [8, 5, -40], k); return {}; })],
  // "e pela fresta aparece outro céu, com dois sóis": o segundo sol nasce dentro da rachadura
  [F(1, 'e pela fresta'), (a, b) => paulista(a, b, (Q) => (t, k, cm, u) => { Q.e = { abre: 1, sol2: ss(u, F(1, 'dois sois') - a - .6, .8) }; move(cm, [0, 30, 20], [0, 36, 6], [0, 66, -190], [4, 72, -195], k); return {}; })],

  // ===== 16:18 — MARGINAL: câmera baixa entre os carros, a pata pisa e o asfalto racha
  [F(1, 'quatro e dezoito'), (a, b) => marginal(a, b, (Q) => { const pp = []; for (let i = 0; i < 16; i++) { const s = sprite('#D8C8B0', .8, 0); Q.c.add(s); pp.push(s); }
    return (t, k, cm, u) => { const pi = .55; const f = clamp((u - pi) / 1); pp.forEach((s, i) => { const a = i / 16 * PI * 2; s.position.set(1.6 + Math.cos(a) * (1 + f * 3), .3 + f * .6, 2.6 + Math.sin(a) * (1 + f * 3)); s.material.opacity = u > pi ? (1 - f) * .6 : 0; s.scale.setScalar(1 + f * 2); });
      move(cm, [9, .55, 6.5], [8.4, .6, 5.6], [2, 1.2, 2.4], [2, 1.6, 2.4], k, { treme: u > pi ? Math.max(0, .06 - (u - pi) * .05) : 0, t }); return {}; }; })],
  // a câmera sobe pela perna enorme até o titanossauro de pescoço longo olhando o trânsito
  [F(1, 'surge parado'), (a, b) => marginal(a, b, (Q) => (t, k, cm) => { const cab = new THREE.Vector3(); Q.D.cab.getWorldPosition(cab); move(cm, [8, 1.2, 9], [12, 6, 13], [2, 2, 2.4], [cab.x, cab.y - 1, cab.z], k); return {}; })],
  // ele inclina a cabeça, curioso; motorista de boca aberta; a cauda ainda atravessa a rachadura baixa
  [F(1, 'quatro e dezenove') - 1.6, (a, b) => marginal(a, b, (Q) => (t, k, cm) => { Q.dpose = { ergue: .4, vira: .6 * Math.sin(t * .9) }; Q.D.cab.rotation.z = Math.sin(t * 1.2) * .35; orbita(cm, [-2, 5, 0], [30, 26], [7, 9], 30, 55, k); return {}; })],

  // ===== 16:19 — VIADUTO DO CHÁ: a carruagem dourada entre os ônibus
  [F(1, 'quatro e dezenove'), (a, b) => viaduto(a, b, (Q) => (t, k, cm, u) => { Q.pos(lerp(-30, -14, k)); Q.bus(lerp(-2, -40, k), lerp(-50, -20, k)); move(cm, [4, 2.2, 6], [3, 2.6, 2], [-1.6, 1.6, -20], [-1.6, 1.8, -12], k); rosto(Q.co, null, t, 'surpreso', { look: [.6, 0] }); return {}; })],
  // close do cocheiro de peruca branca olhando os ônibus com espanto
  [F(1, 'atravessa o viaduto'), (a, b) => viaduto(a, b, (Q) => (t, k, cm) => { Q.pos(lerp(-6, -2, k)); const f = P(Q.co, 0, .2, 0); rosto(Q.co, null, t, 'medo', { look: [.8, .1], mouth: { open: .7, round: .7 } }); Q.co.headG.rotation.y = .6 + Math.sin(t * 2) * .15;
    move(cm, [f[0] + 1.1, f[1] + .1, f[2] + 1.4], [f[0] + .9, f[1] + .05, f[2] + 1.0], f, f, k); return {}; })],
  // "puxada por dois cavalos brancos": os cascos no asfalto
  [F(1, 'puxada por'), (a, b) => viaduto(a, b, (Q) => (t, k, cm) => { const z = lerp(-4, 4, k); Q.pos(z); rosto(Q.co, null, t, 'surpreso'); move(cm, [1.6, .5, z + 6], [1.4, .6, z + 4.6], [-1.6, .9, z + 3.4], [-1.6, 1, z + 3.4], k); return {}; })],
  // "no meio dos ônibus": gente tirando foto, carruagem passando
  [F(1, 'no meio dos onibus'), (a, b) => viaduto(a, b, (Q) => (t, k, cm) => { Q.pos(lerp(2, 8, k)); Q.bus(lerp(30, 0, k), lerp(-10, 14, k)); rosto(Q.co, null, t, 'surpreso', { look: [-.6, 0] }); move(cm, [-6.2, 1.7, 12], [-6, 1.8, 14], [-1.6, 1.4, 4], [-1.6, 1.4, 8], k); return {}; })],

  // ===== "Ó, não sai não, sério": Guilherme vira da janela pra câmera, cola o rosto na lente, mãos pedindo calma
  [F(2, 0), (a, b) => sala(a, b, (Q) => (t, k, cm, u) => { const v = ss(u, .1, .5); Q.gu.root.rotation.y = lerp(-PI / 2, PI / 2 - .1, v); Q.gu.root.position.set(lerp(-1.84, -1.8, v), 0, 0);
    fala(Q.gu, 'gu', t, 'medo', soma(G.maosFrente, { shL: [88, 12], shR: [88, 12], elL: 30, elR: 30, lean: 12 + 6 * Math.sin(t * 6) }), 1.4); avCalma(Q, t); const f = P(Q.gu, 0, .2, 0); move(cm, [f[0] + 1.1, f[1], f[2] + .3], [f[0] + .55, f[1], f[2] + .15], f, f, k, { ease: 'out' }); return {}; })],
  // "você vai entender por que você precisa ficar": atrás dele, pela janela, o céu rachado brilhando
  [F(2, 'voce vai entender'), (a, b) => sala(a, b, (Q) => (t, k, cm) => { Q.gu.root.rotation.y = PI / 2 - .2; Q.gu.root.position.set(-1.6, 0, .4); fala(Q.gu, 'gu', t, 'preocupado', soma(G.desculpa, { lean: 6 }), 1.6); avCalma(Q, t);
    const f = P(Q.gu, 0, .1, 0); move(cm, [f[0] + 2.2, 1.45, f[2] + .9], [f[0] + 1.8, 1.4, f[2] + .6], [f[0] - .5, f[1], f[2] - .1], [f[0] - .7, f[1] + .1, f[2] - .1], k); return {}; })],

  // ===== A AVÓ: sala com papel verde florido, ela calma vendo novela, o neto surtando na janela
  [F(3, 0), (a, b) => sala(a, b, (Q) => (t, k, cm) => { guJanela(Q, t, 2); Q.gu.pose(soma(G.maosCabeca, pular(t, 1.5))); avCalma(Q, t, 'neutro', [0, .1]); move(cm, [2.1, 1.9, 2.0], [1.4, 1.6, 1.2], [-.4, .9, -1], [.1, .9, -1.6], k); return {}; })],
  // "oitenta e um anos": ficha (tela) — ela toma um gole de café
  [F(3, 'oitenta e um'), (a, b) => sala(a, b, (Q) => { const xi = X.xicara(); const up = naMaoDe(Q.c, Q.av, xi, 'R', [0, -.05, .04]); return (t, k, cm, u) => { const go = Math.sin(clamp(u / 1.2) * PI); Q.av.pose(sentado(soma({ shL: [30, 10], elL: 60, shR: [40 + go * 40, -10], elR: 80 + go * 50, headX: -go * 8 }, vivoS(t, 4, .4)))); rosto(Q.av, null, t, 'feliz', { look: [.3, .1] }); up(); guJanela(Q, t);
    const f = P(Q.av, 0, .15, 0); move(cm, [f[0] + .7, f[1], f[2] + 1.6], [f[0] + .45, f[1], f[2] + 1.2], f, f, k); return {}; }; })],
  // "Vossa Alteza" — FLASH: o Guilherme bebê no colo dela, e ela fazendo reverência com a cabeça
  [F(3, 'vossa alteza'), (a, b) => sala(a, b, (Q) => { const bb = ator(Q.c, { ...E.GUI, cabelo: 'careca', camisa: '#F4F1EA', calca: '#F4F1EA', estampa: null, escala: .32 }, 0, 0, 0); return (t, k, cm, u) => { Q.av.pose(avSentada(t, { shL: [70, -20], shR: [70, -20], elL: 90, elR: 90, headX: 22 * Math.sin(clamp(u / .8) * PI) })); rosto(Q.av, null, t, 'feliz', { look: [0, -.6] });
    const m = PM(Q.av, 'L', .1, 0, .05); bb.root.position.set(m[0] + .08, m[1] - .12, m[2] + .02); bb.root.rotation.set(0, PI / 2, PI / 2 - .3); bb.sombra.visible = false; bb.pose({ shL: [40, 20], shR: [60, 20], elL: 40, elR: 40 }); rosto(bb, null, t, 'feliz');
    const f = P(Q.av, 0, .05, 0); move(cm, [f[0] + .5, f[1], f[2] + 1.3], [f[0] + .4, f[1], f[2] + 1.15], f, f, k); return { ...MEMO, flash: u < .12 ? (1 - u / .12) * .8 : 0 }; }; }, { semGu: true })],
  // "desde que ele nasceu, e nunca explicou por quê": de volta, ela sorri de canto
  [F(3, 'desde que ele'), (a, b) => sala(a, b, (Q) => (t, k, cm) => { avCalma(Q, t, 'desconfiado', [.6, .2]); Q.gu.pose(soma(G.assustado, treme(t, 1.5))); rosto(Q.gu, null, t, 'medo', { look: [.4, .4] });
    orbita(cm, [.35, .95, -1.6], [2.4, 2.0], [.6, .5], 30, 5, k); return {}; })],
  // "ela não se assustou": ela olha pela janela sem piscar, o Guilherme surtando ao fundo
  [F(3, 'ela nao se'), (a, b) => sala(a, b, (Q) => (t, k, cm) => { Q.av.pose(avSentada(t, { headY: -38 })); rosto(Q.av, null, t, 'neutro', { look: [-.8, .3], blink: 0 }); Q.gu.root.position.set(-1.7, 0, .6); Q.gu.root.rotation.y = .3; Q.gu.pose(soma(G.maosCabeca, pular(t, 2))); rosto(Q.gu, null, t, 'medo', { mouth: { open: 1, round: .8 } });
    const f = P(Q.av, 0, .15, 0); move(cm, [f[0] - .6, f[1], f[2] + 1.4], [f[0] - .5, f[1], f[2] + 1.15], [f[0] - .1, f[1], f[2]], [f[0], f[1], f[2]], k); return {}; })],
  // "ela desligou a novela": close no dedo dela no botão — a TV apaga num pontinho branco
  [F(3, 'ela desligou'), (a, b) => sala(a, b, (Q) => (t, k, cm, u) => { Q.e = { tv: 1 - clamp((u - .45) / .5) }; avCalma(Q, t); const tv = Q.S.tv.position; move(cm, [tv.x + .3, tv.y + .32, tv.z - 1.3], [tv.x + .1, tv.y + .3, tv.z - .95], [tv.x, tv.y + .3, tv.z], [tv.x, tv.y + .3, tv.z], k); return {}; })],

  // AVÓ: "Ele tá chamando o outro controle, Vossa Alteza" — ela se levanta devagar, ajeita o óculos, metade do rosto em luz violeta
  [F(4, 0), (a, b) => sala(a, b, (Q) => (t, k, cm, u) => { Q.e = { tv: 0, violeta: 2.2 }; // levanta de verdade: inclina pra frente, as pernas esticam e o quadril sobe do assento até ficar em pé na frente do sofá (sem atravessar nada)
    const ap = ss(u, .1, .6), e = ss(u, .5, .9), ys = SOFA_H + .12 - .28 * Q.av.root.scale.x; Q.av.place(.35, lerp(-1.5, -1.1, e), lerp(ys, 0, e), 0); Q.av.sombra.visible = e > .9;
    Q.av.pose(soma({ hipL: [88 * (1 - e), 6], hipR: [88 * (1 - e), 6], knL: 88 * (1 - e), knR: 88 * (1 - e), lean: 4 + 30 * ap * (1 - e) + 6 * e, shL: [lerp(38, 10, e), 10], elL: lerp(70, 20, e), shR: [lerp(38, 120, ap), lerp(10, -6, e)], elR: lerp(70, 140, ap) }, vivoS(t, 4, .4))); rosto(Q.av, 'av', t, 'preocupado', { look: [-.5, .2] }); Q.gu.pose(soma(G.assustado, vivo(t, 1, 1))); rosto(Q.gu, null, t, 'surpreso', { look: [.6, 0] });
    const f = P(Q.av, 0, .15, 0); move(cm, [f[0] + .2, f[1] - .05, f[2] + 1.5], [f[0] + .1, f[1], f[2] + 1.2], f, f, k); return { exposure: .95 }; })],
  // "terceira gaveta da cômoda, embaixo das toalhas": a câmera desliza até a cômoda de madeira escura
  [F(4, 'terceira gaveta'), (a, b) => sala(a, b, (Q) => (t, k, cm, u) => { Q.e = { tv: 0, violeta: 1.8 }; Q.av.place(.35, -1.1, 0, -.6); Q.av.sombra.visible = true; fala(Q.av, 'av', t, 'neutro', soma(G.apontar, { shR: [86, -40] }), .6); rosto(Q.av, 'av', t, 'neutro', { look: [.6, 0] });
    Q.gu.root.position.set(lerp(-1.4, 1.22, ss(u, .4, 2.2)), 0, lerp(.2, -.1, k)); Q.gu.root.rotation.y = PI / 2; Q.gu.pose(u < 2.6 ? soma(andar(t, { f: 2 }), {}) : soma(G.pegaChao, { lean: 20 })); rosto(Q.gu, null, t, 'preocupado', { look: [0, 0] }); if (u > 2.6) Q.S.cmd.abre?.(clamp((u - 2.6) / .6), 2);
    const cmd = Q.S.cmd.position; move(cm, [cmd.x - 2.2, 1.5, cmd.z + 1.7], [cmd.x - 1.3, 1.15, cmd.z + 1.35], [cmd.x - 1, .9, cmd.z - .2], [cmd.x, .6, cmd.z], k); return {}; })],

  // ===== "Dentro de um lenço bordado com uma coroa e as letras M A": close nas mãos desembrulhando o lenço (LUPA nas letras)
  [F(5, 0), (a, b) => palcoC(a, b, (c) => { const le = X.lenco(); c.add(le); le.rotation.x = -1.1; const ct = X.controle({ zero: 'rachado' }); ct.rotation.set(-PI / 2, 0, .3); ct.position.set(0, -.005, 0); ct.scale.setScalar(.85); c.add(ct);
    const mL = new THREE.Group(), mR = new THREE.Group(); for (const m of [mL, mR]) { m.add(new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshToonMaterial({ color: '#C99872' }))); m.children[0].scale.set(1.2, .5, 1); c.add(m); }
    return (t, k, cm, u) => { const ab = ss(u, .5, 1.6); le.dobra?.(ab, t); mL.position.set(-.18 - ab * .1, .04, .05 + ab * .03); mR.position.set(.18 + ab * .1, .04, .05 - ab * .02); ct.visible = ab > .6; ct.upd(t, { on: 0 }); move(cm, [0, .62, .36], [0, .5, .28], [0, 0, 0], [0, 0, -.02], k); return { tint: '#FFF0E0' }; }; }, { bloom: .4 })],
  // "um controle remoto prateado, pesado, sem marca": gira em 360 graus brilhando como joia
  [F(5, 'um controle remoto'), (a, b) => closeCtrl(a, b, { giro: true, joia: true, semMao: true, estado: { on: 0 }, cam: (cm, k) => move(cm, [0, .02, .55], [0, .02, .44], [0, 0, 0], [0, 0, 0], k) })],
  // "e o zero rachado no meio, como se alguém tivesse batido nele com um martelo": zoom no zero rachado em Y, faísca saindo
  [F(5, 'e o zero rachado'), (a, b) => closeCtrl(a, b, { semMao: true, faisca: true, estado: { on: 0 }, rx: 0, ry: 0, rz: 0, cam: (cm, k) => move(cm, [.02, -.04, .3], [0, -.06, .1], [0, -.05, 0], [0, -.062, 0], k, { ease: 'out' }) })],

  // AVÓ: "Presta atenção que eu só falo uma vez": dedo levantado, séria
  [F(6, 0), (a, b) => sala(a, b, (Q) => (t, k, cm) => { Q.e = { tv: 0, violeta: 1.4 }; Q.av.place(.6, -.3, 0, -PI / 2 + .3); Q.av.sombra.visible = true; fala(Q.av, 'av', t, 'bravo', soma({ shR: [130, 10], elR: 120 }), .5); Q.gu.root.position.set(-.6, 0, .2); Q.gu.root.rotation.y = PI / 2 - .3; Q.gu.pose(soma(G.carregaFrente, vivo(t, 1, .8))); rosto(Q.gu, null, t, 'surpreso', { look: [.3, .2] });
    const f = P(Q.av, 0, .12, 0); move(cm, [f[0] - .9, f[1] + .05, f[2] + 1.1], [f[0] - .7, f[1] + .02, f[2] + .8], f, f, k); return {}; })],
  // "cada número leva pra um universo": os números se soltam e flutuam, cada um com um mundo dentro
  [F(6, 'cada numero'), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaNumeros(x, w, h, t, u), { zoom: .06 })],
  // "quem tiver encostando em você pula junto": duas silhuetas sugadas juntas pelo portal
  [F(6, 'quem tiver'), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaEncosta(x, w, h, t, u), { zoom: .08 })],
  // "e o zero fecha as rachaduras e devolve tudo que vazou": zíper + dinossauro miniatura puxado de volta
  [F(6, 'e o zero fecha'), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaZiper(x, w, h, t, u), { zoom: .06 })],
  // "o meu zero tá quebrado, o do outro controle não": os dois controles lado a lado (o outro é só silhueta com o zero azul)
  [F(6, 'o meu zero'), (a, b) => palcoC(a, b, (c) => { const c1 = X.controle({ zero: 'rachado' }); c1.position.x = -.13; c.add(c1); const c2 = X.controle({ zero: 'azul' }); c2.position.x = .13; c.add(c2);
    c2.traverse((m) => { if (m.isMesh && m !== c2.botoes[0]) { m.material = new THREE.MeshToonMaterial({ color: '#30303E', emissive: '#14141E', emissiveIntensity: .5 }); } }); c2.botoes[0].material = [new THREE.MeshBasicMaterial({ color: '#30303E' }), new THREE.MeshBasicMaterial({ color: '#7AC8FF' }), new THREE.MeshBasicMaterial({ color: '#30303E' })];
    const ln = new THREE.Mesh(new THREE.PlaneGeometry(.004, .5), new THREE.MeshBasicMaterial({ color: '#FFFFFF' })); c.add(ln);
    return (t, k, cm) => { c1.upd(t, { on: 0 }); c2.upd(t, { on: 0 }); c1.rotation.y = .25 + Math.sin(t) * .1; c2.rotation.y = -.25 - Math.sin(t) * .1; c2.brilhoZero.material.opacity = .7 + .3 * Math.sin(t * 5); move(cm, [0, .02, .62], [0, .01, .52], [0, 0, 0], [0, 0, 0], k); return {}; }; })],
  // GUILHERME: "Que outro controle, vó?"
  [F(7, 0), (a, b) => sala(a, b, (Q) => (t, k, cm) => { Q.e = { tv: 0 }; Q.gu.root.position.set(-.6, 0, .2); Q.gu.root.rotation.y = PI / 2 - .3; const ct = X.controle(); fala(Q.gu, 'gu', t, 'desconfiado', soma(G.ombros, { shL: [40, 30] }), 1.5); Q.av.place(.6, -.3, 0, -PI / 2 + .3); Q.av.pose(vivoF(t, 4)); rosto(Q.av, null, t, 'neutro');
    void ct; const f = P(Q.gu, 0, .15, 0); move(cm, [f[0] + .9, f[1], f[2] + 1.1], [f[0] + .7, f[1], f[2] + .85], f, f, k); return {}; })],
  // AVÓ: "O do palácio" — ela olha pro chão
  [F(8, 0), (a, b) => sala(a, b, (Q) => (t, k, cm) => { Q.e = { tv: 0, violeta: 1.6 }; Q.av.place(.6, -.3, 0, -PI / 2 + .3); fala(Q.av, 'av', t, 'triste', { headX: 24 }, .3); rosto(Q.av, 'av', t, 'triste', { look: [0, -.8] });
    const f = P(Q.av, 0, .12, 0); move(cm, [f[0] - .6, f[1] - .15, f[2] + .7], [f[0] - .5, f[1] - .15, f[2] + .6], f, f, k); return {}; })],
  // FLASH de meio segundo: um lustre de cristal
  [F(8, 'se as rachaduras') - .5, (a, b) => cena(a, b, { fov: 40, bg: '#000' }, (c) => { const S = L.palacio(c); return (t, k, cm) => { S.upd(t); move(cm, [3.4, 4.2, 4.4], [2.8, 4.5, 3.6], [0, 6.0, 0], [0, 6.1, 0], k); return { ...PAL, flash: k < .2 ? (1 - k / .2) * .5 : 0 }; }; })],
  // "se as rachaduras ficarem abertas uma hora": ampulheta caindo areia rápido
  [F(8, 'se as rachaduras'), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaAmpulheta(x, w, h, t, u), { zoom: .07 })],
  // "e os universos viram um só": círculos coloridos colidindo e virando uma bola cinza única
  [F(8, 'e os universos'), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaColisao(x, w, h, t, u), { zoom: .1 })],
], F(9, 0));

/** Ponto relativo ao pé do personagem (para close no chinelo). */
function PR3(k, x, y, z) { k.root.updateWorldMatrix(true, false); const v = k.root.localToWorld(new THREE.Vector3(x, y, z)); return [v.x, v.y, v.z]; }
export { paulista, marginal, viaduto };
