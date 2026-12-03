// Peças de "E se você ficasse bilionário?": envelope com lacre de cera, relógio dourado, gaveta, revista de 1998,
// capa "O REPOSITOR BILIONÁRIO", celular, documento, algemas, chave, pasta de couro, pendrive, carta, pão de queijo,
// gravações de câmera de segurança (desenho 2D), mapa do Brasil, retratos 2D.
import * as THREE from 'three';
import { rng } from './motor/core.js';
import { toon, tm, toonTex, rb, bx, cyl, sph, ctex } from './motor/toon.js';
import { tela } from './objetos.js';
export { tela };
export const txt = (x, s, cx, cy, size, cor, peso = 900, al = 'center', fonte = 'Inter') => { x.fillStyle = cor; x.font = `${peso} ${size}px ${fonte}`; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };
const ouroM = () => toon('#E8B828', { emissive: '#6A4A08', emissiveIntensity: .3 });

// ===================================================================== DESENHOS 2D
/** Retrato 2D (cabeça redonda): o.tipo 'armando98' | 'mane' | 'gui' | 'ricardo' | 'mae' | 'tiago'. */
export function retrato(x, cx, cy, s, o = {}) {
  const P = { armando98: { pele: '#E0A884', cabelo: '#8A847E', terno: '#2A2E38', grav: '#7A1E22', pinta: 1 }, mane: { pele: '#E0A884', cabelo: '#E8E4DC', bone: '#9A8C70', barba: '#E8E4DC', jaq: '#5E7FA6', pinta: 1 },
    gui: { pele: '#C98C66', cabelo: '#1E1410', colete: 1 }, ricardo: { pele: '#E0A884', cabelo: '#2A2420', terno: '#16161A', grav: '#2A2A30' }, mae: { pele: '#B87A52', cabelo: '#2A1A14', roupa: '#6FA8D8' }, tiago: { pele: '#7A4A30', cabelo: '#120C0A', bone: '#E2443A', colete: 1 } }[o.tipo || 'gui'];
  x.save(); x.translate(cx, cy); x.scale(s, s); x.lineJoin = 'round';
  // ombros / roupa
  x.fillStyle = P.terno || P.jaq || (P.colete ? '#2E8B4E' : P.roupa); x.beginPath(); x.roundRect(-110, 70, 220, 160, 60); x.fill();
  if (P.terno) { x.fillStyle = '#F4F6F8'; x.beginPath(); x.moveTo(-34, 70); x.lineTo(0, 150); x.lineTo(34, 70); x.fill(); x.fillStyle = P.grav; x.beginPath(); x.moveTo(-8, 82); x.lineTo(8, 82); x.lineTo(5, 150); x.lineTo(0, 160); x.lineTo(-5, 150); x.fill(); }
  if (P.colete) { x.fillStyle = '#F4F1EA'; x.fillRect(-26, 70, 52, 160); x.fillStyle = '#F8F6F0'; x.fillRect(40, 110, 50, 26); }
  if (P.jaq) { x.fillStyle = '#D8D2C6'; x.beginPath(); x.moveTo(-30, 70); x.lineTo(0, 120); x.lineTo(30, 70); x.fill(); }
  // cabeça
  x.fillStyle = P.pele; x.beginPath(); x.arc(0, 0, 92, 0, 7); x.fill(); x.strokeStyle = '#1B1420'; x.lineWidth = 5; x.stroke();
  for (const k of [-1, 1]) { x.fillStyle = P.pele; x.beginPath(); x.ellipse(k * 92, 8, 14, 22, 0, 0, 7); x.fill(); x.stroke(); }
  if (P.bone) { x.fillStyle = P.bone; x.beginPath(); x.arc(0, -16, 94, Math.PI * 1.02, Math.PI * 1.98); x.fill(); x.stroke(); x.beginPath(); x.ellipse(o.tipo === 'tiago' ? 0 : 20, -20, 96, 14, 0, 0, 7); x.fill(); x.stroke(); }
  else { x.fillStyle = P.cabelo; x.beginPath(); x.arc(0, -10, 95, Math.PI * 1.05, Math.PI * 1.95); x.fill(); }
  if (P.barba) { x.fillStyle = P.barba; x.beginPath(); x.arc(0, 18, 80, .15, Math.PI - .15); x.fill(); }
  // olhos, sobrancelhas, boca
  for (const e of [-32, 32]) { x.fillStyle = '#FFFFFF'; x.beginPath(); x.ellipse(e, 6, 17, 21, 0, 0, 7); x.fill(); x.strokeStyle = '#1B1420'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#2A1E1A'; x.beginPath(); x.arc(e + 2, 8, 10, 0, 7); x.fill(); x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc(e + 6, 3, 4, 0, 7); x.fill(); }
  x.strokeStyle = P.barba ? '#C8C4BC' : '#2A1E1A'; x.lineWidth = 7; x.lineCap = 'round'; for (const e of [-32, 32]) { x.beginPath(); x.moveTo(e - 16, -24 - (o.bravo ? -6 * Math.sign(e) : 0)); x.lineTo(e + 16, -24 + (o.bravo ? -6 * Math.sign(e) : 0)); x.stroke(); }
  x.strokeStyle = '#6A2A22'; x.lineWidth = 5; x.beginPath(); if (o.sorri) x.arc(0, 40, 22, .3, Math.PI - .3); else { x.moveTo(-14, 52); x.lineTo(14, 52); } x.stroke();
  if (P.pinta) { x.fillStyle = '#4A2A1E'; x.beginPath(); x.arc(30, 40, 6, 0, 7); x.fill(); }
  x.restore();
}
/** Grão + sépia por cima de um desenho (foto antiga). */
export function velho(x, w, h, seed = 1, k = .5) { const R = rng(seed); x.globalCompositeOperation = 'color'; x.fillStyle = `rgba(140,100,60,${k})`; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; for (let i = 0; i < 1400; i++) { x.fillStyle = R() > .5 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.12)'; x.fillRect(R() * w, R() * h, 2, 2); } }
/** Página da revista de 1998 com a única foto pública do Armando. */
export function pRevista98(x, w, h, o = {}) {
  x.fillStyle = '#EFE6D0'; x.fillRect(0, 0, w, h); txt(x, 'NEGÓCIOS', w * .08, h * .06, h * .035, '#8A2A22', 900, 'left'); txt(x, 'MARÇO 1998', w * .92, h * .06, h * .03, '#5A5048', 700, 'right');
  txt(x, 'O REI DOS MERCADOS', w / 2, h * .14, h * .06, '#1A1A1E', 900, 'center', 'Fraunces'); txt(x, 'Armando Vitorino e a rede Vitória', w / 2, h * .2, h * .03, '#3A3A44', 600);
  x.fillStyle = '#C8BEA8'; x.fillRect(w * .12, h * .25, w * .76, h * .5); retrato(x, w / 2, h * .48, w * .0024, { tipo: 'armando98' });
  x.fillStyle = '#5A5048'; for (let i = 0; i < 9; i++) x.fillRect(w * .1, h * (.8 + i * .02), w * (.35 + (i % 3) * .1), 4); for (let i = 0; i < 9; i++) x.fillRect(w * .55, h * (.8 + i * .02), w * (.3 + (i % 2) * .05), 4);
  velho(x, w, h, 7, .35);
}
/** Capa de revista "O REPOSITOR BILIONÁRIO" (o.golpista troca a manchete). */
export function pCapa(x, w, h, o = {}) {
  if (w > h * 1.05 && !o.retrato) { // tela deitada: revista em pé no meio, fundo de banca escuro com brilho
    const bg = x.createRadialGradient(w / 2, h / 2, h * .1, w / 2, h / 2, w * .7); bg.addColorStop(0, '#3A2A1A'); bg.addColorStop(1, '#0A0604'); x.fillStyle = bg; x.fillRect(0, 0, w, h);
    const cw = h * .7, ch = h * .92; x.save(); x.translate((w - cw) / 2, (h - ch) / 2); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 30; x.fillStyle = '#000'; x.fillRect(0, 0, cw, ch); x.shadowBlur = 0;
    x.beginPath(); x.rect(0, 0, cw, ch); x.clip(); pCapa(x, cw, ch, { ...o, retrato: true }); x.restore(); return; }
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#F2C230'); g.addColorStop(1, '#E2862E'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  txt(x, 'VEJA AGORA', w / 2, h * .08, h * .085, '#C8302A', 900, 'center', 'Fraunces'); retrato(x, w / 2, h * .52, w * .0036, { tipo: 'gui', sorri: !o.golpista });
  x.fillStyle = 'rgba(0,0,0,.65)'; x.fillRect(0, h * .78, w, h * .2); txt(x, o.golpista ? 'O REPOSITOR' : 'O REPOSITOR', w / 2, h * .83, h * .05, '#FFFFFF', 900);
  txt(x, o.golpista ? 'GOLPISTA' : 'BILIONÁRIO', w / 2, h * .91, h * .08, o.golpista ? '#FF3A2A' : '#F2C230', 900);
}
/** Gravação de câmera de segurança desenhada (corredor 7 de cima, um velhinho e um repositor).
 *  o: { data, hora, cena: 'conversa'|'banana'|'passa'|'chao'|'vazio', k (0..1 animação), sem: true = sem texto }. */
export function pCCTV(x, w, h, o = {}) {
  x.save(); x.fillStyle = '#0C140E'; x.fillRect(0, 0, w, h);
  // corredor em perspectiva
  const vx = w * .5, vy = h * .28; x.fillStyle = '#22322A'; x.beginPath(); x.moveTo(w * .3, h); x.lineTo(vx - w * .06, vy); x.lineTo(vx + w * .06, vy); x.lineTo(w * .7, h); x.fill();
  x.fillStyle = '#3A4E42'; x.beginPath(); x.moveTo(0, h * .1); x.lineTo(vx - w * .08, vy - h * .08); x.lineTo(vx - w * .08, vy + h * .04); x.lineTo(w * .3, h); x.lineTo(0, h); x.fill(); x.beginPath(); x.moveTo(w, h * .1); x.lineTo(vx + w * .08, vy - h * .08); x.lineTo(vx + w * .08, vy + h * .04); x.lineTo(w * .7, h); x.lineTo(w, h); x.fill();
  x.strokeStyle = '#5A7262'; x.lineWidth = Math.max(1, w / 300); for (let i = 1; i < 5; i++) { const y = h * .1 + i * h * .17; x.beginPath(); x.moveTo(0, y); x.lineTo(vx - w * .08, vy - h * .08 + i * h * .024); x.moveTo(w, y); x.lineTo(vx + w * .08, vy - h * .08 + i * h * .024); x.stroke(); }
  x.fillStyle = '#2A5A3A'; x.fillRect(vx - w * .05, vy - h * .14, w * .1, h * .04);
  const fig = (px, py, s, tipo, pose = 0) => { x.save(); x.translate(px, py); x.scale(s, s);
    const claro = '#B8D0BE', esc = '#6A8A74';
    if (pose === 'chao') { x.fillStyle = tipo === 'mane' ? esc : claro; x.beginPath(); x.ellipse(0, 10, 40, 20, 0, 0, 7); x.fill(); x.beginPath(); x.arc(-10, -24, 20, 0, 7); x.fill(); x.restore(); return; }
    x.fillStyle = tipo === 'mane' ? esc : claro; x.beginPath(); x.roundRect(-20, -50, 40, 60, 10); x.fill(); x.fillRect(-16, 10, 12, 40); x.fillRect(4, 10, 12, 40);
    x.fillStyle = '#C8DCCC'; x.beginPath(); x.arc(0, -70, 20, 0, 7); x.fill(); if (tipo === 'mane') { x.fillStyle = esc; x.beginPath(); x.ellipse(4, -84, 24, 8, 0, 0, 7); x.fill(); }
    if (pose === 'banana') { x.strokeStyle = '#E8F0C0'; x.lineWidth = 6; x.beginPath(); x.arc(30, -30, 12, 0, Math.PI); x.stroke(); }
    if (pose === 'ajoelha') { x.fillStyle = '#1C281F'; x.fillRect(-20, 20, 40, 30); }
    x.restore(); };
  const k = o.k || 0, cena = o.cena || 'conversa';
  if (cena === 'conversa' || cena === 'banana') { fig(w * .42, h * .74, h / 300, 'mane', cena === 'banana' && k > .5 ? 'banana' : 0); fig(w * .58, h * .76, h / 300, 'gui', cena === 'banana' && k < .5 ? 'banana' : 0); }
  if (cena === 'passa') { fig(w * (.2 + k * .2), h * .78, h / 290, 'mane'); }
  if (cena === 'chao') { fig(w * .44, h * .84, h / 300, 'mane', 'chao'); fig(w * .56, h * .8, h / 300, 'gui', 'ajoelha'); }
  // linhas e chiado
  for (let y = 0; y < h; y += 3) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, y, w, 1); }
  const R = rng(Math.floor((o.seed || 1) * 97 + k * 30)); for (let i = 0; i < w * h / 900; i++) { x.fillStyle = `rgba(200,255,210,${R() * .12})`; x.fillRect(R() * w, R() * h, 2, 2); }
  if (!o.sem) { const fs = Math.max(9, h * .07); x.font = `700 ${fs}px 'IBM Plex Mono'`; x.fillStyle = '#E8FFE8'; x.textBaseline = 'top'; x.textAlign = 'left'; x.fillText(o.data || 'QUA 12/11', w * .03, h * .03); x.textAlign = 'right'; x.fillText(o.hora || '09:40', w * .97, h * .03); x.textAlign = 'left'; x.fillText('CAM 07', w * .03, h * .88);
    if (o.rec !== false) { x.fillStyle = '#FF3A2A'; x.beginPath(); x.arc(w * .9, h * .92, fs * .3, 0, 7); x.fill(); } }
  if (o.vermelho) { x.strokeStyle = '#FF2A2A'; x.lineWidth = Math.max(2, w / 120); x.strokeRect(2, 2, w - 4, h - 4); }
  x.restore();
}
/** Grade de n×n gravações de câmera (QUA em datas diferentes). */
export function pGrade(x, w, h, n, o = {}) { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const cw = w / n, ch = h / n; const datas = ['12/11', '05/11', '29/10', '22/10', '15/10', '08/10', '01/10', '24/09', '17/09', '10/09', '03/09', '27/08'];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = i * n + j; x.save(); x.translate(j * cw + 1, i * ch + 1); pCCTV(x, cw - 2, ch - 2, { data: 'QUA ' + datas[k % datas.length], hora: '09:40', cena: (k + (o.fase || 0)) % 3 ? 'conversa' : 'banana', k: ((k * .37 + (o.fase || 0)) % 1), seed: k + 1, sem: n > 6 }); x.restore(); } }
/** Mapa do Brasil (silhueta simplificada) com pontos dourados. k: quantos (0..1) acesos. */
export function pMapa(x, w, h, k = 1, o = {}) {
  x.fillStyle = o.fundo || '#0E1A2A'; x.fillRect(0, 0, w, h); const B = [[.42, .08], [.55, .1], [.62, .18], [.78, .22], [.88, .34], [.86, .44], [.78, .52], [.72, .66], [.62, .74], [.56, .86], [.48, .94], [.44, .86], [.4, .74], [.3, .66], [.24, .56], [.14, .48], [.12, .38], [.2, .28], [.3, .2], [.36, .12]];
  x.fillStyle = '#1E5A3A'; x.strokeStyle = '#3AA86A'; x.lineWidth = 4; const pth = new Path2D(); B.forEach(([a, b], i) => i ? pth.lineTo(a * w, b * h) : pth.moveTo(a * w, b * h)); pth.closePath(); x.fill(pth); x.stroke(pth);
  const n = o.n || 255, R = rng(5); const on = Math.round(n * k); for (let i = 0; i < n; i++) { let px, py; for (let t = 0; t < 30; t++) { px = .2 + R() * .62; py = .15 + R() * .7; if (x.isPointInPath(pth, px * w, py * h)) break; } if (i >= on) continue; x.fillStyle = o.cor || '#F2C230'; x.beginPath(); x.arc(px * w, py * h, Math.max(2, w / 260), 0, 7); x.fill(); }
}

// ===================================================================== OBJETOS 3D
/** Envelope amarelado com lacre de cera vermelha "A" e "SÓ ABRA DAQUI A UM ANO". k = 0..1 a escrita aparecendo. quebra(k) racha o lacre. */
export function envelope(o = {}) {
  const g = new THREE.Group(); const W = .24, H = .16; const t = tela(W, H, 768, false); g.add(t);
  const pinta = (kk) => t.paint('e' + Math.round(kk * 40), (x, w, h) => { x.fillStyle = '#E8D8B0'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,90,40,.25)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(w / 2, h * .55); x.lineTo(w, 0); x.stroke();
    const R = rng(3); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(120,90,40,${R() * .07})`; x.fillRect(R() * w, R() * h, 3, 3); }
    const s = 'SÓ ABRA DAQUI A UM ANO'; const n = Math.floor(s.length * kk); x.font = `700 ${h * .12}px Caveat`; x.fillStyle = '#2A2A5A'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(s.slice(0, n), w * .12, h * .8); });
  pinta(o.escrito ?? 1); g.escreve = pinta;
  const lacre = new THREE.Group(); lacre.position.set(0, .005, .004); g.add(lacre);
  const pedacos = []; for (let i = 0; i < 6; i++) { const a0 = i / 6 * Math.PI * 2; const p = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .008, 8, 1, false, a0, Math.PI / 3), toon('#A8141C', { emissive: '#3A0408', emissiveIntensity: .3 })); p.rotation.x = Math.PI / 2; lacre.add(p); pedacos.push({ p, a: a0 + Math.PI / 6 }); }
  const letra = new THREE.Mesh(new THREE.PlaneGeometry(.04, .04), new THREE.MeshBasicMaterial({ map: ctex(128, 128, (x) => { txt(x, 'A', 64, 70, 100, '#6A0A10', 900, 'center', 'Fraunces'); }), transparent: true })); letra.position.z = .0045; lacre.add(letra);
  g.quebra = (k) => { pedacos.forEach(({ p, a }, i) => { p.position.set(Math.cos(a) * k * .08, Math.sin(a) * k * .08 - k * k * .1, k * .03 * (i % 3)); p.rotation.z = k * (i - 3); }); letra.visible = k < .05; };
  g.lacre = lacre; return g;
}
/** Carta desdobrada (papel amarelado com letra de caneta tinteiro). o.linhas (n visíveis), o.tremida (verso). */
export function carta() { const g = new THREE.Group(); const t = tela(.21, .29, 640, false); g.add(t);
  g.set = (n = 12, verso = false) => t.paint('c' + n + verso, (x, w, h) => { x.fillStyle = '#EFE2C0'; x.fillRect(0, 0, w, h); const R = rng(9); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(120,90,40,${R() * .06})`; x.fillRect(R() * w, R() * h, 4, 4); }
    x.strokeStyle = '#2A2A5A'; x.lineCap = 'round'; if (verso) { x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 60; i++) { const px = w * .1 + i * w * .013, py = h * .45 + Math.sin(i * 1.7) * 6 + (i % 5) * 1.5; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); return; }
    x.lineWidth = 2.5; for (let l = 0; l < Math.min(n, 16); l++) { x.beginPath(); for (let i = 0; i < 50; i++) { const px = w * .1 + i * w * .016, py = h * (.1 + l * .05) + Math.sin(i * 2.1 + l) * 3; if (i % 9 === 0) x.moveTo(px, py); else x.lineTo(px, py); } x.stroke(); } });
  g.set(16); return g; }
/** Relógio dourado gigante (fase rica). */
export function relogioOuro(s = 1) { const g = new THREE.Group(); const o = ouroM(); g.add(tm(new THREE.CylinderGeometry(.05, .05, .02, 32), o, { out: .003 })); g.add(cyl(.042, .042, .004, '#F4F1E6', 0, .011, 0, { seg: 32 }));
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; const d = sph(.004, '#E8B828', Math.cos(a) * .034, .014, Math.sin(a) * .034, { seg: 6 }); d.material = new THREE.MeshBasicMaterial({ color: '#BFE8FF' }); g.add(d); }
  g.add(bx(.003, .002, .028, '#1A1A1E', 0, .014, -.01)); for (const s2 of [-1, 1]) { const p = bx(.04, .012, .09, o, 0, 0, s2 * .085); g.add(p); } g.scale.setScalar(s); return g; }
/** Gaveta de madeira escura (abre(k)) com fundo onde ficam o envelope e o relógio. */
export function gaveta() { const g = new THREE.Group(); g.add(rb(.7, .5, .5, '#3A2418', 0, .25, 0, { out: .008 })); const d = new THREE.Group(); g.add(d); d.add(bx(.6, .02, .44, '#4A2E1E', 0, .3, 0)); for (const s of [-1, 1]) d.add(bx(.02, .14, .44, '#4A2E1E', s * .3, .37, 0)); d.add(bx(.6, .14, .02, '#4A2E1E', 0, .37, -.22)); const fr = rb(.66, .18, .03, '#5A3A26', 0, .38, .235, { out: .005 }); d.add(fr); d.add(cyl(.012, .012, .1, '#C9A24A', 0, .38, .26, { rot: [0, 0, Math.PI / 2], seg: 8 }));
  g.add(rb(.72, .04, .52, '#2A180E', 0, .52, 0)); g.abre = (k) => { d.position.z = k * .3; }; g.fundo = d; return g; }
/** Celular (tela 2D trocável). */
export function celularB() { const g = new THREE.Group(); g.add(rb(.075, .15, .012, '#1B1A20', 0, 0, 0, { r: .01, out: .003 })); const s = tela(.068, .138, 512); s.position.z = .0065; g.add(s); g.tela = s; return g; }
/** Pasta de couro do advogado. */
export function pasta() { const g = new THREE.Group(); g.add(rb(.42, .3, .08, '#5A3420', 0, 0, 0, { r: .02, out: .005 })); g.add(cyl(.012, .012, .12, '#3A2010', 0, .18, 0, { rot: [0, 0, Math.PI / 2], seg: 6 })); g.add(bx(.06, .03, .085, '#C9A24A', 0, .1, 0)); return g; }
/** Documento/folha (texto). */
export function documento(titulo = 'TESTAMENTO', o = {}) { const t = tela(.21, .29, 512, false); t.paint('d' + titulo, (x, w, h) => { x.fillStyle = '#FAF8F2'; x.fillRect(0, 0, w, h); txt(x, titulo, w / 2, h * .08, h * .05, '#1A1A1E', 900); x.fillStyle = '#8A8A90'; for (let i = 0; i < 16; i++) x.fillRect(w * .1, h * (.16 + i * .04), w * (.6 + (i % 3) * .1), 4);
  if (o.nome) { txt(x, o.nome, w / 2, h * .82, h * .06, '#1A3A8A', 900); } if (o.carimbo) { x.save(); x.translate(w * .6, h * .9); x.rotate(-.2); x.strokeStyle = o.cc || '#C8302A'; x.lineWidth = 6; x.strokeRect(-w * .28, -h * .04, w * .56, h * .08); txt(x, o.carimbo, 0, 0, h * .045, o.cc || '#C8302A', 900); x.restore(); } }); return t; }
/** Algemas balançando. */
export function algemas() { const g = new THREE.Group(); const m = toon('#C9CED6', { emissive: '#3A3A44', emissiveIntensity: .2 }); for (const s of [-1, 1]) { const a = tm(new THREE.TorusGeometry(.045, .008, 8, 20), m, { out: .002 }); a.position.x = s * .06; g.add(a); } g.add(cyl(.004, .004, .04, m, 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 6 })); return g; }
/** Caixinha com chave (presente do apartamento). */
export function caixinhaChave() { const g = new THREE.Group(); g.add(rb(.12, .06, .12, '#C8302A', 0, .03, 0, { r: .01, out: .003 })); const t = new THREE.Group(); t.position.set(0, .06, -.06); g.add(t); t.add(rb(.125, .02, .125, '#C8302A', 0, .01, .06, { r: .008, out: .003 })); const ch = new THREE.Group(); ch.position.y = .065; g.add(ch); ch.add(tm(new THREE.TorusGeometry(.015, .004, 6, 12), ouroM())); ch.add(bx(.05, .006, .008, ouroM(), .03, 0, 0)); g.tampa = t; g.chave = ch; return g; }
/** Pão de queijo. */
export function paoQueijo() { const m = sph(.03, '#E8B860', 0, 0, 0, { seg: 10, out: .003 }); m.scale.set(1, .8, 1); const g = new THREE.Group(); g.add(m); return g; }
/** Saco de pão de papel. */
export function sacoPao() { const g = new THREE.Group(); g.add(rb(.2, .28, .12, '#D9B07A', 0, .14, 0, { out: .005, r: .01 })); for (let i = 0; i < 3; i++) { const p = sph(.05, '#D9984A', -.05 + i * .05, .3, 0, { seg: 8, out: .003 }); p.scale.set(1.3, .8, 1); g.add(p); } return g; }
/** Garrafinha d'água. */
export function garrafinha() { const g = new THREE.Group(); g.add(tm(new THREE.CylinderGeometry(.025, .025, .13, 12), new THREE.MeshToonMaterial({ color: '#BFE8F8', transparent: true, opacity: .8 }), { pos: [0, .065, 0] })); g.add(cyl(.012, .012, .02, '#2E6FB8', 0, .14, 0, { seg: 8 })); return g; }
/** Pendrive. */
export function pendrive() { const g = new THREE.Group(); g.add(rb(.05, .015, .02, '#C8302A', 0, 0, 0, { r: .004, out: .002 })); g.add(bx(.015, .008, .014, '#C9CED6', .032, 0, 0)); return g; }
/** Sacolinha de plástico do Seu Mané. */
export function sacolinha() { const g = new THREE.Group(); const m = new THREE.MeshToonMaterial({ color: '#F4F1EA', transparent: true, opacity: .9 }); const s = tm(new THREE.SphereGeometry(.07, 12, 10), m, { out: .002 }); s.scale.set(1, 1.3, .6); s.position.y = -.1; g.add(s); for (const k of [-1, 1]) { const a = tm(new THREE.TorusGeometry(.025, .005, 6, 10, Math.PI), m); a.position.set(k * .025, -.01, 0); g.add(a); } return g; }
/** Placa "VENDIDA". */
export function placaVendida() { const g = new THREE.Group(); g.add(bx(.06, 1.4, .06, '#6A4A30', 0, .7, 0)); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .6), toonTex(ctex(512, 256, (x, w, h) => { x.fillStyle = '#C8302A'; x.fillRect(0, 0, w, h); txt(x, 'VENDIDA', w / 2, h / 2, 110, '#FFFFFF'); }))); p.position.set(0, 1.3, .04); g.add(p); return g; }
/** Fita amarela de interdição (x0..x1 na altura y). */
export function fitaInterdicao(w = 3) { const t = ctex(512, 64, (x, W, H) => { x.fillStyle = '#F2C230'; x.fillRect(0, 0, W, H); for (let i = -2; i < 20; i++) { x.fillStyle = '#1A1A1E'; x.beginPath(); x.moveTo(i * 40, 0); x.lineTo(i * 40 + 20, 0); x.lineTo(i * 40 - 10, H); x.lineTo(i * 40 - 30, H); x.fill(); } txt(x, 'INTERDITADO', W / 2, H / 2, 38, '#1A1A1E'); x.fillStyle = '#F2C230'; });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, .12), new THREE.MeshToonMaterial({ map: t, side: THREE.DoubleSide })); return m; }
/** Trava de roda amarela. */
export function travaRoda() { const g = new THREE.Group(); g.add(rb(.12, .4, .5, '#F2C230', 0, .2, 0, { out: .006 })); g.add(cyl(.18, .18, .06, '#F2C230', .08, .3, 0, { rot: [0, 0, Math.PI / 2], seg: 16, out: .005 })); g.add(bx(.08, .08, .08, '#1A1A1E', .12, .3, 0)); return g; }
/** Carimbo de borracha. */
export function carimbo(cor = '#C8302A') { const g = new THREE.Group(); g.add(cyl(.02, .025, .1, '#5A3A26', 0, .1, 0, { seg: 10, out: .003 })); g.add(sph(.03, '#5A3A26', 0, .16, 0, { seg: 10 })); g.add(rb(.1, .02, .07, '#3A3A44', 0, .04, 0, { out: .003 })); g.add(bx(.09, .01, .06, cor, 0, .025, 0)); return g; }
/** Bola (Ricardo criança). */
export function bola() { return sph(.11, '#F4F1EA', 0, 0, 0, { seg: 14, out: .004 }); }
/** Mala (a esposa indo embora). */
export function malaV() { const g = new THREE.Group(); g.add(rb(.4, .3, .14, '#7A3A2A', 0, -.18, 0, { r: .02, out: .005 })); g.add(tm(new THREE.TorusGeometry(.04, .008, 6, 10, Math.PI), toon('#3A2010'), { pos: [0, -.03, 0] })); return g; }
/** Copo de microfone (entrevista). */
export function microfone(cor = '#C8302A') { const g = new THREE.Group(); g.add(cyl(.012, .016, .2, '#1A1A1E', 0, -.1, 0, { seg: 8, out: .002 })); g.add(sph(.028, '#3A3A44', 0, .02, 0, { seg: 10 })); g.add(rb(.05, .04, .05, cor, 0, -.03, 0, { r: .008 })); return g; }
/** Flash de câmera de fotógrafo. */
export function maquinaFoto() { const g = new THREE.Group(); g.add(rb(.14, .09, .07, '#1A1A1E', 0, 0, 0, { r: .01, out: .003 })); g.add(cyl(.03, .03, .05, '#2A2A30', 0, 0, .05, { rot: [Math.PI / 2, 0, 0], seg: 12 })); const f = bx(.06, .03, .02, '#F4F1EA', 0, .07, 0); g.add(f); g.flash = f; return g; }
/** Placa de lata (corredor) "VENCE AMANHÃ" flutuante — feita na UI. */
