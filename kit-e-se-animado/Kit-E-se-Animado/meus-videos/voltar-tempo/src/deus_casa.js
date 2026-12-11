// A casa do Guilherme e da Dona Sandra: quarto | cozinha | sala, lado a lado ao longo de x.
// Quarto (x -4.6..-1.6): cama, criado-mudo, guarda-roupa com espelho rachado, parede dos risquinhos atrás dele.
// Cozinha (x -1.6..1.6): pia, fogão, geladeira, MICRO-ONDAS com relógio verde, mesinha. Sala (x 1.6..4.6): sofá, porta da rua,
// o TRAVESSEIRO DE TREINO no canto (sempre lá), desfibrilador na parede (dia 4 em diante).
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex, luzToon } from './motor/toon.js';
import * as M from '../../../mundo/cidade/moveis.js';
import { piso as pisoTex, reboco, azulejo } from '../../../mundo/cidade/texturas.js';
import { janela } from './lugares.js';
import { lampada, cadeiraPlastico } from './objs.js';

const rep = (t, a, b) => { const n = t.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(a, b); n.needsUpdate = true; return n; };
const plano = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; return m; };
const parede = (cor, a = 1, b = 1) => toonTex(rep(reboco(cor), a, b));
export const CASA = { D: 3.4, H: 2.6, QX: -3.1, KX: 0, SX: 3.1 };

/** Cômodo: chão, fundo, frente (some com corte), teto, laterais com vão de porta opcional. */
function comodo(g, cx, w, d, h, o = {}) {
  const pisoM = toonTex(rep(pisoTex(...(o.piso || ['madeira', '#A87A4E', '#966A42'])), w * 1.1, d * 1.1)); g.add(plano(w, d, pisoM, cx, 0, 0, -Math.PI / 2));
  const pm = o.azul ? toonTex(rep(azulejo('#F2F0E8', '#DDE4E2', '#B0C4C4'), w / .8, h / .8)) : parede(o.parede || '#EDE6D6');
  const P = {}; P.fundo = plano(w, h, pm, cx, h / 2, -d / 2); g.add(P.fundo); P.frente = plano(w, h, pm, cx, h / 2, d / 2, 0, Math.PI); g.add(P.frente);
  const lateral = (x, ry, zc) => { if (zc === undefined) return plano(d, h, pm, x, h / 2, 0, 0, ry); const G = new THREE.Group(), a0 = zc - .45, a1 = zc + .45;
    G.add(plano(a0 + d / 2, h, pm, x, h / 2, (-d / 2 + a0) / 2, 0, ry)); G.add(plano(d / 2 - a1, h, pm, x, h / 2, (a1 + d / 2) / 2, 0, ry)); G.add(plano(.9, h - 2.12, pm, x, (h + 2.12) / 2, zc, 0, ry)); return G; };
  const po = o.porta || {}; if (!o.semEsq) { P.esq = lateral(cx - w / 2, Math.PI / 2, po.esq); g.add(P.esq); } if (!o.semDir) { P.dir = lateral(cx + w / 2, -Math.PI / 2, po.dir); g.add(P.dir); }
  P.teto = plano(w, d, toon('#F2EEE6'), cx, h, 0, Math.PI / 2); g.add(P.teto);
  g.add(bx(w, .08, .02, '#C8BEAE', cx, .04, -d / 2 + .01, { shadow: false })); return P;
}

/** Display digital verde (micro-ondas): set('23:58'), pisca(on). */
export function display(w = .16, h = .06) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const x = cv.getContext('2d'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); let cur = null;
  m.set = (s, on = true) => { const key = s + on; if (key === cur) return; cur = key; x.fillStyle = '#06140A'; x.fillRect(0, 0, 256, 96); if (on) { x.shadowColor = '#3CFF6A'; x.shadowBlur = 18; x.fillStyle = '#5CFF84'; x.font = "700 78px 'IBM Plex Mono'"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 128, 52); x.shadowBlur = 0; } tx.needsUpdate = true; };
  m.set('06:10'); return m;
}
/** Micro-ondas branco com o relógio verde. */
export function microondas() { const g = new THREE.Group(); g.add(rb(.5, .3, .36, '#F4F1EA', 0, .15, 0, { out: .01 })); g.add(bx(.3, .22, .01, '#1E2228', -.07, .15, .181)); g.add(bx(.06, .2, .015, '#C9CED6', .19, .15, .181));
  const d = display(.1, .04); d.position.set(.19, .24, .19); g.add(d); g.display = d; const gl = new THREE.PointLight('#4CFF78', 0, 1.2, 2); gl.position.set(.19, .24, .75); g.add(gl); g.glow = gl; return g; }

/** Textura da parede dos risquinhos: n tracinhos em grupos de 5 (4 em pé + 1 cortando). destaque = quantos já foram "contados" (ficam vermelhos). */
export function riscosTex() {
  const W = 1024, H = 360; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  let cur = null; const R = (i) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };
  const draw = (n, dest = 0, cal = 0) => { const key = n + '|' + dest + '|' + cal; if (key === cur) return; cur = key;
    x.fillStyle = '#E4DCC8'; x.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(120,100,70,${R(i) * .08})`; x.fillRect(R(i + 1) * W, R(i + 2) * H, 6, 3); }
    // marca de sujeira onde o guarda-roupa ficou
    x.fillStyle = 'rgba(90,70,50,.10)'; x.fillRect(0, H - 14, W, 14);
    const porLinha = 12, gw = W / (porLinha + .6), gh = H / 6.4;
    for (let i = 0; i < n; i++) { const gi = Math.floor(i / 5), j = i % 5; const row = Math.floor(gi / porLinha), col = gi % porLinha; const ox = 22 + col * gw + (row % 2) * 8, oy = H - 22 - (row + 1) * gh + 10;
      x.strokeStyle = i < dest ? (cal ? '#3A4A8A' : '#C8302A') : '#2A3A8A'; x.lineWidth = i < dest && !cal ? 5 : 4; x.lineCap = 'round'; x.beginPath();
      if (j < 4) { const xx = ox + 10 + j * 13 + (R(i) - .5) * 3; x.moveTo(xx, oy + (R(i + 5) - .5) * 4); x.lineTo(xx + (R(i + 9) - .5) * 4, oy + gh * .72); }
      else { x.moveTo(ox + 2, oy + gh * .62); x.lineTo(ox + 60, oy + gh * .08); }
      x.stroke(); }
    tx.needsUpdate = true; };
  draw(347); return { tx, draw };
}

/** Travesseiro de treino: branco, velho, zíper, cruz vermelha desenhada à mão. */
export function travesseiro() { const g = new THREE.Group(); const t = ctex(256, 160, (x) => { x.fillStyle = '#EFEBE0'; x.fillRect(0, 0, 256, 160); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(150,130,100,${(i % 7) * .012})`; x.fillRect((i * 53) % 256, (i * 31) % 160, 18, 9); }
    x.strokeStyle = '#C8302A'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(128, 38); x.lineTo(126, 122); x.moveTo(84, 80); x.lineTo(172, 82); x.stroke(); x.strokeStyle = '#9AA0A8'; x.lineWidth = 3; x.setLineDash([5, 3]); x.beginPath(); x.moveTo(16, 150); x.lineTo(240, 150); x.stroke(); });
  const m = new THREE.Mesh(new THREE.BoxGeometry(.62, .14, .4, 6, 2, 6), toonTex(t)); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i) / .31, Z = p.getZ(i) / .2, Y = p.getY(i); p.setY(i, Y * (1 - .55 * Math.max(X * X, Z * Z) ** 2)); }
  m.geometry.computeVertexNormals(); m.position.y = .07; m.castShadow = true; g.add(m);
  const mt = m.material; mt.map.rotation = 0; g.add(bx(.5, .004, .01, '#9AA0A8', 0, .02, .2)); g.corpo = m; return g; }
/** Desfibrilador amarelo de parede. */
export function desfib() { const g = new THREE.Group(); g.add(rb(.34, .4, .12, '#F2C230', 0, 0, 0, { out: .008 })); g.add(bx(.24, .12, .01, '#1E2228', 0, .06, .061)); const c = ctex(64, 64, (x) => { x.fillStyle = '#2FA84E'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#FFF'; x.lineWidth = 6; x.beginPath(); x.moveTo(18, 36); x.lineTo(28, 36); x.lineTo(34, 20); x.lineTo(40, 48); x.lineTo(46, 32); x.stroke(); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(.1, .1), new THREE.MeshBasicMaterial({ map: c })); p.position.set(0, -.08, .062); g.add(p); return g; }

/** A casa inteira. o.hora: manha | dia | tarde | noite; o.corte: some paredes da frente e teto; o.desfib; o.riscos (true = guarda-roupa já arrastado). */
export function casa(c, o = {}) {
  const hora = o.hora || 'manha', noite = hora === 'noite'; const { D, H } = CASA;
  const L = luzToon(c, { r: 10, pos: noite ? [2, 6, 3] : [3, 8, 6], ki: noite ? .35 : 1.4, hemi: noite ? .55 : 1.4, sky: noite ? '#7E8CC0' : '#EAF2FF', key: noite ? '#8FA4E0' : '#FFF2DC' });
  c.add(new THREE.AmbientLight(noite ? '#5A68A8' : '#FFF4E6', noite ? .3 : .45));
  const g = new THREE.Group(); c.add(g);
  // ---------- quarto ----------
  const PQ = comodo(g, -3.1, 3.0, D, H, { porta: { dir: .95 }, parede: '#B8C8D8', piso: ['madeira', '#9A6A42', '#8A5E3A'] });
  const cama = M.cama(.95, '#3E5A8E', '#7A4E2E', 2); cama.position.set(-2.5, 0, -.68); g.add(cama);
  const colchao = rb(.9, .12, 1.95, '#F4F1EA', 0, 0, 0, { out: .006 }); colchao.position.set(-2.5, .43, -.68); g.add(colchao); colchao.visible = false;
  const crd = M.criado('#7A4E2E', true); crd.position.set(-1.92, 0, -1.45); g.add(crd);
  const LA = new THREE.PointLight('#FFD89A', noite ? 3.2 : 0, 3.5, 1.6); LA.position.set(-2.0, .95, -1.3); g.add(LA);
  const jq = janela(.9, .9, hora, 4); jq.position.set(-3.6, 1.55, -D / 2 + .02); g.add(jq);
  // parede dos risquinhos (na parede da esquerda, atrás do guarda-roupa)
  const RT = riscosTex(); const riscos = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .46), new THREE.MeshToonMaterial({ map: RT.tx })); riscos.position.set(-4.585, .25, -.5); riscos.rotation.y = Math.PI / 2; g.add(riscos);
  // guarda-roupa encostado na parede da esquerda, de frente pro quarto; espelho rachado na porta do meio
  const gr = new THREE.Group(); g.add(gr); const grM = M.guardaRoupa(1.4, 2.0, '#8A5A36'); grM.rotation.y = Math.PI / 2; gr.add(grM);
  const espT = ctex(128, 256, (x) => { const gg = x.createLinearGradient(0, 0, 128, 256); gg.addColorStop(0, '#C8D8E4'); gg.addColorStop(1, '#8AA0B4'); x.fillStyle = gg; x.fillRect(0, 0, 128, 256); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(90, 0); x.lineTo(70, 90); x.lineTo(98, 150); x.moveTo(70, 90); x.lineTo(20, 120); x.lineTo(4, 200); x.moveTo(70, 90); x.lineTo(60, 256); x.stroke(); });
  const esp = new THREE.Mesh(new THREE.PlaneGeometry(.36, 1.1), new THREE.MeshBasicMaterial({ map: espT })); esp.position.set(.305, 1.15, 0); esp.rotation.y = Math.PI / 2; gr.add(esp);
  const grX = -4.29, grZ0 = -.5, grZ1 = .92; gr.position.set(grX, 0, o.riscos ? grZ1 : grZ0);
  const arrasta = (k) => { gr.position.z = grZ0 + (grZ1 - grZ0) * k; gr.rotation.y = Math.sin(k * Math.PI) * .04; };
  // ---------- cozinha ----------
  const PK = comodo(g, 0, 3.2, D, H, { porta: { esq: .95 }, semDir: true, azul: true, piso: ['ceramica', '#C9BBA4', '#B5A68C'] });
  if (PK.esq) PK.esq.position.x += .03; // separa a parede da cozinha da do quarto (sem piscar)
  const fog = M.fogao('#F4F1EA'); fog.position.set(-1.15, 0, -D / 2 + .34); g.add(fog);
  const pia = M.bancadaPia(1.2, '#F4F1EA', '#6A6258'); pia.position.set(.15, 0, -D / 2 + .32); g.add(pia);
  const mo = microondas(); mo.position.set(.5, .9, -D / 2 + .3); g.add(mo); mo.glow.intensity = noite ? .12 : 0;
  const ger = M.geladeira('#F4F1EA'); ger.position.set(1.18, 0, -D / 2 + .38); g.add(ger);
  const jk = janela(.8, .7, hora, 2); jk.position.set(-.35, 1.65, -D / 2 + .02); g.add(jk);
  const mesa = new THREE.Group(); mesa.position.set(-.35, 0, .55); g.add(mesa);
  const toalha = ctex(256, 256, (x) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#C8302A' : '#F6F2EA'; x.fillRect(i * 32, j * 32, 32, 32); } });
  { const tl = new THREE.Mesh(new THREE.BoxGeometry(1.0, .012, .74), toonTex(rep(toalha, 2, 1.5))); tl.position.y = .77; mesa.add(tl); }
  mesa.add(rb(.92, .04, .66, '#B87A4A', 0, .745, 0)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesa.add(bx(.05, .72, .05, '#9A6236', a * .4, .36, b * .27));
  const cads = [[-.62, 0, Math.PI / 2], [.62, 0, -Math.PI / 2]].map(([x, z, ry]) => { const k = cadeiraPlastico(); k.position.set(-.35 + x, 0, .55 + z); k.rotation.y = ry; g.add(k); return k; });
  const lk = lampada(.3); lk.position.set(0, H, .2); g.add(lk); const LK = new THREE.PointLight('#FFE2AE', noite ? 0 : 2, 6, 1.6); LK.position.set(0, 2.1, .2); g.add(LK);
  const LMO = new THREE.PointLight('#3CFF6A', noite ? 1.6 : 0, 3.2, 1.8); LMO.position.set(.5, 1.25, -D / 2 + .7); g.add(LMO);
  // ---------- sala ----------
  const PS = comodo(g, 3.1, 3.0, D, H, { semEsq: true, parede: '#E8D8B8', piso: ['madeira', '#A87A4E', '#966A42'] });
  // meia-parede entre cozinha e sala (passagem larga no meio)
  for (const [z, w] of [[-1.45, .5], [1.45, .5]]) g.add(bx(.1, H, w, '#E8E0D0', 1.6, H / 2, z));
  g.add(bx(.1, H - 2.2, D, '#E8E0D0', 1.6, (H + 2.2) / 2, 0));
  const sofa = M.sofa(1.9, '#6A7A5A'); sofa.position.set(3.0, 0, -D / 2 + .5); g.add(sofa);
  const tap = M.tapete(1.8, 1.2, '#A84A3E', '#F2C230'); tap.position.set(3.0, 0, .2); g.add(tap);
  const rack = M.rackTV(1.2, '#7A5233'); rack.position.set(4.35, 0, .2); rack.rotation.y = -Math.PI / 2; g.add(rack);
  const tv = new THREE.Group(); tv.add(rb(.9, .52, .05, '#1E1E22', 0, 0, 0, { out: .006 })); tv.position.set(4.4, 1.05, .2); tv.rotation.y = -Math.PI / 2; g.add(tv);
  // porta da rua (parede do fundo da sala)
  const pr = new THREE.Group(); pr.position.set(3.95, 0, -D / 2 + .02); g.add(pr); pr.add(bx(1.0, 2.2, .04, '#5A3E2A', 0, 1.1, 0, { out: .006 }));
  const folha = new THREE.Group(); folha.position.set(-.42, 0, .03); pr.add(folha); folha.add(bx(.84, 2.08, .05, '#9A6A42', .42, 1.04, 0, { out: .006 })); folha.add(sph(.03, '#C9A030', .76, 1.0, .04, { seg: 8 }));
  const vao = plano(.84, 2.08, new THREE.MeshBasicMaterial({ color: noite ? '#2A3260' : '#E8F0F8' }), 0, 1.04, -.01); pr.add(vao); // contraluz da rua
  const abrePorta = (k) => { folha.rotation.y = k * 1.7; };
  const trav = travesseiro(); trav.position.set(4.25, 0, 1.25); trav.rotation.y = -.5; g.add(trav);
  const df = desfib(); df.position.set(4.58, 1.35, 1.05); df.rotation.y = -Math.PI / 2; g.add(df); df.visible = !!o.desfib;
  const ls = lampada(.25); ls.position.set(3.1, H, 0); g.add(ls); const LS = new THREE.PointLight('#FFE2AE', noite ? .6 : 1.4, 5, 1.6); LS.position.set(3.1, 2.2, 0); g.add(LS);
  const LQ = new THREE.PointLight('#FFE2AE', noite ? 0 : 1.2, 5, 1.6); LQ.position.set(-3.1, 2.2, 0); g.add(LQ);
  if (o.corte) for (const P of [PQ, PK, PS]) { P.frente.visible = false; P.teto.visible = false; }
  if (o.semTeto) for (const P of [PQ, PK, PS]) P.teto.visible = false;
  return { g, D, H, PQ, PK, PS, cama, colchao, criado: crd, abajur: LA, riscos, RT, gr, arrasta, espelho: esp, fogao: fog, pia, mo, relogio: mo.display, ger, mesa, cads, sofa, porta: pr, abrePorta, trav, desfib: df, luzes: { LK, LS, LQ, LMO, LA }, luz: L };
}
