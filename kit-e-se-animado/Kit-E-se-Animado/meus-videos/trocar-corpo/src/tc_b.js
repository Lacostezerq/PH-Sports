// BLOCO B — 110.9 a 237.5 s: fim do dia 1, meia-noite 1, dia 2 no corpo da Bia (hemocentro, ligações, vídeo),
// meia-noite 2 e começo do dia 3 no corpo do Rafa (quarto, espelho, lembranças do bullying).
import * as THREE from 'three';
import { cena, ator, rosto, clamp, lerp, smooth, easeIO, easeOut, deitado, fixo, traj, G, soma, vivo, vivoS, andar, correr, sprite, chacoalha,
  D1, D1N, D2, D2V, D3, MEMO, almaOn, almaGui, lembraPose, squash, respira } from './tc_comum.js';
import * as L from './tc_lugares.js';
import * as E from './tc_elenco.js';
import { P, PM, PR, vai, mixP, vazioAzul, fechaOlho, meiaNoite, sentado } from './tc_planos.js';
import { cenaOnibus, dirige, passageiros, BUS_X, valdirCama, lencol } from './tc_a.js';
import { alcanca } from './ik.js';
import { acenar, rir, treme } from './mov.js';
import { rb, bx, cyl, sph } from './motor/toon.js';

const PI = Math.PI;
const V3 = (a) => new THREE.Vector3(...a);

// ------------------------------------------------------------------ telas do celular (canvas)
const fundoTela = (x, W, H, cor = '#F6F2F8') => { x.fillStyle = cor; x.fillRect(0, 0, W, H); };
const texto = (x, s, cx, cy, sz, cor, peso = 700, al = 'center') => { x.font = `${peso} ${sz}px Inter`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = cor; x.fillText(s, cx, cy); };
const coracao = (x, cx, cy, s, cor = '#E0304A') => { x.fillStyle = cor; x.beginPath(); x.moveTo(cx, cy + s * .35); x.bezierCurveTo(cx + s * .9, cy - s * .3, cx + s * .35, cy - s * .95, cx, cy - s * .4); x.bezierCurveTo(cx - s * .35, cy - s * .95, cx - s * .9, cy - s * .3, cx, cy + s * .35); x.fill(); };
const balao = (x, x0, y0, w, h, cor) => { x.fillStyle = cor; const r = 22; x.beginPath(); x.moveTo(x0 + r, y0); x.arcTo(x0 + w, y0, x0 + w, y0 + h, r); x.arcTo(x0 + w, y0 + h, x0, y0 + h, r); x.arcTo(x0, y0 + h, x0, y0, r); x.arcTo(x0, y0, x0 + w, y0, r); x.fill(); };
/** Tela bloqueada (hora grande + cadeado). */
const telaBloq = (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#E8A0C8'); g.addColorStop(1, '#8A6AD8'); x.fillStyle = g; x.fillRect(0, 0, W, H); texto(x, '06:41', W / 2, H * .2, W * .22, '#FFFFFF', 300); texto(x, 'terça-feira', W / 2, H * .29, W * .06, '#FFFFFF', 500);
  x.strokeStyle = '#FFFFFF'; x.lineWidth = 8; x.strokeRect(W * .44, H * .8, W * .12, W * .1); x.beginPath(); x.arc(W / 2, H * .8, W * .045, PI, 0); x.stroke(); };
/** Conversa com a mãe. */
const telaMae = (n = 1) => (x, W, H) => { fundoTela(x, W, H, '#F2ECF6'); x.fillStyle = '#7A4AC8'; x.fillRect(0, 0, W, H * .12); texto(x, 'MÃE', W * .5, H * .065, W * .08, '#FFFFFF', 800);
  x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc(W * .12, H * .065, W * .05, 0, 7); x.fill();
  if (n > 0) { balao(x, W * .06, H * .3, W * .78, H * .16, '#FFFFFF'); texto(x, 'Bia, não esquece', W * .1, H * .35, W * .068, '#2A2A30', 600, 'left'); texto(x, 'o almoço', W * .1, H * .41, W * .068, '#2A2A30', 600, 'left'); coracao(x, W * .62, H * .41, W * .07); texto(x, '06:38', W * .8, H * .44, W * .04, '#8A8A90', 500, 'right'); } };
/** Perfil da Bia (sem marca). */
const telaPerfil = (posta = 0, seg = 300) => (x, W, H) => { fundoTela(x, W, H, '#FFFFFF'); x.fillStyle = '#E8DCF4'; x.beginPath(); x.arc(W * .2, H * .12, W * .11, 0, 7); x.fill(); texto(x, 'B', W * .2, H * .12, W * .1, '#7A4AC8', 900);
  texto(x, '@bia.enfermagem', W * .36, H * .09, W * .06, '#1E1E24', 800, 'left'); texto(x, `${seg} seguidores`, W * .36, H * .14, W * .055, '#5A5A64', 600, 'left');
  for (let i = 0; i < 6; i++) { x.fillStyle = ['#F4C8D8', '#D8E8F4', '#F4E8C8'][i % 3]; x.fillRect(W * (.04 + (i % 3) * .32), H * (.24 + Math.floor(i / 3) * .19), W * .29, H * .17); }
  x.fillStyle = posta ? '#3AB86A' : '#7A4AC8'; balao(x, W * .15, H * .78, W * .7, H * .09, posta ? '#3AB86A' : '#7A4AC8'); texto(x, posta ? 'PUBLICADO ✓' : 'PUBLICAR', W / 2, H * .825, W * .07, '#FFFFFF', 900); };
/** Vídeo publicado com contador de visualizações. */
const telaViews = (n) => (x, W, H) => { fundoTela(x, W, H, '#0E0E14'); x.fillStyle = '#2A2238'; x.fillRect(W * .05, H * .08, W * .9, H * .58); x.fillStyle = '#FFFFFF'; x.beginPath(); x.moveTo(W * .43, H * .3); x.lineTo(W * .6, H * .37); x.lineTo(W * .43, H * .44); x.fill();
  texto(x, '👁', W * .2, H * .76, W * .1, '#FFFFFF', 400); texto(x, n.toLocaleString('pt-BR'), W * .3, H * .76, W * .12, '#FFFFFF', 900, 'left'); texto(x, 'visualizações', W * .5, H * .84, W * .06, '#B8B8C4', 600); coracao(x, W * .78, H * .93, W * .08, '#E0304A'); };
/** Ligando: nome e "chamando...". */
const telaLiga = (nome, est) => (x, W, H) => { fundoTela(x, W, H, '#1E2A3A'); x.fillStyle = '#3A4A60'; x.beginPath(); x.arc(W / 2, H * .3, W * .18, 0, 7); x.fill(); texto(x, nome, W / 2, H * .52, W * .075, '#FFFFFF', 800); texto(x, est, W / 2, H * .58, W * .055, '#B8C8DC', 500);
  x.fillStyle = '#E0304A'; x.beginPath(); x.arc(W / 2, H * .85, W * .1, 0, 7); x.fill(); };

/** Reflexo pintado na tela preta: rosto escuro da Bia, ou do Guilherme com brilho azul (alma). */
const telaReflexo = (alma) => (x, W, H) => { fundoTela(x, W, H, '#07070A'); const cx = W / 2, cy = H * .42, r = W * .3;
  if (alma) { const g = x.createRadialGradient(cx, cy, r * .3, cx, cy, r * 1.9); g.addColorStop(0, 'rgba(120,200,255,.55)'); g.addColorStop(1, 'rgba(60,120,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  x.globalAlpha = alma ? .75 : .32; x.fillStyle = alma ? '#9AB8D8' : '#8A6A5A'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  x.fillStyle = alma ? '#3A4A62' : '#4A2A1A'; x.beginPath(); x.arc(cx, cy - r * .2, r * 1.02, PI * 1.05, PI * 1.95); x.fill();
  if (!alma) { x.beginPath(); x.ellipse(cx + r * 1.05, cy - r * .1, r * .3, r * .75, .3, 0, 7); x.fill(); }
  else { x.fillStyle = '#E8F4FF'; x.fillRect(cx - r * 1.12, cy - r * .2, r * .2, r * .5); x.fillRect(cx + r * .92, cy - r * .2, r * .2, r * .5); x.strokeStyle = '#E8F4FF'; x.lineWidth = r * .1; x.beginPath(); x.arc(cx, cy - r * .1, r * 1.05, PI * 1.08, PI * 1.92); x.stroke(); }
  x.fillStyle = alma ? '#0A1830' : '#1A0E0A'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * r * .32, cy + r * .1, r * .1, r * .14, 0, 0, 7); x.fill(); } x.lineWidth = r * .05; x.strokeStyle = x.fillStyle; x.beginPath(); x.arc(cx, cy + r * .45, r * .18, .3, PI - .3); x.stroke();
  x.globalAlpha = 1; x.fillStyle = 'rgba(255,255,255,.06)'; x.beginPath(); x.moveTo(0, H * .1); x.lineTo(W, 0); x.lineTo(W, H * .25); x.lineTo(0, H * .45); x.fill(); };
/** Coloca o celular na frente do rosto, com a tela virada para os olhos; a mão direita vai até ele. */
function celNoRosto(k, cel, base, o = {}) { const p = P(k, o.x ?? .02, o.y ?? .12, o.d ?? .36); cel.position.set(...p); cel.lookAt(V3(P(k, 0, .3, 0))); cel.rotateZ(o.rz || 0);
  alcanca(k, 'R', P(k, (o.x ?? .02) + .03, (o.y ?? .12) - .08, (o.d ?? .36) - .02), base, { cot: 25 }); if (o.duas) alcanca(k, 'L', P(k, (o.x ?? .02) - .04, (o.y ?? .12) - .08, (o.d ?? .36) - .02), base, { cot: 25 }); }
/** Celular na orelha direita. */
function celOrelha(k, cel, base) { k.headG.updateMatrixWorld(true); cel.position.set(...P(k, -.33, .26, .02)); const q = new THREE.Quaternion(); k.headG.getWorldQuaternion(q); cel.quaternion.copy(q); cel.rotateY(-PI / 2); cel.rotateZ(.25);
  alcanca(k, 'R', P(k, -.33, .16, .02), base, { cot: 35 }); }

// ------------------------------------------------------------------ FIM DO DIA 1 E MEIA-NOITE 1
const BIA_BED = { x: -.7, z: -.75 };
const biaCama = (c, def = E.BIA_PIJ) => { const k = ator(c, def, 0, 0, 0); deitado(k, BIA_BED.x, .38, BIA_BED.z + .62, 0); k.noChao = true; return k; };
const edredom = (c, cor = '#C86AA8', x = BIA_BED.x, z = BIA_BED.z) => { const l = new THREE.Mesh(new THREE.BoxGeometry(1.06, .2, 1.25), new THREE.MeshToonMaterial({ color: cor })); l.position.set(x, .69, z + .35); c.add(l); return l; };

export const FIM1 = [
  // 110.9–114.0 "Trinta segundos, guarda esse número": o ônibus sai do ponto, câmera sobe atrás dele
  cena(110.9, 114.0, { fov: 40 }, (c) => { const S = cenaOnibus(c, { passageiros: 0, zPonto: -6, ponto: true }); S.R.ponto.rotation.y = PI / 2;
    return (t, k, cm, u) => { const z = -easeIO(clamp(u / 3.1)) * 9; S.bus.position.set(BUS_X, 0, z); S.bus.anda(t, -z); dirige(S, t);
      traj(cm, [5.4, 1.2, 4.5], [4.6, 3.4, 5.5], [2.2, 1.6, z - 3], [2.2, 1.4, z - 6], easeIO(k)); return D1; }; }),
  // 114.0–118.8 "naquela noite, deitou na cama do seu Valdir torcendo pra acordar em casa": quarto azul da noite, mãos juntas no peito
  cena(114.0, 118.8, { fov: 36 }, (c) => { const Q = L.quartoValdir(c, { noite: true }); Q.relogio.set('23:58', '#FF3A2A'); const v = valdirCama(c); const l = lencol(c, '#5A4A8A');
    return (t, k, cm) => { v.pose({ ...respira(t, 1.2), shL: [40, 10, -40], shR: [40, 10, -40], elL: 110, elR: 110 }); rosto(v, null, t, 'preocupado', { blink: t > 117.6 ? .8 : 0, look: [0, .4] });
      Q.relogio.set(t < 116.4 ? '23:58' : '23:59', '#FF3A2A'); traj(cm, [1.1, 2.1, 1.6], [.4, 1.55, .35], [-.55, .6, -1.0], [-.55, .62, -1.25], easeIO(k)); return D1N; }; }),
  // 118.8–121.5 meia-noite: close no olho fechando (bipe baixinho em 120.4 — UI/som)
  meiaNoite(118.8, 121.5, (c) => { L.quartoValdir(c, { noite: true }); const k = valdirCama(c); lencol(c, '#5A4A8A'); return { k, upd: (t) => k.pose(respira(t)) }; }, { fecha: 120.2, d0: 1.0, d1: .55 }),
  // 121.5–124.9 "como se viesse de dentro da cabeça dele, e apagou": cabeça no escuro com o pulso verde, depois tudo apaga
  cena(121.5, 124.9, { fov: 26, bg: '#010203' }, (c) => { const Vz = vazioAzul(c, { amb: .2 }); const v = ator(c, E.VALDIR_CASA, 0, 0, 0); v.noChao = true; const p = sprite('#3AFF6A', .9, 0); c.add(p);
    return (t, k, cm) => { Vz(t); v.pose(vivoS(t, 1, .3)); rosto(v, null, t, 'sono', { blink: 1 }); const pu = Math.exp(-((t - 120.4) % 1.0) * 5) * .55; p.position.set(...P(v, 0, .3, 0)); p.material.opacity = t < 124.0 ? pu : 0;
      vai(cm, P(v, 1.25, .3, .35), P(v, .85, .3, .2), P(v, 0, .3, 0), P(v, 0, .3, 0), k); return { tint: '#B8D0FF', vig: .9, exposure: t < 124.0 ? .7 : 0, bloom: .7, bloomT: .55 }; }; }),
];

// ------------------------------------------------------------------ DIA 2: QUARTO DA BIA
export const DIA2 = [
  // 124.9–126.8 "dia dois, ele abre o olho": quarto rosa de manhã, câmera desce até o rosto e o olho abre
  cena(124.9, 126.8, { fov: 30 }, (c) => { L.quartoBia(c); const b = biaCama(c); edredom(c);
    return (t, k, cm) => { b.pose(respira(t)); const ab = clamp((t - 125.9) / .35); rosto(b, null, t, 'surpreso', { blink: 1 - ab, look: [0, .3] });
      vai(cm, P(b, .5, .35, 1.6), P(b, .22, .33, .7), P(b, .05, .3, .26), P(b, .1, .3, .26), easeIO(k)); return { ...D2, focus: lerp(1.6, .7, k), range: .3, blur: 5 }; }; }),
  // 126.8–127.7 "tá com cabelo comprido": senta de um pulo, puxa o rabo de cavalo pra frente dos olhos
  cena(126.8, 127.7, { fov: 34 }, (c) => { L.quartoBia(c); const b = ator(c, E.BIA_PIJ, 0, 0, 0); b.noChao = true;
    return (t, k, cm, u) => { const s = easeOut(clamp(u / .3)); b.place(BIA_BED.x + .5, BIA_BED.z + .1, .5 - .28, PI / 2 * s); const base = { ...sentado({}), lean: -40 * (1 - s) + 8 };
      b.pose(base); alcanca(b, 'R', P(b, .2, .28 + .05 * Math.sin(u * 9), .3), base, { cot: 20 }); rosto(b, null, t, 'surpreso', { look: [.3, .1] }); squash(b, t, 127.1, 1.3);
      traj(cm, [.75, 1.2, .55], [.6, 1.15, .4], [-.2, 1.0, -.65], [-.2, 1.05, -.65], k); return D2; }; }),
  // 127.7–128.5 "unha pintada": close na mão com as unhas lilás
  cena(127.7, 128.5, { fov: 22, perto: true }, (c) => { L.quartoBia(c); const b = ator(c, E.BIA_PIJ, 0, 0, 0); b.noChao = true;
    return (t, k, cm) => { b.place(BIA_BED.x + .5, BIA_BED.z + .1, .5 - .28, PI / 2); const base = { ...sentado({}), lean: 8, headX: 18 }; b.pose(base); alcanca(b, 'L', P(b, -.05, .05, .42), base, { cot: 10 }); b.hands.L.rotation.y = Math.sin(t * 3) * .6;
      rosto(b, null, t, 'desconfiado', { look: [0, -.6] }); const h = PM(b, 'L', 0, -.07, 0); vai(cm, [.95, 1.3, .45], [.85, 1.25, .35], h, h, k); return { ...D2, focus: .6, range: .2, blur: 6 }; }; }),
  // 128.5–130.7 "e um jaleco pendurado na cadeira": câmera atravessa o quarto até o jaleco ESTAGIÁRIA
  cena(128.5, 130.7, { fov: 36 }, (c) => { L.quartoBia(c); const b = ator(c, E.BIA_PIJ, 0, 0, 0); b.noChao = true;
    return (t, k, cm) => { b.place(BIA_BED.x + .5, BIA_BED.z + .1, .5 - .28, PI / 2); b.pose({ ...sentado({}), headY: 40, lean: 6 }); rosto(b, null, t, 'desconfiado', { look: [.5, 0] });
      traj(cm, [-.1, 1.5, .9], [.8, 1.25, .5], [1.35, .9, -.45], [1.35, .95, -.4], easeIO(k)); return D2; }; }),
  // 130.7–132.4 "o celular desbloqueia com o rosto": tela preta reflete o rosto (Guilherme por 2 quadros em 131.0), depois acende
  cena(130.7, 132.4, { fov: 30, perto: true }, (c) => { L.quartoBia(c); const b = lembraPose(ator(c, E.BIA_PIJ, 0, 0, 0)); b.noChao = true; const cel = L.celularTC(); c.add(cel);
    return (t, k, cm) => { b.place(BIA_BED.x + .5, BIA_BED.z + .1, .5 - .28, PI / 2); const base = { ...sentado({}), lean: 4, headX: 0 }; b.pose(base); celNoRosto(b, cel, base, { x: -.12, d: .42, y: .16 }); rosto(b, null, t, 'neutro', { look: [-.3, -.4] });
      const on = t > 131.75; const al = almaOn(t, 131.0); if (on) cel.tela('bloq', telaBloq); else cel.tela(al ? 'alma' : 'refl', telaReflexo(al));
      const cp = cel.position.toArray(); vai(cm, P(b, .1, .3, .31), P(b, .07, .28, .33), cp, cp, k); return { ...D2, focus: .26, range: .12, blur: 5 }; }; }),
  // 132.4–136.4 "e a tela mostra uma mensagem da mãe: Bia, não esquece o almoço": close na conversa
  cena(132.4, 136.4, { fov: 28, perto: true }, (c) => { L.quartoBia(c); const b = ator(c, E.BIA_PIJ, 0, 0, 0); b.noChao = true; const cel = L.celularTC(); c.add(cel);
    return (t, k, cm) => { b.place(BIA_BED.x + .5, BIA_BED.z + .1, .5 - .28, PI / 2); const base = { ...sentado({}), lean: 6, headX: 14 }; b.pose(base); celNoRosto(b, cel, base, { x: -.1, d: .46, y: .12 }); rosto(b, null, t, t > 134.4 ? 'triste' : 'neutro', { look: [0, -.2] });
      cel.tela(t > 133.3 ? 'mae1' : 'mae0', telaMae(t > 133.3 ? 1 : 0)); const cp = cel.position.toArray(); 
      vai(cm, P(b, .12, .22, .29), P(b, .06, .18, .31), cp, cp, easeIO(k)); return { ...D2, focus: .18, range: .08, blur: 4, bloom: .2 }; }; }),
  // 136.4–138.8 "ele era a menina que correu atrás do ônibus": lembrança (a Bia correndo e acenando) — cartão do corpo em 136.8 (UI)
  cena(136.4, 138.8, { fov: 38 }, (c) => { L.ruaOnibus(c, { zPonto: -400 }); const bia = ator(c, E.BIA, 4.8, 10, PI);
    return (t, k, cm, u) => { const z = 6 - u * 2.8; bia.place(4.8, z, .16, PI); bia.pose(soma(correr(t, 3.1, 1.3), { ...acenar(t, 1.2), headX: -6 })); rosto(bia, null, t, 'preocupado', { mouth: { open: .5 } });
      vai(cm, [4.2, 1.3, z - 3.0], [4.3, 1.4, z - 2.2], [4.8, 1.2, z], [4.8, 1.2, z], 0); return { ...MEMO, tint: '#FFE8F0' }; }; }),
  // 138.8–141.2 "a Bia tinha 19 anos, estudava enfermagem": a Bia de jaleco andando na calçada, câmera acompanhando de lado
  cena(138.8, 141.2, { fov: 36 }, (c) => { const R = L.ruaOnibus(c, { zPonto: -40 }); const bia = ator(c, E.BIA, 4.8, 0, PI);
    return (t, k, cm, u) => { const z = 2 - u * 1.25; bia.place(4.8, z, .16, PI); bia.pose(andar(t, { f: 1.9 })); rosto(bia, null, t, 'neutro', { look: [-.3, 0] });
      vai(cm, [3.1, 1.4, z - 2.6], [3.2, 1.45, z - 3.0], [4.8, 1.1, z], [4.8, 1.1, z - .3], 0); return D2; }; }),
  // 141.2–143.3 "e fazia estágio no hemocentro": a fachada branca com o letreiro, câmera sobe olhando pra cima
  cena(141.2, 143.3, { fov: 42 }, (c) => { const R = L.ruaOnibus(c, { zPonto: -12 }); const bia = ator(c, E.BIA, 4.8, 0, PI);
    return (t, k, cm, u) => { const z = -5 - u * 1.25; bia.place(4.9, z, .16, PI); bia.pose(andar(t, { f: 1.9 })); rosto(bia, null, t, 'neutro');
      traj(cm, [-1.5, 1.2, -3.5], [-1.0, 2.4, -7.5], [8.5, 5.5, -12], [8.5, 8.0, -12], easeIO(k)); return D2; }; }),
];

// ------------------------------------------------------------------ DIA 2: HEMOCENTRO
const montaHemo = (c, o = {}) => { const H = L.hemocentro(c, o); const at = ator(c, E.ATENDENTE, -.8, -1.75, 0); const rel = L.relogioParede(.2); rel.position.set(.1, 2.45, -3.96); c.add(rel); return { ...H, at, rel }; };
const atende = (H, t, emo = 'neutro', fala = null) => { H.at.place(-.8, -1.75, 0, 0); H.at.pose(soma({ shL: [30, 8], shR: [34, 8], elL: 70, elR: 70 }, vivoS(t, 4, .6))); rosto(H.at, fala, t, emo); };
/** Doadores sentados nas cadeiras de espera (índices). */
const espera = (c, H, idx) => idx.map((i, j) => { const cd = H.cadeiras[i]; const k = ator(c, E.DOADOR(j + 3), cd.x, cd.z, PI); k.noChao = true; k.cd = cd; return k; });
const sentaEspera = (ks, t, o = {}) => ks.forEach((k, i) => { k.place(k.cd.x, k.cd.z - .05, .45 - .28 * (k.root.scale.x || 1), PI + (o.vira ? PI * o.vira : 0)); k.pose({ ...sentado({}), headY: (o.olha ? o.olha : Math.sin(t * .5 + i) * 6), headX: o.olhaCima ? -o.olhaCima : 0 }); rosto(k, null, t, o.emo || 'tedio', { look: o.look || [0, 0] }); });

export const HEMO = [
  // 143.3–146.5 "o lugar onde as pessoas doam sangue, e assim que o Guilherme entrou": entra pela frente, câmera atrás dela
  cena(143.3, 146.5, { fov: 42 }, (c) => { const H = montaHemo(c); const bia = ator(c, E.BIA, 0, 3.5, PI); const ks = espera(c, H, [7, 9]);
    return (t, k, cm, u) => { H.led(t); atende(H, t); sentaEspera(ks, t); const z = 3.6 - easeOut(clamp(u / 2.8)) * 2.6; bia.place(.4, z, 0, PI); bia.pose(u < 2.8 ? andar(t, { f: 1.9 }) : vivo(t, 2)); rosto(bia, null, t, 'neutro', { look: [.3, .1] });
      traj(cm, [1.0, 2.0, z + 2.8], [.9, 1.9, z + 2.3], [.4, 1.3, z - 2], [.6, 1.6, -3.5], easeIO(k)); return D2; }; }),
  // 146.5–149.2 "viu um cartaz vermelho piscando na recepção": chicote até o cartaz e aproxima
  cena(146.5, 149.2, { fov: 36 }, (c) => { const H = montaHemo(c); const bia = ator(c, E.BIA, .4, 1.0, PI); const ks = espera(c, H, [7, 9]);
    return (t, k, cm, u) => { H.led(t); atende(H, t); sentaEspera(ks, t); bia.place(.4, 1.0, 0, PI + .3); bia.pose(vivo(t, 2)); rosto(bia, null, t, 'surpreso');
      const w = easeOut(clamp(u / .35)); fixo(cm, [.6 + .8 * k, 1.75 + .15 * k, 2.2 - 2.4 * easeIO(k)], mixP([-1.5, 1.4, 0], [2.0, 2.0, -4], w)); return { ...D2V }; }; }),
  // 149.2–150.4 "estoque crítico": close no cartaz de LED
  cena(149.2, 150.4, { fov: 30 }, (c) => { const H = montaHemo(c);
    return (t, k, cm) => { H.led(t); atende(H, t); traj(cm, [1.4, 2.0, -1.6], [1.7, 2.0, -2.2], [2.0, 2.05, -4], [2.0, 2.0, -4], k); return { ...D2V, bloom: .7, bloomT: .55 }; }; }),
  // 150.4–151.9 "sangue O negativo": o dominó no balcão em primeiro plano, a Bia ao fundo com o rosto piscando de vermelho
  cena(150.4, 151.9, { fov: 34 }, (c) => { const H = montaHemo(c); const bia = ator(c, E.BIA, .4, -.4, PI);
    return (t, k, cm) => { H.led(t); atende(H, t); bia.place(.45, -.35, 0, PI); bia.pose(vivo(t, 2)); rosto(bia, null, t, 'preocupado', { look: [.4, .4] });
      H.balcao.updateMatrixWorld(true); const d = H.dom.getWorldPosition(new THREE.Vector3()).toArray(); traj(cm, [d[0] + .35, d[1] + .12, d[2] - .2], [d[0] + .3, d[1] + .1, d[2] - .28], mixP(d, P(bia, 0, .2, 0), .55), mixP(d, P(bia, 0, .2, 0), .6), k);
      return { ...D2V, focus: lerp(.3, .9, smooth(k)), range: .3, blur: 6 }; }; }),
];

// ------------------------------------------------------------------ DIA 2: A ENFERMEIRA-CHEFE E O PEDIDO
const EC_X = -1.2;
export const PEDIDO = [
  // 151.9–154.2 "Bia, liga pra lista de doadores de O negativo": a enfermeira-chefe sai da triagem com a folha, andando rápido
  cena(151.9, 154.2, { fov: 38 }, (c) => { const H = montaHemo(c); const bia = ator(c, E.BIA, .45, -.35, PI); const ec = ator(c, E.ENF_CHEFE, -4, -2.4, PI / 2); const fo = L.folha(L.drawPedido); c.add(fo);
    return (t, k, cm, u) => { H.led(t); atende(H, t); const q = clamp(u / 1.8); const x = lerp(-3.9, EC_X, easeOut(q)), z = lerp(-2.3, -.2, easeOut(q)); ec.place(x, z, 0, lerp(PI * .7, PI * .5, q)); const base = q < 1 ? soma(andar(t, { f: 2.2 }), { shR: [60, 10], elR: 70 }) : soma(vivo(t, 5), { shR: [60, 10], elR: 70 }); ec.pose(base);
      fo.rotation.set(-1.0, 0, 0); fo.position.set(...PM(ec, 'R', 0, -.08, .06)); rosto(ec, 'ec', t, 'preocupado'); bia.place(.45, -.35, 0, PI + lerp(0, -1.2, smooth(clamp((u - .6) / .6)))); bia.pose(vivo(t, 2)); rosto(bia, null, t, 'surpreso', { look: [-.6, 0] });
      traj(cm, [1.6, 1.55, 1.8], [1.2, 1.5, 1.4], [x, 1.3, z], [mixP([x, 1.3, z], [.45, 1.3, -.35], .5)[0], 1.3, -.2], easeIO(k)); return D2; }; }),
  // 154.2–156.6 "tem um pedido urgente da Santa Casa": ela entrega a folha, câmera entre as duas
  cena(154.2, 156.6, { fov: 32 }, (c) => { const H = montaHemo(c); const bia = ator(c, E.BIA, .45, -.35, PI); const ec = ator(c, E.ENF_CHEFE, EC_X, -.2, PI / 2); const fo = L.folha(L.drawPedido); c.add(fo);
    return (t, k, cm, u) => { H.led(t); atende(H, t); ec.place(EC_X + .55, -.25, 0, PI / 2); bia.place(.45, -.3, 0, -PI / 2);
      const m = smooth(clamp((u - .6) / .6)); const meio = mixP(P(ec, 0, -.55, .35), P(bia, 0, -.55, .35), .5); const pe = mixP(P(ec, -.02, -.55, .3), meio, m);
      const be = { ...vivo(t, 5), shR: [55, 8], elR: 30 }; ec.pose(be); alcanca(ec, 'R', pe, be, { cot: 20 }); rosto(ec, 'ec', t, 'preocupado', { look: [.0, 0] });
      const bb = { ...vivo(t, 2) }; bia.pose(bb); if (m > .5) alcanca(bia, 'R', mixP(meio, P(bia, -.05, -.4, .35), smooth(clamp((u - 1.4) / .8))), bb, { cot: 20 }); rosto(bia, null, t, 'preocupado');
      const pf = m > .5 && u > 1.4 ? mixP(meio, P(bia, -.05, -.4, .35), smooth(clamp((u - 1.4) / .8))) : pe; fo.position.set(pf[0], pf[1] + .02, pf[2]); fo.rotation.set(-1.15, 0, 0); fo.rotation.y = u > 1.4 ? -PI / 2 : PI / 2; fo.rotation.order = 'YXZ';
      traj(cm, [EC_X + 1.1, 1.5, 2.2], [EC_X + 1.15, 1.45, 1.9], [EC_X + 1.1, 1.15, -.3], [EC_X + 1.1, 1.2, -.3], k); return D2; }; }),
  // 156.6–159.9 "paciente G. S., 17 anos, leito sete": close na folha descendo linha por linha (G. S. em 156.8, LEITO 7 em 158.1)
  cena(156.6, 159.9, { fov: 26 }, (c) => { const H = montaHemo(c); const fo = L.folha(L.drawPedido, .21, .297, true, 1536); fo.position.set(.3, 1.115, -.85); fo.rotation.z = .08; c.add(fo); const mao = new THREE.Group(); c.add(mao);
    return (t, k, cm) => { H.led(t); const y0 = 1.118; const lin = t < 158.0 ? lerp(-.06, -.03, smooth((t - 156.6) / 1.2)) : lerp(-.03, .015, smooth((t - 158.0) / .8));
      traj(cm, [.3 + .02, y0 + .26, -.85 + lin + .12], [.3 + .01, y0 + .22, -.85 + lin + .1], [.3, y0, -.85 + lin], [.3, y0, -.85 + lin], 0); return { ...D2, focus: .24, range: .08, blur: 4, bloom: 0, exposure: .82 }; }; }),
  // 159.9–161.7 "cirurgia marcada pra daqui a cinco dias": o rosto da Bia gelando (zoom brusco)
  cena(159.9, 161.7, { fov: 30 }, (c) => { const H = montaHemo(c); const bia = ator(c, E.BIA, .45, -.3, PI); const fo = L.folha(L.drawPedido); c.add(fo);
    return (t, k, cm) => { H.led(t); bia.place(.45, -.3, 0, PI * .1); const b = { ...vivo(t, 2), shR: [40, 8], elR: 70, shL: [40, 8], elL: 70 }; bia.pose(b); fo.position.set(...P(bia, 0, -.62, .34)); fo.rotation.set(-1.0, PI * .1, 0, 'YXZ'); rosto(bia, null, t, 'medo', { look: [0, -.3] }); squash(bia, t, 160.5, 1);
      const z = smooth(clamp((t - 160.4) / .25)); vai(cm, P(bia, .1, .3, 1.6 - z * .6), P(bia, .1, .3, 1.6 - z * .6), P(bia, 0, .25, 0), P(bia, 0, .25, 0), 0); return { ...D2V, vig: .7 }; }; }),
];

// ------------------------------------------------------------------ INFOGRÁFICOS 3D (O negativo, 2%, estoque)
/** Bonequinho simples (pino) para multidões. */
function pino(cor) { const g = new THREE.Group(); g.add(cyl(.11, .14, .42, cor, 0, .21, 0, { seg: 10, out: .01 })); g.add(sph(.11, cor, 0, .55, 0, { seg: 12, out: .01 })); return g; }
function palcoVermelho(c, o = {}) { const S = L.palcoPreto(c, { amb: o.amb ?? .4 }); const r = new THREE.PointLight('#FF3A3A', 4, 8, 1.4); r.position.set(0, 3, 1.5); c.add(r); return S; }
const bolsaGig = (c, s = 6) => { const b = L.bolsaSangue(1); b.scale.setScalar(s); c.add(b); return b; };
export const INFO = [
  // 161.7–164.6 "O sangue O negativo é chamado de doador universal": a bolsa gigante girando com um brilho
  cena(161.7, 164.6, { fov: 34, bg: '#0A0204' }, (c) => { palcoVermelho(c); const b = bolsaGig(c); const h = sprite('#FF4A4A', 4, .35); h.position.set(0, 1.0, -1); c.add(h);
    return (t, k, cm) => { b.position.set(0, 1.7 + Math.sin(t * 1.6) * .04, 0); b.rotation.y = Math.sin(t * .8) * .5; h.material.opacity = .25 + .1 * Math.sin(t * 3);
      traj(cm, [-.8, 1.4, 3.2], [.6, 1.2, 2.4], [0, 1.1, 0], [0, 1.1, 0], easeIO(k)); return { bloom: .6, bloomT: .6, vig: .7 }; }; }),
  // 164.6–167.7 "pode ser usado em quase qualquer pessoa numa emergência": a bolsa no centro, linhas de luz até um anel de pessoas
  cena(164.6, 167.7, { fov: 40, bg: '#0A0204' }, (c) => { palcoVermelho(c); const b = bolsaGig(c, 4); const N = 8; const gs = []; for (let i = 0; i < N; i++) { const a = i / N * 2 * PI; const k = ator(c, E.DOADOR(i), Math.sin(a) * 2.4, Math.cos(a) * 2.4, a + PI); gs.push([k, a]); }
    const ls = gs.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 1, 6), new THREE.MeshBasicMaterial({ color: '#FF4A4A', toneMapped: false })); c.add(m); return m; });
    return (t, k, cm, u) => { b.position.set(0, 1.9, 0); b.rotation.y = t * .4; gs.forEach(([g, a], i) => { g.pose(vivo(t, i)); rosto(g, null, t, u > (i * .2 + .3) ? 'feliz' : 'neutro'); });
      ls.forEach((m, i) => { const a = gs[i][1]; const f = clamp((u - i * .2) / .35); const p0 = new THREE.Vector3(0, 1.55, 0), p1 = new THREE.Vector3(Math.sin(a) * 2.2, 1.0, Math.cos(a) * 2.2); const p = p0.clone().lerp(p1, f); m.position.copy(p0.clone().lerp(p, .5)); m.scale.y = Math.max(.001, p0.distanceTo(p)); m.lookAt(p); m.rotateX(PI / 2); m.visible = f > 0; });
      const a = .4 + k * 1.2; fixo(cm, [Math.sin(a) * 5.5, 3.2 - k * .6, Math.cos(a) * 5.5], [0, 1.0, 0]); return { bloom: .6, bloomT: .6, vig: .65 }; }; }),
  // 167.7–169.2 "mas pouca gente tem": as luzes apagam, só uma pessoa fica com luz
  cena(167.7, 169.2, { fov: 36, bg: '#050102' }, (c) => { L.palcoPreto(c, { amb: .12 }); const N = 8; const gs = []; for (let i = 0; i < N; i++) { const k = ator(c, E.DOADOR(i), -2.8 + i * .8, 0, 0); gs.push(k); }
    const sp = new THREE.SpotLight('#FFE0E0', 30, 8, .22, .4, 1.2); sp.position.set(-2.8 + 5 * .8, 4.5, 1); sp.target.position.set(-2.8 + 5 * .8, 0, 0); c.add(sp, sp.target);
    return (t, k, cm) => { gs.forEach((g, i) => { g.pose(vivo(t, i)); rosto(g, null, t, i === 5 ? 'surpreso' : 'tedio'); }); traj(cm, [-1.0, 1.5, 4.2], [-.2, 1.4, 3.6], [0, 1.0, 0], [1.2, 1.1, 0], easeIO(k)); return { vig: .85, exposure: .9 }; }; }),
  // 169.2–173.6 "no Brasil, menos de 2% da população doa sangue com regularidade": 100 bonequinhos, só 2 vermelhos (UI: 100 PESSOAS → 2 DOAM)
  cena(169.2, 173.6, { fov: 38, bg: '#0E0E14' }, (c) => { L.palcoPreto(c, { amb: .5 }); const ps = []; for (let i = 0; i < 100; i++) { const r = Math.floor(i / 10), q = i % 10; const doa = i === 34 || i === 77; const p = pino(doa ? '#E02030' : '#8A8E98'); p.position.set((q - 4.5) * .55, 0, (r - 4.5) * .55); c.add(p); ps.push([p, doa]); }
    const gl = [34, 77].map((i) => { const s = sprite('#FF4040', .9, 0); s.position.copy(ps[i][0].position).setY(.4); c.add(s); return s; });
    return (t, k, cm, u) => { ps.forEach(([p, doa], i) => { p.position.y = doa ? Math.abs(Math.sin(t * 4)) * .06 * smooth(clamp((u - 1.2) / .5)) : 0; p.rotation.y = Math.sin(t + i) * .2; });
      gl.forEach((s) => { s.material.opacity = smooth(clamp((u - 1.2) / .5)) * (.6 + .2 * Math.sin(t * 6)); }); traj(cm, [0, 9, 4.5], [0, 5.2, 6.2], [0, 0, 0], [0, .2, 0], easeIO(k)); return { bloom: .55, bloomT: .6, vig: .6 }; }; }),
  // 173.6–175.6 "então esse estoque vive no limite": a bolsa gigante esvaziando até quase nada (alarme vermelho)
  cena(173.6, 175.6, { fov: 32, bg: '#0A0204' }, (c) => { palcoVermelho(c); const b = bolsaGig(c, 6);
    return (t, k, cm, u) => { b.position.set(0, 1.7, 0); b.nivel(lerp(.9, .08, easeIO(clamp(u / 1.6)))); b.rotation.y = Math.sin(t * 9) * .03 * (u > 1.4 ? 1 : 0); traj(cm, [0, 1.2, 2.6], [0, 1.15, 2.0], [0, 1.05, 0], [0, 1.0, 0], k); return { bloom: .55, bloomT: .6, vig: .8, tint: u > 1.4 && Math.floor(t * 4) % 2 ? '#FFB0B0' : '#FFFFFF' }; }; }),
];

// ------------------------------------------------------------------ DIA 2: AS LIGAÇÕES
/** Vinheta: alguém atendendo o telefone num fundo colorido. */
function vinheta(a, b, def, cor, fx, cada) {
  return cena(a, b, { fov: 30, bg: cor }, (c) => { c.add(new THREE.AmbientLight('#FFFFFF', .55)); const d = new THREE.DirectionalLight('#FFF4E6', 1.4); d.position.set(2, 4, 4); c.add(d);
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), new THREE.MeshToonMaterial({ color: cor })); fundo.position.set(0, 2, -2); c.add(fundo); const chao = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), new THREE.MeshToonMaterial({ color: cor })); chao.rotation.x = -PI / 2; c.add(chao);
    const k = ator(c, def, 0, 0, 0); const cel = L.celularTC({ cor: '#2A2A30' }); c.add(cel); const ex = cada.monta ? cada.monta(c, k) : {};
    return (t, kk, cm, u) => { cada.anima(t, k, cel, u, ex); vai(cm, P(k, .3, .1, 1.6), P(k, .2, .1, 1.2), P(k, 0, .05, 0), P(k, 0, .05, 0), kk); return fx; }; });
}
export const LIGA = [
  // 175.6–179.4 "o Guilherme passou a manhã inteira ligando pra lista, e ninguém atendia": a Bia no balcão com o celular na orelha, relógio correndo
  cena(175.6, 179.4, { fov: 36 }, (c) => { const H = montaHemo(c); const bia = ator(c, E.BIA, 1.95, -.95, 0); const cel = L.celularTC(); c.add(cel); const li = L.folha((x, W, Hh) => L.drawLista(x, W, Hh, 1, 0)); li.position.set(1.3, 1.116, -1.1); c.add(li);
    return (t, k, cm, u) => { H.led(t); atende(H, t, 'tedio'); const hh = 8 + u * 1.0; H.rel.hora(Math.floor(hh), (hh % 1) * 60); bia.place(1.95, -.95, 0, -.3); const base = { ...vivo(t, 2), lean: 10, shL: [40, 6], elL: 40 }; bia.pose(base); celOrelha(bia, cel, base);
      rosto(bia, null, t, Math.floor(u / 1.2) % 2 ? 'tedio' : 'preocupado', { look: [.3, .4] }); const a = -.9 + k * 1.4; fixo(cm, [1.95 + Math.sin(a) * 2.2, 1.7, -.95 + Math.cos(a) * 2.2], [1.8, 1.2, -1.0]); return D2; }; }),
  // 179.4–180.2 "caixa postal": close no rosto cansado (tela: caixa postal)
  cena(179.4, 180.2, { fov: 28 }, (c) => { const H = montaHemo(c); const bia = ator(c, E.BIA, 1.95, -.95, 0); const cel = L.celularTC(); c.add(cel);
    return (t, k, cm) => { H.led(t); bia.place(1.95, -.95, 0, -.3); const base = { ...vivo(t, 2), lean: 10 }; bia.pose(base); celOrelha(bia, cel, base); rosto(bia, null, t, 'tedio', { look: [0, .5], blink: .4 });
      vai(cm, P(bia, .25, .25, 1.0), P(bia, .2, .25, .85), P(bia, -.05, .22, 0), P(bia, -.05, .22, 0), k); return D2; }; }),
  // 180.2–181.2 "número errado": um pizzaiolo atende no meio da massa
  vinheta(180.2, 181.2, { ...E.DOADOR(4), camisa: '#F4F1EA' }, '#E8A040', { sat: 1.1 }, { monta: (c, k) => { const ch = L.chapeu('#F4F4F4'); c.add(ch); return { ch }; },
    anima: (t, k, cel, u, ex) => { const b = soma(vivo(t, 3), { shL: [50, 10], elL: 60 }); k.pose(b); celOrelha(k, cel, b); rosto(k, null, t, 'desconfiado', { mouth: { open: .3 + .2 * Math.sin(t * 9) } }); ex.ch.position.set(...P(k, 0, .56, 0)); ex.ch.rotation.set(0, 0, .15); } }),
  // 181.2–183.9 "um senhor que achou que era golpe e desligou xingando": um senhor bravo sacudindo o punho e desligando
  vinheta(181.2, 183.9, { ...E.DOADOR(6), rugas: true, corCabelo: '#D8D8D8', cabelo: 'careca' }, '#6A8AC8', { sat: 1.05 }, {
    anima: (t, k, cel, u) => { const b = soma(vivo(t, 1, 1.4), { shL: [120 + Math.sin(t * 14) * 18, 20], elL: 100 }); k.pose(b); if (u < 2.0) celOrelha(k, cel, b); else { cel.position.set(...P(k, -.2, -.6, .3)); cel.rotation.set(-.6, 0, 0); }
      rosto(k, null, t, 'bravo', { mouth: { open: .25 + .35 * Math.abs(Math.sin(t * 10)) } }); } }),
  // 183.9–187.2 "até que ele teve uma ideia que a Bia de verdade nunca teria": lampadinha, olhos arregalam, sorriso
  cena(183.9, 187.2, { fov: 32 }, (c) => { const H = montaHemo(c); const bia = ator(c, E.BIA, 1.95, -.95, 0); const lp = sprite('#FFF2A0', .5, 0); c.add(lp);
    return (t, k, cm, u) => { H.led(t); atende(H, t, 'tedio'); bia.place(1.95, -.95, 0, -.7); bia.pose(soma(vivo(t, 2), { lean: 12, shL: [50, 8], elL: 90, shR: [50, 8], elR: 90 }, u > 1.0 ? { lean: -4, headX: -10 } : {})); const id = u > 1.0;
      rosto(bia, null, t, id ? 'feliz' : 'tedio', { look: id ? [0, .4] : [0, -.3], mouth: id ? { smile: .8, open: .15 } : undefined }); squash(bia, t, 184.9, 1.3); const lpp = P(bia, 0, .78, 0); lp.position.set(...lpp); lp.material.opacity = id ? .9 : 0; lp.scale.setScalar(id ? .35 + .08 * Math.sin(t * 8) : .01);
      vai(cm, P(bia, .5, .2, 1.8), P(bia, .25, .25, 1.1), P(bia, 0, .35, 0), P(bia, 0, .4, 0), easeIO(k)); return { ...D2, bloom: .55 }; }; }),
  // 187.2–188.3 "pegou o celular dela": a mão agarra o celular do balcão (close)
  cena(187.2, 188.3, { fov: 30, perto: true }, (c) => { const H = montaHemo(c); const bia = ator(c, E.BIA, 1.95, -.95, 0); const cel = L.celularTC(); c.add(cel);
    return (t, k, cm, u) => { H.led(t); bia.place(1.95, -.95, 0, -.3); const base = { ...vivo(t, 2), lean: 18 }; bia.pose(base); const pc = [1.42, 1.113, -1.05]; const g = smooth(clamp((u - .3) / .3));
      const alvo = mixP(pc, P(bia, .05, -.3, .4), smooth(clamp((u - .6) / .4))); alcanca(bia, 'R', alvo, base, { cot: 20 }); if (g < 1) { cel.position.set(...pc); cel.rotation.set(-PI / 2, 0, .3); } else { cel.position.set(...alvo); cel.rotation.set(-.9, PI, 0); }
      rosto(bia, null, t, 'feliz', { mouth: { smile: .6 } }); traj(cm, [2.75, 1.5, -.2], [2.7, 1.55, -.25], [1.42, 1.15, -1.05], [1.6, 1.3, -.95], k); return D2; }; }),
  // 188.3–190.6 "subiu numa cadeira no meio da recepção": sobe na cadeira de plástico, contra-plongée
  cena(188.3, 190.6, { fov: 40 }, (c) => { const H = montaHemo(c); const ks = espera(c, H, [6, 8, 10, 11]); const CD = H.cadeiras[2]; const bia = ator(c, E.BIA, CD.x + .4, CD.z, 0); const cel = L.celularTC(); c.add(cel);
    return (t, k, cm, u) => { H.led(t); atende(H, t, 'desconfiado'); sentaEspera(ks, t, { olhaCima: 15 * smooth(clamp(u / 1.2)), emo: 'desconfiado' }); const s = smooth(clamp((u - .3) / .7)); const up = Math.sin(s * PI) * .12;
      bia.place(CD.x + .35 * (1 - s), CD.z, s * .45 + up, 0); bia.pose(s < 1 ? { knR: 90 * Math.sin(s * PI), hipR: [80 * Math.sin(s * PI), 4], lean: 10 * Math.sin(s * PI), shL: [40, 30], elL: 30, shR: [30, 10], elR: 60 } : soma(vivo(t, 2), { shR: [30, 10], elR: 60 }));
      cel.position.set(...PM(bia, 'R', 0, -.07, .02)); cel.rotation.set(-.4, 0, 0); rosto(bia, null, t, 'feliz', { mouth: { smile: .7 } });
      traj(cm, [CD.x + 1.5, .5, CD.z + .65], [CD.x + 1.2, .55, CD.z + .6], [CD.x, 1.1, CD.z], [CD.x, 1.6, CD.z], easeIO(k), -.08); return D2; }; }),
  // 190.6–191.6 "e gravou um vídeo": ergue o celular pra selfie (REC — UI)
  cena(190.6, 191.6, { fov: 34 }, (c) => { const H = montaHemo(c); const CD = H.cadeiras[2]; const bia = ator(c, E.BIA, CD.x, CD.z, 0); const cel = L.celularTC(); c.add(cel); const ks = espera(c, H, [6, 8, 10, 11]);
    return (t, k, cm, u) => { H.led(t); sentaEspera(ks, t, { olhaCima: 15, emo: 'surpreso' }); bia.place(CD.x, CD.z, .45, 0); const base = soma(vivo(t, 2), { shL: [20, 10], elL: 20 }); bia.pose(base); const e = smooth(clamp(u / .5)); celNoRosto(bia, cel, base, { d: .55, y: lerp(-.25, .1, e) });
      vai(cm, P(bia, -.8, .0, 1.6), P(bia, -.6, .1, 1.4), P(bia, 0, 0, 0), P(bia, 0, .1, 0), k); return D2; }; }),
];

// ------------------------------------------------------------------ DIA 2: O VÍDEO DA BIA (fala gb)
const naCadeira = (c) => { const H = montaHemo(c); const CD = H.cadeiras[2]; const bia = ator(c, E.BIA, CD.x, CD.z, 0); const cel = L.celularTC(); c.add(cel); const ks = espera(c, H, [6, 8, 10, 11]); return { H, CD, bia, cel, ks }; };
const falaVideo = (S, t, o = {}) => { S.H.led(t); atende(S.H, t, 'surpreso'); sentaEspera(S.ks, t, { olhaCima: 15, emo: o.emo || 'surpreso' }); S.bia.place(S.CD.x, S.CD.z, .45, 0); const g = Math.sin(t * 2.3);
  const base = soma(vivo(t, 2, 1.3), { shL: [40 + g * 20, 20], elL: 60 + g * 20, headZ: g * 4 }); S.bia.pose(base); celNoRosto(S.bia, S.cel, base, { d: .46, y: .05 }); rosto(S.bia, 'gb', t, o.emoB || 'preocupado'); };
export const VIDEO = [
  // 191.6–195.4 "Gente, eu sei que ninguém aguenta mais vídeo pedindo coisa": a visão da câmera do celular (selfie)
  cena(191.6, 195.4, { fov: 62, perto: true }, (c) => { const S = naCadeira(c);
    return (t, k, cm) => { falaVideo(S, t, { emoB: 'feliz' }); S.cel.visible = false; const cp = S.cel.position.toArray(); vai(cm, P(S.bia, .06, .34, 1.05), P(S.bia, .04, .33, .95), P(S.bia, 0, .2, 0), P(S.bia, 0, .2, 0), k, Math.sin(t * 3) * .03); return { ...D2, sat: 1.2, bloom: .2 }; }; }),
  // 195.4–200.0 "mas tem um menino de 17 anos precisando de sangue O negativo em cinco dias": plano aberto, gente olhando pra ela
  cena(195.4, 200.0, { fov: 40 }, (c) => { const S = naCadeira(c);
    return (t, k, cm) => { falaVideo(S, t); traj(cm, [S.CD.x + 2.6, 1.5, S.CD.z + 3.2], [S.CD.x + 1.6, 1.6, S.CD.z + 3.4], [S.CD.x, 1.5, S.CD.z], [S.CD.x, 1.6, S.CD.z], easeIO(k)); return D2; }; }),
  // 200.0–204.6 "se você tem 16 anos ou mais, pesa mais de 50 quilos e é O negativo": selfie mais perto, ela contando nos dedos
  cena(200.0, 204.6, { fov: 58, perto: true }, (c) => { const S = naCadeira(c);
    return (t, k, cm) => { falaVideo(S, t); S.cel.visible = false; const cp = S.cel.position.toArray(); vai(cm, P(S.bia, -.06, .3, .9), P(S.bia, -.04, .3, .8), P(S.bia, 0, .22, 0), P(S.bia, 0, .22, 0), k, Math.sin(t * 2.5) * .04); return { ...D2, sat: 1.2, bloom: .2 }; }; }),
  // 204.6–209.9 "vem pro hemocentro, é uma hora da sua vida e pode salvar até quatro, compartilha": de baixo, heroico, LED vermelho atrás
  cena(204.6, 209.9, { fov: 36 }, (c) => { const S = naCadeira(c);
    return (t, k, cm) => { falaVideo(S, t, { emoB: 'feliz' }); traj(cm, [S.CD.x - .7, .45, S.CD.z + .75], [S.CD.x - .2, .5, S.CD.z + .7], [S.CD.x, 1.9, S.CD.z], [S.CD.x, 1.8, S.CD.z], easeIO(k), .05); return { ...D2, bloom: 0, exposure: .88 }; }; }),
];

// ------------------------------------------------------------------ DIA 2: POSTOU, 80 MIL, MEIA-NOITE 2
export const POSTA = [
  // 209.9–212.9 "ele postou no perfil da Bia, que tinha 300 seguidores": close na tela, o dedo aperta PUBLICAR
  cena(209.9, 212.9, { fov: 28, perto: true }, (c) => { const H = montaHemo(c); const bia = ator(c, E.BIA, .2, 1.0, PI); const cel = L.celularTC(); c.add(cel);
    return (t, k, cm, u) => { H.led(t); bia.place(.2, 1.0, 0, PI); const base = soma(vivo(t, 2), { headX: 20 }); bia.pose(base); celNoRosto(bia, cel, base, { d: .38, y: -.05, duas: true }); const ok = u > 1.8; cel.tela(ok ? 'p1' : 'p0', telaPerfil(ok ? 1 : 0));
      rosto(bia, null, t, ok ? 'feliz' : 'preocupado', { look: [0, -.5] }); const cp = cel.position.toArray(); vai(cm, mixP(cp, P(bia, 0, .3, 0), .55), mixP(cp, P(bia, 0, .3, 0), .4), cp, cp, easeIO(k)); return { ...D2, focus: .3, range: .15, blur: 5 }; }; }),
  // 212.9–216.6 "e quando foi dormir, o vídeo tinha 80 mil visualizações": deitada no escuro, luz do celular no rosto, número subindo
  cena(212.9, 216.6, { fov: 30, perto: true }, (c) => { L.quartoBia(c); const b = ator(c, E.BIA_PIJ, 0, 0, 0); deitado(b, BIA_BED.x, .38, BIA_BED.z + .62, 0); b.noChao = true; edredom(c); const cel = L.celularTC(); c.add(cel); const lz = new THREE.PointLight('#BFD8FF', .3, 1.0, 2); c.add(lz);
    return (t, k, cm, u) => { const base = respira(t); b.pose(base); celNoRosto(b, cel, base, { d: .4, y: .2 }); const n = Math.round(80000 * Math.pow(easeIO(clamp(u / 3.0)), 1.6)); cel.tela('v' + Math.floor(n / 137), telaViews(n));
      lz.position.set(...P(b, 0, .2, .3)); rosto(b, null, t, 'surpreso', { look: [0, 0] }); const cp = cel.position.toArray(); vai(cm, P(b, .7, .6, 1.0), P(b, .55, .55, .85), mixP(cp, P(b, 0, .3, 0), .5), mixP(cp, P(b, 0, .3, 0), .3), k);
      return { tint: '#B8C4F0', exposure: .7, vig: .8, sat: .85, bloom: .15, bloomT: .85 }; }; }),
  // 216.6–220.0 meia-noite 2 (bipe 217.6, flash 218.2 — UI)
  meiaNoite(216.6, 220.0, (c) => { L.quartoBia(c); const k = biaCama(c); edredom(c); return { k, upd: (t) => k.pose(respira(t)) }; }, { fecha: 217.5, d0: .95, d1: .5, lado: -1 }),
];

// ------------------------------------------------------------------ DIA 3: QUARTO DO RAFA
const RX = -.8, RZ = -.4;
const rafaColchao = (c, def = E.RAFA) => { const k = ator(c, def, 0, 0, 0); deitado(k, RX, .02, RZ + .5, 0); k.noChao = true; return k; };
const coberta = (c) => { const l = new THREE.Mesh(new THREE.BoxGeometry(1.0, .16, 1.1), new THREE.MeshToonMaterial({ color: '#3A4458' })); l.position.set(RX, .3, RZ + .4); c.add(l); return l; };
export const DIA3 = [
  // 220.0–222.0 "dia três": quarto cinza-azul, câmera desce pela parede até o colchão no chão
  cena(220.0, 222.0, { fov: 40 }, (c) => { const Q = L.quartoRafa(c); const r = rafaColchao(c); coberta(c);
    return (t, k, cm) => { Q.sacoAnda(t, .3); r.pose(respira(t)); rosto(r, null, t, 'sono', { blink: 1 }); traj(cm, [1.2, 2.3, 1.6], [.6, 1.4, 1.0], [-.8, .9, -1.2], [-.8, .3, -.8], easeIO(k)); return D3; }; }),
  // 222.0–224.6 "ele abre o olho e reconhece o quarto antes de reconhecer o corpo": olho abre, câmera gira olhando o teto e as paredes
  cena(222.0, 224.6, { fov: 30 }, (c) => { const Q = L.quartoRafa(c); const r = rafaColchao(c); coberta(c);
    return (t, k, cm) => { Q.sacoAnda(t, .3); r.pose(respira(t)); const ab = clamp((t - 222.2) / .4); rosto(r, null, t, 'desconfiado', { blink: 1 - ab, look: [Math.sin(t * 1.5) * .6, .2] });
      vai(cm, P(r, .3, .34, .85), P(r, .22, .33, .6), P(r, .1, .3, .26), P(r, .1, .3, .26), easeIO(k)); return { ...D3, focus: .75, range: .2, blur: 6 }; }; }),
  // 224.6–225.7 "pôster de time": chicote até o pôster
  cena(224.6, 225.7, { fov: 34 }, (c) => { const Q = L.quartoRafa(c); const r = rafaColchao(c); coberta(c);
    return (t, k, cm, u) => { Q.sacoAnda(t, .3); r.pose(respira(t)); const w = easeOut(clamp(u / .3)); traj(cm, [-.4, 1.4, .4], [-.5, 1.55, -.3], mixP([1.3, 1.2, -1], [-.6, 1.7, -1.8], w), [-.6, 1.7, -1.8], 0); return D3; }; }),
  // 225.7–227.1 "saco de pancada no canto": o saco balançando, câmera girando em volta
  cena(225.7, 227.1, { fov: 36 }, (c) => { const Q = L.quartoRafa(c);
    return (t, k, cm) => { Q.sacoAnda(t, 1.2); const a = -.5 + k * .9; fixo(cm, [1.3 + Math.sin(a) * 1.6, 1.4, -1.0 + Math.cos(a) * 1.6], [1.3, 1.5, -1.0]); return D3; }; }),
  // 227.1–230.1 "e no espelho, a última cara que ele queria ver": ele levanta e anda até o espelho, câmera atrás do ombro
  cena(227.1, 230.1, { fov: 38 }, (c) => { const Q = L.quartoRafa(c); const r = ator(c, E.RAFA, 0, .55, PI / 2); coberta(c);
    return (t, k, cm, u) => { Q.sacoAnda(t, .5); const q = clamp(u / 2.2); const x = lerp(-.3, 1.15, easeOut(q)); r.place(x, .55, 0, PI / 2); r.pose(q < 1 ? andar(t, { f: 1.6 }) : vivo(t, 3)); rosto(r, null, t, 'sono', { look: [0, 0] });
      traj(cm, [x - 1.3, 1.95, 1.55], [x - .9, 1.9, 1.35], [1.87, 1.4, .5], [1.87, 1.45, .55], easeIO(k)); return D3; }; }),
  // 230.1–232.2 "o Rafa": o reflexo (2 quadros do Guilherme em 230.8) e o susto — cartão do corpo (UI)
  cena(230.1, 232.2, { fov: 30 }, (c) => { const Q = L.quartoRafa(c); const r = lembraPose(ator(c, E.RAFA, 1.2, .55, PI / 2)); const A = almaGui(c, E.GUI);
    return (t, k, cm) => { Q.sacoAnda(t, .3); r.place(1.2, .55, 0, PI / 2); r.pose(soma(vivo(t, 3), t > 230.9 ? { lean: -10, shL: [30, 20], shR: [30, 20], elL: 90, elR: 90 } : {})); rosto(r, null, t, t > 230.9 ? 'medo' : 'surpreso'); squash(r, t, 230.95, 1.3);
      A.segue(r, t); Q.esp.alma(almaOn(t, 230.8), r, A.k, A.brilho); vai(cm, [.5, 1.68, .98], [.58, 1.66, .92], [1.87, 1.5, .42], [1.87, 1.52, .45], k); return D3; }; }),
];

// ------------------------------------------------------------------ LEMBRANÇAS DO BULLYING (preto e branco azulado)
const MEMO_R = { ...MEMO, sat: .25, tint: '#D8E0F0', vig: .7, bloom: .25, bloomT: .85, exposure: .86 };
const mochilaG = () => { const g = new THREE.Group(); g.add(rb(.3, .38, .16, '#2E5AA8', 0, 0, 0, { out: .008, r: .05 })); g.add(bx(.2, .12, .03, '#24488A', 0, -.06, .09)); return g; };
export const BULLY = [
  // 232.2–233.9 "o menino que desde o sexto ano escondia a mochila dele": o Rafa segura a mochila no alto, o Guilherme pulando pra alcançar
  cena(232.2, 233.9, { fov: 40, perto: true }, (c) => { const S = L.corredorEscola(c); const r = ator(c, E.RAFA, .25, -1.5, -PI / 2); const g = ator(c, E.GUI, -.7, -1.5, PI / 2); const m = mochilaG(); c.add(m);
    return (t, k, cm, u) => { r.place(.25, -1.5, 0, -PI / 2); r.pose(soma(vivo(t, 1), { shL: [168, 70], elL: 6, lean: -4 })); rosto(r, null, t, 'feliz', { mouth: { smile: .8, open: .3 } }); m.position.set(...PM(r, 'L', 0, .12, 0));
      const pj = Math.max(0, Math.sin(t * 7)); g.place(-.7, -1.5, pj * .12, PI / 2); g.pose({ shR: [160, 30], elR: 15, shL: [60, 10], elL: 30, knL: 20 * (1 - pj), knR: 20 * (1 - pj) }); rosto(g, null, t, 'triste', { look: [0, .6] });
      traj(cm, [-.45, 1.25, 1.6], [-.15, 1.3, 1.35], [-.2, 1.6, -1.5], [-.2, 1.65, -1.5], k); return MEMO_R; }; }),
  // 233.9–235.4 "empurrava ele no corredor": empurrão contra os armários (CLAC)
  cena(233.9, 235.4, { fov: 36 }, (c) => { const S = L.corredorEscola(c); const r = ator(c, E.RAFA, .3, -.6, -PI / 2); const g = ator(c, E.GUI, -.4, -.6, PI / 2);
    return (t, k, cm, u) => { const h = smooth(clamp((u - .35) / .2)); r.place(.25 - h * .15, -.6, 0, -PI / 2); r.pose({ shL: [80, 8], shR: [80, 8], elL: 20 * (1 - h), elR: 20 * (1 - h), lean: 10 * h }); rosto(r, null, t, 'bravo');
      g.place(-.45 - h * .3, -.6, 0, PI / 2); g.pose({ lean: -16 * h, shL: [30, 30], shR: [30, 30], elL: 50, elR: 50 }); rosto(g, null, t, h > .5 ? 'medo' : 'neutro'); squash(g, t, 234.45, 1);
      fixo(cm, [.4, 1.5, 1.3], [-.4, 1.2, -.6]); if (u > .5) chacoalha(cm, .04 * Math.max(0, 1 - (u - .5) * 3), t, 16); return MEMO_R; }; }),
  // 235.4–237.5 "e chamava ele de palito": o Rafa rindo e apontando, o Guilherme de cabeça baixa (PALITO — UI)
  cena(235.4, 237.5, { fov: 34 }, (c) => { const S = L.corredorEscola(c); const r = ator(c, E.RAFA, .4, -1.1, -PI / 2); const g = ator(c, E.GUI, -.7, -1.2, PI / 2); const al = [1, 2].map((i) => ator(c, E.ALUNO(i), .9 + i * .4, -1.7, -PI * .7));
    return (t, k, cm) => { r.place(.4, -1.1, 0, -PI / 2); r.pose(soma(rir(t), { shR: [90, 6], elR: 5 })); rosto(r, null, t, 'feliz', { mouth: { open: .4 + .3 * Math.abs(Math.sin(t * 9)), smile: 1 } });
      al.forEach((a, i) => { a.pose(rir(t + i)); rosto(a, null, t, 'feliz', { mouth: { open: .3, smile: .8 } }); }); g.place(-.75, -1.2, 0, PI / 2); g.pose({ ...G.maosBolso, headX: 25 }); rosto(g, null, t, 'triste', { look: [0, -.6] });
      traj(cm, [-.3, 1.45, 1.7], [-.2, 1.4, 1.45], mixP(P(g, 0, .1, 0), P(r, 0, .1, 0), .4), mixP(P(g, 0, .1, 0), P(r, 0, .1, 0), .3), easeIO(k)); return MEMO_R; }; }),
];

export const ATO_B = [...FIM1, ...DIA2, ...HEMO, ...PEDIDO, ...INFO, ...LIGA, ...VIDEO, ...POSTA, ...DIA3, ...BULLY];
export { telaReflexo, celNoRosto, celOrelha };
