// BLOCO E — 488.6 a 684 s: noite do dia 6 (enfermeira, o Rafa na porta, o abraço), meia-noite 6, DIA 7 (dourado: ele acorda,
// a mãe, a fila na porta, a Dra. Helena), a corrente de 9 dominós que vira um coração, "valeu, Rafa", a moral (cidade de dominós,
// espelho "quem você ignorou?"), os fatos da doação (fundo branco) e a chamada final (dominós em LIKE, INSCREVER e "QUAL E SE?").
import * as THREE from 'three';
import { cena, cam, ator, rosto, clamp, lerp, smooth, easeIO, easeOut, deitado, fixo, traj, G, soma, vivo, andar, sprite, chacoalha,
  D4, D6, almaOn, almaGui, lembraPose, squash, respira, espelho } from './tc_comum.js';
import * as L from './tc_lugares.js';
import * as E from './tc_elenco.js';
import { P, PM, PR, vai, mixP, sentado } from './tc_planos.js';
import { montaLeito, anaSenta, monitorVive } from './tc_d.js';
import { tela } from './objetos.js';
import { alcanca } from './ik.js';
import { acenar, rir } from './mov.js';
import { rb, bx, cyl, toon } from './motor/toon.js';

const PI = Math.PI;
const D7 = { tint: '#FFF4E6', sat: .82, bloom: .3, bloomT: .82, exposure: .97 }; // dourado suave (a pele não pode ficar laranja)
const texto = (x, s, cx, cy, sz, cor, peso = 700, al = 'center', fam = 'Inter') => { x.font = `${peso} ${sz}px ${fam}`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = cor; x.fillText(s, cx, cy); };
const emoji = (x, s, cx, cy, sz) => { x.font = `${sz}px "Noto Color Emoji"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };
/** Mistura duas poses (números e listas). */
const mixPose = (a, b, f) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const va = a[k], vb = b[k];
  if (Array.isArray(va) || Array.isArray(vb)) { const A = va || vb.map(() => 0), B = vb || va.map(() => 0); o[k] = A.map((v, i) => lerp(v, B[i] ?? 0, f)); } else o[k] = lerp(va ?? 0, vb ?? 0, f); } return o; };
const wp = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return o.localToWorld(new THREE.Vector3(x, y, z)).toArray(); };
const fala = (k, quem, t, emo, ex) => rosto(k, quem, t, emo, ex);
/** Curativo bem visível na dobra do cotovelo esquerdo (frente e trás do braço). */
const curativoV = (r) => { const el = r.arms.L.el; for (const z of [-.052, .052]) { const p = bx(.075, .05, .012, '#F4E6D0', 0, -.01, z); el.add(p); if (z < 0) r.curativo = p; } return r; };

// ------------------------------------------------------------------ peças do quarto
/** Ana dormindo sentada (dia 7, antes de acordar). */
const anaDorme = (a, t) => { a.place(.62, -1.0, .45 - .28 * (a.root.scale.x || 1), -PI / 2); a.pose({ ...sentado({}), lean: 22, headX: 26, headZ: 8, shL: [30, 6], shR: [30, 6], elL: 70, elR: 70, ...respira(t, .8) }); rosto(a, null, t, 'sono', { blink: 1 }); };
/** Guilherme deitado no dia 7 (acordado). braço esquerdo mais junto ao corpo (mão em cima do colchão). */
const guiAcordado = (g, t, emo = 'neutro', ex = {}, pose = {}) => { g.pose({ ...respira(t, .7), shL: [0, 28], shR: [0, 12], elL: 14, elR: 8, ...pose }); rosto(g, ex.quem || null, t, emo, ex); };
/** Leito do dia 7: dourado. */
const leitoD7 = (c, o = {}) => montaLeito(c, { noite: false, dourado: true, gui: E.GUI_HOSP7, semAna: o.semAna });
/** Fila do dia 7 no corredor (vista pela porta): Helena no batente, Bia, Valdir com café e o Rafa encostado na parede do fundo. */
function fila(c) {
  const h = ator(c, E.HELENA_7, 2.3, 1.5, -2.51); const b = ator(c, E.BIA, 3.2, 1.3, -1.9); const v = ator(c, E.VALDIR, 3.7, 2.25, -2.3); const r = ator(c, E.RAFA, 4.95, 4.3, -PI / 2);
  const cafe = cyl(.035, .03, .09, '#F4F1EA', 0, 0, 0, { seg: 12, out: .003 }); c.add(cafe); const cel = L.celularTC(); c.add(cel);
  return { h, b, v, r, cafe, cel };
}
const telaMilhao = (x, W, H) => { x.fillStyle = '#0E0E14'; x.fillRect(0, 0, W, H); x.fillStyle = '#C8202A'; x.fillRect(W * .05, H * .07, W * .9, H * .42);
  x.fillStyle = '#FFFFFF'; x.beginPath(); x.moveTo(W * .5, H * .14); x.quadraticCurveTo(W * .66, H * .3, W * .5, H * .42); x.quadraticCurveTo(W * .34, H * .3, W * .5, H * .14); x.fill();
  texto(x, 'G. S. — LEITO 7', W / 2, H * .55, W * .07, '#FFFFFF', 900); texto(x, '1.000.000', W / 2, H * .68, W * .15, '#FFFFFF', 900); texto(x, 'visualizações', W / 2, H * .77, W * .065, '#B8B8C4', 600);
  x.fillStyle = '#E0304A'; x.beginPath(); x.roundRect(W * .2, H * .84, W * .6, H * .08, 30); x.fill(); texto(x, '❤ 214 mil', W / 2, H * .88, W * .07, '#FFFFFF', 800); };
/** Posição do celular na mão direita, com a tela virada para o ponto alvo. */
const celNaMao = (k, cel, alvo) => { const h = PM(k, 'R', 0, -.02, .02); cel.position.set(h[0], h[1] + .075, h[2]); cel.lookAt(...alvo); cel.translateZ(.035); };
const filaPoses = (F, t, o = {}) => {
  F.h.place(2.3, 1.5, 0, -2.51); F.h.pose({ ...G.bracoCruzado, tilt: -5, headZ: -6, headX: 4 }); rosto(F.h, o.heFala ? 'he' : null, t, 'feliz', { mouth: o.heFala ? undefined : { smile: .6 } });
  F.b.place(3.2, 1.3, 0, -1.9); const bb = { ...vivo(t, 3), shR: [88, 10], elR: 40, headX: 6 }; F.b.pose(bb); rosto(F.b, null, t, 'feliz'); celNaMao(F.b, F.cel, o.celAlvo || [1.0, 1.3, -.8]); F.cel.tela('m', telaMilhao); F.cel.liga(true);
  F.v.place(3.7, 2.25, 0, -2.3); F.v.pose({ ...vivo(t, 5), ...(o.acena ? acenar(t) : {}), shL: [40, 6], elL: 80 }); F.cafe.position.set(...PM(F.v, 'L', 0, -.02, 0)); rosto(F.v, null, t, 'feliz');
  F.r.place(4.95, 4.3, 0, -PI / 2); F.r.pose({ ...G.maosBolso, lean: -6, headX: 10, knL: 14, hipL: [10, 4] }); rosto(F.r, null, t, o.rafaRi ? 'feliz' : 'vergonha', { look: [0, -.2] });
};

// ------------------------------------------------------------------ NOITE DO DIA 6
const anaB = (a, g, t, ex = {}, mao = true) => anaSenta(a, g, t, ex, mao);
const guiD = (g, t) => { g.pose({ ...respira(t, .8), shL: [0, 42], shR: [0, 12], elL: 12, elR: 8 }); rosto(g, null, t, 'neutro', { blink: 1 }); };
const RP = [2.0, 1.25], RY = -2.59, RF = [Math.sin(-2.59), Math.cos(-2.59)], RS = [Math.cos(-2.59), -Math.sin(-2.59)]; // Rafa na porta (dentro do quarto), frente e lado
const soma3 = (p, ...vs) => vs.reduce((a, [v, f]) => [a[0] + v[0] * f, a[1] + (v.length > 2 ? v[1] * f : 0), a[2] + (v.length > 2 ? v[2] * f : v[1] * f)], p);
const frenteR = (p, d, s = 0, dy = 0) => [p[0] + RF[0] * d + RS[0] * s, p[1] + dy, p[2] + RF[1] * d + RS[1] * s];
export const NOITE6 = [
  // 488.6–491.4 ENFERMEIRA (en): "Dona Ana, a senhora não dormiu de novo?": ela entra pela porta
  cena(488.6, 491.4, { fov: 36 }, (c) => { const { Q, g, a } = montaLeito(c); const n = ator(c, E.ENFERMEIRA, 3.3, 1.2, -PI / 2);
    return (t, k, cm, u) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t, { headX: 6 }); rosto(a, null, t, 'sono', { blink: .45, look: [.6, 0] }); const q = easeOut(clamp(u / 2.0)); n.place(lerp(3.3, 1.75, q), lerp(1.2, .35, q), 0, lerp(-PI / 2, -2.25, q));
      n.pose(q < 1 ? andar(t, { f: 1.5 }) : vivo(t, 2)); fala(n, 'en', t, 'preocupado');
      traj(cm, [-1.0, 1.6, 1.6], [-.7, 1.55, 1.4], [2.3, 1.2, .9], [1.9, 1.25, .5], easeIO(k)); return { ...D6, exposure: .92 }; }; }),
  // 491.4–494.6 "a cirurgia é amanhã, ainda tamo esperando o sangue": ela confere o soro
  cena(491.4, 494.6, { fov: 34, perto: true }, (c) => { const { Q, g, a } = montaLeito(c); const n = ator(c, E.ENFERMEIRA, .95, -1.55, -2.75);
    return (t, k, cm) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t, { headX: 8 }); rosto(a, null, t, 'triste', { look: [.4, .2] }); n.place(.95, -1.55, 0, -2.75); const b = { ...vivo(t, 2), headX: -10 }; n.pose(b); alcanca(n, 'L', [.5, 1.62, -2.0], b, { cot: 20 }); fala(n, 'en', t, 'preocupado', { look: [0, .3] });
      vai(cm, [.72, 1.6, -2.38], [.82, 1.58, -2.36], P(n, 0, .1, 0), P(n, 0, .12, 0), easeIO(k)); return { ...D6, exposure: .92 }; }; }),
  // 494.6–498.6 "o Guilherme, no corpo da própria mãe, segurando a própria mão": close nas mãos (do lado da cama)
  cena(494.6, 498.6, { fov: 30, perto: true }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t); rosto(a, null, t, 'triste'); const h = PM(g, 'L', 0, 0, 0); vai(cm, [h[0] - .55, h[1] + .5, h[2] + .3], [h[0] - .4, h[1] + .36, h[2] + .2], h, h, easeIO(k)); return { ...D6, exposure: .9, focus: .55, range: .2, blur: 5 }; }; }),
  // 498.6–501.4 "entendeu o que tinha feito nos últimos cinco dias, sem saber": rosto da Ana arregalando (UI: 5 cartões em leque)
  cena(498.6, 501.4, { fov: 32, perto: true }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t, { headX: 2 }); rosto(a, null, t, 'surpreso', { look: [0, .1] }); squash(a, t, 499.0, .6);
      vai(cm, [-.55, 1.48, -.45], [-.4, 1.45, -.58], P(a, 0, .15, 0), P(a, 0, .18, 0), easeIO(k)); return { ...D6, exposure: .92 }; }; }),
  // 501.4–506.1 "não tava pulando de corpo em corpo, tava tentando se salvar": 5 luzes (cores dos dias) voam até o peito dele
  cena(501.4, 506.1, { fov: 40 }, (c) => { const { Q, g, a } = montaLeito(c); const cor = ['#FF9A40', '#FF7AB0', '#7A9AD0', '#FFD040', '#5AD08A'];
    const S = cor.map((col, i) => { const s = sprite(col, .35, 0); c.add(s); const r = sprite(col, .12, 0); c.add(r); const an = -1.1 + i * .55; return { s, r, o: [-.25 + Math.sin(an) * 2.3, 2.2 + (i % 2) * .3, -1.0 + Math.cos(an) * 2.3] }; });
    const brilho = sprite('#FFFFFF', .8, 0); c.add(brilho);
    return (t, k, cm, u) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t); rosto(a, null, t, 'triste'); const alvo = PR(g, 0, 1.0, .15);
      S.forEach((e, i) => { const q = easeIO(clamp((u - .3 - i * .35) / 2.2)); const p = mixP(e.o, alvo, q); p[1] += Math.sin(q * PI) * .4; e.s.position.set(...p); e.s.material.opacity = q < 1 ? .9 : 0; e.r.position.set(...p); e.r.material.opacity = q < 1 ? 1 : 0; });
      const fl = clamp((u - 3.6) / .3) * (1 - clamp((u - 4.1) / .5)); brilho.position.set(...alvo); brilho.material.opacity = fl; brilho.scale.setScalar(.6 + fl * 1.4);
      fixo(cm, [-.25 + Math.sin(.5 + k * .6) * 2.9, 3.0 - k * .5, -1.0 + Math.cos(.5 + k * .6) * 2.9], [-.25, .75, -1.05]); return { ...D6, exposure: .9, bloom: .6 }; }; }),
  // 506.1–508.3 "mas ainda faltava uma coisa, o sangue": bolsa vazia O− pendurada ao lado do soro
  cena(506.1, 508.3, { fov: 32 }, (c) => { const { Q, g, a } = montaLeito(c); const bs = L.bolsaSangue(.05, 'O−'); bs.children[0].material.opacity = .75; bs.position.set(.3, 1.86, -1.97); bs.scale.setScalar(1.3); c.add(bs); 
    return (t, k, cm) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t); bs.rotation.z = Math.sin(t * 1.3) * .03; vai(cm, [.95, 1.6, -.95], [.7, 1.68, -1.3], [.35, 1.72, -1.98], [.32, 1.7, -1.98], easeIO(k)); return { ...D6, exposure: .9, sat: .4 }; }; }),
  // 508.3–511.2 "e ele não tinha como saber se o Rafa tinha ido": a Ana olha para a porta vazia
  cena(508.3, 511.2, { fov: 34, perto: true }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm, u) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t, { headY: lerp(10, 45, smooth(clamp(u / 1.5))) }); rosto(a, null, t, 'preocupado', { look: [-.5, 0] });
      vai(cm, [-.25, 1.42, -.25], [-.12, 1.4, -.38], P(a, 0, .15, 0), P(a, 0, .18, 0), easeIO(k)); return { ...D6, exposure: .88 }; }; }),
  // 511.2–512.6 "às onze da noite": relógio 23:00
  cena(511.2, 512.6, { fov: 26 }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm, u) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t); Q.rel.hora(23, u * .5); const r = wp(Q.rel); vai(cm, [r[0] + .25, r[1] - .25, r[2] + 1.3], [r[0] + .05, r[1] - .1, r[2] + .9], r, r, easeIO(k)); return { ...D6, exposure: .9 }; }; }),
  // 512.6–514.2 "alguém bateu na porta do quarto": a porta aberta, alguém chegando no corredor
  cena(512.6, 514.2, { fov: 34 }, (c) => { const { Q, g, a } = montaLeito(c); const r = ator(c, E.RAFA_CAPUZ, 3.6, 1.25, -PI / 2);
    return (t, k, cm, u) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t, { headY: 40 }); rosto(a, null, t, 'surpreso'); r.place(lerp(3.7, 3.15, smooth(clamp(u / 1.4))), 1.25, 0, -PI / 2); r.pose(soma(vivo(t, 1), G.maosBolso)); rosto(r, null, t, 'triste', { look: [0, -.4] });
      traj(cm, [-.1, 1.15, 1.7], [.15, 1.2, 1.6], [2.6, 1.15, 1.2], [2.8, 1.2, 1.2], easeIO(k)); return { ...D6, exposure: .9 }; }; }),
  // 514.2–515.8 "e entrou um menino de capuz": silhueta na porta contra a luz do corredor
  cena(514.2, 515.8, { fov: 32 }, (c) => { const { Q, g, a } = montaLeito(c); const r = ator(c, E.RAFA_CAPUZ, 3.0, 1.2, -PI / 2);
    return (t, k, cm, u) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t, { headY: 40 }); const q = smooth(clamp(u / 1.4)); r.place(lerp(3.1, RP[0], q), lerp(1.2, RP[1], q), 0, lerp(-PI / 2, RY, q)); r.pose(q < 1 ? andar(t, { f: 1.1 }) : soma(vivo(t, 1), G.maosBolso)); rosto(r, null, t, 'triste', { look: [0, -.4] });
      traj(cm, [.3, .8, 1.9], [.45, .85, 1.8], [2.6, 1.25, 1.25], [2.2, 1.3, 1.25], easeIO(k)); return { ...D6, exposure: .85, bloom: .4, bloomT: .82 }; }; }),
  // 515.8–517.1 "com um curativo no braço": close no curativo na dobra do cotovelo
  cena(515.8, 517.1, { fov: 30 }, (c) => { const { Q, g, a } = montaLeito(c); const r = curativoV(ator(c, E.RAFA_CAPUZ, RP[0], RP[1], RY));
    return (t, k, cm) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t); r.place(RP[0], RP[1], 0, RY); r.pose({ ...vivo(t, 1), shL: [28, 12], elL: 12, shR: [18, 0, -90], elR: 105 }); rosto(r, null, t, 'triste'); const p = wp(r.curativo);
      vai(cm, frenteR(p, .75, .25, .15), frenteR(p, .5, .15, .08), p, p, easeIO(k)); return { ...D6, exposure: .92, focus: .4, range: .15, blur: 6 }; }; }),
  // 517.1–519.0 "segurando um papel amassado": a autorização assinada "Sônia", amassada na mão dele
  cena(517.1, 519.0, { fov: 30 }, (c) => { const { Q, g, a } = montaLeito(c); const r = curativoV(ator(c, E.RAFA_CAPUZ, RP[0], RP[1], RY)); const pp = L.folha((x, W, H) => L.drawAutoriza(x, W, H, 1, 1), .21, .297, false, 768); c.add(pp);
    return (t, k, cm) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t); r.place(RP[0], RP[1], 0, RY); const b = { ...vivo(t, 1), shR: [55, 8], elR: 70, shL: [18, 0, -90], elL: 105 }; r.pose(b); rosto(r, null, t, 'triste'); const h = PM(r, 'R', 0, -.04, .02); pp.position.set(h[0], h[1] + .1, h[2]);
      pp.rotation.set(-.2 + Math.sin(t * 3) * .05, RY + .15, .12); vai(cm, frenteR(h, .9, -.25, .12), frenteR(h, .7, -.2, .1), [h[0], h[1] + .1, h[2]], [h[0], h[1] + .1, h[2]], easeIO(k)); return { ...D6, exposure: .92, focus: .45, range: .2, blur: 5 }; }; }),
  // 519.0–520.0 "o Rafa": ele tira o capuz
  cena(519.0, 520.0, { fov: 32, perto: true }, (c) => { const { Q, g, a } = montaLeito(c); const r1 = curativoV(ator(c, E.RAFA_CAPUZ, RP[0], RP[1], RY)); const r2 = curativoV(ator(c, E.RAFA_CURATIVO, RP[0], RP[1], RY));
    return (t, k, cm, u) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t, { headY: 40 }); const tira = u > .45; r1.root.visible = !tira; r2.root.visible = tira; for (const r of [r1, r2]) { r.place(RP[0], RP[1], 0, RY); const q = clamp(u / .45); r.pose(tira ? mixPose({ shR: [150, 38], shL: [150, 38], elR: 130, elL: 130 }, G.maosBolso, clamp((u - .45) / .5)) : { shR: [150 * q, 38], shL: [150 * q, 38], elR: 130 * q, elL: 130 * q }); rosto(r, null, t, 'triste', { look: [0, -.3] }); }
      vai(cm, P(r2, .1, .0, 2.0), P(r2, .08, .02, 1.7), P(r2, 0, .0, 0), P(r2, 0, .05, 0), k); return { ...D6, exposure: .92 }; }; }),
];

// ------------------------------------------------------------------ RAFA FALA
const rafaPorta = (r, t, ex = {}, emo = 'triste', quem = 'ra') => { r.place(RP[0], RP[1], 0, RY); r.pose({ ...vivo(t, 1), shR: [40, 8], elR: 80, shL: [36, 8], elL: 84, headX: 14, ...ex }); rosto(r, quem, t, emo, { look: [0, -.35] }); };
const papelMao = (r, pp, t) => { const h = mixP(PM(r, 'R', 0, -.04, .02), PM(r, 'L', 0, -.04, .02), .5); pp.position.set(h[0], h[1] + .02, h[2]); pp.rotation.set(-1.0, RY, Math.sin(t * 4) * .1); };
export const RAFA_FALA = [
  // 520.0–524.6 RAFA (ra): "Dona, desculpa a hora, eu sou da escola dele, eu vi o vídeo do hemocentro": em pé perto da porta, mexendo no papel
  cena(520.0, 524.6, { fov: 34, perto: true }, (c) => { const { Q, g, a } = montaLeito(c); const r = curativoV(ator(c, E.RAFA_CURATIVO, RP[0], RP[1], RY)); const pp = L.folha((x, W, H) => L.drawAutoriza(x, W, H, 1, 1), .21, .297, false, 512); pp.scale.setScalar(.8); c.add(pp);
    return (t, k, cm) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t, { headY: 38, lean: 6 }); rosto(a, null, t, 'surpreso', { look: [-.4, .2] }); rafaPorta(r, t); papelMao(r, pp, t);
      traj(cm, [.4, 1.45, .0], [.6, 1.45, .2], P(r, 0, -.35, 0), P(r, 0, -.25, 0), easeIO(k)); return { ...D6, exposure: .92 }; }; }),
  // 524.6–528.4 "quando falaram que o G. S. era o Guilherme, eu fui lá hoje": ele olha pro Guilherme na cama
  cena(524.6, 528.4, { fov: 30, perto: true }, (c) => { const { Q, g, a } = montaLeito(c); const r = curativoV(ator(c, E.RAFA_CURATIVO, RP[0], RP[1], RY)); const pp = L.folha((x, W, H) => L.drawAutoriza(x, W, H, 1, 1), .21, .297, false, 512); pp.scale.setScalar(.8); c.add(pp);
    return (t, k, cm, u) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t, { headY: 38 }); rafaPorta(r, t, { headX: u > 1.4 ? 4 : 14, headY: u > 1.4 ? -15 : 0 }); papelMao(r, pp, t);
      vai(cm, frenteR(P(r, 0, 0, 0), 1.25, -.35, .05), frenteR(P(r, 0, 0, 0), 1.05, -.3, .05), P(r, 0, -.05, 0), P(r, 0, 0, 0), easeIO(k)); return { ...D6, exposure: .92 }; }; }),
  // 528.4–529.8 "meu sangue é O negativo": de frente, um pouco de baixo
  cena(528.4, 529.8, { fov: 30, perto: true }, (c) => { const { Q, g, a } = montaLeito(c); const r = curativoV(ator(c, E.RAFA_CURATIVO, RP[0], RP[1], RY));
    return (t, k, cm) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t, { headY: 38 }); rafaPorta(r, t, { headX: 2 }); vai(cm, frenteR(P(r, 0, 0, 0), 1.9, .35, -.35), frenteR(P(r, 0, 0, 0), 1.7, .3, -.3), P(r, 0, -.05, 0), P(r, 0, 0, 0), k); return { ...D6, exposure: .92 }; }; }),
  // 529.8–533.6 "eu nunca fui legal com ele, eu só queria que ele soubesse que eu fui": close, a voz falha, morde o lábio
  cena(529.8, 533.6, { fov: 30, perto: true }, (c) => { const { Q, g, a } = montaLeito(c); const r = curativoV(ator(c, E.RAFA_CURATIVO, RP[0], RP[1], RY)); const lag = sprite('#BFE4FF', .03, 0); c.add(lag);
    return (t, k, cm, u) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t); rafaPorta(r, t, { headX: 18 }, 'triste'); if (u > 1.3 && u < 1.9) rosto(r, null, t, 'triste', { look: [0, -.4], mouth: { open: 0, smile: -.4 } });
      const lt = clamp((u - 2.0) / 1.5); lag.material.opacity = u > 2.0 ? .85 : 0; lag.position.set(...P(r, .1, .26 - lt * .2, .3));
      vai(cm, P(r, .1, .05, 1.75), P(r, .08, .08, 1.45), P(r, 0, .05, 0), P(r, 0, .08, 0), easeIO(k)); return { ...D6, exposure: .9 }; }; }),
];

// ------------------------------------------------------------------ O ABRAÇO E A MEIA-NOITE 6
const A0 = [1.247, -.44], R0 = [1.273, .14]; // abraço com as cabeças lado a lado (uma sobre o ombro da outra)
const abracoAnaRafa = (a, r, t, ap = 1) => { a.place(A0[0], A0[1], 0, .95); r.place(R0[0], R0[1], 0, -2.19);
  r.pose({ ...G.abraco, shL: [70, 20 + 20 * ap, -80], shR: [70, 20 + 20 * ap, -80], elL: 50 + 30 * ap, elR: 50 + 30 * ap, lean: 8 + 6 * ap, headY: -20 }); a.pose({ ...G.abraco, lean: 2 + 6 * ap, headY: 25, shL: [60 * ap + 10, 20, -80], shR: [60 * ap + 10, 20, -80], elL: 30 + 50 * ap, elR: 30 + 50 * ap }); };
export const ABRACO2 = [
  // 533.6–536.5 "o Guilherme, no corpo da mãe, olhou pro Rafa": rosto da Ana
  cena(533.6, 536.5, { fov: 32, perto: true }, (c) => { const { Q, g, a } = montaLeito(c); const r = curativoV(ator(c, E.RAFA_CURATIVO, RP[0], RP[1], RY));
    return (t, k, cm) => { monitorVive(Q, t); guiD(g, t); a.place(.62, -1.0, .45 - .28 * (a.root.scale.x || 1), -PI / 2); a.pose({ ...sentado({}), lean: 4, headY: 40, shL: [20, 6], elL: 60, shR: [20, 6], elR: 60 }); rosto(a, null, t, 'triste', { lagrima: true, look: [-.3, .1] }); rafaPorta(r, t, {}, 'triste', null);
      vai(cm, [-.4, 1.42, -.2], [-.25, 1.4, -.32], P(a, 0, .15, 0), P(a, 0, .2, 0), easeIO(k)); return { ...D6, exposure: .92 }; }; }),
  // 536.5–537.9 "pro curativo no braço": o olhar desce até o curativo
  cena(536.5, 537.9, { fov: 28 }, (c) => { const { Q, g, a } = montaLeito(c); const r = curativoV(ator(c, E.RAFA_CURATIVO, RP[0], RP[1], RY));
    return (t, k, cm) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t, {}, false); r.place(RP[0], RP[1], 0, RY); r.pose({ ...vivo(t, 1), shL: [30, 12, -20], elL: 80, shR: [40, 8], elR: 80, headX: 14 }); rosto(r, null, t, 'triste');
      const p = wp(r.curativo); vai(cm, frenteR(p, 1.7, .3, .3), frenteR(p, 1.0, .18, .15), p, p, easeIO(k)); return { ...D6, exposure: .92, focus: .8, range: .25, blur: 5 }; }; }),
  // 537.9–540.2 "e não conseguiu falar nada, só levantou": a Ana se levanta da cadeira e vai até ele
  cena(537.9, 540.2, { fov: 44 }, (c) => { const { Q, g, a } = montaLeito(c); const r = curativoV(ator(c, E.RAFA_CURATIVO, RP[0], RP[1], RY));
    return (t, k, cm, u) => { monitorVive(Q, t); guiD(g, t); const s = .45 - .28 * (a.root.scale.x || 1); const q1 = smooth(clamp((u - .2) / .8)), q2 = smooth(clamp((u - .9) / 1.3));
      a.place(lerp(.62, A0[0], q2), lerp(-1.0, A0[1], q2), lerp(s, 0, q1), lerp(-PI / 2, .95, q2)); a.pose(q2 > 0 && q2 < 1 ? soma(andar(t, { f: 1.2 }), { lean: 6 }) : mixPose({ ...sentado({}), lean: 12 }, { lean: 6 }, q1)); rosto(a, null, t, 'triste', { lagrima: true });
      const qr = smooth(clamp((u - 1.0) / 1.2)); r.place(lerp(RP[0], R0[0], qr), lerp(RP[1], R0[1], qr), 0, lerp(RY, -2.19, qr)); r.pose(qr > 0 && qr < 1 ? andar(t, { f: 1.1 }) : { ...vivo(t, 1), shR: [40, 8], elR: 80, shL: [36, 8], elL: 84, headX: 14 }); rosto(r, null, t, 'surpreso');
      traj(cm, [-.4, 1.7, 2.15], [-.3, 1.65, 1.95], [1.55, 1.0, .25], [1.6, 1.1, .3], easeIO(k)); return { ...D6, exposure: .92 }; }; }),
  // 540.2–541.3 "e abraçou ele": o abraço desajeitado
  cena(540.2, 541.3, { fov: 32 }, (c) => { const { Q, g, a } = montaLeito(c); const r = ator(c, E.RAFA_CURATIVO, R0[0], R0[1], -2.19); a.place(A0[0], A0[1], 0, .95);
    return (t, k, cm, u) => { monitorVive(Q, t); guiD(g, t); abracoAnaRafa(a, r, t, smooth(clamp(u / .6))); rosto(a, null, t, 'triste', { blink: .4, lagrima: true }); rosto(r, null, t, 'surpreso');
      vai(cm, [-.15, 1.62, -.95], [.07, 1.6, -.85], P(r, 0, -.1, 0), P(r, 0, 0, 0), easeIO(k)); return { ...D6, exposure: .92 }; }; }),
  // 541.3–541.8 FLASH: o abraço do dia 4 (Rafa e Sônia), mesmo enquadramento
  cena(541.3, 541.8, { fov: 32 }, (c) => { const K = L.cozinhaSonia(c); const s = ator(c, E.SONIA, .527, .26, .95); const r = ator(c, E.RAFA, .553, .84, -2.19); K.abrePorta(1);
    return (t, k, cm) => { K.abrePorta(1); s.place(.527, .26, 0, .95); r.place(.553, .84, 0, -2.19); r.pose({ ...G.abraco, shL: [70, 40, -80], shR: [70, 40, -80], elL: 80, elR: 80, lean: 14, headY: -20 }); s.pose({ ...G.abraco, lean: 2, headY: 25, shL: [60, 20, -80], shR: [60, 20, -80], elL: 80, elR: 80 });
      rosto(s, null, t, 'triste', { blink: .35 }); rosto(r, null, t, 'triste', { blink: 1 }); fixo(cm, [1.78, 1.6, 1.35], P(s, 0, -.08, 0)); return { ...D4, bloom: .25, bloomT: .85, exposure: .95, sat: .7 }; }; }),
  // 541.8–545.9 "o mesmo abraço desajeitado que o Rafa tinha dado na Dona Sônia dois dias antes": órbita
  cena(541.8, 545.9, { fov: 34 }, (c) => { const { Q, g, a } = montaLeito(c); const r = ator(c, E.RAFA_CURATIVO, R0[0], R0[1], -2.19);
    return (t, k, cm) => { monitorVive(Q, t); guiD(g, t); abracoAnaRafa(a, r, t, 1); rosto(a, null, t, 'triste', { blink: .6, lagrima: true }); rosto(r, null, t, 'triste', { blink: 1 }); const an = -2.3 + k * .55;
      fixo(cm, [1.26 + Math.sin(an) * 1.45, 1.7 - k * .1, -.15 + Math.cos(an) * 1.45], P(r, 0, -.15, 0)); return { ...D6, exposure: .95, bloom: .55 }; }; }),
  // 545.9–547.4 "e à meia-noite": relógio 00:00
  cena(545.9, 547.4, { fov: 24 }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm, u) => { monitorVive(Q, t); guiD(g, t); anaB(a, g, t); Q.rel.hora(23, 59 + smooth(clamp((u - .1) / .2))); const p = wp(Q.rel); vai(cm, [p[0] - .2, p[1] - .2, p[2] + 1.1], [p[0], p[1] - .05, p[2] + .75], p, p, easeIO(k)); return { ...D6, exposure: .85, vig: .7 }; }; }),
  // 547.4–551.1 "pela primeira vez, o bipe ficou mais forte e mais firme": monitor, a linha verde crescendo e regular
  cena(547.4, 551.1, { fov: 30 }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm, u) => { const al = 1 + smooth(clamp((u - 1.0) / 2.0)) * .9; monitorVive(Q, t, { alto: al, bpm: 78 }); guiD(g, t); anaB(a, g, t, { headX: 20 }); rosto(a, null, t, 'sono', { blink: 1 });
      const m = wp(Q.mon, 0, 0, .07), f = wp(Q.mon, 0, 0, 1.4); vai(cm, mixP(m, f, 1), mixP(m, f, .4), m, m, easeIO(k)); return { ...D6, exposure: .9, bloom: .45 + u * .08, bloomT: .6 }; }; }),
];

// ------------------------------------------------------------------ DIA 7
export const DIA7 = [
  // 551.1–552.9 "dia sete": o quarto dourado, sol entrando pela janela, a mãe dormindo na cadeira
  cena(551.1, 552.9, { fov: 44 }, (c) => { const { Q, g, a } = leitoD7(c);
    return (t, k, cm) => { monitorVive(Q, t, { alto: 1.5, bpm: 80 }); guiAcordado(g, t, 'neutro', { blink: 1 }); anaDorme(a, t); traj(cm, [2.1, 2.1, .7], [1.7, 1.75, .25], [-.3, .8, -1.3], [-.4, .85, -1.4], easeIO(k)); return D7; }; }),
  // 552.9–554.2 "o Guilherme abriu o olho": primeira pessoa, o teto desfocado entrando em foco, piscadas
  cena(552.9, 554.2, { fov: 50, perto: true }, (c) => { const { Q, g, a } = leitoD7(c);
    return (t, k, cm, u) => { monitorVive(Q, t, { alto: 1.5, bpm: 80 }); guiAcordado(g, t); anaDorme(a, t); const e = P(g, 0, .3, .45), alvo = P(g, .3, 1.8, 2.6); vai(cm, e, e, alvo, P(g, .4, 1.5, 2.6), easeIO(k));
      const pis = (u > .35 && u < .5) || (u > .8 && u < .9) ? .25 : 1; return { ...D7, exposure: pis, focus: 2.2, range: .3, blur: lerp(14, 1, smooth(clamp(u / 1.1))), vig: .85 }; }; }),
  // 554.2–555.3 "e doeu tudo": os dedos se mexendo
  cena(554.2, 555.3, { fov: 28, perto: true }, (c) => { const { Q, g, a } = leitoD7(c);
    return (t, k, cm, u) => { monitorVive(Q, t, { alto: 1.5, bpm: 84 }); guiAcordado(g, t, 'medo', {}, { elL: 14 + Math.max(0, Math.sin(u * 9)) * 18 }); anaDorme(a, t); const h = PM(g, 'L', 0, 0, 0);
      vai(cm, [h[0] + .45, h[1] + .4, h[2] + .25], [h[0] + .32, h[1] + .3, h[2] + .15], h, h, easeIO(k)); return { ...D7, focus: .45, range: .15, blur: 5 }; }; }),
  // 555.3–557.0 "a cabeça, a perna, o peito": careta de dor, a mão vai ao peito
  cena(555.3, 557.0, { fov: 30, perto: true }, (c) => { const { Q, g, a } = leitoD7(c);
    return (t, k, cm, u) => { monitorVive(Q, t, { alto: 1.5, bpm: 88 }); const b = { ...respira(t, .7), shL: [0, 28], shR: [0, 12], elL: 14, elR: 8 }; g.pose(b); rosto(g, null, t, 'medo', { blink: .5 }); squash(g, t, 555.4, .5); squash(g, t, 556.2, .5); anaDorme(a, t);
      vai(cm, P(g, .05, -.3, 1.75), P(g, 0, -.25, 1.5), P(g, 0, .05, 0), P(g, 0, .05, 0), easeIO(k)); return D7; }; }),
  // 557.0–559.0 "e era a melhor dor do mundo": ele ergue a mão na frente dos olhos — a mão DELE
  cena(557.0, 559.0, { fov: 46, perto: true }, (c) => { const { Q, g, a } = leitoD7(c);
    return (t, k, cm, u) => { monitorVive(Q, t, { alto: 1.5, bpm: 82 }); const q = smooth(clamp(u / 1.0)); g.pose({ ...respira(t, .7), shL: [95 * q, 28 - 18 * q], shR: [0, 12], elL: 14 + 70 * q, elR: 8 }); rosto(g, null, t, 'surpreso'); anaDorme(a, t);
      vai(cm, P(g, -.35, .2, 1.35), P(g, -.3, .15, 1.2), PM(g, 'L', 0, 0, 0), mixP(PM(g, 'L', 0, 0, 0), P(g, 0, 0, 0), .4), easeIO(k)); return { ...D7, exposure: .9, focus: .6, range: .2, blur: 3 }; }; }),
  // 559.0–560.5 "porque era o corpo dele": ele sorri (UI: cartão do corpo final)
  cena(559.0, 560.5, { fov: 30, perto: true }, (c) => { const { Q, g, a } = leitoD7(c);
    return (t, k, cm) => { monitorVive(Q, t, { alto: 1.5, bpm: 80 }); guiAcordado(g, t, 'feliz', { lagrima: true }); anaDorme(a, t); vai(cm, P(g, -.3, -.1, 1.05), P(g, -.2, -.05, .85), P(g, 0, .25, 0), P(g, 0, .25, 0), easeIO(k)); return { ...D7, bloom: .6 }; }; }),
];

// a mãe (ela mesma) debruçada na cama, segurando a mão dele com as duas mãos
const maeDebruca = (a, g, t, f = 1, quem = 'ma') => { anaSenta(a, g, t, { lean: 10 + 6 * f, headX: -4, headY: -22 }); rosto(a, quem, t, 'feliz', { lagrima: true }); };
export const MAE = [
  // 560.5–563.0 MÃE (ma): "Filho, você acordou": debruçada, chorando
  cena(560.5, 563.0, { fov: 36, perto: true }, (c) => { const { Q, g, a } = leitoD7(c);
    return (t, k, cm) => { monitorVive(Q, t, { alto: 1.5, bpm: 82 }); guiAcordado(g, t, 'feliz', { look: [.6, .1] }); maeDebruca(a, g, t, .5); traj(cm, [-.7, 1.25, -.3], [-.55, 1.22, -.42], P(a, 0, .0, 0), P(a, 0, .05, 0), easeIO(k)); return D7; }; }),
  // 563.0–566.5 "a cirurgia deu certo, você acordou": close, ela beija a mão dele
  cena(563.0, 566.5, { fov: 30, perto: true }, (c) => { const { Q, g, a } = leitoD7(c);
    return (t, k, cm) => { monitorVive(Q, t, { alto: 1.5, bpm: 82 }); guiAcordado(g, t, 'feliz', { look: [.6, .1], lagrima: true }); maeDebruca(a, g, t, 1); vai(cm, [-.45, 1.2, -.5], [-.36, 1.19, -.58], P(a, 0, .02, 0), P(a, 0, .05, 0), easeIO(k)); return { ...D7, bloom: .45 }; }; }),
  // 566.5–568.7 "na porta do quarto, tinha uma pequena fila": da cama para a porta
  cena(566.5, 568.7, { fov: 40 }, (c) => { const { Q, g, a } = leitoD7(c); const F = fila(c);
    return (t, k, cm) => { monitorVive(Q, t, { alto: 1.5 }); guiAcordado(g, t, 'surpreso', { look: [.6, .2] }); maeDebruca(a, g, t, .3, null); filaPoses(F, t); traj(cm, [-.4, 1.55, -1.9], [-.15, 1.5, -1.6], [2.5, 1.3, 1.0], [3.0, 1.35, 1.6], easeIO(k)); return D7; }; }),
  // 568.7–574.0 "a doutora Helena, descansada, de jaleco limpo, que operou ele sem errar nada"
  cena(568.7, 574.0, { fov: 32, perto: true }, (c) => { const { Q, g, a } = leitoD7(c); const F = fila(c);
    return (t, k, cm) => { monitorVive(Q, t, { alto: 1.5 }); guiAcordado(g, t); maeDebruca(a, g, t, .3, null); filaPoses(F, t); vai(cm, [1.2, 1.5, .25], [1.4, 1.52, .5], P(F.h, 0, -.1, 0), P(F.h, 0, .15, 0), easeIO(k)); return D7; }; }),
  // 574.0–576.4 "a Bia, a estagiária, com o celular na mão"
  cena(574.0, 576.4, { fov: 32, perto: true }, (c) => { const { Q, g, a } = leitoD7(c); const F = fila(c);
    return (t, k, cm) => { monitorVive(Q, t, { alto: 1.5 }); filaPoses(F, t, { celAlvo: [1.9, 1.4, 1.0] }); vai(cm, [1.8, 1.5, .6], [2.0, 1.5, .75], P(F.b, 0, -.15, 0), P(F.b, 0, .05, 0), easeIO(k)); return D7; }; }),
  // 576.4–579.6 "mostrando que o vídeo tinha chegado em um milhão de visualizações": a tela do celular
  cena(576.4, 579.6, { fov: 30, perto: true }, (c) => { const { Q, g, a } = leitoD7(c); const F = fila(c);
    return (t, k, cm) => { filaPoses(F, t, { celAlvo: [2.3, 1.35, 1.05] }); const p = wp(F.cel); vai(cm, [p[0] - .5, p[1] + .06, p[2] - .08], [p[0] - .3, p[1] + .03, p[2] - .05], p, p, easeIO(k)); F.cel.lookAt(cm.position); F.cel.translateZ(.035); return D7; }; }),
  // 579.6–581.2 "e lotado o hemocentro": fila de doadores no hemocentro
  cena(579.6, 581.2, { fov: 40 }, (c) => { const H = L.hemocentro(c); const ks = []; for (let i = 0; i < 14; i++) { const x = -3.6 + (i % 7) * 1.05 + (i > 6 ? .5 : 0), z = i > 6 ? 1.6 : .2; ks.push([ator(c, E.DOADOR(i), x, z, PI / 2 + (i % 3 - 1) * .2), x, z]); }
    return (t, k, cm) => { H.led(t); ks.forEach(([q, x, z], i) => { q.place(x, z, 0, -PI / 2 + (i % 3 - 1) * .2); q.pose(vivo(t, i)); rosto(q, null, t, i % 3 ? 'feliz' : 'neutro'); }); traj(cm, [3.8, 2.4, 3.6], [3.2, 2.0, 3.2], [-1, 1.1, .8], [-1.6, 1.1, .6], easeIO(k)); return { ...D7, tint: '#FFE0D8' }; }; }),
  // 581.2–585.6 "o seu Valdir, que ouviu a história pela Bia e veio de uniforme no intervalo do almoço": acenando, café na mão
  cena(581.2, 585.6, { fov: 34, perto: true }, (c) => { const { Q, g, a } = leitoD7(c); const F = fila(c);
    return (t, k, cm) => { filaPoses(F, t, { acena: true }); vai(cm, [2.75, 1.5, 1.45], [2.85, 1.5, 1.55], P(F.v, 0, -.15, 0), P(F.v, 0, -.05, 0), easeIO(k)); return D7; }; }),
  // 585.6–590.0 "e lá atrás, encostado na parede, sem saber se podia entrar, o Rafa"
  cena(585.6, 590.0, { fov: 30, perto: true }, (c) => { const { Q, g, a } = leitoD7(c); const F = fila(c);
    return (t, k, cm) => { filaPoses(F, t); vai(cm, [3.2, 1.5, 2.6], [3.55, 1.48, 3.15], P(F.r, 0, -.4, 0), P(F.r, 0, .05, 0), easeIO(k)); return { ...D7, focus: 1.5, range: .5, blur: 3 }; }; }),
];

// ------------------------------------------------------------------ HELENA FALA
export const HELENA_FALA = [
  // 590.0–594.0 HELENA (he): "Engraçado, menino, eu ia pedir demissão essa semana": encostada no batente, braços cruzados
  cena(590.0, 594.0, { fov: 36 }, (c) => { const { Q, g, a } = leitoD7(c); const F = fila(c);
    return (t, k, cm) => { monitorVive(Q, t, { alto: 1.5 }); guiAcordado(g, t, 'feliz', { look: [.6, .2] }); maeDebruca(a, g, t, .2, null); filaPoses(F, t, { heFala: true }); traj(cm, [-.35, 1.62, -1.95], [-.15, 1.62, -1.78], P(F.h, 0, -.2, 0), P(F.h, 0, 0, 0), easeIO(k)); return D7; }; }),
  // 594.0–596.3 "e do nada acordei com vontade de ficar": close Helena
  cena(594.0, 596.3, { fov: 30, perto: true }, (c) => { const { Q, g, a } = leitoD7(c); const F = fila(c);
    return (t, k, cm) => { filaPoses(F, t, { heFala: true }); vai(cm, P(F.h, -.3, .15, 1.1), P(F.h, -.2, .18, .9), P(F.h, 0, .22, 0), P(F.h, 0, .22, 0), easeIO(k)); return D7; }; }),
  // 596.3–597.4 o Guilherme dá uma risada que dói (careta)
  cena(596.3, 597.4, { fov: 30, perto: true }, (c) => { const { Q, g, a } = leitoD7(c);
    return (t, k, cm, u) => { monitorVive(Q, t, { alto: 1.5 }); guiAcordado(g, t, u < .5 ? 'feliz' : 'medo', { blink: u < .5 ? .6 : .4 }, { bob: Math.abs(Math.sin(u * 14)) * .006 }); maeDebruca(a, g, t, .2, null); vai(cm, P(g, .5, -.05, 1.0), P(g, .42, -.05, .9), P(g, 0, .25, 0), P(g, 0, .25, 0), k); return D7; }; }),
  // 597.4–599.9 "se eu tivesse ido embora, quem ia te operar era um residente sem experiência": sorriso de lado
  cena(597.4, 599.9, { fov: 30, perto: true }, (c) => { const { Q, g, a } = leitoD7(c); const F = fila(c);
    return (t, k, cm) => { filaPoses(F, t, { heFala: true }); vai(cm, P(F.h, .3, .1, 1.0), P(F.h, .22, .14, .85), P(F.h, 0, .22, 0), P(F.h, 0, .22, 0), easeIO(k)); return D7; }; }),
  // 599.9–603.6 "e aí, deitado naquela cama, o Guilherme viu tudo de uma vez": câmera desce até o olho dele
  cena(599.9, 603.6, { fov: 30, perto: true }, (c) => { const { Q, g, a } = leitoD7(c);
    return (t, k, cm) => { monitorVive(Q, t, { alto: 1.5 }); guiAcordado(g, t, 'surpreso', { look: [0, .2] }); maeDebruca(a, g, t, .2, null); const e = easeIO(k); vai(cm, P(g, .1, .25, 1.4), P(g, .07, .33, .42), P(g, 0, .28, 0), P(g, .07, .33, 0), e); return { ...D7, bloom: .45 + e * .5, bloomT: .78 - e * .3 }; }; }),
];

// ------------------------------------------------------------------ OS 9 DOMINÓS QUE VIRAM CORAÇÃO
const TQ = [605.3, 607.8, 609.5, 610.6, 611.5, 613.3, 614.3, 616.0, 617.7];
const DH = 3, DW = 1.6, DD = .4, SP = 2.7;
const FIG = [ // [fundo, emoji, legenda, extra]
  ['#FFB070', '⏱️🚌', 'ESPEROU 30 s', '30'], ['#FF9AC0', '🏃‍♀️🚌', 'CHEGOU A TEMPO'], ['#F27A9A', '📱🎥', 'GRAVOU O VÍDEO'], ['#9AB0D8', '👀📱', 'UM MENINO VIU'],
  ['#B4C2DC', '📄🏠', 'LEVOU O PAPEL'], ['#FFD870', '✍️', 'A MÃE ASSINOU', 'Sônia'], ['#E8505A', '🩸', 'DOOU O SANGUE', 'O−'], ['#7CD49A', '😴🩺', 'MÉDICA DESCANSADA'], ['#FFD050', '❤️', 'ELE ACORDOU', 'G. S. — LEITO 7']];
const drawFig = (i) => (x, W, H) => { const [bg, em, lg, ex] = FIG[i]; const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, bg); gr.addColorStop(1, '#FFFFFF'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#1E1E24'; x.lineWidth = W * .02; x.strokeRect(W * .04, H * .03, W * .92, H * .94); emoji(x, em, W / 2, H * .36, W * (em.length > 3 ? .3 : .42));
  if (ex) texto(x, ex, W / 2, H * .62, W * (ex.length > 6 ? .1 : .2), ex === 'Sônia' ? '#1E2E8A' : '#1E1E24', ex === 'Sônia' ? 400 : 900, 'center', ex === 'Sônia' ? 'Caveat' : 'Inter');
  x.fillStyle = '#1E1E24'; x.fillRect(W * .08, H * .76, W * .84, H * .12); texto(x, lg, W / 2, H * .82, W * .085, '#FFFFFF', 900); texto(x, String(i + 1), W * .12, H * .08, W * .08, '#1E1E24', 900); };
const drawPontos = (a, b) => (x, W, H) => { x.fillStyle = '#F6F4EE'; x.fillRect(0, 0, W, H); x.fillStyle = '#2A2A30'; x.fillRect(W * .1, H * .495, W * .8, H * .01);
  const PP = { 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 4: [[-1, 1], [1, 1], [-1, -1], [1, -1]], 5: [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]], 6: [[-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]] };
  for (const [n, cy] of [[a, H * .25], [b, H * .75]]) for (const [px, py] of PP[n]) { x.beginPath(); x.arc(W / 2 + px * W * .26, cy + py * H * .14, W * .07, 0, 7); x.fill(); } };
/** Caminho do coração (ponta embaixo, +z) com tabela de comprimento. */
function coracao(Ltot) { const raw = []; for (let i = 0; i <= 800; i++) { const th = PI + i / 800 * 2 * PI; raw.push([16 * Math.sin(th) ** 3, -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th))]); }
  let len = 0; for (let i = 1; i < raw.length; i++) len += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]); const sc = Ltot / len; const pts = raw.map(([x, z]) => [x * sc, z * sc]);
  const acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const em = (s) => { let i = 1; while (i < acc.length - 1 && acc[i] < s) i++; const f = (s - acc[i - 1]) / (acc[i] - acc[i - 1] || 1); return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; };
  let cx = 0, cz = 0; pts.forEach(([x, z]) => { cx += x; cz += z; }); return { pts, em, centro: [cx / pts.length, cz / pts.length] }; }
/** Ângulo de apoio da peça i (pivô na aresta da frente) encostando na peça seguinte inclinada phi, a distância s. */
function apoio(s, phi) { const Bx = s - DD * Math.cos(phi), By = DD * Math.sin(phi), dx = Math.sin(phi), dy = Math.cos(phi); const gfn = (th) => (DH * Math.sin(th) - Bx) * dy - (DH * Math.cos(th) - By) * dx;
  let lo = 0, hi = PI / 2; if (gfn(hi) < 0) return hi; for (let n = 0; n < 30; n++) { const m = (lo + hi) / 2; if (gfn(m) > 0) hi = m; else lo = m; } return lo; }
function palcoDominos(c) {
  L.palcoPreto(c, { amb: .3 }); const fill = new THREE.DirectionalLight('#FFE0B0', .7); fill.position.set(-5, 6, 8); c.add(fill);
  const LT = 8 * SP + 4.2; const H = coracao(LT); const a0 = LT / 2 + 1.0; const emL = (a) => H.em(((a % LT) + LT) % LT); const pos = []; for (let i = 0; i < 9; i++) pos.push(emL(a0 + i * SP));
  const pecas = pos.map((p, i) => { const nx = i < 8 ? pos[i + 1] : emL(a0 + i * SP + .3); const dx = nx[0] - p[0], dz = nx[1] - p[1]; const ry = Math.atan2(dx, dz); const s = Math.hypot(dx, dz);
    const g = new THREE.Group(); g.position.set(p[0], 0, p[1]); g.rotation.y = ry; c.add(g); const pv = new THREE.Group(); g.add(pv);
    pv.add(rb(DW, DH, DD, '#F6F4EE', 0, DH / 2, -DD / 2, { out: .02, r: .08 })); const fig = L.folha(drawFig(i), DW * .86, DH * .92, false, 1024); fig.position.set(0, DH / 2, -DD - .004); fig.rotation.y = PI; pv.add(fig);
    const pt = L.folha(drawPontos(1 + (i * 2) % 6, 1 + (i * 5 + 2) % 6), DW * .86, DH * .92, false, 512); pt.position.set(0, DH / 2, .004); pv.add(pt);
    const br = sprite('#FFE6A0', 2.4, 0); br.position.set(0, DH * .6, .6); pv.add(br); return { g, pv, s, ry, br, p }; });
  // cama com o Guilherme sorrindo no centro do coração
  const [cx, cz] = H.centro; const cama = new THREE.Group(); cama.position.set(cx, 0, cz + .2); c.add(cama); cama.add(rb(1.0, .12, 2.1, '#C9CED6', 0, .5, 0, { out: .008 })); for (const [x, z] of [[-.42, -.95], [.42, -.95], [-.42, .95], [.42, .95]]) cama.add(bx(.05, .45, .05, '#8A9099', x, .25, z));
  cama.add(rb(.94, .14, 1.4, '#F8FAFC', 0, .63, .3, { r: .04 })); const enc = new THREE.Group(); enc.position.set(0, .58, -.4); enc.rotation.x = .38; cama.add(enc); enc.add(rb(.94, .14, .7, '#F8FAFC', 0, .07, -.35, { r: .04 })); enc.add(rb(.62, .14, .32, '#FFFFFF', 0, .2, -.45, { r: .06 }));
  cama.add(rb(1.04, .85, .06, '#9AA8B4', 0, .85, -1.06, { out: .008 })); cama.add(rb(.96, .08, 1.2, '#D8E8F4', 0, .74, .42, { out: .006, r: .03 }));
  const gui = ator(c, E.GUI_HOSP7, 0, 0, 0); deitado(gui, cx + .1, .58, cz + .2 + .73, 0); gui.root.rotation.x = -PI / 2 + .12; gui.noChao = true;
  const spot = new THREE.SpotLight('#FFD890', 0, 12, .45, .5, 1.2); spot.position.set(cx, 7, cz + 1.5); spot.target.position.set(cx, .6, cz); spot.castShadow = true; c.add(spot, spot.target);
  // linha do coração (acende no fim)
  const curva = new THREE.CatmullRomCurve3(H.pts.filter((_, i) => i % 8 === 0).map(([x, z]) => new THREE.Vector3(x, .03, z)), true); const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 300, .05, 6, true), new THREE.MeshBasicMaterial({ color: '#FF3A5A', toneMapped: false }));
  tubo.geometry.setDrawRange(0, 0); c.add(tubo); const halo = sprite('#FF5A7A', 10, 0); halo.position.set(cx, .2, cz); c.add(halo);
  const estado = (t) => { const th = new Array(9).fill(0);
    for (let i = 8; i >= 0; i--) { const u = t - TQ[i]; let fr = 0; if (u > 0) { if (i < 8) { const c0 = Math.asin(clamp((pecas[i].s - DD) / DH)); fr = c0 * (u / (TQ[i + 1] - TQ[i])) ** 2; } else fr = PI / 2 * Math.min(1, (u / .85) ** 2); }
      th[i] = i < 8 ? Math.min(fr, apoio(pecas[i].s, th[i + 1]), PI / 2) : fr; }
    pecas.forEach((p, i) => { p.pv.rotation.x = th[i]; const hit = i < 8 ? TQ[i + 1] : TQ[8] + .85; const f = clamp(1 - Math.abs(t - hit) / .25); p.br.material.opacity = f * .9; });
    return th; };
  return { pecas, estado, gui, spot, tubo, halo, centro: H.centro, idx: tubo.geometry.index.count };
}
const ancora = (D, i) => { const p = D.pecas[Math.min(8, Math.max(0, i))]; const f = [Math.sin(p.ry), Math.cos(p.ry)]; return { cam: [p.p[0] - f[0] * 5.2, 5.4, p.p[1] - f[1] * 5.2], alvo: [p.p[0] + f[0] * 1.2, 1.0, p.p[1] + f[1] * 1.2] }; };
const lerpA = (a, b, f) => ({ cam: mixP(a.cam, b.cam, f), alvo: mixP(a.alvo, b.alvo, f) });
export const DOMINOS = [
  // 603.6–620.5 "como um dominó caindo... um motorista que esperou trinta segundos... que uma médica descansada usou pra salvar a vida de um menino de dezessete anos"
  cena(603.6, 620.5, { fov: 46, bg: '#050507' }, (c) => { const D = palcoDominos(c);
    return (t, k, cm) => { D.estado(t); rosto(D.gui, null, t, 'feliz', { blink: t < 617.7 ? 1 : undefined }); D.gui.pose({ ...respira(t, .6), shL: [0, 28], shR: [0, 12], elL: 14, elR: 8 });
      let A; if (t < TQ[0]) { const q = easeIO(clamp((t - 603.6) / (TQ[0] - 603.6))); const [cx, cz] = D.centro; A = lerpA({ cam: [cx - 1, 12, cz + 13], alvo: [cx, 0, cz] }, ancora(D, 0), q); }
      else { let i = 0; while (i < 8 && t >= TQ[i + 1]) i++; const f = i < 8 ? easeIO(clamp((t - TQ[i]) / (TQ[i + 1] - TQ[i]))) : 0; A = i < 8 ? lerpA(ancora(D, i), ancora(D, i + 1), f) : ancora(D, 8); }
      fixo(cm, A.cam, A.alvo); D.spot.intensity = t > 617.7 ? 14 : 5; return { ...D7, tint: '#FFF0D8', bloom: .5, bloomT: .7, vig: .55 }; }; }),
  // 620.5–625.1 "seis corpos, seis escolhas pequenas, e uma vida inteira do outro lado": de cima, as peças caídas formam um coração; no centro, ele sorrindo na cama
  cena(620.5, 625.1, { fov: 42, bg: '#050507' }, (c) => { const D = palcoDominos(c);
    return (t, k, cm, u) => { D.estado(t); D.gui.pose({ ...respira(t, .6), shL: [0, 28], shR: [0, 12], elL: 14, elR: 8 }); rosto(D.gui, null, t, 'feliz'); const [cx, cz] = D.centro; const e = easeIO(k);
      const A = ancora(D, 8); fixo(cm, mixP(A.cam, [cx, 15.5, cz + 2.2], easeIO(clamp(u / 2.2))), mixP(A.alvo, [cx, 0, cz - .3], easeIO(clamp(u / 2.2)))); const q = clamp((u - 1.4) / 1.6); D.tubo.geometry.setDrawRange(0, Math.floor(D.idx * q / 6) * 6); D.halo.material.opacity = q * .12; D.spot.intensity = 14;
      return { ...D7, tint: '#FFF0D8', bloom: .55, bloomT: .65, vig: .5 }; }; }),
];

// ------------------------------------------------------------------ "VALEU, RAFA" E A JANELA
const guiSentado = (g, t, ex = {}) => { g.root.rotation.set(0, 0, 0); g.place(-.22, -1.55, .7, 0); g.pose({ ...G.sentadoChao, lean: -14, shL: [10, 14], shR: [10, 14], elL: 20, elR: 20, ...respira(t, .5), ...ex }); };
export const FINAL = [
  // 625.1–627.1 GUILHERME (gu): "Valeu, Rafa": olhando pra porta, joinha fraco
  cena(625.1, 627.1, { fov: 30, perto: true }, (c) => { const { Q, g, a } = leitoD7(c); const F = fila(c);
    return (t, k, cm, u) => { monitorVive(Q, t, { alto: 1.5 }); const q = smooth(clamp((u - .3) / .8)); g.pose({ ...respira(t, .7), shL: [80 * q, 28], shR: [0, 12], elL: 14 + 60 * q, elR: 8 }); rosto(g, 'gu', t, 'feliz', { look: [.7, .2] });
      maeDebruca(a, g, t, .1, null); filaPoses(F, t); a.root.visible = false; vai(cm, [.9, 1.85, -.6], [.8, 1.8, -.75], P(g, 0, -.1, 0), P(g, 0, -.05, 0), easeIO(k)); return D7; }; }),
  // 627.1–629.4 RAFA (ra): "Para, mano, palito": entra um passo, coça a nuca, ri e dá um soquinho no pé da cama
  cena(627.1, 629.4, { fov: 36, perto: true }, (c) => { const { Q, g, a } = leitoD7(c); const r = ator(c, E.RAFA, 1.6, .7, -2.4);
    return (t, k, cm, u) => { monitorVive(Q, t, { alto: 1.5 }); guiAcordado(g, t, 'feliz', { look: [.6, .2] }); a.root.visible = false; const q = smooth(clamp(u / .8)); r.place(lerp(1.6, .62, q), lerp(.7, .3, q), 0, lerp(-2.4, -2.3, q));
      const b = q < 1 ? andar(t, { f: 1.4 }) : { ...rir(t), shR: [150, 38], elR: 130, headX: 6 }; r.pose(b); if (u > 1.6 && u < 2.1) { const p = { ...rir(t) }; r.pose(p); alcanca(r, 'L', [.12, .99, -.07], p, { cot: 20 }); } rosto(r, 'ra', t, 'feliz', { blush: 1 });
      traj(cm, [-.55, 1.65, -1.65], [-.42, 1.6, -1.5], P(r, 0, -.35, 0), P(r, 0, -.25, 0), easeIO(k)); return D7; }; }),
  // 629.4–634.0 "o Guilherme nunca contou pra ninguém, quem ia acreditar": sentado na cama, olhando pela janela, sorrindo
  cena(629.4, 634.0, { fov: 32, perto: true }, (c) => { const { Q, g } = leitoD7(c, { semAna: true });
    return (t, k, cm) => { monitorVive(Q, t, { alto: 1.5 }); guiSentado(g, t, { headY: 38, headX: -6 }); rosto(g, null, t, 'feliz', { look: [-.5, .2] }); vai(cm, [1.1, 1.55, -1.6], [1.0, 1.5, -1.75], P(g, 0, .1, 0), P(g, 0, .15, 0), easeIO(k)); return { ...D7, bloom: .4 }; }; }),
  // 634.0–638.1 "mas ele aprendeu uma coisa que levou pro resto da vida": por cima do ombro, a janela dourada
  cena(634.0, 638.1, { fov: 40 }, (c) => { const { Q, g } = leitoD7(c, { semAna: true });
    return (t, k, cm) => { monitorVive(Q, t, { alto: 1.5 }); guiSentado(g, t, { headY: 38, headX: -6 }); rosto(g, null, t, 'feliz', { look: [-.5, .2] }); vai(cm, [-.85, 1.48, -.42], [-1.05, 1.56, -.5], [1.55, 1.6, -2.5], [1.6, 1.62, -2.7], easeIO(k)); return { ...D7, bloom: .35 + k * .15, bloomT: .8, exposure: .9 }; }; }),
];

// ------------------------------------------------------------------ A CIDADE DE DOMINÓS
function cidadeDominos(c) {
  c.add(new THREE.AmbientLight('#8AA0D0', .7)); const lu = new THREE.DirectionalLight('#FFE0B0', 1.8); lu.position.set(6, 10, 4); c.add(lu);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#141824', roughness: .8 })); chao.rotation.x = -PI / 2; c.add(chao);
  const N = 9, BL = 1.7, RU = .7, P0 = -(N * (BL + RU)) / 2; let s0 = 7; const R = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; };
  const pred = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), toon('#2A3048'), N * N * 4); let ip = 0; const m4 = new THREE.Matrix4();
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let q = 0; q < 4; q++) { const h = .2 + R() * .8, x = P0 + RU / 2 + i * (BL + RU) + (q % 2 + .5) * BL / 2, z = P0 + RU / 2 + j * (BL + RU) + (Math.floor(q / 2) + .5) * BL / 2; m4.compose(new THREE.Vector3(x, h / 2, z), new THREE.Quaternion(), new THREE.Vector3(BL / 2 - .1, h, BL / 2 - .1)); pred.setMatrixAt(ip++, m4); }
  c.add(pred);
  // dominós nas calçadas (linhas das ruas) + linhas de luz
  const DOMS = []; const dW = .1, dH = .24, dDp = .035, dist = .2; const lin = [];
  for (let n = 0; n <= N; n++) { const v = P0 + n * (BL + RU); for (let d = 0; d < 2; d++) { const a = P0, b = -P0; for (let s = a; s <= b; s += dist) { const p = d ? [v, s] : [s, v]; DOMS.push({ x: p[0], z: p[1], ry: d ? 0 : PI / 2 }); } lin.push(d ? [v, a, v, b] : [a, v, b, v]); } }
  const dm = new THREE.InstancedMesh(new THREE.BoxGeometry(dW, dH, dDp), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), DOMS.length); c.add(dm); const cB = new THREE.Color('#E8E6DE'), cO = new THREE.Color('#FFC040'); DOMS.forEach((_, i) => dm.setColorAt(i, cB));
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lin.flatMap(([x1, z1, x2, z2]) => [x1, .02, z1, x2, .02, z2]), 3)); const ll = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#6AD8FF', transparent: true, opacity: .8, blending: THREE.AdditiveBlending })); c.add(ll);
  const O = [P0 + 4 * (BL + RU), P0 + 4 * (BL + RU)]; const q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), v3 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), off = new THREE.Vector3();
  DOMS.forEach((d) => { d.r = Math.hypot(d.x - O[0], d.z - O[1]); });
  const brilho = sprite('#FFE6A0', 1.2, 0); brilho.position.set(O[0], .2, O[1]); c.add(brilho);
  const atualiza = (t, t0) => { DOMS.forEach((d, i) => { const st = t0 + d.r / 5.5; const th = t < st ? 0 : Math.min(PI / 2 * .93, PI / 2 * ((t - st) / .3) ** 2); e.set(th, d.ry, 0); q.setFromEuler(e); off.set(0, dH / 2, 0).applyQuaternion(q); v3.set(d.x + off.x, off.y, d.z + off.z); m4.compose(v3, q, one); dm.setMatrixAt(i, m4); dm.setColorAt(i, th > 0 ? cO : cB); }); dm.instanceMatrix.needsUpdate = true; dm.instanceColor.needsUpdate = true;
    const f = clamp((t - t0) / .4) * (1 - clamp((t - t0 - .6) / .8)); brilho.material.opacity = f; brilho.scale.setScalar(1 + f * 2); };
  return { atualiza, O };
}
export const CIDADE = [
  // 638.1–643.0 "você nunca sabe de qual corrente você faz parte": a cidade de cima, milhares de dominós ligados por linhas de luz
  cena(638.1, 643.0, { fov: 40, bg: '#0A0E1A' }, (c) => { const C = cidadeDominos(c);
    return (t, k, cm) => { C.atualiza(t, 643.0); const [ox, oz] = C.O; cam(cm, [[0, [ox - 9, 14, oz + 12]], [.45, [ox - 5, 8, oz + 7]], [.8, [ox - 2.2, 2.8, oz + 2.4]], [1, [ox - .9, 1.0, oz + .9]]], [[0, [ox, 0, oz]], [1, [ox, .08, oz]]], easeIO(k), 0, 0); return { tint: '#E0E8FF', bloom: .6, bloomT: .6, vig: .55 }; }; }),
  // 643.0–645.2 "às vezes os seus trinta segundos são o primeiro dominó da vida de alguém": uma peça cai e a reação corre pela cidade
  cena(643.0, 645.2, { fov: 42, bg: '#0A0E1A' }, (c) => { const C = cidadeDominos(c);
    return (t, k, cm) => { C.atualiza(t, 643.15); const [ox, oz] = C.O; const e = easeIO(k); fixo(cm, [ox - .9 - e * 7, 1.0 + e * 11, oz + .9 + e * 7], [ox, .05 + e * .5, oz]); return { tint: '#E0E8FF', bloom: .7, bloomT: .55, vig: .5 }; }; }),
];

// ------------------------------------------------------------------ CTA 1: O ESPELHO
const SILH = { ...E.GUI, pele: '#141418', camisa: '#101014', calca: '#0C0C10', meia: '#0C0C10', tenis: '#0C0C10', sola: '#0C0C10', corCabelo: '#0A0A0C', estampa: null, extra: null };
export const ESPELHO = [
  // 645.2–653.2 "e agora é com você, se amanhã você acordasse no corpo da última pessoa que você ignorou, quem seria? escreve o nome aqui": espelho no escuro
  cena(645.2, 653.2, { fov: 34, bg: '#000', perto: true }, (c) => { c.add(new THREE.AmbientLight('#8090B0', .25)); const lz = new THREE.PointLight('#C8D8FF', 10, 7, 1.4); lz.position.set(0, 2.4, -.6); c.add(lz);
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: '#08080A', roughness: .4 })); ch.rotation.x = -PI / 2; c.add(ch);
    const es = espelho(1.5, 2.3, { cor: '#C0C6D4', moldura: '#2A2A30', res: 1024 }); es.position.set(0, 1.25, -1.3); c.add(es); const gl = sprite('#6A9AFF', 2.6, .22); gl.position.set(0, 1.4, -1.2); c.add(gl); const s = lembraPose(ator(c, SILH, 0, -.25, PI)); const A = almaGui(c, E.SENHORA_PONTO);
    return (t, k, cm, u) => { s.place(0, -.25, 0, PI); s.pose({ ...vivo(t, 1), ...G.maosBolso }); rosto(s, null, t, 'neutro'); A.segue(s, t); es.alma(almaOn(t, 648.6), s, A.k, A.brilho);
      vai(cm, [.55, 1.55, 2.3], [.45, 1.5, 1.3], [0, 1.4, -1.3], [0, 1.45, -1.3], easeIO(clamp(u / 5))); return { tint: '#D8E0FF', vig: .75, bloom: .3, sat: .6 }; }; }),
];

// ------------------------------------------------------------------ CTA 2: FATOS DA DOAÇÃO (fundo branco, limpo)
function palcoBranco(c) { c.add(new THREE.AmbientLight('#FFFFFF', 1.3)); const k = new THREE.DirectionalLight('#FFFFFF', 1.1); k.position.set(2, 6, 5); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); c.add(k);
  const ch = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshToonMaterial({ color: '#F4F4F2' })); ch.rotation.x = -PI / 2; ch.receiveShadow = true; c.add(ch); }
const BRANCO = { tint: '#FFFFFF', sat: 1.0, vig: .15, exposure: 1.0 };
const drawMapa = (x, W, H) => { x.fillStyle = '#EAF0E6'; x.fillRect(0, 0, W, H); x.fillStyle = '#C8E4C0'; x.beginPath(); x.ellipse(W * .78, H * .25, W * .14, H * .12, .3, 0, 7); x.fill(); x.fillStyle = '#BFD8F0'; x.fillRect(0, H * .82, W, H * .06);
  x.strokeStyle = '#FFFFFF'; x.lineWidth = W * .03; for (const f of [.2, .45, .7]) { x.beginPath(); x.moveTo(0, H * f); x.lineTo(W, H * (f + .05)); x.stroke(); x.beginPath(); x.moveTo(W * f, 0); x.lineTo(W * (f - .04), H); x.stroke(); }
  x.fillStyle = '#D8DCE4'; for (let i = 0; i < 26; i++) { const a = (i * 37) % 100 / 100, b = (i * 61) % 100 / 100; x.fillRect(W * a, H * b, W * .06, H * .05); }
  x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(W * .54, H * .5, W * .14, H * .1, 12); x.fill(); x.fillStyle = '#D8202A'; x.fillRect(W * .6, H * .515, W * .02, H * .07); x.fillRect(W * .575, H * .54, W * .07, H * .02); };
export const FATOS = [
  // 653.2–658.5 "e essa parte não é ficção, uma única doação de sangue pode salvar até quatro vidas": bolsa de sangue e 4 bonequinhos acendendo
  cena(653.2, 658.5, { fov: 36, bg: '#F4F4F2' }, (c) => { palcoBranco(c); const po = new THREE.Group(); c.add(po); po.add(cyl(.03, .03, 2.5, '#C9CED6', 0, 1.25, -.25, { seg: 10 })); po.add(cyl(.3, .3, .04, '#8A9099', 0, .02, -.25, { seg: 16 })); po.add(bx(.03, .03, .32, '#C9CED6', 0, 2.48, -.1));
    const bs = L.bolsaSangue(1, 'O−'); bs.scale.setScalar(5); bs.position.set(0, 2.43, .06); c.add(bs);
    const T = [656.2, 656.7, 657.1, 657.6]; const ps = T.map((_, i) => { const k = ator(c, E.DOADOR(i + 2), -1.65 + i * 1.1, 1.1, 0); const esc = k.root.scale.x; const sp = sprite('#FFD860', 1.2, 0); c.add(sp); return { k, esc, sp }; });
    return (t, k, cm) => { bs.rotation.z = Math.sin(t * 1.2) * .02; ps.forEach((p, i) => { const q = clamp((t - T[i]) / .35); const sc = q <= 0 ? 0.0001 : 1 + Math.sin(q * PI) * .25; p.k.root.scale.setScalar(p.esc * sc); p.k.place(-1.65 + i * 1.1, 1.1, 0, 0); p.k.pose(q >= 1 ? { ...vivo(t, i), ...G.comemora } : vivo(t, i)); rosto(p.k, null, t, 'feliz');
        p.sp.position.set(-1.65 + i * 1.1, 1.0, 1.1); p.sp.material.opacity = q > 0 ? (1 - q) * .9 + .15 : 0; });
      traj(cm, [.3, 1.75, 4.7], [0, 1.55, 4.0], [0, 1.4, 0], [0, 1.3, .3], easeIO(k)); return BRANCO; }; }),
  // 658.5–662.5 "e quem tem dezesseis ou dezessete anos pode doar com autorização dos pais": a autorização sendo assinada
  cena(658.5, 662.5, { fov: 30, bg: '#F4F4F2' }, (c) => { palcoBranco(c); c.add(rb(1.4, .05, .9, '#E8E0D4', 0, .74, 0, { out: .006 })); for (const [x, z] of [[-.62, -.38], [.62, -.38], [-.62, .38], [.62, .38]]) c.add(bx(.05, .72, .05, '#C8BEB0', x, .36, z));
    const f = tela(.42, .594, 768, false); f.rotation.x = -PI / 2; f.position.set(0, .767, 0); c.add(f); const can = new THREE.Group(); c.add(can); can.add(cyl(.008, .008, .15, '#1E2E8A', 0, .075, 0, { seg: 8 })); can.rotation.z = .5;
    return (t, k, cm) => { const as = clamp((t - 659.6) / 1.8); f.paint('a' + Math.round(as * 40), (x, W, H) => { x.fillStyle = '#FBFAF6'; x.fillRect(0, 0, W, H); L.drawAutoriza(x, W, H, as, 0); });
      can.position.set(-.21 * .82 + .42 * (.14 + .55 * as), .77, -.297 + .594 * .69 + Math.sin(as * 40) * .01); can.visible = as > 0 && as < 1;
      vai(cm, [.3, 1.25, .75], [.2, 1.15, .6], [0, .76, .02], [0, .76, .06], easeIO(k)); return BRANCO; }; }),
  // 662.5–666.2 "se você pode doar, procura o hemocentro mais perto de você essa semana": mapa com um pino caindo (sem endereço)
  cena(662.5, 666.2, { fov: 34, bg: '#F4F4F2' }, (c) => { palcoBranco(c); const mp = tela(4, 3, 1024, false); mp.rotation.x = -PI / 2; mp.position.set(0, .01, 0); mp.paint('m', drawMapa); c.add(mp);
    const pin = new THREE.Group(); c.add(pin); pin.add(new THREE.Mesh(new THREE.ConeGeometry(.12, .35, 20), toon('#D8202A'))); pin.children[0].rotation.x = PI; pin.children[0].position.y = .175; const bola = new THREE.Mesh(new THREE.SphereGeometry(.16, 20, 14), toon('#E8303A')); bola.position.y = .42; pin.add(bola); const pt = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 8), toon('#FFFFFF')); pt.position.set(0, .45, .13); pin.add(pt);
    const onda = new THREE.Mesh(new THREE.RingGeometry(.2, .26, 40), new THREE.MeshBasicMaterial({ color: '#E8303A', transparent: true })); onda.rotation.x = -PI / 2; c.add(onda);
    const X = .44 * 1 - .0, Z = .05; return (t, k, cm) => { const u = t - 664.3; const y = u < 0 ? 4 : u < .35 ? 4 * (1 - (u / .35) ** 2) : Math.abs(Math.sin((u - .35) * 9)) * .18 * Math.exp(-(u - .35) * 5); pin.position.set(.48, Math.max(0, y), .32); pin.rotation.y = t * 1.2;
      const o = clamp((u - .35) / 1.2); onda.position.set(.48, .015, .32); onda.scale.setScalar(1 + o * 4); onda.material.opacity = u > .35 ? 1 - o : 0;
      traj(cm, [-.6, 4.2, 3.2], [-.2, 3.4, 2.4], [.3, 0, .2], [.45, 0, .3], easeIO(k)); return BRANCO; }; }),
  // 666.2–669.0 "e marca aqui nos comentários aquele amigo que vai junto": dois amigos de mãos dadas indo pro hemocentro
  cena(666.2, 669.0, { fov: 36, bg: '#F4F4F2' }, (c) => { palcoBranco(c); const pr = new THREE.Group(); pr.position.set(0, 0, -4); c.add(pr); pr.add(rb(3, 2.6, .4, '#FFFFFF', 0, 1.3, 0, { out: .01 })); pr.add(rb(1.0, 2.0, .05, '#D8DEE4', 0, 1.0, .21));
    const sg = tela(.9, .5, 512); sg.position.set(0, 2.25, .21); sg.paint('s', (x, W, H) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H); x.fillStyle = '#D8202A'; x.beginPath(); x.moveTo(W / 2, H * .1); x.quadraticCurveTo(W * .68, H * .55, W / 2, H * .9); x.quadraticCurveTo(W * .32, H * .55, W / 2, H * .1); x.fill(); }); pr.add(sg);
    const a = ator(c, E.DOADOR(5), -.33, 0, PI), b = ator(c, E.DOADOR(1), .33, 0, PI);
    return (t, k, cm, u) => { const z = -.2 - u * .55; a.place(-.33, z, 0, PI); b.place(.33, z, 0, PI); const pa = andar(t, { f: 1.4 }), pb = andar(t + .02, { f: 1.4 }); a.pose(pa); b.pose(pb); alcanca(a, 'L', mixP(PR(a, -.0, .78, .0), PR(b, 0, .78, 0), .5), pa, { cot: 10 }); alcanca(b, 'R', PM(a, 'L', 0, -.02, 0), pb, { cot: 10 });
      rosto(a, null, t, 'feliz'); rosto(b, null, t, 'feliz'); traj(cm, [1.2, 1.3, 2.8], [.8, 1.4, 1.6], [0, 1.0, -1.0], [0, 1.2, -3], easeIO(k)); return BRANCO; }; }),
  // 669.0–670.6 "você pode ser o Rafa de alguém": o curativo no braço do Rafa em close
  cena(669.0, 670.6, { fov: 30, bg: '#F4F4F2', perto: true }, (c) => { palcoBranco(c); const r = curativoV(ator(c, E.RAFA_MANGA, 0, 0, 0));
    return (t, k, cm) => { r.place(0, 0, 0, 0); r.pose({ ...vivo(t, 1), shL: [28, 40, 0], elL: 10, headX: 10, headY: 18 }); rosto(r, null, t, 'feliz'); const p = wp(r.curativo); const m = mixP(p, P(r, 0, 0, 0), .6); m[1] += .22; vai(cm, [m[0] + .5, m[1] + .2, m[2] + 2.1], [m[0] + .35, m[1] + .15, m[2] + 1.55], m, m, easeIO(k)); return { ...BRANCO, focus: .5, range: .15, blur: 4 }; }; }),
];

// ------------------------------------------------------------------ CTA 3: DOMINÓS NOS BOTÕES
const drawLike = (on) => (x, W, H) => { x.fillStyle = on ? '#2E6FE8' : '#FFFFFF'; x.fillRect(0, 0, W, H); x.font = `900 ${H * .55}px "Noto Color Emoji"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('👍', W * .3, H * .52); texto(x, 'GOSTEI', W * .66, H * .52, H * .3, on ? '#FFFFFF' : '#1E1E24', 900); };
const drawInsc = (on) => (x, W, H) => { x.fillStyle = on ? '#5A5A64' : '#D8202A'; x.fillRect(0, 0, W, H); texto(x, on ? 'INSCRITO ✓' : 'INSCREVER-SE', W / 2, H * .52, H * .3, '#FFFFFF', 900); };
const drawBalao = (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(W * .04, H * .06, W * .92, H * .66, 60); x.fill(); x.beginPath(); x.moveTo(W * .22, H * .7); x.lineTo(W * .16, H * .95); x.lineTo(W * .38, H * .7); x.fill(); texto(x, 'QUAL E SE?', W / 2, H * .39, H * .24, '#1E1E24', 900); };
/** Botão grosso de pé (placa com tela na frente) que afunda ao ser apertado. */
function botao(c, x, z, w, h, draw0, draw1) { const g = new THREE.Group(); g.position.set(x, 0, z); c.add(g); g.add(rb(w + .16, .1, .5, '#2A2A30', 0, .05, 0, { out: .01 })); const corpo = new THREE.Group(); g.add(corpo); corpo.add(rb(w, h, .25, '#E8E8EC', 0, h / 2 + .1, 0, { out: .01, r: .06 }));
  const tl = tela(w * .92, h * .86, 768); tl.position.set(0, h / 2 + .1, .127); corpo.add(tl); tl.paint('0', draw0); g.aperta = (on, f = 0) => { tl.paint(on ? '1' : '0', on ? draw1 : draw0); corpo.scale.y = 1 - f * .12; }; return g; }
export const CTA = [
  // 670.6–679.1 "e se esse vídeo pode ser o primeiro dominó de alguém, deixa o like, se inscreve no canal, e me conta qual e se você quer ver no próximo"
  cena(670.6, 679.1, { fov: 40, bg: '#050507' }, (c) => { L.palcoPreto(c, { amb: .4 }); const fl = new THREE.PointLight('#FFE6C0', 8, 14, 1.4); fl.position.set(0, 4, 4); c.add(fl);
    const bL = botao(c, -2.3, 0, 1.9, .9, drawLike(false), drawLike(true)); const bI = botao(c, .6, 0, 2.2, .9, drawInsc(false), drawInsc(true));
    const ba = tela(2.0, 1.25, 768); ba.material.transparent = true; ba.paint('b', drawBalao); ba.position.set(3.35, 1.2, 0); c.add(ba); const baP = new THREE.Group(); c.add(baP); baP.add(cyl(.02, .02, .6, '#C9CED6', 3.0, .3, -.05, { seg: 8 }));
    // fileira de dominós caindo da esquerda para a direita (ao longo de +x), um em cada botão
    const S = .55, dH = .1 * 5.5, dDp = .015 * 5.5, gap = .4; const lin = []; const xs = []; for (let x = -5.6; x < -3.3; x += gap) xs.push([x, null]); xs.push([-2.5, 'L']); for (let x = -1.4; x < -.6; x += gap) xs.push([x, null]); xs.push([.0, 'I']); for (let x = 1.2; x < 2.4; x += gap) xs.push([x, null]); xs.push([2.75, 'B']);
    const T0 = 671.7, T1 = 673.2, T2 = 675.4, T3 = 677.2; const iL = xs.findIndex((e) => e[1] === 'L'), iI = xs.findIndex((e) => e[1] === 'I'), iB = xs.findIndex((e) => e[1] === 'B');
    const tq = xs.map((e, i) => i <= iL ? lerp(T0, T1 - .25, i / iL) : i <= iI ? lerp(T1 + .2, T2 - .25, (i - iL - 1) / (iI - iL - 1)) : lerp(T2 + .2, T3 - .25, (i - iI - 1) / (iB - iI - 1)));
    const ds = xs.map(([x], i) => { const d = L.domino(5.5, 1 + i % 6, 1 + (i * 3) % 6); const pv = new THREE.Group(); pv.rotation.order = 'YXZ'; pv.position.set(x, 0, .45); pv.rotation.y = xs[i][1] ? PI : PI / 2; c.add(pv); d.position.set(0, dH / 2, -dDp / 2); pv.add(d); return pv; });
    return (t, k, cm) => { ds.forEach((pv, i) => { const u = t - tq[i]; const end = xs[i][1] ? .62 : 1.05; pv.rotation.x = u < 0 ? 0 : Math.min(end, end * (u / .22) ** 2); });
      const pr = (T) => clamp((t - T) / .12) * (1 - clamp((t - T - .25) / .2)); bL.aperta(t > T1, pr(T1)); bI.aperta(t > T2, pr(T2)); const pb = clamp((t - T3) / .3); ba.scale.setScalar(1 + Math.sin(pb * PI) * .15);
      const cx = t < T1 ? lerp(-4.5, -2.3, easeIO(clamp((t - 670.6) / 2.6))) : t < T2 ? lerp(-2.3, .6, easeIO(clamp((t - T1 - .4) / 1.6))) : t < T3 ? lerp(.6, 3.3, easeIO(clamp((t - T2 - .4) / 1.4))) : lerp(3.3, .4, easeIO(clamp((t - T3 - .6) / 1.2)));
      const far = t > T3 + .6 ? easeIO(clamp((t - T3 - .6) / 1.2)) : 0; fixo(cm, [cx, 1.5 + far * 1.0, 3.6 + far * 4.0], [cx, .65, 0]); return { tint: '#FFF4E4', bloom: .45, bloomT: .7, vig: .55 }; }; }),
  // 679.1–684.0 "que o mais pedido nos comentários vai virar vídeo": o Guilherme no hospital dando joinha pra câmera (UI: linha do coração e o último bipe)
  cena(679.1, 684.0, { fov: 34, perto: true }, (c) => { const { Q, g } = leitoD7(c, { semAna: true });
    return (t, k, cm, u) => { monitorVive(Q, t, { alto: 1.5 }); const b = { ...G.sentadoChao, lean: -14, shL: [10, 14], elL: 20 }; guiSentado(g, t); const q = smooth(clamp((u - .3) / .7)); const pp = { ...b, shR: [lerp(10, 80, q), lerp(14, 8, q)], elR: lerp(20, 95, q) }; g.pose(pp); rosto(g, null, t, 'feliz', { look: [0, 0] });
      vai(cm, P(g, .15, .05, 1.6), P(g, .1, .05, 1.25), P(g, 0, -.15, 0), P(g, 0, -.1, 0), easeIO(k)); return { ...D7, bloom: .5 }; }; }),
];

export const ATO_E = [...NOITE6, ...RAFA_FALA, ...ABRACO2, ...DIA7, ...MAE, ...HELENA_FALA, ...DOMINOS, ...FINAL, ...CIDADE, ...ESPELHO, ...FATOS, ...CTA];
