// BLOCO B — 2026 no Eixo Monumental: o Guilherme de moto, a van, o acidente, os frascos, o laudo; o IML (linhas 4 a 13).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, clamp, lerp, smooth, easeIO, sprite, P, PM, PR, seq, F, T, tela2D, orbita, move, poeira, vivoF, G,
  NEON, IML, ss, tomba, dePe, deitado, andar, correr, treme, ofego, rir, pular, linhasVHS } from './fx_comum.js';
import * as L from './fx_lugares.js';
import * as E from './fx_elenco.js';
import * as X from './fx_pecas.js';

const PI = Math.PI;
const PIL = { bob: 0, lean: 18, hipL: [72, 12], hipR: [72, 12], knL: 78, knR: 78, shL: [58, -6], shR: [58, -6], elL: 28, elR: 28, headX: -8 }; // pilotando
const LANE = 14.2;

// ------------------------------------------------------------------ AVENIDA (moto, van, viaturas)
/** Celular no guidão com o saldo do dia. */
function celGuidao(m) { const t = L.placa(.11, .19, (x, w, h) => { x.fillStyle = '#101418'; x.fillRect(0, 0, w, h); x.fillStyle = '#1EC86A'; x.fillRect(6, 8, w - 12, h * .2); x.fillStyle = '#FFFFFF'; x.font = `900 ${h * .16}px Inter`; x.textAlign = 'center'; x.fillText('R$ 42', w / 2, h * .55); x.font = `600 ${h * .07}px Inter`; x.fillText('saldo do dia', w / 2, h * .7); }, true);
  t.position.set(0, .12, -.02); t.rotation.x = -.5; m.guidao.add(t); }
/** Avenida com a moto (o Guilherme pilotando). fn(Q) → U. Q.mz(t): posição z da moto no instante t; a moto anda pra −z. */
function eixo(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 42, bg: '#0A0420' }, (c) => { L.eixoNeon(c); const m = L.motoEntrega(); c.add(m.g); m.g.rotation.y = PI; celGuidao(m);
    const gu = ator(c, E.GUI_MOTO, 0, 0, PI); gu.noChao = true; m.g.add(gu.root); gu.root.position.set(0, .67 - .45, .12); gu.root.rotation.set(0, 0, 0); if (gu.sombra) gu.sombra.visible = false;
    const fill = new THREE.PointLight('#FFE6D8', 2.2, 4.5, 1.4); fill.position.set(.3, 1.9, 1.6); m.g.add(fill);
    const v = o.vel ?? 11; const Q = { m, gu, c, v, mz: (t) => 10 - (t - a) * v }; const U = fn(Q);
    return (t, k, cm, u) => { if (!Q.solta) { const z = Q.mz(t); m.g.position.set(LANE, 0, z); m.roda(-z); m.g.rotation.z = Math.sin(t * 1.3) * .03 + (Q.inc || 0);
      gu.pose(soma(PIL, { headY: Math.sin(t * 1.7) * 10, headZ: Math.sin(t * 2.3) * 6, shL: [58 + Math.sin(t * 3) * 3, -6] })); rosto(gu, Q.canta === false ? null : 'gu', t, 'feliz', { mouth: Q.canta === false ? undefined : { open: .3 + .3 * Math.abs(Math.sin(t * 6)), smile: .6 } }); }
      return { ...NEON, ...(U(t, k, cm, u) || {}) }; };
  });
}
const vanCom = (c) => { const v = L.van(); v.g.rotation.y = PI; c.add(v.g); return v; };
const viats = (c) => [0, 1, 2].map(() => { const p = L.viatura(c); p.g.rotation.y = PI; c.add(p.g); return p; });

export const EIXO_B = seq([
  // "agora, a mesma madrugada de dois mil e vinte e seis": o ano volta 1990 → 2026 e as cores explodem pro neon
  [T(4, 0) - .05, (a, b) => tela2D(a, b, (x, w, h, t, k) => { const e = easeIO(clamp((t - F(4, 'dois mil')) / 1.6)); const ano = Math.round(lerp(1990, 2026, e));
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, e > .5 ? '#3A0A6A' : '#3A2A1A'); g.addColorStop(1, e > .5 ? '#0A3A6A' : '#1A1008'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    if (e > .5) for (let i = 0; i < 14; i++) { x.strokeStyle = ['#FF2AD0', '#2AE8FF', '#FF9A2A'][i % 3]; x.lineWidth = 6; x.globalAlpha = (e - .5) * 2; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + Math.cos(i * .45 + t) * w, h / 2 + Math.sin(i * .45 + t) * w); x.stroke(); } x.globalAlpha = 1;
    x.fillStyle = e > .5 ? '#FFFFFF' : '#FFE8C0'; x.font = '900 230px "IBM Plex Mono"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#FF2AD0'; x.shadowBlur = e * 40; x.fillText(String(ano), w / 2, h / 2); x.shadowBlur = 0; x.font = '700 40px "IBM Plex Mono"'; x.fillText('▶▶ FF', w / 2, h * .7);
    if (e < .5) linhasVHS(x, w, h, t, 1.3); }, { zoom: .08, fx: { bloom: .5, bloomT: .6 } })],
  // "quatro e dez da manhã, Eixo Monumental": vista aérea, Congresso iluminado ao fundo, a moto pequenininha
  [F(4, 'quatro e dez'), (a, b) => eixo(a, b, (Q) => (t, k, cm) => { const z = Q.mz(t); move(cm, [LANE - 26, 34, z + 30], [LANE - 14, 26, z + 10], [LANE, 0, z - 60], [LANE, 0, z - 90], k); return {}; })],
  // "o Guilherme, dezenove anos, entregador de aplicativo": de frente, cantando de capacete aberto
  [F(4, 'o guilherme'), (a, b) => eixo(a, b, (Q) => (t, k, cm) => { const z = Q.mz(t); const h = P(Q.gu, 0, 0, 0); move(cm, [LANE - .9, 1.5, z - 2.6], [LANE - .6, 1.45, z - 2.0], [h[0], h[1] - .1, h[2]], [h[0], h[1] - .05, h[2]], k, { treme: .006, t }); return {}; })],
  // "voltando da última corrida com uma bag térmica nas costas": travelling de lado, bag vermelha
  [F(4, 'voltando da'), (a, b) => eixo(a, b, (Q) => (t, k, cm) => { const z = Q.mz(t); move(cm, [LANE + 3.4, 1.2, z + 1.2], [LANE + 2.6, 1.4, z + .2], [LANE, 1.1, z], [LANE, 1.2, z - .3], k, { treme: .008, t }); return {}; })],
  // "e quarenta e dois reais no aplicativo": close no celular do guidão, R$ 42
  [F(4, 'e quarenta e dois'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1A0830'); g.addColorStop(1, '#2A0A3A'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { const y = ((t * 900 + i * 160) % (h + 300)) - 150; x.strokeStyle = ['#FF2AD0', '#2AE8FF', '#FF9A2A'][i % 3]; x.globalAlpha = .35; x.lineWidth = 10; x.beginPath(); x.moveTo(-50, y); x.lineTo(w + 50, y + 120); x.stroke(); } x.globalAlpha = 1;
    const vib = Math.sin(t * 40) * 2, cx = w / 2 + vib, cy = h / 2 + 20; x.fillStyle = '#2A2A30'; x.fillRect(0, cy + 150, w, 40); x.fillStyle = '#C99872'; x.beginPath(); x.ellipse(cx - 230, cy + 170, 110, 60, -.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx + 230, cy + 170, 110, 60, .3, 0, 7); x.fill();
    x.fillStyle = '#0E0E12'; x.beginPath(); x.roundRect(cx - 150, cy - 250, 300, 440, 30); x.fill(); x.fillStyle = '#101418'; x.fillRect(cx - 132, cy - 225, 264, 390); x.fillStyle = '#1EC86A'; x.fillRect(cx - 132, cy - 225, 264, 70);
    x.fillStyle = '#FFFFFF'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 26px Inter'; x.fillText('ENTREGAS', cx, cy - 190); x.font = '600 24px Inter'; x.fillStyle = '#9AA4B0'; x.fillText('saldo do dia', cx, cy - 100);
    const v = Math.min(42, Math.floor((t - a) * 30)); x.fillStyle = '#FFFFFF'; x.font = '900 86px Inter'; x.fillText('R$ ' + v, cx, cy - 20); x.fillStyle = '#1EC86A'; x.font = '700 24px Inter'; x.fillText('11 corridas', cx, cy + 60); x.fillStyle = '#FFFFFF'; x.globalAlpha = .12; x.fillRect(cx - 132, cy - 225, 90, 390); x.globalAlpha = 1; }, { zoom: .06, fx: { bloom: .35, bloomT: .7 } })],
  // "quando uma van branca sem placa passou por ele a cento e sessenta por hora": a van passa colada, o vento balança a moto
  [F(4, 'quando uma van'), (a, b) => eixo(a, b, (Q) => { const vn = vanCom(Q.c); const t0 = F(4, 'passou'); return (t, k, cm, u) => { const z = Q.mz(t); const dz = (t - t0) * 34; vn.g.position.set(LANE + 1.8, 0, z + 18 - dz); vn.roda(dz);
    const d = Math.abs(vn.g.position.z - z); Q.inc = d < 4 ? Math.sin((4 - d) / 4 * PI) * -.18 : 0; Q.canta = d > 6; move(cm, [LANE - 1.6, .7, z + 3], [LANE - 1.4, .8, z + 2.4], [LANE + .6, 1, z - 2], [LANE + 1, 1, z - 4], k, { treme: d < 5 ? .03 : .008, t }); return { blur: d < 4 ? .5 : 0 }; }; })],
  // "com três viaturas atrás": as três viaturas de sirene passando
  [F(4, 'com tres viaturas'), (a, b) => eixo(a, b, (Q) => { const P3 = viats(Q.c); return (t, k, cm, u) => { const z = Q.mz(t); Q.canta = false; P3.forEach((p, i) => { p.g.position.set(LANE + 1.9 + (i % 2) * 2.6, 0, z + 10 - u * 22 + i * 6); p.pisca(t + i * .3, 1.4); });
    rosto(Q.gu, null, t, 'surpreso', { look: [.6, 0] }); move(cm, [LANE - 2.5, 1.6, z - 4], [LANE - 2.2, 1.5, z - 3.6], [LANE + 1, 1, z + 2], [LANE + 1.8, 1, z - 10], k, { treme: .015, t }); return {}; }; })],
], T(5, 0) - .05);

// ------------------------------------------------------------------ O ACIDENTE (câmera lenta)
/** Cena do acidente num ponto fixo da avenida (z ≈ 0). Tempo do plano em câmera lenta: s = u * slow. fn(Q) → U. */
function acid(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 40, bg: '#0A0420' }, (c) => { L.eixoNeon(c); const m = L.motoEntrega(); c.add(m.g); const vn = vanCom(c); const f = L.freezer(); c.add(f.g); f.g.visible = false;
    const gu = ator(c, E.GUI_MOTO, 0, 0, PI); gu.noChao = true; const fa = X.faiscas(c, { n: 50 }); const go = X.gotasAmbar(c, { n: 110 }); const bag = new THREE.Group(); bag.add(new THREE.Mesh(new THREE.BoxGeometry(.46, .46, .3), new THREE.MeshToonMaterial({ color: '#D42A22' }))); c.add(bag); bag.visible = false;
    const P3 = viats(c); const Q = { m, vn, f, gu, fa, go, bag, P3, c }; const U = fn(Q);
    return (t, k, cm, u) => { P3.forEach((p, i) => { p.g.position.set(LANE + 1.5 + i * 2.4, 0, 30 + i * 7); p.pisca(t + i, 1.2); }); return { ...NEON, ...(U(t, k, cm, u) || {}) }; };
  });
}
/** Moto e piloto voando (n = 0..1 do voo): girando no ar e caindo longe. */
function voo(Q, n, t) { const m = Q.m, gu = Q.gu; const e = clamp(n); m.g.position.set(LANE - 1 - e * 6, Math.sin(e * PI) * 2.2, -e * 5); m.g.rotation.set(e * 5, PI + e * 2, e * 7);
  gu.root.position.set(LANE - .6 - e * 4.5, .3 + Math.sin(e * PI) * 3.2, -1 - e * 7); gu.root.rotation.set(e * 6.5, PI - e * 1.4, e * 2); gu.pose({ shL: [140, 60], shR: [130, 50], elL: 20, elR: 30, hipL: [40, 30], hipR: [10, 30], knL: 60, knR: 20, headX: -20 }); rosto(gu, null, t, 'medo', { mouth: { open: .8, round: .6 } });
  Q.bag.visible = true; Q.bag.position.set(LANE - .2 - e * 3, .6 + Math.sin(e * PI) * 2.6, -e * 9); Q.bag.rotation.set(e * 9, e * 4, 0); if (gu.bag) gu.bag.visible = false; if (gu.sombra) gu.sombra.visible = false; }

export const ACIDENTE_B = seq([
  // "a van perdeu a traseira numa curva, rodou": câmera lenta, a van derrapando de lado com faíscas
  [T(5, 0) - .05, (a, b) => acid(a, b, (Q) => (t, k, cm, u) => { const s = u * .45; Q.vn.g.position.set(LANE + 1.6 - s * 1.2, 0, 8 - s * 8); Q.vn.g.rotation.y = PI + s * 1.6; Q.vn.g.rotation.z = Math.sin(s * 3) * .05;
    Q.m.g.position.set(LANE, 0, -1); Q.m.g.rotation.y = PI; Q.gu.root.position.set(LANE, .22, -.88); Q.gu.root.rotation.set(0, PI, 0); Q.gu.pose(PIL); rosto(Q.gu, null, t, 'surpreso', { look: [0, 0] });
    Q.fa([Q.vn.g.position.x - .9, .1, Q.vn.g.position.z - 1.4], u, 1); move(cm, [LANE - 5, .5, 3], [LANE - 4.6, .6, 1.6], [LANE + 1, .8, 6], [LANE + 1, .8, 3], k); return { bloom: .9, bloomT: .58 }; })],
  // "e acertou a moto do Guilherme de lado": impacto em câmera lenta extrema — a moto voa, ele voa, a bag solta
  [F(5, 'e acertou'), (a, b) => acid(a, b, (Q) => (t, k, cm, u) => { const s = u * .35; Q.vn.g.position.set(LANE + .6, 0, 1.6 - s * 2); Q.vn.g.rotation.y = PI + 1.5; voo(Q, s * .5, t);
    const fl = u < .12 ? 1 - u / .12 : 0; move(cm, [LANE - 4, 1.2, 4], [LANE - 5, 1.6, 2.4], [LANE - .5, 1, 0], [LANE - 2, 1.4, -1.5], k); return { exposure: 1 + fl, blur: .2 }; })],
  // "a moto voou, ele voou": os dois girando no ar (outro ângulo)
  [F(5, 'a moto voou'), (a, b) => acid(a, b, (Q) => (t, k, cm, u) => { const s = .18 + u * .25; Q.vn.g.position.set(LANE + .4, 0, 1.2); Q.vn.g.rotation.y = PI + 1.6; voo(Q, s, t); const g = Q.gu.root.position;
    move(cm, [g.x + 3, g.y - .5, g.z + 3], [g.x + 2.4, g.y - .2, g.z + 2.2], [g.x, g.y, g.z], [g.x, g.y, g.z], k, { roll: .2 }); return { bloom: .7 }; })],
  // "a porta de trás da van abriu, o freezer portátil quicou no asfalto, abriu": a caixa cai, quica duas vezes e abre
  [F(5, 'a porta de tras'), (a, b) => acid(a, b, (Q) => (t, k, cm, u) => { Q.vn.g.position.set(LANE + .4, 0, 1.2); Q.vn.g.rotation.y = PI + 1.6; const ab = ss(u, .1, .5); Q.vn.abreTraseira(ab); voo(Q, .55 + u * .1, t);
    const t1 = F(5, 'freezer portatil') - a, q = Math.max(0, u - t1); const base = Q.vn.g.position.clone().add(new THREE.Vector3(2.6, 0, 0)); Q.f.g.visible = u > t1 - .3;
    const bounce = q < .5 ? Math.sin(q / .5 * PI) * .9 : q < .85 ? Math.sin((q - .5) / .35 * PI) * .35 : 0; Q.f.g.position.set(base.x + Math.min(q, 1) * 1.5, bounce + .0, base.z - Math.min(q, 1) * .6); Q.f.g.rotation.set(Math.min(q, 1) * 2 * (q < .85 ? 1 : 0) + (q >= .85 ? 0 : 0), q * 2, 0); Q.f.abre(ss(q, .85, .3));
    const fp = Q.f.g.position, r0 = base; move(cm, [r0.x + 3.4, 1.1, r0.z + 2.2], [r0.x + 3.0, .8, r0.z + 1.4], [r0.x - .2, .8, r0.z], [fp.x, .3, fp.z], k, { treme: .006, t }); return {}; })],
  // "e os doze frascos estouraram em volta dele como granizo": câmera lenta, gotas âmbar como fogos em volta do corpo caindo
  [F(5, 'e os doze'), (a, b) => acid(a, b, (Q) => (t, k, cm, u) => { Q.vn.g.position.set(LANE + .4, 0, 1.2); Q.vn.g.rotation.y = PI + 1.6; voo(Q, .78 + u * .04, t); const g = Q.gu.root.position; Q.go([g.x + .5, g.y + .3, g.z + .3], u * .45);
    orbita(cm, [g.x, g.y + .2, g.z], [3.4, 2.6], [.2, .4], 60, 140, k); return { bloom: 1.1, bloomT: .5, exposure: .95 }; })],
  // "um caco de vidro com líquido âmbar entrou no pescoço do Guilherme": close estilizado, brilho âmbar entrando, as veias acendem
  [F(5, 'um caco de'), (a, b) => cena(a, b, { fov: 30, bg: '#05020A' }, (c) => { c.add(new THREE.HemisphereLight('#8A5AFF', '#100818', .7)); const gu = ator(c, E.GUI_MOTO, 0, 0, 0); const rg = X.regen(c, { seed: 4, raio: .12 }); const fr = new THREE.PointLight('#C8A0FF', 1.6, 4, 1.4); fr.position.set(.8, 1.7, 1.6); c.add(fr);
    const veias = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .14, 4), new THREE.MeshBasicMaterial({ color: '#FFC030', transparent: true, opacity: 0, toneMapped: false })); c.add(m); veias.push(m); }
    const caco = new THREE.Mesh(new THREE.PlaneGeometry(.03, .045), new THREE.MeshBasicMaterial({ color: '#FFD070', side: THREE.DoubleSide, toneMapped: false })); c.add(caco);
    return (t, k, cm, u) => { gu.pose(soma({ headX: -10 + Math.sin(t * 2) * 3, headY: 15, headZ: Math.sin(t * 1.4) * 5, lean: -8, shL: [20, 30], shR: [20, 30] }, vivoS(t, 1, 1.2))); rosto(gu, null, t, 'surpreso', { blink: u > .8 ? 1 : 0 }); const n = P(gu, .2, -.08, .05);
      const e = clamp(u / .6); caco.position.set(n[0] + (1 - e) * .8, n[1] + (1 - e) * .3, n[2] + (1 - e) * .5); caco.rotation.z = u * 9; caco.visible = e < 1; rg(n, u - .6, .14);
      veias.forEach((v, i) => { v.position.set(n[0] - .02 + (i % 3) * .02, n[1] - .06 + Math.floor(i / 3) * .1, n[2] + .03); v.rotation.z = (i % 2 ? .3 : -.3); v.material.opacity = clamp((u - .7) * 3) * (1 - clamp((u - 2.4) * 2)); });
      move(cm, [n[0] + .35, n[1] + .08, n[2] + 1.0], [n[0] + .6, n[1] + .03, n[2] + .75], n, n, k, { treme: .004, t }); return { ...NEON, bloom: .5, bloomT: .72, sat: 1.2 }; }; })],
  // "o laudo do Instituto Médico Legal registrou o horário da morte às quatro e treze": laudo com carimbo ÓBITO 04:13
  [F(5, 'o laudo'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#1A1C22'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(-.03); x.fillStyle = '#F4F1E6'; x.fillRect(-300, -230, 600, 460);
    x.fillStyle = '#1A1A20'; x.font = '900 34px Inter'; x.textAlign = 'center'; x.fillText('LAUDO DE ÓBITO', 0, -180); x.fillStyle = '#9AA0A8'; for (let i = 0; i < 9; i++) x.fillRect(-250, -130 + i * 30, 500 - (i % 3) * 80, 10);
    const st = ss(t, F(5, 'as quatro e treze'), .2); if (st > 0) { x.save(); x.rotate(-.18); x.scale(2 - st, 2 - st); x.globalAlpha = st; x.strokeStyle = '#D01A1A'; x.lineWidth = 10; x.strokeRect(-230, 40, 460, 120); x.fillStyle = '#D01A1A'; x.font = '900 70px Inter'; x.fillText('ÓBITO 04:13', 0, 128); x.restore(); } x.restore(); }, { zoom: .1, fx: { vig: .7, sat: .8 } })],
], T(6, 0) - .05);

// ------------------------------------------------------------------ IML
/** Saco preto que cobre o corpo até o pescoço (segue o ator deitado). fn(rasgo 0..1). */
function sacoPreto(c, k) { const mat = new THREE.MeshToonMaterial({ color: '#141418' }); const g = new THREE.Group(); const corpo = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .72, 6, 12), mat); corpo.rotation.x = PI / 2; g.add(corpo); c.add(g);
  const pd = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.25, .3), new THREE.MeshToonMaterial({ color: '#141418', side: THREE.DoubleSide })); m.visible = false; c.add(m); pd.push(m); }
  return (rasgo, t = 0) => { const r = k.root.position; g.position.set(r.x, r.y + .02, r.z - .7); g.visible = rasgo < .3; corpo.scale.set(1 + Math.sin(t * 18) * .02 * (Q_tre.v), 1, 1);
    pd.forEach((m, i) => { m.visible = rasgo >= .3 && rasgo < 1; const e = clamp((rasgo - .3) / .7); m.position.set(r.x + (i % 2 ? 1 : -1) * (.2 + e * .5), r.y + .1 + e * .3 - e * e * .6, r.z - .3 - i * .15); m.rotation.set(e * 3, i, e * 2); }); }; }
const Q_tre = { v: 0 };
/** Sala das gavetas: S.gaveta, a maca, o técnico. fn(Q) → U. */
function iml(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 38, bg: '#061412' }, (c) => { const S = L.iml(c, { hora: '11:50' }); const ar = poeira(c, [0, 1.4, 0, 5, 2, 4], { n: 50, op: .3, cor: '#DFFFF8' });
    const Q = { S, c }; const U = fn(Q); return (t, k, cm, u) => { ar(t); return { ...IML, ...(U(t, k, cm, u) || {}) }; }; });
}
/** Guilherme deitado no saco dentro da gaveta (puxada u). */
function naGaveta(Q, def = E.GUI_SACO) { const gu = ator(Q.c, def, 0, 0, 0); gu.noChao = true; const sc = sacoPreto(Q.c, gu); Q.S.saco.visible = false; Q.gu = gu; Q.sc = sc;
  Q.poe = (u, t, rasgo = 0) => { Q.S.puxa(u); const gz = Q.S.gaveta.position.z; deitado(gu, Q.S.gaveta.position.x, .26, gz - .12, 0); gu.pose({ shL: [8, 10], shR: [8, 10], elL: 6, elR: 6 }); sc(rasgo, t); }; return gu; }
/** Tecla da TV da recepção: jornal genérico com a foto do crachá; depois a frase escrita à caneta no vidro. */
function telaJornal(x, w, h, t, o = {}) { x.fillStyle = '#1A3A7A'; x.fillRect(0, 0, w, h); x.fillStyle = '#E8ECF2'; x.fillRect(w * .1, h * .12, w * .34, h * .56);
  x.fillStyle = '#FF6A1A'; x.fillRect(w * .1, h * .52, w * .34, h * .16); x.fillStyle = '#C99872'; x.beginPath(); x.arc(w * .27, h * .32, h * .12, 0, 7); x.fill(); x.fillStyle = '#121010'; x.beginPath(); x.arc(w * .27, h * .26, h * .1, PI, 0); x.fill();
  x.fillStyle = '#FFFFFF'; x.font = `800 ${h * .07}px Inter`; x.textAlign = 'left'; x.fillText('CRACHÁ · ENTREGADOR', w * .48, h * .22); x.fillText('GUILHERME, 19', w * .48, h * .34);
  x.fillStyle = '#D81A1A'; x.fillRect(0, h * .7, w, h * .16); x.fillStyle = '#FFFFFF'; x.font = `900 ${h * .06}px Inter`; x.fillText('ENTREGADOR MORRE EM ACIDENTE', w * .03, h * .765); x.fillText('COM CARGA ROUBADA DO EXÉRCITO', w * .03, h * .84);
  if (o.caneta) { const e = clamp(o.caneta); x.save(); x.globalAlpha = .95; x.fillStyle = '#0A0A10'; x.font = `700 ${h * .12}px Caveat`; x.textAlign = 'center'; x.translate(w * .62, h * .55); x.rotate(-.06); const s = 'QUEM TÁ VIVO, PROCURA A GENTE'; x.fillText(s.slice(0, Math.ceil(s.length * e)), 0, 0); x.restore(); } }
/** Corredor do IML (máquina de lanche, raio-X, espelho, porta dos fundos, TV da recepção). fn(Q) → U. */
function corr(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 38, bg: '#061412' }, (c) => { const S = L.corredorIml(c, { tv: o.tv || ((x, w, h, t) => telaJornal(x, w, h, t)) }); const gu = ator(c, E.GUI_LAB, o.x ?? 0, o.z ?? .2, o.ry ?? 0);
    const ar = poeira(c, [0, 1.4, 0, 8, 2, 2.4], { n: 50, op: .3, cor: '#DFFFF8' }); const Q = { S, gu, c }; const U = fn(Q); return (t, k, cm, u) => { ar(t); S.upd(t); return { ...IML, ...(U(t, k, cm, u) || {}) }; }; });
}

export const IML_B = seq([
  // "às onze e cinquenta da manhã, dentro de uma gaveta refrigerada do IML": luz ciano fria, gavetas metálicas, relógio 11:50
  [T(6, 0) - .05, (a, b) => iml(a, b, (Q) => { naGaveta(Q); return (t, k, cm) => { Q.poe(0, t); move(cm, [-2.2, 2.2, 1.8], [-1.4, 1.6, 1.2], [-.6, 1.6, -1.6], [0, .9, -2.2], k); return {}; }; })],
  // "o Guilherme abriu o olho, num saco preto fechado até o pescoço": dentro do saco, escuro, um olho abrindo com brilho âmbar
  [F(6, 'o guilherme abriu'), (a, b) => cena(a, b, { fov: 26, bg: '#000' }, (c) => { c.add(new THREE.AmbientLight('#3A8A8A', .7)); const gu = ator(c, E.GUI_SACO, 0, .6, 0); gu.noChao = true; deitado(gu, 0, .26, .6, 0); const sc = sacoPreto(c, gu);
    const ol = [sprite('#FFB020', .035, 0), sprite('#FFB020', .035, 0)]; ol.forEach((s) => c.add(s)); const luz = new THREE.PointLight('#FFB030', 0, 1.2, 1.6); c.add(luz);
    return (t, k, cm, u) => { gu.pose({ shL: [8, 10], shR: [8, 10] }); const ab = ss(u, .6, .5); rosto(gu, null, t, 'neutro', { blink: 1 - ab, look: [0, 0] }); sc(0, t);
      ol.forEach((s, i) => { const v = new THREE.Vector3(i ? .055 : -.055, .27, .14); gu.headG.localToWorld(v); s.position.copy(v); s.material.opacity = ab * (1 - clamp((u - 1.4) * 2)) * .6; }); luz.intensity = ab * 1.2; luz.position.copy(ol[0].position);
      const h = P(gu, 0, 0, 0); move(cm, [h[0] + .08, h[1] + .7, h[2] + .34], [h[0] + .03, h[1] + .55, h[2] + .26], h, h, k); return { exposure: .9, vig: 1, bloom: .4, bloomT: .7 }; }; })],
  // "com uma etiqueta amarrada no dedão do pé": close no pé com a etiqueta — o dedão começa a mexer
  [F(6, 'com uma etiqueta'), (a, b) => iml(a, b, (Q) => { naGaveta(Q); const et = L.placa(.11, .15, (x, w, h) => { x.fillStyle = '#F2E8C8'; x.fillRect(0, 0, w, h); x.fillStyle = '#2A2A30'; x.font = `700 ${h * .18}px Caveat`; x.textAlign = 'center'; x.fillText('Nº 2', w / 2, h * .4); x.fillText('04:13', w / 2, h * .7); }); Q.c.add(et);
    return (t, k, cm, u) => { Q.poe(1, t); const pe = new THREE.Vector3(); Q.gu.legs.R.an.getWorldPosition(pe); const mx = u > .7 ? Math.sin(t * 14) * .06 : 0;
      et.position.set(pe.x + .03, pe.y + .2 + mx, pe.z + .1); et.quaternion.copy(cm.quaternion); et.rotateZ(mx * 3); move(cm, [pe.x + .6, pe.y + .75, pe.z - .25], [pe.x + .42, pe.y + .55, pe.z - .1], [pe.x, pe.y + .05, pe.z], [pe.x, pe.y + .05, pe.z], k); return {}; }; })],
  // GUILHERME: "Oi? Gente? Eu tô vivo aqui dentro": a gaveta tremendo, o saco se mexendo
  [T(7, 0) - .05, (a, b) => iml(a, b, (Q) => { naGaveta(Q); return (t, k, cm, u) => { Q.poe(.05 + Math.abs(Math.sin(t * 13)) * .02, t); Q_tre.v = 1; Q.S.gaveta.rotation.z = Math.sin(t * 31) * .012; const g = Q.S.gaveta.position;
    move(cm, [g.x - 1.2, g.y + .8, g.z + 1.8], [g.x - .7, g.y + .5, g.z + 1.3], [g.x, g.y, g.z], [g.x, g.y, g.z], k, { treme: .006, t }); return {}; }; })],
  // "Ele empurrou a gaveta com o pé, rasgou o saco": a gaveta voa pra fora, ele rasga o saco como casulo
  [T(8, 0) - .05, (a, b) => iml(a, b, (Q) => { naGaveta(Q); return (t, k, cm, u) => { Q_tre.v = 0; Q.S.gaveta.rotation.z = 0; const sai = easeIO(clamp(u / .35)); const rs = clamp((t - F(8, 'rasgou')) / .8); Q.poe(sai, t, rs);
    if (rs > .2) { Q.gu.root.rotation.x = -PI / 2 + ss(rs, .2, .6) * .9; Q.gu.pose({ shL: [140 * rs, 70], shR: [140 * rs, 70], elL: 20, elR: 20 }); rosto(Q.gu, null, t, 'surpreso'); }
    move(cm, [-2.6, 1.4, .8], [-2.2, 1.3, .4], [0, .6, -1.4], [0, .7, -1.0], k, { treme: u < .4 ? .02 : 0, t }); return {}; }; })],
  // "sentou na maca de metal": sentado na maca, olhando em volta
  [F(8, 'sentou na maca'), (a, b) => iml(a, b, (Q) => { const gu = ator(Q.c, E.GUI_SACO, .6, .3, -PI / 2); gu.noChao = true; Q.S.puxa(1); Q.S.bandejaG.visible = false; return (t, k, cm, u) => { gu.place(.75, .3, .58, -PI / 2); gu.pose(soma({ bob: -.17, hipL: [88, 6], hipR: [88, 6], knL: 70, knR: 76, shL: [10, 20], shR: [10, 20], elL: 20, elR: 20 }, vivoS(t, 1, 1.4))); rosto(gu, null, t, 'confuso', { look: [Math.sin(t * 1.8) * .7, .1] });
    orbita(cm, P(gu, 0, -.1, 0), [2.4, 2.0], [.1, .2], -60, -20, k); return {}; }; })],
  // "a primeira coisa que viu foi o técnico do IML desmaiando em cima de uma bandeja de instrumentos": olhos girando, cai duro, barulho de metal
  [F(8, 'a primeira coisa'), (a, b) => iml(a, b, (Q) => { const te = ator(Q.c, E.TECNICO, -1.6, 1.6, PI * .85); const gu = ator(Q.c, E.GUI_SACO, .6, .3, -PI / 2); gu.noChao = true; Q.S.puxa(1); Q.S.bandejaG.visible = false; const t0 = F(8, 'desmaiando');
    return (t, k, cm, u) => { gu.place(.75, .3, .58, -PI / 2); gu.pose(soma({ bob: -.17, hipL: [88, 6], hipR: [88, 6], knL: 70, knR: 76, shL: [30, 20], shR: [10, 20], elL: 60, elR: 20 }, vivoS(t, 1, 1))); rosto(gu, null, t, 'surpreso', { look: [-.6, 0] });
      const s = t - t0; const cai = easeIO(clamp((s - .5) / .5)); if (cai > 0) { tomba(te, cai, 1, -1.6, 1.6 - cai * .2, PI * .85); } else { dePe(te); te.place(-1.6, 1.6, 0, PI * .85); }
      te.pose(soma(cai > 0 ? { shL: [150, 30], shR: [150, 30] } : G.assustado, cai > 0 ? {} : treme(t, 2))); rosto(te, null, t, 'medo', { look: [Math.cos(t * 14) * .8 * (s > 0 ? 1 : 0), Math.sin(t * 14) * .8 * (s > 0 ? 1 : 0)], mouth: { open: .7, round: .8 } });
      Q.S.inst.forEach((m, i) => { const j = cai >= 1 ? Math.max(0, Math.sin(Math.min(PI, (s - 1 - i * .04) * 8))) * .12 * Math.exp(-(s - 1) * 2) : 0; m.position.y = .92 + j; m.rotation.x = j * 9; });
      move(cm, [.3, 1.65, -.7], [.1, 1.55, -.55], [-1.4, .95, 1.4], [-1.5, .7, 1.3], k, { treme: cai >= 1 && cai < 1.01 ? .02 : 0, t }); return {}; }; })],
  // "a segunda coisa que ele percebeu foi a minha voz": ele olha pra cima (a caixa amarela aparece na tela)
  [F(8, 'a segunda coisa'), (a, b) => iml(a, b, (Q) => { const gu = ator(Q.c, E.GUI_SACO, .6, .3, -PI / 2); gu.noChao = true; Q.S.puxa(1); Q.S.bandejaG.visible = false; return (t, k, cm, u) => { gu.place(.75, .3, .58, -PI / 2); const ol = ss(u, .6, .5);
    gu.pose(soma({ bob: -.17, hipL: [88, 6], hipR: [88, 6], knL: 70, knR: 76, shL: [10, 20], shR: [10, 20], elL: 20, elR: 20, headX: -20 * ol }, vivoS(t, 1, 1))); rosto(gu, null, t, 'surpreso', { look: [.2, -.6 * ol] });
    const h = P(gu, 0, 0, 0); move(cm, [h[0] - 1.6, h[1] - .2, h[2] + .6], [h[0] - 1.3, h[1] - .3, h[2] + .5], h, [h[0], h[1] + .3, h[2]], k); return {}; }; })],
  // GUILHERME: "Quem tá falando?" — aponta pro alto, olhando em volta
  [T(9, 0) - .05, (a, b) => iml(a, b, (Q) => { const gu = ator(Q.c, E.GUI_SACO, .6, .3, -PI / 2); gu.noChao = true; Q.S.puxa(1); Q.S.bandejaG.visible = false; return (t, k, cm, u) => { gu.place(.75, .3, .58, -PI / 2);
    fala(gu, 'gu', t, 'surpreso', { bob: -.17, hipL: [88, 6], hipR: [88, 6], knL: 70, knR: 76, shR: [150, 10], elR: 10, headX: -16, headY: Math.sin(t * 3) * 20 }, 1.2); rosto(gu, 'gu', t, 'surpreso', { look: [Math.sin(t * 3) * .5, -.5] });
    const h = P(gu, 0, 0, 0); move(cm, [h[0] - 1.4, h[1] + .05, h[2] - .8], [h[0] - 1.2, h[1], h[2] - .6], h, h, k); return {}; }; })],
  // NARRADOR: "Eu, é, ninguém, eu sou o narrador": o Guilherme encara a caixa amarela no ar, desconfiado
  [T(10, 0) - .05, (a, b) => iml(a, b, (Q) => { const gu = ator(Q.c, E.GUI_SACO, .6, .3, -PI / 2); gu.noChao = true; Q.S.puxa(1); Q.S.bandejaG.visible = false; return (t, k, cm, u) => { gu.place(.75, .3, .58, -PI / 2);
    gu.pose(soma({ bob: -.17, hipL: [88, 6], hipR: [88, 6], knL: 70, knR: 76, shL: [30, 30], elL: 90, shR: [60, 10], elR: 40, headX: -18, lean: -6 }, vivoS(t, 1, 1.4))); rosto(gu, null, t, 'desconfiado', { look: [.3, -.5] });
    const h = P(gu, 0, 0, 0); orbita(cm, h, [1.9, 1.6], [-.25, -.3], -100, -70, k); return {}; }; })],
  // GUILHERME: "Eu morri e virei personagem de vídeo do YouTube?": olha direto pra câmera
  [T(11, 0) - .05, (a, b) => iml(a, b, (Q) => { const gu = ator(Q.c, E.GUI_SACO, .6, .3, -PI / 2); gu.noChao = true; Q.S.puxa(1); Q.S.bandejaG.visible = false; return (t, k, cm, u) => { gu.place(.75, .3, .58, -PI / 2); const vira = ss(u, .5, .4);
    fala(gu, 'gu', t, 'surpreso', { bob: -.17, hipL: [88, 6], hipR: [88, 6], knL: 70, knR: 76, shL: [40, 30], shR: [40, 30], elL: 90, elR: 90, headY: 55 * vira }, 1.4); rosto(gu, 'gu', t, 'surpreso', { look: [.3 * vira, 0] });
    const h = P(gu, 0, 0, 0); move(cm, [h[0] - .2, h[1], h[2] + 1.6], [h[0] - .2, h[1], h[2] + 1.2], h, h, k); return {}; }; })],
  // NARRADOR: "Você morreu, levou uma dose de Fênix direto na jugular": ele apalpa o pescoço
  [T(12, 0) - .05, (a, b) => iml(a, b, (Q) => { const gu = ator(Q.c, E.GUI_SACO, 0, .9, 0); const rg = X.regen(Q.c, { seed: 6, raio: .25 }); return (t, k, cm, u) => { gu.pose(soma({ shR: [100, -30], elR: 135, headY: -20, headZ: -14 }, vivoS(t, 1, 1.2))); rosto(gu, null, t, 'surpreso', { look: [.2, .3] });
    rg(P(gu, .18, -.1, .05), (u % 1.6) * .8, .6); const h = P(gu, 0, 0, 0); move(cm, [h[0] + 1.1, h[1], h[2] + 1.4], [h[0] + .8, h[1], h[2] + 1.0], h, h, k); return {}; }; })],
  // "e agora seu corpo regenera qualquer coisa": ele olha as mãos, faíscas âmbar
  [F(12, 'e agora seu'), (a, b) => iml(a, b, (Q) => { const gu = ator(Q.c, E.GUI_SACO, 0, .9, 0); const rg = [X.regen(Q.c, { seed: 7, raio: .12, n: 14 }), X.regen(Q.c, { seed: 8, raio: .12, n: 14 })]; return (t, k, cm, u) => {
    gu.pose(soma({ shL: [70, -10], shR: [70, -10], elL: 70, elR: 70, headX: 22 }, vivoS(t, 1, 1))); rosto(gu, null, t, 'feliz', { look: [0, .7] }); rg[0](PM(gu, 'L'), (u % 1.2), .45); rg[1](PM(gu, 'R'), ((u + .6) % 1.2), .45);
    orbita(cm, P(gu, 0, -.2, 0), [1.7, 1.4], [.3, .4], 20, -20, k); return { bloom: .4, bloomT: .82 }; }; })],
  // "osso, pele, órgão": três ícones brilhando âmbar
  [F(12, 'osso pele'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#062A28'; x.fillRect(0, 0, w, h); const nomes = ['OSSO', 'PELE', 'ÓRGÃO']; const ts = [F(12, 'osso'), F(12, 'pele'), F(12, 'orgao')];
    nomes.forEach((n, i) => { const e = ss(t, ts[i], .25); if (e <= 0) return; const cx = w * (.22 + i * .28), cy = h * .45; x.save(); x.translate(cx, cy); x.scale(e, e); x.shadowColor = '#FFB020'; x.shadowBlur = 40; x.fillStyle = '#FFC040'; x.strokeStyle = '#FFE8A0'; x.lineWidth = 10;
      if (i === 0) { x.beginPath(); x.roundRect(-70, -16, 140, 32, 16); x.fill(); for (const s of [-1, 1]) for (const d of [-1, 1]) { x.beginPath(); x.arc(s * 72, d * 20, 22, 0, 7); x.fill(); } }
      else if (i === 1) { x.beginPath(); x.roundRect(-80, -60, 160, 120, 30); x.fill(); x.strokeStyle = '#A86010'; x.lineWidth = 6; for (let j = 0; j < 3; j++) { x.beginPath(); x.moveTo(-60, -30 + j * 30); x.quadraticCurveTo(0, -45 + j * 30, 60, -30 + j * 30); x.stroke(); } }
      else { x.beginPath(); x.moveTo(0, 60); x.bezierCurveTo(-110, -10, -60, -90, 0, -40); x.bezierCurveTo(60, -90, 110, -10, 0, 60); x.fill(); }
      x.shadowBlur = 0; x.fillStyle = '#FFFFFF'; x.font = '900 48px Inter'; x.textAlign = 'center'; x.fillText(n, 0, 140); x.restore(); }); }, { zoom: .06, fx: { bloom: .5, bloomT: .6 } })],
  // "e aparentemente, isso também quebrou alguma coisa na sua cabeça": ele bate na própria cabeça, confuso
  [F(12, 'e aparentemente'), (a, b) => iml(a, b, (Q) => { const gu = ator(Q.c, E.GUI_SACO, 0, .9, 0); return (t, k, cm, u) => { const bt = Math.max(0, Math.sin(t * 9)); gu.pose(soma({ shR: [150, 20], elR: 120 - bt * 20, headZ: 10 + bt * 6 }, vivoS(t, 1, 1))); rosto(gu, null, t, 'confuso', { look: [-.3, -.3] });
    const h = P(gu, 0, 0, 0); orbita(cm, h, [1.5, 1.3], [0, 0], -30, -55, k); return {}; }; })],
  // "porque você tá conversando com quem tá contando a sua história": ele sorri pra câmera, bem perto
  [F(12, 'porque voce'), (a, b) => iml(a, b, (Q) => { const gu = ator(Q.c, E.GUI_SACO, 0, .9, 0); return (t, k, cm, u) => { gu.pose(soma({ shL: [20, 20], shR: [20, 20], elL: 30, elR: 30, lean: 8 }, vivoS(t, 1, 1.5))); rosto(gu, null, t, 'feliz', { look: [0, 0] });
    const h = P(gu, 0, 0, 0); move(cm, [h[0], h[1] + .05, h[2] + 1.8], [h[0], h[1], h[2] + 1.15], h, h, k); return {}; }; })],
  // "então, por favor, para de olhar pra câmera": o rosto dele é empurrado pro lado (a caixa empurra)
  [F(12, 'entao por favor'), (a, b) => iml(a, b, (Q) => { const gu = ator(Q.c, E.GUI_SACO, 0, .9, 0); const t0 = F(12, 'para de olhar'); return (t, k, cm, u) => { const em = ss(t, t0 + .3, .15);
    gu.pose(soma({ shL: [20, 20], shR: [20, 20], elL: 30, elR: 30, headY: 70 * em, headZ: -18 * em, lean: -em * 6, tilt: em * 8 }, vivoS(t, 1, 1.2))); rosto(gu, null, t, em > .5 ? 'surpreso' : 'feliz', { look: [em * .6, 0] });
    const h = P(gu, 0, 0, 0); move(cm, [h[0], h[1], h[2] + 1.2], [h[0], h[1], h[2] + 1.1], h, h, k, { treme: em > 0 && em < 1 ? .02 : 0, t }); return {}; }; })],
  // "e veste uma roupa": ele puxa a calça de hospital do varal e pula numa perna só
  [F(12, 'e veste'), (a, b) => iml(a, b, (Q) => { const gu = ator(Q.c, E.GUI_SACO, -.4, .9, PI / 2); const calca = new THREE.Mesh(new THREE.BoxGeometry(.3, .5, .1), new THREE.MeshToonMaterial({ color: '#9CC8E8' })); const pc = X.naMaoDe(Q.c, gu, calca, 'R', [0, -.2, .05]);
    return (t, k, cm, u) => { gu.pose(soma({ shR: [90, 10], elR: 30, knL: 80, hipL: [60, 10], bob: Math.abs(Math.sin(t * 7)) * .08, lean: Math.sin(t * 7) * 6 }, {})); rosto(gu, null, t, 'feliz', { look: [0, .2] }); pc(); gu.root.position.x = -.4 + Math.sin(t * 3.5) * .15;
      orbita(cm, P(gu, 0, -.4, 0), [2.6, 2.3], [.3, .2], 20, 50, k); return {}; }; })],
  // "em quinze minutos, o Guilherme descobriu como o corpo dele funcionava agora": ele anda no corredor, de calça de hospital e camiseta de laboratório
  [T(13, 0) - .05, (a, b) => corr(a, b, (Q) => (t, k, cm, u) => { Q.gu.root.position.set(-3 + u * 1.1, 0, .2); Q.gu.root.rotation.y = PI / 2; Q.gu.pose(andar(t, { f: 1.9 })); rosto(Q.gu, null, t, 'feliz', { look: [-.4, 0] });
    const g = Q.gu.root.position; move(cm, [g.x + 2.4, 1.4, 1.3], [g.x + 1.8, 1.35, 1.2], [g.x, 1, g.z], [g.x, 1, g.z], k); return {}; }, { x: -3, ry: PI / 2 })],
  // "o pescoço já não tinha nem cicatriz": no espelho, passando a mão no pescoço liso, brilho âmbar sumindo
  [F(13, 'o pescoco'), (a, b) => corr(a, b, (Q) => { const rg = X.regen(Q.c, { seed: 11, raio: .22, n: 12 }); return (t, k, cm, u) => { Q.gu.root.position.set(2.4, 0, -.7); Q.gu.root.rotation.y = .25; Q.gu.pose(soma({ shR: [100, -30], elR: 130, headY: 30, headX: -12 }, vivoS(t, 1, 1))); rosto(Q.gu, null, t, 'surpreso');
    rg(P(Q.gu, -.18, -.1, .05), u * .7, 1 - clamp(u / 1.4)); move(cm, [3.0, 1.5, .5], [2.75, 1.45, .3], [2.4, 1.35, -.7], [2.4, 1.38, -.7], k, { treme: .004, t }); return {}; }; })],
  // "a perna que tinha quebrado em três lugares no acidente tava inteira": raio-X com 3 fraturas que se colam com faíscas douradas
  [F(13, 'a perna'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#04121C'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h * .08); const fr = [.28, .5, .72]; const t0 = F(13, 'tava inteira');
    fr.forEach((f, i) => { const cola = ss(t, t0 + i * .3, .35); const gap = (1 - cola) * 24; x.fillStyle = '#D8F2FF'; x.shadowColor = '#9CE8FF'; x.shadowBlur = 20; const y0 = i ? fr[i - 1] * h * .84 + gap / 2 : 0, y1 = f * h * .84 - gap / 2; x.fillRect(-26, y0, 52, y1 - y0);
      if (cola > 0 && cola < 1) { x.shadowColor = '#FFB020'; x.shadowBlur = 50; x.fillStyle = '#FFD060'; for (let j = 0; j < 10; j++) { x.beginPath(); x.arc(Math.cos(j * 2.3 + t * 9) * 50 * cola, f * h * .84 + Math.sin(j * 1.7 + t * 9) * 30, 5, 0, 7); x.fill(); } } });
    x.fillStyle = '#D8F2FF'; x.shadowColor = '#9CE8FF'; x.fillRect(-26, fr[2] * h * .84, 52, h * .84 * (1 - fr[2])); x.restore(); x.shadowBlur = 0; x.fillStyle = '#9CE8FF'; x.font = '700 30px "IBM Plex Mono"'; x.textAlign = 'left'; x.fillText('RAIO-X · FÊMUR', 100, 230); }, { zoom: .08, fx: { bloom: .6, bloomT: .6 } })],
  // "e ele tava com uma fome tão absurda": a mão na barriga, o estômago roncando
  [F(13, 'e ele tava'), (a, b) => corr(a, b, (Q) => { const ondas = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(.2, .012, 6, 30), new THREE.MeshBasicMaterial({ color: '#FF9A2A', transparent: true, toneMapped: false })); Q.c.add(m); return m; });
    return (t, k, cm, u) => { Q.gu.root.position.set(-1.6, 0, .1); Q.gu.root.rotation.y = .3; Q.gu.pose(soma({ shL: [30, -30], elL: 100, shR: [30, -30], elR: 100, lean: 14, headX: 14 }, treme(t, 1.4))); rosto(Q.gu, null, t, 'triste', { look: [0, .4] });
      const b0 = P(Q.gu, 0, -.65, .2); ondas.forEach((m, i) => { const f = (u * 1.4 + i / 3) % 1; m.position.set(...b0); m.scale.setScalar(.5 + f * 2); m.material.opacity = (1 - f) * .9; m.rotation.y = .3; });
      move(cm, [-.4, 1.2, 1.6], [-.6, 1.1, 1.3], [-1.6, .9, 0], [-1.6, .85, 0], k); return {}; }; })],
  // "que comeu quatro barras de cereal da máquina do corredor do IML": ele chuta a máquina, caem barras, ele come quatro em sequência
  [F(13, 'que comeu'), (a, b) => corr(a, b, (Q) => { const ch = F(13, 'que comeu'); const bars = Q.S.barras; return (t, k, cm, u) => { Q.gu.root.position.set(-2.6, 0, -.35); Q.gu.root.rotation.y = PI; const s = t - ch;
    const chute = s < .5 ? Math.sin(s / .5 * PI) : 0; const come = s > 1.1 ? Math.floor((s - 1.1) / .5) : -1; const fase = s > 1.1 ? ((s - 1.1) % .5) / .5 : 0; const mao = come >= 0 && come < 4 ? Math.sin(fase * PI) : 0;
    Q.gu.pose({ hipR: [chute * 70, 4], knR: chute * 20, lean: -chute * 10, shR: [lerp(20, 130, mao), -20], elR: lerp(20, 140, mao), shL: [30, 10], elL: 60, headX: -mao * 6 }); rosto(Q.gu, mao > .5 ? 'gu' : null, t, 'feliz', { mouth: mao > .3 ? { open: .6, round: .3 } : undefined });
    Q.S.maquina.rotation.z = chute * .03; bars.forEach((br, i) => { const tc = .4 + i * .15; const q = s - tc; br.visible = q > 0 && i >= come; const y = Math.max(.32, .9 - q * q * 9); br.position.set(-2.62 + (i - 1.5) * .06, q > 0 ? y : .9, -1.05 + q * .2); br.rotation.set(0, i, q * 4 * (y > .32 ? 1 : 0)); });
    move(cm, [-1.3, 1.4, 1.4], [-1.5, 1.35, 1.2], [-2.6, .9, -.8], [-2.6, 1.0, -.7], k); return {}; }; })],
  // "porque regenerar gasta energia, muita energia, e o corpo cobra tudo de uma vez": mastigando, a barriga brilhando
  [F(13, 'porque regenerar'), (a, b) => corr(a, b, (Q) => { const rg = X.regen(Q.c, { seed: 12, raio: .18 }); return (t, k, cm, u) => { Q.gu.root.position.set(-1.6, 0, .2); Q.gu.root.rotation.y = .4; Q.gu.pose(soma({ shR: [120, -10], elR: 140, shL: [30, -30], elL: 100 }, vivoS(t, 1, 1.4)));
    rosto(Q.gu, null, t, 'feliz', { mouth: { open: Math.abs(Math.sin(t * 10)) * .5 } }); rg(P(Q.gu, 0, -.65, .2), (u % 1.4), .35); orbita(cm, P(Q.gu, 0, -.3, 0), [2.0, 1.6], [.1, .2], 30, -10, k); return {}; }; })],
  // "ele saiu do IML pela porta dos fundos": a porta de serviço abre, ele espia pros lados
  [F(13, 'ele saiu'), (a, b) => corr(a, b, (Q) => (t, k, cm, u) => { Q.S.portaF(ss(u, .2, .6)); const sa = ss(u, .6, 1.2); Q.gu.root.position.set(lerp(3.2, 4.6, sa), 0, .1); Q.gu.root.rotation.y = PI / 2; Q.gu.pose(sa > 0 && sa < 1 ? andar(t, { f: 1.6 }) : vivoF(t, 2));
    rosto(Q.gu, null, t, 'desconfiado', { look: [Math.sin(t * 3) * .7, 0] }); Q.gu.headG.rotation.y += Math.sin(t * 3) * .5; move(cm, [1.2, 1.4, 1.2], [1.6, 1.35, 1.1], [4, 1.1, 0], [4.3, 1.1, 0], k); return { exposure: 1.05 }; }, { x: 3.2, ry: PI / 2 })],
  // "e na TV da recepção, o jornal da tarde mostrava a foto do crachá de entregador dele": a TV com tarja de jornal genérico
  [F(13, 'e na tv'), (a, b) => corr(a, b, (Q) => (t, k, cm, u) => { Q.gu.root.position.set(-.6, 0, .6); Q.gu.root.rotation.y = PI; Q.gu.pose(soma({ headX: -16 }, vivoS(t, 1, 1))); rosto(Q.gu, null, t, 'surpreso', { look: [0, -.5] });
    move(cm, [.5, 1.3, 1.6], [.2, 1.55, 1.0], [-.6, 1.9, -1.4], [-.6, 2.05, -1.4], k); return {}; })],
  // "e embaixo da foto, alguém tinha escrito à caneta no vidro da TV, quem tá vivo, procura a gente": close na frase; ele lê, arregala os olhos e olha pros lados
  [F(13, 'e embaixo'), (a, b) => corr(a, b, (Q) => { const pd = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.8), new THREE.MeshToonMaterial({ color: '#D4E2DE' })); pd.position.set(0, 1.4, 1.5); pd.rotation.y = PI; Q.c.add(pd); const fx = new THREE.Mesh(new THREE.PlaneGeometry(9, .5), new THREE.MeshToonMaterial({ color: '#7EC8C0' })); fx.position.set(0, .9, 1.49); fx.rotation.y = PI; Q.c.add(fx); return (t, k, cm, u) => { const c0 = F(13, 'quem ta vivo'); Q.gu.root.position.set(-.6, 0, .6); Q.gu.root.rotation.y = PI; const la = ss(t, c0 + 1.5, .3);
    Q.gu.pose(soma({ headX: -16, headY: Math.sin(t * 5) * 30 * la }, vivoS(t, 1, 1))); rosto(Q.gu, null, t, la > 0 ? 'medo' : 'surpreso', { look: [Math.sin(t * 5) * .6 * la, -.5] });
    const fe = u < 2.2; if (fe) move(cm, [-.6, 2.02, -.55], [-.6, 2.02, -.65], [-.6, 1.99, -1.42], [-.6, 1.99, -1.42], k); else move(cm, [-.15, 1.45, -.55], [-.3, 1.42, -.38], P(Q.gu, 0, 0, 0), P(Q.gu, 0, 0, 0), k, { treme: .004, t }); return {}; }; },
    { tv: (x, w, h, t) => telaJornal(x, w, h, t, { caneta: (t - F(13, 'tinha escrito')) / 2.2 }) })],
], T(14, 0) - .05);

export const BLOCO_B = [...EIXO_B, ...ACIDENTE_B, ...IML_B];
