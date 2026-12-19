// BLOCO E — a luta dos dois imortais, o nitrogênio, a escolha da major, a enfermaria, o tanque do Dante, a moto, o helicóptero e o fim (linhas 48 a 63).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, clamp, lerp, smooth, easeIO, sprite, P, PM, PR, seq, F, T, tela2D, orbita, move, poeira, vivoF, G,
  GELO, NOVENTA, ss, tomba, dePe, deitado, linhasVHS, treme, ofego, andar, correr, rir, pular } from './fx_comum.js';
import * as L from './fx_lugares.js';
import * as E from './fx_elenco.js';
import * as X from './fx_pecas.js';

const PI = Math.PI;
const SENTA = { bob: -.17, hipL: [88, 4], hipR: [88, 4], knL: 88, knR: 88, shL: [12, 8], shR: [12, 8], elL: 30, elR: 30 };
const AMARRADA = soma(SENTA, { shL: [10, -20, 30], shR: [10, -20, 30], elL: 20, elR: 20 });
const GUARDA = { shL: [70, 20], shR: [70, 20], elL: 110, elR: 110, knL: 14, knR: 14, bob: -.04, hipL: [10, 4], hipR: [-6, 4] }; // guarda de luta
const ABRACO_G = { shL: [40, 30], shR: [40, -10], elL: 70, elR: 40, headX: -10 };            // Guilherme preso
const ABRACO_D = { shL: [80, -10], shR: [90, -30], elL: 100, elR: 80, lean: 6 };             // Dante prendendo por trás
const PIL = { bob: 0, lean: 18, hipL: [72, 12], hipR: [72, 12], knL: 78, knR: 78, shL: [58, -6], shR: [58, -6], elL: 28, elR: 28, headX: -8 };
const v3 = (a) => new THREE.Vector3(...a);

// ------------------------------------------------------------------ GALPÃO 4 (a luta)
/** O galpão com os dois lutando. Q: S, gu, da, ra, c, rg (regen âmbar do Guilherme), rd (regen vermelho do Dante), mc (manchas), fs (faíscas).
 *  Guilherme começa em (-.6, 1.5) olhando +x; Dante em (.6, 1.5) olhando −x. */
function galpao(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 40, bg: '#06090F' }, (c) => { const S = L.galpao4(c); c.add(new THREE.AmbientLight('#FFE0C4', .6)); S.porta(1);
    const ra = ator(c, E.RAQUEL, 0, -1, 0); ra.noChao = true; ra.place(0, -1, .12, 0); const gu = ator(c, E.GUI_CHINELO, -.6, 1.5, PI / 2); const da = ator(c, E.DANTE, .6, 1.5, -PI / 2);
    const rg = X.regen(c, { seed: 3, raio: .14, n: 18 }), rd = X.regen(c, { seed: 9, cor: 'dante', raio: .14, n: 18 });
    const mc = X.manchas(c, [[-.3, 1.2, 'a', .14], [.4, 1.8, 'd', .12], [-.9, 2.1, 'a', .1], [1.1, 1.1, 'd', .16], [0, 2.4, 'a', .12], [-1.4, 1.4, 'd', .1], [.8, 2.6, 'a', .09], [-.5, .7, 'd', .13]]);
    const Q = { S, gu, da, ra, c, rg, rd, mc, sangue: 0 }; const U = fn(Q);
    return (t, k, cm, u) => { S.upd(t, o.alerta ?? 1); if (!Q.raLivre) { ra.pose(soma(AMARRADA, vivoS(t, 4, .6))); if (!Q.raRosto) rosto(ra, null, t, 'preocupado', { look: [0, .1] }); } mc(Q.sangue);
      const r = U(t, k, cm, u) || {}; return { ...GELO, sat: 1.3, bloom: .18, bloomT: .93, ...r }; };
  });
}
/** Os dois na guarda, um de frente pro outro, rodando devagar. */
function guarda(Q, t, u, o = {}) { const an = (o.a0 ?? 0) + u * (o.vr ?? .25); const cx = o.cx ?? 0, cz = o.cz ?? 1.5, r = o.r ?? .62;
  const gx = cx - Math.cos(an) * r, gz = cz + Math.sin(an) * r, dx = cx + Math.cos(an) * r, dz = cz - Math.sin(an) * r; const ry = Math.atan2(dx - gx, dz - gz);
  Q.gu.place(gx, gz, 0, ry); Q.da.place(dx, dz, 0, ry + PI); Q.gu.pose(soma(GUARDA, ofego(t), o.gExtra || {})); Q.da.pose(soma(GUARDA, vivoF(t, 3), o.dExtra || {})); }
const meio = (Q) => { const a = Q.gu.root.position, b = Q.da.root.position; return [(a.x + b.x) / 2, 1.15, (a.z + b.z) / 2]; };
/** Tanque 3 (no canto x −4.2, z 3.2): a frente dele (onde fica a válvula) é virada pra +x. */
const T3 = [-4.2, 0, 3.2];
const VALV = [-3.08, 1.4, 3.5];

export const LUTA_E = seq([
  // NARRADOR: "O Dante não perdeu tempo": ele pula da mesa e corre pra cima do Guilherme
  [T(48, 0) - .05, (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { const e = clamp((u - .3) / 1.1); const x = lerp(1.98, .6, easeIO(e)), z = lerp(-1.98, 1.5, easeIO(e)); Q.da.place(x, z, u < .3 ? .48 : 0, lerp(-.4, -PI / 2, e)); Q.da.pose(u < .3 ? SENTA : correr(t, 3.2)); rosto(Q.da, null, t, 'bravo');
    Q.gu.place(-.6, 1.5, 0, PI / 2); Q.gu.pose(soma(GUARDA, ofego(t))); rosto(Q.gu, null, t, 'surpreso', { look: [.5, 0] }); move(cm, [.4, 1.4, 5.4], [-.1, 1.3, 4.8], [.8, 1, 0], [0, 1.0, 1.5], k, { treme: .006, t }); return {}; })],
  // "enfiou a faca no braço do Guilherme": a faca chega no braço e explode um brilho âmbar (sem ferida)
  [F(48, 'enfiou'), (a, b) => galpao(a, b, (Q) => { const fa = X.faca(); const pf = X.naMaoDe(Q.c, Q.da, fa, 'R', [0, -.04, .04], [PI / 2, 0, 0]); return (t, k, cm, u) => { const st = ss(u, .15, .12); Q.gu.place(-.6, 1.5, 0, PI / 2); Q.da.place(.55, 1.5, 0, -PI / 2);
    Q.da.pose(soma(GUARDA, { shR: [60 + st * 30, -10 - st * 20], elR: 90 - st * 80, lean: st * 14 })); pf(); fa.brilho.material.opacity = .8; Q.gu.pose(soma(GUARDA, { shL: [70 - st * 40, 40], lean: -st * 8, headY: -st * 15 })); rosto(Q.gu, null, t, st > .5 ? 'bravo' : 'surpreso'); rosto(Q.da, null, t, 'bravo');
    const ab = PM(Q.gu, 'L'); Q.rg([ab[0], ab[1] + .12, ab[2]], u - .27, .9); move(cm, [.2, 1.3, 4.6], [-.1, 1.25, 4.0], [0, .95, 1.5], [-.3, .95, 1.5], k, { treme: u > .25 && u < .45 ? .03 : .003, t }); return {}; }; })],
  // "pra encher um tubo de sangue": o tubo de ensaio enchendo de líquido âmbar brilhante na mão do Dante
  [F(48, 'pra encher'), (a, b) => galpao(a, b, (Q) => { const tb = X.tuboEnsaio(); tb.scale.setScalar(2.2); const pt = X.naMaoDe(Q.c, Q.da, tb, 'L', [0, -.02, .03]); return (t, k, cm, u) => { guarda(Q, t, 0, { a0: 0, r: .7 }); Q.da.pose(soma(GUARDA, { shL: [90, 10], elL: 60 })); pt(); tb.enche(ss(u, .1, 1)); rosto(Q.da, null, t, 'feliz', { look: [0, -.3], mouth: { smile: .5 } });
    const p = PM(Q.da, 'L'); move(cm, [p[0] - .9, p[1] + .1, p[2] + .5], [p[0] - .75, p[1] + .05, p[2] + .4], p, p, k); return {}; }; })],
  // "o Guilherme deu um soco que quebrou o nariz do Dante": soco em câmera lenta, a cabeça do Dante vira, faíscas vermelho-escuras
  [F(48, 'o guilherme deu'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { const T0 = F(48, 'nariz do') - a; const s = ss(u, T0 - .6, .5); const hit = ss(u, T0 - .1, .15); guarda(Q, t, 0, { r: .62, gExtra: { shR: [70 + s * 25, 20 - s * 20], elR: 110 - s * 105, lean: s * 16, headY: s * 10 }, dExtra: { headY: hit * 50, headZ: hit * 15, lean: -hit * 12 } });
    rosto(Q.gu, null, t, 'bravo'); rosto(Q.da, null, t, hit > .5 ? 'surpreso' : 'bravo', { look: [0, 0] }); const hd = P(Q.da, 0, -.05, .3); Q.rd(hd, u - T0, 1); orbita(cm, meio(Q), [2.6, 2.3], [.1, .05], 25, -5, k); return { blur: hit > .1 && hit < .9 ? .3 : 0 }; })],
  // "o nariz se consertou em dois segundos": close no rosto do Dante, "CRACK", faíscas vermelhas, a cabeça volta
  [F(48, 'o nariz se'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { const T0 = F(48, 'dois segundos') - a; const v = ss(u, T0, .25); guarda(Q, t, 0, { r: .62, dExtra: { headY: 50 * (1 - v), headZ: 15 * (1 - v) } }); rosto(Q.da, null, t, v > .5 ? 'neutro' : 'bravo', { look: [0, 0], mouth: { smile: v * .4 } });
    const hd = P(Q.da, 0, -.05, .3); Q.rd(hd, u - T0, 1); const h = P(Q.da, 0, 0, 0); move(cm, [h[0] - .9, h[1] + .05, h[2] + 1.2], [h[0] - .75, h[1], h[2] + 1.0], h, h, k, { treme: Math.abs(u - T0) < .12 ? .03 : .002, t }); return {}; })],
  // "o Dante quebrou a perna do Guilherme com um chute": chute, a perna dobra estilo cartoon, ele cai
  [F(48, 'o dante quebrou'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { const TK = F(48, 'chute') - a; const ch = Math.max(0, Math.sin(clamp((u - TK + .3) / .45) * PI)); const cai = ss(u, TK + .05, .45);
    Q.da.place(.6, 1.5, 0, -PI / 2); Q.da.pose(soma(GUARDA, { hipR: [ch * 85, 4], knR: 14 - ch * 14, lean: -ch * 14 })); rosto(Q.da, null, t, 'bravo');
    if (cai > 0) { tomba(Q.gu, cai, 1, -.6 - cai * .5, 1.5, PI / 2); Q.gu.pose({ knL: 40 * cai, hipL: [30 * cai, 10], shL: [120, 40], shR: [120, -40] }); } else { dePe(Q.gu); Q.gu.place(-.6, 1.5, 0, PI / 2); Q.gu.pose(soma(GUARDA, ofego(t))); } rosto(Q.gu, null, t, cai > .2 ? 'medo' : 'bravo');
    move(cm, [0, 1.2, 4.6], [-.2, 1.0, 4.1], [0, .8, 1.5], [-.4, .6, 1.5], k, { treme: Math.abs(u - TK - .4) < .15 ? .03 : .003, t }); return {}; })],
  // "a perna se consertou em três": no chão, a perna gira de volta com faíscas âmbar, ele levanta
  [F(48, 'a perna se'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { const TR = F(48, 'em tres') - a; const lev = ss(u, TR + .2, .5); if (lev < 1) { tomba(Q.gu, 1 - lev, 1, -1.1 + lev * .5, 1.5, PI / 2); } else { dePe(Q.gu); Q.gu.place(-.6, 1.5, 0, PI / 2); }
    Q.gu.pose(lev < 1 ? { knL: 40 * (1 - ss(u, TR - .1, .3)) + Math.sin(u * 40) * 10 * (1 - ss(u, TR, .2)), hipL: [30, 10], shL: [100, 40], shR: [100, -40] } : soma(GUARDA, ofego(t))); rosto(Q.gu, null, t, lev > .5 ? 'bravo' : 'preocupado');
    Q.da.place(.6, 1.5, 0, -PI / 2); Q.da.pose(soma(GUARDA, vivoF(t, 3))); rosto(Q.da, null, t, 'desconfiado'); const pe = Q.gu.legs ? P(Q.gu, 0, -1.0, 0) : [-1.6, .2, 1.5]; Q.rg([-1.75, .22, 1.62], u - TR, 1);
    move(cm, [-3.4, 1.3, 2.9], [-3.0, 1.4, 2.7], [-1.2, .3, 1.5], [-.6, .9, 1.5], k); return {}; })],
  // "e os dois ficaram ali, se destruindo e se reconstruindo no meio dos tanques": montagem frenética, golpe atrás de golpe, faíscas âmbar e vermelhas, câmera rodando
  [F(48, 'e os dois'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { const ci = Math.floor(u * 2.4); const fase = (u * 2.4) % 1; const golpe = Math.max(0, Math.sin(fase * PI)); const quemBate = ci % 2;
    guarda(Q, t, u, { vr: 1.2, r: .6, gExtra: quemBate ? {} : { shR: [70 + golpe * 25, 20 - golpe * 20], elR: 110 - golpe * 100, lean: golpe * 14 }, dExtra: quemBate ? { shL: [70 + golpe * 25, 20 - golpe * 20], elL: 110 - golpe * 100, lean: golpe * 14 } : { headY: golpe * 30 } });
    if (quemBate) { const gp = Q.gu.root; gp.rotation.z = 0; } rosto(Q.gu, null, t, 'bravo'); rosto(Q.da, null, t, 'bravo'); const p = P(quemBate ? Q.gu : Q.da, 0, -.1, .3); (quemBate ? Q.rg : Q.rd)(p, fase - .45, 1); (quemBate ? Q.rd : Q.rg)(P(quemBate ? Q.da : Q.gu, 0, -.4, .2), ((fase + .5) % 1) - .45, .7);
    Q.sangue = ss(u, 2, 3) * .5; orbita(cm, [0, 1.0, 1.5], [4.0, 3.4], [1.1, .7], 30 + u * 20, 90 + u * 40, k); return { blur: golpe > .8 ? .2 : 0 }; })],
  // "no meio dos tanques": o Guilherme é arremessado contra um tanque (BONG), o tanque balança
  [F(48, 'no meio'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { const voo = ss(u, .1, .45); const tq = Q.S.tanques[1]; Q.gu.place(lerp(-.6, -3.0, voo), lerp(1.5, .2, voo), Math.sin(voo * PI) * .5, PI / 2 + voo * .4); Q.gu.pose(voo < 1 ? soma({ shL: [140, 50], shR: [140, -50], lean: -20, knL: 40, knR: 30 }) : soma(GUARDA, ofego(t), { lean: -10 }));
    tq.rotation.z = voo >= 1 ? Math.sin((u - .55) * 30) * .015 * Math.exp(-(u - .55) * 4) : 0; Q.da.place(.2, 1.5, 0, -PI / 2 - .4); Q.da.pose(soma(GUARDA, { shR: [100, -10], elR: 10 })); rosto(Q.gu, null, t, voo < 1 ? 'surpreso' : 'bravo'); rosto(Q.da, null, t, 'bravo'); if (voo >= 1) Q.rg(P(Q.gu, 0, -.4, -.2), u - .55, .8);
    move(cm, [-.4, 1.4, 3.2], [-.9, 1.3, 2.8], [-1.4, 1.0, 1], [-2.6, .9, .4], k, { treme: Math.abs(u - .55) < .2 ? .04 : .004, t }); return {}; })],
  // "osso estalando, pele fechando": closes com o zíper de luz âmbar fechando no braço e as faíscas vermelhas no rosto do Dante
  [F(48, 'osso'), (a, b) => galpao(a, b, (Q) => { const zp = X.ziper(Q.c); const zd = X.ziper(Q.c, '#E0302A'); return (t, k, cm, u) => { guarda(Q, t, u, { vr: .4, r: .66 }); rosto(Q.gu, null, t, 'bravo'); rosto(Q.da, null, t, 'bravo');
    const f2 = F(48, 'pele') - a; const vD = u < f2; const k1 = vD ? Q.da : Q.gu; const p0 = vD ? P(Q.da, -.12, -.05, .4) : PM(Q.gu, 'L'); const p1 = vD ? P(Q.da, .1, -.15, .4) : [p0[0] + .02, p0[1] + .16, p0[2]];
    (vD ? zd : zp)(p0, p1, (vD ? u : u - f2) - .1, .5); (vD ? zp : zd)([0, -9, 0], [0, -9, .1], -1); if (vD) Q.rd(p0, u - .05, .7); else Q.rg(p0, u - f2, .7);
    const h = vD ? P(Q.da, 0, -.05, 0) : PM(Q.gu, 'L'); move(cm, [h[0] + (vD ? -.8 : .6), h[1] + .1, h[2] + 1.1], [h[0] + (vD ? -.7 : .5), h[1] + .05, h[2] + .95], h, h, k); return {}; }; })],
  // "sangue no chão de concreto": câmera rente ao chão, manchas âmbar e vermelho-escuras brilhantes, pés de chinelo e bota passando
  [F(48, 'sangue no'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { guarda(Q, t, u, { vr: .8, r: .6 }); Q.sangue = .6 + ss(u, 0, 1.2) * .4; rosto(Q.gu, null, t, 'bravo'); rosto(Q.da, null, t, 'bravo');
    move(cm, [1.8, .18, 2.6], [1.2, .2, 2.4], [0, .1, 1.5], [-.4, .3, 1.5], k); return {}; })],
  // "sem nenhum dos dois conseguir terminar a briga": os dois caídos de costas, um de cada lado, levantando ao mesmo tempo (plano simétrico de cima)
  [F(48, 'sem nenhum'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; const lev = ss(u, .9, .7);
    if (lev < 1) { tomba(Q.gu, 1 - lev, -1, -1.3, 1.5, -PI / 2); tomba(Q.da, 1 - lev, -1, 1.3, 1.5, PI / 2); } else { dePe(Q.gu); dePe(Q.da); Q.gu.place(-1.3, 1.5, 0, PI / 2); Q.da.place(1.3, 1.5, 0, -PI / 2); }
    const pz = { shL: [20, 40], shR: [20, 40], elL: 10, elR: 10 }; Q.gu.pose(lev < 1 ? pz : soma(GUARDA, ofego(t))); Q.da.pose(lev < 1 ? pz : soma(GUARDA, vivoF(t, 3))); rosto(Q.gu, null, t, 'bravo'); rosto(Q.da, null, t, 'bravo');
    move(cm, [0, 5.4, 1.6], [0, 4.4, 1.62], [0, 0, 1.5], [0, .4, 1.5], k); return {}; })],
  // GUILHERME: "A gente pode ficar nisso até o ano que vem": apoiado nos joelhos, ofegante
  [T(49, 0) - .05, (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; Q.gu.place(-1.2, 1.6, 0, PI / 2); const jo = { lean: 38, shL: [50, 10], shR: [50, 10], elL: 20, elR: 20, knL: 24, knR: 24, bob: -.07, headX: -30 }; fala(Q.gu, 'gu', t, 'preocupado', soma(jo, ofego(t, 1.5)), .4, { look: [0, .4] });
    Q.da.place(1.2, 1.4, 0, -PI / 2); Q.da.pose(vivoF(t, 2)); rosto(Q.da, null, t, 'neutro'); const h = P(Q.gu, 0, -.1, 0); move(cm, [h[0] + 1.3, h[1] - .1, h[2] + 1.0], [h[0] + 1.1, h[1] - .05, h[2] + .85], h, h, k); return {}; })],
  // DANTE: "Eu fiquei nisso desde": limpando a boca com o dorso da mão, calmo
  [T(50, 0) - .05, (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; Q.da.place(1.2, 1.4, 0, -PI / 2); const lim = Math.max(0, Math.sin(clamp(u / 1.1) * PI)); fala(Q.da, 'da', t, 'neutro', soma(vivoF(t, 2), { shR: [60 + lim * 50, -10], elR: 90 + lim * 40, headY: -lim * 10 }), .3, { look: [-.2, 0] });
    Q.gu.place(-1.2, 1.6, 0, PI / 2); Q.gu.pose(soma({ lean: 30, shL: [50, 10], shR: [50, 10], elL: 20, elR: 20, knL: 20, knR: 20 }, ofego(t, 1.5))); const h = P(Q.da, 0, 0, 0); move(cm, [h[0] - 1.0, h[1], h[2] + 1.3], [h[0] - .85, h[1], h[2] + 1.1], h, h, k); return {}; })],
  // "mil novecentos e noventa": FLASH em VHS do galpão de 1990 (os onze tiros, só clarões)
  [F(50, 'mil'), (a, b) => cena(a, b, { fov: 40, bg: '#1A1008' }, (c) => { const S = L.galpao90(c, { dia: false, fogo: true }); const da = ator(c, E.DANTE_90, 0, 1.2, 0); da.place(0, 1.2, 0, 0); const cl = X.clarao(c); return (t, k, cm, u) => { S.upd && S.upd(t);
    const tiro = (u * 6) % 1; const tr = Math.floor(u * 6); da.pose(soma(vivoF(t, 2), { lean: tiro < .2 ? -8 : 0, headX: tiro < .2 ? -10 : 0 })); rosto(da, null, t, 'bravo', { look: [0, 0] }); cl([Math.sin(tr * 2.1) * 1.6, 1.4, -1.5], tiro * .5);
    move(cm, [1.2, 1.6, 3.6], [.9, 1.5, 3.1], [0, 1.2, 1.2], [0, 1.25, 1.2], k, { treme: .008, t }); return { ...NOVENTA, old: .85 }; }; })],
  // "garoto, você cansa antes de mim": close no Dante, frio
  [F(50, 'garoto'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; Q.da.place(1.0, 1.4, 0, -PI / 2 - .2); fala(Q.da, 'da', t, 'desconfiado', soma(vivoF(t, 2), { shR: [40, -20], elR: 60 }), .5, { look: [0, 0] });
    Q.gu.place(-1.2, 1.6, 0, PI / 2); Q.gu.pose(soma({ lean: 25 }, ofego(t, 1.5))); const h = P(Q.da, 0, -.05, 0); move(cm, [h[0] - .7, h[1] + .05, h[2] - .9], [h[0] - .6, h[1], h[2] - .75], h, h, k); return {}; })],
], T(51, 0) - .05);

// ------------------------------------------------------------------ O PREÇO DA REGENERAÇÃO E O PLANO
export const PRECO_E = seq([
  // NARRADOR: "E o Dante tinha razão em uma coisa": os dois rodando devagar, se estudando
  [T(51, 0) - .05, (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; guarda(Q, t, u, { vr: .3, r: .9, gExtra: { lean: 10 } }); rosto(Q.gu, null, t, 'preocupado'); rosto(Q.da, null, t, 'neutro'); orbita(cm, [0, 1.1, 1.5], [4.2, 3.6], [1.4, 1.0], 25, -15, k); return {}; })],
  // "cada regeneração gastava energia": o Guilherme cansado, a barra quase vazia (na tela)
  [F(51, 'cada'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; guarda(Q, t, 0, { r: .9, gExtra: { lean: 18, shL: [50, 20], shR: [50, 20], headX: -14 } }); rosto(Q.gu, null, t, 'preocupado', { look: [0, -.3] });
    const h = P(Q.gu, 0, -.1, 0); move(cm, [h[0] + 1.2, h[1] + .1, h[2] + 1.0], [h[0] + 1.0, h[1], h[2] + .85], h, h, k); return { sat: 1.05 }; })],
  // "o Guilherme tava tremendo": as mãos dele tremendo em close
  [F(51, 'o guilherme tava'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; guarda(Q, t, 0, { r: .9, gExtra: { shL: [70, 10 + Math.sin(t * 40) * 4], shR: [70, 10 + Math.sin(t * 43) * 4], elL: 70 + Math.sin(t * 37) * 5, elR: 70 + Math.sin(t * 41) * 5 } }); rosto(Q.gu, null, t, 'medo', { look: [0, -.6] });
    const l = PM(Q.gu, 'L'), r = PM(Q.gu, 'R'); const al = [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2, (l[2] + r[2]) / 2]; move(cm, [al[0] + .75, al[1] + .2, al[2] + .35], [al[0] + .6, al[1] + .15, al[2] + .3], al, al, k, { treme: .004, t }); return {}; })],
  // "com o estômago queimando de fome": mão na barriga; o saco de pão de queijo caído longe, no chão
  [F(51, 'com o'), (a, b) => galpao(a, b, (Q) => { const sc = X.sacoPaoQueijo(); sc.position.set(-2.4, 0, -1.2); sc.rotation.set(0, .6, PI / 2); sc.scale.setScalar(1.4); Q.c.add(sc); return (t, k, cm, u) => { Q.sangue = 1; Q.gu.place(-.9, 1.4, 0, PI / 2 + .3); Q.gu.pose(soma(vivoF(t, 2), ofego(t, 1.5), { shL: [40, 10], elL: 100, shR: [30, 20], elR: 90, lean: 16 })); rosto(Q.gu, null, t, 'triste', { look: [-.5, -.3] });
    Q.da.place(1.3, 1.4, 0, -PI / 2); Q.da.pose(vivoF(t, 2)); move(cm, [-2.6, .35, -2.2], [-2.5, .4, -2.0], [-2.4, .15, -1.2], [-1.2, .9, 1.1], k, { ease: true }); return {}; }; })],
  // "as mãos ficando dormentes": os dedos perdendo a cor (a luz esfria) — close nas mãos abrindo e fechando
  [F(51, 'as maos'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; Q.gu.place(-.9, 1.4, 0, PI / 2); const ab = (Math.sin(t * 3) + 1) / 2; Q.gu.pose(soma(vivoF(t, 2), { shL: [80, 0], shR: [80, 0], elL: 80, elR: 80 })); Q.da.place(1.8, .4, 0, -PI / 2); rosto(Q.gu, null, t, 'preocupado', { look: [0, -.6] });
    const l = PM(Q.gu, 'L'), r = PM(Q.gu, 'R'); const al = [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2, (l[2] + r[2]) / 2]; move(cm, [al[0] + .7, al[1] + .1, al[2] + .3], [al[0] + .6, al[1] + .05, al[2] + .25], al, al, k); return { sat: lerp(1.2, .45, k), tint: '#D8E8FF' }; })],
  // "e o Dante tinha trinta e seis anos de prática em apanhar": o Dante estala o pescoço, relaxado, mãos abertas
  [F(51, 'e o dante tinha trinta'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; Q.da.place(1.2, 1.4, 0, -PI / 2); Q.da.pose(soma(vivoF(t, 2), { headZ: Math.sin(clamp(u / 1.2) * PI * 2) * 25, shL: [30, 40], shR: [30, 40], elL: 20, elR: 20 })); rosto(Q.da, null, t, 'feliz', { mouth: { smile: .5 }, look: [-.3, 0] });
    Q.gu.place(-1.6, .3, 0, PI / 2 + .5); Q.gu.pose(soma({ lean: 20 }, ofego(t, 1.5))); orbita(cm, P(Q.da, 0, -.3, 0), [2.6, 2.2], [.2, .1], 295, 325, k); return {}; })],
  // "mas o Guilherme tinha uma coisa que o Dante não tinha": o Guilherme levanta a cabeça, olha em volta
  [F(51, 'mas o'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; Q.gu.place(-1.0, 1.5, 0, PI / 2); Q.gu.pose(soma(vivoF(t, 2), ofego(t), { headY: Math.sin(u * 1.6) * 35, headX: -lerp(18, 0, ss(u, .2, .8)) })); rosto(Q.gu, null, t, 'desconfiado', { look: [Math.sin(u * 1.6) * .7, .2] });
    Q.da.place(1.2, 1.4, 0, -PI / 2); Q.da.pose(vivoF(t, 2)); const h = P(Q.gu, 0, -.1, 0); move(cm, [h[0] + 1.4, h[1] + .1, h[2] - .5], [h[0] + 1.2, h[1] + .05, h[2] - .3], h, h, k); return {}; })],
  // "ele sabia exatamente onde estava": o mapa holográfico fraquinho, com o tanque 3 piscando
  [F(51, 'ele sabia'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#06080E'; x.fillRect(0, 0, w, h); const cx = w / 2, cy = h * .54; const ap = .5 + .2 * Math.sin(t * 9); x.save(); x.translate(cx, cy); x.transform(1, 0, -.35, .55, 0, 0);
    x.strokeStyle = `rgba(255,214,58,${ap})`; x.shadowColor = '#FFD23A'; x.shadowBlur = 14; x.lineWidth = 3; x.strokeRect(-420, -330, 840, 660); const pos = [[-260, -200], [-260, 0], [-260, 200], [260, -200], [260, 0], [260, 200]];
    pos.forEach(([px, py], i) => { const tres = i === 2; const pi = tres ? (Math.sin(t * 8) > 0 ? 1 : .3) : ap * .6; x.strokeStyle = tres ? `rgba(255,90,40,${pi})` : `rgba(255,214,58,${pi})`; x.lineWidth = tres ? 9 : 3; x.beginPath(); x.arc(px, py, 70, 0, 7); x.stroke(); });
    x.fillStyle = `rgba(110,200,255,${ap})`; x.beginPath(); x.arc(-60, 60, 18, 0, 7); x.fill(); x.restore(); x.shadowBlur = 0; x.fillStyle = '#FF7A3A'; x.font = '900 40px Inter'; x.textAlign = 'center'; x.fillText('TANQUE 3', cx - 300, h - 210); x.fillStyle = '#9CD8FF'; x.font = '800 30px Inter'; x.fillText('VOCÊ ESTÁ AQUI', cx + 40, h - 210); }, { zoom: .06, fx: { bloom: .5, bloomT: .6 } })],
  // "porque o narrador tinha contado": ele olha pro tanque 3 e aparece um sorrisinho de canto
  [F(51, 'porque'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; Q.gu.place(-1.0, 1.5, 0, PI / 2); Q.gu.pose(soma(vivoF(t, 2), { headY: 50, headX: -6 })); rosto(Q.gu, null, t, u > .5 ? 'feliz' : 'desconfiado', { look: [.8, 0], mouth: { smile: ss(u, .4, .4) * .6 } });
    Q.da.place(1.2, 1.4, 0, -PI / 2); Q.da.pose(vivoF(t, 2)); const h = P(Q.gu, 0, -.05, 0); move(cm, [h[0] + .9, h[1] + .05, h[2] - .9], [h[0] + .75, h[1], h[2] - .75], h, h, k); return {}; })],
], T(52, 0) - .05);

// ------------------------------------------------------------------ O NITROGÊNIO
/** Posição do par no abraço. p 0..1 = três passos de (-.3, 3.0) até (-1.9, 3.0). Guilherme na frente olhando +x, Dante atrás. */
function abraco(Q, t, p, o = {}) { const gx = lerp(-.3, -1.9, p); const passo = Math.floor(p * 3 + .001); const fp = (p * 3) % 1; const pe = p > 0 && p < 1 ? Math.sin(fp * PI) : 0;
  Q.gu.place(gx, 3.0, 0, PI / 2); Q.da.place(gx - .42, 3.0, 0, PI / 2); Q.gu.pose(soma(ABRACO_G, { hipL: [pe * 20, 4], knL: pe * 25, lean: -6 }, o.g || {})); Q.da.pose(soma(ABRACO_D, { hipR: [-pe * 15, 4], knR: pe * 20 }, o.d || {})); }
export const NITRO_E = seq([
  // NARRADOR: "o Guilherme parou de lutar": abaixa os braços de repente
  [T(52, 0) - .05, (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; const ab = ss(u, .5, .3); Q.gu.place(-.3, 2.6, 0, PI / 2 + .4); Q.gu.pose(soma(GUARDA, { shL: [70 - ab * 62, 20], shR: [70 - ab * 62, 20], elL: 110 - ab * 100, elR: 110 - ab * 100, knL: 14 - ab * 14, knR: 14 - ab * 14 })); rosto(Q.gu, null, t, 'neutro', { look: [0, 0] });
    Q.da.place(.9, 2.0, 0, -PI / 2 - .4); Q.da.pose(soma(GUARDA, vivoF(t, 3))); rosto(Q.da, null, t, 'desconfiado'); move(cm, [1.6, 1.3, 5.2], [1.2, 1.25, 4.7], [.3, 1.1, 2.3], [.3, 1.1, 2.3], k); return {}; })],
  // "deixou o Dante prender ele num abraço pelas costas com a faca no pescoço": o Dante agarra por trás (faca perto, sem tocar)
  [F(52, 'deixou'), (a, b) => galpao(a, b, (Q) => { const fa = X.faca(); const pf = X.naMaoDe(Q.c, Q.da, fa, 'R', [0, -.04, .04], [PI / 2, 0, 0]); return (t, k, cm, u) => { Q.sangue = 1; const e = ss(u, 0, .8); if (e < 1) { Q.gu.place(-.3, 3.0, 0, PI / 2); Q.gu.pose(soma(vivoF(t, 2), { shL: [10, 10], shR: [10, 10] })); Q.da.place(lerp(.9, -.72, e), lerp(2.0, 3.0, e), 0, PI / 2); Q.da.pose(correr(t, 2.5)); } else abraco(Q, t, 0);
    pf(); fa.brilho.material.opacity = .6 + .4 * Math.sin(t * 5); rosto(Q.gu, null, t, 'neutro', { look: [0, 0] }); rosto(Q.da, null, t, 'bravo'); move(cm, [1.6, 1.4, 4.0], [1.3, 1.35, 3.8], [-.3, 1.15, 3.0], [-.4, 1.15, 3.0], k, { treme: .003, t }); return {}; }; })],
  // "e deu três passos pra trás": câmera nos pés de chinelo, um, dois, três
  [F(52, 'e deu'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; const p = clamp((u - .2) / 1.4); abraco(Q, t, p); rosto(Q.gu, null, t, 'neutro'); rosto(Q.da, null, t, 'bravo'); const g = Q.gu.root.position;
    move(cm, [g.x + .8, .3, g.z + 1.3], [g.x + .7, .28, g.z + 1.2], [g.x - .2, .2, g.z], [g.x - .2, .2, g.z], k); return {}; })],
  // "puxando os dois até o tanque número três": o 3 amarelo enorme no tanque
  [F(52, 'puxando'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; abraco(Q, t, 1); rosto(Q.gu, null, t, 'neutro'); rosto(Q.da, null, t, 'bravo'); move(cm, [-1.2, 2.1, 1.6], [-1.6, 2.3, 2.2], [-3.1, 2.4, 3.2], [-3.14, 2.4, 3.2], k, { ease: true }); return {}; })],
  // "e com a mão livre, abriu a válvula de alívio de pressão até o fim": a mão girando a válvula vermelha, o ponteiro indo pro vermelho
  [F(52, 'e com'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.sangue = 1; const gi = ss(u, .9, 2.2); abraco(Q, t, 1, { g: { shR: [60, -40 + Math.sin(u * 8) * 6], elR: 40 } }); Q.S.valvula.rotation.z = -gi * PI * 3; Q.S.ponteiro.rotation.z = -gi * 2.2; rosto(Q.gu, null, t, 'bravo', { look: [.6, 0] });
    move(cm, [VALV[0] + 1.3, VALV[1] + .25, VALV[2] + .5], [VALV[0] + 1.0, VALV[1] + .3, VALV[2] + .1], [VALV[0], VALV[1], VALV[2]], [VALV[0], VALV[1] + .25, VALV[2] - .2], k, { treme: .003, t }); return {}; })],
  // "nitrogênio líquido a cento e noventa e seis graus negativos": o jato começa a sair do topo do tanque
  [F(52, 'nitrogenio'), (a, b) => galpao(a, b, (Q) => { const cx = X.cachoeira(Q.c, [-2.0, 4.6, 3.0], { n: 180 }); return (t, k, cm, u) => { Q.sangue = 1; abraco(Q, t, 1); Q.S.valvula.rotation.z = -PI * 3; Q.S.ponteiro.rotation.z = -2.2; cx(t, ss(u, .4, 1.6)); rosto(Q.gu, null, t, 'neutro', { look: [0, .6] }); rosto(Q.da, null, t, 'surpreso', { look: [0, .6] });
    move(cm, [.6, .8, 4.8], [.4, .7, 4.4], [-1.9, 1.6, 3.0], [-1.9, 2.4, 3.0], k, { treme: .006, t }); return { exposure: 1 + ss(u, 1, 2) * .08 }; }; })],
  // "jorrou como uma cachoeira branca em cima dos dois": a cena mais épica — câmera lenta, cristais, luz azul-gelo, as faíscas apagando
  [F(52, 'jorrou'), (a, b) => galpao(a, b, (Q) => { const cx = X.cachoeira(Q.c, [-2.0, 4.6, 3.0], { n: 220, vel: .6 }); return (t, k, cm, u) => { Q.sangue = 1; abraco(Q, t, 1); Q.S.valvula.rotation.z = -PI * 3; cx(t, 1); rosto(Q.gu, null, t, 'neutro', { look: [0, .3] }); rosto(Q.da, null, t, 'medo', { look: [0, .5] });
    Q.rg(P(Q.gu, 0, -.4, .2), (u * .5) % 1.2, 1 - k); Q.rd(P(Q.da, 0, -.4, .2), ((u * .5) + .5) % 1.2, 1 - k); orbita(cm, [-2.0, 1.4, 3.0], [5.2, 4.6], [.6, 1.0], 60, 110, k); return { bloom: .22, bloomT: .9, exposure: .9, tint: '#E0F2FF' }; }; })],
  // "o vapor encheu o galpão inteiro": o galpão some numa névoa branca luminosa
  [F(52, 'o vapor'), (a, b) => galpao(a, b, (Q) => { const cx = X.cachoeira(Q.c, [-2.0, 4.6, 3.0], { n: 140 }); const vp = X.vapor(Q.c, [0, 0, 0, 13, 4, 11], { n: 60, tam: 3, op: .55, vel: .5 }); return (t, k, cm, u) => { Q.sangue = 1; abraco(Q, t, 1); cx(t, 1); vp(t, ss(u, 0, 1.6)); rosto(Q.gu, null, t, 'neutro'); rosto(Q.da, null, t, 'medo');
    move(cm, [1.5, 4.4, 5.2], [2.2, 5.0, 5.4], [-1, 1.4, 1.5], [-1, 1.2, 1.5], k); return { exposure: 1 + k * .1, sat: 1.0, bloom: .2, bloomT: .9 }; }; })],
  // "a faca grudou na mão do Dante": close na faca congelando, o gelo subindo pela mão
  [F(52, 'a faca grudou'), (a, b) => galpao(a, b, (Q) => { const fa = X.faca(); const pf = X.naMaoDe(Q.c, Q.da, fa, 'R', [0, -.04, .04], [PI / 2, 0, 0]); const gm = new THREE.Mesh(new THREE.IcosahedronGeometry(.12, 1), new THREE.MeshToonMaterial({ color: '#CFEFFF', transparent: true, opacity: .85, emissive: '#5AB8F0', emissiveIntensity: .3 })); Q.c.add(gm);
    const vp = X.vapor(Q.c, [-2, .5, 3, 2, 2, 2], { n: 20, tam: 1.2, op: .4 }); return (t, k, cm, u) => { Q.sangue = 1; abraco(Q, t, 1); pf(); fa.brilho.material.opacity = .3; vp(t, 1); const p = PM(Q.da, 'R'); gm.position.set(...p); gm.scale.setScalar(.3 + ss(u, 0, 1.2) * 1.3); rosto(Q.gu, null, t, 'neutro');
    move(cm, [p[0] + .45, p[1] + .15, p[2] + .5], [p[0] + .35, p[1] + .1, p[2] + .4], p, p, k); return { tint: '#D8F0FF' }; }; })],
  // "o Dante tentou soltar o Guilherme e não conseguiu": ele força o braço, travado, tremendo
  [F(52, 'o dante tentou'), (a, b) => galpao(a, b, (Q) => { const gd = X.geloAtor(Q.c, Q.da), gg = X.geloAtor(Q.c, Q.gu); const vp = X.vapor(Q.c, [-2, .3, 3, 3, 2, 3], { n: 24, tam: 1.4, op: .35 }); return (t, k, cm, u) => { Q.sangue = 1; const fo = Math.sin(t * 20) * 4 * (1 - k); abraco(Q, t, 1, { d: { shR: [90 + fo, -30], lean: 6 + fo * .5, headY: fo * 2 } }); gd(.3 + k * .3); gg(.3 + k * .3); vp(t, 1);
    rosto(Q.da, null, t, 'bravo', { look: [0, 0] }); rosto(Q.gu, null, t, 'neutro'); const h = meio(Q); move(cm, [h[0] + 1.6, h[1] + .4, h[2] + 1.6], [h[0] + 1.3, h[1] + .35, h[2] + 1.3], h, h, k, { treme: .004, t }); return { tint: '#D8F0FF' }; }; })],
  // "porque o braço dele já não obedecia": o braço para no meio do movimento, coberto de gelo
  [F(52, 'porque o braco'), (a, b) => galpao(a, b, (Q) => { const gd = X.geloAtor(Q.c, Q.da), gg = X.geloAtor(Q.c, Q.gu); return (t, k, cm, u) => { Q.sangue = 1; const tr = ss(u, .6, .3); const fo = Math.sin(t * 18) * 6 * (1 - tr); abraco(Q, t, 1, { d: { shL: [80 + fo, -10 + 30 * (1 - tr)] } }); gd(.5); gg(.6 + k * .2);
    rosto(Q.da, null, t, 'medo', { look: [0, 0] }); rosto(Q.gu, null, t, 'neutro'); const p = P(Q.da, 0, -.4, 0); move(cm, [p[0] - .7, p[1] + .4, p[2] + 1.5], [p[0] - .6, p[1] + .35, p[2] + 1.3], p, p, k); return { tint: '#D8F0FF' }; }; })],
  // "e pela primeira vez em trinta e seis anos, o Dante Vaz sentiu o corpo dele não consertar nada": as faíscas vermelhas tentam sair do ombro e apagam como fósforo molhado
  [F(52, 'e pela'), (a, b) => galpao(a, b, (Q) => { const gd = X.geloAtor(Q.c, Q.da), gg = X.geloAtor(Q.c, Q.gu); return (t, k, cm, u) => { Q.sangue = 1; abraco(Q, t, 1); gd(.85 + k * .15); gg(.8 + k * .15); const om = P(Q.da, .25, -.5, 0); const ten = (u * .7) % 1; Q.rd(om, ten * .5, Math.max(0, .9 - k) * (1 - ten));
    rosto(Q.da, null, t, 'medo', { look: [0, 0], blink: 0 }); const h = P(Q.da, 0, -.1, 0); move(cm, [h[0] - .2, h[1] + .3, h[2] + 2.6], [h[0] - .1, h[1] + .2, h[2] + 2.1], h, h, k); return { tint: '#D0ECFF', sat: lerp(1.2, .8, k), bloom: .15, bloomT: .95 }; }; })],
  // DANTE: "Você, também vai, congelar": o rosto com gelo subindo, a boca mal mexendo
  [T(53, 0) - .05, (a, b) => galpao(a, b, (Q) => { const gd = X.geloAtor(Q.c, Q.da), gg = X.geloAtor(Q.c, Q.gu); return (t, k, cm, u) => { Q.sangue = 1; abraco(Q, t, 1); gd(.5); gg(.92); fala(Q.da, 'da', t, 'bravo', ABRACO_D, .05, { look: [.3, 0], blink: 0 });
    const h = P(Q.da, 0, 0, 0); move(cm, [h[0] - .15, h[1] + .1, h[2] + 1.0], [h[0] - .1, h[1] + .05, h[2] + .85], h, h, k); return { tint: '#D0ECFF', sat: .85, bloom: .15, bloomT: .95 }; }; })],
  // GUILHERME: "Eu sei, mas eu conheço alguém que pode me descongelar": o gelo subindo pelo rosto, olha pra Raquel e dá um último sorriso de canto
  [T(54, 0) - .05, (a, b) => galpao(a, b, (Q) => { const gd = X.geloAtor(Q.c, Q.da), gg = X.geloAtor(Q.c, Q.gu); return (t, k, cm, u) => { Q.sangue = 1; abraco(Q, t, 1, { g: { headY: 30 } }); gd(1); gg(.9); fala(Q.gu, 'gu', t, 'feliz', soma(ABRACO_G, { headY: 30 }), .1, { look: [.6, 0], mouth: { smile: .6 } });
    Q.raRosto = true; rosto(Q.ra, null, t, 'triste', { look: [-.7, .1] }); const h = P(Q.gu, 0, 0, 0); const r = P(Q.ra, 0, 0, 0); const cut = u > 2.6; move(cm, cut ? [r[0] - .4, r[1] + .1, r[2] + 1.3] : [h[0] + .9, h[1] + .05, h[2] - .5], cut ? [r[0] - .3, r[1], r[2] + 1.1] : [h[0] + .8, h[1], h[2] - .42], cut ? r : h, cut ? r : h, cut ? (u - 2.6) / (b - a - 2.6) : u / 2.6); return { tint: '#D0ECFF', sat: .9 }; }; })],
], T(55, 0) - .05);

// ------------------------------------------------------------------ A ESCOLHA DA MAJOR
/** Os dois congelados no abraço perto do tanque 3 (sempre). */
function estatua(Q) { const gd = X.geloAtor(Q.c, Q.da), gg = X.geloAtor(Q.c, Q.gu); return (t, gelo = 1, gGelo = 1) => { abraco(Q, t, 1); gd(gelo); gg(gGelo); rosto(Q.gu, null, t, 'feliz', { blink: 0, mouth: { smile: .4 } }); rosto(Q.da, null, t, 'medo', { blink: 0 }); }; }
export const ESCOLHA_E = seq([
  // NARRADOR: "Quando a major Raquel conseguiu se soltar da cadeira": as cordas congeladas quebram quando ela puxa
  [T(55, 0) - .05, (a, b) => galpao(a, b, (Q) => { const es = estatua(Q); const vp = X.vapor(Q.c, [0, 0, 0, 13, 3, 11], { n: 40, tam: 3, op: .4, vel: .4 }); return (t, k, cm, u) => { es(t); vp(t, 1 - k * .3); const pu = ss(u, .8, .4); Q.raLivre = true; Q.ra.pose(soma(SENTA, { shL: [10 + pu * 60, -20 - pu * 40, 30], shR: [10 + pu * 60, -20 - pu * 40, 30], elL: 20, elR: 20, lean: pu * 10 }, treme(t, (1 - pu) * .6)));
    rosto(Q.ra, null, t, 'bravo', { look: [0, -.2] }); Q.S.cordas.forEach((cd, i) => { cd.position.y = [.55, .95][i] - pu * [.4, .7][i]; cd.rotation.z = pu * (i ? 1 : -1); cd.scale.setScalar(1 + pu * .4); }); const h = P(Q.ra, 0, -.3, 0); move(cm, [h[0] + .9, h[1] + .2, h[2] + 1.5], [h[0] + .7, h[1] + .1, h[2] + 1.2], h, h, k, { treme: Math.abs(u - 1) < .15 ? .02 : .002, t }); return { tint: '#E0F0FF' }; }; })],
  // "o vapor tava baixando, e no chão do galpão quatro tinha uma escultura branca de dois homens": o vapor baixando e revelando os dois congelados, brilhando azul-gelo, a luz laranja refletindo
  [F(55, 'o vapor'), (a, b) => galpao(a, b, (Q) => { const es = estatua(Q); const vp = X.vapor(Q.c, [0, 0, 0, 13, 3, 11], { n: 40, tam: 3, op: .45, vel: .3 }); const lz = new THREE.PointLight('#8AD0FF', 2, 5, 1.4); lz.position.set(-1.5, 2.4, 4.4); Q.c.add(lz); return (t, k, cm, u) => { es(t); vp(t, lerp(1, .15, k)); Q.raLivre = true; Q.ra.place(0, -1, 0, 0); Q.ra.pose(vivoF(t, 2)); rosto(Q.ra, null, t, 'triste');
    const h = meio(Q); move(cm, [h[0] + 3.4, 1.2, h[2] + 3.6], [h[0] + 1.8, 1.4, h[2] + 2.2], [h[0], 1.0, h[2]], [h[0], 1.2, h[2]], k, { ease: true }); return { bloom: .15, bloomT: .95, tint: '#E8F4FF' }; }; })],
  // "o relógio da parede marcava meia-noite e quatro": o relógio digital "00:04"
  [F(55, 'o relogio'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#0A0E16'; x.fillRect(0, 0, w, h); x.fillStyle = '#1A1E26'; x.fillRect(w / 2 - 360, h / 2 - 150, 720, 300); x.strokeStyle = '#3A4250'; x.lineWidth = 10; x.strokeRect(w / 2 - 360, h / 2 - 150, 720, 300);
    x.fillStyle = '#FF4A2A'; x.shadowColor = '#FF3A1A'; x.shadowBlur = 30; x.font = '900 210px Inter'; x.textAlign = 'center'; x.fillText(Math.sin(t * 6) > -.6 ? '00:04' : '00 04', w / 2, h / 2 + 75); x.shadowBlur = 0; }, { zoom: .05, fx: { bloom: .45, bloomT: .6 } })],
  // "ela tinha a ordem no bolso, criopreservação": ela tira o papel dobrado do bolso — close na palavra
  [F(55, 'ela tinha'), (a, b) => galpao(a, b, (Q) => { const es = estatua(Q); const od = X.ordem(.24); const po = X.naMaoDe(Q.c, Q.ra, od, 'R', [0, .06, .05], [-.3, PI, 0]); return (t, k, cm, u) => { es(t); Q.raLivre = true; Q.ra.place(0, .4, 0, PI / 2 + .2); const ti = ss(u, .2, .7); Q.ra.pose(soma(vivoF(t, 2), { shR: [30 + ti * 60, -10], elR: 30 + ti * 50, headX: 18 * ti })); po(); rosto(Q.ra, null, t, 'preocupado', { look: [0, -.6 * ti] });
    const p = PM(Q.ra, 'R'); const h = P(Q.ra, 0, -.2, 0); const al = ti < .9 ? h : p; move(cm, [h[0] + 1.1, h[1] + .1, h[2] + .8], [p[0] + .45, p[1] + .1, p[2] + .25], h, p, ss(u, .4, 1.6)); return {}; }; })],
  // "os dois corpos já estavam congelados, era só colocar no tanque e assinar": ela olha a estátua de gelo
  [F(55, 'os dois'), (a, b) => galpao(a, b, (Q) => { const es = estatua(Q); const od = X.ordem(.24); const po = X.naMaoDe(Q.c, Q.ra, od, 'R', [0, .06, .05], [-.3, PI, 0]); return (t, k, cm, u) => { es(t); Q.raLivre = true; Q.ra.place(lerp(.6, -.4, k), lerp(1.6, 2.0, k), 0, -PI / 2 - .2); Q.ra.pose(soma(andar(t, { f: .9 }), { shR: [40, -10], elR: 60 })); po(); rosto(Q.ra, null, t, 'triste', { look: [0, 0] });
    move(cm, [.4, 1.7, -.9], [-.2, 1.6, -.5], [-1.2, 1.1, 2.6], [-1.3, 1.1, 2.7], k); return { tint: '#E8F4FF' }; }; })],
  // "a major Raquel olhou pra ordem por quinze segundos": rosto dividido, os olhos indo do papel pros dois congelados
  [F(55, 'a major raquel olhou'), (a, b) => galpao(a, b, (Q) => { const es = estatua(Q); const od = X.ordem(.24); const po = X.naMaoDe(Q.c, Q.ra, od, 'R', [0, .06, .05], [-.3, PI, 0]); return (t, k, cm, u) => { es(t); Q.raLivre = true; Q.ra.place(-.4, 2.0, 0, -PI / 2 - .2); const ol = Math.sin(u * 2.4) > 0; Q.ra.pose(soma(vivoF(t, 2), { shR: [60, -10], elR: 80, headX: ol ? 16 : 0, headY: ol ? 0 : 20 })); po();
    rosto(Q.ra, null, t, 'preocupado', { look: ol ? [0, -.6] : [.7, 0] }); const h = P(Q.ra, 0, 0, 0); move(cm, [h[0] - 1.0, h[1] + .1, h[2] - .35], [h[0] - .9, h[1] + .05, h[2] - .3], h, h, k); return {}; }; })],
  // "depois rasgou o papel no meio": câmera lenta, o papel rasgando, os pedaços caindo como folhas
  [F(55, 'depois'), (a, b) => tela2D(a, b, (x, w, h, t, k, u) => { x.fillStyle = '#0E1622'; x.fillRect(0, 0, w, h); const r = ss(u, .5, .7); const cai = Math.max(0, u - 1.2);
    for (const s of [-1, 1]) { x.save(); x.translate(w / 2 + s * (r * 70 + cai * 40), h * .48 + cai * cai * 120); x.rotate(s * (r * .25 + cai * .6)); x.fillStyle = '#F6F2E6'; x.beginPath(); x.moveTo(0, -240); for (let i = 0; i <= 12; i++) x.lineTo((i % 2 ? 10 : -10) * r, -240 + i * 40); x.lineTo(s * 180, 240); x.lineTo(s * 180, -240); x.closePath(); x.fill();
      x.fillStyle = '#1A1A20'; x.font = '900 40px Inter'; x.textAlign = s < 0 ? 'right' : 'left'; x.fillText(s < 0 ? 'CRIOPRE' : 'SERVAÇÃO', s < 0 ? -12 : 12, 150); x.strokeStyle = '#D81A1A'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 168); x.lineTo(s * 170, 168); x.stroke(); x.fillStyle = '#9AA0A8'; for (let i = 0; i < 6; i++) x.fillRect(s < 0 ? -160 : 20, -170 + i * 36, 140, 10); x.restore(); } }, { zoom: .06 })],
  // "pegou um maçarico de laboratório": a chama azul e laranja acendendo
  [F(55, 'pegou'), (a, b) => galpao(a, b, (Q) => { const es = estatua(Q); const mc = X.macarico(); mc.scale.setScalar(1.6); const pm = X.naMaoDe(Q.c, Q.ra, mc, 'R', [0, -.02, .04], [PI / 2 - .3, 0, 0]); return (t, k, cm, u) => { es(t); Q.raLivre = true; Q.ra.place(-.2, 2.2, 0, -PI / 2); Q.ra.pose(soma(vivoF(t, 2), { shR: [80, -10], elR: 50 })); pm(); mc.liga(ss(u, .4, .2), t); rosto(Q.ra, null, t, 'bravo', { look: [0, -.2] });
    const p = PM(Q.ra, 'R'); move(cm, [p[0] - .6, p[1] + .2, p[2] + .5], [p[0] - .5, p[1] + .15, p[2] + .4], p, p, k); return {}; }; })],
  // "e começou a esquentar só o gelo de um dos dois": a chama no gelo do Guilherme, vapor dourado; o Dante continua azul
  [F(55, 'e comecou'), (a, b) => galpao(a, b, (Q) => { const es = estatua(Q); const mc = X.macarico(); mc.scale.setScalar(1.6); const pm = X.naMaoDe(Q.c, Q.ra, mc, 'R', [0, -.02, .04], [PI / 2 - .3, 0, 0]); const vd = X.vapor(Q.c, [-1.9, 1.0, 3.4, .6, 1.4, .4], { n: 16, tam: .5, op: .5, cor: '#FFD890' }); return (t, k, cm, u) => { es(t, 1, 1 - k * .35); Q.raLivre = true; Q.ra.place(-1.1, 3.75, 0, -PI / 2 - .6); Q.ra.pose(soma(vivoF(t, 2), { shR: [80, -10 + Math.sin(t * 2) * 10], elR: 40 })); pm(); mc.liga(1, t); vd(t, 1); rosto(Q.ra, null, t, 'preocupado');
    orbita(cm, [-1.9, 1.1, 3.1], [2.8, 2.5], [.4, .3], 100, 130, k); return {}; }; })],
  // "às duas e dez da manhã, numa maca da enfermaria do Exército, embaixo de seis cobertores térmicos": luz quente, cobertores prateados brilhando
  [F(55, 'as duas'), (a, b) => enf(a, b, (Q) => (t, k, cm, u) => { rosto(Q.gu, null, t, 'neutro', { blink: 1 }); move(cm, [2.6, 2.4, 2.6], [1.8, 2.0, 2.0], [0, .8, 0], [0, .9, -.3], k, { ease: true }); return {}; })],
  // "o Guilherme abriu o olho": close no rosto
  [F(55, 'o guilherme abriu'), (a, b) => enf(a, b, (Q) => (t, k, cm, u) => { rosto(Q.gu, null, t, 'confuso', { blink: u < .5 ? 1 : 0, look: [0, .5] }); const h = P(Q.gu, 0, 0, 0); move(cm, [h[0] + .4, h[1] + .8, h[2] + .5], [h[0] + .3, h[1] + .7, h[2] + .4], h, h, k); return {}; })],
  // "e a primeira coisa que fez foi pedir comida": o braço sai dos cobertores pedindo; a enfermeira põe um pão de queijo na mão
  [F(55, 'e a primeira'), (a, b) => enf(a, b, (Q) => { const en = ator(Q.c, E.ENFERMEIRA, .9, .2, -PI / 2); const pq = X.paoQueijo(); pq.scale.setScalar(1.6); Q.c.add(pq); return (t, k, cm, u) => { const br = ss(u, .1, .4); Q.gu.pose({ shR: [150 * br, -20], elR: 20, headX: -10 }); rosto(Q.gu, null, t, 'feliz', { look: [.4, .4] });
    const en0 = ss(u, .6, .6); en.place(lerp(1.5, .85, en0), .1, 0, -PI / 2); en.pose(soma(vivoF(t, 2), { shR: [60 * en0, -10], elR: 30 })); rosto(en, null, t, 'feliz'); const ph = PM(Q.gu, 'R'), pe = PM(en, 'R'); const ent = ss(u, 1.0, .4); pq.position.lerpVectors(v3(pe), v3(ph), ent);
    move(cm, [-1.5, 1.9, .7], [-1.3, 1.8, .5], [.2, 1.0, -.4], [.3, 1.1, -.5], k); return {}; }; })],
  // "e a segunda foi olhar pro teto": de cima, ele olhando pro teto
  [F(55, 'e a segunda'), (a, b) => enf(a, b, (Q) => (t, k, cm, u) => { rosto(Q.gu, null, t, 'desconfiado', { look: [0, .9] }); const h = P(Q.gu, 0, 0, 0); move(cm, [h[0] + .05, h[1] + 1.8, h[2] + .2], [h[0] + .05, h[1] + 1.5, h[2] + .15], h, h, k); return {}; })],
  // GUILHERME: "Narrador, eu ainda tô no vídeo?": fraco, sorrindo pra caixa no teto
  [T(56, 0) - .05, (a, b) => enf(a, b, (Q) => (t, k, cm, u) => { fala(Q.gu, 'gu', t, 'feliz', { shR: [20, -10], elR: 20 }, .15, { look: [0, .9] }); Q.gu.place && 0; const h = P(Q.gu, 0, 0, 0); move(cm, [h[0] + .6, h[1] + 1.0, h[2] + .6], [h[0] + .45, h[1] + .9, h[2] + .45], h, h, k); return {}; })],
  // NARRADOR: "Por pouco": ele ri aliviado, comendo o pão de queijo
  [T(57, 0) - .05, (a, b) => enf(a, b, (Q) => { const pq = X.paoQueijo(); pq.scale.setScalar(1.6); const pp = X.naMaoDe(Q.c, Q.gu, pq, 'R', [0, -.04, .04]); return (t, k, cm, u) => { const mo = Math.max(0, Math.sin(t * 3)); Q.gu.pose({ shR: [120 + mo * 20, -30], elR: 100 + mo * 20 }); pp(); rosto(Q.gu, null, t, 'feliz', { mouth: { open: mo * .4, smile: .7 }, look: [0, .6] });
    orbita(cm, P(Q.gu, 0, -.1, 0), [1.7, 1.5], [.9, .8], 40, 70, k); return {}; }; })],
], F(57, 'o dante'));

/** Enfermaria: Guilherme deitado de barriga pra cima na maca com os cobertores até o peito. */
function enf(a, b, fn) {
  return cena(a, b, { fov: 40, bg: '#2A2018' }, (c) => { const S = L.enfermaria(c); const gu = ator(c, E.GUI_LAB, 0, 0, 0); gu.noChao = true; deitado(gu, 0, .62, .9, 0); gu.pose({}); S.cob.forEach((cb, i) => { cb.position.y = .98 + i * .03; cb.position.z = .62; cb.scale.z = .7; });
    const Q = { S, gu, c }; const U = fn(Q); return (t, k, cm, u) => { S.upd(t); const r = U(t, k, cm, u) || {}; return { tint: '#FFF8F0', sat: 1.1, bloom: .2, bloomT: .9, exposure: .9, ...r }; };
  });
}

// ------------------------------------------------------------------ EPÍLOGO
/** Estacionamento (pôr do sol ou manhã), helicóptero opcional. fn(Q) → U. */
function estac(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 42, bg: '#2A1A3A' }, (c) => { const S = L.estacionamento(c, { manha: o.manha }); const Q = { S, c }; if (o.heli) { Q.h = L.helicoptero('#33507A'); c.add(Q.h.g); }
    const U = fn(Q); return (t, k, cm, u) => { Q.h && Q.h.upd(t); const r = U(t, k, cm, u) || {}; return { ...(o.manha ? { tint: '#F4FAFF', sat: 1.35, bloom: .3, bloomT: .85 } : { tint: '#FFF4EE', sat: 1.2, bloom: .3, bloomT: .86 }), ...r }; };
  });
}
const POUSO = F(58, 'pousou');
const altHeli = (t) => lerp(14, 0, ss(t, POUSO - 1.8, 2.4));
export const FIM_E = seq([
  // "o Dante Vaz nunca foi descongelado, ele tá num tanque de aço no subsolo": elevador descendo no poço escuro até a sala com o tanque sozinho
  [F(57, 'o dante'), (a, b) => cena(a, b, { fov: 42, bg: '#020408' }, (c) => { const S = L.subsolo(c); return (t, k, cm, u) => { S.upd(t); const y = lerp(3.6, 1.7, ss(u, 0, 2.4)); move(cm, [0, y, 2.0], [0, y, 2.0], [0, y - 1.0, 0], [0, y - .38, .9], ss(u, 0, 2.4)); return { tint: '#C8E0FF', sat: 1.2, vig: .8 }; }; })],
  // "a cento e noventa e seis graus negativos": a janelinha do tanque congelada, vapor
  [F(57, 'a cento'), (a, b) => cena(a, b, { fov: 36, bg: '#020408' }, (c) => { const S = L.subsolo(c); return (t, k, cm, u) => { S.upd(t); move(cm, [.5, 1.7, 2.2], [.25, 1.68, 2.1], [0, 1.47, .9], [0, 1.47, .9], k); return { tint: '#C8E0FF', sat: 1.2, vig: .8 }; }; })],
  // "com uma etiqueta escrita à mão na porta do tanque, Fênix, não abrir": close na mesma etiqueta amarelada do começo
  [F(57, 'com uma'), (a, b) => cena(a, b, { fov: 30, bg: '#020408' }, (c) => { const S = L.subsolo(c); return (t, k, cm, u) => { S.upd(t); move(cm, [-.25, 1.4, 1.9], [-.05, 1.32, 1.45], [0, 1.3, .93], [0, 1.3, .93], k, { ease: true }); return { tint: '#E0ECFF', sat: 1.2, vig: .8 }; }; })],
  // "o governo arquivou o caso como um acidente com carga de laboratório": processo com carimbo ARQUIVADO
  [F(57, 'o governo'), (a, b) => tela2D(a, b, (x, w, h, t, k, u) => { x.fillStyle = '#2A2420'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(-.04); x.fillStyle = '#E8D8B0'; x.fillRect(-300, -300, 600, 600); x.fillStyle = '#C8B488'; x.fillRect(-300, -300, 600, 70);
    x.fillStyle = '#3A3028'; x.font = '900 34px Inter'; x.textAlign = 'left'; x.fillText('PROCESSO Nº 1990/0047-F', -270, -252); x.font = '700 26px Inter'; x.fillText('ACIDENTE COM CARGA', -270, -170); x.fillText('DE LABORATÓRIO', -270, -134); x.fillStyle = '#9A8A70'; for (let i = 0; i < 7; i++) x.fillRect(-270, -80 + i * 34, 520 - (i % 3) * 80, 10);
    const s = ss(u, .9, .18); if (s > 0) { x.save(); x.translate(20, 170); x.rotate(-.18); x.scale(2.2 - s * 1.2, 2.2 - s * 1.2); x.globalAlpha = s; x.strokeStyle = '#C81A1A'; x.lineWidth = 9; x.strokeRect(-210, -52, 420, 104); x.fillStyle = '#C81A1A'; x.font = '900 72px Inter'; x.textAlign = 'center'; x.fillText('ARQUIVADO', 0, 26); x.restore(); } x.restore(); }, { zoom: .05 })],
  // "e o Guilherme voltou a fazer entrega de moto": manhã ensolarada, ele de jaqueta laranja nova e bag na moto
  [F(57, 'e o guilherme'), (a, b) => estac(a, b, (Q) => { const m = L.motoEntrega(); Q.c.add(m.g); m.g.rotation.y = PI / 2; const gu = ator(Q.c, E.GUI_MOTO, 0, 0, 0); gu.noChao = true; m.g.add(gu.root); gu.root.position.set(0, .22, .12); if (gu.sombra) gu.sombra.visible = false;
    return (t, k, cm, u) => { const x = -10 + u * 8; m.g.position.set(x, 0, 3); m.roda(x); gu.pose(soma(PIL, { headY: Math.sin(t * 1.7) * 10 })); rosto(gu, null, t, 'feliz', { mouth: { smile: .7 } }); move(cm, [x + 3.2, 1.3, 7.2], [x + 2.4, 1.2, 6.6], [x, .9, 3], [x, .9, 3], k); return {}; }; }, { manha: true })],
  // "só que agora, quando cai da moto": ele cai, a moto desliza; "ele levanta antes da moto parar de rodar": levanta com faíscas âmbar e faz joinha
  [F(57, 'so que'), (a, b) => estac(a, b, (Q) => { const m = L.motoEntrega(); Q.c.add(m.g); m.g.rotation.y = PI / 2; const gu = ator(Q.c, E.GUI_ENT, 0, 3, PI / 2); const rg = X.regen(Q.c, { seed: 5, raio: .2, n: 22 }); const cap = new THREE.Group();
    const TQ = F(57, 'cai da') - a, TL = F(57, 'ele levanta') - a; return (t, k, cm, u) => { const q = ss(u, TQ, .3); const x = lerp(-5, 0, clamp(u / TQ)) + ss(u, TQ, 1.5) * 2.2; m.g.position.set(x, 0, 3); m.g.rotation.z = -q * PI / 2 * .95; m.g.position.y = q * .25; m.roda(u * 12);
      const lev = ss(u, TL, .35); if (u < TQ) { gu.noChao = false; gu.place(x, 3, .22 + .45, PI / 2); gu.pose(PIL); } else if (lev < 1) { tomba(gu, 1 - lev, 1, x + 1.0 - lev * .2, 3.3, PI / 2); gu.pose({ shL: [120, 40], shR: [120, -40] }); } else { dePe(gu); gu.place(x + .8, 3.4, 0, .3); gu.pose(soma(vivoF(t, 2), { shR: [90, -40], elR: 120 })); }
      rosto(gu, null, t, lev > .5 ? 'feliz' : 'surpreso', { mouth: { smile: lev } }); rg(P(gu, 0, -.4, 0), u - TL, 1); const gp = gu.root.position; move(cm, [x + 2.6, 1.2, 7.0], [gp.x + 1.4, 1.1, gp.z + 3.4], [x, .7, 3], [gp.x - .2, .8, gp.z], k, { treme: Math.abs(u - TQ - .2) < .2 ? .02 : .003, t }); return {}; }; }, { manha: true })],
  // "e três semanas depois": card
  [F(58, 'e tres'), (a, b) => tela2D(a, b, (x, w, h, t, k, u) => { x.fillStyle = '#0A0612'; x.fillRect(0, 0, w, h); const e = ss(u, 0, .35); x.globalAlpha = e; x.fillStyle = '#FFB020'; x.font = '900 96px Inter'; x.textAlign = 'center'; x.fillText('3 SEMANAS', w / 2, h / 2 - 10); x.fillStyle = '#FFFFFF'; x.font = '800 60px Inter'; x.fillText('DEPOIS', w / 2, h / 2 + 70); x.globalAlpha = 1; }, { zoom: .06 })],
  // "numa sexta-feira, às seis da tarde, um helicóptero do governo pousou no estacionamento": pôr do sol, helicóptero descendo, folhas voando, carros balançando
  [F(58, 'numa'), (a, b) => estac(a, b, (Q) => (t, k, cm, u) => { const al = altHeli(t); Q.h.g.position.set(0, al, 0); Q.h.g.rotation.y = .4 + al * .02; const vento = clamp(1 - al / 8); Q.S.sopra(t, vento); Q.S.carros.forEach((car, i) => { car.rotation.z = Math.sin(t * 9 + i) * .012 * vento; });
    move(cm, [9, 1.4, 14], [7, 1.6, 12], [0, al + 1.5, 0], [0, al * .6 + 1.4, 0], k, { treme: vento * .01, t }); return {}; }, { heli: true })],
  // "e a major Raquel desceu com um envelope": de óculos escuros, descendo
  [F(58, 'e a major'), (a, b) => estac(a, b, (Q) => { const ra = ator(Q.c, E.RAQUEL_OC, 1.4, 1.2, .4); const ev = L.placa(.3, .2, (x, w, h) => { x.fillStyle = '#E8DCC0'; x.fillRect(0, 0, w, h); x.fillStyle = '#C8A030'; x.beginPath(); x.arc(w / 2, h / 2, h * .22, 0, 7); x.fill(); }); const pe = X.naMaoDe(Q.c, ra, ev, 'R', [0, -.04, .05], [0, 0, 0]);
    return (t, k, cm, u) => { Q.h.g.position.set(0, 0, 0); Q.h.g.rotation.y = .4; Q.S.sopra(t, .6); const e = clamp(u / (b - a)); ra.place(lerp(1.2, 2.2, e), lerp(1.4, 4.4, e), 0, .3); ra.pose(soma(andar(t, { f: 1.4 }), { shR: [40, -10], elR: 70 })); pe(); rosto(ra, null, t, 'neutro');
      const p = ra.root.position; move(cm, [p.x + 1.8, 1.3, p.z + 3.4], [p.x + 1.4, 1.25, p.z + 2.8], [p.x, 1.1, p.z], [p.x, 1.15, p.z], k); return {}; }; }, { heli: true })],
  // "e uma frase só, a gente precisa de alguém que não morre": close no envelope com selo dourado e carimbo CONFIDENCIAL
  [F(58, 'e uma'), (a, b) => tela2D(a, b, (x, w, h, t, k, u) => { x.fillStyle = '#2A1A2A'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(.03); x.fillStyle = '#E8DCC0'; x.fillRect(-380, -220, 760, 440); x.strokeStyle = '#C8B890'; x.lineWidth = 4; x.beginPath(); x.moveTo(-380, -220); x.lineTo(0, 30); x.lineTo(380, -220); x.stroke();
    x.fillStyle = '#C8A030'; x.beginPath(); x.arc(0, 30, 54, 0, 7); x.fill(); x.fillStyle = '#E8C860'; x.beginPath(); x.arc(0, 30, 38, 0, 7); x.fill(); x.fillStyle = '#8A6A1A'; x.font = '900 34px Inter'; x.textAlign = 'center'; x.fillText('★', 0, 42);
    const s = ss(u, .4, .18); if (s > 0) { x.save(); x.translate(150, 140); x.rotate(-.15); x.scale(2 - s, 2 - s); x.globalAlpha = s; x.strokeStyle = '#D21A1A'; x.lineWidth = 8; x.strokeRect(-200, -42, 400, 84); x.fillStyle = '#D21A1A'; x.font = '900 54px Inter'; x.fillText('CONFIDENCIAL', 0, 20); x.restore(); } x.restore(); }, { zoom: .05 })],
  // GUILHERME: "Falei que ia ter helicóptero": olhando pra câmera com sorriso enorme, polegar pro helicóptero atrás
  [T(59, 0) - .05, (a, b) => estac(a, b, (Q) => { const gu = ator(Q.c, E.GUI_ENT, 2, 6, 0); return (t, k, cm, u) => { Q.h.g.position.set(-1.6, 0, -2.6); Q.h.g.rotation.y = .4; Q.S.sopra(t, .4); gu.place(2, 6, 0, 0); fala(gu, 'gu', t, 'feliz', { shR: [80, -70], elR: 100, shL: [20, 20], elL: 30, headZ: 8 }, .6, { look: [0, 0], mouth: { smile: .9 } });
    const h = P(gu, 0, -.15, 0); move(cm, [h[0] + .3, h[1], h[2] + 2.2], [h[0] + .2, h[1], h[2] + 1.9], [h[0] - .4, h[1] + .1, h[2] - 1], [h[0] - .3, h[1], h[2]], k); return {}; }; }, { heli: true })],
  // NARRADOR: "Eu não escrevi isso": ele dá de ombros, rindo
  [T(60, 0) - .05, (a, b) => estac(a, b, (Q) => { const gu = ator(Q.c, E.GUI_ENT, 2, 6, 0); return (t, k, cm, u) => { Q.h.g.position.set(-1.6, 0, -2.6); Q.h.g.rotation.y = .4; gu.place(2, 6, 0, 0); gu.pose(soma(vivoF(t, 2), rir(t), { shL: [30, 50], shR: [30, 50], elL: 90, elR: 90 })); rosto(gu, null, t, 'feliz', { look: [.3, .7], mouth: { open: .4, smile: .9 } });
    const h = P(gu, 0, -.2, 0); move(cm, [h[0] - .4, h[1] + .1, h[2] + 2.4], [h[0] - .3, h[1] + .05, h[2] + 2.1], h, h, k, { treme: .003, t }); return {}; }; }, { heli: true })],
  // GUILHERME: "E aí, quem chegou até aqui, comenta qual poder de herói você queria ganhar": encostado no helicóptero
  [T(61, 0) - .05, (a, b) => estac(a, b, (Q) => { const gu = ator(Q.c, E.GUI_ENT, 1.6, 1.6, .2); return (t, k, cm, u) => { Q.h.g.position.set(-1.6, 0, -2.6); Q.h.g.rotation.y = .4; gu.place(2.0, 4.0, 0, .3); fala(gu, 'gu', t, 'feliz', { lean: -6, shL: [20, 50], elL: 100, shR: [70, -20], elR: 40 }, .8, { look: [0, 0] });
    const h = P(gu, 0, -.3, 0); orbita(cm, h, [3.0, 2.6], [.1, .05], 10, 35, k); return {}; }; }, { heli: true })],
  // "e qual e se você quer ver no próximo vídeo": a pilha de cartas "E SE…?" embaralhando
  [F(61, 'e qual'), (a, b) => tela2D(a, b, (x, w, h, t, k, u) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2A0A4A'); g.addColorStop(1, '#C84A7A'); x.fillStyle = g; x.fillRect(0, 0, w, h); const cores = ['#FFB020', '#2AC8FF', '#FF3A6A', '#6AE07A', '#B87AFF'];
    for (let i = 0; i < 5; i++) { const f = (u * 1.6 + i / 5) % 1; const ang = Math.sin(f * PI * 2) * .5; const dx = Math.sin(f * PI * 2) * 260; x.save(); x.translate(w / 2 + dx, h / 2 + 20); x.rotate(ang * .4 + (i - 2) * .05); x.fillStyle = '#FFFFFF'; x.fillRect(-130, -180, 260, 360); x.fillStyle = cores[i]; x.fillRect(-116, -166, 232, 332);
      x.fillStyle = '#FFFFFF'; x.font = '900 64px Inter'; x.textAlign = 'center'; x.fillText('E SE', 0, -10); x.fillText('…?', 0, 60); x.restore(); } }, { zoom: .05 })],
  // "o mais pedido nos comentários vira vídeo": ele de volta, animado, contando nos dedos
  [F(61, 'o mais'), (a, b) => estac(a, b, (Q) => { const gu = ator(Q.c, E.GUI_ENT, 1.6, 1.6, .2); return (t, k, cm, u) => { Q.h.g.position.set(-1.6, 0, -2.6); Q.h.g.rotation.y = .4; gu.place(2.0, 4.6, 0, .1); fala(gu, 'gu', t, 'feliz', soma(pular(t, 1.2), { shR: [110, -10], elR: 60 }), .7, { look: [0, 0] });
    const h = P(gu, 0, .22, 0); move(cm, [h[0] + .6, h[1] + .1, h[2] + 2.9], [h[0] + .4, h[1], h[2] + 2.5], h, h, k); return {}; }; }, { heli: true })],
  // "e quem ainda não se inscreveu, eu tô de olho": dois dedos nos próprios olhos e depois pra câmera
  [F(61, 'e quem'), (a, b) => estac(a, b, (Q) => { const gu = ator(Q.c, E.GUI_ENT, 1.6, 1.6, .2); return (t, k, cm, u) => { Q.h.g.position.set(-1.6, 0, -2.6); Q.h.g.rotation.y = .4; gu.place(2.0, 4.8, 0, 0); const ol = ss(t, F(61, 'eu to') - .3, .3); const ap = ss(t, F(61, 'de olho') - .1, .3);
    fala(gu, 'gu', t, 'desconfiado', { shR: [lerp(lerp(60, 160, ol), 95, ap), lerp(-10, -50, ol)], elR: lerp(lerp(40, 150, ol), 10, ap), shL: [20, 20], elL: 30 }, .3, { look: [0, 0] });
    const h = P(gu, 0, .28, 0); move(cm, [h[0] + .3, h[1], h[2] + 2.7], [h[0] + .1, h[1], h[2] + 2.2], h, h, k); return {}; }; }, { heli: true })],
  // NARRADOR: "Encerra o vídeo, Guilherme": a caixa tenta puxar a cortina (na tela); ele olha pra cima, protestando
  [T(62, 0) - .05, (a, b) => estac(a, b, (Q) => { const gu = ator(Q.c, E.GUI_ENT, 1.6, 1.6, .2); return (t, k, cm, u) => { Q.h.g.position.set(-1.6, 0, -2.6); Q.h.g.rotation.y = .4; gu.place(2.0, 4.8, 0, 0); gu.pose(soma(vivoF(t, 2), { shL: [150, 30], elL: 30, shR: [60, -10], elR: 40, headX: -18 })); rosto(gu, null, t, 'bravo', { look: [-.4, .8] });
    const h = P(gu, 0, -.2, 0); move(cm, [h[0], h[1] - .1, h[2] + 2.2], [h[0], h[1] - .15, h[2] + 2.0], h, h, k); return {}; }; }, { heli: true })],
  // GUILHERME: "Encerra você, você que é o narrador": ele segura a cortina do outro lado e puxa (cômico)
  [T(63, 0) - .05, (a, b) => estac(a, b, (Q) => { const gu = ator(Q.c, E.GUI_ENT, 1.6, 1.6, .2); return (t, k, cm, u) => { Q.h.g.position.set(-1.6, 0, -2.6); Q.h.g.rotation.y = .4; gu.place(2.0, 4.8, 0, -.5); const pu = Math.sin(t * 7) * .5 + .5;
    fala(gu, 'gu', t, 'bravo', { shL: [100, 10], shR: [100, -10], elL: 20 + pu * 30, elR: 20 + pu * 30, lean: -18 - pu * 6, knL: 20, knR: 10, hipL: [20, 4] }, .4, { look: [.5, 0] }); const h = P(gu, 0, -.25, 0); move(cm, [h[0] + .2, h[1] + .05, h[2] + 2.4], [h[0] + .1, h[1], h[2] + 2.1], h, h, k, { treme: .004, t }); return {}; }; }, { heli: true })],
], 723.2);

export const BLOCO_E = [...LUTA_E, ...PRECO_E, ...NITRO_E, ...ESCOLHA_E, ...FIM_E];
