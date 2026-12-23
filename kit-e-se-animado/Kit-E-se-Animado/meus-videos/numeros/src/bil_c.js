// ATO C — a notícia e as primeiras semanas (falas 11 a 21): "com b?", a pilha de dinheiro, 255 bilionários, o ônibus, a mãe no chão, a mansão, o carro, o Tiago.
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, vivoS, andar, sentar, clamp, lerp, easeIO, easeOut, smooth, cabeca, tremor, sacud, mesaEscura, G, RICO, RICO2, CINZA, GRAO, ajoelhaLata, tela2D, rp, rim, camK, cam2, linhasVHS } from './bil_comum.js';
import { GUI, GUI_RICO, GUI_RICO_OC, GUI12, MAE, MAE_SP, PAULO, TIAGO, PORTEIRO, pessoa } from './bil_elenco.js';
import { corredor7, casaAntiga, entradaMercado, mansaoSala, corredorMansao, piscina, mansaoFachada, apartamento, garagem, plano } from './bil_lugares.js';
import { envelope, documento, caixinhaChave, celularB, garrafinha, pMapa, txt } from './bil_pecas.js';
import { onibus, pilhaDinheiro, chuvaNotas, pCarro } from './bil_extra.js';
import { montaCorredor } from './bil_a.js';
import { luzToon, cyl, toon } from './motor/toon.js';
import { sentado } from './cf.js';

/** Palco escuro com chão brilhante e dois focos (infográficos 3D). */
function palco(c, cor = '#14141C') {
  luzToon(c, { r: 10, pos: [3, 8, 6], ki: 1.1, hemi: .6, sky: '#E8E0FF', ground: '#202028' }); c.add(new THREE.AmbientLight('#FFFFFF', .35));
  const ch = new THREE.Mesh(new THREE.CircleGeometry(9, 48), new THREE.MeshToonMaterial({ color: cor })); ch.rotation.x = -Math.PI / 2; c.add(ch);
  for (const [x, cr] of [[-3, '#FFE8A0'], [3, '#A0FFD8']]) { const l = new THREE.SpotLight(cr, 12, 14, .5, .6, 1.2); l.position.set(x, 6, 3); l.target.position.set(0, 0, 0); c.add(l, l.target); }
}
/** Balde azul de pano de chão. */
function balde() { const g = new THREE.Group(); g.add(cyl(.12, .09, .2, '#2E8FD8', 0, -.12, 0, { seg: 14, out: .004 })); g.add(cyl(.11, .11, .01, '#BFE8F8', 0, -.03, 0, { seg: 14 })); const a = new THREE.Mesh(new THREE.TorusGeometry(.11, .006, 6, 16, Math.PI), toon('#9EA6B0')); g.add(a); return g; }
/** Gui no corredor depois que o advogado chegou (rosto em choque). */
const choque = (S, t, emo = 'surpreso', ex = {}) => { S.anima(T(0, 66), t); rosto(S.g, null, t, emo, { look: [.2, .6], ...ex }); };

// Cozinha da casa antiga: Gui (entra pela porta da esquerda) e a mãe com o balde.
const GKX = -2.55, GKZ = 1.75, MKX = -1.35, MKZ = 1.6;
function cozinha(c, o = {}) {
  const H = casaAntiga(c); const g = ator(c, GUI, GKX, GKZ, Math.PI / 2 - .25); const m = ator(c, MAE, MKX, MKZ, -Math.PI / 2 + .25); const b = balde(); c.add(b);
  const doc = o.doc ? documento('TESTAMENTO', { nome: 'GUILHERME', carimbo: 'HERDEIRO' }) : null; if (doc) c.add(doc);
  return { H, g, m, b, doc, segura: (t, sobe = 0) => { naMao(b, m, 'R', [0, -.06, .02], false); b.rotation.set(0, 0, 0); b.visible = !o.semBalde; } };
}

export const ATO_C = [
  // C1 — "E aí veio aquela terça": flash da cena do corredor (dessaturado, com grão).
  cena(T(11, 0), T(11, 5), { fov: 40 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(T(0, 36) + (t - T(11, 0)) * .6, t);
    cam(cm, [[0, [.3, 1.6, 4.2]], [1, [.2, 1.5, 3.6]]], [0, .9, .5], easeIO(k)); return { ...GRAO, flash: t - T(11, 0) < .12 ? .8 : 0 }; }; }),
  // C2 — "o advogado, o envelope": o envelope girando em close, chicote de câmera.
  cena(T(11, 5), T(11, 9), { fov: 30, bg: '#0A0806' }, (c) => { mesaEscura(c, '#1A1410', '#FFD8A0'); const e = envelope(); c.add(e); e.position.y = .02; e.rotation.x = -Math.PI / 2;
    return (t, k, cm) => { e.rotation.z = -.6 + easeOut(clamp(k * 2)) * .8; cam(cm, [[0, [.45, .55, .4]], [1, [.14, .26, .16]]], [0, .02, 0], easeOut(k), (1 - k) * .25); return { ...GRAO, vig: .8 }; }; }),
  // C3 — "e um número que o Guilherme precisou pedir pra repetir": três trancos de zoom no rosto dele.
  cena(T(11, 9), T(12, 0), { fov: 34 }, (c) => { const S = montaCorredor(c); const a = T(11, 9), cortes = [a, T(11, 15), T(11, 19)];
    return (t, k, cm) => { choque(S, t, 'surpreso', { mouth: { open: .4 } }); const i = cortes.filter((x) => t >= x).length - 1, u = clamp((t - cortes[i]) / .35);
      camK(cm, S.g, easeOut(u), { d: [[3.2, 2.6, 2.1][i] + .4, [3.2, 2.6, 2.1][i]], a: [[25, -20, 5][i], [25, -20, 5][i]], y: [.4, .35], ease: false, xlim: .7 }); return { sat: 1.05, flash: u < .15 ? .35 : 0 }; }; }),
  // C4 — Guilherme: "Quatro bilhões?" (olhos arregalados, boca aberta).
  cena(T(12, 0), T(12, 2), { fov: 34 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(T(0, 66), t); fala(S.g, 'g', t, 'surpreso', { look: [.2, .6] });
    camK(cm, S.g, k, { d: [2.4, 2.0], a: [-15, -8], y: [.45, .4], xlim: .7 }); return { ...RICO, sat: 1.2 }; }; }),
  // C5 — "Com b?": ele desenha um B no ar com o dedo.
  cena(T(12, 2), T(13, 0), { fov: 34 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(T(0, 66), t); const w = (t - T(12, 2)) * 9;
    fala(S.g, 'g', t, 'desconfiado', soma({ shR: [100 + Math.sin(w) * 12, 20 + Math.cos(w) * 10], elR: 40 + Math.sin(w * 2) * 15, headZ: 8 }, { look: [.2, .5] }));
    camK(cm, S.g, k, { d: [2.6, 2.4], a: [20, 28], y: [.35, .3], dyA: -.1, xlim: .7 }); return {}; }; }),
  // C6 — Dr. Paulo: "Com b, senhor" (ajeita os óculos, seco).
  cena(T(13, 0), T(14, 0), { fov: 34 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(T(0, 66), t); fala(S.p, 'p', t, 'neutro', soma(vivoS(t, 5, .3), { shR: [120, 20], elR: 130, headX: 14, shL: [8, 8], elL: 70 }));
    cam(cm, [[0, [-.05, .55, -.35]], [1, [-.02, .5, -.25]]], cabeca(S.p, .18), easeIO(k)); return { vig: .55 }; }; }),

  // C7 — "Pra você ter noção do tamanho disso": a pilha gigante de dinheiro, o Guilherme minúsculo do lado.
  cena(T(14, 0), T(14, 7), { fov: 40, bg: '#0A0A10' }, (c) => { palco(c); const P = pilhaDinheiro(c, 22, 40, 14); const g = ator(c, GUI, 2.3, .9, -.7);
    return (t, k, cm) => { g.pose(soma(vivo(t, 1, .5), { headX: -24 })); rosto(g, null, t, 'surpreso', { look: [-.4, .8] });
      cam(cm, [[0, [4.2, .6, 4.4]], [1, [3.4, 2.9, 4.6]]], [[0, [1.2, .9, 0]], [1, [.3, 1.3, 0]]], easeIO(k)); return { ...RICO, vig: .55 }; }; }),
  // C8 — "se o Guilherme gastasse um milhão de reais por dia": ele tira UM bloco e joga pra cima.
  cena(T(14, 7), T(14, 17), { fov: 36, bg: '#0A0A10' }, (c) => { palco(c); const P = pilhaDinheiro(c, 22, 40, 14); const g = ator(c, GUI, 2.15, .3, -Math.PI / 2 + .3); const b = P.bloco(); c.add(b);
    return (t, k, cm) => { const a = T(14, 7), pg = rp(t, a + .2, .5), joga = clamp((t - a - 1.1) / .9);
      g.pose(soma(vivoS(t, 1, .4), { shR: [40 + 60 * pg + joga * 60, 15], elR: 60 - joga * 50, headX: -10 * joga })); rosto(g, null, t, joga > 0 ? 'rindo' : 'feliz', { look: [-.3, .3 + joga * .4] });
      if (joga <= 0) { naMao(b, g, 'R', [0, -.06, .04], false); b.rotation.set(0, 0, 0); } else { const p0 = b.userData.p0 || (b.userData.p0 = b.position.clone()); const s = joga * .9; b.position.set(p0.x - s * .4, p0.y + 2.6 * s - 2.2 * s * s, p0.z); b.rotation.set(s * 9, s * 5, 0); }
      P.mostra(P.N - Math.floor(joga * 1)); camK(cm, g, k, { d: [3.2, 2.7], a: [30, 15], y: [.2, .3], dyA: -.2 }); return { ...RICO }; }; }),
  // C9 — "todo dia, sem parar": a pilha derretendo em acelerado, dias passando.
  cena(T(14, 17), T(14, 21), { fov: 40, bg: '#0A0A10' }, (c) => { palco(c); const P = pilhaDinheiro(c, 22, 40, 14); const g = ator(c, GUI, 2.3, .9, -.7);
    return (t, k, cm) => { P.mostra(P.N * (1 - k * .35)); g.pose(soma(vivoS(t * 4, 1, .5), { shR: [60 + 60 * Math.abs(Math.sin(t * 14)), 15], elR: 40 })); rosto(g, null, t, 'feliz');
      cam(cm, [[0, [-3.6, 2.2, 4.4]], [1, [-1.8, 2.0, 5.0]]], [0, .9, 0], k); return { ...RICO, flash: (t * 6) % 1 < .06 ? .2 : 0 }; }; }),
  // C10 — "ele ia demorar quase onze anos pra acabar com o dinheiro": contador de anos e calendário voando (desenho).
  tela2D(T(14, 21), T(14, 32), (x, w, h, t, k) => { const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * .7); g.addColorStop(0, '#1E3A2A'); g.addColorStop(1, '#06100A'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const R = (i) => ((Math.sin(i * 91.7) * 43758.5) % 1 + 1) % 1; for (let i = 0; i < 26; i++) { const f = (k * 3 + R(i)) % 1; x.save(); x.translate(w * R(i + 3), h * (1.1 - f * 1.3)); x.rotate(R(i + 7) * 6 + t); x.globalAlpha = .5; x.fillStyle = '#F4F1EA'; x.fillRect(-28, -34, 56, 68); x.fillStyle = '#C8302A'; x.fillRect(-28, -34, 56, 16); x.restore(); }
    x.globalAlpha = 1; const anos = Math.min(11, Math.floor(easeOut(clamp(k * 1.25)) * 11 + .0001)); txt(x, String(anos), w / 2, h * .44, h * .42, '#5AFF8A', 900); txt(x, anos === 1 ? 'ANO' : 'ANOS', w / 2, h * .75, h * .1, '#F4F1EA', 900);
    txt(x, 'R$ 1.000.000 POR DIA', w / 2, h * .9, h * .05, '#F2C230', 800); }, { zoom: .1, fx: { bloom: .45, bloomT: .7, vig: .6 } }),
  // C11 — "e isso sem contar o que ele ia ganhar de juros no caminho": a pilha crescendo de volta e chovendo nota.
  cena(T(14, 32), T(15, 0), { fov: 40, bg: '#0A0A10' }, (c) => { palco(c); const P = pilhaDinheiro(c, 22, 40, 14); const ch = chuvaNotas(c, 220, [7, 6], 4.5); const g = ator(c, GUI, 2.3, 1.4, -.5);
    return (t, k, cm) => { P.mostra(P.N * (.62 + .38 * easeOut(k))); ch.anima(t, 1); g.pose(soma(vivo(t, 1, .5), G.comemora, { bob: Math.abs(Math.sin(t * 6)) * .05 })); rosto(g, null, t, 'rindo', { look: [0, .6] });
      cam(cm, [[0, [1.0, 1.0, 6.0]], [1, [2.6, 2.6, 5.4]]], [[0, [.6, 1.0, 0]], [1, [.6, 1.5, 0]]], easeIO(k)); return { ...RICO2 }; }; }),

  // C12 — "E ele entrou num clube que no país inteiro tinha só...": mapa do Brasil acendendo pontinhos dourados.
  tela2D(T(15, 0), T(15, 11), (x, w, h, t, k) => { pMapa(x, w, h, easeIO(clamp(k * 1.1)), { n: 255 }); }, { zoom: .18, pan: [.3, -.2], fx: { bloom: .55, bloomT: .65, vig: .55 } }),
  // C13 — "duzentos e cinquenta e cinco pessoas": o mapa cheio, contador 255.
  tela2D(T(15, 11), T(15, 17), (x, w, h, t, k) => { pMapa(x, w, h, 1, { n: 255 }); const n = Math.round(lerp(200, 255, easeOut(clamp(k * 1.4)))); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(w * .6, h * .62, w * .36, h * .3); txt(x, String(n), w * .78, h * .74, h * .16, '#F2C230', 900); txt(x, 'PESSOAS', w * .78, h * .86, h * .055, '#F4F1EA', 800); }, { zoom: -.06, fx: { bloom: .5, bloomT: .65, vig: .5 } }),
  // C14 — "a lista de bilionários do Brasil": a lista rolando e o nome dele entrando no fim, dourado.
  tela2D(T(15, 17), T(16, 0), (x, w, h, t, k) => { x.fillStyle = '#0C0C10'; x.fillRect(0, 0, w, h); x.fillStyle = '#F2C230'; x.fillRect(0, 0, w, h * .14); txt(x, 'BILIONÁRIOS DO BRASIL', w / 2, h * .07, h * .07, '#1A1A1E', 900);
    const nomes = ['Família S.', 'Grupo M.', 'Herdeiros R.', 'Banco P.', 'Família V.', 'J. Carvalho', 'Holding A.', 'Família T.', 'Rede N.', 'M. Prado', 'Grupo O.', 'Família L.']; const off = easeIO(k) * h * .9;
    for (let i = 0; i < 13; i++) { const y = h * .22 + i * h * .1 - off; if (y < h * .16 || y > h) continue; const ult = i === 12; x.fillStyle = ult ? 'rgba(242,194,48,.25)' : 'rgba(255,255,255,.04)'; x.fillRect(w * .12, y - h * .04, w * .76, h * .08);
      txt(x, String(ult ? 255 : 243 + i), w * .17, y, h * .045, ult ? '#F2C230' : '#6A6A74', 800); txt(x, ult ? 'GUILHERME, 19 ANOS' : nomes[i], w * .24, y, h * .05, ult ? '#F2C230' : '#C8C8D0', ult ? 900 : 600, 'left'); txt(x, ult ? 'REPOSITOR' : '', w * .84, y, h * .035, '#FF6A5A', 900, 'right'); } }, { zoom: .1, fx: { bloom: .4, bloomT: .7 } }),

  // C15 — "O Guilherme saiu do mercado": a porta automática abre e ele sai, ainda de colete.
  cena(T(16, 0), T(16, 6), { fov: 40 }, (c) => { const E = entradaMercado(c); const g = ator(c, GUI, 0, -.5, 0);
    return (t, k, cm) => { const z = lerp(-.6, 2.4, k); g.place(0, z, 0, 0); g.pose(andar(t, { f: 1.3, amp: .5 })); rosto(g, null, t, 'surpreso', { look: [0, .2] }); E.porta(smooth(clamp((t - T(16, 0)) / .7)));
      cam(cm, [[0, [1.3, 1.4, 6.2]], [1, [.8, 1.35, 5.0]]], [0, 1.2, z], k); return {}; }; }),
  // C16 — "ainda de colete de repositor": o crachá balançando no peito enquanto ele anda.
  cena(T(16, 6), T(16, 10), { fov: 30 }, (c) => { const E = entradaMercado(c); const g = ator(c, GUI, 0, 2.4, 0);
    return (t, k, cm) => { const z = 2.4 + k * 1.2; g.place(0, z, 0, 0); g.pose(andar(t, { f: 1.3, amp: .5 })); rosto(g, null, t, 'neutro', { look: [0, 0] }); const h = cabeca(g, -.3);
      cam(cm, [[0, [h[0] + .35, h[1] + .05, h[2] + 1.6]], [1, [h[0] + .25, h[1] + .1, h[2] + 1.5]]], [h[0] + .06, h[1], h[2]], k); return { focus: 1.6, range: .4 }; }; }),
  // C17 — "pegou o ônibus pra casa": ônibus lotado, ele sentado na janela.
  cena(T(16, 10), T(16, 15), { fov: 42 }, (c) => { const B = onibus(c); const g = ator(c, GUI, 0, 0, Math.PI); sentar(g, .8, -1.6, Math.PI, .58);
    const P = [[-.8, -.1, 2], [-.8, 1.4, 3], [.8, 1.4, 4]].map(([x, z, i]) => { const p = ator(c, pessoa(40 + i), x, z, Math.PI); sentar(p, x, z, Math.PI, .58); return p; });
    const em = ator(c, pessoa(48), -.15, .6, Math.PI / 2);
    return (t, k, cm) => { B.anima(t); g.pose(sentado(soma(vivoS(t, 1, .3), { shR: [30, 10], elR: 60, shL: [30, 10], elL: 60 }))); rosto(g, null, t, 'neutro', { look: [.6, 0] });
      P.forEach((p, i) => { p.pose(sentado(soma(vivoS(t, i + 2, .4)))); rosto(p, null, t, 'neutro'); }); em.pose(soma(vivoS(t, 9, .5), { shR: [170, 10], elR: 10 })); rosto(em, null, t, 'neutro');
      cam(cm, [[0, [-.3, 1.55, -4.5]], [1, [-.1, 1.45, -3.9]]], [.55, 1.0, -1.4], easeIO(k), Math.sin(t * 3) * .006); return {}; }; }),
  // C18 — "porque ainda não tinha caído a ficha": close dele olhando a janela, a rua passando no reflexo.
  cena(T(16, 15), T(16, 22), { fov: 34 }, (c) => { const B = onibus(c); const g = ator(c, GUI, 0, 0, Math.PI); sentar(g, .8, -1.6, Math.PI, .58);
    return (t, k, cm) => { B.anima(t); g.pose(sentado(soma(vivoS(t, 1, .2), { shR: [30, 10], elR: 60, shL: [30, 10], elL: 60, headY: -20 }))); rosto(g, null, t, 'neutro', { look: [.8, .1] });
      camK(cm, g, k, { d: [2.1, 1.9], a: [32, 24], y: [.05, 0], xlim: .95 }); const s = Math.sin(t * 2.4) * .006; cm.position.y += s; return { focus: 2.0, range: .5, sat: .85 }; }; }),
  // C19 — "e quando entrou na cozinha": a porta abre, ele entra.
  cena(T(16, 22), T(16, 27), { fov: 40 }, (c) => { const K = cozinha(c); return (t, k, cm) => { const a = T(16, 22); K.H.abrePorta(rp(t, a, .5)); const kw = clamp((t - a - .3) / 1.4); K.g.place(lerp(-3.6, GKX, easeOut(kw)), lerp(1.3, GKZ, easeOut(kw)), 0, Math.PI / 2 - .25);
    K.g.pose(kw < 1 ? andar(t, { f: 1.5 }) : vivo(t, 1, .5)); rosto(K.g, null, t, 'surpreso', { look: [.4, 0] }); K.m.pose(soma(vivoS(t, 3, .4), { lean: 22, shL: [60, 10], elL: 20, shR: [20, 10], elR: 10 })); rosto(K.m, null, t, 'neutro', { look: [0, -.5] }); K.segura(t);
    cam(cm, [[0, [.6, 1.6, 4.0]], [1, [.4, 1.5, 3.6]]], [[0, [-2.8, 1.1, 1.2]], [1, [-2.2, 1.0, 1.1]]], easeIO(k)); return {}; }; }),
  // C20 — "a mãe tava com o balde de pano na mão": ela torcendo o pano, de costas pra ele.
  cena(T(16, 27), T(17, 0), { fov: 34 }, (c) => { const K = cozinha(c); return (t, k, cm) => { K.m.pose(soma(vivoS(t, 3, .4), { lean: 14, shL: [70 + Math.sin(t * 7) * 10, 10], elL: 60, shR: [30, 10], elR: 20 })); rosto(K.m, null, t, 'preocupado', { look: [0, -.4] }); K.segura(t);
    K.g.pose(vivo(t, 1, .5)); rosto(K.g, null, t, 'neutro', { look: [.4, 0] }); cam(cm, [[0, [.2, 1.55, 3.9]], [1, [-.4, 1.5, 3.6]]], [MKX, 1.0, MKZ], easeIO(k)); return {}; }; }),
  // C21 — Guilherme: "Mãe, senta".
  cena(T(17, 0), T(18, 0), { fov: 34 }, (c) => { const K = cozinha(c); return (t, k, cm) => { fala(K.g, 'g', t, 'preocupado', { shR: [50, 20], elR: 40, shL: [50, 20], elL: 40, look: [.3, 0] }); K.m.pose(soma(vivoS(t, 3, .4), { shR: [30, 10], elR: 20 })); rosto(K.m, null, t, 'desconfiado', { look: [-.3, 0] }); K.segura(t);
    camK(cm, K.g, k, { d: [2.3, 2.0], a: [-50, -40] }); return {}; }; }),
  // C22 — mãe: "Você foi demitido?" (põe o balde no chão, preocupada).
  cena(T(18, 0), T(19, 0), { fov: 34 }, (c) => { const K = cozinha(c); return (t, k, cm) => { fala(K.m, 'm', t, 'preocupado', soma(vivoS(t, 3, .4), { shL: [40, 20], elL: 100 })); K.segura(t); K.g.pose(vivo(t, 1, .5)); rosto(K.g, null, t, 'neutro');
    camK(cm, K.m, k, { d: [2.3, 2.0], a: [50, 40] }); return {}; }; }),
  // C23 — Guilherme: "Mãe, eu sou..."
  cena(T(19, 0), T(19, 3), { fov: 34 }, (c) => { const K = cozinha(c); return (t, k, cm) => { fala(K.g, 'g', t, 'neutro', { shR: [40, 20], elR: 60, look: [.3, 0] }); K.m.pose(vivoS(t, 3, .4)); rosto(K.m, null, t, 'preocupado'); K.segura(t);
    camK(cm, K.g, k, { d: [2.6, 1.9], a: [-42, -36] }); return { vig: .55 }; }; }),
  // C24 — "...bilionário": estouro dourado, os dois no quadro.
  cena(T(19, 3), T(20, 0), { fov: 36 }, (c) => { const K = cozinha(c); const ch = chuvaNotas(c, 90, [3, 2], 2.6, { seed: 3 }); ch.im.position.set(-1.95, 0, 1.67);
    return (t, k, cm) => { const a = T(19, 3); fala(K.g, 'g', t, 'feliz', { shR: [60, 20], elR: 40, shL: [60, 20], elL: 40 }); K.m.pose(soma(vivoS(t, 3, .4), G.assustado)); rosto(K.m, null, t, 'surpreso', { mouth: { open: .7 } }); K.segura(t); ch.anima(t - a, t > a + .3);
      cam(cm, [[0, [-1.95, 1.5, 4.5]], [1, [-1.95, 1.45, 4.1]]], [-1.95, 1.15, 1.67], easeIO(k)); return { ...RICO, flash: tremor(t, a + .25, .5) }; }; }),

  // C25 — "A Dona Cláudia riu": ela gargalha, mão na barriga.
  cena(T(20, 0), T(20, 4), { fov: 34 }, (c) => { const K = cozinha(c); return (t, k, cm) => { K.m.pose(soma(vivoS(t, 3, .4), { lean: 10 + Math.sin(t * 14) * 4, shL: [30, 10], elL: 100, shR: [30, 10], elR: 100 })); rosto(K.m, null, t, 'rindo', { mouth: { open: .6 + Math.sin(t * 14) * .2 } }); K.segura(t);
    K.g.pose(vivo(t, 1, .5)); rosto(K.g, null, t, 'neutro'); camK(cm, K.m, k, { d: [2.3, 2.1], a: [48, 40] }); return { sat: 1.1 }; }; }),
  // C26 — "depois parou de rir": corta seco, close, cara séria.
  cena(T(20, 4), T(20, 8), { fov: 30 }, (c) => { const K = cozinha(c); return (t, k, cm) => { K.m.pose(vivoS(t, 3, .2)); rosto(K.m, null, t, 'desconfiado', { look: [-.4, 0] }); K.segura(t); K.g.pose(vivo(t, 1, .5)); rosto(K.g, null, t, 'neutro');
    camK(cm, K.m, k, { d: [2.0, 1.85], a: [42, 36] }); return { vig: .55 }; }; }),
  // C27 — "depois leu o documento": por cima do ombro dela, o TESTAMENTO com o nome dele.
  cena(T(20, 8), T(20, 12), { fov: 30 }, (c) => { const K = cozinha(c, { doc: true, semBalde: true }); return (t, k, cm) => { K.m.pose(soma(vivoS(t, 3, .2), { shR: [62, 6], elR: 72, shL: [62, 6], elL: 72, headX: 16 })); rosto(K.m, null, t, 'surpreso', { look: [0, -.6] }); K.segura(t);
    const n = cabeca(K.m, 0), ry = K.m.root.rotation.y; K.doc.position.set(n[0] + Math.sin(ry) * .34, n[1] - .25, n[2] + Math.cos(ry) * .34); K.doc.rotation.set(-.5, ry + Math.PI, 0); K.doc.rotateY(Math.PI);
    const d = K.doc.position; camK(cm, K.m, k, { d: [1.7, 1.45], a: [55, 45], y: [-.05, -.1], alvo: [d.x, d.y + .05, d.z] }); return { focus: 1.4, range: .4 }; }; }),
  // C28 — "depois sentou no chão da cozinha": ela escorrega pro chão, câmera de cima.
  cena(T(20, 12), T(20, 18), { fov: 38 }, (c) => { const K = cozinha(c, { semBalde: true }); const r0 = K.m.root.rotation.y; return (t, k, cm) => { const s = smooth(clamp((t - T(20, 12)) / 1.2)); K.m.pose(soma({ bob: -.48 * s, lean: -10 * s, hipL: [80 * s, 18 * s], hipR: [80 * s, 18 * s], knL: 30 * s, knR: 30 * s, shL: [-30 * s, 20], shR: [-30 * s, 20], elL: 10, elR: 10 }, vivoS(t, 3, .15)));
    rosto(K.m, null, t, 'surpreso', { look: [0, .2] }); K.segura(t); K.g.pose(soma(vivo(t, 1, .5), { lean: 10 * s, headX: 14 * s })); rosto(K.g, null, t, 'preocupado', { look: [.3, -.4] });
    K.m.root.rotation.y = lerp(r0, -.55, s * .9); cam(cm, [[0, [-1.7, 2.3, 2.5]], [1, [-1.8, 2.45, 2.35]]], [-1.45, .45, 1.45], easeIO(k)); return {}; }; }),
  // C29 — "e ficou meia hora sem falar nada": acelerado — a luz muda, o Guilherme anda de um lado pro outro, ela parada.
  cena(T(20, 18), T(21, 0), { fov: 40 }, (c) => { const K = cozinha(c, { semBalde: true }); return (t, k, cm) => { K.m.pose(soma(G.sentadoChao, vivoS(t, 3, .05))); rosto(K.m, null, t, 'neutro', { look: [0, 0], blink: false }); K.segura(t);
    const f = Math.floor((t - T(20, 18)) * 3.2), sp = [[-2.6, 1.9, 1.2], [-.4, 2.0, -1.8], [-2.9, 1.4, .7], [-.6, 1.6, -2.3]][f % 4]; K.g.place(sp[0], sp[1], 0, sp[2]); K.g.pose(soma(vivo(t, 1, .5), f % 2 ? G.maosCabeca : G.bracoCruzado)); rosto(K.g, null, t, 'preocupado');
    cam(cm, [[0, [-1.2, 2.5, 3.9]], [1, [-1.2, 2.5, 3.9]]], [-1.4, .6, 1.0], k, 0, 0); return { exposure: 1 - .25 * k, tint: k > .5 ? '#FFD8B0' : '#FFFFFF', sat: .9 }; }; }),

  // C30 — "E aí começou a parte que todo mundo imagina": chuva de dinheiro no corredor 7, câmera girando, ele de braços abertos.
  cena(T(21, 0), T(21, 9), { fov: 40 }, (c) => { const C = corredor7(c); const g = ator(c, GUI, 0, .6, 0); const ch = chuvaNotas(c, 160, [2.2, 4], 3.3); ch.im.position.set(0, 0, .6);
    return (t, k, cm) => { ch.anima(t, 1); g.pose(soma(vivo(t, 1, .5), { shL: [100, 60], shR: [100, 60], elL: 10, elR: 10, headX: -16 })); rosto(g, null, t, 'rindo', { look: [0, .7] });
      const a = -.6 + k * 1.3; cam(cm, [[0, [Math.sin(a) * .7, 1.0, .6 + Math.cos(a) * 3.2]], [1, [Math.sin(a) * .7, 1.0, .6 + Math.cos(a) * 3.2]]], [0, 1.4, .6], k, 0, .3); return { ...RICO, bloom: .35 }; }; }),
  // C31 — "primeira semana, casa nova pra mãe": fachada da mansão, grua subindo, os dois no portão.
  cena(T(21, 9), T(21, 15), { fov: 42 }, (c) => { const F = mansaoFachada(c); const g = ator(c, GUI_RICO_OC, .5, 2.8, Math.PI); const m = ator(c, MAE, -.5, 2.8, Math.PI);
    return (t, k, cm) => { F.portao.position.x = -smooth(clamp((t - T(21, 9)) / 1.5)) * 4.6; g.pose(vivo(t, 1, .5)); m.pose(soma(vivo(t, 3, .5), { shL: [40, 10], elL: 110 })); rosto(g, null, t, 'feliz'); rosto(m, null, t, 'surpreso');
      cam(cm, [[0, [1.5, 1.2, 9.0]], [1, [.8, 4.2, 8.4]]], [[0, [0, 1.4, 1]], [1, [0, 3.4, -3]]], easeIO(k)); return { ...RICO }; }; }),
  // C32 — "com piscina": a mãe de óculos na espreguiçadeira, piscina azul brilhando.
  cena(T(21, 15), T(21, 17), { fov: 40 }, (c) => { const P = piscina(c); const m = ator(c, MAE_SP, -1.8, 2.6, Math.PI); sentar(m, -1.8, 2.45, Math.PI, .4);
    return (t, k, cm) => { P.anima(t); m.pose(sentado(soma(vivoS(t, 3, .3), { lean: -12, shL: [150, 30], elL: 120, shR: [150, 30], elR: 120 }))); rosto(m, null, t, 'feliz', { look: [0, .2] });
      cam(cm, [[0, [-3.4, .5, .2]], [1, [-2.9, .7, .6]]], [-1.8, .8, 2.4], easeIO(k)); return { ...RICO }; }; }),
  // C33 — "cinco quartos": o corredor de portas abrindo uma atrás da outra.
  cena(T(21, 17), T(21, 20), { fov: 44 }, (c) => { const M = corredorMansao(c); return (t, k, cm) => { M.portas.forEach((p, i) => p.abre(smooth(clamp(k * 7 - Math.floor(i / 2) * 1.2)))); cam(cm, [[0, [0, 1.6, 3.2]], [1, [0, 1.5, -.6]]], [0, 1.4, -10], easeIO(k)); return { ...RICO }; }; }),
  // C34 — "e nenhuma goteira": a mãe olha pro teto alto da sala, o lustre brilhando — nem uma gota.
  cena(T(21, 20), T(21, 22), { fov: 40 }, (c) => { const S = mansaoSala(c); const m = ator(c, MAE, 1.2, .8, -.4);
    return (t, k, cm) => { m.pose(soma(vivo(t, 3, .5), { headX: -30, shL: [40, 10], elL: 110 })); rosto(m, null, t, 'feliz', { look: [0, 1], lagrima: k > .4 }); S.lustre.rotation.y = t * .1;
      cam(cm, [[0, [2.0, .5, 3.2]], [1, [1.9, .6, 2.8]]], [[0, [1.0, 1.8, .2]], [1, [.6, 3.6, 0]]], easeIO(k)); return { ...RICO, bloom: .55 }; }; }),
  // C35 — "segunda semana, o carro": a garagem acende, o carro dos sonhos.
  cena(T(21, 22), T(21, 30), { fov: 40 }, (c) => { const Gr = garagem(c); const g = ator(c, GUI_RICO_OC, 1.35, 1.25, -2.4);
    return (t, k, cm) => { g.pose(soma(vivo(t, 1, .5), { shR: [50, 10], elR: 20 })); rosto(g, null, t, 'rindo', { look: [-.6, -.2] }); const on = rp(t, T(21, 22) + .2, .3);
      cam(cm, [[0, [-1.2, .7, 3.8]], [1, [-2.2, 1.5, 3.6]]], [[0, [.2, .7, -.2]], [1, [.5, .9, 0]]], easeIO(k)); return { ...RICO, exposure: .4 + .6 * on, flash: on > .05 && on < .4 ? .4 : 0 }; }; }),
  // C36 — "que ele tinha de papel de parede no celular": a tela do celular velho com o mesmo carro.
  cena(T(21, 30), T(21, 35), { fov: 30, bg: '#0A0A10' }, (c) => { mesaEscura(c, '#18141E', '#E8E0FF'); const p = celularB(); c.add(p); p.rotation.x = -Math.PI / 2 + .1; p.position.y = .012; p.scale.setScalar(1.6);
    return (t, k, cm) => { p.tela.paint('c', (x, w, h) => { pCarro(x, w, h, { hora: '07:12' }); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * .1, h * .3); x.lineTo(w * .9, h * .45); x.moveTo(w * .3, h * .1); x.lineTo(w * .7, h * .9); x.stroke(); });
      cam(cm, [[0, [.1, .55, .3]], [1, [.02, .32, .08]]], [0, .01, 0], easeIO(k), .15 - k * .15); return { bloom: .4, bloomT: .7, vig: .7 }; }; }),
  // C37 — "desde os doze anos": o Guilherme menino, na casa da goteira, olhando o celular rachado (memória com grão).
  cena(T(21, 35), T(21, 39), { fov: 36 }, (c) => { const H = casaAntiga(c); const g = ator(c, GUI12, .9, 1.4, Math.PI); sentar(g, 1.0, 1.15, Math.PI, .5); const p = celularB(); c.add(p);
    return (t, k, cm) => { H.goteira(t); g.pose(sentado(soma(vivoS(t, 1, .3), G.celular, { headX: 18 }))); rosto(g, null, t, 'feliz', { look: [0, -.7] }); naMao(p, g, 'R', [0, -.06, .03]); p.tela.paint('c', (x, w, h) => pCarro(x, w, h, { hora: false }));
      const h = cabeca(g, .1); cam(cm, [[0, [h[0] - .6, h[1] + .5, h[2] - 1.6]], [1, [h[0] - .4, h[1] + .4, h[2] - 1.3]]], [h[0], h[1] - .25, h[2]], easeIO(k)); return { ...GRAO }; }; }),
  // C38 — "terceira semana, o Tiago": o colega na seção de bebidas, repondo garrafinhas.
  cena(T(21, 39), T(21, 43), { fov: 38 }, (c) => { const C = corredor7(c); const ti = ator(c, TIAGO, -.42, .15, -Math.PI / 2); const gf = garrafinha(); c.add(gf);
    return (t, k, cm) => { ti.pose(soma(ajoelhaLata(t), { headX: 8 })); rosto(ti, null, t, 'neutro', { look: [-.4, -.2] }); naMao(gf, ti, 'R', [0, -.1, .04], false); gf.rotation.set(0, 0, 0);
      cam(cm, [[0, [.45, 1.3, 2.8]], [1, [.3, 1.2, 2.2]]], [-.45, .8, .1], easeIO(k)); return {}; }; }),
  // C39 — "que repunha a seção de bebidas": close do Tiago, suado, cansado.
  cena(T(21, 43), T(21, 49), { fov: 34 }, (c) => { const C = corredor7(c); const ti = ator(c, TIAGO, -.42, .15, -Math.PI / 2 + .9); const gf = garrafinha(); c.add(gf);
    return (t, k, cm) => { ti.pose(soma(ajoelhaLata(t, .5), { headX: 4 })); rosto(ti, null, t, 'triste', { look: [.3, 0] }); naMao(gf, ti, 'R', [0, -.1, .04], false); gf.rotation.set(0, 0, 0);
      camK(cm, ti, k, { d: [2.2, 1.95], a: [10, 0], y: [.2, .15], xlim: .7 }); return { sat: .9 }; }; }),
  // C40 — "ganhou um apartamento de presente": a caixinha vermelha abre e a chave sobe girando, brilhando.
  cena(T(21, 49), T(21, 54), { fov: 30, bg: '#0A0806' }, (c) => { mesaEscura(c, '#1E1612', '#FFE0B0'); const b = caixinhaChave(); c.add(b); b.scale.setScalar(1.6);
    return (t, k, cm) => { const o = smooth(clamp(k * 2)); b.tampa.rotation.x = -o * 1.9; b.chave.scale.setScalar(2.6); b.chave.position.y = .065 + easeOut(clamp(k * 2 - .5)) * .1; b.chave.rotation.y = t * 2;
      cam(cm, [[0, [.45, .5, .75]], [1, [.3, .42, .55]]], [0, .18, 0], easeIO(k)); return { ...RICO, vig: .75, bloom: .5 }; }; }),
  // C41 — "e chorou abraçado no porteiro": abraço apertado, lágrima, o porteiro sem graça.
  cena(T(21, 54), T(22, 0), { fov: 36 }, (c) => { const A = apartamento(c); const ti = ator(c, TIAGO, -.2, .5, Math.PI / 2); const po = ator(c, PORTEIRO, .22, .5, -Math.PI / 2);
    return (t, k, cm) => { ti.pose(soma(G.abraco, { bob: Math.sin(t * 9) * .01 })); rosto(ti, null, t, 'triste', { lagrima: true, mouth: { open: .3 } }); po.pose(soma(G.abraco, { headZ: 8 })); rosto(po, null, t, 'surpreso', { look: [.3, 0] });
      cam(cm, [[0, [.9, 1.45, 2.6]], [1, [.6, 1.4, 2.2]]], [0, 1.15, .45], easeIO(k)); return { sat: 1.1 }; }; }),
];
