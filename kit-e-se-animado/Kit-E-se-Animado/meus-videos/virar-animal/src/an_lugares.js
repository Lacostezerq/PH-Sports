// Cenários de "E se você pudesse virar qualquer animal?". Cada função monta o lugar dentro da cena c (com luz) e devolve os pontos úteis.
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex, luzToon } from './motor/toon.js';
import * as M from '../../../mundo/cidade/moveis.js';
import { asfalto, calcada, telha, reboco, terra, grama, ondas } from '../../../mundo/cidade/texturas.js';
import { caixaSala, plano, txt, emis } from './bil_lugares.js';
import { ceu } from './lugares2.js';
import { sprite } from './efeitos.js';
import { sedan, suv, viatura, bimotor, drone } from './an_veiculos.js';
import { mala, maco, roupaChao } from './an_fx.js';
export { sedan, suv, viatura, bimotor, drone, mala, maco };

const rep = (t, a, b) => { const n = t.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(a, b); n.needsUpdate = true; return n; };
const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
export const placa = (w, h, draw, basicMat = false, res = 512) => { const t = ctex(res, Math.max(8, Math.round(res * h / w)), draw); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), basicMat ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true }) : toonTex(t, { transparent: true })); };
const T = (x, s, cx, cy, sz, cor = '#1E1E24', p = 900, al = 'center') => txt(x, s, cx, cy, sz, cor, p, al, 'Inter');
const NOITE = [[0, '#05070F'], [.4, '#0C1430'], [.5, '#1C2850'], [.53, '#2A3050'], [1, '#05070A']];
const MADRUGA = [[0, '#060812'], [.45, '#141C3A'], [.52, '#3A3A5A'], [1, '#0A0A10']];
const MANHA = [[0, '#4E9CE6'], [.45, '#A6D4F4'], [.55, '#EAF2F6'], [1, '#C8D8E0']];
const AURORA = [[0, '#2A3A6A'], [.38, '#C87A6A'], [.5, '#FFB070'], [.56, '#FFD8A0'], [1, '#6A5A5A']];

/** Textura de fachada de prédio à noite (janelas acesas aleatórias). */
export function fachadaNoite(seed = 1, cols = 8, rows = 20, o = {}) { const R = rnd(seed * 97 + 11); return ctex(256, 512, (x, w, h) => { x.fillStyle = o.cor || '#1A1E28'; x.fillRect(0, 0, w, h);
  const cw = w / cols, rh = h / rows; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const on = R() < (o.aceso ?? .28); x.fillStyle = on ? ['#FFD890', '#FFE8B8', '#CFE4FF', '#FFC878'][Math.floor(R() * 4)] : '#0C1018'; x.fillRect(c * cw + cw * .15, r * rh + rh * .2, cw * .7, rh * .6); } }); }

// ============================================================= BRASÍLIA À NOITE + TORRE COMERCIAL
/** Cidade noturna vista do alto: quarteirões de prédios com janelas acesas, avenidas com luz de poste, céu com lua.
 *  A TORRE (14 andares, 3 m cada) fica em (0, 0, 0), fachada para +z; a janela aberta do 14º andar está em torre.jan (mundo). */
export function cidadeNoite(c, o = {}) {
  ceu(c, NOITE, 400); c.fog = new THREE.Fog('#0C1430', 60, 380);
  c.add(new THREE.HemisphereLight('#5A6AA8', '#2A2018', .55)); c.add(new THREE.AmbientLight('#6070B0', .25));
  const lua = new THREE.DirectionalLight('#B8C8FF', .9); lua.position.set(-60, 120, 80); lua.castShadow = true; lua.shadow.mapSize.set(2048, 2048); Object.assign(lua.shadow.camera, { left: -40, right: 40, top: 60, bottom: -10, far: 300 }); c.add(lua);
  const luaM = new THREE.Mesh(new THREE.SphereGeometry(6, 20, 14), basic('#F4F0E0', { fog: false })); luaM.position.set(-120, 150, -260); c.add(luaM); const halo = sprite('#C8D4FF', 60, .35); halo.position.copy(luaM.position); c.add(halo);
  const g = new THREE.Group(); c.add(g);
  g.add(plano(800, 800, toon('#14161C'), 0, -.02, 0, -Math.PI / 2));
  // avenidas em grade, com postes laranja (sprites)
  const R = rnd(o.seed || 3);
  for (let i = -6; i <= 6; i++) { g.add(plano(10, 800, toon('#1E2028'), i * 60 + 30, 0, 0, -Math.PI / 2)); g.add(plano(800, 10, toon('#1E2028'), 0, .001, i * 60 + 30, -Math.PI / 2));
    for (let j = -12; j <= 12; j++) { const s = sprite('#FFB860', 5, .55); s.position.set(i * 60 + 25, 7, j * 30); g.add(s); const s2 = sprite('#FFB860', 5, .55); s2.position.set(j * 30, 7, i * 60 + 25); g.add(s2); } }
  // carros (faixas de luz) andando nas avenidas
  const carros = []; for (let i = 0; i < 40; i++) { const s = sprite(i % 2 ? '#FFF0D0' : '#FF4A3A', 2.2, .8); s.userData = { ax: R() > .5, lane: (Math.floor(R() * 13) - 6) * 60 + 30 + (R() > .5 ? 2 : -2), v: (R() > .5 ? 1 : -1) * (8 + R() * 10), p0: R() * 800 - 400 }; g.add(s); carros.push(s); }
  // prédios dos quarteirões (blocos com textura de janelas)
  for (let bxI = -6; bxI < 6; bxI++) for (let bz = -6; bz < 6; bz++) { const cx = bxI * 60, cz = bz * 60; if (Math.abs(cx) < 30 && Math.abs(cz) < 30) continue; const n = 2 + Math.floor(R() * 3);
    for (let k = 0; k < n; k++) { const w = 12 + R() * 14, d = 10 + R() * 10, h = 12 + R() * (Math.hypot(cx, cz) < 200 ? 50 : 22); const tex = fachadaNoite(bxI * 31 + bz * 7 + k, 6, Math.max(4, Math.round(h / 3)));
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [toonTex(tex), toonTex(tex), toon('#14161E'), toon('#14161E'), toonTex(tex), toonTex(tex)]); m.material.forEach((mm) => { if (mm.map) { mm.emissive = new THREE.Color('#FFFFFF'); mm.emissiveMap = mm.map; mm.emissiveIntensity = .55; } });
      m.position.set(cx + (R() - .5) * 30, h / 2, cz + (R() - .5) * 30); g.add(m); } }
  // a TORRE (14 andares) — base no quarteirão central
  const torre = torreComercial(); g.add(torre.g);
  // vizinhas da torre
  for (const [x, z, h] of [[-22, -6, 30], [22, -4, 36], [-20, 22, 18], [24, 24, 24]]) { const tex = fachadaNoite(x + z, 6, Math.round(h / 3)); const m = new THREE.Mesh(new THREE.BoxGeometry(14, h, 14), toonTex(tex, { emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: .5 })); m.position.set(x, h / 2, z); g.add(m); }
  const upd = (t) => { carros.forEach((s) => { const u = s.userData; const p = ((u.p0 + u.v * t) % 800 + 1200) % 800 - 400; if (u.ax) s.position.set(p, .8, u.lane); else s.position.set(u.lane, .8, p); }); };
  return { g, torre, upd, lua: luaM };
}
/** Torre comercial de 14 andares (3 m/andar), fachada de vidro escuro para +z, janela aberta no 14º andar (x = 1.5).
 *  Devolve { g, H, andarY(i), jan:[x,y,z] (parapeito do 14º, lado de fora), relogio (placa '03:12' no topo, troca com .hora(txt)) }. */
export function torreComercial() {
  const g = new THREE.Group(); const W = 16, D = 14, AND = 14, HA = 3; const H = AND * HA + 1;
  const tex = ctex(256, 512, (x, w, h) => { x.fillStyle = '#1A2230'; x.fillRect(0, 0, w, h); const R = rnd(7); for (let r = 0; r < AND; r++) for (let cI = 0; cI < 8; cI++) { const on = r === AND - 1 ? cI === 4 : R() < .12; x.fillStyle = on ? '#FFE0A0' : (R() > .5 ? '#22304A' : '#1C2840'); x.fillRect(cI * 32 + 3, (AND - 1 - r) * (h / AND) + 4, 26, h / AND - 8); } });
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(W, AND * HA, D), [toon('#2A3040'), toon('#2A3040'), toon('#1A1E28'), toon('#1A1E28'), toonTex(tex, { emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: .7 }), toon('#2A3040')]);
  corpo.position.y = AND * HA / 2; corpo.castShadow = true; g.add(corpo);
  // lajes salientes (linhas dos andares) e números dos andares pintados na lateral (para a câmera contar)
  for (let i = 1; i <= AND; i++) { g.add(bx(W + .3, .18, .3, '#3A4254', 0, i * HA, D / 2 + .1)); const n = placa(.9, .6, (x, w, h) => { T(x, String(i), w / 2, h / 2, h * .8, '#9AB0D8'); }, true, 128); n.position.set(-W / 2 + .8, (i - 1) * HA + 1.6, D / 2 + .02); g.add(n); }
  // janela aberta do 14º: um vão (sem vidro) com luz quente vazando + parapeito
  const yJ = (AND - 1) * HA + 1.0; const jx = 1.5;
  const vao = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.5), basic('#FFD890')); vao.position.set(jx, yJ + .75, D / 2 + .015); g.add(vao);
  const folha = bx(.8, 1.5, .04, toon('#5A7090', { transparent: true, opacity: .55 }), jx + 1.2, yJ + .75, D / 2 + .35); folha.rotation.y = -.8; g.add(folha);
  g.add(bx(2.0, .1, .45, '#5A6070', jx, yJ - .05, D / 2 + .2, { out: .006 }));
  const luzJ = new THREE.PointLight('#FFC870', 6, 6, 1.6); luzJ.position.set(jx, yJ + .9, D / 2 + .8); g.add(luzJ);
  // letreiro do relógio digital no topo
  let hora = '03:12'; const relTex = ctex(256, 96, (x, w, h) => { x.fillStyle = '#080808'; x.fillRect(0, 0, w, h); x.fillStyle = '#FF3A2A'; x.font = '900 72px "IBM Plex Mono", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(hora, w / 2, h / 2 + 4); });
  const rel = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.9), basic('#FFFFFF', { map: relTex })); rel.position.set(0, H + 1.2, D / 2 - .5); g.add(rel); g.add(bx(5.3, 2.1, .2, '#141418', 0, H + 1.2, D / 2 - .62));
  g.add(bx(W, 1, D, '#2A3040', 0, AND * HA + .5, 0));
  const setHora = (s) => { if (s === hora) return; hora = s; const x = relTex.image.getContext('2d'); x.fillStyle = '#080808'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#FF3A2A'; x.font = '900 72px "IBM Plex Mono", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(hora, 128, 52); relTex.needsUpdate = true; };
  return { g, H, D, W, andarY: (i) => (i - 1) * HA, jan: [jx, yJ, D / 2 + .3], relogio: rel, hora: setHora };
}

// ============================================================= ESCRITÓRIO DO 14º ANDAR (madrugada)
/** Sala escura com UMA luminária acesa em cima da mesa (mesa no meio, tampo y = .76, em (0, 0)). Janela aberta na parede +z (x = 1.2),
 *  com parapeito do lado de fora em (1.2, 1.0, 2.35) — onde o pombo pousa. Mala aberta em cima da mesa (mala.abre(u)). Fundo: cidade pela janela. */
export function escritorio14(c, o = {}) {
  c.add(new THREE.AmbientLight('#3A4870', .35)); c.add(new THREE.HemisphereLight('#4A5A90', '#1A1410', .35));
  const g = new THREE.Group(); c.add(g); const W = 6, D = 4.6, H = 2.8;
  caixaSala(g, W, D, H, ['granilite', '#4A4E58', '#3E424C'], '#3A3E4A', { frente: false, rodape: '#22242A' });
  // parede da janela (+z) com o vão
  const pz = D / 2; const pm = toon('#3A3E4A');
  g.add(plano(W / 2 + 1.2 - .8, H, pm, -W / 4 + (1.2 - .8) / 2, H / 2, pz, 0, Math.PI)); g.add(plano(W / 2 - 1.2 - .8, H, pm, (1.2 + .8 + W / 2) / 2, H / 2, pz, 0, Math.PI));
  g.add(plano(1.6, .9, pm, 1.2, .45, pz, 0, Math.PI)); g.add(plano(1.6, H - 2.4, pm, 1.2, (H + 2.4) / 2, pz, 0, Math.PI));
  g.add(bx(1.7, .08, .5, '#5A6070', 1.2, .92, pz + .2, { out: .006 })); // peitoril (dentro/fora)
  // cidade lá fora (painel emissivo distante)
  const fora = placa(14, 7, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060A1A'); gr.addColorStop(.6, '#1A2448'); gr.addColorStop(1, '#2A2A40'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const R = rnd(5);
    for (let i = 0; i < 26; i++) { const bw = 20 + R() * 40, bh = 60 + R() * 200, bxp = R() * w; x.fillStyle = '#0E1220'; x.fillRect(bxp, h - bh, bw, bh); for (let j = 0; j < 40; j++) if (R() < .35) { x.fillStyle = R() > .5 ? '#FFD890' : '#BFD8FF'; x.fillRect(bxp + 3 + Math.floor(R() * (bw / 6)) * 6, h - bh + 4 + Math.floor(R() * (bh / 8)) * 8, 3, 4); } } }, true, 1024);
  fora.position.set(1.2, 1.4, pz + 6); fora.rotation.y = Math.PI; g.add(fora);
  // mesa + luminária
  const mesa = new THREE.Group(); g.add(mesa); mesa.add(rb(1.9, .06, .95, '#3A2A20', 0, .74, 0, { out: .01, r: .02 })); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesa.add(bx(.06, .72, .06, '#2A1E16', a * .88, .36, b * .42));
  const lum = new THREE.Group(); at(lum, -.6, .77, -.25); mesa.add(lum); lum.add(cyl(.09, .1, .03, '#1A1A1E', 0, .015, 0, { seg: 14 })); lum.add(cyl(.012, .012, .45, '#1A1A1E', 0, .25, 0, { seg: 6 })); lum.add(tm(new THREE.ConeGeometry(.13, .16, 16, 1, true), toon('#2A5A3A', { side: THREE.DoubleSide }), { pos: [.06, .47, .05], rot: [.4, 0, -.3] }));
  const sp = new THREE.SpotLight('#FFD8A0', 18, 5, .9, .55, 1.4); sp.position.set(-.52, 1.18, -.2); sp.target.position.set(.1, .76, .1); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); g.add(sp, sp.target);
  const brilho = sprite('#FFD8A0', .5, .6); brilho.position.set(-.52, 1.15, -.2); g.add(brilho);
  // mala aberta em cima da mesa
  const m = mala(); at(m.g, .15, .77, .05, .15); g.add(m.g);
  // pilhas de maços ao lado
  const macos = []; for (let i = 0; i < 6; i++) { const k = maco(); at(k, .55 + (i % 3) * .085, .77 + Math.floor(i / 3) * .026, -.15 + (i % 2) * .05, .1); g.add(k); macos.push(k); }
  // armário, cadeira, quadro, persiana
  const arm = rb(1.2, 1.9, .45, '#2E3240', -2.2, .95, -D / 2 + .25, { out: .01 }); g.add(arm); const cad = M.cadeiraEscritorio('#1A1A1E'); at(cad, -.2, 0, -.85); g.add(cad);
  for (let i = 0; i < 10; i++) g.add(bx(1.5, .02, .03, '#8A8E98', -1.6, 1.0 + i * .12, pz - .05));
  const luar = new THREE.SpotLight('#8AA0E0', 8, 10, .45, .7, 1.2); luar.position.set(1.2, 2.6, pz + 3); luar.target.position.set(.3, 0, -.5); g.add(luar, luar.target);
  return { g, mesa, mala: m, macos, jan: [1.2, .96, pz + .25], dentroJan: [1.2, .96, pz - .3], W, D, H, poeira: [0, 1.2, 0] };
}

// ============================================================= CLÍNICA: RUA (fachada, padaria com TV em frente, telhado, bueiro, lixeira)
/** Rua da clínica (Asa Norte). Rua no eixo x, clínica do lado -z (fachada para +z, porta em (0, 0, -6)), padaria do lado +z (fachada para -z, em x = 8).
 *  Telhado de telhas no prédio ao lado da padaria (x = -6..2, z = 9..15, altura 4.4) — onde o gato passa o dia. Bueiro na calçada em (5, 0, 4.6); lixeira em (6.5, 0, 5.2).
 *  o.hora: 'dia' | 'tarde' | 'noite'. Devolve as viaturas (para piscar) quando o.cercada. */
export function ruaClinica(c, o = {}) {
  const hora = o.hora || 'dia', noite = hora === 'noite', tarde = hora === 'tarde';
  ceu(c, noite ? NOITE : tarde ? AURORA : MANHA, 300);
  luzToon(c, { r: 20, pos: noite ? [-8, 14, 6] : tarde ? [-20, 6, 8] : [8, 16, 10], ki: noite ? .35 : tarde ? 2.0 : 2.3, hemi: noite ? .35 : 1.3, sky: noite ? '#4A5A90' : tarde ? '#FFC090' : '#EAF2FF', ground: noite ? '#1A1A20' : '#B9A898', key: noite ? '#8AA0E0' : tarde ? '#FFA860' : '#FFF4E2', target: [0, 0, 2] });
  if (!noite) c.fog = new THREE.Fog(tarde ? '#E8B890' : '#D8E8F0', 50, 200);
  const g = new THREE.Group(); c.add(g);
  g.add(plano(120, 9, toonTex(rep(asfalto(), 30, 2.2)), 0, 0, 0, -Math.PI / 2)); for (let x = -60; x < 60; x += 4) g.add(plano(2, .14, toon('#F2E6B0'), x, .004, 0, -Math.PI / 2));
  for (const s of [-1, 1]) { g.add(tm(new THREE.BoxGeometry(120, .16, 3), toonTex(rep(calcada(), 60, 1.5)), { pos: [0, .08, s * 6] })); g.add(bx(120, .17, .12, '#B8B2A8', 0, .085, s * 4.56)); }
  g.add(plano(120, 40, toon('#8A8478'), 0, -.01, 0, -Math.PI / 2));
  // CLÍNICA (térreo + 1 andar), fachada colorida, letreiro com patinha
  const cl = new THREE.Group(); at(cl, 0, .16, -7.5); g.add(cl); const CW = 10;
  cl.add(rb(CW, 6.4, 6, '#F2F0EA', 0, 3.2, -3, { out: .014, r: .05 })); cl.add(bx(CW + .04, 3.0, .1, '#3AAA9A', 0, 1.5, .02)); cl.add(bx(CW + .04, .4, .4, '#F2A83A', 0, 3.2, .2, { out: .008 }));
  const let_ = placa(6, 1.2, (x, w, h) => { x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(0, 0, w, h, 30); x.fill(); x.fillStyle = '#3AAA9A'; const pa = (cx, cy, r) => { x.beginPath(); x.arc(cx, cy + r * .4, r * .55, 0, 7); x.fill(); for (const [dx, dy] of [[-.55, -.35], [-.2, -.7], [.2, -.7], [.55, -.35]]) { x.beginPath(); x.arc(cx + dx * r, cy + dy * r, r * .22, 0, 7); x.fill(); } }; pa(h * .55, h * .5, h * .4);
    T(x, 'CLÍNICA VETERINÁRIA', w * .57, h * .38, h * .3, '#2A6A62'); T(x, 'ASA NORTE • 24H', w * .57, h * .72, h * .2, '#F2A83A'); }, false, 1024);
  let_.position.set(0, 3.95, .41); cl.add(let_);
  const vit = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2), toon('#BFE0E8', { emissive: '#FFF4E0', emissiveIntensity: noite ? .6 : .15 })); vit.position.set(-2.6, 1.4, .08); cl.add(vit);
  for (const xi of [2.4, 3.8]) { const jw = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.0), toon('#9AC0D8')); jw.position.set(xi, 5, .01); cl.add(jw); }
  const porta = new THREE.Group(); at(porta, .55, 0, .1); cl.add(porta); porta.add(bx(1.1, 2.3, .06, toon('#BFE0E8', { transparent: true, opacity: .7 }), -.55, 1.15, 0, { out: .006 })); porta.add(bx(.05, .4, .05, '#C8CCD4', -1.0, 1.1, .05));
  cl.add(bx(.12, 2.5, .2, '#2A6A62', 0, 1.25, .12)); cl.add(bx(.12, 2.5, .2, '#2A6A62', 1.16, 1.25, .12)); cl.add(bx(1.3, .12, .2, '#2A6A62', .58, 2.5, .12));
  // vizinhos da clínica
  for (const [x, cor, h] of [[-11, '#E8C88A', 7], [11, '#B8C8E8', 9], [-21, '#D8B8A8', 5], [21, '#C8D8B8', 6]]) { const tex = rep(reboco(cor), 3, 2); g.add(tm(new THREE.BoxGeometry(10, h, 6), toonTex(tex), { pos: [x, h / 2, -10.5], out: .01 })); for (let i = 0; i < 3; i++) g.add(plano(1, 1, toon(noite ? '#FFD890' : '#7FA0B8'), x - 3 + i * 3, h - 1.6, -7.49)); }
  // PADARIA (frente para -z) com TV lá dentro
  const pd = new THREE.Group(); at(pd, 8, .16, 7.5, Math.PI); g.add(pd);
  pd.add(rb(8, 4.4, 6, '#F4E2C0', 0, 2.2, -3, { out: .012, r: .05 })); const lp = placa(5, .9, (x, w, h) => { x.fillStyle = '#B8402A'; x.beginPath(); x.roundRect(0, 0, w, h, 20); x.fill(); T(x, 'PADARIA PÃO QUENTE', w / 2, h / 2, h * .48, '#FFF4E0'); }); lp.position.set(0, 3.5, .02); pd.add(lp);
  const vp = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.2), toon('#FFE8C0', { emissive: '#FFD8A0', emissiveIntensity: noite || tarde ? .5 : .15, transparent: true, opacity: .45 })); vp.position.set(0, 1.4, .03); pd.add(vp);
  pd.add(rb(4, 1.0, .6, '#C8A070', 0, .5, -1.5, { out: .01 })); // balcão
  const tvP = M.tvTela(1.1, .62); tvP.position.set(1.4, 2.7, -.9); pd.add(tvP); pd.add(bx(1.2, .7, .08, '#141418', 1.4, 2.7, -.95));
  pd.add(new THREE.PointLight('#FFD8A0', noite || tarde ? 6 : 2, 7, 1.5).translateY(3).translateZ(-1.5));
  // prédio com TELHADO de telha (ao lado da padaria) — o gato fica em (−2, 4.6, 11.5)
  const pr = new THREE.Group(); at(pr, -2, .16, 12); g.add(pr); pr.add(tm(new THREE.BoxGeometry(8, 4.2, 6), toonTex(rep(reboco('#D8C4A8'), 3, 2)), { pos: [0, 2.1, 0], out: .012 }));
  for (const s of [-1, 1]) { const tl = tm(new THREE.BoxGeometry(8.6, .12, 3.4), toonTex(rep(telha(), 5, 2.4)), { pos: [0, 4.75, s * 1.55], out: .01 }); tl.rotation.x = s * .32; pr.add(tl); } pr.add(bx(8.7, .14, .2, '#9A4A2A', 0, 5.3, 0));
  // bueiro + lixeira (na calçada da clínica? não: na calçada da padaria, lado +z) e caixa d'água
  const bue = new THREE.Group(); at(bue, 5, .165, 4.95); g.add(bue); bue.add(bx(.7, .02, .4, '#2A2A30', 0, 0, 0)); for (let i = 0; i < 6; i++) bue.add(bx(.04, .03, .36, '#4A4A52', -.28 + i * .11, .01, 0));
  const lix = new THREE.Group(); at(lix, 6.6, .16, 5.6); g.add(lix); lix.add(rb(.6, .9, .55, '#2E7A4A', 0, .45, 0, { out: .01, r: .06 })); lix.add(rb(.64, .08, .6, '#24603A', 0, .94, 0, { out: .008 }));
  // postes
  const postes = []; for (const x of [-14, 0, 14]) for (const s of [-1, 1]) { const p = new THREE.Group(); at(p, x + (s > 0 ? 7 : 0), .16, s * 4.9); g.add(p); p.add(cyl(.07, .09, 6, '#5A5E66', 0, 3, 0, { seg: 8 })); p.add(bx(.12, .1, 1.4, '#5A5E66', 0, 6, -s * .7)); const lm = sprite('#FFC870', 1.6, noite ? .9 : 0); lm.position.set(0, 5.9, -s * 1.3); p.add(lm); if (noite) { const pl = new THREE.PointLight('#FFB860', 5, 10, 1.6); pl.position.set(0, 5.8, -s * 1.3); p.add(pl); } postes.push(p); }
  // árvores
  for (const x of [-8, 18, -18]) { const a = new THREE.Group(); at(a, x, .16, -5.2); g.add(a); a.add(cyl(.12, .16, 2.4, '#6A4A30', 0, 1.2, 0, { seg: 8, out: .006 })); for (let i = 0; i < 3; i++) a.add(sph(.9, ['#4C8A3E', '#5DA04A', '#3E7A34'][i], (i - 1) * .6, 2.9 + (i % 2) * .5, 0, { seg: 10, out: .01 })); }
  const viats = []; if (o.cercada) for (const [x, z, ry] of [[-4, -2.6, .1], [4.5, -2.4, -.15], [-9, 1.8, .4], [9, 2.2, -.3]]) { const v = viatura(c); at(v.g, x, 0, z, Math.PI / 2 + ry); g.add(v.g); viats.push(v); }
  const pisca = (t) => viats.forEach((v) => v.pisca(t));
  return { g, porta, tv: tvP, pisca, viats, clinica: cl, portaClin: [.0, .16, -7.3], telhado: [-2, 4.98, 11.0], bueiro: [5, .17, 4.95], lixeira: [6.6, .16, 5.6], padaria: [8, 0, 7.5], tvPos: [8 - 1.4, 2.86, 7.5 + .9] };
}

// ============================================================= CLÍNICA: RECEPÇÃO
/** Recepção: balcão (y=1.05) com o telefone fixo BEGE em (−.4, 1.05, −.9), terrário da Jurema em (2.2, 0, −1.6), cadeiras de espera,
 *  relógio de parede em (0, 2.2, −2.19), porta de vidro da rua em +z, corredor para a sala de exame em x = −3. */
export function recepcao(c, o = {}) {
  luzToon(c, { r: 8, pos: [3, 6, 5], ki: .9, hemi: 1.1, sky: '#F4FFFC', ground: '#C8B8A0', key: '#FFF8EC' }); c.add(new THREE.AmbientLight('#FFFFFF', .25));
  const g = new THREE.Group(); c.add(g); const W = 7, D = 4.6, H = 2.8;
  caixaSala(g, W, D, H, ['granilite', '#E8E4DC', '#D8D4CC'], '#D8F0EA', { frente: false, rodape: '#3AAA9A' });
  g.add(bx(W, .9, .02, '#3AAA9A', 0, .45, -D / 2 + .012)); // faixa verde
  const bal = new THREE.Group(); at(bal, -.6, 0, -1.0); g.add(bal); bal.add(rb(2.4, 1.0, .6, '#F2F0EA', 0, .5, 0, { out: .01 })); bal.add(rb(2.5, .05, .7, '#3AAA9A', 0, 1.03, 0, { out: .006 })); bal.add(bx(2.4, .3, .02, '#3AAA9A', 0, .75, .31));
  const tel = telefoneFixo(); at(tel.g, .2, 1.055, .05, -.3); bal.add(tel.g);
  const pc = M.escrivaninha ? null : null; bal.add(rb(.5, .35, .04, '#1A1A1E', -.6, 1.3, -.1, { out: .006 })); bal.add(bx(.46, .3, .01, basic('#7AC8F0'), -.6, 1.3, -.075));
  // terrário da jiboia
  const ter = new THREE.Group(); at(ter, 2.4, 0, -1.7); g.add(ter); ter.add(rb(1.6, .7, .7, '#5A4030', 0, .35, 0, { out: .01 })); const vid = toon('#CFE8F0', { transparent: true, opacity: .25, depthWrite: false }); ter.add(bx(1.5, .8, .6, vid, 0, 1.12, 0)); ter.add(bx(1.5, .04, .6, '#2A2A30', 0, 1.53, 0)); ter.add(bx(1.4, .06, .55, '#8A6A3A', 0, .75, 0)); ter.add(cyl(.05, .07, .7, '#6A4A30', -.3, 1.0, 0, { rot: [0, 0, .9], seg: 8 }));
  const lt = new THREE.PointLight('#FFE0A0', 2, 1.5, 1.5); lt.position.set(0, 1.45, 0); ter.add(lt); const pl = placa(.4, .14, (x, w, h) => { x.fillStyle = '#F4F1EA'; x.fillRect(0, 0, w, h); T(x, 'JUREMA', w / 2, h / 2, h * .55, '#5A4030'); }); pl.position.set(0, .55, .36); ter.add(pl);
  // cadeiras de espera
  for (let i = 0; i < 4; i++) { const cd = M.cadeiraPlastica('#3AAA9A'); at(cd, -3 + .55 * i + 3.9, 0, 1.6, Math.PI); g.add(cd); }
  // quadros de bichos, relógio
  const rel = relogioParedeAn(); at(rel.g, 0, 2.2, -D / 2 + .02); g.add(rel.g);
  for (const [x, cor] of [[-2.6, '#F2A83A'], [1.2, '#5AA8D8']]) { const q = placa(.6, .45, (xx, w, h) => { xx.fillStyle = cor; xx.fillRect(0, 0, w, h); xx.fillStyle = '#FFFFFF'; xx.beginPath(); xx.arc(w / 2, h * .55, h * .25, 0, 7); xx.fill(); for (const dx of [-.3, -.1, .1, .3]) { xx.beginPath(); xx.arc(w / 2 + dx * h, h * .25, h * .08, 0, 7); xx.fill(); } }); at(q, x, 1.8, -D / 2 + .015); g.add(q); }
  // porta da rua (vidro) e luz do sol entrando
  const sol = new THREE.SpotLight('#FFF0D0', 22, 12, .5, .6, 1.2); sol.position.set(1.5, 3, D / 2 + 3); sol.target.position.set(0, 0, -1); sol.castShadow = true; g.add(sol, sol.target);
  const planta = M.planta(1.1, 2); at(planta, -3.1, 0, -1.8); g.add(planta);
  return { g, tel, rel, terrario: [2.4, .82, -1.7], balcao: [-.6, 1.05, -1.0], W, D };
}
/** Telefone fixo bege com fone (fone.g se tira do gancho: fone(u) levanta). */
export function telefoneFixo() { const g = new THREE.Group(); const cor = '#D8C8A8'; g.add(rb(.2, .06, .22, cor, 0, .03, 0, { out: .004, r: .02 })); for (let i = 0; i < 12; i++) g.add(bx(.025, .008, .025, '#F4F1EA', -.04 + (i % 3) * .04, .062, .06 - Math.floor(i / 3) * .035));
  const fone = new THREE.Group(); fone.position.set(0, .075, -.04); g.add(fone); fone.add(rb(.22, .04, .05, cor, 0, 0, 0, { out: .004, r: .015 })); fone.add(rb(.05, .05, .06, cor, -.1, -.01, 0, { r: .015 })); fone.add(rb(.05, .05, .06, cor, .1, -.01, 0, { r: .015 }));
  return { g, fone, tira: (u) => { fone.position.set(0, .075 + u * .25, -.04 + u * .05); fone.rotation.z = u * .4; } }; }
/** Relógio de parede (ponteiros giram com set(horas, minutos)). */
export function relogioParedeAn(r = .2) { const g = new THREE.Group(); g.add(cyl(r + .02, r + .02, .04, '#2A2A30', 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 28, out: .005 })); g.add(cyl(r, r, .042, '#F8F8F4', 0, 0, .002, { rot: [Math.PI / 2, 0, 0], seg: 28 }));
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.add(bx(.012, .03, .01, '#2A2A30', Math.sin(a) * r * .85, Math.cos(a) * r * .85, .025, { rot: [0, 0, -a] })); }
  const ph = new THREE.Group(), pm = new THREE.Group(); ph.position.z = pm.position.z = .03; g.add(ph, pm); ph.add(bx(.018, r * .55, .006, '#1A1A1E', 0, r * .25, 0)); pm.add(bx(.012, r * .8, .006, '#1A1A1E', 0, r * .38, .004));
  return { g, set: (h, m) => { pm.rotation.z = -m / 60 * 6.283; ph.rotation.z = -(h + m / 60) / 12 * 6.283; } }; }

// ============================================================= CLÍNICA: SALA DE EXAME (sem janela)
/** Sala de exame SEM janela: mesa de aço no meio (tampo y = .9, em (0, 0)), pia na parede −x com a CAIXA DE TRANSPORTE ao lado (em (−2.0, .92, .4)),
 *  geladeira das vacinas na parede de fundo em (1.9, 0, −1.95) — atrás dela fica a mochila e o BURACO de 2 cm no rodapé em (2.35, .03, −2.29).
 *  Porta para o corredor em +z (x = −.6), que abre/estoura com portaAbre(u) (u > 1 = arrombada). Caminha de cachorro no canto (−1.9, 0, −1.6). */
export function salaExame(c, o = {}) {
  luzToon(c, { r: 7, pos: [1, 6, 3], ki: .7, hemi: 1.2, sky: '#F4FFFF', ground: '#B8C0C0', key: '#F4FAFF', shadow: true }); c.add(new THREE.AmbientLight('#E8F4FF', .25));
  const g = new THREE.Group(); c.add(g); const W = 5, D = 4.6, H = 2.7;
  caixaSala(g, W, D, H, ['granilite', '#DCE2E4', '#CCD4D8'], '#E4F2F0', { rodape: '#3AAA9A', frente: o.frente ?? false });
  g.add(bx(W, 1.2, .02, '#C8E8E2', 0, .6, -D / 2 + .012)); // azulejo meia parede
  for (const x of [-1, 1]) { const lp = new THREE.Mesh(new THREE.BoxGeometry(1.2, .04, .25), basic('#F4FAFF')); lp.position.set(x, H - .03, 0); g.add(lp); }
  const luzT = new THREE.PointLight('#F4FAFF', 6, 7, 1.4); luzT.position.set(0, H - .3, 0); luzT.castShadow = true; luzT.shadow.mapSize.set(1024, 1024); g.add(luzT);
  // mesa de aço
  const mesa = new THREE.Group(); g.add(mesa); mesa.add(rb(1.3, .05, .7, '#C8D0D8', 0, .88, 0, { out: .008, r: .02 })); mesa.add(cyl(.06, .06, .8, '#A8B0B8', 0, .45, 0, { seg: 12 })); mesa.add(cyl(.32, .36, .06, '#8A9098', 0, .03, 0, { seg: 18, out: .006 }));
  // pia e bancada (parede −x)
  const banc = new THREE.Group(); at(banc, -W / 2 + .32, 0, .2, Math.PI / 2); g.add(banc); banc.add(rb(2.2, .9, .6, '#F2F0EA', 0, .45, 0, { out: .01 })); banc.add(rb(2.25, .05, .64, '#B8C0C8', 0, .92, 0, { out: .006 })); banc.add(bx(.6, .06, .4, '#8A9098', -.5, .9, 0)); banc.add(cyl(.016, .016, .3, '#C8CCD4', -.5, 1.07, -.22, { seg: 8 })); banc.add(bx(.03, .03, .16, '#C8CCD4', -.5, 1.21, -.14));
  // caixa de transporte (com o ratinho)
  const caixa = caixaTransporte(); at(caixa.g, -W / 2 + .35, .945, .75, Math.PI / 2); g.add(caixa.g);
  // geladeira das vacinas (porta de vidro) + buraco no rodapé atrás dela
  const gel = new THREE.Group(); at(gel, 1.85, 0, -D / 2 + .38); g.add(gel); gel.add(rb(.66, 1.5, .62, '#F4F6F8', 0, .75, 0, { out: .012 })); gel.add(bx(.56, 1.2, .01, toon('#BFE0F0', { emissive: '#CFF0FF', emissiveIntensity: .25 }), 0, .82, .315)); for (let i = 0; i < 4; i++) gel.add(bx(.52, .015, .5, '#C8D0D8', 0, .4 + i * .28, 0)); for (let i = 0; i < 10; i++) gel.add(cyl(.018, .018, .07, ['#F2A83A', '#5AA8D8', '#F4F1EA'][i % 3], -.2 + (i % 5) * .1, .45 + Math.floor(i / 5) * .28, .15, { seg: 8 }));
  const plg = placa(.4, .1, (x, w, h) => { x.fillStyle = '#3AAA9A'; x.fillRect(0, 0, w, h); T(x, 'VACINAS 2–8°C', w / 2, h / 2, h * .55, '#FFF'); }); plg.position.set(0, 1.52, .316); gel.add(plg);
  const buraco = new THREE.Mesh(new THREE.CircleGeometry(.03, 16, 0, Math.PI), basic('#050505')); buraco.position.set(2.32, .1, -D / 2 + .015); g.add(buraco);
  // armário aéreo, cartazes, carrinho de instrumentos, caminha de cachorro
  const arm = M.armarioAereo(1.6, '#F2F0EA'); at(arm, -.2, 1.9, -D / 2 + .17); g.add(arm);
  const cart = placa(.5, .7, (x, w, h) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); x.fillStyle = '#3AAA9A'; x.fillRect(0, 0, w, h * .18); T(x, 'CALENDÁRIO', w / 2, h * .09, h * .08, '#FFF'); T(x, 'DE VACINAS', w / 2, h * .24, h * .07, '#2A6A62'); for (let i = 0; i < 6; i++) { x.fillStyle = ['#F2A83A', '#5AA8D8'][i % 2]; x.fillRect(w * .1, h * (.34 + i * .1), w * .8 * (.4 + (i * .17) % .6), h * .05); } }); at(cart, .9, 1.5, -D / 2 + .015); g.add(cart);
  const cam = new THREE.Group(); at(cam, -1.75, 0, -1.6); g.add(cam); cam.add(cyl(.5, .55, .14, '#8A5A3A', 0, .07, 0, { seg: 20, out: .008 })); cam.add(cyl(.42, .42, .1, '#C8A070', 0, .12, 0, { seg: 20 }));
  const cx = new THREE.Group(); at(cx, 1.2, 0, 1.4); g.add(cx); cx.add(rb(.5, .05, .4, '#C8D0D8', 0, .8, 0, { out: .006 })); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cx.add(cyl(.012, .012, .8, '#A8B0B8', a * .22, .4, b * .17, { seg: 6 })); cx.add(rb(.3, .02, .2, '#E8ECF0', 0, .83, 0));
  // porta (+z)
  const porta = new THREE.Group(); at(porta, -.6 - .45, 0, D / 2 - .02); g.add(porta); porta.add(rb(.9, 2.1, .05, '#F2F0EA', .45, 1.05, 0, { out: .008 })); porta.add(bx(.03, .12, .04, '#9AA0A8', .8, 1.0, -.04)); const vj = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), toon('#9AB8C8')); vj.position.set(.45, 1.6, -.03); vj.rotation.y = Math.PI; porta.add(vj);
  if (o.frente !== true) { const pz = D / 2, pm = toon('#E4F2F0'); g.add(plano(W / 2 - .6 - .45 + W / 2 - W / 2, H, pm, (-W / 2 + (-.6 - .45)) / 2, H / 2, pz, 0, Math.PI)); g.add(plano(W / 2 - (-.6 + .45), H, pm, ((-.6 + .45) + W / 2) / 2, H / 2, pz, 0, Math.PI)); g.add(plano(.9, H - 2.1, pm, -.6, (H + 2.1) / 2, pz, 0, Math.PI)); }
  const portaAbre = (u) => { if (u <= 1) porta.rotation.y = -u * 1.6; else { porta.rotation.y = -1.6 - Math.min(1, u - 1) * .3; } };
  return { g, mesa, caixa, gel, porta, portaAbre, buraco: [2.32, .03, -D / 2 + .02], atrasGel: [2.32, 0, -D / 2 + .1], tampo: .9, pia: [-W / 2 + .32, .92, -.3], cama: [-1.75, .17, -1.6], W, D, H };
}
/** Caixa de transporte de bicho (grade na frente, que abre com abre(u)). */
export function caixaTransporte() { const g = new THREE.Group(); g.add(rb(.4, .28, .3, '#5AA8D8', 0, .14, 0, { out: .006, r: .05 })); g.add(rb(.42, .04, .32, '#3A88B8', 0, .29, 0, { r: .02 })); g.add(bx(.14, .03, .04, '#3A88B8', 0, .33, 0));
  const gr = new THREE.Group(); gr.position.set(-.13, .03, .155); g.add(gr); for (let i = 0; i < 6; i++) gr.add(bx(.008, .2, .008, '#C8CCD4', .02 + i * .045, .11, 0)); gr.add(bx(.26, .008, .008, '#C8CCD4', .13, .21, 0)); gr.add(bx(.26, .008, .008, '#C8CCD4', .13, .01, 0));
  g.add(bx(.36, .015, .26, '#F4E8C8', 0, .022, 0)); return { g, grade: gr, abre: (u) => { gr.rotation.y = -u * 1.7; }, dentro: [0, .03, 0] }; }

// ============================================================= CLÍNICA: BANHEIRO
/** Banheiro da clínica: espelho (reflete) em (0, 1.45, −1.09), pia, vaso, azulejo, luz fria. Chão em y=0, porta em +z. */
export function banheiro(c, o = {}) {
  luzToon(c, { r: 5, pos: [1, 4, 2], ki: .5, hemi: 1.0, sky: '#F4FFFF', ground: '#A8B8B8' }); c.add(new THREE.AmbientLight('#E8F8FF', .25));
  const g = new THREE.Group(); c.add(g); const W = 2.4, D = 2.2, H = 2.5; caixaSala(g, W, D, H, ['xadrez', '#F4F4F0', '#3AAA9A'], '#E8F4F4', { frente: false, rodape: '#3AAA9A', ladrilho: .6 });
  const pia = M.pia(false); at(pia, 0, 0, -D / 2 + .25); g.add(pia); const vaso = M.vaso(); at(vaso, .8, 0, -D / 2 + .3); g.add(vaso);
  const l = new THREE.PointLight('#F0FAFF', 4, 5, 1.5); l.position.set(0, H - .2, 0); g.add(l); g.add(bx(.5, .04, .2, basic('#F4FAFF'), 0, H - .02, 0));
  const mol = rb(.62, .82, .03, '#E8E4DC', 0, 1.5, -D / 2 + .015, { out: .006 }); g.add(mol);
  const vapor = []; for (let i = 0; i < 10; i++) { const s = sprite('#FFFFFF', .4, 0, false); s.position.set(-.25 + (i % 5) * .12, 1.3 + Math.floor(i / 5) * .35, -D / 2 + .06); g.add(s); vapor.push(s); }
  const embaca = (u) => vapor.forEach((s, i) => { s.material.opacity = u * .35 * (.6 + (i % 3) * .2); });
  const chaoRoupa = [-.3, 0, .2];
  return { g, espelhoPos: [0, 1.5, -D / 2 + .03], embaca, chaoRoupa, W, D, H };
}

// ============================================================= QUARTO DO GUILHERME (madrugada)
/** Quarto escuro: cama à direita, Guilherme no CHÃO (centro, (−.2, 0, .2)) enrolado no lençol; parede de fundo (z = −1.79) para o QUADRO DO CASO.
 *  A única luz é a do celular (luzCel: PointLight azul que você move para perto do rosto). */
export function quartoGui(c, o = {}) {
  c.add(new THREE.AmbientLight('#2A3460', .35)); c.add(new THREE.HemisphereLight('#3A4A80', '#100C0A', .3));
  const g = new THREE.Group(); c.add(g); const W = 4, D = 3.6, H = 2.6; caixaSala(g, W, D, H, ['madeira', '#6A4A32', '#5A3E2A'], '#4A5468', { frente: false, rodape: '#2A2A30' });
  const cama = M.cama(.95, '#3E5E8E', '#5A3E2A'); at(cama, 1.4, 0, -.6); g.add(cama); const arm = M.guardaRoupa(1.2, 2.0, '#6A5A4A'); at(arm, -1.4, 0, -D / 2 + .3); g.add(arm);
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), basic('#1A2448')); jan.position.set(W / 2 - .02, 1.6, .6); jan.rotation.y = -Math.PI / 2; g.add(jan);
  const luar = new THREE.SpotLight('#7A90D8', 6, 7, .5, .7, 1.3); luar.position.set(W / 2 + 1, 2.2, .6); luar.target.position.set(-.5, 0, .2); g.add(luar, luar.target);
  const luzCel = new THREE.PointLight('#9AC8FF', 2.6, 1.6, 1.6); luzCel.position.set(-.2, .5, .5); g.add(luzCel);
  // lençol no chão (monte) e roupas espalhadas
  const lencol = new THREE.Group(); at(lencol, -.2, 0, .2); g.add(lencol); lencol.add(rb(1.5, .08, 1.1, '#C8D0E0', 0, .04, 0, { r: .04, out: .006 }));
  const mochila = new THREE.Group(); at(mochila, .5, 0, .9, -.4); g.add(mochila); mochila.add(rb(.34, .44, .18, '#141418', 0, .22, 0, { r: .06, out: .006 }));
  return { g, luzCel, chao: [-.2, 0, .2], parede: -D / 2 + .02, W, D, H };
}

// ============================================================= PRAÇA (pombos)
/** Praça ensolarada: banco em (0, 0, −.6) virado para +z, chão de pedra portuguesa, árvores, chafariz ao fundo. */
export function praca(c, o = {}) {
  ceu(c, MANHA, 300); luzToon(c, { r: 14, pos: [6, 12, 6], ki: 2.3, hemi: 1.4, target: [0, 0, 0] }); c.fog = new THREE.Fog('#D8E8F0', 40, 160);
  const g = new THREE.Group(); c.add(g); g.add(plano(80, 80, toonTex(rep(ondas(), 30, 30)), 0, 0, 0, -Math.PI / 2));
  const banco = new THREE.Group(); at(banco, 0, 0, -.6); g.add(banco); banco.add(rb(1.8, .06, .45, '#8A5A3A', 0, .45, 0, { out: .008 })); banco.add(rb(1.8, .35, .05, '#8A5A3A', 0, .75, -.2, { out: .008 })); for (const s of [-1, 1]) banco.add(bx(.06, .45, .4, '#3A3A40', s * .8, .22, 0));
  for (const [x, z] of [[-4, -3], [4.5, -4], [-7, 2], [7, 1.5]]) { const a = new THREE.Group(); at(a, x, 0, z); g.add(a); a.add(cyl(.16, .22, 3, '#6A4A30', 0, 1.5, 0, { seg: 8, out: .008 })); for (let i = 0; i < 4; i++) a.add(sph(1.1, ['#4C8A3E', '#5DA04A', '#3E7A34'][i % 3], Math.sin(i * 1.7) * .8, 3.5 + (i % 2) * .6, Math.cos(i * 1.7) * .8, { seg: 10, out: .01 })); }
  const ch = new THREE.Group(); at(ch, 0, 0, -9); g.add(ch); ch.add(cyl(2, 2.1, .5, '#C8C2B8', 0, .25, 0, { seg: 28, out: .01 })); ch.add(cyl(1.85, 1.85, .05, toon('#6AB0D8'), 0, .46, 0, { seg: 28 })); ch.add(cyl(.2, .3, 1.4, '#C8C2B8', 0, .9, 0, { seg: 12 }));
  const migalhas = []; for (let i = 0; i < 20; i++) { const m = bx(.015, .008, .012, '#E8C890', (Math.sin(i * 7.1) * .8), .004, .3 + Math.cos(i * 3.3) * .5); g.add(m); migalhas.push(m); }
  return { g, banco: [0, .48, -.6], migalhas };
}

// ============================================================= GABINETE DO FONTES
/** Gabinete escuro de madeira: mesa em (0, 0, −.6) (tampo .76), TV na parede +x passando o jornal (tv), persiana com luz de fim de tarde. */
export function gabinete(c, o = {}) {
  luzToon(c, { r: 7, pos: [-4, 3, 2], ki: 1.0, hemi: .6, sky: '#FFD8B0', ground: '#3A2A20', key: '#FFB070' }); c.add(new THREE.AmbientLight('#FFE0C0', .2));
  const g = new THREE.Group(); c.add(g); const W = 5, D = 4.4, H = 2.8; caixaSala(g, W, D, H, ['madeira', '#5A3A24', '#4A2E1C'], '#6A5A48', { frente: false, rodape: '#2A1E16' });
  const mesa = new THREE.Group(); at(mesa, 0, 0, -.8); g.add(mesa); mesa.add(rb(1.8, .07, .9, '#4A2E1C', 0, .74, 0, { out: .01 })); mesa.add(rb(1.7, .7, .1, '#3A2416', 0, .38, -.38, { out: .008 })); mesa.add(rb(.4, .02, .3, '#1A3A2A', .4, .785, .1));
  const cad = M.cadeiraEscritorio('#2A1A14'); at(cad, 0, 0, -1.5); g.add(cad); g.add(M.estante(1.6, 2.2, '#4A2E1C', 3).translateX(-1.6).translateZ(-D / 2 + .25));
  const tv = M.tvTela(1.3, .74); tv.position.set(W / 2 - .05, 1.7, .2); tv.rotation.y = -Math.PI / 2; g.add(tv); g.add(bx(.06, .82, 1.4, '#141418', W / 2 - .03, 1.7, .2));
  for (let i = 0; i < 14; i++) g.add(bx(.03, .03, 1.4, '#C8B898', -W / 2 + .05, .9 + i * .1, .4)); const sol = new THREE.SpotLight('#FFA860', 16, 9, .5, .6, 1.2); sol.position.set(-W / 2 - 1.5, 2.2, .4); sol.target.position.set(1, .5, -.5); sol.castShadow = true; g.add(sol, sol.target);
  const bandeira = new THREE.Group(); at(bandeira, 1.8, 0, -D / 2 + .3); g.add(bandeira); bandeira.add(cyl(.02, .02, 2.2, '#C8A040', 0, 1.1, 0, { seg: 8 }));
  const med = placa(.35, .45, (x, w, h) => { x.fillStyle = '#2A1E16'; x.fillRect(0, 0, w, h); x.fillStyle = '#F4E8C8'; x.fillRect(w * .1, h * .08, w * .8, h * .84); x.fillStyle = '#C8A040'; x.beginPath(); x.arc(w / 2, h * .45, w * .2, 0, 7); x.fill(); T(x, 'MÉRITO', w / 2, h * .78, h * .08, '#6A1E2A'); }); at(med, .6, 1.8, -D / 2 + .015); g.add(med);
  return { g, mesa, tv, cadeira: [0, 0, -1.5], W, D };
}

// ============================================================= EMBAIXADA (genérica)
/** Embaixada genérica: muro alto com cerca (z = −6), guarita com fuzileiro em (5, 0, −5), câmera no poste, mastro com bandeira tremulando (bandeira.upd(t)),
 *  prédio branco ao fundo, estacionamento interno (z = −10..−20) com o SEDÃ de placa azul diplomática em (−2, 0, −14). Câmera do lado de fora em +z. */
export function embaixada(c, o = {}) {
  ceu(c, MANHA, 300); luzToon(c, { r: 22, pos: [10, 14, 8], ki: 2.2, hemi: 1.3, target: [0, 0, -8] }); c.fog = new THREE.Fog('#D8E8F0', 50, 220);
  const g = new THREE.Group(); c.add(g); g.add(plano(200, 200, toon('#8A8478'), 0, -.01, 0, -Math.PI / 2)); g.add(plano(200, 9, toonTex(rep(asfalto(), 50, 2.2)), 0, 0, 4, -Math.PI / 2));
  g.add(plano(40, 16, toonTex(rep(asfalto(), 10, 4)), 0, .005, -14, -Math.PI / 2)); for (let i = -4; i <= 4; i++) g.add(plano(.1, 4, toon('#F4F1EA'), i * 3, .01, -16, -Math.PI / 2));
  g.add(tm(new THREE.BoxGeometry(200, .16, 3), toonTex(rep(calcada(), 100, 1.5)), { pos: [0, .08, -1] }));
  // muro alto (com portão de carros)
  const muro = new THREE.Group(); g.add(muro); for (const [x0, x1] of [[-40, -3], [3, 40]]) { const w = x1 - x0; muro.add(tm(new THREE.BoxGeometry(w, 3.2, .4), toonTex(rep(reboco('#E8E4DA'), w / 3, 1)), { pos: [(x0 + x1) / 2, 1.6, -3], out: .01 })); for (let x = x0; x < x1; x += .5) muro.add(bx(.03, .6, .03, '#2A2A30', x, 3.5, -3)); muro.add(bx(w, .04, .04, '#2A2A30', (x0 + x1) / 2, 3.75, -3)); }
  const portao = new THREE.Group(); at(portao, 0, 0, -3); g.add(portao); for (let i = 0; i < 20; i++) portao.add(bx(.04, 2.8, .04, '#2A2A30', -2.9 + i * .3, 1.4, 0)); portao.add(bx(6, .08, .06, '#2A2A30', 0, 2.75, 0)); portao.add(bx(6, .08, .06, '#2A2A30', 0, .2, 0));
  // guarita + fuzileiro (o ator vai dentro: ponto guarita)
  const gu = new THREE.Group(); at(gu, 5, 0, -5); g.add(gu); gu.add(rb(1.8, .9, 1.6, '#F4F1EA', 0, .45, 0, { out: .01 })); for (const [x, z] of [[-.85, -.75], [.85, -.75], [-.85, .75], [.85, .75]]) gu.add(bx(.08, 1.4, .08, '#F4F1EA', x, 1.6, z)); gu.add(rb(2.1, .16, 1.9, '#3A4048', 0, 2.36, 0, { out: .01 })); gu.add(bx(1.7, 1.2, .02, toon('#BFD8E8', { transparent: true, opacity: .3 }), 0, 1.5, .8));
  // câmera de segurança no poste (gira: camSeg.rotation.y)
  const cp = new THREE.Group(); at(cp, -4, 0, -2.6); g.add(cp); cp.add(cyl(.06, .08, 4.2, '#5A5E66', 0, 2.1, 0, { seg: 8 })); const camSeg = new THREE.Group(); camSeg.position.set(0, 4.1, .1); cp.add(camSeg); camSeg.add(rb(.2, .16, .44, '#E8ECF0', 0, 0, .18, { out: .005, r: .04 })); camSeg.add(cyl(.06, .06, .04, '#1A1A1E', 0, 0, .41, { rot: [Math.PI / 2, 0, 0], seg: 12 })); const led = new THREE.Mesh(new THREE.SphereGeometry(.02, 6, 4), basic('#FF2A2A')); led.position.set(.07, .05, .38); camSeg.add(led);
  // mastro e bandeira (listras e estrelas simples, tremulando)
  const ma = new THREE.Group(); at(ma, -8, 0, -8); g.add(ma); ma.add(cyl(.07, .1, 12, '#D8DCE2', 0, 6, 0, { seg: 10 })); ma.add(sph(.14, '#C8A040', 0, 12.1, 0, { seg: 10 }));
  const bt = ctex(380, 200, (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#FFFFFF' : '#B22234'; x.fillRect(0, i * h / 13, w, h / 13 + 1); } x.fillStyle = '#3C3B6E'; x.fillRect(0, 0, w * .4, h * 7 / 13); x.fillStyle = '#FFFFFF'; for (let r = 0; r < 9; r++) for (let cI = 0; cI < (r % 2 ? 5 : 6); cI++) { x.beginPath(); x.arc(10 + cI * 24 + (r % 2 ? 12 : 0), 8 + r * 11.5, 3, 0, 7); x.fill(); } });
  const bgeo = new THREE.PlaneGeometry(3.6, 1.9, 24, 6); const bmat = toonTex(bt, { side: THREE.DoubleSide }); const band = new THREE.Mesh(bgeo, bmat); band.position.set(1.85, 10.9, 0); ma.add(band); const b0 = bgeo.attributes.position.array.slice();
  const bandUpd = (t) => { const p = bgeo.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const x = b0[i] + 1.8; p[i + 2] = Math.sin(x * 2.2 - t * 6) * .18 * (x / 3.6) + Math.sin(b0[i + 1] * 3 + t * 4) * .04 * (x / 3.6); } bgeo.attributes.position.needsUpdate = true; bgeo.computeVertexNormals(); };
  // prédio da embaixada (branco, moderno, genérico)
  const pr = new THREE.Group(); at(pr, 0, 0, -30); g.add(pr); pr.add(tm(new THREE.BoxGeometry(30, 10, 10), toon('#F2F0EA'), { pos: [0, 5, 0], out: .014 })); for (let a = 0; a < 3; a++) for (let i = 0; i < 12; i++) pr.add(plano(1.6, 1.8, toon('#6A8AA8'), -13 + i * 2.35, 2 + a * 3, 5.01));
  pr.add(bx(30.4, .4, 10.4, '#D8D4CA', 0, 10.2, 0)); for (let i = 0; i < 8; i++) pr.add(cyl(.25, .25, 3, '#F4F2EC', -10.5 + i * 3, 1.5, 6, { seg: 12 }));
  // sedã diplomático + outros carros no estacionamento
  const car = sedan({ cor: '#1E2430', placa: 'CD 0417', diplo: true, interior: !!o.interior }); at(car.g, -2, 0, -14, Math.PI / 2); g.add(car.g);
  for (const [x, cor] of [[-8, '#C8CCD4'], [4, '#2A2A30'], [8, '#F4F4F0']]) { const k = sedan({ cor, placa: 'CD 0' + (300 + x * 7) }); at(k.g, x, 0, -14, Math.PI / 2); g.add(k.g); }
  for (const x of [-20, -12, 12, 20]) { const a = new THREE.Group(); at(a, x, 0, -8); g.add(a); a.add(cyl(.15, .2, 2.6, '#6A4A30', 0, 1.3, 0, { seg: 8 })); a.add(sph(1.5, '#4C8A3E', 0, 3.4, 0, { seg: 10, out: .01 })); }
  return { g, sedan: car, bandeira: { upd: bandUpd }, camSeg, guarita: [5, 0, -5], portao, muroY: 3.2 };
}

// ============================================================= SACADA DA KAREN (noite) e CORREGEDORIA
/** Sacada de apartamento à noite: guarda-corpo de vidro, cidade ao fundo, planta, luz quente da sala atrás (−z). Karen fica em (0, 0, .2). */
export function sacada(c, o = {}) {
  ceu(c, NOITE, 300); c.add(new THREE.AmbientLight('#4A5890', .35)); c.add(new THREE.HemisphereLight('#4A5A90', '#1A1410', .35));
  const g = new THREE.Group(); c.add(g); g.add(plano(4, 2.2, toonTex(rep(calcada('#C8C2B8', '#B8B2A8'), 4, 2)), 0, 0, .3, -Math.PI / 2)); g.add(bx(4, .1, .06, '#C8CCD4', 0, 1.05, 1.35)); g.add(bx(4, 1.0, .02, toon('#BFD8E8', { transparent: true, opacity: .25 }), 0, .55, 1.35));
  g.add(plano(4, 2.8, toon('#D8CCB8'), 0, 1.4, -.8)); const jan = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.2), basic('#FFD8A0')); jan.position.set(-.6, 1.1, -.79); g.add(jan);
  const quente = new THREE.PointLight('#FFC880', 5, 5, 1.4); quente.position.set(-.6, 1.6, -.2); g.add(quente); const luar = new THREE.DirectionalLight('#8AA0E0', .8); luar.position.set(3, 6, 4); g.add(luar);
  const pl = M.planta(1.0, 4); at(pl, 1.5, 0, -.4); g.add(pl);
  const cid = placa(60, 22, (x, w, h) => { x.fillStyle = '#0A0E1E'; x.fillRect(0, 0, w, h); const R = rnd(9); for (let i = 0; i < 60; i++) { const bw = 10 + R() * 30, bh = 40 + R() * 260, bxp = R() * w; x.fillStyle = '#0E1424'; x.fillRect(bxp, h - bh, bw, bh); for (let j = 0; j < 30; j++) if (R() < .4) { x.fillStyle = R() > .5 ? '#FFD890' : '#BFD8FF'; x.fillRect(bxp + 2 + Math.floor(R() * (bw / 5)) * 5, h - bh + 3 + Math.floor(R() * (bh / 7)) * 7, 2, 3); } } }, true, 1024);
  cid.position.set(0, 4, 30); cid.rotation.y = Math.PI; g.add(cid);
  return { g, karen: [0, 0, .4] };
}
/** Sala da Corregedoria: mesa com pilhas de processos e luminária verde, Marina sentada em (0, 0, −.9) virada para +z. */
export function corregedoria(c, o = {}) {
  c.add(new THREE.AmbientLight('#3A4060', .3)); c.add(new THREE.HemisphereLight('#4A5070', '#1A1410', .35));
  const g = new THREE.Group(); c.add(g); const W = 4.4, D = 4, H = 2.7; caixaSala(g, W, D, H, ['granilite', '#5A5E66', '#4A4E56'], '#5A6070', { frente: false, rodape: '#2A2A30' });
  const mesa = new THREE.Group(); at(mesa, 0, 0, -.3); g.add(mesa); mesa.add(rb(1.8, .06, .9, '#5A4A3A', 0, .74, 0, { out: .01 })); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesa.add(bx(.06, .72, .06, '#3A2E24', a * .84, .36, b * .4));
  const R = rnd(4); for (let p = 0; p < 5; p++) { const n = 4 + Math.floor(R() * 8); for (let i = 0; i < n; i++) mesa.add(rb(.32, .04, .24, ['#E8D8A8', '#C8D8E8', '#F4F1EA', '#E8C8A8'][i % 4], -.7 + p * .35 + (R() - .5) * .03, .79 + i * .042, -.2 + (R() - .5) * .04, { r: .005 })); }
  const lum = new THREE.Group(); at(lum, .6, .77, .1); mesa.add(lum); lum.add(cyl(.06, .08, .03, '#C8A040', 0, .015, 0, { seg: 12 })); lum.add(cyl(.012, .012, .3, '#C8A040', 0, .17, 0, { seg: 6 })); lum.add(tm(new THREE.CylinderGeometry(.06, .16, .1, 16, 1, true), toon('#1E6A3A', { side: THREE.DoubleSide }), { pos: [0, .34, .04], rot: [.3, 0, 0] }));
  const sp = new THREE.SpotLight('#FFE0A0', 14, 4, .8, .6, 1.4); sp.position.set(.6, 1.08, -.15); sp.target.position.set(0, .76, .1); sp.castShadow = true; g.add(sp, sp.target);
  const cad = M.cadeiraEscritorio('#1A1A1E'); at(cad, 0, 0, -1.0); g.add(cad); for (let i = 0; i < 3; i++) g.add(rb(.5, 1.3, .5, '#7A7E86', -1.8 + i * .55, .65, -D / 2 + .3, { out: .008 }));
  const brasao = placa(.7, .3, (x, w, h) => { x.fillStyle = '#1E2A4A'; x.fillRect(0, 0, w, h); T(x, 'CORREGEDORIA', w / 2, h * .5, h * .38, '#E8D8A0'); }); at(brasao, 0, 2.1, -D / 2 + .015); g.add(brasao);
  return { g, mesa, caneta: [.2, .78, .25], marina: [0, 0, -1.0], tampo: .77 };
}

// ============================================================= GARAGEM SUBTERRÂNEA (meia-noite e vinte)
/** Garagem com pilastras e luz amarela de sódio; o SEDÃ PRETO do Fontes em (0, 0, 0) com a frente para +z (porta-malas em z = −2.3, estepe dentro).
 *  Pilastra P (onde o rato vira cachorro) em (−2.4, 0, −3.2); parede de sombra atrás dela em x = −4.6. A mala fica no porta-malas: malaPM. */
export function garagem(c, o = {}) {
  c.add(new THREE.AmbientLight('#3A3220', .35)); c.add(new THREE.HemisphereLight('#5A4A30', '#1A140C', .4));
  const g = new THREE.Group(); c.add(g); const W = 14, D = 18, H = 2.8; caixaSala(g, W, D, H, ['granilite', '#5A5650', '#4E4A44'], '#6A665C', { frente: false, rodape: '#C8A030', teto: '#4A4640' });
  for (let x = -6; x <= 6; x += 3) g.add(plano(.1, 4.4, toon('#E8D8A0'), x + 1.5, .005, -.5, -Math.PI / 2));
  const pil = []; for (const [x, z] of [[-2.4, -3.2], [2.4, -3.2], [-2.4, 3.4], [2.4, 3.4], [-6, -3.2], [6, -3.2], [-6, 3.4], [6, 3.4]]) { const p = new THREE.Group(); at(p, x, 0, z); g.add(p); p.add(rb(.6, H, .6, '#8A867C', 0, H / 2, 0, { out: .01 })); p.add(bx(.62, .5, .62, '#C8A030', 0, .25, 0)); for (let i = 0; i < 4; i++) p.add(bx(.63, .08, .63, '#1A1A1E', 0, .05 + i * .14, 0)); pil.push(p); }
  const placaG = placa(.5, .3, (x, w, h) => { x.fillStyle = '#C8A030'; x.fillRect(0, 0, w, h); T(x, 'G2', w / 2, h / 2, h * .7, '#1A1A1E'); }); at(placaG, -2.4, 1.8, -2.89); g.add(placaG);
  const luzes = []; for (const [x, z] of [[0, -5], [0, 1], [-4.5, -1], [4.5, -1], [0, 6]]) { const l = new THREE.PointLight('#FFB848', 5, 8, 1.5); l.position.set(x, H - .2, z); g.add(l); g.add(bx(1.0, .06, .18, basic('#FFD890'), x, H - .04, z)); luzes.push(l); }
  luzes[0].castShadow = true; luzes[0].shadow.mapSize.set(1024, 1024);
  const car = sedan({ cor: '#121418', placa: 'FNT 1A55', farol: 0 }); g.add(car.g);
  const m = mala(); m.g.scale.setScalar(.95); at(m.g, -.25, .1, .05, .2); car.caixa.add(m.g);
  const fresta = new THREE.SpotLight('#FFD890', 0, 2, .25, .6, 1.5); fresta.position.set(0, .95, -2.0); fresta.target.position.set(-.25, .4, -1.85); g.add(fresta, fresta.target);
  for (const [x, cor] of [[-4.5, '#7A2A2A'], [4.5, '#C8CCD4']]) { const k = sedan({ cor, placa: 'GAR ' + (x > 0 ? '22' : '19') + '01' }); at(k.g, x, 0, .5); g.add(k.g); }
  const sombraParede = [-4.6, 0, -3.2];
  return { g, carro: car, malaPM: m, pilastra: [-2.4, 0, -3.2], roda: [.82, .33, -1.4], fresta, sombraParede, luzes };
}

// ============================================================= EIXO MONUMENTAL / PONTE / ESTRADA DE TERRA
/** Avenida larguíssima à noite (eixo z, para −z), com canteiro central de grama, postes duplos, prédios baixos ao longe e silhuetas de torres. */
export function eixo(c, o = {}) {
  ceu(c, NOITE, 400); c.fog = new THREE.Fog('#101830', 40, 300); c.add(new THREE.HemisphereLight('#4A5A90', '#1A1410', .45)); c.add(new THREE.AmbientLight('#5060A0', .2));
  const luar = new THREE.DirectionalLight('#8AA0E0', .5); luar.position.set(-30, 60, 20); c.add(luar);
  const g = new THREE.Group(); c.add(g); g.add(plano(400, 600, toon('#2A3020'), 0, -.02, -200, -Math.PI / 2));
  for (const s of [-1, 1]) { g.add(plano(18, 600, toonTex(rep(asfalto(), 4, 150)), s * 14, 0, -200, -Math.PI / 2)); for (let z = 40; z > -500; z -= 6) for (const f of [-1, 1]) g.add(plano(.14, 2.4, toon('#F2E6B0'), s * 14 + f * 3, .004, z, -Math.PI / 2)); }
  g.add(plano(10, 600, toonTex(rep(grama('#3A5A2A'), 4, 200)), 0, .002, -200, -Math.PI / 2));
  const postes = []; for (let z = 30; z > -500; z -= 28) for (const s of [-1, 1]) { const p = new THREE.Group(); at(p, s * 5.4, 0, z); g.add(p); p.add(cyl(.12, .15, 10, '#6A6E76', 0, 5, 0, { seg: 8 })); for (const f of [-1, 1]) { p.add(bx(2, .12, .2, '#6A6E76', f * 1, 10, 0)); const l = sprite('#FFC060', 1.5, .85); l.position.set(f * 1.9, 9.8, 0); p.add(l); } postes.push(p); }
  for (let z = 10; z > -140; z -= 28) { const l = new THREE.PointLight('#FFB050', 30, 26, 1.6); l.position.set(0, 9.5, z); g.add(l); }
  const R = rnd(21); for (let i = 0; i < 30; i++) { const s = R() > .5 ? 1 : -1, h = 8 + R() * 14, z = -20 - i * 18; const tex = fachadaNoite(i + 40, 8, Math.round(h / 3)); const m = new THREE.Mesh(new THREE.BoxGeometry(30, h, 12), toonTex(tex, { emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: .45 })); m.position.set(s * (60 + R() * 20), h / 2, z); g.add(m); }
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(6, 60, 3), toonTex(fachadaNoite(s + 90, 4, 28), { emissive: '#FFFFFF', emissiveMap: fachadaNoite(s + 90, 4, 28), emissiveIntensity: .4 })); m.position.set(s * 5, 30, -460); g.add(m); }
  return { g, faixaZ: (z) => [0, 0, z] };
}
/** Ponte com arcos brancos iluminados sobre o lago (água espelhada), à noite. Tabuleiro no eixo x, y = 6; anda-se de −x para +x em z = 0. */
export function ponte(c, o = {}) {
  ceu(c, NOITE, 400); c.add(new THREE.HemisphereLight('#4A5A90', '#0A1020', .45)); c.add(new THREE.AmbientLight('#5060A0', .22)); c.fog = new THREE.Fog('#101830', 60, 360);
  const g = new THREE.Group(); c.add(g); const Y = 6;
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ color: '#0A1430', roughness: .15, metalness: .6 })); agua.rotation.x = -Math.PI / 2; g.add(agua);
  g.add(rb(400, .8, 10, '#C8C8C0', 0, Y - .4, 0, { r: .05 })); g.add(plano(400, 8, toonTex(rep(asfalto(), 100, 2)), 0, Y + .01, 0, -Math.PI / 2)); for (let x = -200; x < 200; x += 5) g.add(plano(2.4, .14, toon('#F2E6B0'), x, Y + .015, 0, -Math.PI / 2));
  for (const s of [-1, 1]) g.add(bx(400, .5, .2, '#E8E8E0', 0, Y + .25, s * 4.9));
  // arcos (meia-onda) que cruzam o tabuleiro — brancos com luz de baixo
  const arcos = []; for (const x0 of [-60, 0, 60]) { const curva = new THREE.EllipseCurve(0, 0, 30, 22, 0, Math.PI, false); const pts = curva.getPoints(40).map((p) => new THREE.Vector3(p.x, p.y, 0)); const tubo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .9, 10); const m = new THREE.Mesh(tubo, toon('#F4F4EE', { emissive: '#FFF0D8', emissiveIntensity: .35 })); m.position.set(x0, Y - 8, 0); m.rotation.x = 0; g.add(m); arcos.push(m);
    for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; const xx = x0 + Math.cos(a) * 30, yy = Y - 8 + Math.sin(a) * 22; if (yy > Y) for (const s of [-1, 1]) g.add(cyl(.05, .05, yy - Y, '#D8D8D0', xx, (yy + Y) / 2, s * 4.6, { seg: 6 })); }
    const l = new THREE.PointLight('#FFE0B0', 40, 40, 1.5); l.position.set(x0, Y - 4, 8); g.add(l); }
  // reflexo dos arcos (cópias invertidas transparentes)
  for (const m of arcos) { const r = m.clone(); r.material = basic('#C8B890', { transparent: true, opacity: .18 }); r.scale.y = -1; r.position.y = -(Y - 8); g.add(r); }
  for (let x = -200; x < 200; x += 12) for (const s of [-1, 1]) { const l = sprite('#FFC060', 1.6, .9); l.position.set(x, Y + 3, s * 4.8); g.add(l); const rf = sprite('#FFC060', 1.4, .18); rf.position.set(x, .2, s * 9); g.add(rf); g.add(cyl(.06, .06, 3, '#8A8E96', x, Y + 1.5, s * 4.8, { seg: 6 })); }
  const R = rnd(4); for (let i = 0; i < 40; i++) { const h = 6 + R() * 20; const m = new THREE.Mesh(new THREE.BoxGeometry(16, h, 10), toonTex(fachadaNoite(i + 70, 6, Math.round(h / 3)), { emissive: '#FFFFFF', emissiveMap: fachadaNoite(i + 70, 6, Math.round(h / 3)), emissiveIntensity: .45 })); m.position.set(-300 + i * 16, h / 2, -220 - R() * 40); g.add(m); }
  return { g, Y };
}
/** Estrada de terra no cerrado à noite com lua grande: estrada no eixo z (para −z), mato baixo e árvores tortas dos lados. */
export function estradaTerra(c, o = {}) {
  ceu(c, MADRUGA, 400); c.fog = new THREE.Fog('#141C30', 20, 170); c.add(new THREE.HemisphereLight('#5A6AA0', '#1A140C', .5)); c.add(new THREE.AmbientLight('#4A5890', .22));
  const lua = new THREE.DirectionalLight('#B8C8FF', 1.1); lua.position.set(-20, 40, -30); lua.castShadow = true; lua.shadow.mapSize.set(2048, 2048); Object.assign(lua.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 120 }); c.add(lua);
  const luaM = new THREE.Mesh(new THREE.SphereGeometry(8, 20, 14), basic('#F4F0E0', { fog: false })); luaM.position.set(-80, 70, -280); c.add(luaM); const halo = sprite('#C8D4FF', 70, .35); halo.position.copy(luaM.position); c.add(halo);
  const g = new THREE.Group(); c.add(g); g.add(plano(400, 600, toonTex(rep(grama('#3A4A2A'), 60, 90)), 0, -.01, -200, -Math.PI / 2)); g.add(plano(5, 600, toonTex(rep(terra(), 2, 200)), 0, 0, -200, -Math.PI / 2));
  const R = rnd(o.seed || 17); for (let i = 0; i < 220; i++) { const s = R() > .5 ? 1 : -1, x = s * (3.2 + R() * 30), z = 30 - R() * 400; if (R() < .18) { const a = new THREE.Group(); at(a, x, 0, z, R() * 6); g.add(a); const tr = cyl(.1, .16, 2 + R(), '#4A3626', 0, 1, 0, { seg: 6 }); tr.rotation.z = (R() - .5) * .5; a.add(tr); for (let k = 0; k < 3; k++) a.add(sph(.7 + R() * .5, ['#3A5A2E', '#4A6A34', '#2E4A26'][k], (R() - .5) * 1.4, 2.2 + R() * .8, (R() - .5) * 1.4, { seg: 8 })); }
    else g.add(sph(.25 + R() * .4, ['#4A5A2E', '#5A6A34', '#6A6A3A'][i % 3], x, .1, z, { seg: 6 })); }
  const poeira = []; for (let i = 0; i < 30; i++) { const s = sprite('#B8A890', .6, 0, false); g.add(s); poeira.push(s); }
  const levanta = (p, t, f = 1) => poeira.forEach((s, i) => { const a = ((t * 1.5 + i / 30) % 1); s.position.set(p[0] + Math.sin(i * 3.1) * .4 * (1 + a), .1 + a * .6, p[2] + .3 + a * 1.2); s.material.opacity = (1 - a) * .3 * f; s.scale.setScalar(.3 + a * .9); });
  return { g, levanta, lua: luaM };
}

// ============================================================= CHÁCARA (fora e sala vazia)
/** Portão de ferro alto e muro com cerca elétrica (luzinha apagada) em z = 0; casa escura no fundo (z = −14); estrada de terra em +z.
 *  O vão embaixo do portão (o cachorro passa) fica em (0, 0, 0); carro da Karen ao longe em (−6, 0, 30). */
export function chacaraFora(c, o = {}) {
  const r = estradaTerra(c, { seed: 23 }); const g = r.g; g.position.z = 0;
  const muro = new THREE.Group(); g.add(muro); for (const [x0, x1] of [[-30, -2.2], [2.2, 30]]) { const w = x1 - x0; muro.add(tm(new THREE.BoxGeometry(w, 2.8, .3), toonTex(rep(reboco('#B8B0A0'), w / 3, 1)), { pos: [(x0 + x1) / 2, 1.4, 0], out: .01 })); for (let k = 0; k < 4; k++) muro.add(bx(w, .015, .015, '#8A8E96', (x0 + x1) / 2, 2.95 + k * .15, 0)); for (let x = x0; x < x1; x += 2.5) muro.add(bx(.04, .6, .04, '#5A5E66', x, 3.1, 0)); }
  const caixa = new THREE.Group(); at(caixa, 2.6, 2.2, .2); g.add(caixa); caixa.add(rb(.2, .26, .1, '#C8C8C0', 0, 0, 0, { out: .004 })); caixa.add(sph(.02, '#3A0A0A', 0, .06, .055, { seg: 6 }));
  const portao = new THREE.Group(); g.add(portao); for (let i = 0; i < 16; i++) portao.add(bx(.05, 3.2, .05, '#2A2A30', -2.1 + i * .28, 1.82, 0)); for (const y of [.25, 1.8, 3.3]) portao.add(bx(4.4, .08, .08, '#2A2A30', 0, y, 0)); for (let i = 0; i < 16; i++) portao.add(tm(new THREE.ConeGeometry(.05, .16, 6), toon('#2A2A30'), { pos: [-2.1 + i * .28, 3.5, 0] }));
  const casa = new THREE.Group(); at(casa, 1, 0, -14); g.add(casa); casa.add(tm(new THREE.BoxGeometry(10, 3.2, 7), toonTex(rep(reboco('#A8A090'), 4, 2)), { pos: [0, 1.6, 0], out: .012 })); for (const s of [-1, 1]) { const tl = tm(new THREE.BoxGeometry(10.6, .12, 4), toonTex(rep(telha('#7A4A30'), 5, 2)), { pos: [0, 3.65, s * 1.8], out: .01 }); tl.rotation.x = s * .3; casa.add(tl); }
  for (const x of [-3, 3]) casa.add(plano(1.2, 1.1, toon('#0A0C12'), x, 1.7, 3.51)); casa.add(plano(1, 2.1, toon('#141418'), 0, 1.05, 3.51));
  const arv = []; for (const [x, z] of [[-6, -6], [7, -8], [-9, -12], [10, -16]]) { const a = new THREE.Group(); at(a, x, 0, z); g.add(a); a.add(cyl(.2, .3, 3.5, '#3A2A1E', 0, 1.75, 0, { seg: 8 })); const copa = new THREE.Group(); copa.position.y = 3.8; a.add(copa); for (let k = 0; k < 4; k++) copa.add(sph(1.3, ['#2A3A22', '#34462A', '#22321C'][k % 3], Math.sin(k * 1.7) * 1, (k % 2) * .6, Math.cos(k * 1.7) * 1, { seg: 8 })); arv.push(copa); }
  const balanca = (t) => arv.forEach((cp, i) => { cp.rotation.z = Math.sin(t * .9 + i) * .05; cp.rotation.x = Math.sin(t * .7 + i * 2) * .04; });
  const carro = sedan({ cor: '#1E2430', placa: 'CD 0417', diplo: true, farol: 0 }); at(carro.g, -5, 0, 32, Math.PI + .1); g.add(carro.g);
  return { ...r, portao, casa, balanca, carroKaren: carro, vao: [0, 0, 0] };
}
/** Sala vazia da chácara: só um COLCHÃO no chão em (0, 0, 0) (tampo y = .16) cercado de penas pretas, pelos amarelos e escamas; pilha de roupa (casaco bege) em cima;
 *  janelas sem cortina na parede +x (luz da lua entrando), canto ESCURO em (−2.6, 0, −2.0), porta da frente em +z (x = 1.5, abre com porta(u)), porta da cozinha em −x (z = 1.4). */
export function chacaraSala(c, o = {}) {
  c.add(new THREE.AmbientLight('#2A3460', .3)); c.add(new THREE.HemisphereLight('#3A4A80', '#0A0806', .3));
  const g = new THREE.Group(); c.add(g); const W = 6.4, D = 5.4, H = 2.8; caixaSala(g, W, D, H, ['ceramica', '#6A6458', '#5E584C'], '#7A7468', { frente: false, rodape: '#3A342C', teto: '#5A5448' });
  const pz = D / 2, pm = toon('#7A7468'); g.add(plano(1.5 + W / 2 - .5, H, pm, (-W / 2 + 1.0) / 2, H / 2, pz, 0, Math.PI)); g.add(plano(W / 2 - 2.0, H, pm, (2.0 + W / 2) / 2, H / 2, pz, 0, Math.PI)); g.add(plano(1, H - 2.1, pm, 1.5, (H + 2.1) / 2, pz, 0, Math.PI));
  const porta = new THREE.Group(); at(porta, 1.0, 0, pz - .02); g.add(porta); porta.add(rb(1, 2.1, .05, '#4A3A2A', .5, 1.05, 0, { out: .008 }));
  // janelas da lua (parede +x)
  for (const z of [-1.4, 1.0]) { const j = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.2), basic('#2A3A6A')); j.position.set(W / 2 - .015, 1.6, z); j.rotation.y = -Math.PI / 2; g.add(j); g.add(bx(.04, 1.2, .04, '#3A342C', W / 2 - .03, 1.6, z)); g.add(bx(.04, .04, 1.1, '#3A342C', W / 2 - .03, 1.6, z)); }
  const lua = new THREE.SpotLight('#9AB0FF', 26, 14, .55, .45, 1.1); lua.position.set(W / 2 + 3, 3.4, -.2); lua.target.position.set(-.4, 0, 0); lua.castShadow = true; lua.shadow.mapSize.set(2048, 2048); g.add(lua, lua.target);
  // colchão + o que tem em volta
  const col = new THREE.Group(); g.add(col); col.add(rb(1.9, .16, 1.3, '#C8C0A8', 0, .08, 0, { out: .01, r: .06 })); col.add(bx(1.86, .01, 1.26, '#B8B098', 0, .162, 0));
  const R = rnd(31); const restos = []; for (let i = 0; i < 70; i++) { const tipo = i % 3; const a = R() * 6.28, r = .7 + R() * 1.1; const x = Math.cos(a) * r * 1.1, z = Math.sin(a) * r * .9;
    const m = tipo === 0 ? new THREE.Mesh(new THREE.PlaneGeometry(.07, .16), toon('#141418', { side: THREE.DoubleSide })) : tipo === 1 ? new THREE.Mesh(new THREE.PlaneGeometry(.05, .05), toon('#D8A040', { side: THREE.DoubleSide })) : new THREE.Mesh(new THREE.CircleGeometry(.025, 6), toon('#6A8A6A', { emissive: '#8AC8FF', emissiveIntensity: .25, side: THREE.DoubleSide }));
    m.rotation.set(-Math.PI / 2, 0, R() * 6); m.position.set(x, .006 + i * .0001, z); g.add(m); restos.push(m); }
  const roupa = new THREE.Group(); at(roupa, .25, .165, .1); g.add(roupa); roupa.add(rb(.62, .09, .5, '#C8AE84', 0, .045, 0, { r: .04, out: .005 })); roupa.add(rb(.2, .06, .5, '#C8AE84', -.34, .03, .1, { r: .03 })); roupa.add(rb(.4, .05, .3, '#4A4A50', .1, .1, -.05, { r: .02 })); for (const s of [-1, 1]) roupa.add(rb(.1, .06, .22, '#3A2A1E', .2 + s * .07, .14, .18, { r: .02 }));
  const vapor = []; for (let i = 0; i < 16; i++) { const s = sprite('#FF9A40', .2, 0); g.add(s); vapor.push(s); }
  const quente = (t, f) => vapor.forEach((s, i) => { const a = (t * .6 + i / 16) % 1; s.position.set(.25 + Math.sin(i * 2.3 + t) * .2, .25 + a * .7, .1 + Math.cos(i * 1.7) * .15); s.material.opacity = (1 - a) * .6 * f; s.scale.setScalar(.12 + a * .3); });
  // porta da cozinha (−x), canto escuro com breu
  const pc = new THREE.Group(); at(pc, -W / 2 + .02, 0, 1.4, Math.PI / 2); g.add(pc); pc.add(plano(.9, 2.05, basic('#0A0806'), 0, 1.02, 0)); g.add(bx(.06, 2.1, .06, '#3A342C', -W / 2 + .03, 1.05, 1.85)); g.add(bx(.06, 2.1, .06, '#3A342C', -W / 2 + .03, 1.05, .95));
  const breu = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.6), basic('#000000', { transparent: true, opacity: .75, depthWrite: false })); breu.position.set(-W / 2 + .9, 1.3, -D / 2 + .5); breu.rotation.y = .7; g.add(breu);
  const poeira = []; for (let i = 0; i < 40; i++) { const s = sprite('#B8C8FF', .03, .5); s.position.set(W / 2 - .5 - R() * 3.5, .3 + R() * 2.2, -1.6 + R() * 3.2); s.userData.v = R(); g.add(s); poeira.push(s); }
  const flutua = (t) => poeira.forEach((s, i) => { s.position.y += Math.sin(t * .5 + i) * .0008; s.position.x += Math.cos(t * .3 + i) * .0006; });
  return { g, porta, abrePorta: (u) => { porta.rotation.y = -u * 1.1; }, colchao: [0, .16, 0], roupa, quente, restos, canto: [-2.4, 0, -1.9], cozinha: [-W / 2, 0, 1.4], flutua, lua, W, D, H };
}

// ============================================================= PANTANAL (flashback)
/** Pantanal ao entardecer: chão alagado, capim, árvores, bimotor destruído (destroços) em (0, 0, 0) com fumaça (fumaca.upd(t)). */
export function pantanal(c, o = {}) {
  ceu(c, AURORA, 400); luzToon(c, { r: 30, pos: [-30, 10, -20], ki: 2.0, hemi: 1.0, sky: '#FFC090', ground: '#4A4A2A', key: '#FFA060', target: [0, 0, 0] }); c.fog = new THREE.Fog('#D8A070', 40, 260);
  const g = new THREE.Group(); c.add(g); const ag = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: '#4A5A3A', roughness: .3, metalness: .3 })); ag.rotation.x = -Math.PI / 2; g.add(ag);
  const R = rnd(8); for (let i = 0; i < 300; i++) { const x = (R() - .5) * 160, z = (R() - .5) * 160; if (Math.hypot(x, z) < 5) continue; const h = .4 + R() * .8; const cp = cyl(.0, .08, h, ['#7A8A3A', '#8A9A4A', '#6A7A34'][i % 3], x, h / 2, z, { seg: 4 }); g.add(cp); }
  for (let i = 0; i < 30; i++) { const a = new THREE.Group(); at(a, (R() - .5) * 200, 0, -30 - R() * 120); g.add(a); a.add(cyl(.3, .4, 5, '#4A3626', 0, 2.5, 0, { seg: 8 })); a.add(sph(3, '#3A5A2A', 0, 6, 0, { seg: 8 })); }
  const av = bimotor({ destrocos: true }); g.add(av.g);
  const fum = []; for (let i = 0; i < 40; i++) { const s = sprite(i % 4 ? '#3A3A3A' : '#FF8A3A', 1, 0, i % 4 === 0); g.add(s); fum.push(s); }
  const fumaca = { upd: (t, f = 1) => fum.forEach((s, i) => { const a = (t * .25 + i / 40) % 1; s.position.set(.4 + Math.sin(i * 2.1) * .4 * (1 + a * 3), .6 + a * 12, Math.cos(i * 1.3) * .4 + a * 3); s.scale.setScalar(.8 + a * 5); s.material.opacity = (i % 4 ? .5 : .8) * (1 - a) * f; }) };
  return { g, aviao: av, fumaca };
}

// ============================================================= CONDOMÍNIO AO AMANHECER (prisão do Fontes)
/** Casa de condomínio ao amanhecer laranja: porta da frente em (0, 0, 0) (fachada para +z), SEDÃ do Fontes na garagem aberta em (4, 0, 1.5), viaturas na rua (+z). */
export function condominio(c, o = {}) {
  ceu(c, AURORA, 300); luzToon(c, { r: 18, pos: [-14, 5, 10], ki: 2.2, hemi: 1.0, sky: '#FFC090', ground: '#6A5A4A', key: '#FFA060', target: [0, 0, 2] }); c.fog = new THREE.Fog('#E8B890', 30, 160);
  const g = new THREE.Group(); c.add(g); g.add(plano(200, 200, toonTex(rep(grama('#6A9A4A'), 50, 50)), 0, -.01, 0, -Math.PI / 2)); g.add(plano(200, 8, toonTex(rep(asfalto(), 50, 2)), 0, 0, 9, -Math.PI / 2)); g.add(plano(3, 8, toonTex(rep(calcada('#D8D2C5', '#C8C2B3'), 2, 4)), 0, .01, 4, -Math.PI / 2));
  const casa = new THREE.Group(); at(casa, 1.5, 0, -4); g.add(casa); casa.add(tm(new THREE.BoxGeometry(11, 3.2, 8), toonTex(rep(reboco('#F2EAD8'), 4, 2)), { pos: [0, 1.6, 0], out: .012 })); casa.add(rb(11.6, .3, 8.6, '#5A4A3A', 0, 3.35, 0, { out: .01 }));
  for (const x of [-4, -2.6]) casa.add(plano(1.1, 1.2, toon('#FFD8A0', { emissive: '#FFC880', emissiveIntensity: .4 }), x, 1.7, 4.01));
  const porta = new THREE.Group(); at(porta, -1.5 - .5, 0, .02); g.add(porta); porta.add(rb(1, 2.2, .06, '#5A3A24', .5, 1.1, 0, { out: .008 })); porta.add(sph(.03, '#C8A040', .88, 1.05, .05, { seg: 8 }));
  g.add(plano(1, 2.2, basic('#3A2A20'), -1.5, 1.1, .005));
  const gar = new THREE.Group(); at(gar, 4.5, 0, -.1); g.add(gar); gar.add(plano(3.2, 2.5, basic('#141210'), 0, 1.25, .01));
  const car = sedan({ cor: '#121418', placa: 'FNT 1A55' }); at(car.g, 4.5, 0, -1.2 + 2.2, Math.PI); g.add(car.g); const m = mala(); at(m.g, -.25, .1, .05, .2); car.caixa.add(m.g);
  const viats = []; for (const [x, ry] of [[-3, .2], [3, -.1]]) { const v = viatura(c); at(v.g, x, 0, 9.5, Math.PI / 2 + ry); g.add(v.g); viats.push(v); }
  for (const x of [-8, 9]) { const a = new THREE.Group(); at(a, x, 0, -1); g.add(a); a.add(cyl(.15, .2, 2.4, '#6A4A30', 0, 1.2, 0, { seg: 8 })); a.add(sph(1.3, '#4C8A3E', 0, 3, 0, { seg: 10, out: .01 })); }
  return { g, porta, abrePorta: (u) => { porta.rotation.y = -u * 1.3; }, carro: car, mala: m, pisca: (t) => viats.forEach((v) => v.pisca(t, .4)), soleira: [-1.0, 0, .4] };
}

// ============================================================= SALA DE INTERROGATÓRIO
/** Sala cinza: mesa de metal no meio (tampo .76) com luz fria em cima; Otávio em (0, 0, −.8) virado para +z, Karen em (0, 0, .8) virada para −z; espelho falso na parede +x. */
export function interrogatorio(c, o = {}) {
  c.add(new THREE.AmbientLight('#8A98A8', .25)); c.add(new THREE.HemisphereLight('#A8B8C8', '#2A2A30', .35));
  const g = new THREE.Group(); c.add(g); const W = 4.4, D = 4, H = 2.7; caixaSala(g, W, D, H, ['granilite', '#6A6E74', '#5E6268'], '#8A8E94', { frente: false, rodape: '#3A3E44' });
  const mesa = new THREE.Group(); g.add(mesa); mesa.add(rb(1.4, .05, .8, '#9AA0A8', 0, .74, 0, { out: .008 })); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesa.add(bx(.05, .72, .05, '#6A7078', a * .64, .36, b * .34)); mesa.add(cyl(.03, .03, .04, '#C8CCD4', 0, .78, -.2, { seg: 8 }));
  for (const z of [-.8, .8]) { const cd = M.cadeira('#5A5E66'); at(cd, 0, 0, z, z > 0 ? Math.PI : 0); g.add(cd); }
  const lp = new THREE.Group(); at(lp, 0, H, 0); g.add(lp); lp.add(cyl(.005, .005, .6, '#2A2A30', 0, -.3, 0, { seg: 4 })); lp.add(tm(new THREE.ConeGeometry(.3, .2, 20, 1, true), toon('#3A3E44', { side: THREE.DoubleSide }), { pos: [0, -.68, 0] }));
  const sp = new THREE.SpotLight('#E8F4FF', 7.5, 4, .7, .5, 1.3); sp.position.set(0, H - .45, 0); sp.target.position.set(0, 0, 0); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); g.add(sp, sp.target);
  const esp = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.0), new THREE.MeshStandardMaterial({ color: '#1A1E24', roughness: .1, metalness: .8 })); esp.position.set(W / 2 - .015, 1.5, 0); esp.rotation.y = -Math.PI / 2; g.add(esp);
  return { g, mesa, otavio: [0, 0, -.8], karen: [0, 0, .8], tampo: .77 };
}

// ============================================================= PADARIA (dentro) / CANO DO RATO
/** Padaria por dentro: balcão de vidro com pães, TV alta no canto em (2.2, 2.2, −1.9) (tv), gente de costas no balcão. */
export function padaria(c, o = {}) {
  luzToon(c, { r: 7, pos: [2, 5, 4], ki: .9, hemi: 1.1, sky: '#FFF4E0', ground: '#B89870', key: '#FFE8C0' }); c.add(new THREE.AmbientLight('#FFE8C8', .3));
  const g = new THREE.Group(); c.add(g); const W = 6, D = 4.4, H = 2.9; caixaSala(g, W, D, H, ['xadrez', '#F4F1EA', '#B8402A'], '#F4E2C0', { frente: false, rodape: '#B8402A', ladrilho: .5 });
  const bal = new THREE.Group(); at(bal, -.5, 0, -.9); g.add(bal); bal.add(rb(3.6, .9, .7, '#C8A070', 0, .45, 0, { out: .01 })); bal.add(bx(3.5, .45, .6, toon('#CFE8F0', { transparent: true, opacity: .3 }), 0, 1.12, 0)); for (let i = 0; i < 14; i++) bal.add(sph(.07, '#D8A050', -1.5 + (i % 7) * .5, .98, -.1 + Math.floor(i / 7) * .2, { seg: 8 }));
  const tv = M.tvTela(1.0, .56); tv.position.set(2.2, 2.2, -D / 2 + .25); tv.rotation.y = -.3; g.add(tv); const sup = bx(1.1, .64, .08, '#141418', 2.2, 2.2, -D / 2 + .2); sup.rotation.y = -.3; g.add(sup);
  for (let i = 0; i < 6; i++) g.add(bx(.5, .04, .25, '#8A5A3A', -2.5 + i * .8, 1.9, -D / 2 + .15)); const l = new THREE.PointLight('#FFD8A0', 5, 6, 1.4); l.position.set(0, H - .3, 0); g.add(l);
  return { g, tv, balcao: [-.5, .9, -.9] };
}
/** Cano de PVC (túnel do rato): tubo no eixo z, de z = 0 até z = −3, raio .05 (escala real); luz no fim do cano (luzFim.intensity). */
export function cano(c, o = {}) {
  c.add(new THREE.AmbientLight('#1A1A20', .4)); const g = new THREE.Group(); c.add(g);
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 3.2, 24, 20, true), toon('#C8CCD0', { side: THREE.BackSide })); tubo.rotation.x = Math.PI / 2; tubo.position.z = -1.5; g.add(tubo);
  for (let i = 0; i < 6; i++) g.add(tm(new THREE.TorusGeometry(.05, .004, 6, 24), toon('#A8ACB0'), { pos: [0, 0, -i * .55] }));
  const fim = new THREE.Mesh(new THREE.CircleGeometry(.05, 24), basic('#FFF4D8')); fim.position.z = -3.05; g.add(fim); const luzFim = new THREE.PointLight('#FFF0D0', 1, 2, 1.5); luzFim.position.set(0, 0, -2.9); g.add(luzFim);
  const perto = new THREE.PointLight('#C8D8FF', .5, .9, 1.4); perto.position.set(0, .02, -.1); g.add(perto); const gota = []; for (let i = 0; i < 6; i++) g.add(sph(.003, toon('#8AB8D8'), Math.sin(i) * .03, -.045, -.3 - i * .4, { seg: 6 }));
  return { g, luzFim, fim, perto, raio: .05 };
}
