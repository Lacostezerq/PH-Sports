// BLOCO A — sala de crise (03:40), a gravação do Dante levando tiros, o general, a caixa Fênix e o flashback de 1990 (linhas 0 a 3).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, clamp, lerp, smooth, easeIO, sprite, P, PM, PR, seq, F, T, tela2D, orbita, move, poeira, vivoF, G,
  CRISE, NOVENTA, ss, tomba, dePe, sentado, linhasVHS, treme, ofego } from './fx_comum.js';
import * as L from './fx_lugares.js';
import * as E from './fx_elenco.js';
import * as X from './fx_pecas.js';
import { garagem } from './an_lugares.js';

const PI = Math.PI;
const CCTV = { cctv: 1, vig: .55, sat: .9, tint: '#B8FFC8' };
const VHS = { ...NOVENTA };

// ------------------------------------------------------------------ telas (2D)
/** Imagem verde de câmera de segurança no telão (miniatura do que a gente vê em tela cheia). */
export function telaCam(x, w, h, t, o = {}) { x.fillStyle = '#041A0C'; x.fillRect(0, 0, w, h); const tm = (o.t0 ?? 0) + t;
  x.strokeStyle = '#2AC86A'; x.lineWidth = 2; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(w * .1 + i * w * .16, h * .95); x.lineTo(w * .3 + i * w * .08, h * .55); x.stroke(); }
  const caido = o.caido ? 1 : 0; x.fillStyle = '#9AF0B8'; x.save(); x.translate(w * .5, h * .74); x.rotate(-caido * 1.5); x.fillRect(-14, -70, 28, 60); x.beginPath(); x.arc(0, -84, 14, 0, 7); x.fill(); x.restore();
  x.fillStyle = '#9AF0B8'; x.font = '700 26px "IBM Plex Mono"'; x.textAlign = 'left'; x.fillText('CAM 04  ●REC', 20, 36); x.textAlign = 'right'; x.fillText('02:31:' + String(Math.floor(tm * 7) % 60).padStart(2, '0'), w - 20, 36);
  for (let y = 0; y < h; y += 5) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, y, w, 2); } }
/** Ficha de dossiê no telão (foto de 1990 e print de hoje). */
function telaFicha(x, w, h, t, k) { x.fillStyle = '#081830'; x.fillRect(0, 0, w, h); x.fillStyle = '#3AA8FF'; x.font = '900 44px Inter'; x.textAlign = 'left'; x.fillText('GSI · ALVO PRIORITÁRIO', w / 2 - 280, 90);
  const fot = (cx, cor, txt) => { x.fillStyle = '#E8ECF0'; x.fillRect(cx - 150, 130, 300, 380); X.retratoDante(x, cx - 136, 144, 272, 300, cor); x.fillStyle = '#1A1A20'; x.font = '800 34px Inter'; x.textAlign = 'center'; x.fillText(txt, cx, 488); };
  fot(w * .3, 'pb', '1990'); fot(w * .7, 'cor', '2026'); x.fillStyle = '#FF3A3A'; x.font = '900 34px Inter'; x.textAlign = 'center'; x.fillText('=', w / 2, 320); }

// ------------------------------------------------------------------ SALA DE CRISE
const OF = [[1, 0], [2, 2], [5, 4], [6, 6]]; // cadeiras ocupadas [lugar, seed]
/** Sala de crise: general de pé na cabeceira (0, 1.95) olhando o telão; 4 oficiais sentados. fn(Q) → U. o.telao = draw(x,w,h,t). */
function crise(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 38, bg: '#020410' }, (c) => {
    const S = L.salaCrise(c, { telao: o.telao || ((x, w, h, t) => telaCam(x, w, h, t)) }); const ge = ator(c, E.GENERAL, 0, 1.95, PI);
    const ofs = OF.map(([i, sd], j) => { const [x, z, ry] = S.lugares[i]; const k = ator(c, E.OFICIAL(j), x, z, ry); k.place(x, z, .48 - .28, ry); k.sombra.visible = false; k.sd = sd; return k; });
    const ar = poeira(c, [0, 1.5, 0, 7, 2, 6], { n: 60, op: .25, cor: '#9CC8FF' }); const Q = { S, ge, ofs, c };
    const U = fn(Q);
    return (t, k, cm, u) => { ar(t); S.upd(t, o.alarme ?? 1); ofs.forEach((of, j) => { if (Q.semOf) return; of.pose(soma(sentado({ shL: [40, 8], shR: [40, 8], elL: 70, elR: 70 }), vivoS(t, of.sd, 1.2), { headY: Math.sin(t * .4 + j) * 10 })); rosto(of, null, t, j % 2 ? 'preocupado' : 'surpreso', { look: [0, .2] }); });
      return { ...CRISE, ...(U(t, k, cm, u) || {}) }; };
  });
}
/** Gravação da câmera de segurança em tela cheia (garagem, verde). fn(Q) → U. Dante em (0, 0, 0) de frente pra câmera (z+). */
function grav(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 44, bg: '#000' }, (c) => { const GA = garagem(c); GA.carro.g.visible = false; const da = ator(c, E.DANTE, 0, 0, 0); const cl = X.clarao(c); const rg = X.regen(c, { cor: 'dante', seed: 3 });
    const luz = new THREE.PointLight('#E8FFE8', 6, 10, 1.2); luz.position.set(0, 2.6, 1); c.add(luz); const Q = { da, cl, rg, c }; const U = fn(Q);
    return (t, k, cm, u) => ({ ...CCTV, ...(U(t, k, cm, u) || {}) }); });
}
/** Câmera de vigilância fixa no alto (canto da garagem), com leve zoom digital. */
const camVig = (cm, k, alvo = [0, 1, 0], z = 0) => { const p = [1.3 - z * .3, 2.5 - z * .4, 2.6 - z]; move(cm, p, [p[0] - .2, p[1], p[2] - .3], alvo, alvo, k, { viva: 0 }); };

export const CRISE_A = seq([
  // "E se você ganhasse os poderes do Deadpool?": escuro, o alarme vermelho acende a sala (título entra na tela)
  [0, (a, b) => crise(a, b, (Q) => (t, k, cm, u) => { Q.ge.pose(soma(G.bracoCruzado, vivo(t, 1, 1.2))); rosto(Q.ge, null, t, 'bravo', { look: [0, .2] });
    move(cm, [0, 3.2, 5.4], [.6, 2.6, 4.2], [0, 1.2, -1], [0, 1.4, -2], k); const acende = ss(u, .5, .6); return { exposure: lerp(.25, 1.05, acende), bloom: .9 }; })],
  // "Brasília, sala de crise do Gabinete de Segurança Institucional": mesa oval, telas, farda e terno, luz girando
  [F(0, 'brasilia'), (a, b) => crise(a, b, (Q) => (t, k, cm) => { Q.ge.pose(soma(G.maosCintura, vivo(t, 1, 1.4))); rosto(Q.ge, null, t, 'bravo', { look: [0, .2] });
    orbita(cm, [0, 1.1, -.5], [6.2, 5.2], [2.6, 2.1], -55, -20, k); return {}; })],
  // "três e quarenta da madrugada": relógio digital vermelho 03:40
  [F(0, 'tres e quarenta'), (a, b) => crise(a, b, (Q) => (t, k, cm) => { Q.ge.pose(vivoF(t, 1)); rosto(Q.ge, null, t, 'bravo');
    const r = Q.S.rel.position; move(cm, [r.x - .9, r.y - .3, r.z + 2.2], [r.x - .5, r.y - .15, r.z + 1.4], [r.x, r.y, r.z], [r.x, r.y, r.z], k, { treme: .004, t }); return { bloom: .8 }; })],
  // "numa tela na parede, um vídeo de câmera de segurança": a câmera entra no telão verde
  [F(0, 'numa tela'), (a, b) => crise(a, b, (Q) => (t, k, cm) => { Q.ge.pose(soma(G.apontar, vivo(t, 1, 1))); rosto(Q.ge, null, t, 'bravo', { look: [0, .2] });
    move(cm, [1.4, 1.7, 2.6], [.1, 1.85, -1.6], [0, 1.6, -3.4], [0, 1.85, -3.8], k, { ease: 'out' }); return {}; })],
  // "um homem de jaqueta cinza": em tela cheia, a gravação verde — o Dante andando na garagem
  [F(0, 'um homem de'), (a, b) => grav(a, b, (Q) => (t, k, cm, u) => { Q.da.root.position.set(0, 0, lerp(-3, -.6, k)); Q.da.pose(soma({ ...vivoS(t, 2, .8) }, require_andar(t))); rosto(Q.da, null, t, 'neutro', { blink: 0 });
    camVig(cm, k, [0, 1, -1.5]); return {}; })],
  // "leva três tiros no peito": três clarões no peito (estilizado), ele recua
  [F(0, 'leva tres tiros'), (a, b) => grav(a, b, (Q) => { const T3 = [.15, .55, .95]; return (t, k, cm, u) => { const hit = T3.reduce((m, s) => (u >= s && u < s + .2 ? 1 - (u - s) / .2 : m), 0); const n = T3.filter((s) => u >= s).length;
    Q.da.root.position.set(0, 0, -.6 - n * .08 - hit * .06); Q.da.pose({ lean: -8 * n - hit * 14, headX: -10 * hit, shL: [30 + hit * 30, 20], shR: [30 + hit * 30, 20], elL: 40, elR: 40 }); rosto(Q.da, null, t, 'neutro', { blink: hit > .5 ? 1 : 0 });
    T3.forEach((s) => Q.cl(P(Q.da, 0, -.55, .25), u - s)); camVig(cm, k, [0, 1, -1], .4); return { exposure: 1 + hit * .5 }; }; })],
  // "cai": cai de costas no chão
  [F(0, 'cai'), (a, b) => grav(a, b, (Q) => (t, k, cm, u) => { const n = easeIO(clamp(u / .45)); tomba(Q.da, n, -1, 0, -.9); Q.da.pose({ shL: [lerp(30, 70, n), 40], shR: [lerp(30, 70, n), 40], elL: 20, elR: 20, headX: -10 }); rosto(Q.da, null, t, 'neutro', { blink: 1, vivo: false });
    camVig(cm, k, [0, .5, -1.2], .6); return {}; })],
  // "e quarenta e um segundos depois": imagem acelerada (o relógio da gravação corre) — ele parado no chão
  [F(0, 'e quarenta e um'), (a, b) => grav(a, b, (Q) => (t, k, cm, u) => { tomba(Q.da, 1, -1, 0, -.9); Q.da.pose({ shL: [70, 40], shR: [70, 40], elL: 20, elR: 20, headX: -10 }); rosto(Q.da, null, t, 'neutro', { blink: 1, vivo: false });
    camVig(cm, 0, [0, .3, -1.2], .6); const ff = Math.sin(t * 60) > .6 ? 1 : 0; return { exposure: .9 + ff * .1 }; })],
  // "levanta": ele levanta devagar, estalando o pescoço
  [F(0, 'levanta'), (a, b) => grav(a, b, (Q) => (t, k, cm, u) => { const n = 1 - easeIO(clamp(u / 1.1)); if (n > .01) tomba(Q.da, n, -1, 0, -.9); else dePe(Q.da); const est = ss(u, 1.1, .3) * (1 - ss(u, 1.6, .3));
    Q.da.pose({ ...soma({ shL: [lerp(10, 70, n), 14], shR: [lerp(10, 70, n), 14], elL: 20, elR: 20 }, vivoS(t, 2, .6)), headZ: est * 28, headX: -est * 6 }); rosto(Q.da, null, t, 'neutro', { blink: 0 });
    camVig(cm, k, [0, lerp(.4, 1.3, 1 - n), -1], .8); return {}; })],
  // "tira uma bala do próprio peito com dois dedos": close na gravação, brilho vermelho-escuro
  [F(0, 'tira uma bala'), (a, b) => grav(a, b, (Q) => { const bala = X.balaPeq(); Q.c.add(bala); return (t, k, cm, u) => { Q.da.root.position.set(0, 0, -.9); const pu = ss(u, .3, .8);
    Q.da.pose({ shR: [lerp(30, 55, pu), lerp(-20, -45, pu)], elR: lerp(110, 135, pu), headX: 18, lean: -2, shL: [10, 10], elL: 20 }); rosto(Q.da, null, t, 'neutro', { blink: 0, look: [0, -.6] }); const m = PM(Q.da, 'R', 0, -.07, .03);
    bala.position.set(m[0], m[1], m[2]); bala.visible = u > .3; Q.rg(P(Q.da, 0, -.55, .22), u - .25, .8); const pe = P(Q.da, 0, -.3, 0); move(cm, [pe[0] + 1.0, pe[1] + .35, pe[2] + 1.9], [pe[0] + .7, pe[1] + .25, pe[2] + 1.5], pe, pe, k, { viva: 0 }); return {}; }; })],
  // "e joga na câmera": a bala vem até a lente (a tela racha na camada de cima)
  [F(0, 'e joga na'), (a, b) => grav(a, b, (Q) => { const bala = X.balaPeq(); Q.c.add(bala); return (t, k, cm, u) => { Q.da.root.position.set(0, 0, -.9); const jg = ss(u, .2, .25);
    Q.da.pose({ shR: [lerp(70, 120, jg), lerp(-10, 20, jg)], elR: lerp(90, 10, jg), headX: -4, lean: jg * 6 }); rosto(Q.da, null, t, 'feliz', { blink: 0, mouth: { open: 0, smile: .3 } });
    const m = PM(Q.da, 'R'); const cp = [1.3 - .09, 2.5 - .12, 2.6 - .3]; const f = clamp((u - .35) / .35); bala.position.set(lerp(m[0], cp[0], f), lerp(m[1], cp[1], f), lerp(m[2], cp[2], f)); bala.scale.setScalar(1 + f * 3);
    camVig(cm, 0, [0, 1.2, -.9], .3); return { exposure: 1 + (f > .95 ? .8 : 0) }; }; })],
  // "o homem do vídeo se chama Dante Vaz": a sala inteira olhando o telão com a ficha
  [F(0, 'o homem do video'), (a, b) => crise(a, b, (Q) => (t, k, cm) => { Q.ge.pose(soma(G.maosCintura, vivo(t, 1, 1.2))); rosto(Q.ge, null, t, 'bravo', { look: [0, .2] });
    move(cm, [-3.4, 1.5, .6], [-3.0, 1.6, .2], [0, 1.7, -3.6], [.3, 1.8, -3.7], k); return {}; }, { telao: telaFicha, alarme: .6 })],
  // "e a ficha dele diz que ele nasceu em mil novecentos e sessenta e oito": ficha em tela cheia
  [F(0, 'e a ficha'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { telaFicha(x, w, h, t, k); }, { zoom: .1, fx: { bloom: .3 } })],
  // "mas o rosto não passa de vinte e cinco anos": as duas fotos se sobrepõem perfeitamente
  [F(0, 'mas o rosto'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#081830'; x.fillRect(0, 0, w, h); const e = easeIO(clamp(k * 1.6)); const dx = lerp(w * .2, 0, e);
    x.globalAlpha = 1; x.fillStyle = '#E8ECF0'; x.fillRect(w / 2 - dx - 140, 90, 280, 360); X.retratoDante(x, w / 2 - dx - 130, 100, 260, 290, 'pb'); x.globalAlpha = lerp(1, .5, e); x.fillRect(w / 2 + dx - 140, 90, 280, 360); X.retratoDante(x, w / 2 + dx - 130, 100, 260, 290, 'cor'); x.globalAlpha = 1;
    if (e > .95) { x.strokeStyle = '#3AFF8A'; x.lineWidth = 6; x.strokeRect(w / 2 - 150, 80, 300, 380); } }, { zoom: .14 })],
  // GENERAL: "Ele entrou no laboratório do Exército em Brasília às duas e meia": o general fala, de pé, olhando os oficiais
  [T(1, 0) - .05, (a, b) => crise(a, b, (Q) => (t, k, cm) => { fala(Q.ge, 'ge', t, 'bravo', { lean: 6 }, 1.4); orbita(cm, P(Q.ge, 0, .05, 0), [1.7, 1.45], [.1, .05], 200, 172, k); return {}; }, { alarme: .5 })],
  // "levou a caixa inteira e saiu andando": o general bate o punho na mesa, copos pulam
  [F(1, 'levou a caixa'), (a, b) => crise(a, b, (Q) => { const t0 = F(1, 'saiu andando'); return (t, k, cm, u) => { const s = t - t0; const bate = s > 0 && s < .2 ? 1 : 0; const lev = s < 0 ? ss(u, 0, .5) : Math.max(0, 1 - s * 5);
    Q.ge.pose(soma({ shR: [lerp(40, 110, lev), 20], elR: lerp(80, 30, lev), lean: 18 + bate * 8, shL: [30, 20], elL: 60 }, vivoS(t, 1, .6))); rosto(Q.ge, 'ge', t, 'bravo');
    Q.S.copos.forEach((cp, i) => { const j = s > 0 ? Math.max(0, Math.sin(Math.min(PI, (s - i * .03) * 9))) * (.12 + (i % 2) * .05) * Math.exp(-s * 2) : 0; cp.position.y = .8 + j; cp.rotation.z = j * 3 * (i % 2 ? 1 : -1); });
    move(cm, [.7, 1.9, -.1], [.5, 1.75, .1], [0, 1.25, 1.9], [0, 1.15, 1.8], k, { treme: s > 0 && s < .4 ? .03 : 0, t }); return {}; }; })],
  // "se aquilo chegar na mão de uma facção": close do general
  [F(1, 'se aquilo'), (a, b) => crise(a, b, (Q) => (t, k, cm) => { fala(Q.ge, 'ge', t, 'bravo', { lean: 10, shL: [30, 20], elL: 80 }, 1.6); const h = P(Q.ge, 0, .05, 0); move(cm, [h[0] - .5, h[1] - .1, h[2] - 1.7], [h[0] - .35, h[1] - .05, h[2] - 1.4], h, h, k); return { vig: .8 }; })],
  // "a gente vai ter um exército que não morre": câmera gira em volta da mesa, o telão mostra soldados de olhos vermelhos levantando
  [F(1, 'a gente vai'), (a, b) => crise(a, b, (Q) => (t, k, cm) => { fala(Q.ge, 'ge', t, 'bravo', { shR: [90, 10], elR: 10 }, 1.3); orbita(cm, [0, 1.2, -1], [5.6, 5.0], [1.8, 1.4], 40, -40, k); return {}; },
    { telao: (x, w, h, t) => { x.fillStyle = '#2A0408'; x.fillRect(0, 0, w, h); X.exercito(x, w, h, t, clamp((t - F(1, 'um exercito')) / 2.2), { n: 32 }); }, alarme: 1 })],
], T(2, 0) - .05);

// ------------------------------------------------------------------ A CAIXA FÊNIX (bancada escura do laboratório, vapor azul)
function caixa(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 34, bg: '#02060C' }, (c) => { c.add(new THREE.AmbientLight('#3A5A8A', .4)); const g = new THREE.Group(); c.add(g);
    g.add(L.placa(8, 8, (x, w, h) => { x.fillStyle = '#0A1220'; x.fillRect(0, 0, w, h); x.strokeStyle = '#14203A'; x.lineWidth = 4; for (let i = 0; i < w; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }));
    g.children[0].rotation.x = -PI / 2; const mesa = new THREE.Mesh(new THREE.BoxGeometry(1.6, .06, .9), new THREE.MeshStandardMaterial({ color: '#8A96A6', metalness: .8, roughness: .3 })); mesa.position.y = .8; g.add(mesa);
    const f = L.freezer(); f.g.position.set(0, .83, 0); g.add(f.g); const vp = X.vapor(c, [0, .85, 0, 1.2, .6, .9], { n: 18, tam: .35, op: .14, cor: '#BFE6FF' });
    const az = new THREE.SpotLight('#6AB8FF', 7, 6, .5, .6, 1.2); az.position.set(.8, 2.4, 1.2); az.target.position.set(0, .9, 0); c.add(az, az.target); const ambar = new THREE.PointLight('#FFA820', 0, 2, 1.5); ambar.position.set(0, 1.5, .1); c.add(ambar);
    const Q = { f, ambar, c }; const U = fn(Q); return (t, k, cm, u) => { vp(t); f.gelo.material.opacity = .25 + Math.sin(t * 2) * .05; return { tint: '#C8E0FF', sat: 1.3, vig: .7, bloom: .35, bloomT: .82, ...(U(t, k, cm, u) || {}) }; }; });
}
/** Desenho da tela de VHS: fundo com cores quentes, linhas e tremida. */
const vhs = (x, w, h, t, f = 1) => { linhasVHS(x, w, h, t, 1.4 * f); x.fillStyle = `rgba(255,140,40,${.06 * f})`; x.fillRect(0, 0, w, h); if (Math.sin(t * 9) > .93) { x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, h * ((t * 1.7) % 1), w, 14); } };

export const CAIXA_A = seq([
  // "A caixa era um freezer portátil a oitenta graus negativos": caixa metálica soltando vapor azul, visor -80°C
  [T(2, 0) - .05, (a, b) => caixa(a, b, (Q) => (t, k, cm) => { orbita(cm, [0, 1.05, 0], [1.6, 1.15], [.5, .35], -40, 10, k); return {}; })],
  // "com doze frascos de um líquido âmbar": a tampa abre, os frascos brilham dourados, a câmera passa por eles
  [F(2, 'com doze'), (a, b) => caixa(a, b, (Q) => (t, k, cm, u) => { const ab = ss(u, .1, .7); Q.f.abre(ab); Q.f.gelo.visible = false; Q.ambar.intensity = ab * 1.2; Q.f.frascos.forEach((fr, i) => { fr.liq.material.emissiveIntensity = .7 + Math.sin(t * 3 + i) * .3 * ab; });
    move(cm, [-.8, 2.0, 1.0], [.7, 1.9, .9], [-.1, 1.1, 0], [.1, 1.1, 0], k); return { bloom: .5, bloomT: .7, exposure: .9, tint: '#FFF0E0', sat: 1.5 }; })],
  // "e uma etiqueta escrita à mão, Fênix, não abrir": close na etiqueta amarelada
  [F(2, 'e uma etiqueta'), (a, b) => caixa(a, b, (Q) => (t, k, cm) => { Q.f.abre(0); const e = new THREE.Vector3(); Q.f.et.getWorldPosition(e); move(cm, [e.x - .1, e.y + .45, e.z + .18], [e.x, e.y + .32, e.z + .1], [e.x, e.y, e.z], [e.x, e.y, e.z], k); return { vig: .85 }; })],
  // "e pra entender o que é a Fênix, tem que voltar trinta e seis anos": rebobinada VHS, o ano gira 2026 → 1990
  [F(2, 'e pra entender'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#100808'; x.fillRect(0, 0, w, h); const e = easeIO(clamp((t - F(2, 'tem que voltar')) / 2.2)); const ano = Math.round(lerp(2026, 1990, e));
    for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(255,${120 + (i % 5) * 20},60,.08)`; x.fillRect(0, ((t * 900 + i * 47) % h), w, 3 + (i % 4) * 3); } x.fillStyle = '#FFE8C0'; x.font = '900 220px "IBM Plex Mono"'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.save(); x.translate(w / 2 + Math.sin(t * 50) * 4 * (1 - e), h / 2); x.fillText(String(ano), 0, 0); x.restore(); x.font = '700 40px "IBM Plex Mono"'; x.fillText('◀◀ REW', w / 2, h * .82); vhs(x, w, h, t, 1.5); }, { zoom: .05, fx: { ...VHS, old: .3 } })],
  // "em setembro de mil novecentos e noventa": imagem VHS quente, SET 1990, a serra no Pará
  [F(2, 'em setembro'), (a, b) => tela2D(a, b, (x, w, h, t, k) => serra(x, w, h, t, k), { zoom: .1, fx: VHS })],
  // "e jogou uma pá de cal num poço": cerimônia vista de longe, só silhuetas e a pá (sem rosto nenhum)
  [F(2, 'e jogou uma pa'), (a, b) => tela2D(a, b, (x, w, h, t, k) => cerimonia(x, w, h, t, k), { zoom: .12, fx: VHS })],
  // "de trezentos e vinte metros de profundidade": infográfico de corte do poço com régua 320 m e um prédio de 100 andares
  [F(2, 'de trezentos'), (a, b) => tela2D(a, b, (x, w, h, t, k) => poco(x, w, h, t, k), { zoom: .04, fx: { ...VHS, old: .2 } })],
  // "as câmeras filmaram, o país achou que tava enterrando uma bomba": manchetes de jornal antigo voando
  [F(2, 'as cameras filmaram'), (a, b) => tela2D(a, b, (x, w, h, t, k) => jornais(x, w, h, t, k), { zoom: .1, fx: VHS })],
], T(3, 0) - .05);

// ------------------------------------------------------------------ 2D do flashback
function serra(x, w, h, t, k) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#F0A050'); g.addColorStop(.45, '#FFD890'); g.addColorStop(.46, '#4A6A2A'); g.addColorStop(1, '#2A4018'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const off = k * 80; for (let c = 0; c < 4; c++) { x.fillStyle = ['#5A7A34', '#4A6A2A', '#3A5A22', '#2A4A1A'][c]; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 24; i++) { const px = i / 24 * w; x.lineTo(px, h * (.42 + c * .1) - Math.abs(Math.sin(i * .7 + c * 2 + off * .01)) * h * (.12 - c * .02)); } x.lineTo(w, h); x.fill(); }
  x.fillStyle = '#C8C0A8'; x.fillRect(w * .62 - off * .3, h * .7, 90, 26); x.fillRect(w * .66 - off * .3, h * .68, 40, 12); x.fillStyle = '#E8E0C8'; x.fillRect(w * .6 - off * .3, h * .76, 160, 6); vhs(x, w, h, t); }
function cerimonia(x, w, h, t, k) { x.fillStyle = '#D89A58'; x.fillRect(0, 0, w, h); x.fillStyle = '#7A6040'; x.fillRect(0, h * .55, w, h * .45);
  x.fillStyle = '#2A1E14'; x.beginPath(); x.ellipse(w * .5, h * .7, 120, 34, 0, 0, 7); x.fill(); x.fillStyle = '#0A0806'; x.beginPath(); x.ellipse(w * .5, h * .7, 96, 24, 0, 0, 7); x.fill();
  for (let i = 0; i < 26; i++) { const px = (i * 53) % w, py = h * (.48 + (i % 3) * .04); x.fillStyle = '#2A2018'; x.beginPath(); x.arc(px, py - 52, 13, 0, 7); x.fill(); x.fillRect(px - 15, py - 40, 30, 60); if (i % 5 === 2 && Math.sin(t * 7 + i) > .85) { x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc(px + 12, py - 40, 10, 0, 7); x.fill(); } }
  const pa = clamp(k * 1.5); x.save(); x.translate(w * .42, h * .62); x.rotate(lerp(-.6, .5, pa)); x.fillStyle = '#5A4A3A'; x.fillRect(-4, -110, 8, 120); x.fillStyle = '#8A8A90'; x.fillRect(-18, 6, 36, 30); x.restore();
  if (pa > .5) for (let i = 0; i < 60; i++) { const s = (pa - .5) * 2, a = i * .7; x.fillStyle = `rgba(250,248,240,${(1 - s) * .9 + .1})`; x.beginPath(); x.arc(w * .47 + Math.cos(a) * s * 70 * ((i % 7) / 7), h * .66 + s * 30 + Math.sin(a) * s * 20, 3 + (i % 3), 0, 7); x.fill(); } vhs(x, w, h, t); }
function poco(x, w, h, t, k) { x.fillStyle = '#F2E2C0'; x.fillRect(0, 0, w, h); x.fillStyle = '#C89A60'; x.fillRect(0, h * .2, w, h * .8); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#B88A50' : '#A87A44'; x.fillRect(0, h * (.3 + i * .12), w, 6); }
  const d = easeIO(clamp(k * 1.4)); x.fillStyle = '#1A1008'; x.fillRect(w * .36, h * .2, 50, d * h * .76); x.strokeStyle = '#D81A1A'; x.lineWidth = 5; x.beginPath(); x.moveTo(w * .31, h * .2); x.lineTo(w * .31, h * .2 + d * h * .76); x.stroke();
  for (let i = 0; i <= 8; i++) { const y = h * .2 + i / 8 * d * h * .76; x.beginPath(); x.moveTo(w * .3, y); x.lineTo(w * .32, y); x.stroke(); }
  x.fillStyle = '#D81A1A'; x.font = '900 64px Inter'; x.textAlign = 'right'; x.globalAlpha = clamp(k * 3 - .5); x.fillText('320 m', w * .29, h * .2 + d * h * .5); x.globalAlpha = 1;
  const pb = clamp(k * 2 - .6); x.fillStyle = '#5A6A80'; x.fillRect(w * .58, h * .2 - pb * 0, 70, pb * h * .76); x.fillStyle = '#A8C0D8'; for (let j = 0; j < pb * 40; j++) x.fillRect(w * .59, h * .2 + j * h * .019, 58, 6); x.save(); x.translate(w * .58, h * .2); x.scale(1, -1); x.restore();
  x.fillStyle = '#2A2A30'; x.font = '800 30px Inter'; x.textAlign = 'left'; x.globalAlpha = pb; x.fillText('prédio de', w * .64, h * .5); x.fillText('100 andares', w * .64, h * .56); x.globalAlpha = 1; vhs(x, w, h, t, .6); }
function jornais(x, w, h, t, k) { x.fillStyle = '#3A2A1A'; x.fillRect(0, 0, w, h); const T0 = ['FIM DA BOMBA', 'POÇO FECHADO', 'O BRASIL ENTERRA A BOMBA'];
  for (let i = 0; i < 6; i++) { const ph = clamp(k * 2 - i * .2); if (ph <= 0) continue; const e = easeIO(ph); x.save(); x.translate(lerp(w * (i % 2 ? 1.4 : -.4), w * (.25 + (i % 3) * .25), e), h * (.3 + Math.floor(i / 3) * .4)); x.rotate((i % 2 ? .12 : -.1) * (1.5 - e) + Math.sin(i) * .08);
    x.fillStyle = '#EDE4CC'; x.fillRect(-190, -120, 380, 240); x.fillStyle = '#1A1410'; x.font = '900 40px Fraunces'; x.textAlign = 'center'; x.fillText(T0[i % 3], 0, -70); x.fillStyle = '#8A8070'; for (let j = 0; j < 6; j++) x.fillRect(-170, -30 + j * 22, 340 - (j % 2) * 60, 8); x.restore(); } vhs(x, w, h, t); }

// ------------------------------------------------------------------ GALPÃO DE 1990 (o Projeto Fênix)
function galp(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 38, bg: '#050302' }, (c) => { const S = L.galpao90(c, { dia: o.dia, fogo: o.fogo }); const ar = poeira(c, [0, 1.5, 0, 6, 2.5, 5], { n: 60, op: .4, cor: '#FFD8A0' });
    const Q = { S, c }; const U = fn(Q); return (t, k, cm, u) => { ar(t); S.upd(t); return { ...VHS, ...(U(t, k, cm, u) || {}) }; }; });
}
/** Pasta com FÊNIX carimbado (queimando). */
function pasta(c) { const m = L.placa(.32, .24, (x, w, h) => { x.fillStyle = '#D8B878'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(-.15); x.strokeStyle = '#C81A1A'; x.lineWidth = 8; x.strokeRect(-w * .36, -h * .2, w * .72, h * .4); x.fillStyle = '#C81A1A'; x.font = `900 ${h * .26}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FÊNIX', 0, 2); x.restore(); }); c.add(m); return m; }

export const NOVENTA_A = seq([
  // "o que nenhuma câmera filmou foi um galpão a quarenta quilômetros dali": mapa com linha pontilhada de 40 km até um galpão no mato
  [T(3, 0) - .05, (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#1A2A14'; x.fillRect(0, 0, w, h); for (let i = 0; i < 140; i++) { x.fillStyle = `rgba(${30 + (i % 3) * 8},${52 + (i % 5) * 6},24,.9)`; x.beginPath(); x.arc((i * 197) % w, (i * 131) % h, 10 + (i % 4) * 5, 0, 7); x.fill(); }
    const A = [w * .22, h * .62], B = [w * .78, h * .36]; const e = easeIO(clamp((t - F(3, 'um galpao')) / 1.6)); x.setLineDash([16, 12]); x.strokeStyle = '#FFE070'; x.lineWidth = 6; x.beginPath(); x.moveTo(...A); x.lineTo(lerp(A[0], B[0], e), lerp(A[1], B[1], e)); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#F4F1EA'; x.beginPath(); x.arc(...A, 14, 0, 7); x.fill(); x.font = '800 30px Inter'; x.textAlign = 'center'; x.fillText('POÇO', A[0], A[1] + 50); if (e > .95) { x.fillStyle = '#C8C0A8'; x.fillRect(B[0] - 34, B[1] - 20, 68, 40); x.fillStyle = '#FF7A1A'; x.fillText('GALPÃO', B[0], B[1] - 40); }
    x.fillStyle = '#FFE070'; x.font = '900 56px Inter'; x.globalAlpha = clamp(e * 2 - .6); x.fillText('40 km', w / 2, h * .42); x.globalAlpha = 1; vhs(x, w, h, t); }, { zoom: .06, fx: VHS })],
  // "onde um coronel mandou queimar todos os arquivos de um programa chamado Projeto Fênix": pastas com FÊNIX pegando fogo no barril
  [F(3, 'onde um coronel'), (a, b) => galp(a, b, (Q) => { const ps = [0, 1, 2].map(() => pasta(Q.c)); const brasa = X.faiscas(Q.c, { n: 30, seed: 9 }); return (t, k, cm, u) => {
    const bp = Q.S.barril.position; ps.forEach((p, i) => { const f = clamp(u * .7 - i * .25); p.position.set(bp.x - .1 + i * .1, bp.y + 1.6 - f * .8, bp.z + .05 * i); p.rotation.set(-PI / 2 + f * 1.2, i, Math.sin(t + i) * .3); p.visible = f < 1; p.material.color.setScalar(1 - f * .7); });
    brasa([bp.x, bp.y + 1.1, bp.z], u, .7); move(cm, [bp.x - 1.5, 1.8, bp.z + 1.7], [bp.x - 1.1, 1.55, bp.z + 1.3], [bp.x, 1.1, bp.z], [bp.x, 1.15, bp.z], k); return { bloom: .45, bloomT: .78 }; }; })],
  // "um soro que fazia o corpo humano se regenerar de qualquer ferimento": a bolsa de soro âmbar brilhando
  [F(3, 'um soro'), (a, b) => galp(a, b, (Q) => (t, k, cm) => { move(cm, [1.4, 1.5, .2], [1.1, 1.7, -.1], [.55, 1.6, -.7], [.55, 1.65, -.7], k); return { bloom: .5, bloomT: .72 }; })],
  // "testado em um único soldado, o cabo Dante Vaz": o jovem soldado na maca, amarrado, recebendo o líquido âmbar
  [F(3, 'testado em'), (a, b) => galp(a, b, (Q) => { const da = ator(Q.c, E.DANTE_90, 0, .95, 0); return (t, k, cm, u) => { da.root.rotation.order = 'YXZ'; da.root.rotation.set(-PI / 2, 0, 0); da.root.position.set(0, .98, .85); if (da.sombra) da.sombra.visible = false;
    da.pose({ shL: [8, 14], shR: [8, 14], elL: 6, elR: 6, headY: Math.sin(t * 1.3) * 12 }); rosto(da, null, t, 'preocupado', { look: [Math.sin(t * 1.3) * .5, 0] }); orbita(cm, [0, .95, 0], [2.1, 1.7], [1.1, .9], 30, 60, k); return {}; }; })],
  // "o coronel deu ordem pra eliminar a cobaia junto com os arquivos": o coronel de costas, a mão fazendo sinal
  [F(3, 'o coronel deu'), (a, b) => galp(a, b, (Q) => { const co = ator(Q.c, E.CORONEL, .4, 2, PI); const so = [0, 1, 2].map((i) => ator(Q.c, E.SOLDADO(i), -1.3 + i * 1.1, .7, 0)); return (t, k, cm, u) => { const sn = ss(u, .5, .4);
    co.pose(soma({ shR: [lerp(10, 80, sn), lerp(10, 50, sn)], elR: lerp(10, 40, sn) }, vivoS(t, 3, .5))); rosto(co, null, t, 'bravo'); so.forEach((s, i) => { s.pose(soma({ shL: [50, 10], elL: 80, shR: [40, 10], elR: 70 }, vivoS(t, i + 4, .5))); rosto(s, null, t, 'neutro'); });
    move(cm, [1.3, 1.7, 3.9], [1.0, 1.75, 3.6], [0, 1.3, 1.2], [-.1, 1.3, 1.1], k); return {}; }; })],
  // "relataram que deram onze tiros no cabo Vaz": onze clarões no escuro (sem mostrar impacto)
  [F(3, 'relataram'), (a, b) => galp(a, b, (Q) => { const C = Array.from({ length: 11 }, (_, i) => X.clarao(Q.c)); const t0 = F(3, 'onze tiros'); return (t, k, cm, u) => { const s = t - t0;
    C.forEach((cf, i) => cf([-1.4 + (i % 4) * .9, 1.3 + (i % 3) * .1, 2.4], s - i * .14)); move(cm, [-.4, 1.2, 3.4], [-.2, 1.25, 3.2], [0, 1, 0], [0, 1, 0], k); return { exposure: .45 }; }; }, { fogo: false })],
  // "e na manhã seguinte, o corpo não tava mais lá": de manhã, luz pela porta, maca vazia, corda cortada, faíscas vermelho-escuras no chão
  [F(3, 'e na manha'), (a, b) => galp(a, b, (Q) => { const rg = X.regen(Q.c, { cor: 'dante', n: 18, seed: 5 }); return (t, k, cm, u) => { Q.S.porta(1); Q.S.cordas.forEach((cd, i) => { cd.scale.x = .45; cd.position.x = i ? .22 : -.2; cd.rotation.z = i ? .3 : -.4; });
    rg([0, .1, .6], ((u * .7) % 1.6)); move(cm, [0, 1.4, 4.2], [0, 1.2, 2.6], [0, .9, 0], [0, .85, 0], k); return { exposure: .95, bloom: .35, bloomT: .8 }; }; }, { dia: true, fogo: false })],
], T(4, 0) - .05);

import { andar as _andar } from './fx_comum.js';
function require_andar(t) { return _andar(t, { f: 1.4, amp: .9 }); }
export const BLOCO_A = [...CRISE_A, ...CAIXA_A, ...NOVENTA_A];
