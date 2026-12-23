// BLOCO 7 e 8 — a pegada, a palavra escondida, a volta ao museu, as provas, a revelação M Ã E, a casa e o final (falas 18 a 24).
import { T, THREE, cena, ator, rosto, soma, vivo, vivoS, clamp, lerp, easeIO, easeOut, smooth, cabeca, G, camK, cam2,
  MUSEU, ESCURO, LEMBRA, CASA, CRET, PRE, fixo, traj, chacoalha, sprite, deitado, zumbido } from './vt_comum.js';
import { andar, ofego } from './mov.js';
import { era } from './vt_eras.js';
import { titanossauro, smilodon } from './vt_bichos.js';
import { salaPedra } from './vt_museu.js';
import { texPedra } from './vt_pedra.js';
import { casaVT } from './vt_casa.js';
import { toqueGui, turma, PE, RASGO, LETRAS } from './vt_a.js';
import { toon, cyl, sph, rb, bx, ctex } from './motor/toon.js';
import { GUI_MAGRO, GUI_ARRANHADO, GUI_VOLTA, GUI_NOVO, GUI_PIJAMA, GUIA, TIAGO, ALUNO, MAE, VISITANTE } from './vt_elenco.js';
import { alcanca } from './ik.js';

const PI = Math.PI;
const NOITE = { tint: '#C8D4FF', exposure: .85 };
/** Depois da volta: em pé atrás da caixa, olhando pra turma; Tiago do lado. */
const GX = .3, GZ = -.85, TX = .95, TZ = -.6;
const BASE = '#B8A982';                 // MESMA cor da pedra do museu
const PG = [-.087, .013, 0];            // centro da pegada no barro (mesma posição relativa da pedra)
const sentado = (t, o = {}) => soma({ hipL: [88, 6], hipR: [88, 6], knL: 88, knR: 88, lean: 4, shL: [18, 10], elL: 40, shR: [18, 10], elR: 40 }, vivoS(t, 1, .4), o);
/** A faixa de barro no Cretáceo: chão de barro em volta + a superfície desenhada (mesmo desenho da pedra). */
function barro(c, o = {}) { const T0 = texPedra({ barro: true, base: BASE, pegada: 0, letras: 0 }); const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, .39), new THREE.MeshToonMaterial({ map: T0.tx })); m.rotation.x = -PI / 2; m.position.y = .013; m.receiveShadow = true; c.add(m);
  const fx = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.2), new THREE.MeshToonMaterial({ color: BASE })); fx.rotation.x = -PI / 2; fx.position.set(0, .011, 0); fx.receiveShadow = true; c.add(fx);
  return { m, T: T0 }; }
/** Cretáceo em volta da faixa de barro. */
const cret = (c, extra = []) => era(c, 'cretaceo', { livre: [[0, 0, 6], ...extra] });
/** Gui em pé com o pé DIREITO sobre a pegada (virado pra -z: bico da marca aponta pra -z). q: 0 pé levantado → 1 pisando. */
function piso(g, q, t, o = {}) { g.place(PG[0] - .079, PG[2] + .02, 0, PI); const l = 1 - q; g.pose(soma(vivoS(t, 2, .3), { hipR: [34 * l, 0], knR: 62 * l, hipL: [6, 0], knL: 8, lean: 4 + 6 * l, shL: [14, 22], elL: 20, shR: [14, 22], elR: 20, headX: 25 }, o)); }
/** Pontinho de memória (0,5 s): tigre embaixo da árvore. */
function memoTigre(c) { const E = era(c, 'megafauna', { livre: [[0, 0, 5]] }); const tr = cyl(.34, .5, 8, '#6A4A30', 0, 4, 0, { seg: 12 }); c.add(tr); const S = smilodon(); c.add(S.g); const g = ator(c, GUI_ARRANHADO, 0, .5, PI);
  return (t, u) => { E.anima(t); S.g.position.set(1.4, 0, 1.2); S.g.rotation.y = -2.4; S.pose(t, { ruge: .7, olha: -.6 }); g.place(0, .5, 1.6, PI); g.pose({ shL: [150, 22], elL: 50, shR: [150, 22], elR: 30, hipL: [60, 10], knL: 80, hipR: [20, 10], knR: 30 }); rosto(g, null, t, 'medo'); }; }
/** Close de tela de celular (2D). */
function closeCel(c, ano) { const g = new THREE.Group(); c.add(g); g.add(new THREE.Mesh(new THREE.BoxGeometry(.08, .16, .012), new THREE.MeshToonMaterial({ color: '#1E1E22' })));
  const tx = ctex(360, 720, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2A2050'); gr.addColorStop(1, '#0E0A20'); x.fillStyle = gr; x.fillRect(0, 0, W, H); x.fillStyle = '#FFFFFF'; x.textAlign = 'center'; x.font = '200 120px Inter'; x.fillText('07:12', W / 2, 170);
    x.font = '600 24px Inter'; x.fillText('quarta-feira, 15 de outubro', W / 2, 220); x.font = '900 120px Inter'; x.fillStyle = '#5CFF8A'; x.fillText(ano, W / 2, 420); x.fillStyle = '#FFFFFF66'; x.fillRect(W / 2 - 60, H - 34, 120, 8); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(.07, .14), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); s.position.z = .0065; g.add(s); c.add(new THREE.HemisphereLight('#FFF4E6', '#3A3430', 1.2)); c.background = new THREE.Color('#2A2620'); return g; }
/** Prato de arroz com feijão. q: quanto tem (0..1). */
function prato() { const g = new THREE.Group(); g.add(cyl(.13, .1, .02, '#F4F2EC', 0, .01, 0, { seg: 24, out: .003 })); const ar = sph(.075, '#F8F4E8', -.03, .02, 0, { seg: 12 }); ar.scale.set(1, .4, 1); g.add(ar); const fe = sph(.065, '#5A3020', .045, .02, .01, { seg: 12 }); fe.scale.set(1, .35, 1); g.add(fe); g.comida = [ar, fe]; return g; }

export const ATO_E = [
  // ================================================================ A PEGADA (fala 18)
  // K1 — "e ali, no meio da lama, perto de um riacho, ele achou": ele andando até a faixa de barro
  cena(T(18, 0), T(18, 'o que veio'), { fov: 38 }, (c) => { const E = cret(c); barro(c); const g = ator(c, GUI_MAGRO, 0, 4, PI);
    return (t, k, cm, u) => { E.anima(t); const z = lerp(4.5, 1.0, smooth(clamp(u / 3.6))); g.place(-.3, z, 0, PI); g.pose(u < 3.6 ? andar(t, { f: 1.1, amp: .6, curvado: 1 }) : vivo(t, 1)); rosto(g, null, t, 'surpreso', { look: [0, -.5] });
      const hh = cabeca(g, -.2); traj(cm, [1.3, .9, -2.4], [1.1, .85, -2.0], [hh[0], hh[1], hh[2]], [hh[0], hh[1] - .25, hh[2]], easeIO(k)); return { ...CRET }; }; }),
  // K2 — "uma faixa de barro mole e fino, perfeito pra guardar uma marca": o barro liso, mesma cor da pedra
  cena(T(18, 'o que veio'), T(18, 'mas antes'), { fov: 34 }, (c) => { const E = cret(c); barro(c);
    return (t, k, cm, u) => { E.anima(t); traj(cm, [.25, .9, .95], [.15, .75, .7], [-.05, 0, .1], [-.05, 0, .05], easeIO(k)); return { ...CRET, focus: .9, range: .4 }; }; }),
  // K3 — "mas antes de pisar, ele travou": o pé parado a 5 cm do barro, câmera lenta
  cena(T(18, 'mas antes'), T(18, 'amanhã'), { fov: 30 }, (c) => { const E = cret(c); barro(c); const g = ator(c, GUI_MAGRO, 0, 0, PI); const p = new THREE.Vector3();
    return (t, k, cm, u) => { E.anima(t); piso(g, .1 + Math.sin(t * 2) * .02, t); rosto(g, null, t, 'medo'); g.legs.R.an.getWorldPosition(p); fixo(cm, [p.x + .9, .16, p.z - .25], [p.x - .05, .08, p.z]); return { ...CRET, focus: .9, range: .3 }; }; }),
  // K4 — "se a teoria tivesse errada... amanhã ele acordava 134 milhões de anos atrás": rosto tenso, coração
  cena(T(18, 'amanhã'), T(18, 'ele respirou'), { fov: 30 }, (c) => { const E = cret(c); barro(c); const g = ator(c, GUI_MAGRO, 0, 0, PI);
    return (t, k, cm, u) => { E.anima(t); piso(g, .1, t, ofego(t, .6)); rosto(g, null, t, 'medo', { look: [0, -.6] }); const b = Math.exp(-((t * 1.3) % 1) * 7); camK(cm, g, k, { d: [1.25, 1.0], a: [10, 4], y: [0, -.02] }); chacoalha(cm, .004 * b, t, 6); return { ...CRET, vig: .75 + .1 * b }; }; }),
  // K5 — "ele respirou fundo": olhos fechando
  cena(T(18, 'ele respirou'), T(18, 'olhou'), { fov: 30 }, (c) => { const E = cret(c); barro(c); const g = ator(c, GUI_MAGRO, 0, 0, PI);
    return (t, k, cm, u) => { E.anima(t); const r = Math.sin(clamp(u / 2.5) * PI); piso(g, .1, t, { headX: 10 - r * 14, lean: 2 - r * 4 }); rosto(g, null, t, 'determinado', { blink: u > 1.2 ? 1 : 0 }); camK(cm, g, k, { d: [.95, .85], a: [5, 0], y: [-.05, -.05] }); return { ...CRET, vig: .8 }; }; }),
  // K6 — "olhou pro rasgo no tênis": close no rasgo, brilho forte (pé DIREITO, lado de fora)
  cena(T(18, 'olhou'), T(18, 'e pisou'), { fov: 28 }, (c) => { const E = cret(c); barro(c); const g = ator(c, GUI_MAGRO, 0, 0, PI); const b = sprite('#FFE8A0', .05, 0); c.add(b); const p = new THREE.Vector3();
    return (t, k, cm, u) => { E.anima(t); piso(g, .1, t); rosto(g, null, t, 'determinado'); g.rasgo.getWorldPosition(p); b.position.set(p.x + .015, p.y, p.z); b.material.opacity = .45 + .3 * Math.sin(u * 7);
      fixo(cm, [p.x + .5, p.y + .12, p.z - .22], [p.x, p.y, p.z]); return { ...CRET, bloom: .8, bloomT: .65, focus: .55, range: .2 }; }; }),
  // K7 — "e pisou, a lama afundou com um barulho molhado": câmera lenta extrema, a lama subindo pelas bordas
  cena(T(18, 'e pisou'), T(18, 'quando ele tirou'), { fov: 30 }, (c) => { const E = cret(c); barro(c); const g = ator(c, GUI_MAGRO, 0, 0, PI); const p = new THREE.Vector3();
    const L = []; for (let i = 0; i < 24; i++) { const s = sph(.012 + (i % 3) * .006, '#9A8A64', 0, 0, 0, { seg: 6 }); s.userData.a = i / 24 * PI * 2; c.add(s); L.push(s); }
    return (t, k, cm, u) => { E.anima(t); const q = smooth(clamp(u / 1.6)); piso(g, .1 + .9 * q, t); g.root.position.y -= .025 * smooth(clamp((u - 1.3) / .8)); rosto(g, null, t, 'determinado'); g.legs.R.an.getWorldPosition(p);
      const sp = clamp((u - 1.4) / 1.2); L.forEach((s, i) => { const a = s.userData.a; const r = .13 + sp * .06; s.position.set(PG[0] + Math.cos(a) * r * .55, .013 + Math.sin(sp * PI) * .04 * (.5 + (i % 3) * .3), PG[2] + Math.sin(a) * r); s.visible = sp > 0; });
      fixo(cm, [p.x + .9, .16, p.z - .25], [PG[0] - .05, .08, PG[2]]); return { ...CRET, focus: .9, range: .3 }; }; }),
  // K8 — "quando ele tirou o pé, a marca tava ali, com a listra, com o desenho, com o rasgo do lado": de cima, cada parte brilha
  cena(T(18, 'quando ele tirou'), T(18, 'exatamente'), { fov: 30 }, (c) => { const E = cret(c); const B = barro(c); const g = ator(c, GUI_MAGRO, 0, 0, PI);
    const tL = T(18, 'com a listra') - T(18, 'quando ele tirou'), tD = T(18, 'com o desenho') - T(18, 'quando ele tirou'), tR = T(18, 'com o rasgo') - T(18, 'quando ele tirou');
    return (t, k, cm, u) => { E.anima(t); const lev = smooth(clamp(u / 1.0)); piso(g, 1 - lev, t); const lado = u < 1.1; g.root.visible = lado; const parte = u > tR ? 'rasgo' : u > tD ? 'desenho' : u > tL ? 'listra' : 'tudo';
      B.T.redesenha({ pegada: smooth(clamp((u - .3) / .8)), brilhoPe: u > tL ? .6 + .4 * Math.sin(u * 8) : 0, partePe: parte, letras: 0 }); if (lado) { const p = new THREE.Vector3(); g.legs.R.an.getWorldPosition(p); fixo(cm, [PG[0] + .9, .16, PG[2] - .25], [PG[0] - .05, .08, PG[2]]); } else fixo(cm, [PG[0], .62, .05], [PG[0], 0, -.005]); return { ...CRET, bloom: .6, bloomT: .72 }; }; }),
  // K9 — "exatamente a pedra do museu": fusão — a marca fresca vira a pedra do museu (mesmo ângulo)
  cena(T(18, 'exatamente'), T(18, 'e aí ele fez'), { fov: 30 }, (c) => { const E = cret(c); const B = barro(c); B.T.redesenha({ pegada: 1, letras: 0 });
    const P = texPedra({}); const st = new THREE.Mesh(new THREE.PlaneGeometry(.62, .39), new THREE.MeshBasicMaterial({ map: P.tx, transparent: true, opacity: 0, toneMapped: false })); st.rotation.x = -PI / 2; st.position.y = .016; c.add(st);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.2), new THREE.MeshBasicMaterial({ color: '#141418', transparent: true, opacity: 0 })); bd.rotation.x = -PI / 2; bd.position.y = .0145; c.add(bd);
    return (t, k, cm, u) => { E.anima(t); const f = smooth(clamp((u - .2) / 1.0)); st.material.opacity = f; bd.material.opacity = f * .85; fixo(cm, [PG[0], .62, .05], [PG[0], 0, -.005]); return { ...CRET, sat: lerp(1.2, .9, f) }; }; }),
  // K10 — "e aí ele fez uma coisa que não tava em plano nenhum, ajoelhou do lado da pegada, pegou um graveto"
  cena(T(18, 'e aí ele fez'), T(18, 'escreveu'), { fov: 34 }, (c) => { const E = cret(c); const B = barro(c); B.T.redesenha({ pegada: 1, letras: 0 }); const g = ator(c, GUI_MAGRO, .45, 0, -PI / 2); const gv = cyl(.006, .008, .32, '#5A3E26', 0, 0, 0, { seg: 5 }); c.add(gv); const h = new THREE.Vector3();
    return (t, k, cm, u) => { E.anima(t); const q = smooth(clamp(u / 1.5)); g.place(.5, 0, 0, -PI / 2); g.pose(soma(q < 1 ? soma(G.ajoelhado, { bob: -.3 * q, hipL: [92 * q, 4], hipR: [-6 * q, 4], knL: 92 * q, knR: 98 * q }) : G.ajoelhado, { lean: 18, shR: [lerp(20, 70, smooth(clamp((u - 2) / 1))), 6], elR: 30, headX: 20 }));
      rosto(g, null, t, 'triste', { look: [0, -.5] }); g.hands.R.getWorldPosition(h); const pega = u > 2.8; if (pega) { gv.position.copy(h); gv.rotation.set(0, 0, 1.0); } else { gv.position.set(.62, .01, .25); gv.rotation.set(0, 0, PI / 2); }
      traj(cm, [-.9, .75, 1.1], [-.75, .7, .85], [.4, .45, 0], [.42, .4, 0], easeIO(k)); return { ...CRET }; }; }),
  // K11 — "e escreveu no barro a única palavra": NÃO mostra as letras — só o braço e o rosto chorando de leve
  cena(T(18, 'escreveu'), T(18, 'ele deitou'), { fov: 30 }, (c) => { const E = cret(c); const B = barro(c); B.T.redesenha({ pegada: 1, letras: 0 }); const g = ator(c, GUI_MAGRO, .5, 0, -PI / 2); const gv = cyl(.006, .008, .32, '#5A3E26', 0, 0, 0, { seg: 5 }); c.add(gv); const h = new THREE.Vector3();
    return (t, k, cm, u) => { E.anima(t); g.place(.5, 0, 0, -PI / 2); const w = Math.sin(t * 5); g.pose(soma(G.ajoelhado, { lean: 22, shR: [62 + w * 8, 10 + Math.sin(t * 3.3) * 10], elR: 30 + w * 6, shL: [20, 10], elL: 40, headX: 26 })); rosto(g, null, t, 'choro', { look: [0, -.6] }); g.hands.R.getWorldPosition(h); gv.position.copy(h); gv.rotation.set(0, 0, 1.0);
      const hh = cabeca(g, .1); fixo(cm, [hh[0] - .95, hh[1] - .05, hh[2] - .45], [hh[0], hh[1] - .15, hh[2]]); return { ...CRET, focus: 1.05, range: .3, vig: .65 }; }; }),
  // K12 — "ele deitou do lado da pegada, olhando aquele céu laranja": de cima, deitado de lado; a pegada ao lado (palavra escondida)
  cena(T(18, 'ele deitou'), T(18, 'com dinossauro'), { fov: 36 }, (c) => { const E = cret(c); const B = barro(c); B.T.redesenha({ pegada: 1, letras: 0 }); const g = ator(c, GUI_MAGRO, 0, 0, 0);
    return (t, k, cm, u) => { E.anima(t); deitado(g, .55, .02, .55, 0, .5); g.pose({ shL: [20, 10], elL: 30, shR: [60, -20], elR: 60, hipL: [10, 0], hipR: [20, 0], knR: 20 }); rosto(g, null, t, 'triste', { look: [0, .6] });
      traj(cm, [.2, 2.6, .7], [.2, 2.2, .6], [.2, 0, .25], [.2, 0, .25], easeIO(k), .02); return { ...CRET, vig: .6 }; }; }),
  // K13 — "com dinossauro passando ao longe": silhuetas no horizonte laranja
  cena(T(18, 'com dinossauro'), T(18, 'e fechou'), { fov: 30 }, (c) => { const E = cret(c, [[0, -60, 40]]); const B = barro(c); B.T.redesenha({ pegada: 1, letras: 0 }); const g = ator(c, GUI_MAGRO, 0, 0, 0); const D = [0, 1, 2].map((i) => { const d = titanossauro({ escala: 1 - i * .15 }); c.add(d.g); d.g.rotation.y = PI / 2; return d; });
    return (t, k, cm, u) => { E.anima(t); deitado(g, .55, .02, .55, 0, .5); g.pose({ shL: [20, 10], elL: 30, shR: [60, -20], elR: 60 }); rosto(g, null, t, 'triste', { look: [0, .6] }); D.forEach((d, i) => { const x = -40 + u * 1.6 + i * 14; d.g.position.set(x, 0, -70 - i * 6); d.anda(u * 1.6 + i, t, { ergue: .6 }); });
      fixo(cm, [1.6, .35, 1.6], [-4, 2.5, -60]); return { ...CRET, focus: 70, range: 50, bloom: .6, bloomT: .7 }; }; }),
  // K14 — "e fechou os olhos sem saber se ia acordar em casa ou num mundo sem ar": close, a tela escurece
  cena(T(18, 'e fechou'), T(18, 'zumbido'), { fov: 30 }, (c) => { const E = cret(c); const g = ator(c, GUI_MAGRO, 0, 0, 0);
    return (t, k, cm, u) => { E.anima(t); deitado(g, .55, .02, .55, 0, .5); g.pose({ shL: [20, 10], elL: 30, shR: [60, -20], elR: 60 }); rosto(g, null, t, 'sono', { blink: u > .8 ? 1 : 0 }); const h = cabeca(g, 0); fixo(cm, [h[0] + .1, h[1] + .75, h[2] + .25], h); return { ...CRET, exposure: lerp(1, .35, smooth(k)), vig: .9 }; }; }),
  // K15 — "zumbido, calor, luz": laranja → branco (o flash total vem na tela)
  cena(T(18, 'zumbido'), T(19, 0), { fov: 30 }, (c) => { const E = cret(c); const g = ator(c, GUI_MAGRO, 0, 0, 0); const Z = zumbido(c, [.55, .3, .55], { r: .1, R: 2.5, vel: 2 });
    return (t, k, cm, u) => { E.anima(t); deitado(g, .55, .02, .55, 0, .5); g.pose({ shL: [20, 10], elL: 30, shR: [60, -20], elR: 60 }); rosto(g, null, t, 'sono', { blink: 1 }); Z(u, k, cm); const h = cabeca(g, 0); fixo(cm, [h[0] + .1, h[1] + .9, h[2] + .3], h); chacoalha(cm, .01 * k, t, 12);
      return { ...CRET, exposure: lerp(.4, 2.6, Math.pow(k, 1.5)), bloom: 1.2, bloomT: .3, tint: '#FFD8A0' }; }; }),

  // ================================================================ VOLTA AO MUSEU (falas 19 a 23)
  // M1 — GUIA: "Ei, menino, não pode encostar no vidro": ela vira brava, apontando
  cena(T(19, 0), T(20, 0), { fov: 34 }, (c) => { const S = salaPedra(c); const gu = ator(c, GUIA, -.75, .5, .9); const L = turma(c, 5); const pr = bx(.22, .3, .015, '#3A3E46', 0, 0, 0); c.add(pr); const h = new THREE.Vector3();
    return (t, k, cm, u) => { S.anima(t); const v = smooth(clamp(u / .4)); gu.root.rotation.y = lerp(1.6, .3, v); gu.pose(soma(vivo(t, 4), { shR: [88, 6], elR: 6, shL: [40, 10], elL: 90, lean: -4 })); rosto(gu, 's', t, 'bravo'); gu.hands.L.getWorldPosition(h); pr.position.copy(h); pr.rotation.set(-.4, gu.root.rotation.y, 0);
      L.forEach((a, i) => { a.pose(vivo(t, i)); rosto(a, null, t, 'surpreso', { look: [-.4, -.2] }); }); const hg = cabeca(gu, -.1); traj(cm, [.6, 1.35, 1.9], [.45, 1.32, 1.65], hg, hg, easeIO(k)); return { ...MUSEU, flash: clamp(1 - u / .5) * .9 }; }; }),
  // M2 — "o Guilherme abriu o olho e tava em pé no museu, com a mão encostada na pedra": o mesmo plano do toque, espelhado
  cena(T(20, 0), T(20, 'a excursão'), { fov: 32 }, (c) => { const S = salaPedra(c); const G1 = toqueGui(c, GUI_VOLTA);
    return (t, k, cm, u) => { S.anima(t); G1.pose(1, t, { emo: 'surpreso' }); fixo(cm, [PE[0] + .15, PE[1] + .32, PE[2] + .85], [PE[0], PE[1] + .08, PE[2] - .1]); return { ...MUSEU, focus: .65, range: .3 }; }; }),
  // M3 — "a excursão em volta, o Tiago rindo do lado dele": ele tira a mão devagar, olhando em volta
  cena(T(20, 'a excursão'), T(20, 'como se'), { fov: 36 }, (c) => { const S = salaPedra(c); const G1 = toqueGui(c, GUI_VOLTA); const L = turma(c, 7); const ti = ator(c, TIAGO, TX, TZ, -1.94); const gu = ator(c, GUIA, -.75, .5, .3);
    return (t, k, cm, u) => { S.anima(t); G1.pose(1 - smooth(clamp(u / 2)), t, { emo: 'surpreso', rosto: { look: [Math.sin(u) * .6, 0] } }); L.forEach((a, i) => { a.pose(vivo(t, i)); rosto(a, null, t, 'neutro', { look: [0, -.35] }); }); ti.pose(soma(vivo(t, 2), { bob: Math.abs(Math.sin(t * 9)) * .01 })); rosto(ti, null, t, 'rindo');
      gu.pose(soma(vivo(t, 4), G.bracoCruzado)); rosto(gu, null, t, 'bravo'); traj(cm, [1.9, 1.7, 2.6], [1.6, 1.6, 2.2], [0, .9, -.1], [0, .95, -.2], easeIO(k)); return { ...MUSEU }; }; }),
  // M4 — "como se nenhum segundo tivesse passado": o relógio de parede, mesma hora do toque
  cena(T(20, 'como se'), T(21, 0), { fov: 26 }, (c) => { const S = salaPedra(c); return (t, k, cm) => { S.anima(t); const r = S.relogio.position; traj(cm, [r.x + .1, r.y - .05, r.z + 1.3], [r.x + .05, r.y, r.z + 1.0], [r.x, r.y, r.z], [r.x, r.y, r.z], easeIO(k)); return { ...MUSEU }; }; }),
  // M5 — TIAGO: "Mano, tu tá bem? Tu tá suando": cutuca, gotas de suor na testa
  cena(T(21, 0), T(22, 0), { fov: 32 }, (c) => { const S = salaPedra(c); const g = ator(c, GUI_VOLTA, GX, GZ, PI / 2 + .45); const ti = ator(c, TIAGO, GX + .62, GZ - .05, -PI / 2 - .45); const gs = [0, 1, 2].map(() => { const s = sprite('#DFF2FF', .022, .9); c.add(s); return s; });
    return (t, k, cm, u) => { S.anima(t); g.pose(soma(vivo(t, 1), ofego(t, .5))); rosto(g, null, t, 'surpreso', { look: [.5, 0] }); ti.pose(soma(vivo(t, 2), { shR: [60 + Math.max(0, Math.sin(t * 8)) * 12, 10], elR: 20 })); rosto(ti, 't', t, 'rindo');
      const h = cabeca(g, .3); gs.forEach((s, i) => { s.position.set(h[0] - .08 + i * .07, h[1] - ((u * .08 + i * .03) % .12), h[2] - .17); }); traj(cm, [GX + .31, 1.3, GZ - 2.4], [GX + .31, 1.25, GZ - 2.0], [GX + .31, 1.05, GZ], [GX + .31, 1.05, GZ], easeIO(k)); return { ...MUSEU }; }; }),
  // M6 — "ele olhou pra mão dele, cheia de corte já cicatrizando": close na mão DIREITA
  cena(T(22, 0), T(22, 'igual'), { fov: 30, perto: true }, (c) => { const S = salaPedra(c); const g = ator(c, GUI_VOLTA, GX, GZ, PI); const h = new THREE.Vector3();
    return (t, k, cm, u) => { S.anima(t); g.pose(soma(vivo(t, 1, .4), { shR: [55, -15], elR: 95, headX: 22, headY: 20, shL: [6, 20], elL: 12 })); rosto(g, null, t, 'surpreso', { look: [.2, -.6] }); g.hands.R.getWorldPosition(h); fixo(cm, [h.x - .02, h.y + .07, h.z - .6], [h.x + .03, h.y + .03, h.z]); return { ...MUSEU, focus: .58, range: .2 }; }; }),
  // flash de 0,5 s: subindo na árvore com o tigre embaixo
  cena(T(22, 'igual'), T(22, 'igual') + .55, { fov: 40 }, (c) => { const M = memoTigre(c); return (t, k, cm, u) => { M(t, u); fixo(cm, [2.6, 1.4, 4.4], [.3, 1.4, .6]); return { ...PRE, ...LEMBRA, flash: .3 }; }; }),
  cena(T(22, 'igual') + .55, T(22, 'e o tênis'), { fov: 30, perto: true }, (c) => { const S = salaPedra(c); const g = ator(c, GUI_VOLTA, GX, GZ, PI); const h = new THREE.Vector3();
    return (t, k, cm, u) => { S.anima(t); g.pose(soma(vivo(t, 1, .4), { shR: [55, -15], elR: 95, headX: 22, headY: 20, shL: [6, 20], elL: 12 })); rosto(g, null, t, 'surpreso', { look: [.2, -.6] }); g.hands.R.getWorldPosition(h); fixo(cm, [h.x - .02, h.y + .07, h.z - .6], [h.x + .03, h.y + .03, h.z]); return { ...MUSEU, focus: .5, range: .2 }; }; }),
  // M7 — "e o tênis, no rasgo, ainda tinha um pouquinho de lama vermelha": close no tênis DIREITO
  cena(T(22, 'e o tênis'), T(22, 'lama') + .2, { fov: 28 }, (c) => { const S = salaPedra(c); const g = ator(c, GUI_VOLTA, GX, GZ, PI); const p = new THREE.Vector3(); const b = sprite('#FFB070', .06, 0); c.add(b);
    return (t, k, cm, u) => { S.anima(t); g.pose(vivo(t, 1, .3)); rosto(g, null, t, 'surpreso'); g.rasgo.getWorldPosition(p); b.position.set(p.x + .015, p.y, p.z); b.material.opacity = .3 + .25 * Math.sin(u * 6); fixo(cm, [p.x + .4, p.y + .12, p.z - .2], [p.x, p.y, p.z]); return { ...MUSEU, focus: .55, range: .2, bloom: .5, bloomT: .75 }; }; }),
  // flash de 0,5 s: o pé entrando no barro do Cretáceo
  cena(T(22, 'lama') + .2, T(22, 'lama') + .75, { fov: 30 }, (c) => { const E = cret(c); barro(c); const g = ator(c, GUI_MAGRO, 0, 0, PI); const p = new THREE.Vector3();
    return (t, k, cm, u) => { E.anima(t); piso(g, .1 + .9 * smooth(k), t); g.legs.R.an.getWorldPosition(p); fixo(cm, [p.x + .9, .16, p.z - .25], [PG[0] - .05, .08, PG[2]]); return { ...CRET, ...LEMBRA, flash: .3 }; }; }),
  cena(T(22, 'lama') + .75, T(23, 0), { fov: 28 }, (c) => { const S = salaPedra(c); const g = ator(c, GUI_VOLTA, GX, GZ, PI); const p = new THREE.Vector3();
    return (t, k, cm, u) => { S.anima(t); g.pose(vivo(t, 1, .3)); rosto(g, null, t, 'surpreso'); g.rasgo.getWorldPosition(p); fixo(cm, [p.x + .36, p.y + .1, p.z - .17], [p.x, p.y, p.z]); return { ...MUSEU, focus: .55, range: .2 }; }; }),
  // M8 — GUIA: "Como eu tava falando, esses riscos parecem formar uma palavra, mas é só coincidência": riscos ainda desfocados
  cena(T(23, 0), T(23, 'mas é'), { fov: 34 }, (c) => { const S = salaPedra(c); const gu = ator(c, GUIA, -.2, .62, .35); const L = turma(c, 4, { seed: 3 });
    return (t, k, cm, u) => { S.anima(t); gu.pose(soma(vivo(t, 4), { shR: [70, 10], elR: 15, lean: 8 })); rosto(gu, 's', t, 'feliz', { look: [.3, -.3] }); L.forEach((a, i) => { a.pose(vivo(t, i)); rosto(a, null, t, 'neutro', { look: [0, -.35] }); }); cam2(cm, gu, { headG: S.pedra, root: S.pedra } , k, { d: [2.2, 2.0], a: [-20, -10] }); return { ...MUSEU }; }; }),
  cena(T(23, 'mas é'), T(24, 0), { fov: 28 }, (c) => { const S = salaPedra(c); const gu = ator(c, GUIA, -.2, .62, .35);
    return (t, k, cm, u) => { S.anima(t); gu.pose(soma(vivo(t, 4), { shR: [70, 10], elR: 15, lean: 8 })); rosto(gu, 's', t, 'feliz'); traj(cm, [LETRAS[0] + .3, LETRAS[1] + .45, LETRAS[2] + .5], [LETRAS[0] + .2, LETRAS[1] + .4, LETRAS[2] + .4], LETRAS, LETRAS, easeIO(k)); return { ...MUSEU, focus: 1.6, range: .3, blur: 8 }; }; }),
  // ================================================================ A REVELAÇÃO (fala 24)
  // R1 — "o Guilherme chegou perto do vidro": o rosto dele se aproximando, visto de dentro da caixa
  cena(T(24, 0), T(24, 'olhou os riscos'), { fov: 32 }, (c) => { const S = salaPedra(c); const g = ator(c, GUI_VOLTA, -.05, -.8, 0);
    return (t, k, cm, u) => { S.anima(t); const q = smooth(k); g.place(.05, lerp(-.85, -.6, q), 0, 0); g.pose(soma(vivo(t, 1, .3), { lean: 22 * q, headX: 20 })); rosto(g, null, t, 'surpreso', { look: [0, -.6] }); const h = cabeca(g, .15); fixo(cm, [.12, 1.3, .2], h); return { ...MUSEU, focus: lerp(1.0, .75, q), range: .3 }; }; }),
  // R2 — "olhou os riscos do lado da pegada": PELA PRIMEIRA VEZ a câmera foca nos riscos (rack focus)
  cena(T(24, 'olhou os riscos'), T(24, 'mãe') - .3, { fov: 30 }, (c) => { const S = salaPedra(c);
    return (t, k, cm, u) => { S.anima(t); const f = smooth(clamp(u / 2.4)); S.T.redesenha({ borrado: Math.round(lerp(26, 0, f)), brilhoLetras: f > .95 ? .5 : 0 }); traj(cm, [LETRAS[0] + .02, LETRAS[1] + .42, LETRAS[2] + .2], [LETRAS[0] + .02, LETRAS[1] + .34, LETRAS[2] + .14], LETRAS, LETRAS, easeIO(k)); return { ...MUSEU, focus: .38, range: .15 }; }; }),
  // R3 — "mãe": fusão com o barro do Cretáceo — as MESMAS letras frescas
  cena(T(24, 'mãe') - .3, T(24, 'naquela noite'), { fov: 30 }, (c) => { const E = cret(c); const B = barro(c); const L = [PG[0] + .27, .013, -.02];
    return (t, k, cm, u) => { E.anima(t); B.T.redesenha({ pegada: 1, letras: 1, borrado: 0, brilhoLetras: .5 + .3 * Math.sin(u * 5) }); fixo(cm, [L[0] + .02, .4, L[2] + .15], L); return { ...CRET, ...LEMBRA, bloom: .7, bloomT: .6 }; }; }),
  // R4 — "naquela noite, ele chegou em casa, abraçou a mãe por tanto tempo": porta abrindo, abraço longo
  cena(T(24, 'naquela noite'), T(24, 'que ela'), { fov: 34 }, (c) => { const C = casaVT(c, { hora: 'noite', ano: 2026 }); const g = ator(c, GUI_VOLTA, 3.95, -1.4, 0); const m = ator(c, MAE, 3.75, -.35, PI);
    return (t, k, cm, u) => { C.abrePorta(smooth(clamp(u / .8))); const w = smooth(clamp((u - .4) / 1.0)); g.place(3.9, lerp(-2.2, -.9, w), 0, 0); m.place(3.85, -.5, 0, PI); const ab = smooth(clamp((u - 1.3) / .5));
      g.pose(ab > 0 ? soma(G.abraco, vivoS(t, 1, .3)) : andar(t, { f: 1.2 })); m.pose(soma(ab > 0 ? G.abraco : vivo(t, 2), vivoS(t, 2, .3))); rosto(g, null, t, 'choro', { blink: ab > .5 ? 1 : 0 }); rosto(m, null, t, u > 2.4 ? 'desconfiado' : 'surpreso', { look: [.3, 0] });
      traj(cm, [2.35, 1.4, -.55], [2.55, 1.38, -.65], [3.87, 1.1, -.9], [3.87, 1.15, -.7], easeIO(k)); return { ...CASA, ...NOITE }; }; }),
  // R5 — "comeu três pratos de arroz com feijão": comendo rápido, a mãe enchendo o prato de novo
  cena(T(24, 'que ela'), T(24, 'e foi'), { fov: 34 }, (c) => { const C = casaVT(c, { hora: 'noite', ano: 2026 }); const g = ator(c, GUI_VOLTA, -.97, .55, PI / 2); const m = ator(c, MAE, -.35, 1.25, PI); const P = prato(); P.position.set(-.62, .785, .55); c.add(P); const cl = cyl(.012, .015, .14, '#C8C8D0', 0, 0, 0, { seg: 6 }); c.add(cl); const h = new THREE.Vector3();
    return (t, k, cm, u) => { const e = Math.max(0, Math.sin(t * 9)); g.place(-.97, .55, .45 - .28 * .93, PI / 2); g.pose(sentado(t, { lean: 18, shR: [40 + e * 30, 8], elR: 80 + e * 30, shL: [30, 10], elL: 70, headX: 18 })); rosto(g, null, t, 'feliz', { mouth: { open: .25 * e } }); g.hands.R.getWorldPosition(h); cl.position.copy(h);
      const ciclo = (u % 2.2) / 2.2; P.comida.forEach((f) => f.scale.y = .4 * (ciclo < .8 ? 1 - ciclo * .9 : 1)); const serve = ciclo > .78; m.place(-.35, serve ? .95 : 1.25, 0, PI); m.pose(soma(vivo(t, 2), serve ? { shR: [60, 10], elR: 40, lean: 12 } : G.maosCintura)); rosto(m, null, t, 'rindo');
      fixo(cm, [.35, 1.3, -.2], [-.75, .95, .65]); return { ...CASA, ...NOITE }; }; }),
  // R6 — "e foi dormir com medo": deitado, olhos abertos, olhando o teto
  cena(T(24, 'e foi'), T(24, 'e acordou'), { fov: 34 }, (c) => { const C = casaVT(c, { hora: 'noite', ano: 2026 }); const g = ator(c, GUI_PIJAMA, 0, 0, 0);
    return (t, k, cm) => { C.vent.gira(t); deitado(g, -2.5, .5, -.6, 0); g.pose({ shL: [20, 20], elL: 30, shR: [20, 20], elR: 30 }); rosto(g, null, t, 'medo', { look: [0, .8] }); const h = cabeca(g, 0); traj(cm, [h[0] + .2, h[1] + 1.1, h[2] + .35], [h[0] + .1, h[1] + .9, h[2] + .3], h, h, easeIO(k)); return { ...CASA, tint: '#C8D2FF', exposure: .85 }; }; }),
  // R7 — "e acordou no dia seguinte, em 2026": acorda num susto; o celular diz 2026
  cena(T(24, 'e acordou'), T(24, 'vinte e seis'), { fov: 36 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2026 }); const g = ator(c, GUI_PIJAMA, -2.5, -.3, PI / 2);
    return (t, k, cm, u) => { C.vent.gira(t); g.place(-2.35, -.6, .2, PI / 2); g.pose(sentado(t, { lean: -6 + Math.exp(-u * 4) * 10, shL: [40, 30], elL: 40, shR: [40, 30], elR: 40 })); rosto(g, null, t, 'assustado', { look: [.3, 0] }); chacoalha(cm, .01 * Math.exp(-u * 3), t, 9);
      fixo(cm, [-1.85, 1.45, 1.3], [-2.6, 1.1, -.6]); return { ...CASA }; }; }),
  cena(T(24, 'vinte e seis'), T(24, 'até hoje'), { fov: 30 }, (c) => { const P = closeCel(c, '2026'); return (t, k, cm) => { traj(cm, [.02, -.02, .42], [0, 0, .34], [0, .005, 0], [0, .005, 0], easeIO(k)); return { vig: .4 }; }; }),
  // R8 — "até hoje a pedra tá lá no museu... e ri do formato de tênis": time-lapse de visitantes
  cena(T(24, 'até hoje'), T(24, 'e o guilherme'), { fov: 36 }, (c) => { const S = salaPedra(c); const V = [0, 1, 2, 3, 4, 5].map((i) => ator(c, VISITANTE(i), 0, 0, 0)); const gu = ator(c, GUIA, -.9, .45, .8);
    return (t, k, cm, u) => { S.anima(t); V.forEach((v, i) => { const q = ((u * .35 + i / 6) % 1); const dir = i % 2 ? 1 : -1; const x = dir * lerp(-3.2, 3.2, q); const z = 1.0 + (i % 3) * .35; const para = q > .4 && q < .6; v.place(para ? dir * lerp(-3.2, 3.2, .5) : x, z, 0, para ? PI : dir * PI / 2);
        v.pose(para ? soma(vivo(t, i), i % 2 ? G.apontar : {}) : andar(t * 1.5 + i, { f: 2 })); rosto(v, null, t, para ? 'rindo' : 'neutro', { look: [0, -.4] }); }); gu.pose(soma(vivo(t, 4), { shR: [60, 10], elR: 20 })); rosto(gu, null, t, 'feliz');
      traj(cm, [2.6, 1.6, 3.6], [2.2, 1.5, 3.2], [0, 1.0, 0], [0, 1.0, 0], easeIO(k)); return { ...MUSEU, mblur: .3 }; }; }),
  // R9 — "e o Guilherme nunca corrigiu ninguém": ele no meio dos visitantes, olhando de longe e sorrindo
  cena(T(24, 'e o guilherme'), T(24, 'atravessou'), { fov: 32 }, (c) => { const S = salaPedra(c); const V = [0, 1, 2].map((i) => ator(c, VISITANTE(i + 2), -.8 + i * .8, 1.3, PI)); const g = ator(c, GUI_NOVO, 1.6, 2.2, PI - .5);
    return (t, k, cm, u) => { S.anima(t); V.forEach((v, i) => { v.pose(soma(vivo(t, i), i === 1 ? G.apontar : {})); rosto(v, null, t, 'rindo', { look: [0, -.4] }); }); const olhaPe = u > 2.6; g.pose(soma(vivo(t, 1), olhaPe ? { headX: 35 } : G.maosBolso)); rosto(g, null, t, 'feliz', { look: [0, olhaPe ? -.8 : -.2] });
      const hh = cabeca(g, -.1); traj(cm, [2.75, 1.3, .95], [2.6, 1.3, 1.15], hh, hh, easeIO(k)); return { ...MUSEU, focus: 1.6, range: .6 }; }; }),
  // o tênis novo, sem rasgo
  cena(T(24, 'atravessou'), T(24, 'pra voltar'), { fov: 28 }, (c) => { const S = salaPedra(c); const g = ator(c, GUI_NOVO, 1.6, 2.2, PI - .5); const p = new THREE.Vector3();
    return (t, k, cm, u) => { S.anima(t); g.pose(vivo(t, 1, .3)); rosto(g, null, t, 'feliz'); g.legs.R.an.getWorldPosition(p); fixo(cm, [p.x + .45, p.y + .25, p.z - .4], [p.x + .02, p.y - .04, p.z - .05]); return { ...MUSEU, focus: .6, range: .25 }; }; }),
  // R10 — "pra voltar pra casa": a pedra iluminada na sala escura (igual à primeira imagem)
  cena(T(24, 'pra voltar'), T(24, 'e você'), { fov: 32, bg: '#000' }, (c) => { const S = salaPedra(c, { escuro: true }); S.lanterna.intensity = 26; const Z = zumbido(c, [PE[0], PE[1] + .02, PE[2]], { r: .1, R: .5 });
    return (t, k, cm, u) => { S.anima(t); Z(u, .25); traj(cm, [.9, 1.75, 1.6], [1.5, 2.3, 2.7], [0, 1.05, 0], [0, 1.0, 0], easeIO(k)); return { ...ESCURO, focus: 2.2, range: 1.2 }; }; }),
  // R11 — "e você...": fundo escuro (a pergunta e a linha do tempo vêm na tela)
  cena(T(24, 'e você'), 690, { fov: 32, bg: '#000' }, (c) => { const S = salaPedra(c, { escuro: true }); S.lanterna.intensity = 26;
    return (t, k, cm, u) => { S.anima(t); fixo(cm, [1.5, 2.3, 2.7], [0, 1.0, 0]); return { ...ESCURO, exposure: Math.max(.05, 1 - u / 1.2) }; }; }),
];
