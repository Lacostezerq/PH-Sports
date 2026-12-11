// Bichos 3D toon de "E se você voltasse no tempo?": titanossauro (Uberabatitan), preguiça-gigante (Eremotherium),
// tigre-dente-de-sabre (Smilodon populator), ave do terror, mula de tropa, macaco e arara.
// Todos com pernas de verdade (IK de dois ossos): o pé de apoio fica PARADO no chão enquanto o corpo anda (sem patinar),
// o pé que avança sobe num arco. Unidade = metro. Todos olham para +z.
import * as THREE from 'three';
import { tm, cyl, sph, bx, rb, toon } from './motor/toon.js';

const O = .02; // contorno
import { ctex, toonTex } from './motor/toon.js';
/** Pele com listras/manchas (toon com textura). */
export function pele(cor, listra, o = {}) { return toonTex(ctex(512, 256, (x, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); x.fillStyle = listra; for (let i = 0; i < (o.n || 22); i++) { const px = (i * 97) % w; x.globalAlpha = .55; x.beginPath(); x.ellipse(px, h * .35 + Math.sin(i) * h * .12, 10 + (i % 3) * 6, h * (.18 + (i % 4) * .05), .2, 0, 7); x.fill(); } x.globalAlpha = 1; })); }
const C = (a, b) => (a + b) / 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** Malha "osso": cilindro com esfera nas pontas, pendurado para -y a partir da origem do grupo. */
function osso(par, len, r0, r1, cor, o = {}) { const g = new THREE.Group(); par.add(g);
  g.add(cyl(r1, r0, len, cor, 0, -len / 2, 0, { seg: o.seg || 14, out: o.out ?? O }));
  g.add(sph(r0, cor, 0, 0, 0, { seg: o.seg || 14 })); return g; }
/** Perna de 2 ossos: hp (quadril) → kn (joelho) → an (tornozelo/pé). */
function perna(par, pos, a, b, r, cor, pe, o = {}) {
  const hp = new THREE.Group(); hp.position.set(...pos); par.add(hp); osso(hp, a, r, r * .85, cor);
  const kn = new THREE.Group(); kn.position.y = -a; hp.add(kn); osso(kn, b, r * .82, r * .7, cor);
  const an = new THREE.Group(); an.position.y = -b; kn.add(an); if (pe) pe(an);
  return { hp, kn, an, a, b, dobra: o.dobra ?? 1, base: new THREE.Vector3(...pos) };
}
/** IK no plano yz: põe o tornozelo no ponto (y, z) das coordenadas do pai do quadril. */
function ik(L, y, z) {
  const dy = y - L.hp.position.y, dz = z - L.hp.position.z; let d = Math.hypot(dy, dz); const a = L.a, b = L.b; d = Math.min(d, a + b - 1e-3); d = Math.max(d, Math.abs(a - b) + 1e-3);
  const t0 = Math.atan2(-dz, -dy); const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); const be = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
  L.hp.rotation.x = t0 + L.dobra * al; L.kn.rotation.x = -L.dobra * (Math.PI - be); L.an.rotation.x = -(L.hp.rotation.x + L.kn.rotation.x);
}
/** Ciclo de passada: p 0..1, stance (duty) com pé indo de +L/2 a -L/2 no chão; balanço volta pro +L/2 com altura h. */
function passo(p, L, h, duty = .62) { p = ((p % 1) + 1) % 1; if (p < duty) return [0, L / 2 - L * (p / duty)]; const q = (p - duty) / (1 - duty); return [Math.sin(q * Math.PI) * h, -L / 2 + L * (q * q * (3 - 2 * q))]; }
/** Anda: x = distância andada (m) desde o começo. Cada perna tem fase. Devolve o balanço do corpo. */
function andaPernas(P, x, passada, h, fases, alturaQuadril, duty = .62) {
  let sobe = 0; P.forEach((L, i) => { const p = x / passada + fases[i]; const [fy, fz] = passo(p, passada * duty, h, duty); ik(L, fy - alturaQuadril + L.hp.position.y, L.base.z + fz); sobe += fy; }); return sobe / P.length;
}
/** Corrente de segmentos (pescoço, cauda): devolve a lista de juntas; cada junta gira em x/y. */
function corrente(par, n, len, r0, r1, cor, dir = 1) {
  const J = []; let p = par; for (let i = 0; i < n; i++) { const j = new THREE.Group(); if (i) j.position.z = len * dir; p.add(j); const r = r0 + (r1 - r0) * i / (n - 1); const rn = r0 + (r1 - r0) * Math.min(1, (i + 1) / (n - 1));
    const m = cyl(rn, r, len * 1.06, cor, 0, 0, len / 2 * dir, { seg: 16, out: O }); m.rotation.x = Math.PI / 2; j.add(m); j.add(sph(r, cor, 0, 0, 0, { seg: 16 })); J.push(j); p = j; } return J; }
const pata = (r, cor = '#4A3E34', unhas = 3, unhaCor = '#E8E0CC') => (an) => { an.add(sph(r, cor, 0, -r * .3, r * .35, { seg: 12, out: O })); an.children.at(-1).scale.set(1, .55, 1.3);
  for (let i = 0; i < unhas; i++) { const u = tm(new THREE.ConeGeometry(r * .18, r * .5, 6), unhaCor, { pos: [(i - (unhas - 1) / 2) * r * .5, -r * .45, r * 1.5], rot: [Math.PI / 2.4, 0, 0] }); an.add(u); } };
const olho = (par, x, y, z, r = .03) => { par.add(sph(r, '#F4F1EA', x, y, z, { seg: 10 })); par.add(sph(r * .55, '#14100E', x + Math.sign(x) * r * .2, y, z + r * .55, { seg: 8 })); };

// ---------------------------------------------------------------- TITANOSSAURO (Uberabatitan): quadrúpede, pescoço e cauda longos, sem chifre, herbívoro
/** ~20 m de comprimento, pescoço erguendo a cabeça a ~9 m. o.cor, o.escala. */
export function titanossauro(o = {}) {
  const cor = o.cor || '#7E8A6C', barriga = '#B8B48E', placas = '#5E6A50';
  const g = new THREE.Group(); const corpo = new THREE.Group(); g.add(corpo); const HQ = 4.1;
  const pel = pele(cor, placas); const tronco = sph(1, pel, 0, 0, 0, { seg: 32, out: O }); tronco.scale.set(1.9, 1.75, 4.0); corpo.add(tronco); const omb = sph(1, pel, 0, .2, 2.2, { seg: 24, out: O }); omb.scale.set(1.7, 1.6, 1.8); corpo.add(omb);
  const bar = sph(1, barriga, 0, -.55, .2, { seg: 24 }); bar.scale.set(1.6, 1.25, 3.4); corpo.add(bar);
  for (let i = 0; i < 14; i++) { const p = sph(.22 + (i % 3) * .05, placas, (i % 2 ? .5 : -.5) * (.6 + (i % 4) * .2), 1.55 - Math.abs(i - 7) * .02, -3 + i * .45, { seg: 8 }); p.scale.set(1, .5, 1.2); corpo.add(p); }
  // pernas: colunas grossas
  const pe = (an) => { an.add(cyl(.62, .66, .35, '#5E6650', 0, -.12, .1, { seg: 14, out: O })); for (let i = 0; i < 3; i++) an.add(sph(.13, '#3A3A30', (i - 1) * .3, -.22, .62, { seg: 8 })); };
  const P = [perna(corpo, [1.15, -.3, 2.3], 1.95, 1.75, .62, cor, pe, { dobra: 1 }), perna(corpo, [-1.15, -.3, 2.3], 1.95, 1.75, .62, cor, pe, { dobra: 1 }),
    perna(corpo, [1.25, -.2, -2.2], 2.0, 1.8, .7, cor, pe, { dobra: -1 }), perna(corpo, [-1.25, -.2, -2.2], 2.0, 1.8, .7, cor, pe, { dobra: -1 })];
  // pescoço (sai da frente do corpo, subindo) e cabeça pequena
  const base = new THREE.Group(); base.position.set(0, .8, 3.3); base.rotation.x = -.62; corpo.add(base); const N = corrente(base, 9, 1.05, .95, .38, cor, 1);
  const cab = new THREE.Group(); cab.position.z = 1.05; N.at(-1).add(cab); const cr = rb(.6, .5, .95, cor, 0, .05, .3, { out: O, r: .2 }); cab.add(cr); cab.add(rb(.5, .22, .5, barriga, 0, -.18, .45, { r: .08 }));
  olho(cab, .26, .18, .32, .07); olho(cab, -.26, .18, .32, .07); cab.add(bx(.36, .02, .02, '#3A2A22', 0, -.08, .77));
  // cauda
  const baseC = new THREE.Group(); baseC.position.set(0, .4, -3.6); corpo.add(baseC); const Cd = corrente(baseC, 11, 1.0, .85, .08, cor, -1);
  corpo.position.y = HQ; g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  const k = { g, corpo, P, N, Cd, cab,
    /** x: metros andados; t: tempo (s) para respiração e balanço. Coloque g.position no caminho (x). */
    anda(x, t, o2 = {}) { const sobe = andaPernas(P, x, 4.2, .45, [0, .5, .25, .75], HQ + corpo.position.y - HQ, .66); corpo.position.y = HQ + .1 * Math.sin(x / 4.2 * Math.PI * 4) * .5 - .05;
      corpo.rotation.z = Math.sin(x / 4.2 * Math.PI * 2) * .025; this.pose(t, o2); },
    parado(t, o2 = {}) { P.forEach((L) => ik(L, -HQ + L.hp.position.y * 0 - corpo.position.y + HQ - (L.hp.position.y), L.base.z)); corpo.position.y = HQ + Math.sin(t * .8) * .03; P.forEach((L) => ik(L, -corpo.position.y - L.hp.position.y + .0, L.base.z)); this.pose(t, o2); },
    pose(t, o2 = {}) { const ergue = o2.ergue ?? .55, vira = o2.vira ?? 0;
      N.forEach((j, i) => { j.rotation.x = (i ? -(ergue * .07) + (i > 6 ? .12 : 0) : 0) + (o2.come ? Math.sin(t * 1.3) * .04 : 0); j.rotation.y = Math.sin(t * .5 + i * .3) * .03 + vira / N.length; });
      cab.rotation.x = .9 + (o2.come ? Math.sin(t * 3) * .1 : 0);
      Cd.forEach((j, i) => { j.rotation.x = i < 2 ? .12 : .03; j.rotation.y = Math.sin(t * 1.1 - i * .5) * .05; }); },
  };
  // conserta o parado (pés no chão): tornozelo a y = -altura do quadril em relação ao chão
  k.parado = function (t, o2 = {}) { corpo.position.y = HQ + Math.sin(t * .8) * .03; corpo.updateMatrix(); P.forEach((L) => ik(L, -(corpo.position.y + L.hp.position.y) + .2 + L.hp.position.y, L.base.z)); this.pose(t, o2); };
  k.anda = function (x, t, o2 = {}) { const fases = [0, .5, .25, .75]; corpo.position.y = HQ - .08 + Math.abs(Math.sin(x / 4.2 * Math.PI * 2)) * .06; corpo.rotation.z = Math.sin(x / 4.2 * Math.PI * 2) * .02;
    P.forEach((L, i) => { const [fy, fz] = passo(x / 4.2 + fases[i], 4.2 * .66, .5, .66); ik(L, fy - (corpo.position.y + L.hp.position.y) + .2 + L.hp.position.y, L.base.z + fz); }); this.pose(t, o2); };
  if (o.escala) g.scale.setScalar(o.escala); return k;
}

// ---------------------------------------------------------------- PREGUIÇA-GIGANTE (Eremotherium): terrestre, em pé nas patas de trás até ~6 m
export function preguica(o = {}) {
  const cor = o.cor || '#7A5A3E', cor2 = '#8E6A48', g = new THREE.Group(); const corpo = new THREE.Group(); g.add(corpo); const HQ = 1.55;
  const barriga = sph(1, cor, 0, 1.2, 0, { seg: 26, out: O }); barriga.scale.set(1.25, 1.9, 1.15); corpo.add(barriga);
  const peito = sph(1, cor2, 0, 2.6, .05, { seg: 22, out: O }); peito.scale.set(.95, 1.1, .85); corpo.add(peito);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .2 + (i % 9) * .38; const f = tm(new THREE.ConeGeometry(.16, .5, 5), i % 2 ? cor : '#6A4A30', { pos: [Math.sin(a) * 1.15, y, Math.cos(a) * 1.0] }); f.rotation.set(Math.cos(a) * .4 + Math.PI, 0, -Math.sin(a) * .4); corpo.add(f); }
  // pescoço/cabeça
  const pesc = new THREE.Group(); pesc.position.set(0, 3.5, .15); corpo.add(pesc); pesc.add(cyl(.42, .55, .8, cor2, 0, .3, 0, { seg: 16, out: O }));
  const cab = new THREE.Group(); cab.position.set(0, .95, .1); cab.scale.setScalar(1.45); pesc.add(cab); const cr = sph(.62, cor2, 0, 0, .1, { seg: 20, out: O }); cr.scale.set(.85, .8, 1.1); cab.add(cr);
  const foc = sph(.28, '#5A3E2A', 0, -.12, .58, { seg: 14, out: O }); foc.scale.set(1, .8, 1.1); cab.add(foc); cab.add(sph(.07, '#1A1210', 0, -.05, .86, { seg: 8 })); olho(cab, .22, .12, .42, .055); olho(cab, -.22, .12, .42, .055);
  const boca = bx(.24, .03, .04, '#2A1810', 0, -.3, .66); cab.add(boca);
  // cauda grossa (apoio)
  const cb = new THREE.Group(); cb.position.set(0, .15, -.9); corpo.add(cb); const Cd = corrente(cb, 4, .55, .55, .22, cor, -1); Cd[0].rotation.x = .7;
  // braços longos com 3 garras curvas
  const garras = (an) => { an.add(sph(.22, cor2, 0, -.1, 0, { seg: 12, out: O })); for (let i = 0; i < 3; i++) { const u = tm(new THREE.TorusGeometry(.2, .045, 6, 10, Math.PI * .75), '#E8E0CC', { out: .01 }); u.position.set((i - 1) * .11, -.28, .05); u.rotation.set(0, Math.PI / 2, Math.PI * .7); an.add(u); } };
  const B = ['L', 'R'].map((s, i) => { const sg = i ? -1 : 1; const sh = new THREE.Group(); sh.position.set(sg * 1.0, 2.95, .15); corpo.add(sh); osso(sh, 1.35, .52, .44, cor); for (let f = 0; f < 6; f++) { const c = tm(new THREE.ConeGeometry(.14, .45, 5), f % 2 ? cor : '#6A4A30', { pos: [Math.sin(f * 2.1) * .42, -.3 - f * .18, Math.cos(f * 2.1) * .42], rot: [Math.PI, 0, Math.sin(f * 2.1) * .4] }); sh.add(c); } const el = new THREE.Group(); el.position.y = -1.35; sh.add(el); osso(el, 1.2, .42, .32, cor); const hd = new THREE.Group(); hd.position.y = -1.3; el.add(hd); garras(hd); return { sh, el, hd }; });
  // pernas grossas
  const pe = (an) => { const p = sph(.42, '#5A3E2A', 0, -.1, .2, { seg: 12, out: O }); p.scale.set(1, .5, 1.6); an.add(p); for (let i = 0; i < 3; i++) an.add(tm(new THREE.ConeGeometry(.06, .25, 6), '#E8E0CC', { pos: [(i - 1) * .16, -.15, .82], rot: [Math.PI / 2, 0, 0] })); };
  const P = [perna(corpo, [.6, .25, 0], .75, .65, .48, cor, pe, { dobra: -1 }), perna(corpo, [-.6, .25, 0], .75, .65, .48, cor, pe, { dobra: -1 })];
  corpo.position.y = HQ - .25; g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  const k = { g, corpo, B, cab, P, Cd,
    /** Em pé comendo folha: alcança (0..1) estica um braço até o galho. */
    pose(t, o2 = {}) { const alc = o2.alcanca ?? 0; corpo.rotation.x = -.08 + (o2.lean || 0); corpo.position.y = HQ - .25 + Math.sin(t * 1.2) * .02;
      P.forEach((L) => ik(L, -corpo.position.y + .2, L.base.z + .1));
      B[0].sh.rotation.x = -(2.5 * alc + .3 * (1 - alc)) + Math.sin(t * 1.5) * .05; B[0].sh.rotation.z = .25; B[0].el.rotation.x = -(.5 + .4 * (1 - alc)) - Math.max(0, Math.sin(t * 2)) * .3 * alc;
      B[1].sh.rotation.x = -(.5 * alc + .3) + Math.sin(t * 1.3 + 1) * .08; B[1].sh.rotation.z = -.35; B[1].el.rotation.x = -1.0;
      cab.rotation.x = -(o2.olhaCima ?? .3) + (o2.mastiga ? Math.sin(t * 7) * .04 : 0); cab.rotation.y = o2.vira || 0; Cd.forEach((j, i) => { j.rotation.x = i ? .25 : .7; j.rotation.y = Math.sin(t * .7 - i) * .05; }); },
  };
  if (o.escala) g.scale.setScalar(o.escala); return k;
}

// ---------------------------------------------------------------- TIGRE-DENTE-DE-SABRE (Smilodon populator): corpo forte, rabo curto
export function smilodon(o = {}) {
  const cor = o.cor || '#C8924E', cor2 = '#EED2A6', esc = '#9A6232', g = new THREE.Group(); const corpo = new THREE.Group(); g.add(corpo); const HQ = .98;
  const tr = sph(1, cor, 0, 0, -.1, { seg: 24, out: O }); tr.scale.set(.34, .38, .78); corpo.add(tr);
  const om = sph(1, cor, 0, .06, .5, { seg: 22, out: O }); om.scale.set(.4, .46, .45); corpo.add(om);
  const anca = sph(1, cor, 0, .02, -.62, { seg: 18, out: O }); anca.scale.set(.34, .36, .32); corpo.add(anca);
  const bar = sph(1, cor2, 0, -.2, .05, { seg: 18 }); bar.scale.set(.3, .22, .7); corpo.add(bar);
  for (let i = 0; i < 8; i++) { const m = sph(.1, esc, (i % 2 ? .22 : -.22), .28 - Math.abs(i - 4) * .01, -.7 + i * .18, { seg: 8 }); m.scale.set(.8, .25, .5); corpo.add(m); }
  const pesc = new THREE.Group(); pesc.position.set(0, .2, .78); corpo.add(pesc); const pm = cyl(.22, .3, .42, cor, 0, .08, .08, { seg: 14, out: O }); pm.rotation.x = 1.0; pesc.add(pm);
  const cab = new THREE.Group(); cab.position.set(0, .2, .3); pesc.add(cab); const cr = sph(.3, cor, 0, 0, 0, { seg: 20, out: O }); cr.scale.set(1, .82, 1.05); cab.add(cr);
  const foc = sph(.19, cor2, 0, -.08, .24, { seg: 14, out: O }); foc.scale.set(1.1, .78, 1); cab.add(foc); cab.add(sph(.05, '#2A1A14', 0, .0, .42, { seg: 8 }));
  for (const s of [-1, 1]) { cab.add(tm(new THREE.ConeGeometry(.08, .12, 4), cor, { pos: [s * .19, .25, -.05], rot: [0, 0, s * -.3], out: .01 })); const d = tm(new THREE.ConeGeometry(.03, .32, 8), '#F4EEDC', { pos: [s * .07, -.3, .3], rot: [Math.PI + .12, 0, 0], out: .008 }); cab.add(d); }
  const ol = (s) => { const e = sph(.05, '#F2C230', s * .15, .08, .23, { seg: 10 }); cab.add(e); const p = sph(.025, '#14100E', s * .155, .08, .27, { seg: 8 }); p.scale.set(.5, 1.2, 1); cab.add(p); }; ol(1); ol(-1);
  const mand = new THREE.Group(); mand.position.set(0, -.15, .08); cab.add(mand); mand.add(rb(.24, .07, .26, cor2, 0, -.03, .1, { r: .03, out: .01 }));
  const cb = new THREE.Group(); cb.position.set(0, .15, -.88); corpo.add(cb); const Cd = corrente(cb, 3, .1, .08, .06, cor, -1); Cd[0].rotation.x = .7;
  const pe = pata(.12, cor2, 4, '#E8E0CC');
  const P = [perna(corpo, [.22, -.12, .55], .45, .42, .13, cor, pe, { dobra: 1 }), perna(corpo, [-.22, -.12, .55], .45, .42, .13, cor, pe, { dobra: 1 }),
    perna(corpo, [.22, -.06, -.62], .48, .44, .14, cor, pe, { dobra: -1 }), perna(corpo, [-.22, -.06, -.62], .48, .44, .14, cor, pe, { dobra: -1 })];
  corpo.position.y = HQ; g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  const k = { g, corpo, cab, mand, P, Cd,
    /** agachado (0..1) = abaixado no capim, espreitando. ruge (0..1) = boca aberta. */
    pose(t, o2 = {}) { const ag = o2.agachado ?? 0; corpo.position.y = HQ - ag * .3 + Math.sin(t * 2) * .01; corpo.rotation.x = ag * .04;
      P.forEach((L) => ik(L, -corpo.position.y + .12, L.base.z));
      pesc.rotation.x = .1 + ag * .3; cab.rotation.x = -ag * .3 + (o2.olha ?? 0); cab.rotation.y = o2.vira || 0; mand.rotation.x = (o2.ruge || 0) * .7; Cd.forEach((j) => { j.rotation.y = Math.sin(t * 3) * .2; }); },
    anda(x, t, o2 = {}) { const ag = o2.agachado ?? 0, cr = o2.corre; const pas = cr ? 2.4 : 1.3; corpo.position.y = HQ - ag * .25 + Math.abs(Math.sin(x / pas * Math.PI * 2)) * .025; const fases = cr ? [0, .08, .5, .58] : [0, .5, .75, .25];
      P.forEach((L, i) => { const [fy, fz] = passo(x / pas + fases[i], cr ? 1.2 : .75, cr ? .25 : .12, cr ? .45 : .62); ik(L, fy - corpo.position.y + .12, L.base.z + fz); });
      pesc.rotation.x = .1 + ag * .3; cab.rotation.x = -ag * .3 + (o2.olha ?? 0); cab.rotation.y = o2.vira || 0; mand.rotation.x = (o2.ruge || 0) * .7; Cd.forEach((j) => { j.rotation.y = Math.sin(t * 3) * .25; }); },
  };
  if (o.escala) g.scale.setScalar(o.escala); return k;
}

// ---------------------------------------------------------------- AVE DO TERROR: alta (~2,2 m), bico em gancho enorme, ASAS PEQUENAS dobradas, pernas de corredora
export function aveTerror(o = {}) {
  const cor = o.cor || '#5E5048', cor2 = '#A08C78', g = new THREE.Group(); const corpo = new THREE.Group(); g.add(corpo); const HQ = 1.3;
  const tr = sph(1, cor, 0, 0, 0, { seg: 22, out: O }); tr.scale.set(.36, .42, .62); corpo.add(tr);
  for (let i = 0; i < 12; i++) { const p = tm(new THREE.ConeGeometry(.07, .3, 4), i % 2 ? cor : '#4A4038', { pos: [(i % 3 - 1) * .2, .15 - (i % 4) * .1, -.55 - (i % 2) * .08], rot: [-1.9, 0, (i % 3 - 1) * .3] }); corpo.add(p); }
  // asinhas pequenas dobradas
  for (const s of [-1, 1]) { const a = sph(.2, '#4A4038', s * .4, .05, .05, { seg: 12, out: .01 }); a.scale.set(.25, .6, 1); a.rotation.x = .4; corpo.add(a); }
  // pescoço grosso em S + cabeça grande
  const pesc = new THREE.Group(); pesc.position.set(0, .25, .45); corpo.add(pesc); const N = corrente(pesc, 5, .2, .17, .14, cor2, 1); N[0].rotation.x = -1.25; N[1].rotation.x = .1; N[2].rotation.x = .25; N[3].rotation.x = .35; N[4].rotation.x = .5;
  const cab = new THREE.Group(); cab.position.z = .22; N.at(-1).add(cab); const cr = sph(.2, cor2, 0, 0, 0, { seg: 16, out: O }); cr.scale.set(.75, 1.1, 1.2); cab.add(cr);
  const bico = new THREE.Group(); bico.position.set(0, -.02, .15); cab.add(bico);
  const sup = rb(.11, .3, .52, '#E2CC8A', 0, .03, .22, { r: .05, out: O }); bico.add(sup); const gan = tm(new THREE.ConeGeometry(.07, .2, 8), '#C8A85A', { pos: [0, -.1, .46], rot: [Math.PI * .85, 0, 0], out: .01 }); bico.add(gan);
  const inf = new THREE.Group(); inf.position.set(0, -.08, .02); bico.add(inf); inf.add(rb(.13, .07, .4, '#C8A85A', 0, -.02, .18, { r: .03, out: .01 }));
  olho(cab, .12, .08, .08, .04); olho(cab, -.12, .08, .08, .04);
  const pe = (an) => { for (let i = 0; i < 3; i++) { const d = cyl(.025, .03, .26, '#C8A85A', (i - 1) * .07, -.03, .12, { seg: 6, rot: [Math.PI / 2, (i - 1) * .35, 0] }); an.add(d); an.add(tm(new THREE.ConeGeometry(.02, .07, 5), '#2A2420', { pos: [(i - 1) * .12, -.03, .27], rot: [Math.PI / 2, 0, 0] })); } };
  const P = [perna(corpo, [.18, -.22, .02], .62, .72, .1, '#C8A85A', pe, { dobra: 1 }), perna(corpo, [-.18, -.22, .02], .62, .72, .1, '#C8A85A', pe, { dobra: 1 })];
  P.forEach((L) => { L.hp.children[0].children.forEach((m) => { if (m.isMesh) m.material = toon(cor); }); });
  corpo.position.y = HQ; g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return { g, corpo, cab, inf, P, N,
    anda(x, t, o2 = {}) { corpo.position.y = HQ + Math.abs(Math.sin(x / 1.5 * Math.PI * 2)) * .05; corpo.rotation.x = .12;
      P.forEach((L, i) => { const [fy, fz] = passo(x / 1.5 + i * .5, .9, .22, .55); ik(L, fy - corpo.position.y + .05, L.base.z + fz); });
      N[0].rotation.x = -1.25 + Math.sin(x / 1.5 * Math.PI * 4) * .08; cab.rotation.y = o2.vira || Math.sin(t * 1.3) * .2; inf.rotation.x = (o2.abre || 0) * .5; },
    pose(t, o2 = {}) { corpo.position.y = HQ; P.forEach((L) => ik(L, -corpo.position.y + .05, L.base.z)); cab.rotation.y = o2.vira || Math.sin(t * 1.3) * .3; inf.rotation.x = (o2.abre || 0) * .5; N[0].rotation.x = -1.25 + Math.sin(t * 2) * .05; },
  };
}

// ---------------------------------------------------------------- MULA de tropa (com cangalha e bruacas)
export function mula(o = {}) {
  const cor = o.cor || ['#6A4A32', '#4A3A2E', '#8A6A4A'][(o.seed || 0) % 3], g = new THREE.Group(); const corpo = new THREE.Group(); g.add(corpo); const HQ = 1.0;
  const tr = sph(1, cor, 0, 0, 0, { seg: 20, out: O }); tr.scale.set(.32, .36, .72); corpo.add(tr);
  const pesc = new THREE.Group(); pesc.position.set(0, .15, .5); corpo.add(pesc); pesc.add(cyl(.12, .2, .45, cor, 0, .16, .1, { seg: 12, out: O, rot: [.75, 0, 0] }));
  const cab = new THREE.Group(); cab.position.set(0, .36, .28); pesc.add(cab); const cr = rb(.2, .22, .5, cor, 0, 0, .14, { r: .08, out: O }); cr.rotation.x = .6; cab.add(cr); cab.add(rb(.16, .12, .14, '#C8B8A0', 0, -.16, .34, { r: .05 }));
  for (const s of [-1, 1]) { const or = tm(new THREE.ConeGeometry(.05, .34, 6), cor, { pos: [s * .08, .2, -.05], rot: [-.4, 0, s * .35], out: .008 }); cab.add(or); } olho(cab, .09, .05, .05, .025); olho(cab, -.09, .05, .05, .025);
  // cangalha + bruacas (sacos de couro) + carga
  corpo.add(rb(.5, .12, .6, '#7A5A3A', 0, .36, 0, { out: .01 })); for (const s of [-1, 1]) corpo.add(rb(.22, .42, .5, '#8A6A42', s * .4, .12, 0, { out: .01, r: .06 })); corpo.add(rb(.4, .22, .45, '#C8B890', 0, .5, 0, { out: .01 }));
  const cb = new THREE.Group(); cb.position.set(0, .15, -.7); corpo.add(cb); const Cd = corrente(cb, 3, .15, .05, .04, '#2A2420', -1); Cd[0].rotation.x = 1.1;
  const pe = (an) => { an.add(cyl(.06, .07, .08, '#2A2420', 0, -.02, 0, { seg: 8 })); };
  const P = [perna(corpo, [.16, -.18, .42], .34, .36, .075, cor, pe, { dobra: 1 }), perna(corpo, [-.16, -.18, .42], .34, .36, .075, cor, pe, { dobra: 1 }), perna(corpo, [.16, -.14, -.42], .36, .36, .085, cor, pe, { dobra: -1 }), perna(corpo, [-.16, -.14, -.42], .36, .36, .085, cor, pe, { dobra: -1 })];
  corpo.position.y = HQ; g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return { g, corpo, cab, P,
    anda(x, t) { corpo.position.y = HQ - .02 + Math.abs(Math.sin(x / 1.1 * Math.PI * 2)) * .03; const f = [0, .5, .25, .75]; P.forEach((L, i) => { const [fy, fz] = passo(x / 1.0 + f[i], .5, .1, .62); ik(L, fy - corpo.position.y + .04, L.base.z + fz); });
      pesc.rotation.x = Math.sin(x / 1.1 * Math.PI * 2) * .05; Cd.forEach((j) => { j.rotation.y = Math.sin(t * 2.5) * .25; }); },
  };
}

// ---------------------------------------------------------------- pequenos: macaco e arara
export function macaco() { const g = new THREE.Group(); const c = '#5A3E2E';
  const b = sph(.18, c, 0, .2, 0, { seg: 12, out: .01 }); b.scale.set(1, 1.2, .9); g.add(b); const h = sph(.13, c, 0, .48, .03, { seg: 12, out: .01 }); g.add(h); g.add(sph(.08, '#C8A080', 0, .45, .11, { seg: 10 })); olho(g, .05, .5, .13, .022); olho(g, -.05, .5, .13, .022);
  for (const s of [-1, 1]) { const a = cyl(.03, .03, .4, c, s * .2, .15, 0, { seg: 6 }); a.rotation.z = s * .5; g.add(a); }
  const r = new THREE.Mesh(new THREE.TorusGeometry(.2, .025, 6, 12, Math.PI * 1.3), toon(c)); r.position.set(0, .05, -.18); r.rotation.y = Math.PI / 2; g.add(r); return g; }
export function arara(cor = '#D8302A') { const g = new THREE.Group(); const b = sph(.09, cor, 0, 0, 0, { seg: 10, out: .008 }); b.scale.set(.8, 1, 1.4); g.add(b);
  g.add(sph(.06, cor, 0, .06, .1, { seg: 10 })); g.add(tm(new THREE.ConeGeometry(.025, .06, 6), '#2A2420', { pos: [0, .04, .17], rot: [Math.PI / 2 + .6, 0, 0] }));
  const cauda = bx(.05, .02, .4, '#2E62C8', 0, -.02, -.3); g.add(cauda); const asas = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * .06, .03, 0); g.add(a); a.add(bx(.3, .01, .12, s > 0 ? '#F2C230' : '#2E62C8', s * .15, 0, 0)); asas.push(a); }
  g.bate = (t) => asas.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * Math.sin(t * 14) * .7; }); return g; }
