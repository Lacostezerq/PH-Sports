// BLOCO C — 237.5 a 375.6 s: dia 3 no corpo do Rafa (casa, celular, escola, carteirinha, triagem, autorização),
// meia-noite 3 (tampa o ouvido) e dia 4 no corpo da Dona Sônia (cozinha, alarme, assinatura, o abraço).
import * as THREE from 'three';
import { cena, ator, rosto, clamp, lerp, smooth, easeIO, easeOut, deitado, fixo, traj, G, soma, vivo, vivoS, andar, correr, sprite, chacoalha, jato,
  D3, D4, MEMO, almaOn, almaGui, lembraPose, squash, respira } from './tc_comum.js';
import * as L from './tc_lugares.js';
import * as E from './tc_elenco.js';
import * as M from '../../../mundo/cidade/moveis.js';
import { P, PM, PR, vai, mixP, fechaOlho, sentado } from './tc_planos.js';
import { alcanca } from './ik.js';
import { acenar, rir, treme } from './mov.js';
import { rb, bx, cyl } from './motor/toon.js';

const PI = Math.PI;
const V3 = (a) => new THREE.Vector3(...a);
const texto = (x, s, cx, cy, sz, cor, peso = 700, al = 'center', fam = 'Inter') => { x.font = `${peso} ${sz}px ${fam}`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = cor; x.fillText(s, cx, cy); };
/** Rascunho nunca enviado pro Guilherme. */
const telaRascunho = (x, W, H) => { x.fillStyle = '#F4F4F6'; x.fillRect(0, 0, W, H); x.fillStyle = '#2A2E3A'; x.fillRect(0, 0, W, H * .12); texto(x, 'Guilherme', W * .5, H * .065, W * .075, '#FFFFFF', 800);
  x.fillStyle = '#DCE8F6'; x.beginPath(); x.roundRect(W * .08, H * .72, W * .84, H * .12, 24); x.fill(); texto(x, 'foi mal, mano.', W * .13, H * .755, W * .068, '#1E1E24', 600, 'left'); texto(x, 'melhora', W * .13, H * .805, W * .068, '#1E1E24', 600, 'left');
  x.fillStyle = '#9AA0AC'; x.beginPath(); x.arc(W * .86, H * .78, W * .05, 0, 7); x.fill(); texto(x, 'rascunho', W * .5, H * .88, W * .05, '#C8302A', 700); };
const telaViral = (n) => (x, W, H) => { x.fillStyle = '#0E0E14'; x.fillRect(0, 0, W, H); x.fillStyle = '#F4DCE8'; x.fillRect(W * .05, H * .1, W * .9, H * .55); x.fillStyle = '#C86AA8'; x.beginPath(); x.arc(W / 2, H * .33, W * .17, 0, 7); x.fill();
  texto(x, 'ESTAGIÁRIA DO HEMOCENTRO', W / 2, H * .72, W * .055, '#FFFFFF', 900); texto(x, `${n} visualizações`, W / 2, H * .79, W * .06, '#B8B8C4', 700); };

/** O miolo da geladeira (prateleiras quase vazias) colado na frente do corpo dela. */
const interiorGel = (c) => { const g = new THREE.Group(); g.position.set(-1.85, 0, -1.6 + .335); c.add(g); g.add(bx(.62, 1.62, .01, '#7A8894', 0, .92, 0));
  for (const y of [.45, .85, 1.25]) g.add(bx(.6, .015, .1, '#E8F0F4', 0, y, .05)); g.add(cyl(.035, .035, .2, '#E8E2C8', -.18, .56, .05, { seg: 10 })); g.add(rb(.1, .06, .08, '#D84A3A', .15, .88, .05, { r: .02 }));
  const l = new THREE.PointLight('#E8F4FF', .35, 1.5); l.position.set(0, 1.4, .25); g.add(l); return g; };
// ------------------------------------------------------------------ DIA 3: A CASA DO RAFA
const RX = -.8, RZ = -.4;
export const CASA_RAFA = [
  // 237.5–241.0 "Não, não, não, qualquer um menos esse": o Rafa (com a voz do Guilherme) se desesperando no espelho, mãos na cabeça
  cena(237.5, 241.0, { fov: 34 }, (c) => { const Q = L.quartoRafa(c); const r = ator(c, E.RAFA, 1.2, .55, PI / 2);
    return (t, k, cm) => { Q.sacoAnda(t, .3); r.place(1.15, .55, 0, PI / 2 + Math.sin(t * 6) * .25); r.pose(soma(G.maosCabeca, { lean: -6 + Math.sin(t * 6) * 4 })); rosto(r, 'gr', t, 'medo');
      traj(cm, [1.95, 1.55, 1.55], [1.7, 1.5, 1.2], P(r, 0, .1, 0), P(r, 0, .15, 0), easeIO(k)); return D3; }; }),
  // 241.0–244.4 "mas o Guilherme descobriu coisas sobre o Rafa que ninguém sabia": ele olha o quarto devagar (câmera atrás, depois vira)
  cena(241.0, 244.4, { fov: 38 }, (c) => { const Q = L.quartoRafa(c); const r = ator(c, E.RAFA, .4, .3, -PI * .7);
    return (t, k, cm, u) => { Q.sacoAnda(t, .3); r.place(.4, .3, 0, lerp(-PI * .6, -PI * .9, smooth(k))); r.pose(soma(vivo(t, 3), { headX: 8 })); rosto(r, null, t, 'desconfiado', { look: [Math.sin(t) * .5, 0] });
      const a = lerp(-PI * .6, -PI * .9, smooth(k)) + .35 - k * .3; fixo(cm, [.4 + Math.sin(a) * 1.5, 1.55, .3 + Math.cos(a) * 1.5], [.4, 1.3, .3]); return D3; }; }),
  // 244.4–246.8 "a geladeira da casa tava quase vazia": câmera DE DENTRO da geladeira, porta abrindo, o Rafa olhando
  cena(244.4, 246.8, { fov: 40 }, (c) => { const K = L.cozinhaSonia(c, { frio: true }); const r = ator(c, E.RAFA, -1.5, -.45, PI); const dentro = interiorGel(c);
    return (t, k, cm, u) => { K.abreGel(smooth(clamp(u / .7)) * .9); r.place(-1.45, -.45, 0, PI + .25); r.pose(soma(vivo(t, 3), { shL: [60, 30], elL: 30, headX: 14 })); rosto(r, null, t, u > .9 ? 'triste' : 'neutro', { look: [0, -.4] });
      traj(cm, [-1.3, 2.25, -.45], [-1.35, 2.2, -.6], [-1.85, 1.0, -1.3], [-1.85, .9, -1.3], easeIO(k)); return { ...D3, vig: .8, exposure: .8, bloom: .1 }; }; }),
  // 246.8–249.2 "o pai tinha ido embora fazia dois anos": o porta-retrato rasgado (metade da foto arrancada)
  cena(246.8, 249.2, { fov: 26 }, (c) => { const Q = L.quartoRafa(c);
    return (t, k, cm) => { Q.foto.updateWorldMatrix(true, true); const f = Q.foto.localToWorld(new THREE.Vector3(0, .14, 0)).toArray(); vai(cm, [f[0] + .25, f[1] + .1, f[2] + .7], [f[0] + .12, f[1] + .05, f[2] + .45], f, f, easeIO(k)); return { ...D3, focus: lerp(.75, .48, k), range: .12, blur: 6 }; }; }),
  // 249.2–251.4 "a mãe trabalhava em dois empregos": o calendário cheio de turnos riscados
  cena(249.2, 251.4, { fov: 28 }, (c) => { const Q = L.quartoRafa(c);
    return (t, k, cm) => { traj(cm, [-1.0, 1.62, -.2], [-1.15, 1.6, -.45], [-1.9, 1.62, -.6], [-1.9, 1.58, -.6], k); return D3; }; }),
  // 251.4–253.3 "e o Rafa passava a noite lavando carro": o uniforme molhado do LAVA-JATO e as galochas
  cena(251.4, 253.3, { fov: 32 }, (c) => { const Q = L.quartoRafa(c);
    return (t, k, cm) => { traj(cm, [.75, 1.1, -1.35], [.95, 1.5, -1.6], [1.9, 1.2, -1.55], [1.9, 1.48, -1.55], easeIO(k)); return D3; }; }),
  // 253.3–255.4 "num lava-jato pra ajudar em casa": lembrança — o Rafa de noite com a mangueira lavando um carro
  cena(253.3, 255.4, { fov: 36, bg: '#06080E' }, (c) => { L.palcoPreto(c, { amb: .25 }); const car = M.carro('#8A9AB0', 3); car.position.set(0, 0, 0); c.add(car); const r = ator(c, E.RAFA_MANGA, 1.6, .6, -PI / 2);
    const lz = new THREE.SpotLight('#C8D8FF', 30, 10, .5, .5, 1.2); lz.position.set(1, 5, 2); lz.target.position.set(0, 0, 0); c.add(lz, lz.target); const ag = jato(c, [1.2, 1.0, .6], [-1.8, .4, 0], { n: 120, vida: .7, abre: .5, size: .05, vel: 3, cor: '#D8ECFF' });
    return (t, k, cm, u) => { r.place(1.65, .6, 0, -PI / 2); r.pose(soma(vivo(t, 2), { shR: [60, 10], elR: 30, shL: [50, 10], elL: 50, lean: 6 })); rosto(r, null, t, 'tedio', { look: [0, -.2] }); ag(u % .7);
      traj(cm, [3.2, 1.4, 2.4], [2.8, 1.3, 2.8], [.8, .9, .3], [.9, .9, .3], easeIO(k)); return { ...MEMO, tint: '#C8D4F0', sat: .45, exposure: .9, bloom: .3, bloomT: .8 }; }; }),
  // 255.4–259.2 "e no celular dele tinha uma mensagem escrita e nunca enviada": ele pega o celular da cômoda
  cena(255.4, 259.2, { fov: 34 }, (c) => { const Q = L.quartoRafa(c); const r = ator(c, E.RAFA, -1.3, -1.0, PI * .85); Q.celular.visible = false; const cel = L.celularTC(); c.add(cel); cel.tela('r', telaRascunho);
    return (t, k, cm, u) => { r.place(-1.3, -1.0, 0, PI * .85); const base = soma(vivo(t, 3), { headX: 18, lean: 8 }); r.pose(base); const pc = [-1.6, .555, -1.45]; const pega = smooth(clamp((u - .4) / .6));
      if (u < .7) { cel.position.set(...pc); cel.rotation.set(-PI / 2, 0, 0); alcanca(r, 'R', mixP(P(r, .1, -.8, .3), [pc[0], pc[1] + .04, pc[2]], smooth(clamp(u / .5))), base, { cot: 20 }); }
      else { const p = mixP([pc[0], pc[1] + .03, pc[2]], P(r, -.05, -.05, .35), pega); cel.position.set(...p); cel.lookAt(V3(P(r, 0, .3, 0))); alcanca(r, 'R', [p[0], p[1] - .06, p[2]], base, { cot: 20 }); }
      rosto(r, null, t, 'desconfiado', { look: [0, -.5] }); traj(cm, [-.4, 1.5, .2], [-.55, 1.45, -.05], [-1.5, .9, -1.3], P(r, 0, -.05, .3), easeIO(k)); return D3; }; }),
  // 259.2–262.0 "pro Guilherme: foi mal, mano. melhora": close na tela (lupa no "melhora" — UI)
  cena(259.2, 262.0, { fov: 26, perto: true }, (c) => { const Q = L.quartoRafa(c); const r = ator(c, E.RAFA, -1.3, -1.0, PI * .85); const cel = L.celularTC(); c.add(cel); cel.tela('r', telaRascunho);
    return (t, k, cm) => { r.place(-1.3, -1.0, 0, PI * .85); const base = soma(vivo(t, 3), { headX: 18, lean: 8 }); r.pose(base); const p = P(r, -.05, -.05, .38); cel.position.set(...p); cel.lookAt(V3(P(r, 0, .3, 0))); alcanca(r, 'R', [p[0], p[1] - .06, p[2]], base, { cot: 20 });
      const cp = cel.position.toArray(); const lp = cel.localToWorld(new THREE.Vector3(-.01, -.04, 0)).toArray(); vai(cm, mixP(cp, P(r, 0, .3, 0), .55), mixP(lp, P(r, 0, .3, 0), .3), cp, lp, easeIO(k)); return { ...D3, focus: .2, range: .08, blur: 4 }; }; }),
  // 262.0–263.3 "Melhora de quê?": o rosto do Rafa confuso (fala gr)
  cena(262.0, 263.3, { fov: 30 }, (c) => { const Q = L.quartoRafa(c); const r = ator(c, E.RAFA, -1.3, -1.0, PI * .85); const cel = L.celularTC(); c.add(cel); cel.tela('r', telaRascunho);
    return (t, k, cm) => { r.place(-1.3, -1.0, 0, PI * .85); const base = soma(vivo(t, 3), { headX: 0, lean: 4, headZ: 10 }); r.pose(base); const p = P(r, -.05, -.25, .38); cel.position.set(...p); cel.lookAt(V3(P(r, 0, .3, 0))); alcanca(r, 'R', [p[0], p[1] - .06, p[2]], base, { cot: 20 });
      rosto(r, 'gr', t, 'desconfiado'); squash(r, t, 262.1, .7); vai(cm, P(r, .2, .3, 1.1), P(r, .15, .3, .95), P(r, 0, .25, 0), P(r, 0, .25, 0), k); return D3; }; }),
];

// ------------------------------------------------------------------ DIA 3: ESCOLA
const ESC = { ...D3, sat: .85, exposure: 1.0 };
const sentaCarteira = (k, x, z, t, extra = {}) => { k.place(x, z + .32, .45 - .28 * (k.root.scale.x || 1), PI); k.pose({ ...sentado({}), ...extra }); };
export const ESCOLA = [
  // 263.3–266.2 "Na escola, todo mundo comentava duas coisas": corredor, alunos nos celulares, o Rafa passando no meio
  cena(263.3, 266.2, { fov: 40 }, (c) => { L.corredorEscola(c); const al = [0, 1, 2, 3].map((i) => ator(c, E.ALUNO(i + 2), i % 2 ? .75 : -.75, -1 - i * 1.4, i % 2 ? -PI / 2 : PI / 2)); const cs = al.map(() => { const q = L.celularTC(); c.add(q); return q; }); const r = ator(c, E.RAFA, 0, 1, PI);
    return (t, k, cm, u) => { al.forEach((a, i) => { const b = soma(vivo(t, i), G.celular, { headX: 18 }); a.pose(b); rosto(a, null, t, i % 2 ? 'feliz' : 'surpreso', { look: [0, -.5] }); cs[i].position.set(...P(a, .02, -.15, .32)); cs[i].lookAt(V3(P(a, 0, .3, 0))); alcanca(a, 'R', P(a, .04, -.23, .3), b, { cot: 20 }); cs[i].tela('v', telaViral('1,2 mi')); });
      const z = 1 - u * 1.3; r.place(0, z, 0, PI); r.pose(andar(t, { f: 1.7 })); rosto(r, null, t, 'desconfiado', { look: [Math.sin(t * 2) * .6, 0] });
      vai(cm, [.5, 1.95, z - 3.2], [.4, 1.9, z - 3.4], [0, 1.1, z - .6], [0, 1.1, z - 1.0], 0); return ESC; }; }),
  // 266.2–268.7 "o vídeo viral da estagiária do hemocentro": close num celular, o vídeo da Bia
  cena(266.2, 268.7, { fov: 30, perto: true }, (c) => { L.corredorEscola(c); const a = ator(c, E.ALUNO(3), -.75, -1, PI / 2); const cel = L.celularTC(); c.add(cel);
    return (t, k, cm) => { const b = soma(vivo(t, 1), G.celular, { headX: 18 }); a.pose(b); rosto(a, null, t, 'surpreso', { look: [0, -.5] }); cel.position.set(...P(a, .02, -.15, .32)); cel.lookAt(V3(P(a, 0, .3, 0))); alcanca(a, 'R', P(a, .04, -.23, .3), b, { cot: 20 });
      cel.tela('v' + Math.floor(t * 4), telaViral((1.2 + (t - 266.2) * .03).toFixed(2).replace('.', ',') + ' mi')); cel.updateWorldMatrix(true, false); const cp = cel.position.toArray(); a.root.visible = false; const c0 = cel.localToWorld(new THREE.Vector3(.02, .01, .17)).toArray(); const c1 = cel.localToWorld(new THREE.Vector3(.005, 0, .12)).toArray(); vai(cm, c0, c1, cp, cp, easeIO(k)); return { ...ESC, focus: .25, range: .1, blur: 4 }; }; }),
  // 268.7–271.3 "e que o Guilherme tava faltando a semana inteira": a carteira vazia com GUILHERME riscado, câmera aproximando
  cena(268.7, 271.3, { fov: 34 }, (c) => { const S = L.salaTC(c);
    return (t, k, cm) => { const g = S.gui; traj(cm, [g.x + .9, 1.6, g.z + 1.6], [g.x + .3, 1.25, g.z + .55], [g.x, .74, g.z], [g.x, .74, g.z], easeIO(k)); return { ...ESC, sat: .7 }; }; }),
  // 271.3–276.5 "e ele, dentro do corpo do Rafa, sentado na carteira do lado da carteira vazia dele mesmo": a turma, o Rafa olhando a cadeira vazia
  cena(271.3, 276.5, { fov: 38 }, (c) => { const S = L.salaTC(c); const r = ator(c, E.RAFA, S.rafa.x, S.rafa.z, PI); const al = [5, 6, 9, 12, 13].map((i, j) => { const ct = S.carteiras[i]; const k = ator(c, E.ALUNO(j + 4), ct.position.x, ct.position.z, PI); k.ct = ct; return k; });
    return (t, k, cm, u) => { sentaCarteira(r, S.rafa.x, S.rafa.z, t, { headY: -45 * smooth(clamp((u - 1.2) / .8)), lean: 6 }); rosto(r, null, t, 'triste', { look: [-.5, 0] }); al.forEach((a, i) => { sentaCarteira(a, a.ct.position.x, a.ct.position.z, t, { headY: Math.sin(t * .6 + i) * 8 }); rosto(a, null, t, 'tedio'); });
      traj(cm, [S.rafa.x - 2.4, 1.7, S.rafa.z - 1.6], [S.rafa.x - 1.4, 1.5, S.rafa.z - 1.5], [S.rafa.x + .5, 1.0, S.rafa.z + .2], [S.rafa.x + .6, .95, S.rafa.z + .1], easeIO(k)); return ESC; }; }),
  // 276.5–279.1 "não entendeu nenhuma das duas": de cima, a carteira do Rafa (dominó desenhado à caneta) e a mão rabiscando
  cena(276.5, 279.1, { fov: 34 }, (c) => { const S = L.salaTC(c); const r = ator(c, E.RAFA, S.rafa.x, S.rafa.z, PI); const can = cyl(.004, .004, .14, '#2E5AA8', 0, 0, 0, { seg: 6 }); c.add(can);
    return (t, k, cm) => { const b = { ...sentado({}), lean: 18, headX: 30 }; sentaCarteira(r, S.rafa.x, S.rafa.z, t, b); const pp = [S.rafa.x + .1 + Math.sin(t * 6) * .03, .76, S.rafa.z + .05 + Math.cos(t * 5) * .02]; alcanca(r, 'R', pp, r._p || b, { cot: 20 }); can.position.set(pp[0], pp[1] + .05, pp[2]); can.rotation.set(.5, 0, .3);
      rosto(r, null, t, 'desconfiado', { look: [0, -.6] }); traj(cm, [S.rafa.x + .2, 1.25, S.rafa.z - .5], [S.rafa.x + .15, 1.2, S.rafa.z - .45], [S.rafa.x, .78, S.rafa.z + .05], [S.rafa.x, .82, S.rafa.z + .1], k); return ESC; }; }),
  // 279.1–283.0 "foi na hora do intervalo que ele achou a carteirinha de vacinação do Rafa na mochila": sentado no chão do corredor, mochila aberta
  cena(279.1, 283.0, { fov: 36 }, (c) => { L.corredorEscola(c); const r = ator(c, E.RAFA, -1.0, -2.5, PI / 2); r.noChao = true; const mo = rb(.32, .38, .18, '#1E1E24', 0, 0, 0, { out: .008, r: .05 }); c.add(mo); const cart = L.carteirinha(); c.add(cart);
    return (t, k, cm, u) => { r.place(-1.0, -2.5, 0, PI / 2); const b = { ...G.sentadoChao, shL: [40, 10], elL: 60, shR: [40, 10], elR: 60, headX: 30 }; r.pose(b); mo.position.set(...PR(r, 0, .25, .55)); mo.rotation.set(-.2, PI / 2, 0);
      const s = smooth(clamp((u - 1.6) / .8)); const cp = mixP(PR(r, 0, .45, .5), P(r, 0, -.35, .4), s); cart.position.set(...cp); cart.rotation.set(1.0 * s, PI / 2, 0, 'YXZ'); alcanca(r, 'R', [cp[0], cp[1] - .02, cp[2] + .05], b, { cot: 20 }); alcanca(r, 'L', [cp[0], cp[1] - .02, cp[2] - .06], b, { cot: 20 });
      rosto(r, null, t, s > .5 ? 'surpreso' : 'desconfiado', { look: [0, -.6] }); traj(cm, [.4, 1.3, -1.2], [.2, 1.1, -1.6], [-.8, .5, -2.5], [-.8, .65, -2.5], easeIO(k)); return ESC; }; }),
  // 283.0–287.2 "e no canto, escrito à caneta, tipo sanguíneo O negativo": close extremo na carteirinha
  cena(283.0, 287.2, { fov: 24, perto: true }, (c) => { L.corredorEscola(c); const cart = L.carteirinha(); cart.position.set(0, 1.0, 0); cart.rotation.x = .9; c.add(cart);
    return (t, k, cm) => { const w = cart.localToWorld(new THREE.Vector3(-.06, 0, .045)).toArray(); const c0 = cart.localToWorld(new THREE.Vector3(0, 0, 0)).toArray(); cart.updateWorldMatrix(true, true);
      vai(cm, [c0[0] + .05, c0[1] + .2, c0[2] + .25], [w[0] + .01, w[1] + .1, w[2] + .1], c0, w, easeIO(clamp(k * 1.6))); return { ...ESC, focus: .15, range: .06, blur: 5 }; }; }),
  // 287.2–290.0 "ele foi direto pro hemocentro com o corpo do Rafa": correndo na calçada, prédio do hemocentro no fundo
  cena(287.2, 290.0, { fov: 40 }, (c) => { L.ruaOnibus(c, { zPonto: -30 }); const r = ator(c, E.RAFA, 4.8, 0, PI);
    return (t, k, cm, u) => { const z = 2 - u * 3.2; r.place(4.8, z, .16, PI); r.pose(correr(t, 3.1, 1.2)); rosto(r, null, t, 'preocupado', { mouth: { open: .4 } }); vai(cm, [3.4, 1.2, z - 2.6], [3.5, 1.25, z - 2.2], [4.8, 1.1, z], [4.8, 1.1, z], 0); return D3; }; }),
];

// ------------------------------------------------------------------ DIA 3: TRIAGEM E AUTORIZAÇÃO
const montaH = (c) => { const H = L.hemocentro(c); const at = ator(c, E.ATENDENTE, -.3, -1.75, 0); return { ...H, at }; };
export const TRIAGEM = [
  // 290.0–292.4 "mas na triagem a moça devolveu o papel": a atendente desliza o papel de volta pelo balcão
  cena(290.0, 292.4, { fov: 36 }, (c) => { const H = montaH(c); const r = ator(c, E.RAFA, -.3, -.45, PI); const fo = L.folha((x, W, Hh) => L.drawAutoriza(x, W, Hh, 0, 0)); c.add(fo);
    return (t, k, cm, u) => { H.led(t, 0); H.at.place(-.3, -1.75, .25, 0); const s = smooth(clamp((u - .3) / 1.0)); const pf = [-.3, 1.108, lerp(-1.3, -1.0, s)]; fo.position.set(...pf); const ab = soma(vivo(t, 4), { lean: 10 }); H.at.pose(ab); alcanca(H.at, 'R', [pf[0] + .05, pf[1] + .03, pf[2] - .05], ab, { cot: 20 });
      rosto(H.at, null, t, 'preocupado'); r.place(-.3, -.45, 0, PI); r.pose(vivo(t, 3)); rosto(r, null, t, 'surpreso'); traj(cm, [1.0, 1.45, -.5], [.85, 1.4, -.7], [-.3, 1.1, -1.2], [-.3, 1.1, -1.1], k); return D3; }; }),
  // 292.4–295.9 "Você tem 17, querido, menor de idade pode doar sim": a atendente falando (at), carinhosa
  cena(292.4, 295.9, { fov: 30, perto: true }, (c) => { const H = montaH(c); const r = ator(c, E.RAFA, -.3, -.45, PI);
    return (t, k, cm) => { H.led(t, 0); H.at.place(-.3, -1.75, .25, 0); H.at.pose(soma(vivo(t, 4), { shR: [50, 20], elR: 70, headZ: 6 })); rosto(H.at, 'at', t, 'feliz'); r.place(-.3, -.45, 0, PI); r.pose(vivo(t, 3));
      vai(cm, [.3, 1.45, -.3], [.25, 1.42, -.45], P(H.at, 0, .2, 0), P(H.at, 0, .2, 0), k); return D3; }; }),
  // 295.9–299.2 "mas precisa da autorização assinada pelo responsável": a folha de autorização em close, o dedo dela apontando a linha
  cena(295.9, 299.2, { fov: 28, perto: true }, (c) => { const H = montaH(c); const fo = L.folha((x, W, Hh) => L.drawAutoriza(x, W, Hh, 0, 0), .21, .297, true, 1536); fo.position.set(-.3, 1.108, -1.0); c.add(fo);
    return (t, k, cm) => { H.led(t, 0); H.at.place(-.3, -1.75, .25, 0); const ab = soma(vivo(t, 4), { lean: 16 }); H.at.pose(ab); alcanca(H.at, 'R', [-.33 + Math.sin(t * 2) * .02, 1.12, -.96], ab, { cot: 20 }); rosto(H.at, 'at', t, 'feliz');
      traj(cm, [-.25, 1.45, -.75], [-.28, 1.35, -.82], [-.3, 1.108, -1.02], [-.3, 1.108, -.97], k); return { ...D3, focus: .3, range: .1, blur: 4, bloom: 0 }; }; }),
  // 299.2–303.3 "O Guilherme levou o formulário pra casa do Rafa, deixou em cima da mesa": cozinha à noite, ele coloca a folha na mesa
  cena(299.2, 303.3, { fov: 36 }, (c) => { const K = L.cozinhaSonia(c, { frio: true }); const r = ator(c, E.RAFA, 1.2, .9, -PI / 2); const fo = L.folha((x, W, Hh) => L.drawAutoriza(x, W, Hh, 0, 0)); c.add(fo);
    return (t, k, cm, u) => { const q = clamp(u / 1.6); r.place(lerp(1.9, .75, easeOut(q)), lerp(.9, .1, easeOut(q)), 0, -PI / 2); const b = q < 1 ? andar(t, { f: 1.7 }) : vivo(t, 3); r.pose(soma(b, { shR: [50, 10], elR: 60 })); rosto(r, null, t, 'triste', { look: [0, -.4] });
      const pz = smooth(clamp((u - 1.8) / .7)); const pf = mixP(PM(r, 'R', 0, -.08, .05), [.15, .779, .05], pz); fo.position.set(...pf); fo.rotation.set(-PI / 2 * pz - .8 * (1 - pz), 0, 0); if (u > 1.6) alcanca(r, 'R', [pf[0] + .04, pf[1] + .02, pf[2]], soma(vivo(t, 3), { lean: 14 }), { cot: 20 });
      traj(cm, [-1.4, 1.7, 1.6], [-.9, 1.5, 1.2], [.9, 1.0, .5], [.2, .8, .05], easeIO(k)); return { ...D3, exposure: .85 }; }; }),
  // 303.3–305.7 "foi dormir no colchão do maior inimigo dele": deitado, olhando o teto (câmera de cima girando)
  cena(303.3, 305.7, { fov: 34 }, (c) => { const Q = L.quartoRafa(c, { manha: false }); const r = ator(c, E.RAFA, 0, 0, 0); deitado(r, RX, .02, RZ + .5, 0); r.noChao = true;
    return (t, k, cm) => { r.pose(respira(t)); rosto(r, null, t, 'triste', { look: [0, .3] }); const a = k * .6; const h = P(r, 0, .3, 0); fixo(cm, [h[0] + Math.sin(a) * .5, h[1] + 1.6, h[2] + Math.cos(a) * .5], h, a); return { ...D3, exposure: .75, vig: .8 }; }; }),
  // 305.7–310.0 meia-noite 3: bipe ALTO (306.9) — ele tampa os ouvidos (308.7), olhos espremidos; flash 309.3 (UI)
  cena(305.7, 310.0, { fov: 34, bg: '#000', perto: true }, (c) => { L.quartoRafa(c, { manha: false }); const r = ator(c, E.RAFA, 0, 0, 0); deitado(r, RX, .02, RZ + .5, 0); r.noChao = true;
    return (t, k, cm, u) => { const tp = smooth(clamp((t - 308.5) / .35)); const b = { ...respira(t), shL: [lerp(10, 150, tp), lerp(9, 38, tp)], elL: lerp(12, 130, tp), shR: [lerp(10, 150, tp), lerp(9, 38, tp)], elR: lerp(12, 130, tp) }; r.pose(b);
      
      const q = clamp((t - 305.7) / 1.0); rosto(r, null, t, t > 306.9 ? 'medo' : 'sono', { blink: t > 306.9 ? 1 : fechaOlho(q), mouth: t > 306.9 ? { open: .2, smile: -.6 } : undefined }); squash(r, t, 306.9, .6);
      vai(cm, P(r, 1.1, -.25, 1.1), P(r, .95, -.2, .95), P(r, 0, .1, 0), P(r, 0, .1, 0), k); if (t > 306.9) chacoalha(cm, .006, t, 20); return { tint: '#B8C4F0', exposure: .75, vig: .85, sat: .75 }; }; }),
];

// ------------------------------------------------------------------ DIA 4: A COZINHA DA DONA SÔNIA
/** A Sônia sentada na cadeira da esquerda da mesa (virada para +x). */
const sentaSonia = (s, t, extra = {}) => { s.place(-.95, 0, .45 - .28 * (s.root.scale.x || 1), PI / 2); s.pose({ ...sentado({}), ...extra }); };
const sentaRafa = (r, t, extra = {}) => { r.place(.95, 0, .45 - .28 * (r.root.scale.x || 1), -PI / 2); r.pose({ ...sentado({}), ...extra }); };
const formMesa = (c, assin = 0) => { const fo = L.folha((x, W, H) => L.drawAutoriza(x, W, H, assin, 0), .21, .297, true, 1024); fo.position.set(-.35, .779, .05); fo.rotation.z = -PI / 2 + .1; c.add(fo); return fo; };
const pao = (c) => { const p = rb(.12, .05, .07, '#E2B068', 0, 0, 0, { out: .004, r: .02 }); c.add(p); return p; };
export const DIA4 = [
  // 310.0–312.1 "dia quatro, ele abre o olho": a Sônia dormiu sentada, a cabeça na mesa; sol amarelo; o olho abre
  cena(310.0, 312.1, { fov: 30 }, (c) => { const K = L.cozinhaSonia(c); const s = ator(c, E.SONIA, -.95, 0, PI / 2); s.noChao = true; formMesa(c);
    return (t, k, cm) => { sentaSonia(s, t, { lean: 48, headX: 30, headZ: 30, shL: [60, 30], elL: 120, shR: [60, 30], elR: 120 }); const ab = clamp((t - 310.9) / .4); rosto(s, null, t, 'sono', { blink: 1 - ab, look: [0, 0] });
      vai(cm, P(s, .5, .4, 1.5), P(s, .3, .36, 1.0), P(s, .1, .3, .25), P(s, .1, .3, .25), easeIO(k)); return { ...D4, focus: lerp(1.4, .7, k), range: .3, blur: 5 }; }; }),
  // 312.1–313.1 "e tá de touca de cabelo": ela levanta a cabeça num pulo e apalpa a touca
  cena(312.1, 313.1, { fov: 32 }, (c) => { const K = L.cozinhaSonia(c); const s = ator(c, E.SONIA, -.95, 0, PI / 2); s.noChao = true; formMesa(c);
    return (t, k, cm, u) => { const up = easeOut(clamp(u / .25)); const b = { ...sentado({}), lean: lerp(48, 4, up), headX: lerp(30, -6, up) }; sentaSonia(s, t, b); alcanca(s, 'R', P(s, -.05, .6, .1), s._p || b, { cot: 10 }); rosto(s, null, t, 'surpreso', { look: [0, .5] }); squash(s, t, 312.35, 1.2);
      vai(cm, P(s, .1, .5, 1.3), P(s, .1, .5, 1.15), P(s, 0, .45, 0), P(s, 0, .45, 0), k); return D4; }; }),
  // 313.1–314.4 "avental de cozinha": olha pra baixo, puxa o avental azul
  cena(313.1, 314.4, { fov: 34 }, (c) => { const K = L.cozinhaSonia(c); const s = ator(c, E.SONIA, -.95, 0, PI / 2); s.noChao = true; formMesa(c);
    return (t, k, cm) => { const b = { ...sentado({}), headX: 34, lean: -4, shL: [40, 10], elL: 60, shR: [40, 10], elR: 60 }; sentaSonia(s, t, b); alcanca(s, 'R', PR(s, .08, .8, .2 + Math.sin(t * 8) * .02), b, { cot: 10 }); alcanca(s, 'L', PR(s, -.08, .8, .2 + Math.sin(t * 8 + 1) * .02), b, { cot: 10 }); rosto(s, null, t, 'desconfiado', { look: [0, -.8] });
      traj(cm, [.3, 1.3, .3], [.2, 1.25, .2], PR(s, 0, .8, .1), PR(s, 0, .75, .1), k); return D4; }; }),
  // 314.4–315.5 "com o pé doendo": close nos pés de chinelo, um pé esfregando o outro
  cena(314.4, 315.5, { fov: 28 }, (c) => { const K = L.cozinhaSonia(c); const s = ator(c, E.SONIA, -.95, 0, PI / 2); s.noChao = true; formMesa(c);
    return (t, k, cm) => { sentaSonia(s, t, { knL: 70 + Math.sin(t * 9) * 12, hipL: [80, 4], headX: 30 }); rosto(s, null, t, 'triste'); traj(cm, [-.2, .35, .45], [-.25, .3, .35], [-.6, .08, 0], [-.62, .08, 0], k); return D4; }; }),
  // 315.5–319.1 "e o celular tocando com um alarme escrito SEGUNDO EMPREGO": o celular vibrando e andando na mesa
  cena(315.5, 319.1, { fov: 30, perto: true }, (c) => { const K = L.cozinhaSonia(c); const s = ator(c, E.SONIA, -.95, 0, PI / 2); s.noChao = true; formMesa(c); const cel = L.celularTC(); c.add(cel);
    cel.tela('al', (x, W, H) => { x.fillStyle = '#1E2A3A'; x.fillRect(0, 0, W, H); texto(x, '06:00', W / 2, H * .25, W * .2, '#FFFFFF', 300); x.fillStyle = '#E8463A'; x.beginPath(); x.roundRect(W * .08, H * .42, W * .84, H * .16, 20); x.fill(); texto(x, '⏰ SEGUNDO', W / 2, H * .47, W * .08, '#FFFFFF', 900); texto(x, 'EMPREGO', W / 2, H * .53, W * .08, '#FFFFFF', 900); });
    return (t, k, cm, u) => { sentaSonia(s, t, { headX: 25 }); rosto(s, null, t, 'preocupado', { look: [.5, -.4] }); const v = Math.sin(t * 60) * .004; cel.position.set(.2 + u * .015 + v, .784, .2 + v); cel.rotation.set(-PI / 2, 0, .4 + u * .05);
      vai(cm, [.45, 1.05, .5], [.38, .98, .42], [.22, .78, .2], [.24, .78, .2], k); return D4; }; }),
  // 319.1–321.7 "ele era a Dona Sônia, a mãe do Rafa": o vidro do micro-ondas reflete o rosto (Guilherme por 2 quadros em 319.6)
  cena(319.1, 321.7, { fov: 30, perto: true }, (c) => { const K = L.cozinhaSonia(c); const s = lembraPose(ator(c, E.SONIA, -.5, -1.1, PI - .45)); const A = almaGui(c, E.GUI);
    return (t, k, cm) => { s.place(-.5, -1.1, 0, PI - .45); s.pose(soma(vivo(t, 3), { lean: 8, headX: 4 })); rosto(s, null, t, 'surpreso'); A.segue(s, t); K.micro.alma(almaOn(t, 319.6), s, A.k, A.brilho); squash(s, t, 319.75, .8);
      K.micro.updateWorldMatrix(true, false); const m = K.micro.getWorldPosition(new THREE.Vector3()).toArray(); vai(cm, [m[0] + .62, m[1] + .2, m[2] + .45], [m[0] + .58, m[1] + .18, m[2] + .4], m, m, k); return almaOn(t, 319.6) ? { ...D4, tint: '#B8D4FF', sat: .8 } : D4; }; }),
  // 321.7–325.4 "na mesa da cozinha tava o formulário de autorização": a folha na mesa, câmera deslizando
  cena(321.7, 325.4, { fov: 32 }, (c) => { const K = L.cozinhaSonia(c); formMesa(c);
    return (t, k, cm) => { traj(cm, [-.8, 1.25, .5], [-.05, 1.1, .45], [-.35, .78, .05], [-.35, .78, .05], easeIO(k)); return D4; }; }),
  // 325.4–330.2 "e do lado, o Rafa de verdade, comendo pão puro antes de ir pra escola, sem olhar pra mãe"
  cena(325.4, 330.2, { fov: 36 }, (c) => { const K = L.cozinhaSonia(c); const s = ator(c, E.SONIA, -.95, 0, PI / 2); s.noChao = true; const r = ator(c, E.RAFA, .95, 0, -PI / 2); r.noChao = true; formMesa(c); const p = pao(c);
    return (t, k, cm, u) => { sentaSonia(s, t, { headY: 0 }); rosto(s, null, t, 'neutro', { look: [.4, 0] }); const mo = Math.max(0, Math.sin(t * 2.4)); const b = { ...sentado({}), headX: 22, lean: 10 }; sentaRafa(r, t, b);
      const pp = mixP(P(r, 0, .02, .33), [.6, .8, .05], 1 - mo); p.position.set(...pp); alcanca(r, 'R', [pp[0], pp[1] - .02, pp[2]], b, { cot: 20 }); rosto(r, null, t, 'tedio', { look: [0, -.6], mouth: { open: mo * .3 } });
      const a = -.4 + k * .8; fixo(cm, [Math.sin(a) * 2.2, 1.45, 2.0 + Math.cos(a) * .3], [0, .95, 0]); return D4; }; }),
];

// ------------------------------------------------------------------ DIA 4: A CONVERSA E A ASSINATURA
export const CONVERSA = [
  // 330.2–333.9 RAFA: "Mãe, eu deixei um papel aí, eu nem lembro de ter pego isso": falando de olho no prato
  cena(330.2, 333.9, { fov: 32 }, (c) => { const K = L.cozinhaSonia(c); const s = ator(c, E.SONIA, -.95, 0, PI / 2); s.noChao = true; const r = ator(c, E.RAFA, .95, 0, -PI / 2); r.noChao = true; formMesa(c);
    return (t, k, cm) => { sentaSonia(s, t); rosto(s, null, t, 'surpreso', { look: [.5, 0] }); sentaRafa(r, t, { headX: 22, lean: 8, shR: [30, 10], elR: 80 }); rosto(r, 'ra', t, 'tedio', { look: [0, -.6] });
      vai(cm, P(s, .6, .2, -.75), P(s, .55, .2, -.65), P(r, 0, .15, 0), P(r, 0, .15, 0), k); return D4; }; }),
  // 333.9–336.6 RAFA: "mas, sei lá, eu queria doar": ele levanta o olho por um segundo; contraplano da Sônia
  cena(333.9, 336.6, { fov: 30 }, (c) => { const K = L.cozinhaSonia(c); const s = ator(c, E.SONIA, -.95, 0, PI / 2); s.noChao = true; const r = ator(c, E.RAFA, .95, 0, -PI / 2); r.noChao = true; formMesa(c);
    return (t, k, cm) => { sentaSonia(s, t); rosto(s, null, t, 'surpreso', { look: [.3, 0] }); sentaRafa(r, t, { headX: 22 - 25 * smooth(clamp((t - 335.6) / .4)), lean: 8 }); rosto(r, 'ra', t, 'triste', { look: [0, t > 335.6 ? 0 : -.6] });
      vai(cm, P(r, .6, .2, -.75), P(r, .55, .2, -.65), P(s, 0, .15, 0), P(s, 0, .17, 0), k); return D4; }; }),
  // 336.6–339.2 "E o Guilherme, no corpo da mãe do menino": a Sônia olhando a folha, caneta na mão
  cena(336.6, 339.2, { fov: 32 }, (c) => { const K = L.cozinhaSonia(c); const s = ator(c, E.SONIA, -.95, 0, PI / 2); s.noChao = true; formMesa(c); const can = cyl(.004, .004, .14, '#2E5AA8', 0, 0, 0, { seg: 6 }); c.add(can);
    return (t, k, cm) => { const b = { ...sentado({}), headX: 30, lean: 14 }; sentaSonia(s, t, b); const pp = [-.38, .8, .1]; alcanca(s, 'R', pp, b, { cot: 20 }); can.position.set(pp[0], pp[1] + .04, pp[2]); can.rotation.set(.4, 0, .5); rosto(s, null, t, 'triste', { look: [.2, -.6] });
      traj(cm, [.15, 1.05, .75], [.0, 1.0, .6], P(s, 0, .05, 0), P(s, 0, .1, 0), easeIO(k)); return D4; }; }),
  // 339.2–340.9 "que mais fez ele chorar na vida": lembrança relâmpago — o Guilherme pequeno chorando no corredor
  cena(339.2, 340.9, { fov: 34 }, (c) => { L.corredorEscola(c); const g = ator(c, E.GUI_PEQ, -.9, -1.5, PI / 2); const lag = sprite('#BFE4FF', .05, .9); c.add(lag);
    return (t, k, cm) => { g.place(-1.0, -1.5, 0, PI / 2); g.pose({ ...G.sentadoChao, shL: [60, 20], elL: 120, shR: [60, 20], elR: 120, headX: 30 }); rosto(g, null, t, 'triste', { blink: .5, mouth: { open: .2, smile: -1 } });
      const lp = P(g, .12, .2 - ((t * .8) % 1) * .2, .26); lag.position.set(...lp); vai(cm, P(g, .3, .25, 1.4), P(g, .25, .25, 1.1), P(g, 0, .2, 0), P(g, 0, .2, 0), k); return { ...MEMO, sat: .2, tint: '#D8E0F0', exposure: .88, bloom: .3, bloomT: .8 }; }; }),
  // 340.9–342.2 "assinou o papel": close na assinatura "Sônia" aparecendo
  cena(340.9, 342.2, { fov: 26, perto: true }, (c) => { const K = L.cozinhaSonia(c); const s = ator(c, E.SONIA, -.95, 0, PI / 2); s.noChao = true; const fo = L.folha((x, W, H) => L.drawAutoriza(x, W, H, 0, 0), .21, .297, true, 1024); fo.position.set(-.35, .779, .05); fo.rotation.z = -PI / 2 + .1; c.add(fo); const can = cyl(.004, .004, .14, '#2E5AA8', 0, 0, 0, { seg: 6 }); c.add(can);
    return (t, k, cm, u) => { const a = clamp(u / 1.1); fo.material.map && fo.material.map; const b = { ...sentado({}), headX: 30, lean: 14 }; sentaSonia(s, t, b);
      if (!fo.userData.k || Math.abs(fo.userData.k - a) > .04) { fo.userData.k = a; const tx = fo.material.map; if (tx && tx.image) { const x = tx.image.getContext('2d'); const W = tx.image.width, H = tx.image.height; x.fillStyle = '#FBFAF6'; x.fillRect(0, 0, W, H); L.drawAutoriza(x, W, H, a, 0); tx.needsUpdate = true; } }
      const fp = fo.localToWorld(new THREE.Vector3(-.07 + .12 * a, -.03 + Math.sin(u * 14) * .006, .0)).toArray(); alcanca(s, 'R', [fp[0], fp[1] + .03, fp[2]], b, { cot: 20 }); can.position.set(fp[0], fp[1] + .07, fp[2]); can.rotation.set(.4, 0, .5); rosto(s, null, t, 'triste');
      const c0 = fo.localToWorld(new THREE.Vector3(0, -.04, 0)).toArray(); vai(cm, [c0[0] + .1, c0[1] + .3, c0[2] + .18], [c0[0] + .08, c0[1] + .26, c0[2] + .15], c0, c0, k); return { ...D4, focus: .3, range: .1, blur: 4 }; }; }),
  // 342.2–347.9 "e antes do Rafa sair, fez uma coisa que a Dona Sônia, de tão cansada, não fazia há muito tempo": a mão hesita... e segura a mão dele
  cena(342.2, 347.9, { fov: 34 }, (c) => { const K = L.cozinhaSonia(c); const s = ator(c, E.SONIA, -.95, 0, PI / 2); s.noChao = true; const r = ator(c, E.RAFA, .4, .5, PI); formMesa(c, 1);
    return (t, k, cm, u) => { const lev = smooth(clamp((u - 1.0) / .8)); r.place(lerp(.95, .35, lev), lerp(0, .55, lev), lerp(.45 - .28 * (r.root.scale.x || 1), 0, lev), lerp(-PI / 2, -PI * .75, lev)); r.pose(lev < 1 ? { ...sentado({}), lean: 20 * lev } : soma(vivo(t, 3), { shR: [20, 10], elR: 30 })); rosto(r, null, t, 'tedio', { look: [0, -.3] });
      const b = { ...sentado({}), headY: 30, lean: 6 }; sentaSonia(s, t, b); const h = smooth(clamp((u - 2.4) / 1.6)); const vai1 = mixP(P(s, .1, -.5, .35), PM(r, 'R', 0, -.04, 0), h * (h < .5 ? .6 : 1) + Math.sin(u * 3) * .02 * (1 - h)); if (u > 2.0) alcanca(s, 'R', vai1, b, { cot: 20 });
      rosto(s, null, t, 'triste', { look: [.6, .2] }); traj(cm, [-.7, 1.5, 1.75], [-.4, 1.45, 1.55], [-.3, .95, .3], [-.1, .95, .3], easeIO(k)); return D4; }; }),
];

// ------------------------------------------------------------------ DIA 4: "FILHO, EU TENHO ORGULHO DE VOCÊ" E O ABRAÇO
const emPeCoz = (c) => { const K = L.cozinhaSonia(c); const s = ator(c, E.SONIA, .2, .5, PI / 2); const r = ator(c, E.RAFA, .85, .55, -PI / 2); return { K, s, r }; };
export const ABRACO = [
  // 347.9–352.3 SÔNIA (gs): "Filho, eu sei que tá difícil, mas eu tenho orgulho de você": em pé, segurando o rosto dele
  cena(347.9, 352.3, { fov: 32, perto: true }, (c) => { const { K, s, r } = emPeCoz(c);
    return (t, k, cm) => { s.place(.15, .55, 0, PI / 2); r.place(.95, .55, 0, -PI / 2); const b = soma(vivo(t, 2), { lean: 4 }); s.pose(b); alcanca(s, 'R', P(r, -.28, .15, .05), b, { cot: 20 }); rosto(s, 'gs', t, 'triste', { look: [0, .2] });
      r.pose(soma(vivo(t, 3), { headX: 14 })); rosto(r, null, t, 'surpreso', { look: [0, -.3] }); vai(cm, [.4, 1.4, 2.5], [.4, 1.38, 2.25], [.5, 1.2, .55], [.45, 1.2, .55], k); return D4; }; }),
  // 352.3–356.0 "e para de implicar com os outros na escola, ninguém merece": o rosto do Rafa travando (contraplano)
  cena(352.3, 356.0, { fov: 30, perto: true }, (c) => { const { K, s, r } = emPeCoz(c);
    return (t, k, cm) => { s.place(.15, .55, 0, PI / 2); r.place(.95, .55, 0, -PI / 2); const b = soma(vivo(t, 2), { lean: 4 }); s.pose(b); rosto(s, 'gs', t, 'triste'); r.pose(soma(vivo(t, 3), { headX: 10 + 10 * smooth(k) })); rosto(r, null, t, k > .6 ? 'triste' : 'surpreso', { look: [-.2, -.2] });
      vai(cm, [.75, 1.4, 2.45], [.85, 1.38, 2.15], [.65, 1.2, .55], [.85, 1.22, .55], easeIO(k)); return D4; }; }),
  // 356.0–358.2 RAFA: "Que isso, mãe, do nada": sem graça, pega a mochila
  cena(356.0, 358.2, { fov: 36 }, (c) => { const { K, s, r } = emPeCoz(c); const mo = rb(.32, .4, .18, '#1E1E24', 0, 0, 0, { out: .008, r: .05 }); c.add(mo);
    return (t, k, cm, u) => { s.place(.25, .55, 0, PI / 2); r.place(.85, .6, 0, -PI / 2 + u * .4); s.pose(vivo(t, 2)); rosto(s, null, t, 'triste'); const b = soma(vivo(t, 3), { shR: [30, 10], elR: 40, headZ: -8 }); r.pose(b); rosto(r, 'ra', t, 'tedio', { look: [.6, -.3] });
      mo.position.set(...PM(r, 'R', 0, -.22, 0)); mo.rotation.y = -PI / 2; traj(cm, [.5, 1.4, 2.0], [.6, 1.35, 1.7], [.55, 1.1, .55], [.65, 1.1, .55], k); return D4; }; }),
  // 358.2–360.6 "O Rafa saiu de casa sem responder": anda até a porta e abre
  cena(358.2, 360.6, { fov: 38 }, (c) => { const { K, s, r } = emPeCoz(c); const mo = rb(.32, .4, .18, '#1E1E24', 0, 0, 0, { out: .008, r: .05 }); c.add(mo);
    return (t, k, cm, u) => { s.place(.25, .55, 0, PI / 2); s.pose(vivo(t, 2)); rosto(s, null, t, 'triste', { look: [.6, 0] }); const q = clamp(u / 1.6); r.place(lerp(.85, 1.95, q), lerp(.6, .9, q), 0, -PI * .45 + PI); r.pose(q < 1 ? andar(t, { f: 1.8 }) : vivo(t, 3)); rosto(r, null, t, 'tedio');
      K.abrePorta(smooth(clamp((u - 1.5) / .6))); mo.position.set(...PR(r, 0, 1.0, -.2)); mo.rotation.y = r.root.rotation.y; traj(cm, [-.5, 1.75, 1.9], [-.3, 1.7, 1.95], [1.4, 1.1, .8], [2.0, 1.1, .9], easeIO(k)); return D4; }; }),
  // 360.6–363.2 "mas na porta, parou, voltou": para, vira devagar
  cena(360.6, 363.2, { fov: 32 }, (c) => { const { K, s, r } = emPeCoz(c); K.abrePorta(1); const mo = rb(.32, .4, .18, '#1E1E24', 0, 0, 0, { out: .008, r: .05 }); c.add(mo);
    return (t, k, cm, u) => { s.place(.25, .55, 0, PI / 2); s.pose(vivo(t, 2)); rosto(s, null, t, 'triste', { look: [.6, 0] }); K.abrePorta(1); const v = smooth(clamp((u - .9) / .8)); const q = clamp((u - 1.7) / .9);
      r.place(lerp(1.95, 1.2, q), lerp(.9, .6, q), 0, lerp(PI * .55, -PI / 2 + .1, v)); r.pose(q > 0 && q < 1 ? andar(t, { f: 1.6 }) : vivo(t, 3)); rosto(r, null, t, 'triste'); mo.position.set(...PR(r, 0, 1.0, -.2)); mo.rotation.y = r.root.rotation.y;
      traj(cm, [-.3, 1.4, 1.5], [-.1, 1.4, 1.2], [1.8, 1.2, .9], [1.3, 1.2, .7], easeIO(k)); return D4; }; }),
  // 363.2–366.3 "e deu um abraço desajeitado na mãe": o abraço (braços duros, depois apertam)
  cena(363.2, 366.3, { fov: 36 }, (c) => { const { K, s, r } = emPeCoz(c); K.abrePorta(1);
    return (t, k, cm, u) => { K.abrePorta(1); const a = smooth(clamp(u / .6)); s.place(.527, .26, 0, .95); r.place(lerp(1.05, .553, a), lerp(1.1, .84, a), 0, -2.19); const ap = smooth(clamp((u - 1.2) / .6));
      r.pose({ ...G.abraco, shL: [70, 20 + 20 * ap, -80], shR: [70, 20 + 20 * ap, -80], elL: 50 + 30 * ap, elR: 50 + 30 * ap, lean: 8 + 6 * ap, headY: -20 }); s.pose({ ...G.abraco, lean: 2, headY: 25, shL: [60 * ap, 20, -80], shR: [60 * ap, 20, -80], elL: 30 + 50 * ap, elR: 30 + 50 * ap }); rosto(s, null, t, 'surpreso'); rosto(r, null, t, 'triste', { blink: .6 });
      const a2 = .7 + k * .4; fixo(cm, [.54 + Math.sin(a2) * 2.1, 1.55, .55 + Math.cos(a2) * 2.1], P(s, 0, -.25, 0)); return D4; }; }),
  // 366.3–370.6 "e o Guilherme, dentro daquele abraço, sentiu uma coisa que nunca imaginou sentir pelo Rafa": close da Sônia por cima do ombro dele, uma lágrima
  cena(366.3, 370.6, { fov: 30 }, (c) => { const { K, s, r } = emPeCoz(c); K.abrePorta(1); const lag = sprite('#BFE4FF', .045, .95); c.add(lag);
    return (t, k, cm, u) => { K.abrePorta(1); s.place(.527, .26, 0, .95); r.place(.553, .84, 0, -2.19); r.pose({ ...G.abraco, shL: [70, 40, -80], shR: [70, 40, -80], elL: 80, elR: 80, lean: 14, headY: -20 }); s.pose({ ...G.abraco, lean: 2, headY: 25, shL: [60, 20, -80], shR: [60, 20, -80], elL: 80, elR: 80 });
      rosto(s, null, t, 'triste', { blink: .35 }); rosto(r, null, t, 'triste', { blink: 1 }); const lt = ((u - 1.2) % 2.2) / 2.2; lag.material.opacity = u > 1.2 ? .9 : 0; lag.position.set(...P(s, -.1, .28 - lt * .3, .27));
      vai(cm, [1.85, 1.62, 1.45], [1.7, 1.58, 1.28], P(s, 0, -.1, 0), P(s, 0, -.05, 0), easeIO(k)); return { ...D4, bloom: .3 }; }; }),
  // 370.6–373.7 "pena, e depois, respeito": órbita lenta em volta do abraço (UI troca PENA → RESPEITO)
  cena(370.6, 373.7, { fov: 34 }, (c) => { const { K, s, r } = emPeCoz(c); K.abrePorta(1);
    return (t, k, cm) => { K.abrePorta(1); s.place(.527, .26, 0, .95); r.place(.553, .84, 0, -2.19); r.pose({ ...G.abraco, shL: [70, 40, -80], shR: [70, 40, -80], elL: 80, elR: 80, lean: 14, headY: -20 }); s.pose({ ...G.abraco, lean: 2, headY: 25, shL: [60, 20, -80], shR: [60, 20, -80], elL: 80, elR: 80 });
      rosto(s, null, t, 'feliz', { blink: .6, mouth: { smile: .3 } }); rosto(r, null, t, 'triste', { blink: 1 }); const a = .75 + k * .55; fixo(cm, [.54 + Math.sin(a) * 1.4, 1.75 - k * .15, .55 + Math.cos(a) * 1.4], P(s, 0, -.1, 0)); return { ...D4, bloom: .3 }; }; }),
  // 373.7–375.6 meia-noite 4: a Sônia dormindo sentada na mesa de novo (bipe 374.9, flash 375.1 — UI)
  cena(373.7, 375.6, { fov: 30, bg: '#000' }, (c) => { const K = L.cozinhaSonia(c, { frio: true }); const s = ator(c, E.SONIA, -.95, 0, PI / 2); s.noChao = true;
    return (t, k, cm) => { sentaSonia(s, t, { lean: 48, headX: 30, headZ: 30, shL: [60, 30], elL: 120, shR: [60, 30], elR: 120 }); rosto(s, null, t, 'sono', { blink: fechaOlho(clamp((t - 373.7) / .9)) });
      vai(cm, P(s, .45, .35, 1.0), P(s, .3, .33, .6), P(s, .1, .3, .25), P(s, .1, .3, .25), k); return { tint: '#B8C4F0', exposure: .72, vig: .85, sat: .75, focus: .7, range: .25, blur: 5 }; }; }),
];

export const ATO_C = [...CASA_RAFA, ...ESCOLA, ...TRIAGEM, ...DIA4, ...CONVERSA, ...ABRACO];
