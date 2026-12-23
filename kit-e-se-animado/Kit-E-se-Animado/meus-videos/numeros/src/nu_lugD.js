// Cenários dos BLOCOS D–F: Avenida do Estado (van no sinal + motoboys), rua da vitrine, complexo químico em tamanho real
// (6 tanques, escada em espiral, válvula 6, vagões-tanque, portaria, sala de controle), Paranapiacaba na neblina,
// escritório de vidro do Ferraz, viatura preta "POLÍCIA" e quarto de hospital.
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex } from './motor/toon.js';
import { rng } from './motor/core.js';
import { plano, emis } from './bil_lugares.js';
import { ceu } from './lugares2.js';
import { calcada, asfalto, piso as pisoTex } from '../../../mundo/cidade/texturas.js';
import { vidro } from './nu_comum.js';
import { basic, placaC, letra } from './nu_lugares.js';
import { predioFundo } from './nu_lugB.js';
import { viatura as viaturaBase } from './an_veiculos.js';
import { motoEntrega, van as vanFora } from './fx_lugares.js';
import { sprite } from './efeitos.js';

const PI = Math.PI;
const rep = (t, a, b) => { const n = t.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(a, b); n.needsUpdate = true; return n; };
const placa = (w, h, draw, o = {}) => { const t = ctex(o.res || 512, Math.round((o.res || 512) * h / w), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.luz ? new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }) : new THREE.MeshToonMaterial({ map: t, transparent: true })); m.userData.tex = t; return m; };
const L1 = (x, _, s, X, Y, px, cor, peso = 800, al = 'center') => { x.font = `${peso} ${px}px 'Inter', sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = cor; x.fillText(s, X, Y); };
const dormTex = (n) => { const t = ctex(64, 256, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = '#4A3A2E'; for (let k = 0; k < 4; k++) x.fillRect(0, k * 64 + 18, W, 26); }); t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, n); return new THREE.MeshToonMaterial({ map: t, transparent: true }); };
const semLuzes = (g) => { const l = []; g.traverse((n) => { if (n.isSpotLight || n.isPointLight) l.push(n); }); l.forEach((n) => n.parent.remove(n)); return g; };

// ============================================================= AVENIDA DO ESTADO À NOITE (van parada no sinal vermelho, corredor de motoboys)
export function avenidaEstado(c, o = {}) {
  ceu(c, [[0, '#06081A'], [.45, '#141A3A'], [.52, '#3A2A5A'], [.6, '#1A1A30'], [1, '#0A0A14']], 400); c.fog = new THREE.Fog('#141A30', 30, 160);
  c.add(new THREE.HemisphereLight('#7A8AD8', '#1A1420', .55)); c.add(new THREE.AmbientLight('#4A5A9A', .35));
  const lua = new THREE.DirectionalLight('#9AB0FF', .5); lua.position.set(-20, 30, 10); c.add(lua);
  const g = new THREE.Group(); c.add(g);
  g.add(plano(40, 260, toonTex(rep(asfalto(), 8, 52)), 0, 0, -60, -PI / 2));
  for (let z = -180; z < 60; z += 6) for (const x of [-3.5, 0, 3.5]) g.add(plano(.14, 2.4, basic(x === 0 ? '#F2C230' : '#F4F1EA'), x, .004, z, -PI / 2));
  for (const s of [-1, 1]) { g.add(plano(6, 260, toonTex(rep(calcada(), 3, 120)), s * 10, .12, -60, -PI / 2)); g.add(bx(.2, .12, 260, '#8A8A90', s * 7, .06, -60));
    for (let i = 0; i < 14; i++) { const h = 14 + (i * 7) % 20; const p = predioFundo(9, h, 8, ['#2A2A3A', '#3A2A3A', '#2A3440'][i % 3], i + (s > 0 ? 40 : 0)); p.position.set(s * 18, 0, 40 - i * 17); g.add(p); }
    for (let z = 30; z > -170; z -= 22) { const p = new THREE.Group(); p.position.set(s * 7.4, 0, z); g.add(p); p.add(cyl(.08, .1, 7, '#3A3A44', 0, 3.5, 0, { seg: 8 })); p.add(bx(1.6, .08, .08, '#3A3A44', -s * .8, 7, 0)); const lm = bx(.5, .12, .3, '#FFE8B0', -s * 1.5, 6.9, 0); lm.material = emis('#FFD890', 1.6); p.add(lm); const pl = new THREE.PointLight('#FFC878', 14, 16, 1.6); pl.position.set(-s * 1.5, 6.6, 0); p.add(pl); } }
  // semáforo vermelho (poste do lado direito, braço por cima das faixas)
  const sem = new THREE.Group(); sem.position.set(6.6, 0, -9); g.add(sem); sem.add(cyl(.12, .14, 6, '#2A2A30', 0, 3, 0, { seg: 10 })); sem.add(bx(5.5, .16, .16, '#2A2A30', -2.7, 5.9, 0));
  const caixa = rb(.5, 1.4, .4, '#1A1A1E', -4.2, 5.2, 0, { r: .06 }); sem.add(caixa); const luzes = [];
  for (const [i, cor] of [[0, '#FF2A2A'], [1, '#FFC230'], [2, '#2AE86A']]) { const l = new THREE.Mesh(new THREE.CircleGeometry(.15, 16), basic('#222')); l.position.set(-4.2, 5.62 - i * .42, .21); sem.add(l); luzes.push([l, cor]); }
  const brilho = sprite('#FF3030', 1.4, .9); brilho.position.set(-4.2, 5.62, .3); sem.add(brilho); const pl = new THREE.PointLight('#FF2020', 6, 14, 1.5); pl.position.set(-4.2, 5.4, 1); sem.add(pl);
  const sinal = (i) => { luzes.forEach(([l, cor], j) => l.material.color.set(j === i ? cor : '#1E1E22')); brilho.material.color.set(luzes[i][1]); pl.color.set(luzes[i][1]); brilho.position.y = 5.62 - i * .42; };
  sinal(0); const TOPO_SEM = [6.6 - 4.2, 6.3, -9];
  // a van (faixa da direita) com porta lateral de correr no lado direito
  const V = vanFora({ cor: '#E8E8E4' }); V.g.position.set(1.75, 0, -1); g.add(V.g);
  const porta = new THREE.Group(); V.g.add(porta); porta.add(rb(.05, 1.45, 1.3, '#E2E2DE', 0, 1.2, 0, { out: .01, r: .02 })); const jan = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .5), toon('#2A3440')); jan.position.set(.03, 1.6, 0); jan.rotation.y = PI / 2; porta.add(jan);
  const trava = rb(.05, .06, .2, '#2A2A30', -.06, 1.25, -.5, { r: .02 }); porta.add(trava); porta.add(bx(.03, .03, 2.6, '#9A9AA0', .04, 1.94, -.65));
  const VAO = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.4), basic('#06080E')); VAO.position.set(1.005, 1.2, .3); VAO.rotation.y = PI / 2; V.g.add(VAO);
  const abrePorta = (u) => { porta.position.set(1.04 + .04 * Math.min(1, u * 5), 0, .3 - 1.35 * u); };
  abrePorta(0);
  // corredor de motoboys parados (entre a faixa do meio e a da direita, faróis acesos, sem luz de verdade em cada uma)
  const motos = []; const R = rng(7);
  for (let i = 0; i < 30; i++) { const lado = i % 3; const x = [-.05, 3.5, -3.5][lado] + (R() - .5) * .3, z = 6 - Math.floor(i / 3) * 3.1 - (lado ? 1.2 : 0); const m = semLuzes(motoEntrega(['#2A2A30', '#C8302A', '#2E6FB8', '#F2C230'][i % 4]).g);
    m.position.set(x, 0, z); m.rotation.y = PI; g.add(m); motos.push([m, x, z]); }
  // um único brilho de faróis por cima de tudo (luz barata)
  const farol = new THREE.SpotLight('#FFF0C8', 40, 50, .6, .7, 1.3); farol.position.set(0, 4, 12); farol.target.position.set(0, 0, -20); g.add(farol, farol.target);
  return { g, V, porta, trava, abrePorta, sinal, TOPO_SEM, motos, VAN_P: [1.75, -1] };
}

// ============================================================= RUA ESCURA COM VITRINE (o reflexo dá o 6)
export function ruaVitrine(c) {
  ceu(c, [[0, '#04060E'], [.5, '#101830'], [1, '#06060C']], 300); c.fog = new THREE.Fog('#0E1428', 18, 90);
  c.add(new THREE.HemisphereLight('#6A7AC8', '#141018', .55)); c.add(new THREE.AmbientLight('#3A4A80', .3));
  const g = new THREE.Group(); c.add(g);
  g.add(plano(14, 200, toonTex(rep(asfalto(), 3, 40)), -4, 0, -40, -PI / 2)); g.add(plano(5, 200, toonTex(rep(calcada(), 3, 90)), 5.5, .12, -40, -PI / 2)); g.add(bx(.2, .12, 200, '#8A8A90', 3, .06, -40));
  // fachadas fechadas (portas de aço) e a vitrine escura
  for (let i = -6; i < 6; i++) { const z = i * 6; if (i === 0) continue; const f = rb(.3, 4.2, 5.8, ['#3A3440', '#2E3644', '#40343A'][(i + 9) % 3], 8.1, 2.1, z, { r: .02 }); g.add(f);
    const aco = placa(5.4, 2.8, (x, W, H) => { x.fillStyle = '#5A5E66'; x.fillRect(0, 0, W, H); x.fillStyle = '#4A4E56'; for (let k = 0; k < H; k += 18) x.fillRect(0, k, W, 6); }); aco.position.set(7.94, 1.52, z); aco.rotation.y = -PI / 2; g.add(aco); }
  g.add(rb(.3, 4.2, 5.8, '#2A2A34', 8.1, 2.1, 0, { r: .02 })); g.add(rb(.32, .6, 5.6, '#1A1A22', 7.98, 3.7, 0, { r: .02 }));
  const esp = vidro(4.6, 2.4, { cor: '#3A4458', res: 1024 }); esp.position.set(7.93, 1.55, 0); esp.rotation.y = -PI / 2; g.add(esp);
  g.add(bx(.12, .12, 4.8, '#1A1A22', 7.92, .32, 0)); g.add(bx(.12, .12, 4.8, '#1A1A22', 7.92, 2.78, 0));
  const lamp = new THREE.PointLight('#FFC878', 10, 14, 1.6); lamp.position.set(4.2, 5.5, -7); g.add(lamp); g.add(cyl(.08, .1, 6, '#3A3A44', 3.4, 3, -7, { seg: 8 })); const lm = bx(.4, .1, .3, '#FFE8B0', 4.2, 5.9, -7); lm.material = emis('#FFD890', 1.6); g.add(lm);
  const fill = new THREE.PointLight('#8AA8FF', 7, 8, 1.4); fill.position.set(5.2, 2.0, 1.2); const fill2 = new THREE.PointLight('#FFC8A0', 3, 5, 1.4); fill2.position.set(6.4, 1.6, -1.2); g.add(fill2); g.add(fill);
  // embaçado da respiração no vidro
  const baf = new THREE.Mesh(new THREE.CircleGeometry(.12, 20), new THREE.MeshBasicMaterial({ color: '#C8D4E8', transparent: true, opacity: 0, depthWrite: false })); baf.position.set(7.91, 1.22, -.1); baf.rotation.y = -PI / 2; g.add(baf);
  return { g, esp, baf };
}

// ============================================================= COMPLEXO QUÍMICO (tamanho real)
const TQ4 = { r: 5, h: 14 };
const A0 = -PI / 2;                      // ângulo onde começa (e termina, uma volta acima) a escada em espiral
export function complexo(c, o = {}) {
  const ceuT = o.ceu || 'dia';
  if (ceuT === 'dia') { ceu(c, [[0, '#2A6AD8'], [.42, '#5AA8F2'], [.5, '#BDE4FF'], [.52, '#B8D4F0'], [1, '#B8D4F0']], 500); c.fog = new THREE.Fog('#B8D4F0', 80, 300); }
  else if (ceuT === 'noite') { ceu(c, [[0, '#04060E'], [.48, '#0E1630'], [.53, '#1A2240'], [1, '#06060C']], 500); c.fog = new THREE.Fog('#0E1428', 50, 220); }
  else { ceu(c, [[0, '#1A0A2A'], [.4, '#4A1A6A'], [.5, '#7A3A8A'], [.55, '#5A2A6A'], [1, '#1A0E22']], 500); c.fog = new THREE.Fog('#4A2A5A', 40, 200); }
  const dia = ceuT === 'dia', noite = ceuT === 'noite';
  c.add(new THREE.HemisphereLight(dia ? '#FFFFFF' : noite ? '#7A8AC8' : '#C8A0E8', dia ? '#8A8478' : '#2A1E30', dia ? .75 : .5)); c.add(new THREE.AmbientLight(dia ? '#FFF6E8' : '#5A4A8A', dia ? .3 : .3));
  const sol = new THREE.DirectionalLight(dia ? '#FFF2DC' : noite ? '#8AA0FF' : '#D8B0FF', dia ? 1.5 : .6); sol.position.set(40, 50, 30); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, far: 200 }); sol.shadow.bias = -.0005; c.add(sol);
  const g = new THREE.Group(); c.add(g);
  g.add(plano(1400, 1400, toonTex(rep(calcada(), 280, 280), { color: '#C8C4BC' }), 0, 0, 0, -PI / 2));
  // muro do perímetro (portão na frente, z = 34)
  for (const [x, z, w, d] of [[-27.5, 34, 53, .4], [15, 34, 12, .4], [39.75, 34, 28.5, .4], [-54, 0, .4, 68], [54, 0, .4, 68], [-16.75, -34, 74.5, .4], [39.75, -34, 28.5, .4]]) g.add(bx(w, 3, d, '#D8D2C4', x, 1.5, z));
  const tanques = [];
  const tanque = (x, z, r, h, num) => { const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t); t.add(cyl(r, r, h, '#F2F4F6', 0, h / 2, 0, { seg: 40, out: .03 })); const top = tm(new THREE.SphereGeometry(r, 40, 12, 0, PI * 2, 0, PI / 2), '#E8EAEE'); top.scale.y = .18; top.position.y = h; t.add(top);
    for (let k = 1; k < 4; k++) t.add(tm(new THREE.TorusGeometry(r + .02, .05, 6, 48), '#C8CCD4', { rot: [PI / 2, 0, 0], pos: [0, h * k / 4, 0] }));
    if (num) { const d = new THREE.Mesh(new THREE.CylinderGeometry(r + .03, r + .03, h * .42, 24, 1, true, -PI / 7, PI * 2 / 7), new THREE.MeshToonMaterial({ map: ctex(256, 512, (x2, W, H) => { x2.clearRect(0, 0, W, H); L1(x2, '', num, W / 2, H * .52, H * .78, '#C81A1A', 900); }), transparent: true }));
      d.position.y = h * .5; t.add(d); }
    tanques.push({ t, x, z, r, h }); return t; };
  const T4 = tanque(0, 0, TQ4.r, TQ4.h, '4');
  for (const [x, z, r, h] of [[-15, -8, 3.5, 9], [-14, 9, 3.2, 8.5], [14, -12, 3.6, 9.5], [-2, -18, 3.4, 8.8], [-26, -2, 3, 8]]) tanque(x, z, r, h);
  // escada em espiral em volta do tanque 4 (degraus + corrimão externo), termina na plataforma do topo
  const NDEG = 56, RE = TQ4.r + .65; const esc = new THREE.Group(); g.add(esc); const degMat = toon('#6A6E78'), corMat = toon('#E8C21A');
  const ang = (s) => A0 + s * PI * 2; const ptEsc = (s, dr = 0) => { const a = ang(s); return [Math.sin(a) * (RE + dr), s * TQ4.h, Math.cos(a) * (RE + dr)]; };
  let prev = null;
  for (let i = 0; i <= NDEG; i++) { const s = i / NDEG; const [x, y, z] = ptEsc(s); const d = new THREE.Mesh(new THREE.BoxGeometry(1.2, .07, .72), degMat); d.position.set(x, y, z); d.rotation.y = ang(s); d.castShadow = d.receiveShadow = true; esc.add(d);
    if (i % 2 === 0) { const [px, , pz] = ptEsc(s, .62); esc.add(cyl(.03, .03, 1.05, corMat, px, y + .52, pz, { seg: 5 })); const top = new THREE.Vector3(px, y + 1.05, pz); if (prev) { const m = cyl(.035, .035, prev.distanceTo(top), corMat, 0, 0, 0, { seg: 5 }); m.position.copy(prev).add(top).multiplyScalar(.5); m.lookAt(top); m.rotateX(PI / 2); esc.add(m); } prev = top; } }
  // plataforma com grade no topo
  const gr = new THREE.Mesh(new THREE.RingGeometry(TQ4.r - .3, TQ4.r + 1.3, 48), new THREE.MeshToonMaterial({ map: rep(ctex(64, 64, (x, W, H) => { x.fillStyle = '#5A5E68'; x.fillRect(0, 0, W, H); x.fillStyle = '#2A2C32'; for (let k = 0; k < W; k += 8) { x.fillRect(k, 0, 3, H); x.fillRect(0, k, W, 3); } }), 24, 4), side: THREE.DoubleSide }));
  gr.rotation.x = -PI / 2; gr.position.y = TQ4.h + .02; gr.receiveShadow = true; g.add(gr); const TOPO = TQ4.h + .05;
  for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; if (Math.abs(((a - (A0 + PI * 2)) % (PI * 2) + PI * 2) % (PI * 2)) < .18) continue; g.add(cyl(.03, .03, 1.1, corMat, Math.sin(a) * (TQ4.r + 1.25), TOPO + .55, Math.cos(a) * (TQ4.r + 1.25), { seg: 5 })); }
  g.add(tm(new THREE.TorusGeometry(TQ4.r + 1.25, .04, 6, 64), corMat, { rot: [PI / 2, 0, 0], pos: [0, TOPO + 1.1, 0] }));
  // válvula 6: suporte + volante vermelho (gira em volta do eixo radial)
  const AV = A0 + .34; const vx = Math.sin(AV) * (TQ4.r + .55), vz = Math.cos(AV) * (TQ4.r + .55);
  const val = new THREE.Group(); val.position.set(vx, TOPO, vz); val.rotation.y = AV; g.add(val); val.add(cyl(.09, .09, 1.0, '#8A9098', 0, .5, 0, { seg: 10 })); val.add(cyl(.12, .12, .16, '#6A7078', 0, 1.0, 0, { seg: 10, rot: [PI / 2, 0, 0] }));
  const vol = new THREE.Group(); vol.position.set(0, 1.0, .14); val.add(vol); vol.add(tm(new THREE.TorusGeometry(.42, .045, 8, 32), toon('#D81A1A'), { out: .01 })); for (let k = 0; k < 4; k++) vol.add(bx(.82, .04, .04, '#B81A1A', 0, 0, 0, { rot: [0, 0, k * PI / 4] })); vol.add(cyl(.07, .07, .08, '#9A1414', 0, 0, 0, { rot: [PI / 2, 0, 0] }));
  // rachadura (decalque escuro) + vapor amarelo-esverdeado
  const AR = AV + .22; const rach = new THREE.Mesh(new THREE.CylinderGeometry(TQ4.r + .035, TQ4.r + .035, 2.4, 12, 1, true, AR - .08, .16), new THREE.MeshBasicMaterial({ map: ctex(128, 256, (x, W, H) => { x.clearRect(0, 0, W, H); x.strokeStyle = '#1A1410'; x.lineWidth = 7; x.beginPath(); x.moveTo(W * .5, 0); for (let k = 1; k <= 10; k++) x.lineTo(W * (.5 + (k % 2 ? .18 : -.16) * Math.sin(k)), H * k / 10); x.stroke(); }), transparent: true, depthWrite: false }));
  rach.position.y = TQ4.h - 1.8; g.add(rach); const RACHA = [Math.sin(AR) * (TQ4.r + .1), TQ4.h - 1.8, Math.cos(AR) * (TQ4.r + .1)];
  const vap = []; for (let i = 0; i < 26; i++) { const s = sprite('#C8E83A', 1, 0, false); g.add(s); vap.push(s); }
  const vapor = (t, on = 1, forte = 1) => vap.forEach((s, i) => { const y = (t * (.35 + (i % 5) * .05) + i / vap.length) % 1; const sp = 1 + y * 4 * forte; s.position.set(RACHA[0] + Math.sin(AR) * y * 2.2 * forte + Math.sin(t + i) * .3 * y, RACHA[1] + (i % 7 - 3) * .2 + y * 1.6, RACHA[2] + Math.cos(AR) * y * 2.2 * forte + Math.cos(t * .7 + i) * .3 * y); s.scale.set(.3 * sp, .3 * sp, 1); s.material.opacity = on * .45 * Math.sin(PI * y); s.visible = on > 0; });
  vapor(0, 0);
  // chapa de aço polida na base do tanque (reflexo)
  const AC = .55; const chapa = vidro(1.8, 2.6, { cor: '#8A94A4', res: 1024 }); chapa.position.set(Math.sin(AC) * (TQ4.r + .06), 1.6, Math.cos(AC) * (TQ4.r + .06)); chapa.rotation.y = AC; g.add(chapa);
  g.add(bx(1.95, .08, .1, '#9AA0A8', chapa.position.x, 2.94, chapa.position.z, { rot: [0, AC, 0] })); g.add(bx(1.95, .08, .1, '#9AA0A8', chapa.position.x, .28, chapa.position.z, { rot: [0, AC, 0] }));
  // canos amarelos: tanque 4 → linha de trem (x = 22) e coletor ao longo dos vagões
  const cano = (a, b, r = .22, cor = '#F2C21A') => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const m = cyl(r, r, A.distanceTo(B), cor, 0, 0, 0, { seg: 12 }); m.position.copy(A).add(B).multiplyScalar(.5); m.lookAt(B); m.rotateX(PI / 2); g.add(m); return m; };
  cano([TQ4.r, 1.4, 0], [20, 1.4, 0]); cano([20, 1.4, -28], [20, 1.4, 28]); for (let k = 0; k < 4; k++) cano([TQ4.r + 2 + k * 3, 0, -.4], [TQ4.r + 2 + k * 3, 1.4, -.4], .08, '#8A8A90');
  // raio-X do cano: tubo transparente com líquido amarelo correndo
  const lq = ctex(256, 32, (x, W, H) => { x.fillStyle = 'rgba(200,232,58,.0)'; x.fillRect(0, 0, W, H); for (let k = 0; k < 8; k++) { x.fillStyle = 'rgba(220,255,60,.95)'; x.fillRect(k * 32, 4, 22, H - 8); } }); lq.wrapS = THREE.RepeatWrapping; lq.repeat.set(10, 1);
  const xr = new THREE.Group(); g.add(xr); xr.visible = false; const xmat = new THREE.MeshBasicMaterial({ map: lq, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  const xcano = (a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const m = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, A.distanceTo(B), 12, 1, true), xmat); m.position.copy(A).add(B).multiplyScalar(.5); m.lookAt(B); m.rotateX(PI / 2); xr.add(m); };
  xcano([TQ4.r, 1.4, 0], [20, 1.4, 0]); xcano([20, 1.4, -26], [20, 1.4, 26]);
  const raioX = (u, t = 0) => { xr.visible = u > 0; xmat.opacity = u; lq.offset.x = -t * 1.5; };
  // trilhos + vagões-tanque pretos (6) + uma válvula de manopla ao lado de cada vagão
  for (const x of [22.3, 23.7]) g.add(bx(.08, .12, 120, '#8A8E96', x, .14, 0)); g.add(plano(2.4, 120, dormTex(43), 23, .03, 0, -PI / 2));
  const vagoes = []; const valvs = [];
  const nVag = o.vagoes ?? 1; for (let i = 0; i < 6; i++) { const vg = new THREE.Group(); vg.position.set(23, 0, -22.5 + i * 9.4); g.add(vg); vg.visible = i < nVag;
    vg.add(bx(2.4, .3, 8.6, '#2A2A30', 0, .9, 0)); vg.add(tm(new THREE.CylinderGeometry(1.25, 1.25, 8, 24), '#18181C', { rot: [PI / 2, 0, 0], pos: [0, 2.2, 0], out: .02 })); vg.add(cyl(.35, .35, .3, '#2A2A30', 0, 3.5, 0, { seg: 12 }));
    for (const z of [-3, 3]) for (const x of [-.7, .7]) vg.add(cyl(.4, .4, .14, '#3A3A40', x, .45, z, { rot: [0, 0, PI / 2], seg: 14 }));
    const pl = placa(1.6, .5, (x, W, H) => { x.fillStyle = '#F2F2EE'; x.fillRect(0, 0, W, H); L1(x, '', 'VAGÃO ' + (i + 1), W / 2, H / 2, H * .6, '#1A1A1E'); }); pl.position.set(-1.27, 2.2, 0); pl.rotation.y = -PI / 2; vg.add(pl); vagoes.push(vg);
    const vv = new THREE.Group(); vv.position.set(19.3, 0, -22.5 + i * 9.4); g.add(vv); vv.add(cyl(.12, .12, 1.3, '#8A9098', 0, .65, 0, { seg: 8 })); const vo = new THREE.Group(); vo.position.set(0, 1.35, 0); vv.add(vo); vo.add(tm(new THREE.TorusGeometry(.32, .04, 8, 24), toon('#D81A1A'), { rot: [PI / 2, 0, 0] })); for (let k = 0; k < 3; k++) vo.add(bx(.6, .035, .035, '#B81A1A', 0, 0, 0, { rot: [0, k * PI / 3, 0] }));
    cano([19.3, 1.45, vv.position.z], [21.8, 1.9, vv.position.z], .1, '#F2C21A'); valvs.push(vo); }
  // sala de controle (prédio baixo com porta que abre), mesa das marmitas do lado de fora
  const sala = new THREE.Group(); sala.position.set(-16, 0, 20); g.add(sala); sala.add(rb(10, 4, 7, '#E8E4DC', 0, 2, 0, { r: .05, out: .02 })); sala.add(bx(10.05, .5, 7.05, '#2A6AB8', 0, 3.4, 0));
  for (const z of [-2.2, 2.2]) { const j = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.1), toon('#3A5A7A')); j.position.set(5.01, 2.2, z); j.rotation.y = PI / 2; sala.add(j); }
  const ps = new THREE.Group(); ps.position.set(5.02, 0, -.55); sala.add(ps); ps.add(rb(.06, 2.1, 1.1, '#8A9098', 0, 1.05, .55, { r: .02 })); ps.add(cyl(.03, .03, .14, '#2A2A30', .07, 1.0, .95, { rot: [0, 0, PI / 2], seg: 8 }));
  { const pv = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), basic('#101218')); pv.position.set(5.005, 1.05, 0); pv.rotation.y = PI / 2; sala.add(pv); }
  const portaSala = (u) => { ps.rotation.y = -u * 1.6; };
  const MESA = [-8.6, 22.6]; const mesa = new THREE.Group(); mesa.position.set(MESA[0], 0, MESA[1]); g.add(mesa); mesa.add(rb(2.0, .07, .9, '#E8E8EE', 0, .76, 0, { r: .02, out: .01 })); for (const [x, z] of [[-.9, -.38], [.9, -.38], [-.9, .38], [.9, .38]]) mesa.add(cyl(.03, .03, .74, '#8A8E96', x, .37, z, { seg: 6 }));
  // portaria com cancela (barra gira pra cima) + guarita
  const PORT = [4, 34]; const gua = new THREE.Group(); gua.position.set(-1.6, 0, 35.5); g.add(gua); gua.add(rb(2.2, 2.6, 2.2, '#F2F0EA', 0, 1.3, 0, { r: .04, out: .015 })); const gj = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .9), toon('#3A5A7A')); gj.position.set(1.11, 1.6, 0); gj.rotation.y = PI / 2; gua.add(gj);
  const canc = new THREE.Group(); canc.position.set(.2, 1.0, 34); g.add(canc); canc.add(bx(.3, 1, .3, '#2A2A30', 0, -.5, 0)); const barra = new THREE.Group(); canc.add(barra); for (let k = 0; k < 6; k++) barra.add(bx(1, .12, .1, k % 2 ? '#F4F4F2' : '#D81A1A', .5 + k, 0, 0));
  const cancela = (u) => { barra.rotation.z = u * PI / 2 * .96; };
  // avenida lá fora + ponto de ônibus com gente
  g.add(plano(400, 10, toonTex(rep(asfalto(), 80, 2)), 0, .01, 42, -PI / 2)); g.add(plano(400, 3, toonTex(rep(calcada(), 100, 1)), 0, .08, 36.4, -PI / 2));
  const PONTO = [14, 37]; const pt = new THREE.Group(); pt.position.set(PONTO[0], 0, PONTO[1]); g.add(pt); pt.add(bx(4.2, .08, 1.6, '#2A6AB8', 0, 2.6, 0)); for (const x of [-1.9, 1.9]) pt.add(cyl(.05, .05, 2.6, '#8A8E96', x, 1.3, -.6, { seg: 6 })); pt.add(bx(3.6, .08, .5, '#8A8E96', 0, .48, -.5));
  for (let i = 0; i < 10; i++) { const p = predioFundo(10, 10 + (i * 5) % 14, 8, ['#C8B89A', '#B8C8D8', '#D8C0B0'][i % 3], i + 70); p.position.set(-60 + i * 13, 0, 56); g.add(p); }
  // holofotes de noite / tempestade (cabos balançando)
  const holo = []; if (!dia) for (const [x, z] of [[-10, -4], [10, 6], [16, -14], [-6, 14]]) { const p = new THREE.Group(); p.position.set(x, 0, z); g.add(p); p.add(cyl(.12, .16, 14, '#4A4A54', 0, 7, 0, { seg: 8 })); const lm = rb(1.2, .5, .4, '#F4F4F0', 0, 14, 0, { r: .05 }); lm.material = emis('#FFFFFF', 2); p.add(lm);
    const sl = new THREE.SpotLight(noite ? '#F4F8FF' : '#E8D8FF', 30, 45, .7, .5, 1.3); sl.position.set(0, 13.8, 0); sl.target.position.set(-x * .4, 0, -z * .4); p.add(sl, sl.target); holo.push(p); }
  const cabos = []; for (let i = 0; i < 4; i++) { const cb = cyl(.025, .025, 9, '#1A1A1E', 0, 0, 0, { seg: 4 }); cb.position.set(-30 + i * 2.2, 10, 30); g.add(cb); cabos.push(cb); }
  const vento = (t, f = 1) => cabos.forEach((cb, i) => { cb.rotation.z = Math.sin(t * 2.4 + i) * .2 * f; cb.rotation.x = Math.cos(t * 1.7 + i) * .1 * f; });
  return { g, T4, TQ4, TOPO, tanques, ptEsc, ang, NDEG, vol, val, AV, VOL: [vx, TOPO + 1.0, vz], RACHA, vapor, chapa, raioX, vagoes, valvs, portaSala, MESA, cancela, PORT, PONTO, SALA: [-16, 20], vento };
}

// ============================================================= SALA DE CONTROLE (alarme, monitor "TRAVADA", manômetro, alavanca)
export function salaControle(c) {
  c.background = new THREE.Color('#0A0A10'); c.add(new THREE.AmbientLight('#8A7A9A', .45)); c.add(new THREE.HemisphereLight('#E8E0F0', '#2A2028', .4));
  const g = new THREE.Group(); c.add(g); const W = 8, D = 6, H = 3;
  g.add(plano(W, D, toon('#5A5E68'), 0, 0, 0, -PI / 2)); g.add(plano(W, D, toon('#D8D4CC'), 0, H, 0, PI / 2));
  const par = toon('#C8C4BA'); g.add(plano(W, H, par, 0, H / 2, -D / 2)); g.add(plano(D, H, par, -W / 2, H / 2, 0, 0, PI / 2)); g.add(plano(D, H, par, W / 2, H / 2, 0, 0, -PI / 2));
  // janelão pro pátio (céu roxo, tanque ao fundo)
  const jan = placa(5, 1.4, (x, Wd, Hd) => { const gr = x.createLinearGradient(0, 0, 0, Hd); gr.addColorStop(0, '#3A1A5A'); gr.addColorStop(1, '#8A4A8A'); x.fillStyle = gr; x.fillRect(0, 0, Wd, Hd); x.fillStyle = '#E8EAF0'; x.fillRect(Wd * .55, Hd * .25, Wd * .22, Hd); x.fillStyle = '#C8CCD4'; x.fillRect(Wd * .2, Hd * .5, Wd * .1, Hd); }, { luz: true }); jan.position.set(0, 1.9, -D / 2 + .01); g.add(jan);
  // console comprida com monitores
  g.add(rb(6.4, .9, 1.0, '#3A3E48', 0, .45, -1.6, { r: .04, out: .012 })); g.add(rb(6.4, .06, 1.1, '#2A2C34', 0, .93, -1.55, { r: .02 }));
  const tela = (w, h, draw) => { const t = ctex(512, Math.round(512 * h / w), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.userData.redraw = (d) => { const x = t.image.getContext('2d'); d(x, t.image.width, t.image.height); t.needsUpdate = true; }; return m; };
  const mons = []; for (let i = 0; i < 4; i++) { const mo = tela(1.1, .7, (x, w, h) => { x.fillStyle = '#0A1A2A'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3AD8FF'; x.lineWidth = 3; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(20, 40 + k * 50); x.lineTo(w - 20, 40 + k * 50 + (k % 2 ? 20 : -10)); x.stroke(); } }); mo.position.set(-2.4 + i * 1.6, 1.4, -1.98); g.add(mo); g.add(bx(1.16, .76, .06, '#1A1A1E', mo.position.x, 1.4, -2.03)); mons.push(mo); }
  const mv = mons[1]; const desenhaV = (on) => mv.userData.redraw((x, w, h) => { x.fillStyle = on ? '#3A0A0A' : '#1A0606'; x.fillRect(0, 0, w, h); x.strokeStyle = '#E8E8EE'; x.lineWidth = 6; x.beginPath(); x.arc(w * .3, h * .5, h * .25, 0, 7); x.stroke(); for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(w * .3, h * .5); x.lineTo(w * .3 + Math.cos(k * PI / 2) * h * .25, h * .5 + Math.sin(k * PI / 2) * h * .25); x.stroke(); }
    L1(x, '', 'VÁLVULA 6', w * .68, h * .32, h * .13, '#E8E8EE'); L1(x, '', 'TRAVADA', w * .68, h * .6, h * .2, on ? '#FF3A3A' : '#7A1A1A', 900); });
  desenhaV(true);
  // manômetro (ponteiro gira) na parede da direita
  const man = new THREE.Group(); man.position.set(W / 2 - .02, 1.6, -.6); man.rotation.y = -PI / 2; g.add(man);
  man.add(cyl(.42, .42, .08, '#9AA0A8', 0, 0, -.04, { rot: [PI / 2, 0, 0], seg: 32 })); const mf = placa(.76, .76, (x, w, h) => { x.fillStyle = '#F4F2EA'; x.beginPath(); x.arc(w / 2, h / 2, w * .48, 0, 7); x.fill(); x.lineWidth = 14; x.strokeStyle = '#2AB84A'; x.beginPath(); x.arc(w / 2, h / 2, w * .38, PI * .75, PI * 1.6); x.stroke(); x.strokeStyle = '#E8C21A'; x.beginPath(); x.arc(w / 2, h / 2, w * .38, PI * 1.6, PI * 2.0); x.stroke(); x.strokeStyle = '#D81A1A'; x.beginPath(); x.arc(w / 2, h / 2, w * .38, PI * 2.0, PI * 2.25); x.stroke(); L1(x, '', 'PRESSÃO', w / 2, h * .72, h * .07, '#2A2A30'); });
  mf.position.z = .01; man.add(mf); const pont = new THREE.Group(); pont.position.z = .03; man.add(pont); pont.add(bx(.3, .025, .01, '#1A1A1E', .13, 0, 0)); pont.add(cyl(.03, .03, .02, '#1A1A1E', 0, 0, 0, { rot: [PI / 2, 0, 0], seg: 10 }));
  const pressao = (u) => { pont.rotation.z = -(PI * .75 + u * PI * 1.5) + PI; };
  // alavanca da válvula 6 (no chão, na frente da console)
  const alav = new THREE.Group(); alav.position.set(2.6, 0, -.2); g.add(alav); alav.add(rb(.5, .6, .4, '#5A5E68', 0, .3, 0, { r: .04 })); const braco = new THREE.Group(); braco.position.set(0, .62, 0); alav.add(braco); braco.add(cyl(.035, .035, .9, '#C8CCD4', 0, .45, 0, { seg: 8 })); braco.add(sph(.07, '#D81A1A', 0, .92, 0)); braco.rotation.x = .35;
  // giroflex vermelho girando (2) + luz geral de alarme
  const gir = []; for (const x of [-2.6, 2.6]) { const s = new THREE.SpotLight('#FF2020', 30, 10, .5, .5, 1.2); s.position.set(x, H - .1, .5); const tg = new THREE.Object3D(); g.add(s, tg); s.target = tg; const lb = cyl(.12, .12, .16, '#FF2A2A', x, H - .1, .5, { seg: 10 }); lb.material = emis('#FF2020', 1.6); g.add(lb); gir.push([s, tg, x]); }
  const alarme = new THREE.PointLight('#FF2020', 0, 12, 1.4); alarme.position.set(0, 2.5, 0); g.add(alarme);
  const upd = (t, on = 1) => { gir.forEach(([s, tg, x], i) => { const a = t * 5 + i * PI; tg.position.set(x + Math.cos(a) * 3, 0, .5 + Math.sin(a) * 3); s.intensity = 30 * on; }); alarme.intensity = on * (3 + 3 * Math.max(0, Math.sin(t * 8))); desenhaV(Math.floor(t * 3) % 2 === 0); };
  return { g, upd, pressao, braco, ALAV: [2.6, -.2], mons };
}

// ============================================================= PARANAPIACABA (neblina, locomotivas paradas, casinha de plantão, relógio 5:40)
export function paranapiacaba(c) {
  c.background = new THREE.Color('#8A98AA'); c.fog = new THREE.FogExp2('#8E9CAE', .045);
  c.add(new THREE.HemisphereLight('#D8E4F0', '#4A4840', .7)); c.add(new THREE.AmbientLight('#A8B4C4', .35)); const sol = new THREE.DirectionalLight('#E8EEF8', .5); sol.position.set(10, 30, 20); c.add(sol);
  const g = new THREE.Group(); c.add(g); g.add(plano(200, 200, toon('#5A5850'), 0, 0, 0, -PI / 2));
  const TRILHOS = [-7, -2.5, 2.5, 7];
  for (const x of TRILHOS) { for (const s of [-.72, .72]) g.add(bx(.08, .14, 160, '#7A7A80', x + s, .16, -30)); g.add(plano(2.3, 160, dormTex(62), x, .03, -30, -PI / 2)); }
  const locos = []; const loco = (x, z, cor) => { const L0 = new THREE.Group(); L0.position.set(x, 0, z); g.add(L0); L0.add(bx(2.4, .5, 12, '#1E1E22', 0, .95, 0)); L0.add(rb(2.3, 2.5, 8.4, cor, 0, 2.4, -1.6, { r: .1, out: .02 })); L0.add(rb(2.6, 3.0, 3.2, cor, 0, 2.7, 4.2, { r: .08, out: .02 })); L0.add(rb(2.7, .2, 3.4, '#2A2A30', 0, 4.3, 4.2, { r: .04 }));
    L0.add(cyl(.3, .36, 1.0, '#1E1E22', 0, 4.0, -4.5, { seg: 12 })); for (const zz of [-4.5, -1.5, 1.5, 4.5]) for (const s of [-1, 1]) L0.add(cyl(.5, .5, .16, '#2A2A30', s * .9, .55, zz, { rot: [0, 0, PI / 2], seg: 16 }));
    for (let k = 0; k < 3; k++) L0.add(bx(2.32, .08, .04, '#E8C21A', 0, 1.6 + k * .1, -1.6 - 4.15));
    const far = new THREE.Mesh(new THREE.CircleGeometry(.24, 16), emis('#FFE8A0', 2.5)); far.position.set(0, 3.1, -5.82); far.rotation.y = PI; L0.add(far); const fs = sprite('#FFE8A0', 2.4, .9); fs.position.set(0, 3.1, -5.95); L0.add(fs);
    const sl = new THREE.SpotLight('#FFE0A0', 60, 40, .22, .6, 1.2); sl.position.set(0, 3.1, -6.0); sl.target.position.set(0, 1.5, -30); L0.add(sl, sl.target);
    const jan = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .8), emis('#FFD890', .5)); jan.position.set(0, 3.4, 2.59); jan.rotation.y = PI; L0.add(jan); locos.push(L0); return L0; };
  loco(-7, -8, '#6A1A1A'); loco(-2.5, -24, '#1A3A6A'); const J = loco(2.5, -6, '#2A5A3A'); loco(7, -14, '#6A4A1A'); loco(-2.5, 12, '#4A4A52');
  // escadinha da cabine (lado +x da locomotiva do seu Joel) + porta da cabine
  const ESC = new THREE.Group(); ESC.position.set(2.5 + 1.32, 0, -6 + 3.2); g.add(ESC); for (let k = 0; k < 6; k++) ESC.add(bx(.36, .05, .7, '#8A8E96', .12, .3 + k * .42, 0)); for (const z of [-.42, .42]) ESC.add(cyl(.025, .025, 3, '#E8C21A', .08, 1.7, z, { seg: 6 }));
  const pc = new THREE.Group(); pc.position.set(2.5 + 1.31, 2.6, -6 + 3.2 - .45); g.add(pc); pc.add(rb(.05, 1.8, .9, '#2A5A3A', 0, .9, .45, { r: .02 })); { const pv = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.8), basic('#14140E')); pv.position.set(2.5 + 1.305, 3.5, -6 + 3.2); pv.rotation.y = PI / 2; g.add(pv); }
  const portaCab = (u) => { pc.rotation.y = -u * 1.5; };
  // casinha de plantão (porta virada pros trilhos) + lampião
  const CAS = [12, 2]; const cas = new THREE.Group(); cas.position.set(CAS[0], 0, CAS[1]); g.add(cas); cas.add(rb(3.4, 2.7, 3.2, '#D8C8A0', 0, 1.35, 0, { r: .04, out: .015 })); const tel = tm(new THREE.ConeGeometry(2.7, 1.2, 4), '#8A2A1A', { rot: [0, PI / 4, 0], pos: [0, 3.3, 0] }); g.add(tel); tel.position.set(CAS[0], 3.3, CAS[1]);
  const pcas = new THREE.Group(); pcas.position.set(CAS[0] - 1.71, 0, CAS[1] - .45); g.add(pcas); pcas.add(rb(.05, 2.0, .9, '#5A3A22', 0, 1.0, .45, { r: .02 })); const vao = new THREE.Mesh(new THREE.PlaneGeometry(.9, 2.0), emis('#C8904A', .25)); vao.position.set(CAS[0] - 1.705, 1.0, CAS[1]); vao.rotation.y = -PI / 2; g.add(vao);
  const portaCasa = (u) => { pcas.rotation.y = -u * 1.7; };
  const lp = new THREE.PointLight('#FFC070', 1.6, 6, 1.6); lp.position.set(CAS[0] - 2.2, 2.4, CAS[1]); g.add(lp);
  // relógio da estação no poste: 5:40
  const rel = new THREE.Group(); rel.position.set(-10.5, 0, -2); g.add(rel); rel.add(cyl(.1, .12, 4, '#2A2A30', 0, 2, 0, { seg: 8 })); rel.add(cyl(.55, .55, .14, '#1A1A1E', 0, 4.3, 0, { rot: [PI / 2, 0, 0], seg: 28 }));
  const face = placa(1.0, 1.0, (x, w, h) => { x.fillStyle = '#F4F0E4'; x.beginPath(); x.arc(w / 2, h / 2, w * .48, 0, 7); x.fill(); x.fillStyle = '#1A1A1E'; for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; x.fillRect(w / 2 + Math.sin(a) * w * .4 - 4, h / 2 - Math.cos(a) * h * .4 - 4, 8, 8); }
    x.strokeStyle = '#1A1A1E'; x.lineCap = 'round'; const ha = (5 + 40 / 60) / 12 * PI * 2, ma = 40 / 60 * PI * 2; x.lineWidth = 16; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + Math.sin(ha) * w * .24, h / 2 - Math.cos(ha) * h * .24); x.stroke(); x.lineWidth = 9; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + Math.sin(ma) * w * .36, h / 2 - Math.cos(ma) * h * .36); x.stroke(); });
  face.position.set(0, 4.3, .08); rel.add(face); const f2 = face.clone(); f2.position.z = -.08; f2.rotation.y = PI; rel.add(f2);
  // neblina em camadas (sprites grandes deslizando)
  const neb = []; for (let i = 0; i < 18; i++) { const s = sprite('#C8D2DE', 1, .22, false); s.scale.set(16, 5, 1); g.add(s); neb.push([s, i]); }
  const vento = (t, vel = 1) => neb.forEach(([s, i]) => { const x = ((i * 7.3 + t * .8 * vel) % 50) - 25; s.position.set(x, 1 + (i % 3) * 1.4, -30 + (i * 11) % 50); });
  // gota de orvalho na frente da locomotiva do Joel
  const gota = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), new THREE.MeshToonMaterial({ color: '#D8F0FF', transparent: true, opacity: .85 })); g.add(gota); const G0 = [2.5 + .9, 1.9, -6 - 6.0];
  const pingo = (u) => { gota.position.set(G0[0], G0[1] - u * 1.7, G0[2]); gota.visible = u < 1; };
  return { g, locos, J, ESC, ESC_P: [2.5 + 1.62, -6 + 3.2], portaCab, CAS, portaCasa, vento, pingo, TRILHOS, rel };
}

// ============================================================= ESCRITÓRIO DE VIDRO (Alphaville, manhã nublada) — Ferraz com o tablet
export function escritorio(c) {
  ceu(c, [[0, '#8AA0B8'], [.5, '#C8D4E0'], [1, '#9AA8B8']], 300); c.add(new THREE.HemisphereLight('#F0F4FF', '#6A6A70', .8)); c.add(new THREE.AmbientLight('#D8E0EC', .3));
  const sol = new THREE.DirectionalLight('#E8EEF8', .7); sol.position.set(10, 20, 10); c.add(sol); const g = new THREE.Group(); c.add(g);
  g.add(plano(12, 10, toon('#D8D4CC'), 0, 0, 0, -PI / 2)); g.add(plano(12, 10, toon('#ECEAE6'), 0, 3, 0, PI / 2));
  const vid = new THREE.MeshToonMaterial({ color: '#A8C0D8', transparent: true, opacity: .25 }); for (const [x, z, ry, w] of [[0, -5, 0, 12], [-6, 0, PI / 2, 10], [6, 0, -PI / 2, 10]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 3), vid); m.position.set(x, 1.5, z); m.rotation.y = ry; g.add(m); for (let k = -w / 2; k <= w / 2; k += 2) g.add(bx(.06, 3, .06, '#3A3E48', x + (ry ? 0 : k), 1.5, z + (ry ? k : 0))); }
  for (let i = 0; i < 9; i++) { const p = predioFundo(8, 18 + (i * 9) % 24, 8, ['#8A9AAA', '#AAB4C0', '#7A8A9A'][i % 3], i + 90); p.position.set(-40 + i * 10, -20, -30 - (i % 3) * 8); g.add(p); }
  g.add(rb(2.4, .07, 1.1, '#2A2C34', 0, .76, -1, { r: .02, out: .01 })); for (const x of [-1.1, 1.1]) g.add(bx(.06, .74, 1.0, '#2A2C34', x, .37, -1));
  g.add(rb(.6, .5, .6, '#1A1A1E', 0, .45, .05, { r: .06 })); g.add(rb(.6, .7, .1, '#1A1A1E', 0, .9, .35, { r: .04 }));
  return { g, CADEIRA: [0, .05] };
}

// ============================================================= VIATURA PRETA "POLÍCIA" (sem brasão), com lateral espelhada opcional
export function viaturaPreta(c, o = {}) { const V = viaturaBase(c); V.g.traverse((m) => { if (m.isMesh && m.material && m.material.color && m.material.color.getHexString() === 'f4f4f2') { m.material = m.material.clone(); m.material.color.set('#16161C'); } });
  for (const s of [-1, 1]) { const p = placa(1.5, .3, (x, w, h) => { x.clearRect(0, 0, w, h); L1(x, '', 'POLÍCIA', w / 2, h / 2, h * .78, '#F4F4F2', 900); }); p.position.set(s * .912, .72, .1); p.rotation.y = s * PI / 2; V.g.add(p); }
  const pc = placa(1.0, .22, (x, w, h) => { x.clearRect(0, 0, w, h); L1(x, '', 'POLÍCIA', w / 2, h / 2, h * .8, '#F4F4F2', 900); }); pc.position.set(0, .8, 2.21); V.g.add(pc);
  let esp = null; if (o.espelho) { esp = vidro(2.6, .7, { cor: '#4A5260', res: 768 }); esp.position.set(.915, 1.0, -.1); esp.rotation.y = PI / 2; V.g.add(esp); }
  const portas = []; for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * .91, .4, .95); V.g.add(p); p.add(rb(.05, .9, 1.1, '#16161C', 0, .5, -.55, { r: .02 })); portas.push([p, s]); }
  V.porta = (u, lado = -1) => portas.forEach(([p, s]) => { if (s === lado) p.rotation.y = s * u * 1.2; });
  V.esp = esp; return V; }

// ============================================================= QUARTO DE HOSPITAL (maca, cadeira, espelho na parede, TV no canto, janela clara)
export function hospitalQuarto(c) {
  c.background = new THREE.Color('#F4FFF8'); c.add(new THREE.AmbientLight('#F0FFF8', .55)); c.add(new THREE.HemisphereLight('#FFFFFF', '#8AA898', .55));
  const g = new THREE.Group(); c.add(g); const W = 5, D = 4.4, H = 2.8;
  g.add(plano(W, D, toonTex(rep(pisoTex ? calcada() : calcada(), 4, 4), { color: '#E4F0EA' }), 0, 0, 0, -PI / 2)); g.add(plano(W, D, toon('#F4F8F6'), 0, H, 0, PI / 2));
  const par = toon('#D8EEE4'); g.add(plano(W, H, par, 0, H / 2, -D / 2)); g.add(plano(D, H, par, -W / 2, H / 2, 0, 0, PI / 2)); g.add(plano(D, H, par, W / 2, H / 2, 0, 0, -PI / 2)); g.add(plano(W, H, par, 0, H / 2, D / 2, 0, PI));
  // janela grande (luz branca forte) na parede da esquerda
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false })); jan.position.set(-W / 2 + .01, 1.6, -.4); jan.rotation.y = PI / 2; g.add(jan);
  const luz = new THREE.DirectionalLight('#FFFFFF', 1.4); luz.position.set(-6, 4, -.4); luz.target.position.set(1, 0, 0); g.add(luz, luz.target); const jl = sprite('#FFFFFF', 3, .6); jl.position.set(-W / 2 + .1, 1.6, -.4); g.add(jl);
  // maca (cabeceira na parede do fundo) com grade
  const maca = new THREE.Group(); maca.position.set(.2, 0, -.6); g.add(maca); maca.add(rb(1.0, .12, 2.1, '#E8ECF0', 0, .62, 0, { r: .03, out: .008 })); maca.add(rb(.96, .14, 2.0, '#F8FAFC', 0, .74, 0, { r: .05 }));
  maca.add(rb(1.0, .9, .07, '#C8CCD4', 0, 1.0, -1.08, { r: .03 })); for (const [x, z] of [[-.45, -.95], [.45, -.95], [-.45, .95], [.45, .95]]) maca.add(cyl(.03, .03, .58, '#9AA0A8', x, .3, z, { seg: 6 }));
  for (const s of [-1, 1]) maca.add(bx(.03, .2, 1.1, '#B8BEC8', s * .52, .85, .2)); const MACA = { x: .2, z: -.6, y: .81 };
  // monitor de sinais vitais
  const mon = new THREE.Group(); mon.position.set(1.2, 0, -1.7); g.add(mon); mon.add(cyl(.03, .03, 1.4, '#9AA0A8', 0, .7, 0, { seg: 6 })); mon.add(rb(.5, .36, .12, '#2A2C34', 0, 1.5, 0, { r: .03 }));
  const mt = ctex(256, 180, (x, w, h) => { x.fillStyle = '#04140C'; x.fillRect(0, 0, w, h); }); const mm = new THREE.Mesh(new THREE.PlaneGeometry(.44, .3), new THREE.MeshBasicMaterial({ map: mt, toneMapped: false })); mm.position.set(0, 1.5, .065); mon.add(mm);
  const pulso = (t, bpm = 70) => { const x = mt.image.getContext('2d'); const w = mt.image.width, h = mt.image.height; x.fillStyle = '#04140C'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3AFF8A'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < w; i += 2) { const ph = ((i / w) * 3 + t * bpm / 60) % 1; const y = h * .5 - (ph > .1 && ph < .14 ? 60 : ph > .14 && ph < .17 ? -25 : 0); i ? x.lineTo(i, y) : x.moveTo(i, y); } x.stroke(); L1(x, '', String(bpm), w * .85, h * .2, 28, '#3AFF8A'); mt.needsUpdate = true; };
  // cadeira da Helena (do lado esquerdo da maca)
  const CAD = [-.85, -.2]; const cad = new THREE.Group(); cad.position.set(CAD[0], 0, CAD[1]); g.add(cad); cad.add(rb(.5, .08, .5, '#5AA88A', 0, .46, 0, { r: .03 })); cad.add(rb(.08, .55, .5, '#5AA88A', -.22, .76, 0, { r: .03 })); for (const [x, z] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) cad.add(cyl(.025, .025, .44, '#8A9098', x, .22, z, { seg: 6 }));
  // espelho na parede da frente (o paciente se vê sentado)
  const esp = vidro(1.0, 1.3, { cor: '#9AA8B0', res: 1024 }); esp.position.set(.2, 1.45, D / 2 - .02); esp.rotation.y = PI; g.add(esp); g.add(bx(1.1, 1.4, .03, '#C8CCD4', .2, 1.45, D / 2 - .005));
  // TV no canto (parede da direita, alta, inclinada)
  const tvT = ctex(640, 360, (x, w, h) => { x.fillStyle = '#0A0A10'; x.fillRect(0, 0, w, h); }); const tv = new THREE.Group(); tv.position.set(W / 2 - .3, 2.05, 1.4); tv.rotation.y = -PI / 2 - .5; g.add(tv);
  tv.add(rb(1.12, .66, .06, '#1A1A1E', 0, 0, -.03, { r: .02 })); const tm2 = new THREE.Mesh(new THREE.PlaneGeometry(1.04, .585), new THREE.MeshBasicMaterial({ map: tvT, toneMapped: false })); tm2.position.z = .005; tv.add(tm2); g.add(bx(.08, .08, .3, '#5A5E66', W / 2 - .15, 2.05, 1.4));
  const telaTV = (d) => { const x = tvT.image.getContext('2d'); d(x, tvT.image.width, tvT.image.height); tvT.needsUpdate = true; };
  // cortina divisória e pia
  g.add(bx(.03, .03, 3, '#C8CCD4', 1.9, 2.6, .2)); const cort = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), toon('#7AC8A8')); cort.position.set(1.9, 1.45, .9); cort.rotation.y = PI / 2; g.add(cort);
  return { g, MACA, CAD, esp, tv, telaTV, pulso, D, W };
}
