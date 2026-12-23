// BLOCO B — Praça da Sé (todo mundo com 9), a estrela, a Bandeirantes e o posto, a mancha no mapa, a delegacia e o Ferraz (linhas 10 a 20).
import * as THREE from 'three';
import { cena, ator, rosto, soma, vivo, clamp, lerp, smooth, easeIO, sprite, seq, move, G, andar, sentado, sentar, ofego, treme,
  numero, soNoReflexo, numeroReflexo, SE, ESTRADA, DELEG, semColisao } from './nu_comum.js';
import { salaCena, blend, senta, mundo, alcanca, naMao } from './nu_base.js';
import * as L from './nu_lugares.js';
import * as B from './nu_lugB.js';
import * as E from './nu_elenco.js';
import { kp, cab } from './nu_a.js';
import { T } from './tempo.js';
const PI = Math.PI;
const cam1 = (cm, P, Q) => move(cm, P, P, Q, Q, 1);

// ================================================================= PEÇAS DO GUILHERME
/** Capacete aberto do tamanho da cabeça dos bonecos (casco + viseira levantada). Centro = centro da cabeça. */
export function capaceteGu() { const g = new THREE.Group(); const mc = new THREE.MeshToonMaterial({ color: '#202228', side: THREE.DoubleSide });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 10, 0, PI * 2, 0, PI * .32), mc)); g.add(new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 8, PI * 1.05, PI * .9, PI * .32, PI * .3), mc));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(.43, 20, 8, -PI * .4, PI * .8, PI * .1, PI * .22), new THREE.MeshToonMaterial({ color: '#9ED8FF', transparent: true, opacity: .35 })));
  const tira = new THREE.Mesh(new THREE.TorusGeometry(.3, .012, 6, 20, PI), new THREE.MeshToonMaterial({ color: '#141416' })); tira.rotation.set(0, PI / 2, PI); tira.position.y = -.05; g.add(tira); return g; }
/** Põe o capacete na cabeça (true) ou devolve o grupo pra animar à mão (false). */
export function capNaCabeca(k, cap) { k.headG.add(cap); cap.position.set(0, .3, -.01); cap.rotation.set(0, 0, 0); cap.scale.setScalar(1); }
/** Pose do Guilherme montado na moto (mãos no guidão por IK). pe = pé esquerdo no chão (0..1). */
export function naMoto(g, M, t, pe = 0, extra = {}) {
  const p = soma({ hipL: [70 - 45 * pe, 12 + 10 * pe], hipR: [70, 12], knL: 85 - 62 * pe, knR: 85, lean: 14 - 6 * pe, headX: -10, bob: Math.sin(t * 20) * .003 * (1 - pe) }, extra); g.pose(p);
  const p1 = alcanca(g, 'L', mundo(M.guidao, [-.33, 0, 0]), p); return alcanca(g, 'R', mundo(M.guidao, [.33, 0, 0]), p1); }
/** Estrela 3D amarela (extrusão). */
export function estrela3D(r = .35, cor = '#FFE400') { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 - PI / 2, rr = i % 2 ? r * .45 : r; const x = Math.cos(a) * rr, y = -Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: r * .25, bevelEnabled: true, bevelSize: r * .05, bevelThickness: r * .05, bevelSegments: 2 }); geo.center();
  const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color: cor, emissive: '#FFD000', emissiveIntensity: .9 })); return m; }

// ================================================================= PRAÇA
const MOTO = [9.4, 4.6];          // onde a moto para (de frente pro +x)
const GU_PE = [9.75, 5.35];       // onde ele fica em pé, ao lado da moto
const GU_PORTA = [11.9, 6.15];    // na frente da porta de vidro
/** Gente da praça: camelôs atrás das barracas, pastor, turistas, policiais, quem passa andando. */
function gentePraca(c, P, o = {}) {
  const L0 = []; const add = (def, x, z, ry, jeito) => { const k = ator(c, def, x, z, ry); k.jeito = jeito; L0.push(k); return k; };
  // camelôs (atrás de cada barraca, virados pra frente da barraca)
  P.BAR.forEach(([x, z, ry], i) => { const fx = Math.sin(ry), fz = Math.cos(ry); add(E.GENTE(60 + i), x - fx * .85, z - fz * .85, ry, 'camelo'); });
  // fregueses na frente das barracas
  P.BAR.forEach(([x, z, ry], i) => { const fx = Math.sin(ry), fz = Math.cos(ry); add(E.GENTE(66 + i), x + fx * 1.1 + (i % 2 ? .4 : -.3), z + fz * 1.1, ry + PI, i % 2 ? 'parado' : 'celular'); });
  const pa = add(E.PASTOR, 3.5, 12.5, PI, 'pastor'); pa.bib = B.biblia(); pa.fBib = naMao(c, pa, pa.bib, 'L', [0, -.06, .06], [0, 0, 0]);
  for (const [x, z, ry, i] of [[6.2, .6, -2.6, 70], [7.0, 1.1, -2.9, 71], [1.2, 3.2, 1.2, 72]]) { const k = add(E.GENTE(i, { camisa: ['#F2C230', '#E8F4FA', '#E2443A'][i % 3] }), x, z, ry, 'turista'); k.cam = B.camerafoto(); k.fCam = naMao(c, k, k.cam, 'R', [0, -.05, .07], [0, 0, 0]); }
  for (const [x, z, ry, i] of [[8.2, 9.6, 2.6, 0], [9.3, 9.9, 3.3, 1]]) add(E.POLICIAL(i), x, z, ry, 'policia');
  // ouvintes do pastor
  for (const [x, z, i] of [[2.2, 10.6, 80], [3.6, 10.2, 81], [4.9, 10.8, 82], [1.4, 11.6, 83], [5.6, 11.7, 84]]) add(E.GENTE(i), x, z, Math.atan2(3.5 - x, 12.5 - z), 'parado');
  // gente parada conversando / no celular espalhada (perto e longe: dezenas de noves)
  const R = (n) => (Math.sin(n * 91.7) * 43758.5) % 1; const esp = [];
  for (let i = 0; i < 34; i++) { const ang = i * 2.39, d = 4.2 + (i % 9) * 2.2 + Math.abs(R(i)) * 1.5; const x = 9.75 + Math.cos(ang) * d * 1.3 - 6, z = 5.35 + Math.sin(ang) * d; if (x > 12.6 || (Math.abs(x - 10.8) < 2.4 && Math.abs(z - 5.7) < 1.8) || (z > 3.2 && z < 9.8 && x < 11)) continue; esp.push([x, z, 90 + i]); }
  for (const [x, z, i] of esp) add(E.GENTE(i), x, z, (i * 1.7) % (PI * 2), i % 3 === 0 ? 'celular' : 'parado');
  semColisao(L0, P.g);
  // quem passa andando (caminhos retos em áreas livres)
  const AND = [[-12, -.5, 11, -.5, .9], [11, -7.5, -11, -7.5, 1.0], [-9, 22, -9, 10.2, .85], [7, 16, 7, 13.6, .5], [-20, -12, 6, -12, 1.05], [-1, 14.5, 11, 14.5, .9], [-14, 18, 10, 18, 1.0], [.5, 26, .5, 12, .95]];
  const walk = AND.map(([x0, z0, x1, z1, v], i) => { const k = ator(c, E.GENTE(100 + i), x0, z0, 0); k.anda = { x0, z0, x1, z1, v, L: Math.hypot(x1 - x0, z1 - z0) }; return k; });
  const upd = (t) => { L0.forEach((k, i) => { const s = k.seed + i; const v = vivo(t, s, .9);
      if (k.jeito === 'pastor') { k.pose(soma({ shR: [110 + Math.sin(t * 2.2) * 30, 30 + Math.sin(t * 1.3) * 15], elR: 30, shL: [55, 6], elL: 70, headX: -6 + Math.sin(t * 2.2) * 6 }, v)); rosto(k, 'pastor', t, 'determinado', { mouth: { open: .4 + .4 * Math.abs(Math.sin(t * 7)) } }); k.fBib(); }
      else if (k.jeito === 'turista') { const f = Math.sin(t * .6 + i) > .2; k.pose(soma(f ? { shR: [96, 4], elR: 100, shL: [70, -20], elL: 110, headX: 4 } : { shR: [30, 6], elR: 40 }, v)); k.fCam(); rosto(k, null, t, 'feliz'); }
      else if (k.jeito === 'camelo') { k.pose(soma({ shL: [40 + Math.sin(t * 1.5 + i) * 25, 10], elL: 50, shR: [30, 8], elR: 60, lean: 5 }, v)); rosto(k, null, t, 'feliz', { mouth: { open: .3 + .3 * Math.abs(Math.sin(t * 5 + i)) } }); }
      else if (k.jeito === 'policia') { k.pose(soma(G.maosCintura, v)); rosto(k, null, t, 'neutro'); }
      else if (k.jeito === 'celular') { k.pose(soma(G.celular, v)); rosto(k, null, t, 'neutro', { look: [0, -.5] }); }
      else { k.pose(soma({ shL: [0, 9], shR: [0, 9], elL: 12, elR: 12 }, vivo(t, s, 1))); rosto(k, null, t, 'neutro'); } });
    walk.forEach((k, i) => { const A = k.anda; const d = ((t * A.v * 1.25 + i * 3.7) % (A.L * 2)); const ida = d < A.L; const u = ida ? d / A.L : 2 - d / A.L;
      const x = lerp(A.x0, A.x1, u), z = lerp(A.z0, A.z1, u); const ry = Math.atan2(A.x1 - A.x0, A.z1 - A.z0) + (ida ? 0 : PI); k.place(x, z, 0, ry); k.pose(andar(t, { f: 1.7 * A.v, ph: i * .3 })); rosto(k, null, t, 'neutro'); }); };
  return { L: L0, walk, upd, todos: [...L0, ...walk] };
}
/** Cena na praça. fn(Q) → U. Q = { P, gente, gu, M (moto), cap, c, e }. o.gu = false → sem Guilherme; o.cliente → cria a cliente. */
function praca(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 42, bg: '#8CCAF4', perto: o.perto ?? .5 }, (c) => {
    const P = B.pracaSe(c); const gente = o.gente === false ? null : gentePraca(c, P);
    const M = L.motoEntrega('#2A2A30'); c.add(M.g); M.g.position.set(MOTO[0], 0, MOTO[1]); M.g.rotation.y = PI / 2;
    const gu = o.gu === false ? null : ator(c, o.guDef || E.GU, GU_PE[0], GU_PE[1], PI / 2); if (gu) gu.noChao = true;
    const cap = capaceteGu(); c.add(cap);
    const Q = { P, gente, gu, M, cap, c, e: {} }; const U = fn(Q);
    return (t, k, cm, u) => { if (gente) gente.upd(t); P.pombos.upd(t, Q.tVoo ?? T(10, 'todas')); P.porta.abre(Q.porta ?? 0); const r = U(t, k, cm, u) || {}; return { ...SE, ...r }; }; }); }
/** Capacete pendurado no antebraço esquerdo (alça no cotovelo). esc = escorregando (0..1). */
export function capNoBraco(Q, g, esc = 0) { // capacete seguro pela alça na mão esquerda, do lado de fora do corpo (sem atravessar o tronco)
  const ry = g.root.rotation.y; const e = g.root.scale.x || 1; const lx = Math.cos(ry), lz = -Math.sin(ry); const b = g.root.position;
  const c = new THREE.Vector3(b.x + lx * .72 * e, b.y + (.52 - esc * .16) * e, b.z + lz * .72 * e); Q.cap.position.copy(c); Q.cap.rotation.set(.25, ry + PI / 2, -.15 - esc * .5);
  if (esc < .5) alcanca(g, 'L', [c.x - lx * .05, c.y + .36 * e, c.z - lz * .05], g._ultP || {}); }
/** Pose em pé do Guilherme com o capacete no braço esquerdo (braço dobrado pra segurar a alça). */
export const comCap = (t, extra = {}) => soma({ shL: [10, 34], elL: 12 }, extra, vivo(t, 1, .7));

const BLOCO = [
  // 95.4 — "Nove e vinte": ele chega de moto na praça, freia e apoia o pé no chão (capacete na cabeça)
  [T.ini(10), (a, b) => praca(a, b, (Q) => { const g = Q.gu; capNaCabeca(g, Q.cap); const tf = T(10, 'Praça') + .2; return (t, k, cm) => { const u = clamp((t - a) / (tf - a)); const d = 16 * (u - u * u / 2) * (tf - a) / 1; const x = MOTO[0] - (16 * (tf - a) / 2) + d;
      Q.M.g.position.x = x; Q.M.roda(x * 1); const pe = smooth((t - tf + .25) / .45); Q.M.g.rotation.z = -.05 * pe; g.place(x - .22, MOTO[1], .34, PI / 2); naMoto(g, Q.M, t, pe); rosto(g, null, t, 'neutro', { look: [.2, 0] });
      move(cm, [x - 5.5, .9, MOTO[1] + 4.2], [x - 2.2, 1.1, MOTO[1] + 3.6], [x, .9, MOTO[1]], [x, 1.0, MOTO[1]], k); return { blur: .1 }; }; }, { fov: 40 })],
  // 99.4 — a Praça da Sé inteira (catedral, palmeiras, barracas) e ele descendo da moto
  [T(10, 'Praça') + .35, (a, b) => praca(a, b, (Q) => { const g = Q.gu; capNaCabeca(g, Q.cap); const t0 = T(10, 'desceu'); return (t, k, cm) => { const u = clamp((t - t0) / .85);
      Q.M.g.rotation.z = -.05; const sx = MOTO[0] - .22, sz = MOTO[1]; const x = lerp(sx, GU_PE[0], smooth(u)), z = lerp(sz, GU_PE[1], smooth(u)); const y = lerp(.34, 0, smooth(u)) + Math.sin(PI * u) * .12;
      g.place(x, z, y, PI / 2); if (u <= 0) naMoto(g, Q.M, t, 1); else { const p = blend({ hipL: [25, 22], hipR: [70, 12], knL: 23, knR: 85, lean: 8 }, soma({ shL: [8, 8], shR: [8, 8], elL: 15, elR: 15 }, vivo(t, 1, .5)), u); p.hipR = [lerp(70, 0, smooth(u)) + Math.sin(PI * u) * 40, 12 + Math.sin(PI * u) * 30]; p.knR = lerp(85, 0, smooth(u)) + Math.sin(PI * u) * 30; g.pose(p); }
      rosto(g, null, t, 'neutro');
      move(cm, [-6, 7.5, 30], [-3, 6.5, 26], [0, 6, -30], [4, 4, -10], k); }; })],
  // 101.1 — tira o capacete com as duas mãos e balança a cabeça; o capacete fica pendurado no braço esquerdo
  [T(10, 'tirou') - .1, (a, b) => praca(a, b, (Q) => { const g = Q.gu; const t0 = T(10, 'capacete,') - .55; return (t, k, cm) => { g.place(GU_PE[0], GU_PE[1], 0, PI / 2); Q.M.g.rotation.z = -.05;
      const u = clamp((t - t0) / .7), u2 = clamp((t - t0 - .7) / .35); g.root.updateMatrixWorld(true); const hv = g.headG.localToWorld(new THREE.Vector3(0, .3, -.01)); const hc = [hv.x, hv.y, hv.z]; const lift = smooth(u) * .5;
      if (u2 <= 0) { const pc = [hc[0] + .03 * smooth(u), hc[1] + lift, hc[2]]; Q.cap.position.set(...pc); Q.cap.rotation.set(0, PI / 2, 0); if (Q.cap.parent !== Q.c) Q.c.add(Q.cap);
        const base = soma({ shL: [140, 20], shR: [140, 20], elL: 70, elR: 70, headX: -4 }, vivo(t, 1, .3)); const p1 = alcanca(g, 'L', [pc[0], pc[1] - .12, pc[2] - .36], base); alcanca(g, 'R', [pc[0], pc[1] - .12, pc[2] + .36], p1); }
      else { g.pose(comCap(t, { headY: Math.sin((t - t0) * 22) * 22 * (1 - u2 * .6), headX: -6 })); capNoBraco(Q, g); }
      rosto(g, null, t, 'neutro', { blink: u2 > 0 && u2 < .6 ? 1 : 0 });
      move(cm, [GU_PE[0] + 2.2, 1.55, GU_PE[1] + 1.4], [GU_PE[0] + 1.9, 1.55, GU_PE[1] + 1.25], [GU_PE[0], 1.45, GU_PE[1]], [GU_PE[0], 1.4, GU_PE[1]], k); }; })],
  // 102.1 — "e travou": órbita de 360° em volta dele — camelôs, pastores, turistas, policiais, todos com 9
  [T(10, 'travou') - .1, (a, b) => praca(a, b, (Q) => { const g = Q.gu; return (t, k, cm) => { g.place(GU_PE[0], GU_PE[1], 0, PI / 2 + Math.sin(t * .9) * .4); g.pose(comCap(t, { headY: Math.sin(t * 1.1) * 35, headX: -4 })); capNoBraco(Q, g); Q.M.g.rotation.z = -.05;
      rosto(g, null, t, 'surpreso', { look: [Math.sin(t * 1.1) * .7, .3], mouth: { open: .35, round: .6 } });
      const ang = lerp(PI * 1.5, PI * 1.5 - PI * 2, easeIO(k)); const R = 2.7; cam1(cm, [GU_PE[0] + Math.sin(ang) * R, 1.75, GU_PE[1] + Math.cos(ang) * R], [GU_PE[0], 1.35, GU_PE[1]]); }; }, { fov: 48 })],
  // 106.2 — grua subindo até o plano aéreo: um mar de noves; os pombos levantam voo (sem número)
  [T(10, 'em todas') - .05, (a, b) => praca(a, b, (Q) => { const g = Q.gu; return (t, k, cm) => { g.place(GU_PE[0], GU_PE[1], 0, PI / 2 - .3); g.pose(comCap(t, { headX: -18, headY: -10 })); capNoBraco(Q, g); Q.M.g.rotation.z = -.05; rosto(g, null, t, 'surpreso', { look: [0, .4] });
      const e = easeIO(k); cam1(cm, [lerp(GU_PE[0] - 2, 6, e), lerp(1.4, 34, e), lerp(GU_PE[1] + 3, 30, e)], [lerp(GU_PE[0], 2, e), lerp(1.4, 0, e), lerp(GU_PE[1], -2, e)]); }; }, { fov: 46 })],
  // 109.7 — "Não sou eu, é todo mundo": choque; o capacete escorrega no braço e ele segura antes de cair
  [T.ini(11) - .05, (a, b) => praca(a, b, (Q) => { const g = Q.gu; return (t, k, cm) => { g.place(GU_PE[0], GU_PE[1], 0, PI / 2 - .2); const esc = smooth((t - T(11, 'é') + .3) / .4) * (1 - smooth((t - T(11, 'é') - .25) / .3));
      const pega = smooth((t - T(11, 'é') - .05) / .3); const base = comCap(t, { lean: -4, headX: 2 }); capNoBraco(Q, g, esc); if (pega > 0) alcanca(g, 'R', Q.cap.position.clone().add(new THREE.Vector3(0, .2, .1)), base); else g.pose(base);
      rosto(g, 'gu', t, 'medo', { mouth: { open: .6, round: .5 } });
      move(cm, [GU_PE[0] + 1.9, 1.4, GU_PE[1] - .6], [GU_PE[0] + 1.6, 1.38, GU_PE[1] - .5], [GU_PE[0], 1.3, GU_PE[1]], [GU_PE[0], 1.28, GU_PE[1]], k); }; }, { fov: 38 })],

  // 112.2 — a porta de vidro abre (ela empurra), a cliente sai olhando o celular (número 9), pega o saquinho
  [T.ini(12) - .1, (a, b) => portaCena(a, b, 'sai')],
  // 115.5 — close no celular: ela toca em UMA estrela
  [T(12, 'deu') - .1, (a, b) => portaCena(a, b, 'tela')],
  // 117.1 — ela volta, empurra a porta e entra; a porta fecha devagar
  [T(12, 'voltou') - .1, (a, b) => portaCena(a, b, 'volta')],
  // 118.3 — "Uma estrela, moça?": grita pra porta fechada; no vidro, o reflexo dele com o 9
  [T.ini(13) - .1, (a, b) => portaCena(a, b, 'grita')],
  // 122.7 — "E você aí": vira pra câmera e aponta o dedo pra lente
  [T(13, 'e você') - .1, (a, b) => portaCena(a, b, 'aponta')],
  // 126.3 — "virou a moça do café": estrela solitária girando do lado dele
  [T(13, 'Pronto,') - .1, (a, b) => portaCena(a, b, 'estrela')],
  // 129.5 — "deixa o like aí": piscadinha (o botão de like é da camada de tela)
  [T(13, 'deixa') - .1, (a, b) => portaCena(a, b, 'pisca')],
];

/** Cenas na porta de vidro do prédio da cliente. modo: sai | tela | volta | grita | aponta | estrela | pisca */
function portaCena(a, b, modo) { return praca(a, b, (Q) => { const g = Q.gu, c = Q.c; const cli = ator(c, E.CLIENTE, 13.4, 5.9, -PI / 2); cli.noChao = true;
  const cel = E.celular(); const fCel = naMao(c, cli, cel, 'R', [0, -.05, .06], [-1.1, 0, 0]); const saco = B.saquinho(); const fSacoG = naMao(c, g, saco, 'R', [0, -.16, .03]), fSacoC = naMao(c, cli, saco, 'L', [0, -.16, .03]);
  const tEst = T(12, 'estrela'); const tela = (t) => cel.tela((x, W, H) => { x.fillStyle = '#F4F6FA'; x.fillRect(0, 0, W, H); x.fillStyle = '#2A2E38'; x.font = '700 26px Inter'; x.textAlign = 'center'; x.fillText('Avalie a entrega', W / 2, 90);
    x.beginPath(); x.arc(W / 2, 175, 44, 0, 7); x.fillStyle = '#C8D0DC'; x.fill(); for (let i = 0; i < 5; i++) { const cx = 38 + i * 45, cy = 290; x.beginPath(); for (let j = 0; j < 10; j++) { const aa = j / 10 * PI * 2 - PI / 2, rr = j % 2 ? 9 : 20; x.lineTo(cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr); } x.closePath();
      if (i === 0 && t > tEst) { x.fillStyle = '#FFC21A'; x.fill(); } x.strokeStyle = '#9AA2B0'; x.lineWidth = 3; x.stroke(); } x.fillStyle = '#3A7AE8'; x.fillRect(40, 400, W - 80, 54); x.fillStyle = '#FFF'; x.font = '700 24px Inter'; x.fillText('Enviar', W / 2, 436); }, t > tEst ? 1 : 0);
  const PX = 13.95; // face da porta (x do mundo)
  const est = estrela3D(.32); c.add(est); est.visible = false;
  let NR = null; if (modo === 'grita' || modo === 'pisca' || modo === 'estrela' || modo === 'aponta') NR = soNoReflexo(Q.P.porta.esp, numeroReflexo(c, g, [[0, 9]], { h: .3, dy: .85 }));
  const tSai = T.ini(12), tPega = T(12, 'pegou'), tVolta = T(12, 'voltou');
  return (t, k, cm) => { if (NR) NR.upd(t);
    // porta: abre quando ela sai e quando volta
    const ab = Math.max(smooth((t - tSai) / .6) * (1 - smooth((t - tSai - 1.6) / .9)), smooth((t - tVolta - .55) / .5) * (1 - smooth((t - tVolta - 1.5) / 1.1))); Q.porta = ab;
    // cliente
    let cx = 13.4, vis = true, ry = -PI / 2, cp = soma(G.celular, vivo(t, 3, .6));
    if (t < tSai + .25) vis = false; else if (t < tSai + 1.3) { const u = (t - tSai - .25) / 1.05; cx = lerp(PX - .2, 12.85, smooth(u)); cp = soma(andar(t, { amp: .7 }), { shR: [62, 6], elR: 72 }); }
    else if (t < tVolta) { cx = 12.85; }
    else { const u = clamp((t - tVolta) / 1.4); cx = lerp(12.85, PX - .1, smooth(u)); ry = PI / 2; cp = soma(andar(t, { amp: .7 }), { shR: [62, 6], elR: 72 }); if (u >= 1 || t > tVolta + 1.45) vis = false; }
    cli.root.visible = vis; cli.place(cx, 5.9, 0, ry);
    const pega = t >= tPega; const mid = [12.38, 1.0, 6.02];
    if (vis && t > tPega - .55 && t < tVolta) { const p1 = alcanca(cli, 'L', pega ? [cx - .32, .95, 6.05] : mid, cp); cli.pose(p1); } else cli.pose(cp);
    fCel(); { cel.updateWorldMatrix(true, false); const hh = cli.headG.getWorldPosition(new THREE.Vector3()); if (cel.localToWorld(new THREE.Vector3(0, 0, .2)).distanceTo(hh) > cel.localToWorld(new THREE.Vector3(0, 0, -.2)).distanceTo(hh)) { cel.rotateY(PI); cel.updateWorldMatrix(true, false); } } rosto(cli, null, t, 'tedio', { look: [0, -.7] }); tela(t); if (modo === 'tela') cli.headG.visible = false;
    if (vis && pega && t < tVolta + 1.5) fSacoC();
    // Guilherme na frente da porta
    g.place(GU_PORTA[0], GU_PORTA[1], 0, PI / 2); let gp = comCap(t);
    if (modo === 'sai' || modo === 'tela') { if (!pega) { gp = alcanca(g, 'R', t > tPega - .55 ? mid : [GU_PORTA[0] + .25, .95, GU_PORTA[1] - .15], gp); fSacoG(); } else g.pose(gp); rosto(g, null, t, pega ? 'surpreso' : 'feliz', { look: [.1, .1] }); }
    else if (modo === 'volta') { g.pose(soma(gp, { shR: [40, 20], elR: 30 })); rosto(g, null, t, 'surpreso', { mouth: { open: .5, round: .8 } }); }
    else if (modo === 'grita') { g.pose(soma(gp, { lean: 8 + Math.sin(t * 6) * 2, shR: [70 + Math.sin(t * 5) * 18, 30], elR: 40, headX: -4 })); rosto(g, 'gu', t, 'bravo'); }
    else if (modo === 'aponta' || modo === 'pisca' || modo === 'estrela') { const vt = smooth((t - a) / .35); g.place(GU_PORTA[0], GU_PORTA[1], 0, lerp(PI / 2, -PI / 2 + .35, modo === 'aponta' ? vt : 1));
      if (modo === 'aponta') { g.pose(soma(gp, { shR: [lerp(10, 92, vt), 4], elR: 4, lean: 6 })); rosto(g, 'gu', t, 'desconfiado', { look: [0, 0] }); }
      else if (modo === 'estrela') { g.pose(soma(gp, { shR: [40, 50], elR: 60, headY: -20 })); rosto(g, 'gu', t, 'tedio', { look: [-.6, .2] }); }
      else { g.pose(soma(gp, { shR: [80, 6], elR: 100, headZ: 8 })); rosto(g, 'gu', t, 'feliz', { smile: .8, blink: (t - T(13, 'deixa')) > .5 && (t - T(13, 'deixa')) < .9 ? 1 : 0 }); } }
    capNoBraco(Q, g); Q.M.g.rotation.z = -.05;
    // estrela girando (triste: desce devagar)
    if (modo === 'estrela') { est.visible = true; const s = smooth((t - a) / .4); est.scale.setScalar(s); est.position.set(GU_PORTA[0] - .5, 1.75 - (t - a) * .1, GU_PORTA[1] + .9); est.rotation.set(0, t * 3, Math.sin(t * 2) * .2); }
    // câmeras
    if (modo === 'sai') move(cm, [11.4, 1.6, 8.6], [11.6, 1.55, 8.2], [13.1, 1.4, 6.0], [12.9, 1.3, 6.0], k);
    else if (modo === 'tela') { const p = cel.getWorldPosition(new THREE.Vector3()); const e = p.clone().add(new THREE.Vector3(.1, .3, .03)); cel.lookAt(e); cel.updateWorldMatrix(true, false); cam1(cm, [e.x, e.y, e.z], [p.x, p.y, p.z]); }
    else if (modo === 'volta') move(cm, [10.6, 1.55, 7.6], [10.8, 1.5, 7.3], [13.6, 1.3, 5.9], [13.8, 1.3, 5.9], k);
    else if (modo === 'grita') move(cm, [10.7, 2.15, 5.0], [10.9, 2.1, 5.15], [13.95, 1.75, 6.05], [13.95, 1.8, 6.05], k);
    else if (modo === 'aponta') move(cm, [10.3, 1.4, 6.6], [10.55, 1.4, 6.5], [GU_PORTA[0], 1.3, GU_PORTA[1]], [GU_PORTA[0], 1.3, GU_PORTA[1]], k);
    else if (modo === 'estrela') move(cm, [9.6, 1.6, 7.6], [9.8, 1.6, 7.5], [GU_PORTA[0] - .3, 1.5, GU_PORTA[1] + .4], [GU_PORTA[0] - .3, 1.5, GU_PORTA[1] + .4], k);
    else move(cm, [10.5, 1.4, 6.45], [10.65, 1.4, 6.4], [GU_PORTA[0], 1.3, GU_PORTA[1]], [GU_PORTA[0], 1.32, GU_PORTA[1]], k);
    return modo === 'tela' ? { blur: 0 } : {}; }; }, { fov: modo === 'tela' ? 34 : 40, perto: modo === 'tela' ? .1 : .5, gente: modo !== 'tela' }); }

// ================================================================= RODOVIA
export const V_MOTO = 26; // m/s (~95 km/h)
export const MX = 5.5;    // faixa da moto
/** Cena na Bandeirantes. fn(Q) → U. Q = { R, M, gu, cars, c }. km = [i, 'KM 30'] placas. */
export function estrada(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 44, bg: '#8CCAF4', perto: .5 }, (c) => {
    const R = B.rodovia(c, { carros: o.carros, ...(o.rod || {}) }); (o.kms || []).forEach(([i, s]) => R.placa(i, s));
    const M = L.motoEntrega('#2A2A30'); c.add(M.g); M.g.position.set(MX, 0, 0); M.g.rotation.y = PI;
    const gu = ator(c, E.GU, MX, .22, PI); gu.noChao = true; const cap = capaceteGu(); capNaCabeca(gu, cap);
    // motoristas (9) dentro dos carros (carros 1.3x maiores pra caber os bonecos)
    const mot = R.carros.map((cr, i) => { cr.s.g.scale.set(1.3, 1.75, 1.3); const k = ator(c, E.GENTE(140 + i), 0, 0, 0); k.noChao = true; return k; });
    const Q = { R, M, gu, cars: R.carros, mot, c, e: {} }; const U = fn(Q);
    return (t, k, cm, u) => { const d = V_MOTO * (t - a) + (o.d0 || 0); R.mov.position.z = d % 400; M.roda(d); gu.place(MX, .22, .34, PI); naMoto(gu, M, t, 0, { lean: 18, headX: -14 }); rosto(gu, null, t, 'determinado');
      R.carros.forEach((cr, i) => { const vc = cr.v ?? 19; cr.s.g.position.z = cr.z0 + (V_MOTO - vc) * (t - a); cr.s.roda(vc * t); const kk = mot[i]; cr.s.g.updateMatrixWorld(true); const sp = cr.s.g.localToWorld(new THREE.Vector3(.42, 0, -.02)); sentar(kk, sp.x, sp.z, PI, .68 * 1.75); const p = sentado(vivo(t, i, .4)); kk.pose(p); const vol = cr.s.interior.volante; if (vol) { const p1 = alcanca(kk, 'L', mundo(vol, [-.13, 0, 0]), p); alcanca(kk, 'R', mundo(vol, [.13, 0, 0]), p1); } rosto(kk, null, t, 'tedio'); });
      const r = U(t, k, cm, u) || {}; return { ...(o.pal || ESTRADA), blur: .2, ...r }; }; }); }

const BLOCO_EST = [
  // 131.6 — "Onze e quinze": Bandeirantes, câmera paralela à moto (de capacete), rodas girando
  [T.ini(14) - .1, (a, b) => estrada(a, b, (Q) => (t, k, cm) => { move(cm, [MX - 3.4, 1.1, -1.6], [MX - 3.2, 1.2, -.4], [MX, 1.0, -.6], [MX, 1.1, -1.4], k); }, { carros: [[9, -30, '#C8302A'], [2, -60, '#F4F1EA'], [9, -140, '#2E6FB8']] })],
  // 136.3 — "quilômetro trinta": placa verde KM 30 passando
  [T(14, 'quilômetro') - .1, (a, b) => estrada(a, b, (Q) => (t, k, cm) => { move(cm, [MX + 3.6, 2.3, -1], [MX + 3.8, 2.4, -3], [14.6, 3.3, -30], [13, 3, -12], k); }, { kms: [[0, 'KM 30']], d0: 24, carros: [[9, 30, '#3A3A40']] })],
  // 137.8 — "quarenta e cinco": ultrapassa um carro, o motorista com 9
  [T(14, 'quilômetro', 2) - .1, (a, b) => estrada(a, b, (Q) => { Q.cars[0].v = 21; return (t, k, cm) => { const z = Q.cars[0].s.g.position.z; move(cm, [MX + .3, 2.5, z + 1.0], [MX + .3, 2.5, z - 1.0], [Q.cars[0].x, 1.6, z], [Q.cars[0].x, 1.6, z], k); }; }, { kms: [[0, 'KM 45']], carros: [[2, -6, '#C8302A'], [9, -50, '#F4F1EA']] })],
  // 140.0 — "cinquenta e oito": KM 58
  [T(14, 'quilômetro', 3) - .1, (a, b) => estrada(a, b, (Q) => (t, k, cm) => { move(cm, [MX - 1.5, 1.55, 3.2], [MX - 1.1, 1.45, 2.4], [14.6, 3.4, -40 + 26 * (t - a)], [14.6, 3.4, -40 + 26 * (t - a)], k); }, { kms: [[0, 'KM 58']], d0: 20, carros: [[2, -40, '#2E6FB8']] })],
];

// ================================================================= POSTO
function posto(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 42, bg: '#8CCAF4', perto: .5 }, (c) => {
    const P = B.postoJundiai(c); const M = L.motoEntrega('#2A2A30'); c.add(M.g); M.g.rotation.y = PI / 2;
    const gu = ator(c, E.GU, 0, 0, PI / 2); gu.noChao = true; const cap = capaceteGu(); c.add(cap);
    const fr = ator(c, E.GENTE(150, { camisa: '#2E7AC8', manga: 'curta', pele: '#B87A4E' }), 5.1, 3.3, -PI / 2 - .3); const Nf = numero(c, fr, [[0, 16000]]);
    const cx = ator(c, E.GENTE(151, { camisa: '#E2443A' }), P.CAIXA[0] + .55, P.CAIXA[1] - .4, 0); const Nc = numero(c, cx, [[0, 31000]]);
    const tr = ator(c, E.GENTE(152, { camisa: '#6A7A5A', manga: 'curta' }), -16.7, -3.0, PI / 2); tr.noChao = true; const Nt = numero(c, tr, [[0, 9]]);
    const Q = { P, M, gu, cap, fr, cx, tr, c, e: {} }; const U = fn(Q);
    return (t, k, cm, u) => { fr.pose(soma(G.maosCintura, vivo(t, 2, .8))); rosto(fr, null, t, 'feliz'); cx.pose(soma({ shL: [40, 6], elL: 70, shR: [40, 6], elR: 70 }, vivo(t, 4, .6))); rosto(cx, null, t, 'neutro', { look: [0, -.3] });
      Nf.upd(t); Nc.upd(t); Nt.upd(t); const r = U(t, k, cm, u) || {}; return { ...ESTRADA, bloom: .25, bloomT: .9, exposure: .98, ...r }; }; }); }
const PARA = [2.6, 3.4];
const BLOCO_POSTO = [
  // 142.1 — "num posto em Jundiaí": entra no posto, freia, tira o capacete e deixa no banco da moto
  [T(14, 'num') - .1, (a, b) => posto(a, b, (Q) => { const g = Q.gu, M = Q.M; const tf = a + 1.5; return (t, k, cm) => { const u = clamp((t - a) / 1.5); const x = PARA[0] - 9 * (1 - (1 - u) * (1 - u)) * 0 - 9 * (1 - u) * (1 - u); M.g.position.set(x, 0, PARA[1]); M.roda(x);
      const pe = smooth((t - tf + .2) / .4); M.g.rotation.z = -.05 * pe; g.place(x - .22, PARA[1], .34, PI / 2);
      const uc = clamp((t - tf - .15) / .8); if (uc <= 0) { capNaCabeca(g, Q.cap); naMoto(g, M, t, pe); }
      else { if (Q.cap.parent !== Q.c) Q.c.add(Q.cap); g.root.updateMatrixWorld(true); const hv = g.headG.localToWorld(new THREE.Vector3(0, .3, -.01)); const hc = [hv.x, hv.y, hv.z]; const banco = mundo(M.g, [0, 1.12, -.2]); const pc = uc < .5 ? [hc[0], hc[1] + smooth(uc * 2) * .4, hc[2]] : hc.map((v, i) => lerp(i === 1 ? hc[1] + .4 : v, banco[i], smooth((uc - .5) * 2)));
        Q.cap.position.set(...pc); Q.cap.rotation.set(0, PI / 2, 0); const base = naMoto(g, M, t, 1); const p1 = alcanca(g, 'L', [pc[0], pc[1] - .12, pc[2] - .36], base); alcanca(g, 'R', [pc[0], pc[1] - .12, pc[2] + .36], p1); }
      rosto(g, null, t, 'neutro'); move(cm, [x - 3, 1.3, PARA[1] + 4.5], [PARA[0] - 1, 1.5, PARA[1] + 4], [x, 1.0, PARA[1]], [PARA[0], 1.2, PARA[1]], k); }; })],
  // 143.1 — o frentista, dezesseis mil; pela porta de vidro, a moça do caixa, trinta e um mil
  [T(14, 'o frentista') - .05, (a, b) => posto(a, b, (Q) => { const g = Q.gu, M = Q.M; M.g.position.set(...[PARA[0], 0, PARA[1]]); M.g.rotation.z = -.05; const banco = mundo(M.g, [0, 1.12, -.2]); Q.cap.position.set(...banco); Q.cap.rotation.set(0, PI / 2, 0);
      return (t, k, cm) => { g.place(PARA[0] + .2, PARA[1] + .8, 0, PI / 2 + .4 - (t > T(14, 'moça') ? 1.6 : 0) * smooth((t - T(14, 'moça')) / .5)); g.pose(soma({ shL: [8, 8], shR: [8, 8], elL: 15, elR: 15 }, vivo(t, 1, .8))); rosto(g, null, t, 'curioso');
        const tm = T(14, 'moça'); if (t < tm) move(cm, [PARA[0] + .6, 1.25, PARA[1] + 2.4], [PARA[0] + .9, 1.25, PARA[1] + 2.2], [5.1, 1.35, 3.3], [5.1, 1.4, 3.3], (t - a) / (tm - a));
        else move(cm, [5.2, 1.2, -5.6], [4.9, 1.15, -7.0], [Q.P.CAIXA[0] + .55, 1.0, Q.P.CAIXA[1] - .4], [Q.P.CAIXA[0] + .55, 1.0, Q.P.CAIXA[1] - .4], (t - tm) / (b - tm)); }; })],
  // 146.8 — e um caminhoneiro que tinha acabado de sair de São Paulo: nove
  [T(14, 'e um caminhoneiro') - .05, (a, b) => posto(a, b, (Q) => { const tr = Q.tr, ca = Q.P.cam; const t0 = a + .25; Q.M.g.position.set(PARA[0], 0, PARA[1]); Q.M.g.rotation.z = -.05; { const bc = mundo(Q.M.g, [0, 1.12, -.2]); Q.cap.position.set(...bc); Q.cap.rotation.set(0, PI / 2, 0); } return (t, k, cm) => { ca.porta(1); Q.gu.place(PARA[0] + .2, PARA[1] + .8, 0, PI / 2 + .4); Q.gu.pose(soma({ shL: [8, 8], shR: [8, 8], elL: 15, elR: 15 }, vivo(t, 1, .8)));
      const u = clamp((t - t0) / .7); const y = lerp(.42, 0, smooth(u)); const x = lerp(-16.35, -15.95, smooth(u));
      tr.place(x, -2.7, y, PI / 2 + .25 * smooth(u)); const pr = soma({ knL: 45 * Math.sin(PI * u), hipL: [40 * Math.sin(PI * u), 4], shR: [20, 10], elR: 20 }, vivo(t, 6, .5));
      if (u < 1) alcanca(tr, 'L', mundo(ca, [1.6, 1.25, 3.3]), pr); else tr.pose(soma(G.maosCintura, vivo(t, 6, .8))); rosto(tr, null, t, 'sono');
      move(cm, [-12.6, 1.5, .2], [-12.9, 1.55, -.3], [-16.2, 1.3, -2.7], [-16.0, 1.3, -2.7], k); }; })],
];

// ================================================================= SALA DO MAPA: a mancha
const BLOCO_MAPA = [
  [T.ini(15) - .1, (a, b) => mapaCena(a, b, 'olha')],
  [T(15, 'e um lugar') - .1, (a, b) => mapaCena(a, b, 'mancha')],
  [T(15, 'vinte') - .1, (a, b) => mapaCena(a, b, 'gente')],
];
function mapaCena(a, b, modo) { return salaCena(a, b, (Q) => { const S = Q.S, g = Q.gu; const M = L.mapaSP({ raio: 1.5 }); M.g.position.y = S.topo; S.g.add(M.g); M.km.visible = true;
  const vg = L.vagalumes(Q.c, 160, [0, 0, 1.35], () => '9', { y0: S.topo + .02, seed: 9 }); const tM = T(15, 'e um lugar'), tL = T(15, 'lugar,');
  return (t, k, cm) => { const vm = modo === 'olha' ? 0 : smooth((t - tM - .2) / 1.6); M.mancha(vm, 0, t); M.band.material.opacity = modo === 'olha' ? 0 : smooth((t - tL) / .5) * .95;
    vg(t, modo === 'gente' ? smooth((t - a) / .6) : 0, 1.4);
    g.place(.3, 2.1, PI); const toque = modo === 'mancha' ? smooth((t - tM) / .4) * (1 - smooth((t - tM - 2.2) / .5)) : 0; const p = soma({ lean: 10 + 10 * toque }, vivo(t, 1, .6));
    if (toque > 0) { const ang = (t - tM) * 1.6; alcanca(g, 'R', [Math.sin(ang) * .5, S.topo + .03, .55 - Math.cos(ang) * .3], p); } else g.pose(soma(p, modo === 'gente' ? G.maosCabeca : { shL: [10, 8], shR: [10, 8] }));
    rosto(g, 'gu', t, modo === 'gente' ? 'medo' : 'preocupado', { look: [0, -.6] });
    if (modo === 'olha') move(cm, [-3.2, 2.4, 3.6], [-2.4, 2.3, 3.4], [0, .9, 0], [0, 1.0, .3], k);
    else if (modo === 'mancha') move(cm, [1.6, 3.6, 2.6], [1.0, 3.9, 1.8], [0, .9, 0], [0, .9, 0], k);
    else move(cm, [2.6, 1.6, 1.8], [2.3, 1.8, 2.4], [0, 1.6, 0], [0, 1.7, .4], k); }; }, { gu: [.3, 2.1, PI] }); }

// ================================================================= DELEGACIA
const FZ = 3.25; // corredor: z por onde o Ferraz anda
/** x do Ferraz no corredor pelo tempo (mais lento perto da porta: câmera lenta). */
const FK = [[176.6, -2.9], [184.0, -.6], [190.6, .85], [195.8, 1.25], [198.6, 2.6], [201, 4]];
function ferrazX(t) { for (let i = 0; i < FK.length - 1; i++) { const [a0, x0] = FK[i], [a1, x1] = FK[i + 1]; if (t <= a1) return lerp(x0, x1, clamp((t - a0) / (a1 - a0))); } return 4; }
function delegacia(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 40, bg: '#2A3A2E', perto: o.perto ?? .4 }, (c) => {
    const D = B.delegaciaSala(c); const ma = ator(c, E.MATOS, 0, -1.85, 0); ma.noChao = true; sentar(ma, 0, -1.85, 0, .52);
    const fC = naMao(c, ma, D.caneta, 'R', [0, -.05, .05], [0, 0, 0]);
    const gu = ator(c, E.GU_SEM, .2, .35, PI); gu.noChao = true; sentar(gu, .2, .38, PI, .49);
    const fe = ator(c, E.FERRAZ, -6, FZ, PI / 2); const NF = numero(c, fe, [[0, 14210]], { h: .32 });
    const pol = [[-4.2, 4.15, PI], [-3.4, 4.1, PI + .4], [3.4, 4.15, PI - .3], [5, 4.1, PI], [-5.3, 3.9, PI / 2], [4.3, 4.2, PI + .3]].map(([x, z, ry], i) => ator(c, E.POLICIAL(i + 3), x, z, ry));
    const Q = { D, ma, gu, fe, NF, pol, c, e: {} }; const U = fn(Q);
    return (t, k, cm, u) => { NF.upd(t); D.luzPisca(t); fe.place(ferrazX(t), FZ, 0, PI / 2); fe.pose(andar(t * .6, { amp: .55 })); rosto(fe, null, t, 'neutro');
      pol.forEach((p, i) => { p.pose(soma(i % 2 ? G.bracoCruzado : { shL: [0, 9], shR: [30, 9], elR: 80 }, vivo(t, i + 3, .9))); rosto(p, null, t, 'neutro'); });
      if (!Q.maLivre) { const deboche = smooth((t - T.ini(17)) / .8); ma.pose(senta(t, 2, { lean: -12 * deboche, shR: [50, 8], elR: 85, shL: [30, 8], elL: 70 })); D.assento.rotation.x = -.12 * deboche; rosto(ma, Q.maFala ? 'ma' : null, t, deboche > .5 ? 'desconfiado' : 'tedio', { look: [0, .05], smile: .3 * deboche }); }
      fC(); D.caneta.rotateX(t * 14 % (PI * 2));
      if (!Q.guLivre) { gu.pose(senta(t, 1, { shL: [30, 6], shR: [30, 6], elL: 60, elR: 60, lean: 6 })); rosto(gu, null, t, 'preocupado', { look: [0, .1] }); }
      const r = U(t, k, cm, u) || {}; return { ...DELEG, ...r }; }; }); }
const BLOCO_DEL = [
  // 159.4 — "Duas e quarenta": a sala do delegado, ventilador girando, Matos girando a caneta (9)
  [T.ini(16) - .1, (a, b) => delegacia(a, b, (Q) => (t, k, cm) => { move(cm, [-1.7, 1.75, 1.0], [-1.3, 1.7, .8], [0, 1.1, -1.2], [-.1, 1.15, -1.3], k); })],
  // 164.7 — close na caneta girando entre os dedos
  [T(16, 'girando') - .1, (a, b) => delegacia(a, b, (Q) => (t, k, cm) => { const p = Q.D.caneta.getWorldPosition(new THREE.Vector3()); move(cm, [p.x + .55, p.y + .35, p.z + .9], [p.x + .45, p.y + .45, p.z + .75], [p.x, p.y + .15, p.z], [p.x, p.y + .4, p.z], k); })],
  // 167.4 — "Deixa eu ver se eu entendi": se recosta, a cadeira range
  [T.ini(17) - .05, (a, b) => delegacia(a, b, (Q) => { Q.maFala = true; return (t, k, cm) => { move(cm, [.7, 1.45, .4], [.55, 1.42, .2], [0, 1.25, -1.8], [0, 1.25, -1.85], k); }; })],
  // 172.1 — "eu registro isso como, ameaça ou previsão do tempo?" (gesto de chuva com os dedos)
  [T(17, 'quarta,') + .3, (a, b) => delegacia(a, b, (Q) => { Q.maFala = true; Q.maLivre = true; return (t, k, cm) => { const ch = smooth((t - T(17, 'previsão')) / .3); const ma = Q.ma; ma.pose(senta(t, 2, { lean: -8, shL: [60 + 30 * ch, 10], elL: 60 - 40 * ch, shR: [60 + 30 * ch, 10], elR: 60 - 40 * ch, headX: -4 }));
      if (ch > 0) { ma.hands.L.rotation.x = Math.sin(t * 16) * .4; ma.hands.R.rotation.x = Math.sin(t * 16 + 1) * .4; } rosto(ma, 'ma', t, 'desconfiado', { smile: .5 }); Q.D.assento.rotation.x = -.1;
      move(cm, [-.9, 1.25, .9], [-.7, 1.3, .75], [0, 1.3, -1.8], [0, 1.35, -1.85], k); }; })],
  // 176.7 — passa no corredor o homem de terno cinza (a câmera troca o foco do delegado pro corredor)
  [T.ini(18) - .1, (a, b) => delegacia(a, b, (Q) => (t, k, cm) => { const fx = ferrazX(t); cam1(cm, [-.3, 1.5, -2.0], [lerp(0, fx, smooth(k * 1.4)), 1.45, lerp(-1, FZ, smooth(k * 1.4))]); return { focus: lerp(1.2, 5.4, smooth(k * 1.4)), range: 1.6, blur: 22 }; })],
  // 180.1 — close no crachá balançando: só o verso branco
  [T(18, 'crachá') - .1, (a, b) => delegacia(a, b, (Q) => (t, k, cm) => { const p = new THREE.Vector3(...mundo(Q.fe.torsoG, [0, .15, .2])); cam1(cm, [p.x + .95, p.y + .12, p.z + .2], [p.x, p.y, p.z]); })],
  // 184.4 — catorze mil duzentos e dez, o único número alto num corredor cheio de nove (a câmera recua)
  [T(18, 'catorze') - .1, (a, b) => delegacia(a, b, (Q) => (t, k, cm) => { const fx = ferrazX(t); move(cm, [fx + 1.3, 1.55, FZ - .15], [fx + 3.0, 2.1, FZ - .5], [fx, 1.55, FZ], [fx - .5, 1.3, FZ + .3], k); })],
  // 189.3 — câmera lenta: os olhos dele sobem e focam ACIMA da cabeça do Guilherme
  [T(18, 'e o homem') - .1, (a, b) => delegacia(a, b, (Q) => { Q.guLivre = true; return (t, k, cm) => { const g = Q.gu; g.pose(senta(t, 1, { shL: [30, 6], shR: [30, 6], elL: 60, elR: 60, lean: 6 })); rosto(g, null, t, 'neutro', { look: [0, .1] });
      const fe = Q.fe; const hc = cab(g, .45); const fp = fe.headG.getWorldPosition(new THREE.Vector3()); const yaw = Math.atan2(hc[0] - fp.x, hc[2] - fp.z) - PI / 2; const sob = smooth((t - T(18, 'olhou', 2)) / 1.2);
      fe.pose(soma(andar(t * .35, { amp: .4 }), { headY: -yaw * 57.3 * sob, headX: -10 * sob })); rosto(fe, null, t, 'neutro', { look: [0, .3 + .5 * sob] });
      move(cm, [-.7, 1.35, -.5], [-.55, 1.38, -.35], [1.4, 1.75, 2.6], [1.6, 1.8, 2.8], k); return { focus: 3.6, range: 1.5, blur: 16 }; }; })],
  // 196.3 — "Bonito o seu nove" (sem parar de andar, quase sussurrando)
  [T.ini(19) - .1, (a, b) => delegacia(a, b, (Q) => { return (t, k, cm) => { const fe = Q.fe; fe.pose(soma(andar(t * .6, { amp: .55 }), { headY: -60, headX: -6 })); rosto(fe, 'fe', t, 'neutro', { look: [-.4, .2] }); const fx = ferrazX(t);
      move(cm, [fx + 1.9, 1.55, FZ - .25], [fx + 1.6, 1.55, FZ - .2], [fx, 1.5, FZ], [fx, 1.5, FZ], k); }; })],
  // 198.3 — "Ele também vê": arrepio, ele se vira na cadeira e segura no encosto
  [T.ini(20) - .1, (a, b) => delegacia(a, b, (Q) => { Q.guLivre = true; return (t, k, cm) => { const g = Q.gu; const vi = smooth((t - a) / .5); g.place(.2, .38, .49 - .28 * .94, PI - .9 * vi); Q.D.cadGu.rotation.y = PI - .2 * vi;
      const p = senta(t, 1, { lean: 4, headY: 40 * vi, shL: [30, 6], elL: 60 }); const p1 = alcanca(g, 'R', mundo(Q.D.cadGu, [0, .95, -.2]), p); g.pose(soma(p1, treme(t, .6 * vi))); rosto(g, 'gu', t, 'medo');
      move(cm, [1.5, 1.4, -.9], [1.3, 1.42, -.8], [.2, 1.25, .35], [.2, 1.28, .35], k); }; })],
];

export const BLOCO_B = seq([...BLOCO, ...BLOCO_EST, ...BLOCO_POSTO, ...BLOCO_MAPA, ...BLOCO_DEL], T.ini(21));
