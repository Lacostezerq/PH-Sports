// BLOCO D — a chácara, o casaco quente, a revelação (Otávio = igual ao Guilherme), a onça, o gambá que se finge de morto,
// a onça que vira homem e a invasão da Corregedoria (linhas 15 a 17).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, clamp, lerp, smooth, sprite, P, PM,
  seq, F, T, tela2D, orbita, move, vira, poeira, lento, NOITE, CAO, FLASHB, IMAG, divisao } from './an_comum.js';
import * as L from './an_lugares.js';
import * as B from './an_bichos.js';
import * as E from './an_elenco.js';
import * as X from './an_fx.js';

const PI = Math.PI;
const ss = (t, a, d = .4) => smooth((t - a) / d);
const NOITE_D = { ...NOITE, bloom: .35, bloomT: .8 };
const LUA = { tint: '#B8C8FF', sat: .8, vig: .8, bloom: .45, bloomT: .74, exposure: 1.05 };
const VCAO = { ...CAO, sat: .45, tint: '#C8D4FF', bloom: .6, bloomT: .66, vig: .75 };
const VGAMBA = { tint: '#C8C8D8', sat: .5, vig: 1.35, exposure: .7, bloom: .3, bloomT: .8 };
// pose de mira (lanterna/fuzil apontado pra frente)
const G_MIRA = { shR: [88, 4], elR: 14, shL: [80, -20], elL: 40, lean: 6 };
// ponto da cabeça (sem o balanço)
function P_(k) { k.headG.updateWorldMatrix(true, false); const v = new THREE.Vector3(0, .25, 0); k.headG.localToWorld(v); return [v.x, v.y, v.z]; }
const NA_COL = (x, z) => Math.abs(x) < .92 && Math.abs(z) < .62 ? .16 : 0;   // altura do chão (o colchão tem .16)

// ------------------------------------------------------------------ cenários e bichos
const fora = (a, b, fn, o = {}) => cena(a, b, { fov: o.fov || 38, bg: '#101830' }, (c) => { const Ch = L.chacaraFora(c); const U = fn({ Ch, c }); return (t, k, cm, u) => { Ch.balanca(t); return { ...NOITE_D, tint: '#C0CCFF', ...(U(t, k, cm, u) || {}) }; }; });
const sala = (a, b, fn, o = {}) => cena(a, b, { fov: o.fov || 36, bg: '#06080E', perto: o.perto }, (c) => { const S = L.chacaraSala(c); const U = fn({ S, c }); return (t, k, cm, u) => { S.flutua(t); return { ...LUA, ...(U(t, k, cm, u) || {}) }; }; });
const cao = (c, x, z, ry = 0) => { const d = B.pastorAlemao(); d.g.position.set(x, NA_COL(x, z), z); d.g.rotation.y = ry; c.add(d.g); return d; };
const onca = (c, x, z, ry = 0) => { const o = B.onca(); o.g.position.set(x, NA_COL(x, z), z); o.g.rotation.y = ry; c.add(o.g); return o; };
const pos = (bi, x, z) => bi.g.position.set(x, NA_COL(x, z), z);
/** Otávio ajoelhado em cima do colchão. */
const AJOELHA = { hipL: [0, 4], hipR: [0, 4], knL: 95, knR: 95 };
const ajoelha = (k, x, z, ry) => { k.place(x, z, -.07, ry); if (k.sombra) k.sombra.visible = false; k.noChao = true; };
const MAOS_CABECA = { shL: [170, 55], elL: 100, shR: [170, 55], elR: 100 };
/** Cone de luz de lanterna (visível na fumaça). */
function feixe(c, cor = '#E8F0FF') { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.ConeGeometry(.45, 3.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  m.rotation.x = -PI / 2; m.position.z = 1.6; g.add(m); const l = new THREE.SpotLight(cor, 10, 7, .25, .5, 1.2); g.add(l); l.target.position.set(0, 0, 3); g.add(l.target); c.add(g); return g; }

export const CHACARA = seq([
  // "O cachorro abanou o rabo devagar, e voltou a farejar": senta, o rabo balança lento, levanta e fareja
  [F(15, 'o cachorro abanou'), (a, b) => cena(a, b, { fov: 34, bg: '#101830' }, (c) => { const Et = L.estradaTerra(c, { seed: 17 }); const d = cao(c, .2, -4, PI); const tl = F(15, 'e voltou');
    return (t, k, cm, u) => { const lv = clamp((t - tl) / .6); if (t < tl) d.pose(t, { senta: 1, rabo: .5 + Math.sin(t * 2.2) * .5, inclinaCab: .2 }); else { const x = (t - tl) * .6; d.g.position.z = -4 - x; d.anda(x, t, { fareja: .8 }); d.pose && lv < 1 && d.pose(t, { senta: 1 - lv, fareja: lv }); }
      move(cm, [1.2, .5, -5.8], [.9, .45, -5.6], [.2, .45, -4], [.2, .35, -4.4], k); return { ...NOITE_D, tint: '#C0CCFF' }; }; })],
  // "quatro e quarenta, o rastro terminou no portão de uma chácara": o cachorro trota até o portão
  [F(15, 'quatro e quarenta'), (a, b) => fora(a, b, (Q) => { const d = cao(Q.c, .1, 9, PI); return (t, k, cm, u) => { const z = 9 - u * 2.6; d.g.position.z = z; d.anda(u * 2.6, t, { fareja: .5 }); Q.Ch.levanta([.1, 0, z], t, .5);
    move(cm, [-.8, .5, z + 2.6], [-.6, .6, z + 2.2], [.1, .5, z], [0, 1.4, 0], k); return {}; }; })],
  // "muro alto, cerca elétrica desligada": o portão alto visto de baixo, as árvores balançando
  [F(15, 'muro alto'), (a, b) => fora(a, b, (Q) => (t, k, cm) => { move(cm, [1.8, .5, 4.2], [1.1, .45, 3.4], [.4, 2.4, 0], [.6, 2.8, -.5], k); return {}; })],
  [F(15, 'cerca eletrica'), (a, b) => fora(a, b, (Q) => (t, k, cm) => { move(cm, [3.4, 2.5, 1.5], [3.1, 2.35, 1.1], [2.6, 2.2, .2], [2.6, 2.25, .2], k); return { vig: .85 }; }, { fov: 30 })],
  // "nenhuma luz acesa": a casa escura no fundo, entre as grades
  [F(15, 'nenhuma luz'), (a, b) => fora(a, b, (Q) => (t, k, cm) => { move(cm, [-.3, 1.5, 2.6], [-.1, 1.55, 1.2], [1, 1.6, -14], [1, 1.7, -14], k); return { vig: .8 }; }, { fov: 32 })],
  // "a Karen mandou a localização pra Marina, resposta em dois minutos, mandado pedido, equipe a caminho, quarenta minutos": as mensagens chegando
  [F(15, 'a karen mandou'), (a, b) => tela2D(a, b, (x, w, h, t) => { x.fillStyle = '#0A0C14'; x.fillRect(0, 0, w, h); const pw = w * .36, px = (w - pw) / 2; x.fillStyle = '#18181E'; x.beginPath(); x.roundRect(px - 14, 10, pw + 28, h - 20, 40); x.fill();
    x.fillStyle = '#0E1A24'; x.fillRect(px, 40, pw, h - 80); x.fillStyle = '#FFFFFF'; x.font = '700 30px Inter'; x.textAlign = 'center'; x.fillText('Marina Teles', w / 2, 84);
    const M = [[F(15, 'a karen mandou') + .3, 1, '📍 Localização enviada'], [F(15, 'resposta'), 0, 'Recebido.'], [F(15, 'mandado'), 0, 'Mandado pedido.'], [F(15, 'equipe'), 0, 'Equipe a caminho.'], [F(15, 'quarenta minutos'), 0, '40 min. Não entra.']];
    let y = 130; M.forEach(([t0, eu, txt]) => { const e = clamp((t - t0) * 5); if (e <= 0) return; x.globalAlpha = e; x.font = '600 30px Inter'; const tw = x.measureText(txt).width + 40; const bx = eu ? px + pw - tw - 16 : px + 16; x.fillStyle = eu ? '#2A7AE8' : '#2E3440'; x.beginPath(); x.roundRect(bx, y + (1 - e) * 20, tw, 56, 22); x.fill(); x.fillStyle = '#FFF'; x.textAlign = 'left'; x.fillText(txt, bx + 20, y + 38 + (1 - e) * 20); y += 72; x.globalAlpha = 1; }); }, { zoom: .1 })],
  // "e o cachorro entrou sozinho por baixo do portão": se espremendo por baixo
  [F(15, 'e o cachorro entrou'), (a, b) => fora(a, b, (Q) => { const d = cao(Q.c, .3, 1.6, PI); return (t, k, cm, u) => { const e = clamp(u / 1.8); const z = lerp(1.6, -1.4, e); d.g.position.z = z; const sob = Math.max(0, 1 - Math.abs(z) / .6); d.g.position.y = -.2 * sob; d.anda(e * 3, t, { agacha: .4 + sob * .6, fareja: .3 });
    move(cm, [-1.6, .35, -1.8], [-1.4, .3, -1.5], [.3, .3, .6], [.3, .3, -.6], k); return {}; }; })],
  // "a porta da casa tava encostada": o focinho empurra a porta, rangendo
  [F(15, 'a porta da'), (a, b) => sala(a, b, (Q) => { const d = cao(Q.c, 1.5, 3.3, PI); return (t, k, cm, u) => { const e = ss(u, .3, 1.6); Q.S.abrePorta(e * .8); const z = lerp(3.3, 2.1, ss(u, .8, 1.4)); pos(d, 1.5, z); if (z < 3.25) d.anda((3.3 - z) * 1, t, { fareja: .5 }); else d.pose(t, { fareja: .4 });
    move(cm, [.3, 1.1, .9], [.4, 1.0, 1.1], [1.5, .9, 2.6], [1.5, .6, 2.4], k); return { exposure: 1.5 }; }; })],
  // "lá dentro, nenhum móvel, nenhuma televisão, nenhuma cama": a sala vazia, a luz da lua pelas janelas
  [F(15, 'la dentro'), (a, b) => sala(a, b, (Q) => { const d = cao(Q.c, 1.4, 1.9, PI + .3); return (t, k, cm, u) => { d.pose(t, { fareja: .2, vira: Math.sin(u * .8) * .5 }); move(cm, [2.6, 2.3, 2.3], [2.2, 2.0, 2.2], [-.5, .6, -.5], [-1.2, .5, -1], k); return {}; }; }, { fov: 44 })],
  // "só um colchão no chão da sala, cercado de penas, de pelo e de escama": travelling lento até o colchão
  [F(15, 'so um colchao'), (a, b) => sala(a, b, (Q) => (t, k, cm) => { move(cm, [2.3, 1.1, 2.0], [1.2, .75, 1.1], [0, .2, 0], [0, .15, 0], k); return {}; })],
  [F(15, 'de penas'), (a, b) => sala(a, b, (Q) => (t, k, cm) => { move(cm, [1.6, .4, 1.2], [1.3, .3, 1.0], [.9, 0, .6], [.6, 0, .9], k); return { bloom: .6, bloomT: .6 }; }, { fov: 32 })],
  // "e em cima dele, uma pilha de roupa, casaco bege, calça, sapato": close no casaco bege (o mesmo da primeira cena)
  [F(15, 'e em cima'), (a, b) => sala(a, b, (Q) => (t, k, cm) => { move(cm, [.95, .7, .85], [.75, .55, .7], [.25, .2, .1], [.25, .22, .1], k); return {}; }, { fov: 30 })],
  // "o casaco ainda tava quente": VISÃO DE CACHORRO — o vapor laranja saindo do casaco
  [F(15, 'o casaco ainda'), (a, b) => sala(a, b, (Q) => { const d = cao(Q.c, 1.15, .45, -PI / 2 - .3); return (t, k, cm, u) => { Q.S.quente(t, clamp(u * 2)); d.pose(t, { fareja: .5 + Math.max(0, Math.sin(t * 9)) * .2, olha: .1 });
    move(cm, [-.7, 1.25, 1.6], [-.55, 1.15, 1.4], [.3, .3, .1], [.25, .45, .1], k, { viva: .3 }); return { ...VCAO, sat: .75, tint: '#E0E4FF' }; }; })],
  // "em março de dois mil e vinte e quatro, ninguém achou o corpo do Otávio Brandão no Pantanal": o avião caindo (flashback)
  [F(15, 'em marco de'), (a, b) => cena(a, b, { fov: 40, bg: '#8A7A5A' }, (c) => { const Pn = L.pantanal(c); Pn.aviao.g.visible = false; const av = L.bimotor(); c.add(av.g); const tr = []; for (let i = 0; i < 40; i++) { const s = sprite(i % 3 ? '#3A3430' : '#FF8A3A', 1.6, 0, false); c.add(s); tr.push(s); }
    return (t, k, cm, u) => { const e = u * .25; const p = [lerp(-40, 0, e), lerp(26, 6, e), lerp(-30, -6, e)]; av.g.position.set(...p); av.g.rotation.set(.35 + e * .35, 1.2, Math.sin(u * 3) * .2);
      tr.forEach((s, i) => { const f = i / 40; s.position.set(p[0] - f * 8, p[1] + f * 4, p[2] - f * 6); s.material.opacity = (1 - f) * .7; s.scale.setScalar(1 + f * 3); });
      move(cm, [12, 3, 14], [10, 3.5, 12], p, p, 1); return FLASHB; }; })],
  // "porque não tinha corpo de homem nos destroços": os destroços pegando fogo
  [F(15, 'porque nao tinha'), (a, b) => cena(a, b, { fov: 40, bg: '#8A7A5A' }, (c) => { const Pn = L.pantanal(c); const fogo = []; for (let i = 0; i < 30; i++) { const s = sprite(i % 2 ? '#FF7A2A' : '#FFC040', .8, .8); c.add(s); fogo.push(s); }
    return (t, k, cm) => { Pn.fumaca.upd(t, 1); fogo.forEach((s, i) => { const f = (t * .8 + i / 30) % 1; s.position.set(Math.sin(i * 2.1) * 1.8, .4 + f * 2.5, Math.cos(i * 1.3) * 1.2); s.material.opacity = (1 - f) * .85; s.scale.setScalar(.5 + f * 1.2); });
      orbita(cm, [0, 1, 0], [9, 7], [2.5, 2], 120, 150, k); return FLASHB; }; })],
  // "ele saiu voando": um urubu preto sai dos destroços em câmera lenta, os olhos brilham amarelo
  [F(15, 'ele saiu voando'), (a, b) => cena(a, b, { fov: 34, bg: '#8A7A5A' }, (c) => { const Pn = L.pantanal(c); const ub = B.urubu(); c.add(ub.g); const ol = [sprite('#FFD040', .12, 0), sprite('#FFD040', .12, 0)]; ol.forEach((s) => c.add(s));
    const fogo = []; for (let i = 0; i < 24; i++) { const s = sprite(i % 2 ? '#FF7A2A' : '#FFC040', .8, .8); c.add(s); fogo.push(s); }
    return (t, k, cm, u) => { Pn.fumaca.upd(t, 1); const e = clamp(u * .45); const p = [lerp(0, 2.5, e), lerp(1.2, 5.5, smooth(e)), lerp(0, 1.5, e)]; ub.g.position.set(...p); ub.g.rotation.y = .6; ub.pose(t * .4, { voando: true });
      fogo.forEach((s, i) => { const f = (t * .5 + i / 24) % 1; s.position.set(Math.sin(i * 2.1) * 1.6, .4 + f * 2.2, Math.cos(i * 1.3) * 1.1); s.material.opacity = (1 - f) * .8; });
      ol.forEach((s, i) => { s.position.set(p[0] + (i ? .05 : -.05) + .1, p[1] + .25, p[2] + .25); s.material.opacity = clamp(u - .8) * .95; });
      move(cm, [p[0] + 2.4, p[1] + .1, p[2] + 3.2], [p[0] + 1.8, p[1] + .3, p[2] + 2.6], p, [p[0], p[1] + .2, p[2]], k, { viva: .2 }); return { ...FLASHB, bloom: .6, bloomT: .6 }; }; })],
  // "o Otávio era igual ao Guilherme": tela dividida — Guilherme vira pombo (dourado) / Otávio vira urubu (escuro)
  [F(15, 'o otavio era'), (a, b) => cena(a, b, { fov: 32, bg: '#E8ECF8' }, (c) => { c.add(new THREE.HemisphereLight('#FFFFFF', '#C8CCE0', 1.4)); const g = ator(c, E.GUI, -.35, 0, .3); const pb = B.pombo(); c.add(pb.g); const V1 = vira(c, g, pb, [-.35, 0, 0], { t0: a + .3, dur: 1.4, flash: .7 });
    const D = divisao(c, (c2, cam2) => { c2.add(new THREE.HemisphereLight('#8A80A0', '#1A1420', 1.2)); const o = ator(c2, E.OTAVIO, 0, 0, -.3); const ub = B.urubu(); c2.add(ub.g); const V2 = vira(c2, o, ub, [0, 0, 0], { t0: a + .3, dur: 1.4, cor: 'escuro', flash: .7 });
      return (t, k, cm2, u) => { if (u < .5) { o.pose(vivo(t, 2)); rosto(o, null, t, 'neutro'); } V2.upd(t); ub.pose(t, { bob: 1 }); cm2.position.set(-.3, .85, 2.6); cm2.lookAt(0, .55, 0); }; }, { fov: 34, bg: '#2A2430', entra: .2 });
    return (t, k, cm, u) => { if (u < .5) { g.pose(vivo(t, 1)); rosto(g, null, t, 'neutro'); } V1.upd(t); pb.pose(t, { bob: 1 }); D(t, k, cm, u); cm.position.set(.35, .85, 2.6); cm.lookAt(.15, .55, 0); return { bloom: .35, bloomT: .85 }; }; })],
  // "e na madrugada do décimo quarto andar, ele não sorriu pra um pombo, sorriu pra um colega": o sorriso, agora com brilho amarelo nos olhos
  [F(15, 'e na madrugada'), (a, b) => cena(a, b, { fov: 26, bg: '#0A0C14' }, (c) => { c.add(new THREE.AmbientLight('#4A5070', .5)); const l = new THREE.PointLight('#FFE0B0', 5, 4, 1.4); l.position.set(.8, 1.6, 1.2); c.add(l); const o = ator(c, E.OTAVIO, 0, 0, 0);
    const ol = [sprite('#FFD040', .07, 0), sprite('#FFD040', .07, 0)]; ol.forEach((s) => c.add(s)); const ts = F(15, 'sorriu pra um colega');
    return (t, k, cm, u) => { o.pose(soma({ headY: -8 }, vivo(t, 2, .5))); rosto(o, null, t, t > ts - .6 ? 'feliz' : 'neutro', { mouth: { smile: t > ts - .6 ? .7 : .1, open: 0 }, look: [-.3, 0] }); const h = P_(o);
      ol.forEach((s, i) => { s.position.set(h[0] + (i ? .055 : -.055), h[1] + .02, h[2] + .2); s.material.opacity = (.35 + .6 * clamp(t - ts + .4)) * (.8 + .2 * Math.sin(t * 6)); });
      move(cm, [h[0] + .5, h[1] + .05, h[2] + 1.6], [h[0] + .3, h[1], h[2] + 1.3], h, h, k); return { vig: .9, bloom: .7, bloomT: .55 }; }; })],
  // "e dois anos vivendo como bicho, levando recado": o urubu cruzando o céu da cidade com um papel no bico
  [F(15, 'e dois anos'), (a, b) => cena(a, b, { fov: 40, bg: '#2A3458' }, (c) => { const Cn = L.cidadeNoite(c); const ub = B.urubu(); c.add(ub.g); const pap = new THREE.Mesh(new THREE.PlaneGeometry(.12, .08), new THREE.MeshBasicMaterial({ color: '#F4F1EA', side: THREE.DoubleSide })); c.add(pap);
    return (t, k, cm, u) => { const p = [lerp(-4, 4, u / 3.2), 60 + Math.sin(u) * .5, -20]; ub.g.position.set(...p); ub.g.rotation.y = PI / 2; ub.pose(t, { voando: true }); pap.position.set(p[0] + .45, p[1] + .1, p[2]); pap.rotation.set(.3, PI / 2, Math.sin(t * 8) * .2);
      move(cm, [p[0] - 1.6, p[1] - .9, p[2] + 2.6], [p[0] - 1.0, p[1] - .7, p[2] + 2.2], p, p, k, { viva: .2 }); return { ...NOITE_D, bloom: .5, exposure: 1.2 }; }; })],
  // "entrando onde homem nenhum entra": a jiboia entrando por baixo de uma porta trancada
  [F(15, 'entrando onde'), (a, b) => cena(a, b, { fov: 34, bg: '#0A0A10' }, (c) => { c.add(new THREE.AmbientLight('#5A6080', .6)); const l = new THREE.SpotLight('#FFE8C8', 14, 6, .5, .6, 1.3); l.position.set(0, 2.4, -1.5); l.target.position.set(0, 0, .3); c.add(l, l.target);
    const parede = new THREE.Mesh(new THREE.BoxGeometry(3, 2.4, .1), new THREE.MeshToonMaterial({ color: '#4A4E5A' })); parede.position.set(0, 1.25, 0); c.add(parede); const porta = new THREE.Mesh(new THREE.BoxGeometry(.9, 2.0, .12), new THREE.MeshToonMaterial({ color: '#3A2A1E' })); porta.position.set(0, 1.08, 0); c.add(porta);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshToonMaterial({ color: '#2A2A30' })); chao.rotation.x = -PI / 2; c.add(chao); const j = B.jiboia(); j.g.scale.setScalar(.6); j.g.rotation.y = PI; c.add(j.g);
    return (t, k, cm, u) => { j.g.position.set(.1, .0, lerp(-1.6, -.1, clamp(u / 1.6))); j.pose(t, { amp: 1 }); const jz = j.g.position.z; move(cm, [-.75, .45, jz - .9], [-.6, .4, jz - .75], [0, .08, jz], [0, .08, jz], k); return { vig: .8, exposure: 1.3 }; }; })],
  // "tinham cobrado do Otávio exatamente o que a terceira regra prometia": a página da regra 3
  [F(15, 'tinham cobrado'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#F2EAD6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#B8C8E0'; x.lineWidth = 2; for (let y = 90; y < h; y += 56) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    x.fillStyle = '#2A2A6A'; x.font = '700 52px Fraunces, serif'; x.textAlign = 'left'; x.fillText('REGRA 3 — 6 HORAS = ESQUECE', 120, 200); x.font = '500 40px Fraunces, serif'; ['primeiro o endereço', 'depois o nome da mãe', 'depois o próprio nome'].forEach((s, i) => { x.globalAlpha = clamp(k * 4 - i * .7); x.fillText('— ' + s, 160, 300 + i * 90); }); x.globalAlpha = 1;
    x.strokeStyle = '#D02A2A'; x.lineWidth = 8; const e = clamp(k * 2 - .4); x.beginPath(); x.ellipse(w * .42, 185, 520, 70, -.02, 0, e * 6.3); x.stroke(); }, { zoom: .1 })],
  // "o delegado Fontes não escondia um doleiro, ele usava o espião perfeito": a etiqueta DOLEIRO rasgada, trocada por ESPIÃO
  [F(15, 'o delegado fontes'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#8A6A44'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = 'rgba(60,40,20,.12)'; x.fillRect((i * 137) % w, (i * 71) % h, 4, 4); }
    x.save(); x.translate(w * .36, h * .1); x.rotate(-.03); x.fillStyle = '#F4F1EA'; x.fillRect(0, 0, w * .28, h * .7); x.translate(w * .015, h * .02); X.retrato('#D2A07C', '#9C988E', '#C8AE84', { fundo: '#B8C0CC' })(x, w * .25, h * .6); x.restore();
    const tr = F(15, 'espiao'); const r = clamp((t - tr + .5) * 3); x.save(); x.translate(w * .5, h * .78); x.rotate(-.04 + r * .5); x.globalAlpha = 1 - r; x.fillStyle = '#F4E8A0'; x.fillRect(-170, -40, 340, 80); x.fillStyle = '#1A1A1E'; x.font = '900 56px Inter'; x.textAlign = 'center'; x.fillText('DOLEIRO', 0, 20); x.restore(); x.globalAlpha = 1;
    const e = clamp((t - tr) * 4); if (e > 0) { x.save(); x.translate(w * .5, h * .78); x.scale(1 + (1 - e) * .6, 1 + (1 - e) * .6); x.globalAlpha = e; x.fillStyle = '#C81E24'; x.fillRect(-180, -44, 360, 88); x.fillStyle = '#FFF'; x.font = '900 62px Inter'; x.textAlign = 'center'; x.fillText('ESPIÃO', 0, 22); x.restore(); x.globalAlpha = 1; }
    x.fillStyle = '#C81E24'; x.beginPath(); x.arc(w * .5, h * .12, 12, 0, 7); x.fill(); }, { zoom: .1 })],
  // "alguém que já tinha esquecido quase tudo que fazia dele uma pessoa": a foto da família desbotando até ficar branca
  [F(15, 'alguem que'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#1A1A1E'; x.fillRect(0, 0, w, h); x.save(); x.translate(w * .22, h * .1); x.rotate(.02); x.fillStyle = '#F4F1EA'; x.fillRect(0, 0, w * .56, h * .8);
    x.fillStyle = '#9AB8D0'; x.fillRect(w * .02, h * .03, w * .52, h * .6); [[.12, '#D2A07C', '#5A4A3A', '#3A6A9A'], [.27, '#C89670', '#2A1A14', '#C84A4A'], [.4, '#D8A880', '#6A4A2A', '#4A9A5A']].forEach(([fx, p, c2, r]) => { x.save(); x.translate(w * fx - w * .06, h * .16); X.retrato(p, c2, r, { fundo: 'rgba(0,0,0,0)' })(x, w * .14, h * .5); x.restore(); });
    x.fillStyle = `rgba(250,248,240,${smooth(k * 1.1)})`; x.fillRect(0, 0, w * .56, h * .8); x.restore(); }, { zoom: .08 })],
], F(15, 'do canto mais') - .05);

export const ONCA = seq([
  // "do canto mais escuro da sala veio um ronco grave, de garganta": a câmera vai pro canto escuro, o bafo no escuro
  [F(15, 'do canto mais'), (a, b) => sala(a, b, (Q) => { const d = cao(Q.c, .9, .2, -PI / 2 - .4); const bafo = X.cheiro(Q.c, [[-2.2, .75, -1.6]], '#C8D4FF', { n: 20, tam: .15, op: .35, sobe: .4, vento: .4, vel: .3 });
    return (t, k, cm, u) => { d.pose(t, { orelhaTras: ss(u, 1, .5) * 0, olha: -.05, vira: ss(u, 1.2, .5) * -.4, rabo: 0 }); bafo(t, clamp(u - .8) * (.6 + .4 * Math.sin(t * 2.4))); move(cm, [-.1, 1.0, 1.6], [-.5, .95, 1.1], [.6, .55, .2], [-2.2, .7, -1.7], k); return { vig: .9 }; }; }, { perto: true, fov: 44 })],
  // "e dois olhos amarelos acenderam na altura de um homem agachado": dois olhos no breu, piscando devagar
  [F(15, 'e dois olhos'), (a, b) => sala(a, b, (Q) => { const ol = [sprite('#FFD040', .08, 0), sprite('#FFD040', .08, 0)]; ol.forEach((s, i) => { s.position.set(-2.25 + i * .14, .78, -1.75 + i * .06); Q.c.add(s); });
    return (t, k, cm, u) => { const pi = ((t * .4) % 1) < .06 ? .1 : 1; ol.forEach((s) => { s.material.opacity = clamp((u - .3) * 2) * pi; }); move(cm, [-1.2, .85, -.6], [-1.35, .82, -.8], [-2.2, .78, -1.72], [-2.2, .78, -1.72], k); return { vig: 1.0, bloom: .8, bloomT: .5 }; }; }, { fov: 30 })],
  // "uma onça-pintada": ela sai da sombra pra luz da lua, devagar; plano baixo, ela enorme
  [F(15, 'uma oncapintada'), (a, b) => sala(a, b, (Q) => { const o = onca(Q.c, -2.3, -1.8, .9); return (t, k, cm, u) => { const e = clamp(u / 2.4); const x = lerp(-2.3, -1.3, e), z = lerp(-1.8, -1.2, e); pos(o, x, z); o.anda(e * 1.2, t, { baixa: .3, raboNervoso: 1 });
    move(cm, [-.6, .25, -.3], [-.55, .22, -.4], [x, .8, z], [x, .9, z], k); return {}; }; }, { fov: 40 })],
  // "o maior felino das Américas, com a mordida mais forte": os ombros subindo e descendo, rodeando
  [F(15, 'o maior felino'), (a, b) => sala(a, b, (Q) => { const o = onca(Q.c, -1.3, -1.2, .9); const d = cao(Q.c, .9, .2, -PI / 2 - .3); return (t, k, cm, u) => { const a2 = .9 + u * .25; const x = -1.3 + Math.sin(u * .5) * .4, z = -1.2 + u * .12; pos(o, x, z); o.g.rotation.y = a2; o.anda(u * 1.1, t, { baixa: .4, raboNervoso: 1 }); d.pose(t, { orelhaTras: 1, olha: .1, vira: -.3, rabo: 0 });
    orbita(cm, [x * .5 + .2, .6, z * .5], [3.2, 2.8], [.9, .7], 140, 175, k); return {}; }; })],
  // "uma mordida que fura casco de tartaruga": os dentes da onça em close (1 s)
  [F(15, 'uma mordida que'), (a, b) => sala(a, b, (Q) => { const o = onca(Q.c, -1.0, -1.0, .9); return (t, k, cm, u) => { o.pose(t, { ruge: clamp(u * 1.5), baixa: .3 }); const p = [-1.0 + Math.sin(.9) * .55, .78, -1.0 + Math.cos(.9) * .55];
    move(cm, [p[0] + 1.25, p[1] + .1, p[2] + .7], [p[0] + 1.05, p[1] + .06, p[2] + .6], p, p, k, { treme: .004, t }); return { vig: .95 }; }; }, { fov: 32 })],
  // "ela atravessou a sala num salto só": câmera lenta extrema, as penas do colchão explodindo na luz da lua
  [F(15, 'ela atravessou'), (a, b) => sala(a, b, (Q) => { const o = onca(Q.c, -1.6, -1.1, .9); const d = cao(Q.c, .55, .1, -PI / 2 - .2); const pen = X.explodePenas(Q.c, [.2, .3, 0], { n: 90, cores: ['#141418', '#2A2A30', '#D8A040', '#E8E4DA'], vida: 6 });
    return (t, k, cm, u) => { const ul = lento(u, .3, .3); const e = clamp(ul / 1.0); const x = lerp(-1.9, -.85, e), z = lerp(-1.1, 0, e), y = Math.sin(e * PI) * .7 + NA_COL(x, z) * e; o.g.position.set(x, y, z); o.solta(e < 1 ? .9 : 0); if (e >= 1) o.pose(t, { ruge: 1 }); else o.pose && null;
      d.pose(t, { orelhaTras: 1, ruge: 0 }); pen((ul - .9) * .5);
      move(cm, [1.0, .9, 2.9], [.7, .85, 2.7], [-.6, .75, -.4], [.1, .5, 0], k, { viva: .2 }); return { bloom: .55, bloomT: .62 }; }; }, { fov: 48 })],
  // "os dois rolaram por cima do colchão, penas pra todo lado": luta, câmera tremendo, cortes rápidos
  ...[['os dois rolaram', 0], ['penas pra todo', 1]].map(([fr, i]) => [F(15, fr), (a, b) => sala(a, b, (Q) => { const o = onca(Q.c, 0, 0, 0); const d = cao(Q.c, 0, 0, 0); const pen = X.explodePenas(Q.c, [0, .3, 0], { n: 60, cores: ['#141418', '#D8A040', '#E8E4DA'], vida: 5, seed: 4 + i });
    return (t, k, cm, u) => { const ang = u * (i ? -3.2 : 3.6) + i * 1.5; const r = .28; const ox = Math.cos(ang) * r, oz = Math.sin(ang) * r; o.g.position.set(ox, .16, oz); d.g.position.set(-ox, .16, -oz); o.g.rotation.set(0, -ang + PI / 2, Math.sin(t * 11) * .5); d.g.rotation.set(0, -ang - PI / 2, Math.sin(t * 13 + 1) * .6);
      o.pose(t, { ruge: .5 + .5 * Math.sin(t * 9) }); d.pose(t, { ruge: 1, orelhaTras: 1 }); pen(u * .8); const P0 = i ? [2.0, .9, -1.7] : [-2.1, 1.0, 1.9];
      move(cm, P0, [P0[0] * .85, P0[1], P0[2] * .85], [0, .4, 0], [0, .35, 0], k, { treme: .03, t }); return { bloom: .5 }; }; }, { fov: 46 })]),
  // "a pata abriu o ombro do cachorro": um corte vermelho discreto no ombro (sem sangue)
  [F(15, 'a pata abriu'), (a, b) => sala(a, b, (Q) => { const d = cao(Q.c, .25, 0, -PI / 2); const o = onca(Q.c, -1.5, -.3, PI / 2); const corte = new THREE.Mesh(new THREE.PlaneGeometry(.1, .018), new THREE.MeshBasicMaterial({ color: '#B8202A', transparent: true, opacity: 0, side: THREE.DoubleSide })); Q.c.add(corte); const tc = F(15, 'ombro');
    return (t, k, cm, u) => { d.pose(t, { ruge: .6, orelhaTras: 1 }); o.pose(t, { ruge: .8 }); d.g.rotation.z = Math.sin(t * 10) * .1; corte.position.set(.22, .16 + .52, .09); corte.rotation.set(0, 0, .6); corte.material.opacity = clamp((t - tc) * 4) * .9;
      move(cm, [.5, 1.1, 1.9], [.4, 1.05, 1.7], [0, .55, 0], [.1, .6, .05], k, { treme: .012, t }); return {}; }; }, { fov: 44 })],
  // "e os dentes fecharam a três centímetros do pescoço dele": câmera lenta, os dentes bem perto
  [F(15, 'e os dentes'), (a, b) => sala(a, b, (Q) => { const d = cao(Q.c, .3, 0, -PI / 2); const o = onca(Q.c, -1.45, -.05, PI / 2); return (t, k, cm, u) => { const ul = lento(u, .2, .35); d.pose(t, { olha: -.3, orelhaTras: 1, vira: .5 }); o.pose(t, { ruge: clamp(1 - ul * .8) }); o.g.position.x = -1.45 + clamp(ul) * .06;
    move(cm, [-.1, .95, 1.6], [-.05, .9, 1.4], [-.05, .65, 0], [0, .65, 0], k); return { vig: .95 }; }; }, { fov: 40 })],
  // "no cronômetro, cinco horas e quarenta e um minutos": o relógio vermelho
  [F(15, 'no cronometro'), (a, b) => tela2D(a, b, (x, w, h, t) => { x.fillStyle = '#0A0C14'; x.fillRect(0, 0, w, h); x.fillStyle = '#3A3E48'; x.fillRect(0, h * .3, w, h * .4); x.fillStyle = '#C89670'; x.fillRect(w * .32, h * .3, w * .36, h * .4);
    x.fillStyle = '#18181C'; x.fillRect(w * .4, h * .12, w * .2, h * .76); const pis = Math.floor(t * 3) % 2; x.fillStyle = pis ? '#3A0A0E' : '#2A0A0C'; x.beginPath(); x.roundRect(w * .37, h * .28, w * .26, h * .44, 30); x.fill(); x.strokeStyle = '#5A5E66'; x.lineWidth = 8; x.stroke();
    x.fillStyle = '#FF3A3A'; x.font = '800 120px Inter'; x.textAlign = 'center'; x.shadowColor = '#FF3A3A'; x.shadowBlur = 24; x.fillText('5:41', w / 2, h * .56); x.font = '700 34px Inter'; x.fillText('/ 6:00', w / 2, h * .66); x.shadowBlur = 0; }, { zoom: .14 })],
  // "falcão pra fugir, jiboia pra se esconder, rato pra entrar num buraco, e nada disso resolvia": três cartões riscados com X
  [F(15, 'falcao pra fugir'), (a, b) => tela2D(a, b, (x, w, h, t) => { x.fillStyle = '#10131C'; x.fillRect(0, 0, w, h); const ts = [F(15, 'falcao pra fugir'), F(15, 'jiboia pra'), F(15, 'rato pra entrar'), F(15, 'e nada disso')];
    ['FALCÃO', 'JIBOIA', 'RATO'].forEach((nome, i) => { const e = clamp((t - ts[i]) * 4); if (e <= 0) return; const cx = w * (.22 + i * .28), cy = h * .48; x.save(); x.translate(cx, cy); x.scale(.8 + e * .2, .8 + e * .2); x.globalAlpha = e;
      x.fillStyle = '#1E2230'; x.beginPath(); x.roundRect(-150, -190, 300, 380, 26); x.fill(); x.strokeStyle = '#3A4058'; x.lineWidth = 5; x.stroke(); x.fillStyle = ['#8A6A44', '#C8AE80', '#F4F1EA'][i]; x.beginPath();
      if (i === 0) { x.moveTo(-110, -20); x.lineTo(0, -70); x.lineTo(110, -20); x.lineTo(0, 10); x.closePath(); } else if (i === 1) { x.lineWidth = 26; x.strokeStyle = '#C8AE80'; x.moveTo(-100, 40); x.bezierCurveTo(-40, -110, 40, 110, 100, -40); x.stroke(); } else { x.ellipse(0, -10, 70, 42, 0, 0, 7); x.arc(60, -40, 22, 0, 7); }
      x.fill(); x.fillStyle = '#FFF'; x.font = '800 42px Inter'; x.textAlign = 'center'; x.fillText(nome, 0, 140);
      const xe = clamp((t - ts[3] - i * .15) * 5); if (xe > 0) { x.strokeStyle = '#E8202A'; x.lineWidth = 18; x.lineCap = 'round'; x.beginPath(); x.moveTo(-120, -160); x.lineTo(-120 + 240 * xe, -160 + 320 * xe); x.stroke(); x.beginPath(); x.moveTo(120, -160); x.lineTo(120 - 240 * xe, -160 + 320 * xe); x.stroke(); }
      x.restore(); x.globalAlpha = 1; }); }, { zoom: .06 })],
  // "porque se a Corregedoria chegasse e achasse só uma onça numa chácara vazia, o Otávio Brandão continuava morto pra sempre": carimbo MORTO
  [F(15, 'porque se a'), (a, b) => tela2D(a, b, (x, w, h, t) => { x.fillStyle = '#8A6A44'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = 'rgba(60,40,20,.12)'; x.fillRect((i * 137) % w, (i * 71) % h, 4, 4); }
    x.save(); x.translate(w * .36, h * .1); x.rotate(-.03); x.fillStyle = '#F4F1EA'; x.fillRect(0, 0, w * .28, h * .74); x.translate(w * .015, h * .02); X.retrato('#D2A07C', '#9C988E', '#C8AE84', { fundo: '#B8C0CC', legenda: 'OTÁVIO BRANDÃO' })(x, w * .25, h * .66); x.restore();
    const e = clamp((t - F(15, 'morto pra')) * 5); if (e > 0) { x.save(); x.translate(w * .5, h * .42); x.rotate(-.25); const s = 1 + (1 - e) * 1.4; x.scale(s, s); x.globalAlpha = e * .9; x.strokeStyle = '#C81E24'; x.lineWidth = 12; x.strokeRect(-230, -70, 460, 140); x.fillStyle = '#C81E24'; x.font = '900 110px Inter'; x.textAlign = 'center'; x.fillText('MORTO', 0, 40); x.restore(); x.globalAlpha = 1; } }, { zoom: .1 })],
  // "o Guilherme precisava que a onça virasse gente": a silhueta da onça vira a silhueta de um homem
  [F(15, 'o guilherme precisava'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#0E1428'; x.fillRect(0, 0, w, h); const e = smooth(clamp((t - F(15, 'virasse gente') + .3) * 1.6)); const cx = w / 2, cy = h * .62;
    x.fillStyle = '#E0701A'; x.globalAlpha = 1 - e; x.beginPath(); x.ellipse(cx, cy - 40, 260, 90, 0, 0, 7); x.fill(); x.beginPath(); x.arc(cx + 260, cy - 90, 70, 0, 7); x.fill(); for (const dx of [-200, -120, 140, 210]) x.fillRect(cx + dx, cy, 40, 150); x.beginPath(); x.moveTo(cx - 250, cy - 70); x.quadraticCurveTo(cx - 420, cy - 200, cx - 380, cy - 260); x.lineWidth = 26; x.strokeStyle = '#E0701A'; x.stroke();
    x.globalAlpha = e; x.fillStyle = '#F4F1EA'; x.beginPath(); x.arc(cx, cy - 300, 70, 0, 7); x.fill(); x.beginPath(); x.roundRect(cx - 95, cy - 220, 190, 260, 40); x.fill(); x.fillRect(cx - 85, cy + 30, 70, 180); x.fillRect(cx + 15, cy + 30, 70, 180); x.globalAlpha = 1;
    x.fillStyle = '#FFFFFF'; x.font = '900 40px Inter'; x.textAlign = 'center'; x.fillText(e < .5 ? 'ONÇA' : 'GENTE', cx, h * .14); }, { zoom: .06 })],
  // "então ele parou de lutar, se soltou, cambaleou dois passos": o cachorro se solta e cambaleia
  [F(15, 'entao ele parou'), (a, b) => sala(a, b, (Q) => { const d = cao(Q.c, .2, .05, -PI / 2); const o = onca(Q.c, -1.45, -.1, PI / 2 - .1); const ts = F(15, 'se soltou');
    return (t, k, cm, u) => { const e = clamp((t - ts) / 2.2); const x = lerp(.2, .9, e); pos(d, x, .05 + Math.sin(e * 6) * .05); d.g.rotation.z = Math.sin(t * 5) * .12 * e; if (e > 0 && e < 1) d.anda(-e * 1.2, t, { agacha: .2 }); else d.pose(t, { ruge: e > 0 ? 0 : .8, orelhaTras: 1 }); o.pose(t, { ruge: e > 0 ? .3 : .9, baixa: .2 });
      move(cm, [.4, .8, 1.9], [.5, .75, 1.7], [0, .5, 0], [.4, .45, 0], k); return {}; }; })],
  // "e na frente da onça, o pastor-alemão encolheu, perdeu o pelo comprido": transformação dourada em câmera lenta → gambá
  [F(15, 'e na frente'), (a, b) => sala(a, b, (Q) => { const d = cao(Q.c, .85, .05, -PI / 2); const gb = B.gamba(); gb.g.position.set(.85, .16, .05); gb.g.rotation.y = -PI / 2; Q.c.add(gb.g); const o = onca(Q.c, -.6, -.1, PI / 2 - .1);
    const V = vira(Q.c, d, gb, [.85, .16, .05], { t0: F(15, 'encolheu') - .3, dur: 2.2, roupa: false, alt: .8, raio: .5, flash: .8 }); return (t, k, cm, u) => { d.pose(t, { orelhaTras: 1 }); gb.pose(t, {}); o.pose(t, { baixa: .3 }); V.upd(t);
      orbita(cm, [.45, .4, .05], [2.3, 2.0], [.4, .35], 10, 45, k); return { bloom: .45, bloomT: .8 }; }; })],
  // "e caiu de lado, um gambá, duro, boca aberta, língua pra fora, sem respirar": cai duro (igual ao da clínica)
  [F(15, 'e caiu de'), (a, b) => sala(a, b, (Q) => { const gb = B.gamba(); gb.g.position.set(.85, .16, .05); gb.g.rotation.y = -PI / 2; Q.c.add(gb.g); const tc = F(15, 'caiu de lado');
    return (t, k, cm, u) => { if (t < tc) gb.pose(t, {}); else gb.morto(t, (t - tc) * 3, {}); move(cm, [1.5, .35, .7], [1.35, .3, .55], [.85, .2, .05], [.85, .2, .05], k); return {}; }; }, { fov: 30 })],
  // VISÃO DE GAMBÁ: o coração desacelerando, as bordas escurecendo — a onça lá em cima
  [F(15, 'lingua pra'), (a, b) => sala(a, b, (Q) => { const o = onca(Q.c, -.35, -.05, PI / 2 - .2); return (t, k, cm, u) => { o.pose(t, { baixa: .4, fareja: .3 }); const bat = Math.pow(Math.max(0, Math.sin(t * 2.2)), 30);
    move(cm, [.82, .24, .05], [.82, .24, .05], [-.1, .9, 0], [0, .85, 0], k, { roll: .5 }); return { ...VGAMBA, exposure: .7 - k * .25 + bat * .15, vig: 1.3 + k * .4 }; }; }, { fov: 50 })],
  // "a onça cheirou, empurrou com o focinho, empurrou de novo, nada": o focinho enorme, o gambá balança mole
  [F(15, 'a onca cheirou'), (a, b) => sala(a, b, (Q) => { const gb = B.gamba(); gb.g.position.set(.85, .16, .05); gb.g.rotation.y = -PI / 2; Q.c.add(gb.g); const o = onca(Q.c, -.25, -.05, PI / 2 - .1); const e1 = F(15, 'empurrou com'), e2 = F(15, 'empurrou de novo');
    const bafo = X.cheiro(Q.c, [[.55, .4, 0]], '#E8ECFF', { n: 14, tam: .1, op: .3, sobe: .2, vento: .3, vel: .4 });
    return (t, k, cm, u) => { gb.morto(t, 3, {}); const emp = Math.max(Math.exp(-Math.pow((t - e1 - .3) * 4, 2)), Math.exp(-Math.pow((t - e2 - .3) * 4, 2))); gb.g.rotation.x = Math.sin(t * 9) * .15 * emp; o.g.position.x = -.25 + emp * .12; o.pose(t, { baixa: .5, fareja: .8 }); bafo(t, .7);
      move(cm, [1.7, .85, 1.6], [1.55, .8, 1.45], [.35, .5, 0], [.4, .48, 0], k); return {}; }; }, { fov: 36 })],
  // "o bicho perdeu o interesse": a onça vira a cabeça pro lado, entediada
  [F(15, 'o bicho perdeu'), (a, b) => sala(a, b, (Q) => { const gb = B.gamba(); gb.g.position.set(.85, .16, .05); gb.g.rotation.y = -PI / 2; Q.c.add(gb.g); const o = onca(Q.c, -.25, -.05, PI / 2 - .1);
    return (t, k, cm, u) => { gb.morto(t, 3, {}); o.pose(t, { baixa: .1, vira: -ss(u, .3, .6) * .8, pisca: ((t * .5) % 1) < .08 ? 1 : 0 }); orbita(cm, [.1, .7, 0], 1.9, .15, 20, 45, k); return {}; }; })],
  // "e o homem quis ter certeza de quem tinha matado": os olhos da onça mudam — de bicho pra gente
  [F(15, 'e o homem'), (a, b) => sala(a, b, (Q) => { const o = onca(Q.c, -.25, -.05, PI / 2 - .1); return (t, k, cm, u) => { o.pose(t, { baixa: .1, vira: lerp(-.8, 0, ss(u, .2, .8)), olha: .1 }); const h = [-.25 + .55, .82, -.05 + .05];
    move(cm, [h[0] + .95, h[1] + .02, h[2] + .25], [h[0] + .8, h[1], h[2] + .2], h, h, k); return { vig: .95, sat: lerp(.8, .5, k) }; }; }, { fov: 28 })],
  // "a pelagem virou pele": transformação ESCURA (partículas pretas) — a onça vira o Otávio ajoelhado
  [F(15, 'a pelagem virou'), (a, b) => sala(a, b, (Q) => { const o = onca(Q.c, -.2, -.05, PI / 2 - .1); const ot = ator(Q.c, E.OTAVIO_NU, -.2, -.05, PI / 2); ajoelha(ot, -.2, -.05, PI / 2); const gb = B.gamba(); gb.g.position.set(.85, .16, .05); gb.g.rotation.y = -PI / 2; Q.c.add(gb.g);
    const V = vira(Q.c, o, ot, [-.2, .16, -.05], { t0: a + .1, dur: 1.8, cor: 'escuro', roupa: false, alt: 1.1, raio: .55, flash: .7 }); return (t, k, cm, u) => { gb.morto(t, 3, {}); o.pose(t, {}); ot.pose(soma(AJOELHA, vivo(t, 2, .4))); rosto(ot, null, t, 'neutro', { look: [.5, -.4] }); V.upd(t);
      orbita(cm, [-.1, .8, 0], [2.7, 2.4], [.2, .15], 120, 90, k); return { bloom: .35, bloomT: .8 }; }; })],
  // "e de joelhos em cima do colchão apareceu um homem de cinquenta e quatro anos, magro, barba e unhas compridas": a lua nele (coberto pela sombra)
  [F(15, 'e de joelhos'), (a, b) => sala(a, b, (Q) => { const ot = ator(Q.c, E.OTAVIO_NU, -.2, -.05, PI / 2); ajoelha(ot, -.2, -.05, PI / 2); const gb = B.gamba(); gb.g.position.set(.85, .16, .05); gb.g.rotation.y = -PI / 2; Q.c.add(gb.g);
    return (t, k, cm, u) => { gb.morto(t, 3, {}); ot.pose(soma({ ...AJOELHA, lean: 10, shL: [20, 14], elL: 30, shR: [20, 14], elR: 30 }, vivo(t, 2, .6))); rosto(ot, null, t, 'desconfiado', { look: [.5, -.3] });
      const h = P_(ot); move(cm, [h[0] + 1.7, h[1] + .05, h[2] + 1.0], [h[0] + 1.5, h[1], h[2] + .85], [h[0], h[1] - .35, h[2]], [h[0], h[1] - .2, h[2]], k); return { vig: .95 }; }; }, { perto: true })],
  [F(15, 'magro barba'), (a, b) => sala(a, b, (Q) => { const ot = ator(Q.c, E.OTAVIO_NU, -.2, -.05, PI / 2); ajoelha(ot, -.2, -.05, PI / 2); return (t, k, cm, u) => { ot.pose(soma({ ...AJOELHA, lean: 8, headY: 8 }, vivo(t, 2, .5))); rosto(ot, null, t, 'desconfiado', { look: [.4, -.3], olhos: .6 }); const h = P_(ot);
    move(cm, [h[0] + 1.3, h[1] + .15, h[2] + .6], [h[0] + .85, h[1] + .03, h[2] + .3], h, h, k); return { vig: 1.0 }; }; }, { fov: 30, perto: true })],
  // "ele esticou a mão pra pegar o gambá pelo rabo": a mão de unhas compridas chegando no rabo pelado
  [F(15, 'ele esticou'), (a, b) => sala(a, b, (Q) => { const ot = ator(Q.c, E.OTAVIO_NU, -.05, -.05, PI / 2); ajoelha(ot, -.05, -.05, PI / 2); const gb = B.gamba(); gb.g.position.set(.75, .16, .05); gb.g.rotation.y = -PI / 2; Q.c.add(gb.g);
    return (t, k, cm, u) => { gb.morto(t, 3, {}); const e = ss(u, .2, 1.8); ot.pose(soma({ ...AJOELHA, lean: lerp(10, 38, e), shR: [lerp(20, 80, e), 10], elR: lerp(30, 5, e) }, vivoS(t, 2, .4))); rosto(ot, null, t, 'neutro', { look: [.5, -.5] }); const m = PM(ot, 'R');
      move(cm, [.5, 1.0, 1.9], [.55, .85, 1.6], [.25, .55, 0], [.45, .4, 0], k); return { vig: .9 }; }; }, { perto: true })],
  // "e a sala inteira ficou branca": FLASH branco total
  [F(15, 'e a sala'), (a, b) => sala(a, b, (Q) => { const ot = ator(Q.c, E.OTAVIO_NU, -.05, -.05, PI / 2); ajoelha(ot, -.05, -.05, PI / 2); const fl = sprite('#FFFFFF', 30, 0); fl.position.set(.3, .75, 1.2); Q.c.add(fl); const tf = F(15, 'ficou branca');
    return (t, k, cm, u) => { ot.pose(soma({ ...AJOELHA, lean: 30, shR: [80, 10], elR: 5, headY: 40 }, vivoS(t, 2, .4))); rosto(ot, null, t, 'surpreso', { look: [.6, 0] }); const f = clamp((t - tf + .2) * 3); fl.material.opacity = f;
      move(cm, [.5, .9, 1.8], [.45, .88, 1.7], [0, .5, 0], [0, .5, 0], k); return { exposure: 1 + f * 2.5, bloom: .5 + f, bloomT: .7 - f * .4 }; }; }, { perto: true })],
], F(15, 'lanternas') - .05);

export const INVASAO2 = seq([
  // "lanternas": os feixes cortando a fumaça e as penas no ar
  [F(15, 'lanternas'), (a, b) => sala(a, b, (Q) => { const fx = [0, 1, 2].map(() => feixe(Q.c)); const pz = X.flutua(Q.c, [0, .2, 0, 4, 2.2, 3.5], { n: 40, pena: true, cor: '#2A2A30', seed: 6 }); const fum = X.cheiro(Q.c, [[1.5, .3, 2.2], [.5, 1.2, 1], [-1, 1.6, -.5]], '#C8D0E0', { n: 40, tam: .7, op: .18, vel: .03 });
    return (t, k, cm, u) => { fx.forEach((f, i) => { f.position.set(1.2 + i * .35, 1.4 + i * .05, 2.6); f.lookAt(-.2 + Math.sin(t * 2 + i * 2) * .8, .5 + Math.sin(t * 1.3 + i) * .3, Math.cos(t * 1.7 + i) * .6); }); pz(t); fum(t, 1);
      move(cm, [-1.5, 1.2, -1.6], [-1.3, 1.15, -1.4], [1.2, 1.2, 2.2], [1.4, 1.1, 2.4], k, { treme: .01, t }); return { exposure: 1.2, bloom: .6, bloomT: .6 }; }; }, { fov: 44 })],
  // "fuzis": agentes de colete entrando em formação
  [F(15, 'fuzis'), (a, b) => sala(a, b, (Q) => { Q.S.abrePorta(1); const ag = [0, 1, 2].map((i) => ator(Q.c, E.AGENTE_COR(i), 1.5, 3.4 + i * .6, PI)); const fx = ag.map(() => feixe(Q.c));
    return (t, k, cm, u) => { ag.forEach((g, i) => { const z = 3.4 + i * .6 - u * 1.4; const zz = Math.max(z, .9 + i * .45); g.root.position.set(1.5 - i * .5 * clamp((3.0 - zz) / 1.5), 0, zz); g.pose(soma(z > zz ? G_MIRA : soma(G_MIRA, { lean: 4 }), z > zz ? {} : vivo(t, i))); rosto(g, null, t, 'bravo');
      const m = PM(g, 'R'); fx[i].position.set(m[0], m[1], m[2]); fx[i].lookAt(-.1, .4, 0); });
      move(cm, [-.8, 1.0, -.4], [-.7, .95, -.2], [1.4, 1.2, 2.0], [1.2, 1.1, 1.6], k, { treme: .008, t }); return { exposure: 1.15 }; }; }, { fov: 40 })],
  // "um drone filmando pela janela": lá fora, a luz vermelha piscando
  [F(15, 'um drone'), (a, b) => fora(a, b, (Q) => { const dr = L.drone(); Q.c.add(dr.g); dr.g.rotation.y = PI; return (t, k, cm, u) => { dr.g.position.set(4 + Math.sin(t) * .1, 1.9 + Math.sin(t * 2) * .05, -9.4); dr.voa(t);
    move(cm, [6.4, 2.2, -6.4], [5.9, 2.1, -6.9], [4, 1.9, -9.4], [4, 1.9, -9.4], k); return { exposure: 1.3 }; }; }, { fov: 40 })],
  // "e a voz da delegada Marina Teles gritando polícia federal, mão na cabeça": Marina na porta, lanterna em punho
  [F(15, 'e a voz'), (a, b) => sala(a, b, (Q) => { Q.S.abrePorta(1); const ma = ator(Q.c, E.MARINA, 1.5, 2.3, PI + .2); const fx = feixe(Q.c, '#FFF4E0'); const ag = ator(Q.c, E.AGENTE_COR(4), 2.0, 2.9, PI);
    return (t, k, cm, u) => { const gri = t > F(15, 'policia federal') - .1; ma.pose(soma({ shR: [95, 4], elR: 10, shL: gri ? [120, 30] : [60, 20], elL: gri ? 40 : 70, lean: 6 }, vivo(t, 3, 1.4))); rosto(ma, null, t, 'bravo', { mouth: { open: gri ? .6 + .3 * Math.sin(t * 14) : .1, round: .3 } });
      ag.pose(soma(G_MIRA, vivo(t, 4))); rosto(ag, null, t, 'bravo'); const m = PM(ma, 'R'); fx.position.set(m[0], m[1], m[2]); fx.lookAt(-.4, .4, -.2);
      move(cm, [2.5, 1.15, .9], [2.35, 1.1, 1.15], P_(ma), P_(ma), k); return { exposure: 1.15 }; }; }, { fov: 46, perto: true })],
  // "enquanto seis agentes da Corregedoria entravam": a sala enche de colete
  [F(15, 'enquanto seis'), (a, b) => sala(a, b, (Q) => { Q.S.abrePorta(1); const ag = [0, 1, 2, 3, 4, 5].map((i) => ator(Q.c, E.AGENTE_COR(i), 1.5, 3.5, PI)); const dest = [[1.6, 1.6], [.9, 1.5], [2.2, 1.0], [-1.0, 1.4], [2.3, .3], [-1.6, .2]];
    return (t, k, cm, u) => { ag.forEach((g, i) => { const e = clamp((u - i * .13) * 2.2); g.root.visible = e > 0; const x = lerp(1.5, dest[i][0], e), z = lerp(3.5, dest[i][1], e); g.root.position.set(x, 0, z); g.root.rotation.y = Math.atan2(-x, -z); g.pose(soma(G_MIRA, e < 1 && e > 0 ? { lean: 10 } : vivo(t, i))); rosto(g, null, t, 'bravo'); });
      orbita(cm, [0, .8, .4], 3.6, 1.3, 210, 235, k); return { exposure: 1.15 }; }; }, { fov: 44 })],
  // "e encontravam, pelado, de joelhos": o Otávio de costas, mãos na cabeça, coberto pela sombra
  [F(15, 'e encontravam'), (a, b) => sala(a, b, (Q) => { const ot = ator(Q.c, E.OTAVIO_NU, -.1, -.05, PI / 2 + .3); ajoelha(ot, -.1, -.05, PI / 2 + .3); const fx = [0, 1].map(() => feixe(Q.c)); fx.forEach((f) => f.traverse((o) => { if (o.material && o.material.blending === THREE.AdditiveBlending) o.material.opacity = .05; }));
    return (t, k, cm, u) => { ot.pose(soma({ ...AJOELHA, ...MAOS_CABECA }, vivoS(t, 2, .5))); rosto(ot, null, t, 'medo'); fx.forEach((f, i) => { f.position.set(1.4 + i * .6, 1.4, 1.8); f.lookAt(-.1, .7 + Math.sin(t * 3 + i) * .05, 0); });
      move(cm, [-1.7, .9, -.9], [-1.55, .88, -.8], [-.1, .65, -.05], [0, .62, 0], k); return { exposure: 1.0, vig: .9 }; }; })],
  // "um homem que tinha morrido em dois mil e vinte e quatro": o cartaz PROCURADO com o carimbo ENCONTRADO
  [F(15, 'um homem que'), (a, b) => tela2D(a, b, (x, w, h, t) => { x.fillStyle = '#E8DCC0'; x.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { x.fillStyle = 'rgba(120,90,50,.06)'; x.fillRect((i * 137) % w, (i * 71) % h, 9, 9); }
    x.fillStyle = '#1A1410'; x.textAlign = 'center'; x.font = '900 120px Inter'; x.fillText('PROCURADO', w / 2, 130); x.save(); x.translate(w * .28, h * .26); X.retrato('#D2A07C', '#9C988E', '#C8AE84', { barba: 'rgba(90,86,80,.3)', fundo: '#B8C0CC' })(x, w * .44, h * .62); x.restore();
    x.fillStyle = '#1A1410'; x.font = '800 40px Inter'; x.fillText('OTÁVIO BRANDÃO — VISTO POR ÚLTIMO: PANTANAL, 2024', w / 2, h * .25);
    const e = clamp((t - F(15, 'tinha morrido') - .2) * 5); if (e > 0) { x.save(); x.translate(w / 2, h * .6); x.rotate(-.18); const s = 1 + (1 - e) * 1.5; x.scale(s, s); x.globalAlpha = e * .92; x.strokeStyle = '#1E8A3A'; x.lineWidth = 14; x.strokeRect(-380, -80, 760, 160); x.fillStyle = '#1E8A3A'; x.font = '900 120px Inter'; x.fillText('ENCONTRADO', 0, 44); x.restore(); x.globalAlpha = 1; } }, { zoom: .1 })],
  // MARINA: "Otávio Brandão" — a lanterna no rosto dele, ela sem acreditar
  [T(16, 0) - .05, (a, b) => sala(a, b, (Q) => { const ma = ator(Q.c, E.MARINA, 1.0, .9, -PI * .75); const ot = ator(Q.c, E.OTAVIO_NU, -.1, -.05, PI / 4); ajoelha(ot, -.1, -.05, PI / 4); const fx = feixe(Q.c, '#FFF4E0');
    return (t, k, cm, u) => { fala(ma, 'ma', t, 'surpreso', { shR: [80, 4], elR: 10, shL: [30, 10], elL: 40 }, .8); rosto(ma, 'ma', t, 'surpreso'); ot.pose(soma({ ...AJOELHA, ...MAOS_CABECA }, vivoS(t, 2, .4))); rosto(ot, null, t, 'medo', { olhos: .4 });
      const m = PM(ma, 'R'); fx.position.set(m[0], m[1], m[2]); fx.lookAt(...P_(ot)); move(cm, [-.9, 1.25, 1.6], [-.8, 1.2, 1.45], P_(ma), P_(ma), k); return { exposure: 1.1 }; }; })],
  // OTÁVIO: "Otávio, é, acho que é isso" — pisca contra a luz, testa a boca, cheira o ar (tique de bicho)
  [T(17, 0) - .05, (a, b) => sala(a, b, (Q) => { const ot = ator(Q.c, E.OTAVIO_NU, -.1, -.05, PI / 4); ajoelha(ot, -.1, -.05, PI / 4); const fx = feixe(Q.c, '#FFF4E0'); const tic = F(17, 'acho');
    return (t, k, cm, u) => { const cheira = Math.exp(-Math.pow((t - tic + .4) * 3, 2)); fala(ot, 'ot', t, 'neutro', { ...AJOELHA, shL: [130, 40], elL: 125, shR: [60, 20], elR: 60, headX: -cheira * 18, headY: Math.sin(t * 7) * 6 * cheira }, .6); rosto(ot, 'ot', t, 'neutro', { olhos: ((t * 1.3) % 1) < .12 ? .1 : .55, look: [.4, .1] });
      fx.position.set(.9, 1.2, .9); fx.lookAt(...P_(ot)); const h = P_(ot); move(cm, [h[0] + .75, h[1] + .05, h[2] + .9], [h[0] + .65, h[1] + .03, h[2] + .8], h, h, k); return { exposure: 1.1, vig: .9 }; }; }, { perto: true })],
], T(18, 0) - .05);


export const BLOCO_D = [...CHACARA, ...ONCA, ...INVASAO2];
