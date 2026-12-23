// Telas 2D (tela cheia) do multiverso: abertura com a rachadura, espectador virando pixel, as regras da avó como "manual de jogo",
// Hugh Everett no quadro-negro, o mapa dos universos, os 40 céus fechando como zíper e o asteroide passando de raspão.
import { desenhaRachadura, desenhaVisor } from './mv_pecas.js';
const PI = Math.PI;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (v) => { const u = cl(v); return u * u * (3 - 2 * u); };
const ss = (u, a, d = .4) => sm((u - a) / d);
const T = (x, s, cx, cy, sz, cor, p = 900, f = 'Inter', al = 'center') => { x.fillStyle = cor; x.font = `${p} ${sz}px ${f}`; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };
/** Céus de cada universo (degradês) — usados dentro dos números, no mosaico e no mapa. */
export const CEUS_U = [
  ['#FF9A3A', '#FFE07A'], ['#8A5AD8', '#C8FF6A'], ['#C8A070', '#F4E2B8'], ['#141A3A', '#FF4AB8'], ['#1A2A5A', '#5AE05A'], ['#4A5262', '#A8B0BA'], ['#8A1E2A', '#F2C040'],
  ['#1E4AC8', '#F4F8FF'], ['#FF8A5A', '#FFD0C8'], ['#2A8AE8', '#2AD8C8'], ['#6AA8E8', '#F0F8FF'], ['#C8B048', '#3AB04A'], ['#2A1A4A', '#FF6A3A'], ['#0A3A2A', '#6AFFC8'], ['#5A0A3A', '#FFB0E0'], ['#3A2A0A', '#FFD86A']];
const ceuG = (x, x0, y0, w, h, i) => { const g = x.createLinearGradient(0, y0, 0, y0 + h); const [a, b] = CEUS_U[i % CEUS_U.length]; g.addColorStop(0, a); g.addColorStop(1, b); return g; };
/** Paisagem rápida dentro de um retângulo (céu + chão/silhueta conforme o universo i). */
function mundo(x, x0, y0, w, h, i, t = 0) { x.fillStyle = ceuG(x, x0, y0, w, h, i); x.fillRect(x0, y0, w, h); const k = i % 8; x.fillStyle = 'rgba(0,0,0,.35)';
  if (k === 0) { x.fillStyle = '#FFF2C0'; for (const s of [-1, 1]) { x.beginPath(); x.arc(x0 + w * (.5 + s * .16), y0 + h * .35, h * .1, 0, 7); x.fill(); } x.fillStyle = 'rgba(40,20,10,.5)'; for (let j = 0; j < 6; j++) x.fillRect(x0 + j * w / 6 + 4, y0 + h * (.6 + (j % 3) * .06), w / 6 - 8, h); }
  else if (k === 1) { for (let j = 0; j < 5; j++) x.fillRect(x0 + j * w / 5 + 3, y0 + h * .55, w / 5 - 6, h); }
  else if (k === 2) { x.fillRect(x0, y0 + h * .7, w, h * .3); x.beginPath(); x.arc(x0 + w * .3, y0 + h * .7, h * .14, PI, 0); x.fill(); }
  else if (k === 3) { x.fillStyle = 'rgba(255,74,184,.8)'; x.fillRect(x0 + w * .2, y0 + h * .4, w * .2, h * .06); x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(x0, y0 + h * .6, w, h); }
  else if (k === 4) { x.fillStyle = '#3CC048'; x.fillRect(x0, y0 + h * .62, w, h * .38); x.fillStyle = '#FFFFFF'; for (const s of [.15, .85]) { x.beginPath(); x.arc(x0 + w * s, y0 + h * .2, h * .06, 0, 7); x.fill(); } }
  else if (k === 5) { x.fillStyle = 'rgba(60,66,76,.8)'; x.fillRect(x0, y0 + h * .7, w, h); }
  else if (k === 6) { x.fillStyle = 'rgba(242,192,64,.9)'; x.beginPath(); x.moveTo(x0 + w * .3, y0 + h * .55); x.lineTo(x0 + w * .35, y0 + h * .35); x.lineTo(x0 + w * .45, y0 + h * .48); x.lineTo(x0 + w * .5, y0 + h * .3); x.lineTo(x0 + w * .55, y0 + h * .48); x.lineTo(x0 + w * .65, y0 + h * .35); x.lineTo(x0 + w * .7, y0 + h * .55); x.fill(); }
  else { x.fillStyle = 'rgba(255,255,255,.85)'; for (let j = 0; j < 4; j++) { x.beginPath(); x.ellipse(x0 + w * ((j * .29 + t * .05) % 1), y0 + h * (.3 + (j % 2) * .3), w * .14, h * .07, 0, 0, 7); x.fill(); } } }

// ------------------------------------------------------------------ ABERTURA: tela preta racha e mostra universos passando
export function telaTitulo(x, w, h, t, u) { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const ab = ss(u, .15, .35); if (ab <= 0) return;
  // dentro da rachadura: universos trocando rápido (império, deserto, dinossauro)
  const i = Math.floor(u * 9) % 3; const ceus = [['#F2C040', '#8A1E2A', '#F2C040', '#FFE07A'], ['#F4F8FF', '#1E4AC8', '#F4F8FF', '#8AB0F0'], ['#3AB04A', '#F2D870', '#3AB04A', '#C8FF6A']][i];
  x.save(); x.translate(w * .2, -h * .05); desenhaRachadura(x, w * .6, h * 1.1, { abre: ab * (1 + .1 * Math.sin(t * 13)), t, ceus, cor: '#C89AFF' }); x.restore();
  // brilho geral
  const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * .6); g.addColorStop(0, `rgba(160,110,255,${.18 * ab})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }

// ------------------------------------------------------------------ ESPECTADOR: silhueta genérica com celular, bordas virando pixel
export function telaEspectador(x, w, h, t, u, dis = 1) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0A0A1E'); g.addColorStop(1, '#1A1030'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * .58, s = h / 720; const luz = x.createRadialGradient(cx, cy - 120 * s, 10, cx, cy - 120 * s, 260 * s); luz.addColorStop(0, 'rgba(120,170,255,.45)'); luz.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = luz; x.fillRect(0, 0, w, h);
  x.fillStyle = '#05050C'; x.beginPath(); x.ellipse(cx, cy - 170 * s, 82 * s, 96 * s, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(cx - 200 * s, h); x.quadraticCurveTo(cx - 190 * s, cy - 40 * s, cx, cy - 60 * s); x.quadraticCurveTo(cx + 190 * s, cy - 40 * s, cx + 200 * s, h); x.fill();
  x.fillStyle = '#9AC8FF'; x.save(); x.translate(cx + 30 * s, cy + 40 * s); x.rotate(-.15); x.fillRect(-40 * s, -70 * s, 80 * s, 140 * s); x.fillStyle = '#05050C'; x.fillRect(-46 * s, 30 * s, 92 * s, 60 * s); x.restore();
  // pixels se soltando nas bordas
  const k = dis * ss(u, .1, 1.2); const N = 140; for (let i = 0; i < N; i++) { const a = (i * 137.5) * PI / 180, r0 = (.55 + ((i * 53) % 40) / 100) * Math.min(w, h) * .5; const p = ((u * .8 + i * .013) % 1);
    const r = r0 + p * 160 * s * k; const px = cx + Math.cos(a) * r * 1.4, py = cy - 120 * s + Math.sin(a) * r; const sz = (10 + (i % 4) * 5) * s; x.globalAlpha = k * (1 - p); x.fillStyle = i % 3 ? '#05050C' : '#7AA8FF'; x.fillRect(px, py, sz, sz); }
  x.globalAlpha = 1; x.fillStyle = `rgba(0,0,0,${.6 * k})`; const b = 60 * s * k; for (let i = 0; i < w; i += 24 * s) { x.fillRect(i, 0, 22 * s, b * (.5 + ((i * 7) % 10) / 10)); x.fillRect(i, h - b * (.5 + ((i * 3) % 10) / 10), 22 * s, h); } }

// ------------------------------------------------------------------ REGRAS
const fundoManual = (x, w, h, cor = '#1A1030') => { x.fillStyle = cor; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.05)'; x.lineWidth = 2; for (let i = 0; i < w; i += 48) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j < h; j += 48) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); } };
/** "cada número leva pra um universo": os números 1–9 flutuam, cada um com um mundo dentro. */
let OFF = null;
export function telaNumeros(x, w, h, t, u) { fundoManual(x, w, h); const s = h / 720; const ow = Math.round(150 * s), oh = Math.round(190 * s);
  if (!OFF || OFF.width !== ow) { OFF = document.createElement('canvas'); OFF.width = ow; OFF.height = oh; } const o = OFF.getContext('2d');
  for (let n = 1; n <= 9; n++) { const i = n - 1, col = i % 3, row = (i / 3) | 0; const sai = ss(u, .05 + i * .06, .5); const cx = w * (.3 + col * .2) + Math.sin(t * 1.3 + n) * 10 * s, cy = h * (.2 + row * .29) + Math.cos(t * 1.1 + n * 2) * 8 * s - (1 - sai) * 40 * s;
    o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, ow, oh); mundo(o, 0, 0, ow, oh, i, t);
    o.globalCompositeOperation = 'destination-in'; o.font = `900 ${180 * s}px Inter`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#FFF'; o.fillText(String(n), ow / 2, oh / 2 + 6 * s); o.globalCompositeOperation = 'source-over';
    x.save(); x.globalAlpha = sai; x.shadowColor = CEUS_U[i][1]; x.shadowBlur = 30 * s; x.drawImage(OFF, cx - ow / 2, cy - oh / 2); x.shadowBlur = 0; x.font = `900 ${180 * s}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 5 * s; x.strokeStyle = '#FFFFFF'; x.strokeText(String(n), cx, cy + 6 * s); x.restore(); } }
/** "quem tiver encostando em você pula junto": duas silhuetas (mão no ombro) sugadas por um portal. */
export function telaEncosta(x, w, h, t, u) { fundoManual(x, w, h, '#120A24'); const s = h / 720; const px = w * .72, py = h * .52;
  const ab = ss(u, .1, .5); for (let r = 0; r < 6; r++) { x.strokeStyle = `rgba(200,154,255,${.7 - r * .1})`; x.lineWidth = (14 - r * 2) * s; x.beginPath(); x.ellipse(px, py, (80 + r * 18) * s * ab, (150 + r * 26) * s * ab, 0, t * 2 + r, t * 2 + r + PI * 1.6); x.stroke(); }
  const g = x.createRadialGradient(px, py, 5, px, py, 150 * s * ab); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.4, 'rgba(200,154,255,.9)'); g.addColorStop(1, 'rgba(60,20,120,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(px, py, 90 * s * ab, 160 * s * ab, 0, 0, 7); x.fill();
  const su = ss(u, .45, .9); const bx = w * .3 + su * (px - w * .3), esc = 1 - su * .85, rot = su * 1.2;
  const sil = (ox, cor) => { x.fillStyle = cor; x.beginPath(); x.arc(ox, -150 * s, 34 * s, 0, 7); x.fill(); x.beginPath(); x.roundRect(ox - 38 * s, -110 * s, 76 * s, 130 * s, 20 * s); x.fill(); x.fillRect(ox - 30 * s, 20 * s, 24 * s, 100 * s); x.fillRect(ox + 6 * s, 20 * s, 24 * s, 100 * s); };
  x.save(); x.translate(bx, h * .62); x.rotate(rot); x.scale(esc, esc); sil(-60 * s, '#F0B414'); sil(60 * s, '#E8E0D0'); x.strokeStyle = '#E8E0D0'; x.lineWidth = 22 * s; x.lineCap = 'round'; x.beginPath(); x.moveTo(40 * s, -90 * s); x.lineTo(-40 * s, -100 * s); x.stroke(); x.restore(); }
/** "o zero fecha as rachaduras e devolve tudo que vazou": rachadura fecha como zíper e um dinossauro miniatura é puxado de volta. */
export function telaZiper(x, w, h, t, u) { fundoManual(x, w, h, '#0E1430'); const fe = ss(u, .7, 2.6);
  x.save(); x.translate(w * .25, h * .05); desenhaRachadura(x, w * .5, h * .9, { abre: 1, fecha: fe, t, cor: '#C89AFF' }); x.restore();
  // zíper (puxador correndo pela rachadura)
  const s = h / 720; const zx = w * (.25 + .5 * (.1 + .5 * fe)), zy = h * (.05 + .9 * (.05 + fe * .9)); x.fillStyle = '#E8ECF2'; x.strokeStyle = '#1A1A20'; x.lineWidth = 4 * s; x.beginPath(); x.roundRect(zx - 18 * s, zy - 30 * s, 36 * s, 60 * s, 8 * s); x.fill(); x.stroke();
  // dino miniatura voando pra dentro
  const d = ss(u, .1, 2.0); const dx = w * (.82 - d * .32), dy = h * (.7 - d * .25), es = 1 - d * .8; x.save(); x.translate(dx, dy); x.scale(es, es); x.rotate(-d * 2); x.fillStyle = '#7E8A6C';
  x.beginPath(); x.ellipse(0, 0, 70 * s, 36 * s, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(40 * s, -10 * s); x.quadraticCurveTo(80 * s, -90 * s, 110 * s, -100 * s); x.lineTo(118 * s, -86 * s); x.quadraticCurveTo(92 * s, -70 * s, 60 * s, 10 * s); x.fill(); x.beginPath(); x.moveTo(-60 * s, 0); x.quadraticCurveTo(-130 * s, 10 * s, -160 * s, 40 * s); x.lineTo(-56 * s, 18 * s); x.fill();
  for (const lx of [-40, -15, 20, 45]) x.fillRect(lx * s, 20 * s, 16 * s, 44 * s); x.restore(); }
/** Ampulheta caindo areia rápido. */
export function telaAmpulheta(x, w, h, t, u) { fundoManual(x, w, h, '#1E1206'); const s = h / 720, cx = w / 2, cy = h / 2; const k = cl(u / 2.4);
  x.save(); x.translate(cx, cy); x.rotate(Math.sin(t * 2) * .03); x.strokeStyle = '#C8A040'; x.lineWidth = 14 * s; x.fillStyle = '#5A3A1A'; x.fillRect(-150 * s, -250 * s, 300 * s, 26 * s); x.fillRect(-150 * s, 224 * s, 300 * s, 26 * s);
  x.fillStyle = 'rgba(200,230,255,.18)'; x.beginPath(); x.moveTo(-120 * s, -224 * s); x.lineTo(120 * s, -224 * s); x.quadraticCurveTo(110 * s, -40 * s, 14 * s, 0); x.quadraticCurveTo(110 * s, 40 * s, 120 * s, 224 * s); x.lineTo(-120 * s, 224 * s); x.quadraticCurveTo(-110 * s, 40 * s, -14 * s, 0); x.quadraticCurveTo(-110 * s, -40 * s, -120 * s, -224 * s); x.fill();
  x.fillStyle = '#F2C86A'; const top = (1 - k) * 170 * s; x.beginPath(); x.moveTo(-100 * s * (1 - k * .5), -30 * s - top); x.lineTo(100 * s * (1 - k * .5), -30 * s - top); x.lineTo(10 * s, -10 * s); x.lineTo(-10 * s, -10 * s); x.fill();
  const bot = k * 170 * s; x.beginPath(); x.moveTo(-115 * s, 224 * s); x.lineTo(115 * s, 224 * s); x.lineTo(0, 224 * s - bot); x.fill(); x.fillRect(-3 * s, 0, 6 * s, 224 * s - bot); x.restore(); }
/** "os universos viram um só": círculos coloridos colidindo e virando uma bola cinza. */
export function telaColisao(x, w, h, t, u) { fundoManual(x, w, h, '#0A0812'); const s = h / 720, cx = w / 2, cy = h / 2; const k = ss(u, .1, 1.6), cz = ss(u, 1.5, .6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 + t * .6; const r = (330 - k * 320) * s; const px = cx + Math.cos(a) * r * 1.4, py = cy + Math.sin(a) * r * .9; const [ca, cb] = CEUS_U[i]; const g = x.createLinearGradient(px, py - 60 * s, px, py + 60 * s); g.addColorStop(0, ca); g.addColorStop(1, cb);
    x.globalAlpha = 1 - cz; x.fillStyle = g; x.beginPath(); x.arc(px, py, 62 * s, 0, 7); x.fill(); }
  x.globalAlpha = 1; if (k > .8) { const r = (60 + cz * 110) * s; const g = x.createRadialGradient(cx - r * .3, cy - r * .3, 5, cx, cy, r); g.addColorStop(0, '#B8BCC4'); g.addColorStop(1, '#4A4E56'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } }

// ------------------------------------------------------------------ HUGH EVERETT (quadro-negro + silhueta genérica)
export function telaEverett(x, w, h, t, u) { const s = h / 720; x.fillStyle = '#1E3A2E'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6A4A2A'; x.lineWidth = 30 * s; x.strokeRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) x.fillRect((i * 137) % w, (i * 71) % h, 120 * s, 6 * s);
  const linhas = ['ψ = α|A⟩ + β|B⟩', 'Ĥψ = iħ ∂ψ/∂t', '|U⟩ → |U₁⟩ + |U₂⟩', 'Σ |mundo_n⟩']; x.font = `700 ${46 * s}px Caveat`; x.textAlign = 'left'; x.textBaseline = 'middle';
  linhas.forEach((l, i) => { const k = cl((u - i * .45) / .6); if (k <= 0) return; x.fillStyle = 'rgba(240,240,230,.92)'; const n = Math.ceil(l.length * k); x.fillText(l.slice(0, n), w * .08, h * (.2 + i * .15)); });
  // árvore que se divide
  const k = ss(u, .6, 1.5); x.strokeStyle = 'rgba(240,240,230,.9)'; x.lineWidth = 5 * s; const ram = (x0, y0, a, n, L) => { if (n === 0 || L < 8) return; const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); ram(x1, y1, a - .45, n - 1, L * .72); ram(x1, y1, a + .45, n - 1, L * .72); };
  ram(w * .58, h * .9, -PI / 2, Math.max(1, Math.round(k * 6)), 140 * s);
  // silhueta: cientista de óculos e terno dos anos 50 (genérica)
  const cx = w * .84, cy = h * .64; x.fillStyle = '#0A140E'; x.beginPath(); x.ellipse(cx, cy - 170 * s, 62 * s, 74 * s, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(cx - 150 * s, h); x.quadraticCurveTo(cx - 140 * s, cy - 60 * s, cx, cy - 80 * s); x.quadraticCurveTo(cx + 140 * s, cy - 60 * s, cx + 150 * s, h); x.fill();
  x.strokeStyle = 'rgba(200,220,210,.8)'; x.lineWidth = 5 * s; for (const sx of [-22, 22]) { x.beginPath(); x.arc(cx + sx * s, cy - 172 * s, 17 * s, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(cx - 5 * s, cy - 172 * s); x.lineTo(cx + 5 * s, cy - 172 * s); x.stroke();
  x.fillStyle = '#E8E0D0'; x.beginPath(); x.moveTo(cx - 20 * s, cy - 84 * s); x.lineTo(cx, cy - 30 * s); x.lineTo(cx + 20 * s, cy - 84 * s); x.fill(); x.fillStyle = '#2A1A1A'; x.fillRect(cx - 6 * s, cy - 80 * s, 12 * s, 60 * s); }

// ------------------------------------------------------------------ AS QUATRO RACHADURAS IGUAIS (Paulista, 7, 3, 41)
export function telaQuatro(x, w, h, t, u) { const q = [[0, 0, 0], [1, 1, 1], [0, 1, 2], [1, 0, 3]]; const nomes = ['PAULISTA', 'UNIVERSO 7', 'UNIVERSO 3', 'UNIVERSO 41']; const cores = [[0], [1], [2], [3]]; void cores;
  q.forEach(([cx, cy, i], j) => { const x0 = cx * w / 2, y0 = cy * h / 2; const ci = [0, 1, 2, 3][i]; x.save(); x.beginPath(); x.rect(x0, y0, w / 2, h / 2); x.clip(); mundo(x, x0, y0, w / 2, h / 2, ci, t);
    if (i === 2) { x.fillStyle = 'rgba(120,80,30,.35)'; x.fillRect(x0, y0, w / 2, h / 2); } x.save(); x.translate(x0 + w * .12, y0 + h * .02); desenhaRachadura(x, w * .26, h * .3, { abre: 1, t, cor: '#C89AFF' }); x.restore();
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(x0 + 16, y0 + h / 2 - 54, 230, 40); T(x, nomes[j], x0 + 131, y0 + h / 2 - 34, 24, '#FFFFFF', 900); x.restore(); });
  x.fillStyle = '#000'; x.fillRect(w / 2 - 3, 0, 6, h); x.fillRect(0, h / 2 - 3, w, 6);
  // linha brilhante ligando as quatro
  const k = ss(u, .5, 1.2); const P = [[w * .25, h * .17], [w * .75, h * .17], [w * .75, h * .67], [w * .25, h * .67]]; x.strokeStyle = '#FFE07A'; x.shadowColor = '#FFE07A'; x.shadowBlur = 20; x.lineWidth = 6; x.beginPath(); x.moveTo(...P[0]);
  for (let i = 1; i < 4; i++) { const f = cl(k * 3 - (i - 1)); if (f <= 0) break; x.lineTo(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f); } x.stroke(); x.shadowBlur = 0; }

// ------------------------------------------------------------------ MAPA DOS UNIVERSOS (pegadas brilhantes, 40 pontos, "?", comentários)
const PONTOS = Array.from({ length: 64 }, (_, i) => [.08 + ((i * 0.618) % 1) * .84, .12 + ((i * 0.377 + (i % 7) * .09) % 1) * .76]);
export function telaMapa(x, w, h, t, u, modo = 'pegadas') { const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * .7); g.addColorStop(0, '#1A1440'); g.addColorStop(1, '#05040E'); x.fillStyle = g; x.fillRect(0, 0, w, h); const s = h / 720;
  for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(255,255,255,${.2 + (i % 5) * .1})`; x.fillRect((i * 97) % w, (i * 53) % h, 2, 2); }
  const n = modo === 'quarenta' ? 40 : modo === 'casa' || modo === 'interroga' ? 64 : 12;
  for (let i = 0; i < n; i++) { const [px, py] = PONTOS[i]; const [ca, cb] = CEUS_U[i % CEUS_U.length]; const on = modo === 'quarenta' ? ss(u, i * .03, .2) : 1; x.globalAlpha = .35 + .65 * on; x.fillStyle = cb; x.beginPath(); x.arc(px * w, py * h, (modo === 'interroga' || modo === 'casa' ? 8 : 14) * s, 0, 7); x.fill(); x.strokeStyle = ca; x.lineWidth = 3 * s; x.stroke();
    if (modo === 'quarenta' && on > .5) { x.save(); x.translate(px * w - 10 * s, py * h - 30 * s); desenhaRachadura(x, 20 * s, 26 * s, { abre: 1, t }); x.restore(); } }
  x.globalAlpha = 1;
  if (modo === 'pegadas' || modo === 'quarenta') { const rota = [0, 3, 7, 2, 9, 5, 11, 1]; const k = modo === 'quarenta' ? ss(u, 1.5, 1.2) : ss(u, .1, 2.2);
    for (let j = 0; j < rota.length - 1; j++) { const f = cl(k * (rota.length - 1) - j); if (f <= 0) break; const [ax, ay] = PONTOS[rota[j]], [bx, by] = PONTOS[rota[j + 1]];
      for (let p = 0; p < 6; p++) { const fp = (p + 1) / 7; if (fp > f) break; const qx = (ax + (bx - ax) * fp) * w, qy = (ay + (by - ay) * fp) * h; x.save(); x.translate(qx, qy); x.rotate(Math.atan2(by - ay, bx - ax) + PI / 2); x.fillStyle = '#FFE07A'; x.shadowColor = '#FFE07A'; x.shadowBlur = 12; x.beginPath(); x.ellipse((p % 2 ? 6 : -6) * s, 0, 5 * s, 9 * s, 0, 0, 7); x.fill(); x.restore(); } } }
  if (modo === 'interroga' || modo === 'casa') { for (let i = 0; i < 64; i++) { const [px, py] = PONTOS[i]; const pis = Math.sin(t * 6 + i) > 0; if (modo === 'interroga' && pis) T(x, '?', px * w, py * h - 22 * s, 26 * s, '#FFE07A', 900); }
    if (modo === 'casa') { const [px, py] = PONTOS[17]; const k = ss(u, .3, .5); const r = (30 + 20 * Math.sin(t * 5)) * s * k; const gg = x.createRadialGradient(px * w, py * h, 2, px * w, py * h, r * 3); gg.addColorStop(0, '#FFF6C0'); gg.addColorStop(1, 'rgba(255,224,122,0)'); x.fillStyle = gg; x.beginPath(); x.arc(px * w, py * h, r * 3, 0, 7); x.fill();
      for (let i = 0; i < 10; i++) { const f = ((u * .6 + i * .1) % 1); x.strokeStyle = `rgba(255,224,122,${(1 - f) * k})`; x.lineWidth = 4 * s; x.beginPath(); x.moveTo(w * (.1 + i * .09), h); x.lineTo(px * w + (w * (.1 + i * .09) - px * w) * (1 - f), py * h + (h - py * h) * (1 - f)); x.stroke(); } } } }

// ------------------------------------------------------------------ MOSAICO: 40 céus, a rachadura fecha como zíper em todos ao mesmo tempo
export function telaMosaico(x, w, h, t, u, t0 = .6) { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const C = 8, R = 5; const cw = w / C, ch = h / R; const fe = ss(u, t0, 1.2);
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) { const n = j * C + i; const x0 = i * cw, y0 = j * ch; x.save(); x.beginPath(); x.rect(x0 + 2, y0 + 2, cw - 4, ch - 4); x.clip(); mundo(x, x0, y0, cw, ch, n, t + n);
    x.translate(x0 + cw * .22, y0 + ch * .05); desenhaRachadura(x, cw * .56, ch * .8, { abre: 1, fecha: fe, t: t + n, cor: '#C89AFF' }); x.restore(); }
  if (fe > .95) { x.fillStyle = `rgba(160,200,255,${(1 - ss(u, t0 + 1.2, .5)) * .5})`; x.fillRect(0, 0, w, h); } }

// ------------------------------------------------------------------ ASTEROIDE passando de raspão pela Terra
export function telaAsteroide(x, w, h, t, u) { x.fillStyle = '#02030A'; x.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,255,255,${.3 + (i % 4) * .15})`; x.fillRect((i * 97) % w, (i * 61) % h, 2, 2); } const s = h / 720;
  const cx = w * .42, cy = h * .58, r = 230 * s; const g = x.createRadialGradient(cx - r * .3, cy - r * .3, 10, cx, cy, r); g.addColorStop(0, '#6AB8FF'); g.addColorStop(.7, '#1E5AA8'); g.addColorStop(1, '#0A2A5A'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  x.fillStyle = '#3A9A4A'; for (const [a, b, rr] of [[-.4, -.2, .35], [.3, .2, .3], [-.1, .45, .22]]) { x.beginPath(); x.ellipse(cx + a * r, cy + b * r, rr * r, rr * r * .6, a, 0, 7); x.fill(); }
  const k = cl(u / 1.1); const ax = w * (1.15 - k * 1.4), ay = h * (.05 + k * .3); x.strokeStyle = 'rgba(255,170,90,.6)'; x.lineWidth = 26 * s; x.lineCap = 'round'; x.beginPath(); x.moveTo(ax + 260 * s, ay - 90 * s); x.lineTo(ax, ay); x.stroke();
  x.fillStyle = '#7A6A5A'; x.beginPath(); x.arc(ax, ay, 36 * s, 0, 7); x.fill(); x.fillStyle = '#5A4A3A'; x.beginPath(); x.arc(ax - 10 * s, ay - 8 * s, 10 * s, 0, 7); x.fill();
  if (k > .3 && k < .7) T(x, 'ERROU!', w * .5, h * .2, 70 * s, '#FFE07A', 900); }
export { desenhaVisor };
