// ATO C — sorvete e dia 2 (falas 12 a 16): chuva de sorvete no recreio, a diretora, a noite no teto, o bilhete no criado-mudo,
// o dia 2 consertando a rua, o hospital esvaziando, a mãe sem entender, o segundo bilhete e os 347 risquinhos.
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, vivoS, andar, clamp, lerp, easeIO, easeOut, smooth, cabeca, sacud, tremor, G, camK, cam2, rp,
  OURO, MEMO, FRIO, NOITE, QUENTE, TENSO, deitado, emPe, ondaOuro, trava, orbita } from './deus_comum.js';
import { GUI, GUI_CASA, MAE, ALUNO, DIRETORA, PACIENTE, VELHINHO, ENGESSADO, CRIANCA, ENFERMEIRA, MEDICO, pessoa } from './deus_elenco.js';
import { casa } from './deus_casa.js';
import { escola, hospital, bairro } from './deus_lugares.js';
import { sorvetes, bola, casquinha, guardaChuva, bilhete, TXT1, TXT2, celular, sprite } from './deus_pecas.js';

// ---------------------------------------------------------------- pátio com sorvete
// esconde quem fica colado na câmera (cabeça gigante na frente)
const abre = (L, cm, r = 1.2, fica = null) => L.forEach((a) => { const p = a.root.position; a.root.visible = a === fica || Math.hypot(p.x - cm.position.x, p.z - cm.position.z) > r; });
export function patioSorvete(c) { const E = escola(c, { rosa: true }); const S = sorvetes(c, [-9, 9, 0, 14, -7, 7], { n: 420 });
  const A = []; for (let i = 0; i < 16; i++) { const a = ator(c, ALUNO(i), -5 + (i % 8) * 1.35 + (i > 7 ? .6 : 0), -1 + (i > 7 ? 2.2 : 0) + (i % 3) * .3, Math.PI + ((i % 5) - 2) * .2); A.push(a); }
  const d = ator(c, DIRETORA, 3.2, 3.2, Math.PI - .4); const gc = guardaChuva(); c.add(gc); const cas = []; for (let i = 0; i < 9; i++) { const q = casquinha(['#F28AA8', '#6A3A22', '#F4EEDC'][i % 3]); gc.add(q); q.position.set(Math.cos(i * 2.4) * .3 * (i % 3 + 1) / 3, 1.06 + (i % 3) * .05, Math.sin(i * 2.4) * .3 * (i % 3 + 1) / 3); cas.push(q); }
  const g = ator(c, GUI, -.6, 3.6, Math.PI);
  const anima = (t) => { S(t, 2.6); A.forEach((a, i) => { a.pose(soma(G.bracosAbertos, { headX: -28, bob: Math.abs(Math.sin(t * 6 + i)) * .06, shL: [80 + Math.sin(t * 5 + i) * 20, 50] })); rosto(a, null, t, i % 3 ? 'rindo' : 'surpreso', { look: [0, .8], mouth: { open: .7 + .2 * Math.sin(t * 8 + i) } }); });
    d.pose(soma(vivo(t, 4, .2), { shR: [70, 10], elR: 60 })); naMao(gc, d, 'R', [0, -.05, 0], false); gc.position.y -= .5; gc.rotation.set(0, 0, .08); rosto(d, null, t, 'bravo', { look: [0, -.2] });
    g.pose(soma(G.bracosAbertos, vivo(t, 1, .3))); g.ouro(.8, 1); rosto(g, null, t, 'rindo', { look: [0, .6] }); };
  return { E, S, A, d, gc, cas, g, anima }; }

// ---------------------------------------------------------------- noite no quarto
function quartoNoite(c) { const C = casa(c, { hora: 'noite' }); C.abajur.intensity = 1.2; const g = ator(c, GUI_CASA, 0, 0, 0); deitado(g, -2.5, .43, .22, 0); const b = bilhete(TXT1); b.position.set(-1.92, .565, -1.38); b.rotation.set(-Math.PI / 2, 0, .4); c.add(b); return { C, g, b }; }

// ---------------------------------------------------------------- hospital lotado / curando
export function hosp(c, o = {}) { const H = hospital(c); H.frente(!!o.frente); const P = H.vagas.map((v, i) => { const def = i === 2 ? VELHINHO : i === 5 ? ENGESSADO : i === 8 ? CRIANCA(1) : PACIENTE(i); const p = ator(c, def, 0, 0, 0); deitado(p, v.x, v.tipo === 'maca' ? .8 : .08, v.z + (def === CRIANCA(1) ? .5 : .85), 0); return p; });
  const sent = [0, 1, 2, 3, 4].map((i) => { const p = ator(c, PACIENTE(i + 9), -H.W / 2 + .35, 1.6 - i * 1.1, Math.PI / 2); return p; }); const mae = ator(c, pessoa(6), -1.2, -3.4, .3); const crianca = ator(c, CRIANCA(3), -1.05, -3.25, .3);
  const enf = [0, 1].map((i) => ator(c, ENFERMEIRA(i), .2 - i * .4, -6 - i * 3, i ? 0 : Math.PI));
  const g = ator(c, GUI, -.2, 3.2, Math.PI);
  const anima = (t, cura = -1) => { P.forEach((p, i) => { rosto(p, null, t, cura >= 0 ? 'feliz' : 'triste', { look: [0, .4], blink: cura < 0 && i % 3 === 0 ? 1 : undefined }); });
    sent.forEach((p, i) => { p.pose({ ...G.sentadoChao, bob: -.17, hipL: [88, 4], hipR: [88, 4], knL: 88, knR: 88, lean: cura >= 0 ? 0 : 20, headX: cura >= 0 ? -5 : 25 }); rosto(p, null, t, cura >= 0 ? 'feliz' : 'triste'); });
    mae.pose(soma(vivo(t, 5, .3), { shL: [60, 30], elL: 90, shR: [60, 30], elR: 90 })); rosto(mae, null, t, cura >= 0 ? 'feliz' : 'preocupado'); naMao(crianca.root, mae, 'L', [0, -.45, .12], false); crianca.root.rotation.set(0, mae.root.rotation.y, 0);
    crianca.pose({ ...G.sentadoChao, bob: 0 }); rosto(crianca, null, t, cura >= 0 ? 'rindo' : 'choro', { lagrima: cura < 0 });
    enf.forEach((e, i) => { e.pose(cura >= 0 ? soma(G.maosCabeca, vivo(t, i, .2)) : andar(t + i)); rosto(e, null, t, cura >= 0 ? 'surpreso' : 'preocupado'); if (cura < 0) e.place(.2 - i * .4, -6 - i * 3 + ((t * .6) % 3) * (i ? 1 : -1), 0, i ? 0 : Math.PI); }); };
  return { H, P, sent, mae, crianca, enf, g, anima }; }

// ---------------------------------------------------------------- quarto do segundo bilhete / risquinhos (noite, lanterna do celular)
export function quartoRiscos(c, o = {}) { const C = casa(c, { hora: 'noite', riscos: o.riscos }); C.abajur.intensity = o.abajur ?? .4; C.luzes.LMO.intensity = 0; const g = ator(c, GUI_CASA, -3.6, -.2, -Math.PI / 2);
  const cel = celular(); c.add(cel); const lan = new THREE.SpotLight('#FFFFFF', 0, 5, .45, .5, 1.4); c.add(lan, lan.target); return { C, g, cel, lan }; }

export const ATO_C = [
  // F1 — "E choveu, no meio do recreio, um céu cor de rosa": EFEITO PODER, o céu do pátio vira rosa numa onda.
  cena(T(12, 0), T(12, 'chocolate'), { fov: 46 }, (c) => { const P = patioSorvete(c); const O = ondaOuro(c, [-.6, 1.2, 3.6], { r: 40, dur: 1.5, y0: -1.2 }); const t0 = T(12, 0);
    return (t, k, cm) => { P.anima(t); O(t - t0, cm); cam(cm, [[0, [-.2, 1.2, 8.5]], [1, [-.4, 1.6, 7.6]]], [[0, [-.4, 2.0, 0]], [1, [-.4, 3.4, 0]]], easeIO(k)); return { sat: 1.25, flash: tremor(t, t0, .4) }; }; }),
  // F2 — "chocolate, morango, flocos": três bolas caindo em câmera lenta, uma na boca aberta de um aluno.
  cena(T(12, 'chocolate'), T(12, 'quinhentos'), { fov: 30 }, (c) => { const P = patioSorvete(c); const B = ['#6A3A22', '#F28AA8', '#F4EEDC'].map((cor) => { const b = bola(cor, .1); c.add(b); return b; }); const a = P.A[3];
    return (t, k, cm) => { P.anima(t); a.pose(soma(G.bracosAbertos, { headX: -40 })); rosto(a, null, t, 'surpreso', { look: [0, 1], mouth: { open: 1 } }); const h = cabeca(a, .15, .12);
      B.forEach((b, i) => { const q = clamp(k * 1.2 - i * .12); b.position.set(h[0] + (i - 1) * .35 * (1 - q), h[1] + .1 + (1 - q) * 1.4 + i * .15, h[2] + .1); b.visible = !(i === 1 && q >= 1); b.rotation.set(t, t * .7, 0); });
      cam(cm, [[0, [h[0] + .7, h[1] + .75, h[2] - 1.5]], [1, [h[0] + .5, h[1] + .6, h[2] - 1.2]]], [h[0], h[1] + .3, h[2]], easeIO(k)); abre(P.A, cm, 1.3, a); return { sat: 1.25, focus: 1.4, range: .5 }; }; }),
  // F3 — "quinhentos alunos gritando de boca aberta": plano aberto do pátio lotado, todo mundo de boca aberta pro céu.
  cena(T(12, 'quinhentos'), T(12, 'diretora'), { fov: 52 }, (c) => { const P = patioSorvete(c); const extras = []; for (let i = 0; i < 24; i++) extras.push(ator(c, ALUNO(i + 20), -8 + (i % 12) * 1.4, -4 - Math.floor(i / 12) * 1.3, Math.PI));
    return (t, k, cm) => { P.anima(t); extras.forEach((a, i) => { a.pose(soma(G.bracosAbertos, { headX: -30, bob: Math.abs(Math.sin(t * 6 + i)) * .06 })); rosto(a, null, t, 'rindo', { mouth: { open: .9 } }); });
      cam(cm, [[0, [0, 6, 11]], [1, [-1, 5, 9.5]]], [0, 1, -1], easeIO(k)); return { sat: 1.25 }; }; }),
  // F4 — "e a diretora debaixo de um guarda-chuva cheio de casquinha": ela pega uma e lambe escondido.
  cena(T(12, 'diretora'), T(12, 'naquela'), { fov: 32 }, (c) => { const P = patioSorvete(c); const q = casquinha('#F28AA8'); c.add(q); const t0 = T(12, 'casquinha') - .2;
    return (t, k, cm) => { P.anima(t); const a = smooth(clamp((t - t0) / .6)); P.d.pose(soma(vivo(t, 4, .2), { shR: [70, 10], elR: 60, shL: [lerp(20, 110, a), 10], elL: lerp(20, 120, a) })); naMao(q, P.d, 'L', [0, -.03, .06], false); q.rotation.set(0, 0, .3);
      rosto(P.d, null, t, a > .5 ? 'feliz' : 'bravo', { look: a > .5 ? [.5, 0] : [0, -.2], lingua: a > .8, mouth: a > .8 ? { open: .4 } : undefined }); camK(cm, P.d, k, { d: [2.3, 2.0], a: [60, 50], y: [.45, .35] }); abre(P.A, cm, 1.6); return { sat: 1.2 }; }; }),
  // F5 — "naquela noite, o Guilherme ficou deitado olhando pro teto": corte seco pro quarto escuro; as cores somem.
  cena(T(12, 'naquela'), T(12, 'ele', 1), { fov: 36 }, (c) => { const Q = quartoNoite(c);
    return (t, k, cm) => { Q.g.pose({ shL: [10, 10], elL: 20, shR: [150, 20], elR: 120 }); rosto(Q.g, null, t, 'neutro', { look: [0, .4] }); cam(cm, [[0, [-2.5, 2.4, -.7]], [1, [-2.5, 2.1, -.75]]], [-2.5, .7, -.8], easeIO(k)); return { ...NOITE, sat: .6, vig: .7 }; }; }),
  // F6 — "ele não tinha um superpoder, ele tinha todos": ícones de poderes girando e virando uma coroa de luz (tela) + brilho.
  cena(T(12, 'ele', 1), T(12, 'em', 1), { fov: 30 }, (c) => { const Q = quartoNoite(c); const t0 = T(12, 'todos');
    return (t, k, cm) => { Q.g.pose({ shL: [10, 10], elL: 20, shR: [150, 20], elR: 120 }); const a = smooth(clamp((t - t0) / .6)); Q.g.ouro(.4 + .6 * a, .5 * a); rosto(Q.g, null, t, a > .5 ? 'feliz' : 'neutro', { look: [0, .4] });
      const h = cabeca(Q.g, .1); cam(cm, [[0, [h[0] + .1, h[1] + 1.3, h[2] + .2]], [1, [h[0] + .1, h[1] + .9, h[2] + .15]]], h, easeIO(k)); return { ...NOITE, sat: .7 + .4 * a, bloom: .3 + .5 * a, bloomT: .6 }; }; }),
  // F7 — "e em cima do criado-mudo, a frase continuava lá, não salve ela": a câmera desce até o bilhete aberto.
  cena(T(12, 'em', 1), T(12, 'dia'), { fov: 30 }, (c) => { const Q = quartoNoite(c);
    return (t, k, cm) => { Q.g.pose({ shL: [10, 10], elL: 20, shR: [150, 20], elR: 120 }); rosto(Q.g, null, t, 'neutro', { look: [.5, .2] }); cam(cm, [[0, [-2.0, 1.4, -.6]], [1, [-1.95, .95, -1.05]]], [[0, [-2.0, .8, -1.3]], [1, [-1.92, .57, -1.38]]], easeIO(k)); return { ...NOITE, vig: .75 }; }; }),

  // G1 — "dia dois, ele acordou com um plano, se ele podia tudo, ia consertar tudo": card DIA 2; ele sai na rua de manhã, decidido.
  cena(T(12, 'dia'), T(12, 'começou'), { fov: 38 }, (c) => { const B = bairro(c); const g = ator(c, GUI, 1.5, 10, Math.PI);
    return (t, k, cm) => { g.place(1.5, lerp(10, 7, k), .0, Math.PI); g.pose(andar(t, { f: 1.7 })); rosto(g, null, t, 'feliz', { look: [0, 0] }); cam(cm, [[0, [1.6, 1.5, 4.8]], [1, [1.6, 1.4, 3.6]]], cabeca(g, 0), k); return { ...QUENTE }; }; }),
  // G2 — "começou pela rua dele, os buracos fecharam": estalo de dedo, o buraco fecha como zíper.
  cena(T(12, 'começou'), T(12, 'esgoto'), { fov: 34 }, (c) => { const B = bairro(c); const g = ator(c, GUI, .2, 5.6, Math.PI - .3); const t0 = T(12, 'buracos'); const O = ondaOuro(c, [1.2, .2, 4], { r: 3, dur: .8, y0: -.2 });
    return (t, k, cm) => { g.pose(soma(vivo(t, 1, .3), { shR: [75, 10], elR: 40 })); g.ouro(t > t0 - .2 && t < t0 + .8 ? 1 : .2, 1); rosto(g, null, t, 'feliz', { look: [.3, -.5] }); B.set.buraco(smooth(clamp((t - t0) / 1.1))); O(t - t0 - .2, cm);
      cam(cm, [[0, [2.6, 1.2, 6.2]], [1, [2.3, 1.0, 5.6]]], [1.2, .1, 4], easeIO(k)); return { ...QUENTE, bloom: .4 }; }; }),
  // G3 — "o esgoto aberto sumiu": a faixa verde escura some da sarjeta.
  cena(T(12, 'esgoto'), T(12, 'posto'), { fov: 36 }, (c) => { const B = bairro(c); B.set.buraco(1); const g = ator(c, GUI, -1.5, 1.5, Math.PI + .5); const t0 = T(12, 'sumiu') - .3;
    return (t, k, cm) => { g.pose(soma(vivo(t, 1, .3), { shR: [75, 10], elR: 40 })); g.ouro(.3, 1); rosto(g, null, t, 'feliz', { look: [-.3, -.6] }); B.set.esgoto(smooth(clamp((t - t0) / .7)));
      cam(cm, [[0, [-1.0, 2.6, 1.8]], [1, [-1.4, 2.4, 1.0]]], [-3.7, 0, -2.5], easeIO(k)); return { ...QUENTE }; }; }),
  // G4 — "o posto de saúde fechado há dois anos abriu as portas sozinho, com remédio na prateleira": a grade sobe, luzes acendem, remédios enchem.
  cena(T(12, 'posto'), T(12, 'aí'), { fov: 40 }, (c) => { const B = bairro(c); B.set.buraco(1); B.set.esgoto(1); const g = ator(c, GUI, 3.0, -7.5, -Math.PI / 2 - .3); const t0 = T(12, 'abriu');
    return (t, k, cm) => { g.pose(soma(vivo(t, 1, .3), { shR: [75, 10], elR: 40 })); g.ouro(.4, 1); rosto(g, null, t, 'feliz'); B.set.posto(smooth(clamp((t - t0) / 1.0)), clamp((t - T(12, 'remédio')) / 1.0));
      cam(cm, [[0, [0, 1.5, -3.5]], [1, [.8, 1.4, -5.5]]], [7, 1.4, -10], easeIO(k)); return { ...QUENTE }; }; }),
  // G5 — "e aí ele foi até o hospital onde a mãe trabalhava, corredor lotado, gente deitada em maca no chão, criança chorando".
  cena(T(12, 'aí'), T(12, 'ele', 7), { fov: 42 }, (c) => { const P = hosp(c); P.g.root.visible = false;
    return (t, k, cm) => { P.anima(t); P.H.pisca(t); cam(cm, [[0, [.5, 1.7, 3.4]], [1, [.2, 1.55, .6]]], [[0, [0, 1.0, -6]], [1, [-1.2, 1.0, -3.4]]], easeIO(k)); return { ...FRIO }; }; }),
  // G6 — "e ele parou no meio da recepção e falou, curem todo mundo aqui": olhos dourados, ONDA GIGANTE atravessa o corredor.
  cena(T(12, 'ele', 7), T(12, 'velhinho'), { fov: 40 }, (c) => { const P = hosp(c); const t0 = T(12, 'curem'); const O = ondaOuro(c, [-.2, 1.2, 3.2], { r: 26, dur: 1.6 });
    return (t, k, cm) => { const cura = t > t0 + .4 ? 1 : -1; P.anima(t, cura); P.H.pisca(t, cura < 0); P.g.pose(soma(G.bracosAbertos, { shL: [lerp(20, 70, smooth(clamp((t - t0) / .4))), 50], shR: [lerp(20, 70, smooth(clamp((t - t0) / .4))), 50] })); const a = smooth(clamp((t - t0 + .3) / .4)); P.g.ouro(a, a);
      rosto(P.g, 'n', t, 'neutro', { look: [0, 0], mouth: t > T(12, 'curem') - .05 && t < T(12, 'aqui') + .2 ? { open: .3 + .2 * Math.sin(t * 20) } : undefined }); O(t - t0, cm);
      if (k < .5) camK(cm, P.g, k * 2, { d: [2.0, 1.7], a: [0, 0], y: [0, 0] }); else cam(cm, [[0, [-.2, 2.0, 5.2]], [1, [-.2, 2.2, 6]]], [-.2, 1.0, -5], (k - .5) * 2); return t > t0 ? { ...OURO, exposure: .85, bloom: .35, bloomT: .8 } : FRIO; }; }),
  // G7 — "o velhinho do oxigênio respirou fundo sozinho": tira a máscara e respira fundo, sorrindo.
  cena(T(12, 'velhinho'), T(12, 'criança', 2), { fov: 30 }, (c) => { const P = hosp(c); const v = P.P[2]; const t0 = T(12, 'respirou');
    return (t, k, cm) => { P.anima(t, 1); const a = smooth(clamp((t - t0) / .8)); v.pose({ shR: [lerp(0, 120, a), 10], elR: lerp(0, 90, a), headX: -10 * a }); rosto(v, null, t, a > .5 ? 'feliz' : 'sono', { mouth: { open: .3 * a } });
      const h = cabeca(v, 0); cam(cm, [[0, [h[0] - .9, h[1] + .7, h[2] + .5]], [1, [h[0] - .75, h[1] + .55, h[2] + .4]]], h, easeIO(k)); return { ...OURO, bloom: .22, bloomT: .88, exposure: .88 }; }; }),
  // G8 — "a criança com febre parou de chorar": para de chorar e dá risada.
  cena(T(12, 'criança', 2), T(12, 'homem'), { fov: 30 }, (c) => { const P = hosp(c); const t0 = T(12, 'parou', 2);
    return (t, k, cm) => { P.anima(t, t > t0 ? 1 : -1); camK(cm, P.crianca, k, { d: [1.6, 1.4], a: [-60, -50], y: [.3, .2] }); return t > t0 ? { ...OURO, bloom: .3, bloomT: .85, exposure: .88 } : FRIO; }; }),
  // G9 — "um homem com a perna engessada levantou e começou a andar": dá um passo, o gesso racha e cai.
  cena(T(12, 'homem'), T(12, 'em', 3), { fov: 36 }, (c) => { const P = hosp(c); const e = P.P[5]; const v = P.H.vagas[5]; const t0 = T(12, 'levantou');
    const gesso = new THREE.Mesh(new THREE.CylinderGeometry(.075, .07, .42, 10), new THREE.MeshToonMaterial({ color: '#F4F4EE' })); c.add(gesso);
    return (t, k, cm) => { P.anima(t, 1); const a = clamp((t - t0) / .7); if (a > 0) { emPe(e); e.place(v.x - .6 * smooth(a), v.z + .3, 0, -Math.PI / 2); e.pose(a < 1 ? soma(vivo(t, 2, .2), { lean: 10 }) : andar(t)); if (a >= 1) e.place(v.x - .6 - (t - t0 - .7) * .5, v.z + .3, 0, -Math.PI / 2); } rosto(e, null, t, 'feliz');
      const l = e.legs.R.an; l.updateMatrixWorld(true); const p = new THREE.Vector3(); l.getWorldPosition(p); const solto = t > t0 + 1.0; gesso.position.set(p.x, solto ? .06 : p.y + .2, solto ? p.z + .2 : p.z); gesso.rotation.set(solto ? Math.PI / 2 : 0, 0, 0);
      cam(cm, [[0, [v.x - 2.6, 1.3, v.z + 1.8]], [1, [v.x - 2.4, 1.2, v.z + 1.4]]], [v.x - .5, .7, v.z + .3], easeIO(k)); return { ...OURO, bloom: .35 }; }; }),
  // G10 — "e em dez minutos o hospital mais cheio da cidade estava vazio": time-lapse, macas vazias, enfermeiros confusos. Contador 214 → 0.
  cena(T(12, 'em', 3), T(13, 0), { fov: 44 }, (c) => { const P = hosp(c); P.g.root.visible = false; const t0 = T(12, 'em', 3), t1 = T(13, 0);
    return (t, k, cm) => { P.anima(t, 1); const q = clamp((t - t0) / (t1 - t0 - .4)); P.P.forEach((p, i) => { p.root.visible = i / P.P.length > q; }); P.sent.forEach((p, i) => { p.root.visible = i / P.sent.length > q; }); P.mae.root.visible = P.crianca.root.visible = q < .6;
      P.enf.forEach((e, i) => { e.place(.2 - i * .4, -2 - i * 1.5, 0, i ? .4 : Math.PI - .4); e.pose(soma(G.maosCintura, vivo(t, i, .2))); rosto(e, null, t, 'desconfiado'); });
      cam(cm, [[0, [0, 2.4, 4.0]], [1, [0, 2.3, 3.6]]], [0, .8, -7], k); return { tint: '#F4FAFF', exposure: 1.05 }; }; }),
  // G11 — MÃE: "Ninguém tá entendendo nada, todo mundo melhorou ao mesmo tempo": tirando a luva azul devagar.
  cena(T(13, 0), T(13, 'filho'), { fov: 32 }, (c) => { const P = hosp(c); P.P.forEach((p) => { p.root.visible = false; }); P.sent.forEach((p) => { p.root.visible = false; }); P.mae.root.visible = P.crianca.root.visible = false; P.enf.forEach((e) => { e.root.visible = false; }); P.g.root.visible = false;
    const m = ator(c, MAE, -.4, -2.6, Math.PI - .3);
    return (t, k, cm) => { fala(m, 'm', t, 'surpreso', { shL: [55, 10], elL: 100, shR: [55, -5], elR: 100, headX: 8 }, .3, { look: [.4, 0] }); camK(cm, m, k, { d: [2.2, 2.0], a: [15, 5], y: [0, 0] }); return { tint: '#F4FAFF' }; }; }),
  // G12 — "filho, o que você tá fazendo aqui?": ela vê o Guilherme parado na recepção.
  cena(T(13, 'filho'), T(14, 0), { fov: 34 }, (c) => { const P = hosp(c); P.P.forEach((p) => { p.root.visible = false; }); P.sent.forEach((p) => { p.root.visible = false; }); P.mae.root.visible = P.crianca.root.visible = false; P.enf.forEach((e) => { e.root.visible = false; });
    const m = ator(c, MAE, -.3, -.4, Math.PI - .1); P.g.place(-.2, 1.6, 0, 0);
    return (t, k, cm) => { fala(m, 'm', t, 'desconfiado', { shL: [10, 10], elL: 20 }, .3, { look: [0, 0] }); P.g.pose(soma(G.maosBolso, vivo(t, 1, .3))); rosto(P.g, null, t, 'feliz'); cam2(cm, m, P.g, k, { d: [3.0, 2.7], a: [80, 70], y: [.1, .1] }); return { tint: '#F4FAFF' }; }; }),
  // G13 — GUILHERME: "Vim te buscar pro almoço": mãos no bolso do moletom, sorriso de lado, brilho sumindo dos olhos.
  cena(T(14, 0), T(15, 0), { fov: 30 }, (c) => { const P = hosp(c); P.P.forEach((p) => { p.root.visible = false; }); P.sent.forEach((p) => { p.root.visible = false; }); P.mae.root.visible = P.crianca.root.visible = false; P.enf.forEach((e) => { e.root.visible = false; }); P.g.place(-.2, 1.6, 0, 0);
    return (t, k, cm) => { P.g.pose(soma(G.maosBolso, vivo(t, 1, .3))); P.g.ouro(.7 * (1 - k), 0); rosto(P.g, 'g', t, 'feliz', { smile: .6, look: [-.2, 0] }); camK(cm, P.g, k, { d: [2.0, 1.8], a: [-20, -10], y: [0, 0] }); return { tint: '#F4FAFF' }; }; }),

  // H1 — "Mas foi naquela noite que ele achou o segundo bilhete": corte seco pro quarto escuro, cores frias.
  cena(T(15, 0), T(15, 'colchão'), { fov: 36 }, (c) => { const Q = quartoRiscos(c);
    return (t, k, cm) => { Q.g.place(lerp(-1.4, -2.0, k), .3, 0, -Math.PI / 2 - .4); Q.g.pose(andar(t, { f: 1.2 })); rosto(Q.g, null, t, 'sono'); camK(cm, Q.g, k, { d: [2.2, 2.0], a: [25, 15], y: [.3, .2] }); return { ...NOITE, sat: .6, vig: .7 }; }; }),
  // H2 — "e o colchão tava torto, ele levantou o colchão pra arrumar, e embaixo, colado com fita, outro papel": lanterna do celular iluminando.
  cena(T(15, 'colchão'), T(15, 'mesma'), { fov: 34 }, (c) => { const Q = quartoRiscos(c); Q.C.colchao.visible = true; const b = bilhete(TXT2, { size: 44, lh: 50, dobrado: false }); b.scale.setScalar(.8); c.add(b); const fita = new THREE.Mesh(new THREE.PlaneGeometry(.06, .2), new THREE.MeshToonMaterial({ color: '#E8D49A', transparent: true, opacity: .85 })); c.add(fita); const t0 = T(15, 'levantou');
    return (t, k, cm) => { const a = smooth(clamp((t - t0) / .8)); Q.C.colchao.position.set(-2.5, .43, -.68); Q.C.colchao.rotation.set(0, 0, -a * .55); Q.C.colchao.position.y = .43 + a * .25; Q.C.colchao.position.x = -2.5 - a * .05;
      Q.g.place(-1.75, -.5, 0, -Math.PI / 2); Q.g.pose(soma(vivo(t, 1, .2), { lean: 25, shL: [lerp(40, 80, a), 10], elL: 20, shR: [60, -10], elR: 50 })); rosto(Q.g, null, t, a > .9 ? 'surpreso' : 'tedio', { look: [0, -.6] }); naMao(Q.cel, Q.g, 'R', [0, -.08, .03]);
      Q.lan.intensity = 14; Q.lan.position.copy(Q.cel.position); Q.lan.target.position.set(-2.4, .42, -.7); b.position.set(-2.35, .425, -.7); b.rotation.set(Math.PI / 2, 0, -.3); fita.position.set(-2.35, .424, -.7); fita.rotation.set(Math.PI / 2, 0, .5);
      cam(cm, [[0, [-3.3, 1.55, .75]], [1, [-3.35, 1.35, .45]]], [-2.2, .55, -.6], easeIO(k)); return { ...NOITE, vig: .75 }; }; }),
  // H3 — "a mesma letra, só que mais nervosa, tudo que você muda com o poder volta, olha atrás do guarda-roupa": bilhete na tela, letra tremida.
  cena(T(15, 'mesma'), T(15, 'olha'), { fov: 22, bg: '#0E0E12' }, (c) => { const Q = quartoRiscos(c); Q.g.root.visible = false; const b = bilhete(TXT2, { size: 44, lh: 50, borrao: true }); b.position.set(-3, 1.0, 0); c.add(b);
    return (t, k, cm) => { b.position.x = -3 + .002 * Math.sin(t * 33); cam(cm, [[0, [-3, 1.0, .34]], [1, [-3, 1.0, .27]]], [-3, 1.0, 0], k); return { vig: .85, exposure: .85, tint: '#D8E0FF' }; }; }),
  // H4 — "olha atrás do guarda-roupa" → a câmera vira até o guarda-roupa; o espelho rachado reflete o rosto dele.
  // H5 — "ele empurrou o guarda-roupa, que nunca tinha saído do lugar desde que eles se mudaram": esforço, poeira, espelho balançando.
  cena(T(15, 'olha'), T(15, 'parede'), { fov: 38 }, (c) => { const Q = quartoRiscos(c, { abajur: .8 }); const t0 = T(15, 'empurrou');
    return (t, k, cm) => { const a = smooth(clamp((t - t0) / (T(15, 'parede') - t0 - .3))); Q.C.arrasta(a); const gz = Q.C.gr.position.z; Q.g.place(-3.85, gz + .95, 0, Math.PI); Q.g.pose(soma(G.maosFrente, { lean: 28, knL: 20, knR: 30, bob: -.05, headX: -10 }, { bob: Math.sin(t * 10) * .01 })); rosto(Q.g, null, t, 'bravo', { look: [0, 0] }); naMao(Q.cel, Q.g, 'R', [0, -.08, .03]); Q.cel.visible = false;
      cam(cm, [[0, [-2.4, 1.4, 1.9]], [1, [-2.3, 1.3, 1.6]]], [-4.0, .9, gz + .2], easeIO(k)); const s = sacud(t, t0 + .3, .015); cm.position.x += s[0]; return { ...NOITE, vig: .7 }; }; }),
  // H6 — "e a parede de trás estava cheia de risquinhos, feitos à caneta, em grupos de cinco, do chão até a altura do joelho": lanterna revelando.
  cena(T(15, 'parede'), T(15, 'centenas'), { fov: 36 }, (c) => { const Q = quartoRiscos(c, { riscos: true, abajur: .15 }); Q.g.place(-3.55, .05, 0, -Math.PI / 2 - .3);
    return (t, k, cm) => { Q.g.pose(soma(vivo(t, 1, .2), { shR: [70, 10], elR: 20, lean: 20, knL: 40, knR: 40, bob: -.15 })); rosto(Q.g, null, t, 'medo', { look: [-.3, -.5] }); naMao(Q.cel, Q.g, 'R', [0, -.08, .03]); Q.cel.lanterna(.6);
      Q.lan.intensity = 18; Q.lan.position.copy(Q.cel.position); Q.lan.target.position.set(-4.6, .25, lerp(-1.1, .1, easeIO(k))); Q.C.RT.draw(347);
      cam(cm, [[0, [-3.3, 1.0, -1.45]], [1, [-3.4, .85, -1.35]]], [[0, [-4.6, .3, -.9]], [1, [-4.6, .25, -.3]]], easeIO(k)); return { ...NOITE, vig: .8 }; }; }),
  // H7 — "centenas de risquinhos": um mar de tracinhos do chão até o joelho.
  cena(T(15, 'centenas'), T(15, 'contou'), { fov: 44 }, (c) => { const Q = quartoRiscos(c, { riscos: true, abajur: .2 }); Q.g.place(-3.6, .5, 0, -Math.PI / 2 - .3);
    return (t, k, cm) => { Q.g.pose(soma(G.ajoelhado, { shR: [70, 10], elR: 20 })); rosto(Q.g, null, t, 'medo', { look: [-.5, -.3] }); naMao(Q.cel, Q.g, 'R', [0, -.08, .03]); Q.lan.intensity = 16; Q.lan.position.copy(Q.cel.position); Q.lan.target.position.set(-4.6, .25, -.5);
      cam(cm, [[0, [-3.3, .45, -.5]], [1, [-3.5, .4, -.5]]], [-4.6, .25, -.5], easeIO(k)); return { ...NOITE, vig: .75 }; }; }),
  // H8 — "ele contou com o dedo, um por um, trezentos e quarenta e sete": o dedo passando nos risquinhos; os contados ficam vermelhos. Contador na tela.
  cena(T(15, 'contou'), T(16, 0), { fov: 30 }, (c) => { const Q = quartoRiscos(c, { riscos: true, abajur: .2 }); const t0 = T(15, 'contou'), t1 = T(15, 'sete');
    return (t, k, cm) => { const q = clamp((t - t0) / (t1 - t0)); const n = Math.round(347 * Math.pow(q, 1.6)); Q.C.RT.draw(347, n); const gi = Math.floor(n / 5), row = Math.floor(gi / 12), col = gi % 12; const zf = -1.15 + (col + .5) / 12.6 * 1.3, yf = .05 + (row + .5) / 6.4 * .46;
      Q.g.place(-4.05, zf + .05, 0, -Math.PI / 2); Q.g.pose(soma(G.ajoelhado, { shL: [80, -10], elL: 5, lean: 20 })); rosto(Q.g, null, t, 'medo', { look: [0, -.3] }); naMao(Q.cel, Q.g, 'R', [0, -.08, .03]); Q.lan.intensity = 7; Q.lan.position.set(-3.7, 1.0, zf + .3); Q.lan.target.position.set(-4.6, .25, zf);
      cam(cm, [[0, [-3.55, .8, zf - 1.05]], [1, [-3.55, .78, zf - 1.0]]], [-4.6, yf, zf], .5); const s = sacud(t, t1, .04); cm.position.x += s[0]; cm.position.y += s[1]; return { ...NOITE, vig: .8, flash: tremor(t, t1, .3) }; }; }),
  // H9 — GUILHERME: "Trezentos e quarenta e sete o quê?": close iluminado só pela lanterna, de baixo pra cima. Silêncio.
  cena(T(16, 0), T(17, 0), { fov: 30 }, (c) => { const Q = quartoRiscos(c, { riscos: true, abajur: 0 }); Q.C.RT.draw(347, 347, 1); Q.g.place(-3.6, .65, 0, Math.PI / 2 + .2);
    return (t, k, cm) => { Q.g.pose(soma(G.ajoelhado, { shR: [60, 10], elR: 60, headX: -5 })); fala(Q.g, 'g', t, 'medo', soma(G.ajoelhado, { shR: [60, 10], elR: 60 }), .1, { look: [.3, 0] }); naMao(Q.cel, Q.g, 'R', [0, -.08, .03]); const h = cabeca(Q.g, .1);
      Q.lan.intensity = 6; Q.lan.position.set(h[0] + .3, h[1] - .5, h[2] + .1); Q.lan.target.position.set(h[0], h[1] + .2, h[2]); camK(cm, Q.g, k, { d: [1.35, 1.2], a: [-30, -22], y: [-.05, -.08] }); return { ...NOITE, vig: .85, exposure: .95 }; }; }),
];
