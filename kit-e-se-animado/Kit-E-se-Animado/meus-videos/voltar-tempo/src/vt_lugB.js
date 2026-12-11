// Lugares e peças do BLOCO 2/3: escola (2025), rua 2018/2010, rua do tetra (1994), rua de 1962 com rádio, praça com coreto,
// carrinho de bebê, carro quadrado, orelhão, telefone de fio, galeria do celular, guardanapo em 3D.
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex, luzToon } from './motor/toon.js';
import { rng } from './motor/core.js';
import * as PB from '../../../mundo/cidade/publicos.js';
import * as NT from '../../../mundo/cidade/natureza.js';
import { reboco, calcada, grama } from '../../../mundo/cidade/texturas.js';
import { rua, ceu } from './lugares2.js';
import { bandeirinhas } from './env_lugares.js';
import { desenhaGuardanapo } from './vt_casa.js';

const plano = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; return m; };
const sombra = (g) => { g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; };

/** Tela do celular com a GALERIA (fotos do dia a dia, nenhuma do museu). */
export function telaGaleria(x, W, H) { x.fillStyle = '#101014'; x.fillRect(0, 0, W, H); x.fillStyle = '#FFFFFF'; x.font = '700 22px Inter'; x.textAlign = 'left'; x.fillText('Fotos', 14, 34);
  x.font = '600 12px Inter'; x.fillStyle = '#9AA0AA'; x.fillText('ontem', 14, 58); const cores = ['#E8A04A', '#5AA84E', '#3E7CC8', '#E2443A', '#F2C230', '#8A5AC8', '#2EA8A8', '#C86A3A', '#6A8A3A'];
  for (let i = 0; i < 15; i++) { const cx = 4 + (i % 3) * (W - 8) / 3, cy = 66 + Math.floor(i / 3) * ((W - 8) / 3 + 3), s = (W - 8) / 3 - 3; x.fillStyle = cores[(i * 4) % 9]; x.fillRect(cx, cy, s, s);
    x.fillStyle = 'rgba(255,255,255,.35)'; if (i % 3 === 0) { x.beginPath(); x.arc(cx + s / 2, cy + s * .45, s * .22, 0, 7); x.fill(); } else if (i % 3 === 1) { x.fillRect(cx + s * .2, cy + s * .55, s * .6, s * .25); } else { x.beginPath(); x.moveTo(cx, cy + s); x.lineTo(cx + s * .5, cy + s * .4); x.lineTo(cx + s, cy + s); x.fill(); } } }

/** Carrinho de bebê (empurrado pela alça em -z). */
export function carrinhoBebe(cor = '#3E7CC8') { const g = new THREE.Group(); const cb = rb(.42, .3, .62, cor, 0, .55, 0, { out: .006, r: .06 }); g.add(cb);
  const capota = new THREE.Mesh(new THREE.SphereGeometry(.3, 14, 8, 0, Math.PI, 0, Math.PI / 2), toon(cor)); capota.rotation.set(-Math.PI / 2, 0, 0); capota.position.set(0, .66, .18); capota.scale.set(.72, 1, .9); g.add(capota);
  g.add(sph(.07, '#E8B898', 0, .74, -.05, { seg: 10 })); g.add(rb(.36, .05, .32, '#F4E8F0', 0, .71, -.12));
  for (const [x, z] of [[-.2, -.24], [.2, -.24], [-.2, .24], [.2, .24]]) g.add(cyl(.09, .09, .04, '#2A2A30', x, .09, z, { rot: [0, 0, Math.PI / 2], seg: 14, out: .004 }));
  g.add(cyl(.012, .012, .62, '#C8CCD2', 0, .64, -.42, { rot: [-.9, 0, 0], seg: 6 })); g.add(cyl(.016, .016, .44, '#2A2A30', 0, .88, -.66, { rot: [0, 0, Math.PI / 2], seg: 6 }));
  return sombra(g); }

/** Carro antigo quadrado (inventado, sem marca). Frente para +z. g.vidro(k): vidro da porta do motorista descendo. */
export function carroQuadrado(cor = '#C8302A') { const g = new THREE.Group(); g.add(rb(1.65, .55, 3.9, cor, 0, .55, 0, { out: .012, r: .04 }));
  g.add(rb(1.5, .5, 2.0, cor, 0, 1.06, -.25, { out: .01, r: .03 })); const vid = new THREE.MeshBasicMaterial({ color: '#A8C8D8', transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false });
  g.add(plano(1.38, .42, vid, 0, 1.08, .76, -.25)); g.add(plano(1.38, .42, vid, 0, 1.08, -1.26, .25, Math.PI));
  const lado = new THREE.Group(); g.add(lado); const jan = plano(.8, .4, vid, -.755, 1.08, .2, 0, -Math.PI / 2); g.add(jan); g.add(plano(.75, .4, vid, -.755, 1.08, -.7, 0, -Math.PI / 2)); g.add(plano(1.6, .4, vid, .755, 1.08, -.25, 0, Math.PI / 2));
  for (const [x, z] of [[-.75, 1.2], [.75, 1.2], [-.75, -1.25], [.75, -1.25]]) g.add(cyl(.3, .3, .2, '#1E1E22', x, .3, z, { rot: [0, 0, Math.PI / 2], seg: 16, out: .006 }));
  for (const x of [-.55, .55]) g.add(cyl(.09, .09, .02, '#F4F1D8', x, .62, 1.96, { rot: [Math.PI / 2, 0, 0], seg: 12 }));
  g.add(bx(1.7, .1, .1, '#C8CCD2', 0, .38, 1.98)); g.add(bx(1.7, .1, .1, '#C8CCD2', 0, .38, -1.98)); g.add(bx(.4, .12, .01, '#F4F1EA', 0, .55, -1.96));
  g.vidro = (k) => { jan.scale.y = 1 - .92 * k; jan.position.y = 1.08 - .2 * k; }; return sombra(g); }

/** Orelhão (cúpula laranja) com telefone de fio espiral. */
export function orelhao() { const g = new THREE.Group(); g.add(cyl(.05, .05, 2.1, '#8A8A90', 0, 1.05, -.25, { seg: 8 }));
  const cup = new THREE.Mesh(new THREE.SphereGeometry(.55, 18, 10, 0, Math.PI * 2, 0, Math.PI * .55), toon('#F2862E')); cup.scale.set(1, 1.1, .9); cup.position.set(0, 1.55, 0); cup.material.side = THREE.DoubleSide; g.add(cup);
  g.add(rb(.24, .4, .14, '#E8E2D0', 0, 1.42, -.2, { out: .006 })); const fone = rb(.06, .22, .06, '#2A2A30', -.16, 1.45, -.12, { out: .004 }); g.add(fone); g.fone = fone;
  const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push(new THREE.Vector3(-.12 + Math.cos(u * 40) * .02 - u * .04, 1.3 - u * .2, -.16 + Math.sin(u * 40) * .02)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .006, 4), toon('#2A2A30'))); return sombra(g); }

/** Rádio de válvula grande de madeira (frente +z). g.luz: mostrador aceso. */
export function radioValvula() { const g = new THREE.Group(); g.add(rb(.62, .42, .3, '#7A4A26', 0, .21, 0, { out: .008, r: .08 })); g.add(plano(.34, .26, toon('#D8C8A0'), -.08, .22, .152));
  for (let i = 0; i < 7; i++) g.add(bx(.3, .008, .005, '#6A4A2A', -.08, .12 + i * .035, .156)); const mostr = new THREE.Mesh(new THREE.PlaneGeometry(.14, .06), new THREE.MeshBasicMaterial({ color: '#FFD890', toneMapped: false })); mostr.position.set(.19, .3, .152); g.add(mostr);
  for (const y of [.14, .21]) g.add(cyl(.025, .025, .02, '#3A2A1A', .19, y, .16, { rot: [Math.PI / 2, 0, 0], seg: 10 })); g.mostr = mostr; return sombra(g); }

/** Coreto de praça (octogonal, telhado). Centro na origem, piso a .5. */
export function coreto() { const g = new THREE.Group(); g.add(cyl(2.4, 2.5, .5, '#E8E0D0', 0, .25, 0, { seg: 8, out: .01 }));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; g.add(cyl(.07, .07, 2.4, '#F4F1EA', Math.cos(a) * 2.2, 1.7, Math.sin(a) * 2.2, { seg: 8, out: .004 })); if (i !== 2) g.add(bx(1.6, .06, .06, '#F4F1EA', Math.cos(a + Math.PI / 8) * 2.1, 1.3, Math.sin(a + Math.PI / 8) * 2.1, { rot: [0, -(a + Math.PI / 8) + Math.PI / 2, 0] })); }
  const tel = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.3, 8), toon('#A8402A')); tel.position.y = 3.55; tel.rotation.y = Math.PI / 8; g.add(tel); g.add(sph(.12, '#C9A030', 0, 4.25, 0, { seg: 8 })); return sombra(g); }

/** Fachada de casa antiga térrea (frente +z): janela (que pode ter rádio), porta, platibanda. */
function casaAntiga(cor, w = 6, comRadio = false) { const g = new THREE.Group(); g.add(tm(new THREE.BoxGeometry(w, 3.4, 4), toonTex(reboco(cor)), { pos: [0, 1.7, -2], out: .01 }));
  g.add(bx(w + .2, .4, .3, '#F4F1EA', 0, 3.55, .05)); const jan = plano(1.1, 1.0, toon(comRadio ? '#3A2A20' : '#5A6A78'), -1.2, 1.6, .02); g.add(jan);
  for (const [ww, h, x, y] of [[1.3, .1, -1.2, 2.15], [1.3, .1, -1.2, 1.05], [.1, 1.1, -1.8, 1.6], [.1, 1.1, -.6, 1.6]]) g.add(bx(ww, h, .1, '#4A6A5A', x, y, .05));
  g.add(bx(1.5, .08, .4, '#F4F1EA', -1.2, 1.06, .2)); g.add(bx(.95, 2.1, .08, '#5A3A26', 1.4, 1.05, .03)); return sombra(g); }

/** Rua de um ano. ano: 2018 | 2010 | 1994 | 1962. Ao longo de z, rua de largura RW centrada em x=0. */
export function ruaAno(c, ano, o = {}) {
  if (ano >= 2010) { const R = rua(c, { tipo: 'casas', hora: o.hora || 'dia', seed: ano % 97, carros: o.carros || [[1, -34, '#3E7CC8'], [1, 16, '#F4F1EA']], faixa: false }); return { ...R, FX: {} }; }
  const R0 = rng(ano); const g = new THREE.Group(); c.add(g);
  ceu(c, ano === 1962 ? [[0, '#8EB8D8'], [.5, '#D8E4E8'], [1, '#E8E0D0']] : [[0, '#5EA8E8'], [.45, '#A8D6F4'], [.55, '#E4F2FA'], [1, '#CFE4EE']]);
  luzToon(c, { r: 30, pos: [10, 18, 8], ki: 1.9, hemi: 1.4, sky: '#EAF2FF', ground: '#B9A898', key: '#FFF2DC', far: 120, target: [0, 0, -8] }); c.add(new THREE.AmbientLight('#FFFFFF', .25));
  c.fog = new THREE.Fog(ano === 1962 ? '#E0DCD0' : '#CFE4EE', 40, 140);
  const RW = 7, CW = 2.6, Z0 = -70, Z1 = 30, LEN = Z1 - Z0, ZM = (Z0 + Z1) / 2;
  // asfalto (1994) com pintura verde e amarela | paralelepípedo (1962)
  const tAsf = ctex(512, 512, (x, W, H) => { if (ano === 1962) { x.fillStyle = '#8A8478'; x.fillRect(0, 0, W, H); for (let j = 0; j < 16; j++) for (let i = 0; i < 12; i++) { x.fillStyle = ['#7A7468', '#948E80', '#6E6A60'][(i * 7 + j * 3) % 3]; x.fillRect(i * 44 + (j % 2) * 22, j * 32, 40, 28); } }
    else { x.fillStyle = '#5A5A60'; x.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${R0() > .5 ? 255 : 0},${R0() > .5 ? 255 : 0},${R0() > .5 ? 255 : 0},.05)`; x.fillRect(R0() * W, R0() * H, 3, 3); }
      // losango amarelo, faixas verdes (pintura de Copa)
      x.fillStyle = '#2E8E4A'; x.fillRect(0, 0, W, 60); x.fillRect(0, H - 60, W, 60); x.fillStyle = '#F2C230'; x.beginPath(); x.moveTo(W / 2, 90); x.lineTo(W - 70, H / 2); x.lineTo(W / 2, H - 90); x.lineTo(70, H / 2); x.fill();
      x.fillStyle = '#2F5EA8'; x.beginPath(); x.arc(W / 2, H / 2, 95, 0, 7); x.fill(); x.fillStyle = '#F4F1EA'; x.font = '900 46px Inter'; x.textAlign = 'center'; x.fillText('TETRA', W / 2, H / 2 + 16); } });
  tAsf.wrapS = tAsf.wrapT = THREE.RepeatWrapping; tAsf.repeat.set(1, LEN / RW); g.add(plano(RW, LEN, toonTex(tAsf), 0, 0, ZM, -Math.PI / 2));
  for (const s of [-1, 1]) { g.add(tm(new THREE.BoxGeometry(CW, .16, LEN), toonTex(calcada(ano === 1962 ? '#C8C0B0' : '#D8D0C0')), { pos: [s * (RW / 2 + CW / 2), .08, ZM] })); g.add(bx(.12, .17, LEN, '#B8B2A8', s * (RW / 2 + .06), .085, ZM)); }
  const cores = ano === 1962 ? ['#E8D8B8', '#C8D8C8', '#E8C8B0', '#D8D0E0', '#F0E4C8'] : ['#F2E0B0', '#9CC4B0', '#E8A08A', '#B8C8E8', '#F4F1EA'];
  const casas = []; for (const s of [-1, 1]) { let z = Z0, i = s > 0 ? 2 : 0; while (z < Z1) { const w = 6 + R0() * 2.5; const k = casaAntiga(cores[i % cores.length], w, ano === 1962 && s < 0 && i === 3);
    k.position.set(s * (RW / 2 + CW + 2 * 0), .16, z + w / 2); k.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; k.position.x = s * (RW / 2 + CW); g.add(k); casas.push({ k, s, z: z + w / 2, i }); z += w + .3; i++; } }
  // postes de madeira, árvores
  for (let z = Z0 + 5; z < Z1; z += 13) { const a = NT.arvore('comum', .9, z); a.position.set((z % 2 ? 1 : -1) * (RW / 2 + 1.6), .16, z); g.add(a); }
  if (ano === 1994) { for (let z = Z0 + 6; z < Z1; z += 7) { const b = bandeirinhas([-RW / 2 - CW, 3.2, z], [RW / 2 + CW, 3.2, z + 1], 22, z); g.add(b); } }
  return { g, RW, CW, casas, FX: ano === 1962 ? { old: 1, sep: .35, sat: .7, vig: .45 } : { sat: 1.15 } };
}

/** Praça de 1962: chão de pedra portuguesa, coreto, bancos, árvores, postes antigos. Banco do Gui em (0,0,0) virado para +z. */
export function praca62(c) {
  ceu(c, [[0, '#8EB8D8'], [.5, '#D8E4E8'], [1, '#E8E0D0']]); luzToon(c, { r: 18, pos: [7, 14, 9], ki: 1.8, hemi: 1.3, sky: '#EAF2FF', ground: '#B9A898', key: '#FFF2DC', far: 70 }); c.add(new THREE.AmbientLight('#FFF4E6', .3)); c.fog = new THREE.Fog('#E0DCD0', 25, 90);
  const g = new THREE.Group(); c.add(g);
  const tp = ctex(256, 256, (x, W, H) => { x.fillStyle = '#E8E2D4'; x.fillRect(0, 0, W, H); x.strokeStyle = '#3A3A3A'; x.lineWidth = 26; x.beginPath(); for (let i = -1; i < 4; i++) { x.moveTo(0, i * 90 + 40); for (let k = 0; k <= 8; k++) x.lineTo(k * 32, i * 90 + 40 + Math.sin(k * .8) * 30); } x.stroke(); });
  tp.wrapS = tp.wrapT = THREE.RepeatWrapping; tp.repeat.set(14, 14); g.add(plano(60, 60, toonTex(tp), 0, 0, 0, -Math.PI / 2));
  const cr = coreto(); cr.position.set(-2.5, 0, -9); g.add(cr);
  const banco = PB.bancoPraca('#2E7A5A'); banco.position.set(0, 0, 0); g.add(banco);
  const b2 = PB.bancoPraca('#2E7A5A'); b2.position.set(5, 0, -1); b2.rotation.y = -.4; g.add(b2);
  for (const [x, z, s] of [[-7, -3, 1.1], [7, -6, 1.2], [-9, -14, 1], [9, -15, 1.1], [4, 5, 1]]) { const a = NT.arvore('comum', s, x * 3 + z); a.position.set(x, 0, z); g.add(a); }
  for (const [x, z] of [[-3.5, -1], [3.5, -3]]) { const p = new THREE.Group(); p.add(cyl(.06, .08, 3, '#2A2A30', 0, 1.5, 0, { seg: 8 })); p.add(sph(.18, '#F4F0E0', 0, 3.1, 0, { seg: 10 })); p.position.set(x, 0, z); g.add(sombra(p)); }
  return { g, banco, coreto: cr, FX: { old: 1, sep: .35, sat: .7, vig: .45 } };
}

/** Guardanapo 3D (plano 0.24 x 0.3) com a conta desenhada; g.desenha(linhas, o). */
export function guardanapo3D() { const W = 480, H = 600; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.24, .3), new THREE.MeshToonMaterial({ map: tx })); m.castShadow = true; m.receiveShadow = true; let last = '';
  m.desenha = (linhas, o = {}) => { const key = JSON.stringify([Math.round(linhas * 20), o.rola | 0, o.circula && Math.round(o.circula * 20), o.treme && Math.round((o.t || 0) * 15)]); if (key === last) return; last = key; desenhaGuardanapo(x, W, H, linhas, { fs: 30, lh: 34, y0: 50, ...o }); tx.needsUpdate = true; };
  return m; }

/** Pátio da escola 2025 (reaproveita o pátio) — exportado em vt_b via lugares2.patio. */
export { patio } from './lugares2.js';
