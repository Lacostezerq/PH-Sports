// Cenários e peças de "E se você trocasse de corpo todo dia?".
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex, luzToon } from './motor/toon.js';
import { rng } from './motor/core.js';
import * as M from '../../../mundo/cidade/moveis.js';
import { piso as pisoTex, reboco, azulejo, letreiroTex } from '../../../mundo/cidade/texturas.js';
import { caixaSala, plano, txt, emis } from './bil_lugares.js';
import { tela } from './objetos.js';
import { rua, salaAula, corredor } from './lugares2.js';
import { carteira, cadeiraPlastico, moto } from './objs.js';
import { espelho, domino } from './tc_comum.js';
import { sprite } from './efeitos.js';

export { domino, espelho, rua, carteira, cadeiraPlastico, moto };
const rep = (t, a, b) => { const n = t.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(a, b); n.needsUpdate = true; return n; };
const cv = (w, h, fn) => ctex(w, h, fn);
const placa = (w, h, draw, basic = false, res = 512) => { const t = ctex(res, Math.round(res * h / w), draw); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true }) : toonTex(t)); };
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
export const BLOCO = (x, s, cx, cy, sz, cor = '#1E1E24', p = 900) => txt(x, s, cx, cy, sz, cor, p, 'center', 'Inter');

// ============================================================= PEÇAS
/** Crachá pendurado (cordão + cartão). Origem no prego/ponto de cima. */
export function cracha(l1 = 'VALDIR', l2 = 'LINHA 12', cor = '#2E5AA8') {
  const g = new THREE.Group(); const p = new THREE.Group(); g.add(p); g.pivo = p;
  for (const s of [-1, 1]) p.add(bx(.008, .14, .004, cor, s * .025, -.07, 0, { rot: [0, 0, s * .2] }));
  const card = placa(.08, .11, (x, W, H) => { x.fillStyle = '#F4F6F8'; x.fillRect(0, 0, W, H); x.fillStyle = cor; x.fillRect(0, 0, W, H * .26); BLOCO(x, 'TRANSPORTE', W / 2, H * .13, W * .12, '#FFF');
    x.fillStyle = '#C9D2DC'; x.fillRect(W * .3, H * .32, W * .4, H * .3); BLOCO(x, l1, W / 2, H * .74, W * .17); BLOCO(x, l2, W / 2, H * .88, W * .13, cor); });
  card.position.set(0, -.19, .003); p.add(card); p.add(bx(.085, .115, .003, '#DDE2E8', 0, -.19, 0));
  return g;
}
/** Folha de papel com desenho (formulário, pedido, lista). draw(x,W,H). Deitada no plano xz se deitada=true. */
export function folha(draw, w = .21, h = .297, deitada = true, res = 1024) {
  const m = placa(w, h, (x, W, H) => { x.fillStyle = '#FBFAF6'; x.fillRect(0, 0, W, H); draw(x, W, H); }, false, res); if (deitada) m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
/** Linhas de formulário padrão. */
export function desenhaForm(x, W, H, titulo, linhas, o = {}) {
  BLOCO(x, titulo, W / 2, H * .07, W * .045, '#1E1E24'); x.fillStyle = o.cor || '#C8302A'; x.fillRect(W * .08, H * .11, W * .84, H * .006);
  linhas.forEach(([a, b], i) => { const y = H * (.18 + i * .075); txt(x, a, W * .09, y, W * .032, '#3A3A44', 700, 'left'); if (b) txt(x, b, W * .45, y, W * .036, o.corTxt || '#1E2E6A', 800, 'left', 'Inter'); x.fillStyle = '#B8BCC4'; x.fillRect(W * .44, y + W * .022, W * .48, 2); });
}
/** "G. S. — LEITO 7": sempre igual (letra de forma). */
export const GS = 'G. S.';
export const LEITO = 'LEITO 7';
/** Pedido urgente da Santa Casa (dia 2). */
export const drawPedido = (x, W, H) => desenhaForm(x, W, H, 'PEDIDO URGENTE — SANTA CASA', [['PACIENTE:', GS], ['IDADE:', '17 ANOS'], ['LOCAL:', LEITO], ['TIPO:', 'O NEGATIVO'], ['CIRURGIA:', 'EM 5 DIAS']]);
/** Formulário de autorização do responsável. assinatura 0..1 escreve "Sônia". */
export function drawAutoriza(x, W, H, assin = 0, amassado = 0) {
  desenhaForm(x, W, H, 'AUTORIZAÇÃO DO RESPONSÁVEL', [['DOADOR:', 'RAFAEL'], ['IDADE:', '17 ANOS'], ['MENOR DE 18 ANOS', ''], ['DOAÇÃO DE SANGUE', '']], { cor: '#2E6FB8' });
  txt(x, 'ASSINATURA DO RESPONSÁVEL:', W * .09, H * .62, W * .03, '#3A3A44', 700, 'left'); x.fillStyle = '#7A7E88'; x.fillRect(W * .09, H * .74, W * .82, 3);
  if (assin > 0) { x.save(); x.beginPath(); x.rect(W * .1, H * .62, W * .7 * assin, H * .14); x.clip(); txt(x, 'Sônia', W * .14, H * .695, W * .11, '#1E2E8A', 400, 'left', 'Caveat'); x.restore(); }
  if (amassado > 0) { const R = rng(4); x.strokeStyle = `rgba(90,90,100,${.35 * amassado})`; x.lineWidth = 2; for (let i = 0; i < 18; i++) { x.beginPath(); const a = R() * W, b = R() * H; x.moveTo(a, b); x.lineTo(a + (R() - .5) * W * .6, b + (R() - .5) * H * .4); x.stroke(); } }
}
/** Prancheta (dia 5): lista de cirurgias com a linha do G. S. circulada em vermelho; nota 0..1 escreve a anotação à mão. */
export function drawLista(x, W, H, circ = 1, nota = 0) {
  BLOCO(x, 'CENTRO CIRÚRGICO — LISTA', W / 2, H * .06, W * .05);
  const L = [['08:00', 'M. A. — 62 ANOS — VESÍCULA'], ['10:30', 'J. P. — 41 ANOS — HÉRNIA'], ['DEPOIS DE', `${GS} — 17 ANOS — ${LEITO}`], ['AMANHÃ', 'AGUARDANDO SANGUE O−'], ['14:00', 'R. C. — 55 ANOS — JOELHO']];
  L.forEach(([a, b], i) => { const y = H * (.16 + i * .085); txt(x, a, W * .06, y, W * .03, '#3A3A44', 800, 'left'); txt(x, b, W * .3, y, W * .036, '#1E1E24', 800, 'left'); });
  if (circ > 0) { x.strokeStyle = '#D8202A'; x.lineWidth = W * .008; x.beginPath(); const a = Math.PI * 2 * circ; x.ellipse(W * .55, H * (.16 + 2.5 * .085), W * .47, H * .085, -.02, -.4, -.4 + a); x.stroke(); }
  if (nota > 0) { x.save(); x.beginPath(); x.rect(0, H * .6, W * (.1 + .9 * nota), H * .2); x.clip(); txt(x, 'se o sangue não chegar,', W * .1, H * .66, W * .07, '#D8202A', 700, 'left', 'Caveat'); txt(x, 'a gente perde ele.', W * .1, H * .74, W * .07, '#D8202A', 700, 'left', 'Caveat'); x.restore(); }
}
/** Prancheta 3D com a folha. Deitada (tampo para +y). */
export function prancheta(draw) {
  const g = new THREE.Group(); g.add(rb(.24, .008, .33, '#9A6A3A', 0, .004, 0, { out: .003 })); g.add(rb(.09, .012, .03, '#C9CED6', 0, .012, -.15, { out: .002 }));
  const t = tela(.21, .29, 768, false); t.rotation.x = -Math.PI / 2; t.position.set(0, .0095, .01); g.add(t); g.folha = t; if (draw) t.paint('i', draw); return g;
}
/** Carteirinha de vacinação amarela (aberta, deitada). Tipo sanguíneo escrito à caneta no canto. */
export function carteirinha() {
  const g = new THREE.Group();
  const m = placa(.2, .13, (x, W, H) => { x.fillStyle = '#F2D45A'; x.fillRect(0, 0, W, H); x.fillStyle = '#E8C640'; x.fillRect(W / 2 - 2, 0, 4, H); BLOCO(x, 'CARTEIRA DE', W * .25, H * .3, W * .045, '#5A4A10'); BLOCO(x, 'VACINAÇÃO', W * .25, H * .42, W * .055, '#5A4A10');
    for (let i = 0; i < 5; i++) { x.strokeStyle = '#B89A30'; x.lineWidth = 2; x.strokeRect(W * .55, H * (.12 + i * .15), W * .4, H * .12); txt(x, ['BCG', 'HEP B', 'TÉTANO', 'FEBRE AM.', 'COVID'][i], W * .57, H * (.18 + i * .15), W * .03, '#5A4A10', 700, 'left'); }
    x.save(); x.translate(W * .08, H * .86); x.rotate(-.06); txt(x, 'TIPO: O−', 0, 0, W * .065, '#1E2E8A', 400, 'left', 'Caveat'); x.restore();
    x.strokeStyle = 'rgba(120,100,40,.35)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, H * .7); x.lineTo(W, H * .64); x.stroke(); }, false, 1024);
  m.rotation.x = -Math.PI / 2; g.add(m); return g;
}
/** Bolsa de sangue com nível (0..1) e etiqueta O−. Em pé, pendurada pela alça (origem em cima). */
export function bolsaSangue(nivel = 1, etiqueta = 'O−') {
  const g = new THREE.Group(); const H = .2, W = .13;
  const casca = new THREE.Mesh(new THREE.BoxGeometry(W, H, .03), new THREE.MeshToonMaterial({ color: '#F4F4F8', transparent: true, opacity: .45 })); casca.position.y = -H / 2 - .02; g.add(casca);
  const liq = rb(W * .92, H * .96, .026, '#B0141E', 0, 0, 0, { r: .01 }); g.add(liq);
  const et = placa(.07, .05, (x, W2, H2) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W2, H2); BLOCO(x, etiqueta, W2 / 2, H2 * .55, H2 * .55, '#C8102A'); }); et.position.set(0, -H * .55, .017); g.add(et);
  g.add(tm(new THREE.TorusGeometry(.015, .004, 6, 12), '#C9CED6', { pos: [0, -.012, 0] }));
  g.nivel = (n) => { const h = Math.max(.001, H * .96 * n); liq.scale.y = h / (H * .96); liq.position.y = -.02 - H + .004 + h / 2; liq.visible = n > .01; };
  g.nivel(nivel); return g;
}
/** Celular com tela desenhável: cel.tela(key, (x,W,H)=>...). Tela para +z. luz 0 = preto (espelha). */
export function celularTC(o = {}) {
  const g = new THREE.Group(); g.add(rb(.075, .155, .009, o.cor || '#1B1A20', 0, 0, 0, { r: .009, out: .003 }));
  const t = tela(.068, .142, 512); t.position.z = .0052; g.add(t); g.scr = t; let ult = '';
  g.tela = (key, fn) => { if (key !== ult) { ult = key; t.paint(key, fn); } return g; };
  if (o.espelho) { const e = espelho(.066, .14, { cor: '#3A3E48', moldura: false, res: 512 }); e.position.z = .0054; g.add(e); g.esp = e; }
  g.liga = (on) => { t.visible = on; if (g.esp) g.esp.visible = !on; };
  g.tela('preta', (x, W, H) => { x.fillStyle = '#060608'; x.fillRect(0, 0, W, H); }); return g;
}
/** Relógio digital de cabeceira/painel: rd.set('23:59'). */
export function relogioDig(w = .16, h = .06, cor = '#FF3A2A') {
  const g = new THREE.Group(); g.add(rb(w + .02, h + .02, .05, '#1A1A1E', 0, 0, 0, { r: .01, out: .003 })); const s = tela(w, h, 256); s.position.z = .026; g.add(s);
  g.set = (txt0, c = cor) => s.paint(txt0 + c, (x, W, H) => { x.fillStyle = '#100808'; x.fillRect(0, 0, W, H); x.font = `700 ${H * .7}px 'IBM Plex Mono'`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.shadowColor = c; x.shadowBlur = 10; x.fillText(txt0, W / 2, H * .55); });
  g.set('06:00'); return g;
}
/** Relógio de parede analógico: rel.hora(h, m). Frente para +z. */
export function relogioParede(r = .16) {
  const g = new THREE.Group(); g.add(cyl(r, r, .04, '#F4F1EA', 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 28, out: .005 })); g.add(tm(new THREE.TorusGeometry(r, r * .1, 8, 28), '#2A2A30'));
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.add(bx(.01, i % 3 ? .018 : .035, .008, '#2A2A30', Math.sin(a) * r * .82, Math.cos(a) * r * .82, .022)); }
  const ph = new THREE.Group(), pm = new THREE.Group(); ph.add(bx(.014, r * .5, .008, '#1E1E22', 0, r * .22, 0)); pm.add(bx(.009, r * .78, .008, '#1E1E22', 0, r * .36, 0)); ph.position.z = .028; pm.position.z = .032; g.add(ph, pm);
  g.hora = (h, m) => { pm.rotation.z = -m / 60 * 6.283; ph.rotation.z = -((h % 12) + m / 60) / 12 * 6.283; }; g.hora(10, 10); return g;
}
/** Monitor cardíaco (tela viva). mon.desenha(t, o) com o.bpm, o.alto (amplitude), o.linha (só a linha). Frente +z. */
export function monitorCardiaco(o = {}) {
  const g = new THREE.Group(); g.add(rb(.5, .38, .12, '#3A3E46', 0, 0, 0, { r: .02, out: .005 })); const s = tela(.44, .3, 512); s.position.z = .062; g.add(s); g.tela = s;
  if (o.haste !== false) { g.add(cyl(.02, .02, 1.3, '#C9CED6', 0, -.84, -.02, { seg: 8 })); g.add(cyl(.22, .22, .03, '#8A9099', 0, -1.48, -.02, { seg: 16 })); }
  let ult = -1;
  g.desenha = (t, q = {}) => { const fr = Math.round(t * 30); if (fr === ult) return; ult = fr; const bpm = q.bpm || 72, amp = q.alto ?? 1;
    s.paint(fr, (x, W, H) => { x.fillStyle = '#060A08'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(60,255,120,.12)'; x.lineWidth = 1; for (let i = 0; i < W; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 32) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
      x.strokeStyle = '#3AFF6A'; x.lineWidth = 4; x.shadowColor = '#3AFF6A'; x.shadowBlur = 12; x.beginPath(); const per = 60 / bpm, vel = .9, pxs = W / 2.2;
      for (let i = 0; i <= W; i += 2) { const tt = t - (W - i) / pxs; const f = ((tt % per) + per) % per / per; let y = 0; if (f < .08) y = -Math.sin(f / .08 * Math.PI) * .08; else if (f > .14 && f < .17) y = .12; else if (f >= .17 && f < .21) y = -.85 * Math.sin((f - .17) / .04 * Math.PI); else if (f >= .21 && f < .25) y = .25 * Math.sin((f - .21) / .04 * Math.PI); else if (f > .4 && f < .55) y = -.18 * Math.sin((f - .4) / .15 * Math.PI);
        const py = H * .55 + y * H * .38 * amp; if (i === 0) x.moveTo(i, py); else x.lineTo(i, py); } x.stroke(); x.shadowBlur = 0;
      if (!q.linha) { txt(x, String(Math.round(bpm)), W * .86, H * .2, H * .16, '#3AFF6A', 800, 'center', 'IBM Plex Mono'); txt(x, '♥', W * .74, H * .2, H * .1, ((t % per) / per) < .15 ? '#FF4A5A' : '#5A2A30', 900); txt(x, 'SpO2 97', W * .84, H * .85, H * .08, '#5AC8FF', 700, 'center', 'IBM Plex Mono'); } });
  };
  g.desenha(0); return g;
}

// ============================================================= CASA DO VALDIR
/** Quarto do Valdir (dia 1). Cama de casal (cabeceira em z = -1.75), janela à esquerda (sol laranja), porta no fundo à direita com o crachá no prego.
 *  o.noite: luz azul da lua. Devolve { cama: {x,z,y}, cracha, relogio, porta }. */
export function quartoValdir(c, o = {}) {
  const noite = !!o.noite;
  luzToon(c, { r: 7, pos: [-4, 5, 1], ki: noite ? .25 : 1.1, hemi: noite ? .35 : 1.0, sky: noite ? '#5A6AA8' : '#FFE2BC', key: noite ? '#8A9AE0' : '#FFC890' }); c.add(new THREE.AmbientLight(noite ? '#4A5A9A' : '#FFE0C0', noite ? .3 : .4));
  const g = new THREE.Group(); c.add(g); const W = 4.2, D = 3.8, H = 2.7; caixaSala(g, W, D, H, ['madeira', '#B08058', '#A07048'], '#F0D2B0', { frente: false, rodape: '#7A5233' });
  const cama = M.cama(1.4, '#C8703A', '#7A5233'); at(cama, -.55, 0, -.85); g.add(cama);
  const cri = M.criado('#7A5233', true); at(cri, -1.55, 0, -1.6); g.add(cri); const rel = relogioDig(.14, .05); at(rel, -1.48, .6, -1.5, .3); g.add(rel);
  const cri2 = M.criado('#7A5233', false); at(cri2, .45, 0, -1.6); g.add(cri2);
  const gr = M.guardaRoupa(1.4, 2.1, '#B88A5A'); gr.position.set(1.75, 0, .1); gr.rotation.y = -Math.PI / 2; g.add(gr);
  // janela (esquerda) com cortina e sol entrando
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.1), new THREE.MeshBasicMaterial({ map: cv(256, 256, (x, w, h) => { const gg = x.createLinearGradient(0, 0, 0, h); if (noite) { gg.addColorStop(0, '#0E1430'); gg.addColorStop(1, '#2A3460'); } else { gg.addColorStop(0, '#FFB868'); gg.addColorStop(1, '#FFE2A8'); } x.fillStyle = gg; x.fillRect(0, 0, w, h); if (noite) { x.fillStyle = '#F4F0D8'; x.beginPath(); x.arc(180, 60, 18, 0, 7); x.fill(); } else { x.fillStyle = '#FFF2C8'; x.beginPath(); x.arc(70, 170, 34, 0, 7); x.fill(); x.fillStyle = '#C87848'; for (let i = 0; i < 5; i++) x.fillRect(i * 56, 200 - (i % 2) * 30, 50, 80); } }), toneMapped: false }));
  jan.position.set(-W / 2 + .02, 1.5, .2); jan.rotation.y = Math.PI / 2; g.add(jan);
  for (const [y, h2] of [[.93, .06], [2.07, .06]]) g.add(bx(.08, h2, 1.3, '#E8E2D6', -W / 2 + .04, y, .2)); for (const z of [-.42, .2, .82]) g.add(bx(.08, 1.16, .05, '#E8E2D6', -W / 2 + .04, 1.5, z));
  const cort = rb(.05, 1.5, .5, '#E88A4A', -W / 2 + .1, 1.45, .95, { out: .006 }); g.add(cort);
  if (!noite) { const sol = new THREE.SpotLight('#FFB060', 11, 9, .55, .5, 1.1); sol.position.set(-W / 2 - 1.5, 2.6, .4); sol.target.position.set(.4, 0, .4); sol.castShadow = true; c.add(sol, sol.target); }
  else { const lua = new THREE.SpotLight('#7A8AE8', 6, 8, .6, .6, 1.2); lua.position.set(-W / 2 - 1, 2.5, .3); lua.target.position.set(-.5, .4, -.8); c.add(lua, lua.target); }
  // porta no fundo à direita + crachá no prego + uniforme no cabide
  const porta = new THREE.Group(); at(porta, 1.15, 0, -D / 2 + .03); g.add(porta); porta.add(rb(.84, 2.05, .04, '#8A5A36', 0, 1.025, 0, { out: .006 })); porta.add(sph(.03, '#D8C060', .34, 1.0, .04));
  porta.add(bx(.94, .06, .06, '#6A4426', 0, 2.08, 0)); porta.add(cyl(.004, .004, .03, '#8A8A90', 0, 1.62, .03, { rot: [Math.PI / 2, 0, 0], seg: 6 }));
  const cr = cracha('VALDIR', 'LINHA 12'); cr.position.set(0, 1.62, .045); porta.add(cr);
  const unif = new THREE.Group(); at(unif, -.62, 0, -D / 2 + .08); g.add(unif); unif.add(rb(.5, .62, .06, '#2E5AA8', 0, 1.55, 0, { out: .006, r: .04 })); unif.add(bx(.12, .07, .005, '#F4F6F8', -.12, 1.7, .032));
  g.add(cyl(.01, .01, .1, '#C9CED6', -.62, 1.9, -D / 2 + .05, { rot: [Math.PI / 2, 0, 0] }));
  const lamp = M.plafon({ acender() {} }, H); g.add(lamp);
  const quad = M.quadro(.6, .45, 3, 'paisagem'); at(quad, -.55, 1.75, -D / 2 + .02); g.add(quad);
  if (noite) { const ab = new THREE.PointLight('#FF5A3A', .25, 1.2, 2); ab.position.set(-1.45, .65, -1.4); c.add(ab); }
  return { g, cama: { x: -.55, z: -.85, y: .56 }, cracha: cr, relogio: rel, porta, W, D };
}
/** Banheiro do Valdir: pia com espelho DE VERDADE no fundo (z = -1.08). Devolve { esp, pia }. */
export function banheiroValdir(c) {
  luzToon(c, { r: 6, pos: [1, 4, 3], ki: .7, hemi: .8, sky: '#FFF2E0' }); c.add(new THREE.AmbientLight('#FFF0E0', .3));
  const g = new THREE.Group(); c.add(g); const W = 2.4, D = 2.3, H = 2.6;
  g.add(plano(W, D, toonTex(rep(pisoTex('ceramica', '#E8E4DC', '#D4CEC2'), 4, 4)), 0, 0, 0, -Math.PI / 2));
  const az = toonTex(rep(azulejo('#F4F1EA', '#E2D8C4', '#E89A5A'), 14, 12)); for (const [w, x, z, ry] of [[W, 0, -D / 2, 0], [D, -W / 2, 0, Math.PI / 2], [D, W / 2, 0, -Math.PI / 2], [W, 0, D / 2, Math.PI]]) g.add(plano(w, H, az, x, H / 2, z, 0, ry));
  g.add(plano(W, D, toon('#F4F0E8'), 0, H, 0, Math.PI / 2));
  const pia = M.pia(false); at(pia, 0, 0, -D / 2 + .25); g.add(pia);
  const esp = espelho(.66, .82, { moldura: '#D8D2C6' }); esp.position.set(0, 1.58, -D / 2 + .02); g.add(esp);
  g.add(bx(.7, .03, .1, '#F4F1EA', 0, 1.13, -D / 2 + .06)); g.add(cyl(.025, .025, .14, '#3EA6FF', -.2, 1.21, -D / 2 + .07, { seg: 8 })); g.add(cyl(.03, .03, .12, '#F2C230', .22, 1.2, -D / 2 + .07, { seg: 8 }));
  const lu = new THREE.PointLight('#FFF0D8', 2.2, 5, 1.5); lu.position.set(0, 2.3, 0); c.add(lu); g.add(bx(.5, .04, .5, '#FFFFFF', 0, H - .02, 0));
  const toalha = M.toalha('#E86A3A'); at(toalha, -W / 2 + .03, 1.5, -.3, Math.PI / 2); g.add(toalha);
  const porta = new THREE.Group(); at(porta, W / 2 - .03, 0, .45, -Math.PI / 2); g.add(porta); porta.add(rb(.8, 2.05, .04, '#F4F1EA', 0, 1.025, 0, { out: .006 }));
  return { g, esp, pia, W, D };
}

// ============================================================= ÔNIBUS DA LINHA 12
/** Ônibus urbano por fora e por dentro (frente em z = -6, porta dianteira à direita, motorista à esquerda).
 *  Piso interno em y = .38. Devolve o grupo com: volante, porta (abre(k)), retrovisor (espelho de verdade), dominó, painel (relógio), anda(t) etc. */
export const PISO_ON = .38;
export function onibus12(o = {}) {
  const g = new THREE.Group(); const L = 12, W = 2.5, H = 2.9, Y = PISO_ON, F = -L / 2;
  const branco = '#F4F2EC', laranja = '#E8742A';
  const vidro = new THREE.MeshToonMaterial({ color: '#9AB8CC', transparent: true, opacity: .28, depthWrite: false, side: THREE.DoubleSide });
  // chassi e piso
  g.add(rb(W, .3, L, '#3A3D44', 0, .2, 0)); g.add(plano(W - .08, L - .1, toon('#5A5E66'), 0, Y, 0, -Math.PI / 2)); g.add(plano(.7, L - .4, toon('#4A4E56'), .05, Y + .003, .2, -Math.PI / 2));
  // laterais: saia (até 1.15), janelas (vidro), faixa de cima
  for (const s of [-1, 1]) {
    const x = s * W / 2;
    if (s > 0) { g.add(bx(.06, .8, L - 1.4, branco, x, .75, .7, { out: .01 })); g.add(bx(.06, .8, .3, branco, x, .75, F + .15)); } else g.add(bx(.06, .8, L, branco, x, .75, 0, { out: .01 }));
    g.add(bx(.065, .16, s > 0 ? L - 1.4 : L, laranja, x, .98, s > 0 ? .7 : 0));
    const jan = new THREE.Mesh(new THREE.PlaneGeometry(s > 0 ? L - 1.5 : L - .2, 1.1), vidro); jan.position.set(x, 1.72, s > 0 ? .75 : 0); jan.rotation.y = Math.PI / 2; g.add(jan);
    for (let i = 0; i <= 6; i++) { const z = F + (s > 0 ? 1.4 : .1) + i * ((s > 0 ? L - 1.5 : L - .2) / 6); g.add(bx(.07, 1.12, .07, '#2A2C32', x, 1.72, z)); }
    g.add(bx(.06, .62, L, branco, x, H - .31, 0, { out: .01 })); g.add(bx(.065, .08, L, laranja, x, H - .5, 0));
  }
  g.add(rb(W + .04, .1, L + .04, branco, 0, H, 0, { out: .012, r: .06 })); g.add(plano(W - .1, L - .1, emis('#F0EEE6', .35), 0, H - .06, 0, Math.PI / 2));
  for (let i = 0; i < 4; i++) g.add(tm(new THREE.BoxGeometry(.25, .025, 1.6), emis('#FFFFFF', .9), { pos: [0, H - .08, -4 + i * 2.7], shadow: false }));
  // traseira com vidro
  g.add(bx(W, 1.15, .06, branco, 0, .75, L / 2)); const tr = new THREE.Mesh(new THREE.PlaneGeometry(W - .3, .95), vidro); tr.position.set(0, 1.75, L / 2); g.add(tr); g.add(bx(W, .66, .06, branco, 0, H - .33, L / 2));
  // frente: para-choque, vidro grande, letreiro
  g.add(bx(W, .95, .08, branco, 0, .6, F, { out: .01 })); g.add(bx(W, .14, .1, laranja, 0, .95, F)); g.add(bx(W + .04, .16, .14, '#2A2C32', 0, .28, F - .02));
  for (const s of [-1, 1]) { g.add(cyl(.11, .11, .04, '#FFF8E0', s * .92, .62, F - .03, { rot: [Math.PI / 2, 0, 0], seg: 14 })); }
  const pb = new THREE.Mesh(new THREE.PlaneGeometry(W - .1, 1.25), vidro); pb.position.set(0, 1.72, F); g.add(pb);
  g.add(bx(W, .5, .08, branco, 0, H - .25, F)); const let_ = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .3), new THREE.MeshBasicMaterial({ map: letreiroTex(o.letreiro || '12  HOSPITAL / CENTRO', { fundo: '#100808', cor: '#FF9A2A', w: 640, h: 96 }), toneMapped: false })); let_.position.set(0, H - .25, F - .045); let_.rotation.y = Math.PI; g.add(let_);
  const num = new THREE.Mesh(new THREE.PlaneGeometry(.5, .3), new THREE.MeshBasicMaterial({ map: letreiroTex(o.num || '12', { fundo: '#100808', cor: '#FF9A2A', w: 160, h: 96 }), toneMapped: false })); num.position.set(W / 2 + .035, 2.3, 4); num.rotation.y = Math.PI / 2; g.add(num);
  const lat = placa(2.4, .3, (x, w, h) => { x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, w, h); BLOCO(x, o.linha || 'LINHA 12', w / 2, h / 2, h * .7, '#E8742A'); }, false); lat.material.transparent = true; lat.position.set(-W / 2 - .035, .72, 1); lat.rotation.y = -Math.PI / 2; g.add(lat);
  // rodas (giram com anda)
  const rodas = []; for (const s of [-1, 1]) for (const z of [F + 1.9, L / 2 - 2.6]) { const r = new THREE.Group(); r.position.set(s * (W / 2 - .12), .5, z); g.add(r); r.add(cyl(.5, .5, .3, '#1B1A20', 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 20, out: .012 })); r.add(cyl(.26, .26, .32, '#C9CED6', 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 12 })); rodas.push(r); }
  // retrovisores externos (braço + espelho de verdade no da direita)
  for (const s of [-1, 1]) { g.add(bx(.04, .04, .45, '#2A2C32', s * (W / 2 + .15), 2.15, F + .05, { rot: [0, s * .5, 0] })); g.add(rb(.2, .34, .06, '#2A2C32', s * (W / 2 + .3), 1.9, F - .1, { out: .004 })); }
  const espExt = espelho(.16, .3, { moldura: false, cor: '#B8C4CC', res: 512 }); espExt.position.set(W / 2 + .3, 1.9, F - .066); espExt.rotation.y = Math.PI; g.add(espExt);
  // porta dianteira (direita, 2 folhas que deslizam)
  const portas = []; for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(W / 2 - .02, 0, F + .7 + s * .27); g.add(p); p.add(rb(.04, 2.1, .52, '#2A2C32', 0, Y + 1.05, 0, { out: .005 })); const v = new THREE.Mesh(new THREE.PlaneGeometry(.42, 1.5), vidro); v.position.set(.025, Y + 1.25, 0); v.rotation.y = Math.PI / 2; p.add(v); portas.push([p, s]); }
  g.add(bx(.5, .18, .55, '#4A4E56', W / 2 - .3, .29, F + .7)); // degrau
  const abre = (k) => portas.forEach(([p, s]) => { p.position.z = F + .7 + s * (.27 + .5 * k); p.position.x = W / 2 - .02 - .06 * Math.min(1, k * 3); });
  // CABINE: banco do motorista, painel, volante, câmbio, botão da porta, relógio
  const banco = new THREE.Group(); banco.position.set(-.7, Y, F + 1.15); g.add(banco); banco.add(rb(.5, .1, .5, '#2A2C32', 0, .45, 0, { out: .006 })); banco.add(rb(.5, .7, .1, '#2A2C32', 0, .85, .25, { out: .006, rot: [-.12, 0, 0] })); banco.add(cyl(.05, .05, .4, '#4A4E56', 0, .2, 0, { seg: 8 }));
  const painel = new THREE.Group(); painel.position.set(0, Y, F + .35); g.add(painel); painel.add(rb(W - .1, .55, .5, '#3A3D44', 0, .7, 0, { out: .008, r: .04 })); painel.add(rb(1.0, .12, .3, '#2A2C32', -.7, 1.0, .05, { rot: [-.4, 0, 0] }));
  const rel = relogioDig(.16, .06, '#FF8A2A'); rel.position.set(-.2, 1.02, .2); rel.rotation.x = -.5; painel.add(rel); rel.set('07:12', '#FF8A2A');
  const botao = new THREE.Group(); botao.position.set(.15, .99, .18); painel.add(botao); botao.add(cyl(.035, .035, .03, '#2A2C32', 0, 0, 0, { seg: 12 })); const bt = cyl(.024, .024, .03, '#E8322A', 0, .02, 0, { seg: 12 }); botao.add(bt);
  const volante = new THREE.Group(); volante.position.set(-.7, Y + 1.12, F + .72); volante.rotation.x = -1.0; g.add(volante); const vg = new THREE.Group(); volante.add(vg);
  vg.add(tm(new THREE.TorusGeometry(.27, .03, 10, 32), toon('#1E1E24'), { out: .004 })); vg.add(cyl(.06, .06, .05, '#2A2C32', 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 14 })); for (const a of [0, 2.1, 4.2]) vg.add(bx(.25, .03, .02, '#2A2C32', Math.cos(a) * .13, Math.sin(a) * .13, 0, { rot: [0, 0, a] }));
  g.add(cyl(.035, .035, .55, '#2A2C32', -.7, Y + .85, F + .55, { rot: [-1.0 + Math.PI / 2, 0, 0], seg: 8 }));
  // retrovisor interno com a peça de dominó pendurada (dia 1)
  const retro = new THREE.Group(); retro.position.set(-.1, H - .32, F + .25); g.add(retro); retro.add(rb(.42, .14, .04, '#1E1E24', 0, 0, 0, { r: .02, out: .004 }));
  const espInt = espelho(.38, .11, { moldura: false, cor: '#C8CCD0', res: 768 }); espInt.position.z = .022; retro.add(espInt); retro.add(bx(.02, .12, .02, '#1E1E24', 0, .09, -.01));
  const dPend = new THREE.Group(); dPend.position.set(.08, -.07, .05); retro.add(dPend); dPend.add(cyl(.0015, .0015, .05, '#E8E2D0', 0, -.025, 0, { seg: 4 })); const dom = domino(1.1, 3, 5); dom.position.y = -.05 - .055; dPend.add(dom);
  // catraca e bancos de passageiros
  g.add(rb(.5, .9, .3, '#8A9099', .65, Y + .45, F + 2.1, { out: .006 })); g.add(cyl(.03, .03, .5, '#C9CED6', .5, Y + .9, F + 2.1, { rot: [0, 0, Math.PI / 2], seg: 8 }));
  const assentos = [];
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const z = F + 2.9 + i * 1.08; if (s > 0 && i === 0) continue; const b = new THREE.Group(); b.position.set(s * .78, Y, z); g.add(b); b.add(rb(.84, .1, .42, '#2E6FB8', 0, .44, 0, { out: .008 })); b.add(rb(.84, .55, .08, '#2E6FB8', 0, .78, .2, { out: .008, rot: [.12, 0, 0] })); b.add(bx(.06, .4, .3, '#8D949C', 0, .2, 0)); assentos.push({ x: s * .78, z, s }); }
  for (const s of [-1, 1]) g.add(cyl(.018, .018, L - 2, '#C9CED6', s * .42, H - .55, 1, { rot: [Math.PI / 2, 0, 0], seg: 8 }));
  for (let i = 0; i < 5; i++) g.add(cyl(.022, .022, H - Y, '#F2C230', .42, Y + (H - Y) / 2, F + 2.6 + i * 2.1, { seg: 8 }));
  g.userData = { volante, vg, abre, botao: bt, relogio: rel, retro, espInt, espExt, dominoPend: dPend, rodas, assentos, L, W, H, F, banco: { x: -.7, z: F + 1.15 } };
  /** chacoalho do motor + rodas girando (dist = metros andados). */
  g.anda = (t, dist = 0, f = 1) => { rodas.forEach((r) => { r.children.forEach((m, i) => { if (i < 2) m.rotation.x = -dist / .5; }); }); dPend.rotation.z = Math.sin(t * 3.1) * .25 * f + Math.sin(t * 7.3) * .05 * f; dPend.rotation.x = Math.sin(t * 2.3 + 1) * .15 * f; };
  return g;
}
/** Rua do ônibus (manhã laranja): rua com casas + ponto do hospital (placa HOSPITAL / HEMOCENTRO) em z = zPonto, prédio branco atrás. */
export function ruaOnibus(c, o = {}) {
  const R = rua(c, { tipo: 'casas', hora: o.hora || 'tarde', seed: o.seed || 21, z0: -160, z1: 60, carros: o.carros || [[-1, -30, '#3E7CC8'], [-1, 22, '#F4F1EA']] });
  const pts = {};
  if (o.ponto !== false) { const zp = o.zPonto ?? -20; const p = new THREE.Group(); p.position.set(R.RW / 2 + 1.0, .16, zp); R.g.add(p);
    for (const x of [-1.1, 1.1]) p.add(cyl(.05, .05, 2.4, '#8A9099', x, 1.2, .5, { seg: 8 })); p.add(rb(2.8, .08, 1.3, '#5A6270', 0, 2.45, 0, { out: .008 })); p.add(rb(2.4, .08, .4, '#8A6A4A', 0, .45, .25, { out: .006 }));
    const pl = new THREE.Group(); pl.position.set(-1.7, 0, -.2); p.add(pl); pl.add(cyl(.04, .04, 2.6, '#8A9099', 0, 1.3, 0, { seg: 8 })); const pq = placa(.7, .5, (x, w, h) => { x.fillStyle = '#2E6FB8'; x.fillRect(0, 0, w, h); x.fillStyle = '#FFFFFF'; x.fillRect(w * .05, h * .06, w * .9, h * .4); BLOCO(x, 'PONTO', w / 2, h * .26, h * .2, '#2E6FB8'); BLOCO(x, 'HOSPITAL /', w / 2, h * .62, h * .14, '#FFFFFF'); BLOCO(x, 'HEMOCENTRO', w / 2, h * .82, h * .14, '#FFFFFF'); }); pq.position.set(0, 2.35, .01); pq.rotation.y = -Math.PI / 2; pl.add(pq); const pq2 = pq.clone(); pq2.rotation.y = Math.PI / 2; pq2.position.x = -.01; pl.add(pq2);
    // prédio branco do hospital atrás
    const hb = new THREE.Group(); hb.position.set(R.RW / 2 + 3 + 9, 0, zp); R.g.add(hb); hb.add(rb(14, 10, 22, '#F2F4F6', 0, 5, 0, { out: .02 })); for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++) hb.add(bx(.05, 1, 1.4, '#8AB0CC', -7.01, 2 + i * 2.2, -9 + j * 2.6));
    const ls = placa(6, 1, (x, w, h) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); x.fillStyle = '#D8202A'; x.beginPath(); x.moveTo(h * .5, h * .12); x.quadraticCurveTo(h * .85, h * .55, h * .5, h * .88); x.quadraticCurveTo(h * .15, h * .55, h * .5, h * .12); x.fill(); BLOCO(x, 'HOSPITAL E HEMOCENTRO', w * .55, h * .52, h * .42, '#C8202A'); }); ls.position.set(-7.02, 8.6, 0); ls.rotation.y = -Math.PI / 2; hb.add(ls);
    pts.ponto = [R.RW / 2 + 1.0, zp]; R.ponto = p; }
  R.pts = pts; return R;
}
/** Senhora do ponto: chapéu solto (pra girar). */
export function chapeu(cor = '#C8507A') { const g = new THREE.Group(); g.add(cyl(.2, .2, .015, cor, 0, 0, 0, { seg: 20, out: .004 })); g.add(cyl(.11, .12, .1, cor, 0, .05, 0, { seg: 16, out: .004 })); g.add(cyl(.122, .122, .025, '#F4E8D0', 0, .02, 0, { seg: 16 })); return g; }
/** Gato (corpo simples, pula com g.pula(k)). */
export function gato(cor = '#E8A040') {
  const g = new THREE.Group(); const c = new THREE.Group(); g.add(c); c.add(rb(.12, .12, .32, cor, 0, .16, 0, { out: .006, r: .05 })); c.add(sph(.08, cor, 0, .26, -.17, { seg: 12, out: .005 }));
  for (const s of [-1, 1]) { c.add(tm(new THREE.ConeGeometry(.03, .06, 4), toon(cor), { pos: [s * .045, .34, -.18], out: .003 })); c.add(sph(.012, '#1E1E22', s * .03, .28, -.245, { seg: 6 })); }
  for (const [x, z] of [[-.04, -.1], [.04, -.1], [-.04, .1], [.04, .1]]) c.add(cyl(.016, .016, .12, cor, x, .06, z, { seg: 6 }));
  const rabo = cyl(.012, .012, .25, cor, 0, .25, .2, { rot: [-.6, 0, 0], seg: 6 }); c.add(rabo); g.corpo = c; g.rabo = rabo; return g;
}

// ============================================================= DIA 2: QUARTO DA BIA, HEMOCENTRO
/** Quarto rosa da Bia: cama (cabeceira em z = -1.6), pôster de anatomia, cadeira com o jaleco, mochila roxa, janela de manhã. */
export function quartoBia(c, o = {}) {
  luzToon(c, { r: 7, pos: [3, 5, 2], ki: 1.0, hemi: 1.1, sky: '#FFE8F0', key: '#FFE2E8' }); c.add(new THREE.AmbientLight('#FFE8F0', .45));
  const g = new THREE.Group(); c.add(g); const W = 4, D = 3.6, H = 2.7; caixaSala(g, W, D, H, ['madeira', '#D8B898', '#C8A888'], '#F6C6D6', { frente: false, rodape: '#E8A0B8' });
  const cama = M.cama(1.0, '#C86AA8', '#F4F1EA'); at(cama, -.7, 0, -.75); g.add(cama);
  const pos = placa(.62, .85, (x, w, h) => { x.fillStyle = '#FBF6EE'; x.fillRect(0, 0, w, h); BLOCO(x, 'ANATOMIA HUMANA', w / 2, h * .06, w * .07, '#8A2A3A');
    x.strokeStyle = '#8A2A3A'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h * .17, w * .08, 0, 7); x.stroke(); x.beginPath(); x.moveTo(w / 2, h * .25); x.lineTo(w / 2, h * .62); x.moveTo(w * .3, h * .33); x.lineTo(w * .7, h * .33); x.moveTo(w * .3, h * .33); x.lineTo(w * .24, h * .55); x.moveTo(w * .7, h * .33); x.lineTo(w * .76, h * .55); x.moveTo(w / 2, h * .62); x.lineTo(w * .38, h * .92); x.moveTo(w / 2, h * .62); x.lineTo(w * .62, h * .92); x.stroke();
    x.fillStyle = '#D8202A'; x.beginPath(); x.moveTo(w * .53, h * .38); x.bezierCurveTo(w * .62, h * .32, w * .62, h * .46, w * .53, h * .48); x.bezierCurveTo(w * .44, h * .46, w * .44, h * .32, w * .53, h * .38); x.fill(); x.strokeStyle = 'rgba(60,110,200,.7)'; x.lineWidth = 2; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(w / 2, h * (.35 + i * .03)); x.lineTo(w * (.3 + i * .05), h * (.6 + i * .02)); x.stroke(); } });
  at(pos, .7, 1.65, -D / 2 + .02); g.add(pos);
  const mesa = M.escrivaninha(1.0, '#F4F1EA', false, 2); at(mesa, 1.35, 0, -1.4); g.add(mesa);
  const cad = M.cadeira('#E8E4F0'); at(cad, 1.35, 0, -.75, Math.PI); g.add(cad);
  const jal = new THREE.Group(); at(jal, 1.35, 0, -.55, Math.PI); g.add(jal); jal.add(rb(.5, .7, .07, '#F8F8FA', 0, .85, -.2, { out: .006, r: .04, rot: [-.12, 0, 0] })); const bord = placa(.42, .1, (x, w, h) => { x.fillStyle = '#F8F8FA'; x.fillRect(0, 0, w, h); BLOCO(x, 'ESTAGIÁRIA', w / 2, h / 2, h * .62, '#7A3AB8', 800); }); bord.position.set(.0, 1.05, -.25); bord.rotation.set(-.12, Math.PI, 0); jal.add(bord);
  const moch = rb(.32, .42, .18, '#7A3AB8', 1.85, .21, -.6, { out: .008, r: .06 }); g.add(moch);
  const cri = M.criado('#F4F1EA', true); at(cri, -1.55, 0, -1.55); g.add(cri);
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.0), new THREE.MeshBasicMaterial({ color: '#FFE4EE', toneMapped: false })); jan.position.set(-W / 2 + .02, 1.55, .5); jan.rotation.y = Math.PI / 2; g.add(jan); g.add(rb(.05, 1.4, .45, '#F2A0C0', -W / 2 + .1, 1.45, 1.15, { out: .006 }));
  const sol = new THREE.SpotLight('#FFD8E4', 7, 8, .6, .5, 1.1); sol.position.set(-W / 2 - 1.2, 2.5, .6); sol.target.position.set(0, 0, -.5); c.add(sol, sol.target);
  for (let i = 0; i < 9; i++) { const s = sprite(['#FF8AC8', '#FFD0E4', '#C8A0FF'][i % 3], .06, .9); s.position.set(-1.6 + i * .2, 2.2 + Math.sin(i) * .05, -D / 2 + .05); g.add(s); } // varal de luzinhas
  return { g, cama: { x: -.7, z: -.75, y: .56 }, cadeira: cad, W, D };
}
/** Recepção do HEMOCENTRO (paredes brancas com faixa vermelha). Balcão em z = -1 (atendente atrás), cartaz de LED no fundo,
 *  cadeiras de plástico de espera na frente. o.cheio: lotado (dia 7). Devolve { led(t, on), balcao, dom, cadeiras: [...] }. */
export function hemocentro(c, o = {}) {
  luzToon(c, { r: 10, pos: [3, 8, 5], ki: .7, hemi: .9, sky: '#FFF0F2', key: '#FFF6F4' }); c.add(new THREE.AmbientLight('#FFF0F0', .3));
  const g = new THREE.Group(); c.add(g); const W = 9, D = 8, H = 3.1; caixaSala(g, W, D, H, ['ceramica', '#F2EEEA', '#E2DCD6'], '#F6F2F0', { frente: false, rodape: '#C8202A', ladrilho: 1 });
  for (const [w, x, z, ry] of [[W, 0, -D / 2 + .01, 0], [D, -W / 2 + .01, 0, Math.PI / 2], [D, W / 2 - .01, 0, -Math.PI / 2]]) g.add(plano(w, .25, toon('#D8202A'), x, 1.1, z, 0, ry));
  // logo
  const logo = placa(3.2, .8, (x, w, h) => { x.fillStyle = '#F6F2F0'; x.fillRect(0, 0, w, h); x.fillStyle = '#D8202A'; x.beginPath(); x.moveTo(h * .5, h * .08); x.quadraticCurveTo(h * .9, h * .58, h * .5, h * .92); x.quadraticCurveTo(h * .1, h * .58, h * .5, h * .08); x.fill(); x.fillStyle = '#FFFFFF'; x.fillRect(h * .44, h * .45, h * .12, h * .34); x.fillRect(h * .33, h * .56, h * .34, h * .12); BLOCO(x, 'HEMOCENTRO', w * .6, h * .5, h * .5, '#C8202A'); });
  at(logo, -2.2, 2.45, -D / 2 + .02); g.add(logo);
  // cartaz de LED vermelho (pisca)
  const led = tela(2.2, .9, 768); at(led, 2.0, 2.0, -D / 2 + .04); g.add(led); g.add(rb(2.36, 1.06, .06, '#1A1A1E', 2.0, 2.0, -D / 2 + .01, { out: .006 }));
  const ledL = new THREE.PointLight('#FF2A2A', 0, 4, 1.5); ledL.position.set(2.0, 2.0, -D / 2 + .8); c.add(ledL);
  const ledSet = (t, on = 1) => { const p = on && (Math.floor(t * 2.4) % 2 === 0); led.paint(p ? 'a' : 'b', (x, w, h) => { x.fillStyle = '#140404'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,40,40,.08)'; for (let i = 0; i < w; i += 8) for (let j = 0; j < h; j += 8) x.fillRect(i, j, 5, 5);
    const cc = p ? '#FF3030' : '#7A1010'; x.shadowColor = cc; x.shadowBlur = p ? 24 : 0; BLOCO(x, 'ESTOQUE CRÍTICO', w / 2, h * .34, h * .24, cc, 900); BLOCO(x, 'SANGUE O NEGATIVO', w / 2, h * .7, h * .2, cc, 900); }); ledL.intensity = p ? 4 : .3; };
  ledSet(0);
  // balcão
  const bal = new THREE.Group(); bal.position.set(0, 0, -1.2); g.add(bal); bal.add(rb(3.2, 1.05, .6, '#F4F1EA', 0, .525, 0, { out: .01 })); bal.add(bx(3.3, .05, .7, '#C8202A', 0, 1.075, 0)); bal.add(bx(3.2, .25, .02, '#D8202A', 0, .7, .31));
  const mon = rb(.45, .32, .04, '#2A2E34', -.8, 1.3, -.15); bal.add(mon); bal.add(cyl(.02, .02, .14, '#2A2E34', -.8, 1.15, -.15));
  bal.add(rb(.2, .06, .14, '#2A2E34', .9, 1.13, -.05)); // telefone
  const caneta = cyl(.005, .005, .14, '#2E5AA8', .25, 1.106, .14, { rot: [0, 0, Math.PI / 2], seg: 6 }); bal.add(caneta);
  const dom = domino(1, 4, 2); dom.rotation.set(-Math.PI / 2, 0, .4); dom.position.set(.42, 1.108, .12); bal.add(dom);
  const ped = rb(.14, .02, .1, '#F4F1EA', -.2, 1.11, .1); bal.add(ped);
  // cadeiras de espera (3 fileiras)
  const cadeiras = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const k = cadeiraPlastico('#F4F1EA'); const x = -2.6 + i * .62 + (i > 2 ? .8 : 0), z = 1.4 + r * 1.2; at(k, x, 0, z, Math.PI); g.add(k); cadeiras.push({ x, z, k }); }
  const vaso = M.planta(1.1, 3); at(vaso, -4, 0, -3.4); g.add(vaso);
  const porta = new THREE.Group(); at(porta, -W / 2 + .03, 0, -2.4, Math.PI / 2); g.add(porta); porta.add(rb(1.0, 2.1, .05, '#E8E4DC', 0, 1.05, 0, { out: .006 })); const pp = placa(.6, .16, (x, w, h) => { x.fillStyle = '#2E6FB8'; x.fillRect(0, 0, w, h); BLOCO(x, 'TRIAGEM', w / 2, h / 2, h * .6, '#FFF'); }); pp.position.set(0, 2.25, .03); porta.add(pp);
  const cart = placa(.6, .85, (x, w, h) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); x.fillStyle = '#D8202A'; x.fillRect(0, 0, w, h * .55); BLOCO(x, 'DOE', w / 2, h * .2, h * .16, '#FFF'); BLOCO(x, 'SANGUE', w / 2, h * .38, h * .12, '#FFF'); BLOCO(x, 'SALVE', w / 2, h * .7, h * .1, '#D8202A'); BLOCO(x, 'VIDAS', w / 2, h * .84, h * .1, '#D8202A'); });
  at(cart, W / 2 - .02, 1.7, 1, -Math.PI / 2); g.add(cart);
  for (let i = 0; i < 4; i++) { const l = new THREE.PointLight('#FFF6F4', 1.4, 7, 1.6); l.position.set(-2.5 + i * 1.7, 2.8, 0); c.add(l); g.add(bx(1.2, .04, .2, '#FFFFFF', -2.5 + i * 1.7, H - .02, 0)); }
  return { g, led: ledSet, balcao: bal, dom, caneta, cadeiras, porta, W, D };
}

// ============================================================= DIA 3: QUARTO DO RAFA
/** Quarto escuro do Rafa: colchão no chão (cabeça em z = -1.25), pôster de time genérico, saco de pancada (balança com sacoAnda),
 *  espelho de corpo inteiro na parede da direita, calendário com 2 turnos, porta-retrato rasgado, uniforme do lava-jato e galochas. */
export function quartoRafa(c, o = {}) {
  const dia = o.manha !== false;
  luzToon(c, { r: 7, pos: [-3, 5, 2], ki: dia ? .6 : .2, hemi: dia ? .55 : .3, sky: '#9AAAD0', key: '#B8C8F0' }); c.add(new THREE.AmbientLight('#8A9AC8', dia ? .32 : .2));
  const g = new THREE.Group(); c.add(g); const W = 3.8, D = 3.6, H = 2.6; caixaSala(g, W, D, H, ['ceramica', '#7A808C', '#6A707C'], '#6A7488', { frente: false, rodape: '#3A4050' });
  const col = new THREE.Group(); at(col, -.8, 0, -.4); g.add(col); col.add(rb(1.0, .18, 2.0, '#5A6478', 0, .09, 0, { out: .01, r: .05 })); col.add(rb(.96, .06, 1.3, '#3A4458', 0, .2, .3, { out: .008, r: .03 })); col.add(rb(.6, .12, .32, '#C8CCD4', 0, .24, -.78, { out: .008, r: .05 }));
  const pos = placa(.6, .84, (x, w, h) => { x.fillStyle = '#1E3A6A'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#1E3A6A' : '#F4F1EA'; x.fillRect(i * w / 5, h * .25, w / 5, h * .45); } x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc(w / 2, h * .48, w * .14, 0, 7); x.fill(); x.fillStyle = '#1E1E24'; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; x.beginPath(); x.arc(w / 2 + Math.cos(a) * w * .08, h * .48 + Math.sin(a) * w * .08, w * .03, 0, 7); x.fill(); } BLOCO(x, 'CAMPEÃO', w / 2, h * .13, w * .13, '#F2C230'); BLOCO(x, 'VAI, TIME!', w / 2, h * .85, w * .1, '#F4F1EA'); });
  at(pos, -.6, 1.7, -D / 2 + .02); g.add(pos);
  const saco = new THREE.Group(); saco.position.set(1.3, H, -1.0); g.add(saco); saco.add(cyl(.006, .006, .5, '#8A8A90', 0, -.25, 0, { seg: 4 })); saco.add(cyl(.17, .17, .9, '#8A2020', 0, -.95, 0, { seg: 16, out: .008 })); saco.add(cyl(.175, .175, .06, '#1E1E24', 0, -.55, 0, { seg: 16 }));
  const sacoAnda = (t, f = 1) => { saco.rotation.z = Math.sin(t * 2.2) * .12 * f; saco.rotation.x = Math.sin(t * 1.7 + 1) * .05 * f; };
  const esp = espelho(.55, 1.45, { moldura: '#2A2A30' }); esp.position.set(W / 2 - .03, 1.08, .55); esp.rotation.y = -Math.PI / 2; g.add(esp);
  const cal = placa(.42, .5, (x, w, h) => { x.fillStyle = '#F4F1EA'; x.fillRect(0, 0, w, h); x.fillStyle = '#C8302A'; x.fillRect(0, 0, w, h * .14); BLOCO(x, 'MAIO', w / 2, h * .07, h * .1, '#FFF'); for (let i = 0; i < 28; i++) { const cx = (i % 7) * w / 7, cy = h * .16 + Math.floor(i / 7) * h * .2; x.strokeStyle = '#B8B4AC'; x.lineWidth = 1; x.strokeRect(cx, cy, w / 7, h * .2); txt(x, String(i + 1), cx + 6, cy + 10, 10, '#5A5A60', 700, 'left'); txt(x, '6–14', cx + w / 14, cy + h * .09, 10, '#2E5AA8', 400, 'center', 'Caveat'); txt(x, '18–23', cx + w / 14, cy + h * .155, 10, '#C8302A', 400, 'center', 'Caveat'); } });
  at(cal, -W / 2 + .02, 1.6, -.6, Math.PI / 2); g.add(cal);
  const est = M.criado('#4A4E58', false); at(est, -1.6, 0, -1.55); g.add(est);
  const foto = new THREE.Group(); at(foto, -1.6, .55, -1.58, .25); g.add(foto); foto.add(rb(.22, .27, .02, '#2A2A30', 0, .135, 0, { out: .004, rot: [-.15, 0, 0] }));
  const fp = placa(.18, .22, (x, w, h) => { x.fillStyle = '#8EC8EC'; x.fillRect(0, 0, w, h); x.fillStyle = '#6FA866'; x.fillRect(0, h * .7, w, h * .3); const pes = (cx, s, cor) => { x.fillStyle = '#C98A5A'; x.beginPath(); x.arc(cx, h * .35, s * .45, 0, 7); x.fill(); x.fillStyle = cor; x.fillRect(cx - s * .5, h * .45, s, h * .4); }; pes(w * .3, w * .22, '#C84E8A'); pes(w * .52, w * .14, '#1E1E24');
    x.fillStyle = '#2A2A30'; x.beginPath(); x.moveTo(w * .66, 0); x.lineTo(w * .72, h * .2); x.lineTo(w * .64, h * .4); x.lineTo(w * .74, h * .6); x.lineTo(w * .66, h * .8); x.lineTo(w * .72, h); x.lineTo(w, h); x.lineTo(w, 0); x.fill(); }); fp.position.set(0, .135, .012); fp.rotation.x = -.15; foto.add(fp);
  const uni = new THREE.Group(); at(uni, W / 2 - .05, 0, -1.55, -Math.PI / 2); g.add(uni); uni.add(rb(.5, .66, .05, '#2E8AC8', 0, 1.45, 0, { out: .006, r: .04 })); const ul = placa(.3, .08, (x, w, h) => { x.fillStyle = '#2E8AC8'; x.fillRect(0, 0, w, h); BLOCO(x, 'LAVA-JATO', w / 2, h / 2, h * .6, '#F2C230'); }); ul.position.set(0, 1.55, .03); uni.add(ul);
  for (let i = 0; i < 6; i++) uni.add(sph(.012, '#A8D8F8', -.18 + i * .07, 1.12 - (i % 3) * .03, .03, { seg: 6 })); // pingos (molhado)
  for (const s of [-1, 1]) { g.add(cyl(.06, .07, .36, '#F2C230', W / 2 - .2, .18, -1.2 + s * .09, { seg: 10, out: .005 })); g.add(rb(.12, .07, .22, '#F2C230', W / 2 - .2, .035, -1.14 + s * .09, { out: .004 })); }
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshBasicMaterial({ color: dia ? '#8A9AC0' : '#1A2040', toneMapped: false })); jan.position.set(-W / 2 + .02, 1.6, .9); jan.rotation.y = Math.PI / 2; g.add(jan);
  const fria = new THREE.SpotLight('#9AB0F0', dia ? 10 : 3, 8, .6, .6, 1.2); fria.position.set(-W / 2 - 1, 2.4, .9); fria.target.position.set(.5, .3, 0); c.add(fria, fria.target);
  const cel = celularTC(); cel.rotation.x = -Math.PI / 2; cel.position.set(-1.6, .555, -1.45); g.add(cel);
  return { g, colchao: { x: -.8, z: -.4, y: .2 }, esp, sacoAnda, saco, celular: cel, foto, W, D };
}

// ============================================================= DIA 3/4: COZINHA DA DONA SÔNIA
/** Cozinha amarela: mesa no centro (tampo y=.76, em (0, 0)), geladeira à esquerda (porta abre com abreGel(k)) com ímã de dominó,
 *  micro-ondas com vidro que reflete (esp), janela da manhã, porta da rua à direita (abrePorta(k)). o.frio = noite fria (dia 3). */
export function cozinhaSonia(c, o = {}) {
  const frio = !!o.frio;
  luzToon(c, { r: 8, pos: [3, 5, 3], ki: frio ? .5 : 1.15, hemi: frio ? .5 : 1.1, sky: frio ? '#9AAAD0' : '#FFF0C0', key: frio ? '#B0C0E8' : '#FFE8A0' }); c.add(new THREE.AmbientLight(frio ? '#8A9AC8' : '#FFF0C8', frio ? .3 : .42));
  const g = new THREE.Group(); c.add(g); const W = 4.6, D = 4, H = 2.7; caixaSala(g, W, D, H, ['ceramica', '#E8DCC0', '#D8CCA8'], frio ? '#C8C0A0' : '#F8DC88', { frente: false, rodape: '#B8984A' });
  g.add(plano(W, 1.3, toonTex(rep(azulejo('#F4F1EA', '#F2E2A8', '#E8B83A'), 8, 2)), 0, 1.35, -D / 2 + .01));
  const pia = M.bancadaPia(1.8, '#F4F1EA'); at(pia, .5, 0, -D / 2 + .32); g.add(pia); const fog = M.fogao(); at(fog, 1.75, 0, -D / 2 + .33); g.add(fog); const arm = M.armarioAereo(1.8); at(arm, .5, 1.85, -D / 2 + .2); g.add(arm);
  // micro-ondas com vidro-espelho
  const mic = new THREE.Group(); at(mic, -.15, 1.0, -D / 2 + .3); g.add(mic); mic.add(rb(.52, .32, .38, '#F4F1EA', 0, .16, 0, { out: .008 })); const mesp = espelho(.3, .2, { moldura: false, cor: '#4A4E58', res: 512 }); mesp.position.set(-.06, .16, .192); mic.add(mesp); const md = relogioDig(.08, .03, '#3AFF6A'); md.position.set(.18, .22, .19); md.scale.setScalar(.8); mic.add(md); md.set('06:30', '#3AFF6A');
  // geladeira com porta que abre
  const gel = new THREE.Group(); at(gel, -1.85, 0, -D / 2 + .4); g.add(gel); gel.add(rb(.72, 1.8, .66, '#F4F1EA', 0, .9, 0, { out: .012, r: .04 }));
  const dentro = new THREE.Group(); gel.add(dentro); dentro.add(bx(.64, 1.0, .02, '#F8FAFC', 0, .65, -.3)); for (const y of [.5, .85]) dentro.add(bx(.64, .015, .55, '#DDE6EE', 0, y, -.02));
  dentro.add(cyl(.035, .035, .26, '#BFE3F7', -.15, .64, 0, { seg: 10 })); dentro.add(cyl(.012, .012, .04, '#2E6FB8', -.15, .79, 0, { seg: 8 })); dentro.add(cyl(.06, .06, .05, '#F2E6A0', .12, .53, .02, { seg: 14 })); dentro.add(cyl(.062, .062, .012, '#E8C83A', .12, .56, .02, { seg: 14 }));
  const luzG = new THREE.PointLight('#F4FAFF', 0, 1.6, 2); luzG.position.set(0, .8, .2); gel.add(luzG);
  const pg = new THREE.Group(); pg.position.set(.36, 0, .34); gel.add(pg); pg.add(rb(.72, 1.78, .06, '#F8F6F0', -.36, .9, .02, { out: .01, r: .03 })); pg.add(bx(.03, .4, .04, '#C9CED6', -.66, 1.1, .07));
  const dm = domino(1.3, 1, 2); dm.position.set(-.3, 1.35, .053); dm.rotation.z = .3; pg.add(dm); const ima2 = rb(.08, .06, .01, '#E8463A', -.48, 1.2, .055); pg.add(ima2); const ima3 = rb(.06, .06, .01, '#3EA6FF', -.15, 1.05, .055); pg.add(ima3);
  const bilh = placa(.12, .16, (x, w, h) => { x.fillStyle = '#FFF6A0'; x.fillRect(0, 0, w, h); txt(x, 'luz', w * .1, h * .25, h * .14, '#2A2A30', 400, 'left', 'Caveat'); txt(x, 'água', w * .1, h * .45, h * .14, '#2A2A30', 400, 'left', 'Caveat'); txt(x, 'gás', w * .1, h * .65, h * .14, '#C8302A', 400, 'left', 'Caveat'); }); bilh.position.set(-.5, 1.48, .052); pg.add(bilh);
  const abreGel = (k) => { pg.rotation.y = -k * 1.9; luzG.intensity = k * 4; };
  // mesa e cadeiras
  const mesa = new THREE.Group(); g.add(mesa); mesa.add(rb(1.3, .05, .85, '#C8964A', 0, .75, 0, { out: .01 })); for (const [x, z] of [[-.58, -.36], [.58, -.36], [-.58, .36], [.58, .36]]) mesa.add(bx(.05, .73, .05, '#9A6A30', x, .365, z));
  mesa.add(placa(1.2, .78, (x, w, h) => { x.fillStyle = '#F4E8D0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#E8A040'; x.lineWidth = 4; for (let i = 0; i < w; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j < h; j += 40) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); } }));
  mesa.children.at(-1).rotation.x = -Math.PI / 2; mesa.children.at(-1).position.y = .777;
  const cads = [[-.95, 0, Math.PI / 2], [.95, 0, -Math.PI / 2], [0, .75, Math.PI]].map(([x, z, ry]) => { const k = M.cadeira('#9A6A30'); at(k, x, 0, z, ry); g.add(k); return { x, z, ry, k }; });
  // janela da manhã
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .9), new THREE.MeshBasicMaterial({ map: cv(256, 200, (x, w, h) => { const gg = x.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, frio ? '#1A2244' : '#F8C860'); gg.addColorStop(1, frio ? '#3A4470' : '#FFE4A0'); x.fillStyle = gg; x.fillRect(0, 0, w, h); if (!frio) { x.fillStyle = '#FFF8D8'; x.beginPath(); x.arc(60, 70, 28, 0, 7); x.fill(); } }), toneMapped: false }));
  jan.position.set(.5, 1.6, -D / 2 + .015); g.add(jan); g.add(bx(1.2, .05, .06, '#F4F1EA', .5, 1.13, -D / 2 + .03));
  if (!frio) { const sol = new THREE.SpotLight('#FFD870', 5, 9, .55, .5, 1.1); sol.position.set(.8, 3.2, -D / 2 - 1.6); sol.target.position.set(0, .4, .6); sol.castShadow = true; c.add(sol, sol.target); }
  else { const l = new THREE.PointLight('#C8D8FF', 2.2, 5, 1.6); l.position.set(0, 2.3, 0); c.add(l); }
  // porta da rua (direita) com maçaneta
  const porta = new THREE.Group(); at(porta, W / 2 - .03, 0, .9, -Math.PI / 2); g.add(porta); const pf = new THREE.Group(); pf.position.x = -.45; porta.add(pf); pf.add(rb(.9, 2.08, .05, '#8A5A36', .45, 1.04, 0, { out: .006 })); pf.add(sph(.035, '#D8C060', .82, 1.0, .05));
  porta.add(bx(1.02, .06, .08, '#6A4426', 0, 2.1, 0)); const fora = new THREE.Mesh(new THREE.PlaneGeometry(.9, 2.05), new THREE.MeshBasicMaterial({ color: '#FFF4D0', toneMapped: false })); fora.position.set(0, 1.03, -.06); fora.rotation.y = Math.PI; porta.add(fora);
  const abrePorta = (k) => { pf.rotation.y = k * 1.4; };
  const l2 = new THREE.PointLight('#FFE8B0', frio ? 0 : 2.4, 6, 1.6); l2.position.set(0, 2.3, .3); c.add(l2);
  return { g, mesa: { y: .777 }, cadeiras: cads, abreGel, gel, abrePorta, porta, micro: mesp, relMicro: md, W, D };
}

// ============================================================= DIA 3: ESCOLA
/** Sala de aula com a carteira do Rafa (dominó desenhado à caneta) e a carteira vazia do Guilherme ("GUILHERME" riscado).
 *  Devolve S (de salaAula) + { rafa: {x,z}, gui: {x,z} }. */
export function salaTC(c) {
  const S = salaAula(c, { giz: (x) => { x.fillStyle = '#F4F1EA'; x.font = '600 52px Caveat'; x.fillText('Biologia — Sistema Circulatório', 40, 80); x.font = '600 44px Caveat'; x.fillText('• coração  • veias  • sangue: A, B, AB, O', 60, 170); x.fillText('Chamada: ✓', 60, 250); } });
  const cR = S.carteiras[7], cG = S.carteiras[8]; // fileira 2 (z=-.1): x = .0 e 1.2
  const dec = (ct, draw) => { const m = placa(.56, .4, draw, false, 512); m.material.transparent = true; m.rotation.x = -Math.PI / 2; m.position.set(0, .742, 0); ct.add(m); return m; };
  dec(cR, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(30,50,140,.85)'; x.lineWidth = 3; x.strokeRect(w * .72, h * .2, w * .12, h * .5); x.beginPath(); x.moveTo(w * .72, h * .45); x.lineTo(w * .84, h * .45); x.stroke(); x.fillStyle = 'rgba(30,50,140,.85)'; for (const [a, b] of [[.75, .26], [.81, .38], [.78, .32], [.78, .58]]) { x.beginPath(); x.arc(w * a, h * b, 3, 0, 7); x.fill(); } txt(x, 'R.', w * .2, h * .7, h * .14, 'rgba(30,50,140,.6)', 400, 'left', 'Caveat'); });
  dec(cG, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(80,50,30,.75)'; x.lineWidth = 2; txt(x, 'GUILHERME', w * .5, h * .55, h * .14, 'rgba(90,60,35,.75)', 900); x.beginPath(); x.moveTo(w * .2, h * .5); x.lineTo(w * .8, h * .62); x.moveTo(w * .22, h * .6); x.lineTo(w * .78, h * .48); x.stroke(); });
  return { ...S, rafa: { x: cR.position.x, z: cR.position.z }, gui: { x: cG.position.x, z: cG.position.z } };
}
/** Corredor da escola com armários (lado esquerdo). */
export function corredorEscola(c) {
  const S = corredor(c);
  for (let i = 0; i < 14; i++) { const z = 2 - i * .7; const a = new THREE.Group(); a.position.set(-S.W / 2 + .22, 0, z); S.g.add(a); a.add(rb(.4, 1.85, .66, ['#3E6FB8', '#3A64A8'][i % 2], 0, .925, 0, { out: .008 })); for (const y of [1.55, 1.48, 1.41]) a.add(bx(.01, .015, .4, '#1E2A40', .205, y, 0)); a.add(bx(.01, .1, .03, '#C9CED6', .205, 1.0, .22)); }
  return S;
}

// ============================================================= DIA 5: SALA DE DESCANSO / CASA DA HELENA
/** Sala de descanso verde: beliche (cama de baixo y .45, em x=-1, z=-.6), mesinha com prancheta + dominó, alto-falante no teto, luz que pisca. */
export function descanso(c) {
  luzToon(c, { r: 7, pos: [2, 5, 3], ki: .65, hemi: .8, sky: '#D8F4E0', key: '#E0FFE8' }); c.add(new THREE.AmbientLight('#C8E8D0', .35));
  const g = new THREE.Group(); c.add(g); const W = 3.8, D = 3.6, H = 2.7; caixaSala(g, W, D, H, ['ceramica', '#C8D8CC', '#B8C8BC'], '#B8DCC4', { frente: false, rodape: '#5A8A6A' });
  const bel = new THREE.Group(); at(bel, -1.05, 0, -.75); g.add(bel); for (const [x, z] of [[-.45, -.98], [.45, -.98], [-.45, .98], [.45, .98]]) bel.add(bx(.05, 1.9, .05, '#8A9AA0', x, .95, z));
  for (const y of [.35, 1.35]) { bel.add(rb(.95, .08, 2.0, '#8A9AA0', 0, y, 0, { out: .008 })); bel.add(rb(.88, .12, 1.92, '#E8F0EC', 0, y + .1, 0, { r: .04 })); bel.add(rb(.5, .1, .3, '#FFFFFF', 0, y + .21, -.75, { r: .04 })); }
  bel.add(rb(.9, .05, 1.2, '#3E8A6A', 0, .51, .3, { r: .02 }));
  const mesa = new THREE.Group(); at(mesa, .1, 0, -1.3); g.add(mesa); mesa.add(rb(.5, .04, .4, '#E8E4DC', 0, .58, 0, { out: .006 })); mesa.add(bx(.04, .56, .04, '#8A9AA0', 0, .28, 0)); mesa.add(cyl(.18, .18, .02, '#8A9AA0', 0, .01, 0, { seg: 12 }));
  const pr = prancheta((x, w, h) => drawLista(x, w, h, 0, 0)); pr.position.set(0, .6, .02); pr.rotation.y = .25; mesa.add(pr);
  const dm = domino(1, 5, 1); dm.rotation.set(-Math.PI / 2, 0, -.5); dm.position.set(-.04, .6 + .021, -.07); mesa.add(dm);
  const copo = cyl(.035, .03, .1, '#F4F1EA', .17, .65, -.12, { seg: 10, out: .003 }); mesa.add(copo);
  const cel = celularTC({ espelho: true }); cel.rotation.x = -Math.PI / 2; cel.position.set(-.16, .602, .1); cel.rotation.z = .3; mesa.add(cel);
  const fal = new THREE.Group(); at(fal, .8, H - .03, .2); g.add(fal); fal.add(cyl(.18, .18, .05, '#E8ECEE', 0, 0, 0, { seg: 18, out: .005 })); for (let i = 0; i < 4; i++) fal.add(tm(new THREE.TorusGeometry(.04 + i * .035, .006, 6, 18), '#8A9AA0', { pos: [0, -.03, 0], rot: [Math.PI / 2, 0, 0] }));
  const lm = []; for (const z of [-.5, .8]) { const m = bx(1.0, .04, .2, '#FFFFFF', .4, H - .02, z); m.material = toon('#FFFFFF', { emissive: '#E8FFF0', emissiveIntensity: .9 }); g.add(m); const l = new THREE.PointLight('#E0FFE8', 2.6, 6, 1.6); l.position.set(.4, 2.4, z); c.add(l); lm.push([m, l]); }
  const pisca = (t) => lm.forEach(([m, l], i) => { const on = i === 0 ? (Math.sin(t * 31) > -.3 || Math.sin(t * 4.7) > .4) : true; m.material.emissiveIntensity = on ? .9 : .08; l.intensity = on ? 2.6 : .3; });
  const armario = M.guardaRoupa(1.0, 2.0, '#9AB0A4'); armario.position.set(1.4, 0, -1.4); g.add(armario);
  const jal = rb(.5, .7, .06, '#3E9A72', 1.8, 1.4, .2, { out: .006, r: .04 }); jal.rotation.y = -Math.PI / 2; g.add(jal);
  return { g, cama: { x: -1.05, z: -.75, y: .55 }, mesa, prancheta: pr, dominoMesa: dm, celular: cel, pisca, falante: fal, W, D };
}
/** Quarto da casa da Helena com janela (céu de dia → tarde → noite com ceu(k)). Cama em x=0, z=-.7. */
export function quartoHelena(c) {
  luzToon(c, { r: 7, pos: [2, 5, 3], ki: .8, hemi: .9, sky: '#E8F0F8' }); const amb = new THREE.AmbientLight('#E0E8F0', .4); c.add(amb);
  const g = new THREE.Group(); c.add(g); const W = 4, D = 3.6, H = 2.7; caixaSala(g, W, D, H, ['madeira', '#B89878', '#A88868'], '#DCE6E0', { frente: false, rodape: '#7A8A80' });
  const cama = M.cama(1.4, '#8AA8C8', '#8A6A4A'); at(cama, 0, 0, -.8); g.add(cama);
  const cri = M.criado('#8A6A4A', true); at(cri, -1.05, 0, -1.6); g.add(cri);
  const jan = tela(1.3, 1.1, 256); jan.position.set(1.2, 1.6, -D / 2 + .02); g.add(jan); g.add(rb(1.42, 1.22, .04, '#F4F1EA', 1.2, 1.6, -D / 2 + .01, { out: .006 }));
  const sol = new THREE.SpotLight('#FFE8C0', 10, 8, .6, .6, 1.2); sol.position.set(1.4, 2.8, -D / 2 - 1.2); sol.target.position.set(0, .4, 0); c.add(sol, sol.target);
  const ceu = (k) => { const cores = [['#8EC8F0', '#D8F0FF'], ['#F4A060', '#FFD8A0'], ['#0E1430', '#2A3460']]; const i = Math.min(1.999, k * 2), a = Math.floor(i), f = i - a; const mixc = (p, q) => '#' + new THREE.Color(p).lerp(new THREE.Color(q), f).getHexString();
    jan.paint(Math.round(k * 60), (x, w, h) => { const gg = x.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, mixc(cores[a][0], cores[a + 1][0])); gg.addColorStop(1, mixc(cores[a][1], cores[a + 1][1])); x.fillStyle = gg; x.fillRect(0, 0, w, h); const sx = w * (.15 + k * .9), sy = h * (.2 + Math.sin(k * 3) * .1 + k * .6); x.fillStyle = k < .66 ? '#FFF2C0' : '#F4F0D8'; x.beginPath(); x.arc(k < .66 ? sx : w * .7, k < .66 ? sy : h * .25, 16, 0, 7); x.fill(); x.fillStyle = '#2A3A4A'; for (let i = 0; i < 6; i++) x.fillRect(i * 46, h - 40 - (i % 3) * 18, 40, 60); });
    const luz = k < .5 ? 1 : k < .75 ? 1 - (k - .5) * 3 : .25; sol.intensity = 10 * luz; sol.color.set(k < .4 ? '#FFE8C0' : '#FF9A50'); amb.intensity = .15 + .3 * luz; };
  ceu(0);
  return { g, cama: { x: 0, z: -.8, y: .56 }, ceu, W, D };
}

// ============================================================= DIA 6/7: QUARTO DO LEITO 7
/** Quarto do leito 7: cama hospitalar (cabeceira em z = -2.2, colchão y .72, em x = -.3), monitor à esquerda da cabeceira, mesinha com o dominó,
 *  cadeira de plástico à direita, plaquinha no pé da cama, janela no fundo à direita (o.noite: vidro que reflete), porta aberta para o corredor
 *  à direita (x = 2.5), relógio de parede, álcool em gel, soro. Devolve { mon, rel, jan, esp, porta, ... }. */
export function leito7(c, o = {}) {
  const noite = !!o.noite, dourado = !!o.dourado;
  luzToon(c, { r: 9, pos: [3, 7, 4], ki: dourado ? 1.1 : noite ? .45 : .8, hemi: dourado ? 1.0 : noite ? .45 : 1.0, sky: dourado ? '#FFE8C0' : '#E8F2FF', key: dourado ? '#FFD8A0' : '#F0F6FF' }); c.add(new THREE.AmbientLight(dourado ? '#FFE8C8' : '#E0ECF8', noite ? .28 : .42));
  const g = new THREE.Group(); c.add(g); const W = 5.2, D = 5, H = 2.9;
  g.add(plano(W, D, toonTex(rep(pisoTex('ceramica', '#E8ECEE', '#D6DCE0'), 5, 5)), 0, 0, 0, -Math.PI / 2)); const pm = toonTex(rep(reboco('#EEF2F4'), 3, 2));
  g.add(plano(W, H, pm, 0, H / 2, -D / 2)); g.add(plano(D, H, pm, -W / 2, H / 2, 0, 0, Math.PI / 2));
  g.add(plano(3.2, H, pm, W / 2, H / 2, -.9, 0, -Math.PI / 2)); // parede direita até a porta
  g.add(plano(.8, H, pm, W / 2, H / 2, 2.1, 0, -Math.PI / 2)); g.add(plano(1.0, H - 2.15, pm, W / 2, 2.15 + (H - 2.15) / 2, 1.2, 0, -Math.PI / 2));
  g.add(plano(W, D, toon('#F4F6F8'), 0, H, 0, Math.PI / 2)); for (const [x, z, ww, dd] of [[0, -D / 2 + .01, W, .02], [-W / 2 + .01, 0, .02, D]]) g.add(bx(ww, .1, dd, '#9AA8B4', x, .05, z, { shadow: false }));
  g.add(plano(W, .2, toon('#8FC8C0'), 0, 1.0, -D / 2 + .01)); g.add(plano(D, .2, toon('#8FC8C0'), -W / 2 + .01, 1.0, 0, 0, Math.PI / 2));
  const fr = plano(W, H, pm, 0, H / 2, D / 2, 0, Math.PI); g.add(fr); // parede da frente: só se vê de dentro (reflexo)
  // cama hospitalar
  const cama = new THREE.Group(); at(cama, -.3, 0, -1.15); g.add(cama); cama.add(rb(1.0, .12, 2.1, '#C9CED6', 0, .5, 0, { out: .008 })); for (const [x, z] of [[-.42, -.95], [.42, -.95], [-.42, .95], [.42, .95]]) { cama.add(bx(.05, .45, .05, '#8A9099', x, .25, z)); cama.add(sph(.05, '#2A2A30', x, .05, z, { seg: 8 })); }
  cama.add(rb(.94, .14, 1.4, '#F8FAFC', 0, .63, .3, { r: .04 })); const enc = new THREE.Group(); enc.position.set(0, .58, -.4); enc.rotation.x = .38; cama.add(enc); enc.add(rb(.94, .14, .7, '#F8FAFC', 0, .07, -.35, { r: .04 })); enc.add(rb(.62, .14, .32, '#FFFFFF', 0, .2, -.45, { r: .06 }));
  cama.add(rb(1.04, .85, .06, '#9AA8B4', 0, .85, -1.06, { out: .008 })); cama.add(rb(1.04, .5, .06, '#9AA8B4', 0, .72, 1.06, { out: .008 }));
  cama.add(bx(.03, .2, .9, '#C9CED6', -.52, .85, .2)); // grade só do lado da parede (o lado da cadeira fica livre)
  const lenc = rb(.96, .08, 1.2, '#D8E8F4', 0, .74, .42, { out: .006, r: .03 }); cama.add(lenc);
  const plaq = placa(.42, .26, (x, w, h) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2E6FB8'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); BLOCO(x, LEITO, w / 2, h * .2, h * .15, '#2E6FB8'); BLOCO(x, GS, w / 2, h * .42, h * .14, '#1E1E24'); BLOCO(x, 'GUILHERME SILVA', w / 2, h * .62, h * .11, '#1E1E24'); BLOCO(x, '17 ANOS', w / 2, h * .8, h * .1, '#3A3A44'); }, false, 768);
  plaq.position.set(0, .8, 1.095); cama.add(plaq);
  // monitor + soro + painel de gases
  const mon = monitorCardiaco(); mon.position.set(-1.35, 1.55, -1.9); mon.rotation.y = .5; g.add(mon);
  const soro = new THREE.Group(); at(soro, .45, 0, -2.0); g.add(soro); soro.add(cyl(.015, .015, 1.9, '#C9CED6', 0, .95, 0, { seg: 8 })); soro.add(cyl(.2, .2, .03, '#8A9099', 0, .02, 0, { seg: 12 })); soro.add(bx(.25, .015, .015, '#C9CED6', 0, 1.88, 0));
  const bag = new THREE.Mesh(new THREE.BoxGeometry(.12, .2, .03), new THREE.MeshToonMaterial({ color: '#E8F4FF', transparent: true, opacity: .7 })); bag.position.set(.1, 1.72, 0); soro.add(bag);
  g.add(rb(1.4, .3, .08, '#E8ECEE', -.3, 1.45, -D / 2 + .04, { out: .005 })); for (let i = 0; i < 3; i++) g.add(cyl(.03, .03, .04, ['#3EA66A', '#F4F1EA', '#2E6FB8'][i], -.75 + i * .3, 1.45, -D / 2 + .09, { rot: [Math.PI / 2, 0, 0], seg: 10 }));
  // mesinha com dominó e sacola de pertences
  const mes = M.criado('#C9CED6', false); at(mes, -1.25, 0, -.85, Math.PI / 2); g.add(mes); const dm = domino(1.1, 6, 3); dm.position.set(-1.2, .558 + .0545 * 1.1 - .0002, -.95); dm.rotation.y = .5; g.add(dm);
  const copo = cyl(.035, .03, .1, '#F4F1EA', -1.3, .61, -.7, { seg: 10, out: .003 }); g.add(copo);
  const sac = new THREE.Group(); at(sac, -1.3, .56, -.6); g.add(sac); sac.add(new THREE.Mesh(new THREE.BoxGeometry(.24, .2, .12), new THREE.MeshToonMaterial({ color: '#E8F0F8', transparent: true, opacity: .55, depthWrite: false }))); sac.children[0].position.y = .1;
  const etq = placa(.14, .05, (x, w, h) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); BLOCO(x, 'PERTENCES', w / 2, h / 2, h * .5, '#2E6FB8'); }); etq.position.set(0, .14, .061); sac.add(etq);
  const celG = celularTC({ cor: '#2A2C34' }); celG.position.set(.03, .09, 0); celG.rotation.set(-.2, 0, .1); celG.scale.setScalar(.95); sac.add(celG); const foneB = tm(new THREE.TorusGeometry(.04, .006, 6, 14), '#F4F4F6', { pos: [-.05, .05, .02], rot: [.4, 0, 0] }); sac.add(foneB);
  // cadeira de plástico (direita, virada para a cama)
  const cad = cadeiraPlastico('#F4F1EA'); at(cad, .65, 0, -1.0, -Math.PI / 2); g.add(cad);
  // janela (fundo direita)
  const JX = 1.55, JY = 1.65, JW = 1.5, JH = 1.25; g.add(rb(JW + .12, JH + .12, .06, '#E8ECEE', JX, JY, -D / 2 + .02, { out: .006 }));
  let esp = null, jan = null;
  if (noite) { esp = espelho(JW, JH, { moldura: false, cor: '#8A90A0', res: 1024 }); esp.position.set(JX, JY, -D / 2 + .055); g.add(esp); const fundo = plano(JW, JH, new THREE.MeshBasicMaterial({ color: '#0A0E1E' }), JX, JY, -D / 2 + .05); g.add(fundo); }
  else { jan = tela(JW, JH, 512); jan.position.set(JX, JY, -D / 2 + .05); g.add(jan); jan.paint('d', (x, w, h) => { const gg = x.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, dourado ? '#FFC870' : '#C8DCF0'); gg.addColorStop(1, dourado ? '#FFE8B8' : '#E8F2FA'); x.fillStyle = gg; x.fillRect(0, 0, w, h); if (dourado) { x.fillStyle = '#FFF4D0'; x.beginPath(); x.arc(w * .25, h * .35, 34, 0, 7); x.fill(); } x.fillStyle = dourado ? '#C89A6A' : '#A8B8C8'; for (let i = 0; i < 9; i++) x.fillRect(i * 58, h - 60 - (i % 3) * 30, 50, 90); }); }
  g.add(bx(.06, JH, .05, '#E8ECEE', JX, JY, -D / 2 + .07)); g.add(bx(JW, .05, .05, '#E8ECEE', JX, JY, -D / 2 + .07));
  if (dourado) { const sol = new THREE.SpotLight('#FFC060', 2.2, 10, .55, .55, 1.1); sol.position.set(JX - .3, 3.0, -D / 2 - 1.6); sol.target.position.set(-.3, .6, -.8); sol.castShadow = true; c.add(sol, sol.target); const raio = sprite('#FFD080', 2.2, .08); raio.position.set(.9, 1.7, -2.0); c.add(raio); }
  // porta (aberta) para o corredor + corredor iluminado
  const PZ = 1.2; const porta = new THREE.Group(); at(porta, W / 2, 0, PZ + .5); g.add(porta); const folha_ = new THREE.Group(); porta.add(folha_); folha_.add(rb(.05, 2.1, 1.0, '#D8DEE4', .06, 1.05, .5, { out: .006 })); // aberta, encostada na parede do corredor
  g.add(bx(.12, 2.2, .08, '#B8C2CC', W / 2, 1.1, PZ - .52)); g.add(bx(.12, 2.2, .08, '#B8C2CC', W / 2, 1.1, PZ + .52)); g.add(bx(.12, .08, 1.12, '#B8C2CC', W / 2, 2.17, PZ));
  const cor = new THREE.Group(); cor.position.set(W / 2, 0, PZ); g.add(cor); cor.add(plano(2.6, 8, toonTex(rep(pisoTex('ceramica', '#E4E8E8', '#D4DADA'), 3, 8)), 1.3, .002, 0, -Math.PI / 2)); cor.add(plano(8, H, pm, 2.6, H / 2, 0, 0, -Math.PI / 2)); cor.add(plano(2.6, 8, toon('#F4F6F4'), 1.3, H, 0, Math.PI / 2));
  for (const z of [-3, 0, 3]) { const l = new THREE.PointLight('#F4FAFF', noite ? 4.5 : 3, 5, 1.5); l.position.set(1.3, 2.5, z); cor.add(l); cor.add(tm(new THREE.BoxGeometry(.25, .03, 1.2), emis('#FFFFFF', 1), { pos: [1.3, H - .02, z], shadow: false })); }
  // álcool em gel (parede ao lado da porta), relógio de parede
  const gel = new THREE.Group(); at(gel, W / 2 - .03, 1.35, PZ - .9, -Math.PI / 2); g.add(gel); gel.add(rb(.14, .24, .1, '#F4F6F8', 0, 0, .05, { out: .004, r: .02 })); gel.add(bx(.06, .03, .06, '#2E6FB8', 0, -.12, .08)); const gl = placa(.125, .05, (x, w, h) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); BLOCO(x, 'ÁLCOOL 70%', w / 2, h / 2, h * .3, '#2E6FB8'); }); gl.position.set(0, .03, .101); gel.add(gl);
  const rel = relogioParede(.17); rel.position.set(.2, 2.35, -D / 2 + .03); g.add(rel);
  const lt = new THREE.PointLight(noite ? '#B8C8E8' : '#F0F6FF', noite ? .9 : 2.2, 6, 1.6); lt.position.set(0, 2.5, -.6); c.add(lt); g.add(tm(new THREE.BoxGeometry(1.2, .03, .25), emis(noite ? '#8A98B0' : '#FFFFFF', noite ? .3 : .9), { pos: [-.3, H - .02, -.6], shadow: false }));
  if (noite) { const ml = new THREE.PointLight('#3AFF6A', .8, 1.8, 2); ml.position.set(-1.2, 1.55, -1.6); c.add(ml); }
  return { g, cama: { x: -.3, z: -1.15, y: .72 }, mon, rel, jan, esp, porta: { x: W / 2, z: PZ }, cadeira: { x: .65, z: -1.0 }, dom: dm, sacola: sac, celG, plaquinha: plaq, gel, W, D };
}

// ============================================================= FINAL: PALCO PRETO DOS DOMINÓS
/** Fundo preto com chão escuro brilhante e luz de cima. */
export function palcoPreto(c, o = {}) {
  c.add(new THREE.AmbientLight('#FFFFFF', o.amb ?? .35)); const k = new THREE.DirectionalLight('#FFF4E6', 1.5); k.position.set(3, 8, 6); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); const s = k.shadow.camera; s.left = -12; s.right = 12; s.top = 12; s.bottom = -12; c.add(k);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#0A0A0E', roughness: .35, metalness: .2 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; c.add(chao);
  return { chao, luz: k };
}
