// Cenários de "E se você nunca mais envelhecesse?": estúdio Foto Lourdes, sebo, laboratório Viana, consultório,
// quarto, festa junina de 1958, praça 1964, desfile 1979, várzea 1995, incêndio 2008, casa de 1960 e o vazio.
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex, luzToon } from './motor/toon.js';
import { rng } from './motor/core.js';
import * as M from '../../../mundo/cidade/moveis.js';
import * as LJ from '../../../mundo/cidade/lojas.js';
import * as PB from '../../../mundo/cidade/publicos.js';
import * as NT from '../../../mundo/cidade/natureza.js';
import { piso as pisoTex, reboco, tijolo, terra, grama, calcada } from '../../../mundo/cidade/texturas.js';
import { ceu } from './lugares2.js';

const rep = (t, a, b) => { const n = t.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(a, b); n.needsUpdate = true; return n; };
export const plano = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; return m; };
const parede = (cor, a = 1, b = 1) => toonTex(rep(reboco(cor), a, b));
export const txt = (x, s, cx, cy, size, cor, peso = 900, al = 'center', fonte = 'Inter') => { x.fillStyle = cor; x.font = `${peso} ${size}px ${fonte}`; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };
export const CL = { acender(m, v) { m.emissiveIntensity = v; }, vivos: [], postes: [], h: 17.87, n: 0 };
/** Acerta os relógios de parede (hora decimal). */
export const horaRelogios = (h) => { CL.h = h; CL.vivos.forEach(f => f()); };
/** Céu em degradê: [topo, meio, horizonte]. */
const ceu3 = (c, [a, b, d]) => ceu(c, [[0, a], [.45, b], [.5, d], [1, d]]);
export const emis = (cor, i = 1) => new THREE.MeshToonMaterial({ color: cor, emissive: cor, emissiveIntensity: i });
/** Sala fechada simples: chão, paredes e teto. */
export function caixaSala(g, w, d, h, piso, cor, o = {}) {
  g.add(plano(w, d, toonTex(rep(pisoTex(...piso), w / 1.2, d / 1.2)), 0, 0, 0, -Math.PI / 2));
  const pm = parede(cor, w / 2, h / 2); g.add(plano(w, h, pm, 0, h / 2, -d / 2)); if (o.frente !== false) g.add(plano(w, h, pm, 0, h / 2, d / 2, 0, Math.PI));
  g.add(plano(d, h, pm, -w / 2, h / 2, 0, 0, Math.PI / 2)); g.add(plano(d, h, pm, w / 2, h / 2, 0, 0, -Math.PI / 2));
  g.add(plano(w, d, toon(o.teto || '#E8E2D6'), 0, h, 0, Math.PI / 2));
  for (const [x, z, ww, dd] of [[0, -d / 2 + .01, w, .02], [-w / 2 + .01, 0, .02, d], [w / 2 - .01, 0, .02, d]]) g.add(bx(ww, .1, dd, o.rodape || '#5A4030', x, .05, z, { shadow: false }));
}
/** Caixa de papelão com etiqueta escrita à mão. */
export function caixaPapelao(w = .42, h = .3, d = .34, etiqueta = '', seed = 0) {
  const R = rng(seed + 3); const cor = ['#C89A62', '#B8885A', '#D2A874', '#BE9060'][Math.floor(R() * 4)];
  const g = new THREE.Group(); g.add(rb(w, h, d, cor, 0, h / 2, 0, { r: .01, out: .004 })); g.add(bx(w + .002, .03, d * .12, '#D8C29A', 0, h - .015, 0, { shadow: false }));
  if (etiqueta) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w * .7, h * .42), toonTex(ctex(256, 128, (x, W, H) => { x.fillStyle = '#F4EEDC'; x.fillRect(0, 0, W, H); x.fillStyle = '#2A3A7A'; x.font = `700 ${etiqueta.length > 10 ? 30 : 40}px Caveat`; x.textAlign = 'center'; x.textBaseline = 'middle'; const L = etiqueta.split('\n'); L.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - (L.length - 1) / 2) * 38)); })));
    p.position.set(0, h * .5, d / 2 + .002); g.add(p); }
  return g;
}
/** Câmera de fole antiga em tripé de madeira. Frente = -z. */
export function cameraTripe() {
  const g = new THREE.Group(); const mad = '#8A5A34';
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + .5; const p = cyl(.018, .014, 1.45, mad, Math.cos(a) * .22, .68, Math.sin(a) * .22, { seg: 6, out: .005 }); p.rotation.set(Math.sin(a) * .16, 0, -Math.cos(a) * .16); g.add(p); }
  const cab = new THREE.Group(); cab.position.y = 1.42; g.add(cab); g.userData.cab = cab;
  cab.add(rb(.3, .28, .26, '#3A2A20', 0, 0, .12, { r: .02, out: .006 }));
  for (let i = 0; i < 5; i++) cab.add(rb(.27 - i * .03, .25 - i * .03, .05, i % 2 ? '#1E1A1E' : '#2A2228', 0, 0, -.03 - i * .045, { r: .01 }));
  cab.add(rb(.2, .2, .04, '#8A5A34', 0, 0, -.26, { r: .01, out: .004 })); cab.add(cyl(.06, .06, .09, '#C9A44A', 0, 0, -.32, { rot: [Math.PI / 2, 0, 0], seg: 18, out: .004 }));
  const lente = new THREE.Mesh(new THREE.CircleGeometry(.045, 20), new THREE.MeshBasicMaterial({ color: '#2A3A5A' })); lente.position.set(0, 0, -.366); lente.rotation.y = Math.PI; cab.add(lente);
  const pano = rb(.34, .32, .1, '#1A1418', 0, .02, .3, { r: .03 }); cab.add(pano);
  const flash = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), emis('#FFFFFF', 0)); flash.position.set(.14, .2, -.1); cab.add(flash); g.userData.flash = flash;
  return g;
}
/** Lâmpada vermelha de laboratório na parede. */
function lampadaVermelha(g, x, y, z, ry = 0, forca = 3) { const b = new THREE.Group(); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); b.add(cyl(.06, .08, .06, '#2A2A30', 0, 0, .03, { rot: [Math.PI / 2, 0, 0], seg: 12 }));
  const lm = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), emis('#FF2A1E', 1.6)); lm.position.z = .1; b.add(lm); const l = new THREE.PointLight('#FF3A2A', forca, 7, 1.6); l.position.z = .25; b.add(l); return { b, l, lm }; }

// ===================================================================== ESTÚDIO FOTO LOURDES
/** Estúdio antigo: cortina vermelha de veludo ao fundo (z=-2.6), câmera de tripé, prateleiras de caixas até o teto (x=+2.9),
 *  bancada com bandejas de revelação e mesa de luz (x=-2.2), janela (parede esquerda), luz vermelha, porta com sino (z=+2.6). */
export function estudio(c, o = {}) {
  const noite = o.noite, vermelho = o.vermelho;
  luzToon(c, { r: 8, pos: [-4, 6, 3], ki: noite ? .25 : 1.3, hemi: noite ? .35 : 1.1, sky: noite ? '#5A4A6A' : '#FFF0D8', ground: '#6A4A3A', key: '#FFE6C0' });
  c.add(new THREE.AmbientLight(vermelho ? '#FF6A5A' : '#FFE8D0', vermelho ? .25 : .35));
  const g = new THREE.Group(); c.add(g); const R = rng(41); const W = 6.4, D = 5.4, H = 3.2;
  caixaSala(g, W, D, H, ['madeira', '#8A5E3E', '#7A5034'], '#D8C8A8', { rodape: '#4A3020', teto: '#D8CCB4' });
  // papel de parede listrado na parede do fundo
  g.add(plano(W, H, toonTex(ctex(512, 256, (x, w, h) => { x.fillStyle = '#C8B48C'; x.fillRect(0, 0, w, h); x.fillStyle = '#BCA47A'; for (let i = 0; i < 16; i++) x.fillRect(i * 32, 0, 14, h); })), 0, H / 2, -D / 2 + .005));
  // cortina vermelha de veludo (dobras)
  const cort = new THREE.Group(); cort.position.set(-.4, 0, -D / 2 + .25); g.add(cort);
  for (let i = 0; i < 22; i++) { const x = -1.6 + i * .15; cort.add(cyl(.085, .085, 2.85, i % 2 ? '#9A1A22' : '#B4222C', x, 1.45, Math.sin(i * 1.7) * .03, { seg: 10 })); }
  cort.add(cyl(.03, .03, 3.6, '#C9A44A', 0, 2.9, 0, { rot: [0, 0, Math.PI / 2], seg: 8, out: .004 }));
  cort.add(cyl(.1, .1, .02, '#7A1218', 0, .01, .05, { seg: 6 })); g.add(plano(3.4, 1.0, toon('#7A1A20'), -.4, .005, -D / 2 + 1.0, -Math.PI / 2));
  const banco = LJ.banqueta('#6A4A36'); banco.position.set(-.4, 0, -D / 2 + 1.0); g.add(banco);
  // câmera de tripé
  const camT = cameraTripe(); camT.position.set(-.3, 0, .9); g.add(camT);
  // refletor de estúdio (guarda-chuva)
  const ref = new THREE.Group(); ref.position.set(1.3, 0, -.6); g.add(ref); ref.add(cyl(.015, .015, 1.9, '#2A2A30', 0, .95, 0, { seg: 6 })); for (let i = 0; i < 3; i++) { const a = i * 2.1; const p = cyl(.01, .01, .5, '#2A2A30', Math.cos(a) * .15, .2, Math.sin(a) * .15, { seg: 4 }); p.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); ref.add(p); }
  const gc = new THREE.Mesh(new THREE.ConeGeometry(.32, .22, 16, 1, true), toon('#F4F1EA', { side: THREE.DoubleSide })); gc.position.set(-.1, 1.95, -.1); gc.rotation.set(-1.9, 0, .6); ref.add(gc);
  // prateleiras de caixas até o teto (parede direita)
  const caixas = []; const ET = ['CASAMENTOS\n1979', 'BATIZADOS', 'FORMATURA\n1988', 'ANIVERSÁRIOS', 'NEGATIVOS\n70-75', 'RETRATOS', 'SÃO JOÃO\n1958', 'ESCOLA\n1992', 'NOIVAS', 'DIVERSOS'];
  for (let col = 0; col < 3; col++) { const z = -1.9 + col * 1.35; const est = new THREE.Group(); est.position.set(W / 2 - .3, 0, z); est.rotation.y = -Math.PI / 2; g.add(est);
    for (const s of [-1, 1]) est.add(bx(.04, H - .05, .42, '#6A4A30', s * .62, (H - .05) / 2, 0)); for (let r = 0; r < 6; r++) { est.add(bx(1.24, .03, .42, '#7A5634', 0, .05 + r * .52, 0));
      for (let k = 0; k < 3; k++) { const cx = caixaPapelao(.36, .3 + R() * .12, .34, R() < .55 ? ET[Math.floor(R() * ET.length)] : '', col * 30 + r * 3 + k); cx.position.set(-.4 + k * .4, .065 + r * .52, 0); cx.rotation.y = (R() - .5) * .12; est.add(cx); caixas.push(cx); } } }
  // pilhas de caixas no chão
  for (let i = 0; i < 7; i++) { const cx = caixaPapelao(.44, .32, .36, i === 2 ? 'NEGATIVOS' : '', 90 + i); cx.position.set(W / 2 - .65 - (i % 2) * .42, Math.floor(i / 2) * .33 * (i % 3 === 0 ? 1 : 0), 2.1 - Math.floor(i / 3) * .45); cx.rotation.y = R() - .5; cx.name = 'pilhaChao'; g.add(cx); }
  // bancada de revelação (parede esquerda): bandejas, mesa de luz, varal de negativos
  const banc = new THREE.Group(); banc.position.set(-W / 2 + .45, 0, .2); banc.rotation.y = Math.PI / 2; g.add(banc);
  banc.add(rb(2.2, .06, .7, '#5A4030', 0, .9, 0, { out: .006 })); banc.add(bx(2.1, .86, .6, '#4A3426', 0, .43, -.02));
  const bandejas = []; for (let i = 0; i < 3; i++) { const b = new THREE.Group(); b.position.set(-.7 + i * .38, .93, .05); banc.add(b); b.add(rb(.32, .05, .24, ['#E8E4DA', '#3A3A44', '#C8302A'][i], 0, .025, 0, { r: .01, out: .004 })); const liq = plano(.28, .2, new THREE.MeshBasicMaterial({ color: ['#C8D0A0', '#A8B4C0', '#E0C0A0'][i], transparent: true, opacity: .8 }), 0, .045, 0, -Math.PI / 2); b.add(liq); bandejas.push(b); }
  const mesaLuz = new THREE.Mesh(new THREE.BoxGeometry(.5, .04, .36), emis('#FFF6E0', .9)); mesaLuz.position.set(.6, .95, 0); banc.add(mesaLuz);
  banc.add(cyl(.004, .004, 2.0, '#E8E4DA', 0, 1.9, -.25, { rot: [0, 0, Math.PI / 2], seg: 4 }));
  for (let i = 0; i < 6; i++) { const n = new THREE.Mesh(new THREE.PlaneGeometry(.08, .3), new THREE.MeshBasicMaterial({ color: '#5A3A20', transparent: true, opacity: .85, side: THREE.DoubleSide })); n.position.set(-.8 + i * .3, 1.74, -.25); banc.add(n); }
  // fumacinha da bandeja de químico
  const fum = []; for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#E8ECEC', transparent: true, opacity: .3, depthWrite: false })); banc.add(s); fum.push(s); }
  const fumaca = (t, on = 1) => fum.forEach((s, i) => { const k = ((t * .35 + i / 6) % 1); s.position.set(-.7 + Math.sin(t * 2 + i) * .05, .98 + k * .5, .05 + Math.cos(t * 1.7 + i) * .04); s.scale.setScalar(.6 + k * 1.6); s.material.opacity = on * .32 * Math.sin(Math.PI * k); });
  // janela na parede esquerda (luz da rua)
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.3), emis(noite ? '#2A3048' : '#FFF4D8', noite ? .4 : 1.2)); jan.position.set(-W / 2 + .01, 1.85, -1.6); jan.rotation.y = Math.PI / 2; g.add(jan);
  for (const [w, h, y, z] of [[.06, 1.4, 1.85, -1.6], [1.3, .06, 1.85, -1.6], [1.3, .08, 2.52, -1.6], [1.3, .08, 1.18, -1.6]]) g.add(bx(.06, h, w === .06 ? .06 : w, '#F4F1EA', -W / 2 + .03, y, z));
  if (!noite) { const sol = new THREE.SpotLight('#FFE8C0', 9, 10, .5, .6, 1.2); sol.position.set(-W / 2 - 1.5, 3.2, -1.6); sol.target.position.set(-.8, 0, -.6); sol.castShadow = true; g.add(sol, sol.target); }
  const lv = lampadaVermelha(g, -W / 2 + .02, 2.6, .9, Math.PI / 2, vermelho ? 6 : 1.2); lv.lm.material.emissiveIntensity = vermelho ? 2.2 : 1;
  // luminária pendente
  const pend = new THREE.Group(); pend.position.set(.2, H, .2); g.add(pend); pend.add(cyl(.005, .005, .7, '#2A2A30', 0, -.35, 0, { seg: 4 })); const cup = new THREE.Mesh(new THREE.ConeGeometry(.22, .18, 16, 1, true), toon('#2E5A45', { side: THREE.DoubleSide })); cup.position.y = -.75; pend.add(cup);
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), emis('#FFE8B0', noite && !vermelho ? 1.6 : .6)); bulbo.position.y = -.8; pend.add(bulbo); const pl = new THREE.PointLight('#FFD8A0', noite && !vermelho ? 6 : 2, 6, 1.5); pl.position.y = -.9; pend.add(pl);
  // retratos antigos na parede do fundo (lado direito da cortina)
  for (let i = 0; i < 5; i++) { const q = new THREE.Group(); q.position.set(1.7 + (i % 2) * .55, 1.3 + Math.floor(i / 2) * .6 + (i % 2) * .15, -D / 2 + .03); g.add(q); q.add(rb(.36, .44, .03, '#5A3A22', 0, 0, 0, { r: .01 }));
    q.add(plano(.28, .36, toonTex(ctex(128, 160, (x, w, h) => { x.fillStyle = '#C8B89A'; x.fillRect(0, 0, w, h); x.fillStyle = '#5A4A3A'; x.beginPath(); x.arc(w / 2, h * .42, 26 + i * 2, 0, 7); x.fill(); x.fillRect(w / 2 - 40, h * .62, 80, h); })), 0, 0, .02)); }
  // porta com sino (parede da frente, à esquerda)
  const porta = new THREE.Group(); porta.position.set(-1.8, 0, D / 2 - .02); g.add(porta); porta.add(bx(.95, 2.15, .05, '#6A4A30', 0, 1.08, 0)); porta.add(plano(.6, .9, emis('#E8F0F4', .5), 0, 1.5, -.03, 0, Math.PI));
  const sino = new THREE.Group(); sino.position.set(.2, 2.25, -.12); porta.add(sino); sino.add(cyl(.002, .002, .12, '#C9A44A', 0, -.06, 0, { seg: 4 })); const sb = new THREE.Mesh(new THREE.ConeGeometry(.05, .07, 12), toon('#D8B44A', { emissive: '#5A4010', emissiveIntensity: .4 })); sb.position.y = -.14; sino.add(sb);
  return { g, camT, cort, caixas, banc, bandejas, mesaLuz, fumaca, jan, lv, banco, porta, sino, W, D, H };
}
/** Fachada do estúdio (rua do centro): letreiro antigo "FOTO LOURDES" meio apagado, vitrine, porta. Frente = +z. */
export function fachadaEstudio(c, o = {}) {
  const tarde = o.tarde; ceu3(c, tarde ? ['#F4B880', '#F6D8B0', '#FFF0D8'] : ['#8EC8F0', '#BEE0F6', '#E8F4FA']);
  luzToon(c, { r: 14, pos: tarde ? [-8, 6, 6] : [6, 12, 8], ki: 1.8, hemi: 1.2, key: tarde ? '#FFC080' : '#FFF4E2' }); c.add(new THREE.AmbientLight('#FFF4E6', .3));
  const g = new THREE.Group(); c.add(g);
  g.add(plano(30, 12, toonTex(rep(calcada('#C8C2B6'), 15, 6)), 0, 0, 3, -Math.PI / 2)); g.add(plano(30, 10, toon('#5A5A60'), 0, -.12, 12, -Math.PI / 2));
  g.add(bx(30, .14, .3, '#B8B2A6', 0, -.05, 9.1));
  const fach = toonTex(rep(reboco('#D8B888'), 4, 3)); g.add(plano(7, 6, fach, 0, 3, 0)); for (const x of [-7, 7]) g.add(plano(7, 6, toonTex(rep(reboco(x < 0 ? '#9AB8C0' : '#C8A0A0'), 4, 3)), x, 3, -.02));
  const vit = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshToonMaterial({ color: '#7A4A3A', emissive: '#C86A4A', emissiveIntensity: .25 })); vit.position.set(-1.2, 1.5, .02); g.add(vit);
  g.add(bx(2.6, .1, .1, '#4A3020', -1.2, .55, .06)); g.add(bx(2.6, .1, .1, '#4A3020', -1.2, 2.45, .06));
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.4, .52), toonTex(ctex(96, 128, (x, w, h) => { x.fillStyle = '#E8DCC0'; x.fillRect(0, 0, w, h); x.fillStyle = '#6A5A4A'; x.beginPath(); x.arc(w / 2, h * .42, 22, 0, 7); x.fill(); }))); p.position.set(-2 + i * .75, 1.45, .04); g.add(p); }
  const porta = new THREE.Group(); porta.position.set(1.4, 0, .02); g.add(porta); porta.add(bx(1.0, 2.3, .06, '#6A4A30', 0, 1.15, 0)); porta.add(plano(.6, 1.0, emis('#F4E8D0', .4), 0, 1.5, .04));
  const letr = new THREE.Mesh(new THREE.PlaneGeometry(4.2, .9), toonTex(ctex(1024, 220, (x, w, h) => { x.fillStyle = '#2A3A2E'; x.fillRect(0, 0, w, h); x.strokeStyle = '#C9A44A'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20);
    const s = 'FOTO LOURDES'; x.font = '900 140px Fraunces'; x.textAlign = 'center'; x.textBaseline = 'middle'; let cx = w / 2 - x.measureText(s).width / 2; x.textAlign = 'left';
    for (let i = 0; i < s.length; i++) { x.fillStyle = [3, 7, 10].includes(i) ? '#7A6A4A' : '#F2D28A'; x.fillText(s[i], cx, h / 2 + 6); cx += x.measureText(s[i]).width; } }))); letr.position.set(0, 3.45, .08); g.add(letr);
  const tol = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 5, 12, 1, true, 0, Math.PI), toon('#2E5A45', { side: THREE.DoubleSide })); tol.rotation.set(0, 0, Math.PI / 2); tol.scale.set(.7, 1, .45); tol.position.set(0, 2.58, .25); g.add(tol);
  return { g, porta, letr };
}

// ===================================================================== SEBO
/** Sebo: corredor entre estantes até o teto (x=±1.25, z de -4.5 a +4), balcão no fundo (z=-5.6), relógio de parede, porta com sino (z=+5.8).
 *  o.destruido: estantes tombadas, livros no chão, cadeira caída, porta arrombada. */
export function sebo(c, o = {}) {
  const des = o.destruido;
  luzToon(c, { r: 9, pos: [2, 7, 4], ki: .7, hemi: .6, sky: '#FFE8C0', ground: '#5A4030', key: '#FFE0B0' }); c.add(new THREE.AmbientLight('#FFE0C0', .28));
  const g = new THREE.Group(); c.add(g); const R = rng(7); const W = 4.2, D = 12.4, H = 3.3;
  caixaSala(g, W, D, H, ['madeira', '#7A5236', '#6A4630'], '#B89A72', { rodape: '#3A2618', teto: '#8A7458' });
  const CORES = ['#8A2A22', '#2A4A6A', '#3A5A3A', '#6A4A2A', '#C8A04A', '#4A3A5A', '#9A6A3A', '#2A2A30', '#B85A3A', '#5A6A7A'];
  const livros = (est, w, h, seed) => { const RR = rng(seed); for (let r = 0; r < 6; r++) { let x = -w / 2 + .03; while (x < w / 2 - .06) { const lw = .03 + RR() * .045, lh = .22 + RR() * .12; if (RR() < .06) { x += .08; continue; }
    const l = bx(lw, lh, .2 + RR() * .04, CORES[Math.floor(RR() * CORES.length)], x + lw / 2, .07 + r * .5 + lh / 2, 0, { shadow: false }); if (RR() < .08) l.rotation.z = .25; est.add(l); x += lw + .004; } } };
  const estantes = [];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const est = new THREE.Group(); est.position.set(s * (W / 2 - .3), 0, -4 + i * 2.1); est.rotation.y = -s * Math.PI / 2; g.add(est);
    for (const k of [-1, 1]) est.add(bx(.04, H - .1, .34, '#4A3020', k * .98, (H - .1) / 2, 0)); for (let r = 0; r < 7; r++) est.add(bx(2.0, .03, .34, '#5A3A26', 0, .05 + r * .5, 0)); est.add(bx(2.0, H - .1, .02, '#3A2618', 0, (H - .1) / 2, -.16)); livros(est, 1.95, H, i * 7 + (s > 0 ? 50 : 0));
    if (des && ((s < 0 && i === 2) || (s > 0 && i === 1))) { est.rotation.z = s * .9; est.position.x = s * (W / 2 - 1.0); est.position.y = .4; }
    estantes.push(est); }
  // estantes do meio (corredor estreito)
  for (let i = 0; i < 2; i++) { const est = new THREE.Group(); est.position.set(i ? .55 : -.55, 0, 1.8); est.rotation.y = Math.PI / 2; g.add(est); for (const k of [-1, 1]) est.add(bx(.04, 2.2, .3, '#4A3020', k * .98, 1.1, 0)); for (let r = 0; r < 5; r++) est.add(bx(2.0, .03, .3, '#5A3A26', 0, .05 + r * .5, 0)); livros(est, 1.95, 2.2, 80 + i); }
  // balcão, caixa, livro aberto, sininho de balcão, relógio de parede
  const balcao = new THREE.Group(); balcao.position.set(0, 0, -D / 2 + 1.0); g.add(balcao); balcao.add(rb(2.2, .08, .7, '#6A4428', 0, .72, 0, { out: .008 })); balcao.add(bx(2.1, .68, .62, '#4A2E1C', 0, .34, 0));
  balcao.add(rb(.3, .22, .26, '#3A3A40', .7, .87, -.05, { r: .02, out: .004 }));
  for (let i = 0; i < 5; i++) balcao.add(bx(.22, .05, .3, CORES[i], -.8, .78 + i * .05, -.1 + (i % 2) * .02));
  const rel = M.relogio(CL, .2); rel.position.set(.9, 2.35, -D / 2 + .03); g.add(rel);
  const banquinho = LJ.banqueta('#4A2E1C'); banquinho.position.set(.2, 0, -D / 2 + .45); g.add(banquinho);
  if (des) { banquinho.rotation.z = 1.5; banquinho.position.set(-.3, .2, -D / 2 + .5); }
  const plaq = new THREE.Group(); plaq.position.set(-.7, 1.7, D / 2 - .15); g.add(plaq); plaq.add(cyl(.002, .002, .2, '#2A2A30', 0, .1, 0, { seg: 4 }));
  const pq = (s, cor) => toonTex(ctex(256, 96, (x, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); x.strokeStyle = '#F4F1EA'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12); txt(x, s, w / 2, h / 2 + 4, 54, '#F4F1EA'); }));
  const pqA = plano(.36, .14, pq('ABERTO', '#2E7A4A'), 0, 0, 0, 0, Math.PI), pqF = plano(.36, .14, pq('FECHADO', '#B8302A'), 0, 0, .002); pqF.rotation.y = 0; plaq.add(pqA, pqF); plaq.userData.vira = (k) => { plaq.rotation.y = k * Math.PI; };
  // porta de vidro com sino
  const porta = new THREE.Group(); porta.position.set(.9, 0, D / 2 - .03); g.add(porta); const pf = new THREE.Group(); porta.add(pf); pf.position.x = -.45;
  pf.add(bx(.06, 2.2, .06, '#4A2E1C', 0, 1.1, 0)); pf.add(bx(.06, 2.2, .06, '#4A2E1C', .9, 1.1, 0)); pf.add(bx(.9, .06, .06, '#4A2E1C', .45, 2.18, 0)); pf.add(bx(.9, .08, .06, '#4A2E1C', .45, .04, 0));
  const vid = plano(.84, 2.1, new THREE.MeshBasicMaterial({ color: '#F4E8C8', transparent: true, opacity: .55 }), .45, 1.1, 0); pf.add(vid);
  if (des) pf.rotation.set(0, -1.2, .12);
  const sino = new THREE.Group(); sino.position.set(.9, 2.32, -.08); porta.add(sino); sino.add(cyl(.002, .002, .1, '#C9A44A', 0, -.05, 0, { seg: 4 })); const sb = new THREE.Mesh(new THREE.ConeGeometry(.045, .065, 12), toon('#D8B44A', { emissive: '#5A4010', emissiveIntensity: .4 })); sb.position.y = -.12; sino.add(sb);
  if (des) { sino.position.set(.6, .03, -.6); sino.rotation.z = 1.6; }
  // luz quente da porta + poeira flutuando na luz
  const raio = new THREE.Mesh(new THREE.CylinderGeometry(.5, 1.2, 6, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#FFE8B8', transparent: true, opacity: .06, depthWrite: false, side: THREE.DoubleSide })); raio.position.set(0, 1.8, 2.5); raio.rotation.x = Math.PI / 2.6; g.add(raio);
  for (let i = 0; i < 4; i++) { const l = new THREE.PointLight('#FFD8A0', 4, 6, 1.6); l.position.set(0, 2.9, -4.5 + i * 3); g.add(l); const lm = cyl(.12, .16, .1, '#C9A44A', 0, 3.2, -4.5 + i * 3, { seg: 12 }); g.add(lm); }
  const N = 260, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (R() - .5) * 3.2; pos[i * 3 + 1] = R() * 3; pos[i * 3 + 2] = (R() - .5) * 11; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const po = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#FFF0C8', size: .018, transparent: true, opacity: .7, depthWrite: false })); g.add(po);
  const poeira = (t) => { po.position.y = Math.sin(t * .2) * .05; po.rotation.y = t * .01; po.position.x = Math.sin(t * .13) * .05; };
  if (des) { const RR = rng(77); for (let i = 0; i < 70; i++) { const l = bx(.15 + RR() * .1, .03, .2, CORES[i % 10], (RR() - .5) * 2.6, .02 + RR() * .02, -5 + RR() * 9.5); l.rotation.y = RR() * 3; g.add(l); }
    for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.18, .26), toon('#F4EEDC', { side: THREE.DoubleSide })); p.position.set((RR() - .5) * 2.4, .03, -4 + RR() * 8); p.rotation.set(-Math.PI / 2 + (RR() - .5) * .3, 0, RR() * 3); g.add(p); } }
  return { g, balcao, rel, plaq, porta, pf, sino, poeira, estantes, W, D, H, banquinho };
}
/** Placa "SEBO" com um livro desenhado (esquina). */
export function placaSebo() { const g = new THREE.Group(); g.add(bx(.06, 1.0, .06, '#2A2A30', 0, -.5, 0)); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .6), toonTex(ctex(512, 220, (x, w, h) => { x.fillStyle = '#5A2A1E'; x.fillRect(0, 0, w, h); x.strokeStyle = '#E8C87A'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16);
  x.fillStyle = '#F4EEDC'; x.beginPath(); x.moveTo(40, 60); x.quadraticCurveTo(90, 40, 130, 60); x.lineTo(130, 170); x.quadraticCurveTo(90, 150, 40, 170); x.fill(); x.beginPath(); x.moveTo(220, 60); x.quadraticCurveTo(170, 40, 130, 60); x.lineTo(130, 170); x.quadraticCurveTo(170, 150, 220, 170); x.fill();
  txt(x, 'SEBO', 360, 115, 110, '#E8C87A', 900, 'center', 'Fraunces'); }))); p.position.y = .3; g.add(p); return g; }

// ===================================================================== LABORATÓRIO VIANA
/** Laboratório branco, vidro por todo lado, luz fria. Sala de vidro no centro (x -1.6..1.6, z -1.4..1.4) com maca e monitores,
 *  telão de DNA na parede do fundo (z=-5), bancada com tubos (x=-4), porta automática da sala de vidro em z=+1.4. */
export function laboratorio(c, o = {}) {
  luzToon(c, { r: 12, pos: [3, 9, 5], ki: .9, hemi: 1.0, sky: '#DCEBFF', ground: '#8A98A8', key: '#E8F2FF' }); c.add(new THREE.AmbientLight('#C8DCFF', .35));
  const g = new THREE.Group(); c.add(g); const W = 11, D = 11, H = 3.6;
  caixaSala(g, W, D, H, ['ceramica', '#E8EEF2', '#D8E0E8'], '#E4ECF2', { rodape: '#9AA8B8', teto: '#F4F8FC' });
  for (let i = 0; i < 6; i++) { const lm = new THREE.Mesh(new THREE.BoxGeometry(2.2, .04, .4), emis('#F4FAFF', 1.1)); lm.position.set(-2.5 + (i % 2) * 5, H - .03, -3.5 + Math.floor(i / 2) * 3.5); g.add(lm); const l = new THREE.PointLight('#E0ECFF', 5, 8, 1.6); l.position.set(lm.position.x, H - .4, lm.position.z); g.add(l); }
  // sala de vidro
  const sala = new THREE.Group(); g.add(sala); const vm = new THREE.MeshPhysicalMaterial({ color: '#CDE8F4', transparent: true, opacity: .18, roughness: .05, depthWrite: false, side: THREE.DoubleSide });
  const vidros = []; for (const [w, x, z, ry] of [[3.2, 0, -1.4, 0], [2.8, -1.6, 0, Math.PI / 2], [2.8, 1.6, 0, Math.PI / 2], [1.0, -1.1, 1.4, 0], [1.0, 1.1, 1.4, 0]]) { const v = plano(w, 2.6, vm, x, 1.3, z, 0, ry); sala.add(v); vidros.push(v); }
  for (const [x, z] of [[-1.6, -1.4], [1.6, -1.4], [-1.6, 1.4], [1.6, 1.4], [-.6, 1.4], [.6, 1.4]]) sala.add(bx(.06, 2.62, .06, '#B8C4D0', x, 1.31, z)); sala.add(bx(3.26, .06, .06, '#B8C4D0', 0, 2.62, -1.4)); sala.add(bx(3.26, .06, .06, '#B8C4D0', 0, 2.62, 1.4)); sala.add(bx(.06, .06, 2.86, '#B8C4D0', -1.6, 2.62, 0)); sala.add(bx(.06, .06, 2.86, '#B8C4D0', 1.6, 2.62, 0));
  const pv = new THREE.Group(); pv.position.set(0, 0, 1.42); sala.add(pv); const pvL = plano(.6, 2.55, vm, -.3, 1.28, 0), pvR = plano(.6, 2.55, vm, .3, 1.28, 0); pv.add(pvL, pvR); const abrePorta = (k) => { pvL.position.x = -.3 - k * .55; pvR.position.x = .3 + k * .55; };
  const placaP = plano(.9, .22, toonTex(ctex(512, 128, (x, w, h) => { x.fillStyle = '#1E2A3A'; x.fillRect(0, 0, w, h); txt(x, 'PACIENTE 001 — 115 ANOS', w / 2, h / 2 + 2, 40, '#FF5A5A', 800, 'center', "'IBM Plex Mono'"); })), 0, 2.35, .01); pv.add(placaP);
  const maca = PB.maca(); maca.position.set(0, 0, -.3); maca.rotation.y = Math.PI / 2; sala.add(maca);
  const soro = PB.suporteSoro(); soro.position.set(-.9, 0, -.6); sala.add(soro);
  // monitores com bipes
  const monitores = []; for (let i = 0; i < 3; i++) { const m = new THREE.Group(); m.position.set(-1.1 + i * 1.1, 1.5 + (i % 2) * .2, -1.25); sala.add(m); m.add(rb(.5, .36, .05, '#2A2E36', 0, 0, 0, { r: .02, out: .004 }));
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 180; const tx = new THREE.CanvasTexture(cv); const sc = new THREE.Mesh(new THREE.PlaneGeometry(.44, .3), new THREE.MeshBasicMaterial({ map: tx })); sc.position.z = .028; m.add(sc);
    m.userData.draw = (t) => { const x = cv.getContext('2d'); x.fillStyle = '#06121A'; x.fillRect(0, 0, 256, 180); x.strokeStyle = ['#3EF08A', '#3EC8F0', '#F0D23E'][i]; x.lineWidth = 3; x.beginPath(); for (let k = 0; k < 256; k += 2) { const ph = (k / 256 * 3 - t * 1.3 + i) % 1; const y = ph > .55 && ph < .62 ? 90 - Math.sin((ph - .55) / .07 * Math.PI) * 60 : 90 + Math.sin(k * .1 + t * 3) * 3; k ? x.lineTo(k, y) : x.moveTo(k, y); } x.stroke();
      x.fillStyle = '#3EF08A'; x.font = "700 30px 'IBM Plex Mono'"; x.fillText(String(60 + Math.round(Math.sin(t) * 4 + i * 10)), 180, 40); tx.needsUpdate = true; }; monitores.push(m); }
  // telão de DNA
  const tcv = document.createElement('canvas'); tcv.width = 1024; tcv.height = 512; const ttx = new THREE.CanvasTexture(tcv); ttx.colorSpace = THREE.SRGBColorSpace;
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.5), new THREE.MeshBasicMaterial({ map: ttx })); tela.position.set(0, 2.0, -D / 2 + .05); g.add(tela); g.add(rb(5.2, 2.7, .08, '#2A2E36', 0, 2.0, -D / 2 + .01, { r: .03 }));
  const telao = (fn) => { fn(tcv.getContext('2d'), 1024, 512); ttx.needsUpdate = true; };
  // bancada com tubos de sangue
  const banc = new THREE.Group(); banc.position.set(-W / 2 + .5, 0, -1); banc.rotation.y = Math.PI / 2; g.add(banc); banc.add(rb(3.0, .06, .7, '#F4F8FC', 0, .92, 0, { out: .006 })); banc.add(bx(2.9, .88, .6, '#D8E0E8', 0, .44, 0));
  const tubos = []; for (let i = 0; i < 9; i++) { const tb = new THREE.Group(); tb.position.set(-.9 + i * .12, .95, .1); banc.add(tb); tb.add(cyl(.018, .018, .14, '#E8F0F4', 0, .07, 0, { seg: 10 })); tb.add(cyl(.016, .016, .09, '#A8141E', 0, .05, 0, { seg: 10 })); tb.add(cyl(.02, .02, .025, '#E2443A', 0, .15, 0, { seg: 10 })); tubos.push(tb); }
  banc.add(rb(1.3, .06, .2, '#9AA8B8', -.4, .97, .1, { r: .01 }));
  const micro = new THREE.Group(); micro.position.set(.8, .95, 0); banc.add(micro); micro.add(rb(.22, .05, .26, '#F4F6F8', 0, .025, 0, { r: .01 })); micro.add(cyl(.03, .03, .4, '#F4F6F8', -.06, .22, -.08, { seg: 10 })); micro.add(cyl(.035, .025, .16, '#2A2E36', 0, .42, 0, { rot: [.4, 0, 0], seg: 10 }));
  return { g, sala, vidros, pv, abrePorta, maca, monitores, telao, tela, banc, tubos, placaP, W, D, H };
}

// ===================================================================== PEÇAS COMUNS
/** Fogo animado (cones que tremem + luz que pisca). fogo.anima(t). */
export function fogo(s = 1, luz = true) {
  const g = new THREE.Group(); const L = []; const cores = ['#FF5A1A', '#FF8A1A', '#FFC23A', '#FFE8A0'];
  for (let i = 0; i < 9; i++) { const k = i % 4; const m = new THREE.Mesh(new THREE.ConeGeometry((.22 - k * .04) * s, (.7 - k * .1) * s, 8), new THREE.MeshBasicMaterial({ color: cores[k], transparent: true, opacity: .9 - k * .1, depthWrite: false })); const a = i * 2.4; m.position.set(Math.cos(a) * .12 * s * (i > 3 ? 1 : .3), .3 * s, Math.sin(a) * .12 * s * (i > 3 ? 1 : .3)); g.add(m); L.push(m); }
  let pl = null; if (luz) { pl = new THREE.PointLight('#FF8A3A', 8 * s, 9 * s, 1.5); pl.position.y = .6 * s; g.add(pl); }
  g.anima = (t) => { L.forEach((m, i) => { const f = 1 + .25 * Math.sin(t * (9 + i) + i * 1.7) + .12 * Math.sin(t * 23 + i); m.scale.set(1 + .1 * Math.sin(t * 7 + i), f, 1 + .1 * Math.cos(t * 6 + i)); m.position.y = .3 * s * f; m.rotation.y = t * (i % 2 ? 1 : -1); }); if (pl) pl.intensity = 8 * s * (.8 + .25 * Math.sin(t * 13) + .1 * Math.sin(t * 31)); };
  return g;
}
/** Fumaça subindo (esferas). fum.anima(t). */
export function fumaca(n = 14, cor = '#2A2A30', s = 1, alt = 4) {
  const g = new THREE.Group(); const B = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.35 * s, 10, 8), new THREE.MeshToonMaterial({ color: cor, transparent: true, opacity: .7, depthWrite: false })); g.add(m); B.push(m); }
  g.anima = (t) => B.forEach((m, i) => { const k = ((t * .18 + i / n) % 1); m.position.set(Math.sin(i * 2.3 + t * .4) * .5 * s * (1 + k), k * alt * s, Math.cos(i * 1.7) * .4 * s); m.scale.setScalar(.6 + k * 2.2); m.material.opacity = .75 * Math.sin(Math.PI * Math.min(1, k * 1.3)); });
  return g;
}
/** Fio de bandeirinhas entre dois pontos. */
export function bandeirinhas(a, b, n = 18, seed = 0) {
  const g = new THREE.Group(); const R = rng(seed + 9); const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const cores = ['#E2443A', '#F2C230', '#2E8E5A', '#2E6FB8', '#E87AB0', '#F4F1EA', '#F2862E'];
  const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; const p = A.clone().lerp(B, u); p.y -= Math.sin(Math.PI * u) * .35; pts.push(p); }
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#3A3A3A' })));
  const F = []; for (let i = 1; i < n; i++) { const u = i / n; const p = A.clone().lerp(B, u); p.y -= Math.sin(Math.PI * u) * .35; const sh = new THREE.Shape(); sh.moveTo(-.09, 0); sh.lineTo(.09, 0); sh.lineTo(.09, -.2); sh.lineTo(0, -.14); sh.lineTo(-.09, -.2);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), toon(cores[Math.floor(R() * cores.length)], { side: THREE.DoubleSide })); m.position.copy(p); m.lookAt(p.x + (B.z - A.z), p.y, p.z - (B.x - A.x)); g.add(m); F.push(m); }
  g.anima = (t) => F.forEach((m, i) => { m.rotation.x = Math.sin(t * 3 + i) * .25; });
  return g;
}
/** Poste de madeira com lâmpada. */
export function posteMadeira(luz = true) { const g = new THREE.Group(); g.add(cyl(.09, .12, 4.2, '#6A4A30', 0, 2.1, 0, { seg: 8, out: .008 })); g.add(bx(1.0, .08, .08, '#6A4A30', 0, 3.9, 0)); g.add(cyl(.02, .02, .3, '#2A2A30', .35, 3.75, 0, { seg: 4 }));
  const lm = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), emis('#FFE0A0', luz ? 1.4 : .2)); lm.position.set(.35, 3.55, 0); g.add(lm); if (luz) { const l = new THREE.PointLight('#FFD090', 3, 8, 1.6); l.position.set(.35, 3.4, 0); g.add(l); } return g; }
/** Barraquinha de festa junina. */
function barraca(cor, nome) { const g = new THREE.Group(); for (const [x, z] of [[-.8, -.5], [.8, -.5], [-.8, .5], [.8, .5]]) g.add(cyl(.04, .04, 2.2, '#8A5A34', x, 1.1, z, { seg: 6 })); g.add(bx(1.8, .9, 1.1, '#A87A4A', 0, .45, 0));
  const tp = new THREE.Mesh(new THREE.ConeGeometry(1.4, .6, 4), toonTex(ctex(128, 64, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? cor : '#F4F1EA'; x.fillRect(i * 16, 0, 16, h); } }))); tp.rotation.y = Math.PI / 4; tp.position.y = 2.5; g.add(tp);
  const pl = plano(1.4, .32, toonTex(ctex(256, 64, (x, w, h) => { x.fillStyle = '#F4EEDC'; x.fillRect(0, 0, w, h); txt(x, nome, w / 2, h / 2 + 2, 36, '#7A2A1A', 700, 'center', 'Caveat'); })), 0, 1.15, .56); g.add(pl); return g; }
/** Chão grande + céu + luz para cenas externas. */
function externo(c, o) { const noite = o.noite; ceu3(c, noite ? ['#0A0E24', '#1E2448', '#3A3050'] : o.tarde ? ['#E89A6A', '#F6C890', '#FFE6C0'] : ['#7EBCE8', '#B8DCF2', '#E8F2F4']);
  luzToon(c, { r: 18, pos: noite ? [-4, 10, 6] : [8, 14, 6], ki: noite ? .35 : 1.8, hemi: noite ? .35 : 1.2, sky: noite ? '#3A4A8A' : '#EAF2FF', ground: noite ? '#3A2A20' : '#B9A898', key: noite ? '#8A9AE0' : o.tarde ? '#FFC080' : '#FFF4E2', far: 80 });
  c.add(new THREE.AmbientLight(noite ? '#4A4A80' : '#FFF4E6', noite ? .25 : .3)); if (o.fog !== false) c.fog = new THREE.Fog(noite ? '#1E2040' : '#D8E8EE', 18, 60); }
/** Multidão de figurantes (defs) espalhados num retângulo. Devolve a lista de atores (o chamador cria). */
export function lugaresMultidao(n, x0, x1, z0, z1, seed = 1) { const R = rng(seed); const L = []; for (let i = 0; i < n; i++) L.push([x0 + R() * (x1 - x0), z0 + R() * (z1 - z0), (R() - .5) * .8]); return L; }

// ===================================================================== 1958 — FESTA JUNINA
/** Arraial à noite: fogueira (0,0,-3), bandeirinhas, barracas, poste de madeira em (2.2,0,-5.2) onde o menino encosta. */
export function festa1958(c, o = {}) {
  externo(c, { noite: true, fog: true }); const g = new THREE.Group(); c.add(g);
  g.add(plano(60, 60, toonTex(rep(terra(), 20, 20)), 0, 0, 0, -Math.PI / 2));
  const fg = fogo(1.4); fg.position.set(0, 0, -3); g.add(fg); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; const l = cyl(.06, .06, 1.1, '#4A2E1C', Math.cos(a) * .25, .3, -3 + Math.sin(a) * .25, { seg: 6 }); l.rotation.set(Math.sin(a) * .9, 0, -Math.cos(a) * .9); g.add(l); }
  const ban = []; for (const [a, b, s] of [[[-7, 4.2, -9], [7, 4.2, -9], 1], [[-7, 4.2, -9], [0, 4.6, 4], 2], [[7, 4.2, -9], [0, 4.6, 4], 3], [[-7, 4.2, -2], [7, 4.2, -2], 4], [[-7, 4.0, 2], [7, 4.0, 2], 5]]) { const b2 = bandeirinhas(a, b, 24, s); g.add(b2); ban.push(b2); }
  for (const [x, z] of [[-7, -9], [7, -9], [0, 4], [-7, -2], [7, -2], [-7, 2], [7, 2]]) g.add(cyl(.07, .09, 4.4, '#6A4A30', x, 2.2, z, { seg: 6 }));
  const poste = posteMadeira(); poste.position.set(2.2, 0, -5.2); g.add(poste);
  [['MILHO', '#E2443A', -5, -7], ['QUENTÃO', '#2E6FB8', 5, -7.5], ['PESCARIA', '#2E8E5A', -5.5, 1], ['CORREIO', '#F2862E', 5.5, 1.5]].forEach(([n, cor, x, z]) => { const b = barraca(cor, n); b.position.set(x, 0, z); b.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(b); const l = new THREE.PointLight('#FFC870', 2, 5, 1.6); l.position.set(x, 2, z); g.add(l); });
  const anima = (t) => { fg.anima(t); ban.forEach(b => b.anima(t)); };
  return { g, fg, poste, anima, FX: { old: 1, tint: '#FFE8C8' } };
}
// ===================================================================== 1964 — INAUGURAÇÃO DA PRAÇA
export function praca1964(c, o = {}) {
  externo(c, {}); const g = new THREE.Group(); c.add(g); g.add(plano(60, 60, toonTex(rep(grama('#8AB860'), 20, 20)), 0, 0, 0, -Math.PI / 2)); g.add(plano(6, 30, toonTex(rep(calcada('#D8D0C0'), 3, 15)), 0, .01, 0, -Math.PI / 2));
  for (const [x, z, s] of [[-4, -4, 1.1], [4.5, -3, 1], [3.2, -6, 1.2], [-5, -8, 1], [6, -9, 1.1]]) { const a = NT.arvore('comum', s, x * 3 + z); a.position.set(x, 0, z); g.add(a); }
  const fita = new THREE.Group(); g.add(fita); for (const x of [-1.2, 1.2]) fita.add(cyl(.04, .04, 1.1, '#C9A44A', x, .55, -1, { seg: 8 })); const fL = bx(1.18, .1, .01, '#D8262E', -.6, 1.0, -1), fR = bx(1.18, .1, .01, '#D8262E', .6, 1.0, -1); fita.add(fL, fR);
  const laco = sph(.12, '#D8262E', 0, 1.0, -1, { seg: 10 }); fita.add(laco);
  const placa = plano(1.6, .5, toonTex(ctex(512, 160, (x, w, h) => { x.fillStyle = '#3A5A3A'; x.fillRect(0, 0, w, h); txt(x, 'PRAÇA DA MATRIZ', w / 2, 60, 54, '#F4F1EA', 900, 'center', 'Fraunces'); txt(x, 'INAUGURAÇÃO — 1964', w / 2, 120, 34, '#F2D28A', 700); })), 0, 2.0, -3.5); g.add(placa); g.add(cyl(.04, .04, 2, '#2A2A30', 0, 1, -3.55, { seg: 6 }));
  for (let i = 0; i < 2; i++) { const bp = PB.bancoPraca(); bp.position.set(i ? 2.6 : -2.6, 0, -2); g.add(bp); }
  const corta = (k) => { fL.position.x = -.6 - k * .3; fR.position.x = .6 + k * .3; fL.rotation.z = -k * .8; fR.rotation.z = k * .8; laco.visible = k < .2; };
  return { g, corta, FX: { old: 1 } };
}
// ===================================================================== 1979 — DESFILE DE 7 DE SETEMBRO
export function desfile1979(c, o = {}) {
  externo(c, {}); const g = new THREE.Group(); c.add(g); g.add(plano(60, 60, toonTex(rep(calcada('#C8C2B6'), 30, 30)), 0, 0, 0, -Math.PI / 2)); g.add(plano(6, 60, toon('#6A6A70'), 0, .01, 0, -Math.PI / 2));
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const cor = ['#E8C8A0', '#A8C8D8', '#D8A8A8', '#C8D8A8', '#E8E0C8', '#B8B0D0'][i]; const p = rb(4, 4 + (i % 3), 5, cor, s * 9, (4 + (i % 3)) / 2, -20 + i * 6, { r: .05 }); g.add(p);
    for (let j = 0; j < 3; j++) g.add(plano(.9, 1.1, toon('#4A5A70'), s * 6.99, 2.2 + (j % 2) * 1.6, -21 + i * 6 + j * 1.4, 0, -s * Math.PI / 2)); }
  const band = []; for (let i = 0; i < 10; i++) { const b = new THREE.Group(); b.position.set(s9(i), 0, -12 + i * 2.4); g.add(b); b.add(bx(.03, 2.5, .03, '#8A6A40', 0, 1.25, 0)); const f = new THREE.Mesh(new THREE.PlaneGeometry(.9, .6), toonTex(ctex(128, 86, (x, w, h) => { x.fillStyle = '#2E8E4A'; x.fillRect(0, 0, w, h); x.fillStyle = '#F2C230'; x.beginPath(); x.moveTo(w / 2, 8); x.lineTo(w - 10, h / 2); x.lineTo(w / 2, h - 8); x.lineTo(10, h / 2); x.fill(); x.fillStyle = '#2E4AA0'; x.beginPath(); x.arc(w / 2, h / 2, 18, 0, 7); x.fill(); })));
    f.material.side = THREE.DoubleSide; f.position.set(.46, 2.2, 0); b.add(f); band.push(f); }
  function s9(i) { return (i % 2 ? 1 : -1) * 3.6; }
  return { g, anima: (t) => band.forEach((f, i) => { f.rotation.y = Math.sin(t * 2 + i) * .3; }), FX: { old: 1, sep: .5 } };
}
/** Tambor para os figurantes do desfile. */
export function tambor() { const g = new THREE.Group(); g.add(cyl(.17, .17, .22, '#F4F1EA', 0, 0, 0, { seg: 16, out: .006 })); g.add(cyl(.175, .175, .04, '#D8262E', 0, .1, 0, { seg: 16 })); g.add(cyl(.175, .175, .04, '#D8262E', 0, -.1, 0, { seg: 16 })); return g; }
// ===================================================================== 1995 — JOGO DE VÁRZEA
export function varzea1995(c, o = {}) {
  externo(c, { tarde: true }); const g = new THREE.Group(); c.add(g); g.add(plano(80, 80, toonTex(rep(terra(), 26, 26)), 0, 0, 0, -Math.PI / 2));
  for (const z of [-14, 14]) { const tr = new THREE.Group(); tr.position.z = z; g.add(tr); for (const x of [-2.5, 2.5]) tr.add(cyl(.06, .06, 2.2, '#F4F1EA', x, 1.1, 0, { seg: 8 })); tr.add(cyl(.06, .06, 5.1, '#F4F1EA', 0, 2.2, 0, { rot: [0, 0, Math.PI / 2], seg: 8 })); }
  const alam = new THREE.Mesh(new THREE.PlaneGeometry(30, 2.6), new THREE.MeshBasicMaterial({ map: ctex(256, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#8A9098'; x.lineWidth = 2; for (let i = -64; i < w + 64; i += 12) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, h); x.moveTo(i + 64, 0); x.lineTo(i, h); x.stroke(); } }), transparent: true, side: THREE.DoubleSide }));
  alam.material.map.wrapS = THREE.RepeatWrapping; alam.material.map.repeat.set(8, 1); alam.position.set(0, 1.3, 6); g.add(alam); for (let i = 0; i < 11; i++) g.add(cyl(.04, .04, 2.7, '#7A8088', -15 + i * 3, 1.35, 6, { seg: 6 }));
  for (const [x, z] of [[-12, -20], [12, -22], [-18, -6], [18, -2]]) { const a = NT.arvore('comum', 1.4, x); a.position.set(x, 0, z); g.add(a); }
  const bola = sph(.11, '#F4F1EA', 0, .11, 0, { out: .005, seg: 14 }); g.add(bola);
  return { g, bola, alam, FX: { old: .55, sep: .25 } };
}
// ===================================================================== 2008 — INCÊNDIO NO CENTRO
/** Prédio pegando fogo (fachada em z=-6), fumaça preta, sebo na esquina (placa em x=+7). */
export function incendio2008(c, o = {}) {
  externo(c, { tarde: true, fog: false }); c.fog = new THREE.Fog('#6A5A5A', 14, 55); const g = new THREE.Group(); c.add(g);
  g.add(plano(60, 40, toonTex(rep(calcada('#B8B2A6'), 30, 20)), 0, 0, 0, -Math.PI / 2)); g.add(plano(60, 8, toon('#4A4A50'), 0, .01, 6, -Math.PI / 2));
  const pr = rb(9, 14, 6, '#C8B89A', 0, 7, -9, { r: .05 }); g.add(pr); const fogos = [], fums = [];
  for (let a = 0; a < 4; a++) for (let j = 0; j < 4; j++) { const x = -3.3 + j * 2.2, y = 2 + a * 3.2; const jan = plano(1.3, 1.6, emis(a < 3 && (j + a) % 2 === 0 ? '#FF6A1A' : '#2A2A30', a < 3 && (j + a) % 2 === 0 ? 1.4 : .1), x, y, -5.98); g.add(jan);
    if (a < 3 && (j + a) % 2 === 0) { const f = fogo(1.1, a === 0); f.position.set(x, y - .8, -5.8); g.add(f); fogos.push(f); const fm = fumaca(10, '#1E1E22', 1.2, 8); fm.position.set(x, y + .6, -5.6); g.add(fm); fums.push(fm); } }
  const porta = plano(2, 2.6, emis('#FF8A3A', .9), 0, 1.3, -5.97); g.add(porta);
  const esq = rb(6, 7, 6, '#A8B8C0', 9, 3.5, -8, { r: .05 }); g.add(esq); const ps = placaSebo(); ps.position.set(7.0, 3.4, -4.8); ps.rotation.y = -.4; g.add(ps);
  const caminhao = new THREE.Group(); caminhao.position.set(-7, 0, 3); g.add(caminhao); caminhao.add(rb(5, 1.8, 2, '#D8262E', 0, 1.2, 0, { r: .1, out: .01 })); caminhao.add(rb(1.6, 1.4, 1.9, '#D8262E', 3, 1.2, 0, { r: .1, out: .01 })); for (const x of [-1.6, 1.6, 3]) for (const z of [-1, 1]) caminhao.add(cyl(.4, .4, .25, '#1E1E22', x, .4, z, { rot: [Math.PI / 2, 0, 0], seg: 14 }));
  const sirene = new THREE.Mesh(new THREE.BoxGeometry(.6, .18, .3), emis('#3A6AFF', 1)); sirene.position.set(3, 2.0, 0); caminhao.add(sirene);
  const anima = (t) => { fogos.forEach((f, i) => f.anima(t + i)); fums.forEach((f, i) => f.anima(t + i * .7)); sirene.material.emissive.set(Math.sin(t * 12) > 0 ? '#FF2A2A' : '#3A6AFF'); };
  return { g, anima, placa: ps, FX: { old: .35, sep: .15 } };
}
// ===================================================================== 1960 — CASA DA FAMÍLIA (de noite) e QUINTAL
/** Frente da casa de 1960 à noite: parede com janela acesa (a menina olha por ela), calçada, rua de terra. Janela em (0,1.4,0). */
export function casa1960(c, o = {}) {
  externo(c, { noite: true }); const g = new THREE.Group(); c.add(g);
  g.add(plano(40, 40, toonTex(rep(terra(), 14, 14)), 0, 0, 0, -Math.PI / 2));
  g.add(plano(8, 4, toonTex(rep(reboco('#C8B898'), 4, 2)), 0, 2, -.02)); const tel = rb(8.6, .3, 1.2, '#8A4A2A', 0, 4.1, .3, { r: .04 }); tel.rotation.x = .25; g.add(tel);
  const jan = plano(1.4, 1.2, emis('#FFD890', 1.1), 0, 1.6, -.01); g.add(jan); for (const [w, h, x, y] of [[1.5, .08, 0, 2.22], [1.5, .08, 0, .98], [.08, 1.3, -.72, 1.6], [.08, 1.3, .72, 1.6], [.06, 1.2, 0, 1.6]]) g.add(bx(w, h, .08, '#4A3A2A', x, y, .03));
  const luz = new THREE.PointLight('#FFC870', 5, 6, 1.5); luz.position.set(0, 1.6, .8); g.add(luz);
  const porta = bx(1, 2.1, .06, '#5A3A26', 2.4, 1.05, .02); g.add(porta);
  const pt = posteMadeira(); pt.position.set(-3.5, 0, 3); g.add(pt);
  return { g, jan, FX: { old: 1, tint: '#DDE4FF' } };
}
export function quintal1960(c, o = {}) {
  externo(c, { noite: true }); const g = new THREE.Group(); c.add(g); g.add(plano(40, 40, toonTex(rep(terra(), 14, 14)), 0, 0, 0, -Math.PI / 2));
  g.add(plano(10, 2.2, toonTex(rep(tijolo('#9A5A3E'), 6, 1.5)), 0, 1.1, -3)); const balde = new THREE.Group(); g.add(balde); balde.add(cyl(.28, .22, .45, '#8A9098', 0, .225, 0, { seg: 16, out: .006 }));
  const f = fogo(.8); f.position.y = .4; balde.add(f); const fm = fumaca(8, '#4A4A50', .6, 3); fm.position.y = .7; balde.add(fm);
  const varal = cyl(.005, .005, 6, '#C8C8C8', 0, 2, -2.5, { rot: [0, 0, Math.PI / 2], seg: 4 }); g.add(varal);
  return { g, balde, anima: (t) => { f.anima(t); fm.anima(t); }, FX: { old: 1 } };
}
// ===================================================================== CONSULTÓRIO, QUARTO, RUA, FORMATURA, BANCO, VAZIO
/** Consultório: mesa (0,0,0) com dois exames, médica em z=-.7, paciente em z=+.75. */
export function consultorio(c, o = {}) {
  luzToon(c, { r: 6, pos: [2, 5, 3], ki: 1.1, hemi: 1.1, sky: '#E8F4FF', key: '#F4FAFF' }); c.add(new THREE.AmbientLight('#E8F0FF', .35));
  const g = new THREE.Group(); c.add(g); caixaSala(g, 5, 5, 2.9, ['ceramica', '#E8ECEE', '#DCE2E6'], '#DDEAF0', { rodape: '#9AA8B8', teto: '#F4F8FC' });
  const lm = new THREE.Mesh(new THREE.BoxGeometry(1.4, .04, .4), emis('#F8FBFF', 1.2)); lm.position.set(0, 2.87, 0); g.add(lm);
  const mesa = new THREE.Group(); g.add(mesa); mesa.add(rb(1.4, .05, .8, '#F4F1EA', 0, .76, 0, { out: .006 })); mesa.add(bx(1.3, .72, .05, '#C8CED6', 0, .38, -.35));
  const exames = []; for (const x of [-.25, .25]) { const p = plano(.24, .32, toonTex(ctex(256, 340, (cx, w, h) => { cx.fillStyle = '#FDFDFB'; cx.fillRect(0, 0, w, h); txt(cx, 'HEMOGRAMA', w / 2, 30, 26, '#2A4A7A', 900); for (let i = 0; i < 12; i++) { cx.fillStyle = '#8A98A8'; cx.fillRect(20, 70 + i * 20, 120, 6); cx.fillStyle = '#2A2A30'; cx.fillRect(170, 68 + i * 20, 60, 9); } })), x, .79, .05, -Math.PI / 2); g.add(p); exames.push(p); }
  for (const z of [-.75, .75]) { const cd = M.cadeira('#4A6A8A'); cd.position.set(0, 0, z); cd.rotation.y = z < 0 ? 0 : Math.PI; g.add(cd); }
  const maca = PB.maca(); maca.position.set(-1.6, 0, -1.4); g.add(maca);
  const cart = plano(.8, 1.0, toonTex(ctex(256, 320, (x, w, h) => { x.fillStyle = '#F4F8FC'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4FA3B8'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#D84A4A'; x.fillRect(w / 2 - 30, 40, 60, 160); x.fillRect(w / 2 - 80, 90, 160, 60); })), 1.2, 1.7, -2.48); g.add(cart);
  return { g, mesa, exames };
}
/** Rua do centro de dia/noite (para corrida, formatura de fora, estacionamento). Usa a rua pronta. */
export { rua } from './lugares2.js';
/** Formatura: salão com faixa, porta guardada pelo segurança em (0,0,0), colegas de beca entrando. */
export function formatura(c) {
  luzToon(c, { r: 10, pos: [3, 8, 5], ki: 1.0, hemi: .9, sky: '#FFF0D8', key: '#FFE8C8' }); c.add(new THREE.AmbientLight('#FFE8D0', .35));
  const g = new THREE.Group(); c.add(g); caixaSala(g, 12, 10, 4, ['madeira', '#8A6A4A', '#7A5A3E'], '#E8DCC8', { rodape: '#5A4030' });
  const fx = plano(6, 1.0, toonTex(ctex(1200, 200, (x, w, h) => { x.fillStyle = '#1E3A6A'; x.fillRect(0, 0, w, h); txt(x, 'FORMATURA 2031', w / 2, h / 2 + 4, 110, '#F2C230', 900, 'center', 'Fraunces'); })), 0, 3.2, -4.98); g.add(fx);
  const port = new THREE.Group(); g.add(port); for (const x of [-1, 1]) port.add(bx(.2, 2.6, .3, '#F4F1EA', x, 1.3, 0)); port.add(bx(2.2, .25, .3, '#F4F1EA', 0, 2.7, 0));
  for (let i = 0; i < 12; i++) { const b = new THREE.Group(); b.position.set(-4.5 + (i % 6) * 1.8, 0, -3.5 + Math.floor(i / 6) * 1.2); g.add(b); }
  for (let i = 0; i < 6; i++) { const bl = sph(.18, ['#F2C230', '#2E6FB8', '#F4F1EA'][i % 3], -5 + i * 2, 3.6, -4.5, { seg: 12 }); g.add(bl); }
  return { g, port };
}
/** Capelo (chapéu de formatura) para pôr na cabeça. */
export function capelo() { const g = new THREE.Group(); g.add(cyl(.17, .17, .1, '#1A1A22', 0, 0, 0, { seg: 16 })); g.add(bx(.46, .025, .46, '#1A1A22', 0, .06, 0)); g.add(cyl(.004, .004, .2, '#F2C230', .2, -.04, .2, { seg: 4 })); return g; }
/** Vazio escuro com partículas (para gráficos, linha do tempo, regras). */
export function vazio(c, o = {}) {
  c.add(new THREE.AmbientLight('#FFFFFF', .7)); const k = new THREE.DirectionalLight('#FFF4E0', 1.4); k.position.set(3, 8, 4); c.add(k);
  const g = new THREE.Group(); c.add(g); const R = rng(o.seed || 99);
  const n = 500, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (R() - .5) * 30; a[i * 3 + 1] = (R() - .3) * 14; a[i * 3 + 2] = (R() - .5) * 30; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(a, 3)); const p = new THREE.Points(pg, new THREE.PointsMaterial({ color: o.cor || '#FFD9A0', size: .05, transparent: true, opacity: .55, depthWrite: false })); g.add(p);
  if (o.chao !== false) g.add(plano(60, 60, toon(o.corChao || '#1A1620'), 0, 0, 0, -Math.PI / 2));
  return { g, pontos: p, anima: (t) => { p.rotation.y = t * .02; } };
}
/** Agência de banco: balcão com monitor virado para a câmera (z=+), Guilherme do outro lado. monitor.paint(chave, fn). */
export function banco(c) {
  luzToon(c, { r: 8, pos: [2, 6, 4], ki: 1.1, hemi: 1.1, sky: '#EEF4FF', key: '#F4F8FF' }); c.add(new THREE.AmbientLight('#E8F0FF', .35));
  const g = new THREE.Group(); c.add(g); caixaSala(g, 8, 7, 3, ['ceramica', '#D8DCE0', '#C8CED4'], '#E4E8EC', { rodape: '#5A6A7A', teto: '#F4F8FC' });
  g.add(plano(8, .6, toonTex(ctex(1024, 80, (x, w, h) => { x.fillStyle = '#1E4A8A'; x.fillRect(0, 0, w, h); txt(x, 'BANCO CENTRAL DA CIDADE', w / 2, h / 2 + 2, 46, '#F2C230', 900); })), 0, 2.6, -3.48));
  g.add(rb(3.2, 1.05, .6, '#C8D0DA', 0, .52, 0, { r: .02, out: .008 })); g.add(rb(3.3, .05, .7, '#3A4A5E', 0, 1.06, 0, { out: .006 }));
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(3.2, .9), new THREE.MeshBasicMaterial({ color: '#CFE6F4', transparent: true, opacity: .18 })); vidro.position.set(0, 1.55, 0); g.add(vidro);
  const mon = new THREE.Group(); mon.position.set(.3, 1.09, .05); g.add(mon); mon.add(cyl(.03, .05, .18, '#2A2E38', 0, .09, 0, { seg: 8 })); mon.add(rb(.62, .4, .04, '#1E222A', 0, .38, 0, { r: .01, out: .004 }));
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(.56, .34), new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: false })); sc.position.set(0, .38, .021); mon.add(sc);
  const cv = document.createElement('canvas'); cv.width = 560; cv.height = 340; const cx = cv.getContext('2d'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; sc.material.map = tx; let ult = '';
  const monitor = { paint: (k, fn) => { if (k !== ult) { ult = k; fn(cx, 560, 340); tx.needsUpdate = true; } } };
  return { g, mon, monitor };
}
