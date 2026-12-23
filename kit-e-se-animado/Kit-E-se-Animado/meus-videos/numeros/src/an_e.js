// BLOCO E — a resolução (digitais, delação, Fontes preso), o Guilherme atrás do carro às 5:58, a Karen chamando o nome dele,
// três semanas depois, o interrogatório ("eu não lembro o nome da minha mãe") e o final na clínica + chamadas (linhas 18 a 23).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, clamp, lerp, smooth, sprite, P, PM,
  seq, F, T, tela2D, orbita, move, lento, CLIN, AMANH, FRIO, IMAG, NOITE, ctex } from './an_comum.js';
import { fixaSentado } from './an_b.js';
import { mochila } from './objs.js';
import * as L from './an_lugares.js';
import * as B from './an_bichos.js';
import * as E from './an_elenco.js';
import * as X from './an_fx.js';

const PI = Math.PI;
const ss = (t, a, d = .4) => smooth((t - a) / d);
const P_ = (k) => P(k, 0, .12, 0);

// ------------------------------------------------------------------ poses
/** Sentado no chão, pernas pra frente, joelhos meio dobrados. */
const CHAO = { hipL: [80, 12], hipR: [80, 12], knL: 30, knR: 48, shL: [18, 14], elL: 30, shR: [18, 14], elR: 30, lean: 8 };
const senta = (k, x, z, ry) => { k.place(x, z, .07 - .52 * (k.root.scale.x || 1), ry); if (k.sombra) k.sombra.visible = false; k.noChao = true; };
/** Ajoelhado no chão (joelho encostado na terra). */
const AJOELHA = { hipL: [0, 4], hipR: [0, 4], knL: 95, knR: 95 };
const ajoelhaChao = (k, x, z, ry) => { k.place(x, z, -.23 * (k.root.scale.x || 1), ry); if (k.sombra) k.sombra.visible = false; k.noChao = true; };
/** Karen segurando o rosto dele com as duas mãos. */
const SEGURA = { shL: [70, -16], elL: 14, shR: [70, -16], elR: 14, lean: 4 };

// ------------------------------------------------------------------ cenários
/** Estrada de terra ao AMANHECER, com o carro da Karen parado (traseira pra +z, em z ≈ 2.25). */
function estradaAm(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 36, bg: '#E8A070', perto: o.perto }, (c) => { const Et = L.estradaTerra(c, { seed: 17 }); Et.lua.visible = false;
    const sol = new THREE.DirectionalLight('#FFB070', 1.6); sol.position.set(30, 6, 40); c.add(sol); c.add(new THREE.HemisphereLight('#FFC8A0', '#3A2A20', .55)); c.fog = new THREE.Fog('#E8A880', 18, 120);
    const halo = sprite('#FFB870', 120, .55); halo.position.set(60, 6, 200); c.add(halo); const halo2 = sprite('#FFE0B0', 40, .6); halo2.position.set(60, 5, 200); c.add(halo2);
    const car = L.sedan({ cor: '#3A4250', placa: 'KRN 2B19' }); car.g.rotation.y = PI; c.add(car.g);
    const U = fn({ c, Et, car }); return (t, k, cm, u) => ({ ...AMANH, exposure: 1.05, bloom: .45, bloomT: .78, ...(U(t, k, cm, u) || {}) }); });
}
/** O Guilherme de cueca sentado na terra atrás do carro, a mochila do lado. */
function guiChao(c, x = .25, z = 3.0, ry = .15) { const g = ator(c, E.GUI_CUECA, x, z, ry); senta(g, x, z, ry); const m = mochila('#1C1C20'); m.position.set(x + .62, .2, z - .1); m.rotation.set(0, -.6, .2); c.add(m); return g; }
function sala2(a, b, fn, o = {}) { return cena(a, b, { fov: o.fov || 36, bg: '#2A2E34', perto: o.perto }, (c) => { const S = L.interrogatorio(c); const U = fn({ c, S }); return (t, k, cm, u) => ({ ...FRIO, ...(U(t, k, cm, u) || {}) }); }); }
function clinica(a, b, fn, o = {}) { return cena(a, b, { fov: o.fov || 36, perto: o.perto }, (c) => { const S = L.salaExame(c); const sol = new THREE.DirectionalLight('#FFF2D8', .35); sol.position.set(2, 4, 3); c.add(sol); const U = fn({ c, S }); return (t, k, cm, u) => ({ ...CLIN, bloom: .3, bloomT: .82, ...(U(t, k, cm, u) || {}) }); }); }

// ------------------------------------------------------------------ desenhos 2D
function digital(x, cx, cy, r, cor, rot = 0, lw = 5) { x.save(); x.translate(cx, cy); x.rotate(rot); x.strokeStyle = cor; x.lineWidth = lw; x.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const rr = r * (.12 + i * .055); x.beginPath(); x.ellipse(0, 0, rr * .78, rr, 0, PI * (.1 + (i % 3) * .05), PI * (2.05 - (i % 2) * .12)); x.stroke(); } x.restore(); }
function relogio2D(x, w, h, t, txt, cor, sub) { x.fillStyle = '#0A0C14'; x.fillRect(0, 0, w, h); x.fillStyle = '#3A3E48'; x.fillRect(0, h * .3, w, h * .4); x.fillStyle = '#C89670'; x.fillRect(w * .32, h * .3, w * .36, h * .4);
  x.fillStyle = '#18181C'; x.fillRect(w * .4, h * .12, w * .2, h * .76); const pis = Math.floor(t * 4) % 2; x.fillStyle = pis ? '#4A0A0E' : '#1A0608'; x.beginPath(); x.roundRect(w * .37, h * .28, w * .26, h * .44, 30); x.fill(); x.strokeStyle = '#5A5E66'; x.lineWidth = 8; x.stroke();
  x.fillStyle = cor; x.font = '800 120px Inter'; x.textAlign = 'center'; x.shadowColor = cor; x.shadowBlur = pis ? 36 : 12; x.fillText(txt, w / 2, h * .56); x.font = '700 34px Inter'; x.fillText(sub, w / 2, h * .66); x.shadowBlur = 0; }
function papel(x, w, h, cor = '#F4F0E6') { x.fillStyle = '#2A2E36'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(-.02); x.fillStyle = '#00000055'; x.fillRect(-w * .3 + 14, -h * .44 + 18, w * .6, h * .9); x.fillStyle = cor; x.fillRect(-w * .3, -h * .44, w * .6, h * .9); x.restore(); }
function linhasTexto(x, x0, y0, w, n, gap = 34, cor = '#8A8478') { x.fillStyle = cor; for (let i = 0; i < n; i++) { const ww = w * (.55 + ((i * 37) % 40) / 100); x.fillRect(x0, y0 + i * gap, ww, 10); } }
const CARTAS = [['POMBO', '#7A8AA0'], ['RATO', '#E8E4EC'], ['GATO', '#F4F0E8'], ['CÃO', '#C68A48'], ['GAMBÁ', '#9A9AA4'], ['ONÇA', '#D9A03E'], ['URUBU', '#2A2A30'], ['JIBOIA', '#6A8A3A']];

// ------------------------------------------------------------------ botões 3D do final (like / inscrever)
function botao(c, cor, txt, w = 1.2) { const g = new THREE.Group(); c.add(g); const base = new THREE.Mesh(new THREE.CylinderGeometry(w * .55, w * .6, .12, 40), new THREE.MeshToonMaterial({ color: '#2A2A30' })); base.position.y = .06; g.add(base);
  const tex = ctex(512, 256, (x, W, H) => { x.fillStyle = cor; x.fillRect(0, 0, W, H); x.fillStyle = '#FFFFFF'; x.font = '900 92px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, H / 2 + 6); });
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, .14, w * .5), [0, 1, 2, 3, 4, 5].map((i) => i === 2 ? new THREE.MeshToonMaterial({ map: tex }) : new THREE.MeshToonMaterial({ color: cor }))); top.position.y = .19; g.add(top);
  return { g, aperta: (f) => { top.position.y = .19 - f * .07; } }; }
function palco(c, cor = '#FFFFFF') { c.add(new THREE.HemisphereLight('#FFFFFF', '#E0E4F0', 1.9)); const l = new THREE.DirectionalLight('#FFF', 1.4); l.position.set(2, 5, 3); c.add(l);
  const m = new THREE.Mesh(new THREE.CircleGeometry(8, 48), new THREE.MeshToonMaterial({ color: cor })); m.rotation.x = -PI / 2; c.add(m); }

// =====================================================================================================================
// CENA 16 — A RESOLUÇÃO
// =====================================================================================================================
export const RESOLUCAO = seq([
  // "as digitais bateram antes do sol nascer": duas digitais deslizam uma sobre a outra → MATCH 100%
  [T(18, 0) - .05, (a, b) => tela2D(a, b, (x, w, h, t) => { x.fillStyle = '#081018'; x.fillRect(0, 0, w, h); x.strokeStyle = '#12324A'; x.lineWidth = 2; for (let i = 0; i < w; i += 60) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j < h; j += 60) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
    const e = smooth((t - a) / 1.6); const dx = (1 - e) * w * .2; digital(x, w / 2 - dx, h * .4, 200, '#3AC8FF', .05); digital(x, w / 2 + dx, h * .4, 200, e > .98 ? '#5CFF8A' : '#FF8A3A', .05, 4);
    const sc = (t * .6 % 1); x.fillStyle = 'rgba(90,220,255,.18)'; x.fillRect(0, h * (.12 + sc * .7), w, 10);
    x.textAlign = 'center'; x.font = '700 30px "IBM Plex Mono", monospace'; x.fillStyle = '#7AB8D8'; x.fillText('AMOSTRA 1', w * .14, h * .38); x.fillText('CHÁCARA', w * .14, h * .44); x.fillText('AMOSTRA 2', w * .86, h * .38); x.fillText('O. BRANDÃO', w * .86, h * .44);
    const m = clamp((t - a - 1.5) * 4); if (m > 0) { x.save(); x.translate(w / 2, h * .7); x.scale(1 + (1 - m) * .6, 1 + (1 - m) * .6); x.globalAlpha = m; x.fillStyle = '#0A2A16'; x.fillRect(-330, -70, 660, 120); x.strokeStyle = '#5CFF8A'; x.lineWidth = 6; x.strokeRect(-330, -70, 660, 120); x.fillStyle = '#5CFF8A'; x.font = '900 84px Inter'; x.fillText('MATCH 100%', 0, 22); x.restore(); x.globalAlpha = 1; } }, { zoom: .1 })],
  // "de frente pra trinta anos de prisão": o Otávio (preso) na sala cinza, a luz fria em cima — câmera descendo
  [F(18, 'de frente pra'), (a, b) => sala2(a, b, (Q) => { const ot = ator(Q.c, E.OTAVIO_PRESO, 0, -.8, 0); fixaSentado(ot, 0, -.8, 0, .48);
    return (t, k, cm, u) => { ot.pose(soma({ hipL: [88, 4], hipR: [88, 4], knL: 88, knR: 88, shL: [40, 10], elL: 70, shR: [40, 10], elR: 70, lean: 10, headX: 12 }, vivoS(t, 2, .5))); rosto(ot, null, t, 'neutro', { look: [0, -.5], olhos: .5 });
      move(cm, [.2, 2.2, 1.1], [.1, 1.6, 1.2], [0, .9, -.7], [0, 1.0, -.75], k); return { vig: .9 }; }; }, { perto: true })],
  // "fechou um acordo de delação": o advogado do lado, ele assina (a caneta riscando o papel)
  [F(18, 'fechou um acordo'), (a, b) => sala2(a, b, (Q) => { const ot = ator(Q.c, E.OTAVIO_PRESO, -.25, -.8, 0); fixaSentado(ot, -.25, -.8, 0, .48); const ad = ator(Q.c, E.ADVOGADO, .55, -.9, -.4);
    const pap = new THREE.Mesh(new THREE.PlaneGeometry(.21, .29), new THREE.MeshToonMaterial({ color: '#F4F0E6' })); pap.rotation.x = -PI / 2; pap.position.set(-.15, .776, -.35); Q.c.add(pap); const can = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .13, 6), new THREE.MeshToonMaterial({ color: '#1A1A2A' })); Q.c.add(can);
    return (t, k, cm, u) => { ot.pose(soma({ hipL: [88, 4], hipR: [88, 4], knL: 88, knR: 88, shR: [62, 8], elR: 62, shL: [45, 14], elL: 80, lean: 22, headX: 18 }, vivoS(t, 2, .4))); rosto(ot, null, t, 'neutro', { look: [.2, -.8] });
      ad.pose(soma({ shL: [50, 10], elL: 70, shR: [20, 10], elR: 40 }, vivo(t, 5, .8))); rosto(ad, null, t, 'neutro', { look: [-.6, -.4] });
      const m = PM(ot, 'R'); can.position.set(m[0] + Math.sin(t * 9) * .012, m[1] - .02, m[2] + .02); can.rotation.set(.6, 0, .3);
      move(cm, [1.5, 1.6, 1.3], [1.3, 1.5, 1.1], [.05, .9, -.6], [0, .88, -.6], k, { viva: .3 }); return {}; }; }, { perto: true })],
  // "datas, valores, contas no exterior": papéis voando com números e bandeiras (países genéricos)
  [F(18, 'datas valores'), (a, b) => tela2D(a, b, (x, w, h, t) => { x.fillStyle = '#10141C'; x.fillRect(0, 0, w, h); const tt = t - a;
    for (let i = 0; i < 14; i++) { const ph = (tt * (.35 + (i % 4) * .08) + i * .137) % 1; const px = w * (((i * 0.389) % 1) * 1.1 - .05) + Math.sin(tt * 2 + i) * 40; const py = h * (1.15 - ph * 1.35);
      x.save(); x.translate(px, py); x.rotate(Math.sin(tt * 1.5 + i) * .5); x.fillStyle = '#F4F0E6'; x.fillRect(-150, -95, 300, 190); x.fillStyle = ['#2A6AC8', '#C83A2A', '#2A9A4A', '#E8B820'][i % 4]; x.fillRect(-135, -80, 70, 46); x.fillStyle = '#F4F0E6'; x.fillRect(-135, -62, 70, 10);
      x.fillStyle = '#1A1A22'; x.font = '800 30px "IBM Plex Mono", monospace'; x.textAlign = 'left'; x.fillText(['US$ 480.000', '12/03/2023', 'CONTA 7731-0', 'US$ 1,2 MI', '04/11/2022', 'OFFSHORE'][i % 6], -55, -45); linhasTexto(x, -135, -5, 220, 4, 22, '#9A9488'); x.restore(); } }, { zoom: .06 })],
  // "e o nome de quem pagava ele pra trabalhar como bicho": o quadro do caso, a foto do Fontes circulada de vermelho
  [F(18, 'e o nome de'), (a, b) => tela2D(a, b, (x, w, h, t) => { x.fillStyle = '#A87A4A'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = i % 2 ? 'rgba(80,50,20,.12)' : 'rgba(240,210,160,.1)'; x.fillRect((i * 131) % w, (i * 73) % h, 6, 6); }
    const fotos = [[.18, .22, '#E8C0A0', '#3A2A20', '#3A5A8A'], [.42, .55, '#D2A07C', '#9C988E', '#C8AE84'], [.72, .3, '#C89068', '#2A2420', '#1A1A22']];
    fotos.forEach(([fx, fy, p, cab, r], i) => { x.save(); x.translate(w * fx, h * fy); x.rotate((i - 1) * .06); x.fillStyle = '#F6F2E8'; x.fillRect(-150, -170, 300, 340); x.translate(-150, -170); X.retrato(p, cab, r, { fundo: '#B8C0CC' })(x, 300, 340); x.restore(); x.fillStyle = '#C82A2A'; x.beginPath(); x.arc(w * fx, h * fy - 175, 12, 0, 7); x.fill(); });
    x.strokeStyle = '#B81E1E'; x.lineWidth = 4; x.beginPath(); x.moveTo(w * .18, h * .22 - 175); x.lineTo(w * .42, h * .55 - 175); x.lineTo(w * .72, h * .3 - 175); x.stroke();
    const e = clamp((t - F(18, 'quem pagava') + .1) / .9); if (e > 0) { x.strokeStyle = '#E8141A'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.ellipse(w * .72, h * .3, 210, 250, -.1, -PI / 2, -PI / 2 + e * PI * 2.1); x.stroke();
      x.fillStyle = '#E8141A'; x.font = '900 64px Inter'; x.textAlign = 'center'; x.globalAlpha = clamp(e * 2 - 1); x.fillText('I. FONTES', w * .72, h * .3 + 320); x.globalAlpha = 1; } }, { zoom: .12 })],
  // "às seis e meia da manhã": amanhecer laranja no condomínio, viaturas piscando, agentes indo pra porta
  [F(18, 'as seis e meia'), (a, b) => cena(a, b, { fov: 40, bg: '#F0B080' }, (c) => { const C = L.condominio(c); const ag = [0, 1, 2].map((i) => ator(c, E.AGENTE_COR(i), -3 + i * 1.1, 8.5, PI));
    return (t, k, cm, u) => { C.pisca(t); ag.forEach((g, i) => { const e = clamp(u * 1.1 - i * .12); const z = lerp(8.5, 1.4 + i * .1, e), x = lerp(-3 + i * 1.1, -2.4 + i * .6, e); g.root.position.set(x, 0, z); g.root.rotation.y = PI + (x + 1.5) * .1; g.pose(e < 1 ? soma({ shR: [70, 4], elR: 20, shL: [60, -15], elL: 50 }, { lean: 10 }) : vivo(t, i)); rosto(g, null, t, 'bravo'); });
      move(cm, [6, 4.2, 13], [4.5, 2.6, 10], [0, 1.2, 2], [-1.2, 1.1, 1.5], k); return { ...AMANH, bloom: .45, bloomT: .78 }; }; })],
  // "o delegado Ivan Fontes foi preso na porta de casa, de pijama": a porta abre, ele de pijama, a cara desmoronando devagar
  [F(18, 'o delegado ivan'), (a, b) => cena(a, b, { fov: 34, bg: '#F0B080', perto: true }, (c) => { const C = L.condominio(c); const fo = ator(c, E.FONTES_PIJ, -1.45, .32, 0); const ag = [0, 1].map((i) => ator(c, E.AGENTE_COR(i + 2), -2.6 + i * 2.2, 1.7, PI - .4 + i * .8));
    const tp = F(18, 'foi preso'); return (t, k, cm, u) => { C.pisca(t); C.abrePorta(ss(t, a, .8)); const d = clamp((t - tp) / 2.2);
      fo.pose(soma({ shR: [30 - d * 20, 10], elR: 40, shL: [20, 10], elL: 30, lean: -d * 6, headX: d * 14 }, vivoS(t, 3, .4))); rosto(fo, null, t, d < .3 ? 'surpreso' : (d < .7 ? 'medo' : 'triste'), { look: [0, -d * .4], mouth: { open: .3 * (1 - d) } });
      ag.forEach((g, i) => { g.pose(soma({ shR: [80, 4], elR: 14, shL: [76, -20], elL: 40 }, vivo(t, i + 4))); rosto(g, null, t, 'bravo'); });
      const h = P_(fo); move(cm, [h[0], h[1] + .08, h[2] + 2.7], [h[0], h[1] + .02, h[2] + 1.45], h, h, k); return { ...AMANH, bloom: .4, bloomT: .8 }; }; })],
  // "com a mala preta no porta-malas": o porta-malas aberto, a mala com o adesivo rasgado, um agente fotografando (flash)
  [F(18, 'com a mala'), (a, b) => cena(a, b, { fov: 34, bg: '#F0B080', perto: true }, (c) => { const C = L.condominio(c); C.carro.abrePM(-1); C.mala.g.removeFromParent(); C.mala.g.position.set(4.45, .87, 2.55); C.mala.g.rotation.set(0, .3, 0); c.add(C.mala.g); const ag = ator(c, E.AGENTE_COR(5), 5.5, 3.8, PI + .6); const fl = sprite('#FFFFFF', 1.2, 0); c.add(fl); const lz = new THREE.PointLight('#FFE8C8', 4, 3, 1.5); lz.position.set(4.5, 1.6, 3.0); c.add(lz);
    return (t, k, cm, u) => { C.pisca(t); ag.pose(soma({ shR: [100, -10], elR: 70, shL: [100, -30], elL: 80, headX: 8 }, vivo(t, 6, .6))); rosto(ag, null, t, 'neutro', { olhos: .5 }); const m = PM(ag, 'R'); fl.position.set(m[0] - .05, m[1] + .05, m[2] - .1);
      const fs = [.5, 1.3, 2.0].some((q) => u * (b - a) > q && u * (b - a) < q + .09); fl.material.opacity = fs ? 1 : 0;
      move(cm, [3.5, 3.1, 5.4], [3.8, 2.8, 4.9], [4.5, .7, 2.5], [4.5, .65, 2.6], k); return { ...AMANH, exposure: fs ? 1.4 : 1, bloom: .5, bloomT: .75 }; }; })],
  // "na chácara, enquanto ninguém olhava, um gambá ferido se arrastou pra fora": o gambá com o corte no ombro saindo, ninguém vendo
  [F(18, 'na chacara'), (a, b) => cena(a, b, { fov: 32, bg: '#5A6A8A' }, (c) => { const Cf = L.chacaraFora(c); const gb = B.gamba(); c.add(gb.g); gb.g.rotation.y = .3;
    const luz = new THREE.PointLight('#FFD8A0', 6, 6, 1.4); luz.position.set(1.0, 1.4, -9.9); const porta = new THREE.Mesh(new THREE.PlaneGeometry(.9, 2.0), new THREE.MeshBasicMaterial({ color: '#E8B070' })); porta.position.set(1, 1.05, -10.47); c.add(porta); c.add(luz);
    const corte = new THREE.Mesh(new THREE.PlaneGeometry(.06, .012), new THREE.MeshBasicMaterial({ color: '#A8202A', side: THREE.DoubleSide })); gb.g.add(corte); corte.position.set(.075, .2, .12); corte.rotation.set(0, PI / 2, .5);
    return (t, k, cm, u) => { const d = u * .9; gb.g.position.set(1.0 + Math.sin(.3) * d, 0, -10.55 + Math.cos(.3) * d); gb.anda(d * 1.4, t, { agacha: .3 }); gb.g.rotation.z = Math.sin(t * 6) * .06; Cf.balanca?.(t);
      const gp = gb.g.position; move(cm, [3.0, .8, -7.4], [2.7, .7, -7.7], [gp.x, .2, gp.z], [gp.x, .2, gp.z], k); return { tint: '#D8D0F0', sat: .8, vig: .8, exposure: 1.25 }; }; })],
  // "e no cronômetro da Karen apareceu cinco horas, cinquenta e oito minutos": vermelho piscando forte
  [F(18, 'e no cronometro'), (a, b) => tela2D(a, b, (x, w, h, t) => { relogio2D(x, w, h, t, t > F(18, 'cinco horas') ? '5:58' : '5:57', '#FF2A2A', '/ 6:00'); }, { zoom: .16 })],
  // "atrás do carro, um menino de dezenove anos, de cueca, com o ombro cortado, sentou na terra": o amanhecer atrás dele
  [F(18, 'atras do carro'), (a, b) => estradaAm(a, b, (Q) => { const g = guiChao(Q.c); const ts = F(18, 'sentou na');
    return (t, k, cm, u) => { const e = ss(t, ts - .6, 1.0); g.pose(soma({ ...CHAO, lean: lerp(30, 8, e), headX: lerp(25, 8, e) }, vivoS(t, 1, .5))); rosto(g, null, t, 'neutro', { look: [0, -.3], olhos: .45 });
      orbita(cm, [.25, .45, 3.0], [3.0, 2.2], [.35, .25], 30, 5, k); return {}; }; })],
  // "olhou pras próprias mãos": close das mãos tremendo na frente do rosto
  [F(18, 'olhou pras'), (a, b) => estradaAm(a, b, (Q) => { const g = guiChao(Q.c);
    return (t, k, cm, u) => { const tr = Math.sin(t * 31) * 2.5; g.pose(soma({ ...CHAO, shL: [74 + tr, 6], elL: 42, shR: [74 - tr, 6], elR: 42, lean: 18, headX: 26 }, vivoS(t, 1, .3))); rosto(g, null, t, 'medo', { look: [0, -.6], olhos: .7 });
      const m = PM(g, 'L'), m2 = PM(g, 'R'); const c0 = [(m[0] + m2[0]) / 2, (m[1] + m2[1]) / 2, (m[2] + m2[2]) / 2]; const h = P_(g);
      move(cm, [c0[0] + .25, c0[1] + .05, c0[2] + .75], [c0[0] + .18, c0[1] + .03, c0[2] + .6], c0, c0, k); return { vig: .9 }; }; }, { perto: true, fov: 40 })],
  // "e não sabia de quem elas eram": as mãos borram, como uma foto que ele não reconhece
  [F(18, 'e nao sabia'), (a, b) => estradaAm(a, b, (Q) => { const g = guiChao(Q.c);
    return (t, k, cm, u) => { const tr = Math.sin(t * 27) * 2; g.pose(soma({ ...CHAO, shL: [84 + tr, 4], elL: 74, shR: [84 - tr, 4], elR: 74, lean: 16, headX: 22 }, vivoS(t, 1, .3))); rosto(g, null, t, 'triste', { look: [0, -.6] });
      const m = PM(g, 'L'); const h = P_(g); move(cm, [h[0] + .7, h[1] + .1, h[2] + 1.0], [h[0] + .6, h[1] + .05, h[2] + .85], m, m, k); return { vig: .95, focus: .2, range: .05, blur: 2 + k * 10, sat: .7 }; }; }, { perto: true, fov: 30 })],
], T(19, 0) - .05);

// =====================================================================================================================
// KAREN "Guilherme, você é o Guilherme..." / GUILHERME "Guilherme, é, Guilherme"
// =====================================================================================================================
const GA = .5, GX = .25, GZ = 3.0, KD = .95; const dir = (an, r = 1) => [Math.sin(an) * r, Math.cos(an) * r]; const KA_X = GX + Math.sin(GA) * KD, KA_Z = GZ + Math.cos(GA) * KD; const MID = [(GX + KA_X) / 2, .74, (GZ + KA_Z) / 2];
function dupla(Q) { const g = guiChao(Q.c, GX, GZ, GA); const ka = ator(Q.c, E.KAREN, KA_X, KA_Z, GA + PI); ajoelhaChao(ka, KA_X, KA_Z, GA + PI); return { g, ka }; }
const ao = (c, an, r, y) => { const d = dir(an, r); return [c[0] + d[0], y ?? c[1], c[2] + d[1]]; };
export const NOME = seq([
  // "Guilherme, você é o Guilherme": ela chega, se ajoelha, segura o rosto dele com as duas mãos
  [T(19, 0) - .05, (a, b) => estradaAm(a, b, (Q) => { const { g, ka } = dupla(Q);
    return (t, k, cm, u) => { const e = ss(t, a, .8); fala(ka, 'ka', t, 'preocupado', soma(AJOELHA, { shL: [lerp(20, 70, e), -16], elL: 14, shR: [lerp(20, 70, e), -16], elR: 14, lean: 4 }), .5); rosto(ka, 'ka', t, 'preocupado');
      g.pose(soma({ ...CHAO, headX: 6 }, vivoS(t, 1, .3))); rosto(g, null, t, 'neutro', { look: [0, .1], olhos: .45 });
      orbita(cm, MID, [2.4, 2.0], [.3, .25], (GA * 180 / PI) + 75, (GA * 180 / PI) + 100, k); return {}; }; })],
  // "trabalha numa clínica na Asa Norte": por cima do ombro dele, ela falando devagar, olho no olho
  [T(19, 'trabalha'), (a, b) => estradaAm(a, b, (Q) => { const { g, ka } = dupla(Q);
    return (t, k, cm, u) => { fala(ka, 'ka', t, 'preocupado', soma(AJOELHA, SEGURA), .45); rosto(ka, 'ka', t, 'preocupado'); g.pose(soma({ ...CHAO, headX: 4 }, vivoS(t, 1, .3))); rosto(g, null, t, 'neutro', { look: [0, .1], olhos: .5 });
      const h = P_(ka); const o1 = ao([GX, 0, GZ], GA + PI + .8, .95, h[1] + .22), o2 = ao([GX, 0, GZ], GA + PI + .72, .85, h[1] + .18); move(cm, o1, o2, h, h, k); return {}; }; }, { perto: true, fov: 34 })],
  // "segura gato pra tomar vacina": o rosto dele, os olhos voltando a focar devagar
  [T(19, 'segura'), (a, b) => estradaAm(a, b, (Q) => { const { g, ka } = dupla(Q);
    return (t, k, cm, u) => { fala(ka, 'ka', t, 'preocupado', soma(AJOELHA, SEGURA), .4); rosto(ka, 'ka', t, 'preocupado'); g.pose(soma({ ...CHAO, headX: 4, headY: Math.sin(t * .8) * 4 }, vivoS(t, 1, .3)));
      rosto(g, null, t, 'neutro', { look: [Math.sin(t * 1.7) * .15 * (1 - u), .1], olhos: lerp(.45, .85, u) }); const h = P_(g); move(cm, ao(h, GA - .85, 1.45, h[1] + .08), ao(h, GA - .8, 1.25, h[1] + .05), h, h, k); return {}; }; }, { perto: true, fov: 32 })],
  // "você é o Guilherme": os dois de perfil, a câmera fechando devagar
  [T(19, 'voce e o guilherme', 2), (a, b) => estradaAm(a, b, (Q) => { const { g, ka } = dupla(Q);
    return (t, k, cm, u) => { fala(ka, 'ka', t, 'preocupado', soma(AJOELHA, SEGURA), .45); rosto(ka, 'ka', t, 'preocupado'); g.pose(soma({ ...CHAO, headX: 2 }, vivoS(t, 1, .3))); rosto(g, null, t, 'neutro', { look: [0, .15], olhos: .9 });
      move(cm, ao(MID, GA - PI / 2, 2.0, .85), ao(MID, GA - PI / 2, 1.35, .8), MID, MID, k); return {}; }; }, { perto: true })],
  // GUILHERME: "Guilherme, é, Guilherme" — piscando devagar, a boca formando o nome, sorriso fraco no fim
  [T(20, 0) - .05, (a, b) => estradaAm(a, b, (Q) => { const { g, ka } = dupla(Q); const tf = T(20, 'guilherme', 2);
    return (t, k, cm, u) => { ka.pose(soma(AJOELHA, SEGURA, vivoS(t, 4, .3))); rosto(ka, null, t, t > tf ? 'feliz' : 'preocupado', { look: [0, -.1] });
      fala(g, 'gu', t, 'neutro', { ...CHAO, headX: 2 }, .35); rosto(g, 'gu', t, t > tf + .2 ? 'feliz' : 'neutro', { olhos: ((t * .7) % 1) < .1 ? .1 : .85, mouth: t > tf + .3 ? { smile: .45 } : undefined });
      const h = P_(g); move(cm, ao(h, GA - .85, 1.4, h[1] + .04), ao(h, GA - .8, 1.2, h[1] + .03), h, h, k); return { bloom: .5, bloomT: .72 }; }; }, { perto: true, fov: 32 })],
], T(21, 0) - .05);

// =====================================================================================================================
// CENA 17 — DEPOIS
// =====================================================================================================================
export const DEPOIS = seq([
  // "três semanas depois": folhas do calendário voando (o cartão "3 SEMANAS DEPOIS" vem da camada de tela)
  [T(21, 0) - .05, (a, b) => tela2D(a, b, (x, w, h, t) => { x.fillStyle = '#E8E2D4'; x.fillRect(0, 0, w, h); const tt = t - a; const n = Math.min(21, Math.floor(tt * 18));
    for (let i = 0; i < 3; i++) { const d = n + i; const px = w * .5, py = h * .6; x.save(); x.translate(px, py); if (i === 0) { const f = (tt * 18) % 1; x.rotate(-f * .9); x.translate(-f * 500, -f * 300); x.globalAlpha = 1 - f * .6; }
      x.fillStyle = '#FFFFFF'; x.fillRect(-260, -230, 520, 460); x.fillStyle = '#C82A2A'; x.fillRect(-260, -230, 520, 110); x.fillStyle = '#FFFFFF'; x.font = '800 60px Inter'; x.textAlign = 'center'; x.fillText('JUNHO', 0, -150);
      x.fillStyle = '#1A1A22'; x.font = '900 220px Inter'; x.fillText(String(3 + Math.min(d, 24)), 0, 130); x.restore(); x.globalAlpha = 1; } }, { zoom: .06 })],
  // "a acusação de tráfico de animais foi arquivada": a pasta do processo (o carimbo ARQUIVADO vem da camada de tela)
  [T(21, 'a acusacao'), (a, b) => tela2D(a, b, (x, w, h, t) => { x.fillStyle = '#1E2228'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h * .56); x.rotate(-.03); x.fillStyle = '#C8A060'; x.fillRect(-560, -330, 1120, 640); x.fillStyle = '#B8904E'; x.fillRect(-560, -380, 380, 70);
    x.fillStyle = '#F4F0E6'; x.fillRect(-500, -280, 1000, 560); x.fillStyle = '#1A1A22'; x.textAlign = 'left'; x.font = '800 44px "IBM Plex Mono", monospace'; x.fillText('PROCESSO Nº 0047.2211/25', -450, -200); x.font = '700 36px "IBM Plex Mono", monospace'; x.fillText('ASSUNTO: TRÁFICO DE ANIMAIS SILVESTRES', -450, -140); x.fillText('INVESTIGADO: GUILHERME S. (19)', -450, -90);
    linhasTexto(x, -450, -20, 820, 7, 36); x.restore(); }, { zoom: .07 })],
  // "o jornal da TV gastou trinta segundos com um erro de investigação": a TV da padaria, ninguém presta atenção
  [T(21, 'o jornal'), (a, b) => cena(a, b, { fov: 38 }, (c) => { const Pd = L.padaria(c); const tex = ctex(512, 288, (x, W, H) => { x.fillStyle = '#2A4A7A'; x.fillRect(0, 0, W, H); x.fillStyle = '#E8DCC8'; x.beginPath(); x.arc(W * .3, H * .45, 50, 0, 7); x.fill(); x.fillStyle = '#1A1A22'; x.fillRect(W * .2, H * .55, W * .2, H * .3);
      x.fillStyle = '#C81E1E'; x.fillRect(0, H * .74, W, H * .14); x.fillStyle = '#FFFFFF'; x.font = '800 26px Inter'; x.fillText('ERRO DE INVESTIGAÇÃO', 14, H * .84); x.fillStyle = '#0A0A10'; x.fillRect(0, H * .88, W, H * .12); });
    Pd.tv.material.map = tex; Pd.tv.material.needsUpdate = true; const gente = [0, 1, 2].map((i) => ator(c, [E.FUNDO(0), E.FUNDO(1), E.FUNDO(2)][i], -1.6 + i * 1.0, -.2, PI + (i - 1) * .2)); const bal = ator(c, E.FUNDO(3), -.4, -1.5, 0); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const pao = new THREE.Mesh(new THREE.CapsuleGeometry(.045, .1, 4, 8), new THREE.MeshToonMaterial({ color: j % 2 ? '#C88A40' : '#E0A858' })); pao.rotation.z = PI / 2; pao.position.set(-2.5 + i * .8 - .14 + j * .14 - .5 + .5, 1.97, -2.2 + .15); c.add(pao); }
    return (t, k, cm, u) => { gente.forEach((g, i) => { g.pose(soma({ shR: [40 + Math.sin(t * 2 + i) * 15, 10], elR: 70 }, vivo(t, i + 2))); rosto(g, null, t, 'feliz', { look: [i - 1, 0] }); }); bal.pose(soma({ shR: [60, 10], elR: 60, shL: [50, 10], elL: 60, lean: 10 }, vivo(t, 7))); rosto(bal, null, t, 'feliz');
      move(cm, [-.9, 1.55, 2.7], [-.2, 1.65, 2.3], [.6, 1.45, -1.2], [1.4, 1.8, -1.6], k); return { tint: '#FFF0D8', sat: 1.05 }; }; })],
  // "e o relatório da Corregedoria registrou que a chácara foi localizada por denúncia anônima": o trecho grifado
  [T(21, 'e o relatorio'), (a, b) => tela2D(a, b, (x, w, h, t) => { papel(x, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(-.02); x.fillStyle = '#1A1A22'; x.textAlign = 'center'; x.font = '900 38px Inter'; x.fillText('CORREGEDORIA — RELATÓRIO FINAL', 0, -h * .36); x.textAlign = 'left';
    linhasTexto(x, -w * .26, -h * .28, w * .5, 6, 34); const g = clamp((t - T(21, 'denuncia') + .4) / .8); x.fillStyle = 'rgba(255,230,40,.75)'; x.fillRect(-w * .27, -h * .02 - 44, w * .54 * g, 64);
    x.fillStyle = '#1A1A22'; x.font = '800 33px "IBM Plex Mono", monospace'; x.fillText('LOCALIZADA POR DENÚNCIA ANÔNIMA.', -w * .26, -h * .02); linhasTexto(x, -w * .26, h * .06, w * .5, 6, 34); x.restore(); }, { zoom: .1 })],
  // "antes da extradição, a Karen perguntou pro Otávio": sala cinza, luz fria, ele algemado, ela do outro lado
  [T(21, 'antes da'), (a, b) => sala2(a, b, (Q) => { const ot = ator(Q.c, E.OTAVIO_PRESO, 0, -.8, 0); fixaSentado(ot, 0, -.8, 0, .48); const ka = ator(Q.c, E.KAREN, 0, .8, PI); fixaSentado(ka, 0, .8, PI, .48);
    return (t, k, cm, u) => { ot.pose(soma({ hipL: [88, 4], hipR: [88, 4], knL: 88, knR: 88, shL: [40, 10], elL: 70, shR: [40, 10], elR: 70, lean: 8 }, vivoS(t, 2, .4))); rosto(ot, null, t, 'neutro', { olhos: .5 });
      ka.pose(soma({ hipL: [88, 4], hipR: [88, 4], knL: 88, knR: 88, shL: [45, 10], elL: 80, shR: [45, 10], elR: 80, lean: 12 }, vivo(t, 4, .6))); rosto(ka, null, t, 'desconfiado');
      orbita(cm, [0, .9, 0], [3.0, 2.6], [1.2, 1.0], 60, 100, k); return {}; }; })],
  // "como ele tinha aguentado dois anos sem ser gente": por cima do ombro da Karen
  [T(21, 'numa sala'), (a, b) => sala2(a, b, (Q) => { const ot = ator(Q.c, E.OTAVIO_PRESO, 0, -.8, 0); fixaSentado(ot, 0, -.8, 0, .48); const ka = ator(Q.c, E.KAREN, 0, .8, PI); fixaSentado(ka, 0, .8, PI, .48);
    return (t, k, cm, u) => { ot.pose(soma({ hipL: [88, 4], hipR: [88, 4], knL: 88, knR: 88, shL: [40, 10], elL: 70, shR: [40, 10], elR: 70, lean: 8 }, vivoS(t, 2, .4))); rosto(ot, null, t, 'neutro', { olhos: .55, look: [0, .1] });
      ka.pose(soma({ hipL: [88, 4], hipR: [88, 4], knL: 88, knR: 88, shL: [50, 10], elL: 80, shR: [45, 10], elR: 80, lean: 14 }, vivo(t, 4, 1))); rosto(ka, null, t, 'desconfiado');
      const h = P_(ot); move(cm, [.85, 1.5, 2.0], [.75, 1.45, 1.8], h, h, k); return { exposure: 1.15 }; }; }, { perto: true, fov: 34 })],
  // "ele olhou um tempo pra parede": a cabeça inclinando como bicho
  [T(21, 'ele olhou'), (a, b) => sala2(a, b, (Q) => { const ot = ator(Q.c, E.OTAVIO_PRESO, 0, -.8, 0); fixaSentado(ot, 0, -.8, 0, .48);
    return (t, k, cm, u) => { const e = ss(t, a + .2, 1.2); ot.pose(soma({ hipL: [88, 4], hipR: [88, 4], knL: 88, knR: 88, shL: [40, 10], elL: 70, shR: [40, 10], elR: 70, lean: 6, headY: -e * 50, headZ: e * 16 * (1 + Math.sin(t * 1.3) * .2) }, vivoS(t, 2, .3)));
      rosto(ot, null, t, 'neutro', { olhos: .55, look: [-.4 * e, 0] }); const h = P_(ot); move(cm, [h[0] - 1.0, h[1] + .1, h[2] + 1.0], [h[0] - .85, h[1] + .06, h[2] + .85], h, h, k); return { vig: .85, exposure: 1.2 }; }; }, { perto: true, fov: 32 })],
], T(22, 0) - .05);

// OTÁVIO: "Eu não aguentei, eu não lembro o nome da minha mãe" — close extremo, sem expressão, um brilho amarelo fraco nos olhos
export const MAE = seq([
  [T(22, 0) - .05, (a, b) => sala2(a, b, (Q) => { const ot = ator(Q.c, E.OTAVIO_PRESO, 0, -.8, 0); fixaSentado(ot, 0, -.8, 0, .48); const ol = [sprite('#FFC000', .12, 0), sprite('#FFC000', .12, 0)]; ol.forEach((s) => { s.material.depthTest = false; s.renderOrder = 9; Q.c.add(s); });
    return (t, k, cm, u) => { fala(ot, 'ot', t, 'neutro', { hipL: [88, 4], hipR: [88, 4], knL: 88, knR: 88, shL: [40, 10], elL: 70, shR: [40, 10], elR: 70, lean: 6 }, .15); rosto(ot, 'ot', t, 'neutro', { olhos: .55, look: [0, 0] });
      ol.forEach((s, i) => { const p = P(ot, i ? .1 : -.1, .25, .3); s.position.set(p[0], p[1], p[2]); s.material.opacity = .5 + .15 * Math.sin(t * 2.5); });
      const h = P_(ot); move(cm, [h[0] + .12, h[1] + .03, h[2] + 1.35], [h[0] + .05, h[1] + .02, h[2] + 1.12], h, h, k); return { vig: 1.0, sat: .65, exposure: 1.1 }; }; }, { perto: true, fov: 28 })],
], T(23, 0) - .05);

// =====================================================================================================================
// CENA 18 — FINAL E CTA
// =====================================================================================================================
export const FINAL = seq([
  // "o Guilherme voltou pra clínica": manhã de sol, ele segurando o gato persa na mesa pra vacina, rindo
  [T(23, 0) - .05, (a, b) => clinica(a, b, (Q) => { const g = ator(Q.c, E.GUI_REL, .1, -.55, 0); const ga = B.gatoPersa(); ga.g.position.set(.42, .9, -.1); ga.g.rotation.y = -PI / 2; Q.c.add(ga.g); const vet = ator(Q.c, E.VET, .85, .25, -PI / 2 - .4);
    return (t, k, cm, u) => { g.pose(soma({ shL: [70, 12], elL: 50, shR: [70, 12], elR: 50, lean: 12 }, vivo(t, 1, 1.2))); rosto(g, null, t, 'feliz', { mouth: { open: .3 + .2 * Math.sin(t * 9), smile: 1 } }); ga.pose(t, { raboNervoso: 1, orelhaTras: .6 });
      vet.pose(soma({ shR: [70, -10], elR: 40 }, vivo(t, 3))); rosto(vet, null, t, 'feliz'); orbita(cm, [.2, 1.05, -.3], [2.3, 2.0], [.5, .4], -55, -20, k); return {}; }; })],
  // "a mochila com muda de roupa continua nas costas": a mochila preta, close por trás
  [T(23, 'a mochila'), (a, b) => clinica(a, b, (Q) => { const g = ator(Q.c, E.GUI_REL, .1, -.55, 0);
    return (t, k, cm, u) => { g.pose(soma({ shL: [60, 12], elL: 50, shR: [60, 12], elR: 50, lean: 10 }, vivo(t, 1, 1))); rosto(g, null, t, 'feliz'); const m = g.mochila; const p = new THREE.Vector3(); m.getWorldPosition(p);
      move(cm, [p.x - .7, p.y + .25, p.z - 1.0], [p.x - .45, p.y + .12, p.z - .8], [p.x, p.y, p.z], [p.x, p.y, p.z], k); return {}; }; }, { perto: true, fov: 34 })],
  // "e no pulso tem um relógio com alarme de cinco em cinco horas": ele levanta o pulso, olha o relógio, toca nele
  [T(23, 'e no pulso'), (a, b) => tela2D(a, b, (x, w, h, t) => { const tt = T(23, 'que ele nunca'); const toca = t < tt + .3; x.fillStyle = '#DDEFE8'; x.fillRect(0, 0, w, h); x.fillStyle = '#C89670'; x.fillRect(0, h * .3, w, h * .4); x.fillStyle = '#6E7A3A'; x.fillRect(0, h * .3, w * .18, h * .4);
    x.fillStyle = '#2A2A30'; x.fillRect(w * .4, h * .1, w * .2, h * .8); const tr = toca ? Math.sin(t * 60) * 6 : 0; x.save(); x.translate(w / 2 + tr, h / 2); x.fillStyle = '#1A1C20'; x.beginPath(); x.roundRect(-w * .13, -h * .22, w * .26, h * .44, 30); x.fill(); x.strokeStyle = '#5A5E66'; x.lineWidth = 8; x.stroke();
    x.fillStyle = '#5CE08A'; x.font = '800 120px Inter'; x.textAlign = 'center'; x.shadowColor = '#5CE08A'; x.shadowBlur = toca && Math.floor(t * 6) % 2 ? 40 : 14; x.fillText('5:00', 0, 30); x.font = '700 30px Inter'; x.fillText(toca ? 'ALARME' : 'CONTANDO…', 0, 90); x.shadowBlur = 0; x.restore();
    if (toca) for (let i = 0; i < 3; i++) { x.strokeStyle = 'rgba(40,60,50,.5)'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h / 2, w * .16 + i * 40 + ((t * 120) % 40), -.5, .5); x.stroke(); x.beginPath(); x.arc(w / 2, h / 2, w * .16 + i * 40 + ((t * 120) % 40), PI - .5, PI + .5); x.stroke(); }
    const dd = clamp((t - tt + .6) / .5) * (1 - clamp((t - tt - .5) / .4)); x.fillStyle = '#C89670'; x.strokeStyle = '#1A1410'; x.lineWidth = 6; x.beginPath(); x.roundRect(w * .63 + (1 - dd) * 300, h * .12, 90, 260, 45); x.fill(); x.stroke(); }, { zoom: .08 })],
  // "nem nos dias em que é só gente": o gambá no cercadinho da clínica, fingindo de morto, abre um olho pra ele
  [T(23, 'nem nos'), (a, b) => clinica(a, b, (Q) => { const gb = B.gamba(); gb.g.position.set(-1.75, .17, -1.6); gb.g.rotation.y = .5; Q.c.add(gb.g); const te = T(23, 'so gente');
    const cerca = new THREE.Group(); Q.c.add(cerca); for (let i = 0; i < 16; i++) { const a2 = i / 16 * PI * 2; const r = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .32, 6), new THREE.MeshToonMaterial({ color: '#E8E4DA' })); r.position.set(-1.75 + Math.cos(a2) * .45, .16, -1.6 + Math.sin(a2) * .45); cerca.add(r); }
    return (t, k, cm, u) => { gb.morto(t, 3, { espia: t > te }); move(cm, [-1.2, .65, -.9], [-1.35, .55, -1.05], [-1.75, .25, -1.6], [-1.75, .22, -1.6], k); return {}; }; }, { fov: 30 })],
  // "e você, se a polícia tivesse atrás de você e você pudesse virar qualquer animal": os bichos girando em volta de um "?" gigante
  [T(23, 'e voce'), (a, b) => tela2D(a, b, (x, w, h, t) => { x.fillStyle = '#0A0C14'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w / 2, h * .6, 50, w / 2, h * .6, 700); g.addColorStop(0, '#2A2040'); g.addColorStop(1, '#0A0C14'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const tt = t - a; CARTAS.forEach(([nm, cor], i) => { const an = tt * .6 + i / CARTAS.length * PI * 2; const px = w / 2 + Math.cos(an) * 640, py = h * .62 + Math.sin(an) * 240; const s = .75 + .25 * (Math.sin(an) + 1) / 2;
      x.save(); x.translate(px, py); x.scale(s, s); x.fillStyle = '#F6F2E8'; x.beginPath(); x.roundRect(-110, -140, 220, 280, 20); x.fill(); x.fillStyle = cor; x.beginPath(); x.arc(0, -30, 70, 0, 7); x.fill(); x.strokeStyle = '#1A1A22'; x.lineWidth = 5; x.stroke();
      x.fillStyle = '#1A1A22'; x.font = '900 40px Inter'; x.textAlign = 'center'; x.fillText(nm, 0, 105); x.restore(); });
    x.fillStyle = '#FFD45A'; x.font = '900 420px Inter'; x.textAlign = 'center'; x.shadowColor = '#FFD45A'; x.shadowBlur = 30 + 15 * Math.sin(tt * 4); x.fillText('?', w / 2, h * .78); x.shadowBlur = 0; }, { zoom: .05 })],
  // "quero ver quem bolou um plano melhor que o do gambá": o gambá cai duro de lado... e abre um olho
  [T(23, 'quero ver'), (a, b) => cena(a, b, { fov: 30, bg: '#F2EEF8' }, (c) => { palco(c); const gb = B.gamba(); c.add(gb.g); gb.g.rotation.y = -.5; const tc = T(23, 'o do gamba');
    return (t, k, cm, u) => { if (t < tc) gb.pose(t, { olha: .2 }); else gb.morto(t, (t - tc) * 2.5, { espia: t > tc + .9 }); move(cm, [.65, .42, 1.0], [.5, .34, .8], [0, .16, 0], [0, .13, 0], k); return IMAG; }; })],
  // "deixa o like": um pombo pousa em cima do botão de like e aperta com a pata
  [T(23, 'deixa o like'), (a, b) => cena(a, b, { fov: 34, bg: '#F2EEF8' }, (c) => { palco(c); const bt = botao(c, '#3EA6FF', '👍 LIKE'.replace('👍 ', '')); const po = B.pombo(); c.add(po.g); const tp = a + .9;
    return (t, k, cm, u) => { const e = clamp((t - a) / .9); const y = lerp(1.6, .27, smooth(e)); po.g.position.set(lerp(-1.4, 0, smooth(e)), y, lerp(-.6, 0, smooth(e))); po.g.rotation.y = .9 - e * .9; po.pose(t, { voando: e < 1, abre: e >= 1 ? .3 : 0, bate: false });
      const ap = t > tp ? Math.exp(-(t - tp) * 3) : 0; bt.aperta(ap); if (e >= 1) po.g.position.y = .27 - ap * .07; move(cm, [1.7, 1.5, 3.0], [1.3, 1.1, 2.3], [-.3, .6, 0], [0, .3, 0], k); return {}; }; })],
  // "se inscreve": o gato persa pula no botão de inscrever
  [T(23, 'se inscreve'), (a, b) => cena(a, b, { fov: 34, bg: '#F2EEF8' }, (c) => { palco(c); const bt = botao(c, '#E8222A', 'INSCREVER', 1.5); const ga = B.gatoPersa(); c.add(ga.g); const tp = a + .7;
    return (t, k, cm, u) => { const e = clamp((t - a) / .7); const x = lerp(-1.5, 0, e), y = Math.sin(e * PI) * .55 + (e >= 1 ? .26 : e * .26); ga.g.position.set(x, y, 0); ga.g.rotation.y = PI / 2; ga.solta(e < 1 ? .8 : 0); if (e >= 1) ga.pose(t, { raboAlto: 1 });
      const ap = t > tp ? Math.exp(-(t - tp) * 3) : 0; bt.aperta(ap); if (e >= 1) ga.g.position.y = .26 - ap * .07; move(cm, [1.2, 1.0, 2.6], [.9, .85, 2.2], [0, .35, 0], [0, .3, 0], k); return {}; }; })],
  // "e comenta qual e se você quer no próximo": o gambá, o pombo e o gato juntos no palco
  [T(23, 'se voce quer'), (a, b) => cena(a, b, { fov: 36, bg: '#F2EEF8' }, (c) => { palco(c); const gb = B.gamba(); gb.g.position.set(-.5, 0, 0); gb.g.rotation.y = .5; c.add(gb.g); const po = B.pombo(); po.g.position.set(0, 0, .1); c.add(po.g); const ga = B.gatoPersa(); ga.g.position.set(.52, 0, 0); ga.g.rotation.y = -.4; c.add(ga.g);
    return (t, k, cm, u) => { gb.pose(t, { olha: .2 }); po.pose(t, { abre: .2 + .2 * Math.sin(t * 3) }); ga.pose(t, { raboAlto: 1, senta: 1 }); orbita(cm, [0, .2, 0], [1.75, 1.4], [.3, .22], -22, 18, k); return {}; }; })],
  // "o mais pedido vira vídeo": o Major dá um latido (o título pequeno vem da camada de tela)
  [T(23, 'o mais pedido'), (a, b) => cena(a, b, { fov: 34, bg: '#F2EEF8' }, (c) => { palco(c); const d = B.pastorAlemao(); c.add(d.g); d.g.rotation.y = -.25; const tl = T(23, 'o mais pedido') + .3;
    return (t, k, cm, u) => { const late = Math.exp(-Math.pow((t - tl - .15) * 6, 2)) + Math.exp(-Math.pow((t - tl - .55) * 6, 2)); d.pose(t, { senta: 1, ruge: clamp(late), rabo: 1, ofega: 1 - clamp(late) }); move(cm, [1.5, .75, 1.7], [1.3, .85, 2.4], [0, .5, 0], [0, .6, 0], k); return {}; }; })],
], 682);

export const BLOCO_E = [...RESOLUCAO, ...NOME, ...DEPOIS, ...MAE, ...FINAL];
