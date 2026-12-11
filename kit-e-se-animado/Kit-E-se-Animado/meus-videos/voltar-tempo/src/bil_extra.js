// Peças extras: ônibus lotado por dentro, pilha gigante de dinheiro, chuva de notas, tela do celular, quadro de investigação.
import * as THREE from 'three';
import { rng } from './motor/core.js';
import { toon, tm, toonTex, rb, bx, cyl, sph, ctex, luzToon } from './motor/toon.js';
import { tela } from './objetos.js';
import { txt } from './bil_pecas.js';
import { plano, emis } from './bil_lugares.js';

/** Interior de ônibus (corre ao longo de z, de -5 a 4). Janelas com a rua passando (anima(t)). */
export function onibus(c, o = {}) {
  luzToon(c, { r: 7, pos: [2, 6, 3], ki: 1.0, hemi: 1.1, sky: '#FFF0D8' }); c.add(new THREE.AmbientLight('#FFF0DC', .45));
  const g = new THREE.Group(); c.add(g); const W = 2.5, L = 10, H = 2.3;
  g.add(plano(W, L, toon('#4A4A52'), 0, 0, -.5, -Math.PI / 2)); g.add(plano(W, L, toon('#E8E4DC'), 0, H, -.5, Math.PI / 2));
  const rua = ctex(1024, 256, (x, w, h) => { x.fillStyle = '#9ED0F0'; x.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 30; i++) { const bw = 30 + R() * 60, bh = 60 + R() * 160; x.fillStyle = ['#D8C8A8', '#C8A890', '#A8B8C8', '#E8D8B8'][i % 4]; x.fillRect(i * 36, h - bh, bw, bh); x.fillStyle = '#5A6A7A'; for (let k = 0; k < 6; k++) x.fillRect(i * 36 + 6, h - bh + 10 + k * 22, bw * .6, 8); } x.fillStyle = '#5A8A4A'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(i * 90 + 30, h * .78, 30, 0, 7); x.fill(); } });
  rua.wrapS = THREE.RepeatWrapping; const ruaM = new THREE.MeshBasicMaterial({ map: rua, toneMapped: false });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.0), ruaM); p.position.set(s * W / 2, 1.5, -.5); p.rotation.y = -s * Math.PI / 2; g.add(p);
    g.add(plano(L, 1.0, toon('#D8D2C4'), s * (W / 2 - .002), .5, -.5, 0, -s * Math.PI / 2)); g.add(plano(L, .3, toon('#D8D2C4'), s * (W / 2 - .002), 2.15, -.5, 0, -s * Math.PI / 2));
    for (let i = 0; i < 6; i++) g.add(bx(.04, 1.0, .06, '#9EA6B0', s * (W / 2 - .03), 1.5, -5 + i * 1.8)); }
  // bancos azuis e barras
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const b = new THREE.Group(); b.position.set(s * .8, 0, -4.6 + i * 1.5); g.add(b); b.add(rb(.8, .12, .45, '#2E5EA0', 0, .45, 0, { out: .006 })); b.add(rb(.8, .55, .1, '#2E5EA0', 0, .75, .22, { out: .006 })); b.add(bx(.05, .45, .05, '#6A6A74', 0, .22, 0)); }
  for (const s of [-1, 1]) g.add(cyl(.02, .02, L, '#C9CED6', s * .35, 1.95, -.5, { rot: [Math.PI / 2, 0, 0], seg: 8 }));
  for (let i = 0; i < 5; i++) g.add(cyl(.022, .022, H, '#F2C230', (i % 2 ? .38 : -.38), H / 2, -4 + i * 1.8, { seg: 8 }));
  for (let i = 0; i < 5; i++) { const l = tm(new THREE.BoxGeometry(.2, .03, 1.2), emis('#FFFFF0', .8), { pos: [0, H - .02, -4 + i * 1.8] }); g.add(l); }
  return { g, anima: (t) => { rua.offset.x = t * .35; } };
}
/** Pilha gigante de dinheiro (blocos de notas). tira(n): some n blocos do topo. bloco(): um bloco solto. */
export function pilhaDinheiro(c, nx = 22, ny = 16, nz = 14, o = {}) {
  const bw = .16, bh = .045, bd = .07; const N = nx * ny * nz;
  const t = ctex(256, 128, (x, w, h) => { x.fillStyle = '#4A9AA8'; x.fillRect(0, 0, w, h); x.fillStyle = '#6ABAC4'; for (let i = 0; i < 6; i++) x.fillRect(0, i * 22, w, 4); x.fillStyle = '#E8E2C8'; x.fillRect(w * .42, 0, w * .16, h); txt(x, 'R$', w * .5, h * .5, 30, '#3A6A4A'); });
  const m = new THREE.MeshToonMaterial({ map: t, emissive: '#1A4A4A', emissiveIntensity: .2 }); const im = new THREE.InstancedMesh(new THREE.BoxGeometry(bw, bh, bd), m, N); im.frustumCulled = false; im.castShadow = true;
  const P = []; const M = new THREE.Matrix4(); let i = 0;
  for (let y = 0; y < ny; y++) for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) { const p = [(a - nx / 2 + .5) * bw * 1.02, bh / 2 + y * bh * 1.04, (b - nz / 2 + .5) * bd * 1.04]; P.push(p); M.makeTranslation(...p); im.setMatrixAt(i++, M); }
  const g = new THREE.Group(); g.add(im); c.add(g); let vis = N;
  /** Deixa visíveis só n blocos (os de cima somem primeiro). */
  const mostra = (n) => { n = Math.max(0, Math.min(N, Math.round(n))); if (n === vis) return; const Z = new THREE.Matrix4().makeScale(0, 0, 0); for (let k = 0; k < N; k++) { if (k < n) M.makeTranslation(...P[k]); else M.copy(Z); im.setMatrixAt(k, M); } im.instanceMatrix.needsUpdate = true; vis = n; };
  const bloco = () => { const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m); b.castShadow = true; return b; };
  return { g, mostra, bloco, N, topo: (n) => P[Math.max(0, Math.min(N, n) - 1)], altura: ny * bh * 1.04, largura: nx * bw, fundo: nz * bd };
}
/** Chuva de notas de dinheiro (n notas caindo girando). anima(t). */
export function chuvaNotas(c, n = 160, area = [6, 4], y0 = 3.5, o = {}) {
  const t = ctex(128, 64, (x, w, h) => { x.fillStyle = o.cor || '#5AAAB8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2A6A74'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = '#E8E2C8'; x.beginPath(); x.arc(w / 2, h / 2, 16, 0, 7); x.fill(); txt(x, '100', w * .2, h * .3, 16, '#1A4A4A'); });
  const m = new THREE.MeshToonMaterial({ map: t, side: THREE.DoubleSide, emissive: '#1A3A3A', emissiveIntensity: .25 }); const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(.16, .075), m, n); im.frustumCulled = false; c.add(im);
  const R = rng(o.seed || 7); const D = Array.from({ length: n }, () => [(R() - .5) * area[0], R() * y0, (R() - .5) * area[1], R() * 6, .4 + R() * .5, R() * 6]); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  const anima = (tt, on = 1) => { D.forEach(([x, y, z, a, v, ph], i) => { const yy = ((y - tt * v) % y0 + y0) % y0 + .02; p.set(x + Math.sin(tt * 1.3 + ph) * .2, on ? yy : -10, z + Math.cos(tt + ph) * .15); e.set(tt * 2 + a, tt * 1.5 + ph, Math.sin(tt * 3 + a)); q.setFromEuler(e); M.compose(p, q, s); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; };
  anima(0); return { im, anima };
}
/** Carro esportivo desenhado (papel de parede do celular). */
export function pCarro(x, w, h, o = {}) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2A1A4A'); g.addColorStop(.6, '#E8582E'); g.addColorStop(1, '#2A1E1E'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.save(); x.translate(w / 2, h * .62); const s = w / 300; x.scale(s, s); x.fillStyle = '#E2302A'; x.beginPath(); x.moveTo(-120, 10); x.lineTo(-110, -18); x.lineTo(-50, -28); x.lineTo(-20, -48); x.lineTo(40, -48); x.lineTo(80, -24); x.lineTo(122, -16); x.lineTo(126, 10); x.closePath(); x.fill();
  x.fillStyle = '#1A1A2A'; x.beginPath(); x.moveTo(-14, -42); x.lineTo(36, -42); x.lineTo(64, -24); x.lineTo(-40, -24); x.closePath(); x.fill(); for (const wx of [-72, 78]) { x.fillStyle = '#111'; x.beginPath(); x.arc(wx, 10, 20, 0, 7); x.fill(); x.fillStyle = '#C9CED6'; x.beginPath(); x.arc(wx, 10, 9, 0, 7); x.fill(); } x.restore();
  if (o.hora !== false) { txt(x, o.hora || '07:12', w / 2, h * .16, h * .1, '#FFFFFF', 300); } }
/** Tela de celular genérica: chamada (o.chamada = nome), mensagem, seguidores, rede social. */
export function pCel(x, w, h, o = {}) {
  x.fillStyle = o.fundo || '#101418'; x.fillRect(0, 0, w, h);
  if (o.chamada) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1E2A3A'); g.addColorStop(1, '#0A0E14'); x.fillStyle = g; x.fillRect(0, 0, w, h); txt(x, o.sub || 'chamando...', w / 2, h * .2, w * .07, '#9AA8B8', 600); txt(x, o.chamada, w / 2, h * .28, w * .11, '#FFFFFF', 800);
    x.fillStyle = '#E8B898'; x.beginPath(); x.arc(w / 2, h * .45, w * .17, 0, 7); x.fill(); for (const [cx, cor] of [[.28, '#E2302A'], [.72, '#2EB84E']]) { if (o.so === 'nao' && cor !== '#E2302A') continue; x.fillStyle = cor; x.beginPath(); x.arc(w * cx, h * .82, w * .1, 0, 7); x.fill(); } return; }
  if (o.removido) { x.fillStyle = '#F4F6F8'; x.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const y = h * (.1 + i * .15); if (i < o.removido) { x.fillStyle = '#FFE4E4'; x.fillRect(w * .05, y, w * .9, h * .12); txt(x, 'VOCÊ FOI REMOVIDO', w / 2, y + h * .06, w * .065, '#D8302A', 800); } else { x.fillStyle = '#E4E8EC'; x.fillRect(w * .05, y, w * .9, h * .12); } } return; }
  if (o.seguidores !== undefined) { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); x.fillStyle = '#C98C66'; x.beginPath(); x.arc(w / 2, h * .2, w * .16, 0, 7); x.fill(); txt(x, '@repositor.bilionario', w / 2, h * .36, w * .065, '#1A1A1E', 700);
    txt(x, o.seguidores, w / 2, h * .5, w * .14, '#1A1A1E', 900); txt(x, 'seguidores', w / 2, h * .58, w * .06, '#6A6A74', 600); x.fillStyle = '#3E7CF0'; x.fillRect(w * .15, h * .66, w * .7, h * .07); txt(x, 'SEGUIR', w / 2, h * .695, w * .06, '#FFF', 800); return; }
  if (o.apagado) { x.fillStyle = '#050608'; x.fillRect(0, 0, w, h); return; }
}
/** Quadro de investigação (cortiça) com a linha do tempo TESTAMENTO → 3 SEMANAS → MORTE. k = 0..1 aparecendo. */
export function pQuadro(x, w, h, k = 1) {
  x.fillStyle = '#B88A5A'; x.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(90,60,30,${R() * .25})`; x.fillRect(R() * w, R() * h, 3, 3); }
  const card = (cx, cy, t1, t2, cor, kk) => { if (kk <= 0) return; x.save(); x.globalAlpha = Math.min(1, kk * 2); x.translate(cx, cy); x.rotate((R() - .5) * .08); x.fillStyle = '#FAF8F0'; x.fillRect(-w * .13, -h * .12, w * .26, h * .24); txt(x, t1, 0, -h * .03, h * .05, cor); txt(x, t2, 0, h * .05, h * .035, '#3A3A44', 700); x.fillStyle = '#D8302A'; x.beginPath(); x.arc(0, -h * .1, h * .02, 0, 7); x.fill(); x.restore(); };
  const P = [[.2, .5, 'TESTAMENTO', 'ASSINADO'], [.5, .3, '3 SEMANAS', 'DEPOIS...'], [.8, .5, 'MORTE', 'ARMANDO, 80']];
  x.strokeStyle = '#C8201A'; x.lineWidth = 5; const kl = Math.min(1, k * 1.2); x.beginPath(); x.moveTo(w * P[0][0], h * P[0][1]); x.lineTo(w * (P[0][0] + (P[1][0] - P[0][0]) * Math.min(1, kl * 2)), h * (P[0][1] + (P[1][1] - P[0][1]) * Math.min(1, kl * 2)));
  if (kl > .5) x.lineTo(w * (P[1][0] + (P[2][0] - P[1][0]) * (kl - .5) * 2), h * (P[1][1] + (P[2][1] - P[1][1]) * (kl - .5) * 2)); x.stroke();
  P.forEach(([cx, cy, a, b], i) => card(w * cx, h * cy, a, b, i === 1 ? '#C8201A' : '#1A1A1E', k * 3 - i));
  if (k > .9) { x.save(); x.translate(w * .5, h * .78); x.rotate(-.06); x.fillStyle = '#FAF8F0'; x.fillRect(-w * .12, -h * .07, w * .24, h * .14); txt(x, 'GUILHERME?', 0, 0, h * .055, '#1A1A1E'); x.restore(); }
}
