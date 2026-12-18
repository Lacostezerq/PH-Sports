// BLOCO 2 e 3 — dias 1 a 3, a mãe com a vassoura, a corrida, a conta (2010, 1994, 1962), o guardanapo e "a pegada é minha" (falas 6 a 11).
import { T, THREE, cena, cam, ator, rosto, fala, soma, vivo, vivoS, andar, clamp, lerp, easeIO, easeOut, smooth, cabeca, G, camK, cam2,
  MUSEU, ESCURO, CASA, LEMBRA, E2018, E2010, E94, E62, fixo, traj, chacoalha, sprite, divisao, deitado } from './vt_comum.js';
import { ofego, correr as correrM } from './mov.js';
import { salaPedra } from './vt_museu.js';
import { casaVT, celularAno, travesseiroHeroi, vassoura, canetaAzul } from './vt_casa.js';
import { patio, ruaAno, praca62, carrinhoBebe, carroQuadrado, orelhao, radioValvula, telaGaleria, guardanapo3D } from './vt_lugB.js';
import { ctex } from './motor/toon.js';
import { GUI_PIJAMA, GUI_PIJAMA_T, GUI_MOCHILA, GUI_CRIANCA, TIAGO, ALUNO, MAE_2018, MAE_2010, POVO_94, POVO_62 } from './vt_elenco.js';
import { tunel } from './vt_a.js';
import { alcanca } from './ik.js';

const PI = Math.PI;
const sentado = (t, o = {}) => soma({ hipL: [88, 6], hipR: [88, 6], knL: 88, knR: 88, lean: 4, shL: [18, 10], elL: 40, shR: [18, 10], elR: 40 }, vivoS(t, 1, .4), o);
/** Celular na mão direita, tela virada pra câmera do close. */
const naMao = (g, cel, lado = 'R') => { const h = new THREE.Vector3(); g.hands[lado].getWorldPosition(h); cel.position.copy(h); };
/** Close de tela de celular (2D) — plano do celular cheio na câmera. */
function closeCel(c, desenho, o = {}) { const g = new THREE.Group(); c.add(g); g.add(new THREE.Mesh(new THREE.BoxGeometry(.08, .16, .012), new THREE.MeshToonMaterial({ color: o.capa || '#1E1E22' })));
  const t = ctex(360, 720, desenho); const s = new THREE.Mesh(new THREE.PlaneGeometry(.07, .14), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); s.position.z = .0065; g.add(s);
  c.add(new THREE.HemisphereLight('#FFF4E6', '#3A3430', 1.2)); const l = new THREE.PointLight('#FFE8C8', 1.2, 2); l.position.set(.1, .15, .3); c.add(l); c.background = new THREE.Color(o.bg || '#2A2620'); return g; }
const telaAno = (ano, velho) => (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, velho ? '#2A6A8A' : '#2A2050'); gr.addColorStop(1, velho ? '#1A3A4A' : '#0E0A20'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  x.fillStyle = '#FFFFFF'; x.textAlign = 'center'; x.font = '200 120px Inter'; x.fillText('07:12', W / 2, 170); x.font = '600 24px Inter'; x.fillText('terça-feira, 14 de outubro', W / 2, 220);
  x.font = '900 120px Inter'; x.fillStyle = '#FFD45A'; x.fillText(ano, W / 2, 420); x.fillStyle = '#FFFFFF66'; x.fillRect(W / 2 - 60, H - 34, 120, 8); };

export const ATO_B = [
  // ================================================================ DIA 1 (2025)
  // B1 — "Ele pegou o celular": senta na cama e pega o celular do criado-mudo
  cena(T(6, 0), T(6, 'a data na tela'), { fov: 36 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2025 }); const g = ator(c, GUI_PIJAMA, -2.5, -.3, PI / 2); C.cel.visible = false; const cel = celularAno('2025'); c.add(cel);
    return (t, k, cm, u) => { C.vent.gira(t); g.place(-2.35, -.6, .2, PI / 2); const q = smooth(clamp(u / .8)); { const base = sentado(t, { headX: 24, headY: lerp(-30, 0, q), shL: [10, 8], elL: 20 }); if (q < .5) g.pose(soma(base, { shR: [40, 30], elR: 30 })); else { const h = cabeca(g, -.05); alcanca(g, 'R', [h[0] + .28, h[1] - .22, h[2] - .02], base, { cot: 20 }); } } rosto(g, null, t, 'sonolento', { look: [0, -.4] });
      if (q < .5) { cel.position.set(-1.95, .57, -1.32); cel.rotation.set(-PI / 2, 0, .35); } else { naMao(g, cel); cel.rotation.set(-.3, -PI / 2, 0); } traj(cm, [-1.85, 1.35, 1.2], [-1.85, 1.3, 1.0], [-2.3, .95, -.7], [-2.3, .9, -.7], easeIO(k)); return { ...CASA }; }; }),
  // B2 — "a data na tela dizia 2025": close na tela de bloqueio
  cena(T(6, 'a data na tela'), T(6, 'ninguém lembrava da'), { fov: 30 }, (c) => { const P = closeCel(c, telaAno('2025')); return (t, k, cm) => { traj(cm, [.02, -.02, .42], [0, 0, .34], [0, .005, 0], [0, .005, 0], easeIO(k)); P.rotation.y = Math.sin(t * .7) * .04; return { vig: .4 }; }; }),
  // B3 — "ninguém lembrava da excursão": escola, mostra o celular pro Tiago, Tiago "que excursão?"
  cena(T(6, 'ninguém lembrava da'), T(6, 'ninguém lembrava de'), { fov: 34 }, (c) => { patio(c); const g = ator(c, GUI_MOCHILA, -.45, 3.2, PI / 2 - .3); const ti = ator(c, TIAGO, .45, 3.3, -PI / 2 + .3); const cel = celularAno('2025'); c.add(cel); const A = [ator(c, ALUNO(2), 3, -3, -.5), ator(c, ALUNO(5), -3.5, -4, .6)];
    return (t, k, cm, u) => { g.pose(soma(vivo(t, 1), { shR: [70, 20], elR: 40, headX: 5 })); rosto(g, null, t, 'preocupado', { look: [.5, -.1] }); naMao(g, cel); cel.rotation.set(0, PI / 2 + .3, 0);
      ti.pose(soma(vivo(t, 2), u > .6 ? G.ombros : {})); rosto(ti, null, t, u > .6 ? 'confuso' : 'neutro', { look: [-.5, -.2] }); A.forEach((a, i) => { a.pose(vivo(t, i + 4)); rosto(a, null, t, 'neutro'); });
      cam2(cm, g, ti, k, { d: [2.6, 2.3], a: [170, 185] }); return { sat: 1.1 }; }; }),
  // B4 — "ninguém lembrava de nada": galeria do celular sem nenhuma foto do museu
  cena(T(6, 'ninguém lembrava de'), T(6, 'achando'), { fov: 30 }, (c) => { const P = closeCel(c, telaGaleria); return (t, k, cm) => { traj(cm, [0, .03, .3], [0, -.02, .26], [0, .02, 0], [0, -.02, 0], easeIO(k)); return { vig: .45 }; }; }),
  // B5 — "achando que tava ficando louco": rosto girando devagar, efeito vertigem (câmera se afasta enquanto o zoom fecha)
  cena(T(6, 'achando'), T(6, 'dia dois'), { fov: 30 }, (c) => { const C = casaVT(c, { hora: 'tarde', ano: 2025 }); const g = ator(c, GUI_PIJAMA, -3.0, .6, PI / 2 + .6);
    return (t, k, cm, u) => { g.pose(soma(vivo(t, 1), { headZ: Math.sin(t * 1.3) * 6, shL: [40, 20], elL: 120, shR: [40, 20], elR: 120 })); rosto(g, null, t, 'assustado', { look: [Math.sin(t * 2) * .5, 0] });
      const h = cabeca(g, .12); const q = easeIO(k); const d = lerp(.75, 2.2, q); const a = PI / 2 + .6 + q * .5; cm.fov = 2 * Math.atan(.32 / d) * 180 / PI; cm.updateProjectionMatrix();
      cm.position.set(h[0] + Math.sin(a) * d, h[1], h[2] + Math.cos(a) * d); cm.up.set(Math.sin(u * .9) * .15, 1, 0).normalize(); cm.lookAt(...h); return { ...CASA, vig: .6, sat: .9 }; }; }),
  // ================================================================ DIA 2 (2022)
  // B6 — "dia dois, ele dormiu torcendo": noite, deitado, dedos cruzados
  cena(T(6, 'dia dois'), T(6, 'e acordou em'), { fov: 34 }, (c) => { const C = casaVT(c, { hora: 'noite', ano: 2025 }); const g = ator(c, GUI_PIJAMA, 0, 0, 0);
    return (t, k, cm) => { C.vent.gira(t); deitado(g, -2.5, .5, -.6, 0); g.pose({ shL: [60, 20], elL: 90, shR: [60, 20], elR: 90 }); rosto(g, null, t, 'preocupado', { blink: 1 }); traj(cm, [-1.9, 1.5, .8], [-2.0, 1.35, .55], [-2.5, .7, -1.2], [-2.5, .7, -1.2], easeIO(k)); return { ...CASA, tint: '#C8D2FF', exposure: .9 }; }; }),
  // B7 — "e acordou em 2022, quatro anos pra trás": acorda, quarto diferente
  cena(T(6, 'e acordou em'), T(6, 'o celular dele'), { fov: 38 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2022 }); const g = ator(c, GUI_PIJAMA, -2.5, -.3, PI / 2);
    return (t, k, cm, u) => { C.vent.gira(t); g.place(-2.35, -.6, .2, PI / 2); g.pose(sentado(t, { headY: Math.sin(u * 2.2) * 35, shL: [30, 30], elL: 50 })); rosto(g, null, t, 'surpreso', { look: [Math.sin(u * 2.2) * .6, .1] });
      fixo(cm, [-1.85, 1.45, 1.3], [-2.9, 1.15, -1.0]); return { ...CASA, ...E2018, tint: '#FFF4E4' }; }; }),
  // B8 — "o celular dele era outro": celular mais velho, capinha laranja
  cena(T(6, 'o celular dele'), T(6, 'o quarto tinha'), { fov: 30 }, (c) => { const P = closeCel(c, telaAno('2022', true), { capa: '#E2742A', bg: '#3A2E26' }); return (t, k, cm) => { traj(cm, [-.1, .02, .4], [-.05, 0, .35], [0, 0, 0], [0, 0, 0], easeIO(k)); P.rotation.z = .08; return { vig: .4 }; }; }),
  // B9 — "o quarto tinha pôster de jogo": panorâmica no pôster genérico (aventura, espada)
  cena(T(6, 'o quarto tinha'), T(6, 'e a voz'), { fov: 34 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2022 }); return (t, k, cm) => { C.vent.gira(t); traj(cm, [-3.2, 1.55, -.2], [-2.6, 1.6, -.35], [-3.9, 1.55, -1.7], [-2.5, 1.6, -1.7], easeIO(k)); return { ...CASA }; }; }),
  // B10 — "e a voz dele tava fina": close, ele fala "alô" (texto na tela)
  cena(T(6, 'e a voz'), T(6, 'dia três'), { fov: 30 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2022 }); const g = ator(c, GUI_PIJAMA, -3.3, .1, PI / 2 - .3);
    return (t, k, cm, u) => { g.pose(soma(vivo(t, 1), { shR: [50, 10], elR: 120, headX: -4 })); const a = u > .3 && u < 1.0; rosto(g, null, t, u > 1.0 ? 'assustado' : 'neutro', { mouth: { open: a ? .35 + .3 * Math.abs(Math.sin(u * 22)) : 0, round: a ? .7 : 0 } });
      camK(cm, g, k, { d: [1.05, .9], a: [-8, 4] }); return { ...CASA }; }; }),
  // ================================================================ DIA 3 (2018)
  // B11 — "dia três, oito anos pra trás, 2018": túnel do salto
  cena(T(6, 'dia três'), T(6, 'e foi aí'), { fov: 60, bg: '#06081A' }, (c) => { const U = tunel(c, 1.2); return (t, k, cm, u) => { U(t, k, cm, u); cm.position.set(0, 0, 3); cm.lookAt(0, 0, -10); return { bloom: .9, bloomT: .5, vig: .6 }; }; }),
  // B12 — "e foi aí que ficou assustador": sala de 2018 ainda escura, câmera avança devagar até o sofá
  cena(T(6, 'e foi aí'), T(6, 'ele acordou no sofá'), { fov: 38 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2018 }); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0); const cob = coberta(); c.add(cob);
    return (t, k, cm) => { deitado(g, 3.05, .26, -1.2, PI / 2); g.pose({ shL: [10, 10], elL: 20, shR: [10, 10], elR: 20 }); rosto(g, null, t, 'dormindo', { blink: 1 }); cob.position.set(3.15, .62, -1.18);
      traj(cm, [-.4, 1.4, 1.3], [1.3, 1.25, .6], [3.0, .7, -1.2], [3.0, .7, -1.2], easeIO(k)); return { ...CASA, ...E2018, exposure: .8, vig: .65, sat: .8 }; }; }),
  // B13 — "ele acordou no sofá da sala": acorda com coberta florida que não é dele
  cena(T(6, 'ele acordou no sofá'), T(6, 'porque o quarto'), { fov: 34 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2018 }); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0); const cob = coberta(); c.add(cob);
    return (t, k, cm, u) => { const q = smooth(clamp((u - .3) / .6)); if (q < .02) { deitado(g, 3.05, .26, -1.2, PI / 2); g.pose({}); } else { g.root.rotation.set(0, 0, 0); g.place(3.0, -1.15, .14, 0); g.pose(sentado(t, { headY: Math.sin(u * 3) * 30, shL: [40, 30], elL: 60 })); }
      rosto(g, null, t, q < .02 ? 'dormindo' : 'confuso', { blink: q < .02 ? 1 : 0, look: [Math.sin(u * 3) * .6, 0] }); cob.position.set(q < .02 ? 3.15 : 3.75, q < .02 ? .62 : .47, q < .02 ? -1.18 : -1.15); cob.rotation.set(0, q < .02 ? 0 : .3, 0); cob.scale.x = q < .02 ? 1 : .5;
      fixo(cm, [2.2, 1.25, 1.2], [3.0, .75, -1.1]); return { ...CASA, ...E2018 }; }; }),
  // B14 — "porque o quarto dele já tinha dono": porta do quarto entreaberta, câmera entrando devagar
  cena(T(6, 'porque o quarto'), T(6, 'um menino de'), { fov: 40 , perto: .25 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2018 }); const cr = ator(c, GUI_CRIANCA, 0, 0, 0); const tr = travesseiroHeroi(); c.add(tr);
    return (t, k, cm) => { deitado(cr, -2.5, .42, -.3, 0, .5); cr.pose({ shL: [30, -25], elL: 120, shR: [30, -25], elR: 120, hipL: [20, 0], knL: 30 }); rosto(cr, null, t, 'dormindo', { blink: 1 }); abracaTrav(cr, tr);
      traj(cm, [-.3, 1.45, .95], [-1.35, 1.4, .95], [-2.4, .65, -.2], [-2.45, .6, -.3], easeIO(k)); return { ...CASA, ...E2018, vig: .6, exposure: .9 }; }; }),
  // B15 — "um menino de nove anos dormindo abraçado num travesseiro": close no Gui criança (pinta no rosto)
  cena(T(6, 'um menino de'), T(6, 'ele mesmo'), { fov: 30 , perto: .25 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2018 }); const cr = ator(c, GUI_CRIANCA, 0, 0, 0); const tr = travesseiroHeroi(); c.add(tr);
    return (t, k, cm) => { deitado(cr, -2.5, .42, -.3, 0, .5); cr.pose({ shL: [30, -25], elL: 120, shR: [30, -25], elR: 120, hipL: [20, 0], knL: 30, bob: Math.sin(t * 1.6) * .004 }); rosto(cr, null, t, 'dormindo', { blink: 1 }); abracaTrav(cr, tr);
      traj(cm, [-1.55, 1.7, .3], [-1.7, 1.6, .1], [-2.5, .62, -.8], [-2.5, .6, -.85], easeIO(k)); return { ...CASA, ...E2018 }; }; }),
  // B16 — "ele mesmo": tela dividida — criança dormindo | Gui de 17 olhando pela fresta da porta
  cena(T(6, 'ele mesmo'), T(7, 0), { fov: 30 , perto: .25 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2018 }); const cr = ator(c, GUI_CRIANCA, 0, 0, 0); const tr = travesseiroHeroi(); c.add(tr);
    const D = divisao(c, (c2, cam2) => { const C2 = casaVT(c2, { hora: 'manha', ano: 2018 }); const g = ator(c2, GUI_PIJAMA_T, -1.35, .95, -PI / 2); return (t, k, cm2) => { g.pose(soma(vivo(t, 1), { lean: 8, headX: 4, shR: [40, 30], elR: 90 })); rosto(g, null, t, 'assustado', { look: [-.5, 0] }); const h = cabeca(g, .1); cm2.position.set(h[0] - 2.2, h[1] + .02, h[2] + .3); cm2.lookAt(h[0], h[1] - .02, h[2]); }; }, { fov: 28, entra: .3 });
    return (t, k, cm, u) => { deitado(cr, -2.5, .42, -.3, 0, .5); cr.pose({ shL: [30, -25], elL: 120, shR: [30, -25], elR: 120, hipL: [20, 0], knL: 30 }); rosto(cr, null, t, 'dormindo', { blink: 1 }); abracaTrav(cr, tr);
      fixo(cm, [-1.7, 1.5, -.55], [-2.5, .6, -1.1]); D(t, k, cm, u); return { ...CASA, ...E2018 }; }; }),
  // ================================================================ MÃE 2018 (falas 7, 8, 9)
  // M1 — "Quem é você?": a mãe 8 anos mais nova, de camisola, vassoura como arma
  cena(T(7, 0), T(7, 'como'), { fov: 34 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2018 }); const m = ator(c, MAE_2018, 1.0, .5, PI / 2); const v = vassoura(); c.add(v);
    return (t, k, cm, u) => { fala(m, 'm', t, 'assustado', soma({ shL: [55, 12], elL: 55, shR: [50, -10], elR: 65, lean: -6 }, { headX: -4 })); segura(m, v, 1);
      camK(cm, m, k, { d: [2.3, 1.9], a: [-25, -15], y: [-.05, -.08] }); chacoalha(cm, .004, t, 11); return { ...CASA, ...E2018 }; }; }),
  // M2 — "Como você entrou na minha casa?": avança com a vassoura (ponto de vista dele)
  cena(T(7, 'como'), T(8, 0), { fov: 30 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2018 }); const m = ator(c, MAE_2018, 1.0, .5, PI / 2); const v = vassoura(); c.add(v); const g = ator(c, GUI_PIJAMA_T, 2.6, .3, -PI / 2);
    return (t, k, cm, u) => { m.place(lerp(1.0, 1.35, smooth(k)), .5, 0, PI / 2); fala(m, 'm', t, 'bravo', { shL: [62, 12], elL: 40, shR: [55, -10], elR: 55, lean: 8 }); segura(m, v, 1 + Math.sin(u * 9) * .1);
      g.pose(soma(vivo(t, 1), { lean: -8 })); rosto(g, null, t, 'assustado'); const h = cabeca(g, .05); fixo(cm, [h[0] + .35, h[1] + .05, h[2] - .45], cabeca(m, .1)); return { ...CASA, ...E2018 }; }; }),
  // M3 — GUI: "Mãe, sou eu, o Gui": mãos pra cima, recuando pra porta
  cena(T(8, 0), T(9, 0), { fov: 34 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2018 }); const g = ator(c, GUI_PIJAMA_T, 2.6, .3, -PI / 2); const m = ator(c, MAE_2018, 1.35, .5, PI / 2); const v = vassoura(); c.add(v);
    return (t, k, cm, u) => { g.place(lerp(2.6, 3.0, smooth(k)), lerp(.3, -.1, smooth(k)), 0, -PI / 2 - .3); fala(g, 'g', t, 'desesperado', soma({ shL: [150, 30], elL: 40, shR: [150, 30], elR: 40, lean: -6 }, {}));
      m.pose({ shL: [62, 12], elL: 40, shR: [55, -10], elR: 55, lean: 6 }); rosto(m, null, t, 'bravo'); segura(m, v, 1); traj(cm, [2.0, 1.45, 1.5], [2.1, 1.4, 1.35], [2.8, 1.1, .1], [2.95, 1.1, 0], easeIO(k)); return { ...CASA, ...E2018 }; }; }),
  // M4 — MÃE: "O Gui tá dormindo no quarto, sai daqui antes que eu chame a polícia": aponta a vassoura pro quarto; criança aparece coçando o olho
  cena(T(9, 0), T(10, 0), { fov: 36 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2018 }); const m = ator(c, MAE_2018, 1.35, .5, PI / 2); const v = vassoura(); c.add(v); const cr = ator(c, GUI_CRIANCA, -1.45, .95, PI / 2);
    return (t, k, cm, u) => { const ap = t < T(9, 'sai') ? smooth(clamp((t - T(9, 'quarto')) / .4)) : 1 - smooth(clamp((t - T(9, 'sai')) / .3));
      fala(m, 'm', t, 'bravo', { shL: [62 + ap * 20, 12 + ap * 50], elL: 40 - ap * 25, shR: [55, -10], elR: 55, lean: 6, headY: ap * 40 }); segura(m, v, 1);
      const ap2 = smooth(clamp((t - T(9, 'antes')) / .5)); cr.place(lerp(-1.45, -1.25, ap2), .95, 0, PI / 2); cr.pose(soma(vivo(t, 3), { shR: [140, 10], elR: 140 })); rosto(cr, null, t, 'sonolento', { blink: .6 });
      fixo(cm, [2.9, 1.35, 1.35], [0, 1.0, .5]); return { ...CASA, ...E2018 }; }; }),
  // ================================================================ A CORRIDA E A CONTA (fala 10)
  // C1 — "Ele saiu correndo pela rua": de pijama, manhã cedo, olhando pra trás
  cena(T(10, 0), T(10, 'a própria mãe'), { fov: 38 }, (c) => { const R = ruaAno(c, 2018, { hora: 'manha' }); const g = ator(c, GUI_PIJAMA_T, 0, 0, PI);
    return (t, k, cm, u) => { const z = -u * 4.6; g.place(-R.RW / 2 - .6, z, .16, PI); g.pose(soma(correrM(t), u > 1 && u < 1.7 ? { headY: 70 } : {})); rosto(g, null, t, u > 1 && u < 1.7 ? 'assustado' : 'desesperado', { look: [0, 0] });
      fixo(cm, [-R.RW / 2 + 1.2, 1.2, z - 4.2], [-R.RW / 2 - .6, 1.0, z]); return { ...R.FX, ...E2018 }; }; }),
  // C2 — "a própria mãe não sabia quem ele era": travelling de lado, rosto triste
  cena(T(10, 'a própria mãe'), T(10, 'e quando ele'), { fov: 34 }, (c) => { const R = ruaAno(c, 2018, { hora: 'manha' }); const g = ator(c, GUI_PIJAMA_T, 0, 0, PI);
    return (t, k, cm, u) => { const z = -10 - u * 4.6; g.place(-R.RW / 2 - .6, z, .16, PI); g.pose(correrM(t)); rosto(g, null, t, 'triste'); const h = cabeca(g, 0); fixo(cm, [h[0] + 1.3, h[1] + .05, h[2] - 2.4], [h[0], h[1] - .25, h[2]]); return { ...R.FX, ...E2018, sat: .85 }; }; }),
  // C3 — "e quando ele parou pra respirar, sentado na calçada": senta no meio-fio, ofegante
  cena(T(10, 'e quando ele'), T(10, 'fez a conta que'), { fov: 34 }, (c) => { const R = ruaAno(c, 2018, { hora: 'manha' }); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0);
    return (t, k, cm, u) => { const q = smooth(clamp((u - .3) / .8)); const x = -R.RW / 2 - .3; if (q < .5) { g.place(x - .3, -20, .16, PI / 2); g.pose(soma(ofego(t, 1.5), { lean: 25, shL: [30, 0], elL: 10, shR: [30, 0], elR: 10 })); }
      else { g.place(-R.RW / 2 - .07, -20, -.1, PI / 2); g.pose(soma(meioFio(t), ofego(t, 1.2))); } rosto(g, null, t, 'cansado', { mouth: { open: .4 + .2 * Math.sin(t * 10) } });
      fixo(cm, [x + 1.4, .8, -17.7], [x + .1, .45, -20]); return { ...R.FX, ...E2018 }; }; }),
  // C4 — "fez a conta que mudou tudo, um ano, quatro anos, oito anos": conta nos dedos (os números aparecem na tela)
  cena(T(10, 'fez a conta que'), T(10, 'não era aleatório'), { fov: 30 }, (c) => { const R = ruaAno(c, 2018, { hora: 'manha' }); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0);
    return (t, k, cm, u) => { const x = -R.RW / 2 - .3; g.place(-R.RW / 2 - .07, -20, -.1, PI / 2); const d = Math.floor(clamp((t - T(10, 'um ano')) / .6, 0, 3)); g.pose(soma(meioFio(t), { shR: [60, 10], elR: 100, shL: [50, 20], elL: 90, headX: 14 })); rosto(g, null, t, 'pensando', { look: [.2, -.3] });
      traj(cm, [x + 1.2, .85, -18.4], [x + 1.0, .82, -18.8], [x + .05, .62, -20], [x + .05, .62, -20], easeIO(k)); return { ...R.FX, ...E2018 }; }; }),
  // C5 — "não era aleatório, tava dobrando": close, ele entende (TÁ DOBRANDO na tela)
  cena(T(10, 'não era aleatório'), T(10, 'dia quatro'), { fov: 30 }, (c) => { const R = ruaAno(c, 2018, { hora: 'manha' }); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0);
    return (t, k, cm, u) => { const x = -R.RW / 2 - .3; g.place(-R.RW / 2 - .07, -20, -.1, PI / 2); g.pose(soma(meioFio(t), { headX: -6, shL: [40, 20], elL: 80 })); rosto(g, null, t, u > .8 ? 'chocado' : 'pensando');
      camK(cm, g, k, { d: [1.4, .85], a: [-10, -5], y: [-.05, -.05] }); return { ...R.FX, ...E2018, vig: .5 }; }; }),
  // C6 — "dia quatro, dezesseis anos pra trás, 2010": rua de 2010
  cena(T(10, 'dia quatro'), T(10, 'ele nem tinha'), { fov: 40 }, (c) => { const R = ruaAno(c, 2010, { hora: 'dia' }); const g = ator(c, GUI_PIJAMA_T, 0, 0, PI);
    return (t, k, cm, u) => { g.place(-R.RW / 2 - 1.0, -u * 1.3, .16, PI); g.pose(andar(t, { amp: .8 })); rosto(g, null, t, 'surpreso', { look: [Math.sin(u) * .6, .1] }); traj(cm, [0, 1.6, -9], [-.5, 1.5, -8], [-R.RW / 2 - 1, 1.1, -1], [-R.RW / 2 - 1, 1.1, -2.5], easeIO(k)); return { ...R.FX, ...E2010 }; }; }),
  // C7 — "ele nem tinha nascido direito, era um bebê de colo": passa por uma mãe empurrando um carrinho de bebê
  cena(T(10, 'ele nem tinha'), T(10, 'dia cinco'), { fov: 50 }, (c) => { const R = ruaAno(c, 2010, { hora: 'dia' }); const g = ator(c, GUI_PIJAMA_T, 0, 0, PI); const m = ator(c, MAE_2010, 0, 0, 0); const cb = carrinhoBebe('#7AB8E8'); c.add(cb);
    return (t, k, cm, u) => { const x = -R.RW / 2 - 1.05, x2 = -R.RW / 2 - .45; const zg = -4 - u * 1.3, zm = -12 + u * 1.25; g.place(x, zg, .16, PI); g.pose(andar(t, { amp: .8 })); rosto(g, null, t, 'curioso', { look: [-.6, -.3] });
      m.place(x2, zm, .16, 0); m.pose(soma(andar(t + .3, { amp: .7 }), { shL: [55, 5], elL: 30, shR: [55, 5], elR: 30 })); rosto(m, null, t, 'feliz'); cb.position.set(x2, .16, zm + .75);
      const mid = (zg + zm) / 2; fixo(cm, [-1.1, 1.35, mid + .3], [-4.7, .9, mid]); return { ...R.FX, ...E2010 }; }; }),
  // C8 — "dia cinco, trinta e dois anos, 1994": rua do tetra (bandeirinhas, asfalto pintado)
  cena(T(10, 'dia cinco'), T(10, 'carro sem vidro'), { fov: 42 }, (c) => { const R = ruaAno(c, 1994); const g = ator(c, GUI_PIJAMA_T, 0, 0, PI); const P = [0, 1, 2, 3].map((i) => ator(c, POVO_94(i), (i % 2 ? 1 : -1) * (R.RW / 2 + 1.2), -6 - i * 4, i % 2 ? -PI / 2 : PI / 2));
    return (t, k, cm, u) => { g.place(0, -u * .8, 0, PI); g.pose(soma(andar(t, { amp: .6 }), { headY: Math.sin(u * 1.5) * 30 })); rosto(g, null, t, 'surpreso', { look: [0, .4] }); P.forEach((p, i) => { p.pose(soma(vivo(t, i), i % 2 ? G.comemora : {})); rosto(p, null, t, 'feliz'); });
      traj(cm, [0, .5, 2.2], [0, 1.0, 1.6], [0, 2.2, -12], [0, 1.6, -12], easeIO(k)); return { ...R.FX, ...E94 }; }; }),
  // C9 — "carro sem vidro elétrico": carro quadrado passando, motorista girando a manivela
  cena(T(10, 'carro sem vidro'), T(10, 'telefone com fio'), { fov: 34 }, (c) => { const R = ruaAno(c, 1994); const k1 = carroQuadrado('#2E6FB8'); k1.scale.setScalar(1.3); c.add(k1); const mot = ator(c, POVO_94(5), 0, 0, 0);
    return (t, k, cm, u) => { const z = -8 + u * 3; k1.position.set(-1.6, 0, z); k1.vidro(smooth(clamp(u / 1.6))); mot.root.visible = false; mot.root.rotation.y = 0; mot.pose({ hipL: [88, 6], hipR: [88, 6], knL: 88, knR: 88, shL: [70 + Math.sin(u * 12) * 25, -30], elL: 80 }); rosto(mot, null, t, 'neutro', { look: [-.4, 0] });
      fixo(cm, [-5.6, 1.5, z + 3.2], [-1.6, .9, z]); return { ...R.FX, ...E94 }; }; }),
  // C10 — "telefone com fio": orelhão, alguém falando com o fio espiral balançando
  cena(T(10, 'telefone com fio'), T(10, 'e a rua inteira'), { fov: 32 }, (c) => { const R = ruaAno(c, 1994); const o = orelhao(); o.position.set(R.RW / 2 + 1.0, .16, -6); o.rotation.y = -PI / 2; c.add(o); const p = ator(c, POVO_94(6), R.RW / 2 + .55, -6, PI / 2);
    return (t, k, cm) => { p.pose(soma(vivo(t, 2), { shR: [150, -20], elR: 150, lean: 4 })); rosto(p, null, t, 'feliz', { mouth: { open: .3 + .3 * Math.abs(Math.sin(t * 8)) } }); traj(cm, [R.RW / 2 + 1.35, 1.5, -4.0], [R.RW / 2 + 1.3, 1.45, -4.3], [R.RW / 2 + .6, 1.4, -6], [R.RW / 2 + .6, 1.4, -6], easeIO(k)); return { ...R.FX, ...E94 }; }; }),
  // C11 — "e a rua inteira pintada de verde e amarelo porque o Brasil ia ser tetra": plano alto da rua pintada + vizinhos
  cena(T(10, 'e a rua inteira'), T(10, 'dia seis'), { fov: 40 }, (c) => { const R = ruaAno(c, 1994); const g = ator(c, GUI_PIJAMA_T, 0, 0, PI); const P = [0, 1, 2, 3, 4, 5].map((i) => ator(c, POVO_94(i + 1), (i % 2 ? 1 : -1) * (R.RW / 2 + .9), -2 - i * 2.6, i % 2 ? -PI / 2 + .4 : PI / 2 - .4));
    return (t, k, cm, u) => { g.place(0, -2 - u * .6, 0, PI); g.pose(andar(t, { amp: .5 })); rosto(g, null, t, 'rindo'); P.forEach((p, i) => { p.pose(soma(vivo(t, i), i % 3 === 0 ? { shL: [160 + Math.sin(t * 8 + i) * 10, 30], elL: 10, shR: [160, 30], elR: 10 } : G.comemora)); rosto(p, null, t, 'rindo'); });
      traj(cm, [0, 7, 5], [0, 5.5, 2.5], [0, 0, -8], [0, 0, -6], easeIO(k)); return { ...R.FX, ...E94 }; }; }),
  // C12 — "dia seis, sessenta e quatro anos, 1962": rua de paralelepípedo, filtro desbotado
  cena(T(10, 'dia seis'), T(10, 'rádio de válvula'), { fov: 40 }, (c) => { const R = ruaAno(c, 1962); const g = ator(c, GUI_PIJAMA_T, 0, 0, PI);
    return (t, k, cm, u) => { g.place(.6, -u * .7, 0, PI); g.pose(andar(t, { amp: .6 })); rosto(g, null, t, 'surpreso', { look: [Math.sin(u * 1.2) * .7, .2] }); traj(cm, [2.6, 1.0, 2.2], [1.8, 1.2, 1.2], [0, 1.6, -10], [0, 1.4, -10], easeIO(k)); return { ...R.FX, ...E62 }; }; }),
  // C13 — "rádio de válvula na janela do vizinho": janela da casa antiga com o rádio de madeira chiando
  cena(T(10, 'rádio de válvula'), T(10, 'narrando'), { fov: 30 }, (c) => { const R = ruaAno(c, 1962); const cs = R.casas.find((q) => q.s < 0 && q.i === 3); const rd = radioValvula(); c.add(rd);
    const wx = -R.RW / 2 - R.CW, wz = cs.z + 1.2; rd.position.set(wx + .25, 1.11, wz); rd.rotation.y = PI / 2;
    return (t, k, cm) => { rd.mostr.material.color.setHSL(.11, .9, .6 + .1 * Math.sin(t * 13)); traj(cm, [wx + 2.0, 1.35, wz + 1.0], [wx + 1.4, 1.3, wz + .5], [wx + .2, 1.3, wz], [wx + .2, 1.3, wz], easeIO(k)); rd.rotation.z = Math.sin(t * 30) * .004; return { ...R.FX, ...E62 }; }; }),
  // C14 — "narrando o Brasil bicampeão no Chile": vizinhos de chapéu ouvindo e comemorando
  cena(T(10, 'narrando'), T(10, 'e foi em mil'), { fov: 36 }, (c) => { const R = ruaAno(c, 1962); const cs = R.casas.find((q) => q.s < 0 && q.i === 3); const wx = -R.RW / 2 - R.CW, wz = cs.z + 1.2; const rd = radioValvula(); c.add(rd); rd.position.set(wx + .25, 1.11, wz); rd.rotation.y = PI / 2;
    const P = [0, 1, 2, 3].map((i) => ator(c, POVO_62(i), wx + 1.0 + (i % 2) * .6, wz - .9 + i * .6, -PI / 2 + (i - 1.5) * .3));
    return (t, k, cm, u) => { const gol = t > T(10, 'bicampeão') ? 1 : 0; P.forEach((p, i) => { p.pose(soma(vivo(t, i), gol ? { shL: [150 + Math.sin(t * 9 + i) * 15, 30], elL: 20, shR: [150, 30], elR: 20, bob: Math.abs(Math.sin(t * 9 + i)) * .03 } : { lean: 10, headX: 10 })); rosto(p, null, t, gol ? 'rindo' : 'curioso', gol ? { mouth: { open: .6 } } : {}); });
      cam(cm, [[0, [wx + .5, 1.55, wz + 2.6]], [1, [wx + .55, 1.5, wz + 2.3]]], [[0, [wx + 1.3, 1.3, wz]], [1, [wx + 1.3, 1.3, wz]]], k); return { ...R.FX, ...E62 }; }; }),
  // C15 — "e foi em 1962, sentado num banco de praça": praça com coreto
  cena(T(10, 'e foi em mil'), T(10, 'com uma caneta'), { fov: 38 }, (c) => { const P = praca62(c); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0); const A = [ator(c, POVO_62(4), 4.6, -1.2, -.4), ator(c, POVO_62(5), -2.0, -6.0, .3)];
    return (t, k, cm, u) => { banco(g); g.pose(sentado(t, { shL: [30, 10], elL: 70, shR: [30, 10], elR: 70, headX: 18 })); rosto(g, null, t, 'pensando', { look: [0, -.5] }); A.forEach((a, i) => { a.pose(i ? andar(t, { amp: .5 }) : vivo(t, 5)); rosto(a, null, t, 'neutro'); }); A[1].place(-2.0 + u * .6, -6.0, 0, PI / 2);
      traj(cm, [2.8, 2.4, 6.5], [1.6, 1.5, 3.6], [-1, 1.2, -3], [0, .8, 0], easeIO(k)); return { ...P.FX, ...E62 }; }; }),
  // C16 — "com uma caneta emprestada e um guardanapo de padaria": guardanapo no joelho, caneta na mão
  cena(T(10, 'com uma caneta'), T(10, 'que o guilherme'), { fov: 30 }, (c) => { const P = praca62(c); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0); const gd = guardanapo3D(); c.add(gd); const cn = canetaAzul(); c.add(cn);
    return (t, k, cm, u) => { banco(g); g.pose(sentado(t, { shL: [55, 10], elL: 60, shR: [60, 15], elR: 75, headX: 30 })); rosto(g, null, t, 'pensando', { look: [0, -.8] }); poeGuardanapo(g, gd, cn, t); gd.desenha(clamp(u * 1.5, 0, 3));
      const p = gd.position; traj(cm, [p.x + .1, p.y + .5, p.z + .62], [p.x + .05, p.y + .38, p.z + .45], [p.x, p.y, p.z], [p.x, p.y, p.z], easeIO(k)); return { ...P.FX, ...E62 }; }; }),
  // C17 — "fez a conta inteira, dobrando, dobrando, dobrando": o guardanapo ocupa a tela, a conta acelera e a câmera desce
  cena(T(10, 'que o guilherme'), T(10, 'até chegar'), { fov: 30, bg: '#E8E2D4' }, (c) => { const gd = guardanapo3D(); c.add(gd); gd.scale.setScalar(4); gd.position.set(0, 0, 0); c.add(new THREE.AmbientLight('#FFF4E6', 1.6)); const cn = canetaAzul(); c.add(cn);
    return (t, k, cm, u) => { const L = 3 + Math.pow(k, 1.6) * 21; const rola = Math.max(0, (L - 12) * 34); gd.desenha(L, { rola }); const yl = .6 - ((Math.min(L, 30) - 1) * 34 - rola + 50) / 600 * 1.2; const xl = -.48 + .55 * ((L % 1));
      cn.position.set(xl, yl, .08); cn.rotation.set(.4, 0, -.5); traj(cm, [0, .05, 1.35], [0, -.05, 1.15], [0, .05, 0], [0, -.05, 0], easeIO(k)); return { vig: .35, sat: .9, tint: '#FFF8EC' }; }; }),
  // C18 — "até chegar num número": mão tremendo, últimas linhas
  cena(T(10, 'até chegar'), T(10, 'fez a caneta cair'), { fov: 30, bg: '#E8E2D4' }, (c) => { const gd = guardanapo3D(); c.add(gd); gd.scale.setScalar(4); c.add(new THREE.AmbientLight('#FFF4E6', 1.6)); const cn = canetaAzul(); c.add(cn);
    return (t, k, cm, u) => { const L = 24 + k * 2; const rola = (L - 12) * 34; gd.desenha(L, { rola, treme: 1, t }); cn.position.set(-.1 + Math.sin(t * 40) * .006, -.25 + Math.sin(t * 33) * .006, .08); cn.rotation.set(.4, 0, -.5); fixo(cm, [0, -.2, 1.0], [0, -.2, 0]); chacoalha(cm, .003, t, 5); return { vig: .5, sat: .9, tint: '#FFF8EC' }; }; }),
  // C19 — "fez a caneta cair da mão dele": câmera lenta, a caneta quica no chão de pedra
  cena(T(10, 'fez a caneta cair'), T(10, 'dia vinte e seis'), { fov: 30 }, (c) => { const P = praca62(c); const cn = canetaAzul(); c.add(cn); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0);
    return (t, k, cm, u) => { banco(g); g.pose(sentado(t, { shR: [45, 15], elR: 40, headX: 25 })); rosto(g, null, t, 'chocado'); const tt = u * .45; let y = .55 - 4.9 * tt * tt, vy; const tq = Math.sqrt(.53 / 4.9);
      if (tt > tq) { const t2 = tt - tq; const v0 = 4.9 * tq * .35 * 2; y = .02 + Math.max(0, v0 * t2 - 4.9 * t2 * t2); } cn.position.set(.18, Math.max(.02, y), .42); cn.rotation.set(PI / 2 * Math.min(1, tt / tq) + (tt > tq ? .2 * Math.sin(t2(tt, tq) * 20) : 0), 0, .6 + tt * 2);
      fixo(cm, [.5, .16, .85], [.18, .1, .42]); return { ...P.FX, ...E62, focus: .55, range: .25 }; }; }),
  // C20 — "dia vinte e seis, sessenta e sete milhões de anos": o número circulado com força
  cena(T(10, 'dia vinte e seis'), T(10, 'a idade exata'), { fov: 30, bg: '#E8E2D4' }, (c) => { const gd = guardanapo3D(); c.add(gd); gd.scale.setScalar(4); c.add(new THREE.AmbientLight('#FFF4E6', 1.6));
    return (t, k, cm, u) => { const rola = (26 - 12) * 34; gd.desenha(26, { rola, circula: smooth(clamp(u / .8)) }); const yl = .6 - (25 * 34 - rola + 50) / 600 * 1.2; traj(cm, [0, yl, 1.3], [0, yl, .98], [0, yl, 0], [0, yl, 0], easeOut(k)); return { vig: .55, tint: '#FFF4EC' }; }; }),
  // C21 — "a idade exata da pedra do museu": flash de memória da plaquinha 67 MILHÕES DE ANOS
  cena(T(10, 'a idade exata'), T(11, 0), { fov: 26, bg: '#000' }, (c) => { const S = salaPedra(c, { escuro: true }); S.lanterna.intensity = 26; S.lanterna.position.set(0, 1.6, 1.2); S.lanterna.target.position.set(0, .72, .4);
    return (t, k, cm) => { S.anima(t); traj(cm, [-.2, .85, 1.0], [-.1, .8, .8], [0, .72, .3], [0, .72, .3], easeIO(k)); return { ...ESCURO, ...LEMBRA, focus: .55, range: .25 }; }; }),
  // ================================================================ "A PEGADA É MINHA" (fala 11, sem voz — silêncio e coração)
  cena(T(11, 0), T(11, 'é'), { fov: 26 }, (c) => { const P = praca62(c); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0);
    return (t, k, cm, u) => { banco(g); g.pose(sentado(t, { shL: [45, 10], elL: 60, shR: [45, 10], elR: 60, headX: 6 })); rosto(g, null, t, 'medo', { look: [0, 0], mouth: { open: .15 } }); camK(cm, g, k, { d: [1.0, .78], a: [0, 0], y: [-.04, -.04] }); return { ...P.FX, ...E62, vig: .7 }; }; }),
  cena(T(11, 'é'), T(12, 0), { fov: 28 }, (c) => { const P = praca62(c); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0); const b = sprite('#FFE8A0', .16, 0); c.add(b); const p = new THREE.Vector3();
    return (t, k, cm, u) => { banco(g); g.pose(sentado(t, { shL: [45, 10], elL: 60, shR: [45, 10], elR: 60 })); rosto(g, null, t, 'chocado'); g.legs.R.an.getWorldPosition(p); b.position.set(p.x - .07, p.y - .03, p.z + .06); b.material.opacity = .5 + .4 * Math.sin(u * 7);
      const h = cabeca(g, 0); const q = easeIO(k); cm.position.set(lerp(h[0] + .2, p.x - .62, q), lerp(h[1], p.y + .05, q), lerp(h[2] + .8, p.z + .38, q)); cm.lookAt(lerp(h[0], p.x, q), lerp(h[1], p.y, q), lerp(h[2], p.z, q)); return { ...P.FX, ...E62, vig: .7, bloom: .6, bloomT: .7 }; }; }),
];
const t2 = (tt, tq) => tt - tq;
/** Coberta florida (não é dele). */
function coberta() { const t = ctex(256, 256, (x, W, H) => { x.fillStyle = '#E8B8C8'; x.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { const cx = (i * 97) % W, cy = (i * 61) % H; x.fillStyle = ['#C85A7A', '#F2E2A0', '#8AB87A'][i % 3]; for (let p = 0; p < 5; p++) { x.beginPath(); x.arc(cx + Math.cos(p * 1.26) * 8, cy + Math.sin(p * 1.26) * 8, 6, 0, 7); x.fill(); } } });
  const m = new THREE.Mesh(new THREE.BoxGeometry(1.25, .05, .6), new THREE.MeshToonMaterial({ map: t })); m.castShadow = true; return m; }
/** Vassoura nas duas mãos (como arma), apontando pra frente. */
function segura(m, v, s = 1) { const a = new THREE.Vector3(), b = new THREE.Vector3(); m.hands.L.getWorldPosition(a); m.hands.R.getWorldPosition(b); const mid = a.clone().lerp(b, .5); const ry = m.root.rotation.y;
  const dir = new THREE.Vector3(Math.sin(ry), .08 * s, Math.cos(ry)).normalize(); v.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); v.position.copy(mid).addScaledVector(dir, .45); v.position.x += -Math.cos(ry) * .2; v.position.z += Math.sin(ry) * .2; }
/** Sentado no meio-fio (calçada .16 acima da rua): joelhos altos, pés na rua. */
const meioFio = (t) => soma({ hipL: [60, 8], hipR: [60, 8], knL: 60, knR: 60, lean: 14, shL: [30, 5], elL: 60, shR: [30, 5], elR: 60 }, vivoS(t, 2, .4));
/** Sentado no banco da praça (banco em 0,0,0 virado pra +z, assento a .45). */
function banco(g) { g.root.rotation.set(0, 0, 0); g.place(0, .12, .45 - .28 * (g.root.scale.x || 1), 0); }
/** Guardanapo no joelho esquerdo e caneta na mão direita. */
function poeGuardanapo(g, gd, cn, t) { const kL = new THREE.Vector3(), hL = new THREE.Vector3(); g.legs.L.an.parent.getWorldPosition(kL); g.legs.L.an.parent.parent.getWorldPosition(hL); gd.position.copy(kL.lerp(hL, .45)); gd.position.y += .075; gd.position.x -= .04; gd.rotation.set(-PI / 2, 0, 0); gd.scale.setScalar(.8);
  const h = new THREE.Vector3(); g.hands.R.getWorldPosition(h); cn.position.copy(h); cn.rotation.set(.6, 0, .8); }
/** Travesseiro abraçado: deitado em cima do peito do menino, inclinado junto com ele. */
function abracaTrav(cr, tr) { const p = new THREE.Vector3(); cr.torsoG.getWorldPosition(p); tr.position.set(p.x + .04, p.y + .11, p.z + .06); tr.rotation.set(0, PI / 2, -.45); tr.scale.setScalar(.75); }
