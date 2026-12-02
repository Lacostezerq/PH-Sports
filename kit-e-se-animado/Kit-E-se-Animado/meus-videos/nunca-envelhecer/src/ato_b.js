// ATO B — 2031 (ele parou), a médica, a pergunta que muda, a investigação (1964/1979/1995), o jornal de 2008 e a placa do sebo (falas 12 a 21).
import { T, THREE, cena, cam, ator, rosto, fala, sentar, naMao, soma, vivo, vivoS, parado, andar, kv, clamp, lerp, easeIO, easeOut, smooth, BOLSO, bolso, revela, VELHO, NOITE, cabeca, tremor, sacud, add3, mesaEscura } from './env_comum.js';
import { GUI, ELIAS, VO, TIAGO31, MEDICA, SEGURANCA, LOURDES6, LOURDES14, pessoa, crianca } from './env_elenco.js';
import { estudio, praca1964, desfile1979, varzea1995, incendio2008, consultorio, formatura, capelo, banco, tambor } from './env_lugares.js';
import { quarto } from './lugares.js';
import { abajur } from './objs.js';
import { pFesta, pAno, pAcervo, pJornal, pMapa, pExame, fotoPapel, mural, lanterna, bebe, celular2, notebook, tela, txt } from './env_pecas.js';
import { sph, cyl, rb } from './motor/toon.js';

const NV = { tint: '#FFD8D0', exposure: .95 };
/** Espinha no queixo (bolinha vermelha presa na cabeça). */
const espinha = (k) => { const s = sph(.018, '#E2604A', 0, 0, 0, { seg: 8 }); k.headG.add(s); s.position.set(.05, .07, .25); return s; };
/** Estúdio de noite com a luz vermelha, caixas abertas e o mural na parede do fundo. */
function estudioMural(c, K = [1, 1, 1, 1]) { const E = estudio(c, { noite: true, vermelho: true }); const M = mural([(x, w, h) => pFesta(x, w, h), (x, w, h) => pAno(x, w, h, 1964), (x, w, h) => pAno(x, w, h, 1979), (x, w, h) => pAno(x, w, h, 1995)]); M.position.set(1.9, 1.55, -2.6); c.add(M); M.mostra(K); return { E, M }; }
const LANT = (g, l) => { g.headG.updateMatrixWorld(true); l.position.copy(g.headG.localToWorld(new THREE.Vector3(.03, .02, .3))); l.quaternion.copy(g.root.quaternion); l.rotateX(.35); };
/** Cena de foto antiga (revela do negativo no começo, grão de filme). */
const FOTO = (t, a, extra = {}) => { const r = revela(t, a + .05, .3); return { ...VELHO, neg: r.neg, flash: r.flash, tint: '#FFE8C8', ...extra }; };
/** Foto voando e sendo pregada no mural (curtinho). */
const prega = (a, b, n) => cena(a, b, { fov: 36 }, (c) => { const { M } = estudioMural(c); return (t, k, cm) => { const K = [1, 1, 1, 1].map((v, i) => i < n ? 1 : i === n ? easeOut(k) : 0); M.mostra(K); cam(cm, add3([1.9, 1.6, -.6], sacud(t, b - .08, .02)), [1.9, 1.55, -2.6], k, 0, 0); return NV; }; });

export const ATO_B = [
  // B1 — "Foram cinco anos até ele entender...": time-lapse no estúdio — caixas sumindo, luz da janela mudando, ele passando sempre igual.
  cena(T(13, 'Foram'), T(14, 'Mano,'), { fov: 44 }, (c) => { const E = estudio(c); const g = ator(c, GUI, 0, .6, -Math.PI / 2); const cores = ['#FFF4D8', '#9AB8E0', '#F4A860', '#FFF4D8', '#B8C8D8'];
    return (t, k, cm) => { const n = Math.floor(k * E.caixas.length); E.caixas.forEach((b, i) => { b.visible = i >= n * .7; }); const f = (k * 5) % 1; const ci = Math.floor(k * 5) % 5; E.jan.material.emissive.set(cores[ci]); E.jan.material.color.set(cores[ci]);
      g.place(2.2 - f * 4.4, 1.7, 0, -Math.PI / 2); g.pose(andar(t * 3, { f: 1.8 })); rosto(g, null, t, 'neutro'); cam(cm, [[0, [1.9, 1.6, 2.45]], [1, [1.7, 1.55, 2.3]]], [-.6, 1.1, .2], k);
      return { exposure: .85 + .25 * Math.sin(k * 31), flash: f < .06 ? .4 : 0 }; }; }),
  // B2 — "2031, o Guilherme tem 22 anos, e continua com a mesma cara": de frente, igualzinho.
  cena(T(12, 'Dois'), T(12, 13), { fov: 32 }, (c) => { const E = estudio(c); const g = ator(c, GUI, -.4, -1.5, 0); espinha(g);
    return (t, k, cm) => { g.pose(bolso(t, 2, .6)); rosto(g, null, t, 'tedio', { look: [0, 0] }); cam(cm, [[0, [-.4, 1.15, 1.2]], [1, [-.4, 1.12, .7]]], cabeca(g, .15), k); return { flash: tremor(t, T(12, 'Dois'), .5) }; }; }),
  // B3 — "a mesma espinha no queixo, nenhum fio de barba": close no queixo.
  cena(T(12, 13), T(12, 'foi'), { fov: 24 }, (c) => { const E = estudio(c); const g = ator(c, GUI, -.4, -1.5, 0); espinha(g);
    return (t, k, cm) => { const a = smooth(clamp((t - T(12, 'nenhum')) / .5)); g.pose(soma(vivoS(t, 2, .3), { shR: [40 + a * 75, 15], elR: 30 + a * 100, headX: -6 })); rosto(g, null, t, 'desconfiado', { look: [0, -.5] }); cam(cm, [[0, [-.32, 1.0, -.75]], [1, [-.33, .98, -.82]]], cabeca(g, .08, .1), k, 0, .3); return {}; }; }),
  // B4 — "foi barrado na própria formatura achando que era penetra": o segurança com a mão no peito dele; colegas de beca entrando.
  cena(T(12, 'foi'), T(12, 37), { fov: 40 }, (c) => { const F = formatura(c); const s = ator(c, SEGURANCA, 0, .3, Math.PI); const g = ator(c, GUI, .05, 1.15, Math.PI);
    const col = [0, 1, 2, 3].map(i => { const a = ator(c, pessoa(40 + i, { camisa: '#1A1A22', calca: '#1A1A22', manga: 'longa' }), 0, 0, Math.PI); const cp = capelo(); a.headG.add(cp); cp.position.set(0, .5, 0); return a; });
    return (t, k, cm) => { s.pose(soma(vivoS(t, 1, .4), { shR: [80, 10], elR: 10, lean: 4 })); rosto(s, null, t, 'bravo', { look: [0, -.2] }); g.pose(soma(vivoS(t, 2, .5), { lean: -6 })); rosto(g, null, t, 'triste', { look: [0, .3] });
      col.forEach((a, i) => { const z = 2.4 - ((t * .9 + i * .9) % 4.8); a.place(-1.0 + (i % 2) * .25, z, 0, Math.PI); a.pose(andar(t + i)); rosto(a, null, t, 'feliz'); a.root.visible = z > -2.3; });
      cam(cm, [[0, [2.0, 1.4, 1.0]], [1, [1.8, 1.35, .9]]], [0, 1.15, .7], k); return {}; }; }),
  // B5 — "o banco travou a conta achando que um menor tinha roubado o documento de um adulto": tela vermelha piscando.
  cena(T(12, 37), T(12, 53), { fov: 38 }, (c) => { const B = banco(c); const g = ator(c, GUI, .3, -.75, 0);
    return (t, k, cm) => { const p = Math.floor(t * 4) % 2; B.monitor.paint('b' + p, (x, w, h) => { x.fillStyle = p ? '#C81E28' : '#8A1018'; x.fillRect(0, 0, w, h); txt(x, '⚠', w / 2, h * .25, 70, '#FFF', 900); txt(x, 'CONTA BLOQUEADA', w / 2, h * .55, 52, '#FFF', 900); txt(x, 'SUSPEITA DE FRAUDE', w / 2, h * .75, 32, '#FFE0E0', 800); });
      g.pose(soma(vivoS(t, 2, .5), { shR: [70, 20], elR: 60, shL: [70, 20], elL: 60, lean: 8 })); rosto(g, null, t, 'surpreso', { look: [0, -.2] });
      const q = t < T(12, 'menor') ? 0 : 1; cam(cm, q ? [[0, [.3, 1.5, .75]], [1, [.3, 1.48, .6]]] : [[0, [-.6, 1.4, 1.6]], [1, [-.4, 1.35, 1.3]]], q ? [.3, 1.47, .05] : [.3, 1.2, -.3], k); return {}; }; }),
  // B6 — "e o Tiago, o melhor amigo dele, já tinha barba, entrada no cabelo e uma filha": Tiago entra com a bebê; os dois lado a lado.
  cena(T(12, 53), T(12, 'barba', 2), { fov: 36 }, (c) => { const E = estudio(c); const ti = ator(c, TIAGO31, 2.4, 1.0, -Math.PI / 2); const g = ator(c, GUI, .45, .9, Math.PI / 2); const bb = bebe('#F7B8D0'); c.add(bb);
    return (t, k, cm) => { const w = clamp(k * 1.4); ti.place(lerp(2.4, 1.3, w), .9, 0, -Math.PI / 2); ti.pose(w < 1 ? soma(andar(t), { shL: [50, 22], elL: 85 }) : soma(parado(t, 3), { shL: [50, 22], elL: 85 })); rosto(ti, null, t, 'feliz'); naMao(bb, ti, 'L', [.02, -.02, .08], false); bb.rotation.set(0, -Math.PI / 2 + .3, .1);
      g.pose(bolso(t, 2)); rosto(g, null, t, 'surpreso', { look: [.5, 0] }); cam(cm, [[0, [.9, 1.3, 3.2]], [1, [.9, 1.25, 2.8]]], [.9, 1.0, .9], k); return {}; }; }),
  cena(T(12, 'barba', 2), T(13, 'Foram'), { fov: 34 }, (c) => { const E = estudio(c); const ti = ator(c, TIAGO31, 1.3, .9, -Math.PI / 2 + .4); const g = ator(c, GUI, .5, .9, Math.PI / 2 - .4); const bb = bebe('#F7B8D0'); c.add(bb);
    return (t, k, cm) => { ti.pose(soma(parado(t, 3), { shL: [50, 22], elL: 85 })); rosto(ti, null, t, 'feliz', { look: [-.4, 0] }); naMao(bb, ti, 'L', [.02, -.02, .08], false); bb.rotation.set(0, -Math.PI / 2 + .7, .1); g.pose(bolso(t, 2)); rosto(g, null, t, 'tedio', { look: [.4, 0] });
      const q = t > T(12, 'filha') - .1; cam(cm, q ? [[0, [1.15, 1.2, 2.75]], [1, [1.2, 1.16, 2.5]]] : [[0, [.9, 1.2, 2.6]], [1, [.9, 1.15, 2.3]]], q ? [1.15, 1.08, .95] : [.9, 1.05, .9], k); return {}; }; }),
  // B7 — Tiago: "Mano, sério, qual é teu creme?": aperta a bochecha do Guilherme.
  cena(T(14, 'Mano,'), T(15, 'Um'), { fov: 34 }, (c) => { const E = estudio(c); const ti = ator(c, TIAGO31, 1.38, .9, -Math.PI / 2 + .4); const g = ator(c, GUI, .42, .9, Math.PI / 2 - .4);
    return (t, k, cm) => { const a = smooth(clamp(k * 3)); ti.pose(soma(vivoS(t, 3, .5), { shR: [60 + a * 30, 10 - a * 10], elR: 40 + a * 20, lean: 6 })); rosto(ti, 'tiago', t, 'rindo', { look: [-.5, 0] }); g.pose(soma(bolso(t, 2), { headZ: a * 8 })); rosto(g, null, t, 'bravo', { look: [.3, 0] });
      cam(cm, [[0, [.9, 1.2, 2.75]], [1, [.9, 1.16, 2.5]]], [.9, 1.1, .9], k); return {}; }; }),
  // B8 — "Um exame de sangue depois": agulha entrando no braço (sem exagero).
  cena(T(15, 'Um'), T(15, 'uma'), { fov: 26 }, (c) => { const C = consultorio(c); const g = ator(c, GUI, 0, .75, Math.PI); sentar(g, 0, .85, Math.PI); const m = ator(c, MEDICA, .55, .25, -Math.PI / 2 - .4); const ser = new THREE.Group(); ser.add(cyl(.012, .012, .1, '#E8F0F4', 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 8 })); ser.add(cyl(.002, .002, .04, '#C8C8D0', -.07, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 4 })); c.add(ser);
    return (t, k, cm) => { g.pose({ shR: [70, 30], elR: 10, hipL: [80, 0], hipR: [80, 0], knL: 85, knR: 85 }); rosto(g, null, t, 'medo', { look: [.6, -.3] }); m.pose(soma(vivoS(t, 1, .3), { shR: [60, 10], elR: 60, lean: 16 })); rosto(m, null, t, 'neutro', { look: [0, -.5] });
      g.root.updateMatrixWorld(true); const v = g.hands.R.getWorldPosition(new THREE.Vector3()); const e = g.arms.R.el.getWorldPosition(new THREE.Vector3()); const a = smooth(clamp(k * 1.6)); ser.position.copy(e).add(new THREE.Vector3(.12 - a * .05, .02, 0)); ser.rotation.y = .3;
      cam(cm, [[0, [.95, 1.15, 1.3]], [1, [.85, 1.1, 1.2]]], [e.x, e.y, e.z], k); return {}; }; }),
  // B9 — "uma médica olhou os resultados de 2026 e de 2031 lado a lado": os dois exames na mesa, ela olha de um pro outro.
  cena(T(15, 'uma'), T(15, 28), { fov: 30 }, (c) => { const C = consultorio(c); const m = ator(c, MEDICA, 0, -.7, 0); sentar(m, 0, -.75, 0); const g = ator(c, GUI, 0, .75, Math.PI); sentar(g, 0, .85, Math.PI);
    C.exames.forEach((p, i) => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 340; pExame(cv.getContext('2d'), 256, 340, i ? 2031 : 2026, 0); p.material.map = new THREE.CanvasTexture(cv); p.material.map.colorSpace = THREE.SRGBColorSpace; p.material.needsUpdate = true; });
    return (t, k, cm) => { const lado = Math.sin(t * 2.4) > 0 ? 1 : -1; m.pose({ hipL: [80, 0], hipR: [80, 0], knL: 85, knR: 85, shR: [45, 10], elR: 70, shL: [45, 10], elL: 70, lean: 18, headX: 22, headY: lado * 14 }); rosto(m, null, t, 'desconfiado', { look: [lado * .6, -.6] });
      g.pose({ hipL: [80, 0], hipR: [80, 0], knL: 85, knR: 85, shR: [20, 10], elR: 50, shL: [20, 10], elL: 50 }); rosto(g, null, t, 'preocupado');
      const q = t > T(15, 'resultados'); cam(cm, q ? [[0, [0, 1.25, .45]], [1, [0, 1.2, .38]]] : [[0, [1.2, 1.4, .2]], [1, [1.0, 1.35, .1]]], q ? [0, .79, .05] : cabeca(m, .1), k); return {}; }; }),
  cena(T(15, 28), T(16, 'Seu'), { fov: 30 }, (c) => { const C = consultorio(c); const m = ator(c, MEDICA, 0, -.7, 0); sentar(m, 0, -.75, 0);
    return (t, k, cm) => { const a = smooth(clamp(k * 2)); m.pose({ hipL: [80, 0], hipR: [80, 0], knL: 85, knR: 85, shR: [45 + a * 80, 10], elR: 70 + a * 60, lean: 18 - a * 14, headX: 22 - a * 22 }); rosto(m, null, t, 'surpreso', { look: [0, .1] }); cam(cm, [[0, [.3, 1.05, .6]], [1, [.25, 1.05, .45]]], cabeca(m, .15), k); return {}; }; }),
  // B10 — Médica: "Seu corpo não mudou nada em cinco anos..."
  cena(T(16, 'Seu'), T(16, 'é'), { fov: 30 }, (c) => { const C = consultorio(c); const m = ator(c, MEDICA, 0, -.7, 0); sentar(m, 0, -.75, 0); const g = ator(c, GUI, 0, .75, Math.PI); sentar(g, 0, .85, Math.PI);
    return (t, k, cm) => { m.pose(soma({ hipL: [80, 0], hipR: [80, 0], knL: 85, knR: 85 }, { shR: [40 + Math.sin(t * 3) * 10, 12], elR: 70, shL: [30, 10], elL: 60 })); rosto(m, 'medica', t, 'preocupado', { look: [0, 0] }); g.pose({ hipL: [80, 0], hipR: [80, 0], knL: 85, knR: 85, shR: [20, 10], elR: 50, shL: [20, 10], elL: 50 }); rosto(g, null, t, 'medo');
      const q = t > T(16, 'nem'); cam(cm, q ? [[0, [.6, 1.2, .05]], [1, [.58, 1.18, 0]]] : [[0, [-.4, 1.2, 1.5]], [1, [-.35, 1.15, 1.35]]], q ? cabeca(g, .15) : cabeca(m, .12), k); return {}; }; }),
  // B11 — "é como se você tivesse sido pausado": FREEZE — só o Guilherme parado; a médica e o consultório continuam.
  cena(T(16, 'é'), T(17, 'Naquela'), { fov: 36 }, (c) => { const C = consultorio(c); const m = ator(c, MEDICA, 0, -.7, 0); sentar(m, 0, -.75, 0); const g = ator(c, GUI, 0, .75, Math.PI); sentar(g, 0, .85, Math.PI); const pz = T(16, 'pausado');
    return (t, k, cm) => { m.pose(soma({ hipL: [80, 0], hipR: [80, 0], knL: 85, knR: 85 }, { shR: [40 + Math.sin(t * 3) * 14, 12], elR: 70, shL: [30 + Math.sin(t * 2) * 8, 10], elL: 60, headY: Math.sin(t * 1.5) * 10 })); rosto(m, t < pz ? 'medica' : null, t, 'preocupado');
      const tg = Math.min(t, pz); g.pose(soma({ hipL: [80, 0], hipR: [80, 0], knL: 85, knR: 85, shR: [20, 10], elR: 50, shL: [20, 10], elL: 50 }, vivoS(tg, 2, .6))); rosto(g, null, tg, 'surpreso', { blink: 0 });
      cam(cm, add3([[1.6, 1.5, 1.6], [1.6, 1.5, 1.6]][0].map((v, i) => v - (t > pz ? 0 : k * .3) * [1, 0, 1][i]), sacud(t, pz, .03)), [0, 1.0, 0], k, 0, t > pz ? 0 : .3); return { flash: tremor(t, pz, .6), sat: t > pz ? .55 : 1 }; }; }),

  // B12 — "Naquela noite, ele tirou a foto de 1958 do bolso": quarto escuro, só o abajur.
  cena(T(17, 'Naquela'), T(17, 'olhou'), { fov: 34 }, (c) => { const Q = quarto(c, { hora: 'noite' }); const ab = abajur(); ab.position.set(-.3, .5, -1.1); c.add(ab); const l = new THREE.PointLight('#FFC870', 5, 4, 1.4); l.position.set(-.3, .85, -1.1); c.add(l); const g = ator(c, GUI, 0, 0, 0); sentar(g, .2, -.1, -Math.PI / 2 + .5, .48); const f = fotoPapel(.12, .08, 256); c.add(f); f.paint('p', (x, w, h) => pFesta(x, w, h));
    return (t, k, cm) => { const a = smooth(clamp(k * 1.5)); g.pose({ hipL: [80, 0], hipR: [80, 0], knL: 85, knR: 85, shR: [30 + a * 40, 12], elR: 40 + a * 60, shL: [20 + a * 50, 12], elL: 60 + a * 40, lean: 12, headX: 22 }); rosto(g, null, t, 'preocupado', { look: [0, -.6] });
      naMao(f, g, 'R', [0, -.06, .05], false); f.quaternion.copy(g.root.quaternion); f.rotateX(-.9); f.scale.set(.5 + a * .5, 1, 1); cam(cm, [[0, [-.9, 1.2, .9]], [1, [-.75, 1.1, .7]]], [.0, .85, -.2], k); return { ...NOITE, exposure: .8 }; }; }),
  // B13 — "olhou pro menino encostado no poste": zoom na foto; "a pergunta mudou" (o texto riscado vem na camada de tela).
  cena(T(17, 'olhou'), T(17, 'quantos'), { fov: 30 }, (c) => { mesaEscura(c, '#1A1410', '#FFC870'); const f = fotoPapel(.6, .4, 1024); f.rotation.x = -Math.PI / 2 + .25; f.position.set(0, .25, 0); c.add(f); f.paint('p', (x, w, h) => pFesta(x, w, h));
    return (t, k, cm) => { cam(cm, [[0, [0, .55, .5]], [1, [.17, .4, .25]]], [[0, [0, .25, 0]], [1, [.17, .23, -.04]]], easeIO(k)); return { vig: .75, exposure: .85 }; }; }),
  // B14 — "era quantos anos esse cara tem hoje": o rosto do menino da foto ganha cor por um segundo, como se estivesse vivo.
  cena(T(17, 'quantos'), T(18, 'E'), { fov: 30 }, (c) => { mesaEscura(c, '#1A1410', '#FFC870'); const f = fotoPapel(.6, .4, 1024); f.rotation.x = -Math.PI / 2 + .25; f.position.set(0, .25, 0); c.add(f);
    return (t, k, cm) => { const v = Math.sin(Math.PI * clamp((t - T(17, 'tem')) / 1.2)); f.paint('v' + Math.round(v * 20), (x, w, h) => pFesta(x, w, h, { vivo: v })); cam(cm, [[0, [.17, .4, .25]], [1, [.18, .34, .15]]], [.18, .23, -.04], k); return { vig: .75, exposure: .85, flash: tremor(t, T(17, 'hoje'), .3) }; }; }),

  // B15 — "E aí começou a investigação, ele voltou pras caixas da avó": estúdio de noite, luz vermelha, lanterna na boca, caixas por todo lado.
  cena(T(18, 'E'), T(18, 'agora'), { fov: 40 }, (c) => { const { E, M } = estudioMural(c, [1, 0, 0, 0]); const g = ator(c, GUI, 1.9, 1.0, Math.PI / 2); const l = lanterna(); c.add(l);
    return (t, k, cm) => { g.pose(soma(vivoS(t, 2, .5), { lean: 30, headX: 30, shR: [70 + Math.sin(t * 7) * 15, 20], elR: 40, shL: [60 + Math.cos(t * 6) * 15, 20], elL: 50 })); rosto(g, null, t, 'determinado', { look: [.3, -.7] }); LANT(g, l);
      cam(cm, [[0, [-.4, 1.6, 2.2]], [1, [.2, 1.5, 2.1]]], [2.2, .8, .9], k); return NV; }; }),
  // B16 — "agora procurando de propósito, negativo por negativo, e achou de novo": negativos passando contra a mesa de luz, rápidos.
  cena(T(18, 'agora'), T(18, 'mil'), { fov: 30 }, (c) => { const { E } = estudioMural(c, [1, 0, 0, 0]); const g = ator(c, GUI, -2.05, -.4, -Math.PI / 2); const l = lanterna(); c.add(l); const ngs = [0, 1, 2].map(i => { const f = fotoPapel(.12, .08, 256); f.paint('a' + i, (x, w, h) => pAno(x, w, h, [1964, 1979, 1995][i])); c.add(f); return f; });
    return (t, k, cm) => { g.pose(soma(vivoS(t, 2, .4), { lean: 8, headX: 12, shR: [70, 12], elR: 50, shL: [70, 12], elL: 50 })); rosto(g, null, t, 'determinado', { look: [0, -.6] }); LANT(g, l);
      ngs.forEach((f, i) => { const p = (t * 1.4 + i / 3) % 1; f.position.set(-2.72, .96, -.4 + (p - .5) * .9); f.rotation.set(-Math.PI / 2, 0, Math.PI / 2); });
      cam(cm, [[0, [-2.95, 1.55, -1.7]], [1, [-2.95, 1.5, -1.55]]], [-2.65, .96, -.4], k); return NV; }; }),
  // B17 — 1964: inauguração da praça; o mesmo menino lá no fundo, atrás da árvore.
  cena(T(18, 'mil'), T(18, 'mil', 2) - .55, { fov: 40 }, (c) => { const P = praca1964(c); const e = ator(c, ELIAS, -4.4, -4.6, .4); const pre = ator(c, pessoa(50, { camisa: '#2A2A30', manga: 'longa', calca: '#2A2A30' }), 0, -1.45, 0); const L6 = ator(c, LOURDES6, .9, -.4, -.3);
    const pub = [[-1.8, .6], [-1.2, 1.2], [1.6, .9], [2.3, .3], [-2.6, -.2]].map(([x, z], i) => ator(c, pessoa(51 + i), x, z, Math.PI + (x > 0 ? .3 : -.3)));
    return (t, k, cm) => { P.corta(smooth(clamp((t - T(18, 'inauguração')) / .6))); e.pose(soma(vivo(t, 3, .3), BOLSO)); rosto(e, null, t, 'neutro', { look: [.5, 0] }); pre.pose({ shR: [70, 10], elR: 20, shL: [70, 10], elL: 20 }); rosto(pre, null, t, 'feliz'); L6.pose(parado(t, 4)); rosto(L6, null, t, 'feliz');
      pub.forEach((a, i) => { a.pose(soma(parado(t, i), { shR: [100 + Math.sin(t * 8 + i) * 30, 20], elR: 30 })); rosto(a, null, t, 'feliz'); });
      const fu = smooth(clamp((t - T(18, 'lá')) / .6)); cam(cm, [lerp(.5, -2.6, fu), lerp(1.4, 1.35, fu), lerp(4.0, -1.2, fu)], [lerp(0, -4.4, fu), lerp(1.0, 1.2, fu), lerp(-1, -4.6, fu)], k, 0, .2); return FOTO(t, T(18, 'mil')); }; }),
  prega(T(18, 'mil', 2) - .55, T(18, 'mil', 2), 1),
  // B18 — 1979: desfile de 7 de setembro, tambores; o menino na multidão com uma bandeirinha.
  cena(T(18, 'mil', 2), T(18, 'mil', 3) - .55, { fov: 40 }, (c) => { const D = desfile1979(c); const e = ator(c, ELIAS, 4.5, 1.0, -Math.PI / 2); const L14 = ator(c, LOURDES14, -.5, 0, 0); const bd = new THREE.Group(); bd.add(cyl(.006, .006, .3, '#8A6A40', 0, 0, 0, { seg: 4 })); const fl = tela(.12, .08, 64); fl.position.set(.06, .1, 0); bd.add(fl); fl.paint('b', (x, w, h) => { x.fillStyle = '#2E8E4A'; x.fillRect(0, 0, w, h); x.fillStyle = '#F2C230'; x.beginPath(); x.moveTo(w / 2, 4); x.lineTo(w - 6, h / 2); x.lineTo(w / 2, h - 4); x.lineTo(6, h / 2); x.fill(); }); c.add(bd);
    const band = [0, 1, 2, 3, 4, 5].map(i => { const a = ator(c, pessoa(60 + i, { camisa: '#F4F1EA', calca: '#2E3A6A', manga: 'longa' }), 0, 0, 0); const tb = tambor(); c.add(tb); return [a, tb]; }); const mult = [0, 1, 2, 3, 4].map(i => ator(c, pessoa(70 + i), 4.4 + (i % 2) * .5, -1.5 + i * .9 + (i >= 3 ? .9 : 0), -Math.PI / 2));
    return (t, k, cm) => { D.anima(t); e.pose(soma(vivo(t, 3, .3), { shR: [110, 14], elR: 20, shL: [-8, 16], elL: 30 })); rosto(e, null, t, 'neutro', { look: [-.6, 0] }); naMao(bd, e, 'R', [0, -.02, .02], false); bd.rotation.set(0, 0, Math.sin(t * 4) * .3);
      L14.place(-.5, -3 + (t % 20) * .5, 0, 0); L14.pose(andar(t, { f: 1.6 })); rosto(L14, null, t, 'feliz');
      band.forEach(([a, tb], i) => { a.place((i % 2 ? .7 : -.7) + .4, -6 + Math.floor(i / 2) * 1.2 + (t % 20) * .5, 0, 0); a.pose(soma(andar(t, { f: 1.6 }), { shR: [50 + Math.sin(t * 12) * 20, 20], elR: 80, shL: [50 - Math.sin(t * 12) * 20, 20], elL: 80 })); rosto(a, null, t, 'determinado'); a.root.updateMatrixWorld(true); tb.position.copy(a.root.position).add(new THREE.Vector3(0, .7, .25)); });
      mult.forEach((a, i) => { a.pose(soma(parado(t, i), { shR: [100 + Math.sin(t * 6 + i) * 30, 20], elR: 30 })); rosto(a, null, t, 'feliz'); });
      const fu = smooth(clamp((t - T(18, 'multidão') + .4) / .6)); cam(cm, [lerp(-3, 3.0, fu), lerp(1.8, 1.3, fu), lerp(6, 2.4, fu)], [lerp(0, 4.5, fu), lerp(1.0, 1.2, fu), lerp(-2, 1.0, fu)], k, 0, .2); return FOTO(t, T(18, 'mil', 2), { sep: .5 }); }; }),
  prega(T(18, 'mil', 3) - .55, T(18, 'mil', 3), 2),
  // B19 — 1995: jogo de várzea; o menino com os dedos no alambrado.
  cena(T(18, 'mil', 3), T(18, 'sempre') - .5, { fov: 38 }, (c) => { const V = varzea1995(c); const e = ator(c, ELIAS, 1.2, 6.32, Math.PI); const jog = [0, 1, 2, 3, 4, 5].map(i => ator(c, pessoa(80 + i, { camisa: i % 2 ? '#E2443A' : '#F4F1EA' }), 0, 0, 0));
    return (t, k, cm) => { e.pose(soma(vivoS(t, 3, .3), { shR: [150, 18], elR: 30, shL: [150, 18], elL: 30 })); rosto(e, null, t, 'neutro', { look: [0, .1] });
      jog.forEach((a, i) => { const ang = t * .8 + i; const x = Math.sin(ang * (i % 2 ? 1 : -1)) * 4, z = -2 + Math.cos(ang * .7 + i) * 4; a.place(x, z, 0, ang); a.pose(soma(andar(t * 1.6 + i, { f: 2.4 }), {})); rosto(a, null, t, 'determinado'); }); V.bola.position.set(Math.sin(t * 1.3) * 3, .11 + Math.abs(Math.sin(t * 4)) * .3, -2 + Math.cos(t * 1.1) * 3);
      const fu = smooth(clamp((t - T(18, 'alambrado') + .3) / .6)); cam(cm, [lerp(-1, 1.25, fu), lerp(1.6, 1.25, fu), lerp(-2, 5.4, fu)], [lerp(0, 1.2, fu), lerp(.8, 1.2, fu), lerp(3, 6.3, fu)], k, 0, .2); return FOTO(t, T(18, 'mil', 3), { old: .6 }); }; }),
  prega(T(18, 'sempre') - .5, T(18, 'sempre'), 3),
  // B20 — "sempre de canto, sempre meio escondido, e sempre com 17 anos": as 4 fotos alinhadas, zoom nos rostos, que se sobrepõem.
  cena(T(18, 'sempre'), T(19, 'Ele'), { fov: 30 }, (c) => { mesaEscura(c, '#1A1012', '#FFC8C0'); const P = [(x, w, h) => pFesta(x, w, h), (x, w, h) => pAno(x, w, h, 1964), (x, w, h) => pAno(x, w, h, 1979), (x, w, h) => pAno(x, w, h, 1995)].map((p, i) => { const f = fotoPapel(.3, .21, 512); f.paint('f' + i, p); c.add(f); return f; });
    return (t, k, cm) => { const j = smooth(clamp((t - T(18, 'dezessete') + .3) / .8)); P.forEach((f, i) => { f.position.set(lerp(-.48 + i * .32, .11, j), .6, i * .002); f.rotation.z = (1 - j) * (i % 2 ? .04 : -.04); f.frente.material.opacity = j > 0 ? lerp(1, .5, j) : 1; f.frente.material.transparent = j > 0; });
      cam(cm, [[0, [0, .6, 1.25]], [.6, [0, .6, 1.0]], [1, [.11, .62, .45]]], [[0, [0, .6, 0]], [1, [.11, .62, 0]]], k, 0, 0); return { vig: .6 }; }; }),
  // B21 — Gui: "Ele não envelhece, igual eu": de frente pro mural, a luz vermelha no rosto; toca a cicatriz.
  cena(T(19, 'Ele'), T(20, 'Mas'), { fov: 30 }, (c) => { const { M } = estudioMural(c); const g = ator(c, GUI, 1.9, -1.4, Math.PI);
    return (t, k, cm) => { const a = smooth(clamp((t - T(19, 'igual')) / .5)); g.pose(soma(vivoS(t, 2, .3), { shL: [40 + a * 95, 20 + a * 10], elL: 30 + a * 105 })); rosto(g, 'gui', t, 'surpreso', { look: [0, .2] }); g.brilho(clamp((t - T(19, 'igual')) / .7));
      cam(cm, [[0, [1.5, 1.25, -2.5]], [1, [1.55, 1.25, -2.4]]], cabeca(g, .17), k, 0, .3); return { ...NV, tint: '#FFC8C0' }; }; }),

  // B22 — "Mas a foto que mudou tudo... num jornal digitalizado de 2008": notebook, páginas passando rápido.
  cena(T(20, 'Mas'), T(20, 'um'), { fov: 28 }, (c) => { const E = estudio(c, { noite: true }); const nb = notebook(); nb.position.set(-2.7, .93, -.4); nb.rotation.y = Math.PI / 2; c.add(nb); const g = ator(c, GUI, -2.0, .2, -Math.PI / 2 - .5);
    return (t, k, cm) => { const sc = nb.userData.sc; const pr = t > T(20, 'dois') ? 1 : 0; sc.paint(pr ? 'j' : 'a' + Math.floor(t * 12), (x, w, h) => pr ? pJornal(x, w, h) : pAcervo(x, w, h, k)); g.pose(soma(vivoS(t, 2, .3), { shR: [50, 12], elR: 80, shL: [50, 12], elL: 80, lean: 8 })); rosto(g, null, t, 'determinado', { look: [0, -.4] });
      cam(cm, [[0, [-2.15, 1.2, -.95]], [1, [-2.3, 1.12, -.8]]], [-2.72, 1.05, -.4], k, 0, .2); return { tint: '#D8E4FF' }; }; }),
  // B23 — "um incêndio num prédio no centro, e na capa": a foto ganha movimento — fumaça, fogo piscando.
  cena(T(20, 'um'), T(20, 'um', 2), { fov: 42 }, (c) => { const I = incendio2008(c);
    return (t, k, cm) => { I.anima(t); cam(cm, [[0, [0, 3, 14]], [1, [0, 2.6, 11]]], [0, 4.5, -6], k); return { ...I.FX, ...revela(t, T(20, 'um') + .05, .3) }; }; }),
  // B24 — "um menino carregando uma criança no colo pra fora da fumaça... jovem herói não identificado fugiu": é ele; o brilho na cicatriz.
  cena(T(20, 'um', 2), T(20, 'com'), { fov: 34 }, (c) => { const I = incendio2008(c); const e = ator(c, ELIAS, 0, -5.2, 0); const cr = ator(c, crianca(5), 0, 0, 0);
    return (t, k, cm) => { I.anima(t); const z = -5.4 + k * 2.4; e.place(0, z, 0, 0); e.pose(soma(andar(t, { f: 1.3, amp: .7 }), { shR: [60, 20], elR: 90, shL: [55, 15], elL: 95, lean: 8 })); rosto(e, null, t, 'determinado'); cr.root.position.set(0, .62, z + .25); cr.root.rotation.set(0, Math.PI / 2, 1.2); cr.pose({ knL: 60, knR: 60, hipL: [40, 0], hipR: [40, 0] }); rosto(cr, null, t, 'choro');
      cam(cm, [[0, [0, 1.3, 2]], [1, [.05, 1.2, z + 1.4]]], [0, 1.1, z], k, 0, .4); return { ...I.FX }; }; }),
  cena(T(20, 'com'), T(21, 'E'), { fov: 24 }, (c) => { const E = estudio(c, { noite: true }); const nb = notebook(); nb.position.set(0, .8, 0); c.add(nb);
    return (t, k, cm) => { nb.userData.sc.paint('j', (x, w, h) => pJornal(x, w, h)); cam(cm, [[0, [0, 1.06, .32]], [1, [0, .99, .22]]], [0, .98, -.17], easeIO(k), 0, 0); return {}; }; }),
  // B25 — "E bem atrás dele, na esquina, aparecia a placa de um sebo": a câmera entra na foto e vai até a esquina.
  cena(T(21, 'E'), T(21, 'uma'), { fov: 36 }, (c) => { const I = incendio2008(c); const e = ator(c, ELIAS, 0, -3.2, 0);
    return (t, k, cm) => { I.anima(t); e.pose(soma(vivo(T(21, 'E'), 3, 0), { shR: [60, 20], elR: 90, shL: [55, 15], elL: 95 })); const q = easeIO(k); cam(cm, [lerp(0, 5.4, q), lerp(1.4, 3.2, q), lerp(-1, -2.6, q)], [lerp(0, 7, q), lerp(1.2, 3.4, q), lerp(-3.2, -4.8, q)], 0, 0, .2); return { ...I.FX }; }; }),
  // B26 — "uma loja de livros usados que existe até hoje": celular com mapa, o pino cai, ABERTO AGORA.
  cena(T(21, 'uma'), T(22, 'O'), { fov: 26 }, (c) => { mesaEscura(c, '#2A2620'); const ph = celular2(); ph.position.set(0, .4, 0); ph.rotation.x = -.35; c.add(ph);
    return (t, k, cm) => { ph.tela.paint('m' + Math.round(k * 40), (x, w, h) => pMapa(x, w, h, k)); cam(cm, [[0, [0, .52, .42]], [1, [0, .48, .34]]], [0, .4, 0], k, 0, .2); return {}; }; }),
];
