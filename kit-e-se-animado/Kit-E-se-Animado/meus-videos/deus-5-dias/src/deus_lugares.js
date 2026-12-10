// Cenários de fora de casa: ponto de ônibus na chuva, pátio da escola (céu rosa de sorvete), sala de aula,
// corredor/recepção do hospital (lotado ou vazio), rua do bairro (buracos, esgoto, posto de saúde), mercado.
import * as THREE from 'three';
import { toon, tm, rb, bx, cyl, sph, ctex, toonTex, luzToon } from './motor/toon.js';
import { rng } from './motor/core.js';
import { piso as pisoTex, reboco } from '../../../mundo/cidade/texturas.js';
import { maca, suporteSoro, onibusParado } from '../../../mundo/cidade/publicos.js';
import * as M from '../../../mundo/cidade/moveis.js';
import { rua, patio, salaAula, ceu } from './lugares2.js';
import { pontoOnibus } from './vida.js';
import { cadeiraPlastico } from './objs.js';
export { rua, patio, salaAula, ceu, onibusParado };

const rep = (t, a, b) => { const n = t.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(a, b); n.needsUpdate = true; return n; };
const plano = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; return m; };
const txt = (x, s, cx, cy, size, cor, peso = 900) => { x.fillStyle = cor; x.font = `${peso} ${size}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };

export const CEU_ROSA = [[0, '#E86AA8'], [.45, '#F7A8CC'], [.55, '#FFD8E8'], [1, '#F4C0D8']];
export const CEU_CHUVA = [[0, '#4A5462'], [.45, '#6E7886'], [.55, '#8A939E'], [1, '#7A848E']];

/** Ponto de ônibus na rua do bairro. Abrigo em (-5.3, 0, 0) olhando pra rua (+x). o.chuva: céu cinza e chão molhado. */
export function ponto(c, o = {}) {
  const R = rua(c, { tipo: 'casas', hora: 'dia', seed: 12, passaros: !o.chuva, carros: [[1, -22, '#3E7CC8'], [-1, -16, '#F4F1EA'], [1, 20, '#5AA84E']] });
  if (o.chuva) { ceu(c, CEU_CHUVA, 210); c.fog = new THREE.Fog('#7A848E', 20, 90); R.luz.intensity = .7;
    const poca = new THREE.Mesh(new THREE.PlaneGeometry(8, 30), new THREE.MeshBasicMaterial({ color: '#9AB0C8', transparent: true, opacity: .16, depthWrite: false })); poca.rotation.x = -Math.PI / 2; poca.position.set(0, .012, 0); c.add(poca); R.molhado = poca; }
  const ab = pontoOnibus(); ab.position.set(-5.3, .16, 0); ab.rotation.y = Math.PI / 2; c.add(ab);
  const bus = onibusParado('#2E6FB8', 'ESCOLA / CENTRO'); bus.position.set(2, 0, -40); c.add(bus);
  return { ...R, abrigo: ab, bus };
}

/** Pátio da escola; o.rosa: céu cor-de-rosa (chuva de sorvete). */
export function escola(c, o = {}) { const P = patio(c); if (o.rosa) { ceu(c, CEU_ROSA, 210); } return P; }

/** Hospital: recepção (balcão em z=3) + corredor comprido para -z. o.cheio 0..1 = quanto está lotado (macas, gente no chão).
 *  Devolve as posições das macas/leitos para pôr pacientes: H.vagas = [{x,z,ry,tipo}]. */
export function hospital(c, o = {}) {
  luzToon(c, { r: 12, pos: [3, 9, 4], ki: .9, hemi: 1.3, sky: '#EAF6FF', key: '#F4FAFF' }); c.add(new THREE.AmbientLight('#E8F4FF', .5));
  const g = new THREE.Group(); c.add(g); const W = 4.2, L = 22, H = 3; const R = rng(5);
  g.add(plano(W, L, toonTex(rep(pisoTex('ceramica', '#E4E8E8', '#D4DADA'), 4, 22)), 0, 0, -L / 2 + 4, -Math.PI / 2));
  const pm = toonTex(rep(reboco('#EEF2F0'), 6, 1));
  for (const s of [-1, 1]) { g.add(plano(L, 1.0, toon('#8FC8C0'), s * W / 2, .5, -L / 2 + 4, 0, -s * Math.PI / 2)); g.add(plano(L, 2.0, pm, s * W / 2, 2.0, -L / 2 + 4, 0, -s * Math.PI / 2)); g.add(bx(.04, .06, L, '#6AA8A0', s * (W / 2 - .02), 1.0, -L / 2 + 4)); }
  g.add(plano(W, L, toon('#F4F6F4'), 0, H, -L / 2 + 4, Math.PI / 2)); g.add(plano(W, H, pm, 0, H / 2, -L + 4)); const fr = plano(W, H, pm, 0, H / 2, 4, 0, Math.PI); g.add(fr);
  // placa
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .35), toonTex(ctex(720, 140, (x) => { x.fillStyle = '#2E7AB8'; x.fillRect(0, 0, 720, 140); txt(x, 'PRONTO-SOCORRO', 360, 74, 64, '#F4F6F8'); }))); pl.position.set(0, 2.6, -L + 4.02); g.add(pl);
  // recepção: balcão na entrada
  const bal = new THREE.Group(); bal.position.set(1.2, 0, 2.4); g.add(bal); bal.add(rb(1.6, 1.05, .5, '#D8E4EC', 0, .525, 0, { out: .01 })); bal.add(bx(1.7, .05, .6, '#6AA8C8', 0, 1.07, 0)); bal.add(rb(.4, .3, .05, '#2A2E34', -.3, 1.25, -.1));
  const rec = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .3), toonTex(ctex(480, 120, (x) => { x.fillStyle = '#F4F6F8'; x.fillRect(0, 0, 480, 120); txt(x, 'RECEPÇÃO', 240, 64, 60, '#2E7AB8'); }))); rec.position.set(1.2, 2.4, 3.98); rec.rotation.y = Math.PI; g.add(rec);
  // luzes fluorescentes (piscam com o.pisca)
  const lamp = []; for (let i = 0; i < 6; i++) { const z = 2 - i * 3.6; const m = bx(1.4, .04, .22, '#FFFFFF', 0, H - .03, z); m.material = toon('#FFFFFF', { emissive: '#F4FAFF', emissiveIntensity: .9 }); g.add(m); const l = new THREE.PointLight('#F0F8FF', 3.2, 7, 1.6); l.position.set(0, 2.6, z); g.add(l); lamp.push([m, l]); }
  // cadeiras de espera encostadas na parede da esquerda
  for (let i = 0; i < 8; i++) { const k = cadeiraPlastico(); k.position.set(-W / 2 + .3, 0, 1.6 - i * .55); k.rotation.y = Math.PI / 2; k.scale.y = .65; g.add(k); }
  // macas e leitos ao longo do corredor (lotado)
  const vagas = []; const macas = [];
  for (let i = 0; i < 7; i++) { const z = -1 - i * 2.4; for (const s of [1]) { const m = maca(); m.position.set(s * (W / 2 - .55), 0, z); m.rotation.y = Math.PI / 2; g.add(m); macas.push(m); vagas.push({ x: s * (W / 2 - .55), z, ry: Math.PI / 2, tipo: 'maca', m }); } }
  for (let i = 0; i < 4; i++) { const so = suporteSoro(); so.position.set(W / 2 - .2, 0, -2 - i * 4.8); g.add(so); }
  // colchonetes no chão (gente deitada no chão quando lotado)
  const chao = []; for (let i = 0; i < 4; i++) { const ch = rb(.7, .08, 1.8, '#4A8AC8', -W / 2 + .55, .04, -5.5 - i * 2.8, { out: .005 }); g.add(ch); chao.push(ch); vagas.push({ x: -W / 2 + .55, z: -5.5 - i * 2.8, ry: 0, tipo: 'chao', m: ch }); }
  const pisca = (t, f = 1) => lamp.forEach(([m, l], i) => { const on = f && i === 2 ? (Math.sin(t * 37) > -.2 || Math.sin(t * 5.3) > .3) : true; m.material.emissiveIntensity = on ? .9 : .1; l.intensity = on ? 3.2 : .4; });
  const frente = (v) => { fr.visible = v; };
  return { g, W, L, H, vagas, macas, chao, balcao: bal, pisca, frente };
}

/** Rua do bairro com buraco (fecha como zíper), esgoto a céu aberto e o posto de saúde com grade. o.conserto 0..1 de cada coisa via R.set*. */
export function bairro(c, o = {}) {
  const R = rua(c, { tipo: 'casas', hora: o.hora || 'manha', seed: 21, carros: [[1, -30, '#F2C230'], [-1, -20, '#3E7CC8']] });
  // buraco no asfalto
  const bt = ctex(256, 256, (x) => { x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, 256, 256); const gr = x.createRadialGradient(128, 128, 20, 128, 128, 120); gr.addColorStop(0, '#1A1612'); gr.addColorStop(.7, '#3A322A'); gr.addColorStop(1, 'rgba(60,52,44,0)'); x.fillStyle = gr; x.beginPath(); x.ellipse(128, 128, 120, 90, .2, 0, 7); x.fill(); });
  const buraco = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false })); buraco.rotation.x = -Math.PI / 2; buraco.position.set(1.2, .012, 4); c.add(buraco);
  const ziper = new THREE.Group(); ziper.position.set(1.2, .015, 4); c.add(ziper); const dentes = []; for (let i = 0; i < 16; i++) { const d = bx(.08, .01, .14, '#C9A030', -1 + i * .13, 0, (i % 2 ? .05 : -.05)); ziper.add(d); dentes.push(d); }
  // esgoto a céu aberto: faixa verde-escura escorrendo pela calçada/sarjeta
  const es = new THREE.Mesh(new THREE.PlaneGeometry(.5, 8), new THREE.MeshBasicMaterial({ color: '#4A5A2E', transparent: true, opacity: .85, depthWrite: false })); es.rotation.x = -Math.PI / 2; es.position.set(-R.RW / 2 + .3, .013, -2); c.add(es);
  // posto de saúde (lado direito), grade enferrujada que sobe, luzes, prateleiras de remédio
  const ps = new THREE.Group(); ps.position.set(R.RW / 2 + R.CW + .02, .16, -10); ps.rotation.y = -Math.PI / 2; c.add(ps);
  ps.add(plano(6, 3.2, toonTex(rep(reboco('#E8F0EC'), 3, 2)), 0, 1.6, -.05));
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(4, .6), toonTex(ctex(800, 120, (x) => { x.fillStyle = '#2E8A5A'; x.fillRect(0, 0, 800, 120); txt(x, 'POSTO DE SAÚDE', 400, 64, 64, '#F4F6F8'); }))); placa.position.set(0, 2.85, .02); ps.add(placa);
  const vao = plano(3.2, 2.1, toon('#1E2228'), 0, 1.05, -.02); ps.add(vao);
  const prat = new THREE.Group(); ps.add(prat); prat.position.set(0, 0, -.6); for (let k = 0; k < 3; k++) { prat.add(bx(2.8, .03, .3, '#C9CED6', 0, .5 + k * .5, 0)); }
  const remedios = []; for (let k = 0; k < 3; k++) for (let j = 0; j < 14; j++) { const r = bx(.12, .16, .1, ['#F4F6F8', '#E2443A', '#3E7CC8', '#F2C230', '#5AA84E'][(j + k) % 5], -1.3 + j * .2, .6 + k * .5, 0, { out: .002 }); prat.add(r); remedios.push(r); }
  const luzP = new THREE.PointLight('#F4FAFF', 0, 5, 1.6); luzP.position.set(0, 2, .5); ps.add(luzP);
  const grade = new THREE.Group(); ps.add(grade); for (let i = 0; i < 16; i++) grade.add(bx(.2, 2.1, .02, i % 2 ? '#8A5A3A' : '#9A6A48', -1.5 + i * .2, 1.05, .04)); grade.add(bx(3.3, .08, .05, '#6A4A30', 0, 2.1, .06));
  const set = { buraco: (k) => { buraco.scale.set(1 - .98 * k, 1 - .98 * k, 1); buraco.visible = k < .99; dentes.forEach((d, i) => { d.visible = k > .02 && k < .98; d.position.x = -1 + i * .13; d.position.z = (i % 2 ? .05 : -.05) * (1 - Math.min(1, Math.max(0, k * 16 - i))); }); ziper.scale.setScalar(1 - .8 * k); },
    esgoto: (k) => { es.material.opacity = .85 * (1 - k); es.visible = k < .99; },
    posto: (k, r = k) => { grade.position.y = 2.1 * Math.min(1, k * 1.2); grade.visible = k < .98; luzP.intensity = 3 * k; vao.material.color.set(k > .3 ? '#DDE8F0' : '#1E2228'); remedios.forEach((m, i) => { m.visible = i / remedios.length < r; }); } };
  set.buraco(0); set.esgoto(0); set.posto(0, 0);
  return { ...R, set, buraco, esgoto: es, postoSaude: ps };
}
