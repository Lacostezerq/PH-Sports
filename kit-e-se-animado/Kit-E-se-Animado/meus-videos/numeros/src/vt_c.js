// BLOCO 4 — a conta piora (dias 27–30), o plano, a noite até Peirópolis, 1898, 1770, 1514 e o espirro (fala 12).
import { T, THREE, cena, ator, rosto, soma, vivo, vivoS, clamp, lerp, easeIO, easeOut, smooth, cabeca, G, camK, cam2,
  ESCURO, LEMBRA, E62, E1898, E1770, E1514, FUTURO, fixo, traj, chacoalha, sprite, deitado, emPe } from './vt_comum.js';
import { andar, ofego, correr } from './mov.js';
import { salaPedra } from './vt_museu.js';
import { canetaAzul } from './vt_casa.js';
import { praca62, guardanapo3D } from './vt_lugB.js';
import { era, peDeManga, galpao, cerca, maloca, fogueira, rocha } from './vt_eras.js';
import { mula } from './vt_bichos.js';
import { toon, cyl, sph, rb, bx, ctex } from './motor/toon.js';
import { GUI_PIJAMA_T, CORONEL, CAPATAZ, TROPEIRO, INDIGENA, CRIANCA_IND } from './vt_elenco.js';
import { alcanca } from './ik.js';

const PI = Math.PI;
const plano = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; return m; };
const sentado = (t, o = {}) => soma({ hipL: [88, 6], hipR: [88, 6], knL: 88, knR: 88, lean: 4, shL: [18, 10], elL: 40, shR: [18, 10], elR: 40 }, vivoS(t, 1, .4), o);
function banco(g) { g.root.rotation.set(0, 0, 0); g.place(0, .12, .45 - .28 * (g.root.scale.x || 1), 0); }
/** Sentado no chão encostado em algo (costas retas, joelhos pra cima). */
const noChao = (t, o = {}) => soma({ bob: -.48, lean: -8, hipL: [80, 14], hipR: [80, 12], knL: 34, knR: 26, shL: [8, 16], elL: 40, shR: [8, 16], elR: 40 }, vivoS(t, 3, .3), o);
const agachado = (t, o = {}) => soma({ bob: -.42, lean: 26, hipL: [100, 10], hipR: [96, 12], knL: 128, knR: 124, shL: [40, 12], elL: 60, shR: [46, 10], elR: 70, headX: -18 }, vivoS(t, 4, .3), o);

// ---------------------------------------------------------------- telas 2D (mapas antigos, "visão do futuro")
function telaViva(c, desenho, o = {}) { const W = 1600, H = 900; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .9), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); c.add(m); c.background = new THREE.Color(o.bg || '#0A0806');
  return (t, u, k) => { desenho(x, W, H, t, u, k); tx.needsUpdate = true; }; }
let SM = 7; const rr = () => { SM = (SM * 16807) % 2147483647; return SM / 2147483647; };
const PERG = (() => { SM = 7; const p = []; for (let i = 0; i < 900; i++) p.push([rr(), rr(), rr()]); return p; })();
function pergaminho(x, W, H) { x.fillStyle = '#E6D3A4'; x.fillRect(0, 0, W, H); PERG.forEach(([a, b, c]) => { x.fillStyle = c > .5 ? 'rgba(120,90,50,.08)' : 'rgba(255,245,220,.12)'; x.fillRect(a * W, b * H, 3 + c * 10, 2 + c * 6); });
  x.strokeStyle = 'rgba(110,80,40,.22)'; x.lineWidth = 2; for (let i = 1; i < 12; i++) { x.beginPath(); x.moveTo(i * W / 12, 0); x.lineTo(i * W / 12, H); x.stroke(); } for (let i = 1; i < 7; i++) { x.beginPath(); x.moveTo(0, i * H / 7); x.lineTo(W, i * H / 7); x.stroke(); }
  const gr = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .62); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(70,40,10,.55)'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  // rosa dos ventos
  x.save(); x.translate(W - 150, H - 140); x.strokeStyle = '#6A4A2A'; x.fillStyle = '#6A4A2A'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 60, 0, 7); x.stroke(); for (let i = 0; i < 4; i++) { x.rotate(PI / 2); x.beginPath(); x.moveTo(0, -80); x.lineTo(12, 0); x.lineTo(-12, 0); x.fill(); } x.restore(); }
// contornos simplificados (caixa unitária)
const AS = [[.32, 0], [.5, .02], [.62, .1], [.8, .2], [.86, .26], [.74, .42], [.66, .5], [.56, .62], [.44, .76], [.38, .9], [.33, 1], [.28, .9], [.3, .72], [.26, .52], [.12, .36], [.04, .24], [.12, .1], [.22, .04]];
const AF = [[.12, 0], [.42, -.04], [.62, .02], [.74, .18], [.9, .26], [.76, .36], [.7, .52], [.62, .7], [.54, .88], [.44, .92], [.38, .78], [.36, .6], [.32, .46], [.22, .42], [.06, .38], [0, .28], [.02, .12]];
const AN = [[.1, .1], [.3, 0], [.6, .02], [.86, .1], [.8, .26], [.66, .36], [.6, .5], [.5, .64], [.44, .76], [.36, .7], [.26, .52], [.16, .36], [0, .24]];
const EU = [[0, .1], [.2, 0], [.5, -.04], [.8, 0], [1, .08], [.94, .3], [.8, .42], [.66, .4], [.6, .56], [.5, .5], [.36, .38], [.22, .4], [.1, .32], [.02, .24]];
const AU = [[0, .2], [.3, 0], [.7, .04], [1, .3], [.9, .7], [.5, .9], [.1, .7]];
const AT = [[0, .3], [.3, 0], [.7, 0], [1, .3], [.8, .7], [.2, .7]];
function forma(x, P, ox, oy, sx, sy, ang = 0) { x.beginPath(); const pt = (p) => { const a = (p[0] - .5) * sx, b = (p[1] - .5) * sy; return [ox + a * Math.cos(ang) - b * Math.sin(ang), oy + a * Math.sin(ang) + b * Math.cos(ang)]; };
  const Q = P.map(pt); x.moveTo((Q[0][0] + Q[Q.length - 1][0]) / 2, (Q[0][1] + Q[Q.length - 1][1]) / 2); for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } x.closePath(); }
const terra = (x, P, ox, oy, sx, sy, ang, cor = '#B8A06A') => { forma(x, P, ox, oy, sx, sy, ang); x.fillStyle = cor; x.fill(); x.strokeStyle = '#5A3E1E'; x.lineWidth = 5; x.stroke(); };
const rotulo = (x, s, px, py, f = 40) => { x.fillStyle = '#5A3E1E'; x.font = `italic 700 ${f}px Georgia, serif`; x.textAlign = 'center'; x.fillText(s, px, py); };
function mar(x, W, H) { x.strokeStyle = 'rgba(70,90,110,.25)'; x.lineWidth = 2; for (let i = 0; i < 40; i++) { const px = (i * 397) % W, py = (i * 211) % H; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 15, py - 8, px + 30, py); x.quadraticCurveTo(px + 45, py + 8, px + 60, py); x.stroke(); } }
/** Dia 27: América do Sul e África se encaixando. */
const mapaGondwana = (x, W, H, t, u, k) => { pergaminho(x, W, H); mar(x, W, H); const j = easeIO(clamp(k * 1.3)); const sep = lerp(150, 0, j), rot = lerp(.18, .32, j);
  terra(x, AS, W / 2 - 200 - sep, H / 2 + 40, 430, 620, rot); terra(x, AF, W / 2 + 170 + sep, H / 2 - 20, 520, 620, -.05);
  rotulo(x, 'AMÉRICA DO SUL', W / 2 - 230 - sep, H / 2 + 70, 34); rotulo(x, 'ÁFRICA', W / 2 + 200 + sep, H / 2, 40); x.globalAlpha = j; rotulo(x, 'grudadas', W / 2, 150, 52); x.globalAlpha = 1; };
/** Dia 28: um continente só. */
const mapaPangeia = (x, W, H, t, u, k) => { pergaminho(x, W, H); mar(x, W, H); const j = easeOut(clamp(k * 1.4)); const cx = W / 2, cy = H / 2 + 10, s = lerp(.85, 1, j);
  const P = [[AN, -260, -170, 420, 330, .2], [AS, -150, 160, 330, 420, .35], [AF, 90, 70, 420, 480, -.05], [EU, 260, -170, 640, 300, 0], [AT, 60, 330, 420, 160, 0], [AU, 300, 250, 260, 170, .3]];
  const corpo = (st, lw, cor) => P.forEach(([F, ox, oy, sx, sy, a]) => { forma(x, F, cx + ox * s, cy + oy * s, sx * s, sy * s, a); if (st) { x.lineWidth = lw; x.lineJoin = 'round'; x.strokeStyle = cor; x.stroke(); } else { x.fillStyle = cor; x.fill(); } });
  corpo(true, 70, '#5A3E1E'); corpo(true, 60, '#B8A06A'); corpo(false, 0, '#B8A06A'); rotulo(x, 'PANGEIA', cx + 40, cy + 20, 64); };
/** Dias de 1500: navio chegando e pontos vermelhos se espalhando pelas Américas. */
const PTS = (() => { SM = 11; const p = []; for (let i = 0; i < 520; i++) p.push([rr(), rr(), rr(), rr()]); return p; })();
function mapaDoenca(x, W, H, t, u, k, o = {}) { pergaminho(x, W, H); mar(x, W, H); const ax = W * .36, an = [ax - 60, H * .3], as = [ax + 50, H * .7];
  const americas = () => { forma(x, AN, an[0], an[1], 440, 300, .1); forma(x, AS, as[0], as[1], 260, 360, .3); };
  forma(x, AN, an[0], an[1], 440, 300, .1); x.fillStyle = '#B8A06A'; x.fill(); x.strokeStyle = '#5A3E1E'; x.lineWidth = 5; x.stroke(); forma(x, AS, as[0], as[1], 260, 360, .3); x.fill(); x.stroke();
  forma(x, EU, W * 1.02, H * .18, 640, 340, 0); x.fill(); x.stroke(); forma(x, AF, W * .98, H * .62, 420, 520, 0); x.fill(); x.stroke();
  const chega = o.fase ? 1 : smooth(clamp(u / 2.6)); const nav = [lerp(W * .9, ax + 210, chega), lerp(H * .45, H * .6, chega) + Math.sin(t * 3) * 4]; const ori = [ax + 150, H * .62];
  // espalhando (clip no contorno das Américas)
  const sp = o.fase ? 1 + u * .2 : clamp((u - 2.2) / 3.5); if (sp > 0) { x.save(); americas(); x.clip(); PTS.forEach(([a, b, c, d]) => { const lim = sp * (1 + d * .4); if (a > lim) return; const ang = b * PI * 2, r = (a / Math.max(.01, lim)) * Math.min(1.2, lim) * 620 * (.4 + c * .6);
      const px = ori[0] + Math.cos(ang) * r * 1.0 - Math.abs(Math.cos(ang)) * r * .55, py = ori[1] + Math.sin(ang) * r * 1.05; const pul = .7 + .3 * Math.sin(t * 5 + d * 9);
      x.fillStyle = `rgba(210,30,30,${.75 * pul})`; x.beginPath(); x.arc(px, py, 7 + c * 6, 0, 7); x.fill(); }); if (o.fase) { x.fillStyle = `rgba(60,0,0,${clamp(u / 4) * .28})`; x.fillRect(0, 0, W, H); } x.restore(); }
  // navio
  if (!o.fase) { x.save(); x.translate(nav[0], nav[1]); x.fillStyle = '#4A2E16'; x.beginPath(); x.moveTo(-50, 0); x.lineTo(50, 0); x.lineTo(36, 22); x.lineTo(-36, 22); x.fill(); x.fillRect(-3, -70, 6, 70); x.fillStyle = '#F4EEDC'; x.strokeStyle = '#4A2E16'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(4, -64); x.quadraticCurveTo(40, -40, 4, -8); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-4, -60); x.quadraticCurveTo(-34, -38, -4, -12); x.fill(); x.stroke(); x.restore(); }
  rotulo(x, 'AMÉRICA', an[0] - 20, an[1] + 10, 40); }

/** Folhas grandes em primeiro plano (pra espiar "entre as folhas"). */
function folhas(c, L, cor = '#2E5A26') { const tx = ctex(256, 512, (x, W, H) => { x.fillStyle = cor; x.beginPath(); x.moveTo(W / 2, 0); x.quadraticCurveTo(W, H * .4, W / 2, H); x.quadraticCurveTo(0, H * .4, W / 2, 0); x.fill(); x.strokeStyle = 'rgba(200,230,160,.5)'; x.lineWidth = 6; x.beginPath(); x.moveTo(W / 2, 10); x.lineTo(W / 2, H - 10); x.stroke();
  for (let i = 1; i < 8; i++) { x.lineWidth = 3; x.beginPath(); x.moveTo(W / 2, i * H / 9); x.lineTo(W * .2, i * H / 9 + 50); x.moveTo(W / 2, i * H / 9); x.lineTo(W * .8, i * H / 9 + 50); x.stroke(); } });
  const mt = new THREE.MeshToonMaterial({ map: tx, transparent: true, alphaTest: .5, side: THREE.DoubleSide }); const F = L.map(([px, py, pz, s, rz, ry]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.5 * s, 1 * s), mt); m.position.set(px, py, pz); m.rotation.set(0, ry || 0, rz); m.castShadow = true; c.add(m); m.userData.rz = rz; return m; });
  return (t, ab = 0) => F.forEach((m, i) => { m.rotation.z = m.userData.rz + Math.sin(t * 1.3 + i) * .03 + ab * (m.position.x > 0 ? -.6 : .6); }); }
/** Estrada de terra (faixa ao longo de z). */
function estrada(c, x0 = 0, w = 2.6, cor = '#9A7A52') { const tx = ctex(128, 512, (x, W, H) => { x.fillStyle = cor; x.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { x.fillStyle = i % 2 ? 'rgba(60,40,20,.15)' : 'rgba(255,240,200,.12)'; x.fillRect((i * 37) % W, (i * 91) % H, 4, 3); } x.fillStyle = 'rgba(60,40,20,.18)'; x.fillRect(W * .25, 0, 10, H); x.fillRect(W * .7, 0, 10, H); });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1, 60); const m = plano(w, 240, new THREE.MeshToonMaterial({ map: tx }), x0, .012, -60, -PI / 2); c.add(m); return m; }
/** Bengala presa entre a mão e a ponta. */
function bengala() { const g = new THREE.Group(); const b = cyl(.012, .014, 1, '#2A1A10', 0, .5, 0, { seg: 8 }); g.add(b); g.add(sph(.03, '#C8A850', 0, 1, 0, { seg: 8 })); return g; }
function liga(m, a, b) { const d = b.clone().sub(a); const L = d.length(); m.position.copy(b); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
/** Feixes de luz entrando pelas frestas do galpão. */
function feixes(c, n = 5) { const L = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.12, 4.2), new THREE.MeshBasicMaterial({ color: '#FFE6B0', transparent: true, opacity: .12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  m.position.set(-2.2 + i * 1.1, 1.6, -.4); m.rotation.set(0, .3, .55); c.add(m); L.push(m); } return L; }

/** Lugar fixo (Peirópolis): Gui encostado/dormindo. Mesmo enquadramento nos flashes. */
const LUGAR = { cam: [2.6, 1.3, 3.6], alvo: [0, .7, 0] };

export const ATO_C = [
  // ================================================================ A CONTA PIORA
  // D1 — "e ficou pior": mais 4 linhas no guardanapo, tremendo
  cena(T(12, 0), T(12, 'dia vinte e sete'), { fov: 30, bg: '#E8E2D4' }, (c) => { const gd = guardanapo3D(); c.add(gd); gd.scale.setScalar(4); c.add(new THREE.AmbientLight('#FFF4E6', 1.6)); const cn = canetaAzul(); c.add(cn);
    return (t, k, cm, u) => { const L = 26 + clamp(k * 1.15) * 4; const rola = (L - 12) * 34; gd.desenha(L, { rola, treme: 1, t }); const i = Math.min(29, Math.floor(L)); const yl = .6 - (i * 34 - rola + 50) / 600 * 1.2; const xl = -.4 + .55 * (L % 1);
      cn.position.set(xl + Math.sin(t * 40) * .006, yl - .02 + Math.sin(t * 33) * .006, .08); cn.rotation.set(.4, 0, -.5); traj(cm, [0, -.05, 1.2], [0, -.15, 1.02], [0, -.05, 0], [0, -.15, 0], easeIO(k)); chacoalha(cm, .002, t, 5); return { vig: .55, sat: .85, tint: '#FFF4EC' }; }; }),
  // D2 — dia 27: América do Sul e África grudadas (mapa antigo, visão do futuro)
  cena(T(12, 'dia vinte e sete'), T(12, 'dia vinte e oito'), { fov: 30 }, (c) => { const D = telaViva(c, mapaGondwana); return (t, k, cm, u) => { D(t, u, k); traj(cm, [0, 0, 1.62], [0, 0, 1.45], [0, 0, 0], [0, 0, 0], easeIO(k)); return { ...FUTURO, vig: 1.1 }; }; }),
  // D3 — dia 28: Pangeia
  cena(T(12, 'dia vinte e oito'), T(12, 'dia vinte e nove'), { fov: 30 }, (c) => { const D = telaViva(c, mapaPangeia); return (t, k, cm, u) => { D(t, u, k); traj(cm, [0, -.02, 1.45], [0, 0, 1.62], [0, 0, 0], [0, 0, 0], easeIO(k), .02); return { ...FUTURO, vig: 1.1 }; }; }),
  // D4 — dia 29: rocha nua, mar com vida estranha (estromatólitos), nada verde
  cena(T(12, 'dia vinte e nove'), T(12, 'e no dia trinta'), { fov: 40 }, (c) => { const E = era(c, 'semPlanta', { livre: [[0, 0, 6]] }); const m = plano(300, 120, new THREE.MeshToonMaterial({ color: '#3E7E8E', transparent: true, opacity: .95 }), 0, .03, -70, -PI / 2); c.add(m);
    const est = []; for (let i = 0; i < 16; i++) { const s = sph(.5 + (i % 4) * .25, i % 2 ? '#5A6A4A' : '#6A6A52', -14 + (i * 7.3) % 28, 0, -12.5 - (i * 3.1) % 5, { seg: 10 }); s.scale.y = .45; c.add(s); est.push(s); }
    const onda = []; for (let i = 0; i < 6; i++) { const w = plano(60, .25, new THREE.MeshBasicMaterial({ color: '#DCE8EC', transparent: true, opacity: .5 }), 0, .05, -10.5 - i * .2, -PI / 2); c.add(w); onda.push(w); }
    return (t, k, cm, u) => { E.anima(t); onda.forEach((w, i) => { w.position.z = -10.2 - ((t * .4 + i / 6) % 1) * 2; w.material.opacity = .4 * Math.sin(((t * .4 + i / 6) % 1) * PI); });
      traj(cm, [3, 2.6, 6], [1.5, 2.2, 3.5], [0, .2, -14], [0, .2, -14], easeIO(k)); return { ...FUTURO, vig: 1.0, sat: .6, tint: '#D8D8E8' }; }; }),
  // D5 — dia 30: céu alaranjado, rocha, nenhum ser vivo
  cena(T(12, 'e no dia trinta'), T(12, 'se aquilo não parasse'), { fov: 42 }, (c) => { const E = era(c, 'semAr', { livre: [[0, 0, 6]] }); const P = []; for (let i = 0; i < 70; i++) { const s = sprite('#E8A070', .08 + (i % 5) * .03, .5); s.position.set((i * 7.7) % 30 - 15, .2 + (i * 1.3) % 4, -(i * 3.7) % 25); s.userData.b = s.position.clone(); c.add(s); P.push(s); }
    return (t, k, cm, u) => { E.anima(t); P.forEach((s, i) => { s.position.x = s.userData.b.x + ((t * 1.6 + i) % 8) - 4; s.position.y = s.userData.b.y + Math.sin(t + i) * .2; }); traj(cm, [-2, 1.2, 7], [-.5, 1.0, 4.5], [0, 1.4, -20], [0, 1.2, -20], easeIO(k)); return { ...FUTURO, vig: 1.0, sat: .9, tint: '#FFC8A0' }; }; }),
  // D6 — "se aquilo não parasse... morrer sufocado": ele no banco, mão no peito, respirando mal
  cena(T(12, 'se aquilo não parasse'), T(12, 'mas a pedra dizia'), { fov: 30 }, (c) => { const P = praca62(c); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0);
    return (t, k, cm, u) => { banco(g); const b = Math.sin(t * 6.5); g.pose(sentado(t, soma(ofego(t, 1.2), { shR: [62, -6], elR: 118, shL: [40, 10], elL: 70, headX: -4 + b * 3 }))); rosto(g, null, t, u > 1.5 ? 'medo' : 'preocupado', { mouth: { open: .25 + .15 * b, round: .6 }, look: [0, -.1] });
      camK(cm, g, k, { d: [1.5, 1.05], a: [-15, 10], y: [-.02, -.04] }); return { ...P.FX, ...E62, vig: .78, tint: '#F4D8C0' }; }; }),
  // D7 — "mas a pedra dizia uma coisa": flash da pedra, a PEGADA (só a pegada, letras fora do quadro)
  cena(T(12, 'mas a pedra dizia'), T(12, 'e ele tinha uma teoria'), { fov: 30, bg: '#000' }, (c) => { const S = salaPedra(c, { escuro: true }); S.lanterna.intensity = 5; S.lanterna.position.set(-.2, 1.7, .4); S.lanterna.target.position.set(-.09, 1.08, 0); const PG = [-.087, 1.081, 0];
    return (t, k, cm) => { S.anima(t); traj(cm, [-.45, 1.55, .55], [-.24, 1.38, .3], [-.11, 1.08, .01], PG, easeIO(k)); return { ...ESCURO, bloom: .35, bloomT: .85, sat: .6, tint: '#FFF6EC', focus: .42, range: .12, vig: .8 }; }; }),
  // D8 — "e ele tinha uma teoria... talvez fazer a pegada fosse o fim": rosto decidido olhando o guardanapo
  cena(T(12, 'e ele tinha uma teoria'), T(12, 'então o plano'), { fov: 30 }, (c) => { const P = praca62(c); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0);
    return (t, k, cm, u) => { banco(g); g.pose(sentado(t, { shR: [50, 6], elR: 90, shL: [50, 6], elL: 90, headX: lerp(22, 4, smooth(clamp((u - 2.5) / 1))) })); rosto(g, null, t, u > 3 ? 'determinado' : 'preocupado', { look: [0, u > 3 ? 0 : -.5] });
      camK(cm, g, k, { d: [1.25, 1.0], a: [25, 8], y: [0, -.02] }); return { ...P.FX, ...E62, vig: .6 }; }; }),
  // D9 — "então o plano era simples e impossível... sem sair de perto": ele se levanta e olha pra longe
  cena(T(12, 'então o plano'), T(12, 'ele andou os vinte'), { fov: 36 }, (c) => { const P = praca62(c); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0);
    return (t, k, cm, u) => { const q = smooth(clamp((u - 1.2) / 1.2)); if (q <= 0) { banco(g); g.pose(sentado(t, { headX: 6 })); } else { g.root.rotation.set(0, 0, 0); g.place(0, .12 + q * .45, lerp(.45 - .28 * g.root.scale.x, 0, q), 0); g.pose(soma(vivo(t, 2), { hipL: [88 * (1 - q), 6], hipR: [88 * (1 - q), 6], knL: 88 * (1 - q), knR: 88 * (1 - q), lean: 4 + 20 * Math.sin(q * PI), headX: -4, shL: [6, 10], shR: [6, 10], elL: 20, elR: 20 })); }
      rosto(g, null, t, 'determinado', { look: [0, .1] }); traj(cm, [2.2, 1.0, 3.8], [1.4, 1.1, 2.6], [0, 1.0, 0], [0, 1.25, 0], easeIO(k)); return { ...P.FX, ...E62 }; }; }),
  // D10 — "ele andou os vinte quilômetros naquela noite": time-lapse, estrada de terra, lua
  cena(T(12, 'ele andou os vinte'), T(12, 'e dormiu encostado'), { fov: 40 }, (c) => { const E = era(c, '1962noite', { livre: [[0, 0, 4], [0, -30, 4], [0, -15, 4], [0, 15, 4]] }); estrada(c); const g = ator(c, GUI_PIJAMA_T, 0, 0, PI); const lu = new THREE.DirectionalLight('#9AAAE8', .9); lu.position.set(-20, 30, -40); c.add(lu);
    return (t, k, cm, u) => { E.anima(t); const z = 6 - u * 3.6; g.place(.2, z, 0, PI); g.pose(andar(t, { f: 2.6, amp: 1 })); rosto(g, null, t, 'determinado', { look: [0, 0] }); lu.position.x = -20 + u * 8;
      traj(cm, [3.5, 2.2, 8], [3.0, 2.0, 2], [.2, 1.0, 4], [.2, 1.0, -4], easeIO(k)); return { tint: '#B8C8FF', exposure: 1.05, vig: .65, sat: .85 }; }; }),
  // D11 — "e dormiu encostado num pé de manga": encosta e dorme
  cena(T(12, 'e dormiu encostado'), T(12, 'e a partir daí'), { fov: 38 }, (c) => { const E = era(c, '1962noite', { livre: [[0, 0, 7]] }); const m = peDeManga(); c.add(m); const g = ator(c, GUI_PIJAMA_T, 0, .66, 0); const lu = new THREE.DirectionalLight('#9AAAE8', .8); lu.position.set(10, 20, 20); c.add(lu);
    return (t, k, cm, u) => { E.anima(t); g.place(0, .66, 0, 0); const s = smooth(clamp(u / 1.4)); g.pose(noChao(t, { headX: s * 22, headZ: s * 10, shL: [4, 14], shR: [4, 14], elL: 30, elR: 30 })); rosto(g, null, t, s > .6 ? 'sono' : 'triste', { blink: s > .8 ? 1 : 0 });
      traj(cm, [2.6, 1.6, 5.2], [2.0, 1.2, 3.6], [0, 1.3, 0], [0, .9, .3], easeIO(k)); return { tint: '#B8C8FF', exposure: 1.05, vig: .65, sat: .85 }; }; }),
  // D12 — "e a partir daí, toda manhã era outro mundo": mesmo enquadramento, três flashes
  ...['1898', '1770', '1514'].map((nome, i, A) => { const a = T(12, 'e a partir daí'), b = T(12, 'dia sete'); const d = (b - a) / A.length;
    return cena(a + i * d, a + (i + 1) * d, { fov: 38 }, (c) => { const E = era(c, nome, { livre: [[0, 0, 4.5], [-2.5, 3, 2]] }); if (nome === '1898') { const ce = cerca(14); ce.position.set(0, 0, -6); c.add(ce); }
      const g = ator(c, GUI_PIJAMA_T, 0, .2, 0); return (t, k, cm, u) => { E.anima(t); g.place(0, .2, 0, 0); g.pose(noChao(t, { headX: 10 })); rosto(g, null, t, 'sono', { blink: 1 });
        fixo(cm, LUGAR.cam, LUGAR.alvo); return { ...[E1898, E1770, E1514][i], flash: clamp(1 - u / .25) * .8 }; }; }); }),

  // ================================================================ DIA 7 — 1898
  // E1 — acorda no campo; o homem de chapéu se aproxima
  cena(T(12, 'dia sete'), T(12, 'ele acordou com um homem'), { fov: 38 }, (c) => { const E = era(c, '1898', { livre: [[0, 0, 6]] }); const ce = cerca(20); ce.position.set(0, 0, -5); c.add(ce); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0); const h = ator(c, CORONEL, 4, -2, -PI / 2); const bg = bengala(); c.add(bg);
    return (t, k, cm, u) => { E.anima(t); deitado(g, 0, 0, .2, -PI / 2, .2); g.pose({ shL: [20, 20], elL: 40, shR: [10, 30], elR: 30 }); rosto(g, null, t, 'sono', { blink: 1 }); const x = lerp(4.5, 2.0, clamp(u / 1.6));
      h.place(x, -.3, 0, -PI / 2 - .15); h.pose(soma(andar(t, { f: 1.4, amp: .7 }), { shR: [20, 8], elR: 20 })); rosto(h, null, t, 'desconfiado', { look: [-.4, -.4] }); const p = new THREE.Vector3(); h.hands.R.getWorldPosition(p); bg.position.set(p.x, 0, p.z); bg.scale.set(1, p.y, 1);
      traj(cm, [-1.2, .55, 3.0], [-1.0, .6, 2.6], [1.2, .5, -.2], [1.0, .55, -.2], easeIO(k)); return { ...E1898 }; }; }),
  // E2 — "cutucando ele com uma bengala": toc toc no ombro; ele acorda assustado
  cena(T(12, 'ele acordou com um homem'), T(12, 'achando que era'), { fov: 34 }, (c) => { const E = era(c, '1898', { livre: [[0, 0, 6]] }); const ce = cerca(20); ce.position.set(0, 0, -5); c.add(ce); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0); const h = ator(c, CORONEL, .25, -.85, 0); const bg = bengala(); c.add(bg); const sh = new THREE.Vector3(), mao = new THREE.Vector3();
    return (t, k, cm, u) => { E.anima(t); const acorda = smooth(clamp((u - 2.4) / .5)); deitado(g, 0, 0, .2, -PI / 2, .2 - acorda * .1); g.pose({ shL: [20, 20], elL: 40, shR: [10 + acorda * 50, 30], elR: 30 + acorda * 60, headY: acorda * -25 }); rosto(g, null, t, acorda > .3 ? 'surpreso' : 'sono', { blink: acorda > .3 ? 0 : 1, look: [.6, .3] });
      g.arms.R.sh.getWorldPosition(sh); const toc = Math.max(0, Math.sin(u * 7.5)) * (u < 2.6 ? 1 : 0); const ponta = sh.clone().add(new THREE.Vector3(.02 + (1 - toc) * .1, .04 + (1 - toc) * .08, 0)); const top = ponta.clone().add(new THREE.Vector3(-.05, .78, -.42));
      h.place(.25, -.85, 0, 0); const base = soma(vivo(t, 3), { lean: 14, headX: 22, shL: [8, 10], elL: 20 }); alcanca(h, 'R', top, base, { cot: 25 }); rosto(h, null, t, 'desconfiado', { look: [-.3, -.6] }); h.hands.R.getWorldPosition(mao); liga(bg, ponta, mao); bg.position.copy(ponta);
      fixo(cm, [.75, 1.85, 1.05], [.4, .25, -.2]); return { ...E1898, focus: 2.3, range: 1.2 }; }; }),
  // E3 — "achando que era um fugitivo por causa da roupa esquisita": sentado, o homem aponta a bengala pro pijama
  cena(T(12, 'achando que era'), T(12, 'e passou o dia trancado'), { fov: 34 }, (c) => { const E = era(c, '1898', { livre: [[0, 0, 6]] }); const ce = cerca(20); ce.position.set(0, 0, -5); c.add(ce); const g = ator(c, GUI_PIJAMA_T, 0, 0, PI / 2 - .4); const h = ator(c, CORONEL, 1.3, 0, -PI / 2 + .6); const cp = ator(c, CAPATAZ, 2.1, -1.0, -PI / 2 - .4); const bg = bengala(); c.add(bg); const mao = new THREE.Vector3();
    return (t, k, cm, u) => { E.anima(t); g.place(0, 0, 0, PI / 2 - .4); g.pose(soma(G.sentadoChao, { shL: [-30, 20], shR: [40, 20], elR: 80, headX: -10 }, vivoS(t, 1, .4))); rosto(g, null, t, 'medo', { look: [.5, .3] });
      h.place(1.3, 0, 0, -PI / 2 + .6); const ap = Math.sin(t * 3) * .03; alcanca(h, 'R', [.78, .78 + ap, .08], soma(vivo(t, 3), { headX: 12, shL: [-10, 40], elL: 90 }), {}); rosto(h, null, t, 'bravo', { look: [-.4, -.5], mouth: { open: .2 + .15 * Math.abs(Math.sin(t * 8)) } }); h.hands.R.getWorldPosition(mao); liga(bg, new THREE.Vector3(.28, .5 + ap, .02), mao); bg.position.set(.28, .5 + ap, .02);
      cp.pose(soma(vivo(t, 5), G.bracoCruzado)); rosto(cp, null, t, 'desconfiado', { look: [-.6, -.3] }); cam2(cm, g, h, k, { d: [3.4, 3.1], a: [184, 178], y: [.2, .15] }); return { ...E1898 }; }; }),
  // E4 — "e passou o dia trancado num galpão": a porta fecha, ele lá dentro
  cena(T(12, 'e passou o dia trancado'), T(12, 'que na verdade'), { fov: 36 }, (c) => { const E = era(c, '1898', { livre: [[0, 0, 9]] }); const GP = galpao(); c.add(GP.g); const g = ator(c, GUI_PIJAMA_T, -.1, 1.4, 0); const cp = ator(c, CAPATAZ, 1.4, 3.1, -PI / 2 - .4); const l = new THREE.PointLight('#FFE0B0', 1.2, 6); l.position.set(0, 2.2, 0); c.add(l);
    return (t, k, cm, u) => { E.anima(t); const f = smooth(clamp((u - .3) / 1.1)); GP.porta.rotation.y = lerp(-1.5, 0, f); g.pose(soma(vivo(t, 1), { shL: [30, 10], shR: [30, 10], elL: 40, elR: 40 })); rosto(g, null, t, 'triste', { look: [0, .2] });
      cp.place(lerp(1.6, .9, f), 3.15, 0, -PI / 2 - .3); cp.pose(soma(vivo(t, 4), { shR: [80, 10], elR: 20, lean: 6 })); rosto(cp, null, t, 'bravo'); traj(cm, [2.6, 1.5, 7], [2.2, 1.4, 6.2], [-.2, 1.1, 1.8], [-.4, 1.2, 2.4], easeIO(k)); return { ...E1898 }; }; }),
  // E5 — "que na verdade foi ótimo... dormiu seguro": deitado nos sacos de café, sorrindo
  cena(T(12, 'que na verdade'), T(12, 'dia oito'), { fov: 36 }, (c) => { const E = era(c, '1898', { livre: [[0, 0, 9]] }); const GP = galpao(); c.add(GP.g); GP.porta.rotation.y = 0; GP.g.traverse((m) => { if (m.isMesh && m.geometry.parameters && m.geometry.parameters.width === .3 && m.position.lengthSq() < .01) m.visible = false; }); const g = ator(c, GUI_PIJAMA_T, 0, 0, 0); feixes(c, 6); const l = new THREE.PointLight('#FFD8A0', 2.2, 7, 1.6); l.position.set(.5, 2.4, .5); c.add(l);
    const P = []; for (let i = 0; i < 50; i++) { const s = sprite('#FFE8C0', .02, .5); s.position.set(-2 + (i * .37) % 4, .3 + (i * .21) % 2.4, -1.2 + (i * .13) % 2); s.userData.b = s.position.clone(); c.add(s); P.push(s); }
    return (t, k, cm, u) => { E.anima(t); deitado(g, -.3, 0, -.1, 0, 0); g.pose({ shL: [150, 20], elL: 120, shR: [60, 30], elR: 90, headX: 10 }); rosto(g, null, t, 'feliz', { blink: 1 }); P.forEach((s, i) => { s.position.y = s.userData.b.y + Math.sin(t * .4 + i) * .1; });
      traj(cm, [1.4, 1.5, 1.9], [1.0, 1.2, 1.4], [-.3, .3, -.6], [-.3, .25, -.6], easeIO(k)); return { ...E1898, bloom: .6, bloomT: .7, vig: .75 }; }; }),

  // ================================================================ DIA 8 — 1770
  // F1 — mato fechado, trilha de terra; ele anda olhando tudo
  cena(T(12, 'dia oito'), T(12, 'só mato fechado'), { fov: 40 }, (c) => { const E = era(c, '1770', { livre: [[0, 0, 3], [0, -8, 2.5], [0, 8, 2.5], [0, -16, 2.5]] }); estrada(c, 0, 1.4, '#7A6040'); const g = ator(c, GUI_PIJAMA_T, 0, 4, PI);
    return (t, k, cm, u) => { E.anima(t); g.place(.1, 4 - u * .9, 0, PI); g.pose(andar(t, { f: 1.5, amp: .7 })); rosto(g, null, t, 'preocupado', { look: [Math.sin(u * 1.4) * .7, .2] }); traj(cm, [-1.5, 3.4, -2.5], [-1.2, 2.4, -1.5], [.1, 1, 3.5], [.1, 1, 1.5], easeIO(k)); return { ...E1770 }; }; }),
  // F2 — "só mato fechado": a câmera atravessa o mato
  cena(T(12, 'só mato fechado'), T(12, 'uma tropa de mulas'), { fov: 44 }, (c) => { const E = era(c, '1770', { livre: [[0, -3, 1.6]] }); const F = folhas(c, [[-.5, 1.3, -1, 1.6, .4], [.6, 1.1, -1.4, 1.8, -.5], [-.2, .9, -2.4, 1.5, .2], [.5, 1.6, -3, 1.6, -.3], [-.7, 1.5, -3.6, 1.8, .6]]);
    return (t, k, cm, u) => { E.anima(t); F(t, smooth(k)); traj(cm, [0, 1.3, 0], [0, 1.3, -3.2], [0, 1.3, -10], [0, 1.25, -14], easeIO(k)); return { ...E1770 }; }; }),
  // F3 — "uma tropa de mulas passando carregada": fila de mulas e tropeiros na trilha
  cena(T(12, 'uma tropa de mulas'), T(12, 'e ele passou o dia inteiro escondido'), { fov: 38 }, (c) => { const E = era(c, '1770', { livre: [[0, 0, 4], [-8, 0, 3], [8, 0, 3], [0, 3.5, 1.5]] }); const es = estrada(c, 0, 1.6, '#7A6040'); es.rotation.z = PI / 2; es.position.set(-60, .012, 0);
    const M = [0, 1, 2].map((i) => { const m = mula({ seed: i }); m.g.rotation.y = PI / 2; c.add(m.g); return m; }); const H = [ator(c, TROPEIRO(0), 0, 0, PI / 2), ator(c, TROPEIRO(1), 0, 0, PI / 2)]; const tr = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 4, 10), toon('#5A3E28')); tr.position.set(.9, 2, 4.6); c.add(tr);
    return (t, k, cm, u) => { E.anima(t); const v = 1.1; M.forEach((m, i) => { const x = -6 + u * v - i * 2.4; m.g.position.set(x, 0, 0); m.anda(x, t); }); H.forEach((h, i) => { const x = -6 + u * v + 1.4 - i * 7.2 - .2; h.place(x, .7, 0, PI / 2); h.pose(andar(t + i, { f: 1.2, amp: .6 })); rosto(h, null, t, 'neutro'); });
      fixo(cm, [.4, 1.1, 6], [-1, .9, 0]); return { ...E1770, focus: 6.0, range: 2.5 }; }; }),
  // F4 — "escondido, sem comer": atrás do tronco, mão na barriga
  cena(T(12, 'e ele passou o dia inteiro escondido'), T(12, 'dia nove'), { fov: 32 }, (c) => { const E = era(c, '1770', { livre: [[0, 0, 4], [0, 3.5, 2]] }); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.42, .55, 5, 12), toon('#5A3E28')); tr.position.set(0, 2.5, 3.0); tr.castShadow = true; c.add(tr); const g = ator(c, GUI_PIJAMA_T, .1, 3.7, PI);
    const M = mula({ seed: 1 }); M.g.rotation.y = PI / 2; c.add(M.g); const h = ator(c, TROPEIRO(2), 0, 0, PI / 2);
    return (t, k, cm, u) => { E.anima(t); g.place(0, 3.68, 0, 0); g.pose(noChao(t, { shL: [16, 14], elL: 72, shR: [18, 10], elR: 76, headX: 8, headY: Math.sin(u * 1.5) * 20 })); const ronca = u > 1.2 && u < 1.8; rosto(g, null, t, ronca ? 'vergonha' : 'triste', { look: [-.5, .1] }); if (ronca) chacoalha(cm, .0, t);
      const x = -3 + u * 1.1; M.g.position.set(x, 0, 0); M.anda(x, t); h.place(x + 1.4, 0, 0, PI / 2); h.pose(andar(t, { f: 1.2, amp: .6 })); rosto(h, null, t, 'neutro');
      fixo(cm, [.7, .85, 5.5], [0, .55, 3.6]); return { ...E1770, focus: 1.95, range: .6 }; }; }),

  // ================================================================ DIA 9 — 1514
  // G1 — mata, fumaça subindo entre as árvores
  cena(T(12, 'dia nove'), T(12, 'e foi aqui'), { fov: 40 }, (c) => { const E = era(c, '1514', { livre: [[0, 0, 4], [0, -17, 12]] }); const F = fogueira(1.6); F.g.position.set(1, 0, -17); c.add(F.g);
    return (t, k, cm, u) => { E.anima(t); F.anima(t); traj(cm, [0, 1.4, 4], [0, 2.0, 3.2], [1, 3, -17], [1, 5, -17], easeIO(k)); return { ...E1514 }; }; }),
  // G2 — "foi aqui que ele entendeu que também era perigoso": agachado no mato
  cena(T(12, 'e foi aqui'), T(12, 'ele ouviu vozes'), { fov: 32 }, (c) => { const E = era(c, '1514', { livre: [[0, 0, 3], [0, -17, 12]] }); const F = fogueira(1.6); F.g.position.set(1, 0, -17); c.add(F.g); const g = ator(c, GUI_PIJAMA_T, 0, 0, PI);
    const FL = folhas(c, [[-.7, .6, -.8, 1.2, .5], [.8, .7, -.9, 1.3, -.4], [-.3, .4, -1.2, 1.0, .2]]);
    return (t, k, cm, u) => { E.anima(t); F.anima(t); FL(t); g.place(0, 0, 0, PI); g.pose(agachado(t)); rosto(g, null, t, 'preocupado', { look: [0, .1] }); camK(cm, g, k, { d: [2.0, 1.4], a: [-20, -8], y: [.05, 0] }); return { ...E1514 }; }; }),
  // G3 — "ouviu vozes, risada de criança, fumaça": ele em foco, crianças correndo lá no fundo (desfocadas)
  cena(T(12, 'ele ouviu vozes'), T(12, 'uma aldeia'), { fov: 34 }, (c) => { const E = era(c, '1514', { livre: [[0, 0, 3], [0, -17, 12], [0, -7, 4]] }); const F = fogueira(1.6); F.g.position.set(1, 0, -17); c.add(F.g); const g = ator(c, GUI_PIJAMA_T, 0, 0, PI); const K = [0, 1, 2].map((i) => ator(c, CRIANCA_IND(i), 0, -14, 0));
    return (t, k, cm, u) => { E.anima(t); F.anima(t); g.place(0, 0, 0, PI); g.pose(agachado(t, { headX: -6, headY: 10 })); rosto(g, null, t, 'surpreso', { look: [.2, .2] });
      K.forEach((cr, i) => { const a = u * .9 + i * 2.1; cr.place(1 + Math.cos(a) * 4, -15 + Math.sin(a) * 2.5, 0, a + PI); cr.pose(correr(t + i * .3, 2.6, .8)); rosto(cr, null, t, 'rindo'); });
      const h = cabeca(g, .1); fixo(cm, [h[0] - 1.5, h[1] + .45, h[2] - 1.4], [h[0], h[1] - .12, h[2]]); return { ...E1514, focus: 2.2, range: .5 }; }; }),
  // G4 — "uma aldeia... gente que nunca tinha visto um europeu": vista entre as folhas
  cena(T(12, 'uma aldeia'), T(12, 'e o primeiro impulso'), { fov: 36 }, (c) => { const E = era(c, '1514', { livre: [[0, 0, 3], [0, -17, 13], [0, -7, 4]] }); const F = fogueira(1.4); F.g.position.set(1, 0, -17); c.add(F.g);
    [[-7, -19, .6], [7.5, -22, -.5], [-1, -27, 0]].forEach(([x, z, ry]) => { const m = maloca(.9); m.position.set(x, 0, z); m.rotation.y = ry; c.add(m); });
    const A = [ator(c, INDIGENA(0), -2, -15, .6), ator(c, INDIGENA(1), 3.4, -15.6, -.9), ator(c, INDIGENA(2), -.4, -19.5, 0), ator(c, INDIGENA(3), 4.4, -19, -1.2)]; const K = [0, 1].map((i) => ator(c, CRIANCA_IND(i + 2), 0, -14, 0));
    const pil = cyl(.18, .14, .55, '#7A5A3A', -1.6, .27, -14.4, { seg: 10 }); c.add(pil); const cesto = cyl(.3, .22, .3, '#B8985A', 3.0, .15, -15.0, { seg: 12 }); c.add(cesto);
    const FL = folhas(c, [[-.9, 1.3, 1.0, 1.4, .5], [.9, 1.4, .9, 1.5, -.5], [-.6, .7, .7, 1.1, .3], [.7, .6, .8, 1.0, -.3], [0, 2.0, 1.1, 1.2, PI]]);
    return (t, k, cm, u) => { E.anima(t); F.anima(t); FL(t, smooth(clamp(k * 1.4)) * .7);
      A[0].pose(soma(vivo(t, 1), { lean: 22, shL: [70, 6], elL: 30, shR: [70, 6], elR: 30 + Math.max(0, Math.sin(t * 5)) * 40 })); A[1].pose(soma(G.sentadoChao, { shL: [50, 10], elL: 90 + Math.sin(t * 4) * 15, shR: [50, 10], elR: 90 - Math.sin(t * 4) * 15 })); A[2].pose(vivo(t, 3)); A[3].pose(andar(t, { f: 1.2, amp: .6 })); A[3].place(4.4 - u * .4, -19 + u * .2, 0, -1.2);
      A.forEach((a, i) => rosto(a, null, t, i === 2 ? 'rindo' : 'feliz'));
      K.forEach((cr, i) => { const a = u * 1.0 + i * PI; cr.place(1 + Math.cos(a) * 3.2, -17 + Math.sin(a) * 2, 0, a + PI); cr.pose(correr(t + i * .4, 2.6, .8)); rosto(cr, null, t, 'rindo'); });
      traj(cm, [0, 1.25, 2.6], [0, 1.3, .2], [.5, .9, -17], [.5, .9, -17], easeIO(k)); return { ...E1514, focus: lerp(3, 15, smooth(clamp(k * 2))), range: 5 }; }; }),
  // G5 — "e o primeiro impulso dele foi ir até lá... pedir comida": dá um passo pra fora do mato
  cena(T(12, 'e o primeiro impulso'), T(12, 'e aí ele espirrou'), { fov: 34 }, (c) => { const E = era(c, '1514', { livre: [[0, -1, 3], [0, -17, 13], [0, -7, 4]] }); const F = fogueira(1.4); F.g.position.set(1, 0, -17); c.add(F.g); [[-7, -19, .6], [7.5, -22, -.5]].forEach(([x, z, ry]) => { const m = maloca(.9); m.position.set(x, 0, z); m.rotation.y = ry; c.add(m); });
    const g = ator(c, GUI_PIJAMA_T, 0, 0, PI); const FL = folhas(c, [[-.7, .9, -.3, 1.4, .5], [.75, .9, -.35, 1.4, -.5], [-.4, .5, -.4, 1.0, .2]]); const A = [ator(c, INDIGENA(0), -2, -15, .6), ator(c, INDIGENA(2), 2.5, -16, -.4)];
    return (t, k, cm, u) => { E.anima(t); F.anima(t); const p = smooth(clamp((u - 1.0) / 1.8)); FL(t, p * .8); g.place(0, lerp(.3, -.9, p), 0, PI); if (p > 0 && p < 1) g.pose(soma(andar(t, { f: 1.1, amp: .6 }), { shR: [40, 10], elR: 40 })); else g.pose(soma(vivo(t, 1), p >= 1 ? { shR: [60, 10], elR: 30, headX: -4 } : { lean: 12 }));
      rosto(g, null, t, p > .2 ? 'feliz' : 'preocupado'); A.forEach((a, i) => { a.pose(vivo(t, i + 2)); rosto(a, null, t, 'neutro'); }); traj(cm, [-1.2, 1.3, 2.2], [-1.0, 1.35, 1.6], [0, 1.0, -.5], [0, 1.0, -1.5], easeIO(k)); return { ...E1514 }; }; }),
  // G6 — "e aí ele espirrou": câmera lenta, gotículas brilhando no ar; ele congela
  cena(T(12, 'e aí ele espirrou'), T(12, 'quando os europeus'), { fov: 30 }, (c) => { const E = era(c, '1514', { livre: [[0, -1, 3], [0, -17, 13]] }); const g = ator(c, GUI_PIJAMA_T, 0, -.9, PI); const D = []; for (let i = 0; i < 90; i++) { const s = sprite(i % 5 ? '#DFF2FF' : '#FFFFFF', .02 + (i % 4) * .01, 0); s.userData.v = new THREE.Vector3((rr() - .5) * .9, (rr() - .3) * .5, -1 - rr() * 1.6); c.add(s); D.push(s); } const nz = new THREE.Vector3();
    return (t, k, cm, u) => { E.anima(t); const es = clamp((u - .35) / .1); g.place(0, -.9, 0, PI); g.pose(soma(vivo(t, 1), { headX: lerp(-18, 20, es), lean: lerp(-4, 14, es), shR: [60, 10], elR: 30 })); rosto(g, null, t, es > .5 ? 'surpreso' : 'preocupado', { blink: es > 0 && es < 1 ? 1 : 0, mouth: { open: es > 0 ? .7 : .3, round: .5 } });
      const h = cabeca(g, .14); nz.set(h[0], h[1] - .06, h[2] - .2); const tt = Math.max(0, u - .4) * .35; D.forEach((s) => { s.visible = u > .4; s.position.copy(nz).addScaledVector(s.userData.v, tt * 2.2); s.material.opacity = .9 * clamp(1 - tt / .8); });
      camK(cm, g, clamp(u / .4), { d: [1.35, 1.15], a: [-52, -58], y: [0, 0] }); return { ...E1514, bloom: .7, bloomT: .78, sat: .8, vig: .7 }; }; }),
  // G7 — "quando os europeus chegaram... trouxeram doenças": navio e pontos vermelhos se espalhando pela América
  cena(T(12, 'quando os europeus'), T(12, 'como varíola'), { fov: 30 }, (c) => { const D = telaViva(c, mapaDoenca); return (t, k, cm, u) => { D(t, u, k); traj(cm, [0, 0, 1.62], [-.1, 0, 1.42], [0, 0, 0], [-.1, 0, 0], easeIO(k)); return { vig: .8, old: .4, sat: .9 }; }; }),
  // G8 — "como varíola e gripe, e essas doenças mataram...": o mapa escurece, câmera mais perto
  cena(T(12, 'como varíola'), T(12, 'e o guilherme tava ali'), { fov: 30 }, (c) => { const D = telaViva(c, (x, W, H, t, u, k) => mapaDoenca(x, W, H, t, u, k, { fase: 1 })); return (t, k, cm, u) => { D(t, u, k); traj(cm, [-.2, -.05, 1.1], [-.25, -.1, .95], [-.2, -.05, 0], [-.25, -.1, 0], easeIO(k)); return { vig: .9, old: .4, sat: .8 }; }; }),
  // G9 — "com o nariz escorrendo, carregando uma gripe de 2026": close, partículas vermelhas em volta
  cena(T(12, 'e o guilherme tava ali'), T(13, 0), { fov: 30 }, (c) => { const E = era(c, '1514', { livre: [[0, -1, 3], [0, -17, 13]] }); const g = ator(c, GUI_PIJAMA_T, 0, -.9, PI); const go = sprite('#D8F0FF', .03, .9); c.add(go);
    const V = []; for (let i = 0; i < 70; i++) { const s = sprite('#FF3A2A', .04 + (i % 3) * .018, 0); s.userData = { a: rr() * 6.28, r: .25 + rr() * .5, y: rr() * .8 - .3, f: rr() * 6 }; c.add(s); V.push(s); }
    return (t, k, cm, u) => { E.anima(t); g.place(0, -.9, 0, PI); g.pose(soma(vivo(t, 1), { shL: [30, 10], shR: [30, 10], elL: 40, elR: 40, headX: 8 })); rosto(g, null, t, 'triste', { look: [0, -.2] }); const h = cabeca(g, .14);
      go.position.set(h[0] + .01, h[1] - .03 - (u % 2.5) * .016, h[2] - .2); go.material.opacity = .85;
      V.forEach((s) => { const q = s.userData; const a = q.a + t * .3; s.position.set(h[0] + Math.cos(a) * q.r, h[1] + q.y + Math.sin(t + q.f) * .05, h[2] + Math.sin(a) * q.r); s.material.opacity = clamp((u - .4) / 1.2) * (.55 + .35 * Math.sin(t * 3 + q.f)); });
      camK(cm, g, k, { d: [1.15, .78], a: [-10, -2], y: [0, -.02] }); return { ...E1514, bloom: .6, bloomT: .82, vig: .8, sat: .85 }; }; }),
];
