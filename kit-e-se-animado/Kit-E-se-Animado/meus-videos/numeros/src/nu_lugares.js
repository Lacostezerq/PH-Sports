// Cenários de "E se você pudesse ver quantos dias cada pessoa ainda tem de vida?" (Parte D do roteiro).
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex, luzToon } from './motor/toon.js';
import { rng } from './motor/core.js';
import { plano, txt, emis } from './bil_lugares.js';
import { rua, ceu } from './lugares2.js';
import { onibus12, PISO_ON, relogioDig } from './tc_lugares.js';
import { pontoOnibus, semaforo } from './vida.js';
import { sprite } from './efeitos.js';
import { motoEntrega } from './fx_lugares.js';
import { vidro } from './nu_comum.js';
export { PISO_ON, relogioDig, motoEntrega };
const PI = Math.PI;
export const basic = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, toneMapped: false, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });
/** Placa com desenho em canvas (plano). */
export function placaC(w, h, draw, o = {}) { const t = ctex(Math.round((o.res || 512) * (w > h ? 1 : w / h)), Math.round((o.res || 512) * (w > h ? h / w : 1)), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.luz ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: !!o.transp, side: o.duplo ? THREE.DoubleSide : THREE.FrontSide }) : new THREE.MeshToonMaterial({ map: t, transparent: !!o.transp }));
  return m; }
/** Fonte bold padrão de letreiro. */
export const letra = (x, s, cx, cy, size, cor, o = {}) => { x.font = `${o.peso || 900} ${size}px ${o.fonte || 'Inter'}`; x.textAlign = o.al || 'center'; x.textBaseline = 'middle'; if (o.borda) { x.lineWidth = o.borda; x.strokeStyle = o.cb || '#111'; x.lineJoin = 'round'; x.strokeText(s, cx, cy); } x.fillStyle = cor; x.fillText(s, cx, cy); };

// ================================================================= VEÍCULOS (rodas giram de verdade: anda(d) = metros andados)
/** Roda com raios visíveis (pra ver girar). g.gira(d). Eixo no x. */
export function roda(r = .33, larg = .22) { const g = new THREE.Group(); const p = new THREE.Group(); g.add(p); p.add(cyl(r, r, larg, '#18181C', 0, 0, 0, { rot: [0, 0, PI / 2], seg: 22, out: .008 })); p.add(cyl(r * .6, r * .6, larg + .02, '#B8BEC8', 0, 0, 0, { rot: [0, 0, PI / 2], seg: 16 }));
  for (let i = 0; i < 5; i++) p.add(bx(larg + .04, .05, r * 1.0, '#6A707A', 0, 0, 0, { rot: [i * PI / 5, 0, 0] })); p.add(cyl(r * .18, r * .18, larg + .05, '#2A2A30', 0, 0, 0, { rot: [0, 0, PI / 2], seg: 10 })); g.gira = (d) => { p.rotation.x = d / r; }; return g; }
/** Carro (frente +z). o.cor, o.viatura (preto escrito POLÍCIA + giroflex), o.taxi... Devolve g com: anda(d), porta(u) (traseira direita), pisca(t), farol(on). */
export function carro(o = {}) { const g = new THREE.Group(); const cor = o.cor || '#1A1C22', L = o.L || 4.5, W = 1.8;
  g.add(rb(W, .55, L, cor, 0, .62, 0, { out: .014, r: .16 })); g.add(rb(W * .9, .52, L * .52, cor, 0, 1.13, -.15, { out: .012, r: .14 }));
  const vm = new THREE.MeshToonMaterial({ color: o.vidro || '#22303C' });
  for (const s of [-1, 1]) g.add(tm(new THREE.PlaneGeometry(L * .46, .36), vm, { pos: [s * (W * .45 + .006), 1.15, -.15], rot: [0, s * PI / 2, 0], shadow: false }));
  g.add(tm(new THREE.PlaneGeometry(W * .78, .4), vm, { pos: [0, 1.14, -.15 + L * .26 + .006], shadow: false })); g.add(tm(new THREE.PlaneGeometry(W * .78, .38), vm, { pos: [0, 1.14, -.15 - L * .26 - .006], rot: [0, PI, 0], shadow: false }));
  const fl = []; for (const s of [-1, 1]) { const f = tm(new THREE.BoxGeometry(.32, .12, .04), emis('#FFF6D8', .9), { pos: [s * .62, .74, L / 2 + .005] }); g.add(f); fl.push(f); g.add(tm(new THREE.BoxGeometry(.34, .1, .04), emis('#FF2A2A', .8), { pos: [s * .62, .76, -L / 2 - .005] })); }
  g.add(bx(W + .04, .14, .12, '#2A2A30', 0, .42, L / 2)); g.add(bx(W + .04, .14, .12, '#2A2A30', 0, .42, -L / 2));
  const rodas = []; for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const r = roda(); r.position.set(x * (W / 2 - .06), .33, z * L * .32); g.add(r); rodas.push(r); }
  // porta traseira direita (abre pra fora)
  const pv = new THREE.Group(); pv.position.set(W / 2 + .01, 0, -.1); g.add(pv); pv.add(rb(.05, .78, 1.05, cor, 0, .84, -.52, { out: .008 })); pv.add(tm(new THREE.PlaneGeometry(.9, .34), vm, { pos: [.03, 1.15, -.52], rot: [0, PI / 2, 0], shadow: false })); pv.add(bx(.03, .03, .14, '#9A9AA0', .04, .95, -.15));
  g.porta = (u) => { pv.rotation.y = -1.15 * u; };
  let gf = null; if (o.viatura) { const lat = (s) => placaC(1.7, .3, (x, w, h) => { x.clearRect(0, 0, w, h); letra(x, 'POLÍCIA', w / 2, h / 2, h * .78, '#FFFFFF'); }, { transp: true, luz: true }); for (const s of [-1, 1]) { const p = lat(s); p.position.set(s * (W / 2 + .012), .68, 0); p.rotation.y = s * PI / 2; g.add(p); }
    gf = new THREE.Group(); gf.position.set(0, 1.42, -.15); g.add(gf); gf.add(bx(1.1, .1, .24, '#1A1A20', 0, 0, 0)); const az = tm(new THREE.BoxGeometry(.48, .11, .22), basic('#3A6AFF'), { pos: [-.28, .02, 0] }), vm2 = tm(new THREE.BoxGeometry(.48, .11, .22), basic('#FF2A2A'), { pos: [.28, .02, 0] }); gf.add(az, vm2);
    const la = new THREE.PointLight('#3A6AFF', 0, 10, 1.5), lv = new THREE.PointLight('#FF2A2A', 0, 10, 1.5); la.position.set(-.5, .4, 0); lv.position.set(.5, .4, 0); gf.add(la, lv); gf.L = [az, vm2, la, lv]; }
  g.pisca = (t, f = 1) => { if (!gf) return; const on = Math.floor(t * 5 + g.position.x * .3) % 2; const [az, vm2, la, lv] = gf.L; az.material.color.set(on ? '#3A6AFF' : '#0A1430'); vm2.material.color.set(on ? '#300A0A' : '#FF2A2A'); la.intensity = on ? 6 * f : 0; lv.intensity = on ? 0 : 6 * f; };
  g.anda = (d) => rodas.forEach((r) => r.gira(d)); g.farol = (on) => fl.forEach((f) => { f.material.emissiveIntensity = on ? 1.6 : .2; }); g.L = L; g.W = W; return g; }
/** Ambulância (frente +z): portas traseiras abrem (portas(u)), giroflex vermelho. */
export function ambulancia() { const g = new THREE.Group(); const L = 5.4, W = 2.1;
  g.add(rb(W, 2.0, L * .7, '#F6F6F2', 0, 1.45, -L * .15, { out: .016, r: .1 })); g.add(rb(W * .96, 1.15, L * .3, '#F6F6F2', 0, 1.02, L * .35, { out: .014, r: .14 })); g.add(bx(W + .02, .26, L * .7, '#D8202A', 0, 1.2, -L * .15));
  const vm = new THREE.MeshToonMaterial({ color: '#22303C' }); g.add(tm(new THREE.PlaneGeometry(W * .8, .5), vm, { pos: [0, 1.38, L * .5 + .006], shadow: false }));
  for (const s of [-1, 1]) { const cr = placaC(.7, .7, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#D8202A'; x.fillRect(w * .38, h * .1, w * .24, h * .8); x.fillRect(w * .1, h * .38, w * .8, h * .24); }, { transp: true }); cr.position.set(s * (W / 2 + .012), 1.85, -L * .2); cr.rotation.y = s * PI / 2; g.add(cr); }
  const portas = []; for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * W / 2, 0, -L * .5); g.add(p); p.add(rb(W / 2 - .02, 1.9, .05, '#F2F2EE', -s * (W / 4), 1.45, -.03, { out: .008 })); p.add(tm(new THREE.PlaneGeometry(.6, .5), vm, { pos: [-s * W / 4, 1.85, -.06], rot: [0, PI, 0], shadow: false })); portas.push([p, s]); }
  const gf = []; for (const s of [-1, 1]) { const l = tm(new THREE.BoxGeometry(.3, .12, .2), basic('#FF2A2A'), { pos: [s * .5, 2.5, L * .15] }); g.add(l); gf.push(l); } const pl = new THREE.PointLight('#FF3030', 0, 12, 1.6); pl.position.set(0, 2.8, L * .1); g.add(pl);
  const rodas = []; for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const r = roda(.4, .26); r.position.set(x * (W / 2 - .08), .4, z * L * .3); g.add(r); rodas.push(r); }
  g.portas = (u) => portas.forEach(([p, s]) => { p.rotation.y = s * 1.9 * u; }); g.pisca = (t) => { const on = Math.floor(t * 4) % 2; gf.forEach((l, i) => l.material.color.set((on + i) % 2 ? '#FF2A2A' : '#3A0A0A')); pl.intensity = on ? 5 : 1; };
  g.anda = (d) => rodas.forEach((r) => r.gira(d)); g.L = L; return g; }
/** Caminhão baú (frente +z), cabine com porta (porta(u)). */
export function caminhao(cor = '#2E6FB8') { const g = new THREE.Group(); g.add(rb(2.4, 2.7, 6.5, '#ECECE6', 0, 2.05, -1.2, { out: .016, r: .06 })); g.add(rb(2.3, 2.0, 1.9, cor, 0, 1.6, 2.9, { out: .014, r: .14 })); g.add(bx(2.4, .3, 8.6, '#2A2A30', 0, .55, -.1));
  const vm = new THREE.MeshToonMaterial({ color: '#22303C' }); g.add(tm(new THREE.PlaneGeometry(2.0, .8), vm, { pos: [0, 2.05, 3.86], shadow: false })); const pv = new THREE.Group(); pv.position.set(1.16, 0, 3.6); g.add(pv); pv.add(rb(.05, 1.5, 1.2, cor, 0, 1.6, -.6, { out: .008 })); pv.add(tm(new THREE.PlaneGeometry(.8, .5), vm, { pos: [.03, 2.0, -.6], rot: [0, PI / 2, 0], shadow: false }));
  g.add(bx(.5, .08, .3, '#4A4A50', 1.3, .7, 3.0)); g.add(bx(.5, .08, .3, '#4A4A50', 1.3, 1.1, 3.0));
  const rodas = []; for (const [x, z] of [[1, 3.0], [-1, 3.0], [1, -2.6], [-1, -2.6], [1, -3.7], [-1, -3.7]]) { const r = roda(.5, .3); r.position.set(x * 1.05, .5, z); g.add(r); rodas.push(r); }
  g.porta = (u) => { pv.rotation.y = 1.2 * u; }; g.anda = (d) => rodas.forEach((r) => r.gira(d)); return g; }

// ================================================================= C01 — ÔNIBUS 875 (por dentro e por fora)
/** Ônibus 875 com freio de mão (alavanca à direita do banco do motorista). B = grupo que balança (ponha os passageiros nele).
 *  Devolve { B, g (ônibus), U (userData), freio(u), balanca(t, f), assento(i, lado) → [x, z] local, PUX (ponto da manopla, local do ônibus) }. Frente para −z. */
export function onibus875(c, o = {}) { const B = new THREE.Group(); c.add(B); const g = onibus12({ letreiro: '875  CENTRO / SÉ', num: '875', linha: 'LINHA 875' }); B.add(g); const U = g.userData;
  const fr = new THREE.Group(); fr.position.set(-.32, PISO_ON + .52, U.F + 1.05); g.add(fr); fr.add(rb(.14, .12, .34, '#2A2C32', 0, -.06, 0, { out: .005 })); fr.add(cyl(.05, .05, .52, '#3A3D44', 0, -.32, 0, { seg: 10 }));
  const alav = new THREE.Group(); fr.add(alav); alav.add(cyl(.02, .02, .4, '#4A4E56', 0, .2, 0, { seg: 8 })); alav.add(cyl(.036, .036, .13, '#D8302A', 0, .42, 0, { seg: 12, out: .004 })); alav.rotation.x = -.55;
  const freio = (u) => { alav.rotation.x = -.55 + 1.05 * u; };
  if (U.relogio) U.relogio.set(o.hora || '06:52', '#FF8A2A');
  // barrinha amarela de segurar no alto de cada encosto
  for (const a of U.assentos || []) g.add(cyl(.017, .017, .7, '#F2C230', a.x, PISO_ON + 1.1, a.z + .25, { rot: [0, 0, PI / 2], seg: 8 }));
  // vidro escuro espelhado (janela da esquerda onde o sol não bate): o reflexo do Guilherme
  const esp = vidro(1.5, 1.4, { cor: o.corVidro || '#606A7A', res: 1024 }); esp.position.set(-U.W / 2 + .04, 1.8, 1.55); esp.rotation.y = PI / 2; g.add(esp);
  const balanca = (t, f = 1) => { B.rotation.z = (Math.sin(t * 1.7) * .006 + Math.sin(t * 4.1) * .002) * f; B.position.y = Math.abs(Math.sin(t * 3.3)) * .012 * f; B.rotation.x = Math.sin(t * 1.1) * .003 * f; };
  const assento = (i, lado) => [lado * .78, U.F + 2.9 + i * 1.08];
  const puxador = () => { alav.updateWorldMatrix(true, false); const v = alav.localToWorld(new THREE.Vector3(0, .42, 0)); return [v.x, v.y, v.z]; };
  return { B, g, U, freio, alav, balanca, assento, puxador, esp, SENTA: PISO_ON + .5 }; }
/** Rua da manhã (dourada) pra ver pela janela: rua longa; mover R.g.position.z simula o ônibus andando. */
export function ruaManha(c, o = {}) { const R = rua(c, { tipo: o.tipo || 'lojas', hora: o.hora || 'dia', seed: o.seed || 33, z0: -300, z1: 120, largura: 10, incl: o.incl || 0, carros: o.carros || [[-1, -60, '#3E7CC8'], [1, -20, '#F4F1EA'], [-1, 40, '#C8302A']] }); return R; }
/** C02 — ladeira (a rua desce para +z) com o ponto lotado embaixo em z = zp (lado +x). Devolve R com R.w(x,y,z) (local → mundo), R.ponto. */
export function ladeira(c, o = {}) { const R = rua(c, { tipo: 'lojas', hora: 'dia', seed: 47, z0: -160, z1: 90, largura: 9, incl: o.incl ?? 5, carros: [] });
  const zp = o.zp ?? 34.5; const p = pontoOnibus(); p.position.set(-R.RW / 2 - 2.1, .16, zp); p.rotation.y = PI / 2; R.g.add(p); R.ponto = p; R.zp = zp;
  R.w = (x, y, z) => { const v = new THREE.Vector3(x, y, z); R.g.updateMatrixWorld(true); R.g.localToWorld(v); return [v.x, v.y, v.z]; }; return R; }

// ================================================================= C16 — SALA DO MAPA
/** Textura de grade ciano. */
function gradeTex() { const t = ctex(256, 256, (x, w, h) => { x.fillStyle = '#040B22'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(70,220,255,.95)'; x.lineWidth = 3; x.strokeRect(0, 0, w, h); x.strokeStyle = 'rgba(70,200,255,.28)'; x.lineWidth = 1.5; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); return t; }
/** Material holograma (aditivo, sem sombra). */
export const holoM = (cor = '#4AE0FF', op = .35) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
/** Caixa holográfica (miolo fraco + arestas fortes). */
export function holoCaixa(w, h, d, cor = '#4AE0FF', op = .16) { const g = new THREE.Group(); const geo = new THREE.BoxGeometry(w, h, d); const m = new THREE.Mesh(geo, holoM(cor, op)); g.add(m); const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: cor, transparent: true, opacity: .9, toneMapped: false })); g.add(e); g.fill = m; g.edge = e;
  g.cor = (c2) => { m.material.color.set(c2); e.material.color.set(c2); }; g.op = (a) => { m.material.opacity = op * a; e.material.opacity = .9 * a; }; return g; }
/** Linha holográfica entre pontos. */
export function holoLinha(pts, cor = '#4AE0FF', op = .9) { const geo = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p))); return new THREE.Line(geo, new THREE.LineBasicMaterial({ color: cor, transparent: true, opacity: op, toneMapped: false })); }
/** Transforma um ator em holograma (ciano, transparente). */
export function holografa(k, cor = '#4AE0FF', op = .45) { const m = holoM(cor, op); k.root.traverse((n) => { if (n.isMesh) { n.material = n.material && n.material.side === THREE.BackSide ? holoM(cor, op * .6) : m; n.castShadow = false; } }); if (k.sombra) k.sombra.visible = false; k.holo = m; return k; }
/** Placa holográfica com texto/desenho (sempre de frente se o.billboard). */
export function holoPlaca(w, h, draw, o = {}) { const t = ctex(Math.round(512 * Math.min(1, w / h)), Math.round(512 * Math.min(1, h / w)), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: o.normal ? THREE.NormalBlending : THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide })); m.tex = t; return m; }
/** Sala do Mapa: espaço azul-marinho infinito, chão de grade ciano (acende onde pisa: S.pisa(x, z, t)), mesa holográfica redonda opcional em (0,0,0).
 *  Devolve S = { g, mesa, topo (y do tampo), passos, upd(t) }. */
export function salaMapa(c, o = {}) { c.background = new THREE.Color('#030A24'); c.fog = new THREE.Fog('#030A24', 14, 46);
  c.add(new THREE.HemisphereLight('#6AB8FF', '#081838', 1.3)); const k = new THREE.DirectionalLight('#B8E8FF', 1.3); k.position.set(3, 8, 5); c.add(k); c.add(new THREE.AmbientLight('#3A6AB8', .5));
  const g = new THREE.Group(); c.add(g);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshBasicMaterial({ map: gradeTex(), toneMapped: false })); chao.rotation.x = -PI / 2; g.add(chao); chao.material.map.repeat.set(120, 120);
  // reflexo fraco do chão: brilho azulado no centro
  const gl = sprite('#2A7AFF', 18, .18); gl.position.set(0, .05, 0); g.add(gl);
  // poeira de luz subindo
  const part = []; const R = rng(3); for (let i = 0; i < 60; i++) { const s = sprite('#6AE0FF', .06 + R() * .06, .7); s.position.set((R() - .5) * 18, R() * 6, (R() - .5) * 18 - 2); s.v = .15 + R() * .3; g.add(s); part.push(s); }
  let mesa = null, topo = 0; if (o.mesa !== false) { mesa = new THREE.Group(); g.add(mesa); topo = .95; mesa.add(cyl(1.6, 1.75, .12, '#0A1840', 0, topo - .06, 0, { seg: 48 })); mesa.add(cyl(.5, .8, topo - .1, '#0A1636', 0, (topo - .1) / 2, 0, { seg: 24 }));
    const anel = new THREE.Mesh(new THREE.TorusGeometry(1.68, .025, 6, 80), basic('#4AE0FF')); anel.rotation.x = PI / 2; anel.position.y = topo; mesa.add(anel); const an2 = new THREE.Mesh(new THREE.TorusGeometry(.75, .015, 6, 60), basic('#4AE0FF', .6, true)); an2.rotation.x = PI / 2; an2.position.y = .02; mesa.add(an2); }
  // passos: anéis que acendem no chão
  const passos = []; for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(.05, .5, 32), basic('#6AF0FF', 0, true)); r.rotation.x = -PI / 2; r.position.y = .01; g.add(r); passos.push({ r, t0: -99 }); } let ip = 0;
  const S = { g, mesa, topo, chao };
  S.pisa = (x, z, t) => { const p = passos[ip++ % passos.length]; p.r.position.x = x; p.r.position.z = z; p.t0 = t; };
  /** Liga os passos de um ator: chama a cada quadro; detecta o pé que desceu (y baixo) e acende ali. */
  const pes = new Map(); S.pegadas = (kk, t) => { for (const s of ['L', 'R']) { const an = kk.legs[s].an; const v = new THREE.Vector3(); an.getWorldPosition(v); const key = kk.root.id + s; const st = pes.get(key) || { baixo: false }; const b = v.y < .14; if (b && !st.baixo) S.pisa(v.x, v.z, t); st.baixo = b; pes.set(key, st); } };
  S.upd = (t) => { part.forEach((s, i) => { s.position.y = (s.position.y + .0) ; s.position.y = ((t * s.v + i * .37) % 6); s.material.opacity = .5 * Math.sin(Math.PI * s.position.y / 6); });
    passos.forEach((p) => { const a = t - p.t0; const on = a >= 0 && a < 1.2; p.r.material.opacity = on ? .8 * (1 - a / 1.2) : 0; p.r.scale.setScalar(on ? .6 + a * 1.6 : 1); }); };
  return S; }
/** Pouso na sala: anel grande que acende no chão em (x,z) a partir de t0. fn(t). */
export function anelPouso(c, x, z, t0, cor = '#6AF0FF') { const r = new THREE.Mesh(new THREE.RingGeometry(.2, .35, 48), basic(cor, 0, true)); r.rotation.x = -PI / 2; r.position.set(x, .015, z); c.add(r); return (t) => { const a = t - t0; const on = a >= 0 && a < 1.6; r.material.opacity = on ? .9 * (1 - a / 1.6) : 0; r.scale.setScalar(on ? 1 + a * 6 : 1); }; }

// ================================================================= MAPA 3D DA GRANDE SÃO PAULO (maquete na mesa)
/** Mapa: disco com rios, rodovias, prédios em miniatura e a MANCHA. o.raio. Devolve M = { g, mancha(vermelho 0..1, verde 0..1), linhaBand(on), marcador58, predios, vaga(t, on) }.
 *  Mauá fica a sudeste (x+, z+). A mancha cobre o centro; o verde avança de Mauá pro centro. */
export function mapaSP(o = {}) { const g = new THREE.Group(); const Rr = o.raio || 1.5; const R = rng(8);
  const base = holoPlaca(Rr * 2, Rr * 2, (x, w, h) => { const cx = w / 2, cy = h / 2; x.fillStyle = 'rgba(20,80,180,.55)'; x.beginPath(); x.arc(cx, cy, w * .49, 0, 7); x.fill(); x.strokeStyle = 'rgba(90,220,255,.9)'; x.lineWidth = 4; x.stroke();
    x.strokeStyle = 'rgba(90,200,255,.35)'; x.lineWidth = 1; for (let i = 1; i < 10; i++) { x.beginPath(); x.moveTo(i * w / 10, 0); x.lineTo(i * w / 10, h); x.moveTo(0, i * h / 10); x.lineTo(w, i * h / 10); x.stroke(); }
    x.strokeStyle = 'rgba(80,170,255,.95)'; x.lineWidth = 7; x.beginPath(); x.moveTo(w * .05, h * .42); x.bezierCurveTo(w * .3, h * .5, w * .45, h * .38, w * .62, h * .45); x.bezierCurveTo(w * .75, h * .5, w * .85, h * .42, w * .96, h * .4); x.stroke(); // Tietê
    x.beginPath(); x.moveTo(w * .4, h * .95); x.bezierCurveTo(w * .42, h * .7, w * .38, h * .55, w * .45, h * .42); x.stroke(); // Pinheiros
    x.strokeStyle = 'rgba(255,230,120,.95)'; x.lineWidth = 4; for (const a of [0, .9, 1.8, 2.7, 3.6, 4.5, 5.4]) { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * w * .5, cy + Math.sin(a) * h * .5); x.stroke(); } x.beginPath(); x.arc(cx, cy, w * .22, 0, 7); x.stroke(); }, { normal: false });
  base.rotation.x = -PI / 2; base.position.y = .005; g.add(base);
  // prédios em miniatura (mais altos no centro)
  const pr = []; const mp = holoM('#6AD8FF', .3); for (let i = 0; i < 170; i++) { const a = R() * PI * 2, d = Math.pow(R(), .7) * Rr * .9; const x = Math.cos(a) * d, z = Math.sin(a) * d; const h = .03 + (1 - d / Rr) * .28 * R() + .02; const m = new THREE.Mesh(new THREE.BoxGeometry(.05, h, .05), mp.clone()); m.position.set(x, h / 2, z); g.add(m); pr.push(m); }
  // mancha (canvas redesenhado)
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const mm = new THREE.Mesh(new THREE.PlaneGeometry(Rr * 2, Rr * 2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); mm.rotation.x = -PI / 2; mm.position.y = .02; g.add(mm);
  let ult = ''; const MAUA = [.78, .7]; // posição de Mauá no canvas (0..1)
  const mancha = (vm, vd = 0, t = 0) => { const pul = .85 + .15 * Math.sin(t * 4); const key = (vm * 40 | 0) + '_' + (vd * 60 | 0) + '_' + (pul * 8 | 0); if (key === ult) return; ult = key; const x = cv.getContext('2d'); x.clearRect(0, 0, 512, 512); if (vm <= 0) { tx.needsUpdate = true; return; }
    const r = 230 * vm; const gr = x.createRadialGradient(240, 250, 0, 240, 250, r); gr.addColorStop(0, `rgba(255,40,40,${.75 * pul})`); gr.addColorStop(.8, `rgba(255,30,30,${.55 * pul})`); gr.addColorStop(1, 'rgba(255,30,30,0)'); x.fillStyle = gr; x.beginPath(); x.arc(240, 250, r, 0, 7); x.fill();
    x.strokeStyle = `rgba(255,90,90,${pul})`; x.lineWidth = 5; x.beginPath(); x.arc(240, 250, r * .92, 0, 7); x.stroke();
    if (vd > 0) { x.save(); x.beginPath(); x.arc(240, 250, r, 0, 7); x.clip(); x.globalCompositeOperation = 'source-atop'; const rg = 560 * vd; const g2 = x.createRadialGradient(MAUA[0] * 512, MAUA[1] * 512, 0, MAUA[0] * 512, MAUA[1] * 512, rg); g2.addColorStop(0, 'rgba(60,255,110,.95)'); g2.addColorStop(.92, 'rgba(60,255,110,.9)'); g2.addColorStop(1, 'rgba(60,255,110,0)');
      x.fillStyle = g2; x.fillRect(0, 0, 512, 512); x.restore(); }
    tx.needsUpdate = true; };
  mancha(0);
  const toMap = (u, v) => [(u - .5) * Rr * 2, (v - .5) * Rr * 2];
  // Bandeirantes (sai pro noroeste) + KM 58 fora da mancha
  const [bx0, bz0] = toMap(.47, .49), [bx1, bz1] = toMap(.08, .06); const band = holoLinha([[bx0, .03, bz0], [bx1, .03, bz1]], '#FFE060', 0); g.add(band);
  const km = holoPlaca(.36, .14, (x, w, h) => { x.fillStyle = 'rgba(20,160,70,.9)'; x.fillRect(0, 0, w, h); letra(x, 'KM 58', w / 2, h / 2, h * .7, '#FFFFFF'); }, { normal: true }); km.position.set(bx1 + .1, .22, bz1 + .05); g.add(km); km.visible = false;
  const [mx, mz] = toMap(...MAUA); const maua = holoPlaca(.4, .14, (x, w, h) => { letra(x, 'MAUÁ', w / 2, h / 2, h * .8, '#FFFFFF', { borda: 8, cb: '#C81A1A' }); }, { normal: true }); maua.position.set(mx, .3, mz); g.add(maua); maua.visible = false;
  const pino = new THREE.Mesh(new THREE.ConeGeometry(.04, .12, 12), basic('#FF3A3A')); pino.rotation.x = PI; pino.position.set(mx, .08, mz); g.add(pino); pino.visible = false;
  const M = { g, mancha, band, km, maua, pino, pr, toMap, MAUA: [mx, mz], CENTRO: toMap(.47, .49), Rr };
  M.cinza = (u) => pr.forEach((m) => { const d = Math.hypot(m.position.x - mx, m.position.z - mz); const on = d < u * Rr * 2.2; m.material.color.set(on ? '#5A5A66' : '#6AD8FF'); });
  return M; }
/** Enxame de numerozinhos subindo (vaga-lumes). n, raio, texto. upd(t, on). */
export function vagalumes(c, n, area, txtF, o = {}) { const L = []; const R = rng(o.seed || 4); const cache = {};
  const tex = (s) => cache[s] || (cache[s] = ctex(96, 64, (x, w, h) => { x.font = "800 52px 'IBM Plex Mono', monospace"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = o.cor || '#FF2A2A'; x.shadowBlur = 14; x.fillStyle = o.cor || '#FF3A3A'; x.fillText(s, w / 2, h / 2 + 3); }));
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(txtF(i)), transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); const [cx, cz, r] = area; const a = R() * PI * 2, d = Math.sqrt(R()) * r; s.position.set(cx + Math.cos(a) * d, 0, cz + Math.sin(a) * d); s.ph = R(); s.v = .3 + R() * .5; s.sz = (o.tam || .07) * (.7 + R() * .6); c.add(s); L.push(s); }
  return (t, on = 1, alt = 1.2) => L.forEach((s) => { const y = ((t * s.v * .3 + s.ph) % 1); s.position.y = (o.y0 || .05) + y * alt; s.material.opacity = on * Math.sin(Math.PI * y); s.scale.set(s.sz * 1.5, s.sz, 1); s.visible = on > 0; }); }
