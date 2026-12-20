// BLOCO C — o universo 70 (silêncio), o palácio do universo 1822 e Dom Guilherme, o quadro da princesa Maria Aparecida,
// "guardas!", o agarrão na camiseta e a perseguição pelos universos de sal, nuvens, mar e neve (linhas 19 a 27).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, clamp, lerp, smooth, sprite, P, PM, seq, F, move, orbita, G, andar, correr, sentar, sentado,
  ss, treme, pular, U70, PAL, SAL, NUV, MAR, NEVE, COR_PULO, hudEm } from './mv_comum.js';
import { closeCtrl, palcoC, tela, naMaoDe, poeiraPouso, queda, agacha } from './mv_base.js';
import * as L from './mv_lugares.js';
import * as E from './mv_elenco.js';
import * as X from './mv_pecas.js';
import * as TL from './mv_telas.js';

const PI = Math.PI;
function comCtrl(c, k, rot = [-1.25, 0, 0], off = [0, -.06, .035], zero = 'rachado') { const ct = X.controle({ zero }); const up = naMaoDe(c, k, ct, 'R', off, rot); return { ct, up }; }
const olhaCtrl = (t, amp = 1) => soma({ shR: [58, 6], elR: 78, shL: [28, 12], elL: 50, headX: 14 }, vivo(t, 1, .5 * amp));
const coca = (t) => ({ shR: [150, -20], elR: 150 + Math.sin(t * 14) * 8, headZ: -8 }); // coçar a orelha (nervoso)
function pouso(Q, t, u, y0 = 0, base = null) { const h = queda(u, 2.6, .45); Q.gu.root.position.y = y0 + h; const a = agacha(u);
  if (h > .06 && u < .45) Q.gu.pose({ shL: [150, 40], shR: [150, 40], elL: 20, elR: 20, knL: 30, knR: 45, hipL: [24, 8], hipR: [34, 8], headX: -10 });
  else Q.gu.pose(soma(base || vivo(t, 1, .6), { bob: -.14 * a, knL: 70 * a, knR: 70 * a, hipL: [55 * a, 8], hipR: [55 * a, 8], lean: 28 * a, shL: [30 + 40 * a, 34], shR: [30 + 40 * a, 34], elL: 30, elR: 30 })); Q.dust(u - .45); }

// ------------------------------------------------------------------ UNIVERSO 70: rua cinza, vazia; só a rachadura tem cor
function u70(a, b, fn, o = {}) { return cena(a, b, { fov: o.fov || 42, bg: '#000' }, (c) => { const S = L.rua70(c); const gu = ator(c, E.GUI, 2.2, 4, PI + .3);
  const { ct, up } = comCtrl(c, gu); const dust = poeiraPouso(c, [2.2, 0, 4], '#9AA2AE'); const Q = { S, gu, ct, c, e: {}, dust }; const U = fn(Q);
  return (t, k, cm, u) => { ct.upd(t, hudEm(t)); const r = U(t, k, cm, u) || {}; up(); S.upd(t, Q.e); return { ...U70, ...r }; }; }); }

// ------------------------------------------------------------------ PALÁCIO: Dom Guilherme no trono, guardas nas portas, Guilherme no tapete
/** Altura do assento do trono (topo da almofada vermelha + folga do corpo). */
const TRONO_H = 1.62;
function pal(a, b, fn, o = {}) { return cena(a, b, { fov: o.fov || 42, bg: '#000' }, (c) => { const S = L.palacio(c, o); const fill = new THREE.DirectionalLight('#FFFFFF', o.noite ? .3 : 1.5); fill.position.set(2, 4, 12); c.add(fill);
  const gu = ator(c, E.GUI, 0, 4, PI); const { ct, up } = comCtrl(c, gu); const dom = ator(c, E.DOM, 0, -16, 0); const dc = comCtrl(c, dom, [-1.25, 0, 0], [0, -.06, .035], 'azul');
  const gd = [0, 1, 2, 3].map((i) => { const k = ator(c, E.GUARDA(i), (i % 2 ? 1 : -1) * 2.4, 14.6 - (i >> 1) * 9, PI); return k; });
  const dust = poeiraPouso(c, [0, 0, 4], '#A88A68', 16); const Q = { S, gu, ct, dom, dct: dc.ct, gd, c, e: {}, dust, domSentado: true }; const U = fn(Q);
  return (t, k, cm, u) => { gd.forEach((g, i) => { if (!Q.guardaCorre) { g.pose(soma({ shR: [20, 8], elR: 70, shL: [0, 10], elL: 10 }, vivo(t, i + 2, .3))); rosto(g, null, t, 'neutro'); } });
    if (Q.domSentado) { sentar(dom, 0, -15.8, 0, TRONO_H); } dom.capa?.vento(t, .6);
    ct.upd(t, hudEm(t)); dc.ct.upd(t, { on: 1, bat: 99, min: 59, sinal: 5 }); const r = U(t, k, cm, u) || {}; up(); dc.up(); S.upd(t); return { ...PAL, ...r }; }; }); }
const domTrono = (Q, t, extra = {}, emo = 'desconfiado') => { Q.dom.pose(sentado(soma({ shL: [30, 20], elL: 40, shR: [50, 10], elR: 80, lean: -6 }, vivoS(t, 7, .5), extra))); rosto(Q.dom, null, t, emo, { look: [0, 0] }); };

// ------------------------------------------------------------------ montagem dos pulos: dois agarrados (o imperador na camiseta do Guilherme)
function dupla(c) { const gu = ator(c, E.GUI, 0, 0, 0); const dom = ator(c, E.DOM, 0, 0, 0); const { ct, up } = comCtrl(c, gu); return { gu, dom, ct, up }; }
/** Prende o imperador atrás do Guilherme, mão na camiseta (dx, dz relativos ao Guilherme, no referencial dele). */
function agarra(D, t, dx = -.1, dz = -.85, ry = 0) { D.gu.root.updateWorldMatrix(true, false); const p = D.gu.root.localToWorld(new THREE.Vector3(dx, 0, dz)); D.dom.root.position.set(p.x, D.gu.root.position.y, p.z); D.dom.root.rotation.y = D.gu.root.rotation.y + ry; }

export const BLOCO_C = seq([
  // ===== "oito por cento, universo setenta": dedo no 7 e no 0 — anel cinza, som abafado
  [F(19, 0), (a, b) => closeCtrl(a, b, { n: 7, tp: .35, cor: COR_PULO[70], estado: (t) => hudEm(t), fundo: '#101216', rim: '#8A94A0', fx: { sat: .6 }, cam: (cm, k) => move(cm, [.0, .0, .32], [-.01, -.01, .25], [-.02, -.02, 0], [-.025, -.03, 0], k) })],
  // "e silêncio, nenhum carro": ele cai numa rua cinza, carros parados, nada se mexe
  [F(19, 'e silencio'), (a, b) => u70(a, b, (Q) => (t, k, cm, u) => { pouso(Q, t, u, 0); rosto(Q.gu, null, t, 'surpreso', { look: [0, .2] }); move(cm, [-1.5, 1.6, 14], [-1.2, 1.4, 11], [1.5, 1.0, 2], [1.8, 1.0, 3], k); return {}; })],
  // "nenhuma pessoa": o balanço do parquinho balançando sozinho
  [F(19, 'nenhuma pessoa'), (a, b) => u70(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(1.8, 0, 2.6); Q.gu.root.rotation.y = PI / 2 - .3; Q.gu.pose(vivo(t, 1, .4)); rosto(Q.gu, null, t, 'triste', { look: [.4, 0] });
    move(cm, [.6, 1.5, 4.6], [.9, 1.45, 4.4], [4.75, 1.1, 6], [4.75, 1.0, 6], k); return {}; })],
  // "nenhum passarinho": as folhas paradas no ar; ele toca numa e ela não cai
  [F(19, 'nenhum passarinho'), (a, b) => u70(a, b, (Q) => (t, k, cm, u) => { const fo = Q.S.folhas[2]; fo.scale.setScalar(2.5); const fp = fo.position; Q.gu.root.position.set(fp.x + .35, 0, fp.z + .3); Q.gu.root.rotation.y = -PI / 2 - .7;
    const toca = ss(u, .3, .7); Q.gu.pose(soma({ shR: [lerp(20, 95, toca), 10], elR: lerp(60, 10, toca), headX: 10 }, vivo(t, 1, .4))); rosto(Q.gu, null, t, 'surpreso', { look: [-.3, .1] }); Q.gu.root.position.y = 0; Q.gu.root.updateWorldMatrix(true, true);
    move(cm, [fp.x - .8, fp.y + .2, fp.z - .6], [fp.x - .6, fp.y + .15, fp.z - .45], [fp.x + .15, fp.y, fp.z + .1], [fp.x + .15, fp.y, fp.z + .1], k); return {}; })],
  // "só uma rachadura gigante no céu pingando luz": a câmera sobe dele até a rachadura (o único lugar com cor)
  [F(19, 'so uma rachadura'), (a, b) => u70(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(.5, 0, 4); Q.gu.root.rotation.y = PI; Q.gu.pose(soma({ headX: -30 }, vivo(t, 1, .4))); rosto(Q.gu, null, t, 'medo', { look: [0, .8] });
    move(cm, [1.2, 1.0, 6.5], [1.0, .6, 7.5], [.5, 1.6, 3], [0, 50, -150], k, { ease: 'io' }); return {}; })],
  // "esse é o universo que sobra quando todos viram um, Guilherme, vazio": ele pequenininho no meio da rua, a grua sobe
  [F(19, 'esse e o universo'), (a, b) => u70(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(0, 0, 0); Q.gu.root.rotation.y = PI; Q.gu.pose(soma({ shL: [0, 6], shR: [0, 6], elL: 6, elR: 6 }, vivo(t, 1, .2))); rosto(Q.gu, null, t, 'triste');
    move(cm, [0, 2, 8], [0, 22, 16], [0, 1, 0], [0, 0, -4], k); return {}; })],
  // "aqui ninguém nunca vai assistir nada": travelling pela vitrine de TVs desligadas
  [F(19, 'aqui ninguem'), (a, b) => u70(a, b, (Q) => (t, k, cm, u) => { Q.gu.root.position.set(-4.5, .16, -5 - u * .5); Q.gu.root.rotation.y = PI; Q.gu.pose(andar(t, { f: 1.0, chinelo: true, amp: .6 })); rosto(Q.gu, null, t, 'triste', { look: [-.6, 0] });
    move(cm, [-2.6, 1.5, -3.6], [-2.8, 1.4, -10.0], [-5.3, 1.1, -6.5], [-5.3, 1.1, -8.8], k); return {}; })],
  // GUILHERME: "É isso que acontece com você se eu errar" — olha pra câmera devagar, sério pela primeira vez
  [F(20, 0), (a, b) => u70(a, b, (Q) => (t, k, cm, u) => { Q.gu.root.position.set(-4.5, .16, -6.5); const v = ss(u, .1, 1.0); Q.gu.root.rotation.y = lerp(PI, .3, v); fala(Q.gu, 'gu', t, 'triste', { headX: 4 }, .5); const f = P(Q.gu, 0, 0, 0);
    move(cm, [f[0] + .5, f[1], f[2] + 1.5], [f[0] + .35, f[1], f[2] + 1.0], f, f, k); return { sat: .45 }; })],

  // ===== "Sete por cento, trinta e um minutos, sinal cheio, cinco barras": as barras enchem uma por uma e piscam douradas
  [F(21, 0), (a, b) => closeCtrl(a, b, { rx: -.2, ry: .1, rz: .05, estado: (t) => { const n = Math.min(5, 2 + Math.floor(Math.max(0, t - F(21, 'sinal cheio')) / .35)); const h = hudEm(t); return { ...h, sinal: n, cor: n >= 5 && Math.sin(t * 16) > 0 ? '#FFD23A' : undefined }; }, fundo: '#06120A', rim: '#F2C040',
    cam: (cm, k) => move(cm, [0, .09, .25], [0, .086, .17], [0, .082, 0], [0, .082, 0], k), fx: { tint: '#FFF8E0' } })],
  // "cinco barras": o dedo aperta — anel dourado
  [F(21, 'cinco barras') - .35, (a, b) => closeCtrl(a, b, { n: 1, tp: .45, cor: COR_PULO[1822], estado: (t) => hudEm(t), rim: '#F2C040', cam: (cm, k) => move(cm, [-.05, .06, .3], [-.04, .05, .23], [-.03, .03, 0], [-.03, .03, 0], k) })],
  // ===== UNIVERSO 1822: ele cai de joelhos no tapete vermelho
  [F(21, 'universo dezoito'), (a, b) => pal(a, b, (Q) => (t, k, cm, u) => { const h = queda(u, 2.6, .45); Q.gu.root.position.y = h; Q.gu.pose(h > .05 ? { shL: [150, 40], shR: [150, 40], elL: 20, elR: 20, knL: 40, knR: 40 } : soma(G.ajoelhado, { shL: [40, 30], shR: [40, 30], headX: -10 }, vivo(t, 1, .4))); Q.dust(u - .45);
    rosto(Q.gu, null, t, 'surpreso', { look: [0, .4] }); domTrono(Q, t); move(cm, [1.3, .7, 1.4], [1.0, .6, 1.9], [0, .8, 4], [0, .7, 4], k); return {}; })],
  // "num salão de lustre de cristal": a câmera sobe revelando colunas, vitrais e o lustre gigante
  [F(21, 'e ele caiu') + 1.8, (a, b) => pal(a, b, (Q) => (t, k, cm) => { Q.gu.pose(soma(G.ajoelhado, { headX: -30, shL: [30, 30], shR: [30, 30] }, vivo(t, 1, .4))); rosto(Q.gu, null, t, 'surpreso', { look: [0, .9] }); domTrono(Q, t);
    move(cm, [0, 1.2, 9], [0, 7.5, 12], [0, 1.2, 3], [0, 6, -2], k); return {}; })],
  // "com guardas de espada nas portas": os guardas de armadura dourada
  [F(21, 'com guardas'), (a, b) => pal(a, b, (Q) => (t, k, cm) => { Q.gu.pose(soma(G.ajoelhado, vivo(t, 1, .4))); rosto(Q.gu, null, t, 'medo'); domTrono(Q, t); const g = P(Q.gd[0], 0, 0, 0);
    move(cm, [g[0] + 1.6, g[1] - .3, g[2] - 2.2], [g[0] + 1.2, g[1] - .2, g[2] - 1.6], [g[0], g[1] - .2, g[2]], [g[0], g[1] - .1, g[2]], k); return {}; })],
  // "nesse universo, o Brasil nunca virou república, ainda é um império": a bandeira imperial tremulando
  [F(21, 'nesse universo'), (a, b) => pal(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(0, 0, 2); Q.gu.pose(vivo(t, 1)); rosto(Q.gu, null, t, 'surpreso', { look: [0, .3] }); domTrono(Q, t);
    move(cm, [-1.6, 3.0, -9.0], [-2.0, 3.2, -10.0], [-4.1, 3.0, -13.2], [-3.6, 3.0, -13.2], k); return {}; })],
  // "no trono": travelling lento pelo tapete até o trono dourado
  [F(21, 'no trono'), (a, b) => pal(a, b, (Q) => (t, k, cm) => { Q.gu.root.position.set(0, 0, 2); Q.gu.pose(vivo(t, 1)); rosto(Q.gu, null, t, 'surpreso'); domTrono(Q, t, { headX: 10 }, 'neutro');
    move(cm, [0, .5, 0], [0, 1.0, -9], [0, 1.6, -16], [0, 1.9, -16], k); return {}; })],
  // "girando um controle prateado idêntico ao dele": a mão com anéis girando o controle como moeda, o zero brilhando azul
  [F(21, 'girando um') + .8, (a, b) => closeCtrl(a, b, { giro: true, joia: true, zero: 'azul', semMao: true, estado: { on: 1, bat: 99, min: 59, sinal: 5 }, fundo: '#2A0810', rim: '#F2C040', fx: { tint: '#FFF0E0' },
    cam: (cm, k) => move(cm, [0, .02, .5], [0, .0, .4], [0, 0, 0], [0, -.02, 0], k) })],
  // "um rapaz de dezenove anos, de capa e coroa": Dom Guilherme no trono, contra-plongée
  [F(21, 'um rapaz'), (a, b) => pal(a, b, (Q) => (t, k, cm) => { domTrono(Q, t, { shR: [60, 10], elR: 70, headX: -6 }, 'desconfiado'); const f = P(Q.dom, 0, 0, 0);
    move(cm, [f[0] + 1.4, f[1] - .5, f[2] + 3.4], [f[0] + 1.0, f[1] - .45, f[2] + 2.8], f, f, k); return {}; })],
  // "com a cara do Guilherme": tela dividida — os dois rostos idênticos lado a lado
  [F(21, 'com a cara'), (a, b) => palcoC(a, b, (c) => { const gu = ator(c, E.GUI, -.42, 0, .15); const dom = ator(c, E.DOM, .42, 0, -.15); const ln = new THREE.Mesh(new THREE.PlaneGeometry(.012, 3), new THREE.MeshBasicMaterial({ color: '#F2C040', toneMapped: false })); ln.position.set(0, 1, .3); c.add(ln);
    return (t, k, cm, u) => { gu.pose(vivo(t, 1, .4)); dom.pose(vivo(t, 7, .4)); dom.capa?.vento(t, .4); const lk = u > .7 ? [.8, 0] : [0, 0]; rosto(gu, null, t, 'surpreso', { look: lk }); rosto(dom, null, t, 'desconfiado', { look: [-lk[0], 0] });
      const f = P(gu, 0, 0, 0); move(cm, [0, f[1] + .02, 2.2], [0, f[1], 1.8], [0, f[1] - .02, 0], [0, f[1] - .02, 0], k); return { tint: '#FFF0E0' }; }; }, {}, { bg: '#1A0810' })],
  // "a mesma pinta no pescoço": close nos dois pescoços
  [F(21, 'a mesma pinta'), (a, b) => palcoC(a, b, (c) => { const gu = ator(c, E.GUI, -.3, 0, .5); const dom = ator(c, E.DOM, .3, 0, -.5); return (t, k, cm) => { gu.pose(soma({ headX: -12, headY: -25 }, vivo(t, 1, .2))); dom.pose(soma({ headX: -12, headY: 25 }, vivo(t, 7, .2))); rosto(gu, null, t, 'neutro'); rosto(dom, null, t, 'neutro');
    const f = P(gu, 0, -.22, 0); move(cm, [0, f[1], 1.2], [0, f[1], .95], [0, f[1] - .02, 0], [0, f[1] - .02, 0], k); return { tint: '#FFF0E0' }; }; }, {}, { bg: '#1A0810' })],
  // "o mesmo jeito de coçar a orelha quando tá nervoso": os dois coçam ao mesmo tempo, sem perceber
  [F(21, 'o mesmo jeito'), (a, b) => palcoC(a, b, (c) => { const gu = ator(c, E.GUI, -.42, 0, .15); const dom = ator(c, E.DOM, .42, 0, -.15); return (t, k, cm, u) => { const cc = u > .6 ? coca(t) : {}; gu.pose(soma(vivo(t, 1, .4), cc)); dom.pose(soma(vivo(t, 7, .4), u > .6 ? { shL: [150, -20], elL: 150 + Math.sin(t * 14) * 8, headZ: 8 } : {})); dom.capa?.vento(t, .4);
    rosto(gu, null, t, 'preocupado'); rosto(dom, null, t, 'preocupado'); const f = P(gu, 0, 0, 0); move(cm, [0, f[1] - .1, 2.6], [0, f[1] - .1, 2.3], [0, f[1] - .2, 0], [0, f[1] - .2, 0], k); return { tint: '#FFF0E0' }; }; }, {}, { bg: '#1A0810' })],

  // DOM GUILHERME: "Eu rachei o céu de quarenta universos e você veio direitinho" — levanta do trono, a capa abrindo em câmera lenta
  [F(22, 0), (a, b) => pal(a, b, (Q) => (t, k, cm, u) => { // levanta do trono de verdade: inclina, estica as pernas e desce do assento até o estrado, na frente do trono
    Q.domSentado = false; const ap = ss(u, .1, .5), e1 = ss(u, .3, .5), e = ss(u, .8, .6), ys = TRONO_H - .28 * Q.dom.root.scale.x; Q.dom.place(0, lerp(lerp(-15.8, -15.25, e1), -14.8, e), lerp(ys, .6, e) + .06 * Math.sin(e * PI), 0); Q.dom.sombra.visible = e > .9; // escorrega até a beirada, depois desce pro estrado
    const br = ss(u, 1.2, .6); fala(Q.dom, 'dg', t, 'desconfiado', soma({ hipL: [88 * (1 - e), 6], hipR: [88 * (1 - e), 6], knL: 88 * (1 - e), knR: 88 * (1 - e), lean: 4 + 30 * ap * (1 - e) }, br > 0 ? { shL: [lerp(20, 90, br), lerp(10, 60, br)], shR: [lerp(20, 70, br), lerp(10, 20, br)], elL: 10, elR: 10 } : {}), e > .9 ? 1 : 0); Q.dom.capa?.vento(t, .6); // capa calma: com vento forte ela entraria no trono Q.gu.root.position.set(0, 0, -9); Q.gu.pose(G.assustado); rosto(Q.gu, null, t, 'medo');
    const f = P(Q.dom, 0, 0, 0); move(cm, [1.4, 1.2, -11.5], [1.0, 1.0, -12.3], [0, 1.8, -15.5], [0, 2.0, -15.5], k); return {}; })],
  // "eu sabia que quem tivesse o outro controle ia vir atrás das rachaduras": o mapa dourado com 40 pontos atrás dele, ele aponta o controle
  [F(22, 'eu sabia'), (a, b) => pal(a, b, (Q) => { const mp = X.canvasVivo(6, 3.4, 768, (x, w, h, tt, uu) => { TL.telaMapa(x, w, h, tt, uu, 'quarenta'); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#FFD890'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; }, { transp: true });
    mp.material.blending = THREE.AdditiveBlending; mp.position.set(0, 3.6, -13.8); Q.c.add(mp); return (t, k, cm, u) => { Q.domSentado = false; Q.dom.place(0, -15.0, .6, 0); Q.dom.sombra.visible = true; fala(Q.dom, 'dg', t, 'bravo', soma({ shR: [88, 4], elR: 10 }), 1); Q.dom.capa?.vento(t, 1);
      mp.upd(t, u); mp.material.opacity = ss(u, 0, .6) * .9; Q.gu.root.position.set(0, 0, -9); Q.gu.pose(G.assustado); rosto(Q.gu, null, t, 'medo');
      move(cm, [-2.4, 1.6, -8.4], [-2.0, 1.8, -9.4], [0, 2.6, -14.5], [0, 2.8, -14.5], k); return {}; }; })],
  // GUILHERME: "Eu de coroa sou insuportável, né?" — olha pra câmera de canto, polegar apontando pro imperador
  [F(23, 0), (a, b) => pal(a, b, (Q) => (t, k, cm) => { Q.domSentado = false; Q.dom.place(0, -15.0, .6, 0); Q.dom.sombra.visible = true; Q.dom.pose(soma(G.bracoCruzado, vivo(t, 7, .4))); rosto(Q.dom, null, t, 'desconfiado'); Q.dom.capa?.vento(t, .6);
    Q.gu.root.position.set(0, 0, -9); Q.gu.root.rotation.y = .4; fala(Q.gu, 'gu', t, 'desconfiado', soma({ shL: [70, -30, 40], elL: 80 }, { headY: 20 }), 1.2); const f = P(Q.gu, 0, 0, 0);
    move(cm, [f[0] + .7, f[1], f[2] + 1.4], [f[0] + .55, f[1], f[2] + 1.1], f, f, k); return {}; })],
  // DOM GUILHERME: "Um controle abre buraco": ergue o controle
  [F(24, 0), (a, b) => pal(a, b, (Q) => (t, k, cm) => { Q.domSentado = false; Q.dom.place(0, -12.5, 0, 0); Q.dom.sombra.visible = true; fala(Q.dom, 'dg', t, 'desconfiado', soma({ shR: [140, 10], elR: 30 }), 1); Q.dom.capa?.vento(t, 1);
    Q.gu.root.position.set(0, 0, -9); Q.gu.pose(G.assustado); rosto(Q.gu, null, t, 'medo'); const f = P(Q.dom, 0, 0, 0); move(cm, [f[0] - 1.1, f[1] - .3, f[2] + 1.8], [f[0] - .9, f[1] - .2, f[2] + 1.4], [f[0], f[1] + .1, f[2]], [f[0], f[1] + .2, f[2]], k); return {}; })],
  // "dois controles juntos fundem os mundos": estende a mão pro controle do Guilherme; nos olhos, universos colidindo
  [F(24, 'dois controles'), (a, b) => pal(a, b, (Q) => (t, k, cm, u) => { Q.domSentado = false; const z = lerp(-12.5, -10.6, ss(u, 0, 2)); Q.dom.place(0, z, 0, 0); Q.dom.sombra.visible = true; fala(Q.dom, 'dg', t, 'bravo', soma({ shR: [110, 10], elR: 30, shL: [85, -4], elL: 10 }, andar(t, { f: .8, amp: .4 })), 1); Q.dom.capa?.vento(t, 1);
    Q.gu.root.position.set(0, 0, -9); Q.gu.pose(soma({ shR: [20, 30], elR: 90, lean: -10 }, treme(t, .5))); rosto(Q.gu, null, t, 'medo'); const f = P(Q.dom, 0, 0, 0);
    move(cm, [.9, f[1] - .1, -8.2], [.7, f[1] - .05, -8.6], [f[0], f[1] - .1, f[2]], [f[0], f[1], f[2]], k); return { bloom: .6 }; })],
  // "e o mundo que sobrar vai ter um imperador só": a coroa brilha forte, contra-plongée
  [F(24, 'e o mundo'), (a, b) => pal(a, b, (Q) => { const gl = sprite('#FFE07A', .9, 0); Q.c.add(gl); return (t, k, cm, u) => { Q.domSentado = false; Q.dom.place(0, -10.6, 0, 0); Q.dom.sombra.visible = true; fala(Q.dom, 'dg', t, 'bravo', soma(G.maosCintura, { headX: -10 }), .8); Q.dom.capa?.vento(t, 1.2);
    const cp = new THREE.Vector3(); Q.dom.coroa.getWorldPosition(cp); gl.position.copy(cp).add(new THREE.Vector3(0, .06, .05)); gl.material.opacity = ss(u, .8, .8) * (.8 + .2 * Math.sin(t * 9)); Q.gu.root.position.set(0, 0, -9);
    const f = P(Q.dom, 0, 0, 0); move(cm, [f[0] + .6, f[1] - 1.0, f[2] + 1.4], [f[0] + .4, f[1] - 1.0, f[2] + 1.1], [f[0], f[1] + .2, f[2]], [f[0], f[1] + .25, f[2]], k); return {}; }; })],

  // ===== "Atrás do trono, um quadro a óleo enorme": a câmera sobe por trás do trono até o quadro
  [F(25, 0), (a, b) => pal(a, b, (Q) => (t, k, cm) => { Q.domSentado = false; Q.dom.place(0, -10.6, 0, 0); Q.dom.pose(vivo(t, 7)); rosto(Q.dom, null, t, 'desconfiado'); Q.gu.root.position.set(0, 0, -9);
    move(cm, [0, 1.6, -12.5], [0, 5.0, -13.6], [0, 2.2, -16], [0, 5.0, -17.9], k); return {}; })],
  // "uma princesa de vestido branco, uns vinte anos": o quadro inteiro
  [F(25, 'uma princesa'), (a, b) => pal(a, b, (Q) => (t, k, cm) => { Q.domSentado = false; Q.dom.place(0, -10.6, 0, 0); move(cm, [.4, 4.9, -13.8], [.2, 4.9, -14.6], [0, 5.0, -17.9], [0, 5.0, -17.9], k); return { bloom: .3 }; })],
  // "uma pinta no queixo": close na pinta
  [F(25, 'uma pinta') - .1, (a, b) => pal(a, b, (Q) => (t, k, cm) => { Q.domSentado = false; Q.dom.place(0, -10.6, 0, 0); move(cm, [.05, 5.4, -16.6], [0, 5.4, -16.9], [0, 5.4, -17.9], [0, 5.38, -17.9], k, { ease: 'out' }); return { bloom: .3 }; })],
  // "e uma plaquinha dourada, princesa Maria Aparecida": close na plaquinha gravada
  [F(25, 'e uma plaquinha'), (a, b) => pal(a, b, (Q) => (t, k, cm) => { Q.domSentado = false; Q.dom.place(0, -10.6, 0, 0); move(cm, [-.4, 2.95, -16.6], [.4, 2.95, -16.8], [-.2, 2.95, -17.9], [.2, 2.95, -17.9], k); return { bloom: .35 }; })],
  // "fugiu do palácio em mil novecentos e setenta e quatro, levando o segundo controle": o Guilherme diante do quadro, pequeno
  [F(25, 'fugiu do palacio'), (a, b) => pal(a, b, (Q) => (t, k, cm) => { Q.domSentado = false; Q.dom.place(2.4, -12.5, 0, -PI / 2 - .5); Q.dom.pose(soma(G.bracoCruzado, vivo(t, 7, .4))); rosto(Q.dom, null, t, 'desconfiado', { look: [.4, 0] }); Q.gu.root.position.set(-.3, .6, -15.05); Q.gu.root.rotation.y = PI; Q.gu.pose(soma({ headX: -28 }, vivo(t, 1, .4))); rosto(Q.gu, null, t, 'desconfiado', { look: [0, .8] });
    move(cm, [1.2, 1.4, -10.5], [.8, 1.8, -11.5], [0, 3.2, -17], [0, 3.6, -17], k); return {}; })],
  // GUILHERME: "M A, igual o lenço" — ele ergue o lenço ao lado da plaquinha, franze a testa
  [F(26, 0), (a, b) => pal(a, b, (Q) => { const le = X.lenco(); const ul = naMaoDe(Q.c, Q.gu, le, 'L', [0, .12, .06], [0, 0, PI]); return (t, k, cm) => { Q.domSentado = false; Q.dom.place(2.4, -12.5, 0, -PI / 2 - .5); Q.dom.pose(vivo(t, 7)); Q.gu.root.position.set(-.3, .6, -15.05); Q.gu.root.rotation.y = .3;
    fala(Q.gu, 'gu', t, 'desconfiado', soma({ shL: [110, 20], elL: 40 }), .8); ul(); le.dobra?.(1, t); const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + .2, f[1] + .05, f[2] + 1.4], [f[0] + .1, f[1] + .05, f[2] + 1.1], [f[0] - .2, f[1] + .05, f[2]], [f[0] - .2, f[1] + .05, f[2]], k); return {}; }; })],

  // ===== "O imperador gritou guardas": ele aponta, os guardas correm com as espadas erguidas
  [F(27, 0), (a, b) => pal(a, b, (Q) => (t, k, cm, u) => { Q.domSentado = false; Q.dom.place(1.6, -12.5, 0, -PI / 2 - .3); fala(Q.dom, 'dg', t, 'bravo', soma(G.apontar, { shR: [100, 10], headX: -8 }), 1.4); Q.dom.capa?.vento(t, 1.2); Q.guardaCorre = true;
    Q.gd.forEach((g, i) => { const z0 = 14.6 - (i >> 1) * 9; g.root.position.set(g.root.position.x * .98, 0, z0 - (u + .4) * 4.2); g.root.rotation.y = PI; g.pose(soma(correr(t, 2.6), { shR: [160, 10], elR: 20 })); rosto(g, null, t, 'bravo'); });
    Q.gu.root.position.set(-.3, .6, -15.05); Q.gu.root.rotation.y = .2; Q.gu.pose(G.assustado); rosto(Q.gu, null, t, 'medo'); move(cm, [-3.6, 2.2, -11], [-3.2, 2.0, -9.6], [0, 1.2, -2], [0, 1.2, 0], k); return {}; })],
  // "o Guilherme apertou o nove": dedo no 9 — anel branco do sal
  [F(27, 'o guilherme apertou'), (a, b) => closeCtrl(a, b, { n: 9, tp: .7, cor: COR_PULO.sal, estado: (t) => hudEm(t), rim: '#F2C040', fundo: '#2A0810', cam: (cm, k) => move(cm, [.06, .0, .3], [.05, -.01, .22], [.03, -.02, 0], [.028, -.03, 0], k) })],
  // "e no último meio segundo": câmera lenta — ele começa a sumir num anel de luz, o imperador se joga
  [F(27, 'e no ultimo'), (a, b) => pal(a, b, (Q) => { const an = new THREE.Mesh(new THREE.TorusGeometry(.7, .05, 8, 40), new THREE.MeshBasicMaterial({ color: '#F4F8FF', transparent: true, toneMapped: false })); Q.c.add(an); return (t, k, cm, u) => { Q.domSentado = false;
    const z = lerp(-12.8, -14.2, smooth(k)); Q.dom.place(lerp(.8, .1, k), z, .6 * smooth(k) + .35 * Math.sin(k * PI), PI - .1); // pula pro estrado (topo a .55) Q.dom.pose(soma(correr(t * .25, 2.6), { shR: [120, 10], elR: 10, lean: 30 })); rosto(Q.dom, 'dg', t, 'bravo'); Q.dom.capa?.vento(t * .3, 2, .8);
    Q.gu.root.position.set(-.1, .6, -15.1); Q.gu.root.rotation.y = .1; Q.gu.pose(soma(G.assustado, { headY: 30 })); rosto(Q.gu, null, t, 'medo'); an.position.set(-.1, 1.3, -15.1); an.rotation.y = .3; an.scale.setScalar(.6 + k * .9); an.material.opacity = .4 + .5 * k;
    move(cm, [3.0, 1.2, -13.0], [2.8, 1.1, -13.6], [0, 1.3, -15.2], [0, 1.3, -15.2], k); return { exposure: 1.0 + k * .15, bloom: .5 + k * .3 }; }; })],
  // "o imperador agarrou a camiseta dele": a mão com anéis agarrando a camiseta amarela no último quadro
  [F(27, 'o imperador agarrou'), (a, b) => pal(a, b, (Q) => (t, k, cm, u) => { Q.domSentado = false; Q.gu.root.position.set(-.1, .6, -15.1); Q.gu.root.rotation.y = .1; Q.gu.pose(soma(G.assustado, { headY: 40 })); rosto(Q.gu, null, t, 'medo', { mouth: { open: 1, round: 1 } });
    const pega = ss(u, .3, 1.2); Q.dom.place(.15, lerp(-14.2, -14.3, pega), .6, PI - .1); Q.dom.pose(soma({ shR: [lerp(110, 95, pega), 10], elR: lerp(10, 40, pega), lean: lerp(30, 20, pega) }, {})); rosto(Q.dom, 'dg', t, 'bravo'); Q.dom.capa?.vento(t * .2, 1.5, .6);
    const m = PM(Q.dom, 'R'); move(cm, [m[0] + .7, m[1] + .15, m[2] + .6], [m[0] + .5, m[1] + .1, m[2] + .45], m, m, k); return { exposure: 1.1, bloom: .7 }; })],
  // "quem encosta, pula junto": os dois sugados juntos por um túnel de anéis
  [F(27, 'quem encosta'), (a, b) => palcoC(a, b, (c) => { const D = dupla(c); const an = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(2.2, .06, 8, 48), new THREE.MeshBasicMaterial({ color: ['#F4F8FF', '#FF9AB8', '#2AD8C8', '#BFE4FF'][i % 4], transparent: true, toneMapped: false })); c.add(m); an.push(m); }
    return (t, k, cm, u) => { D.gu.root.position.set(0, .6, 0); D.gu.root.rotation.set(0, t * 1.2, Math.sin(t * 2) * .3); D.gu.pose(soma(G.assustado, { shL: [140, 40], shR: [140, 40] })); rosto(D.gu, null, t, 'medo', { mouth: { open: 1, round: 1 } }); agarra(D, t); D.dom.root.position.y = .6; D.dom.root.rotation.z = D.gu.root.rotation.z;
      D.dom.pose({ shR: [95, 10], elR: 20, shL: [100, 20], elL: 15, lean: 8 }); rosto(D.dom, null, t, 'bravo'); D.dom.capa?.vento(t, 2, .9); D.ct.upd(t, hudEm(t)); D.up();
      an.forEach((m, i) => { const z = ((i * 1.5 - t * 9) % 24 + 24) % 24 - 20; m.position.set(0, 1.2, z); m.material.opacity = clamp((z + 20) / 8) * .8; m.rotation.z = t + i; });
      move(cm, [0, 1.3, 4.2], [0, 1.2, 3.6], [0, 1.2, 0], [0, 1.2, 0], k, { treme: .02, t }); return { bloom: .8, bloomT: .6 }; }; }, {}, { bg: '#0A0618' })],

  // ===== DESERTO DE SAL: os dois rolam no chão branco
  [F(27, 'deserto de sal'), (a, b) => cena(a, b, { fov: 44, bg: '#000' }, (c) => { L.sal(c); const D = dupla(c); const ds = poeiraPouso(c, [0, 0, 0], '#7A8698', 16); return (t, k, cm, u) => { const h = queda(u, 2.4, .4); D.gu.root.position.set(0, h, 0); D.gu.root.rotation.y = .4;
    D.gu.pose(h > .05 ? { shL: [150, 40], shR: [150, 40], elL: 20, elR: 20 } : soma(G.sentadoChao, vivo(t, 1, .4))); rosto(D.gu, null, t, 'medo'); D.dom.place(1.0, -.6, h > .05 ? h + .3 : 0, -.6); D.dom.pose(h > .05 ? { shR: [95, 10], elR: 40, lean: 20 } : soma(G.sentadoChao, { headX: 20 })); rosto(D.dom, null, t, 'bravo'); D.dom.coroa.rotation.z = -.35; D.dom.capa?.vento(t, .5);
    ds(u - .4); D.ct.upd(t, hudEm(t)); D.up(); move(cm, [4.5, 1.5, 6], [4.0, 1.3, 5], [.4, .6, 0], [.4, .6, 0], k, { treme: u > .4 && u < .8 ? .02 : 0, t }); return { ...SAL }; }; })],
  // "o imperador cuspindo areia": de quatro, cuspindo sal, a coroa torta
  [F(27, 'o imperador cuspindo'), (a, b) => cena(a, b, { fov: 40, bg: '#000' }, (c) => { L.sal(c); const D = dupla(c); const cu = []; for (let i = 0; i < 18; i++) { const s = sprite('#FFFFFF', .05, 0); c.add(s); cu.push(s); } return (t, k, cm) => { D.gu.root.position.set(-1.0, 0, .6); D.gu.root.rotation.y = .8; D.gu.pose(soma(G.sentadoChao, vivo(t, 1, .4))); rosto(D.gu, null, t, 'desconfiado', { look: [.8, 0] });
    D.dom.place(.4, 0, 0, -.5); D.dom.pose(soma({ bob: -.18, lean: 60, hipL: [80, 6], hipR: [80, 6], knL: 95, knR: 95, shL: [85, 10], shR: [85, 10], elL: 10, elR: 10, headX: -20 }, { headX: Math.sin(t * 12) * 8 })); rosto(D.dom, null, t, 'bravo', { mouth: { open: .8, round: .9 } }); D.dom.coroa.rotation.z = -.4;
    const bp = P(D.dom, 0, -.05, .12); cu.forEach((s, i) => { const f = (t * 2.4 + i / 18) % 1; s.position.set(bp[0] + Math.sin(i * 3) * .3 * f, bp[1] - f * .5 + .1 * Math.sin(f * PI), bp[2] + .4 * f); s.material.opacity = (1 - f) * .9; });
    D.ct.upd(t, hudEm(t)); D.up(); const f = P(D.dom, 0, 0, 0); move(cm, [f[0] + .9, f[1] + .1, f[2] + 1.2], [f[0] + .7, f[1] + .05, f[2] + .95], f, f, k); return { ...SAL }; }; })],
  // ===== NUVENS: os dois caindo entre nuvens fofas, o imperador abraçado na perna dele
  [F(27, 'cinco') - .05, (a, b) => cena(a, b, { fov: 46, bg: '#000' }, (c) => { const S = L.nuvens(c); const D = dupla(c); return (t, k, cm) => { D.gu.root.position.set(0, 1.6, 0); D.gu.root.rotation.set(.3 * Math.sin(t * 1.4), t * .8, .2); D.gu.pose(soma({ shL: [160, 50], shR: [160, 50], elL: 20, elR: 20, knL: 20, knR: 50, hipR: [40, 10] }, treme(t, .5))); rosto(D.gu, null, t, 'medo', { mouth: { open: 1, round: .8 } });
    D.gu.root.updateWorldMatrix(true, false); const p = D.gu.root.localToWorld(new THREE.Vector3(.15, -1.15, .3)); D.dom.root.position.copy(p); D.dom.root.rotation.set(.2, D.gu.root.rotation.y + .3, -.2); D.dom.pose({ shL: [110, -10], shR: [110, -10], elL: 70, elR: 70, knL: 60, knR: 20, headX: -20 }); rosto(D.dom, null, t, 'medo'); D.dom.capa?.vento(t * 2, 2.4, 1.2);
    S.upd(t, { vel: 9 }); D.ct.upd(t, hudEm(t)); D.up(); move(cm, [3.2, 2.4, 3.4], [2.6, 1.6, 2.8], [0, 1.2, 0], [0, 1.1, 0], k); return { ...NUV }; }; })],
  // ===== MAR: os dois emergindo, ele segurando a coroa pra não afundar
  [F(27, 'quatro'), (a, b) => cena(a, b, { fov: 44, bg: '#000' }, (c) => { const S = L.mar(c); const D = dupla(c); const sp = []; for (let i = 0; i < 26; i++) { const s = sprite('#FFFFFF', .12, 0); c.add(s); sp.push(s); } return (t, k, cm, u) => { const sob = ss(u, 0, .6); const y0 = S.onda(0, 0, t) - 1.0 + sob * .35;
    D.gu.root.position.set(-.5, y0, 0); D.gu.root.rotation.y = .5; D.gu.pose(soma({ shL: [120, 50], shR: [60, 30], elL: 30, elR: 60 }, { shL: [Math.sin(t * 6) * 20, 0] })); rosto(D.gu, null, t, 'medo', { mouth: { open: .7 } });
    D.dom.place(.5, .2, S.onda(.5, .2, t) - 1.05 + sob * .35, -.4); D.dom.pose({ shR: [170, 10], elR: 30, shL: [170, 10], elL: 30 }); rosto(D.dom, null, t, 'bravo', { mouth: { open: .9, round: .9 } }); D.dom.coroa.position.y = .54 + .25; D.dom.sombra.visible = false; D.gu.sombra.visible = false;
    sp.forEach((s, i) => { const f = clamp((u - i * .01) / .9); s.position.set(Math.cos(i) * (.3 + f * 1.4), .1 + Math.sin(f * PI) * 1.2, Math.sin(i) * (.3 + f * 1.4)); s.material.opacity = (1 - f) * .9; });
    S.upd(t); D.ct.upd(t, hudEm(t)); D.up(); move(cm, [0, .5, 4.4], [0, .7, 3.6], [0, .5, 0], [0, .6, 0], k); return { ...MAR }; }; })],
  // ===== NEVE: escorregando montanha abaixo, a capa virando trenó
  [F(27, 'tres', 1), (a, b) => cena(a, b, { fov: 46, bg: '#000' }, (c) => { const S = L.neve(c); const D = dupla(c); const ne = []; for (let i = 0; i < 30; i++) { const s = sprite('#FFFFFF', .2, 0); c.add(s); ne.push(s); } return (t, k, cm, u) => {
    const z = -8 + u * 7; const yv = S.y(z) * Math.cos(S.inc); const zz = z * Math.cos(S.inc); D.gu.root.position.set(0, -Math.sin(S.inc) * z + .05, zz); D.gu.root.rotation.set(S.inc, 0, 0); D.gu.pose(soma(G.sentadoChao, { shL: [80, 50], shR: [60, 10], elL: 20, elR: 70, headX: -10 })); rosto(D.gu, null, t, 'surpreso', { mouth: { open: 1, round: .8 } }); void yv;
    D.gu.root.updateWorldMatrix(true, false); const p = D.gu.root.localToWorld(new THREE.Vector3(0, 0, -.85)); D.dom.root.position.copy(p); D.dom.root.rotation.set(S.inc, 0, 0); D.dom.pose(soma(G.sentadoChao, { shR: [90, 10], elR: 40, shL: [90, 10], elL: 40 })); rosto(D.dom, null, t, 'bravo'); D.dom.capa?.vento(t * 2, 2.5, 1.4);
    ne.forEach((s, i) => { const f = (t * 2 + i / 30) % 1; s.position.set(D.gu.root.position.x + Math.sin(i * 2.1) * .5, D.gu.root.position.y + f * .6, D.gu.root.position.z - .2 - f * 1.4); s.material.opacity = (1 - f) * .8; });
    S.upd(t); D.ct.upd(t, hudEm(t)); D.up(); const g = D.gu.root.position; move(cm, [g.x + 2.6, g.y + 1.0, g.z + 3.0], [g.x + 2.4, g.y + .9, g.z + 2.6], [g.x, g.y + .4, g.z], [g.x, g.y + .4, g.z], k); return { ...NEVE }; }; })],
  // "o imperador agarrado na camiseta, puxando o controle da mão dele": cabo de guerra pelo controle na neve
  [F(27, 'o imperador agarrado'), (a, b) => cena(a, b, { fov: 42, bg: '#000' }, (c) => { const S = L.neve(c, { inc: 6 }); const D = dupla(c); return (t, k, cm, u) => { const pu = Math.sin(t * 5); D.gu.root.position.set(-.35 + pu * .03, .05, 3); D.gu.root.rotation.y = PI / 2; D.gu.pose(soma({ shR: [80, -10], elR: 10, shL: [60, 30], elL: 60, lean: -14 }, treme(t, .6))); rosto(D.gu, null, t, 'bravo');
    D.dom.place(.35 + pu * .03, 3, .05, -PI / 2); D.dom.pose(soma({ shR: [80, -10], elR: 10, shL: [80, -14], elL: 20, lean: -14 }, treme(t, .6))); rosto(D.dom, null, t, 'bravo'); D.dom.capa?.vento(t, 1);
    S.upd(t); D.ct.upd(t, hudEm(t)); D.up(); move(cm, [.6, 1.0, 5.2], [.3, 1.05, 4.4], [0, .9, 3], [0, .95, 3], k); return { ...NEVE }; }; })],
], F(28, 0));
export { pal };
