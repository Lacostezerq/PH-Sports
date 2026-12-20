// Peças de "E se você viajasse pelo multiverso?": o controle (visor verde com BATERIA / RELÓGIO / SINAL), o lenço M.A.,
// a rachadura no céu (sempre o MESMO raio torto de três pontas), TV de tubo, cômoda, relógio cuco, xícara, carruagem, cavalos, quadro da princesa.
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex } from './motor/toon.js';
import { sprite } from './efeitos.js';
import { mula, titanossauro as titanossauro0 } from './vt_bichos.js';
/** O titanossauro (marcado como 'móvel' pro detector de colisão). */
export function titanossauro(o) { const D = titanossauro0(o); D.g.userData.movel = 'titanossauro';
  // pés no chão de verdade: depois de cada pose, sobe/desce o bicho até o ponto mais baixo encostar no asfalto (o modelo original afundava ~15 cm)
  const v = new THREE.Vector3(); const pousa = () => { D.g.position.y = 0; D.g.updateMatrixWorld(true); let mn = Infinity;
    D.g.traverse((m) => { if (!m.isMesh || !m.visible) return; const pa = m.geometry.attributes.position; if (!pa) return; const st = Math.max(1, Math.floor(pa.count / 120));
      for (let i = 0; i < pa.count; i += st) { v.fromBufferAttribute(pa, i); m.localToWorld(v); if (v.y < mn) mn = v.y; } });
    if (isFinite(mn)) { D.g.position.y = -mn; D.g.updateMatrixWorld(true); } };
  for (const nome of ['parado', 'anda']) { const f0 = D[nome]; if (typeof f0 === 'function') D[nome] = function (...a) { const r = f0.apply(this, a); pousa(); return r; }; }
  return D; }

const PI = Math.PI;
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const emis = (c, i = 1) => new THREE.MeshToonMaterial({ color: c, emissive: c, emissiveIntensity: i });
const ouroM = () => new THREE.MeshToonMaterial({ color: '#F2C040', emissive: '#7A5410', emissiveIntensity: .35 });
const prataM = () => new THREE.MeshToonMaterial({ color: '#D4DAE2', emissive: '#3A4048', emissiveIntensity: .35 });
/** Canvas vivo: m.upd(t) chama draw(x, w, h, t) no máximo 30 vezes por segundo. */
export function canvasVivo(w, h, res, draw, o = {}) { const cv = document.createElement('canvas'); cv.width = res; cv.height = Math.round(res * h / w); const x = cv.getContext('2d'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, transparent: !!o.transp, depthWrite: !o.transp, side: o.duplo ? THREE.DoubleSide : THREE.FrontSide })); let ult = null;
  m.upd = (...a) => { const key = JSON.stringify(a.map((v) => typeof v === 'number' ? Math.round(v * 30) / 30 : v)); if (key === ult) return; ult = key; x.clearRect(0, 0, cv.width, cv.height); draw(x, cv.width, cv.height, ...a); tx.needsUpdate = true; }; return m; }
export const fonte = (p, s, f = 'Inter') => `${p} ${s}px ${f}`;

// ============================================================= O CONTROLE
/** Desenha o visor verde retrô. e = { bat, min (minutos restantes, pode ter fração), sinal (0..5), seta (null | ângulo rad), on (0..1), cor } */
export function desenhaVisor(x, w, h, e = {}) {
  const on = e.on ?? 1; x.fillStyle = '#0A1A0E'; x.fillRect(0, 0, w, h); if (on <= 0) return;
  const bat = e.bat ?? 12; const cor = e.cor || (bat <= 2 ? '#FF3A3A' : bat < 5 ? '#FFD23A' : '#5CFF8A'); x.globalAlpha = on; x.shadowColor = cor; x.shadowBlur = h * .08;
  x.fillStyle = cor; x.font = fonte(800, h * .26, 'IBM Plex Mono'); x.textBaseline = 'middle'; x.textAlign = 'left';
  const ms = e.mostra || [1, 1, 1];
  // bateria
  x.globalAlpha = on * ms[0]; x.strokeStyle = cor; x.lineWidth = h * .035; x.strokeRect(w * .05, h * .17, w * .14, h * .24); x.fillRect(w * .19, h * .24, w * .015, h * .1); x.fillRect(w * .065, h * .2, w * .11 * Math.min(1, bat / 12), h * .18);
  x.fillText(`${bat}%`, w * .23, h * .3);
  // relógio
  x.globalAlpha = on * ms[1]; const m = Math.max(0, e.min ?? 57); const mm = Math.floor(m), ss = Math.floor((m - mm) * 60); x.textAlign = 'right'; x.fillText(`${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, w * .95, h * .3);
  // sinal: barrinhas ou setinha
  if (e.seta != null) { x.save(); x.translate(w * .5, h * .72); x.rotate(e.seta); x.fillStyle = '#FFD23A'; x.shadowColor = '#FFD23A'; x.beginPath(); x.moveTo(0, -h * .2); x.lineTo(h * .13, h * .02); x.lineTo(h * .045, h * .02); x.lineTo(h * .045, h * .18); x.lineTo(-h * .045, h * .18); x.lineTo(-h * .045, h * .02); x.lineTo(-h * .13, h * .02); x.closePath(); x.fill(); x.restore(); }
  else { const s = e.sinal ?? 1; for (let i = 0; i < 5; i++) { const bh = h * (.08 + i * .05); x.globalAlpha = on * ms[2] * (i < s ? 1 : .18) * (e.busca && i === s - 1 ? .3 + .7 * (Math.sin(e.busca * 12) > 0) : 1); x.fillRect(w * (.36 + i * .065), h * .88 - bh, w * .045, bh); } x.globalAlpha = on; }
  x.shadowBlur = 0; x.globalAlpha = 1; for (let y = 0; y < h; y += 4) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, y, w, 1); }
}
/** Controle prateado retrô (em pé, frente +z, ~0.3 de altura). o.zero = 'rachado' | 'azul'. c.upd(t, estadoVisor) ; c.aperta(n, k 0..1). */
export function controle(o = {}) {
  const g = new THREE.Group(); const pm = prataM();
  g.add(tm(new THREE.CapsuleGeometry(.05, .2, 8, 16), pm, { out: .005, rot: [0, 0, 0] })); g.children[0].scale.set(1, 1, .45);
  const vis = (() => { const m = new THREE.Group(); const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(.078, .039), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); pl.position.set(0, .085, .0252); m.add(pl); let ult = '';
    m.upd = (e) => { const k = JSON.stringify(e); if (k === ult) return; ult = k; desenhaVisor(x, 256, 128, e); tx.needsUpdate = true; }; return m; })();
  g.add(vis); g.add(rb(.088, .05, .006, '#2A2E34', 0, .085, .0215, { r: .004 }));
  const bt = {}; const nums = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
  const lbl = (n, cor = '#2A2E34', fundo = '#EEF2F6') => (ctex(64, 64, (x, w, h) => { x.fillStyle = fundo; x.fillRect(0, 0, w, h); x.fillStyle = cor; x.font = fonte(900, 44); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), w / 2, h / 2 + 2); }));
  nums.forEach((r, i) => r.forEach((n, j) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .008, 16), [toon('#C8CED6'), new THREE.MeshToonMaterial({ map: lbl(n) }), toon('#C8CED6')]); b.rotation.x = PI / 2; b.rotation.y = PI; b.position.set((j - 1) * .028, .03 - i * .03, .023); g.add(b); bt[n] = b; }));
  // zero (rachado em Y ou azul aceso)
  const z0 = o.zero === 'azul' ? new THREE.MeshToonMaterial({ map: lbl(0, '#0A2A6A', '#9AD8FF'), emissive: '#2A8AFF', emissiveIntensity: .6 }) : new THREE.MeshToonMaterial({ map: toonTex(ctex(64, 64, (x, w, h) => { x.fillStyle = '#EEF2F6'; x.fillRect(0, 0, w, h); x.fillStyle = '#2A2E34'; x.font = fonte(900, 44); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('0', w / 2, h / 2 + 2); x.strokeStyle = '#141414'; x.lineWidth = 4; x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2 + 2, h * .5); x.lineTo(w * .2, h * .08); x.moveTo(w / 2 + 2, h * .5); x.lineTo(w * .85, h * .1); x.stroke(); })).map });
  const b0 = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .008, 16), [toon('#C8CED6'), z0, toon('#C8CED6')]); b0.rotation.x = PI / 2; b0.rotation.y = PI; b0.position.set(0, -.062, .023); g.add(b0); bt[0] = b0;
  if (o.zero === 'azul') { const gl = sprite('#5AB8FF', .07, .9); gl.position.set(0, -.062, .03); g.add(gl); g.brilhoZero = gl; }
  const anel = new THREE.Mesh(new THREE.TorusGeometry(.016, .0025, 8, 24), basic('#FFFFFF', { transparent: true, opacity: 0 })); g.add(anel);
  g.botoes = bt; g.visor = vis; g.anel = anel;
  g.upd = (t, e = {}) => { vis.upd(e); if (g.brilhoZero) g.brilhoZero.material.opacity = .6 + .3 * Math.sin(t * 4); };
  /** Aperta o botão n: afunda, acende e solta um anel de luz (k 0..1 desde o toque). cor = cor do universo de destino. */
  g.aperta = (n, k, cor = '#FFFFFF') => { Object.values(bt).forEach((b) => { b.position.z = .023; b.material[1].emissive?.set?.('#000000'); }); if (k == null || k < 0 || k > 1.5) { anel.material.opacity = 0; return; }
    const b = bt[n]; b.position.z = .023 - .004 * Math.max(0, 1 - Math.abs(k - .15) * 5); if (b.material[1].emissive) { b.material[1].emissive.set(cor); b.material[1].emissiveIntensity = 1.2 * Math.max(0, 1 - k); }
    anel.position.copy(b.position).add(new THREE.Vector3(0, 0, .006)); anel.scale.setScalar(1 + k * 9); anel.material.color.set(cor); anel.material.opacity = Math.max(0, 1 - k) * .95; };
  return g;
}

// ============================================================= LENÇO BORDADO (coroa + M.A.)
export function lenco(abre = 1) { const t = (ctex(512, 512, (x, w, h) => { x.fillStyle = '#F6F2EA'; x.fillRect(0, 0, w, h); x.strokeStyle = '#D8C8A8'; x.lineWidth = 10; x.setLineDash([16, 10]); x.strokeRect(24, 24, w - 48, h - 48); x.setLineDash([]);
  x.fillStyle = '#E2B640'; x.strokeStyle = '#A8801A'; x.lineWidth = 5; const cx = w * .5, cy = h * .36; x.beginPath(); x.moveTo(cx - 70, cy + 30); x.lineTo(cx - 80, cy - 30); x.lineTo(cx - 40, cy); x.lineTo(cx, cy - 46); x.lineTo(cx + 40, cy); x.lineTo(cx + 80, cy - 30); x.lineTo(cx + 70, cy + 30); x.closePath(); x.fill(); x.stroke();
  for (const d of [-80, 0, 80]) { x.fillStyle = '#C8302A'; x.beginPath(); x.arc(cx + d, cy - (d ? 32 : 48), 9, 0, 7); x.fill(); }
  x.fillStyle = '#8A1A2A'; x.font = fonte(700, 110, 'Caveat'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M.A.', cx, h * .66); }));
  const geo = new THREE.PlaneGeometry(.36, .36, 12, 12); const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: t, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.castShadow = true;
  const P = geo.attributes.position; const base = P.array.slice(); m.dobra = (k, tt = 0) => { for (let i = 0; i < P.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; const d = Math.max(Math.abs(x), Math.abs(y)); P.setZ(i, Math.sin(d * 9 + tt) * .006 + (1 - k) * Math.max(0, d - .05) * .5); } P.needsUpdate = true; geo.computeVertexNormals(); }; m.dobra(abre); return m; }

// ============================================================= A RACHADURA (sempre a mesma forma: raio torto com três pontas)
// pontos normalizados (0..1) do traço principal e dos dois galhos
const RAIO = [[.08, .04], [.2, .16], [.17, .26], [.33, .38], [.3, .5], [.47, .58], [.44, .7], [.6, .8], [.58, .9], [.66, .97]];
const GALHO1 = [[.33, .38], [.48, .33], [.62, .4], [.78, .3]]; const GALHO2 = [[.47, .58], [.62, .62], [.72, .76], [.9, .78]];
const comp = (L) => { let s = 0; const c = [0]; for (let i = 1; i < L.length; i++) { s += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); c.push(s); } return { c, s }; };
function traco(x, L, w, h, f0, f1) { const { c, s } = comp(L); x.beginPath(); let ini = false;
  for (let i = 1; i < L.length; i++) { const a = c[i - 1] / s, b = c[i] / s; if (b < f0 || a > f1) continue; const ta = Math.max(0, (f0 - a) / (b - a)), tb = Math.min(1, (f1 - a) / (b - a));
    const p = (t) => [(L[i - 1][0] + (L[i][0] - L[i - 1][0]) * t) * w, (L[i - 1][1] + (L[i][1] - L[i - 1][1]) * t) * h]; const A = p(ta), B = p(tb); if (!ini) { x.moveTo(...A); ini = true; } x.lineTo(...B); } x.stroke(); }
/** Desenha a rachadura. e = { abre 0..1 (largura), fecha 0..1 (zíper, fecha do começo pro fim), t, ceus: [cores dentro], cor glow } */
export function desenhaRachadura(x, w, h, e = {}) { const ab = e.abre ?? 1, fe = e.fecha ?? 0, t = e.t ?? 0; if (ab <= 0 || fe >= 1) return; const W = Math.min(w, h) * .06 * ab;
  x.lineCap = 'round'; x.lineJoin = 'round'; const cores = e.ceus || ['#FF9A3A', '#2AD8C8', '#B85AFF', '#FFE07A'];
  const run = (L, k) => { // glow violeta
    x.shadowColor = e.cor || '#C89AFF'; x.shadowBlur = W * 1.6; x.strokeStyle = 'rgba(214,180,255,.9)'; x.lineWidth = W * 1.5 * k; traco(x, L, w, h, fe, 1); x.shadowBlur = 0;
    const g = x.createLinearGradient(0, 0, w, h); cores.forEach((c, i) => g.addColorStop(i / (cores.length - 1), c)); x.strokeStyle = g; x.lineWidth = W * k; traco(x, L, w, h, fe, 1);
    x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = Math.max(2, W * .18 * k); traco(x, L, w, h, fe, 1); };
  run(RAIO, 1); run(GALHO1, .62); run(GALHO2, .55);
  // estrelinhas/sóis dentro (pedaços de outros céus)
  x.fillStyle = '#FFF6C8'; for (let i = 0; i < 3; i++) { const p = RAIO[2 + i * 3]; if ((i + 1) / 4 < fe) continue; x.globalAlpha = .7 + .3 * Math.sin(t * 3 + i); x.beginPath(); x.arc(p[0] * w, p[1] * h, W * .22, 0, 7); x.fill(); } x.globalAlpha = 1; }
/** Rachadura 3D no céu (plano transparente brilhante, de frente pra câmera se o.billboard). upd(t, {abre, fecha}). Faíscas caindo como água. */
export function rachadura(c, w = 40, h = 30, pos = [0, 25, -60], o = {}) {
  const g = new THREE.Group(); g.position.set(...pos); c.add(g);
  const pl = canvasVivo(w, h, 768, (x, W, H, ab, fe, t) => desenhaRachadura(x, W, H, { abre: ab, fecha: fe, t, ceus: o.ceus, cor: o.cor }), { transp: true }); pl.renderOrder = 5; g.add(pl);
  const fundo = canvasVivo(w, h, 384, (x, W, H, ab, fe, t) => { x.globalAlpha = .85; desenhaRachadura(x, W, H, { abre: ab * 1.5, fecha: fe, t, ceus: ['#7A4ACA', '#3A2A8A', '#7A4ACA', '#3A2A8A'], cor: '#8A5AFF' }); }, { transp: true }); fundo.position.z = -.5; g.add(fundo);
  // faíscas: pingos de luz descendo das pontas
  const N = o.faiscas ?? 46; const fa = []; const pontas = [RAIO[3], RAIO[6], RAIO[9], GALHO1[3], GALHO2[3]];
  for (let i = 0; i < N; i++) { const s = sprite(i % 3 ? '#E8D4FF' : '#FFFFFF', w * .012 * (o.tamFaisca || 1), 0); s.renderOrder = 6; g.add(s); fa.push({ s, p: pontas[i % pontas.length], ph: (i * .37) % 1, dx: ((i * 53) % 17 - 8) / 8 }); }
  g.upd = (t, e = {}) => { const ab = e.abre ?? 1, fe = e.fecha ?? 0; pl.upd(ab, fe, t); fundo.upd(ab, fe, Math.floor(t * 4) / 4); if (o.billboard && e.cam) g.quaternion.copy(e.cam.quaternion);
    fa.forEach((f, i) => { const u = (t * (o.velFaisca || .45) + f.ph) % 1; const vivo = ab > .2 && fe < .95; f.s.position.set((f.p[0] - .5) * w + f.dx * u * w * .02, (.5 - f.p[1]) * h - u * u * h * (o.queda || .9), .2); f.s.material.opacity = vivo ? (1 - u) * .9 * ab : 0; }); };
  g.upd(0); return g;
}

// ============================================================= SALA DA AVÓ: TV de tubo, cômoda, relógio cuco, xícara
/** TV de tubo com antena. tela: draw(x,w,h,t). tv.upd(t, ligada 0..1) — desligar = encolhe num pontinho branco. */
export function tvTubo(draw) { const g = new THREE.Group(); g.add(rb(.72, .58, .52, '#6A4A32', 0, .29, 0, { out: .01, r: .05 })); g.add(rb(.6, .46, .02, '#2A2A2E', -.04, .3, .262, { r: .03 }));
  for (let i = 0; i < 3; i++) g.add(cyl(.018, .018, .02, '#C8C0B0', .3, .44 - i * .07, .265, { rot: [PI / 2, 0, 0], seg: 10 }));
  for (const s of [-1, 1]) { const a = cyl(.006, .006, .5, '#B8BCC4', s * .1, .78, -.05, { seg: 6 }); a.rotation.z = s * .5; g.add(a); } g.add(sph(.05, '#3A3A40', 0, .6, -.05, { seg: 10 }));
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 240; const x = cv.getContext('2d'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(.54, .41), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); sc.position.set(-.04, .3, .273); g.add(sc); const luz = new THREE.PointLight('#9AC8FF', 1.2, 2.2, 1.6); luz.position.set(0, .3, .6); g.add(luz); let ult = '';
  g.upd = (t, on = 1) => { const k = `${Math.floor(t * 12)}|${on.toFixed(2)}`; if (k === ult) return; ult = k; x.fillStyle = '#000'; x.fillRect(0, 0, 320, 240);
    if (on >= .999) { (draw || novela)(x, 320, 240, t); for (let y = 0; y < 240; y += 3) { x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, y, 320, 1); } }
    else if (on > 0) { const sy = Math.max(.012, (on - .15) / .85), sx = on < .15 ? on / .15 : 1; x.fillStyle = '#FFFFFF'; x.fillRect(160 - 160 * sx, 120 - 120 * sy, 320 * sx, 240 * sy); if (on < .15) { x.beginPath(); x.arc(160, 120, 10 * on / .15 + 2, 0, 7); x.fill(); } }
    luz.intensity = 1.2 * Math.min(1, on * 2); tx.needsUpdate = true; }; g.upd(0); return g; }
/** Novela genérica (dois personagens em silhueta e um coração). */
export function novela(x, w, h, t) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#F0A8C8'); g.addColorStop(1, '#8A3A6A'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const s = (cx, cor, inc) => { x.save(); x.translate(cx, h * .9); x.rotate(inc); x.fillStyle = cor; x.beginPath(); x.ellipse(0, -h * .62, h * .12, h * .14, 0, 0, 7); x.fill(); x.fillRect(-h * .14, -h * .5, h * .28, h * .5); x.restore(); };
  const a = Math.sin(t * .8) * .06; s(w * .36, '#3A1A2A', .08 + a); s(w * .64, '#2A1222', -.08 - a); x.fillStyle = '#FF3A6A'; x.globalAlpha = .6 + .4 * Math.sin(t * 3); x.font = fonte(900, 50); x.textAlign = 'center'; x.fillText('♥', w / 2, h * .3); x.globalAlpha = 1; }
/** Cômoda antiga de madeira escura (3 gavetas; a de baixo = "terceira", abre com c.abre(k)). Toalhas e o lenço dentro. */
export function comoda() { const g = new THREE.Group(); const mad = '#4A2E1E'; g.add(rb(1.1, .9, .5, mad, 0, .45, 0, { out: .01, r: .02 })); g.add(rb(1.16, .05, .54, '#3A2216', 0, .92, 0, { r: .02 }));
  const gav = []; for (let i = 0; i < 3; i++) { const d = new THREE.Group(); d.position.set(0, .75 - i * .26, .0); g.add(d); d.add(rb(1.0, .22, .46, '#5A3A26', 0, 0, .03, { out: .006, r: .015 })); for (const s of [-1, 1]) d.add(sph(.025, '#E2B640', s * .28, 0, .265, { seg: 10 }));
    if (i === 2) { d.add(rb(.9, .1, .4, '#F4F0E8', 0, .04, 0, { r: .03 })); d.add(rb(.9, .06, .4, '#B8D8F0', 0, .1, 0, { r: .02 })); } gav.push(d); }
  for (const x0 of [-.5, .5]) for (const z0 of [-.2, .2]) g.add(cyl(.03, .025, .08, '#2A1810', x0, -.02, z0, { seg: 8 }));
  g.gavetas = gav; g.abre = (k, i = 2) => { gav[i].position.z = k * .32; }; return g; }
/** Relógio cuco de madeira (ponteiros h:m). */
export function cuco() { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-.2, 0); sh.lineTo(.2, 0); sh.lineTo(.2, .3); sh.lineTo(0, .46); sh.lineTo(-.2, .3); sh.closePath();
  g.add(tm(new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: false }), '#6A3E22', { out: .008, pos: [0, 0, -.06] })); g.add(tm(new THREE.CircleGeometry(.12, 28), '#F4EEDC', { pos: [0, .2, .065] }));
  g.add(bx(.08, .07, .02, '#3A2214', 0, .38, .07)); g.add(sph(.03, '#E8C040', 0, .38, .085, { seg: 10 }));
  for (const s of [-1, 1]) { g.add(cyl(.005, .005, .4, '#C8A040', s * .05, -.2, .02, { seg: 6 })); g.add(cyl(.03, .02, .1, '#6A3E22', s * .05, -.42, .02, { seg: 8 })); }
  const H = new THREE.Group(), M = new THREE.Group(); H.position.set(0, .2, .07); M.position.set(0, .2, .072); H.add(bx(.012, .07, .004, '#1A1410', 0, .03, 0)); M.add(bx(.008, .1, .004, '#1A1410', 0, .045, 0)); g.add(H, M);
  g.hora = (h, m) => { M.rotation.z = -m / 60 * PI * 2; H.rotation.z = -((h % 12) + m / 60) / 12 * PI * 2; }; g.hora(17, 16); return g; }
/** Xícara de café (vapor via sprites: x.upd(t)). */
export function xicara() { const g = new THREE.Group(); g.add(cyl(.045, .035, .07, '#F4F1EA', 0, .035, 0, { seg: 18, out: .004 })); g.add(cyl(.04, .04, .005, '#4A2A1A', 0, .066, 0, { seg: 18 })); g.add(cyl(.07, .07, .008, '#F4F1EA', 0, .004, 0, { seg: 20 }));
  g.add(tm(new THREE.TorusGeometry(.02, .006, 6, 12), '#F4F1EA', { pos: [.05, .04, 0], rot: [0, 0, 0] }));
  const V = []; for (let i = 0; i < 6; i++) { const s = sprite('#FFFFFF', .05, 0); g.add(s); V.push(s); } g.upd = (t) => V.forEach((s, i) => { const u = (t * .4 + i / 6) % 1; s.position.set(Math.sin(u * 6 + i) * .015, .08 + u * .22, 0); s.scale.setScalar(.04 + u * .06); s.material.opacity = Math.sin(u * PI) * .35; }); g.upd(0); return g; }

// ============================================================= CARRUAGEM IMPERIAL + CAVALOS BRANCOS
export function cavalo(cor = '#F4F2EE') { const m = mula({ cor }); const tira = new Set(['7a5a3a', '8a6a42', 'c8b890']); m.corpo.traverse((n) => { if (n.isMesh && n.material?.color && tira.has(n.material.color.getHexString())) n.visible = false; });
  m.g.scale.setScalar(1.25); const crina = new THREE.Group(); m.cab.parent.add(crina); for (let i = 0; i < 6; i++) crina.add(rb(.05, .14, .1, '#D8D4CC', 0, .3 - i * .03, .1 - i * .06, { r: .02 })); m.corpo.add(rb(.5, .06, .3, '#B0142A', 0, .36, 0, { out: .006 })); m.g.userData.movel = 'cavalo'; return m; }
export function carruagem() { const g = new THREE.Group(); const o = ouroM(); const caixa = rb(1.4, 1.1, 2.0, '#E8C048', 0, 1.25, 0, { out: .014, r: .18 }); caixa.material = o; g.add(caixa); g.add(rb(1.5, .12, 2.1, '#8A1020', 0, 1.86, 0, { r: .05 }));
  for (const s of [-1, 1]) { g.add(rb(.02, .5, .7, '#6AA8D8', s * .71, 1.35, 0, { r: .01 })); const br = new THREE.Mesh(new THREE.CircleGeometry(.22, 24), new THREE.MeshToonMaterial({ map: toonTex(ctex(128, 128, (x, w, h) => { x.fillStyle = '#1E6A3A'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill(); x.fillStyle = '#F2C040'; x.beginPath(); x.moveTo(30, 80); x.lineTo(24, 46); x.lineTo(44, 62); x.lineTo(64, 34); x.lineTo(84, 62); x.lineTo(104, 46); x.lineTo(98, 80); x.fill(); })).map }));
    br.position.set(s * .72, 1.0, -.6); br.rotation.y = s * PI / 2; g.add(br); }
  const R = []; for (const [x0, z0, r] of [[-.78, .75, .42], [.78, .75, .42], [-.78, -.75, .52], [.78, -.75, .52]]) { const w = new THREE.Group(); w.position.set(x0, r, z0); g.add(w); const ar = tm(new THREE.TorusGeometry(r, .04, 8, 24), '#5A2A12', { rot: [0, PI / 2, 0], out: .004 }); w.add(ar); for (let i = 0; i < 6; i++) { const rr = bx(.02, r * 2, .02, '#E2B640'); rr.rotation.x = i * PI / 6; w.add(rr); } R.push({ w, r }); }
  g.add(rb(.5, .12, .5, '#5A2A12', 0, 1.6, 1.3, { r: .03 })); g.add(cyl(.03, .03, 1.6, '#5A2A12', 0, .9, 1.9, { rot: [PI / 2, 0, 0], seg: 8 }));
  g.anda = (d) => R.forEach(({ w, r }) => { w.rotation.x = d / r; }); return g; }

// ============================================================= QUADRO DA PRINCESA (óleo, moldura dourada, placa)
export function desenhaPrincesa(x, w, h, o = {}) { const g = x.createRadialGradient(w / 2, h * .4, 10, w / 2, h * .45, w * .8); g.addColorStop(0, '#5A3A2A'); g.addColorStop(1, '#1E120C'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  // vestido branco
  x.fillStyle = '#F4F0E6'; x.beginPath(); x.moveTo(w * .5, h * .52); x.bezierCurveTo(w * .2, h * .7, w * .12, h * .95, w * .08, h); x.lineTo(w * .92, h); x.bezierCurveTo(w * .88, h * .95, w * .8, h * .7, w * .5, h * .52); x.fill();
  x.fillStyle = '#E8E0D0'; x.fillRect(w * .4, h * .46, w * .2, h * .12); x.fillStyle = '#E0B092'; x.fillRect(w * .46, h * .4, w * .08, h * .08);
  // cabeça (formato da avó jovem) + coque escuro + tiara
  x.fillStyle = '#3A2418'; x.beginPath(); x.ellipse(w * .5, h * .26, w * .17, h * .13, 0, PI * 1.05, PI * 1.95); x.fill(); x.beginPath(); x.arc(w * .5, h * .12, w * .07, 0, 7); x.fill();
  x.fillStyle = '#E0B092'; x.beginPath(); x.ellipse(w * .5, h * .3, w * .15, h * .12, 0, 0, 7); x.fill();
  x.fillStyle = '#F2C040'; x.beginPath(); x.moveTo(w * .38, h * .2); x.lineTo(w * .44, h * .15); x.lineTo(w * .5, h * .19); x.lineTo(w * .56, h * .15); x.lineTo(w * .62, h * .2); x.lineTo(w * .62, h * .215); x.lineTo(w * .38, h * .215); x.fill();
  x.fillStyle = '#2A1A14'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(w * (.5 + s * .055), h * .29, w * .014, h * .016, 0, 0, 7); x.fill(); }
  x.strokeStyle = '#A84A4A'; x.lineWidth = w * .01; x.beginPath(); x.arc(w * .5, h * .33, w * .04, .3, PI - .3); x.stroke();
  x.fillStyle = '#4A2A1E'; x.beginPath(); x.arc(w * .535, h * .385, w * (o.pintaG ? .012 : .008), 0, 7); x.fill(); // pinta no queixo
  // pinceladas
  x.globalAlpha = .08; for (let i = 0; i < 300; i++) { x.fillStyle = i % 2 ? '#FFFFFF' : '#000000'; x.fillRect((i * 97) % w, (i * 61) % h, 18, 3); } x.globalAlpha = 1; }
export function quadroPrincesa(w = 2.2, h = 2.9) { const g = new THREE.Group(); const o = ouroM(); g.add(rb(w + .3, h + .3, .12, '#C8A040', 0, 0, 0, { out: .012, r: .04 })); g.children[0].material = o;
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: toonTex(ctex(512, 680, (x, W, H) => desenhaPrincesa(x, W, H))).map })); tela.position.z = .065; g.add(tela);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .26), new THREE.MeshToonMaterial({ map: toonTex(ctex(512, 102, (x, W, H) => { x.fillStyle = '#D8B040'; x.fillRect(0, 0, W, H); x.strokeStyle = '#8A6410'; x.lineWidth = 6; x.strokeRect(4, 4, W - 8, H - 8); x.fillStyle = '#3A2A10'; x.font = fonte(800, 26, 'Fraunces'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PRINCESA MARIA APARECIDA', W / 2, H * .34); x.font = fonte(700, 17, 'Inter'); x.fillText('FUGIU DO PALÁCIO EM 1974 LEVANDO O SEGUNDO CONTROLE', W / 2, H * .7); })).map, emissive: '#3A2A08', emissiveIntensity: .3 }));
  pl.position.set(0, -h / 2 - .35, .07); g.add(pl); g.placa = pl; return g; }
