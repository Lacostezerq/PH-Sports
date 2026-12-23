// Montagens reaproveitadas por vários blocos: ônibus por dentro com passageiros, Sala do Mapa com o Guilherme, poses comuns.
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, clamp, lerp, smooth, easeIO, sentar, sentado, G, andar, correr, move, sprite, numero, numeros, alto, soNoReflexo, numeroReflexo, MAPA, ONIBUS } from './nu_comum.js';
import { alcanca } from './ik.js';
import { mix } from './mov.js';
import { naMaoDe } from './fx_pecas.js';
import * as L from './nu_lugares.js';
import * as E from './nu_elenco.js';
export { alcanca, mix, naMaoDe };
const PI = Math.PI;

/** Mistura de poses com curva suave. */
export const blend = (a, b, u) => mix(a, b, smooth(u));
/** Pose sentada viva. */
export const senta = (t, seed = 0, extra = {}) => sentado(soma(extra, vivoS(t, seed, .5)));
/** Ponto no mundo a partir de um ponto local de um objeto. */
export const mundo = (obj, p) => { obj.updateWorldMatrix(true, false); const v = obj.localToWorld(new THREE.Vector3(...p)); return [v.x, v.y, v.z]; };
/** Prende um objeto num ponto da mão a cada quadro (wrapper curto do naMaoDe). */
export const naMao = naMaoDe;

// ================================================================= ÔNIBUS POR DENTRO
/** Passageiros padrão do 875 (posição local no ônibus, número). nome → [def, i, lado, x, número, jeito]. */
export const PASS = (dia2 = false) => ({
  senhora: [E.SENHORA, 0, -1, -.6, dia2 ? 11037 : 11040, 'trico'],
  menino: [E.MENINO_FONE, 1, 1, .98, dia2 ? 21997 : 22000, 'fone'],
  p3: [E.GENTE(3), 2, -1, -.98, dia2 ? 15930 : 15933, 'cel'],
  p4: [E.GENTE(6), 4, -1, -.6, dia2 ? 8417 : 8420, 'sono'],
  p5: [E.GENTE(9), 5, 1, .98, dia2 ? 27101 : 27104, 'sono'],
  p6: [E.GENTE(12), 6, -1, -.98, dia2 ? 12858 : 12861, 'cel'],
  p7: [E.GENTE(15), 7, 1, .6, dia2 ? 19470 : 19473, 'cel'],
});
/** Pose de cada jeito de passageiro. */
export function posePass(k, jeito, t, seed, dz = 0, emo) {
  if (emo === 'medo') { const b = Math.sin(t * 9 + seed) * 4; k.pose(senta(t, seed, { shL: [74, 22], elL: 55 + b, shR: [74, 22], elR: 55 - b, lean: -12 + dz, headX: -8 })); rosto(k, null, t, 'medo', { mouth: { open: .7, round: .6 } }); return; }
  if (jeito === 'trico') { const a = Math.sin(t * 6 + seed) * 6; k.pose(senta(t, seed, { shL: [52, 14, -40], elL: 96 + a, shR: [52, 14, -40], elR: 96 - a, headX: 22, lean: 6 + dz })); rosto(k, null, t, 'feliz', { look: [0, -.5] }); }
  else if (jeito === 'fone') { const b = Math.sin(t * 2 * PI * 1.9); k.pose(senta(t, seed, { headX: 6 + b * 9, headZ: b * 3, shL: [10, 8], shR: [10, 8], elL: 40, elR: 40, lean: dz })); rosto(k, null, t, 'feliz', { look: [.3, 0], mouth: { open: .15 + .15 * Math.max(0, b), smile: .6 } }); }
  else if (jeito === 'cel') { k.pose(senta(t, seed, { ...G.celular, headX: 24, lean: 8 + dz })); rosto(k, null, t, 'tedio', { look: [0, -.6] }); }
  else if (jeito === 'sono') { k.pose(senta(t, seed, { headX: 24, headZ: 18 * (seed % 2 ? 1 : -1), shL: [8, 6], shR: [8, 6], elL: 30, elR: 30, lean: -4 + dz })); rosto(k, null, t, 'sono', { blink: 1 }); }
}
/** Cena dentro do ônibus andando. fn(Q) → U(t,k,cm,u). Q = { O (ônibus), R (rua), P (passageiros por nome), N (números por nome), gu, va (Valdir), c, w(p) }.
 *  o.v velocidade da rua (m/s), o.dia2 (Cena 23: números novos, motorista jovem), o.sem: lista de nomes que não entram, o.gu: false. */
export function onibusDentro(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 44, bg: '#000', perto: o.perto ?? .5 }, (c) => {
    const R = L.ruaManha(c, { seed: o.seed || 33 }); const O = L.onibus875(c, { hora: o.hora });
    // sol baixo de lado (faixas de luz dos pilares deslizando)
    let sol = null; c.traverse((n) => { if (n.isDirectionalLight && !sol) sol = n; }); if (sol) { sol.color.set('#FFD49A'); sol.intensity = 2.4; }
    const add = (def, x, z, ry = PI) => { const k = ator(c, def, x, z, ry); O.B.add(k.root); k.noChao = true; return k; };
    const P = {}, N = {}, J = {}; const lista = PASS(o.dia2);
    for (const [nome, [def, i, lado, x, num, jeito]] of Object.entries(lista)) { if ((o.sem || []).includes(nome)) continue; const z = O.assento(i, lado)[1]; const k = add(def, x, z); sentar(k, x, z, PI, O.SENTA); P[nome] = k; J[nome] = jeito;
      if (jeito === 'trico') { const nA = E.agulha(), nB = E.agulha(), pano = E.tricoPano(), nov = E.novelo(); k.extras = [naMaoDe(c, k, nA, 'L', [0, -.06, .03], [.6, 0, .5]), naMaoDe(c, k, nB, 'R', [0, -.06, .03], [.6, 0, -.5]), naMaoDe(c, k, pano, 'L', [.05, -.1, .05], [0, 0, 0])]; O.B.add(nov); nov.position.set(x + .05, O.SENTA + .02, z - .12); }
      if (jeito === 'cel') { const cel = E.celular(); cel.tela((x2, W, H) => { x2.fillStyle = ['#2A6AE8', '#E84A8A', '#3AB86A'][i % 3]; x2.fillRect(0, 0, W, H); x2.fillStyle = '#FFFFFF'; for (let j = 0; j < 6; j++) x2.fillRect(20, 60 + j * 70, W - 40, 40); }, 'c'); k.extras = [naMaoDe(c, k, cel, 'R', [0, -.08, .04], [-1.2, 0, 0])]; }
      if (o.numeros !== false) N[nome] = numero(c, k, [[0, num]], { h: .13 }); }
    // motorista
    const va = add(o.dia2 ? E.GENTE(20, { camisa: '#A8D0F2' }) : E.VALDIR, -.7, O.U.F + 1.15); sentar(va, -.7, O.U.F + 1.15, PI, O.SENTA); P.va = va; if (o.numeros !== false) N.va = numero(c, va, [[0, o.dia2 ? 16210 : 0]], { h: .13 });
    // Guilherme no banco do corredor (lado direito, fileira 3)
    let gu = null; if (o.gu !== false) { const [, zg] = O.assento(3, 1); gu = add(o.guDef || E.GU_SEM, .58, zg); sentar(gu, .58, zg, PI, O.SENTA); }
    const Q = { O, R, P, N, J, gu, va, c, e: {}, w: (p) => mundo(O.g, p), v: o.v ?? 8, ZG: O.assento(3, 1)[1] };
    // Guilherme: número só no reflexo do vidro escuro
    if (gu && o.reflexo) { Q.NG = soNoReflexo(O.esp, numeroReflexo(c, gu, o.reflexo, { h: o.reflexoH || .16, dy: .82 })); }
    if (gu && o.mochila !== false) { const m = E.mochilaSolta(); O.B.add(m); m.position.set(.58, O.SENTA + .1, Q.ZG - .3); m.rotation.y = PI; Q.moch = m; }
    const U = fn(Q);
    return (t, k, cm, u) => { if (gu) { gu.pose(senta(t, 1, { shL: [30, 6], shR: [30, 6], elL: 70, elR: 70 })); rosto(gu, null, t, 'neutro'); } O.balanca(t, Q.e.balanca ?? 1); R.g.position.z = (Q.e.z0 || 0) + Q.v * (t - a); O.g.anda(t, R.g.position.z, 1);
      if (sol) { sol.position.set(-26 + Math.sin(t * .35) * 6, 7, 6 + ((t * 2.2) % 12)); }
      for (const [nome, kk] of Object.entries(P)) { if (nome === 'va' || Q.livre?.includes(nome)) continue; posePass(kk, J[nome], t, kk.seed || 1, Q.e.dz || 0, Q.e.emo); }
      if (!Q.livre?.includes('va')) { const vb = senta(t, 3, { lean: 6 }); const V = O.U.volante; const pL = mundo(V, [-.22, .1, 0]), pR = mundo(V, [.22, .1, 0]); va.pose(vb); const p1 = alcanca(va, 'L', pL, vb); alcanca(va, 'R', pR, p1); rosto(va, null, t, 'feliz', { mouth: { open: .2 + .2 * Math.max(0, Math.sin(t * 7)), smile: .7 }, look: [0, .1] }); }
      const r = U(t, k, cm, u) || {}; Object.values(P).forEach((kk) => kk.extras && kk.extras.forEach((f) => f())); Object.values(N).forEach((n) => n.upd(t)); if (Q.NG) Q.NG.upd(t); return { ...ONIBUS, ...r }; }; }); }

// ================================================================= SALA DO MAPA
/** Cena na Sala do Mapa. fn(Q) → U. Q = { S (sala), gu, c, e }. o.mesa (mesa redonda no centro), o.gu (posição [x,z,ry]) ou false. */
export function salaCena(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 44, bg: '#030A24', perto: o.perto ?? .55 }, (c) => {
    const S = L.salaMapa(c, { mesa: o.mesa !== false }); let gu = null; if (o.gu !== false) { const [x, z, ry] = o.gu || [0, 2.2, PI]; gu = ator(c, E.GU, x, z, ry); }
    const Q = { S, gu, c, e: {} }; const U = fn(Q);
    return (t, k, cm, u) => { S.upd(t); const r = U(t, k, cm, u) || {}; if (gu && !Q.semPassos) S.pegadas(gu, t); return { ...MAPA, ...r }; }; }); }
/** Pessoa-holograma com número. */
export function holoPessoa(c, x, z, ry, K, o = {}) { const k = L.holografa(ator(c, E.HOLO, x, z, ry), o.cor || '#4AE0FF', o.op ?? .45); if (o.escala) k.root.scale.setScalar(o.escala); const N = K ? numero(c, k, K, { h: o.h ?? .14 }) : null; return { k, N }; }

// ================================================================= poses do Guilherme
/** Fala com o narrador: olha pra cima e pra esquerda, aponta pro céu. */
export const proCeu = (t, amp = 1) => soma({ shR: [150, -10], elR: 14, headX: -22, headY: 24, lean: -4 }, vivo(t, 1, .6 * amp));
/** Fala com a câmera (com gesto). */
export const pCam = (t, extra = {}) => soma(extra, vivo(t, 2, .8));
