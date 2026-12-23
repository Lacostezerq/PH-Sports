// BLOCO D (368.6 → 508.7): a pausa na van (VAI ou FICA), o 8 de volta, a fuga no sinal da Avenida do Estado, o 6 na vitrine,
// as 40 marmitas no complexo, a doutora Helena, PROMESSA x FAZER, a válvula 1 e os números subindo no ponto de ônibus.
import * as THREE from 'three';
import { cena, ator, rosto, soma, vivo, clamp, lerp, smooth, seq, move, andar, correr, sentado, sentar, ofego,
  numero, soNoReflexo, numeroReflexo, NOITE_SP, VAN, COMPLEXO, MAPA, fmt } from './nu_comum.js';
import { blend, mundo, alcanca, naMao, holoPessoa, proCeu } from './nu_base.js';
import { salaCena } from './nu_base.js';
import * as L from './nu_lugares.js';
import * as C from './nu_lugC.js';
import * as D from './nu_lugD.js';
import * as E from './nu_elenco.js';
import { motoEntrega } from './fx_lugares.js';
import { naMoto } from './nu_b.js';
import { vanCena, sobreGu, sobreFe, FB, GB } from './nu_c.js';
import { T } from './tempo.js';

const PI = Math.PI;
const V3 = (a) => new THREE.Vector3(...a);
const cam1 = (cm, p, l) => { cm.position.set(...p); cm.lookAt(...l); };
const ss = (t, a, d) => smooth(clamp((t - a) / d));

// ---------------------------------------------------------------- peças pequenas
/** Tudo fica azulado e sem cor, menos o que está em "manter". Devolve liga(on). */
function semCor(c, manter) { const L0 = [];
  c.traverse((n) => { if (!n.isMesh || !n.material || Array.isArray(n.material) || n.userData.isOutline) return; for (let p = n; p; p = p.parent) if (manter.includes(p)) return;
    const m = n.material, g = m.clone(); if (g.color) { const l = g.color.r * .3 + g.color.g * .59 + g.color.b * .11; g.color.setRGB(l * .7, l * .82, l * 1.12); } if (g.emissive) g.emissive.multiplyScalar(.25); L0.push([n, m, g]); });
  let est = false; return (on) => { if (on === est) return; est = on; L0.forEach(([n, m, g]) => { n.material = on ? g : m; }); }; }
/** Plaquinha gigante (VAI / FICA) desenhada no canvas. */
function plaquinha(txt, cor, desenho) { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 640; const x = cv.getContext('2d');
  x.fillStyle = cor; x.beginPath(); x.roundRect(20, 20, 472, 600, 50); x.fill(); x.lineWidth = 16; x.strokeStyle = '#FFFFFF'; x.stroke();
  x.font = "900 180px 'Inter', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#FFFFFF'; x.fillText(txt, 256, 170); desenho(x); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.5, .625), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthTest: false })); m.renderOrder = 30; return m; }
const heli = (x) => { x.fillStyle = '#FFFFFF'; x.beginPath(); x.ellipse(256, 430, 130, 70, 0, 0, 7); x.fill(); x.fillRect(370, 410, 110, 20); x.fillRect(110, 335, 300, 14); x.fillRect(250, 340, 12, 30); x.fillRect(200, 500, 14, 40); x.fillRect(300, 500, 14, 40); x.fillRect(170, 538, 180, 12); };
const cidade = (x) => { x.fillStyle = '#FFFFFF'; for (const [a, b, c2] of [[70, 60, 200], [140, 50, 260], [200, 70, 160], [280, 46, 300], [335, 60, 220], [400, 50, 180]]) x.fillRect(a, 560 - c2, b, c2); x.fillRect(60, 560, 400, 14); };
/** Balão de comentário (bolha) com VAI ou FICA. */
function balao(txt) { const cv = document.createElement('canvas'); cv.width = 320; cv.height = 200; const x = cv.getContext('2d'); const cor = txt === 'VAI' ? '#2A7AF0' : '#F07A1A';
  x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(10, 10, 300, 140, 60); x.fill(); x.beginPath(); x.moveTo(60, 140); x.lineTo(50, 190); x.lineTo(110, 145); x.fill(); x.font = "900 86px 'Inter', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cor; x.fillText(txt, 160, 82);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(.24, .15), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthTest: false })); m.renderOrder = 31; return m; }
/** Pilha de marmitas de alumínio amarradas (origem na base). */
function pilha(n = 6) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { g.add(E.celular ? new THREE.Mesh(new THREE.BoxGeometry(.24, .055, .17), new THREE.MeshToonMaterial({ color: i % 2 ? '#D8DCE4' : '#C8CED8' })) : null); g.children.at(-1).position.y = .03 + i * .058; }
  g.add(new THREE.Mesh(new THREE.BoxGeometry(.03, n * .058 + .02, .175), new THREE.MeshToonMaterial({ color: '#2A6AE8' }))); g.children.at(-1).position.y = n * .029; g.userData.h = n * .058; return g; }
/** Capacete branco solto (pra tirar da cabeça e segurar). */
function capBranco() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 12, 0, PI * 2, 0, PI / 2), new THREE.MeshToonMaterial({ color: '#F4F4F2' })); c.scale.set(1, .85, 1.08); g.add(c);
  const ab = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .015, 24), new THREE.MeshToonMaterial({ color: '#E8E8E4' })); g.add(ab); return g; }
/** Close de celular na mão: o aparelho fica parado diante da câmera, um polegar entra e toca. Devolve upd(t, desenho, chave, toque 0..1, [x,y]). */
function celClose(c, P, ry) { const cel = E.celular(); cel.scale.setScalar(2.2); cel.position.set(...P); cel.rotation.set(-.35, ry, 0); c.add(cel);
  const mao = new THREE.Group(); c.add(mao); const pele = new THREE.MeshToonMaterial({ color: '#C99872' }); const pal = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), pele); pal.scale.set(1.2, .5, 1.3); mao.add(pal);
  const pol = new THREE.Mesh(new THREE.CapsuleGeometry(.022, .09, 4, 10), pele); pol.position.set(0, .03, -.08); pol.rotation.x = PI / 2; mao.add(pol); const man = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .2, 14), new THREE.MeshToonMaterial({ color: '#A8E02A' })); man.position.set(0, -.02, .2); man.rotation.x = PI / 2; mao.add(man);
  return (t, des, ch, toque, uv = [0, 0]) => { cel.tela(des, ch); const alvo = cel.localToWorld(V3([uv[0] * .03, uv[1] * .06, .03 + .05 * (1 - toque)])); mao.position.copy(alvo).add(V3([0, -.06, .14 * (1 - toque) + .1])); mao.lookAt(alvo.clone().add(V3([0, 0, -1]))); return cel; }; }
/** Tela do celular: notificação de pedido. */
const telaPedido = (aceito) => (x, W, H) => { x.fillStyle = '#1A2A3A'; x.fillRect(0, 0, W, H); x.fillStyle = '#F4F4F2'; x.font = "700 22px 'Inter'"; x.textAlign = 'center'; x.fillText('11:30', W / 2, 40);
  x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(14, 90, W - 28, 250, 22); x.fill(); x.fillStyle = '#3AB84A'; x.beginPath(); x.arc(46, 124, 18, 0, 7); x.fill(); x.fillStyle = '#1A1A22'; x.textAlign = 'left'; x.font = "800 20px 'Inter'"; x.fillText('NOVO PEDIDO', 74, 131);
  x.font = "900 44px 'Inter'"; x.fillText('40', 30, 196); x.font = "800 24px 'Inter'"; x.fillText('MARMITAS', 88, 194); x.font = "600 14px 'Inter'"; x.fillStyle = '#4A4A58'; x.fillText('COMPLEXO TAMANDUATEÍ', 30, 240); x.fillText('MAUÁ', 30, 266);
  x.fillStyle = aceito ? '#1E8A34' : '#3AB84A'; x.beginPath(); x.roundRect(30, 284, W - 60, 46, 16); x.fill(); x.fillStyle = '#FFFFFF'; x.textAlign = 'center'; x.font = "900 22px 'Inter'"; x.fillText(aceito ? '✓ ACEITO' : 'ACEITAR', W / 2, 314); };
const NOMES_H = ['HAROLDO M.', 'HEITOR S.', 'HELIO R.', 'HENRIQUE B.', 'HERBERT C.', 'HILDA F.', 'HORÁCIO L.', 'HUGO N.', 'HUMBERTO A.'];
const telaFotoH = (zoom, rola) => (x, W, H) => { x.fillStyle = '#F4F2EA'; x.fillRect(0, 0, W, H); x.save(); x.translate(W / 2, H * .4); x.scale(1 + zoom * .45, 1 + zoom * .45); x.translate(-W / 2, -H * .4);
  x.fillStyle = '#1A1A22'; x.font = "800 20px 'Inter'"; x.textAlign = 'left'; x.fillText('OPERAÇÃO SERENO', 18, 40); x.fillStyle = '#C81A1A'; x.font = "700 13px 'Inter'"; x.fillText('LETRA H', 18, 62);
  for (let i = 0; i < 14; i++) { const y = 90 + i * 30 - rola * 120; if (y < 70 || y > H) continue; x.fillStyle = '#C8C4BA'; x.fillRect(16, y + 8, W - 32, 1.5); x.fillStyle = '#1A1A22'; x.font = "500 17px 'Inter'"; x.fillText(NOMES_H[i % NOMES_H.length], 22, y); } x.restore();
  x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, H - 50, W, 50); x.fillStyle = '#FFFFFF'; x.font = "600 16px 'Inter'"; x.textAlign = 'center'; x.fillText('foto  •  3 de 3', W / 2, H - 20); };

// ================================================================ 1) A PAUSA (368.6 → 384.3): tudo congela, só ele anda até a câmera
const tP = T(34, 'pausa') - .05, tVou = T(36, 'eu vou');
const twPausa = (t) => (t < tP ? t : t < tVou + .25 ? tP : t - (tVou + .25 - tP));
const pausa = [T(34, 'pausa') - .15, (a, b) => vanCena(a, b, (Q) => { const { gu, c, s2 } = Q; const cor = semCor(c, [gu.root]);
  const vai = plaquinha('VAI', '#2A7AF0', heli), fica = plaquinha('FICA', '#F07A1A', cidade); c.add(vai, fica); const luzG = new THREE.PointLight('#FFE0B8', 0, 2.2, 1.4); c.add(luzG);
  const bal = []; for (let i = 0; i < 14; i++) { const m = balao(i % 2 ? 'FICA' : 'VAI'); m.visible = false; c.add(m); bal.push(m); } const bN = balao('VAI'); bN.visible = false; c.add(bN);
  const tCom = T(34, 'comenta'), tVF = T(34, 'vai'), tQ = T(34, 'quantos'), tEu = T.ini(35), tVoz = T.ini(36);
  // caminho dele: levanta, vai de lado pro corredor (se espreme entre os joelhos), anda até perto da câmera e vira pra ela
  const cam = (t) => { const u = ss(t, tP + .2, 1.2), v = ss(t, tP + 1.4, 2.4); let x, z, ry; if (u < 1) { x = lerp(GB[0], .3, u); z = GB[1]; ry = -PI / 2; } else { x = lerp(.3, 0, v); z = lerp(GB[1], .5, v); ry = lerp(-PI / 2, 0, ss(t, tP + 3.2, .6)); } return [x, z, ry]; };
  return (t, k, cm) => { const congelado = t >= tP && t < tVou + .25; cor(congelado); luzG.intensity = congelado ? 2.2 : 0; const hg = gu.headG.getWorldPosition(new THREE.Vector3()); luzG.position.set(hg.x + .1, hg.y + .2, hg.z + .5); const volta = ss(t, tVou, .5);
    let [x, z, ry] = cam(t); if (t >= tVou) { const w = volta; x = lerp(0, .3, w); z = lerp(.5, GB[1], w); ry = lerp(0, PI, w); }
    if (t < tP + .2) { /* sentado ainda (pose da cena) */ } else if (t < tVou + .25) { gu.place(x, z, 0, ry); const anda = t > tP + 1.4 && t < tP + 3.9;
      let p = anda ? soma(andar(t, { amp: .45 }), { lean: 4 }) : soma({ shL: [14, 8], shR: [14, -8] }, vivo(t, 1, .8));
      if (t < tP + 1.4) p = blend(sentado({ shL: [20, 10], shR: [20, -10], elL: 40, elR: 40 }), soma({ shL: [14, 8], shR: [14, -8] }, vivo(t, 1, .6)), ss(t, tP + .2, .9));
      if (t >= tVF && t < tQ) p = soma(p, { shL: [70, 30], elL: 30, shR: [70, -30], elR: 30 });                               // mostra as duas plaquinhas
      if (t >= tQ && t < tEu) p = soma(vivo(t, 1, .5), { shL: [58, 34, 70], elL: 110, shR: [58, -34, -70], elR: 110, headX: 6 }); // braços cruzados, desconfiado
      if (t >= tVoz && t < tVoz + .7) p = soma(p, { shR: [165 - 60 * ss(t, tVoz + .25, .25), -30], elR: 10, headX: -20, headY: 28 }); // tapa no balão do narrador
      if (t >= tVoz + .7) p = soma(p, proCeu(t, .5));
      gu.pose(p); rosto(gu, 'gu', t, t >= tQ && t < tEu ? 'desconfiado' : t >= tVoz ? 'bravo' : 'determinado', { look: t >= tVoz ? [.5, .6] : [0, 0] }); }
    // plaquinhas balançando dos lados dele
    const pv = ss(t, tVF - .1, .35) * (1 - ss(t, tVou, .3)); for (const [m, s] of [[vai, -1], [fica, 1]]) { m.visible = pv > .01; m.scale.setScalar(pv); m.position.set(s * .5, 1.2 + Math.sin(t * 3 + s) * .03, .55); m.rotation.set(0, 0, Math.sin(t * 2.4 + s) * .12); }
    // balões subindo de baixo como bolhas
    bal.forEach((m, i) => { const t0 = tCom + i * .35; const y = (t - t0) * .55; m.visible = t > t0 && y < 1.6 && t < tVou; m.position.set((i % 2 ? 1 : -1) * (.42 + ((i * 37) % 5) / 25), .3 + y, 1.25 + (i % 3) * .05); m.rotation.z = Math.sin(t * 3 + i) * .1; });
    const yN = (t - tEu) * .5; bN.visible = t > tEu && t < tVoz + .45; bN.position.set(-.5 + yN * .3, 1.2 + yN * .5, 1.2); if (t > tVoz + .3) bN.scale.setScalar(1 + (t - tVoz - .3) * 6);
    // câmeras: geral → de frente esperando ele chegar → médio com as plaquinhas → balões
    if (t < tP + 1.6) move(cm, [FB[0] + .1, 1.6, FB[1] - .95], [FB[0] + .12, 1.58, FB[1] - .85], [GB[0], 1.2, GB[1]], [GB[0] - .1, 1.25, GB[1]], ss(t, a, tP + 1.6 - a));
    else if (t < tVF - .2) move(cm, [0, 1.38, 1.74], [0, 1.36, 1.72], [0, 1.15, -.2], [0, 1.2, .6], ss(t, tP + 1.6, tVF - tP - 1.8));
    else if (t < tVou) move(cm, [.05, 1.3, 1.76], [-.05, 1.28, 1.74], [0, 1.22, .9], [0, 1.24, .9], ss(t, tVF - .2, tVou - tVF));
    else cam1(cm, [-.3, 1.5, 1.7], [GB[0], 1.1, GB[1]]);
    return { sat: 1.15, tint: '#FFFFFF', vig: congelado ? .6 : .5, flash: t > tVou && t < tVou + .15 ? .3 : 0 }; }; }, { tw: twPausa, fov: 60, reflexo: [[0, 22300]] })];

// ================================================================ 2) O 8 DE VOLTA (384.3 → 393.1)
const BLOCO_8 = [
  [T.ini(37) - .05, (a, b) => vanCena(a, b, (Q) => { const { fe } = Q; return (t, k, cm) => { rosto(fe, null, t, 'desconfiado', { look: [0, .55] }); fe.pose(sentado(soma({ hipL: [80, 0], knL: 40, hipR: [70, 0], knR: 75, shR: [40, 10], elR: 95, headX: -10 }, vivo(t, 2, .3)))); sobreGu(cm, ss(t, a, b - a)); }; }, { reflexo: [[0, 22300]] })],
  [T(37, 'numero') - .1, (a, b) => vanCena(a, b, (Q) => { const { gu } = Q; return (t, k, cm) => { gu.pose(sentado(soma({ headY: -60, shL: [20, 10], shR: [20, -10], elL: 40, elR: 40 }, vivo(t, 1, .3)))); rosto(gu, null, t, 'medo', { look: [0, 0] });
    move(cm, [GB[0] - .6, 1.27, GB[1] - .5], [GB[0] - .5, 1.27, GB[1] - .42], [.98, 1.2, .4], [.98, 1.22, .4], ss(t, a, b - a)); return { bloom: .8 }; }; }, { reflexo: [[0, 22300], [T(37, 'oito') + .1, 8]] })],
  // Ferraz: sorriso frio, bebe o último gole, amassa o copo
  [T.ini(38) - .05, (a, b) => vanCena(a, b, (Q) => { const { fe, copo } = Q; const tB = T(38, 'garoto'), tA = T(38, 'trancado'); return (t, k, cm) => { const g = ss(t, tB - .3, .5) * (1 - ss(t, tB + .6, .4));
    fe.pose(sentado(soma({ hipL: [80, 0], knL: 40, hipR: [70, 0], knR: 75, shR: [40 + 70 * g, 10], elR: 95 + 35 * g, headX: -12 * g }, vivo(t, 2, .25)))); const am = ss(t, tA - .2, .3); copo.scale.set(1 - .45 * am, 1 - .3 * am, 1 + .2 * am); copo.rotation.z = am * .5;
    rosto(fe, 'fe', t, 'feliz', { look: [0, 0], smile: .3 }); move(cm, [FB[0] + .9, 1.38, FB[1] + .5], [FB[0] + .8, 1.36, FB[1] + .42], [FB[0], 1.3, FB[1]], [FB[0], 1.3, FB[1]], ss(t, a, b - a)); return { vig: .6 }; }; }, { reflexo: [[0, 8]] })],
];

// ================================================================ 3) A FUGA NO SINAL VERMELHO (393.1 → 415.2)
function avenida(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 46, bg: '#06081A', perto: .1 }, (c) => {
    const A = D.avenidaEstado(c); const gu = ator(c, E.GU, 0, 0, 0); gu.root.visible = false; const s1 = ator(c, E.SEGURANCA(0), 0, 0, 0); s1.root.visible = false;
    const motoQ = []; A.motos.forEach(([m, x, z], i) => { if (x > 3 && Math.abs(z + .7) < 1.7) { m.visible = false; return; } const k = ator(c, E.MOTOBOY(i), x, z + .22, PI); k.place(x, z + .22, .34, PI); motoQ.push({ m, k, i }); });
    const Q = { A, gu, s1, motoQ, c, e: {} }; const U = fn(Q);
    return (t, k, cm, u) => { motoQ.forEach(({ m, k: r, i }) => { r.pose(soma({ hipL: [70, 12], hipR: [70, 12], knL: 85, knR: 85, lean: 10, shL: [40, 14], shR: [40, -14], elL: 30, elR: 30, headY: Math.sin(t * .7 + i) * 18 }, vivo(t, i, .3))); rosto(r, null, t, 'neutro', { look: [Math.sin(t * .5 + i) * .4, 0] }); });
      const r = U(t, k, cm, u) || {}; return { ...NOITE_SP, ...r }; }; }); }
const VZ = -1;   // onde a van para
const vanChega = (t, tStop) => { const d = Math.max(0, tStop - t); return VZ + 3 * d * d; };
const BLOCO_FUGA = [
  // 393.1 — a van freia no sinal vermelho, ao lado do corredor de motoboys
  [T.ini(39) - .05, (a, b) => avenida(a, b, (Q) => { const { A } = Q; const tS = T(39, 'na') + .1; return (t, k, cm) => { const z = vanChega(t, tS); A.V.g.position.z = z; A.V.roda(-z * 2);
    move(cm, [9.5, .9, 4], [8.5, 1.1, 2], [1.75, 1.0, z + 1], [1.75, 1.6, VZ], ss(t, a, b - a)); return { blur: t < tS ? .25 : 0 }; }; })],
  // 395.7 — dentro: o segurança cochilando (cabeça caindo), o Ferraz no telefone de costas
  [T(39, 'o', 1) - .05, (a, b) => vanCena(a, b, (Q) => { const { fe, s1, copo, c } = Q; copo.visible = false; const cel = E.celular(); const fC = naMao(c, fe, cel, 'R', [0, -.04, .05], [-1.3, 0, 0]);
    return (t, k, cm) => { const cai = Math.max(0, Math.sin((t - a) * 1.4)); s1.pose(sentado(soma({ headX: 10 + 38 * cai, lean: 6 + 10 * cai, shL: [10, 8], shR: [10, 8] }, vivo(t, 4, .2)))); rosto(s1, null, t, 'sono', { blink: 1 });
      fe.pose(sentado(soma({ hipL: [80, 0], knL: 40, hipR: [70, 0], knR: 75, headY: 85, lean: -4, shR: [140, 30], elR: 140 }, vivo(t, 2, .25)))); fC(); rosto(fe, null, t, 'neutro', { look: [0, 0], mouth: .3 + .3 * Math.abs(Math.sin(t * 9)) });
      move(cm, [GB[0] - .8, .95, GB[1] - 1.05], [GB[0] - .72, .95, GB[1] - 1.0], [GB[0], 1.2, GB[1] - .8], [GB[0], 1.2, GB[1] - .7], ss(t, a, b - a)); }; }, { reflexo: [[0, 8]] })],
  // 398.5 — o Guilherme olha pela janela, pro sinal (luz vermelha no rosto)
  [T(39, 'e dois') - .05, (a, b) => vanCena(a, b, (Q) => { const { gu, c } = Q; const lv = new THREE.PointLight('#FF2A2A', 2.2, 3, 1.2); lv.position.set(1.3, 1.5, -.4); c.add(lv);
    return (t, k, cm) => { lv.intensity = 1.8 + .4 * Math.sin(t * 2); gu.pose(sentado(soma({ headY: -55, shL: [20, 10], shR: [20, -10], elL: 40, elR: 40 }, vivo(t, 1, .3)))); rosto(gu, null, t, 'determinado', { look: [-.6, .1] });
      move(cm, [GB[0] - .75, 1.32, GB[1] + .65], [GB[0] - .68, 1.3, GB[1] + .58], [GB[0], 1.3, GB[1]], [GB[0], 1.3, GB[1]], ss(t, a, b - a)); }; }, { reflexo: [[0, 8]] })],
  // 401.7 — "nenhum sinal da Avenida do Estado dura menos de noventa segundos": cronômetro holográfico em cima do semáforo
  [T(39, 'nenhum') - .05, (a, b) => avenida(a, b, (Q) => { const { A, c } = Q; A.V.g.position.z = VZ; const cr = L.holoPlaca(1.6, .7, () => {}, { normal: true }); c.add(cr); const cv = document.createElement('canvas'); cv.width = 320; cv.height = 140; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .7), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false })); c.add(pl); cr.visible = false; let ult = -1; const t90 = T(39, 'noventa');
    return (t, k, cm) => { const s = Math.max(0, 90 - Math.floor(Math.max(0, t - t90 + .4) * 1)); if (s !== ult) { ult = s; const x = cv.getContext('2d'); x.clearRect(0, 0, 320, 140); x.fillStyle = 'rgba(20,10,10,.6)'; x.beginPath(); x.roundRect(4, 4, 312, 132, 20); x.fill(); x.strokeStyle = '#FF3A3A'; x.lineWidth = 6; x.stroke(); x.font = "900 96px 'IBM Plex Mono', monospace"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#FF4A4A'; x.fillText(s + ' s', 160, 76); tx.needsUpdate = true; }
      const ap = ss(t, t90 - .5, .4); pl.scale.setScalar(Math.max(.01, ap)); pl.position.set(A.TOPO_SEM[0], A.TOPO_SEM[1] + .5, A.TOPO_SEM[2]); pl.lookAt(cm.position);
      move(cm, [1.5, 1.6, 6], [1.8, 2.4, 3], [A.TOPO_SEM[0], 5, A.TOPO_SEM[2]], [A.TOPO_SEM[0], 6, A.TOPO_SEM[2]], ss(t, a, b - a)); }; })],
  // 404.5 — o Guilherme olha do cronômetro pra trava da porta (olhos indo e voltando)
  [T(39, 'segundos') - .05, (a, b) => vanCena(a, b, (Q) => { const { gu } = Q; return (t, k, cm) => { const o2 = Math.sin((t - a) * 5) > 0 ? 1 : 0; gu.pose(sentado(soma({ headY: o2 ? -40 : 30, shL: [20, 10], shR: [20, -10], elL: 40, elR: 40, lean: 6 }, vivo(t, 1, .3)))); rosto(gu, null, t, 'determinado', { look: [o2 ? -.6 : .6, -.1] });
    const h = gu.headG.getWorldPosition(new THREE.Vector3()); move(cm, [h.x - 1.3, h.y + .34, h.z + .1], [h.x - 1.2, h.y + .33, h.z + .08], [h.x, h.y + .3, h.z], [h.x, h.y + .3, h.z], ss(t, a, b - a)); }; }, { reflexo: [[0, 8]], fov: 38 })],
  // 405.3 — "ele chutou a porta lateral, rolou no asfalto": a trava vira, a porta corre no trilho, ele pula, rola e levanta
  [T(39, 'ele chutou') - .1, (a, b) => avenida(a, b, (Q) => { const { A, gu } = Q; A.V.g.position.z = VZ; const tT = a + .25, tA = a + .55, tPu = a + 1.15, tR = a + 1.5, tL = a + 2.25; gu.root.visible = true;
    return (t, k, cm) => { A.trava.rotation.x = -ss(t, tT, .2) * 1.2; A.abrePorta(ss(t, tA, .45)); const pz = VZ + .3;
      if (t < tPu) { gu.place(2.45, pz, .36, PI / 2); gu.pose(soma({ hipL: [80, 0], knL: 85 - 85 * ss(t, tA - .1, .3), hipR: [75, 0], knR: 80, lean: -8, shL: [30, 10], shR: [40, -10] }, vivo(t, 1, .3))); }
      else if (t < tR) { const u = (t - tPu) / (tR - tPu); gu.place(lerp(2.45, 3.4, u), pz, .36 + Math.sin(u * PI) * .35 - .36 * u, PI / 2); gu.pose({ hipL: [60, 0], hipR: [30, 0], knL: 70, knR: 40, lean: 24, shL: [60, 20], shR: [60, -20], elL: 40, elR: 40 }); }
      else if (t < tL) { const u = (t - tR) / (tL - tR); gu.place(lerp(3.4, 4.6, u), pz + u * .6, .25 + Math.sin(u * PI) * .1, PI / 2); gu.root.rotation.x = 0; gu.root.rotateOnAxis(V3([0, 0, 1]), 0); gu.root.rotation.z = -u * PI * 2; gu.pose({ hipL: [110, 0], hipR: [110, 0], knL: 120, knR: 120, lean: 60, shL: [90, 20], shR: [90, -20], elL: 90, elR: 90, headX: 30 }); }
      else { gu.root.rotation.z = 0; const u = (t - tL) / (b - tL); gu.place(4.6 + u * .3, pz + .6 + u * 4.5, 0, PI * .02); gu.pose(correr(t, 2.9)); }
      rosto(gu, null, t, 'determinado'); move(cm, [5.6, .9, -3.8], [6.0, 1.0, -3.4], [2.8, 1.0, pz], [4.4, .8, pz + 1.0], ss(t, a, b - a)); return { blur: t > tPu && t < tL ? .3 : 0 }; }; }, { fov: 50 })],
  // 407.6 — aéreo: ele some entre os 30 motoboys; o segurança desce da van e procura
  [T(39, 'e sumiu') - .05, (a, b) => avenida(a, b, (Q) => { const { A, gu, s1 } = Q; A.V.g.position.z = VZ; A.abrePorta(1); gu.root.visible = true; s1.root.visible = true; const tD = a + .9;
    return (t, k, cm) => { const u = clamp((t - a) / (b - a)); gu.place(5.2, VZ + 3 + u * 16, 0, 0); gu.pose(correr(t, 2.9)); rosto(gu, null, t, 'determinado');
      const d = ss(t, tD, .6); s1.place(lerp(2.45, 3.3, d), VZ + .3, lerp(.36, 0, d), PI / 2 + Math.sin(t * 1.6) * 1.1 * d); s1.pose(soma(d < 1 ? { hipL: [60 * (1 - d), 0], knL: 60 * (1 - d) } : {}, vivo(t, 4, .6), { headY: Math.sin(t * 2.2) * 40 * d })); rosto(s1, null, t, 'bravo');
      move(cm, [10, 14, 5], [10.5, 15, 11], [3.5, 0, 3], [4.5, 0, 10], ss(t, a, b - a)); }; }, { fov: 48 })],
  // 410.9 — no meio deles: jaquetas coloridas, a verde dele some no meio
  [T(39, 'o unico') - .05, (a, b) => avenida(a, b, (Q) => { const { A, gu } = Q; A.V.g.position.z = VZ; A.abrePorta(1); gu.root.visible = true;
    return (t, k, cm) => { const u = clamp((t - a) / (b - a)); gu.place(5.2, 3 - u * 5, 0, PI); gu.pose(soma(andar(t, { amp: .8, f: 2.2 }), { lean: 26, headX: -12, knL: 25, knR: 25 })); rosto(gu, null, t, 'medo', { look: [.5, 0] });
      move(cm, [6.0, .8, -6.5], [6.0, .8, -6.0], [4.6, .9, 1], [4.6, .9, 0], ss(t, a, b - a)); }; }, { fov: 44 })],
];

// ================================================================ 4) O 6 NA VITRINE (415.2 → 431.0)
function vitrine(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 44, bg: '#04060E', perto: .05 }, (c) => {
    const R = D.ruaVitrine(c); const gu = ator(c, E.GU, 6.2, -10, 0); const NG = soNoReflexo(R.esp, numeroReflexo(c, gu, [[0, 6]], { h: .2 }));
    const Q = { R, gu, NG, c, e: {} }; const U = fn(Q); return (t, k, cm, u) => { NG.upd(t); const r = U(t, k, cm, u) || {}; return { ...NOITE_SP, bloom: .5, ...r }; }; }); }
const BLOCO_VITRINE = [
  [T(39, 'e duas') - .05, (a, b) => vitrine(a, b, (Q) => { const { gu } = Q; return (t, k, cm) => { const u = clamp((t - a) / (b - a)); const z = lerp(-9, -1.6, u); gu.place(6.0, z, 0, 0); gu.pose(soma(andar(t, { amp: .75 }), ofego(t, 1))); rosto(gu, null, t, 'medo', { look: [Math.sin(t) * .5, 0], mouth: .4 });
    move(cm, [4.2, 1.3, z + 3.2], [4.4, 1.3, z + 2.6], [6.0, 1.0, z], [6.4, 1.1, z + .2], ss(t, a, b - a)); }; })],
  [T(39, 'ele viu') - .05, (a, b) => vitrine(a, b, (Q) => { const { gu } = Q; return (t, k, cm) => { const v = ss(t, a, .6); gu.place(6.0 + .5 * v, -.1, 0, lerp(0, PI / 2, v)); gu.pose(soma(vivo(t, 1, .6), ofego(t, .6))); rosto(gu, null, t, 'surpreso', { look: [0, 0] });
    move(cm, [5.2, 1.45, -1.8], [5.9, 1.45, -1.0], [7.9, 1.55, .2], [7.9, 1.6, .15], ss(t, a, b - a)); return { bloom: .7 }; }; })],
  // "Seis?": rosto perto do vidro, a respiração embaça
  [T.ini(40) - .05, (a, b) => vitrine(a, b, (Q) => { const { gu, R } = Q; const tO = T(40, 'ou seja'); return (t, k, cm) => { const v = ss(t, a, .8); gu.place(6.5 + .7 * v, -.1, 0, PI / 2); gu.pose(soma(vivo(t, 1, .5), { lean: 12 * v, headX: 8 * v }, ofego(t, .5)));
    R.baf.material.opacity = v * (.25 + .2 * Math.max(0, Math.sin(t * 4))); R.baf.scale.setScalar(.7 + .3 * Math.max(0, Math.sin(t * 4)));
    rosto(gu, 'gu', t, t < tO ? 'surpreso' : 'medo', { look: [0, 0] }); move(cm, [7.0, 1.48, -1.0], [7.1, 1.48, -.85], [7.92, 1.5, .1], [7.92, 1.5, .05], ss(t, a, tO - a)); return { bloom: .7 }; }; })],
  // "alguém vai me pegar antes do cloro": olha por cima do ombro; um carro passa devagar, faróis apagados
  [T(40, 'ou seja') - .05, (a, b) => vitrine(a, b, (Q) => { const { gu, c } = Q; const car = L.carro({ cor: '#1A1C22' }); c.add(car.g || car); const cg = car.g || car; car.farol && car.farol(false);
    return (t, k, cm) => { gu.place(7.2, -.1, 0, PI / 2); gu.pose(soma(vivo(t, 1, .5), { headY: -120 * ss(t, a + .2, .5), lean: 6 }, ofego(t, .5))); rosto(gu, 'gu', t, 'medo', { look: [-.6, 0] });
      cg.position.set(-1.5, 0, lerp(16, -10, clamp((t - a) / (b - a + 1.5)))); cg.rotation.y = PI;
      move(cm, [6.2, 1.5, -2.8], [6.0, 1.5, -2.6], [7.0, 1.3, 0], [3, 1.0, 3], ss(t, a, b - a)); }; })],
];

// ================================================================ 5) AS 40 MARMITAS NO COMPLEXO (431.3 → 465.8)
function complexoCena(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 44, bg: '#5AA8F2', perto: .1 }, (c) => {
    const X = D.complexo(c, { ceu: o.ceu || 'dia', vagoes: o.vagoes ?? 1 }); const Q = { X, c, e: {} }; const U = fn(Q);
    return (t, k, cm, u) => { X.vento(t, o.ceu === 'tempestade' ? 2 : .4); const r = U(t, k, cm, u) || {}; return { ...COMPLEXO, ...r }; }; }); }
const BLOCO_MARMITA = [
  // 431.3 — celular: "40 MARMITAS — COMPLEXO TAMANDUATEÍ — MAUÁ"; o dedo aperta ACEITAR
  [T.ini(41) - .05, (a, b) => complexoCena(a, b, (Q) => { const { c } = Q; const M = motoEntrega('#2A2A30'); M.g.position.set(4.6, 0, 45.6); M.g.rotation.y = PI; c.add(M.g); const CC = celClose(c, [4.0, 1.25, 45.0], 0); const tA = T(41, 'aceitou');
    return (t, k, cm) => { const toque = ss(t, tA - .45, .3) * (1 - ss(t, tA + .25, .3)); CC(t, telaPedido(t > tA), t > tA ? 'a' : 'p', toque, [0, -.62]);
      move(cm, [4.0, 1.55, 45.42], [4.0, 1.5, 45.36], [4.0, 1.25, 45.0], [4.0, 1.25, 45.0], ss(t, a, b - a)); return { bloom: .3 }; }; }, { fov: 40 })],
  // 437.9 — chega de moto com as pilhas na garupa; o porteiro levanta a cancela, ele passa
  [T(41, 'portaria') - .45, (a, b) => complexoCena(a, b, (Q) => { const { c, X } = Q; const gu = ator(c, E.GU, 4, 46, PI); const M = motoEntrega('#2A2A30'); M.g.rotation.y = PI; c.add(M.g); const P1 = pilha(7), P2 = pilha(7); M.g.add(P1, P2); P1.position.set(-.13, .95, -.62); P2.position.set(.13, .95, -.62);
    const por = ator(c, E.GENTE(5, { camisa: '#2A4A8A' }), -.5, 35.3, PI / 2); const tC = a + 1.3; return (t, k, cm) => { const z = t < tC ? lerp(48, 36.8, ss(t, a, 1.3)) : lerp(36.8, 26, ss(t, tC + .6, b - tC - .6)); M.g.position.set(4, 0, z); M.roda(-z); gu.place(4, z + .22, .34, PI); naMoto(gu, M, t, t > tC - .2 && t < tC + .6 ? 1 : 0); rosto(gu, null, t, 'neutro', { look: [-.3, 0] });
      X.cancela(ss(t, tC, .7)); por.pose(soma(vivo(t, 5, .6), t > tC - .5 && t < tC + .4 ? { shR: [70, -20], elR: 20 } : {})); rosto(por, null, t, 'neutro', { look: [.5, 0] });
      move(cm, [9, 1.6, 31], [8, 2.2, 29], [4, 1.0, 37], [4, 1.0, 31], ss(t, a, b - a)); }; })],
  // 441.7 — plano geral revelando o complexo: 6 tanques, o "4", canos amarelos, o vagão-tanque preto, céu azul
  [T(41, 'foi ele') - .05, (a, b) => complexoCena(a, b, (Q) => (t, k, cm) => { move(cm, [-6, 2.5, 33], [12, 26, 44], [0, 6, 0], [4, 5, 0], ss(t, a, b - a)); return {}; }, { fov: 50 })],
  // 443.7 — a doutora Helena empurra a porta da sala de controle, sai; pega as pilhas das mãos dele e põe na mesa
  [T(41, 'engenheira-chefe') - .05, (a, b) => complexoCena(a, b, (Q) => { const { c, X } = Q; const he = ator(c, E.HELENA, -12, 20, PI / 2); const gu = ator(c, E.GU, -7.1, 22.6, -PI / 2); 
    const P = pilha(7), P2 = pilha(7); c.add(P, P2); const tPo = a + .3, tSai = a + .8, tPega = a + 3.2, tMesa = a + 4.4; const [mx, mz] = X.MESA;
    return (t, k, cm) => { X.portaSala(ss(t, tPo, .4) * (1 - ss(t, tSai + 1.2, .6)));
      const w = ss(t, tSai, 2.2); const hx = lerp(-11.6, -7.9, w), hz = lerp(19.9, 21.75, w); he.place(hx, hz, 0, lerp(PI / 2, PI * .3, w)); let ph = w > 0 && w < 1 ? andar(t, { amp: .7 }) : vivo(t, 3, .6);
      if (t < tSai) ph = soma(vivo(t, 3, .5), { shR: [70, -10], elR: 10 }); rosto(he, null, t, 'neutro', { look: [.4, 0] });
      // pilhas: nas mãos dele → nas dela → na mesa
      const gH = V3([-7.45, .95, 22.6]); const hH = he.root.localToWorld(V3([0, .95 / (he.root.scale.x || 1), .32])); const mesa = V3([mx + .2, .8, mz]);
      const pa = t < tPega ? gH : t < tMesa ? hH.clone().lerp(mesa, ss(t, tMesa - .6, .6)) : mesa; P.position.copy(pa).add(V3([0, 0, -.13])); P2.position.copy(pa).add(V3([0, 0, .13])); if (t > tMesa) { P.position.set(mx + .2, .8, mz - .2); P2.position.set(mx + .5, .8, mz + .15); }
      const pg = soma(vivo(t, 1, .4), {}); if (t < tPega + .2) { const q = alcanca(gu, 'L', [pa.x + .02, pa.y + .2, pa.z - .26], pg); alcanca(gu, 'R', [pa.x + .02, pa.y + .2, pa.z + .26], q); } else gu.pose(pg); rosto(gu, null, t, 'neutro', { look: [-.3, 0] });
      if (t > tPega - .3 && t < tMesa + .1) { const q = alcanca(he, 'L', [pa.x - .02, pa.y + .2, pa.z - .26], ph); alcanca(he, 'R', [pa.x - .02, pa.y + .2, pa.z + .26], q); } else he.pose(ph);
      move(cm, [-5.4, 1.7, 19.0], [-5.6, 1.65, 19.3], [-9.4, 1.2, 21.0], [-7.6, 1.15, 22.2], ss(t, a, b - a)); }; })],
];
/** Os dois na mesa das marmitas, o tanque 4 enorme ao fundo. */
function mesaHelena(a, b, fn, o = {}) { return complexoCena(a, b, (Q) => { const { c, X } = Q; const [mx, mz] = X.MESA; const he = ator(c, o.semCap ? E.HELENA_SEM : E.HELENA, mx + .9, mz - .9, PI * .25); const gu = ator(c, E.GU, mx + 2.1, mz + .2, -PI * .62);
  const p1 = pilha(7), p2 = pilha(7); c.add(p1, p2); p1.position.set(mx + .2, .8, mz - .2); p2.position.set(mx + .5, .8, mz + .15); const U = fn({ ...Q, he, gu });
  return (t, k, cm, u) => { const r = U(t, k, cm, u) || {}; return r; }; }, o); }
const HE = (X) => [X.MESA[0] + .9, X.MESA[1] - .9], GUp = (X) => [X.MESA[0] + 2.1, X.MESA[1] + .2];
const BLOCO_HELENA = [
  // 448.9 — "A senhora tá na lista do helicóptero?" (baixo, olhando pros lados)
  [T.ini(42) - .05, (a, b) => mesaHelena(a, b, ({ he, gu, X }) => (t, k, cm) => { gu.pose(soma(vivo(t, 1, .5), { lean: 6, headY: Math.sin(t * 2.5) * 22 })); rosto(gu, 'gu', t, 'preocupado', { look: [Math.sin(t * 2.5) * .5, 0] }); he.pose(vivo(t, 3, .5)); rosto(he, null, t, 'neutro', { look: [.3, 0] });
    const [gx, gz] = GUp(X); move(cm, [gx - 1.25, 1.45, gz + .95], [gx - 1.1, 1.44, gz + .85], [gx, 1.35, gz], [gx, 1.36, gz], ss(t, a, b - a)); })],
  // 450.6 — "Tô, me garantiram ontem": sorriso desconfiado, sobrancelha levantada
  [T.ini(43) - .05, (a, b) => mesaHelena(a, b, ({ he, gu, X }) => (t, k, cm) => { he.pose(soma(vivo(t, 3, .5), { headZ: -6 })); rosto(he, 'he', t, 'desconfiado', { look: [-.3, 0], smile: .35 }); gu.pose(vivo(t, 1, .4)); rosto(gu, null, t, 'preocupado');
    const [hx, hz] = HE(X); move(cm, [hx + 1.45, 1.25, hz + .15], [hx + 1.3, 1.25, hz + .18], [hx, 1.2, hz], [hx, 1.21, hz], ss(t, a, b - a)); })],
  // 452.7 — "Ele mostrou a foto da prancheta": zoom na foto, passa o dedo pela letra H — nada de Helena
  [T.ini(44) - .05, (a, b) => mesaHelena(a, b, ({ c, X }) => { const [hx, hz] = HE(X); const P = [hx + .55, 1.2, hz + .5]; const CC = celClose(c, P, PI * .25); return (t, k, cm) => { const u = clamp((t - a) / (b - a));
    const sw = Math.max(0, Math.sin((t - a) * 3)); CC(t, telaFotoH(ss(t, a + .3, .8), u), (u * 30) | 0, .7 + .3 * sw, [0, .4 - sw * .6]);
    const cl = CC.cel || null; const n = V3([0, 0, 1]).applyEuler(new THREE.Euler(-.35, PI * .25, 0)).multiplyScalar(.42); move(cm, [P[0] + n.x, P[1] + n.y + .02, P[2] + n.z], [P[0] + n.x * .85, P[1] + n.y * .85 + .02, P[2] + n.z * .85], P, P, ss(t, a, b - a)); return { bloom: .3 }; }; }, { fov: 40 })],
  // 458.0 — "Doze dias atrás...": o rosto endurece, ela tira o capacete devagar e segura contra o peito; o tanque 4 atrás
  [T.ini(45) - .05, (a, b) => mesaHelena(a, b, ({ he, gu, c, X }) => { const cap = capBranco(); c.add(cap); const tC = T(45, 'o ferraz') - .4; return (t, k, cm) => { const u = ss(t, tC, 1.2);
    const cabeca = he.headG.localToWorld(V3([0, .3, 0])); const peito = he.torsoG.localToWorld(V3([0, .12, .26])); const p = cabeca.clone().lerp(peito, u); cap.position.copy(p); cap.rotation.set(u * 1.3, he.root.rotation.y, 0);
    const base = soma(vivo(t, 3, .4), { headX: -4 }); if (u > 0) { const q = alcanca(he, 'L', [p.x - .12, p.y - .02, p.z], base); alcanca(he, 'R', [p.x + .12, p.y - .02, p.z], q); } else he.pose(base); rosto(he, 'he', t, u > 0 ? 'triste' : 'bravo', { look: [-.2, 0] });
    gu.pose(vivo(t, 1, .4)); rosto(gu, null, t, 'preocupado'); const [hx, hz] = HE(X); he.place(hx, hz, 0, -.34); move(cm, [hx - .62, 1.45, hz + 1.75], [hx - .55, 1.43, hz + 1.55], [hx, 1.3, hz], [hx, 1.28, hz], ss(t, a, b - a)); return { vig: .45 }; }; }, { semCap: true })],
];

// ================================================================ 6) PROMESSA x FAZER na Sala do Mapa (465.9 → 473.9)
const promessa = [T.ini(46) - .05, (a, b) => salaCena(a, b, (Q) => { const { S, c } = Q; const fe = holoPessoa(c, -.7, .1, PI * .1, null, { cor: '#8AB8FF' }), p1 = holoPessoa(c, -.25, .25, -PI * .3, [[0, 8]], { h: .14 }), p2 = holoPessoa(c, .9, .25, -PI * .2, [[0, 8], [T(46, 'quem') + .2, 3200]], { h: .14 });
  const tit = (txt, cor) => L.holoPlaca(.7, .16, (x, w, h) => L.letra(x, txt, w / 2, h / 2 + 2, h * .62, cor)); const tP = tit('PROMESSA', '#FF8A8A'), tF = tit('FAZER', '#8AFFB0'); tP.position.set(-.5, 1.95, .2); tF.position.set(.6, 1.95, .2); S.g.add(tP, tF);
  const bal = new THREE.Mesh(new THREE.SphereGeometry(.09, 18, 12), new THREE.MeshBasicMaterial({ color: '#E8F4FF', transparent: true, opacity: .5, toneMapped: false })); c.add(bal);
  const vv = new THREE.Group(); c.add(vv); vv.add(new THREE.Mesh(new THREE.TorusGeometry(.12, .015, 8, 24), L.holoM('#6AFFA0', .8))); for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.22, .01, .01), L.holoM('#6AFFA0', .8)); sp.rotation.z = k * PI / 4; vv.add(sp); } vv.position.set(.62, 1.15, .45);
  const div = new THREE.Mesh(new THREE.PlaneGeometry(.01, .9), L.holoM('#FFFFFF', .6)); div.position.set(.15, .9, .2); div.scale.y = 2; c.add(div); const tFaz = T(46, 'ele sobe');
  return (t, k, cm) => { S.g.children; fe.k.pose(soma(vivo(t, 3, .5), { shR: [60, -20], elR: 30 })); [p1, p2].forEach((p) => { p.k.pose(vivo(t, 5, .4)); p.N.upd(t); }); const hb = fe.k.headG.getWorldPosition(new THREE.Vector3());
    const bu = ((t - a) * .5) % 1; bal.position.set(hb.x + .12 + bu * .25, hb.y + .05 + bu * .2, hb.z + .1); bal.scale.setScalar(t < T(46, 'promessa') ? (.4 + bu) : Math.max(0.01, 1.4 - (t - T(46, 'promessa')) * 4)); vv.rotation.z = -(t - a) * 2.4;
    const ap = ss(t, tFaz, .4); [fe.k, p1.k].forEach((kk) => kk.root.traverse((n) => { if (n.material && n.material.opacity !== undefined) n.material.opacity = .45 * (1 - .7 * ap); })); tP.material && (tP.material.opacity = 1 - .7 * ap);
    move(cm, [0, 1.3, 3.3], [.1, 1.25, 2.9], [.1, .85, .2], [.15, .85, .2], ss(t, a, b - a)); return { bloom: .35, bloomT: .85 }; }; }, { gu: false, mesa: false })];

// ================================================================ 7) A VÁLVULA 1 E OS NÚMEROS SUBINDO (473.9 → 508.7)
const BLOCO_VALV = [
  // 473.9 — ela tira o rádio da cintura e aperta o botão
  [T.ini(47) - .05, (a, b) => mesaHelena(a, b, ({ he, gu, c, X }) => { const r = new THREE.Group(); r.add(new THREE.Mesh(new THREE.BoxGeometry(.06, .14, .03), new THREE.MeshToonMaterial({ color: '#1A1A1E' }))); { const an = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .1, 6), new THREE.MeshToonMaterial({ color: '#1A1A1E' })); an.position.set(.02, .11, 0); r.add(an); } c.add(r);
    const fR = naMao(c, he, r, 'R', [0, -.03, .04], [-.3, 0, 0]); return (t, k, cm) => { const u = ss(t, a + .5, .6); he.pose(soma(vivo(t, 3, .4), { shR: [20 + 110 * u, -20], elR: 30 + 90 * u, headY: -16 * u })); fR(); rosto(he, 'he', t, 'determinado', { look: [.3, 0] }); gu.pose(vivo(t, 1, .4)); rosto(gu, null, t, 'surpreso');
      const [hx, hz] = HE(X); move(cm, [hx + 1.45, 1.25, hz - .1], [hx + 1.3, 1.26, hz], [hx, 1.15, hz], [hx, 1.2, hz], ss(t, a, b - a)); }; }, {})],
  // 478.0 — um operário gira a válvula do vagão 1; o cano vibra
  [T(47, 'abrir') - .05, (a, b) => complexoCena(a, b, (Q) => { const { c, X } = Q; const op = ator(c, E.OPERARIO(1), 18.75, -22.5, PI / 2); return (t, k, cm) => { const u = ss(t, a + .3, b - a - .3); X.valvs[0].rotation.y = u * PI * 2.4;
    const w = X.valvs[0].getWorldPosition(new THREE.Vector3()); const base = soma(vivo(t, 3, .4), { lean: 10 }); const an = u * PI * 2.4; const q = alcanca(op, 'L', [w.x - .05 + Math.sin(an) * .0, w.y + .02, w.z + Math.cos(an) * .3], base); alcanca(op, 'R', [w.x - .05, w.y + .02, w.z - Math.cos(an) * .3], q); rosto(op, null, t, 'determinado');
    move(cm, [16.6, 1.6, -20.0], [16.9, 1.55, -20.6], [19.3, 1.3, -22.5], [19.6, 1.4, -22.5], ss(t, a, b - a)); return { blur: 0 }; }; })],
  // 480.3 — raio-X do cano: o cloro amarelo correndo do tanque 4 pro vagão 1
  [T(47, 'e enquanto') - .05, (a, b) => complexoCena(a, b, (Q) => { const { X } = Q; return (t, k, cm) => { X.raioX(ss(t, a, .4), t); X.tanques[0].t.children[0].material.transparent = true; X.tanques[0].t.children[0].material.opacity = .35;
    move(cm, [8, 9, 14], [10, 8, 11], [10, 1.4, 0], [14, 1.4, -6], ss(t, a, b - a)); return { exposure: .92, tint: '#E8F4FF' }; }; })],
  // 482.5 — close no número dela: 8 → 9 → 40 → 1.200 (flash verde a cada salto), a mão na boca
  [T(47, 'o numero') - .05, (a, b) => mesaHelena(a, b, ({ he, gu, c, X }) => { he._num = true; const N = numero(c, he, [[0, 8], [T(47, 'nove'), 9], [T(47, 'quarenta'), 40], [T(47, 'mil'), 1200]], { h: .26 });
    return (t, k, cm) => { N.upd(t); const m = ss(t, T(47, 'mil') + .2, .5); he.pose(soma(vivo(t, 3, .4), { shR: [20 + 100 * m, -30], elR: 30 + 110 * m, headX: -8 })); rosto(he, null, t, m > .5 ? 'surpreso' : 'preocupado', { look: [0, .6] }); gu.pose(vivo(t, 1, .4)); rosto(gu, null, t, 'surpreso', { look: [0, .5] });
      const [hx, hz] = HE(X); const fl = [T(47, 'nove'), T(47, 'quarenta'), T(47, 'mil')].some((x) => t > x && t < x + .15); move(cm, [hx + 1.35, 1.3, hz - .2], [hx + 1.15, 1.32, hz - .1], [hx, 1.5, hz], [hx, 1.6, hz], ss(t, a, b - a)); return { flash: fl ? .25 : 0, tint: fl ? '#D8FFE0' : '#FFFFFF' }; }; }, {})],
  // 488.2 — grua sobe acima do muro: no ponto de ônibus da avenida, os 8 sobem um por um, como luz de prédio acendendo
  [T(47, 'e la') - .05, (a, b) => complexoCena(a, b, (Q) => { const { c, X } = Q; const [px, pz] = X.PONTO; const gente = []; for (let i = 0; i < 9; i++) { const k = ator(c, E.GENTE(60 + i), px - 1.8 + i * .45, pz - .2 + (i % 2) * .5, PI); k._num = true; const t0 = T(47, 'um por') + i * .28; gente.push({ k, N: numero(c, k, [[0, 8], [t0, 6000 + i * 2317]]) }); }
    const rua = []; for (let i = 0; i < 16; i++) { const k = ator(c, E.GENTE(80 + i), -30 + i * 4.3, 39.5 + (i % 3) * .5, PI / 2 * (i % 2 ? 1 : -1)); k._num = true; rua.push({ k, N: numero(c, k, [[0, 8], [T(47, 'acendendo') + i * .12, 9000 + i * 1111]]) }); }
    return (t, k, cm) => { gente.forEach(({ k: g, N }, i) => { g.pose(vivo(t, i, .7)); rosto(g, null, t, 'neutro'); N.upd(t); }); rua.forEach(({ k: g, N }, i) => { g.pose(vivo(t, i + 20, .7)); N.upd(t); });
      move(cm, [9, 6, 27], [11, 14, 28], [13, 2, 36], [13, 1.2, 38], ss(t, a, b - a)); return {}; }; }, { fov: 46 })],
  // 495.1 — "Tá funcionando, narrador, olha isso": pula, soco no ar, olha pro alto
  [T.ini(48) - .05, (a, b) => mesaHelena(a, b, ({ he, gu, X }) => (t, k, cm) => { const [gx, gz] = GUp(X); const j = Math.max(0, Math.sin((t - a) * 5)) * ss(t, a, .2) * (1 - ss(t, a + 1.3, .2)); gu.place(gx, gz, j * .25, -PI * .62);
    gu.pose(soma(proCeu(t, 1), { knL: 30 * j, knR: 30 * j, hipL: [30 * j, 0], hipR: [30 * j, 0] })); rosto(gu, 'gu', t, 'feliz', { look: [.5, .7] }); he.pose(vivo(t, 3, .4)); rosto(he, null, t, 'neutro', { look: [.4, 0] });
    move(cm, [gx - 1.8, 1.0, gz + 1.6], [gx - 1.6, 1.0, gz + 1.4], [gx, 1.5, gz], [gx, 1.6, gz], ss(t, a, b - a)); return { bloom: .5 }; })],
  // 497.7 — "Calma, são seis vagões": esquema holográfico no ar — tanque 4 ligado a 6 vagões, só o 1 aceso
  [T.ini(49) - .05, (a, b) => mesaHelena(a, b, ({ he, gu, c, X }) => { const H = esquema(); c.add(H.g); const [hx, hz] = HE(X); H.g.position.set(hx + .6, 1.55, hz + .55); H.g.rotation.y = PI * .25; const tPa = T(49, 'paranapiacaba'), tFe = T(49, 'do ferraz');
    return (t, k, cm) => { H.upd(t, ss(t, a + .3, .6), ss(t, tPa - .2, .5), ss(t, tFe, .25)); he.pose(soma(vivo(t, 3, .4), { shR: [70, -30], elR: 30 })); rosto(he, 'he', t, t > tFe - .6 ? 'bravo' : 'neutro', { look: [.3, 0] }); gu.pose(vivo(t, 1, .4)); rosto(gu, null, t, 'preocupado', { look: [-.2, .1] });
      const w = H.g.getWorldPosition(new THREE.Vector3()); if (t < tPa - .3) move(cm, [hx + 2.3, 1.6, hz - .5], [hx + 2.1, 1.6, hz - .3], [hx + .4, 1.4, hz + .3], [hx + .5, 1.45, hz + .4], ss(t, a, tPa - .3 - a));
      else move(cm, [w.x + .9, w.y + .15, w.z + 1.0], [w.x + .75, w.y + .1, w.z + .85], [w.x, w.y, w.z], [w.x + .1, w.y, w.z], ss(t, tPa - .3, b - tPa)); return { bloom: .25, bloomT: .9 }; }; }, {})],
];
/** Esquema holográfico: tanque 4 + 6 vagões (1 aceso), "PARANAPIACABA" e carimbo "AUTORIZAÇÃO: FERRAZ". */
function esquema() { const g = new THREE.Group(); const m = (cor, op) => L.holoM(cor, op); const tq = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .22, 20), m('#6AD8FF', .6)); tq.position.set(-.45, 0, 0); g.add(tq);
  const vg = []; for (let i = 0; i < 6; i++) { const v = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .14, 12), m(i === 0 ? '#C8FF4A' : '#6A7A8A', i === 0 ? .9 : .35)); v.rotation.z = PI / 2; v.position.set(-.1 + i * .16, -.05, 0); g.add(v); vg.push(v);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(.01, .12, .01), m(i === 0 ? '#C8FF4A' : '#4A5A6A', .6)); c2.position.set(-.1 + i * .16, .04, 0); g.add(c2); }
  const cano = new THREE.Mesh(new THREE.BoxGeometry(.95, .012, .012), m('#F2C21A', .8)); cano.position.set(.03, .1, 0); g.add(cano);
  const pa = L.holoPlaca(.62, .1, (x, w, h) => L.letra(x, 'PARANAPIACABA', w / 2, h / 2 + 2, h * .6, '#B8C8D8')); pa.position.set(.38, -.16, .01); g.add(pa);
  const car = L.holoPlaca(.5, .14, (x, w, h) => { x.strokeStyle = '#FF2A2A'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); L.letra(x, 'AUTORIZAÇÃO: FERRAZ', w / 2, h / 2 + 2, h * .34, '#FF3A3A'); }); car.position.set(.38, .02, .03); car.rotation.z = -.12; g.add(car);
  g.scale.setScalar(.01); return { g, upd: (t, ap, pa2, ca) => { g.scale.setScalar(Math.max(.01, ap)); g.rotation.x = Math.sin(t) * .03; pa.visible = pa2 > .02; pa.scale.setScalar(Math.max(.01, pa2)); car.visible = ca > .02; car.scale.setScalar(Math.max(.01, 2 - ca)); vg[0].scale.setScalar(1 + .1 * Math.sin(t * 6)); } }; }

export const BLOCO_D = seq([pausa, ...BLOCO_8, ...BLOCO_FUGA, ...BLOCO_VITRINE, ...BLOCO_MARMITA, ...BLOCO_HELENA, promessa, ...BLOCO_VALV].sort((x, y) => x[0] - y[0]), T.ini(50) - .05);
