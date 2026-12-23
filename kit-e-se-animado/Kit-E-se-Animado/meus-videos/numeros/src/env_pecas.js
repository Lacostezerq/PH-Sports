// Peças de "E se você nunca mais envelhecesse?": fotos pintadas (festa de 1958, montagem cômica, jornal, post),
// negativo, mural de investigação, tablet, contrato e caneta dourada, bengala, mala, bebê no colo, livro, globo, DNA.
import * as THREE from 'three';
import { rng } from './motor/core.js';
import { toon, toonTex, rb, bx, cyl, sph, ctex } from './motor/toon.js';
import { tela, notebook } from './objetos.js';
import * as M from '../../../mundo/cidade/moveis.js';
export { tela, notebook };

export const txt = (x, s, cx, cy, size, cor, peso = 900, al = 'center', fonte = 'Inter') => { x.fillStyle = cor; x.font = `${peso} ${size}px ${fonte}`; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };

// ===================================================================== DESENHOS 2D (as fotos)
/** Bonequinho 2D no estilo do vídeo (cabeça grande). o: pele, cabelo, roupa, calca, olhos ('aberto'|'fechado'|'bravo'), boca ('ri'|'o'|'reta'|'chora'), bolso, saia, coque. */
export function boneco(x, cx, cy, s, o = {}) {
  const pele = o.pele || '#E3AE86', roupa = o.roupa || '#9AA0A8';
  x.save(); x.translate(cx, cy); x.scale(s, s); x.lineJoin = 'round';
  // pernas
  x.fillStyle = o.calca || '#34343C'; if (o.saia) { x.beginPath(); x.moveTo(-26, 40); x.lineTo(26, 40); x.lineTo(34, 92); x.lineTo(-34, 92); x.fill(); x.fillStyle = pele; x.fillRect(-16, 92, 10, 30); x.fillRect(6, 92, 10, 30); }
  else { x.fillRect(-18, 60, 15, 62); x.fillRect(3, 60, 15, 62); }
  x.fillStyle = '#2A2020'; x.fillRect(-20, 118, 18, 8); x.fillRect(2, 118, 18, 8);
  // tronco
  x.fillStyle = roupa; x.beginPath(); x.roundRect(-26, -4, 52, 70, 12); x.fill();
  if (o.suspensorio) { x.fillStyle = '#3A2A22'; x.fillRect(-15, -4, 6, 64); x.fillRect(9, -4, 6, 64); }
  // braços (bolso = mão escondida)
  x.strokeStyle = roupa; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(-24, 6); x.lineTo(o.bolso ? -22 : -36, o.bolso ? 52 : 50); x.moveTo(24, 6); x.lineTo(o.colo ? 4 : 36, o.colo ? 30 : 50); x.stroke();
  if (o.colo) { x.fillStyle = '#F4F1EA'; x.beginPath(); x.ellipse(-4, 28, 22, 14, -.3, 0, 7); x.fill(); x.fillStyle = '#E8B898'; x.beginPath(); x.arc(-18, 22, 10, 0, 7); x.fill(); }
  // cabeça
  x.fillStyle = pele; x.beginPath(); x.arc(0, -36, 34, 0, 7); x.fill();
  x.fillStyle = o.cabelo || '#4A2A18'; x.beginPath(); x.arc(0, -42, 35, Math.PI * 1.02, Math.PI * 1.98); x.fill(); if (o.coque) { x.beginPath(); x.arc(0, -76, 13, 0, 7); x.fill(); }
  if (o.lenco) { x.fillStyle = o.lenco; x.beginPath(); x.arc(0, -44, 36, Math.PI * 1.05, Math.PI * 1.95); x.fill(); }
  // olhos
  x.fillStyle = '#1B1420'; x.strokeStyle = '#1B1420'; x.lineWidth = 3.5;
  for (const e of [-12, 12]) { if (o.olhos === 'fechado') { x.beginPath(); x.arc(e, -36, 6, .2, Math.PI - .2); x.stroke(); } else { x.beginPath(); x.ellipse(e, -36, 4.5, 6, 0, 0, 7); x.fill(); } }
  if (o.olhos === 'bravo') { x.beginPath(); x.moveTo(-18, -48); x.lineTo(-6, -44); x.moveTo(18, -48); x.lineTo(6, -44); x.stroke(); }
  if (o.cicatriz) { x.strokeStyle = '#A04642'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(9, -52); x.lineTo(15, -40); x.stroke(); }
  // boca
  x.strokeStyle = '#6A2A22'; x.fillStyle = '#6A2A22'; x.lineWidth = 3;
  if (o.boca === 'o') { x.beginPath(); x.ellipse(0, -18, 7, 9, 0, 0, 7); x.fill(); }
  else if (o.boca === 'chora') { x.beginPath(); x.ellipse(0, -18, 11, 8, 0, 0, 7); x.fill(); x.strokeStyle = '#7AC8F0'; x.lineWidth = 4; for (const e of [-14, 14]) { x.beginPath(); x.moveTo(e, -30); x.lineTo(e + Math.sign(e) * 4, -12); x.stroke(); } }
  else if (o.boca === 'reta') { x.beginPath(); x.moveTo(-6, -20); x.lineTo(6, -20); x.stroke(); }
  else { x.beginPath(); x.arc(0, -24, 9, .3, Math.PI - .3); x.stroke(); }
  x.restore();
}
const papelVelho = (x, w, h, cor = '#2A2230') => { x.fillStyle = cor; x.fillRect(0, 0, w, h); };
const grao = (x, w, h, seed = 1, n = 900, a = .12) => { const R = rng(seed); for (let i = 0; i < n; i++) { x.fillStyle = R() > .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; x.fillRect(R() * w, R() * h, 2, 2); } };
const sepia = (x, w, h, k = .55) => { x.globalCompositeOperation = 'color'; x.fillStyle = `rgba(140,100,60,${k})`; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; };
function bandeirinhas2D(x, w, y0, n, seed) { const R = rng(seed); const C = ['#E2443A', '#F2C230', '#2E8E5A', '#2E6FB8', '#F4F1EA']; x.strokeStyle = '#3A3A3A'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40; x.lineTo(u * w, y0 + Math.sin(Math.PI * u) * 30); } x.stroke(); for (let i = 1; i < n; i++) { const u = i / n, px = u * w, py = y0 + Math.sin(Math.PI * u) * 30; x.fillStyle = C[Math.floor(R() * 5)]; x.beginPath(); x.moveTo(px - 10, py); x.lineTo(px + 10, py); x.lineTo(px + 10, py + 22); x.lineTo(px, py + 15); x.lineTo(px - 10, py + 22); x.fill(); } }
/** A foto da festa junina de 1958. o.parte: 'esq' (só a mulher), 'dir' (só o menino), o.cor (sem sépia), o.vivo (rosto do menino em cor). */
export function pFesta(x, w, h, o = {}) {
  x.save(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#141830'); g.addColorStop(.6, '#3A2A3A'); g.addColorStop(1, '#5A4030'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#6A4A30'; x.fillRect(0, h * .72, w, h * .28);
  bandeirinhas2D(x, w, h * .08, 22, 3); bandeirinhas2D(x, w, h * .2, 18, 5);
  // fogueira (esquerda)
  const fx = w * .2, fy = h * .74; const rg = x.createRadialGradient(fx, fy - 30, 5, fx, fy - 30, 160); rg.addColorStop(0, 'rgba(255,200,90,.85)'); rg.addColorStop(1, 'rgba(255,140,40,0)'); x.fillStyle = rg; x.fillRect(0, 0, w, h);
  for (const [c, s] of [['#FF6A1A', 1], ['#FFB03A', .7], ['#FFE8A0', .4]]) { x.fillStyle = c; x.beginPath(); x.moveTo(fx - 40 * s, fy); x.quadraticCurveTo(fx - 20 * s, fy - 90 * s, fx, fy - 120 * s); x.quadraticCurveTo(fx + 20 * s, fy - 90 * s, fx + 40 * s, fy); x.fill(); }
  // gente ao fundo
  const R = rng(7); for (let i = 0; i < 6; i++) boneco(x, w * (.06 + R() * .9), h * .62, .45, { roupa: ['#8A5A4A', '#4A6A8A', '#7A7A5A'][i % 3], cabelo: '#2A1A14' });
  // poste com o menino (direita)
  const px = w * .78; x.fillStyle = '#5A3E28'; x.fillRect(px - 9, h * .12, 18, h * .7); x.fillRect(px - 40, h * .14, 80, 10); x.fillStyle = '#FFE0A0'; x.beginPath(); x.arc(px + 30, h * .18, 8, 0, 7); x.fill();
  if (o.parte !== 'esq') boneco(x, px + 30, h * .56, .95, { roupa: '#9AA0A8', suspensorio: true, bolso: true, boca: 'reta', cicatriz: true });
  // mulher de chita com a bebê
  if (o.parte !== 'dir') boneco(x, w * .45, h * .55, 1.2, { roupa: '#D8463A', saia: true, calca: '#D8463A', lenco: '#F4F1EA', cabelo: '#2E1E16', colo: true });
  if (o.cor !== true) sepia(x, w, h, .62); grao(x, w, h, 11, 1600, .1);
  if (o.vivo) { x.save(); x.globalAlpha = o.vivo; boneco(x, px + 30, h * .56, .95, { roupa: '#9AA0A8', suspensorio: true, bolso: true, boca: 'reta', cicatriz: true }); x.restore(); }
  x.restore();
}
/** Montagem cômica: 'noiva' (olho fechado), 'padre' (espirro), 'bebe' (batizado berrando). */
export function pComica(x, w, h, tipo) {
  papelVelho(x, w, h, tipo === 'noiva' ? '#C8B8A0' : tipo === 'padre' ? '#B8A890' : '#C0B4A8');
  if (tipo === 'noiva') { x.fillStyle = '#9A8A70'; x.fillRect(0, h * .75, w, h); boneco(x, w * .38, h * .55, 1.6, { roupa: '#F8F6F0', saia: true, calca: '#F8F6F0', olhos: 'fechado', coque: true, cabelo: '#3A2A1A' }); boneco(x, w * .64, h * .55, 1.7, { roupa: '#1E1E26', calca: '#1E1E26', boca: 'ri' }); }
  if (tipo === 'padre') { x.fillStyle = '#8A6A4A'; x.fillRect(w * .1, h * .2, w * .8, h * .1); boneco(x, w * .5, h * .55, 1.9, { roupa: '#1A1A20', calca: '#1A1A20', olhos: 'fechado', boca: 'o', cabelo: '#AAAAAA' }); x.fillStyle = 'rgba(200,230,255,.8)'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(w * .5 + 40 + i * 12, h * .36 + Math.sin(i) * 20, 4 + (i % 3) * 2, 0, 7); x.fill(); } }
  if (tipo === 'bebe') { x.fillStyle = '#7A8AA0'; x.beginPath(); x.ellipse(w * .5, h * .78, w * .25, h * .08, 0, 0, 7); x.fill(); boneco(x, w * .5, h * .52, 1.6, { roupa: '#F8F6F0', calca: '#F8F6F0', boca: 'chora', olhos: 'fechado', cabelo: '#E8B898', pele: '#F0C0A0' }); }
  sepia(x, w, h, .5); grao(x, w, h, tipo.length, 900, .08);
}
/** Converte o desenho em negativo (cores invertidas puxando pro laranja/azul). */
export function emNegativo(x, w, h) { x.globalCompositeOperation = 'difference'; x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#F0A060'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; }
/** Borda branca de foto antiga + data laranja. */
export function moldura(x, w, h, data) { x.strokeStyle = '#F4EEDC'; x.lineWidth = w * .05; x.strokeRect(0, 0, w, h); if (data) { x.font = `700 ${Math.round(h * .07)}px 'IBM Plex Mono'`; x.fillStyle = '#FF8A2A'; x.textAlign = 'right'; x.fillText(data, w * .92, h * .9); } }

// ===================================================================== OBJETOS 3D
/** Foto de papel (frente desenhada, verso com letra). paint(chave, fn) desenha a frente; verso(fn) desenha atrás. */
export function fotoPapel(w = .16, h = .11, res = 512) {
  const g = new THREE.Group(); const f = tela(w, h, res); f.material.side = THREE.FrontSide; g.add(f);
  const v = tela(w, h, 256); v.rotation.y = Math.PI; v.position.z = -.0005; g.add(v); v.paint('v', (x, W, H) => { x.fillStyle = '#EDE4D0'; x.fillRect(0, 0, W, H); });
  g.paint = (k, fn) => f.paint(k, fn); g.verso = (k, fn) => v.paint(k, fn); g.frente = f; return g;
}
/** Tira de negativo (moldura escura com furinhos) com a foto em negativo dentro; luz(k) acende por trás. */
export function negativo(painter = pFesta) {
  const g = new THREE.Group(); const t = tela(.2, .13, 512); g.add(t);
  t.paint('n', (x, W, H) => { x.fillStyle = '#2A1A10'; x.fillRect(0, 0, W, H); x.save(); x.translate(W * .1, H * .14); painter(x, W * .8, H * .72, {}); emNegativo(x, W * .8, H * .72); x.restore(); x.fillStyle = '#F0C89A'; for (let i = 0; i < 12; i++) { x.fillRect(8 + i * W / 12, 6, 16, 14); x.fillRect(8 + i * W / 12, H - 20, 16, 14); } });
  t.material.transparent = true; t.material.opacity = .92; t.material.side = THREE.DoubleSide; return g;
}
/** Mural de cortiça com fotos presas e barbante vermelho. fotos: lista de painters; mostra(k[]) liga cada foto (0..1 = voando/pregada). */
export function mural(fotos) {
  const g = new THREE.Group(); g.add(rb(2.4, 1.4, .04, '#B8865A', 0, 0, 0, { r: .02, out: .006 }));
  const cort = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.3), toonTex(ctex(512, 290, (x, w, h) => { x.fillStyle = '#C89A6A'; x.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 1400; i++) { x.fillStyle = R() > .5 ? '#B4865A' : '#D8AE7E'; x.fillRect(R() * w, R() * h, 2, 2); } })));
  cort.position.z = .021; g.add(cort);
  const pos = [[-.8, .3], [-.25, -.25], [.3, .32], [.82, -.22], [.0, .0]];
  const F = fotos.map((p, i) => { const f = fotoPapel(.36, .26, 512); f.paint('f' + i, (x, w, h) => { x.fillStyle = '#F4EEDC'; x.fillRect(0, 0, w, h); x.save(); x.translate(w * .05, h * .05); p(x, w * .9, h * .78); x.restore(); }); f.position.set(pos[i][0], pos[i][1], .04); f.rotation.z = (i % 2 ? -1 : 1) * .06; g.add(f);
    const al = sph(.018, '#D8262E', pos[i][0], pos[i][1] + .11, .06, { seg: 8 }); g.add(al); f.userData.al = al; f.userData.base = f.position.clone(); return f; });
  const fio = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pos.slice(0, fotos.length).map(([a, b]) => new THREE.Vector3(a, b + .11, .065))), new THREE.LineBasicMaterial({ color: '#D8262E' })); g.add(fio);
  g.mostra = (K) => { F.forEach((f, i) => { const k = K[i] ?? 0; f.visible = f.userData.al.visible = k > 0; const b = f.userData.base; const v = 1 - Math.min(1, k); f.position.set(b.x - v * 1.5, b.y + v * .6, b.z + v * 1.2); f.rotation.y = v * 1.2; f.scale.setScalar(1 + v * .5); }); fio.visible = K.every(k => k >= 1); fio.geometry.setDrawRange(0, Math.max(0, K.filter(k => k >= 1).length)); };
  g.fotos = F; return g;
}
/** Tablet (paint na tela). */
export function tablet() { const g = new THREE.Group(); g.add(rb(.26, .18, .012, '#1A1A20', 0, 0, 0, { r: .012, out: .003 })); const s = tela(.24, .16, 768); s.position.z = .007; g.add(s); g.tela = s; return g; }
/** Contrato (folha) e caneta dourada. */
export function contrato() { const g = new THREE.Group(); const f = tela(.21, .29, 256, false); f.rotation.x = -Math.PI / 2; g.add(f);
  f.paint('c', (x, w, h) => { x.fillStyle = '#FAF8F2'; x.fillRect(0, 0, w, h); txt(x, 'CONTRATO', w / 2, 26, 20, '#1A1A20', 900); for (let i = 0; i < 16; i++) { x.fillStyle = '#9A9AA4'; x.fillRect(22, 52 + i * 12, w - 44 - (i % 3) * 30, 4); } x.fillStyle = '#1A1A20'; x.fillRect(30, h - 40, 110, 2); txt(x, 'LABORATÓRIO VIANA', w / 2, h - 16, 11, '#5A5A64', 700); });
  g.folha = f; return g; }
export function caneta() { const g = new THREE.Group(); g.add(cyl(.006, .006, .14, '#D8A830', 0, 0, 0, { seg: 10, out: .002 })); g.add(cyl(.0065, .0065, .04, '#1A1A20', 0, .05, 0, { seg: 10 })); const p = new THREE.Mesh(new THREE.ConeGeometry(.006, .02, 8), toon('#E8C860')); p.position.y = -.08; p.rotation.x = Math.PI; g.add(p); return g; }
/** Bengala (ponta embaixo, cabo em cima). Origem no cabo. */
export function bengala() { const g = new THREE.Group(); g.add(cyl(.012, .012, .62, '#5A3A26', 0, -.31, 0, { seg: 8, out: .003 })); const c = new THREE.Mesh(new THREE.TorusGeometry(.04, .012, 6, 12, Math.PI), toon('#5A3A26')); c.position.set(.04, 0, 0); g.add(c); g.add(cyl(.014, .014, .02, '#1A1A1E', 0, -.62, 0, { seg: 8 })); return g; }
/** Mala de couro (origem na alça). */
export function mala() { const g = new THREE.Group(); g.add(rb(.38, .26, .12, '#7A4A2A', 0, -.16, 0, { r: .02, out: .005 })); g.add(bx(.39, .03, .125, '#4A2A1A', 0, -.12, 0)); const a = new THREE.Mesh(new THREE.TorusGeometry(.04, .008, 6, 12, Math.PI), toon('#3A2018')); a.position.y = -.03; g.add(a); return g; }
/** Bebê enrolado na manta (no colo). */
export function bebe(cor = '#F4F1EA') { const g = new THREE.Group(); const m = sph(.11, cor, 0, 0, 0, { seg: 12 }); m.scale.set(1.5, .85, .9); g.add(m); g.add(sph(.065, '#F0C0A0', .14, .03, 0, { seg: 12, out: .003 })); return g; }
/** Livro (abre(k): 0 fechado, 1 aberto). */
export function livro(cor = '#6A2A2A') { const g = new THREE.Group(); const a = new THREE.Group(), b = new THREE.Group(); g.add(a, b); a.add(bx(.12, .01, .17, cor, .06, 0, 0)); a.add(bx(.11, .012, .16, '#F4EEDC', .06, .011, 0)); b.add(bx(.12, .01, .17, cor, .06, 0, 0)); b.add(bx(.11, .012, .16, '#F4EEDC', .06, -.011, 0));
  g.abre = (k) => { b.rotation.z = Math.PI - k * Math.PI * .92; a.rotation.z = 0; }; g.abre(1); return g; }
/** Lanterna. */
export function lanterna() { const g = new THREE.Group(); g.add(cyl(.016, .016, .12, '#2A2A30', 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 10, out: .003 })); g.add(cyl(.024, .018, .03, '#3A3A44', 0, 0, .07, { rot: [Math.PI / 2, 0, 0], seg: 10 })); const l = new THREE.SpotLight('#FFF4D0', 6, 4, .4, .5); l.position.z = .08; l.target.position.z = 2; g.add(l, l.target); return g; }
/** Globo terrestre que gira (para "humanidade inteira"). */
export function globo(r = .3) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 24), toonTex(ctex(512, 256, (x, w, h) => { x.fillStyle = '#2E6FB8'; x.fillRect(0, 0, w, h); const R = rng(3); x.fillStyle = '#4FAE5A'; for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse(R() * w, h * (.2 + R() * .6), 20 + R() * 50, 12 + R() * 30, R() * 3, 0, 7); x.fill(); } x.fillStyle = '#F4F8FC'; x.fillRect(0, 0, w, 16); x.fillRect(0, h - 16, w, 16); })));
  g.add(m); const at = new THREE.Mesh(new THREE.SphereGeometry(r * 1.08, 32, 20), new THREE.MeshBasicMaterial({ color: '#8AD0FF', transparent: true, opacity: .18, side: THREE.BackSide })); g.add(at); g.gira = (t) => { m.rotation.y = t * .5; }; return g; }
/** Gota de sangue. */
export function gota(s = .08) { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 20, 16), toon('#C8202A', { emissive: '#5A0A0A', emissiveIntensity: .3 })); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { const k = y / s; p.setX(i, p.getX(i) * (1 - k * .85)); p.setZ(i, p.getZ(i) * (1 - k * .85)); p.setY(i, y * 1.6); } } m.geometry.computeVertexNormals(); return m; }
/** Fita de DNA 3D (gira; une(k) aproxima duas fitas como zíper). */
export function dna(n = 26, cor1 = '#4FD8FF', cor2 = '#FF6AA8') {
  const g = new THREE.Group(); const A = [], B = [], L = [];
  for (let i = 0; i < n; i++) { const a = sph(.035, cor1, 0, 0, 0, { seg: 8 }), b = sph(.035, cor2, 0, 0, 0, { seg: 8 }); a.material = new THREE.MeshBasicMaterial({ color: cor1 }); b.material = new THREE.MeshBasicMaterial({ color: cor2 }); const l = cyl(.008, .008, 1, '#E8F4FF', 0, 0, 0, { seg: 4 }); l.material = new THREE.MeshBasicMaterial({ color: '#D8ECFF', transparent: true, opacity: .7 }); g.add(a, b, l); A.push(a); B.push(b); L.push(l); }
  g.anima = (t, sep = 0) => { for (let i = 0; i < n; i++) { const y = (i - n / 2) * .06, ang = i * .45 + t * 1.2; const ax = Math.cos(ang) * .16, az = Math.sin(ang) * .16; A[i].position.set(ax - sep, y, az); B[i].position.set(-ax + sep, y, -az); const m = A[i].position.clone().add(B[i].position).multiplyScalar(.5); L[i].position.copy(m); L[i].scale.y = A[i].position.distanceTo(B[i].position); L[i].lookAt(B[i].position); L[i].rotateX(Math.PI / 2); L[i].visible = sep < .05; } };
  g.anima(0); return g;
}
/** Caixa de documentos antigos (carteiras com o mesmo rosto). */
export function caixaDocs() { const g = new THREE.Group(); g.add(rb(.4, .12, .28, '#6A4A30', 0, .06, 0, { r: .01, out: .005 }));
  const R = rng(5); for (let i = 0; i < 9; i++) { const d = tela(.09, .12, 128, false); d.paint('d' + i, (x, w, h) => { x.fillStyle = ['#2E4A7A', '#4A6A3A', '#7A3A2A'][i % 3]; x.fillRect(0, 0, w, h); x.fillStyle = '#F4EEDC'; x.fillRect(10, 30, w - 20, h - 40); boneco(x, w / 2, h * .74, .45, { roupa: '#9AA0A8', boca: 'reta', cicatriz: true }); });
    d.rotation.x = -Math.PI / 2 + .3; d.rotation.z = (R() - .5) * .5; d.position.set(-.13 + (i % 3) * .13, .13 + Math.floor(i / 3) * .005, -.08 + Math.floor(i / 3) * .08); g.add(d); } return g; }
/** Carro preto (antigo = 1960, arredondado; moderno = 2036). Frente para +z. */
export function carroPreto(antigo = false) { const c = M.carro(antigo ? '#1A1A1E' : '#121216', antigo ? 3 : 8); if (antigo) c.scale.set(1, 1.08, .95); return c; }
/** Bicicleta (para o flashback da queda). */
export const bicicleta = (cor = '#2E6FB8') => M.bicicletaParada(cor);
/** Placa de madeira com texto gravado (regras). */
export function placaMadeira(texto, w = 1.6, h = .34) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toonTex(ctex(1024, Math.round(1024 * h / w), (x, W, H) => { x.fillStyle = '#8A5A34'; x.fillRect(0, 0, W, H); const R = rng(texto.length); x.strokeStyle = 'rgba(60,30,10,.35)'; x.lineWidth = 2; for (let i = 0; i < 18; i++) { x.beginPath(); const y = R() * H; x.moveTo(0, y); x.bezierCurveTo(W * .3, y + 8, W * .6, y - 8, W, y + 4); x.stroke(); } txt(x, texto, W / 2, H / 2 + 3, H * .42, '#3A1E0A', 900); x.globalAlpha = .4; txt(x, texto, W / 2 + 2, H / 2 + 5, H * .42, '#E8C090', 900); }))); return p; }

// ===================================================================== MAIS DESENHOS (investigação, jornal, mapa, post, tablet)
/** Fotos antigas de cada ano com o Elias escondido (para o mural e a linha do tempo). */
export function pAno(x, w, h, ano) {
  const ceu = { 1964: '#C8D8E0', 1979: '#D8D0C0', 1995: '#E8C8A0', 2008: '#8A6A5A', 1938: '#B8B0A0' }[ano] || '#C8C0B0'; x.fillStyle = ceu; x.fillRect(0, 0, w, h); x.fillStyle = ano === 1995 ? '#9A6A40' : '#8A8A80'; x.fillRect(0, h * .72, w, h * .28);
  const R = rng(ano); if (ano === 1964) { x.fillStyle = '#3A6A3A'; x.beginPath(); x.arc(w * .82, h * .4, h * .22, 0, 7); x.fill(); x.fillStyle = '#5A4030'; x.fillRect(w * .8, h * .5, 14, h * .25); x.fillStyle = '#D8262E'; x.fillRect(w * .2, h * .55, w * .4, 6); }
  if (ano === 1979) { for (let i = 0; i < 4; i++) { x.fillStyle = '#2E8E4A'; x.fillRect(w * (.1 + i * .22), h * .2, w * .12, h * .1); x.fillStyle = '#F2C230'; x.beginPath(); x.arc(w * (.16 + i * .22), h * .25, 8, 0, 7); x.fill(); } }
  if (ano === 1995) { x.strokeStyle = '#7A8088'; x.lineWidth = 2; for (let i = -h; i < w; i += 18) { x.beginPath(); x.moveTo(i, h * .1); x.lineTo(i + h * .7, h * .8); x.moveTo(i + h * .7, h * .1); x.lineTo(i, h * .8); x.stroke(); } }
  if (ano === 2008) { x.fillStyle = '#C8B89A'; x.fillRect(w * .2, h * .05, w * .5, h * .7); x.fillStyle = '#FF7A2A'; for (let i = 0; i < 4; i++) x.fillRect(w * (.25 + (i % 2) * .22), h * (.15 + Math.floor(i / 2) * .25), w * .12, h * .12); x.fillStyle = 'rgba(30,30,34,.8)'; for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(w * (.3 + R() * .4), h * (.05 + R() * .2), 20 + R() * 30, 0, 7); x.fill(); } }
  for (let i = 0; i < 5; i++) boneco(x, w * (.1 + i * .16), h * .66, .5, { roupa: ['#8A5A4A', '#4A6A8A', '#7A7A5A'][i % 3] });
  boneco(x, ano === 1964 ? w * .84 : w * .88, h * .62, .62, { roupa: '#9AA0A8', suspensorio: true, bolso: true, boca: 'reta', cicatriz: true, colo: ano === 2008 });
  sepia(x, w, h, ano >= 1995 ? .3 : .6); grao(x, w, h, ano, 800, .09);
}
/** Site de acervo de jornal: páginas passando (k = rolagem 0..1). */
export function pAcervo(x, w, h, k) { x.fillStyle = '#F4F2EC'; x.fillRect(0, 0, w, h); x.fillStyle = '#1E3A5A'; x.fillRect(0, 0, w, h * .12); txt(x, 'ACERVO DIGITAL — JORNAL DA CIDADE', w * .04, h * .06, h * .05, '#FFFFFF', 800, 'left');
  const y0 = h * .16 - (k * 14 % 1) * h * .3; for (let i = 0; i < 6; i++) { const y = y0 + i * h * .3; x.fillStyle = '#DCD6C8'; x.fillRect(w * .05, y, w * .22, h * .25); x.fillStyle = '#2A2A30'; x.fillRect(w * .32, y + 8, w * .5, h * .035); x.fillStyle = '#9A9AA4'; for (let j = 0; j < 3; j++) x.fillRect(w * .32, y + h * (.08 + j * .05), w * (.6 - j * .1), h * .02); txt(x, String(1990 + ((Math.floor(k * 14) + i) % 30)), w * .9, y + 20, h * .045, '#8A4A2A', 800); } }
/** Capa do jornal de 2008 (incêndio, menino com criança no colo, manchete). */
export function pJornal(x, w, h, o = {}) { x.fillStyle = '#EEEAE0'; x.fillRect(0, 0, w, h); txt(x, 'JORNAL DA CIDADE', w / 2, h * .07, h * .07, '#1A1A1A', 900, 'center', 'Fraunces'); x.fillStyle = '#1A1A1A'; x.fillRect(w * .04, h * .12, w * .92, 3); txt(x, '14 DE MARÇO DE 2008', w / 2, h * .15, h * .025, '#3A3A3A', 700);
  x.save(); x.translate(w * .06, h * .19); pAno(x, w * .88, h * .5, 2008); x.restore();
  const L = ['JOVEM HERÓI NÃO IDENTIFICADO', 'FUGIU ANTES DA IMPRENSA CHEGAR']; L.forEach((l, i) => txt(x, l, w / 2, h * (.76 + i * .065), h * .05, '#1A1A1A', 900, 'center', 'Fraunces'));
  x.fillStyle = '#8A8A90'; for (let i = 0; i < 6; i++) x.fillRect(w * .06 + (i % 2) * w * .46, h * (.9 + Math.floor(i / 2) * .025), w * .42, 3); }
/** Mapa no celular com o pino caindo (k 0..1). */
export function pMapa(x, w, h, k) { x.fillStyle = '#EDE8DC'; x.fillRect(0, 0, w, h); x.strokeStyle = '#FFFFFF'; x.lineWidth = 22; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, h * (.1 + i * .17)); x.lineTo(w, h * (.05 + i * .19)); x.stroke(); x.beginPath(); x.moveTo(w * (.1 + i * .2), 0); x.lineTo(w * (.15 + i * .18), h); x.stroke(); }
  x.fillStyle = '#B8D8A8'; x.fillRect(w * .55, h * .3, w * .3, h * .14); const py = h * .45 - (1 - Math.min(1, k * 1.6)) * h * .4; x.fillStyle = '#E2443A'; x.beginPath(); x.arc(w / 2, py - 40, 34, 0, 7); x.fill(); x.beginPath(); x.moveTo(w / 2 - 28, py - 26); x.lineTo(w / 2, py + 10); x.lineTo(w / 2 + 28, py - 26); x.fill(); x.fillStyle = '#FFF'; x.beginPath(); x.arc(w / 2, py - 40, 12, 0, 7); x.fill();
  if (k > .6) { x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(w * .1, h * .62, w * .8, h * .2, 22); x.fill(); txt(x, 'SEBO CAPÍTULO', w / 2, h * .68, h * .045, '#1A1A1A', 900); txt(x, '● ABERTO AGORA', w / 2, h * .76, h * .04, '#2E9C5A', 900); } }
/** Celular grande (tela pintável). */
export function celular2() { const g = new THREE.Group(); g.add(rb(.075, .15, .01, '#1B1A20', 0, 0, 0, { r: .01, out: .003 })); const s = tela(.068, .138, 512); s.position.z = .0055; g.add(s); g.tela = s; return g; }
/** Folha de exame (2026 / 2031) para o consultório. */
export function pExame(x, w, h, ano, piscar = 0) { x.fillStyle = '#FDFDFB'; x.fillRect(0, 0, w, h); txt(x, 'HEMOGRAMA', w / 2, h * .08, h * .06, '#2A4A7A', 900); txt(x, String(ano), w / 2, h * .16, h * .05, '#D8262E', 900);
  const V = ['14,8', '42%', '5,1', '7.200', '210 mil', '92', '31', '0,9']; for (let i = 0; i < 8; i++) { x.fillStyle = '#8A98A8'; x.fillRect(w * .08, h * (.26 + i * .085), w * .4, h * .02); if (piscar > 0) { x.fillStyle = `rgba(255,220,80,${piscar})`; x.fillRect(w * .55, h * (.23 + i * .085), w * .38, h * .065); } txt(x, V[i], w * .74, h * (.27 + i * .085), h * .045, '#1A1A20', 800); } }
