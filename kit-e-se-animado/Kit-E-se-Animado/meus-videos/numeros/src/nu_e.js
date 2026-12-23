// BLOCO E (508.7 → 664.3): Paranapiacaba e o seu Joel (o número responde antes), a montagem quinta/sexta/sábado
// (trem de madrugada, mapa ficando verde, a pia com o espelho 4→3→2→1, o Ferraz descobre), a Polícia no portão
// (o zero no reflexo da viatura, a lista, a virada do capitão) e o último dia (válvula 6 travada, escada, rachadura, reflexo 0).
import * as THREE from 'three';
import { cena, ator, rosto, soma, vivo, clamp, lerp, smooth, seq, move, andar, ofego,
  numero, soNoReflexo, numeroReflexo, vidro, COMPLEXO, COMPLEXO_N, ULTIMO, PARANA } from './nu_comum.js';
import { alcanca, naMao, salaCena } from './nu_base.js';
import * as L from './nu_lugares.js';
import * as D from './nu_lugD.js';
import * as E from './nu_elenco.js';
import { sprite } from './efeitos.js';
import { T } from './tempo.js';

const PI = Math.PI;
const V3 = (a) => new THREE.Vector3(...a);
const ss = (t, a, d) => smooth(clamp((t - a) / d));
const toonM = (c) => new THREE.MeshToonMaterial({ color: c });

// ---------------------------------------------------------------- peças
/** Placa de canvas redesenhável: m.draw(fn, chave). */
function tela(w, h, res = 512, o = {}) { const cv = document.createElement('canvas'); cv.width = res; cv.height = Math.round(res * h / w); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: !o.holo, blending: o.holo ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide }));
  let ult = null; m.draw = (fn, ch) => { if (ch != null && ch === ult) return; ult = ch; const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); fn(x, cv.width, cv.height); tx.needsUpdate = true; }; return m; }
const txt = (x, s, X, Y, px, cor, peso = 900, al = 'center') => { x.font = `${peso} ${px}px 'Inter', sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = cor; x.fillText(s, X, Y); };
function caneca() { const g = new THREE.Group(); const m = toonM('#E8E4DA'); g.add(new THREE.Mesh(new THREE.CylinderGeometry(.045, .04, .1, 14), m)); const a = new THREE.Mesh(new THREE.TorusGeometry(.03, .009, 6, 12), m); a.position.set(.052, 0, 0); g.add(a);
  const cf = new THREE.Mesh(new THREE.CircleGeometry(.04, 14), toonM('#3A2214')); cf.rotation.x = -PI / 2; cf.position.y = .046; g.add(cf); return g; }
function lanterna() { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(.09, .12, .09), toonM('#2A2A30'))); const v = new THREE.Mesh(new THREE.BoxGeometry(.07, .08, .07), new THREE.MeshBasicMaterial({ color: '#FFE0A0' })); v.position.y = -.01; g.add(v);
  const al = new THREE.Mesh(new THREE.TorusGeometry(.04, .006, 5, 12, PI), toonM('#2A2A30')); al.position.y = .06; g.add(al); const l = new THREE.PointLight('#FFD08A', .8, 3, 1.6); g.add(l); return g; }
/** Máscara de gás (meia-face preta, dois filtros, visor) e luvas grossas. */
export function mascara() { const g = new THREE.Group(); const pr = toonM('#1E1E22'); const f = new THREE.Mesh(new THREE.SphereGeometry(.16, 18, 12, 0, PI * 2, 0, PI * .55), pr); f.rotation.x = PI / 2; f.scale.set(1, 1, .75); g.add(f);
  for (const s of [-1, 1]) { const fl = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .07, 14), toonM('#E8C21A')); fl.rotation.z = PI / 2 + s * .5; fl.position.set(s * .12, -.05, .09); g.add(fl); }
  const vis = new THREE.Mesh(new THREE.PlaneGeometry(.24, .09), new THREE.MeshToonMaterial({ color: '#A8D8F0', transparent: true, opacity: .7 })); vis.position.set(0, .08, .13); g.add(vis); g.userData.alca = new THREE.Mesh(new THREE.TorusGeometry(.2, .012, 5, 20), pr); g.add(g.userData.alca); g.userData.alca.rotation.x = PI / 2; return g; }
export function luva() { const g = new THREE.Group(); const m = toonM('#E8C21A'); const p = new THREE.Mesh(new THREE.BoxGeometry(.1, .14, .05), m); g.add(p); for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.CapsuleGeometry(.012, .05, 3, 6), m); d.position.set(-.036 + i * .024, .1, 0); g.add(d); } const c = new THREE.Mesh(new THREE.CylinderGeometry(.06, .055, .08, 10), m); c.position.y = -.1; g.add(c); return g; }
/** Celular grande diante da câmera com um dedo entrando (close de tela). */
function celClose(c, P, rot, pele = '#C99872', manga = '#26262C') { const cel = E.celular(); cel.scale.setScalar(2.2); cel.position.set(...P); cel.rotation.set(...rot); c.add(cel);
  const mao = new THREE.Group(); c.add(mao); const pm = toonM(pele); const pal = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), pm); pal.scale.set(1.1, .55, 1.2); mao.add(pal);
  const dd = new THREE.Mesh(new THREE.CapsuleGeometry(.018, .09, 4, 10), pm); dd.position.set(0, .0, .1); dd.rotation.x = PI / 2; mao.add(dd); const mg = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .22, 14), toonM(manga)); mg.position.set(0, 0, -.18); mg.rotation.x = PI / 2; mao.add(mg);
  return (des, ch, toque, uv = [0, 0]) => { cel.tela(des, ch); cel.updateMatrixWorld(true); const alvo = cel.localToWorld(V3([uv[0] * .03, uv[1] * .06, .012])); const n = V3([0, 0, 1]).applyQuaternion(cel.quaternion), up = V3([0, 1, 0]).applyQuaternion(cel.quaternion);
    mao.position.copy(alvo).addScaledVector(n, .03 + .07 * (1 - toque)).addScaledVector(up, -.15); mao.lookAt(alvo.clone().addScaledVector(n, .01)); return cel; }; }
/** Fumaça (vapor branco) que sobe de um objeto. */
function fumaca(c, n = 6, cor = '#F4F4F4') { const L0 = []; for (let i = 0; i < n; i++) { const s = sprite(cor, .1, 0, false); c.add(s); L0.push(s); }
  return (pos, t, op = .5) => L0.forEach((s, i) => { const f = (t * .45 + i / n) % 1; s.position.set(pos.x + Math.sin(t * 1.3 + i) * .03 * f, pos.y + .05 + f * .3, pos.z + Math.cos(t + i) * .03 * f); s.scale.setScalar(.04 + f * .12); s.material.opacity = op * Math.sin(PI * f); }); }
/** Raios (flash) em instantes fixos. */
const raio = (t, L0) => L0.reduce((m, ts) => Math.max(m, t > ts ? Math.exp(-(t - ts) * 9) * (1 + .6 * Math.sin((t - ts) * 60)) : 0), 0);
/** Pega o lado do coldre e devolve [lado, ponto do mundo]. */
function coldre(k) { k.root.updateMatrixWorld(true); const p = k.torsoG.localToWorld(V3([.26, -.06, .06])); const dR = k.hands.R.getWorldPosition(new THREE.Vector3()).distanceTo(p), dL = k.hands.L.getWorldPosition(new THREE.Vector3()).distanceTo(p); return [dR < dL ? 'R' : 'L', p]; }
/** Caminho por pontos: posição e direção depois de andar d metros. */
function caminho(P, d) { for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1]; const l = Math.hypot(bx - ax, bz - az); if (d <= l || i === P.length - 2) { const u = clamp(d / l); return [lerp(ax, bx, u), lerp(az, bz, u), Math.atan2(bx - ax, bz - az), d < l]; } d -= l; } }

// ================================================================= CENA 17 — PARANAPIACABA
const tS = T.ini(52) - .1, tE = T(52, 'responde') - .3;
const tw = (t) => (t < tS ? t : t < tE ? tS + (t - tS) * .07 : tS + (tE - tS) * .07 + (t - tE));   // câmera super lenta
const PJ = [8.9, 3.0], PG = [7.6, 3.35];   // onde o seu Joel e o Guilherme conversam
function parana(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 44, bg: '#8A98AA', perto: .05 }, (c) => {
    const P = D.paranapiacaba(c); const jo = ator(c, E.JOEL, PJ[0], PJ[1], -PI / 2 - .2); jo._num = true; const NJ = numero(c, jo, [[0, 7], [T(52, 'nove'), 9000]], { h: .26, dy: .9 });   // acima do boné de maquinista
    const gu = ator(c, E.GU, PG[0], PG[1], PI / 2 + .2); const cn = caneca(), ln = lanterna(); const fC = naMao(c, jo, cn, 'R', [0, -.06, .05]), fL = naMao(c, jo, ln, 'L', [0, -.12, .02]);
    const fum = fumaca(c, 7); const Q = { P, jo, gu, c, cn, ln, tl: a }; const U = fn(Q);
    return (t, k, cm, u) => { Q.tl = tw(t); P.vento(Q.tl, 1); const r = U(t, k, cm, u) || {}; fC(); fL(); cn.rotation.set(0, 0, 0); fum(cn.getWorldPosition(new THREE.Vector3()), Q.tl, jo.root.visible ? .5 : 0); NJ.upd(t); return { ...PARANA, ...r }; }; }); }
const fala = (t, f = 1) => ({ shR: [45 + 25 * Math.sin(t * 5) * f, 25], elR: 70 + 20 * Math.sin(t * 4) * f, shL: [30 + 20 * Math.sin(t * 4.4 + 1) * f, 18], elL: 60 });
const BLOCO_PARANA = [
  // 508.7 — grua descendo sobre o pátio: neblina, cinco locomotivas com faróis acesos; o Guilherme ao longe nos dormentes
  [T.ini(50) - .05, (a, b) => parana(a, b, ({ jo, gu }) => { jo.root.visible = false; return (t, k, cm) => { const u = clamp((t - a) / (b - a)); gu.place(7, lerp(7, 4.2, u), 0, PI); gu.pose(andar(t, { amp: .6 })); rosto(gu, null, t, 'determinado');
    move(cm, [-5.6, 11, -36], [-5.6, 5.4, -23], [2, 2, 0], [5.5, 1.2, 5], ss(t, a, b - a)); }; }, { fov: 50 })],
  // 511.7 — close nos pés pisando nos dormentes (não nos trilhos); a neblina passa rente ao chão
  [T(50, 'neblina') - .05, (a, b) => parana(a, b, ({ jo, gu }) => { jo.root.visible = false; return (t, k, cm) => { const u = clamp((t - a) / (b - a)); const z = lerp(4.0, 2.6, u); gu.place(7, z, 0, PI); gu.pose(andar(t, { amp: .6 })); rosto(gu, null, t, 'determinado');
    move(cm, [7.25, .34, z - 1.7], [7.2, .36, z - 1.5], [7, .25, z], [7, .3, z], ss(t, a, b - a)); }; }, { fov: 46 })],
  // 513.4 — o relógio da estação: 5:40; a câmera desce pros faróis cortando a neblina
  [T(50, 'paradas') - .05, (a, b) => parana(a, b, ({ jo, gu }) => { jo.root.visible = false; gu.root.visible = false; return (t, k, cm) => {
    move(cm, [-9.4, 3.9, 1.2], [-8.6, 2.6, 1.8], [-10.5, 4.3, -2], [-3, 2.4, -14], ss(t, a + 1.1, b - a - 1.1)); }; }, { fov: 40 })],
  // 515.4 — a porta da casinha abre (antes) e o seu Joel sai com a caneca fumegando e a lanterna acesa; número 7
  [T(50, 'seu') - .05, (a, b) => parana(a, b, ({ P, jo, gu }) => { gu.root.visible = false; return (t, k, cm) => { const tp = a + .1; P.portaCasa(ss(t, tp, .6)); const w = ss(t, tp + .55, 1.3);
    jo.root.visible = t > tp + .4; const jx = lerp(10.1, PJ[0], w), jz = w < .4 ? 2.0 : lerp(2.0, PJ[1], (w - .4) / .6); jo.place(jx, jz, 0, -PI / 2 - .5 * w); jo.pose(w > 0 && w < 1 ? soma(andar(t, { amp: .4 }), { elR: 80, shR: [30, 10], elL: 40 }) : soma(vivo(t, 3, .4), { elR: 80, shR: [30, 10], elL: 40 })); rosto(jo, null, t, 'neutro', { look: [-.3, 0] });
    move(cm, [7.2, 1.45, 1.2], [7.5, 1.4, 1.5], [10.1, 1.1, 2.0], [9.2, 1.0, 2.3], ss(t, a, b - a)); }; })],
  // 518.3 — por cima do ombro do seu Joel: o Guilherme fala rápido, gesticulando pra direção de Mauá
  [T.ini(51) - .05, (a, b) => parana(a, b, ({ jo, gu }) => (t, k, cm) => { jo.pose(soma(vivo(t, 3, .4), { elR: 80, shR: [30, 10], elL: 40 })); rosto(jo, null, t, 'desconfiado', { look: [-.2, 0] });
    gu.pose(soma(vivo(t, 1, .5), fala(t, 1.2))); rosto(gu, 'gu', t, 'determinado', { look: [.2, .1] });
    move(cm, [9.75, 1.2, 4.15], [9.65, 1.2, 4.05], [PG[0], .9, PG[1]], [PG[0], .9, PG[1]], ss(t, a, b - a)); })],
  // 520.4 — o Guilherme aponta pro fundo dos trilhos (Mauá): "cinco vagões... sem autorização"
  [T(51, 'senhor') - .05, (a, b) => parana(a, b, ({ jo, gu }) => (t, k, cm) => { jo.pose(soma(vivo(t, 3, .4), { elR: 80, shR: [30, 10], elL: 40 })); rosto(jo, null, t, 'surpreso');
    const ap = ss(t, T(51, 'maua') - .4, .3); gu.pose(soma(vivo(t, 1, .5), blendP(fala(t, 1), { shL: [80, 50], elL: 10, shR: [20, 15], elR: 30, headY: 30 }, ap))); rosto(gu, 'gu', t, 'determinado', { look: [.4 * ap, 0] });
    move(cm, [8.5, 1.15, 5.0], [8.4, 1.1, 4.8], [PG[0] + .2, .95, PG[1]], [PG[0] + .3, .95, PG[1]], ss(t, a, b - a)); })],
  // 523.1 — SUPER LENTO: a fumaça do café quase parada, uma gota de orvalho caindo devagar; o seu Joel de boca fechada, pensando
  [T.ini(52) - .05, (a, b) => parana(a, b, (Q) => { const { jo, gu, c } = Q; const gota = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 10), new THREE.MeshToonMaterial({ color: '#D8F0FF', transparent: true, opacity: .9 })); c.add(gota);
    return (t, k, cm) => { const tl = Q.tl; jo.pose(soma(vivo(tl, 3, .4), { elR: 80, shR: [30, 10], elL: 40, headX: -6 })); rosto(jo, null, tl, 'desconfiado', { look: [.3, .3], mouth: 0, blink: 0 }); gu.pose(vivo(tl, 1, .4)); rosto(gu, null, tl, 'preocupado', { blink: 0 });
      gota.position.set(PJ[0] - .8, 1.5 - ((tl - tS) * 1.6 + (t - a) * .1) % 1.4, PJ[1] - .05); move(cm, [PJ[0] - 1.65, 1.0, PJ[1] - .7], [PJ[0] - 1.55, 1.0, PJ[1] - .65], [PJ[0], .95, PJ[1]], [PJ[0], .95, PJ[1]], ss(t, a, b - a)); return { sat: .75, tint: '#C8D8F0', blur: .15 }; }; }, { fov: 38 })],
  // 526.2 — só o número anda em velocidade normal: 7 → 9.000, flash verde (o mundo segue parado)
  [T(52, 'subiu') - .05, (a, b) => parana(a, b, (Q) => { const { jo, gu } = Q; return (t, k, cm) => { const tl = Q.tl; jo.pose(soma(vivo(tl, 3, .4), { elR: 80, shR: [30, 10], elL: 40, headX: -6 })); rosto(jo, null, tl, 'desconfiado', { look: [.3, .3], mouth: 0, blink: 0 }); gu.pose(vivo(tl, 1, .4));
    const n = ss(t, T(52, 'nove'), .3); move(cm, [PJ[0] - 1.35, 1.2, PJ[1] - .2], [PJ[0] - 1.2, 1.25, PJ[1] - .15], [PJ[0], 1.25, PJ[1]], [PJ[0], 1.3, PJ[1]], ss(t, a, b - a)); return { sat: .75 + .4 * n, tint: '#C8D8F0', bloom: .7 }; }; }, { fov: 40 })],
  // 529.4 — a velocidade volta: plano dos dois, a neblina volta a correr ("o número responde antes da pessoa")
  [T(52, 'regra') - .05, (a, b) => parana(a, b, (Q) => { const { jo, gu } = Q; return (t, k, cm) => { const tl = Q.tl; jo.pose(soma(vivo(tl, 3, .4), { elR: 80, shR: [30, 10], elL: 40 })); rosto(jo, null, t, 'neutro', { look: [-.3, 0] }); gu.pose(vivo(tl, 1, .5)); rosto(gu, null, t, 'surpreso', { look: [.3, .4] });
    move(cm, [7.9, 1.3, 6.4], [8.1, 1.35, 5.9], [8.25, .95, 3.2], [8.25, 1.0, 3.2], ss(t, a, b - a)); return { sat: lerp(.8, 1, ss(t, a, .8)) }; }; }, { fov: 42 })],
  // 532.1 — "Rapaz, eu tava pra aposentar": gole de café, sorriso por baixo do bigode, aponta com a caneca pra locomotiva
  [T.ini(53) - .05, (a, b) => parana(a, b, ({ jo, gu }) => (t, k, cm) => { const gole = ss(t, a + .2, .4) * (1 - ss(t, a + 1.0, .4)); const ap = ss(t, T(53, 'sobe') - .5, .4);
    jo.pose(soma(vivo(t, 3, .4), { shR: [30 + 75 * gole + 60 * ap, 10 + 30 * ap], elR: 80 + 50 * gole - 60 * ap, headX: -10 * gole, headY: 25 * ap, elL: 40 })); rosto(jo, 'jo', t, gole > .5 ? 'neutro' : 'feliz', { smile: .6 });
    gu.pose(vivo(t, 1, .5)); rosto(gu, null, t, 'feliz'); move(cm, [PJ[0] - 1.9, 1.15, PJ[1] - .9], [PJ[0] - 1.75, 1.15, PJ[1] - .8], [PJ[0], 1.0, PJ[1]], [PJ[0], 1.02, PJ[1]], ss(t, a, b - a)); })],
];
// subir na locomotiva: degrau k (0..5) tem o topo em .325 + .42k; a escadinha fica em x 3.94, z −2.8; o boneco fica em x 4.08 virado pra −x
const ESCX = 4.08, ESCZ = -2.8, lvl = (j) => (j < 0 ? 0 : .325 + .42 * j);
function sobe(k, f, t) { // f de 0 a 6 (degraus); devolve a altura
  const i = clamp(Math.floor(f), 0, 5), fr = f - Math.floor(f); const y = f >= 6 ? lvl(5) : lerp(lvl(i - 1), lvl(i), smooth(fr)); const lado = i % 2 ? 1 : -1; const lev = Math.sin(PI * fr) * (f < 6 ? 1 : 0);
  k.place(ESCX, ESCZ, y, -PI / 2); const base = { hipL: [lado > 0 ? 60 * lev : 10, 0], knL: lado > 0 ? 90 * lev : 15, hipR: [lado < 0 ? 60 * lev : 10, 0], knR: lado < 0 ? 90 * lev : 15, lean: 8 };
  const q = alcanca(k, 'L', [3.9, y + 1.05 + (lado > 0 ? .2 * lev : 0), ESCZ - .42], base); alcanca(k, 'R', [3.9, y + 1.05 + (lado < 0 ? .2 * lev : 0), ESCZ + .42], q); return y; }
const BLOCO_SOBE = [
  // 535.2 — "sobe aí": o seu Joel sobe a escadinha (mãos nos corrimãos, pés nos degraus), abre a porta da cabine e entra; o Guilherme vem atrás
  [T(53, 'sobe') - .1, (a, b) => parana(a, b, ({ P, jo, gu }) => (t, k, cm) => { const fJ = clamp((t - a - .1) / 1.6) * 6; const tPorta = a + 1.75; P.portaCab(ss(t, tPorta, .5));
    if (t < tPorta + .45) { sobe(jo, fJ, t); if (fJ >= 6) jo.pose(soma(jo._ultP || {}, { shR: [80, 10], elR: 20 })); } else { const w = ss(t, tPorta + .45, .9); jo.place(lerp(ESCX, 3.1, w), ESCZ, lvl(5) + .2 * w, -PI / 2); jo.pose(andar(t, { amp: .4 })); }
    rosto(jo, null, t, 'feliz'); const fG = clamp((t - (tPorta + .7)) / 1.6) * 6; if (fG <= 0) { const w = ss(t, a, 1.2); gu.place(lerp(5.6, ESCX + .05, w), lerp(-1.6, ESCZ, w), 0, -PI / 2 - .6 * (1 - w)); gu.pose(w < 1 ? andar(t, { amp: .6 }) : vivo(t, 1, .4)); } else sobe(gu, fG, t); rosto(gu, null, t, 'determinado', { look: [0, .4] });
    move(cm, [7.2, 1.0, -.4], [6.9, 2.6, -.9], [4.0, 1.6, ESCZ], [3.8, 3.0, ESCZ], ss(t, a, b - a)); }, { fov: 48 })],
];
function blendP(p, q, u) { const r = { ...p }; for (const kk in q) { const A = p[kk], B = q[kk]; if (Array.isArray(B)) r[kk] = B.map((v, i) => lerp(Array.isArray(A) ? A[i] ?? 0 : 0, v, u)); else r[kk] = lerp(A ?? 0, B, u); } return r; }

// ================================================================= CENA 18 — MONTAGEM
function cx(a, b, fn, o = {}) { const ceuT = o.ceu || 'dia';
  return cena(a, b, { fov: o.fov || 44, bg: ceuT === 'dia' ? '#5AA8F2' : '#0E1428', perto: o.perto ?? .08 }, (c) => {
    const X = D.complexo(c, { ceu: ceuT, vagoes: o.vagoes ?? 6 }); const Q = { X, c }; const U = fn(Q); const pal = ceuT === 'noite' ? COMPLEXO_N : ceuT === 'tempestade' ? ULTIMO : COMPLEXO;
    return (t, k, cm, u) => { X.vento(t, ceuT === 'tempestade' ? 2.2 : .4); const r = U(t, k, cm, u) || {}; return { ...pal, ...(o.pal || {}), ...r }; }; }); }
/** Locomotiva (frente pra +z) pra puxar os vagões no complexo. */
function locoN(c) { const g = new THREE.Group(); c.add(g); const cor = toonM('#2A5A3A'); const b1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, .5, 12), toonM('#1E1E22')); b1.position.y = .95; g.add(b1);
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.5, 8.4), cor); b2.position.set(0, 2.4, -1.6); g.add(b2); const b3 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 3.2), cor); b3.position.set(0, 2.7, 4.2); g.add(b3);
  const rodas = []; for (const z of [-4.5, -1.5, 1.5, 4.5]) for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .16, 16), toonM('#2A2A30')); r.rotation.z = PI / 2; r.position.set(s * .7, .55, z); g.add(r); rodas.push(r); }
  const far = new THREE.Mesh(new THREE.CircleGeometry(.26, 16), new THREE.MeshBasicMaterial({ color: '#FFF0C0' })); far.position.set(0, 3.1, 5.81); g.add(far); const fs = sprite('#FFE8A0', 3, .9); fs.position.set(0, 3.1, 5.95); g.add(fs);
  const sl = new THREE.SpotLight('#FFE8B0', 120, 60, .25, .5, 1.1); sl.position.set(0, 3.1, 6); sl.target.position.set(0, .5, 30); g.add(sl, sl.target);
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .8), new THREE.MeshBasicMaterial({ color: '#FFD890' })); jan.position.set(0, 3.4, 5.81); g.add(jan); g.userData.rodas = rodas; return g; }
/** Trem entrando (frente pra +z): a frente da locomotiva em zf. Os vagões vêm atrás, 9.4 m cada. */
function trem(X, lo, zf, t) { lo.position.set(23, 0, zf - 6); lo.userData.rodas.forEach((r) => { r.rotation.x = zf * 2; }); X.vagoes.forEach((vg, i) => { vg.position.z = zf - 12 - 5.2 - i * 9.4; vg.visible = true; }); }
/** Sala do Mapa com o mapa da Grande SP e os nomes das cidades. */
function mapaCena(a, b, fn) { return salaCena(a, b, (Q) => { let nomesI = 0; const { S, c } = Q; const M = L.mapaSP({ raio: 1.5 }); M.g.position.y = S.topo; S.g.add(M.g); if (M.km) M.km.visible = false;
  const toMap = (u, v) => [(u - .5) * 3, (v - .5) * 3]; const nomes = [['MAUÁ', .78, .7], ['SANTO ANDRÉ', .66, .64], ['SÃO CAETANO', .55, .58]].map(([n, u, v]) => { const p = tela(.95, .2, 512, { holo: true }); p.draw((x, w, h) => { x.fillStyle = 'rgba(0,40,20,.55)'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 20); x.fill(); txt(x, n, w / 2, h / 2 + 2, h * .62, '#9AFFC0'); }); const [mx, mz] = toMap(u, v); p.position.set(mx, S.topo + .38 + (nomesI++) * .12, mz); p.material.opacity = 0; S.g.add(p); return p; });
  const X = { S, M, nomes }; const U = fn(Q, X); return (t, k, cm, u) => { nomes.forEach((p) => p.lookAt(cm.position)); return U(t, k, cm, u) || {}; }; }, { gu: false }); }
/** Pia do banheiro do complexo com o espelho quebrado; dia 0..3 muda a luz. Número do Guilherme só no reflexo. */
function piaCena(a, b, dia, fn) { return cena(a, b, { fov: 40, bg: '#1A1E24', perto: .03 }, (c) => {
  const cores = [['#B8C8E8', '#6A8AC8'], ['#FFF0C8', '#C8A86A'], ['#C8F0C8', '#6A9A7A'], ['#F0E8E0', '#A89888']][dia]; c.add(new THREE.HemisphereLight(cores[0], '#2A2A30', .55)); c.add(new THREE.AmbientLight(cores[0], .25));
  const lz = new THREE.PointLight(cores[0], 8 - dia, 6, 1.4); lz.position.set(.2, 2.5, .6); c.add(lz); const g = new THREE.Group(); c.add(g);
  const az = document.createElement('canvas'); az.width = az.height = 128; const xz = az.getContext('2d'); xz.fillStyle = '#DCE2E6'; xz.fillRect(0, 0, 128, 128); xz.strokeStyle = '#9AA4AC'; xz.lineWidth = 3; for (let k = 0; k <= 128; k += 32) { xz.beginPath(); xz.moveTo(k, 0); xz.lineTo(k, 128); xz.moveTo(0, k); xz.lineTo(128, k); xz.stroke(); }
  const ta = new THREE.CanvasTexture(az); ta.wrapS = ta.wrapT = THREE.RepeatWrapping; ta.repeat.set(6, 4); ta.colorSpace = THREE.SRGBColorSpace; const par = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshToonMaterial({ map: ta })); par.position.set(0, 1.5, -.62); g.add(par);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), toonM('#5A6068')); chao.rotation.x = -PI / 2; g.add(chao); for (const s of [-1, 1]) { const p2 = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshToonMaterial({ map: ta })); p2.position.set(s * 1.6, 1.5, .8); p2.rotation.y = -s * PI / 2; g.add(p2); }
  const cuba = new THREE.Mesh(new THREE.BoxGeometry(.7, .16, .44), toonM('#F2F2F0')); cuba.position.set(0, .82, -.4); g.add(cuba); const pe = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, .74, 10), toonM('#E8E8E6')); pe.position.set(0, .37, -.45); g.add(pe);
  const ag = new THREE.Mesh(new THREE.BoxGeometry(.58, .02, .32), new THREE.MeshToonMaterial({ color: '#9AC8E8', transparent: true, opacity: .7 })); ag.position.set(0, .89, -.39); g.add(ag);
  const tor = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .18, 8), toonM('#B8BCC4')); tor.position.set(0, .98, -.58); g.add(tor); const bi = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .14, 8), toonM('#B8BCC4')); bi.rotation.x = PI / 2; bi.position.set(0, 1.06, -.52); g.add(bi);
  const esp = vidro(.8, .95, { cor: '#7A8494', res: 1024 }); esp.position.set(0, 1.55, -.6); g.add(esp);
  const tr = new THREE.Mesh(new THREE.PlaneGeometry(.8, .95), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: new THREE.CanvasTexture((() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 300; const x = cv.getContext('2d'); x.strokeStyle = 'rgba(240,248,255,.9)'; x.lineWidth = 3;
    const C0 = [190, 70]; for (let k = 0; k < 9; k++) { x.beginPath(); x.moveTo(...C0); let px = C0[0], py = C0[1]; const ang = k / 9 * PI * 2; for (let s = 0; s < 5; s++) { px += Math.cos(ang + Math.sin(s * 3 + k) * .4) * 30; py += Math.sin(ang + Math.cos(s * 2 + k) * .4) * 30; x.lineTo(px, py); } x.stroke(); } return cv; })()) }));
  tr.position.set(0, 1.55, -.595); g.add(tr); const mold = new THREE.Mesh(new THREE.BoxGeometry(.86, 1.01, .03), toonM('#8A9098')); mold.position.set(0, 1.55, -.62); g.add(mold);
  const def = dia >= 1 ? { ...E.GU, olheiras: true } : E.GU; const gu = ator(c, def, 0, .12, PI); gu._semNum = true; const vals = [4, 3, 2, 1]; const NG = soNoReflexo(esp, numeroReflexo(c, gu, [[0, vals[dia]]], { h: .2 }));
  const gotas = []; for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.012, 6, 5), new THREE.MeshToonMaterial({ color: '#C8E8FF', transparent: true, opacity: .8 })); c.add(s); gotas.push(s); }
  const Q = { gu, esp, gotas, c }; const U = fn(Q); return (t, k, cm, u) => { NG.upd(t); const r = U(t, k, cm, u) || {}; return { tint: cores[0], sat: 1.05 - dia * .1, vig: .6 + dia * .05, bloom: .4, ...r }; }; }); }
const lavar = (gu, t, u) => { const m = Math.sin(t * 7) * .5 + .5; gu.pose(soma(vivo(t, 1, .3), { lean: 22 * u, headX: 18 * u, shR: [70 * u + 30 * m * u, -10], elR: 110 * u, shL: [70 * u + 30 * (1 - m) * u, -10], elL: 110 * u })); };
const espelhoCam = (cm, t, a, b, dx = .62) => move(cm, [dx, 1.5, .52], [dx * .92, 1.5, .48], [-.05, 1.36, -.6], [-.05, 1.38, -.6], ss(t, a, b - a));
const piaDia = (dia, emo) => (a, b) => piaCena(a, b, dia, ({ gu }) => (t, k, cm) => { gu.place(0, .12, 0, PI); gu.pose(soma(vivo(t, 1, .35), ofego(t, .3 + dia * .15), { headX: -4 })); rosto(gu, null, t, emo, { look: [0, .1] }); espelhoCam(cm, t, a, b, .6 + dia * .03); return { blur: 0 }; });
/** Escritório de vidro: o Ferraz com o tablet (câmera de segurança: o vagão entrando). */
function telaCCTV(x, W, H) { x.fillStyle = '#1A1E22'; x.fillRect(0, 0, W, H); x.fillStyle = '#4A5058'; x.fillRect(0, H * .62, W, H * .38); x.fillStyle = '#6A7078'; for (let k = 0; k < 2; k++) x.fillRect(0, H * (.7 + k * .08), W, 4);
  x.fillStyle = '#0E0E10'; x.beginPath(); x.roundRect(W * .2, H * .42, W * .55, H * .22, 30); x.fill(); x.fillStyle = '#2A5A3A'; x.fillRect(W * .72, H * .36, W * .2, H * .28); x.fillStyle = '#FFE8A0'; x.beginPath(); x.arc(W * .9, H * .44, 10, 0, 7); x.fill();
  x.fillStyle = '#C8C8C8'; x.fillRect(W * .05, H * .3, W * .08, H * .34); txt(x, 'CAM 03 · SÁB 03:12', 20, 26, 22, '#E8E8E8', 700, 'left'); x.fillStyle = '#FF2A2A'; x.beginPath(); x.arc(W - 40, 26, 9, 0, 7); x.fill(); txt(x, 'REC', W - 56, 26, 18, '#FF2A2A', 800, 'right'); }
const BLOCO_MONTA = [
  // 538.6 — QUINTA, de madrugada: a locomotiva do seu Joel entra no complexo puxando os vagões-tanque pretos, o farol cortando o escuro
  [T(54, 'vagoes') + .3, (a, b) => cx(a, b, ({ X, c }) => { const lo = locoN(c); return (t, k, cm) => { const zf = lerp(-40, -16, clamp((t - a) / (b - a))); trem(X, lo, zf, t);
    move(cm, [25.6, .8, -8], [25.4, .9, -9.5], [23, 1.8, -30], [23, 1.6, -26], ss(t, a, b - a)); return { blur: .15 }; }; }, { ceu: 'noite', fov: 46 })],
  // 540.3 — holofotes, operários de laranja nas válvulas dos vagões, a Helena no rádio, o Guilherme carregando marmitas de madrugada
  [T(54, 'cloro') - .05, (a, b) => cx(a, b, ({ X, c }) => { const ops = [0, 1, 2].map((i) => ator(c, E.OPERARIO(i), 18.75, -22.5 + i * 9.4, PI / 2)); const he = ator(c, E.HELENA, 15.8, -15.8, PI / 2 + .3); he._num = true; const NH = numero(c, he, [[0, 1200]], { h: .26 });
    const gu = ator(c, E.GU, 13.5, -20, PI * .1); const pl = new THREE.Group(); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.24, .055, .17), toonM(i % 2 ? '#D8DCE4' : '#C8CED8')); m.position.y = i * .058; pl.add(m); } c.add(pl);
    const rad = new THREE.Mesh(new THREE.BoxGeometry(.06, .14, .03), toonM('#1A1A1E')); const fR = naMao(c, he, rad, 'R', [0, -.03, .04], [-.3, 0, 0]);
    return (t, k, cm) => { NH.upd(t); ops.forEach((op, i) => { const vo = X.valvs[i]; vo.rotation.y = t * (1.2 + i * .3); const w = vo.getWorldPosition(new THREE.Vector3()); const an = vo.rotation.y; const base = soma(vivo(t, i + 3, .4), { lean: 10 });
      const q = alcanca(op, 'L', [w.x - .05, w.y + .02, w.z + Math.cos(an) * .3], base); alcanca(op, 'R', [w.x - .05, w.y + .02, w.z - Math.cos(an) * .3], q); rosto(op, null, t, 'determinado'); });
      he.pose(soma(vivo(t, 3, .4), { shR: [130, -20], elR: 120, headY: -14 })); fR(); rosto(he, null, t, 'determinado', { mouth: .3 + .3 * Math.sin(t * 9) });
      const u = clamp((t - a) / (b - a)); gu.place(lerp(13.2, 14.6, u), lerp(-21, -17.2, u), 0, PI * .1 + .3); const base = soma(andar(t, { amp: .55 }), { lean: 6 }); const p0 = gu.torsoG.localToWorld(V3([0, -.05, .32])); pl.position.copy(p0); pl.rotation.y = PI * .1 + .3;
      const q = alcanca(gu, 'L', [p0.x + .1, p0.y + .02, p0.z], base); alcanca(gu, 'R', [p0.x - .1, p0.y + .02, p0.z], q); rosto(gu, null, t, 'sono');
      move(cm, [10.5, 3.2, -27], [11.2, 2.8, -26], [17, 1.2, -18], [17.5, 1.2, -17.5], ss(t, a, b - a)); }; }, { ceu: 'noite', fov: 48 })],
  // 542.1 — Sala do Mapa: a mancha vermelha vira VERDE de fora pra dentro, a partir de Mauá, bairro por bairro; os nomes acendem
  [T(54, 'e em') - .02, (a, b) => mapaCena(a, b, (Q, X) => { const { M, nomes, S } = X; const tN = [T(54, 'maua'), T(54, 'santo'), T(54, 'sao')];
    return (t, k, cm) => { const vd = ss(t, a + .2, b - a - .3) * .95; M.mancha(1, vd, t); nomes.forEach((p, i) => { p.material.opacity = ss(t, tN[i] - .1, .25); p.scale.setScalar(1 + .25 * Math.exp(-Math.max(0, t - tN[i]) * 5) * (t > tN[i] ? 1 : 0)); });
      const an = lerp(.9, .2, clamp((t - a) / (b - a))); move(cm, [Math.sin(an) * 3.3, S.topo + 1.9, Math.cos(an) * 3.3], [Math.sin(an) * 2.9, S.topo + 1.6, Math.cos(an) * 2.9], [.35, S.topo + .1, .35], [.3, S.topo + .1, .3], ss(t, a, b - a)); return { bloom: .4 }; }; })],
  // 546.3 — contador de toneladas no holograma: o tanque esvazia 180 → 40 T; "TRANSFERIDO: 140 T"
  [T(54, 'cento') - .05, (a, b) => salaCena(a, b, (Q) => { const { S } = Q; const g = new THREE.Group(); g.position.y = S.topo; S.g.add(g); const cas = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 1.0, 32, 1, true), L.holoM('#6AD8FF', .35)); cas.position.y = .5; g.add(cas);
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, 1, 32), L.holoM('#E8F040', .55)); g.add(liq); const pn = tela(.9, .3, 512, { holo: true }); pn.position.set(0, 1.35, 0); g.add(pn); const tr = tela(1.2, .16, 512, { holo: true }); tr.position.set(0, .22, .62); tr.rotation.x = -.35; g.add(tr);
    return (t, k, cm) => { const u = ss(t, a + .2, T(54, 'faltavam') + .3 - a); const ton = Math.round(lerp(180, 40, u)); const f = ton / 180; liq.scale.y = f; liq.position.y = f / 2; pn.draw((x, w, h) => { txt(x, ton + ' T', w / 2, h / 2, h * .8, ton <= 40 ? '#FF6A6A' : '#E8F040'); }, ton);
      const tf = Math.round(lerp(0, 140, u)); tr.draw((x, w, h) => txt(x, 'TRANSFERIDO: ' + tf + ' T', w / 2, h / 2, h * .62, '#7AFFA8'), tf); pn.lookAt(cm.position);
      move(cm, [1.2, S.topo + 1.0, 2.4], [.8, S.topo + .9, 1.9], [0, S.topo + .7, 0], [0, S.topo + .65, 0], ss(t, a, b - a)); return { bloom: .45 }; }; }, { gu: false })],
  // 549.8 — "mas o número do Guilherme não subiu junto": ele lava o rosto na pia do complexo
  [T(54, 'mas') - .05, (a, b) => piaCena(a, b, 0, ({ gu, gotas }) => (t, k, cm) => { const u = ss(t, a, .4) * (1 - ss(t, b - .5, .4)); gu.place(0, .12, 0, PI); lavar(gu, t, u); rosto(gu, null, t, 'preocupado', { blink: u > .5 ? 1 : undefined });
    gotas.forEach((s, i) => { const f = (t * 1.8 + i / 8) % 1; s.position.set(Math.sin(i * 2.3) * .12, lerp(1.1, .9, f), -.2 + Math.cos(i) * .06); s.visible = u > .3; }); move(cm, [1.25, 1.22, -.4], [1.15, 1.22, -.38], [0, .95, -.12], [0, .97, -.12], ss(t, a, b - a)); })],
  // 552.1 / 553.3 / 553.7 / 554.4 — o espelho quebrado, um corte por dia (luz mudando): 4 (quinta) → 3 (sexta) → 2 (sábado) → 1 (domingo); olheiras aumentando
  [T(54, 'quatro') - .05, piaDia(0, 'preocupado')],
  [T(54, 'tres') - .05, piaDia(1, 'triste')],
  [T(54, 'dois') - .05, piaDia(2, 'triste')],
  [T(54, 'um,') - .05, piaDia(3, 'determinado')],
  // 556.3 — corte seco: o Ferraz no escritório de vidro, o tablet com a câmera de segurança (o vagão entrando); tira os óculos devagar
  [T(54, 'o ferraz') - .05, (a, b) => cena(a, b, { fov: 40, bg: '#C8D4E0', perto: .05 }, (c) => { D.escritorio(c); const def = { ...E.FERRAZ }; const fe = ator(c, def, 0, -2.2, 0); fe._num = true; const NF = numero(c, fe, [[0, 14210]], { h: .26 });
    const tab = new THREE.Group(); const tb = new THREE.Mesh(new THREE.BoxGeometry(.3, .2, .012), toonM('#1A1A1E')); tab.add(tb); const sc = tela(.28, .18, 512); sc.position.z = .007; tab.add(sc); sc.draw(telaCCTV, 1); c.add(tab);
    const ocu = new THREE.Group(); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.035, .006, 5, 14), toonM('#3A2A22')); r.position.x = s * .045; ocu.add(r); } c.add(ocu); ocu.visible = false;
    return (t, k, cm) => { NF.upd(t); const tO = a + .55, ti = ss(t, tO, .5); const base = soma(vivo(t, 5, .3), { headX: 16 }); const p0 = fe.root.localToWorld(V3([0, .92, .3])); tab.position.copy(p0); tab.rotation.set(-.9, PI, 0); tab.rotateY(PI);
      const q = alcanca(fe, 'L', [p0.x + .13, p0.y, p0.z], base); const hd = fe.headG.localToWorld(V3([.12, .1, .3])); alcanca(fe, 'R', ti < 1 ? hd.clone().lerp(V3([p0.x - .1, p0.y + .12, p0.z + .05]), clamp((t - tO - .5) / .6)) : V3([p0.x - .12, p0.y + .12, p0.z + .06]), q);
      if (t > tO + .5) { def.oculos = false; ocu.visible = true; fe.hands.R.updateWorldMatrix(true, false); ocu.position.copy(fe.hands.R.localToWorld(V3([0, -.05, .05]))); ocu.lookAt(cm.position); } else def.oculos = true;
      rosto(fe, null, t, 'bravo', { look: [0, -.5] }); move(cm, [.6, 1.3, -.25], [.5, 1.28, -.45], [0, 1.05, -2.2], [0, 1.08, -2.2], ss(t, a, b - a)); return { tint: '#D8E4F0', sat: .85, vig: .55 }; }; })],
];

// ================================================================= CENA 19 — A POLÍCIA NO PORTÃO
const CARX = (i) => 6 - 5.5 * i, CARZ = 40;
const R0 = [4.4, 37.4], G0 = [8.2, 37.0], H0 = [9.6, 35.9], GP = [5.45, 37.35];
const PBLOCO = (j) => [3.6 - Math.floor(j / 4) * 1.0, 35.8 + (j % 4) * .8];   // 16 policiais em bloco atrás do capitão
const tStop = (i) => T(54, 'fecharam') + .1 + i * .18;
function portao(a, b, fn, o = {}) { return cx(a, b, (Q) => { const { c } = Q; const V = []; for (let i = 0; i < 6; i++) { const v = D.viaturaPreta(c, { espelho: i === 0 }); c.add(v.g); v.g.position.set(CARX(i), 0, CARZ); v.g.rotation.y = PI / 2; V.push(v); }
  const ro = ator(c, E.ROCHA, R0[0], R0[1], PI / 2); ro._num = true; const NR = numero(c, ro, [[0, 2], [T(61, 'oito'), 8500]], { h: .26 });
  const gu = ator(c, E.GU, G0[0], G0[1], -PI / 2); const he = ator(c, E.HELENA, H0[0], H0[1], -PI / 2 - .3); he._num = true; const NH = numero(c, he, [[0, 1200]], { h: .26 });
  const pol = []; for (let j = 0; j < 16; j++) { const [x, z] = PBLOCO(j); pol.push(ator(c, E.POLICIAL(j), x, z, PI / 2 + Math.sin(j * 7) * .15)); }
  const NG = soNoReflexo(V[0].esp, numeroReflexo(c, gu, [[0, 1], [T(55, 'zero'), 0], [T(61, 'dois'), 2]], { h: .2 }));
  Object.assign(Q, { V, ro, gu, he, pol, NR, NG }); const U = fn(Q);
  return (t, k, cm, u) => { V.forEach((v) => v.pisca(t, .8)); NR.upd(t); NH.upd(t); NG.upd(t); pol.forEach((p, j) => { if (!p._mexeu) { p.pose(vivo(t, j + 9, .35)); rosto(p, null, t, 'neutro'); } p._mexeu = false; });
    if (t > T(57, 'catorze') && t < T.ini(59) - .3) gu.place(GP[0], GP[1], 0, -PI / 2); else gu.place(G0[0], G0[1], 0, -PI / 2); gu.pose(vivo(t, 1, .4)); he.pose(vivo(t, 3, .4)); rosto(he, null, t, 'preocupado'); return U(t, k, cm, u) || {}; }; }, { ceu: 'dia', pal: { tint: '#D8DCE4', sat: .95, exposure: .96 }, ...o }); }
const maoColdre = (k, base) => { const [lado, p] = coldre(k); return alcanca(k, lado, [p.x, p.y + .03, p.z], base); };
const roPose = (Q, t, extra = {}) => { const { ro } = Q; ro.place(R0[0], R0[1], 0, PI / 2); return maoColdre(ro, soma(vivo(t, 6, .3), extra)); };
const reflexoCam = (cm, t, a, b, Q) => { Q.gu.place(5.3, 37.9, 0, 0); move(cm, [6.03, 1.1, 37.4], [6.0, 1.1, 37.45], [5.6, 1.17, 39.08], [5.6, 1.17, 39.08], ss(t, a, b - a)); };
function papel() { const m = tela(.22, .3, 512); m.draw((x, w, h) => { x.fillStyle = '#F4F2EA'; x.fillRect(0, 0, w, h); txt(x, 'MANDADO DE PRISÃO', w / 2, 60, 34, '#1A1A1E'); x.fillStyle = '#8A8A90'; for (let k = 0; k < 12; k++) x.fillRect(40, 120 + k * 36, w - 80 - (k % 3) * 60, 10);
  x.save(); x.translate(w * .6, h * .72); x.rotate(-.25); x.strokeStyle = '#D81A1A'; x.lineWidth = 10; x.strokeRect(-150, -50, 300, 100); txt(x, 'MANDADO', 0, 4, 64, '#D81A1A'); x.restore(); }, 1); return m; }
const NOMES = (() => { const L0 = []; const base = ['ADRIANA', 'ANTÔNIO', 'BEATRIZ', 'BRUNO', 'CARLA', 'CÉSAR', 'DANIEL', 'DÉBORA', 'EDUARDO', 'ELISA', 'FÁBIO', 'FLÁVIA', 'GERALDO', 'GISELE', 'HAROLDO', 'HELIO', 'IGOR', 'IVONE', 'JOAQUIM', 'JÚLIA', 'KLEBER', 'LAURA', 'LUÍS', 'MÁRCIO', 'MÔNICA', 'NELSON', 'NÚBIA', 'OTÁVIO', 'PAULO', 'PRISCILA', 'QUITÉRIA', 'RAFAEL', 'RENATO', 'RICARDO', 'RITA', 'SÉRGIO', 'SÍLVIA', 'TÂNIA', 'THIAGO', 'ÚRSULA', 'VALTER', 'VERA', 'WAGNER', 'XAVIER', 'YARA', 'ZÉLIA', 'ZENO'];
  base.forEach((n, i) => L0.push(n + ' ' + 'ABCDEFGHLMNPRST'[i % 15] + '.')); return L0; })();
const telaLista = (rola) => (x, W, H) => { x.fillStyle = '#F4F2EA'; x.fillRect(0, 0, W, H); x.fillStyle = '#2A3A4A'; x.fillRect(0, 0, W, 54); txt(x, 'OPERAÇÃO SERENO', W / 2, 28, 24, '#FFFFFF');
  const lh = 34, y0 = 80 - rola * (NOMES.length * lh - H + 100); let le = ''; NOMES.forEach((n, i) => { const y = y0 + i * lh; if (y < 60 || y > H + 20) return; if (n[0] !== le) { le = n[0]; x.fillStyle = '#D8DCE4'; x.fillRect(0, y - 15, W, 30); txt(x, le, 22, y, 24, '#2A3A4A', 900, 'left'); }
    txt(x, n, 64, y, 22, '#1A1A1E', 600, 'left'); }); };
const BLOCO_POLICIA = [
  // 557.9 — SEGUNDA: seis viaturas pretas chegam em fila com as sirenes e freiam na frente do portão
  [T(54, 'segunda-feira') - .05, (a, b) => portao(a, b, ({ V, ro, gu, he, pol }) => { [ro, gu, he, ...pol].forEach((k) => { k.root.visible = false; }); return (t, k, cm) => { V.forEach((v, i) => { const d = Math.max(0, tStop(i) - t); v.g.position.x = CARX(i) - 4 * d * d - 2 * d; v.g.rotation.x = d > 0 && d < .25 ? .02 : 0; });
    move(cm, [10.5, .9, 43.4], [10.0, 1.0, 43.2], [-4, 1, 40], [1, 1, 40], ss(t, a, b - a)); return { blur: .1 }; }; })],
  // 560.6 — as portas abrem e os policiais descem (do lado da calçada)
  [T(54, 'fecharam') - .05, (a, b) => portao(a, b, ({ V, ro, gu, he, pol }) => { ro.root.visible = gu.root.visible = he.root.visible = false; return (t, k, cm) => { V.forEach((v, i) => v.porta(ss(t, a + .15 + i * .1, .4), 1));
    pol.forEach((p, j) => { const ci = 1 + (j % 5), dx = (Math.floor(j / 5) - 1) * .9; const w = ss(t, a + .5 + (j % 5) * .1, .9); p.place(CARX(ci) + .4 + dx * .3, lerp(38.7, 37.9 - (j % 2) * .6, w), 0, PI * (j % 2 ? .6 : .4)); p.pose(w > 0 && w < 1 ? andar(t + j, { amp: .5 }) : vivo(t, j, .35)); p._mexeu = true; rosto(p, null, t, 'neutro'); });
    move(cm, [7.2, 2.5, 32.2], [7.0, 2.4, 32.8], [-6, .9, 39], [-4, .9, 39], ss(t, a, b - a)); }; })],
  // 562.6 — close no papel: MANDADO DE PRISÃO
  [T(54, 'mandado') - .05, (a, b) => portao(a, b, ({ c, pol, ro, gu, he }) => { pol.forEach((q, j) => { if (j) q.root.visible = false; }); [ro, gu, he].forEach((k) => { k.root.visible = false; }); const p = pol[0]; p.place(-3.0, 37.4, 0, PI); const pp = papel(); c.add(pp);
    return (t, k, cm) => { const w = p.root.localToWorld(V3([0, .78, .3])); pp.position.copy(w); const q = alcanca(p, 'R', [w.x + .1, w.y - .1, w.z - .01], vivo(t, 9, .3)); alcanca(p, 'L', [w.x - .1, w.y - .1, w.z - .01], q); p._mexeu = true; move(cm, [w.x + .12, w.y + .08, w.z - .62], [w.x + .08, w.y + .06, w.z - .5], [w.x, w.y, w.z], [w.x, w.y, w.z], ss(t, a, b - a)); pp.rotation.set(0, PI, 0); return { vig: .6 }; }; })],
  // 565.7 — o capitão Rocha ao lado da viatura: fecha a porta e caminha a passos firmes, mão no coldre (sem sacar); número 2
  [T(54, 'e no comando') - .05, (a, b) => portao(a, b, ({ V, ro }) => (t, k, cm) => { const tF = a + .35; V[0].porta(1 - ss(t, tF, .35), 1); const w = ss(t, tF + .4, 2.2);
    ro.place(lerp(6.4, R0[0], w), lerp(38.55, R0[1], w), 0, lerp(PI * .8, PI / 2, w)); const base = w > 0 && w < 1 ? andar(t, { amp: .55 }) : vivo(t, 6, .3); const q = t < tF + .4 ? alcanca(ro, 'L', V[0].g.localToWorld(V3([.95, .9, .1])), base) : base; maoColdre(ro, q); rosto(ro, null, t, 'bravo', { look: [.3, 0] });
    move(cm, [8.6, 1.0, 35.2], [8.4, 1.1, 35.6], [6.2, 1.2, 38.4], [R0[0], 1.3, R0[1]], ss(t, a, b - a)); return { blur: 0 }; })],
  // 568.6 — plano: o capitão encarando
  [T(54, 'olhando') - .05, (a, b) => portao(a, b, (Q) => (t, k, cm) => { roPose(Q, t); rosto(Q.ro, null, t, 'bravo', { look: [.2, 0] }); move(cm, [7.2, 1.55, 37.0], [7.0, 1.55, 37.1], [R0[0], 1.4, R0[1]], [R0[0], 1.42, R0[1]], ss(t, a, b - a)); }, { fov: 38 })],
  // 569.6 — contraplano: o Guilherme, com a Helena atrás
  [T(54, 'guilherme', 2) - .1, (a, b) => portao(a, b, (Q) => (t, k, cm) => { roPose(Q, t); rosto(Q.gu, null, t, 'medo', { look: [-.2, 0] }); move(cm, [6.85, 1.2, 37.3], [6.95, 1.2, 37.28], [G0[0], 1.0, G0[1]], [G0[0], 1.02, G0[1]], ss(t, a, b - a)); }, { fov: 40 })],
  // 571.7 — o reflexo na lateral espelhada da viatura: no reflexo, o número do Guilherme gira 1 → 0, pulsando; ele engole seco
  [T(55, 'o numero') - .05, (a, b) => portao(a, b, (Q) => (t, k, cm) => { roPose(Q, t); const eng = ss(t, T(55, 'era') - .2, .2) * (1 - ss(t, T(55, 'era') + .3, .2)); Q.gu.pose(soma(vivo(t, 1, .3), { headX: 8 * eng })); rosto(Q.gu, null, t, 'medo', { look: [-.1, .2], mouth: .1 });
    reflexoCam(cm, t, a, b, Q); return t > T(55, 'zero') ? { sat: .7, vig: .7 } : {}; }, { fov: 27 })],
  // 575.8 — close no rosto dele: "era essa a pessoa que ia pegar ele antes do cloro"
  [T(55, 'era') + .9, (a, b) => portao(a, b, (Q) => (t, k, cm) => { roPose(Q, t); rosto(Q.gu, null, t, 'medo', { look: [-.3, 0] }); Q.gu.pose(soma(vivo(t, 1, .25), ofego(t, .6)));
    move(cm, [7.1, 1.12, 37.05], [7.22, 1.1, 37.04], [G0[0], 1.0, G0[1]], [G0[0], 1.0, G0[1]], ss(t, a, b - a)); return { sat: .75, vig: .7 }; }, { fov: 36 })],
  // 578.8 — "Desliga tudo, agora": voz dura, o dedo apontando pra sala de controle
  [T.ini(56) - .05, (a, b) => portao(a, b, (Q) => (t, k, cm) => { const { ro } = Q; ro.place(R0[0], R0[1], 0, PI / 2); const ap = ss(t, a + .25, .3); const q = soma(vivo(t, 6, .3), { shL: [90 * ap, 40 * ap], elL: 5, headY: 10 }); maoColdre(ro, q); rosto(ro, 'ro', t, 'bravo');
    move(cm, [7.3, 1.35, 38.5], [7.1, 1.38, 38.4], [R0[0], 1.35, R0[1]], [R0[0] - .2, 1.35, R0[1] - .2], ss(t, a, b - a)); })],
  // 582.1 — "Capitão, o seu número é dois": ele dá um passo com as mãos abertas e estende o celular devagar
  [T.ini(57) - .05, (a, b) => portao(a, b, (Q) => { const cel = E.celular(); const fC = naMao(Q.c, Q.gu, cel, 'R', [0, -.05, .05], [-1.3, 0, 0]); return (t, k, cm) => { roPose(Q, t); rosto(Q.ro, null, t, 'desconfiado'); const w = ss(t, a + .2, 1.2);
    Q.gu.place(lerp(G0[0], GP[0], w), lerp(G0[1], GP[1], w), 0, -PI / 2); const base = soma(w > 0 && w < 1 ? andar(t, { amp: .35 }) : vivo(t, 1, .35), { shL: [55, 30], elL: 20 }); const st = ss(t, T(57, 'catorze') - .5, 1.0); alcanca(Q.gu, 'R', [lerp(GP[0] - .3, GP[0] - .5, st), lerp(.85, .95, st), GP[1] + .05], base); fC();
    rosto(Q.gu, 'gu', t, 'determinado'); move(cm, [7.4, 1.3, 35.6], [7.1, 1.25, 35.7], [7.2, 1.0, 37.1], [6.0, .95, 37.3], ss(t, a, b - a)); }; })],
  // 585.7 — o capitão ouve (número 2), a mão ainda no coldre
  [T(57, 'aqui') - .05, (a, b) => portao(a, b, (Q) => (t, k, cm) => { roPose(Q, t, { headX: 4 }); rosto(Q.ro, null, t, 'desconfiado', { look: [.2, -.1] }); move(cm, [5.2, 1.4, 36.35], [5.12, 1.4, 36.42], [R0[0], 1.25, R0[1]], [R0[0], 1.27, R0[1]], ss(t, a, b - a)); }, { fov: 38 })],
  // 589.0 — ele entrega o celular: a mão do capitão fecha no aparelho
  [T.ini(58) - .05, (a, b) => portao(a, b, (Q) => { const cel = E.celular(); const tP = a + .8; let quem = 'gu'; const fG = naMao(Q.c, Q.gu, cel, 'R', [0, -.05, .05], [-1.3, 0, 0]); const fR = naMao(Q.c, Q.ro, cel, 'L', [0, -.05, .05], [-1.3, 0, 0]); return (t, k, cm) => {
    Q.ro.place(R0[0], R0[1], 0, PI / 2); const P = [4.93, .95, 37.4]; const vr = ss(t, a + .1, .6); const q0 = maoColdre(Q.ro, soma(vivo(t, 6, .3), { headX: 10 })); const pR = t < tP ? V3([4.7, .8, 37.6]).lerp(V3(P), vr) : V3([lerp(4.93, 4.75, ss(t, tP + .2, .6)), lerp(.95, 1.0, ss(t, tP + .2, .6)), 37.5]); alcanca(Q.ro, 'L', pR, q0);
    Q.gu.place(GP[0], GP[1], 0, -PI / 2); const pG = t < tP ? V3(P).add(V3([.06, 0, 0])) : V3([lerp(5.0, 5.25, ss(t, tP, .6)), lerp(.95, .75, ss(t, tP, .6)), 37.3]); alcanca(Q.gu, 'R', pG, vivo(t, 1, .3)); if (t < tP) fG(); else fR();
    rosto(Q.ro, null, t, 'desconfiado', { look: [0, -.4] }); rosto(Q.gu, null, t, 'preocupado'); move(cm, [5.15, 1.25, 36.35], [5.1, 1.22, 36.45], [4.93, .95, 37.4], [4.85, .98, 37.45], ss(t, a, b - a)); }; }, { fov: 40 })],
  // 591.4 — close na tela: o dedo do capitão rolando a lista de A até Z; ROCHA não aparece
  [T(58, 'o capitao') - .05, (a, b) => portao(a, b, (Q) => { const P = [5.6, 1.25, 35.0]; const CC = celClose(Q.c, P, [-.3, 0, 0], '#B88462'); return (t, k, cm) => { roPose(Q, t); const r = ss(t, a + .3, T(58, 'e o nome') - a - .2);
    const sw = Math.max(0, Math.sin((t - a) * 5)); CC(telaLista(r), Math.round(r * 200), .75 + .25 * sw, [0, .5 - sw * .9]); move(cm, [5.6, 1.4, 35.42], [5.6, 1.38, 35.38], P, P, ss(t, a, b - a)); return { bloom: .25 }; }; }, { fov: 40 })],
  // 595.8 — ele levanta os olhos pros policiais: a câmera passa pelos rostos, todos com "2"
  [T(58, 'e o nome') - .05, (a, b) => portao(a, b, (Q) => (t, k, cm) => { Q.ro.place(R0[0], R0[1], 0, PI / 2 + PI * ss(t, a, .7)); maoColdre(Q.ro, vivo(t, 6, .3)); rosto(Q.ro, null, t, 'surpreso');
    const u = clamp((t - a) / (b - a)); move(cm, [6.6, 1.45, 34.9], [6.6, 1.5, 38.7], [0, 1.2, 35.6], [0, 1.2, 38.2], u); return {}; }, { fov: 44 })],
  // 600.3 — "Terça, vinte e duas horas, Alphaville?": a mandíbula tremendo de raiva
  [T.ini(59) - .05, (a, b) => portao(a, b, (Q) => (t, k, cm) => { roPose(Q, t, { headX: -4 + Math.sin(t * 30) * 1.2 }); rosto(Q.ro, 'ro', t, 'bravo', { look: [.2, 0] }); move(cm, [6.85, 1.52, 37.15], [6.7, 1.52, 37.2], [R0[0], 1.45, R0[1]], [R0[0], 1.45, R0[1]], ss(t, a, b - a)); }, { fov: 36 })],
  // 603.2 — "Décimo segundo andar, heliponto no teto"
  [T.ini(60) - .05, (a, b) => portao(a, b, (Q) => (t, k, cm) => { roPose(Q, t); Q.gu.place(G0[0], G0[1], 0, -PI / 2); Q.gu.pose(soma(vivo(t, 1, .4), { shL: [60 + 30 * ss(t, T(60, 'heliponto') - .3, .3), 30], elL: 30 })); rosto(Q.gu, 'gu', t, 'determinado');
    move(cm, [6.5, 1.3, 36.2], [6.6, 1.28, 36.3], [G0[0], 1.0, G0[1]], [G0[0], 1.0, G0[1]], ss(t, a, b - a)); })],
  // 605.7 — close: a mão do capitão sai do coldre e se fecha em punho do lado do corpo
  [T.ini(61) - .05, (a, b) => portao(a, b, (Q) => (t, k, cm) => { const { ro } = Q; ro.place(R0[0], R0[1], 0, PI / 2); const w = ss(t, T(61, 'tirou') - .1, .7); const [lado, p] = coldre(ro); const base = soma(vivo(t, 6, .3), { ['sh' + lado]: [5, 8], ['el' + lado]: 25 });
    if (w < 1) alcanca(ro, lado, V3([p.x, p.y + .03, p.z]).lerp(ro.root.localToWorld(V3([lado === 'R' ? -.32 : .32, .55, .05])), w), base); else ro.pose(base); rosto(ro, null, t, 'bravo');
    move(cm, [p.x + .25, p.y + .2, p.z - 1.15], [p.x + .2, p.y + .18, p.z - 1.0], [p.x, p.y, p.z], [p.x, p.y - .02, p.z], ss(t, a, b - a)); return { vig: .6 }; }, { fov: 40 })],
  // 607.4 — o reflexo na viatura: o zero gira de volta pro 2, flash verde
  [T(61, 'e o zero') - .05, (a, b) => portao(a, b, (Q) => (t, k, cm) => { Q.ro.place(R0[0], R0[1], 0, PI / 2); Q.ro.pose(vivo(t, 6, .3)); Q.gu.pose(vivo(t, 1, .3)); rosto(Q.gu, null, t, t > T(61, 'dois') ? 'surpreso' : 'preocupado');
    reflexoCam(cm, t, a, b, Q); return t > T(61, 'dois') ? { bloom: .7 } : { sat: .8 }; }, { fov: 27 })],
  // 611.7 — e o do capitão sobe: 2 → 8.500
  [T(61, 'e o do') - .05, (a, b) => portao(a, b, (Q) => (t, k, cm) => { Q.ro.place(R0[0], R0[1], 0, PI / 2); Q.ro.pose(soma(vivo(t, 6, .3), { shR: [5, 8], elR: 25, shL: [5, 8], elL: 25 })); rosto(Q.ro, null, t, 'determinado');
    move(cm, [6.7, 1.25, 37.1], [6.55, 1.3, 37.2], [R0[0], 1.3, R0[1]], [R0[0], 1.4, R0[1]], ss(t, a, b - a)); return { bloom: .6 }; }, { fov: 40 })],
  // 614.4 — ele vira pros policiais
  [T(61, 'ele virou') - .05, (a, b) => portao(a, b, (Q) => (t, k, cm) => { const w = ss(t, a + .1, .9); Q.ro.place(R0[0], R0[1], 0, PI / 2 + PI * w); Q.ro.pose(soma(vivo(t, 6, .3), w > 0 && w < 1 ? andar(t, { amp: .25 }) : {})); rosto(Q.ro, 'ro', t, 'determinado');
    move(cm, [7.4, 1.6, 35.0], [7.3, 1.7, 35.3], [3, 1.3, 37], [2.5, 1.3, 37], ss(t, a, b - a)); }, { fov: 46 })],
  // 617.2 — "metade fica aqui... a outra metade vem comigo": ele divide com a mão e os policiais se separam de verdade (portão / viaturas)
  [T(61, 'metade') - .05, (a, b) => portao(a, b, (Q) => (t, k, cm) => { const { ro, pol } = Q; ro.place(R0[0], R0[1], 0, PI * 1.5); const g1 = ss(t, a + .1, .5) * (1 - ss(t, T(61, 'a outra') - .1, .4)), g2 = ss(t, T(61, 'a outra'), .5);
    ro.pose(soma(vivo(t, 6, .3), { shR: [70 * g1, 60 * g1], elR: 10, shL: [70 * g2, 60 * g2], elL: 10 })); rosto(ro, 'ro', t, 'determinado');
    pol.forEach((p, j) => { const [x0, z0] = PBLOCO(j); const row = j % 4; const t0 = (row < 2 ? T(61, 'fica') : T(61, 'vem comigo')) + .2 + (3 - Math.floor(j / 4)) * .25; const d = Math.max(0, (t - t0) * 1.15);
      const P = row < 2 ? [[x0, z0], [row === 0 ? 6.6 : 7.4, z0], [row === 0 ? 6.6 : 7.4, 26]] : [[x0, z0], [x0 - 30, z0]]; const [x, z, ry, anda] = caminho(P, d); p.place(x, z, 0, d > 0 ? ry : PI / 2); p.pose(d > 0 && anda ? andar(t + j * .3, { amp: .55 }) : vivo(t, j, .35)); p._mexeu = true; rosto(p, null, t, 'determinado'); });
    move(cm, [6.5, 2.2, 29.0], [6.0, 7.5, 27.5], [4, .8, 36.5], [3, .5, 37.5], ss(t, a, b - a)); }, { fov: 50 })],
];

// ================================================================= CENA 20 — O ÚLTIMO DIA
const RAIOS = [624.1, 627.4, 632.8, 646.6, 655.0, 658.8, 661.4];
const tc = (X) => { const a = .55, r = 5.06; return { n: [Math.sin(a), 0, Math.cos(a)], tg: [Math.cos(a), 0, -Math.sin(a)], p: [Math.sin(a) * r, 1.6, Math.cos(a) * r] }; };
const GT = (k = 1.25) => { const { n, p } = tc(); return [p[0] + n[0] * k, p[2] + n[2] * k]; };
function salaCtrl(a, b, fn) { return cena(a, b, { fov: 44, bg: '#0A0A10', perto: .05 }, (c) => { const S = D.salaControle(c); const he = ator(c, E.HELENA, .2, .9, PI); he._num = true; const NH = numero(c, he, [[0, 1200]], { h: .26 });
  const gu = ator(c, E.GU, -1.3, 1.3, PI * .85); const op = ator(c, E.OPERARIO(2), 2.6, .62, PI); const Q = { S, he, gu, op, c }; const U = fn(Q);
  return (t, k, cm, u) => { S.upd(t, 1); NH.upd(t); const r = U(t, k, cm, u) || {}; return { ...ULTIMO, tint: '#FFD0D8', vig: .65, ...r }; }; }); }
const puxa = (Q, t) => { const { S, op } = Q; S.braco.rotation.x = .35 + Math.sin(t * 22) * .025; op.place(2.6, .62, 0, PI); const kn = S.braco.localToWorld(V3([0, .9, 0])); const base = soma(vivo(t, 4, .3), { lean: -10 + 6 * Math.sin(t * 6), knL: 25, knR: 25 });
  const q = alcanca(op, 'L', [kn.x + .05, kn.y, kn.z], base); alcanca(op, 'R', [kn.x - .05, kn.y, kn.z], q); rosto(op, null, t, 'bravo'); };
function tanqueCena(a, b, fn, o = {}) { return cx(a, b, (Q) => { const { X, c } = Q; const gu = ator(c, E.GU, ...GT(), PI + .55); const NG = soNoReflexo(X.chapa, numeroReflexo(c, gu, [[0, 2], [T(63, 'zero'), 0]], { h: .2 }));
  Q.gu = gu; const U = fn(Q); return (t, k, cm, u) => { NG.upd(t); X.vapor(t, 1, .8); const r = U(t, k, cm, u) || {}; return { flash: raio(t, RAIOS) * .35, ...r }; }; }, { ceu: 'tempestade', vagoes: 6, ...o }); }
const BLOCO_ULTIMO = [
  // 622.4 — QUARTA, último dia: céu roxo de tempestade, vento balançando os cabos, relâmpago
  [T(61, 'quarta-feira') - .05, (a, b) => tanqueCena(a, b, ({ gu }) => { gu.root.visible = false; return (t, k, cm) => { move(cm, [-30, 18, 46], [-24, 9, 38], [0, 8, 0], [0, 7, 0], ss(t, a, b - a)); }; }, { fov: 50 })],
  // 627.0 — o tanque 4 visto de baixo, o vapor saindo da rachadura (15:31)
  [T(61, 'quinze') - .05, (a, b) => tanqueCena(a, b, ({ gu }) => { gu.root.visible = false; return (t, k, cm) => { move(cm, [4, 1.0, 13], [3.5, 1.2, 11.5], [0, 10, 0], [0, 11, 0], ss(t, a, b - a)); }; }, { fov: 46 })],
  // 628.7 — "faltavam doze toneladas": raio-X do tanque, o líquido amarelo lá embaixo
  [T(61, 'doze') - .05, (a, b) => tanqueCena(a, b, ({ X, gu, c }) => { gu.root.visible = false; const t4 = X.tanques[0].t.children[0]; t4.material = t4.material.clone(); t4.material.transparent = true; t4.material.opacity = .3; t4.material.depthWrite = false;
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(4.9, 4.9, 1.1, 40), new THREE.MeshBasicMaterial({ color: '#D8F040', transparent: true, opacity: .75, toneMapped: false })); liq.position.y = .56; c.add(liq);
    return (t, k, cm) => { liq.scale.y = 1 + .05 * Math.sin(t * 6); move(cm, [14, 6, 16], [12, 5, 14], [0, 3, 0], [0, 2.5, 0], ss(t, a, b - a)); return { bloom: .6 }; }; }, { fov: 46 })],
  // 630.7 — sala de controle: alarme, luzes vermelhas girando, monitor "VÁLVULA 6 TRAVADA"; o operário puxa a alavanca e ela não se move
  [T(61, 'quando') - .05, (a, b) => salaCtrl(a, b, (Q) => (t, k, cm) => { puxa(Q, t); Q.he.pose(soma(vivo(t, 3, .4), { headY: 20 })); rosto(Q.he, null, t, 'medo'); Q.gu.pose(vivo(t, 1, .4)); rosto(Q.gu, null, t, 'medo');
    move(cm, [-1.0, 1.7, 2.6], [-.6, 1.6, 2.2], [1.2, 1.2, -1.6], [1.6, 1.1, -1.2], ss(t, a, b - a)); })],
  // 633.3 — "A pressão tá subindo": o ponteiro do manômetro tremendo e subindo pro vermelho
  [T.ini(62) - .05, (a, b) => salaCtrl(a, b, (Q) => (t, k, cm) => { Q.S.pressao(lerp(.68, .9, clamp((t - a) / (b - a))) + Math.sin(t * 40) * .012); puxa(Q, t); move(cm, [3.15, 1.62, -.62], [3.3, 1.61, -.6], [3.98, 1.6, -.6], [3.98, 1.6, -.6], ss(t, a, b - a)); }, )],
  // 635.0 — close na Helena, suor na testa
  [T(62, 'se a') - .05, (a, b) => salaCtrl(a, b, (Q) => { const { he, c } = Q; const su = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.017, 10, 8), new THREE.MeshToonMaterial({ color: '#E8F4FF', transparent: true, opacity: .85 })); c.add(m); return m; });
    return (t, k, cm) => { he.place(.2, .9, 0, PI * .9); he.pose(soma(vivo(t, 3, .4), { headY: -10 })); rosto(he, 'he', t, 'medo'); su.forEach((m, i) => { m.position.copy(he.headG.localToWorld(V3([i ? .1 : -.09, .42 - ((t * .2 + i * .5) % 1) * .06, .3]))); }); Q.S.pressao(.9);
      move(cm, [.58, 1.28, -.18], [.53, 1.27, -.06], [.2, 1.12, .9], [.2, 1.13, .9], ss(t, a, b - a)); }; }, )],
  // 637.6 — "doze toneladas bastam pra matar o centro de Mauá inteiro": plano largo da sala
  [T(62, 'doze') - .05, (a, b) => salaCtrl(a, b, (Q) => (t, k, cm) => { puxa(Q, t); Q.he.place(.2, .9, 0, PI * .75); Q.he.pose(soma(vivo(t, 3, .4), { shL: [50, 30], elL: 40 })); rosto(Q.he, 'he', t, 'medo'); Q.gu.pose(vivo(t, 1, .4)); rosto(Q.gu, null, t, 'preocupado', { look: [.4, 0] });
    move(cm, [-3.2, 2.2, 2.6], [-2.8, 2.0, 2.4], [0, 1.1, 0], [0, 1.1, -.2], ss(t, a, b - a)); })],
  // 641.2 — a câmera sobe pela escada em espiral do tanque 4 até a plataforma com o VOLANTE VERMELHO (15 m)
  [T.ini(63) - .05, (a, b) => tanqueCena(a, b, ({ X, gu }) => { gu.root.visible = false; return (t, k, cm) => { const u = ss(t, a, b - a); const s = lerp(-.1, .9, u); const an = X.ang(clamp(s, 0, 1)) + .3; const y = clamp(s, 0, 1) * 14 + 1.6; const R = 9.5;
    const V = X.val.getWorldPosition(new THREE.Vector3()); cm.position.set(Math.sin(an) * R, y + 1.5, Math.cos(an) * R); cm.lookAt(lerp(Math.sin(an) * 5, V.x, u * u), lerp(y, V.y + 1, u * u), lerp(Math.cos(an) * 5, V.z, u * u)); }; }, { fov: 48 })],
  // 645.9 — do lado da rachadura: o vapor amarelo-esverdeado chiando
  [T(63, 'do lado') - .05, (a, b) => tanqueCena(a, b, ({ X, gu }) => { gu.root.visible = false; return (t, k, cm) => { X.vapor(t, 1, .8); const R = X.RACHA; const n = [Math.sin(Math.atan2(R[0], R[2])), 0, Math.cos(Math.atan2(R[0], R[2]))];
    move(cm, [R[0] + n[0] * 7 + 2.4, R[1] + .6, R[2] + n[2] * 7 - 1.2], [R[0] + n[0] * 6.2 + 2.0, R[1] + .5, R[2] + n[2] * 6.2 - 1.0], R, R, ss(t, a, b - a)); return { bloom: .6 }; }; }, { fov: 42 })],
  // 649.2 — o Guilherme ao pé do tanque, o reflexo na chapa de aço com o número: 2 → zero de novo, pulsando
  [T(63, 'o guilherme') - .05, (a, b) => tanqueCena(a, b, ({ gu }) => (t, k, cm) => { const { n, tg, p } = tc(); const [gx, gz] = GT(); gu.place(gx, gz, 0, PI + .55); gu.pose(soma(vivo(t, 1, .3), ofego(t, .5))); rosto(gu, null, t, t > T(63, 'zero') ? 'triste' : 'preocupado', { look: [0, .2] });
    const c0 = [gx + n[0] * 1.0 + tg[0] * .85, 1.35, gz + n[2] * 1.0 + tg[2] * .85]; move(cm, c0, [c0[0] - n[0] * .2, 1.38, c0[2] - n[2] * .2], [p[0], 1.55, p[2]], [p[0], 1.6, p[2]], ss(t, a, b - a)); return t > T(63, 'zero') ? { sat: .8 } : {}; }, { fov: 40 })],
  // 654.0 — "e dessa vez ele sabia por quê": ele respira fundo (de frente)
  [T(63, 'e dessa') - .05, (a, b) => tanqueCena(a, b, ({ gu }) => (t, k, cm) => { const { n, tg } = tc(); const [gx, gz] = GT(); gu.place(gx, gz, 0, PI + .55); const r = Math.sin(clamp((t - a - .3) / 2) * PI); gu.pose(soma(vivo(t, 1, .2), { lean: -6 * r, shR: [10 * r, 15], shL: [10 * r, 15], headX: -8 * r })); rosto(gu, null, t, 'determinado', { blink: r > .5 ? 1 : undefined });
    move(cm, [gx - n[0] * .9 + tg[0] * .2, 1.25, gz - n[2] * .9 + tg[2] * .2], [gx - n[0] * .8 + tg[0] * .2, 1.25, gz - n[2] * .8 + tg[2] * .2], [gx, 1.2, gz], [gx, 1.22, gz], ss(t, a, b - a)); }, { fov: 40 })],
  // 657.2 — "Narrador, se eu não voltar...": ele olha pro céu roxo (cima-esquerda)
  [T.ini(64) - .05, (a, b) => tanqueCena(a, b, ({ gu }) => (t, k, cm) => { const { n, tg } = tc(); const [gx, gz] = GT(); gu.place(gx, gz, 0, PI + .55 + PI); gu.pose(soma(vivo(t, 1, .3), { headX: -28, headY: 18 })); rosto(gu, 'gu', t, 'triste', { look: [-.4, .7] });
    move(cm, [gx + n[0] * 1.3 - tg[0] * .5, 1.0, gz + n[2] * 1.3 - tg[2] * .5], [gx + n[0] * 1.15 - tg[0] * .45, 1.0, gz + n[2] * 1.15 - tg[2] * .45], [gx, 1.35, gz], [gx, 1.4, gz], ss(t, a, b - a)); }, { fov: 40 })],
  // 660.6 — "Eu não sei terminar sem você": o céu roxo, o tanque, ele pequeno lá embaixo; um relâmpago
  [T.ini(65) - .05, (a, b) => tanqueCena(a, b, ({ gu }) => (t, k, cm) => { const [gx, gz] = GT(); gu.place(gx, gz, 0, PI + .55 + PI); gu.pose(soma(vivo(t, 1, .2), { headX: -28, headY: 18 })); rosto(gu, null, t, 'triste', { look: [-.4, .7] });
    move(cm, [gx + 1.5, .5, gz + 2.5], [gx + 1.4, .55, gz + 2.3], [gx - 2, 9, gz - 4], [gx - 2.5, 10, gz - 5], ss(t, a, b - a)); return { vig: .7 }; }, { fov: 52 })],
  // 662.4 — "Então dá um jeito de eu voltar": a Helena entrega a máscara de gás e as luvas (mão entrega, mão pega)
  [T.ini(66) - .05, (a, b) => tanqueCena(a, b, ({ gu, c }) => { const { tg, n } = tc(); const [gx, gz] = GT(); const he = ator(c, E.HELENA, gx + tg[0] * .95, gz + tg[2] * .95, -PI / 2 + .55 + PI); he._num = true; const NH = numero(c, he, [[0, 1200]], { h: .26 });
    const ms = mascara(); ms.scale.setScalar(.9); const lv = luva(); const tP = a + .8; const fH = naMao(c, he, ms, 'R', [0, -.06, .1], [0, 0, 0]), fG = naMao(c, gu, ms, 'R', [0, -.06, .1], [0, 0, 0]); const fL = naMao(c, he, lv, 'L', [0, -.05, .06]);
    return (t, k, cm) => { NH.upd(t); gu.place(gx, gz, 0, PI / 2 + .55); he.place(gx + tg[0] * .95, gz + tg[2] * .95, 0, -PI / 2 + .55); const P = gu.root.localToWorld(V3([0, .95, .48]));
      const qh = alcanca(he, 'R', t < tP + .3 ? P : he.root.localToWorld(V3([-.25, .7, .15])), soma(vivo(t, 3, .3), { shL: [40, 10], elL: 60 })); fL(); rosto(he, null, t, 'preocupado');
      alcanca(gu, 'R', t > tP - .5 ? (t < tP + .4 ? P.clone().add(V3([0, 0, 0])) : gu.headG.localToWorld(V3([0, -.05, .45])).lerp(P, 1 - ss(t, tP + .4, .7))) : gu.root.localToWorld(V3([-.25, .6, .1])), vivo(t, 1, .3)); if (t < tP) fH(); else fG(); rosto(gu, 'gu', t, 'determinado');
      move(cm, [gx + n[0] * 2.0 + tg[0] * .4, 1.3, gz + n[2] * 2.0 + tg[2] * .4], [gx + n[0] * 1.8 + tg[0] * .45, 1.3, gz + n[2] * 1.8 + tg[2] * .45], [gx + tg[0] * .45, 1.1, gz + tg[2] * .45], [gx + tg[0] * .45, 1.15, gz + tg[2] * .45], ss(t, a, b - a)); }; }, { fov: 42 })],
];

export const BLOCO_E = seq([...BLOCO_PARANA, ...BLOCO_SOBE, ...BLOCO_MONTA, ...BLOCO_POLICIA, ...BLOCO_ULTIMO].sort((x, y) => x[0] - y[0]), T.ini(67) - .05);
