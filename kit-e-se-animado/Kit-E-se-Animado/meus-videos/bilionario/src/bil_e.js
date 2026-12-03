// ATO E — a queda (falas 33 a 40): a polícia de madrugada, a acusação do Ricardo, tudo congelado, o fundo do poço na casa antiga, o Tiago com pão e a gota que faz ele pensar.
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, vivoS, andar, sentar, clamp, lerp, easeIO, easeOut, smooth, cabeca, mesaEscura, G, RICO, CINZA, GRAO, tela2D, rp, camK, cam2 } from './bil_comum.js';
import { GUI_PIJAMA, GUI_MOLETOM, MAE, RICARDO, DELEGADA, POLICIAL, TIAGO_CASA, FESTA } from './bil_elenco.js';
import { mansaoFachada, mansaoSala, casaAntiga, escritorioAdv, garagem, caixaSala } from './bil_lugares.js';
import { documento, fitaInterdicao, travaRoda, sacoPao, celularB, pCapa, retrato, txt } from './bil_pecas.js';
import { pQuadro } from './bil_extra.js';
import { tela } from './objetos.js';
import { rb, bx, cyl, sph, toon, luzToon } from './motor/toon.js';
import { sentado } from './cf.js';

const FRIO = { ...CINZA, sat: .45 };
/** Parede escura atrás da porta da mansão (para a porta abrir pra dentro de casa e não pra parede). */
function vaoPorta(c) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.75), new THREE.MeshBasicMaterial({ color: '#1A1620' })); m.position.set(0, 1.4, -1.46); c.add(m); const l = new THREE.PointLight('#FFD8A0', .8, 3, 1.5); l.position.set(0, 2.2, -1.2); c.add(l); }
/** Delegada + policiais na porta da mansão de madrugada. */
function batida(c, o = {}) {
  const F = mansaoFachada(c, { madrugada: true, policia: true }); vaoPorta(c);
  const d = ator(c, DELEGADA, o.dx ?? .3, o.dz ?? .35, Math.PI); const P = (o.pol || [[-.9, 1.0], [-1.7, 1.6]]).map(([x, z], i) => ator(c, POLICIAL(i + 2), x, z, Math.PI));
  const g = o.semGui ? null : ator(c, GUI_PIJAMA, 0, -1.25, 0); return { F, d, P, g };
}
/** Sala da casa antiga, de noite e fria: Guilherme sentado no chão encostado no sofá velho. */
const GX = 1.4, GZ = .38;
function chao(c, o = {}) { const H = casaAntiga(c, { noite: o.noite ?? true, per: o.per }); const g = ator(c, GUI_MOLETOM, GX, GZ, Math.PI); return { H, g }; }
const sentaChao = (p, t, s = 1, extra = {}) => p.pose(soma(G.sentadoChao, vivoS(t, 1, .15), extra));
/** Desenho de uma gota grande com um "reflexo" dentro (para a montagem da gota). */
function gotaCena(x, w, h, i, t) {
  const cx = w / 2, cy = h * .6, r = h * .3; x.fillStyle = '#05080C'; x.fillRect(0, 0, w, h);
  x.save(); x.beginPath(); x.moveTo(cx, cy - r * 1.55); x.bezierCurveTo(cx + r * .5, cy - r * .9, cx + r, cy - r * .3, cx + r, cy + r * .1); x.arc(cx, cy + r * .1, r, 0, Math.PI); x.bezierCurveTo(cx - r, cy - r * .3, cx - r * .5, cy - r * .9, cx, cy - r * 1.55); x.closePath(); x.clip();
  const bg = x.createRadialGradient(cx, cy, r * .1, cx, cy, r * 1.4); bg.addColorStop(0, '#2A4A5A'); bg.addColorStop(1, '#081018'); x.fillStyle = bg; x.fillRect(0, 0, w, h);
  x.translate(cx, cy + r * .1); x.scale(1 + Math.sin(t * 9) * .03, 1); const s = r * .9;
  if (i === 0) { // corredor 7
    x.fillStyle = '#E8E4DA'; x.fillRect(-s, -s, s * 2, s * 2); x.fillStyle = '#C8302A'; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(sx * s, -s * .8); x.lineTo(sx * s * .15, -s * .1); x.lineTo(sx * s * .15, s * .2); x.lineTo(sx * s, s * .9); x.fill(); }
    x.fillStyle = '#1E7A44'; x.fillRect(-s * .35, -s * .75, s * .7, s * .3); txt(x, '7', 0, -s * .6, s * .24, '#FFFFFF', 900);
  } else if (i === 1) { // banana
    x.fillStyle = '#2A2A1A'; x.fillRect(-s, -s, s * 2, s * 2); x.strokeStyle = '#F2D230'; x.lineWidth = s * .28; x.lineCap = 'round'; x.beginPath(); x.arc(0, -s * .5, s * .8, .5, 2.6); x.stroke(); x.strokeStyle = '#5A4A1A'; x.lineWidth = s * .08; x.beginPath(); x.moveTo(s * .7, -s * .1); x.lineTo(s * .82, -s * .2); x.stroke();
  } else if (i === 2) { // envelope
    x.fillStyle = '#3A2A1E'; x.fillRect(-s, -s, s * 2, s * 2); x.fillStyle = '#E8D8B0'; x.fillRect(-s * .7, -s * .45, s * 1.4, s * .9); x.strokeStyle = '#B8A880'; x.lineWidth = 4; x.beginPath(); x.moveTo(-s * .7, -s * .45); x.lineTo(0, s * .1); x.lineTo(s * .7, -s * .45); x.stroke();
    x.fillStyle = '#B8201A'; x.beginPath(); x.arc(0, s * .08, s * .14, 0, 7); x.fill();
  } else { // caixão fechado
    x.fillStyle = '#8A8884'; x.fillRect(-s, -s, s * 2, s * 2); x.fillStyle = '#2A1A12'; x.beginPath(); x.moveTo(-s * .8, -s * .1); x.lineTo(-s * .6, -s * .35); x.lineTo(s * .6, -s * .35); x.lineTo(s * .8, -s * .1); x.lineTo(s * .6, s * .25); x.lineTo(-s * .6, s * .25); x.closePath(); x.fill(); x.fillStyle = '#C9A24A'; x.fillRect(-s * .5, -s * .06, s, s * .03);
  }
  x.restore(); x.save(); x.globalAlpha = .35; x.fillStyle = '#FFFFFF'; x.beginPath(); x.ellipse(cx - r * .45, cy - r * .35, r * .12, r * .3, -.5, 0, 7); x.fill(); x.restore();
  x.strokeStyle = 'rgba(180,230,255,.6)'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx, cy - r * 1.55); x.bezierCurveTo(cx + r * .5, cy - r * .9, cx + r, cy - r * .3, cx + r, cy + r * .1); x.arc(cx, cy + r * .1, r, 0, Math.PI); x.bezierCurveTo(cx - r, cy - r * .3, cx - r * .5, cy - r * .9, cx, cy - r * 1.55); x.stroke();
}

export const ATO_E = [
  // E1 — "Até que no oitavo mês, às seis da manhã": CARD DE TEMPO (relógio digital azul piscando).
  tela2D(T(33, 0), T(33, 9), (x, w, h, t, k) => { const bg = x.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#0A1028'); bg.addColorStop(1, '#1E2A50'); x.fillStyle = bg; x.fillRect(0, 0, w, h);
    txt(x, 'MÊS 8', w / 2, h * .3, h * .1, '#8AA8E8', 800); const pis = (t * 2) % 1 < .5; txt(x, pis ? '06:00' : '06 00', w / 2, h * .55, h * .26, '#BFD8FF', 900); x.fillStyle = '#8AA8E8'; x.fillRect(w * .3, h * .74, w * .4 * easeOut(clamp(k * 2)), 4); },
    { zoom: .08, fx: { bloom: .4, bloomT: .6, vig: .6 } }),
  // E2 — "a campainha da mansão tocou": a mansão de madrugada, luz azul, sirene chegando, a polícia andando até a porta.
  cena(T(33, 9), T(33, 14), { fov: 42 }, (c) => { const B = batida(c, { semGui: true });
    return (t, k, cm) => { B.F.sirene(t, smooth(clamp(k * 2))); const u = easeIO(k); B.F.portao.position.x = -5 * smooth(clamp(k * 4)); B.d.place(.3, lerp(3.2, .5, u), 0, Math.PI); B.d.pose(andar(t, { f: 1.4 })); rosto(B.d, null, t, 'bravo');
      B.P.forEach((p, i) => { p.place(i ? 1.5 : -.9, lerp(3.9, 1.2, u), 0, Math.PI); p.pose(andar(t + i * .4, { f: 1.4 })); rosto(p, null, t, 'bravo'); });
      cam(cm, [[0, [-4.6, 2.6, 9.4]], [1, [-3.2, 2.1, 7.6]]], [[0, [0, 2.4, -2]], [1, [0, 1.6, -1]]], u); return { exposure: .95, vig: .55 }; }; }),
  // E3 — "e não era entrega": close no botão da campainha, o dedo de luva apertando, sirene refletindo.
  cena(T(33, 14), T(34, 0), { fov: 30 }, (c) => { const B = batida(c, { semGui: true, dx: 1.5, dz: -.6, pol: [] }); const dedo = new THREE.Group(); c.add(dedo); dedo.add(cyl(.016, .018, .12, '#16161A', 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 10, out: .003 })); dedo.add(sph(.017, '#16161A', 0, 0, -.06, { seg: 10 }));
    const cp = B.F.camp.position; return (t, k, cm) => { B.F.sirene(t, 1); B.d.visible = false; B.d.root.visible = false; const ap = [.25, .55, .8].some((q) => k > q && k < q + .12); dedo.position.set(cp.x, cp.y - .04, cp.z + (ap ? .1 : .18) + .02); B.F.botao.position.z = ap ? .012 : .02;
      cam(cm, [[0, [cp.x + .32, cp.y + .1, cp.z + .5]], [1, [cp.x + .22, cp.y + .06, cp.z + .38]]], [cp.x, cp.y - .03, cp.z], easeIO(k)); return { vig: .7, focus: .45, range: .25, exposure: 1.05 }; }; }),
  // E4 — Delegada: "Guilherme, a gente tem um mandado de busca": a porta abre, ele de pijama e cabelo bagunçado; por cima do ombro dela.
  cena(T(34, 0), T(34, 8), { fov: 36 }, (c) => { const B = batida(c);
    return (t, k, cm) => { B.F.sirene(t, .7); B.F.abre(easeOut(clamp(k * 2.2))); fala(B.d, 'd', t, 'bravo', soma(vivo(t, 2, .4), { shR: [70, 10], elR: 40 })); B.P.forEach((p, i) => { p.pose(vivo(t, i + 4, .4)); rosto(p, null, t, 'bravo'); });
      B.g.pose(soma(vivo(t, 1, .4), { shR: [150, 20], elR: 120, headZ: -6 })); rosto(B.g, null, t, 'surpreso', { look: [.2, 0] });
      cam(cm, [[0, [1.75, 1.7, 1.9]], [1, [1.45, 1.6, 1.5]]], [[0, [0, 1.3, -1.1]], [1, [0, 1.32, -1.2]]], easeIO(k)); return { exposure: 1.05 }; }; }),
  // E5 — "o senhor está sendo investigado": a delegada de frente, mostrando o mandado (por trás dele).
  cena(T(34, 8), T(34, 14), { fov: 34 }, (c) => { const B = batida(c); const m = documento('MANDADO DE BUSCA', { carimbo: 'POLÍCIA CIVIL', cc: '#1E3A8A' }); c.add(m); B.F.abre(1);
    return (t, k, cm) => { B.F.sirene(t, .7); fala(B.d, 'd', t, 'bravo', soma(vivo(t, 2, .3), { shR: [88, 6], elR: 50 })); naMao(m, B.d, 'R', [0, -.02, .12], false); m.rotation.set(0, Math.PI, 0); m.scale.setScalar(1.4);
      B.P.forEach((p, i) => { p.pose(vivo(t, i + 4, .4)); rosto(p, null, t, 'bravo'); }); B.g.pose(vivo(t, 1, .3)); rosto(B.g, null, t, 'surpreso');
      cam(cm, [[0, [-.55, 1.55, -.95]], [1, [-.5, 1.52, -.75]]], [[0, [.3, 1.35, .35]], [1, [.28, 1.3, .35]]], easeIO(k)); return { exposure: 1.08 }; }; }),
  // E6 — "pela morte do senhor Armando Vitorino": TUM — zoom no rosto dele, policiais entrando.
  cena(T(34, 14), T(35, 0), { fov: 34 }, (c) => { const B = batida(c, { dx: 1.2, dz: .3, pol: [[-1.0, 2.0], [-1.6, 2.6]] }); B.F.abre(1);
    return (t, k, cm) => { B.F.sirene(t, .8); B.d.pose(vivo(t, 2, .3)); rosto(B.d, null, t, 'bravo'); B.P.forEach((p, i) => { const z = lerp(2.0 + i * .6, -.2 + i * .5, k); p.place(-1.0 - i * .4, z, 0, Math.PI); p.pose(andar(t + i, { f: 1.5 })); rosto(p, null, t, 'bravo'); });
      B.g.pose(soma(vivo(t, 1, .2), G.assustado)); rosto(B.g, null, t, 'medo', { look: [.3, 0] }); const z = easeOut(clamp(k * 5)); camK(cm, B.g, k, { d: [lerp(2.4, 1.7, z), 1.6], a: [12, 6], y: [0, 0], ease: false }); return { exposure: 1.05, vig: .6 + z * .1 }; }; }),

  // E7 — "O Ricardo tinha entrado na justiça com uma acusação pesada": ele assinando a ação no escritório de advocacia.
  cena(T(35, 0), T(35, 9), { fov: 36 }, (c) => { const E = escritorioAdv(c); const r = ator(c, RICARDO, 0, -1.4, 0); sentar(r, 0, -1.35, 0, .5); const d = documento('AÇÃO JUDICIAL', { nome: 'R. VITORINO' }); c.add(d); d.rotation.set(-Math.PI / 2, 0, 0); d.position.set(.05, .812, -.55); d.scale.setScalar(1.3);
    const caneta = cyl(.006, .006, .14, '#1A1A1E', 0, 0, 0, { seg: 6 }); c.add(caneta);
    return (t, k, cm) => { r.pose(sentado(soma(vivoS(t, 5, .3), { shR: [48, -8], elR: 70 + Math.sin(t * 9) * 6, headX: 16 }))); rosto(r, null, t, 'desconfiado', { look: [0, -.6], smile: .3 }); naMao(caneta, r, 'R', [0, -.05, .03]);
      cam(cm, [[0, [1.5, 1.6, 1.5]], [1, [1.0, 1.45, .9]]], [0, .95, -.8], easeIO(k)); return { sat: .95 }; }; }),
  // E8 — "que o Guilherme tinha manipulado um idoso doente": close no sorrisinho dele.
  cena(T(35, 9), T(35, 18), { fov: 34 }, (c) => { const E = escritorioAdv(c); const r = ator(c, RICARDO, 0, -1.4, 0); sentar(r, 0, -1.35, 0, .5);
    return (t, k, cm) => { r.pose(sentado(soma(vivoS(t, 5, .2), { shR: [40, 10], elR: 80 }))); rosto(r, null, t, 'feliz', { look: [.2, 0], smile: .5 }); camK(cm, r, k, { d: [2.1, 1.85], a: [-18, -8], y: [0, 0] }); return { sat: .9, vig: .6 }; }; }),
  // E9 — "convencido ele a trocar o testamento": a LUPA VERMELHA passando no testamento até o nome GUILHERME.
  tela2D(T(35, 18), T(35, 24), (x, w, h, t, k) => { x.fillStyle = '#2A2420'; x.fillRect(0, 0, w, h); const pw = h * .72, ph = h * .96, px = (w - pw) / 2, py = h * .02;
    const papel = () => { x.fillStyle = '#FAF6EC'; x.fillRect(px, py, pw, ph); txt(x, 'TESTAMENTO', w / 2, py + ph * .08, ph * .05, '#1A1A1E', 900, 'center', 'Fraunces'); x.fillStyle = '#9A9AA0'; for (let i = 0; i < 13; i++) x.fillRect(px + pw * .1, py + ph * (.16 + i * .04), pw * (.62 + (i % 3) * .1), 5);
      txt(x, 'herdeiro universal:', w / 2, py + ph * .74, ph * .032, '#5A5A64', 600); txt(x, 'GUILHERME SANTOS', w / 2, py + ph * .8, ph * .055, '#1A3A8A', 900); txt(x, 'A. Vitorino', w / 2 + pw * .2, py + ph * .92, ph * .05, '#1A1A1E', 700, 'center', 'Caveat'); };
    papel(); const u = easeIO(clamp(k * 1.4)); const lx = lerp(px + pw * .2, w / 2, u), ly = lerp(py + ph * .25, py + ph * .8, u), R = h * .15;
    x.save(); x.beginPath(); x.arc(lx, ly, R, 0, 7); x.clip(); x.translate(lx, ly); x.scale(1.8, 1.8); x.translate(-lx, -ly); papel(); x.restore();
    x.strokeStyle = '#D8201A'; x.lineWidth = 12; x.beginPath(); x.arc(lx, ly, R, 0, 7); x.stroke(); x.lineWidth = 22; x.lineCap = 'round'; x.beginPath(); x.moveTo(lx + R * .72, ly + R * .72); x.lineTo(lx + R * 1.5, ly + R * 1.5); x.stroke();
    if (k > .75) { x.fillStyle = 'rgba(216,32,26,.18)'; x.fillRect(0, 0, w, h); } }, { zoom: .06, fx: { vig: .6 } }),
  // E10 — "e que o Armando tinha morrido só três semanas depois de assinar": a linha do tempo no quadro; "3 SEMANAS" piscando em vermelho.
  tela2D(T(35, 24), T(35, 36), (x, w, h, t, k) => { pQuadro(x, w, h, .12 + .88 * easeIO(clamp(k * 1.25))); if (k > .55 && (t * 3) % 1 < .5) { x.strokeStyle = '#FF2A1A'; x.lineWidth = 10; x.strokeRect(w * .36, h * .17, w * .28, h * .27); } },
    { zoom: .1, pan: [.2, 0], fx: { vig: .55 } }),
  // E11 — "e a polícia achou isso muito estranho": a delegada de braço cruzado olhando o quadro de investigação.
  cena(T(35, 36), T(36, 0), { fov: 36 }, (c) => { luzToon(c, { r: 8, pos: [3, 6, 4], ki: .9, hemi: .9, sky: '#D8E4F0' }); c.add(new THREE.AmbientLight('#E8EEF4', .4)); const g = new THREE.Group(); c.add(g); caixaSala(g, 6, 5, 3, ['ceramica', '#B8BCC0', '#A0A4A8'], '#C8D0D8', { frente: false, rodape: '#5A6470' });
    const q = tela(2.4, 1.35, 1024, false); q.position.set(0, 1.65, -2.46); c.add(q); q.paint('q', (x, w, h) => pQuadro(x, w, h, 1)); g.add(rb(2.6, 1.55, .04, '#5A3A26', 0, 1.65, -2.49, { out: .005 }));
    const l = new THREE.PointLight('#FFF4E0', 1.2, 5, 1.4); l.position.set(0, 2.6, -1.4); c.add(l); const d = ator(c, DELEGADA, 1.5, -1.3, Math.atan2(-1.5, -1.15));
    return (t, k, cm) => { d.pose(soma(vivo(t, 2, .3), G.bracoCruzado, { headX: -4 })); rosto(d, null, t, 'desconfiado', { look: [-.3, .1] }); cam(cm, [[0, [-.6, 1.6, 1.3]], [1, [-.35, 1.55, .85]]], [[0, [.2, 1.55, -2.3]], [1, [.6, 1.5, -1.9]]], easeIO(k)); return { sat: .8, vig: .6 }; }; }),

  // E12 — "No mesmo dia, todas as contas foram congeladas": o CONTADOR verde congela, fica azul e trava, gelo rachando.
  tela2D(T(36, 0), T(36, 8), (x, w, h, t, k) => { const gelo = smooth(clamp((k - .25) / .35)); x.fillStyle = '#05100A'; x.fillRect(0, 0, w, h); if (gelo > 0) { x.fillStyle = `rgba(20,50,90,${gelo})`; x.fillRect(0, 0, w, h); }
    const v = 4327218902 + (k < .25 ? Math.floor(t * 9e5) % 9e6 : 0); const s = 'R$ ' + v.toLocaleString('pt-BR') + ',00'; const cor = gelo < .5 ? '#3AF07A' : '#9AD8FF';
    txt(x, 'SALDO', w / 2, h * .3, h * .06, gelo < .5 ? '#6AB88A' : '#8AB8E0', 800); txt(x, s, w / 2 + (k < .25 ? Math.sin(t * 60) * 2 : 0), h * .5, h * .1, cor, 900);
    if (gelo > 0) { x.strokeStyle = `rgba(220,245,255,${.8 * gelo})`; x.lineWidth = 3; const R = [[.5, .5, -.9], [.5, .5, .3], [.5, .5, 2.2], [.5, .5, 3.6], [.5, .5, 5.0]]; R.forEach(([cx, cy, a], i) => { let px = w * cx, py = h * cy; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 6; j++) { px += Math.cos(a + Math.sin(i * 3 + j) * .6) * w * .07 * gelo; py += Math.sin(a + Math.sin(i * 3 + j) * .6) * w * .07 * gelo; x.lineTo(px, py); } x.stroke(); });
      const fr = x.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, w * .62); fr.addColorStop(0, 'rgba(200,235,255,0)'); fr.addColorStop(1, `rgba(200,235,255,${.55 * gelo})`); x.fillStyle = fr; x.fillRect(0, 0, w, h); }
    if (k > .62) { x.save(); x.translate(w / 2, h * .74); x.rotate(-.06); const e = easeOut(clamp((k - .62) / .1)); x.scale(2 - e, 2 - e); x.globalAlpha = e; x.strokeStyle = '#E8F6FF'; x.lineWidth = 6; x.strokeRect(-w * .2, -h * .06, w * .4, h * .12); txt(x, 'CONTA CONGELADA', 0, 0, h * .055, '#E8F6FF', 900); x.restore(); } },
    { zoom: .08, fx: (t, k) => ({ bloom: .35, bloomT: .6, vig: .6, flash: k > .25 && k < .3 ? .35 : 0 }) }),
  // E13 — "a mansão interditada": fita amarela em X na porta da mansão.
  cena(T(36, 8), T(36, 11), { fov: 36 }, (c) => { const F = mansaoFachada(c); const f1 = fitaInterdicao(3.2), f2 = fitaInterdicao(3.2); for (const [f, r, y] of [[f1, .5, 1.55], [f2, -.5, 1.45]]) { f.position.set(0, y, -1.3); f.rotation.z = r; c.add(f); }
    return (t, k, cm) => { const e = easeOut(clamp(k * 3)); f1.scale.x = e; f2.scale.x = easeOut(clamp(k * 3 - .4)); cam(cm, [[0, [1.2, 1.6, 2.6]], [1, [.7, 1.5, 1.7]]], [0, 1.5, -1.4], easeIO(k)); return { sat: .75 }; }; }),
  // E14 — "os carros bloqueados": a trava amarela batendo na roda do carro esportivo.
  cena(T(36, 11), T(36, 14), { fov: 32 }, (c) => { const Gr = garagem(c); const bb = new THREE.Box3().setFromObject(Gr.carro); const zw = bb.max.z - (bb.max.z - bb.min.z) * .2; const tr = travaRoda(); c.add(tr); tr.scale.setScalar(1.3);
    return (t, k, cm) => { const q = easeOut(clamp(k * 4)); tr.position.set(bb.min.x - .03, (1 - q) * .5, zw); cam(cm, [[0, [bb.min.x - 1.7, .85, zw + 1.8]], [1, [bb.min.x - 1.35, .7, zw + 1.4]]], [bb.min.x + .2, .35, zw - .2], easeIO(k)); return { sat: .8, vig: .6, flash: k > .24 && k < .28 ? .2 : 0 }; }; }),
  // E15 — "e na TV, o repositor bilionário virou o repositor golpista": jornal da TV com a capa; BILIONÁRIO riscado, GOLPISTA escrito por cima.
  tela2D(T(36, 14), T(37, 0), (x, w, h, t, k) => { const kk = (t - T(36, 14)) / (T(37, 0) - T(36, 14)); const vira = (T(36, 20) - T(36, 14)) / (T(37, 0) - T(36, 14));
    x.fillStyle = '#0C1A3A'; x.fillRect(0, 0, w, h); x.fillStyle = '#16264E'; for (let i = 0; i < 10; i++) x.fillRect(0, i * h * .1, w, h * .05);
    const cw = h * .56, ch = h * .74; x.save(); x.translate(w * .1, h * .08); x.fillStyle = '#000'; x.fillRect(-6, -6, cw + 12, ch + 12); x.beginPath(); x.rect(0, 0, cw, ch); x.clip(); pCapa(x, cw, ch, { retrato: true, golpista: kk > vira }); x.restore();
    x.fillStyle = '#C8201A'; x.fillRect(0, h * .84, w, h * .1); txt(x, 'URGENTE', w * .09, h * .89, h * .045, '#FFFFFF', 900); x.fillStyle = '#FFFFFF'; x.fillRect(w * .17, h * .84, w * .83, h * .1);
    txt(x, 'O REPOSITOR', w * .38, h * .89, h * .05, '#1A1A1E', 900); const bx0 = w * .5, bx1 = w * .86; txt(x, 'BILIONÁRIO', (bx0 + bx1) / 2, h * .89, h * .05, '#1A1A1E', 900);
    if (kk > vira) { const r = clamp((kk - vira) / .12); x.strokeStyle = '#D8201A'; x.lineWidth = 9; x.beginPath(); x.moveTo(bx0, h * .895); x.lineTo(lerp(bx0, bx1, r), h * .885); x.stroke();
      if (kk > vira + .12) { const e = easeOut(clamp((kk - vira - .12) / .15)); x.save(); x.translate((bx0 + bx1) / 2, h * .79); x.rotate(-.08); x.scale(e, e); txt(x, 'GOLPISTA', 0, 0, h * .11, '#D8201A', 900, 'center', 'Caveat'); x.restore(); } }
    txt(x, 'AO VIVO', w * .85, h * .08, h * .04, '#FF3A2A', 900); x.fillStyle = (t * 2) % 1 < .5 ? '#FF3A2A' : '#5A1A1A'; x.beginPath(); x.arc(w * .79, h * .08, h * .015, 0, 7); x.fill();
    txt(x, 'INVESTIGADO POR', w * .74, h * .36, h * .05, '#BFD0F0', 800); txt(x, 'MORTE DE', w * .74, h * .43, h * .05, '#BFD0F0', 800); txt(x, 'BILIONÁRIO', w * .74, h * .5, h * .07, '#FFFFFF', 900); },
    { zoom: .09, fx: (t, k) => ({ vig: .55, sat: 1.05, flash: Math.abs(t - T(36, 20)) < .08 ? .3 : 0 }) }),

  // E16 — "E aí aconteceu o que sempre acontece": ele sozinho na sala enorme da mansão, tudo cinza.
  cena(T(37, 0), T(37, 7), { fov: 40 }, (c) => { const S = mansaoSala(c); const g = ator(c, GUI_MOLETOM, -1.2, -.85, 0); sentar(g, -1.2, -.85, 0, .46);
    return (t, k, cm) => { g.pose(sentado(soma(vivoS(t, 1, .2), { lean: 18, headX: 18, shR: [20, 10], elR: 70, shL: [20, 10], elL: 70 }))); rosto(g, null, t, 'triste', { look: [0, -.4] });
      cam(cm, [[0, [4.2, 3.2, 5.2]], [1, [3.4, 2.6, 4.2]]], [-1.2, .8, -.8], easeIO(k)); return { ...FRIO }; }; }),
  // E17 — "o celular parou de tocar": o celular em cima da mesa, tela apagada, nada.
  cena(T(37, 7), T(37, 12), { fov: 30, bg: '#0A0A0E' }, (c) => { mesaEscura(c, '#8A9AA4', '#E8F0F8'); const p = celularB(); c.add(p); p.rotation.x = -Math.PI / 2; p.position.y = .01; p.scale.setScalar(1.5);
    p.tela.paint('n', (x, w, h) => { x.fillStyle = '#0A0C10'; x.fillRect(0, 0, w, h); txt(x, '09:41', w / 2, h * .2, w * .2, '#8A94A0', 300); txt(x, 'Nenhuma notificação', w / 2, h * .5, w * .07, '#5A6470', 600); });
    return (t, k, cm) => { cam(cm, [[0, [.05, .55, .3]], [1, [.02, .42, .2]]], [0, .01, 0], easeIO(k)); return { ...FRIO, vig: .7 }; }; }),
  // E18 — "os amigos das festas sumiram": a foto da festa, os rostos virando pó um por um.
  tela2D(T(37, 12), T(37, 17), (x, w, h, t, k) => { x.fillStyle = '#1A1A1E'; x.fillRect(0, 0, w, h); const pw = w * .62, ph = h * .8, px = (w - pw) / 2, py = h * .08; x.save(); x.translate(w / 2, h / 2); x.rotate(-.03); x.translate(-w / 2, -h / 2);
    x.fillStyle = '#F4F1EA'; x.fillRect(px - 14, py - 14, pw + 28, ph + 60); const bg = x.createLinearGradient(0, py, 0, py + ph); bg.addColorStop(0, '#2A1E4A'); bg.addColorStop(1, '#3A5A7A'); x.fillStyle = bg; x.fillRect(px, py, pw, ph);
    const N = 9, cores = ['#E2302A', '#2E6FB8', '#F2C230', '#8A4AB8', '#2EB84E', '#E87A2A', '#E85A8A', '#3AB8C8', '#C8302A'];
    for (let i = 0; i < N; i++) { const cx = px + pw * (.1 + i * .1), cy = py + ph * (.55 + (i % 2) * .08), r = pw * .045; const some = clamp((k - (i === 4 ? 2 : .05 + Math.abs(i - 4) * .1)) / .18);
      if (some < 1) { x.globalAlpha = 1 - some; x.fillStyle = cores[i]; x.fillRect(cx - r * 1.1, cy + r * .8, r * 2.2, r * 3); x.fillStyle = i === 4 ? '#7A4A30' : ['#E8B898', '#C98C66', '#8A5A3A'][i % 3]; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.fillStyle = '#1A1412'; x.beginPath(); x.arc(cx, cy - r * .2, r, Math.PI, 0); x.fill();
        if (i === 4) { x.fillStyle = '#111'; x.fillRect(cx - r * .7, cy - r * .1, r * .55, r * .3); x.fillRect(cx + r * .15, cy - r * .1, r * .55, r * .3); } x.globalAlpha = 1; }
      if (some > 0 && some < 1) for (let j = 0; j < 30; j++) { const a = j * 2.4, d = some * pw * .1 * (.4 + (j % 5) * .2); x.fillStyle = `rgba(230,220,200,${(1 - some) * .8})`; x.fillRect(cx + Math.cos(a) * d + some * pw * .06, cy + Math.sin(a) * d - some * ph * .08, 4, 4); } }
    txt(x, 'festa ★ 2025', w / 2, py + ph + 26, h * .045, '#3A3A44', 700, 'center', 'Caveat'); x.restore(); }, { zoom: .07, fx: { ...FRIO, sat: .6 } }),
  // E19 — "os parentes deletaram ele das redes sociais": VOCÊ FOI REMOVIDO, várias vezes.
  tela2D(T(37, 17), T(37, 24), (x, w, h, t, k) => { x.fillStyle = '#0C0E14'; x.fillRect(0, 0, w, h); const pw = h * .5, ph = h * .92; x.save(); x.translate((w - pw) / 2, (h - ph) / 2); x.fillStyle = '#000'; x.fillRect(-8, -8, pw + 16, ph + 16);
    const P = { fundo: '#F4F6F8' }; const n = Math.min(6, Math.floor(k * 7.5)); x.fillStyle = '#F4F6F8'; x.fillRect(0, 0, pw, ph);
    for (let i = 0; i < 6; i++) { const y = ph * (.08 + i * .15); const on = i < n; const e = on ? easeOut(clamp(k * 7.5 - i)) : 0; x.save(); x.translate(pw / 2, y + ph * .06); x.scale(on ? 1 + (1 - e) * .3 : 1, on ? 1 + (1 - e) * .3 : 1);
      x.fillStyle = on ? '#FFE4E4' : '#E4E8EC'; x.fillRect(-pw * .45, -ph * .06, pw * .9, ph * .12); if (on) { txt(x, 'VOCÊ FOI REMOVIDO', 0, -ph * .012, pw * .062, '#D8302A', 900); txt(x, ['tia Neide', 'primo Jean', 'tio Zé', 'Grupo Família', 'prima Kel', 'vó Tereza'][i], 0, ph * .03, pw * .045, '#7A6A6A', 600); } x.restore(); } x.restore(); },
    { zoom: .1, fx: { ...FRIO, sat: .8, vig: .55 } }),
  // E20 — "e em uma semana, o homem mais famoso do país estava de volta": a porta da casa antiga abrindo, ele entrando de moletom com a mochila.
  cena(T(37, 24), T(37, 37), { fov: 38 }, (c) => { const H = casaAntiga(c, { noite: true }); const g = ator(c, GUI_MOLETOM, -3.0, 1.3, Math.PI / 2);
    return (t, k, cm) => { H.abrePorta(smooth(clamp(k * 2.5))); const w = clamp((k - .2) / .8); g.place(lerp(-3.5, -2.35, w), 1.3, 0, Math.PI / 2); g.visible = k > .15; g.root.visible = k > .15; g.pose(soma(andar(t, { f: 1.0, amp: .5 }), { lean: 8, headX: 16 })); rosto(g, null, t, 'triste', { look: [0, -.4] });
      cam(cm, [[0, [.3, 1.45, 1.9]], [1, [.1, 1.4, 1.8]]], [[0, [-3.2, 1.1, 1.3]], [1, [-2.4, 1.05, 1.3]]], easeIO(k)); return { ...FRIO }; }; }),
  // E21 — "na casa de dois cômodos": no chão, encostado no sofá velho ("Mãe, ninguém ficou").
  cena(T(37, 37), T(37, 44), { fov: 34 }, (c) => { const C = chao(c); return (t, k, cm) => { C.H.goteira(t); sentaChao(C.g, t, 1, { headX: 14 }); rosto(C.g, 'g', t, 'triste', { look: [0, -.3] });
    cam(cm, [[0, [GX - .6, .95, GZ - 1.9]], [1, [GX - .45, .9, GZ - 1.6]]], [GX, .55, GZ], easeIO(k)); return { ...FRIO }; }; }),
  // E22 — "com a goteira pingando em cima da televisão": o mesmo balde, a mesma goteira.
  cena(T(37, 44), T(38, 0), { fov: 32 }, (c) => { const C = chao(c); return (t, k, cm) => { C.H.goteira(t, 1); sentaChao(C.g, t); rosto(C.g, null, t, 'triste');
    cam(cm, [[0, [C.H.xTV + .7, 1.5, C.H.zTV + 1.6]], [1, [C.H.xTV + .45, 1.42, C.H.zTV + 1.25]]], [C.H.xTV, 1.22, C.H.zTV], easeIO(k)); return { ...FRIO, focus: 1.4, range: .5 }; }; }),

  // E23 — mãe (sem voz, só na tela): "Eu fiquei, e o Tiago tá vindo aí com pão" — ela senta do lado dele no chão e encosta a cabeça dele no ombro.
  cena(T(38, 0), T(38, 4), { fov: 34 }, (c) => { const C = chao(c); const m = ator(c, MAE, GX - .62, GZ + .05, Math.PI);
    return (t, k, cm) => { C.H.goteira(t); const s = smooth(clamp(k * 2.2)); m.pose(soma(vivoS(t, 3, .2), { bob: -.48 * s, lean: -10 * s, hipL: [80 * s, 18 * s], hipR: [80 * s, 18 * s], knL: 30 * s, knR: 30 * s, shL: [-30 * s, 20], shR: [lerp(-30, 70, s), lerp(20, -50, s)], elL: 10, elR: lerp(10, 40, s), headZ: -10 * s }));
      rosto(m, null, t, 'feliz', { look: [.4, -.1] }); const e = smooth(clamp((k - .45) / .3)); sentaChao(C.g, t, 1, { headZ: 16 * e, headX: 8 }); rosto(C.g, null, t, 'triste', { look: [-.3, -.2] });
      cam(cm, [[0, [GX - .4, 1.25, GZ - 1.85]], [1, [GX - .35, .9, GZ - 1.7]]], [[0, [GX - .35, .95, GZ]], [1, [GX - .3, .58, GZ]]], easeIO(k)); return { ...FRIO, sat: .55, tint: '#E8E4DC' }; }; }),
  // E24 — "E o Tiago chegou mesmo": a porta abre, ele entra com o saco de pão de papel e a mortadela.
  cena(T(38, 4), T(38, 6), { fov: 38 }, (c) => { const H = casaAntiga(c, { noite: true }); const ti = ator(c, TIAGO_CASA, -3.4, 1.3, Math.PI / 2); const sp = sacoPao(); c.add(sp); sp.scale.setScalar(1.3); const lz = new THREE.PointLight('#FFD8A0', 2.5, 4, 1.5); lz.position.set(-4.0, 1.8, 1.3); c.add(lz);
    return (t, k, cm) => { H.abrePorta(smooth(clamp(k * 3))); ti.place(lerp(-3.6, -2.2, easeIO(clamp(k * 1.3 - .1))), 1.3, 0, Math.PI / 2); ti.pose(soma(andar(t, { f: 1.3 }), { shR: [18, 8], elR: 35 })); rosto(ti, null, t, 'feliz'); naMao(sp, ti, 'R', [0, -.2, .02], false); sp.rotation.set(0, Math.PI / 2, 0);
      cam(cm, [[0, [-.3, 1.4, 1.95]], [1, [-.5, 1.35, 1.85]]], [-2.7, 1.0, 1.3], easeIO(k)); return { sat: .7, exposure: 1.02 }; }; }),
  // E25 — "com pão de sal e mortadela": o saco de papel aberto no chão, a mortadela embrulhada.
  cena(T(38, 6), T(38, 9), { fov: 30 }, (c) => { const H = casaAntiga(c, { noite: true }); const sp = sacoPao(); sp.position.set(GX - .3, 0, GZ - .7); sp.scale.setScalar(1.6); c.add(sp); const mo = new THREE.Group(); mo.position.set(GX + .15, .06, GZ - .75); mo.rotation.y = .6; c.add(mo);
    mo.add(cyl(.06, .06, .22, '#E89A9A', 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 14, out: .004 })); mo.add(rb(.16, .13, .14, '#F2EEE2', .03, 0, 0, { out: .004, r: .02 })); for (let i = 0; i < 3; i++) { const fa = cyl(.058, .058, .005, '#F4B0B0', -.08 + i * .012, -.04 + i * .004, .09, { seg: 14 }); fa.rotation.x = Math.PI / 2 - .2; mo.add(fa); }
    return (t, k, cm) => { sp.rotation.z = Math.sin(t * 7) * .02 * (1 - k); cam(cm, [[0, [GX - .45, .85, GZ - 1.75]], [1, [GX - .35, .7, GZ - 1.5]]], [GX - .05, .16, GZ - .72], easeIO(k)); return { sat: .8, tint: '#FFE8C8', focus: .7, range: .3 }; }; }),
  // E26 — "sem falar nada sobre os meses que o Guilherme sumiu": os três no chão comendo, a cor voltando.
  cena(T(38, 9), T(38, 17), { fov: 44 }, (c) => { const C = chao(c); const m = ator(c, MAE, GX - .62, GZ + .05, Math.PI - .35); const ti = ator(c, TIAGO_CASA, GX + .68, GZ + .02, Math.PI + .45); const sp = sacoPao(); sp.position.set(GX - .1, 0, GZ - .7); sp.scale.setScalar(1.5); c.add(sp);
    const pao = [0, 1, 2].map(() => { const p = sph(.05, '#D9984A', 0, 0, 0, { seg: 8, out: .003 }); p.scale.set(1.3, .8, 1); c.add(p); return p; });
    return (t, k, cm) => { C.H.goteira(t); [[C.g, 1], [m, 3], [ti, 6]].forEach(([p, s], i) => { const mord = Math.max(0, Math.sin(t * 2.2 + i * 2)); p.pose(soma(G.sentadoChao, vivoS(t, s, .2), { shR: [40 + mord * 45, 10], elR: 70 + mord * 50 })); naMao(pao[i], p, 'R', [0, -.05, .04]); });
      rosto(C.g, null, t, 'neutro', { look: [.3, 0] }); rosto(m, null, t, 'feliz', { look: [.4, 0] }); rosto(ti, null, t, 'feliz', { look: [-.4, 0] });
      cam(cm, [[0, [-.25, 1.45, -1.25]], [1, [-.05, 1.3, -1.05]]], [GX, .55, GZ], easeIO(k)); return { sat: lerp(.6, .9, k), tint: '#FFF0DC' }; }; }),
  // E27 — "os meses que o Guilherme sumiu": o Guilherme mastigando devagar, olhando pro amigo.
  cena(T(38, 17), T(39, 0), { fov: 44 }, (c) => { const C = chao(c); const m = ator(c, MAE, GX - .62, GZ + .05, Math.PI - .35); const ti = ator(c, TIAGO_CASA, GX + .68, GZ + .02, Math.PI + .45); const pao = sph(.05, '#D9984A', 0, 0, 0, { seg: 8 }); pao.scale.set(1.3, .8, 1); c.add(pao);
    return (t, k, cm) => { C.H.goteira(t); sentaChao(C.g, t, 1, { shR: [70, 10], elR: 110 }); naMao(pao, C.g, 'R', [0, -.05, .04]); rosto(C.g, null, t, 'triste', { look: [.5, 0], mouth: { open: Math.max(0, Math.sin(t * 7)) * .2 } });
      sentaChao(m, t); rosto(m, null, t, 'feliz'); sentaChao(ti, t); rosto(ti, null, t, 'feliz', { look: [-.5, 0] }); camK(cm, C.g, k, { d: [1.65, 1.55], a: [-28, -22], y: [.05, .05] }); return { sat: .85, tint: '#FFF0DC' }; }; }),

  // E28 — Tiago: "Bilionário ou não, tu continua me devendo um pão de queijo de dois mil e vinte e quatro" (de boca cheia, apontando).
  cena(T(39, 0), T(39, 8), { fov: 44 }, (c) => { const C = chao(c); const m = ator(c, MAE, GX - .62, GZ + .05, Math.PI - .35); const ti = ator(c, TIAGO_CASA, GX + .68, GZ + .02, Math.PI + .45); const pao = sph(.05, '#D9984A', 0, 0, 0, { seg: 8 }); pao.scale.set(1.3, .8, 1); c.add(pao);
    return (t, k, cm) => { C.H.goteira(t); sentaChao(C.g, t); rosto(C.g, null, t, 'neutro', { look: [.5, 0] }); sentaChao(m, t); rosto(m, null, t, 'feliz');
      fala(ti, 't', t, 'rindo', soma(G.sentadoChao, { shR: [75, -25], elR: 10, shL: [40, 10], elL: 90 })); naMao(pao, ti, 'L', [0, -.05, .04]); camK(cm, ti, k, { d: [1.65, 1.55], a: [26, 18], y: [.05, .05] }); return { sat: .95, tint: '#FFF0DC' }; }; }),
  // E29 — "de dois mil e vinte e quatro": o Guilherme ri pela primeira vez desde a queda.
  cena(T(39, 8), T(40, 0), { fov: 44 }, (c) => { const C = chao(c); const m = ator(c, MAE, GX - .62, GZ + .05, Math.PI - .35); const ti = ator(c, TIAGO_CASA, GX + .68, GZ + .02, Math.PI + .45);
    return (t, k, cm) => { C.H.goteira(t); const ri = smooth(clamp(k * 2.5)); sentaChao(C.g, t, 1, { lean: -6 * ri, headX: -10 * ri + Math.sin(t * 14) * 3 * ri }); rosto(C.g, null, t, ri > .3 ? 'rindo' : 'neutro', { look: [.4, 0] }); sentaChao(m, t); rosto(m, null, t, 'rindo'); sentaChao(ti, t); rosto(ti, null, t, 'rindo');
      camK(cm, C.g, k, { d: [1.65, 1.55], a: [-26, -20], y: [.05, .05] }); return { sat: 1.0, tint: '#FFEFD8', bloom: .2 }; }; }),

  // E30 — "Aquela noite, o Guilherme fez uma coisa que não fazia há meses, parou e pensou": no escuro, sozinho, olhando pra goteira lá em cima.
  cena(T(40, 0), T(40, 12), { fov: 36 }, (c) => { const C = chao(c); return (t, k, cm) => { C.H.goteira(t); sentaChao(C.g, t, 1, { headX: -22, lean: -12 }); rosto(C.g, null, t, 'neutro', { look: [.2, .6] });
    cam(cm, [[0, [GX + 1.4, 1.2, GZ - 1.2]], [1, [GX + 1.0, 1.1, GZ - .95]]], [[0, [GX, .8, GZ]], [1, [GX - .1, .9, GZ - .3]]], easeIO(k)); return { ...FRIO, exposure: .85, vig: .75 }; }; }),
  // E31 — "se ele não conhecia o Armando, por que o Armando escolheu ele": a gota caindo em câmera lenta.
  cena(T(40, 12), T(40, 21), { fov: 30 }, (c) => { const C = chao(c); const per = 1.6; return (t, k, cm) => { const ph = .55 + .22 * k; C.H.goteira(ph * per, 1); sentaChao(C.g, t);
    C.H.gota.material.emissiveIntensity = 1.3; const y = C.H.gota.position.y; cam(cm, [[0, [C.H.xTV + .2, y + .03, C.H.zTV + .28]], [1, [C.H.xTV + .2, y + .03, C.H.zTV + .28]]], [C.H.xTV, y, C.H.zTV], k, 0, 0); return { ...FRIO, exposure: .9, vig: .75, focus: .7, range: .25 }; }; }),
  // E32 — "tinha alguma coisa": dentro da gota, reflexos rápidos — o corredor 7, a banana, o envelope, o caixão fechado.
  tela2D(T(40, 21), T(40, 27), (x, w, h, t, k) => gotaCena(x, w, h, Math.min(3, Math.floor(k * 4)), t), { zoom: .12, fps: 24, fx: (t, k) => ({ vig: .7, bloom: .25, flash: (k * 4) % 1 < .06 ? .35 : 0 }) }),
  // E33 — "que ele não estava": a gota chegando no balde.
  cena(T(40, 27), T(40, 32), { fov: 30 }, (c) => { const C = chao(c); const per = 1.6; return (t, k, cm) => { C.H.gota.material.emissiveIntensity = 1.3; const ph = .77 + .12 * k; C.H.goteira(ph * per, 1); sentaChao(C.g, t);
    cam(cm, [[0, [C.H.xTV + .5, 1.4, C.H.zTV + .6]], [1, [C.H.xTV + .38, 1.33, C.H.zTV + .45]]], [C.H.xTV, 1.3, C.H.zTV], easeIO(k), 0, 0); return { ...FRIO, exposure: .9, vig: .75 }; }; }),
  // E34 — "vendo": PLOC — a gota explode no balde...
  cena(T(40, 32), T(40, 34), { fov: 30 }, (c) => { const C = chao(c); const per = 1.6; const top = C.H.yAgua + .11; const gs = Array.from({ length: 10 }, (_, i) => { const m = sph(.012 + (i % 3) * .004, '#BFE8FF', 0, 0, 0, { seg: 8 }); m.material = new THREE.MeshBasicMaterial({ color: '#CFEFFF' }); c.add(m); return m; });
    return (t, k, cm) => { const ph = .9 + .09 * k; C.H.goteira(ph * per, 1); sentaChao(C.g, t); const q = clamp(k * 1.6); gs.forEach((m, i) => { const a = i / 10 * 6.283, v = .1 + (i % 4) * .035; m.position.set(C.H.xTV + Math.cos(a) * v * q * .9, top + (1.3 + (i % 3) * .4) * q * .22 - q * q * .25, C.H.zTV + Math.sin(a) * v * q * .9); m.visible = q > 0 && q < 1; });
    cam(cm, [[0, [C.H.xTV + .42, 1.5, C.H.zTV + .42]], [1, [C.H.xTV + .4, 1.48, C.H.zTV + .4]]], [C.H.xTV, 1.38, C.H.zTV], k, 0, 0); return { ...FRIO, flash: k < .15 ? .35 : 0 }; }; }),
  // E35 — ...e ele abre os olhos.
  cena(T(40, 34), T(41, 0), { fov: 44 }, (c) => { const C = chao(c); return (t, k, cm) => { C.H.goteira(t); sentaChao(C.g, t, 1, { headX: -6 }); const ab = smooth(clamp(k * 3)); rosto(C.g, null, t, 'surpreso', { blink: 1 - ab, look: [0, .1] });
    camK(cm, C.g, k, { d: [1.7, 1.5], a: [-26, -22], y: [.05, .05] }); return { ...FRIO, exposure: .9, vig: .75 }; }; }),
];
