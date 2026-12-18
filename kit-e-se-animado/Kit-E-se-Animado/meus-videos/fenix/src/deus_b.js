// ATO B — dia 1 (falas 4 a 11): a mochila, a mãe treinando massagem cardíaca no travesseiro, "o que salva gente é mão",
// a chuva que trava no ar, o ônibus, o pastel, a prova que se escreve sozinha, o Tiago e "faz chover sorvete".
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, vivoS, andar, clamp, lerp, easeIO, easeOut, smooth, cabeca, sacud, tremor, G, camK, cam2, rp,
  OURO, MEMO, FRIO, QUENTE, ondaOuro, trava, orbita, compr } from './deus_comum.js';
import { GUI, GUI_MOLHADO, MAE_CASA, MAE, TIAGO, SENHORA, ALUNO, PASSAGEIRO, pessoa } from './deus_elenco.js';
import { casa } from './deus_casa.js';
import { ponto, salaAula } from './deus_lugares.js';
import { chuva } from './efeitos.js';
import { bilhete, TXT1, pastel, prova, pacote, sprite } from './deus_pecas.js';
import { mochila } from './objs.js';
import { carteira } from './objs.js';
import { sentar } from './lib.js';

// ---------------------------------------------------------------- cozinha do dia 1: a mãe ajoelhada fazendo compressão no travesseiro
const MX = .55, MZ = .75;            // mãe ajoelhada (de frente pra -x), travesseiro no chão à frente dela
const TX = -.03, TZ = .75;
const GX = -.9, GZ = -1.05;          // Guilherme encostado na pia
/** Pose de massagem cardíaca ajoelhado: c = 0..1 (1 = braço embaixo). */
export const rcp = (c, extra = {}) => ({ ...G.ajoelhado, hipL: [92, 14], lean: 34 + c * 10, bob: -.3, shL: [78, 2], shR: [78, 2], elL: 2, elR: 2, headX: 18, ...extra });
export function cozinha1(c, o = {}) {
  const C = casa(c, { hora: 'manha', ...o }); C.relogio.set('06:10');
  C.trav.position.set(TX, 0, TZ); C.trav.rotation.y = 0;   // o travesseiro de treino veio pro chão da cozinha
  C.mesa.position.set(-.35, 0, -.05); C.cads.forEach((k, i) => k.position.set(-.35 + (i ? .62 : -.62), 0, -.05));
  const m = ator(c, MAE_CASA, MX, MZ, -Math.PI / 2); const g = ator(c, GUI, GX, GZ, .5);
  const anima = (t, o2 = {}) => { const cc = compr(t, 110); m.place(MX, MZ, 0, -Math.PI / 2); m.pose(rcp(o2.para ? .3 : cc)); C.trav.corpo.scale.y = 1 - .35 * (o2.para ? .3 : cc); return cc; };
  return { C, m, g, anima };
}

// ---------------------------------------------------------------- ponto de ônibus na chuva
const PX = -5.0, PZ = .2;
export function pontoChuva(c) { const P = ponto(c, { chuva: true }); const ch = chuva(c, [-12, 6, 0, 9, -12, 10], { n: 3200, l: .3, op: .55 }); ch.im = c.children[c.children.length - 1];
  const g = ator(c, GUI_MOLHADO, PX, PZ, Math.PI / 2, .16); const outros = [0, 1, 2].map((i) => ator(c, PASSAGEIRO(i), -5.6 + i * .1, -.8 + i * .75, Math.PI / 2 - .3 + i * .3, .16));
  return { P, ch, g, outros }; }

export const ATO_B = [
  // C1 — "Ele achou que era brincadeira do Tiago": balãozinho na cabeça com o Tiago rindo (camada de tela).
  cena(T(4, 0), T(4, 'jogou'), { fov: 34 }, (c) => { const C = casa(c, { hora: 'manha' }); C.luzes.LQ.intensity = 1.2; const g = ator(c, GUI, -3.2, .2, -.3); const b = bilhete(TXT1); c.add(b);
    return (t, k, cm) => { g.pose(soma(vivo(t, 3, .4), { shR: [55, 10], elR: 70, shL: [10, 10], elL: 20 })); rosto(g, null, t, 'desconfiado', { look: [.3, .1], smile: .3 }); naMao(b, g, 'R', [0, -.1, .03], false); b.rotation.set(-.6, -.3, 0);
      camK(cm, g, k, { d: [2.4, 2.1], a: [15, 25], y: [.05, 0] }); return {}; }; }),
  // C2 — "jogou o papel na mochila": o papel voa e cai na mochila aberta.
  cena(T(4, 'jogou'), T(4, 'foi'), { fov: 30 }, (c) => { const C = casa(c, { hora: 'manha' }); const mo = mochila('#2E5EA0'); mo.position.set(-2.55, .55, .05); mo.rotation.y = .4; c.add(mo); const b = bilhete(TXT1, { dobrado: true }); b.scale.setScalar(.7); c.add(b);
    return (t, k, cm) => { const q = clamp(k * 1.4); b.position.set(lerp(-3.3, -2.55, q), 1.05 + Math.sin(q * Math.PI) * .35 - q * .35, lerp(.2, .05, q)); b.rotation.set(q * 6, q * 3, 0); b.visible = q < 1;
      cam(cm, [[0, [-1.85, 1.55, 1.5]], [1, [-1.9, 1.45, 1.3]]], [-2.8, .75, .1], k); return {}; }; }),
  // C3 — "e foi pra cozinha": relógio verde do micro-ondas ao fundo marcando 06:10 (plantar o relógio).
  cena(T(4, 'foi'), T(4, 'Dona'), { fov: 40 }, (c) => { const K = cozinha1(c);
    return (t, k, cm) => { K.anima(t); rosto(K.m, null, t, 'neutro', { look: [0, -.6] }); K.g.place(lerp(-1.9, GX, easeOut(k)), lerp(.9, GZ, easeOut(k)), 0, k < .9 ? -2.3 : .5); K.g.pose(k < .9 ? andar(t) : vivo(t, 2, .4)); rosto(K.g, null, t, 'sono');
      cam(cm, [[0, [1.5, 1.65, 1.6]], [1, [1.25, 1.55, 1.4]]], [[0, [-.4, .9, -.6]], [1, [-.7, 1.0, -1.1]]], easeIO(k)); return { ...QUENTE }; }; }),
  // C4 — "a Dona Sandra, enfermeira do SAMU, ajoelhada no chão fazendo massagem cardíaca num travesseiro": ficha na tela.
  cena(T(4, 'Dona'), T(5, 0), { fov: 34 }, (c) => { const K = cozinha1(c);
    return (t, k, cm) => { K.anima(t); rosto(K.m, null, t, 'neutro', { look: [0, -.7] }); K.g.pose(vivo(t, 2, .4)); rosto(K.g, null, t, 'sono');
      cam(cm, [[0, [-.65, 1.05, 1.55]], [1, [-.5, .92, 1.35]]], [[0, [.3, .6, .75]], [1, [.2, .42, .75]]], easeIO(k)); return { ...QUENTE }; }; }),
  // C5 — MÃE: "Vem cá, me ajuda a treinar, amanhã eu dou curso pros novatos": ela olha pra ele sem parar o ritmo.
  cena(T(5, 0), T(5, 'cem'), { fov: 34 }, (c) => { const K = cozinha1(c);
    return (t, k, cm) => { K.anima(t); rosto(K.m, 'm', t, 'feliz', { look: [-.4, .2] }); K.m.pose(rcp(compr(t), { headX: 0, headY: -25 })); K.g.pose(vivo(t, 2, .4)); rosto(K.g, null, t, 'sono', { look: [.4, -.3] });
      cam(cm, [[0, [1.4, 1.45, 1.5]], [1, [1.25, 1.38, 1.3]]], [-.15, .85, -.1], easeIO(k)); return { ...QUENTE }; }; }),
  // C6 — "cem a cento e vinte por minuto, braço reto, no ritmo de música rápida": mãos entrelaçadas, braços retos, metrônomo (tela).
  cena(T(5, 'cem'), T(6, 0), { fov: 30 }, (c) => { const K = cozinha1(c);
    return (t, k, cm) => { const cc = K.anima(t); rosto(K.m, 'm', t, 'neutro', { look: [0, -.5] }); K.g.pose(vivo(t, 2, .4));
      cam(cm, [[0, [MX - .2, .75, MZ + 1.0]], [1, [MX - .3, .7, MZ + .85]]], [MX - .35, .45 - cc * .04, MZ], easeIO(k)); return { ...QUENTE, focus: .9, range: .4 }; }; }),
  // C7 — GUILHERME: "Mãe, tu vai matar o travesseiro": pegando pão, encostado na pia, rindo.
  cena(T(6, 0), T(7, 0), { fov: 34 }, (c) => { const K = cozinha1(c); const pao = new THREE.Mesh(new THREE.CapsuleGeometry(.035, .07, 4, 8), new THREE.MeshToonMaterial({ color: '#D9A050' })); c.add(pao);
    return (t, k, cm) => { K.anima(t); rosto(K.m, null, t, 'neutro', { look: [0, -.6] }); fala(K.g, 'g', t, 'rindo', { shR: [70, 10], elR: 110, lean: -4 }, .5); naMao(pao, K.g, 'R', [0, -.08, .03]);
      camK(cm, K.g, k, { d: [2.2, 2.0], a: [-20, -5], y: [0, 0] }); return { ...QUENTE }; }; }),
  // C8 — MÃE: "Pode rir, mas um dia você vai precisar": ela para e olha pra ele, mãos ainda no travesseiro.
  cena(T(7, 0), T(7, 'milagre'), { fov: 32 }, (c) => { const K = cozinha1(c);
    return (t, k, cm) => { K.anima(t, { para: true }); fala(K.m, 'm', t, 'neutro', rcp(.3, { lean: 20, headX: -5, headY: -30 }), .2, { look: [-.6, .3], smile: .3 }); K.g.pose(vivo(t, 2, .3)); rosto(K.g, null, t, 'feliz');
      const h = cabeca(K.m, 0); cam(cm, [[0, [-.55, 1.15, 1.5]], [1, [-.45, 1.08, 1.35]]], [h[0], h[1] - .05, h[2]], easeIO(k)); return { ...QUENTE }; }; }),
  // C9 — "o que salva gente não é milagre": um brilho dourado aparece rapidinho em volta dele (ironia) e some.
  cena(T(7, 'milagre'), T(7, 'mão'), { fov: 34 }, (c) => { const K = cozinha1(c); const t0 = T(7, 'milagre');
    return (t, k, cm) => { K.anima(t, { para: true }); fala(K.m, 'm', t, 'neutro', rcp(.3, { lean: 20, headY: -30 }), .2); K.g.pose(vivo(t, 2, .3)); rosto(K.g, null, t, 'neutro'); const a = Math.sin(clamp((t - t0) / .7) * Math.PI); K.g.ouro(a * .7, a * .5);
      camK(cm, K.g, k, { d: [2.4, 2.2], a: [-10, 0], y: [0, 0] }); return { ...QUENTE, bloom: .3 + a * .4 }; }; }),
  // C10 — "filho, é mão": close nas mãos dela entrelaçadas no travesseiro. (a trilha para; uma nota de piano)
  cena(T(7, 'mão'), T(8, 'ponto'), { fov: 26 }, (c) => { const K = cozinha1(c);
    return (t, k, cm) => { K.anima(t, { para: true }); K.m.pose(rcp(.3)); rosto(K.m, null, t, 'neutro'); cam(cm, [[0, [TX + .35, .55, TZ + .5]], [1, [TX + .3, .48, TZ + .42]]], [TX + .2, .25, TZ], easeIO(k)); return { ...QUENTE, focus: .6, range: .25, sat: lerp(1.1, .8, k) }; }; }),

  // D1 — "no ponto de ônibus, chovia forte, e o Guilherme, ensopado": chuva pesada, capuz pingando.
  cena(T(8, 'ponto'), T(8, 'falou'), { fov: 40 }, (c) => { const P = pontoChuva(c);
    return (t, k, cm) => { P.ch(t, 1); P.g.pose(soma(G.maosBolso, vivo(t, 1, .3))); rosto(P.g, null, t, 'tedio', { look: [.4, -.2] }); P.outros.forEach((o, i) => { o.pose(vivo(t, i, .3)); rosto(o, null, t, 'tedio'); });
      cam(cm, [[0, [-1.0, 1.5, 3.4]], [1, [-1.8, 1.45, 2.6]]], [[0, [PX, 1.1, 0]], [1, [PX, 1.3, PZ]]], easeIO(k)); return { sat: .7, tint: '#C8D4E4', exposure: .92 }; }; }),
  // D2 — "falou baixinho, para de chover": close nos lábios/olhos dourando.
  cena(T(8, 'falou'), T(8, 'parou'), { fov: 30 }, (c) => { const P = pontoChuva(c); const t0 = T(8, 'chover');
    return (t, k, cm) => { P.ch(t, 1); P.g.pose(soma(G.maosBolso, { headX: -12 })); const a = smooth(clamp((t - t0 + .3) / .4)); P.g.ouro(a, 0); rosto(P.g, null, t, 'neutro', { look: [.2, .3], mouth: t > T(8, 'para') - .05 && t < T(8, 'chover') + .3 ? { open: .25 } : undefined });
      camK(cm, P.g, k, { d: [1.5, 1.3], a: [-30, -20], y: [.05, 0] }); return { sat: .7 + .4 * a, tint: '#C8D4E4', bloom: .3 + .3 * a, bloomT: .8 }; }; }),
  // D3 — "e parou, a chuva inteira travou no ar, milhões de gotas paradas": EFEITO PODER, câmera gira 360° com as gotas paradas brilhando.
  cena(T(8, 'parou'), T(8, 'caíram'), { fov: 40 }, (c) => { const P = pontoChuva(c); const t0 = T(8, 'parou'); const O = ondaOuro(c, [PX, 1.2, PZ], { r: 18, dur: 1.4, y0: -1.04 });
    return (t, k, cm) => { const tt = trava(t, t0, 0) ; P.ch(Math.min(t, t0) + (t > t0 ? (t - t0) * .004 : 0), t > t0 ? .15 : 1); O(t - t0, cm); P.g.pose(soma(G.bracosAbertos, { shL: [30, 40], shR: [30, 40], headX: -18 })); P.g.ouro(1, .8);
      rosto(P.g, null, t, 'surpreso', { look: [0, .5] }); P.outros.forEach((o, i) => { o.pose(soma(vivo(t, i, .1), { headX: -30 })); rosto(o, null, t, 'surpreso', { look: [0, .8] }); });
      orbita(cm, [PX, 1.2, PZ], 3.2, .35, 60, 60 + 300 * easeIO(k), 0); return { ...OURO, sat: 1.1, tint: '#E8F0FF', exposure: .92 }; }; }),
  // D4 — "e depois caíram todas de uma vez no chão, secas": as gotas despencam e somem; o chão fica seco.
  cena(T(8, 'caíram'), T(8, 'testou'), { fov: 38 }, (c) => { const P = pontoChuva(c); const t0 = T(8, 'caíram');
    return (t, k, cm) => { const f = clamp((t - t0) / .5); P.ch(t0 + (t - t0) * 2.2, 1 + f * 3); P.ch.im && (P.ch.im.visible = f < 1); P.P.molhado.material.opacity = .16 * (1 - smooth(clamp((t - t0 - .4) / .6))); P.g.pose(vivo(t, 1, .3)); rosto(P.g, null, t, 'rindo');
      P.outros.forEach((o, i) => { o.pose(soma(vivo(t, i, .2), { headX: -20 })); rosto(o, null, t, 'desconfiado', { look: [0, .6] }); }); cam(cm, [[0, [-2.2, .4, 3.0]], [1, [-2.4, .3, 2.6]]], [PX, .3, PZ], k); return { sat: 1 }; }; }),
  // D5 — "ele testou de novo, o ônibus vem agora, e o ônibus dobrou a esquina": o ônibus faz a curva cantando pneu.
  cena(T(8, 'testou'), T(8, 'quero'), { fov: 42 }, (c) => { const P = ponto(c, {}); const g = ator(c, GUI, PX, PZ, Math.PI / 2, .16); const t0 = T(8, 'dobrou') - .3;
    return (t, k, cm) => { const q = clamp((t - t0) / 1.6); const e = easeOut(q); P.bus.position.set(lerp(8, 1.8, e), 0, lerp(-30, -3, e)); P.bus.rotation.y = lerp(-1.2, 0, smooth(q)); g.pose(soma(G.apontar, vivo(t, 1, .2))); g.ouro(t > t0 - .3 && t < t0 + .5 ? 1 : 0, 0); rosto(g, null, t, 'feliz', { look: [.5, 0] });
      cam(cm, [[0, [-3.8, 1.5, 4.5]], [1, [-3.6, 1.5, 4.2]]], [[0, [-1, 1.2, -8]], [1, [0, 1.2, -3]]], easeIO(k)); return {}; }; }),
  // D6 — "eu quero um pastel, e uma senhora passou e entregou um pastel pra ele sem saber por quê".
  cena(T(8, 'quero'), T(8, 'escola'), { fov: 36 }, (c) => { const P = ponto(c, {}); const g = ator(c, GUI, PX, PZ, Math.PI / 2, .16); const s = ator(c, SENHORA, PX + .8, 3, Math.PI, .16); const pa = pastel(); c.add(pa); const tE = T(8, 'entregou');
    return (t, k, cm) => { const q = clamp((t - T(8, 'senhora')) / (tE - T(8, 'senhora'))); s.place(PX + .7, lerp(3, PZ + .2, easeOut(q)), .16, q < 1 ? Math.PI : -Math.PI / 2); s.pose(q < 1 ? andar(t) : soma(vivo(t, 3, .3), { shR: [60, 10], elR: 30 })); rosto(s, null, t, 'desconfiado');
      const d = t > tE + .5; naMao(pa, d ? g : s, d ? 'R' : 'R', [0, -.08, .04]); g.pose(soma(vivo(t, 1, .3), d ? { shR: [50, 10], elR: 70 } : {})); g.ouro(t < T(8, 'pastel') + .4 ? .8 : 0, 0); rosto(g, null, t, d ? 'rindo' : 'feliz', { look: [.4, 0] });
      cam(cm, [[0, [-3.2, 1.5, 2.7]], [1, [-3.4, 1.42, 2.3]]], [-4.65, 1.05, .45], easeIO(k)); return {}; }; }),
  // D7 — "e na escola, na hora da prova surpresa, ele só pensou, eu sei todas, e sabia": olhos dourados, respostas se escrevendo.
  cena(T(8, 'escola'), T(9, 0), { fov: 30 }, (c) => { const S = salaAula(c); const g = ator(c, GUI, -1.2, .3, Math.PI); const pr = prova({ k: 0 }); pr.position.set(-1.2, .765, -.2); pr.rotation.set(-Math.PI / 2, 0, Math.PI); c.add(pr); const t0 = T(8, 'pensou');
    const tg = ator(c, TIAGO, 0, .3, Math.PI); const al = [0, 1, 2, 3].map((i) => ator(c, ALUNO(i), -2.4 + (i % 2) * 2.4 + (i > 1 ? 1.2 : 0), 1.6, Math.PI));
    return (t, k, cm) => { const sent = { hipL: [85, 5], hipR: [85, 5], knL: 85, knR: 85, lean: 18, shL: [40, 8], elL: 60, shR: [44, 8], elR: 70, headX: 30 }; [g, tg, ...al].forEach((a) => { a.pose(sent); sentar(a, a.root.position.x, a.root.position.z, Math.PI, .47); });
      const a = smooth(clamp((t - t0) / .4)); g.ouro(a, a * .7); rosto(g, null, t, a > .5 ? 'neutro' : 'preocupado', { look: [0, -.8] }); pr.escreve(clamp((t - t0 - .3) / 2.0), a); al.forEach((x) => rosto(x, null, t, 'preocupado', { look: [0, -.8] })); rosto(tg, null, t, 'preocupado', { look: [0, -.8] });
      if (k < .45) cam(cm, [[0, [-1.8, 1.35, -.75]], [1, [-1.78, 1.28, -.6]]], cabeca(g, .1), k * 2.2); else cam(cm, [[0, [-1.15, 1.3, .1]], [1, [-1.18, 1.18, .02]]], [-1.2, .77, -.2], (k - .45) * 1.8); return a > .5 ? { bloom: .25, bloomT: .9, exposure: .88 } : {}; }; }),
  // E1 — TIAGO: "Mano, como tu terminou a prova em três minutos?": cobrindo a boca com a prova em branco. Ficha TIAGO.
  cena(T(9, 0), T(10, 0), { fov: 30 }, (c) => { const S = salaAula(c); const g = ator(c, GUI, -1.2, .3, Math.PI); const tg = ator(c, TIAGO, 0, .3, Math.PI); const pr = prova({ k: 0 }); c.add(pr); const pk = pacote('#F2C230'); c.add(pk);
    return (t, k, cm) => { sentar(g, -1.2, .3, Math.PI, .47); sentar(tg, 0, .3, Math.PI, .47); const sent = { hipL: [85, 5], hipR: [85, 5], knL: 85, knR: 85, lean: 12 }; g.pose(soma(sent, { shL: [20, 8], elL: 30, shR: [20, 8], elR: 30, headX: 0 })); rosto(g, null, t, 'feliz', { look: [.6, 0] });
      tg.pose(soma(sent, { shR: [100, 10], elR: 120, shL: [30, 10], elL: 60, headY: 40, lean: 0 })); rosto(tg, 't', t, 'surpreso', { look: [-.6, 0] }); naMao(pr, tg, 'R', [0, -.12, .06]); naMao(pk, tg, 'L', [0, -.06, .03]);
      const hm = cabeca(tg, 0), hg = cabeca(g, 0); cam(cm, [[0, [-.6, 1.5, -2.0]], [1, [-.6, 1.45, -1.8]]], [(hm[0] + hg[0]) / 2, (hm[1] + hg[1]) / 2 - .15, (hm[2] + hg[2]) / 2], easeIO(k)); return {}; }; }),
  // E2 — GUILHERME: "Tiago, eu acho que eu posso fazer qualquer coisa": olhando as mãos brilhando nas pontas dos dedos.
  cena(T(10, 0), T(11, 0), { fov: 30 }, (c) => { const S = salaAula(c); const g = ator(c, GUI, -1.2, .3, Math.PI); const tg = ator(c, TIAGO, 0, .3, Math.PI);
    return (t, k, cm) => { sentar(g, -1.2, .3, Math.PI, .47); sentar(tg, 0, .3, Math.PI, .47); const sent = { hipL: [85, 5], hipR: [85, 5], knL: 85, knR: 85, lean: 12 }; fala(g, 'g', t, 'surpreso', soma(sent, { shL: [70, -10], elL: 80, shR: [70, -10], elR: 80, headX: 25 }), .2, { look: [0, -.8] }); g.ouro(.3, 1);
      tg.pose(soma(sent, { headY: 30 })); rosto(tg, null, t, 'desconfiado', { look: [-.6, 0] }); const h = cabeca(g, 0); cam(cm, [[0, [-1.8, 1.3, -.5]], [1, [-1.76, 1.22, -.35]]], [h[0], h[1] - .2, h[2]], easeIO(k)); return { bloom: .35, bloomT: .8 }; }; }),
  // E3 — TIAGO: "Então faz chover sorvete": rindo, mordendo um salgadinho.
  cena(T(11, 0), T(12, 0), { fov: 30 }, (c) => { const S = salaAula(c); const tg = ator(c, TIAGO, 0, .3, Math.PI); const pk = pacote('#F2C230'); c.add(pk); const sal = new THREE.Mesh(new THREE.SphereGeometry(.02, 6, 5), new THREE.MeshToonMaterial({ color: '#F2B030' })); c.add(sal);
    return (t, k, cm) => { sentar(tg, 0, .3, Math.PI, .47); const sent = { hipL: [85, 5], hipR: [85, 5], knL: 85, knR: 85, lean: 8 }; fala(tg, 't', t, 'rindo', soma(sent, { shR: [95, 0], elR: 130, shL: [40, 10], elL: 70, headY: -25 }), .3); naMao(pk, tg, 'L', [0, -.06, .03]); naMao(sal, tg, 'R', [0, -.04, .05]);
      const h = cabeca(tg, 0); cam(cm, [[0, [.6, 1.3, -.5]], [1, [.56, 1.22, -.35]]], [h[0], h[1] - .05, h[2]], easeIO(k)); return {}; }; }),
];
