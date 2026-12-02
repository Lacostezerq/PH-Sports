// ATO C — o sebo: o encontro com o Elias, a ficha de 110 anos, as três regras e "a terceira, uma vez" (falas 22 a 32).
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, vivoS, parado, andar, clamp, lerp, easeIO, easeOut, smooth, BOLSO, BOLSO_R, bolso, VELHO, cabeca, tremor, sacud, add3, mesaEscura } from './env_comum.js';
import { GUI, ELIAS, pessoa } from './env_elenco.js';
import { sebo, vazio } from './env_lugares.js';
import { rua } from './lugares2.js';
import { pFesta, pAno, fotoPapel, livro, mala, boneco, txt, tela } from './env_pecas.js';
import { rb, bx, cyl } from './motor/toon.js';

const ZB = -5.2, ZE = -5.62, ZG = -4.38; // balcão, Elias, Guilherme
/** Sebo com o Elias atrás do balcão (livro na mão) e o Guilherme na frente. */
function balcao(c, o = {}) { const S = sebo(c); const e = ator(c, ELIAS, 0, ZE, 0); const g = o.semGui ? null : ator(c, GUI, o.gx ?? 0, o.gz ?? ZG, Math.PI); const lv = livro('#6A2A2A'); c.add(lv);
  const f = fotoPapel(.16, .11, 512); f.paint('p', (x, w, h) => pFesta(x, w, h)); f.rotation.x = -Math.PI / 2; f.position.set(.05, 0.765, ZB + .12); f.visible = !!o.foto; c.add(f);
  return { S, e, g, lv, f }; }
/** Elias lendo, com a mão esquerda no bolso e o livro na direita. */
const lendo = (e, t, lv, aberto = 1, extra = {}) => { e.pose(soma(vivoS(t, 3, .3), { shR: [55, 14], elR: 85, shL: [-8, 16], elL: 30, headX: 22 }, extra)); naMao(lv, e, 'R', [0, -.03, .06], false); lv.rotation.set(-1.1, 0, Math.PI / 2); lv.abre(aberto); };

export const ATO_C = [
  // C1 — "O Guilherme foi lá no dia seguinte": câmera atrás dele, a mão empurra a porta de vidro.
  cena(T(22, 'O'), T(22, 'sino'), { fov: 40, bg: '#E8D8B8' }, (c) => { const S = sebo(c); const g = ator(c, GUI, .9, 7.0, Math.PI);
    return (t, k, cm) => { const a = smooth(clamp((k - .15) * 2.5)); S.pf.rotation.y = a * 1.3; const z = lerp(7.2, 5.6, smooth(k)); g.place(.9, z, 0, Math.PI); g.pose(soma(andar(t, { f: 1.4, amp: .7 }), { shR: [70 * (1 - a * .5), 10], elR: 20 })); rosto(g, null, t, 'preocupado');
      cam(cm, [[0, [1.55, 1.75, 9.2]], [1, [1.4, 1.65, 7.9]]], [.9, 1.05, z - 1.6], k); return { exposure: 1.05 }; }; }),
  // C2 — "sino na porta": o sino balançando em close.
  cena(T(22, 'sino'), T(22, 'cheiro'), { fov: 24 }, (c) => { const S = sebo(c);
    return (t, k, cm) => { S.sino.rotation.z = Math.sin(t * 14) * .5 * (1 - k * .6); S.pf.rotation.y = -1.3; S.sino.updateMatrixWorld(true); const b = S.sino.getWorldPosition(new THREE.Vector3()); cam(cm, [[0, [b.x - .5, b.y - .45, b.z - 1.7]], [1, [b.x - .4, b.y - .38, b.z - 1.45]]], [b.x, b.y - .1, b.z], k, 0, .2); return { focus: 1, range: 1 }; }; }),
  // C3 — "cheiro de papel velho, estante até o teto": travelling lento pelo corredor, poeira na luz.
  cena(T(22, 'cheiro'), T(22, 18), { fov: 46 }, (c) => { const S = sebo(c); const e = ator(c, ELIAS, 0, ZE, 0); const lv = livro(); c.add(lv);
    return (t, k, cm) => { S.poeira(t); lendo(e, t, lv); rosto(e, null, t, 'neutro', { look: [0, -.6] }); const z = lerp(4.6, 0, easeIO(k)); const sobe = t > T(22, 'estante') ? smooth(clamp((t - T(22, 'estante')) / 1.2)) : 0;
      cam(cm, [Math.sin(t * 1.7) * .05, 1.45 + Math.sin(t * 3.4) * .02, z], [0, 1.4 + sobe * .8, z - 3], 0, 0, .1); return { focus: 3, range: 2 }; }; }),
  // C4 — "e no balcão, lendo um livro com a mão no bolso, o menino da foto": revelação lenta — livro, mãos, queixo, rosto. Brilho.
  cena(T(22, 18), T(23, 'Sebo'), { fov: 26 }, (c) => { const { e, lv } = balcao(c, { semGui: true });
    return (t, k, cm) => { lendo(e, t, lv); rosto(e, null, t, 'neutro', { look: [0, -.7] }); e.brilho(clamp((t - T(22, 'foto') + .1) / .7));
      cam(cm, [[0, [.05, 1.05, -3.6]], [.35, [.05, 1.0, -4.3]], [1, [.05, 1.22, -4.15]]], [[0, [0, .95, ZE + .2]], [.35, [0, .75, ZE]], [.7, [0, 1.05, ZE]], [1, cabeca(e, .22)]], k, 0, .1); return { vig: .55 }; }; }),
  // C5 — Elias: "Sebo fecha às seis": vira a página sem olhar; relógio atrás marcando 5:52.
  cena(T(23, 'Sebo'), T(24, 'Eu'), { fov: 44 }, (c) => { const { e, lv, g } = balcao(c);
    return (t, k, cm) => { lendo(e, t, lv, .9 + .1 * Math.sin(t * 6)); rosto(e, 'elias', t, 'tedio', { look: [0, -.7] }); g.pose(bolso(t, 2)); rosto(g, null, t, 'preocupado');
      cam(cm, [[0, [-1.35, 1.45, -3.5]], [1, [-1.25, 1.45, -3.65]]], [.3, 1.65, ZE - .3], k); return { focus: 2.4, range: 2 }; }; }),
  // C6 — Gui: "Eu tenho uma foto sua de 1958": põe a foto dobrada no balcão e empurra com dois dedos.
  cena(T(24, 'Eu'), T(25, 'O'), { fov: 30 }, (c) => { const { e, lv, g, f } = balcao(c, { foto: true });
    return (t, k, cm) => { const a = smooth(clamp(k * 1.6)); lendo(e, t, lv); rosto(e, null, t, 'neutro', { look: [0, -.7] }); g.pose(soma(vivoS(t, 2, .3), { shR: [60 + a * 15, 6], elR: 30 })); rosto(g, 'gui', t, 'preocupado', { look: [0, -.4] });
      f.position.set(.05, 0.765, lerp(ZB + .4, ZB + .12, a)); cam(cm, [[0, [-.7, 1.4, -3.9]], [1, [-.55, 1.35, -4.2]]], [.05, .77, ZB + .15], k); return { flash: tremor(t, T(25, 'O') - .25, .15) }; }; }),
  // C7 — "O menino fechou o livro devagar, levantou o olho": câmera lenta, poeira saindo do livro.
  cena(T(25, 'O'), T(25, 'e'), { fov: 28 }, (c) => { const { e, lv, g, f } = balcao(c, { foto: true });
    return (t, k, cm) => { const fe = smooth(clamp((t - T(25, 'fechou')) / 1.0)); const ol = smooth(clamp((t - T(25, 'levantou')) / .8)); lendo(e, t, lv, 1 - fe, { headX: 22 - ol * 24 }); rosto(e, null, t, 'neutro', { look: [0, -.7 + ol * .8] }); g.pose(bolso(t, 2));
      const q = t > T(25, 'levantou'); cam(cm, q ? [[0, [.12, 1.22, -4.75]], [1, [.12, 1.22, -4.8]]] : [[0, [.4, 1.05, -4.5]], [1, [.35, 1.05, -4.6]]], q ? cabeca(e, .2) : [0, .95, ZE + .3], k, 0, .1); return {}; }; }),
  // C8 — "e viu a cicatriz na sobrancelha do Guilherme": frente a frente, como um espelho; brilho nas duas ao mesmo tempo.
  cena(T(25, 'e'), T(25, 17), { fov: 30 }, (c) => { const { e, g, f } = balcao(c, { foto: true, gz: ZG - .05 });
    return (t, k, cm) => { e.pose(soma(vivoS(t, 3, .2), BOLSO)); g.pose(soma(vivoS(t, 2, .2), BOLSO)); rosto(e, null, t, 'surpreso', { look: [0, 0], blink: 0 }); rosto(g, null, t, 'surpreso', { look: [0, 0], blink: 0 });
      const b = clamp((t - T(25, 'cicatriz')) / .7); e.brilho(b); g.brilho(b); cam(cm, [[0, [1.6, 1.25, -5.0]], [1, [1.45, 1.25, -5.0]]], [0, 1.2, -5.0], k, 0, 0); return {}; }; }),
  // C9 — "e ficou branco": a cor do rosto do Elias desbota por um segundo.
  cena(T(25, 17), T(26, 'Fecha'), { fov: 24 }, (c) => { const { e } = balcao(c, { foto: true, semGui: true });
    return (t, k, cm) => { e.pose(soma(vivoS(t, 3, .2), BOLSO)); rosto(e, null, t, 'medo', { look: [0, 0], blink: 0 }); const b = Math.sin(Math.PI * clamp((t - T(25, 'branco')) / 1.1)); cam(cm, [[0, [.08, 1.22, -4.5]], [1, [.08, 1.22, -4.65]]], cabeca(e, .2), k, 0, .1); return { sat: 1 - b * .85, exposure: 1 + b * .35 }; }; }),
  // C10 — Elias: "Fecha a porta": vira a plaquinha de ABERTO pra FECHADO sem tirar os olhos do Guilherme.
  cena(T(26, 'Fecha'), T(26, 'porta'), { fov: 26 }, (c) => { const { e, g } = balcao(c, { foto: true });
    return (t, k, cm) => { e.pose(soma(vivoS(t, 3, .2), BOLSO)); rosto(e, 'elias', t, 'bravo', { look: [0, 0] }); g.pose(bolso(t, 2)); cam(cm, [[0, [-.35, 1.3, -4.2]], [1, [-.3, 1.28, -4.3]]], cabeca(e, .18), k, 0, .2); return {}; }; }),
  cena(T(26, 'porta'), T(27, 'O'), { fov: 24 }, (c) => { const S = sebo(c);
    return (t, k, cm) => { S.plaq.userData.vira(smooth(clamp(k * 1.5))); cam(cm, [-.7, 1.72, 5.45], [-.7, 1.7, 6.05], k, 0, .1); return {}; }; }),

  // C11 — "O nome dele era Elias, nasceu em 1921, parou em 1938...": linha do tempo atravessando a tela, o rosto sempre igual.
  cena(T(27, 'O'), T(27, 25), { fov: 36, bg: '#0E0C10' }, (c) => { const V = vazio(c, { corChao: '#141018' }); const anos = [1921, 1938, 1958, 1979, 2008, 2033];
    const F = anos.map((a, i) => { const f = fotoPapel(.6, .42, 512); f.paint('a' + a, (x, w, h) => { if (a === 1921) { x.fillStyle = '#C8B8A0'; x.fillRect(0, 0, w, h); x.fillStyle = '#F4F1EA'; x.beginPath(); x.ellipse(w / 2, h * .6, 90, 50, 0, 0, 7); x.fill(); x.fillStyle = '#E8B898'; x.beginPath(); x.arc(w / 2 - 70, h * .55, 32, 0, 7); x.fill(); } else if (a === 1958) pFesta(x, w, h, { parte: 'dir' }); else pAno(x, w, h, a === 2033 ? 2008 : a); x.strokeStyle = '#F4EEDC'; x.lineWidth = 20; x.strokeRect(0, 0, w, h); txt(x, String(a), w - 70, h - 40, 44, '#FF8A2A', 800, 'center', 'IBM Plex Mono'); }); f.position.set(i * 1.0, 1.2, 0); c.add(f); return f; });
    const linha = bx(6, .015, .015, '#FF8A2A', 2.5, .88, 0); c.add(linha);
    return (t, k, cm) => { V.anima(t); const x = lerp(-.3, 5.3, easeIO(k)); F.forEach((f, i) => { const d = Math.abs(f.position.x - x); f.scale.setScalar(1 + Math.max(0, .35 - d * .4)); });
      cam(cm, [x, 1.25, 1.55], [x + .15, 1.15, 0], 0, 0, 0); return { vig: .6 }; }; }),
  // C12 — "e naquele dia, tinha cento e dez anos": close no Elias (110 ANOS na tela).
  cena(T(27, 25), T(27, 'mais'), { fov: 28 }, (c) => { const { e } = balcao(c, { foto: true, semGui: true });
    return (t, k, cm) => { e.pose(soma(vivoS(t, 3, .2), BOLSO)); rosto(e, null, t, 'neutro', { look: [0, 0] }); const s = sacud(t, T(27, 'cento'), .015); cam(cm, add3([.05, 1.25, -4.3 - k * .2], s), cabeca(e, .15), k, 0, .1); return { flash: tremor(t, T(27, 'cento'), .3) }; }; }),
  // C13 — "perto do recorde da francesa Jeanne Calment, de 122": silhueta de senhora com bengala e barras 122 x 110.
  cena(T(27, 'mais'), T(28, 'Quantos'), { fov: 34, bg: '#14121A' }, (c) => { const V = vazio(c, { corChao: '#1A1620' });
    const sil = tela(1.3, 1.9, 512); sil.position.set(-1.3, .95, 0); sil.material.transparent = true; c.add(sil); sil.paint('s', (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#0A0A0E'; x.beginPath(); x.arc(w * .48, h * .2, 62, 0, 7); x.fill(); x.beginPath(); x.moveTo(w * .3, h * .32); x.quadraticCurveTo(w * .5, h * .28, w * .68, h * .34); x.lineTo(w * .74, h * .96); x.lineTo(w * .26, h * .96); x.fill(); x.fillRect(w * .78, h * .5, 10, h * .46); x.strokeStyle = '#FFD45A'; x.lineWidth = 4; x.beginPath(); x.arc(w * .48, h * .2, 66, 0, 7); x.stroke(); });
    const b1 = rb(.4, 1, .4, '#9AA4B8', .1, 0, 0, { out: .008 }), b2 = rb(.4, 1, .4, '#FF8A2A', .8, 0, 0, { out: .008 }); c.add(b1, b2);
    const r1 = tela(.6, .2, 256), r2 = tela(.6, .2, 256); r1.position.set(.1, 0, .21); r2.position.set(.8, 0, .21); c.add(r1, r2); r1.paint('a', (x, w, h) => { x.clearRect(0, 0, w, h); txt(x, 'JEANNE 122', w / 2, h / 2, 36, '#FFFFFF', 900); }); r2.paint('b', (x, w, h) => { x.clearRect(0, 0, w, h); txt(x, 'ELIAS 110', w / 2, h / 2, 36, '#FFFFFF', 900); }); r1.material.transparent = r2.material.transparent = true;
    return (t, k, cm) => { V.anima(t); const a = easeOut(clamp((t - T(27, 'recorde')) / 1.0)), b = easeOut(clamp((t - T(27, 'Calment')) / 1.6)); const h1 = .05 + a * 1.22, h2 = .05 + b * 1.10; r1.visible = a > .05; r2.visible = b > .05;
      b1.scale.y = h1; b1.position.y = h1 / 2; b2.scale.y = h2; b2.position.y = h2 / 2; r1.position.y = h1 + .15; r2.position.y = h2 + .15; cam(cm, [[0, [-.3, 1.15, 4.7]], [1, [-.2, 1.1, 4.4]]], [-.25, .85, 0], k); return { vig: .5 }; }; }),
  // C14 — Elias: "Quantos anos você tinha quando parou?": encostado no balcão, braços cruzados, olhando de cima a baixo.
  cena(T(28, 'Quantos'), T(29, 'Dezessete'), { fov: 32 }, (c) => { const { e, g } = balcao(c, { foto: true });
    return (t, k, cm) => { e.pose(soma(vivoS(t, 3, .3), { shR: [55, -20], elR: 110, shL: [55, -20], elL: 110, lean: 8, headX: -6 + Math.sin(t * 2) * 8 })); rosto(e, 'elias', t, 'desconfiado', { look: [0, -.3 + Math.sin(t * 2) * .4] }); g.pose(bolso(t, 2));
      cam(cm, [[0, [-.45, 1.25, -4.05]], [1, [-.4, 1.25, -4.2]]], cabeca(e, .1), k); return {}; }; }),
  // C15 — Gui: "Dezessete": engole seco.
  cena(T(29, 'Dezessete'), T(30, 'Então'), { fov: 26 }, (c) => { const { e, g } = balcao(c, { foto: true });
    return (t, k, cm) => { e.pose(BOLSO); g.pose(soma(bolso(t, 2), { headX: Math.sin(Math.PI * clamp(k * 2)) * 8 })); rosto(g, 'gui', t, 'medo', { look: [0, .2] }); cam(cm, [[0, [-.1, 1.22, -4.95]], [1, [-.1, 1.21, -4.88]]], cabeca(g, .18), k, 0, .2); return {}; }; }),
  // C16 — Elias: "Então presta atenção... são três regras": levanta um dedo pra cada regra.
  cena(T(30, 'Então'), T(30, 17), { fov: 30 }, (c) => { const { e, g } = balcao(c, { foto: true });
    return (t, k, cm) => { const d = t > T(30, 'três') ? 1 : 0; fala(e, 'elias', t, 'determinado', { shR: [d ? 110 : 40, 10], elR: d ? 70 : 60, shL: [-8, 16], elL: 30 }, .5); g.pose(bolso(t, 2)); rosto(g, null, t, 'preocupado');
      cam(cm, [[0, [-.5, 1.3, -3.8]], [1, [-.35, 1.25, -4.15]]], cabeca(e, .05), k); return {}; }; }),
  // C17 — Regra 1 "nunca fica mais de 7 anos no mesmo lugar": flashes do Elias de mala, em lugares diferentes, décadas passando.
  cena(T(30, 17), T(30, 26), { fov: 38 }, (c) => { const R = rua(c, { hora: 'tarde' }); const e = ator(c, ELIAS, 0, 0, Math.PI / 2); const m = mala(); c.add(m); const d = T(30, 26) - T(30, 17);
    return (t, k, cm) => { const f = (k * 3) % 1, i = Math.floor(k * 3); e.place(-2 + f * 3, i * 1.2 - 1.2, 0, Math.PI / 2); e.pose(soma(andar(t, { f: 1.6 }), { shR: [-4, 14], elR: 10 })); rosto(e, null, t, 'neutro', { look: [.4, 0] }); naMao(m, e, 'R', [0, -.04, 0], false); m.rotation.set(0, Math.PI / 2, 0);
      cam(cm, [-.5 + i * .4, 1.2 + i * .3, 3.2 - i * .4], [-.5 + f * 3, 1, i * 1.2 - 1.2], f, 0, .2); return { ...VELHO, old: [1, .7, .35][i], sep: [.5, .3, 0][i], flash: f < .08 ? .5 : 0 }; }; }),
  // C18 — Regra 2 "nunca deixa ninguém te fotografar": vira o rosto e tampa a lente com a mão.
  cena(T(30, 26), T(30, 31), { fov: 36 }, (c) => { const R = rua(c, { hora: 'dia' }); const e = ator(c, ELIAS, 0, 0, 0);
    return (t, k, cm) => { const a = smooth(clamp(k * 2.2)); e.pose(soma(vivoS(t, 3, .4), { shR: [a * 95, 6], elR: 10, headY: a * 50, headX: 6 })); rosto(e, null, t, 'bravo', { look: [-.5 * a, 0] }); cam(cm, [0, 1.15, 1.7 - a * .5], [0, 1.1, 0], k, 0, .3); return { ...VELHO, old: .8, flash: k < .08 ? .7 : 0, exposure: 1 - a * .25 }; }; }),
  // C19 — Regra 3 "e nunca, nunca ama ninguém": tudo escurece, só o rosto dele.
  cena(T(30, 31), T(31, 'E'), { fov: 26 }, (c) => { const { e } = balcao(c, { foto: true, semGui: true }); const sp = new THREE.SpotLight('#FFE8C8', 14, 4, .25, .6); sp.position.set(0, 2.4, ZE + 1.4); sp.target = e.headG; c.add(sp);
    return (t, k, cm) => { e.pose(soma(vivoS(t, 3, .2), BOLSO)); rosto(e, 'elias', t, 'triste', { look: [0, 0] }); cam(cm, [[0, [.05, 1.25, -4.35]], [1, [.05, 1.25, -4.6]]], cabeca(e, .2), k, 0, .1); return { exposure: .45, vig: 1.0 }; }; }),
  // C20 — Gui: "E você quebrou alguma?": dá um passo à frente; a foto de 1958 entre os dois.
  cena(T(31, 'E'), T(32, 'A'), { fov: 34 }, (c) => { const { e, g } = balcao(c, { foto: true });
    return (t, k, cm) => { const a = smooth(clamp(k * 1.8)); g.place(0, ZG + .25 - a * .25, 0, Math.PI); g.pose(soma(vivoS(t, 2, .4), { shR: [20, 10], elR: 30, lean: a * 8 })); rosto(g, 'gui', t, 'determinado'); e.pose(soma(vivoS(t, 3, .2), BOLSO)); rosto(e, null, t, 'neutro');
      cam(cm, [[0, [1.3, 1.2, -4.2]], [1, [1.1, 1.15, -4.4]]], [0, 1.05, -5.0], k); return {}; }; }),
  // C21 — Elias: "A terceira, uma vez": os olhos descem pra foto — pra mulher com a bebê no colo.
  cena(T(32, 'A'), T(32, 'e'), { fov: 26 }, (c) => { const { e, g } = balcao(c, { foto: true });
    return (t, k, cm) => { e.pose(soma(vivoS(t, 3, .2), BOLSO, { headX: 8 + k * 14 })); rosto(e, 'elias', t, 'triste', { look: [-.1, -.6 - k * .3] }); g.pose(bolso(t, 2)); cam(cm, [[0, [.15, 1.2, -4.75]], [1, [.15, 1.2, -4.82]]], cabeca(e, .17), k, 0, .2); return {}; }; }),
  // C22 — "e custou tudo": micro zoom de 1 segundo na mulher da foto, e corta.
  cena(T(32, 'e'), T(33, 'E'), { fov: 22 }, (c) => { const { f } = balcao(c, { foto: true, semGui: true });
    return (t, k, cm) => { const z = easeOut(clamp(k * 1.5)); cam(cm, [lerp(.05, .015, z), lerp(1.35, 1.17, z), ZB + .12 + .02], [lerp(.05, .015, z), 0.765, ZB + .12], k, 0, 0); return { vig: .6 }; }; }),
];
