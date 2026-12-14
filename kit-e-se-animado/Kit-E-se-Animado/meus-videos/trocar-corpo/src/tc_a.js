// BLOCO A — abertura (0 a 30 s) e dia 1 no corpo do Valdir: quarto, banheiro, colega, ônibus e a Bia (até 110.9 s).
import * as THREE from 'three';
import { cena, cam, ator, rosto, clamp, lerp, smooth, easeIO, easeOut, deitado, emPe, fixo, traj, G, soma, vivo, vivoS, andar, correr, sprite, jato, chacoalha,
  D1, D1N, MEMO, almaOn, almaGui, lembraPose, squash, respira, tiraDaFrente } from './tc_comum.js';
import * as L from './tc_lugares.js';
import * as E from './tc_elenco.js';
import { P, PM, PR, vai, mixP, vazioAzul, fechaOlho, meiaNoite, sentado } from './tc_planos.js';
import { alcanca } from './ik.js';
import { acenar, rir, treme } from './mov.js';

const PI = Math.PI;
// ------------------------------------------------------------------ ABERTURA
/** Cabeça flutuando no vazio azul: um ator por vez (troca com "pop"). L = [[t, def, emo]]. */
function rostos(a, b, lista, o = {}) {
  return cena(a, b, { fov: 26, bg: '#020410' }, (c) => { const V = vazioAzul(c); const A = lista.map(([t0, def, emo]) => { const k = ator(c, def, 0, 0, 0); k.root.position.y = 0; k.root.visible = false; k.noChao = true; if (k.sombra) k.sombra.visible = false; return [t0, k, emo]; });
    const flash = sprite('#BFE6FF', 2.5, 0); c.add(flash); const cr = o.racha ? jato(c, [0, 1.2, .3], [0, -.4, .6], { n: 90, cor: '#CFE8FF', size: .05, vel: 2.4, g: 1.6, vida: 2.2, abre: 1.6 }) : null;
    return (t, k, cm, u) => { V(t); let ativo = A[0]; for (const q of A) if (t >= q[0]) ativo = q; A.forEach((q) => { q[1].root.visible = q === ativo; });
      const [t0, kk, emo] = ativo; const dt = t - t0; kk.pose(soma({ shL: [0, 18], shR: [0, 18], elL: 20, elR: 20, knL: 10, knR: 6 }, vivoS(t, 2, .5))); kk.root.position.y = Math.sin(t * 1.1) * .03; kk.root.rotation.y = Math.sin(t * .5) * .12;
      rosto(kk, null, t, emo || 'neutro', { blink: o.olhosFechados ? 1 : 0, look: [0, 0] }); const pop = clamp(dt / .25); const s = dt < .25 ? 1 + Math.sin(pop * PI) * .12 : 1; kk.headG.scale.setScalar(s);
      flash.material.opacity = dt < .2 ? (1 - dt / .2) * .6 : 0; flash.position.copy(new THREE.Vector3(...P(kk, 0, .3, .5)));
      let cx = 0; if (o.racha) { const r = clamp((t - o.racha) / 1.2); kk.root.position.y -= r * r * 1.5; kk.root.rotation.z = r * .6; kk.root.visible = r < .7; cr(t - o.racha); cx = r; }
      const d = lerp(o.d0 || 1.8, o.d1 || 1.35, easeIO(k)); vai(cm, P(kk, -.12 + .24 * k, .3, d), P(kk, .08, .28, d), P(kk, 0, .28, 0), P(kk, 0, .26, 0), 0);
      return { tint: '#C8DCFF', sat: .85, vig: .75, bloom: .55, bloomT: .7, exposure: .95 - cx * .6 }; }; });
}
/** Relógio digital gigante no escuro. */
function relogioVazio(a, b, o = {}) {
  return cena(a, b, { fov: 30, bg: '#020205' }, (c) => { c.add(new THREE.AmbientLight('#FFFFFF', .3)); const r = L.relogioDig(.9, .34); c.add(r); const brilho = new THREE.PointLight('#FF3A2A', 2, 3, 2); brilho.position.set(0, 0, .6); c.add(brilho);
    return (t, k, cm) => { r.set(t < (o.vira ?? 1e9) ? '23:59' : '00:00', '#FF3A2A'); const z = lerp(o.z0 || 2.6, o.z1 || 1.4, easeIO(k)); fixo(cm, [Math.sin(t * .5) * .08, .02, z], [0, 0, 0]); return { vig: .9, bloom: .7, bloomT: .6 }; }; });
}
export const ABERTURA = [
  // 0–2.8 "E se você trocasse de corpo todo dia?": rosto do Guilherme de olhos fechados, flutuando (a linha verde revela — UI)
  rostos(0, 2.8, [[0, E.GUI]], { olhosFechados: true, d0: 2.2, d1: 1.5 }),
  // 2.8–6.0 "O Guilherme trocou, durante seis dias...": corpo inteiro flutuando, câmera girando
  cena(2.8, 6.0, { fov: 34, bg: '#020410' }, (c) => { const V = vazioAzul(c); const g = ator(c, E.GUI, 0, 0, 0); g.noChao = true; if (g.sombra) g.sombra.visible = false;
    return (t, k, cm) => { V(t); g.pose(soma({ shL: [8, 22], shR: [8, 22], elL: 25, elR: 25, knL: 18, knR: 8, hipL: [10, 4], hipR: [4, 4] }, vivoS(t, 1, .6))); g.root.position.y = .3 + Math.sin(t * 1.1) * .05; g.root.rotation.y = t * .25; rosto(g, null, t, 'neutro', { blink: 1 });
      const a = -.6 + k * 1.2; fixo(cm, [Math.sin(a) * 3.2, 1.2, Math.cos(a) * 3.2], [0, 1.0, 0]); return { tint: '#C8DCFF', sat: .85, vig: .75, bloom: .55, bloomT: .7 }; }; }),
  // 6.0–7.8 "seis pessoas diferentes": rosto em close (vai começar a trocar)
  rostos(6.0, 7.8, [[6.0, E.GUI, 'neutro']], { olhosFechados: true, d0: 1.6, d1: 1.25 }),
  // 7.8–16.2: um rosto por palavra (motorista, estagiária, o menino do bullying, a mãe, a médica)
  rostos(7.8, 16.2, [[7.8, E.VALDIR, 'surpreso'], [9.0, E.BIA, 'feliz'], [10.6, E.RAFA, 'bravo'], [12.3, E.SONIA, 'preocupado'], [13.8, E.HELENA, 'sono']], { d0: 1.45, d1: 1.2 }),
  // 16.2–22.2 "e no sexto dia ... nunca conseguia acordar no próprio corpo": volta o Guilherme e racha como vidro (20.7)
  rostos(16.2, 22.2, [[16.2, E.GUI, 'neutro']], { olhosFechados: true, d0: 1.3, d1: 1.7, racha: 20.6 }),
  // 22.2–24.4 "e por que, todo dia, exatamente": relógio 23:59 no escuro
  relogioVazio(22.2, 24.4, { z0: 3.2, z1: 2.4 }),
  // 24.4–27.3 "à meia-noite": vira 00:00 em zoom
  relogioVazio(24.4, 27.3, { vira: 24.55, z0: 2.2, z1: 1.2 }),
  // 27.3–29.3 "ele ouvia o mesmo barulho, um bipe": perfil do Guilherme no escuro, luz verde pulsando dentro da cabeça
  cena(27.3, 30.2, { fov: 26, bg: '#010203' }, (c) => { const V = vazioAzul(c, { amb: .25 }); const g = ator(c, E.GUI, 0, 0, 0); g.noChao = true; const p = sprite('#3AFF6A', .9, 0); c.add(p);
    return (t, k, cm) => { V(t); g.pose(vivoS(t, 1, .3)); rosto(g, null, t, 'neutro', { blink: 1 }); const pu = Math.exp(-((t - 27.3) % 1.0) * 6) * (t < 29.3 ? .35 : 0) + (t > 29.3 ? Math.exp(-(t - 29.3) * 5) * .9 : 0);
      p.position.set(...P(g, 0, .3, 0)); p.material.opacity = pu; vai(cm, P(g, 1.3, .3, .3), P(g, .95, .3, .25), P(g, 0, .3, 0), P(g, 0, .3, 0), k); return { tint: '#B8D0FF', vig: .9, exposure: .7, bloom: .7, bloomT: .55 }; }; }),
];

// ------------------------------------------------------------------ DIA 1: QUARTO E BANHEIRO DO VALDIR
const BED = { x: -.55, z: -.85 };
/** Valdir deitado na cama (cabeça no travesseiro). */
const valdirCama = (c, def = E.VALDIR_CASA) => { const k = ator(c, def, 0, 0, 0); deitado(k, BED.x, .38, BED.z + .62, 0); k.noChao = true; return k; };
const lencol = (c, cor = '#C8703A') => { const l = new THREE.Mesh(new THREE.BoxGeometry(1.42, .2, 1.25), new THREE.MeshToonMaterial({ color: cor })); l.position.set(BED.x, .69, BED.z + .35); c.add(l); return l; };
export const DIA1 = [
  // 30.2–33.5 "dia um, seis da manhã, o Guilherme, dezessete anos": quarto laranja, câmera entra devagar até a cama
  cena(30.2, 33.5, { fov: 44 }, (c) => { const Q = L.quartoValdir(c); Q.relogio.set('06:00'); const v = valdirCama(c); lencol(c);
    return (t, k, cm) => { v.pose(respira(t, 1.4)); rosto(v, null, t, 'sono', { blink: 1 }); traj(cm, [1.5, 1.75, 2.2], [.8, 1.45, 1.2], [-.6, .7, -1.2], [-.6, .65, -1.3], easeIO(k)); return D1; }; }),
  // 33.5–35.6 "abre o olho": close extremo no olho abrindo
  cena(33.5, 35.6, { fov: 22 }, (c) => { const Q = L.quartoValdir(c); const v = valdirCama(c); lencol(c);
    return (t, k, cm) => { v.pose(respira(t)); const ab = clamp((t - 33.9) / .4); rosto(v, null, t, 'surpreso', { blink: 1 - ab, look: [.2, .3] }); vai(cm, P(v, .3, .34, .9), P(v, .24, .33, .72), P(v, .1, .3, .26), P(v, .1, .3, .26), k); return { ...D1, focus: .8, range: .15, blur: 8 }; }; }),
  // 35.6–37.0 "dor nas costas": corpo arqueando, mão nas costas, careta (rosto fora do quadro)
  cena(35.6, 37.0, { fov: 36 }, (c) => { const Q = L.quartoValdir(c); const v = valdirCama(c);
    return (t, k, cm) => { const a = Math.sin(clamp((t - 35.6) / 1.2) * PI); v.pose({ lean: -18 * a, shR: [-40, 30], elR: 110, shL: [30, 30], elL: 30, knL: 30 * a, knR: 10 }); rosto(v, null, t, 'bravo', { mouth: { open: .3, smile: -1 } });
      traj(cm, [.6, 1.3, .4], [.5, 1.25, .2], [-.55, .7, -.2], [-.55, .68, -.35], k); return D1; }; }),
  // 37.0–38.7 "a segunda é um bigode": close na boca, bigode mexendo e nariz franzindo
  cena(37.0, 38.7, { fov: 20 }, (c) => { const Q = L.quartoValdir(c); const v = valdirCama(c); lencol(c);
    return (t, k, cm) => { v.pose({}); const w = Math.sin(t * 14) * .5 + .5; rosto(v, null, t, 'desconfiado', { mouth: { open: .05 + w * .12, round: w, smile: -.3 }, look: [0, -.6] }); v.headG.rotation.z = Math.sin(t * 9) * .03;
      vai(cm, P(v, .06, .1, .85), P(v, .03, .1, .7), P(v, 0, .12, .27), P(v, 0, .12, .27), k); return { ...D1, focus: .85, range: .15, blur: 8 }; }; }),
  // 38.7–41.2 "passa a mão no rosto, tem bigode": a mão sobe, apalpa, para, apalpa de novo, e os olhos arregalam (squash)
  cena(38.7, 41.2, { fov: 30 }, (c) => { const Q = L.quartoValdir(c); const v = valdirCama(c); lencol(c);
    return (t, k, cm) => { const s = clamp((t - 38.8) / .7); const pat = t > 39.6 ? Math.abs(Math.sin((t - 39.6) * 9)) * (t < 40.1 || t > 40.4 ? 1 : 0) : 0;
      v.pose({}); alcanca(v, 'R', P(v, .02, .08 + pat * .04, .34 + (1 - s) * .5), { shR: [90, 10], elR: 90 }, { cot: 20 }); const sus = t > 40.3; rosto(v, null, t, sus ? 'surpreso' : 'desconfiado', { look: [0, -.5] }); squash(v, t, 40.3, 1.4);
      vai(cm, P(v, .5, .4, 1.25), P(v, .38, .35, 1.0), P(v, 0, .22, 0), P(v, 0, .2, 0), k); return D1; }; }),
  // 41.2–45.3 "olha pra mão, mão grossa, cheia de calo, com uma aliança": sentado na beira da cama, a mão girando na frente dos olhos; a aliança brilha (Ding)
  cena(41.2, 45.3, { fov: 30 }, (c) => { const Q = L.quartoValdir(c); const v = ator(c, E.VALDIR_CASA, .3, -.6, -PI / 2); v.noChao = true; const br = sprite('#FFF2B0', .12, 0); c.add(br);
    return (t, k, cm) => { v.place(.3, -.55, .5 - .28, -PI / 2 + .3); v.pose({ ...sentado({}), lean: 8, headX: 10 }); const gi = Math.sin((t - 41.2) * 1.8); alcanca(v, 'L', P(v, -.05, .25, .62), { ...sentado({}), shL: [100, 10], elL: 80 }, { cot: 10 }); v.hands.L.rotation.y = gi * 1.3;
      rosto(v, null, t, 'surpreso', { look: [-.05, -.1] }); squash(v, t, 42.4, .8); const h = PM(v, 'L', 0, -.05, 0); br.position.set(...h); br.material.opacity = t > 44.4 ? Math.max(0, Math.sin((t - 44.4) * 4)) * .9 : 0; br.scale.setScalar(.06 + .1 * br.material.opacity);
      vai(cm, P(v, .55, .1, 1.25), P(v, .45, .12, 1.05), mixP(h, P(v, 0, .25, 0), .45), mixP(h, P(v, 0, .25, 0), .45), k); return { ...D1, focus: .9, range: .4, blur: 6 }; }; }),
  // 45.3–46.5 "e no espelho do banheiro": ele corre pro banheiro e tromba na porta
  cena(45.3, 46.5, { fov: 40 }, (c) => { const Q = L.quartoValdir(c); const v = ator(c, E.VALDIR_CASA, -.2, .5, PI * .78);
    return (t, k, cm, u) => { const q = clamp(u / .75); const x = lerp(-.1, 1.05, q), z = lerp(.4, -1.55, q); const bate = u > .75; const back = bate ? Math.sin(clamp((u - .75) / .4) * PI) * .18 : 0;
      v.place(x - back * .5, z + back, 0, PI * .82); v.pose(bate ? { ...G.assustado, lean: -14 } : correr(t, 3.2, 1.2)); rosto(v, null, t, bate ? 'medo' : 'preocupado'); squash(v, t, 45.3 + .75, 1.5);
      fixo(cm, [-.9, 1.5, 1.8], [.5, 1.1, -1.2]); if (bate) chacoalha(cm, .04 * Math.max(0, 1 - (u - .75) * 3), t, 15); return D1; }; }),
  // 46.5–49.7 "olhando pra ele, tá um homem de 58 anos": o espelho do banheiro (2 quadros: o rosto do Guilherme com brilho azul em 47.3)
  cena(46.5, 49.7, { fov: 36 }, (c) => { const B = L.banheiroValdir(c); const v = lembraPose(ator(c, E.VALDIR_CASA, -.1, -.38, PI)); const A = almaGui(c, E.GUI);
    return (t, k, cm) => { const p = Math.sin(t * 2.2); v.pose({ shL: [60 + p * 10, 10], elL: 120, shR: [20, 15], elR: 30, lean: 6, headZ: p * 5 }); rosto(v, null, t, 'surpreso', { mouth: { open: .35 } }); A.segue(v, t); B.esp.alma(almaOn(t, 47.3), v, A.k, A.brilho);
      traj(cm, [.85, 1.9, .9], [.7, 1.88, .7], [-.15, 1.5, -1.15], [-.17, 1.5, -1.15], easeIO(k)); return D1; }; }),
  // 49.7–52.5 "o nome dele, segundo o crachá pendurado na porta": close no crachá balançando no prego
  cena(49.7, 52.5, { fov: 24 }, (c) => { const Q = L.quartoValdir(c);
    return (t, k, cm) => { Q.cracha.pivo.rotation.z = Math.sin(t * 3.2) * .22 * Math.exp(-(t - 49.7) * .4); const p = [1.15, 1.45, -1.82]; traj(cm, [1.35, 1.5, -.95], [1.2, 1.47, -1.2], p, p, easeIO(k)); return { ...D1, focus: .5, range: .2, blur: 8 }; }; }),
  // 52.5–55.2 "era Valdir, motorista de ônibus da linha doze": ele segura o crachá do lado do rosto, comparando
  cena(52.5, 55.2, { fov: 34 }, (c) => { const Q = L.quartoValdir(c); const v = ator(c, E.VALDIR_CASA, 1.0, -1.35, -.2); const cr = L.cracha('VALDIR', 'LINHA 12'); c.add(cr); Q.cracha.visible = false;
    return (t, k, cm) => { v.pose({}); const m = P(v, -.42, .22, .12); alcanca(v, 'R', [m[0], m[1] + .05, m[2]], { shR: [110, 20], elR: 80 }, { cot: 20 }); const h = PM(v, 'R', 0, -.02, .03); cr.position.set(h[0], h[1] + .02, h[2]); cr.rotation.y = v.root.rotation.y; cr.pivo.rotation.z = Math.sin(t * 4) * .1;
      rosto(v, null, t, t > 54 ? 'triste' : 'desconfiado', { look: [-.6, 0] }); vai(cm, P(v, -.15, .2, 1.4), P(v, -.2, .2, 1.05), P(v, -.22, .15, 0), P(v, -.22, .15, 0), k); return D1; }; }),
];

// ------------------------------------------------------------------ O COLEGA BUZINANDO
function ruaCasa(c) { const R = L.rua(c, { tipo: 'casas', hora: 'tarde', seed: 7, z0: -60, z1: 40, carros: [[-1, -18, '#3E7CC8']] }); const m = L.moto('#E2443A'); m.position.set(2.6, 0, 2); m.rotation.y = PI; c.add(m); const col = ator(c, E.COLEGA_CAP, 2.6, 2.2, PI); col.noChao = true; return { R, m, col }; }
const naMoto = (k, t, x, z, ry, extra = {}) => { k.place(x, z, .58, ry); k.pose({ ...sentado({}), hipL: [80, 14], hipR: [80, 14], knL: 70, knR: 70, shL: [70, 12], shR: [70, 12], elL: 20, elR: 20, ...extra }); };
export const COLEGA = [
  // 55.2–58.4 "e às seis e vinte já tinha um colega buzinando na frente da casa": a moto chegando e parando no portão
  cena(55.2, 58.4, { fov: 40 }, (c) => { const { m, col } = ruaCasa(c);
    return (t, k, cm, u) => { const q = easeOut(clamp(u / 1.6)); const z = lerp(-14, 2, q); m.position.z = z; naMoto(col, t, 2.6, z + .1, PI); rosto(col, null, t, 'feliz'); col.headG.rotation.y = u > 1.8 ? .8 : 0;
      fixo(cm, [5.2, 1.0, 6.5], [2.4, 1.0, lerp(-6, 1.5, q)]); return D1; }; }),
  // 58.4–60.9 o Valdir espiando atrás da cortina
  cena(58.4, 60.9, { fov: 36 }, (c) => { const Q = L.quartoValdir(c); const v = ator(c, E.VALDIR_CASA, -1.55, 1.15, -PI / 2);
    return (t, k, cm, u) => { const sai = Math.max(0, Math.sin(u * 2.6)) * .35; v.place(-1.65, 1.25 - sai, 0, -PI / 2 + .9); v.pose({ ...G.assustado, lean: 10 * sai, headY: -30 }); rosto(v, null, t, 'medo', { look: [.5, 0] });
      const h = P(v, 0, .05, 0); vai(cm, P(v, -.35, .1, 1.3), P(v, -.2, .05, 1.0), h, h, k); return D1; }; }),
  // 60.9–62.4 COLEGA: "Bora, Valdir, tu tá atrasado": batendo no relógio de pulso, rindo
  cena(60.9, 62.6, { fov: 30 }, (c) => { const { m, col } = ruaCasa(c);
    return (t, k, cm) => { naMoto(col, t, 2.6, 2.1, PI, { shR: [75, 10], elR: 95, shL: [80, -10], elL: 70, headY: 40 }); const bat = Math.abs(Math.sin(t * 11)); col.arms.R.el.rotation.x -= bat * .1; rosto(col, 'co', t, 'rindo');
      vai(cm, P(col, .9, .1, 1.6), P(col, .75, .15, 1.35), P(col, 0, .05, 0), P(col, 0, .05, 0), k); return D1; }; }),
  // 62.6–64.7 "a linha doze não espera ninguém": Valdir na janela acenando sem graça
  cena(62.6, 64.7, { fov: 34 }, (c) => { const Q = L.quartoValdir(c); const v = ator(c, E.VALDIR_CASA, -1.15, .35, -PI / 2);
    return (t, k, cm) => { v.pose(soma(acenar(t, .6), { lean: -2 })); rosto(v, null, t, 'vergonha', { mouth: { smile: .3, open: .05 } }); traj(cm, [-2.0, 1.6, -.05], [-2.0, 1.55, .1], [-1.15, 1.4, .35], [-1.15, 1.4, .35], k); return { ...D1, exposure: .95 }; }; }),
];

// ------------------------------------------------------------------ O ÔNIBUS
const BUS_X = 2.0;
/** Monta rua + ônibus (o ônibus fica parado; a rua anda para trás). o.passageiros: quantos. Devolve { o, R, v (motorista), pax[], dist(t) }. */
function cenaOnibus(c, o = {}) {
  const R = L.ruaOnibus(c, { zPonto: o.zPonto ?? -400, ponto: o.ponto }); const bus = L.onibus12(); bus.position.set(BUS_X, 0, 0); c.add(bus); const U = bus.userData;
  const v = ator(c, E.VALDIR, BUS_X + U.banco.x, U.banco.z, PI); v.noChao = true;
  const pax = []; const defs = [E.ALUNO(1), E.DOADOR(2), E.ALUNO(3), E.SENHORA_PONTO, E.DOADOR(5), E.ALUNO(6), E.DOADOR(7), E.ALUNO(8), E.DOADOR(9), E.ALUNO(10), E.DOADOR(11)];
  const lug = U.assentos.slice(0, o.passageiros ?? 0);
  lug.forEach((s, i) => { for (const dx of [-.2, .2]) { if (pax.length >= (o.passageiros ?? 0)) return; const d = defs[pax.length % defs.length]; const k = ator(c, d, BUS_X + s.x + dx, s.z, PI); k.noChao = true; k.lugar = [BUS_X + s.x + dx, s.z]; k.i = pax.length; pax.push(k); } });
  return { R, bus, U, v, pax, PY: L.PISO_ON };
}
/** Motorista: sentado, mãos no volante (IK), braços duros. */
function dirige(S, t, o = {}) { const { v, U, bus } = S; v.place(BUS_X + U.banco.x, U.banco.z, L.PISO_ON + .5 - .28 * (v.root.scale.x || 1), PI);
  const base = { ...sentado({}), lean: o.lean ?? 4, headX: o.headX ?? 0, headY: o.headY ?? 0, ...(o.pose || {}) }; v.pose(base); U.vg.rotation.z = o.gira || 0; bus.updateMatrixWorld(true);
  if (!o.soltaR) alcanca(v, 'R', U.vg.localToWorld(new THREE.Vector3(.24, .06, .02)).toArray(), base, { cot: 30 }); if (!o.soltaL) alcanca(v, 'L', U.vg.localToWorld(new THREE.Vector3(-.24, .06, .02)).toArray(), base, { cot: 30 }); }
/** Passageiros sentados; o.relogio 0..1 = todos olhando o relógio ao mesmo tempo; o.tranco = deslocamento pra frente. */
function passageiros(S, t, o = {}) { S.pax.forEach((k, i) => { const [x, z] = k.lugar; k.place(x, z + (o.tranco || 0) * -.06, L.PISO_ON + .49 - .28 * (k.root.scale.x || 1), PI); const r = o.relogio || 0;
  k.pose({ ...sentado({}), lean: (o.tranco || 0) * 22 + 2, shL: [lerp(10, 75, r), lerp(10, -35, r)], elL: lerp(30, 95, r), shR: o.reclama ? [70 + Math.sin(t * 7 + i) * 25, 20] : [10, 10], elR: o.reclama ? 60 : 30, headX: r * 20, headY: Math.sin(t * .8 + i) * 5 * (1 - r) });
  rosto(k, null, t, o.reclama ? (i % 2 ? 'bravo' : 'tedio') : r > .5 ? 'tedio' : 'neutro', { look: r > .5 ? [-.3, -.6] : [0, 0], mouth: o.reclama ? { open: .3 + .3 * Math.abs(Math.sin(t * 9 + i)) } : undefined }); }); }

export const ONIBUS = [
  // 64.7–67.8 "O Guilherme nunca tinha dirigido nem carro": Valdir duro no banco do motorista, olhando os botões
  cena(64.7, 67.8, { fov: 40 }, (c) => { const S = cenaOnibus(c, { passageiros: 6 });
    return (t, k, cm) => { S.R.g.position.z = 0; S.bus.anda(t, 0, .4); dirige(S, t, { headY: Math.sin(t * 2.4) * 25, lean: 8 }); passageiros(S, t); rosto(S.v, null, t, 'medo', { lingua: true, look: [Math.sin(t * 2.4) * .6, -.3] });
      traj(cm, [BUS_X + .35, 1.85, -5.75], [BUS_X + .1, 1.85, -5.7], [BUS_X - .7, 1.55, -4.85], [BUS_X - .7, 1.55, -4.85], easeIO(k)); return D1; }; }),
  // 67.8–71.2 "sentado na frente de um volante do tamanho de uma pizza": close no volante enorme e nos braços esticados
  cena(67.8, 71.2, { fov: 32 }, (c) => { const S = cenaOnibus(c, { passageiros: 0 });
    return (t, k, cm) => { S.bus.anda(t, 0, .3); dirige(S, t, { lean: -6, gira: Math.sin(t * 3) * .08 }); rosto(S.v, null, t, 'medo', { lingua: true }); const w = S.U.vg.localToWorld(new THREE.Vector3(0, 0, 0)).toArray();
      vai(cm, [w[0] + .35, w[1] + .45, w[2] - .55], [w[0] + .2, w[1] + .38, w[2] - .48], w, [w[0], w[1] + .1, w[2] + .3], k); return { ...D1, focus: .7, range: .3, blur: 6 }; }; }),
  // 71.2–74.5 "com cinquenta pessoas atrás olhando o relógio": a câmera gira para trás, todos olham o relógio juntos; o dominó balança no retrovisor
  cena(71.2, 74.5, { fov: 46 }, (c) => { const S = cenaOnibus(c, { passageiros: 20 });
    return (t, k, cm, u) => { S.R.g.position.z = u * 1.5; S.bus.anda(t, u * 1.5); dirige(S, t); rosto(S.v, null, t, 'medo'); const r = smooth(clamp((t - 72.6) / .35)); passageiros(S, t, { relogio: r });
      const a = lerp(-.3, PI - .1, easeIO(clamp((u - .3) / .55))); const cx = BUS_X + .05, cz = -3.7; cam(cm, [[0, [cx + Math.sin(a) * .12, 1.9, cz - Math.cos(a) * .12]], [1, [cx + Math.sin(a) * .12, 1.9, cz - Math.cos(a) * .12]]], [[0, [cx + Math.sin(a) * 4, 1.4, cz - Math.cos(a) * 4]], [1, [cx + Math.sin(a) * 4, 1.4, cz - Math.cos(a) * 4]]], 0, 0, 0); return D1; }; }),
  // 74.5–77.7 "deixou o ônibus morrer três vezes na primeira esquina": três trancos, todo mundo vai pra frente junto (contador UI 1-2-3)
  cena(74.5, 77.7, { fov: 44 }, (c) => { const S = cenaOnibus(c, { passageiros: 16 });
    return (t, k, cm) => { const tr = [75.4, 75.8 + .35, 76.4 + .5].reduce((s, t0) => s + (t > t0 ? Math.exp(-(t - t0) * 7) * Math.sin(clamp((t - t0) / .3) * PI) : 0), 0); S.bus.anda(t, 0, 1 + tr * 3); S.bus.position.z = -tr * .08;
      dirige(S, t, { lean: 4 + tr * 18 }); rosto(S.v, null, t, 'medo'); passageiros(S, t, { tranco: tr }); traj(cm, [BUS_X + .25, 1.95, -3.9], [BUS_X + .15, 1.95, -3.6], [BUS_X, 1.2, 3], [BUS_X, 1.2, 3], k); chacoalha(cm, .02 * tr, t, 12); return D1; }; }),
  // 77.7–79.0 "subiu na calçada": a roda sobe no meio-fio e um gato pula de susto
  cena(77.7, 79.0, { fov: 34 }, (c) => { const S = cenaOnibus(c, { passageiros: 0 }); const g = L.gato(); g.position.set(5.0, .16, -7); g.rotation.y = .5; c.add(g);
    return (t, k, cm, u) => { const z = lerp(4, -4.5, u / 1.3); S.bus.position.set(BUS_X + smooth(clamp(u / .8)) * .95, 0, z); const sobe = clamp((u - .45) / .2); S.bus.rotation.z = -sobe * .035; S.bus.position.y = sobe * .08; S.bus.anda(t, -z);
      dirige(S, t); const p = clamp((u - .55) / .5); g.position.set(5 + p * 1.6, .16 + Math.sin(p * PI) * .9, -7 - p * .5); g.corpo.rotation.x = -p * 1.2; g.rabo.rotation.x = -.6 - p * 1.5; g.corpo.scale.y = 1 + (p > 0 && p < 1 ? .25 : 0);
      traj(cm, [5.3, .45, -10.5], [5.3, .5, -10], [3.6, .6, -3], [3.7, .6, -4], k); return D1; }; }),
  // 79.0–81.1 "e quase levou um ponto de ônibus junto": o retrovisor raspa na placa; a senhora se abaixa e o chapéu gira
  cena(79.0, 81.1, { fov: 38 }, (c) => { const S = cenaOnibus(c, { passageiros: 0, zPonto: -6, ponto: true }); S.R.ponto.rotation.y = PI / 2; const sen = ator(c, E.SENHORA_PONTO, 5.7, -5.2, -PI / 2); const ch = L.chapeu(); c.add(ch); const fa = jato(c, [4.75, 1.9, -4.3], [0, .3, 1], { n: 30, cor: '#FFD27A', size: .03, vel: 2, vida: .8, g: .8 });
    return (t, k, cm, u) => { const z = lerp(9, -6, u / 2.1); S.bus.position.set(BUS_X + 1.0, .08, z); S.bus.rotation.z = -.035; S.bus.anda(t, -z); dirige(S, t, { lean: -10 }); const tq = 80.25; const ab = smooth(clamp((t - tq + .2) / .25));
      sen.pose({ ...G.pegaChao, lean: 40 * ab, knL: 70 * ab, knR: 70 * ab, hipL: [55 * ab, 6], hipR: [55 * ab, 6], bob: -.12 * ab, shL: [120 * ab, 20], shR: [120 * ab, 20], elL: 100 * ab, elR: 100 * ab }); rosto(sen, null, t, ab > .3 ? 'medo' : 'neutro');
      const h = P(sen, 0, .55, 0); const cq = clamp((t - tq) / 1.2); ch.position.set(h[0] - cq * .8, h[1] + Math.sin(cq * PI) * .7 - (cq > 0 ? 0 : 0) - cq * cq * .5, h[2] + cq * .3); ch.rotation.y = cq * 14; ch.rotation.x = cq * .6; fa(t - tq);
      traj(cm, [5.3, 2.3, -13.2], [5.2, 2.2, -12.8], [4.6, 1.7, -6], [4.6, 1.6, -6], k); return D1; }; }),
  // 81.1–82.9 PASSAGEIRO: "Ô, motorista, tá bêbado?": de terno, segurando a barra e apontando o relógio
  cena(81.1, 82.9, { fov: 34 }, (c) => { const S = cenaOnibus(c, { passageiros: 8 }); const p = ator(c, E.PASSAGEIRO, BUS_X + .05, -3.3, PI);
    return (t, k, cm) => { S.bus.anda(t, 0); passageiros(S, t); dirige(S, t); p.pose({ shR: [168, 8], elR: 20, shL: [70, -30], elL: 95, lean: -4, headX: -4 }); alcanca(p, 'R', [BUS_X + .42, 2.3, -3.25], { shR: [160, 10], elR: 20 }, { cot: 10 }); rosto(p, 'pa', t, 'bravo');
      const h = P(p, 0, .1, 0); vai(cm, [BUS_X + .12, h[1] - .05, -4.85], [BUS_X + .08, h[1] - .02, -4.5], h, h, k); tiraDaFrente(c, cm, [p], 1.15); return D1; }; }),
  // 82.9–86.0 "Mas foi no ponto do hospital": o ônibus parando no ponto HOSPITAL / HEMOCENTRO, prédio branco atrás
  cena(82.9, 86.0, { fov: 40 }, (c) => { const S = cenaOnibus(c, { passageiros: 0, zPonto: -12, ponto: true }); S.R.ponto.rotation.y = PI / 2;
    return (t, k, cm, u) => { const q = easeOut(clamp(u / 2.4)); const z = lerp(14, -9.5, q); S.bus.position.set(BUS_X + .4, 0, z); S.bus.anda(t, -z); dirige(S, t);
      traj(cm, [-1.5, 1.5, -19], [-1, 1.6, -18], [4, 2.5, -8], [4.5, 2.2, -10], easeIO(k)); return { ...D1, sat: 1.05 }; }; }),
  // 86.0–88.0 "que parecia não ter importância nenhuma": Valdir solta o ar, aliviado (câmera parada demais? não: desliza)
  cena(86.0, 88.0, { fov: 36 }, (c) => { const S = cenaOnibus(c, { passageiros: 6 });
    return (t, k, cm) => { S.bus.anda(t, 0, .2); dirige(S, t, { lean: 0, headX: -6 }); rosto(S.v, null, t, 'feliz', { mouth: { open: .2, round: 1 } }); passageiros(S, t); vai(cm, P(S.v, .12, .25, .95), P(S.v, .06, .2, .8), P(S.v, 0, .05, 0), P(S.v, 0, .05, 0), k); return D1; }; }),
  // 88.0–89.5 "ele já tava fechando a porta": o dedo aperta o botão, a porta começa a fechar
  cena(88.0, 89.5, { fov: 30 }, (c) => { const S = cenaOnibus(c, { passageiros: 0 });
    return (t, k, cm, u) => { S.bus.anda(t, 0, .2); dirige(S, t, { soltaR: true, pose: { shR: [50, -20], elR: 40 } }); S.bus.updateMatrixWorld(true); const b = S.U.botao.getWorldPosition(new THREE.Vector3()).toArray(); const ap = clamp((u - .3) / .2);
      alcanca(S.v, 'R', [b[0], b[1] + .05 - ap * .03, b[2]], { shR: [50, -20], elR: 40 }, { cot: 20 }); S.U.abre(1 - .4 * clamp((u - .5) / 1)); S.U.botao.position.y = .02 - ap * .008;
      vai(cm, [b[0] + .35, b[1] + .3, b[2] + .35], [b[0] + .28, b[1] + .25, b[2] + .28], b, b, k); return { ...D1, focus: .5, range: .3, blur: 6 }; }; }),
  // 89.5–92.3 "quando viu, pelo retrovisor, uma menina de jaleco correndo": retrovisor com o dominó balançando na frente; lá longe, a Bia correndo
  cena(89.5, 92.3, { fov: 17 }, (c) => { const S = cenaOnibus(c, { passageiros: 0 }); const bia = ator(c, E.BIA, BUS_X - .3, 12, PI);
    return (t, k, cm, u) => { S.bus.anda(t, 0, .8); dirige(S, t); bia.place(BUS_X + .1, 16 - u * 1.4, 0, PI); bia.pose(soma(correr(t, 3.0, 1.1), { shR: [150, 30], elR: 30 })); rosto(bia, null, t, 'preocupado', { mouth: { open: .5 } });
      S.bus.updateMatrixWorld(true); const r = S.U.retro.getWorldPosition(new THREE.Vector3()).toArray(); vai(cm, [r[0] - .03, r[1] + .035, r[2] + .62], [r[0] - .02, r[1] + .03, r[2] + .5], [r[0] + .03, r[1] - .06, r[2]], [r[0] + .03, r[1] - .06, r[2]], k); return { ...D1, focus: .55, range: .5, blur: 3 }; }; }),
  // 92.3–95.3 "mochila batendo nas costas, gritando pra esperar": a Bia correndo desajeitada, mochila quicando, acenando
  cena(92.3, 95.3, { fov: 38 }, (c) => { const R = L.ruaOnibus(c, { zPonto: -400 }); const bia = ator(c, E.BIA, 4.8, 10, PI); const mb = (() => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(.3, .38, .16), new THREE.MeshToonMaterial({ color: '#7A3AB8' }))); return g; })(); c.add(mb);
    return (t, k, cm, u) => { const z = 6 - u * 3.4; bia.place(4.8, z, .16, PI); bia.pose(soma(correr(t, 3.1, 1.3), { ...acenar(t, 1.2), headX: -6 })); rosto(bia, null, t, 'preocupado', { mouth: { open: .45 + .3 * Math.abs(Math.sin(t * 6)) } });
      const c0 = PR(bia, 0, .95, -.2); mb.position.set(c0[0], c0[1] + Math.abs(Math.sin(t * 3.1 * PI)) * .08, c0[2]); mb.rotation.x = Math.sin(t * 3.1 * PI) * .25; mb.rotation.y = PI;
      vai(cm, [4.4, 1.35, z - 3.2], [4.4, 1.3, z - 2.6], [4.8, 1.15, z], [4.8, 1.15, z], 0); return D1; }; }),
  // 95.3–97.4 PASSAGEIRO: "Fecha essa porta, a gente tá atrasado": ele e mais dois reclamando
  cena(95.3, 97.4, { fov: 38 }, (c) => { const S = cenaOnibus(c, { passageiros: 10 }); const p = ator(c, E.PASSAGEIRO, BUS_X + .05, -3.3, PI);
    return (t, k, cm) => { S.bus.anda(t, 0, .2); dirige(S, t); passageiros(S, t, { reclama: true }); p.pose(soma({ shR: [80, 10], elR: 30 }, { shL: [168, 8], elL: 20 })); alcanca(p, 'L', [BUS_X - .38, 2.3, -3.25], { shL: [160, 10], elL: 20 }, { cot: 10 }); rosto(p, 'pa', t, 'bravo');
      traj(cm, [BUS_X - .2, 1.72, -4.5], [BUS_X - .15, 1.68, -4.25], [BUS_X, 1.4, -2.5], [BUS_X, 1.35, -1.5], k); return D1; }; }),
  // 97.4–98.9 "O Guilherme olhou a menina": close no olho do Valdir
  cena(97.4, 98.9, { fov: 22 }, (c) => { const S = cenaOnibus(c, { passageiros: 0 });
    return (t, k, cm) => { dirige(S, t, { headY: 25, headX: -8 }); rosto(S.v, null, t, 'preocupado', { look: [.6, .2] }); vai(cm, P(S.v, .35, .36, 1.0), P(S.v, .28, .36, .85), P(S.v, .18, .36, 0), P(S.v, .18, .36, 0), k); return { ...D1, focus: .9, range: .2, blur: 8 }; }; }),
  // 98.9–99.8 "olhou o relógio": relógio do painel 07:12
  cena(98.9, 99.8, { fov: 22 }, (c) => { const S = cenaOnibus(c, { passageiros: 0 });
    return (t, k, cm) => { dirige(S, t); S.bus.updateMatrixWorld(true); const r = S.U.relogio.getWorldPosition(new THREE.Vector3()).toArray(); vai(cm, [r[0] + .05, r[1] + .25, r[2] + .3], [r[0] + .03, r[1] + .2, r[2] + .22], r, r, k); return { ...D1, focus: .3, range: .15, blur: 8 }; }; }),
  // 99.8–101.2 "e esperou": a mão solta o botão e a porta abre de novo
  cena(99.8, 101.2, { fov: 36 }, (c) => { const S = cenaOnibus(c, { passageiros: 0 });
    return (t, k, cm, u) => { dirige(S, t); S.U.abre(.6 + .4 * smooth(clamp(u / .8))); const pz = S.bus.position.z - 6 + .7; traj(cm, [5.2, 1.45, -3.0], [5.0, 1.4, -3.4], [BUS_X + 1.25, 1.25, pz], [BUS_X + 1.25, 1.25, pz], k); return D1; }; }),
  // 101.2–104.2 "trinta segundos, o ônibus inteiro reclamando": cronômetro (UI) e montagem do ônibus reclamando
  cena(101.2, 104.2, { fov: 44 }, (c) => { const S = cenaOnibus(c, { passageiros: 18 }); const p = ator(c, E.PASSAGEIRO, BUS_X + .05, -3.0, PI);
    return (t, k, cm) => { S.bus.anda(t, 0, .2); dirige(S, t); passageiros(S, t, { reclama: true }); S.U.abre(1); p.pose(soma({ shR: [80, 10], elR: 40 + Math.sin(t * 8) * 30 }, { shL: [60, 10], elL: 90 })); rosto(p, null, t, 'bravo', { mouth: { open: .5 } });
      const a = lerp(2.6, 3.6, k); fixo(cm, [BUS_X + Math.sin(a) * .6, 1.95, -4.6 - Math.cos(a) * .6], [BUS_X + Math.sin(a) * 5, 1.2, -4.6 - Math.cos(a) * 5]); chacoalha(cm, .006, t, 9); return D1; }; }),
  // 104.2–105.8 "e a menina subiu sem fôlego": a Bia pula o degrau e se apoia na catraca
  cena(104.2, 105.8, { fov: 38 }, (c) => { const S = cenaOnibus(c, { passageiros: 4 }); const bia = ator(c, E.BIA, BUS_X + 1.6, -5.3, -PI / 2);
    return (t, k, cm, u) => { dirige(S, t, { headY: 50 }); S.U.abre(1); passageiros(S, t); const q = clamp(u / .7); bia.place(lerp(BUS_X + 1.9, BUS_X + .95, q), lerp(-5.3, -4.4, q), lerp(0, L.PISO_ON, smooth(q)) + Math.sin(q * PI) * .18, lerp(-PI / 2, PI * .85, q));
      bia.pose(q < 1 ? correr(t, 3, 1) : soma(G.pegaChao, { lean: 30, knL: 20, knR: 20, hipL: [30, 6], hipR: [30, 6], bob: -.04, shL: [60, 10], elL: 20 })); rosto(bia, null, t, 'preocupado', { mouth: { open: .55 } });
      traj(cm, [BUS_X + 3.0, 1.35, -3.6], [BUS_X + 2.8, 1.3, -3.9], [BUS_X + 1.4, 1.1, -5.0], [BUS_X + 1.0, 1.15, -4.7], k); return D1; }; }),
  // 105.8–108.3 BIA: "Obrigada, moço": curvada, mão no joelho, sorriso enorme, joinha; crachá balançando
  cena(105.8, 108.3, { fov: 34 }, (c) => { const S = cenaOnibus(c, { passageiros: 6 }); const bia = ator(c, E.BIA, BUS_X + .8, -4.3, PI * .78);
    return (t, k, cm) => { dirige(S, t, { headY: 55 }); passageiros(S, t); bia.place(BUS_X + .75, -4.3, L.PISO_ON, -PI * .62); bia.pose({ lean: 24, knL: 14, knR: 14, hipL: [24, 6], hipR: [24, 6], bob: -.03, shL: [55, 10], elL: 25, shR: [70, -10], elR: 100, headX: -18 }); bia.hands.R.rotation.z = -1.2; rosto(bia, 'bi', t, 'feliz');
      vai(cm, [BUS_X - .3, 1.7, -3.7], [BUS_X - .25, 1.65, -3.8], P(bia, 0, -.2, 0), P(bia, 0, -.2, 0), k); return D1; }; }),
  // 108.3–110.9 "se eu perco esse eu perco o estágio": Valdir sorrindo de leve (contraplano), ela ainda falando
  cena(108.3, 110.9, { fov: 34 }, (c) => { const S = cenaOnibus(c, { passageiros: 6 }); const bia = ator(c, E.BIA, BUS_X + .7, -4.25, PI * .7);
    return (t, k, cm) => { dirige(S, t, { headY: -28 }); passageiros(S, t); bia.place(BUS_X + .6, -4.3, L.PISO_ON, -PI * .62); bia.pose(soma({ shR: [60, 10], elR: 60, shL: [20, 10], elL: 20 }, vivoS(t, 3, .6))); rosto(bia, 'bi', t, 'feliz'); rosto(S.v, null, t, 'feliz', { mouth: { smile: .5, open: .05 }, look: [.7, 0] });
      vai(cm, [BUS_X + .1, 1.62, -5.68], [BUS_X, 1.6, -5.65], P(S.v, 0, .2, 0), P(S.v, 0, .2, 0), k); return D1; }; }),
];

export const ATO_A = [...ABERTURA, ...DIA1, ...COLEGA, ...ONIBUS];
export { cenaOnibus, dirige, passageiros, BUS_X, valdirCama, lencol, BED };
