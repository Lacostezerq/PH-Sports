// A casa do Guilherme em cada ano (2026, 2025, 2022, 2018) + peças: bolo de 16 velas, celular com o ano, pôster de jogo genérico,
// ventilador, travesseiro de herói genérico (verde e preto, relógio no pulso — inventado), vassoura, guardanapo da conta, caneta.
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex } from './motor/toon.js';
import { casa } from './deus_casa.js';
import { sprite } from './efeitos.js';
export { CASA } from './deus_casa.js';

const plano = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; return m; };
/** Pôster: 'jogo2026' (cidade neon), 'jogo2022' (aventura: espada e montanha), 'heroi2018' (herói genérico verde e preto). */
export function poster(tipo = 'jogo2026', w = .6, h = .85) {
  const t = ctex(256, 360, (x, W, H) => {
    if (tipo === 'jogo2026') { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1A1040'); g.addColorStop(1, '#5A1A6A'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { x.fillStyle = ['#2AD8FF', '#FF3AA8', '#FFD45A'][i % 3]; x.fillRect(10 + i * 27, H - 60 - (i * 37 % 140), 20, 200); } x.fillStyle = '#FFFFFF'; x.font = '900 40px Inter'; x.textAlign = 'center'; x.fillText('NEON RUN', W / 2, 60); }
    if (tipo === 'jogo2022') { x.fillStyle = '#7AB8E8'; x.fillRect(0, 0, W, H); x.fillStyle = '#4A7A5A'; x.beginPath(); x.moveTo(0, H * .7); x.lineTo(W * .35, H * .35); x.lineTo(W * .6, H * .6); x.lineTo(W * .8, H * .42); x.lineTo(W, H * .7); x.lineTo(W, H); x.lineTo(0, H); x.fill();
      x.strokeStyle = '#E8ECF0'; x.lineWidth = 12; x.beginPath(); x.moveTo(W * .3, H * .9); x.lineTo(W * .7, H * .5); x.stroke(); x.fillStyle = '#8A5A2A'; x.fillRect(W * .26, H * .86, 30, 14); x.fillStyle = '#FFE070'; x.font = '900 34px Fraunces'; x.textAlign = 'center'; x.fillText('A LENDA', W / 2, 50); x.fillText('DO VALE', W / 2, 90); }
    if (tipo === 'heroi2018') { x.fillStyle = '#1A1E22'; x.fillRect(0, 0, W, H); x.fillStyle = '#3AC84A'; x.fillRect(W * .3, 0, W * .4, H); heroi(x, W / 2, H * .55, 1); }
  });
  const m = plano(w, h, new THREE.MeshToonMaterial({ map: t }), 0, 0, 0); return m;
}
/** Herói genérico (inventado): máscara verde, roupa preta com faixa verde, relógio grande no pulso. */
function heroi(x, cx, cy, s) { x.save(); x.translate(cx, cy); x.scale(s, s);
  x.fillStyle = '#121418'; x.beginPath(); x.ellipse(0, 40, 46, 70, 0, 0, 7); x.fill(); x.fillStyle = '#3AC84A'; x.fillRect(-10, -20, 20, 120);
  x.fillStyle = '#F0C8A0'; x.beginPath(); x.arc(0, -50, 34, 0, 7); x.fill(); x.fillStyle = '#3AC84A'; x.fillRect(-34, -62, 68, 16); x.fillStyle = '#FFF'; x.fillRect(-22, -59, 14, 8); x.fillRect(8, -59, 14, 8);
  x.fillStyle = '#2A1A10'; x.beginPath(); x.arc(0, -66, 34, Math.PI, 0); x.fill();
  x.strokeStyle = '#121418'; x.lineWidth = 18; x.lineCap = 'round'; x.beginPath(); x.moveTo(40, 10); x.lineTo(80, -30); x.stroke(); x.fillStyle = '#3AC84A'; x.strokeStyle = '#121418'; x.lineWidth = 5; x.beginPath(); x.arc(80, -32, 16, 0, 7); x.fill(); x.stroke(); x.restore(); }
/** Travesseiro do herói genérico. */
export function travesseiroHeroi() { const t = ctex(256, 180, (x, W, H) => { x.fillStyle = '#DDF2D8'; x.fillRect(0, 0, W, H); heroi(x, W / 2, H * .55, .9); });
  const m = new THREE.Mesh(new THREE.BoxGeometry(.5, .12, .34, 6, 2, 6), toonTex(t)); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i) / .25, Z = p.getZ(i) / .17, Y = p.getY(i); p.setY(i, Y * (1 - .55 * Math.max(X * X, Z * Z) ** 2)); } m.geometry.computeVertexNormals(); m.castShadow = true; return m; }
/** Ventilador de pé. ang(t) gira a hélice. */
export function ventilador() { const g = new THREE.Group(); g.add(cyl(.16, .18, .04, '#E8E8EC', 0, .02, 0, { seg: 16, out: .004 })); g.add(cyl(.015, .015, 1.0, '#C8CCD2', 0, .5, 0, { seg: 8 }));
  const cab = new THREE.Group(); cab.position.set(0, 1.05, 0); g.add(cab); cab.add(sph(.06, '#E8E8EC', 0, 0, -.04, { seg: 10 })); const h = new THREE.Group(); cab.add(h); for (let i = 0; i < 3; i++) { const p = bx(.08, .16, .008, '#7AB8E8', 0, .09, 0); const q = new THREE.Group(); q.rotation.z = i * 2.09; q.add(p); h.add(q); }
  const gr = new THREE.Mesh(new THREE.TorusGeometry(.2, .006, 6, 24), toon('#C8CCD2')); cab.add(gr); g.gira = (t) => { h.rotation.z = t * 18; cab.rotation.y = Math.sin(t * .5) * .5; }; return g; }
/** Celular com a tela de bloqueio mostrando o ANO (o modelo muda: 2026 fino, 2022 com capinha laranja). */
export function celularAno(ano = '2026', o = {}) {
  const g = new THREE.Group(); const velho = o.velho; g.add(rb(.075, .15, .011, velho ? '#E2742A' : '#1E1E22', 0, 0, 0, { out: .002, r: .012 }));
  const t = ctex(180, 360, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, velho ? '#2A6A8A' : '#2A2050'); gr.addColorStop(1, velho ? '#1A3A4A' : '#0E0A20'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    x.fillStyle = '#FFFFFF'; x.textAlign = 'center'; x.font = '300 64px Inter'; x.fillText(o.hora || '07:12', W / 2, 92); x.font = '600 17px Inter'; x.fillText(o.data || 'terça-feira, 14 de outubro', W / 2, 122);
    x.font = '900 58px Inter'; x.fillStyle = '#FFD45A'; x.fillText(ano, W / 2, 210); x.fillStyle = '#FFFFFF66'; x.fillRect(W / 2 - 30, H - 20, 60, 5); });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(.066, .136), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); sc.position.z = .006; g.add(sc); g.tela = sc; return g; }
/** Bolo com velinhas em forma de "1" e "6" (acesas). Devolve grupo com .chamas (sprites) para animar. */
export function bolo16() { const g = new THREE.Group(); g.add(cyl(.2, .2, .02, '#F4F1EA', 0, .01, 0, { seg: 28, out: .004 })); g.add(cyl(.15, .15, .12, '#7A3A22', 0, .08, 0, { seg: 28, out: .006 })); g.add(cyl(.153, .153, .03, '#F4E8E0', 0, .135, 0, { seg: 28 }));
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; g.add(sph(.018, i % 2 ? '#E2443A' : '#F2C230', Math.cos(a) * .135, .15, Math.sin(a) * .135, { seg: 6 })); }
  const vela = (forma, x) => { const v = new THREE.Group(); v.position.set(x, .15, 0); g.add(v); const m = (w, h, px, py, rz = 0) => { const b = bx(w, h, .022, '#5AB0E8', px, py, 0, { out: .002 }); b.rotation.z = rz; v.add(b); };
    if (forma === '1') { m(.022, .11, 0, .055); m(.03, .02, -.012, .1, .7); } else { m(.022, .11, -.025, .055); m(.05, .022, 0, .1); m(.05, .022, 0, .0); m(.05, .022, 0, .05); m(.022, .05, .025, .025); }
    const ch = sprite('#FFC860', .05, .95); ch.position.set(forma === '1' ? 0 : -.025, .14, 0); v.add(ch); return ch; };
  g.chamas = [vela('1', -.05), vela('6', .05)]; const L = new THREE.PointLight('#FFB860', .9, 1.6, 1.6); L.position.y = .35; g.add(L); g.luz = L;
  g.anima = (t) => { g.chamas.forEach((c, i) => c.scale.setScalar(.05 * (1 + Math.sin(t * 19 + i * 2) * .15))); L.intensity = .35 + Math.sin(t * 23) * .07; }; g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; }
/** Vassoura (cabo ao longo de y, cerdas embaixo). */
export function vassoura() { const g = new THREE.Group(); g.add(cyl(.013, .013, 1.25, '#C8A060', 0, .62, 0, { seg: 8, out: .003 })); g.add(rb(.3, .05, .06, '#E2443A', 0, -.02, 0, { out: .004 })); g.add(rb(.28, .1, .045, '#E8D890', 0, -.09, 0, { out: .004 })); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; }
/** Caneta esferográfica azul (ao longo de y). */
export function canetaAzul() { const g = new THREE.Group(); g.add(cyl(.005, .005, .14, '#E8ECF0', 0, 0, 0, { seg: 8, out: .002 })); g.add(cyl(.0055, .0055, .03, '#2A4AC8', 0, .06, 0, { seg: 8 })); g.add(cyl(.004, .001, .014, '#C8CCD2', 0, -.077, 0, { seg: 8 })); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; }
/** Desenha o GUARDANAPO DA CONTA (papel de padaria, caneta azul). linhas: quantas linhas já escritas (pode ser fracionário). */
export const CONTA = ['DIA 1 = 1', 'DIA 2 = 4', 'DIA 3 = 8', 'DIA 4 = 16', 'DIA 5 = 32', 'DIA 6 = 64', 'DIA 7 = 128', 'DIA 8 = 256', 'DIA 9 = 512', 'DIA 10 = 1.024', 'DIA 11 = 2.048', 'DIA 12 = 4.096', 'DIA 13 = 8.192', 'DIA 14 = 16.384', 'DIA 15 = 32.768', 'DIA 16 = 65.536',
  'DIA 17 = 131.072', 'DIA 18 = 262.144', 'DIA 19 = 524.288', 'DIA 20 = 1.048.576', 'DIA 21 = 2.097.152', 'DIA 22 = 4.194.304', 'DIA 23 = 8.388.608', 'DIA 24 = 16.777.216', 'DIA 25 = 33.554.432', 'DIA 26 = 67.108.864 ANOS', 'DIA 27 = 134 MILHÕES', 'DIA 28 = 268 MILHÕES', 'DIA 29 = 536 MILHÕES', 'DIA 30 = 1 BILHÃO'];
export function desenhaGuardanapo(x, W, H, linhas, o = {}) {
  x.fillStyle = '#F8F4EA'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(180,170,150,.5)'; x.lineWidth = 2; for (let i = 0; i < 40; i++) { x.beginPath(); x.moveTo(0, i * H / 40); x.lineTo(W, i * H / 40 + 6); x.stroke(); }
  x.strokeStyle = '#D8CDB4'; x.lineWidth = 6; x.strokeRect(14, 14, W - 28, H - 28); // borda picotada
  const lh = o.lh || 46, y0 = (o.y0 ?? 70) - (o.rola || 0); x.font = `700 ${o.fs || 40}px Caveat`; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  for (let i = 0; i < Math.min(CONTA.length, Math.ceil(linhas)); i++) { const s = CONTA[i]; const f = Math.min(1, linhas - i); const y = y0 + i * lh; if (y < -20 || y > H + 40) continue;
    const treme = o.treme && i >= 26 ? Math.sin(i * 7 + (o.t || 0) * 30) * 2 : 0; x.fillStyle = i === 25 && o.circula ? '#C8202A' : '#1E3AA8'; x.save(); x.beginPath(); x.rect(0, y - lh, 60 + x.measureText(s).width * f, lh + 12); x.clip(); x.fillText(s, 60 + treme, y); x.restore(); }
  if (o.circula && linhas > 25.5) { const y = y0 + 25 * lh - 14; x.strokeStyle = '#C8202A'; x.lineWidth = 6; x.beginPath(); x.ellipse(W * .48, y, W * .44, lh * .75, -.02, 0, Math.PI * 2 * Math.min(1, o.circula)); x.stroke(); }
}
/** A casa do ano: esconde coisas do outro vídeo, põe pôster, ventilador, celular carregando no criado-mudo. o.ano: 2026|2025|2022|2018|2010. */
export function casaVT(c, o = {}) {
  const C = casa(c, { hora: o.hora || 'manha', corte: o.corte, semTeto: o.semTeto }); C.riscos.visible = false; C.trav.visible = false; C.desfib.visible = false; C.relogio.visible = o.ano === 2026 || !o.ano;
  const ano = o.ano || 2026; const P = poster(ano >= 2025 ? 'jogo2026' : ano >= 2022 ? 'jogo2022' : 'heroi2018'); P.position.set(-2.5, 1.6, -1.68); c.add(P);
  const P2 = poster(ano >= 2022 ? 'jogo2022' : 'heroi2018', .45, .62); P2.position.set(-3.95, 1.55, -1.68); if (ano >= 2025) P2.visible = false; c.add(P2);
  const V = ventilador(); V.position.set(-3.85, 0, .9); V.rotation.y = .8; c.add(V);
  const cel = celularAno(String(ano), { velho: ano < 2025 }); cel.position.set(-1.95, .57, -1.32); cel.rotation.set(-Math.PI / 2, 0, .35); c.add(cel);
  const fio = cyl(.002, .002, .5, '#F4F4F4', -1.95, .35, -1.55, { seg: 4 }); c.add(fio);
  return { ...C, poster: P, poster2: P2, vent: V, cel };
}
