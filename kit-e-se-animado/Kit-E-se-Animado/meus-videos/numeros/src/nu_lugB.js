// Cenários do Bloco B: Praça da Sé, rodovia, posto em Jundiaí e delegacia (sala do delegado + corredor).
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex, luzToon } from './motor/toon.js';
import { rng } from './motor/core.js';
import { plano, txt, emis } from './bil_lugares.js';
import { ceu } from './lugares2.js';
import { calcada, asfalto, grama, piso as pisoTex, reboco } from '../../../mundo/cidade/texturas.js';
import { bancoPraca } from '../../../mundo/cidade/publicos.js';
import { ventiladorTeto, cadeira } from '../../../mundo/cidade/moveis.js';
import { pombo } from './pecas.js';
import { poste } from './objs.js';
import { sedan } from './an_veiculos.js';
import { vidro } from './nu_comum.js';
import { basic, placaC, letra, caminhao } from './nu_lugares.js';

const PI = Math.PI;
const rep = (t, a, b) => { const n = t.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(a, b); n.needsUpdate = true; return n; };
const CEU_DIA = [[0, '#3E92E4'], [.42, '#8CCAF4'], [.52, '#E2F2FA'], [1, '#C8D8E0']];

// ================================================================= PEÇAS
/** Palmeira imperial (tronco alto + leque de folhas). */
export function palmeira(h = 7, seed = 0) { const g = new THREE.Group(); const R = rng(seed + 3);
  g.add(cyl(.16, .24, h, '#B8A88A', 0, h / 2, 0, { seg: 9, out: .008 })); g.add(cyl(.2, .18, .8, '#7A9A4A', 0, h + .2, 0, { seg: 9 }));
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + R(); const f = new THREE.Group(); f.position.y = h + .5; f.rotation.y = a; g.add(f);
    const fo = rb(.34, .03, 2.2, ['#3E8A3A', '#4C9A44', '#367A32'][i % 3], 0, 0, 1.05, { out: .006, r: .02 }); fo.rotation.x = .55 + R() * .25; f.add(fo); }
  return g; }
/** Barraca de camelô: mesa com mercadoria colorida e toldo inclinado. */
export function barraca(cor = '#E2443A', seed = 0) { const g = new THREE.Group(); const R = rng(seed + 9);
  g.add(rb(1.8, .06, .9, '#C8C2B4', 0, .82, 0, { out: .008 })); for (const [x, z] of [[-.85, -.4], [.85, -.4], [-.85, .4], [.85, .4]]) g.add(cyl(.025, .025, .82, '#5A5E66', x, .41, z, { seg: 6 }));
  for (const [x, z] of [[-.88, -.45], [.88, -.45], [-.88, .45], [.88, .45]]) g.add(cyl(.02, .02, z < 0 ? 2.15 : 1.95, '#8A9098', x, (z < 0 ? 2.15 : 1.95) / 2, z, { seg: 6 }));
  const to = rb(2.0, .04, 1.2, cor, 0, 2.06, 0, { out: .008 }); to.rotation.x = -.18; g.add(to); g.add(bx(2.0, .16, .02, '#F4F1EA', 0, 1.9, .6));
  for (let i = 0; i < 12; i++) { const c = ['#F2C230', '#2E6FB8', '#E2443A', '#3AB84A', '#9A4AC8', '#F07A1A'][Math.floor(R() * 6)]; g.add(rb(.14 + R() * .1, .05 + R() * .12, .14 + R() * .08, c, -.75 + (i % 6) * .3, .9, -.25 + Math.floor(i / 6) * .4, { r: .01, out: .004 })); }
  g.userData.pe = [2, 1.2]; return g; }
/** Prédio genérico de fundo com janelas (sem marca). */
export function predioFundo(w, h, d, cor, seed = 0) { const g = new THREE.Group(); const R = rng(seed + 1);
  const tex = toonTex(ctex(256, Math.round(256 * h / w), (x, W, H) => { x.fillStyle = cor; x.fillRect(0, 0, W, H); const nx = Math.max(2, Math.round(w / 2.2)), ny = Math.max(2, Math.round(h / 3));
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { x.fillStyle = R() > .25 ? '#3A5A7A' : '#F4E2A8'; x.fillRect(i * W / nx + W / nx * .2, j * H / ny + H / ny * .22, W / nx * .6, H / ny * .5); } }));
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [toon(cor), toon(cor), toon(cor), toon(cor), tex, tex]); m.position.y = h / 2; g.add(m); return g; }
/** Catedral genérica (neogótica, duas torres de agulha verde). Frente para +z. */
export function catedral() { const g = new THREE.Group(); const pedra = '#B8B0A2', escura = '#9A9284', cobre = '#4E9A86';
  g.add(rb(16, 13, 22, pedra, 0, 6.5 + 1.2, -6, { out: .02, r: .1 })); for (let i = 0; i < 4; i++) g.add(rb(20 - i * .6, .3, 1.4, '#C8C2B4', 0, .15 + i * .3, 6.2 - i * .7 + 2.8, { out: .006 }));
  g.add(rb(20, 1.2, 24, escura, 0, .6, -6, { out: .02 }));
  for (const s of [-1, 1]) { g.add(rb(4.6, 30, 4.6, pedra, s * 7.6, 15 + 1.2, 4.2, { out: .02, r: .06 })); const ag = tm(new THREE.ConeGeometry(2.6, 14, 8), toon(cobre), { pos: [s * 7.6, 31.2 + 7, 4.2], out: .02 }); g.add(ag); g.add(cyl(.08, .08, 2, '#D8C890', s * 7.6, 46, 4.2, { seg: 6 }));
    for (let j = 0; j < 4; j++) g.add(rb(.9, 3.2, .1, '#3A4A62', s * 7.6, 8 + j * 5.5, 6.55, { r: .4 })); }
  const dom = sph(5.2, cobre, 0, 15.5, -10, { seg: 20, out: .02 }); dom.scale.y = .9; g.add(dom); g.add(cyl(.12, .12, 4, '#D8C890', 0, 22.5, -10, { seg: 6 }));
  const ro = cyl(2.2, 2.2, .2, '#3A4A62', 0, 10.5, 5.02, { rot: [PI / 2, 0, 0], seg: 28 }); g.add(ro); g.add(cyl(1.4, 1.4, .22, '#C84A4A', 0, 10.5, 5.04, { rot: [PI / 2, 0, 0], seg: 20 }));
  const pt = rb(3.2, 5.4, .3, '#5A3A24', 0, 4.2, 5.05, { r: 1.3 }); g.add(pt); for (const s of [-1, 1]) g.add(rb(1.8, 4, .2, '#5A3A24', s * 4, 3.6, 5.05, { r: .8 }));
  return g; }
/** Câmera fotográfica de turista (pra pôr na mão). */
export function camerafoto() { const g = new THREE.Group(); g.add(rb(.16, .1, .07, '#1A1A1E', 0, 0, 0, { r: .015, out: .004 })); g.add(cyl(.035, .035, .06, '#2A2A30', 0, 0, .05, { rot: [PI / 2, 0, 0], seg: 12 })); return g; }
/** Bíblia aberta (pastor). */
export function biblia() { const g = new THREE.Group(); for (const s of [-1, 1]) { const p = rb(.13, .02, .18, '#1A1A20', s * .065, 0, 0, { out: .004 }); p.rotation.z = -s * .2; g.add(p); const f = bx(.11, .005, .16, '#F4F1EA', s * .06, .012, 0); f.rotation.z = -s * .2; g.add(f); } return g; }
/** Saquinho de papel da entrega (alça em cima). */
export function saquinho() { const g = new THREE.Group(); g.add(rb(.2, .26, .13, '#C89A5A', 0, .13, 0, { r: .01, out: .004 })); g.add(bx(.2, .03, .135, '#A87A3E', 0, .245, 0)); return g; }
/** Capacete (cor) — pra mão / braço / banco. */
export function capacete(cor = '#1A1A1E') { const g = new THREE.Group(); const c = sph(.16, cor, 0, 0, 0, { seg: 16, out: .006 }); c.scale.set(1, .95, 1.1); g.add(c); const v = sph(.13, '#3A4A5A', 0, -.01, .06, { seg: 12 }); v.scale.set(1, .55, .8); g.add(v); return g; }

// ================================================================= PRAÇA DA SÉ
/** Praça larga de pedra portuguesa, catedral ao fundo (−z), palmeiras, barracas, bancos, prédios em volta, prédio da cliente com porta de vidro (+x).
 *  Devolve { g, porta: {g, abre(u), esp}, pombos: {upd(t, tVoo)}, barracas: [[x,z]], PORTA: [x,z] } */
export function pracaSe(c, o = {}) {
  ceu(c, CEU_DIA, 320); luzToon(c, { r: 40, pos: [18, 30, 16], ki: 2.3, hemi: 1.35, target: [0, 0, 0], key: '#FFF2D8' }); c.fog = new THREE.Fog('#D8E8F2', 60, 220);
  const g = new THREE.Group(); c.add(g);
  g.add(plano(160, 160, toonTex(rep(calcada('#E2DACC', '#CFC4B2'), 70, 70)), 0, 0, 0, -PI / 2));
  // faixas de pedra portuguesa escura (ondas) em diagonal
  const faixa = toonTex(rep(ctex(512, 64, (x, W, H) => { x.fillStyle = '#E2DACC'; x.fillRect(0, 0, W, H); x.strokeStyle = '#5A5A62'; x.lineWidth = 9; x.beginPath(); for (let i = 0; i <= W; i += 8) { const y = H / 2 + Math.sin(i / W * PI * 4) * H * .3; i ? x.lineTo(i, y) : x.moveTo(i, y); } x.stroke(); }), 18, 1));
  for (const z of [-6, 8, 22]) { const f = plano(80, 2.2, faixa, 0, .006, z, -PI / 2); g.add(f); }
  const cat = catedral(); cat.position.set(0, 0, -48); g.add(cat);
  // prédios em volta (sem marcas)
  const cores = ['#D8C8A8', '#C8B89A', '#E4D8C2', '#B8A890', '#D2C2A6', '#C2B49E'];
  for (let i = 0; i < 7; i++) { const p = predioFundo(9, 14 + (i * 7) % 12, 10, cores[i % 6], i); p.position.set(-34, 0, -40 + i * 11); p.rotation.y = PI / 2; g.add(p); }
  for (let i = 0; i < 7; i++) { if (i === 3) continue; const p = predioFundo(9, 16 + (i * 5) % 14, 10, cores[(i + 2) % 6], i + 20); p.position.set(34, 0, -40 + i * 11); p.rotation.y = -PI / 2; g.add(p); }
  // prédio da cliente (+x): bloco de verdade (fachada em x = PX, fundo pra +x), porta de vidro de abrir na fachada
  const PX = 14, PZ = 6; const bloco = predioFundo(12, 18, 10, '#C8BEAE', 77); bloco.position.set(PX + 5, 0, PZ); bloco.rotation.y = -PI / 2; g.add(bloco);
  const pr = new THREE.Group(); pr.position.set(PX - .01, 0, PZ); pr.rotation.y = -PI / 2; g.add(pr);
  pr.add(rb(12.2, 3.4, .12, '#B8AE9C', 0, 1.7, -.04, { out: .01 })); pr.add(rb(12.4, .4, .8, '#A89C88', 0, 3.5, .3, { out: .01 }));
  { const pl = placaC(2.4, .5, (x, w, h) => { x.fillStyle = '#2A2E38'; x.fillRect(0, 0, w, h); letra(x, 'EDIFÍCIO CENTRAL', w / 2, h / 2 + 3, h * .46, '#E8E2D2'); }); pl.position.set(0, 2.95, .03); pr.add(pl); }
  for (const s of [-1, 1]) { const vt = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), new THREE.MeshToonMaterial({ color: '#5A7090' })); vt.position.set(s * 1.9, 1.3, .03); pr.add(vt); }
  pr.add(bx(1.24, 2.5, .04, '#2A2E36', 0, 1.25, .025)); // vão escuro atrás da porta
  const dob = new THREE.Group(); dob.position.set(-.58, 0, .06); pr.add(dob); const fol = new THREE.Group(); fol.position.x = .58; dob.add(fol);
  for (const [x, y, w, h] of [[0, 2.36, 1.16, .08], [0, .06, 1.16, .12], [-.56, 1.2, .06, 2.4], [.56, 1.2, .06, 2.4]]) fol.add(bx(w, h, .05, '#B8BEC8', x, y, 0));
  fol.add(bx(.04, .5, .04, '#D8DCE2', .42, 1.1, .05));
  const esp = vidro(1.06, 2.2, { cor: '#B8C8DC', res: 1024 }); esp.position.set(0, 1.21, .03); fol.add(esp);
  const porta = { g: fol, esp, abre: (u) => { dob.rotation.y = -u * 1.45; } };
  // palmeiras, bancos, postes, barracas
  for (const [x, z] of [[-10, -14], [10, -14], [-14, 0], [11.5, -6], [-10, 14], [9, 16], [-20, -26], [20, -26], [-22, 10], [22, 20]]) { const p = palmeira(7 + (Math.abs(x * z) % 3), x + z); p.position.set(x, 0, z); g.add(p); }
  for (const [x, z, ry] of [[-6, -10, 0], [12, -9, 0], [-12, 6, PI / 2], [-6, 18, PI], [5, 19, PI]]) { const b = bancoPraca('#2E7A5A'); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); }
  for (const [x, z] of [[-8, -4], [12, -1], [-8, 10], [6, 13], [0, -20]]) { const p = poste(); p.position.set(x, 0, z); g.add(p); }
  const BAR = [[1.5, -3.5, 0, '#E2443A'], [4.8, -3.5, 0, '#2E6FB8'], [8.1, -3.5, 0, '#F2C230'], [-1.8, -3.5, 0, '#3AB84A'], [-5.1, -3.5, 0, '#F07A1A'], [-8.4, -3.5, 0, '#9A4AC8']];
  for (const [x, z, ry, cor] of BAR) { const b = barraca(cor, x * 3 + z); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); }
  // pombos no chão (sem número!) — ciscam e, em tVoo, levantam voo
  const P = []; const R = rng(17); for (let i = 0; i < 16; i++) { const p = pombo(['#8D94A8', '#7A8094', '#A0A6B8', '#6A6E7E'][i % 4]); const x0 = 3 + R() * 5, z0 = 1 + R() * 3; p.position.set(x0, .1, z0); p.rotation.y = R() * PI * 2; p.scale.setScalar(.85); g.add(p); P.push({ p, x0, z0, ph: R() * 6, dx: (R() - .5) * 2, dz: -.4 - R() * .8 }); }
  const pombos = { upd(t, tVoo) { P.forEach((b, i) => { const a = t - tVoo - i * .04; if (a < 0) { b.p.position.set(b.x0 + Math.sin(t * .4 + b.ph) * .15, .1, b.z0); b.p.rotation.z = Math.max(0, Math.sin(t * 3 + b.ph)) * .5; b.p.asa(1.35); }
    else { const u = a; b.p.rotation.z = -.25; b.p.position.set(b.x0 + b.dx * u * 3, .1 + u * u * 1.8 + u * 2.2, b.z0 + b.dz * u * 6); b.p.rotation.y = Math.atan2(b.dx, b.dz) - PI / 2; b.p.asa(Math.sin(t * 28 + b.ph) * 1.1); } }); } };
  return { g, porta, pombos, PORTA: [PX - .9, PZ], BAR };
}

// ================================================================= RODOVIA
/** Rodovia de 3 faixas por sentido ao longo de z (o sentido de ida vai para −z, faixas em x = 2, 5.5, 9 à direita... usamos x > 0).
 *  O grupo mov anda (desloca em z) pra dar a velocidade; placas verdes de KM em kmZ. Devolve { g, mov, placa(i, txt), carros[], PLACAS } */
export function rodovia(c, o = {}) {
  ceu(c, o.ceu || CEU_DIA, 400); luzToon(c, { r: 60, pos: o.sol || [30, 40, 20], ki: o.ki || 2.3, hemi: 1.35, target: [0, 0, 0], key: o.key || '#FFF4E0' }); c.fog = new THREE.Fog(o.neb || '#D6E8F4', 80, 320);
  const g = new THREE.Group(); c.add(g); const mov = new THREE.Group(); g.add(mov); const L = 900;
  if (o.rio) { const rio = new THREE.Mesh(new THREE.PlaneGeometry(40, L), new THREE.MeshToonMaterial({ color: '#3A6A9A', emissive: '#FF9A5A', emissiveIntensity: .18 })); rio.rotation.x = -PI / 2; rio.position.set(o.rioX ?? -38, .03, -L / 2 + 100); mov.add(rio); for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.5 + (i % 4), .12), basic('#FFC88A', .7, true)); b.rotation.x = -PI / 2; b.position.set((o.rioX ?? -38) + 8 - (i * 7.3) % 22, .05, 100 - i * 21); mov.add(b); } }
  mov.add(plano(14, L, toonTex(rep(asfalto(), 3, 200)), 6, .02, -L / 2 + 100, -PI / 2)); mov.add(plano(14, L, toonTex(rep(asfalto(), 3, 200)), -9, .02, -L / 2 + 100, -PI / 2));
  // faixas: bordas brancas contínuas + tracejado entre faixas
  for (const x of [-.7, 12.7]) mov.add(plano(.18, L, basic('#F4F4F0'), x, .03, -L / 2 + 100, -PI / 2));
  const tr = toonTex(rep(ctex(16, 128, (x, W, H) => { x.fillStyle = '#F4F4F0'; x.fillRect(0, 0, W, H * .4); }), 1, L / 12)); tr.transparent = true;
  const trm = new THREE.MeshBasicMaterial({ map: tr.map || tr, transparent: true, toneMapped: false }); for (const x of [3.7, 8.2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.16, L), trm); m.rotation.x = -PI / 2; m.position.set(x, .03, -L / 2 + 100); mov.add(m); }
  // canteiro central com mureta e guard-rail na direita
  mov.add(plano(4, L, toonTex(rep(grama(), 2, 200)), -2.2, .015, -L / 2 + 100, -PI / 2)); mov.add(rb(.35, .8, L, '#C8C4BC', -2.2, .4, -L / 2 + 100, { out: .006 }));
  mov.add(bx(.06, .3, L, '#B8BEC8', 13.4, .7, -L / 2 + 100)); for (let z = 100; z > -L + 100; z -= 4) mov.add(cyl(.05, .05, .7, '#8A9098', 13.45, .35, z, { seg: 6 }));
  // grama dos lados + morros + árvores
  mov.add(plano(200, L, toonTex(rep(grama('#7AB85A', '#6AA84A'), 60, 200)), 113.5, .01, -L / 2 + 100, -PI / 2)); mov.add(plano(200, L, toonTex(rep(grama('#7AB85A', '#6AA84A'), 60, 200)), -111, .01, -L / 2 + 100, -PI / 2));
  const R = rng(5); for (let i = 0; i < 40; i++) { const s = R() > .5 ? 1 : -1; const m = sph(18 + R() * 20, ['#6AA84A', '#5A9840', '#7AB85A'][i % 3], s * (70 + R() * 80), -6, 100 - i * 22, { seg: 14 }); m.scale.y = .35 + R() * .25; mov.add(m); }
  for (let i = 0; i < 90; i++) { const s = R() > .5 ? 1 : -1; const x = s > 0 ? 17 + R() * 30 : -16 - R() * 30; const z = 100 - R() * (L - 50); const a = new THREE.Group(); a.add(cyl(.12, .18, 2.2, '#6A4A30', 0, 1.1, 0, { seg: 6 })); a.add(sph(1.2 + R() * .8, ['#3E7A34', '#4C8A3E', '#5DA04A'][i % 3], 0, 3, 0, { seg: 8, out: .01 })); a.position.set(x, 0, z); mov.add(a); }
  // pórticos/placas verdes de KM (à direita)
  const PLACAS = []; for (let i = 0; i < 3; i++) { const p = new THREE.Group(); p.position.set(14.6, 0, -60 - i * 90); mov.add(p); p.add(cyl(.08, .08, 3.2, '#9AA0A8', 0, 1.6, 0, { seg: 8 }));
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshToonMaterial({ color: '#FFFFFF' })); pl.position.set(0, 3.5, .03); pl.rotation.y = 0; p.add(pl); p.add(bx(1.68, 1.08, .05, '#E8E8E8', 0, 3.5, 0)); PLACAS.push({ p, pl }); }
  const placa = (i, s) => { const t = ctex(320, 200, (x, W, H) => { x.fillStyle = '#16804A'; x.fillRect(0, 0, W, H); x.strokeStyle = '#F4F4F0'; x.lineWidth = 8; x.strokeRect(8, 8, W - 16, H - 16); letra(x, s, W / 2, H / 2 + 6, H * .42, '#F4F4F0'); }); PLACAS[i].pl.material = new THREE.MeshToonMaterial({ map: t }); PLACAS[i].pl.material.map.colorSpace = THREE.SRGBColorSpace; };
  // carros (com motorista visível pelo vidro)
  const carros = (o.carros || [[5.5, -18, '#C8302A'], [9, -40, '#F4F1EA'], [2, -70, '#2E6FB8'], [5.5, -110, '#3A3A40']]).map(([x, z, cor]) => { const s = sedan({ cor, interior: true }); s.g.rotation.y = PI; s.g.position.set(x, 0, z); g.add(s.g); return { s, x, z0: z }; });
  return { g, mov, placa, carros, PLACAS };
}

// ================================================================= POSTO (Jundiaí)
/** Posto: cobertura com bombas, loja de conveniência com porta/vitrine de vidro (caixa lá dentro), caminhão estacionado. Frente da loja para +z.
 *  Devolve { g, BOMBA: [x,z], CAIXA: [x,z], PORTA: [x,z], cam: caminhão } */
export function postoJundiai(c, o = {}) {
  ceu(c, CEU_DIA, 300); luzToon(c, { r: 30, pos: [12, 24, 14], ki: 2.2, hemi: 1.35, target: [0, 0, 0], key: '#FFF4E0' }); c.fog = new THREE.Fog('#D6E8F4', 60, 220);
  const g = new THREE.Group(); c.add(g);
  g.add(plano(120, 120, toonTex(rep(calcada('#C9C4BA', '#BDB7AC'), 50, 50)), 0, 0, 0, -PI / 2)); g.add(plano(16, 120, toonTex(rep(asfalto(), 4, 30)), -20, .01, 0, -PI / 2));
  // cobertura
  g.add(rb(16, .9, 10, '#F4F1EA', 0, 5.6, 0, { out: .016 })); g.add(bx(16.2, .45, 10.2, '#2E7AC8', 0, 5.25, 0));
  { const _p = placaC(4.6, .6, (x, w, h) => { x.fillStyle = '#2E7AC8'; x.fillRect(0, 0, w, h); letra(x, 'AUTO POSTO SERRA', w / 2, h / 2 + 3, h * .5, '#F4F4F0'); }); _p.position.set(0, 5.6, 5.02); g.add(_p); }
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) g.add(tm(new THREE.BoxGeometry(1.6, .04, .4), new THREE.MeshToonMaterial({ color: '#FFFFFF', emissive: '#F4F8FF', emissiveIntensity: .6 }), { pos: [-5 + i * 5, 5.13, -2.5 + k * 5], shadow: false }));
  for (const x of [-4, 4]) { g.add(cyl(.3, .3, 5.2, '#F4F1EA', x, 2.6, 0, { seg: 12, out: .012 })); g.add(bx(1.2, .22, 5, '#E8E4DC', x, .11, 0));
    for (const s of [-1, 1]) { const b = new THREE.Group(); b.position.set(x, .22, s * 1.5); g.add(b); b.add(rb(.8, 1.7, .5, '#F4F1EA', 0, .85, 0, { out: .012 })); b.add(bx(.82, .45, .52, '#2E7AC8', 0, 1.45, 0)); b.add(bx(.4, .22, .02, '#1A2A3A', 0, 1.05, .26)); b.add(cyl(.03, .03, .5, '#1A1A1E', .3, .9, .3, { seg: 6 })); } }
  // loja de conveniência (fundo, −z) com vitrine e porta de vidro
  const lj = new THREE.Group(); lj.position.set(6, 0, -12); g.add(lj);
  lj.add(rb(10, 3.6, .3, '#F4F1EA', 0, 1.8, -3, { out: .012 })); lj.add(rb(10, .3, 6, '#E8E4DC', 0, 3.75, 0, { out: .012 })); lj.add(bx(.3, 3.6, 6, '#F4F1EA', -5, 1.8, 0)); lj.add(bx(.3, 3.6, 6, '#F4F1EA', 5, 1.8, 0)); lj.add(plano(10, 6, toonTex(rep(pisoTex('ceramica', '#F2EEE6', '#E2DCD0'), 6, 4)), 0, .02, 0, -PI / 2));
  lj.add(bx(10, .5, .3, '#E8E4DC', 0, 3.4, 3)); lj.add(bx(10, .4, .3, '#2E7AC8', 0, 3.1, 3.02));
  const vm = new THREE.MeshToonMaterial({ color: '#9ABCD8', transparent: true, opacity: .32 }); for (const [x, w] of [[-3.1, 3.6], [3.1, 3.6]]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.8), vm); v.position.set(x, 1.4, 3); lj.add(v); lj.add(bx(w, .08, .1, '#8A9098', x, 2.82, 3)); lj.add(bx(w, .08, .1, '#8A9098', x, .04, 3)); }
  for (const x of [-1.3, 1.3, -4.9, 4.9]) lj.add(bx(.08, 2.9, .1, '#8A9098', x, 1.45, 3));
  { // loja viva: faixa colorida nas paredes, geladeiras acesas, gôndolas cheias, luzes no teto e cartazes
    lj.add(bx(9.9, .35, .02, '#E2443A', 0, 2.6, -2.84)); lj.add(bx(9.9, .12, .02, '#F2C230', 0, 2.38, -2.84));
    for (const sx of [-1, 1]) lj.add(bx(.02, .35, 5.8, '#E2443A', sx * 4.84, 2.6, 0));
    const luz = new THREE.MeshBasicMaterial({ color: '#FFFFFF' }); for (const x of [-3, 0, 3]) for (const z of [-1.5, 1.2]) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.4, .04, .3), luz); l.position.set(x, 3.58, z); lj.add(l); }
    const vidG = new THREE.MeshBasicMaterial({ color: '#BFE6FF', transparent: true, opacity: .55 });
    for (let i = 0; i < 3; i++) { const z = -1.9 + i * 1.25; lj.add(rb(.7, 2.2, 1.15, '#D8DCE2', -4.45, 1.1, z, { out: .01 })); const vd = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.9), vidG); vd.rotation.y = PI / 2; vd.position.set(-4.09, 1.15, z); lj.add(vd);
      for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) { const gar = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .26, 8), new THREE.MeshToonMaterial({ color: ['#E2443A', '#3AB84A', '#F28C28', '#2E6FB8'][(i + j + k) % 4] })); gar.position.set(-4.3, .4 + j * .45, z - .38 + k * .25); lj.add(gar); } }
    for (const gx of [1.2, 3.4]) { lj.add(rb(.6, 1.3, 2.4, '#E8E4DC', gx, .65, .6, { out: .01 }));
      for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) for (let k = 0; k < 7; k++) lj.add(bx(.14, .2, .24, ['#F2C230', '#E2443A', '#2E6FB8', '#3AB84A', '#E57AA0'][(j * 3 + k + (gx > 2 ? 2 : 0)) % 5], gx + sx * .34, .36 + j * .4, -.3 + k * .3)); }
    lj.add(rb(.45, .6, .4, '#2A2A30', -3.1, 1.06, -.1, { r: .03 })); lj.add(bx(.3, .12, .02, '#E2443A', -3.1, 1.15, .11));
  }
  const balc = rb(2.4, .7, .7, '#B87A4A', -2.2, .35, 0, { out: .01 }); lj.add(balc); lj.add(rb(2.5, .06, .8, '#F4F1EA', -2.2, .73, 0)); lj.add(rb(.4, .26, .36, '#2A2A30', -2.6, .89, 0, { r: .02 }));
  for (let i = 0; i < 3; i++) { const pr = rb(1.6, 2, .45, '#E8E4DC', 1.5 + i * 0, 1, -2.2, { out: .008 }); if (i) continue; lj.add(pr); for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) lj.add(rb(.18, .22, .2, ['#E2443A', '#F2C230', '#2E6FB8', '#3AB84A'][(j + k) % 4], .8 + k * .26, .4 + j * .45, -2.05, { r: .01 })); }
  const cam = caminhao('#C8302A'); cam.position.set(-18, 0, -6); g.add(cam);
  return { g, BOMBA: [4, 2.6], CAIXA: [6 - 2.2, -12 - .7], PORTA: [6, -12 + 3], cam, LOJA: [6, -12] };
}

// ================================================================= DELEGACIA
/** Sala do delegado (5 x 4.6, luz fluorescente esverdeada) com parede de vidro e porta aberta pro corredor (corredor ao longo de x, em z = +3.4).
 *  Mesa em (0, 0, -1), cadeira do delegado atrás (lado −z), cadeira do Guilherme na frente (z = .2). Porta no vão x ∈ [1.2, 2.1].
 *  Devolve { g, mesa, cadDel (gira/ressoa), cadGu, ventilador, caneta, luzPisca(t), CORR_Z } */
export function delegaciaSala(c, o = {}) {
  c.background = new THREE.Color('#2A3A2E'); luzToon(c, { r: 9, pos: [1, 6, 2], ki: .9, hemi: 1.0, sky: '#D8F4D8', ground: '#3A4A3A', key: '#E8FFE0' }); c.add(new THREE.AmbientLight('#C8F0C8', .35));
  const g = new THREE.Group(); c.add(g); const W = 5, D = 4.6, H = 2.8, CZ = 3.4;
  const pare = toonTex(rep(reboco('#C8D4C0'), 3, 2)); const pisoM = toonTex(rep(pisoTex('granilite', '#A8AC9E', '#989C8E'), 6, 8));
  g.add(plano(W + 8, D + 4.4, pisoM, 0, 0, .9, -PI / 2));
  g.add(plano(W, H, pare, 0, H / 2, -D / 2)); g.add(plano(D, H, pare, -W / 2, H / 2, 0, 0, PI / 2)); g.add(plano(D, H, pare, W / 2, H / 2, 0, 0, -PI / 2)); for (const sx of [-1, 1]) g.add(plano(CZ + 1.2 - D / 2, H, pare, sx * (W / 2 + 4), H / 2, (D / 2 + CZ + 1.2) / 2, 0, -sx * PI / 2));
  const teto = new THREE.Mesh(new THREE.PlaneGeometry(W + 8, D + 4.4), new THREE.MeshToonMaterial({ color: '#D8DED2' })); teto.rotation.x = PI / 2; teto.position.set(0, H, .9); g.add(teto);
  // parede de vidro (z = D/2) com caixilhos; vão da porta em x 1.2..2.1 (porta aberta pra dentro, encostada na parede da direita)
  const vm = new THREE.MeshToonMaterial({ color: '#B8D8C8', transparent: true, opacity: .22 });
  for (const [x0, x1] of [[-W / 2, 1.2], [2.1, W / 2]]) { const w = x1 - x0; const v = new THREE.Mesh(new THREE.PlaneGeometry(w, H - .9), vm); v.position.set((x0 + x1) / 2, .9 + (H - .9) / 2, D / 2); g.add(v); g.add(rb(w, .9, .08, '#8A9488', (x0 + x1) / 2, .45, D / 2, { out: .006 })); }
  for (const x of [-W / 2, -1.2, 0, 1.2, 2.1, W / 2]) g.add(bx(.06, H, .1, '#5A6058', x, H / 2, D / 2)); g.add(bx(W, .1, .12, '#5A6058', 0, H - .05, D / 2)); g.add(bx(W, .06, .1, '#5A6058', 0, .9, D / 2));
  const porta = new THREE.Group(); porta.position.set(2.1, 0, D / 2); g.add(porta); const fol = new THREE.Group(); porta.add(fol); fol.rotation.y = -1.45; fol.add(bx(.9, 2.2, .04, '#5A6058', -.45, 1.1, 0)); const pv = new THREE.Mesh(new THREE.PlaneGeometry(.76, 1.9), vm); pv.position.set(-.45, 1.15, .025); fol.add(pv);
  // corredor (atrás do vidro): parede do fundo com quadro de avisos, tubos fluorescentes (um pisca)
  g.add(plano(W + 8, H, toonTex(rep(reboco('#B8C4B0'), 6, 2)), 0, H / 2, CZ + 1.2, 0, PI)); g.add(bx(W + 8, .12, .04, '#5A6A5A', 0, 1.0, CZ + 1.17));
  { const _p = placaC(1.4, .9, (x, w, h) => { x.fillStyle = '#A87A4A'; x.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 7; i++) { x.fillStyle = ['#F4F1EA', '#F2E8A0', '#C8E0F4'][i % 3]; x.fillRect(20 + R() * (w - 120), 20 + R() * (h - 100), 80, 70); } }); _p.position.set(-1.5, 1.6, CZ + 1.16); g.add(_p); }
  g.children[g.children.length - 1].rotation.y = PI;
  const tubos = []; for (const x of [-4, -1.2, 1.6, 4.4]) { const m = new THREE.MeshToonMaterial({ color: '#F4FFF0', emissive: '#E8FFE0', emissiveIntensity: .9 }); g.add(tm(new THREE.BoxGeometry(1.2, .05, .16), m, { pos: [x, H - .04, CZ], shadow: false })); tubos.push(m); }
  for (const x of [-1, 1]) { const m = new THREE.MeshToonMaterial({ color: '#F4FFF0', emissive: '#E8FFE0', emissiveIntensity: .9 }); g.add(tm(new THREE.BoxGeometry(1.2, .05, .16), m, { pos: [x, H - .04, -.6], shadow: false })); }
  const luzF = new THREE.PointLight('#E8FFE0', 3, 6, 1.6); luzF.position.set(1.6, H - .3, CZ); g.add(luzF);
  // mobília: mesa, cadeira do delegado (giratória), cadeira do Guilherme, arquivo, ventilador, persiana
  const mesa = new THREE.Group(); mesa.position.set(0, 0, -1); g.add(mesa); mesa.add(rb(1.8, .06, .9, '#7A5A3A', 0, .76, 0, { out: .01 })); mesa.add(rb(1.7, .7, .06, '#6A4A2E', 0, .38, -.4)); for (const s of [-1, 1]) mesa.add(rb(.06, .73, .85, '#6A4A2E', s * .86, .37, 0));
  mesa.add(rb(.5, .34, .05, '#1A1A20', -.5, 1.0, -.25, { r: .01 })); mesa.add(rb(.45, .02, .16, '#2A2A30', -.5, .8, .05)); for (let i = 0; i < 4; i++) mesa.add(rb(.3, .02 + i * .005, .22, ['#F4F1EA', '#E8E0C8', '#F4F1EA', '#D8E8F4'][i], .45, .8 + i * .02, .05, {})); mesa.add(cyl(.05, .05, .1, '#E8E4DC', .75, .84, -.2, { seg: 10 }));
  const cadDel = new THREE.Group(); cadDel.position.set(0, 0, -1.85); g.add(cadDel); const assento = new THREE.Group(); cadDel.add(assento); cadDel.add(cyl(.04, .04, .4, '#2A2A30', 0, .22, 0, { seg: 8 })); for (let i = 0; i < 5; i++) { const p = bx(.3, .03, .04, '#2A2A30', .15, .04, 0); const r = new THREE.Group(); r.rotation.y = i / 5 * PI * 2; r.add(p); cadDel.add(r); }
  assento.add(rb(.55, .1, .52, '#1E2A22', 0, .47, 0, { r: .04, out: .006 })); const enc = new THREE.Group(); enc.position.set(0, .5, -.24); assento.add(enc); enc.add(rb(.52, .7, .08, '#1E2A22', 0, .36, 0, { r: .05, out: .006 }));
  const cadGu = cadeira('#5A4030'); cadGu.position.set(.2, 0, .35); cadGu.rotation.y = PI; g.add(cadGu);
  const arq = rb(.5, 1.3, .6, '#7A8478', -2.1, .65, -1.9, { out: .008 }); g.add(arq); for (let i = 0; i < 3; i++) g.add(bx(.2, .03, .02, '#C8CCC4', -2.1, .3 + i * .4, -1.59));
  const vent = ventiladorTeto(H); vent.position.set(0, 0, -.7); g.add(vent);
  const pers = toonTex(ctex(128, 128, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#D8DCC8' : '#B8BCA8'; x.fillRect(0, i * 8, w, 8); } })); g.add(plano(1.6, 1.2, pers, -1.0, 1.7, -D / 2 + .02));
  const caneta = new THREE.Group(); caneta.add(cyl(.007, .007, .14, '#1E4AB8', 0, 0, 0, { seg: 6 })); caneta.add(cyl(.008, .008, .02, '#F4F4F4', 0, .07, 0, { seg: 6 }));
  const luzPisca = (t) => { const f = (Math.sin(t * 37) > .55 || Math.sin(t * 5.3) > .92) ? .15 : .95; tubos[2].emissiveIntensity = f; luzF.intensity = 3 * f; vent.userData.pas.rotation.y = t * 2.2; };
  return { g, mesa, cadDel, assento, cadGu, vent, caneta, luzPisca, CZ, porta };
}
