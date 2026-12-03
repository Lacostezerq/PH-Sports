// ATO H — o Ricardo e o final (falas 64 a 73): a ligação, a madrugada na salinha, a banana pro filho, VENDIDA, de volta ao corredor 7, o novo "Seu Mané", a pergunta e o inscreva-se.
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, vivoS, andar, sentar, clamp, lerp, easeIO, easeOut, smooth, mesaEscura, G, RICO, CCTV, GRAO, tela2D, camK, ajoelhaLata } from './bil_comum.js';
import { GUI, GUI_MOLETOM, GUI_DISF, MANE, MAE, TIAGO_CASA, RICARDO, RICARDO_NOITE, REPOSITORA, pessoa } from './bil_elenco.js';
import { corredor7, entradaMercado, salinha, cobertura, casaAntiga, escritorioAdv, mansaoFachada, caixaSala, banana, lata } from './bil_lugares.js';
import { celularB, placaVendida, documento, retrato, velho, pCCTV, txt } from './bil_pecas.js';
import { pCel } from './bil_extra.js';
import { tela } from './objetos.js';
import { rb, bx, cyl, sph, luzToon } from './motor/toon.js';
import { sentado } from './cf.js';

const FCC = { ...CCTV, sat: .55 };
const fim = 680;
// ---------- cobertura de noite: o Ricardo de pé olhando a cidade
function cob(c) { const C = cobertura(c); const r = ator(c, RICARDO_NOITE, 0, -3.4, Math.PI); const ce = celularB(); c.add(ce); return { C, r, ce }; }
// ---------- salinha escura: o Ricardo na cadeira rasgada, de frente pro monitor
function salaR(c) { const S = salinha(c, { escura: true }); S.glow.intensity = .7; const r = ator(c, RICARDO_NOITE, -.1, -.1, Math.PI); sentar(r, -.1, -.1, Math.PI, .5); return { S, r }; }
const telaR = (S, t, o = {}) => S.monitor.paint('r' + (o.key || '') + Math.round(t * 8), (x, w, h) => pCCTV(x, w, h, { k: (t * .3) % 1, seed: Math.round(t * 8), cena: 'conversa', ...o }));
const caraR = (cm, k, d = 0) => cam(cm, [[0, [.32 + d, 1.32, -.82]], [1, [.24 + d, 1.3, -.76]]], [[0, [-.4, 1.22, .0]], [1, [-.4, 1.22, .0]]], easeIO(k));
// ---------- corredor 7 numa quarta (o Seu Mané e o Guilherme, câmera de segurança)
function quarta(c) { const C = corredor7(c); C.relogio.set('QUA 09:40'); const g = ator(c, GUI, -.3, .3, Math.PI / 2 - .45); const m = ator(c, MANE, .52, .35, -Math.PI / 2 + .4); return { C, g, m }; }
const camSeg = (cm, k) => cam(cm, [[0, [.62, 2.4, 2.6]], [1, [.62, 2.4, 2.6]]], [[0, [.1, 1.0, .3]], [1, [.1, 1.0, .3]]], k, 0, 0);
/** Cartela de filme mudo. */
function cartela(x, w, h, L, k) { x.fillStyle = '#0A0A0A'; x.fillRect(0, 0, w, h); x.strokeStyle = '#D8D0C0'; x.lineWidth = 4; x.strokeRect(w * .1, h * .14, w * .8, h * .72); x.strokeRect(w * .115, h * .165, w * .77, h * .67);
  x.globalAlpha = easeOut(clamp(k * 4)); L.forEach((s, i) => txt(x, s, w / 2, h * (.5 + (i - (L.length - 1) / 2) * .13), h * .075, '#F0E8D8', 800, 'center', 'Fraunces')); x.globalAlpha = 1; velho(x, w, h, 13, .2); }

export const ATO_H = [
  // H1 — "Uma semana depois, o Ricardo Vitorino": sozinho na cobertura enorme e vazia, de noite, a cidade acesa.
  cena(T(64, 0), T(64, 6), { fov: 40 }, (c) => { const R = cob(c); R.ce.visible = false; return (t, k, cm) => { R.r.pose(soma(vivo(t, 4, .3), G.maosBolso)); rosto(R.r, null, t, 'triste');
    cam(cm, [[0, [-2.4, 2.1, 1.4]], [1, [-1.6, 1.8, .4]]], [[0, [0, 1.3, -3.4]], [1, [0, 1.4, -3.4]]], easeIO(k)); return { vig: .6, bloom: .3, bloomT: .7 }; }; }),
  // H2 — "recebeu uma ligação de um número desconhecido": o celular tocando.
  tela2D(T(64, 6), T(64, 13), (x, w, h, t) => { x.fillStyle = '#0A0C18'; x.fillRect(0, 0, w, h); const vb = Math.sin(t * 60) * 6 * ((t * 1.5) % 1 < .5 ? 1 : 0); x.save(); x.translate(w / 2 + vb, h / 2); x.rotate(-.05);
    const pw = h * .42, ph = h * .84; x.fillStyle = '#1B1A20'; x.beginPath(); x.roundRect(-pw / 2 - 12, -ph / 2 - 12, pw + 24, ph + 24, 30); x.fill(); x.save(); x.translate(-pw / 2, -ph / 2); pCel(x, pw, ph, { chamada: 'NÚMERO DESCONHECIDO' }); x.restore(); x.restore();
    const a = (t * 1.5) % 1; x.strokeStyle = `rgba(120,220,160,${1 - a})`; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h / 2, h * (.45 + a * .2), 0, 7); x.stroke(); }, { fps: 30, zoom: .06, fx: { vig: .65, bloom: .3 } }),
  // H3 — "e ouviu do outro lado a voz do menino que ele tinha acusado de assassinato": ele atende, de costas, a cidade na frente.
  cena(T(64, 13), T(65, 0), { fov: 34 }, (c) => { const R = cob(c); return (t, k, cm) => { const u = smooth(clamp(k * 3)); R.r.pose(soma(vivo(t, 4, .2), { shR: [lerp(10, 30, u), lerp(10, 60, u)], elR: lerp(20, 150, u), headZ: 8 * u, shL: [-8, 16], elL: 30 })); rosto(R.r, null, t, 'surpreso'); naMao(R.ce, R.r, 'R', [0, -.04, .02]);
    cam(cm, [[0, [1.1, 1.75, -.4]], [1, [.95, 1.7, -.9]]], [[0, [-.1, 1.4, -4.2]], [1, [-.1, 1.4, -4.2]]], easeIO(k)); return { vig: .65, bloom: .3, bloomT: .7 }; }; }),
  // H4 — Guilherme: "Ricardo, eu tenho dois anos de gravação do teu pai falando de você toda quarta-feira": na salinha, no escuro, ao telefone.
  cena(T(65, 0), T(65, 15), { fov: 34 }, (c) => { const S = salinha(c, { escura: true }); S.glow.intensity = .7; const g = ator(c, GUI_MOLETOM, -.1, -.1, Math.PI); sentar(g, -.1, -.1, Math.PI, .5); const ce = celularB(); c.add(ce);
    return (t, k, cm) => { S.monitor.paint('g' + Math.round(t * 8), (x, w, h) => pCCTV(x, w, h, { k: (t * .3) % 1, seed: Math.round(t * 8), cena: 'conversa' })); fala(g, 'g', t, 'neutro', sentado(soma(vivoS(t, 1, .2), { shR: [30, 60], elR: 150, headZ: 8, lean: 6 }))); naMao(ce, g, 'R', [0, -.04, .02]);
      caraR(cm, k); return { vig: .7 }; }; }),
  // H5 — "...você quer ver?": o Ricardo vira o rosto pra câmera, surpreso.
  cena(T(65, 15), T(66, 0), { fov: 32 }, (c) => { const R = cob(c); return (t, k, cm) => { const u = smooth(clamp(k * 2)); R.r.place(0, -3.4, 0, Math.PI + u * 2.6); R.r.pose(soma(vivo(t, 4, .2), { shR: [30, 60], elR: 150, headZ: 8 })); rosto(R.r, null, t, 'surpreso', { look: [0, 0] }); naMao(R.ce, R.r, 'R', [0, -.04, .02]);
    camK(cm, R.r, k, { d: [1.7, 1.5], a: [0, 0], y: [0, 0] }); return { vig: .6, bloom: .25, bloomT: .7 }; }; }),

  // H6 — "E o Ricardo, que tinha ficado vinte anos sem falar com o pai": a foto rasgada entre os dois — 20 ANOS SEM SE FALAR.
  tela2D(T(66, 0), T(66, 13), (x, w, h, t, k) => { x.fillStyle = '#1A140E'; x.fillRect(0, 0, w, h); const ab = easeIO(clamp(k * 1.4)) * w * .08;
    for (const [lado, tipo] of [[-1, 'armando98'], [1, 'ricardo']]) { x.save(); x.translate(w / 2 + lado * (w * .16 + ab), h * .48); x.rotate(lado * .04); x.fillStyle = '#E8DCC0'; x.fillRect(-w * .16, -h * .36, w * .32, h * .72); x.beginPath(); x.rect(-w * .15, -h * .34, w * .3, h * .6); x.clip(); x.fillStyle = '#C8BEA8'; x.fillRect(-w * .15, -h * .34, w * .3, h * .6); retrato(x, 0, -h * .02, h / 400, { tipo }); x.restore(); }
    velho(x, w, h, 21, .35); const e = easeOut(clamp((k - .35) * 3)); x.globalAlpha = e; txt(x, '20 ANOS SEM SE FALAR', w / 2, h * .92, h * .065, '#F4E8D8', 900); x.globalAlpha = 1; }, { zoom: .08, fx: { ...GRAO, old: .6 } }),
  // H7 — "passou uma madrugada inteira numa salinha de câmeras": de terno, gravata afrouxada, na cadeira rasgada, o rosto iluminado pela tela.
  cena(T(66, 13), T(66, 21), { fov: 34 }, (c) => { const R = salaR(c); return (t, k, cm) => { telaR(R.S, t); R.r.pose(sentado(soma(vivoS(t, 4, .2), { lean: 8 }))); rosto(R.r, null, t, 'triste', { look: [0, -.1] });
    cam(cm, [[0, [1.35, 1.55, -.8]], [1, [1.2, 1.45, -.7]]], [[0, [-.4, 1.1, .0]], [1, [-.35, 1.15, .0]]], easeIO(k)); return { vig: .7 }; }; }),
  // H8 — a madrugada passando: o relógio correndo 23:00 → 05:00.
  tela2D(T(66, 21), T(66, 27), (x, w, h, t, k) => { x.fillStyle = '#070912'; x.fillRect(0, 0, w, h); const min = Math.floor(lerp(23 * 60, 29 * 60, easeIO(k))); const hh = String(Math.floor(min / 60) % 24).padStart(2, '0'), mm = String(min % 60).padStart(2, '0');
    x.save(); x.shadowColor = '#4AA8FF'; x.shadowBlur = 30; x.font = `700 ${h * .26}px 'IBM Plex Mono'`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#8AC8FF'; x.fillText(`${hh}:${mm}`, w / 2, h * .5); x.restore();
    const cor = Math.round(lerp(0, 60, clamp((k - .6) * 2.5))); x.fillStyle = `rgba(255,170,90,${cor / 255})`; x.fillRect(0, h * .85, w, h * .15); }, { fps: 24, zoom: .08, fx: { bloom: .45, bloomT: .5, vig: .6 } }),
  // H9 — "assistindo o Armando, disfarçado de velhinho, contando pro repositor que o filho dele era...": na gravação, o Seu Mané apontando pra cima, orgulhoso.
  cena(T(66, 27), T(66, 35), { fov: 40 }, (c) => { const Q = quarta(c); return (t, k, cm) => { const u = smooth(clamp(k * 2)); Q.m.pose(soma(vivoS(t, 3, .4), { shR: [lerp(60, 165, u), 10], elR: lerp(60, 10, u), headX: -8 * u, lean: -4 })); rosto(Q.m, 'sm', t, 'rindo', { look: [-.3, .2] });
    Q.g.pose(soma(vivoS(t, 1, .4), { lean: 2 })); rosto(Q.g, null, t, 'feliz', { look: [.3, 0] }); camSeg(cm, k); return { ...FCC }; }; }),
  // H10 — cartela de filme mudo: "MEU FILHO É O CARA MAIS INTELIGENTE QUE EU CONHEÇO".
  tela2D(T(66, 35), T(66, 42), (x, w, h, t, k) => cartela(x, w, h, ['"MEU FILHO É O CARA', 'MAIS INTELIGENTE', 'QUE EU CONHEÇO"'], k), { zoom: .05, fx: { ...GRAO, old: .9 } }),
  // H11 — "e que se arrependia": outra gravação, o Seu Mané olhando pro chão.
  cena(T(66, 42), T(66, 47), { fov: 40 }, (c) => { const Q = quarta(c); return (t, k, cm) => { Q.m.pose(soma(vivoS(t, 3, .3), { lean: 6, headX: 26, shR: [20, 10], elR: 40, shL: [20, 10], elL: 40 })); rosto(Q.m, null, t, 'triste', { look: [0, -.6] });
    Q.g.pose(soma(vivoS(t, 1, .3), { headX: 8 })); rosto(Q.g, null, t, 'preocupado', { look: [.3, -.1] }); camSeg(cm, k); return { ...FCC }; }; }),
  // H12 — cartela: "NUNCA FALEI ISSO PRA ELE".
  tela2D(T(66, 47), T(67, 0), (x, w, h, t, k) => cartela(x, w, h, ['"NUNCA FALEI', 'ISSO PRA ELE"'], k), { zoom: .05, fx: { ...GRAO, old: .9 } }),
  // H13 — Ricardo: "Ele nunca me falou isso" (chorando, baixo, a primeira lágrima, o relógio de ouro na mão).
  cena(T(67, 0), T(68, 0), { fov: 32 }, (c) => { const R = salaR(c); return (t, k, cm) => { telaR(R.S, t, { key: 'z' }); fala(R.r, 'r', t, 'triste', sentado(soma(vivoS(t, 4, .2), { lean: 10, shR: [40, 10], elR: 90 })), 1, { lagrima: .4 + .6 * smooth(k) });
    caraR(cm, k, -.05); return { vig: .72 }; }; }),
  // H14 — Guilherme: "Ele falava toda quarta" (encostado no batente, com uma banana na mão — entrega pro Ricardo).
  cena(T(68, 0), T(69, 4), { fov: 36 }, (c) => { const R = salaR(c); const g = ator(c, GUI, 1.1, .5, -Math.PI / 2 - .4); const b = banana(0, 1.3); c.add(b);
    return (t, k, cm) => { telaR(R.S, t, { key: 'b' }); const u = smooth(clamp((k - .3) / .5)); g.place(lerp(1.1, .55, u), lerp(.5, .2, u), 0, -Math.PI / 2 - .4); g.pose(soma(vivo(t, 1, .2), { shR: [lerp(20, 70, u), -10], elR: lerp(80, 15, u) })); fala(g, 'g', t, 'feliz', soma(vivo(t, 1, .2), { shR: [lerp(20, 70, u), -10], elR: lerp(80, 15, u) }));
      R.r.pose(sentado(soma(vivoS(t, 4, .2), { shR: [lerp(20, 60, u), -20], elR: 40, headY: -30 }))); rosto(R.r, null, t, 'triste', { look: [.6, .1], lagrima: 1 }); naMao(b, g, 'R', [0, -.05, .04]);
      cam(cm, [[0, [-.95, 1.45, 1.3]], [1, [-.85, 1.4, 1.1]]], [[0, [.4, 1.05, .0]], [1, [.3, 1.0, .0]]], easeIO(k)); return { vig: .65, bloom: .2 }; }; }),

  // H15 — "O Guilherme continuou bilionário, mas vendeu a mansão": a placa VENDIDA na frente da mansão.
  cena(T(69, 4), T(69, 8), { fov: 38 }, (c) => { const F = mansaoFachada(c); const p = placaVendida(); p.position.set(1.2, 0, 5.2); p.rotation.y = -.25; c.add(p);
    return (t, k, cm) => { const e = easeOut(clamp(k * 3)); p.position.y = (1 - e) * 1.2; cam(cm, [[0, [3.2, 1.3, 9.0]], [1, [2.7, 1.2, 8.0]]], [[0, [.6, 1.3, 3.0]], [1, [.9, 1.2, 4.6]]], easeIO(k)); return { sat: .9 }; }; }),
  // H16 — "devolveu metade da empresa pro Ricardo": o aperto de mão por cima do documento.
  cena(T(69, 8), T(69, 14), { fov: 36 }, (c) => { const E = escritorioAdv(c); const g = ator(c, GUI, .55, -.6, -Math.PI / 2); const r = ator(c, RICARDO, -.55, -.6, Math.PI / 2); const d = documento('CONTRATO', { nome: '50% — RICARDO VITORINO' }); c.add(d); d.position.set(0, .81, -.6); d.rotation.x = -Math.PI / 2;
    return (t, k, cm) => { const u = smooth(clamp(k * 2)); const ap = { shR: [lerp(10, 55, u), -6], elR: lerp(30, 20, u) }; g.pose(soma(vivo(t, 1, .2), ap, { shR: [lerp(10, 55, u) + Math.sin(t * 9) * 4 * u, -6] })); r.pose(soma(vivo(t, 4, .2), ap, { shR: [lerp(10, 55, u) + Math.sin(t * 9) * 4 * u, -6] }));
      rosto(g, null, t, 'feliz'); rosto(r, null, t, 'feliz', { lagrima: .3 }); cam(cm, [[0, [.2, 1.6, 1.6]], [1, [.1, 1.5, 1.2]]], [[0, [0, 1.0, -.6]], [1, [0, 1.05, -.6]]], easeIO(k)); return { sat: 1.0, bloom: .15 }; }; }),
  // H17 — "e com o resto fez uma coisa que ninguém entendeu": o contador de dinheiro caindo pela metade — 50% → RICARDO.
  tela2D(T(69, 14), T(69, 24), (x, w, h, t, k) => { x.fillStyle = '#05100A'; x.fillRect(0, 0, w, h); const v = Math.round(lerp(4333977902, 2166988951, easeIO(clamp((k - .15) / .5)))); txt(x, 'SALDO', w / 2, h * .3, h * .06, '#6AB88A', 800); txt(x, 'R$ ' + v.toLocaleString('pt-BR') + ',00', w / 2, h * .48, h * .1, '#3AF07A', 900);
    if (k > .5) { const e = easeOut(clamp((k - .5) * 3)); x.globalAlpha = e; x.fillStyle = '#1A3A26'; x.fillRect(w * .3, h * .62, w * .4, h * .13); txt(x, '50% → RICARDO', w / 2, h * .685, h * .06, '#E8FFE8', 900); x.globalAlpha = 1; } }, { fps: 30, zoom: .08, fx: { bloom: .35, bloomT: .6, vig: .6 } }),
  // H18 — "voltou a trabalhar": no vestiário, ele veste o colete verde de novo e ajeita o crachá.
  cena(T(69, 24), T(69, 27), { fov: 36 }, (c) => { luzToon(c, { r: 6, pos: [1, 4, 3], ki: 1.0, hemi: 1.0 }); c.add(new THREE.AmbientLight('#FFF4E4', .4)); const gr = new THREE.Group(); c.add(gr); caixaSala(gr, 4, 4, 2.6, ['ceramica', '#D8DCE0', '#C0C4C8'], '#E0E4E8', { frente: false });
    for (let i = 0; i < 6; i++) { gr.add(rb(.5, 1.9, .5, '#6A8A9A', -1.25 + i * .5, .95, -1.75, { out: .006 })); gr.add(bx(.04, .2, .02, '#2A3A44', -1.12 + i * .5, 1.2, -1.49)); }
    const g = ator(c, GUI, 0, -.6, 0); return (t, k, cm) => { const u = smooth(clamp(k * 2)); g.pose(soma(vivo(t, 1, .3), { shR: [lerp(30, 80, u), 40], elR: lerp(60, 120, u), headX: 18 * u })); rosto(g, null, t, 'feliz', { look: [0, -.4 * u] });
      cam(cm, [[0, [.6, 1.4, 1.4]], [1, [.4, 1.35, 1.0]]], [[0, [0, 1.1, -.6]], [1, [0, 1.15, -.6]]], easeIO(k)); return { sat: 1.0 }; }; }),
  // H19 — "no corredor sete": ajoelhado arrumando lata de milho, o mesmo enquadramento da primeira cena.
  cena(T(69, 27), T(70, 0), { fov: 40 }, (c) => { const C = corredor7(c); C.relogio.set('TER 10:15'); const g = ator(c, GUI, -.42, .15, -Math.PI / 2); const lt = lata('milho'); c.add(lt);
    return (t, k, cm) => { g.pose(ajoelhaLata(t, 1)); rosto(g, null, t, 'feliz', { look: [0, -.2] }); naMao(lt, g, 'R', [0, -.1, .04], false); lt.rotation.set(0, 0, 0);
      cam(cm, [[0, [.45, 1.3, 3.6]], [1, [.3, 1.15, 2.4]]], [[0, [-.42, .8, -.35]], [1, [-.42, .75, .15]]], easeIO(k)); return { sat: 1.05, bloom: .15 }; }; }),

  // H20 — "Só que agora, toda quarta de manhã": o relógio do mercado — QUA 09:40.
  cena(T(70, 0), T(70, 6), { fov: 30 }, (c) => { const C = corredor7(c); C.relogio.set('QUA 09:40'); return (t, k, cm) => { cam(cm, [[0, [.35, 2.2, -4.6]], [1, [.15, 2.3, -5.6]]], [[0, [0, 2.35, -6.93]], [1, [0, 2.35, -6.93]]], easeIO(k)); return { bloom: .35, bloomT: .8 }; }; }),
  // H21 — "quem aparecia de jaqueta jeans e boné desbotado": a porta automática abrindo e alguém entrando, de costas.
  cena(T(70, 6), T(70, 15), { fov: 38 }, (c) => { const E = entradaMercado(c); const g = ator(c, GUI_DISF, 0, 3.6, Math.PI);
    return (t, k, cm) => { g.place(0, lerp(3.6, .3, easeIO(k)), 0, Math.PI); g.pose(soma(andar(t, { f: .95, amp: .45 }), { lean: 6 })); rosto(g, null, t, 'feliz'); E.porta(smooth(clamp((k - .4) / .3)));
      cam(cm, [[0, [.5, 1.2, 6.4]], [1, [.3, 1.3, 4.6]]], [[0, [0, 1.0, 2.6]], [1, [0, 1.2, 0]]], easeIO(k)); return { sat: 1.0, tint: '#FFF4E4' }; }; }),
  // H22 — "conversando com os repositores novos sem que ninguém soubesse quem ele era": num corredor, puxando conversa com uma repositora nova, que sorri.
  cena(T(70, 15), T(70, 27), { fov: 36 }, (c) => { const C = corredor7(c); C.relogio.set('QUA 09:41'); const g = ator(c, GUI_DISF, .5, .35, -Math.PI / 2 + .4); const r = ator(c, REPOSITORA, -.3, .3, Math.PI / 2 - .45); const b = banana(0, 1.2); c.add(b);
    return (t, k, cm) => { fala(g, 'g', t, 'feliz', soma(vivoS(t, 1, .4), { lean: -4, shR: [70, 60], elR: 60, tilt: 4 })); naMao(b, g, 'L', [0, -.05, .04]); r.pose(soma(vivoS(t, 6, .4), k > .5 ? { shR: [60, -10], elR: 40 } : {})); rosto(r, null, t, k > .3 ? 'rindo' : 'feliz', { look: [.3, 0] });
      camK(cm, r, k, { d: [2.0, 1.8], a: [-35, -28], y: [0, 0], xlim: .65 }); return { sat: 1.0, tint: '#FFF4E4' }; }; }),
  // H23 — "era o dono da rede inteira": a revelação, o rosto debaixo do boné — é o Guilherme.
  cena(T(70, 27), T(71, 0), { fov: 30 }, (c) => { const C = corredor7(c); C.relogio.set('QUA 09:41'); const g = ator(c, GUI_DISF, .1, .3, .25); return (t, k, cm) => { const u = smooth(clamp(k * 2)); g.pose(soma(vivoS(t, 1, .3), { headX: lerp(28, 0, u) })); rosto(g, null, t, u > .5 ? 'rindo' : 'feliz', { look: [-.2, lerp(-.5, 0, u)] });
    cam(cm, [[0, [.3, 1.4, 1.75]], [1, [.25, 1.38, 1.35]]], [[0, [.1, 1.3, .3]], [1, [.1, 1.32, .3]]], easeIO(k)); return { sat: 1.05, bloom: .2, tint: '#FFF0DC' }; }; }),

  // H24 — "Porque o Guilherme descobriu o que o Armando levou a vida inteira pra entender": lá no fundo do corredor 7, um velhinho sozinho com uma cestinha, ninguém olha.
  cena(T(71, 0), T(71, 13), { fov: 38 }, (c) => { const C = corredor7(c); const v = ator(c, pessoa(70, { corCabelo: '#D8D8D8', camisa: '#8A7A6A', calca: '#4A443E' }), .15, -3.2, Math.PI); const ce = new THREE.Group(); ce.add(rb(.28, .14, .2, '#C83A2A', 0, 0, 0, { out: .004 })); c.add(ce);
    const P = [0, 1, 2].map((i) => ator(c, pessoa(72 + i), -.25, 0, i % 2 ? 0 : Math.PI));
    return (t, k, cm) => { v.pose(soma(vivo(t, 9, .3), { lean: 10, shR: [10, 8], elR: 30, headX: 10 })); rosto(v, null, t, 'triste', { look: [0, -.3] }); naMao(ce, v, 'R', [0, -.1, .04], false); ce.rotation.set(0, 0, 0);
      P.forEach((p, i) => { const dir = i % 2 ? 1 : -1; const z = dir > 0 ? -4.5 + ((t * .9 + i * 2.2) % 8) : 3.5 - ((t * .9 + i * 2.2) % 8); p.place(dir > 0 ? -.68 : -.3, z, 0, dir > 0 ? 0 : Math.PI); p.pose(andar(t + i, { f: 1.3 })); rosto(p, null, t, 'neutro'); p.root.visible = z < -.6 && z > -4.6; });
      cam(cm, [[0, [.3, 1.5, 3.4]], [1, [.25, 1.35, 1.6]]], [[0, [0, 1.0, -2.0]], [1, [.1, .95, -3.0]]], easeIO(k)); return { sat: .85, vig: .5 }; }; }),
  // H25 — "o difícil é continuar sendo alguém que separa a melhor banana": o Guilherme, de colete, tira uma banana amarelinha do bolso e entrega pro velhinho.
  cena(T(71, 13), T(71, 31), { fov: 32 }, (c) => { const C = corredor7(c); const v = ator(c, pessoa(70, { corCabelo: '#D8D8D8', camisa: '#8A7A6A', calca: '#4A443E' }), .32, -3.0, -Math.PI / 2 + .45); const g = ator(c, GUI, -.55, -3.1, Math.PI / 2 - .45); const b = banana(0, 1.3); c.add(b);
    return (t, k, cm) => { const u = smooth(clamp((k - .2) / .4)); g.pose(soma(vivoS(t, 1, .3), { shR: [lerp(-8, 75, u), lerp(16, -10, u)], elR: lerp(30, 15, u) })); rosto(g, null, t, 'feliz', { look: [.3, 0] }); naMao(b, g, 'R', [0, -.05, .04]);
      const rec = smooth(clamp((k - .55) / .3)); v.pose(soma(vivo(t, 9, .3), { lean: lerp(10, 0, rec), shR: [lerp(10, 60, rec), 10], elR: 30 })); rosto(v, null, t, rec > .3 ? 'rindo' : 'surpreso', { look: [-.3, 0], lagrima: .4 * rec });
      cam(cm, [[0, [-.1, 1.45, -.8]], [1, [-.1, 1.38, -1.15]]], [[0, [-.1, 1.1, -3.05]], [1, [-.1, 1.05, -3.05]]], easeIO(k)); return { ...RICO, sat: 1.15, bloom: .3, bloomT: .65 }; }; }),
  // H26 — "pra um velhinho que ninguém mais vê": o corredor 7 inteiro, a placa verde, luz quente.
  cena(T(71, 31), T(72, 0), { fov: 40 }, (c) => { const C = corredor7(c); const v = ator(c, pessoa(70, { corCabelo: '#D8D8D8', camisa: '#8A7A6A', calca: '#4A443E' }), .32, -3.0, -Math.PI / 2 + .45); const g = ator(c, GUI, -.55, -3.1, Math.PI / 2 - .45);
    return (t, k, cm) => { g.pose(soma(vivoS(t, 1, .3), { shR: [40, 10], elR: 40 })); rosto(g, null, t, 'rindo'); v.pose(soma(vivo(t, 9, .3), { shR: [50, 10], elR: 40 })); rosto(v, null, t, 'rindo');
      cam(cm, [[0, [.2, 1.6, 1.0]], [1, [.1, 2.4, 3.6]]], [[0, [0, 1.2, -3.0]], [1, [0, 1.6, -3.5]]], easeIO(k)); return { ...RICO, bloom: .35, bloomT: .6, vig: .6 }; }; }),

  // H27 — "E você, se ficasse bilionário amanhã, quem você acha que ia continuar do seu lado se o dinheiro sumisse?": a mesa da cozinha no escuro, a mãe, o Tiago e uma cadeira vazia — VOCÊ?
  cena(T(72, 0), T(72, 19), { fov: 38, bg: '#050505' }, (c) => { const H = casaAntiga(c, { noite: true }); const m = ator(c, MAE, -1.7, -.12, 0); sentar(m, -1.7, -.12, 0, .5); const ti = ator(c, TIAGO_CASA, -1.7, 1.12, Math.PI); sentar(ti, -1.7, 1.12, Math.PI, .5);
    const sp = new THREE.SpotLight('#FFE8C0', 6, 6, .5, .5, 1.2); sp.position.set(-1.0, 3.2, .5); sp.target.position.set(-1.3, 0, .5); c.add(sp, sp.target);
    const rot = tela(.5, .2, 256, true); rot.material.transparent = true; rot.position.set(-.85, 1.18, .5); rot.rotation.y = -Math.PI / 2; c.add(rot); rot.paint('v', (x, w, h) => { x.clearRect(0, 0, w, h); txt(x, 'VOCÊ?', w / 2, h / 2, h * .7, '#F2C230', 900); });
    return (t, k, cm) => { m.pose(sentado(soma(vivoS(t, 3, .2), {}))); rosto(m, null, t, 'feliz', { look: [.5, 0] }); ti.pose(sentado(soma(vivoS(t, 6, .2), {}))); rosto(ti, null, t, 'feliz', { look: [.5, 0] }); rot.visible = k > .4;
      cam(cm, [[0, [-3.0, 1.9, .5]], [1, [-2.85, 1.7, .5]]], [[0, [-1.3, .85, .5]], [1, [-1.2, .9, .5]]], easeIO(k)); return { exposure: .6, vig: .85, bloom: .25 }; }; }),
  // H28 — "Escreve aqui nos comentários": o ícone de comentário pulsando.
  tela2D(T(72, 19), T(73, 0), (x, w, h, t) => { x.fillStyle = '#0A0A0E'; x.fillRect(0, 0, w, h); const p = 1 + Math.sin(t * 9) * .06; x.save(); x.translate(w / 2, h * .42); x.scale(p, p); x.fillStyle = '#F4F1EA'; x.beginPath(); x.roundRect(-h * .18, -h * .13, h * .36, h * .24, 30); x.fill(); x.beginPath(); x.moveTo(-h * .06, h * .1); x.lineTo(-h * .12, h * .2); x.lineTo(h * .02, h * .1); x.fill();
    x.fillStyle = '#0A0A0E'; for (let i = -1; i <= 1; i++) { x.beginPath(); x.arc(i * h * .08, -h * .01, h * .025, 0, 7); x.fill(); } x.restore(); txt(x, 'ESCREVE NOS COMENTÁRIOS', w / 2, h * .8, h * .06, '#F2C230', 900); }, { fps: 30, zoom: .05, fx: { vig: .5 } }),
  // H29 — "se inscreve que o próximo pode ser a sua ideia": a banana cai do alto e aperta o botão de inscrever; o Guilherme no canto dando joinha.
  tela2D(T(73, 0), fim, (x, w, h, t, k) => { x.fillStyle = '#0E0E14'; x.fillRect(0, 0, w, h); const ap = k > .35; const bw = w * .3, bh = h * .14, bx0 = w / 2 - bw / 2, by0 = h * .5 + (ap && k < .42 ? 8 : 0);
    x.fillStyle = ap ? '#4A4A52' : '#E8201A'; x.beginPath(); x.roundRect(bx0, by0, bw, bh, 20); x.fill(); txt(x, ap ? 'INSCRITO ✓' : 'INSCREVER-SE', w / 2, by0 + bh / 2, h * .06, '#FFFFFF', 900);
    const q = clamp(k / .35); const yb = lerp(h * .2, by0 - h * .05, q * q); x.save(); x.translate(w / 2 + (ap ? (k - .35) * w * .3 : 0), ap ? by0 - h * .05 - Math.sin(clamp((k - .35) * 3) * Math.PI) * h * .12 : yb); x.rotate(ap ? (k - .35) * 8 : .4);
    x.fillStyle = '#F2C230'; x.strokeStyle = '#2A2420'; x.lineWidth = 6; x.beginPath(); x.arc(0, -h * .16, h * .2, Math.PI * .2, Math.PI * .8); x.arc(0, -h * .22, h * .2, Math.PI * .8, Math.PI * .2, true); x.closePath(); x.fill(); x.stroke(); x.restore();
    if (k > .45) { const e = easeOut(clamp((k - .45) * 3)); x.save(); x.translate(w * .86, h * (1.2 - .55 * e)); retrato(x, 0, 0, h / 900, { tipo: 'gui', sorri: true }); x.fillStyle = '#E0A07A'; x.beginPath(); x.roundRect(h * .1, -h * .05, h * .07, h * .09, 10); x.fill(); x.fillRect(h * .115, -h * .1, h * .03, h * .06); x.restore(); }
    txt(x, 'O PRÓXIMO PODE SER A SUA IDEIA', w / 2, h * .82, h * .045, '#E8E4DC', 800); }, { fps: 30, zoom: .04, fx: { vig: .45 } }),
];
