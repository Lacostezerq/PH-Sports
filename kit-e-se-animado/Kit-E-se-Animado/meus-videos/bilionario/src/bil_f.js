// ATO F — a investigação (falas 41 a 56): o Seu Jorge, a salinha das câmeras, as quartas-feiras, o Seu Mané era o Armando, a última quarta, o laudo, arquivado.
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, vivoS, andar, sentar, clamp, lerp, easeIO, easeOut, smooth, cabeca, mesaEscura, G, RICO, CINZA, CCTV, GRAO, tela2D, rp, camK, cam2 } from './bil_comum.js';
import { GUI, GUI_MOLETOM, MANE, JORGE, DELEGADA, PARAMEDICO, RICARDO_OC, REPORTER, CAIXA, REPOSITORA, pessoa } from './bil_elenco.js';
import { corredor7, entradaMercado, salinha, quartoHospital, delegacia, caixaSala, banana, lata } from './bil_lugares.js';
import { pCCTV, pGrade, pRevista98, retrato, velho, sacolinha, garrafinha, pendrive, celularB, carimbo, microfone, maquinaFoto, txt } from './bil_pecas.js';
import { pQuadro } from './bil_extra.js';
import { tela } from './objetos.js';
import { rb, bx, cyl, sph, toon, luzToon } from './motor/toon.js';
import { sentado } from './cf.js';

// ---------- corredor 7 numa quarta (igual ao ato B): Guilherme x=-.3, Seu Mané encostado na prateleira da direita
const MX = .52, MZ = .35, GX = -.3, GZ = .3;
function quarta(c, o = {}) {
  const C = corredor7(c, o); C.relogio.set(o.relogio || 'QUA 09:40'); const g = ator(c, GUI, GX, GZ, Math.PI / 2 - .45); const m = ator(c, MANE, MX, MZ, -Math.PI / 2 + .4); const sc = sacolinha(); c.add(sc);
  const anima = (t, fx = {}) => { m.pose(soma(vivoS(t, 3, .5), { lean: -4, shR: [70, 60], elR: 60, tilt: 4 }, fx.mane || {})); rosto(m, null, t, fx.emoM || 'feliz', { look: [-.3, 0] }); naMao(sc, m, 'L', [0, -.06, .02], false); sc.rotation.set(0, 0, 0);
    g.pose(soma(vivoS(t, 1, .5), { lean: 2 }, fx.gui || {})); rosto(g, null, t, fx.emoG || 'feliz', { look: [.3, 0] }); };
  return { C, g, m, sc, anima };
}
/** Câmera de segurança do corredor: alta, no canto, parada. */
const camSeg = (cm, k, alvo = [0, .9, .2], p = [.62, 2.55, 3.3]) => cam(cm, [[0, p], [1, p]], [[0, alvo], [1, alvo]], k, 0, 0);
const FCC = { ...CCTV, sat: .55 };
/** Data da gravação mais baixa (o efeito de câmera de segurança corta a borda de cima). */
const dataCC = (x, w, h, d, cor = '#E8FFE8') => { x.fillStyle = '#0C140E'; x.fillRect(0, 0, w * .32, h * .11); x.font = `800 ${h * .055}px 'IBM Plex Mono'`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = cor; x.fillText(d, w * .05, h * .085); }; const FCC2 = { ...FCC, cctv: .55 };

// ---------- salinha do Seu Jorge. modo 'conversa' (cadeira virada pro Guilherme) ou 'tela' (os dois na frente do monitor, no escuro)
const JX = -.2, JZ = -.15, GSX = 1.0, GSZ = -.3;
function sala(c, o = {}) {
  const S = salinha(c, { escura: o.escura }); const conversa = !o.escura;
  if (conversa) { S.cadeira.position.set(JX, 0, JZ); S.cadeira.rotation.y = Math.atan2(GSX - JX, GSZ - JZ) - Math.PI; }
  const j = ator(c, JORGE, conversa ? JX : -.75, conversa ? JZ : .15, conversa ? Math.atan2(GSX - JX, GSZ - JZ) : Math.PI - .43); if (!conversa) S.glow.intensity = .6;
  if (conversa) sentar(j, JX, JZ, Math.atan2(GSX - JX, GSZ - JZ), .5);
  const g = ator(c, GUI_MOLETOM, conversa ? GSX : -.1, conversa ? GSZ : -.15, conversa ? Math.atan2(JX - GSX, JZ - GSZ) : Math.PI); if (!conversa) sentar(g, -.1, -.1, Math.PI, .5);
  return { S, j, g, conversa };
}
const poseJ = (S, t, extra = {}) => S.conversa ? S.j.pose(sentado(soma(vivoS(t, 4, .3), extra))) : S.j.pose(soma(vivo(t, 4, .3), { lean: 14, shR: [30, 10], elR: 60 }, extra));
const poseG = (S, t, extra = {}) => S.conversa ? S.g.pose(soma(vivo(t, 1, .3), extra)) : S.g.pose(sentado(soma(vivoS(t, 1, .3), { lean: 10 }, extra)));
/** Câmeras da salinha escura: rosto do Guilherme (pela frente, de perto da tela) e rosto do Seu Jorge. */
const caraG = (cm, k, dx = 0) => cam(cm, [[0, [.32 + dx, 1.32, -.82]], [1, [.26 + dx, 1.3, -.78]]], [[0, [-.4, 1.22, .0]], [1, [-.4, 1.22, .0]]], easeIO(k));
const caraJ = (cm, k) => cam(cm, [[0, [-.6, 1.4, -1.1]], [1, [-.58, 1.38, -1.0]]], [[0, [-.7, 1.15, -.2]], [1, [-.7, 1.17, -.2]]], easeIO(k));
/** Tela do monitor da salinha com uma gravação. */
const telaCCTV = (S, t, o = {}) => S.S.monitor.paint('m' + (o.key || '') + Math.round(t * 10), (x, w, h) => pCCTV(x, w, h, { k: (t * .3) % 1, seed: Math.round(t * 10), ...o }));

// ---------- sala da delegada (quadro na parede, mesa com notebook)
function salaDel(c) {
  luzToon(c, { r: 8, pos: [3, 6, 4], ki: .9, hemi: .9, sky: '#D8E4F0' }); c.add(new THREE.AmbientLight('#E8EEF4', .4)); const g = new THREE.Group(); c.add(g); caixaSala(g, 6, 5, 3, ['ceramica', '#B8BCC0', '#A0A4A8'], '#C8D0D8', { frente: false, rodape: '#5A6470' });
  const q = tela(2.4, 1.35, 1024, false); q.position.set(0, 1.75, -2.46); c.add(q); q.paint('q', (x, w, h) => pQuadro(x, w, h, 1)); g.add(rb(2.6, 1.55, .04, '#5A3A26', 0, 1.75, -2.49, { out: .005 }));
  g.add(rb(1.6, .06, .8, '#5A4434', 0, .76, -.85, { out: .008 })); g.add(rb(1.5, .7, .7, '#4A3628', 0, .38, -.9)); g.add(rb(.5, .1, .5, '#2A2A30', 0, .46, -1.6, { out: .005 })); g.add(rb(.5, .6, .08, '#2A2A30', 0, .8, -1.86, { out: .005 }));
  const nb = new THREE.Group(); nb.position.set(0, .79, -.75); g.add(nb); nb.add(bx(.36, .015, .24, '#3A3A44', 0, 0, 0)); const sc = tela(.34, .21, 512, true); sc.position.set(0, .12, .13); sc.rotation.set(-.25, Math.PI, 0); nb.add(sc); nb.add(bx(.36, .23, .01, '#2A2A30', 0, .12, .125));
  const glow = new THREE.PointLight('#BFE8D0', .8, 2, 1.5); glow.position.set(0, 1.0, -1.1); c.add(glow);
  const d = ator(c, DELEGADA, 0, -1.55, 0); sentar(d, 0, -1.55, 0, .5); return { d, nb, sc };
}

/** Rosto pixelado (zoom da gravação) + lupa vermelha na pinta. */
let OFF = null;
function pixelado(x, w, h, tipo, px, lupa = 0, cor = '#0C140E') {
  if (!OFF) OFF = document.createElement('canvas'); OFF.width = px; OFF.height = Math.round(px * h / w); const o = OFF.getContext('2d'); o.fillStyle = cor; o.fillRect(0, 0, OFF.width, OFF.height);
  retrato(o, OFF.width / 2, OFF.height * .46, OFF.height / 340, { tipo }); x.imageSmoothingEnabled = false; x.drawImage(OFF, 0, 0, w, h); x.imageSmoothingEnabled = true;
  if (lupa > 0) { const s = h / 340, lx = w / 2 + 30 * s, ly = h * .46 + 40 * s, R = h * .12 * lupa; x.strokeStyle = '#E8201A'; x.lineWidth = 10; x.beginPath(); x.arc(lx, ly, R, 0, 7); x.stroke(); x.lineWidth = 18; x.lineCap = 'round'; x.beginPath(); x.moveTo(lx + R * .72, ly + R * .72); x.lineTo(lx + R * 1.5, ly + R * 1.5); x.stroke(); }
}
/** Etiqueta "PROVA ✓" carimbada (verde). */
function prova(x, w, h, rotulo, e) {
  if (e <= 0) return; x.save(); x.translate(w * .5, h * .2); x.rotate(-.05); const s = 1.6 - .6 * easeOut(clamp(e * 3)); x.scale(s, s); x.globalAlpha = clamp(e * 3);
  x.fillStyle = 'rgba(10,30,14,.75)'; x.fillRect(-w * .3, -h * .07, w * .6, h * .14); x.strokeStyle = '#3AF07A'; x.lineWidth = 6; x.strokeRect(-w * .3, -h * .07, w * .6, h * .14); txt(x, rotulo, 0, -h * .015, h * .045, '#E8FFE8', 900); txt(x, 'PROVA ✓', 0, h * .04, h * .035, '#3AF07A', 900); x.restore();
}

export const ATO_F = [
  // F1 — "No dia seguinte, ele voltou no lugar onde tudo começou": a porta automática abrindo, ele de moletom e capuz entrando.
  cena(T(41, 0), T(41, 10), { fov: 38 }, (c) => { const E = entradaMercado(c); const g = ator(c, GUI_MOLETOM, 0, 3.4, Math.PI);
    return (t, k, cm) => { const z = lerp(3.4, .2, easeIO(k)); g.place(0, z, 0, Math.PI); g.pose(soma(andar(t, { f: 1.1, amp: .55 }), { headX: 10 })); rosto(g, null, t, 'neutro'); E.porta(smooth(clamp((k - .45) / .3)));
      cam(cm, [[0, [.8, 1.5, 6.4]], [1, [.4, 1.45, 4.4]]], [[0, [0, 1.2, 2.6]], [1, [0, 1.3, 0]]], easeIO(k)); return { sat: .85 }; }; }),
  // F2 — "o Supermercado Vitória": no corredor, os funcionários param e cochicham; ele passa pela placa 7 e olha pra cima.
  cena(T(41, 10), T(41, 18), { fov: 38 }, (c) => { const C = corredor7(c); const g = ator(c, GUI_MOLETOM, 0, 3, Math.PI); const f1 = ator(c, REPOSITORA, -.45, -1.6, .6), f2 = ator(c, CAIXA, .1, -2.0, -.2);
    return (t, k, cm) => { const z = lerp(3.0, .4, easeIO(k)); g.place(0, z, 0, Math.PI); g.pose(soma(andar(t, { f: 1.1, amp: .5 }), { headX: -12 * smooth(clamp(k * 2 - .6)) })); rosto(g, null, t, 'neutro', { look: [0, .4] });
      f1.pose(soma(vivo(t, 3, .3), { shL: [70, 30], elL: 120, lean: 8 })); rosto(f1, null, t, 'desconfiado', { look: [.4, 0] }); f2.pose(soma(vivo(t, 4, .3), G.bracoCruzado)); rosto(f2, null, t, 'desconfiado', { look: [-.3, 0] });
      cam(cm, [[0, [.3, 1.35, -1.2]], [1, [.25, 1.3, -1.7]]], [[0, [0, 1.3, 2.2]], [1, [0, 1.45, .4]]], easeIO(k), 0, .3); return { sat: .9 }; }; }),
  // F3 — "e foi direto falar com o Seu Jorge, o gerente que trabalhava lá há trinta anos": a salinha, o Seu Jorge no meio da papelada.
  cena(T(41, 18), T(42, 0), { fov: 36 }, (c) => { const S = sala(c); return (t, k, cm) => { poseJ(S, t, { shR: [40, 10], elR: 70, headX: 14 }); rosto(S.j, null, t, 'neutro', { look: [0, -.4] }); poseG(S, t); rosto(S.g, null, t, 'neutro');
    cam(cm, [[0, [.4, 1.65, 1.55]], [1, [.4, 1.5, 1.2]]], [[0, [.4, 1.0, -.4]], [1, [.4, 1.0, -.4]]], easeIO(k)); return { sat: .95 }; }; }),
  // F4 — Guilherme: "Seu Jorge, o senhor conhecia o Armando? Ele vinha aqui?" (apoiado na mesa).
  cena(T(42, 0), T(43, 0), { fov: 34 }, (c) => { const S = sala(c); return (t, k, cm) => { poseJ(S, t); rosto(S.j, null, t, 'desconfiado', { look: [.3, 0] }); S.g.pose(soma(vivo(t, 1, .3), { lean: 10, shR: [50, 25], elR: 30 })); fala(S.g, 'g', t, 'preocupado', soma({ lean: 10, shR: [50, 25], elR: 30 }));
    camK(cm, S.g, k, { d: [1.9, 1.75], a: [30, 22], y: [0, 0] }); return {}; }; }),
  // F5 — Seu Jorge: "O dono? Nunca vi, ninguém via, dizem que ele odiava foto" (tirando os óculos da ponta do nariz).
  cena(T(43, 0), T(44, 0), { fov: 34 }, (c) => { const S = sala(c); return (t, k, cm) => { const o = smooth(clamp(k * 3)); fala(S.j, 'j', t, 'desconfiado', sentado(soma(vivoS(t, 4, .2), { shR: [70 + 40 * o, 10], elR: 120 }))); poseG(S, t); rosto(S.g, null, t, 'neutro');
    camK(cm, S.j, k, { d: [2.0, 1.8], a: [-35, -28], y: [0, 0] }); return {}; }; }),
  // F6 — Guilherme: "Tem câmera nos corredores, né?" (olha pra cima, pra câmera no canto da sala).
  cena(T(44, 0), T(44, 5), { fov: 36 }, (c) => { const S = sala(c); return (t, k, cm) => { poseJ(S, t); rosto(S.j, null, t, 'neutro'); const u = smooth(clamp(k * 2)); fala(S.g, 'g', t, 'neutro', soma(vivo(t, 1, .3), { headX: -24 * u, headY: 20 * u }), 1, { look: [.3, .6 * u] });
    camK(cm, S.g, k, { d: [2.0, 1.85], a: [38, 30], y: [-.25, -.25], dyA: .1 }); return {}; }; }),
  // F7 — "Quanto tempo vocês guardam a gravação?": zoom na lente da câmera de segurança (zzzt).
  cena(T(44, 5), T(45, 0), { fov: 30 }, (c) => { const S = sala(c); return (t, k, cm) => { poseJ(S, t); poseG(S, t); const p = S.S.camS.position;
    cam(cm, [[0, [p.x - 1.2, p.y - .55, p.z + 1.2]], [1, [p.x - .45, p.y - .2, p.z + .45]]], [p.x, p.y - .05, p.z], easeOut(k)); return { vig: .6, focus: .8, range: .4 }; }; }),
  // F8 — Seu Jorge: "Do corredor sete, por causa de furto de lata, guardo dois anos" (apontando o monitor com a caneta).
  cena(T(45, 0), T(46, 0), { fov: 36 }, (c) => { const S = sala(c); const cn = cyl(.006, .006, .14, '#2E6FB8', 0, 0, 0, { seg: 6 }); c.add(cn);
    return (t, k, cm) => { telaCCTV(S, t); fala(S.j, 'j', t, 'neutro', sentado(soma(vivoS(t, 4, .2), { shR: [80, -40], elR: 10, headY: -30 }))); naMao(cn, S.j, 'R', [0, -.05, .05]); poseG(S, t, { headY: -20 }); rosto(S.g, null, t, 'neutro', { look: [-.5, 0] });
      cam(cm, [[0, [1.0, 1.5, .9]], [1, [.75, 1.4, .6]]], [[0, [JX, 1.0, JZ]], [1, [-.15, 1.0, -.6]]], easeIO(k)); return {}; }; }),

  // F9 — "Eles sentaram na salinha das câmeras": no escuro, só a luz do monitor.
  cena(T(46, 0), T(46, 6), { fov: 38 }, (c) => { const S = sala(c, { escura: true }); return (t, k, cm) => { telaCCTV(S, t); poseJ(S, t); rosto(S.j, null, t, 'neutro', { look: [0, -.2] }); poseG(S, t); rosto(S.g, null, t, 'neutro');
    cam(cm, [[0, [1.35, 1.55, -.8]], [1, [1.2, 1.45, -.7]]], [[0, [-.45, 1.1, .0]], [1, [-.45, 1.1, .0]]], easeIO(k)); return { vig: .7 }; }; }),
  // F10 — "uma tela pequena, cadeira rasgada": a cadeira de couro rasgado e o monitor de tubo.
  cena(T(46, 6), T(46, 11), { fov: 32 }, (c) => { const S = sala(c, { escura: true }); S.g.root.visible = false; return (t, k, cm) => { telaCCTV(S, t); poseJ(S, t);
    cam(cm, [[0, [.95, 1.15, .2]], [1, [.85, 1.1, .05]]], [[0, [-.1, .8, -.6]], [1, [-.1, 1.0, -.9]]], easeIO(k)); return { vig: .7 }; }; }),
  // F11 — "e começaram a voltar as gravações": rebobinando, a data voltando QUA 12/11 → 05/11 → 29/10.
  tela2D(T(46, 11), T(46, 17), (x, w, h, t, k) => { const D = ['QUA 12/11', 'QUA 05/11', 'QUA 29/10', 'QUA 22/10', 'QUA 15/10', 'QUA 08/10']; const i = Math.min(D.length - 1, Math.floor(k * 6));
    pCCTV(x, w, h, { data: D[i], hora: '09:40', cena: 'passa', k: 1 - (t * 3) % 1, seed: i + Math.round(t * 20) }); dataCC(x, w, h, D[i]); x.fillStyle = 'rgba(255,255,255,.08)'; for (let j = 0; j < 6; j++) x.fillRect(0, ((t * 2.3 + j * .17) % 1) * h, w, h * .02);
    txt(x, '◀◀', w * .88, h * .2, h * .07, '#E8FFE8', 900); }, { fps: 20, zoom: 0, fx: { ...FCC2 } }),
  // F12 — "quarta-feira por quarta-feira": o rosto dos dois iluminado pela tela.
  cena(T(46, 17), T(47, 0), { fov: 36 }, (c) => { const S = sala(c, { escura: true }); return (t, k, cm) => { telaCCTV(S, t, { cena: 'passa' }); poseJ(S, t); rosto(S.j, null, t, 'neutro', { look: [-.3, -.3] }); poseG(S, t); rosto(S.g, null, t, 'neutro', { look: [0, -.1] });
    caraG(cm, k, .05); return { vig: .65 }; }; }),

  // F13 — "E em todas elas, às nove e quarenta da manhã": uma gravação, 09:40.
  tela2D(T(47, 0), T(47, 10), (x, w, h, t, k) => { pCCTV(x, w, h, { data: 'QUA 12/11', hora: '09:40', cena: 'conversa', k: (t * .3) % 1, seed: Math.round(t * 15) }); dataCC(x, w, h, 'QUA 12/11'); }, { fps: 15, zoom: .015, fx: { ...FCC2 } }),
  // F14 — "aparecia a mesma cena, um velhinho de jaqueta jeans e boné desbotado": a câmera do corredor, ao vivo (CCTV).
  cena(T(47, 10), T(47, 19), { fov: 40 }, (c) => { const Q = quarta(c); return (t, k, cm) => { Q.anima(t, { mane: { shL: [40 + Math.sin(t * 2) * 10, 20], elL: 50 } }); camSeg(cm, k); return { ...FCC }; }; }),
  // F15 — "pegando uma banana, encostando na prateleira, e conversando com um repositor de dezenove anos": a grade se divide em 4, depois 9, depois 16.
  tela2D(T(47, 19), T(48, 0), (x, w, h, t, k) => { const n = k < .33 ? 2 : k < .66 ? 3 : 4; pGrade(x, w, h, n, { fase: Math.floor(t * 2) }); }, { fps: 12, zoom: .05, fx: { ...FCC, vig: .45 } }),
  // F16 — Guilherme: "É o Seu Mané" (sorrindo, passando o dedo na tela em cima do velhinho).
  cena(T(48, 0), T(49, 0), { fov: 34 }, (c) => { const S = sala(c, { escura: true }); return (t, k, cm) => { telaCCTV(S, t, { cena: 'conversa', key: 'c' }); poseJ(S, t); rosto(S.j, null, t, 'surpreso');
    const u = smooth(clamp(k * 2)); fala(S.g, 'g', t, 'feliz', sentado(soma(vivoS(t, 1, .2), { lean: 10 + 10 * u, shR: [lerp(20, 80, u), 10], elR: lerp(60, 10, u) })), 1, { lagrima: .3 });
    caraG(cm, k); return { vig: .65 }; }; }),

  // F17 — "O Seu Jorge deu zoom no rosto do velhinho": o rosto do Seu Mané crescendo, pixelado, e a LUPA na pinta.
  tela2D(T(49, 0), T(49, 9), (x, w, h, t, k) => { const px = Math.round(lerp(40, 120, easeIO(k))); pixelado(x, w, h, 'mane', px, k > .55 ? easeOut(clamp((k - .55) / .2)) : 0); for (let y = 0; y < h; y += 3) { x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, y, w, 1); } }, { fps: 12, zoom: .12, fx: { ...FCC, cctv: .5 } }),
  // F18 — "ficou em silêncio": o Seu Jorge parado, a luz da tela no rosto.
  cena(T(49, 9), T(49, 13), { fov: 32 }, (c) => { const S = sala(c, { escura: true }); return (t, k, cm) => { telaCCTV(S, t, { cena: 'conversa', key: 'c' }); poseJ(S, t, { lean: 8 }); rosto(S.j, null, t, 'surpreso', { look: [0, 0] }); poseG(S, t); rosto(S.g, null, t, 'neutro');
    caraJ(cm, k); return { vig: .7 }; }; }),
  // F19 — "depois pegou uma revista velha da gaveta": de cima, a gaveta abrindo e a revista amarelada "1998" lá dentro, a mão tirando.
  cena(T(49, 13), T(49, 19), { fov: 34 }, (c) => { const S = sala(c, { escura: true }); S.j.root.visible = false; const rv = new THREE.Group(); c.add(rv); rv.add(rb(.21, .012, .28, '#E8D8A8', 0, 0, 0, { out: .003 })); const ct = tela(.2, .27, 384, false); ct.rotation.x = -Math.PI / 2; ct.position.y = .007; rv.add(ct);
    ct.paint('rv', (x, w, h) => { x.fillStyle = '#E8D8A8'; x.fillRect(0, 0, w, h); txt(x, 'NEGÓCIOS', w / 2, h * .1, h * .08, '#8A2A22', 900); txt(x, '1998', w / 2, h * .5, h * .22, '#3A2A1E', 900, 'center', 'Fraunces'); velho(x, w, h, 4, .25); });
    const gp = S.S.gaveta.position.clone(); return (t, k, cm) => { telaCCTV(S, t, { cena: 'conversa', key: 'c' }); poseG(S, t); rosto(S.g, null, t, 'neutro'); const ab = smooth(clamp(k * 2.2)); S.S.gaveta.position.z = gp.z + ab * .3;
      const up = smooth(clamp((k - .6) / .4)); rv.position.set(.55, .6 + up * .25, -.62 + ab * .3 + up * .1); rv.rotation.set(-up * .5, 0, 0);
      cam(cm, [[0, [.75, 1.45, .05]], [1, [.7, 1.4, .0]]], [[0, [.55, .6, -.4]], [1, [.55, .68, -.35]]], easeIO(k)); return { vig: .65 }; }; }),
  // F20 — "uma reportagem antiga de mil novecentos e noventa e oito": a capa amarelada "1998" com páginas virando.
  tela2D(T(49, 19), T(49, 29), (x, w, h, t, k) => { x.fillStyle = '#1A140E'; x.fillRect(0, 0, w, h); const pw = h * .7, ph = h * .92, px = (w - pw) / 2, py = h * .04; x.save(); x.translate(px, py);
    pRevista98(x, pw, ph); const vira = clamp(k * 1.6); if (vira < 1) { x.save(); x.translate(pw * (1 - vira) * 0, 0); x.scale(1 - vira, 1); x.fillStyle = '#E2D2A2'; x.fillRect(0, 0, pw, ph); txt(x, 'NEGÓCIOS', pw / 2, ph * .1, ph * .06, '#8A2A22', 900); txt(x, '1998', pw / 2, ph * .5, ph * .2, '#3A2A1E', 900, 'center', 'Fraunces'); x.restore(); } x.restore(); },
    { zoom: .08, fx: { ...GRAO, old: .5 } }),
  // F21 — "com a única foto pública que o dono da rede tinha deixado tirarem na vida": o Armando de terno, a LUPA na mesma pinta, o relógio de ouro no pulso.
  tela2D(T(49, 29), T(50, 0), (x, w, h, t, k) => { x.fillStyle = '#EFE6D0'; x.fillRect(0, 0, w, h); x.fillStyle = '#C8BEA8'; x.fillRect(w * .2, h * .06, w * .6, h * .88); retrato(x, w / 2, h * .42, h * .0032, { tipo: 'armando98' });
    x.fillStyle = '#2A2E38'; x.fillRect(w * .62, h * .74, w * .12, h * .2); x.fillStyle = '#E0A884'; x.beginPath(); x.arc(w * .68, h * .78, h * .045, 0, 7); x.fill(); x.fillStyle = '#D8B048'; x.fillRect(w * .645, h * .815, w * .07, h * .03); x.fillStyle = '#F4F1E6'; x.beginPath(); x.arc(w * .68, h * .83, h * .022, 0, 7); x.fill();
    velho(x, w, h, 8, .3); const e = easeOut(clamp((k - .2) / .2)); if (e > 0) { const s = h * .0032, lx = w / 2 + 30 * s, ly = h * .42 + 40 * s, R = h * .1 * e; x.strokeStyle = '#E8201A'; x.lineWidth = 10; x.beginPath(); x.arc(lx, ly, R, 0, 7); x.stroke(); }
    const e2 = easeOut(clamp((k - .6) / .2)); if (e2 > 0) { x.strokeStyle = '#E8201A'; x.lineWidth = 8; x.beginPath(); x.arc(w * .68, h * .83, h * .07 * e2, 0, 7); x.stroke(); } }, { zoom: .1, fx: { vig: .55 } }),
  // F22 — Seu Jorge: "Guilherme,..." (chocado, baixinho).
  cena(T(50, 0), T(50, 1), { fov: 32 }, (c) => { const S = sala(c, { escura: true }); return (t, k, cm) => { telaCCTV(S, t, { cena: 'conversa', key: 'c' }); fala(S.j, 'j', t, 'surpreso', soma(vivo(t, 4, .2), { lean: 10 })); poseG(S, t); rosto(S.g, null, t, 'neutro');
    caraJ(cm, k); return { vig: .7 }; }; }),
  // F23 — "...esse é o Armando": tela dividida, o Seu Mané pixelado e o Armando da revista deslizam e se encaixam — TUM.
  tela2D(T(50, 1), T(51, 0), (x, w, h, t, k) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const u = easeIO(clamp((k - .15) / .55)); const hw = w / 2;
    x.save(); x.globalAlpha = 1; x.translate(lerp(0, hw / 2, u), 0); x.beginPath(); x.rect(0, 0, hw, h); x.clip(); pixelado(x, hw, h, 'mane', 70); x.restore();
    x.save(); x.globalAlpha = lerp(1, .55, u); x.translate(lerp(hw, hw / 2, u), 0); x.beginPath(); x.rect(0, 0, hw, h); x.clip(); x.fillStyle = '#C8BEA8'; x.fillRect(0, 0, hw, h); retrato(x, hw / 2, h * .46, h / 340, { tipo: 'armando98' }); velho(x, hw, h, 9, .3); x.restore();
    if (u >= 1) { const s = h / 340, lx = w / 2 + 30 * s, ly = h * .46 + 40 * s; x.strokeStyle = '#E8201A'; x.lineWidth = 10; x.beginPath(); x.arc(lx, ly, h * .06, 0, 7); x.stroke(); } },
    { zoom: .06, fx: (t, k) => ({ vig: .6, flash: k > .7 && k < .76 ? .5 : 0 }) }),

  // F24 — "Dois anos de gravação, cento e quatro quartas-feiras": a grade volta, minúscula, contador subindo.
  tela2D(T(51, 0), T(51, 8), (x, w, h, t, k) => { const n = Math.round(lerp(4, 10, easeIO(k))); pGrade(x, w, h, n, { fase: Math.floor(t * 2) }); }, { fps: 10, zoom: .05, fx: { ...FCC, vig: .4 } }),
  // F25 — "e em todas, o homem mais rico da cidade disfarçado de velhinho": a câmera se afasta e os quadradinhos formam uma banana gigante.
  tela2D(T(51, 8), T(51, 20), (x, w, h, t, k) => { x.fillStyle = '#05070A'; x.fillRect(0, 0, w, h); const z = lerp(1.0, .55, easeIO(clamp(k * 1.3))); const cols = 26, rows = 15, cw = w / cols, ch = h / rows;
    const naBanana = (i, j) => { const u = (j + .5) / cols * 2 - 1, v = (i + .5) / rows * 2 - 1; const d = Math.hypot(u * 1.0, (v + 1.15) * 1.4); return d > .95 && d < 1.45 && v < .55 && Math.abs(u) < .92; };
    x.save(); x.translate(w / 2, h / 2); x.scale(z, z); x.translate(-w / 2, -h / 2); let cont = 0;
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { if (!naBanana(i, j)) continue; cont++; x.save(); x.translate(j * cw, i * ch); if (z > .6) pCCTV(x, cw - 2, ch - 2, { sem: true, cena: (i + j) % 3 ? 'conversa' : 'banana', k: .5, seed: i * cols + j }); else { x.fillStyle = '#2A3A2E'; x.fillRect(0, 0, cw - 2, ch - 2); }
      const am = clamp((1 - z) * 1.6); if (am > 0) { x.fillStyle = `rgba(242,210,48,${am * .85})`; x.fillRect(0, 0, cw - 2, ch - 2); } x.restore(); }
    x.restore(); }, { fps: 12, zoom: 0, fx: (t, k) => ({ vig: .5, bloom: .3 * k, bloomT: .7 }) }),
  // F26 — "conversando com a única pessoa daquele mercado que parava pra falar com ele": o Seu Mané parado, todo mundo passando reto; o Guilherme para.
  cena(T(51, 20), T(52, 0), { fov: 38 }, (c) => { const Q = quarta(c); const P = [0, 1, 2].map((i) => ator(c, pessoa(30 + i), -.1, -3 + i * 2, Math.PI));
    return (t, k, cm) => { const gk = clamp((k - .5) / .5); Q.anima(t, { emoM: gk > .2 ? 'feliz' : 'neutro', emoG: 'feliz' }); Q.g.root.visible = k > .45; P.forEach((p, i) => { const z = 3.5 - ((t * .9 + i * 1.9) % 7.5); p.place(-.15 + (i % 2) * .1, z, 0, Math.PI); p.pose(andar(t + i, { f: 1.3 })); rosto(p, null, t, 'neutro'); p.root.visible = z < 2.0 && (k < .5 || Math.abs(z - .3) > 1.4); });
      camK(cm, Q.m, k, { d: [2.6, 2.3], a: [60, 52], y: [0, 0], xlim: .65 }); return { ...GRAO, old: .35, sep: .15, sat: .9 }; }; }),

  // F27 — "E as gravações eram exatamente a prova que faltava": uma gravação com o carimbo PROVA.
  tela2D(T(52, 0), T(52, 9), (x, w, h, t, k) => { pCCTV(x, w, h, { data: 'QUA 12/11', hora: '09:40', cena: 'conversa', k: (t * .3) % 1, seed: Math.round(t * 15) }); dataCC(x, w, h, 'QUA 12/11'); prova(x, w, h, 'A PROVA QUE FALTAVA', clamp((k - .3) * 2)); }, { fps: 15, zoom: .015, fx: { ...FCC2 } }),
  // F28 — "nunca pediu nada": o Seu Mané oferece um trocado, ele recusa com as mãos.
  cena(T(52, 9), T(52, 18), { fov: 38 }, (c) => { const Q = quarta(c); const nota = new THREE.Mesh(new THREE.PlaneGeometry(.12, .06), new THREE.MeshBasicMaterial({ color: '#8AC89A', side: THREE.DoubleSide })); c.add(nota);
    return (t, k, cm) => { Q.anima(t, { mane: { shR: [80, -10], elR: 20 }, gui: { shR: [70, -30], elR: 70, shL: [70, -30], elL: 70, headY: Math.sin(t * 9) * 12 }, emoG: 'rindo' }); naMao(nota, Q.m, 'R', [0, -.04, .05]); camSeg(cm, k, [.1, 1.0, .3], [.62, 2.4, 2.6]); return { ...FCC }; }; }),
  // F29 — "nunca falou de dinheiro": os dois rindo, imitando um gol.
  cena(T(52, 18), T(52, 22), { fov: 38 }, (c) => { const Q = quarta(c); return (t, k, cm) => { Q.anima(t, { mane: { ...G.comemora, lean: 0 }, gui: G.comemora, emoM: 'rindo', emoG: 'rindo' }); camSeg(cm, k, [.1, 1.0, .3], [.62, 2.4, 2.6]); return { ...FCC }; }; }),
  // F30 — "nunca soube quem ele era": ele ajeitando o boné do velhinho.
  cena(T(52, 22), T(52, 27), { fov: 38 }, (c) => { const Q = quarta(c); return (t, k, cm) => { Q.anima(t, { gui: { shR: [150, -20], elR: 60, lean: 6 }, mane: { headX: 8 }, emoM: 'feliz', emoG: 'feliz' }); camSeg(cm, k, [.1, 1.1, .3], [.62, 2.4, 2.6]); return { ...FCC }; }; }),
  // F31 — "mostravam só um menino separando a banana menos preta do mercado": o carimbo PROVA nas três cenas.
  tela2D(T(52, 27), T(52, 33), (x, w, h, t, k) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const R = ['NUNCA PEDIU NADA', 'NUNCA FALOU DE DINHEIRO', 'NUNCA SOUBE QUEM ELE ERA']; const cw = w / 3;
    R.forEach((r, i) => { x.save(); x.translate(i * cw + 4, h * .2); pCCTV(x, cw - 8, h * .6, { cena: i === 1 ? 'banana' : 'conversa', k: (t * .3 + i * .3) % 1, seed: i + Math.round(t * 12), data: ['QUA 03/09', 'QUA 17/09', 'QUA 01/10'][i] }); x.restore();
      const e = clamp((k - i * .22) * 3); if (e > 0) { x.save(); x.translate(i * cw + cw / 2, h * .5); x.rotate(-.12); x.scale(1.6 - .6 * easeOut(e), 1.6 - .6 * easeOut(e)); x.globalAlpha = e; x.strokeStyle = '#3AF07A'; x.lineWidth = 6; x.strokeRect(-cw * .38, -h * .08, cw * .76, h * .16); txt(x, 'PROVA ✓', 0, -h * .02, h * .06, '#3AF07A', 900); txt(x, r, 0, h * .045, h * .026, '#E8FFE8', 800); x.restore(); } }); },
    { fps: 12, zoom: .05, fx: { ...FCC, cctv: .4 } }),
  // F32 — "pra um velhinho de jaqueta jeans": close (sem câmera de segurança), a mão do Guilherme entregando a banana amarelinha.
  cena(T(52, 33), T(53, 0), { fov: 30 }, (c) => { const Q = quarta(c); const b = banana(0, 1.4); c.add(b);
    return (t, k, cm) => { const u = smooth(clamp(k * 1.6)); Q.anima(t, { gui: { shR: [lerp(40, 75, u), -10], elR: lerp(60, 15, u) }, mane: { shR: [lerp(30, 70, u), 10], elR: 30 }, emoM: 'feliz', emoG: 'feliz' }); naMao(b, Q.g, 'R', [0, -.05, .04]);
      const p = b.position; cam(cm, [[0, [p.x + .1, p.y + .25, p.z + 1.1]], [1, [p.x + .05, p.y + .12, p.z + .75]]], [p.x + .1, p.y + .05, p.z], easeIO(k)); return { ...RICO, sat: 1.15, bloom: .25, focus: .8, range: .3 }; }; }),

  // F33 — "E mostravam mais uma coisa, na última quarta-feira": gravação com a data em VERMELHO.
  tela2D(T(53, 0), T(53, 8), (x, w, h, t, k) => { pCCTV(x, w, h, { data: 'QUA 23/04', hora: '09:40', cena: 'conversa', k: (t * .3) % 1, seed: Math.round(t * 15), vermelho: true }); dataCC(x, w, h, 'QUA 23/04', '#FF4A3A'); if ((t * 2) % 1 < .6) { x.fillStyle = 'rgba(216,32,26,.85)'; x.fillRect(w * .25, h * .42, w * .5, h * .14); txt(x, 'ÚLTIMA QUARTA-FEIRA', w / 2, h * .49, h * .05, '#FFFFFF', 900); } }, { fps: 15, zoom: .015, fx: { ...FCC2, tint: '#FFE4E0' } }),
  // F34 — "três semanas antes de morrer, o Seu Mané passou mal no corredor": ele se apoia na prateleira, a banana cai da mão.
  cena(T(53, 8), T(53, 16), { fov: 38 }, (c) => { const Q = quarta(c); const b = banana(.05, 1.2); c.add(b); Q.g.root.visible = false;
    return (t, k, cm) => { const u = smooth(clamp(k * 1.5)); Q.m.pose(soma(vivoS(t, 3, .2), { lean: 14 * u, shR: [80, 70], elR: 30, shL: [lerp(30, 60, u), 10], elL: 90, headX: 14 * u, tilt: 6 })); rosto(Q.m, null, t, u > .4 ? 'medo' : 'neutro', { look: [0, -.3] }); naMao(Q.sc, Q.m, 'L', [0, -.06, .02], false);
      const cai = clamp((k - .55) / .3); if (cai <= 0) naMao(b, Q.m, 'R', [0, -.04, .04]); else { b.position.set(MX - .15, lerp(1.0, .03, cai * cai), MZ + .15); b.rotation.z = cai * 2; }
      camSeg(cm, k, [MX, .9, MZ], [.6, 2.4, 2.8]); return { ...FCC, tint: '#FFE8E4' }; }; }),
  // F35 — "sentou no chão segurando o peito": no chão; um cliente passa por ele e desvia.
  cena(T(53, 16), T(53, 23), { fov: 38 }, (c) => { const Q = quarta(c); Q.g.root.visible = false; const cl = ator(c, pessoa(41), -.2, -3, 0); const b = banana(.05, 1.2); b.position.set(MX - .15, .03, MZ + .15); b.rotation.z = 2; c.add(b);
    return (t, k, cm) => { const s = smooth(clamp(k * 3)); Q.m.place(MX, MZ, 0, -Math.PI / 2 + .4); Q.m.pose(soma({ bob: -.48 * s, lean: 10, hipL: [80 * s, 18 * s], hipR: [80 * s, 18 * s], knL: 30 * s, knR: 30 * s, shR: [40, -40], elR: 100, shL: [20, 10], elL: 20, headX: 16 }, vivoS(t, 3, .3))); rosto(Q.m, null, t, 'medo', { look: [0, -.2] }); naMao(Q.sc, Q.m, 'L', [0, -.06, .02], false);
      const z = lerp(-3, 3.2, k); const dx = Math.max(0, 1 - Math.abs(z - MZ) / 1.4) * -.25; cl.place(-.35 + dx, z, 0, 0); cl.pose(andar(t, { f: 1.4 })); rosto(cl, null, t, 'neutro', { look: [.6, 0] }); camSeg(cm, k, [.1, .7, .3], [.6, 2.4, 2.8]); return { ...FCC, tint: '#FFE8E4' }; }; }),
  // F36 — "e foi o Guilherme que largou tudo": ele larga a caixa de latas, as latas rolando, e corre.
  cena(T(53, 23), T(53, 33), { fov: 36 }, (c) => { const C = corredor7(c); C.relogio.set('QUA 09:41'); const g = ator(c, GUI, -.1, -2.6, 0); const mm = ator(c, MANE, MX, MZ, -Math.PI / 2 + .4); const cx = new THREE.Group(); c.add(cx); cx.add(rb(.4, .22, .3, '#C89A5A', 0, 0, 0, { out: .004 }));
    const L = Array.from({ length: 7 }, (_, i) => { const l = lata(['milho', 'ervilha', 'tomate'][i % 3]); c.add(l); return l; });
    return (t, k, cm) => { const solta = .25; const kk = clamp((k - solta) / (1 - solta)); if (k < solta) { g.place(-.1, -2.6, 0, 0); g.pose(soma(vivo(t, 1, .3), G.carregaFrente)); rosto(g, null, t, 'surpreso', { look: [0, 0] }); naMao(cx, g, 'R', [-.12, -.05, .12], false); cx.rotation.set(0, 0, 0); }
      else { g.place(lerp(-.1, .1, kk), lerp(-2.6, -.75, easeIO(kk)), 0, 0); g.pose(andar(t, { f: 2.4, amp: 1.2 })); rosto(g, null, t, 'medo'); cx.position.set(-.1, lerp(.95, .11, clamp(kk * 4) ** 2), -2.45); cx.rotation.set(0, 0, clamp(kk * 4) * .5); }
      L.forEach((l, i) => { const q = clamp((k - solta) * 2.2); const a = -1.2 + i * .4; l.position.set(-.1 + Math.sin(a) * q * (.5 + (i % 3) * .2), .05, -2.45 + Math.cos(a) * q * (.6 + (i % 2) * .3)); l.rotation.set(Math.PI / 2, q * 6 + i, 0); l.visible = k > solta; });
      mm.pose(soma(G.sentadoChao, vivoS(t, 3, .3), { shR: [40, -40], elR: 100, headX: 14 })); rosto(mm, null, t, 'medo', { look: [-.3, -.2] }); cam(cm, [[0, [-.55, .75, 1.6]], [1, [-.5, .8, 1.4]]], [[0, [0, .55, -1.6]], [1, [0, .6, -1.0]]], easeIO(k), 0, .4); return { sat: .95 }; }; }),
  // F37 — "deu água, chamou a ambulância e segurou a mão dele": ajoelhado do lado, garrafinha, celular no ouvido.
  cena(T(53, 33), T(53, 41), { fov: 34 }, (c) => { const C = corredor7(c); C.relogio.set('QUA 09:43'); const m = ator(c, MANE, MX, MZ, -Math.PI / 2 + .4); const g = ator(c, GUI, MX - .55, MZ + .1, Math.PI / 2 - .2); const ag = garrafinha(); c.add(ag); const ce = celularB(); c.add(ce);
    return (t, k, cm) => { m.pose(soma(G.sentadoChao, vivoS(t, 3, .3), { shR: [40, -40], elR: 100, headX: 6 })); rosto(m, null, t, 'triste', { look: [-.3, 0] });
      const fase = k < .45; g.pose(soma(G.ajoelhado, vivoS(t, 1, .3), fase ? { shR: [70, 10], elR: 40, lean: 10 } : { shR: [30, 60], elR: 150, shL: [60, 10], elL: 30, headZ: 8 })); rosto(g, null, t, 'preocupado', { look: [.4, 0] });
      naMao(ag, g, 'R', [0, -.05, .03]); ag.visible = fase; naMao(ce, g, 'R', [0, -.04, .02]); ce.visible = !fase; camK(cm, g, k, { d: [2.2, 2.0], a: [-40, -30], y: [.1, .1], dx: .25, xlim: .65 }); return { sat: .9, vig: .55 }; }; }),
  // F38 — "até a maca chegar": os paramédicos com a maca; a banana esquecida no chão do corredor.
  cena(T(53, 41), T(54, 0), { fov: 36 }, (c) => { const C = corredor7(c); C.relogio.set('QUA 09:52'); const b = banana(.05, 1.2); b.position.set(.1, .03, 1.4); b.rotation.set(0, .7, 2); c.add(b); const P = [0, 1].map((i) => ator(c, PARAMEDICO, -.3 + i * .6, -1, Math.PI));
    const maca = new THREE.Group(); c.add(maca); maca.add(rb(.6, .08, 1.8, '#F4F6F8', 0, .78, 0, { out: .005 })); for (const [x, z] of [[-.25, -.8], [.25, -.8], [-.25, .8], [.25, .8]]) maca.add(cyl(.02, .02, .74, '#9AA4AE', x, .38, z, { seg: 6 }));
    return (t, k, cm) => { const z = lerp(-1.4, -4.2, easeIO(k)); maca.position.set(0, 0, z); P.forEach((p, i) => { p.place(-.3 + i * .6, z + (i ? -1.1 : 1.1), 0, Math.PI); p.pose(soma(andar(t + i, { f: 1.4 }), { shR: [40, 10], elR: 30, shL: [40, 10], elL: 30 })); rosto(p, null, t, 'neutro'); });
      cam(cm, [[0, [.15, .25, 2.6]], [1, [.1, .2, 2.4]]], [[0, [0, .4, -.5]], [1, [.1, .2, 1.4]]], easeIO(k)); return { sat: .75, focus: lerp(3.0, 1.0, k), range: .6 }; }; }),

  // F39 — Guilherme: "Eu lembro disso, eu achei que ele tinha só baixado a pressão" (a luz do monitor no rosto, lágrima).
  cena(T(54, 0), T(54, 12), { fov: 34 }, (c) => { const S = sala(c, { escura: true }); return (t, k, cm) => { telaCCTV(S, t, { cena: 'chao', key: 'x' }); poseJ(S, t); rosto(S.j, null, t, 'triste'); poseG(S, t); fala(S.g, 'g', t, 'triste', sentado(soma(vivoS(t, 1, .2), { lean: 10 })), 1, { lagrima: smooth(clamp(k * 1.5)) });
    caraG(cm, k, -.05); return { vig: .7 }; }; }),
  // F40 — "ele nunca mais voltou": na tela, pausado, o Seu Mané na maca acenando fraco.
  cena(T(54, 12), T(55, 0), { fov: 30 }, (c) => { const S = sala(c, { escura: true }); return (t, k, cm) => { S.S.monitor.paint('pz', (x, w, h) => { pCCTV(x, w, h, { cena: 'vazio', data: 'QUA 23/04', hora: '09:52', seed: 3, vermelho: true }); x.fillStyle = '#B8D0BE'; x.fillRect(w * .32, h * .62, w * .36, h * .08); x.fillStyle = '#6A8A74'; x.beginPath(); x.roundRect(w * .44, h * .44, w * .1, h * .18, 8); x.fill(); x.fillStyle = '#C8DCCC'; x.beginPath(); x.arc(w * .49, h * .38, h * .06, 0, 7); x.fill(); x.fillRect(w * .55, h * .36, w * .02, h * .1); txt(x, '❚❚', w * .5, h * .12, h * .1, '#E8FFE8', 900); });
    S.g.root.visible = false; S.j.root.visible = false; cam(cm, [[0, [-.1, 1.1, -.4]], [1, [-.1, 1.07, -.55]]], [[0, [-.1, 1.06, -.92]], [1, [-.1, 1.06, -.92]]], easeIO(k)); return { vig: .75 }; }; }),

  // F41 — "As gravações foram parar na mão da delegada no mesmo dia": o pendrive deslizando pela mesa.
  cena(T(55, 0), T(55, 11), { fov: 30, bg: '#0E0C10' }, (c) => { mesaEscura(c, '#3A3036', '#FFE8C8'); const p = pendrive(); c.add(p); p.scale.setScalar(2.2);
    return (t, k, cm) => { const u = easeOut(clamp(k * 1.6)); p.position.set(lerp(-.5, 0, u), .02, lerp(.25, 0, u)); p.rotation.y = lerp(1.2, .3, u); cam(cm, [[0, [.35, .3, .45]], [1, [.2, .22, .32]]], [p.position.x * .5, .02, 0], easeIO(k)); return { vig: .6 }; }; }),
  // F42 — "junto com o laudo do hospital, que mostrava que o Armando morreu de problema no coração": o laudo, LUPA em CAUSA: CARDÍACA — NATURAL.
  tela2D(T(55, 11), T(55, 23), (x, w, h, t, k) => { x.fillStyle = '#1E2228'; x.fillRect(0, 0, w, h); const pw = h * .72, ph = h * .96, px = (w - pw) / 2, py = h * .02;
    const papel = () => { x.fillStyle = '#FAFAF6'; x.fillRect(px, py, pw, ph); x.fillStyle = '#2E6FB8'; x.fillRect(px, py, pw, ph * .07); txt(x, 'HOSPITAL SÃO LUCAS', w / 2, py + ph * .035, ph * .03, '#FFFFFF', 800); txt(x, 'LAUDO MÉDICO', w / 2, py + ph * .13, ph * .05, '#1A1A1E', 900);
      txt(x, 'PACIENTE: ARMANDO VITORINO, 80', px + pw * .08, py + ph * .22, ph * .028, '#3A3A44', 700, 'left'); x.fillStyle = '#A0A0A8'; for (let i = 0; i < 9; i++) x.fillRect(px + pw * .08, py + ph * (.28 + i * .035), pw * (.6 + (i % 3) * .1), 4);
      x.fillStyle = '#FFF4C0'; x.fillRect(px + pw * .06, py + ph * .64, pw * .88, ph * .08); txt(x, 'CAUSA: CARDÍACA — NATURAL', w / 2, py + ph * .68, ph * .04, '#1A1A1E', 900); txt(x, 'internado: 21 dias · quarto particular', w / 2, py + ph * .78, ph * .028, '#5A5A64', 600); };
    papel(); const u = easeIO(clamp(k * 1.6)); const lx = lerp(px + pw * .3, w / 2, u), ly = lerp(py + ph * .3, py + ph * .68, u), R = h * .14;
    x.save(); x.beginPath(); x.arc(lx, ly, R, 0, 7); x.clip(); x.translate(lx, ly); x.scale(1.7, 1.7); x.translate(-lx, -ly); papel(); x.restore(); x.strokeStyle = '#D8201A'; x.lineWidth = 12; x.beginPath(); x.arc(lx, ly, R, 0, 7); x.stroke(); x.lineWidth = 22; x.lineCap = 'round'; x.beginPath(); x.moveTo(lx + R * .72, ly + R * .72); x.lineTo(lx + R * 1.5, ly + R * 1.5); x.stroke(); },
    { zoom: .06, fx: { vig: .55 } }),
  // F43 — "sozinho num quarto particular": o quarto enorme e vazio, a cadeira de visita intocada.
  cena(T(55, 23), T(55, 31), { fov: 40 }, (c) => { const Q = quartoHospital(c); return (t, k, cm) => { cam(cm, [[0, [2.6, 1.7, 3.2]], [1, [2.0, 1.5, 2.4]]], [[0, [-.6, .9, -1.6]], [1, [1.2, .7, -1.3]]], easeIO(k)); return { ...CINZA, sat: .5, vig: .6 }; }; }),
  // F44 — "e que nas três semanas internado": a delegada assistindo, a cara fechada amolecendo.
  cena(T(55, 31), T(55, 40), { fov: 34 }, (c) => { const D = salaDel(c); return (t, k, cm) => { D.sc.paint('d' + Math.round(t * 8), (x, w, h) => pCCTV(x, w, h, { cena: 'chao', k: .5, seed: Math.round(t * 8), sem: true })); D.d.pose(sentado(soma(vivoS(t, 2, .2), { shR: [40, 10], elR: 80, shL: [40, 10], elL: 80, lean: 8 })));
    rosto(D.d, null, t, k < .5 ? 'bravo' : 'triste', { look: [0, -.3] }); camK(cm, D.d, k, { d: [2.1, 1.9], a: [-20, -12], y: [0, 0] }); return { sat: .85, vig: .6 }; }; }),
  // F45 — "só uma pessoa ligou perguntando por ele, um repositor que deu o nome no balcão da recepção": o registro da recepção, uma linha só.
  tela2D(T(55, 40), T(55, 54), (x, w, h, t, k) => { x.fillStyle = '#E8ECF0'; x.fillRect(0, 0, w, h); x.fillStyle = '#2E6FB8'; x.fillRect(0, 0, w, h * .12); txt(x, 'RECEPÇÃO · LIGAÇÕES · QUARTO 12', w / 2, h * .06, h * .045, '#FFFFFF', 800);
    for (let i = 0; i < 8; i++) { const y = h * (.2 + i * .09); x.fillStyle = i % 2 ? '#F4F6F8' : '#FFFFFF'; x.fillRect(w * .06, y, w * .88, h * .08); txt(x, String(i + 1).padStart(2, '0'), w * .09, y + h * .04, h * .03, '#8A94A0', 700); if (i > 0) { x.fillStyle = '#C8CED6'; x.fillRect(w * .15, y + h * .037, w * .7, 3); } }
    const e = clamp((k - .15) * 4); const s = 'GUILHERME — REPOSITOR — PERGUNTOU DO SEU MANÉ'; x.save(); x.font = `800 ${h * .033}px Inter`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#1A3A8A'; x.fillText(s.slice(0, Math.round(s.length * e)), w * .15, h * .24); x.restore();
    if (k > .55) { x.strokeStyle = '#D8201A'; x.lineWidth = 6; x.strokeRect(w * .055, h * .195, w * .89, h * .09); } }, { zoom: .03, pan: [0, .15], fx: { vig: .45 } }),
  // F46 — "e nunca soube que estava ligando pro dono da empresa": lembrança — ele no fundo do corredor, de colete, com o celular no ouvido.
  cena(T(55, 54), T(56, 0), { fov: 36 }, (c) => { const C = corredor7(c); const g = ator(c, GUI, .1, -3.2, Math.PI - .3); const ce = celularB(); c.add(ce);
    return (t, k, cm) => { fala(g, 'g', t, 'preocupado', soma(vivo(t, 1, .3), { shR: [30, 60], elR: 150, headZ: 8, headX: 10 })); naMao(ce, g, 'R', [0, -.04, .02]); camK(cm, g, k, { d: [2.6, 2.2], a: [20, 10], y: [0, 0], xlim: .65 }); return { ...GRAO }; }; }),

  // F47 — "A investigação foi arquivada": o carimbo ARQUIVADO batendo no processo.
  cena(T(56, 0), T(56, 4), { fov: 30, bg: '#0E0C10' }, (c) => { mesaEscura(c, '#3A3036', '#FFE8C8'); const pr = tela(.3, .4, 512, false); pr.rotation.x = -Math.PI / 2; pr.position.y = .003; c.add(pr); const cb = carimbo('#C8302A'); c.add(cb); cb.scale.setScalar(2.2);
    return (t, k, cm) => { const bate = k > .4; pr.paint(bate ? 'a' : 'p', (x, w, h) => { x.fillStyle = '#FAF6EC'; x.fillRect(0, 0, w, h); txt(x, 'INQUÉRITO POLICIAL', w / 2, h * .08, h * .045, '#1A1A1E', 900); txt(x, 'Investigado: Guilherme Santos', w / 2, h * .16, h * .03, '#3A3A44', 700); x.fillStyle = '#A0A0A8'; for (let i = 0; i < 12; i++) x.fillRect(w * .1, h * (.24 + i * .045), w * (.6 + (i % 3) * .1), 4);
      if (bate) { x.save(); x.translate(w / 2, h * .62); x.rotate(-.25); x.strokeStyle = '#C8302A'; x.lineWidth = 10; x.strokeRect(-w * .38, -h * .07, w * .76, h * .14); txt(x, 'ARQUIVADO', 0, 0, h * .085, '#C8302A', 900); x.restore(); } });
      const d = k < .4 ? 1 - smooth(k / .4) : smooth(clamp((k - .5) / .3)); cb.position.set(0, .02 + d * .35, .02); cam(cm, [[0, [.05, .7, .4]], [1, [.03, .62, .32]]], [0, 0, 0], easeIO(k)); return { vig: .6, flash: k > .4 && k < .45 ? .25 : 0 }; }; }),
  // F48 — "as contas foram liberadas": o contador descongelando, o gelo quebrando e o número voltando verde.
  tela2D(T(56, 4), T(56, 8), (x, w, h, t, k) => { const gelo = 1 - smooth(clamp((k - .2) / .4)); x.fillStyle = '#05100A'; x.fillRect(0, 0, w, h); if (gelo > 0) { x.fillStyle = `rgba(20,50,90,${gelo})`; x.fillRect(0, 0, w, h); }
    const v = 4327218902 + (gelo < .5 ? Math.floor(t * 9e5) % 9e6 : 0); txt(x, 'SALDO', w / 2, h * .3, h * .06, gelo > .5 ? '#8AB8E0' : '#6AB88A', 800); txt(x, 'R$ ' + v.toLocaleString('pt-BR') + ',00', w / 2, h * .5, h * .1, gelo > .5 ? '#9AD8FF' : '#3AF07A', 900);
    if (gelo > 0) for (let i = 0; i < 24; i++) { const a = i * 2.4, d = (1 - gelo) * w * .5 * (.5 + (i % 5) * .15); x.fillStyle = `rgba(220,245,255,${gelo})`; x.save(); x.translate(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d * .6); x.rotate(a); x.fillRect(-14, -6, 28, 12); x.restore(); }
    if (k > .6) { x.save(); x.translate(w / 2, h * .74); x.rotate(-.05); x.strokeStyle = '#3AF07A'; x.lineWidth = 6; x.strokeRect(-w * .16, -h * .06, w * .32, h * .12); txt(x, 'LIBERADA', 0, 0, h * .06, '#3AF07A', 900); x.restore(); } },
    { zoom: .08, fx: (t, k) => ({ bloom: .35, bloomT: .6, vig: .6, flash: k > .2 && k < .25 ? .3 : 0 }) }),
  // F49 — "e o Ricardo foi visto saindo da delegacia sem falar com ninguém": descendo a escada de óculos escuros, repórteres em volta, flashes.
  cena(T(56, 8), T(57, 0), { fov: 40 }, (c) => { const D = delegacia(c); const r = ator(c, RICARDO_OC, 0, -2.0, 0); const R = [[-1.4, 1.6], [-.8, 2.2], [.8, 2.5], [1.6, 2.6], [.1, 2.8]].map(([x, z], i) => { const p = ator(c, REPORTER(i + 3), x, z, Math.atan2(-x, -1 - z)); const o = i % 2 ? maquinaFoto() : microfone(['#C8302A', '#2E6FB8', '#F2C230'][i % 3]); c.add(o); return { p, o, i }; });
    const yDe = (z) => { const i = Math.round((.3 - z) / .5); return i >= 0 && i <= 5 ? .2 + .2 * i : (i > 5 ? 1.2 : 0); };
    return (t, k, cm) => { const z = lerp(-2.1, .4, easeIO(k)); r.place(0, z, yDe(z), 0); r.pose(soma(andar(t, { f: 1.2, amp: .5 }), { headX: 6 })); rosto(r, null, t, 'bravo', { look: [0, -.2] });
      R.forEach(({ p, o, i }) => { p.pose(soma(vivo(t, i + 10, .5), i % 2 ? { shR: [95, 6], elR: 60, shL: [95, -6], elL: 60 } : { shR: [100 + Math.sin(t * 3 + i) * 6, 8], elR: 15, lean: 10 })); rosto(p, null, t, 'surpreso'); naMao(o, p, 'R', i % 2 ? [0, -.04, .06] : [0, -.06, .05], false); o.rotation.set(i % 2 ? 0 : -Math.PI / 2 + .3, p.root.rotation.y, 0); });
      cam(cm, [[0, [2.6, 1.7, 5.2]], [1, [2.9, 1.55, 1.9]]], [[0, [0, 2.2, -1.6]], [1, [0, 1.2, .3]]], easeIO(k)); const f = (t * 3.1) % 1; return { flash: f < .06 ? .25 : 0, sat: .9 }; }; }),
];
