// Cenários de "E se você ficasse bilionário?": corredor 7 do Supermercado Vitória, entrada do mercado, salinha do gerente
// (câmeras), casa de dois cômodos com a goteira, mansão (sala, piscina, fachada), velório, escritório, hospital,
// delegacia, cobertura do Ricardo, apartamento do Tiago e garagem.
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex, luzToon } from './motor/toon.js';
import { rng } from './motor/core.js';
import * as M from '../../../mundo/cidade/moveis.js';
import { piso as pisoTex, reboco, azulejo, agua } from '../../../mundo/cidade/texturas.js';
import { tela } from './objetos.js';
import { ceu } from './lugares2.js';

const rep = (t, a, b) => { const n = t.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(a, b); n.needsUpdate = true; return n; };
export const plano = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; return m; };
const parede = (cor, a = 1, b = 1) => toonTex(rep(reboco(cor), a, b));
export const txt = (x, s, cx, cy, size, cor, peso = 900, al = 'center', fonte = 'Inter') => { x.fillStyle = cor; x.font = `${peso} ${size}px ${fonte}`; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };
export const emis = (cor, i = 1) => new THREE.MeshToonMaterial({ color: cor, emissive: cor, emissiveIntensity: i });
/** Sala fechada: chão, paredes (a da frente opcional), teto e rodapé. */
export function caixaSala(g, w, d, h, piso, cor, o = {}) {
  g.add(plano(w, d, toonTex(rep(pisoTex(...piso), w / (o.ladrilho || 1.2), d / (o.ladrilho || 1.2))), 0, 0, 0, -Math.PI / 2));
  const pm = parede(cor, w / 2, h / 2); g.add(plano(w, h, pm, 0, h / 2, -d / 2)); if (o.frente !== false) g.add(plano(w, h, pm, 0, h / 2, d / 2, 0, Math.PI));
  if (o.esq !== false) g.add(plano(d, h, pm, -w / 2, h / 2, 0, 0, Math.PI / 2)); if (o.dir !== false) g.add(plano(d, h, pm, w / 2, h / 2, 0, 0, -Math.PI / 2));
  g.add(plano(w, d, o.tetoMat || toon(o.teto || '#E8E2D6'), 0, h, 0, Math.PI / 2));
  for (const [x, z, ww, dd] of [[0, -d / 2 + .01, w, .02], [-w / 2 + .01, 0, .02, d], [w / 2 - .01, 0, .02, d]]) g.add(bx(ww, .1, dd, o.rodape || '#5A4030', x, .05, z, { shadow: false }));
}

// ===================================================================== PRODUTOS
const ROTULOS = {
  milho: ['#F2C230', '#2E8B4E', 'MILHO'], tomate: ['#C8302A', '#F4F1EA', 'MOLHO'], ervilha: ['#5AA84E', '#F4F1EA', 'ERVILHA'], atum: ['#2E6FB8', '#F4F1EA', 'ATUM'], salsicha: ['#E2862E', '#5A2A1A', 'SALSICHA'],
};
const rotTex = {}; const rotulo = (k) => rotTex[k] || (rotTex[k] = ctex(256, 128, (x, w, h) => { const [a, b, s] = ROTULOS[k]; x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; x.fillRect(0, h * .3, w, h * .4); txt(x, s, w * .25, h / 2, 30, a, 900); txt(x, s, w * .75, h / 2, 30, a, 900);
  if (k === 'milho') { x.fillStyle = '#F8D848'; for (let i = 0; i < 10; i++) { x.beginPath(); x.arc(20 + i * 24, 20, 7, 0, 7); x.fill(); } } if (k === 'tomate') { x.fillStyle = '#E8463A'; x.beginPath(); x.arc(64, 22, 14, 0, 7); x.arc(192, 22, 14, 0, 7); x.fill(); } }));
/** Lata de conserva com rótulo (milho, tomate, ervilha, atum, salsicha). Origem na base. */
export function lata(tipo = 'milho', r = .045, h = .11) {
  const g = new THREE.Group(); const lat = new THREE.MeshToonMaterial({ map: rotulo(tipo) }); g.add(tm(new THREE.CylinderGeometry(r, r, h * .86, 20, 1, true), lat, { pos: [0, h / 2, 0], out: .003 }));
  g.add(cyl(r * 1.02, r * 1.02, h * .07, '#C9CED6', 0, h * .035, 0, { seg: 20 })); g.add(cyl(r * 1.02, r * 1.02, h * .07, '#C9CED6', 0, h * .965, 0, { seg: 20 })); g.add(cyl(r * .9, r * .9, .004, '#E0E4EA', 0, h + .001, 0, { seg: 20 })); return g;
}
/** Muitas latas iguais de uma vez (instanciado). P = lista de [x,y,z]. */
function latasInst(g, tipo, P, r = .045, h = .11) {
  const corpo = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, h, 14), new THREE.MeshToonMaterial({ map: rotulo(tipo) }), P.length);
  const tampa = new THREE.InstancedMesh(new THREE.CylinderGeometry(r * .98, r * .98, .006, 14), toon('#D6DAE0'), P.length);
  const m = new THREE.Matrix4(); P.forEach(([x, y, z], i) => { m.makeRotationY(i * 1.3); m.setPosition(x, y + h / 2, z); corpo.setMatrixAt(i, m); m.setPosition(x, y + h + .003, z); tampa.setMatrixAt(i, m); });
  corpo.castShadow = true; corpo.frustumCulled = tampa.frustumCulled = false; corpo.instanceMatrix.needsUpdate = tampa.instanceMatrix.needsUpdate = true; g.add(corpo, tampa); return corpo;
}
/** Banana. cor 0 = amarelinha perfeita, 1 = preta. Origem no meio, deitada ao longo de x. */
export function banana(preta = 0, s = 1) {
  const pts = []; for (let i = 0; i <= 12; i++) { const a = -1 + i / 6; pts.push(new THREE.Vector3(a * .09, -a * a * .035, 0)); }
  const curve = new THREE.CatmullRomCurve3(pts); const geo = new THREE.TubeGeometry(curve, 24, .019, 8, false);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 9) / 24; const f = .45 + .55 * Math.sin(Math.PI * Math.min(1, Math.max(0, u * 1.08 - .04))); const c = curve.getPoint(Math.min(1, u)); p.setXYZ(i, c.x + (p.getX(i) - c.x) * f, c.y + (p.getY(i) - c.y) * f, c.z + (p.getZ(i) - c.z) * f); } geo.computeVertexNormals();
  const cor = new THREE.Color('#F6D23A').lerp(new THREE.Color('#3A2A12'), preta);
  const g = new THREE.Group(); const b = tm(geo, toon(cor.getStyle(), { emissive: preta < .3 ? '#5A4A08' : '#000', emissiveIntensity: .15 }), { out: .004 }); g.add(b);
  g.add(cyl(.007, .009, .03, '#5A4A22', -.1, -.03, 0, { rot: [0, 0, .9], seg: 6 })); g.add(sph(.008, '#3A2A12', .098, -.036, 0, { seg: 6 }));
  if (preta > .1 && preta < .9) { for (let i = 0; i < 6; i++) g.add(sph(.006, '#4A3416', -.06 + i * .024, -.02 + Math.sin(i) * .008, .016, { seg: 5 })); }
  g.scale.setScalar(s); g.cor = (v) => { b.material.color.copy(new THREE.Color('#F6D23A').lerp(new THREE.Color('#3A2A12'), v)); }; return g;
}
/** Cacho de bananas (feira). */
export function cacho(n = 6, preta = .1) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const b = banana(preta + (i % 3) * .05); b.rotation.set(0, (i - n / 2) * .22, -.4); b.position.set(0, .03 + (i % 2) * .02, (i - n / 2) * .03); g.add(b); } return g; }

// ===================================================================== CORREDOR 7
/** Placa verde pendurada "7 — ENLATADOS / MOLHOS" (dois lados). */
export function placa7(w = 1.6, h = .5) { const g = new THREE.Group();
  const t = ctex(800, 250, (x, W, H) => { x.fillStyle = '#1E7A44'; x.fillRect(0, 0, W, H); x.strokeStyle = '#F4F1EA'; x.lineWidth = 10; x.strokeRect(12, 12, W - 24, H - 24); x.fillStyle = '#F4F1EA'; x.beginPath(); x.arc(130, H / 2, 82, 0, 7); x.fill(); txt(x, '7', 130, H / 2 + 6, 130, '#1E7A44'); txt(x, 'ENLATADOS', 500, 92, 78, '#F4F1EA'); txt(x, 'MOLHOS', 500, 175, 62, '#F2C230'); });
  for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), emis('#FFFFFF', .0)); p.material = new THREE.MeshToonMaterial({ map: t, emissive: '#FFFFFF', emissiveMap: t, emissiveIntensity: .35 }); p.rotation.y = s > 0 ? 0 : Math.PI; p.position.z = s * .012; g.add(p); }
  g.add(bx(w + .04, h + .04, .02, '#145A30', 0, 0, 0)); for (const s of [-1, 1]) g.add(cyl(.006, .006, .8, '#9EA6B0', s * w * .4, h / 2 + .4, 0, { seg: 6 })); return g; }
/** Relógio digital do mercado (texto trocável: rel.set('TER 10:15')). */
export function relogioDigital(w = .8, h = .26) { const g = new THREE.Group(); g.add(rb(w + .06, h + .06, .06, '#1A1A1E', 0, 0, 0, { r: .02, out: .006 }));
  const s = tela(w, h, 512); s.position.z = .032; g.add(s); g.set = (txt0, cor = '#FF3A2A') => s.paint(txt0 + cor, (x, W, H) => { x.fillStyle = '#100808'; x.fillRect(0, 0, W, H); x.font = `700 ${Math.min(H * .6, W / (txt0.length * .66))}px 'IBM Plex Mono'`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cor; x.shadowColor = cor; x.shadowBlur = 16; x.fillText(txt0, W / 2, H * .54); }); g.set('TER 10:15'); return g; }
/** Câmera de segurança (corpo + suporte). */
export function cameraSeg() { const g = new THREE.Group(); g.add(bx(.04, .2, .04, '#D8DCE2', 0, .1, 0)); const c = new THREE.Group(); c.position.y = 0; g.add(c); c.add(rb(.12, .1, .26, '#E8ECF0', 0, -.02, .1, { r: .03, out: .004 })); c.add(cyl(.035, .035, .03, '#1A1A1E', 0, -.02, .24, { rot: [Math.PI / 2, 0, 0], seg: 12 }));
  const led = sph(.01, '#FF2A2A', .04, .03, .2, { seg: 6 }); led.material = emis('#FF2A2A', 1.4); c.add(led); g.cabeca = c; g.led = led; return g; }

/** Corredor 7 do Supermercado Vitória. O corredor corre ao longo de z (de -6 a +4); prateleiras em x = ±1.25.
 *  Devolve { g, relogio, placa, camSeg, latas (soltas, animáveis), luz } */
export function corredor7(c, o = {}) {
  const frio = o.frio; luzToon(c, { r: 9, pos: [2, 8, 4], ki: frio ? .9 : 1.25, hemi: frio ? 1.1 : 1.35, sky: frio ? '#DDE8F4' : '#FFF6E8', ground: '#B8B0A0', key: frio ? '#E8F0FF' : '#FFF2DC' });
  c.add(new THREE.AmbientLight(frio ? '#E8F0FF' : '#FFF4E4', .45));
  const g = new THREE.Group(); c.add(g); const R = rng(77);
  g.add(plano(14, 16, toonTex(rep(pisoTex('ceramica', '#E9E5DC', '#D2CCBE'), 18, 20)), 0, 0, -1, -Math.PI / 2));
  const tetoM = toon('#F4F4F0'); g.add(plano(14, 16, tetoM, 0, 3.4, -1, Math.PI / 2));
  for (let i = 0; i < 6; i++) for (const x of [-3.2, 0, 3.2]) g.add(tm(new THREE.BoxGeometry(.3, .04, 1.4), emis('#FFFFF4', .9), { pos: [x, 3.37, -5.5 + i * 2] }));
  g.add(plano(14, 3.4, parede('#E8DCC4', 6, 2), 0, 1.7, -7)); g.add(plano(14, .5, toon('#2E8B4E'), 0, 3.1, -6.99));
  const tFundo = ctex(800, 100, (x, W, H) => { x.fillStyle = '#2E8B4E'; x.fillRect(0, 0, W, H); txt(x, 'SUPERMERCADO VITÓRIA', W / 2, H / 2 + 4, 62, '#F4F1EA'); }); g.add(plano(5, .6, toonTex(tFundo), 0, 3.1, -6.98));
  // gôndolas do corredor 7 (x = ±1.25) e das vizinhas (x = ±4.3)
  const latas = []; const produtos = { milho: [], tomate: [], ervilha: [], atum: [], salsicha: [] };
  const gondola = (gx, face, len = 10, z0 = -6, tiposF) => { const gr = new THREE.Group(); gr.position.set(gx, 0, z0 + len / 2); g.add(gr);
    gr.add(bx(.06, 2.0, len, '#C9CED6', 0, 1.0, 0, { out: .006 })); gr.add(bx(.66, .12, len, '#8E949C', 0, .06, 0)); gr.add(bx(.66, .06, len, '#B8BEC6', 0, 2.0, 0, { out: .005 }));
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) gr.add(bx(.3, .025, len, '#B8BEC6', s * .18, .14 + k * .4, 0, { out: .004 }));
    // etiquetas de preço amarelas
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) for (let j = 0; j < len / .8; j++) gr.add(bx(.004, .025, .07, j % 4 ? '#F2C230' : '#E2443A', s * .375, .14 + k * .4, -len / 2 + .4 + j * .8, { shadow: false }));
    const tipos = tiposF || ['milho', 'tomate', 'ervilha', 'atum', 'salsicha'];
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const tipo = tipos[(((k + (s > 0 ? 2 : 0) + Math.round(gx)) % tipos.length) + tipos.length) % tipos.length]; const n = Math.floor(len / .1);
      for (let j = 0; j < n; j++) { if (R() < .04) continue; for (let r = 0; r < 2; r++) produtos[tipo].push([gx + s * (.26 - r * .1), .155 + k * .4, z0 + .05 + j * .1]); } } return gr; };
  gondola(-1.25, 1); gondola(1.25, -1); gondola(-4.3, 1, 10, -6, ['atum', 'salsicha']); gondola(4.3, -1, 10, -6, ['tomate', 'ervilha']);
  for (const [k, P] of Object.entries(produtos)) latasInst(g, k, P);
  // cabeceiras das gôndolas com ofertas
  for (const x of [-1.25, 1.25]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.6, .5), toonTex(ctex(256, 210, (x2, W, H) => { x2.fillStyle = '#E2443A'; x2.fillRect(0, 0, W, H); txt(x2, 'OFERTA', W / 2, 50, 46, '#FFE08A'); txt(x2, 'R$ 3,99', W / 2, 140, 64, '#FFFFFF'); }))); p.position.set(x, 1.65, 4.02); g.add(p); }
  // placa verde pendurada
  const placa = placa7(); placa.position.set(0, 2.62, -.6); g.add(placa);
  // relógio digital na parede do fundo
  const relogio = relogioDigital(); relogio.position.set(0, 2.35, -6.93); g.add(relogio);
  // câmera de segurança no canto (olhando pro corredor)
  const camSeg = cameraSeg(); camSeg.position.set(1.0, 3.2, 3.6); camSeg.rotation.set(0, Math.PI, 0); camSeg.cabeca.rotation.x = -.35; camSeg.cabeca.rotation.y = -.15; g.add(camSeg);
  // caixa de latas (reposição) no chão
  const caixa = new THREE.Group(); caixa.add(rb(.5, .28, .36, '#C89A5A', 0, .14, 0, { r: .01, out: .006 })); caixa.add(bx(.5, .01, .2, '#B8884A', 0, .285, .09)); for (let i = 0; i < 6; i++) { const l = lata('milho'); l.position.set(-.16 + (i % 3) * .16, .2, -.07 + Math.floor(i / 3) * .12); caixa.add(l); }
  caixa.position.set(-.5, 0, .6); g.add(caixa);
  // fundo da loja (caixas registradoras ao longe, na frente do corredor)
  for (let i = 0; i < 4; i++) { const cx = new THREE.Group(); cx.position.set(-4.5 + i * 3, 0, 7.5); g.add(cx); cx.add(rb(1.8, .9, .7, '#3A3A44', 0, .45, 0, { out: .01 })); cx.add(cyl(.03, .03, 2, '#9EA6B0', -.7, 1, -.2, { seg: 6 })); const n = cyl(.13, .13, .07, '#E2443A', -.7, 2.05, -.2, { rot: [Math.PI / 2, 0, 0], seg: 14 }); n.material = emis('#E2443A', .7); cx.add(n); }
  g.add(plano(14, 3.4, parede('#E8DCC4', 6, 2), 0, 1.7, 9, 0, Math.PI));
  return { g, relogio, placa, camSeg, caixa, latas };
}

/** Fachada/entrada do Supermercado Vitória com porta automática de vidro. porta(k) abre 0..1. */
export function entradaMercado(c, o = {}) {
  const noite = o.noite; luzToon(c, { r: 14, pos: [6, 12, 10], ki: noite ? .3 : 1.4, hemi: noite ? .5 : 1.4, sky: noite ? '#4A5A8A' : '#BFE3F7' }); c.add(new THREE.AmbientLight('#FFFFFF', noite ? .25 : .4));
  ceu(c, noite ? [[0, '#141A3A'], [.5, '#3A3A6A'], [1, '#3A3A6A']] : [[0, '#6FB4EC'], [.5, '#CDEBF7'], [1, '#CDEBF7']]);
  const g = new THREE.Group(); c.add(g);
  g.add(plano(40, 30, toonTex(rep(pisoTex('ceramica', '#B8B4AA', '#A8A49A'), 30, 22)), 0, 0, 5, -Math.PI / 2));
  // prédio
  g.add(rb(16, 5.2, 8, '#F2EEE4', 0, 2.6, -4.2, { r: .05, out: .015 })); g.add(bx(16.2, .6, 8.2, '#2E8B4E', 0, 5.0, -4.2));
  const let_ = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.2), new THREE.MeshToonMaterial({ map: ctex(1024, 160, (x, W, H) => { x.fillStyle = '#2E8B4E'; x.fillRect(0, 0, W, H); txt(x, 'SUPERMERCADO', W * .3, H / 2 + 4, 64, '#F4F1EA'); txt(x, 'VITÓRIA', W * .8, H / 2 + 4, 78, '#F2C230'); }), emissive: '#FFFFFF', emissiveIntensity: noite ? .5 : .1 }));
  let_.material.emissiveMap = let_.material.map; let_.position.set(0, 4.3, -.18); g.add(let_);
  // vitrines e porta
  const vid = new THREE.MeshToonMaterial({ color: '#9ED0E8', transparent: true, opacity: .55 });
  for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.6), vid); v.position.set(s * 4.6, 1.5, -.19); g.add(v); }
  const fundoLoja = plano(15, 3, toonTex(ctex(1024, 200, (x, W, H) => { x.fillStyle = '#F4EAD6'; x.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { x.fillStyle = ['#E2443A', '#F2C230', '#3E7CC8', '#5AA84E'][i % 4]; x.fillRect(i * 26, 80, 20, 100); } })), 0, 1.5, -.6); g.add(fundoLoja);
  const portas = []; for (const s of [-1, 1]) { const p = new THREE.Group(); p.add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.4), vid)); p.add(bx(1.12, .06, .04, '#8E949C', 0, 1.2, 0)); p.add(bx(1.12, .06, .04, '#8E949C', 0, -1.2, 0)); p.add(bx(.06, 2.4, .04, '#8E949C', -s * .55, 0, 0)); p.position.set(s * .56, 1.25, -.12); g.add(p); portas.push(p); }
  g.add(bx(2.4, .12, .2, '#8E949C', 0, 2.52, -.12));
  const porta = (k) => portas.forEach((p, i) => { p.position.x = (i ? 1 : -1) * (.56 + k * 1.05); });
  // carrinhos e placa de oferta
  for (let i = 0; i < 3; i++) { const ca = carrinho(); ca.position.set(-6 + i * .5, 0, 1.4); ca.rotation.y = Math.PI / 2; g.add(ca); }
  return { g, porta };
}
/** Carrinho de compras simples. */
export function carrinho() { const g = new THREE.Group(); const m = '#9EA6B0'; g.add(rb(.5, .35, .8, m, 0, .65, 0, { r: .02, out: .004 })); g.add(rb(.46, .3, .76, '#C9CED6', 0, .67, 0, { r: .02 })); g.add(bx(.5, .03, .03, '#E2443A', 0, .95, -.45)); for (const [x, z] of [[-.2, -.3], [.2, -.3], [-.2, .3], [.2, .3]]) { g.add(bx(.02, .45, .02, m, x, .25, z)); g.add(cyl(.04, .04, .03, '#1A1A1E', x, .04, z, { rot: [0, 0, Math.PI / 2], seg: 10 })); } return g; }

/** Hortifrúti: bancada de frutas com bananas. */
export function hortifruti(c) {
  luzToon(c, { r: 8, pos: [2, 7, 4], ki: 1.25, hemi: 1.35 }); c.add(new THREE.AmbientLight('#FFF4E4', .45));
  const g = new THREE.Group(); c.add(g); g.add(plano(12, 12, toonTex(rep(pisoTex('ceramica', '#E9E5DC', '#D2CCBE'), 14, 14)), 0, 0, 0, -Math.PI / 2)); g.add(plano(12, 3.4, parede('#E8DCC4', 6, 2), 0, 1.7, -3));
  const bancada = (x, z, cor, fruta) => { const b = new THREE.Group(); b.position.set(x, 0, z); g.add(b); b.add(rb(1.4, .8, .9, '#8A5A36', 0, .4, 0, { out: .01 })); const tampo = rb(1.5, .1, 1.0, '#6A4226', 0, .85, 0); tampo.rotation.x = -.25; b.add(tampo);
    const R = rng(Math.round(x * 10)); for (let i = 0; i < 26; i++) { const f = fruta === 'banana' ? cacho(4, .05 + R() * .15) : sph(.06, cor, 0, 0, 0, { seg: 10, out: .004 }); f.position.set(-.55 + (i % 7) * .18, .95 + Math.floor(i / 7) * .05, .3 - Math.floor(i / 7) * .17); f.rotation.y = R() * 6; b.add(f); } return b; };
  const bananas = bancada(0, 0, '#F2C230', 'banana'); bancada(-1.8, -.2, '#E2443A'); bancada(1.8, -.2, '#F2862E');
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .4), toonTex(ctex(512, 128, (x, W, H) => { x.fillStyle = '#F2C230'; x.fillRect(0, 0, W, H); txt(x, 'HORTIFRÚTI', W / 2, H / 2, 72, '#2E8B4E'); }))); pl.position.set(0, 2.4, -2.95); g.add(pl);
  return { g, bananas };
}

// ===================================================================== SALINHA DO GERENTE / DAS CÂMERAS
/** Salinha apertada: mesa cheia de papel, monitor velho com a gravação, cadeira rasgada, calendário, gaveta.
 *  monitor.paint(key, fn) desenha a tela. luz do monitor: o.escura. */
export function salinha(c, o = {}) {
  const esc = o.escura; luzToon(c, { r: 5, pos: [1, 5, 3], ki: esc ? .18 : 1.0, hemi: esc ? .22 : 1.0, sky: '#FFF0D8' }); c.add(new THREE.AmbientLight(esc ? '#6A8AA0' : '#FFF0DC', esc ? .2 : .35));
  const g = new THREE.Group(); c.add(g); const W = 3.6, D = 3.2, H = 2.6; caixaSala(g, W, D, H, ['granilite', '#C8C2B4', '#8E8878'], '#C8CCB8', { rodape: '#6A6A5A', frente: false });
  const mesa = new THREE.Group(); mesa.position.set(0, 0, -1.0); g.add(mesa); mesa.add(rb(1.8, .06, .8, '#6A5040', 0, .76, 0, { out: .008 })); for (const [x, z] of [[-.84, -.34], [.84, -.34], [-.84, .34], [.84, .34]]) mesa.add(bx(.05, .76, .05, '#4A3A2E', x, .38, z));
  const gav = new THREE.Group(); gav.position.set(.55, .62, .38); mesa.add(gav); gav.add(rb(.5, .16, .05, '#7A5A46', 0, 0, 0, { out: .004 })); gav.add(bx(.1, .02, .03, '#C9A24A', 0, 0, .03));
  // papéis
  const R = rng(9); for (let i = 0; i < 9; i++) { const p = bx(.22, .004 + R() * .03, .3, '#F4F1EA', -.75 + R() * .5, .8, -.2 + R() * .3); p.rotation.y = R() - .5; mesa.add(p); }
  // monitor de tubo
  const mon = new THREE.Group(); mon.position.set(-.1, .79, -.15); mesa.add(mon); mon.add(rb(.62, .5, .5, '#C8C2B0', 0, .25, -.05, { r: .04, out: .008 })); mon.add(rb(.66, .52, .06, '#B8B2A0', 0, .27, .2, { r: .03, out: .006 }));
  const telaM = tela(.52, .4, 640); telaM.position.set(0, .27, .235); mon.add(telaM); const glow = new THREE.PointLight('#9ADFB8', esc ? 2.2 : .4, 3, 1.6); glow.position.set(0, .3, .6); mon.add(glow);
  // câmera de segurança no canto da sala
  const camS = cameraSeg(); camS.position.set(1.6, 2.5, -1.4); camS.rotation.y = -2.4; camS.cabeca.rotation.x = -.4; g.add(camS);
  // cadeira de couro rasgado
  const cad = new THREE.Group(); cad.position.set(-.1, 0, -.15); g.add(cad); cad.add(cyl(.03, .03, .4, '#2A2A30', 0, .2, 0, { seg: 8 })); cad.add(rb(.5, .1, .48, '#3A2620', 0, .46, 0, { out: .006 })); cad.add(rb(.48, .62, .08, '#3A2620', 0, .82, .24, { out: .006 }));
  cad.add(bx(.2, .01, .12, '#E8D8B0', .08, .515, -.05)); cad.add(bx(.12, .2, .01, '#E8D8B0', -.1, .9, .195));
  // calendário com as quartas circuladas e prateleira com pastas
  const cal = tela(.5, .62, 400, false); cal.position.set(-1.2, 1.55, -D / 2 + .01); g.add(cal);
  cal.paint('c', (x, w, h) => { x.fillStyle = '#F8F6F0'; x.fillRect(0, 0, w, h); x.fillStyle = '#C8302A'; x.fillRect(0, 0, w, 70); txt(x, 'NOVEMBRO', w / 2, 38, 36, '#FFF'); for (let i = 0; i < 35; i++) { const cx = 30 + (i % 7) * 55, cy = 110 + Math.floor(i / 7) * 80; txt(x, String(i + 1 <= 30 ? i + 1 : ''), cx, cy, 22, '#333', 700); if (i % 7 === 2 && i < 30) { x.strokeStyle = '#C8302A'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, 22, 0, 7); x.stroke(); } } });
  for (let i = 0; i < 8; i++) g.add(rb(.08, .32, .26, ['#2E6FB8', '#C8302A', '#5AA84E', '#F2C230'][i % 4], .6 + i * .1, 1.78, -D / 2 + .16, { r: .01, out: .004 })); g.add(bx(1.0, .03, .3, '#6A5040', 1.0, 1.6, -D / 2 + .16));
  const porta = new THREE.Group(); porta.position.set(W / 2 - .02, 0, .7); g.add(porta); for (const s of [-1, 1]) porta.add(bx(.08, 2.1, .08, '#8A7A6A', 0, 1.05, s * .44)); porta.add(bx(.08, .08, .96, '#8A7A6A', 0, 2.1, 0));
  return { g, monitor: telaM, gaveta: gav, cadeira: cad, glow, camS, mesa };
}

// ===================================================================== CASA DE DOIS CÔMODOS
/** Casa antiga: cozinha (x < 0) e sala (x > 0) juntas. TV velha com balde em cima, goteira do teto (gota anima com goteira(t)).
 *  Sem a parede da frente (z = +D/2) para a câmera entrar. o.noite, o.frio. */
export function casaAntiga(c, o = {}) {
  const noite = o.noite; luzToon(c, { r: 7, pos: [-3, 6, 4], ki: noite ? .3 : 1.1, hemi: noite ? .45 : 1.1, sky: noite ? '#6A6A9A' : '#FFF0D8', ground: '#7A6A5A', key: noite ? '#C8D2FF' : '#FFE6C0' });
  c.add(new THREE.AmbientLight(noite ? '#8A9AC8' : '#FFE8D0', noite ? .3 : .38));
  const g = new THREE.Group(); c.add(g); const W = 6.6, D = 4.2, H = 2.6;
  caixaSala(g, W, D, H, ['xadrez', '#C8B8A0', '#B04A3A'], '#D8CBB0', { rodape: '#7A5A40', frente: false, ladrilho: 1.2, teto: '#D8D0C0' });
  // mancha de umidade no teto e na parede
  const mancha = ctex(256, 256, (x) => { const r = x.createRadialGradient(128, 128, 10, 128, 128, 120); r.addColorStop(0, 'rgba(110,90,60,.55)'); r.addColorStop(.6, 'rgba(120,100,70,.3)'); r.addColorStop(1, 'rgba(120,100,70,0)'); x.fillStyle = r; x.fillRect(0, 0, 256, 256); });
  const mt = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); mt.rotation.x = Math.PI / 2; mt.position.set(1.6, H - .01, -1.55); g.add(mt);
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.4), new THREE.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); mp.position.set(1.6, H - .5, -D / 2 + .01); g.add(mp);
  // ---- cozinha (esquerda)
  const pia = M.bancadaPia(1.8); pia.position.set(-2.3, 0, -D / 2 + .32); g.add(pia); const fog = M.fogao(); fog.position.set(-1.1, 0, -D / 2 + .35); g.add(fog);
  const gel = M.geladeira(); gel.position.set(-W / 2 + .4, 0, -.6); gel.rotation.y = Math.PI / 2; g.add(gel);
  const mesa = M.mesaJantar(1.1, .75, '#B87A4A', 0); mesa.position.set(-1.7, 0, .5); g.add(mesa);
  const cadeiras = []; for (const [x, z, r] of [[-1.7, -.12, 0], [-1.7, 1.12, Math.PI], [-2.48, .5, Math.PI / 2], [-.92, .5, -Math.PI / 2]]) { const ca = M.cadeira('#9A6236'); ca.position.set(x, 0, z); ca.rotation.y = r; g.add(ca); cadeiras.push(ca); }
  // ---- sala (direita): sofá com capa, rack, TV velha, balde em cima
  const sofa = M.sofa(1.9, '#8A6A4A'); sofa.position.set(1.4, 0, 1.0); sofa.rotation.y = Math.PI; g.add(sofa);
  const capa = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .9), toonTex(ctex(256, 128, (x, w, h) => { x.fillStyle = '#C86A5A'; x.fillRect(0, 0, w, h); x.fillStyle = '#E8C8A0'; for (let i = 0; i < 8; i++) x.fillRect(i * 32, 0, 12, h); }))); capa.position.set(1.4, .75, 1.32); capa.rotation.x = -.25; capa.rotation.y = Math.PI; g.add(capa);
  const rack = M.rackTV(1.2, '#6A4A30'); rack.position.set(1.6, 0, -D / 2 + .3); g.add(rack);
  const tv = new THREE.Group(); tv.position.set(1.6, .55, -D / 2 + .38); g.add(tv); tv.add(rb(.72, .56, .5, '#3A3A40', 0, .28, 0, { r: .05, out: .008 })); const telaTV = tela(.54, .4, 320); telaTV.position.set(0, .3, .255); tv.add(telaTV);
  telaTV.paint('chiado0', (x, w, h) => { x.fillStyle = '#3A4A4A'; x.fillRect(0, 0, w, h); });
  const baldeG = new THREE.Group(); baldeG.position.set(0, .56, 0); tv.add(baldeG); baldeG.add(cyl(.14, .11, .22, '#2E8FD8', 0, .11, 0, { seg: 16, out: .005 })); const aguaB = cyl(.125, .125, .01, '#7ACBEA', 0, .12, 0, { seg: 16 }); baldeG.add(aguaB);
  for (let i = 0; i < 2; i++) { const a = new THREE.Mesh(new THREE.TorusGeometry(.04, .006, 6, 12), toon('#9AA4AE')); a.position.set(1.0 + i * .02, .95, -D / 2 + .02); g.add(a); }
  // gota
  const gota = sph(.022, '#9AD8F4', 0, 0, 0, { seg: 10 }); gota.material = new THREE.MeshToonMaterial({ color: '#9AD8F4', emissive: '#3A7A9A', emissiveIntensity: .3 }); gota.scale.set(.8, 1.2, .8); gota.position.set(1.6, H - .03, -D / 2 + .38); g.add(gota);
  const respingo = new THREE.Mesh(new THREE.RingGeometry(.02, .035, 16), new THREE.MeshBasicMaterial({ color: '#E0F4FF', transparent: true, depthWrite: false })); respingo.rotation.x = -Math.PI / 2; respingo.position.set(1.6, .55 + .56 + .125, -D / 2 + .38); g.add(respingo);
  const yTopo = H - .03, yAgua = .55 + .56 + .125; const per = o.per || 1.6;
  /** Anima a goteira (t em segundos). Devolve o instante da última batida (pro som). */
  const goteira = (t, f = 1) => { const ph = (t % per) / per; const cai = clamp01((ph - .55) / .35); gota.position.y = yTopo - (yTopo - yAgua) * cai * cai; gota.visible = ph < .9; gota.scale.set(.8, 1.2 + cai * .6, .8);
    const sp = clamp01((ph - .9) / .1); respingo.visible = ph >= .9; respingo.scale.setScalar(1 + sp * 2.4); respingo.material.opacity = (1 - sp) * f; };
  // porta da rua (esquerda, parede lateral) com batente
  const porta = new THREE.Group(); porta.position.set(-W / 2 + .03, 0, 1.3); g.add(porta); for (const s of [-1, 1]) porta.add(bx(.08, 2.1, .08, '#7A5A40', 0, 1.05, s * .44)); porta.add(bx(.08, .08, .96, '#7A5A40', 0, 2.1, 0));
  const folha = new THREE.Group(); folha.position.set(0, 0, -.42); porta.add(folha); folha.add(bx(.04, 2.0, .82, '#5A7A9A', 0, 1.0, .41, { out: .005 })); folha.add(sph(.025, '#C9A030', .04, 1.0, .74, { seg: 8 }));
  const abrePorta = (k) => { folha.rotation.y = k * 1.5; };
  // lâmpada pendurada
  const lamp = new THREE.Group(); lamp.position.set(-.3, H, 0); g.add(lamp); lamp.add(bx(.008, .4, .008, '#2A2A30', 0, -.2, 0)); const bulbo = sph(.05, '#FFF4C8', 0, -.42, 0, { seg: 10 }); bulbo.material = emis('#FFF4C8', noite ? 1.5 : .6); lamp.add(bulbo);
  if (noite) { const pl = new THREE.PointLight('#FFE0A0', 2.2, 7, 1.4); pl.position.set(-.3, H - .5, 0); c.add(pl); }
  return { g, tv, telaTV, balde: baldeG, gota, goteira, mesa, cadeiras, sofa, porta, abrePorta, W, D, H, yAgua, xTV: 1.6, zTV: -D / 2 + .38 };
}
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// ===================================================================== MANSÃO
/** Sala da mansão: piso de mármore, pé-direito alto, lustre, sofás brancos, janelões para a piscina. o.festa, o.noite, o.vazia. */
export function mansaoSala(c, o = {}) {
  const noite = o.noite; luzToon(c, { r: 12, pos: [5, 10, 6], ki: noite ? .5 : 1.4, hemi: noite ? .6 : 1.4, sky: noite ? '#5A5A8A' : '#FFF8E8', key: '#FFE8C0' });
  c.add(new THREE.AmbientLight(noite ? '#B8A8E8' : '#FFF4E0', noite ? .35 : .45));
  const g = new THREE.Group(); c.add(g); const W = 12, D = 10, H = 5;
  const marm = ctex(256, 256, (x) => { x.fillStyle = '#F4F0E8'; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(180,170,150,.5)'; x.lineWidth = 2; const R = rng(3); for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(R() * 256, 0); for (let k = 0; k < 6; k++) x.lineTo(R() * 256, k * 50); x.stroke(); } x.strokeStyle = '#D8C8A0'; x.lineWidth = 3; x.strokeRect(0, 0, 256, 256); });
  g.add(plano(W, D, toonTex(rep(marm, 6, 5)), 0, 0, 0, -Math.PI / 2));
  const pm = parede('#F2EAD8', 5, 2); g.add(plano(W, H, pm, -0, H / 2, -D / 2)); g.add(plano(D, H, pm, -W / 2, H / 2, 0, 0, Math.PI / 2));
  g.add(plano(W, D, toon('#FAF6EE'), 0, H, 0, Math.PI / 2));
  // janelões (parede da direita) com a piscina lá fora
  const fora = ctex(512, 256, (x, w, h) => { const gg = x.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, noite ? '#1A2050' : '#7EC4F0'); gg.addColorStop(.55, noite ? '#3A3A70' : '#CFEAF7'); gg.addColorStop(.56, noite ? '#1E5A7A' : '#3FB4E0'); gg.addColorStop(1, noite ? '#123A5A' : '#2A94C8'); x.fillStyle = gg; x.fillRect(0, 0, w, h);
    x.fillStyle = noite ? '#2A4A2A' : '#4E9A4A'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(i * 60 + 20, h * .55, 30, Math.PI, 0); x.fill(); } x.fillStyle = '#FFFFFF55'; for (let i = 0; i < 20; i++) x.fillRect((i * 97) % w, h * .62 + (i * 31) % 80, 30, 3); });
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(D, H), new THREE.MeshBasicMaterial({ map: fora, toneMapped: false })); jan.position.set(W / 2, H / 2, 0); jan.rotation.y = -Math.PI / 2; g.add(jan);
  for (let i = 0; i <= 5; i++) g.add(bx(.08, H, .08, '#E8E2D6', W / 2 - .05, H / 2, -D / 2 + i * D / 5)); g.add(bx(.08, .08, D, '#E8E2D6', W / 2 - .05, H * .62, 0));
  // detalhes dourados: rodapé, moldura
  g.add(bx(W, .14, .03, '#D8B048', 0, .07, -D / 2 + .02)); g.add(bx(.03, .14, D, '#D8B048', -W / 2 + .02, .07, 0)); g.add(bx(W, .1, .03, '#D8B048', 0, H - .4, -D / 2 + .02));
  // lustre de cristal
  const lustre = new THREE.Group(); lustre.position.set(0, H - .2, 0); g.add(lustre); lustre.add(cyl(.01, .01, .8, '#D8B048', 0, -.4, 0, { seg: 6 }));
  for (let k = 0; k < 3; k++) for (let i = 0; i < 10 + k * 4; i++) { const a = i / (10 + k * 4) * 6.283, r = .35 + k * .22; const cr = sph(.035, '#EAF6FF', Math.cos(a) * r, -.9 - k * .18, Math.sin(a) * r, { seg: 6 }); cr.material = emis('#FFF8E0', .8); lustre.add(cr); }
  if (o.lustreLuz !== false) { const pl = new THREE.PointLight('#FFEFC8', noite ? 4 : 1.5, 12, 1.3); pl.position.set(0, H - 1.4, 0); c.add(pl); }
  // sofás brancos em U, mesa de centro de vidro, tapete
  const tap = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.4), toon('#D8C8A8')); tap.rotation.x = -Math.PI / 2; tap.position.set(-1.2, .006, .6); g.add(tap);
  const sofas = []; for (const [x, z, r, w] of [[-1.2, -1.0, 0, 3.0], [-3.3, .6, Math.PI / 2, 2.4], [-1.2, 2.2, Math.PI, 3.0]]) { const s = M.sofa(w, '#F4F1EA'); s.position.set(x, 0, z); s.rotation.y = r; g.add(s); sofas.push(s); }
  g.add(rb(1.4, .06, .8, '#BFE4F0', -1.2, .4, .6, { out: .006 })); for (const [x, z] of [[-1.8, .3], [-.6, .3], [-1.8, .9], [-.6, .9]]) g.add(bx(.04, .38, .04, '#D8B048', x, .19, z));
  // quadro dourado e escultura
  g.add(rb(2.4, 1.5, .06, '#D8B048', -1.2, 2.8, -D / 2 + .05, { out: .008 })); g.add(plano(2.2, 1.3, toonTex(ctex(256, 160, (x, w, h) => { x.fillStyle = '#1A2A4A'; x.fillRect(0, 0, w, h); x.fillStyle = '#E8B828'; x.beginPath(); x.arc(w * .4, h * .5, 40, 0, 7); x.fill(); x.fillStyle = '#C8302A'; x.fillRect(w * .6, h * .2, 40, 90); })), -1.2, 2.8, -D / 2 + .09));
  for (let i = 0; i < 2; i++) { const p = M.planta(1.8, i + 2); p.position.set(-W / 2 + .6, 0, -D / 2 + .6 + i * 8.6); g.add(p); }
  // escada (lado esquerdo do fundo) e portas para os quartos (corredor de portas)
  for (let i = 0; i < 12; i++) g.add(rb(1.4, .2, .34, '#F4F0E8', 4.6, .1 + i * .2, -1.2 - i * .3, { out: .004 }));
  return { g, lustre, sofas, W, D, H };
}
/** Corredor da mansão: muitas portas brancas iguais (quartos que ele nunca entrou). portas[i].abre(k). */
export function corredorMansao(c, o = {}) {
  luzToon(c, { r: 10, pos: [3, 8, 6], ki: 1.2, hemi: 1.3 }); c.add(new THREE.AmbientLight('#FFF4E0', .45));
  const g = new THREE.Group(); c.add(g); const W = 3.2, L = 18, H = 3.4;
  g.add(plano(W, L, toonTex(rep(pisoTex('madeira', '#C8A070', '#B88E5E'), 3, 16)), 0, 0, -L / 2 + 2, -Math.PI / 2)); g.add(plano(W, L, toon('#FAF6EE'), 0, H, -L / 2 + 2, Math.PI / 2));
  const pm = parede('#F2EAD8', 8, 2); for (const s of [-1, 1]) g.add(plano(L, H, pm, s * W / 2, H / 2, -L / 2 + 2, 0, -s * Math.PI / 2)); g.add(plano(W, H, pm, 0, H / 2, -L + 2));
  const portas = []; for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * (W / 2 - .02), 0, 1 - i * 2.4); p.rotation.y = -s * Math.PI / 2; g.add(p);
    p.add(bx(1.04, .08, .06, '#D8B048', 0, 2.24, 0)); for (const q of [-1, 1]) p.add(bx(.06, 2.24, .06, '#D8B048', q * .52, 1.12, 0)); const f = new THREE.Group(); f.position.set(-.48, 0, 0); p.add(f); f.add(bx(.96, 2.2, .04, '#F8F6F0', .48, 1.1, 0, { out: .004 })); f.add(sph(.03, '#D8B048', .85, 1.05, .04, { seg: 8 }));
    const escuro = plano(.96, 2.2, toon('#2A2A30'), 0, 1.1, -.01); p.add(escuro); p.abre = (k) => { f.rotation.y = k * 1.4; }; portas.push(p); }
  for (let i = 0; i < 6; i++) { const l = sph(.12, '#FFF4C8', 0, H - .15, -i * 3, { seg: 10 }); l.material = emis('#FFF4C8', .9); g.add(l); }
  return { g, portas };
}
/** Área da piscina (festa): deck, piscina azul brilhante, luzinhas, caixa de som. o.noite. */
export function piscina(c, o = {}) {
  const noite = o.noite; luzToon(c, { r: 14, pos: [6, 12, 8], ki: noite ? .35 : 1.5, hemi: noite ? .5 : 1.5, sky: noite ? '#3A3A7A' : '#BFE3F7' }); c.add(new THREE.AmbientLight(noite ? '#9A8AE8' : '#FFFFFF', noite ? .35 : .4));
  ceu(c, noite ? [[0, '#0E1236'], [.5, '#3A2A6A'], [1, '#6A3A7A']] : [[0, '#4FA4EA'], [.5, '#BFE3F7'], [1, '#DFF2FA']]);
  const g = new THREE.Group(); c.add(g);
  g.add(plano(30, 24, toonTex(rep(pisoTex('madeira', '#C8A070', '#B88E5E'), 22, 18)), 0, 0, 0, -Math.PI / 2));
  const aguaM = new THREE.MeshToonMaterial({ map: rep(agua(), 3, 2), emissive: noite ? '#1A6A9A' : '#2A8AC0', emissiveIntensity: noite ? .9 : .35 }); const ag = plano(8, 4, aguaM, 0, .02, -1, -Math.PI / 2); g.add(ag);
  for (const [x, z, w, d] of [[0, -3.1, 8.4, .2], [0, 1.1, 8.4, .2], [-4.1, -1, .2, 4.2], [4.1, -1, .2, 4.2]]) g.add(bx(w, .06, d, '#F4F1EA', x, .03, z));
  if (noite) { const pl = new THREE.PointLight('#3AB4FF', 3, 8, 1.2); pl.position.set(0, .3, -1); c.add(pl); }
  // casa ao fundo (fachada de vidro)
  g.add(rb(16, 7, 6, '#F4F1EA', 0, 3.5, -9, { r: .05, out: .015 })); for (let i = 0; i < 6; i++) g.add(plano(2.2, 2.6, emis(noite ? '#FFD88A' : '#9ED0E8', noite ? .8 : .1), -6.2 + i * 2.5, 1.6, -5.98)); for (let i = 0; i < 6; i++) g.add(plano(2.2, 2.2, emis(noite ? '#FFD88A' : '#9ED0E8', noite ? .7 : .1), -6.2 + i * 2.5, 5, -5.98));
  // luzinhas de festa
  const luzes = []; for (let k = 0; k < 3; k++) for (let i = 0; i < 18; i++) { const x = -8 + i * .95, z = -5 + k * 3.5; const l = sph(.05, '#FFF', x, 3.0 - Math.sin(i / 17 * Math.PI) * .5, z, { seg: 6 }); const cor = ['#FF5A8A', '#FFD84A', '#5AE0FF', '#8AFF7A'][(i + k) % 4]; l.material = emis(cor, 1.4); g.add(l); luzes.push(l); }
  // espreguiçadeiras, guarda-sol, caixa de som
  for (let i = 0; i < 4; i++) { const e = new THREE.Group(); e.position.set(-5 + i * 3.2, 0, 2.6); g.add(e); e.add(rb(.6, .12, 1.7, '#F4F1EA', 0, .3, 0, { out: .006 })); const enc = rb(.6, .1, .6, '#F4F1EA', 0, .5, -.7); enc.rotation.x = .7; e.add(enc); }
  const som = new THREE.Group(); som.position.set(5.6, 0, -2.5); g.add(som); som.add(rb(.6, 1.2, .5, '#1A1A1E', 0, .6, 0, { out: .008 })); for (const y of [.35, .85]) som.add(cyl(.18, .18, .02, '#3A3A44', 0, y, .26, { rot: [Math.PI / 2, 0, 0], seg: 18 }));
  return { g, agua: ag, luzes, som, anima: (t) => { aguaM.map.offset.set(Math.sin(t * .4) * .05, t * .02); luzes.forEach((l, i) => l.material.emissiveIntensity = 1 + .6 * Math.sin(t * 6 + i)); } };
}
/** Fachada da mansão (de madrugada ou de dia): portão, porta dupla, campainha, janelas. o.policia: luzes de sirene piscando. */
export function mansaoFachada(c, o = {}) {
  const mad = o.madrugada; luzToon(c, { r: 16, pos: [-6, 12, 10], ki: mad ? .25 : 1.4, hemi: mad ? .4 : 1.4, sky: mad ? '#3A4A8A' : '#BFE3F7', key: mad ? '#A8B8FF' : '#FFF0D8' }); c.add(new THREE.AmbientLight(mad ? '#6A7AC0' : '#FFFFFF', mad ? .3 : .4));
  ceu(c, mad ? [[0, '#141A3A'], [.5, '#3A4A8A'], [1, '#8A7AA8']] : [[0, '#4FA4EA'], [.5, '#BFE3F7'], [1, '#DFF2FA']]);
  const g = new THREE.Group(); c.add(g);
  g.add(plano(40, 30, toonTex(rep(pisoTex('granilite', '#D8D4CA', '#A8A49A'), 24, 18)), 0, 0, 4, -Math.PI / 2)); const gr = plano(40, 10, toon('#5A9A4A'), 0, .005, -10, -Math.PI / 2); g.add(gr);
  g.add(rb(14, 4, 7, '#F4F1EA', 0, 2, -5, { r: .04, out: .015 })); g.add(rb(9, 3.4, 6, '#F4F1EA', -1.5, 5.7, -5.4, { r: .04, out: .015 })); g.add(bx(14.4, .2, 7.4, '#D8B048', 0, 4.05, -5));
  const janM = emis(mad ? '#2A3A6A' : '#9ED0E8', mad ? .2 : .1); for (let i = 0; i < 4; i++) { g.add(plano(1.8, 2.2, janM, -5.5 + i * 2.6 + (i > 1 ? 3 : 0), 1.8, -1.48)); g.add(plano(1.6, 1.8, janM, -4.8 + i * 2.2, 5.6, -2.38)); }
  const porta = new THREE.Group(); porta.position.set(0, 0, -1.45); g.add(porta); porta.add(bx(2.4, 3.0, .1, '#D8B048', 0, 1.5, -.05)); const folhas = []; for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * 1.1, 0, .02); porta.add(f); f.add(bx(1.08, 2.8, .06, '#3A2A1E', -s * .54, 1.4, 0, { out: .006 })); f.add(bx(.04, .6, .06, '#D8B048', -s * .95, 1.4, .05)); folhas.push(f); }
  const abre = (k) => folhas.forEach((f, i) => { f.rotation.y = (i ? 1 : -1) * k * 1.4; });
  // campainha (com botão que afunda) ao lado da porta
  const camp = new THREE.Group(); camp.position.set(1.5, 1.35, -1.38); g.add(camp); camp.add(rb(.14, .22, .03, '#2A2A30', 0, 0, 0, { r: .01, out: .003 })); const botao = cyl(.025, .025, .02, '#F2C230', 0, -.04, .02, { rot: [Math.PI / 2, 0, 0], seg: 14 }); botao.material = emis('#F2C230', .6); camp.add(botao); const lente = sph(.018, '#1A1A1E', 0, .06, .02, { seg: 8 }); camp.add(lente);
  // portão e muro
  for (const s of [-1, 1]) g.add(rb(6, 2, .3, '#E8E2D6', s * 5.5, 1, 4, { out: .01 })); const portao = new THREE.Group(); portao.position.set(0, 0, 4); g.add(portao); for (let i = 0; i < 16; i++) portao.add(bx(.04, 2.0, .04, '#D8B048', -2.4 + i * .32, 1.0, 0)); portao.add(bx(5, .08, .06, '#D8B048', 0, 1.95, 0)); portao.add(bx(5, .08, .06, '#D8B048', 0, .1, 0));
  // sirene (luzes vermelha e azul que se alternam)
  const sir = []; if (o.policia) for (const [cor, x] of [['#FF2A2A', -3], ['#2A6AFF', 3]]) { const l = new THREE.PointLight(cor, 0, 14, 1.2); l.position.set(x, 1.5, 7); c.add(l); sir.push(l); }
  const sirene = (t, f = 1) => sir.forEach((l, i) => { l.intensity = f * 9 * Math.max(0, Math.sin(t * 9 + i * Math.PI)) ** 2; });
  return { g, porta, abre, camp, botao, portao, sirene };
}

// ===================================================================== VELÓRIO
/** Salão de velório: flores brancas, caixão fechado ao fundo, cadeiras, paredes sem nenhum porta-retrato. */
export function velorio(c, o = {}) {
  luzToon(c, { r: 9, pos: [2, 7, 5], ki: .85, hemi: .8, sky: '#E8E4F0', ground: '#4A4A50', key: '#F4F0FF' }); c.add(new THREE.AmbientLight('#C8C8E0', .35));
  const g = new THREE.Group(); c.add(g); const W = 9, D = 10, H = 3.6; caixaSala(g, W, D, H, ['granilite', '#B8B4AE', '#7A7670'], '#CFC9C0', { rodape: '#5A5650', frente: false, teto: '#D8D4CC' });
  const caixao = new THREE.Group(); caixao.position.set(0, 0, -3.6); g.add(caixao); caixao.add(rb(1.0, .7, .5, '#5A5A60', 0, .35, 0, { out: .008 })); caixao.add(rb(.9, .46, 2.1, '#3A2418', 0, .93, 0, { r: .04, out: .01 })); const tampa = rb(.94, .14, 2.14, '#4A2E1E', 0, 1.2, 0, { r: .05, out: .01 }); caixao.add(tampa); caixao.add(bx(.06, .015, 2.0, '#C9A24A', -.46, 1.1, 0)); caixao.add(bx(.06, .015, 2.0, '#C9A24A', .46, 1.1, 0));
  caixao.rotation.y = Math.PI / 2; caixao.tampa = tampa;
  const flor = (x, z, s = 1) => { const f = new THREE.Group(); f.position.set(x, 0, z); g.add(f); f.add(cyl(.18 * s, .14 * s, .5 * s, '#E8E4DC', 0, .25 * s, 0, { seg: 12, out: .004 })); const R = rng(Math.round(x * 7 + z * 3)); for (let i = 0; i < 16; i++) { const p = sph(.07 * s, i % 4 ? '#FAFAF6' : '#E8F0E0', (R() - .5) * .4 * s, (.6 + R() * .35) * s, (R() - .5) * .4 * s, { seg: 8, out: .003 }); f.add(p); } for (let i = 0; i < 6; i++) f.add(sph(.05 * s, '#5A8A4A', (R() - .5) * .45 * s, .55 * s, (R() - .5) * .45 * s, { seg: 6 })); return f; };
  for (const [x, z] of [[-1.4, -3.6], [1.4, -3.6], [-2.4, -4.3], [2.4, -4.3], [0, -4.6]]) flor(x, z, 1.4); for (let i = 0; i < 9; i++) { const p = sph(.07, '#FAFAF6', -.4 + (i % 3) * .4, 1.33, -3.6 + Math.floor(i / 3) * .3 - .3, { seg: 8, out: .003 }); g.add(p); }
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { if (i === 2 || i === 3) continue; const ca = M.cadeira('#4A3A30'); ca.position.set(-3 + i * 1.2, 0, -.5 + r * 1.3); ca.rotation.y = Math.PI; g.add(ca); }
  // castiçais
  for (const s of [-1, 1]) { const ca = new THREE.Group(); ca.position.set(s * .9, 0, -2.6); g.add(ca); ca.add(cyl(.02, .04, 1.3, '#C9A24A', 0, .65, 0, { seg: 8 })); const ch = sph(.03, '#FFB84A', 0, 1.42, 0, { seg: 8 }); ch.material = emis('#FFB84A', 1.5); ca.add(ch); ca.add(cyl(.025, .025, .14, '#F4F1EA', 0, 1.33, 0, { seg: 8 })); }
  // parede com marcas de quadro tirado (nenhum porta-retrato)
  for (let i = 0; i < 3; i++) { const m = plano(.5, .6, toon('#C4BEB4'), -3 + i * 3, 2.1, -D / 2 + .01); g.add(m); }
  return { g, caixao };
}

// ===================================================================== HOSPITAL, DELEGACIA, ESCRITÓRIO, COBERTURA, APARTAMENTO, GARAGEM
/** Quarto particular de hospital enorme e vazio, com cadeira de visita intocada. */
export function quartoHospital(c) {
  luzToon(c, { r: 8, pos: [3, 7, 4], ki: .9, hemi: 1.0, sky: '#E8F4FF' }); c.add(new THREE.AmbientLight('#E0ECF8', .4));
  const g = new THREE.Group(); c.add(g); caixaSala(g, 8, 7, 3, ['ceramica', '#EEF2F4', '#D4DCE2'], '#E4ECF0', { frente: false, rodape: '#9AA8B4' });
  const cama = new THREE.Group(); cama.position.set(-1.5, 0, -1.6); g.add(cama); cama.add(rb(1.0, .5, 2.1, '#C9CED6', 0, .4, 0, { out: .008 })); cama.add(rb(.96, .14, 2.0, '#F8FAFC', 0, .72, 0, { out: .006 })); cama.add(rb(.6, .12, .35, '#F4F6F8', 0, .84, -.75)); cama.add(rb(1.0, .7, .06, '#9AA8B4', 0, .75, -1.05));
  const mon = new THREE.Group(); mon.position.set(-2.4, 1.5, -2.4); g.add(mon); mon.add(rb(.5, .36, .1, '#3A3A44', 0, 0, 0, { out: .005 })); const tm_ = tela(.44, .3, 256); tm_.position.z = .052; mon.add(tm_); tm_.paint('m', (x, w, h) => { x.fillStyle = '#0A0E0A'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3AFF6A'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke(); });
  const cad = M.poltrona('#7A8A9A'); cad.position.set(1.4, 0, -1.2); cad.rotation.y = -.6; g.add(cad);
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshBasicMaterial({ color: '#C8DCF0' })); jan.position.set(1.8, 1.7, -3.49); g.add(jan);
  return { g, monitor: tm_ };
}
/** Escritório de advocacia (Ricardo assinando a ação). */
export function escritorioAdv(c, o = {}) {
  luzToon(c, { r: 8, pos: [3, 7, 4], ki: 1.0, hemi: 1.0, sky: '#FFF0D8' }); c.add(new THREE.AmbientLight('#FFE8D0', .38));
  const g = new THREE.Group(); c.add(g); caixaSala(g, 7, 6, 3, ['madeira', '#6A4A30', '#5A3E28'], '#4A3A30', { frente: false, rodape: '#2A1E16', teto: '#3A2E26' });
  for (let i = 0; i < 2; i++) { const e = M.estante(2, 2.4, '#4A3020', 5 + i); e.position.set(-2 + i * 2.2, 0, -2.8); g.add(e); }
  const mesa = new THREE.Group(); mesa.position.set(0, 0, -.6); g.add(mesa); mesa.add(rb(2.0, .08, .9, '#3A2418', 0, .76, 0, { out: .008 })); mesa.add(rb(1.9, .7, .8, '#2A1A10', 0, .38, -.05)); mesa.add(bx(.8, .005, .56, '#2A5A3A', 0, .805, 0));
  const lamp = new THREE.Group(); lamp.position.set(.7, .8, -.2); mesa.add(lamp); lamp.add(cyl(.01, .01, .35, '#C9A24A', 0, .17, 0, { seg: 6 })); const cup = cyl(.06, .12, .12, '#2A6A4A', 0, .38, 0, { seg: 14 }); lamp.add(cup); const pl = new THREE.PointLight('#FFE0A0', 1.6, 4, 1.5); pl.position.set(.7, 1.1, -.6); c.add(pl);
  return { g, mesa };
}
/** Frente da delegacia com escada (Ricardo descendo). */
export function delegacia(c) {
  luzToon(c, { r: 16, pos: [-6, 12, 10], ki: 1.2, hemi: 1.2, sky: '#C8D8E8' }); c.add(new THREE.AmbientLight('#FFFFFF', .35)); ceu(c, [[0, '#7A9ABA'], [.5, '#C8D8E8'], [1, '#E8EEF2']]);
  const g = new THREE.Group(); c.add(g); g.add(plano(40, 30, toonTex(rep(pisoTex('ceramica', '#A8A49A', '#989488'), 28, 20)), 0, 0, 4, -Math.PI / 2));
  g.add(rb(14, 6, 6, '#C8C2B4', 0, 3 + 1.2, -6, { r: .04, out: .015 })); for (let i = 0; i < 6; i++) g.add(rb(7 - i * .2, .2, .5, '#B8B2A4', 0, .1 + i * .2, -1.2 - i * .5 + 1.5, { out: .006 }));
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(5, .8), toonTex(ctex(800, 128, (x, W, H) => { x.fillStyle = '#1E2A4A'; x.fillRect(0, 0, W, H); txt(x, 'DELEGACIA DE POLÍCIA', W / 2, H / 2 + 4, 64, '#F4F1EA'); }))); pl.position.set(0, 5.6, -2.98); g.add(pl);
  for (let i = 0; i < 4; i++) g.add(cyl(.22, .22, 4, '#E8E2D6', -3 + i * 2, 3.2, -3.2, { seg: 14, out: .008 }));
  return { g, yDegrau: (i) => .2 + i * .2, zDegrau: (i) => .3 - i * .5 };
}
/** Cobertura do Ricardo: sala enorme e vazia de noite, janelão com a cidade iluminada. */
export function cobertura(c) {
  luzToon(c, { r: 10, pos: [3, 8, 6], ki: .25, hemi: .35, sky: '#3A3A6A' }); c.add(new THREE.AmbientLight('#6A7AB8', .3));
  const g = new THREE.Group(); c.add(g); g.add(plano(12, 10, toonTex(rep(pisoTex('granilite', '#3A3A40', '#2A2A30'), 8, 7)), 0, 0, 0, -Math.PI / 2));
  const cid = ctex(1024, 400, (x, w, h) => { const gg = x.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, '#0A0E2A'); gg.addColorStop(1, '#2A2A5A'); x.fillStyle = gg; x.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 40; i++) { const bw = 20 + R() * 40, bh = 80 + R() * 250, bx0 = R() * w; x.fillStyle = '#12142A'; x.fillRect(bx0, h - bh, bw, bh); x.fillStyle = '#FFD88A'; for (let k = 0; k < 30; k++) if (R() < .5) x.fillRect(bx0 + 4 + (k % 4) * (bw / 4.5), h - bh + 8 + Math.floor(k / 4) * 14, 4, 6); } });
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(12, 4), new THREE.MeshBasicMaterial({ map: cid, toneMapped: false })); jan.position.set(0, 2, -5); g.add(jan); for (let i = 0; i <= 6; i++) g.add(bx(.05, 4, .05, '#1A1A20', -6 + i * 2, 2, -4.97));
  g.add(plano(12, 10, toon('#1A1A22'), 0, 4, 0, Math.PI / 2)); const s = M.sofa(2.4, '#2A2A30'); s.position.set(2.5, 0, 1); s.rotation.y = Math.PI; g.add(s);
  return { g };
}
/** Apartamento novo do Tiago: porta, banheiro com pia. */
export function apartamento(c) {
  luzToon(c, { r: 7, pos: [2, 6, 4], ki: 1.2, hemi: 1.3 }); c.add(new THREE.AmbientLight('#FFF4E4', .45));
  const g = new THREE.Group(); c.add(g); caixaSala(g, 4, 3.6, 2.6, ['ceramica', '#F4F1EA', '#DCD8D0'], '#E8F0F4', { frente: false, rodape: '#B8C0C8' });
  const az = plano(4, 1.4, toonTex(rep(azulejo('#F4F8FA', '#DCEAF2', '#7FB2C8'), 6, 2)), 0, .7, -1.79); g.add(az);
  const pia = M.pia(true); pia.position.set(0, 0, -1.55); g.add(pia); const vs = M.vaso(); vs.position.set(-1.2, 0, -1.4); g.add(vs); const bx_ = M.box(1, 1); bx_.position.set(1.4, 0, -1.25); g.add(bx_);
  return { g, pia };
}
/** Garagem com o carro esportivo dos sonhos. */
export function garagem(c, o = {}) {
  luzToon(c, { r: 9, pos: [3, 7, 5], ki: 1.0, hemi: 1.1 }); c.add(new THREE.AmbientLight('#FFF0DC', .4));
  const g = new THREE.Group(); c.add(g); caixaSala(g, 8, 7, 3.2, ['granilite', '#4A4A52', '#2A2A30'], '#D8D4CC', { frente: false, rodape: '#3A3A40' });
  const carro = M.carro('#E2302A', 8); carro.scale.set(1.15, .82, 1.2); carro.position.set(0, 0, -.6); g.add(carro);
  for (let i = 0; i < 3; i++) { const l = tm(new THREE.BoxGeometry(1.6, .04, .2), emis('#FFFFF4', 1), { pos: [-2.5 + i * 2.5, 3.15, -.5] }); g.add(l); }
  const pl = new THREE.PointLight('#FFFFFF', 1.5, 8, 1.4); pl.position.set(0, 2.8, 0); c.add(pl);
  return { g, carro };
}
/** Estúdio de TV com plateia e câmeras. */
export function estudioTV(c) {
  luzToon(c, { r: 10, pos: [0, 8, 6], ki: 1.3, hemi: 1.0, sky: '#E8E0FF' }); c.add(new THREE.AmbientLight('#E8E0FF', .35));
  const g = new THREE.Group(); c.add(g); g.add(plano(16, 12, toon('#2A1E4A'), 0, 0, 0, -Math.PI / 2));
  const fundo = plano(10, 4, toonTex(ctex(1024, 400, (x, w, h) => { const gg = x.createLinearGradient(0, 0, w, h); gg.addColorStop(0, '#6A2AE8'); gg.addColorStop(1, '#E82A8A'); x.fillStyle = gg; x.fillRect(0, 0, w, h); x.strokeStyle = '#FFFFFF33'; x.lineWidth = 6; for (let i = 0; i < 20; i++) { x.beginPath(); x.arc(w / 2, h * 1.2, 80 + i * 40, Math.PI, 0); x.stroke(); } txt(x, 'PROGRAMA DA TARDE', w / 2, h * .2, 64, '#FFFFFF'); })), 0, 2, -3); g.add(fundo);
  const palco = rb(7, .3, 4, '#3A2A6A', 0, .15, -1, { out: .01 }); g.add(palco);
  for (const s of [-1, 1]) { const p = M.poltrona('#E8E2D6'); p.position.set(s * .9, .3, -1.2); p.rotation.y = -s * .4; g.add(p); }
  const plateia = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) plateia.push([-4 + i * 1, 3.2 + r * 1.1, r]);
  const holofotes = []; for (const s of [-1, 1]) { const h = new THREE.SpotLight('#FFF4E0', 6, 16, .5, .4, 1.2); h.position.set(s * 4, 6, 4); h.target.position.set(0, .6, -1); c.add(h, h.target); holofotes.push(h); }
  return { g, plateia };
}
