// Cenários de "E se você ganhasse os poderes do Deadpool?" — cores vivas por lugar (Parte B do roteiro).
// Cada função monta o lugar dentro da cena c (com luz) e devolve os pontos úteis e um upd(t) quando algo se mexe.
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex } from './motor/toon.js';
import * as M from '../../../mundo/cidade/moveis.js';
import { asfalto, calcada, grama } from '../../../mundo/cidade/texturas.js';
import { caixaSala, plano, txt, emis } from './bil_lugares.js';
import { ceu } from './lugares2.js';
import { sprite } from './efeitos.js';
import { sedan, viatura } from './an_veiculos.js';
import { fachadaNoite } from './an_lugares.js';
import { moto } from './objs.js';
export { sedan, viatura };

const PI = Math.PI;
const rep = (t, a, b) => { const n = t.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(a, b); n.needsUpdate = true; return n; };
const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
const T = (x, s, cx, cy, sz, cor = '#1E1E24', p = 900, al = 'center', f = 'Inter') => txt(x, s, cx, cy, sz, cor, p, al, f);
/** Placa plana com desenho em canvas (basicMat = brilha sozinha). */
export const placa = (w, h, draw, basicMat = false, res = 512) => { const t = ctex(res, Math.max(8, Math.round(res * h / w)), draw); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), basicMat ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true }) : new THREE.MeshToonMaterial({ map: t, transparent: true })); };
/** Tela animada: draw(x, w, h, t) redesenha quando chamada com upd(t) (no máximo 15 vezes por segundo). */
export function telaViva(w, h, draw, res = 512) { const cv = document.createElement('canvas'); cv.width = res; cv.height = Math.round(res * h / w); const x = cv.getContext('2d'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); let ult = -1;
  m.upd = (t, forca) => { const f = Math.floor(t * 15); if (f === ult && !forca) return; ult = f; draw(x, cv.width, cv.height, t); tx.needsUpdate = true; }; return m; }
/** Luz giratória de alerta (cor). Devolve grupo com upd(t). */
export function giroflex(cor = '#FF2A2A', i = 30, alc = 12) { const g = new THREE.Group(); g.add(cyl(.12, .14, .1, '#2A2A30', 0, 0, 0, { seg: 12 })); const cup = cyl(.1, .1, .16, cor, 0, .13, 0, { seg: 12 }); cup.material = emis(cor, 1.4); g.add(cup);
  const sl = new THREE.SpotLight(cor, i, alc, .5, .6, 1.2); sl.position.set(0, .13, 0); const tg = new THREE.Object3D(); tg.position.set(1, .05, 0); g.add(sl, tg); sl.target = tg; const gl = sprite(cor, .7, .9); gl.position.y = .13; g.add(gl);
  g.upd = (t, on = 1) => { const a = t * 6; tg.position.set(Math.cos(a), -.1, Math.sin(a)); sl.intensity = i * on; gl.material.opacity = (.5 + .5 * Math.abs(Math.sin(a))) * on; }; return g; }

// ============================================================= SALA DE CRISE (azul elétrico + vermelho de alerta)
/** Mesa oval no centro (0,0,0), telão gigante na parede do fundo (z = -3.4), relógio digital "03:40", alarme girando.
 *  S.telao.upd(t) redesenha (draw passado em o.telao). S.alarme(t, on). Cadeiras: S.lugares[i] = [x, z, ry]. */
export function salaCrise(c, o = {}) {
  c.add(new THREE.AmbientLight('#3050A0', .35)); c.add(new THREE.HemisphereLight('#4A70D0', '#100A18', .5));
  const g = new THREE.Group(); c.add(g); const W = 9, D = 7.6, H = 3.4;
  caixaSala(g, W, D, H, ['granilite', '#1E2434', '#141824'], '#1A2236', { frente: false, rodape: '#0A0E18', teto: '#0E1220' });
  // painéis acústicos e faixas de luz azul nas paredes
  for (const s of [-1, 1]) for (let z = -3; z <= 3; z += 1.5) { g.add(bx(.04, 2.2, 1.3, '#202A44', s * (W / 2 - .03), 1.6, z)); const f = bx(.02, .04, 1.3, '#3AA8FF', s * (W / 2 - .06), 2.82, z); f.material = emis('#3AA8FF', 2); g.add(f); }
  // mesa oval
  const mesa = new THREE.Group(); g.add(mesa); const tp = cyl(1, 1, .07, '#2A2E3A', 0, .76, 0, { seg: 40, out: .01 }); tp.scale.set(2.2, 1, 1); mesa.add(tp); const bd = cyl(1.01, 1.01, .02, '#3AA8FF', 0, .79, 0, { seg: 40 }); bd.scale.set(2.2, 1, 1); bd.material = emis('#3AA8FF', 1.2); mesa.add(bd);
  mesa.add(cyl(.5, .6, .72, '#1A1E28', 0, .36, 0, { seg: 20 })); const lugares = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + PI / 8; const x = Math.cos(a) * 2.95, z = Math.sin(a) * 1.55; const cd = M.cadeiraEscritorio('#14161C'); at(cd, x, 0, z, Math.atan2(-x, -z)); g.add(cd); lugares.push([x, z, Math.atan2(-x, -z)]);
    const cp = new THREE.Group(); at(cp, x * .82, .8, z * .82, Math.atan2(-x, -z)); mesa.add(cp); cp.add(rb(.12, .1, .07, '#F4F1EA', 0, .05, 0, { r: .02 })); }
  // copos de café (pulam quando o general bate na mesa)
  const copos = []; for (const [x, z] of [[-.6, .55], [.4, .62], [1.2, -.5], [-1.3, -.45], [.1, -.7]]) { const cp = new THREE.Group(); at(cp, x, .8, z); cp.add(cyl(.045, .035, .11, '#F4F1EA', 0, .055, 0, { seg: 12, out: .003 })); cp.add(cyl(.04, .04, .005, '#3A2014', 0, .1, 0, { seg: 12 })); mesa.add(cp); copos.push(cp); }
  // telão (3 telas) na parede do fundo
  const telao = telaViva(6.4, 2.4, o.telao || ((x, w, h, t) => { x.fillStyle = '#04122A'; x.fillRect(0, 0, w, h); }), 1024); telao.position.set(0, 1.85, -D / 2 + .04); g.add(telao);
  g.add(rb(6.6, 2.6, .06, '#0A0E16', 0, 1.85, -D / 2, { r: .03 }));
  for (const s of [-1, 1]) { const tl = telaViva(1.6, .95, (x, w, h, t) => { x.fillStyle = '#062040'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3AA8FF'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < w; i += 8) x.lineTo(i, h / 2 + Math.sin(i * .05 + t * 3 + s) * h * .25); x.stroke(); T(x, s < 0 ? 'SINAL CÂMERA 04' : 'GSI — ALERTA', w / 2, 30, 26, '#8AD0FF', 800); }, 256);
    tl.position.set(s * (W / 2 - .06), 1.9, -1.8); tl.rotation.y = -s * PI / 2; g.add(tl); (g.laterais ||= []).push(tl); }
  // relógio digital vermelho "03:40"
  const rel = placa(1.1, .36, (x, w, h) => { x.fillStyle = '#100406'; x.fillRect(0, 0, w, h); T(x, o.hora || '03:40', w / 2, h / 2 + 4, 150, '#FF2A2A', 700, 'center', "'IBM Plex Mono'"); }, true); rel.position.set(3.6, 2.95, -D / 2 + .05); g.add(rel);
  // alarmes no teto
  const alarmes = [giroflex('#FF2A2A', 26, 10), giroflex('#FF2A2A', 26, 10)]; at(alarmes[0], -2.5, H - .1, -1.5); at(alarmes[1], 2.5, H - .1, 1.2); alarmes.forEach((a) => { a.rotation.x = PI; g.add(a); });
  const fill = new THREE.DirectionalLight('#E8F0FF', .55); fill.position.set(1, 3, -4); g.add(fill); const azul = new THREE.PointLight('#3A8CFF', 22, 9, 1.4); azul.position.set(0, 2.2, -2.6); g.add(azul); const topo = new THREE.SpotLight('#9CC8FF', 14, 7, .7, .6, 1.3); topo.position.set(0, H - .05, 0); topo.target.position.set(0, .8, 0); g.add(topo, topo.target);
  return { g, mesa, copos, telao, lugares, W, D, H, rel,
    upd(t, al = 1) { telao.upd(t); (g.laterais || []).forEach((l) => l.upd(t)); alarmes.forEach((a, i) => a.upd(t + i, al)); } };
}

// ============================================================= GALPÃO SECRETO DE 1990 (mato à noite)
/** Galpão de zinco: maca com amarras no centro (0,0,0), barril com fogo em (2.2,0,-1.6), porta grande em z = +3 (abre: S.porta(u)). */
export function galpao90(c, o = {}) {
  const dia = !!o.dia; c.add(new THREE.AmbientLight(dia ? '#FFE8C8' : '#3A2A20', dia ? .5 : .3)); c.add(new THREE.HemisphereLight(dia ? '#FFF0D8' : '#4A3A30', '#140C08', .4));
  const g = new THREE.Group(); c.add(g); const W = 8, D = 6, H = 4;
  const zinco = ctex(256, 256, (x, w, h) => { x.fillStyle = '#6A6A62'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 16) { x.fillStyle = i % 32 ? '#7A7A70' : '#5A5A52'; x.fillRect(i, 0, 8, h); } x.fillStyle = 'rgba(120,70,30,.25)'; for (let i = 0; i < 30; i++) x.fillRect((i * 53) % w, (i * 97) % h, 20, 40); });
  g.add(plano(W, D, toonTex(rep(ctex(128, 128, (x, w, h) => { x.fillStyle = '#4A4036'; x.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(0,0,0,${.1 + (i % 5) * .03})`; x.fillRect((i * 37) % w, (i * 61) % h, 6, 6); } }), 4, 3)), 0, 0, 0, -PI / 2));
  const pm = new THREE.MeshToonMaterial({ map: rep(zinco, 3, 1) }); g.add(plano(W, H, pm, 0, H / 2, -D / 2)); for (const s of [-1, 1]) g.add(plano(D, H, pm, s * W / 2, H / 2, 0, 0, -s * PI / 2));
  for (const s of [-1, 1]) g.add(plano(W / 2 - 1.2, H, pm, s * (W / 4 + .6), H / 2, D / 2, 0, PI));
  const teto = plano(W, D, pm, 0, H, 0, PI / 2); g.add(teto); for (let x = -3; x <= 3; x += 1.5) g.add(bx(.08, .1, D, '#3A3A34', x, H - .1, 0));
  // porta de correr
  const porta = new THREE.Group(); at(porta, 0, 0, D / 2); g.add(porta); const fol = [plano(1.2, H, pm, -.6, H / 2, 0, 0, PI), plano(1.2, H, pm, .6, H / 2, 0, 0, PI)]; fol.forEach((f) => porta.add(f));
  // maca com amarras
  const maca = new THREE.Group(); g.add(maca); maca.add(rb(.7, .1, 1.9, '#D8D4C8', 0, .8, 0, { r: .03, out: .006 })); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) maca.add(cyl(.02, .02, .78, '#8A8E94', a * .3, .4, b * .85, { seg: 6 }));
  const cordas = []; for (const z of [-.5, .3]) { const cd = bx(.74, .03, .06, '#A88A5A', 0, .86, z); maca.add(cd); cordas.push(cd); }
  const soro = new THREE.Group(); at(soro, .55, 0, -.7); g.add(soro); soro.add(cyl(.015, .015, 1.8, '#9AA0A8', 0, .9, 0, { seg: 6 })); const bolsa = rb(.12, .18, .05, '#FFB82A', 0, 1.65, 0, { r: .03 }); bolsa.material = emis('#FFB020', 1.6); soro.add(bolsa); soro.add(sprite('#FFB020', .5, .8));
  soro.children.at(-1).position.y = 1.65;
  // barril com fogo e pastas
  const barril = new THREE.Group(); at(barril, 2.2, 0, -1.6); g.add(barril); barril.add(cyl(.3, .3, .85, '#5A3A2A', 0, .42, 0, { seg: 16, out: .008 }));
  const chamas = []; for (let i = 0; i < 7; i++) { const s = sprite(i % 2 ? '#FF6A10' : '#FFA830', .4 + i * .03, .7); s.position.set(0, .95 + i * .08, 0); barril.add(s); chamas.push(s); }
  const fogo = new THREE.PointLight('#FF8A30', o.fogo === false ? 0 : 24, 9, 1.4); fogo.position.set(0, 1.3, 0); barril.add(fogo);
  const lamp = new THREE.SpotLight(dia ? '#FFF0D0' : '#FFD8A0', dia ? 4 : 10, 7, .6, .6, 1.3); lamp.position.set(0, H - .2, 0); lamp.target.position.set(0, .8, 0); g.add(lamp, lamp.target); g.add(cyl(.12, .2, .12, '#2A2A30', 0, H - .2, 0, { seg: 12 }));
  if (dia) { const sol = new THREE.SpotLight('#FFE0A0', 12, 14, .5, .5, 1); sol.position.set(0, 2.2, D / 2 + 3); sol.target.position.set(0, 0, -1); g.add(sol, sol.target); }
  const ar = []; return { g, maca, cordas, barril, porta, fogo, W, D, H,
    porta: (u) => { fol[0].position.x = -.6 - u * 1.2; fol[1].position.x = .6 + u * 1.2; },
    upd(t) { chamas.forEach((s, i) => { s.position.y = .95 + ((t * 1.4 + i * .17) % 1) * .6; s.material.opacity = .7 * (1 - ((t * 1.4 + i * .17) % 1)); s.position.x = Math.sin(t * 7 + i) * .06; }); fogo.intensity = o.fogo === false ? 0 : 11 + Math.sin(t * 17) * 2.5; } };
}

// ============================================================= EIXO MONUMENTAL À NOITE (neon magenta/ciano, asfalto molhado)
/** Avenida larga: pistas em x = ±14 (mão para -z na pista x>0), postes laranja, prédios com neon, Congresso em silhueta no fim (z = -460).
 *  Asfalto molhado: placas de reflexo coloridas. */
export function eixoNeon(c, o = {}) {
  ceu(c, [[0, '#0A0420'], [.42, '#2A0E4A'], [.5, '#6A1E6A'], [.54, '#24183A'], [1, '#05040A']], 500); c.fog = new THREE.Fog('#1A0C30', 30, 260);
  c.add(new THREE.HemisphereLight('#7A4AD0', '#1A0A14', .5)); c.add(new THREE.AmbientLight('#5030A0', .25)); const luar = new THREE.DirectionalLight('#8AA0FF', .4); luar.position.set(-30, 60, 20); c.add(luar);
  const g = new THREE.Group(); c.add(g); g.add(plano(500, 700, toon('#1A1A24'), 0, -.03, -200, -PI / 2));
  const asf = new THREE.MeshStandardMaterial({ map: rep(asfalto(), 4, 150), color: '#7A7A90', roughness: .25, metalness: .55 });
  for (const s of [-1, 1]) { g.add(plano(18, 700, asf, s * 14, 0, -200, -PI / 2)); for (let z = 40; z > -560; z -= 6) for (const f of [-1, 1]) g.add(plano(.14, 2.4, basic('#F2E6B0'), s * 14 + f * 3, .004, z, -PI / 2)); }
  g.add(plano(10, 700, toonTex(rep(grama('#2A4A2A'), 4, 200)), 0, .002, -200, -PI / 2));
  // reflexos coloridos no asfalto (manchas de luz alongadas)
  const R = rnd(31); const cores = ['#FF2AD0', '#2AE8FF', '#FF9A2A', '#FF2A6A'];
  for (let i = 0; i < 70; i++) { const s = R() > .5 ? 1 : -1; const m = new THREE.Mesh(new THREE.PlaneGeometry(.5 + R() * 1.2, 6 + R() * 10), basic(cores[i % 4], { transparent: true, opacity: .16 + R() * .14, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.x = -PI / 2; m.position.set(s * (8 + R() * 12), .01, 30 - i * 8); g.add(m); }
  for (let z = 30; z > -560; z -= 28) for (const s of [-1, 1]) { const p = new THREE.Group(); at(p, s * 5.4, 0, z); g.add(p); p.add(cyl(.12, .15, 10, '#6A6E76', 0, 5, 0, { seg: 8 })); for (const f of [-1, 1]) { p.add(bx(2, .12, .2, '#6A6E76', f * 1, 10, 0)); const l = sprite('#FFB040', 1.8, .9); l.position.set(f * 1.9, 9.8, 0); p.add(l); } }
  for (let z = 10; z > -160; z -= 28) { const l = new THREE.PointLight('#FFA040', 34, 28, 1.6); l.position.set(0, 9.5, z); g.add(l); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, h = 10 + R() * 18, z = -10 - i * 20; const tex = fachadaNoite(i + 70, 8, Math.round(h / 3), { aceso: .4 }); const m = new THREE.Mesh(new THREE.BoxGeometry(26, h, 12), toonTex(tex, { emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: .55 })); m.position.set(s * (50 + R() * 16), h / 2, z); g.add(m);
    const ne = bx(.3, h * .8, .3, cores[i % 4], s * (50 + R() * 16) - s * 13.2, h * .45, z + 6.1); ne.material = emis(cores[i % 4], 2.5); g.add(ne); }
  // Congresso (silhueta: duas torres + cúpulas) bem no fim
  const cg = new THREE.Group(); at(cg, 0, 0, -520); g.add(cg); for (const s of [-1, 1]) cg.add(bx(5, 60, 2, '#1A1430', s * 3.2, 30, 0)); cg.add(bx(90, 6, 30, '#1A1430', 0, 3, 10));
  const cupula = tm(new THREE.SphereGeometry(10, 20, 10, 0, PI * 2, 0, PI / 2), toon('#1E1838'), { pos: [-25, 6, 10] }); cg.add(cupula); const cuia = tm(new THREE.SphereGeometry(11, 20, 10, 0, PI * 2, PI / 2, PI / 2), toon('#1E1838'), { pos: [25, 12, 10] }); cg.add(cuia);
  for (const s of [-1, 1]) { const l = sprite('#FFE0A0', 3, .5); l.position.set(s * 3.2, 61, 1); cg.add(l); }
  return { g };
}

// ============================================================= MOTO DE ENTREGA, VAN BRANCA, FREEZER, FRASCOS, HELICÓPTERO
/** Moto de entrega (vermelha/preta, sem marca), frente para +z. M.roda(d) gira, M.guidao. */
export function motoEntrega(cor = '#2A2A30') { const g = new THREE.Group(); const R = [];
  for (const z of [-.62, .62]) { const r = new THREE.Group(); r.position.set(0, .32, z); g.add(r); r.add(tm(new THREE.TorusGeometry(.27, .07, 8, 22), toon('#141416'), { rot: [0, PI / 2, 0] })); r.add(cyl(.18, .18, .06, '#8A9098', 0, 0, 0, { rot: [0, 0, PI / 2], seg: 14 })); R.push(r); }
  g.add(rb(.26, .3, .9, cor, 0, .66, 0, { out: .008, r: .06 })); g.add(rb(.3, .14, .62, '#141416', 0, .86, -.2, { r: .05 })); const tq = rb(.32, .22, .34, '#D42A22', 0, .86, .22, { r: .08, out: .008 }); g.add(tq);
  g.add(cyl(.03, .03, .6, '#6A7078', 0, .7, .55, { rot: [.35, 0, 0], seg: 6 })); const gd = new THREE.Group(); gd.position.set(0, 1.0, .55); g.add(gd); gd.add(cyl(.02, .02, .7, '#2A2A30', 0, 0, 0, { rot: [0, 0, PI / 2], seg: 6 }));
  const far = rb(.16, .12, .08, '#F4F4F0', 0, .86, .7, { r: .03 }); far.material = emis('#FFF6D8', 1.5); g.add(far); const fl = new THREE.SpotLight('#FFF0D0', 10, 22, .45, .6, 1.2); fl.position.set(0, .86, .74); fl.target.position.set(0, 0, 8); g.add(fl, fl.target);
  g.add(cyl(.04, .05, .5, '#9AA0A8', .16, .42, -.5, { rot: [PI / 2, 0, 0], seg: 8 })); const lan = bx(.12, .06, .03, '#E02A2A', 0, .8, -.72); lan.material = emis('#FF2A2A', 1.2); g.add(lan);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return { g, rodas: R, guidao: gd, roda: (d) => R.forEach((r) => { r.rotation.x = d / .3; }) };
}
/** Van branca sem placa (frente +z). V.abreTraseira(u) abre as portas de trás; V.freezer = posição do freezer (local). */
export function van(o = {}) { const g = new THREE.Group(); const cor = o.cor || '#F2F2EE'; const L = 5, W = 2;
  g.add(rb(W, 1.6, L, cor, 0, 1.25, 0, { out: .016, r: .12 })); g.add(rb(W * .96, .6, 1.2, cor, 0, .78, L / 2 - .1, { out: .014, r: .14 }));
  const vid = new THREE.MeshToonMaterial({ color: '#2A3440', transparent: true, opacity: .85 }); const pb = new THREE.Mesh(new THREE.PlaneGeometry(W * .84, .7), vid); pb.position.set(0, 1.62, L / 2 + .02); pb.rotation.x = -.35; g.add(pb);
  for (const s of [-1, 1]) { const jv = new THREE.Mesh(new THREE.PlaneGeometry(.9, .55), vid); jv.position.set(s * (W / 2 + .01), 1.65, L / 2 - .8); jv.rotation.y = s * PI / 2; g.add(jv); g.add(bx(.02, .02, 3, '#C8C8C4', s * (W / 2 + .005), 1.4, -.6)); }
  for (const s of [-1, 1]) { const f = rb(.34, .14, .04, '#FFF6D8', s * .62, .9, L / 2 + .02, { r: .03 }); f.material = emis('#FFF0C0', 1.2); g.add(f); const l = bx(.12, .4, .04, '#C02A2A', s * .86, 1.1, -L / 2 - .01); l.material = emis('#FF2020', .8); g.add(l); }
  g.add(bx(.44, .13, .03, '#3A3A40', 0, .55, -L / 2 - .02)); // sem placa: suporte vazio
  const portas = []; for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * W / 2, .45, -L / 2); g.add(p); p.add(rb(W / 2 - .02, 1.5, .05, cor, -s * W / 4, .78, -.02, { out: .01, r: .03 })); portas.push([p, s]); }
  const caixa = new THREE.Group(); caixa.position.set(0, .5, -L / 2 + .7); g.add(caixa); caixa.add(bx(W * .9, .02, 1.3, '#1E1E22', 0, 0, 0));
  const R = []; for (const [x, z] of [[.9, 1.6], [-.9, 1.6], [.9, -1.6], [-.9, -1.6]]) { const r = new THREE.Group(); r.position.set(x, .38, z); g.add(r); r.add(cyl(.36, .36, .26, '#141416', 0, 0, 0, { rot: [0, 0, PI / 2], seg: 18, out: .006 })); r.add(cyl(.2, .2, .27, '#9AA0A8', 0, 0, 0, { rot: [0, 0, PI / 2], seg: 12 })); R.push(r); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return { g, caixa, L, rodas: R, abreTraseira: (u) => portas.forEach(([p, s]) => { p.rotation.y = -s * u * 1.9; }), roda: (d) => R.forEach((r) => { r.rotation.x = d / .36; }) };
}
/** Etiqueta "FÊNIX — NÃO ABRIR" (papel amarelado, letra à mão) — sempre a mesma. */
export const etiquetaFenix = (w = .3) => placa(w, w * .5, (x, W, H) => { x.fillStyle = '#F2E2A8'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(120,90,40,.15)'; for (let i = 0; i < 40; i++) x.fillRect((i * 37) % W, (i * 53) % H, 14, 3);
  x.save(); x.translate(W / 2, H / 2); x.rotate(-.04); T(x, 'FÊNIX', 0, -H * .14, H * .34, '#B0201A', 700, 'center', 'Caveat'); T(x, 'NÃO ABRIR', 0, H * .24, H * .24, '#2A2A30', 700, 'center', 'Caveat'); x.restore(); x.strokeStyle = '#B0201A'; x.lineWidth = 4; x.beginPath(); x.moveTo(W * .2, H * .44); x.lineTo(W * .8, H * .42); x.stroke(); });
/** Frasco de vidro com líquido âmbar brilhante. */
export function frasco(h = .11) { const g = new THREE.Group(); const vid = new THREE.MeshToonMaterial({ color: '#E8F4FF', transparent: true, opacity: .18, depthWrite: false }); g.add(tm(new THREE.CylinderGeometry(h * .22, h * .22, h, 12), vid, { pos: [0, h / 2, 0], shadow: false }));
  const liq = cyl(h * .19, h * .19, h * .7, '#FFB020', 0, h * .38, 0, { seg: 12 }); liq.material = new THREE.MeshBasicMaterial({ color: '#FF9A10', toneMapped: false }); liq.material.emissiveIntensity = 1; g.add(liq); g.add(cyl(h * .14, h * .14, h * .14, '#2A2A30', 0, h * 1.04, 0, { seg: 10 })); const gl = sprite('#FFB020', h * 1.6, .22); gl.position.y = h * .4; g.add(gl); g.liq = liq; return g; }
/** Freezer portátil metálico com visor "-80°C", tampa que abre (F.abre(u)) e 12 frascos dentro (F.frascos). Etiqueta na tampa. */
export function freezer() { const g = new THREE.Group(); const W = .6, H = .42, D = .4; const MET = '#7E8A9A', e = .03;
  g.add(rb(W, e, D, MET, 0, e / 2, 0, { r: .01 })); for (const s of [-1, 1]) { g.add(rb(e, H, D, MET, s * (W / 2 - e / 2), H / 2, 0, { out: .006, r: .01 })); g.add(rb(W, H, e, MET, 0, H / 2, s * (D / 2 - e / 2), { out: .006, r: .01 })); }
  g.add(bx(W - 2 * e, .02, D - 2 * e, '#2A3440', 0, H - .2, 0));
  for (const s of [-1, 1]) g.add(bx(.04, .06, .2, '#6A7078', s * (W / 2 + .02), H * .7, 0));
  const vis = placa(.16, .06, (x, w, h) => { x.fillStyle = '#041014'; x.fillRect(0, 0, w, h); T(x, '-80°C', w / 2, h / 2 + 2, h * .7, '#5AF0FF', 700, 'center', "'IBM Plex Mono'"); }, true); vis.position.set(.16, H * .55, D / 2 + .005); g.add(vis);
  const tampa = new THREE.Group(); tampa.position.set(0, H, -D / 2); g.add(tampa); tampa.add(rb(W + .02, .06, D + .02, '#8A96A6', 0, .03, D / 2, { out: .008, r: .02 })); const et = etiquetaFenix(.24); et.position.set(0, .062, D / 2); et.rotation.x = -PI / 2; tampa.add(et);
  const frascos = []; for (let i = 0; i < 12; i++) { const f = frasco(.12); f.position.set(-.22 + (i % 6) * .088, H - .19, -.07 + Math.floor(i / 6) * .14); g.add(f); frascos.push(f); }
  const gelo = sprite('#9CE8FF', .5, .3); gelo.position.set(0, H + .08, 0); g.add(gelo);
  return { g, tampa, frascos, gelo, et, abre: (u) => { tampa.rotation.x = -u * 1.7; } };
}
/** Helicóptero escuro (frente +z). H.upd(t) gira as hélices. */
export function helicoptero(cor = '#1E2430') { const g = new THREE.Group(); const corpo = sph(1.1, cor, 0, 1.6, .4, { seg: 20, out: .012 }); corpo.scale.set(1, .85, 1.5); g.add(corpo);
  const vid = tm(new THREE.SphereGeometry(1.0, 18, 10, -PI * .45, PI * .9, PI * .2, PI * .35), new THREE.MeshToonMaterial({ color: '#4A6A8A', transparent: true, opacity: .8 }), { pos: [0, 1.7, .75] }); g.add(vid);
  g.add(cyl(.18, .3, 3.6, cor, 0, 1.8, -2.4, { rot: [PI / 2, 0, 0], seg: 10, out: .008 })); g.add(bx(.08, .9, .5, cor, 0, 2.2, -4.1)); for (const s of [-1, 1]) { g.add(bx(.08, .08, 2.6, '#3A3E48', s * .8, .12, .3)); g.add(bx(.06, .5, .06, '#3A3E48', s * .8, .4, 1)); g.add(bx(.06, .5, .06, '#3A3E48', s * .8, .4, -.5)); }
  const fx = bx(1.4, .05, .3, '#D8B040', 0, 1.55, 1.2); g.add(fx); const rot = new THREE.Group(); rot.position.set(0, 2.75, .2); g.add(rot); rot.add(cyl(.12, .12, .3, '#2A2A30', 0, -.1, 0, { seg: 8 }));
  for (let i = 0; i < 4; i++) { const p = bx(5.2, .03, .24, '#14161C', 2.6, 0, 0); const h = new THREE.Group(); h.rotation.y = i * PI / 2; h.add(p); rot.add(h); }
  const cau = new THREE.Group(); cau.position.set(.12, 2.2, -4.1); g.add(cau); for (let i = 0; i < 2; i++) { const p = bx(.03, 1.1, .12, '#14161C', 0, 0, 0); p.rotation.x = i * PI / 2; cau.add(p); }
  const lz = sprite('#FF2A2A', .4, .9); lz.position.set(0, 2.7, -4.1); g.add(lz); g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return { g, upd(t) { rot.rotation.y = t * 22; cau.rotation.x = t * 30; lz.material.opacity = Math.sin(t * 6) > 0 ? .9 : .1; } };
}

// ============================================================= IML (ciano frio, branco hospitalar, luz verde-água)
/** Sala de gavetas refrigeradas: parede de gavetas em z = -2.2 (3 x 3), a gaveta do Guilherme é a do meio de baixo (S.gaveta, abre S.puxa(u)).
 *  Maca de metal em (0.6, 0, 0.3), bandeja de instrumentos (S.bandeja) em (-1.1, 0, .6), relógio "11:50" na parede da esquerda. */
export function iml(c, o = {}) {
  c.add(new THREE.AmbientLight('#A8F0F0', .45)); c.add(new THREE.HemisphereLight('#C8FFF4', '#2A4A4A', .55));
  const g = new THREE.Group(); c.add(g); const W = 6, D = 5, H = 2.9; caixaSala(g, W, D, H, ['granilite', '#C8D8D4', '#9AB0AC'], '#D8EEEA', { frente: false, rodape: '#6A8A88', teto: '#E8F4F2' });
  for (const z of [-1.2, 1]) { const l = bx(1.2, .04, .2, '#F4FFFC', 0, H - .02, z); l.material = emis('#E8FFF8', 2); g.add(l); const pl = new THREE.PointLight('#B8FFF0', 12, 7, 1.3); pl.position.set(0, H - .2, z); g.add(pl); }
  // parede de gavetas inox
  const inox = '#B8C4CC'; const gav = []; for (let r = 0; r < 3; r++) for (let cc = 0; cc < 3; cc++) { const x = -1.2 + cc * 1.2, y = .45 + r * .75; const fr = rb(1.1, .66, .06, inox, x, y, -D / 2 + .05, { out: .006, r: .02 }); g.add(fr);
    const p = new THREE.Group(); p.position.set(x, y, -D / 2 + .09); g.add(p); p.add(rb(1.0, .58, .04, '#D0D8DE', 0, 0, 0, { out: .005, r: .02 })); p.add(bx(.3, .04, .05, '#6A7078', 0, .14, .04)); p.add(placa(.2, .08, (xx, w, h) => { xx.fillStyle = '#F4F4F0'; xx.fillRect(0, 0, w, h); T(xx, `${r * 3 + cc + 1}`, w / 2, h / 2, h * .7, '#2A2A30'); }));
    p.children.at(-1).position.set(0, -.12, .03); gav.push(p); }
  const gaveta = gav[1]; const bandejaG = new THREE.Group(); gaveta.add(bandejaG); bandejaG.add(bx(.9, .03, 2.0, '#C8D0D6', 0, -.22, -1.0));
  const saco = rb(.55, .3, 1.75, '#141418', 0, -.05, -1.0, { r: .14, out: .006 }); bandejaG.add(saco); bandejaG.visible = false;
  // maca e bandeja de instrumentos
  const maca = new THREE.Group(); at(maca, .6, 0, .3, PI / 2); g.add(maca); maca.add(rb(.75, .06, 1.95, '#C8D0D6', 0, .82, 0, { r: .03, out: .005 })); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) maca.add(cyl(.025, .025, .8, '#8A9098', a * .3, .4, b * .85, { seg: 6 }));
  const bandeja = new THREE.Group(); at(bandeja, -1.6, 0, .9); g.add(bandeja); bandeja.add(rb(.6, .03, .4, '#C8D0D6', 0, .9, 0, { r: .01 })); bandeja.add(cyl(.02, .02, .9, '#8A9098', 0, .45, 0, { seg: 6 }));
  const inst = []; for (let i = 0; i < 6; i++) { const m = bx(.02, .008, .16, '#E8ECF0', -.2 + i * .08, .92, 0); bandeja.add(m); inst.push(m); }
  const rel = M.relogio({ vivos: [], h: 11.83 }, .2); at(rel, -W / 2 + .03, 2.1, -.6, PI / 2); g.add(rel);
  const relD = placa(.7, .25, (x, w, h) => { x.fillStyle = '#081414'; x.fillRect(0, 0, w, h); T(x, o.hora || '11:50', w / 2, h / 2 + 3, h * .75, '#5AF0D8', 700, 'center', "'IBM Plex Mono'"); }, true); relD.position.set(-W / 2 + .03, 2.5, .8); relD.rotation.y = PI / 2; g.add(relD);
  // pia, armário, porta
  const pia = M.pia(true); at(pia, W / 2 - .35, 0, 1.2, -PI / 2); g.add(pia); g.add(rb(.05, 2.1, 1, '#6A9A98', W / 2 - .02, 1.05, -.8, { r: .02 }));
  return { g, gaveta, saco, bandejaG, maca, bandeja, inst, W, D, H, puxa: (u) => { gaveta.position.z = -D / 2 + .09 + u * 1.9; bandejaG.visible = u > .02; } };
}
/** Corredor do IML com a máquina de lanches (S.maquina, solta barras com S.barra[i]) e espelho do banheiro / raio-X na parede.
 *  Recepção com TV alta (S.tv, desenhada por o.tv). Porta dos fundos em x = +4 (S.portaF(u)). */
export function corredorIml(c, o = {}) {
  c.add(new THREE.AmbientLight('#A8F0F0', .5)); c.add(new THREE.HemisphereLight('#D8FFF4', '#2A4A4A', .5));
  const g = new THREE.Group(); c.add(g); const W = 9, D = 3, H = 2.8; caixaSala(g, W, D, H, ['granilite', '#D4E2DE', '#A8BCB8'], '#E0F0EC', { frente: false, rodape: '#5A8A88', teto: '#EEF8F6' });
  for (let x = -3; x <= 3; x += 2) { const l = bx(1, .04, .2, '#F4FFFC', x, H - .02, 0); l.material = emis('#E8FFF8', 2); g.add(l); }
  const pl = new THREE.PointLight('#C8FFF2', 16, 9, 1.2); pl.position.set(0, H - .3, .3); g.add(pl);
  g.add(bx(W, .5, .02, '#7EC8C0', 0, .9, -D / 2 + .01));
  // máquina de lanches
  const maquina = new THREE.Group(); at(maquina, -2.6, 0, -D / 2 + .45); g.add(maquina); maquina.add(rb(1, 1.9, .8, '#2A6AD8', 0, .95, 0, { out: .01, r: .04 }));
  const vit = placa(.62, 1.2, (x, w, h) => { x.fillStyle = '#E8F4FF'; x.fillRect(0, 0, w, h); const cs = ['#F2C230', '#E2443A', '#58B26A', '#E57AA0', '#FF8A2A']; for (let r = 0; r < 5; r++) for (let cc = 0; cc < 4; cc++) { x.fillStyle = cs[(r + cc) % 5]; x.fillRect(12 + cc * (w - 24) / 4, 14 + r * (h - 28) / 5, (w - 24) / 4 - 10, (h - 28) / 5 - 22); x.fillStyle = '#8A9098'; x.fillRect(8, 14 + r * (h - 28) / 5 + (h - 28) / 5 - 16, w - 16, 4); } }, true);
  vit.position.set(-.1, 1.2, .405); maquina.add(vit); maquina.add(bx(.2, .5, .02, '#1A1A20', .38, 1.2, .405)); const bocal = bx(.6, .2, .02, '#14161C', -.1, .3, .41); maquina.add(bocal);
  const barras = []; for (let i = 0; i < 4; i++) { const b = rb(.16, .04, .06, ['#F2C230', '#E2443A', '#58B26A', '#FF8A2A'][i], 0, 0, 0, { r: .01 }); b.visible = false; g.add(b); barras.push(b); }
  // raio-X iluminado na parede
  const rx = placa(1.1, .8, (x, w, h) => { x.fillStyle = '#0A1A24'; x.fillRect(0, 0, w, h); x.strokeStyle = '#C8F0FF'; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); x.moveTo(w * .5, h * .06); x.lineTo(w * .48, h * .94); x.stroke(); x.lineWidth = 6; x.strokeStyle = 'rgba(200,240,255,.5)'; x.beginPath(); x.moveTo(w * .44, h * .06); x.lineTo(w * .42, h * .94); x.stroke(); }, true);
  rx.position.set(.6, 1.5, -D / 2 + .02); g.add(rx); g.add(rb(1.2, .9, .04, '#E8ECF0', .6, 1.5, -D / 2 + .005, { r: .02 }));
  // espelho do banheiro (porta lateral à direita)
  const esp = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1), new THREE.MeshStandardMaterial({ color: '#C8E8F0', roughness: .05, metalness: .9 })); esp.position.set(2.4, 1.5, -D / 2 + .02); g.add(esp); g.add(rb(.9, 1.1, .03, '#E8ECF0', 2.4, 1.5, -D / 2 + .008, { r: .02 }));
  // porta dos fundos (saída), placa verde
  const portaF = new THREE.Group(); at(portaF, W / 2 - .02, 0, 0, -PI / 2); g.add(portaF); const folha = new THREE.Group(); folha.position.set(-.5, 0, 0); portaF.add(folha); folha.add(rb(1, 2.1, .05, '#8AA8A8', .5, 1.05, 0, { out: .008, r: .02 })); folha.add(bx(.3, .04, .06, '#C8CCD4', .85, 1.05, .04));
  const saida = placa(.5, .2, (x, w, h) => { x.fillStyle = '#1EA84A'; x.fillRect(0, 0, w, h); T(x, 'SAÍDA', w / 2, h / 2 + 2, h * .62, '#FFFFFF'); }, true); saida.position.set(0, 2.35, .03); portaF.add(saida);
  const luzF = new THREE.SpotLight('#FFF4D8', 0, 8, .6, .5, 1); luzF.position.set(W / 2 + 1, 1.8, 0); luzF.target.position.set(0, 0, 0); g.add(luzF, luzF.target);
  // recepção: balcão + TV alta + cadeiras
  const tv = telaViva(1.2, .68, o.tv || ((x, w, h) => { x.fillStyle = '#123'; x.fillRect(0, 0, w, h); }), 512); tv.position.set(-.6, 2.1, -D / 2 + .08); g.add(tv); g.add(rb(1.28, .76, .06, '#141416', -.6, 2.1, -D / 2 + .04, { r: .02 }));
  for (let i = 0; i < 3; i++) { const cd = M.cadeiraPlastica('#5AA8D8'); at(cd, -1.4 + i * .6, 0, -.7, 0); g.add(cd); }
  return { g, maquina, barras, bocal, esp, rx, tv, W, D, H, portaF: (u) => { folha.rotation.y = u * 1.4; luzF.intensity = u * 30; }, upd(t) { tv.upd(t); } };
}

// ============================================================= RUA AO ENTARDECER + BARRACA DE CACHORRO-QUENTE
/** Calçada (meio-fio em z = 0, rua para +z), céu roxo e laranja, barraca com lâmpada em (-1.4, 0, -.9), postes, prédios com letreiros coloridos.
 *  Avenida de 4 faixas de z = 0.3 a z = 14 (carros andam no eixo x). */
export function ruaEntardecer(c, o = {}) {
  ceu(c, [[0, '#1A0E3A'], [.4, '#6A2A8A'], [.48, '#E85A6A'], [.52, '#FFA850'], [.56, '#FFD890'], [1, '#2A1A2A']], 400); c.fog = new THREE.Fog('#6A3A6A', 40, 200);
  c.add(new THREE.HemisphereLight('#FFB8A0', '#3A2040', .7)); c.add(new THREE.AmbientLight('#8A5AA0', .25)); const sol = new THREE.DirectionalLight('#FF9A5A', 1.4); sol.position.set(40, 14, -30); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 120 }); c.add(sol);
  const g = new THREE.Group(); c.add(g); g.add(plano(200, 40, toonTex(rep(asfalto(), 40, 8)), 0, 0, 7, -PI / 2)); for (let x = -100; x < 100; x += 6) for (const z of [3.8, 7.3, 10.8]) g.add(plano(2.4, .14, basic(z === 7.3 ? '#F2C230' : '#F4F1EA'), x, .004, z, -PI / 2));
  g.add(plano(200, 6, toonTex(rep(calcada(), 60, 2)), 0, .12, -3, -PI / 2)); g.add(bx(200, .14, .2, '#B8B4AC', 0, .07, 0)); g.add(plano(200, 4, toonTex(rep(calcada(), 60, 2)), 0, .12, 16, -PI / 2));
  const R = rnd(55); const letr = ['#FF2A6A', '#2AE8FF', '#FFD02A', '#7AFF4A', '#FF8A2A'];
  for (let i = 0; i < 16; i++) { const x = -60 + i * 8, h = 6 + R() * 10; const cor = ['#E8B8A0', '#C8D8E8', '#F2D8A8', '#D8C0E0', '#B8E0C8'][i % 5]; g.add(rb(7.6, h, 6, cor, x, h / 2, -9, { out: .02 }));
    for (let r = 0; r < Math.floor(h / 2.5); r++) for (let j = 0; j < 3; j++) { const jn = bx(1.2, 1, .05, R() > .5 ? '#FFE0A0' : '#4A5A70', x - 2.4 + j * 2.4, 2.4 + r * 2.5, -5.97); if (jn.material.color.getHexString() === 'ffe0a0') jn.material = emis('#FFD890', .9); g.add(jn); }
    const lt = bx(4, .7, .1, letr[i % 5], x, 3.2, -5.9); lt.material = emis(letr[i % 5], 1.8); g.add(lt); g.add(rb(7.6, 3, .2, '#3A3A44', x, 1.5, -5.95)); }
  for (let x = -60; x < 70; x += 14) { const p = new THREE.Group(); at(p, x, 0, -.5); g.add(p); p.add(cyl(.08, .1, 6, '#5A5E66', 0, 3, 0, { seg: 8 })); p.add(bx(1.4, .1, .14, '#5A5E66', 0, 6, .6)); const l = sprite('#FFD080', 1.2, .9); l.position.set(0, 5.9, 1.2); p.add(l); }
  // barraca de cachorro-quente
  const bar = new THREE.Group(); at(bar, -1.4, .12, -1.1); g.add(bar); bar.add(rb(1.6, .9, .8, '#E8E4DC', 0, .45, 0, { out: .01, r: .03 })); bar.add(rb(1.64, .05, .84, '#B8BCC4', 0, .92, 0));
  bar.add(rb(1.5, .5, .04, '#D42A22', 0, .5, .41, { r: .02 })); const fx = placa(1.2, .3, (x, w, h) => { x.fillStyle = '#FFD02A'; x.fillRect(0, 0, w, h); T(x, 'CACHORRO-QUENTE', w / 2, h / 2 + 2, h * .5, '#B0201A'); }); fx.position.set(0, .55, .43); bar.add(fx);
  for (const s of [-1, 1]) bar.add(cyl(.025, .025, 1.3, '#8A9098', s * .75, 1.55, -.3, { seg: 6 })); const tol = rb(1.9, .06, 1.2, '#E8302A', 0, 2.2, 0, { out: .008 }); bar.add(tol); for (let i = 0; i < 6; i++) bar.add(bx(.32, .06, 1.22, i % 2 ? '#F4F1EA' : '#E8302A', -.8 + i * .32, 2.21, 0));
  const lamp = sph(.07, '#FFF0C0', 0, 2.05, 0, { seg: 10 }); lamp.material = emis('#FFE8A0', 2.5); bar.add(lamp); const ll = new THREE.PointLight('#FFD890', 10, 5, 1.4); ll.position.set(0, 2, .3); bar.add(ll); const glL = sprite('#FFE0A0', .6, .8); glL.position.set(0, 2.05, 0); bar.add(glL);
  for (let i = 0; i < 5; i++) bar.add(cyl(.02, .02, .2, '#C8602A', -.4 + i * .1, .96, .1, { rot: [0, 0, PI / 2], seg: 6 }));
  return { g, barraca: bar, sol };
}

// ============================================================= CARRO DA MAJOR POR DENTRO (luzes da cidade passando)
/** Sedan com interior em (0,0,0), frente +z. As luzes da cidade passam (faixas coloridas correndo pelo vidro).
 *  S.luzes(t, v) — v = velocidade. Motorista no banco esquerdo (x = +.42), passageiro (x = -.42). */
export function carroDentro(c, o = {}) {
  c.add(new THREE.AmbientLight('#4A3A6A', .35)); c.add(new THREE.HemisphereLight('#6A5AA0', '#0A0A10', .3)); c.background = new THREE.Color('#0A0814');
  const car = sedan({ cor: '#1E2230', interior: true, placa: 'PQR 7G21' }); c.add(car.g);
  const g = new THREE.Group(); c.add(g); const cores = ['#FF2AD0', '#2AE8FF', '#FF9A2A', '#FFE07A', '#FF3A5A', '#7A8AFF'];
  const L = []; for (let i = 0; i < 10; i++) { const l = new THREE.PointLight(cores[i % 6], 0, 4, 1.5); g.add(l); L.push(l); }
  const pred = []; for (let i = 0; i < 24; i++) { const s = i % 2 ? 1 : -1; const tx = fachadaNoite(i + 120, 6, 10, { aceso: .5 }); const m = new THREE.Mesh(new THREE.BoxGeometry(6, 14, 6), toonTex(tx, { emissive: '#FFFFFF', emissiveMap: tx, emissiveIntensity: .6 })); m.position.set(s * (7 + (i % 3)), 7, 0); g.add(m); pred.push(m);
    const ne = bx(.2, 6, .2, cores[i % 6], s * (3.9 + (i % 3)), 4, 0); ne.material = emis(cores[i % 6], 2.5); g.add(ne); pred.push(ne); }
  g.add(plano(40, 400, toon('#14141C'), 0, 0, 0, -PI / 2));
  return { g, car, luzes(t, v = 14) { pred.forEach((m, i) => { const z0 = (Math.floor(i / 2) * 9); m.position.z = ((z0 - t * v) % 108 + 108) % 108 - 60; });
    L.forEach((l, i) => { const ph = ((t * v * .12 + i * .37) % 1); l.position.set(i % 2 ? 1.6 : -1.6, 1.4, 3 - ph * 7); l.intensity = Math.sin(ph * PI) * 3.2; }); } };
}

// ============================================================= SHOPPING: PRAÇA DE ALIMENTAÇÃO (explosão de cores)
/** Praça de alimentação 20 x 16: lanchonetes com letreiros neon no fundo (z = -7), mesas coloridas, TVs nas colunas (S.tvs, desenho por S.canal(fn)).
 *  Mesa do Guilherme em (0, 0, 0). Porta giratória em (0,0,7.6) (S.giro). */
export function shopping(c, o = {}) {
  c.add(new THREE.AmbientLight('#FFF0E0', .3)); c.add(new THREE.HemisphereLight('#FFF4E8', '#5A4A6A', .4));
  const g = new THREE.Group(); c.add(g); const W = 22, D = 16, H = 6;
  caixaSala(g, W, D, H, ['granilite', '#E8E2DA', '#C8C0B6'], '#F2ECE4', { frente: false, rodape: '#8A7A6A', teto: '#F8F4EE', ladrilho: 1.6 });
  for (let x = -8; x <= 8; x += 4) for (let z = -5; z <= 5; z += 5) { const l = cyl(.4, .4, .05, '#FFF8E8', x, H - .03, z, { seg: 16 }); l.material = emis('#FFF4D8', 2); g.add(l); }
  for (const [x, z] of [[-6, -2], [6, -2], [0, 3]]) { const pl = new THREE.PointLight('#FFF0D8', 16, 16, 1.2); pl.position.set(x, H - .6, z); g.add(pl); }
  // lanchonetes (genéricas)
  const lojas = [['PASTEL', '#FF3A5A'], ['BURGER', '#FFB02A'], ['SUCOS', '#3AE07A'], ['SUSHI', '#2AC8FF'], ['PIZZA', '#FF6A2A'], ['AÇAÍ', '#B85AFF']];
  lojas.forEach(([nome, cor], i) => { const x = -W / 2 + 1.9 + i * 3.6; g.add(rb(3.3, 2.6, .8, '#F4F1EA', x, 1.3, -D / 2 + .5, { out: .01 })); g.add(rb(3.3, .2, 1, cor, x, 1.05, -D / 2 + .9));
    const lt = placa(3, .8, (xx, w, h) => { xx.fillStyle = '#14101C'; xx.fillRect(0, 0, w, h); xx.shadowColor = cor; xx.shadowBlur = 30; T(xx, nome, w / 2, h / 2 + 4, h * .62, cor); xx.shadowBlur = 0; }, true); lt.position.set(x, 3.2, -D / 2 + .92); g.add(lt);
    const gl = new THREE.PointLight(cor, 10, 5, 1.6); gl.position.set(x, 3, -D / 2 + 1.6); g.add(gl); g.add(rb(3.1, 1.3, .05, '#2A2A30', x, 2.1, -D / 2 + .9)); });
  // mesas coloridas com cadeiras
  const mesas = []; const cm = ['#FF5A6A', '#FFC23A', '#3AC8FF', '#6AE07A', '#B87AFF'];
  for (let r = 0; r < 3; r++) for (let cc = 0; cc < 5; cc++) { const x = -7 + cc * 3.5, z = -3.5 + r * 3.2; if (Math.abs(x) < .1 && Math.abs(z + .3) < .4) continue; const ms = new THREE.Group(); at(ms, x, 0, z); g.add(ms);
    ms.add(cyl(.5, .5, .04, cm[(r + cc) % 5], 0, .74, 0, { seg: 20, out: .006 })); ms.add(cyl(.04, .04, .72, '#5A5E66', 0, .36, 0, { seg: 6 })); for (let k = 0; k < 4; k++) { const cd = M.cadeiraPlastica(cm[(r + cc + k + 1) % 5]); const a = k * PI / 2; at(cd, Math.sin(a) * .75, 0, Math.cos(a) * .75, a + PI); ms.add(cd); } mesas.push(ms); }
  const mg = new THREE.Group(); at(mg, 0, 0, -.3); g.add(mg); mg.add(cyl(.5, .5, .04, '#FF5A6A', 0, .74, 0, { seg: 20, out: .006 })); mg.add(cyl(.04, .04, .72, '#5A5E66', 0, .36, 0, { seg: 6 }));
  // colunas com TVs (todas no mesmo canal quando S.canal muda)
  let canal = o.canal || null; const tvs = [];
  for (const [x, z, ry] of [[-5.5, -1.5, 0], [5.5, -1.5, 0], [-5.5, 4, PI], [5.5, 4, PI], [-9.5, 1, PI / 2], [9.5, 1, -PI / 2], [0, -6.8, 0]]) { g.add(cyl(.35, .35, H, '#E8E2DA', x, H / 2, z, { seg: 16 }));
    const tv = telaViva(1.3, .74, (xx, w, h, t) => (canal || propaganda)(xx, w, h, t, tvs.length), 384); const dz = Math.cos(ry) * .4, dx = Math.sin(ry) * .4; tv.position.set(x + dx, 2.8, z + dz); tv.rotation.y = ry; g.add(tv); const mold = rb(1.38, .82, .05, '#141416', x + dx * .9, 2.8, z + dz * .9, { r: .02 }); mold.rotation.y = ry; g.add(mold); tvs.push(tv); }
  // vasos e balões
  for (const [x, z] of [[-9, -6], [9, -6], [-9, 6], [9, 6]]) { const p = M.vasoGrande(Math.abs(x)); at(p, x, 0, z); g.add(p); }
  // porta giratória (fundo da câmera)
  const giro = new THREE.Group(); at(giro, 0, 0, D / 2 - .1); g.add(giro); giro.add(cyl(1.3, 1.3, .08, '#8A9098', 0, 2.3, 0, { seg: 24 })); const pas = new THREE.Group(); giro.add(pas);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshToonMaterial({ color: '#BFE4FF', transparent: true, opacity: .4, side: THREE.DoubleSide })); p.position.set(.6, 1.1, 0); const h = new THREE.Group(); h.rotation.y = i * PI / 2; h.add(p); pas.add(h); }
  return { g, mesas, mesaG: mg, tvs, giro: pas, W, D, H, canal: (fn) => { canal = fn; }, upd(t) { tvs.forEach((tv) => tv.upd(t)); } };
}
/** Propaganda genérica colorida das TVs do shopping. */
export function propaganda(x, w, h, t, i = 0) { const k = Math.floor(t / 3 + i) % 3; const cores = [['#FF3A6A', '#FFD23A', 'PROMOÇÃO'], ['#2AC8FF', '#FFFFFF', 'NOVIDADES'], ['#6AE07A', '#14301A', 'LIQUIDA']][k];
  x.fillStyle = cores[0]; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.18)'; for (let j = 0; j < 6; j++) { x.beginPath(); x.arc(((t * 60 + j * 90) % (w + 80)) - 40, h * (.2 + (j % 3) * .3), 26, 0, 7); x.fill(); } T(x, cores[2], w / 2, h / 2 + 4, h * .26, cores[1]); }

// ============================================================= GALPÃO 4 (prata metálico, azul-gelo, vapor, luzes de alerta laranja)
/** Galpão 14 x 12: seis tanques prateados numerados (S.tanques[i], número pintado em amarelo; o 3 é o índice 2), cadeira da Raquel em (0,0,-1),
 *  mesa de metal do Dante em (2.4, 0, -2.6), porta de metal na frente z = +6 (S.porta(u)), número "4" amarelo pintado na parede do fundo.
 *  S.valvula (no tanque 3) gira; S.upd(t). */
export function galpao4(c, o = {}) {
  c.add(new THREE.AmbientLight('#7AA8D8', .35)); c.add(new THREE.HemisphereLight('#A8D8FF', '#141C2A', .55)); c.background = new THREE.Color('#06090F');
  const g = new THREE.Group(); c.add(g); const W = 14, D = 12, H = 7;
  const met = ctex(256, 256, (x, w, h) => { x.fillStyle = '#3A4658'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 32) { x.fillStyle = '#2E3848'; x.fillRect(i, 0, 3, h); } for (let j = 0; j < h; j += 64) { x.fillStyle = '#4A5668'; x.fillRect(0, j, w, 2); } });
  g.add(plano(W, D, toonTex(rep(ctex(128, 128, (x, w, h) => { x.fillStyle = '#4A525E'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3A424E'; x.lineWidth = 2; x.strokeRect(0, 0, w, h); }), 7, 6)), 0, 0, 0, -PI / 2));
  const pm = new THREE.MeshToonMaterial({ map: rep(met, 4, 2) }); g.add(plano(W, H, pm, 0, H / 2, -D / 2)); for (const s of [-1, 1]) g.add(plano(D, H, pm, s * W / 2, H / 2, 0, 0, -s * PI / 2)); g.add(plano(W, H, pm, 0, H / 2, D / 2, 0, PI)); g.add(plano(W, D, toon('#1E2632'), 0, H, 0, PI / 2));
  for (let x = -6; x <= 6; x += 3) g.add(bx(.2, .3, D, '#2A323E', x, H - .2, 0));
  const n4 = placa(2.4, 3, (x, w, h) => { T(x, '4', w / 2, h / 2 + 10, h * .9, '#FFC81E'); }); n4.position.set(-4.5, 3.6, -D / 2 + .03); g.add(n4);
  // tanques: 3 de cada lado
  const tanques = []; const pos = [[-4.2, -3.2], [-4.2, 0], [-4.2, 3.2], [4.2, -3.2], [4.2, 0], [4.2, 3.2]];
  pos.forEach(([x, z], i) => { const tq = new THREE.Group(); at(tq, x, 0, z); g.add(tq); tq.add(cyl(1.05, 1.05, 4.2, '#C8D0DA', 0, 2.3, 0, { seg: 28, out: .012 })); tq.add(sph(1.05, '#C8D0DA', 0, 4.4, 0, { seg: 24 })); tq.children.at(-1).scale.y = .4;
    tq.add(cyl(1.08, 1.08, .1, '#8A96A6', 0, 1.0, 0, { seg: 28 })); tq.add(cyl(1.08, 1.08, .1, '#8A96A6', 0, 3.6, 0, { seg: 28 })); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; tq.add(cyl(.06, .06, .3, '#5A6678', Math.cos(a) * .8, .15, Math.sin(a) * .8, { seg: 6 })); }
    const lado = x < 0 ? 1 : -1; const num = placa(.9, .9, (xx, w, h) => { T(xx, `${i < 3 ? i + 1 : i + 1}`, w / 2, h / 2 + 6, h * .85, '#FFC81E'); }); num.position.set(lado * 1.06, 2.4, 0); num.rotation.y = lado * PI / 2; tq.add(num);
    const gel = sprite('#C8F0FF', 1.6, .18); gel.position.set(0, .3, 0); tq.add(gel); tq.gel = gel; tanques.push(tq); });
  // válvula vermelha + manômetro no tanque 3 (lado de dentro)
  const t3 = tanques[2]; const vg = new THREE.Group(); vg.position.set(1.1, 1.4, .3); vg.rotation.y = PI / 2; t3.add(vg); vg.add(cyl(.05, .05, .3, '#6A7078', 0, 0, -.12, { rot: [PI / 2, 0, 0], seg: 8 }));
  const valvula = new THREE.Group(); vg.add(valvula); valvula.add(tm(new THREE.TorusGeometry(.14, .025, 8, 20), toon('#D82A22'))); for (let k = 0; k < 3; k++) { const r = bx(.02, .26, .02, '#D82A22', 0, 0, 0); r.rotation.z = k * PI / 3; valvula.add(r); }
  const mano = new THREE.Group(); mano.position.set(1.1, 1.85, -.25); mano.rotation.y = PI / 2; t3.add(mano); mano.add(cyl(.12, .12, .05, '#E8ECF0', 0, 0, 0, { rot: [PI / 2, 0, 0], seg: 18, out: .004 }));
  const mf = placa(.2, .2, (x, w, h) => { x.fillStyle = '#F4F4F0'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill(); x.strokeStyle = '#2A2A30'; x.lineWidth = 3; for (let k = 0; k < 9; k++) { const a = PI * .75 + k * PI * 1.5 / 8; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * w * .36, h / 2 + Math.sin(a) * h * .36); x.lineTo(w / 2 + Math.cos(a) * w * .44, h / 2 + Math.sin(a) * h * .44); x.stroke(); } x.strokeStyle = '#E82A2A'; x.lineWidth = 8; x.beginPath(); x.arc(w / 2, h / 2, w * .4, PI * .1, PI * .25); x.stroke(); }); mf.position.z = .03; mano.add(mf);
  const ponteiro = bx(.006, .08, .004, '#E82A2A', 0, .03, .035); const pg = new THREE.Group(); pg.position.z = .0; pg.add(ponteiro); mano.add(pg);
  // cadeira, cordas, mesa do Dante com pedra de amolar
  const cadeira = M.cadeira('#5A5E66'); at(cadeira, 0, 0, -1, 0); g.add(cadeira); const cordas = []; for (const y of [.55, .95]) { const cd = tm(new THREE.TorusGeometry(.28, .025, 6, 18), toon('#B89A6A'), { pos: [0, y, -1.05], rot: [PI / 2, 0, 0] }); g.add(cd); cordas.push(cd); }
  const mesa = new THREE.Group(); at(mesa, 2.2, 0, -2.6, -.4); g.add(mesa); mesa.add(rb(1.6, .06, .8, '#8A96A6', 0, .78, 0, { out: .008 })); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesa.add(bx(.05, .76, .05, '#5A6678', a * .74, .38, b * .34));
  mesa.add(rb(.22, .05, .07, '#6A6A66', .3, .83, .1)); const tubo = new THREE.Group(); at(tubo, -.4, .81, .15); mesa.add(tubo); tubo.add(cyl(.025, .025, .14, '#E8F4FF', 0, .07, 0, { seg: 8 }));
  // porta de metal (2 folhas) e luzes de alerta laranja
  const porta = new THREE.Group(); at(porta, 0, 0, D / 2 - .05); g.add(porta); const fol = [rb(1.4, 3, .08, '#4A5668', -.7, 1.5, 0, { out: .01 }), rb(1.4, 3, .08, '#4A5668', .7, 1.5, 0, { out: .01 })]; fol.forEach((f) => porta.add(f));
  const fora = new THREE.SpotLight('#8AC8FF', 0, 14, .5, .5, 1); fora.position.set(0, 2.5, D / 2 + 2); fora.target.position.set(0, 0, 0); g.add(fora, fora.target);
  const alerta = []; for (const [x, z] of [[-6.8, -4], [6.8, -4], [-6.8, 3], [6.8, 3]]) { const a = giroflex('#FF8A1A', 20, 12); at(a, x, 5.2, z); a.rotation.z = x < 0 ? -PI / 2 : PI / 2; g.add(a); alerta.push(a); }
  const azul = new THREE.SpotLight('#B8E0FF', 13, 16, .7, .6, 1.1); azul.position.set(0, H - .3, 0); azul.target.position.set(0, 0, -1); g.add(azul, azul.target);
  for (const [x, z] of [[-3, 0], [3, 0]]) { const pl = new THREE.PointLight('#9CD0FF', 8, 10, 1.4); pl.position.set(x, 4, z); g.add(pl); }
  // vapor rasteiro (sprites)
  const vap = []; const R = rnd(77); for (let i = 0; i < 40; i++) { const s = sprite('#E0F4FF', 1.4 + R() * 1.6, .1 + R() * .08, false); s.position.set((R() - .5) * 12, .15 + R() * .3, (R() - .5) * 10); g.add(s); vap.push([s, R() * 6.28, s.position.x]); }
  return { g, tanques, t3, valvula, ponteiro: pg, cadeira, cordas, mesa, tubo, porta, W, D, H, n4,
    porta: (u) => { fol[0].position.x = -.7 - u * 1.4; fol[1].position.x = .7 + u * 1.4; fora.intensity = u * 40; },
    upd(t, al = 1) { alerta.forEach((a, i) => a.upd(t + i * .7, al)); vap.forEach(([s, ph, x0]) => { s.position.x = x0 + Math.sin(t * .3 + ph) * .6; }); } };
}

// ============================================================= SUBSOLO (tanque solitário), ENFERMARIA, ESTACIONAMENTO
/** Sala escura no fundo do poço com um tanque de aço sozinho em (0,0,0), luz azul, etiqueta Fênix na porta do tanque (S.et). Poço do elevador acima (S.elev). */
export function subsolo(c, o = {}) {
  c.add(new THREE.AmbientLight('#2A4A7A', .3)); c.background = new THREE.Color('#020408'); const g = new THREE.Group(); c.add(g);
  caixaSala(g, 7, 7, 4, ['granilite', '#2A3040', '#1A2030'], '#1E2636', { frente: false, rodape: '#0A0E18', teto: '#0A0E18' });
  const tq = new THREE.Group(); g.add(tq); tq.add(cyl(.9, .9, 2.6, '#8A96A8', 0, 1.4, 0, { seg: 28, out: .012 })); tq.add(sph(.9, '#8A96A8', 0, 2.7, 0, { seg: 24 })); tq.children.at(-1).scale.y = .35;
  const port = rb(.8, 1.4, .08, '#6A7688', 0, 1.4, .88, { out: .008, r: .06 }); tq.add(port); const jan = cyl(.18, .18, .02, '#9CE8FF', 0, 1.8, .93, { rot: [PI / 2, 0, 0], seg: 20 }); jan.material = emis('#7AD8FF', 1.5); tq.add(jan);
  const et = etiquetaFenix(.36); et.position.set(0, 1.3, .935); tq.add(et);
  const az = new THREE.SpotLight('#5AB0FF', 30, 9, .5, .6, 1.2); az.position.set(0, 3.9, 1.5); az.target.position.set(0, 1, 0); g.add(az, az.target); const gl = sprite('#7AC8FF', 3, .25); gl.position.set(0, 1.4, 0); g.add(gl);
  const elev = new THREE.Group(); at(elev, 0, 0, 2.6); g.add(elev); elev.add(rb(1.6, 2.4, .1, '#4A5466', 0, 1.2, 0, { out: .008 }));
  const vap = []; for (let i = 0; i < 12; i++) { const s = sprite('#C8E8FF', 1 + (i % 3) * .4, .08, false); s.position.set(Math.sin(i) * 1.2, .2, Math.cos(i) * 1.2); g.add(s); vap.push(s); }
  return { g, tq, et, elev, upd(t) { vap.forEach((s, i) => { s.position.x = Math.sin(i + t * .2) * 1.3; }); } };
}
/** Enfermaria militar (luz quente): maca em (0,0,0) com cobertores térmicos prateados (S.cob), monitor com bip (S.monitor.upd). */
export function enfermaria(c, o = {}) {
  c.add(new THREE.AmbientLight('#FFE8C8', .5)); c.add(new THREE.HemisphereLight('#FFF0D8', '#4A3A2A', .55)); const g = new THREE.Group(); c.add(g);
  caixaSala(g, 6, 5, 2.8, ['granilite', '#E8E0D0', '#C8BEAA'], '#EFE6D6', { frente: false, rodape: '#8A7A5A', teto: '#F4EEE2' });
  const maca = new THREE.Group(); g.add(maca); maca.add(rb(.9, .5, 2.1, '#E8ECF0', 0, .5, 0, { r: .04, out: .006 })); maca.add(rb(.95, .8, .08, '#C8CCD4', 0, .9, -1.05, { r: .03 }));
  const cob = []; for (let i = 0; i < 6; i++) { const cb = rb(.96, .05, 1.4, i % 2 ? '#D8DCE4' : '#C8CED8', 0, .78 + i * .045, .25, { r: .02 }); cb.material = new THREE.MeshStandardMaterial({ color: '#D8DEE8', metalness: .8, roughness: .25 }); maca.add(cb); cob.push(cb); }
  const monitor = telaViva(.5, .36, (x, w, h, t) => { x.fillStyle = '#041008'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3AFF7A'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < w; i += 2) { const f = ((i / w) * 2 + t * .8) % 1; const y = f > .45 && f < .5 ? -Math.sin((f - .45) / .05 * PI) * h * .3 : 0; x.lineTo(i, h * .55 + y); } x.stroke(); T(x, '72', w * .82, h * .2, h * .2, '#3AFF7A', 800); }, 256);
  monitor.position.set(-.9, 1.5, -1.6); g.add(monitor); g.add(rb(.56, .42, .06, '#2A2A30', -.9, 1.5, -1.64, { r: .02 })); g.add(cyl(.02, .02, 1.3, '#8A9098', -.9, .65, -1.64, { seg: 6 }));
  const lamp = new THREE.PointLight('#FFD8A0', 14, 7, 1.3); lamp.position.set(0, 2.5, .3); g.add(lamp); const jan = placa(1.4, 1, (x, w, h) => { x.fillStyle = '#1A2040'; x.fillRect(0, 0, w, h); x.fillStyle = '#E8E0C8'; x.fillRect(w / 2 - 3, 0, 6, h); x.fillRect(0, h / 2 - 3, w, 6); }, true); jan.position.set(2.98, 1.6, 0); jan.rotation.y = -PI / 2; g.add(jan);
  return { g, maca, cob, monitor, upd(t) { monitor.upd(t); } };
}
/** Estacionamento do prédio ao pôr do sol (laranja e rosa): prédio residencial ao fundo, carros, folhas no chão. Heliponto improvisado no centro (0,0,0). */
export function estacionamento(c, o = {}) {
  ceu(c, o.manha ? [[0, '#3A8AE8'], [.45, '#8AC8F8'], [.55, '#E8F4FF'], [1, '#C8D8E0']] : [[0, '#2A1A4A'], [.38, '#C84A7A'], [.48, '#FF8A5A'], [.54, '#FFC890'], [1, '#3A2A3A']], 400);
  c.add(new THREE.HemisphereLight(o.manha ? '#DCEEFF' : '#FFB8A0', '#4A3040', .75)); const sol = new THREE.DirectionalLight(o.manha ? '#FFF4E0' : '#FF8A4A', o.manha ? 2 : 1.6); sol.position.set(-30, o.manha ? 40 : 10, -20); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 120 }); c.add(sol); const g = new THREE.Group(); c.add(g);
  g.add(plano(80, 80, toonTex(rep(asfalto(), 16, 16)), 0, 0, 0, -PI / 2)); for (let x = -15; x <= 15; x += 3) g.add(plano(.12, 4.6, basic('#F4F1EA'), x, .004, -9, -PI / 2));
  const H = plano(5, 5, new THREE.MeshToonMaterial({ map: ctex(256, 256, (x, w, h) => { x.strokeStyle = '#F2C230'; x.lineWidth = 14; x.beginPath(); x.arc(w / 2, h / 2, w * .42, 0, 7); x.stroke(); T(x, 'H', w / 2, h / 2 + 8, h * .5, '#F2C230'); }), transparent: true }), 0, .006, 0, -PI / 2); g.add(H);
  const pr = new THREE.Group(); at(pr, 0, 0, -22); g.add(pr); pr.add(rb(26, 18, 8, '#E8C8A8', 0, 9, 0, { out: .02 })); for (let r = 0; r < 6; r++) for (let cc = 0; cc < 8; cc++) { pr.add(bx(1.6, 1.4, .05, '#3A4A6A', -10.5 + cc * 3, 2.5 + r * 2.8, 4.03)); pr.add(bx(2.2, .1, .5, '#C8A888', -10.5 + cc * 3, 1.7 + r * 2.8, 4.2)); }
  const cs = ['#E2443A', '#3E7CC8', '#F4F1EA', '#2A2A30', '#F2C230', '#5AA84E']; const carros = []; for (let i = 0; i < 9; i++) { const car = M.carro(cs[i % 6], i); at(car, -12 + i * 3, 0, -9, PI); g.add(car); carros.push(car); }
  const folhas = []; const R = rnd(91); for (let i = 0; i < 60; i++) { const f = bx(.09, .005, .06, ['#C8742A', '#E8A83A', '#8A5A2A'][i % 3], (R() - .5) * 16, .01, (R() - .5) * 14); f.rotation.y = R() * 6; g.add(f); folhas.push([f, f.position.clone(), R() * 6]); }
  return { g, carros, folhas, sol, sopra(t, f) { folhas.forEach(([m, p0, ph]) => { const d = m.position.clone().setY(0).length(); const k = f * Math.max(0, 1 - d / 10); m.position.x = p0.x + Math.sin(t * 3 + ph) * k * 1.5 + p0.x * k * .4; m.position.z = p0.z + Math.cos(t * 2.6 + ph) * k * 1.5 + p0.z * k * .4; m.position.y = .01 + Math.abs(Math.sin(t * 4 + ph)) * k * 1.2; m.rotation.x = t * 6 * k; }); } };
}
export { moto };
