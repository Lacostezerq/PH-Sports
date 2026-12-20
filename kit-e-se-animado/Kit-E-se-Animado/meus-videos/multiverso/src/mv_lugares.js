// Cenários do multiverso: sala da avó (com a janela de verdade pra cidade), Paulista, Marginal, Viaduto do Chá,
// universo 7 (lilás, placas ao contrário), 3 (correio sépia), 41 (beco noir com chuva), 10 (estádio), 70 (cinza silencioso),
// 1822 (salão do palácio), sal, nuvens, mar, neve e universo 5 (Marginal tomada por plantas gigantes).
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex, luzToon } from './motor/toon.js';
import { rng } from './motor/core.js';
import * as M from '../../../mundo/cidade/moveis.js';
import { piso as pisoTex, reboco, asfalto, calcada, tijolo, grama } from '../../../mundo/cidade/texturas.js';
import { ceu, rua } from './lugares2.js';
import { sprite, chuva } from './efeitos.js';
import { carroPop, poste } from './objs.js';
import { onibus12, relogioParede } from './tc_lugares.js';
import { samambaia } from './vt_eras.js';
import * as X from './mv_pecas.js';

const PI = Math.PI;
const rep = (t, a, b) => { const n = t.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(a, b); n.needsUpdate = true; return n; };
const plano = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; return m; };
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const emis = (c, i = 1) => new THREE.MeshToonMaterial({ color: c, emissive: c, emissiveIntensity: i });
const ouroM = () => new THREE.MeshToonMaterial({ color: '#F2C040', emissive: '#7A5410', emissiveIntensity: .35 });
const T = (x, s, cx, cy, sz, cor, p = 900, f = 'Inter') => { x.fillStyle = cor; x.font = `${p} ${sz}px ${f}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };
const placa = (w, h, draw, res = 512, basicMat = false) => { const t = ctex(res, Math.max(8, Math.round(res * h / w)), draw); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), basicMat ? basic('#FFFFFF', { map: t }) : toonTex(t)); };
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };

// ------------------------------------------------------------------ prédios (janelas em textura)
const fachTex = (seed, cor, o = {}) => { const R = rng(seed); return ctex(128, 256, (x, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); const cols = o.cols || 5, rows = o.rows || 12;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const v = R(); x.fillStyle = o.noite ? (v > .55 ? '#FFD890' : '#1A2030') : (v > .7 ? '#F4D8A0' : v > .35 ? '#7E98B4' : '#5A7088'); x.fillRect(6 + c * (w - 12) / cols, 6 + r * (h - 10) / rows, (w - 12) / cols - 5, (h - 10) / rows - 6); } }); };
/** Bloco de prédios (skyline). area [x0,x1,z0,z1], y0 = chão. */
export function skyline(c, area, n, o = {}) { const R = rng(o.seed || 7); const g = new THREE.Group(); c.add(g); const cores = o.cores || ['#C8B8A0', '#B8A890', '#D8C8B0', '#A8A0A0', '#C0B0B8', '#9EA8B4', '#D4C0A0'];
  const mats = cores.map((cor, i) => toonTex(fachTex(i * 13 + (o.seed || 7), cor, o)));
  for (let i = 0; i < n; i++) { const w = 6 + R() * 9, d = 6 + R() * 9, h = (o.hmin || 12) + R() * ((o.hmax || 55) - (o.hmin || 12)); const x = area[0] + R() * (area[1] - area[0]), z = area[2] + R() * (area[3] - area[2]);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats[i % mats.length]); m.position.set(x, (o.y0 || 0) + h / 2, z); g.add(m); if (R() > .6) g.add(bx(w * .4, 1.2, d * .4, '#8A8A90', x, (o.y0 || 0) + h + .6, z)); }
  return g; }
/** Antena de TV vermelha e branca (genérica). */
export function antena(h = 60) { const g = new THREE.Group(); for (let i = 0; i < 6; i++) g.add(cyl(.9 - i * .12, 1 - i * .12, h / 6, i % 2 ? '#F4F1EA' : '#D8302A', 0, h / 12 + i * h / 6, 0, { seg: 8 })); const l = sprite('#FF3A3A', 3, .9); l.position.y = h + 1; g.add(l); return g; }
/** Pessoa genérica bem longe (silhueta em sprite simples). */

// ================================================================== SALA DA AVÓ
const floral = () => ctex(256, 256, (x, w, h) => { x.fillStyle = '#6E9A6A'; x.fillRect(0, 0, w, h); x.fillStyle = '#7EAA78'; for (let i = 0; i < 8; i++) x.fillRect(i * 32 + 14, 0, 4, h);
  const flor = (cx, cy, s, cor) => { x.fillStyle = cor; for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; x.beginPath(); x.ellipse(cx + Math.cos(a) * s, cy + Math.sin(a) * s, s * .8, s * .55, a, 0, 7); x.fill(); } x.fillStyle = '#F2D86A'; x.beginPath(); x.arc(cx, cy, s * .5, 0, 7); x.fill(); };
  for (const [cx, cy, s, cor] of [[40, 40, 10, '#F4E8D8'], [170, 70, 9, '#E8B0A8'], [100, 150, 11, '#F4E8D8'], [220, 200, 9, '#E8B0A8'], [30, 210, 8, '#F2D8C8'], [200, 10, 8, '#F4E8D8']]) {
    x.strokeStyle = '#4E7A4A'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx + 18, cy + 26, cx + 6, cy + 44); x.stroke(); x.fillStyle = '#4E7A4A'; x.beginPath(); x.ellipse(cx + 14, cy + 26, 8, 4, .6, 0, 7); x.fill(); flor(cx, cy, s, cor); } });
const croche = () => ctex(256, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(252,248,238,.95)'; x.lineWidth = 3; for (let y = 0; y < h; y += 28) for (let xx = (y / 28) % 2 ? 14 : 0; xx < w; xx += 28) { x.beginPath(); x.arc(xx, y, 11, 0, 7); x.stroke(); x.beginPath(); x.arc(xx, y, 4, 0, 7); x.stroke(); }
  x.fillStyle = 'rgba(252,248,238,.95)'; for (let xx = 0; xx < w; xx += 16) { x.beginPath(); x.arc(xx, h - 8, 7, 0, 7); x.fill(); } });
/** Retrato antigo (moldura + rosto genérico desbotado). */
function retrato(w, h, seed = 0) { const g = new THREE.Group(); g.add(rb(w + .06, h + .06, .03, '#6A4428', 0, 0, 0, { r: .01, out: .004 }));
  const p = placa(w, h, (x, W, H) => { x.fillStyle = ['#D8C8A8', '#C8B898', '#E0D0B0'][seed % 3]; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(90,70,50,.6)'; x.beginPath(); x.ellipse(W / 2, H * .42, W * .17, H * .16, 0, 0, 7); x.fill(); x.fillRect(W * .25, H * .62, W * .5, H * .4); x.fillStyle = 'rgba(60,40,30,.7)'; x.beginPath(); x.ellipse(W / 2, H * .32, W * .2, H * .1, 0, PI, 0); x.fill(); }, 128);
  p.position.z = .017; g.add(p); return g; }
/**
 * Sala da avó (5 x 4.6 x 2.7). Sofá encostado na parede do fundo (z = -2.3) virado pra +z; TV de tubo no rack em z = +1.6 virada pro sofá.
 * Janela de verdade na parede esquerda (x = -2.5, centro z = 0): lá fora, a cidade de cima (apartamento alto) e a rachadura no céu.
 * Cômoda na parede direita (x = 2.5, z = .4). Cuco na parede do fundo (x = 1.35, y = 2.0). S.upd(t, { tv, abre, fecha }).
 */
export function salaAvo(c, o = {}) {
  const g = new THREE.Group(); c.add(g); const W = 5, D = 4.6, H = 2.7;
  ceu(c, [[0, '#4A6AB0'], [.36, '#E8905A'], [.48, '#FFC27A'], [.56, '#F2A868'], [1, '#C88A60']], 300);
  g.add(plano(W, D, toonTex(rep(pisoTex('madeira', '#8A5A36', '#7A4E2E'), 3, 3)), 0, 0, 0, -PI / 2));
  const flor = toonTex(rep(floral(), 3, 1.6)); const florL = toonTex(rep(floral(), 2.6, 1.6));
  g.add(plano(W, H, flor, 0, H / 2, -D / 2)); g.add(plano(W, H, flor, 0, H / 2, D / 2, 0, PI)); g.add(plano(D, H, florL, W / 2, H / 2, 0, 0, -PI / 2));
  // parede esquerda com o vão da janela (z -0.8..0.8, y 0.9..2.2)
  const JZ = .8, JY0 = .9, JY1 = 2.2; const pe = (w, h, y, z) => { const m = plano(w, h, toonTex(rep(floral(), w / 1.7, h / 1.7)), -W / 2, y, z, 0, PI / 2); g.add(m); };
  pe((D / 2 - JZ), H, H / 2, -(D / 2 + JZ) / 2); pe((D / 2 - JZ), H, H / 2, (D / 2 + JZ) / 2); pe(JZ * 2, JY0, JY0 / 2, 0); pe(JZ * 2, H - JY1, (H + JY1) / 2, 0);
  g.add(plano(W, D, toon('#EDE6D8'), 0, H, 0, PI / 2));
  for (const [x, z, ww, dd] of [[0, -D / 2 + .01, W, .02], [0, D / 2 - .01, W, .02], [-W / 2 + .01, 0, .02, D], [W / 2 - .01, 0, .02, D]]) g.add(bx(ww, .1, dd, '#5A3A22', x, .05, z));
  // moldura da janela + parapeito + cortina de crochê
  const mold = '#E8E0D0'; g.add(bx(.12, .08, JZ * 2 + .2, mold, -W / 2 + .02, JY0 - .02, 0)); g.add(bx(.22, .05, JZ * 2 + .3, mold, -W / 2 + .08, JY0 + .02, 0)); g.add(bx(.12, .08, JZ * 2 + .2, mold, -W / 2 + .02, JY1 + .02, 0));
  for (const s of [-1, 1]) g.add(bx(.12, JY1 - JY0, .08, mold, -W / 2 + .02, (JY0 + JY1) / 2, s * JZ)); g.add(bx(.06, JY1 - JY0, .04, mold, -W / 2 + .02, (JY0 + JY1) / 2, 0));
  const cr = new THREE.MeshBasicMaterial({ map: croche(), transparent: true, side: THREE.DoubleSide, depthWrite: false }); const cort = [];
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.42, 1.6), cr); m.position.set(-W / 2 + .14, 1.52, s * (JZ - .08)); m.rotation.y = PI / 2; g.add(m); cort.push(m); }
  g.add(cyl(.015, .015, JZ * 2 + .5, '#B8A070', -W / 2 + .14, 2.33, 0, { rot: [PI / 2, 0, 0], seg: 8 }));
  // lá fora: cidade 18 m abaixo, prédios até o horizonte, rachadura no céu
  const fora = new THREE.Group(); c.add(fora); fora.add(plano(400, 400, toon('#7A8A70'), -200, -18, 0, -PI / 2));
  skyline(fora, [-160, -14, -110, 110], 70, { y0: -18, hmin: 6, hmax: 42, seed: 21 }); const ant = antena(52); ant.position.set(-95, -18, -30); fora.add(ant);
  const rach = X.rachadura(c, 130, 100, [-140, 62, 6], { tamFaisca: 1.2 }); rach.rotation.y = PI / 2; const sol = sprite('#FFE0A0', 30, .9); sol.position.set(-200, 22, 60); c.add(sol);
  const sol2 = sprite('#FFB070', 18, 0); sol2.position.set(-148, 40, -2); c.add(sol2);
  // luz: sol da tarde entrando pela janela + luz quente de dentro
  const L = luzToon(c, { r: 6, pos: [-8, 5, 2], ki: 1.6, hemi: .9, sky: '#FFF0E0', ground: '#7A5A44', key: '#FFD8A8', far: 30, target: [0, 0, 0] }); c.add(new THREE.AmbientLight('#FFF0E0', .3));
  const violeta = new THREE.PointLight('#B88AFF', 0, 6, 1.6); violeta.position.set(-2.3, 1.6, 0); c.add(violeta);
  // móveis
  const sofa = M.sofa(2.0, '#9A5A4A'); at(sofa, 0, 0, -D / 2 + .45); g.add(sofa);
  const rack = rb(1.2, .5, .5, '#5A3A22', 0, .25, D / 2 - .35, { out: .01, r: .02 }); g.add(rack); g.add(rb(1.26, .04, .54, '#3A2216', 0, .5, D / 2 - .35, { r: .01 })); const tv = X.tvTubo(o.tela); at(tv, 0, .5, D / 2 - .4, PI); g.add(tv);
  const tap = M.tapete(2.2, 1.5, '#A8483A', '#E8C060'); at(tap, 0, .005, .1); g.add(tap); const mesa = M.mesaCentro(.9, .5, '#6A4428'); at(mesa, 0, 0, -.7); g.add(mesa);
  const xic = X.xicara(); at(xic, .25, .42, -.7); g.add(xic); const cmd = X.comoda(); at(cmd, W / 2 - .28, 0, .6, -PI / 2); g.add(cmd);
  const cuco = X.cuco(); at(cuco, 1.45, 1.9, -D / 2 + .02); g.add(cuco); cuco.hora(17, 16);
  for (const [x, y, w, h, s] of [[-1.3, 1.75, .32, .42, 0], [-.85, 1.95, .26, .34, 1], [-.4, 1.7, .3, .38, 2], [.5, 1.9, .28, .36, 1]]) { const r = retrato(w, h, s); at(r, x, y, -D / 2 + .02); g.add(r); }
  for (const [y, s] of [[1.35, 0], [1.8, 2]]) { const r = retrato(.26, .34, s); at(r, W / 2 - .02, y, -1.4, -PI / 2); g.add(r); }
  const pol = M.poltrona('#B8846A'); at(pol, -1.7, 0, -1.4, .6); g.add(pol); const pl = M.planta(1.1, 2); at(pl, 1.95, 0, -1.85); g.add(pl);
  const lampG = new THREE.PointLight('#FFE8C8', 2.4, 7, 1.5); lampG.position.set(0, 2.5, 0); c.add(lampG); g.add(cyl(.2, .26, .14, '#F4E8D0', 0, 2.62, 0, { seg: 16 }));
  const S = { g, tv, xic, cmd, cuco, rach, sofa, cort, violeta, sol2, W, D, H, janela: [-W / 2, 1.55, 0], luz: L };
  S.upd = (t, e = {}) => { tv.upd(t, e.tv ?? 1); xic.upd?.(t); const ab = e.abre ?? 1; rach.upd(t, { abre: ab, fecha: e.fecha ?? 0 }); violeta.intensity = (e.violeta ?? .9) * ab * (1 - (e.fecha ?? 0)) * (1 + .15 * Math.sin(t * 5));
    sol2.material.opacity = e.sol2 ?? 0; cort.forEach((m, i) => { m.rotation.z = Math.sin(t * .9 + i) * .02; }); };
  return S;
}

// ================================================================== SÃO PAULO: PAULISTA (vista de cima, avenida larga)
/** Avenida Paulista genérica: avenida larga (14 m) no eixo z, calçadas com prédios altos atrás das fachadas; antena; rachadura no céu.
 *  o.sol2: liga o segundo sol na fresta. S.upd(t, {abre, fecha, sol2}). */
export function paulista(c, o = {}) {
  const R = rua(c, { hora: 'tarde', largura: 14, z0: -170, z1: 70, seed: o.seed || 41, passaros: true, carros: [[1, -40, '#3E7CC8'], [-1, -22, '#F4F1EA'], [1, 14, '#C8302A'], [-1, 30, '#2A2A30']] });
  for (const s of [-1, 1]) skyline(c, s < 0 ? [-60, -16, -170, 60] : [16, 60, -170, 60], 26, { seed: s > 0 ? 3 : 9, hmin: 22, hmax: 70 });
  const ant = antena(70); ant.position.set(-24, 0, -90); c.add(ant); const ant2 = antena(56); ant2.position.set(28, 0, -130); c.add(ant2);
  // canteiro central com árvores baixas
  for (let z = -160; z < 60; z += 3) c.add(bx(1.2, .25, 2.6, '#6AA050', 0, .12, z));
  const rach = X.rachadura(c, 120, 80, [0, 70, -190], {}); const sol2 = sprite('#FFB860', 26, 0); sol2.position.set(6, 72, -195); c.add(sol2); const sol = sprite('#FFE6B0', 34, .9); sol.position.set(-60, 30, -210); c.add(sol);
  const S = { ...R, rach, sol2 }; S.upd = (t, e = {}) => { rach.upd(t, { abre: e.abre ?? 1, fecha: e.fecha ?? 0 }); sol2.material.opacity = e.sol2 ?? 0; sol2.scale.setScalar(26 * (1 + .05 * Math.sin(t * 2))); }; return S;
}

// ================================================================== MARGINAL (larga, rio do lado, ônibus) — e a versão do universo 5 (verde)
/** Marginal: pistas no eixo x (de -150 a 150), largura 22 (z de -11 a 11); rio em z < -14; prédios em z > 16.
 *  o.u5: céu amarelo, plantas gigantes, cipós, carros cobertos de musgo. Rachadura baixa (no chão) em o.rachBaixa = [x, z]. */
export function marginal(c, o = {}) {
  const u5 = !!o.u5; const g = new THREE.Group(); c.add(g); const R = rng(o.seed || 17);
  ceu(c, u5 ? [[0, '#C8B048'], [.4, '#F2D870'], [.52, '#FFF0B0'], [1, '#B8A060']] : [[0, '#5A7AB8'], [.38, '#E89A62'], [.5, '#F7C98A'], [1, '#C8946A']], 320);
  c.fog = new THREE.Fog(u5 ? '#E8D890' : '#F0C49A', 60, 260);
  const L = luzToon(c, { r: 30, pos: [-30, 26, 20], ki: 2.2, hemi: 1.1, sky: u5 ? '#FFF0B0' : '#F4C08A', ground: u5 ? '#6A7A40' : '#8E6A5A', key: u5 ? '#FFF0C0' : '#FFB878', far: 140, target: [0, 0, 0] }); c.add(new THREE.AmbientLight('#FFE0B8', .3));
  g.add(plano(300, 22, toonTex(rep(asfalto(), 75, 6)), 0, 0, 0, -PI / 2));
  for (let x = -150; x < 150; x += 5) for (const z of [-7.3, -3.6, 3.6, 7.3]) g.add(plano(2.4, .14, toon('#F4F1EA'), x, .005, z, -PI / 2));
  g.add(bx(300, .8, .4, '#B8B4AC', 0, .4, 0)); // mureta central
  g.add(plano(300, 6, toonTex(rep(u5 ? grama('#5A9A3A') : grama('#7AA85A'), 60, 2)), 0, .02, -14, -PI / 2)); g.add(plano(300, 30, toon(u5 ? '#4A8A6A' : '#5A7A6A'), 0, -.6, -32, -PI / 2));
  g.add(plano(300, 8, toonTex(rep(calcada(), 60, 2)), 0, .08, 15, -PI / 2));
  skyline(c, [-150, 150, 24, 90], 34, { seed: 5, hmin: 14, hmax: 48 }); skyline(c, [-150, 150, -150, -60], 24, { seed: 6, hmin: 10, hmax: 40 });
  const carros = []; const cores = ['#C8302A', '#3E7CC8', '#F4F1EA', '#2A2A30', '#5AA84E', '#E8C040', '#8A8A90'];
  for (let i = 0; i < (o.nCarros ?? 84); i++) { const z = [-9.1, -5.5, -1.8, 1.8, 5.5, 9.1][i % 6]; const x = -70 + (i / 6 | 0) * 9 + R() * 3; const k = carroPop(u5 ? '#5A7A4A' : cores[i % cores.length]); k.rotation.y = z > 0 ? -PI / 2 : PI / 2; k.position.set(x, 0, z); if (Math.abs(x - (o.livreX ?? 999)) < 9 && Math.abs(z) < 7) continue; g.add(k); carros.push(k); }
  const bus = onibus12(); bus.rotation.y = PI / 2; bus.position.set(o.busX ?? -14, 0, -5.5); g.add(bus); if (u5) bus.traverse((m) => { if (m.isMesh && m.material?.color && !m.material.transparent) m.material = m.material.clone(), m.material.color.lerp(new THREE.Color('#4A7A3A'), .45); });
  const plantas = [];
  if (u5) { for (let i = 0; i < 46; i++) { const s = 1.6 + R() * 3.4; const p = samambaia(s, ['#3E8A3A', '#4EA040', '#2E7A3A'][i % 3], R() > .5 ? s * 1.5 : 0); const x = -140 + R() * 280; const z = R() > .5 ? 12 + R() * 14 : -12 - R() * 16; p.position.set(x, 0, z); g.add(p); plantas.push(p); }
    for (let i = 0; i < 70; i++) { const mm = bx(.6 + R(), .06, .6 + R(), ['#4E9A3A', '#6AB048', '#3E8A30'][i % 3], -80 + R() * 160, .03, -10 + R() * 20); g.add(mm); }
    for (let i = 0; i < 40; i++) { const h = 8 + R() * 30; const v = cyl(.12, .12, h, '#3E7A2E', -140 + R() * 280, h / 2, 24 + R() * 3, { seg: 5 }); g.add(v); } }
  let rach = null; if (o.rachBaixa) { rach = X.rachadura(c, 14, 11, [o.rachBaixa[0], 5.4, o.rachBaixa[1]], { tamFaisca: 1.4, queda: .5 }); rach.rotation.y = o.rachRy ?? 0; }
  const S = { g, carros, bus, rach, plantas, luz: L }; S.upd = (t, e = {}) => { if (rach) rach.upd(t, { abre: e.abre ?? 1, fecha: e.fecha ?? 0 }); plantas.forEach((p, i) => { p.rotation.z = Math.sin(t * .6 + i) * .02; }); }; return S;
}

// ================================================================== VIADUTO DO CHÁ (ponte de pedra com balaustrada)
/** Ponte no eixo z (de -60 a 60), largura 12; vale verde 12 m abaixo; prédios antigos ao redor. Rachadura alta no céu. */
export function viaduto(c, o = {}) {
  const g = new THREE.Group(); c.add(g); ceu(c, [[0, '#5A7AB8'], [.38, '#E89A62'], [.5, '#F7C98A'], [1, '#C8946A']], 300); c.fog = new THREE.Fog('#F0C49A', 70, 240);
  const L = luzToon(c, { r: 24, pos: [-20, 20, 14], ki: 2.2, hemi: 1.1, sky: '#F4C08A', ground: '#8E6A5A', key: '#FFB878', far: 100, target: [0, 0, 0] }); c.add(new THREE.AmbientLight('#FFE0B8', .3));
  g.add(plano(12, 120, toonTex(rep(asfalto(), 3, 30)), 0, 0, 0, -PI / 2)); for (let z = -60; z < 60; z += 4) g.add(plano(.14, 2, toon('#F2E6B0'), 0, .005, z, -PI / 2));
  for (const s of [-1, 1]) { g.add(tm(new THREE.BoxGeometry(2.4, .3, 120), toonTex(rep(calcada('#D8CFC0', '#C8BFAE'), 2, 100)), { pos: [s * 7.2, .15, 0] })); g.add(bx(.3, .14, 120, '#D8D0C0', s * 8.4, 1.05, 0));
    for (let z = -60; z < 60; z += .5) g.add(cyl(.07, .09, .8, '#E2DACA', s * 8.4, .65, z, { seg: 6 })); g.add(bx(.5, 1.5, 120, '#C8C0B0', s * 8.2, -.6, 0));
    for (let z = -56; z < 60; z += 14) { const p = new THREE.Group(); p.add(cyl(.08, .1, 4, '#3A3A30', 0, 2, 0, { seg: 8 })); for (const q of [-1, 1]) { const l = sph(.22, '#F4ECD0', q * .4, 3.9, 0, { seg: 10 }); l.material = emis('#FFE8B0', .6); p.add(l); } p.position.set(s * 8.2, .3, z); g.add(p); } }
  g.add(plano(300, 300, toonTex(rep(grama('#6AA050'), 60, 60)), 0, -12, 0, -PI / 2)); for (let i = 0; i < 30; i++) { const a = samambaia(1.6, '#4E8A3A', 2); a.position.set((i % 2 ? 1 : -1) * (14 + (i * 7) % 30), -12, -50 + i * 4); g.add(a); }
  skyline(c, [-90, -20, -120, 120], 24, { seed: 31, hmin: 10, hmax: 34, y0: -12, cores: ['#D8C0A0', '#C8A888', '#E0D0B0', '#B89878'] }); skyline(c, [20, 90, -120, 120], 24, { seed: 32, hmin: 10, hmax: 34, y0: -12, cores: ['#D8C0A0', '#C8A888', '#E0D0B0', '#B89878'] });
  const rach = X.rachadura(c, 100, 70, [0, 60, -170]); const S = { g, rach, luz: L }; S.upd = (t, e = {}) => rach.upd(t, { abre: e.abre ?? 1, fecha: e.fecha ?? 0 }); return S;
}

// ================================================================== UNIVERSO 7 (lilás e verde-limão, placas ao contrário)
const LOJAS7 = [['ARIEDAP', '#B8FF3A', '#4A1A7A'], ['AICÁMRAF', '#E8B8FF', '#2A6A1A'], ['OCNAB', '#B8FF3A', '#4A1A7A'], ['OCUS', '#E8B8FF', '#2A6A1A'], ['ATOVIRROS', '#B8FF3A', '#4A1A7A'], ['OCRAM', '#E8B8FF', '#2A6A1A']];
export function rua7(c, o = {}) {
  const R = rua(c, { hora: 'dia', largura: 8, seed: 77, tipo: 'lojas', passaros: false, carros: [[1, -26, '#B8FF3A'], [-1, -14, '#C89AFF'], [1, 18, '#B8FF3A'], [-1, 26, '#8A5AD8']] });
  ceu(c, [[0, '#8A5AD8'], [.42, '#C8A0FF'], [.52, '#E8FFB0'], [1, '#B8E86A']], 215); c.fog = new THREE.Fog('#D8C0FF', 50, 200);
  const XF = R.RW / 2 + R.CW; const placas = []; const velhos = []; R.g.traverse((q) => { if (q.isGroup && Math.abs(q.position.y - 2.95) < 1e-3 && Math.abs(q.position.x - .15) < 1e-3) velhos.push(q); });
  velhos.forEach((q, i) => { q.visible = false; const w = q.children[0]?.geometry?.parameters?.width || 4; const [txt, cor, fun] = LOJAS7[i % LOJAS7.length];
    const p = placa(w, .9, (x, W, H) => { x.fillStyle = fun; x.fillRect(0, 0, W, H); x.strokeStyle = cor; x.lineWidth = 8; x.strokeRect(6, 6, W - 12, H - 12); T(x, txt, W / 2, H / 2 + 2, H * .6, cor); }, 512, true); p.position.set(.27, 2.95, 0); p.rotation.y = PI / 2; q.parent.add(p); placas.push(p); });
  // relógio de rua andando pra trás
  const rel = new THREE.Group(); rel.position.set(-XF + 1, 0, -6); c.add(rel); rel.add(cyl(.08, .1, 3.4, '#5A2A8A', 0, 1.7, 0, { seg: 8 })); const mos = X.canvasVivo(.8, .8, 128, (x, w, h, tt) => { x.fillStyle = '#F4FFE0'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 4, 0, 7); x.fill(); x.strokeStyle = '#4A1A7A'; x.lineWidth = 6; x.stroke();
    const a = -tt * 1.2; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + Math.sin(a) * w * .36, h / 2 - Math.cos(a) * w * .36); x.stroke(); x.lineWidth = 9; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + Math.sin(a / 12) * w * .22, h / 2 - Math.cos(a / 12) * w * .22); x.stroke(); }); mos.position.set(.06, 3.6, 0); mos.rotation.y = PI / 2; rel.add(mos);
  const rach = X.rachadura(c, 80, 56, [0, 60, -150]); const S = { ...R, rach, placas }; S.upd = (t, e = {}) => { rach.upd(t, { abre: e.abre ?? 1 }); mos.upd(t); }; return S;
}

// ================================================================== UNIVERSO 3 (agência postal, sépia)
/** Desenho a giz de cera: gato de óculos escuros, "QUANDO A PROVA É AMANHÃ". */
export function memeGato(x, w, h) { x.fillStyle = '#FBF6EA'; x.fillRect(0, 0, w, h); const giz = (cor, lw) => { x.strokeStyle = cor; x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round'; };
  x.fillStyle = '#F2A23A'; x.beginPath(); x.ellipse(w / 2, h * .48, w * .26, h * .2, 0, 0, 7); x.fill(); giz('#B8641A', 6); x.stroke();
  for (const s of [-1, 1]) { x.fillStyle = '#F2A23A'; x.beginPath(); x.moveTo(w / 2 + s * w * .22, h * .38); x.lineTo(w / 2 + s * w * .17, h * .22); x.lineTo(w / 2 + s * w * .08, h * .32); x.fill(); x.stroke(); }
  x.fillStyle = '#1A1A1A'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + s * w * .09, h * .45, w * .08, h * .045, 0, 0, 7); x.fill(); } x.fillRect(w / 2 - w * .03, h * .44, w * .06, 6);
  giz('#1A1A1A', 4); x.beginPath(); x.moveTo(w / 2 - 14, h * .56); x.quadraticCurveTo(w / 2, h * .6, w / 2 + 14, h * .56); x.stroke(); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(w / 2 + s * w * .1, h * .53 + i * 8); x.lineTo(w / 2 + s * w * .3, h * .5 + i * 12); x.stroke(); }
  x.fillStyle = '#2A4AC8'; x.font = `900 ${h * .075}px Caveat`; x.textAlign = 'center'; x.fillText('QUANDO A PROVA', w / 2, h * .82); x.fillText('É AMANHÃ', w / 2, h * .92); }
/** Agência postal (10 x 7 x 3.4): balcão no fundo (z = -2.6) com 3 guichês; fila com fitas no meio (pessoas de z = 2.4 até -1.6, x = 0). */
export function correio(c) {
  const g = new THREE.Group(); c.add(g); const W = 10, D = 7, H = 3.4;
  g.add(plano(W, D, toonTex(rep(pisoTex('ladrilho', '#C8B890', '#A89870'), 8, 6)), 0, 0, 0, -PI / 2)); const par = toonTex(rep(reboco('#D8C8A0'), 3, 1));
  g.add(plano(W, H, par, 0, H / 2, -D / 2)); g.add(plano(D, H, par, -W / 2, H / 2, 0, 0, PI / 2)); g.add(plano(D, H, par, W / 2, H / 2, 0, 0, -PI / 2)); g.add(plano(W, H, par, 0, H / 2, D / 2, 0, PI)); g.add(plano(W, D, toon('#E8DCC0'), 0, H, 0, PI / 2));
  g.add(plano(W, 1.1, toon('#7A6040'), 0, .55, -D / 2 + .01));
  g.add(rb(8, 1.1, .7, '#8A6A40', 0, .55, -2.6, { out: .01, r: .03 })); g.add(rb(8.1, .06, .8, '#5A4428', 0, 1.13, -2.6));
  for (let i = 0; i < 4; i++) g.add(bx(.08, 1.6, .08, '#5A4428', -3 + i * 2, 1.95, -2.4)); g.add(bx(8, .08, .08, '#5A4428', 0, 2.75, -2.4));
  g.add(plano(6, 1.5, new THREE.MeshToonMaterial({ color: '#E8F0F4', transparent: true, opacity: .25, depthWrite: false }), 0, 1.95, -2.4));
  const sg = placa(3.4, .6, (x, w, h) => { x.fillStyle = '#5A3A1A'; x.fillRect(0, 0, w, h); T(x, 'AGÊNCIA POSTAL', w / 2, h / 2 + 2, h * .5, '#F2D890', 900, 'Fraunces'); }); sg.position.set(0, 3.0, -D / 2 + .02); g.add(sg);
  for (let i = 0; i < 3; i++) { const n = placa(.5, .3, (x, w, h) => { x.fillStyle = '#2A2A2A'; x.fillRect(0, 0, w, h); T(x, `GUICHÊ ${i + 1}`, w / 2, h / 2 + 2, h * .34, '#F4E8C0', 800); }); n.position.set(-2 + i * 2, 2.55, -2.35); g.add(n); }
  // fila com postes e fita
  for (let z = 2.6; z > -1.8; z -= 1.4) for (const s of [-1, 1]) { g.add(cyl(.12, .14, .04, '#8A8A80', s * .55, .02, z, { seg: 12 })); g.add(cyl(.025, .025, .95, '#9A9A90', s * .55, .48, z, { seg: 8 })); }
  for (const s of [-1, 1]) g.add(bx(.03, .06, 4.2, '#8A2A2A', s * .55, .88, .4));
  for (const [x, y, z, ry, d] of [[-4.98, 1.8, -1, PI / 2, 'a'], [4.98, 1.8, .5, -PI / 2, 'b'], [-4.98, 1.7, 1.8, PI / 2, 'c']]) { const p = placa(1, 1.4, (x2, w, h) => { x2.fillStyle = d === 'a' ? '#C84A2A' : d === 'b' ? '#2A6AA8' : '#E8C040'; x2.fillRect(0, 0, w, h); T(x2, d === 'a' ? 'SELOS' : d === 'b' ? 'CARTAS' : 'TELEGRAMA', w / 2, h * .2, w * .12, '#FBF6EA'); x2.fillStyle = '#FBF6EA'; x2.fillRect(w * .2, h * .35, w * .6, h * .45); }, 256); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); }
  const rel = relogioParede(.25); rel.position.set(3, 2.6, -D / 2 + .03); g.add(rel);
  for (const x of [-2.5, 2.5]) { const v = M.ventiladorTeto(H); v.position.x = x; g.add(v); }
  luzToon(c, { r: 8, pos: [3, 6, 4], ki: 1.6, hemi: 1.1, sky: '#FFF0D8', ground: '#8A7458', key: '#FFE8C0', far: 30 }); c.add(new THREE.AmbientLight('#FFE8C8', .35));
  for (const x of [-2.5, 2.5]) { const l = new THREE.PointLight('#FFE0B0', 3, 9, 1.4); l.position.set(x, 3, 0); c.add(l); }
  const rach = X.rachadura(c, 50, 36, [0, 40, -90]); return { g, rach, upd: (t, e = {}) => rach.upd(t, { abre: e.abre ?? 1 }) };
}

// ================================================================== UNIVERSO 41 (beco noir, chuva, neon rosa)
/** Beco no eixo z (de -18 a 14), largura 4 (x de -2 a 2), paredes de tijolo azul, poças, neon rosa, escada de incêndio, chuva. */
export function beco41(c) {
  const g = new THREE.Group(); c.add(g); ceu(c, [[0, '#06081A'], [.45, '#141A3A'], [.55, '#2A2050'], [1, '#0A0A18']], 200); c.fog = new THREE.Fog('#141A38', 10, 60);
  g.add(plano(6, 40, new THREE.MeshToonMaterial({ color: '#1A2234' }), 0, 0, -2, -PI / 2));
  const tj = toonTex(rep(tijolo('#3A4A7A'), 6, 3)); for (const s of [-1, 1]) g.add(tm(new THREE.BoxGeometry(.4, 12, 34), tj, { pos: [s * 2.2, 6, -2] }));
  g.add(plano(6, 12, tj, 0, 6, -19));
  for (let i = 0; i < 9; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(.4 + (i % 3) * .25, 18), new THREE.MeshBasicMaterial({ color: i % 2 ? '#FF4AB8' : '#4A7AFF', transparent: true, opacity: .22, toneMapped: false, depthWrite: false })); p.rotation.x = -PI / 2; p.position.set(((i * 37) % 30) / 10 - 1.5, .006, 10 - i * 3.1); g.add(p); }
  const neons = []; for (const [txt, x, y, z, cor] of [['BAR', -1.98, 4.2, -4, '#FF3AB0'], ['HOTEL', 1.98, 6.2, -9, '#FF5AC8'], ['24H', -1.98, 3.2, -12, '#5AD8FF']]) {
    const p = placa(txt.length * .55, .7, (x2, w, h) => { x2.clearRect(0, 0, w, h); x2.shadowColor = cor; x2.shadowBlur = 18; T(x2, txt, w / 2, h / 2 + 2, h * .7, cor, 900, 'Fraunces'); }, 512, true); p.material.transparent = true; p.position.set(x + (x < 0 ? .03 : -.03), y, z); p.rotation.y = x < 0 ? PI / 2 : -PI / 2; g.add(p); neons.push(p);
    const l = new THREE.PointLight(cor, 6, 9, 1.4); l.position.set(x * .7, y, z); c.add(l); neons.push(l); }
  // escada de incêndio
  for (let a = 0; a < 3; a++) { const y = 3 + a * 3; g.add(bx(.9, .06, 3, '#20242E', 1.55, y, -6)); for (let z = -7.4; z <= -4.6; z += .35) g.add(cyl(.012, .012, .9, '#20242E', 1.12, y + .45, z, { seg: 4 })); g.add(bx(.03, .03, 3, '#20242E', 1.12, y + .9, -6)); }
  const lixo = rb(1.4, 1.1, .8, '#2A5A3A', -1.2, .55, 2, { out: .01 }); g.add(lixo); g.add(rb(1.5, .08, .9, '#1E4A2E', -1.2, 1.12, 2));
  for (let i = 0; i < 5; i++) g.add(rb(.4, .3, .4, '#3A3028', 1.5, .15 + (i % 2) * .3, 4 + i * .5, { out: .006 }));
  c.add(new THREE.HemisphereLight('#4A5AA8', '#10101A', .7)); c.add(new THREE.AmbientLight('#3A4A8A', .35));
  const lua = new THREE.DirectionalLight('#8AA8FF', 1.1); lua.position.set(-3, 14, 6); lua.castShadow = true; c.add(lua); const poste1 = new THREE.SpotLight('#9AC0FF', 30, 14, .6, .5, 1.2); poste1.position.set(0, 7, 4); poste1.target.position.set(0, 0, 2); c.add(poste1); c.add(poste1.target);
  const vap = []; for (let i = 0; i < 8; i++) { const s = sprite('#8A9AC8', 1.4, 0); s.position.set(-1 + (i % 3) * .8, .3, -3 - i); c.add(s); vap.push(s); }
  const ch = chuva(c, [-2, 2, 0, 12, -18, 14], { n: 700, cor: '#B8C8FF', op: .45, l: .5, inc: .08 });
  const rach = X.rachadura(c, 26, 20, [0, 26, -40], { ceus: ['#FF4AB8', '#5AD8FF', '#B85AFF', '#FFE07A'] });
  return { g, rach, upd: (t, e = {}) => { ch(t); rach.upd(t, { abre: e.abre ?? 1 }); vap.forEach((s, i) => { const u = (t * .2 + i * .13) % 1; s.position.y = .3 + u * 2.4; s.material.opacity = .14 * Math.sin(u * PI); }); neons.forEach((n, i) => { if (n.isPointLight) n.intensity = 6 * (Math.sin(t * 17 + i * 3) > -.92 ? 1 : .2); }); } };
}

// ================================================================== UNIVERSO 10 (estádio vazio, refletores, placar)
/** Estádio: campo 68 x 44 (x por z) centrado na origem; arquibancadas em volta; refletores nos 4 cantos; placar/telão em z = -40 (draw(x,w,h,t)). */
export function estadio(c, o = {}) {
  const g = new THREE.Group(); c.add(g); ceu(c, [[0, '#0A1430'], [.45, '#1A2A5A'], [.55, '#2A3A6A'], [1, '#101828']], 300);
  const gr = ctex(256, 256, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#2EA83A' : '#3CC048'; x.fillRect(i * w / 8, 0, w / 8, h); } }); gr.wrapS = gr.wrapT = THREE.RepeatWrapping; gr.repeat.set(2, 1);
  g.add(plano(68, 44, toonTex(gr), 0, 0, 0, -PI / 2)); g.add(plano(100, 80, toon('#2A7A30'), 0, -.01, 0, -PI / 2));
  const lin = basic('#F4F4F0'); const L = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lin); m.rotation.x = -PI / 2; m.position.set(x, .01, z); g.add(m); };
  L(68, .12, 0, -22); L(68, .12, 0, 22); L(.12, 44, -34, 0); L(.12, 44, 34, 0); L(.12, 44, 0, 0); const circ = new THREE.Mesh(new THREE.RingGeometry(9, 9.12, 48), lin); circ.rotation.x = -PI / 2; circ.position.y = .011; g.add(circ);
  for (const s of [-1, 1]) { L(.12, 20, s * 18, 0); L(16, .12, s * 26, -10); L(16, .12, s * 26, 10); const gol = new THREE.Group(); gol.position.set(s * 34, 0, 0); g.add(gol); for (const z of [-3.6, 3.6]) gol.add(cyl(.06, .06, 2.4, '#F4F4F0', 0, 1.2, z, { seg: 8 })); gol.add(cyl(.06, .06, 7.3, '#F4F4F0', 0, 2.4, 0, { rot: [PI / 2, 0, 0], seg: 8 })); }
  // arquibancadas: degraus coloridos em volta (vazias)
  const cores = ['#A82A26', '#8A8E96', '#2A4AA0']; for (let d = 0; d < 14; d++) { const y = d * .9 + .45, off = 6 + d * 1.4; const cor = cores[(d / 5 | 0) % 3];
    g.add(bx(68 + off * 2, .9, 1.4, cor, 0, y, -22 - off)); g.add(bx(68 + off * 2, .9, 1.4, cor, 0, y, 22 + off)); g.add(bx(1.4, .9, 44 + off * 2, cor, -34 - off, y, 0)); g.add(bx(1.4, .9, 44 + off * 2, cor, 34 + off, y, 0)); }
  // refletores
  const refl = []; for (const [x, z] of [[-52, -38], [52, -38], [-52, 38], [52, 38]]) { const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t); t.add(cyl(.5, .7, 34, '#8A9098', 0, 17, 0, { seg: 8 })); const pan = rb(8, 4, .6, '#3A3E46', 0, 35, 0); pan.lookAt(new THREE.Vector3(-x, -30, -z)); t.add(pan);
    for (let i = 0; i < 8; i++) { const s = sprite('#FFFFFF', 3, .8); s.position.set((i % 4 - 1.5) * 1.8, 35 + (i < 4 ? .9 : -.9), .5); t.add(s); refl.push(s); } const l = new THREE.SpotLight('#F4FAFF', 45, 140, .7, .4, 1.1); l.position.set(0, 35, 0); l.target.position.set(-x * .8, 0, -z * .8); t.add(l); t.add(l.target); refl.push(l); }
  c.add(new THREE.HemisphereLight('#F4FAFF', '#2A6A30', .8)); c.add(new THREE.AmbientLight('#FFFFFF', .15)); const sol = new THREE.DirectionalLight('#F4FAFF', 1.2); sol.position.set(20, 40, 25); sol.castShadow = true; Object.assign(sol.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 120 }); sol.shadow.mapSize.set(2048, 2048); c.add(sol);
  const tel = new THREE.Group(); tel.position.set(0, 16, -42); g.add(tel); tel.add(rb(26, 12, 1, '#1A1A20', 0, 0, -.6)); tel.add(cyl(.5, .5, 12, '#5A5E66', -9, -10, -.8, { seg: 8 })); tel.add(cyl(.5, .5, 12, '#5A5E66', 9, -10, -.8, { seg: 8 }));
  const placar = X.canvasVivo(25, 11, 1024, o.placar || ((x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); })); tel.add(placar);
  const rach = X.rachadura(c, 70, 50, [0, 70, -170], { ceus: ['#5AE05A', '#FFE07A', '#B85AFF', '#2AD8C8'] });
  return { g, placar, refl, rach, upd: (t, e = {}) => { placar.upd(t, ...(e.placar || [])); rach.upd(t, { abre: e.abre ?? 1 }); const on = e.luz ?? 1; refl.forEach((r) => { if (r.isSpotLight) r.intensity = 45 * on; else r.material.opacity = .8 * on; }); } };
}

// ================================================================== UNIVERSO 70 (rua vazia, cinza, balanço sozinho, TVs desligadas)
const cinza = (obj) => obj.traverse((m) => { if (!m.isMesh || !m.material) return; const ms = Array.isArray(m.material) ? m.material : [m.material]; ms.forEach((mt, i) => { if (!mt.color || mt.userData?.cor) return; const n = mt.clone(); const l = n.color.getHSL({}).l; if (n.map) n.color.set('#A8B0BA'); else n.color.setHSL(.6, .06, l * .95); n.userData.cor = 1; if (Array.isArray(m.material)) m.material[i] = n; else m.material = n; }); });
export function rua70(c) {
  const R = rua(c, { hora: 'dia', largura: 8, seed: 70, tipo: 'casas', passaros: false, fog: false }); c.children.filter((o) => o.isMesh && o.geometry?.type === 'SphereGeometry').forEach((s) => c.remove(s));
  ceu(c, [[0, '#4A5262'], [.45, '#7E8896'], [.55, '#A8B0BA'], [1, '#6A7280']], 215); c.fog = new THREE.Fog('#8A929E', 40, 170); cinza(R.g);
  // parquinho com balanço (calçada direita, z = 6)
  const par = new THREE.Group(); par.position.set(4.75, .16, 6); par.rotation.y = -PI / 2; par.scale.setScalar(.9); c.add(par); for (const s of [-1, 1]) { const a = cyl(.05, .05, 2.6, '#7A828E', s * 1.1, 1.2, .5, { seg: 6 }); a.rotation.x = -.35; par.add(a); const b = cyl(.05, .05, 2.6, '#7A828E', s * 1.1, 1.2, -.5, { seg: 6 }); b.rotation.x = .35; par.add(b); }
  par.add(cyl(.05, .05, 2.4, '#7A828E', 0, 2.4, 0, { rot: [0, 0, PI / 2], seg: 6 })); const bal = new THREE.Group(); bal.position.set(0, 2.4, 0); par.add(bal); for (const s of [-1, 1]) bal.add(cyl(.01, .01, 1.8, '#5A6270', s * .25, -.9, 0, { seg: 4 })); bal.add(bx(.6, .05, .25, '#6A7280', 0, -1.8, 0));
  // vitrine com TVs desligadas (calçada esquerda, z = -8)
  const vit = new THREE.Group(); vit.position.set(-5.3, .16, -8); vit.rotation.y = PI / 2; c.add(vit); vit.add(rb(4.2, 2.4, .6, '#5A606A', 0, 1.2, -.35)); for (let i = 0; i < 6; i++) { const tv = rb(.9, .65, .4, '#2A2E34', -1.4 + (i % 3) * 1.4, .7 + (i / 3 | 0) * .9, 0, { out: .006 }); vit.add(tv); vit.add(plano(.76, .52, toon('#121418'), -1.4 + (i % 3) * 1.4, .7 + (i / 3 | 0) * .9, .205)); }
  vit.add(plano(4.2, 2.2, new THREE.MeshToonMaterial({ color: '#C8D0D8', transparent: true, opacity: .16, depthWrite: false }), 0, 1.2, .3));
  // folhas paradas no ar
  const folhas = []; for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.12, .08), toon('#8A8E86', { side: THREE.DoubleSide })); f.position.set(-5 + ((i * 41) % 100) / 10, .6 + ((i * 17) % 30) / 10, -10 + ((i * 23) % 200) / 10); f.rotation.set(i, i * 2, i * 3); c.add(f); folhas.push(f); }
  const rach = X.rachadura(c, 110, 80, [0, 70, -150], { faiscas: 70, queda: 1.6, velFaisca: .22, tamFaisca: 1.5 });
  const S = { ...R, rach, bal, vit, folhas }; S.upd = (t, e = {}) => { rach.upd(t, { abre: e.abre ?? 1 }); bal.rotation.x = Math.sin(t * 1.6) * .45; }; return S;
}

// ================================================================== PALÁCIO (universo 1822)
const marmore = () => ctex(256, 256, (x, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#F2EEE6' : '#B8A8A0'; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = 'rgba(120,100,90,.25)'; x.lineWidth = 2; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo((i * 53) % w, 0); x.bezierCurveTo((i * 31) % w, h * .3, (i * 71) % w, h * .7, (i * 19) % w, h); x.stroke(); } });
/** Bandeira imperial genérica (verde, losango amarelo, coroa) que tremula. */
export function bandeira(w = 2.4, h = 1.6) { const g = new THREE.Group(); g.add(cyl(.04, .04, h + 2.4, '#C8A040', 0, (h + 2.4) / 2, 0, { seg: 8 })); g.add(sph(.08, '#F2C040', 0, h + 2.45, 0, { seg: 10 }));
  const t = ctex(512, 340, (x, W, H) => { x.fillStyle = '#1E8A3A'; x.fillRect(0, 0, W, H); x.fillStyle = '#F2C230'; x.beginPath(); x.moveTo(W * .5, H * .08); x.lineTo(W * .92, H * .5); x.lineTo(W * .5, H * .92); x.lineTo(W * .08, H * .5); x.closePath(); x.fill();
    x.fillStyle = '#1E8A3A'; x.beginPath(); x.arc(W * .5, H * .54, H * .18, 0, 7); x.fill(); x.fillStyle = '#F2C230'; x.beginPath(); x.moveTo(W * .42, H * .38); x.lineTo(W * .44, H * .26); x.lineTo(W * .47, H * .33); x.lineTo(W * .5, H * .22); x.lineTo(W * .53, H * .33); x.lineTo(W * .56, H * .26); x.lineTo(W * .58, H * .38); x.closePath(); x.fill(); });
  const geo = new THREE.PlaneGeometry(w, h, 16, 6); const m = new THREE.Mesh(geo, toonTex(t, { side: THREE.DoubleSide })); m.position.set(w / 2, h / 2 + 2.3, 0); g.add(m); const base = geo.attributes.position.array.slice();
  g.tremula = (tt) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3] + w / 2; p.setZ(i, Math.sin(x * 2.6 - tt * 5) * .12 * (x / w)); } p.needsUpdate = true; geo.computeVertexNormals(); }; return g; }
/** Vitral alto (canvas brilhante). */
const vitral = (seed) => ctex(128, 384, (x, w, h) => { x.fillStyle = '#1A1020'; x.fillRect(0, 0, w, h); const R = rng(seed); const cs = ['#E8302A', '#2A6AE8', '#F2C040', '#3AB04A', '#B83AE8'];
  for (let i = 0; i < 40; i++) { x.fillStyle = cs[(R() * 5) | 0]; x.fillRect(8 + (i % 4) * 28, 30 + (i / 4 | 0) * 34, 24, 30); } x.fillStyle = '#1A1020'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, 30); x.quadraticCurveTo(w / 2, -20, 0, 30); x.fill(); });
/**
 * Salão do palácio: 14 de largura (x), 34 de comprimento (z de +16 até -18), 9 de altura. Porta em z = +16; trono no estrado em (0, .6, -14).
 * Tapete vermelho de z = 15 até -12.5. Colunas em x = ±4.8. Lustre no centro (0, 6.6, 0). Quadro da princesa atrás do trono (0, 4.6, -17.9).
 * o.noite: corredor escuro (flashback 1974). S.upd(t).
 */
export function palacio(c, o = {}) {
  const g = new THREE.Group(); c.add(g); const W = 14, Z0 = 16, Z1 = -18, H = 9, LEN = Z0 - Z1, ZM = (Z0 + Z1) / 2; const noite = !!o.noite;
  g.add(plano(W, LEN, toonTex(rep(marmore(), W / 2, LEN / 2)), 0, 0, ZM, -PI / 2));
  const par = toonTex(rep(reboco(noite ? '#3A2A3A' : '#8A1E2A'), 3, 2)); for (const s of [-1, 1]) g.add(plano(LEN, H, par, s * W / 2, H / 2, ZM, 0, -s * PI / 2)); g.add(plano(W, H, par, 0, H / 2, Z1)); g.add(plano(W, H, par, 0, H / 2, Z0, 0, PI));
  g.add(plano(W, LEN, toon(noite ? '#2A1E22' : '#E8D8B8'), 0, H, ZM, PI / 2)); for (const s of [-1, 1]) g.add(bx(.3, .5, LEN, '#C8A040', s * (W / 2 - .15), H - .25, ZM)); for (const s of [-1, 1]) g.add(bx(.2, .3, LEN, '#C8A040', s * (W / 2 - .1), .15, ZM));
  // tapete
  g.add(plano(3.2, 27.5, toon('#B0142A'), 0, .012, 1.25, -PI / 2)); for (const s of [-1, 1]) g.add(plano(.18, 27.5, toon('#F2C040'), s * 1.5, .014, 1.25, -PI / 2));
  // colunas
  const col = []; for (let z = 13; z > -14; z -= 4.2) for (const s of [-1, 1]) { const cg = new THREE.Group(); cg.position.set(s * 4.8, 0, z); g.add(cg); cg.add(cyl(.45, .5, H - 1.2, '#F2ECE2', 0, (H - 1.2) / 2 + .4, 0, { seg: 16, out: .012 })); cg.add(bx(1.2, .4, 1.2, '#E0D6C8', 0, .2, 0)); cg.add(bx(1.2, .8, 1.2, '#C8A040', 0, H - .6, 0)); col.push(cg); }
  // vitrais
  for (let z = 11; z > -14; z -= 4.2) for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 4.2), new THREE.MeshBasicMaterial({ map: vitral((z * 7 + s * 3) | 0), toneMapped: false, color: noite ? '#5A6A9A' : '#FFFFFF' })); v.position.set(s * (W / 2 - .02), 5.4, z); v.rotation.y = -s * PI / 2; g.add(v); }
  // estrado + trono
  g.add(bx(6, .3, 4, '#B0142A', 0, .15, -15.5)); g.add(bx(6.6, .3, 4.6, '#E0D6C8', 0, .15 - .3 + .15, -15.5)); g.add(bx(5, .3, 3.2, '#C8A040', 0, .45, -15.7));
  const tr = new THREE.Group(); tr.position.set(0, .6, -16); g.add(tr); const ou = ouroM(); const enc = rb(1.4, 2.6, .3, ou, 0, 1.6, -.45, { out: .012, r: .1 }); tr.add(enc); tr.add(rb(1.3, .25, 1.0, ou, 0, .55, 0, { out: .01 })); tr.add(rb(1.1, .2, .9, '#B0142A', 0, .72, .02, { r: .08 })); tr.add(rb(1.0, 2.0, .1, '#B0142A', 0, 1.7, -.28, { r: .05 }));
  for (const s of [-1, 1]) { tr.add(rb(.2, .55, 1.0, ou, s * .65, .9, 0, { out: .008 })); tr.add(sph(.12, ou, s * .65, 1.22, .45, { seg: 10 })); tr.add(cyl(.05, .05, .5, ou, s * .6, .25, .4, { seg: 8 })); tr.add(cyl(.05, .05, .5, ou, s * .6, .25, -.4, { seg: 8 })); } const coroaT = sph(.16, ou, 0, 3.05, -.45, { seg: 12 }); tr.add(coroaT);
  const qd = X.quadroPrincesa(2.6, 3.4); qd.position.set(0, 5.0, Z1 + .1); g.add(qd);
  // lustre gigante
  const lus = new THREE.Group(); lus.position.set(0, 6.4, 0); g.add(lus); lus.add(cyl(.02, .02, 2.6, '#C8A040', 0, 1.3, 0, { seg: 6 })); for (let r = 0; r < 3; r++) { const tor = new THREE.Mesh(new THREE.TorusGeometry(1.4 - r * .4, .05, 8, 32), ou); tor.rotation.x = PI / 2; tor.position.y = -r * .35; lus.add(tor);
    for (let i = 0; i < 14 - r * 3; i++) { const a = i / (14 - r * 3) * PI * 2; const cr = new THREE.Mesh(new THREE.OctahedronGeometry(.08), new THREE.MeshToonMaterial({ color: '#E8F4FF', emissive: '#C8E4FF', emissiveIntensity: .6, transparent: true, opacity: .9 })); cr.position.set(Math.cos(a) * (1.4 - r * .4), -r * .35 - .2, Math.sin(a) * (1.4 - r * .4)); cr.scale.y = 2; lus.add(cr); } }
  const brilhos = []; for (let i = 0; i < 10; i++) { const s = sprite(i % 2 ? '#FFF4D8' : '#E8F4FF', .9, .8); const a = i / 10 * PI * 2; s.position.set(Math.cos(a) * 1.2, -.3, Math.sin(a) * 1.2); lus.add(s); brilhos.push(s); }
  const lusL = new THREE.PointLight('#FFE4B0', noite ? 0 : 9, 22, 1.4); lusL.position.set(0, 6, 0); c.add(lusL);
  for (const z of [8, -8]) { const l = new THREE.PointLight('#FFD8A0', noite ? 1 : 4, 16, 1.4); l.position.set(0, 6.5, z); c.add(l); }
  const ban = []; for (const s of [-1, 1]) { const b = bandeira(1.5, 1.0); b.position.set(s * 4.1, 0, -13.2); b.rotation.y = s < 0 ? 0 : PI; g.add(b); ban.push(b); }
  const L = luzToon(c, { r: 20, pos: [5, 12, 6], ki: noite ? .5 : 1.1, hemi: noite ? .35 : .75, sky: noite ? '#5A6AA8' : '#FFF0D8', ground: '#6A2A2A', key: noite ? '#8AA0FF' : '#FFE8C0', far: 60, target: [0, 0, -2] }); c.add(new THREE.AmbientLight(noite ? '#4A5A9A' : '#FFE0C0', noite ? .2 : .3));
  const S = { g, trono: tr, quadro: qd, lustre: lus, col, ban, luz: L, Z0, Z1 };
  S.upd = (t) => { lus.rotation.y = t * .12; brilhos.forEach((s, i) => { s.material.opacity = .45 + .4 * Math.sin(t * 3 + i * 1.7); }); ban.forEach((b) => b.tremula(t)); }; return S;
}

// ================================================================== SAL / NUVENS / MAR / NEVE
/** Deserto de sal: chão branco com hexágonos rachados, céu azul-cobalto, sol forte. */
export function sal(c) { const g = new THREE.Group(); c.add(g); ceu(c, [[0, '#0A2A8A'], [.4, '#1E4AC8'], [.5, '#8AB0F0'], [.53, '#F4F8FF'], [1, '#E8F0FF']], 300);
  const hx = ctex(512, 512, (x, w, h) => { x.fillStyle = '#E4E9EF'; x.fillRect(0, 0, w, h); x.strokeStyle = '#A8B6C6'; x.lineWidth = 5; const r = 48; for (let j = -1; j < 7; j++) for (let i = -1; i < 7; i++) { const cx = i * r * 1.5, cy = j * r * 1.73 + (i % 2 ? r * .86 : 0); x.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.stroke(); } }); hx.wrapS = hx.wrapT = THREE.RepeatWrapping; hx.repeat.set(40, 40);
  g.add(plano(400, 400, toonTex(hx), 0, 0, 0, -PI / 2)); for (let i = 0; i < 20; i++) { const m = sph(1, '#F4F6F8', -60 + (i * 37) % 120, -.3, -20 - (i * 23) % 80, { seg: 12 }); m.scale.set(2 + i % 3, .7, 2); g.add(m); }
  luzToon(c, { r: 14, pos: [6, 18, 8], ki: 1.6, hemi: 1.0, sky: '#DCE8FF', ground: '#B8C8DC', key: '#FFFFFF', far: 50 }); const sol = sprite('#FFFFFF', 30, 1); sol.position.set(40, 60, -150); c.add(sol); return { g, upd: () => {} }; }
/** Nuvens de algodão-doce rosa e laranja (sem chão). Personagens caindo: as nuvens sobem (n.subir(t)). */
export function nuvens(c) { const g = new THREE.Group(); c.add(g); ceu(c, [[0, '#FF8A5A'], [.4, '#FFB0A0'], [.55, '#FFD0C8'], [1, '#F08AB0']], 300); const R = rng(9); const nv = [];
  for (let i = 0; i < 40; i++) { const n = new THREE.Group(); const cor = ['#FFE4EE', '#FFD0B8', '#FFC8DC', '#FFF0E8'][i % 4]; for (let k = 0; k < 6; k++) n.add(sph(1 + R() * 1.4, cor, (R() - .5) * 4, (R() - .5) * 1.2, (R() - .5) * 3, { seg: 14 })); n.position.set((R() - .5) * 50, -30 + R() * 60, -8 - R() * 40); n.userData.y0 = n.position.y; g.add(n); nv.push(n); }
  c.add(new THREE.HemisphereLight('#FFE8F0', '#FF9A7A', 1.6)); const d = new THREE.DirectionalLight('#FFF0E0', 1.4); d.position.set(4, 10, 6); c.add(d); c.add(new THREE.AmbientLight('#FFD8D8', .3));
  return { g, upd: (t, e = {}) => { const v = e.vel ?? 8; nv.forEach((n) => { n.position.y = ((n.userData.y0 + t * v + 30) % 60 + 60) % 60 - 30; }); } }; }
/** Mar turquesa com ondas (vértices) e espuma. */
export function mar(c) { const g = new THREE.Group(); c.add(g); ceu(c, [[0, '#2A8AE8'], [.45, '#8AD0F8'], [.52, '#E8FAFF'], [1, '#2AB8C8']], 300);
  const geo = new THREE.PlaneGeometry(160, 160, 80, 80); geo.rotateX(-PI / 2); const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color: '#1EC8C0', emissive: '#0A6A7A', emissiveIntensity: .25 })); g.add(m); const base = geo.attributes.position.array.slice();
  const esp = []; for (let i = 0; i < 40; i++) { const s = sprite('#FFFFFF', .25 + (i % 3) * .12, .5); s.position.set(-12 + (i * 37) % 24, .2, -14 + (i * 23) % 24); g.add(s); esp.push(s); }
  luzToon(c, { r: 12, pos: [8, 14, 6], ki: 2.0, hemi: 1.3, sky: '#E0F8FF', ground: '#1A8A8A', key: '#FFF8E8', far: 50 }); const sol = sprite('#FFFFFF', 22, .9); sol.position.set(-30, 40, -140); c.add(sol);
  const onda = (x, z, t) => Math.sin(x * .35 + t * 1.6) * .35 + Math.sin(z * .5 - t * 1.2) * .25 + Math.sin((x + z) * .9 + t * 2.4) * .08;
  return { g, onda, upd: (t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, onda(base[i * 3], base[i * 3 + 2], t)); p.needsUpdate = true; geo.computeVertexNormals(); esp.forEach((s, i) => { s.position.y = onda(s.position.x, s.position.z, t) + .1; s.material.opacity = .5 + .3 * Math.sin(t * 2 + i); }); } }; }
/** Montanha de neve: encosta inclinada (desce pra +z), pinheiros, flocos caindo. o.inc graus. */
export function neve(c, o = {}) { const g = new THREE.Group(); c.add(g); ceu(c, [[0, '#6AA8E8'], [.45, '#BFE0FF'], [.55, '#F0F8FF'], [1, '#DDEEFF']], 300); const inc = (o.inc ?? 16) * PI / 180; g.rotation.x = inc;
  const nv = ctex(256, 256, (x, w, h) => { x.fillStyle = '#E6EEF8'; x.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { x.fillStyle = i % 2 ? 'rgba(150,190,240,.45)' : 'rgba(255,255,255,.8)'; x.fillRect((i * 37) % w, (i * 91) % h, 3, 2); } }); nv.wrapS = nv.wrapT = THREE.RepeatWrapping; nv.repeat.set(30, 30);
  g.add(plano(200, 200, toonTex(nv), 0, 0, 0, -PI / 2)); const R = rng(4);
  for (let i = 0; i < 40; i++) { const p = new THREE.Group(); const h = 3 + R() * 4; p.add(cyl(.15, .2, h * .3, '#5A3A2A', 0, h * .15, 0, { seg: 6 })); for (let k = 0; k < 3; k++) { p.add(tm(new THREE.ConeGeometry(h * .32 - k * h * .07, h * .45, 8), '#2E5A4A', { pos: [0, h * .35 + k * h * .22, 0], out: .01 })); p.add(tm(new THREE.ConeGeometry(h * .3 - k * h * .07, h * .12, 8), '#F4F8FF', { pos: [0, h * .55 + k * h * .22, 0] })); }
    const x = (R() > .5 ? 1 : -1) * (6 + R() * 30); p.position.set(x, 0, -60 + R() * 120); g.add(p); }
  luzToon(c, { r: 16, pos: [6, 16, 10], ki: 1.3, hemi: .9, sky: '#DCEBFF', ground: '#8AA8D0', key: '#FFFFFF', far: 60 });
  const fl = []; for (let i = 0; i < 160; i++) { const s = sprite('#FFFFFF', .08 + (i % 3) * .04, .9); s.position.set(-10 + (i * 37) % 200 / 10, (i * 53) % 120 / 10, -8 + (i * 29) % 160 / 10); c.add(s); fl.push(s); }
  const S = { g, inc, upd: (t) => { fl.forEach((s, i) => { s.position.y = 12 - ((t * (.8 + (i % 4) * .2) + i * .37) % 12); s.position.x += Math.sin(t + i) * .002; }); } };
  /** Altura do chão inclinado em z (local do grupo, x qualquer). */
  S.y = (z) => -Math.sin(inc) * z; S.ponto = (x, z) => [x, -Math.tan(inc) * z * 0 - Math.sin(inc) * z, Math.cos(inc) * z]; return S; }

// ================================================================== palco preto para os gráficos das regras e o caleidoscópio
export function palco(c, cor = '#0A0612') { c.add(new THREE.HemisphereLight('#FFFFFF', '#3A2A4A', 1.4)); const d = new THREE.DirectionalLight('#FFF0E0', 1.2); d.position.set(3, 6, 5); c.add(d); c.background = new THREE.Color(cor); return {}; }
