// Objetos de "Deus por 5 dias": bilhetes (papel de caderno, letra torta azul, rasgado na diagonal), sorvete caindo,
// guarda-chuva, celular com alarme, prova, pastel, caneta, caixas de remédio, exames, pote de sorvete, coração dourado.
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex } from './motor/toon.js';
import { rng } from './motor/core.js';
import { sprite } from './efeitos.js';
export { sprite };

/** Papel de caderno com texto à mão (azul). lado: 'esq' = metade "NÃO SALVE ELA" (rasgo à direita), 'dir' = metade "COM O PODER / SALVA COM AS MÃOS", 'inteiro'. */
export function papelTex(texto, o = {}) {
  const W = 512, H = 400; return ctex(W, H, (x) => {
    x.fillStyle = o.velho ? '#EFE6CC' : '#F7F3E6'; x.fillRect(0, 0, W, H); x.strokeStyle = '#9EC0E0'; x.lineWidth = 2; for (let y = 60; y < H; y += 34) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    x.strokeStyle = '#E8A0A0'; x.beginPath(); x.moveTo(52, 0); x.lineTo(52, H); x.stroke();
    x.strokeStyle = 'rgba(120,110,90,.25)'; x.lineWidth = 3; x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke(); // dobras em 4
    x.fillStyle = o.cor || '#1E3EA8'; x.font = `700 ${o.size || 64}px Caveat`; x.textAlign = 'center'; x.textBaseline = 'middle';
    const L = String(texto).split('\n'); L.forEach((l, i) => { x.save(); x.translate(W / 2 + (i % 2 ? 8 : -6), H / 2 + (i - (L.length - 1) / 2) * (o.lh || 70)); x.rotate((i % 2 ? .02 : -.03) * (o.torto ?? 1)); x.fillText(l, 0, 0); x.restore(); });
    if (o.borrao) for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(30,62,168,.14)'; x.beginPath(); x.arc(80 + i * 70, 120 + (i % 3) * 70, 18 + i * 3, 0, 7); x.fill(); }
    if (o.gelo) { x.fillStyle = 'rgba(220,240,255,.45)'; x.fillRect(0, 0, W, 40); x.fillRect(0, H - 40, W, 40); }
  });
}
/** Bilhete (plano com espessura mínima), rasgado na diagonal se o.rasgo = 'dir' (falta a direita) ou 'esq'. */
export function bilhete(texto, o = {}) {
  const w = o.w || .2, h = o.h || .156; const t = papelTex(texto, o);
  const s = new THREE.Shape(); const r = o.rasgo;
  if (r === 'dir') { s.moveTo(-w / 2, -h / 2); s.lineTo(w * .18, -h / 2); for (let i = 1; i <= 8; i++) s.lineTo(w * .18 - i * w * .03 + (i % 2 ? .004 : -.004), -h / 2 + i * h / 8); s.lineTo(-w / 2, h / 2); s.lineTo(-w / 2, -h / 2); }
  else if (r === 'esq') { s.moveTo(w * .18, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); for (let i = 8; i >= 0; i--) s.lineTo(w * .18 - i * w * .03 + (i % 2 ? .004 : -.004), -h / 2 + i * h / 8); }
  else { s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); }
  const geo = new THREE.ShapeGeometry(s); const uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: t, side: THREE.DoubleSide })); m.castShadow = true; const g = new THREE.Group(); g.add(m); g.papel = m;
  // dobrado em 4: um quadradinho grosso (troca com g.dobra(k): 1 = dobrado, 0 = aberto)
  const dob = rb(w / 2, .006, h / 2, '#F2EDDC', 0, 0, 0, { out: .002 }); dob.rotation.x = Math.PI / 2; g.add(dob);
  g.dobra = (k) => { dob.visible = k > .5; m.visible = k <= .5; m.scale.set(1 - .5 * k, 1 - .5 * k, 1); }; g.dobra(o.dobrado ? 1 : 0); return g;
}
export const TXT1 = 'não salve ela'; export const TXT2 = 'tudo que você muda\ncom o poder volta.\nolha atrás do\nguarda-roupa';
export const TXT3 = 'você já tentou de tudo.\ncada risquinho é uma vez'; export const TXT_DIR = 'com o poder,\nsalva com as mãos';

/** Bolas de sorvete caindo (instanciadas) numa caixa [x0,x1,y0,y1,z0,z1]. upd(tt, ritmo). */
export function sorvetes(c, box, o = {}) {
  const n = o.n || 260, R = rng(o.seed || 8); const cores = ['#6A3A22', '#F28AA8', '#F4EEDC', '#8AD0A0', '#F2D27A'];
  const grupos = cores.map((cor) => { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 12, 9), toon(cor), Math.ceil(n / cores.length)); im.frustumCulled = false; im.castShadow = true; c.add(im); return im; });
  const P = []; for (let i = 0; i < n; i++) P.push({ g: i % cores.length, i: Math.floor(i / cores.length), x: box[0] + R() * (box[1] - box[0]), z: box[4] + R() * (box[5] - box[4]), f: R(), s: .7 + R() * .6, v: .8 + R() * .5 });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), X = new THREE.Vector3(); const H = box[3] - box[2];
  return (tt, vel = 3) => { for (const p of P) { const y = box[2] + ((p.f * H - tt * vel * p.v) % H + H) % H; X.set(p.x, y, p.z); S.setScalar(p.s); M.compose(X, Q, S); grupos[p.g].setMatrixAt(p.i, M); } grupos.forEach((g) => { g.instanceMatrix.needsUpdate = true; }); };
}
/** Uma bola de sorvete solta (para closes). */
export const bola = (cor = '#F28AA8', r = .09) => sph(r, cor, 0, 0, 0, { seg: 16, out: .004 });
/** Casquinha (cone). */
export function casquinha(cor = '#F28AA8') { const g = new THREE.Group(); const cone = tm(new THREE.ConeGeometry(.045, .14, 12), toon('#D9A050'), { out: .003 }); cone.rotation.x = Math.PI; cone.position.y = .07; g.add(cone); g.add(sph(.05, cor, 0, .15, 0, { seg: 12, out: .003 })); return g; }
/** Guarda-chuva preto aberto (cabo pra baixo). */
export function guardaChuva(cor = '#1E1E22') { const g = new THREE.Group(); const cup = tm(new THREE.ConeGeometry(.55, .25, 10, 1, true), toon(cor, { side: THREE.DoubleSide }), { out: .006 }); cup.position.y = .95; g.add(cup); g.add(cyl(.012, .012, .95, '#2A2A30', 0, .5, 0, { seg: 6 })); const gancho = new THREE.Mesh(new THREE.TorusGeometry(.04, .01, 6, 12, Math.PI), toon('#2A2A30')); gancho.position.set(.04, .03, 0); gancho.rotation.z = Math.PI; g.add(gancho); return g; }

/** Celular com tela pintável (o alarme / a lanterna / 192). tela(s): 'alarme' | 'mudo' | 'disca' | 'viva' | 'lanterna' | 'foto'. */
export function celular() {
  const g = new THREE.Group(); g.add(rb(.075, .15, .01, '#1E1E22', 0, 0, 0, { out: .002 }));
  const cv = document.createElement('canvas'); cv.width = 180; cv.height = 360; const x = cv.getContext('2d'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(.066, .136), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); sc.position.z = .0055; g.add(sc);
  const luz = sprite('#FFFFFF', .4, 0); luz.position.set(0, .05, -.03); g.add(luz); let cur = '';
  const T = (s, y, sz, cor, p = 800) => { x.fillStyle = cor; x.font = `${p} ${sz}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 90, y); };
  g.tela = (m, a = 0) => { const key = m + Math.round(a * 4); if (key === cur) return; cur = key; x.fillStyle = '#0E1420'; x.fillRect(0, 0, 180, 360);
    if (m === 'alarme' || m === 'mudo') { const gg = x.createLinearGradient(0, 0, 0, 360); gg.addColorStop(0, '#2A3A6A'); gg.addColorStop(1, '#0E1420'); x.fillStyle = gg; x.fillRect(0, 0, 180, 360); T('06:00', 120, 50, '#F4F6F8'); T('ALARME', 165, 18, '#9AB0D0', 700);
      x.fillStyle = '#2FA84E'; x.fillRect(150, 14, 20, 9); T('87%', 18, 11, '#C8D8E8', 700); x.fillStyle = m === 'mudo' ? '#5A6A8A' : '#E2443A'; x.beginPath(); x.arc(90, 270, 30 + a * 6, 0, 7); x.fill(); T(m === 'mudo' ? '🔇' : '⏰', 272, 30, '#F4F6F8'); }
    else if (m === 'disca') { T('192', 100, 56, '#F4F6F8'); T('SAMU', 150, 18, '#9AB0D0', 700); x.fillStyle = '#2FA84E'; x.beginPath(); x.arc(90, 280, 32, 0, 7); x.fill(); T('📞', 282, 30, '#FFF'); }
    else if (m === 'viva') { T('192 — SAMU', 80, 22, '#F4F6F8'); T('00:' + String(Math.floor(a * 59)).padStart(2, '0'), 120, 26, '#9AB0D0', 700); x.fillStyle = '#3E7CC8'; x.beginPath(); x.arc(90, 230, 30, 0, 7); x.fill(); T('🔊', 232, 30, '#FFF'); T('VIVA-VOZ', 285, 16, '#9AB0D0', 700); }
    else if (m === 'foto') { x.fillStyle = '#E8C89A'; x.fillRect(10, 60, 160, 220); x.fillStyle = '#A86E4A'; x.beginPath(); x.arc(90, 150, 46, 0, 7); x.fill(); x.fillStyle = '#24160F'; x.beginPath(); x.arc(90, 112, 30, 0, 7); x.fill(); }
    tx.needsUpdate = true; };
  g.lanterna = (k) => { luz.material.opacity = k; }; g.tela('alarme'); return g;
}
/** Folha de prova (respostas que se escrevem sozinhas: k 0..1; nota opcional). */
export function prova(o = {}) {
  const cv = document.createElement('canvas'); cv.width = 400; cv.height = 520; const x = cv.getContext('2d'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.21, .28), new THREE.MeshToonMaterial({ map: tx, side: THREE.DoubleSide })); let cur = -1;
  m.escreve = (k, ouro = 0) => { const key = Math.round(k * 40) + (ouro > .5 ? 100 : 0); if (key === cur) return; cur = key; x.fillStyle = '#FBFAF4'; x.fillRect(0, 0, 400, 520); x.fillStyle = '#1E1E22'; x.font = '800 24px Inter'; x.fillText(o.titulo || 'PROVA SURPRESA — MATEMÁTICA', 24, 40);
    for (let i = 0; i < 8; i++) { x.fillStyle = '#5A5A66'; x.font = '600 16px Inter'; x.fillText(`${i + 1}) ${['2x + 3 = 11', '√144 =', '15% de 80', '3² + 4²', 'x/4 = 9', '7 · 8', '0,5 + 1/4', '(a+b)²'][i]}`, 24, 90 + i * 52);
      const f = Math.max(0, Math.min(1, k * 8 - i)); if (f > 0) { x.save(); x.beginPath(); x.rect(220, 70 + i * 52, 160 * f, 40); x.clip(); x.fillStyle = ouro > .5 ? '#C89A10' : '#1E3EA8'; x.font = '700 28px Caveat'; x.fillText(['x = 4', '12', '12', '25', 'x = 36', '56', '0,75', 'a²+2ab+b²'][i], 230, 92 + i * 52); x.restore(); } }
    if (o.nota) { x.strokeStyle = '#D02A2A'; x.lineWidth = 4; x.beginPath(); x.arc(340, 40, 26, 0, 7); x.stroke(); x.fillStyle = '#D02A2A'; x.font = '700 34px Caveat'; x.textAlign = 'center'; x.fillText(o.nota, 340, 52); x.textAlign = 'left'; }
    tx.needsUpdate = true; };
  m.escreve(o.k ?? 0); return m;
}
/** Pastel (meia-lua dourada). */
export function pastel() { const g = new THREE.Group(); const geo = new THREE.CylinderGeometry(.1, .1, .03, 16, 1, false, 0, Math.PI); const p = tm(geo, toon('#E8B048'), { out: .003 }); p.rotation.z = Math.PI / 2; p.rotation.y = Math.PI / 2; g.add(p); const guard = rb(.22, .002, .12, '#F4F1EA', 0, -.016, .04); g.add(guard); return g; }
/** Caneta azul (tampa removível: g.tampa). */
export function caneta() { const g = new THREE.Group(); g.add(cyl(.006, .006, .14, '#E8ECF0', 0, 0, 0, { seg: 8, out: .002 })); g.add(cyl(.0035, .0015, .02, '#1E3EA8', 0, -.08, 0, { seg: 6 })); const t = cyl(.007, .007, .04, '#1E3EA8', 0, .07, 0, { seg: 8, out: .002 }); g.add(t); g.tampa = t; return g; }
/** Caixa de remédio (cores variadas). */
export const remedio = (i = 0) => { const g = new THREE.Group(); const c = ['#F4F6F8', '#E2443A', '#3E7CC8', '#F2C230', '#5AA84E'][i % 5]; g.add(rb(.14, .06, .08, c, 0, .03, 0, { out: .002 })); g.add(bx(.142, .015, .082, '#F4F6F8', 0, .03, 0)); return g; };
/** Papel de exame com carimbo verde NORMAL. */
export function exame(i = 0) { const t = ctex(256, 340, (x) => { x.fillStyle = '#FBFAF4'; x.fillRect(0, 0, 256, 340); x.fillStyle = '#2E5E8E'; x.fillRect(0, 0, 256, 34); x.fillStyle = '#F4F6F8'; x.font = '800 18px Inter'; x.fillText(['ECOCARDIOGRAMA', 'ELETROCARDIOGRAMA', 'EXAME DE SANGUE', 'TESTE DE ESFORÇO'][i % 4], 12, 23);
    x.strokeStyle = '#B8C0C8'; x.lineWidth = 2; for (let y = 60; y < 300; y += 22) { x.beginPath(); x.moveTo(16, y); x.lineTo(240 - (y % 3) * 30, y); x.stroke(); }
    x.save(); x.translate(150, 250); x.rotate(-.25); x.strokeStyle = '#2FA84E'; x.lineWidth = 6; x.strokeRect(-80, -26, 160, 52); x.fillStyle = '#2FA84E'; x.font = '900 34px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('NORMAL', 0, 2); x.restore(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.21, .28), new THREE.MeshToonMaterial({ map: t, side: THREE.DoubleSide })); return m; }
/** Pote de sorvete (2 litros) com tampa. */
export function poteSorvete() { const g = new THREE.Group(); g.add(rb(.24, .14, .16, '#F4F1EA', 0, .07, 0, { out: .004 })); g.add(rb(.25, .02, .17, '#C8302A', 0, .15, 0, { out: .003 })); return g; }
/** Coração dourado brilhando. */
export function coracaoOuro() { const s = new THREE.Shape(); s.moveTo(0, -.06); s.bezierCurveTo(-.11, .01, -.07, .09, 0, .045); s.bezierCurveTo(.07, .09, .11, .01, 0, -.06);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 3 }), toon('#F2C230', { emissive: '#E8A010', emissiveIntensity: .8 })); m.geometry.center(); const g = new THREE.Group(); g.add(m); const a = sprite('#FFD45A', .5, .6); g.add(a); return g; }
/** Pacote de biscoito / salgadinho. */
export function pacote(cor = '#E2443A') { const g = new THREE.Group(); g.add(rb(.12, .17, .04, cor, 0, 0, 0, { out: .003 })); g.add(bx(.122, .03, .042, '#F2C230', 0, .03, 0)); return g; }
/** Bolsa de ombro da mãe. */
export function bolsa() { const g = new THREE.Group(); g.add(rb(.32, .22, .12, '#5A3A2A', 0, .11, 0, { out: .004 })); const al = new THREE.Mesh(new THREE.TorusGeometry(.12, .008, 6, 16, Math.PI), toon('#4A2E20')); al.position.y = .22; g.add(al); return g; }
/** Maleta do SAMU / oxigênio. */
export function maleta() { const g = new THREE.Group(); g.add(rb(.42, .28, .18, '#E2443A', 0, .14, 0, { out: .004 })); g.add(bx(.12, .03, .02, '#F4F6F8', 0, .2, .092)); g.add(bx(.03, .12, .02, '#F4F6F8', 0, .2, .092)); return g; }
