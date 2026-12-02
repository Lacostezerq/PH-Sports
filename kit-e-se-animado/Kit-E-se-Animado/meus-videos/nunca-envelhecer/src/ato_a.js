// ATO A — abertura (a foto de 1958) e o estúdio em 2026, até o Guilherme guardar a foto no bolso (falas 0 a 11).
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, vivoS, parado, andar, kv, clamp, lerp, easeIO, easeOut, smooth, BOLSO, BOLSO_R, bolso, revela, VELHO, cabeca, tremor, sacud, add3, alterna, mesaEscura, telaCheia } from './env_comum.js';
import { GUI, GUI10, ELIAS, VO, BISAVO, pessoa } from './env_elenco.js';
import { estudio, fachadaEstudio, festa1958, caixaPapelao, vazio, laboratorio } from './env_lugares.js';
import { rua } from './lugares2.js';
import { pFesta, pComica, fotoPapel, negativo, emNegativo, moldura, bebe, bicicleta } from './env_pecas.js';
import { rb, bx, toon } from './motor/toon.js';

// ---------------------------------------------------------------- peças da festa de 1958 (usada várias vezes)
/** Monta a festa com o Elias no poste, a bisavó com a bebê e figurantes. Devolve tudo para animar. */
export function montaFesta(c, o = {}) {
  const F = festa1958(c); const e = ator(c, ELIAS, 1.95, -4.95, -.15); const b = ator(c, BISAVO, .5, -1.6, .25); const bb = bebe(); c.add(bb);
  const fig = [[-2.2, -4.2, .6], [-3.4, -2.6, 1.2], [3.6, -2.2, -1.2], [-1.4, -6.4, .3], [.6, -7, -.2], [3.4, -5.8, -.8], [-4.2, -5.2, .9]].map(([x, z, r], i) => ator(c, pessoa(20 + i, { camisa: ['#8A5A4A', '#4A6A8A', '#7A7A5A', '#A86A5A', '#5A7A6A'][i % 5], calca: '#3A3A40' }), x, z, r));
  const anima = (t, vivoAmp = 1) => { F.anima(t); e.pose(soma(vivo(t, 3, .4 * vivoAmp), BOLSO, { lean: -4, headX: -2 })); rosto(e, null, t, 'neutro', { look: [0, 0], blink: o.semPiscar ? 0 : undefined });
    b.pose(soma(vivo(t, 1, .5 * vivoAmp), { shR: [50, 22], elR: 85, shL: [40, 14], elL: 95 })); rosto(b, null, t, 'feliz'); naMao(bb, b, 'L', [.02, -.02, .08], false); bb.rotation.set(0, b.root.rotation.y + .3, .1);
    fig.forEach((f, i) => { f.pose(parado(t, i * 2, .8 * vivoAmp)); rosto(f, null, t, i % 2 ? 'feliz' : 'rindo', { look: [Math.sin(i) * .5, 0] }); }); };
  return { F, e, b, bb, fig, anima };
}
const EST_BOX = (E) => { E.bandejas[1].visible = false; const cx = caixaPapelao(.36, .3, .34, 'SÃO JOÃO\n1958', 77); cx.position.set(-2.62, .93, .5); cx.rotation.y = Math.PI / 2; E.g.add(cx); return cx; };
/** Negativo levantado contra a janela (na frente do rosto do Guilherme). */
const naFrente = (k, obj, d = .3, dy = .02, dx = 0) => { k.headG.updateMatrixWorld(true); const p = k.headG.localToWorld(new THREE.Vector3(dx, .16 + dy, d)); obj.position.copy(p); obj.quaternion.copy(k.root.quaternion); };
const LEVANTA = { shR: [118, 12], elR: 70, shL: [118, 12], elL: 70, headX: -6 };

export const ATO_A = [
  // A1 — "E se você nunca mais envelhecesse?": de dentro da caixa, a tampa abre, entra luz, o rosto do Guilherme aparece lá em cima.
  cena(0, T(0, 'O'), { fov: 62 }, (c) => { const E = estudio(c); const g = ator(c, GUI, 0, .62, Math.PI); const caixa = new THREE.Group(); caixa.position.set(0, .62, -.05); c.add(caixa);
    const pap = toon('#B8885A', { side: THREE.BackSide }); caixa.add(new THREE.Mesh(new THREE.BoxGeometry(.5, .5, .42), pap)); const ab = [];
    for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * .25, .25, 0); caixa.add(f); const p = new THREE.Mesh(new THREE.PlaneGeometry(.25, .42), toon('#A8784A', { side: THREE.DoubleSide })); p.rotation.x = -Math.PI / 2; p.position.x = -s * .125; f.add(p); ab.push([f, s]); }
    for (let i = 0; i < 6; i++) { const f = fotoPapel(.14, .1, 128); f.paint('a' + i, (x, w, h) => pComica(x, w, h, ['noiva', 'padre', 'bebe'][i % 3])); f.rotation.set(-Math.PI / 2, 0, i * .7); f.position.set(-.1 + (i % 3) * .1, .4 + i * .004, -.1 + Math.floor(i / 3) * .12); caixa.add(f); }
    return (t, k, cm) => { const a = smooth(clamp((t - .25) / .9)); ab.forEach(([f, s]) => { f.rotation.z = -s * a * 2.3; });
      g.pose(soma(vivo(t, 0, .3), { lean: 22, headX: 34, shR: [40, 10], elR: 30, shL: [30, 10], elL: 20 })); rosto(g, null, t, 'surpreso', { look: [0, -.8] });
      cam(cm, [[0, [0, .42, -.12]], [1, [0, .46, -.1]]], [0, 1.4, .5], k, 0, .3); return { exposure: .05 + a * 1.05, vig: .8, bloom: .6 + a * .4, bloomT: .6, flash: clamp((a - .3) * 2) * (1 - a) * .6 }; }; }),
  // A2 — "O Guilherme descobriu isso... dentro de uma caixa de fotos velhas": na mesa de luz, mexendo na caixa.
  cena(T(0, 'O'), T(0, 'numa'), { fov: 38 }, (c) => { const E = estudio(c); const cx = EST_BOX(E); const g = ator(c, GUI, -2.05, -.05, -Math.PI / 2); const ft = fotoPapel(.12, .085, 256); c.add(ft); ft.paint('x', (x, w, h) => pComica(x, w, h, 'bebe'));
    return (t, k, cm) => { const m = (t * 1.3) % 1; g.pose(soma(vivoS(t, 1, .5), { lean: 18, headX: 22, shL: [55 + Math.sin(t * 5) * 8, 30], elL: 60, shR: [45, 8], elR: 70, twist: -10 })); rosto(g, null, t, 'neutro', { look: [.4, -.6] });
      naMao(ft, g, 'R', [0, -.05, .05], false); ft.rotation.set(-.9, -Math.PI / 2, 0); E.fumaca(t, .6);
      cam(cm, [[0, [-2.85, 1.3, -1.6]], [1, [-2.85, 1.28, -1.4]]], [-2.3, 1.1, .1], k); return { focus: 1.6, range: 1.2 }; }; }),
  // A3 — "numa foto de 1958": levanta o negativo contra a janela; a câmera atrás do negativo.
  cena(T(0, 'numa'), T(0, 'onde'), { fov: 34 }, (c) => { const E = estudio(c); const g = ator(c, GUI, -2.35, -1.55, -Math.PI / 2); const ng = negativo(pFesta); c.add(ng);
    return (t, k, cm) => { const a = smooth(clamp(k * 2.2)); g.pose(soma(vivoS(t, 2, .3), { shR: [40 + a * 78, 12], elR: 70, shL: [40 + a * 78, 12], elL: 70, headX: -6 * a })); rosto(g, null, t, 'surpreso', { look: [0, .1] });
      naFrente(g, ng, .32, -.3 + a * .3, -.1); ng.rotateY(Math.PI);
      cam(cm, [[0, [-3.0, 1.35, -1.15]], [1, [-3.02, 1.38, -1.25]]], cabeca(g, .14), k); const r = revela(t, T(0, 'onde') - .25, .25); return { flash: r.flash, bloom: .35, bloomT: .85, focus: .7, range: .4, exposure: .78 }; }; }),
  // A4 — "onde tinha um menino com a cara dele": a foto revela (negativo → positivo) e a câmera atravessa a festa até o menino do poste.
  cena(T(0, 'onde'), T(0, 39), { fov: 46 }, (c) => { const P = montaFesta(c, { semPiscar: true });
    return (t, k, cm) => { P.anima(T(0, 'onde'), 0); const r = revela(t, T(0, 'onde'), .3); const q = easeIO(k);
      cam(cm, [[0, [-.6, 1.9, 3.4]], [.5, [.4, 1.7, 0]], [1, [1.75, 1.32, -3.6]]], [[0, [.2, 1.6, -3]], [1, [1.95, 1.0, -4.95]]], q, 0, .2); return { ...VELHO, neg: r.neg, flash: r.flash, tint: '#FFE8C8' }; }; }),
  // A5 — "o mesmo cabelo, o mesmo jeito de ficar com a mão no bolso": cortes alternados foto (sépia) / Guilherme (cor).
  ...alterna(T(0, 39), T(0, 52), 4,
    (c) => { const P = montaFesta(c, { semPiscar: true }); return (t, k, cm) => { P.anima(T(0, 'onde'), 0); const mao = t > T(0, 44); cam(cm, mao ? [[0, [1.6, .95, -4.1]], [1, [1.65, .92, -4.25]]] : [[0, [1.75, 1.32, -4.2]], [1, [1.8, 1.3, -4.35]]], mao ? [2.0, .6, -4.95] : [1.95, 1.05, -4.95], k, 0, 0); return { ...VELHO, tint: '#FFE8C8' }; }; },
    (c) => { const E = estudio(c); const g = ator(c, GUI, .6, -.2, 0); return (t, k, cm) => { g.pose(bolso(t, 4, .5)); rosto(g, null, t, 'neutro', { look: [0, 0] }); const mao = t > T(0, 44); cam(cm, mao ? [[0, [.75, .78, .6]], [1, [.72, .76, .45]]] : [[0, [.6, 1.15, .65]], [1, [.6, 1.13, .52]]], mao ? [.6, .55, -.2] : cabeca(g, .25), k, 0, 0); return {}; }; }),
  // A6 — "e a mesma cicatriz cortando a sobrancelha esquerda": lupa no menino da foto → corte pro Guilherme; brilho nas duas.
  cena(T(0, 52), T(0, 'sobrancelha'), { fov: 26 }, (c) => { const P = montaFesta(c, { semPiscar: true });
    return (t, k, cm) => { P.anima(T(0, 'onde'), 0); P.e.brilho(clamp((t - T(0, 'cicatriz')) / .7)); cam(cm, [[0, [1.85, 1.2, -4.25]], [1, [1.9, 1.18, -4.42]]], cabeca(P.e, .26, .05), k, 0, 0); return { ...VELHO, tint: '#FFE8C8' }; }; }),
  cena(T(0, 'sobrancelha'), T(0, 'sessenta'), { fov: 24 }, (c) => { const E = estudio(c); const g = ator(c, GUI, .6, -.2, 0);
    return (t, k, cm) => { g.pose(bolso(t, 4, .3)); rosto(g, null, t, 'neutro', { look: [0, 0] }); g.brilho(clamp((t - T(0, 'sobrancelha') - .1) / .7)); cam(cm, [[0, [.7, 1.16, .75]], [1, [.7, 1.15, .62]]], cabeca(g, .27, .05), k, 0, 0); return {}; }; }),
  // A7 — "68 anos antes dele nascer": tela dividida (esquerda o Elias em sépia granulada, direita o Guilherme hoje) e FREEZE.
  cena(T(0, 'sessenta'), T(1, 'E'), { fov: 30, bg: '#0A0A0E' }, (c) => { c.add(new THREE.AmbientLight('#FFF', .7)); const l = new THREE.DirectionalLight('#FFF4E0', 1.4); l.position.set(1, 3, 4); c.add(l);
    const e = ator(c, ELIAS, -.42, 0, .1), g = ator(c, GUI, .42, 0, -.1);
    const sep = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2), new THREE.MeshBasicMaterial({ color: '#C8A070', blending: THREE.MultiplyBlending, transparent: true, depthTest: false })); sep.position.set(-.5, 1, 1.2); sep.renderOrder = 5; c.add(sep);
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const gx = cv.getContext('2d'); const gt = new THREE.CanvasTexture(cv);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2), new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthTest: false, blending: THREE.AdditiveBlending })); gr.position.set(-.5, 1, 1.21); gr.renderOrder = 6; c.add(gr);
    const lin = new THREE.Mesh(new THREE.PlaneGeometry(.012, 2), new THREE.MeshBasicMaterial({ color: '#FFFFFF', depthTest: false })); lin.position.set(0, 1, 1.22); lin.renderOrder = 7; c.add(lin);
    const fz = T(0, 'antes');
    return (t, k, cm) => { const tt = Math.min(t, fz); e.pose(soma(vivo(tt, 3, .4), BOLSO)); g.pose(soma(vivo(tt, 4, .4), BOLSO)); rosto(e, null, tt, 'neutro', { look: [0, 0] }); rosto(g, null, tt, 'neutro', { look: [0, 0] });
      const f = Math.floor(tt * 24); gx.clearRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { const r = Math.sin(f * 91.7 + i * 12.9898) * 43758.5; const v = r - Math.floor(r); gx.fillStyle = `rgba(255,255,255,${.12 * v})`; gx.fillRect((v * 977) % 256, (v * 6131) % 256, 2, 2); } if (f % 3 === 0) { gx.fillStyle = 'rgba(255,255,255,.25)'; gx.fillRect((f * 37) % 256, 0, 1, 256); } gt.needsUpdate = true;
      const s = sacud(t, fz, .02); cam(cm, add3([0, 1.12, 2.25 - Math.min(k, .8) * .3], s), [0, 1.0, 0], k, 0, 0); return { flash: tremor(t, fz, .55), vig: .55 }; }; }),

  // A8 — "E quando ele descobrir quem é esse menino": a foto começa a queimar pelas bordas e para antes do menino.
  cena(T(1, 'E'), T(1, 8), { fov: 32 }, (c) => { mesaEscura(c, '#1A1410', '#FFD8A0'); const f = fotoPapel(.6, .4, 1024); f.rotation.x = -Math.PI / 2; f.position.y = .01; c.add(f); const fogo = new THREE.PointLight('#FF7A2A', 0, 2); fogo.position.set(-.2, .15, 0); c.add(fogo);
    return (t, k, cm) => { const q = clamp(k * 1.25); f.paint('q' + Math.round(q * 40), (x, w, h) => { pFesta(x, w, h); moldura(x, w, h, "'58 6 24"); x.save(); x.globalCompositeOperation = 'source-atop';
      const R = (a) => (Math.sin(a * 7.3) * .5 + Math.sin(a * 13.1) * .3) * 40; const lim = q * w * .55;
      x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60; x.lineTo(lim + R(a + q), a * h); } x.lineTo(0, h); x.lineTo(0, 0); x.closePath(); x.fillStyle = '#120A06'; x.fill();
      x.strokeStyle = '#FF8A2A'; x.lineWidth = 10; x.shadowColor = '#FFB04A'; x.shadowBlur = 30; x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60; x.lineTo(lim + R(a + q), a * h); } x.stroke(); x.restore(); });
      fogo.intensity = q > 0 && q < 1 ? 3 + Math.sin(t * 20) : 0; cam(cm, [[0, [.05, .62, .35]], [1, [.12, .5, .25]]], [.1, 0, -.02], k); return { bloom: .8, bloomT: .6, vig: .7 }; }; }),
  // A9 — "a família dele nunca mais vai ser a mesma": 3 flashes borrados (mão de idosa num rosto, sala de vidro, tripé).
  cena(T(1, 8), T(1, 'nunca'), { fov: 30 }, (c) => { const E = estudio(c); const v = ator(c, VO, 0, 0, 0), e = ator(c, ELIAS, 0, .55, Math.PI);
    return (t, k, cm) => { v.pose({ shR: [120, 20], elR: 40, headX: -14 }); e.pose(BOLSO); rosto(v, null, t, 'choro'); rosto(e, null, t, 'triste'); cam(cm, [-.55, 1.2, .3], [0, 1.15, .3], k); return { blur: 40, focus: 3, range: .1, flash: (1 - k) * .4, exposure: 1.2 }; }; }),
  cena(T(1, 'nunca'), T(1, 'ser'), { fov: 40 }, (c) => { const L = laboratorio(c); const e = ator(c, ELIAS, 0, -.3, 0);
    return (t, k, cm) => { e.pose(parado(t, 2)); L.monitores.forEach(m => m.userData.draw(t)); cam(cm, [2.4, 1.6, 4.2], [0, 1.1, 0], k); return { blur: 40, focus: 1, range: .1, flash: (1 - k) * .4, tint: '#C8E0FF' }; }; }),
  cena(T(1, 'ser'), T(2, 'Dois'), { fov: 34 }, (c) => { const E = estudio(c);
    return (t, k, cm) => { cam(cm, [[0, [.6, 1.6, -.5]], [1, [.5, 1.5, -.3]]], [-.3, 1.3, .9], k); return { blur: 40, focus: 1, range: .1, flash: (1 - k) * .4, exposure: 1 - k * .5 }; }; }),

  // A10 — "2026": fachada do estúdio, câmera descendo até o letreiro meio apagado.
  cena(T(2, 'Dois'), T(2, 'o', 1), { fov: 42 }, (c) => { const F = fachadaEstudio(c); const p = [0, 1, 2].map(i => { const a = ator(c, pessoa(30 + i), -6 + i * 4, 4 + i * .8, Math.PI / 2); return a; });
    return (t, k, cm) => { p.forEach((a, i) => { a.place(-6 + i * 4 + t * .8 % 12, 4 + i * .8, 0, Math.PI / 2); a.pose(andar(t + i)); rosto(a, null, t, 'neutro'); }); cam(cm, [[0, [0, 6, 10]], [1, [0, 3.2, 6.2]]], [[0, [0, 4, 0]], [1, [0, 3.0, 0]]], easeOut(k)); return {}; }; }),
  // A11 — "o Guilherme tem 17 anos": passa de moletom com uma caixa nos braços.
  cena(T(2, 'o', 1), T(2, 11), { fov: 40 }, (c) => { const E = estudio(c); const g = ator(c, GUI, 1.8, 1.2, -Math.PI / 2); const cx = caixaPapelao(.4, .3, .34, 'RETRATOS', 3); c.add(cx); const d = T(2, 11) - T(2, 'o', 1);
    return (t, k, cm) => { const x = 1.9 - k * 2.0; g.place(x, .5, 0, -Math.PI / 2); g.pose(soma(andar(t, { f: 1.7, amp: .8 }), { shR: [62, 12], elR: 62, shL: [62, 12], elL: 62, lean: 4 })); rosto(g, null, t, 'neutro', { look: [.5, 0] });
      cx.position.set(x - .3, .72, .5); cx.rotation.y = Math.PI / 2; cam(cm, [[0, [1.0, 1.25, 2.3]], [1, [.4, 1.2, 2.1]]], [x, 1.0, .5], k); return { focus: 1.8, range: 1 }; }; }),
  // A12 — "e mora com a avó, a Dona Lourdes, 72 anos": ajustando a câmera de tripé.
  cena(T(2, 11), T(2, 'dona', 2), { fov: 36 }, (c) => { const E = estudio(c); const v = ator(c, VO, -.3, 1.32, Math.PI);
    return (t, k, cm) => { const m = Math.sin(t * 2.2); v.pose(soma(vivoS(t, 5, .5), { shR: [95, 22], elR: 75 + m * 8, shL: [90, 18], elL: 80, lean: 12, headX: 10 })); rosto(v, null, t, 'feliz', { look: [0, -.3] }); E.camT.userData.cab.rotation.y = m * .05;
      cam(cm, [[0, [1.5, 1.35, 2.2]], [1, [1.15, 1.3, 2.0]]], [-.3, 1.2, 1.1], k); return {}; }; }),
  // A13 — "dona de um estúdio de fotografia antigo no centro": o letreiro "FOTO LOURDES", câmera deslizando.
  cena(T(2, 'dona', 2), T(2, 'daqueles'), { fov: 34 }, (c) => { const F = fachadaEstudio(c); const v = ator(c, VO, 1.4, .6, 0);
    return (t, k, cm) => { v.pose(parado(t, 5)); rosto(v, null, t, 'feliz'); cam(cm, [[0, [-3, 2.0, 6]], [1, [2, 2.3, 6]]], [[0, [-1, 2.8, 0]], [1, [1, 2.6, 0]]], k); return {}; }; }),
  // A14 — "daqueles com cortina vermelha": deslizando rente à cortina de veludo.
  cena(T(2, 'daqueles'), T(2, 'câmera'), { fov: 40 }, (c) => { const E = estudio(c); return (t, k, cm) => { cam(cm, [[0, [-2.0, 1.4, -1.3]], [1, [1.0, 1.6, -1.2]]], [[0, [-1.2, 1.3, -2.45]], [1, [.4, 1.5, -2.45]]], k); return {}; }; }),
  // A15 — "câmera de tripé": a câmera de madeira, a vó mexendo no fole.
  cena(T(2, 'câmera'), T(2, 39), { fov: 30 }, (c) => { const E = estudio(c); const v = ator(c, VO, -.3, 1.32, Math.PI);
    return (t, k, cm) => { v.pose(soma(vivoS(t, 5, .5), { shR: [95, 22], elR: 80, shL: [90, 18], elL: 80, lean: 14, headX: 10 })); rosto(v, null, t, 'neutro', { look: [0, -.4] }); cam(cm, [[0, [-1.1, 1.55, .3]], [1, [-1.0, 1.5, .5]]], [-.3, 1.42, .95], k); return { focus: 1, range: .5 }; }; }),
  // A16 — "e cheiro de revelador no ar": fumacinha da bandeja e o Guilherme fazendo careta.
  cena(T(2, 39), T(3, 'Esse'), { fov: 34 }, (c) => { const E = estudio(c); const g = ator(c, GUI, -2.15, .65, -Math.PI / 2 + .9);
    return (t, k, cm) => { E.fumaca(t, 1.6); g.pose(soma(vivoS(t, 1, .5), { lean: -6 + k * -6, headX: -10, shR: [60, 8], elR: 110, twist: 8 })); rosto(g, null, t, 'tedio', { brow: -.5, mouth: { open: .15, smile: -.6 } });
      cam(cm, [[0, [-1.2, 1.3, 1.5]], [1, [-1.35, 1.25, 1.4]]], [-2.35, 1.05, .8], k); return { focus: 1.4, range: .8 }; }; }),

  // A17 — Vó: "Esse mês você vai digitalizar tudo isso aí...": aponta a parede de caixas; a câmera sobe até o teto.
  cena(T(3, 'Esse'), T(3, 'se'), { fov: 40 }, (c) => { const E = estudio(c); const v = ator(c, VO, 1.0, .8, Math.PI / 2 + .3), g = ator(c, GUI, .6, 1.6, Math.PI / 2 + .6);
    return (t, k, cm) => { fala(v, 'vo', t, 'feliz', { shR: [100, 14], elR: 8, headY: -10 }, .6); g.pose(parado(t, 2)); rosto(g, null, t, 'surpreso', { look: [.6, .5] });
      cam(cm, [[0, [-.6, 1.2, 1.8]], [1, [-.3, 1.4, 1.2]]], [[0, [2.0, 1.0, .3]], [1, [2.9, 3.0, -.5]]], easeIO(k)); return {}; }; }),
  cena(T(3, 'se'), T(4, 'E'), { fov: 30 }, (c) => { const E = estudio(c); const g = ator(c, GUI, .6, 1.6, Math.PI / 2 + .6), v = ator(c, VO, 1.0, .8, Math.PI / 2 + .3);
    return (t, k, cm) => { g.pose(soma(parado(t, 2), { headX: t > T(3, 'não') ? 8 : 0 })); rosto(g, null, t, 'medo', { look: [.5, .3], mouth: { open: .1 } }); fala(v, 'vo', t, 'rindo', { shR: [40, 14], elR: 40 }, .5);
      cam(cm, [[0, [1.5, 1.25, 1.15]], [1, [1.4, 1.22, 1.05]]], cabeca(g, .15), k); return {}; }; }),

  // A18 — "E ele achou de tudo": na mesa de luz tirando negativos, rindo.
  cena(T(4, 'E'), T(4, 'noiva'), { fov: 36 }, (c) => { const E = estudio(c); EST_BOX(E); const g = ator(c, GUI, -2.05, -.1, -Math.PI / 2);
    return (t, k, cm) => { g.pose(soma(vivoS(t, 1, .5), { lean: 6, headX: 10, shL: [60 + Math.sin(t * 6) * 10, 28], elL: 60, shR: [55, 8], elR: 60 })); rosto(g, null, t, 'feliz', { look: [.2, -.6] }); cam(cm, [[0, [-2.85, 1.3, -1.1]], [1, [-2.85, 1.28, -.95]]], [-2.25, 1.1, 0], k); return {}; }; }),
  // A19..21 — montagem cômica (1 s cada): noiva de olho fechado, padre espirrando, bebê berrando — cada uma revela do negativo.
  ...[['noiva', T(4, 'noiva'), T(4, 'padre')], ['padre', T(4, 'padre'), T(4, 'bebê')], ['bebe', T(4, 'bebê'), T(4, 'até')]].map(([tipo, a, b]) => cena(a, b, { fov: 30 }, (c) => { mesaEscura(c, '#2A2420'); const f = fotoPapel(.64, .44, 1024); c.add(f); f.paint(tipo, (x, w, h) => { pComica(x, w, h, tipo); moldura(x, w, h); });
    return (t, k, cm) => { f.position.set(0, .7, 0); f.rotation.set(0, 0, (tipo === 'padre' ? -1 : 1) * (.05 - k * .03)); cam(cm, [0, .7, .85 - k * .08], [0, .7, 0], k, 0, 0); const r = revela(t, a + .12, .2); return { neg: r.neg, flash: r.flash, vig: .55 }; }; })),
  // A22 — "até que numa caixa com a etiqueta São João, 1958": close na etiqueta escrita à mão.
  cena(T(4, 'até'), T(4, 'ele', 2), { fov: 26 }, (c) => { const E = estudio(c); const cx = EST_BOX(E); const g = ator(c, GUI, -2.05, -.1, -Math.PI / 2);
    return (t, k, cm) => { g.pose(soma(vivoS(t, 1, .3), { lean: 14, headX: 20, shL: [70, 30], elL: 40 })); rosto(g, null, t, 'neutro', { look: [.4, -.6] }); cam(cm, [[0, [-2.0, 1.2, .75]], [1, [-2.15, 1.13, .58]]], [-2.62, 1.08, .5], easeOut(k)); return { focus: .5, range: .2 }; }; }),
  // A23 — "ele colocou um negativo contra a luz, e congelou": levanta contra a janela; a trilha some; o sorriso desaparece.
  cena(T(4, 'ele', 2), T(4, 'congelou'), { fov: 36 }, (c) => { const E = estudio(c); const g = ator(c, GUI, -2.35, -1.55, -Math.PI / 2); const ng = negativo(pFesta); c.add(ng);
    return (t, k, cm) => { const a = smooth(clamp(k * 1.6)); g.pose(soma(vivoS(t, 2, .3), { shR: [40 + a * 78, 12], elR: 70, shL: [40 + a * 78, 12], elL: 70 })); rosto(g, null, t, 'feliz', { look: [0, .1] }); naFrente(g, ng, .32, -.3 + a * .3); ng.rotateY(Math.PI);
      cam(cm, [[0, [-3.0, 1.3, -.7]], [1, [-3.0, 1.33, -1.0]]], cabeca(g, .05), k); return { bloom: .4, bloomT: .8 }; }; }),
  cena(T(4, 'congelou'), T(5, 'Festa'), { fov: 32 }, (c) => { const E = estudio(c); const g = ator(c, GUI, -2.35, -1.55, -Math.PI / 2); const ng = negativo(pFesta); c.add(ng);
    return (t, k, cm) => { g.pose({ ...LEVANTA }); const s = 1 - smooth(clamp(k * 1.5)); rosto(g, null, t, s > .5 ? 'feliz' : 'surpreso', { look: [0, .1], mouth: { open: .1 * (1 - s), smile: s }, blink: 0 }); naFrente(g, ng, .32); ng.rotateY(Math.PI);
      cam(cm, [[0, [-2.95, 1.32, -1.25]], [1, [-2.9, 1.32, -1.3]]], cabeca(g, .17), k, 0, 0); return { bloom: .4, bloomT: .8, sat: .8 }; }; }),

  // A24 — "Festa junina, bandeirinha, fogueira, uma mulher sorrindo com uma bebê no colo": a foto revela e a câmera percorre.
  cena(T(5, 'Festa'), T(5, 'e', 1), { fov: 44 }, (c) => { const P = montaFesta(c, { semPiscar: true });
    return (t, k, cm) => { P.anima(T(5, 'Festa'), 0); const r = revela(t, T(5, 'Festa') + .05, .3);
      const K = [[T(5, 'Festa'), [[-2.5, 3.3, 1.5], [-1, 4.0, -9]]], [T(5, 'bandeirinha'), [[-1.5, 3.0, 1], [2, 4.2, -2]]], [T(5, 'fogueira'), [[-1.2, 1.2, .2], [0, .8, -3]]], [T(5, 'uma'), [[-.2, 1.3, .7], [.5, 1.0, -1.6]]], [T(5, 'e', 1), [[.1, 1.15, -.3], [.5, 1.05, -1.6]]]];
      let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const kk = easeIO(clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0])));
      const P0 = K[i][1][0].map((v, j) => lerp(v, K[i + 1][1][0][j], kk)), Q0 = K[i][1][1].map((v, j) => lerp(v, K[i + 1][1][1][j], kk)); cam(cm, P0, Q0, 0, 0, .2);
      return { ...VELHO, neg: r.neg, flash: r.flash, tint: '#FFE8C8', focus: Math.hypot(P0[0] - Q0[0], P0[1] - Q0[1], P0[2] - Q0[2]), range: 2 }; }; }),
  // A25 — "e atrás dela, encostado num poste, olhando direto pra câmera": o foco passa da mulher pro fundo; zoom rápido nos olhos.
  cena(T(5, 'e', 1), T(5, 'ele'), { fov: 40 }, (c) => { const P = montaFesta(c, { semPiscar: true });
    return (t, k, cm) => { P.anima(T(5, 'Festa'), 0); const ol = T(5, 'olhando'); const z = easeIO(clamp((t - ol) / (T(5, 'ele') - ol)));
      const rack = smooth(clamp((t - T(5, 'e', 1)) / .8)); const p = [lerp(.3, 1.92, z), lerp(1.2, 1.22, z), lerp(.4, -4.45, z)];
      cam(cm, p, [lerp(1.0, 1.95, Math.max(rack * .8, z)), lerp(1.05, 1.2, z), lerp(-2.4, -4.95, Math.max(rack, z))], 0, 0, .15);
      return { ...VELHO, tint: '#FFE8C8', focus: lerp(2.2, 5.4, rack) * (1 - z) + z * .5, range: .6 + z }; }; }),
  // A26 — "ele": corte seco pro rosto do Guilherme, mesma expressão. (batida de coração)
  cena(T(5, 'ele'), T(6, 'Vó'), { fov: 30 }, (c) => { const E = estudio(c); const g = ator(c, GUI, -2.35, -1.55, -Math.PI / 2 + .2); const ng = negativo(pFesta); c.add(ng);
    return (t, k, cm) => { g.pose({ ...LEVANTA }); rosto(g, null, t, 'neutro', { look: [.2, .1], blink: 0 }); naFrente(g, ng, .32, 0, .12); ng.rotateY(Math.PI); cam(cm, add3([-3.05, 1.3, -1.15], sacud(t, T(5, 'ele'), .01)), cabeca(g, .2), k, 0, 0); return { vig: .65 }; }; }),

  // A27 — Gui: "Vó, vem aqui rapidinho": sem tirar os olhos do negativo, mão tremendo; ao fundo a vó vira da câmera.
  cena(T(6, 'Vó'), T(7, 'Essa'), { fov: 34 }, (c) => { const E = estudio(c); const g = ator(c, GUI, -2.35, -1.55, -Math.PI / 2 + .2); const v = ator(c, VO, -.3, 1.32, Math.PI); const ng = negativo(pFesta); c.add(ng);
    return (t, k, cm) => { const tr = Math.sin(t * 40) * 1.5; g.pose({ ...LEVANTA, shR: [118 + tr, 12], shL: [118 - tr, 12] }); rosto(g, 'gui', t, 'medo', { look: [.2, .1] }); naFrente(g, ng, .32, Math.sin(t * 40) * .004, .12); ng.rotateY(Math.PI);
      const vira = smooth(clamp((t - T(6, 'aqui')) / .6)); v.place(-.3, 1.32, 0, Math.PI - vira * 2.2); v.pose(soma(vivoS(t, 5, .5), { shR: [90 * (1 - vira), 20], elR: 70 * (1 - vira) })); rosto(v, null, t, 'neutro', { look: [-.4, 0] });
      cam(cm, [[0, [-3.0, 1.38, -2.05]], [1, [-3.0, 1.38, -1.95]]], [[0, [-2.3, 1.2, -1.4]], [1, [-1.4, 1.15, -.3]]], easeIO(k)); return { focus: lerp(1.1, 3, smooth(clamp((t - T(6, 'aqui')) / .6))), range: .8 }; }; }),
  // A28 — Vó: "Essa sou eu, no colo da minha mãe, eu tinha quatro anos": põe os óculos, sorri; o dedo aponta a bebê.
  cena(T(7, 'Essa'), T(7, 'eu', 2), { fov: 30 }, (c) => { const E = estudio(c); const g = ator(c, GUI, -2.2, -.45, -Math.PI / 2); const v = ator(c, VO, -2.15, .2, -Math.PI / 2 + .5);
    return (t, k, cm) => { fala(v, 'vo', t, 'apaixonado', { shR: [45, 12], elR: 50, lean: 4, headX: 6 }, .4); g.pose(soma(vivoS(t, 1, .3), { lean: 10, headX: 14 })); rosto(g, null, t, 'preocupado', { look: [.5, -.2] });
      cam(cm, [[0, [-2.95, 1.4, 1.15]], [1, [-2.95, 1.38, 1.0]]], cabeca(v, .1), k); return {}; }; }),
  cena(T(7, 'eu', 2), T(8, 'E'), { fov: 28 }, (c) => { mesaEscura(c, '#2A2018', '#FFF4DC'); const luz = new THREE.Mesh(new THREE.PlaneGeometry(.8, .55), new THREE.MeshBasicMaterial({ color: '#FFF6E0' })); luz.rotation.x = -Math.PI / 2; luz.position.y = .001; c.add(luz);
    const f = fotoPapel(.6, .4, 1024); f.rotation.x = -Math.PI / 2; f.position.y = .004; c.add(f); f.paint('p', (x, w, h) => { pFesta(x, w, h); }); const dedo = rb(.022, .02, .12, '#E8B898', 0, .02, 0, { r: .012, out: .003 }); c.add(dedo);
    return (t, k, cm) => { const a = easeOut(clamp(k * 2)); dedo.position.set(lerp(.35, -.02, a), .02, lerp(.4, .06, a)); dedo.rotation.y = .6; cam(cm, [[0, [0, .62, .3]], [1, [-.02, .5, .22]]], [-.02, 0, .02], k); return {}; }; }),
  // A29 — Gui: "E esse menino atrás?": o dedo desliza da bebê até o menino do poste.
  cena(T(8, 'E'), T(9, 'Ela'), { fov: 28 }, (c) => { mesaEscura(c, '#2A2018', '#FFF4DC'); const luz = new THREE.Mesh(new THREE.PlaneGeometry(.8, .55), new THREE.MeshBasicMaterial({ color: '#FFF6E0' })); luz.rotation.x = -Math.PI / 2; luz.position.y = .001; c.add(luz);
    const f = fotoPapel(.6, .4, 1024); f.rotation.x = -Math.PI / 2; f.position.y = .004; c.add(f); f.paint('p', (x, w, h) => { pFesta(x, w, h); }); const dedo = rb(.022, .02, .12, '#E3AE86', 0, .02, 0, { r: .012, out: .003 }); c.add(dedo);
    return (t, k, cm) => { const a = easeIO(clamp(k * 1.4)); dedo.position.set(lerp(-.02, .2, a), .02, lerp(.12, .1, a) + .06); dedo.rotation.y = -.3; cam(cm, [[0, [0, .55, .25]], [1, [.15, .42, .22]]], [lerp(0, .18, a), 0, 0], k); return {}; }; }),
  // A30 — "Ela olhou por muito tempo": close extremo nos olhos atrás dos óculos (a câmera demora de propósito). Relógio alto.
  cena(T(9, 'Ela'), T(9, 'e'), { fov: 24 }, (c) => { const E = estudio(c); const v = ator(c, VO, -2.15, .2, -Math.PI / 2 + .5);
    return (t, k, cm) => { v.pose(soma(vivoS(t, 5, .2), { lean: 4, headX: 4 })); rosto(v, null, t, 'preocupado', { look: [Math.sin(t * 9) * .08, -.3], blink: 0 }); cam(cm, [[0, [-2.75, 1.25, .62]], [1, [-2.72, 1.24, .58]]], cabeca(v, .22, .1), k, 0, .2); return { vig: .75 }; }; }),
  // A31 — "e depois devolveu o negativo rápido demais": a mão empurra o negativo de volta, em câmera lenta.
  cena(T(9, 'e'), T(10, 'Sei'), { fov: 30 }, (c) => { const E = estudio(c); const g = ator(c, GUI, -2.2, -.45, -Math.PI / 2); const v = ator(c, VO, -2.15, .2, -Math.PI / 2 + .5); const ng = negativo(pFesta); c.add(ng);
    return (t, k, cm) => { const a = smooth(clamp((t - T(9, 'rápido') + .2) / .9)); v.pose(soma(vivoS(t, 5, .2), { shR: [60 + a * 10, 10], elR: 40 - a * 20, twist: -a * 20, lean: 2, headX: 4 })); rosto(v, null, t, 'bravo', { look: [-.4, 0] });
      g.pose(soma(vivoS(t, 1, .3), { shL: [55, 20], elL: 50 })); rosto(g, null, t, 'surpreso', { look: [.5, -.2] });
      naMao(ng, v, 'R', [0, -.06, .06], false); ng.rotation.set(-Math.PI / 2 + .3, -Math.PI / 2 - .3 - a * .5, 0);
      cam(cm, [[0, [-2.95, 1.4, 1.05]], [1, [-2.95, 1.36, .95]]], [-2.2, 1.0, -.1], k); return { focus: 1.1, range: .6 }; }; }),
  // A32 — Vó: "Sei lá, algum vizinho, vai, termina a caixa": já de costas, volta pra câmera de tripé ajeitando o que não precisava.
  cena(T(10, 'Sei'), T(11, 'O'), { fov: 38 }, (c) => { const E = estudio(c); const v = ator(c, VO, -1.8, .4, 0); const g = ator(c, GUI, -2.2, -.45, -Math.PI / 2);
    return (t, k, cm) => { const w = clamp(k * 1.6); const x = lerp(-1.9, -.35, w), z = lerp(.35, 1.32, w); const ch = w >= 1; v.place(x, z, 0, ch ? Math.PI : Math.atan2(1.6, 1.0)); v.pose(ch ? soma(vivoS(t, 5, .5), { shR: [95, 22], elR: 75 + Math.sin(t * 5) * 12, shL: [90, 18], elL: 80, lean: 12 }) : soma(andar(t, { f: 1.4, amp: .7 }), {}));
      rosto(v, 'vo', t, 'preocupado', { look: [0, -.2] }); g.pose(soma(vivoS(t, 1, .3), { headY: -25 })); rosto(g, null, t, 'desconfiado', { look: [.6, 0] });
      cam(cm, [[0, [-2.8, 1.45, -1.8]], [1, [-2.7, 1.4, -1.6]]], [x, 1.0, z], k); return {}; }; }),
  // A33 — "O Guilherme passou a mão na própria sobrancelha": o dedo na cicatriz; o brilho passa.
  cena(T(11, 'O'), T(11, 'caindo'), { fov: 28 }, (c) => { const E = estudio(c); const g = ator(c, GUI, -2.2, -.45, -Math.PI / 2 - .3);
    return (t, k, cm) => { const a = smooth(clamp(k * 2.5)); g.pose(soma(vivoS(t, 1, .3), { shL: [40 + a * 95, 20 + a * 10], elL: 30 + a * 105, headZ: -4 })); rosto(g, null, t, 'preocupado', { look: [-.3, 0] }); g.brilho(clamp((t - T(11, 'cicatriz')) / .7));
      cam(cm, [[0, [-3.0, 1.22, -.75]], [1, [-2.95, 1.21, -.72]]], cabeca(g, .22, .03), k, 0, .3); return {}; }; }),
  // A34 — "caindo de bicicleta com dez anos": memória com bordas brancas — o Guilherme criança cai da bicicleta.
  cena(T(11, 'caindo'), T(11, 'guardou'), { fov: 40 }, (c) => { const R = rua(c, {}); const g = ator(c, GUI10, 0, 0, Math.PI / 2); const b = bicicleta('#2E6FB8'); c.add(b);
    return (t, k, cm) => { const q = clamp(k * 1.5); const x = -3 + q * 3.2; const cai = smooth(clamp((k - .55) * 3)); b.position.set(x, 0, 0); b.rotation.set(cai * 1.4, Math.PI / 2, 0); g.place(x + .1 + cai * .4, .1, .25 - cai * .3, Math.PI / 2); g.root.rotation.z = -cai * 1.2;
      g.pose(soma({ hipL: [70, 0], hipR: [40, 0], knL: 80, knR: 60, shR: [70 + cai * 80, 10], elR: 20, shL: [70 + cai * 80, 10], elL: 20, lean: 20 })); rosto(g, null, t, cai > .2 ? 'choro' : 'feliz');
      cam(cm, [[0, [-1, 1.2, 3.5]], [1, [0.5, 1.0, 2.8]]], [x, .6, 0], k, 0, .6); return { exposure: 1.25, sat: .7, vig: .1, tint: '#FFF6EA', blur: 25, focus: 3, range: 1.5, flash: tremor(t, T(11, 'caindo'), .6) }; }; }),
  // A35 — "guardou a foto no bolso, e não contou pra ninguém": dobra a foto e enfia no bolso do moletom. Close no bolso.
  cena(T(11, 'guardou'), T(12, 'Dois'), { fov: 30 }, (c) => { const E = estudio(c); const g = ator(c, GUI, -2.0, -.45, .6); const f = fotoPapel(.12, .08, 256); c.add(f); f.paint('p', (x, w, h) => pFesta(x, w, h));
    return (t, k, cm) => { const a = smooth(clamp(k * 2)); g.pose(soma(vivoS(t, 1, .3), { shR: [60 - a * 66, 12 + a * 4], elR: 70 - a * 40, headX: 12 })); rosto(g, null, t, 'desconfiado', { look: [0, -.5] });
      naMao(f, g, 'R', [0, -.06, .04], false); f.visible = a < .95; f.scale.set(1 - a * .5, 1, 1); f.rotation.set(-.4, g.root.rotation.y, 0);
      cam(cm, [[0, [-1.35, 1.25, .5]], [1, [-1.55, .85, .2]]], [[0, cabeca(g, 0)], [1, [-1.95, .62, -.35]]], easeIO(k)); return {}; }; }),
];
