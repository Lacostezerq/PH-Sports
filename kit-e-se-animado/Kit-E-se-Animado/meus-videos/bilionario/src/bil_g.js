// ATO G — a carta (falas 57 a 63): um ano depois, a gaveta, a cera quebrando, as memórias do Armando, os 42 mercados, o teste, APROVADO, o verso tremido.
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, vivoS, andar, sentar, clamp, lerp, easeIO, easeOut, smooth, mesaEscura, G, RICO, GRAO, tela2D, camK } from './bil_comum.js';
import { GUI, GUI_MOLETOM, MANE, MAE, TIAGO_CASA, ARMANDO98, ARMANDO_JOVEM, ESPOSA, RICARDO_CRI, CAIXA, REPOSITORA, pessoa } from './bil_elenco.js';
import { corredor7, entradaMercado, casaAntiga, escritorioAdv, mansaoFachada, caixaSala, banana } from './bil_lugares.js';
import { envelope, carta, relogioOuro, gaveta, paoQueijo, malaV, bola, retrato, velho, pCapa, txt } from './bil_pecas.js';
import { pCarro, pCel } from './bil_extra.js';
import { rb, bx, cyl, sph, luzToon } from './motor/toon.js';
import { sentado } from './cf.js';
import * as M from '../../../mundo/cidade/moveis.js';

const GR = { ...GRAO, old: .8 };
// ---------- cozinha da casa antiga: Guilherme na ponta (x=-.92), a mãe de um lado, o Tiago do outro, a carta na mão
const CG = [-.92, .5], CM = [-1.7, -.12], CT = [-1.7, 1.12];
function cozinha(c, o = {}) {
  const H = casaAntiga(c); const g = ator(c, GUI_MOLETOM, CG[0], CG[1], -Math.PI / 2); sentar(g, CG[0], CG[1], -Math.PI / 2, .5);
  const m = ator(c, MAE, CM[0], CM[1], 0); sentar(m, CM[0], CM[1], 0, .5); const ti = ator(c, TIAGO_CASA, CT[0], CT[1], Math.PI); sentar(ti, CT[0], CT[1], Math.PI, .5);
  const ca = carta(); c.add(ca); ca.position.set(-1.2, .98, .5); ca.rotation.set(0, Math.PI / 2, 0); ca.rotateX(-.55); if (o.verso) ca.set(1, true);
  const pq = paoQueijo(); c.add(pq); pq.scale.setScalar(1.3);
  const lendo = { shR: [62, -18], elR: 75, shL: [62, -18], elL: 75, headX: 16 };
  const anima = (t, f = {}) => { H.goteira(t); g.pose(sentado(soma(vivoS(t, 1, .2), lendo, f.gui || {}))); if (!f.semRostoG) rosto(g, null, t, f.emoG || 'neutro', f.extraG || { look: [0, -.5] });
    m.pose(sentado(soma(vivoS(t, 3, .2), { shL: [30, 10], elL: 60 }, f.mae || {}))); rosto(m, null, t, f.emoM || 'feliz', f.extraM || { look: [.5, 0] });
    ti.pose(sentado(soma(vivoS(t, 6, .2), { shL: [55, 10], elL: 100 }, f.tiago || {}))); rosto(ti, null, t, f.emoT || 'feliz', f.extraT || { look: [-.5, 0] }); naMao(pq, ti, 'L', [0, -.05, .04]); };
  return { H, g, m, ti, ca, pq, anima };
}
/** Letra de caneta tinteiro escrevendo, linha por linha (2D). L = [[texto, t0, t1], ...]. */
function escreve(x, w, h, t, L, o = {}) {
  x.fillStyle = '#EFE2C0'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,90,40,.12)'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(w * .08, h * (.2 + i * .09)); x.lineTo(w * .92, h * (.2 + i * .09)); x.stroke(); }
  x.font = `700 ${h * (o.tam || .085)}px Caveat`; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillStyle = '#23285A';
  L.forEach(([s, a, b], i) => { const e = clamp((t - a) / Math.max(.2, b - a)); if (e <= 0) return; const n = Math.ceil(s.length * e); const y = h * ((o.y0 || .26) + i * (o.dy || .13));
    if (o.treme) { let px = w * .1; for (let j = 0; j < n; j++) { const ch = s[j]; x.save(); x.translate(px, y + Math.sin(j * 2.7) * h * .006); x.rotate(Math.sin(j * 1.9) * .06); x.fillText(ch, 0, 0); x.restore(); px += x.measureText(ch).width; } }
    else x.fillText(s.slice(0, n), w * .1, y); });
  velho(x, w, h, 6, .12);
}
/** Carimbo grande descendo devagar. */
function carimbo2D(x, w, h, s, cor, e, ang = -.12) { if (e <= 0) return; x.save(); x.translate(w / 2, h / 2); x.rotate(ang); const sc = 1.8 - .8 * easeOut(e); x.scale(sc, sc); x.globalAlpha = clamp(e * 2);
  x.strokeStyle = cor; x.lineWidth = 12; x.strokeRect(-w * .26, -h * .1, w * .52, h * .2); txt(x, s, 0, h * .01, h * .12, cor, 900); x.restore(); }

export const ATO_G = [
  // G1 — "E aí chegou o último dia": CARD DE TEMPO, o mesmo relógio vermelho do começo — 1 ANO DEPOIS · TER 10:15.
  tela2D(T(57, 0), T(57, 6), (x, w, h, t, k) => { x.fillStyle = '#0A0606'; x.fillRect(0, 0, w, h); x.fillStyle = '#140A0A'; x.fillRect(w * .2, h * .32, w * .6, h * .36); x.strokeStyle = '#2A1A1A'; x.lineWidth = 8; x.strokeRect(w * .2, h * .32, w * .6, h * .36);
    x.save(); x.shadowColor = '#FF3A2A'; x.shadowBlur = 30; x.font = `700 ${h * .2}px 'IBM Plex Mono'`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#FF3A2A'; x.fillText((t * 2) % 1 < .55 ? 'TER 10:15' : 'TER 10 15', w / 2, h * .51); x.restore();
    const e = easeOut(clamp((k - .3) * 2.5)); x.globalAlpha = e; txt(x, '1 ANO DEPOIS', w / 2, h * .2, h * .08, '#F4E8D8', 900); x.globalAlpha = 1; }, { zoom: .1, fx: { bloom: .45, bloomT: .55, vig: .7 } }),
  // G2 — "exatamente um ano depois daquela terça-feira no corredor sete": o relógio do corredor e a câmera descendo pro corredor vazio.
  cena(T(57, 6), T(58, 0), { fov: 38 }, (c) => { const C = corredor7(c); C.relogio.set('TER 10:15'); const b = banana(0, 1.3); b.position.set(-.55, 1.02, -2.5); b.rotation.y = .3; c.add(b);
    return (t, k, cm) => { cam(cm, [[0, [0, 2.3, -5.2]], [1, [.15, 1.5, 1.5]]], [[0, [0, 2.35, -6.93]], [1, [-.2, 1.0, -2.5]]], easeIO(k)); return { sat: .85, vig: .55 }; }; }),

  // G3 — "O Guilherme tirou o envelope do fundo da gaveta, debaixo do relógio caro": a gaveta abre, o relógio de ouro é jogado de lado, o envelope sobe.
  cena(T(58, 0), T(58, 13), { fov: 32, bg: '#0A0806' }, (c) => { mesaEscura(c, '#1A1410', '#FFD8A0'); const gv = gaveta(); c.add(gv); const e = envelope(); gv.fundo.add(e); e.rotation.x = -Math.PI / 2; e.position.set(.05, .322, .02); const r = relogioOuro(1.6); c.add(r);
    return (t, k, cm) => { gv.abre(smooth(clamp(k * 3.5))); const jg = smooth(clamp((k - .3) / .2)); r.position.set(.04 + jg * .55, .35 + Math.sin(jg * Math.PI) * .25 + (gv.fundo.position.z ? 0 : 0), .05 + gv.fundo.position.z - jg * .1); r.rotation.set(jg * 1.4, t * .2, jg * 2.2);
      const sobe = smooth(clamp((k - .55) / .4)); e.position.set(.05, .322 + sobe * .5, .02 + sobe * .15); e.rotation.x = -Math.PI / 2 + sobe * 1.0;
      cam(cm, [[0, [.15, 1.15, 1.15]], [1, [.05, .95, .95]]], [[0, [0, .35, .2]], [1, [.05, .62, .3]]], easeIO(k)); return { vig: .75, bloom: .2 }; }; }),
  // G4 — "sentou na cozinha da casa de dois cômodos": a mesa da cozinha, a goteira ao fundo.
  cena(T(58, 13), T(58, 21), { fov: 40 }, (c) => { const K = cozinha(c); K.ca.visible = false; return (t, k, cm) => { K.anima(t, { gui: { shR: [40, -10], elR: 70, shL: [40, -10], elL: 70, headX: 4 }, extraG: { look: [0, 0] } });
    cam(cm, [[0, [-3.05, 1.75, .9]], [1, [-2.9, 1.55, .7]]], [[0, [-1.2, .9, .3]], [1, [-1.3, .95, .45]]], easeIO(k)); return { sat: .9, tint: '#FFF2E0' }; }; }),
  // G5 — "com a mãe de um lado": a mãe sorrindo.
  cena(T(58, 21), T(58, 27), { fov: 34 }, (c) => { const K = cozinha(c); K.ca.visible = false; return (t, k, cm) => { K.anima(t, { gui: { shR: [40, -10], elR: 70, shL: [40, -10], elL: 70 } }); camK(cm, K.m, k, { d: [1.65, 1.5], a: [-40, -34], y: [.05, .05] }); return { sat: .95, tint: '#FFF0DC' }; }; }),
  // G5b — "e o Tiago do outro": o Tiago mastigando o pão de queijo.
  cena(T(58, 27), T(58, 32), { fov: 34 }, (c) => { const K = cozinha(c); K.ca.visible = false; return (t, k, cm) => { const mord = Math.max(0, Math.sin(t * 2.4)); K.anima(t, { tiago: { shL: [55 + mord * 30, 10], elL: 100 + mord * 30 }, gui: { shR: [40, -10], elR: 70, shL: [40, -10], elL: 70 }, extraT: { look: [-.3, 0], mouth: { open: mord * .25 } } });
    cam(cm, [[0, [-1.05, 1.5, .05]], [1, [-1.12, 1.45, .12]]], [[0, [-1.75, 1.0, .95]], [1, [-1.75, 1.02, .95]]], easeIO(k)); return { sat: .95, tint: '#FFF0DC' }; }; }),
  // G6 — "quebrou a cera vermelha": câmera lenta, a cera rachando, pedacinhos voando.
  cena(T(58, 32), T(58, 36), { fov: 26, bg: '#0A0806' }, (c) => { mesaEscura(c, '#1A1410', '#FFD8A0'); const e = envelope(); c.add(e); e.position.y = .02; e.rotation.x = -Math.PI / 2;
    return (t, k, cm) => { e.quebra(easeOut(clamp((k - .3) / .7))); cam(cm, [[0, [-.12, .2, .17]], [1, [-.09, .16, .13]]], [0, .025, 0], easeIO(k)); return { focus: .2, range: .1, vig: .85, flash: k > .3 && k < .34 ? .2 : 0 }; }; }),
  // G7 — "e leu em voz alta": a carta desdobrando, papel amarelado e letra de caneta tinteiro.
  cena(T(58, 36), T(59, 0), { fov: 30, bg: '#0A0806' }, (c) => { mesaEscura(c, '#1A1410', '#FFD8A0'); const ca = carta(); c.add(ca); ca.rotation.x = -Math.PI / 2; ca.position.y = .004;
    return (t, k, cm) => { const u = easeOut(clamp(k * 1.6)); ca.scale.set(1, Math.max(.02, u), 1); ca.position.z = (1 - u) * -.07; cam(cm, [[0, [.05, .42, .3]], [1, [.02, .36, .2]]], [0, 0, 0], easeIO(k)); return { vig: .7, focus: .4, range: .3 }; }; }),

  // G8 — Seu Mané (carta): "Guilherme, se você tá lendo isso, é porque já sabe..." — a letra aparece no papel acompanhando a voz.
  tela2D(T(59, 0), T(59, 11), (x, w, h, t) => escreve(x, w, h, t, [['Guilherme,', T(59, 0) - .1, T(59, 1)], ['se você tá lendo isso,', T(59, 1), T(59, 6)], ['é porque já sabe', T(59, 6), T(59, 10)], ['que o Seu Mané era eu.', T(59, 10), T(59, 16)]]), { zoom: .1, fps: 20, fx: { vig: .55, tint: '#FFF4E0' } }),
  // G9 — "que o Seu Mané era eu": o rosto do Seu Mané se dissolvendo no rosto do Armando.
  tela2D(T(59, 11), T(59, 16), (x, w, h, t, k) => { x.fillStyle = '#E8DCC0'; x.fillRect(0, 0, w, h); const u = smooth(clamp((k - .2) / .55)); x.globalAlpha = 1 - u; retrato(x, w / 2, h * .5, h / 330, { tipo: 'mane', sorri: true }); x.globalAlpha = u; retrato(x, w / 2, h * .5, h / 330, { tipo: 'armando98' }); x.globalAlpha = 1; velho(x, w, h, 3, .35); },
    { zoom: .12, fx: { ...GR, vig: .65 } }),
  // G10 — "eu passei sessenta anos construindo uma empresa": o Armando jovem na porta do primeiro mercado (grão de filme).
  cena(T(59, 16), T(59, 23), { fov: 40 }, (c) => { const E = entradaMercado(c); const a = ator(c, ARMANDO_JOVEM, 0, 1.4, 0);
    return (t, k, cm) => { E.porta(smooth(clamp(k * 2))); a.pose(soma(vivo(t, 2, .4), G.bracosAbertos)); rosto(a, null, t, 'rindo'); cam(cm, [[0, [.6, 1.4, 4.4]], [1, [.2, 1.6, 6.4]]], [[0, [0, 1.3, 1.2]], [1, [0, 2.2, .5]]], easeIO(k)); return { ...GR }; }; }),
  // G11 — "ganhei mais dinheiro do que conseguia contar": os mercados se multiplicando pelo mapa, o logo VITÓRIA crescendo.
  tela2D(T(59, 23), T(59, 30), (x, w, h, t, k) => { x.fillStyle = '#1A140E'; x.fillRect(0, 0, w, h); const n = Math.floor(lerp(1, 255, easeIO(k) ** 1.4)); const cols = 24;
    for (let i = 0; i < n; i++) { const cx = (i % cols + .5) * w / cols, cy = h * .3 + Math.floor(i / cols) * h * .065; const s = w / cols * .32; x.fillStyle = '#2E8B57'; x.fillRect(cx - s, cy - s * .6, s * 2, s * 1.3); x.fillStyle = '#F2C230'; x.beginPath(); x.moveTo(cx - s * 1.2, cy - s * .6); x.lineTo(cx, cy - s * 1.3); x.lineTo(cx + s * 1.2, cy - s * .6); x.fill(); }
    const sc = lerp(.5, 1.3, easeOut(k)); x.save(); x.translate(w / 2, h * .14); x.scale(sc, sc); txt(x, 'VITÓRIA', 0, 0, h * .1, '#F2C230', 900, 'center', 'Fraunces'); x.restore(); txt(x, n === 1 ? '1 MERCADO' : `${n} MERCADOS`, w * .84, h * .88, h * .045, '#E8DCC0', 800); velho(x, w, h, 5, .3); }, { fps: 20, zoom: .08, fx: { ...GR } }),
  // G12 — "e perdi tudo o que importava no caminho": o Armando sozinho no escritório enorme.
  cena(T(59, 30), T(59, 38), { fov: 42 }, (c) => { const E = escritorioAdv(c); const a = ator(c, ARMANDO98, 0, -1.25, 0); sentar(a, 0, -1.25, 0, .5);
    return (t, k, cm) => { a.pose(sentado(soma(vivoS(t, 2, .2), { lean: 14, shR: [40, 10], elR: 80, shL: [40, 10], elL: 80, headX: 16 }))); rosto(a, null, t, 'triste', { look: [0, -.4] }); cam(cm, [[0, [.3, 1.4, 1.2]], [1, [.6, 2.4, 3.6]]], [[0, [0, 1.05, -1.2]], [1, [0, .9, -1.2]]], easeIO(k)); return { ...GR, sat: .6 }; }; }),
  // G13 — "minha esposa": ela saindo da mansão com a mala.
  cena(T(59, 38), T(59, 40), { fov: 40 }, (c) => { const F = mansaoFachada(c); F.abre && F.abre(1); const e = ator(c, ESPOSA, .2, -1.0, 0); const mv = malaV(); c.add(mv);
    return (t, k, cm) => { e.place(.2, lerp(-1.0, .6, k), 0, 0); e.pose(soma(andar(t, { f: 1.2 }), { shR: [-6, 8], elR: 10 })); rosto(e, null, t, 'triste', { look: [0, -.3] }); naMao(mv, e, 'R', [0, -.02, 0], false); mv.rotation.set(0, 0, 0); cam(cm, [[0, [1.6, 1.4, 3.6]], [1, [1.4, 1.35, 3.2]]], [[0, [.2, 1.0, -.2]], [1, [.2, 1.0, .3]]], k); return { ...GR }; }; }),
  // G14 — "meu filho, meus amigos": o menino na porta com a bola, olhando o pai ir embora.
  cena(T(59, 40), T(59, 44), { fov: 38 }, (c) => { const F = mansaoFachada(c); F.abre && F.abre(1); const r = ator(c, RICARDO_CRI, 0, -1.1, 0); const bo = bola(); c.add(bo);
    return (t, k, cm) => { r.pose(soma(vivo(t, 3, .3), { shR: [30, -30], elR: 80, shL: [30, -30], elL: 80, headX: -4 })); rosto(r, null, t, 'triste', { look: [.2, .1] }); const p = r.root.position; bo.position.set(p.x, .36, p.z + .17);
      cam(cm, [[0, [.6, .9, 1.6]], [1, [.45, .85, 1.2]]], [0, .7, -1.1], easeIO(k)); return { ...GR }; }; }),
  // G15 — "todo mundo que chegava perto de mim queria alguma coisa": várias mãos estendidas na direção do Armando.
  cena(T(59, 44), T(60, 0), { fov: 40 }, (c) => { const E = escritorioAdv(c); const a = ator(c, ARMANDO98, 0, .6, Math.PI); const P = [0, 1, 2, 3, 4, 5].map((i) => { const ang = -1.2 + i * .48; return { p: ator(c, pessoa(50 + i), Math.sin(ang) * 1.6, .6 + Math.cos(ang) * 1.6 - .2, ang + Math.PI), ang }; });
    return (t, k, cm) => { a.pose(soma(vivo(t, 2, .3), { shR: [20, 20], elR: 60, shL: [20, 20], elL: 60 })); rosto(a, null, t, 'triste', { look: [0, -.2] }); const d = lerp(1.7, 1.05, easeIO(k));
      P.forEach(({ p, ang }, i) => { p.place(Math.sin(ang) * d, .6 + Math.cos(ang) * d, 0, ang + Math.PI); p.pose(soma(vivo(t, 20 + i, .3), { shR: [88 + Math.sin(t * 3 + i) * 6, -4], elR: 6, shL: [i % 2 ? 80 : 20, 0], elL: i % 2 ? 6 : 30, lean: 10 })); rosto(p, null, t, i % 3 ? 'feliz' : 'rindo'); });
      cam(cm, [[0, [-1.1, 2.9, -1.6]], [1, [1.1, 2.7, -1.7]]], [0, 1.0, .5], easeIO(k)); return { ...GR }; }; }),

  // G16 — "Então eu tirei o terno, coloquei uma jaqueta velha": no espelho, o Armando de terno vira o Seu Mané.
  cena(T(60, 0), T(60, 10), { fov: 34, bg: '#0E0C10' }, (c) => { luzToon(c, { r: 6, pos: [1, 4, 3], ki: .9, hemi: .7, sky: '#FFE8C8' }); c.add(new THREE.AmbientLight('#FFE8D0', .35)); const g = new THREE.Group(); c.add(g); caixaSala(g, 4, 7, 2.8, ['madeira', '#6A4A34', '#5A3E2A'], '#8A7A6A', { frente: false });
    for (const [w2, h2, x2, y2] of [[1.3, .09, 0, 2.15], [1.3, .09, 0, .15], [.09, 2.0, -.62, 1.15], [.09, 2.0, .62, 1.15]]) g.add(rb(w2, h2, .08, '#C9A24A', x2, y2, -1.5, { out: .006 })); 
    const luz = new THREE.PointLight('#FFE8C8', 2, 5, 1.4); luz.position.set(0, 2, -2.4); c.add(luz);
    const A = [ARMANDO98, MANE].map((tipo) => ({ real: ator(c, tipo, 0, -.4, Math.PI), refl: ator(c, tipo, 0, -2.6, 0) }));
    return (t, k, cm) => { const troca = k > .5; A.forEach((p, i) => { const vis = troca ? i === 1 : i === 0; p.real.root.visible = p.refl.root.visible = vis; const ps = soma(vivo(t, 2, .3), troca ? { shR: [150, -10], elR: 70, headX: -4 } : { shR: [60, 40], elR: 90, shL: [60, 40], elL: 90 }); p.real.pose(ps); p.refl.pose(ps); rosto(p.refl, null, t, troca ? 'feliz' : 'triste'); rosto(p.real, null, t, 'neutro'); });
      cam(cm, [[0, [.75, 1.6, .9]], [1, [.6, 1.5, .55]]], [[0, [-.1, 1.2, -2.6]], [1, [-.1, 1.25, -2.6]]], easeIO(k)); const f = Math.abs(k - .5); return { ...GR, old: .5, flash: f < .03 ? .6 : 0 }; }; }),
  // G17 — "e fui pros meus próprios mercados": o Seu Mané entrando num mercado, a porta automática, ninguém olha.
  cena(T(60, 10), T(60, 17), { fov: 40 }, (c) => { const E = entradaMercado(c); const m = ator(c, MANE, 0, 3.2, Math.PI); const P = [0, 1].map((i) => ator(c, pessoa(60 + i), i ? 1.2 : -1.4, 1.5, i ? -2 : 2));
    return (t, k, cm) => { m.place(0, lerp(3.2, .3, easeIO(k)), 0, Math.PI); m.pose(soma(andar(t, { f: .9, amp: .4 }), { lean: 6 })); rosto(m, null, t, 'neutro'); E.porta(smooth(clamp((k - .4) / .3)));
      P.forEach((p, i) => { p.place((i ? 1.2 : -1.4) + (i ? -1 : 1) * k * 1.2, 1.5 + i * .5, 0, i ? -Math.PI / 2 : Math.PI / 2); p.pose(andar(t + i, { f: 1.3 })); rosto(p, null, t, 'neutro', { look: [i ? .6 : -.6, 0] }); });
      cam(cm, [[0, [1.6, 1.5, 6.2]], [1, [.9, 1.4, 4.8]]], [[0, [0, 1.2, 2.4]], [1, [0, 1.3, .4]]], easeIO(k)); return { ...GR, old: .6 }; }; }),
  // G18 — "procurar uma pessoa, uma só, que falasse comigo sem saber quem eu era": num corredor, o caixa enxotando o velhinho.
  cena(T(60, 17), T(60, 28), { fov: 38 }, (c) => { const C = corredor7(c, { frio: true }); C.relogio.set('SEG 08:10'); const m = ator(c, MANE, .1, 1.6, Math.PI); const cx = ator(c, CAIXA, -.3, .35, Math.PI / 2 + .45); const rp = ator(c, REPOSITORA, -.45, -2.2, Math.PI / 2);
    return (t, k, cm) => { const u = smooth(clamp(k * 1.6)); const vt = clamp((k - .6) / .4); m.place(.3, k > .6 ? lerp(.6, 1.8, vt) : .6, 0, k > .6 ? 0 : -Math.PI / 2 - .45); m.pose(k > .6 ? andar(t, { f: .9, amp: .4 }) : soma(vivo(t, 3, .3), { shR: [40, 20], elR: 60 })); rosto(m, null, t, k > .5 ? 'triste' : 'feliz', { look: [0, k > .5 ? -.3 : 0] });
      cx.pose(soma(vivo(t, 5, .3), k > .35 ? G.apontar : G.bracoCruzado)); rosto(cx, null, t, 'bravo'); rp.pose(soma(vivo(t, 6, .3), { shR: [80, 10], elR: 40, headX: 10 })); rosto(rp, null, t, 'neutro', { look: [0, -.4] });
      cam(cm, [[0, [.2, 1.45, -1.7]], [1, [.12, 1.4, -1.4]]], [[0, [0, 1.1, .5]], [1, [0, 1.1, .6]]], easeIO(k), 0, .3); return { ...GR, old: .6, sat: .6 }; }; }),
  // G19 — "eu visitei quarenta e dois mercados": o mapa com os alfinetes vermelhos acendendo, 1... 42.
  tela2D(T(60, 28), T(60, 36), (x, w, h, t, k) => { x.fillStyle = '#E8DCC0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#C8B898'; x.lineWidth = 2; for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(0, h * i / 14); x.lineTo(w, h * i / 14 + h * .05); x.stroke(); x.beginPath(); x.moveTo(w * i / 14, 0); x.lineTo(w * i / 14 - w * .03, h); x.stroke(); }
    const n = Math.min(42, Math.floor(easeIO(k) * 46)); let R = 7; const rnd = () => (R = (R * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 42; i++) { const px = w * (.1 + rnd() * .8), py = h * (.15 + rnd() * .72); if (i >= n) continue; x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(px + 4, py + 4, 9, 4, 0, 0, 7); x.fill(); x.fillStyle = '#D8201A'; x.beginPath(); x.arc(px, py - 22, 13, 0, 7); x.fill(); x.strokeStyle = '#7A1010'; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py - 9); x.lineTo(px, py); x.stroke(); }
    x.fillStyle = 'rgba(20,14,10,.85)'; x.fillRect(w * .04, h * .07, w * .42, h * .12); txt(x, 'MERCADOS VISITADOS: ' + n, w * .25, h * .13, h * .05, '#F4E8D8', 900); }, { fps: 20, zoom: .06, fx: { vig: .5, tint: '#FFF0DC' } }),
  // G20 — "e só no corredor sete": o último alfinete — o do corredor 7 — fica VERDE: 1 PESSOA.
  tela2D(T(60, 36), T(60, 41), (x, w, h, t, k) => { x.fillStyle = '#E8DCC0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#C8B898'; x.lineWidth = 2; for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(0, h * i / 14); x.lineTo(w, h * i / 14 + h * .05); x.stroke(); x.beginPath(); x.moveTo(w * i / 14, 0); x.lineTo(w * i / 14 - w * .03, h); x.stroke(); } const z = lerp(1, 2.6, easeIO(clamp(k * 1.5))); x.save(); x.translate(w / 2, h / 2); x.scale(z, z); x.translate(-w / 2, -h / 2);
    let R = 7; const rnd = () => (R = (R * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 42; i++) { const px = w * (.1 + rnd() * .8), py = h * (.15 + rnd() * .72); if (i === 41) continue; x.fillStyle = '#B03028'; x.beginPath(); x.arc(px, py - 22, 13, 0, 7); x.fill(); }
    const vd = k > .45; x.fillStyle = vd ? '#2AD06A' : '#D8201A'; x.shadowColor = '#2AD06A'; x.shadowBlur = vd ? 30 : 0; x.beginPath(); x.arc(w / 2, h / 2 - 22, 18, 0, 7); x.fill(); x.shadowBlur = 0; x.strokeStyle = '#1A5A2A'; x.lineWidth = 4; x.beginPath(); x.moveTo(w / 2, h / 2 - 4); x.lineTo(w / 2, h / 2 + 8); x.stroke(); x.restore();
    if (vd) { const e = easeOut(clamp((k - .45) * 4)); x.globalAlpha = e; x.fillStyle = 'rgba(10,40,20,.85)'; x.fillRect(w * .3, h * .66, w * .4, h * .2); txt(x, 'CORREDOR 7', w / 2, h * .72, h * .05, '#BFF4D0', 800); txt(x, '1 PESSOA', w / 2, h * .8, h * .07, '#3AF07A', 900); x.globalAlpha = 1; } },
    { fps: 20, zoom: 0, fx: (t, k) => ({ vig: .5, bloom: k > .45 ? .35 : .1, bloomT: .6 }) }),
  // G21 — "alguém separou uma banana pra mim": a mão do Guilherme entregando a banana, quente, câmera lenta (ting).
  cena(T(60, 41), T(61, 0), { fov: 30 }, (c) => { const C = corredor7(c); C.relogio.set('QUA 09:40'); const g = ator(c, GUI, -.3, .3, Math.PI / 2 - .45); const m = ator(c, MANE, .52, .35, -Math.PI / 2 + .4); const b = banana(0, 1.4); c.add(b);
    return (t, k, cm) => { const u = smooth(clamp(k * 1.3)); g.pose(soma(vivoS(t, 1, .2), { shR: [lerp(40, 78, u), -10], elR: lerp(60, 12, u) })); rosto(g, null, t, 'feliz', { look: [.3, 0] }); m.pose(soma(vivoS(t, 3, .2), { shR: [lerp(30, 70, u), 10], elR: 30, lean: -4 })); rosto(m, null, t, 'feliz', { look: [-.3, 0], lagrima: .3 * u });
      naMao(b, g, 'R', [0, -.05, .04]); const p = b.position; cam(cm, [[0, [p.x + .15, p.y + .28, p.z + 1.2]], [1, [p.x + .08, p.y + .14, p.z + .8]]], [p.x + .15, p.y + .08, p.z], easeIO(k)); return { ...RICO, sat: 1.2, bloom: .35, bloomT: .6, focus: .8, range: .3 }; }; }),

  // G22 — "Eu não te deixei o dinheiro porque você é bom": o Guilherme lendo, sério.
  cena(T(61, 0), T(61, 10), { fov: 34 }, (c) => { const K = cozinha(c); return (t, k, cm) => { K.anima(t, { emoG: 'neutro', extraG: { look: [0, -.55] } }); camK(cm, K.g, k, { d: [1.7, 1.5], a: [-6, -2], y: [.3, .3], dyA: -.05 }); return { sat: .9, tint: '#FFF2E0' }; }; }),
  // G23 — "eu quero saber se ele muda você do jeito que me mudou, esse ano foi o teste": o ano dele passando em fotos — o carro, a festa, a capa, o perfil apagado. O TESTE.
  tela2D(T(61, 10), T(61, 26), (x, w, h, t, k) => { x.fillStyle = '#0E0A08'; x.fillRect(0, 0, w, h); const F = [(c, cw, ch) => pCarro(c, cw, ch), (c, cw, ch) => pCapa(c, cw, ch, { retrato: 'gui', golpista: false }), (c, cw, ch) => pCapa(c, cw, ch, { retrato: 'gui', golpista: true }), (c, cw, ch) => pCel(c, cw, ch, { removido: true })];
    const i = Math.min(F.length - 1, Math.floor(k * 5)); const lk = (k * 5) % 1; const R = [-.08, .06, -.04, .07][i]; x.save(); x.translate(w / 2, h * .46); x.rotate(R); const s = lerp(1.06, 1, easeOut(clamp(lk * 3))); x.scale(s, s); const pw = h * .78, ph = h * .7;
    x.fillStyle = '#F4F1E6'; x.fillRect(-pw / 2 - 16, -ph / 2 - 16, pw + 32, ph + 70); x.save(); x.translate(-pw / 2, -ph / 2); x.beginPath(); x.rect(0, 0, pw, ph); x.clip(); F[i](x, pw, ph); x.restore(); x.restore();
    if (k > .8) { const e = easeOut(clamp((k - .8) * 6)); x.globalAlpha = e; x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, 0, w, h); txt(x, 'O TESTE', w / 2, h / 2, h * .16, '#F4E8D8', 900, 'center', 'Fraunces'); x.globalAlpha = 1; } velho(x, w, h, 11, .15); },
    { fps: 15, zoom: .06, fx: (t, k) => ({ ...GRAO, old: .5, flash: ((k * 5) % 1) < .04 && k < .8 ? .35 : 0 }) }),
  // G24 — "e se você tá lendo isso com quem realmente ficou do seu lado": a câmera gira devagar pela mesa, a mãe de um lado, o Tiago do outro.
  cena(T(61, 26), T(61, 37), { fov: 40 }, (c) => { const K = cozinha(c); return (t, k, cm) => { K.anima(t, { emoG: 'neutro', emoM: 'feliz', emoT: 'feliz', extraM: { look: [.5, 0], lagrima: .4 } });
    const a = Math.PI + lerp(.32, -.32, easeIO(k)); const cx = -1.7 + Math.cos(a) * 1.32, cz = .5 + Math.sin(a) * 1.32; cam(cm, [[0, [cx, 1.75, cz]], [1, [cx, 1.75, cz]]], [[0, [-1.4, .95, .5]], [1, [-1.4, .95, .5]]], 0); return { sat: 1.0, tint: '#FFEFD8', bloom: .15 }; }; }),
  // G25 — "você passou": o carimbo verde APROVADO desce devagar na carta.
  tela2D(T(61, 37), T(62, 0), (x, w, h, t, k) => { escreve(x, w, h, 1e9, [['esse ano foi o teste,', 0, 1], ['e se você tá lendo isso com', 0, 1], ['quem realmente ficou do seu lado,', 0, 1], ['você passou.', 0, 1]], { tam: .075, y0: .22, dy: .12 }); carimbo2D(x, w, h, 'APROVADO', '#1FA84A', clamp((k - .3) * 1.6)); },
    { zoom: .08, fx: (t, k) => ({ vig: .5, tint: '#FFF4E0', flash: k > .42 && k < .46 ? .18 : 0 }) }),

  // G26 — "O Guilherme parou de ler, olhou pra mãe": ele levanta os olhos do papel.
  cena(T(62, 0), T(62, 5), { fov: 34 }, (c) => { const K = cozinha(c); return (t, k, cm) => { const u = smooth(clamp((k - .2) * 2)); K.anima(t, { gui: { headX: lerp(16, 0, u), headY: -30 * u }, emoG: 'triste', extraG: { look: [lerp(0, -.6, u), lerp(-.5, 0, u)], lagrima: .3 } });
    camK(cm, K.g, k, { d: [1.6, 1.5], a: [-4, 2], y: [.3, .3], dyA: -.05 }); return { sat: .95, tint: '#FFF0DC' }; }; }),
  // G27 — a mãe sorrindo com os olhos cheios.
  cena(T(62, 5), T(62, 8), { fov: 34 }, (c) => { const K = cozinha(c); return (t, k, cm) => { K.anima(t, { emoM: 'feliz', extraM: { look: [.6, 0], lagrima: .8 } }); camK(cm, K.m, k, { d: [1.6, 1.45], a: [-40, -34], y: [.05, .05] }); return { sat: 1.0, tint: '#FFEFD8', bloom: .15 }; }; }),
  // G28 — "olhou pro Tiago com pão de queijo na mão": o pão de queijo parado no ar.
  cena(T(62, 8), T(62, 17), { fov: 34 }, (c) => { const K = cozinha(c); return (t, k, cm) => { K.anima(t, { tiago: { shL: [88, 10], elL: 125 }, emoT: 'surpreso', extraT: { look: [-.5, 0], mouth: { open: .3 } } }); cam(cm, [[0, [-.6, 1.75, .8]], [1, [-.68, 1.68, .85]]], [[0, [-1.6, 1.0, 1.0]], [1, [-1.6, 1.02, 1.0]]], easeIO(k)); return { sat: 1.0, tint: '#FFEFD8' }; }; }),
  // G29 — "e virou a folha, porque tinha mais uma linha, escrita com a letra mais tremida": a folha virando.
  cena(T(62, 17), T(63, 0), { fov: 30, bg: '#0A0806' }, (c) => { mesaEscura(c, '#1A1410', '#FFD8A0'); const fr = carta(); c.add(fr); const vs = carta(); vs.set(1, true); c.add(vs);
    return (t, k, cm) => { const u = easeIO(clamp((k - .1) / .45)); const a = u * Math.PI; [fr, vs].forEach((p, i) => { p.position.set(0, .004 + Math.sin(a) * .1, 0); p.rotation.set(-Math.PI / 2, 0, 0); p.rotateY(i ? a - Math.PI : a); }); fr.visible = u < .5; vs.visible = u >= .5;
      cam(cm, [[0, [.0, .42, .22]], [1, [.0, .3, .12]]], [0, 0, 0], easeIO(k)); return { vig: .75, focus: .35, range: .25 }; }; }),
  // G30 — Seu Mané (verso): "Último pedido, cuida do meu filho" — a linha tremida em close.
  tela2D(T(63, 0), T(63, 6), (x, w, h, t) => escreve(x, w, h, t, [['Último pedido:', T(63, 0) - .1, T(63, 2)], ['cuida do meu filho.', T(63, 2), T(63, 6)]], { treme: true, tam: .11, y0: .42, dy: .17 }), { zoom: .1, fps: 20, fx: { vig: .65, tint: '#FFF0DC' } }),
  // G31 — "ele não é mau, ele só cresceu com um pai que nunca...": o Ricardo menino na porta com a bola, o carro do pai indo embora (grão de filme).
  cena(T(63, 6), T(63, 14), { fov: 38 }, (c) => { const F = mansaoFachada(c); F.abre && F.abre(1); const r = ator(c, RICARDO_CRI, -.2, -.9, .15); const bo = bola(); c.add(bo); const car = M.carro('#2A2A30', 3); c.add(car); car.scale.set(1.1, .85, 1.15);
    return (t, k, cm) => { const u = easeIO(k); car.position.set(1.9, 0, lerp(.4, 6.5, u)); F.portao.position.x = -5 * smooth(clamp(k * 2.5)); r.pose(soma(vivo(t, 3, .3), { shR: [30, -30], elR: 80, shL: [30, -30], elL: 80, headY: 14 * u })); rosto(r, null, t, 'triste', { look: [.4, 0] }); const p = r.root.position; bo.position.set(p.x + .03, .36, p.z + .17);
      cam(cm, [[0, [-.75, 1.0, -1.25]], [1, [-.7, .95, -1.2]]], [[0, [1.6, .8, 2.2]], [1, [1.8, .7, 4.0]]], k); return { ...GR }; }; }),
  // G32 — "separou uma banana pra ele": o rosto do menino, sozinho, segurando a bola.
  cena(T(63, 14), T(64, 0), { fov: 34 }, (c) => { const F = mansaoFachada(c); F.abre && F.abre(1); const r = ator(c, RICARDO_CRI, -.2, -.9, .15); const bo = bola(); c.add(bo);
    return (t, k, cm) => { r.pose(soma(vivo(t, 3, .2), { shR: [30, -30], elR: 80, shL: [30, -30], elL: 80, headX: 6 })); rosto(r, null, t, 'triste', { look: [.3, -.1], lagrima: smooth(clamp(k * 1.5)) * .6 }); const p = r.root.position; bo.position.set(p.x + .03, .36, p.z + .17);
      camK(cm, r, k, { d: [1.4, 1.15], a: [10, 4], y: [-.05, -.05] }); return { ...GR, vig: .8 }; }; }),
];
