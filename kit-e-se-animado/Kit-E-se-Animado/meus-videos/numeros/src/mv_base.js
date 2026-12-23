// Montadores de plano reaproveitados pelos blocos do multiverso (sala da avó, close do controle, palco, telas 2D, poeira do pouso).
import * as THREE from 'three';
import { cena, ator, rosto, soma, vivo, vivoS, sentar, sentado, clamp, lerp, smooth, sprite, tela2D, move, poeira, AVO, ss, hudEm } from './mv_comum.js';
import { naMaoDe } from './fx_pecas.js';
import * as L from './mv_lugares.js';
import * as E from './mv_elenco.js';
import * as X from './mv_pecas.js';
import { cyl, sph, rb, tm } from './motor/toon.js';
export { naMaoDe };
const PI = Math.PI;

/** Dedo (polegar) de pele que aperta botões nos close-ups. */
export function dedo(pele = '#C99872') { const g = new THREE.Group(); const m = tm(new THREE.CapsuleGeometry(.014, .06, 6, 12), pele, { out: .003 }); m.rotation.x = PI / 2; g.add(m); const u = sph(.0105, '#F2D4C0', 0, .006, -.036, { seg: 10 }); u.scale.set(1, .4, 1.1); g.add(u); return g; }
/** Mão segurando o controle por trás (palma + dedos enrolados), para close-ups sem personagem. */
export function maoSegura(pele = '#C99872') { const g = new THREE.Group(); const p = rb(.1, .14, .05, pele, 0, -.02, -.035, { r: .022, out: .004 }); g.add(p); for (let i = 0; i < 4; i++) { const d = tm(new THREE.CapsuleGeometry(.011, .05, 6, 10), pele, { out: .003 }); d.rotation.z = PI / 2; d.position.set(.045, -.06 + i * .028, -.005); g.add(d); } return g; }

/** Sala da avó com Guilherme na janela e a avó sentada no sofá. fn(Q) → U. Q = { S, gu, av, c, e } — Q.e vai para S.upd (tv, abre, sol2...). */
/** Altura do assento do sofá da avó (topo das almofadas). */
export const SOFA_H = .64;
export function sala(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 40, bg: '#000' }, (c) => {
    const S = L.salaAvo(c, { tela: o.tela }); const gu = o.semGu ? null : ator(c, o.guDef || E.GUI, ...(o.gu || [-2.0, 0, -PI / 2]));
    const av = o.semAv ? null : ator(c, E.CIDINHA, ...(o.av || [.35, -1.5, 0])); if (av && !o.avDePe) sentar(av, av.root.position.x, av.root.position.z, av.root.rotation.y, SOFA_H + .12);
    const ar = poeira(c, [0, 1.4, 0, 4.6, 2.4, 4.2], { n: 40, op: .35, cor: '#FFE8C8' }); const Q = { S, gu, av, c, e: {} }; const U = fn(Q);
    return (t, k, cm, u) => { ar(t); const r = U(t, k, cm, u) || {}; S.upd(t, Q.e); return { ...AVO, ...r }; };
  });
}
/** Pose sentada da avó (com vida). */
export const avSentada = (t, extra = {}) => sentado(soma({ shL: [38, 10], shR: [38, 10], elL: 70, elR: 70, lean: 2 }, vivoS(t, 4, .5), extra));

/** Close do controle (sem personagem): o.zero 'rachado' | 'azul'; o.fundo cor; o.n botão; o.tp instante do toque (u); o.cor cor do anel; o.giro (gira 360); o.estado visor; cam(cm,k,u,Q). */
export function closeCtrl(a, b, o = {}) {
  return cena(a, b, { fov: o.fov || 30, bg: o.fundo || '#120A1E' }, (c) => {
    c.add(new THREE.HemisphereLight('#FFFFFF', '#3A2A4A', 1.3)); const d = new THREE.DirectionalLight('#FFF4E8', 1.6); d.position.set(.6, 1.2, 1.4); c.add(d); const rim = new THREE.DirectionalLight(o.rim || '#B88AFF', 1.4); rim.position.set(-1, .5, -1); c.add(rim);
    if (o.cenario) o.cenario(c);
    const g = new THREE.Group(); c.add(g); const ct = X.controle({ zero: o.zero || 'rachado' }); g.add(ct); const mao = o.semMao ? null : maoSegura(o.pele); if (mao) g.add(mao);
    const de = dedo(o.pele); de.visible = o.n != null; g.add(de); const br = []; for (let i = 0; i < 26; i++) { const s = sprite(i % 2 ? '#FFFFFF' : '#E8D4FF', .012, 0); g.add(s); br.push(s); }
    const fa = []; if (o.faisca) for (let i = 0; i < 14; i++) { const s = sprite(i % 2 ? '#FFE8A0' : '#FFFFFF', .008, 0); g.add(s); fa.push(s); }
    const Q = { c, g, ct, de, mao }; const U = o.fn ? o.fn(Q) : null;
    return (t, k, cm, u) => { const e = typeof o.estado === 'function' ? o.estado(t, u) : (o.estado || hudEm(t)); ct.upd(t, { ...e, on: e.on ?? 1 });
      if (o.giro) { g.rotation.y = lerp(-.4, PI * 2 - .4, smooth(k)) + (o.giroOff || 0); g.rotation.x = Math.sin(t * .9) * .08; } else { g.rotation.set(o.rx ?? -.25, o.ry ?? .3, o.rz ?? -.1); }
      if (o.n != null) { const bt = ct.botoes[o.n].position; const kd = clamp((u - (o.tp ?? .4) + .35) / .35); const solta = clamp((u - (o.tp ?? .4) - .25) / .3);
        de.position.set(bt.x + .02 * (1 - kd) + .02 * solta, bt.y - .035 - .02 * (1 - kd), bt.z + .026 + .06 * (1 - kd) + .06 * solta); de.rotation.set(-.5, .3, 0); ct.aperta(o.n, u - (o.tp ?? .4), o.cor || '#FFFFFF'); }
      br.forEach((s, i) => { const a = i / 26 * PI * 2 + t * .5; const r = .2 + .03 * Math.sin(t * 2 + i); s.position.set(Math.cos(a) * r, Math.sin(a * 1.3) * .16, Math.sin(a) * r * .4 - .05); s.material.opacity = (o.joia ? .9 : .35) * (.5 + .5 * Math.sin(t * 5 + i * 2)); });
      if (o.faisca) { const p0 = ct.botoes[0].position; fa.forEach((s, i) => { const f = (t * 1.6 + i / 14) % 1; s.position.set(p0.x + (i % 2 ? 1 : -1) * f * .03, p0.y + f * .04 - f * f * .06, p0.z + .01 + f * .02); s.material.opacity = (1 - f) * .95; }); }
      if (U) U(t, k, cm, u);
      if (o.cam) o.cam(cm, k, u, Q); else move(cm, [.05, .03, .5], [.02, .02, .4], [0, .02, 0], [0, .01, 0], k);
      return { tint: '#FFF4F8', sat: 1.2, bloom: .55, bloomT: .72, vig: .55, ...(o.fx || {}) }; };
  });
}

/** Palco escuro para gráficos 3D soltos. */
export function palcoC(a, b, fn, pal = {}, o = {}) { return cena(a, b, { fov: o.fov || 35, bg: o.bg || '#0A0612' }, (c) => { L.palco(c, o.bg || '#0A0612'); const U = fn(c); return (t, k, cm, u) => ({ sat: 1.2, bloom: .5, bloomT: .72, vig: .5, ...pal, ...(U(t, k, cm, u) || {}) }); }); }
/** Tela 2D: draw(x,w,h,t,u). */
export const tela = (a, b, draw, o = {}) => tela2D(a, b, (x, w, h, t, k, u) => draw(x, w, h, t, u, k), { fps: 24, zoom: .05, ...o });

/** Poeira do pouso (anel de pó que se espalha). up(u) a partir do toque. */
export function poeiraPouso(c, pos, cor = '#E8DCC8', n = 22) { const P = []; for (let i = 0; i < n; i++) { const s = sprite(cor, .5, 0); c.add(s); P.push({ s, a: i / n * PI * 2 }); }
  return (u) => P.forEach(({ s, a }) => { const f = clamp(u / 1.2); s.position.set(pos[0] + Math.cos(a) * (.3 + f * 1.6), pos[1] + .15 + f * .35, pos[2] + Math.sin(a) * (.3 + f * 1.6)); s.scale.setScalar(.4 + f * 1.1); s.material.opacity = u < 0 ? 0 : (1 - f) * .55; }); }
/** Queda (pouso do pulo): altura extra que cai até 0 em d segundos com quique. */
export const queda = (u, h = 2.2, d = .45) => { if (u >= d) { const q = u - d; return Math.max(0, Math.sin(q * 9) * Math.exp(-q * 7) * .12); } const f = u / d; return h * (1 - f * f); };
export const agacha = (u, d = .45) => { const q = u - d; return q < 0 ? 0 : Math.exp(-q * 5) * Math.max(0, Math.cos(q * 6)); };
