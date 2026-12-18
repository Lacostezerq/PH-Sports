// Peças e efeitos 3D do vídeo Fênix: regeneração (âmbar do Guilherme, vermelho-escuro do Dante), faca, comidas, gelo, nitrogênio, vapor, clarões.
// Nada de sangue realista: ferida = brilho âmbar + peninhas douradas + "zíper de luz".
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex } from './motor/toon.js';
import { sprite } from './efeitos.js';
import { rng } from './motor/core.js';

const PI = Math.PI;
const cl = (x) => Math.max(0, Math.min(1, x));
export const AMBAR = ['#FFB020', '#FFD860', '#FF8A10'];
export const VERMELHO = ['#8A1010', '#C42020', '#5A0808'];

/** Pena de luz (sprite plano em forma de pena). */
const penaTex = {}; const penaT = (cor) => penaTex[cor] || (penaTex[cor] = ctex(64, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, h * .5); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.35, cor); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.beginPath(); x.ellipse(w / 2, h / 2, w * .3, h * .46, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 3; x.beginPath(); x.moveTo(w / 2, h * .1); x.lineTo(w / 2, h * .9); x.stroke(); }));
/** Regeneração: devolve fn(p:[x,y,z], u) — u = segundos desde o começo da cura (−1 = desligado). Brilho, luz, peninhas subindo e faíscas.
 *  o.cor: 'ambar' (Guilherme) | 'dante' (vermelho-escuro). */
export function regen(c, o = {}) { const D = o.cor === 'dante'; const cores = D ? VERMELHO : AMBAR; const R = rng(o.seed || 21); const N = o.n || 26;
  const gl = sprite(cores[0], .5, 0, !D); c.add(gl); const nu = sprite(D ? '#FF4030' : '#FFF0B0', .18, 0); c.add(nu); const luz = new THREE.PointLight(D ? '#C02010' : '#FFB030', 0, 3, 1.6); c.add(luz);
  const P = []; for (let i = 0; i < N; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: penaT(cores[i % 3]), transparent: true, depthWrite: false, blending: D ? THREE.NormalBlending : THREE.AdditiveBlending, fog: false }));
    const s = (o.tam || .07) * (.6 + R() * .8); m.scale.set(s * .5, s, 1); m.userData = { v: [(R() - .5) * 1.4, .5 + R() * 1.2, (R() - .5) * 1.4], d: R() * .35, w: (R() - .5) * 6 }; m.visible = false; c.add(m); P.push(m); }
  const F = []; for (let i = 0; i < 14; i++) { const s = sprite(D ? '#FF3020' : '#FFE070', .03 + R() * .03, 0); s.userData = { v: [(R() - .5) * 3, R() * 2.5, (R() - .5) * 3], d: R() * .15 }; c.add(s); F.push(s); }
  return (p, u, f = 1) => { const on = u >= 0 && u < (o.vida || 1.8); const e = on ? Math.exp(-u * 1.6) * cl(u / .08) : 0;
    gl.position.set(...p); gl.material.opacity = e * .95 * f; gl.scale.setScalar((o.raio || .5) * (1 + u * .6)); nu.position.set(...p); nu.material.opacity = e * f; luz.position.set(...p); luz.intensity = e * (D ? 6 : 9) * f;
    P.forEach((m) => { const q = m.userData, t = u - q.d; m.visible = on && t > 0 && t < 1.4; if (!m.visible) return; const ar = (1 - Math.exp(-t * 2.5)) / 2.5; m.position.set(p[0] + q.v[0] * ar + Math.sin(t * 5 + q.w) * .03, p[1] + q.v[1] * ar + t * .25, p[2] + q.v[2] * ar); m.material.opacity = (1 - t / 1.4) * f; m.material.rotation = Math.sin(t * 3 + q.w) * .5; });
    F.forEach((s) => { const q = s.userData, t = u - q.d; const vis = on && t > 0 && t < .6; s.material.opacity = vis ? (1 - t / .6) * f : 0; if (vis) s.position.set(p[0] + q.v[0] * t, p[1] + q.v[1] * t - 4.9 * t * t, p[2] + q.v[2] * t); }); };
}
/** "Zíper de luz": linha brilhante que fecha ao longo de um segmento (a→b) em d segundos. fn(a, b, u). */
export function ziper(c, cor = '#FFD040') { const m = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1, 6), new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, transparent: true })); c.add(m); const cab = sprite('#FFFFFF', .08, 0); c.add(cab);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), M = new THREE.Vector3();
  return (a, b, u, d = .5) => { const k = cl(u / d); const vis = u >= 0 && u < d + .3; m.visible = vis; cab.material.opacity = vis && k < 1 ? 1 : 0; if (!vis) return; A.set(...a); B.set(...b); const L = A.distanceTo(B) * (1 - k);
    M.lerpVectors(A, B, k + (1 - k) / 2); m.position.copy(M); m.scale.set(1, Math.max(.001, L), 1); m.lookAt(B); m.rotateX(PI / 2); m.material.opacity = 1 - cl((u - d) / .3); cab.position.lerpVectors(A, B, k); }; }

/** Faca (lâmina reflete neon). */
export function faca() { const g = new THREE.Group(); g.add(rb(.026, .1, .03, '#1A1A1E', 0, -.05, 0, { r: .008 })); const l = new THREE.Mesh(new THREE.BoxGeometry(.006, .17, .028), new THREE.MeshStandardMaterial({ color: '#E8EEF4', metalness: .95, roughness: .12 }));
  l.position.y = .085; g.add(l); g.add(bx(.04, .008, .034, '#5A5E66', 0, 0, 0)); const br = sprite('#FFFFFF', .07, 0); br.position.y = .12; g.add(br); g.brilho = br; return g; }
/** Prende um objeto na mão de um ator a cada quadro: fn(). off = [x,y,z] local da mão; rot = [rx,ry,rz] extra. */
export function naMaoDe(c, k, obj, lado = 'R', off = [0, -.07, .02], rot = [0, 0, 0]) { c.add(obj); const v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot));
  return () => { const h = k.hands[lado]; h.updateWorldMatrix(true, false); v.set(...off); h.localToWorld(v); h.getWorldQuaternion(q); obj.position.copy(v); obj.quaternion.copy(q).multiply(e); }; }

/** Cachorro-quente (pão + salsicha + molho). */
export function cachorroQuente() { const g = new THREE.Group(); g.add(rb(.05, .035, .15, '#E8B870', 0, 0, 0, { r: .015, out: .003 })); g.add(cyl(.016, .016, .17, '#B8482A', 0, .018, 0, { rot: [PI / 2, 0, 0], seg: 8 })); g.add(bx(.012, .004, .13, '#F2D030', 0, .036, 0)); return g; }
/** Pastel (meia-lua dourada) com fio de queijo opcional. */
export function pastel() { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .025, 18, 1, false, 0, PI), toon('#E8B048')); m.rotation.z = PI / 2; m.rotation.y = PI / 2; g.add(m);
  const q = bx(.006, .006, .001, '#FFE89A', 0, 0, 0); q.visible = false; g.add(q); g.queijo = q; return g; }
/** Saco de papel com pão de queijo. */
export function sacoPaoQueijo() { const g = new THREE.Group(); g.add(rb(.14, .2, .08, '#D8B888', 0, .1, 0, { r: .01, out: .004 })); for (let i = 0; i < 3; i++) g.add(sph(.03, '#F2D27A', -.03 + i * .03, .21, 0, { seg: 10 })); return g; }
export const paoQueijo = () => sph(.032, '#F2D27A', 0, 0, 0, { seg: 12, out: .003 });
/** Barra de cereal embrulhada. */
export const barraCereal = (cor = '#F2C230') => rb(.13, .025, .04, cor, 0, 0, 0, { r: .008, out: .003 });
/** Tubo de ensaio que enche de líquido âmbar (fn(n) 0..1). */
export function tuboEnsaio() { const g = new THREE.Group(); g.add(tm(new THREE.CylinderGeometry(.014, .014, .12, 10), new THREE.MeshToonMaterial({ color: '#E8F4FF', transparent: true, opacity: .4 }), { pos: [0, .06, 0] }));
  const l = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, 1, 10), new THREE.MeshBasicMaterial({ color: '#FFB020', toneMapped: false })); g.add(l); const s = sprite('#FFB020', .1, 0); s.position.y = .05; g.add(s);
  g.enche = (n) => { l.scale.y = Math.max(.001, n * .11); l.position.y = n * .055 + .003; s.material.opacity = n * .7; }; g.enche(0); return g; }
/** Papel dobrado da ordem ("CRIOPRESERVAÇÃO" sublinhado em vermelho). */
export function ordem(w = .21) { const t = ctex(256, 340, (x, W, H) => { x.fillStyle = '#F6F2E6'; x.fillRect(0, 0, W, H); x.fillStyle = '#C8A030'; x.beginPath(); x.arc(W / 2, 40, 22, 0, 7); x.fill(); x.fillStyle = '#F6F2E6'; x.beginPath(); x.arc(W / 2, 40, 14, 0, 7); x.fill();
  x.fillStyle = '#9AA0A8'; for (let i = 0; i < 10; i++) x.fillRect(30, 90 + i * 18, W - 60 - (i % 3) * 30, 6); x.fillStyle = '#1A1A20'; x.font = '900 22px Inter'; x.textAlign = 'center'; x.fillText('CRIOPRESERVAÇÃO', W / 2, 300); x.strokeStyle = '#D81A1A'; x.lineWidth = 4; x.beginPath(); x.moveTo(30, 312); x.lineTo(W - 30, 310); x.stroke();
  x.strokeStyle = 'rgba(0,0,0,.15)'; x.lineWidth = 2; for (const y of [H / 3, H * 2 / 3]) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 340 / 256), new THREE.MeshToonMaterial({ map: t, side: THREE.DoubleSide })); return m; }

/** Clarão de tiro (no escuro). fn(p, u) — u segundos desde o tiro. */
export function clarao(c, cor = '#FFE8A0') { const s = sprite(cor, .9, 0); c.add(s); const l = new THREE.PointLight(cor, 0, 8, 1.5); c.add(l);
  return (p, u) => { const e = u >= 0 && u < .12 ? 1 - u / .12 : 0; s.position.set(...p); l.position.set(...p); s.material.opacity = e; s.scale.setScalar(.5 + e * .8); l.intensity = e * 40; }; }
/** Faíscas de metal no asfalto (derrapagem). fn(p, u, on). */
export function faiscas(c, o = {}) { const R = rng(o.seed || 31); const N = o.n || 40; const S = []; for (let i = 0; i < N; i++) { const s = sprite(i % 3 ? '#FFC040' : '#FFFFFF', .04 + R() * .04, 0); s.userData = { v: [(R() - .5) * 4, R() * 2, (R() - .2) * 5], ph: R() }; c.add(s); S.push(s); }
  return (p, u, on = 1) => S.forEach((s) => { const q = s.userData, t = ((u + q.ph * .5) % .5); s.material.opacity = on * (1 - t / .5); s.position.set(p[0] + q.v[0] * t, p[1] + q.v[1] * t - 4.9 * t * t, p[2] + q.v[2] * t); }); }
/** Gotas âmbar no ar (frascos estourando): partículas que voam em câmera lenta. fn(p, u, slow). */
export function gotasAmbar(c, o = {}) { const R = rng(o.seed || 41); const N = o.n || 90; const S = []; for (let i = 0; i < N; i++) { const s = sprite(AMBAR[i % 3], .05 + R() * .08, 0); const th = R() * PI * 2, ph = R() * PI;
    s.userData = { v: [Math.cos(th) * Math.sin(ph) * (1 + R() * 2), Math.cos(ph) * 1.5 + 1, Math.sin(th) * Math.sin(ph) * (1 + R() * 2)] }; c.add(s); S.push(s); }
  const vid = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.03 + R() * .03, .02 + R() * .03), new THREE.MeshBasicMaterial({ color: '#E8F8FF', transparent: true, opacity: .8, side: THREE.DoubleSide, toneMapped: false }));
    m.userData = { v: [(R() - .5) * 4, R() * 3, (R() - .5) * 4], w: [(R() - .5) * 10, (R() - .5) * 10] }; c.add(m); vid.push(m); }
  return (p, u) => { S.forEach((s) => { const q = s.userData; const on = u >= 0 && u < 3; s.material.opacity = on ? (1 - u / 3) : 0; if (on) s.position.set(p[0] + q.v[0] * u, p[1] + q.v[1] * u - 1.2 * u * u, p[2] + q.v[2] * u); });
    vid.forEach((m) => { const q = m.userData; m.visible = u >= 0 && u < 2.5; if (m.visible) { m.position.set(p[0] + q.v[0] * u, Math.max(.01, p[1] + q.v[1] * u - 2 * u * u), p[2] + q.v[2] * u); m.rotation.set(u * q.w[0], u * q.w[1], 0); } }); }; }

/** Vapor gelado subindo / espalhando (sprites brancos). fn(t, f) — f = intensidade 0..1. */
export function vapor(c, box, o = {}) { const R = rng(o.seed || 51); const [cx, cy, cz, w, h, d] = box; const S = []; for (let i = 0; i < (o.n || 30); i++) { const s = sprite(o.cor || '#E8F6FF', (o.tam || 1) * (.6 + R()), 0, false); s.userData = { x: cx + (R() - .5) * w, z: cz + (R() - .5) * d, ph: R(), v: .2 + R() * .4 }; c.add(s); S.push(s); }
  return (t, f = 1) => S.forEach((s) => { const q = s.userData, k = (t * q.v * (o.vel || 1) + q.ph) % 1; s.position.set(q.x + Math.sin(t * .5 + q.ph * 6) * .3, cy + k * h, q.z); s.material.opacity = f * (o.op ?? .22) * Math.sin(k * PI); s.scale.setScalar((o.tam || 1) * (.6 + k)); }); }
/** Cachoeira de nitrogênio: jato branco-azulado caindo de p0 até o chão, cristais brilhando, nuvem que explode. fn(t, f). */
export function cachoeira(c, p0, o = {}) { const R = rng(o.seed || 61); const S = []; const N = o.n || 160; for (let i = 0; i < N; i++) { const s = sprite(i % 4 ? '#DFF4FF' : '#FFFFFF', .08 + R() * .16, 0, i % 3 === 0); s.userData = { ph: R(), dx: (R() - .5) * .5, dz: (R() - .5) * .5, v: .8 + R() * .5 }; c.add(s); S.push(s); }
  const cris = []; for (let i = 0; i < 60; i++) { const s = sprite('#FFFFFF', .03 + R() * .03, 0); s.userData = { a: R() * PI * 2, r: .3 + R() * 1.6, y: R() * 2, ph: R() * 6 }; c.add(s); cris.push(s); }
  const nuvem = vapor(c, [p0[0], 0, p0[2], 5, 1.8, 5], { n: 36, tam: 2.2, op: .5, vel: 1.4, seed: 7, cor: '#F0FAFF' }); const luz = new THREE.PointLight('#B8E4FF', 0, 8, 1.3); luz.position.set(p0[0], 1.5, p0[2]); c.add(luz);
  return (t, f = 1) => { S.forEach((s) => { const q = s.userData, k = (t * q.v * (o.vel || 1.2) + q.ph) % 1; const y = p0[1] * (1 - k * k); const sp = k * k * .8; s.position.set(p0[0] + q.dx * (.3 + sp), y, p0[2] + q.dz * (.3 + sp)); s.material.opacity = f * (k > .92 ? (1 - k) / .08 : 1) * .55; });
    cris.forEach((s) => { const q = s.userData; s.position.set(p0[0] + Math.cos(q.a + t * .3) * q.r, q.y + Math.sin(t + q.ph) * .1, p0[2] + Math.sin(q.a + t * .3) * q.r); s.material.opacity = f * Math.max(0, Math.sin(t * 7 + q.ph)) ; });
    nuvem(t, f); luz.intensity = f * 14; }; }

/** Casca de gelo em volta de um ator (fica translúcida e azul). fn(n) 0..1. Também trava o rosto (k.congelado). */
export function geloAtor(c, k) { const mat = new THREE.MeshToonMaterial({ color: '#BFE8FF', transparent: true, opacity: 0, emissive: '#4AA8E8', emissiveIntensity: .25, depthWrite: false });
  const g = new THREE.Group(); const corpo = new THREE.Mesh(new THREE.CapsuleGeometry(.3, .9, 6, 14), mat); corpo.position.y = .78; g.add(corpo); const cab = new THREE.Mesh(new THREE.IcosahedronGeometry(.46, 1), mat); g.add(cab);
  const cris = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(.04, .16, 5), mat); m.position.set(Math.sin(i * 2.4) * .3, .3 + (i % 7) * .2, Math.cos(i * 2.4) * .3); m.rotation.set(Math.sin(i) * 1.2, 0, Math.cos(i * 1.7) * 1.2); g.add(m); cris.push(m); }
  const br = sprite('#E0F6FF', 1.6, 0); br.position.y = 1; g.add(br); c.add(g);
  return (n) => { const r = k.root; g.position.copy(r.position); g.rotation.y = r.rotation.y; g.scale.setScalar(r.scale.x || 1); k.headG.updateWorldMatrix(true, false); const v = new THREE.Vector3(0, .25, 0); k.headG.localToWorld(v); g.worldToLocal(v); cab.position.copy(v);
    corpo.scale.set(1, Math.max(.01, Math.min(1, n * 1.4)), 1); corpo.position.y = .78 * Math.min(1, n * 1.4); mat.opacity = Math.min(.75, n * .9); cab.visible = n > .55; cris.forEach((m, i) => { m.visible = n > i / 16; }); br.material.opacity = n * .35; k.congelado = n > .7; }; }
/** Estalactite (para a caixa do narrador no galpão — usado na UI, aqui só a peça 3D genérica). */
export const estalactite = (h = .2) => { const m = new THREE.Mesh(new THREE.ConeGeometry(h * .18, h, 6), new THREE.MeshToonMaterial({ color: '#CFEFFF', transparent: true, opacity: .8 })); m.rotation.x = PI; return m; };
/** Maçarico de laboratório com chama azul e laranja (fn(on)). */
export function macarico() { const g = new THREE.Group(); g.add(cyl(.025, .03, .16, '#D83A2A', 0, -.08, 0, { seg: 10, out: .004 })); g.add(cyl(.008, .008, .08, '#9AA0A8', 0, .04, 0, { seg: 6 }));
  const ch = [sprite('#5AA8FF', .08, 0), sprite('#FF9A30', .12, 0), sprite('#FFFFFF', .04, 0)]; ch.forEach((s, i) => { s.position.y = .1 + i * .02; g.add(s); }); const l = new THREE.PointLight('#FF9A40', 0, 3, 1.5); l.position.y = .12; g.add(l);
  g.liga = (on, t = 0) => { ch.forEach((s, i) => { s.material.opacity = on * (.8 + Math.sin(t * 40 + i) * .2); s.position.y = .1 + i * .03 + Math.sin(t * 30 + i) * .005; }); l.intensity = on * (4 + Math.sin(t * 37) * 1); }; g.liga(0); return g; }
/** Manchas estilizadas no chão (âmbar e vermelho-escuro, brilhantes) — no lugar de sangue. */
export function manchas(c, pts) { const M = []; pts.forEach(([x, z, cor, s], i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(s || .12, 14), new THREE.MeshBasicMaterial({ color: cor === 'd' ? '#9A1A14' : '#FFB020', transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
  m.rotation.x = -PI / 2; m.position.set(x, .012 + i * .0004, z); m.scale.set(1, .6 + (i % 3) * .3, 1); c.add(m); M.push(m); }); return (n) => M.forEach((m, i) => { m.material.opacity = cl(n * M.length - i) * .85; }); }
/** Silhuetas de soldados que levantam ao mesmo tempo, olhos vermelhos (desenho 2D). */
export function exercito(x, w, h, t, k, o = {}) { const n = o.n || 24; for (let i = 0; i < n; i++) { const col = i % 8, row = Math.floor(i / 8); const sc = .55 + row * .25; const px = w * (.08 + col * .12) + (row % 2) * w * .05, py = h * (.42 + row * .2);
  const up = cl(k * 2.4 - i * .04); x.save(); x.translate(px, py); x.scale(sc, sc); x.fillStyle = o.cor || '#08080C'; x.beginPath(); x.arc(0, -70 * up - 10, 18, 0, 7); x.fill(); x.fillRect(-22, -50 * up, 44, 70 * up + 8);
  if (up > .6) { x.fillStyle = '#FF2020'; x.shadowColor = '#FF0000'; x.shadowBlur = 12; x.fillRect(-9, -74 * up - 12, 6, 3); x.fillRect(4, -74 * up - 12, 6, 3); x.shadowBlur = 0; } x.restore(); } }
/** Bala pequena (brilho vermelho-escuro). */
export function balaPeq() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CapsuleGeometry(.008, .016, 4, 8), new THREE.MeshStandardMaterial({ color: '#C8A040', metalness: .9, roughness: .3 })); b.rotation.z = PI / 2; g.add(b); const s = sprite('#C02010', .07, .8); g.add(s); return g; }
/** Retrato desenhado do Dante (careca, rosto liso): modo 'pb' (foto de 1990, preto e branco, farda) ou 'cor' (print de hoje, jaqueta cinza). */
export function retratoDante(x, X0, Y0, W, H, modo = 'cor') { const pb = modo === 'pb'; x.save(); x.beginPath(); x.rect(X0, Y0, W, H); x.clip(); x.fillStyle = pb ? '#8A8A86' : '#2A4A3A'; x.fillRect(X0, Y0, W, H);
  const cx = X0 + W / 2; x.fillStyle = pb ? '#4A4A48' : '#5A6068'; x.beginPath(); x.ellipse(cx, Y0 + H * 1.02, W * .46, H * .4, 0, 0, 7); x.fill(); if (pb) { x.fillStyle = '#5A5A56'; x.fillRect(cx - W * .3, Y0 + H * .72, W * .6, H * .3); }
  x.fillStyle = pb ? '#B8B8B4' : '#D8A684'; x.fillRect(cx - W * .09, Y0 + H * .55, W * .18, H * .2); x.beginPath(); x.ellipse(cx, Y0 + H * .42, W * .24, H * .26, 0, 0, 7); x.fill();
  x.fillStyle = pb ? '#2A2A2A' : '#1A1210'; x.beginPath(); x.ellipse(cx - W * .09, Y0 + H * .42, W * .03, H * .025, 0, 0, 7); x.ellipse(cx + W * .09, Y0 + H * .42, W * .03, H * .025, 0, 0, 7); x.fill();
  x.fillRect(cx - W * .13, Y0 + H * .36, W * .08, H * .012); x.fillRect(cx + W * .05, Y0 + H * .36, W * .08, H * .012); x.fillRect(cx - W * .06, Y0 + H * .55, W * .12, H * .012);
  if (pb) { x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 40; i++) x.fillRect(X0 + (i * 37) % W, Y0 + (i * 53) % H, 2, 2); } x.restore(); }
