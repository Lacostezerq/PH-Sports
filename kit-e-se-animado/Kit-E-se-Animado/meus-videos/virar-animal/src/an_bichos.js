// Bichos de "E se você pudesse virar qualquer animal?" (todos toon com contorno, unidade = metro, olham para +z).
// Quadrúpedes com pernas de verdade (IK de 2 ossos, o pé de apoio fica parado no chão enquanto anda; o alvo do pé é dado
// no espaço do bicho, então funciona com o corpo inclinado: sentado, deitado, pulando).
//   pastorAlemao (o Major), gatoPersa, ratoBranco, gamba (gambá-de-orelha-branca), onca (onça-pintada)
//   pombo, falcao (falcão-peregrino), urubu, jiboia (a Jurema)
import * as THREE from 'three';
import { tm, cyl, sph, bx, rb, toon, ctex, toonTex } from './motor/toon.js';

const O = .012;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const sombreia = (g) => g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
const basic = (cor) => new THREE.MeshBasicMaterial({ color: cor, toneMapped: false });

function osso(par, len, r0, r1, cor, mat) { const g = new THREE.Group(); par.add(g);
  const c = cyl(r1, r0, len, cor, 0, -len / 2, 0, { seg: 12, out: O }); if (mat) c.material = mat; g.add(c); const s = sph(r0, cor, 0, 0, 0, { seg: 12 }); if (mat) s.material = mat; g.add(s); return g; }
function perna(par, pos, a, b, r, cor, pe, o = {}) {
  const hp = new THREE.Group(); hp.position.set(...pos); par.add(hp); osso(hp, a, r, r * .82, cor, o.mat);
  const kn = new THREE.Group(); kn.position.y = -a; hp.add(kn); osso(kn, b, r * .8, r * .62, o.cor2 || cor, o.mat2);
  const an = new THREE.Group(); an.position.y = -b; kn.add(an); if (pe) pe(an);
  return { hp, kn, an, a, b, dobra: o.dobra ?? 1, base: new THREE.Vector3(...pos) };
}
function ik(L, y, z) {
  const dy = y - L.hp.position.y, dz = z - L.hp.position.z; let d = Math.hypot(dy, dz); const a = L.a, b = L.b; d = Math.min(d, a + b - 1e-3); d = Math.max(d, Math.abs(a - b) + 1e-3);
  const t0 = Math.atan2(-dz, -dy); const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); const be = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
  L.hp.rotation.x = t0 + L.dobra * al; L.kn.rotation.x = -L.dobra * (Math.PI - be); L.an.rotation.x = -(L.hp.rotation.x + L.kn.rotation.x);
}
function passo(p, L, h, duty = .62) { p = ((p % 1) + 1) % 1; if (p < duty) return [0, L / 2 - L * (p / duty)]; const q = (p - duty) / (1 - duty); return [Math.sin(q * Math.PI) * h, -L / 2 + L * (q * q * (3 - 2 * q))]; }
function corrente(par, n, len, r0, r1, cor, dir = 1, mat) {
  const J = []; let p = par; for (let i = 0; i < n; i++) { const j = new THREE.Group(); if (i) j.position.z = len * dir; p.add(j); const r = r0 + (r1 - r0) * i / Math.max(1, n - 1); const rn = r0 + (r1 - r0) * Math.min(1, (i + 1) / Math.max(1, n - 1));
    const m = cyl(rn, r, len * 1.08, cor, 0, 0, len / 2 * dir, { seg: 12, out: O }); m.rotation.x = Math.PI / 2; if (mat) m.material = mat; j.add(m); const s = sph(r, cor, 0, 0, 0, { seg: 12 }); if (mat) s.material = mat; j.add(s); J.push(j); p = j; } return J; }
/** Olho de bicho: branco (ou íris colorida) + pupila + brilho. Devolve o grupo (pra piscar com scale.y). */
function olhoB(par, x, y, z, r, iris = '#2A1A10', o = {}) { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g);
  const e = sph(r, iris, 0, 0, 0, { seg: 14, out: r * .12 }); g.add(e); if (o.brilha) e.material = basic(iris);
  const p = sph(r * .6, '#0C0A08', 0, 0, r * .5, { seg: 10 }); if (o.fenda) p.scale.set(.35, 1.3, .7); g.add(p);
  g.add(sph(r * .22, '#FFFFFF', r * .3 * Math.sign(x || 1), r * .35, r * .88, { seg: 8 })); g.pupila = p; return g; }

const tmp = new THREE.Vector3(); const invM = new THREE.Matrix4();
/** Base de quadrúpede. cfg: HQ, corpo(builder) → define corpo, pernas [{pos,a,b,r,dobra}], pe, cabeca(builder), cauda, passada. */
function quadrupede(cfg) {
  const g = new THREE.Group(); const corpo = new THREE.Group(); g.add(corpo); corpo.position.y = cfg.HQ;
  const pr = cfg.pr ?? .03; // raio da pata (altura do tornozelo acima do chão)
  const P = cfg.pernas.map((q) => perna(corpo, q.pos, q.a, q.b, q.r, q.cor || cfg.cor, cfg.pe, { dobra: q.dobra, cor2: q.cor2, mat: q.mat }));
  const extra = cfg.monta(corpo, g) || {};
  /** Põe o pé L no ponto (gy, gz) do espaço do bicho (g). */
  const pisa = (L, gy, gz) => { corpo.updateMatrix(); invM.copy(corpo.matrix).invert(); tmp.set(L.base.x, gy + pr, gz).applyMatrix4(invM); ik(L, tmp.y, tmp.z); };
  const k = { g, corpo, P, ...extra, HQ: cfg.HQ, pisa,
    /** Parado/sentado/deitado/agachado. o.senta 0..1, o.agacha 0..1, o.respira */
    pose(t, o = {}) { const se = o.senta || 0, ag = o.agacha || 0;
      corpo.position.y = cfg.HQ * (1 - ag * .35) + se * (cfg.sentaY ?? -cfg.HQ * .27) + Math.sin(t * (o.ofega ? 9 : 2)) * cfg.HQ * (o.ofega ? .012 : .006); corpo.position.z = 0;
      corpo.rotation.x = -se * (cfg.sentaAng ?? .6) + ag * .05 + (o.inclina || 0); corpo.rotation.z = 0;
      P.forEach((L, i) => { const tras = i >= 2; const z0 = L.base.z; pisa(L, 0, tras && se > 0 ? lerp(z0, z0 + cfg.HQ * .5, se) : z0 + (tras ? 0 : se * cfg.HQ * .15)); });
      extra.cabeca?.(t, o); },
    /** Anda/corre: x = distância (m). */
    anda(x, t, o = {}) { const cr = o.corre; const pas = (cfg.passada || .8) * (cr ? 1.8 : 1); const duty = cr ? .42 : .62; const fases = cr ? [0, .1, .5, .6] : [0, .5, .75, .25];
      corpo.position.y = cfg.HQ * (1 - (o.agacha || 0) * .3) + Math.abs(Math.sin(x / pas * Math.PI * 2)) * cfg.HQ * (cr ? .07 : .03); corpo.position.z = 0;
      corpo.rotation.x = (cr ? Math.sin(x / pas * Math.PI * 2) * .06 : 0) + (o.inclina || 0); corpo.rotation.z = Math.sin(x / pas * Math.PI * 2) * .02;
      P.forEach((L, i) => { const [fy, fz] = passo(x / pas + fases[i], pas * duty * .9, cfg.HQ * (cr ? .35 : .18), duty); pisa(L, fy, L.base.z + fz); });
      extra.cabeca?.(t, { ...o, andando: true }); },
    /** Pernas soltas (pulo, queda, morto): esticadas pra frente/trás. f = 0 encolhidas .. 1 esticadas. */
    solta(f = 1, enc = 0) { P.forEach((L, i) => { const fr = i < 2; L.hp.rotation.x = (fr ? -1 : 1) * (f * 1.1) + enc * (fr ? .6 : -.6); L.kn.rotation.x = (fr ? 1 : -1) * (.3 + enc * 1.2) * L.dobra; L.an.rotation.x = 0; }); },
  };
  sombreia(g); if (cfg.escala) g.scale.setScalar(cfg.escala); return k;
}
const pataR = (r, cor) => (an) => { const s = sph(r, cor, 0, -r * .2, r * .3, { seg: 10, out: O }); s.scale.set(1, .6, 1.35); an.add(s); };

// ================================================================ MAJOR: pastor-alemão velho, focinho grisalho, uma orelha meio caída, coleira com plaquinha
export function pastorAlemao(o = {}) {
  const cor = '#C68A48', sela = '#2A221C', gris = '#B8B0A4', claro = '#E2B880';
  return quadrupede({ HQ: .46, pr: .04, cor, passada: .85, sentaAng: .6, escala: o.escala,
    pernas: [{ pos: [.115, -.07, .3], a: .2, b: .19, r: .062, dobra: 1 }, { pos: [-.115, -.07, .3], a: .2, b: .19, r: .062, dobra: 1 },
      { pos: [.12, -.05, -.3], a: .22, b: .2, r: .075, dobra: -1 }, { pos: [-.12, -.05, -.3], a: .22, b: .2, r: .075, dobra: -1 }],
    pe: pataR(.055, claro),
    monta(corpo) {
      const tr = sph(1, cor, 0, 0, 0, { seg: 22, out: O }); tr.scale.set(.19, .19, .43); corpo.add(tr);
      const pt = sph(1, cor, 0, .02, .26, { seg: 18, out: O }); pt.scale.set(.2, .22, .22); corpo.add(pt);
      const s = sph(1, sela, 0, .07, -.04, { seg: 18 }); s.scale.set(.165, .12, .36); corpo.add(s); // sela preta nas costas
      const b = sph(1, claro, 0, -.07, .06, { seg: 14 }); b.scale.set(.13, .1, .34); corpo.add(b);
      const pesc = new THREE.Group(); pesc.position.set(0, .08, .34); corpo.add(pesc); const pm = cyl(.09, .12, .22, cor, 0, .07, .03, { seg: 14, out: O }); pm.rotation.x = .75; pesc.add(pm);
      const col = tm(new THREE.TorusGeometry(.105, .016, 8, 24), toon('#B02A2A'), { out: .004 }); col.position.set(0, .06, .04); col.rotation.x = Math.PI / 2 - .75; pesc.add(col);
      const plq = rb(.05, .055, .01, '#E8C860', 0, -.03, .13, { out: .003, r: .01 }); pesc.add(plq);
      const cab = new THREE.Group(); cab.position.set(0, .17, .1); pesc.add(cab);
      const cr = sph(.11, cor, 0, 0, 0, { seg: 18, out: O }); cr.scale.set(1, .92, 1.05); cab.add(cr); cab.add(sph(.07, sela, 0, .05, -.04, { seg: 10 }));
      const foc = rb(.1, .085, .17, gris, 0, -.035, .14, { r: .035, out: O }); cab.add(foc); // focinho grisalho
      const nar = sph(.025, '#141210', 0, -.012, .23, { seg: 10 }); nar.scale.set(1.2, .8, .8); cab.add(nar);
      const mand = new THREE.Group(); mand.position.set(0, -.075, .06); cab.add(mand); mand.add(rb(.075, .025, .14, gris, 0, -.005, .07, { r: .012, out: O }));
      const lingua = rb(.045, .012, .09, '#E07A86', 0, .005, .1, { r: .02 }); mand.add(lingua); lingua.visible = false;
      const oE = olhoB(cab, .055, .03, .085, .02, '#5A3A1E'), oD = olhoB(cab, -.055, .03, .085, .02, '#5A3A1E');
      const orelha = (s, caida) => { const g = new THREE.Group(); g.position.set(s * .065, .085, -.01); cab.add(g); const c = tm(new THREE.ConeGeometry(.04, .12, 4), toon(sela), { pos: [0, .055, 0], out: .006 }); c.scale.z = .45; g.add(c); g.rotation.z = s * -.18; if (caida) { g.rotation.z = s * -1.1; g.rotation.x = .3; } return g; };
      const orE = orelha(1, false), orD = orelha(-1, true);
      const cb = new THREE.Group(); cb.position.set(0, .07, -.4); corpo.add(cb); const Cd = corrente(cb, 4, .08, .04, .035, sela, -1); Cd[0].rotation.x = .9;
      let fareja = 0;
      return { cab, mand, pesc, lingua, orE, orD, Cd, olhos: [oE, oD], plaquinha: plq,
        cabeca(t, o2) { const f = o2.fareja || 0; pesc.rotation.x = .05 + f * .55 + (o2.olha || 0); cab.rotation.x = -f * .2 - (o2.olha || 0) * .5; cab.rotation.y = (o2.vira || 0) + Math.sin(t * .9) * .06; cab.rotation.z = o2.inclinaCab || 0;
          nar.scale.set(1.2 + Math.sin(t * 40) * .15 * f, .8, .8); mand.rotation.x = (o2.boca || 0) * .5 + (o2.ofega ? .2 + Math.sin(t * 9) * .05 : 0); lingua.visible = !!(o2.ofega || o2.lingua);
          const rabo = o2.rabo ?? .3; Cd.forEach((j, i) => { j.rotation.y = Math.sin(t * (2 + rabo * 8) + i * .5) * (.1 + rabo * .35); j.rotation.x = i ? .1 : .9 - rabo * .4; });
          const pi = o2.pisca ?? (((t * .37) % 1) < .04 ? 1 : 0); [oE, oD].forEach((e) => { e.scale.y = 1 - pi * .9; }); orE.rotation.x = (o2.orelhaTras || 0) * -.8; },
      };
    } });
}

// ================================================================ GATO PERSA branco: peludo, cara achatada, olhos acobreados, rabo fofo
export function gatoPersa(o = {}) {
  const cor = '#F4F2EE', sombraP = '#E2DED6';
  return quadrupede({ HQ: .19, pr: .025, cor, passada: .4, sentaAng: .75, escala: o.escala,
    pernas: [{ pos: [.06, -.03, .1], a: .09, b: .085, r: .028, dobra: 1 }, { pos: [-.06, -.03, .1], a: .09, b: .085, r: .028, dobra: 1 },
      { pos: [.06, -.02, -.11], a: .1, b: .09, r: .032, dobra: -1 }, { pos: [-.06, -.02, -.11], a: .1, b: .09, r: .032, dobra: -1 }],
    pe: pataR(.028, cor),
    monta(corpo) {
      const tr = sph(1, cor, 0, 0, 0, { seg: 22, out: O }); tr.scale.set(.12, .12, .19); corpo.add(tr);
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const f = sph(.055, i % 3 ? cor : sombraP, Math.cos(a) * .1, Math.sin(a) * .08 + .01, (i % 5 - 2) * .05, { seg: 10 }); corpo.add(f); } // tufos de pelo
      const jub = sph(.11, cor, 0, .05, .14, { seg: 16, out: O }); jub.scale.set(1.15, 1, .8); corpo.add(jub); // juba do peito
      const cab = new THREE.Group(); cab.position.set(0, .12, .19); corpo.add(cab);
      const cr = sph(.1, cor, 0, 0, 0, { seg: 20, out: O }); cr.scale.set(1.12, 1, .9); cab.add(cr);
      for (const s of [-1, 1]) { const bo = sph(.045, cor, s * .07, -.025, .04, { seg: 10 }); cab.add(bo); }
      const cara = sph(.06, '#FBFAF8', 0, -.02, .065, { seg: 14 }); cara.scale.set(1.2, .85, .5); cab.add(cara); // cara achatada
      const nar = tm(new THREE.ConeGeometry(.012, .012, 3), toon('#E8909A'), { pos: [0, -.005, .1], rot: [Math.PI / 2 + .3, 0, Math.PI] }); cab.add(nar);
      const mand = new THREE.Group(); mand.position.set(0, -.04, .08); cab.add(mand); mand.add(sph(.02, '#F2C8C8', 0, 0, 0, { seg: 8 })); mand.children[0].visible = false;
      const oE = olhoB(cab, .045, .015, .075, .022, '#D8862E'), oD = olhoB(cab, -.045, .015, .075, .022, '#D8862E');
      const orelhas = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * .065, .07, -.01); cab.add(g); g.add(tm(new THREE.ConeGeometry(.03, .05, 4), toon(cor), { pos: [0, .02, 0], out: .004 })); g.add(tm(new THREE.ConeGeometry(.017, .03, 4), toon('#F0B8C0'), { pos: [0, .016, .01] })); g.rotation.z = s * -.45; return g; });
      const bigodes = new THREE.Group(); cab.add(bigodes); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const b = bx(.09, .0025, .0025, '#FFFFFF', s * .07, -.02 + i * .008, .085); b.rotation.z = s * (i - 1) * .12; bigodes.add(b); }
      const cb = new THREE.Group(); cb.position.set(0, .05, -.18); corpo.add(cb); const Cd = corrente(cb, 5, .045, .045, .04, cor, -1); Cd[0].rotation.x = 1.0;
      return { cab, mand, orelhas, Cd, olhos: [oE, oD],
        cabeca(t, o2) { cab.rotation.x = -(o2.olha || 0) * .5 + Math.sin(t * 1.3) * .03; cab.rotation.y = (o2.vira || 0) + Math.sin(t * .7) * .1; cab.rotation.z = o2.inclinaCab || 0;
          const tras = o2.orelhaTras || 0; orelhas.forEach((e, i) => { e.rotation.z = (i ? 1 : -1) * -(.45 + tras * .9); e.rotation.x = tras * .5; });
          const ar = o2.arregala || 0; [oE, oD].forEach((e) => { const pi = o2.pisca ?? (((t * .31) % 1) < .04 ? 1 : 0); e.scale.set(1 + ar * .25, (1 + ar * .25) * (1 - pi * .9), 1); e.pupila.scale.set(o2.fenda ? .3 : 1 + ar * .2, 1.2, .7); });
          mand.rotation.x = (o2.boca || 0) * .4; Cd.forEach((j, i) => { j.rotation.y = Math.sin(t * 2.4 + i * .6) * .25; j.rotation.x = i ? -.15 : 1.0 - (o2.raboAlto || 0) * 1.2; }); },
      };
    } });
}

// ================================================================ RATINHO BRANCO: olhos vermelhos, orelhas e rabo rosa, bigode
export function ratoBranco(o = {}) {
  const cor = '#F6F4F0', rosa = '#F0A8B4';
  return quadrupede({ HQ: .035, pr: .008, cor, passada: .09, sentaAng: 1.1, sentaY: .03, escala: o.escala,
    pernas: [{ pos: [.018, -.008, .03], a: .016, b: .016, r: .007, dobra: 1, cor: rosa }, { pos: [-.018, -.008, .03], a: .016, b: .016, r: .007, dobra: 1, cor: rosa },
      { pos: [.02, -.005, -.03], a: .018, b: .016, r: .008, dobra: -1, cor: rosa }, { pos: [-.02, -.005, -.03], a: .018, b: .016, r: .008, dobra: -1, cor: rosa }],
    pe: pataR(.008, rosa),
    monta(corpo) {
      const tr = sph(1, cor, 0, .005, -.005, { seg: 18, out: .004 }); tr.scale.set(.032, .03, .055); corpo.add(tr);
      const cab = new THREE.Group(); cab.position.set(0, .012, .045); corpo.add(cab);
      const cr = sph(.024, cor, 0, 0, 0, { seg: 14, out: .004 }); cr.scale.set(.9, .85, 1.2); cab.add(cr);
      const foc = tm(new THREE.ConeGeometry(.016, .035, 12), toon(cor), { pos: [0, -.004, .03], rot: [Math.PI / 2, 0, 0], out: .003 }); cab.add(foc);
      cab.add(sph(.005, rosa, 0, -.004, .048, { seg: 8 }));
      const oE = olhoB(cab, .013, .008, .016, .0055, '#C8202A'), oD = olhoB(cab, -.013, .008, .016, .0055, '#C8202A');
      const orelhas = [-1, 1].map((s) => { const e = cyl(.012, .012, .003, rosa, s * .016, .02, -.004, { rot: [Math.PI / 2, 0, s * .4], seg: 12, out: .002 }); cab.add(e); return e; });
      const bigodes = new THREE.Group(); cab.add(bigodes); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const b = bx(.04, .0008, .0008, '#FFFFFF', s * .02, -.003 + i * .003, .04); b.rotation.z = s * (i - 1) * .2; b.rotation.y = s * -.3; bigodes.add(b); }
      const cb = new THREE.Group(); cb.position.set(0, 0, -.058); corpo.add(cb); const Cd = corrente(cb, 7, .014, .004, .0022, rosa, -1); Cd[0].rotation.x = .3;
      return { cab, Cd, bigodes, olhos: [oE, oD],
        cabeca(t, o2) { cab.rotation.x = -(o2.olha || 0) * .6 + Math.sin(t * 6) * .04; cab.rotation.y = (o2.vira || 0) + Math.sin(t * 3.1) * .15; bigodes.rotation.y = Math.sin(t * 22) * .08; bigodes.scale.x = 1 + Math.sin(t * 30) * .05;
          Cd.forEach((j, i) => { j.rotation.y = Math.sin(t * (o2.andando ? 9 : 3) + i * .7) * .3; j.rotation.x = i ? -.05 : .3; }); [oE, oD].forEach((e) => { e.scale.y = (o2.dorme ? .1 : 1); }); },
      };
    } });
}

// ================================================================ GAMBÁ-DE-ORELHA-BRANCA: pelo cinza, orelhas brancas, rabo pelado; pose "morto" (tanatose)
export function gamba(o = {}) {
  const cor = '#8E8C88', claro = '#EAE6DE', rosa = '#E8B4B0';
  const k = quadrupede({ HQ: .13, pr: .018, cor, passada: .26, escala: o.escala,
    pernas: [{ pos: [.05, -.03, .1], a: .06, b: .055, r: .018, dobra: 1, cor2: '#3A3634' }, { pos: [-.05, -.03, .1], a: .06, b: .055, r: .018, dobra: 1, cor2: '#3A3634' },
      { pos: [.055, -.02, -.1], a: .065, b: .055, r: .02, dobra: -1, cor2: '#3A3634' }, { pos: [-.055, -.02, -.1], a: .065, b: .055, r: .02, dobra: -1, cor2: '#3A3634' }],
    pe: pataR(.018, rosa),
    monta(corpo) {
      const tr = sph(1, cor, 0, 0, 0, { seg: 20, out: O }); tr.scale.set(.09, .085, .17); corpo.add(tr);
      for (let i = 0; i < 9; i++) { const f = tm(new THREE.ConeGeometry(.02, .05, 4), toon(i % 2 ? '#A8A6A2' : '#76746E'), { pos: [(i % 3 - 1) * .04, .07 + (i % 2) * .01, -.1 + i * .025], rot: [-.8, 0, (i % 3 - 1) * .3] }); corpo.add(f); } // pelo arrepiado
      const cab = new THREE.Group(); cab.position.set(0, .04, .17); corpo.add(cab);
      const cr = sph(.055, claro, 0, 0, 0, { seg: 16, out: O }); cr.scale.set(.95, .85, 1.05); cab.add(cr);
      const foc = tm(new THREE.ConeGeometry(.032, .1, 14), toon(claro), { pos: [0, -.012, .075], rot: [Math.PI / 2, 0, 0], out: .005 }); cab.add(foc);
      cab.add(sph(.012, rosa, 0, -.014, .125, { seg: 8 }));
      const faixa = sph(.03, '#3A3634', 0, .035, .02, { seg: 10 }); faixa.scale.set(.5, .5, 1.6); cab.add(faixa);
      const oE = olhoB(cab, .028, .015, .035, .011, '#14100E'), oD = olhoB(cab, -.028, .015, .035, .011, '#14100E');
      for (const s of [-1, 1]) { const e = cyl(.024, .024, .006, '#F8F6F2', s * .04, .045, -.01, { rot: [Math.PI / 2, 0, s * .35], seg: 14, out: .003 }); cab.add(e); }
      const mand = new THREE.Group(); mand.position.set(0, -.03, .04); cab.add(mand); mand.add(rb(.035, .01, .08, claro, 0, -.004, .04, { r: .005, out: .003 }));
      const lingua = rb(.018, .005, .05, '#E07A86', 0, .004, .07, { r: .006 }); mand.add(lingua); lingua.visible = false;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) mand.add(tm(new THREE.ConeGeometry(.003, .01, 4), toon('#FFFFFF'), { pos: [s * .012, .008, .02 + i * .015], rot: [Math.PI, 0, 0] }));
      const cb = new THREE.Group(); cb.position.set(0, -.01, -.16); corpo.add(cb); const Cd = corrente(cb, 8, .035, .012, .005, rosa, -1); Cd[0].rotation.x = .4; // rabo pelado
      return { cab, mand, lingua, Cd, olhos: [oE, oD],
        cabeca(t, o2) { const m = o2.morto || 0; cab.rotation.x = -(o2.olha || 0) * .5 + m * .3; cab.rotation.y = (o2.vira || 0) + (1 - m) * Math.sin(t * 1.4) * .12; mand.rotation.x = m * .7 + (o2.boca || 0) * .5; lingua.visible = m > .5;
          [oE, oD].forEach((e, i) => { const fecha = m > .5 ? (o2.espia && i === 0 ? .1 : .85) : (((t * .29) % 1) < .04 ? 1 : 0); e.scale.y = Math.max(.08, 1 - fecha); });
          Cd.forEach((j, i) => { j.rotation.y = (1 - m) * Math.sin(t * 2 + i * .5) * .25; j.rotation.x = i ? (m ? .02 : -.08) : .4; }); },
      };
    } });
  /** Tanatose: cai de lado duro. u 0..1 (queda), depois fica. */
  k.morto = (t, u, o2 = {}) => { const e = Math.min(1, u * 1.6); k.g.rotation.z = e * Math.PI / 2 * .96; k.corpo.position.y = lerp(k.HQ, .09, e); k.corpo.rotation.x = 0; k.solta(.5 * e, 0); k.cabeca(t, { morto: e, espia: o2.espia }); };
  return k;
}

/** Textura de onça: rosetas (anel com centro mais escuro) sobre dourado. */
function peleOnca() { return toonTex(ctex(512, 256, (x, w, h) => { x.fillStyle = '#D9A03E'; x.fillRect(0, 0, w, h); x.fillStyle = '#E8BC6A'; x.fillRect(0, h * .78, w, h * .22);
  for (let i = 0; i < 70; i++) { const px = (i * 137.5) % w, py = (i * 61.7) % (h * .8); const r = 9 + (i % 4) * 3; x.fillStyle = '#2A1C10';
    for (let j = 0; j < 5; j++) { const a = j / 5 * 6.283 + i; x.beginPath(); x.ellipse(px + Math.cos(a) * r, py + Math.sin(a) * r, 4.5, 3.2, a, 0, 7); x.fill(); } x.fillStyle = '#B87C2A'; x.beginPath(); x.arc(px, py, r * .45, 0, 7); x.fill(); } })); }
// ================================================================ ONÇA-PINTADA (do Otávio): grande, musculosa, olhos amarelos brilhando no escuro
export function onca(o = {}) {
  const cor = '#D9A03E', claro = '#F0D8A8', mat = peleOnca();
  return quadrupede({ HQ: .58, pr: .06, cor, passada: 1.2, escala: o.escala,
    pernas: [{ pos: [.17, -.1, .45], a: .26, b: .25, r: .1, dobra: 1, mat }, { pos: [-.17, -.1, .45], a: .26, b: .25, r: .1, dobra: 1, mat },
      { pos: [.17, -.07, -.45], a: .28, b: .26, r: .11, dobra: -1, mat }, { pos: [-.17, -.07, -.45], a: .28, b: .26, r: .11, dobra: -1, mat }],
    pe: pataR(.07, claro),
    monta(corpo) {
      const tr = sph(1, cor, 0, 0, 0, { seg: 26, out: O }); tr.material = mat; tr.scale.set(.27, .29, .62); corpo.add(tr);
      const om = sph(1, cor, 0, .05, .4, { seg: 22, out: O }); om.material = mat; om.scale.set(.28, .31, .3); corpo.add(om);
      const an = sph(1, cor, 0, .02, -.45, { seg: 20, out: O }); an.material = mat; an.scale.set(.26, .28, .26); corpo.add(an);
      const bar = sph(1, claro, 0, -.15, .05, { seg: 16 }); bar.scale.set(.2, .14, .5); corpo.add(bar);
      const pesc = new THREE.Group(); pesc.position.set(0, .12, .6); corpo.add(pesc); const pm = cyl(.17, .22, .3, cor, 0, .03, .07, { seg: 16, out: O }); pm.material = mat; pm.rotation.x = 1.25; pesc.add(pm);
      const cab = new THREE.Group(); cab.position.set(0, .07, .22); pesc.add(cab);
      const cr = sph(.2, cor, 0, 0, 0, { seg: 22, out: O }); cr.material = mat; cr.scale.set(1.08, .86, 1.0); cab.add(cr); // cabeça larga
      const foc = sph(.12, claro, 0, -.07, .15, { seg: 16, out: O }); foc.scale.set(1.15, .75, .9); cab.add(foc);
      const nar = sph(.035, '#3A2420', 0, -.02, .26, { seg: 10 }); nar.scale.set(1.3, .7, .7); cab.add(nar);
      const mand = new THREE.Group(); mand.position.set(0, -.12, .07); cab.add(mand); mand.add(rb(.17, .045, .2, claro, 0, -.02, .07, { r: .02, out: O }));
      const boca = new THREE.Group(); cab.add(boca); boca.position.set(0, -.1, .12);
      const dentes = []; for (const s of [-1, 1]) { const d = tm(new THREE.ConeGeometry(.016, .07, 8), toon('#F8F4E8'), { pos: [s * .05, -.03, .08], rot: [Math.PI, 0, 0], out: .003 }); boca.add(d); dentes.push(d); const d2 = tm(new THREE.ConeGeometry(.014, .06, 8), toon('#F8F4E8'), { pos: [s * .05, .02, .14] }); mand.add(d2); dentes.push(d2); }
      const goela = sph(.07, '#6A1E22', 0, -.05, .05, { seg: 10 }); goela.scale.set(1, .4, 1); boca.add(goela);
      const oE = olhoB(cab, .085, .05, .15, .032, '#F4D020', { brilha: true, fenda: true }), oD = olhoB(cab, -.085, .05, .15, .032, '#F4D020', { brilha: true, fenda: true });
      const orelhas = [-1, 1].map((s) => { const e = sph(.06, cor, s * .15, .15, -.05, { seg: 12, out: .008 }); e.scale.set(1, 1, .4); e.material = mat; cab.add(e); cab.add(sph(.035, '#2A1C10', s * .15, .15, -.03, { seg: 8 })); return e; });
      const cb = new THREE.Group(); cb.position.set(0, .1, -.66); corpo.add(cb); const Cd = corrente(cb, 6, .14, .06, .045, cor, -1, mat); Cd[0].rotation.x = 1.0;
      return { cab, mand, pesc, Cd, olhos: [oE, oD], goela, dentes,
        cabeca(t, o2) { const r = o2.ruge || 0; pesc.rotation.x = .05 + (o2.baixa || 0) * .35 + (o2.olha || 0); cab.rotation.x = -(o2.baixa || 0) * .25 - r * .25 - (o2.olha || 0) * .6; cab.rotation.y = (o2.vira || 0) + Math.sin(t * .8) * .05; cab.rotation.z = o2.inclinaCab || 0;
          mand.rotation.x = r * .75 + (o2.fareja ? Math.abs(Math.sin(t * 7)) * .05 : 0); nar.scale.x = 1.3 + (o2.fareja ? Math.sin(t * 30) * .15 : 0);
          [oE, oD].forEach((e) => { const pi = o2.pisca ?? (((t * .21) % 1) < .05 ? 1 : 0); e.scale.y = 1 - pi * .9; });
          Cd.forEach((j, i) => { j.rotation.y = Math.sin(t * 1.6 + i * .6) * (.12 + (o2.raboNervoso ? .25 : 0)); j.rotation.x = i ? -.12 : 1.0 - (o2.raboAlto || 0) * .6; }); },
      };
    } });
}

// ================================================================ AVES
/** Base de ave: corpo, pescoço, cabeça, asas (abre/bate), cauda, pernas. */
function ave(cfg) {
  const g = new THREE.Group(); const corpo = new THREE.Group(); g.add(corpo); corpo.position.y = cfg.HQ;
  const S = cfg.s; const tr = sph(1, cfg.cor, 0, 0, 0, { seg: 20, out: O * S * 2 }); tr.scale.set(.44 * S, .44 * S, .78 * S); corpo.add(tr);
  if (cfg.peito) { const p = sph(1, cfg.peito, 0, -.08 * S, .28 * S, { seg: 16 }); p.scale.set(.4 * S, .38 * S, .42 * S); if (cfg.peitoMat) p.material = cfg.peitoMat; corpo.add(p); }
  const pesc = new THREE.Group(); pesc.position.set(0, .3 * S, .52 * S); corpo.add(pesc);
  const pm = cyl(.2 * S, .28 * S, .35 * S, cfg.corPesc || cfg.cor, 0, .1 * S, 0, { seg: 14, out: O * S * 2 }); pm.rotation.x = .35; pesc.add(pm);
  if (cfg.furtaCor) { const f = tm(new THREE.TorusGeometry(.2 * S, .06 * S, 8, 20), new THREE.MeshToonMaterial({ color: '#5E8A7E', emissive: '#3A2A5A', emissiveIntensity: .35 }), {}); f.rotation.x = Math.PI / 2 - .35; f.position.y = .05 * S; pesc.add(f); }
  const cab = new THREE.Group(); cab.position.set(0, .3 * S, .06 * S); pesc.add(cab);
  const cr = sph(.2 * S, cfg.corCab || cfg.cor, 0, 0, 0, { seg: 16, out: O * S * 2 }); cr.scale.set(.9, 1, 1.15); cab.add(cr);
  const bico = new THREE.Group(); bico.position.set(0, -.03 * S, .2 * S); cab.add(bico); cfg.bico(bico, S);
  const oE = olhoB(cab, .11 * S, .05 * S, .1 * S, .045 * S, cfg.iris || '#E8702A'), oD = olhoB(cab, -.11 * S, .05 * S, .1 * S, .045 * S, cfg.iris || '#E8702A');
  if (cfg.cabExtra) cfg.cabExtra(cab, S);
  // asas: pivô no ombro; a asa fica deitada ao lado do corpo apontando pra trás (-z). Abrir = gira pra fora (y); bater = gira em z.
  const asas = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * .4 * S, .14 * S, .3 * S); corpo.add(a);
    const sw = new THREE.Group(); a.add(sw); const br = new THREE.Group(); sw.add(br); const Lw = 1.15 * S;
    const cob = sph(1, cfg.corAsa || cfg.cor, s * .05 * S, 0, -.38 * S, { seg: 14, out: O * S * 1.5 }); cob.scale.set(.07 * S, .24 * S, .45 * S); br.add(cob); // coberteiras
    const mao = new THREE.Group(); mao.position.set(0, 0, -.55 * S); br.add(mao);
    for (let i = 0; i < 7; i++) { const f = i / 6; const p = rb(.035 * S, .05 * S, (.55 - f * .25) * S, i < 4 ? (cfg.corPonta || cfg.corAsa || cfg.cor) : (cfg.corAsa || cfg.cor), s * (.02 + f * .05) * S, -.02 * S, -(.25 - f * .1) * S, { r: .02 * S, out: O * S * .7 }); p.rotation.y = s * (f * .55); mao.add(p); }
    if (cfg.barras) for (let i = 0; i < 2; i++) br.add(bx(.105 * S, .06 * S, .05 * S, cfg.barras, s * .06 * S, .02 * S, -(.32 + i * .14) * S));
    return { a, sw, br, mao, s, Lw }; });
  const cauda = new THREE.Group(); cauda.position.set(0, .04 * S, -.62 * S); corpo.add(cauda); for (let i = -2; i <= 2; i++) { const p = rb(.12 * S, .03 * S, .6 * S, cfg.corCauda || cfg.cor, i * .08 * S, 0, -.25 * S, { r: .04 * S, out: O * S }); p.rotation.y = i * .1; cauda.add(p); }
  const pernas = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * .16 * S, -.38 * S, .05 * S); corpo.add(p); p.add(cyl(.035 * S, .035 * S, .3 * S, cfg.corPe, 0, -.15 * S, 0, { seg: 6 }));
    for (let i = -1; i <= 1; i++) { const d = cyl(.025 * S, .025 * S, .22 * S, cfg.corPe, i * .07 * S, -.3 * S, .1 * S, { seg: 5, rot: [Math.PI / 2, i * .4, 0] }); p.add(d); } const tras = cyl(.022 * S, .022 * S, .14 * S, cfg.corPe, 0, -.3 * S, -.07 * S, { seg: 5, rot: [Math.PI / 2, 0, 0] }); p.add(tras); return p; });
  const pernaH = .38 * S + .3 * S; // do centro do corpo até o chão
  sombreia(g); if (cfg.escala) g.scale.setScalar(cfg.escala);
  const k = { g, corpo, cab, bico, pesc, asas, cauda, pernas, olhos: [oE, oD], pernaH,
    /** Asas: abre 0..1, bate = fase (rad) do bater (0 = parado). */
    asa(abre, bate = 0, amp = 1) { asas.forEach(({ a, sw, br, mao, s }) => { const fl = Math.sin(bate) * amp * abre;
      a.rotation.z = s * (fl * .85 + abre * .08); sw.rotation.y = s * -lerp(0, 1.5, abre); br.rotation.z = s * -abre * 1.4;
      mao.rotation.y = s * lerp(.35, -.1, abre); mao.rotation.x = -fl * .25; br.scale.set(1 + abre * .4, 1, 1 + abre * 1.2); mao.scale.set(1 + abre * .8, 1, 1 + abre * .3); }); },
    /** Pousado: cabeça mexe pra frente e pra trás (pombo), olha em volta. */
    pose(t, o = {}) { corpo.position.y = cfg.HQ + (o.pousa ? 0 : 0); corpo.rotation.x = o.inclina ?? (cfg.inclina || -.15);
      pernas.forEach((p) => { p.visible = !o.voando; p.rotation.x = -corpo.rotation.x; });
      const bob = o.bob ? Math.max(0, Math.sin(t * 9)) : 0; pesc.position.z = .52 * S + bob * .1 * S; pesc.rotation.x = (o.olha || 0) - .1 * bob; cab.rotation.y = (o.vira || 0) + (o.olhaEmVolta ? Math.round(Math.sin(t * 1.7) * 2) / 2 * .6 : 0); cab.rotation.x = -(o.olha || 0) * .6 + (o.inclinaCab ? 0 : 0); cab.rotation.z = o.inclinaCab || 0;
      bico.rotation.x = (o.bica || 0); [oE, oD].forEach((e) => { const pi = o.pisca ?? (((t * .27) % 1) < .03 ? 1 : 0); e.scale.y = 1 - pi * .9; });
      if (o.voando) { k.asa(1, t * (o.hz || 9) * 6.28, o.amp ?? 1); cauda.rotation.x = .1; } else k.asa(o.abre || 0, o.bate ? t * 20 : 0, .4); },
  };
  return k;
}
/** POMBO cinza de praça: pescoço furta-cor verde e roxo, olho laranja, pé rosa. */
export function pombo(o = {}) {
  return ave({ s: .22, HQ: .15, cor: '#8E94A0', corAsa: '#A4AAB4', corPonta: '#3A3E48', corCauda: '#6A707A', corCab: '#7A8090', corPe: '#E07A80', peito: '#9A8EA8', furtaCor: true, barras: '#3A3E48', iris: '#E8702A', inclina: -.12, escala: o.escala,
    bico: (b, S) => { b.add(tm(new THREE.ConeGeometry(.06 * S, .22 * S, 8), toon('#3A3634'), { pos: [0, 0, .08 * S], rot: [Math.PI / 2, 0, 0] })); b.add(sph(.06 * S, '#F4F1EA', 0, .05 * S, 0, { seg: 8 })); } });
}
/** FALCÃO-PEREGRINO: cabeça escura tipo capacete, peito claro barrado, base do bico amarela, asa direita enfaixada. */
export function falcao(o = {}) {
  const barrado = toonTex(ctex(128, 128, (x, w, h) => { x.fillStyle = '#F2EADA'; x.fillRect(0, 0, w, h); x.fillStyle = '#5A5048'; for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) x.fillRect(j * 22 + (i % 2) * 11, i * 14 + 8, 12, 3); }));
  const k = ave({ s: .34, HQ: .22, cor: '#4E5866', corAsa: '#55606E', corPonta: '#2A2E36', corCauda: '#3E4654', corCab: '#F2EADA', corPe: '#E8C230', peito: '#F2EADA', peitoMat: barrado, iris: '#1E1410', inclina: -.6, escala: o.escala,
    bico: (b, S) => { b.add(sph(.07 * S, '#E8C230', 0, .02 * S, -.02 * S, { seg: 8 })); const c = tm(new THREE.ConeGeometry(.07 * S, .18 * S, 8), toon('#3A4050'), { pos: [0, -.02 * S, .07 * S], rot: [Math.PI / 2 + .5, 0, 0] }); b.add(c); },
    cabExtra: (cab, S) => { const cap = new THREE.Mesh(new THREE.SphereGeometry(.255 * S, 20, 12, 0, Math.PI * 2, 0, Math.PI * .55), toon('#1E222A')); cap.position.y = .01 * S; cap.rotation.x = -.25; cab.add(cap); // capacete escuro
      for (const s of [-1, 1]) { const m = rb(.06 * S, .2 * S, .06 * S, '#1E222A', s * .17 * S, -.1 * S, .1 * S, { r: .02 * S }); cab.add(m); } // "bigode" do falcão
      for (const s of [-1, 1]) cab.add(tm(new THREE.TorusGeometry(.06 * S, .015 * S, 6, 12), toon('#E8C230'), { pos: [s * .13 * S, .06 * S, .14 * S], rot: [0, s * .5, 0] })); } });
  // asa direita enfaixada (gaze branca em volta do braço da asa)
  const s = k.asas[0]; const faixa = rb(.24 * .34, .4 * .34, .36 * .34, '#F6F4EE', -.05 * .34, 0, -.3 * .34, { r: .05 * .34, out: .004 }); s.br.add(faixa); k.faixa = faixa;
  return k;
}
/** URUBU preto: cabeça cinza enrugada sem pena, bico gancho. */
export function urubu(o = {}) {
  return ave({ s: .4, HQ: .28, cor: '#1E1C20', corAsa: '#24222A', corPonta: '#3A3840', corCauda: '#1A181C', corCab: '#6A6670', corPesc: '#4A464E', corPe: '#B8B0A8', iris: '#2A1A10', inclina: -.3, escala: o.escala,
    bico: (b, S) => { b.add(tm(new THREE.ConeGeometry(.07 * S, .22 * S, 8), toon('#D8D0C0'), { pos: [0, -.02 * S, .08 * S], rot: [Math.PI / 2 + .45, 0, 0] })); } });
}

// ================================================================ JIBOIA "JUREMA": 2 m, desenho marrom e bege, corpo em corrente
export function jiboia(o = {}) {
  const N = 30, seg = (o.compr || 2.0) / N; const g = new THREE.Group();
  const mat = toonTex(ctex(256, 128, (x, w, h) => { x.fillStyle = '#C8AE80'; x.fillRect(0, 0, w, h); x.fillStyle = '#6A4426'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(i * 44 + 20, h / 2, 16, 36, 0, 0, 7); x.fill(); } x.fillStyle = '#9A7448'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(i * 44 + 20, h / 2, 7, 18, 0, 0, 7); x.fill(); } x.fillStyle = '#E8DCC0'; x.fillRect(0, h * .85, w, h * .15); }));
  const J = []; let p = g; for (let i = 0; i < N; i++) { const j = new THREE.Group(); if (i) j.position.z = -seg; p.add(j); const f = i / (N - 1); const r = .045 * (f < .15 ? .7 + f * 2 : 1 - Math.max(0, f - .55) * 1.9);
    const m = cyl(r, r, seg * 1.15, '#C8AE80', 0, 0, -seg / 2, { seg: 12, out: .004 }); m.rotation.x = Math.PI / 2; m.material = mat; j.add(m); j.add(sph(r, '#C8AE80', 0, 0, 0, { seg: 10 })); j.children.at(-1).material = mat; J.push(j); p = j; }
  const cab = new THREE.Group(); cab.position.z = .02; g.add(cab); const cr = sph(.045, '#B89A6A', 0, 0, .04, { seg: 14, out: .004 }); cr.scale.set(1, .6, 1.5); cab.add(cr);
  olhoB(cab, .028, .015, .07, .009, '#D8A030', { fenda: true }); olhoB(cab, -.028, .015, .07, .009, '#D8A030', { fenda: true });
  const lingua = new THREE.Group(); lingua.position.set(0, -.008, .1); cab.add(lingua); for (const s of [-1, 1]) { const l = bx(.003, .002, .05, '#C82A3A', s * .006, 0, .025); l.rotation.y = s * .25; lingua.add(l); }
  sombreia(g);
  return { g, J, cab, lingua,
    /** Serpenteia: cada junta dobra em y com onda. o.enrola: dobra em espiral (no braço / no galho). */
    pose(t, o2 = {}) { const en = o2.enrola || 0, am = o2.amp ?? .35;
      J.forEach((j, i) => { j.rotation.y = lerp(Math.sin(t * 2.2 - i * .5) * am, .42, en); j.rotation.x = en * (i % 2 ? .06 : .02) + (o2.ergue && i < 6 ? -.18 : 0); });
      const lp = (t * 1.3) % 1; lingua.visible = lp < .35; lingua.scale.z = Math.max(.03, Math.sin(lp / .35 * Math.PI)); cab.rotation.y = Math.sin(t * 1.1) * .2; cab.rotation.x = o2.ergue ? .2 : 0; },
  };
}
