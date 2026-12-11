// O museu de Peirópolis (genérico, sem logo real): fachada com réplica de esqueleto, salão com a vitrine do Uberabatitan
// e a ÚLTIMA SALA, escura, com a pedra dentro da caixa de vidro (com uma fresta atrás).
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex, luzToon } from './motor/toon.js';
import { piso as pisoTex, reboco, terra, grama, repetir } from '../../../mundo/cidade/texturas.js';
import { arvore, arbusto } from '../../../mundo/cidade/natureza.js';
import * as M from '../../../mundo/cidade/moveis.js';
import { pedra, plaquinhaPedra, plaquinhaTitan, desenhaTitan } from './vt_pedra.js';
import { ceu } from './lugares2.js';
import { sprite } from './efeitos.js';

const plano = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; return m; };
const parede = (cor, a = 1, b = 1) => toonTex(repetir(reboco(cor), a, b));
const OSSO = '#E6D8B8', OSSO2 = '#CDBE98';

/** Réplica de esqueleto de titanossauro (ossos cor de marfim). Comprimento ~ 12 m na escala 1. */
export function esqueleto(o = {}) {
  const g = new THREE.Group(); const s = o.escala || 1;
  const vert = (x, y, z, r) => { const v = new THREE.Group(); v.position.set(x, y, z); v.add(rb(r * 1.4, r * 1.1, r * 1.0, OSSO, 0, 0, 0, { out: .012, r: r * .25 })); v.add(bx(r * .35, r * 1.3, r * .5, OSSO2, 0, r * .9, 0, { out: .01 })); g.add(v); return v; };
  // coluna: cauda (z-) → corpo → pescoço subindo (z+)
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; let z, y; if (u < .35) { z = -6 + u / .35 * 4.5; y = 2.2 + Math.pow(u / .35, .6) * 1.2; } else if (u < .6) { z = -1.5 + (u - .35) / .25 * 3; y = 3.4; } else { const q = (u - .6) / .4; z = 1.5 + q * 3.2; y = 3.4 + q * q * 4.2 + q * 1.2; } pts.push([0, y, z, .12 + (u > .35 && u < .6 ? .14 : u < .35 ? .1 * u / .35 : .12 * (1 - (u - .6) / .4) + .06)]); }
  pts.forEach((p) => vert(...p));
  // costelas
  for (let i = 0; i < 10; i++) { const z = -1.3 + i * .3; for (const sg of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.1 - Math.abs(i - 4.5) * .06, .04, 6, 18, Math.PI * .62), toon(OSSO)); r.position.set(0, 3.25, z); r.rotation.set(0, sg > 0 ? Math.PI / 2 : -Math.PI / 2, -Math.PI * .02); r.rotation.order = 'YXZ'; r.rotation.z = Math.PI * 1.17 * (sg > 0 ? 1 : 1); r.castShadow = true; g.add(r); } }
  // cintura pélvica e escapular
  g.add(rb(1.4, .5, .7, OSSO2, 0, 3.1, -1.4, { out: .012, r: .15 })); g.add(rb(1.5, .6, .5, OSSO2, 0, 3.0, 1.2, { out: .012, r: .15 }));
  // pernas (colunas)
  for (const [x, z, h] of [[.7, 1.25, 3.0], [-.7, 1.25, 3.0], [.75, -1.4, 3.1], [-.75, -1.4, 3.1]]) { g.add(cyl(.16, .2, h * .5, OSSO, x, h * .75, z, { out: .012, seg: 10 })); g.add(sph(.2, OSSO2, x, h * .5, z, { seg: 10 })); g.add(cyl(.14, .16, h * .48, OSSO, x, h * .26, z, { out: .012, seg: 10 })); g.add(rb(.4, .12, .45, OSSO2, x, .06, z + .08, { out: .01, r: .04 })); }
  // crânio pequeno
  const cr = new THREE.Group(); cr.position.set(0, pts.at(-1)[1] + .1, pts.at(-1)[2] + .35); g.add(cr); cr.add(rb(.4, .32, .7, OSSO, 0, 0, 0, { out: .012, r: .1 })); cr.add(sph(.07, '#3A3020', .16, .06, .05, { seg: 8 })); cr.add(sph(.07, '#3A3020', -.16, .06, .05, { seg: 8 })); cr.rotation.x = .5;
  // suportes de metal
  for (const [y, z] of [[3.4, 0], [6.5, 3.8], [2.6, -4.2]]) g.add(cyl(.03, .03, y, '#3A3E44', .25, y / 2, z, { seg: 6 }));
  g.scale.setScalar(s); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g;
}
/** Fóssil plano (amonite, osso, folha) para as vitrines da parede. */
function fossil(tipo, w = .4) { const t = ctex(256, 256, (x) => { x.fillStyle = '#C8B890'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#7A6A4A'; x.lineWidth = 8;
  if (tipo === 'amonite') { x.beginPath(); for (let a = 0; a < 18; a += .1) { const r = 6 + a * 5.5; x.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } x.stroke(); }
  else if (tipo === 'osso') { x.lineWidth = 26; x.lineCap = 'round'; x.beginPath(); x.moveTo(50, 70); x.lineTo(200, 190); x.stroke(); x.fillStyle = '#7A6A4A'; for (const [a, b] of [[40, 60], [60, 50], [210, 200], [190, 210]]) { x.beginPath(); x.arc(a, b, 22, 0, 7); x.fill(); } }
  else { x.beginPath(); x.moveTo(128, 30); x.lineTo(128, 226); x.stroke(); for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(128, 50 + i * 25); x.lineTo(70, 30 + i * 25); x.moveTo(128, 50 + i * 25); x.lineTo(186, 30 + i * 25); x.stroke(); } } });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, w), toonTex(t)); }
/** Luz de vitrine com "feixe" visível (cone aditivo). */
function holofote(c, x, y, z, alvo, cor = '#FFE6B8', i = 30, ang = .32) {
  const L = new THREE.SpotLight(cor, i, 9, ang, .5, 1.6); L.position.set(x, y, z); L.target.position.set(...alvo); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -.0004; c.add(L, L.target);
  const h = Math.hypot(x - alvo[0], y - alvo[1], z - alvo[2]); const cone = new THREE.Mesh(new THREE.ConeGeometry(Math.tan(ang) * h, h, 32, 1, true), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: .016, depthWrite: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending }));
  cone.position.set((x + alvo[0]) / 2, (y + alvo[1]) / 2, (z + alvo[2]) / 2); cone.lookAt(x, y, z); cone.rotateX(Math.PI / 2); c.add(cone); return { L, cone };
}

// ---------------------------------------------------------------- A ÚLTIMA SALA: a pedra na caixa de vidro
/** Sala escura 10 x 8 m, pedestal no centro (0, 0, 0), pedra em cima (topo da pedra a y ≈ 1.06).
 *  o.escuro: só a lanterna (abertura); o.lanterna: SpotLight de cima. Devolve { pedra, caixa, fresta, relogio, ... }. */
export function salaPedra(c, o = {}) {
  const W = 10, D = 8, H = 3.6; const g = new THREE.Group(); c.add(g);
  c.add(new THREE.AmbientLight('#8A9AC8', o.escuro ? .05 : .5)); const hemi = new THREE.HemisphereLight('#C8D2F0', '#3A3430', o.escuro ? .05 : 1.0); c.add(hemi);
  g.add(plano(W, D, toonTex(repetir(pisoTex('ceramica', '#3A3430', '#2E2A26'), W / 1.2, D / 1.2)), 0, 0, 0, -Math.PI / 2));
  const pm = parede('#2C3240', 3, 1.2); for (const [w, x, z, ry] of [[W, 0, -D / 2, 0], [D, -W / 2, 0, Math.PI / 2], [D, W / 2, 0, -Math.PI / 2], [W, 0, D / 2, Math.PI]]) g.add(plano(w, H, pm, x, H / 2, z, 0, ry));
  g.add(plano(W, D, toon('#1A1C22'), 0, H, 0, Math.PI / 2));
  g.add(bx(W, .1, .04, '#1E222A', 0, .05, -D / 2 + .02)); // rodapé
  // vitrines de parede (fundo e laterais) iluminadas
  const vit = (x, z, ry, tipos) => { const v = new THREE.Group(); v.position.set(x, 0, z); v.rotation.y = ry; g.add(v); v.add(rb(1.6, 1.0, .4, '#1E2228', 0, 1.6, 0, { out: .006 })); v.add(rb(1.6, .9, .4, '#22262E', 0, .45, 0, { out: .006 }));
    const fundo = plano(1.5, .9, toon('#3A3A3A', { emissive: '#4A4030', emissiveIntensity: .6 }), 0, 1.6, -.15); v.add(fundo); tipos.forEach((t, i) => { const f = fossil(t, .34); f.position.set(-.45 + i * .45, 1.6, -.13); v.add(f); });
    const vid = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .9), new THREE.MeshBasicMaterial({ color: '#BFD8E8', transparent: true, opacity: .1, depthWrite: false })); vid.position.set(0, 1.6, .2); v.add(vid);
    const l = new THREE.PointLight('#FFE0A8', o.escuro ? 0 : 1.2, 1.8, 2); l.position.set(0, 2.0, .1); v.add(l); return v; };
  vit(-2.8, -D / 2 + .25, 0, ['amonite', 'folha', 'osso']); vit(2.8, -D / 2 + .25, 0, ['osso', 'amonite', 'folha']); vit(-W / 2 + .25, -1.2, Math.PI / 2, ['folha', 'osso', 'amonite']); vit(W / 2 - .25, -1.2, -Math.PI / 2, ['amonite', 'osso', 'folha']);
  // painel grande no fundo: silhueta do Cretáceo
  const pt = ctex(1024, 400, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2A3A30'); gr.addColorStop(1, '#141C18'); x.fillStyle = gr; x.fillRect(0, 0, w, h); desenhaTitan(x, 520, 300, 1.25, '#5A7A60'); x.fillStyle = '#C8B890'; x.font = '900 54px Inter'; x.textAlign = 'left'; x.fillText('CRETÁCEO', 40, 80); x.font = '600 26px Inter'; x.fillText('o fim da era dos dinossauros', 40, 120); });
  const painel = plano(3.2, 1.25, new THREE.MeshToonMaterial({ map: pt, emissive: '#FFFFFF', emissiveMap: pt, emissiveIntensity: o.escuro ? .05 : .35 }), 0, 2.2, -D / 2 + .03); g.add(painel);
  // relógio de parede (sempre 10:32 — mesmo horário no toque e na volta)
  const rel = new THREE.Group(); rel.position.set(-3.2, 2.85, -D / 2 + .04); g.add(rel); rel.add(cyl(.22, .22, .05, '#F4F1EA', 0, 0, 0, { rot: [Math.PI / 2, 0, 0], out: .01, seg: 28 }));
  const pont = (len, w, ang) => { const p = new THREE.Group(); p.position.z = .035; p.rotation.z = -ang; rel.add(p); p.add(bx(w, len, .01, '#1A1A1E', 0, len / 2, 0)); return p; };
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; rel.add(bx(.012, .04, .01, '#1A1A1E', Math.sin(a) * .18, Math.cos(a) * .18, .03)); }
  const ph = pont(.11, .02, (10 + 32 / 60) / 12 * Math.PI * 2), pmn = pont(.16, .014, 32 / 60 * Math.PI * 2);
  // porta (de onde veio a excursão)
  g.add(plano(1.6, 2.4, new THREE.MeshBasicMaterial({ color: o.escuro ? '#1A1A22' : '#F2E6C8' }), -W / 2 + .02, 1.2, 2.2, 0, Math.PI / 2)); g.add(bx(.08, 2.5, 1.8, '#1A1C22', -W / 2 + .03, 1.25, 2.2));
  // ---------- pedestal + pedra + caixa de vidro (fresta atrás, embaixo) ----------
  const ped = new THREE.Group(); g.add(ped); ped.add(rb(1.0, .9, .6, '#22262E', 0, .45, 0, { out: .01, r: .03 })); ped.add(bx(1.04, .04, .62, '#3A3E46', 0, .9, 0, { out: .006 }));
  const P = pedra(); P.position.set(0, .92, 0); ped.add(P);
  const vidro = new THREE.MeshToonMaterial({ color: '#CFE6F2', transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide });
  const caixa = new THREE.Group(); caixa.position.set(0, .92, 0); ped.add(caixa); const cw = .9, ch = .5, cd = .54;
  caixa.add(plano(cw, ch, vidro, 0, ch / 2, cd / 2)); caixa.add(plano(cd, ch, vidro, -cw / 2, ch / 2, 0, 0, Math.PI / 2)); caixa.add(plano(cd, ch, vidro, cw / 2, ch / 2, 0, 0, Math.PI / 2)); caixa.add(plano(cw, cd, vidro, 0, ch, 0, Math.PI / 2));
  const FR = .11; caixa.add(plano(cw, ch - FR, vidro, 0, FR + (ch - FR) / 2, -cd / 2)); // vidro de trás mais curto: a FRESTA (11 cm) embaixo, atrás
  const quina = (x, y, z, w, h, d) => caixa.add(bx(w, h, d, '#8A9098', x, y, z, { out: .004 })); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) quina(x * cw / 2, ch / 2, z * cd / 2, .02, ch, .02);
  quina(0, ch, cd / 2, cw, .02, .02); quina(0, ch, -cd / 2, cw, .02, .02); quina(-cw / 2, ch, 0, .02, .02, cd); quina(cw / 2, ch, 0, .02, .02, cd); quina(0, FR, -cd / 2, cw, .015, .02);
  const fresta = new THREE.Vector3(-.09, .92 + FR / 2, -cd / 2);
  const pq = plaquinhaPedra(); pq.position.set(0, .72, .305); pq.rotation.x = -.35; ped.add(pq);
  // luz de cima na pedra
  const H1 = holofote(c, 0, 3.5, .3, [0, .95, 0], '#FFE8C0', o.escuro ? 0 : 14, .26);
  // lanterna (abertura): spot de cima iluminando só a pedra
  const lant = new THREE.SpotLight('#F4F8FF', o.escuro ? 7 : 0, 5, .18, .35, 1.4); lant.position.set(.2, 2.2, .5); lant.target.position.set(0, 1.0, 0); lant.castShadow = true; c.add(lant, lant.target);
  // pó no ar, no feixe
  const po = []; let s0 = 5; const R = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; }; for (let i = 0; i < 60; i++) { const p = sprite('#FFE8C0', .02 + R() * .025, .5); p.position.set((R() - .5) * 1.4, 1.1 + R() * 2.2, (R() - .5) * 1.2); p.userData.b = p.position.clone(); p.userData.f = R() * 6; g.add(p); po.push(p); }
  const anima = (t) => po.forEach((p) => { p.position.y = p.userData.b.y + Math.sin(t * .3 + p.userData.f) * .08; p.position.x = p.userData.b.x + Math.sin(t * .2 + p.userData.f * 2) * .05; });
  return { g, W, D, H, pedra: P, T: P.T, caixa, fresta, ped, plaquinha: pq, relogio: rel, holofote: H1, lanterna: lant, hemi, anima, topo: new THREE.Vector3(0, 1.08, 0) };
}

// ---------------------------------------------------------------- SALÃO do Uberabatitan (vitrine de ossos + plaquinha)
export function salaTitan(c, o = {}) {
  const W = 14, D = 9, H = 4.2; const g = new THREE.Group(); c.add(g);
  luzToon(c, { r: 12, pos: [4, 9, 5], ki: 1.0, hemi: 1.2, sky: '#FFF4E0', key: '#FFF0D8' }); c.add(new THREE.AmbientLight('#FFF4E6', .35));
  g.add(plano(W, D, toonTex(repetir(pisoTex('ceramica', '#D8CCB8', '#C8BCA6'), W / 1.2, D / 1.2)), 0, 0, 0, -Math.PI / 2));
  const pm = parede('#E8E0CE', 4, 1.4); for (const [w, x, z, ry] of [[W, 0, -D / 2, 0], [D, -W / 2, 0, Math.PI / 2], [D, W / 2, 0, -Math.PI / 2]]) g.add(plano(w, H, pm, x, H / 2, z, 0, ry));
  g.add(plano(W, D, toon('#F4F0E8'), 0, H, 0, Math.PI / 2));
  for (let i = 0; i < 4; i++) { const l = new THREE.PointLight('#FFF0D8', 1.2, 7, 1.6); l.position.set(-5 + i * 3.4, 3.8, 0); g.add(l); g.add(cyl(.25, .25, .05, '#FFF8E8', -5 + i * 3.4, H - .03, 0, { seg: 16 })); }
  // vitrine longa: areia + ossos gigantes (fêmur, vértebras, costela)
  const vt = new THREE.Group(); vt.position.set(0, 0, -2.6); g.add(vt); vt.add(rb(6.4, .7, 2.0, '#5A4A3A', 0, .35, 0, { out: .01 }));
  const areia = plano(6.2, 1.8, toonTex(repetir(terra(), 3, 1)), 0, .71, 0, -Math.PI / 2); vt.add(areia);
  const femur = new THREE.Group(); femur.position.set(-1.6, .85, 0); femur.rotation.set(0, .3, Math.PI / 2); vt.add(femur); femur.add(cyl(.16, .2, 2.0, OSSO, 0, 0, 0, { out: .012, seg: 14 })); femur.add(sph(.3, OSSO2, 0, 1.0, 0, { seg: 14 })); femur.add(sph(.28, OSSO2, .05, -1.0, 0, { seg: 14 }));
  for (let i = 0; i < 4; i++) { const v = new THREE.Group(); v.position.set(.4 + i * .7, .95, -.1 + (i % 2) * .2); v.rotation.y = i * .3; vt.add(v); v.add(rb(.5, .36, .42, OSSO, 0, 0, 0, { out: .01, r: .1 })); v.add(bx(.12, .5, .2, OSSO2, 0, .38, 0, { out: .008 })); for (const s of [-1, 1]) { const a = bx(.4, .1, .12, OSSO2, s * .35, .1, 0, { out: .008 }); a.rotation.z = s * .4; v.add(a); } }
  const cost = new THREE.Mesh(new THREE.TorusGeometry(1.0, .06, 6, 16, Math.PI * .55), toon(OSSO)); cost.position.set(2.4, .76, .55); cost.rotation.set(-Math.PI / 2, 0, .4); vt.add(cost);
  const vidro = new THREE.MeshToonMaterial({ color: '#CFE6F2', transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }); vt.add(plano(6.4, .9, vidro, 0, 1.15, 1.0)); vt.add(bx(6.44, .03, .03, '#8A9098', 0, 1.6, 1.0));
  const pq = plaquinhaTitan(); pq.position.set(1.0, .55, 1.03); pq.rotation.x = -.2; vt.add(pq);
  // réplica de esqueleto ao fundo, painel e bancos
  const esq = esqueleto({ escala: .48 }); esq.position.set(4.6, 0, -1.2); esq.rotation.y = -.9; g.add(esq);
  const banco = rb(2.2, .45, .5, '#8A6A4A', -4, .225, 1.8, { out: .01 }); g.add(banco);
  // porta para a última sala (escura)
  g.add(plano(1.8, 2.6, new THREE.MeshBasicMaterial({ color: '#141820' }), -W / 2 + .02, 1.3, -1.0, 0, Math.PI / 2)); g.add(bx(.1, .2, 2.0, '#3A2E24', -W / 2 + .05, 2.7, -1.0));
  const placaS = ctex(512, 128, (x, w, h) => { x.fillStyle = '#2A2E38'; x.fillRect(0, 0, w, h); x.fillStyle = '#F2D27A'; x.font = '800 48px Inter'; x.textAlign = 'center'; x.fillText('SALA 4  →', w / 2, 82); });
  g.add(plano(1.2, .3, new THREE.MeshBasicMaterial({ map: placaS }), -W / 2 + .03, 2.95, -1.0, 0, Math.PI / 2));
  return { g, W, D, H, vitrine: vt, plaquinha: pq, pqPos: new THREE.Vector3(1.0, .55, -2.6 + 1.03), esq };
}

// ---------------------------------------------------------------- FACHADA + estrada de terra + ônibus + placa PEIRÓPOLIS
export function fachada(c, o = {}) {
  const g = new THREE.Group(); c.add(g); ceu(c, [[0, '#4E8AD8'], [.45, '#9CC8F0'], [.52, '#E8F2FA'], [1, '#C8D8C0']], 230);
  luzToon(c, { r: 30, pos: [14, 22, 12], ki: 2.0, hemi: 1.3, sky: '#EAF2FF', key: '#FFF2DC' }); c.add(new THREE.AmbientLight('#FFF4E6', .25));
  const gm = plano(400, 400, toonTex(repetir(grama('#8AB85A'), 120, 120)), 0, -.01, 0, -Math.PI / 2); g.add(gm);
  const est = plano(7, 200, toonTex(repetir(terra(), 3, 80)), 0, 0, 0, -Math.PI / 2); g.add(est); // estrada de terra (ao longo de z)
  // prédio do museu (lado esquerdo da estrada, de frente para +x)
  const pr = new THREE.Group(); pr.position.set(-14, 0, -6); g.add(pr);
  pr.add(rb(8, 4.2, 22, '#F2EEE4', 0, 2.1, 0, { out: .014, r: .05 })); pr.add(bx(8.6, .35, 22.6, '#B8643C', 0, 4.35, 0, { out: .01 }));
  pr.add(bx(.06, 2.6, 4, '#3A4E62', 4.02, 1.3, 0)); pr.add(bx(.08, .12, 4.2, '#8A9098', 4.04, 2.65, 0));
  const let_ = ctex(1024, 160, (x, w, h) => { x.fillStyle = '#F2EEE4'; x.fillRect(0, 0, w, h); x.fillStyle = '#2E6A4A'; x.font = '900 92px Fraunces'; x.textAlign = 'center'; x.fillText('MUSEU', w / 2, 100); x.font = '700 40px Inter'; x.fillStyle = '#6A5A3A'; x.fillText('P A L E O N T O L O G I A', w / 2, 148); });
  pr.add(plano(6, .95, new THREE.MeshToonMaterial({ map: let_ }), 4.03, 3.35, 0, 0, Math.PI / 2));
  for (let i = 0; i < 5; i++) { const j = bx(.05, 1.2, 1.4, '#5A7A9A', 4.02, 2.0, -9 + i * 1.9 - (i > 2 ? -4.5 : 0)); pr.add(j); }
  // jardim com a réplica de esqueleto (sem logo)
  const esq = esqueleto({ escala: .62 }); esq.position.set(-6.5, 0, 3); esq.rotation.y = .25; g.add(esq); g.add(cyl(3.2, 3.3, .2, '#C8B890', -6.5, .1, 3, { seg: 30, out: .01 }));
  for (const [x, z, t, s] of [[-7, -20, 'mangueira', 1.2], [-20, 8, 'comum', 1.1], [8, -14, 'mangueira', 1.3], [10, 8, 'comum', 1.0], [9, 22, 'ipeAmarelo', 1.1], [-8, 18, 'comum', 1.2]]) { const a = arvore(t, s, x + z); a.position.set(x, 0, z); g.add(a); }
  for (let i = 0; i < 16; i++) { const p = cyl(.06, .07, 1.1, '#7A5A3A', 4.5, .55, -30 + i * 4, { seg: 6 }); g.add(p); } g.add(bx(.04, .04, 62, '#8A8070', 4.5, .9, 0)); g.add(bx(.04, .04, 62, '#8A8070', 4.5, .6, 0));
  // placa verde de entrada "PEIRÓPOLIS"
  const pl = ctex(512, 192, (x, w, h) => { x.fillStyle = '#1E7A4A'; x.fillRect(0, 0, w, h); x.strokeStyle = '#F4F1EA'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#F4F1EA'; x.font = '900 76px Inter'; x.textAlign = 'center'; x.fillText('PEIRÓPOLIS', w / 2, 112); x.font = '600 30px Inter'; x.fillText('Uberaba - MG', w / 2, 160); });
  const placa = new THREE.Group(); placa.position.set(4.6, 0, 12); g.add(placa); for (const s of [-1, 1]) placa.add(cyl(.05, .05, 2.6, '#9AA0A8', s * .8, 1.3, 0, { seg: 8 })); placa.add(bx(2.1, .8, .05, '#1E7A4A', 0, 2.3, 0, { out: .008 })); const pf = plano(2.0, .74, new THREE.MeshBasicMaterial({ map: pl }), 0, 2.3, .03); placa.add(pf); placa.rotation.y = -Math.PI / 2 + .3;
  return { g, esq, placa, predio: pr };
}
/** Ônibus escolar amarelo (genérico). Comprimento ao longo de z, frente para +z. */
export function onibusEscolar() {
  const g = new THREE.Group(); g.add(rb(2.5, 2.6, 10.5, '#F2B820', 0, 1.65, 0, { out: .018, r: .16 })); g.add(bx(2.52, .12, 10.5, '#1E1E22', 0, 1.15, 0)); g.add(bx(2.52, .12, 10.5, '#1E1E22', 0, 1.9, 0));
  g.add(rb(2.4, 1.1, 1.6, '#F2B820', 0, 1.0, 5.9, { out: .014, r: .12 })); g.add(bx(2.0, .3, .05, '#2A2A30', 0, .75, 6.72)); for (const s of [-1, 1]) g.add(sph(.12, '#FFF4C8', s * .85, 1.15, 6.7, { seg: 10 }));
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) g.add(bx(.02, .7, 1.2, '#3A4E62', s * 1.26, 2.35, -4.2 + i * 1.5)); for (const z of [-3.3, 4.2]) g.add(cyl(.5, .5, .32, '#1B1A20', s * 1.12, .5, z, { rot: [0, 0, Math.PI / 2], seg: 16, out: .012 })); }
  g.add(bx(2.2, 1.1, .02, '#3A4E62', 0, 2.3, 5.26));
  const pl = ctex(512, 96, (x, w, h) => { x.fillStyle = '#1E1E22'; x.fillRect(0, 0, w, h); x.fillStyle = '#F2B820'; x.font = '900 60px Inter'; x.textAlign = 'center'; x.fillText('ESCOLAR', w / 2, 70); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .34), new THREE.MeshBasicMaterial({ map: pl })); p.position.set(0, 2.95, 5.27); g.add(p);
  const porta = new THREE.Group(); porta.position.set(1.26, 0, 4.4); g.add(porta); porta.add(bx(.03, 2.1, .9, '#3A4E62', 0, 1.3, 0));
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g;
}
