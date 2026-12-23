// Cenários do BLOCO C: Alphaville (prédio espelhado + garagem), escada corta-fogo, recepção do 12º andar com a prancheta,
// Marginal com rio, quitinete à noite (porta que arromba), van por dentro e as peças da Sala do Mapa (tanques, nuvem, cartões).
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex, luzToon } from './motor/toon.js';
import { rng } from './motor/core.js';
import { plano, emis } from './bil_lugares.js';
import { ceu } from './lugares2.js';
import { calcada, asfalto, piso as pisoTex, reboco } from '../../../mundo/cidade/texturas.js';
import { cama } from '../../../mundo/cidade/moveis.js';
import { vidro } from './nu_comum.js';
import { basic, placaC, letra, holoM, holoPlaca, holoCaixa } from './nu_lugares.js';
import { predioFundo } from './nu_lugB.js';
const PI = Math.PI;
const rep = (t, a, b) => { const n = t.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(a, b); n.needsUpdate = true; return n; };
const pos = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
export const CEU_TARDE = [[0, '#2A4A9A'], [.38, '#6A7AC8'], [.47, '#F08A5A'], [.52, '#FFC27A'], [.57, '#FFE2A8'], [1, '#3A2A3A']];

// ================================================================= PRANCHETA (folhas viram de verdade)
/** Prancheta com 3 folhas. P.vira(i, u) vira a folha i (0..1). P.brilho(u) faz a tinta do "Guilherme ?" brilhar. Frente para +y (deitada). */
export function prancheta() { const g = new THREE.Group(); g.add(rb(.32, .012, .44, '#8A5A2A', 0, .006, 0, { r: .01, out: .003 })); g.add(rb(.12, .025, .04, '#B8BEC8', 0, .02, -.2, { r: .006 }));
  const folhas = []; let tinta = null;
  const pag = (i) => ctex(512, 704, (x, W, H) => { x.fillStyle = '#FAFAF6'; x.fillRect(0, 0, W, H); x.fillStyle = '#1A1A22'; x.textAlign = 'left';
    x.font = '800 30px Inter'; x.fillText('OPERAÇÃO SERENO', 30, 56); x.font = '600 20px Inter'; x.fillText('EVACUAÇÃO SILENCIOSA — FOLHA ' + (i + 1) + '/3', 30, 86);
    x.fillStyle = '#C81A1A'; x.font = '800 20px Inter'; x.fillText('PARTIDA: TERÇA 22H — HELIPONTO', 30, 118); x.fillStyle = '#3A3A44'; x.font = '500 15px Inter';
    const R = rng(i * 13 + 5); const nomes = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabi', 'Hugo', 'Íris', 'João', 'Kátia', 'Léo', 'Marta', 'Nilo', 'Olga', 'Paulo', 'Rita', 'Sara', 'Téo', 'Vera'];
    const sob = ['A.', 'B.', 'C.', 'D.', 'F.', 'G.', 'L.', 'M.', 'N.', 'P.', 'R.', 'S.', 'T.', 'V.'];
    for (let c = 0; c < 3; c++) for (let l = 0; l < 26; l++) { if (i === 2 && c === 2 && l > 21) continue; x.fillText(nomes[Math.floor(R() * nomes.length)] + ' ' + sob[Math.floor(R() * sob.length)], 30 + c * 160, 150 + l * 20); }
    x.strokeStyle = '#C8CCD4'; x.lineWidth = 1; for (let l = 0; l < 27; l++) { x.beginPath(); x.moveTo(24, 154 + l * 20); x.lineTo(W - 24, 154 + l * 20); x.stroke(); } });
  for (let i = 0; i < 3; i++) { const piv = new THREE.Group(); piv.position.set(0, .016 + (2 - i) * .0015, -.19); g.add(piv); const m = new THREE.Mesh(new THREE.PlaneGeometry(.3, .4), new THREE.MeshToonMaterial({ map: toonTexMap(pag(i)), side: THREE.DoubleSide }));
    m.rotation.x = -PI / 2; m.position.z = .2; piv.add(m); folhas.push(piv); }
  // "Guilherme ?" à caneta azul na última linha da última folha (camada própria pra brilhar)
  const tt = ctex(256, 48, (x, W, H) => { x.font = "italic 700 34px 'Caveat', 'Comic Sans MS', cursive"; x.fillStyle = '#1E4ADC'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('Guilherme ?', 6, H / 2 + 2); });
  tinta = new THREE.Mesh(new THREE.PlaneGeometry(.13, .024), new THREE.MeshBasicMaterial({ map: tt, transparent: true, toneMapped: false })); tinta.rotation.x = -PI / 2; tinta.position.set(.07, .0012, .2 + .124 + .0228); folhas[2].add(tinta);
  const P = { g, folhas, tinta, LINHA: [.07, .02, -.19 + .2 + .124 + .0228] };
  P.vira = (i, u) => { folhas[i].rotation.x = -u * PI * .96; folhas[i].position.y = .016 + (2 - i) * .0015 + u * .004 * (i + 1); };
  P.brilho = (u) => { tinta.material.color.setScalar(1 + u * 1.6); };
  return P; }
const toonTexMap = (tex) => { tex.colorSpace = THREE.SRGBColorSpace; return tex; };

// ================================================================= ALPHAVILLE
/** Rua larga em frente ao prédio espelhado (fachada em z = -8, vidro), rampa da garagem descendo em x 6..10. Heliponto no teto. */
export function alphaville(c) {
  ceu(c, CEU_TARDE, 380); luzToon(c, { r: 40, pos: [-30, 18, 20], ki: 2.0, hemi: 1.1, target: [0, 0, 0], key: '#FFC890' }); c.fog = new THREE.Fog('#E8A888', 70, 260);
  const g = new THREE.Group(); c.add(g);
  g.add(plano(160, 26, toonTex(rep(asfalto(), 40, 7)), 0, 0, 8, -PI / 2)); g.add(plano(160, 8, toonTex(rep(calcada('#DCD6CA', '#CEC6B8'), 50, 3)), 0, .1, -4, -PI / 2)); g.add(bx(160, .12, .2, '#B8B4AC', 0, .06, 0));
  for (let x = -70; x < 70; x += 6) g.add(plano(2.6, .14, basic('#F4F4F0'), x, .012, 8, -PI / 2));
  // torre espelhada: corpo de vidro (azul-gelo) com faixas prateadas; fachada com reflexo de verdade na base
  const T = new THREE.Group(); T.position.set(-2, 0, -20); g.add(T); const H = 48;
  const vm = new THREE.MeshToonMaterial({ color: '#9ABCD8', emissive: '#6A8AB0', emissiveIntensity: .25 }); const corpo = new THREE.Mesh(new THREE.BoxGeometry(22, H, 22), vm); corpo.position.y = H / 2; T.add(corpo);
  for (let y = 3; y < H; y += 3.2) T.add(bx(22.2, .18, 22.2, '#D8DEE6', 0, y, 0)); for (let x = -10; x <= 10; x += 2.5) T.add(bx(.12, H, 22.15, '#C8D0DA', x, H / 2, 0));
  // reflexo do pôr do sol nas janelas (faixas laranja)
  const brilho = new THREE.Mesh(new THREE.PlaneGeometry(22, H), new THREE.MeshBasicMaterial({ map: ctex(64, 256, (x, W, Hh) => { const gr = x.createLinearGradient(0, 0, W, Hh); gr.addColorStop(0, 'rgba(255,190,120,.0)'); gr.addColorStop(.5, 'rgba(255,170,110,.45)'); gr.addColorStop(1, 'rgba(255,140,90,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, Hh); }), transparent: true, depthWrite: false, toneMapped: false }));
  brilho.position.set(0, H / 2, 11.05); T.add(brilho);
  // heliponto no teto
  T.add(cyl(6, 6, .3, '#3A3E48', 0, H + .15, 0, { seg: 40 })); { const hp = new THREE.Mesh(new THREE.CircleGeometry(5.6, 40), new THREE.MeshBasicMaterial({ map: ctex(256, 256, (x, W) => { x.fillStyle = '#2E323A'; x.fillRect(0, 0, W, W); x.strokeStyle = '#F2C230'; x.lineWidth = 12; x.beginPath(); x.arc(W / 2, W / 2, W * .42, 0, 7); x.stroke(); letra(x, 'H', W / 2, W / 2, W * .5, '#F4F4F0'); }) })); hp.rotation.x = -PI / 2; hp.position.y = H + .31; T.add(hp); }
  // portaria (vidro com reflexo) e pilotis
  const port = new THREE.Group(); port.position.set(-4, 0, -8.6); g.add(port); port.add(rb(12, .4, 3, '#D8DEE6', 0, 4.2, 1.2, { out: .01 }));
  for (const x of [-5.8, 5.8]) port.add(bx(.4, 4.2, .4, '#C8D0DA', x, 2.1, 2.5));
  const esp = vidro(8, 3.6, { cor: '#A8C0D8', res: 1024 }); esp.position.set(0, 1.85, .02); port.add(esp);
  // rampa da garagem (desce de z = -4 até z = -13, em x = 8)
  const R0 = new THREE.Group(); R0.position.set(8, 0, -4); g.add(R0); const rp = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 9.4), toon('#4A4E58')); rp.rotation.x = -PI / 2 + .3; rp.position.set(0, -1.38, -4.5); R0.add(rp);
  for (const s of [-1, 1]) R0.add(bx(.3, 1, 9.6, '#C8D0DA', s * 2.35, -.9, -4.6)); R0.add(placaC(3.2, .5, (x, w, h) => { x.fillStyle = '#2A2E38'; x.fillRect(0, 0, w, h); letra(x, 'GARAGEM', w / 2, h / 2 + 2, h * .55, '#F2C230'); }));
  R0.children[R0.children.length - 1].position.set(0, 3.2, -1);
  // carros importados parados na garagem lá embaixo (silhuetas)
  for (let i = 0; i < 4; i++) { const cx = rb(1.8, .9, 4.2, ['#E8E8EC', '#1A1C22', '#C81A1A', '#2E4A8A'][i], 0, .45, 0, { out: .01, r: .2 }); cx.position.set(-1.2 + (i % 2) * 2.6 + 8, -2.4, -11 - Math.floor(i / 2) * 1); g.add(cx); }
  // árvores de condomínio e postes
  for (let x = -40; x <= 40; x += 10) { if (Math.abs(x - 8) < 4) continue; const a = new THREE.Group(); a.position.set(x, .1, -2.2); g.add(a); a.add(cyl(.12, .16, 2.4, '#6A4A30', 0, 1.2, 0, { seg: 6 })); a.add(sph(1.3, '#3E8A44', 0, 3.1, 0, { seg: 10, out: .01 })); }
  for (let i = 0; i < 5; i++) { const p = predioFundo(16, 30 + i * 7, 14, ['#B8C8D8', '#C8D4E0', '#A8B8C8'][i % 3], i + 40); p.position.set(-60 + i * 30 + (i > 1 ? 20 : 0), 0, -50); g.add(p); }
  return { g, esp, RAMPA: [8, -4], PORTARIA: [-4, -6], T };
}

// ================================================================= ESCADA CORTA-FOGO
/** Caixa de escada: porta corta-fogo (barra antipânico) na base em z = 2, lances em zigue-zague subindo. Placas de andar.
 *  andar(n) troca as placas. P.porta(u). Degrau i: y = i * .18, ao longo de x. */
export function escada(c) {
  c.background = new THREE.Color('#1E2228'); luzToon(c, { r: 8, pos: [1, 7, 2], ki: 1.1, hemi: .9, sky: '#E8ECF0', ground: '#3A3E44', key: '#F4F6FA' }); c.add(new THREE.AmbientLight('#C8D0DA', .4));
  const g = new THREE.Group(); c.add(g); const W = 4.4, D = 3.2, H = 7.2;
  const par = toonTex(rep(reboco('#BCC2C8'), 3, 4)); g.add(plano(W, D, toonTex(rep(pisoTex('granilite', '#9A9EA4', '#8A8E94'), 4, 3)), 0, 0, 0, -PI / 2));
  g.add(plano(W, H, par, 0, H / 2, -D / 2)); g.add(plano(D, H, par, -W / 2, H / 2, 0, 0, PI / 2)); g.add(plano(D, H, par, W / 2, H / 2, 0, 0, -PI / 2));
  { const f = plano(W, H, par, 0, H / 2, D / 2, 0, PI); g.add(f); }
  // lance 1: sobe de x = -1.4 até x = 1.4 junto à parede do fundo (z -1.0); patamar; lance 2 volta em z = .2
  const deg = []; for (let i = 0; i < 9; i++) { const d = rb(.32, .18 * (i + 1), 1.2, '#A8ACB2', -1.3 + i * .32, .09 * (i + 1), -.95, { out: .006 }); g.add(d); deg.push(d); }
  g.add(rb(1.2, .1, 2.6, '#A8ACB2', 1.6, 1.62, -.4, { out: .006 })); g.add(bx(1.2, 1.62, 2.6, '#9A9EA4', 1.6, .81, -.4));
  for (let i = 0; i < 9; i++) { const d = rb(.32, .18, 1.2, '#A8ACB2', 1.0 - i * .32, 1.71 + .18 * (i + 1) - .09, .3, { out: .006 }); g.add(d); deg.push(d); d.add(bx(.32, .03, 1.2, '#8A8E94', 0, -.1, 0)); }
  // corrimão amarelo
  const cm = toon('#F2C230'); const corr = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 3.4, 8), cm); corr.rotation.z = PI / 2 - Math.atan2(1.62, 2.9); corr.position.set(.1, 1.0 + .9, -.32); g.add(corr);
  // porta corta-fogo vermelha com barra (dobradiça em x = -1.6), na parede da frente (z = D/2)
  const dob = new THREE.Group(); dob.position.set(-1.65, 0, D / 2 - .03); g.add(dob); const fol = new THREE.Group(); fol.position.x = .5; dob.add(fol);
  fol.add(rb(1.0, 2.1, .06, '#C8302A', 0, 1.05, 0, { out: .01 })); fol.add(bx(.8, .05, .05, '#D8DCE2', 0, 1.05, -.06)); fol.add(bx(.22, .14, .02, '#F4F4F0', 0, 1.6, -.04));
  // placa de andar (trocável)
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.6, .6), new THREE.MeshToonMaterial({ map: tx })); pl.position.set(-W / 2 + .02, 1.9, -.2); pl.rotation.y = PI / 2; g.add(pl);
  const pl2 = pl.clone(); pl2.position.set(.4, 3.5, -D / 2 + .02); pl2.rotation.y = 0; g.add(pl2);
  let ult = -1; const andar = (n) => { if (n === ult) return; ult = n; const x = cv.getContext('2d'); x.fillStyle = '#2E7A4A'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#F4F4F0'; x.lineWidth = 10; x.strokeRect(10, 10, 236, 236); letra(x, String(n), 128, 140, 170, '#F4F4F0'); tx.needsUpdate = true; };
  andar(3);
  // luminária
  const lum = bx(.9, .06, .2, '#F4F8FF', 0, H - .2, 0); lum.material = emis('#F4F8FF', 1.4); g.add(lum); const pl3 = new THREE.PointLight('#F4F8FF', 6, 9, 1.4); pl3.position.set(0, H - .6, 0); g.add(pl3);
  return { g, porta: (u) => { dob.rotation.y = u * 1.5; }, andar, W, D, H, PORTA: [-1.15, D / 2] };
}

// ================================================================= 12º ANDAR: RECEPÇÃO
/** Recepção branca: balcão em z = 0 (frente +z), prancheta em cima, recepcionista atrás (z = -.7), segurança perto do elevador (x = -3). */
export function recepcao12(c) {
  c.background = new THREE.Color('#E8ECF2'); luzToon(c, { r: 10, pos: [2, 6, 5], ki: 1.4, hemi: 1.15, sky: '#FFFFFF', ground: '#B8C0C8', key: '#FFF8F0' });
  const g = new THREE.Group(); c.add(g); const W = 10, D = 8, H = 3;
  g.add(plano(W, D, toonTex(rep(pisoTex('porcelanato', '#E8E6E2', '#DCDAD4'), 8, 6)), 0, 0, 0, -PI / 2)); const par = toon('#F2F2EE');
  g.add(plano(W, H, par, 0, H / 2, -D / 2)); g.add(plano(D, H, par, -W / 2, H / 2, 0, 0, PI / 2)); g.add(plano(D, H, par, W / 2, H / 2, 0, 0, -PI / 2)); { const t = plano(W, D, toon('#F8F8F6'), 0, H, 0, PI / 2); g.add(t); }
  // janela panorâmica (fim de tarde laranja) na parede do fundo
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.2), new THREE.MeshBasicMaterial({ map: ctex(512, 160, (x, W2, H2) => { const gr = x.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, '#6A7AC8'); gr.addColorStop(.55, '#FFB070'); gr.addColorStop(1, '#C87A5A'); x.fillStyle = gr; x.fillRect(0, 0, W2, H2); const R = rng(3); for (let i = 0; i < 30; i++) { const w = 8 + R() * 20, h = 20 + R() * 60; x.fillStyle = 'rgba(60,50,80,.8)'; x.fillRect(i * 18, H2 - h, w, h); } }), toneMapped: false }));
  jan.position.set(0, 1.6, -D / 2 + .02); g.add(jan); for (let x = -3.5; x <= 3.5; x += 1.75) g.add(bx(.06, 2.2, .06, '#C8CCD2', x, 1.6, -D / 2 + .04));
  // balcão branco
  g.add(rb(2.8, 1.05, .3, '#F8F8F6', 0, .525, .15, { out: .012, r: .04 })); g.add(rb(3.0, .05, .5, '#E2E2DE', 0, 1.075, .1, { out: .006 })); g.add(rb(2.8, .05, .55, '#F0F0EC', 0, .74, -.42, { out: .008 })); for (const x of [-1.35, 1.35]) g.add(bx(.05, .72, .5, '#E2E2DE', x, .36, -.42));
  { const p = placaC(1.4, .22, (x, w, h) => { x.fillStyle = '#F8F8F6'; x.fillRect(0, 0, w, h); letra(x, 'RECEPÇÃO', w / 2, h / 2 + 2, h * .6, '#8A8E96', { peso: 600 }); }); p.position.set(0, .82, .31); g.add(p); }
  // computador da recepcionista
  g.add(rb(.5, .32, .03, '#1A1A1E', .6, 1.02, -.24, { out: .004 })); g.add(bx(.06, .1, .06, '#2A2A30', .6, .81, -.24)); g.add(rb(.42, .02, .14, '#2A2A30', .6, .775, -.6));
  // vaso, elevador
  g.add(cyl(.2, .16, .5, '#F2F2EE', 3.6, .25, -2.8, { seg: 14, out: .006 })); g.add(sph(.45, '#3E8A44', 3.6, .85, -2.8, { seg: 10, out: .01 }));
  for (const s of [-1, 1]) g.add(rb(.06, 2.2, .9, '#B8BEC8', -4.96, 1.1, -1.4 + s * .48, { out: .006 })); g.add(bx(.04, 2.3, .04, '#8A9098', -4.95, 1.15, -1.4));
  const P = prancheta(); P.g.position.set(-.6, 1.1, .05); P.g.rotation.y = .12; g.add(P.g);
  return { g, P, BALCAO: [0, 0], ELEV: [-4.4, -1.4] };
}

// ================================================================= QUITINETE À NOITE
/** Quitinete: cama em x = 1 (encostada na parede +x), janela grande na parede -z mostrando a cidade com janelas acesas e gente (sprites de números),
 *  mesinha com relógio digital, porta de madeira na parede +z (dobradiça x = -1.6). Q.relogio(txt). Q.porta(u, bate). */
export function quitinete(c) {
  c.background = new THREE.Color('#06081A'); c.add(new THREE.AmbientLight('#3A4A90', .5)); c.add(new THREE.HemisphereLight('#4A5AA8', '#100C0A', .45));
  const luar = new THREE.DirectionalLight('#8AA0E8', .9); luar.position.set(-2, 4, -5); c.add(luar);
  const g = new THREE.Group(); c.add(g); const W = 4.2, D = 3.8, H = 2.6;
  g.add(plano(W, D, toonTex(rep(pisoTex('madeira', '#6A4A32', '#5A3E2A'), 4, 4)), 0, 0, 0, -PI / 2)); const par = toon('#4A5470');
  g.add(plano(D, H, par, -W / 2, H / 2, 0, 0, PI / 2)); g.add(plano(D, H, par, W / 2, H / 2, 0, 0, -PI / 2)); { const t = plano(W, D, toon('#3A4460'), 0, H, 0, PI / 2); g.add(t); }
  // parede do fundo com vão da janela (4 peças)
  g.add(plano(W, .8, par, 0, .4, -D / 2)); g.add(plano(W, .4, par, 0, H - .2, -D / 2)); g.add(plano(.6, 1.4, par, -W / 2 + .3, 1.5, -D / 2)); g.add(plano(.6, 1.4, par, W / 2 - .3, 1.5, -D / 2));
  for (const [x, y, w, h] of [[0, .8, 3.0, .06], [0, 2.2, 3.0, .06], [-1.5, 1.5, .06, 1.4], [1.5, 1.5, .06, 1.4], [0, 1.5, .05, 1.4]]) g.add(bx(w, h, .08, '#2A2E3A', x, y, -D / 2));
  // parede da frente com a porta
  g.add(plano(W - 1.1, H, par, .55, H / 2, D / 2, 0, PI)); g.add(plano(1.1, .5, par, -W / 2 + .55, H - .25, D / 2, 0, PI));
  const dob = new THREE.Group(); dob.position.set(-W / 2 + .05, 0, D / 2 - .03); g.add(dob); const fol = new THREE.Group(); fol.position.x = .5; dob.add(fol);
  fol.add(rb(.98, 2.08, .05, '#8A5A32', 0, 1.04, 0, { out: .01 })); fol.add(cyl(.03, .03, .06, '#C8B070', .38, 1.0, -.04, { rot: [PI / 2, 0, 0], seg: 8 }));
  const lascas = []; for (let i = 0; i < 8; i++) { const l = bx(.03 + i % 3 * .01, .08, .02, '#C89A62', 0, 0, 0); l.visible = false; g.add(l); lascas.push({ l, v: [(i % 4 - 1.5) * .6, 1 + (i % 3) * .5, -1.4 - (i % 2)] }); }
  // cidade lá fora (prédios com janelas acesas; em algumas, gente com número)
  const fora = new THREE.Group(); fora.position.set(0, -12, -D / 2 - 18); g.add(fora); const R = rng(21);
  for (let i = 0; i < 12; i++) { const w = 5 + R() * 4, h = 18 + R() * 30; const tx = ctex(64, 128, (x, W2, H2) => { x.fillStyle = '#141A30'; x.fillRect(0, 0, W2, H2); for (let a = 0; a < 6; a++) for (let b = 0; b < 16; b++) { x.fillStyle = R() > .45 ? '#FFD890' : '#1E2440'; x.fillRect(4 + a * 10, 4 + b * 8, 6, 5); } });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 4), [toon('#141A30'), toon('#141A30'), toon('#141A30'), toon('#141A30'), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), toon('#141A30')]); m.position.set(-28 + i * 5.2, h / 2, -R() * 10); fora.add(m); }
  // cama, roupa de cama, mesinha, relógio digital
  const cm = cama ? cama(1.0, '#3E5E8E', '#5A3E2A') : null; if (cm) { cm.position.set(1.4, 0, .1); cm.rotation.y = PI / 2; g.add(cm); }
  g.add(rb(.5, .5, .4, '#6A4A32', 1.6, .25, 1.45, { out: .008 }));
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  g.add(rb(.26, .1, .1, '#141418', 1.6, .55, 1.45, { r: .02 })); const rel = new THREE.Mesh(new THREE.PlaneGeometry(.22, .08), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); rel.position.set(1.6, .55, 1.393); rel.rotation.y = PI; g.add(rel);
  let ult = ''; const relogio = (s) => { if (s === ult) return; ult = s; const x = cv.getContext('2d'); x.fillStyle = '#0A0A0C'; x.fillRect(0, 0, 256, 96); x.font = "800 72px 'IBM Plex Mono', monospace"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#FF2A2A'; x.shadowBlur = 14; x.fillStyle = '#FF3A3A'; x.fillText(s, 128, 52); tx.needsUpdate = true; };
  relogio('23:59'); const luzRel = new THREE.PointLight('#FF4A3A', .6, 1.2, 1.5); luzRel.position.set(1.6, .7, 1.3); g.add(luzRel);
  const luzCel = new THREE.PointLight('#9AC8FF', 1.6, 1.4, 1.6); g.add(luzCel);
  let vel = 0; const Q = { g, fora, relogio, luzCel, W, D, H, CAMA: [1.4, .1], PORTA: [-W / 2 + .55, D / 2] };
  const luzCor = new THREE.PointLight('#FFC880', 0, 6, 1.4); luzCor.position.set(-1.5, 1.9, D / 2 + .6); g.add(luzCor);
  Q.porta = (u, tq, t) => { luzCor.intensity = 4 * Math.min(1, u * 2); dob.rotation.y = u * 1.75 + (tq > 0 ? Math.sin(t * 60) * .02 * tq : 0); lascas.forEach((s, i) => { const a = u > 0 ? Math.min(u * 1.2, 1) : 0; s.l.visible = a > 0 && a < 1; s.l.position.set(-W / 2 + .98 + s.v[0] * a * .6, 1.0 + s.v[1] * a * .5 - a * a * 1.2, D / 2 - .1 + s.v[2] * a * .6); s.l.rotation.set(a * 6 + i, a * 4, 0); }); };
  return Q; }

// ================================================================= VAN POR DENTRO
/** Van por dentro (frente para +z): bancos laterais em x = ±.7 (de frente um pro outro), janelas laterais com luzes da rua correndo,
 *  luz azul do painel. V.luzes(t). Reflexo na janela direita (x = +.98): V.esp (vidro). */
export function vanDentro(c) {
  c.background = new THREE.Color('#04060E'); c.add(new THREE.AmbientLight('#3A4A8A', .55)); const az = new THREE.PointLight('#3A7AFF', 3.5, 4, 1.4); az.position.set(0, 1.6, 1.6); c.add(az);
  const g = new THREE.Group(); c.add(g); const W = 2.0, L = 3.6, H = 1.75;
  g.add(plano(W, L, toon('#2A2C34'), 0, 0, 0, -PI / 2)); { const t = plano(W, L, toon('#3A3E48'), 0, H, 0, PI / 2); g.add(t); }
  const par = toon('#4A4E58'); g.add(plano(W, H, par, 0, H / 2, -L / 2)); g.add(plano(W, H, par, 0, H / 2, L / 2, 0, PI));
  for (const s of [-1, 1]) { g.add(plano(L, .85, par, s * W / 2, .425, 0, 0, -s * PI / 2)); g.add(plano(L, .3, par, s * W / 2, H - .15, 0, 0, -s * PI / 2));
    g.add(rb(.5, .45, 2.6, '#1E2026', s * .72, .225, 0, { out: .006, r: .04 })); g.add(rb(.12, .5, 2.6, '#1E2026', s * .93, .7, 0, { out: .006, r: .03 })); }
  // janelas (laterais): por trás, a rua passa (faixas de luz)
  const fx = []; for (const s of [-1, 1]) { const bg = new THREE.Mesh(new THREE.PlaneGeometry(L, .6), new THREE.MeshBasicMaterial({ color: '#0A0E1E' })); bg.position.set(s * (W / 2 + .3), 1.15, 0); bg.rotation.y = -s * PI / 2; g.add(bg);
    for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.4 + (i % 3) * .3, .08 + (i % 2) * .1), basic(['#FFC870', '#FF5A8A', '#6AD8FF', '#FFF0C0'][i % 4], .9, true)); l.position.set(s * (W / 2 + .25), 1.0 + (i % 3) * .15, 0); l.rotation.y = -s * PI / 2; g.add(l); fx.push({ l, s, ph: i * .17, v: 1 + (i % 3) * .4 }); } }
  const esp = vidro(1.4, .5, { cor: '#4A5A78', res: 1024 }); esp.position.set(W / 2 - .02, 1.15, .4); esp.rotation.y = -PI / 2; g.add(esp);
  // luzes da rua deslizando pelos rostos
  const luzRua = new THREE.PointLight('#FFB870', 0, 2.5, 1.5); g.add(luzRua);
  const V = { g, esp, W, L, H, BANCO: [.72, -.72] };
  V.luzes = (t) => { fx.forEach((f) => { const z = ((t * f.v * .9 + f.ph) % 1) * (L + 1) - (L + 1) / 2; f.l.position.z = -f.s * z; }); const ph = (t * .7) % 1; luzRua.position.set(0, 1.4, L / 2 - ph * L); luzRua.intensity = .5 * Math.sin(PI * ph); };
  return V; }

// ================================================================= SALA DO MAPA: maquete do complexo químico
/** 6 tanques brancos (o 4º maior), canos. T.raioX(u) deixa o tanque 4 transparente com o cloro dentro. T.racha(u). T.nuvem(u, t). */
export function complexoQuimico() { const g = new THREE.Group(); const tanques = [];
  const pos6 = [[-.5, -.3, .18], [-.1, -.35, .18], [.3, -.32, .18], [-.3, .1, .3], [.15, .15, .18], [.5, .1, .18]];
  pos6.forEach(([x, z, r], i) => { const h = i === 3 ? .42 : .26; const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t);
    const mat = new THREE.MeshToonMaterial({ color: '#F2F4F6', transparent: true, opacity: 1 }); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), mat); c.position.y = h / 2; t.add(c); const top = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 8, 0, PI * 2, 0, PI / 2), mat); top.position.y = h; top.scale.y = .3; t.add(top);
    tanques.push({ t, mat, h, r }); });
  for (let i = 0; i < 5; i++) g.add(cyl(.012, .012, .5, '#B8BEC8', -.3 + i * .18, .06, -.1, { rot: [PI / 2, 0, 0], seg: 6 }));
  const T4 = tanques[3]; const cloro = new THREE.Mesh(new THREE.CylinderGeometry(T4.r * .94, T4.r * .94, T4.h * .82, 28), basic('#C8E83A', .85, true)); cloro.position.y = T4.h * .41; cloro.visible = false; T4.t.add(cloro);
  const rach = new THREE.Mesh(new THREE.PlaneGeometry(.025, .2), basic('#FFF06A', 1, true)); rach.position.set(0, T4.h * .5, T4.r + .002); rach.scale.y = 0; T4.t.add(rach);
  const regua = holoPlaca(.12, .3, (x, W, H) => { x.strokeStyle = '#6AF0FF'; x.lineWidth = 6; x.beginPath(); x.moveTo(W * .3, 6); x.lineTo(W * .3, H - 6); x.stroke(); for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(W * .3, 6 + i * (H - 12) / 4); x.lineTo(W * .55, 6 + i * (H - 12) / 4); x.stroke(); } letra(x, '2 M', W * .7, H / 2, W * .28, '#6AF0FF'); }, { normal: true });
  regua.position.set(.09, T4.h * .5, T4.r + .02); regua.visible = false; T4.t.add(regua);
  // nuvem: muitas esferas verde-amareladas que saem da rachadura e são empurradas pra direção (dx, dz)
  const nuv = []; const R = rng(7); const mn = new THREE.MeshBasicMaterial({ color: '#C8E83A', transparent: true, opacity: .5, depthWrite: false, toneMapped: false });
  for (let i = 0; i < 60; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.05 + R() * .07, 10, 8), mn); s.visible = false; g.add(s); nuv.push({ s, a: R(), b: R(), c: R() }); }
  const T = { g, tanques, T4 };
  T.raioX = (u) => { T4.mat.opacity = 1 - .75 * u; cloro.visible = u > .05; cloro.material.opacity = .85 * u; };
  T.racha = (u) => { rach.scale.y = u; regua.visible = u > .3; rach.material.opacity = .7 + .3 * Math.sin(u * 30); };
  /** u = 0..1 quanto a nuvem já andou; destino (dx,dz) em coordenadas do grupo. */
  T.nuvem = (u, t, dx = -1.8, dz = -.9) => { const x0 = -.3, z0 = .1 + T4.r; nuv.forEach((n, i) => { const k = Math.max(0, u - n.a * .25); n.s.visible = k > 0; if (!k) return; const d = Math.min(1, k * 1.3);
      n.s.position.set(x0 + dx * d + (n.b - .5) * .5 * d + Math.sin(t * 2 + i) * .02, .15 + n.c * .25 + d * .1, z0 + dz * d + (n.c - .5) * .5 * d); n.s.scale.setScalar(.6 + d * 2.2); }); mn.opacity = .45 * Math.min(1, u * 4); };
  return T; }

/** Seta de vento azul (plana, animada). */
export function setaVento(comp = .6) { const s = new THREE.Shape(); s.moveTo(0, -.03); s.lineTo(comp * .75, -.03); s.lineTo(comp * .75, -.08); s.lineTo(comp, 0); s.lineTo(comp * .75, .08); s.lineTo(comp * .75, .03); s.lineTo(0, .03); s.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), basic('#4AB8FF', .8, true)); m.rotation.x = -PI / 2; return m; }

/** Painel com 40 cartões holográficos (8 x 5). P.cartao(i) → mesh; P.xis(i, u) marca X vermelho; títulos fixos nos 2 primeiros. */
export function painelCartoes() { const g = new THREE.Group(); const C = []; const tit = ['EVACUAR TUDO', 'CONSERTAR TANQUE', 'ESVAZIAR TANQUE', 'MURO DE CONTENÇÃO', 'AVISAR NA TV', 'BLOQUEAR VENTO', 'RODÍZIO DE SAÍDA', 'ABRIGOS'];
  for (let i = 0; i < 40; i++) { const t = tit[i] || ('PLANO ' + (i + 1)); const n = i === 0 ? '3' : '8';
    const m = holoPlaca(.5, .34, (x, W, H) => { x.fillStyle = 'rgba(20,80,160,.55)'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(110,230,255,.95)'; x.lineWidth = 6; x.strokeRect(4, 4, W - 8, H - 8); letra(x, t, W / 2, H * .36, H * (t.length > 12 ? .11 : .14), '#E8FAFF'); letra(x, n, W / 2, H * .72, H * .3, '#FF5A5A'); }, { normal: true });
    const xis = new THREE.Group(); for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.56, .045), basic('#FF2A2A', .95, true)); l.rotation.z = s * .6; xis.add(l); } xis.position.z = .005; xis.scale.setScalar(0); m.add(xis);
    m.position.set(-1.75 + (i % 8) * .5, 2.4 - Math.floor(i / 8) * .38, 0); g.add(m); C.push({ m, xis, base: m.position.clone() }); }
  return { g, C, xis: (i, u) => { C[i].xis.scale.setScalar(Math.min(1, u * 1.3) * (1 + .15 * Math.sin(Math.min(1, u) * PI))); } }; }
