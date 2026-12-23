// BLOCO A — o ônibus dos números, o freio de mão, a Bianca, o nove no vidro, o flashback da moto e as regras na Sala do Mapa (linhas 0 a 9).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, clamp, lerp, smooth, easeIO, sprite, seq, move, G, andar, correr, sentado, sentar, ss, treme, ofego,
  numero, alto, soNoReflexo, numeroReflexo, vidro, ONIBUS, MAPA, fmt, semColisao } from './nu_comum.js';
import { onibusDentro, salaCena, holoPessoa, proCeu, blend, senta, mundo, alcanca, naMao } from './nu_base.js';
import * as L from './nu_lugares.js';
import * as E from './nu_elenco.js';
import { T } from './tempo.js';
const PI = Math.PI;
/** Interpola chaves [[u,[x,y,z]]...] (suave). */
export function kp(K, u) { let i = 0; while (i + 1 < K.length && u > K[i + 1][0]) i++; if (i + 1 >= K.length) return K[i][1]; const [u0, a] = K[i], [u1, b] = K[i + 1]; const e = smooth((u - u0) / (u1 - u0)); return a.map((v, j) => lerp(v, b[j], e)); }
/** Ponto de mira na cabeça. */
export const cab = (k, dy = 0) => { k.headG.updateWorldMatrix(true, false); const v = new THREE.Vector3(); k.headG.getWorldPosition(v); return [v.x, v.y + .22 + dy, v.z]; };
const cam1 = (cm, P, Q) => move(cm, P, P, Q, Q, 1);
const O_SEN = L.PISO_ON + .5;

// ================================================================= LADEIRA (ônibus por fora, ponto lotado, Bianca, ambulância)
const T_FREIO = T(4, 'freio'), T_PARA = T(4, 'ponto') + .1;
const V0 = 16.7, ZSTOP = 30, XSTOP = -2.75, DSKID = V0 * (T_PARA - T_FREIO) / 2;
/** Posição do ônibus na ladeira (local da rua): { x, z, yaw, d (metros andados), v }. */
export function busEm(t) {
  if (t < T_FREIO) { const z = ZSTOP - DSKID - V0 * (T_FREIO - t); return { x: -2.2, z, yaw: 0, d: z, v: V0 }; }
  const D = T_PARA - T_FREIO, tau = Math.min(t - T_FREIO, D), s = V0 * tau - V0 * tau * tau / (2 * D); const u = tau / D;
  const yaw = Math.sin(Math.PI * Math.min(1, u * 1.15)) * .42 * (1 - u * .3); return { x: lerp(-2.2, XSTOP, smooth(u)), z: ZSTOP - DSKID + s, yaw: u >= 1 ? 0 : yaw, d: ZSTOP - DSKID + s, v: V0 * (1 - u) };
}
/** Cena na ladeira. fn(Q) → U. Q = { R, O, gente[], bi (Bianca), NB, N[], amb, c, e, w(x,y,z) }. */
function ladeiraCena(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 44, bg: '#9AD0F0', perto: .5 }, (c) => {
    const R = L.ladeira(c); const O = L.onibus875(c); R.g.add(O.B);
    const va = ator(c, E.VALDIR, -.7, O.U.F + 1.15, PI); O.B.add(va.root); sentar(va, -.7, O.U.F + 1.15, PI, O.SENTA); va.noChao = true;
    const ppl = [[E.SENHORA, -.6, 0], [E.MENINO_FONE, .98, 1], [E.GENTE(3), -.98, 2], [E.GENTE(6), -.6, 4]].map(([d, x, i]) => { const z = O.assento(i, x > 0 ? 1 : -1)[1]; const k = ator(c, d, x, z, PI); O.B.add(k.root); sentar(k, x, z, PI, O.SENTA); k.noChao = true; return k; });
    const gente = []; const N = []; const pos = [[-5.6, 31.0], [-6.3, 32.0], [-5.9, 31.7], [-6.5, 36.6], [-6.2, 37.6], [-6.6, 38.7], [-6.4, 39.0], [-6.4, 30.1]];
    if (o.gente !== false) pos.forEach(([x, z], i) => { const k = ator(c, E.GENTE(i + 30), x, z, PI / 2 + (i % 3 - 1) * .3); R.g.add(k.root); gente.push(k); N.push(numero(c, k, [[0, alto(i + 40)]])); });
    let bi = null, NB = null; if (o.bianca !== false) { bi = ator(c, E.BIANCA, -5.5, 34.8, PI / 2); R.g.add(bi.root); NB = numero(c, bi, [[0, 0], [T(4, 'girou'), 21308]], { giro: T(4, 'oito') - T(4, 'girou') + .2 }); }
    const NV = numero(c, va, [[0, 0]]);
    let amb = null; if (o.amb) { amb = L.ambulancia(); amb.position.set(-2.8, 0, 44); R.g.add(amb); }
    const fum = []; for (let i = 0; i < 26; i++) { const s = sprite('#F4F4F4', 1, 0, false); R.g.add(s); fum.push(s); } const fa = []; for (let i = 0; i < 14; i++) { const s = sprite('#FFB040', .18, 0); R.g.add(s); fa.push(s); }
    semColisao(bi ? [...gente, bi] : gente, R.g);
    const Q = { R, O, va, ppl, gente, bi, NB, N, NV, amb, c, e: {}, w: R.w };
    const U = fn(Q);
    return (t, k, cm, u) => { const B = busEm(t); O.B.position.set(B.x, 0, B.z); O.B.rotation.y = PI + B.yaw; O.g.anda(t, B.d, 1); O.balanca(t, B.v > .5 ? 1.5 : .3);
      va.pose(senta(t, 2, { lean: 34, headX: 30, shL: [40, 10], shR: [40, 10], elL: 40, elR: 40 })); rosto(va, null, t, 'sono', { blink: 1 });
      ppl.forEach((p, i) => { p.pose(senta(t, i, { shL: [74, 22], elL: 55, shR: [74, 22], elR: 55, lean: -10 })); rosto(p, null, t, 'medo', { mouth: { open: .7, round: .6 } }); });
      gente.forEach((p, i) => { const pq = t > T_PARA - 1.2 && t < T_PARA + 1.5 ? 1 : 0; p.pose(soma(pq ? { lean: -10, shL: [60, 30], shR: [60, 30], elL: 80, elR: 80, headX: -8 } : (i % 3 === 0 ? G.celular : i % 3 === 1 ? G.bracoCruzado : {}), vivo(t, i, 1))); rosto(p, null, t, pq ? 'medo' : 'neutro'); });
      if (bi && !Q.biLivre) { bi.pose(soma({ shL: [8, 6], shR: [8, 6], elL: 25, elR: 25 }, vivo(t, 5, .7))); rosto(bi, null, t, 'neutro', { look: [0, .1] }); }
      fum.forEach((s, i) => { const ag = (i / fum.length) * 1.6; const tt = t - ag; const on = tt > T_FREIO && tt < T_PARA + .2; const P = busEm(tt); const lado = i % 2 ? 1 : -1; const cx = P.x + Math.sin(P.yaw) * 3.4 + lado * 1.1 * Math.cos(P.yaw), cz = P.z - Math.cos(P.yaw) * 3.4;
        s.position.set(cx + Math.sin(i * 7) * .3 * ag, .4 + ag * .9, cz); s.scale.setScalar(.8 + ag * 2.2); s.material.opacity = on ? .55 * (1 - ag / 1.6) : 0; });
      fa.forEach((s, i) => { const on = t > T_FREIO && t < T_PARA - .3; const P = busEm(t); const lado = i % 2 ? 1 : -1; s.position.set(P.x + lado * 1.15 + Math.sin(t * 40 + i) * .3, .15 + Math.abs(Math.sin(t * 31 + i * 2)) * .4, P.z + 2.5 + Math.cos(t * 37 + i) * .6 - (i % 3) * .3); s.material.opacity = on ? .9 * Math.abs(Math.sin(t * 50 + i)) : 0; });
      if (amb) amb.pisca(t);
      const r = U(t, k, cm, u) || {}; N.forEach((n) => n.upd(t)); if (NB) NB.upd(t); NV.upd(t); return { ...ONIBUS, ...r }; }; }); }
const PORTA = [-3.55, 35.25];

// ================================================================= FLASHBACK DA MOTO (sem capacete, rindo)
function motoFlash(a, b) { return cena(a, b, { fov: 40, bg: '#9AD0F0', perto: .5 }, (c) => {
  const R = L.ruaManha(c, { seed: 61, hora: 'dia' }); const M = L.motoEntrega('#2A2A30'); c.add(M.g); M.g.rotation.y = PI; M.g.position.set(-2.2, 0, 0);
  const g = ator(c, E.GU, -2.2, .22, PI); g.noChao = true;
  return (t, k, cm) => { R.g.position.z = 14 * (t - a); M.roda(R.g.position.z); g.place(-2.2, .22, .34, PI);
    const p = { hipL: [70, 12], hipR: [70, 12], knL: 85, knR: 85, lean: 14, headX: -12 + Math.sin(t * 9) * 4, bob: Math.sin(t * 20) * .006 }; g.pose(p); const p1 = alcanca(g, 'L', mundo(M.guidao, [-.33, 0, 0]), p); alcanca(g, 'R', mundo(M.guidao, [.33, 0, 0]), p1);
    rosto(g, null, t, 'rindo', { mouth: { open: .8, smile: 1 } });
    move(cm, [1.2, 1.3, -3.2], [.9, 1.25, -2.4], [-2.2, 1.35, .1], [-2.2, 1.3, .1], k); return { tint: '#FFF0C8', sat: 1.6, bloom: .6, bloomT: .7, vig: .5, exposure: 1.1 }; }; }); }

// ================================================================= REGRAS NA SALA DO MAPA
/** Relógio holográfico (ponteiros: set(h, m)). */
function holoRelogio(r = 1) { const g = new THREE.Group(); const an = new THREE.Mesh(new THREE.TorusGeometry(r, .03, 6, 64), L.basic('#4AE0FF')); g.add(an); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; const tk = new THREE.Mesh(new THREE.BoxGeometry(.04, i % 3 ? .1 : .2, .02), L.basic('#8AF0FF')); tk.position.set(Math.sin(a) * r * .86, Math.cos(a) * r * .86, 0); tk.rotation.z = -a; g.add(tk); }
  const fundo = new THREE.Mesh(new THREE.CircleGeometry(r, 48), L.holoM('#1A6AC8', .2)); g.add(fundo); const ph = new THREE.Group(), pm = new THREE.Group(); g.add(ph, pm);
  const mh = new THREE.Mesh(new THREE.BoxGeometry(.06, r * .5, .02), L.basic('#FFFFFF')); mh.position.set(0, r * .25, .02); ph.add(mh); const mm = new THREE.Mesh(new THREE.BoxGeometry(.04, r * .8, .02), L.basic('#FF4A4A')); mm.position.set(0, r * .4, .03); pm.add(mm);
  g.set = (h, m) => { pm.rotation.z = -m / 60 * PI * 2; ph.rotation.z = -(h + m / 60) / 12 * PI * 2; }; g.fundo = fundo; return g; }

/** Regra 3: mesa com a estrada em Y; ônibus e menina em miniatura. toca: o Guilherme toca o caminho da direita. */
function regra3(Q, a, toca) { const c = Q.c, y = Q.S.topo + .02; const tA = T(8, 'a menina'), tB = T(8, 'provou'), tT = T(8, 'muda', 1);
  const faixa = (p0, p1) => { const dx = p1[0] - p0[0], dz = p1[2] - p0[2], l = Math.hypot(dx, dz); const m = new THREE.Mesh(new THREE.PlaneGeometry(.16, l), L.basic('#4AE0FF', .75, true)); m.rotation.set(-PI / 2, 0, Math.atan2(dx, dz) + PI); m.position.set((p0[0] + p1[0]) / 2, y, (p0[2] + p1[2]) / 2); m.material.color.set('#4AE0FF'); c.add(m); return m; };
  const tronco = faixa([0, y, 1.1], [0, y, 0]), esq = faixa([0, y, 0], [-.7, y, -.9]), dir = faixa([0, y, 0], [.7, y, -.9]);
  const glow = []; for (let i = 0; i < 8; i++) { const s = sprite('#5AFF8A', .22, 0); s.position.set(.7 * i / 7, y + .02, -.9 * i / 7); c.add(s); glow.push(s); }
  const bus = (cor) => { const b = L.holoCaixa(.14, .1, .34, cor, .3); b.position.y = y + .05; c.add(b); return b; }; const bA = bus('#4AE0FF'), bB = bus('#4AE0FF');
  const menina = (x, z, K) => { const h = holoPessoa(c, x, z, x < 0 ? .5 : -.5, K, { escala: .3, h: .09 }); h.k.noChao = true; return h; };
  const mA = menina(-.82, -1.0, [[0, 0]]), mB = menina(.82, -1.0, [[0, 0], [tB, 21308]]);
  const xA = sprite('#FF3A3A', .5, 0); xA.position.set(-.75, y + .1, -.95); c.add(xA);
  return (t, k, cm) => { const u0 = clamp((t - a) / 1.2); const ua = clamp((t - tA) / 1.4);
    const pb = (b, lado) => { if (t < tA) { b.position.set(0, y + .05, lerp(1.0, .1, u0)); b.rotation.y = 0; } else { const ux = lado < 0 ? ua : ua * .82; b.position.set(lado * .62 * ux, y + .05, lerp(.1, -.8, ux)); b.rotation.y = lado * -.66; } };
    pb(bA, -1); pb(bB, 1); bA.cor(t > tA + 1.3 ? '#FF3A3A' : '#4AE0FF'); xA.material.opacity = t > tA + 1.3 ? .7 + .3 * Math.sin(t * 9) : 0;
    [mA, mB].forEach((m, i) => { m.k.root.position.y = Q.S.topo; m.k.pose(vivo(t, i + 4, .5)); rosto(m.k, null, t, 'neutro'); m.N.upd(t); });
    const bri = toca ? smooth((t - (tT - .3)) / .5) : 0; glow.forEach((s, i) => { s.material.opacity = bri * (.6 + .4 * Math.sin(t * 6 + i)); }); dir.material.color.set(bri > .2 ? '#7AFF9A' : '#4AE0FF');
    const g = Q.gu; if (toca) { const p = soma({ lean: 16, headX: 22 }, vivo(t, 1, .4)); g.pose(p); const e = smooth((t - a - .3) / .9); alcanca(g, 'R', [lerp(.45, .38, e), lerp(y + .4, y + .05, e), lerp(.8, -.45, e)], p); rosto(g, null, t, 'determinado', { look: [0, -.6] });
      move(cm, [1.6, 2.1, 1.6], [1.45, 2.0, 1.2], [.3, 1.0, -.3], [.35, 1.0, -.4], k); }
    else { g.pose(soma({ lean: 10, headX: 18, shL: [20, 10], shR: [20, 10] }, vivo(t, 1, .5))); rosto(g, null, t, 'curioso', { look: [0, -.6] }); move(cm, [-1.3, 2.2, 1.9], [-1.0, 2.05, 1.6], [0, .95, -.2], [0, .95, -.3], k); } }; }

/** Guilherme parado no corredor (reflexo/fala). */
const guPe = (Q, x, z, ry) => { Q.gu.place(x, z, L.PISO_ON, ry); };

export const BLOCO_A = seq([
  // 0:00 — o ônibus de fora; a câmera entra pela janela e desliza pelo corredor por cima das cabeças (título na camada de tela)
  [0, (a, b) => onibusDentro(a, b, (Q) => (t, k, cm) => {
    const zE = Q.O.assento(6, 1)[1]; const kk = [[0, [5.6, 1.95, zE + .4]], [.3, [2.6, 1.9, zE]], [.46, [.9, 2.0, zE]], [.62, [.1, 2.2, zE + .3]], [1, [0, 2.2, -.9]]];
    const qq = [[0, [0, 1.6, zE - 1.2]], [.3, [0, 1.6, zE - .9]], [.46, [-.4, 1.6, zE - 3.3]], [.62, [-.1, 1.6, -2.2]], [1, [-.35, 1.5, -3.6]]];
    cam1(cm, kp(kk, k), kp(qq, k)); }, { v: 9, fov: 46 })],
  // 8.6 — a senhora do tricô, 11.040
  [T(0, 'a senhora'), (a, b) => onibusDentro(a, b, (Q) => (t, k, cm) => { move(cm, [.3, 1.95, -4.4], [.32, 1.9, -4.15], [-.55, 1.88, -3.1], [-.58, 1.86, -3.1], k); }, { v: 9 })],
  // 11.5 — o menino de fone, 22.000
  [T(0, 'o menino'), (a, b) => onibusDentro(a, b, (Q) => (t, k, cm) => { move(cm, [.05, 1.98, -3.35], [.12, 1.94, -3.1], [.95, 1.98, -2.0], [.97, 1.96, -2.02], k); }, { v: 9 })],
  // 13.3 — por cima do ombro do seu Valdir: zero
  [T(0, 'e o motorista'), (a, b) => onibusDentro(a, b, (Q) => (t, k, cm) => { move(cm, [-.05, 2.15, -3.55], [-.2, 2.08, -3.85], [-.75, 1.8, -5.6], [-.72, 1.78, -5.5], k); }, { v: 9 })],
  // 16.0 — "Por que o dele tá zero?" (se inclina e segura a barrinha amarela do banco da frente)
  [T(1, 'por') - .1, (a, b) => onibusDentro(a, b, (Q) => (t, k, cm) => { const g = Q.gu; const bar = Q.w([.62, L.PISO_ON + 1.1, Q.ZG - 1.08 + .25]); const p = senta(t, 1, { lean: 12 + 10 * smooth(k * 3), headX: -8, shL: [30, 6], elL: 70 }); g.pose(p); alcanca(g, 'R', bar, p); rosto(g, 'gu', t, 'surpreso', { look: [-.6, .15] });
    move(cm, [.05, 1.62, -1.55], [.1, 1.58, -1.25], [.55, 1.55, Q.ZG], [.56, 1.52, Q.ZG], k); }, { v: 9 })],
  // 17.6 — ninguém mais via: a câmera gira em volta dele, os outros normais
  [T.ini(2), (a, b) => onibusDentro(a, b, (Q) => (t, k, cm) => { const c0 = [.58, 1.55, Q.ZG]; const ang = lerp(-.3, 4.6, easeIO(k)); cam1(cm, [.45 + Math.sin(ang) * .68, 2.3, c0[2] + Math.cos(ang) * .9], c0);
    const g = Q.gu; g.pose(senta(t, 1, { lean: 4, headY: Math.sin(t * 1.3) * 30, shL: [30, 6], shR: [30, 6], elL: 70, elR: 70 })); rosto(g, null, t, 'preocupado', { look: [Math.sin(t * 1.3) * .8, .1] }); }, { v: 9 })],
  // 20.3 — Guilherme, 19 anos, entregador (perfil, a mochila no colo)
  [T(2, 'o guilherme'), (a, b) => onibusDentro(a, b, (Q) => (t, k, cm) => { const g = Q.gu; g.pose(senta(t, 1, { shL: [34, 8], shR: [34, 8], elL: 72, elR: 72, headY: -12, lean: 6 })); rosto(g, null, t, 'preocupado', { look: [-.5, .1] });
    move(cm, [-.28, 1.55, -.85], [-.2, 1.5, -.6], [.58, 1.45, Q.ZG], [.58, 1.42, Q.ZG], k); }, { v: 9 })],
  // 23.2 — levantou do banco: deixa a mochila no banco (ela fica lá)
  [T(2, 'levantou'), (a, b) => onibusDentro(a, b, (Q) => { const z0 = Q.ZG; return (t, k, cm) => { const g = Q.gu; const u1 = clamp((t - a) / 1.0), u2 = clamp((t - a - 1.0) / .9);
    const sent = senta(t, 1, { shL: [40, 6], shR: [40, 6], elL: 60, elR: 60, lean: 10 }), pe = soma({ lean: 12 - 6 * u2, shL: [60, 10], shR: [60, 10], elL: 30, elR: 30, headX: 10 }, vivo(t, 1, .4));
    const y = lerp(O_SEN - .28 * .95, L.PISO_ON, smooth(u1)); g.place(lerp(.58, .22, smooth(u1)) - .14 * smooth(u2), lerp(z0, z0 - .34, smooth(u1)), y, PI); const pp = blend(sent, pe, u1); g.pose(pp);
    const mp = [lerp(.58, .62, smooth(u2)), lerp(O_SEN + .1, O_SEN + .02, smooth(u2)) + Math.sin(PI * u2) * .15, lerp(z0 - .3, z0 + .02, smooth(u2))]; Q.moch.position.set(...mp);
    if (u2 < 1) { const p1 = alcanca(g, 'L', Q.w([mp[0] + .16, mp[1] + .35, mp[2]]), pp); alcanca(g, 'R', Q.w([mp[0] - .16, mp[1] + .35, mp[2]]), p1); }
    rosto(g, null, t, 'preocupado', { look: [-.4, .2] }); move(cm, [-.25, 1.85, z0 - 2.1], [-.28, 1.9, z0 - 1.9], [.45, 1.3, z0], [.4, 1.5, z0 - .1], k); }; }, { v: 10 })],
  // 25.5 — seu Valdir leva a mão no peito e cai por cima do volante
  [T(2, 'levou') - .1, (a, b) => onibusDentro(a, b, (Q) => { Q.livre = ['va']; return (t, k, cm) => { const va = Q.va; const cai = smooth((t - T(2, 'caiu')) / .9);
    const p = senta(t, 3, { lean: 6 + 32 * cai, headX: 24 * cai, headZ: 8 * cai }); va.pose(p); const V = Q.O.U.volante; const p1 = alcanca(va, 'L', mundo(V, [-.22, .1, 0]), p);
    if (t > T(2, 'levou')) alcanca(va, 'R', mundo(va.torsoG, [-.05, .3, .2]), p1); else alcanca(va, 'R', mundo(V, [.22, .1, 0]), p1);
    rosto(va, null, t, cai > .3 ? 'sono' : 'medo', cai > .3 ? { blink: 1 } : { mouth: { open: .5, round: .5 }, brow: -.4 });
    move(cm, [.15, 1.78, -5.5], [.05, 1.72, -5.42], [-.7, 1.62, -4.9], [-.7, 1.5, -4.85], k); }; }, { v: 12 })],
  // 28.1 — por fora: ladeira abaixo a sessenta por hora (rodas girando)
  [T(2, 'o ônibus'), (a, b) => ladeiraCena(a, b, (Q) => (t, k, cm) => { const B = busEm(t); cam1(cm, Q.w(B.x + lerp(6.5, 5.2, k), lerp(.9, 1.4, k), B.z + lerp(9, 4, k)), Q.w(B.x, 1.1, B.z + lerp(3, -1, k))); return { blur: .25 }; })],
  // 31.0 — lá embaixo, o ponto lotado (a câmera no ponto, o ônibus vindo)
  [T(2, 'direto'), (a, b) => ladeiraCena(a, b, (Q) => (t, k, cm) => { move(cm, Q.w(-2.0, 1.7, 46), Q.w(-2.4, 1.6, 44), Q.w(-5, 1.6, 32), Q.w(-2.5, 3.5, -10), k); })],
  // 32.8 — "Segura, segura!": ele corre pelo corredor segurando nas barras
  [T.ini(3) - .1, (a, b) => onibusDentro(a, b, (Q) => { Q.livre = ['va']; Q.e.emo = 'medo'; return (t, k, cm) => { const g = Q.gu; const u1 = clamp((t - a) / 1.6); const z = lerp(Q.ZG - .3, -3.7, u1); guPe(Q, .08, z, PI);
    const lado = Math.floor(t * 2.4 * 2) % 2; const p = soma(correr(t, 2.4, .8), { lean: 10, headX: -6 }); g.pose(p); alcanca(g, lado ? 'R' : 'L', Q.w([lado ? .42 : -.42, 2.33, z - .45]), p); rosto(g, 'gu', t, 'medo');
    const va = Q.va; va.pose(senta(t, 2, { lean: 34, headX: 30 })); rosto(va, null, t, 'sono', { blink: 1 });
    move(cm, [.1, 2.1, -4.95], [.05, 2.05, -4.75], [.08, 1.75, Q.ZG - .5], [.08, 1.75, -3.2], k); return { blur: .15 }; }; }, { v: 16 })],
  // 34.5 — as DUAS mãos fecham na alavanca e puxam
  [T.ini(4), (a, b) => onibusDentro(a, b, (Q) => { Q.livre = ['va']; Q.e.emo = 'medo'; return (t, k, cm) => { const g = Q.gu; guPe(Q, .02, -4.45, -PI * .82); const u = smooth((t - T(4, 'freio')) / .9); Q.O.freio(u);
    const pu = Q.O.puxador(); const p = soma({ lean: 18 - 22 * u, knL: 20, knR: 20, headX: 10 }, treme(t, .6)); g.pose(p); const p1 = alcanca(g, 'R', [pu[0] + .03, pu[1] + .03, pu[2]], p); alcanca(g, 'L', [pu[0] - .02, pu[1] - .05, pu[2]], p1);
    rosto(g, null, t, 'bravo', { mouth: { open: .15, smile: -.4 }, brow: -.6 }); const va = Q.va; va.pose(senta(t, 2, { lean: 34, headX: 30 })); rosto(va, null, t, 'sono', { blink: 1 });
    move(cm, [.05, 1.68, -5.35], [-.02, 1.64, -5.3], [-.25, 1.15, -4.85], [-.2, 1.3, -4.7], k); return { blur: .1 }; }; }, { v: 14 })],
  // 36.4 — de cima: o ônibus arrastando de lado, fumaça dos pneus
  [T(4, 'o ônibus'), (a, b) => ladeiraCena(a, b, (Q) => (t, k, cm) => { const B = busEm(t); cam1(cm, Q.w(B.x + 9, 15, B.z - 3 + 4 * k), Q.w(B.x, 0, B.z + 2)); })],
  // 37.9 — câmera baixa no ponto: para a meio metro
  [T(4, 'parou'), (a, b) => ladeiraCena(a, b, (Q) => (t, k, cm) => { move(cm, Q.w(-4.25, .4, 43.5), Q.w(-4.3, .45, 43.0), Q.w(-3.4, 1.2, 30), Q.w(-3.8, 1.3, 31), k); })],
  // 39.6 — uma menina de mochila roxa com um zero em cima da cabeça
  [T(4, 'onde'), (a, b) => ladeiraCena(a, b, (Q) => (t, k, cm) => { move(cm, Q.w(-4.9, 1.75, 41.0), Q.w(-5.0, 1.72, 39.4), Q.w(-5.5, 1.6, 34.8), Q.w(-5.5, 1.75, 34.8), k); })],
  // 43.7 — a porta abre e ele aparece (por cima do ombro dela)
  [T(4, 'e na frente'), (a, b) => ladeiraCena(a, b, (Q) => { const g = ator(Q.c, E.GU_SEM, 0, 0, 0); Q.O.B.add(g.root); g.noChao = true; return (t, k, cm) => { Q.O.U.abre(smooth((t - a) / .7)); g.place(.85, -5.25, L.PISO_ON, PI / 2); g.pose(soma(ofego(t, .7), { shR: [40, 10], elR: 40 })); rosto(g, null, t, 'surpreso', { look: [0, -.1] });
    move(cm, Q.w(-6.6, 1.65, 33.6), Q.w(-6.5, 1.62, 33.9), Q.w(-3.6, 1.75, 35.2), Q.w(-3.6, 1.8, 35.25), k); }; })],
  // 46.0 — o zero dela gira como placar e vira 21.308
  [T(4, 'o zero dela') - .3, (a, b) => ladeiraCena(a, b, (Q) => (t, k, cm) => { rosto(Q.bi, null, t, 'neutro', { look: [.3, .2] }); move(cm, Q.w(-4.25, 1.9, 33.2), Q.w(-4.35, 1.92, 33.5), Q.w(-5.5, 1.95, 34.8), Q.w(-5.5, 2.05, 34.8), k); })],
  // 50.0 — ele desce do ônibus e para na frente dela (câmera lenta)
  [T(4, 'e aí') - .1, (a, b) => ladeiraCena(a, b, (Q) => { const g = ator(Q.c, E.GU_SEM, PORTA[0], PORTA[1], -PI / 2); Q.R.g.add(g.root); g.noChao = true; return (t, k, cm) => { Q.O.U.abre(1); const u = clamp((t - a) / 2.6); const x = lerp(PORTA[0], -4.85, smooth(u)); const y = u < .45 ? L.PISO_ON : lerp(L.PISO_ON, .16, smooth((u - .45) / .3));
    g.place(x, lerp(PORTA[1], 35.0, u), y, -PI / 2); g.pose(u < 1 ? soma(andar(t * .55, { amp: .7 }), { lean: 4 }) : soma(ofego(t, .5), vivo(t, 1, .5))); rosto(g, null, t, 'surpreso', { look: [0, -.1] });
    move(cm, Q.w(-5.6, 1.6, 37.4), Q.w(-5.7, 1.6, 37.0), Q.w(-4.2, 1.5, 35.1), Q.w(-5.3, 1.55, 35.0), k); }; })],
  // 54.8 — ela olha pra CIMA da cabeça dele, sorri, vira e some no meio do povo
  [T(4, 'olhou', 2) - .1, (a, b) => ladeiraCena(a, b, (Q) => { const g = ator(Q.c, E.GU_SEM, -4.85, 35.0, -PI / 2); Q.R.g.add(g.root); g.noChao = true; Q.biLivre = true; return (t, k, cm) => { Q.O.U.abre(1); g.place(-4.85, 35.0, .16, -PI / 2); g.pose(soma(ofego(t, .4), vivo(t, 1, .5))); rosto(g, null, t, 'surpreso', { look: [0, 0] });
    const bi = Q.bi; const tv = T(4, 'e sumiu') - .3; const u = clamp((t - tv) / 2.4); const ang = PI / 2 - PI / 2 * smooth(clamp((t - tv) / .6)); bi.place(lerp(-5.5, -5.35, u), lerp(34.8, 41.5, u), .16, ang);
    bi.pose(u > 0 ? andar(t, { amp: .8 }) : soma({ shL: [8, 6], shR: [8, 6], elL: 25, elR: 25 }, vivo(t, 5, .5))); rosto(bi, null, t, t > T(4, 'sorriu') ? 'feliz' : 'neutro', { look: [0, .85], smile: t > T(4, 'sorriu') ? .7 : .2 });
    move(cm, Q.w(-4.35, 1.75, 33.0), Q.w(-4.3, 1.8, 32.8), Q.w(-5.5, 1.7, 34.9), Q.w(-6.4, 1.6, 36.2), k); }; })],
  // 59.5 — o seu Valdir não levantou: maca, ambulância, as portas fecham e o zero some atrás delas
  [T(4, 'o seu') - .1, (a, b) => ladeiraCena(a, b, (Q) => { Q.va.root.visible = false; Q.NV.vis = false; const M = new THREE.Group(); Q.R.g.add(M); const tampo = new THREE.Mesh(new THREE.BoxGeometry(.6, .08, 1.9), new THREE.MeshToonMaterial({ color: '#E8E8EC' })); tampo.position.y = .9; M.add(tampo);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .85, 8), new THREE.MeshToonMaterial({ color: '#8A9098' })); p.position.set(s * .25, .45, 0); M.add(p); }
    const v = ator(Q.c, E.VALDIR, 0, 0, 0); M.add(v.root); v.noChao = true; v.root.rotation.set(-PI / 2, 0, 0); v.root.position.set(0, 1.12, .85); v.sombra.visible = false; const NV = numero(Q.c, v, [[0, 0]], { h: .14, dy: .5 });
    const so = [0, 1].map((i) => { const s = ator(Q.c, E.SOCORRISTA(i), 0, 0, 0); Q.R.g.add(s.root); return s; });
    return (t, k, cm) => { const u = clamp((t - a) / 2.9); const z = lerp(36.5, 42.6, smooth(u)); M.position.set(-2.8, 0, z); M.rotation.y = PI; Q.amb.portas(1 - smooth((t - T(4, 'fechar')) / .55));
      const sai = smooth((t - a - 2.9) / .7); so.forEach((s, i) => { s.place(-2.8 + (i ? 1 : -1) * (.72 + .75 * sai), Math.min(z - 1.15, 40.6) - 1.3 * sai, 0, sai > 0 && sai < 1 ? (i ? 1 : -1) * 2.4 : 0); if (u < 1 || (sai > 0 && sai < 1)) s.pose(soma(andar(t, { amp: .6 }), { shL: [60, 6], shR: [60, 6], elL: 30, elR: 30, lean: 8 })); else s.pose(soma({ shR: [80, 10], elR: 20 }, vivo(t, i, .5))); rosto(s, null, t, 'preocupado'); });
      v.pose({ shL: [0, 4], shR: [0, 4] }); rosto(v, null, t, 'sono', { blink: 1 }); NV.upd(t);
      move(cm, Q.w(1.2, 1.8, 35.5), Q.w(.6, 1.75, 36.5), Q.w(-2.8, 1.5, 41), Q.w(-2.8, 1.4, 42.5), k); }; }, { amb: true, bianca: false })],
  // 64.2 — no vidro escuro do ônibus, o próprio reflexo... e em cima da cabeça dele: NOVE (só no reflexo)
  [T(4, 'e no vidro') - .1, (a, b) => onibusDentro(a, b, (Q) => { Q.e.balanca = .15; return (t, k, cm) => { const g = Q.gu; guPe(Q, -.25, 1.55, -PI / 2); const t9 = T(4, 'nove');
    const mao = smooth((t - t9 - .3) / .5); g.pose(soma(ofego(t, .6 * (1 - mao * .5)), { shR: [160 * mao, 10], elR: 40 * mao, headX: -6 * mao })); rosto(g, null, t, t > t9 ? 'medo' : 'preocupado', { look: [0, t > t9 ? .6 : 0], mouth: t > t9 ? { open: .5, round: .7 } : undefined });
    move(cm, [.45, 2.05, 2.35], [.2, 2.02, 1.95], [-1.2, 2.0, 1.5], [-1.2, 2.08, 1.5], k); }; }, { v: 0, reflexo: [[0, ' '], [T(4, 'nove') - .05, 9]], reflexoH: .3, sem: ['p4'], mochila: false })],
  // 70.2 — "Nove dias? Eu não fumo, eu nem ando de moto sem capacete" (conta nos dedos; o reflexo com o 9 do lado)
  [T.ini(5), (a, b) => onibusDentro(a, b, (Q) => { Q.e.balanca = .15; return (t, k, cm) => { const g = Q.gu; guPe(Q, -.3, 1.75, PI * .9); const c = Math.floor((t - a) * 3) % 4;
    g.pose(soma({ shL: [62, 10], elL: 80, shR: [56 + c * 6, -6], elR: 70 + (c % 2) * 14, headX: 6, lean: 3 }, vivo(t, 1, .8))); rosto(g, 'gu', t, 'medo', { look: [0, -.2] });
    move(cm, [.35, 1.95, -.2], [.25, 1.9, .15], [-.4, 1.85, 1.75], [-.45, 1.85, 1.75], k); }; }, { v: 0, reflexo: [[0, 9]], reflexoH: .3, sem: ['p4'], mochila: false })],
  // 74.7 — flashback: de moto, sem capacete, cabelo ao vento, rindo
  [T.ini(6) - .05, (a, b) => motoFlash(a, b)],
  // 76.4 — "Uma vez, narrador, foi uma vez!" (olha pra cima-esquerda e aponta pro céu)
  [T.ini(7) - .1, (a, b) => onibusDentro(a, b, (Q) => { Q.e.balanca = .15; return (t, k, cm) => { const g = Q.gu; guPe(Q, -.3, 1.75, PI * .9); g.pose(soma(proCeu(t), { shR: [150 + Math.sin(t * 8) * 8, -14] })); rosto(g, 'gu', t, 'bravo', { look: [-.6, .8] });
    move(cm, [.3, 1.95, -1.5], [.25, 1.9, -1.2], [-.35, 2.05, 1.75], [-.38, 2.2, 1.75], k); }; }, { v: 0, sem: ['p4'], mochila: false })],
  // 79.4 — o reflexo vira água e ele cai pra dentro da SALA DO MAPA
  [T.ini(8) - .1, (a, b) => salaCena(a, b, (Q) => { const tp = a + .75; const an = L.anelPouso(Q.c, 0, .3, tp); return (t, k, cm) => { const g = Q.gu; const y = t < tp ? 3.6 * (1 - ((t - a) / .75) ** 2) : 0; const ag = t > tp ? smooth(1 - Math.abs(t - tp - .15) / .3) : 0; g.place(0, .3, Math.max(0, y), 0);
    g.pose(t < tp ? { shL: [140, 40], shR: [140, 40], elL: 20, elR: 20, knL: 40, knR: 20, hipL: [30, 8], hipR: [10, 8] } : soma({ bob: -.22 * ag, knL: 60 * ag, knR: 60 * ag, hipL: [50 * ag, 6], hipR: [50 * ag, 6], lean: 14 * ag, shL: [40, 30], shR: [40, 30] }, vivo(t, 1, .6))); rosto(g, null, t, 'surpreso', { look: [Math.sin(t * 2) * .6, .3] }); an(t);
    move(cm, [2.6, 1.0, 5.2], [2.1, 1.25, 4.4], [0, 1.4, .3], [0, 1.1, .3], k); }; }, { mesa: false, gu: [0, .3, 0] })],
  // 81.4 — REGRA 1: o número conta dias (três sóis nascem e se põem: 3 → 2 → 1)
  [T(8, 'o número') - .6, (a, b) => salaCena(a, b, (Q) => { const H = holoPessoa(Q.c, 0, 0, 0, [[0, 3], [a + .85, 2], [a + 1.55, 1]], { h: .34 }); const sol = sprite('#FFD040', 1.6, .9); Q.c.add(sol); const nucleo = sprite('#FFFFFF', .6, .9); Q.c.add(nucleo);
    Q.c.add(L.holoLinha([[-4, .02, -3], [4, .02, -3]], '#4AE0FF')); return (t, k, cm) => { const f = ((t - a) / .72) % 1; const ang = f * PI; const p = [-3.2 * Math.cos(ang), Math.sin(ang) * 2.8, -3]; sol.position.set(...p); nucleo.position.set(...p); sol.material.opacity = Math.sin(ang) * .9; nucleo.material.opacity = Math.sin(ang);
      H.k.pose(vivo(t, 3, .6)); rosto(H.k, null, t, 'neutro'); H.N.upd(t); const g = Q.gu; g.pose(soma(G.bracoCruzado, vivo(t, 1, .6))); rosto(g, null, t, 'curioso', { look: [-.4, .2] });
      move(cm, [.3, 1.6, 3.6], [.5, 1.55, 3.1], [0, 1.6, -.5], [0, 1.6, -.5], k); }; }, { mesa: false, gu: [2.0, 1.2, -PI / 2 - .3] })],
  // 83.5 — REGRA 2: meia-noite, todo mundo perde um (relógio gigante + prédio de 20 janelas girando junto)
  [T(8, 'à') - .05, (a, b) => salaCena(a, b, (Q) => { const r = holoRelogio(1.1); r.position.set(-1.9, 2.1, -1.8); Q.c.add(r); const pr = L.holoCaixa(1.7, 2.6, .5); pr.position.set(1.3, 1.3, -1.6); Q.c.add(pr); const t0 = T(8, 'perde');
    const NS = []; for (let i = 0; i < 20; i++) { const cx = 1.3 - .6 + (i % 4) * .4, cy = .3 + Math.floor(i / 4) * .5; const jan = new THREE.Mesh(new THREE.PlaneGeometry(.28, .3), L.holoM('#FFE08A', .35)); jan.position.set(cx, cy, -1.34); Q.c.add(jan); const v = alto(i + 70); NS.push(numero(Q.c, null, [[0, v], [t0, v - 1]], { h: .075, alvo: () => [cx, cy + .2, -1.3], giro: .8 })); }
    return (t, k, cm) => { const m = lerp(57.5, 60, clamp((t - a) / (t0 - a))); if (m >= 60) r.set(12, 0); else r.set(11, m); r.fundo.material.opacity = t > t0 ? .2 + .3 * Math.exp(-(t - t0) * 3) : .2; NS.forEach((n) => n.upd(t));
      const g = Q.gu; g.pose(soma({ shR: [70, 10], elR: 20 }, vivo(t, 1, .6))); rosto(g, null, t, 'surpreso', { look: [.2, .4] }); move(cm, [0, 1.5, 4.3], [.25, 1.6, 3.7], [0, 1.5, -1.5], [0, 1.6, -1.6], k); }; }, { mesa: false, gu: [-.2, .8, PI] })],
  // 85.7 — REGRA 3: o número não é destino (replay em miniatura: a estrada se divide)
  [T(8, 'e o número') - .1, (a, b) => salaCena(a, b, (Q) => regra3(Q, a, false), { gu: [0, 2.1, PI] })],
  // 88.9 — ele toca no caminho certo com o dedo e o caminho brilha
  [T(8, 'se o futuro') - .3, (a, b) => salaCena(a, b, (Q) => regra3(Q, a, true), { gu: [.35, 1.85, PI] })],
  // 91.5 — "Então eu tenho nove dias...": punho fechado, o reflexo no chão brilhante com o 9 em cima
  [T.ini(9) - .1, (a, b) => salaCena(a, b, (Q) => { const esp = vidro(6, 6, { cor: '#5A7AC0', res: 1024 }); esp.rotation.x = -PI / 2; esp.position.set(0, .012, .4); Q.c.add(esp); const an = new THREE.Mesh(new THREE.RingGeometry(2.9, 3.0, 64), L.basic('#6AF0FF')); an.rotation.x = -PI / 2; an.position.set(0, .014, .4); Q.c.add(an);
    const NG = soNoReflexo(esp, numeroReflexo(Q.c, Q.gu, [[0, 9]], { h: .45, dy: .9 })); return (t, k, cm) => { const g = Q.gu; const f = smooth((t - a - .4) / .6); g.pose(soma({ shR: [40 + 40 * f, 14], elR: 30 + 80 * f, shL: [10, 10], elL: 20, headX: -4, lean: -2 }, vivo(t, 1, .5))); rosto(g, 'gu', t, 'determinado', { look: [0, 0] }); NG.upd(t);
      move(cm, [.6, 2.6, 4.6], [.4, 2.5, 4.2], [0, .05, .4], [0, -.05, .4], k); }; }, { mesa: false, gu: [0, .4, 0], fov: 50 })],
], T.ini(10));
