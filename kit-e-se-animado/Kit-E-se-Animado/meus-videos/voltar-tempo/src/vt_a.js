// BLOCO 1 — abertura + museu + o toque + o bolo (falas 0 a 5).
import { T, THREE, cena, cam, ator, rosto, fala, soma, vivo, vivoS, andar, clamp, lerp, easeIO, easeOut, smooth, cabeca, tremor, G, camK, cam2, rp,
  MUSEU, ESCURO, CASA, LEMBRA, NOITE, fixo, traj, chacoalha, sprite, zumbido, jato, deitado, emPe } from './vt_comum.js';
import { alcanca, palma } from './ik.js';
import { salaPedra, salaTitan, fachada, onibusEscolar } from './vt_museu.js';
import { PEDRA_PT } from './vt_pedra.js';
import { era } from './vt_eras.js';
import { casaVT, bolo16 } from './vt_casa.js';
import { GUI, GUI_MOCHILA, GUI_PIJAMA, GUIA, TIAGO, ALUNO, MAE_2025 } from './vt_elenco.js';

const Y0 = .92;                                   // base da pedra (topo do pedestal)
const W = (p) => [p[0], p[1] + Y0, p[2]];         // ponto da pedra → mundo
export const PE = W(PEDRA_PT.pegada), RASGO = W(PEDRA_PT.rasgo), LETRAS = W(PEDRA_PT.letras);

/** Turma em volta da caixa (de frente para a pedra). Devolve a lista. */
export function turma(c, n = 7, o = {}) { const L = []; const pos = [[-1.25, 1.35], [-.7, 1.55], [-.15, 1.75], [.95, 1.7], [1.5, 1.35], [-1.6, 2.1], [.4, 2.35], [1.2, 2.3], [-.8, 2.45]];
  for (let i = 0; i < n; i++) { const [x, z] = pos[i]; const a = ator(c, ALUNO(i + (o.seed || 0)), x, z, Math.atan2(-x, -z) + Math.PI); a.root.rotation.y = Math.atan2(-x, -z); L.push(a); } return L; }
/** Atores olham pra pedra respirando; ri: 0..1 risada. */
function vivos(L, t, o = {}) { L.forEach((a, i) => { a.pose(soma(i % 3 === 0 ? G.maosBolso : i % 3 === 1 ? G.bracoCruzado : {}, vivo(t, i, .8), o.ri ? { bob: Math.abs(Math.sin(t * 9 + i)) * .012 * o.ri, headX: -6 * o.ri } : {})); rosto(a, null, t, o.ri ? 'rindo' : i % 2 ? 'curioso' : 'neutro', { look: [0, -.35], mouth: o.ri ? { open: .5 + .3 * Math.abs(Math.sin(t * 9 + i)) } : undefined }); }); }

/** O Guilherme AGACHADO atrás da caixa, mão direita entrando pela fresta (11 cm embaixo do vidro de trás) até a pegada.
 *  q: 0 fora → .35 na fresta → .6 subindo na folga → 1 encostado na marca. */
export function toqueGui(c, def = GUI_MOCHILA) {
  const g = ator(c, def, -.1, -.53, Math.PI / 2); const deg = new THREE.Mesh(new THREE.BoxGeometry(.5, .2, .3), new THREE.MeshStandardMaterial({ color: '#7A5A3A', roughness: .8 })); deg.position.set(.02, .1, -.48); c.add(deg); const caminho = [[0, [-.12, .76, -.36]], [.35, [-.09, .975, -.2]], [.6, [-.09, 1.13, -.17]], [.85, [-.088, 1.14, -.09]], [1, [-.087, 1.112, -.07]]];
  const P = (q) => { for (let i = 1; i < caminho.length; i++) if (q <= caminho[i][0]) { const [a, A] = caminho[i - 1], [b, B] = caminho[i]; const f = smooth((q - a) / (b - a)); return A.map((v, j) => v + (B[j] - v) * f); } return caminho.at(-1)[1]; };
  return { g, pose(q, t, o = {}) { const base = soma({ lean: 8, bob: -.04, hipL: [14, 4], hipR: [14, 4], knL: 16, knR: 16, headX: 14, headY: -55, shL: [4, 8], elL: 12 }, vivoS(t, 3, .3)); g.place(-.1, -.53, .2, Math.PI / 2); alcanca(g, 'R', P(q), base, { cot: 30 }); rosto(g, null, t, o.emo || 'tenso', { look: [0, -.5], ...o.rosto }); } };
}
/** Luz azulada subindo pelo braço até a cabeça (k 0..1). */
function veias(c) { const S = []; for (let i = 0; i < 14; i++) { const s = sprite('#8ACBFF', .05, 0); c.add(s); S.push(s); } const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3();
  return (g, k) => { palma(g, 'R', A); g.arms.R.el.getWorldPosition(B); g.arms.R.sh.getWorldPosition(C); g.headG.getWorldPosition(D); D.y += .15; const pts = [A, B, C, D];
    S.forEach((s, i) => { const f = k * 1.25 - i * .03; if (f <= 0 || f > 1.15) { s.visible = false; return; } s.visible = true; const ff = Math.min(1, f) * 3, j = Math.min(2, Math.floor(ff)), r = ff - j; s.position.lerpVectors(pts[j], pts[j + 1], r); s.material.opacity = .9 * (1 - Math.max(0, f - 1) / .15); s.scale.setScalar(.06 - i * .002); }); }; }
/** Pelos do antebraço direito arrepiando (cilindrinhos presos no cotovelo). */
function pelos(g) { const L = []; for (let i = 0; i < 46; i++) { const a = (i * 2.4) % (Math.PI * 2), y = -.03 - (i % 9) * .016; const p = new THREE.Mesh(new THREE.CylinderGeometry(.0009, .0004, .012, 3), new THREE.MeshBasicMaterial({ color: '#2A1A10' }));
  const h = new THREE.Group(); h.position.set(Math.cos(a) * .046, y, Math.sin(a) * .046); h.lookAt(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(2).add(h.position)); h.add(p); p.rotation.x = Math.PI / 2; p.position.z = .005; g.arms.R.el.add(h); L.push(h); }
  return (k) => L.forEach((h, i) => { h.children[0].rotation.x = Math.PI / 2 * (1 - k) + (Math.PI / 2 - .05) * 0 + (1 - k) * 0 + (k ? -1 : 0) * 0; h.children[0].rotation.y = (1 - k) * 1.35; }); }

// ---------------------------------------------------------------- ônibus chegando em Peirópolis
function chegada(c) { const F = fachada(c); const o = onibusEscolar(); c.add(o); return { F, o }; }

export const ATO_A = [
  // A1 — preto, zumbido; a lanterna acende de cima e ilumina a pedra na caixa de vidro (sala escura)
  cena(0, T(0, 'sessenta'), { fov: 32, bg: '#000' }, (c) => { const S = salaPedra(c, { escuro: true }); const Z = zumbido(c, [PE[0], PE[1] + .02, PE[2]], { r: .1, R: .5 });
    return (t, k, cm, u) => { S.anima(t); const a = smooth(clamp((u - .5) / .6)); S.lanterna.intensity = 26 * a * (a < 1 ? .7 + .3 * Math.sin(u * 40) : 1); Z(u, .35 * a);
      traj(cm, [1.5, 2.3, 2.7], [.9, 1.75, 1.6], [0, 1.0, 0], [0, 1.05, 0], easeIO(k)); return { ...ESCURO, exposure: lerp(.02, 1, a), focus: 2.2 - k * .4, range: 1.2 }; }; }),
  // A2 — "sessenta e sete milhões de anos": plaquinha em close
  cena(T(0, 'sessenta'), T(0, 'com uma marca'), { fov: 26, bg: '#000' }, (c) => { const S = salaPedra(c, { escuro: true }); S.lanterna.intensity = 26; S.lanterna.position.set(0, 1.6, 1.2); S.lanterna.target.position.set(0, .72, .4);
    return (t, k, cm) => { S.anima(t); traj(cm, [-.32, .92, 1.05], [.22, .88, .95], [0, .72, .4], [0, .72, .4], easeIO(k)); return { ...ESCURO, focus: .65, range: .25 }; }; }),
  // A3 — "uma marca que nenhum cientista consegue explicar": travelling lento sobre o topo da pedra (marca ainda de lado)
  cena(T(0, 'com uma marca'), T(0, 'formato'), { fov: 30, bg: '#000' }, (c) => { const S = salaPedra(c, { escuro: true });
    return (t, k, cm) => { S.anima(t); traj(cm, [.75, 1.4, .7], [.35, 1.45, .62], [.2, 1.07, 0], [-.05, 1.07, 0], easeIO(k)); return { ...ESCURO, focus: .9, range: .4 }; }; }),
  // A4 — "o formato exato do solado de um tênis": a câmera desce devagar na marca
  cena(T(0, 'formato'), T(0, 'com listra'), { fov: 30, bg: '#000' }, (c) => { const S = salaPedra(c, { escuro: true });
    return (t, k, cm) => { S.anima(t); traj(cm, [PE[0], 1.95, .5], [PE[0], 1.62, .2], [PE[0], PE[1], 0], [PE[0], PE[1], -.01], easeIO(k)); S.T.redesenha({ brilhoPe: .25 * smooth(k), partePe: 'tudo' }); return { ...ESCURO, focus: .6, range: .5, blur: 6 }; }; }),
  // A5/A6/A7 — "com listra", "com desenho", "com um rasgo do lado": cada parte brilha
  ...[['com listra', 'com desenho', 'listra'], ['com desenho', 'com um rasgo', 'desenho'], ['com um rasgo', 'e bem do lado', 'rasgo']].map(([a, b, parte], i) =>
    cena(T(0, a), T(0, b), { fov: 28, bg: '#000' }, (c) => { const S = salaPedra(c, { escuro: true }); const alvo = parte === 'rasgo' ? RASGO : PE;
      return (t, k, cm, u) => { S.anima(t); const z = parte === 'rasgo' ? .36 : .52; traj(cm, [alvo[0] + .02, alvo[1] + z, alvo[2] + .16], [alvo[0], alvo[1] + z * .85, alvo[2] + .12], alvo, alvo, easeIO(k));
        S.T.redesenha({ brilhoPe: (.4 + .6 * smooth(clamp(u / .35))) * (.85 + .15 * Math.sin(u * 9)), partePe: parte }); return { ...ESCURO, focus: z, range: .25, blur: 8, bloom: .55, bloomT: .78 }; }; })),
  // A8 — "e bem do lado dela, uns riscos que parecem formar uma palavra": desliza pros riscos (DESFOCADOS)
  cena(T(0, 'e bem do lado'), T(0, 'o guilherme'), { fov: 28, bg: '#000' }, (c) => { const S = salaPedra(c, { escuro: true });
    return (t, k, cm) => { S.anima(t); traj(cm, [PE[0], PE[1] + .5, .16], [LETRAS[0], LETRAS[1] + .42, .2], PE, LETRAS, easeIO(clamp(k * 1.4))); S.T.redesenha({ borrado: 22 }); return { ...ESCURO, focus: .15, range: .08, blur: 14 }; }; }),
  // A9 — "o Guilherme encostou a mão nessa pedra numa excursão da escola": a mão entra no quadro e toca a marca, zumbido
  cena(T(0, 'o guilherme'), T(0, 'voltou no tempo'), { fov: 30, bg: '#000' }, (c) => { const S = salaPedra(c); S.holofote.L.intensity = 16; const G1 = toqueGui(c); const Z = zumbido(c, [PE[0], PE[1] + .01, PE[2]], { r: .08, R: .6, vel: 1.3 });
    const tt = T(0, 'mão') + .2;
    return (t, k, cm, u) => { S.anima(t); const q = clamp((t - T(0, 'o guilherme')) / Math.max(.8, tt + .9 - T(0, 'o guilherme'))); G1.pose(.45 + .55 * smooth(q), t); const z = clamp((t - tt - .6) / .3); Z(u, z);
      fixo(cm, [PE[0] + .45, PE[1] + .3, .62], [PE[0] - .03, PE[1] + .02, -.08]); if (z > 0) chacoalha(cm, .004 * z, t, 17); return { ...MUSEU, vig: .65, focus: .75, range: .3, blur: 10 }; }; }),
  // A10 — "ele voltou no tempo pela primeira vez": túnel de luz (o SALTO)
  cena(T(0, 'voltou no tempo'), T(0, 'e a cada noite'), { fov: 60, bg: '#02030A' }, (c) => tunel(c, 1)),
  // A11 — "e a cada noite depois disso, ele ia voltar o dobro": dia e noite girando no céu sobre o mesmo lugar (Peirópolis), cada vez mais rápido
  cena(T(0, 'e a cada noite'), T(0, 'e no final'), { fov: 50, bg: '#0A0E20' }, (c) => { const E = era(c, '1514', { seed: 3, livre: [[0, 0, 10]] }); const sol = sprite('#FFF2C0', 30, 1); c.add(sol); const lua = sprite('#DDE6FF', 14, .9); c.add(lua);
    return (t, k, cm, u) => { const v = u * (1.2 + u * 1.4); const a = v * 1.6; sol.position.set(Math.cos(a) * 180, Math.sin(a) * 120, -150); lua.position.set(-Math.cos(a) * 180, -Math.sin(a) * 120, -150); const dia = clamp(Math.sin(a) * 2 + .5);
      c.background = new THREE.Color().lerpColors(new THREE.Color('#0A0E20'), new THREE.Color('#8CC0EC'), dia); fixo(cm, [0, 1.6, 12], [0, 5, -30]); return { exposure: .35 + .7 * dia, sat: .9, vig: .6, bloom: .6 }; }; }),
  // A12 — "e no final dessa conta, tinha um dia em que não ia mais existir ar": planeta sem ar, céu marrom (por trás da tela vermelha)
  cena(T(0, 'e no final'), T(0, 'dia zero'), { fov: 44, bg: '#2A1408' }, (c) => { era(c, 'semAr', { seed: 5 });
    return (t, k, cm) => { traj(cm, [0, 2.2, 14], [0, 1.6, 9], [0, 2, -20], [0, 1.6, -20], k); return { tint: '#FFB080', sat: .8, vig: .9, exposure: .8 }; }; }),
  // A13 — "dia zero, o Guilherme, dezessete anos, desce do ônibus da escola em Peirópolis": o ônibus amarelo parando na estradinha de terra + placa
  cena(T(0, 'dia zero'), T(0, 'um bairro'), { fov: 40 }, (c) => { const { F, o } = chegada(c); const t0 = T(0, 'dia zero');
    return (t, k, cm, u) => { const q = clamp(u / 2.2); const z = lerp(-20, 3.5, 1 - (1 - q) * (1 - q)); o.position.set(1.6, 0, z); o.rotation.y = 0; o.rotation.x = q < 1 ? 0 : Math.sin(clamp((u - 2.2) / .5) * Math.PI) * -.012;
      fixo(cm, [6.2, 1.5, 16], [2.5, 1.7, 4]); return { sat: 1.15 }; }; }),
  // A14 — "um bairro rural de Uberaba": o Guilherme (mochila preta) descendo do ônibus com a turma
  cena(T(0, 'um bairro'), T(0, 'dinossauro'), { fov: 36 }, (c) => { const { F, o } = chegada(c); o.position.set(1.6, 0, 3.5); const g = ator(c, GUI_MOCHILA, 2.9, 7.9, Math.PI / 2); const A = [0, 1, 2].map((i) => ator(c, ALUNO(i), 2.9, 7.9, Math.PI / 2)); const ti = ator(c, TIAGO, 4.2, 7.0, -2.4);
    return (t, k, cm, u) => { const sai = (a, d) => { const q = clamp((u - d) / 1.6); a.place(lerp(2.9, 5.2, q), lerp(7.9, 8.3, q), q < .15 ? (.15 - q) * 2.2 : 0, Math.PI / 2); a.pose(andar(u - d, { amp: .9 })); a.root.visible = u > d; };
      sai(g, .2); A.forEach((a, i) => { sai(a, 1.2 + i * .9); rosto(a, null, t, 'feliz'); }); rosto(g, null, t, 'curioso', { look: [.3, .2] }); ti.pose(soma(G.aceno, vivo(t, 2))); rosto(ti, null, t, 'rindo');
      fixo(cm, [8.2, 1.55, 11.8], [3.6, 1.35, 7.6]); return { sat: 1.12 }; }; }),
  // A15 — "dinossauro": a fachada do museu com o esqueleto (réplica) na entrada
  cena(T(0, 'dinossauro'), T(0, 'ali já foram'), { fov: 38 }, (c) => { const { F, o } = chegada(c); o.position.set(1.6, 0, 30); const L = [0, 1, 2, 3].map((i) => ator(c, ALUNO(i + 2), -1.5 + i * .7, 6 - i * .3, -Math.PI / 2 - .3));
    return (t, k, cm) => { L.forEach((a, i) => { a.pose(soma(G.maosBolso, vivo(t, i))); rosto(a, null, t, 'surpreso', { look: [-.4, .4] }); }); traj(cm, [2.5, 1.2, 9], [1.8, 1.6, 8], [-6.5, 2.6, 3], [-6.5, 3.2, 3], easeIO(k)); return { sat: 1.15, bloom: .5 }; }; }),
  // A16 — "fósseis de bichos que viveram há mais de setenta milhões de anos": o esqueleto de perto, contra o céu
  cena(T(0, 'ali já foram'), T(0, 'inclusive'), { fov: 36 }, (c) => { const { F, o } = chegada(c); o.position.set(1.6, 0, 30);
    return (t, k, cm) => { traj(cm, [-2.4, .9, 5.5], [-3.1, 1.1, 5.0], [-7, 3.6, 2.6], [-7.5, 3.2, 2.4], easeIO(k)); return { sat: 1.15, bloom: .5, focus: 5, range: 4 }; }; }),
  // A17 — "inclusive um titanossauro gigante que ganhou o nome da cidade, o Uberabatitan": vitrine de ossos + close na PLAQUINHA (plantar)
  cena(T(0, 'inclusive'), T(0, 'uberabatitan'), { fov: 40 }, (c) => { const S = salaTitan(c); const L = [0, 1, 2, 3, 4].map((i) => ator(c, ALUNO(i), -2 + i * .9, .2 + (i % 2) * .4, Math.PI)); const g = ator(c, GUI_MOCHILA, .9, .5, Math.PI);
    return (t, k, cm) => { [...L, g].forEach((a, i) => { a.pose(soma(i % 2 ? G.maosBolso : {}, vivo(t, i))); rosto(a, null, t, 'curioso', { look: [0, -.3] }); }); traj(cm, [-.5, 2.2, 4.6], [.6, 1.7, 3.2], [0, 1, -2.4], [.7, .8, -2.4], easeIO(k)); return { sat: 1.05 }; }; }),
  cena(T(0, 'uberabatitan'), T(0, 'na última sala'), { fov: 28 }, (c) => { const S = salaTitan(c); const p = S.pqPos;
    return (t, k, cm) => { traj(cm, [p.x + .05, p.y + .34, p.z + .78], [p.x, p.y + .3, p.z + .62], [p.x, p.y, p.z], [p.x, p.y, p.z], easeIO(k)); return { focus: .7, range: .2, sat: 1.05 }; }; }),
  // A18 — "na última sala do museu": a porta da última sala, luz mais baixa, a turma entrando
  cena(T(0, 'na última sala'), T(0, 'tinha uma peça'), { fov: 40 }, (c) => { const S = salaPedra(c); const L = [0, 1, 2, 3, 4].map((i) => ator(c, ALUNO(i), -6, 2.2, Math.PI / 2)); const g = ator(c, GUI_MOCHILA, -6, 2.2, Math.PI / 2);
    return (t, k, cm, u) => { S.anima(t); [g, ...L].forEach((a, i) => { const q = clamp((u - i * .35) / 2.6); a.place(lerp(-5.6, -2.4 + (i % 3) * .3, q), 2.2 + ((i % 2) - .5) * .7, 0, Math.PI / 2 - .3); a.pose(q < 1 ? andar(u + i, { amp: .8 }) : vivo(t, i)); a.root.visible = u > i * .35; rosto(a, null, t, 'curioso', { look: [.3, 0] }); });
      fixo(cm, [1.8, 1.7, 3.6], [-3.4, 1.2, 1.6]); return { ...MUSEU, exposure: .9 }; }; }),
  // A19 — "tinha uma peça nova, uma rocha cinza dentro de uma caixa de vidro"
  cena(T(0, 'tinha uma peça'), T(0, 'e todo mundo'), { fov: 34 }, (c) => { const S = salaPedra(c);
    return (t, k, cm) => { S.anima(t); traj(cm, [1.3, 1.55, 1.6], [.55, 1.45, 1.05], [0, 1.1, 0], [0, 1.08, 0], easeIO(k)); return { ...MUSEU, focus: 1.6, range: .8 }; }; }),
  // A20 — "e todo mundo da excursão parou na frente dela": a turma se juntando na frente da caixa
  cena(T(0, 'e todo mundo'), T(1, 0), { fov: 38 }, (c) => { const S = salaPedra(c); const L = turma(c, 7); const g = ator(c, GUI_MOCHILA, .45, 1.0, Math.PI); const ti = ator(c, TIAGO, 1.0, 1.25, Math.PI - .3); const gu = ator(c, GUIA, -.95, .55, .9);
    return (t, k, cm, u) => { S.anima(t); L.forEach((a, i) => { const q = smooth(clamp((u - i * .15) / 1.2)); const p = a._p || (a._p = [a.root.position.x, a.root.position.z]); a.place(p[0] * (1 + .5 * (1 - q)), p[1] + 1.4 * (1 - q), 0, a.root.rotation.y); a.pose(q < 1 ? andar(u + i, { amp: .7 }) : vivo(t, i)); rosto(a, null, t, 'curioso', { look: [0, -.4] }); });
      g.pose(vivo(t, 1)); rosto(g, null, t, 'curioso', { look: [0, -.5] }); ti.pose(vivo(t, 2)); rosto(ti, null, t, 'feliz', { look: [0, -.4] }); gu.pose(soma(G.maosFrente, { shR: [40, 8], elR: 70, shL: [40, 8], elL: 70 }, vivo(t, 4))); rosto(gu, null, t, 'feliz');
      traj(cm, [-.4, 2.6, -2.2], [.2, 2.4, -2.0], [.2, 1.1, 1.2], [.2, 1.0, 1.2], easeIO(k)); return { ...MUSEU }; }; }),
  // ---------------------------------------------------------------- GUIA (fala 1)
  // B1 — guia apontando com a caneta da prancheta pra marca
  cena(T(1, 0), T(1, 'parece'), { fov: 34 }, (c) => { const S = salaPedra(c); const L = turma(c, 6); const g = ator(c, GUI_MOCHILA, .45, 1.0, Math.PI); const ti = ator(c, TIAGO, 1.0, 1.25, Math.PI - .3); const gu = ator(c, GUIA, -.75, .5, .9);
    return (t, k, cm) => { S.anima(t); vivos([...L, g, ti], t); alcanca(gu, 'R', [PE[0] - .05, PE[1] + .12, .12], soma(fala ? {} : {}, { shL: [40, 10], elL: 85 }), { cot: 40 }); rosto(gu, 's', t, 'feliz', { look: [.4, -.3] });
      cam2(cm, gu, g, k, { d: [3.1, 2.7], a: [20, 30] }); return { ...MUSEU }; }; }),
  // B2 — "parece um tênis, né?": os alunos rindo
  cena(T(1, 'parece'), T(1, 'os pesquisadores'), { fov: 36 }, (c) => { const S = salaPedra(c); const L = turma(c, 7, { seed: 2 }); const g = ator(c, GUI_MOCHILA, .45, 1.0, Math.PI); const ti = ator(c, TIAGO, 1.0, 1.25, Math.PI - .3);
    return (t, k, cm) => { S.anima(t); vivos(L, t, { ri: 1 }); g.pose(vivo(t, 1)); rosto(g, null, t, 'curioso', { look: [0, -.5] }); ti.pose(soma(G.maosBolso, { bob: Math.abs(Math.sin(t * 9)) * .012 })); rosto(ti, null, t, 'rindo');
      traj(cm, [.2, 1.65, -.9], [.1, 1.6, -.75], [.2, 1.45, 1.6], [.2, 1.45, 1.6], easeIO(k)); return { ...MUSEU, focus: 2.2, range: 1 }; }; }),
  // B3 — "coincidência, erosão": gesto de "nada demais"
  cena(T(1, 'os pesquisadores'), T(1, 'e esses riscos'), { fov: 34 }, (c) => { const S = salaPedra(c); const gu = ator(c, GUIA, -.75, .5, .2); const L = [ator(c, ALUNO(3), .95, 1.7, Math.PI + .3), ator(c, ALUNO(4), 1.5, 1.35, Math.PI + .6)];
    return (t, k, cm) => { S.anima(t); vivos(L, t); fala(gu, 's', t, 'feliz', soma({ shL: [40, 10], elL: 85 }, { shR: [40 + Math.sin(t * 6) * 10, 40], elR: 60 + Math.sin(t * 6) * 15, headZ: 8 })); const h = cabeca(gu, .1); traj(cm, [-1.3, 1.55, 2.25], [-1.2, 1.52, 2.0], h, h, easeIO(k)); return { ...MUSEU }; }; }),
  // B4 — "e esses riscos do lado parecem uma palavra": o dedo passa por cima dos riscos; o foco fica no ROSTO dela (riscos borrados)
  cena(T(1, 'e esses riscos'), T(1, 'faz cada'), { fov: 34 }, (c) => { const S = salaPedra(c); const gu = ator(c, GUIA, -.2, .62, .35);
    return (t, k, cm) => { S.anima(t); S.T.redesenha({ borrado: 22 }); const x = lerp(LETRAS[0] - .1, LETRAS[0] + .12, smooth(k)); alcanca(gu, 'R', [x, 1.45, LETRAS[2] + .02], { shL: [40, 10], elL: 85 }, { cot: 30 }); rosto(gu, 's', t, 'feliz', { look: [.3, -.3] });
      const h = cabeca(gu, .2); fixo(cm, [LETRAS[0] + .55, 1.32, .95], [h[0] * .5 + LETRAS[0] * .5, 1.3, h[2] * .5]); return { ...MUSEU, focus: Math.hypot(LETRAS[0] + .55 - h[0], 1.32 - h[1], .95 - h[2]), range: .5, blur: 0 }; }; }),
  // C2 — tela dividida: rasgo na pedra | rasgo no tênis DIREITO dele (mesmo formato, mesmo lugar)
  cena(T(1, 'faz cada'), T(3, 0), { fov: 30 }, (c, st) => { const S = salaPedra(c); const g = ator(c, GUI_MOCHILA, .45, 1.0, Math.PI);
    const D = divisaoTenis(c);
    return (t, k, cm, u) => { S.anima(t); S.T.redesenha({ brilhoPe: .7 + .3 * Math.sin(u * 8), partePe: 'rasgo' }); fixo(cm, [RASGO[0] - .02, RASGO[1] + .34, RASGO[2] + .2], [RASGO[0] + .07, RASGO[1], RASGO[2]]); D(t, k, cm, u); return { ...MUSEU, focus: .4, range: .2, blur: 0 }; }; }),
  // ---------------------------------------------------------------- NARRADOR (fala 3): o arrepio e o toque
  // D1 — "olhou pro próprio pé": close no tênis DIREITO
  cena(T(3, 0), T(3, 'olhou pra pedra'), { fov: 30 }, (c) => { const S = salaPedra(c); const g = ator(c, GUI_MOCHILA, .45, 1.0, Math.PI);
    return (t, k, cm) => { S.anima(t); g.pose(soma(vivo(t, 1), { headX: 30 })); rosto(g, null, t, 'surpreso', { look: [0, -.8] }); const p = new THREE.Vector3(); g.legs.R.an.getWorldPosition(p);
      traj(cm, [p.x + .5, .3, p.z + .16], [p.x + .42, .26, p.z + .12], [p.x, .05, p.z], [p.x, .05, p.z], easeIO(k)); return { ...MUSEU, focus: .48, range: .2 }; }; }),
  // D2 — "olhou pra pedra": close na pedra (rasgo)
  cena(T(3, 'olhou pra pedra'), T(3, 'e sentiu'), { fov: 30 }, (c) => { const S = salaPedra(c);
    return (t, k, cm) => { S.anima(t); traj(cm, [PE[0] + .05, PE[1] + .45, .3], [PE[0], PE[1] + .38, .25], PE, RASGO, easeIO(k)); return { ...MUSEU, focus: .5, range: .2 }; }; }),
  // D3 — "e sentiu um arrepio": macro dos pelos do braço arrepiando
  cena(T(3, 'e sentiu'), T(3, 'o rasgo tava'), { fov: 30  }, (c) => { const S = salaPedra(c); const g = ator(c, GUI_MOCHILA, .45, 1.0, Math.PI); const P = pelos(g);
    return (t, k, cm, u) => { S.anima(t); g.pose(soma({ shR: [8, 12], elR: 70 }, vivoS(t, 1, .3))); rosto(g, null, t, 'surpreso'); P(smooth(clamp((u - .25) / .5))); const a = new THREE.Vector3(); g.arms.R.el.getWorldPosition(a); const h = new THREE.Vector3(); g.hands.R.getWorldPosition(h);
      const m = a.clone().lerp(h, .45); fixo(cm, [m.x + .4, m.y + .12, m.z - .42], [m.x, m.y, m.z]); return { ...MUSEU, focus: .6, range: .14, blur: 14 }; }; }),
  // D4 — "o rasgo tava no mesmo lugar, do mesmo tamanho": ele olha do pé pra pedra
  cena(T(3, 'o rasgo tava'), T(3, 'quando a guia'), { fov: 34 }, (c) => { const S = salaPedra(c); const g = ator(c, GUI_MOCHILA, .45, .95, Math.PI); const L = turma(c, 5);
    return (t, k, cm, u) => { S.anima(t); vivos(L, t); const a = Math.sin(u * 2.2) > 0; g.pose(soma(vivo(t, 1), { headX: a ? 34 : 18 })); rosto(g, null, t, 'tenso', { look: [0, a ? -.9 : -.5] }); camK(cm, g, k, { d: [2.0, 1.8], a: [-70, -58], y: [-.1, -.1] }); return { ...MUSEU, vig: .6 }; }; }),
  // D5 — "quando a guia virou de costas": ela vira pra explicar outra vitrine
  cena(T(3, 'quando a guia'), T(3, 'ele enfiou'), { fov: 36 }, (c) => { const S = salaPedra(c); const gu = ator(c, GUIA, -.75, .5, .9); const L = turma(c, 5); const g = ator(c, GUI_MOCHILA, .45, .95, Math.PI);
    return (t, k, cm, u) => { S.anima(t); vivos(L, t); const q = smooth(clamp(u / 1.1)); gu.place(lerp(-.75, -1.6, q), lerp(.5, -.4, q), 0, lerp(.9, -2.2, q)); gu.pose(q < 1 && q > 0 ? andar(u, { amp: .7 }) : soma(G.apontar, vivo(t, 3))); rosto(gu, 's', t, 'feliz');
      g.pose(vivo(t, 1)); rosto(g, null, t, 'tenso', { look: [-.8, 0] }); fixo(cm, [1.6, 1.6, 2.9], [-.3, 1.2, .2]); return { ...MUSEU }; }; }),
  // D6 — "ele enfiou a mão por trás do vidro": atrás da caixa, a FRESTA bem visível, a mão entra devagar
  cena(T(3, 'ele enfiou'), T(3, 'encostou'), { fov: 32 }, (c) => { const S = salaPedra(c); const G1 = toqueGui(c);
    const fr = sprite('#BFE6FF', .5, .0); fr.position.set(0, .975, -.335); c.add(fr);
    return (t, k, cm, u) => { S.anima(t); G1.pose(smooth(k) * .62, t); fr.material.opacity = .25 * (1 - k); fixo(cm, [-.8, 1.08, -.78], [-.08, .99, -.3]); return { ...MUSEU, focus: .85, range: .4 }; }; }),
  // D7 — "e encostou na marca": os dedos tocam o solado, ZUMBIDO forte
  cena(T(3, 'encostou'), T(3, 'a rocha tava'), { fov: 30 }, (c) => { const S = salaPedra(c); const G1 = toqueGui(c); const Z = zumbido(c, [PE[0], PE[1] + .01, PE[2]], { r: .06, R: .8, vel: 1.6 });
    return (t, k, cm, u) => { S.anima(t); const q = smooth(clamp(u / .7)); G1.pose(.62 + .38 * q, t); Z(u, q); fixo(cm, [PE[0] + .42, PE[1] + .28, .42], [PE[0] - .02, PE[1] + .02, -.1]); chacoalha(cm, .005 * q, t, 19); return { ...MUSEU, focus: .65, range: .25, bloom: .7 }; }; }),
  // D8 — "a rocha tava quente, como se fosse de carne": a marca pulsa uma vez em vermelho sutil
  cena(T(3, 'a rocha tava'), T(3, 'e um zumbido'), { fov: 28 }, (c) => { const S = salaPedra(c); const G1 = toqueGui(c); const L = new THREE.PointLight('#FF4A3A', 0, .8, 2); L.position.set(PE[0], PE[1] + .12, PE[2] + .05); c.add(L);
    return (t, k, cm, u) => { S.anima(t); G1.pose(1, t, { emo: 'surpreso' }); const p = Math.exp(-Math.pow((u - .9) * 3, 2)); L.intensity = p * .5; S.T.redesenha({ brilhoPe: p * .5, partePe: 'tudo' });
      fixo(cm, [PE[0] + .34, PE[1] + .3, .36], [PE[0], PE[1], -.08]); return { ...MUSEU, focus: .5, range: .2, tint: p > .1 ? '#FFEAE4' : MUSEU.tint, exposure: (MUSEU.exposure || 1) * (1 - p * .15) }; }; }),
  // D9 — "e um zumbido subiu pelo braço dele até a cabeça": linha de luz azulada nas veias; os olhos piscam
  cena(T(3, 'e um zumbido'), T(3, 'e passou'), { fov: 36  }, (c) => { const S = salaPedra(c); const G1 = toqueGui(c); const V = veias(c); const Z = zumbido(c, [PE[0], PE[1] + .01, PE[2]], { r: .06, R: .9, vel: 1.8 });
    return (t, k, cm, u) => { S.anima(t); G1.pose(1, t, { emo: 'surpreso', rosto: { blink: u > 1.2 ? (Math.sin(u * 30) > .3 ? 1 : 0) : 0, look: [0, 0] } }); V(G1.g, clamp(u / 1.3)); Z(u, 1);
      const h = cabeca(G1.g, .1); fixo(cm, [.4, 1.32, .95], [-.08, 1.12, -.3]); chacoalha(cm, .006, t, 21); return { ...MUSEU, bloom: .9, bloomT: .5, tint: '#DDEBFF' }; }; }),
  // D10 — "e passou": tudo volta ao normal; ele tira a mão rápido
  cena(T(3, 'e passou'), T(3, 'naquela noite'), { fov: 34 }, (c) => { const S = salaPedra(c); const G1 = toqueGui(c);
    return (t, k, cm, u) => { S.anima(t); const q = 1 - smooth(clamp(u / .35)); G1.pose(q, t, { emo: 'assustado', rosto: { look: [0, .2] } }); fixo(cm, [-1.2, 1.3, -.95], [0, 1.1, -.4]); return { ...MUSEU }; }; }),
  // D11 — "naquela noite, ele dormiu normal": quarto à noite (pôster, ventilador, celular carregando)
  cena(T(3, 'naquela noite'), T(3, 'e acordou'), { fov: 40 }, (c) => { const C = casaVT(c, { hora: 'noite', ano: 2026 }); const g = ator(c, GUI_PIJAMA, 0, 0, 0); deitado(g, -2.5, .5, .15, 0); g.pose({ shL: [10, 10], elL: 30, shR: [20, 15], elR: 60 });
    return (t, k, cm) => { C.vent.gira(t); rosto(g, null, t, 'dormindo', { blink: 1 }); g.root.position.y = .7 + Math.sin(t * 1.4) * .004; traj(cm, [-1.7, 1.8, 1.4], [-1.85, 1.65, 1.1], [-2.6, .6, -.6], [-2.6, .6, -.7], easeIO(k)); return { ...NOITE, vig: .65 }; }; }),
  // D12 — "e acordou com a mãe cantando parabéns na porta do quarto": SALTO; manhã; a mãe na porta com o bolo
  cena(T(3, 'e acordou'), T(3, 'com um bolo'), { fov: 38 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2025 }); const g = ator(c, GUI_PIJAMA, 0, 0, 0); const m = ator(c, MAE_2025, -1.95, .8, -2.76); const B = bolo16(); c.add(B);
    return (t, k, cm, u) => { C.vent.gira(t); B.anima(t); deitado(g, -2.5, .5, .15, 0); g.root.position.y = .7; g.pose({ shL: [10, 10], elL: 30, shR: [20, 15], elR: 60 }); rosto(g, null, t, u > 1.2 ? 'surpreso' : 'dormindo', { blink: u > 1.2 ? 0 : 1 });
      m.pose(soma({ shL: [22, 6], elL: 62, shR: [22, 6], elR: 62 }, vivoS(t, 2))); rosto(m, null, t, 'rindo', { mouth: { open: .45 + .3 * Math.abs(Math.sin(t * 5)) } }); const h = new THREE.Vector3(); m.hands.L.getWorldPosition(h); const h2 = new THREE.Vector3(); m.hands.R.getWorldPosition(h2); B.position.set((h.x + h2.x) / 2, (h.y + h2.y) / 2 - .02, (h.z + h2.z) / 2);
      fixo(cm, [-3.85, 1.75, 2.55], [-2.45, .8, -.25]); return { ...CASA, sat: 1.12 }; }; }),
  // D13 — "com um bolo de dezesseis velas": close no bolo, velinhas em forma de 16
  cena(T(3, 'com um bolo'), T(4, 0), { fov: 30  }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2025 }); const m = ator(c, MAE_2025, -1.95, .8, -2.76); const B = bolo16(); c.add(B);
    return (t, k, cm) => { B.anima(t); m.pose(soma({ shL: [22, 6], elL: 62, shR: [22, 6], elR: 62 }, vivoS(t, 2))); rosto(m, null, t, 'rindo'); const h = new THREE.Vector3(); m.hands.L.getWorldPosition(h); const h2 = new THREE.Vector3(); m.hands.R.getWorldPosition(h2); B.position.set((h.x + h2.x) / 2, (h.y + h2.y) / 2 - .02, (h.z + h2.z) / 2);
      traj(cm, [B.position.x - .5, B.position.y + .28, B.position.z - .42], [B.position.x - .4, B.position.y + .22, B.position.z - .34], [B.position.x, B.position.y + .14, B.position.z], [B.position.x, B.position.y + .14, B.position.z], easeIO(k)); return { ...CASA, focus: .55, range: .2, bloom: .22, bloomT: .92, exposure: .82 }; }; }),
  // E1 — MÃE: "Parabéns pra você, nessa data querida" (batendo palma com um braço só)
  cena(T(4, 0), T(5, 0), { fov: 36 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2025 }); const m = ator(c, MAE_2025, -1.95, .8, -2.76); const B = bolo16(); c.add(B);
    return (t, k, cm) => { B.anima(t); const pa = Math.abs(Math.sin(t * 6.5)); m.pose(soma({ shL: [62, 8], elL: 62, shR: [55 + pa * 10, 20 - pa * 25], elR: 70 + pa * 20 }, vivoS(t, 2))); rosto(m, 'm', t, 'rindo');
      const h = new THREE.Vector3(); m.hands.L.getWorldPosition(h); B.position.set(h.x + .02, h.y - .03, h.z + .05); camK(cm, m, k, { d: [2.4, 2.1], a: [-15, -5] }); return { ...CASA, sat: 1.12 }; }; }),
  // E2 — GUILHERME: "Mãe, meu aniversário foi em março, e eu fiz dezessete" (sentado na cama, cabelo amassado, apontando pro bolo)
  cena(T(5, 0), T(6, 0), { fov: 36 }, (c) => { const C = casaVT(c, { hora: 'manha', ano: 2025 }); const g = ator(c, GUI_PIJAMA, -2.5, -.3, Math.PI / 2);
    return (t, k, cm) => { C.vent.gira(t); g.place(-2.3, -.3, .2, Math.PI / 2); g.pose(soma(gestoSent(t), { shR: [80, 10], elR: 10 })); rosto(g, 'g', t, 'confuso', { look: [.6, .1] }); traj(cm, [-1.8, 1.4, 2.1], [-1.82, 1.35, 1.85], [-2.4, .9, -.3], [-2.35, .95, -.3], easeIO(k)); return { ...CASA }; }; }),
];
const gestoSent = (t) => ({ hipL: [85, 8], hipR: [85, 8], knL: 85, knR: 85, lean: 6, shL: [20, 10], elL: 40, ...vivoS(t, 1, .5) });

/** Túnel de luz do salto no tempo: anéis e faíscas vindo na câmera. */
export function tunel(c, forca = 1) { const R = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(3, .04, 6, 48), new THREE.MeshBasicMaterial({ color: i % 3 ? '#8ACBFF' : '#FFFFFF', transparent: true, opacity: .8 })); c.add(m); R.push(m); }
  const F = []; for (let i = 0; i < 160; i++) { const s = sprite(i % 4 ? '#BFE6FF' : '#FFE8A0', .08, .9); s.userData = { a: (i * 2.39) % 6.28, r: 1 + (i * .37) % 2.4, z: (i * 3.7) % 80 }; c.add(s); F.push(s); }
  return (t, k, cm, u) => { const v = 25 + u * 30 * forca; R.forEach((m, i) => { const z = -((i * 3 + u * v) % 78); m.position.set(Math.sin(z * .05 + u) * .6, Math.cos(z * .04) * .4, z); m.material.opacity = .85 * clamp(-z / 8) * clamp((78 + z) / 20); });
    F.forEach((s) => { const q = s.userData; const z = -((q.z + u * v * 1.3) % 80); s.position.set(Math.cos(q.a + u) * q.r * 2.5, Math.sin(q.a + u) * q.r * 2.5, z); s.scale.set(.06, .06, 1); });
    fixo(cm, [0, 0, 2], [0, 0, -10], u * .8, 0); return { bloom: 1.2, bloomT: .3, vig: .8, flash: clamp(1 - u / .4) }; }; }
import { divisao } from './vt_comum.js';
/** Metade direita: o tênis DIREITO do Guilherme em close (rasgo pro lado de fora), mesmo ângulo de cima da pedra. */
function divisaoTenis(c) { return divisao(c, (c2, cam2) => { c2.add(new THREE.HemisphereLight('#E8EEFF', '#3A3430', 1.4)); const l = new THREE.DirectionalLight('#FFF2DC', 1.8); l.position.set(2, 4, 3); c2.add(l); c2.background = new THREE.Color('#2C3240');
  const ch = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshToonMaterial({ color: '#3A3430' })); ch.rotation.x = -Math.PI / 2; c2.add(ch);
  const g = ator(c2, GUI_MOCHILA, 0, 0, Math.PI); const brilho = sprite('#FFE8A0', .12, 0); c2.add(brilho); const p = new THREE.Vector3();
  return (t, k, cm, u) => { g.pose(vivoS(t, 1, .2)); g.legs.R.an.updateWorldMatrix(true, false); g.legs.R.an.localToWorld(p.set(-.067, -.03, .1)); brilho.position.copy(p); brilho.material.opacity = .6 + .3 * Math.sin(u * 8);
    cm.position.set(p.x + .36, .2, p.z - .08); cm.lookAt(p.x, .05, p.z); }; }, { fov: 30, entra: .35 }); }
