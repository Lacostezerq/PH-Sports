// ATO D — dia 3 e dia 4 (falas 17 a 25): a visão do futuro (23:58, a mãe cai), o "Não", o terceiro bilhete no congelador,
// as tentativas rebobinando, os 347 quadradinhos, o dia 4 desesperado (remédio, desfibrilador, exames), a mãe estranhando,
// e o Tiago na parede dos risquinhos.
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, andar, clamp, lerp, easeIO, easeOut, smooth, cabeca, sacud, tremor, G, camK, cam2, tela2D, rp,
  OURO, FILME, MEMO, NOITE, FRIO, QUENTE, TENSO, deitado, emPe, ondaOuro, poOuro, trava, pulso } from './deus_comum.js';
import { GUI, GUI_CASA, MAE, MAE_CASA, TIAGO, MEDICO, ENFERMEIRA } from './deus_elenco.js';
import { casa } from './deus_casa.js';
import { hospital } from './deus_lugares.js';
import { bilhete, papelTex, TXT1, TXT3, celular, remedio, exame, poteSorvete, coracaoOuro, pacote, bolsa, sprite } from './deus_pecas.js';
import { mochila } from './objs.js';
import { quartoDia1, brucos } from './deus_a.js';

// ---------------------------------------------------------------- cozinha à noite: onde ela cai
export const QX = .75, QZ = .5;          // onde a mãe cai (deitada, cabeça pro +x)
export const MPX = .5, MPZ = .45;        // onde ela para em pé, de frente pra mesa (-x)
export function cozinhaNoite(c, o = {}) { const C = casa(c, { hora: 'noite', desfib: o.desfib }); C.luzes.LK.intensity = o.luz ?? 0; C.luzes.LS.intensity = o.luz ? .6 : .25; C.luzes.LMO.intensity = .3; C.abajur.intensity = 0;
  C.relogio.set(o.hora || '23:58', true); C.cads[1].position.set(.27, 0, 1.3); C.trav.position.set(4.25, 0, 1.25);
  const b = bolsa(); c.add(b); return { C, b }; }
/** Mãe caindo: a = 0 em pé, 1 deitada no chão (cai de lado, pra trás). */
export function cai(m, a) { if (a <= 0) { emPe(m); m.place(MPX, MPZ, 0, -Math.PI / 2); return; } const q = easeOut(clamp(a)); m.root.rotation.order = 'YXZ'; m.root.rotation.set(-q * Math.PI / 2, -Math.PI / 2, 0);
  m.root.position.set(lerp(MPX, QX - .1, q), lerp(0, .02, q), lerp(MPZ, QZ, q)); if (m.sombra) m.sombra.visible = q < .5; }
const filme = (x = {}) => ({ ...FILME, ...x });

// ---------------------------------------------------------------- quarto, chão (meditação / Tiago)
function quartoChao(c, o = {}) { const C = casa(c, { hora: o.hora || 'noite', riscos: true }); C.abajur.intensity = o.abajur ?? 1.8; C.luzes.LQ.intensity = o.dia ? 1.0 : 0; C.luzes.LMO.intensity = 0; C.RT.draw(347);
  const g = ator(c, GUI_CASA, -3.95, -.5, -Math.PI / 2); return { C, g }; }
const sentaChao = (t) => soma(G.sentadoChao, { shL: [20, 10], elL: 60, shR: [20, 10], elR: 60, headX: 5 }, vivo(t, 3, .15));
const meditando = { ...G.sentadoChao, hipL: [80, 40], hipR: [80, 40], knL: 140, knR: 140, shL: [10, 25], shR: [10, 25], elL: 30, elR: 30, lean: 0 };

// ---------------------------------------------------------------- 2D: o bilhete rasgado com lupa / os 347 quadradinhos / relógio girando
const P1 = papelTex(TXT1).image;
function rasgado(x, w, h, t, k, o = {}) { x.fillStyle = '#16141A'; x.fillRect(0, 0, w, h); const pw = w * .5, ph = pw * .78, cx = w * .5 - (o.metade ? pw * .2 : 0), cy = h * .5;
  x.save(); x.translate(cx, cy); x.rotate(-.04); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 30;
  x.beginPath(); x.moveTo(-pw / 2, -ph / 2); const r = [[.18, -.5]]; for (let i = 0; i <= 8; i++) r.push([.18 - i * .03 + (i % 2 ? .006 : -.006), -.5 + i / 8]); r.forEach(([a, b]) => x.lineTo(a * pw, b * ph)); x.lineTo(-pw / 2, ph / 2); x.closePath(); x.save(); x.clip(); x.drawImage(P1, -pw / 2, -ph / 2, pw, ph); x.restore();
  x.shadowBlur = 0; x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2; x.beginPath(); r.forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, a * pw, b * ph)); x.stroke();
  if (o.fantasma) { const f = clamp(o.fantasma); x.setLineDash([14, 10]); x.strokeStyle = `rgba(255,255,255,${.8 * f})`; x.lineWidth = 4; x.beginPath(); r.forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, a * pw + 18, b * ph)); x.lineTo(pw / 2 + 18, ph / 2); x.lineTo(pw / 2 + 18, -ph / 2); x.closePath(); x.stroke(); x.setLineDash([]);
    x.fillStyle = `rgba(255,255,255,${f})`; x.font = `900 ${ph * .45}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', pw * .3 + 18, Math.sin(t * 4) * 6); }
  if (o.lupa) { const L = clamp(o.lupa), lx = pw * .1 + Math.sin(t * 2) * 8, ly = -ph * .05, R = ph * .36 * L; x.save(); x.beginPath(); x.arc(lx, ly, R, 0, 7); x.clip(); x.translate(lx, ly); x.scale(2.2, 2.2); x.translate(-lx, -ly);
    x.beginPath(); r.forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, a * pw, b * ph)); x.lineTo(-pw / 2, ph / 2); x.lineTo(-pw / 2, -ph / 2); x.closePath(); x.fillStyle = '#16141A'; x.fillRect(-w, -h, 2 * w, 2 * h); x.save(); x.clip(); x.drawImage(P1, -pw / 2, -ph / 2, pw, ph); x.restore();
    x.strokeStyle = '#F7F3E6'; x.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const q = i / 40, j = Math.floor(q * 8); const [a0, b0] = r[j + 1] || r[j]; const px = a0 * pw, py = (b0 + (q * 8 - j) / 8) * ph; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 6 + (i % 3) * 3, py + (i % 2 ? 2 : -2)); x.stroke(); } x.restore();
    x.strokeStyle = '#E2443A'; x.lineWidth = 10; x.beginPath(); x.arc(lx, ly, R, 0, 7); x.stroke(); x.lineWidth = 18; x.lineCap = 'round'; x.beginPath(); x.moveTo(lx + R * .72, ly + R * .72); x.lineTo(lx + R * 1.25, ly + R * 1.25); x.stroke(); }
  x.restore(); }
// um quadradinho: ele ajoelhado do lado da mãe caída, na cozinha escura (o.ouro: mão dourada / "CURE ELA")
function quadrinho(o = {}) { const S = 96, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  const gg = x.createLinearGradient(0, 0, 0, S); gg.addColorStop(0, '#1A2230'); gg.addColorStop(.55, '#243040'); gg.addColorStop(1, '#3A3A40'); x.fillStyle = gg; x.fillRect(0, 0, S, S);
  x.fillStyle = '#3CFF6A'; x.fillRect(S * .66, S * .2, S * .14, S * .06); // relógio verde
  x.fillStyle = '#2A4E8E'; x.beginPath(); x.ellipse(S * .5, S * .8, S * .3, S * .07, 0, 0, 7); x.fill(); x.fillStyle = '#A86E4A'; x.beginPath(); x.arc(S * .82, S * .78, S * .06, 0, 7); x.fill(); // mãe deitada
  x.fillStyle = '#26345A'; x.beginPath(); x.ellipse(S * .42, S * .58, S * .08, S * .16, -.4, 0, 7); x.fill(); x.fillStyle = '#7A4A30'; x.beginPath(); x.arc(S * .36, S * .38, S * .075, 0, 7); x.fill(); // ele ajoelhado
  if (o.ouro) { const r = x.createRadialGradient(S * .52, S * .72, 1, S * .52, S * .72, S * .2); r.addColorStop(0, 'rgba(255,230,140,1)'); r.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = r; x.fillRect(0, 0, S, S); }
  x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 3; x.strokeRect(0, 0, S, S); return cv; }
const Q0 = quadrinho(), QO = quadrinho({ ouro: true });
export function mosaico(x, w, h, t, k, o = {}) { x.fillStyle = '#050507'; x.fillRect(0, 0, w, h); const N = 347, cols = 26, rows = Math.ceil(N / cols); const z = lerp(o.z0 ?? 6, o.z1 ?? 1, easeIO(clamp(k * (o.vel || 1.25))));
  const cell = Math.min(w / cols, h / rows) * .98 * z; const W = cols * cell, H = rows * cell; const ox = w / 2 - W * (o.foco?.[0] ?? .5), oy = h / 2 - H * (o.foco?.[1] ?? .5);
  for (let i = 0; i < N; i++) { const cx = ox + (i % cols) * cell, cy = oy + Math.floor(i / cols) * cell; if (cx > w || cy > h || cx + cell < 0 || cy + cell < 0) continue; let a = 1;
    if (o.apaga != null) { const q = (i * 7919 % N) / N; a = q < o.apaga ? Math.max(0, 1 - (o.apaga - q) * 30) * .2 : 1; } x.globalAlpha = a; x.drawImage(o.ouro ? QO : Q0, cx, cy, cell - 1, cell - 1); }
  x.globalAlpha = 1; }
function relogioVolta(x, w, h, t, k) { const cx = w / 2, cy = h / 2, R = h * .42; const g = x.createRadialGradient(cx, cy, 10, cx, cy, w * .7); g.addColorStop(0, '#2A2410'); g.addColorStop(1, '#050505'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) { const a = -t * 3 - i * .45; x.strokeStyle = `rgba(255,214,90,${.07 + (i % 3) * .03})`; x.lineWidth = 30 - i; x.beginPath(); x.arc(cx, cy, R * (.3 + i * .08), a, a + 2.2); x.stroke(); }
  x.strokeStyle = '#FFD45A'; x.lineWidth = 8; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.beginPath(); x.moveTo(cx + Math.cos(a) * R * .86, cy + Math.sin(a) * R * .86); x.lineTo(cx + Math.cos(a) * R * .96, cy + Math.sin(a) * R * .96); x.stroke(); }
  const v = -(t * 14 + k * k * 60); x.lineCap = 'round'; x.lineWidth = 14; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(v / 12) * R * .5, cy - Math.cos(v / 12) * R * .5); x.stroke(); x.lineWidth = 9; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(v) * R * .8, cy - Math.cos(v) * R * .8); x.stroke();
  // ele sendo puxado pra trás, encolhendo no centro
  const s = lerp(1, .05, easeIO(k)), gx = cx + Math.sin(t * 9) * 4 * (1 - k); x.save(); x.translate(gx, cy + h * .1 * s); x.scale(s, s); x.rotate(-k * 6); x.fillStyle = '#26345A'; x.beginPath(); x.ellipse(0, 40, 50, 90, 0, 0, 7); x.fill(); x.fillStyle = '#7A4A30'; x.beginPath(); x.arc(0, -75, 42, 0, 7); x.fill(); x.fillStyle = '#120C0A'; x.beginPath(); x.arc(0, -88, 40, Math.PI, 0); x.fill(); x.restore();
  x.fillStyle = `rgba(255,255,255,${clamp((k - .85) / .15)})`; x.fillRect(0, 0, w, h); }
const P3 = papelTex(TXT3, { size: 44, lh: 56, borrao: true, torto: 3 }).image;
function bilhete3(x, w, h, t, k) { x.fillStyle = '#0C0D12'; x.fillRect(0, 0, w, h); const pw = w * .62, ph = pw * .78; x.save(); x.translate(w / 2 + Math.sin(t * 31) * 2, h / 2 + Math.cos(t * 27) * 2); x.rotate(.03 + Math.sin(t * .8) * .01); x.scale(1 + k * .08, 1 + k * .08);
  x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 40; x.drawImage(P3, -pw / 2, -ph / 2, pw, ph); x.shadowBlur = 0; x.strokeStyle = 'rgba(30,62,168,.55)'; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-pw * .4 + i * 60, -ph * .35 + i * 30); x.lineTo(-pw * .28 + i * 60, -ph * .3 + i * 30); x.stroke(); }
  x.fillStyle = 'rgba(220,240,255,.35)'; x.fillRect(-pw / 2, -ph / 2, pw, 24); x.restore(); }

// ---------------------------------------------------------------- a visão (cozinha vazia; a mãe entra, põe a bolsa, leva a mão ao peito e cai)
function visao(c, o = {}) { const K = cozinhaNoite(c, o); const m = ator(c, MAE, MPX, MPZ, -Math.PI / 2); return { ...K, m }; }

export const ATO_D = [
  // I1 — "Ele não dormiu naquela noite": time-lapse sentado na cama, a janela indo do preto ao azul.
  cena(T(17, 0), T(17, 'dia'), { fov: 38 }, (c) => { const C = casa(c, { hora: 'noite' }); C.abajur.intensity = 0; C.luzes.LMO.intensity = 0; const g = ator(c, GUI_CASA, -2.5, -.3, .2); g.root.position.y = .48;
    return (t, k, cm) => { g.pose(soma(G.sentadoChao, { bob: -.05, hipL: [85, 8], hipR: [85, 8], knL: 85, knR: 85, shL: [40, 10], elL: 90, shR: [40, 10], elR: 90, lean: 15 })); rosto(g, null, t, 'tedio', { look: [.3, 0], blink: 0 });
      C.luzes.LQ.intensity = k * .9; cam(cm, [[0, [-1.2, 1.3, 1.4]], [1, [-1.4, 1.2, 1.1]]], [-2.6, .75, -.4], k); return { tint: k < .5 ? '#9AA8E0' : '#C8D8F4', exposure: .75 + k * .3, vig: .6 }; }; }),
  // I2 — "dia três, o Guilherme fez a pergunta que um Deus não deveria fazer": sentado no chão, meditando, risquinhos atrás.
  cena(T(17, 'dia'), T(17, 'fechou'), { fov: 36 }, (c) => { const Q = quartoChao(c, { abajur: 1.2 }); Q.g.place(-3.75, .2, 0, Math.PI / 2 - .3);
    return (t, k, cm) => { Q.g.pose(soma(meditando, { bob: Math.sin(t * 1.4) * .005 })); rosto(Q.g, null, t, 'preocupado', { look: [0, -.1] });
      cam(cm, [[0, [-2.0, 1.2, 1.4]], [1, [-2.3, 1.0, 1.1]]], [-3.9, .5, .0], easeIO(k)); return { ...NOITE, ...TENSO }; }; }),
  // I3 — "ele fechou os olhos e falou, me mostra o dia cinco": olhos fecham; abrem 100% dourados; a onda vai PRA DENTRO dele.
  cena(T(17, 'fechou'), T(17, 'viu'), { fov: 28 }, (c) => { const Q = quartoChao(c, { abajur: 1.0 }); Q.g.place(-3.75, .2, 0, Math.PI / 2 - .3); const h0 = cabeca(Q.g, .05); const O = ondaOuro(c, h0, { r: 6, dur: 1.0, dentro: true, y0: -h0[1] }); const t0 = T(17, 'cinco') - .15;
    return (t, k, cm) => { Q.g.pose(meditando); const a = smooth(clamp((t - t0) / .35)); Q.g.ouro(a, a * .6); rosto(Q.g, 'g', t, 'neutro', { blink: t < t0 ? 1 : 0, look: [0, 0] }); O(t - t0 + .9, cm);
      const h = cabeca(Q.g, .05); cam(cm, [[0, [h[0] + 1.1, h[1] + .1, h[2] + .35]], [1, [h[0] + .75, h[1] + .05, h[2] + .25]]], h, easeIO(k)); return t > t0 ? { ...OURO, bloom: 1, flash: tremor(t, t0 + .1, .25) } : { ...NOITE, vig: .8 }; }; }),
  // I4 — "e ele viu, como se fosse um filme passando na frente dele, a cozinha da casa dele, à noite": filme velho esverdeado.
  cena(T(17, 'viu'), T(17, 'relógio'), { fov: 40 }, (c) => { const K = cozinhaNoite(c);
    return (t, k, cm) => { cam(cm, [[0, [2.4, 1.65, 1.45]], [1, [1.4, 1.5, 1.3]]], [0, .9, -.6], easeIO(k)); return filme(); }; }),
  // I5 — "o relógio do micro-ondas marcando vinte e três e cinquenta e oito": zoom extremo no 23:58.
  cena(T(17, 'relógio'), T(17, 'mãe'), { fov: 22 }, (c) => { const K = cozinhaNoite(c); const p = K.C.mo.position;
    return (t, k, cm) => { cam(cm, [[0, [p.x + .5, p.y + .35, p.z + 1.4]], [1, [p.x + .22, p.y + .26, p.z + .42]]], [p.x + .19, p.y + .24, p.z + .19], easeIO(k)); return filme({ bloom: .3, bloomT: .85, exposure: .8 }); }; }),
  // I6 — "a mãe dele chegando cansada do plantão": a porta abre, ela na contraluz, ombros caídos.
  cena(T(17, 'mãe'), T(17, 'colocando'), { fov: 36 }, (c) => { const K = cozinhaNoite(c); const m = ator(c, MAE, 3.95, -1.2, 0); naMao(K.b, m, 'R', [0, -.12, 0]);
    return (t, k, cm) => { K.C.abrePorta(smooth(clamp(k * 3))); const w = clamp((k - .3) / .7); m.place(lerp(3.95, 3.4, w), lerp(-1.2, -.4, w), 0, lerp(0, -.6, w)); m.pose(soma(w > 0 ? andar(t, { f: .9 }) : vivo(t, 2, .2), { headX: 18, lean: 6 })); naMao(K.b, m, 'R', [0, -.12, 0]); rosto(m, null, t, 'sono', { look: [0, -.4] });
      cam(cm, [[0, [1.0, 1.4, 1.4]], [1, [1.2, 1.35, 1.2]]], [3.7, 1.1, -.9], easeIO(k)); return filme(); }; }),
  // I7 — "colocando a bolsa na mesa": a bolsa caindo na mesa em câmera lenta.
  cena(T(17, 'colocando'), T(17, 'levando'), { fov: 30 }, (c) => { const V = visao(c); const t0 = T(17, 'colocando');
    return (t, k, cm) => { const tl = t0 + (t - t0) * .35, a = smooth(clamp((tl - t0) / .5)); V.m.pose(soma(vivo(t, 2, .15), { shR: [lerp(40, 60, a), 10], elR: lerp(60, 20, a), headX: 20 })); rosto(V.m, null, t, 'sono', { look: [0, -.5] });
      const q = clamp((tl - t0 - .3) / .5); if (q <= 0) naMao(V.b, V.m, 'R', [0, -.12, 0]); else { V.b.position.set(.02, lerp(1.0, .785, easeOut(q * q)), .45); V.b.rotation.set(0, .3, (1 - q) * .3); }
      cam(cm, [[0, [-1.1, 1.35, 1.6]], [1, [-.9, 1.2, 1.4]]], [.1, .85, .45], easeIO(k)); return filme(); }; }),
  // I8 — "levando a mão no peito": close na mão apertando o uniforme.
  cena(T(17, 'levando'), T(17, 'caindo'), { fov: 26 }, (c) => { const V = visao(c); V.b.position.set(.02, .785, .45); const t0 = T(17, 'levando');
    return (t, k, cm) => { const a = smooth(clamp((t - t0) / .7)); V.m.pose(soma(vivo(t, 2, .1), { shL: [lerp(10, 60, a), lerp(10, -40, a)], elL: lerp(10, 110, a), headX: 10 + 10 * a, lean: 6 * a })); rosto(V.m, null, t, a > .5 ? 'medo' : 'sono', { look: [0, -.3] });
      cam(cm, [[0, [-.05, 1.0, 1.45]], [1, [.05, .95, 1.3]]], [.5, .6, .45], easeIO(k)); return filme({ vig: .9 }); }; }),
  // I9 — "e caindo no chão": ela cai pra fora do quadro; a câmera fica parada no relógio; corta pro preto.
  cena(T(17, 'caindo'), T.fim(17) + .3, { fov: 32 }, (c) => { const V = visao(c); V.b.position.set(.02, .785, .45); const t0 = T(17, 'caindo'), t1 = T.fim(17);
    return (t, k, cm) => { cai(V.m, (t - t0 - .1) / .6); V.m.pose({ shL: [60, -40], elL: 110, headX: 10 }); rosto(V.m, null, t, 'medo', { blink: 1 }); const p = V.C.mo.position;
      cam(cm, [[0, [p.x + .2, 1.25, 1.0]], [1, [p.x + .2, 1.2, .9]]], [p.x + .1, 1.0, p.z], k); return filme({ exposure: t > t1 - .1 ? 0 : 1, vig: .9 }); }; }),
  // I10 — GUILHERME: "Não": abre os olhos de uma vez, normais, e cai pra trás no chão do quarto, ofegante.
  cena(T.fim(17) + .3, T(19, 0), { fov: 32 }, (c) => { const Q = quartoChao(c, { abajur: 1.0 }); const t0 = T(18, 0);
    return (t, k, cm) => { const a = easeOut(clamp((t - t0) / .4)); Q.g.place(-3.75 - a * .15, .2, 0, Math.PI / 2 - .3); Q.g.pose(soma(meditando, { lean: -22 * a, bob: -.05 * a, shL: [10 + 40 * a, 40 * a], shR: [10 + 40 * a, 40 * a], elL: 30, elR: 30, headX: -10 * a + Math.sin(t * 9) * 3 * a }));
      rosto(Q.g, 'g', t, 'medo', { look: [0, 0], mouth: t < T.e(18, 0) + .1 ? { open: .9 } : { open: .3 + .2 * Math.sin(t * 9) } }); const h = cabeca(Q.g, 0);
      cam(cm, [[0, [h[0] + 1.0, h[1] + .2, h[2] + .45]], [1, [h[0] + 1.15, h[1] + .25, h[2] + .55]]], h, k); const s = sacud(t, t0, .05); cm.position.x += s[0]; cm.position.y += s[1]; return { ...NOITE, vig: .7, flash: tremor(t, t0, .3) }; }; }),

  // J1 — "Ele correu pro quarto": entra correndo pelo corredor da cozinha.
  cena(T(19, 0), T(19, 'rasgou'), { fov: 40 }, (c) => { const C = casa(c, { hora: 'manha' }); const g = ator(c, GUI, 0, 0, 0);
    return (t, k, cm) => { g.place(lerp(-.2, -2.6, k), lerp(.95, .7, k), 0, -Math.PI / 2); g.pose(andar(t, { f: 2.6, corre: true })); rosto(g, null, t, 'medo'); cam(cm, [[0, [.6, 1.45, 1.35]], [1, [-.9, 1.35, 1.25]]], cabeca(g, -.1), k); return { ...TENSO }; }; }),
  // J2 — "rasgou a mochila atrás do primeiro bilhete": zíper arrebentando, cadernos voando.
  cena(T(19, 'rasgou'), T(19, 'leu'), { fov: 32 }, (c) => { const C = casa(c, { hora: 'manha' }); const g = ator(c, GUI, -2.6, .2, Math.PI); const mo = mochila('#2E3A5A'); c.add(mo); mo.position.set(-2.6, .55, -.3);
    const cad = [0, 1, 2, 3].map((i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.21, .015, .28), new THREE.MeshToonMaterial({ color: ['#E2443A', '#3E7CC8', '#F2C230', '#5AA84E'][i] })); c.add(m); return m; }); const t0 = T(19, 'rasgou') + .15;
    return (t, k, cm) => { g.pose(soma(G.ajoelhado, { lean: 30, shL: [70, 20], elL: 40, shR: [70, -10], elR: 40 }, vivo(t, 2, .4))); rosto(g, null, t, 'bravo', { look: [0, -.5] });
      cad.forEach((m, i) => { const u = Math.max(0, t - t0 - i * .06); m.position.set(-2.6 + Math.cos(i * 1.9) * u * 1.4, .6 + u * 2.4 - u * u * 4, -.3 + Math.sin(i * 1.9) * u * .8); m.rotation.set(u * (5 + i), u * 3, u * 2); m.visible = u > 0 && m.position.y > .02; });
      mo.rotation.z = Math.sin(t * 30) * .05 * (t < t0 + .4); cam(cm, [[0, [-1.9, 1.3, 1.0]], [1, [-2.0, 1.2, .8]]], [-2.6, .6, -.3], k); const s = sacud(t, t0, .03); cm.position.x += s[0]; return { flash: tremor(t, t0, .25) }; }; }),
  // J3 — "e leu de novo, e dessa vez percebeu uma coisa que não tinha visto, o papel não tava inteiro": o bilhete na mão, zoom na borda.
  cena(T(19, 'leu'), T(19, 'rasgado'), { fov: 36 }, (c) => { const C = casa(c, { hora: 'manha' }); const g = ator(c, GUI, -2.6, .85, Math.PI / 2); const b = bilhete(TXT1, { rasgo: 'dir' }); c.add(b);
    return (t, k, cm) => { g.pose(soma(G.ajoelhado, { shL: [40, -5], elL: 45, shR: [40, 5], elR: 45, headX: 20 })); rosto(g, null, t, 'desconfiado', { look: [0, -.6] }); const h = cabeca(g, -.25); b.position.set(h[0] + .35, h[1], h[2]); b.rotation.set(0, -Math.PI / 2, 0); b.rotateX(-.5); b.rotateZ(Math.sin(t * 7) * .01);
      cam(cm, [[0, [h[0] + 1.9, h[1] + .5, h[2] + .35]], [1, [h[0] + 1.75, h[1] + .45, h[2] + .3]]], [[0, [h[0] + .15, h[1] + .2, h[2]]], [1, [h[0] + .25, h[1] + .1, h[2]]]], easeIO(k)); return { focus: .6, range: .3 }; }; }),
  // J4 — "tava rasgado no meio, a frase continuava em algum lugar": LUPA VERMELHA na borda + contorno pontilhado vazio com "?".
  tela2D(T(19, 'rasgado'), T(19, 'naquela'), (x, w, h, t, k) => rasgado(x, w, h, t, k, { metade: 1, lupa: clamp((t - T(19, 'rasgado')) / .4) * (t < T(19, 'frase') - .1 ? 1 : 0), fantasma: clamp((t - T(19, 'frase') + .1) / .4) }), { zoom: .04, fps: 30 }),
  // J5 — "e naquela tarde, dentro do congelador, atrás do pote de sorvete, ele achou o terceiro bilhete": freezer abre, névoa, a mão empurra o pote.
  cena(T(19, 'naquela'), T(19, 'esse'), { fov: 34, bg: '#DCE8F0' }, (c) => { const fz = new THREE.Group(); c.add(fz); const wall = (w, h, x0, y0, z0, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ color: '#E8F0F6' })); m.position.set(x0, y0, z0); m.rotation.y = ry; fz.add(m); };
    wall(1.2, .7, 0, .35, -.45, 0); wall(.9, .7, -.6, .35, 0, Math.PI / 2); wall(.9, .7, .6, .35, 0, -Math.PI / 2); { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .9), new THREE.MeshToonMaterial({ color: '#D8E6F0' })); f.rotation.x = -Math.PI / 2; fz.add(f); }
    const L = new THREE.PointLight('#E8F4FF', 1.2, 3, 1.4); L.position.set(0, .6, .2); c.add(L); c.add(new THREE.AmbientLight('#C8D8E8', .8));
    const pt = poteSorvete(); pt.scale.setScalar(1.6); c.add(pt); const b = bilhete(TXT3, { dobrado: true, gelo: true }); b.position.set(.05, .02, -.3); b.rotation.set(0, .3, 0); c.add(b);
    const gelo = []; for (let i = 0; i < 26; i++) { const s = sprite('#FFFFFF', .25 + (i % 4) * .1, 0); c.add(s); gelo.push(s); } const porta = new THREE.Mesh(new THREE.BoxGeometry(1.3, .8, .05), new THREE.MeshToonMaterial({ color: '#F4F1EA' })); c.add(porta);
    const mao = new THREE.Group(); c.add(mao); mao.add(new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), new THREE.MeshToonMaterial({ color: '#7A4A30' }))); const braco = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, .8, 10), new THREE.MeshToonMaterial({ color: '#26345A' })); braco.rotation.x = Math.PI / 2; braco.position.z = .42; mao.add(braco);
    const t0 = T(19, 'congelador') - .2, t1 = T(19, 'pote'); return (t, k, cm) => { const a = smooth(clamp((t - t0) / .7)); porta.position.set(-.6 - .05, .35, .45); porta.rotation.y = 0; porta.position.x = -.6 + Math.cos(a * 1.9) * .65 - .65; porta.position.z = .45 + Math.sin(a * 1.9) * .65; porta.rotation.y = -a * 1.9; porta.visible = a < .95;
      const e = smooth(clamp((t - t1) / .7)); pt.position.set(lerp(.0, -.35, e), .0, lerp(-.15, .0, e)); mao.position.set(lerp(.3, -.05, smooth(clamp((t - t1 + .4) / .5))), .12, lerp(.6, .1, smooth(clamp((t - t1 + .4) / .5))));
      gelo.forEach((s, i) => { const u = ((t * .3 + i / 26) % 1); s.position.set(-.5 + (i % 7) * .17, .2 + u * .5, .2 + u * 1.2); s.material.opacity = a * Math.sin(u * Math.PI) * .18; });
      cam(cm, [[0, [0, .55, 1.5]], [1, [.05, .4, .95]]], [0, .15, -.2], easeIO(k)); return { tint: '#E0F0FF', exposure: .62, bloom: .12, bloomT: .97 }; }; }),
  // J6 — "e esse explicava tudo": desdobra com os dedos tremendo de frio.
  cena(T(19, 'esse'), T(19, 'você'), { fov: 26 }, (c) => { const C = casa(c, { hora: 'tarde' }); const g = ator(c, GUI, .9, -.6, Math.PI - .3); const b = bilhete(TXT3, { gelo: true, size: 40, lh: 50 }); c.add(b);
    return (t, k, cm) => { g.pose(soma(vivo(t, 3, .2), { shL: [70, 10], elL: 70, shR: [70, -10], elR: 70, headX: 18 })); rosto(g, null, t, 'medo', { look: [0, -.6] }); b.dobra(1 - smooth(clamp(k * 1.6))); const h = cabeca(g, -.25); b.position.set(h[0] - .1, h[1], h[2] + .3); b.rotation.set(-.4, -.3, Math.sin(t * 40) * .015);
      cam(cm, [[0, [h[0] + .05, h[1] + .35, h[2] + .65]], [1, [h[0] + .0, h[1] + .25, h[2] + .55]]], [h[0] - .1, h[1], h[2] + .3], easeIO(k)); return { tint: '#E8F0FF', exposure: .9, bloom: .3, bloomT: .85 }; }; }),
  // J7 — "você já tentou de tudo": BILHETE NA TELA, letra desesperada, riscos e borrões.
  tela2D(T(19, 'você'), T(19, 'curou'), bilhete3, { zoom: .05, fps: 30, fx: { vig: .8, grain: .05 } }),
  // J8–J10 — as tentativas, como FLASH DE MEMÓRIA que rebobina:
  //  "curou o coração dela no dia um" (mão dourada no peito) / "impediu ela de ir trabalhar" (tranca a porta) / "deu um coração novo" (coração dourado).
  ...[['curou', 'impediu', 'cura'], ['impediu', 'deu', 'tranca'], ['deu', 'meia*', 'coracao']].map(([w0, w1, tipo]) => cena(T(19, w0), T(19, w1), { fov: 34 }, (c) => {
    const C = casa(c, { hora: tipo === 'tranca' ? 'noite' : 'manha' }); const m = ator(c, tipo === 'tranca' ? MAE : MAE_CASA, 3.0, .2, Math.PI / 2); const g = ator(c, GUI, 3.6, .2, -Math.PI / 2); const cor = coracaoOuro(); c.add(cor); cor.visible = tipo === 'coracao';
    const O = ondaOuro(c, [3.3, 1.1, .2], { r: 3, dur: .8 }); const a0 = T(19, w0), a1 = T(19, w1), meio = a0 + (a1 - a0) * .62;
    return (t, k, cm) => { const tt = t < meio ? t : meio - (t - meio) * 2.2; const p = clamp((tt - a0) / (meio - a0));
      if (tipo === 'tranca') { m.place(3.95, -1.2, 0, 0); g.place(3.95, -.55, 0, Math.PI); m.pose(soma(vivo(tt, 2, .3), { shL: [60, 20], elL: 80 })); rosto(m, null, tt, 'surpreso'); g.pose(soma(vivo(tt, 1, .3), { shR: [lerp(20, 80, p), 0], elR: 30 })); rosto(g, null, tt, 'bravo'); C.abrePorta(1 - smooth(p * 1.5)); }
      else { m.pose(soma(vivo(tt, 2, .2), { headX: 5 })); rosto(m, null, tt, 'feliz', { look: [.5, 0] }); g.pose(soma(vivo(tt, 1, .2), { shR: [lerp(10, 85, smooth(p * 2)), 0], elR: 10 })); g.ouro(p, p); rosto(g, null, tt, 'preocupado');
        if (tipo === 'coracao') { const h = cabeca(m, -.45); cor.position.set(h[0] + .12, h[1], h[2]); cor.rotation.y = Math.PI / 2 + tt * 2; cor.scale.setScalar(1 + .25 * pulso(tt, 90) * p); cor.visible = p > .1; } O(tt - a0 - .4, cm); }
      if (tipo !== 'tranca') cam(cm, [[0, [3.3, 1.45, 1.5]], [1, [3.3, 1.4, 1.35]]], [3.3, .95, .2], k); else cam(cm, [[0, [2.2, 1.3, -.6]], [1, [2.35, 1.25, -.75]]], [3.95, .95, -.88], k); const rev = t > meio; return { ...MEMO, old: rev ? 1 : 0, sep: 0, tint: rev ? '#D0E0FF' : '#FFF0D0', grain: rev ? .1 : .03, flash: tremor(t, meio, .15) }; }; })),
  // J11 — "à meia-noite do dia cinco o poder acaba e tudo que você fez com ele desaparece, e ela cai": RELÓGIO VERDE 00:00, tudo vira pó dourado.
  cena(T(19, 'meia*'), T(19, 'aí'), { fov: 34 }, (c) => { const K = cozinhaNoite(c, { hora: '00:00' }); const P = poOuro(c, [-1.5, 2, 0, 2.2, -1.5, 1.5], { n: 260, size: .08 }); const t0 = T(19, 'desaparece') - .2; const p = K.C.mo.position;
    return (t, k, cm) => { K.C.relogio.set(t < T(19, 'meia*') + .35 ? '23:59' : '00:00', true); P(t - t0); if (k < .35) cam(cm, [[0, [p.x + .25, p.y + .26, p.z + .55]], [1, [p.x + .22, p.y + .26, p.z + .45]]], [p.x + .19, p.y + .24, p.z + .19], k / .35);
      else cam(cm, [[0, [1.6, 1.5, 2.4]], [1, [2.0, 1.7, 2.8]]], [0, .9, -.4], (k - .35) / .65); return { ...NOITE, bloom: .45, bloomT: .8, flash: tremor(t, T(19, 'meia*') + .35, .3) }; }; }),
  // J12 — "aí você usa o último segundo pra voltar o tempo cinco dias": ponteiros girando ao contrário, ele sendo puxado pra trás.
  tela2D(T(19, 'aí'), T(19, 'esquece'), relogioVolta, { zoom: .1, fps: 30, roll: .2 }),
  // J13 — "esquece tudo, e recomeça": o despertador do dia 1 tocando de novo.
  cena(T(19, 'esquece'), T(19, 'cada'), { fov: 30 }, (c) => { const Q = quartoDia1(c); const t0 = T(19, 'recomeça');
    return (t, k, cm) => { brucos(Q.g, t, 0); rosto(Q.g, null, t, 'sono', { blink: 1 }); Q.cel.tela('alarme', Math.abs(Math.sin(t * 8))); Q.cel.position.y = .57 + Math.abs(Math.sin(t * 40)) * .004;
      cam(cm, [[0, [-1.88, 1.0, -.88]], [1, [-1.92, .9, -.98]]], [-1.97, .57, -1.27], easeIO(k)); return { exposure: 1.05, flash: tremor(t, t0, .2) }; }; }),
  // J14 — "cada risquinho é uma vez": a câmera passa devagar na parede; cada risquinho pisca.
  cena(T(19, 'cada'), T(19, 'trezentas'), { fov: 30 }, (c) => { const Q = quartoChao(c, { abajur: 1.4 }); Q.g.root.visible = false;
    return (t, k, cm) => { const n = Math.floor(lerp(0, 347, k)); Q.C.RT.draw(347, n); cam(cm, [[0, [-3.9, .35, -1.15]], [1, [-3.9, .3, .1]]], [[0, [-4.6, .25, -1.0]], [1, [-4.6, .25, .05]]], k); return { ...NOITE, vig: .7 }; }; }),
  // J15 — "trezentas e quarenta e sete vezes ... tinha perdido": a tela vira 347 quadradinhos com a mesma cena; a câmera se afasta.
  tela2D(T(19, 'trezentas'), T(19, 'ficou') - .25, (x, w, h, t, k) => mosaico(x, w, h, t, k, { z0: 9, z1: 1, foco: [.37, .4] }), { zoom: 0, fps: 30, fx: { vig: .7, bloom: .3 } }),
  // J16 — "ele ficou sentado no chão da cozinha, com o bilhete na mão": cozinha de dia, vazia; ele encostado no armário.
  cena(T(19, 'ficou') - .25, T(19, 'olhando'), { fov: 34 }, (c) => { const C = casa(c, { hora: 'tarde' }); C.relogio.set('15:20'); const g = ator(c, GUI, -.2, -.9, 0); const b = bilhete(TXT3); c.add(b); C.cads[1].visible = false;
    return (t, k, cm) => { g.pose(sentaChao(t)); rosto(g, null, t, 'triste', { look: [.3, -.3] }); naMao(b, g, 'R', [0, -.06, .06]); b.rotation.set(-1, 0, .2); cam(cm, [[0, [1.4, 1.0, 1.6]], [1, [1.1, .9, 1.3]]], [-.2, .45, -.8], easeIO(k)); return { tint: '#F4F0E8', sat: .8, vig: .5 }; }; }),
  // J17 — "olhando pro lugar exato onde ela ia cair": contorno tracejado no chão, e some.
  cena(T(19, 'olhando'), T(19, 'quatro') - .3, { fov: 40 }, (c) => { const C = casa(c, { hora: 'tarde' }); const g = ator(c, GUI, -.2, -.9, 0); C.cads[1].visible = false;
    const tex = (() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const x = cv.getContext('2d'); x.strokeStyle = '#FFFFFF'; x.lineWidth = 7; x.setLineDash([22, 14]); x.lineJoin = 'round';
      x.beginPath(); x.arc(430, 128, 40, 0, 7); x.moveTo(390, 110); x.lineTo(250, 95); x.lineTo(240, 40); x.moveTo(250, 95); x.lineTo(90, 100); x.lineTo(20, 70); x.moveTo(90, 150); x.lineTo(20, 190); x.moveTo(250, 160); x.lineTo(90, 150); x.moveTo(250, 160); x.lineTo(300, 215); x.moveTo(390, 150); x.lineTo(250, 160); x.stroke(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const ct = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .75), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); ct.rotation.x = -Math.PI / 2; ct.position.set(QX, .012, QZ); c.add(ct);
    return (t, k, cm) => { g.pose(sentaChao(t)); rosto(g, null, t, 'triste', { look: [.5, -.4] }); ct.material.opacity = Math.sin(clamp(k * 1.2) * Math.PI) * .9; cam(cm, [[0, [1.3, 1.75, 1.2]], [1, [1.4, 1.9, 1.3]]], [.15, .25, -.3], k); return { tint: '#F4F0E8', sat: .7, vig: .55 }; }; }),
  // J18 — "dia quatro, ele fez o que qualquer um faria, tentou provar que o bilhete tava errado": ele levanta decidido.
  cena(T(19, 'quatro') - .3, T(19, 'falou'), { fov: 36 }, (c) => { const C = casa(c, { hora: 'manha' }); const g = ator(c, GUI, -.2, -.9, 0); C.cads[1].visible = false; const t0 = T(19, 'provar') - .3;
    return (t, k, cm) => { const a = smooth(clamp((t - t0) / .6)); g.pose(a < 1 ? soma(sentaChao(t), { bob: .48 * a, knL: -30 * a, knR: -30 * a, hipL: [-80 * a, -18 * a], hipR: [-80 * a, -18 * a], lean: 10 * a }) : soma(vivo(t, 1, .3), G.punhoFecha)); rosto(g, null, t, a > .5 ? 'bravo' : 'triste', { look: [0, 0] });
      const h = cabeca(g, 0); cam(cm, [[0, [.9, 1.0, .75]], [1, [.6, 1.15, .5]]], [h[0], h[1] - .1, h[2]], easeIO(k)); return { ...TENSO, sat: 1 }; }; }),
  // J19 — "ele falou que o coração da mãe nunca ia falhar": EFEITO PODER no peito da mãe dormindo no sofá.
  cena(T(19, 'falou'), T(19, 'encheu'), { fov: 32 }, (c) => { const C = casa(c, { hora: 'noite' }); C.luzes.LS.intensity = .8; const m = ator(c, MAE_CASA, 0, 0, 0); deitado(m, 2.95, .42, -1.05, -Math.PI / 2); const g = ator(c, GUI, 3.95, -.4, Math.PI + .5); const t0 = T(19, 'coração', 3);
    const O = ondaOuro(c, [3.35, .8, -1.1], { r: 4, dur: .9 }); const cor = coracaoOuro(); c.add(cor);
    return (t, k, cm) => { g.pose(soma(vivo(t, 1, .2), { shR: [85, 0], elR: 5, lean: 15 })); const a = smooth(clamp((t - t0 + .3) / .3)); g.ouro(a, a); rosto(g, 'n', t, 'bravo', { look: [0, -.5] }); rosto(m, null, t, 'sono', { blink: 1 }); O(t - t0, cm);
      cor.position.set(3.3, .9, -1.05); cor.rotation.set(-Math.PI / 2, 0, 0); cor.scale.setScalar(1.4 + .4 * pulso(t, 80)); cor.visible = t > t0; cam(cm, [[0, [2.15, 1.55, .35]], [1, [2.3, 1.45, .2]]], [3.4, .65, -1.0], easeIO(k)); return t > t0 ? { ...OURO, flash: tremor(t, t0, .25) } : NOITE; }; }),
  // J20 — "ele encheu a casa de remédio": o armário da cozinha explode de caixas de remédio.
  cena(T(19, 'encheu'), T(19, 'comprou'), { fov: 34 }, (c) => { const C = casa(c, { hora: 'manha' }); const R = []; for (let i = 0; i < 70; i++) { const r = remedio(i); c.add(r); R.push(r); } const t0 = T(19, 'remédio') - .3;
    return (t, k, cm) => { R.forEach((r, i) => { const u = Math.max(0, t - t0 - (i % 10) * .02); const ang = i * 2.4, v = 1.2 + (i % 5) * .35; r.position.set(-1.15 + Math.cos(ang) * u * v * .6, Math.max(.04 + (i % 6) * .02, 1.6 + u * v * 1.4 - u * u * 4.5), -1.4 + Math.abs(Math.sin(ang)) * u * v); r.rotation.set(u * 6 + i, u * 4, u * 3); r.visible = u > 0; });
      cam(cm, [[0, [.6, 1.3, 1.6]], [1, [.4, 1.2, 1.3]]], [-1.0, 1.0, -1.0], k); const s = sacud(t, t0, .03); cm.position.x += s[0]; return { sat: 1.15, flash: tremor(t, t0, .2) }; }; }),
  // J21 — "ele comprou um desfibrilador e deixou na sala": desfibrilador amarelo na parede, travesseiro de treino de fundo.
  cena(T(19, 'comprou'), T(19, 'hospital') - .4, { fov: 30 }, (c) => { const C = casa(c, { hora: 'manha', desfib: true }); const t0 = T(19, 'desfibrilador');
    return (t, k, cm) => { const a = easeOut(clamp((t - t0) / .35)); C.desfib.position.set(4.58, 1.35 + (1 - a) * .4, 1.05); C.desfib.visible = t > t0 - .1; cam(cm, [[0, [3.0, 1.35, 1.3]], [1, [3.3, 1.35, 1.15]]], [4.55, 1.3, 1.05], easeIO(k)); return { sat: 1.1, flash: tremor(t, t0 + .3, .2) }; }; }),
  // J22 — "ele fez o hospital inteiro examinar ela": a mãe numa máquina de exame, médicos em volta.
  cena(T(19, 'hospital') - .4, T(19, 'todos'), { fov: 36 }, (c) => { const H = hospital(c); const m = ator(c, MAE_CASA, 0, 0, 0); deitado(m, .2, .75, -5.4, 0);
    const anel = new THREE.Mesh(new THREE.TorusGeometry(.6, .18, 12, 32), new THREE.MeshToonMaterial({ color: '#F4F6F8' })); anel.position.set(.2, .95, -5.0); c.add(anel); const luzA = new THREE.Mesh(new THREE.TorusGeometry(.6, .03, 8, 32), new THREE.MeshBasicMaterial({ color: '#3EC8FF' })); luzA.position.copy(anel.position); c.add(luzA);
    const mesaT = new THREE.Group(); const tampo = new THREE.Mesh(new THREE.BoxGeometry(.56, .08, 2.5), new THREE.MeshToonMaterial({ color: '#DDE3EA' })); tampo.position.set(.2, .78, -5.15); tampo.castShadow = true;
    const pe = new THREE.Mesh(new THREE.BoxGeometry(.42, .74, .38), new THREE.MeshToonMaterial({ color: '#B8C2CC' })); pe.position.set(.2, .37, -4.12); pe.castShadow = true; mesaT.add(tampo, pe); c.add(mesaT); // mesa do aparelho: ela deita em cima; o pé fica fora do anel
    const PM = [[1.3, -5.0], [-.55, -3.95], [-.9, -5.05], [1.25, -6.15]]; // em volta da maca, nunca na cabeceira (onde está a cabeça dela)
    const meds = PM.map(([x, z], i) => ator(c, i % 2 ? MEDICO(i) : ENFERMEIRA(i), x, z, Math.atan2(.2 - x, -5.4 - z)));
    return (t, k, cm) => { anel.position.z = luzA.position.z = -5.4 + Math.sin(t * 2) * .5; luzA.material.color.setHSL(.55, 1, .5 + .2 * Math.sin(t * 9)); rosto(m, null, t, 'desconfiado', { look: [0, .5] }); meds.forEach((d, i) => { d.pose(soma(G.celular, vivo(t, i, .3))); rosto(d, null, t, 'neutro', { look: [0, -.4] }); });
      cam(cm, [[0, [2.0, 2.0, -2.8]], [1, [1.7, 1.8, -3.2]]], [.2, .8, -5.2], easeIO(k)); return { tint: '#F0F8FF', exposure: 1.05 }; }; }),
  // J23 — "e todos os exames voltaram perfeitos": papéis com carimbo verde NORMAL caindo um em cima do outro.
  cena(T(19, 'todos'), T(20, 0), { fov: 30, bg: '#2A3240' }, (c) => { c.add(new THREE.AmbientLight('#FFFFFF', 1.2)); const L = new THREE.DirectionalLight('#FFF', 1.5); L.position.set(1, 3, 2); c.add(L); const mesa = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshToonMaterial({ color: '#7A5233' })); c.add(mesa);
    const E = [0, 1, 2, 3, 4].map((i) => { const e = exame(i); c.add(e); return e; }); const a0 = T(19, 'todos');
    return (t, k, cm) => { E.forEach((e, i) => { const q = easeOut(clamp((t - a0 - i * .28) / .3)); e.position.set(Math.cos(i * 2.3) * .2, Math.sin(i * 2.3) * .14, .02 + i * .003 + (1 - q) * 1.2); e.rotation.set(0, 0, (i - 2) * .15 + (1 - q) * .8); e.visible = q > 0; });
      cam(cm, [[0, [0, -.2, 2.0]], [1, [0, -.1, 1.6]]], [0, 0, 0], easeIO(k)); return { sat: 1.1 }; }; }),

  // L1 — MÃE: "Filho, por que você tá tão estranho essa semana?": na sala, de camiseta, olhando o desfibrilador e depois o filho.
  cena(T(20, 0), T(21, 0), { fov: 34 }, (c) => { const C = casa(c, { hora: 'tarde', desfib: true }); const m = ator(c, MAE_CASA, 3.8, .7, Math.PI / 2 - .3); const g = ator(c, GUI, 2.6, .5, Math.PI / 2); const t0 = T(20, 'por');
    return (t, k, cm) => { const olhaG = t > t0; m.place(3.8, .7, 0, olhaG ? -Math.PI / 2 - .2 : .3); fala(m, 'm', t, olhaG ? 'rindo' : 'desconfiado', { shL: [10, 10], elL: 20, headX: olhaG ? 0 : -8 }, .3, { look: olhaG ? [0, 0] : [.6, .2] });
      g.pose(soma(G.maosBolso, vivo(t, 1, .3))); rosto(g, null, t, 'preocupado'); cam(cm, [[0, [2.3, 1.45, 2.5]], [1, [2.6, 1.4, 2.2]]], [[0, [4.2, 1.2, .9]], [1, [3.6, 1.2, .7]]], easeIO(k)); return { ...QUENTE }; }; }),
  // L2 — GUILHERME: "Só quero que você fique bem, mãe": queixo tremendo, e abraça ela forte por trás. Ela ri sem entender.
  cena(T(21, 0), T(22, 0), { fov: 30 }, (c) => { const C = casa(c, { hora: 'tarde', desfib: true }); const m = ator(c, MAE_CASA, 3.4, .6, -Math.PI / 2 - .2); const g = ator(c, GUI, 2.7, .55, Math.PI / 2); const t0 = T.e(21, 'bem');
    return (t, k, cm) => { const a = smooth(clamp((t - t0) / .5)); g.place(lerp(2.7, 3.15, a), lerp(.55, .62, a), 0, Math.PI / 2 - .1); g.pose(a > 0 ? soma(G.abraco, { lean: 8 }) : soma(vivo(t, 1, .2), { headX: 10 + Math.sin(t * 20) * 1.5 }));
      rosto(g, 'g', t, 'choro', { look: [.3, 0], lagrima: true }); m.pose(soma(vivo(t, 2, .2), { shL: [40 * a, 30], elL: 90 * a })); rosto(m, null, t, a > .3 ? 'rindo' : 'surpreso', { look: [-.4, 0] });
      if (a < .3) camK(cm, g, k / .6, { d: [1.4, 1.3], a: [-10, -5], y: [0, 0] }); else camK(cm, m, k, { d: [1.9, 1.8], a: [-35, -30], y: [0, 0] }); return { ...QUENTE }; }; }),

  // M1 — "Mas ele sabia, porque os exames perfeitos eram coisa dele": os papéis com brilho dourado nas bordas, virando pó.
  cena(T(22, 0), T(22, 'tudo'), { fov: 30, bg: '#14161C' }, (c) => { c.add(new THREE.AmbientLight('#FFFFFF', .7)); const L = new THREE.DirectionalLight('#FFF', .9); L.position.set(1, 3, 2); c.add(L); const E = [0, 1, 2].map((i) => { const e = exame(i); e.position.set((i - 1) * .32, 0, i * .003); e.rotation.z = (i - 1) * .12; c.add(e); return e; });
    const P = poOuro(c, [-.5, .5, -.25, .25, 0, .05], { n: 220, size: .04 }); const t0 = T(22, 'coisa');
    return (t, k, cm) => { P(t - t0); E.forEach((e) => { e.scale.setScalar(t > t0 + .6 ? Math.max(0, 1 - (t - t0 - .6) * 1.5) : 1); }); cam(cm, [[0, [0, -.1, 1.5]], [1, [0, -.05, 1.25]]], [0, 0, 0], easeIO(k)); return { bloom: .3, bloomT: .85, exposure: .9, tint: '#FFF0D0' }; }; }),
  // M2 — "e tudo que era coisa dele ia sumir à meia-noite do dia cinco": ele na cozinha à noite, o RELÓGIO VERDE ao fundo.
  cena(T(22, 'tudo'), T(22, 'naquela'), { fov: 34 }, (c) => { const K = cozinhaNoite(c, { hora: '21:40' }); const g = ator(c, GUI, .5, .3, Math.PI);
    return (t, k, cm) => { g.pose(soma(G.bracoCruzado, vivo(t, 1, .2))); rosto(g, null, t, 'preocupado', { look: [0, .1] }); g.ouro(.25 * (1 - k), .4 * (1 - k)); cam(cm, [[0, [.2, 1.45, 2.4]], [1, [.25, 1.4, 1.9]]], [.4, 1.2, -.6], easeIO(k)); return { ...NOITE, focus: 1.4, range: .5 }; }; }),
  // M3 — "naquela noite, o Tiago foi na casa dele": a porta do quarto abre, Tiago com um pacote de biscoito.
  cena(T(22, 'naquela'), T(22, 'encontrou'), { fov: 34 }, (c) => { const Q = quartoChao(c, { abajur: 1.6 }); const ti = ator(c, TIAGO, -1.75, .95, -Math.PI / 2); const pk = pacote('#E2443A'); c.add(pk);
    return (t, k, cm) => { ti.place(lerp(-1.2, -1.85, smooth(k)), .95, 0, -Math.PI / 2); ti.pose(k < .9 ? andar(t, { f: 1 }) : vivo(t, 3, .3)); naMao(pk, ti, 'R', [0, -.1, .05]); rosto(ti, null, t, 'feliz'); Q.g.place(-3.9, -.5, 0, -Math.PI / 2); Q.g.pose(sentaChao(t));
      cam(cm, [[0, [-3.35, 1.4, -.55]], [1, [-3.3, 1.35, -.65]]], cabeca(ti, -.2), k); return { ...NOITE }; }; }),
  // M4 — "e encontrou o amigo sentado no chão do quarto, olhando pra parede cheia de risquinhos": de costas, guarda-roupa arrastado.
  cena(T(22, 'encontrou'), T(23, 0), { fov: 38 }, (c) => { const Q = quartoChao(c, { abajur: 1.6 }); const ti = ator(c, TIAGO, -1.85, .95, -Math.PI / 2); const pk = pacote(); c.add(pk);
    return (t, k, cm) => { Q.g.place(-3.9, -.5, 0, -Math.PI / 2); Q.g.pose(sentaChao(t)); rosto(Q.g, null, t, 'tedio', { look: [0, 0] }); ti.pose(vivo(t, 3, .3)); naMao(pk, ti, 'R', [0, -.1, .05]); rosto(ti, null, t, 'surpreso');
      cam(cm, [[0, [-1.55, 1.6, .35]], [1, [-1.75, 1.5, .2]]], [-4.2, .5, -.4], easeIO(k)); return { ...NOITE, vig: .65 }; }; }),
  // N1 — TIAGO: "Mano, que parede é essa?": parado na porta, o biscoito parado no meio da mordida.
  cena(T(23, 0), T(24, 0), { fov: 32 }, (c) => { const Q = quartoChao(c, { abajur: 1.6 }); const ti = ator(c, TIAGO, -1.85, .95, -Math.PI / 2 - .2); const pk = pacote(); c.add(pk); const bi = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .008, 16), new THREE.MeshToonMaterial({ color: '#C8904A' })); c.add(bi);
    return (t, k, cm) => { Q.g.place(-3.9, -.5, 0, -Math.PI / 2); Q.g.pose(sentaChao(t)); fala(ti, 't', t, 'preocupado', { shR: [80, -20], elR: 110, shL: [30, 10], elL: 60 }, .3, { look: [-.6, -.3] }); naMao(pk, ti, 'L', [0, -.1, .05]); naMao(bi, ti, 'R', [0, -.03, .05]); bi.rotation.x = Math.PI / 2;
      camK(cm, ti, k, { d: [2.0, 1.8], a: [-30, -20], y: [0, 0] }); return { ...NOITE }; }; }),
  // N2 — GUILHERME: "Tiago, se você pudesse fazer qualquer coisa no mundo, mas tudo sumisse no fim, o que você faria?": sem virar; a sombra dele nos risquinhos.
  cena(T(24, 0), T(25, 0), { fov: 34 }, (c) => { const Q = quartoChao(c, { abajur: .4 }); const L = new THREE.SpotLight('#FFE2AE', 10, 5, .6, .4, 1.2); L.position.set(-2.6, 1.0, -.4); L.target.position.set(-4.6, .4, -.5); L.castShadow = true; c.add(L, L.target);
    return (t, k, cm) => { Q.g.place(-3.9, -.5, 0, -Math.PI / 2); fala(Q.g, 'g', t, 'triste', sentaChao(t), .15, { look: [0, 0] }); cam(cm, [[0, [-2.3, 1.2, .7]], [1, [-2.05, 1.3, .9]]], [-4.3, .55, -.5], easeIO(k)); return { ...NOITE, vig: .75 }; }; }),
  // N3 — TIAGO: "Sei lá, alguma coisa que não precisasse do poder pra ficar": senta do lado, oferece biscoito, olha a parede sem entender.
  cena(T(25, 0), T(26, 0), { fov: 34 }, (c) => { const Q = quartoChao(c, { abajur: 1.4 }); const ti = ator(c, TIAGO, -3.9, .1, -Math.PI / 2); const pk = pacote(); c.add(pk); const t0 = T(25, 0);
    return (t, k, cm) => { Q.g.place(-3.9, -.5, 0, -Math.PI / 2); Q.g.pose(sentaChao(t)); rosto(Q.g, null, t, 'triste', { look: [0, .2] }); ti.pose(soma(sentaChao(t), { shR: [70, -30], elR: 20, shL: [20, 10] }, { lean: Math.sin(t * 2) * 2 })); naMao(pk, ti, 'R', [0, -.1, .05]); fala(ti, 't', t, 'desconfiado', soma(sentaChao(t), { shR: [70, -30], elR: 20 }), .2, { look: [-.5, 0] });
      cam2(cm, Q.g, ti, k, { d: [2.3, 2.1], a: [100, 80], y: [-.1, -.1] }); return { ...NOITE }; }; }),
];
