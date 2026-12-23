// BLOCO F (664.3 → fim): a válvula (16:04 → 16:09), os 21 milhões de zeros girando, "todos, menos um" (máscara no chão,
// capacete da Helena nos degraus, massagem com respeito, o zero no reflexo), o hospital (11.400, 23.402, a TV com o Ferraz 14.210)
// e o ônibus de quinta (senhora 11.037, Bianca 21.305, a TV da padaria com Copacabana e os "30", CTA, os dois reflexos).
import * as THREE from 'three';
import { cena, ator, rosto, soma, vivo, clamp, lerp, smooth, seq, move, andar, ofego, sentar, sentado,
  numero, soNoReflexo, numeroReflexo, vidro, alto, ULTIMO, HOSP, SE, NOITE_SP, ONIBUS, ESTRADA, COMPLEXO } from './nu_comum.js';
import { alcanca, naMao, onibusDentro, mundo, senta } from './nu_base.js';
import * as L from './nu_lugares.js';
import * as B from './nu_lugB.js';
import * as D from './nu_lugD.js';
import * as E from './nu_elenco.js';
import { mascara, luva } from './nu_e.js';
import { sprite } from './efeitos.js';
import { T } from './tempo.js';

const PI = Math.PI;
const V3 = (a) => new THREE.Vector3(...a);
const ss = (t, a, d) => smooth(clamp((t - a) / d));
const toonM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, ...o });
const basicM = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });

// ---------------------------------------------------------------- peças
function tela(w, h, res = 512) { const cv = document.createElement('canvas'); cv.width = res; cv.height = Math.round(res * h / w); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, side: THREE.DoubleSide }));
  let ult = null; m.draw = (fn, ch) => { if (ch != null && ch === ult) return; ult = ch; const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); fn(x, cv.width, cv.height); tx.needsUpdate = true; }; return m; }
const txt = (x, s, X, Y, px, cor, peso = 900, al = 'center') => { x.font = `${peso} ${px}px 'Inter', sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = cor; x.fillText(s, X, Y); };
/** Placar vermelho desenhado num canvas (pra imagens de TV). */
function placar2d(x, s, X, Y, px, cor = '#FF2A2A') { x.font = `900 ${px}px 'Inter', sans-serif`; const w = x.measureText(s).width + px * .5; x.fillStyle = 'rgba(10,6,8,.85)'; x.fillRect(X - w / 2, Y - px * .62, w, px * 1.24); x.shadowColor = cor; x.shadowBlur = px * .4; txt(x, s, X, Y + px * .04, px, cor); x.shadowBlur = 0; }
/** Capacete branco solto (cai e quica nos degraus). */
function capaceteSolto() { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(.31, 20, 10, 0, PI * 2, 0, PI * .5), toonM('#F8F8F4', { side: THREE.DoubleSide })); g.add(m); const aba = new THREE.Mesh(new THREE.TorusGeometry(.31, .03, 6, 24), toonM('#E8E8E2')); aba.rotation.x = PI / 2; g.add(aba); g.scale.setScalar(.46); return g; }
/** Rasgo na palma da luva (cresce de 0 a 1). */
function rasgo(lv, raio = .05) { const r = new THREE.Mesh(new THREE.PlaneGeometry(.05, .01), basicM('#3A2A1A', { side: THREE.DoubleSide })); r.position.set(0, 0, raio + .002); lv.add(r); const r2 = r.clone(); r2.position.z = -raio - .002; lv.add(r2); return (u) => { r.scale.set(.05 + u, 1 + u * 1.6, 1); r2.scale.copy(r.scale); r.visible = r2.visible = u > .01; }; }
/** Balão de comentário VAI/FICA (o mesmo do meio do vídeo). */
function balao(s) { const cv = document.createElement('canvas'); cv.width = 320; cv.height = 200; const x = cv.getContext('2d'); const cor = s === 'VAI' ? '#2A7AF0' : '#F07A1A';
  x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(10, 10, 300, 140, 60); x.fill(); x.beginPath(); x.moveTo(60, 140); x.lineTo(50, 190); x.lineTo(110, 145); x.fill(); txt(x, s, 160, 82, 86, cor);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(.24, .15), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthTest: false })); m.renderOrder = 31; return m; }
/** Botão genérico de inscrever (vermelho, sem marca). */
function botaoInscrever() { const g = new THREE.Group(); const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160; const x = cv.getContext('2d'); x.fillStyle = '#E8262A'; x.beginPath(); x.roundRect(6, 6, 500, 148, 70); x.fill(); txt(x, 'INSCREVER', 256, 82, 74, '#FFFFFF');
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.BoxGeometry(.42, .13, .05), [toonM('#B81A1E'), toonM('#B81A1E'), toonM('#B81A1E'), toonM('#B81A1E'), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), toonM('#B81A1E')]); g.add(m); g.botao = m; return g; }
/** Gente que fica parada / anda, com número. K(i) → chave do número. */
function multidao(c, pts, K, o = {}) {
  const L0 = pts.map(([x, z, ry, jeito], i) => { const def = o.def ? o.def(i) : E.GENTE((o.seed || 0) + i, o.extra ? o.extra(i) : {}); const k = ator(c, def, x, z, ry); k.jeito = jeito || 'parado'; k.x0 = x; k.z0 = z; k.ry0 = ry; k.N = numero(c, k, K(i, k), { giro: o.giro ?? .9, h: o.h }); return k; });
  const upd = (t) => L0.forEach((k, i) => { const s = (o.seed || 0) + i;
    if (k.jeito === 'anda') { const d = ((t * .9 + i * 2.3) % 8) - 4; const fx = Math.sin(k.ry0), fz = Math.cos(k.ry0); k.place(k.x0 + fx * d, k.z0 + fz * d, 0, k.ry0); k.pose(andar(t + i * .37, { amp: .5 })); }
    else if (k.jeito === 'festa') { const u = o.tFesta != null ? ss(t, o.tFesta + (i % 5) * .06, .3) : 0; const pula = u * Math.abs(Math.sin(t * 7 + i)) * .12; k.place(k.x0, k.z0, pula, k.ry0); k.pose(soma(vivo(t, s, .7), { shL: [lerp(10, 165, u), 12], shR: [lerp(10, 165, u), 12], elL: lerp(12, 20, u), elR: lerp(12, 20, u), headX: -10 * u })); }
    else if (k.jeito === 'celular') k.pose(soma({ shR: [60, 10], elR: 100, headX: 22 }, vivo(t, s, .7)));
    else k.pose(soma({ shL: [0, 9], shR: [0, 9], elL: 12, elR: 12 }, vivo(t, s, .9)));
    rosto(k, null, t, o.emo ? o.emo(t, i) : 'neutro'); k.N.upd(t); });
  return { L: L0, upd };
}
/** Pontos em grade com um pouco de bagunça. */
function grade(x0, z0, nx, nz, dx, dz, ry = 0, jeitos = ['parado']) { const P = []; let i = 0; for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) { const j = Math.sin(i * 12.9898) * 43758.5453; const r = j - Math.floor(j); P.push([x0 + a * dx + (r - .5) * dx * .5, z0 + b * dz + (r - .5) * dz * .4, ry + (r - .5) * .8, jeitos[i % jeitos.length]]); i++; } return P; }

// ================================================================= CENA 21 — A VÁLVULA
const TR = 5, TOPO = 14.05, AV = -PI / 2 + .34;           // tanque 4 no centro, raio 5, topo da plataforma, ângulo da válvula 6
const rad = (a, r, y = TOPO) => [Math.sin(a) * r, y, Math.cos(a) * r];
const RY_IN = (a) => a + PI;                                  // virado pro centro do tanque
const GV = rad(AV, 6.0);                                      // onde ele fica de frente pro volante
const AS = AV + .2;                                           // onde ele cai sentado (encostado na grade)
const AD = AV + .32;                                           // onde ele fica deitado pra massagem
const RELOGIO = [[T(67, 'dezesseis', 1), '16:04'], [T(67, 'dezesseis', 2), '16:06'], [T(67, 'dezesseis', 3), '16:08'], [T(67, 'dezesseis', 4), '16:09']];
const T_GIRA1 = T(67, 'cedeu') + .1, T_MEIA = T(67, 'meia') + .1, T_FECHA = T(67, 'fechou') - .2;
/** Quanto o volante girou (rad) e o quanto está travado (tremor). */
const giro = (t) => (t < T_GIRA1 ? 0 : t < T_MEIA ? PI / 2 * ss(t, T_GIRA1, .25) : t < T_FECHA ? PI / 2 + PI / 2 * ss(t, T_MEIA, .5) : PI + PI * 1.4 * ss(t, T_FECHA, .5));
function topo(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 44, bg: '#0E1428', perto: o.perto ?? .05 }, (c) => {
    const X = D.complexo(c, { ceu: 'tempestade', vagoes: 6 }); const gu = ator(c, E.GU, GV[0], GV[2], RY_IN(AV)); gu.root.position.y = TOPO;
    const ms = mascara(); ms.scale.setScalar(.62); gu.headG.add(ms); ms.position.set(0, .2, .25); ms.visible = o.mascara !== false;
    // luvas: as mãos dele ficam amarelas (luva grossa), com o rasgo na palma direita
    const corLuva = toonM('#E8C21A'); let raioMao = .05; const pele = []; for (const h of [gu.hands.R, gu.hands.L]) h.traverse((m) => { if (m.isMesh) { pele.push([m, m.material]); m.material = corLuva; if (m.geometry) { m.geometry.computeBoundingSphere(); raioMao = Math.max(raioMao * 0, m.geometry.boundingSphere.radius) || raioMao; } } });
    const lvR = gu.hands.R, lvL = gu.hands.L; const fR = () => {}, fL = () => {}; const rg = rasgo(lvR, raioMao);
    // chapa de aço polida (caixa de comando) no topo: é ali que aparece o reflexo do número dele
    const esp = vidro(.9, 1.2, { cor: '#8A94A4', res: 1024 }); const pe = rad(AV + .47, TR + .9, TOPO + .75); esp.position.set(...pe); esp.lookAt(...(o.olhaEsp || rad(AS, 6.0, TOPO + .75))); c.add(esp);
    const cx = new THREE.Mesh(new THREE.BoxGeometry(.98, 1.5, .4), toonM('#6A7078')); cx.position.copy(esp.position).add(V3([0, -.08, 0])); cx.quaternion.copy(esp.quaternion); cx.translateZ(-.26); c.add(cx);
    const NG = soNoReflexo(esp, numeroReflexo(c, gu, o.K || [[0, 0]], { h: o.h || .32, ...(o.dy ? { dy: o.dy } : {}) }));
    const Q = { X, gu, c, ms, lvR, lvL, fR, fL, rg, esp, NG, vapor: o.vapor ?? 1 }; const U = fn(Q);
    return (t, k, cm, u) => { X.vento(t, 2.2); X.vapor(t, Q.vapor, .8); X.vol.rotation.z = giro(t); const r = U(t, k, cm, u) || {}; if (Q.luvas === false) pele.forEach(([m, mt]) => { m.material = mt; }); NG.upd(t); return { ...ULTIMO, ...r }; }; }); }
/** Mãos no volante (seguem o aro quando ele gira). */
function noVolante(Q, t, base, treme = 0) { const { X, gu } = Q; const g = giro(t); X.vol.updateWorldMatrix(true, false); const a1 = PI * .82 - g, a2 = PI * .18 - g;
  const pL = X.vol.localToWorld(V3([Math.cos(a1) * .42, Math.sin(a1) * .42, .02])), pR = X.vol.localToWorld(V3([Math.cos(a2) * .42, Math.sin(a2) * .42, .02]));
  const tr = Math.sin(t * 38) * .008 * treme; pL.y += tr; pR.y -= tr; const q = alcanca(gu, 'L', pL, base); alcanca(gu, 'R', pR, q); }
/** Subida na escada em espiral: posição e direção no degrau s (0..1). */
function naEscada(X, k, s, t, mao = true) { const [x, y, z] = X.ptEsc(s); const [x2, , z2] = X.ptEsc(Math.min(1, s + .01)); const ry = Math.atan2(x2 - x, z2 - z); k.root.position.set(x, y + .04, z); k.root.rotation.set(0, ry, 0); k.noChao = true;
  const base = soma(andar(t * 1.2, { amp: .55 }), { lean: 10 }); k.pose(base); if (mao) { const [px, py, pz] = X.ptEsc(Math.min(1, s + .015), .62); alcanca(k, 'L', [px, py + 1.0 + Math.sin(t * 7) * .03, pz], base); } return ry; }

const BLOCO_VALVULA = [
  // 664.3 — "Máscara, luva": ele puxa a máscara pro rosto e calça as luvas (ao pé do tanque, na tempestade)
  [T.ini(67) - .05, (a, b) => topo(a, b, (Q) => { const { gu, ms } = Q; const g0 = rad(.55, 6.3, 0); return (t, k, cm) => { gu.root.position.set(g0[0], 0, g0[2]); gu.root.rotation.y = .55; gu.noChao = false;
    const u = ss(t, a + .1, .7); ms.position.set(0, lerp(-.15, .2, u), lerp(.4, .25, u)); ms.rotation.x = lerp(.9, 0, u); const base = soma(vivo(t, 1, .3), { headX: -6 }); const pm = ms.getWorldPosition(new THREE.Vector3()); alcanca(gu, 'R', [pm.x + .06, pm.y - .05, pm.z], base); alcanca(gu, 'L', [pm.x - .06, pm.y - .05, pm.z], base);
    rosto(gu, null, t, 'determinado'); move(cm, rad(.68, 7.9, 1.35), rad(.66, 7.7, 1.33), [g0[0], 1.1, g0[2]], [g0[0], 1.15, g0[2]], ss(t, a, b - a)); }; }, { K: [[0, 0]] })],
  // 665.6 — "quinze metros de escada": ele sobe a espiral, a mão alternando no corrimão; a câmera gira junto
  [T(67, 'quinze') - .05, (a, b) => topo(a, b, (Q) => (t, k, cm) => { const s = lerp(.55, .86, clamp((t - a) / (b - a))); const ry = naEscada(Q.X, Q.gu, s, t); rosto(Q.gu, null, t, 'determinado');
    const an = Q.X.ang(s) - .35; const y = s * 14; move(cm, [Math.sin(an) * 9.5, y + 1.6, Math.cos(an) * 9.5], [Math.sin(an) * 9.5, y + 1.6, Math.cos(an) * 9.5], [Math.sin(an + .35) * 5.6, y + .9, Math.cos(an + .35) * 5.6], [Math.sin(an + .35) * 5.6, y + .9, Math.cos(an + .35) * 5.6], 0); }, { fov: 46 })],
  // 667.1 — "o vapor amarelo saindo da rachadura": névoa amarelo-esverdeada passando na frente da câmera; a viseira embaça
  [T(67, 'o vapor') - .05, (a, b) => topo(a, b, (Q) => { Q.vapor = 1.4; return (t, k, cm) => { const s = .93 + .04 * clamp((t - a) / (b - a)); naEscada(Q.X, Q.gu, s, t); rosto(Q.gu, null, t, 'determinado'); const R = Q.X.RACHA;
    const p = Q.gu.headG.getWorldPosition(new THREE.Vector3()); move(cm, [p.x + (R[0] - p.x) * .25 + .6, p.y + .2, p.z + (R[2] - p.z) * .25 + .2], [p.x + (R[0] - p.x) * .3 + .5, p.y + .15, p.z + (R[2] - p.z) * .3 + .2], [p.x, p.y - .1, p.z], [p.x, p.y - .05, p.z], ss(t, a, b - a));
    return { tint: '#E8FFB8', vig: .85, blur: .12 }; }; }, { fov: 44 })],
  // 669.4 — "agarrou o volante da válvula e girou, travado": close nas DUAS mãos de luva fechando no volante vermelho; os braços tremem
  [T(67, 'ele agarrou') - .05, (a, b) => topo(a, b, (Q) => (t, k, cm) => { const { gu } = Q; gu.root.position.set(GV[0], TOPO, GV[2]); gu.root.rotation.y = RY_IN(AV); gu.noChao = true; const base = soma(vivo(t, 1, .2), { lean: -6 * ss(t, T(67, 'girou', 1), .3) }); noVolante(Q, t, base, t > T(67, 'girou', 1) ? 1 : 0); rosto(gu, null, t, 'bravo');
    const V = Q.X.vol.getWorldPosition(new THREE.Vector3()); const o = rad(AV + .2, 6.15, TOPO + 1.2); move(cm, o, rad(AV + .18, 6.15, TOPO + 1.17), [V.x, V.y, V.z], [V.x, V.y + .02, V.z], ss(t, a, b - a)); return { vig: .6 }; }, { fov: 38 })],
  // 671.7 — "travado, girou de novo": plano médio de lado, ele força com o corpo todo e o volante não sai do lugar
  [T(67, 'travado') - .05, (a, b) => topo(a, b, (Q) => (t, k, cm) => { const { gu } = Q; gu.root.position.set(GV[0], TOPO, GV[2]); gu.root.rotation.y = RY_IN(AV); gu.noChao = true; const f = Math.sin(t * 5) * .5 + .5; const base = soma(vivo(t, 1, .2), { lean: -10 - 8 * f, knL: 15, knR: 15 }); noVolante(Q, t, base, 1.4); rosto(gu, null, t, 'bravo');
    move(cm, rad(AV - .32, 6.1, TOPO + 1.3), rad(AV - .3, 6.1, TOPO + 1.25), rad(AV - .02, 5.85, TOPO + .95), rad(AV - .02, 5.85, TOPO + .95), ss(t, a, b - a)); }, { fov: 42 })],
  // 673.4 — "a luva rasgando": close no tecido da luva rasgando na palma (sem ferimento)
  [T(67, 'a luva') - .05, (a, b) => topo(a, b, (Q) => (t, k, cm) => { const { gu } = Q; gu.root.position.set(GV[0], TOPO, GV[2]); gu.root.rotation.y = RY_IN(AV); gu.noChao = true; noVolante(Q, t, soma(vivo(t, 1, .2), { lean: -14 }), 1.6); Q.rg(ss(t, a + .2, 1.0)); rosto(gu, null, t, 'bravo');
    const h = Q.lvR.getWorldPosition(new THREE.Vector3()); const rr = Math.hypot(h.x, h.z), ah = Math.atan2(h.x, h.z); const o = rad(ah - .03, rr + .05, h.y + .42); move(cm, o, rad(ah - .025, rr + .05, h.y + .36), [h.x, h.y, h.z], [h.x, h.y, h.z], ss(t, a, b - a)); return { vig: .7 }; }, { fov: 30, perto: .02 })],
  // 674.7 — 16:04 / 16:06: ele no topo, sozinho na tempestade, puxando; a câmera gira em volta (relógio na tela)
  [T(67, 'dezesseis', 1) - .05, (a, b) => topo(a, b, (Q) => (t, k, cm) => { const { gu } = Q; gu.root.position.set(GV[0], TOPO, GV[2]); gu.root.rotation.y = RY_IN(AV); gu.noChao = true; Q.rg(1); const f = Math.sin(t * 4) * .5 + .5; noVolante(Q, t, soma(vivo(t, 1, .2), { lean: -12 - 8 * f }), 1.2); rosto(gu, null, t, 'bravo');
    const an = lerp(AV + .9, AV + .35, ss(t, a, b - a)); move(cm, rad(an, 12, TOPO + 4), rad(an, 11, TOPO + 3), rad(AV, 5.9, TOPO + .8), rad(AV, 5.9, TOPO + .8), 0); }, { fov: 44 })],
  // 677.0 — "o volante cedeu um quarto de volta": o volante gira 90° (CLANK)
  [T(67, 'o volante', 2) - .05, (a, b) => topo(a, b, (Q) => (t, k, cm) => { const { gu } = Q; gu.root.position.set(GV[0], TOPO, GV[2]); gu.root.rotation.y = RY_IN(AV); gu.noChao = true; Q.rg(1); noVolante(Q, t, soma(vivo(t, 1, .2), { lean: -12 }), t < T_GIRA1 ? 1 : .2); rosto(gu, null, t, t > T_GIRA1 + .2 ? 'surpreso' : 'bravo');
    const V = Q.X.vol.getWorldPosition(new THREE.Vector3()); move(cm, rad(AV - .2, 6.15, TOPO + 1.2), rad(AV - .18, 6.15, TOPO + 1.15), [V.x, V.y, V.z], [V.x, V.y, V.z], ss(t, a, b - a)); }, { fov: 40 })],
  // 679.0 — 16:08 "meia volta", 16:09: por cima do ombro, o volante girando mais
  [T(67, 'dezesseis', 3) - .05, (a, b) => topo(a, b, (Q) => (t, k, cm) => { const { gu } = Q; gu.root.position.set(GV[0], TOPO, GV[2]); gu.root.rotation.y = RY_IN(AV); gu.noChao = true; Q.rg(1); const f = Math.sin(t * 5) * .5 + .5; noVolante(Q, t, soma(vivo(t, 1, .2), { lean: -12 - 6 * f }), .8); rosto(gu, null, t, 'bravo');
    move(cm, rad(AV + .06, 6.35, TOPO + 1.8), rad(AV + .05, 6.32, TOPO + 1.78), rad(AV, 5.6, TOPO + .95), rad(AV, 5.6, TOPO + .95), ss(t, a, b - a)); }, { fov: 44 })],
  // 682.2 — "colocou o pé na grade, puxou com o corpo inteiro": plano lateral, o pé apoiado no pé da válvula, o corpo inclinado pra trás (câmera lenta)
  [T(67, 'ele colocou') - .05, (a, b) => topo(a, b, (Q) => (t, k, cm) => { const { gu } = Q; gu.root.position.set(GV[0], TOPO, GV[2]); gu.root.rotation.y = RY_IN(AV); gu.noChao = true; Q.rg(1); const pe = ss(t, a + .2, .5), pu = ss(t, T(67, 'puxou'), .6);
    noVolante(Q, t, soma(vivo(t, 1, .15), { hipR: [lerp(0, 55, pe), 0], knR: lerp(0, 50, pe), knL: 10 + 12 * pu, lean: -10 - 22 * pu }), .6); rosto(gu, null, t, 'bravo');
    move(cm, rad(AV - .36, 6.05, TOPO + .9), rad(AV - .34, 6.05, TOPO + .95), rad(AV - .03, 5.85, TOPO + .7), rad(AV - .03, 5.85, TOPO + .75), ss(t, a, b - a)); return { sat: 1.1 }; }, { fov: 44 })],
  // 685.1 — "e a válvula fechou": o volante gira até o fim e trava (TUM); o chiado da rachadura para
  [T(67, 'e a valvula') - .05, (a, b) => topo(a, b, (Q) => (t, k, cm) => { const { gu } = Q; Q.vapor = 1 - ss(t, T_FECHA + .5, .4); gu.root.position.set(GV[0], TOPO, GV[2]); gu.root.rotation.y = RY_IN(AV); gu.noChao = true; Q.rg(1); noVolante(Q, t, soma(vivo(t, 1, .2), { lean: -16 * (1 - ss(t, T_FECHA + .5, .5)) }), 0); rosto(gu, null, t, t > T_FECHA + .6 ? 'surpreso' : 'bravo');
    const V = Q.X.vol.getWorldPosition(new THREE.Vector3()); move(cm, rad(AV + .21, 6.15, TOPO + 1.0), rad(AV + .19, 6.15, TOPO + 1.02), [V.x, V.y, V.z], [V.x, V.y, V.z], ss(t, a, b - a)); return { flash: Math.max(0, 1 - Math.abs(t - T_FECHA - .55) * 6) * .25 }; }, { fov: 36 })],
  // 686.3 — "e o último cloro correu pro vagão seis": raio-X dos canos, o último líquido indo pro vagão 6 (0 T)
  [T(67, 'e o ultimo') - .05, (a, b) => topo(a, b, (Q) => { Q.vapor = 0; Q.gu.root.visible = false; return (t, k, cm) => { Q.X.raioX(1 - ss(t, b - .8, .6) * .7, t); move(cm, [12, 4.5, 6], [15, 3.8, 4.5], [20, 1.4, 0], [21, 1.4, -6], ss(t, a, b - a)); return { bloom: 1.0, tint: '#C8D0FF', exposure: .8 }; }; }, { fov: 48 })],
];

// ---------------------------------------------------------------- 21 milhões de zeros
const T_GIRAM = T(67, 'giraram');
const zeroAlto = (i) => [[0, 0], [T_GIRAM + (i % 7) * .05, alto(i + 300)]];
/** Mauá: a portaria do complexo e o ponto de ônibus cheio, todos com 0. */
const mtgMaua = (a, b) => cena(a, b, { fov: 46, bg: '#2A2440', perto: .1 }, (c) => { D.complexo(c, { ceu: 'tempestade', vagoes: 6 }); const M = multidao(c, grade(9, 36.6, 6, 2, 1.0, .9, 0, ['parado', 'celular']), zeroAlto, { seed: 400, h: .3 });
  return (t, k, cm) => { M.upd(t); move(cm, [11, 1.7, 41.5], [12.6, 1.65, 41.2], [11.5, 1.2, 36.5], [12.6, 1.2, 36.5], clamp((t - a) / (b - a))); return { ...ULTIMO, sat: 1.35 }; }; });
/** São Paulo: a Praça da Sé lotada. */
const mtgSe = (a, b, o = {}) => cena(a, b, { fov: o.fov || 46, bg: '#8CCAF4', perto: .3 }, (c) => { const P = B.pracaSe(c); const M = multidao(c, grade(-3, -2, 8, 6, 1.4, 1.5, 0, ['parado', 'festa', 'celular', 'festa']), o.K || zeroAlto, { seed: 500, tFesta: T_GIRAM + .3, h: .32, emo: (t) => (t > T_GIRAM + .2 ? 'feliz' : 'neutro') });
  return (t, k, cm) => { M.upd(t); P.pombos.upd(t, T_GIRAM + .2); P.porta.abre(0); const r = o.cam ? o.cam(t, cm, M) : move(cm, [3, 2.2, 10], [5, 2.1, 9.6], [2.5, 1.2, 2], [4, 1.2, 2], clamp((t - a) / (b - a))); return { ...SE, ...(r || {}) }; }; });
/** Guarulhos: a rodovia com o trânsito parado e as pessoas fora dos carros. */
const mtgRodovia = (a, b) => cena(a, b, { fov: 46, bg: '#9AD0F8', perto: .2 }, (c) => { B.rodovia(c); const M = multidao(c, grade(1.5, -30, 3, 6, 2.2, 2.2, -PI / 2, ['parado', 'celular']), zeroAlto, { seed: 600, h: .3 });
  return (t, k, cm) => { M.upd(t); move(cm, [-2, 2.2, -16], [-1.5, 2.1, -18], [4, 1.2, -26], [4.5, 1.2, -28], clamp((t - a) / (b - a))); return { ...ESTRADA }; }; });
/** Osasco: uma rua com ônibus e calçada cheia. */
const mtgRua = (a, b) => cena(a, b, { fov: 46, bg: '#9AD0F8', perto: .2 }, (c) => { L.ruaManha(c, { seed: 61 }); const M = multidao(c, grade(3.6, -12, 2, 9, 1.0, 1.4, -PI / 2, ['anda', 'parado', 'celular']), zeroAlto, { seed: 700, h: .3 });
  return (t, k, cm) => { M.upd(t); move(cm, [-1.5, 1.6, -1], [-1.2, 1.6, -3], [4, 1.3, -8], [4, 1.3, -10], clamp((t - a) / (b - a))); return { ...ONIBUS }; }; });
/** Plano aéreo da Grande São Paulo à noite: luzes verdes subindo como fogos. */
function aereo(a, b) { return cena(a, b, { fov: 50, bg: '#060818', perto: 1 }, (c) => { c.background = new THREE.Color('#070A1E'); c.fog = new THREE.Fog('#0A0E26', 60, 260); c.add(new THREE.HemisphereLight('#5A6AC8', '#0A0812', .7));
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), toonM('#14162A')); chao.rotation.x = -PI / 2; c.add(chao);
  const cores = ['#3A3E5A', '#4A3E5A', '#2E3A52']; for (let i = 0; i < 160; i++) { const r = Math.sin(i * 91.7) * 1e4; const f = r - Math.floor(r); const x = ((i % 16) - 8) * 14 + f * 6, z = (Math.floor(i / 16) - 5) * 14 - f * 5; const h = 6 + f * 30; const p = B.predioFundo(8, h, 8, cores[i % 3], i + 900); p.position.set(x, 0, z); c.add(p);
    const jan = new THREE.Mesh(new THREE.PlaneGeometry(6, h * .8), basicM(['#FFD88A', '#9AD8FF', '#FFB86A'][i % 3], { transparent: true, opacity: .35 })); jan.position.set(x, h * .45, z + 4.05); c.add(jan); }
  for (let k = 0; k < 18; k++) { const rua = new THREE.Mesh(new THREE.PlaneGeometry(2, 300), basicM('#FFC86A', { transparent: true, opacity: .45 })); rua.rotation.x = -PI / 2; rua.position.set((k - 9) * 14 + 7, .05, 0); c.add(rua); }
  const fogos = []; for (let i = 0; i < 260; i++) { const s = sprite('#5AFF7A', 4, 0, true); c.add(s); const r = Math.sin(i * 33.1) * 1e4; const f = r - Math.floor(r); s.userData = { x: (f - .5) * 220, z: (((i * 7) % 100) / 100 - .7) * 200, t0: a + .2 + f * 1.4, v: 8 + f * 10 }; fogos.push(s); }
  return (t, k, cm) => { fogos.forEach((s) => { const d = t - s.userData.t0; s.visible = d > 0; if (d > 0) { s.position.set(s.userData.x, 2 + d * s.userData.v, s.userData.z); s.material.opacity = Math.max(0, 1 - d / 2.2); s.scale.setScalar(3 + d * 3); } });
    move(cm, [0, 70, 110], [0, 60, 80], [0, 0, -20], [0, 10, -30], ss(t, a, b - a)); return { ...NOITE_SP, bloom: 1.2, tint: '#D8FFE0' }; }; }); }

const BLOCO_ZEROS = [
  [T(67, 'e em') - .05, mtgMaua],
  [T(67, 'em sao') - .05, mtgSe],
  [T(67, 'em guarulhos') - .05, mtgRodovia],
  [T(67, 'em osasco') - .05, mtgRua],
  // 693.1 — "vinte e um milhões de zeros giraram ao mesmo tempo": TODOS os zeros giram juntos e explodem em verde
  [T(67, 'vinte') - .05, (a, b) => mtgSe(a, b, { cam: (t, cm) => { move(cm, [1, 7, 15], [2.5, 3.6, 10.5], [2, 1.2, 2], [2.5, 1.5, 2], ss(t, a, b - a)); return { bloom: t > T_GIRAM ? .9 : .4 }; } })],
  // 696.4 — "como um estádio inteiro virando o placar": aérea noturna com luzes verdes subindo como fogos
  [T(67, 'como um') - .05, aereo],
  // 698.7 — "oito mil, quinze mil, trinta mil": closes de gente com números enormes girando
  [T(67, 'oito mil') - .05, (a, b) => mtgSe(a, b, { fov: 38, K: (i) => [[0, 0], [T_GIRAM, i === 11 ? 8000 : i === 23 ? 15000 : i === 35 ? 30000 : alto(i + 300)]], cam: (t, cm, M) => { const q = t < T(67, 'quinze', 2) ? M.L[11] : t < T(67, 'trinta', 1) ? M.L[23] : M.L[35]; const h = q.headG.getWorldPosition(new THREE.Vector3()); move(cm, [h.x + .15, h.y + .45, h.z + 1.1], [h.x + .15, h.y + .45, h.z + 1.1], [h.x, h.y + .32, h.z], [h.x, h.y + .32, h.z], 0); return { bloom: .8 }; } })],
];

// ---------------------------------------------------------------- todos, menos um
/** Ele deitado de costas no chão da plataforma (cabeça pra fora do ângulo a). */
function deita(k, a, r, y = TOPO) { const [x, , z] = rad(a, r); k.noChao = true; if (k.sombra) k.sombra.visible = false; k.root.rotation.order = 'YXZ'; k.root.rotation.set(-PI / 2, a + PI / 2, 0); k.root.position.set(x, y + .12, z); }
const T_SENTA = T(67, 'caiu') - .05, T_TIRA = T(67, 'tirou'), T_TREME = T(67, 'tremeu');
const posMasc = (Q) => { const p = rad(AS + .09, 5.95, TOPO + .03); return p; };
const BLOCO_UM = [
  // 701.4 — "todos, menos um": CORTE SECO pro silêncio. No topo do tanque ele ainda segura o volante, balança... e cai sentado encostado na grade
  [T(67, 'todos') - .05, (a, b) => topo(a, b, (Q) => { Q.vapor = 0; return (t, k, cm) => { const { gu } = Q; Q.rg(1); const s = ss(t, T_SENTA, .5);
    if (t < T_SENTA) { gu.root.position.set(GV[0], TOPO, GV[2]); gu.root.rotation.y = RY_IN(AV); gu.noChao = true; noVolante(Q, t, soma(vivo(t, 1, .2), { lean: 4 + Math.sin(t * 2) * 4, knL: 10, knR: 10 }), 0); rosto(gu, null, t, 'cansado', { blink: Math.sin(t * 3) > .6 ? 1 : undefined }); }
    else { const p0 = GV, p1 = rad(AS, 6.0); gu.root.position.set(lerp(p0[0], p1[0], s), TOPO + (-.3 * s), lerp(p0[2], p1[2], s)); gu.root.rotation.y = AS + PI; gu.noChao = true; gu.pose(soma(sentado({ shL: [20, 12], shR: [20, 12], elL: 20, elR: 20, lean: -14 * s, headX: 10 * s }), vivo(t, 1, .15))); rosto(gu, null, t, 'cansado'); }
    move(cm, rad(AV - .6, 9.5, TOPO + 2.2), rad(AV - .55, 9.2, TOPO + 2.0), rad(AV + .08, 6.0, TOPO + .6), rad(AV + .12, 6.0, TOPO + .5), ss(t, a, b - a)); return { sat: .8, vig: .7 }; }; }, { fov: 40 })],
  // 705.8 — "tirou a máscara": ele tira a máscara devagar e ela cai do lado dele (fica no chão da plataforma)
  [T(67, 'tirou') - .05, (a, b) => topo(a, b, (Q) => { Q.vapor = 0; const { gu, ms, c } = Q; return (t, k, cm) => { Q.rg(1); const p1 = rad(AS, 6.0); gu.root.position.set(p1[0], TOPO - .3, p1[2]); gu.root.rotation.y = AS + PI; gu.noChao = true;
    const u = ss(t, T_TIRA, .8), cai = ss(t, T_TIRA + .8, .35); const base = soma(sentado({ shL: [20, 12], elL: 20, lean: -14, headX: 10 - 6 * u }), vivo(t, 1, .15));
    if (cai < .01) { ms.parent !== gu.headG && gu.headG.add(ms); ms.position.set(0, .2 - .05 * u, .25 + .25 * u); const pm = ms.getWorldPosition(new THREE.Vector3()); alcanca(gu, 'R', [pm.x, pm.y - .04, pm.z], base); }
    else { if (ms.parent !== c) { c.add(ms); ms.scale.setScalar(.62 * 1.0); } const pf = posMasc(Q); const p0 = gu.headG.localToWorld(V3([.15, .12, .4])); ms.position.set(lerp(p0.x, pf[0], cai), lerp(p0.y, pf[1] + .05, cai) + Math.sin(cai * PI) * .08, lerp(p0.z, pf[2], cai)); ms.rotation.set(-PI / 2 * cai, AS + PI, 0); gu.pose(soma(base, { shR: [lerp(60, 20, cai), 20], elR: 30 })); }
    rosto(gu, null, t, 'cansado', { blink: u > .5 && Math.sin(t * 2) > .3 ? 1 : undefined }); const h = rad(AS, 6.0, TOPO + .55); move(cm, rad(AS - .1, 5.1, TOPO + .85), rad(AS - .09, 5.15, TOPO + .82), h, h, ss(t, a, b - a)); return { sat: .75, vig: .7 }; }; }, { fov: 40, mascara: true })],
  // 706.9 — "e o zero em cima da cabeça dele não girou": o reflexo na chapa de aço: "0", parado
  [T(67, 'e o zero') - .05, (a, b) => topo(a, b, (Q) => { Q.vapor = 0; const { gu, ms, c } = Q; c.add(ms); return (t, k, cm) => { const pf = posMasc(Q); ms.position.set(pf[0], pf[1] + .05, pf[2]); ms.rotation.set(-PI / 2, AS + PI, 0); Q.rg(1); const p1 = rad(AS, 6.0); gu.root.position.set(p1[0], TOPO - .3, p1[2]); gu.root.rotation.y = AS + PI; gu.noChao = true;
    gu.pose(soma(sentado({ shL: [20, 12], shR: [20, 20], elL: 20, elR: 30, lean: -16, headX: 16, headY: -10 }), vivo(t, 1, .1))); rosto(gu, null, t, 'cansado', { blink: 1 });
    const e = Q.esp.position; const n = V3([0, 0, 1]).applyQuaternion(Q.esp.quaternion); const tg = V3([1, 0, 0]).applyQuaternion(Q.esp.quaternion); const cp = e.clone().addScaledVector(n, 1.1).addScaledVector(tg, .25); cp.y = TOPO + .7; move(cm, [cp.x, cp.y, cp.z], [cp.x - n.x * .15, cp.y, cp.z - n.z * .15], [e.x, e.y - .1, e.z], [e.x, e.y - .1, e.z], ss(t, a, b - a)); return { sat: .7, vig: .75 }; }; }, { fov: 40 })],
];

// ---------------------------------------------------------------- a Helena sobe, a massagem, o zero parado
function topoHelena(a, b, fn, o = {}) { return topo(a, b, (Q) => { Q.vapor = 0; const { c, ms } = Q; c.add(ms); const he = ator(c, E.HELENA, ...rad(AD - .3, 6.2).filter((_, i) => i !== 1), 0); he._num = true; const NH = numero(c, he, [[0, 1200]], { h: .26 });
  if (he.capacete) he.capacete.visible = false;
  const cap = capaceteSolto(); c.add(cap); Q.he = he; Q.NH = NH; Q.cap = cap; const U = fn(Q);
  return (t, k, cm, u) => { const pf = posMasc(Q); ms.position.set(pf[0], pf[1] + .05, pf[2]); ms.rotation.set(-PI / 2, AS + PI, 0); Q.rg(1); const r = U(t, k, cm, u) || {}; NH.upd(t); return r; }; }, { dy: .75, olhaEsp: rad(AD, 5.4, TOPO + .6), ...o }); }
/** O capacete caiu no começo da subida e ficou parado num degrau (s = .62). */
const T_CAP = T(67, 'subiu') + .2;
function capacete(Q, t) { const { X, cap } = Q; const s0 = .7, s1 = .62; const u = clamp((t - T_CAP) / 1.1); if (t < T_CAP) { cap.visible = false; return; } cap.visible = true;
  const s = lerp(s0, s1, u); const [x, y, z] = X.ptEsc(s, .1); const quica = Math.abs(Math.sin(u * PI * 3)) * (1 - u) * .45; cap.position.set(x, y + .1 + quica, z); cap.rotation.set(u * 9, u * 4, u * 2); if (u >= 1) cap.rotation.set(.35, 1, .25); }
const posCPR = (Q, t, f = 1) => { const { gu, he } = Q; deita(gu, AD, 5.7); gu.pose({ shL: [10, 30], shR: [10, 30], elL: 10, elR: 10 }); rosto(gu, null, t, 'cansado', { blink: 1 });
  const peito = gu.torsoG.localToWorld(V3([0, .12, .12])); const rp = Math.hypot(peito.x, peito.z), hx = peito.x * (rp - .62) / rp, hz = peito.z * (rp - .62) / rp; he.root.position.set(hx, TOPO - .26, hz); he.root.rotation.set(0, Math.atan2(peito.x - hx, peito.z - hz), 0); he.noChao = true; if (he.sombra) he.sombra.visible = false;
  const comp = f * Math.max(0, Math.sin(t * 2 * PI * 1.8)); const base = soma({ hipL: [0, 4], hipR: [0, 4], knL: 95, knR: 95, lean: 32 + 6 * comp }, vivo(t, 3, .1)); const p = peito.clone(); p.y += .05 - .035 * comp; const q = alcanca(he, 'R', [p.x, p.y + .02, p.z], base); alcanca(he, 'L', [p.x, p.y + .05, p.z], q); rosto(he, null, t, 'determinado', { look: [0, -.6] }); return peito; };
const BLOCO_HELENA = [
  // 710.2 — "dezesseis e onze, a doutora Helena subiu os quinze metros de escada": correndo; o capacete cai e quica degrau abaixo
  [T(67, 'dezesseis', 5) - .05, (a, b) => topoHelena(a, b, (Q) => (t, k, cm) => { const { he, X, gu } = Q; const p1 = rad(AS, 6.0); gu.root.position.set(p1[0], TOPO - .3, p1[2]); gu.root.rotation.y = AS + PI; gu.noChao = true; gu.pose(soma(sentado({ lean: -16, headX: 18, headY: -12 }), vivo(t, 1, .05))); rosto(gu, null, t, 'cansado', { blink: 1 });
    const s = lerp(.5, .78, clamp((t - a) / (b - a))); const [x, y, z] = X.ptEsc(s); const [x2, , z2] = X.ptEsc(s + .01); he.root.position.set(x, y + .04, z); he.root.rotation.set(0, Math.atan2(x2 - x, z2 - z), 0); he.noChao = true; const base = soma({ lean: 18 }, andar(t * 1.7, { amp: .8 })); he.pose(base); const [px, py, pz] = X.ptEsc(s + .015, .62); alcanca(he, 'L', [px, py + 1.0, pz], base); rosto(he, null, t, 'medo');
    capacete(Q, t); const an = X.ang(s) - .5; move(cm, [Math.sin(an) * 8.5, y + .6, Math.cos(an) * 8.5], [Math.sin(an) * 8.5, y + .6, Math.cos(an) * 8.5], [x, y + .9, z], [x, y + .9, z], 0); return { sat: .8 }; }, { fov: 46 })],
  // 712.6 — o capacete branco parado no degrau (continuidade), a Helena sumindo lá em cima
  [T(67, 'os quinze') - .05, (a, b) => topoHelena(a, b, (Q) => (t, k, cm) => { const { he, X } = Q; capacete(Q, Math.max(t, T_CAP + 2)); const s = lerp(.86, 1, clamp((t - a) / (b - a))); const [x, y, z] = X.ptEsc(Math.min(s, .995)); const [x2, , z2] = X.ptEsc(Math.min(1, s + .01)); he.root.position.set(x, y + .04, z); he.root.rotation.set(0, Math.atan2(x2 - x, z2 - z), 0); he.noChao = true; he.pose(soma({ lean: 18 }, andar(t * 1.7, { amp: .8 }))); rosto(he, null, t, 'medo');
    Q.gu.root.visible = false; const c0 = Q.cap.position; const pc = X.ptEsc(.6, .25); move(cm, [pc[0], pc[1] + .6, pc[2]], [pc[0], pc[1] + .75, pc[2]], [c0.x, c0.y, c0.z], [x, y + 1, z], ss(t, a + .5, b - a - .5)); return { sat: .8 }; }, { fov: 44 })],
  // 714.6 — "trinta compressões no peito, duas respirações": plano médio, com respeito (sem rosto sofrendo); mãos sobrepostas no centro do peito
  [T(67, 'trinta', 2) - .05, (a, b) => topoHelena(a, b, (Q) => (t, k, cm) => { const resp = t > T(67, 'duas') - .1 && t < T(67, 'trinta', 3) - .1; const peito = posCPR(Q, t, resp ? 0 : 1); if (resp) { Q.he.pose(soma(Q.he._ultP || {}, {})); }
    move(cm, rad(AD - .02, 6.15, TOPO + 1.65), rad(AD - .015, 6.15, TOPO + 1.6), [peito.x, TOPO + .35, peito.z], [peito.x, TOPO + .35, peito.z], ss(t, a, b - a)); return { sat: .7, vig: .7 }; }, { fov: 40 })],
  // 717.5 — a câmera fica no reflexo do aço: o "0" parado sobre ele, a Helena fazendo a massagem
  [T(67, 'trinta', 3) - .05, (a, b) => topoHelena(a, b, (Q) => (t, k, cm) => { posCPR(Q, t); const e = Q.esp.position; const n = V3(rad(AD, 5.4, TOPO + .6)).sub(e).setY(0).normalize(); const tg = V3([-n.z, 0, n.x]); const cp = e.clone().addScaledVector(n, 1.1).addScaledVector(tg, .15); cp.y = TOPO + 1.0;
    move(cm, [cp.x, cp.y, cp.z], [cp.x - n.x * .1, cp.y, cp.z - n.z * .1], [e.x, e.y + .15, e.z], [e.x, e.y + .2, e.z], ss(t, a, b - a)); return { sat: .7, vig: .75 }; }, { fov: 40 })],
  // 718.9 — "e o zero, parado": close no reflexo, o zero pulsando cada vez mais devagar
  // 720.8 — "dezesseis e catorze, o zero tremeu": um único tic de placar, e a tela corta pro BRANCO
  [T(67, 'e o zero', 2) - .05, (a, b) => topoHelena(a, b, (Q) => (t, k, cm) => { posCPR(Q, t, .8); const N = Q.NG; if (N && N.s) { const d = t - T_TREME - .1; N.s.position.x += d > 0 && d < .12 ? Math.sin(d * 160) * .012 : 0; }
    const e = Q.esp.position; const n = V3(rad(AD, 5.4, TOPO + .6)).sub(e).setY(0).normalize(); const tg = V3([-n.z, 0, n.x]); const cp = e.clone().addScaledVector(n, 1.0).addScaledVector(tg, .12); cp.y = TOPO + 1.0; move(cm, [cp.x, cp.y, cp.z], [cp.x - n.x * .35, cp.y + .02, cp.z - n.z * .35], [e.x, e.y + .25, e.z], [e.x, e.y + .3, e.z], ss(t, a, b - a));
    return { sat: .6, vig: .8, flash: ss(t, T_TREME + .5, .35) }; }, { fov: 36 })],
];


// ================================================================= CENA 22 — O HOSPITAL E A NOTÍCIA
/** Imagens da TV do quarto: celular à noite (heliponto, viaturas, o Ferraz algemado com 14.210) e a lista. */
function desenhaTV(x, W, H, t, modo) { const sh = Math.sin(t * 9) * 4, sv = Math.cos(t * 7) * 3; x.save(); x.translate(sh, sv);
  if (modo === 'lista') { x.fillStyle = '#0C1424'; x.fillRect(-10, -10, W + 20, H + 20); x.fillStyle = '#E8262A'; x.fillRect(-10, H * .76, W + 20, H * .16); txt(x, 'LISTA SECRETA DE EVACUAÇÃO', W / 2, H * .84, 34, '#FFFFFF');
    const nomes = ['ADRIANA M.', 'BRUNO T.', 'CARLA S.', 'DANIEL R.', 'EDUARDO P.', 'FERNANDA L.', 'GUSTAVO A.', 'HELIO A.', 'IGOR B.', 'JULIANA C.', 'KARINA D.', 'LUCAS F.', 'MARCOS G.', 'NÚBIA P.', 'OTÁVIO R.', 'PAULA V.'];
    const off = (t * 140) % (nomes.length * 34); for (let k = 0; k < 22; k++) { const y = 24 + k * 34 - off % 34; const n = nomes[(k + Math.floor(off / 34)) % nomes.length]; if (y > H * .74) continue; x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(40, y - 14, W - 80, 28); txt(x, n, 60, y, 24, '#E8F0FF', 700, 'left'); txt(x, (2400 - k * 13 - Math.floor(off / 34)) + '', W - 60, y, 22, '#8AA8D8', 700, 'right'); } x.restore(); return; }
  // noite, heliponto no alto do prédio, giroflex
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0A0E2A'); g.addColorStop(1, '#1A1A30'); x.fillStyle = g; x.fillRect(-10, -10, W + 20, H + 20);
  for (let k = 0; k < 14; k++) { x.fillStyle = k % 3 ? '#2A2E4A' : '#323656'; x.fillRect(k * 50 - 20, H * .3 + (k * 37) % 60, 44, H); for (let j = 0; j < 8; j++) if ((k * 7 + j * 3) % 5 < 2) { x.fillStyle = '#FFD88A'; x.fillRect(k * 50 - 12 + (j % 2) * 18, H * .34 + (k * 37) % 60 + Math.floor(j / 2) * 24, 8, 10); } }
  x.fillStyle = '#3A3E52'; x.fillRect(W * .12, H * .58, W * .76, H * .5); x.strokeStyle = '#F2C21A'; x.lineWidth = 6; x.beginPath(); x.ellipse(W * .5, H * .7, W * .22, H * .07, 0, 0, PI * 2); x.stroke(); txt(x, 'H', W * .5, H * .7, 46, '#F2C21A');
  const pisca = Math.floor(t * 5) % 2; x.fillStyle = pisca ? 'rgba(255,40,40,.35)' : 'rgba(40,90,255,.35)'; x.fillRect(-10, -10, W + 20, H + 20);
  if (modo === 'heli') { x.fillStyle = '#14161E'; x.beginPath(); x.ellipse(W * .5, H * .62, 90, 34, 0, 0, PI * 2); x.fill(); x.fillRect(W * .5 + 60, H * .6, 120, 12); x.fillRect(W * .5 - 150 + Math.sin(t * 40) * 40, H * .5, 300, 5);
    for (let k = 0; k < 5; k++) { const px = W * .2 + k * 46 + (t * 30) % 20; x.fillStyle = '#1A1A20'; x.fillRect(px, H * .62, 24, 54); x.beginPath(); x.arc(px + 12, H * .6, 13, 0, PI * 2); x.fillStyle = '#B88462'; x.fill(); txt(x, 'POLÍCIA', px + 12, H * .66, 8, '#FFFFFF'); } }
  else { // o Ferraz levado algemado, de cabeça erguida, com o 14.210 em cima
    const fx = W * .5 + Math.sin(t * .8) * 30; for (const dx of [-60, 60]) { x.fillStyle = '#1A1A20'; x.fillRect(fx + dx - 16, H * .5, 32, 110); x.beginPath(); x.arc(fx + dx, H * .47, 18, 0, PI * 2); x.fillStyle = '#C8946E'; x.fill(); txt(x, 'POLÍCIA', fx + dx, H * .58, 9, '#FFFFFF'); }
    x.fillStyle = '#6A6E78'; x.fillRect(fx - 20, H * .48, 40, 120); x.beginPath(); x.arc(fx, H * .44, 22, 0, PI * 2); x.fillStyle = '#E4BC9C'; x.fill(); x.fillStyle = '#A4A4AA'; x.beginPath(); x.arc(fx, H * .425, 22, PI, 0); x.fill(); x.strokeStyle = '#C8CCD4'; x.lineWidth = 3; x.beginPath(); x.arc(fx, H * .7, 9, 0, PI * 2); x.stroke();
    placar2d(x, '14.210', fx, H * .3, 30); }
  x.fillStyle = '#FF2A2A'; x.beginPath(); x.arc(40, 34, 9, 0, PI * 2); x.fill(); txt(x, 'TER 22:04', W - 90, 34, 22, '#FFFFFF', 700); x.restore(); }
const T_ESP = T(70, 'vinte');
function hosp(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 42, bg: '#F4FFF8', perto: .05 }, (c) => {
    const H = D.hospitalQuarto(c); const M = H.MACA; const gu = ator(c, E.GU_HOSP, M.x, M.z + .15, 0); gu.noChao = true; if (gu.sombra) gu.sombra.visible = false;
    const he = ator(c, E.HELENA_SEM, H.CAD[0], H.CAD[1], PI / 2 - .25); he._num = true; const NH = numero(c, he, [[0, 11400]], { h: .26 }); sentar(he, H.CAD[0], H.CAD[1], PI / 2 - .25, .5);
    const cur = new THREE.Mesh(new THREE.BoxGeometry(.06, .02, .05), toonM('#F8F4EC')); c.add(cur); const fCur = naMao(c, he, cur, 'L', [0, .01, .03]);
    const NG = soNoReflexo(H.esp, numeroReflexo(c, gu, [[0, 0], [T_ESP, 23402]], { h: .24, giro: 2.6 }));
    const Q = { H, gu, he, NH, c, tv: o.tv || 'heli' }; const U = fn(Q);
    return (t, k, cm, u) => { H.pulso(t, t < T.ini(69) ? 58 : 72); H.telaTV((x, W, Hh) => desenhaTV(x, W, Hh, t, Q.tv)); const r = U(t, k, cm, u) || {}; NH.upd(t); NG.upd(t); fCur(); return { ...HOSP, ...r }; }; }); }
/** Ele na maca: sobe = 0 deitado, 1 sentado. */
function naMaca(Q, t, sobe, extra = {}) { const { gu, H } = Q; const M = H.MACA; const e = gu.root.scale.y || 1; gu.root.position.set(M.x, M.y - .2 * e + .04, M.z + .25); gu.root.rotation.set(0, 0, 0);
  gu.pose(soma(sentado({ knL: 0, knR: 0, hipL: [88, 2], hipR: [88, 2], lean: lerp(-82, -8, sobe), shL: [lerp(8, 30, sobe), 14], shR: [lerp(8, 30, sobe), 14], elL: lerp(10, 60, sobe), elR: lerp(10, 60, sobe) }), vivo(t, 1, .3), extra)); }
const poseHe = (Q, t, extra = {}) => { const { he } = Q; he.pose(soma(sentado({ shL: [40, 10], elL: 70, shR: [30, 8], elR: 60, lean: 10 }), vivo(t, 3, .4), extra)); };
const BLOCO_HOSP = [
  // 723.7 — o branco vira a luz da janela; POV dele abrindo os olhos (desfocado → foco), a Helena sentada do lado
  [T.ini(68) - .05, (a, b) => hosp(a, b, (Q) => { Q.gu.root.visible = true; return (t, k, cm) => { naMaca(Q, t, 0); poseHe(Q, t); rosto(Q.he, null, t, 'preocupado', { look: [.3, .2] }); const M = Q.H.MACA; const u = ss(t, a, b - a);
    const h = Q.gu.headG.getWorldPosition(new THREE.Vector3()); move(cm, [h.x, h.y + .12, h.z + .05], [h.x, h.y + .14, h.z + .05], [h.x - .5, h.y + 1.2, h.z + 1.2], [h.x - .9, h.y + .3, h.z + .5], u); Q.gu.headG.visible = false;
    return { blur: lerp(1.2, 0, ss(t, a + .2, 2.6)), flash: 1 - ss(t, a, .8), exposure: 1.15 - .1 * u }; }; }, { fov: 52 })],
  // 727.8 — "a doutora Helena sentada do lado da cama, número onze mil e quatrocentos": sem capacete, cabelo bagunçado, curativo na mão
  [T(68, 'a doutora') - .05, (a, b) => hosp(a, b, (Q) => (t, k, cm) => { naMaca(Q, t, 0); poseHe(Q, t); rosto(Q.he, null, t, 'cansado', { look: [.4, 0] }); rosto(Q.gu, null, t, 'cansado');
    const p = Q.he.headG.getWorldPosition(new THREE.Vector3()); move(cm, [p.x + .55, p.y + .3, p.z + 1.75], [p.x + .5, p.y + .28, p.z + 1.6], [p.x, p.y + .08, p.z], [p.x, p.y + .1, p.z], ss(t, a, b - a)); }, { fov: 40 })],
  // 732.5 — HELENA "Três minutos, menino": sorriso cansado, olhos marejados; aponta com o queixo pro espelho
  [T.ini(69) - .05, (a, b) => hosp(a, b, (Q) => (t, k, cm) => { naMaca(Q, t, 0); const q = ss(t, T(69, 'espelho') - .5, .4); poseHe(Q, t, { headY: -25 * q, headX: -6 * q }); rosto(Q.he, 'he', t, 'feliz', { look: [.3 + q * .4, .05] }); rosto(Q.gu, null, t, 'cansado');
    const p = Q.he.headG.getWorldPosition(new THREE.Vector3()); move(cm, [p.x + .4, p.y + .08, p.z + 1.25], [p.x + .38, p.y + .08, p.z + 1.12], [p.x, p.y - .02, p.z], [p.x, p.y, p.z], ss(t, a, b - a)); }, { fov: 38 })],
  // 738.5 — "No espelho do quarto": ele se apoia nos cotovelos e senta devagar (a maca range); push-in no espelho
  [T.ini(70) - .05, (a, b) => hosp(a, b, (Q) => (t, k, cm) => { const s = ss(t, a + .1, 1.6); naMaca(Q, t, s, { elL: 90 * (1 - s), elR: 90 * (1 - s) }); poseHe(Q, t); rosto(Q.he, null, t, 'feliz'); rosto(Q.gu, null, t, 'surpreso', { look: [0, .1] });
    const e = Q.H.esp.position; move(cm, [e.x + .55, 1.35, e.z - 2.9], [e.x + .3, 1.4, e.z - 2.0], [e.x, 1.4, e.z], [e.x, 1.48, e.z], ss(t, a, b - a)); }, { fov: 40 })],
  // 741.5 — o reflexo dele com GIRO DE PLACAR lento, dígito por dígito: 23.402 (flash verde suave); "sessenta e quatro anos"
  [T(70, 'dele') - .05, (a, b) => hosp(a, b, (Q) => (t, k, cm) => { naMaca(Q, t, 1); poseHe(Q, t); rosto(Q.gu, null, t, t > T_ESP + 2 ? 'feliz' : 'surpreso', { look: [0, .1] }); const e = Q.H.esp.position;
    move(cm, [e.x + .25, 1.42, e.z - 1.5], [e.x + .2, 1.45, e.z - 1.25], [e.x, 1.55, e.z], [e.x, 1.62, e.z], ss(t, a, b - a)); return { bloom: .55 }; }, { fov: 38 })],
  // 746.3 — GUILHERME "Narrador, voltei": ri e chora ao mesmo tempo, olhando pro teto
  [T.ini(71) - .05, (a, b) => hosp(a, b, (Q) => (t, k, cm) => { naMaca(Q, t, 1, { headX: -24, headY: 10, shR: [110, -10], elR: 30 }); poseHe(Q, t); rosto(Q.gu, 'gu', t, 'feliz', { look: [-.2, .7] }); rosto(Q.he, null, t, 'feliz');
    const p = Q.gu.headG.getWorldPosition(new THREE.Vector3()); move(cm, [p.x + .7, p.y - .05, p.z + 1.0], [p.x + .6, p.y - .05, p.z + .9], [p.x, p.y + .05, p.z], [p.x, p.y + .08, p.z], ss(t, a, b - a)); }, { fov: 40 })],
  // 748.2 — "Voltou, e na TV do quarto": a TV no canto (sem logo): heliponto, helicóptero, policiais de colete subindo
  [T.ini(72) - .05, (a, b) => hosp(a, b, (Q) => (t, k, cm) => { naMaca(Q, t, 1, { headY: -30 }); poseHe(Q, t, { headY: -20 }); rosto(Q.gu, null, t, 'surpreso', { look: [.6, .3] }); rosto(Q.he, null, t, 'neutro', { look: [.6, .3] });
    const tv = Q.H.tv.getWorldPosition(new THREE.Vector3()); move(cm, [tv.x - 2.6, 1.5, tv.z - 1.6], [tv.x - 1.5, 1.85, tv.z - .9], [tv.x - .4, 1.4, tv.z - .5], [tv.x, 2.0, tv.z], ss(t, a, b - a)); }, { fov: 40 })],
  // 754.6 — "a Polícia Federal prendeu o assessor Raul Ferraz": a TV mostra o Ferraz algemado, de cabeça erguida, 14.210
  [T(72, 'a policia') - .05, (a, b) => hosp(a, b, (Q) => { Q.tv = 'ferraz'; return (t, k, cm) => { naMaca(Q, t, 1, { headY: -30 }); poseHe(Q, t, { headY: -20 }); rosto(Q.gu, null, t, 'desconfiado', { look: [.6, .3] });
    const tv = Q.H.tv.getWorldPosition(new THREE.Vector3()); const n = V3([0, 0, 1]).applyQuaternion(Q.H.tv.getWorldQuaternion(new THREE.Quaternion())); move(cm, [tv.x + n.x * 1.4, tv.y, tv.z + n.z * 1.4], [tv.x + n.x * 1.0, tv.y, tv.z + n.z * 1.0], [tv.x, tv.y, tv.z], [tv.x, tv.y, tv.z], ss(t, a, b - a)); }; }, { fov: 40 })],
  // 758.9 — "e a lista da Operação Sereno ... foi publicada inteira": a lista rolando, manchete genérica
  [T(72, 'e a lista') - .05, (a, b) => hosp(a, b, (Q) => { Q.tv = 'lista'; return (t, k, cm) => { naMaca(Q, t, 1, { headY: -30 }); poseHe(Q, t, { headY: -20 }); const tv = Q.H.tv.getWorldPosition(new THREE.Vector3()); const n = V3([0, 0, 1]).applyQuaternion(Q.H.tv.getWorldQuaternion(new THREE.Quaternion()));
    move(cm, [tv.x + n.x * 1.1 + .1, tv.y - .05, tv.z + n.z * 1.1], [tv.x + n.x * .9, tv.y, tv.z + n.z * .9], [tv.x, tv.y, tv.z], [tv.x, tv.y, tv.z], ss(t, a, b - a)); }; }, { fov: 40 })],
  // 764.0 — "o número do Ferraz na tela continuava catorze mil duzentos e dez": close na TV (14.210 no Ferraz)
  [T(72, 'e o numero') - .05, (a, b) => hosp(a, b, (Q) => { Q.tv = 'ferraz'; return (t, k, cm) => { naMaca(Q, t, 1, { headY: -30 }); poseHe(Q, t, { headY: -20 }); const tv = Q.H.tv.getWorldPosition(new THREE.Vector3()); const n = V3([0, 0, 1]).applyQuaternion(Q.H.tv.getWorldQuaternion(new THREE.Quaternion())); const up = .12;
    move(cm, [tv.x + n.x * .9, tv.y + up, tv.z + n.z * .9], [tv.x + n.x * .6, tv.y + up, tv.z + n.z * .6], [tv.x, tv.y + up, tv.z], [tv.x, tv.y + up, tv.z], ss(t, a, b - a)); }; }, { fov: 40 })],
  // 768.2 — GUILHERME "Ele vai viver trinta e oito anos, só que preso": sorriso de canto; a Helena solta uma risada pelo nariz
  [T.ini(73) - .05, (a, b) => hosp(a, b, (Q) => { Q.tv = 'ferraz'; return (t, k, cm) => { naMaca(Q, t, 1, { headY: -14 }); const ri = ss(t, T(73, 'preso'), .3); poseHe(Q, t, { headX: -6 * ri, shL: [55, 10], elL: 100 * ri }); rosto(Q.gu, 'gu', t, 'feliz', { look: [-.6, 0] }); rosto(Q.he, null, t, 'feliz', { look: [.6, 0] });
    const g = Q.gu.headG.getWorldPosition(new THREE.Vector3()), h = Q.he.headG.getWorldPosition(new THREE.Vector3()); const m = g.clone().lerp(h, .5); move(cm, [m.x + .4, m.y + .1, m.z + 1.9], [m.x + .3, m.y + .1, m.z + 1.6], [m.x, m.y - .05, m.z], [m.x, m.y - .05, m.z], ss(t, a, b - a)); }; }, { fov: 40 })],
];

export const BLOCO_F = seq([...BLOCO_VALVULA, ...BLOCO_ZEROS, ...BLOCO_UM, ...BLOCO_HELENA, ...BLOCO_HOSP].sort((x, y) => x[0] - y[0]), T.ini(74) - .05);
