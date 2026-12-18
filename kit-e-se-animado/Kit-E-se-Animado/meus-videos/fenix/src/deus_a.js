// ATO A — abertura (falas 0 a 3): o Deus na rua vazia, as promessas (sorvete, hospital, futuro, 23:58),
// o papel no tênis, "não salve ela", dia 1 às 6h, o despertador que obedece, o bilhete com a letra da prova.
import { sentar } from './lib.js';
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, vivoS, andar, clamp, lerp, easeIO, easeOut, smooth, cabeca, sacud, tremor, G, camK, cam2, tela2D, rp,
  OURO, FILME, MEMO, NOITE, FRIO, deitado, ondaOuro, poOuro, trava, orbita } from './deus_comum.js';
import { GUI, GUI_CASA, ALUNO, PACIENTE, VELHINHO, DIRETORA, ENGESSADO } from './deus_elenco.js';
import { casa, CASA } from './deus_casa.js';
import { escola, hospital, bairro, ceu } from './deus_lugares.js';
import { bilhete, TXT1, celular, sorvetes, guardaChuva, prova, papelTex, sprite } from './deus_pecas.js';

// ---------------------------------------------------------------- o quarto do dia 1 (6h da manhã, luz azulada)
const CX = -2.5, CZ = .22;                      // pés do Guilherme na cama (cabeça pra -z)
export function quartoDia1(c, o = {}) {
  const C = casa(c, { hora: o.hora || 'manha', ...o }); C.luzes.LQ.intensity = .2; C.abajur.intensity = 0;
  const cel = celular(); cel.position.set(-1.97, .57, -1.27); cel.rotation.set(-Math.PI / 2, 0, .3); c.add(cel);
  const g = ator(c, GUI_CASA, CX, CZ, 0);
  const tenis = new THREE.Group(); tenis.position.set(-2.95, 0, .75); c.add(tenis);
  return { C, cel, g, tenis };
}
/** Guilherme de bruços com a cara no travesseiro, mão saindo da coberta apontando pro celular. */
export function brucos(g, t, a = 1) { g.root.rotation.order = 'YXZ'; g.root.rotation.set(Math.PI / 2, Math.PI, 0); g.root.position.set(CX, .62, CZ); g.sombra.visible = false;
  g.pose(soma({ shR: [150 * a, 20], elR: 10, shL: [10, 10], elL: 40, headX: -10, knL: 18, knR: 14 }, { shR: [Math.sin(t * 3) * 4 * a, 0] })); }


/** Tênis branco gasto (comprimento ao longo de z, bico para +z). */
function tenisBranco() { const g = new THREE.Group(); const M = (c) => new THREE.MeshToonMaterial({ color: c });
  const sola = new THREE.Mesh(new THREE.BoxGeometry(.105, .03, .28), M('#E6E2DA')); sola.position.y = .015; g.add(sola);
  const faixa = new THREE.Mesh(new THREE.BoxGeometry(.108, .008, .283), M('#9AA4B0')); faixa.position.y = .026; g.add(faixa);
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(.07, 20, 14), M('#F6F4EE')); corpo.scale.set(.75, .72, 1.9); corpo.position.set(0, .05, -.005); g.add(corpo);
  const bico = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 10), M('#ECE8E0')); bico.scale.set(1, .6, 1.1); bico.position.set(0, .04, .085); g.add(bico);
  const cano = new THREE.Mesh(new THREE.CylinderGeometry(.048, .052, .06, 18), M('#F6F4EE')); cano.position.set(0, .095, -.07); g.add(cano);
  const boca = new THREE.Mesh(new THREE.CircleGeometry(.04, 16), new THREE.MeshBasicMaterial({ color: '#2A2420' })); boca.rotation.x = -Math.PI / 2; boca.position.set(0, .126, -.07); g.add(boca);
  const lingua = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .012), M('#F0ECE4')); lingua.position.set(0, .12, -.025); lingua.rotation.x = -.5; g.add(lingua);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.06, .006, .008), M('#C8C2B8')); l.position.set(0, .104 - i * .012, .0 + i * .022); l.rotation.x = -.45; g.add(l); }
  for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(.004, .018, .12), M('#3A6AB8')); f.position.set(sx * .053, .055, -.01); f.rotation.x = .25; g.add(f); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; }

// ---------------------------------------------------------------- abertura: o Deus na rua vazia
function deusRua(c) { const B = bairro(c, { hora: 'tarde' }); ceu(c, [[0, '#2A1A3A'], [.4, '#C87A3A'], [.52, '#FFD27A'], [.6, '#F2A85A'], [1, '#6A4A3A']], 205);
  const g = ator(c, GUI, 0, 2, Math.PI); const O = ondaOuro(c, [0, 1.2, 2], { r: 30, dur: 1.6, y0: -1.2 }); const raios = []; for (let i = 0; i < 7; i++) { const s = sprite('#FFE8A0', 6 + i, 0); s.position.set(-6 + i * 2, 18 + (i % 3) * 3, -30); c.add(s); raios.push(s); }
  return { B, g, O, raios }; }

export const ATO_A = [
  // A1 — "E se você fosse um Deus por cinco dias?": preto → onda dourada revela o Guilherme de costas, braços abertos, céu abrindo.
  cena(0, T(0, 'Guilherme'), { fov: 40, bg: '#000' }, (c) => { const D = deusRua(c); const t0 = T(0, 0) + .3;
    return (t, k, cm) => { const a = smooth(clamp((t - t0) / 1.4)); D.g.place(0, 2, 0, Math.PI); D.g.pose(soma(G.bracosAbertos, { shL: [55 + 20 * a, 55], shR: [55 + 20 * a, 55], headX: -10 * a }, vivo(t, 2, .3))); D.g.ouro(.4 + .6 * a, a); rosto(D.g, null, t, 'neutro', { look: [0, .4] });
      D.raios.forEach((s, i) => { s.material.opacity = .55 * a * (.7 + .3 * Math.sin(t * 2 + i)); }); D.O(t - t0, cm);
      cam(cm, [[0, [.3, 1.0, 6.2]], [1, [.15, 1.2, 4.6]]], [[0, [0, 1.6, 0]], [1, [0, 2.2, -4]]], easeIO(k)); return { ...OURO, exposure: lerp(.05, 1, smooth(clamp((t - t0 + .2) / .6))), flash: tremor(t, t0 + .05, .6), vig: .6 }; }; }),
  // A2 — "O Guilherme foi, e no primeiro dia": câmera gira baixo em volta dele, luz dourada.
  cena(T(0, 'Guilherme'), T(0, 'chover'), { fov: 38 }, (c) => { const D = deusRua(c);
    return (t, k, cm) => { D.g.place(0, 2, 0, Math.PI); D.g.pose(soma(G.bracosAbertos, { shL: [75, 55], shR: [75, 55], headX: -10 }, vivo(t, 2, .3))); D.g.ouro(1, 1); rosto(D.g, null, t, 'neutro', { look: [0, .3] }); D.raios.forEach((s) => { s.material.opacity = .5; });
      orbita(cm, [0, 1.4, 2], 3.2, -.6, 200, 150, easeIO(k)); return { ...OURO }; }; }),
  // A3 — "chover sorvete no pátio da escola": céu rosa, bolas coloridas caindo.
  cena(T(0, 'chover'), T(0, 'segundo'), { fov: 44 }, (c) => { escola(c, { rosa: true }); const S = sorvetes(c, [-8, 8, 0, 12, -6, 6], { n: 320 });
    const A = []; for (let i = 0; i < 9; i++) { const a = ator(c, ALUNO(i), -3.6 + i * .9, 1 + (i % 3) * .8, Math.PI + (i % 2 ? .2 : -.2)); A.push(a); }
    return (t, k, cm) => { S(t, 2.4); A.forEach((a, i) => { a.pose(soma(G.bracosAbertos, { headX: -25, bob: Math.abs(Math.sin(t * 6 + i)) * .05 })); rosto(a, null, t, i % 2 ? 'rindo' : 'surpreso', { look: [0, .7], mouth: { open: .8 } }); });
      cam(cm, [[0, [0, 1.4, 6.5]], [1, [0, 1.9, 5.6]]], [[0, [0, 2.5, 0]], [1, [0, 3.2, 0]]], k); return { sat: 1.2 }; }; }),
  // A4 — "no segundo, esvaziou um hospital inteiro com uma frase": corredor lotado que esvazia numa onda dourada.
  cena(T(0, 'segundo'), T(0, 'terceiro'), { fov: 46 }, (c) => { const H = hospital(c); H.frente(false); const P = H.vagas.map((v, i) => { const p = ator(c, i % 4 ? PACIENTE(i) : VELHINHO, 0, 0, 0); deitado(p, v.x, v.tipo === 'maca' ? .78 : .08, v.z + .9, 0); return p; });
    const tw = T(0, 'frase'); const O = ondaOuro(c, [0, 1.2, 2], { r: 26, dur: 1.2 });
    return (t, k, cm) => { O(t - tw, cm); P.forEach((p, i) => { const vai = t > tw + .1 + (H.vagas[i].z * -.05); p.root.visible = !vai; if (!vai) rosto(p, null, t, 'triste', { look: [0, .4] }); });
      cam(cm, [[0, [0, 1.7, 3.6]], [1, [0, 1.6, 2.4]]], [0, 1.0, -8], k); return t > tw ? { ...OURO, bloom: .35, bloomT: .85, exposure: .9 } : FRIO; }; }),
  // A5 — "no terceiro, viu o futuro": close no olho, íris dourada refletindo um relógio verde.
  cena(T(0, 'terceiro'), T(0, 'quinto'), { fov: 22, bg: '#000' }, (c) => { const D = deusRua(c);
    return (t, k, cm) => { D.g.place(0, 2, 0, 0); D.g.pose(vivo(t, 1, .2)); D.g.ouro(1, 0); rosto(D.g, null, t, 'neutro', { look: [0, 0], blink: 0 }); const h = cabeca(D.g, .2, .2);
      cam(cm, [[0, [h[0] + .05, h[1] + .02, h[2] + .9]], [1, [h[0] + .06, h[1] + .02, h[2] + .55]]], [h[0] + .07, h[1], h[2]], easeIO(k)); return { ...OURO, vig: .75 }; }; }),
  // A6 — "e no quinto dia, às onze e cinquenta e oito da noite": relógio verde do micro-ondas 23:58 em close.
  cena(T(0, 'quinto'), T(0, 'dois'), { fov: 24 }, (c) => { const C = casa(c, { hora: 'noite' }); C.luzes.LK.intensity = 0; C.luzes.LMO.intensity = .12; C.mo.glow.intensity = .1; C.relogio.set('23:58');
    return (t, k, cm) => { const p = C.mo.position; cam(cm, [[0, [p.x + .3, p.y + .32, p.z + 1.1]], [1, [p.x + .22, p.y + .28, p.z + .62]]], [p.x + .19, p.y + .24, p.z + .19], easeIO(k)); return { ...NOITE, vig: .8, bloom: .4, bloomT: .85, exposure: .6 }; }; }),
  // A7 — "ele ia ter dois minutos": o 58 pisca.
  cena(T(0, 'dois'), T(0, 'única'), { fov: 16 }, (c) => { const C = casa(c, { hora: 'noite' }); C.luzes.LK.intensity = 0; C.luzes.LMO.intensity = .12; C.mo.glow.intensity = .1;
    return (t, k, cm) => { C.relogio.set(Math.sin(t * 9) > 0 ? '23:58' : '23:  ', true); const p = C.mo.position; cam(cm, [[0, [p.x + .2, p.y + .25, p.z + .55]], [1, [p.x + .2, p.y + .25, p.z + .48]]], [p.x + .19, p.y + .24, p.z + .19], k); return { ...NOITE, vig: .85, bloom: .45, bloomT: .85, exposure: .6 }; }; }),
  // A8 — "a única coisa que um Deus não consegue fazer": a imagem trava, racha (camada de tela) e fica preta.
  cena(T(0, 'única'), T(0, 'tudo'), { fov: 36, bg: '#000' }, (c) => { const D = deusRua(c); const tq = T(0, 'consegue');
    return (t, k, cm) => { const tt = Math.min(t, tq); D.g.place(0, 2, 0, Math.PI); D.g.pose(soma(G.bracosAbertos, { shL: [75, 55], shR: [75, 55] })); D.g.ouro(1, 1); D.raios.forEach((s) => { s.material.opacity = .5; });
      orbita(cm, [0, 1.4, 2], 3.6, .2, 170 + (tt - T(0, 'única')) * 8, 170 + (tt - T(0, 'única')) * 8, 0); const s = sacud(t, tq, .04); cm.position.x += s[0]; cm.position.y += s[1];
      const preto = smooth(clamp((t - T(0, 'fazer', 2) - .1) / .35)); return { ...OURO, sat: t > tq ? .2 : 1.2, exposure: 1 - preto, flash: tremor(t, tq, .7) }; }; }),
  // A9 — "e tudo começou com um papel dobrado dentro do tênis dele": close no tênis branco gasto, ponta de papel saindo.
  cena(T(0, 'tudo'), T(0, 'escrito'), { fov: 30 }, (c) => { const Q = quartoDia1(c); Q.C.luzes.LQ.intensity = .9; const g = Q.g; g.root.visible = false;
    const tenis = tenisBranco(); tenis.position.set(-3.0, 0, .8); tenis.rotation.y = .5; c.add(tenis); const t2 = tenisBranco(); t2.position.set(-3.28, 0, .6); t2.rotation.y = .2; c.add(t2);
    const b = bilhete(TXT1, { dobrado: true }); b.scale.setScalar(.5); b.position.set(.005, .15, -.07); b.rotation.set(-.35, .3, .5); tenis.add(b); const luz = new THREE.PointLight('#FFE6C0', 1.2, 1.5, 1.5); luz.position.set(-2.7, .5, 1.1); c.add(luz);
    return (t, k, cm) => { cam(cm, [[0, [-2.62, .34, 1.36]], [1, [-2.74, .26, 1.16]]], [-3.0, .1, .8], easeIO(k)); return { tint: '#E4E8F4', sat: .9, vig: .6, focus: .5, range: .25 }; }; }),
  // A10 — "escrito com a letra dele mesmo": mão desdobrando o papel lentamente.
  cena(T(0, 'escrito'), T(0, 'salve'), { fov: 26 }, (c) => { const Q = quartoDia1(c); Q.C.luzes.LQ.intensity = .9; const g = Q.g; g.place(-2.2, .4, 0, Math.PI / 2 + .3); const b = bilhete(TXT1, { dobrado: true }); c.add(b);
    return (t, k, cm) => { g.pose(soma(G.sentadoChao, { shL: [60, 10], elL: 70, shR: [60, -10], elR: 70, headX: 30 })); rosto(g, null, t, 'desconfiado', { look: [0, -.6] }); g.place(-2.2, .4, 0, Math.PI / 2 + .3);
      naMao(b, g, 'R', [-.04, -.08, .07], false); b.rotation.set(-.9, Math.PI / 2 + .3, 0); b.dobra(k > .5 ? 0 : 1); b.papel.scale.x = lerp(.4, 1, smooth(clamp((k - .5) * 2)));
      const p = b.position; cam(cm, [[0, [p.x + .45, p.y + .35, p.z + .25]], [1, [p.x + .32, p.y + .3, p.z + .15]]], [p.x, p.y, p.z], easeIO(k)); return { ...FRIO, focus: .5, range: .3 }; }; }),
  // A11 — "não salve ela": o bilhete na tela (a frase escrita à mão é desenhada na camada de tela). Silêncio.
  cena(T(0, 'salve'), T(0, 'dia', 3), { fov: 24, bg: '#0E0E12' }, (c) => { const Q = quartoDia1(c); Q.g.root.visible = false; const b = bilhete(TXT1, { size: 76 }); b.position.set(-3, 1.0, 0); b.rotation.set(-.15, 0, .03); c.add(b);
    return (t, k, cm) => { const tr = tremor(t, T(0, 'salve'), .02) + .002 * Math.sin(t * 30); b.position.x = -3 + tr; cam(cm, [[0, [-3, 1.04, .36]], [1, [-3, 1.02, .3]]], [-3, 1.0, 0], k); return { vig: .8, exposure: .85, tint: '#E0E6FF' }; }; }),
  // A12 — "dia um, seis da manhã": card DIA 1 (tela); quarto escuro azulado, celular na mesinha marcando 06:00.
  cena(T(0, 'dia', 3), T(0, 'Guilherme', 2), { fov: 34 }, (c) => { const Q = quartoDia1(c); Q.cel.tela('alarme'); brucos(Q.g, 0, 0);
    return (t, k, cm) => { brucos(Q.g, t, 0); rosto(Q.g, null, t, 'sono', { blink: 1 }); cam(cm, [[0, [-1.8, 1.4, 1.0]], [1, [-1.78, 1.3, -.1]]], [[0, [-2.4, .5, -.9]], [1, [-1.97, .57, -1.27]]], easeIO(k)); return { ...FRIO, exposure: .82 }; }; }),
  // A13 — "o Guilherme, dezessete anos, acorda com o despertador gritando": de bruços, o celular tocando, a mão sai da coberta.
  cena(T(0, 'Guilherme', 2), T(1, 0), { fov: 38 }, (c) => { const Q = quartoDia1(c);
    return (t, k, cm) => { const a = smooth(clamp((t - T(0, 'resmunga')) / .8)); brucos(Q.g, t, a); rosto(Q.g, null, t, 'sono', { blink: 1 }); Q.cel.tela('alarme', Math.abs(Math.sin(t * 8))); const s = Math.sin(t * 50) * .004; Q.cel.position.x = -1.97 + s;
      cam(cm, [[0, [-1.8, 1.5, 1.5]], [1, [-1.85, 1.3, 1.1]]], [-2.4, .6, -.7], easeIO(k)); return { ...FRIO, exposure: .9 }; }; }),
  // A14 — GUILHERME: "Cala a boca" — só a mão saindo da coberta, apontando pro celular.
  cena(T(1, 0), T(2, 'calou') + .1, { fov: 30 }, (c) => { const Q = quartoDia1(c);
    return (t, k, cm) => { brucos(Q.g, t, 1); rosto(Q.g, 'g', t, 'bravo', { blink: 1 }); Q.cel.tela('alarme', Math.abs(Math.sin(t * 8))); Q.cel.position.x = -1.97 + Math.sin(t * 50) * .004;
      cam(cm, [[0, [-1.78, 1.05, -.45]], [1, [-1.8, .98, -.62]]], [-2.05, .6, -1.25], easeIO(k)); return { ...FRIO }; }; }),

  // B1 — "E o despertador calou": um anel dourado fraquinho sai do celular; o som corta no meio da nota.
  cena(T(2, 'calou') + .1, T(2, 'desligou'), { fov: 28 }, (c) => { const Q = quartoDia1(c); const O = ondaOuro(c, [-1.97, .59, -1.27], { r: .9, dur: .8, y0: -.08 }); const t0 = T(2, 'calou');
    return (t, k, cm) => { brucos(Q.g, t, 1); rosto(Q.g, null, t, 'sono', { blink: 1 }); Q.cel.tela(t < t0 + .15 ? 'alarme' : 'mudo'); O(t - t0, cm); Q.g.ouro(0, smooth(clamp(1 - (t - t0) / .5)) * .6);
      cam(cm, [[0, [-1.8, .95, -.55]], [1, [-1.82, .9, -.7]]], [-1.97, .59, -1.27], k); return { ...FRIO, bloom: .3, bloomT: .88, exposure: .78 }; }; }),
  // B2 — "não desligou, não acabou a bateria": close na tela: alarme aberto, bateria 87%, ícone de som piscando, mudo.
  cena(T(2, 'desligou'), T(2, 'como'), { fov: 20 }, (c) => { const Q = quartoDia1(c);
    return (t, k, cm) => { brucos(Q.g, t, 1); Q.cel.tela('mudo', Math.abs(Math.sin(t * 5))); cam(cm, [[0, [-1.9, .95, -.9]], [1, [-1.92, .88, -.98]]], [-1.97, .57, -1.27], k); return { ...FRIO }; }; }),
  // B3 — "como se tivesse obedecido": o celular dá uma "piscadinha" na tela (cachorro obediente).
  cena(T(2, 'como'), T(2, 'Guilherme'), { fov: 22 }, (c) => { const Q = quartoDia1(c); const t0 = T(2, 'obedecido');
    return (t, k, cm) => { brucos(Q.g, t, 1); const pisca = t > t0 && t < t0 + .25; Q.cel.tela(pisca ? 'foto' : 'mudo'); Q.cel.rotation.z = .3 + (pisca ? Math.sin((t - t0) * 25) * .05 : 0); Q.cel.lanterna(pisca ? .5 : 0);
      cam(cm, [[0, [-1.88, .9, -.92]], [1, [-1.9, .86, -1.0]]], [-1.97, .57, -1.27], k); return { ...FRIO }; }; }),
  // B4 — "o Guilherme ficou olhando pro celular sem entender": levanta a cabeça devagar, cabelo amassado.
  cena(T(2, 'Guilherme'), T(2, 'levantou'), { fov: 32 }, (c) => { const Q = quartoDia1(c);
    return (t, k, cm) => { brucos(Q.g, t, .3); Q.g.pose(soma({ shR: [45, 20], elR: 60, shL: [10, 10], elL: 40 }, { headX: lerp(-10, -45, smooth(k * 1.5)) })); rosto(Q.g, null, t, 'desconfiado', { look: [.5, .2] }); Q.cel.tela('mudo');
      const h = cabeca(Q.g, .1); cam(cm, [[0, [-2.35, h[1] + .75, .75]], [1, [-2.4, h[1] + .6, .45]]], h, easeIO(k)); return { ...FRIO }; }; }),
  // B5 — "levantou, foi calçar o tênis": sentado na beira da cama, enfia o pé e para.
  cena(T(2, 'levantou'), T(2, 'sentiu'), { fov: 36 }, (c) => { const Q = quartoDia1(c); const g = Q.g;
    const ten = tenisBranco(); ten.rotation.y = -Math.PI / 2; c.add(ten);
    return (t, k, cm) => { g.root.rotation.set(0, 0, 0); sentar(g, -2.82, -.35, -Math.PI / 2, .5); const q = smooth(clamp(k * 1.3)); g.pose(soma(SENTA, { knR: lerp(85, 55, q), hipR: [lerp(85, 70, q), 5], lean: 26, shL: [55, 10], elL: 25, shR: [62, -5], elR: 25, headX: 26 }));
      rosto(g, null, t, 'sono', { look: [0, -.7] }); ten.position.set(-3.5 - q * .05, 0, -.5);
      cam(cm, [[0, [-3.92, 1.25, 1.45]], [1, [-3.88, 1.1, 1.15]]], [-3.05, .72, -.4], easeIO(k)); return { ...FRIO, exposure: .95 }; }; }),
  // B6 — "e sentiu um papel dentro": close no rosto estranhando.
  cena(T(2, 'sentiu'), T(2, 'dobrado'), { fov: 30 }, (c) => { const Q = quartoDia1(c); const g = Q.g;
    return (t, k, cm) => { g.root.rotation.set(0, 0, 0); sentar(g, -2.82, -.35, -Math.PI / 2, .5); g.pose(soma(SENTA, { knR: 55, hipR: [70, 5], lean: 18, shL: [50, 10], elL: 30, shR: [55, -5], elR: 30, headX: 18 })); rosto(g, null, t, 'desconfiado', { look: [0, -.6], brow: .3 });
      const h = cabeca(g, .15); cam(cm, [[0, [h[0] - .75, h[1] + .05, h[2] + .9]], [1, [h[0] - .7, h[1] + .02, h[2] + .75]]], h, easeIO(k)); return { ...FRIO }; }; }),
  // B7 — "dobrado em quatro, com a letra dele": tira o tênis, vira, o papel cai no chão dobrado em 4.
  cena(T(2, 'dobrado'), T(2, 'mesma'), { fov: 30 }, (c) => { const Q = quartoDia1(c); const g = Q.g; const b = bilhete(TXT1, { dobrado: true }); b.scale.setScalar(.7); c.add(b); const t0 = T(2, 'dobrado') + .3;
    return (t, k, cm) => { const q = clamp((t - t0) / .5); const y = lerp(.45, .01, q * q); b.position.set(-3.45, y, -.05); b.rotation.set(-Math.PI / 2 + (1 - q) * 1.4, 0, q * 2); g.root.rotation.set(0, 0, 0); sentar(g, -2.82, -.35, -Math.PI / 2, .5); g.pose(soma(SENTA, { knR: 55, hipR: [70, 5], lean: 24, shL: [40, 10], elL: 30, shR: [40, -5], elR: 30, headX: 30 })); rosto(g, null, t, 'desconfiado', { look: [0, -.8] });
      cam(cm, [[0, [-3.95, .8, .7]], [1, [-3.9, .65, .55]]], [-3.3, .2, -.2], k); return { ...FRIO, focus: .7, range: .3 }; }; }),
  // B8 — "a mesma letra torta da prova de matemática": FLASH DE MEMÓRIA, prova nota 4 ao lado do bilhete: letra idêntica.
  tela2D(T(2, 'mesma'), T(2, 'salve'), (x, w, h, t, k, u) => { x.fillStyle = '#F4EEDC'; x.fillRect(0, 0, w, h); const lado = (img, cx, rot) => { x.save(); x.translate(cx, h * .52); x.rotate(rot); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 24; x.drawImage(img, -w * .2, -h * .3, w * .4, h * .6); x.restore(); };
    if (!PT) { PT = papelTex('Questão 3:\nx = 4', { size: 60 }).image; PB = papelTex(TXT1, { size: 70 }).image; } lado(PT, w * .28, -.05); lado(PB, w * .72, .04);
    x.strokeStyle = '#D02A2A'; x.lineWidth = 6; x.beginPath(); x.arc(w * .4, h * .3, 40, 0, 7); x.stroke(); x.fillStyle = '#D02A2A'; x.font = '700 64px Caveat'; x.textAlign = 'center'; x.fillText('4', w * .4, h * .3 + 22);
    const v = 1 - Math.min(1, u * 3); x.fillStyle = `rgba(255,255,255,${.7 * v})`; x.fillRect(0, 0, w, h); }, { fx: { ...MEMO, bloom: .25, bloomT: .9, exposure: .95 }, zoom: .05 }),
  // B9 — "não salve ela": o bilhete de novo, maior.
  cena(T(2, 'salve'), T(3, 0), { fov: 22, bg: '#0E0E12' }, (c) => { const Q = quartoDia1(c); Q.g.root.visible = false; const b = bilhete(TXT1, { size: 76 }); b.position.set(-3, 1.0, 0); c.add(b);
    return (t, k, cm) => { b.position.x = -3 + .002 * Math.sin(t * 31); cam(cm, [[0, [-3, 1.0, .3]], [1, [-3, 1.0, .24]]], [-3, 1.0, 0], k); return { vig: .85, exposure: .85, tint: '#E0E6FF' }; }; }),
  // B10 — GUILHERME: "Que porcaria é essa?" — segurando o bilhete contra a luz da janela, sobrancelha franzida.
  cena(T(3, 0), T(4, 0), { fov: 32 }, (c) => { const Q = quartoDia1(c); const g = Q.g; const b = bilhete(TXT1); c.add(b); Q.C.luzes.LQ.intensity = 1.2;
    return (t, k, cm) => { g.root.rotation.set(0, 0, 0); g.sombra.visible = true; g.place(-3.45, -.4, 0, Math.PI + .25); fala(g, 'g', t, 'desconfiado', { shR: [130, 5], elR: 40, shL: [20, 10], elL: 30, headX: -14 }, .3, { look: [0, .5], brow: .4 });
      naMao(b, g, 'R', [0, -.1, .03], false); b.rotation.set(0, Math.PI - .2, 0); const h = cabeca(g, .1); cam(cm, [[0, [-3.78, h[1] - .08, -1.25]], [1, [-3.74, h[1] - .06, -1.15]]], [h[0] + .05, h[1] + .02, h[2]], easeIO(k)); return { bloom: .35, bloomT: .85, exposure: .95 }; }; }),
];
let PT = null, PB = null;
const SENTA = { hipL: [85, 5], hipR: [85, 5], knL: 85, knR: 85 };
