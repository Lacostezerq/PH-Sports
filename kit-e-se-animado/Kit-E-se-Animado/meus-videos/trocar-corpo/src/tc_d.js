// BLOCO D — 375.6 a 488.6 s: dia 5 no corpo da Dra. Helena (sala de descanso, prancheta, carta de demissão, folga, sono),
// meia-noite 5 e dia 6 no corpo da Dona Ana (leito 7, o bipe que não para, a revelação, a memória do acidente).
import * as THREE from 'three';
import { cena, ator, rosto, clamp, lerp, smooth, easeIO, easeOut, deitado, fixo, traj, G, soma, vivo, andar, sprite, chacoalha,
  D5, D6, MEMO, almaOn, almaGui, lembraPose, squash, respira } from './tc_comum.js';
import * as L from './tc_lugares.js';
import * as E from './tc_elenco.js';
import { P, PM, PR, vai, mixP, fechaOlho, meiaNoite, sentado } from './tc_planos.js';
import { telaReflexo, celNoRosto, celOrelha } from './tc_b.js';
import { alcanca } from './ik.js';
import { rb, bx, cyl } from './motor/toon.js';

const PI = Math.PI;
const V3 = (a) => new THREE.Vector3(...a);
const texto = (x, s, cx, cy, sz, cor, peso = 700, al = 'center', fam = 'Inter') => { x.font = `${peso} ${sz}px ${fam}`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = cor; x.fillText(s, cx, cy); };

// ------------------------------------------------------------------ telas do celular da Helena
const CARTA = ['Prezada direção,', 'venho por meio desta', 'comunicar meu pedido', 'de demissão a partir', 'de hoje, após o', 'último plantão.', '', 'Dra. Helena'];
/** Rascunho do e-mail da carta de demissão. apaga 0..1 some com as linhas de baixo pra cima. */
const telaCarta = (apaga = 0) => (x, W, H) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H); x.fillStyle = '#2A4A6A'; x.fillRect(0, 0, W, H * .1); texto(x, 'Rascunho', W * .5, H * .055, W * .07, '#FFFFFF', 800);
  texto(x, 'Assunto: CARTA DE DEMISSÃO', W * .07, H * .15, W * .052, '#C8302A', 900, 'left'); x.fillStyle = '#D8DCE4'; x.fillRect(W * .07, H * .18, W * .86, 2);
  const n = Math.round(CARTA.length * (1 - apaga)); CARTA.slice(0, n).forEach((l, i) => texto(x, l, W * .07, H * (.24 + i * .06), W * .056, '#1E1E24', 500, 'left'));
  if (apaga > 0 && apaga < 1) { x.fillStyle = '#1E1E24'; x.fillRect(W * .07 + (n ? x.measureText(CARTA[n - 1] || '').width : 0), H * (.21 + Math.max(0, n - 1) * .06), 4, H * .045); }
  if (apaga >= 1) { texto(x, '🗑', W / 2, H * .45, W * .2, '#9AA0AC', 400); texto(x, 'rascunho apagado', W / 2, H * .56, W * .06, '#9AA0AC', 700); }
  x.fillStyle = apaga > 0 ? '#C8CCD4' : '#2E6FB8'; x.beginPath(); x.roundRect(W * .55, H * .86, W * .38, H * .07, 20); x.fill(); texto(x, 'ENVIAR', W * .74, H * .895, W * .06, '#FFFFFF', 900); };
const telaLigacao = (x, W, H) => { x.fillStyle = '#1E2A22'; x.fillRect(0, 0, W, H); texto(x, 'CHEFIA — CIRURGIA', W / 2, H * .2, W * .065, '#FFFFFF', 800); texto(x, 'em ligação', W / 2, H * .27, W * .055, '#8ACCA0', 600);
  x.fillStyle = '#E8463A'; x.beginPath(); x.arc(W / 2, H * .82, W * .1, 0, 7); x.fill(); };
const telaDesliga = (k) => (x, W, H) => { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); if (k < 1) { x.globalAlpha = 1 - k; x.strokeStyle = '#FFFFFF'; x.lineWidth = W * .02; x.beginPath(); x.arc(W / 2, H / 2, W * .12, -1.1, 4.25); x.stroke(); x.beginPath(); x.moveTo(W / 2, H / 2 - W * .16); x.lineTo(W / 2, H / 2 - W * .02); x.stroke(); x.globalAlpha = 1; } };
/** Reflexo da Helena (cabelo curto grisalho) no celular apagado; com alma = o Guilherme com brilho azul. */
const reflexoH = (alma) => alma ? telaReflexo(true) : (x, W, H) => { x.fillStyle = '#07070A'; x.fillRect(0, 0, W, H); const cx = W / 2, cy = H * .42, r = W * .3; x.globalAlpha = .32; x.fillStyle = '#B08A70'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  x.fillStyle = '#9A9AA0'; x.beginPath(); x.arc(cx, cy - r * .2, r * 1.04, PI * 1.02, PI * 1.98); x.fill(); x.fillStyle = '#1A0E0A'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * r * .32, cy + r * .1, r * .1, r * .14, 0, 0, 7); x.fill(); }
  x.globalAlpha = 1; x.fillStyle = 'rgba(255,255,255,.06)'; x.beginPath(); x.moveTo(0, H * .1); x.lineTo(W, 0); x.lineTo(W, H * .25); x.lineTo(0, H * .45); x.fill(); };
/** Receita rabiscada (lembrança do erro de remédio). */
const drawReceita = (k) => (x, W, H) => { x.fillStyle = '#FBFAF6'; x.fillRect(0, 0, W, H); texto(x, 'PRESCRIÇÃO', W / 2, H * .08, W * .06, '#2E6FB8', 900);
  const L2 = ['Dipirona 500 mg', 'Diazepam 10 mg', 'Dipirona 1 g']; L2.forEach((s, i) => { texto(x, s, W * .1, H * (.25 + i * .14), W * .085, '#1E2E8A', 400, 'left', 'Caveat'); });
  if (k > .3) { x.strokeStyle = '#C8302A'; x.lineWidth = W * .012; x.beginPath(); x.moveTo(W * .08, H * .39); x.lineTo(W * (.08 + .7 * clamp((k - .3) / .4)), H * .39); x.stroke(); }
  if (k > .75) texto(x, '???', W * .82, H * .39, W * .1, '#C8302A', 700, 'center', 'Caveat'); };

// ------------------------------------------------------------------ DIA 5: SALA DE DESCANSO
const HB = { x: -1.05, z: -.2 }; // pé da Helena deitada no beliche de baixo (cabeça para -z)
const helenaBeliche = (c) => { const h = ator(c, E.HELENA, 0, 0, 0); deitado(h, HB.x, .33, HB.z, 0); h.noChao = true; return h; };
const falantePulsa = (S, t, on) => S.falante.children.forEach((m, i) => { if (i > 0) { const s = on ? 1 + .25 * Math.max(0, Math.sin(t * 14 - i)) : 1; m.scale.set(s, s, s); } });
export const DIA5 = [
  // 375.6–378.4 "dia cinco, ele abre o olho": deitada no beliche, luz piscando, o olho abre
  cena(375.6, 378.4, { fov: 34 }, (c) => { const S = L.descanso(c); const h = helenaBeliche(c);
    return (t, k, cm) => { S.pisca(t); h.pose(respira(t)); rosto(h, null, t, 'sono', { blink: 1 - smooth(clamp((t - 377.0) / .45)), look: [0, .2] });
      vai(cm, [.35, 1.22, -.35], [.0, 1.12, -.8], P(h, 0, .3, .1), P(h, 0, .3, .1), easeIO(k)); return { ...D5, focus: .6, range: .2, blur: 5 }; }; }),
  // 378.4–381.3 "com o corpo inteiro gritando de cansaço, olho ardendo, dor de cabeça": de pé ao lado do beliche, mão na cabeça, cambaleando
  cena(378.4, 381.3, { fov: 36 }, (c) => { const S = L.descanso(c); const h = ator(c, E.HELENA, -.25, -.55, PI / 2);
    return (t, k, cm, u) => { S.pisca(t); const w = Math.sin(t * 2.2) * 5; h.place(-.25, -.55, 0, PI / 2 + Math.sin(t * 1.3) * .1); const b = soma(vivo(t, 2), { lean: 6 + w * .5, headZ: w, headX: 8 }); h.pose(b); alcanca(h, 'L', P(h, .18, .42, .12), b, { cot: 20 });
      rosto(h, null, t, 'sono', { blink: .45 + .3 * Math.max(0, Math.sin(t * 3)) }); squash(h, t, 380.8, .5); traj(cm, [1.2, 1.5, .5], [1.0, 1.45, .2], P(h, 0, .15, 0), P(h, 0, .18, 0), easeIO(k)); chacoalha(cm, .003, t, 3); return D5; }; }),
  // 381.3–384.9 "e uma voz no alto-falante chamando: doutora Helena, centro cirúrgico": o alto-falante vibra; ela olha pra cima
  cena(381.3, 384.9, { fov: 40 }, (c) => { const S = L.descanso(c); const h = ator(c, E.HELENA, -.25, -.55, PI / 2);
    return (t, k, cm, u) => { S.pisca(t); falantePulsa(S, t, t > 381.7); h.place(-.25, -.55, 0, PI / 2 + .35 * smooth(clamp((u - 1.4) / .6))); h.pose(soma(vivo(t, 2), { headX: -25 * smooth(clamp((u - 1.2) / .5)) })); rosto(h, null, t, 'surpreso', { look: [0, .6] });
      traj(cm, [1.7, .9, 1.6], [1.6, 1.0, 1.4], [.8, 2.6, .2], [.1, 1.5, -.4], easeIO(k)); return D5; }; }),
  // 384.9–387.8 "ele tava no corpo de uma cirurgiã": o celular apagado reflete o rosto (2 quadros do Guilherme em 386.5)
  cena(384.9, 387.8, { fov: 30, perto: true }, (c) => { const S = L.descanso(c); S.celular.visible = false; const h = ator(c, E.HELENA, .05, -.8, PI); const cel = L.celularTC(); c.add(cel);
    return (t, k, cm) => { S.pisca(t); h.place(.05, -.8, 0, PI); const b = soma(vivo(t, 2), { headX: 10 }); h.pose(b); celNoRosto(h, cel, b, { x: -.1, d: .44, y: .14 }); rosto(h, null, t, 'surpreso', { look: [0, -.2] });
      const al = almaOn(t, 386.5); cel.tela(al ? 'alma' : 'ref', reflexoH(al)); const cp = cel.position.toArray(); vai(cm, P(h, .1, .3, .31), P(h, .07, .28, .33), cp, cp, k); return { ...D5, bloom: .15 }; }; }),
  // 387.8–391.3 "numa sala de descanso da Santa Casa, depois de 36 horas acordada": a sala inteira, ela esfregando o olho
  cena(387.8, 391.3, { fov: 42 }, (c) => { const S = L.descanso(c); const h = ator(c, E.HELENA, .05, -.6, PI * .8);
    return (t, k, cm) => { S.pisca(t); h.place(.05, -.6, 0, PI * .8); const b = soma(vivo(t, 2), { lean: 6 }); h.pose(soma(b, G.coçarOlho)); rosto(h, null, t, 'sono', { blink: .6 });
      const a = .25 + k * .5; fixo(cm, [Math.sin(a) * 2.5, 1.75, 1.6 + Math.cos(a) * .2], [-.2, 1.0, -.8]); return D5; }; }),
  // 391.3–395.6 "na mesinha do lado tinha uma prancheta com a lista de cirurgias": a câmera desce do rosto até a mesinha
  cena(391.3, 395.6, { fov: 34 }, (c) => { const S = L.descanso(c); const h = ator(c, E.HELENA, .05, -.7, PI);
    return (t, k, cm) => { S.pisca(t); h.place(.05, -.7, 0, PI); h.pose(soma(vivo(t, 2), { headX: 28, lean: 8 })); rosto(h, null, t, 'preocupado', { look: [0, -.6] });
      S.mesa.updateWorldMatrix(true, true); const m = S.prancheta.localToWorld(new THREE.Vector3(0, 0, 0)).toArray(); traj(cm, [.75, 1.55, -.2], [.55, 1.15, -.75], P(h, 0, .2, 0), m, easeIO(k)); return D5; }; }),
  // 395.6–404.0 "uma delas marcada em vermelho: depois de amanhã, paciente G. S., 17 anos, leito 7, aguardando sangue O negativo": o círculo vermelho se desenha
  cena(395.6, 404.0, { fov: 26, perto: true }, (c) => { const S = L.descanso(c);
    return (t, k, cm) => { S.pisca(t); const ci = smooth(clamp((t - 396.4) / 1.0)); S.prancheta.folha.paint('c' + Math.round(ci * 30), (x, w, h) => { x.fillStyle = '#FBFAF6'; x.fillRect(0, 0, w, h); L.drawLista(x, w, h, ci, 0); });
      S.mesa.updateWorldMatrix(true, true); const W2 = (a, b) => S.prancheta.localToWorld(new THREE.Vector3(a, 0, b)).toArray(); 
      vai(cm, W2(.03, .12).map((v, i) => v + [0, .26, .05][i]), W2(.01, .08).map((v, i) => v + [0, .17, .04][i]), W2(0, .0), W2(.02, .01), easeIO(k)); return { ...D5, focus: .25, range: .1, blur: 4 }; }; }),
  // 404.0–409.8 "e do lado, escrito à mão pela própria doutora Helena: se o sangue não chegar, a gente perde ele"
  cena(404.0, 409.8, { fov: 24, perto: true }, (c) => { const S = L.descanso(c);
    return (t, k, cm) => { S.pisca(t); const no = smooth(clamp((t - 404.8) / 2.0)); S.prancheta.folha.paint('n' + Math.round(no * 40), (x, w, h) => { x.fillStyle = '#FBFAF6'; x.fillRect(0, 0, w, h); L.drawLista(x, w, h, 1, no); });
      S.mesa.updateWorldMatrix(true, true); const W2 = (a, b) => S.prancheta.localToWorld(new THREE.Vector3(a, 0, b)).toArray(); const alvo = W2(-.01, .065);
      vai(cm, alvo.map((v, i) => v + [.04, .3, .1][i]), alvo.map((v, i) => v + [.02, .17, .06][i]), alvo, alvo, easeIO(k)); return { ...D5, tint: '#F0D8D8', vig: .8, focus: .2, range: .08, blur: 5 }; }; }),
  // 409.8–413.0 "e no celular da doutora, tinha uma carta de demissão pronta": ela pega o celular, a tela acende com a carta
  cena(409.8, 413.0, { fov: 28, perto: true }, (c) => { const S = L.descanso(c); S.celular.visible = false; const h = ator(c, E.HELENA, .05, -.8, PI); const cel = L.celularTC(); c.add(cel); cel.tela('carta', telaCarta(0));
    return (t, k, cm) => { S.pisca(t); h.place(.05, -.8, 0, PI); const b = soma(vivo(t, 2), { headX: 14 }); h.pose(b); celNoRosto(h, cel, b, { x: -.08, d: .42, y: .1 }); rosto(h, null, t, 'triste', { look: [0, -.3] });
      const cp = cel.position.toArray(); vai(cm, mixP(cp, P(h, 0, .3, 0), .5), mixP(cp, P(h, 0, .3, 0), .38), cp, cp, easeIO(k)); return { ...D5, bloom: .12 }; }; }),
  // 413.0–416.0 "ela ia largar tudo naquele dia, depois do último plantão": o rosto dela iluminado pela tela
  cena(413.0, 416.0, { fov: 30, perto: true }, (c) => { const S = L.descanso(c); S.celular.visible = false; const h = ator(c, E.HELENA, .05, -.8, PI); const cel = L.celularTC(); c.add(cel); cel.tela('carta', telaCarta(0));
    const lz = new THREE.PointLight('#C8E0FF', .2, 1.0); c.add(lz);
    return (t, k, cm) => { S.pisca(t); h.place(.05, -.8, 0, PI); const b = soma(vivo(t, 2), { headX: 14 }); h.pose(b); celNoRosto(h, cel, b, { x: -.08, d: .42, y: .1 }); rosto(h, null, t, 'triste', { look: [-.2, -.3], blink: .3 }); lz.position.copy(cel.position);
      vai(cm, P(h, .35, .25, .95), P(h, .25, .25, .8), P(h, 0, .25, 0), P(h, 0, .25, 0), easeIO(k)); return { ...D5, exposure: .85, vig: .8 }; }; }),
  // 416.0–419.3 "estava exausta, sem dormir, errando nome de remédio": lembrança — a mão rabiscando a receita errada
  cena(416.0, 419.3, { fov: 30, bg: '#06080A', perto: true }, (c) => { L.palcoPreto(c, { amb: .3 }); const mesa = rb(1.2, .06, .8, '#D8DCE0', 0, .75, 0, { out: .006 }); c.add(mesa); const h = ator(c, E.HELENA, 0, -.55, 0);
    const fo = L.folha(drawReceita(0), .21, .297, true, 1024); fo.position.set(0, .782, .02); c.add(fo); const can = cyl(.004, .004, .14, '#1E2E8A', 0, 0, 0, { seg: 6 }); c.add(can);
    const lz = new THREE.SpotLight('#FFF4E0', 5, 5, .35, .6, 1.2); lz.position.set(0, 2.6, .6); lz.target.position.set(0, .78, 0); c.add(lz, lz.target);
    return (t, k, cm, u) => { const q = clamp(u / 2.8); const tx = fo.material.map; if (tx && tx.image && fo.userData.q !== Math.round(q * 20)) { fo.userData.q = Math.round(q * 20); const x = tx.image.getContext('2d'); drawReceita(q)(x, tx.image.width, tx.image.height); tx.needsUpdate = true; }
      const b = { ...vivo(t, 2), lean: 8, headX: 22 }; h.place(0, -.62, 0, 0); h.pose(b); const pp = [-.05 + .12 * ((u * 1.5) % 1), .8, -.02 + Math.sin(u * 9) * .01]; alcanca(h, 'R', pp, b, { cot: 20 }); can.position.set(pp[0], pp[1] + .05, pp[2]); can.rotation.set(.5, 0, .4); rosto(h, null, t, 'sono', { blink: .5 });
      vai(cm, [.5, 1.05, .4], [.4, .98, .32], [0, .78, .0], [0, .78, .03], k); return { ...MEMO, tint: '#E8F4E8', sat: .35, exposure: .8, bloom: .25, focus: .6, range: .2, blur: 5 }; }; }),
  // 419.3–423.1 "o Guilherme fez o que nenhum médico cansado consegue fazer sozinho": contra-plongée, ela decidida
  cena(419.3, 423.1, { fov: 34 }, (c) => { const S = L.descanso(c); S.celular.visible = false; const h = ator(c, E.HELENA, .05, -.8, PI * .85); const cel = L.celularTC(); c.add(cel); cel.tela('carta', telaCarta(0));
    return (t, k, cm) => { S.pisca(t); h.place(.05, -.8, 0, PI * .85); const b = soma(vivo(t, 2), { headX: -4, shR: [60, 10], elR: 70 }); h.pose(b); cel.position.set(...PM(h, 'R', 0, -.02, .05)); cel.rotation.set(-.6, PI * .85, 0, 'YXZ'); rosto(h, null, t, 'bravo', { look: [0, 0] });
      traj(cm, [.55, .55, -1.95], [.4, .6, -1.85], P(h, 0, .1, 0), P(h, 0, .15, 0), easeIO(k)); return { ...D5, sat: .9 }; }; }),
  // 423.1–424.6 "apagou a carta de demissão": o texto sumindo da tela, lixeira
  cena(423.1, 424.6, { fov: 24, perto: true }, (c) => { const S = L.descanso(c); S.celular.visible = false; const h = ator(c, E.HELENA, .05, -.8, PI); const cel = L.celularTC(); c.add(cel);
    return (t, k, cm, u) => { S.pisca(t); h.place(.05, -.8, 0, PI); const b = soma(vivo(t, 2), { headX: 14 }); h.pose(b); celNoRosto(h, cel, b, { x: -.08, d: .42, y: .1 }); rosto(h, null, t, 'bravo');
      h.root.visible = false; const ap = clamp(u / 1.1); cel.tela('ap' + Math.round(ap * 16), telaCarta(ap)); cel.updateWorldMatrix(true, false); const cp = cel.position.toArray(); vai(cm, cel.localToWorld(new THREE.Vector3(.01, 0, .32)).toArray(), cel.localToWorld(new THREE.Vector3(0, 0, .27)).toArray(), cp, cp, k); return { ...D5, focus: .3, range: .08, blur: 4 }; }; }),
  // 424.6–427.9 "ligou pra chefia, pediu folga até o dia da cirurgia": celular na orelha, alívio
  cena(424.6, 427.9, { fov: 34, perto: true }, (c) => { const S = L.descanso(c); S.celular.visible = false; const h = ator(c, E.HELENA, .3, -.5, PI * .35); const cel = L.celularTC(); c.add(cel); cel.tela('lig', telaLigacao);
    return (t, k, cm, u) => { S.pisca(t); h.place(.3, -.5, 0, PI * .35 + Math.sin(t * .8) * .12); const b = soma(vivo(t, 2), { headZ: 6, shL: [10, 30], elL: 90 }); h.pose(b); celOrelha(h, cel, b); rosto(h, null, t, u > 2 ? 'feliz' : 'preocupado');
      traj(cm, [1.45, 1.45, .2], [1.35, 1.42, .05], P(h, 0, .12, 0), P(h, 0, .12, 0), easeIO(k)); return D5; }; }),
  // 427.9–429.0 "desligou o celular": a tela apaga
  cena(427.9, 429.0, { fov: 24, perto: true }, (c) => { const S = L.descanso(c); S.celular.visible = false; const h = ator(c, E.HELENA, .05, -.8, PI); const cel = L.celularTC(); c.add(cel);
    return (t, k, cm, u) => { S.pisca(t); h.place(.05, -.8, 0, PI); const b = soma(vivo(t, 2), { headX: 14 }); h.pose(b); celNoRosto(h, cel, b, { x: -.08, d: .42, y: .1 }); rosto(h, null, t, 'feliz');
      h.root.visible = false; const dk = clamp((u - .2) / .6); cel.tela('d' + Math.round(dk * 10), telaDesliga(dk)); cel.updateWorldMatrix(true, false); const cp = cel.position.toArray(); vai(cm, cel.localToWorld(new THREE.Vector3(.01, 0, .32)).toArray(), cel.localToWorld(new THREE.Vector3(0, 0, .27)).toArray(), cp, cp, k); return D5; }; }),
  // 429.0–430.5 "e foi pra casa dormir": em casa, ela cai de cara na cama (plof)
  cena(429.0, 430.5, { fov: 40 }, (c) => { const Q = L.quartoHelena(c); Q.ceu(.05); const h = ator(c, E.HELENA, 0, .7, PI);
    return (t, k, cm, u) => { const q = easeOut(clamp(u / .55)); if (q < 1) { h.root.rotation.order = 'YXZ'; h.root.rotation.set(q * PI / 2 * .98, PI, 0); h.root.position.set(0, lerp(0, .71, q), lerp(.75, .3, q)); h.pose(soma(vivo(t, 2), { shL: [lerp(10, 160, q), 30], shR: [lerp(10, 160, q), 30], elL: 10, elR: 10 })); }
      else { h.root.rotation.order = 'YXZ'; h.root.rotation.set(PI / 2 * .98, PI, 0); h.root.position.set(0, .56 + .15 - .03 * Math.max(0, Math.sin((u - .55) * 12)) * Math.exp(-(u - .55) * 3), .3); h.pose({ shL: [160, 30], shR: [160, 30], elL: 10, elR: 10 }); }
      rosto(h, null, t, 'sono', { blink: 1 }); traj(cm, [1.6, 1.6, 1.6], [1.4, 1.5, 1.4], [0, .7, -.3], [0, .65, -.4], k); return { ...D5, tint: '#F4F0E0' }; }; }),
  // 430.5–433.4 "dormiu a tarde inteira, a noite inteira": janela passando do dia para a noite, ela dormindo
  cena(430.5, 433.4, { fov: 36 }, (c) => { const Q = L.quartoHelena(c); const h = ator(c, E.HELENA, 0, 0, 0); deitado(h, 0, .42, .25, 0); h.noChao = true;
    return (t, k, cm) => { Q.ceu(clamp(k * 1.05)); h.pose(respira(t, 1.4)); rosto(h, null, t, 'sono', { blink: 1 });
      traj(cm, [-1.5, 1.6, 1.3], [-1.3, 1.5, 1.0], [.4, 1.1, -1.2], [.6, 1.3, -1.6], easeIO(k)); return { tint: lerp(0, 1, k) > .6 ? '#B8C4F0' : '#F4F0E0', exposure: lerp(1, .8, k), vig: .6, sat: .85 }; }; }),
  // 433.4–435.4 meia-noite 5: o rosto dela de lado no travesseiro (bipe 433.6; sem troca de cor aqui — a UI faz a linha)
  meiaNoite(433.4, 435.4, (c) => { L.quartoHelena(c).ceu(1); const k = ator(c, E.HELENA, 0, 0, 0); deitado(k, 0, .42, .25, 0); k.noChao = true;
    return { k, upd: (t) => k.pose(respira(t, 1.4)) }; }, { fecha: 433.9, d0: 1.0, d1: .6 }),
];

// ------------------------------------------------------------------ DIA 6: LEITO 7
/** Monta o quarto do leito 7 com o Guilherme deitado (cabeça na cabeceira, -z) e a Dona Ana sentada na cadeira de plástico. */
const GZ = -.42; // pé do Guilherme na cama
function montaLeito(c, o = {}) { const Q = L.leito7(c, { noite: o.noite ?? true, dourado: o.dourado }); const g = ator(c, o.gui || E.GUI_HOSP, 0, 0, 0); deitado(g, Q.cama.x + .1, .58, GZ, 0); g.root.rotation.x = -PI / 2 + .12; g.noChao = true;
  const a = o.semAna ? null : ator(c, o.ana || E.ANA, Q.cadeira.x, Q.cadeira.z, -PI / 2); return { Q, g, a }; }
const guiDorme = (g, t) => { g.pose({ ...respira(t, .8), shL: [0, 42], shR: [0, 12], elL: 12, elR: 8 }); rosto(g, null, t, 'neutro', { blink: 1 }); };
/** Ana sentada na cadeira (virada para a cama, -x). mao: segura a mão esquerda dele. */
const anaSenta = (a, g, t, extra = {}, mao = true) => { a.place(.62, -1.0, .45 - .28 * (a.root.scale.x || 1), -PI / 2); const b = { ...sentado({}), lean: 12, ...extra }; a.pose(b); if (mao) { g.updateWorldMatrix?.(true, true); alcanca(a, 'R', PM(g, 'L', 0, 0, 0), b, { cot: 20 }); } return b; };
const monitorVive = (Q, t, o = {}) => Q.mon.desenha(t, { bpm: o.bpm || 76, alto: o.alto ?? 1, linha: o.linha });
export const DIA6 = [
  // 435.4–437.9 "dia seis, ele abre o olho": close do olho da Dona Ana abrindo (sem flash; o bipe não para)
  cena(435.4, 437.9, { fov: 30, perto: true, bg: '#000' }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm) => { monitorVive(Q, t); guiDorme(g, t); anaSenta(a, g, t, { headX: 2 }); rosto(a, null, t, 'sono', { blink: 1 - smooth(clamp((t - 436.6) / .5)), look: [0, -.2] });
      vai(cm, [-.75, 1.28, -.75], [-.5, 1.26, -.85], P(a, .05, .3, 0), P(a, .05, .3, 0), easeIO(k)); return { ...D6, exposure: lerp(.4, 1.0, smooth(clamp((t - 435.6) / 1.2))), focus: .55, range: .15, blur: 6 }; }; }),
  // 437.9–440.7 "e não sente dor, nem bigode, nem cabelo comprido": ela apalpa o rosto e o cabelo, confusa
  cena(437.9, 440.7, { fov: 34, perto: true }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm, u) => { monitorVive(Q, t); guiDorme(g, t); const b = anaSenta(a, g, t, { headX: 4 }, false); const p = u < 1.2 ? P(a, -.05, .12, .3) : P(a, .25, .5, .05); alcanca(a, 'L', p, b, { cot: 20 }); rosto(a, null, t, 'desconfiado', { look: [Math.sin(t * 3) * .3, 0] });
      vai(cm, [-.85, 1.42, -.65], [-.75, 1.4, -.72], P(a, 0, .2, 0), P(a, 0, .2, 0), k); return D6; }; }),
  // 440.7–443.9 "ele sente o cheiro, um cheiro de álcool e de remédio": álcool em gel na parede e a gota do soro
  cena(440.7, 443.9, { fov: 30 }, (c) => { const { Q, g, a } = montaLeito(c); const gota = new THREE.Mesh(new THREE.SphereGeometry(.012, 10, 8), new THREE.MeshToonMaterial({ color: '#E8F4FF' })); c.add(gota);
    return (t, k, cm, u) => { monitorVive(Q, t); guiDorme(g, t); anaSenta(a, g, t); gota.position.set(.55, 1.6 - ((u * 1.4) % 1) * .2, -2.0);
      Q.gel.updateWorldMatrix(true, false); const gp = Q.gel.getWorldPosition(new THREE.Vector3()).toArray(); traj(cm, [gp[0] - .75, gp[1] + .15, gp[2] + .55], [gp[0] - .6, gp[1] + .1, gp[2] + .4], gp, gp, easeIO(k)); return D6; }; }),
  // 443.9–447.3 "e escuta o bipe, mas dessa vez, o bipe não para": o monitor cardíaco, a linha verde viva
  cena(443.9, 447.3, { fov: 30 }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm) => { monitorVive(Q, t, { alto: 1.2 }); guiDorme(g, t); anaSenta(a, g, t); Q.mon.updateWorldMatrix(true, false); const m = Q.mon.getWorldPosition(new THREE.Vector3()).toArray(); const f = Q.mon.localToWorld(new THREE.Vector3(0, 0, 1)).toArray();
      vai(cm, mixP(m, f, .95), mixP(m, f, .55), m, m, easeIO(k)); return { ...D6, bloom: .6, bloomT: .6 }; }; }),
  // 447.3–449.7 "ele tá sentado numa cadeira de plástico": revelação da cadeira e dela, por trás
  cena(447.3, 449.7, { fov: 38 }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm) => { monitorVive(Q, t); guiDorme(g, t); anaSenta(a, g, t); traj(cm, [1.5, .6, -.2], [1.6, 1.4, .2], [.62, .45, -1.0], [.4, .9, -1.1], easeIO(k)); return D6; }; }),
  // 449.7–452.2 "no corpo de uma mulher de 45 anos": o vidro escuro da janela reflete o rosto (2 quadros do Guilherme em 450.6)
  cena(449.7, 452.2, { fov: 30, perto: true }, (c) => { const { Q, g, a } = montaLeito(c); const A = almaGui(c, E.GUI); lembraPose(a);
    return (t, k, cm) => { monitorVive(Q, t); guiDorme(g, t); a.place(.62, -1.0, .45 - .28 * (a.root.scale.x || 1), 2.72); a.pose({ ...sentado({}), lean: 4 }); rosto(a, null, t, 'surpreso'); A.segue(a, t); Q.esp.alma(almaOn(t, 450.6), a, A.k, A.brilho); squash(a, t, 450.75, .8);
      vai(cm, [2.05, 1.32, -.95], [2.0, 1.3, -1.05], [1.33, 1.28, -2.5], [1.33, 1.25, -2.5], k); return almaOn(t, 450.6) ? { ...D6, tint: '#B8D4FF' } : D6; }; }),
  // 452.2–455.2 "de mão dada com alguém deitado numa cama de hospital": close nas duas mãos
  cena(452.2, 455.2, { fov: 30, perto: true }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm) => { monitorVive(Q, t); guiDorme(g, t); anaSenta(a, g, t); const h = PM(g, 'L', 0, 0, 0); vai(cm, [h[0] - .5, h[1] + .45, h[2] + .5], [h[0] - .35, h[1] + .32, h[2] + .38], h, h, easeIO(k)); return { ...D6, focus: .45, range: .12, blur: 5 }; }; }),
  // 455.2–459.7 "e quando ele olha pra cama, quem tá deitado, com tubo no nariz e a cabeça enfaixada": por cima do ombro dela, a câmera sobe pela cama até o rosto
  cena(455.2, 459.7, { fov: 34 }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm, u) => { monitorVive(Q, t); guiDorme(g, t); anaSenta(a, g, t, { headX: 14 }); rosto(a, null, t, 'preocupado', { look: [0, -.3] });
      traj(cm, [1.25, 1.6, .2], [1.0, 1.62, -.55], [-.3, .85, -.1], P(g, 0, .25, 0), easeIO(k)); return D6; }; }),
  // 459.7–461.4 "é ele mesmo": o rosto do Guilherme, enfaixado, com o tubo no nariz (DUN DUN)
  cena(459.7, 461.4, { fov: 30, perto: true }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm) => { monitorVive(Q, t); guiDorme(g, t); anaSenta(a, g, t); vai(cm, P(g, .1, -.75, 1.2), P(g, .05, -.5, .85), P(g, 0, .28, 0), P(g, 0, .28, 0), easeOut(k)); return { ...D6, vig: .8 }; }; }),
  // 461.4–463.4 "ele tava no corpo da mãe dele, a Dona Ana": o rosto dela em choque, mão na boca
  cena(461.4, 463.4, { fov: 30, perto: true }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm) => { monitorVive(Q, t); guiDorme(g, t); const b = anaSenta(a, g, t, { lean: 4 }, true); alcanca(a, 'L', P(a, .02, .0, .3), b, { cot: 20 }); rosto(a, null, t, 'medo', { look: [-.4, -.2] });
      vai(cm, [-.8, 1.4, -1.3], [-.7, 1.38, -1.25], P(a, 0, .22, 0), P(a, 0, .22, 0), k); return D6; }; }),
  // 463.4–465.4 "no leito 7 da Santa Casa": o quarto inteiro, de cima, perto da porta
  cena(463.4, 465.4, { fov: 46 }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm) => { monitorVive(Q, t); guiDorme(g, t); anaSenta(a, g, t); rosto(a, null, t, 'triste'); traj(cm, [1.95, 2.45, -.1], [1.75, 2.4, -.3], [-.3, .7, -1.2], [-.3, .7, -1.3], k); return D6; }; }),
  // 465.4–471.3 "e na plaquinha da cama, escrito à mão: paciente G. S., Guilherme Silva, 17 anos": push lento na plaquinha
  cena(465.4, 471.3, { fov: 28 }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm) => { monitorVive(Q, t); guiDorme(g, t); anaSenta(a, g, t); Q.plaquinha.updateWorldMatrix(true, false); const p = Q.plaquinha.getWorldPosition(new THREE.Vector3()).toArray();
      vai(cm, [p[0] + .35, p[1] + .25, p[2] + 1.6], [p[0] + .05, p[1] + .05, p[2] + .55], p, p, easeIO(k)); return { ...D6, focus: lerp(1.6, .55, k), range: .15, blur: 4 }; }; }),
  // 471.3–473.4 "e aí a memória voltou toda de uma vez": o olho dela, câmera entra rápido
  cena(471.3, 473.4, { fov: 30, perto: true }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm) => { monitorVive(Q, t); guiDorme(g, t); anaSenta(a, g, t); rosto(a, null, t, 'surpreso', { look: [0, 0] }); vai(cm, [-.9, 1.38, -.85], [-.45, 1.34, -.95], P(a, .05, .3, 0), P(a, .05, .3, 0), easeIO(k)); return { ...D6, bloom: .7 }; }; }),
  // 473.4–475.8 "seis dias atrás, a saída da escola": lembrança — o Guilherme saindo pelo corredor
  cena(473.4, 475.8, { fov: 40 }, (c) => { L.corredorEscola(c); const gg = ator(c, E.GUI, 0, -3, 0);
    return (t, k, cm, u) => { const z = -3 + u * 1.3; gg.place(0, z, 0, 0); gg.pose(andar(t, { f: 1.6 })); rosto(gg, null, t, 'tedio', { look: [0, -.2] }); vai(cm, [.4, 1.35, z + 2.6], [.35, 1.35, z + 2.3], [0, 1.15, z], [0, 1.15, z], 0); return { ...MEMO, tint: '#FFF0DC', sat: .4, exposure: .92, bloom: .35 }; }; }),
  // 475.8–476.9 "o fone no ouvido": close no fone, notinhas
  cena(475.8, 476.9, { fov: 30, perto: true }, (c) => { L.corredorEscola(c); const gg = ator(c, E.GUI, 0, -1, 0); const nt = [0, 1, 2].map(() => { const s = sprite('#FFFFFF', .05, .8); c.add(s); return s; });
    return (t, k, cm, u) => { gg.place(0, -1 + u * .4, 0, 0); gg.pose(andar(t, { f: 1.6 })); rosto(gg, null, t, 'tedio'); nt.forEach((s, i) => { const f = ((u * .9 + i / 3) % 1); s.position.set(...P(gg, -.32 - f * .2, .2 + f * .3, .1)); s.material.opacity = (1 - f) * .8; });
      vai(cm, P(gg, -.7, .05, .8), P(gg, -.62, .05, .7), P(gg, -.05, -.18, 0), P(gg, -.05, -.18, 0), k); return { ...MEMO, tint: '#FFF0DC', sat: .4, exposure: .92, bloom: .35 }; }; }),
  // 476.9–479.4 "a rua, o farol de uma moto": ele atravessa; uma luz forte vem de lado e toma a tela de branco (sem mostrar batida)
  cena(476.9, 479.4, { fov: 38 }, (c) => { L.ruaOnibus(c, { ponto: false, hora: 'tarde', carros: [] }); const gg = ator(c, E.GUI, 4.2, 0, -PI / 2); const far = sprite('#FFF8E0', .6, 0); c.add(far); const fl = new THREE.PointLight('#FFF4D0', 0, 12, 1.2); c.add(fl);
    return (t, k, cm, u) => { gg.place(lerp(4.2, 2.3, u / 2.5), 0, u < .1 ? .16 : 0, -PI / 2); gg.pose(andar(t, { f: 1.6 })); rosto(gg, null, t, u > 1.4 ? 'surpreso' : 'tedio', { look: [u > 1.4 ? .8 : 0, 0] }); if (u > 1.4) gg.pose(soma(andar(t, { f: 1.6 }), { headY: -60 }));
      const q = clamp((u - .8) / 1.6); far.position.set(1.8, .9, lerp(-30, -2.2, q * q)); far.scale.setScalar(.6 + q * q * 9); far.material.opacity = .2 + q * .8; fl.position.copy(far.position); fl.intensity = q * q * 60;
      traj(cm, [5.0, 1.3, 2.7], [4.75, 1.25, 2.25], [3, 1.0, -.5], [2.2, 1.0, -1.5], easeIO(k)); return { ...MEMO, tint: '#FFF0DC', sat: .4, exposure: 1.0 + q * q * 1.2 }; }; }),
  // 479.4–484.9 "ele nunca trocou de corpo por acaso: o corpo dele tava ali, desacordado desde o primeiro dia": órbita lenta em volta da cama
  cena(479.4, 484.9, { fov: 40 }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm) => { monitorVive(Q, t); guiDorme(g, t); anaSenta(a, g, t, { lean: 16 }); rosto(a, null, t, 'triste', { look: [-.3, -.2] }); const an = .9 + k * .9; fixo(cm, [-.3 + Math.sin(an) * 2.2, 1.85, -1.0 + Math.cos(an) * 2.2], [-.25, .8, -1.05]); return D6; }; }),
  // 484.9–488.6 "e o bipe que ele ouvia toda meia-noite era o monitor do coração dele": a câmera entra na tela até a linha verde tomar tudo
  cena(484.9, 488.6, { fov: 30 }, (c) => { const { Q, g, a } = montaLeito(c);
    return (t, k, cm) => { monitorVive(Q, t, { alto: 1.3 }); guiDorme(g, t); anaSenta(a, g, t); Q.mon.updateWorldMatrix(true, false); const m = Q.mon.localToWorld(new THREE.Vector3(0, 0, .07)).toArray(); const f = Q.mon.localToWorld(new THREE.Vector3(0, 0, 1.6)).toArray();
      const e = easeIO(k); vai(cm, mixP(m, f, 1), mixP(m, f, .14), m, m, e); return { ...D6, bloom: .5 + e * .4, bloomT: .55 }; }; }),
];

export const ATO_D = [...DIA5, ...DIA6];
export { montaLeito, guiDorme, anaSenta, monitorVive, GZ };
