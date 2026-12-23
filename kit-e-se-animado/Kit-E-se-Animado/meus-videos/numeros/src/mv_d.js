// BLOCO D — a CTA "comenta CASA" na neve, a setinha girando, o roubo do controle e o pulo com o Guilherme agarrado na capa,
// o universo 5 (Marginal verde) e o mesmo titanossauro, "guardas!", o zero que fecha as rachaduras em 40 céus, a volta pra sala da avó (linhas 28 a 35).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, clamp, lerp, smooth, sprite, P, PM, seq, F, move, orbita, G, andar, correr,
  ss, treme, pular, NEVE, U5, SP, AVO, COR_PULO, hudEm } from './mv_comum.js';
import { sala, avSentada, closeCtrl, palcoC, tela, naMaoDe, poeiraPouso, queda, agacha } from './mv_base.js';
import { paulista, marginal, viaduto } from './mv_a.js';
import * as L from './mv_lugares.js';
import * as E from './mv_elenco.js';
import * as X from './mv_pecas.js';
import * as TL from './mv_telas.js';

const PI = Math.PI;
function comCtrl(c, k, rot = [-1.25, 0, 0], off = [0, -.06, .035], zero = 'rachado', lado = 'R') { const ct = X.controle({ zero }); const up = naMaoDe(c, k, ct, lado, off, rot); return { ct, up }; }
const PALACIO = { on: 1, bat: 99, min: 59, sinal: 5 };
const piscadinha = (t) => ({ blink: 0 });

// ------------------------------------------------------------------ neve (encosta suave): Guilherme, o imperador e os dois controles
function neveD(a, b, fn, o = {}) { return cena(a, b, { fov: o.fov || 42, bg: '#000' }, (c) => { const S = L.neve(c, { inc: 4 }); const ys = (z) => -Math.tan(S.inc) * z;
  const gu = ator(c, E.GUI, 0, 1, 0); const dom = ator(c, E.DOM, -1.8, -2.5, .3); const cg = comCtrl(c, gu); const cd = comCtrl(c, dom, [-1.25, 0, 0], [0, -.06, .035], 'azul');
  const cgDom = naMaoDe(c, dom, cg.ct, 'L', [0, -.06, .035], [-1.25, 0, 0]);
  if (dom.capa) dom.capa.chaoF = (x, z) => ys(z); const Q = { S, gu, dom, cg, cd, c, ys, e: {}, roubado: false }; const U = fn(Q);
  return (t, k, cm, u) => { const r = U(t, k, cm, u) || {}; for (const p of [gu, dom]) p.root.position.y = ys(p.root.position.z) + (p._dy || 0); gu.root.updateWorldMatrix(true, true); dom.root.updateWorldMatrix(true, true);
    cg.ct.upd(t, Q.visor || hudEm(t)); cd.ct.upd(t, PALACIO); if (Q.roubado) cgDom(); else cg.up(); cd.up(); S.upd(t); return { ...NEVE, ...r }; }; }); }
/** O imperador ao fundo tentando levantar e escorregando (em loop). */
function escorrega(dom, t) { const f = (t * .55) % 1; const lev = ss(f, 0, .45), esc = ss(f, .55, .12); const sen = esc;
  // levanta devagar (0-0.5), os pés escapam pra frente (0.55), cai sentado e fica (0.7-1)
  dom.pose(soma({ bob: -.22 * Math.max(1 - lev, sen), lean: 25 * (1 - lev) - 30 * Math.sin(esc * PI), hipL: [lerp(80 * (1 - lev), 85, sen), 10], hipR: [lerp(80 * (1 - lev), 85, sen), 10], knL: lerp(90 * (1 - lev), 10, sen), knR: lerp(90 * (1 - lev), 10, sen),
    shL: [60 + 90 * Math.sin(esc * PI) + 30 * lev * (1 - sen), 60], shR: [60 + 90 * Math.sin(esc * PI) + 30 * lev * (1 - sen), 60], elL: 20, elR: 20 }, treme(t, lev * (1 - sen))));
  rosto(dom, null, t, sen > .1 && sen < .9 ? 'surpreso' : 'bravo'); dom.capa?.vento(t, 1); dom.coroa.rotation.z = -.3; }

// ------------------------------------------------------------------ universo 5: Marginal tomada pelo verde, o mesmo titanossauro, a mesma rachadura baixa
function u5(a, b, fn, o = {}) { return cena(a, b, { fov: o.fov || 46, bg: '#000' }, (c) => { const S = L.marginal(c, { u5: true, rachBaixa: [-14.5, -3.6], rachRy: PI / 2, livreX: 4, busX: -60 }); S.carros.forEach((m) => { if (m.position.x > -18 && m.position.x < 26 && Math.abs(m.position.z) < 10) m.visible = false; }); c.traverse((l) => { if (l.isLight) l.intensity *= .62; });
  const D = X.titanossauro(); c.add(D.g); D.g.rotation.y = PI / 2; D.g.position.z = -3.6; D.parado(0, { ergue: -3.3 }); D.g.updateMatrixWorld(true); const hp = new THREE.Vector3(); D.cab.getWorldPosition(hp);
  const gu = ator(c, E.GUI, hp.x + 2.3, hp.z - 1.0, -PI / 2); const dom = ator(c, E.DOM, hp.x + 1.3, hp.z - .1, -PI / 2);
  const cg = comCtrl(c, gu); const cd = comCtrl(c, dom, [-1.25, 0, 0], [0, -.06, .035], 'azul'); const cgDom = naMaoDe(c, dom, cg.ct, 'L', [0, -.06, .035], [-1.25, 0, 0]);
  const Q = { S, D, hp, gu, dom, cg, cd, c, e: {}, dpose: { ergue: .55 }, donoG: 'dom', donoD: 'dom', cab: () => { const v = new THREE.Vector3(); D.cab.getWorldPosition(v); return v; } }; const U = fn(Q);
  return (t, k, cm, u) => { D.parado(t, Q.dpose); cg.ct.upd(t, Q.visor || hudEm(t)); cd.ct.upd(t, PALACIO); const r = U(t, k, cm, u) || {};
    if (Q.donoG === 'dom') cgDom(); else if (Q.donoG === 'gu') cg.up(); if (Q.donoD === 'dom') cd.up(); S.upd(t, Q.e); return { ...U5, ...r }; }; }); }

export const BLOCO_D = seq([
  // ===== GUILHERME: "Tá, agora é com você": empurra o imperador com o pé e anda até a câmera; ao fundo o imperador escorrega em loop
  [F(28, 0), (a, b) => neveD(a, b, (Q) => (t, k, cm, u) => { const emp = ss(u, 0, .6); Q.gu.root.position.set(lerp(-.6, 0, emp), 0, lerp(-1.8, .4, ss(u, .6, 2.4))); Q.gu.root.rotation.y = lerp(-1.2, 0, emp);
    if (u < .7) Q.gu.pose(soma({ hipR: [70 * Math.sin(clamp(u / .6) * PI), 0], knR: 10, lean: -6 }, vivo(t, 1, .5))); else fala(Q.gu, 'gu', t, 'desconfiado', soma(andar(t, { f: 1.4, amp: .7 }), { shR: [58, 6], elR: 78 }), 1.3);
    rosto(Q.gu, 'gu', t, 'desconfiado'); Q.dom.root.position.set(-1.8, 0, -2.5); escorrega(Q.dom, t); const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + .2, f[1] + .1, f[2] + 2.6], [f[0] + .15, f[1] + .05, f[2] + 1.9], [f[0] - .3, f[1] - .1, f[2] - 1], [f[0] - .1, f[1] - .05, f[2]], k); return {}; })],
  // "as rachaduras fecham": mini animação do zíper
  [F(28, 'as rachaduras'), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaZiper(x, w, h, t, u * 1.6), { zoom: .06 })],
  // "mas eu ainda preciso voltar pra casa com o último pulo do meu": ele mostra o controle dele pra câmera
  [F(28, 'mas eu ainda'), (a, b) => neveD(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(0, 0, .4); Q.gu.root.rotation.y = 0; fala(Q.gu, 'gu', t, 'preocupado', soma({ shR: [80, 0], elR: 40 }), 1.2); Q.dom.root.position.set(-1.8, 0, -2.5); escorrega(Q.dom, t);
    const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] - .5, f[1], f[2] + 1.5], [f[0] - .4, f[1], f[2] + 1.15], [f[0] - .1, f[1] - .1, f[2]], [f[0] - .1, f[1] - .1, f[2]], k); return {}; })],
  // "e eu já pulei tanto que o controle não sabe mais qual é a minha casa": mapa com milhares de pontos e um "?"
  [F(28, 'e eu ja pulei'), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaMapa(x, w, h, t, u, 'interroga'), { zoom: .07 })],
  // "o único universo onde alguém tá me assistindo é o meu": a câmera se afasta (na tela vira um celular na mão do espectador)
  [F(28, 'o unico universo'), (a, b) => neveD(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(0, 0, .4); Q.gu.root.rotation.y = 0; fala(Q.gu, 'gu', t, 'feliz', soma({ shL: [150, 30], elL: 30 }, { shL: [0, Math.sin(t * 7) * 15] }), 1.2); Q.dom.root.position.set(-1.8, 0, -2.5); escorrega(Q.dom, t);
    const f = P(Q.gu, 0, 0, 0); move(cm, [f[0], f[1], f[2] + 1.2], [f[0], f[1] + .3, f[2] + 4.2], [f[0], f[1] - .1, f[2]], [f[0], f[1] - .3, f[2]], k); return {}; })],
  // "então comenta aí embaixo a palavra CASA": ele aponta pra baixo, pros comentários
  [F(28, 'entao comenta'), (a, b) => neveD(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(0, 0, .4); Q.gu.root.rotation.y = 0; fala(Q.gu, 'gu', t, 'feliz', soma({ shL: [40, -10], elL: 0, shR: [58, 6], elR: 78, headX: 14, lean: 6 }, pular(t, 1.1)), 1.4); Q.dom.root.position.set(-1.8, 0, -2.5); escorrega(Q.dom, t);
    const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + .4, f[1] + .1, f[2] + 3.8], [f[0] + .3, f[1] + .05, f[2] + 3.3], [f[0], f[1] - .3, f[2]], [f[0], f[1] - .3, f[2]], k); return {}; })],
  // "o seu comentário é o sinal que me leva de volta": balões de CASA subindo e acendendo o mapa
  [F(28, 'o seu comentario'), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaMapa(x, w, h, t, u, 'casa'), { zoom: .06 })],
  // "e que te mantém existindo": a silhueta do espectador volta a ficar inteira
  [F(28, 'e que te mantem'), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaEspectador(x, w, h, t, 2 - u, 1), { zoom: .08 })],
  // DOM GUILHERME: "Com quem esse plebeu tá falando?" — coroa torta, cheio de neve, cutucando o ar
  [F(29, 0), (a, b) => neveD(a, b, (Q) => { const nv = []; for (let i = 0; i < 10; i++) { const s = sprite('#FFFFFF', .07, .9); Q.c.add(s); nv.push(s); } return (t, k, cm) => { Q.dom.root.position.set(-.3, 0, -.2); Q.dom.root.rotation.y = .2; fala(Q.dom, 'dg', t, 'desconfiado', soma({ shR: [80, 0], elR: 20 + Math.max(0, Math.sin(t * 8)) * 30, lean: 8 }), 1.2); Q.dom.coroa.rotation.z = -.35; Q.dom.capa?.vento(t, .5);
    const f = P(Q.dom, 0, 0, 0); nv.forEach((s, i) => s.position.set(f[0] + Math.sin(i * 2.4) * .2, f[1] + .1 + (i % 3) * .06, f[2] + Math.cos(i * 1.7) * .12)); Q.gu.root.position.set(1.4, 0, .6); Q.gu.pose(vivo(t, 1));
    move(cm, [f[0] + .3, f[1] - .05, f[2] + 2.1], [f[0] + .2, f[1] - .05, f[2] + 1.8], [f[0], f[1] + .1, f[2]], [f[0], f[1] + .1, f[2]], k); return {}; }; })],
  // GUILHERME: "Com gente que tem mais seguidor que você" — sorri de canto e pisca pra câmera
  [F(30, 0), (a, b) => neveD(a, b, (Q) => (t, k, cm, u) => { Q.gu.root.position.set(.6, 0, .6); Q.gu.root.rotation.y = -.2; fala(Q.gu, 'gu', t, 'feliz', soma(G.bracoCruzado, { headZ: 8 }), 1, u > 1.4 ? { blink: 1 } : {}); Q.dom.root.position.set(-.5, 0, -.6); Q.dom.pose(soma(G.maosCintura, vivo(t, 7))); rosto(Q.dom, null, t, 'bravo', { look: [.6, 0] });
    const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + .2, f[1], f[2] + 1.3], [f[0] + .15, f[1], f[2] + 1.05], f, f, k); return {}; })],

  // ===== NARRADOR: "Dois por cento, nove minutos": o visor fica vermelho piscando
  [F(31, 0), (a, b) => closeCtrl(a, b, { rx: -.1, ry: -.2, rz: 0, estado: (t) => ({ ...hudEm(t), on: Math.sin(t * 10) > -.3 ? 1 : .35 }), fundo: '#1A0606', rim: '#FF3A3A', fx: { tint: '#FFE8E8' },
    cam: (cm, k) => move(cm, [.03, .1, .22], [.02, .09, .15], [.0, .086, 0], [.0, .086, 0], k) })],
  // "a barrinha de sinal virou uma setinha": as barras viram uma seta dourada que gira como bússola
  [F(31, 'a barrinha'), (a, b) => closeCtrl(a, b, { rx: -.2, ry: .1, rz: .05, estado: (t) => hudEm(t), fundo: '#120A04', rim: '#FFD23A', cam: (cm, k) => move(cm, [0, .08, .22], [0, .076, .14], [0, .072, 0], [0, .072, 0], k) })],
  // "até parar apontando pra um lado": TRAVA (clic) — e o controle na mão, apontando
  [F(31, 'girando'), (a, b) => closeCtrl(a, b, { rx: -.3, ry: -.3, rz: .1, estado: (t) => hudEm(t), fundo: '#120A04', rim: '#FFD23A', cam: (cm, k) => move(cm, [-.08, .14, .3], [-.05, .12, .22], [0, .07, 0], [0, .07, 0], k) })],
  // "os comentários tavam funcionando": raios de luz descendo do céu e entrando no controle
  [F(31, 'os comentarios'), (a, b) => neveD(a, b, (Q) => { const ra = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.015, .04, 14, 8, 1, true), new THREE.MeshBasicMaterial({ color: i % 2 ? '#FFE07A' : '#FFFFFF', transparent: true, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending })); Q.c.add(m); ra.push(m); }
    return (t, k, cm, u) => { Q.gu.root.position.set(0, 0, .4); Q.gu.root.rotation.y = 0; Q.gu.pose(soma({ shR: [150, 10], elR: 20, headX: -24 }, vivo(t, 1, .5))); rosto(Q.gu, null, t, 'surpreso', { look: [0, .8] }); Q.dom.root.position.set(-1.4, 0, -1.2); Q.dom.pose(soma(G.assustado, vivo(t, 7))); rosto(Q.dom, null, t, 'surpreso');
      const p = Q.cg.ct.position; ra.forEach((m, i) => { const a2 = i / 7 * PI * 2 + t * .4; const top = new THREE.Vector3(p.x + Math.cos(a2) * 5, p.y + 12, p.z + Math.sin(a2) * 5); const mid = top.clone().add(p).multiplyScalar(.5); m.position.copy(mid); m.lookAt(p); m.rotateX(PI / 2); m.scale.y = top.distanceTo(p) / 14; m.material.opacity = (.4 + .4 * Math.sin(t * 9 + i)) * ss(u, .1, .5); });
      move(cm, [1.8, .5, 4.2], [1.5, .45, 3.6], [0, 1.4, .4], [0, 1.6, .4], k); return { bloom: .45 }; }; })],
  // "o imperador arrancou o controle da mão do Guilherme": puxão rápido, ele cai de bunda na neve
  [F(31, 'o imperador arrancou'), (a, b) => neveD(a, b, (Q) => (t, k, cm, u) => { const pu = u > .5; Q.roubado = pu; Q.gu.root.position.set(0, 0, .4); Q.gu.root.rotation.y = -PI / 2 + .3; const cai = ss(u, .5, .35);
    Q.gu.pose(cai > .02 ? soma(G.sentadoChao, { shR: [60, 20] }) : soma({ shR: [70, 0], elR: 20 }, treme(t, .4))); rosto(Q.gu, null, t, cai > .02 ? 'medo' : 'surpreso', { mouth: { open: .8, round: .8 } });
    Q.dom.root.position.set(-.8, 0, .35); Q.dom.root.rotation.y = PI / 2 - .2; Q.dom.pose(pu ? soma({ shL: [120, 30], elL: 30, lean: -10 }, vivo(t, 7)) : soma({ shL: [80, 0], elL: 20, lean: 15 })); rosto(Q.dom, null, t, 'bravo'); Q.dom.capa?.vento(t, 1.2);
    move(cm, [-.2, 1.1, 3.2], [-.3, 1.0, 2.7], [-.4, .8, .4], [-.4, .7, .4], k, { treme: u > .5 && u < .8 ? .03 : 0, t }); return {}; })],
  // "agora com um em cada mão, levantou os dois no alto": contraluz, os dois controles erguidos como troféus
  [F(31, 'agora com um'), (a, b) => neveD(a, b, (Q) => { const ra = [0, 1].map((i) => { const s = sprite(i ? '#5AB8FF' : '#FFD23A', .3, 0); Q.c.add(s); return s; }); return (t, k, cm, u) => { Q.roubado = true; const er = ss(u, .1, 1.0);
    Q.dom.root.position.set(-.6, 0, .2); Q.dom.root.rotation.y = .4; Q.dom.pose(soma({ shL: [lerp(60, 170, er), 20], shR: [lerp(60, 170, er), 20], elL: 10, elR: 10, headX: -16 }, vivo(t, 7, .4))); rosto(Q.dom, null, t, 'feliz', { look: [0, .6] }); Q.dom.capa?.vento(t, 1.6, .5);
    Q.gu.root.position.set(.4, 0, .6); Q.gu.pose(soma(G.sentadoChao, {})); rosto(Q.gu, null, t, 'medo', { look: [-.4, .6] }); ra[0].position.copy(Q.cg.ct.position); ra[1].position.copy(Q.cd.ct.position); ra.forEach((s) => { s.material.opacity = er * (.35 + .15 * Math.sin(t * 7)); });
    const f = P(Q.dom, 0, 0, 0); move(cm, [f[0] + .4, f[1] - 1.2, f[2] + 2.0], [f[0] + .3, f[1] - 1.1, f[2] + 1.7], [f[0], f[1] + .4, f[2]], [f[0], f[1] + .5, f[2]], k); return { exposure: .88, bloom: .45, bloomT: .8, vig: .6 }; }; })],
  // "e apertou o cinco nos dois ao mesmo tempo": os dois dedões no 5
  [F(31, 'e apertou o cinco'), (a, b) => palcoC(a, b, (c) => { const cs = [X.controle({ zero: 'rachado' }), X.controle({ zero: 'azul' })]; const ds = cs.map((ct, i) => { ct.position.x = i ? .1 : -.1; ct.rotation.set(-.2, i ? -.25 : .25, 0); c.add(ct); const d = new THREE.Mesh(new THREE.CapsuleGeometry(.014, .06, 6, 12), new THREE.MeshToonMaterial({ color: '#B8855E' })); d.rotation.x = PI / 2 - .7; c.add(d); return d; });
    return (t, k, cm, u) => { cs.forEach((ct, i) => { ct.upd(t, i ? PALACIO : hudEm(t)); const bt = ct.botoes[5].position.clone(); ct.localToWorld(bt); const kd = clamp((u - .35) / .3); ds[i].position.set(bt.x, bt.y - .03 - .03 * (1 - kd), bt.z + .05 * (1 - kd) + .02); ct.aperta(5, u - .65, COR_PULO[5]); });
      move(cm, [0, .02, .44], [0, .01, .36], [0, -.0, 0], [0, -.0, 0], k); return { tint: '#FFF4E0', bloom: .6 }; }; }, {}, { bg: '#0A0E14' })],
  // ✔ nesse exato momento, o Guilherme caído agarra a ponta da capa (por isso ele pula junto)
  [F(31, 'e apertou o cinco') + 1.6, (a, b) => neveD(a, b, (Q) => (t, k, cm, u) => { Q.roubado = true; Q.dom.root.position.set(-.6, 0, .2); Q.dom.root.rotation.y = .4; Q.dom.pose(soma({ shL: [170, 20], shR: [170, 20], elL: 10, elR: 10, headX: -16 })); rosto(Q.dom, null, t, 'feliz'); Q.dom.capa?.vento(t, 1.4, .5);
    Q.gu.root.position.set(-.6, 0, -1.02); Q.gu.root.rotation.y = .6; const pega = ss(u, .2, .5); Q.gu.pose(soma(G.sentadoChao, { lean: 20, shR: [lerp(40, 100, pega), 0], elR: lerp(60, 20, pega) })); rosto(Q.gu, null, t, 'bravo', { look: [-.3, .3] });
    const m = PM(Q.gu, 'R'); move(cm, [m[0] + .7, m[1] + .2, m[2] + .7], [m[0] + .5, m[1] + .15, m[2] + .5], m, m, k); return {}; })],
  // DOM GUILHERME: "Agora tudo é meu" — gargalhada teatral com a capa voando
  [F(32, 0), (a, b) => neveD(a, b, (Q) => (t, k, cm) => { Q.roubado = true; Q.dom.root.position.set(-.6, 0, .2); Q.dom.root.rotation.y = .3; fala(Q.dom, 'dg', t, 'feliz', soma({ shL: [170, 30], shR: [170, 30], elL: 10, elR: 10, headX: -26, lean: -10 }, { bob: Math.abs(Math.sin(t * 9)) * .02 }), 1.4); Q.dom.capa?.vento(t * 1.5, 2.4, .9);
    Q.gu.root.position.set(-.6, 0, -1.02); Q.gu.pose(soma(G.sentadoChao, { shR: [100, 0], elR: 20 })); rosto(Q.gu, null, t, 'bravo'); const f = P(Q.dom, 0, 0, 0);
    orbita(cm, [f[0], f[1] - .2, f[2]], [2.4, 2.2], [-.4, -.5], 30, 60, k); return { bloom: .5 }; })],

  // ===== "Universo cinco, onde o asteroide errou a Terra": o asteroide passa de raspão
  [F(33, 0), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaAsteroide(x, w, h, t, u * 1.3), { zoom: .08 })],
  // "e os dois caíram numa faixa de ônibus da Marginal Pinheiros": Marginal tomada por plantas gigantes, céu amarelado
  [F(33, 'e os dois cairam'), (a, b) => u5(a, b, (Q) => { const dg = poeiraPouso(Q.c, [Q.gu.root.position.x, 0, Q.gu.root.position.z], '#8AA068'); return (t, k, cm, u) => { const h = queda(u, 2.6, .45); Q.gu.root.position.y = h; Q.dom.root.position.y = h > 0 ? h + .25 : 0;
    Q.gu.pose(h > .05 ? { shL: [150, 40], shR: [150, 40], elL: 20, elR: 20 } : soma(G.sentadoChao, vivo(t, 1, .4))); Q.dom.pose(h > .05 ? { shL: [170, 20], shR: [170, 20] } : soma({ shL: [150, 20], shR: [150, 20], elL: 10, elR: 10 }, vivo(t, 7, .3)));
    rosto(Q.gu, null, t, 'surpreso'); rosto(Q.dom, null, t, 'feliz'); Q.dom.capa?.vento(t, 1); dg(u - .45); const g = Q.gu.root.position; move(cm, [g.x + 5.5, 1.7, g.z + 4.5], [g.x + 4.4, 1.4, g.z + 3.6], [g.x - 2, 1.6, g.z - .8], [g.x - 2.4, 1.8, g.z - .8], k); return {}; }; })],
  // "na frente do mesmo titanossauro de vinte metros": câmera baixa, ele enorme virado pros dois
  [F(33, 'na frente do mesmo'), (a, b) => u5(a, b, (Q) => (t, k, cm) => { Q.gu.pose(soma(G.sentadoChao, { headX: -30 })); rosto(Q.gu, null, t, 'medo', { look: [0, .9] }); Q.dom.pose(soma({ shL: [150, 20], shR: [150, 20], elL: 10, elR: 10, headX: -30 }, treme(t, .4))); rosto(Q.dom, null, t, 'medo', { look: [0, .9] });
    const g = Q.gu.root.position; move(cm, [g.x + 4.2, .5, g.z + 3.4], [g.x + 3.8, .45, g.z + 3.0], [g.x - 3, 3.6, g.z - .6], [g.x - 3.5, 4.6, g.z - .6], k); return {}; }, { fov: 70 })],
  // ✔ a parte de trás do corpo dele ainda atravessa a mesma rachadura baixa (metade em cada universo)
  [F(33, 'que tinha vazado') - .2, (a, b) => u5(a, b, (Q) => (t, k, cm) => { orbita(cm, [-12, 4, -3.6], [26, 24], [6, 7], 140, 115, k); return {}; })],
  // "o bicho abaixou o pescoço até a coroa do imperador": o pescoço descendo devagar, a sombra cobrindo o imperador
  [F(33, 'o bicho abaixou'), (a, b) => u5(a, b, (Q) => (t, k, cm, u) => { const d = ss(u, .1, 2.6); Q.dpose = { ergue: lerp(.55, -3.3, d), vira: 0 }; Q.dom.pose(soma({ shL: [170, 20], shR: [170, 20], elL: 10, elR: 10, headX: -40 * d }, treme(t, .3 + d))); rosto(Q.dom, null, t, 'medo', { look: [-.3, .8], mouth: { open: .5 * d, round: 1 } });
    Q.gu.pose(soma(G.sentadoChao, { headX: -20 })); rosto(Q.gu, null, t, 'medo'); const f = P(Q.dom, 0, .1, 0); move(cm, [f[0] - .6, f[1] - .4, f[2] + 3.4], [f[0] - .6, f[1] - .3, f[2] + 2.8], [f[0] - 1.0, f[1] + 1.2, f[2]], [f[0] - .8, f[1] + .4, f[2]], k); return { exposure: lerp(1, .85, d) }; })],
  // "e mugiu" + DOM GUILHERME: "Guardas!" — o bafo sopra a capa e o cabelo, a coroa gira na cabeça, grito agudo
  [F(33, 'e mugiu'), (a, b) => u5(a, b, (Q) => { const ba = []; for (let i = 0; i < 24; i++) { const s = sprite('#F4FFE8', .4, 0); Q.c.add(s); ba.push(s); } return (t, k, cm, u) => { Q.dpose = { ergue: -3.3, vira: 0 }; const hp = new THREE.Vector3(); Q.D.cab.getWorldPosition(hp);
    ba.forEach((s, i) => { const f = ((u * 1.4) + i / 24) % 1; s.position.set(hp.x + .8 + f * 2.4, hp.y - .2 + Math.sin(i) * .3 * f, hp.z + Math.cos(i * 1.3) * .5 * f); s.scale.setScalar(.3 + f); s.material.opacity = u < 1.0 ? (1 - f) * .5 : 0; });
    Q.dom.coroa.rotation.y = t * 9; fala(Q.dom, 'dg', t, 'medo', soma({ shL: [160, 30], shR: [160, 30], elL: 30, elR: 30, lean: -16 }, treme(t, 1.6)), 1.4); Q.dom.capa?.vento(t * 3, 3, 1.3); Q.gu.pose(soma(G.sentadoChao, { lean: -20 })); rosto(Q.gu, null, t, 'surpreso');
    const f = P(Q.dom, 0, 0, 0); move(cm, [f[0] - .5, f[1], f[2] + 2.0], [f[0] - .5, f[1], f[2] + 1.7], [f[0] - .7, f[1] + .35, f[2]], [f[0] - .7, f[1] + .35, f[2]], k, { treme: .03, t }); return {}; }; })],

  // ===== "E o imperador fez o que todo imperador faz sem guarda": ele treme, olha pra trás...
  [F(35, 0), (a, b) => u5(a, b, (Q) => (t, k, cm, u) => { Q.dpose = { ergue: -3.1 + Math.sin(t) * .15 }; const vi = ss(u, 1.6, .6); Q.dom.root.rotation.y = lerp(-PI / 2, PI / 2, vi); Q.dom.pose(soma(G.assustado, treme(t, 1.2))); rosto(Q.dom, null, t, 'medo', { look: [0, .5] }); Q.gu.pose(soma(G.sentadoChao, vivo(t, 1)));
    rosto(Q.gu, null, t, 'desconfiado', { look: [-.5, .3] }); const f = P(Q.dom, 0, -.3, 0); move(cm, [f[0] + 2.4, f[1] + .3, f[2] + 2.0], [f[0] + 2.0, f[1] + .3, f[2] + 1.7], f, f, k); return {}; })],
  // "largou tudo e correu": a capa enrosca nas pernas e os dois controles voam das mãos em câmera lenta
  [F(35, 'largou tudo'), (a, b) => u5(a, b, (Q) => (t, k, cm, u) => { Q.donoG = 'solto'; Q.donoD = 'solto'; Q.dpose = { ergue: -2.6 }; const x0 = Q.hp.x + 1.3; Q.dom.root.position.set(x0 + u * 2.4, 0, Q.hp.z - .1 - u * .6); Q.dom.root.rotation.y = PI / 2 + .2; Q.dom.pose(soma(correr(t, 3.4), { shL: [160, 40], shR: [160, 40] })); rosto(Q.dom, null, t, 'medo', { mouth: { open: 1, round: 1 } }); Q.dom.capa?.vento(t, 2.6, .9);
    for (const [ct, i] of [[Q.cg.ct, 0], [Q.cd.ct, 1]]) { const f = clamp(u / 1.4); ct.position.set(x0 + .3 + f * (1.2 + i * .5), 1.4 + Math.sin(f * PI) * 1.0 - f * 1.3, Q.hp.z - .1 + (i ? .6 : -.4) * f); ct.rotation.set(t * 6 + i, t * 4, i); }
    Q.gu.pose(soma(G.sentadoChao, vivo(t, 1))); rosto(Q.gu, null, t, 'surpreso', { look: [.5, .3] }); move(cm, [x0 + 2.4, 1.0, Q.hp.z + 4.2], [x0 + 2.8, 1.0, Q.hp.z + 3.8], [x0 + 1.2, 1.1, Q.hp.z], [x0 + 1.8, .9, Q.hp.z], k); return {}; })],
  // "os dois controles quicaram no asfalto": quicando com faíscas
  [F(35, 'os dois controles'), (a, b) => u5(a, b, (Q) => { const fa = []; for (let i = 0; i < 20; i++) { const s = sprite(i % 2 ? '#FFE07A' : '#FFFFFF', .05, 0); Q.c.add(s); fa.push(s); } return (t, k, cm, u) => { Q.donoG = 'solto'; Q.donoD = 'solto'; Q.dom.root.position.set(Q.hp.x + 30, 0, Q.hp.z); const x0 = Q.hp.x + 3.2; Q.gu.pose(soma(G.sentadoChao, vivo(t, 1))); rosto(Q.gu, null, t, 'surpreso', { look: [.6, -.2] });
    [Q.cg.ct, Q.cd.ct].forEach((ct, i) => { const q = u * 3.2 + i * .7; const y = Math.abs(Math.sin(q)) * .45 * Math.exp(-u * 1.2) + .03; ct.position.set(x0 + i * .5 + u * .25, y, Q.hp.z + (i ? .3 : -.3)); ct.rotation.set(PI / 2 - .1, q * 2, i); });
    fa.forEach((s, i) => { const f = (u * 2 + i / 20) % 1; s.position.set(x0 + (i % 2) * .5 + Math.sin(i) * f * .4, f * .3, Q.hp.z + Math.cos(i) * f * .4); s.material.opacity = (1 - f) * .9 * (u < 1.6 ? 1 : 0); });
    move(cm, [x0 + .2, .25, Q.hp.z + 1.4], [x0 + .4, .22, Q.hp.z + 1.1], [x0 + .25, .1, Q.hp.z], [x0 + .35, .08, Q.hp.z], k); return {}; }; })],
  // "e o Guilherme se jogou em cima dos dois": mergulho em câmera lenta, os chinelos voando
  [F(35, 'e o guilherme se jogou'), (a, b) => u5(a, b, (Q) => (t, k, cm, u) => { Q.donoG = 'solto'; Q.donoD = 'solto'; Q.dom.root.position.set(Q.hp.x + 30, 0, Q.hp.z); const x0 = Q.hp.x + 3.2; [Q.cg.ct, Q.cd.ct].forEach((ct, i) => { ct.position.set(x0 + i * .5, .03, Q.hp.z + (i ? .3 : -.3)); ct.rotation.set(PI / 2 - .1, i, 0); });
    const f = smooth(clamp(u / 2)); Q.gu.root.position.set(lerp(Q.hp.x + 1.2, x0 - .6, f), Math.sin(f * PI) * .7 + lerp(.15, .25, f), Q.hp.z); Q.gu.root.rotation.order = 'YXZ'; Q.gu.root.rotation.set(lerp(0, PI / 2 - .2, f), PI / 2, 0);
    Q.gu.pose({ shL: [170, 10], shR: [170, 10], elL: 10, elR: 10, hipL: [-10, 0], hipR: [-20, 0], knL: 30, knR: 50, headX: -30 }); rosto(Q.gu, null, t, 'bravo', { mouth: { open: 1, round: .7 } });
    const g = Q.gu.root.position; cm.position.set(g.x + .2, .7, g.z + 3.0); cm.lookAt(g.x + .2, g.y + .35, g.z); return {}; })],
  // "trinta segundos, ele pegou o controle do palácio": a mão pega o controle de zero azul
  [F(35, 'trinta segundos'), (a, b) => u5(a, b, (Q) => (t, k, cm, u) => { Q.donoG = 'solto'; Q.donoD = 'gu'; const x0 = Q.hp.x + 3.2; Q.dom.root.position.set(Q.hp.x + 30, 0, Q.hp.z); Q.cg.ct.position.set(x0, .03, Q.hp.z - .3); Q.cg.ct.rotation.set(PI / 2 - .1, 0, 0);
    Q.gu.root.position.set(x0 - .9, 0, Q.hp.z + .1); Q.gu.root.rotation.set(0, PI / 2, 0); Q.gu.pose(soma(G.ajoelhado, { shR: [lerp(40, 70, ss(u, 0, 1)), 0], elR: 60, headX: 20 })); rosto(Q.gu, null, t, 'bravo', { look: [0, -.4] });
    const h = new THREE.Vector3(); Q.gu.hands.R.getWorldPosition(h); Q.cd.ct.position.copy(h).add(new THREE.Vector3(.05, 0, 0)); Q.cd.ct.rotation.set(-.4, PI / 2, 0); move(cm, [h.x + .6, h.y + .3, h.z + .7], [h.x + .45, h.y + .2, h.z + .5], [h.x, h.y, h.z], [h.x, h.y, h.z], k); return {}; })],
  // "com o zero inteiro": close no zero azul brilhando
  [F(35, 'com o zero inteiro'), (a, b) => closeCtrl(a, b, { zero: 'azul', rx: 0, ry: 0, rz: 0, estado: PALACIO, fundo: '#0A1A0E', rim: '#5AB8FF', cam: (cm, k) => move(cm, [.02, -.05, .26], [0, -.06, .12], [0, -.058, 0], [0, -.062, 0], k, { ease: 'out' }) })],
  // "e apertou": o dedo aperta o zero, uma onda de luz azul explode em círculo
  [F(35, 'e apertou'), (a, b) => closeCtrl(a, b, { zero: 'azul', n: 0, tp: .35, cor: '#5AB8FF', estado: PALACIO, fundo: '#0A1A0E', rim: '#5AB8FF', fx: { bloom: .9, bloomT: .5 }, cam: (cm, k) => move(cm, [.0, -.04, .3], [0, -.05, .24], [0, -.058, 0], [0, -.06, 0], k, { treme: .004 }) })],
  // "as rachaduras fecharam como zíper, em quarenta céus ao mesmo tempo": mosaico de 40 céus fechando juntos
  [F(35, 'as rachaduras') + .4, (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaMosaico(x, w, h, t, u, .5), { zoom: .05 })],
  // "o segundo sol sumiu de cima da Paulista": o céu fecha, o segundo sol some, gente comemorando
  [F(35, 'o segundo sol'), (a, b) => paulista(a, b, (Q) => (t, k, cm, u) => { const fe = ss(u, .2, 1.8); Q.e = { abre: 1, fecha: fe, sol2: 1 - ss(u, .4, 1.4) }; if (u > 1.4) Q.K.forEach((p, i) => { p.pose(soma(G.comemora, pular(t, 2, i * .3))); rosto(p, null, t, 'feliz', { look: [0, .5] }); });
    move(cm, [5.6, 1.3, -1], [5.0, 1.6, -4], [9, 8, -40], [4, 40, -170], k); return {}; })],
  // "a carruagem sumiu do Viaduto do Chá": some num brilho dourado, o cocheiro acenando
  [F(35, 'a carruagem'), (a, b) => viaduto(a, b, (Q) => { const br = []; for (let i = 0; i < 30; i++) { const s = sprite(i % 2 ? '#FFE07A' : '#FFFFFF', .2, 0); Q.c.add(s); br.push(s); } return (t, k, cm, u) => { Q.pos(-2); const sm = ss(u, 1.1, 1.0); for (const o2 of [Q.car, ...Q.cav.map((m) => m.g), Q.co.root]) o2.scale.setScalar(Math.max(.001, 1 - sm));
    Q.co.pose(soma({ shR: [150, 30 + Math.sin(t * 8) * 15], elR: 30 })); rosto(Q.co, null, t, 'feliz'); br.forEach((s, i) => { const f = (u * .9 + i / 30) % 1; s.position.set(-1.6 + Math.sin(i * 2) * 1.4, .5 + f * 3, -2 + Math.cos(i * 3) * 2.2); s.material.opacity = sm > .05 ? (1 - f) * .9 : 0; });
    move(cm, [3.2, 2.0, 5.0], [3.0, 2.1, 4.4], [-1.6, 1.4, -1], [-1.6, 1.4, -1], k); return {}; }; })],
  // "e o titanossauro da nossa Marginal voltou pra Marginal dele": some num brilho; o motorista coça a cabeça olhando o vazio
  [F(35, 'e o titanossauro'), (a, b) => marginal(a, b, (Q) => { const br = []; for (let i = 0; i < 40; i++) { const s = sprite(i % 2 ? '#B8FFB0' : '#FFFFFF', .6, 0); Q.c.add(s); br.push(s); } return (t, k, cm, u) => { const sm = ss(u, .3, 1.4); Q.D.g.scale.setScalar(Math.max(.001, 1 - sm)); Q.D.g.visible = sm < .99;
    br.forEach((s, i) => { const f = (u * .7 + i / 40) % 1; s.position.set(Math.sin(i * 2.3) * 6, 1 + f * 10, Math.cos(i * 1.7) * 2.5); s.material.opacity = sm > .02 && sm < .99 ? (1 - f) * .8 : 0; });
    if (u > 2) { Q.mot.pose(soma({ shR: [150, -10], elR: 150 + Math.sin(t * 12) * 10, headZ: 8 }, vivo(t, 2))); rosto(Q.mot, null, t, 'desconfiado', { look: [-.6, .3] }); }
    move(cm, [12, 2.2, 6], [11, 2.0, 5], [0, 4, 0], [2, 2, 1], k); return {}; }; })],
  // "e quem tinha pulado de controle, ficou onde tava": o imperador lá longe no universo 5, ainda correndo do dinossauro
  [F(35, 'e quem tinha'), (a, b) => u5(a, b, (Q) => (t, k, cm, u) => { Q.donoG = 'solto'; Q.donoD = 'solto'; Q.cg.ct.visible = false; Q.cd.ct.visible = false; Q.gu.root.visible = false; Q.D.g.position.x = 6 + u * 3; Q.D.anda(6 + u * 3, t);
    Q.dom.root.position.set(Q.hp.x + 14 + u * 4.5, 0, Q.hp.z + .6 + Math.sin(u * 3) * .3); // corre pela faixa livre, longe dos carros Q.dom.root.rotation.y = PI / 2; Q.dom.pose(soma(correr(t, 3.4), { shL: [160, 40], shR: [160, 40] })); rosto(Q.dom, null, t, 'medo'); Q.dom.capa?.vento(t, 2.4, .9);
    move(cm, [Q.hp.x + 34, 4, Q.hp.z + 14], [Q.hp.x + 36, 4.5, Q.hp.z + 12], [Q.hp.x + 12, 3, Q.hp.z], [Q.hp.x + 17, 3, Q.hp.z], k); return {}; })],
  // "um por cento no controle da avó, a setinha apontando reto": HUD 1% vermelho e a seta dourada reta
  [F(35, 'um por cento'), (a, b) => closeCtrl(a, b, { rx: -.15, ry: .2, rz: 0, estado: (t) => ({ ...hudEm(t), on: Math.sin(t * 8) > -.4 ? 1 : .4 }), fundo: '#1A0606', rim: '#FF3A3A', cam: (cm, k) => move(cm, [.02, .1, .26], [.0, .09, .18], [0, .08, 0], [0, .08, 0], k) })],
  // "o plástico esquentando na mão": a mão dele com o controle soltando vapor
  [F(35, 'o plastico'), (a, b) => u5(a, b, (Q) => { const vp = []; for (let i = 0; i < 16; i++) { const s = sprite('#F4F4F4', .12, 0); Q.c.add(s); vp.push(s); } return (t, k, cm) => { Q.donoG = 'gu'; Q.donoD = 'solto'; Q.dom.root.visible = false; Q.cd.ct.position.set(0, -50, 0);
    Q.gu.root.position.set(Q.hp.x + 2.6, 0, Q.hp.z + .4); Q.gu.root.rotation.y = .6; Q.gu.pose(soma({ shR: [58, 6], elR: 80, headX: 16 }, treme(t, .4))); rosto(Q.gu, null, t, 'preocupado', { look: [0, -.7] }); const p = Q.cg.ct.position;
    vp.forEach((s, i) => { const f = (t * .8 + i / 16) % 1; s.position.set(p.x + Math.sin(i * 2) * .06, p.y + .05 + f * .5, p.z + Math.cos(i * 3) * .06); s.scale.setScalar(.06 + f * .2); s.material.opacity = (1 - f) * .5; });
    move(cm, [p.x + .5, p.y + .2, p.z + .6], [p.x + .35, p.y + .15, p.z + .45], [p.x, p.y + .05, p.z], [p.x, p.y + .05, p.z], k); return {}; }; })],
  // "e o Guilherme apertou o último pulo": dourado e mais longo
  [F(35, 'e o guilherme apertou'), (a, b) => closeCtrl(a, b, { n: 5, tp: .5, cor: COR_PULO.casa, estado: (t) => hudEm(t), fundo: '#1A1206', rim: '#FFC860', cam: (cm, k) => move(cm, [.0, .01, .32], [0, 0, .24], [0, .0, 0], [0, 0, 0], k) })],
  // "com o controle do imperador no bolso": ele vira um risco de luz dourada; o controle azul aparece no bolso da bermuda
  [F(35, 'com o controle do'), (a, b) => u5(a, b, (Q) => { const ri = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 3.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: COR_PULO.casa, transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })); Q.c.add(ri); return (t, k, cm, u) => { Q.donoG = 'gu'; Q.donoD = 'bolso'; Q.dom.root.visible = false;
    Q.gu.root.position.set(Q.hp.x + 2.6, 0, Q.hp.z + .4); Q.gu.root.rotation.y = .3; const s = ss(u, 1.6, .5); Q.gu.root.scale.set(1 - s, 1 + s * 2, 1 - s); Q.gu.root.visible = s < .98; Q.gu.pose(soma({ shR: [58, 6], elR: 80 }, vivo(t, 1, .5))); rosto(Q.gu, null, t, 'feliz', { look: [0, 0] });
    Q.gu.root.updateWorldMatrix(true, true); const bp = Q.gu.root.localToWorld(new THREE.Vector3(.14, .48, .1)); Q.cd.ct.position.copy(bp); Q.cd.ct.quaternion.copy(Q.gu.root.quaternion); Q.cd.ct.visible = Q.gu.root.visible; Q.cd.ct.scale.setScalar(1 - s);
    ri.position.set(Q.gu.root.position.x, 1.6, Q.gu.root.position.z); ri.material.opacity = ss(u, .9, .6) * .7 * (1 - ss(u, 2.2, .3)); const f = P(Q.gu, 0, -.4, 0); move(cm, [f[0] + .8, f[1] + .1, f[2] + 2.0], [f[0] + .6, f[1] + .1, f[2] + 1.6], f, f, k); return { bloom: .5 + s * .4, exposure: 1 + s * .3 }; }; })],

  // ===== "sala da avó, cheiro de café": cores quentes de verdade, xícara soltando vapor — ele cai sentado no tapete
  [F(35, 'sala da avo'), (a, b) => sala(a, b, (Q) => { const dg = poeiraPouso(Q.c, [-1.1, 0, .4], '#C8B8A0', 10); return (t, k, cm, u) => { Q.e = { tv: 1, abre: 0, violeta: 0 }; const h = queda(u, 1.4, .35); Q.gu.root.position.set(-1.1, h, .4); Q.gu.root.rotation.y = .5;
    Q.gu.pose(h > .05 ? { shL: [150, 40], shR: [150, 40] } : soma(G.sentadoChao, vivo(t, 1, .4))); rosto(Q.gu, null, t, 'surpreso', { look: [.3, .3] }); dg(u - .35); Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'feliz', { look: [-.6, -.2] });
    move(cm, [-2.1, 1.5, 2.1], [-1.9, 1.3, 1.8], [-.5, .6, -.5], [-.6, .6, -.4], k); return {}; }; })],
  // "a novela de volta no volume máximo": a TV de tubo com a novela
  [F(35, 'a novela'), (a, b) => sala(a, b, (Q) => (t, k, cm) => { Q.e = { tv: 1, abre: 0, violeta: 0 }; Q.gu.root.position.set(-1.1, 0, .4); Q.gu.root.rotation.y = .5; Q.gu.pose(soma(G.sentadoChao, vivo(t, 1, .4))); rosto(Q.gu, null, t, 'feliz'); Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'feliz', { look: [0, .1] });
    const tv = Q.S.tv.position; move(cm, [tv.x + .3, tv.y + .32, tv.z - 1.3], [tv.x + .1, tv.y + .3, tv.z - .95], [tv.x, tv.y + .3, tv.z], [tv.x, tv.y + .3, tv.z], k); return {}; })],
  // "o relógio da parede marcando cinco e dezesseis": o cuco em 17:16
  [F(35, 'o relogio'), (a, b) => sala(a, b, (Q) => (t, k, cm) => { Q.e = { tv: 1, abre: 0, violeta: 0 }; Q.gu.root.position.set(-1.1, 0, .4); Q.gu.root.rotation.y = .5; Q.gu.pose(soma(G.sentadoChao, vivo(t, 1, .4))); Q.av.pose(avSentada(t));
    const cc = new THREE.Vector3(); Q.S.cuco.getWorldPosition(cc); move(cm, [cc.x - .1, cc.y + .2, cc.z + 1.3], [cc.x, cc.y + .2, cc.z + .9], [cc.x, cc.y + .2, cc.z], [cc.x, cc.y + .2, cc.z], k); return {}; })],
  // "e o controle da avó, zerado, apagando devagar": o visor indo de 0% pra preto
  [F(35, 'e o controle da avo'), (a, b) => closeCtrl(a, b, { rx: -.15, ry: .15, rz: 0, estado: (t, u) => ({ bat: 0, min: 0, sinal: 5, seta: .35, on: 1 - ss(u, 1.3, 1.8), cor: '#FF3A3A' }), fundo: '#1A120A', rim: '#FFC890', fx: { tint: '#FFF0E0' },
    cam: (cm, k) => move(cm, [.03, .1, .26], [.0, .092, .18], [0, .085, 0], [0, .085, 0], k) })],
], F(36, 0));
export { u5, neveD };
