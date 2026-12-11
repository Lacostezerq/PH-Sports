// A PEDRA do museu (67 milhões de anos) e a PEGADA: solado de tênis do pé DIREITO, com a listra, o desenho
// e o RASGO no lado de fora (perto do dedinho). Do lado direito da marca, 3 riscos tortos que são as letras M, Ã, E.
// A mesma marca (mesmo desenho, mesma posição) é usada no barro do Cretáceo e na pedra do museu.
import * as THREE from 'three';
import { tm, rb, bx, cyl, sph, ctex, toonTex, toon } from './motor/toon.js';

/** Contorno do solado do pé DIREITO visto de cima (bico para cima no desenho). (cx, cy) = centro, L = comprimento em px. */
function contorno(x, cx, cy, L, rasgo = true) {
  const W = L * .38; const p = (u, v) => [cx + u * W, cy + v * L]; // u: -0.5 (dentro/dedão) .. 0.5 (fora/dedinho); v: -0.5 bico .. 0.5 calcanhar
  x.beginPath(); let q = p(-.05, -.5); x.moveTo(...q);
  x.bezierCurveTo(...p(-.42, -.49), ...p(-.56, -.33), ...p(-.5, -.15));          // bico arredondado, lado do dedão (esquerda)
  x.bezierCurveTo(...p(-.44, .02), ...p(-.3, .1), ...p(-.32, .22));               // arco do pé
  x.bezierCurveTo(...p(-.36, .38), ...p(-.24, .5), ...p(0, .5));                  // calcanhar
  x.bezierCurveTo(...p(.24, .5), ...p(.36, .38), ...p(.34, .2));
  x.bezierCurveTo(...p(.34, .05), ...p(.44, -.02), ...p(.47, -.14));              // lado de fora
  if (rasgo) { x.lineTo(...p(.47, -.2)); x.lineTo(...p(.36, -.215)); x.lineTo(...p(.41, -.25)); x.lineTo(...p(.33, -.27)); x.lineTo(...p(.47, -.29)); } // o RASGO (lado de fora, perto do dedinho)
  x.bezierCurveTo(...p(.5, -.36), ...p(.38, -.5), ...p(-.05, -.5)); x.closePath();
  return p;
}
/** Desenha a pegada (afundada) no canvas: sombra interna, desenho do solado (gomos em zigue-zague), a LISTRA e o RASGO.
 *  o.base (cor do chão), o.molhado (barro fresco), o.forca 0..1 (marca aparecendo). */
export function desenhaPegada(x, cx, cy, L, o = {}) {
  const base = new THREE.Color(o.base || '#B8A982'); const esc = base.clone().multiplyScalar(.62).getStyle(), med = base.clone().multiplyScalar(.78).getStyle(), cla = base.clone().lerp(new THREE.Color('#FFFFFF'), .25).getStyle();
  x.save(); x.globalAlpha = o.forca ?? 1;
  // borda levantada (o barro empurrado em volta)
  x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = L * .05; x.shadowOffsetX = L * .015; x.shadowOffsetY = L * .02; contorno(x, cx, cy, L * 1.04); x.fillStyle = cla; x.fill(); x.restore();
  // fundo da marca (mais escuro) com sombra interna
  const p = contorno(x, cx, cy, L); x.fillStyle = med; x.fill(); x.save(); x.clip();
  const gr = x.createLinearGradient(cx - L * .3, cy - L * .5, cx + L * .3, cy + L * .5); gr.addColorStop(0, 'rgba(0,0,0,.38)'); gr.addColorStop(.35, 'rgba(0,0,0,.05)'); gr.addColorStop(1, 'rgba(255,255,255,.12)'); x.fillStyle = gr; x.fillRect(cx - L, cy - L, L * 2, L * 2);
  // desenho do solado: gomos em zigue-zague (frente) e quadradinhos (calcanhar)
  x.strokeStyle = esc; x.lineWidth = Math.max(2, L * .018); x.lineJoin = 'round';
  for (let i = 0; i < 9; i++) { const v = -.44 + i * .052; x.beginPath(); for (let j = 0; j <= 10; j++) { const u = -.5 + j * .1; const [px, py] = p(u, v + (j % 2 ? .018 : -.018)); j ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const [px, py] = p(-.36 + j * .17, .24 + i * .065); x.strokeRect(px - L * .025, py - L * .02, L * .05, L * .04); }
  // a LISTRA: faixa lisa atravessando o meio do solado (onde a listra azul encosta no chão)
  const [l0x, l0y] = p(-.6, .06), [l1x, l1y] = p(.6, .0); x.lineWidth = L * .05; x.strokeStyle = cla; x.beginPath(); x.moveTo(l0x, l0y); x.lineTo(l1x, l1y); x.stroke();
  x.lineWidth = Math.max(1.5, L * .008); x.strokeStyle = esc; for (const d of [-.028, .028]) { x.beginPath(); x.moveTo(l0x, l0y + L * d); x.lineTo(l1x, l1y + L * d); x.stroke(); }
  x.restore();
  // o RASGO: rachadinhas saindo do entalhe do lado de fora
  x.strokeStyle = esc; x.lineWidth = Math.max(1.5, L * .01); const [rx, ry] = p(.36, -.215); x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx - L * .05, ry - L * .012); x.moveTo(rx, ry); x.lineTo(rx - L * .04, ry + L * .03); x.stroke();
  if (o.brilho) { x.save(); x.globalAlpha = Math.min(1, o.brilho); x.strokeStyle = '#FFF0B0'; x.shadowColor = '#FFD040'; x.shadowBlur = L * .07; const parte = o.parte || 'tudo';
    if (parte === 'tudo') { x.lineWidth = L * .014; contorno(x, cx, cy, L); x.stroke(); }
    if (parte === 'listra') { x.lineWidth = L * .03; x.beginPath(); x.moveTo(l0x, l0y); x.lineTo(l1x, l1y); x.stroke(); }
    if (parte === 'desenho') { contorno(x, cx, cy, L); x.clip(); x.lineWidth = Math.max(2, L * .016); for (let i = 0; i < 9; i++) { const v = -.44 + i * .052; x.beginPath(); for (let j = 0; j <= 10; j++) { const u = -.5 + j * .1; const [px, py] = p(u, v + (j % 2 ? .018 : -.018)); j ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } }
    if (parte === 'rasgo') { x.lineWidth = L * .016; x.beginPath(); const P = [p(.47, -.2), p(.36, -.215), p(.41, -.25), p(.33, -.27), p(.47, -.29)]; P.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.stroke(); x.beginPath(); x.arc(...p(.4, -.245), L * .09, 0, 7); x.lineWidth = L * .008; x.stroke(); }
    x.restore(); }
  x.restore();
  return p;
}
/** As 3 letras tortas M, Ã, E (feitas com graveto). Sempre o MESMO traçado. o.borrado: desfoque (antes do final), o.parte 0..1: escrevendo. */
const TRACOS = [
  [[0, 1], [.05, 0], [.32, .62], [.56, .02], [.62, 1.04]],                              // M
  [[.9, 1.02], [1.13, .04], [1.38, 1.0]], [[.98, .62], [1.3, .6]], [[.95, -.2], [1.05, -.32], [1.18, -.2], [1.3, -.32]], // Ã
  [[1.92, .02], [1.66, .04], [1.62, .98], [1.92, 1.0]], [[1.64, .5], [1.86, .48]],       // E
];
export function desenhaMAE(x, cx, cy, h, o = {}) {
  const base = new THREE.Color(o.base || '#B8A982'); x.save(); x.translate(cx, cy); if (o.borrado) x.filter = `blur(${o.borrado}px)`;
  const total = TRACOS.reduce((a, t) => a + t.length - 1, 0); let feito = 0; const lim = (o.parte ?? 1) * total;
  const passa = (cor, lw, dx = 0, dy = 0) => { feito = 0; x.strokeStyle = cor; x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round';
    for (const tr of TRACOS) { x.beginPath(); x.moveTo(tr[0][0] * h + dx, tr[0][1] * h + dy); for (let i = 1; i < tr.length; i++) { if (feito >= lim) break; const f = Math.min(1, lim - feito); const a = tr[i - 1], b = tr[i]; x.lineTo((a[0] + (b[0] - a[0]) * f) * h + dx, (a[1] + (b[1] - a[1]) * f) * h + dy); feito += 1; } x.stroke(); } };
  passa(base.clone().lerp(new THREE.Color('#FFFFFF'), .3).getStyle(), h * .13, h * .02, h * .03);
  passa(base.clone().multiplyScalar(.55).getStyle(), h * .085);
  if (o.brilho) { x.shadowColor = '#FFD040'; x.shadowBlur = h * .3; x.globalAlpha = o.brilho; passa('#FFE8A0', h * .04); }
  x.restore();
}
/** Textura da superfície: pedra (ou barro), pegada no meio-esquerda, letras à direita. Devolve { tx, redesenha(o) }. */
export function texPedra(o = {}) {
  const W = 1024, H = 640; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const desenha = (q = {}) => { const base = q.base || o.base || '#B8A982'; x.filter = 'none'; x.globalAlpha = 1; x.fillStyle = base; x.fillRect(0, 0, W, H);
    let s = 7; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    if (!q.barro) { for (let i = 0; i < 9; i++) { x.strokeStyle = `rgba(90,70,40,${.08 + R() * .08})`; x.lineWidth = 2 + R() * 4; x.beginPath(); x.moveTo(0, H * (i + R()) / 9); for (let j = 1; j < 9; j++) x.lineTo(W * j / 8, H * (i + R()) / 9); x.stroke(); }
      for (let i = 0; i < 900; i++) { x.fillStyle = R() < .5 ? `rgba(60,48,30,${R() * .25})` : `rgba(255,248,220,${R() * .2})`; x.fillRect(R() * W, R() * H, 2 + R() * 5, 2 + R() * 5); }
      x.strokeStyle = 'rgba(50,40,26,.45)'; x.lineWidth = 2; for (let i = 0; i < 4; i++) { x.beginPath(); let px = R() * W, py = R() * H; x.moveTo(px, py); for (let j = 0; j < 6; j++) { px += (R() - .5) * 80; py += (R() - .3) * 50; x.lineTo(px, py); } x.stroke(); } }
    else { for (let i = 0; i < 700; i++) { x.fillStyle = R() < .5 ? `rgba(40,30,20,${R() * .2})` : `rgba(255,250,230,${R() * .18})`; x.beginPath(); x.ellipse(R() * W, R() * H, 3 + R() * 10, 2 + R() * 6, R() * 3, 0, 7); x.fill(); } }
    if ((q.pegada ?? 1) > 0) desenhaPegada(x, W * .36, H * .5, H * .82, { base, forca: q.pegada ?? 1, brilho: q.brilhoPe, parte: q.partePe });
    if ((q.letras ?? 1) > 0) desenhaMAE(x, W * .64, H * .32, H * .26, { base, borrado: q.borrado ?? 26, parte: q.letras ?? 1, brilho: q.brilhoLetras });
    if (q.molhado) { x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.ellipse(R() * W, R() * H, 20 + R() * 50, 6 + R() * 12, R(), 0, 7); x.fill(); } }
    tx.needsUpdate = true; };
  desenha(o); let ult = '';
  return { tx, canvas: cv, redesenha(q) { const k = JSON.stringify(q); if (k === ult) return; ult = k; desenha({ ...o, ...q }); } };
}
/** A pedra: bloco retangular cinza-amarelado com a superfície desenhada no topo. ~0,64 x 0,16 x 0,41 m (a pegada tem ~30 cm). */
export function pedra(o = {}) {
  const g = new THREE.Group(); const T = texPedra(o);
  const corpo = rb(.64, .16, .41, '#A89A74', 0, .08, 0, { out: .006, r: .03 }); corpo.material = toonTex(texPedra({ ...o, pegada: 0, letras: 0 }).tx); g.add(corpo);
  const topo = new THREE.Mesh(new THREE.PlaneGeometry(.62, .39), toonTex(T.tx)); topo.rotation.x = -Math.PI / 2; topo.position.y = .1605; topo.receiveShadow = true; g.add(topo);
  // lascas e irregularidades nas bordas
  for (let i = 0; i < 7; i++) { const l = sph(.045 + (i % 3) * .012, '#9A8C68', (i % 2 ? .32 : -.32) * (.95 + (i % 3) * .03), .06 + (i % 2) * .03, -.16 + i * .05, { seg: 6 }); l.scale.set(.6, .8, 1); g.add(l); }
  g.userData.T = T; g.T = T; g.topo = topo; return g;
}
/** Posição (no plano do topo da pedra, em metros, relativa ao centro da pedra) do RASGO e das letras — para mirar a câmera. */
export const PEDRA_PT = { rasgo: [-.043, .161, -.069], pegada: [-.087, .161, 0], letras: [.183, .161, -.02] };
/** Plaquinha da caixa de vidro: "PEÇA EM ESTUDO — 67 MILHÕES DE ANOS". */
export function plaquinhaPedra() { const t = ctex(512, 192, (x, w, h) => { x.fillStyle = '#1E2228'; x.fillRect(0, 0, w, h); x.strokeStyle = '#C8A85A'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
  x.fillStyle = '#C8C2B0'; x.font = '700 34px Inter'; x.textAlign = 'center'; x.fillText('PEÇA EM ESTUDO', w / 2, 70); x.fillStyle = '#F2D27A'; x.font = '900 46px Inter'; x.fillText('67 MILHÕES DE ANOS', w / 2, 140); });
  const g = new THREE.Group(); g.add(rb(.4, .15, .02, '#2A2E34', 0, 0, 0, { r: .005 })); const f = new THREE.Mesh(new THREE.PlaneGeometry(.38, .14), new THREE.MeshBasicMaterial({ map: t })); f.position.z = .011; g.add(f); return g; }
/** Plaquinha do Uberabatitan (desenho de titanossauro de pescoço comprido). */
export function plaquinhaTitan() { const t = ctex(640, 300, (x, w, h) => { x.fillStyle = '#F4EEDC'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2E6A4A'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
  x.fillStyle = '#2E6A4A'; x.font = '900 44px Inter'; x.textAlign = 'left'; x.fillText('UBERABATITAN', 30, 64); x.fillStyle = '#4A4A44'; x.font = '600 24px Inter'; x.fillText('titanossauro · herbívoro', 30, 100); x.fillText('Cretáceo Superior', 30, 132);
  desenhaTitan(x, 420, 230, 1.0, '#3A6A4E'); });
  const g = new THREE.Group(); g.add(rb(.7, .34, .02, '#C8B890', 0, 0, 0, { r: .006 })); const f = new THREE.Mesh(new THREE.PlaneGeometry(.66, .31), new THREE.MeshBasicMaterial({ map: t })); f.position.z = .011; g.add(f); g.tex = t; return g; }
/** Silhueta de titanossauro (pescoço longo, quadrúpede, sem chifre) para plaquinha e tela. */
export function desenhaTitan(x, cx, cy, s = 1, cor = '#3A6A4E') { x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = cor; x.beginPath();
  x.moveTo(-150, -20); x.quadraticCurveTo(-60, -90, 40, -60); x.quadraticCurveTo(80, -60, 110, -120); x.quadraticCurveTo(130, -170, 160, -175); x.quadraticCurveTo(180, -175, 178, -162); x.quadraticCurveTo(150, -160, 135, -110);
  x.quadraticCurveTo(115, -50, 80, -20); x.lineTo(85, 40); x.lineTo(65, 40); x.lineTo(55, -5); x.lineTo(30, -5); x.lineTo(28, 40); x.lineTo(8, 40); x.lineTo(0, -10); x.lineTo(-60, -10); x.lineTo(-62, 40); x.lineTo(-82, 40); x.lineTo(-88, -8); x.lineTo(-110, -12); x.lineTo(-112, 40); x.lineTo(-132, 40); x.lineTo(-135, -15); x.quadraticCurveTo(-200, -10, -260, 10); x.quadraticCurveTo(-200, -25, -150, -20); x.fill(); x.restore(); }
