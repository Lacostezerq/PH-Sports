// ATO E — a verdade da Vó (1960), "76 anos de longe", o resgate ao vivo no laboratório, o reencontro, a foto final e o encerramento (falas 50 a 75).
import { T, THREE, cena, cam, ator, rosto, fala, sentar, naMao, soma, vivo, vivoS, parado, andar, kv, clamp, lerp, easeIO, easeOut, smooth, BOLSO, BOLSO_R, bolso, revela, VELHO, NOITE, cabeca, tremor, sacud, add3, mesaEscura, alterna } from './env_comum.js';
import { GUI, ELIAS, VO, VO82, LOURDES6, LOURDES14, LOURDES40, BISAVO, TIAGO36, FILHA_TIAGO, HELENA, MAE_GUI, pessoa, crianca } from './env_elenco.js';
import { estudio, fachadaEstudio, laboratorio, casa1960, quintal1960, consultorio, praca1964, desfile1979, varzea1995, incendio2008, festa1958, vazio, emis, tambor } from './env_lugares.js';
import { rua } from './lugares2.js';
import { pFesta, pAno, boneco, fotoPapel, negativo, bengala, mala, gota, globo, carroPreto, celular2, notebook, tela, txt } from './env_pecas.js';
import { rb, bx, cyl } from './motor/toon.js';

const PI = Math.PI;
const MONO = "'IBM Plex Mono'";
const VERM = { vermelho: true, noite: true };
/** Mesinha simples. */
function mesinha(c, x, z, w = .8, d = .6, h = .74) { const g = new THREE.Group(); g.position.set(x, 0, z); c.add(g); g.add(rb(w, .05, d, '#6A4A34', 0, h, 0, { r: .01, out: .006 })); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(cyl(.025, .025, h, '#3A2A1E', a * (w / 2 - .06), h / 2, b * (d / 2 - .06), { seg: 6 })); return g; }
/** Porta do estúdio aberta com luz de dia atrás (silhueta). */
function portaAberta(c, E, cor = '#FFF2D8') { E.porta.children.forEach((m, i) => { if (i < 2) m.visible = false; }); const p = new THREE.Mesh(new THREE.PlaneGeometry(.95, 2.15), emis(cor, 1.4)); p.position.set(-1.8, 1.08, 2.695); p.rotation.y = PI; c.add(p); return p; }
/** Metade da foto pintada (para a Vó segurar). */
function metadeFoto(lado) { const f = fotoPapel(lado === 'dir' ? .065 : .095, .11, 256); f.paint('h' + lado, (x, w, h) => { x.save(); const W = w / (lado === 'dir' ? .4 : .6); x.translate(lado === 'dir' ? -W * .6 : 0, 0); pFesta(x, W, h); x.restore(); x.strokeStyle = '#F4EEDC'; x.lineWidth = 8; x.strokeRect(0, 0, w, h); }); return f; }
/** Celular "AO VIVO": a câmera filmando a Helena, contador, comentários voando. */
const COM = ['SOLTA ELE', 'É REAL', 'TÔ ASSISTINDO', 'ABRE A PORTA', 'MEU DEUS', 'QUE ISSO??', 'SOLTA ELE!!!', 'É O MENINO DO POST', 'ELA TÁ VENDO', 'ALGUÉM CHAMA A POLÍCIA'];
function pLive(x, w, h, t, o = {}) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#C8D8E8'); g.addColorStop(1, '#7A8A9A'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#1A1A20'; x.beginPath(); x.ellipse(w / 2, h * .95, w * .34, h * .3, 0, 0, 7); x.fill(); x.fillStyle = '#EAC2A2'; x.beginPath(); x.arc(w / 2, h * .48, w * .2, 0, 7); x.fill(); x.fillStyle = '#2A1E1A'; x.beginPath(); x.arc(w / 2, h * .38, w * .2, PI, 0); x.fill(); x.beginPath(); x.arc(w / 2, h * .25, w * .07, 0, 7); x.fill();
  x.fillStyle = '#1A1A20'; x.beginPath(); x.arc(w * .43, h * .48, 6, 0, 7); x.arc(w * .57, h * .48, 6, 0, 7); x.fill();
  x.fillStyle = '#E2262E'; x.fillRect(w * .05, h * .03, w * .3, h * .045); txt(x, '● AO VIVO', w * .2, h * .053, w * .055, '#FFFFFF', 900); const n = o.n ?? 30; x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(w * .5, h * .03, w * .45, h * .045); txt(x, '👁 ' + n.toFixed(1).replace('.', ',') + ' mi', w * .725, h * .053, w * .05, '#FFFFFF', 800);
  const sp = o.rapido ? 3 : 1; for (let i = 0; i < 6; i++) { const k = ((t * .35 * sp + i / 6) % 1); x.globalAlpha = Math.min(1, (1 - k) * 2.5); x.fillStyle = 'rgba(0,0,0,.45)'; const y = h * (.92 - k * .5); x.fillRect(w * .04, y - h * .022, w * .62, h * .044); txt(x, COM[(i + Math.floor(t * .35 * sp)) % COM.length], w * .07, y, w * .045, '#FFFFFF', 800, 'left'); x.globalAlpha = 1; }
  if (o.corações) for (let i = 0; i < 8; i++) { const k = ((t * .6 + i / 8) % 1); txt(x, '♥', w * (.85 + Math.sin(i * 3 + t * 2) * .05), h * (.9 - k * .6), w * .07, i % 2 ? '#E2262E' : '#F27AA0', 900); } }
/** A foto final (2036): família na frente da cortina, Elias no meio. pisca = o Elias dá uma piscadinha. */
function pFinal(x, w, h, o = {}) { x.fillStyle = '#9A1A22'; x.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) { x.fillStyle = i % 2 ? '#8A141C' : '#B4222C'; x.fillRect(i * w / 24, 0, w / 48, h); } x.fillStyle = '#6A4A34'; x.fillRect(0, h * .86, w, h * .14);
  const s = h / 520; const P = [[.16, { pele: '#6A4030', roupa: '#F4F6F8', boca: 'ri' }], [.29, { roupa: '#6FA8D8', saia: true, cabelo: '#4A2A18', boca: 'ri' }], [.42, { roupa: '#2E5A45', cicatriz: true, boca: 'ri' }], [.56, { roupa: '#9AA0A8', suspensorio: true, bolso: false, cicatriz: true, boca: 'ri', olhos: o.pisca ? 'fechado' : 'aberto' }], [.7, { roupa: '#DCC6A0', saia: true, cabelo: '#ECEAE6', coque: true, boca: 'ri' }]];
  P.forEach(([px, op]) => boneco(x, w * px, h * .7, s * 1.25, op)); boneco(x, w * .23, h * .8, s * .75, { pele: '#8A5A3E', roupa: '#F27AA0', saia: true, boca: 'ri' });
  x.strokeStyle = '#F4EEDC'; x.lineWidth = w * .035; x.strokeRect(0, 0, w, h); if (o.data !== false) { x.save(); x.translate(w * .84, h * .88); x.rotate(-.08); x.font = `900 ${Math.round(h * .08)}px ${MONO}`; x.fillStyle = '#FF8A2A'; x.textAlign = 'center'; x.fillText('2036', 0, 0); x.restore(); } }
/** Foto final em negativo → positivo. */
function pFinalNeg(x, w, h, k) { pFinal(x, w, h); if (k < 1) { x.save(); x.globalAlpha = 1 - k; x.globalCompositeOperation = 'difference'; x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); x.restore(); } }

/** Posições da foto de família no estúdio (frente da cortina, olhando pro tripé). */
const FAM = { tiago: [-2.1, -1.75], mae: [-1.48, -1.8], gui: [-.86, -1.75], elias: [-.24, -1.7], vo: [.38, -1.75], filha: [-1.8, -1.25] };
function familia(c, o = {}) { const A = {}; A.tiago = ator(c, TIAGO36, ...FAM.tiago, .1); A.mae = ator(c, MAE_GUI, ...FAM.mae, .05); A.gui = ator(c, GUI, ...FAM.gui, 0); A.elias = ator(c, ELIAS, ...(o.eliasX != null ? [o.eliasX, o.eliasZ] : FAM.elias), 0); A.vo = ator(c, VO82, ...FAM.vo, -.05); A.filha = ator(c, FILHA_TIAGO, ...FAM.filha, .1); return A; }
function animaFamilia(A, t, feliz = 1, skip = []) { for (const [n, s] of [['tiago', 4], ['mae', 7], ['gui', 2], ['vo', 5], ['filha', 6], ['elias', 3]]) { if (skip.includes(n)) continue; A[n].pose(soma(vivo(t, s, .6), n === 'elias' ? BOLSO : {})); rosto(A[n], null, t, feliz ? 'feliz' : 'neutro', { look: [0, .05] }); } }

/** Câmera que nunca chega perto demais do rosto: afasta até caber cabeça e ombros (meia altura ≈ .45 m). */
const _alvo = new THREE.PerspectiveCamera();
function camP(cm, P, Q, k = 0, roll = 0, viva = 0) { cam(cm, P, Q, k, roll, viva); cam(_alvo, Q, Q, k, 0, 0); const a = _alvo.position.clone(); const v = cm.position.clone().sub(a); const d = v.length(); const min = .5 / Math.tan(cm.fov * Math.PI / 360);
  cm.userData.fd = null; if (d < min && d > 1e-4) { cm.position.copy(a).add(v.multiplyScalar(min / d)); cm.lookAt(a); cm.updateMatrixWorld(true); cm.userData.fd = min; } }
/** Cena que corrige o foco quando a câmera foi afastada. */
const cenaE = (a, b, o, build) => cena(a, b, o, (c, s) => { const U = build(c, s); return (t, k, cm, u) => { cm.userData.fd = null; const r = U(t, k, cm, u) || {}; if (cm.userData.fd) { r.focus = cm.userData.fd; r.range = Math.max(r.range || 0, .9); } return r; }; });

export const ATO_E = [
  // ================================================================= 50–52 — a verdade da Vó
  // E1 — "Ele voltou pro estúdio": a porta bate, o sino sacode.
  cenaE(T(50, 0), T(50, 5), { fov: 36 }, (c) => { const E = estudio(c, VERM); const g = ator(c, GUI, -1.8, 2.9, PI);
    return (t, k, cm) => { const a = smooth(clamp(k * 1.5)); g.place(-1.8, lerp(3.0, 1.4, a), 0, PI); g.pose(soma(andar(t, { f: 1.9 }), { shR: [40, 10], elR: 70, lean: 8 })); rosto(g, null, t, 'bravo'); E.sino.rotation.z = Math.sin(t * 18) * .6 * (1 - k * .5);
      camP(cm, add3([-1.2, 1.5, -.3], sacud(t, T(50, 0) + .2, .04)), [-1.8, 1.3, 2.0], 0, 0, .2); return { flash: tremor(t, T(50, 0) + .2, .2) }; }; }),
  // E2 — "e jogou a foto na mesa da avó": as duas metades caindo na mesa.
  cenaE(T(50, 5), T(51, 0), { fov: 30 }, (c) => { const E = estudio(c, VERM); mesinha(c, 0, -.4); const v = ator(c, VO, .72, -.4, -PI / 2); const hE = metadeFoto('esq'), hD = metadeFoto('dir'); c.add(hE, hD);
    return (t, k, cm) => { const a = easeOut(clamp(k * 1.8)), b = easeOut(clamp(k * 1.8 - .15)); hE.position.set(-.12, lerp(1.2, .768, a), lerp(-.2, -.42, a)); hE.rotation.set(-PI / 2 + (1 - a) * 1.2, 0, .3 - a * .2); hD.position.set(.05, lerp(1.25, .769, b), lerp(-.15, -.36, b)); hD.rotation.set(-PI / 2 + (1 - b) * 1.4, 0, -.4 + b * .3);
      v.pose(vivoS(t, 5, .3)); rosto(v, null, t, 'medo', { look: [-.5, -.5] }); camP(cm, [[0, [-.6, 1.25, .2]], [1, [-.5, 1.15, .05]]], [0, .8, -.4], k, 0, .15); return { focus: .9, range: .6 }; }; }),
  // E3 — Gui: "Vó, você sabia": frente a frente sob a luz vermelha.
  cenaE(T(51, 0), T(52, 0), { fov: 46 }, (c) => { const E = estudio(c, VERM); mesinha(c, 0, -.4); const v = ator(c, VO, .72, -.4, -PI / 2), g = ator(c, GUI, -.72, -.4, PI / 2);
    return (t, k, cm) => { fala(g, 'gui', t, 'triste', { lean: 4 }, .5); v.pose(vivoS(t, 5, .2)); rosto(v, null, t, 'triste', { look: [-.4, -.2] }); camP(cm, [[0, [.15, 1.3, 1.45]], [1, [.05, 1.28, 1.25]]], [0, 1.05, -.4], k, 0, .15); return { focus: 1.7, range: 1.2 }; }; }),
  // E4 — Vó: "Eu tinha seis anos quando ele foi embora".
  cenaE(T(52, 0), T(52, 4), { fov: 28 }, (c) => { const E = estudio(c, VERM); const v = ator(c, VO, .72, -.4, -PI / 2);
    return (t, k, cm) => { fala(v, 'vo', t, 'triste', {}, .4, { look: [-.3, -.3] }); camP(cm, [[0, [-.45, 1.2, .2]], [1, [-.35, 1.18, .05]]], cabeca(v, .02), k, 0, .1); return { focus: 1.25, range: .8 }; }; }),
  // E5 — flashback 1960: a menina na porta, de noite, vendo o menino ir embora com a mala, olhando pra trás.
  cenaE(T(52, 4), T(52, 8), { fov: 36 }, (c) => { const C = casa1960(c); const l = ator(c, LOURDES6, 2.4, .55, -.3); const e = ator(c, ELIAS, 0, 4, 0); const m = mala(); c.add(m);
    return (t, k, cm) => { l.pose(soma(parado(t, 4, .5), { shR: [20, 10], elR: 60 })); rosto(l, null, t, 'triste'); const z = lerp(3.2, 6.0, k); e.place(-.8 + k * .5, z, 0, k > .55 && k < .8 ? PI - .6 : PI * 0 + .1); e.pose(soma(andar(t, { f: 1.2, amp: .7 }), { shR: [-4, 14], elR: 10 })); rosto(e, null, t, 'triste');
      naMao(m, e, 'R', [0, -.04, 0], false); m.rotation.set(0, 0, 0); camP(cm, [[0, [2.8, .95, .12]], [1, [2.75, .95, .15]]], [0, .9, 5], k, 0, .2); return { ...C.FX, old: 1, sep: .45, vig: .65 }; }; }),
  // E6 — "minha mãe queimou todas as fotos dele": fotos caindo no balde em chamas.
  cenaE(T(52, 8), T(52, 15), { fov: 34 }, (c) => { const Q = quintal1960(c); const m = ator(c, BISAVO, .55, .2, -PI / 2 - .3); const F = [0, 1, 2, 3].map(i => { const f = fotoPapel(.1, .07, 128); f.paint('q' + i, (x, w, h) => { x.fillStyle = '#E8DCC0'; x.fillRect(0, 0, w, h); boneco(x, w / 2, h * .9, .3, { roupa: '#9AA0A8', suspensorio: true, cicatriz: true }); }); c.add(f); return f; });
    return (t, k, cm) => { Q.anima(t); m.pose(soma(vivoS(t, 7, .3), { shR: [70, 10], elR: 30, lean: 14, headX: 14 })); rosto(m, null, t, 'triste', { look: [0, -.6] });
      F.forEach((f, i) => { const u = clamp(k * 1.6 - i * .22); f.visible = u < 1; f.position.set(lerp(.35, 0, u) + Math.sin(t * 3 + i) * .03, lerp(1.0, .45, u * u), Math.sin(i) * .05); f.rotation.set(t * (1 + i * .3), t * .7, i); });
      camP(cm, [[0, [-.9, 1.0, 1.4]], [1, [-.7, .9, 1.1]]], [.05, .6, 0], k, 0, .15); return { ...Q.FX, old: 1, sep: .4, bloom: .4 }; }; }),
  // E7 — "falava que ele tinha ficado doente, que não podia ficar": a mãe abaixada falando com a menina.
  cenaE(T(52, 15), T(52, 25), { fov: 32 }, (c) => { const Q = quintal1960(c); const m = ator(c, BISAVO, .45, .5, -PI / 2 - .2); const l = ator(c, LOURDES6, -.05, .55, PI / 2 + .2);
    return (t, k, cm) => { Q.anima(t); m.pose({ hipL: [70, 0], hipR: [20, 0], knL: 100, knR: 80, lean: 16, shR: [60, 10], elR: 40, shL: [55, -10], elL: 50, dz: -.18 }); rosto(m, null, t, 'triste', { mouth: { open: Math.max(0, Math.sin(t * 8)) * .35 }, look: [0, -.1] });
      l.pose(soma(parado(t, 4, .5), { shR: [70, -20], elR: 120, headX: 10 })); rosto(l, null, t, 'triste', { lagrima: 1, look: [0, .2] });
      camP(cm, [[0, [.25, .95, 2.0]], [1, [.2, .9, 1.7]]], [.2, .7, .5], k, 0, .15); return { ...Q.FX, old: 1, sep: .4, vig: .6 }; }; }),
  // E8 — "e quando eu vi aquele negativo, eu achei que tava ficando louca".
  cenaE(T(52, 25), T(52, 37), { fov: 30 }, (c) => { const E = estudio(c, VERM); const v = ator(c, VO, .72, -.4, -PI / 2); const ng = negativo(pFesta); c.add(ng);
    return (t, k, cm) => { fala(v, 'vo', t, 'medo', { shR: [75, 10], elR: 90, shL: [60, 10], elL: 100 }, .4, { look: [0, -.2] }); naMao(ng, v, 'R', [-.04, -.04, .08], false); ng.rotation.set(0, -PI / 2, 0);
      camP(cm, [[0, [-.35, 1.2, .25]], [1, [-.15, 1.18, .05]]], [[0, [.5, 1.05, -.35]], [1, cabeca(v, 0)]], k, 0, .12); return { focus: lerp(.9, .9, k), range: .7 }; }; }),
  // E9 — "porque o menino no poste tinha a cara do meu neto": Gui e Elias se alternando no mesmo enquadramento.
  ...alterna(T(52, 37), T(53, 0), 6, (c) => { const E = estudio(c, VERM); const g = ator(c, GUI, -.72, -.4, PI / 2); return (t, k, cm) => { g.pose(vivoS(t, 2, .2)); rosto(g, null, t, 'triste'); camP(cm, [.05, 1.18, -.38], cabeca(g, .05), k, 0, 0); return { flash: k < .15 ? .35 : 0, focus: .75, range: .5 }; }; },
    (c) => { const F = festa1958(c); const e = ator(c, ELIAS, 0, 0, PI / 2); return (t, k, cm) => { F.anima && F.anima(t); e.pose(soma(vivoS(t, 3, .2), BOLSO)); rosto(e, null, t, 'neutro'); camP(cm, [.77, 1.18, .02], cabeca(e, .05), k, 0, 0); return { ...F.FX, old: 1, sep: .4, flash: k < .15 ? .35 : 0, focus: .75, range: .5 }; }; }),

  // ================================================================= 53 — 1960: o médico, o laboratório do governo, a fuga
  // E10 — "Em mil novecentos e sessenta, um médico desconfiou": o médico encarando o Elias no consultório.
  cenaE(T(53, 0), T(53, 10), { fov: 34 }, (c) => { const C = consultorio(c); const d = ator(c, pessoa(91, { camisa: '#F4F6F8', manga: 'longa', calca: '#3A3A44', cabelo: 'curto', corCabelo: '#3A3A3A', oculos: true }), 0, -.75, 0); sentar(d, 0, -.75, 0); const e = ator(c, ELIAS, 0, .75, PI); sentar(e, 0, .75, PI);
    return (t, k, cm) => { const SENT = { hipL: [85, 5], hipR: [85, 5], knL: 85, knR: 85 }; d.pose(soma(SENT, { shR: [55, 10], elR: 70, lean: 6 + k * 8, headX: 6 })); rosto(d, null, t, k > .5 ? 'surpreso' : 'neutro', { look: [0, .1], brow: k > .5 ? 1 : 0 }); e.pose(soma(SENT, BOLSO)); rosto(e, null, t, 'preocupado', { look: [.3, 0] });
      camP(cm, [[0, [1.1, 1.25, -.5]], [1, [.8, 1.2, -.4]]], [[0, [0, 1.0, .2]], [1, cabeca(e, 0)]], k, 0, .1); return { ...VELHO, sep: .45, focus: 1.1, range: .8 }; }; }),
  // E11 — "e avisou um laboratório do governo": a carta CONFIDENCIAL carimbada.
  cenaE(T(53, 10), T(53, 19), { fov: 28 }, (c) => { mesaEscura(c, '#3A2E24'); const p = tela(.21, .29, 512, false); p.rotation.x = -PI / 2; p.position.y = .002; c.add(p);
    return (t, k, cm) => { const cb = clamp((t - T(53, 14)) / .3); p.paint('c' + Math.round(cb * 10) + Math.round(k * 20), (x, w, h) => { x.fillStyle = '#EEE4CC'; x.fillRect(0, 0, w, h); txt(x, 'MINISTÉRIO DA SAÚDE', w / 2, h * .07, h * .035, '#3A3A44', 900, 'center', MONO); txt(x, 'RELATÓRIO MÉDICO — 1960', w / 2, h * .12, h * .03, '#3A3A44', 700, 'center', MONO);
      const L = ['PACIENTE: ELIAS ——', 'IDADE DECLARADA: 41', 'APARÊNCIA: 17 ANOS', 'NÃO APRESENTA', 'ENVELHECIMENTO.', 'ENCAMINHAR AO LAB.'];  L.forEach((s, i) => { if (k * 9 > i) txt(x, s, w * .1, h * (.24 + i * .07), h * .034, '#1A1A20', 700, 'left', MONO); });
      if (cb > 0) { const s = 1 + (1 - cb) * 1.5; x.save(); x.translate(w / 2, h * .8); x.rotate(-.15); x.scale(s, s); x.globalAlpha = Math.min(1, cb * 1.5); x.strokeStyle = '#C8202A'; x.lineWidth = 6; x.strokeRect(-w * .38, -h * .05, w * .76, h * .1); txt(x, 'CONFIDENCIAL', 0, 3, h * .06, '#C8202A', 900); x.restore(); } });
      cam(cm, add3(kv(t, [[T(53, 10), [0, .4, .2]], [T(53, 19), [0, .32, .14]]]), sacud(t, T(53, 14) + .3, .02)), [0, 0, 0], 0, 0, .1); return { ...VELHO, sep: .5, flash: tremor(t, T(53, 14) + .3, .2) }; }; }),
  // E12 — "e ele fugiu na mesma noite": sai de casa com a mala, olha a janela acesa.
  cenaE(T(53, 19), T(53, 25), { fov: 34 }, (c) => { const C = casa1960(c); const e = ator(c, ELIAS, 2.4, .4, 0); const m = mala(); c.add(m);
    return (t, k, cm) => { const a = smooth(k); const vira = k > .55; e.place(lerp(2.4, .3, a), lerp(.4, 2.3, a), 0, vira ? PI + .4 : -.5); e.pose(vira ? soma(vivo(t, 3, .4), { shR: [-4, 14], elR: 10 }) : soma(andar(t, { f: 1.3 }), { shR: [-4, 14], elR: 10 })); rosto(e, null, t, 'triste', { look: [0, .3] }); naMao(m, e, 'R', [0, -.04, 0], false); m.rotation.set(0, 0, 0);
      camP(cm, [[0, [-1.5, 1.4, 4.6]], [1, [-1.0, 1.3, 4.0]]], [lerp(2.0, .3, a), 1.1, lerp(.5, 2.0, a)], k, 0, .2); return { ...C.FX, old: 1, sep: .45, vig: .6 }; }; }),
  // E13 — "pra que ninguém viesse atrás da esposa e da filha": as duas na porta, de mãos dadas, vistas de longe.
  cenaE(T(53, 25), T(53, 35), { fov: 30 }, (c) => { const C = casa1960(c); const m = ator(c, BISAVO, 2.25, .35, 0), l = ator(c, LOURDES6, 2.65, .4, 0); const e = ator(c, ELIAS, -1.2, 6.5, PI + .2);
    return (t, k, cm) => { m.pose(soma(parado(t, 7, .4), { shR: [10, 20], elR: 10 })); rosto(m, null, t, 'triste'); l.pose(soma(parado(t, 4, .5), { shL: [15, 20], elL: 10 })); rosto(l, null, t, 'triste'); e.pose(soma(vivo(t, 3, .3), { shR: [-4, 14], elR: 10 })); rosto(e, null, t, 'triste');
      camP(cm, [[0, [-.3, 1.5, 7.8]], [1, [-.2, 1.45, 7.4]]], [[0, [1.6, 1.1, .4]], [1, [2.3, 1.0, .4]]], k, 0, .15); return { ...C.FX, old: 1, sep: .45, vig: .65, focus: 7, range: 4 }; }; }),
  // E14 — "e nunca mais voltou": ele vai sumindo na estrada de terra.
  cenaE(T(53, 35), T(53, 39), { fov: 30 }, (c) => { const C = casa1960(c); const e = ator(c, ELIAS, -1, 5, PI); const m = mala(); c.add(m);
    return (t, k, cm) => { e.place(-1 - k * .3, lerp(5, 13, k), 0, 0); e.pose(soma(andar(t, { f: 1.2 }), { shR: [-4, 14], elR: 10 })); rosto(e, null, t, 'triste'); naMao(m, e, 'R', [0, -.04, 0], false); m.rotation.set(0, 0, 0);
      camP(cm, [-.6, 1.3, 2.4], [-1.1, 1.0, lerp(5, 13, k)], 0, 0, .1); return { ...C.FX, old: 1, sep: .5, vig: .7, exposure: 1 - k * .4 }; }; }),
  // E15 — "mas ficou na cidade por setenta e seis anos": encostado no poste, os anos passando (luz girando).
  cenaE(T(53, 39), T(53, 48), { fov: 34 }, (c) => { const R = rua(c, { hora: 'tarde', tipo: 'lojas' }); const e = ator(c, ELIAS, 4.75, 0, -PI / 2 + .3, .16);
    return (t, k, cm) => { e.pose(soma(vivo(t, 3, .3), BOLSO, { lean: -3 })); rosto(e, null, t, 'triste', { look: [-.4, 0] }); const a = k * PI * 1.2; camP(cm, [4.75 + Math.sin(a) * 2.4, 1.4, Math.cos(a) * 2.4], [4.75, 1.1, 0], 0, 0, .1);
      return { old: lerp(1, 0, k), sep: lerp(.5, 0, k), exposure: .9 + Math.sin(k * PI * 6) * .1, tint: k < .5 ? '#FFE8C8' : '#E8F0FF', flash: (k * 6) % 1 < .05 ? .3 : 0 }; }; }),
  // E16 — "de canto, aparecendo no fundo de foto": as fotos antigas passando, ele sempre no canto.
  cenaE(T(53, 48), T(53, 55), { fov: 34 }, (c) => { const V = vazio(c, { cor: '#FFD9A0', corChao: '#120E0A', chao: false }); const F = [1964, 1979, 1995, 2008].map((a, i) => { const f = fotoPapel(.6, .42, 768); f.paint('a' + a, (x, w, h) => { x.fillStyle = '#F4EEDC'; x.fillRect(0, 0, w, h); x.save(); x.translate(w * .05, h * .05); pAno(x, w * .9, h * .9, a); x.restore(); }); f.position.set(i * .9 - 1.35, 1 + (i % 2) * .15, -i * .3); f.rotation.y = (i - 1.5) * -.1; c.add(f); return f; });
    return (t, k, cm) => { V.anima(t); F.forEach((f, i) => f.rotation.z = Math.sin(t + i) * .04); cam(cm, [lerp(-1.6, 1.4, k), 1.08, 1.0 - Math.sin(k * PI) * .1], [lerp(-1.4, 1.3, k), 1.05, -.5], 0, 0, .1); return { old: .7, sep: .3, vig: .6 }; }; }),
  // E17 — "olhando de longe a filha crescer": o que ele estava olhando em cada foto.
  cenaE(T(53, 55), T(53, 57), { fov: 30 }, (c) => { const P = praca1964(c); const L6 = ator(c, LOURDES6, .9, -.4, -.3); const pr = [0, 1].map(i => ator(c, crianca(10 + i), .3 + i * 1.1, .2 + i * .4, PI / 2));
    return (t, k, cm) => { L6.place(.9 + Math.sin(t * 3) * .4, -.4 + Math.cos(t * 3) * .3, 0, t * 3); L6.pose(andar(t, { f: 2.2 })); rosto(L6, null, t, 'feliz'); pr.forEach((a, i) => { a.pose(soma(vivo(t, i, .8), { shR: [120, 20], elR: 30 })); rosto(a, null, t, 'feliz'); });
      camP(cm, [-3.4, 1.35, -3.6], [.9, .7, -.4], 0, 0, .15); return { old: 1, sep: .2, vig: .6, focus: 5, range: 3 }; }; }),
  cenaE(T(53, 57), T(53, 59), { fov: 30 }, (c) => { const D = desfile1979(c); const L14 = ator(c, LOURDES14, -.5, 0, 0); const tb = tambor(); c.add(tb);
    return (t, k, cm) => { D.anima(t); L14.place(-.5, -1 + k * 1.2, 0, 0); L14.pose(soma(andar(t, { f: 1.6 }), { shR: [50 + Math.sin(t * 12) * 20, 20], elR: 80, shL: [50 - Math.sin(t * 12) * 20, 20], elL: 80 })); rosto(L14, null, t, 'feliz'); L14.root.updateMatrixWorld(true); tb.position.copy(L14.root.position).add(new THREE.Vector3(0, .65, .22));
      camP(cm, [4.2, 1.3, 1.0], [-.5, 1.0, -1 + k * 1.2], 0, 0, .15); return { old: .9, sep: .5, vig: .6, focus: 4.8, range: 3 }; }; }),
  cenaE(T(53, 59), T(54, 0), { fov: 30 }, (c) => { const V = varzea1995(c); const L40 = ator(c, LOURDES40, -1.5, 5.6, PI); const ch = ator(c, crianca(12, { camisa: '#6FA8D8', saia: '#3A3A44', cabelo: 'rabo' }), -1.05, 5.65, PI);
    return (t, k, cm) => { L40.pose(soma(vivo(t, 3, .5), { shR: [150, 20], elR: 30 })); rosto(L40, null, t, 'feliz'); ch.pose(soma(vivo(t, 5, .8), { shL: [150, 20], elL: 30 })); rosto(ch, null, t, 'feliz'); V.bola.position.set(Math.sin(t * 1.3) * 3, .11 + Math.abs(Math.sin(t * 4)) * .3, -2);
      camP(cm, [1.8, 1.4, 7.6], [-1.3, 1.0, 5.6], 0, 0, .15); return { old: .55, sep: .25, vig: .6, focus: 3.5, range: 2 }; }; }),

  // ================================================================= 54–55
  // E18 — Vó: "Onde ele tá agora?": segurando a metade do menino, os dedos tremendo.
  cenaE(T(54, 0), T(55, 0), { fov: 30 }, (c) => { const E = estudio(c, VERM); const v = ator(c, VO, .72, -.4, -PI / 2); const h = metadeFoto('dir'); c.add(h);
    return (t, k, cm) => { fala(v, 'vo', t, 'triste', { shR: [70, 10], elR: 100 }, .3, { lagrima: 1, look: [-.2, -.4] }); naMao(h, v, 'R', [0, -.02, .05], false); h.rotation.set(Math.sin(t * 30) * .04, -PI / 2, Math.sin(t * 27) * .04);
      camP(cm, [[0, [-.3, 1.15, .1]], [1, [-.2, 1.13, -.05]]], [.6, 1.05, -.4], k, 0, .1); return { focus: 1.0, range: .7 }; }; }),
  // E19 — "O Guilherme já sabia onde ele estava": a luz vermelha vira azul fria.
  cenaE(T(55, 0), T(56, 0), { fov: 28 }, (c) => { const E = estudio(c, VERM); const g = ator(c, GUI, -.72, -.4, PI / 2);
    return (t, k, cm) => { g.pose(vivoS(t, 2, .2)); rosto(g, null, t, 'bravo', { look: [.2, 0] }); const a = smooth(clamp((k - .4) * 2)); camP(cm, [[0, [.35, 1.2, .05]], [1, [.25, 1.2, -.1]]], cabeca(g, .02), k, 0, .1);
      return { tint: a > .5 ? '#9AC8FF' : '#FFFFFF', exposure: 1 - Math.sin(a * PI) * .5, sat: 1 - a * .3, focus: 1.1, range: .7 }; }; }),

  // ================================================================= 56–60 — o laboratório
  // E20 — "Naquela noite, ele entrou no laboratório da Helena, sem ser chamado": corredor, luzes acendendo.
  cenaE(T(56, 0), T(56, 11), { fov: 38 }, (c) => { const L = laboratorio(c); const g = ator(c, GUI, -3.2, 5, PI);
    return (t, k, cm) => { const z = lerp(5, 2.6, k); g.place(-3.2 + k * 1.6, z, 0, PI - .5); g.pose(soma(andar(t, { f: 1.4 }), {})); rosto(g, null, t, 'bravo'); L.monitores.forEach(m => m.userData.draw(t));
      camP(cm, [-3.6 + k * 1.4, 1.5, z + 2.2], [-1.6 + k, 1.2, z - 1.5], 0, 0, .2); return { tint: '#A8C8FF', exposure: .35 + Math.floor(k * 6) * .13, vig: .6 }; }; }),
  // E21 — "e encontrou o Elias numa sala de vidro": a porta automática abre; PACIENTE 001 — 115 ANOS.
  cenaE(T(56, 11), T(56, 19), { fov: 34 }, (c) => { const L = laboratorio(c); const e = ator(c, ELIAS, 0, .55, 0); sentar(e, 0, .55, 0, .9);
    return (t, k, cm) => { L.abrePorta(smooth(clamp((k - .3) * 2))); L.monitores.forEach(m => m.userData.draw(t)); e.pose({ hipL: [85, 5], hipR: [85, 5], knL: 80, knR: 80, shL: [20, 10], elL: 30, shR: [10, 10], elR: 20, headX: 20 }); rosto(e, null, t, 'triste', { look: [0, -.6] });
      camP(cm, [[0, [0, 2.1, 3.6]], [1, [0, 1.5, 2.6]]], [[0, [0, 2.3, 1.42]], [1, [0, 1.2, .5]]], k, 0, .1); return { tint: '#C8DCFF' }; }; }),
  // E22 — "com agulha no braço, cercado de máquina": o Elias levanta o olho; as cicatrizes brilham através do vidro.
  cenaE(T(56, 19), T(57, 0), { fov: 30 }, (c) => { const L = laboratorio(c); L.abrePorta(0); const e = ator(c, ELIAS, 0, .55, 0); sentar(e, 0, .55, 0, .9); const g = ator(c, GUI, .15, 2.35, PI); const tubo = cyl(.006, .006, 1, '#C8202A', 0, 0, 0, { seg: 4 }); c.add(tubo);
    return (t, k, cm) => { L.monitores.forEach(m => m.userData.draw(t)); const ol = smooth(clamp((k - .45) * 3)); e.pose({ hipL: [85, 5], hipR: [85, 5], knL: 80, knR: 80, shL: [25, 10], elL: 40, shR: [10, 10], elR: 20, headX: 20 - ol * 22 }); rosto(e, null, t, 'triste', { look: [0, -.6 + ol * .7] }); e.brilho(ol); g.pose(bolso(t, 2)); rosto(g, null, t, 'triste'); g.brilho(ol);
      e.root.updateMatrixWorld(true); const a = e.arms.L.el.getWorldPosition(new THREE.Vector3()); const s = new THREE.Vector3(-.9, 1.55, -.6); tubo.position.copy(a).add(s).multiplyScalar(.5); tubo.scale.y = a.distanceTo(s); tubo.lookAt(s); tubo.rotateX(PI / 2);
      camP(cm, [[0, [.75, 1.4, 3.3]], [1, [.6, 1.35, 3.0]]], ol > .5 ? cabeca(e, .05) : [0, .95, .5], k, 0, .1); return { tint: '#C8DCFF', focus: 2.5, range: 1.5 }; }; }),
  // E23 — Helena: "Ele tem cento e quinze anos, Guilherme, ele é a prova": de costas pro vidro, braços cruzados.
  cenaE(T(57, 0), T(58, 0), { fov: 32 }, (c) => { const L = laboratorio(c); const e = ator(c, ELIAS, 0, .55, 0); sentar(e, 0, .55, 0, .9); const h = ator(c, HELENA, .45, 1.9, PI - .2 + PI);
    return (t, k, cm) => { L.monitores.forEach(m => m.userData.draw(t)); e.pose({ hipL: [85, 5], hipR: [85, 5], knL: 80, knR: 80, shL: [25, 10], elL: 40, headX: 6 }); rosto(e, null, t, 'triste'); fala(h, 'helena', t, 'neutro', { shL: [55, -25], elL: 110, shR: [55, -25], elR: 110 }, .3, { brow: -.4 });
      camP(cm, [[0, [-.2, 1.35, 3.4]], [1, [-.1, 1.3, 3.0]]], [[0, [.3, 1.2, 1.5]], [1, cabeca(h, -.05)]], k, 0, .12); return { tint: '#C8DCFF', focus: 1.3, range: 1 }; }; }),
  // E24 — Gui: "Solta ele, que eu fico no lugar": um passo à frente, ombro a ombro com ela.
  cenaE(T(58, 0), T(59, 0), { fov: 30 }, (c) => { const L = laboratorio(c); const h = ator(c, HELENA, .45, 1.9, 0); const g = ator(c, GUI, -.7, 2.6, PI - .2);
    return (t, k, cm) => { const a = smooth(clamp(k * 3)); g.place(-.75, lerp(2.7, 2.25, a), 0, PI + .3); fala(g, 'gui', t, 'bravo', {}, .6); h.pose(soma(vivoS(t, 6, .2), { shL: [55, -25], elL: 110, shR: [55, -25], elR: 110 })); rosto(h, null, t, 'neutro', { look: [-.5, 0] });
      camP(cm, [[0, [-1.1, 1.35, 3.7]], [1, [-1.0, 1.32, 3.5]]], cabeca(g, 0), k, 0, .12); return { tint: '#C8DCFF', focus: 1.5, range: 1 }; }; }),
  // E25 — Elias: "Não, Guilherme, foge, essa é a regra": de pé, a mão espalmada no vidro; o vidro treme.
  cenaE(T(59, 0), T(60, 0), { fov: 30 }, (c) => { const L = laboratorio(c); const e = ator(c, ELIAS, 1.1, 1.08, 0);
    return (t, k, cm) => { L.monitores.forEach(m => m.userData.draw(t)); const b = T(59, 0) + .1; fala(e, 'elias', t, 'bravo', { shR: [95, 8], elR: 10, lean: 4 }, .6, { look: [0, .1] }); L.vidros[4].position.z = 1.4 + Math.sin(t * 80) * tremor(t, b, .01);
      camP(cm, add3([[0, [1.25, 1.25, 2.2]], [1, [1.2, 1.22, 2.0]]][0][1], sacud(t, b, .03)), cabeca(e, 0), 0, 0, .1); return { tint: '#C8DCFF', focus: 1.0, range: .8 }; }; }),
  // E26 — Gui: "Você seguiu tua regra por setenta e seis anos, e olha onde você tá": as mãos idênticas, uma de cada lado do vidro.
  cenaE(T(60, 0), T(61, 0), { fov: 30 }, (c) => { const L = laboratorio(c); const e = ator(c, ELIAS, 1.1, 1.08, 0), g = ator(c, GUI, 1.1, 1.72, PI);
    return (t, k, cm) => { L.monitores.forEach(m => m.userData.draw(t)); e.pose(soma(vivoS(t, 3, .2), { shR: [95, 8], elR: 10 })); rosto(e, null, t, 'triste', { look: [0, 0] }); const a = smooth(clamp(k * 2.5)); fala(g, 'gui', t, 'triste', { shL: [95 * a, -8], elL: 10 }, .4);
      camP(cm, [[0, [2.35, 1.25, 1.8]], [1, [2.25, 1.22, 1.75]]], [1.1, 1.1, 1.4], k, 0, .1); return { tint: '#C8DCFF', focus: 1.5, range: .8 }; }; }),

  // ================================================================= 61–63 — ao vivo
  // E27 — "Aí o Guilherme virou o celular pra ela, ao vivo".
  cenaE(T(61, 0), T(61, 8), { fov: 32 }, (c) => { const L = laboratorio(c); const h = ator(c, HELENA, .45, 1.9, 0); const g = ator(c, GUI, -.25, 2.25, PI + .6); const ph = celular2(); c.add(ph);
    return (t, k, cm) => { const a = smooth(clamp(k * 2.5)); g.pose(soma(vivoS(t, 2, .3), { shR: [40 + a * 55, 10], elR: 70 - a * 50 })); rosto(g, null, t, 'bravo'); naMao(ph, g, 'R', [0, -.04, .06], false); ph.rotation.set(0, PI + .6 + PI, 0); ph.tela.paint('l' + Math.round(t * 6), (x, w, hh) => pLive(x, w, hh, t, { n: 30 }));
      h.pose(soma(vivoS(t, 6, .2), { shL: [55, -25], elL: 110, shR: [55, -25], elR: 110 })); rosto(h, null, t, a > .8 ? 'surpreso' : 'neutro', { look: [-.3, 0] }); camP(cm, [[0, [1.3, 1.3, 3.2]], [1, [1.0, 1.25, 2.9]]], [.1, 1.15, 2.05], k, 0, .15); return { tint: '#C8DCFF', focus: 1.4, range: 1 }; }; }),
  // E28 — "trinta milhões de pessoas que já conheciam a cara dele assistindo naquele exato momento": a tela da live.
  cenaE(T(61, 8), T(61, 24), { fov: 26 }, (c) => { mesaEscura(c, '#0A0A10', '#E8F0FF'); const ph = celular2(); ph.position.set(0, .3, 0); ph.scale.setScalar(2.3); c.add(ph);
    return (t, k, cm) => { const n = 1 + Math.pow(k, .6) * 29; ph.tela.paint('l' + Math.round(t * 12), (x, w, h) => pLive(x, w, h, t, { n, rapido: true, corações: true })); cam(cm, [[0, [0, .3, .7]], [1, [0, .31, .5]]], [0, .3, 0], k, 0, .2); return {}; }; }),
  // E29 — "com o Tiago do lado de fora segurando a transmissão": estacionamento, notebook no capô, suando.
  cenaE(T(61, 24), T(62, 0), { fov: 32 }, (c) => { const V = vazio(c, { cor: '#C8D8FF', corChao: '#2A2A30' }); const car = carroPreto(false); car.position.set(-.2, 0, -3.0); c.add(car); const ti = ator(c, TIAGO36, -.2, -.55, PI); const nb = notebook(); c.add(nb); const l = new THREE.PointLight('#BEE0FF', 3, 4); l.position.set(-.3, 1.5, .8); c.add(l); const poste = new THREE.SpotLight('#FFD8A0', 20, 12, .5, .5); poste.position.set(2, 6, 2); c.add(poste);
    return (t, k, cm) => { V.anima(t); ti.pose(soma(vivoS(t, 4, .6), { shR: [55, 10], elR: 80, shL: [55, 10], elL: 80, lean: 14 })); rosto(ti, null, t, 'medo', { look: [0, -.5], lagrima: Math.sin(t * 3) > .5 ? 1 : 0 }); nb.position.set(-.2, .86, -1.2); nb.rotation.y = 0; if (nb.userData.sc) nb.userData.sc.paint('n' + Math.round(t * 6), (x, w, h) => pLive(x, w, h, t, { n: 30 }));
      camP(cm, [[0, [1.6, 1.4, .5]], [1, [1.3, 1.35, .2]]], [-.2, 1.05, -.9], k, 0, .2); return { ...NOITE, exposure: .85, vig: .6 }; }; }),
  // E30 — Gui: "Você quer meu sangue, você vai ter": olhando direto pra câmera do celular (pra nós).
  cenaE(T(62, 0), T(62, 7), { fov: 30 }, (c) => { const L = laboratorio(c); const g = ator(c, GUI, 0, 2.2, 0);
    return (t, k, cm) => { fala(g, 'gui', t, 'bravo', {}, .6, { look: [0, 0] }); camP(cm, [[0, [0, 1.25, 3.45]], [1, [0, 1.25, 3.25]]], cabeca(g, 0), k, 0, .35); return { tint: '#C8DCFF', focus: .8, range: .6, vig: .5 }; }; }),
  // E31 — "um tubo por mês pro resto da vida, de graça, com meu nome": a Helena ouvindo, os comentários na tela.
  cenaE(T(62, 7), T(62, 20), { fov: 30 }, (c) => { const L = laboratorio(c); const h = ator(c, HELENA, .45, 1.9, 0); const g = ator(c, GUI, -.25, 2.25, PI + .6); const ph = celular2(); c.add(ph);
    return (t, k, cm) => { g.pose(soma(vivoS(t, 2, .2), { shR: [95, 10], elR: 20 })); rosto(g, 'gui', t, 'bravo'); naMao(ph, g, 'R', [0, -.04, .06], false); ph.rotation.set(0, PI + .6 + PI, 0); ph.tela.paint('l' + Math.round(t * 6), (x, w, hh) => pLive(x, w, hh, t, { n: 30 }));
      h.pose(soma(vivoS(t, 6, .15), { shL: [55, -25], elL: 110, shR: [55, -25], elR: 110 })); rosto(h, null, t, 'preocupado', { look: [-.3, 0] }); camP(cm, [[0, [.2, 1.4, 3.6]], [1, [.3, 1.38, 3.3]]], [[0, cabeca(h, -.05)], [1, cabeca(h, 0)]], k, 0, .15); return { tint: '#C8DCFF', focus: 1.5, range: 1 }; }; }),
  // E32 — "pra ciência do mundo inteiro": a gota vira o globo de novo.
  cenaE(T(62, 20), T(62, 25), { fov: 32 }, (c) => { const V = vazio(c, { cor: '#BEE0FF', corChao: '#04060C', chao: false }); const gt = gota(.12); c.add(gt); const gb = globo(.45); c.add(gb);
    return (t, k, cm) => { V.anima(t); const a = smooth(clamp(k * 2.2)); gt.scale.setScalar(Math.max(.001, 1 - a)); gt.position.set(0, .95, 0); gb.scale.setScalar(Math.max(.001, a)); gb.position.set(0, .95, 0); gb.gira(t); cam(cm, [[0, [0, 1.0, .8]], [1, [0, 1.05, 1.9]]], [0, .95, 0], k, 0, .1); return { bloom: .5 }; }; }),
  // E33 — "mas com uma condição": um dedo levantado.
  cenaE(T(62, 25), T(62, 29), { fov: 28 }, (c) => { const L = laboratorio(c); const g = ator(c, GUI, 0, 2.2, 0);
    return (t, k, cm) => { fala(g, 'gui', t, 'bravo', { shR: [100, -10], elR: 120 }, .5); camP(cm, [[0, [.15, 1.25, 3.5]], [1, [.1, 1.25, 3.3]]], cabeca(g, -.08), k, 0, .3); return { tint: '#C8DCFF', focus: .8, range: .6 }; }; }),
  // E34 — "ele sai daqui hoje": aponta pro vidro; o Elias lá dentro.
  cenaE(T(62, 29), T(62, 33), { fov: 32 }, (c) => { const L = laboratorio(c); const e = ator(c, ELIAS, 1.1, 1.0, 0); const g = ator(c, GUI, -.3, 2.6, PI - .4);
    return (t, k, cm) => { L.monitores.forEach(m => m.userData.draw(t)); fala(g, 'gui', t, 'bravo', { shR: [95, 30], elR: 0 }, .5); e.pose(soma(vivoS(t, 3, .2), { shR: [95, 8], elR: 10 })); rosto(e, null, t, 'surpreso');
      camP(cm, [[0, [-1.9, 1.4, 2.0]], [1, [-1.75, 1.38, 1.9]]], [.4, 1.15, 1.8], k, 0, .15); return { tint: '#C8DCFF', focus: 2.4, range: 1.6 }; }; }),
  // E35 — "e ninguém nunca mais encosta na minha família": os dois, separados pelo vidro; brilho nas cicatrizes.
  cenaE(T(62, 33), T(63, 0), { fov: 28 }, (c) => { const L = laboratorio(c); const e = ator(c, ELIAS, 1.1, 1.08, 0), g = ator(c, GUI, 1.1, 1.72, PI);
    return (t, k, cm) => { e.pose(soma(vivoS(t, 3, .2), { shR: [95, 8], elR: 10 })); rosto(e, null, t, 'triste', { lagrima: 1 }); fala(g, 'gui', t, 'bravo', { shL: [95, -8], elL: 10 }, .4); const b = smooth(clamp(k * 2)); e.brilho(b); g.brilho(b);
      camP(cm, [[0, [2.35, 1.25, 1.8]], [1, [2.25, 1.24, 1.75]]], [1.1, 1.15, 1.4], k, 0, .1); return { tint: '#C8DCFF', bloom: .3, focus: 1.2, range: .8 }; }; }),
  // E36 — "A Helena olhou pra câmera": o rosto dela na lente do celular.
  cenaE(T(63, 0), T(63, 5), { fov: 26 }, (c) => { mesaEscura(c, '#0A0A10', '#E8F0FF'); const ph = celular2(); ph.position.set(0, .3, 0); ph.scale.setScalar(2.3); c.add(ph);
    return (t, k, cm) => { ph.tela.paint('l' + Math.round(t * 12), (x, w, h) => pLive(x, w, h, t, { n: 30.4 })); cam(cm, [[0, [0, .3, .5]], [1, [0, .34, .34]]], [[0, [0, .3, 0]], [1, [0, .34, 0]]], k, 0, .1); return {}; }; }),
  // E37 — "olhou pros comentários subindo".
  cenaE(T(63, 5), T(63, 9), { fov: 26 }, (c) => { mesaEscura(c, '#0A0A10', '#E8F0FF'); const ph = celular2(); ph.position.set(0, .3, 0); ph.scale.setScalar(2.3); c.add(ph);
    return (t, k, cm) => { ph.tela.paint('l' + Math.round(t * 12), (x, w, h) => pLive(x, w, h, t * 2, { n: 31, rapido: true, corações: true })); cam(cm, [[0, [-.03, .22, .36]], [1, [-.03, .24, .3]]], [-.03, .25, 0], k, 0, .1); return {}; }; }),
  // E38 — "olhou pro vidro".
  cenaE(T(63, 9), T(63, 12), { fov: 30 }, (c) => { const L = laboratorio(c); const e = ator(c, ELIAS, 1.1, 1.08, 0); const h = ator(c, HELENA, .2, 2.3, PI);
    return (t, k, cm) => { e.pose(soma(vivoS(t, 3, .2), { shR: [95, 8], elR: 10 })); rosto(e, null, t, 'triste'); h.pose(vivoS(t, 6, .2)); rosto(h, null, t, 'preocupado', { look: [.6, 0] });
      camP(cm, [[0, [1.0, 1.5, 3.4]], [1, [.9, 1.48, 3.2]]], [.8, 1.15, 1.3], k, 0, .1); return { tint: '#C8DCFF', focus: 2.4, range: 1.5 }; }; }),
  // E39 — "e abriu a porta": o dedo no painel em câmera lenta; a porta abre; o Elias sai.
  cenaE(T(63, 12), T(64, 0), { fov: 32 }, (c) => { const L = laboratorio(c); const e = ator(c, ELIAS, 0, .4, 0); const h = ator(c, HELENA, 1.3, 1.8, -PI / 2); const pn = new THREE.Mesh(new THREE.PlaneGeometry(.12, .18), emis('#3EF08A', .8)); pn.position.set(.72, 1.2, 1.46); c.add(pn);
    return (t, k, cm) => { const a = smooth(clamp((k - .25) * 2.5)); L.abrePorta(a); h.pose(soma(vivoS(t, 6, .2), { shR: [80 - a * 60, 0], elR: 10 })); rosto(h, null, t, 'neutro'); pn.material.emissive.set(a > .05 ? '#3EF08A' : '#F0D23E');
      const s = smooth(clamp((k - .55) * 2.2)); e.place(0, lerp(.4, 2.0, s), 0, 0); e.pose(s > 0 && s < 1 ? andar(t, { f: 1.2 }) : vivo(t, 3, .3)); rosto(e, null, t, 'surpreso');
      camP(cm, [[0, [1.25, 1.3, 2.3]], [.35, [1.0, 1.25, 2.6]], [1, [-.3, 1.35, 3.8]]], [[0, [.72, 1.2, 1.46]], [.35, [.4, 1.2, 1.5]], [1, [0, 1.1, 1.4]]], k, 0, .1); return { tint: '#C8DCFF', flash: tremor(t, T(63, 13), .15) }; }; }),

  // ================================================================= 64–68 — o reencontro
  // E40 — "No dia seguinte, um menino de cento e quinze anos com cara de dezessete entrou no estúdio": fachada de dia.
  cenaE(T(64, 0), T(64, 14), { fov: 34 }, (c) => { const F = fachadaEstudio(c); const e = ator(c, ELIAS, -2, 5, PI);
    return (t, k, cm) => { const a = smooth(k); e.place(lerp(-2.5, 1.4, a), lerp(5.5, 1.0, a), 0, PI - .7 * (1 - a)); e.pose(soma(andar(t, { f: 1.2, amp: .7 }), BOLSO)); rosto(e, null, t, 'preocupado');
      camP(cm, [[0, [-3, 1.6, 8]], [1, [-.2, 1.5, 5.0]]], [lerp(-2.5, 1.4, a), 1.4, lerp(5.5, 1, a)], k, 0, .15); return { exposure: 1.05, bloom: .3 }; }; }),
  // E41 — "do centro": de dentro, o Elias parado no batente, contra a luz; o sino tocando devagar.
  cenaE(T(64, 14), T(64, 24), { fov: 34 }, (c) => { const E = estudio(c); portaAberta(c, E); const e = ator(c, ELIAS, -1.8, 2.45, PI);
    return (t, k, cm) => { E.sino.rotation.z = Math.sin(t * 6) * .3 * (1 - k); e.pose(bolso(t, 3, .5)); rosto(e, null, t, 'preocupado'); camP(cm, [[0, [-.6, 1.25, -.6]], [1, [-.8, 1.25, -.2]]], [-1.8, 1.25, 2.4], k, 0, .1); return { exposure: .95, bloom: .6 }; }; }),
  // E42 — "e ficou parado na porta, com a mão no bolso": os pés que não passam da soleira.
  cenaE(T(64, 24), T(64, 33), { fov: 30 }, (c) => { const E = estudio(c); portaAberta(c, E); const e = ator(c, ELIAS, -1.8, 2.45, PI);
    return (t, k, cm) => { e.pose(soma(bolso(t, 3, .5), { hipR: [Math.max(0, Math.sin(t * 1.3)) * 15, 0], knR: Math.max(0, Math.sin(t * 1.3)) * 20 })); rosto(e, null, t, 'preocupado'); camP(cm, [[0, [-1.6, .25, 1.4]], [1, [-1.65, .3, 1.6]]], [-1.8, .1, 2.45], k, 0, .1); return { bloom: .5, focus: .9, range: .6 }; }; }),
  // E43 — "sem coragem de dar mais um passo": o rosto dele, hesitando.
  cenaE(T(64, 33), T(65, 0), { fov: 28 }, (c) => { const E = estudio(c); portaAberta(c, E); const e = ator(c, ELIAS, -1.8, 2.45, PI);
    return (t, k, cm) => { e.pose(soma(bolso(t, 3, .4), { headX: 10 })); rosto(e, null, t, 'triste', { look: [0, -.5] }); camP(cm, [[0, [-1.6, 1.25, 1.1]], [1, [-1.65, 1.25, 1.3]]], cabeca(e, .05), k, 0, .1); return { bloom: .5, focus: 1.1, range: .6 }; }; }),
  // E44 — "E uma senhora de oitenta e dois anos, de bengala": a Vó levantando do banco com esforço.
  cenaE(T(65, 0), T(65, 10), { fov: 32 }, (c) => { const E = estudio(c); portaAberta(c, E); const v = ator(c, VO82, -.4, -1.62, .6); const bg = bengala(); c.add(bg);
    return (t, k, cm) => { const a = smooth(clamp((k - .2) * 1.6)); sentar(v, -.4, lerp(-1.62, -1.45, a), .6, lerp(.84, .28 * .84 + .28, a)); v.pose({ hipL: [85 * (1 - a), 8], hipR: [85 * (1 - a), 8], knL: 85 * (1 - a), knR: 85 * (1 - a), shR: [40, 10], elR: 40, lean: 10 + a * 6 * Math.sin(a * PI) }); v.sombra.visible = a > .9; rosto(v, null, t, 'triste', { look: [-.4, 0] });
      naMao(bg, v, 'R', [0, -.03, 0], false); bg.rotation.set(0, 0, 0); camP(cm, [[0, [.6, 1.0, -.2]], [1, [.5, 1.1, 0]]], add3(cabeca(v, -.2), [0, 0, 0]), k, 0, .1); return { focus: 1.4, range: 1 }; }; }),
  // E45 — "atravessou o estúdio devagar": a bengala batendo no chão a cada passo.
  cenaE(T(65, 10), T(65, 14), { fov: 32 }, (c) => { const E = estudio(c); portaAberta(c, E); const v = ator(c, VO82, -.9, -.4, -.5); const bg = bengala(); c.add(bg);
    return (t, k, cm) => { const x = lerp(-.9, -1.4, k), z = lerp(-.4, .9, k); v.place(x, z, 0, -.4); v.pose(soma(andar(t, { f: .8, amp: .5 }), { shR: [40, 10], elR: 40, lean: 8 })); rosto(v, null, t, 'triste'); naMao(bg, v, 'R', [0, -.03, 0], false); bg.rotation.set(Math.sin(t * PI * 1.6) * .2, 0, 0);
      camP(cm, [x + .7, .35, z + .3], [x, .2, z], 0, 0, .1); return { focus: .8, range: .6 }; }; }),
  // E46 — "parou na frente dele": ela é mais baixa, olha pra cima.
  cenaE(T(65, 14), T(65, 18), { fov: 32 }, (c) => { const E = estudio(c); portaAberta(c, E); const e = ator(c, ELIAS, -1.8, 2.25, PI); const v = ator(c, VO82, -1.8, 1.72, 0); const bg = bengala(); c.add(bg);
    return (t, k, cm) => { e.pose(bolso(t, 3, .4)); rosto(e, null, t, 'triste', { look: [0, -.4] }); v.pose(soma(vivoS(t, 5, .3), { shL: [40, 10], elL: 40, headX: -12 })); rosto(v, null, t, 'triste', { look: [0, .5] }); naMao(bg, v, 'L', [0, -.03, 0], false); bg.rotation.set(0, 0, 0);
      camP(cm, [[0, [.1, 1.2, 1.9]], [1, [-.1, 1.18, 2.0]]], [-1.8, 1.0, 2.05], k, 0, .1); return { bloom: .5, focus: 1.8, range: 1 }; }; }),
  // E47 — "e passou o dedo na cicatriz da sobrancelha": o dedo toca; a cicatriz brilha dourada, mais longa.
  cenaE(T(65, 18), T(66, 0), { fov: 26 }, (c) => { const E = estudio(c); portaAberta(c, E); const e = ator(c, ELIAS, -1.8, 2.25, PI); const v = ator(c, VO82, -1.8, 1.75, 0);
    return (t, k, cm) => { const a = smooth(clamp(k * 1.6)); e.pose(soma(bolso(t, 3, .2), { headX: 6 })); rosto(e, null, t, 'triste', { look: [0, -.5] }); v.pose(soma(vivoS(t, 5, .2), { shR: [150 * a, -10], elR: 40, headX: -12 })); rosto(v, null, t, 'triste', { look: [0, .5] }); e.brilho(clamp((k - .5) * 2));
      camP(cm, [[0, [-.7, 1.3, 2.0]], [1, [-.85, 1.28, 2.05]]], [-1.8, 1.15, 2.05], k, 0, .1); return { bloom: .4 + clamp((k - .5) * 2) * .5, tint: '#FFE8B0', focus: 1.0, range: .6 }; }; }),
  // E48 — Vó: "Minha mãe dizia que meu pai tinha uma cicatriz bem aqui".
  cenaE(T(66, 0), T(67, 0), { fov: 28 }, (c) => { const E = estudio(c); portaAberta(c, E); const e = ator(c, ELIAS, -1.8, 2.25, PI); const v = ator(c, VO82, -1.8, 1.75, 0);
    return (t, k, cm) => { e.pose(soma(bolso(t, 3, .2), { headX: 6 })); rosto(e, null, t, 'triste', { look: [0, -.5], lagrima: k > .6 ? 1 : 0 }); e.brilho(1); fala(v, 'vo', t, 'triste', { shR: [150, -10], elR: 40, headX: -12 }, .3, { lagrima: 1, look: [0, .5] });
      camP(cm, [[0, [-.6, 1.25, 1.95]], [1, [-.7, 1.22, 2.0]]], [-1.8, 1.1, 2.05], k, 0, .1); return { bloom: .6, tint: '#FFE8B0', focus: 1.15, range: .6 }; }; }),
  // E49 — Elias: "Me perdoa, filha": o rosto desmorona, a primeira lágrima.
  cenaE(T(67, 0), T(68, 0), { fov: 24 }, (c) => { const E = estudio(c); portaAberta(c, E); const e = ator(c, ELIAS, -1.8, 2.25, PI);
    return (t, k, cm) => { fala(e, 'elias', t, 'triste', soma(BOLSO, { headX: 8 }), .3, { lagrima: 1, look: [0, -.4] }); camP(cm, [[0, [-1.72, 1.22, 1.25]], [1, [-1.75, 1.22, 1.4]]], cabeca(e, .06), k, 0, .1); return { bloom: .5, focus: .9, range: .5 }; }; }),
  // E50 — "Ela não falou nada, só abraçou ele": o abraço, a câmera girando em volta.
  cenaE(T(68, 0), T(68, 19), { fov: 34 }, (c) => { const E = estudio(c); portaAberta(c, E); const e = ator(c, ELIAS, -1.92, 2.2, PI); const v = ator(c, VO82, -1.66, 1.75, 0); const l6 = ator(c, LOURDES6, -1.7, 1.8, 0);
    return (t, k, cm) => { const HUG = { shL: [80, -25], elL: 70, shR: [80, -25], elR: 70 }; e.pose(soma(vivoS(t, 3, .2), HUG, { headX: 6, headZ: -8 })); rosto(e, null, t, 'triste', { lagrima: 1, olhosAbertos: false }); const menina = k > .45 && k < .7; v.root.visible = !menina; l6.root.visible = menina;
      v.pose(soma(vivoS(t, 5, .2), HUG, { lean: 4, headX: -4, headZ: 8 })); rosto(v, null, t, 'triste', { lagrima: 1, olhosAbertos: false }); l6.pose(soma(vivoS(t, 4, .2), { shL: [70, -20], elL: 50, shR: [70, -20], elR: 50 })); rosto(l6, null, t, 'feliz', { olhosAbertos: false });
      const a = -1.2 + k * 2.2; camP(cm, [-1.8 + Math.sin(a) * 1.5, 1.3, 2.0 - Math.cos(a) * 1.5], [-1.8, 1.0, 2.0], 0, 0, .1); return { bloom: .5, tint: '#FFE8C8', flash: Math.abs(k - .45) < .02 || Math.abs(k - .7) < .02 ? .4 : 0, ...(menina ? { old: .6, sep: .3 } : {}) }; }; }),
  // E51 — "e chamando ele de pai pela primeira vez em setenta e seis anos": o Gui encostado na cortina, chorando e rindo.
  cenaE(T(68, 19), T(69, 0), { fov: 30 }, (c) => { const E = estudio(c); portaAberta(c, E); const g = ator(c, GUI, .9, -2.1, -.4); const e = ator(c, ELIAS, -1.92, 2.2, PI); const v = ator(c, VO82, -1.66, 1.75, 0);
    return (t, k, cm) => { const HUG = { shL: [80, -25], elL: 70, shR: [80, -25], elR: 70 }; e.pose(soma(vivoS(t, 3, .2), HUG)); v.pose(soma(vivoS(t, 5, .2), HUG, { lean: 6 })); rosto(e, null, t, 'triste', { olhosAbertos: false }); rosto(v, null, t, 'triste', { olhosAbertos: false });
      g.pose(soma(vivo(t, 2, .5), { shR: [130, 10], elR: 120, lean: -4 })); rosto(g, null, t, 'feliz', { lagrima: 1 }); camP(cm, [[0, [-1.4, 1.3, 1.0]], [1, [-1.2, 1.28, .7]]], [[0, [-.2, 1.1, -1.4]], [1, cabeca(g, 0)]], k, 0, .1); return { bloom: .5, tint: '#FFE8C8', focus: lerp(3.2, 3.0, k), range: 1.5 }; }; }),

  // ================================================================= 69–73 — a foto final
  // E52 — "Naquela tarde, a Dona Lourdes montou o tripé".
  cenaE(T(69, 0), T(69, 8), { fov: 32 }, (c) => { const E = estudio(c); const v = ator(c, VO82, -.3, 1.3, PI); const bg = bengala(); bg.position.set(.05, .66, 1.45); bg.rotation.z = .2; c.add(bg);
    return (t, k, cm) => { const a = smooth(clamp(k * 1.5)); E.camT.scale.y = .7 + a * .3; v.pose(soma(vivoS(t, 5, .2), { shR: [70, 10], elR: 60, shL: [70, 10], elL: 60, lean: 10 })); rosto(v, null, t, 'feliz', { look: [0, -.4] });
      camP(cm, [[0, [.6, 1.25, -.3]], [1, [.45, 1.22, -.1]]], [-.3, 1.05, 1.1], k, 0, .1); return { exposure: 1.05, tint: '#FFF0D8' }; }; }),
  // E53 — "puxou a cortina vermelha": a cortina abre como um palco.
  cenaE(T(69, 8), T(69, 12), { fov: 36 }, (c) => { const E = estudio(c); const v = ator(c, VO82, 1.35, -2.05, -PI / 2);
    return (t, k, cm) => { const a = easeOut(clamp(k * 1.4)); E.cort.scale.x = .15 + a * .85; E.cort.position.x = -.4 + (1 - a) * 1.4; v.pose(soma(vivoS(t, 5, .2), { shR: [90, 10], elR: 20, lean: -6 })); rosto(v, null, t, 'feliz');
      camP(cm, [[0, [1.0, 1.4, 1.1]], [1, [.9, 1.4, .9]]], [-.2, 1.3, -2.4], k, 0, .1); return { exposure: 1.05, tint: '#FFF0D8' }; }; }),
  // E54 — "e chamou todo mundo pra frente da câmera": entram o Tiago, a filha, a mãe do Gui, o Gui.
  cenaE(T(69, 12), T(70, 0), { fov: 38 }, (c) => { const E = estudio(c); const A = familia(c, { eliasX: -2.0, eliasZ: 1.6 });
    return (t, k, cm) => { for (const [n, d] of [['tiago', .0], ['mae', .15], ['filha', .25], ['gui', .35]]) { const a = smooth(clamp((k - d) * 2.2)); const [x, z] = FAM[n]; A[n].place(lerp(x + 1.2, x, a), lerp(z + 1.4, z, a), 0, a < .99 ? -PI * .77 : 0); A[n].pose(a > 0 && a < .99 ? andar(t, { f: 1.4 }) : vivo(t, 2, .5)); rosto(A[n], null, t, 'feliz'); }
      A.vo.pose(soma(vivoS(t, 5, .3), { shR: [100 + Math.sin(t * 6) * 30, 10], elR: 60 })); rosto(A.vo, null, t, 'feliz'); A.elias.pose(bolso(t, 3)); rosto(A.elias, null, t, 'preocupado');
      cam(cm, [[0, [.8, 1.5, 1.6]], [1, [.7, 1.45, 1.35]]], [-.8, 1.0, -1.0], k, 0, .1); return { exposure: 1.05, tint: '#FFF0D8' }; }; }),
  // E55 — Elias: "Eu não tiro foto há setenta anos, é uma das regras": no canto, perto da porta, mão no bolso.
  cenaE(T(70, 0), T(71, 0), { fov: 30 }, (c) => { const E = estudio(c); const A = familia(c, { eliasX: -2.0, eliasZ: 1.6 }); A.elias.place(-2.0, 1.6, 0, PI * .78);
    return (t, k, cm) => { animaFamilia(A, t, 1, ['elias']); fala(A.elias, 'elias', t, 'feliz', BOLSO, .4, { look: [.3, 0] }); cam(cm, [[0, [-1.3, 1.3, .4]], [1, [-1.4, 1.28, .6]]], cabeca(A.elias, 0), k, 0, .1); return { exposure: 1.05, tint: '#FFF0D8', focus: 1.2, range: .8 }; }; }),
  // E56 — Gui: "Eu tenho regras novas agora, a primeira é ficar": puxa o Elias pelo braço até o meio.
  cenaE(T(71, 0), T(72, 0), { fov: 34 }, (c) => { const E = estudio(c); const A = familia(c);
    return (t, k, cm) => { animaFamilia(A, t, 1, ['elias', 'gui']); const a = smooth(clamp((k - .2) * 1.4)); const P = [lerp(-2.0, FAM.elias[0], a), lerp(1.6, FAM.elias[1], a)]; A.elias.place(P[0], P[1], 0, a < .99 ? PI * .8 : 0); A.gui.place(lerp(-2.5, FAM.gui[0], a), lerp(2.15, FAM.gui[1], a), 0, a < .99 ? PI * .85 : .2);
      A.elias.pose(a > 0 && a < .99 ? soma(andar(t, { f: 1.4 }), { shR: [60, 10], elR: 10 }) : bolso(t, 3)); rosto(A.elias, null, t, 'feliz'); fala(A.gui, 'gui', t, 'feliz', a > 0 && a < .99 ? soma(andar(t, { f: 1.4 }), { shL: [70, -10], elL: 10 }) : vivo(t, 2), .5);
      cam(cm, [[0, [.4, 2.2, 2.45]], [1, [.3, 2.1, 2.05]]], [lerp(-1.9, -.6, a), 1.05, lerp(1.2, -1.4, a)], k, 0, .1); return { exposure: 1.05, tint: '#FFF0D8' }; }; }),
  // E57 — "E pela primeira vez em quase um século, o Elias não ficou de canto": no meio da família.
  cenaE(T(72, 0), T(72, 8), { fov: 36 }, (c) => { const E = estudio(c); const A = familia(c);
    return (t, k, cm) => { animaFamilia(A, t); A.gui.pose(soma(vivo(t, 2, .4), { shL: [100, -40], elL: 40 })); A.vo.pose(soma(vivo(t, 5, .4), { shR: [100, -40], elR: 40 })); cam(cm, [[0, [-.75, 1.35, .9]], [1, [-.75, 1.3, .4]]], [-.8, 1.05, -1.75], k, 0, .1); return { exposure: 1.05, tint: '#FFF0D8', focus: 1.7, range: 1.4 }; }; }),
  // E58 — "nem no fundo, nem encostado no poste": as fotos antigas, ele sempre longe.
  cenaE(T(72, 8), T(72, 21), { fov: 30 }, (c) => { mesaEscura(c, '#2A1E16'); const F = [['f', 0], [1964, 1], [1979, 2], [1995, 3], [2008, 4]].map(([a, i]) => { const f = fotoPapel(.24, .17, 768); f.paint('o' + a, (x, w, h) => { if (a === 'f') pFesta(x, w, h); else { x.fillStyle = '#F4EEDC'; x.fillRect(0, 0, w, h); x.save(); x.translate(w * .05, h * .05); pAno(x, w * .9, h * .9, a); x.restore(); } }); f.rotation.x = -PI / 2; f.rotation.z = (i % 2 ? -.06 : .05); f.position.set(-.56 + i * .28, .002 + i * .0005, Math.sin(i * 2) * .02); c.add(f); return f; });
    return (t, k, cm) => { const x = lerp(-.56, .56, easeIO(k)); cam(cm, [x, .3, .1], [x, 0, 0], 0, 0, .05); return { old: .5, sep: .3, vig: .6, focus: .3, range: .25 }; }; }),
  // E59 — "ficou no meio": de volta, sendo abraçado pelos ombros.
  cenaE(T(72, 21), T(72, 24), { fov: 30 }, (c) => { const E = estudio(c); const A = familia(c);
    return (t, k, cm) => { animaFamilia(A, t); A.gui.pose(soma(vivo(t, 2, .4), { shL: [100, -40], elL: 40 })); A.vo.pose(soma(vivo(t, 5, .4), { shR: [100, -40], elR: 40 })); cam(cm, [[0, [-.25, 1.25, -.2]], [1, [-.25, 1.22, -.45]]], cabeca(A.elias, -.05), k, 0, .1); return { exposure: 1.08, tint: '#FFF0D8', bloom: .4, flash: k < .1 ? .4 : 0 }; }; }),
  // E60 — "e o Guilherme entendeu que nunca envelhecer não te obriga a fugir de todo mundo, a única coisa que te obriga" → "é o medo".
  cenaE(T(72, 24), T(73, 0), { fov: 28 }, (c) => { const E = estudio(c); const A = familia(c);
    return (t, k, cm) => { animaFamilia(A, t); rosto(A.gui, null, t, 'feliz', { look: [.2, .1] }); const md = T(72, 46); const esc = t > md ? Math.sin(clamp((t - md) / 1.0) * PI) : 0; cam(cm, [[0, [-.7, 1.25, -.45]], [1, [-.7, 1.22, -.7]]], cabeca(A.gui, 0), k, 0, .1); return { exposure: 1.05 - esc * .7, sat: 1 - esc * .6, tint: '#FFF0D8', focus: 1.1, range: .6 }; }; }),
  // E61 — "Flash, foto": o visor da câmera, o flash, o negativo virando positivo.
  cenaE(T(73, 0), T(73, 2), { fov: 40 }, (c) => { const E = estudio(c); const A = familia(c);
    return (t, k, cm) => { animaFamilia(A, t, 1); const f = t - T(73, 0); cam(cm, [-.75, 1.3, .75], [-.8, 1.05, -1.75], 0, 0, 0); return { exposure: 1.05 + tremor(f, .02, 2.5), flash: tremor(f, 0, 1), neg: f > .25 ? clamp(1 - (f - .25) / .9) : 0 }; }; }),
  // E62 — "quatro gerações de uma família na mesma imagem": a foto revelada, moldura antiga, carimbo 2036.
  cenaE(T(73, 2), T(73, 10), { fov: 30 }, (c) => { mesaEscura(c, '#2A1E16'); const f = fotoPapel(.36, .24, 1024); f.rotation.x = -PI / 2; f.position.y = .002; c.add(f);
    return (t, k, cm) => { const r = clamp(k * 2.5); f.paint('r' + Math.round(r * 20), (x, w, h) => pFinalNeg(x, w, h, r)); cam(cm, [[0, [0, .2, .1]], [1, [0, .42, .2]]], [0, 0, 0], k, 0, .05); return { flash: k < .06 ? .5 : 0 }; }; }),
  // E63 — "e dois meninos de dezessete anos com a mesma cicatriz, um com dezessete de verdade": lado a lado, as duas cicatrizes brilham.
  cenaE(T(73, 10), T(73, 24), { fov: 30 }, (c) => { const E = estudio(c); const A = familia(c);
    return (t, k, cm) => { animaFamilia(A, t); const b = smooth(clamp(k * 3)); A.gui.brilho(b); A.elias.brilho(b); cam(cm, [[0, [-.48, 1.28, .3]], [1, [-.48, 1.24, -.65]]], [-.48, 1.12, -1.72], k, 0, .1); return { bloom: .3 + b * .3, tint: '#FFF0D8', focus: lerp(2, 1.1, k), range: .8 }; }; }),
  // E64 — "e o outro com cento e quinze".
  cenaE(T(73, 24), T(74, 0), { fov: 26 }, (c) => { const E = estudio(c); const A = familia(c);
    return (t, k, cm) => { animaFamilia(A, t); A.elias.brilho(1); rosto(A.elias, null, t, 'feliz', { look: [0, 0] }); cam(cm, [[0, [-.25, 1.22, -.5]], [1, [-.25, 1.2, -.75]]], cabeca(A.elias, .06), k, 0, .1); return { bloom: .6, tint: '#FFF0D8', focus: 1.0, range: .6 }; }; }),

  // ================================================================= 74–75 — encerramento
  // E65 — "E você, se nunca mais envelhecesse, você ia fugir de todo mundo ou ia ficar?": tela dividida FUGIR / FICAR.
  cenaE(T(74, 0), T(75, 0), { fov: 36 }, (c) => { const V = vazio(c, { cor: '#FFD9A0', corChao: '#0E0A08', chao: false }); const A = fotoPapel(.9, .62, 1024), B = fotoPapel(.9, .62, 1024);
    A.paint('a', (x, w, h) => { x.save(); const W = w / .4; x.translate(-W * .6, 0); pFesta(x, W, h, { parte: 'dir' }); x.restore(); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 0, w, h); txt(x, 'FUGIR', w / 2, h * .14, h * .12, '#FFFFFF', 900); x.strokeStyle = '#F4EEDC'; x.lineWidth = 16; x.strokeRect(0, 0, w, h); });
    B.paint('b', (x, w, h) => { pFinal(x, w, h); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, w, h * .26); txt(x, 'FICAR', w / 2, h * .14, h * .12, '#FFFFFF', 900); }); A.position.set(-.5, 1, 0); B.position.set(.5, 1, 0); c.add(A, B);
    return (t, k, cm) => { V.anima(t); A.rotation.y = .12 + Math.sin(t) * .02; B.rotation.y = -.12 - Math.sin(t) * .02; A.position.y = 1 + Math.sin(t * 1.3) * .015; B.position.y = 1 + Math.sin(t * 1.3 + 1) * .015;
      const s = 1 + Math.max(0, Math.sin(t * PI * 2)) * .04; A.scale.setScalar(t > T(74, 8) && t < T(74, 12) ? s : 1); B.scale.setScalar(t > T(74, 13) ? s : 1); cam(cm, [[0, [0, 1.0, 2.3]], [1, [0, 1.0, 2.0]]], [0, 1.0, 0], k, 0, .05); return { bloom: .3, vig: .5 }; }; }),
  // E66 — "E me conta qual... se inscreve": a foto vira um porta-retrato na parede; o Elias dá uma piscadinha.
  cenaE(T(75, 0), T.fim(75) + .3, { fov: 34 }, (c) => { const E = estudio(c); const q = new THREE.Group(); q.position.set(1.95, 1.55, -2.66); c.add(q); q.add(rb(.62, .45, .04, '#5A3A22', 0, 0, 0, { r: .01, out: .004 })); const f = tela(.54, .37, 1024); f.position.z = .025; q.add(f);
    return (t, k, cm) => { const pis = t > T.fim(75) - 1.6 && t < T.fim(75) - 1.25; f.paint(pis ? 'p' : 'n', (x, w, h) => pFinal(x, w, h, { pisca: pis })); cam(cm, [[0, [1.95, 1.55, -2.1]], [.3, [1.9, 1.55, -1.85]], [1, [1.2, 1.5, .6]]], [[0, [1.95, 1.55, -2.66]], [1, [1.6, 1.45, -2.6]]], k, 0, .05); return { exposure: 1.05, tint: '#FFF0D8', vig: .45 }; }; }),
];
