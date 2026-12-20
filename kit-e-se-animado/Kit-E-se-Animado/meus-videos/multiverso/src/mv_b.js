// BLOCO B — o visor acende (bateria, relógio, sinal), "quente ou frio", Hugh Everett e o caleidoscópio de Guilhermes,
// o primeiro pulo, os universos 7, 3 e 41 (vendedor de chocolate), a mesma rachadura, o estádio do universo 10 (linhas 9 a 18).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, clamp, lerp, smooth, sprite, P, PM, seq, F, move, orbita, poeira, G, andar, correr,
  ss, treme, pular, AVO, U7, U3, U41, U10, COR_PULO, hudEm } from './mv_comum.js';
import { sala, avSentada, closeCtrl, palcoC, tela, naMaoDe, poeiraPouso, queda, agacha } from './mv_base.js';
import * as L from './mv_lugares.js';
import * as E from './mv_elenco.js';
import * as X from './mv_pecas.js';
import * as TL from './mv_telas.js';
import { cachorro } from './objetos.js';
import { ctex } from './motor/toon.js';

const PI = Math.PI;

// ------------------------------------------------------------------ peças de apoio
/** Controle na mão direita do personagem (de pé, visor pra cima/frente). */
function comCtrl(c, k, rot = [-1.25, 0, 0], off = [0, -.06, .035]) { const ct = X.controle(); const up = naMaoDe(c, k, ct, 'R', off, rot); return { ct, up }; }
/** Pose segurando o controle na frente do peito, olhando o visor. */
const olhaCtrl = (t, amp = 1) => soma({ shR: [58, 6], elR: 78, shL: [28, 12], elL: 50, headX: 14 }, vivo(t, 1, .5 * amp));
/** Pouso do pulo: cai de 2.6 m, amortece agachado e solta o pó. Q.gu, Q.dust. */
function pouso(Q, t, u, y0 = 0, base = null) { const h = queda(u, 2.6, .45); Q.gu.root.position.y = y0 + h; const a = agacha(u);
  if (h > .06 && u < .45) Q.gu.pose({ shL: [150, 40], shR: [150, 40], elL: 20, elR: 20, knL: 30, knR: 45, hipL: [24, 8], hipR: [34, 8], headX: -10 });
  else Q.gu.pose(soma(base || vivo(t, 1, .6), { bob: -.14 * a, knL: 70 * a, knR: 70 * a, hipL: [55 * a, 8], hipR: [55 * a, 8], lean: 28 * a, shL: [30 + 40 * a, 34], shR: [30 + 40 * a, 34], elL: 30, elR: 30 }));
  Q.dust(u - .45); }
/** Gente que anda de costas (universo 7): rosto pra +z, deslizando pra -z, pernas ao contrário. */
const deCostas = (t, i) => soma(andar(-t, { f: 1.5, ph: i * .37 }), { lean: -4 });

// ------------------------------------------------------------------ UNIVERSO 7: rua lilás, placas ao contrário, todo mundo de costas
function u7(a, b, fn, o = {}) { return cena(a, b, { fov: o.fov || 44, bg: '#000' }, (c) => { const S = L.rua7(c);
  const gu = ator(c, E.GUI, 5.0, 3.2, PI, .16); const { ct, up } = comCtrl(c, gu);
  const gente = [0, 1, 2, 3, 4, 5, 6].map((i) => ator(c, E.GENTE(i + 2), (i % 2 ? -1 : 1) * (5.3 + (i % 3) * .35), 0, 0, .16));
  const dono = ator(c, E.GENTE(10), -5.4, 0, 0, .16); const dog = cachorro('#E8D0A0'); dog.scale.setScalar(.9); c.add(dog);
  const guia = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: '#3A1A6A' })); c.add(guia);
  const dust = poeiraPouso(c, [5.0, .16, 3.2], '#A898C8'); const Q = { S, gu, ct, gente, dono, dog, c, e: {}, dust: () => {} }; Q.dustF = dust; const U = fn(Q);
  return (t, k, cm, u) => { gente.forEach((p, i) => { const z = 22 - ((t * .85 + i * 6.3) % 44); p.root.position.z = z; p.root.rotation.y = 0; p.pose(deCostas(t, i)); rosto(p, null, t, 'neutro', { look: [0, 0] }); });
    const zd = 16 - ((t * .7) % 32); dono.root.position.z = zd; dono.root.rotation.y = 0; dono.pose(soma(deCostas(t, 9), { shR: [40, 10], elR: 40 })); rosto(dono, null, t, 'feliz');
    dog.position.set(-4.9, .16, zd + 1.3); dog.rotation.y = -PI / 2; dog.position.y = .16 + Math.abs(Math.sin(t * 7)) * .03; dog.userData.rabo.rotation.x = Math.sin(t * 14) * .6;
    const hd = new THREE.Vector3(); dono.hands.R.getWorldPosition(hd); const pa = guia.geometry.attributes.position; pa.setXYZ(0, hd.x, hd.y, hd.z); pa.setXYZ(1, dog.position.x, dog.position.y + .5, dog.position.z - .3); pa.needsUpdate = true;
    ct.upd(t, hudEm(t)); const r = U(t, k, cm, u) || {}; up(); S.upd(t, Q.e); return { ...U7, ...r }; }; }); }

// ------------------------------------------------------------------ UNIVERSO 3: agência postal em sépia, fila enorme, meme a giz de cera
function u3(a, b, fn, o = {}) { return cena(a, b, { fov: o.fov || 42, bg: '#000' }, (c) => { const S = L.correio(c);
  const gu = ator(c, E.GUI, 1.5, 2.2, PI / 2 + .3); const { ct, up } = comCtrl(c, gu);
  const fila = [0, 1, 2, 3, 4].map((i) => ator(c, E.GENTE(i + 11), (i % 2 ? .06 : -.06), -1.7 + i * 1.0, PI));
  const men = ator(c, E.MENINO, .05, 3.3, PI / 2 - .5);
  const fol = new THREE.Mesh(new THREE.PlaneGeometry(.26, .33), new THREE.MeshBasicMaterial({ map: ctex(320, 400, (x, w, h) => L.memeGato(x, w, h)), side: THREE.DoubleSide })); c.add(fol);
  const dust = poeiraPouso(c, [1.5, 0, 2.2], '#E8D8B8'); const Q = { S, gu, ct, fila, men, fol, c, e: {}, dust: () => {} }; Q.dustF = dust; const U = fn(Q);
  return (t, k, cm, u) => { fila.forEach((p, i) => { p.pose(soma(i % 2 ? G.bracoCruzado : G.maosBolso, vivo(t, i + 3, .5), { headX: 4 })); rosto(p, null, t, i % 3 ? 'neutro' : 'triste', { look: [0, -.1] }); });
    if (!Q.menPose) { men.pose(soma({ shL: [62, -14], shR: [62, -14], elL: 52, elR: 52, headX: 6 }, vivo(t, 5, .5))); rosto(men, null, t, 'feliz', { look: [.2, 0] }); }
    men.root.updateWorldMatrix(true, false); const fp = men.root.localToWorld(new THREE.Vector3(0, .62, .2)); fol.position.copy(fp); fol.quaternion.copy(men.root.quaternion); fol.rotateX(-.15);
    ct.upd(t, hudEm(t)); const r = U(t, k, cm, u) || {}; up(); S.upd(t, Q.e); return { ...U3, ...r }; }; }); }

// ------------------------------------------------------------------ UNIVERSO 41: beco noir com chuva; o vendedor de chocolate de sobretudo
function aba(k, s) { const pv = new THREE.Group(); pv.position.set(s * .17, .16, .19); k.torsoG.add(pv); const m = new THREE.Mesh(new THREE.PlaneGeometry(.17, .46), new THREE.MeshToonMaterial({ color: '#BCA67C', side: THREE.DoubleSide })); m.position.x = -s * .085; pv.add(m);
  const forro = new THREE.Mesh(new THREE.PlaneGeometry(.165, .45), new THREE.MeshToonMaterial({ color: '#6A1A2A' })); forro.position.set(-s * .085, 0, -.003); forro.rotation.y = PI; pv.add(forro);
  const ouro = new THREE.MeshToonMaterial({ color: '#F2C040', emissive: '#A87410', emissiveIntensity: .7 }); const brs = [];
  for (let r = 0; r < 5; r++) for (let j = 0; j < 3; j++) { const br = new THREE.Mesh(new THREE.BoxGeometry(.04, .065, .012), ouro); br.position.set(-s * (.03 + j * .05), .16 - r * .08, -.012); pv.add(br); brs.push(br); }
  return { pv, brs }; }
function u41(a, b, fn, o = {}) { return cena(a, b, { fov: o.fov || 40, bg: '#000' }, (c) => { const S = L.beco41(c);
  const gu = ator(c, E.GUI, 0, 3.4, 2.96); const { ct, up } = comCtrl(c, gu);
  const ve = ator(c, E.VENDEDOR, .6, .2, -.18); const abas = [aba(ve, 1), aba(ve, -1)];
  const bri = []; for (let i = 0; i < 18; i++) { const s = sprite(i % 2 ? '#FFE07A' : '#FFFFFF', .05, 0); c.add(s); bri.push(s); }
  const dust = poeiraPouso(c, [0, 0, 3.4], '#8A9AC8'); const Q = { S, gu, ct, ve, abas, c, e: {}, dust: () => {}, abre: 0 }; Q.dustF = dust; const U = fn(Q);
  return (t, k, cm, u) => { const ab = Q.abre; abas.forEach(({ pv }, i) => { const s = i ? -1 : 1; pv.rotation.y = s * ab * 1.75; });
    const tp = new THREE.Vector3(); ve.torsoG.getWorldPosition(tp); bri.forEach((s, i) => { const f = (t * .8 + i / 18) % 1; s.position.set(tp.x + Math.sin(i * 2.3) * .22, tp.y + .02 + f * .4, tp.z + .3 + Math.cos(i * 1.7) * .06); s.material.opacity = ab > .6 ? Math.sin(f * PI) * .9 * ab : 0; });
    ct.upd(t, hudEm(t)); const r = U(t, k, cm, u) || {}; up(); S.upd(t, Q.e); return { ...U41, ...r }; }; }); }

// ------------------------------------------------------------------ UNIVERSO 10: estádio vazio, placar e telão
function placar(x, w, h, t, modo = 'placar') { x.fillStyle = '#05060A'; x.fillRect(0, 0, w, h); if (modo === 'off') return;
  const led = (txt, cx, cy, sz, cor) => { x.font = `900 ${sz}px "IBM Plex Mono", monospace`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = cor; x.shadowBlur = sz * .25; x.fillStyle = cor; x.fillText(txt, cx, cy); x.shadowBlur = 0; };
  if (modo === 'placar') { led('GUILHERME', w * .25, h * .26, h * .13, '#FFD23A'); led('MULTIVERSO', w * .75, h * .26, h * .13, '#FF5A4A'); led('0', w * .25, h * .62, h * .42, '#FFFFFF'); led('1', w * .75, h * .62, h * .42, '#FFFFFF'); led('x', w * .5, h * .6, h * .2, '#8A8E96');
    const m = hudEm(t).min; led(`${String(Math.floor(m)).padStart(2, '0')}'`, w * .5, h * .9, h * .08, '#5CFF8A'); }
  else { // replay: o Guilherme confuso girando no gramado, em câmera lenta
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2EA83A'); g.addColorStop(1, '#1E7A28'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; x.fillRect(i * w / 8, 0, w / 8, h); }
    const cx = w * .5 + Math.sin(t * .6) * w * .08, cy = h * .6, s = h / 450; x.save(); x.translate(cx, cy); x.rotate(Math.sin(t * .8) * .12);
    x.fillStyle = '#3A3A44'; x.fillRect(-30 * s, 40 * s, 22 * s, 90 * s); x.fillRect(8 * s, 40 * s, 22 * s, 90 * s); x.fillStyle = '#FFD21A'; x.fillRect(-45 * s, -50 * s, 90 * s, 100 * s); x.fillStyle = '#B8855E'; x.beginPath(); x.arc(0, -95 * s, 48 * s, 0, 7); x.fill();
    x.fillStyle = '#1A1A1A'; x.beginPath(); x.arc(0, -120 * s, 44 * s, PI, 0); x.fill(); x.fillStyle = '#FFF'; for (const d of [-16, 16]) { x.beginPath(); x.arc(d * s, -95 * s, 10 * s, 0, 7); x.fill(); } x.fillStyle = '#111'; for (const d of [-16, 16]) { x.beginPath(); x.arc((d + 3 * Math.sin(t * 2)) * s, -95 * s, 5 * s, 0, 7); x.fill(); } x.restore();
    x.fillStyle = '#FFFFFF'; x.font = `900 ${h * .25}px Inter`; x.textAlign = 'center'; x.fillText('?', cx + w * .14, h * .4 + Math.sin(t * 3) * 10); x.fillText('?', cx - w * .15, h * .32 + Math.cos(t * 3) * 10);
    x.fillStyle = '#E0201A'; x.fillRect(w * .03, h * .06, w * .2, h * .13); x.fillStyle = '#FFF'; x.font = `900 ${h * .09}px Inter`; x.textAlign = 'left'; x.fillText('▶ REPLAY', w * .045, h * .155);
    x.fillStyle = 'rgba(255,255,255,.85)'; x.font = `700 ${h * .06}px "IBM Plex Mono", monospace`; x.textAlign = 'right'; x.fillText('0.25x', w * .96, h * .12); }
  for (let y = 0; y < h; y += 5) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, y, w, 2); } }
function u10(a, b, fn, o = {}) { return cena(a, b, { fov: o.fov || 46, bg: '#000' }, (c) => { const S = L.estadio(c, { placar });
  const gu = ator(c, E.GUI, 0, 0, 0); const { ct, up } = comCtrl(c, gu); const dust = poeiraPouso(c, [0, 0, 0], '#9AD08A');
  const Q = { S, gu, ct, c, e: {}, dust: () => {} }; Q.dustF = dust; const U = fn(Q);
  return (t, k, cm, u) => { ct.upd(t, hudEm(t)); const r = U(t, k, cm, u) || {}; up(); S.upd(t, Q.e); return { ...U10, ...r }; }; }); }

// ------------------------------------------------------------------ caleidoscópio de Guilhermes (cada cópia é uma versão diferente)
const CAMISAS = ['#FFD21A', '#3AB0FF', '#FF5A8A', '#5AE05A', '#B88AFF', '#FF8A2A', '#F4F4F4', '#2A2A34'];
const POSES = [() => ({}), (t) => soma(G.comemora, pular(t, 1.6)), () => G.bracoCruzado, () => G.maosCintura, (t) => soma(G.aceno, { shR: [148, 30 + Math.sin(t * 7) * 14] }), () => G.maosCabeca, () => G.desculpa, () => G.ombros];
const EMOS = ['surpreso', 'feliz', 'desconfiado', 'feliz', 'feliz', 'medo', 'triste', 'neutro'];
function anelPos(j, s, R) { const N = 2 ** s; if (j >= N) return anelPos(j % N, s, R); if (N === 1) return [0, 0]; const a = j / N * PI * 2 + PI / 2; return [Math.cos(a) * R[s], Math.sin(a) * R[s] * .55]; }
function caleido(a, b, o = {}) { return palcoC(a, b, (c) => { const gs = CAMISAS.map((cor, j) => ator(c, { ...E.GUI, camisa: cor }, 0, 0, 0)); const R = [0, .75, 1.35, 2.1];
  const av = o.avo ? ator(c, E.CIDINHA, 0, 0, 0) : null; const le = o.avo ? X.lenco() : null; const upL = le ? naMaoDe(c, av, le, 'R', [0, -.04, .06], [0, 0, 0]) : null;
  const esp = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ color: i % 2 ? '#2A1A5A' : '#1A2A5A', transparent: true, opacity: .55, side: THREE.DoubleSide })); m.position.set(0, 2, -5); m.rotation.z = i / 6 * PI; c.add(m); esp.push(m); }
  return (t, k, cm, u) => { const sv = o.avo ? 3 : clamp(u < .4 ? 0 : (u - .4) / 1.05, 0, 3); const s0 = Math.floor(sv), f = smooth(clamp((sv - s0) / .55));
    gs.forEach((g, j) => { const p0 = anelPos(j, s0, R), p1 = anelPos(j, Math.min(3, s0 + 1), R); const x = lerp(p0[0], p1[0], f), z = lerp(p0[1], p1[1], f); g.root.position.set(x, 0, z - .4);
      const nasc = j === 0 ? 0 : Math.ceil(Math.log2(j + 1)); g.root.visible = sv >= nasc - .45 || j === 0; const vira = o.avo ? Math.atan2(-x, -(z - .4)) : (Math.sin(t * .8 + j) * .25);
      g.root.rotation.y = lerp(g.root.rotation.y, vira, o.avo ? .12 : 1); g.pose(soma(POSES[j](t), vivo(t, j, .8))); rosto(g, null, t, o.avo ? 'surpreso' : EMOS[j], { look: o.avo ? [0, -.2] : [0, 0] }); });
    esp.forEach((m, i) => { m.rotation.z = i / 6 * PI + t * .15 * (i % 2 ? 1 : -1); });
    if (av) { const sc = smooth(clamp(u / .5)); av.root.scale.setScalar(Math.max(.01, sc * 1.2)); av.root.position.set(0, 0, -.4); av.pose(soma({ shR: [70, 10], elR: 40, shL: [20, 10], elL: 30 }, vivo(t, 4, .5))); rosto(av, null, t, 'feliz', { look: [0, .1] }); upL(); le.dobra?.(1, t); }
    if (o.avo) orbita(cm, [0, .9, -.3], [4.6, 4.2], [3.4, 3.0], -20, 20, k); else move(cm, [0, 1.6, 4.4], [0, 2.6, 6.2], [0, .7, -.3], [0, .5, -.3], k);
    return { tint: '#F4ECFF', bloom: .55 }; }; }, {}, { fov: 40, bg: '#0E0A24' }); }

export const BLOCO_B = seq([
  // ===== "No visor": o controle na mão do Guilherme acende verde e ilumina o rosto dele
  [F(9, 0), (a, b) => sala(a, b, (Q) => { const { ct, up } = comCtrl(Q.c, Q.gu); const lz = new THREE.PointLight('#5CFF8A', 0, 1.2, 1.5); Q.c.add(lz); return (t, k, cm, u) => { Q.e = { tv: 0 }; Q.gu.root.position.set(-.6, 0, .2); Q.gu.root.rotation.y = PI / 2 - .3;
    Q.gu.pose(olhaCtrl(t)); rosto(Q.gu, null, t, 'surpreso', { look: [0, -.6] }); Q.av.place(.6, -.3, 0, -PI / 2 + .3); Q.av.pose(vivo(t, 4, .4)); rosto(Q.av, null, t, 'neutro', { look: [-.4, -.3] });
    const on = ss(u, .3, .5); ct.upd(t, { on, mostra: [0, 0, 0] }); up(); lz.position.copy(ct.position).add(new THREE.Vector3(0, .1, .1)); lz.intensity = on * .5; const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + 1.4, f[1] + .05, f[2] + .8], [f[0] + 1.0, f[1], f[2] + .55], [f[0], f[1] - .15, f[2]], [f[0], f[1] - .2, f[2]], k); return {}; }; })],
  // "três coisas acenderam em verde": close extremo no visor — BATERIA 12% acende com plim
  [F(9, 'bateria') - .9, (a, b) => closeCtrl(a, b, { semMao: false, rx: 0, ry: 0, rz: 0, estado: (t) => ({ bat: 12, min: 57, sinal: 1, mostra: [ss(t, F(9, 'bateria'), .15), 0, 0] }), fundo: '#06120A', rim: '#5CFF8A',
    cam: (cm, k) => move(cm, [-.03, .1, .2], [-.025, .095, .15], [-.02, .085, 0], [-.02, .085, 0], k), fx: { tint: '#E8FFEE' } })],
  // "um relógio, cinquenta e sete minutos": o relógio acende do outro lado do visor
  [F(9, 'um relogio'), (a, b) => closeCtrl(a, b, { rx: -.1, ry: -.25, rz: 0, estado: (t) => ({ bat: 12, min: 57, sinal: 1, mostra: [1, ss(t, F(9, 'cinquenta e sete') - .2, .15), 0] }), fundo: '#06120A', rim: '#5CFF8A',
    cam: (cm, k) => move(cm, [.06, .1, .2], [.04, .092, .16], [.02, .088, 0], [.022, .088, 0], k), fx: { tint: '#E8FFEE' } })],
  // "e uma barrinha de sinal igual de celular, uma barra só": a barrinha acende — só uma
  [F(9, 'e uma barrinha'), (a, b) => closeCtrl(a, b, { rx: -.2, ry: .1, rz: .05, estado: (t) => ({ bat: 12, min: 57, sinal: 1, mostra: [1, 1, ss(t, F(9, 'uma barra so') - .3, .15)] }), fundo: '#06120A', rim: '#5CFF8A',
    cam: (cm, k) => move(cm, [0, .09, .25], [0, .086, .17], [0, .082, 0], [0, .082, 0], k), fx: { tint: '#E8FFEE' } })],
  // "o controle tava procurando o outro": a barrinha pisca e o Guilherme gira com o controle erguido, procurando sinal
  [F(9, 'o controle tava'), (a, b) => sala(a, b, (Q) => { const { ct, up } = comCtrl(Q.c, Q.gu, [-.4, 0, 0]); return (t, k, cm, u) => { Q.e = { tv: 0 }; Q.gu.root.position.set(-.4, 0, .4); Q.gu.root.rotation.y = PI / 2 - .3 + Math.sin(u * 2.2) * 1.1;
    Q.gu.pose(soma({ shR: [160, 10], elR: 20, shL: [30, 20], elL: 40, headX: -18 }, vivo(t, 1, .8))); rosto(Q.gu, null, t, 'desconfiado', { look: [.2, .7] }); avSentada(t); Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'neutro', { look: [-.5, .3] });
    ct.upd(t, { ...hudEm(t), busca: t }); up(); orbita(cm, [-.4, 1.2, .4], [2.2, 2.0], [.2, .6], 140, 100, k); return {}; }; })],

  // GUILHERME: "Resumindo, é quente ou frio, quanto mais barra, mais perto" — conta nos dedos falando pra câmera
  [F(10, 0), (a, b) => sala(a, b, (Q) => { const { ct, up } = comCtrl(Q.c, Q.gu, [-.6, 0, 0]); return (t, k, cm, u) => { Q.e = { tv: 0 }; Q.gu.root.position.set(-.4, 0, .3); Q.gu.root.rotation.y = -PI / 2 + .5; const n = Math.min(3, Math.floor(u / 1.1));
    fala(Q.gu, 'gu', t, 'desconfiado', soma({ shL: [72, 10], elL: 95 - n * 8, shR: [45, 10], elR: 70, lean: 4 }, { headZ: Math.sin(t * 2) * 4 }), 1.5); ct.upd(t, hudEm(t)); up(); avSentada(t); Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'feliz', { look: [-.5, .1] });
    const f = P(Q.gu, 0, .05, 0); move(cm, [f[0] - 1.5, f[1] + .05, f[2] + .6], [f[0] - 1.1, f[1] + .02, f[2] + .45], f, f, k); return {}; }; })],
  // "e eu tenho doze pulos pra achar um palácio": de longe, ele mostra o controle pra avó, abre os braços
  [F(10, 'e eu tenho'), (a, b) => sala(a, b, (Q) => { const { ct, up } = comCtrl(Q.c, Q.gu, [-.6, 0, 0]); return (t, k, cm) => { Q.e = { tv: 0 }; Q.gu.root.position.set(-.3, 0, .6); Q.gu.root.rotation.y = .8;
    fala(Q.gu, 'gu', t, 'preocupado', soma(G.bracosAbertos, { shR: [80, 30] }, pular(t, .8)), 1.4); ct.upd(t, hudEm(t)); up(); Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'neutro', { look: [-.6, .2] });
    move(cm, [2.0, 1.7, 2.1], [1.6, 1.55, 1.8], [-.2, .9, -.2], [-.3, .9, 0], k); return {}; }; })],
  // "que eu nem sei se existe": close, cara de "tô ferrado", engole seco
  [F(10, 'que eu nem'), (a, b) => sala(a, b, (Q) => (t, k, cm, u) => { Q.e = { tv: 0 }; Q.gu.root.position.set(-.4, 0, .3); Q.gu.root.rotation.y = -PI / 2 + .5; fala(Q.gu, 'gu', t, 'medo', soma(G.maosCabeca, treme(t, .6)), 1); const f = P(Q.gu, 0, .15, 0);
    Q.av.pose(avSentada(t)); move(cm, [f[0] - .95, f[1], f[2] + .45], [f[0] - .7, f[1], f[2] + .35], f, f, k, { ease: 'out' }); return {}; })],

  // ===== "Em mil novecentos e cinquenta e sete, um físico americano, Hugh Everett": quadro-negro com fórmulas e a silhueta do cientista
  [F(11, 0), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaEverett(x, w, h, t, u), { zoom: .08 })],
  // "propôs que toda vez que algo pode acontecer de dois jeitos": a moeda jogada pro alto vira DUAS no ar
  [F(11, 'propos que'), (a, b) => sala(a, b, (Q) => { const mo = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .01, 24), new THREE.MeshToonMaterial({ color: i ? '#D8D8E0' : '#F2C040', emissive: i ? '#5A5A6A' : '#7A5410', emissiveIntensity: .4 })); Q.c.add(m); return m; });
    const tr = []; for (let i = 0; i < 12; i++) { const s = sprite(i % 2 ? '#FFE07A' : '#E8E8FF', .05, 0); Q.c.add(s); tr.push(s); }
    return (t, k, cm, u) => { Q.e = { tv: 0 }; Q.gu.root.position.set(-.4, 0, .3); Q.gu.root.rotation.y = -PI / 2 + .5; const fly = clamp((u - .5) / 2.2); const sobe = Math.sin(fly * PI) * .75; const sp = ss(u, 1.4, .5);
      const hd = new THREE.Vector3(); Q.gu.hands.R.getWorldPosition(hd); mo.forEach((m, i) => { const sgn = i ? 1 : -1; m.position.set(hd.x + sgn * sp * .35 * fly, hd.y + sobe, hd.z + .05); m.rotation.set(t * 14, 0, t * 5); m.visible = i === 0 || sp > .01; });
      tr.forEach((s, i) => { const m = mo[i % 2]; s.position.copy(m.position).add(new THREE.Vector3(0, -(i >> 1) * .05, 0)); s.material.opacity = fly > 0 && fly < 1 ? .6 * (1 - (i >> 1) / 6) : 0; });
      Q.gu.pose(u < .6 ? soma({ shR: [40, 10], elR: 70 }, vivo(t, 1, .4)) : soma({ shR: [120 - fly * 50, 10], elR: 20, headX: -30 * Math.sin(fly * PI) }, vivo(t, 1, .4))); rosto(Q.gu, null, t, sp > .5 ? 'surpreso' : 'neutro', { look: [0, Math.sin(fly * PI)] });
      Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'feliz', { look: [-.5, .3] }); const f = P(Q.gu, 0, .4, 0); move(cm, [f[0] - 1.9, f[1] - .1, f[2] + 1.0], [f[0] - 1.7, f[1], f[2] + .8], [f[0], f[1], f[2]], [f[0], f[1] + .3, f[2]], k); return {}; }; })],
  // "o universo se divide e as duas versões continuam existindo": o Guilherme se divide como célula — 2, 4, 8 — caleidoscópio
  [F(11, 'o universo se divide'), (a, b) => caleido(a, b)],
  // "a avó do Guilherme não tinha estudado física": a avó aparece no meio com o lenço, todas as versões viram pra ela
  [F(11, 'a avo do guilherme'), (a, b) => caleido(a, b, { avo: true })],
  // "mas tinha guardado na gaveta um jeito de visitar todas": o controle na mão dele, o polegar passeando pelos números
  [F(11, 'mas tinha guardado'), (a, b) => sala(a, b, (Q) => { const { ct, up } = comCtrl(Q.c, Q.gu); return (t, k, cm, u) => { Q.e = { tv: 0, violeta: 1.2 }; Q.gu.root.position.set(-.4, 0, .3); Q.gu.root.rotation.y = -PI / 2 + .5;
    Q.gu.pose(olhaCtrl(t)); rosto(Q.gu, null, t, 'desconfiado', { look: [0, -.7] }); ct.upd(t, hudEm(t)); up(); Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'feliz', { look: [-.6, .2] });
    const p = ct.position; move(cm, [p.x - .9, p.y + .35, p.z + .4], [p.x - .5, p.y + .2, p.z + .2], [p.x, p.y, p.z], [p.x, p.y, p.z], k); return {}; }; })],
  // "ele apertou o sete": close no dedo — anel lilás
  [F(11, 'ele apertou'), (a, b) => closeCtrl(a, b, { n: 7, tp: .9, cor: COR_PULO[7], estado: (t) => hudEm(t), cam: (cm, k) => move(cm, [.03, .02, .36], [.01, .0, .26], [-.01, -.01, 0], [-.025, -.03, 0], k) })],
  // "a sala sumiu": o Guilherme vira um risco de luz lilás e some; a sala fica vazia, a avó sorri
  [F(11, 'a sala sumiu'), (a, b) => sala(a, b, (Q) => { const ri = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, 3, 24, 1, true), new THREE.MeshBasicMaterial({ color: COR_PULO[7], transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })); Q.c.add(ri);
    return (t, k, cm, u) => { Q.e = { tv: 0 }; Q.gu.root.position.set(-.4, 0, .3); const s = ss(u, .3, .35); Q.gu.root.scale.set(1 - s, 1 + s * 2, 1 - s); Q.gu.root.visible = s < .98; Q.gu.pose(G.assustado);
      ri.position.set(-.4, 1.5, .3); ri.material.opacity = Math.sin(clamp(u / .7) * PI) * .8; ri.scale.set(1 - s * .9, 1, 1 - s * .9); Q.av.pose(avSentada(t)); rosto(Q.av, null, t, 'feliz', { look: [-.5, .2] });
      move(cm, [1.9, 1.5, 1.5], [2.1, 1.6, 1.8], [-.4, 1.0, .3], [-.4, 1.0, .3], k); return { flash: u < .25 ? (1 - u / .25) * .6 : 0 }; }; })],

  // ===== UNIVERSO 7: ele cai numa calçada lilás — "onze por cento"
  [F(11, 'a sala sumiu') + 1.25, (a, b) => u7(a, b, (Q) => (t, k, cm, u) => { Q.dust = Q.dustF; pouso(Q, t, u, .16); rosto(Q.gu, null, t, 'surpreso', { look: [0, .2] }); move(cm, [3.0, .7, -.4], [3.2, .9, -.9], [5, 1.2, 3.2], [5, 1.0, 3.2], k); return {}; })],
  // "todo mundo anda de costas": rua inteira andando pra trás, o cachorro também
  [F(12, 'todo mundo anda'), (a, b) => u7(a, b, (Q) => (t, k, cm) => { Q.gu.pose(soma(G.maosCabeca, vivo(t, 1))); rosto(Q.gu, null, t, 'surpreso', { look: [-.5, 0], mouth: { open: .9, round: .7 } }); move(cm, [1.5, 2.4, 10], [.8, 2.0, 7], [-3, 1, -6], [-4, 1, -8], k); return {}; })],
  // "e as placas tão escritas ao contrário": ARIEDAP, AICÁMRAF...
  [F(12, 'e as placas'), (a, b) => u7(a, b, (Q) => (t, k, cm) => { const p = new THREE.Vector3(); Q.S.placas[1].getWorldPosition(p); Q.gu.pose(vivo(t, 1)); const sx = p.x > 0 ? -1 : 1; Q.S.g.children.forEach((o) => { if (Math.abs(Math.abs(o.position.x) - 6.25) < .02 && Math.abs(o.position.z - p.z) < 8) o.visible = false; });
    move(cm, [p.x + sx * .95, p.y - .45, p.z + 1.9], [p.x + sx * .85, p.y - .35, p.z + 1.3], [p.x, p.y, p.z], [p.x, p.y, p.z - .4], k); return {}; })],
  // "sinal, uma barra": ele anda de costas pra se misturar, sem jeito, olhando o controle
  [F(12, 'sinal') - .3, (a, b) => u7(a, b, (Q) => (t, k, cm, u) => { Q.gu.root.position.set(5.4, .16, 3.2 - u * .5); Q.gu.root.rotation.y = 0; Q.gu.pose(soma(andar(-t, { f: 1.2 }), { shR: [58, 6], elR: 78, headX: 12, headY: Math.sin(t * 3) * 20 })); rosto(Q.gu, null, t, 'preocupado', { look: [.5, -.3] });
    const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] - 1.6, f[1] - .2, f[2] + 2.4], [f[0] - 1.3, f[1] - .2, f[2] + 1.8], [f[0], f[1] - .3, f[2]], [f[0], f[1] - .3, f[2]], k); return {}; })],

  // ===== UNIVERSO 3: cai no meio da agência postal em sépia
  [F(12, 'universo tres'), (a, b) => u3(a, b, (Q) => (t, k, cm, u) => { Q.dust = Q.dustF; pouso(Q, t, u, 0); rosto(Q.gu, null, t, 'surpreso'); move(cm, [4.2, 1.6, 4.6], [3.8, 1.8, 4.2], [.6, 1.0, .4], [.8, 1.1, .8], k); return {}; })],
  // "um menino na fila do correio": o menino de boné mostra a folha
  [F(12, 'um menino na'), (a, b) => u3(a, b, (Q) => (t, k, cm) => { Q.gu.root.rotation.y = -PI / 2 - .3; Q.gu.root.position.set(1.4, 0, 3.0); Q.gu.pose(vivo(t, 1)); rosto(Q.gu, null, t, 'desconfiado', { look: [-.6, -.2] });
    const f = P(Q.men, 0, -.1, 0); move(cm, [f[0] + .9, f[1] + .1, f[2] + 1.2], [f[0] + .7, f[1], f[2] + .9], f, [f[0], f[1] - .15, f[2]], k); return {}; })],
  // "um meme desenhado com giz de cera": close na folha, depois o Guilherme ri e faz joinha
  [F(12, 'um meme'), (a, b) => u3(a, b, (Q) => (t, k, cm, u) => { Q.gu.root.rotation.y = -PI / 2 - .3; Q.gu.root.position.set(1.4, 0, 3.0); const ri = u > .8;
    Q.gu.pose(ri ? soma({ shR: [80, 10], elR: 100, headX: -10 }, { bob: Math.abs(Math.sin(t * 9)) * .01, shL: [Math.abs(Math.sin(t * 9)) * 8, 10] }) : vivo(t, 1)); rosto(Q.gu, null, t, ri ? 'feliz' : 'surpreso', { look: [-.5, -.2], mouth: ri ? { open: .7 } : undefined });
    const fp = Q.fol.position; const g = P(Q.gu, 0, 0, 0); if (!ri) move(cm, [fp.x + .5, fp.y + .05, fp.z + .5], [fp.x + .35, fp.y + .03, fp.z + .34], [fp.x, fp.y, fp.z], [fp.x, fp.y, fp.z], clamp(u / .8)); else move(cm, [-.95, 1.45, 3.0], [-.75, 1.4, 2.9], [g[0], g[1] - .1, g[2]], [g[0], g[1] - .1, g[2]], clamp((u - .8) / 1)); return {}; })],
  // "sinal, uma barra": ele olha o controle, suspira e aperta de novo
  [F(12, 'sinal', 2) - .2, (a, b) => u3(a, b, (Q) => (t, k, cm) => { Q.gu.root.rotation.y = PI - .4; Q.gu.root.position.set(1.4, 0, 3.0); Q.gu.pose(soma(olhaCtrl(t), { headX: 20, lean: 6 })); rosto(Q.gu, null, t, 'triste', { look: [0, -.7] });
    const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] - 1.1, f[1] + .25, f[2] - 1.6], [f[0] - .9, f[1] + .2, f[2] - 1.3], [f[0], f[1] - .2, f[2]], [f[0], f[1] - .25, f[2]], k); return {}; })],

  // ===== UNIVERSO 41: beco azul, chuva, neon rosa
  [F(12, 'universo quarenta'), (a, b) => u41(a, b, (Q) => (t, k, cm, u) => { Q.dust = Q.dustF; Q.gu.root.rotation.y = .3; pouso(Q, t, u, 0); rosto(Q.gu, null, t, 'surpreso', { look: [0, .3] }); Q.ve.pose(soma(G.bracoCruzado, vivo(t, 6, .4))); rosto(Q.ve, null, t, 'desconfiado', { look: [.6, 0] });
    move(cm, [.3, .6, 8.6], [.3, .8, 7.2], [.1, 1.1, 2.6], [.1, 1.1, 2.6], k); return {}; })],
  // "e um cara de sobretudo abre o casaco no beco": câmera lenta — trinta barras penduradas por dentro
  [F(12, 'e um cara'), (a, b) => u41(a, b, (Q) => (t, k, cm, u) => { Q.abre = ss(u, .6, 2.2); Q.ve.pose(soma({ shL: [30 + Q.abre * 40, 40 + Q.abre * 30], shR: [30 + Q.abre * 40, 40 + Q.abre * 30], elL: 40, elR: 40 }, vivo(t, 6, .3))); rosto(Q.ve, null, t, 'desconfiado', { look: [.5, 0] });
    Q.gu.pose(soma(G.assustado, vivo(t, 1, .5))); rosto(Q.gu, null, t, 'surpreso', { mouth: { open: .9, round: .9 } }); const f = P(Q.ve, 0, -.25, 0);
    move(cm, [f[0] + .9, f[1] - .1, f[2] + 1.9], [f[0] + .6, f[1] - .05, f[2] + 1.4], [f[0], f[1] - .1, f[2]], [f[0], f[1] - .1, f[2]], k); return {}; })],
  // as barras brilhando como ouro (coral "aaaah")
  [F(12, 'com trinta barras'), (a, b) => u41(a, b, (Q) => (t, k, cm) => { Q.abre = 1; Q.ve.pose(soma({ shL: [70, 70], shR: [70, 70], elL: 40, elR: 40 }, vivo(t, 6, .3))); rosto(Q.ve, null, t, 'feliz', { look: [.4, 0] }); Q.gu.pose(G.assustado);
    const f = P(Q.ve, 0, -.35, 0); orbita(cm, [f[0], f[1], f[2]], [1.0, .8], [0, .05], 20, -15, k); return { bloom: 1.0, bloomT: .5 }; })],
  // VENDEDOR: "Ao leite ou meio amargo, chefe?" — cochicha, olha pros lados, levanta os óculos escuros
  [F(13, 0), (a, b) => u41(a, b, (Q) => (t, k, cm, u) => { Q.abre = 1; const lev = ss(u, .9, .4); fala(Q.ve, 've', t, 'desconfiado', soma({ shL: [70, 70], elL: 40, shR: [lerp(40, 140, lev), 20], elR: lerp(40, 150, lev), lean: 10 }, { headY: Math.sin(t * 4) * 25 * (1 - lev) }), 1);
    Q.gu.pose(vivo(t, 1)); rosto(Q.gu, null, t, 'desconfiado'); const f = P(Q.ve, 0, .1, 0); move(cm, [f[0] + .5, f[1] - .05, f[2] + 1.1], [f[0] + .4, f[1] - .05, f[2] + .85], f, f, k); return {}; })],
  // GUILHERME: "Duas barras de sinal, ó, tá esquentando" — aponta o controle pra câmera, empolgado
  [F(14, 0), (a, b) => u41(a, b, (Q) => (t, k, cm) => { Q.abre = 1; Q.gu.root.rotation.y = .15; Q.gu.root.position.set(0, 0, 3.4); fala(Q.gu, 'gu', t, 'feliz', soma({ shR: [85, 4], elR: 20, shL: [120, 30], elL: 60 }, pular(t, 1.4)), 1.6);
    Q.ve.pose(soma({ shL: [70, 70], shR: [70, 70], elL: 40, elR: 40 }, vivo(t, 6, .3))); rosto(Q.ve, null, t, 'neutro'); const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + .5, f[1] + .1, f[2] + 2.6], [f[0] + .35, f[1] + .05, f[2] + 2.2], [f[0] + .05, f[1] - .05, f[2]], [f[0] + .05, f[1] - .05, f[2]], k); return { bloomT: .9, bloom: .3, exposure: .92 }; })],

  // ===== "E em todos esses céus, a mesma rachadura da Paulista": tela em quatro com a linha ligando as rachaduras
  [F(15, 0), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaQuatro(x, w, h, t, u), { zoom: .05 })],
  // "tava seguindo o caminho de alguém": as rachaduras viram pegadas num mapa de universos
  [F(15, 'ele nao tava'), (a, b) => tela(a, b, (x, w, h, t, u) => TL.telaMapa(x, w, h, t, u, 'pegadas'), { zoom: .06 })],
  // "nove por cento": dedo no 1 — anel verde-grama
  [F(15, 'nove por cento') - .3, (a, b) => closeCtrl(a, b, { n: 1, tp: .6, cor: COR_PULO[10], estado: (t) => hudEm(t), rx: -.15, ry: -.35, cam: (cm, k) => move(cm, [-.05, .06, .32], [-.04, .05, .24], [-.03, .03, 0], [-.03, .03, 0], k) })],

  // ===== UNIVERSO 10: estádio gigante vazio, refletores estourando
  [F(15, 'universo dez'), (a, b) => u10(a, b, (Q) => (t, k, cm, u) => { Q.dust = Q.dustF; Q.e = { placar: ['off'] }; pouso(Q, t, u, 0); rosto(Q.gu, null, t, 'surpreso', { look: [0, .3] }); move(cm, [0, 3, 12], [0, 2, 8], [0, 1, 0], [0, 1, 0], k); return {}; })],
  // "e no meio do gramado": grua descendo do alto, ele pequenininho no meio do campo
  [F(15, 'e no meio'), (a, b) => u10(a, b, (Q) => (t, k, cm) => { Q.e = { placar: ['off'] }; Q.gu.pose(soma(G.bracosAbertos, vivo(t, 1))); Q.gu.root.rotation.y = t * .5; rosto(Q.gu, null, t, 'surpreso', { look: [0, .6] }); move(cm, [10, 40, 30], [6, 14, 16], [0, 0, 0], [0, 1, 0], k); return {}; })],
  // "a minha voz foi trocada": os refletores piscam, ele olha pros lados assustado
  [F(15, 'a minha voz'), (a, b) => u10(a, b, (Q) => (t, k, cm, u) => { Q.e = { placar: ['off'], luz: u > .8 ? (Math.sin(t * 30) > 0 ? 1.2 : .3) : 1 }; Q.gu.root.rotation.y = .3; Q.gu.pose(soma(G.assustado, treme(t, .7))); rosto(Q.gu, null, t, 'medo', { look: [Math.sin(t * 4) * .8, .3] });
    const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + 1, f[1], f[2] + 2.2], [f[0] + .8, f[1], f[2] + 1.6], f, f, k); return {}; })],
  // NARRADOR DE FUTEBOL: "Olha ele aí, o Guilherme": o placar acende — GUILHERME 0 x 1 MULTIVERSO
  [F(16, 0), (a, b) => u10(a, b, (Q) => (t, k, cm) => { Q.e = { placar: ['placar'] }; Q.gu.root.rotation.y = PI; Q.gu.pose(soma(G.maosCintura, vivo(t, 1))); rosto(Q.gu, null, t, 'bravo', { look: [0, .6] });
    move(cm, [2, 1.2, 4], [1.6, 1.4, 3.2], [0, 10, -42], [0, 14, -42], k); return {}; })],
  // "perdido no gramado": câmera de transmissão com zoom, ele andando devagar de chinelo
  [F(16, 'perdido no'), (a, b) => u10(a, b, (Q) => (t, k, cm, u) => { Q.e = { placar: ['placar'] }; Q.gu.root.position.set(u * .6, 0, -u * .2); Q.gu.root.rotation.y = PI / 2 - .3; Q.gu.pose(soma(andar(t, { f: 1.1, chinelo: true }), { shR: [58, 6], elR: 78 })); rosto(Q.gu, null, t, 'triste', { look: [0, -.2] });
    const f = P(Q.gu, 0, -.2, 0); move(cm, [f[0] - 6, 7, f[2] + 30], [f[0] - 3.4, 4, f[2] + 17], f, f, k, { ease: 'out' }); return {}; }, { fov: 13 })],
  // "o multiverso desabando e o rapaz de chinelo": replay no telão, ele confuso em câmera lenta
  [F(16, 'o multiverso'), (a, b) => u10(a, b, (Q) => (t, k, cm) => { Q.e = { placar: ['replay'] }; Q.gu.root.rotation.y = PI; Q.gu.pose(soma(G.ombros, vivo(t, 1))); rosto(Q.gu, null, t, 'desconfiado', { look: [0, .6] });
    move(cm, [-3, 4, -10], [-2, 6, -18], [0, 15, -42], [0, 16, -42], k); return {}; })],
  // "que fase, minha gente": o estádio inteiro vazio e a rachadura no céu
  [F(16, 'que fase'), (a, b) => u10(a, b, (Q) => (t, k, cm) => { Q.e = { placar: ['placar'] }; Q.gu.root.rotation.y = PI; Q.gu.pose(soma(G.maosCabeca, vivo(t, 1))); rosto(Q.gu, null, t, 'triste');
    move(cm, [0, 2, 18], [0, 1.6, 14], [0, 30, -100], [0, 40, -140], k); return {}; })],
  // GUILHERME: "Devolve o meu narrador" — grita pro céu com as mãos em concha
  [F(17, 0), (a, b) => u10(a, b, (Q) => (t, k, cm) => { Q.e = { placar: ['placar'] }; Q.gu.root.rotation.y = .2; fala(Q.gu, 'gu', t, 'bravo', soma({ shL: [120, -20], shR: [120, -20], elL: 120, elR: 120, headX: -32, lean: -8 }, treme(t, .5)), 1.6);
    const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + 1.5, f[1] - .2, f[2] + .7], [f[0] + 1.2, f[1] - .15, f[2] + .55], [f[0], f[1] + .1, f[2]], [f[0], f[1] + .15, f[2]], k); return {}; })],
  // NARRADOR: "Voltei": o placar apaga, os refletores piscam
  [F(18, 0), (a, b) => u10(a, b, (Q) => (t, k, cm, u) => { Q.e = { placar: [u > .3 ? 'off' : 'placar'], luz: u < 1.2 ? (Math.sin(t * 26) > 0 ? 1 : .15) : 1 }; Q.gu.root.rotation.y = PI - .2; Q.gu.pose(soma(G.assustado, vivo(t, 1))); rosto(Q.gu, null, t, 'surpreso', { look: [0, .6] });
    move(cm, [6, 2, 10], [5, 2.4, 8], [0, 10, -30], [0, 12, -42], k); return {}; })],
  // "cada universo tem o seu, e esse é o pior de todos": ele olha o controle e aperta, suspirando
  [F(18, 'cada universo') + .6, (a, b) => u10(a, b, (Q) => (t, k, cm) => { Q.e = { placar: ['off'] }; Q.gu.root.rotation.y = .4; Q.gu.pose(soma(olhaCtrl(t), { headX: 22 })); rosto(Q.gu, null, t, 'triste', { look: [0, -.7] });
    const f = P(Q.gu, 0, 0, 0); move(cm, [f[0] + .9, f[1] + .1, f[2] + 1.3], [f[0] + .6, f[1] + .5, f[2] + 1.0], f, [f[0], f[1] - .2, f[2]], k); return {}; })],
], F(19, 0));
