// O PONTO FIXO (Peirópolis) em cada época: o lugar não muda, só o tempo. Sempre a mesma SERRA de duas corcovas ao fundo
// (z negativo), o mesmo chão plano perto da ação (y = 0), e a vegetação/céu de cada era.
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex, luzToon } from './motor/toon.js';
import { grama, terra, repetir, agua } from '../../../mundo/cidade/texturas.js';
import { arvore, arbusto } from '../../../mundo/cidade/natureza.js';
import { ceu } from './lugares2.js';
import { sprite } from './efeitos.js';

let SEED = 1; const R = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };
const plano = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; return m; };

/** Céus por era (gradiente de cima para baixo). */
export const CEUS = {
  dia: [[0, '#3E7ED0'], [.42, '#8CC0EC'], [.52, '#E4F0F8'], [1, '#B8C8A8']],
  manha: [[0, '#5A8ED8'], [.42, '#A8CCEC'], [.52, '#F8EEDC'], [1, '#C8C8A0']],
  noite: [[0, '#05081A'], [.42, '#141E44'], [.52, '#2A3A66'], [1, '#101420']],
  tarde: [[0, '#3A4A8A'], [.4, '#E89A5A'], [.52, '#FFD08A'], [1, '#8A6A4A']],
  nublado: [[0, '#6A7A8A'], [.42, '#A8B4BE'], [.52, '#D4DADE'], [1, '#8A9488']],
  savana: [[0, '#4A8AD8'], [.42, '#B8D4E8'], [.52, '#F4E8C8'], [1, '#C8A870']],
  cretaceo: [[0, '#7A3A2A'], [.35, '#D8783A'], [.5, '#F8B860'], [.56, '#FFD890'], [1, '#6A4A30']],
  semAr: [[0, '#3A1A10'], [.4, '#8A4A22'], [.52, '#C8783A'], [1, '#3A2A20']],
};
/** A SERRA de duas corcovas (sempre a mesma, ao fundo, em todas as épocas) + morros. cor muda com a luz da era. */
export function serra(c, cor = '#7FA4B8', cor2 = '#9AB8C8') {
  const g = new THREE.Group(); c.add(g);
  const m = (x, z, r, h, k) => { const s = tm(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), k, { shadow: false }); s.scale.set(r, h, r * .6); s.position.set(x, -1, z); g.add(s); return s; };
  m(-40, -230, 70, 62, cor); m(35, -240, 80, 78, cor); m(0, -250, 60, 40, cor); // as duas corcovas
  for (let i = 0; i < 9; i++) m(-260 + i * 65, -300 - (i % 3) * 30, 90 + (i % 4) * 20, 35 + (i % 3) * 15, cor2);
  return g;
}
/** Tufo de capim instanciado em uma área [x0,x1,z0,z1], evitando um círculo livre (livre = [x, z, r]). */
export function capim(c, area, n, o = {}) {
  const geo = new THREE.ConeGeometry(.05, 1, 3); geo.translate(0, .5, 0); const cores = o.cores || ['#7AA84A', '#8AB85A', '#6A983E', '#A8B860'];
  const mats = cores.map((k) => toon(k)); const meshes = mats.map((m) => { const im = new THREE.InstancedMesh(geo, m, Math.ceil(n * 5 / mats.length)); im.castShadow = false; im.receiveShadow = true; c.add(im); return im; });
  const cnt = mats.map(() => 0); const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3(); const h0 = o.h || .5;
  for (let i = 0; i < n; i++) { const x = area[0] + R() * (area[1] - area[0]), z = area[2] + R() * (area[3] - area[2]); if (o.livre && o.livre.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) continue;
    for (let j = 0; j < 5; j++) { const k = (i + j) % mats.length; if (cnt[k] >= meshes[k].count) continue; E.set((R() - .5) * .6, R() * 6, (R() - .5) * .6); Q.setFromEuler(E); const h = h0 * (.6 + R() * .8); S.set(1, h, 1); P.set(x + (R() - .5) * .2, 0, z + (R() - .5) * .2); M4.compose(P, Q, S); meshes[k].setMatrixAt(cnt[k]++, M4); } }
  meshes.forEach((m, k) => { m.count = cnt[k]; m.instanceMatrix.needsUpdate = true; }); return meshes;
}
/** Samambaia arborescente / samambaia de chão (Cretáceo e florestas). */
export function samambaia(s = 1, cor = '#4E8A3A', tronco = 0) {
  const g = new THREE.Group(); if (tronco) g.add(cyl(.12, .16, tronco, '#5A4030', 0, tronco / 2, 0, { seg: 8, out: .01 }));
  for (let i = 0; i < 9; i++) { const f = new THREE.Group(); f.position.y = tronco; f.rotation.y = i / 9 * Math.PI * 2; g.add(f); const fo = tm(new THREE.ConeGeometry(.28, 1.8, 4), i % 2 ? cor : '#5E9A48', { out: .01 }); fo.scale.set(1, 1, .12); fo.rotation.z = -Math.PI / 2 + .6; fo.position.set(.75, .35, 0); f.add(fo); }
  g.scale.setScalar(s); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g;
}
/** Conífera alta do Cretáceo (tipo araucária primitiva). */
export function conifera(s = 1) { const g = new THREE.Group(); const h = 9 + R() * 4; g.add(cyl(.25, .4, h, '#6A4A32', 0, h / 2, 0, { seg: 10, out: .012 }));
  for (let i = 0; i < 6; i++) { const y = h * .45 + i * h * .1; for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2 + i; const b = new THREE.Group(); b.position.set(0, y, 0); b.rotation.y = a; g.add(b); b.add(cyl(.05, .07, 2.4 - i * .3, '#5A3E2A', 1.1 - i * .12, 0, 0, { seg: 6, rot: [0, 0, Math.PI / 2 - .2] })); const tufo = sph(.9 - i * .1, i % 2 ? '#2E5A3A' : '#3A6A44', 2.1 - i * .25, .2, 0, { seg: 8, out: .012 }); tufo.scale.set(1.2, .45, 1); b.add(tufo); } }
  g.add(sph(1.0, '#2E5A3A', 0, h + .3, 0, { seg: 10, out: .012 })); g.scale.setScalar(s); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; }
/** Cica (cicadácea): tronco baixo e grosso, folhas em leque. */
export function cica(s = 1) { const g = new THREE.Group(); g.add(cyl(.3, .4, .9, '#7A5A3A', 0, .45, 0, { seg: 10, out: .01 })); for (let i = 0; i < 12; i++) { const f = new THREE.Group(); f.position.y = .9; f.rotation.y = i / 12 * Math.PI * 2; g.add(f); const fo = tm(new THREE.ConeGeometry(.18, 1.6, 4), i % 2 ? '#5A8A3A' : '#6A9A44', { out: .008 }); fo.scale.set(1, 1, .1); fo.rotation.z = -Math.PI / 2 + .9; fo.position.set(.6, .45, 0); f.add(fo); } g.scale.setScalar(s); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; }
/** Pedra/rochedo. */
export function rocha(s = 1, cor = '#8A8478') { const m = tm(new THREE.DodecahedronGeometry(1, 0), cor, { out: .012 }); m.scale.set(s * (1 + R() * .5), s * (.6 + R() * .4), s * (.8 + R() * .5)); m.rotation.y = R() * 3; m.castShadow = true; return m; }
/** Riacho: faixa de água serpenteando ao longo de z, em x = xc(z). */
export function riacho(c, xc, z0, z1, w = 2.2, cor = '#5A8AA0') {
  const n = 60; const pos = [], idx = []; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n, x = xc(z); pos.push(x - w / 2, .02, z, x + w / 2, .02, z); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const t = repetir(agua(), 1, 20); const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color: cor, map: t, transparent: true, opacity: .92 })); m.receiveShadow = true; c.add(m);
  const uv = []; for (let i = 0; i <= n; i++) uv.push(0, i / n, 1, i / n); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return { m, anima: (t2) => { t.offset.y = -t2 * .05; } };
}
/** Floresta: n árvores numa área, fora dos círculos livres. tipos: lista de arvore() ou 'sam' (samambaia) / 'con' (conífera). */
export function floresta(c, area, n, tipos, o = {}) { const L = [];
  for (let i = 0; i < n; i++) { const x = area[0] + R() * (area[1] - area[0]), z = area[2] + R() * (area[3] - area[2]); if (o.livre && o.livre.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) continue;
    const tp = tipos[i % tipos.length]; let a; if (tp === 'sam') a = samambaia(1 + R() * .8, '#4E8A3A', 2 + R() * 2); else if (tp === 'con') a = conifera(.8 + R() * .5); else if (tp === 'cica') a = cica(1 + R() * .5); else if (tp === 'arb') a = arbusto(1.5 + R(), 1 + R() * .6, 1.2, o.corArb || '#3E7A3A', i); else a = arvore(tp, (o.s || 1.1) * (.8 + R() * .6), i + 3);
    a.position.set(x, 0, z); a.rotation.y = R() * 6; c.add(a); L.push(a); } return L; }

/** Monta o chão + céu + serra + luz de uma era. nome: '1962noite' | '1898' | '1770' | '1514' | 'floresta' | 'vale' | 'megafauna' | 'savana' | 'barranco' | 'umida' | 'cretaceo' | 'semPlanta' | 'semAr'.
 *  o.livre: círculos sem vegetação [[x, z, r]]. Devolve { anima(t), luz, ... }. */
export function era(c, nome, o = {}) {
  SEED = o.seed || 11; const livre = [[0, 0, 4], ...(o.livre || [])]; const g = new THREE.Group(); c.add(g); const anim = [];
  const cfg = {
    '1962noite': { ceu: 'noite', chao: '#4A5A3A', luz: { key: '#8FA4E0', ki: .5, hemi: .45, sky: '#5A6AA8', pos: [-10, 18, 6] }, serra: '#1A2238' },
    '1898': { ceu: 'manha', chao: '#9AB060', luz: { key: '#FFF0D0', ki: 2.0, hemi: 1.3 }, serra: '#8AAAC0' },
    '1770': { ceu: 'nublado', chao: '#5E7A3A', luz: { key: '#E8ECE0', ki: 1.2, hemi: 1.1 }, serra: '#8A9CA8' },
    '1514': { ceu: 'dia', chao: '#6A8A3E', luz: { key: '#FFF2D8', ki: 2.0, hemi: 1.2 }, serra: '#7FA4B8' },
    floresta: { ceu: 'dia', chao: '#5A7A34', luz: { key: '#FFF2D8', ki: 1.8, hemi: 1.1 }, serra: '#7FA4B8' },
    vale: { ceu: 'nublado', chao: '#8A9A5A', luz: { key: '#E8ECF0', ki: 1.3, hemi: 1.0 }, serra: '#8A98A8' },
    megafauna: { ceu: 'manha', chao: '#7A9A48', luz: { key: '#FFE8C0', ki: 2.1, hemi: 1.1, pos: [10, 9, 6] }, serra: '#8AA4B4' },
    savana: { ceu: 'savana', chao: '#B8A060', luz: { key: '#FFF0C8', ki: 2.3, hemi: 1.2 }, serra: '#A8B0B0' },
    barranco: { ceu: 'savana', chao: '#A89058', luz: { key: '#FFE8C0', ki: 2.2, hemi: 1.1 }, serra: '#A8AAB0' },
    umida: { ceu: 'nublado', chao: '#4A6A30', luz: { key: '#E8F0E0', ki: 1.3, hemi: 1.1 }, serra: '#7A9090' },
    cretaceo: { ceu: 'cretaceo', chao: '#7A6A3E', luz: { key: '#FFC888', ki: 2.0, hemi: 1.0, sky: '#FFB870', ground: '#5A4A30', pos: [-12, 10, -8] }, serra: '#A86A4A' },
    semPlanta: { ceu: 'nublado', chao: '#7A6A5A', luz: { key: '#E8E0D8', ki: 1.6, hemi: .9 }, serra: '#8A7A70' },
    semAr: { ceu: 'semAr', chao: '#6A4A3A', luz: { key: '#FFB080', ki: 1.4, hemi: .7, sky: '#C87A4A', ground: '#3A2A20' }, serra: '#5A3A2A' },
  }[nome];
  ceu(c, CEUS[cfg.ceu], 260); luzToon(c, { r: o.raioSombra || 18, far: 80, ...cfg.luz, target: o.alvoLuz || [0, 0, 0] }); c.add(new THREE.AmbientLight(nome === '1962noite' ? '#5A68A8' : '#FFF4E6', nome === '1962noite' ? .25 : .22));
  const tx = nome === 'cretaceo' || nome === 'semPlanta' || nome === 'semAr' || nome === 'barranco' ? terra() : grama(cfg.chao);
  const chao = plano(600, 600, new THREE.MeshToonMaterial({ map: repetir(tx, 180, 180), color: nome === 'cretaceo' ? '#B89A6A' : nome === 'semAr' ? '#8A5A40' : nome === 'semPlanta' ? '#9A8A7A' : nome === 'barranco' ? '#E0C898' : '#FFFFFF' }), 0, 0, 0, -Math.PI / 2); g.add(chao);
  serra(c, cfg.serra, cfg.serra); if (nome !== 'semAr' && nome !== 'semPlanta') { const n = c.children.at(-1); }
  const A = o.area || [-40, 40, -60, 25];
  if (nome === '1962noite') { capim(c, A, 400, { livre, cores: ['#3A4A30', '#2E3E28', '#46563A'] }); floresta(c, [-40, 40, -70, -18], 26, ['comum', 'mangueira'], { livre }); const lua = sprite('#E8ECFF', 14, .9); lua.position.set(-60, 70, -180); c.add(lua); const lua2 = sph(4, '#F4F6FF', -60, 70, -182, { seg: 16 }); lua2.material = new THREE.MeshBasicMaterial({ color: '#F4F6FF' }); c.add(lua2);
    for (let i = 0; i < 160; i++) { const s = sprite('#FFFFFF', .5 + R() * .8, .7); const a = R() * 6.28, el = .2 + R() * 1.1; s.position.set(Math.cos(a) * 220 * Math.cos(el), 220 * Math.sin(el), Math.sin(a) * 220 * Math.cos(el)); c.add(s); } }
  if (nome === '1898') { capim(c, A, 700, { livre, h: .35, cores: ['#A8B860', '#98A850', '#B8C070'] }); floresta(c, [-60, 60, -90, -35], 14, ['comum', 'mangueira', 'palmeira'], { livre }); }
  if (nome === '1770') { capim(c, A, 600, { livre, h: .7, cores: ['#4A6A2E', '#5A7A36', '#3E5E28'] }); floresta(c, [-40, 40, -60, 30], 110, ['comum', 'mangueira', 'arb', 'comum', 'palmeira'], { livre, corArb: '#3A6A2E' }); }
  if (nome === '1514' || nome === 'floresta') { capim(c, A, 600, { livre, h: .6, cores: ['#5A7A34', '#6A8A3E', '#4A6A2E'] }); floresta(c, [-45, 45, -70, 30], nome === 'floresta' ? 120 : 90, ['comum', 'mangueira', 'arb', 'palmeira', 'comum'], { livre, corArb: '#3E7A3A' }); }
  if (nome === 'vale') { capim(c, A, 900, { livre, h: .45, cores: ['#8A9A5A', '#9AAA62', '#7A8A4E'] }); floresta(c, [-80, 80, -120, -40], 30, ['comum', 'arb'], { livre }); }
  if (nome === 'megafauna') { capim(c, A, 1400, { livre, h: 1.1, cores: ['#8AA84A', '#9AB85A', '#7A983E', '#B8B060'] }); floresta(c, [-60, 60, -90, -18], 40, ['comum', 'mangueira', 'arb'], { livre }); }
  if (nome === 'savana' || nome === 'barranco') { capim(c, A, 1100, { livre, h: .8, cores: ['#C8B060', '#B8A050', '#D8C070', '#A8984A'] }); floresta(c, [-90, 90, -130, -30], 14, ['comum', 'arb'], { livre, s: .9 }); }
  if (nome === 'umida') { capim(c, A, 900, { livre, h: .8, cores: ['#4A6A30', '#5A7A3A', '#3A5A28'] }); floresta(c, [-50, 50, -80, 20], 90, ['comum', 'mangueira', 'arb', 'sam'], { livre }); }
  if (nome === 'cretaceo') { floresta(c, [-60, 60, -110, -25], 46, ['con', 'sam', 'cica', 'con', 'sam'], { livre }); floresta(c, [-30, 30, -24, 20], 22, ['sam', 'cica'], { livre: [[0, 0, 8], ...livre] }); capim(c, A, 500, { livre, h: .4, cores: ['#6A7A3A', '#7A8A44', '#5A6A30'] });
    // vapor subindo da lama
    for (let i = 0; i < 26; i++) { const s = sprite('#FFE8C8', 3 + R() * 4, .12, false); s.position.set((R() - .5) * 50, 1 + R() * 3, -10 - R() * 50); s.userData = { y: s.position.y, f: R() * 6 }; c.add(s); anim.push((t) => { s.position.y = s.userData.y + ((t * .3 + s.userData.f) % 4); s.material.opacity = .12 * Math.sin(((t * .3 + s.userData.f) % 4) / 4 * Math.PI); }); } }
  if (nome === 'semPlanta') { for (let i = 0; i < 40; i++) { const r = rocha(.5 + R() * 2.5, i % 2 ? '#7A6E62' : '#8A7E70'); r.position.set((R() - .5) * 80, 0, -R() * 80); c.add(r); } }
  if (nome === 'semAr') { for (let i = 0; i < 40; i++) { const r = rocha(.5 + R() * 3, i % 2 ? '#5A3A2E' : '#6A4A3A'); r.position.set((R() - .5) * 80, 0, -R() * 80); c.add(r); } }
  return { g, chao, anima: (t) => anim.forEach((f) => f(t)) };
}

// ---------------------------------------------------------------- peças de época
/** Pé de manga enorme (o ponto fixo da primeira noite). */
export function peDeManga() { const a = arvore('mangueira', 1.9, 42); a.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return a; }
/** Galpão de madeira de 1898 com sacos de café (sem placa de marca). Porta na frente (+z). */
export function galpao() { const g = new THREE.Group(); const mad = toonTex(ctex(256, 256, (x) => { x.fillStyle = '#8A6240'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#7A5436' : '#946A46'; x.fillRect(i * 16, 0, 15, 256); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(i * 16 + 15, 0, 1, 256); } }));
  const W = 7, D = 5, H = 3.2; for (const [w, x, z, ry] of [[W, 0, -D / 2, 0], [D, -W / 2, 0, Math.PI / 2], [D, W / 2, 0, -Math.PI / 2]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, H), mad); p.material.side = THREE.DoubleSide; p.position.set(x, H / 2, z); p.rotation.y = ry; p.castShadow = p.receiveShadow = true; g.add(p); }
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(W / 2 - .8, H), mad); p.material.side = THREE.DoubleSide; p.position.set(s * (W / 4 + .4), H / 2, D / 2); p.castShadow = p.receiveShadow = true; g.add(p); }
  for (const s of [-1, 1]) { const t = bx(W + .6, .06, D / 2 + .8, '#6A5040', 0, 0, 0, { out: .01 }); t.position.set(0, H + .55, s * D / 4); t.rotation.x = s * .45; g.add(t); }
  g.add(bx(.3, .3, .3, '#5A3E2A', 0, 0, 0)); const porta = new THREE.Group(); porta.position.set(-.8, 0, D / 2); g.add(porta); porta.add(bx(1.6, 2.4, .06, '#6A4A30', .8, 1.2, 0, { out: .006 }));
  for (let i = 0; i < 14; i++) { const sc = rb(.55, .35, .8, '#C8B080', -2.6 + (i % 5) * .62, .18 + Math.floor(i / 5) * .34, -1.8 + (i % 2) * .1, { r: .12, out: .006 }); sc.rotation.y = (i % 3 - 1) * .1; g.add(sc); }
  g.add(bx(W, .02, D, '#7A6A50', 0, .01, 0)); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return { g, porta, W, D, H }; }
/** Cerca de madeira (mourões + 3 fios/tábuas) ao longo de x. */
export function cerca(len, h = 1.1) { const g = new THREE.Group(); for (let i = 0; i <= len / 2.2; i++) g.add(cyl(.07, .08, h, '#6A5038', -len / 2 + i * 2.2, h / 2, 0, { seg: 6, out: .008 })); for (const y of [.35, .7, 1.0]) g.add(bx(len, .06, .04, '#7A5A40', 0, y * h, 0)); return g; }
/** Maloca/casa de palha (1514). */
export function maloca(s = 1) { const g = new THREE.Group(); const palha = toonTex(ctex(256, 256, (x) => { x.fillStyle = '#B89A5A'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { x.strokeStyle = i % 2 ? 'rgba(120,90,40,.5)' : 'rgba(230,210,150,.45)'; x.lineWidth = 2; const px = (i * 37) % 256; x.beginPath(); x.moveTo(px, (i * 13) % 256); x.lineTo(px + 6, (i * 13) % 256 + 40); x.stroke(); } }));
  const t = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), palha); t.scale.set(4, 3.6, 6); t.castShadow = t.receiveShadow = true; g.add(t);
  g.add(bx(1.2, 1.6, .2, '#2A1E14', 0, .8, 5.9)); g.scale.setScalar(s); return g; }
/** Fogueira com fumaça (sprites animados). Devolve { g, anima(t) }. */
export function fogueira(fumaca = 1) { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const l = cyl(.05, .06, .8, '#5A3A22', 0, .1, 0, { seg: 6 }); l.rotation.set(Math.PI / 2 - .3, i / 6 * Math.PI * 2, 0); l.position.set(Math.sin(i) * .2, .12, Math.cos(i) * .2); g.add(l); }
  for (let i = 0; i < 8; i++) g.add(rocha(.14, '#6A6460')).position.set(Math.cos(i * .8) * .55, .05, Math.sin(i * .8) * .55);
  const fogo = [0, 1, 2].map((i) => { const f = sprite(i ? '#FF9A30' : '#FFE070', .6 - i * .1, .9); f.position.y = .35; g.add(f); return f; }); const luz = new THREE.PointLight('#FF9A40', 2.5, 7, 1.8); luz.position.y = .8; g.add(luz);
  const fum = []; for (let i = 0; i < 16; i++) { const s = sprite('#C8C0B8', 1, .3, false); g.add(s); fum.push(s); }
  return { g, anima(t) { fogo.forEach((f, i) => { f.scale.setScalar(.6 + Math.sin(t * 13 + i * 2) * .12 - i * .1); f.position.y = .3 + i * .12 + Math.sin(t * 9 + i) * .04; }); luz.intensity = 2.2 + Math.sin(t * 17) * .4;
    fum.forEach((s, i) => { const q = ((t * .25 + i / 16) % 1); s.position.set(Math.sin(i * 1.7 + t * .3) * q * 1.5, .8 + q * 9, Math.cos(i * 2.3) * q * .8); s.scale.setScalar(.8 + q * 3.5); s.material.opacity = .32 * fumaca * Math.sin(q * Math.PI); }); } }; }
