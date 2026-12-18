// Veículos de "E se você pudesse virar qualquer animal?": sedã (com porta-malas e portas que abrem, interior), SUV preta,
// viatura, bimotor (inteiro e destroços), drone. Origem no chão, no meio do carro; frente para +z.
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex } from './motor/toon.js';

const basic = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const roda = (g, x, z, r = .33) => { const w = new THREE.Group(); w.position.set(x, r, z); w.add(cyl(r, r, .24, '#18171C', 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 20, out: .008 })); w.add(cyl(r * .55, r * .55, .25, '#8A9098', 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 14 })); g.add(w); return w; };
/** Placa (texto). azul = placa diplomática. */
export function placaTex(txt, azul = false) { return ctex(256, 80, (x, w, h) => { x.fillStyle = azul ? '#1E3E8A' : '#F4F4F0'; x.fillRect(0, 0, w, h); x.fillStyle = azul ? '#FFFFFF' : '#2A2A30'; x.fillRect(0, 0, w, 14);
  x.fillStyle = azul ? '#FFFFFF' : '#1A1A1E'; x.font = '900 44px "IBM Plex Mono", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h * .6); }); }

/** SEDÃ. o.cor, o.placa, o.diplo (placa azul), o.interior (bancos, volante, painel visíveis). Devolve { g, malas, portas:{fe,fd,te,td}, abrePM(u), abrePorta(nome,u), interior }. */
export function sedan(o = {}) { const g = new THREE.Group(); const cor = o.cor || '#1A1C22'; const vid = new THREE.MeshToonMaterial({ color: o.vidro || '#3A4A5A', transparent: true, opacity: o.interior ? .35 : .85 });
  const L = 4.6, W = 1.8; g.add(rb(W, .55, L, cor, 0, .58, 0, { out: .014, r: .14 })); // corpo baixo
  // cabine: teto + colunas (vidros transparentes quando há interior)
  g.add(rb(W * .9, .06, 2.1, cor, 0, 1.36, -.2, { out: .012, r: .04 }));
  for (const [z, ang] of [[.95, -.55], [-1.35, .5]]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(W * .84, .62), vid); v.position.set(0, 1.08, z); v.rotation.x = ang; if (z < 0) v.rotation.y = Math.PI; g.add(v); }
  for (const s of [-1, 1]) for (const z of [.95, -.2, -1.3]) g.add(bx(.05, .5, .06, cor, s * W * .44, 1.1, z));
  const portas = {}; for (const [nome, s, z] of [['fe', 1, .38], ['fd', -1, .38], ['te', 1, -.72], ['td', -1, -.72]]) { const p = new THREE.Group(); p.position.set(s * W / 2, .3, z + .5); g.add(p);
    p.add(rb(.06, .5, 1.0, cor, 0, .3, -.5, { out: .01, r: .03 })); const jv = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .44), vid); jv.position.set(s * .02, .82, -.5); jv.rotation.y = s * Math.PI / 2; p.add(jv); p.add(bx(.02, .03, .12, '#8A9098', s * .035, .55, -.85)); portas[nome] = p; }
  // porta-malas (tampa) + estepe + espaço
  const pm = new THREE.Group(); pm.position.set(0, .86, -1.45); g.add(pm); pm.add(rb(W * .9, .05, .85, cor, 0, 0, -.42, { out: .01, r: .03 }));
  const caixa = new THREE.Group(); caixa.position.set(0, .4, -1.85); g.add(caixa); caixa.add(bx(W * .8, .02, .7, '#1E1E22', 0, .0, 0)); const est = cyl(.3, .3, .2, '#141418', 0, .12, 0, { seg: 18, out: .006 }); caixa.add(est); caixa.add(cyl(.16, .16, .21, '#6A7078', 0, .12, 0, { seg: 12 }));
  // frente/trás: faróis, lanternas, grade, placas
  for (const s of [-1, 1]) { g.add(tm(new THREE.BoxGeometry(.36, .12, .04), new THREE.MeshToonMaterial({ color: '#FFF6D8', emissive: '#FFF0C0', emissiveIntensity: o.farol ?? .15 }), { pos: [s * .6, .72, L / 2 + .01] })); g.add(bx(.34, .1, .04, '#C02A2A', s * .64, .74, -L / 2 - .01)); }
  g.add(bx(.9, .14, .04, '#141418', 0, .55, L / 2 + .015));
  const pt = new THREE.Mesh(new THREE.PlaneGeometry(.42, .13), new THREE.MeshToonMaterial({ map: placaTex(o.placa || 'JFK 2B14', o.diplo) })); pt.position.set(0, .45, -L / 2 - .02); pt.rotation.y = Math.PI; g.add(pt);
  const pf = pt.clone(); pf.position.set(0, .42, L / 2 + .03); pf.rotation.y = 0; g.add(pf);
  const R = [roda(g, .82, 1.4), roda(g, -.82, 1.4), roda(g, .82, -1.4), roda(g, -.82, -1.4)];
  const interior = new THREE.Group(); g.add(interior); interior.visible = !!o.interior;
  if (o.interior) { for (const [x, z] of [[.42, .05], [-.42, .05]]) { interior.add(rb(.5, .12, .5, '#2A2A30', x, .62, z, { r: .04, out: .005 })); const enc = rb(.5, .62, .12, '#2A2A30', x, .98, z - .28, { r: .05, out: .005 }); enc.rotation.x = -.18; interior.add(enc); interior.add(rb(.26, .16, .1, '#2A2A30', x, 1.36, z - .34, { r: .04 })); }
    interior.add(rb(1.5, .5, .5, '#2A2A30', 0, .72, -.95, { r: .05, out: .005 })); interior.add(rb(1.5, .55, .12, '#2A2A30', 0, 1.0, -1.2, { r: .05 }));
    interior.add(rb(1.64, .22, .45, '#1A1A1E', 0, .88, .82, { r: .06, out: .005 })); // painel
    const vol = tm(new THREE.TorusGeometry(.17, .022, 8, 24), toon('#141416'), { pos: [.42, 1.0, .56], rot: [-.4, 0, 0], out: .003 }); interior.add(vol); interior.add(cyl(.02, .02, .3, '#141416', .42, .93, .68, { rot: [1.1, 0, 0], seg: 6 }));
    interior.add(bx(.3, .1, .02, '#3AE0C8', 0, 1.0, .64)); interior.volante = vol; }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return { g, portas, pm, caixa, rodas: R, interior, placa: pt,
    abrePM: (u) => { pm.rotation.x = -u * 1.25; }, abrePorta: (n, u) => { const s = n.endsWith('e') ? 1 : -1; portas[n].rotation.y = s * u * 1.1; },
    roda: (d) => R.forEach((w) => { w.rotation.x = d / .33; }) };
}
/** SUV preta (polícia à paisana) com giroflex escondido na grade (pisca). */
export function suv(o = {}) { const g = new THREE.Group(); const cor = o.cor || '#141418'; g.add(rb(1.95, .8, 4.8, cor, 0, .78, 0, { out: .016, r: .15 })); g.add(rb(1.85, .7, 3.0, cor, 0, 1.5, -.35, { out: .014, r: .12 }));
  const vid = toon('#2A3440'); g.add(bx(1.6, .5, .02, vid, 0, 1.55, 1.18, { rot: [-.3, 0, 0] })); for (const s of [-1, 1]) g.add(bx(.02, .45, 2.6, vid, s * .94, 1.55, -.35));
  for (const [x, z] of [[.88, 1.5], [-.88, 1.5], [.88, -1.5], [-.88, -1.5]]) roda(g, x, z, .4);
  const az = new THREE.Mesh(new THREE.BoxGeometry(.2, .08, .03), basic('#3A7AFF')), vm = new THREE.Mesh(new THREE.BoxGeometry(.2, .08, .03), basic('#FF2A2A')); az.position.set(-.3, .85, 2.41); vm.position.set(.3, .85, 2.41); g.add(az, vm);
  for (const s of [-1, 1]) g.add(tm(new THREE.BoxGeometry(.36, .12, .04), new THREE.MeshToonMaterial({ color: '#FFF6D8', emissive: '#FFF0C0', emissiveIntensity: .6 }), { pos: [s * .65, .95, 2.41] }));
  const portas = []; for (const [s, z] of [[1, .55], [-1, .55], [1, -.65], [-1, -.65]]) { const p = new THREE.Group(); p.position.set(s * .98, .35, z + .55); g.add(p); p.add(rb(.06, .85, 1.1, cor, 0, .5, -.55, { out: .01, r: .03 })); portas.push(p); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return { g, portas, pisca: (t) => { const on = Math.floor(t * 6) % 2; az.material.color.set(on ? '#3A7AFF' : '#0A1A3A'); vm.material.color.set(on ? '#2A0A0A' : '#FF2A2A'); }, abre: (u) => portas.forEach((p, i) => { p.rotation.y = (i % 2 ? -1 : 1) * u * 1.0; }) };
}
/** Viatura (branca e preta) com barra de luz azul e vermelha piscando + luz real. */
export function viatura(c) { const g = new THREE.Group(); g.add(rb(1.8, .6, 4.4, '#F4F4F2', 0, .6, 0, { out: .016, r: .15 })); g.add(rb(1.65, .55, 2.2, '#F4F4F2', 0, 1.15, -.2, { out: .014, r: .12 }));
  g.add(bx(1.82, .22, 2.6, '#1A1A22', 0, .62, 0)); g.add(bx(1.4, .4, .02, toon('#3A4A5A'), 0, 1.15, .92, { rot: [-.4, 0, 0] })); for (const [x, z] of [[.82, 1.4], [-.82, 1.4], [.82, -1.4], [-.82, -1.4]]) roda(g, x, z);
  const barra = new THREE.Group(); barra.position.set(0, 1.47, -.1); g.add(barra); barra.add(bx(1.2, .1, .25, '#2A2A30', 0, 0, 0)); const az = new THREE.Mesh(new THREE.BoxGeometry(.5, .12, .22), basic('#3A6AFF')), vm = new THREE.Mesh(new THREE.BoxGeometry(.5, .12, .22), basic('#FF2A2A')); az.position.x = -.33; vm.position.x = .33; barra.add(az, vm);
  const la = new THREE.PointLight('#3A6AFF', 0, 9, 1.6), lv = new THREE.PointLight('#FF2A2A', 0, 9, 1.6); la.position.set(-.6, 1.7, 0); lv.position.set(.6, 1.7, 0); g.add(la, lv);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return { g, pisca: (t, f = 1) => { const on = Math.floor(t * 5 + g.position.x) % 2; az.material.color.set(on ? '#3A6AFF' : '#0A1430'); vm.material.color.set(on ? '#300A0A' : '#FF2A2A'); la.intensity = on ? 6 * f : 0; lv.intensity = on ? 0 : 6 * f; } };
}
/** BIMOTOR pequeno (asa alta, dois motores). destrocos: fuselagem partida, asa quebrada, sem hélice. */
export function bimotor(o = {}) { const g = new THREE.Group(); const cor = o.cor || '#F2F0EA', fx = o.faixa || '#2E5E9E'; const d = !!o.destrocos;
  const fus = new THREE.Group(); g.add(fus); fus.add(rb(1.1, 1.1, 5.5, cor, 0, 0, 0, { r: .45, out: .014 })); fus.add(bx(1.12, .12, 5.2, fx, 0, -.05, 0)); const bic = sph(.55, cor, 0, 0, 2.75, { seg: 16, out: .012 }); bic.scale.z = 1.3; fus.add(bic);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) fus.add(bx(.02, .26, .32, '#3A4A5A', s * .56, .2, 1.4 - i * .7));
  const cauda = new THREE.Group(); cauda.position.z = -2.75; fus.add(cauda); cauda.add(rb(.12, 1.2, .9, cor, 0, .6, -.2, { out: .01 })); cauda.add(rb(2.6, .08, .7, cor, 0, .1, -.2, { out: .01 }));
  const asa = new THREE.Group(); asa.position.set(0, .5, .5); g.add(asa); asa.add(rb(9, .12, 1.3, cor, 0, 0, 0, { r: .05, out: .012 }));
  for (const s of [-1, 1]) { const m = new THREE.Group(); m.position.set(s * 1.9, -.2, .3); asa.add(m); m.add(rb(.55, .55, 1.8, cor, 0, 0, .2, { r: .2, out: .01 })); if (!d) { const h = new THREE.Group(); h.position.z = 1.15; m.add(h); for (let i = 0; i < 3; i++) { const p = bx(.12, 1.1, .03, '#2A2A30', 0, .55, 0); p.rotation.z = i * 2.09; h.add(p); } m.helice = h; } }
  if (d) { fus.rotation.set(.12, .3, .35); cauda.rotation.set(.5, .2, .4); cauda.position.set(.3, -.2, -3.1); asa.rotation.set(.1, -.2, -.35); asa.position.set(.2, .1, .6); asa.children[0].scale.x = .7; g.position.y = .12; fus.position.y = .25; for (let i = 0; i < 6; i++) { const q = bx(.4 + (i % 3) * .2, .02, .3, '#1A1A1E', Math.sin(i * 2) * 1.2, .56 + (i % 2) * .1, -1.5 + i * .6); fus.add(q); } }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return { g, fus, asa, cauda }; }
/** Drone (luz vermelha piscando). */
export function drone() { const g = new THREE.Group(); g.add(rb(.3, .08, .3, '#2A2A30', 0, 0, 0, { r: .03, out: .004 })); const H = []; for (const [x, z] of [[.22, .22], [-.22, .22], [.22, -.22], [-.22, -.22]]) { g.add(bx(.2, .02, .03, '#2A2A30', x / 2, 0, z / 2, { rot: [0, Math.atan2(z, x), 0] })); const h = cyl(.12, .12, .005, '#8A9098', x, .03, z, { seg: 14 }); h.material.transparent = true; h.material.opacity = .5; g.add(h); H.push(h); }
  const l = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 6), basic('#FF2A2A')); l.position.set(0, -.05, .15); g.add(l); const cam = sph(.05, '#141416', 0, -.07, .1, { seg: 10 }); g.add(cam);
  return { g, voa: (t) => { l.visible = Math.floor(t * 3) % 2 === 0; g.position.y += Math.sin(t * 2) * .0; } }; }
