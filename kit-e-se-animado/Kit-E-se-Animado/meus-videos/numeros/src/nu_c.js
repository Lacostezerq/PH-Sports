// BLOCO C — o carro preto, a perseguição, Alphaville e a prancheta, o vídeo removido, a meia-noite, a van, o tanque e os 40 planos (linhas 21 a 33).
import * as THREE from 'three';
import { cena, ator, rosto, soma, vivo, clamp, lerp, smooth, sprite, seq, move, G, andar, sentado, sentar, ofego,
  numero, soNoReflexo, numeroReflexo, ALPHA, POR_SOL, NOITE_SP, VAN, ESTRADA, fmt } from './nu_comum.js';
import { salaCena, blend, mundo, alcanca, naMao, holoPessoa } from './nu_base.js';
import * as L from './nu_lugares.js';
import * as FX from './fx_lugares.js';
import { sedan } from './an_veiculos.js';
import * as C from './nu_lugC.js';
import * as B from './nu_lugB.js';
import * as E from './nu_elenco.js';
import { capaceteGu, capNaCabeca, capNoBraco, naMoto, estrada, MX, V_MOTO } from './nu_b.js';
import { T } from './tempo.js';
const PI = Math.PI;
const cam1 = (cm, P, Q) => move(cm, P, P, Q, Q, 1);
const V3 = (a) => new THREE.Vector3(...a);

// ================================================================= RUA DA DELEGACIA (fim de tarde): o sedã preto e a moto
const SED = [2.0, 1.3];     // sedã parado no meio-fio, de frente pro +x
const MOT = [-5.2, 1.1];    // moto do Guilherme, de frente pro +x
function ruaCarro(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 42, bg: '#6A3A6A', perto: .4 }, (c) => {
    const R = FX.ruaEntardecer(c); const S = sedan({ cor: '#121318', interior: true, vidro: '#1A2230' }); c.add(S.g); S.g.position.set(SED[0], 0, SED[1]); S.g.rotation.y = PI / 2;
    const M = L.motoEntrega('#2A2A30'); c.add(M.g); M.g.position.set(MOT[0], 0, MOT[1]); M.g.rotation.y = PI / 2; M.g.rotation.z = -.05;
    const gu = ator(c, E.GU, MOT[0], MOT[1] - .75, PI / 2); const cap = capaceteGu(); c.add(cap);
    const fe = ator(c, E.FERRAZ, SED[0] - .7, SED[1] - 1.5, 0); const NF = numero(c, fe, [[0, 14210]], { h: .3 });
    // motorista do sedã (dentro, no banco da frente) e gente na calçada com 9
    const mo = ator(c, E.SEGURANCA(0), 0, 0, 0); mo.noChao = true;
    const ge = [[-9, -2.2, .3], [.9, -3.6, .3], [6.5, -1.8, -.4], [10, -3, 2.6], [-12, -3.4, 1.4]].map(([x, z, ry], i) => { const k = ator(c, E.GENTE(160 + i), x, z, ry); return k; });
    const Q = { R, S, M, gu, cap, fe, NF, mo, ge, c, e: {} }; const U = fn(Q);
    return (t, k, cm, u) => { NF.upd(t); S.g.updateMatrixWorld(true); { const sp = S.g.localToWorld(V3([.42, 0, .05])); sentar(mo, sp.x, sp.z, PI / 2, .68); const p = sentado(vivo(t, 3, .3)); mo.pose(p); const vol = S.interior.volante; const p1 = alcanca(mo, 'L', mundo(vol, [-.13, 0, 0]), p); alcanca(mo, 'R', mundo(vol, [.13, 0, 0]), p1); rosto(mo, null, t, 'neutro'); }
      ge.forEach((g, i) => { g.root.position.y = .12; g.pose(soma(i % 2 ? G.celular : {}, vivo(t, i + 4, .8))); rosto(g, null, t, i % 2 ? 'tedio' : 'neutro', { look: [0, i % 2 ? -.7 : 0] }); });
      const r = U(t, k, cm, u) || {}; return { ...POR_SOL, ...r }; }; }); }

const BLOCO_RUA = [
  // 200.0 — "O homem entrou num carro preto": porta traseira aberta, ele abaixa a cabeça, entra, senta e fecha; o carro sai
  [T.ini(21), (a, b) => ruaCarro(a, b, (Q) => { const { S, fe, gu, cap, M } = Q; const tE = a + .15, tS = a + .75, tF = a + 1.05, tV = a + 1.25;
    return (t, k, cm) => { const ab = smooth((t - a) / .25) * (1 - smooth((t - tF) / .3)); S.abrePorta('te', ab);
      const vx = t > tV ? 2.2 * (t - tV) * (t - tV) : 0; S.g.position.x = SED[0] + vx; S.roda(vx); S.g.updateMatrixWorld(true);
      // fora da porta → banco de trás (sem atravessar a porta: ela já está aberta)
      const fora = S.g.localToWorld(V3([1.45, 0, -.75])), banco = S.g.localToWorld(V3([.42, 0, -.95])); const u = smooth((t - tE) / (tS - tE));
      if (u < 1) { fe.place(lerp(fora.x, banco.x, u * .35) + (1 - u) * 0, lerp(fora.z, banco.z, u), 0, PI); fe.pose(soma(andar(t, { amp: .5 * (1 - u) }), { lean: 22 * u, headX: 14 * u, shL: [30 * u, 10], elL: 30 })); }
      if (u >= .55) { const s2 = smooth((u - .55) / .45); sentar(fe, lerp(fora.x, banco.x, .9 + .1 * s2), lerp(fora.z, banco.z, s2), lerp(PI, PI / 2, s2), lerp(.95, .68, s2)); fe.pose(sentado(soma({ lean: 10 * (1 - s2) }, vivo(t, 2, .3)))); }
      rosto(fe, null, t, 'neutro', { look: [-.3, 0] });
      gu.place(MOT[0] + .2, MOT[1] - .8, 0, PI / 2 - .2); gu.pose(soma({ shL: [10, 34], elL: 12 }, vivo(t, 1, .8))); capNoBraco(Q, gu); rosto(gu, null, t, 'desconfiado', { look: [.6, 0] });
      move(cm, [SED[0] - 4.2, 1.5, SED[1] - 4.6], [SED[0] - 3.6, 1.4, SED[1] - 4.2], [SED[0] + .2, 1.0, SED[1] - .6], [SED[0] + 1.2, 1.0, SED[1] - .3], k); }; })],
  // 201.4 — "e o Guilherme fez o que faz de melhor": põe o capacete (as duas mãos levam até a cabeça), sobe na moto
  [T(21, 'e o guilherme') - .05, (a, b) => ruaCarro(a, b, (Q) => { const { S, fe, gu, cap, M } = Q; const tC = a + .9, tM = a + 1.15;
    return (t, k, cm) => { S.g.position.x = SED[0] + 3 + (t - a) * 7; S.roda(t * 7); S.g.updateMatrixWorld(true); { const banco = S.g.localToWorld(V3([.42, 0, -.95])); sentar(fe, banco.x, banco.z, PI / 2, .68); fe.pose(sentado(vivo(t, 2, .3))); }
      const uC = smooth((t - a) / (tC - a)); const um = smooth((t - tM) / .5);
      if (t < tC) { gu.place(MOT[0] + .2, MOT[1] - .8, 0, PI / 2 - .2); const p = soma({ lean: 2 }, vivo(t, 1, .5)); const hd = gu.headG.localToWorld(V3([0, .3 + .5 * (1 - uC), -.01]));
        cap.position.copy(hd); cap.rotation.set(0, PI / 2 - .2, 0); const p1 = alcanca(gu, 'L', [hd.x - .02, hd.y - .1, hd.z - .34], p); alcanca(gu, 'R', [hd.x + .02, hd.y - .1, hd.z + .34], p1); }
      else { if (cap.parent !== gu.headG) capNaCabeca(gu, cap); const x = lerp(MOT[0] + .2, MOT[0] - .22, um), z = lerp(MOT[1] - .8, MOT[1], um); gu.place(x, z, .34 * um, PI / 2);
        if (um < 1) gu.pose(blend({ hipL: [80, 20], knL: 70, lean: 8 }, { hipL: [70, 12], hipR: [70, 12], knL: 85, knR: 85, lean: 14 }, um)); else naMoto(gu, M, t, 0); }
      rosto(gu, null, t, 'determinado', { look: [.5, 0] });
      move(cm, [MOT[0] + 2.2, 1.5, MOT[1] + 2.6], [MOT[0] + 1.6, 1.45, MOT[1] + 2.3], [MOT[0], 1.35, MOT[1] - .4], [MOT[0], 1.25, MOT[1] - .2], k); }; })],
  // 203.1 — "seguiu de moto": arranca atrás do carro preto (roda gira, pneu deixa a sombra), câmera baixa na calçada
  [T(21, 'seguiu') - .1, (a, b) => ruaCarro(a, b, (Q) => { const { S, fe, gu, cap, M } = Q; capNaCabeca(gu, cap);
    return (t, k, cm) => { const d = 4.5 * (t - a) * (t - a); M.g.position.set(MOT[0] + d, 0, MOT[1]); M.g.rotation.z = 0; M.roda(d); gu.place(MOT[0] + d - .22, MOT[1], .34, PI / 2); naMoto(gu, M, t, 0, { lean: 20 }); rosto(gu, null, t, 'determinado');
      S.g.position.x = SED[0] + 14 + (t - a) * 9; S.roda(t * 9); S.g.updateMatrixWorld(true); { const banco = S.g.localToWorld(V3([.42, 0, -.95])); sentar(fe, banco.x, banco.z, PI / 2, .68); fe.pose(sentado(vivo(t, 2, .3))); }
      cam1(cm, [MOT[0] + 3.2 + d * .5, .5, MOT[1] - 1.6], [MOT[0] + d + .3, .8, MOT[1]]); }; })],
];

// ================================================================= PERSEGUIÇÃO (Rebouças, Marginal com o rio, Castello vista de cima)
const TARDE = { ceu: C.CEU_TARDE, sol: [-30, 14, -60], ki: 2.0, key: '#FFB880', neb: '#E8A080' };
const BLOCO_PERS = [
  // 204.2 — "Rebouças": corredor entre os carros, retrovisores passando a um palmo
  [T(21, 'corredor') - .1, (a, b) => estrada(a, b, (Q) => { Q.cars.forEach((cr) => { cr.v = 19; }); Q.cars[Q.cars.length - 1].v = V_MOTO; return (t, k, cm) => { move(cm, [MX + .35, 1.55, 2.4], [MX + .3, 1.5, 1.9], [MX, 1.0, -5], [MX - .1, 1.0, -5], k); return { blur: .35 }; }; },
    { rod: TARDE, pal: POR_SOL, carros: [[3.6, -2, '#E8E8EC'], [7.4, -6, '#C8302A'], [3.6, -11, '#2E6FB8'], [7.4, -15, '#F2C230'], [3.6, -20, '#3A3A40'], [7.4, -25, '#E8E8EC'], [5.5, -40, '#121318']] })],
  // 205.4 — "Marginal Pinheiros": o rio do lado, sol laranja refletindo, o carro preto lá na frente
  [T(21, 'marginal') - .1, (a, b) => estrada(a, b, (Q) => { const sd = Q.cars[0]; sd.v = V_MOTO; return (t, k, cm) => { move(cm, [MX + 2.6, 2.6, 4.5], [MX + 2.2, 2.4, 3.0], [-16, 0, -30], [-14, 0, -34], k); return { blur: .3 }; }; },
    { rod: { ...TARDE, rio: true, rioX: -32, sol: [-60, 10, -40] }, pal: POR_SOL, carros: [[5.5, -16, '#121318'], [9, -30, '#E8E8EC'], [2, -55, '#C8302A']] })],
  // 206.6 — "Castello Branco": de cima, a moto e o carro preto riscando a estrada
  [T(21, 'castello') - .1, (a, b) => estrada(a, b, (Q) => { const sd = Q.cars[0]; sd.v = V_MOTO; return (t, k, cm) => { move(cm, [MX + 6, 26, 14], [MX + 4, 30, 6], [MX, 0, -6], [MX, 0, -9], k); return { blur: .1 }; }; },
    { rod: TARDE, pal: POR_SOL, d0: 140, carros: [[5.5, -12, '#121318'], [2, -40, '#E8E8EC'], [9, -70, '#2E6FB8'], [2, 20, '#F2C230']] })],
  // 207.6 — "quarenta minutos": o céu escurece rápido (tempo acelerado), câmera colada na roda
  [T(21, 'quarenta') - .1, (a, b) => estrada(a, b, (Q) => { const sd = Q.cars[0]; sd.v = V_MOTO; return (t, k, cm) => { move(cm, [MX + 1.1, .55, .8], [MX + 1.0, .6, -.2], [MX, .5, -2], [MX, .55, -3], k); return { blur: .45, exposure: lerp(1.05, .9, clamp((t - a) / 1.1)) }; }; },
    { rod: { ...TARDE, ki: 1.6 }, pal: POR_SOL, d0: 300, carros: [[5.5, -14, '#121318'], [9, -24, '#E8E8EC']] })],
];

// ================================================================= ALPHAVILLE
function alpha(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 44, bg: '#6A7AC8', perto: .5 }, (c) => {
    const A = C.alphaville(c); const S = sedan({ cor: '#121318', interior: true, vidro: '#1A2230' }); c.add(S.g);
    const M = L.motoEntrega('#2A2A30'); c.add(M.g); const gu = ator(c, E.GU, 0, 0, 0); const cap = capaceteGu(); c.add(cap);
    const por = ator(c, E.SEGURANCA(1), A.PORTARIA[0] + 3, A.PORTARIA[1] + .4, 0);
    const ge = [[-14, -3.6, 1.2], [-9, -4.8, .2], [16, -3.4, -1.5]].map(([x, z, ry], i) => ator(c, E.GENTE(170 + i, { camisa: ['#E8E8EC', '#C8A2E8', '#A2C8E8'][i] }), x, z, ry));
    const Q = { A, S, M, gu, cap, por, ge, c, e: {} }; const U = fn(Q);
    return (t, k, cm, u) => { por.pose(soma(G.maosCintura, vivo(t, 6, .7))); rosto(por, null, t, 'neutro'); ge.forEach((g, i) => { g.root.position.y = .12; g.pose(soma(i === 1 ? G.celular : {}, vivo(t, i + 8, .8))); rosto(g, null, t, 'neutro'); });
      const r = U(t, k, cm, u) || {}; return { ...ALPHA, ...r }; }; }); }
const BLOCO_ALPHA = [
  // 208.7 — "Alphaville, um prédio espelhado com heliponto no teto": a moto chega, câmera sobe pela torre até o heliponto
  [T(21, 'alphaville') - .1, (a, b) => alpha(a, b, (Q) => { const { S, M, gu, cap } = Q; capNaCabeca(gu, cap);
    return (t, k, cm) => { const u = clamp((t - a) / 2.2); const xs = lerp(-20, -2, u); S.g.position.set(xs + 9, 0, 6.2); S.g.rotation.y = PI / 2; S.roda(xs);
      const xm = lerp(-26, -8, 1 - (1 - u) * (1 - u)); M.g.position.set(xm, 0, 5.2); M.g.rotation.y = PI / 2; M.roda(xm); gu.place(xm - .22, 5.2, .34, PI / 2); naMoto(gu, M, t, 0, { lean: 16 }); rosto(gu, null, t, 'determinado', { look: [.4, .6] });
      const kk = smooth(clamp((t - a) / (b - a))); cam1(cm, [lerp(-12, -8, kk), lerp(1.6, 60, kk), lerp(14, 8, kk)], [lerp(-8, -2, kk), lerp(4, 48, kk), lerp(0, -20, kk)]); }; }, { fov: 50 })],
  // 211.7 — "uma garagem cheia de carro importado": o sedã desce a rampa; ele para na rua, tira o capacete e pendura no guidão
  [T(21, 'garagem') - .2, (a, b) => alpha(a, b, (Q) => { const { A, S, M, gu, cap } = Q; const [rx, rz] = A.RAMPA;
    return (t, k, cm) => { const u = clamp((t - a) / 1.6); S.g.rotation.set(0, PI, 0); S.g.position.set(rx, 0, rz + 2 - u * 6); if (S.g.position.z < rz) { const d = rz - S.g.position.z; S.g.position.y = -Math.min(d, 9.4) * Math.sin(.3); S.g.rotation.x = -.3; } S.roda(u * 6);
      M.g.position.set(4.2, 0, 3.0); M.g.rotation.set(0, PI / 2, -.05); M.g.updateMatrixWorld(true); const gd = mundo(M.guidao, [.33, 0, 0]);
      const tt = (t - a) / (b - a); const tira = smooth((tt - .05) / .3), pend = smooth((tt - .38) / .22), anda = smooth((tt - .62) / .38);
      const x0 = 4.5, z0 = 2.25; gu.place(lerp(x0, rx - 1.2, anda), lerp(z0, rz + .2, anda), 0, lerp(PI / 2 + .4, PI * .85, anda));
      const p = anda > 0 ? andar(t, { amp: .7 }) : soma({ shL: [8, 8] }, vivo(t, 1, .5));
      if (pend < 1) { const hd = gu.headG.localToWorld(V3([0, .3 + .55 * tira, -.01])); const alvo = hd.clone().lerp(V3([gd[0], gd[1] + .14, gd[2]]), pend); cap.position.copy(alvo); cap.rotation.set(0, PI / 2, pend * .5);
        const p1 = alcanca(gu, 'R', [alvo.x + .05, alvo.y - .12, alvo.z + .3], p); if (pend < .4) alcanca(gu, 'L', [alvo.x - .05, alvo.y - .12, alvo.z - .3], p1); }
      else { cap.position.set(gd[0], gd[1] + .14, gd[2]); cap.rotation.set(0, PI / 2, .5); gu.pose(p); }
      rosto(gu, null, t, 'desconfiado', { look: [.5, -.1] });
      move(cm, [1.2, 1.5, 6.4], [1.8, 1.6, 6.0], [5, 1.0, 1.5], [rx - .5, .6, rz - 1], k); }; })],
];

// ================================================================= ESCADA CORTA-FOGO
function esc(a, b, fn) { return cena(a, b, { fov: 46, bg: '#1E2228', perto: .3 }, (c) => { const P = C.escada(c); const gu = ator(c, E.GU, 0, 0, 0); E.mochilaTermica(gu); const Q = { P, gu, c }; const U = fn(Q);
  return (t, k, cm, u) => { const r = U(t, k, cm, u) || {}; return { tint: '#F4F6FA', sat: 1.15, vig: .45, bloom: .3, bloomT: .85, exposure: 1.0, ...r }; }; }); }
// posição em cima do degrau: primeiro lance sobe em +x (z = -.95), patamar em x 1.6, segundo lance volta em -x (z = .3)
function naEscada(s) { if (s < 9) return [-1.3 + s * .32, -.95, .18 * Math.max(0, Math.ceil(s)), PI / 2]; if (s < 11) { const u = (s - 9) / 2; return [1.55, lerp(-.95, .3, u), 1.62 + .05, lerp(PI / 2, -PI / 2, u)]; } const i = s - 11; return [1.0 - i * .32, .3, 1.71 + .18 * Math.min(9, Math.ceil(i)), -PI / 2]; }
const BLOCO_ESC = [
  // 214.0 — "ele subiu de escada": empurra a barra da porta corta-fogo (ela abre primeiro), entra, a porta fecha atrás
  [T(21, 'ele subiu') - .1, (a, b) => esc(a, b, (Q) => { const { P, gu } = Q; return (t, k, cm) => { const u = clamp((t - a) / (b - a)); const ab = smooth(u / .3) * (1 - smooth((u - .7) / .3)); P.porta(ab);
    const z = lerp(P.D / 2 + .9, P.D / 2 - 1.1, smooth((u - .15) / .7)); gu.place(-1.15, z, 0, PI); const p = andar(t, { amp: .8 }); if (u < .35) alcanca(gu, 'R', [-1.0, 1.05, P.D / 2 + .05 - ab * .1], p); else gu.pose(p); rosto(gu, null, t, 'determinado');
    P.andar(1); move(cm, [-1.4, 1.6, -1.2], [-1.3, 1.55, -1.0], [-1.1, 1.1, P.D / 2], [-1.15, 1.2, .6], k); }; })],
  // 215.1 — "com a mochila de entrega vazia nas costas": sobe correndo, mochila balançando, placas 3 → 7 → 12
  [T(21, 'com a mochila') - .1, (a, b) => esc(a, b, (Q) => { const { P, gu } = Q; return (t, k, cm) => { const u = clamp((t - a) / (b - a)); const fase = Math.floor(u * 3); P.andar([3, 7, 12][Math.min(2, fase)]); const uu = (u * 3) % 1;
    const [x, z, y, ry] = naEscada(uu * 18); gu.place(x, z, y, ry); gu.pose(soma(andar(t * 1.5, { amp: 1.1 }), { lean: 14 })); rosto(gu, null, t, 'determinado', { look: [0, .3] });
    // câmera no alto do vão da escada (canto livre, acima do 2º lance): nunca atravessa degrau nem parede
    cam1(cm, [2.0 + .15 * Math.sin(t * .7), 6.1 + .2 * uu, 1.3], [x, y + 1.0, z]); }; })],
];

// ================================================================= 12º ANDAR: RECEPÇÃO E A PRANCHETA
function recep(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 42, bg: '#E8ECF2', perto: o.perto ?? .2 }, (c) => {
    const R = C.recepcao12(c); const P = R.P; const gu = ator(c, E.GU, 0, 1.2, PI); E.mochilaTermica(gu);
    const rc = ator(c, E.RECEP, .6, -1.2, 0); sentar(rc, .6, -1.25, 0, .5); const seg = ator(c, E.SEGURANCA(0), R.ELEV[0] + 1.0, R.ELEV[1] + 1.2, PI / 2);
    const cel = E.celular(); cel.visible = false; const fCel = naMao(c, gu, cel, 'R', [0, -.05, .05], [-1.2, 0, 0]);
    const Q = { R, P, gu, rc, seg, cel, fCel, c, e: {} }; const U = fn(Q);
    return (t, k, cm, u) => { // recepcionista digitando, sem olhar (mãos no teclado de verdade)
      const p = sentado(soma({ headX: 8 }, vivo(t, 5, .3))); rc.pose(p); sentar(rc, .6, -1.25, 0, .5); const p1 = alcanca(rc, 'L', [.5 + Math.sin(t * 17) * .02, .8, -.62], p); alcanca(rc, 'R', [.7 + Math.sin(t * 19 + 1) * .02, .8, -.62], p1); rosto(rc, null, t, 'tedio', { look: [0, -.4] });
      seg.pose(soma(G.maosCintura, vivo(t, 7, .6))); rosto(seg, null, t, 'neutro');
      const r = U(t, k, cm, u) || {}; return { tint: '#FFF8F0', sat: 1.2, vig: .35, bloom: .4, bloomT: .8, exposure: 1.02, ...r }; }; }); }
const PRA = (P) => mundo(P.g, [0, 0, 0]);
const BLOCO_REC = [
  // 217.1 — "porque ninguém para um entregador": sai da escada, passa pelo segurança, que só olha a mochila e acena com a cabeça
  [T(21, 'porque ninguem') - .1, (a, b) => recep(a, b, (Q) => { const { gu, seg, R } = Q; return (t, k, cm) => { const u = clamp((t - a) / (b - a)); const x = lerp(-4.2, -.6, u), z = lerp(-.2, 1.0, u); gu.place(x, z, 0, lerp(PI / 2 + .3, PI * .8, u)); gu.pose(andar(t, { amp: .8 })); rosto(gu, null, t, 'neutro', { look: [-.4, 0] });
    const ac = Math.sin(clamp((t - a - 1.0) / 1.0) * PI); seg.pose(soma(G.maosCintura, { headX: 18 * ac, headY: -20 }, vivo(t, 7, .4))); rosto(seg, null, t, 'neutro', { look: [.3, -.5] });
    move(cm, [-1.4, 1.55, 2.8], [-1.0, 1.5, 2.6], [-3.6, 1.2, .2], [-1.4, 1.2, .6], k); }; })],
  // 220.4 — "em cima do balcão da recepção, uma prancheta": plano do balcão, ele chega e a recepcionista (9) nem levanta o olho
  [T(21, 'em cima do') - .1, (a, b) => recep(a, b, (Q) => { const { gu } = Q; return (t, k, cm) => { gu.place(-.6, .62, 0, PI); gu.pose(soma({ lean: 10, headX: 18 }, vivo(t, 1, .5))); rosto(gu, null, t, 'desconfiado', { look: [0, -.8] });
    move(cm, [1.6, 1.6, 2.0], [1.3, 1.5, 1.7], [-.3, 1.1, 0], [-.5, 1.1, 0], k); }; })],
  // 222.1 — "uma prancheta, Operação Sereno, lista de evacuação silenciosa": close de cima; os dedos dele viram a folha 1
  [T(21, 'uma prancheta') - .1, (a, b) => recep(a, b, (Q) => { const { gu, P } = Q; const t1 = T(21, 'lista de'); return (t, k, cm) => { gu.place(-.6, .62, 0, PI); const p = soma({ lean: 14, headX: 26 }, vivo(t, 1, .3)); const v = smooth((t - t1) / .8); P.vira(0, v);
      const fo = mundo(P.folhas[0], [.13, 0, .38 * Math.cos(v * PI * .96)]); const ft = P.folhas[0].localToWorld(V3([.13, -Math.sin(v * PI * .96) * .38 * 0, 0])); const pg = P.folhas[0].children[0].localToWorld(V3([.13, -.19, .003]));
      alcanca(gu, 'R', [pg.x, pg.y + .02, pg.z], p); rosto(gu, null, t, 'desconfiado', { look: [0, -.9] });
      gu.headG.visible = false; const c0 = PRA(P); cam1(cm, [c0[0] + .05, c0[1] + .55, c0[2] + .3 - (t - a) * .03], [c0[0], c0[1], c0[2] - .02]); }; }, { fov: 36 })],
  // 226.4 — "dois mil e quatrocentos nomes": a folha 2 vira, nomes em colunas passando
  [T(21, 'dois mil') - .1, (a, b) => recep(a, b, (Q) => { const { gu, P } = Q; return (t, k, cm) => { P.vira(0, 1); const v = smooth((t - a - .4) / .8); P.vira(1, v); gu.place(-.6, .62, 0, PI); const p = soma({ lean: 14, headX: 26 }, vivo(t, 1, .3));
      const pg = P.folhas[1].children[0].localToWorld(V3([.13, -.19, .003])); alcanca(gu, 'R', [pg.x, pg.y + .02, pg.z], p); rosto(gu, null, t, 'preocupado', { look: [0, -.9] });
      gu.headG.visible = false; const c0 = PRA(P); cam1(cm, [c0[0] - .2 + (t - a) * .1, c0[1] + .32, c0[2] + .18], [c0[0] + (t - a) * .06 - .05, c0[1], c0[2] - .05]); }; }, { fov: 34 })],
  // 228.4 — "partida na terça às vinte e duas horas": close na linha vermelha PARTIDA
  [T(21, 'partida') - .1, (a, b) => recep(a, b, (Q) => { const { gu, P } = Q; return (t, k, cm) => { P.vira(0, 1); P.vira(1, 1); gu.place(-.6, .62, 0, PI); gu.pose(soma({ lean: 14, headX: 26 }, vivo(t, 1, .3))); rosto(gu, null, t, 'preocupado', { look: [0, -.9] });
      gu.headG.visible = false; const p = P.folhas[2].children[0].localToWorld(V3([-.02, .13, .003])); cam1(cm, [p.x + .02, p.y + .17 - (t - a) * .015, p.z + .07], [p.x, p.y, p.z]); }; }, { fov: 30, perto: .02 })],
  // 231.2 — "a recepcionista do lado, número nove": ela digitando, alheia
  [T(21, 'a recepcionista') - .1, (a, b) => recep(a, b, (Q) => { const { gu, P } = Q; return (t, k, cm) => { P.vira(0, 1); P.vira(1, 1); gu.place(-.6, .62, 0, PI); gu.pose(soma({ lean: 10, headY: 30 }, vivo(t, 1, .4))); rosto(gu, null, t, 'preocupado', { look: [.6, -.2] });
      move(cm, [1.5, 1.45, .7], [1.35, 1.45, .55], [.6, 1.15, -.8], [.6, 1.2, -.85], k); }; })],
  // 235.0 — "mas na última linha da última folha, escrito a caneta": push-in lento
  [T(21, 'mas na') - .1, (a, b) => recep(a, b, (Q) => { const { gu, P } = Q; return (t, k, cm) => { P.vira(0, 1); P.vira(1, 1); gu.place(-.6, .62, 0, PI); gu.pose(soma({ lean: 14, headX: 26 }, vivo(t, 1, .3))); rosto(gu, null, t, 'preocupado', { look: [0, -.9] });
      gu.headG.visible = false; const p = P.tinta.getWorldPosition(new THREE.Vector3()); const kk = smooth(clamp((t - a) / (b - a))); cam1(cm, [p.x + .04, p.y + lerp(.42, .14, kk), p.z + lerp(.25, .08, kk)], [p.x, p.y, p.z - .02]); P.brilho(.3 + .2 * Math.sin(t * 4)); }; }, { fov: 32, perto: .02 })],
  // 240.4 — "tinha um nome, Guilherme, seguido de um ponto de interrogação": a tinta azul ainda brilhando
  [T(21, 'tinha um') - .1, (a, b) => recep(a, b, (Q) => { const { gu, P } = Q; return (t, k, cm) => { P.vira(0, 1); P.vira(1, 1); gu.place(-.6, .62, 0, PI); gu.pose(soma({ lean: 14, headX: 26 }, vivo(t, 1, .3))); P.brilho(.6 + .4 * Math.sin(t * 6));
      gu.headG.visible = false; const p = P.tinta.getWorldPosition(new THREE.Vector3()); cam1(cm, [p.x + .01, p.y + .12 - (t - a) * .006, p.z + .06], [p.x, p.y, p.z - .01]); return { bloom: .3, bloomT: .9, exposure: .95 }; }; }, { fov: 30, perto: .02 })],
  // 244.7 — "Eles sabem, sabem desde antes de mim": tira foto da prancheta (flash), vira pra câmera e fala baixo
  [T.ini(22) - .05, (a, b) => recep(a, b, (Q) => { const { gu, P, cel, fCel } = Q; const tF = a + .7; return (t, k, cm) => { P.vira(0, 1); P.vira(1, 1); P.brilho(.4); cel.visible = true; const vira = smooth((t - tF - .6) / .5);
      gu.place(-.6, .62, 0, lerp(PI, PI * .55, vira)); const p = soma({ lean: 10 * (1 - vira), headX: 18 * (1 - vira) }, vivo(t, 1, .4)); const c0 = PRA(P);
      if (vira < .5) alcanca(gu, 'R', [c0[0] + .02, c0[1] + .42, c0[2] + .22], p); else gu.pose(soma(p, { shR: [50, 10], elR: 80 })); fCel(); cel.tela((x, W, H) => { x.fillStyle = '#F4F4F0'; x.fillRect(0, 0, W, H); x.fillStyle = '#C81A1A'; x.fillRect(20, 120, W - 40, 6); x.fillStyle = '#1A1A22'; for (let i = 0; i < 18; i++) x.fillRect(20, 150 + i * 18, 60 + (i * 37) % 120, 6); }, 'foto');
      rosto(gu, null, t, 'preocupado', { look: [vira * .3, vira * .1], mouth: t > tF + 1.2 ? undefined : { open: .1 } });
      move(cm, [.8, 1.55, 1.9], [.6, 1.5, 1.7], [-.6, 1.35, .6], [-.6, 1.5, .6], k); return { flash: t > tF && t < tF + .12 ? 1 : 0 }; }; })],
  // 249.4 — "E se você tá assistindo isso de São Paulo": aponta pra lente
  [T(22, 'e se voce') - .05, (a, b) => recep(a, b, (Q) => { const { gu, P, cel, fCel } = Q; return (t, k, cm) => { P.vira(0, 1); P.vira(1, 1); cel.visible = true; const ap = smooth((t - a) / .45); gu.place(-.6, .9, 0, .95);
      gu.pose(soma({ shR: [lerp(40, 92, ap), 4], elR: lerp(70, 2, ap), shL: [30, 10], elL: 60, lean: 6 * ap }, vivo(t, 1, .5))); fCel(); rosto(gu, 'gu', t, 'preocupado', { look: [0, 0] });
      move(cm, [1.35, 1.25, 2.35], [1.0, 1.2, 2.1], [-.6, 1.05, .9], [-.6, 1.05, .9], k); }; })],
  // 252.8 — "mas se for nove, eu tô tentando, tá?": close no rosto, a mão no peito
  [T(22, 'mas se') - .05, (a, b) => recep(a, b, (Q) => { const { gu, cel, fCel } = Q; return (t, k, cm) => { cel.visible = true; gu.place(-.6, .9, 0, .95); gu.pose(soma({ shL: [60, -10], elL: 110, shR: [30, 10], elR: 70, headX: 4 }, vivo(t, 1, .4))); fCel(); rosto(gu, 'gu', t, 'triste', { look: [0, 0] });
      move(cm, [.55, 1.15, 1.85], [.4, 1.12, 1.72], [-.6, 1.05, .9], [-.6, 1.05, .9], k); }; }, { fov: 36 })],
];


// ================================================================= "PAULISTA" AO ENTARDECER: o vídeo dele no celular
function telaVideo(x, W, H, t, vis, rem) { // interface genérica de vídeo (sem marca)
  if (rem) { x.fillStyle = '#5A5E66'; x.fillRect(0, 0, W, H); x.fillStyle = '#E8E8EC'; x.textAlign = 'center'; x.font = '800 30px Inter'; x.fillText('VÍDEO', W / 2, H / 2 - 30); x.fillText('REMOVIDO', W / 2, H / 2 + 6); x.font = '600 18px Inter'; x.fillText('DESINFORMAÇÃO', W / 2, H / 2 + 40);
    x.strokeStyle = '#E8E8EC'; x.lineWidth = 6; x.beginPath(); x.arc(W / 2, H / 2 - 110, 34, 0, 7); x.moveTo(W / 2 - 24, H / 2 - 134); x.lineTo(W / 2 + 24, H / 2 - 86); x.stroke(); return; }
  const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#F08A5A'); gr.addColorStop(1, '#3A2A4A'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  x.fillStyle = '#C68E6A'; x.beginPath(); x.arc(W / 2, H * .42, 62, 0, 7); x.fill(); x.fillStyle = '#121010'; x.beginPath(); x.arc(W / 2, H * .36, 60, PI, 0); x.fill(); x.fillStyle = '#A8E02A'; x.fillRect(W / 2 - 80, H * .55, 160, 120);
  x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(16, 16, 120, 34); x.fillStyle = '#C81A1A'; x.font = '800 20px Inter'; x.textAlign = 'left'; x.fillText('● AO VIVO', 24, 40);
  x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, H - 120, W, 120); x.fillStyle = '#FFFFFF'; x.font = '800 26px Inter'; x.fillText('👁 ' + fmt(vis), 18, H - 84);
  const com = ['MENTIRA', 'KKKK', 'fake', 'kkkkk', 'que isso', 'MENTIRA']; x.font = '700 18px Inter'; for (let i = 0; i < 3; i++) { const j = Math.floor(t * 3 + i) % com.length; x.fillStyle = 'rgba(255,255,255,' + (.5 + i * .2) + ')'; x.fillText(com[j], 18, H - 50 + i * 0 - (2 - i) * 0 + i * 16 - 16); }
  for (let i = 0; i < 4; i++) { const y = H - 140 - ((t * 120 + i * 70) % 240); x.fillStyle = '#FF3A6A'; x.font = '30px sans-serif'; x.fillText('♥', W - 50 + Math.sin(t * 3 + i) * 10, y); } }
function paulista(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 42, bg: '#6A3A6A', perto: o.perto ?? .3 }, (c) => {
    const R = FX.ruaEntardecer(c); const M = L.motoEntrega('#2A2A30'); c.add(M.g); M.g.position.set(0, 0, 1.2); M.g.rotation.set(0, PI / 2, -.05);
    const gu = ator(c, E.GU, -.22, 1.2, PI / 2); gu.noChao = true; E.mochilaTermica(gu); const cap = capaceteGu(); c.add(cap); M.g.updateMatrixWorld(true); { const gd = mundo(M.guidao, [-.36, 0, 0]); cap.position.set(gd[0], gd[1] + .12, gd[2]); cap.rotation.set(0, PI / 2, -.5); }
    const cel = E.celular(); const fCel = naMao(c, gu, cel, 'R', [0, -.05, .05], [-1.2, 0, 0]);
    // gente passando na calçada (todo mundo com 9; ninguém muda)
    const pas = []; for (let i = 0; i < 10; i++) { const k = ator(c, E.GENTE(180 + i), 0, 0, 0); pas.push({ k, z: -2.5 - (i % 3) * .8, x0: -14 + i * 3.1, v: (i % 2 ? 1 : -1) * (1.1 + (i % 3) * .2) }); }
    const Q = { R, M, gu, cel, fCel, pas, c, e: {} }; const U = fn(Q);
    return (t, k, cm, u) => { pas.forEach((p, i) => { const x = ((p.x0 + p.v * (t - 255) + 20) % 40 + 40) % 40 - 20; p.k.place(x, p.z, .12, p.v > 0 ? PI / 2 : -PI / 2); p.k.pose(soma(andar(t + i, { amp: .7 }), i % 3 === 0 ? { shR: [62, 6], elR: 72, headX: 20 } : {})); rosto(p.k, null, t, 'neutro', { look: [0, i % 3 === 0 ? -.7 : 0] }); });
      gu.place(-.22, 1.2, .34, PI / 2); fCel(); const r = U(t, k, cm, u) || {}; return { ...POR_SOL, ...r }; }; }); }
const sentadoMoto = (t, extra = {}) => soma({ hipL: [70, 22], hipR: [70, 22], knL: 85, knR: 85, lean: 4 }, extra, vivo(t, 1, .5));
const BLOCO_PAUL = [
  // 255.5 — "Seis da tarde, ele gravou um vídeo em cima da moto": selfie com o braço esticado
  [T.ini(23) - .05, (a, b) => paulista(a, b, (Q) => { const { gu, cel } = Q; return (t, k, cm) => { gu.pose(sentadoMoto(t, { shR: [105, -25], elR: 15, shL: [40, 20], elL: 80 })); rosto(gu, 'gu', t, 'preocupado', { look: [.3, .1] });
    cel.tela((x, W, H) => telaVideo(x, W, H, t, 0, false), 'v0' + Math.floor(t * 4)); move(cm, [3.2, 1.6, 4.2], [2.6, 1.5, 3.6], [0, 1.2, 1.2], [0, 1.3, 1.2], k); }; })],
  // 258.1 — "mostrou a foto da lista, falou de Alphaville, do nove, do homem de terno": a TELA do celular, o vídeo dele rodando
  [T(23, 'mostrou') - .1, (a, b) => paulista(a, b, (Q) => { const { gu, cel } = Q; return (t, k, cm) => { gu.pose(sentadoMoto(t, { shR: [105, -25], elR: 15 })); rosto(gu, 'gu', t, 'preocupado');
    const vis = Math.round(lerp(40, 1200, clamp((t - a) / (b - a)))); cel.tela((x, W, H) => telaVideo(x, W, H, t, vis, false), 'v' + vis + Math.floor(t * 4));
    cel.updateWorldMatrix(true, false); const p = cel.getWorldPosition(new THREE.Vector3()); const hd = gu.headG.getWorldPosition(new THREE.Vector3()); const d = p.clone().sub(hd).normalize(); cel.lookAt(p.clone().sub(d)); cel.translateY(.06); cel.updateWorldMatrix(true, false); p.copy(cel.getWorldPosition(new THREE.Vector3())); const e = p.clone().sub(d.multiplyScalar(.16)); gu.headG.visible = false; cel.updateWorldMatrix(true, false); cam1(cm, [e.x, e.y + .01, e.z], [p.x, p.y, p.z]); return { blur: 0 }; }; }, { fov: 34, perto: .05 })],
  // 262.0 — "vinte e três mil visualizações em onze minutos": contador disparando, corações e "MENTIRA" subindo
  [T(23, 'vinte e tres') - .1, (a, b) => paulista(a, b, (Q) => { const { gu, cel } = Q; return (t, k, cm) => { gu.pose(sentadoMoto(t, { shR: [105, -25], elR: 15 })); rosto(gu, 'gu', t, 'preocupado');
    const vis = Math.round(lerp(1200, 23000, smooth(clamp((t - a) / 1.6)))); cel.tela((x, W, H) => telaVideo(x, W, H, t, vis, false), 'v' + vis + Math.floor(t * 4));
    cel.updateWorldMatrix(true, false); const p = cel.getWorldPosition(new THREE.Vector3()); const hd = gu.headG.getWorldPosition(new THREE.Vector3()); const d = p.clone().sub(hd).normalize(); cel.lookAt(p.clone().sub(d)); cel.translateY(.06); cel.updateWorldMatrix(true, false); p.copy(cel.getWorldPosition(new THREE.Vector3())); const e = p.clone().sub(d.multiplyScalar(.16)); gu.headG.visible = false; cel.updateWorldMatrix(true, false); cam1(cm, [e.x, e.y, e.z], [p.x, p.y, p.z]); return { blur: 0 }; }; }, { fov: 34, perto: .05 })],
  // 265.2 — "e no minuto doze, vídeo removido por desinformação": a tela fica cinza
  [T(23, 'e no minuto') - .1, (a, b) => paulista(a, b, (Q) => { const { gu, cel } = Q; const tR = T(23, 'removido') - .1; return (t, k, cm) => { gu.pose(sentadoMoto(t, { shR: [105, -25], elR: 15 })); rosto(gu, 'gu', t, t > tR ? 'surpreso' : 'preocupado');
    cel.tela((x, W, H) => telaVideo(x, W, H, t, 23000, t > tR), t > tR ? 'rem' : 'v23' + Math.floor(t * 4));
    cel.updateWorldMatrix(true, false); const p = cel.getWorldPosition(new THREE.Vector3()); const hd = gu.headG.getWorldPosition(new THREE.Vector3()); const d = p.clone().sub(hd).normalize(); cel.lookAt(p.clone().sub(d)); cel.translateY(.06); cel.updateWorldMatrix(true, false); p.copy(cel.getWorldPosition(new THREE.Vector3())); const e = p.clone().sub(d.multiplyScalar(.16)); gu.headG.visible = false; cel.updateWorldMatrix(true, false); cam1(cm, [e.x, e.y, e.z], [p.x, p.y, p.z]); return { blur: 0, sat: t > tR ? .6 : 1.4 }; }; }, { fov: 34, perto: .05 })],
  // 268.2 — "Vinte e três mil pessoas viram": plano aberto, ele em cima da moto, gente com 9 passando; abaixa o celular
  [T.ini(24) - .05, (a, b) => paulista(a, b, (Q) => { const { gu, cel } = Q; const tA = a + 1.4; return (t, k, cm) => { const ab = smooth((t - tA) / .6); gu.pose(sentadoMoto(t, { shR: [lerp(105, 20, ab), lerp(-25, 6, ab)], elR: lerp(15, 50, ab), headX: 14 * ab, lean: 6 + 6 * ab })); rosto(gu, 'gu', t, 'triste', { look: [0, -.3 * ab] });
    cel.tela((x, W, H) => telaVideo(x, W, H, t, 23000, true), 'rem'); move(cm, [-5.5, 2.2, 6.5], [-4.2, 2.0, 6.0], [0, 1.1, -.5], [0, 1.2, 0], k); }; }, { fov: 46 })],
  // 270.1 — "e nenhum número da rua subiu um dia, ou seja, ninguém acreditou": os 9 passando de perto, ele frustrado ao fundo
  [T(24, 'e nenhum') - .05, (a, b) => paulista(a, b, (Q) => { const { gu, cel } = Q; return (t, k, cm) => { gu.pose(sentadoMoto(t, { shR: [20, 6], elR: 50, headX: 16, lean: 12, shL: [30, 10], elL: 90 })); rosto(gu, 'gu', t, 'triste', { look: [0, -.4] });
    cel.tela((x, W, H) => telaVideo(x, W, H, t, 23000, true), 'rem'); move(cm, [4.5, 1.65, -3.2], [2.5, 1.6, -3.2], [0, 1.4, -1.6], [-1, 1.4, -1.6], k); }; }, { fov: 40 })],
];

// ================================================================= QUITINETE À MEIA-NOITE
function quiti(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 44, bg: '#06081A', perto: .1 }, (c) => {
    const Q = C.quitinete(c); const W0 = new THREE.Group(); W0.position.set(Q.CAMA[0], 0, Q.CAMA[1]); W0.rotation.y = PI / 2; c.add(W0);
    const gu = ator(c, E.GU, 0, 0, 0); W0.add(gu.root); gu.noChao = true; gu.root.rotation.set(-PI / 2, 0, 0); gu.root.position.set(0, .66, .55); gu.sombra.visible = false; gu.semVida = true;
    const cel = E.celular(); c.add(cel); cel.tela((x, W, H) => { x.fillStyle = '#1A2A4A'; x.fillRect(0, 0, W, H); x.fillStyle = '#9AC8FF'; x.font = '800 44px Inter'; x.textAlign = 'center'; x.fillText('23:59', W / 2, 120); }, 'q');
    // números nas janelas da cidade (todo mundo: 9 → 8 ao mesmo tempo)
    const tv = T(25, 'viraram'); const jan = []; const R = [[-9, 3], [-6, 6], [-3, 2], [0, 7], [3, 4], [6, 8], [9, 3], [-7.5, 10], [-1.5, 11], [4.5, 12], [7.5, 6], [-4.5, 13], [1.5, 9], [-10, 8], [10, 10], [-2, 15], [5, 16], [8, 14]];
    R.forEach(([x, y], i) => { const p = Q.fora.localToWorld(V3([x * 1.9, 12 + y * 1.3, 2.2 + (i % 3)])); jan.push(numero(c, null, [[0, 9], [tv + (i % 5) * .02, 8]], { alvo: () => [p.x, p.y, p.z], h: 2.0, giro: .6 })); });
    const g1 = ator(c, E.SEGURANCA(0), -1.2, Q.D / 2 + 1.2, PI), g2 = ator(c, E.SEGURANCA(1), -1.6, Q.D / 2 + 2.0, PI);
    const capuz = new THREE.Mesh(new THREE.SphereGeometry(.36, 16, 12), new THREE.MeshToonMaterial({ color: '#1A1A1E' })); capuz.visible = false; c.add(capuz);
    const S = { Q, gu, cel, jan, g1, g2, capuz, c, W0, e: {} }; const U = fn(S);
    return (t, k, cm, u) => { jan.forEach((n) => n.upd(t)); gu.pose({ shL: [10, 6], shR: [40, -10], elR: 80 }); rosto(gu, null, t, 'sono', { blink: 1 });
      { const h = gu.hands.R.localToWorld(V3([0, -.05, .04])); cel.position.copy(h); cel.rotation.set(-PI / 2 + .3, 0, .4); Q.luzCel.position.set(h.x, h.y + .15, h.z); }
      const r = U(t, k, cm, u) || {}; return { ...NOITE_SP, ...r }; }; }); }
const BLOCO_QUI = [
  // 274.8 — "À meia-noite": ele dormindo de roupa, celular na mão; o relógio muda de 23:59 pra 00:00
  [T.ini(25) - .05, (a, b) => quiti(a, b, (S) => { const { Q } = S; const t0 = T(25, 'meia-noite') + .25; return (t, k, cm) => { Q.relogio(t < t0 ? '23:59' : '00:00'); const p = [1.6, .55, 1.4];
    move(cm, [p[0] - .5, .95, p[2] - .95], [p[0] - .35, .8, p[2] - .7], [p[0], .58, p[2]], [p[0], .56, p[2]], k); }; }, { fov: 40 })],
  // 276.0 — "todos os nove da cidade viraram oito ao mesmo tempo": pela janela, todos os números giram juntos
  [T(25, 'todos os') - .1, (a, b) => quiti(a, b, (S) => { const { Q } = S; return (t, k, cm) => { Q.relogio('00:00'); move(cm, [1.2, 1.3, 1.2], [.6, 1.35, .4], [-.5, 1.9, -12], [-.5, 2.1, -12], k); return { bloom: .9 }; }; }, { fov: 50 })],
  // 279.0 — "e cinco minutos depois, dois homens arrombaram a porta da quitinete dele": pancada (treme), a fechadura estoura, a porta abre e AÍ eles entram
  [T(25, 'e cinco') - .1, (a, b) => quiti(a, b, (S) => { const { Q, g1, g2 } = S; const tB = T(25, 'arrombaram') + .05, tA = tB + .45; return (t, k, cm) => { Q.relogio('00:05');
    const tq = t > tB && t < tA ? 1 : 0; const ab = smooth((t - tA) / .25); Q.porta(ab, tq, t);
    const ent = clamp((t - tA - .3) / 1.3); const pz = Q.D / 2; g1.place(lerp(-1.4, -.6, ent), lerp(pz + 1.0, pz - 1.4, ent), 0, PI - .3); g2.place(lerp(-1.6, -1.2, ent), lerp(pz + 1.8, pz - .6, clamp(ent * 1.1 - .1)), 0, PI - .2);
    for (const g of [g1, g2]) { g.pose(ent > 0 && ent < 1 ? andar(t, { amp: .9 }) : soma({ shR: [40, 20], elR: 30 }, vivo(t, 3, .5))); rosto(g, null, t, 'bravo'); }
    move(cm, [.6, 1.5, -1.3], [.4, 1.45, -1.0], [-1.4, 1.0, pz], [-1.1, 1.0, pz - .6], k); return { exposure: 1.25, flash: t > tA && t < tA + .06 ? .5 : 0 }; }; }, { fov: 46 })],
  // 283.3 — "capuz na cabeça": ele acorda, o capuz desce na cabeça dele (as mãos dos seguranças seguram)
  [T(25, 'capuz') - .3, (a, b) => quiti(a, b, (S) => { const { Q, gu, g1, g2, capuz } = S; return (t, k, cm) => { Q.relogio('00:06'); Q.porta(1, 0, t); const pz = Q.D / 2; g1.place(.2, -.25, 0, PI / 2 + .25); g2.place(.2, .85, 0, PI / 2 - .3);
    const h = gu.headG.getWorldPosition(new THREE.Vector3()); const u = smooth((t - a) / .5); capuz.visible = true; capuz.position.set(h.x, h.y + .25 * (1 - u), h.z); capuz.scale.setScalar(lerp(1.3, 1.08, u));
    const p1 = soma({ lean: 12 }, vivo(t, 3, .3)); const q = alcanca(g1, 'L', [h.x - .1, h.y + .3 * (1 - u) + .1, h.z - .25], p1); alcanca(g1, 'R', [h.x + .1, h.y + .3 * (1 - u) + .1, h.z - .25], q); g2.pose(soma({ lean: 10, shR: [80, 10], shL: [80, -10] }, vivo(t, 5, .3)));
    rosto(g1, null, t, 'bravo'); rosto(g2, null, t, 'bravo'); move(cm, [1.0, 2.3, 1.55], [1.05, 2.15, 1.35], [1.2, .85, .4], [1.25, .8, .4], k); return { blur: .15 }; }; }, { fov: 46 })],
];
// 283.9 — POV dentro do capuz: escuro, um fio de luz passando pelo tecido
function povCapuz(a, b) { return cena(a, b, { fov: 60, bg: '#000000', perto: .01 }, (c) => { const tec = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ map: C.CEU_TARDE ? (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192; const x = cv.getContext('2d'); x.fillStyle = '#050505'; x.fillRect(0, 0, 256, 192); x.strokeStyle = 'rgba(40,40,44,.8)'; for (let i = 0; i < 256; i += 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 192); x.stroke(); } const t = new THREE.CanvasTexture(cv); return t; })() : null }));
  tec.position.z = -1; c.add(tec); const fe = sprite('#FFF2C8', 1.2, .4); fe.position.set(0, 0, -.9); c.add(fe);
  return (t, k, cm) => { const u = (t - a) / (b - a); fe.position.x = lerp(-1.6, 1.6, u); fe.scale.set(.25, 2.4, 1); fe.material.opacity = .5 * Math.sin(PI * u); cam1(cm, [Math.sin(t * 9) * .01, Math.sin(t * 7) * .01, 0], [0, 0, -1]); return { vig: 1, exposure: .8, sat: .3 }; }; }); }
// 284.5 — "van fechada": a van preta na rua à noite
function vanFora(a, b) { return cena(a, b, { fov: 44, bg: '#05081A', perto: .5 }, (c) => { const R = B.rodovia(c, { ceu: [[0, '#02040E'], [.45, '#0A1430'], [.55, '#1A2A5A'], [1, '#02040E']], sol: [10, 30, 10], ki: .45, key: '#8AA0E8', neb: '#0A1028', carros: [] });
  const V = FX.van({ cor: '#16181E' }); c.add(V.g); V.g.position.set(MX, 0, 0); V.g.rotation.y = PI; const fa = sprite('#FFF0C8', 1.6, .9); fa.position.set(MX, .9, -2.7); c.add(fa); const fa2 = sprite('#FF2A2A', .5, .8); fa2.position.set(MX, .9, 2.6); c.add(fa2);
  return (t, k, cm) => { const d = 18 * (t - a); R.mov.position.z = d % 400; V.roda(d); move(cm, [MX - 4.5, 1.2, -6], [MX - 3.5, 1.4, -3], [MX, 1.2, 0], [MX, 1.3, 1], k); return { ...NOITE_SP, blur: .3 }; }; }); }

// ================================================================= DENTRO DA VAN (Ferraz, o café, os seguranças, o reflexo)
export const FB = [-.58, -.2], GB = [.58, -.2];   // onde sentam o Ferraz (banco esquerdo) e o Guilherme (direito)
export function vanCena(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 58, bg: '#04060E', perto: .03 }, (c) => {
    const V = C.vanDentro(c); const fe = ator(c, E.FERRAZ, 0, 0, 0); const NF = numero(c, fe, [[0, 14210]], { h: .22 });
    const gu = ator(c, E.GU, 0, 0, 0); const s1 = ator(c, E.SEGURANCA(0), 0, 0, 0), s2 = ator(c, E.SEGURANCA(1), 0, 0, 0);
    const copo = E.copoCafe(); const fCopo = naMao(c, fe, copo, 'R', [0, -.06, .03]); const vap = [0, 1, 2].map((i) => { const s = sprite('#E8ECF4', .12, .35); c.add(s); return s; });
    const NG = numeroReflexo(c, gu, o.reflexo || [[0, 8], [T(33, 'virou') + .05, 22300]], { h: .16, dy: .55 }); soNoReflexo(V.esp, NG);
    const Q = { V, fe, NF, gu, NG, s1, s2, copo, fCopo, vap, c, e: {} }; const U = fn(Q);
    return (t0, k, cm, u) => { const t = o.tw ? o.tw(t0) : t0; Q.tReal = t0; V.luzes(t); NF.upd(t0); NG.upd(t0); const bal = Math.sin(t * 9) * .004;
      sentar(fe, FB[0], FB[1], PI / 2, .45 + bal); sentar(gu, GB[0], GB[1], -PI / 2, .45 + bal); sentar(s1, GB[0], GB[1] - .75, -PI / 2, .45 + bal); sentar(s2, GB[0], GB[1] + .78, -PI / 2, .45 + bal);
      fe.pose(sentado(soma({ hipL: [80, 0], knL: 40, hipR: [70, 0], knR: 75, shR: [40, 10], elR: 95 }, vivo(t, 2, .3)))); fCopo(); const cp = copo.getWorldPosition(new THREE.Vector3()); vap.forEach((s, i) => { const y = ((t * .4 + i / 3) % 1); s.position.set(cp.x + Math.sin(t * 2 + i) * .02, cp.y + .08 + y * .12, cp.z); s.material.opacity = .2 * Math.sin(PI * y); s.scale.set(.06 + y * .08, .1 + y * .1, 1); });
      gu.pose(sentado(soma({ shL: [20, 10], shR: [20, -10], elL: 40, elR: 40 }, vivo(t, 1, .4)))); for (const [s, i] of [[s1, 4], [s2, 5]]) { s.pose(sentado(soma({ shL: [10, 8], shR: [10, 8] }, vivo(t, i, .3)))); rosto(s, null, t, 'neutro', { look: [0, 0] }); }
      rosto(fe, null, t, 'neutro', { look: [0, 0] }); rosto(gu, null, t, 'medo', { look: [0, 0] });
      const r = U(t0, k, cm, u) || {}; return { ...VAN, bloom: .4, bloomT: .75, ...r }; }; }); }
// câmeras padrão: por cima do ombro de cada um
export const sobreGu = (cm, k, d = 0) => move(cm, [GB[0] + .02, 1.62, GB[1] + .9 + d], [GB[0], 1.6, GB[1] + .8 + d], [FB[0], 1.2, FB[1]], [FB[0], 1.22, FB[1]], k);
export const sobreFe = (cm, k, d = 0) => move(cm, [FB[0] - .02, 1.62, FB[1] - .9 - d], [FB[0], 1.6, FB[1] - .8 - d], [GB[0], 1.15, GB[1]], [GB[0], 1.17, GB[1]], k);
// grade holográfica de silhuetas (42 cinzas, a 43ª acende vermelha, a 44ª com mochila roxa vira fumaça)
export function gradeHolo(c) { const g = new THREE.Group(); c.add(g); const L0 = [];
  const tx = (cor, mochila) => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 96; const x = cv.getContext('2d'); x.fillStyle = cor; x.beginPath(); x.arc(32, 22, 16, 0, 7); x.fill(); x.beginPath(); x.roundRect(14, 42, 36, 50, 10); x.fill(); if (mochila) { x.fillStyle = '#9A4AF0'; x.fillRect(40, 46, 16, 26); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const cinza = tx('rgba(170,190,210,.85)'), verm = tx('rgba(255,60,60,1)'), roxa = tx('rgba(170,190,210,.85)', true);
  for (let i = 0; i < 44; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.06, .09), new THREE.MeshBasicMaterial({ map: i === 42 ? verm : i === 43 ? roxa : cinza, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })); m.position.set(-.3 + (i % 11) * .06, .32 - Math.floor(i / 11) * .1, 0); g.add(m); L0.push(m); }
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(.78, .46), new THREE.MeshBasicMaterial({ color: '#2A8AFF', transparent: true, opacity: .12, depthWrite: false, toneMapped: false })); fundo.position.set(0, .17, -.002); g.add(fundo);
  return { g, upd: (t, t42, t43, t44, t44f) => { L0.forEach((m, i) => { let op = i < 42 ? smooth((t - t42 - i * .02) / .3) : i === 42 ? smooth((t - t43) / .3) : smooth((t - t44) / .3) * (1 - smooth((t - t44f) / .6)); m.material.opacity = op; if (i === 42) m.scale.setScalar(1 + .25 * Math.max(0, Math.sin((t - t43) * 6))); if (i === 43 && t > t44f) { m.position.y = .02 + (t - t44f) * .2; m.scale.setScalar(1 + (t - t44f) * 2); } }); fundo.material.opacity = .12 * smooth((t - t42) / .3); } }; }
const BLOCO_VAN = [
  // 286.3 — "e quando tiraram o capuz, o homem de terno cinza tava sentado na frente dele, tomando café"
  [T(25, 'e quando') - .4, (a, b) => vanCena(a, b, (Q) => { const { gu, s1 } = Q; const capuz = new THREE.Mesh(new THREE.SphereGeometry(.36, 16, 12), new THREE.MeshToonMaterial({ color: '#1A1A1E' })); Q.c.add(capuz); const tT = T(25, 'tiraram') + .1;
    return (t, k, cm) => { const h = gu.headG.getWorldPosition(new THREE.Vector3()); const u = smooth((t - tT) / .45); capuz.position.set(h.x, h.y + u * .45, h.z - u * .25); capuz.scale.setScalar(1.08); capuz.visible = u < 1;
      const p = sentado(soma({ shL: [10, 8] }, vivo(t, 4, .3))); if (u < 1) alcanca(s1, 'L', [h.x - .05, h.y + .25 + u * .45, h.z - .15 - u * .25], p); rosto(gu, null, t, 'medo', { look: [0, 0], blink: u > .3 && u < .6 ? 1 : 0 });
      if (t < tT + .6) move(cm, [FB[0] + .05, 1.62, FB[1] - .75], [FB[0] + .1, 1.6, FB[1] - .65], [GB[0], 1.3, GB[1]], [GB[0], 1.3, GB[1]], k); else sobreGu(cm, clamp((t - tT - .6) / 2.5)); }; })],
  // 290.8 — "Raul Ferraz, Gabinete de Crise, e sim, eu vejo"
  [T.ini(26) - .05, (a, b) => vanCena(a, b, (Q) => { const { fe } = Q; return (t, k, cm) => { rosto(fe, 'fe', t, 'neutro', { look: [0, 0] }); move(cm, [GB[0] - .4, 1.45, GB[1] + .75], [GB[0] - .45, 1.42, GB[1] + .6], [FB[0], 1.3, FB[1]], [FB[0], 1.3, FB[1]], k); }; })],
  // 294.8 — "você é o quadragésimo terceiro": grade holográfica, 42 cinzas e a 43ª acende vermelha
  [T(26, 'voce e') - .05, (a, b) => vanCena(a, b, (Q) => { const { fe } = Q; const G0 = gradeHolo(Q.c); G0.g.position.set(FB[0] + .05, 1.42, FB[1] - .38); G0.g.rotation.y = PI / 2; return (t, k, cm) => { G0.upd(t, a + .1, T(26, 'terceiro'), 99, 99); rosto(fe, 'fe', t, 'neutro', { look: [0, 0] });
    move(cm, [GB[0] - .35, 1.45, GB[1] + .7], [GB[0] - .4, 1.45, GB[1] + .55], [FB[0], 1.38, FB[1] - .2], [FB[0], 1.4, FB[1] - .25], k); return { bloom: .9 }; }; })],
  // 299.2 — "E a menina da mochila roxa?": ele se inclina pra frente, os seguranças seguram o ombro
  [T.ini(27) - .1, (a, b) => vanCena(a, b, (Q) => { const { gu, s1, s2 } = Q; return (t, k, cm) => { const u = smooth((t - a) / .4); gu.pose(sentado(soma({ lean: 26 * u, shL: [30, 10], shR: [30, -10], elL: 50, elR: 50 }, vivo(t, 1, .4)))); rosto(gu, 'gu', t, 'bravo', { look: [0, 0] });
    const om = (s) => gu.torsoG.localToWorld(V3([s * .18, .32, 0])); for (const [s, sg] of [[s1, -1], [s2, 1]]) { const p = sentado(soma({ lean: 12 }, vivo(t, 4, .3))); const o2 = om(sg); alcanca(s, sg < 0 ? 'R' : 'L', [o2.x, o2.y + .04, o2.z], p); rosto(s, null, t, 'bravo'); }
    sobreFe(cm, k); }; })],
  // 300.7 — "Quadragésima quarta, fugiu da gente ontem": a 44ª (mochila roxa) some como fumaça; o Ferraz aperta o copo
  [T.ini(28) - .1, (a, b) => vanCena(a, b, (Q) => { const { fe, copo } = Q; const G0 = gradeHolo(Q.c); G0.g.position.set(FB[0] + .05, 1.42, FB[1] - .38); G0.g.rotation.y = PI / 2; const tF = T(28, 'fugiu'); return (t, k, cm) => { G0.upd(t, a - 5, a - 5, a + .1, tF + .2);
    const ap = smooth((t - tF - .4) / .3); copo.scale.set(1 - .12 * ap, 1, 1 + .06 * ap); rosto(fe, 'fe', t, 'desconfiado', { look: [0, 0] }); move(cm, [GB[0] - .35, 1.45, GB[1] + .7], [GB[0] - .4, 1.42, GB[1] + .55], [FB[0], 1.35, FB[1] - .2], [FB[0], 1.3, FB[1] - .1], k); return { bloom: .9 }; }; })],
  // 303.5 — "e se você encontrar ela antes de mim, garoto, me avisa"
  [T(28, 'e se voce') - .1, (a, b) => vanCena(a, b, (Q) => { const { fe, copo } = Q; return (t, k, cm) => { copo.scale.set(.88, 1, 1.06); fe.pose(sentado(soma({ hipL: [80, 0], knL: 40, hipR: [70, 0], knR: 75, shR: [40, 10], elR: 95, lean: 10, headX: 6 }, vivo(t, 2, .3)))); rosto(fe, 'fe', t, 'desconfiado', { look: [0, 0] });
    move(cm, [FB[0] + .95, 1.35, FB[1] + .55], [FB[0] + .85, 1.33, FB[1] + .45], [FB[0], 1.3, FB[1]], [FB[0], 1.32, FB[1]], k); }; })],
  // 306.6 — "O que mata a cidade?"
  [T.ini(29) - .1, (a, b) => vanCena(a, b, (Q) => { const { gu } = Q; return (t, k, cm) => { rosto(gu, 'gu', t, 'preocupado', { look: [0, 0] }); move(cm, [GB[0] - .95, 1.35, GB[1] - .55], [GB[0] - .85, 1.33, GB[1] - .45], [GB[0], 1.3, GB[1]], [GB[0], 1.3, GB[1]], k); }; })],
  // 308.2 — "Quarta-feira, dezesseis e dez": a câmera mergulha no café do Ferraz
  [T.ini(30) - .1, (a, b) => vanCena(a, b, (Q) => { const { copo, fe } = Q; return (t, k, cm) => { rosto(fe, 'fe', t, 'desconfiado', { look: [0, 0] }); const p = copo.getWorldPosition(new THREE.Vector3()); const kk = smooth(clamp((t - a) / (b - a)));
    const f = new THREE.Vector3(0, 0, 1).applyQuaternion(fe.root.getWorldQuaternion(new THREE.Quaternion())); f.y = 0; f.normalize(); const dd = lerp(.65, .02, kk);
    cam1(cm, [p.x + f.x * dd, p.y + lerp(.32, .14, kk), p.z + f.z * dd], [p.x, p.y + .1, p.z]); return { blur: .2 * kk, exposure: 1 - .3 * kk }; }; })],
];
// "E por que vocês não evacuam?" (323.1) e o Ferraz responde (325.0)
BLOCO_VAN.push(null);

// ================================================================= SALA DO MAPA: o tanque de Mauá
const MAUA = [.85, .55];
function salaTanque(a, b, fn, o = {}) { return salaCena(a, b, (Q) => { const S = Q.S; const M = L.mapaSP({ raio: 1.5 }); M.g.position.y = S.topo; S.g.add(M.g); M.km.visible = false;
  const CQ = C.complexoQuimico(); S.g.add(CQ.g); const pon = new THREE.Mesh(new THREE.RingGeometry(.05, .08, 24), new THREE.MeshBasicMaterial({ color: '#FF3A3A', transparent: true, toneMapped: false, side: THREE.DoubleSide })); pon.rotation.x = -PI / 2; pon.position.set(MAUA[0], S.topo + .03, MAUA[1]); S.g.add(pon);
  const rot = L.holoPlaca(.5, .14, (x, w, h) => L.letra(x, 'MAUÁ', w / 2, h / 2 + 2, h * .6, '#FF6A6A')); rot.position.set(MAUA[0], S.topo + .3, MAUA[1]); S.g.add(rot);
  const setas = []; for (let i = 0; i < 6; i++) { const s = C.setaVento(.35); s.position.set(0, S.topo + .06 + i * .01, 0); s.material.opacity = 0; S.g.add(s); setas.push(s); }
  const X = { S, M, CQ, pon, rot, setas }; const U = fn(Q, X);
  return (t, k, cm, u) => { pon.scale.setScalar(1 + .4 * Math.sin(t * 5)); rot.lookAt(cm.position); if (Q.gu) { Q.gu.place(.2, 2.15, PI); Q.gu.pose(soma({ lean: 8 }, vivo(t, 1, .5))); rosto(Q.gu, 'gu', t, 'preocupado', { look: [0, -.6] }); } return U(t, k, cm, u) || {}; }; }, { gu: o.gu ?? [.2, 2.15, PI] }); }
const ventoSetas = (X, t, op) => { const dx = -MAUA[0], dz = -MAUA[1]; const ang = Math.atan2(-dz, dx); X.setas.forEach((s, i) => { const f = ((t * .5 + i / 6) % 1); s.position.x = MAUA[0] + dx * f + (i % 2 ? .12 : -.12) * Math.sin(ang); s.position.z = MAUA[1] + dz * f + (i % 2 ? .12 : -.12) * Math.cos(ang); s.rotation.z = ang; s.material.opacity = op * Math.sin(PI * f); }); };
const BLOCO_TANQUE = [
  // 310.4 — "Complexo Químico Tamanduateí, em Mauá": o café vira o mapa; um ponto pulsando em MAUÁ
  [T(30, 'complexo') - .1, (a, b) => salaTanque(a, b, (Q, X) => { X.CQ.g.visible = false; return (t, k, cm) => { X.M.mancha(0, 0, t); move(cm, [0, 3.2, .3], [.5, 2.6, 1.6], [0, .95, 0], [MAUA[0], .95, MAUA[1]], k); return { exposure: lerp(.7, 1, clamp((t - a) / .5)) }; }; })],
  // 313.0 — "o tanque quatro tem cento e oitenta toneladas de cloro": maquete do complexo, o tanque 4 fica transparente (raio-X)
  [T(30, 'o tanque') - .1, (a, b) => salaTanque(a, b, (Q, X) => { const { CQ, S } = X; CQ.g.position.set(0, S.topo, 0); CQ.g.scale.setScalar(2.2); X.M.g.visible = false; X.pon.visible = false; X.rot.visible = false;
    const tag = L.holoPlaca(.5, .2, (x, w, h) => L.letra(x, '180 T', w / 2, h / 2 + 2, h * .6, '#E8FF6A')); tag.position.set(-.66, S.topo + 1.35, .25); S.g.add(tag);
    return (t, k, cm) => { const rx = smooth((t - T(30, 'cento') + .1) / .6); CQ.raioX(rx); tag.visible = rx > .3; tag.scale.setScalar(rx); tag.lookAt(cm.position); move(cm, [1.6, 2.4, 2.4], [1.0, 2.0, 1.7], [-.4, 1.2, .2], [-.6, 1.3, .25], k); return { bloom: 1 }; }; }, { gu: false })],
  // 316.3 — "e uma rachadura de dois metros na parede": a rachadura brilha e a régua "2 M" aparece
  [T(30, 'e uma') - .1, (a, b) => salaTanque(a, b, (Q, X) => { const { CQ, S } = X; CQ.g.position.set(0, S.topo, 0); CQ.g.scale.setScalar(2.2); X.M.g.visible = false; X.pon.visible = false; X.rot.visible = false;
    return (t, k, cm) => { CQ.raioX(1); CQ.racha(smooth((t - T(30, 'rachadura')) / .8)); const p = CQ.T4.t.localToWorld(V3([0, CQ.T4.h * .5, CQ.T4.r])); move(cm, [p.x + .2, p.y + .25, p.z + 1.3], [p.x + .1, p.y + .1, p.z + .9], [p.x, p.y, p.z], [p.x, p.y, p.z], k); return { bloom: 1 }; }; }, { gu: false })],
  // 319.0 — "quando romper, o vento leva a nuvem até a capital": a nuvem sai, setas de vento empurram pro centro, os prédios ficam cinzas
  [T(30, 'quando romper') - .1, (a, b) => salaTanque(a, b, (Q, X) => { const { CQ, S, M } = X; const e = .6; CQ.g.position.set(MAUA[0], S.topo, MAUA[1]); CQ.g.scale.setScalar(e);
    return (t, k, cm) => { CQ.raioX(1); CQ.racha(1); const u = smooth(clamp((t - a - .3) / (b - a))); CQ.nuvem(u, t, -MAUA[0] / e, -MAUA[1] / e); ventoSetas(X, t, 1); M.mancha(u * .8, 0, t);
      move(cm, [1.9, 2.2, 2.1], [1.2, 2.6, 2.0], [MAUA[0] * .6, .95, MAUA[1] * .6], [0, .95, 0], k); return { bloom: .9 }; }; })],
  // 321.8 — "em quarenta minutos": cronômetro 40:00 → 00:00 enquanto a nuvem chega no centro
  [T(30, 'em quarenta') - .1, (a, b) => salaTanque(a, b, (Q, X) => { const { CQ, S, M } = X; const e = .6; CQ.g.position.set(MAUA[0], S.topo, MAUA[1]); CQ.g.scale.setScalar(e);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const tx = new THREE.CanvasTexture(cv); const cr = new THREE.Mesh(new THREE.PlaneGeometry(.7, .26), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false })); cr.position.set(0, S.topo + 1.0, 0); S.g.add(cr);
    return (t, k, cm) => { CQ.raioX(1); CQ.racha(1); CQ.nuvem(1, t, -MAUA[0] / e, -MAUA[1] / e); ventoSetas(X, t, .7); M.mancha(.8 + .2 * clamp((t - a) / 1.2), 0, t); const mm = Math.max(0, 40 - Math.floor(clamp((t - a) / 1.2) * 40));
      const x = cv.getContext('2d'); x.clearRect(0, 0, 256, 96); x.font = "800 70px 'IBM Plex Mono', monospace"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#FF2A2A'; x.shadowBlur = 16; x.fillStyle = '#FF4A4A'; x.fillText(String(mm).padStart(2, '0') + ':00', 128, 50); tx.needsUpdate = true; cr.lookAt(cm.position);
      move(cm, [0, 2.6, 2.2], [0, 2.4, 1.9], [0, 1.1, 0], [0, 1.15, 0], k); return { bloom: .9 }; }; })],
];

// ================================================================= OS 40 PLANOS
function salaPlanos(a, b, fn, o = {}) { return salaCena(a, b, (Q) => { const S = Q.S; const P = C.painelCartoes(); P.g.position.set(0, 0, -1.6); S.g.add(P.g); const X = { S, P }; const U = fn(Q, X);
  return (t, k, cm, u) => { if (Q.gu) { Q.gu.place(0, 1.9, PI); Q.gu.pose(soma({ headX: -14 }, vivo(t, 1, .5))); rosto(Q.gu, 'gu', t, 'preocupado', { look: [0, .5] }); } return U(t, k, cm, u) || {}; }; }, { mesa: o.mesa ?? false, gu: o.gu ?? [0, 1.9, PI] }); }
const frente = (X, i, u, z = 1.1, y = 1.7) => { const c = X.P.C[i]; c.m.position.lerpVectors(c.base, V3([0, y, z]), u); c.m.scale.setScalar(1 + 1.4 * u); };
const BLOCO_PLANOS = [
  // 326.5 — "cada plano que a gente cogita": o painel com os 40 cartões
  [T(32, 'cada plano') - .1, (a, b) => salaPlanos(a, b, (Q, X) => (t, k, cm) => { X.P.C.forEach((c, i) => { const s = smooth((t - a - i * .025) / .3); c.m.scale.setScalar(s); c.m.position.y = c.base.y + Math.sin(t * 1.5 + i) * .015; }); move(cm, [1.2, 1.55, 3.4], [-.6, 1.6, 3.0], [0, 1.65, -1.6], [0, 1.7, -1.6], k); return { bloom: .9 }; })],
  // 328.3 — "a gente fala na frente de um de vocês e olha os números": mini-cena holográfica
  [T(32, 'a gente fala') - .1, (a, b) => salaPlanos(a, b, (Q, X) => { const h1 = holoPessoa(Q.c, -.5, .2, PI / 2, null), h2 = holoPessoa(Q.c, .5, .2, -PI / 2, [[0, 8]], { h: .16 }); const ca = L.holoPlaca(.18, .12, (x, w, h) => { x.fillStyle = 'rgba(60,160,255,.6)'; x.fillRect(0, 0, w, h); L.letra(x, 'PLANO', w / 2, h / 2, h * .3, '#E8FAFF'); }, { normal: true }); Q.c.add(ca);
    return (t, k, cm) => { X.P.g.visible = false; h1.k.pose(soma({ shR: [70, 6], elR: 60, shL: [70, -6], elL: 60 }, vivo(t, 3, .4))); const m = mundo(h1.k.hands.R, [0, 0, 0]); ca.position.set(m[0] + .12, m[1] + .05, m[2]); ca.rotation.y = PI / 2;
      h2.k.pose(soma({ headX: -26 }, vivo(t, 4, .4))); h2.N && h2.N.upd(t); move(cm, [0, 1.4, 2.7], [.3, 1.35, 2.3], [0, 1.1, .2], [0, 1.15, .2], k); return { bloom: .35, bloomT: .85 }; }; }, { gu: false })],
  // 331.8 — "evacuar vinte e um milhões, o número da cidade cai pra três": o cartão vem pra frente, rodovias vermelhas, 8 → 3, X vermelho
  [T(32, 'evacuar') - .1, (a, b) => salaPlanos(a, b, (Q, X) => { const tX = T(32, 'a fuga'); const N = numero(Q.c, null, [[0, 8], [T(32, 'cai') + .4, 3]], { alvo: () => [0, 2.75, 1.0], h: .3 });
    const rod = []; for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(1.6, .02, .05), new THREE.MeshBasicMaterial({ color: '#FF2A2A', toneMapped: false })); const an = i / 7 * PI * 2; r.position.set(Math.cos(an) * .8, .95, Math.sin(an) * .8 + .6); r.rotation.y = -an; r.scale.x = 0; Q.c.add(r); rod.push(r); }
    return (t, k, cm) => { const u = smooth((t - a) / .6); frente(X, 0, u); N.upd(t); rod.forEach((r, i) => { r.scale.x = smooth((t - a - .8 - i * .1) / .8); }); X.P.xis(0, clamp((t - tX) / .3)); move(cm, [0, 1.8, 3.6], [0, 1.7, 3.2], [0, 1.6, .5], [0, 1.7, .5], k); return { bloom: .9 }; }; }, { gu: false })],
  // 338.0 — "consertar o tanque, continua oito": a rachadura fecha e abre de novo, X
  [T(32, 'consertar') - .1, (a, b) => salaPlanos(a, b, (Q, X) => { X.P.xis(0, 1); const CQ = C.complexoQuimico(); CQ.g.scale.setScalar(.8); CQ.g.position.set(0, .95, 1.5); Q.c.add(CQ.g); const N = numero(Q.c, null, [[0, 8]], { alvo: () => [0, 2.75, 1.0], h: .3 });
    return (t, k, cm) => { frente(X, 1, smooth((t - a) / .5)); N.upd(t); const s = (t - a) / (b - a); CQ.racha(s < .4 ? 1 - smooth(s / .4) : smooth((s - .55) / .2)); X.P.xis(1, clamp((t - T(32, 'continua')) / .3)); move(cm, [.4, 2.3, 3.6], [.2, 2.2, 3.2], [0, 1.25, .6], [0, 1.3, .6], k); return { bloom: .9 }; }; }, { gu: false })],
  // 340.7 — "quarenta planos, nenhum subiu um dia sequer": X em todos, efeito dominó
  [T(32, 'quarenta') - .1, (a, b) => salaPlanos(a, b, (Q, X) => (t, k, cm) => { X.P.C.forEach((c, i) => { X.P.xis(i, i < 2 ? 1 : clamp((t - a - .3 - i * .07) / .25)); }); move(cm, [0, 1.65, 3.6], [0, 1.65, 3.3], [0, 1.65, -1.6], [0, 1.65, -1.6], k); return { bloom: .9 }; }, { gu: false })],
  // 344.5 — "então a gente salva quem dá pra salvar": os cartões caem e sobra a prancheta OPERAÇÃO SERENO
  [T(32, 'entao') - .1, (a, b) => salaPlanos(a, b, (Q, X) => { const P = C.prancheta(); P.g.scale.setScalar(2.4); Q.c.add(P.g); return (t, k, cm) => { X.P.C.forEach((c, i) => { X.P.xis(i, 1); const f = clamp((t - a - (i % 8) * .04 - Math.floor(i / 8) * .03) / 1.2); c.m.position.y = c.base.y - f * f * 4; c.m.rotation.z = f * (i % 2 ? 1 : -1) * 1.5; });
    const s = smooth((t - a - .6) / .6); P.g.position.set(0, 1.6, -.4); P.g.rotation.set(PI / 2 - .15, 0, Math.sin(t) * .05); P.g.scale.setScalar(2.4 * s); move(cm, [0, 1.65, 2.4], [0, 1.65, 1.6], [0, 1.6, -.4], [0, 1.6, -.4], k); return { bloom: .8 }; }; }, { gu: false })],
];
const BLOCO_VAN2 = [
  // 323.1 — "E por que vocês não evacuam?"
  [T.ini(31) - .1, (a, b) => vanCena(a, b, (Q) => { const { gu } = Q; return (t, k, cm) => { gu.pose(sentado(soma({ lean: 14, shL: [30, 10], shR: [40, -10], elL: 50, elR: 60 }, vivo(t, 1, .5)))); rosto(gu, 'gu', t, 'bravo', { look: [0, 0] }); sobreFe(cm, k); return { tint: '#E8F0C8' }; }; })],
  // 325.0 — "Porque a gente testou"
  [T.ini(32) - .1, (a, b) => vanCena(a, b, (Q) => { const { fe } = Q; return (t, k, cm) => { rosto(fe, 'fe', t, 'desconfiado', { look: [0, 0] }); sobreGu(cm, k); }; })],
];
const BLOCO_OFERTA = [
  // 346.9 — "aquele ponto de interrogação na lista é você": ele mostra a prancheta, "Guilherme ?" virado pro Guilherme
  [T(32, 'aquele') - .1, (a, b) => vanCena(a, b, (Q) => { const { fe, copo } = Q; copo.visible = false; const P = C.prancheta(); Q.c.add(P.g); P.vira(0, 1); P.vira(1, 1); P.folhas[0].visible = P.folhas[1].visible = false; P.brilho(.5);
    return (t, k, cm) => { const u = smooth((t - a) / .6); const p = sentado(soma({ hipL: [80, 0], knL: 40, lean: 12 * u }, vivo(t, 2, .3))); const pos = V3([lerp(FB[0] + .2, FB[0] + .55, u), .92, FB[1]]);
      P.g.position.copy(pos); P.g.rotation.set(0, 0, 0); P.g.rotateZ(-PI / 2 + .25); P.g.rotateY(PI / 2);
      const q = alcanca(fe, 'R', [pos.x - .02, pos.y - .12, pos.z + .16], p); alcanca(fe, 'L', [pos.x - .02, pos.y - .12, pos.z - .16], q); rosto(fe, 'fe', t, 'desconfiado', { look: [0, 0] });
      Q.gu.headG.visible = false; move(cm, [GB[0] - .02, 1.32, GB[1] + .04], [GB[0] - .06, 1.3, GB[1] + .02], [pos.x, pos.y + .12, pos.z], [pos.x, pos.y + .14, pos.z], k); }; })],
  // 350.0 — "tem um lugar no helicóptero de terça, só pensa no sim": ele se inclina devagar, voz baixa
  [T(32, 'tem um lugar') - .1, (a, b) => vanCena(a, b, (Q) => { const { fe } = Q; return (t, k, cm) => { const u = smooth(clamp((t - a) / (b - a))); fe.pose(sentado(soma({ hipL: [80, 0], knL: 40, hipR: [70, 0], knR: 75, shR: [40, 10], elR: 95, lean: 22 * u, headX: 6 }, vivo(t, 2, .2)))); rosto(fe, 'fe', t, 'feliz', { look: [0, 0], smile: .35 });
    move(cm, [GB[0] - .35, 1.45, GB[1] + .7], [GB[0] - .45, 1.42, GB[1] + .55], [FB[0] + .2 * u, 1.3, FB[1]], [FB[0] + .3, 1.15, FB[1]], k); }; })],
  // 353.6 — "E quando o Guilherme pensou no sim, só pensou": close nos olhos que hesitam
  [T.ini(33) - .1, (a, b) => vanCena(a, b, (Q) => { const { gu, fe } = Q; return (t, k, cm) => { rosto(gu, null, t, 'preocupado', { look: [Math.sin(t * 1.3) * .5, -.2] }); const h = gu.headG.getWorldPosition(new THREE.Vector3()); const f = fe.headG.getWorldPosition(new THREE.Vector3()).sub(h); f.y = 0; f.normalize();
    move(cm, [h.x + f.x * .75, h.y + .34, h.z + f.z * .75], [h.x + f.x * .62, h.y + .33, h.z + f.z * .62], [h.x, h.y + .3, h.z], [h.x, h.y + .3, h.z], k); }; }, { fov: 34 })],
  // 357.0 — "o número dele, refletido na janela da van": ele vira o rosto pra janela; no reflexo, o 8
  [T(33, 'o numero') - .1, (a, b) => vanCena(a, b, (Q) => { const { gu } = Q; return (t, k, cm) => { const u = smooth((t - a) / .7); gu.pose(sentado(soma({ headY: -70 * u, shL: [20, 10], shR: [20, -10], elL: 40, elR: 40 }, vivo(t, 1, .3)))); rosto(gu, null, t, 'preocupado', { look: [0, 0] });
    move(cm, [GB[0] - .6, 1.25, GB[1] - .5], [GB[0] - .5, 1.25, GB[1] - .45], [.98, 1.15, .4], [.98, 1.18, .4], k); }; })],
  // 360.0 — "piscou, e virou vinte e dois mil e trezentos": o reflexo gira 8 → 22.300 verde; ele de boca aberta
  [T(33, 'piscou') - .05, (a, b) => vanCena(a, b, (Q) => { const { gu } = Q; return (t, k, cm) => { gu.pose(sentado(soma({ headY: -70, shL: [20, 10], shR: [20, -10], elL: 40, elR: 40 }, vivo(t, 1, .3)))); rosto(gu, null, t, 'surpreso', { look: [0, 0], mouth: { open: .7, round: .6 } });
    move(cm, [GB[0] - .6, 1.27, GB[1] - .5], [GB[0] - .5, 1.27, GB[1] - .42], [.98, 1.2, .4], [.98, 1.22, .4], k); return { bloom: .9 }; }; })],
];
// 363.6 — "dentro de um helicóptero, enquanto o resto da cidade fica": o helicóptero sobe sobre a cidade à noite; lá embaixo, milhões de 8
function heliCidade(a, b) { return cena(a, b, { fov: 48, bg: '#02040E', perto: .5 }, (c) => { c.add(new THREE.AmbientLight('#3A4A90', .6)); const lu = new THREE.DirectionalLight('#8AA0E8', .8); lu.position.set(-10, 30, 10); c.add(lu); c.fog = new THREE.Fog('#05081A', 40, 160);
  const R = (() => { let s = 77; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  for (let i = 0; i < 90; i++) { const w = 4 + R() * 5, h = 6 + R() * 26; const cv = document.createElement('canvas'); cv.width = 32; cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#121830'; x.fillRect(0, 0, 32, 64); for (let a2 = 0; a2 < 3; a2++) for (let b2 = 0; b2 < 8; b2++) { x.fillStyle = R() > .5 ? '#FFD890' : '#1E2440'; x.fillRect(3 + a2 * 10, 3 + b2 * 8, 6, 5); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshToonMaterial({ map: t, emissive: '#FFFFFF', emissiveMap: t, emissiveIntensity: .5 })); m.position.set((i % 10) * 9 - 45 + R() * 3, h / 2, Math.floor(i / 10) * 9 - 60 + R() * 3); c.add(m); }
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshToonMaterial({ color: '#0A0E1E' })); chao.rotation.x = -PI / 2; c.add(chao);
  const oito = L.vagalumes(c, 260, [0, -20, 45], () => '8', { y0: .4, seed: 8, tam: .9 });
  const H0 = FX.helicoptero('#1E2430'); c.add(H0.g); const far = sprite('#FFF0C8', 3, .8); c.add(far);
  return (t, k, cm) => { H0.upd(t); const u = clamp((t - a) / (b - a)); H0.g.position.set(0, lerp(36, 52, u), lerp(8, -6, u)); H0.g.rotation.y = .3; far.position.set(0, H0.g.position.y + .8, H0.g.position.z + 2.2); oito(t, 1, .6);
    move(cm, [14, 48, 26], [10, 56, 18], [0, 38, 6], [0, 10, -20], k); return { ...NOITE_SP, bloom: 1, vig: .75 }; }; }); }

export const BLOCO_C = seq([...BLOCO_RUA, ...BLOCO_PERS, ...BLOCO_ALPHA, ...BLOCO_ESC, ...BLOCO_REC, ...BLOCO_PAUL, ...BLOCO_QUI,
  [T(25, 'capuz') + .25, (a, b) => povCapuz(a, b)], [T(25, 'van') - .1, (a, b) => vanFora(a, b)],
  ...BLOCO_VAN.filter(Boolean), ...BLOCO_TANQUE, ...BLOCO_VAN2, ...BLOCO_PLANOS, ...BLOCO_OFERTA, [T(33, 'dentro de') - .1, (a, b) => heliCidade(a, b)]].sort((x, y) => x[0] - y[0]), T.ini(34));
