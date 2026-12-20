// Efeitos-assinatura de "E se você pudesse virar qualquer animal?":
//  transforma() — corpo encolhe/cresce numa espiral de partículas (DOURADA no Guilherme, ESCURA no Otávio), olhos brilham primeiro, roupa cai.
//  cheiro() — cheiros como fumaça colorida no ar (visão de cachorro); o rastro do Otávio é laranja-escuro e se mexe sozinho.
//  penas()/pelos() — partículas no ar. mala() com o adesivo vermelho rasgado. maco() de dinheiro. quadroCaso() de cortiça. roupaChao().
import * as THREE from 'three';
import { sprite } from './efeitos.js';
import { tm, cyl, sph, bx, rb, toon, ctex, toonTex } from './motor/toon.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

export const DOURADO = ['#FFD25A', '#FFE9A0', '#F2A83A'];
export const ESCURO = ['#2A1030', '#4A1A3A', '#140A18'];

/**
 * Transformação. de / para: { root, escala (1), olho?: () => [x,y,z] } — root é o Group que encolhe/cresce.
 * o.centro [x,y,z] (meio do corpo), o.alt (altura da espiral), o.cor 'dourado'|'escuro', o.t0, o.dur (s), o.roupa (Group que cai no chão).
 * Devolve upd(t) → u (0..1).
 */
export function transforma(c, de, para, o = {}) {
  const esc = o.cor === 'escuro'; const cores = esc ? ESCURO : DOURADO; const N = o.n || 90, R = rng(o.seed || 11); const alt = o.alt || 1.2, rad = o.raio || .6;
  const P = []; for (let i = 0; i < N; i++) { const s = sprite(cores[i % 3], (o.tam || .05) * (.5 + R()), 0, !esc); s.userData = { a: R() * 6.28, h: R(), d: R() * .25, r: .6 + R() * .6 }; c.add(s); P.push(s); }
  const flash = sprite(esc ? '#6A2A7A' : '#FFF2C0', (o.flash || 2.2), 0, true); c.add(flash);
  const brilhoOlho = [sprite(esc ? '#C83AFF' : '#FFE070', .18, 0), sprite(esc ? '#C83AFF' : '#FFE070', .18, 0)]; brilhoOlho.forEach((s) => c.add(s));
  const e0 = de?.escala ?? 1, e1 = para?.escala ?? 1; const cen = new THREE.Vector3(...(o.centro || [0, .6, 0]));
  const roupa = o.roupa; const r0 = roupa ? roupa.position.clone() : null;
  if (para) para.root.scale.setScalar(.001);
  return (t) => { const u = (t - (o.t0 || 0)) / (o.dur || 1.8);
    // quem sai: olhos brilham (0–.25), encolhe girando (.15–.55)
    if (de) { const k = smooth((u - .15) / .4); de.root.visible = u < .56; const sq = 1 + Math.sin(clamp(u / .2) * Math.PI) * .06; de.root.scale.set(e0 * (1 - k) * sq, e0 * Math.max(.001, 1 - k) * (2 - sq), e0 * (1 - k) * sq); if (u > 0 && u < .56) de.root.rotation.y = (o.ry0 || 0) + k * k * 3; }
    // quem entra: cresce com "mola" (.45–1)
    if (para) { const k = clamp((u - .45) / .45); const mola = k <= 0 ? .001 : k >= 1 ? 1 : 1 - Math.cos(k * Math.PI * 2.2) * Math.exp(-k * 4) * (1 - k * .2); para.root.visible = u > .45; para.root.scale.setScalar(Math.max(.001, e1 * Math.min(1.12, mola))); }
    // espiral de partículas: sobe e aperta até o meio, depois abre
    P.forEach((s) => { const q = s.userData, v = u - q.d * .3; s.visible = v > 0 && v < 1.05; if (!s.visible) return; const fase = v < .5 ? 1 - v / .5 : (v - .5) / .5; const rr = rad * q.r * (.15 + fase * .9);
      const ang = q.a + v * 9 + (esc ? -1 : 1) * t * 1.5; s.position.set(cen.x + Math.cos(ang) * rr, cen.y - alt / 2 + (q.h * alt) * (v < .5 ? .5 + v : 1.5 - v) * .9, cen.z + Math.sin(ang) * rr);
      s.material.opacity = Math.sin(clamp(v) * Math.PI) * (esc ? .85 : .95); });
    flash.position.copy(cen); flash.material.opacity = Math.max(0, 1 - Math.abs(u - .5) / .12) * (esc ? .5 : .75);
    const op = de?.olho && u > 0 && u < .4 ? Math.sin(u / .4 * Math.PI) : 0; brilhoOlho.forEach((s, i) => { s.material.opacity = op; if (op > 0) { const p = de.olho(i); s.position.set(...p); } });
    if (roupa) { const k = clamp((u - .42) / .35); roupa.visible = u > .42; roupa.position.set(r0.x, lerp(r0.y + (o.roupaAlt || .9), r0.y, k * k), r0.z); roupa.rotation.y = k * .6; roupa.scale.y = lerp(1.6, 1, k); }
    return u; };
}

/** Pilha de roupa no chão: camiseta verde-oliva, calça jeans, tênis brancos. */
export function roupaChao(o = {}) { const g = new THREE.Group(); const cam = o.camisa || '#6E7A3A', cal = o.calca || '#3E5E8E';
  const p1 = rb(.42, .05, .36, cal, .05, .025, .02, { r: .03, out: .004 }); p1.rotation.y = .4; g.add(p1);
  const p2 = rb(.4, .05, .34, cam, -.04, .06, -.02, { r: .04, out: .004 }); p2.rotation.y = -.3; g.add(p2);
  for (const s of [-1, 1]) { const te = rb(.1, .07, .22, o.tenis || '#F4F4F0', .25 + s * .06, .035, .15 + s * .04, { r: .03, out: .004 }); te.rotation.y = s * .5; g.add(te); }
  return g; }

/** Partículas que flutuam (penas, pelos, pólen, poeira) numa caixa. Devolve upd(t). */
export function flutua(c, box, o = {}) { const R = rng(o.seed || 5); const S = []; const [cx, cy, cz, w, h, d] = box;
  for (let i = 0; i < (o.n || 40); i++) { const s = o.pena ? pena(o.cor || '#C8CCD4') : sprite(o.cor || '#FFF2D8', (o.tam || .03) * (.5 + R()), o.op ?? .6, o.add ?? true); s.userData = { x: cx + (R() - .5) * w, y: cy + R() * h, z: cz + (R() - .5) * d, f: R() * 6, v: .1 + R() * .3 }; c.add(s); S.push(s); }
  return (t) => S.forEach((s) => { const q = s.userData; s.position.set(q.x + Math.sin(t * .7 + q.f) * .15, q.y + ((t * q.v * (o.sobe ? 1 : -1) + 100) % h) * (o.sobe ? 1 : -1) * 0 + Math.sin(t * .9 + q.f) * .08 - (o.cai ? ((t * q.v) % h) : 0), q.z + Math.cos(t * .6 + q.f) * .15); if (o.pena) { s.rotation.set(t * q.v * 2 + q.f, t * .7 + q.f, Math.sin(t + q.f) * .8); } }); }
/** Uma pena (plano com textura). */
export function pena(cor = '#C8CCD4', tam = .07) { const tx = ctex(64, 128, (x, w, h) => { x.fillStyle = cor; x.beginPath(); x.ellipse(w / 2, h / 2, w * .4, h * .46, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 3; x.beginPath(); x.moveTo(w / 2, 4); x.lineTo(w / 2, h - 4); x.stroke(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(tam * .5, tam), new THREE.MeshToonMaterial({ map: tx, transparent: true, side: THREE.DoubleSide, alphaTest: .3 })); return m; }

/** Explosão de penas/pelos (jato com física e rotação). Devolve upd(tLocal). */
export function explodePenas(c, p0, o = {}) { const R = rng(o.seed || 9); const S = []; for (let i = 0; i < (o.n || 40); i++) { const m = pena(o.cores ? o.cores[i % o.cores.length] : '#C8CCD4', (o.tam || .07) * (.6 + R() * .8)); m.userData = { v: new THREE.Vector3((R() - .5) * 2, R() * 1.5 + .3, (R() - .5) * 2).multiplyScalar(o.vel || 1.6), w: (R() - .5) * 12, d: R() * .1 }; c.add(m); S.push(m); }
  return (u) => S.forEach((m) => { const q = m.userData, t = u - q.d; m.visible = t > 0 && t < (o.vida || 4); if (!m.visible) return; const ar = Math.exp(-t * 2.2), x = (1 - ar) / 2.2; m.position.set(p0[0] + q.v.x * x, p0[1] + q.v.y * x - .25 * t, p0[2] + q.v.z * x); m.rotation.set(t * q.w, t * q.w * .7, Math.sin(t * 3 + q.w) * .6); }); }

/** CHEIRO: fumaça colorida saindo de um ponto (ou seguindo um caminho). o.anima: se mexe sozinho como bicho (rastro do Otávio). Devolve upd(t, força 0..1). */
export function cheiro(c, pts, cor, o = {}) { const R = rng(o.seed || 13); const N = o.n || 40; const S = []; const curva = pts.length > 1 ? new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))) : null;
  for (let i = 0; i < N; i++) { const s = sprite(cor, (o.tam || .25) * (.6 + R() * .8), 0, o.add ?? false); s.userData = { f: R(), ph: R() * 6.28, sp: .5 + R() }; c.add(s); S.push(s); }
  const tmpv = new THREE.Vector3();
  return (t, forca = 1) => S.forEach((s, i) => { const q = s.userData; let f = (q.f + t * (o.vel || .08) * q.sp) % 1;
    if (curva) { curva.getPointAt(f, tmpv); } else { tmpv.set(...pts[0]); tmpv.y += f * (o.sobe || .8); }
    const am = o.anima ? .12 + Math.sin(t * 2.3 + q.ph) * .08 : .06; s.position.set(tmpv.x + Math.sin(t * 1.7 + q.ph) * am, tmpv.y + Math.sin(t * 2.1 + q.ph * 1.3) * am * .7, tmpv.z + Math.cos(t * 1.4 + q.ph) * am);
    if (!curva) s.position.x += (o.vento || 0) * f;
    s.material.opacity = forca * (o.op ?? .55) * Math.sin(f * Math.PI) * (o.anima ? (.75 + .25 * Math.sin(t * 5 + q.ph)) : 1); s.scale.setScalar((o.tam || .25) * (.5 + f * 1.2) * (.8 + .3 * Math.sin(q.ph))); }); }

/** MALA PRETA de couro com ADESIVO VERMELHO DE COMPANHIA AÉREA (genérico) RASGADO NA ALÇA. Origem no fundo da mala. mala.abre(u). */
export function mala(o = {}) { const g = new THREE.Group(); const W = .46, H = .12, D = .34; const couro = '#16161A';
  const base = new THREE.Group(); g.add(base); base.add(rb(W, H * .55, D, couro, 0, H * .275, 0, { r: .015, out: .005 }));
  const tampa = new THREE.Group(); tampa.position.set(0, H * .55, -D / 2); g.add(tampa); tampa.add(rb(W, H * .45, D, '#1C1C22', 0, H * .225, D / 2, { r: .015, out: .005 }));
  for (const s of [-1, 1]) base.add(bx(.035, .02, .012, '#C8B070', s * .14, H * .5, D / 2 + .004)); // fechos dourados
  // alça na frente + adesivo vermelho rasgado enrolado na alça
  const alca = new THREE.Group(); alca.position.set(0, H * .4, D / 2 + .01); base.add(alca);
  const arco = tm(new THREE.TorusGeometry(.055, .011, 8, 18, Math.PI), toon('#0E0E12'), { out: .003 }); arco.position.y = .02; alca.add(arco);
  const ades = new THREE.Mesh(new THREE.PlaneGeometry(.05, .045), new THREE.MeshToonMaterial({ map: ctex(128, 112, (x, w, h) => { x.fillStyle = '#D8202A'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, h * .6); x.lineTo(w * .8, h * .75); x.lineTo(w * .65, h * .55); x.lineTo(w * .5, h); x.lineTo(w * .3, h * .7); x.lineTo(0, h * .85); x.fill();
    x.fillStyle = '#FFFFFF'; x.font = '900 30px Inter'; x.textAlign = 'center'; x.fillText('BSB', w / 2, h * .38); x.fillRect(w * .15, h * .48, w * .7, 4); }), transparent: true, side: THREE.DoubleSide, alphaTest: .2 }));
  ades.position.set(.04, .055, .012); ades.rotation.z = -.25; alca.add(ades);
  // maços de dinheiro dentro
  const din = new THREE.Group(); din.position.y = H * .5; base.add(din); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const m = maco(); m.position.set(-.15 + i * .1, 0, -.1 + j * .1); din.add(m); }
  g.add(din); din.visible = o.dinheiro !== false;
  g.abre = (u) => { tampa.rotation.x = -u * 1.75; din.visible = o.dinheiro !== false && u > .05; };
  g.tampa = tampa; g.alca = alca; g.adesivo = ades; g.dinheiro = din; g.g = g; return g; }
/** Maço de dinheiro (verde, cinta). */
export function maco() { const g = new THREE.Group(); g.add(rb(.075, .025, .035, '#7AA86A', 0, .0125, 0, { r: .004, out: .002 })); g.add(bx(.016, .027, .037, '#E8E0C8', 0, .0125, 0)); return g; }

/** QUADRO DE CORTIÇA com fotos presas e barbante vermelho. fotos: [{ id, x, y, w, h, draw(x,W,H), rot }]; ligações [[id,id]].
 *  q.mostra(id, u) faz a foto entrar (cai e prende com tachinha). q.liga(i, u) desenha o barbante. Plano de 2.4 x 1.5 m (origem no centro). */
export function quadroCaso(fotos, ligacoes = [], o = {}) { const g = new THREE.Group(); const W = o.w || 2.4, H = o.h || 1.5;
  g.add(rb(W + .1, H + .1, .05, '#7A5232', 0, 0, -.03, { out: .006 }));
  const cort = new THREE.Mesh(new THREE.PlaneGeometry(W, H), toonTex(ctex(512, 320, (x, w, h) => { x.fillStyle = '#B88A5A'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = ['#A87A4A', '#C89A68', '#9A6E40'][i % 3]; x.fillRect((i * 97) % w, (i * 53) % h, 2, 2); } }))); g.add(cort);
  const F = {}; for (const f of fotos) { const p = new THREE.Group(); p.position.set(f.x, f.y, .01); g.add(p); const tex = ctex(Math.round(256 * f.w / Math.max(f.w, f.h) * 1.6), Math.round(256 * f.h / Math.max(f.w, f.h) * 1.6), (x, w, h) => { x.fillStyle = '#F6F2E8'; x.fillRect(0, 0, w, h); f.draw(x, w, h); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(f.w, f.h), new THREE.MeshToonMaterial({ map: tex })); p.add(m); p.rotation.z = f.rot || 0;
    const ta = sph(.018, f.tacha || '#D8202A', 0, f.h / 2 - .03, .015, { seg: 8 }); p.add(ta); p.visible = false; F[f.id] = { p, f }; }
  const fios = ligacoes.map(([a, b]) => { const A = F[a].f, B = F[b].f; const dx = B.x - A.x, dy = (B.y + B.h / 2 - .03) - (A.y + A.h / 2 - .03), L = Math.hypot(dx, dy);
    const fio = bx(1, .008, .004, '#C81E24', 0, 0, .03); fio.position.set(A.x, A.y + A.h / 2 - .03, .03); fio.rotation.z = Math.atan2(dy, dx); fio.userData = { L }; fio.visible = false; g.add(fio); return fio; });
  g.mostra = (id, u) => { const q = F[id]; if (!q) return; q.p.visible = u > 0; const k = clamp(u / .35); q.p.position.z = .01 + (1 - k) * .25; q.p.scale.setScalar(lerp(1.25, 1, k)); q.p.rotation.z = (q.f.rot || 0) + (1 - k) * .3; };
  g.liga = (i, u) => { const f = fios[i]; f.visible = u > 0; const k = clamp(u); f.scale.x = Math.max(.001, f.userData.L * k); f.position.x = F[ligacoes[i][0]].f.x + Math.cos(f.rotation.z) * f.userData.L * k / 2; f.position.y = F[ligacoes[i][0]].f.y + F[ligacoes[i][0]].f.h / 2 - .03 + Math.sin(f.rotation.z) * f.userData.L * k / 2; };
  g.F = F; return g; }
/** Retrato desenhado (cabeça + ombros) para fotos do quadro: cores de pele, cabelo, roupa. */
export function retrato(pele, cabelo, roupa, o = {}) { return (x, w, h) => { x.fillStyle = o.fundo || '#C8D0DC'; x.fillRect(w * .06, h * .06, w * .88, h * .7); x.fillStyle = roupa; x.beginPath(); x.ellipse(w / 2, h * .76, w * .34, h * .2, 0, Math.PI, 0); x.fill();
  x.fillStyle = pele; x.beginPath(); x.arc(w / 2, h * .4, w * .2, 0, 7); x.fill(); x.fillStyle = cabelo; x.beginPath(); x.arc(w / 2, h * .34, w * .21, Math.PI, 0); x.fill(); if (o.barba) { x.fillStyle = o.barba; x.beginPath(); x.arc(w / 2, h * .48, w * .15, 0, Math.PI); x.fill(); }
  x.fillStyle = '#1A1A1E'; for (const s of [-1, 1]) { x.beginPath(); x.arc(w / 2 + s * w * .07, h * .4, w * .022, 0, 7); x.fill(); } if (o.gravata) { x.fillStyle = o.gravata; x.fillRect(w / 2 - 6, h * .62, 12, h * .14); }
  if (o.legenda) { x.fillStyle = '#1E1E22'; x.font = `900 ${Math.round(h * .085)}px Inter`; x.textAlign = 'center'; x.fillText(o.legenda, w / 2, h * .9); } }; }
