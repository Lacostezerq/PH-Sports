// BLOCO 5 e 6 — o medo de ser perigoso, dias 10 a 13 (telas divididas), "Mãe...", megafauna, dias 18 a 25 e o dia 26 (falas 13 a 17).
import { T, THREE, cena, ator, rosto, soma, vivo, vivoS, clamp, lerp, easeIO, easeOut, smooth, cabeca, G, camK, cam2,
  MATA, GELO, PRE, CRET, LEMBRA, CASA, E1514, fixo, traj, chacoalha, sprite, deitado, divisao } from './vt_comum.js';
import { andar, ofego, correr } from './mov.js';
import { era, rocha, riacho } from './vt_eras.js';
import { titanossauro, preguica, smilodon, aveTerror, macaco, arara } from './vt_bichos.js';
import { casaVT, bolo16 } from './vt_casa.js';
import { plaquinhaTitan } from './vt_pedra.js';
import { tunel } from './vt_a.js';
import { toon, cyl, sph, rb, bx, ctex } from './motor/toon.js';
import { GUI_SUJO, GUI_ARRANHADO, GUI_MAGRO, MAE_2025, SAPIENS } from './vt_elenco.js';
import { alcanca } from './ik.js';
import { arvore } from '../../../mundo/cidade/natureza.js';

const PI = Math.PI;
let SD = 3; const rr = () => { SD = (SD * 16807) % 2147483647; return SD / 2147483647; };
const plano = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; return m; };
const noChao = (t, o = {}) => soma({ bob: -.48, lean: -8, hipL: [80, 14], hipR: [80, 12], knL: 34, knR: 26, shL: [8, 16], elL: 40, shR: [8, 16], elR: 40 }, vivoS(t, 3, .3), o);
const agachado = (t, o = {}) => soma({ bob: -.42, lean: 26, hipL: [100, 10], hipR: [96, 12], knL: 128, knR: 124, shL: [40, 12], elL: 60, shR: [46, 10], elR: 70, headX: -18 }, vivoS(t, 4, .3), o);
const sentado = (t, o = {}) => soma({ hipL: [88, 6], hipR: [88, 6], knL: 88, knR: 88, lean: 4, shL: [18, 10], elL: 40, shR: [18, 10], elR: 40 }, vivoS(t, 1, .4), o);
/** Sentado numa superfície de altura h (raiz = h - .28·escala). */
const senta = (g, x, z, h, ry) => { g.root.rotation.set(0, 0, 0); g.place(x, z, h - .28 * (g.root.scale.x || .93), ry); };
/** Luz simples pra cena da metade direita. */
function luzSimples(c, sky = '#DCEBFF', gr = '#6A5A4A', key = '#FFF2DC', ki = 1.8, pos = [6, 10, 8]) { c.add(new THREE.HemisphereLight(sky, gr, 1.2)); const l = new THREE.DirectionalLight(key, ki); l.position.set(...pos); c.add(l); c.add(new THREE.AmbientLight('#FFFFFF', .15)); }
function ceuGrad(c, cima, baixo) { c.background = new THREE.Color(baixo); const s = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color(cima) }, b: { value: new THREE.Color(baixo) } },
  vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform vec3 a; uniform vec3 b; varying vec3 p; void main(){ float h = clamp(normalize(p).y*2.2,0.,1.); gl_FragColor = vec4(mix(b,a,h),1.); }' })); c.add(s); }

// ---------------------------------------------------------------- peças do resto do mundo (metade direita das telas divididas)
/** Barco viking: casco comprido, vela listrada, escudos redondos, proa de dragão. Frente para +x. */
function barcoViking() { const g = new THREE.Group(); const casco = sph(1, '#5A3A22', 0, 0, 0, { seg: 20, out: .02 }); casco.scale.set(5, 1.1, 1.3); g.add(casco); const tampa = bx(9.4, .08, 2.3, '#7A5232', 0, .02, 0); g.add(tampa); casco.position.y = 0;
  const corta = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), new THREE.MeshBasicMaterial({ color: '#000', colorWrite: false })); // (o mar cobre a parte de baixo)
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const e = cyl(.34, .34, .06, ['#C8302A', '#E8D8A0', '#2A4A8A'][i % 3], -3 + i * 1, .35, s * 1.25, { seg: 16, out: .01 }); e.rotation.x = PI / 2; g.add(e); }
  const proa = new THREE.Group(); proa.position.set(4.6, .4, 0); g.add(proa); const pe = cyl(.16, .22, 2.4, '#5A3A22', .4, 1.0, 0, { seg: 8 }); pe.rotation.z = -.35; proa.add(pe); proa.add(sph(.32, '#5A3A22', .85, 2.2, 0, { seg: 10 })); proa.add(rb(.5, .18, .2, '#5A3A22', 1.15, 2.15, 0, { r: .05 }));
  const popa = cyl(.16, .22, 2.0, '#5A3A22', -4.9, 1.1, 0, { seg: 8 }); popa.rotation.z = .4; g.add(popa);
  g.add(cyl(.12, .14, 6, '#6A4A2E', 0, 3, 0, { seg: 8 })); const vt = ctex(256, 256, (x, W, H) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#B8282A' : '#EDE2C8'; x.fillRect(i * W / 8, 0, W / 8, H); } });
  const vela = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.2, 8, 4), new THREE.MeshToonMaterial({ map: vt, side: THREE.DoubleSide })); vela.position.set(0, 3.6, 0); vela.rotation.y = PI / 2; g.add(vela);
  const pos = vela.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setZ(i, (1 - (x / 2.2) ** 2) * .6); } pos.needsUpdate = true; vela.geometry.computeVertexNormals(); g.add(bx(4.6, .1, .1, '#6A4A2E', 0, 5.2, 0)).rotation.y = PI / 2;
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; }
function costaGelada(c) { ceuGrad(c, '#8EA4BC', '#D8E0E8'); luzSimples(c, '#E8F0FF', '#5A6A7A', '#F4F8FF', 1.4, [-6, 8, 6]); c.fog = new THREE.Fog('#D8E0E8', 30, 160);
  const mar = plano(600, 600, new THREE.MeshToonMaterial({ color: '#2E4A5E' }), 0, 0, 0, -PI / 2); c.add(mar);
  for (let i = 0; i < 26; i++) { const r = rocha(2 + rr() * 5, i % 3 ? '#5A6068' : '#6A7078'); r.position.set(-40 + rr() * 90, 0, -40 - rr() * 30); c.add(r); const n = sph(1, '#F4F6FA', r.position.x, r.scale.y * .6, r.position.z, { seg: 8 }); n.scale.set(r.scale.x * .8, r.scale.y * .35, r.scale.z * .8); c.add(n); }
  const terra = plano(300, 40, new THREE.MeshToonMaterial({ color: '#E8ECF0' }), 0, .3, -62, -PI / 2); c.add(terra); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(18 + rr() * 14, 26 + rr() * 20, 6), toon('#F2F4F8')); m.position.set(-120 + i * 28, 10, -100 - rr() * 40); c.add(m); }
  const S = []; for (let i = 0; i < 80; i++) { const s = sprite('#FFFFFF', .12, .8); s.position.set(-20 + rr() * 40, rr() * 14, -10 + rr() * 20); s.userData.b = s.position.clone(); c.add(s); S.push(s); }
  return (t) => S.forEach((s, i) => { s.position.y = ((s.userData.b.y - t * 1.2) % 14 + 14) % 14; s.position.x = s.userData.b.x + Math.sin(t + i) * .5; }); }
/** Fórum romano: colunas, frontão, estátua de mármore do imperador (braço levantado). */
function forum(c) { ceuGrad(c, '#5A8ACB', '#D8E8F4'); luzSimples(c, '#E8F2FF', '#B8A888', '#FFF2D8', 2.0, [8, 12, 10]); const g = new THREE.Group(); c.add(g);
  g.add(plano(200, 200, new THREE.MeshToonMaterial({ color: '#D8CCB0' }), 0, 0, 0, -PI / 2)); const lajes = ctex(256, 256, (x, W, H) => { x.fillStyle = '#E2D6BC'; x.fillRect(0, 0, W, H); x.strokeStyle = '#B8A888'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, H); x.moveTo(0, i * 64); x.lineTo(W, i * 64); x.stroke(); } });
  lajes.wrapS = lajes.wrapT = THREE.RepeatWrapping; lajes.repeat.set(10, 10); g.add(plano(40, 40, new THREE.MeshToonMaterial({ map: lajes }), 0, .01, 0, -PI / 2));
  // templo
  const tp = new THREE.Group(); tp.position.set(0, 0, -14); g.add(tp); tp.add(bx(16, 1.2, 8, '#E8E2D4', 0, .6, 0, { out: .01 })); for (let i = 0; i < 4; i++) tp.add(bx(16 - i * .6, .3, 8 - i * .4, '#EAE4D8', 0, -.0 + i * .3 - .9 + 1.2, 4.2 + i * .1));
  for (let i = 0; i < 8; i++) { const col = cyl(.42, .48, 7, '#F2EEE4', -7 + i * 2, 4.7, 3.2, { seg: 14, out: .01 }); tp.add(col); tp.add(bx(1.1, .3, 1.1, '#E8E2D4', -7 + i * 2, 8.3, 3.2)); }
  tp.add(bx(16.4, 1.0, 1.4, '#ECE6DA', 0, 8.9, 3.2, { out: .01 })); const fr = new THREE.Mesh(new THREE.ConeGeometry(8.6, 2.6, 3, 1), toon('#EEE8DC')); fr.rotation.set(PI / 2, 0, 0); fr.scale.set(1, 1, .25); fr.position.set(0, 10.4, 3.2); fr.rotation.z = 0; tp.add(fr); tp.add(bx(15, 8, 1, '#D8D0C0', 0, 5, -1.5));
  // estátua no pedestal
  const ped = bx(1.6, 1.8, 1.6, '#E0D8C8', 2, .9, -2, { out: .01 }); g.add(ped); const M = '#EDEAE2'; const est = ator(c, { pele: M, cabelo: 'curto', corCabelo: M, nariz: true, camisa: M, manga: 'curta', calca: M, saia: M, meia: M, tenis: M, sola: M, escala: 1.25, estampa: (x, w, h) => { x.strokeStyle = 'rgba(140,130,110,.5)'; x.lineWidth = 8; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(i * 60, 0); x.quadraticCurveTo(i * 60 + 40, h / 2, i * 60 + 10, h); x.stroke(); } } }, 2, -2, .35);
  // coroa de louros
  const coroa = new THREE.Group(); for (let i = 0; i < 12; i++) { const f = sph(.04, '#C8C0A8', Math.cos(i / 12 * PI * 2 - PI / 2) * .2, 0, Math.sin(i / 12 * PI * 2 - PI / 2) * .2, { seg: 6 }); f.scale.set(1, .5, 1.6); coroa.add(f); } coroa.position.y = .3; est.headG.add(coroa);
  const ppl = [0, 1, 2].map((i) => { const p = ator(c, { pele: ['#C89070', '#B87A5A', '#D8A080'][i], cabelo: 'curto', corCabelo: '#2A1A10', nariz: true, camisa: ['#F2EEE4', '#C8302A', '#E8DCC0'][i], manga: 'curta', calca: ['#F2EEE4', '#C8302A', '#E8DCC0'][i], saia: ['#F2EEE4', '#C8302A', '#E8DCC0'][i], meia: '#8A5A3A', tenis: '#6A4A2E', sola: '#4A3020', escala: .95 }, -3 + i * 2.6, 3 + i * .7, -2.4 + i); return p; });
  return (t) => { est.place(2, -2, 1.8, .35); est.pose({ shR: [150, 20], elR: 10, shL: [30, 10], elL: 60 }); rosto(est, null, 0, 'determinado', { look: [0, .2], blink: 0 }); ppl.forEach((p, i) => { p.pose(andar(t + i, { f: 1.2, amp: .5 })); p.place(-3 + i * 2.6 + t * .5 * (i % 2 ? 1 : -1), 3 + i * .7, 0, i % 2 ? PI / 2 : -PI / 2); rosto(p, null, t, 'neutro'); }); }; }
/** Pirâmides de Gizé no deserto. */
function gize(c) { ceuGrad(c, '#4A8AD0', '#F4E2C0'); luzSimples(c, '#FFF2DC', '#C8A060', '#FFF0D0', 2.2, [-10, 14, 8]); c.fog = new THREE.Fog('#F4E2C0', 60, 400);
  c.add(plano(800, 800, new THREE.MeshToonMaterial({ color: '#E2C08A' }), 0, 0, 0, -PI / 2)); for (let i = 0; i < 14; i++) { const d = sph(1, '#DCB880', -120 + i * 18 + rr() * 10, 0, -30 - rr() * 60, { seg: 12 }); d.scale.set(14 + rr() * 10, 2 + rr() * 2, 8); c.add(d); }
  const pir = (s, x, z, cor) => { const p = new THREE.Mesh(new THREE.ConeGeometry(s * .72, s, 4), toon(cor, { out: .01 })); p.rotation.y = PI / 4; p.position.set(x, s / 2, z); p.castShadow = true; c.add(p); return p; };
  pir(46, -10, -110, '#E6C890'); pir(43, 40, -150, '#DCBE86'); pir(20, 75, -120, '#D8B880'); const tex = new THREE.Mesh(new THREE.ConeGeometry(46 * .72 * .2, 46 * .2, 4), toon('#F4EEE0')); tex.rotation.y = PI / 4; tex.position.set(-10, 46 * .9, -110); c.add(tex);
  const C = []; for (let i = 0; i < 4; i++) { const ca = new THREE.Group(); const b = sph(1, '#C8A070', 0, 1.9, 0, { seg: 12 }); b.scale.set(1.1, .7, .55); ca.add(b); ca.add(sph(.45, '#C8A070', 0, 2.7, 0, { seg: 10 })); const pc = cyl(.18, .24, 1.3, '#C8A070', .9, 2.4, 0, { seg: 8 }); pc.rotation.z = -.7; ca.add(pc); ca.add(sph(.28, '#C8A070', 1.45, 2.9, 0, { seg: 8 }));
    for (const [px, pz] of [[.6, .3], [.6, -.3], [-.6, .3], [-.6, -.3]]) ca.add(cyl(.09, .1, 1.5, '#B89060', px, .75, pz, { seg: 6 })); ca.position.set(-6 + i * 3.4, 0, -14); c.add(ca); C.push(ca); }
  return (t) => C.forEach((ca, i) => { ca.position.x = -6 + i * 3.4 + t * .9; }); }
/** Savana africana com um grupo de humanos (Homo sapiens). */
function savanaAfrica(c) { const E = era(c, 'savana', { livre: [[0, 0, 10]] }); const A = [0, 1, 2, 3, 4].map((i) => ator(c, SAPIENS(i), -3 + i * 1.5, -1 + (i % 2) * 1.2, .4 - i * .2));
  const F = []; for (let i = 0; i < 3; i++) { const l = cyl(.04, .05, 1.4, '#7A5232', 0, 0, 0, { seg: 6 }); c.add(l); F.push(l); }
  return (t) => { E.anima(t); A.forEach((a, i) => { if (i === 2) a.pose(soma(G.ajoelhado, { shR: [60, 10], elR: 40 + Math.abs(Math.sin(t * 4)) * 30 })); else a.pose(i % 2 ? andar(t + i, { f: 1.2, amp: .5 }) : vivo(t, i)); rosto(a, null, t, i === 1 ? 'feliz' : 'neutro'); if (i % 2) a.place(-3 + i * 1.5 + t * .4, -1 + (i % 2) * 1.2, 0, PI / 2 - .2); });
    [0, 1, 3].forEach((i, j) => { if (j > 2) return; const h = new THREE.Vector3(); A[[0, 3, 4][j]].hands.R.getWorldPosition(h); F[j].position.copy(h); F[j].position.y += .5; }); }; }
/** Antártida: terra verde sendo coberta de gelo (o gelo avança com k). */
function antartida(c) { ceuGrad(c, '#7A9CC8', '#E8F0F8'); luzSimples(c, '#E8F2FF', '#6A7A6A', '#FFF4E6', 1.6, [-8, 6, 10]); c.fog = new THREE.Fog('#E8F0F8', 140, 420);
  c.add(plano(800, 800, new THREE.MeshToonMaterial({ color: '#2A4A60' }), 0, -.4, 0, -PI / 2)); c.add(plano(200, 200, new THREE.MeshToonMaterial({ color: '#4A7A3E' }), 0, 0, -100, -PI / 2));
  for (let i = 0; i < 40; i++) { const a = arvore('pinheiro', 1 + rr() * .6, i); a.position.set(-60 + rr() * 120, 0, -20 - rr() * 80); c.add(a); }
  const gelo = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshToonMaterial({ color: '#F4F8FC' })); gelo.rotation.x = -PI / 2; gelo.position.set(-20, .25, -140); c.add(gelo);
  const M = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(16 + rr() * 10, 14 + rr() * 10, 6), toon('#F2F6FA')); m.position.set(-80 + i * 30, 0, -170 - rr() * 30); c.add(m); M.push(m); }
  const pl = []; for (let i = 0; i < 18; i++) { const p = bx(1.5 + rr() * 3, .3, 1 + rr() * 2, '#F4F8FC', -30 + rr() * 60, -.25, 8 + rr() * 20); c.add(p); pl.push(p); }
  return (u) => { const r = 40 + u * 22; gelo.scale.setScalar(r); M.forEach((m, i) => { m.position.y = -5 + Math.min(8, u * 2.4); }); }; }

/** Árvore de subir: tronco grosso + galho firme a 3,2 m (o Gui senta nele). */
function arvoreSubir(c, x = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); c.add(g); const casca = ctex(128, 256, (q, W, H) => { q.fillStyle = '#6A4A30'; q.fillRect(0, 0, W, H); q.strokeStyle = '#4A3220'; q.lineWidth = 4; for (let i = 0; i < 14; i++) { q.beginPath(); q.moveTo(i * 10, 0); q.lineTo(i * 10 + (i % 3) * 6, H); q.stroke(); } });
  casca.wrapS = casca.wrapT = THREE.RepeatWrapping; casca.repeat.set(2, 3); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.34, .5, 8, 14), new THREE.MeshToonMaterial({ map: casca })); tr.position.y = 4; tr.castShadow = true; g.add(tr);
  const gal = new THREE.Mesh(new THREE.CylinderGeometry(.13, .2, 2.6, 10), new THREE.MeshToonMaterial({ map: casca })); gal.rotation.z = PI / 2; gal.position.set(1.3, 3.2, 0); gal.castShadow = true; g.add(gal);
  for (let i = 0; i < 7; i++) { const cp = sph(1.6 + rr(), i % 2 ? '#3E7A3A' : '#4A8A40', Math.cos(i) * 1.8, 7.6 + rr() * 1.4, Math.sin(i) * 1.8, { seg: 10, out: .02 }); cp.castShadow = true; g.add(cp); } return { g, topoGalho: 3.2 + .17 }; }
/** Mapa 2D: tela "viva". */
function telaViva(c, desenho, o = {}) { const W = 1600, H = 900; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  c.add(new THREE.Mesh(new THREE.PlaneGeometry(1.6, .9), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }))); c.background = new THREE.Color(o.bg || '#05070C'); return (t, u, k) => { desenho(x, W, H, t, u, k); tx.needsUpdate = true; }; }
const NA = [[.1, .1], [.3, 0], [.6, .02], [.86, .1], [.8, .26], [.66, .36], [.6, .5], [.5, .64], [.44, .76], [.36, .7], [.26, .52], [.16, .36], [0, .24]];
const SA = [[.32, 0], [.5, .02], [.62, .1], [.8, .2], [.86, .26], [.74, .42], [.66, .5], [.56, .62], [.44, .76], [.38, .9], [.33, 1], [.28, .9], [.3, .72], [.26, .52], [.12, .36], [.04, .24], [.12, .1], [.22, .04]];
function forma(x, P, ox, oy, sx, sy, ang = 0) { x.beginPath(); const Q = P.map((p) => { const a = (p[0] - .5) * sx, b = (p[1] - .5) * sy; return [ox + a * Math.cos(ang) - b * Math.sin(ang), oy + a * Math.sin(ang) + b * Math.cos(ang)]; });
  x.moveTo((Q[0][0] + Q.at(-1)[0]) / 2, (Q[0][1] + Q.at(-1)[1]) / 2); Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length]; x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }); x.closePath(); }
/** Continente escuro à noite: nenhuma luz, nenhuma fumaça. */
const mapaEscuro = (x, W, H, t, u, k) => { const gr = x.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * .7); gr.addColorStop(0, '#0E1A2E'); gr.addColorStop(1, '#03060C'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(255,255,255,${.2 + ((i * 37) % 10) / 20})`; x.fillRect((i * 397) % W, (i * 211) % H, 2, 2); }
  forma(x, NA, W * .4, H * .3, 560, 380, .1); x.fillStyle = '#1C2A1E'; x.fill(); x.strokeStyle = '#3A5A6A'; x.lineWidth = 3; x.stroke(); forma(x, SA, W * .5, H * .72, 330, 440, .3); x.fill(); x.stroke();
  x.fillStyle = `rgba(160,200,255,${.12 + .06 * Math.sin(t * 2)})`; x.font = '600 34px Inter'; x.textAlign = 'center'; x.fillText('nenhuma luz · nenhuma fumaça', W / 2, H - 50); };
/** Istmo do Panamá: as Américas se ligando e setinhas de bichos descendo. */
const mapaIstmo = (x, W, H, t, u, k) => { x.fillStyle = '#2E5A7A'; x.fillRect(0, 0, W, H); for (let i = 0; i < 50; i++) { x.strokeStyle = 'rgba(200,230,255,.12)'; x.lineWidth = 2; const px = (i * 397) % W, py = (i * 211) % H; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 15, py - 6, px + 30, py); x.stroke(); }
  x.fillStyle = '#8AA860'; x.strokeStyle = '#3A4A2A'; x.lineWidth = 4; forma(x, NA, W * .42, H * .28, 700, 380, .1); x.fill(); x.stroke(); forma(x, SA, W * .58, H * .74, 380, 440, .3); x.fill(); x.stroke();
  const f = smooth(clamp(u / 1.8)); const a = [640, 360], b = [915, 455]; x.lineCap = 'round'; x.strokeStyle = '#8AA860'; x.lineWidth = 34; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(700, 470, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); x.stroke();
  if (f > .98) { const ani = ['🦣', '🐻', '🐆']; for (let i = 0; i < 6; i++) { const q = ((u - 1.8) * .35 + i / 6) % 1; if (u < 1.8) continue; const px = lerp(W * .36 + (i % 3) * 60, W * .58 + (i % 3) * 30, q), py = lerp(H * .2, H * .8, q);
    x.save(); x.translate(px, py); x.rotate(Math.atan2(H * .53, W * .23)); x.fillStyle = '#FFD45A'; x.beginPath(); x.moveTo(26, 0); x.lineTo(-14, -14); x.lineTo(-6, 0); x.lineTo(-14, 14); x.closePath(); x.fill(); x.restore(); } }
  x.fillStyle = '#F4F1EA'; x.font = '800 40px Inter'; x.textAlign = 'center'; x.fillText('AMÉRICA DO NORTE', W * .24, H * .17); x.fillText('AMÉRICA DO SUL', W * .8, H * .86); };

/** Lugar de Peirópolis no dia (era). */
const TEN = { cam: [2.4, 1.3, 3.4] };
export const ATO_D = [
  // ================================================================ "SE EU CHEGAR PERTO, EU POSSO MATAR TODO MUNDO" (fala 13)
  cena(T(13, 0), T(14, 0), { fov: 32 }, (c) => { const E = era(c, '1514', { livre: [[0, -1, 3], [0, -17, 13]] }); const g = ator(c, GUI_SUJO, 0, -.9, PI);
    return (t, k, cm, u) => { E.anima(t); const v = smooth(clamp(u / 3)); g.place(0, -.9 + v * .9, 0, PI); g.pose(soma(u > .3 ? andar(t, { f: .8, amp: .35 }) : vivo(t, 1), { shL: [120, 20], elL: 140, shR: [120, -10], elR: 140, headX: 6, lean: -6 })); rosto(g, 'g', t, 'medo', { look: [0, -.1] });
      camK(cm, g, k, { d: [1.3, 1.15], a: [-15, -5], y: [0, 0] }); return { ...E1514, vig: .75, sat: .8 }; }; }),
  // ================================================================ DIA 9 → 13
  // H1 — "passou o dia inteiro deitado no meio do mato": de costas olhando as folhas
  cena(T(14, 0), T(14, 'com fome'), { fov: 34 }, (c) => { const E = era(c, '1514', { livre: [[0, 0, 3]] }); const g = ator(c, GUI_SUJO, 0, 0, 0); for (let i = 0; i < 9; i++) { const a = arvore('comum', 1.3, i + 30); a.position.set(Math.cos(i * .7) * 4.2, 0, Math.sin(i * .7) * 4.2); c.add(a); }
    return (t, k, cm, u) => { E.anima(t); deitado(g, 0, 0, 0, 0, 0); g.pose({ shL: [160, 20], elL: 120, shR: [160, 20], elR: 120 }); rosto(g, null, t, 'triste', { look: [0, .3] }); const h = cabeca(g, 0); traj(cm, [h[0], 2.3, h[2] - 1.3], [h[0], 1.8, h[2] - 1.0], [h[0], 0, h[2] + .5], [h[0], 0, h[2] + .45], easeIO(k));
      return { ...E1514, tint: '#FFE8D0', vig: .65 }; }; }),
  // H2 — "com fome, com frio, e dormiu assim": de lado, encolhido, tremendo
  cena(T(14, 'com fome'), T(14, 'e aí o tempo'), { fov: 34 }, (c) => { const E = era(c, '1514', { livre: [[0, 0, 3]] }); const g = ator(c, GUI_SUJO, 0, 0, 0);
    return (t, k, cm, u) => { E.anima(t); deitado(g, 0, .05, 0, -PI / 2, 1.35); const tr = Math.sin(t * 40) * 2; g.pose({ hipL: [70, 0], hipR: [75, 0], knL: 100, knR: 105, shL: [60 + tr, -10], elL: 110, shR: [60 - tr, -10], elR: 110, headX: 15 }); rosto(g, null, t, u > 1.4 ? 'sono' : 'triste', { blink: u > 1.6 ? 1 : 0 });
      traj(cm, [1.2, .8, 1.9], [1.0, .7, 1.6], [.45, .2, 0], [.45, .2, 0], easeIO(k)); return { ...E1514, tint: '#B8C8E8', exposure: .82, vig: .7, sat: .75 }; }; }),
  // H3 — "e aí o tempo começou a voar": a câmera sobe acima das árvores, sol e lua passando
  cena(T(14, 'e aí o tempo'), T(14, 'dia dez'), { fov: 46 }, (c) => { const E = era(c, 'floresta', { livre: [[0, 0, 3]] }); const sol = sprite('#FFF0C0', 26, .9); c.add(sol); const lua = sprite('#E8ECFF', 14, .9); c.add(lua);
    return (t, k, cm, u) => { E.anima(t); const a = u * 3.2; sol.position.set(Math.cos(a) * 150, Math.sin(a) * 110, -200); lua.position.set(-Math.cos(a) * 150, -Math.sin(a) * 110, -200); const dia = clamp(Math.sin(a) * 1.5 + .5);
      traj(cm, [0, 2, 4], [0, 26, 14], [0, 2, -20], [0, 4, -60], easeIO(k)); return { ...MATA, exposure: lerp(.55, 1.05, dia), tint: dia > .5 ? '#FFF4E0' : '#8A9ACF', flash: 0 }; }; }),
  // H4 — DIA 10 (1002): Gui na floresta | barco viking chegando numa costa gelada
  cena(T(14, 'dia dez'), T(14, 'dia onze'), { fov: 36 }, (c) => { const E = era(c, 'floresta', { livre: [[0, 0, 3]] }); const g = ator(c, GUI_SUJO, 0, 0, .5);
    const D = divisao(c, (c2) => { const Z = costaGelada(c2); const b = barcoViking(); c2.add(b); return (t, k, cm2, u) => { Z(t); b.position.set(-12 + u * 1.4, -.2 + Math.sin(t * 1.3) * .08, -6); b.rotation.z = Math.sin(t * 1.1) * .03; b.rotation.x = Math.sin(t * .9) * .02; cm2.position.set(-2 + u * .5, 3, 12); cm2.lookAt(-8 + u * 1.2, 2.5, -6); }; }, { fov: 40 });
    return (t, k, cm, u) => { E.anima(t); g.pose(soma(andar(t, { f: 1.2, amp: .6 }))); g.place(u * .4, 0, 0, .5); rosto(g, null, t, 'preocupado', { look: [.3, .2] }); const h = cabeca(g, 0); fixo(cm, [h[0] + .8, h[1] + .1, h[2] + 2.6], [h[0] + .75, h[1] - .25, h[2]]); D(t, k, cm, u); return { ...MATA }; }; }),
  // H5 — DIA 11 (22 a.C.): floresta com macaco e arara | estátua do imperador e o fórum
  cena(T(14, 'dia onze'), T(14, 'dia doze'), { fov: 36 }, (c) => { const E = era(c, 'floresta', { livre: [[0, 0, 4]] }); const g = ator(c, GUI_SUJO, 0, 0, PI); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.3, .4, 6, 12), toon('#6A4A30')); tr.position.set(-.4, 3, -2.2); c.add(tr);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(.08, .12, 2.4, 8), toon('#6A4A30')); gl.rotation.z = PI / 2; gl.position.set(.7, 3.2, -2.2); c.add(gl); const mc = macaco(); c.add(mc); const ar = arara(); c.add(ar);
    const D = divisao(c, (c2) => { const F = forum(c2); return (t, k, cm2, u) => { F(t); cm2.position.set(6 - u * .4, 2.2, 7); cm2.lookAt(2, 2.8, -2); }; }, { fov: 40 });
    return (t, k, cm, u) => { E.anima(t); g.pose(soma(vivo(t, 1), { headX: -30 })); rosto(g, null, t, 'surpreso', { look: [0, .8] }); mc.position.set(.9 + Math.sin(t * 2) * .1, 3.32, -2.2); mc.rotation.y = .4 + Math.sin(t * 3) * .3; ar.position.set(-1.6 + Math.sin(t * 1.7) * 1.2, 4.2 + Math.sin(t * 3.4) * .3, -2.6); ar.rotation.y = Math.cos(t * 1.7) > 0 ? PI / 2 : -PI / 2;
      fixo(cm, [1.9, 1.0, 3.6], [.8, 1.9, -1.2]); D(t, k, cm, u); return { ...MATA }; }; }),
  // H6 — DIA 12 (2070 a.C.): bebendo água do riacho com as mãos | pirâmides de Gizé
  cena(T(14, 'dia doze'), T(14, 'dia treze'), { fov: 36 }, (c) => { const E = era(c, 'floresta', { livre: [[0, 0, 5], [0, -3, 4]] }); riacho(c, (z) => .2 + Math.sin(z * .15) * .4, -30, 30, 2.4); { const lg = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), new THREE.MeshToonMaterial({ color: '#5A8AA0' })); lg.rotation.x = -PI / 2; lg.position.set(.3, .035, .1); c.add(lg); } const g = ator(c, GUI_SUJO, -1.55, 0, PI / 2);
    const D = divisao(c, (c2) => { const Z = gize(c2); return (t, k, cm2, u) => { Z(t); cm2.position.set(-4 + u * 1.2, 2.2, 6); cm2.lookAt(4, 14, -110); }; }, { fov: 44 });
    return (t, k, cm, u) => { E.anima(t); const b = (Math.sin(u * 2.2) + 1) / 2; g.place(-1.55, 0, 0, PI / 2); g.pose(soma(G.ajoelhado, { lean: 30 + b * 18, shL: [70 + b * 20, 4], elL: 50 - b * 30, shR: [70 + b * 20, 4], elR: 50 - b * 30, headX: 10 - b * 10 })); rosto(g, null, t, 'triste', { blink: b > .7 ? 1 : 0 });
      fixo(cm, [-1.3, .9, 2.4], [-.9, .35, 0]); D(t, k, cm, u); return { ...MATA }; }; }),
  // H7 — DIA 13 (8 mil anos): nenhum som humano — ele em pé numa pedra, olhando o vale vazio
  cena(T(14, 'dia treze'), T(14, 'e ele chorou'), { fov: 38 }, (c) => { const E = era(c, 'vale', { livre: [[0, 0, 6]] }); const pd = rb(2.4, 1.0, 1.8, '#8A8478', 0, .5, 0, { r: .2, out: .012 }); pd.castShadow = pd.receiveShadow = true; c.add(pd); const g = ator(c, GUI_SUJO, 0, 0, PI);
    return (t, k, cm, u) => { E.anima(t); g.place(0, 0, 1.0, PI); g.pose(soma(vivo(t, 1), { headY: Math.sin(u * .9) * 40 })); rosto(g, null, t, 'preocupado', { look: [Math.sin(u * .9) * .5, .1] }); traj(cm, [-1.5, 2.2, 3.5], [-2.8, 3.0, 6.5], [0, 1.6, 0], [0, 1.4, -2], easeIO(k)); return { ...MATA, sat: .75, tint: '#E8ECE0' }; }; }),
  // H8 — "e ele chorou de saudade da mãe sentado numa pedra": a câmera se afasta até ele virar um pontinho
  cena(T(14, 'e ele chorou'), T(15, 0), { fov: 34 }, (c) => { const E = era(c, 'vale', { livre: [[0, 0, 6]] }); const pd = rb(2.4, 1.0, 1.8, '#8A8478', 0, .5, 0, { r: .2, out: .012 }); pd.castShadow = pd.receiveShadow = true; c.add(pd); const g = ator(c, GUI_SUJO, 0, 0, 0);
    return (t, k, cm, u) => { E.anima(t); senta(g, 0, .45, 1.0, 0); const s = Math.sin(t * 6); g.pose(sentado(t, { shL: [100, 18], elL: 145, shR: [100, 18], elR: 145, headX: 22 + s * 3, lean: 14 + s * 2 })); rosto(g, null, t, 'choro');
      const q = Math.pow(k, 1.6); cm.position.set(lerp(.7, 18, q), lerp(1.45, 30, q), lerp(3.2, 60, q)); cm.lookAt(0, lerp(1.3, 0, q), 0); return { ...MATA, sat: .7, tint: '#E2E8F0', vig: .7 }; }; }),
  // ================================================================ "MÃE, SE VOCÊ SOUBESSE ONDE EU TÔ, VOCÊ IA ME MATAR" (fala 15)
  cena(T(15, 0), T(15, 'tô'), { fov: 30 }, (c) => { const E = era(c, 'vale', { livre: [[0, 0, 6]] }); const pd = rb(2.4, 1.0, 1.8, '#8A8478', 0, .5, 0, { r: .2 }); c.add(pd); const g = ator(c, GUI_SUJO, 0, 0, 0);
    return (t, k, cm, u) => { E.anima(t); senta(g, 0, .45, 1.0, 0); g.pose(sentado(t, { headX: -22, shL: [20, 10], elL: 30, shR: [20, 10], elR: 30 })); rosto(g, 'g', t, 'choro', { look: [0, .7] }); camK(cm, g, k, { d: [1.05, .9], a: [-10, -2], y: [-.15, -.15], ay: .3 }); return { ...MATA, sat: .8, vig: .6 }; }; }),
  // flash de memória: a mãe com o bolo de 16 velas
  cena(T(15, 'tô'), T(15, 'você ia'), { fov: 30 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2025 }); const m = ator(c, MAE_2025, -1.95, .8, -2.76); const B = bolo16(); c.add(B);
    return (t, k, cm) => { B.anima(t); m.pose(soma({ shL: [22, 6], elL: 62, shR: [22, 6], elR: 62 }, vivoS(t, 2))); rosto(m, null, t, 'rindo'); const h = new THREE.Vector3(), h2 = new THREE.Vector3(); m.hands.L.getWorldPosition(h); m.hands.R.getWorldPosition(h2); B.position.set((h.x + h2.x) / 2, (h.y + h2.y) / 2 - .02, (h.z + h2.z) / 2);
      const hm = cabeca(m, .1); fixo(cm, [hm[0] - 1.1, hm[1] - .1, hm[2] - 1.5], [hm[0], hm[1] - .3, hm[2]]); return { ...CASA, bloom: .3, bloomT: .9, exposure: .85, sat: .6, vig: .3, tint: '#FFF6EC' }; }; }),
  cena(T(15, 'você ia'), T(16, 0), { fov: 30 }, (c) => { const E = era(c, 'vale', { livre: [[0, 0, 6]] }); const pd = rb(2.4, 1.0, 1.8, '#8A8478', 0, .5, 0, { r: .2 }); c.add(pd); const g = ator(c, GUI_SUJO, 0, 0, 0);
    return (t, k, cm, u) => { E.anima(t); senta(g, 0, .45, 1.0, 0); g.pose(sentado(t, { headX: -18, bob: Math.abs(Math.sin(t * 8)) * .008, shL: [20, 10], elL: 30, shR: [20, 10], elR: 30 })); rosto(g, 'g', t, 'rindo', { look: [0, .6] }); const tl = sprite('#BFE6FF', .03, .8); camK(cm, g, k, { d: [.95, .85], a: [-2, 4], y: [-.15, -.15], ay: .3 }); return { ...MATA, sat: .8, vig: .6 }; }; }),

  // ================================================================ DIA 14 — megafauna (16 mil anos)
  // J1 — dormindo no chão
  cena(T(16, 0), T(16, 'ele acordou'), { fov: 38 }, (c) => { const E = era(c, 'megafauna', { livre: [[0, 0, 5]] }); const g = ator(c, GUI_SUJO, 0, 0, 0);
    return (t, k, cm) => { E.anima(t); deitado(g, 0, 0, 0, .3, 0); g.pose({ shL: [30, 20], elL: 60, shR: [20, 30], elR: 40 }); rosto(g, null, t, 'sono', { blink: 1 }); traj(cm, [2.5, 3.2, 3.0], [2.0, 2.4, 2.4], [0, 0, .2], [0, .1, .2], easeIO(k)); return { ...PRE }; }; }),
  // J2 — "acordou com o chão tremendo": pedrinhas pulando do lado da cabeça
  cena(T(16, 'ele acordou'), T(16, 'uma sombra'), { fov: 30 }, (c) => { const E = era(c, 'megafauna', { livre: [[0, 0, 5]] }); const g = ator(c, GUI_SUJO, 0, 0, 0); const P = []; for (let i = 0; i < 10; i++) { const p = sph(.015 + rr() * .015, '#7A6A5A', 0, 0, 0, { seg: 6 }); p.userData = { x: -.2 + rr() * .4, z: -.6 - rr() * .3, f: rr() * 6 }; c.add(p); P.push(p); }
    return (t, k, cm, u) => { E.anima(t); deitado(g, 0, 0, 0, .3, 0); const ab = u > 1.6; g.pose({ shL: [30, 20], elL: 60, shR: [20, 30], elR: 40, headY: ab ? 15 : 0 }); rosto(g, null, t, ab ? 'medo' : 'sono', { blink: ab ? 0 : 1, look: [0, .6] }); const bt = Math.abs(Math.sin(t * 4.2));
      P.forEach((p) => { const q = p.userData; p.position.set(q.x, .015 + Math.pow(Math.abs(Math.sin(t * 4.2 + q.f * .1)), 6) * .06, q.z); }); const h = cabeca(g, 0); fixo(cm, [h[0] + .55, h[1] + .65, h[2] + .5], [h[0] - .05, h[1] - .05, h[2] - .1]); chacoalha(cm, .006 * bt, t, 9); return { ...PRE, focus: .9, range: .4 }; }; }),
  // J3 — "uma sombra em cima dele maior que um ônibus": a sombra cobre o rosto; câmera de baixo revela as pernas e garras
  cena(T(16, 'uma sombra'), T(16, 'uma preguiça*'), { fov: 40 }, (c) => { const E = era(c, 'megafauna', { livre: [[0, 0, 7]], raioSombra: 22 }); const g = ator(c, GUI_SUJO, 0, 0, 0); const P = preguica(); c.add(P.g); P.g.position.set(-.4, 0, -2.4); P.g.rotation.y = .5;
    return (t, k, cm, u) => { E.anima(t); deitado(g, 0, 0, 0, .3, 0); g.pose({ shL: [30, 20], elL: 60, shR: [20, 30], elR: 40 }); rosto(g, null, t, 'medo', { look: [0, .9] }); P.pose(t, { alcanca: .3, olhaCima: .4 });
      traj(cm, [.75, .3, -.2], [.7, .35, -.3], [-.3, .8, -2.2], [-.4, 4.0, -2.4], easeIO(k)); return { ...PRE }; }; }),
  // J4 — "uma preguiça-gigante... seis metros... comendo folha": revelação completa, em pé, puxando galho; o Gui do lado (escala)
  cena(T(16, 'uma preguiça*'), T(16, 'alface') - .6, { fov: 40 }, (c) => { const E = era(c, 'megafauna', { livre: [[0, 0, 7]] }); const g = ator(c, GUI_SUJO, 1.8, .8, -1.1); const P = preguica(); c.add(P.g); P.g.position.set(-.4, 0, -2.4); P.g.rotation.y = .5; const av = arvore('comum', 2.2, 7); av.position.set(-1.6, 0, -4.4); c.add(av);
    return (t, k, cm, u) => { E.anima(t); P.pose(t, { alcanca: .6 + .4 * Math.sin(t * .8), mastiga: 1, olhaCima: .5 }); g.pose(soma(vivo(t, 1), G.assustado, { headX: -30 })); rosto(g, null, t, 'surpreso', { look: [0, .9] });
      traj(cm, [7, 2.2, 9], [6, 3.0, 10.5], [-.2, 3.2, -2], [-.2, 3.6, -2], easeIO(k)); return { ...PRE }; }; }),
  // J5 — "como se fosse alface": close cômico na boca mastigando
  cena(T(16, 'alface') - .6, T(16, 'e ele não foi'), { fov: 30 }, (c) => { const E = era(c, 'megafauna', { livre: [[0, 0, 7]] }); const P = preguica(); c.add(P.g); P.g.position.set(-.4, 0, -2.4); P.g.rotation.y = .5; const av = arvore('comum', 2.2, 7); av.position.set(-1.6, 0, -4.4); c.add(av); const hp = new THREE.Vector3();
    return (t, k, cm, u) => { E.anima(t); P.pose(t, { alcanca: .9, mastiga: 1, olhaCima: 0 }); P.cab.getWorldPosition(hp); fixo(cm, [hp.x + 1.3, hp.y + .5, hp.z + 2.2], [hp.x, hp.y - .15, hp.z]); return { ...PRE, focus: 2.5, range: 1 }; }; }),
  // J6 — "do outro lado da clareira, abaixado no capim": capim alto balançando
  cena(T(16, 'e ele não foi'), T(16, 'um tigre*'), { fov: 34 }, (c) => { const E = era(c, 'megafauna', { livre: [[0, 0, 3]] }); const S = smilodon(); c.add(S.g); S.g.position.set(0, 0, -3); S.g.rotation.y = .3;
    return (t, k, cm, u) => { E.anima(t); S.pose(t, { agachado: 1 }); traj(cm, [-1.5, .9, 3], [-1.2, .8, 2.2], [0, .6, -3], [0, .55, -3], easeIO(k)); return { ...PRE, focus: 3.5, range: 1.5 }; }; }),
  // J7 — "um tigre-dente-de-sabre, dentes do tamanho de uma faca": olhos no capim, depois a cabeça e os dentes
  cena(T(16, 'um tigre*'), T(16, 'e ele não tava'), { fov: 30 }, (c) => { const E = era(c, 'megafauna', { livre: [[0, 0, 3]] }); const S = smilodon(); c.add(S.g); S.g.position.set(0, 0, -3); S.g.rotation.y = .3; const hp = new THREE.Vector3();
    const olhos = [0, 1].map(() => { const s = sprite('#FFD040', .06, 0); c.add(s); return s; });
    return (t, k, cm, u) => { E.anima(t); const ag = 1 - smooth(clamp((u - 1.3) / .8)); S.pose(t, { agachado: ag, ruge: smooth(clamp((u - 2.2) / .5)) * .8 }); S.cab.getWorldPosition(hp); olhos.forEach((o, i) => { o.position.set(hp.x + (i ? .1 : -.1), hp.y + .1, hp.z + .3); o.material.opacity = ag * .8; });
      fixo(cm, [hp.x + .5, hp.y + .1, hp.z + 1.9], [hp.x, hp.y, hp.z]); return { ...PRE, vig: .7, focus: 2, range: .6 }; }; }),
  // J8 — "e ele não tava olhando pra preguiça": a cabeça vira devagar pra câmera
  cena(T(16, 'e ele não tava'), T(16, 'o guilherme correu'), { fov: 28 }, (c) => { const E = era(c, 'megafauna', { livre: [[0, 0, 3]] }); const S = smilodon(); c.add(S.g); S.g.position.set(0, 0, -3); S.g.rotation.y = .3; const hp = new THREE.Vector3();
    return (t, k, cm, u) => { E.anima(t); S.pose(t, { agachado: .3, vira: lerp(.9, 0, smooth(clamp(u / 1.4))), olha: -.1 }); S.cab.getWorldPosition(hp); fixo(cm, [hp.x + .25, hp.y + .05, hp.z + 1.5], [hp.x, hp.y, hp.z]); chacoalha(cm, .002, t, 3); return { ...PRE, vig: .8, sat: .9 }; }; }),
  // J9 — "correu como nunca, tropeçou, levantou": câmera de mão atrás dele, folhas batendo
  cena(T(16, 'o guilherme correu'), T(16, 'subiu'), { fov: 44 }, (c) => { const E = era(c, 'megafauna', { livre: [[0, -10, 3], [0, -20, 3], [0, 0, 3]] }); const g = ator(c, GUI_SUJO, 0, 0, PI); const tq = T(16, 'tropeçou') - T(16, 'o guilherme correu');
    const F = []; for (let i = 0; i < 14; i++) { const f = sph(.6, '#3E7A3A', (i % 2 ? 1 : -1) * (.9 + rr() * .4), .3, -2 - i * 2.2, { seg: 8, out: .02 }); f.scale.set(1, .9, 1); c.add(f); F.push(f); }
    return (t, k, cm, u) => { E.anima(t); let z, P; const v = 5.2; if (u < tq) { z = -u * v; P = correr(t, 3.2, 1.1); } else if (u < tq + .5) { const q = (u - tq) / .5; z = -tq * v - q * 1.2; P = soma(G.pegaChao, { lean: 70 * Math.sin(q * PI), bob: -.4 * Math.sin(q * PI) }); } else { z = -tq * v - 1.2 - (u - tq - .5) * v; P = correr(t, 3.2, 1.1); }
      g.place(0, z, 0, PI); g.pose(P); rosto(g, null, t, 'medo', { mouth: { open: .5 } }); fixo(cm, [.3, 1.4, z + 2.2], [0, 1.0, z - 3]); chacoalha(cm, .035, t, 6); return { ...PRE, vig: .7 }; }; }),
  // J10 — "subiu numa árvore arranhando a mão inteira": close na mão DIREITA se ralando no tronco
  cena(T(16, 'subiu'), T(16, 'e passou o resto'), { fov: 32 }, (c) => { const E = era(c, 'megafauna', { livre: [[0, 0, 4]] }); const A = arvoreSubir(c, 0, 0); const g = ator(c, GUI_ARRANHADO, 0, .78, PI); const hR = new THREE.Vector3();
    return (t, k, cm, u) => { E.anima(t); const s = Math.sin(t * 7); const y = Math.min(2.2, u * 1.1); g.place(0, .78, y, PI); g.pose({ lean: 12, shL: [150 + s * 15, 22], elL: 40 + s * 30, shR: [150 - s * 15, 22], elR: 40 - s * 30, hipL: [60 + s * 30, 10], knL: 80 + s * 20, hipR: [60 - s * 30, 10], knR: 80 - s * 20, headX: -20 }); rosto(g, null, t, 'medo', { look: [0, .5] });
      g.hands.R.getWorldPosition(hR); fixo(cm, [hR.x + .75, hR.y + .05, hR.z + .3], [hR.x, hR.y - .05, hR.z]); return { ...PRE, focus: .95, range: .4 }; }; }),
  // J11 — "passou o resto do dia lá em cima, ouvindo o tigre rodando embaixo": vista de cima
  cena(T(16, 'e passou o resto'), T(16, 'e o pior'), { fov: 40 }, (c) => { const E = era(c, 'megafauna', { livre: [[0, 0, 5]] }); const A = arvoreSubir(c, 0, 0); for (const m of A.g.children) if (m.geometry && m.geometry.type === 'SphereGeometry') m.visible = false; const g = ator(c, GUI_ARRANHADO, 0, 0, 0); const S = smilodon(); c.add(S.g);
    return (t, k, cm, u) => { E.anima(t); senta(g, 1.3, 0, A.topoGalho, 0); g.pose(sentado(t, { shL: [30, 30], elL: 60, shR: [10, 40], elR: 50, headX: 40, headY: Math.sin(t) * 20 })); rosto(g, null, t, 'medo', { look: [0, -.8] });
      const a = u * .7; S.g.position.set(Math.cos(a) * 2.2, 0, Math.sin(a) * 2.2); S.g.rotation.y = -a; S.anda(u * 1.5, t, { olha: -.4 }); traj(cm, [1.6, 9, 3.5], [1.2, 10, 2.5], [.6, 0, 0], [.6, 0, 0], easeIO(k)); return { ...PRE }; }; }),
  // J12 — "o pior pensamento... nenhum ser humano no continente inteiro": a câmera sobe acima da floresta
  cena(T(16, 'e o pior'), T(16, 'até hoje'), { fov: 44 }, (c) => { const E = era(c, 'megafauna', { livre: [[0, 0, 5]] }); const A = arvoreSubir(c, 0, 0); const g = ator(c, GUI_ARRANHADO, 0, 0, 0);
    return (t, k, cm, u) => { E.anima(t); senta(g, 1.3, 0, A.topoGalho, 0); g.pose(sentado(t, { shL: [30, 30], elL: 60, shR: [10, 40], elR: 50, headX: -10 })); rosto(g, null, t, 'triste', { look: [0, .2] }); const q = easeIO(k); cm.position.set(lerp(3, 6, q), lerp(4, 24, q), lerp(4, 16, q)); cm.lookAt(lerp(1.3, -2, q), lerp(3.6, 4, q), lerp(0, -60, q));
      return { ...PRE, tint: '#FFC8A0', exposure: lerp(1, .75, q), vig: .7 }; }; }),
  // J13 — "até hoje os cientistas discutem": o continente à noite, nenhuma luz
  cena(T(16, 'até hoje'), T(16, 'e a partir dali'), { fov: 30 }, (c) => { const D = telaViva(c, mapaEscuro); return (t, k, cm, u) => { D(t, u, k); traj(cm, [0, 0, 1.55], [0, -.02, 1.4], [0, 0, 0], [0, -.02, 0], easeIO(k)); return { vig: .9 }; }; }),
  // J14 — "cada noite era um salto que nenhum livro de história alcança": túnel
  cena(T(16, 'e a partir dali'), T(16, 'dia dezoito'), { fov: 60, bg: '#06081A' }, (c) => { const U = tunel(c, 1.6); return (t, k, cm, u) => { U(t, k, cm, u); cm.position.set(0, 0, 3); cm.lookAt(0, 0, -10); return { bloom: .9, bloomT: .5, vig: .6 }; }; }),
  // J15 — DIA 18: ele | humanos na savana africana
  cena(T(16, 'dia dezoito'), T(16, 'dia vinte e um'), { fov: 36 }, (c) => { const E = era(c, 'umida', { livre: [[0, 0, 4]] }); const g = ator(c, GUI_ARRANHADO, 0, 0, .4);
    const D = divisao(c, (c2) => { const Z = savanaAfrica(c2); return (t, k, cm2, u) => { Z(t); cm2.position.set(-1 + u * .3, 1.5, 4.6); cm2.lookAt(-.5, 1.0, 0); }; }, { fov: 40 });
    return (t, k, cm, u) => { E.anima(t); g.pose(soma(vivo(t, 1), { headY: -20 })); rosto(g, null, t, 'preocupado', { look: [-.3, .1] }); const h = cabeca(g, 0); fixo(cm, [h[0] + 1.2, h[1] + .1, h[2] + 3.4], [h[0] + 1.0, h[1] - .35, h[2]]); D(t, k, cm, u); return { ...MATA }; }; }),
  // J16 — DIA 21: mapa das Américas se ligando pelo istmo
  cena(T(16, 'dia vinte e um'), T(16, 'dia vinte e quatro'), { fov: 30 }, (c) => { const D = telaViva(c, mapaIstmo); return (t, k, cm, u) => { D(t, u, k); traj(cm, [0, 0, 1.6], [0, -.02, 1.5], [0, 0, 0], [0, -.02, 0], easeIO(k)); return { vig: .55 }; }; }),
  // J17 — DIA 24: deitado no barranco, só os olhos aparecendo
  cena(T(16, 'dia vinte e quatro'), T(16, 'uma ave'), { fov: 32 }, (c) => { const E = era(c, 'barranco', { livre: [[0, 0, 5]] }); const bar = sph(1, '#D4B47E', 0, 0, .2, { seg: 24, out: .01 }); bar.scale.set(5, .55, 1.3); bar.receiveShadow = true; c.add(bar); const g = ator(c, GUI_ARRANHADO, 0, 0, 0);
    return (t, k, cm, u) => { E.anima(t); g.root.rotation.set(-1.15, PI, 0); g.root.position.set(0, .62, .95); g.pose({ shL: [140, 20], elL: 100, shR: [140, 20], elR: 100, headX: -45 }); rosto(g, null, t, 'medo', { look: [Math.sin(u) * .4, .3] }); const h = cabeca(g, .05);
      traj(cm, [h[0] + .3, h[1] + .05, h[2] - 1.4], [h[0] + .2, h[1] + .02, h[2] - 1.0], h, h, easeIO(k)); return { ...PRE, tint: '#FFE8C0' }; }; }),
  // J18 — "uma ave do terror... mais alta que um homem": passa na frente; ele escondido (escala)
  cena(T(16, 'uma ave'), T(16, 'dia vinte e cinco'), { fov: 38 }, (c) => { const E = era(c, 'barranco', { livre: [[0, 0, 7]] }); const bar = sph(1, '#D4B47E', 0, 0, .2, { seg: 24, out: .01 }); bar.scale.set(5, .55, 1.3); bar.receiveShadow = true; c.add(bar); const g = ator(c, GUI_ARRANHADO, 0, 0, 0); const A = aveTerror(); c.add(A.g);
    return (t, k, cm, u) => { E.anima(t); g.root.rotation.set(-1.15, PI, 0); g.root.position.set(0, .62, .95); g.pose({ shL: [140, 20], elL: 100, shR: [140, 20], elR: 100, headX: -45 }); rosto(g, null, t, 'medo', { look: [.5, .3] });
      const x = -6 + u * 1.4; A.g.position.set(x, 0, -3.2); A.g.rotation.y = PI / 2; A.anda(u * 1.4, t, { abre: Math.max(0, Math.sin(u * 2)) * .6 }); traj(cm, [3.5, 1.0, 5.5], [3.0, 1.0, 5.0], [-1, 1.2, -2.5], [1, 1.2, -2.5], easeIO(k)); return { ...PRE, tint: '#FFE8C0' }; }; }),
  // J19 — DIA 25: ele magro | Antártida congelando
  cena(T(16, 'dia vinte e cinco'), T(16, 'e o guilherme tava'), { fov: 36 }, (c) => { const E = era(c, 'savana', { livre: [[0, 0, 4]] }); const g = ator(c, GUI_MAGRO, 0, 0, .4);
    const D = divisao(c, (c2) => { const Z = antartida(c2); return (t, k, cm2, u) => { Z(u); cm2.position.set(0, 12, 30); cm2.lookAt(0, 0, -100); }; }, { fov: 40, bg: '#E8F0F8' });
    return (t, k, cm, u) => { E.anima(t); g.pose(soma(andar(t, { f: 1, amp: .5, curvado: 1 }))); g.place(u * .3, 0, 0, .4); rosto(g, null, t, 'triste'); const h = cabeca(g, 0); fixo(cm, [h[0] + 1.2, h[1] + .1, h[2] + 3.4], [h[0] + 1.0, h[1] - .35, h[2]]); D(t, k, cm, u); return { ...PRE, tint: '#FFE0C0' }; }; }),
  // J20 — "magro, queimado, mão cheia de corte, camiseta rasgada": plano médio de frente (mão direita na tela à esquerda, manga esquerda à direita)
  cena(T(16, 'e o guilherme tava'), T(16, 'e o tênis'), { fov: 30 }, (c) => { const E = era(c, 'savana', { livre: [[0, 0, 4]] }); const g = ator(c, GUI_MAGRO, 0, 0, 0);
    return (t, k, cm, u) => { E.anima(t); g.pose(soma(vivo(t, 1, .6), { shR: [55, -15], elR: 95, headX: 14, headY: 20, shL: [6, 20], elL: 12 })); rosto(g, null, t, 'triste', { look: [.4, -.5] }); const h = cabeca(g, 0); fixo(cm, [h[0], h[1] - .05, h[2] + 2.4], [h[0], h[1] - .15, h[2]]); return { ...PRE, tint: '#FFE0C0', vig: .6 }; }; }),
  // J21 — "e o tênis, com o mesmo rasgo de sempre, todo enlameado": close no rasgo (pé direito, lado de fora)
  cena(T(16, 'e o tênis'), T(16, 'aí ele dormiu'), { fov: 28 }, (c) => { const E = era(c, 'savana', { livre: [[0, 0, 4]] }); const g = ator(c, GUI_MAGRO, 0, 0, 0); const b = sprite('#FFE8A0', .1, 0); c.add(b); const p = new THREE.Vector3();
    return (t, k, cm, u) => { E.anima(t); g.pose(vivo(t, 1, .3)); rosto(g, null, t, 'triste'); g.legs.R.an.getWorldPosition(p); const ry = g.root.rotation.y; const fora = new THREE.Vector3(-Math.cos(ry), 0, Math.sin(ry)); b.position.copy(p).addScaledVector(fora, .06); b.position.y -= .03; b.position.z += .07; b.material.opacity = .45 + .35 * Math.sin(u * 6);
      const cpos = p.clone().addScaledVector(fora, .5); cpos.y += .1; cpos.z += .12; fixo(cm, cpos.toArray(), [p.x - .02, p.y - .03, p.z + .05]); return { ...PRE, bloom: .6, bloomT: .75, focus: .58, range: .2 }; }; }),
  // J22 — "e aí ele dormiu pela vigésima sexta vez": deitado, olhos fechando
  cena(T(16, 'aí ele dormiu'), T(16, 'e acordou com calor'), { fov: 30 }, (c) => { const E = era(c, 'savana', { livre: [[0, 0, 4]] }); const g = ator(c, GUI_MAGRO, 0, 0, 0);
    return (t, k, cm, u) => { E.anima(t); deitado(g, 0, 0, 0, .2, -.3); g.pose({ shL: [20, 20], elL: 40, shR: [20, 20], elR: 40 }); const f = smooth(clamp(u / 2)); rosto(g, null, t, 'sono', { blink: f > .7 ? 1 : 0 }); const h = cabeca(g, 0); traj(cm, [h[0] + .3, h[1] + .9, h[2] + .3], [h[0] + .2, h[1] + .7, h[2] + .2], h, h, easeIO(k));
      return { ...PRE, tint: '#C8B8E0', exposure: lerp(1, .6, f), vig: .8 }; }; }),
  // J23 — "e acordou com calor": salto longo (3 s)
  cena(T(16, 'e acordou com calor'), T(16, 'um calor'), { fov: 60, bg: '#1A0A06' }, (c) => { const U = tunel(c, 2.4); return (t, k, cm, u) => { U(t, k, cm, u); cm.position.set(0, 0, 3); cm.lookAt(0, 0, -10); return { bloom: 1.1, bloomT: .4, vig: .7, tint: '#FFC890' }; }; }),
  // ================================================================ DIA 26 — CRETÁCEO (67 milhões de anos)
  // K1 — "calor úmido de sauna, céu laranja": vapor, samambaias, coníferas; ele levanta
  cena(T(16, 'um calor'), T(16, 'cheiro'), { fov: 40 }, (c) => { const E = era(c, 'cretaceo', { livre: [[0, 0, 5]] }); const g = ator(c, GUI_MAGRO, 0, 0, 0);
    return (t, k, cm, u) => { E.anima(t); const q = smooth(clamp(u / 1.5)); g.place(0, 0, 0, .3); g.pose(soma(ofego(t, .8), { hipL: [88 * (1 - q), 6], hipR: [88 * (1 - q), 6], knL: 88 * (1 - q), knR: 88 * (1 - q), bob: -.48 * (1 - q), headY: Math.sin(u) * 30 })); rosto(g, null, t, 'surpreso', { look: [Math.sin(u) * .5, .3] });
      traj(cm, [-2.5, 1.3, 5], [-1.8, 1.6, 3.8], [0, 1, 0], [0, 1.1, 0], easeIO(k)); return { ...CRET }; }; }),
  // K2 — "cheiro de enxofre e de planta podre": tapa o nariz, nuvem amarelada passando
  cena(T(16, 'cheiro'), T(16, 'e um som grave'), { fov: 32 }, (c) => { const E = era(c, 'cretaceo', { livre: [[0, 0, 5]] }); const g = ator(c, GUI_MAGRO, 0, 0, .3); const N = []; for (let i = 0; i < 18; i++) { const s = sprite('#E8D870', 1.2 + rr(), .0, false); s.userData = { y: .6 + rr() * 1.4, z: -1 + rr() * 2, f: rr() }; c.add(s); N.push(s); }
    return (t, k, cm, u) => { E.anima(t); g.pose(soma(vivo(t, 1), { shR: [95, -12], elR: 140, headX: 8, lean: 6 })); rosto(g, null, t, 'bravo', { blink: 1 }); N.forEach((s) => { const q = s.userData; s.position.set(-4 + ((u * .9 + q.f * 8) % 8), q.y, q.z); s.material.opacity = .22; });
      camK(cm, g, k, { d: [1.6, 1.3], a: [-20, -8], y: [-.05, -.05] }); return { ...CRET }; }; }),
  // K3 — "um som grave que ele sentiu no peito antes de ouvir": a poça vibra em ondas, câmera treme no ritmo
  cena(T(16, 'e um som grave'), T(16, 'levantou a cabeça'), { fov: 34 }, (c) => { const E = era(c, 'cretaceo', { livre: [[0, 0, 5]] }); const g = ator(c, GUI_MAGRO, .6, .4, -.6); const po = new THREE.Mesh(new THREE.CircleGeometry(.7, 40), new THREE.MeshToonMaterial({ color: '#7A8A8A' })); po.rotation.x = -PI / 2; po.position.set(0, .012, 0); c.add(po);
    const an = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 40), new THREE.MeshBasicMaterial({ color: '#E8F0F0', transparent: true, opacity: 0 })); m.rotation.x = -PI / 2; m.position.set(0, .015, 0); c.add(m); return m; });
    return (t, k, cm, u) => { E.anima(t); const b = Math.exp(-((t * .9) % 1) * 6); an.forEach((m, i) => { const q = ((t * .9) % 1 + i * .12) % 1; m.scale.setScalar(.05 + q * .65); m.material.opacity = (1 - q) * .7; }); g.pose(soma(vivo(t, 1), { shL: [30, 20], elL: 60, shR: [30, 20], elR: 60, headX: 30 })); rosto(g, null, t, 'medo', { look: [-.3, -.6] });
      fixo(cm, [-.4, 1.1, 1.8], [.1, .2, .1]); chacoalha(cm, .02 * b, t, 10); return { ...CRET, focus: 1.9, range: .8 }; }; }),
  // K4 — "quando ele levantou a cabeça, um pescoço passando por cima dele": câmera de baixo, o pescoço atravessando o céu
  cena(T(16, 'levantou a cabeça'), T(16, 'um uberabatitan'), { fov: 50 }, (c) => { const E = era(c, 'cretaceo', { livre: [[0, 0, 14]] }); const D = titanossauro(); c.add(D.g); D.g.rotation.y = PI / 2;
    return (t, k, cm, u) => { E.anima(t); const x = -16 + u * 2.2; D.g.position.set(x, 0, -2.5); D.anda(u * 2.2, t, { ergue: .7 }); fixo(cm, [0, .4, 2.5], [0, 7, -2]); chacoalha(cm, .01 * Math.exp(-((u * 2.2 / 4.2 * 2) % 1) * 6), t, 9); return { ...CRET, bloom: .5, bloomT: .75 }; }; }),
  // K5 — "um Uberabatitan... não era osso de museu, era vivo, andando com uma manada": revelação aérea; a plaquinha some no bicho real
  cena(T(16, 'um uberabatitan'), T(16, 'e cada passo'), { fov: 44 }, (c) => { const E = era(c, 'cretaceo', { livre: [[0, 0, 26], [20, -20, 16]] }); riacho(c, (z) => -14 + Math.sin(z * .05) * 4, -80, 60, 5); const M = [0, 1, 2, 3].map((i) => { const d = titanossauro({ escala: i === 3 ? .6 : 1 }); c.add(d.g); return d; }); const g = ator(c, GUI_MAGRO, 8, 14, -2.4);
    const pq = plaquinhaTitan(); c.add(pq); pq.traverse((m) => { if (m.material) { m.material = m.material.clone(); m.material.transparent = true; } });
    return (t, k, cm, u) => { E.anima(t); M.forEach((d, i) => { const z = -30 + u * 1.6 + i * 3; const x = -2 - i * 7 + (i % 2) * 3; d.g.position.set(x, 0, z + i * 9); d.anda(u * 1.6 + i * 1.3, t, { ergue: .5 + (i % 2) * .2, come: i === 1 }); }); g.pose(soma(vivo(t, 1), { headX: -15 })); rosto(g, null, t, 'surpreso', { look: [-.6, .4] });
      const q = easeIO(k); cm.position.set(lerp(22, 28, q), lerp(9, 14, q), lerp(26, 30, q)); cm.lookAt(lerp(-6, -8, q), 4, lerp(-14, -10, q)); const op = 1 - smooth(clamp((u - .6) / .8)); const d = new THREE.Vector3(); cm.getWorldDirection(d); pq.position.copy(cm.position).addScaledVector(d, 2.2); pq.quaternion.copy(cm.quaternion); pq.visible = op > .01; pq.traverse((m) => { if (m.material) m.material.opacity = op; });
      return { ...CRET, bloom: .5, bloomT: .75 }; }; }),
  // K6 — "cada passo fazia a lama tremer em volta do Guilherme": poça tremendo e o tênis dele na beira
  cena(T(16, 'e cada passo'), T(17, 0), { fov: 30 }, (c) => { const E = era(c, 'cretaceo', { livre: [[0, 0, 6]] }); const g = ator(c, GUI_MAGRO, .1, .55, PI); const po = new THREE.Mesh(new THREE.CircleGeometry(.45, 40), new THREE.MeshToonMaterial({ color: '#6A7A70' })); po.rotation.x = -PI / 2; po.position.set(0, .012, 0); c.add(po);
    const an = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 40), new THREE.MeshBasicMaterial({ color: '#E8F0F0', transparent: true, opacity: 0 })); m.rotation.x = -PI / 2; m.position.set(0, .015, 0); c.add(m); return m; });
    return (t, k, cm, u) => { E.anima(t); g.pose(vivo(t, 1, .3)); rosto(g, null, t, 'surpreso'); an.forEach((m, i) => { const q = ((t * .9) % 1 + i * .12) % 1; m.scale.setScalar(.04 + q * .42); m.material.opacity = (1 - q) * .7; }); fixo(cm, [-.75, .4, .35], [.05, .03, .25]); chacoalha(cm, .006 * Math.exp(-((t * .9) % 1) * 6), t, 10); return { ...CRET, focus: .85, range: .3 }; }; }),
  // ================================================================ "É O BICHO DA PLAQUINHA" (fala 17): rosto maravilhado, reflexo nos olhos
  cena(T(17, 0), T(18, 0), { fov: 30 }, (c) => { const E = era(c, 'cretaceo', { livre: [[0, 0, 26]] }); const d = titanossauro(); c.add(d.g); d.g.rotation.y = PI / 2; const d2 = titanossauro({ escala: .8 }); c.add(d2.g); d2.g.rotation.y = -PI / 2; const g = ator(c, GUI_MAGRO, 0, 4, PI); const br = [0, 1].map(() => { const s = sprite('#FFE0B0', .025, .8); c.add(s); return s; });
    return (t, k, cm, u) => { E.anima(t); d.g.position.set(-10 + u * 1.5, 0, -8); d.anda(u * 1.5, t, { ergue: .6 }); d2.g.position.set(14 - u * 1.2, 0, 34); d2.anda(u * 1.2, t, { ergue: .6 }); g.place(0, 4, 0, PI - .2); g.pose(soma(vivo(t, 1), { headX: -20 })); rosto(g, 'g', t, 'rindo', { look: [-.2, .6] }); const h = cabeca(g, .12);
      br.forEach((s, i) => { s.position.set(h[0] + (i ? -.075 : .06), h[1] + .02, h[2] - .19); }); camK(cm, g, k, { d: [1.0, .85], a: [-12, -4], y: [-.1, -.12], ay: .26 }); return { ...CRET, bloom: .55, bloomT: .75 }; }; }),
];
