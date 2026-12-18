// BLOCO B — a pesquisa no quarto, a denúncia anônima, a invasão da clínica e a fuga (rato → cano → bueiro → gato → telhado),
// o jornal da TV, a armação, a embaixada e o pombo no carro da Karen (linhas 2 a 10).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, andar, G, clamp, lerp, smooth, easeIO, sprite, P, PM, PR,
  seq, F, T, tela2D, orbita, move, vira, poeira, penasAr, vivoF, NOITE, CLIN, TARDE, RATO, GATO, FLASHB, IMAG, TENSO, fixo, divisao } from './an_comum.js';
import * as L from './an_lugares.js';
import * as B from './an_bichos.js';
import * as E from './an_elenco.js';
import * as X from './an_fx.js';

const PI = Math.PI;
const ss = (t, a, d = .4) => smooth((t - a) / d);
export const SENT = { hipL: [88, 6], hipR: [88, 6], knL: 88, knR: 88 };
export function fixaSentado(k, x, z, ry, h) { const e = k.root.scale.x || 1; k.place(x, z, h - .28 * e, ry); if (k.sombra) k.sombra.visible = false; k.noChao = true; }
function imagina(c) { c.add(new THREE.HemisphereLight('#FFFFFF', '#C8CCE0', 1.4)); const l = new THREE.DirectionalLight('#FFF', 1.4); l.position.set(2, 5, 3); l.castShadow = true; c.add(l);
  const m = new THREE.Mesh(new THREE.CircleGeometry(6, 40), new THREE.MeshToonMaterial({ color: '#E8ECF8' })); m.rotation.x = -PI / 2; m.receiveShadow = true; c.add(m); }
export const correr = (t) => ({ ...andar(t * 1.6, 2.6), lean: 10 });
export const ORELHA = { shR: [100, 28], elR: 132 };   // telefone na orelha (mão direita)

// ------------------------------------------------------------------ QUARTO (4 da manhã) + celular
const quarto = (a, b, fn, o = {}) => cena(a, b, { fov: o.fov || 34, bg: '#04050A' }, (c) => { const Q = L.quartoGui(c); const g = ator(c, E.GUI_CUECA, Q.chao[0], Q.chao[2], .2); fixaSentado(g, Q.chao[0], Q.chao[2], .2, .1);
  const len = new THREE.Group();
  const cel = new THREE.Mesh(new THREE.BoxGeometry(.075, .15, .01), new THREE.MeshBasicMaterial({ color: '#BFE0FF' })); c.add(cel);
  const U = fn({ Q, g, cel, len });
  return (t, k, cm, u) => { g.pose(soma({ ...SENT, shR: [62, 6], elR: 80, shL: [40, 10], elL: 70, headX: 14 }, vivoS(t, 1, .6))); const m = PM(g, 'R'); cel.position.set(m[0], m[1] + .06, m[2] + .02); cel.lookAt(...P(g, 0, .25, 0));
    Q.luzCel.position.set(m[0], m[1] + .2, m[2] + .15); Q.luzCel.intensity = 2.6 + Math.sin(t * 13) * .2;  return { tint: '#B8C8FF', vig: .8, exposure: 1.05, ...(U(t, k, cm, u) || {}) }; }; });
/** Tela do celular: busca e reportagem (2D). */
const celTela = (a, b, etapa) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#0E1018'; x.fillRect(0, 0, w, h); const cx = w / 2, W2 = h * .56; x.fillStyle = '#F4F6FA'; x.beginPath(); x.roundRect(cx - W2 / 2, 16, W2, h - 32, 36); x.fill();
  const L0 = cx - W2 / 2 + 24; x.textAlign = 'left'; x.fillStyle = '#E8ECF2'; x.beginPath(); x.roundRect(L0, 60, W2 - 48, 52, 26); x.fill(); x.fillStyle = '#5A6070'; x.font = '600 21px Inter';
  const q = 'homem casaco bege procurado'; x.fillText(q.slice(0, Math.max(0, Math.round(q.length * Math.min(1, k * 3)))) + (Math.floor(t * 3) % 2 ? '|' : ''), L0 + 22, 95);
  if (etapa === 0 && k < .4) return; x.fillStyle = '#1A1E2A'; x.font = '900 36px Inter'; x.fillText('Doleiro procurado', L0, 170); x.fillText('morre em queda de', L0, 212); x.fillText('avião no Pantanal', L0, 254);
  x.fillStyle = '#C81E24'; x.font = '800 22px Inter'; x.fillText('MARÇO DE 2024', L0, 292);
  // foto: os destroços e o delegado de colete
  const fy = 312, fh = 230; x.fillStyle = '#B8A880'; x.fillRect(L0, fy, W2 - 48, fh); x.fillStyle = '#8A7A5A'; x.fillRect(L0, fy + fh * .6, W2 - 48, fh * .4); x.fillStyle = '#E8E4DA'; x.save(); x.translate(L0 + 120, fy + 150); x.rotate(-.3); x.fillRect(-90, -14, 180, 28); x.fillRect(-20, -60, 30, 110); x.restore();
  const fx = L0 + W2 - 150; x.fillStyle = '#3A4048'; x.fillRect(fx - 26, fy + 100, 52, 90); x.fillStyle = '#DDAA86'; x.beginPath(); x.arc(fx, fy + 80, 26, 0, 7); x.fill(); x.fillStyle = '#B8B8B8'; x.beginPath(); x.arc(fx, fy + 70, 27, PI, 0); x.fill();
  if (etapa === 2) { x.strokeStyle = '#FF2A2A'; x.lineWidth = 7; x.beginPath(); x.arc(fx, fy + 105, 70 * Math.min(1, k * 3), 0, 7); x.stroke(); }
  x.fillStyle = '#5A6070'; x.font = '500 16px Inter'; x.fillText('Buscas comandadas pelo delegado da PF', L0, fy + fh + 34); x.fillText('Ivan Fontes. O corpo não foi encontrado.', L0, fy + fh + 58);
}, { zoom: etapa === 2 ? .25 : .12 });

// ------------------------------------------------------------------ RECEPÇÃO (telefone fixo)
const recep = (a, b, fn, o = {}) => cena(a, b, { fov: o.fov || 36 }, (c) => { const R = L.recepcao(c); const g = ator(c, E.GUI, -.5, -.42, PI); const fone = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .22), new THREE.MeshToonMaterial({ color: '#D8C8A8' })); fone.visible = false; c.add(fone); g.fone = fone; g.comFone = (on) => { fone.visible = on; R.tel.fone.visible = !on; if (on) { const m = PM(g, 'R'); fone.position.set(m[0], m[1] + .02, m[2]); fone.lookAt(...P(g, 0, .2, 0)); } }; const r = ator(c, E.RECEP, 1.3, .6, -2.2); const pen = poeira(c, [0, 1.4, 0, 4, 2, 3], { n: 50, cor: '#FFF6D8' });
  const U = fn({ R, g, r }); return (t, k, cm, u) => { pen(t); return { ...CLIN, ...(U(t, k, cm, u) || {}) }; }; });

// ------------------------------------------------------------------ CLÍNICA: SALA DE EXAME (o rato e a fuga)
const exame = (a, b, fn, o = {}) => cena(a, b, { fov: o.fov || 36 }, (c) => { const S = L.salaExame(c); const rato = B.ratoBranco(); c.add(rato.g); const U = fn({ S, rato, c }); return (t, k, cm, u) => ({ ...CLIN, ...(U(t, k, cm, u) || {}) }); });

// ------------------------------------------------------------------ RUA DA CLÍNICA
const rua = (a, b, hora, fn, o = {}) => cena(a, b, { fov: o.fov || 40 }, (c) => { const R = L.ruaClinica(c, { hora, cercada: !!o.cercada }); const U = fn({ R, c }); return (t, k, cm, u) => { R.pisca(t); return { ...(hora === 'tarde' ? TARDE : CLIN), ...(U(t, k, cm, u) || {}) }; }; });

// ------------------------------------------------------------------ DENTRO DO CARRO (sedã da Karen, estacionamento da embaixada)
/** Interior: o carro aponta para −z; motorista (Karen) em x −.38, carona em x +.38, banco a .45; para-brisa em z −.62. */
function carroDentro(c, o = {}) { const nt = !!o.noite;
  c.add(new THREE.HemisphereLight(nt ? '#5A6AA0' : '#EAF2FF', nt ? '#1A1410' : '#4A4440', nt ? .7 : 1.1)); const sol = new THREE.DirectionalLight(nt ? '#8AA0E0' : '#FFF4E0', nt ? .6 : 1.6); sol.position.set(3, 5, -4); sol.castShadow = true; c.add(sol); c.add(new THREE.AmbientLight(nt ? '#3A4870' : '#FFFFFF', .25));
  const g = new THREE.Group(); c.add(g); const M = (cor) => new THREE.MeshToonMaterial({ color: cor }); const box = (w, h, d, cor, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(cor)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  box(1.5, .05, 2.2, '#2A2A30', 0, .2, .2); box(1.5, .4, .35, '#1E1E24', 0, .78, -.78); box(1.5, .05, 2.0, '#2A2C34', 0, 1.85, .2); // assoalho, painel, teto
  for (const x of [-.38, .38]) { box(.5, .12, .5, '#3A3E48', x, .4, .05); const e = box(.5, .62, .1, '#3A3E48', x, .76, .34); e.rotation.x = -.12; box(.26, .16, .08, '#3A3E48', x, 1.16, .38); }
  for (const s of [-1, 1]) { box(.05, .5, 1.6, '#2A2C34', s * .74, .55, .1); const col = box(.06, 1.2, .06, '#2A2C34', s * .7, 1.25, -.7); col.rotation.x = .45; }
  box(.7, .05, .3, '#1E1E24', 0, .6, .0); // console
  const vol = new THREE.Mesh(new THREE.TorusGeometry(.17, .022, 8, 28), M('#141416')); vol.position.set(-.38, .93, -.5); vol.rotation.x = -1.1; g.add(vol);
  const fora = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), new THREE.MeshBasicMaterial({ color: nt ? '#0E1428' : '#C8D4DC' })); fora.position.set(0, 2, -12); g.add(fora);
  const muro = new THREE.Mesh(new THREE.BoxGeometry(30, 3.2, .4), M(nt ? '#2A2E3A' : '#E8E4DA')); muro.position.set(0, 1.6, -8); muro.visible = !nt; g.add(muro); const chao = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), M('#5A5A60')); chao.rotation.x = -PI / 2; chao.position.y = 0; g.add(chao);
  for (const s of [-1, 1]) { const cc = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 4.4), M(s > 0 ? '#C8CCD4' : '#F4F4F0')); cc.position.set(s * 2.8, .65, -.2); g.add(cc); cc.visible = !nt; }
  const penas = []; for (let i = 0; i < 18; i++) { const p = X.pena('#A4AAB4', .05); p.position.set(.36 + Math.sin(i * 7) * .15, .228 + (i % 3) * .002, -.38 + Math.cos(i * 5) * .1); p.rotation.set(-PI / 2, 0, i); g.add(p); penas.push(p); }
  return { g, vol, penas };
}
export const carro = (a, b, fn, o = {}) => cena(a, b, { fov: o.fov || 50, bg: o.noite ? '#0E1428' : '#C8D4DC' }, (c) => { const C = carroDentro(c, o); const ka = ator(c, E.KAREN, -.38, .05, PI); fixaSentado(ka, -.38, .05, PI, .46);
  const gu = ator(c, E.GUI_NU, .38, .05, PI); fixaSentado(gu, .38, .05, PI, .46); const moc = new THREE.Mesh(new THREE.BoxGeometry(.34, .42, .18), new THREE.MeshToonMaterial({ color: '#141418' })); c.add(moc);
  C.penas.forEach((p) => { p.visible = o.penas !== false; }); const U = fn({ C, ka, gu, moc, c });
  return (t, k, cm, u) => { const r = U(t, k, cm, u) || {}; if (gu.root.visible) { const h = P(gu, 0, -.52, -.16); moc.position.set(h[0], h[1], h[2] - .12); moc.visible = r.moc !== false; } else moc.visible = false; return { tint: '#F4F8FF', sat: 1.05, ...r }; }; });
/** Poses no carro: mãos no volante (Karen) e abraçado na mochila (Guilherme). */
export const VOLANTE = { ...SENT, shL: [58, 10], elL: 30, shR: [58, 10], elR: 30 };
export const ABRACA = { ...SENT, shL: [55, 22, -70], shR: [55, 22, -70], elL: 85, elR: 85, lean: 10 };

export const QUARTO = seq([
  // "Quatro da manhã, enrolado num lençol no chão do quarto": a luz do celular no rosto
  [F(2, 'quatro da manha'), (a, b) => quarto(a, b, (Q) => (t, k, cm) => { rosto(Q.g, null, t, 'preocupado', { look: [0, -.5] }); move(cm, [1.4, 1.6, 1.8], [.9, 1.1, 1.4], [-.2, .5, .2], [-.2, .55, .2], k); return {}; })],
  // "o Guilherme jogou no celular a cara que tinha visto": a busca na tela
  [F(2, 'o guilherme jogou'), (a, b) => celTela(a, b, 0)],
  // "e achou em três segundos, Otávio Brandão, doleiro": close no rosto iluminado, olhos arregalam
  [F(2, 'e achou'), (a, b) => quarto(a, b, (Q) => (t, k, cm, u) => { rosto(Q.g, null, t, u > .8 ? 'surpreso' : 'preocupado', { look: [0, -.5] }); move(cm, P(Q.g, .25, .18, .85), P(Q.g, .15, .2, .62), P(Q.g, 0, .2, 0), P(Q.g, 0, .22, 0), k); return {}; }, { fov: 30 })],
  // "acusado nos Estados Unidos de lavar quatrocentos milhões...": maços de dinheiro voando em câmera lenta
  [F(2, 'acusado'), (a, b) => cena(a, b, { fov: 40, bg: '#050608' }, (c) => { c.add(new THREE.AmbientLight('#FFF', .5)); const l = new THREE.SpotLight('#FFE0A0', 30, 12, .6, .5); l.position.set(0, 5, 2); c.add(l, l.target);
    const M = []; for (let i = 0; i < 60; i++) { const m = X.maco(); m.scale.setScalar(4); m.userData = { x: (Math.sin(i * 12.9) * 3), y: 4 + i * .15, z: Math.cos(i * 7.7) * 2, r: i }; c.add(m); M.push(m); }
    return (t, k, cm, u) => { M.forEach((m) => { const q = m.userData; m.position.set(q.x, ((q.y - u * 1.4) % 6 + 6) % 6 - 1, q.z); m.rotation.set(t * .7 + q.r, t * .5 + q.r * 2, 0); }); orbita(cm, [0, 1, 0], 5, .5, 0, 40, k); return { bloom: .5, bloomT: .7, vig: .8 }; }; })],
  // "morto em março de 2024, quando o bimotor que ele pilotava caiu no Pantanal": a queda (flashback)
  [F(2, 'morto em marco'), (a, b) => cena(a, b, { fov: 40, bg: '#8A7A5A' }, (c) => { const Pn = L.pantanal(c); const av = L.bimotor(); c.add(av.g); const tr = []; for (let i = 0; i < 40; i++) { const s = sprite(i % 3 ? '#3A3430' : '#FF8A3A', 1.6, 0, false); c.add(s); tr.push(s); }
    return (t, k, cm) => { Pn.fumaca.upd(t, 0); const e = k; const pos = (kk) => [lerp(-20, 4, kk), lerp(26, 2, kk * kk), lerp(-30, -6, kk)]; av.g.position.set(...pos(e)); av.g.rotation.set(.4 + e * .4, .8, Math.sin(t * 3) * .3 + e);
      tr.forEach((s, i) => { const kk = Math.max(0, e - i * .012); const p = pos(kk); s.position.set(p[0], p[1] + .8, p[2]); s.material.opacity = e > i * .012 ? .55 * (1 - i / 40) : 0; s.scale.setScalar(1.2 + i * .12); });
      const p = av.g.position; move(cm, [p.x + 9, p.y + 5, p.z + 10], [p.x + 6, p.y + 3, p.z + 8], [p.x, p.y, p.z], [p.x, p.y, p.z], 0, { treme: .06, t }); return FLASHB; }; })],
  // "acharam o avião, não acharam o corpo": os destroços fumegando, a câmera passa por dentro da cabine vazia
  [F(2, 'acharam o aviao'), (a, b) => cena(a, b, { fov: 40, bg: '#8A7A5A' }, (c) => { const Pn = L.pantanal(c); return (t, k, cm) => { Pn.fumaca.upd(t, 1); orbita(cm, [0, 1, 0], [10, 5], [3, 1.5], 100, 160, k); return FLASHB; }; })],
  // "e na foto da reportagem": a foto (Fontes de colete ao lado dos destroços), zoom e círculo vermelho
  [F(2, 'e na foto'), (a, b) => celTela(a, b, 1)],
  // "de colete, comandando as buscas do lado dos destroços": a cena da foto ganha vida (Fontes apontando, agentes)
  [F(2, 'de colete'), (a, b) => cena(a, b, { fov: 38, bg: '#8A7A5A' }, (c) => { const Pn = L.pantanal(c); const fo = ator(c, E.FONTES_COL, 3.5, 4, -2.4); const ag = [0, 1].map((i) => ator(c, E.AGENTE(i), 5 + i * 1.4, 2.5 + i, -2.0));
    return (t, k, cm) => { Pn.fumaca.upd(t, 1); fo.pose(soma(G.apontar, vivo(t, 2, 1.2))); rosto(fo, null, t, 'bravo'); ag.forEach((a2, i) => { a2.pose(soma(andar(t + i, 1.2), {})); a2.root.position.z = 2.5 + i - (t % 6) * .2; rosto(a2, null, t, 'neutro'); });
      move(cm, P(fo, -1.2, .1, 2.6), P(fo, -.7, .15, 1.8), P(fo, 0, 0, 0), P(fo, 0, .1, 0), k); return { ...FLASHB, old: .3 }; }; })],
  // "o delegado Ivan Fontes": círculo vermelho no rosto dele na foto
  [F(2, 'o delegado ivan'), (a, b) => celTela(a, b, 2)],
  // "o homem que, duas horas antes, tinha entregado a mala": o rosto do Guilherme gela
  [F(2, 'o homem que'), (a, b) => quarto(a, b, (Q) => (t, k, cm) => { rosto(Q.g, null, t, 'medo', { look: [0, -.4] }); move(cm, P(Q.g, -.5, .2, .9), P(Q.g, -.3, .22, .6), P(Q.g, 0, .2, 0), P(Q.g, 0, .22, 0), k, { treme: .004, t }); return { vig: 1 }; }, { fov: 28 })],
  // "às oito da manhã, do telefone fixo da clínica": ele tira o fone do gancho, olhando pros lados
  [F(2, 'as oito'), (a, b) => recep(a, b, (Q) => (t, k, cm, u) => { const e = clamp(u / .8); Q.R.tel.tira(e * .3); Q.g.comFone(e > .3); Q.g.pose(soma({ shR: [lerp(40, 100, e), lerp(10, 28, e)], elR: lerp(60, 132, e) }, vivo(t, 1))); rosto(Q.g, null, t, 'preocupado', { look: [Math.sin(t * 2) * .6, 0] });
    Q.r.pose(vivo(t, 3)); rosto(Q.r, null, t, 'neutro'); move(cm, [-1.5, 1.34, -.62], [-1.6, 1.3, -.3], P(Q.g, .1, .0, 0), P(Q.g, .1, .02, 0), k); return {}; })],
  // "o Guilherme ligou pra denúncia anônima da Polícia Federal": o fone na orelha, a mão tapando a boca
  [F(2, 'o guilherme ligou'), (a, b) => recep(a, b, (Q) => (t, k, cm) => { Q.g.pose(soma({ ...ORELHA, shL: [95, 10], elL: 140 }, vivo(t, 1, 1.2))); Q.g.comFone(true); rosto(Q.g, null, t, 'preocupado'); Q.r.pose(vivo(t, 3)); rosto(Q.r, null, t, 'neutro');
    move(cm, [.55, 1.32, -.25], [.4, 1.28, -.6], P(Q.g, -.1, .02, 0), P(Q.g, -.1, .03, 0), k); return {}; }, { fov: 32 })],
  // GUILHERME: "Eu vi o Otávio Brandão vivo, hoje...": falando baixo, com o corpo todo (olha pros lados)
  [T(3, 0) - .05, (a, b) => recep(a, b, (Q) => (t, k, cm) => { fala(Q.g, 'gu', t, 'preocupado', { ...ORELHA, lean: 0 }, 1.4); Q.g.comFone(true); rosto(Q.g, 'gu', t, 'preocupado', { look: [Math.sin(t * 1.5) * .5, 0] }); Q.r.pose(vivo(t, 3)); rosto(Q.r, null, t, 'neutro');
    move(cm, [-1.65, 1.32, -.28], [-1.45, 1.28, -.62], P(Q.g, .1, .02, 0), P(Q.g, .1, .03, 0), k); return {}; }, { fov: 32 })],
  // "...recebendo uma mala preta com um adesivo de companhia aérea rasgado na alça": close no adesivo (flash do 14º andar)
  [F(3, 'recebendo'), (a, b) => cena(a, b, { fov: 26, bg: '#05070F' }, (c) => { c.add(new THREE.AmbientLight('#8A9AD0', .6)); const sp = new THREE.SpotLight('#FFD8A0', 20, 4, .6, .5); sp.position.set(.3, 1.6, .6); c.add(sp, sp.target);
    const m = X.mala(); c.add(m); const mesa = new THREE.Mesh(new THREE.BoxGeometry(3, .05, 2), new THREE.MeshToonMaterial({ color: '#3A2A20' })); mesa.position.y = -.026; c.add(mesa); const ar = poeira(c, [0, .4, 0, 1.4, .8, 1], { n: 40, op: .4 });
    return (t, k, cm) => { ar(t); m.abre(0); const al = new THREE.Vector3(); m.alca.getWorldPosition(al); move(cm, [al.x + .5, al.y + .25, al.z + .6], [al.x + .2, al.y + .12, al.z + .32], [al.x, al.y, al.z], [al.x, al.y, al.z], k); return { vig: .9, focus: .25, range: .1, blur: 8, bloom: .4, bloomT: .75 }; }; })],
], F(4, 'o adesivo rasgado'));

export const INVASAO = seq([
  // "O adesivo rasgado era um detalhe que só quatro pessoas no mundo conheciam": a mala gira no escuro, o adesivo em vermelho
  [F(4, 'o adesivo rasgado'), (a, b) => cena(a, b, { fov: 30, bg: '#020204' }, (c) => { c.add(new THREE.AmbientLight('#6070A0', .5)); const sp = new THREE.SpotLight('#FF6A5A', 25, 5, .5, .5); sp.position.set(0, 2, 1); c.add(sp, sp.target); const m = X.mala(); m.position.y = .5; c.add(m);
    return (t, k, cm, u) => { m.rotation.y = u * .8; m.rotation.x = .3; m.abre(0); fixo(cm, [0, .9, 1.6 - k * .4], [0, .52, 0]); return { vig: 1, bloom: .5, bloomT: .7 }; }; })],
  // "três estavam naquela sala": o 14º andar de novo — Fontes, Otávio e o pombo na janela (câmera recua)
  [F(4, 'tres estavam'), (a, b) => cena(a, b, { fov: 40, bg: '#05070F' }, (c) => { const S = L.escritorio14(c); const ot = ator(c, E.OTAVIO, .45, -.85, -1.43); const fo = ator(c, E.FONTES, -1.3, -.6, 1.71); const pb = B.pombo(); pb.g.position.set(S.jan[0] + .15, 1.0, S.jan[2] + .02); pb.g.rotation.y = PI; c.add(pb.g);
    const f2 = new THREE.PointLight('#8AA0E0', 3, 6, 1.2); f2.position.set(.8, 2.2, 1.4); c.add(f2); S.mesa.children.forEach((o) => { if (o.isGroup && Math.abs(o.position.x + .6) < .01) o.visible = false; }); S.g.children.forEach((o) => { if (o.isSprite && Math.abs(o.position.x + .52) < .01) o.visible = false; });
    return (t, k, cm) => { ot.pose(vivoS(t, 1)); rosto(ot, null, t, 'neutro'); fo.pose(vivoF(t, 2)); rosto(fo, null, t, 'bravo'); pb.pose(t, { bob: 1 }); move(cm, [0, 1.6, 1.0], [.4, 2.2, 2.8], [-.2, 1.0, -.5], [0, 1.0, -.2], k); return { ...NOITE, exposure: 1.1, bloom: .3, bloomT: .88 }; }; })],
  // "e a quarta tinha ligado de um número fixo": Fontes no gabinete ouvindo a gravação, aperta os olhos
  [F(4, 'e a quarta'), (a, b) => cena(a, b, { fov: 34 }, (c) => { const Gb = L.gabinete(c); const fo = ator(c, E.FONTES, 0, -1.5, 0); const fone = new THREE.Mesh(new THREE.BoxGeometry(.05, .2, .05), new THREE.MeshToonMaterial({ color: '#1A1A1E' })); c.add(fone);
    return (t, k, cm) => { fo.pose(soma(ORELHA, vivo(t, 2, .5))); rosto(fo, null, t, 'bravo', { look: [Math.sin(t) * .4, 0] }); const m = PM(fo, 'R'); fone.position.set(...m); move(cm, P(fo, .5, .1, 1.5), P(fo, .25, .15, 1.0), P(fo, 0, .15, 0), P(fo, 0, .18, 0), k); return { exposure: .85, sat: .9, vig: .7 }; }; })],
  // "trinta e oito minutos depois, dois carros pretos pararam na frente da clínica": as SUVs freando
  [F(4, 'trinta e oito'), (a, b) => rua(a, b, 'dia', (Q) => { const S2 = [L.suv(), L.suv()]; S2.forEach((s, i) => { s.g.rotation.y = -PI / 2; Q.c.add(s.g); }); const p = poeira(Q.c, [0, .4, -2, 14, .8, 3], { n: 40, cor: '#C8B8A0' });
    return (t, k, cm, u) => { p(t); S2.forEach((s, i) => { const e = 1 - Math.pow(1 - clamp(u / 1.3), 3); s.g.position.set(lerp(30 + i * 7, -2 + i * 6, e), 0, -2.6); s.g.rotation.z = u > 1.3 ? 0 : Math.sin(u * 8) * .01; s.g.rotation.x = u > 1.2 && u < 1.6 ? Math.sin((u - 1.2) / .4 * PI) * .04 : 0; });
      move(cm, [-6, .6, 1.8], [-5, .8, 1.2], [4, .8, -2.6], [1, 1, -2.6], k); return {}; }; })],
  // "a recepcionista viu quatro homens de colete e gritou o nome dele": ela vira e grita (corpo inteiro)
  [F(4, 'a recepcionista'), (a, b) => recep(a, b, (Q) => { const ag = [0, 1, 2, 3].map((i) => ator(Q.R.g.parent, E.AGENTE(i), 2.8 + i * .4, 1.8 + (i % 2) * .5, -PI / 2));
    return (t, k, cm, u) => { ag.forEach((a2, i) => { a2.root.position.x = 3.4 + i * .5 - u * 1.2; a2.pose(soma(andar(t + i, 1.4), {})); rosto(a2, null, t, 'bravo'); });
      Q.r.root.rotation.y = -2.2 + ss(u, .5, .3) * 1.6; Q.r.pose(soma({ shR: [70, 20], elR: 60, shL: [60, 30], elL: 90, lean: -6 }, vivo(t, 3, 1.5))); rosto(Q.r, null, t, 'medo', { mouth: { open: u > .6 ? .9 : .2, round: .4 } }); Q.g.root.visible = false;
      move(cm, P(Q.r, -.6, .1, 1.5), P(Q.r, -.4, .15, 1.0), P(Q.r, 0, .1, 0), P(Q.r, 0, .1, 0), k, { treme: u > .6 ? .01 : 0, t }); return {}; }; })],
  // "porta da frente, eles": ele espia pela porta da sala — agentes chegando pela frente
  [F(4, 'porta da frente'), (a, b) => recep(a, b, (Q) => { const ag = [0, 1].map((i) => ator(Q.R.g.parent, E.AGENTE(i), 2.2, 1.4 + i * .6, -PI / 2));
    return (t, k, cm, u) => { ag.forEach((a2, i) => { a2.root.position.x = 2.4 - u * .8 - i * .3; a2.pose(soma(andar(t + i, 1.6), { shR: [70, 6], elR: 20 })); rosto(a2, null, t, 'bravo'); }); Q.g.root.position.set(-1.8, 0, .4); Q.g.root.rotation.y = PI / 2; Q.g.pose(soma(G.assustado, vivo(t, 1, 1.5))); rosto(Q.g, null, t, 'medo');
      move(cm, [-1.3, 1.6, 1.6], [-1.2, 1.55, 1.4], [1, 1.2, 1.2], [1.6, 1.2, 1.5], k, { treme: .01, t }); return {}; }; })],
  // "porta dos fundos, eles também": ele corre pro fundo — a silhueta de um agente no vidro da porta
  [F(4, 'porta dos fundos'), (a, b) => exame(a, b, (Q) => { const g = ator(Q.c, E.GUI, .3, -.9, -.3); const ag = ator(Q.c, E.AGENTE(2), -1.05, 2.9, PI); Q.rato.g.visible = false; Q.S.portaAbre(.95);
    return (t, k, cm, u) => { g.pose(soma(G.maosCabeca, vivo(t, 1, 1.6))); rosto(g, null, t, 'medo'); ag.pose(vivo(t, 4)); rosto(ag, null, t, 'bravo'); move(cm, [1.1, 1.95, -1.9], [.9, 1.9, -1.7], [-.9, 1.2, 2.3], [-1.0, 1.2, 2.3], k, { treme: .01, t }); return { vig: .7 }; }; })],
  // "e do lado da pia, numa caixa de transporte, dormia um ratinho branco": close na caixa
  [F(4, 'e do lado'), (a, b) => exame(a, b, (Q) => { const cx = Q.S.caixa; cx.g.updateWorldMatrix(true, false); const p = new THREE.Vector3(); cx.g.getWorldPosition(p); Q.rato.g.position.set(p.x + .05, p.y, p.z + .32); Q.rato.g.rotation.y = .6; const tl = new THREE.Mesh(new THREE.BoxGeometry(.18, .01, .14), new THREE.MeshToonMaterial({ color: '#F4D8E0' })); tl.position.set(p.x + .05, p.y + .005, p.z + .32); Q.c.add(tl); cx.abre(1); const lz = new THREE.PointLight('#FFF4E0', .25, .6, 1.5); lz.position.set(p.x + .1, p.y + .2, p.z); Q.c.add(lz);
    return (t, k, cm) => { Q.rato.pose(t, { senta: .2 }); Q.rato.cabeca?.(t, { dorme: true }); move(cm, [p.x + .5, p.y + .2, p.z + .6], [p.x + .38, p.y + .14, p.z + .48], [p.x + .05, p.y + .03, p.z + .32], [p.x + .05, p.y + .03, p.z + .32], k); return { focus: .4, range: .15, blur: 6 }; }; }, { fov: 30 })],
  // "que um menino tinha trazido pra consulta, o Guilherme tinha dado banho nele de manhã": lembrança quentinha — banho na pia
  [F(4, 'que um menino'), (a, b) => exame(a, b, (Q) => { const g = ator(Q.c, E.GUI, -.78, -.6, PI / 5); const bac = new THREE.Mesh(new THREE.CylinderGeometry(.2, .15, .1, 20, 1, true), new THREE.MeshToonMaterial({ color: '#3A9AD8', side: THREE.DoubleSide })); const agua = new THREE.Mesh(new THREE.CircleGeometry(.19, 20), new THREE.MeshToonMaterial({ color: '#A8DCF4', transparent: true, opacity: .8 })); agua.rotation.x = -PI / 2; Q.c.add(bac, agua); const esp = []; for (let i = 0; i < 20; i++) { const s = sprite('#FFFFFF', .03, .7); Q.c.add(s); esp.push(s); }
    return (t, k, cm, u) => { g.pose(soma({ shL: [60, 6], elL: 50, shR: [60, -4], elR: 60, lean: 14 }, vivo(t, 1))); rosto(g, null, t, 'feliz', { look: [0, -.6] }); const m = [-.5, 1.0, -.18]; bac.position.set(m[0], .955, m[2]); agua.position.set(m[0], .985, m[2]); Q.rato.g.position.set(m[0], .96, m[2]); Q.rato.pose(t, {});
      esp.forEach((s, i) => { const f = (u * .8 + i / 20) % 1; s.position.set(m[0] + Math.sin(i * 3) * .1, m[1] + f * .25, m[2] + Math.cos(i * 5) * .1); s.material.opacity = (1 - f) * .8; });
      move(cm, [.1, 1.45, .9], [-.15, 1.4, .65], m, m, k); return { tint: '#FFE8C8', bloom: .3, bloomT: .85, sat: 1.15, vig: .5 }; }; })],
  // "quando o primeiro agente arrombou a sala de exame": a porta voa (câmera lenta) e o agente entra
  [F(4, 'quando o primeiro'), (a, b) => exame(a, b, (Q) => { const ag = ator(Q.c, E.AGENTE(0), -.6, 2.8, PI); Q.rato.g.visible = false; const r = X.roupaChao(); r.position.set(.4, 0, .2); Q.c.add(r);
    return (t, k, cm, u) => { const e = clamp(u / .25); Q.S.portaAbre(1 + e); ag.root.position.z = lerp(2.8, 1.5, clamp((u - .1) / .8)); ag.pose(soma(correr(t), { shR: [75, 8], elR: 15, shL: [75, 8], elL: 25 })); rosto(ag, null, t, 'bravo');
      move(cm, [1.7, 1.0, .3], [1.5, 1.1, .6], [-.6, 1.1, 2.0], [-.5, 1.0, 1.4], k, { treme: e < 1 ? .04 : .01, t }); return { flash: u < .1 ? .6 : 0 }; }; })],
  // "achou uma camiseta, uma calça, um par de tênis": o agente agacha e levanta a camiseta
  [F(4, 'achou uma camiseta'), (a, b) => exame(a, b, (Q) => { const ag = ator(Q.c, E.AGENTE(0), .2, .9, PI - .3); Q.rato.g.visible = false; const r = X.roupaChao(); r.position.set(.4, 0, .2); Q.c.add(r); Q.S.portaAbre(2);
    return (t, k, cm, u) => { const e = Math.sin(clamp(u / (b - a)) * PI); ag.pose(soma({ ...G.pegaChao, lean: 40 * e + 5, knL: 70 * e, knR: 70 * e, bob: -.15 * e }, {})); rosto(ag, null, t, 'desconfiado', { look: [0, -.6] });
      move(cm, [1.3, .75, -.7], [1.05, .65, -.5], [.4, .1, .2], [.3, .3, .4], k); return {}; }; })],
  // "e um buraco de dois centímetros no rodapé, atrás da geladeira das vacinas": close no buraco, o rabinho sumindo
  [F(4, 'e um buraco'), (a, b) => exame(a, b, (Q) => { const bu = Q.S.buraco; Q.rato.g.position.set(bu[0], 0, bu[2] + .04); Q.rato.g.rotation.y = PI;
    return (t, k, cm, u) => { const e = clamp(u / 2.2) * .8; Q.rato.g.position.z = bu[2] + .06 - e * .12; Q.rato.anda(u * .4, t, { corre: true }); move(cm, [2.43, .14, -1.7], [2.42, .1, -1.9], [bu[0], .05, bu[2]], [bu[0], .05, bu[2]], k); return { vig: .8, focus: .3, range: .1, blur: 6 }; }; }, { fov: 30 })],
  // FONTES: "Ninguém sai de uma sala sem janela e deixa a roupa pra trás, procura dentro das paredes": entra, agacha no buraco
  [T(5, 0) - .05, (a, b) => exame(a, b, (Q) => { const fo = ator(Q.c, E.FONTES, 1.3, -.6, PI - .6); const ag = ator(Q.c, E.AGENTE(1), -.2, .8, PI); Q.rato.g.visible = false; const r = X.roupaChao(); r.position.set(.4, 0, .2); Q.c.add(r); Q.S.portaAbre(2);
    return (t, k, cm, u) => { const ag2 = clamp((u - 2.6) / .6); fala(fo, 'fo', t, 'bravo', { ...G.pegaChao, lean: 30 * ag2 + 4, knL: 60 * ag2, knR: 60 * ag2, bob: -.12 * ag2, shR: [lerp(30, 60, ag2), 10], elR: 30 }, .6); rosto(fo, 'fo', t, 'bravo', { look: [ag2 * .4, -ag2 * .4] });
      ag.pose(vivo(t, 4)); rosto(ag, null, t, 'neutro'); move(cm, P(fo, -.4, .1, 1.5), P(fo, -.2, -.1, 1.1), P(fo, 0, .1, 0), P(fo, 0, -.1, 0), k); return { vig: .65 }; }; })],
], F(6, 'o rato correu'));

export const FUGA = seq([
  // "O rato correu três metros de cano no escuro": dentro do cano, o rato correndo pra luz (visão de rato: túnel escuro)
  [F(6, 'o rato correu'), (a, b) => cena(a, b, { fov: 70, bg: '#000' }, (c) => { const C = L.cano(c); C.perto.intensity = .12; C.luzFim.intensity = .5; const r = B.ratoBranco(); c.add(r.g); r.g.rotation.y = PI;
    return (t, k, cm, u) => { const z = -u * 1.1; r.g.position.set(0, -C.raio + .002, z - .1); r.anda(u * 1.1, t, { corre: true }); C.perto.position.z = z; move(cm, [0, -.02, z + .06], [0, -.02, z + .07], [0, -.03, z - .4], [0, -.03, z - .4], 0, { treme: .002, t }); return RATO; }; })],
  // "saiu num bueiro do outro lado da rua": o rato pula pela grade do bueiro
  [F(6, 'saiu num bueiro'), (a, b) => rua(a, b, 'dia', (Q) => { const r = B.ratoBranco({ escala: 1.4 }); Q.c.add(r.g); const bu = Q.R.bueiro;
    return (t, k, cm, u) => { const e = clamp(u / .7); r.g.position.set(bu[0] + e * .5, bu[1] - .05 + Math.sin(e * PI) * .08 + e * .05, bu[2] + e * .2); r.g.rotation.y = 1.2; if (e < 1) r.anda(u, t, { corre: true }); else r.pose(t, {}); move(cm, [bu[0] - .6, .35, bu[2] + .7], [bu[0] - .2, .3, bu[2] + .9], [bu[0], .2, bu[2]], [bu[0] + .4, .2, bu[2] + .2], k); return {}; }; })],
  // "virou gato atrás de uma lixeira": transformação dourada atrás da lixeira
  [F(6, 'virou gato'), (a, b) => rua(a, b, 'dia', (Q) => { const lx = Q.R.lixeira; const r = B.ratoBranco({ escala: 1.4 }); r.g.position.set(lx[0] + .3, lx[1], lx[2] + .55); Q.c.add(r.g); const ga = B.gatoPersa(); ga.g.position.set(lx[0] + .3, lx[1], lx[2] + .55); ga.g.rotation.y = -.6; Q.c.add(ga.g);
    const V = vira(Q.c, r, ga, [lx[0] + .3, lx[1] + .3, lx[2] + .55], { t0: a + .3, dur: 1.4, roupa: false, alt: .7, raio: .35, flash: .9 });
    return (t, k, cm) => { r.pose(t, {}); ga.pose(t, { raboAlto: .5 }); V.upd(t); orbita(cm, [lx[0] + .3, lx[1] + .3, lx[2] + .55], 1.5, .35, 40, 110, k); return { bloom: .25, bloomT: .85 }; }; })],
  // "e passou o dia num telhado vendo a clínica cercada de viatura": o gato no telhado, viaturas piscando lá embaixo (o sol desce)
  [F(6, 'e passou o dia'), (a, b) => rua(a, b, 'tarde', (Q) => { const tl = Q.R.telhado; const ga = B.gatoPersa(); ga.g.position.set(tl[0], tl[1] + .05, tl[2]); ga.g.rotation.y = PI; Q.c.add(ga.g);
    return (t, k, cm) => { ga.pose(t, { senta: 1, vira: Math.sin(t * .6) * .3 }); move(cm, [tl[0] + 1.0, tl[1] + 1.0, tl[2] + 1.8], [tl[0] + .6, tl[1] + 1.3, tl[2] + 2.2], [tl[0], tl[1] + .25, tl[2]], [0, 1.5, -7], k); return { bloom: .4, bloomT: .78 }; }; }, { cercada: true, fov: 42 })],
  // "às seis da tarde": a padaria do outro lado, a TV ligada (câmera entra)
  [F(6, 'as seis da tarde'), (a, b) => cena(a, b, { fov: 38 }, (c) => { const Pd = L.padaria(c); const fd = [0, 1, 2].map((i) => ator(c, E.FUNDO(i), -1.2 + i * 1.1, .6, PI + (i - 1) * .3));
    return (t, k, cm) => { fd.forEach((f, i) => { f.pose(vivo(t, i + 5)); rosto(f, null, t, 'neutro', { look: [0, .3] }); }); const tv = new THREE.Vector3(); Pd.tv.getWorldPosition(tv); move(cm, [0, 2.0, 1.9], [tv.x * .5, tv.y - .1, tv.z + 1.3], [tv.x, tv.y - .4, tv.z], [tv.x, tv.y, tv.z], k); return { tint: '#FFE0C0', bloom: .3, bloomT: .82 }; }; })],
  // "a cara dele apareceu no jornal da TV, procurado por tráfico de animais silvestres": a TV em tela cheia
  [F(6, 'a cara dele'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#1A2238'; x.fillRect(0, 0, w, h); const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#22305A'); gr.addColorStop(1, '#0E1428'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.save(); x.translate(w * .55, h * .06); X.retrato('#C89670', '#141418', '#6E7A3A', { fundo: '#3A4870' })(x, w * .38, h * .62); x.restore(); x.fillStyle = '#FFF'; x.font = '800 40px Inter'; x.textAlign = 'left'; x.fillText('AO VIVO', 40, 70); x.fillStyle = '#FF3A3A'; x.beginPath(); x.arc(24, 58, 9, 0, 7); x.fill();
    x.fillStyle = '#C81E24'; x.fillRect(0, h * .56, w, h * .13); x.fillStyle = '#FFF'; x.font = '900 76px Inter'; x.fillText('PROCURADO', 40, h * .655); x.fillStyle = '#101018'; x.fillRect(0, h * .69, w, h * .09); x.fillStyle = '#FFF'; x.font = '700 40px Inter'; x.fillText('Funcionário de clínica: tráfico de animais silvestres', 40, h * .75); }, { zoom: .1 })],
  // "uma clínica com jiboia, falcão e gambá, e um funcionário que fugiu": o quadro de cortiça com as fotos pregando (tum)
  [F(6, 'uma clinica com'), (a, b) => cena(a, b, { fov: 34, bg: '#1A1410' }, (c) => { c.add(new THREE.AmbientLight('#FFE8C8', .6)); const sp = new THREE.SpotLight('#FFE0B0', 18, 8, .6, .5); sp.position.set(0, 2.5, 2.5); c.add(sp, sp.target);
    const ret = X.retrato, Fs = [{ id: 'j', x: -.8, y: .35, w: .5, h: .38, rot: -.06, draw: (x, w, h) => { x.fillStyle = '#C8A870'; x.fillRect(10, 10, w - 20, h - 20); x.strokeStyle = '#6A4A2A'; x.lineWidth = 14; x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(30 + i * (w - 60) / 5, h / 2 + Math.sin(i * 1.5) * 40); x.stroke(); } },
      { id: 'f', x: 0, y: .42, w: .5, h: .38, rot: .04, draw: (x, w, h) => { x.fillStyle = '#9AB8D8'; x.fillRect(10, 10, w - 20, h - 20); x.fillStyle = '#4E5866'; x.beginPath(); x.ellipse(w / 2, h / 2, 50, 30, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(w / 2 - 120, h / 2 - 30); x.lineTo(w / 2, h / 2); x.lineTo(w / 2 + 120, h / 2 - 30); x.lineWidth = 16; x.strokeStyle = '#4E5866'; x.stroke(); } },
      { id: 'g', x: .8, y: .35, w: .5, h: .38, rot: -.03, draw: (x, w, h) => { x.fillStyle = '#C8D0D8'; x.fillRect(10, 10, w - 20, h - 20); x.fillStyle = '#8A8E94'; x.beginPath(); x.ellipse(w / 2, h / 2 + 10, 70, 40, 0, 0, 7); x.fill(); x.fillStyle = '#F4F1EA'; x.beginPath(); x.arc(w / 2 + 70, h / 2, 24, 0, 7); x.fill(); } },
      { id: 'gu', x: 0, y: -.32, w: .5, h: .62, rot: .02, tacha: '#1A1A1E', draw: ret('#C89670', '#141418', '#6E7A3A', { legenda: 'FUNCIONÁRIO' }) }];
    const q = X.quadroCaso(Fs, [['j', 'gu'], ['f', 'gu'], ['g', 'gu']]); c.add(q); const ts = [a + .1, F(6, 'falcao'), F(6, 'e gamba'), F(6, 'e um funcionario')];
    return (t, k, cm) => { ['j', 'f', 'g', 'gu'].forEach((id, i) => q.mostra(id, t - ts[i])); [0, 1, 2].forEach((i) => q.liga(i, (t - ts[3] - .3) * 2)); move(cm, [-.12, .05, 2.85], [.12, 0, 2.45], [0, .05, 0], [0, -.05, 0], k); return { vig: .8 }; }; })],
  // "o delegado Fontes não precisou nem inventar prova": Fontes na frente da clínica cercada, ajeita a gravata e sorri de canto
  [F(6, 'o delegado fontes'), (a, b) => rua(a, b, 'tarde', (Q) => { const fo = ator(Q.c, E.FONTES, 1.5, -4.6, .3);
    return (t, k, cm) => { fo.pose(soma({ shR: [100, -10], elR: 120, shL: [100, -10], elL: 120 }, vivo(t, 2, .5))); rosto(fo, null, t, 'feliz', { mouth: { smile: .5, open: 0 }, olhosAbertos: true }); move(cm, P(fo, .6, .0, 2.2), P(fo, .3, .1, 1.5), P(fo, 0, .1, 0), P(fo, 0, .15, 0), k); return { sat: .8, exposure: .92 }; }; }, { cercada: true })],
  // "e qualquer delegacia do país prenderia o Guilherme antes dele terminar a primeira frase": imaginação — ele falando, a algema fechando
  [F(6, 'e qualquer delegacia'), (a, b) => cena(a, b, { fov: 34, bg: '#F4F6FF' }, (c) => { imagina(c); const g = ator(c, E.GUI, -.4, 0, .9); const ag = ator(c, E.AGENTE(1), .5, .1, -2.0); const tc = a + 1.2;
    return (t, k, cm) => { const pr = t > tc; g.pose(pr ? soma({ shL: [-30, -10], shR: [-30, -10], elL: 20, elR: 20, lean: 8 }, vivo(t, 1, .6)) : soma({ shR: [50 + Math.sin(t * 6) * 15, 20], elR: 70 }, vivo(t, 1, 1.4))); rosto(g, null, t, pr ? 'medo' : 'preocupado', { mouth: pr ? { open: .4, round: .6 } : { open: Math.abs(Math.sin(t * 9)) * .5 } });
      ag.pose(soma(pr ? { shR: [60, 10], elR: 30, shL: [60, 10], elL: 30, lean: 8 } : G.bracoCruzado, vivo(t, 3))); rosto(ag, null, t, 'bravo'); orbita(cm, [0, 1.2, 0], 2.6, .2, -30, 20, k); return IMAG; }; })],
  // "só existia uma polícia em Brasília que não respondia ao delegado Fontes": a embaixada, bandeira tremulando
  [F(6, 'so existia'), (a, b) => cena(a, b, { fov: 40 }, (c) => { const Em = L.embaixada(c); return (t, k, cm) => { Em.bandeira.upd(t); move(cm, [-10, 2, 14], [-4, 4, 10], [0, 3, -10], [0, 4, -10], k); return { sat: 1.1 }; }; })],
  // "e ela trabalhava dentro da embaixada dos Estados Unidos": o portão, câmera passando rente às grades
  [F(6, 'e ela trabalhava'), (a, b) => cena(a, b, { fov: 36 }, (c) => { const Em = L.embaixada(c); return (t, k, cm) => { Em.bandeira.upd(t); move(cm, [-3, 1.6, 1.0], [3, 1.8, .6], [0, 2, -10], [0, 2.4, -10], k); return {}; }; })],
  // "o escritório do adido legal do FBI": o gabinete por dentro, um agente de terno analisando um mapa
  [F(6, 'o escritorio'), (a, b) => cena(a, b, { fov: 36 }, (c) => { const Gb = L.gabinete(c); const ka = ator(c, E.KAREN, .5, -1.4, -.3); const pen = poeira(c, [0, 1.5, -1, 4, 2, 3], { n: 50 });
    return (t, k, cm) => { pen(t); ka.pose(soma({ shR: [50, 10], elR: 60, shL: [20, 10], elL: 80 }, vivo(t, 3))); rosto(ka, null, t, 'desconfiado', { look: [-.4, -.3] }); orbita(cm, [0, 1.2, -1], 2.8, .3, -20, 25, k); return { vig: .6 }; }; })],
  // "que fica em embaixada justamente pra crime que atravessa fronteira": mapa com a linha vermelha cruzando a fronteira
  [F(6, 'que fica em'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#0E1A2A'; x.fillRect(0, 0, w, h); x.fillStyle = '#2A4A3A'; x.beginPath(); x.moveTo(w * .1, h * .2); x.bezierCurveTo(w * .4, h * .05, w * .7, h * .15, w * .9, h * .3); x.lineTo(w * .85, h * .9); x.bezierCurveTo(w * .5, h * .95, w * .2, h * .85, w * .1, h * .2); x.fill();
    x.setLineDash([12, 10]); x.strokeStyle = '#8AA8C8'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * .55, h * .1); x.bezierCurveTo(w * .5, h * .4, w * .6, h * .6, w * .52, h * .95); x.stroke(); x.setLineDash([]);
    const e = Math.min(1, k * 1.6); x.strokeStyle = '#FF3A3A'; x.lineWidth = 9; x.beginPath(); x.moveTo(w * .25, h * .6); x.quadraticCurveTo(w * .5, h * .25, w * (.25 + .55 * e), h * (.6 - .1 * e)); x.stroke(); x.fillStyle = '#FF3A3A'; x.beginPath(); x.arc(w * (.25 + .55 * e), h * (.6 - .1 * e), 16, 0, 7); x.fill();
    x.fillStyle = '#FFF'; x.font = '900 54px Inter'; x.textAlign = 'center'; x.fillText('FRONTEIRA', w * .55, h * .08 + 30); }, { zoom: .1 })],
  // "tipo um doleiro que fingiu a própria morte": a foto do Otávio na mesa, um X vermelho de "morto" sendo riscado com interrogação
  [F(6, 'tipo um doleiro'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#3A2A20'; x.fillRect(0, 0, w, h); x.save(); x.translate(w * .33, h * .06); x.rotate(-.04); x.fillStyle = '#F6F2E8'; x.fillRect(0, 0, w * .34, h * .68); X.retrato('#D2A07C', '#9C988E', '#C8AE84', { barba: 'rgba(90,86,80,.3)', legenda: 'MORTO?' })(x, w * .34, h * .68); x.restore();
    const e = Math.min(1, k * 2); x.strokeStyle = '#E01E24'; x.lineWidth = 14; x.beginPath(); x.moveTo(w * .35, h * .12); x.lineTo(w * (.35 + .3 * e), h * (.12 + .5 * e)); x.stroke(); if (k > .5) { x.fillStyle = '#FFE14A'; x.font = '900 220px Inter'; x.textAlign = 'center'; x.fillText('?', w * .82, h * .6); } }, { zoom: .12 })],
  // "a embaixada tem muro": o muro alto, câmera subindo
  [F(6, 'a embaixada tem'), (a, b) => cena(a, b, { fov: 40 }, (c) => { const Em = L.embaixada(c); return (t, k, cm) => { Em.bandeira.upd(t); move(cm, [-6, .5, 2], [-5, 3.6, 1.5], [-3, 1.5, -3], [-3, 3.4, -3], k); return {}; }; })],
  // "câmera": a câmera de segurança girando
  [F(6, 'camera e'), (a, b) => cena(a, b, { fov: 30 }, (c) => { const Em = L.embaixada(c); return (t, k, cm) => { Em.camSeg.rotation.y = Math.sin(t * 1.5) * .8; move(cm, [-2.8, 3.8, -.8], [-3, 4.0, -1.2], [-4, 4.1, -2.5], [-4, 4.1, -2.5], k); return {}; }; })],
  // "e fuzileiro": o fuzileiro na guarita, olhando em volta
  [F(6, 'e fuzileiro'), (a, b) => cena(a, b, { fov: 34 }, (c) => { const Em = L.embaixada(c); const fz = ator(c, E.FUZILEIRO, Em.guarita[0], Em.guarita[2] + .9, 0);
    return (t, k, cm) => { fz.pose(soma(G.bracoCruzado, vivo(t, 2))); rosto(fz, null, t, 'bravo', { look: [Math.sin(t * 1.2) * .6, 0] }); move(cm, P(fz, -.6, .0, 2.4), P(fz, -.3, .1, 1.7), P(fz, 0, 0, 0), P(fz, 0, .1, 0), k); return {}; }; })],
  // "mas não tem rede contra pombo": o pombo passa por cima do muro, tranquilo
  [F(6, 'mas nao tem'), (a, b) => cena(a, b, { fov: 40 }, (c) => { const Em = L.embaixada(c); const pb = B.pombo(); c.add(pb.g); const fz = ator(c, E.FUZILEIRO, Em.guarita[0], Em.guarita[2] + .9, 0);
    return (t, k, cm, u) => { fz.pose(soma(G.bracoCruzado, vivo(t, 2))); rosto(fz, null, t, 'neutro'); pb.g.position.set(lerp(-6, 2, k), 4.2 + Math.sin(k * PI) * .6, lerp(3, -7, k)); pb.g.rotation.y = PI * .85; pb.pose(t, { voando: true });
      const p = pb.g.position; move(cm, [p.x - 2.5, 3.2, 4], [p.x - 1, 3.6, 1], [p.x, p.y, p.z], [p.x, p.y, p.z], 0); return { sat: 1.1 }; }; })],
  // "às sete e quarenta da manhã seguinte, um pombo cinza esperava no estacionamento interno do lado de um sedã com placa diplomática"
  [F(6, 'as sete'), (a, b) => cena(a, b, { fov: 32 }, (c) => { const Em = L.embaixada(c); const pb = B.pombo(); pb.g.position.set(-1.0, 0, -15.3); pb.g.rotation.y = .4; c.add(pb.g);
    return (t, k, cm, u) => { pb.pose(t, { bob: 1, olhaEmVolta: true }); pb.g.position.x = -1.0 + Math.sin(u * 1.2) * .25; move(cm, [1.2, .35, -16.6], [.2, .3, -16.4], [-1.2, .3, -15.0], [-1.0, .3, -15.1], k); return {}; }; })],
  // "do lado de um sedã com placa diplomática": a placa azul em close, o pombo passa na frente
  [F(6, 'seda com placa'), (a, b) => cena(a, b, { fov: 30 }, (c) => { const Em = L.embaixada(c); const pb = B.pombo(); c.add(pb.g);
    return (t, k, cm, u) => { pb.g.position.set(-4.85, 0, lerp(-15.3, -13.2, k)); pb.g.rotation.y = 0; pb.anda?.(u, t); pb.pose(t, { bob: 1 }); move(cm, [-5.45, .62, -13.2], [-5.4, .55, -14.6], [-4.3, .45, -14], [-4.3, .45, -14], k); return {}; }; })],
  // "até que uma mulher de terno cinza destravou a porta": Karen andando, o carro pisca
  [F(6, 'ate que uma mulher'), (a, b) => cena(a, b, { fov: 36 }, (c) => { const Em = L.embaixada(c); const ka = ator(c, E.KAREN, 5, -16.0, -PI / 2); const pb = B.pombo(); pb.g.position.set(-1.0, 0, -15.3); c.add(pb.g);
    const pis = [sprite('#FFB040', .5, 0), sprite('#FFB040', .5, 0)]; pis.forEach((s, i) => { s.position.set(-2 + (i ? 2.3 : -2.3), .7, -14 + (i ? .7 : -.7)); c.add(s); });
    return (t, k, cm, u) => { ka.root.position.x = lerp(5, .2, k); ka.pose(soma(andar(t, 1.4), { shR: [50, 8], elR: 60 })); rosto(ka, null, t, 'neutro'); pb.pose(t, { bob: 1 }); const pi = u > 1.0 && u < 1.6 ? (Math.floor(u * 8) % 2) : 0; pis.forEach((s) => { s.material.opacity = pi * .9; });
      move(cm, [3.2, 1.4, -18.9], [1.2, 1.45, -18.7], P(ka, 0, -.2, 0), P(ka, 0, -.1, 0), k); return {}; }; })],
  // "Karen Hale, a adida legal do FBI no Brasil": close na Karen, colocando os óculos escuros no cabelo, decidida
  [F(6, 'karen hale'), (a, b) => cena(a, b, { fov: 30 }, (c) => { const Em = L.embaixada(c); const ka = ator(c, E.KAREN, -.4, -15.9, -PI / 2);
    return (t, k, cm) => { ka.pose(soma({ shL: [140, 20], elL: 140 }, vivo(t, 3, 1.2))); rosto(ka, null, t, 'desconfiado'); orbita(cm, P(ka, 0, .15, 0), 1.3, .05, -120, -60, k); return { focus: .7, range: .3, blur: 5 }; }; })],
  // "ela sentou ao volante, o pombo entrou antes da porta fechar": de fora, a porta fecha atrás do pombo
  [F(6, 'ela sentou'), (a, b) => cena(a, b, { fov: 34 }, (c) => { const Em = L.embaixada(c); const car = Em.sedan; const pb = B.pombo(); c.add(pb.g); const tp = F(6, 'o pombo entrou');
    return (t, k, cm, u) => { const pu = clamp((t - tp) / .6); pb.g.position.set(-1.0 + pu * .4, Math.sin(pu * PI) * .45 + pu * .5, -15.3 + pu * .55); pb.g.rotation.y = .3; pb.pose(t, pu > 0 && pu < 1 ? { voando: true } : { bob: 1 }); pb.g.visible = pu < .98;
      car.abrePorta('fe', t < tp + .7 ? 1 : 1 - clamp((t - tp - .7) / .25)); move(cm, [1.8, 1.2, -18], [1.2, 1.1, -17.4], [-1.2, .7, -14.8], [-1.2, .8, -14.9], k); return {}; }; })],
  // "ela xingou em inglês": dentro do carro — o pombo no banco do carona, ela pula de susto
  [F(6, 'ela xingou'), (a, b) => carro(a, b, (Q) => { Q.gu.root.visible = false; const pb = B.pombo(); pb.g.position.set(.38, .47, .05); pb.g.rotation.y = -PI * .7; Q.c.add(pb.g);
    return (t, k, cm, u) => { pb.pose(t, { bob: 1, abre: u < .5 ? .8 : 0, bate: u < .5 }); Q.ka.pose(soma({ ...SENT, shL: [60, 30], elL: 100, shR: [60, 30], elR: 100, lean: -12 }, vivoS(t, 3, 1.5))); rosto(Q.ka, null, t, 'bravo', { mouth: { open: .8, round: .3 } });
      move(cm, [.15, 1.45, -1.1], [.05, 1.42, -1.0], [0, 1.2, .1], [0, 1.2, .1], k, { treme: .01, t }); return { moc: false }; }; }, { penas: false })],
  // "e aí as penas viraram pele": transformação dourada no banco do carona
  [F(6, 'e ai as penas'), (a, b) => carro(a, b, (Q) => { const pb = B.pombo(); pb.g.position.set(.38, .47, .05); pb.g.rotation.y = -PI * .7; Q.c.add(pb.g); const V = vira(Q.c, pb, Q.gu, [.38, .75, .05], { t0: a + .2, dur: 1.8, roupa: false, alt: 1.0, raio: .4, flash: .9 });
    return (t, k, cm, u) => { pb.pose(t, { bob: 1 }); Q.gu.pose(soma(ABRACA, vivoS(t, 1, .8))); rosto(Q.gu, null, t, 'medo'); Q.ka.pose(soma({ ...SENT, shL: [60, 30], elL: 100, shR: [60, 30], elR: 100, lean: -14 }, vivoS(t, 3, 1.2))); rosto(Q.ka, null, t, 'surpreso'); const r = V.upd(t);
      orbita(cm, [0, 1.2, .1], 1.15, .25, 165, 195, k); return { bloom: .3, bloomT: .85, moc: r > .6 }; }; }, { penas: false })],
  // "e em quatro segundos tinha um menino de dezenove anos no banco do carona, abraçado numa mochila"
  [F(6, 'e em quatro'), (a, b) => carro(a, b, (Q) => (t, k, cm) => { Q.gu.pose(soma(ABRACA, vivoS(t, 1, 1.2))); rosto(Q.gu, null, t, 'medo', { blush: .6 }); Q.ka.pose(soma({ ...SENT, shL: [40, 30], elL: 90, shR: [40, 30], elR: 90, lean: -14 }, vivoS(t, 3, 1.2))); rosto(Q.ka, null, t, 'surpreso');
    move(cm, [.0, 1.45, -1.12], [.05, 1.42, -1.0], [0, 1.2, .1], [0, 1.2, .1], k); return {}; })],
], T(7, 0) - .05);

// ------------------------------------------------------------------ O DIÁLOGO NO CARRO (linhas 7 a 10)
export const kaFala = (Q, t, emo, base = {}, amp = 1.3) => { fala(Q.ka, 'ka', t, emo, { ...SENT, ...base }, amp); rosto(Q.ka, 'ka', t, emo); };
const guFala = (Q, t, emo, amp = 1.2) => { fala(Q.gu, 'gu', t, emo, ABRACA, amp); rosto(Q.gu, 'gu', t, emo, { blush: .5 }); };
export const DIALOGO = seq([
  // KAREN: "Quem é você?" — encolhida contra a porta
  [T(7, 0) - .05, (a, b) => carro(a, b, (Q) => (t, k, cm) => { kaFala(Q, t, 'bravo', { shL: [50, 30], elL: 100, shR: [70, 20], elR: 40, lean: -12 }); Q.gu.pose(soma(ABRACA, vivoS(t, 1))); rosto(Q.gu, null, t, 'medo');
    move(cm, [-.15, 1.45, -1.05], [-.3, 1.42, -.95], P(Q.ka, 0, .12, 0), P(Q.ka, 0, .12, 0), k); return {}; }, { fov: 32 })],
  // GUILHERME: "O traficante de animais do jornal..."
  [T(8, 0) - .05, (a, b) => carro(a, b, (Q) => (t, k, cm) => { guFala(Q, t, 'preocupado'); Q.ka.pose(soma({ ...SENT, shL: [40, 25], elL: 80, shR: [50, 20], elR: 60, lean: -8 }, vivoS(t, 3))); rosto(Q.ka, null, t, 'desconfiado');
    move(cm, [.15, 1.45, -1.05], [.3, 1.42, -.95], P(Q.gu, 0, .12, 0), P(Q.gu, 0, .12, 0), k); return {}; }, { fov: 32 })],
  // "...e eu vi o Otávio Brandão vivo, anteontem": os dois de frente pelo para-brisa
  [F(8, 'e eu vi'), (a, b) => carro(a, b, (Q) => (t, k, cm) => { guFala(Q, t, 'preocupado', 1.5); Q.ka.pose(soma({ ...SENT, shL: [30, 20], elL: 70, shR: [40, 20], elR: 60, lean: -4 }, vivoS(t, 3))); rosto(Q.ka, null, t, 'desconfiado', { look: [.6, 0] });
    move(cm, [-.15, 1.45, -1.12], [.15, 1.42, -1.0], [0, 1.2, .1], [0, 1.2, .1], k); return {}; })],
  // "A Karen ficou onze segundos olhando pras penas cinzas grudadas no banco": close nas penas, depois nos olhos dela
  [T(9, 0) - .05, (a, b) => carro(a, b, (Q) => (t, k, cm, u) => { Q.gu.pose(soma(ABRACA, vivoS(t, 1, .6))); rosto(Q.gu, null, t, 'preocupado'); Q.ka.pose(soma({ ...SENT, headX: 18, headY: 25 }, vivoS(t, 3, .3))); rosto(Q.ka, null, t, 'surpreso', { look: [.6, -.6], vivo: false });
    if (u < 2.3) move(cm, [-.05, .92, -.22], [.0, .88, -.25], [.32, .23, -.38], [.36, .23, -.38], u / 2.3); else move(cm, [-.12, 1.45, -1.05], [-.28, 1.4, -.92], P(Q.ka, 0, .22, 0), P(Q.ka, 0, .22, 0), (u - 2.3) / 2.2, { viva: .1 }); return { focus: .5, range: .2, blur: 5 }; })],
  // KAREN: "Eu acredito em você, e isso não serve pra nada"
  [T(10, 0) - .05, (a, b) => carro(a, b, (Q) => (t, k, cm) => { kaFala(Q, t, 'triste', { shL: [55, 8], elL: 30, shR: [55, 8], elR: 30 }); Q.gu.pose(soma(ABRACA, vivoS(t, 1))); rosto(Q.gu, null, t, 'feliz', { look: [-.6, 0] });
    orbita(cm, [0, 1.2, .1], 1.15, .25, 172, 188, k); return {}; })],
  // "polícia estrangeira não pode investigar no Brasil sem autorização do governo de vocês": ela bate no volante, gesticula
  [F(10, 'policia estrangeira'), (a, b) => carro(a, b, (Q) => (t, k, cm) => { kaFala(Q, t, 'bravo', { shR: [70, 20], elR: 60 }, 1.7); Q.gu.pose(soma(ABRACA, vivoS(t, 1))); rosto(Q.gu, null, t, 'preocupado', { look: [-.6, 0] });
    move(cm, [0, 1.45, -1.05], [-.25, 1.42, -.95], P(Q.ka, 0, .1, 0), P(Q.ka, 0, .12, 0), k); return {}; }, { fov: 32 })],
  // "eu preciso de um policial brasileiro limpo e de uma prova que um juiz aceite": ela conta nos dedos
  [F(10, 'eu preciso'), (a, b) => carro(a, b, (Q) => (t, k, cm) => { kaFala(Q, t, 'desconfiado', { shR: [80, 25], elR: 80, shL: [60, 10], elL: 90 }, 1.4); Q.gu.pose(soma(ABRACA, vivoS(t, 1))); rosto(Q.gu, null, t, 'preocupado', { look: [-.6, 0] });
    move(cm, [-.2, 1.45, -1.1], [-.05, 1.42, -1.0], P(Q.ka, 0, .12, 0), P(Q.ka, .2, .12, 0), k); return {}; })],
  // "um homem morto, vivo, com digital, na frente de testemunha": imaginação — uma digital gigante brilhando sobre a foto do Otávio
  [F(10, 'um homem morto'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#0A1020'; x.fillRect(0, 0, w, h); x.save(); x.translate(w * .1, h * .12); X.retrato('#D2A07C', '#9C988E', '#C8AE84', { barba: 'rgba(90,86,80,.3)', fundo: '#7A8AA8' })(x, w * .32, h * .76); x.restore();
    const cx = w * .68, cy = h * .5; x.strokeStyle = `rgba(80,220,255,${.4 + .6 * Math.min(1, k * 2)})`; x.lineWidth = 7; for (let i = 0; i < 11; i++) { x.beginPath(); x.ellipse(cx, cy, 30 + i * 18, 44 + i * 22, 0, PI * (1.1 - (i % 3) * .05), PI * (1.9 + (i % 2) * .1)); x.stroke(); }
    const yy = cy - 260 + (k * 1.2 % 1) * 520; x.fillStyle = 'rgba(80,220,255,.3)'; x.fillRect(cx - 260, yy, 520, 8); if (k > .55) { x.fillStyle = '#4AE06A'; x.font = '900 64px Inter'; x.textAlign = 'center'; x.fillText('CONFERE', cx, h * .93); } }, { zoom: .1 })],
], T.e(10) + .6);

export const BLOCO_B = [...QUARTO, ...INVASAO, ...FUGA, ...DIALOGO];
