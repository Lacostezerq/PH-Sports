// BLOCO C — a ligação pra Corregedoria (tela dividida), a garagem do Fontes (rato → porta-malas → cachorro),
// a visão de cachorro com os cheiros coloridos, o cronômetro da Karen e o rastro até a estrada de terra (linhas 11 a 14).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, clamp, lerp, smooth, sprite, P, PM,
  seq, F, T, tela2D, orbita, move, vira, poeira, NOITE, CLIN, CAO, FLASHB, divisao } from './an_comum.js';
import { carro, kaFala, SENT, fixaSentado, ORELHA } from './an_b.js';
import * as L from './an_lugares.js';
import * as B from './an_bichos.js';
import * as E from './an_elenco.js';
import * as X from './an_fx.js';

const PI = Math.PI;
const ss = (t, a, d = .4) => smooth((t - a) / d);
const NOITE_C = { ...NOITE, bloom: .35, bloomT: .8 };
/** Visão de cachorro: azul e amarelo, o resto apagado; o cheiro brilha. */
const VCAO = { ...CAO, sat: .35, tint: '#C8D4FF', bloom: .55, bloomT: .66, vig: .7 };
const GARAGEM = { tint: '#FFE0A8', sat: .9, vig: .7, bloom: .4, bloomT: .78, exposure: .95 };

// ------------------------------------------------------------------ cenários desta parte
/** Sacada da Karen à noite. Karen (de casa) com o celular na orelha. */
const sacada = (a, b, fn, o = {}) => cena(a, b, { fov: o.fov || 34, bg: '#0A0E1E', perto: true }, (c) => { const S = L.sacada(c); const ka = ator(c, E.KAREN_CASA, .1, -.35, .3);
  const D = o.dividida ? divisao(c, (c2, cam2) => corr2(c2, cam2, o.marina || {}), { fov: 30, entra: o.entra ?? .4, bg: '#1A1E28' }) : null;
  const cel = celular(c, ka); const U = fn({ S, ka, c }); return (t, k, cm, u) => { const r = U(t, k, cm, u) || {}; if (o.cel !== false) cel(); if (D) D(t, k, cm, u); return { ...NOITE_C, ...r }; }; });
/** Metade direita: Marina na sala da Corregedoria, sentada, falando ao telefone. */
function pilhasBaixas(C) { C.mesa.children.forEach((m) => { if (m.position.y > .86) m.visible = false; }); }
function luzCorr(c) { c.add(new THREE.HemisphereLight('#C8D0E8', '#3A3020', .9)); const l = new THREE.PointLight('#FFE8C8', 3, 4, 1.2); l.position.set(.9, 1.7, .4); c.add(l); }
function corr2(c2, cam2, o) { const C = L.corregedoria(c2); luzCorr(c2); pilhasBaixas(C); const ma = ator(c2, E.MARINA_MESA, 0, -1.0, 0); fixaSentado(ma, 0, -1.0, 0, .48); const cel = celular(c2, ma); const pz = poeira(c2, [-.8, .8, -.6, .8, 1.6, .4], { n: 30 });
  return (t, k, cm2, u) => { pz(t); const fl = o.fala ?? true; const base = { ...SENT, ...ORELHA, shL: [50, 10], elL: 70, lean: 8 };
    if (fl) { fala(ma, 'ma', t, 'desconfiado', base, 1.2); rosto(ma, 'ma', t, 'desconfiado'); } else { ma.pose(soma(base, vivoS(t, 4, .7))); rosto(ma, null, t, 'desconfiado'); }
    cel(); const h = P(ma, 0, .12, 0); cm2.position.set(h[0] - 1.0 + Math.sin(t * .3) * .05, h[1] + .3, h[2] + 1.6 - k * .2); cm2.lookAt(h[0], h[1] - .05, h[2]); }; }
/** Garagem do prédio do Fontes. */
const garagem = (a, b, fn, o = {}) => cena(a, b, { fov: o.fov || 38, bg: '#0E0C08' }, (c) => { const G = L.garagem(c); const U = fn({ G, c }); return (t, k, cm, u) => ({ ...GARAGEM, ...(U(t, k, cm, u) || {}) }); });
/** Pastor-alemão (igual ao Major: o mesmo modelo). */
/** Celular preso na mão direita (segue a mão). */
function celular(c, k) { const m = new THREE.Mesh(new THREE.BoxGeometry(.05, .11, .014), new THREE.MeshToonMaterial({ color: '#141418' })); c.add(m); const v = new THREE.Vector3(), q = new THREE.Quaternion();
  return () => { const h = k.hands.R; h.updateWorldMatrix(true, false); h.getWorldPosition(v); h.getWorldQuaternion(q); m.position.copy(v); m.quaternion.copy(q); m.translateY(-.02); m.translateX(-.02); }; }
const cao = (c, x, z, ry = 0) => { const d = B.pastorAlemao(); d.g.position.set(x, 0, z); d.g.rotation.y = ry; c.add(d.g); return d; };

// mapa do Brasil bem simples (contorno estilizado, em fração da caixa)
const BR = [[.62, .02], [.74, .08], [.86, .16], [.98, .26], [.96, .36], [.86, .44], [.82, .56], [.76, .66], [.66, .74], [.6, .84], [.52, .98], [.46, .9], [.4, .8], [.36, .7], [.3, .62], [.22, .58], [.14, .5], [.04, .42], [.02, .32], [.1, .24], [.2, .18], [.3, .1], [.42, .12], [.52, .04]];

export const LIGACAO = seq([
  // "Naquela noite, ela ligou pra única pessoa em quem confiava": a sacada, a cidade lá embaixo, ela disca
  [F(11, 'naquela noite'), (a, b) => sacada(a, b, (Q) => (t, k, cm, u) => { const ph = clamp(u / 1.2); Q.ka.pose(soma({ shR: [lerp(40, 100, ph), lerp(10, 28, ph)], elR: lerp(80, 132, ph), shL: [20, 8], elL: 20, headX: lerp(14, 0, ph) }, vivo(t, 3, 1.2))); rosto(Q.ka, null, t, 'preocupado', { look: [lerp(.2, -.3, ph), lerp(-.5, 0, ph)] });
    move(cm, [1.3, 1.7, 1.25], [.6, 1.4, 1.22], [.1, 1.0, -.3], P(Q.ka, 0, .0, 0), k); return {}; })],
  // "dentro da Polícia Federal, a delegada Marina Teles, da Corregedoria": a tela se divide e a Marina atende
  [F(11, 'a delegada'), (a, b) => sacada(a, b, (Q) => (t, k, cm) => { Q.ka.pose(soma(ORELHA, vivo(t, 3, 1.4))); rosto(Q.ka, null, t, 'preocupado', { look: [-.4, 0] }); const h = P(Q.ka, 0, .1, 0);
    move(cm, [h[0] + .55, h[1] - .05, 1.25], [h[0] + .45, h[1] - .05, 1.2], [h[0] + .3, h[1] - .05, h[2]], [h[0] + .28, h[1] - .05, h[2]], k); return {}; }, { dividida: true, marina: { fala: false } })],
  // MARINA: "O Ivan Fontes tem vinte e dois anos de casa..." — tela dividida
  [T(12, 0) - .05, (a, b) => sacada(a, b, (Q) => (t, k, cm) => { Q.ka.pose(soma({ ...ORELHA, shL: [30, 40], elL: 90 }, vivo(t, 3, 1.6))); rosto(Q.ka, null, t, 'desconfiado', { look: [-.4, -.1] }); const h = P(Q.ka, 0, .1, 0);
    move(cm, [h[0] + .45, h[1] - .02, 1.24], [h[0] + .5, h[1] - .08, 1.2], [h[0] + .28, h[1] - .05, h[2]], [h[0] + .26, h[1] - .05, h[2]], k); return {}; }, { dividida: true, entra: .01 })],
  // "e medalha de mérito": FLASH — foto do Fontes recebendo medalha
  [F(12, 'e medalha'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#20242C'; x.fillRect(0, 0, w, h); x.save(); x.translate(w * .33, h * .05); x.rotate(-.03);
    x.fillStyle = '#F4F1EA'; x.fillRect(0, 0, w * .34, h * .7); x.translate(w * .02, h * .02); X.retrato('#D8A880', '#5A5A60', '#2A2E3A', { fundo: '#5A7A9A', legenda: 'MÉRITO POLICIAL' })(x, w * .3, h * .62);
    x.fillStyle = '#2A6ACA'; x.fillRect(w * .137, h * .4, w * .025, h * .056); x.fillStyle = '#E8C040'; x.beginPath(); x.arc(w * .15, h * .48, h * .028, 0, 7); x.fill(); x.restore();
    const fl = 1 - clamp(t * 4); if (fl > 0) { x.fillStyle = `rgba(255,255,255,${fl})`; x.fillRect(0, 0, w, h); } }, { zoom: .12 })],
  // "eu não arrisco minha carreira por um menino procurado": a Marina em tela cheia, firme
  [F(12, 'eu nao arrisco'), (a, b) => cena(a, b, { fov: 32, bg: '#1A1E28' }, (c) => { const C = L.corregedoria(c); luzCorr(c); pilhasBaixas(C); const ma = ator(c, E.MARINA_MESA, 0, -1.0, 0); fixaSentado(ma, 0, -1.0, 0, .48); const cel = celular(c, ma);
    return (t, k, cm) => { fala(ma, 'ma', t, 'bravo', { ...SENT, ...ORELHA, shL: [60, 20], elL: 80, lean: 12 }, 1.4); cel(); rosto(ma, 'ma', t, 'bravo'); orbita(cm, P(ma, 0, .05, 0), [1.9, 1.6], [.35, .3], -40, -20, k); return { vig: .6 }; }; })],
  // "me dá um endereço": a caneta batendo na mesa a cada sílaba — en-de-re-ço
  [F(12, 'me da um'), (a, b) => cena(a, b, { fov: 30, bg: '#1A1E28' }, (c) => { const C = L.corregedoria(c); luzCorr(c); pilhasBaixas(C); const ma = ator(c, E.MARINA_MESA, 0, -1.0, 0); fixaSentado(ma, 0, -1.0, 0, .48);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .15, 8), new THREE.MeshToonMaterial({ color: '#1A3A8A' })); c.add(can); const t0 = F(12, 'um endereco'); const cel = celular(c, ma);
    return (t, k, cm) => { const bt = Math.max(0, t - t0); const fase = (bt * 3.4) % 1; const bate = bt > 0 && bt < 1.3 ? Math.pow(Math.abs(Math.sin(fase * PI)), .6) : .6;
      fala(ma, 'ma', t, 'bravo', { ...SENT, ...ORELHA, shL: [lerp(42, 62, bate), 12], elL: lerp(88, 60, bate), lean: 14 }, 1.0); cel(); rosto(ma, 'ma', t, 'bravo');
      const m = PM(ma, 'L'); can.position.set(m[0], m[1] - .04, m[2] + .02); can.rotation.set(.3, 0, .2);
      move(cm, [m[0] - .4, m[1] + .7, m[2] + 1.1], [m[0] - .45, m[1] + .65, m[2] + 1.0], [m[0], m[1], m[2]], P(ma, 0, -.1, 0), k, { treme: bate < .1 ? .006 : 0, t }); return { vig: .6 }; }; })],
  // "sem endereço, não tem operação": tela dividida — a Karen fecha os olhos
  [F(12, 'sem endereco'), (a, b) => sacada(a, b, (Q) => (t, k, cm) => { Q.ka.pose(soma({ ...ORELHA, headX: 14 }, vivo(t, 3, 1.0))); rosto(Q.ka, null, t, 'triste', { olhos: .2, look: [0, -.5] }); const h = P(Q.ka, 0, .1, 0);
    move(cm, [h[0] + .4, h[1] - .05, 1.24], [h[0] + .36, h[1] - .06, 1.15], [h[0] + .22, h[1] - .05, h[2]], [h[0] + .2, h[1] - .06, h[2]], k); return {}; }, { dividida: true, entra: .01 })],
], T(13, 0) - .05);

export const RASTRO = seq([
  // "Um endereço, num país de oito milhões de quilômetros quadrados": a Karen abaixa o celular; o mapa se afasta
  [T(13, 0) - .05, (a, b) => sacada(a, b, (Q) => (t, k, cm, u) => { const ph = clamp(u / .9); Q.ka.pose(soma({ shR: [lerp(100, 20, ph), lerp(28, 8, ph)], elR: lerp(132, 40, ph), headX: 10 }, vivo(t, 3, 1.4))); rosto(Q.ka, null, t, 'triste', { look: [0, -.3] });
    move(cm, P(Q.ka, .3, -.05, .65), [.7, 1.7, 1.25], P(Q.ka, 0, .0, 0), P(Q.ka, 0, -.1, 0), k); return {}; })],
  [F(13, 'num pais de'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#0A1A2E'; x.fillRect(0, 0, w, h); const z = lerp(2.0, .9, smooth(k)); const cx = w / 2, cy = h / 2;
    const bw = h * .95 * z, bh = h * .95 * z, ox = cx - bw * .78, oy = cy - bh * .3; x.fillStyle = '#2E6A3E'; x.strokeStyle = '#8AE0A0'; x.lineWidth = 3; x.beginPath(); BR.forEach(([px, py], i) => x[i ? 'lineTo' : 'moveTo'](ox + px * bw, oy + py * bh)); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#FF3A3A'; x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill(); x.strokeStyle = '#FF3A3A'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, cy - 22); x.stroke();
    x.fillStyle = '#FFFFFF'; x.font = '800 44px Inter'; x.textAlign = 'center'; x.globalAlpha = clamp(k * 3 - .6); x.fillText('8.500.000 km²', w / 2, h * .74); x.globalAlpha = 1; }, { zoom: .02 })],
  // "mas na madrugada do décimo quarto andar, o Otávio tinha segurado a mala pela alça, sem luva": FLASH em câmera lenta da mão
  [F(13, 'mas na madrugada'), (a, b) => cena(a, b, { fov: 26, bg: '#06070C' }, (c) => { c.add(new THREE.AmbientLight('#5A6080', .5)); const sp = new THREE.SpotLight('#FFE8C8', 22, 6, .45, .6, 1.4); sp.position.set(.8, 2.4, 1.4); c.add(sp, sp.target);
    const ot = ator(c, E.OTAVIO, 0, 0, -.3); const m = X.mala({ dinheiro: false }); m.rotation.x = -PI / 2; c.add(m); const R = new THREE.PointLight('#FF4040', .4, .8, 2); c.add(R);
    return (t, k, cm, u) => { const tl = a + (t - a) * .35; ot.pose(soma({ shR: [8, 8], elR: 10, shL: [10, 8], elL: 14 }, vivo(tl, 2, .6))); rosto(ot, null, tl, 'neutro'); const h = PM(ot, 'R'); m.position.set(h[0], h[1] - .15, h[2] + .045); sp.target.position.set(h[0], h[1], h[2]); R.position.set(h[0] + .1, h[1], h[2] + .2);
      move(cm, [h[0] + .85, h[1] + .25, h[2] + 1.3], [h[0] + .55, h[1] + .1, h[2] + .9], [h[0], h[1] - .05, h[2]], [h[0], h[1] - .04, h[2]], k); return { ...FLASHB, vig: .9 }; }; })],
  // "e o Major tinha sido cão de busca da polícia por oito anos": o Major na clínica levanta a cabeça, orelha de pé
  [F(13, 'e o major'), (a, b) => cena(a, b, { fov: 32 }, (c) => { const S = L.salaExame(c); const d = cao(c, -.3, .2, .5); const pz = poeira(c, [-1, 1, .2, 1.4, 1, 1.5], { n: 40 });
    return (t, k, cm, u) => { pz(t); const lv = ss(u, .4, 1.4); d.pose(t, { deita: 0, senta: 1, olha: lerp(.35, -.08, lv), orelhaTras: lerp(1, 0, lv), rabo: .3 }); const h = [-.13, .72, .51];
      move(cm, [.75, .85, 1.7], [.55, .82, 1.45], [h[0], h[1] - .1, h[2]], h, k); return { ...CLIN, vig: .5 }; }; })],
  // "meia-noite e vinte, garagem de um prédio no Sudoeste": a garagem com luz amarela, o sedã preto do Fontes
  [F(13, 'garagem de um'), (a, b) => garagem(a, b, (Q) => (t, k, cm) => { Q.G.luzes[1].intensity = 5 * (Math.sin(t * 23) > .9 ? .3 : 1); move(cm, [2.6, 1.5, -5.6], [1.8, 1.2, -4.6], [0, .6, -1.2], [0, .5, -1.6], k); return {}; })],
  // "um rato subiu pela roda traseira do carro do delegado Fontes": visão de rato, subindo pelo pneu
  [F(13, 'um rato subiu'), (a, b) => garagem(a, b, (Q) => { const r = B.ratoBranco(); Q.c.add(r.g); const [wx, wy, wz] = Q.G.roda;
    return (t, k, cm, u) => { const e = clamp(u / 1.8); let p; if (e < .3) { p = [wx + .14, 0, wz + .6 - e / .3 * .6]; r.g.rotation.set(0, PI, 0); } else { const f = (e - .3) / .7; p = [wx + .14, f * .62, wz]; r.g.rotation.set(PI / 2 * smooth(f * 3), PI, 0); }
      r.g.position.set(...p); r.anda(u * .6, t, { corre: true }); move(cm, [wx + .75, .12, wz + .55], [wx + .62, .3, wz + .4], [wx + .1, .2, wz], [wx + .1, .55, wz], k); return { ...GARAGEM, exposure: .8, vig: .95 }; }; }, { fov: 44 })],
  // "se espremeu pelo vão do porta-malas": o rato entra na fresta da tampa
  [F(13, 'se espremeu'), (a, b) => garagem(a, b, (Q) => { const r = B.ratoBranco(); Q.c.add(r.g); Q.G.carro.abrePM(.035);
    return (t, k, cm, u) => { const e = clamp(u / 1.4); r.g.position.set(lerp(.5, .1, e), .86, lerp(-1.9, -2.15, e)); r.g.rotation.set(0, PI - .9 + e * .5, 0); r.g.scale.set(1, 1 - e * .4, 1 + e * .2); r.g.visible = e < .97; r.anda(u * .5, t, {});
      move(cm, [1.0, 1.15, -2.9], [.7, 1.05, -2.75], [.2, .85, -2.1], [.1, .85, -2.15], k); return {}; }; })],
  // "e lá dentro, em cima do estepe, tava a mala preta com o adesivo rasgado": dentro do porta-malas, uma fresta de luz
  [F(13, 'e la dentro'), (a, b) => garagem(a, b, (Q) => { Q.G.fresta.intensity = 9; const m = Q.G.malaPM; m.rotation.y = PI + .2; m.updateWorldMatrix(true, false); const p = new THREE.Vector3(); m.getWorldPosition(p); const lz = new THREE.PointLight('#FFD890', 1.2, .7, 1.5); lz.position.set(p.x + .1, p.y + .25, p.z - .32); Q.c.add(lz);
    return (t, k, cm) => { Q.G.fresta.intensity = 8 + Math.sin(t * 2) * 1.5; move(cm, [p.x + .16, p.y + .14, p.z - .4], [p.x + .08, p.y + .11, p.z - .38], [p.x - .03, p.y + .05, p.z - .15], [p.x - .04, p.y + .05, p.z - .17], k); return { exposure: 1.05, vig: .9, bloom: .5, bloomT: .62 }; }; }, { fov: 46 })],
  // "o rato saiu, foi pra trás de uma pilastra": desce do carro e corre pra pilastra
  [F(13, 'o rato saiu'), (a, b) => garagem(a, b, (Q) => { const r = B.ratoBranco(); Q.c.add(r.g); const pl = Q.G.pilastra;
    return (t, k, cm, u) => { const e = clamp(u / 1.3); const x = lerp(-.3, pl[0] + .1, e), z = lerp(-2.4, pl[2] - .45, e); r.g.position.set(x, 0, z); r.g.rotation.y = Math.atan2(pl[0] - (-.3), pl[2] - .45 - (-2.4)); r.anda(u * 1.2, t, { corre: true }); r.g.visible = e < .98;
      move(cm, [-1.25, .3, -1.4], [-1.4, .35, -1.6], [x, .05, z], [pl[0], .2, pl[2]], k); return {}; }; })],
  // "e de trás da pilastra saiu um pastor-alemão": a transformação atrás da pilastra (brilho dourado) e o cachorro sai
  [F(13, 'e de tras'), (a, b) => garagem(a, b, (Q) => { const pl = Q.G.pilastra; const r = B.ratoBranco(); r.g.position.set(pl[0], 0, pl[2] - .55); Q.c.add(r.g); const d = cao(Q.c, pl[0] + .1, pl[2] - .75, 0);
    const V = vira(Q.c, r, d, [pl[0] + .1, 0, pl[2] - .75], { t0: a + .1, dur: 1.4, roupa: false, alt: .8, raio: .5, flash: .8 }); const sai = F(13, 'saiu um pastor*');
    return (t, k, cm, u) => { r.pose(t, {}); V.upd(t); const w = clamp((t - sai - .2) / 1.4); d.g.position.set(pl[0] + .1 + w * 1.1, 0, pl[2] - .75 + w * 1.3); d.g.rotation.y = .7; if (w > 0 && w < 1) d.anda(w * 1.8, t, {}); else d.pose(t, { rabo: .4 });
      move(cm, [-.5, .9, -2.5], [-.8, .75, -2.55], [pl[0], .6, pl[2]], [pl[0] + .7, .45, pl[2] + .1], k); return {}; }; })],
  // "que encostou o focinho no porta-malas e puxou o ar": o focinho no porta-malas
  [F(13, 'que encostou'), (a, b) => garagem(a, b, (Q) => { const d = cao(Q.c, -.1, -2.95, 0);
    return (t, k, cm, u) => { d.pose(t, { fareja: .2 + Math.max(0, Math.sin(t * 9)) * .15, olha: -.25, rabo: .2 }); move(cm, [1.0, .75, -3.3], [.8, .7, -3.1], [-.1, .62, -2.55], [-.1, .65, -2.45], k); return {}; }; }, { fov: 34 })],
  // "perfume amadeirado, couro, suor de nervoso": VISÃO DE CACHORRO — as fumaças coloridas saindo do porta-malas
  [F(13, 'perfume'), (a, b) => garagem(a, b, (Q) => { const d = cao(Q.c, -.1, -2.95, 0); const o = [-.1, .78, -2.3]; const tc = [F(13, 'perfume'), F(13, 'couro'), F(13, 'suor de')];
    const fum = [['#9A6A3A', -.5], ['#B8BCC4', 0], ['#7AE07A', .5]].map(([cor, dx], i) => X.cheiro(Q.c, [o, [o[0] + dx * .5, o[1] + .25, o[2] - .2], [o[0] + dx, o[1] + .7, o[2] - .4], [o[0] + dx * 1.4, o[1] + 1.2, o[2] - .2]], cor, { n: 36, tam: .2, op: .6, vel: .12, seed: 3 + i, anima: i === 2 }));
    return (t, k, cm, u) => { d.pose(t, { fareja: .15 + Math.max(0, Math.sin(t * 8)) * .12, olha: -.3, rabo: .2 }); fum.forEach((f, i) => f(t, clamp((t - tc[i]) * 2) * (i === 2 ? .8 + Math.sin(t * 30) * .2 : 1)));
      move(cm, [1.1, 1.05, -3.75], [.9, 1.1, -3.5], [-.2, .95, -2.4], [-.25, 1.1, -2.45], k, { viva: .3 }); return VCAO; }; }, { fov: 42 })],
  // "e por baixo de tudo, um cheiro que nenhum ser humano deveria ter": a fumaça laranja-escura, viva, com brilho dourado
  [F(13, 'e por baixo'), (a, b) => garagem(a, b, (Q) => { const d = cao(Q.c, -.1, -2.95, 0); const o = [-.1, .7, -2.3];
    const bicho = X.cheiro(Q.c, [o, [o[0] + .25, o[1] + .2, o[2] - .25], [o[0] - .1, o[1] + .35, o[2] - .55], [o[0] + .05, o[1] + .3, o[2] - .7]], '#E0701A', { n: 70, tam: .16, op: .8, vel: .1, seed: 9, anima: true, add: true });
    const ouro = X.cheiro(Q.c, [o, [o[0] + .15, o[1] + .3, o[2] - .4]], '#FFD060', { n: 24, tam: .05, op: .9, vel: .2, seed: 4, anima: true, add: true });
    return (t, k, cm, u) => { d.pose(t, { fareja: .05, olha: -.4, orelhaTras: clamp(u - .8), rabo: 0 }); bicho(t, clamp(u * 1.2)); ouro(t, clamp(u - .3));
      move(cm, [.55, .85, -3.4], [.45, .82, -3.2], [-.05, .85, -2.6], [-.05, .85, -2.75], k, { viva: .25 }); return { ...VCAO, sat: .75, tint: '#E8E8FF', bloom: .7 }; }; }, { fov: 36 })],
  // "de mato, de lama, de bicho": o cheiro se mexe como um bicho em volta da cabeça dele (close no focinho)
  [F(13, 'de mato'), (a, b) => garagem(a, b, (Q) => { const d = cao(Q.c, -.1, -2.95, 0); const S = []; for (let i = 0; i < 60; i++) { const s = sprite(i % 5 ? '#E0701A' : '#FFD060', .08 + (i % 3) * .03, .8); Q.c.add(s); S.push(s); }
    return (t, k, cm, u) => { d.pose(t, { fareja: 0, olha: -.3, orelhaTras: .8, vira: Math.sin(t * 2) * .25 }); const c0 = [-.1, .82, -2.5];
      S.forEach((s, i) => { const f = i / 60, a2 = t * 1.6 + f * 6.28 * 1.5; const r = .25 + Math.sin(t * 3 + i) * .05; s.position.set(c0[0] + Math.cos(a2) * r, c0[1] + Math.sin(a2 * 2 + f * 3) * .12, c0[2] + Math.sin(a2) * r * .6); s.material.opacity = .6 + Math.sin(t * 6 + i) * .3; });
      orbita(cm, [-.1, .82, -2.6], 1.0, .1, 95, 140, k); return { ...VCAO, sat: .75, tint: '#E8E8FF', bloom: .7 }; }; }, { fov: 36 })],
  // "no pulso da Karen, parada de farol apagado na esquina, o cronômetro começou": o relógio no pulso — 0:00
  [F(13, 'no pulso'), (a, b) => carro(a, b, (Q) => { Q.gu.root.visible = false; return (t, k, cm, u) => { Q.ka.pose(soma({ ...SENT, shL: [55, 30], elL: 100, shR: [58, 10], elR: 30, headX: 18 }, vivoS(t, 3, .6))); rosto(Q.ka, null, t, 'desconfiado', { look: [.3, -.6] }); const m = PM(Q.ka, 'L');
    move(cm, [.3, 1.42, -.95], [.15, 1.38, -.9], [m[0], m[1], m[2]], P(Q.ka, 0, -.05, 0), k); return { ...NOITE_C, moc: false }; }; }, { noite: true, penas: false })],
  [F(13, 'zero hora'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#0A0C14'; x.fillRect(0, 0, w, h); x.fillStyle = '#3A3E48'; x.fillRect(0, h * .3, w, h * .4); x.fillStyle = '#C89670'; x.fillRect(w * .32, h * .3, w * .36, h * .4);
    x.fillStyle = '#18181C'; x.fillRect(w * .4, h * .12, w * .2, h * .76); x.fillStyle = '#0E2A1A'; x.beginPath(); x.roundRect(w * .37, h * .28, w * .26, h * .44, 30); x.fill(); x.strokeStyle = '#5A5E66'; x.lineWidth = 8; x.stroke();
    x.fillStyle = '#5AFF8A'; x.font = '800 120px Inter'; x.textAlign = 'center'; x.shadowColor = '#5AFF8A'; x.shadowBlur = 20; x.fillText('0:00', w / 2, h * .56); x.font = '700 34px Inter'; x.fillText('/ 6:00', w / 2, h * .66); x.shadowBlur = 0; }, { zoom: .1 })],
  // "o rastro desceu o Eixo Monumental": a fumaça laranja vira uma linha no ar; o cachorro corre no meio da avenida (drone)
  [F(13, 'o rastro desceu'), (a, b) => cena(a, b, { fov: 40, bg: '#0A1022' }, (c) => { const Ex = L.eixo(c); const d = cao(c, -12, 0, PI);
    const lin = X.cheiro(c, [[-12, .45, -2], [-11.8, .5, -20], [-12.2, .45, -40], [-12, .5, -60]], '#E0701A', { n: 120, tam: .18, op: .75, vel: .02, seed: 5, anima: true, add: true });
    return (t, k, cm, u) => { const z = -u * 6.5; d.g.position.set(-12, 0, z); d.anda(u * 6.5, t, { corre: true }); lin(t, 1); move(cm, [-6, 7, z + 8], [-9, 4, z + 6], [-12, .4, z - 2], [-12, .4, z - 4], 1, { viva: .2 }); return NOITE_C; }; })],
  // "atravessou a ponte do Lago Paranoá": plano aéreo, de lado, os arcos e o reflexo
  [F(13, 'atravessou a ponte'), (a, b) => cena(a, b, { fov: 36, bg: '#0A1022' }, (c) => { const Pn = L.ponte(c); const d = cao(c, -8, 0, PI / 2); d.g.position.y = Pn.Y;
    const lin = X.cheiro(c, [[-8, Pn.Y + .45, 0], [10, Pn.Y + .5, .2], [30, Pn.Y + .45, 0]], '#E0701A', { n: 80, tam: .2, op: .7, vel: .03, seed: 6, anima: true, add: true });
    return (t, k, cm, u) => { const x = -8 + u * 6.5; d.g.position.x = x; d.anda(u * 6.5, t, { corre: true }); lin(t, 1); move(cm, [x - 14, Pn.Y + 9, 26], [x - 6, Pn.Y + 4, 16], [x + 4, Pn.Y, 0], [x + 1, Pn.Y + .5, 0], k); return { ...NOITE_C, bloom: .5 }; }; })],
  // "saiu do asfalto pra uma estrada de terra no Lago Sul": poeira, mato dos dois lados, a lua
  [F(13, 'saiu do asfalto'), (a, b) => cena(a, b, { fov: 40, bg: '#101830' }, (c) => { const Et = L.estradaTerra(c); const d = cao(c, 0, 0, PI);
    return (t, k, cm, u) => { const z = 6 - u * 6; d.g.position.set(.3, 0, z); d.anda(u * 6, t, { corre: true }); Et.levanta([.3, 0, z], t); move(cm, [-1.6, .45, z - 3.5], [-1.0, .35, z - 2.2], [.3, .4, z], [.3, .5, z], k); return { ...NOITE_C, tint: '#C0CCFF' }; }; })],
  // "uma hora, duas, três": cortes rápidos do cachorro em lugares diferentes
  ...['uma hora', 'duas', 'tres'].map((fr, i) => [F(13, fr), (a, b) => cena(a, b, { fov: 38, bg: '#101830' }, (c) => { const Et = L.estradaTerra(c, { seed: 30 + i * 7 }); const d = cao(c, 0, 0, [PI, PI * .8, PI * 1.15][i]);
    return (t, k, cm, u) => { const z = -u * 5.5; d.g.position.set(.2 - i * .3, 0, z); d.anda(u * 5.5, t, { corre: true }); Et.levanta([.2, 0, z], t); const P0 = [[2.5, 1.2, z - 3], [-2.2, .6, z + 2.5], [0, 4.5, z - 1]][i];
      move(cm, P0, [P0[0] * .8, P0[1] * .9, P0[2] - .6], [.2, .4, z], [.2, .4, z - .5], k); return { ...NOITE_C, tint: '#C0CCFF' }; }; })]),
  // "vinte e dois quilômetros de focinho colado no chão": o carro da Karen de farol apagado, lá atrás, só a silhueta
  [F(13, 'vinte e dois'), (a, b) => cena(a, b, { fov: 34, bg: '#101830' }, (c) => { const Et = L.estradaTerra(c, { seed: 51 }); const d = cao(c, 0, 0, PI); const car = L.sedan({ cor: '#1E2430', farol: 0 }); car.g.rotation.y = PI; c.add(car.g);
    return (t, k, cm, u) => { const z = -u * 5; d.g.position.set(.3, 0, z); d.anda(u * 5, t, { corre: true, agacha: .4 }); Et.levanta([.3, 0, z], t, .7); car.g.position.set(-.4, 0, z + 12); move(cm, [1.8, .3, z - 2.5], [1.6, .35, z - 1.8], [.3, .35, z], [0, .5, z + 4], k); return { ...NOITE_C, tint: '#C0CCFF' }; }; })],
  // "na quarta hora, o cachorro parou no meio da estrada": desacelera e para
  [F(13, 'na quarta hora'), (a, b) => cena(a, b, { fov: 36, bg: '#101830' }, (c) => { const Et = L.estradaTerra(c, { seed: 17 }); const d = cao(c, 0, 0, PI);
    return (t, k, cm, u) => { const e = clamp(u / 1.8); const dist = 4 * (1 - Math.pow(1 - e, 2)); const z = -dist; d.g.position.set(.2, 0, z); if (e < 1) d.anda(dist, t, { corre: e < .5 }); else d.pose(t, { olha: -.1 }); Et.levanta([.2, 0, z], t, 1 - e);
      move(cm, [-2.2, 1.1, -5.5], [-1.6, .9, -5.2], [.2, .4, z], [.2, .45, z], k); return { ...NOITE_C, tint: '#C0CCFF' }; }; })],
  // "sentou, e não lembrava mais": senta no meio da estrada, olha em volta perdido, inclina a cabeça
  [F(13, 'sentou'), (a, b) => cena(a, b, { fov: 32, bg: '#101830' }, (c) => { const Et = L.estradaTerra(c, { seed: 17 }); const d = cao(c, .2, -4, PI);
    return (t, k, cm, u) => { const se = ss(u, 0, .5); d.pose(t, { senta: se, vira: Math.sin(u * 1.4) * .6 * ss(u, .5, .4), inclinaCab: ss(u, 1.2, .4) * .4, rabo: .1 }); move(cm, [.6, .8, -6.4], [.45, .75, -6.0], [.2, .55, -4], [.2, .6, -4], k); return { ...NOITE_C, tint: '#C0CCFF', vig: .75 }; }; })],
  // "e não lembrava mais o número do próprio prédio": na cabeça dele, a fachada com o número 214 virando pó
  [F(13, 'e nao lembrava'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#0E1428'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, w * .6); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.85)');
    x.fillStyle = '#C8C0B0'; x.fillRect(w * .3, h * .1, w * .4, h * .9); x.fillStyle = '#3A4A6A'; for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) x.fillRect(w * .34 + i * w * .12, h * .16 + j * h * .15, w * .08, h * .1);
    const e = clamp(k * 1.6 - .2); x.fillStyle = '#1A1A1E'; x.fillRect(w * .42, h * .62, w * .16, h * .14); x.fillStyle = '#F4F1EA'; x.font = '900 80px Inter'; x.textAlign = 'center'; x.globalAlpha = 1 - e; x.fillText('214', w / 2, h * .73); x.globalAlpha = 1;
    for (let i = 0; i < 90; i++) { const r = (Math.sin(i * 91.7) + 1) / 2, s = (Math.sin(i * 37.3) + 1) / 2; const px = w * .44 + r * w * .12 + e * (s - .3) * 260, py = h * .66 + s * h * .08 - e * e * 160 * r; x.fillStyle = `rgba(244,241,234,${e > 0 ? (1 - e) * .9 : 0})`; x.fillRect(px, py, 4, 4); }
    x.fillStyle = g; x.fillRect(0, 0, w, h); }, { zoom: .08 })],
  // KAREN: "Guilherme, quatro horas e dez, você ainda tá aí?" — o rosto pra fora da janela, sussurrando
  [T(14, 0) - .05, (a, b) => carro(a, b, (Q) => { Q.gu.root.visible = false; return (t, k, cm) => { kaFala(Q, t, 'preocupado', { shL: [70, 40], elL: 120, headY: 30, lean: 6 }, .9); const h = P(Q.ka, 0, .1, 0);
    move(cm, [-1.35, 1.38, -.35], [-1.2, 1.35, -.2], h, h, k); return { ...NOITE_C, moc: false }; }; }, { noite: true, penas: false })],
], T(15, 0) - .05);

export const BLOCO_C = [...LIGACAO, ...RASTRO];
