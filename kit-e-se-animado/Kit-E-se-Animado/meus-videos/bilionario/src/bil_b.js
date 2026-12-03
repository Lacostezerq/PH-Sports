// ATO B — a vida antes (falas 5 a 10): Guilherme, a casa da goteira, o corredor 7, o Seu Mané e a banana menos preta.
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, vivoS, parado, andar, clamp, lerp, easeIO, easeOut, smooth, cabeca, tremor, add3, mesaEscura, G, CINZA, tela2D, rp, rim, camK, cam2 } from './bil_comum.js';
import { GUI, MAE, MANE, CAIXA, pessoa } from './bil_elenco.js';
import { corredor7, casaAntiga, entradaMercado, hortifruti, salinha, banana, lata } from './bil_lugares.js';
import { sacolinha, txt } from './bil_pecas.js';

/** Corredor 7 numa quarta: Guilherme em pé (x=-.35) e o Seu Mané encostado na prateleira da direita. */
const MX = .52, MZ = .35, GX = -.3, GZ = .3;
function quarta(c, o = {}) {
  const C = corredor7(c); const g = ator(c, GUI, GX, GZ, Math.PI / 2 - .45); const m = o.semMane ? null : ator(c, MANE, MX, MZ, -Math.PI / 2 + .4); const sc = sacolinha(); if (m) c.add(sc);
  const bn = banana(.02); c.add(bn); bn.visible = !!o.banana;
  const anima = (t, qm = 'n', fx = {}) => {
    if (m) { const fm = qm === 'sm'; m.pose(soma(vivoS(t, 3, .5), { lean: -4, shR: [70, 60], elR: 60, tilt: 4 }, fx.mane || {})); if (fm) fala(m, 'sm', t, 'feliz', soma({ lean: -4, shR: [70, 60], elR: 60, tilt: 4 }, fx.mane || {})); else rosto(m, null, t, fx.emoM || 'feliz', { look: [-.3, 0] });
      naMao(sc, m, 'L', [0, -.06, .02], false); sc.rotation.set(0, 0, 0); }
    const fg = qm === 'g'; g.pose(soma(vivoS(t, 1, .5), { lean: 2 }, fx.gui || {})); if (fg) fala(g, 'g', t, 'feliz', fx.gui || {}); else rosto(g, null, t, fx.emoG || 'feliz', { look: [.3, 0] });
  };
  return { C, g, m, sc, bn, anima };
}

export const ATO_B = [
  // B1 — "Esse é o Guilherme, dezenove anos, repositor": ele no corredor, sorriso, colete com crachá (ficha na tela).
  cena(T(5, 0), T(5, 8), { fov: 36 }, (c) => { const C = corredor7(c); const g = ator(c, GUI, .15, 1.2, .15);
    return (t, k, cm) => { g.pose(soma(vivo(t, 2, .6), { shL: [10, 12], elL: 20 })); rosto(g, null, t, 'feliz', { look: [0, 0] }); camK(cm, g, k, { d: [3.4, 2.7], a: [-25, -12], y: [-.1, 0], dyA: -.3, dx: .25 }); return {}; }; }),
  // B2 — "do Supermercado Vitória, salário mínimo": a fachada do mercado, câmera subindo pro letreiro.
  cena(T(5, 8), T(5, 12), { fov: 42 }, (c) => { const E = entradaMercado(c); const P = [0, 1, 2, 3].map((i) => ator(c, pessoa(30 + i), -5 + i * 3.1, 4 + (i % 2) * 1.5, i % 2 ? Math.PI / 2 : -Math.PI / 2));
    return (t, k, cm) => { P.forEach((p, i) => { const s = i % 2 ? 1 : -1; p.place(-5 + i * 3.1 + s * ((t * .9 + i) % 6) - 3 * s, 4 + (i % 2) * 1.5, 0, s > 0 ? Math.PI / 2 : -Math.PI / 2); p.pose(andar(t + i, { f: 1.7 })); rosto(p, null, t, 'neutro'); });
      E.porta(.5 + .5 * Math.sin(t * 2)); cam(cm, [[0, [2.5, 1.4, 11]], [1, [1.5, 3.2, 9.5]]], [[0, [0, 1.6, 0]], [1, [0, 3.9, -.2]]], easeIO(k)); return { sat: 1.1 }; }; }),
  // B3 — "mora com a mãe, a Dona Cláudia, que é diarista": a mãe entra em casa com a bolsa e o pano no ombro.
  cena(T(5, 12), T(5, 22), { fov: 40 }, (c) => { const H = casaAntiga(c); const m = ator(c, MAE, -3.6, 1.3, Math.PI / 2); const g = ator(c, GUI, .6, 1.25, -Math.PI / 2);
    return (t, k, cm) => { const a = T(5, 12); const kp = rp(t, a, .5); H.abrePorta(kp); const kw = clamp((t - a - .4) / 2.0); m.place(lerp(-3.6, -2.1, easeOut(kw)), 1.3, 0, Math.PI / 2);
      m.pose(kw > 0 && kw < 1 ? soma(andar(t, { f: 1.7 }), { shL: [-5, 14], elL: 70 }) : soma(vivo(t, 3, .5), { shL: [-5, 14], elL: 70 })); rosto(m, null, t, 'feliz', { look: [.5, 0] });
      g.pose(soma(vivo(t, 1, .5), G.aceno.shR ? { shR: [120 + Math.sin(t * 7) * 15, 30], elR: 40 } : {})); rosto(g, null, t, 'feliz', { look: [-.5, 0] }); H.goteira(t);
      cam(cm, [[0, [-1.2, 1.5, 4.2]], [1, [-1.4, 1.45, 3.7]]], [[0, [-2.2, 1.1, 1]], [1, [-1.8, 1.1, 1]]], easeIO(k)); return {}; }; }),
  // B4 — "numa casa de dois cômodos": plano largo da casa inteira (cozinha e sala juntas).
  cena(T(5, 22), T(5, 29), { fov: 46 }, (c) => { const H = casaAntiga(c); const m = ator(c, MAE, -1.7, 1.25, Math.PI); const g = ator(c, GUI, .4, 1.6, -2.6);
    return (t, k, cm) => { m.pose(soma(vivo(t, 3, .5), { shR: [50 + Math.sin(t * 4) * 15, 20], elR: 80 })); rosto(m, null, t, 'feliz', { look: [.3, 0] }); g.pose(vivo(t, 1, .5)); rosto(g, null, t, 'feliz'); H.goteira(t);
      cam(cm, [[0, [-.4, 2.3, 5.6]], [1, [.2, 2.0, 5.0]]], [[0, [-.4, 1.0, 0]], [1, [.4, 1.0, -.5]]], easeIO(k)); return {}; }; }),
  // B5 — "com uma goteira em cima da televisão": a gota caindo no baldinho em cima da TV.
  cena(T(5, 29), T(6, 0), { fov: 40 }, (c) => { const H = casaAntiga(c, { per: 1.1 }); return (t, k, cm) => { H.goteira(t);
    cam(cm, [[0, [H.xTV + .6, 1.35, H.zTV + 2.2]], [1, [H.xTV + .3, 1.3, H.zTV + 1.6]]], [[0, [H.xTV, 1.3, H.zTV]], [1, [H.xTV, 1.15, H.zTV]]], easeIO(k)); return { focus: 1.8, range: .6 }; }; }),

  // B6 — "A vida dele era o corredor sete": ele andando devagar, passando a mão nas latas.
  cena(T(6, 0), T(6, 7), { fov: 38 }, (c) => { const C = corredor7(c); const g = ator(c, GUI, -.45, 2, Math.PI);
    return (t, k, cm) => { const z = 2.2 - k * 1.6; g.place(-.48, z, 0, Math.PI); g.pose(soma(andar(t, { f: 1.3, amp: .6 }), { shL: [40, 35], elL: 15 })); rosto(g, null, t, 'feliz', { look: [-.6, -.2] });
      cam(cm, [[0, [.3, 1.7, z + 3.0]], [1, [.25, 1.6, z + 2.6]]], [-.5, 1.0, z - .5], k); return {}; }; }),
  // B7 — "enlatados, molho de tomate e milho": travelling rente às latas (etiquetas de validade aparecem na tela).
  cena(T(6, 7), T(6, 13), { fov: 34 }, (c) => { const C = corredor7(c); return (t, k, cm) => { const z = 1.5 - k * 2.2;
    cam(cm, [[0, [-.55, .78, z + .15]], [1, [-.55, .78, z]]], [-1.0, .7, z - .35], k, .05); return { focus: .5, range: .3 }; }; }),
  // B8 — "ele sabia de cabeça a validade de cada lata": pega uma lata, olha, devolve rápido.
  cena(T(6, 13), T(6, 22), { fov: 32 }, (c) => { const C = corredor7(c); const g = ator(c, GUI, -.42, .2, -Math.PI / 2 + .3); const l = lata('tomate'); c.add(l);
    return (t, k, cm) => { const a = T(6, 13), sob = rp(t, a + .3, .5) * (1 - rp(t, T(6, 19), .3)); g.pose(soma(vivoS(t, 1, .4), { shR: [20 + 60 * sob, 10], elR: 20 + 70 * sob, headX: 6 })); rosto(g, null, t, t > T(6, 18) && t < T(6, 20) ? 'surpreso' : 'desconfiado', { look: [0, -.3] });
      naMao(l, g, 'R', [0, -.1, .04], false); l.rotation.set(0, t * .8, 0); camK(cm, g, k, { d: [2.3, 2.0], a: [75, 60], y: [.05, 0], dyA: -.18, xlim: .65 }); return { focus: 2.0, range: .6 }; }; }),
  // B9 — "e o único momento que ele gostava da semana": ele para, olha o relógio e sorri.
  cena(T(6, 22), T(6, 31), { fov: 36 }, (c) => { const C = corredor7(c); const g = ator(c, GUI, -.2, .6, Math.PI - .2); C.relogio.set('QUA 09:38');
    return (t, k, cm) => { g.pose(soma(vivo(t, 1, .5), { headX: -8 })); rosto(g, null, t, 'feliz', { look: [0, .5] });
      camK(cm, g, k, { d: [2.6, 2.1], a: [25, 12], y: [.1, .15] }); return {}; }; }),
  // B10 — "era quarta de manhã": o calendário do estoque com a quarta circulada.
  cena(T(6, 31), T(7, 0), { fov: 28 }, (c) => { const S = salinha(c); return (t, k, cm) => { cam(cm, [[0, [-1.0, 1.5, -.6]], [1, [-1.15, 1.55, -1.0]]], [-1.2, 1.55, -1.6], easeIO(k)); return { focus: .7, range: .4 }; }; }),

  // B11 — "Toda quarta aparecia o Seu Mané": a porta automática abre e ele entra devagar.
  cena(T(7, 0), T(7, 6), { fov: 40 }, (c) => { const E = entradaMercado(c); const m = ator(c, MANE, 0, 4, Math.PI); const sc = sacolinha(); c.add(sc);
    return (t, k, cm) => { const z = lerp(3.6, .2, k); m.place(0, z, 0, Math.PI); m.pose(soma(andar(t, { f: 1.2, amp: .6, curvado: true }), { shL: [0, 8] })); rosto(m, null, t, 'neutro'); naMao(sc, m, 'L', [0, -.06, .02], false); sc.rotation.set(0, 0, 0);
      E.porta(smooth(clamp((t - T(7, 0) - .3) / .8))); cam(cm, [[0, [1.6, 1.3, 6.8]], [1, [.9, 1.2, 4.6]]], [0, 1.1, z - .4], k); return { bloom: .6 }; }; }),
  // B12 — "um velhinho de jaqueta jeans surrada": ele andando, câmera de lado (ficha na tela).
  cena(T(7, 6), T(7, 13), { fov: 36 }, (c) => { const C = corredor7(c); const m = ator(c, MANE, .1, 3, Math.PI); const sc = sacolinha(); c.add(sc);
    return (t, k, cm) => { const z = 3.2 - k * 2.0; m.place(.1, z, 0, Math.PI); m.pose(soma(andar(t, { f: 1.2, amp: .6, curvado: true }))); rosto(m, null, t, 'feliz', { look: [-.4, 0] }); naMao(sc, m, 'L', [0, -.06, .02], false); sc.rotation.set(0, 0, 0);
      camK(cm, m, k, { d: [3.0, 2.8], a: [-6, -3], y: [0, 0], dyA: -.35, ease: false, xlim: .65 }); return {}; }; }),
  // B13 — "e boné desbotado": sobe da sacolinha até o boné (a pinta aparece meio segundo).
  cena(T(7, 13), T(7, 20), { fov: 28 }, (c) => { const C = corredor7(c); const m = ator(c, MANE, .1, .5, Math.PI - .1); const sc = sacolinha(); c.add(sc);
    return (t, k, cm) => { m.pose(soma(vivo(t, 3, .5), { lean: 4 })); rosto(m, null, t, 'feliz', { look: [.2, 0] }); naMao(sc, m, 'L', [0, -.06, .02], false); sc.rotation.set(0, 0, 0); const h = cabeca(m, .22), sp = sc.position, q = easeIO(k); camK(cm, m, k, { d: [2.1, 1.95], a: [-6, 2], y: [-.45, 0], xlim: .65, alvo: [lerp(sp.x, h[0], q), lerp(sp.y, h[1], q), lerp(sp.z, h[2], q)] }); return { focus: 2.0, range: .5 }; }; }),
  // B14 — "que comprava sempre a mesma coisa, uma banana": no hortifrúti, ele pega UMA banana.
  cena(T(7, 20), T(7, 23), { fov: 34 }, (c) => { const Hf = hortifruti(c); const m = ator(c, MANE, 0, .95, Math.PI); const b = banana(.05); c.add(b);
    return (t, k, cm) => { const pg = rp(t, T(7, 20) + .2, .6); m.pose(soma(vivoS(t, 3, .4), { shR: [40 + 40 * pg, 12], elR: 30 + 20 * pg, lean: 6 * pg, headX: 4 })); rosto(m, null, t, 'feliz', { look: [0, -.6] });
      if (pg > .9) naMao(b, m, 'R', [0, -.08, .05]); else { b.position.set(.06, 1.0, .25); b.rotation.set(0, .3, -.4); }
      cam(cm, [[0, [.2, 1.6, -.85]], [1, [.15, 1.55, -.7]]], [0, 1.15, .85], k); return {}; }; }),
  // B15 — "e ficava dez minutos encostado na prateleira": os dois no corredor 7.
  cena(T(7, 23), T(7, 30), { fov: 38 }, (c) => { const S = quarta(c); return (t, k, cm) => { S.anima(t, 'n', { mane: { shL: [30 + Math.sin(t * 3) * 20, 20], elL: 60 } });
    cam(cm, [[0, [-.1, 1.5, 3.2]], [1, [0, 1.35, 2.5]]], [.1, 1.0, .3], easeIO(k)); return {}; }; }),
  // B16 — "falando de futebol": ele imita um chute, os dois rindo.
  cena(T(7, 30), T(7, 33), { fov: 34 }, (c) => { const S = quarta(c); return (t, k, cm) => { const ch = Math.max(0, Math.sin((t - T(7, 30)) * 4)); S.anima(t, 'n', { mane: { hipR: [ch * 40, 4], knR: ch * 10, shL: [40, 30], elL: 30 }, emoG: 'rindo' });
    cam(cm, [[0, [.55, 1.3, 2.6]], [1, [.45, 1.25, 2.3]]], [.1, 1.05, .3], k); return {}; }; }),
  // B17 — "reclamando do preço do café": mão na cabeça, indignado.
  cena(T(7, 33), T(7, 38), { fov: 30 }, (c) => { const S = quarta(c); return (t, k, cm) => { S.anima(t, 'n', { mane: { shL: [140, 20], elL: 120, headX: -6 }, emoM: 'bravo', emoG: 'rindo' }); camK(cm, S.m, k, { d: [2.3, 2.0], a: [62, 55], xlim: .65 }); return { focus: 2.0, range: .5 }; }; }),
  // B18 — "e perguntando da mãe do Guilherme": o Guilherme sorri sem graça.
  cena(T(7, 38), T(8, 0), { fov: 30 }, (c) => { const S = quarta(c); return (t, k, cm) => { S.anima(t, 'n', { emoG: 'feliz', gui: { headX: 6, headZ: 4 } }); camK(cm, S.g, k, { d: [2.3, 2.0], a: [-62, -55], xlim: .65 }); return { focus: 2.0, range: .5 }; }; }),
  // B19 — Seu Mané: "E aí, menino, separou a melhor banana pra mim?" (boné torto, mostrando a sacolinha vazia).
  cena(T(8, 0), T(9, 0), { fov: 32 }, (c) => { const S = quarta(c); return (t, k, cm) => { S.anima(t, 'sm', { mane: { shL: [50, 20], elL: 40, headZ: 6 } }); camK(cm, S.m, k, { d: [2.5, 2.15], a: [65, 58], dyA: -.1, xlim: .65 }); return {}; }; }),
  // B20 — Guilherme: "Separei, Seu Mané": tira a banana do bolso do colete.
  cena(T(9, 0), T(9, 3), { fov: 32 }, (c) => { const S = quarta(c, { banana: true }); return (t, k, cm) => { const tira = rp(t, T(9, 0) + .2, .7); S.anima(t, 'g', { gui: { shR: [20 + 60 * tira, 15], elR: 100 - 60 * tira } });
    naMao(S.bn, S.g, 'R', [0, -.08, .06]); camK(cm, S.g, k, { d: [2.6, 2.3], a: [-65, -58], dyA: -.25, xlim: .65 }); return {}; }; }),
  // B21 — "a menos preta do mercado": entrega a banana como um troféu (brilho + "ting").
  cena(T(9, 3), T(10, 0), { fov: 26 }, (c) => { const S = quarta(c, { banana: true }); const l = new THREE.PointLight('#FFE89A', 0, 1.2, 1.5); c.add(l);
    return (t, k, cm) => { S.anima(t, 'g', { gui: { shR: [95, 12], elR: 10 }, mane: { shL: [70, 8], elL: 30 } }); naMao(S.bn, S.g, 'R', [0, -.08, .06]); S.bn.rotation.z += Math.sin(t * 2) * .1; const p = S.bn.position; l.position.set(p.x, p.y + .2, p.z + .2); l.intensity = .35 + .15 * Math.sin(t * 8);
      cam(cm, [[0, [p.x + .05, p.y + .2, p.z + 1.7]], [1, [p.x + .03, p.y + .15, p.z + 1.4]]], [p.x, p.y, p.z], easeIO(k)); return { bloom: .35, bloomT: .85, focus: 1.5, range: .3 }; }; }),

  // B22 — "Ninguém mais no mercado conversava com o Seu Mané": os dois lá no fundo, pequenos.
  cena(T(10, 0), T(10, 9), { fov: 34 }, (c) => { const S = quarta(c); return (t, k, cm) => { S.anima(t);
    cam(cm, [[0, [-.1, 1.7, 6.8]], [1, [-.05, 1.6, 5.6]]], [.1, 1.0, .3], k); return { focus: 6, range: 2 }; }; }),
  // B23 — "os caixas achavam que era um velho que não tinha o que fazer": caixas cochichando, uma revira os olhos.
  cena(T(10, 9), T(10, 22), { fov: 34 }, (c) => { const S = quarta(c); const K = [ator(c, CAIXA(2), -1.6, 8.3, Math.PI - .5), ator(c, CAIXA(7), -.9, 8.35, Math.PI + .6)];
    return (t, k, cm) => { S.anima(t); K[0].pose(soma(vivoS(t, 1, .4), { lean: 10, headZ: 10, shR: [60, 10], elR: 110 })); rosto(K[0], null, t, 'desconfiado', { look: [.5, 0] });
      K[1].pose(soma(vivoS(t, 4, .4), { headX: t > T(10, 15) ? -14 : 0 })); rosto(K[1], null, t, 'bravo', { look: t > T(10, 15) && t < T(10, 19) ? [0, 1] : [-.5, 0] });
      cam(cm, [[0, [-1.2, 1.45, 6.0]], [1, [-1.3, 1.4, 6.3]]], [-1.25, 1.1, 8.3], k); return { focus: 2.6, range: .9 }; }; }),
  // B24 — "mas o Guilherme sempre parava a reposição pra ouvir": encostado, ouvindo, a caixa de latas esquecida.
  cena(T(10, 22), T(10, 31), { fov: 34 }, (c) => { const S = quarta(c); return (t, k, cm) => { S.anima(t, 'n', { gui: { lean: -2, shL: [-10, 40], elL: 50, headZ: -6 }, mane: { shL: [40 + Math.sin(t * 2.5) * 25, 25], elL: 60 } });
    cam(cm, [[0, [-.1, 1.1, 3.4]], [1, [-.15, 1.3, 3.0]]], [[0, [-.2, .7, .4]], [1, [-.25, 1.4, .3]]], easeIO(k)); return {}; }; }),
  // B25 — "e fazia três semanas": o calendário com três quartas riscadas (desenho).
  tela2D(T(10, 31), T(10, 37), (x, w, h, t, k) => { x.fillStyle = '#F8F6F0'; x.fillRect(0, 0, w, h); x.fillStyle = '#C8302A'; x.fillRect(0, 0, w, h * .14); txt(x, 'NOVEMBRO', w / 2, h * .07, h * .08, '#FFF');
    for (let i = 0; i < 35; i++) { const cx = w * (.12 + (i % 7) * .127), cy = h * (.24 + Math.floor(i / 7) * .16); txt(x, i < 30 ? String(i + 1) : '', cx, cy, h * .06, '#333', 700);
      if (i % 7 === 2 && i < 30) { const n = Math.floor(i / 7); x.strokeStyle = '#C8302A'; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, h * .055, 0, 7); x.stroke(); const kx = clamp(k * 4 - n); if (n < 3 && kx > 0) { x.lineWidth = 10; x.beginPath(); x.moveTo(cx - h * .06, cy - h * .06); x.lineTo(cx - h * .06 + h * .12 * kx, cy - h * .06 + h * .12 * kx); x.moveTo(cx + h * .06, cy - h * .06); x.lineTo(cx + h * .06 - h * .12 * kx, cy - h * .06 + h * .12 * kx); x.stroke(); } } } },
    { zoom: .12, pan: [-.4, .2], fx: { vig: .6 } }),
  // B26 — "que o Seu Mané não aparecia": o corredor 7 vazio, a banana guardada ficando preta.
  cena(T(10, 37), T(11, 0), { fov: 30 }, (c) => { const C = corredor7(c, { frio: true }); const b = banana(0); c.add(b); b.position.set(-.5, .32, .6); b.rotation.set(0, .4, 0);
    return (t, k, cm) => { b.cor(k * .85); cam(cm, [[0, [-.1, .7, 1.7]], [1, [-.3, .5, 1.15]]], [[0, [-.3, .6, -2]], [1, [-.5, .32, .6]]], easeIO(k)); return { ...CINZA, sat: .55 }; }; }),
];
