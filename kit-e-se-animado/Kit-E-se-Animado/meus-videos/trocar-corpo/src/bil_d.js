// ATO D — fama e o filho do Armando (falas 22 a 32): entrevistas, capa, velório com o Ricardo, os "amigos", as festas, o envelope esquecido na gaveta.
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, vivoS, andar, sentar, clamp, lerp, easeIO, easeOut, smooth, cabeca, tremor, sacud, mesaEscura, G, RICO, RICO2, CINZA, GRAO, tela2D, rp, rim, camK, cam2, linhasVHS } from './bil_comum.js';
import { GUI, GUI_RICO, GUI_RICO_OC, GUI_FAMA, MAE, RICARDO, REPORTER, LUTO, FESTA, pessoa } from './bil_elenco.js';
import { entradaMercado, mansaoSala, corredorMansao, piscina, mansaoFachada, velorio, estudioTV } from './bil_lugares.js';
import { envelope, gaveta, relogioOuro, celularB, microfone, maquinaFoto, malaV, documento, pCapa, txt } from './bil_pecas.js';
import { pCel } from './bil_extra.js';
import { rb, bx, sph, toon } from './motor/toon.js';
import { sentado } from './cf.js';

/** Rodinha de repórteres com microfone em volta de alguém em (x, z). */
function imprensa(c, x0, z0, n = 5, r = 1.2, ang) {
  return Array.from({ length: n }, (_, i) => { const a = ang ? ang[i] : -1.1 + i * 2.2 / (n - 1), x = x0 + Math.sin(a) * r, z = z0 + Math.cos(a) * r; const p = ator(c, REPORTER(i), x, z, Math.atan2(x0 - x, z0 - z)); const o = i % 2 ? maquinaFoto() : microfone(['#C8302A', '#2E6FB8', '#F2C230'][i % 3]); c.add(o); return { p, o, i }; });
}
const animaImprensa = (R, t) => R.forEach(({ p, o, i }) => { const foto = i % 2; p.pose(soma(vivoS(t, i + 10, .5), foto ? { shR: [95, 6], elR: 60, shL: [95, -6], elL: 60, headX: 4 } : { shR: [92 + Math.sin(t * 3 + i) * 6, 8], elR: 15, lean: 8 })); rosto(p, null, t, 'feliz', { look: [0, .1] });
  naMao(o, p, 'R', foto ? [0, -.04, .06] : [0, -.06, .05], false); o.rotation.set(foto ? 0 : -Math.PI / 2 + .3, p.root.rotation.y, 0); });
/** Flash de fotógrafo piscando (para o FX). */
const flashes = (t, f = 3.3) => { const a = (t * f) % 1, b = (t * f * 1.37 + .4) % 1; return (a < .07 ? .55 * (1 - a / .07) : 0) + (b < .05 ? .35 : 0); };

// Velório: corredor no meio das cadeiras (x = 0), caixão no fundo (z = -3.6).
function velo(c, o = {}) {
  const V = velorio(c); const P = []; let li = 0; for (let r = 0; r < 3; r++) for (const x of [-3, -1.8, 1.8, 3]) { if ((r + x) % 2 === 0 && r === 2) continue; const p = ator(c, LUTO(3 + li++), x, -.5 + r * 1.3, Math.PI); sentar(p, x, -.5 + r * 1.3 - .05, Math.PI, .46); P.push(p); }
  const g = o.semGui ? null : ator(c, GUI_RICO, .45, -1.7, -Math.PI / 2 + .4); const r = o.semRic ? null : ator(c, RICARDO, -.4, -1.6, Math.PI / 2 - .4);
  return { V, P, g, r, anima: (t) => P.forEach((p, i) => { p.pose(sentado(soma(vivoS(t, i + 3, .3), { headX: 10 }))); rosto(p, null, t, i % 3 ? 'triste' : 'neutro', { look: [0, -.3] }); }) };
}
// Festa na piscina à noite.
function festa(c, o = {}) {
  const P = piscina(c, { noite: true }); const L = [[-3.4, 1.9], [-2.4, 2.4], [-1.3, 1.7], [1.2, 1.8], [2.2, 2.5], [3.3, 1.9], [-3.0, 3.4], [-.4, 3.4], [.9, 3.3], [2.8, 3.5], [-1.9, 4.2], [1.9, 4.3]];
  const F = L.map(([x, z], i) => ator(c, FESTA(i), x, z, Math.atan2(-x, 2.4 - z) + (i % 3 - 1) * .5)); (o.fora || []).forEach((i) => { F[i].root.visible = false; });
  const g = ator(c, GUI_RICO_OC, 0, 2.4, 0); return { P, F, g, anima: (t) => { P.anima(t); F.forEach((p, i) => { if (!p.root.visible) return; const b = Math.abs(Math.sin(t * 5.2 + i)); p.pose(soma(vivo(t, i, .4), { bob: -b * .04, shR: [i % 2 ? 150 : 40, 20], elR: 20 + b * 30, shL: [i % 3 ? 40 : 150, 20], elL: 30, headZ: Math.sin(t * 5.2 + i) * 6 })); rosto(p, null, t, i % 2 ? 'rindo' : 'feliz'); }); } };
}

export const ATO_D = [
  // D1 — "O Guilherme foi em entrevista": microfones na cara dele, flashes, na porta do mercado.
  cena(T(22, 0), T(22, 3), { fov: 40 }, (c) => { const E = entradaMercado(c); const g = ator(c, GUI_FAMA, 0, 1.8, 0); const R = imprensa(c, 0, 1.8, 6, 1.15, [-1.25, 1.25, -1.75, 1.75, -2.4, 2.4]);
    return (t, k, cm) => { g.pose(soma(vivo(t, 1, .5), { shR: [40, 20], elR: 90 })); rosto(g, null, t, 'surpreso', { look: [Math.sin(t * 2) * .5, 0] }); animaImprensa(R, t);
      cam(cm, [[0, [-.4, 1.6, 5.4]], [1, [-.2, 1.5, 4.6]]], [0, 1.25, 1.8], easeIO(k)); return { flash: flashes(t) * .5 }; }; }),
  // D2 — "entrevista": close, os microfones entrando no quadro.
  cena(T(22, 3), T(22, 5), { fov: 34 }, (c) => { const E = entradaMercado(c); const g = ator(c, GUI_FAMA, 0, 1.8, 0); const R = imprensa(c, 0, 1.8, 4, 1.15, [-1.15, 1.15, -1.9, 1.9]);
    return (t, k, cm) => { g.pose(soma(vivo(t, 1, .5), { shR: [40, 20], elR: 90 })); rosto(g, null, t, 'feliz', { look: [.3, 0], mouth: { open: .3 } }); animaImprensa(R, t);
      camK(cm, g, k, { d: [2.3, 2.0], a: [-12, 6], y: [0, 0] }); return { flash: flashes(t, 4) * .4 }; }; }),
  // D3 — "programa de TV": no sofá do programa da tarde, plateia batendo palma.
  cena(T(22, 5), T(22, 8), { fov: 40 }, (c) => { const S = estudioTV(c); const g = ator(c, GUI_RICO, .9, -1.2, -.4); sentar(g, .9, -1.15, -.4, .78); const ap = ator(c, pessoa(23), -.9, -1.2, .4); sentar(ap, -.9, -1.15, .4, .78);
    const P = S.plateia.slice(0, 12).map(([x, z, r], i) => ator(c, pessoa(60 + i), x, z - 1.2, Math.PI));
    return (t, k, cm) => { g.pose(sentado(soma(vivoS(t, 1, .4), { shR: [60, 20], elR: 70 }))); rosto(g, null, t, 'rindo'); ap.pose(sentado(soma(vivoS(t, 2, .4), { shL: [50, 20], elL: 60 }))); rosto(ap, null, t, 'feliz', { look: [.6, 0] });
      P.forEach((p, i) => { const b = Math.max(0, Math.sin(t * 14 + i)); p.pose(soma(vivo(t, i, .3), { shR: [60, -10 + b * 25], shL: [60, -10 + b * 25], elR: 60, elL: 60 })); rosto(p, null, t, 'rindo'); });
      cam(cm, [[0, [0, 2.8, 6.0]], [1, [.3, 2.9, 4.6]]], [0, 1.0, -1.1], easeIO(k)); return { sat: 1.2, bloom: .35 }; }; }),
  // D4 — "capa de revista": a capa com flashes.
  tela2D(T(22, 8), T(22, 11), (x, w, h, t) => { pCapa(x, w, h); const f = (t * 3.1) % 1; if (f < .12) { x.fillStyle = `rgba(255,255,255,${.6 * (1 - f / .12)})`; x.fillRect(0, 0, w, h); } }, { zoom: .1, roll: -.05, fx: { sat: 1.2, bloom: .25, bloomT: .9, vig: .5 } }),
  // D5 — "o repositor bilionário": a manchete de jornal girando até parar.
  tela2D(T(22, 11), T(22, 14), (x, w, h, t, k) => { x.fillStyle = '#16120E'; x.fillRect(0, 0, w, h); const e = easeOut(clamp(k * 1.6)); x.save(); x.translate(w / 2, h / 2); x.rotate((1 - e) * 9); x.scale(.15 + .85 * e, .15 + .85 * e);
    const W = w * .62, H = h * .8; x.fillStyle = '#F2EEE2'; x.fillRect(-W / 2, -H / 2, W, H); txt(x, 'DIÁRIO DA CIDADE', 0, -H * .4, H * .06, '#1A1A1E', 900, 'center', 'Fraunces'); x.fillStyle = '#1A1A1E'; x.fillRect(-W * .45, -H * .34, W * .9, 3);
    txt(x, 'O REPOSITOR', 0, -H * .22, H * .11, '#1A1A1E', 900); txt(x, 'BILIONÁRIO', 0, -H * .09, H * .13, '#C8302A', 900); x.fillStyle = '#B8B0A0'; x.fillRect(-W * .42, 0, W * .4, H * .36); x.fillStyle = '#9A9286'; for (let i = 0; i < 9; i++) x.fillRect(W * .04, i * H * .04 + H * .02, W * .38, H * .018); x.restore(); },
    { zoom: .05, fx: { vig: .65, sat: 1.1 } }),
  // D6 — "todo mundo queria saber quem era o menino": o perfil dele explodindo de seguidores.
  tela2D(T(22, 14), T(22, 23), (x, w, h, t, k) => { x.fillStyle = '#0C0E14'; x.fillRect(0, 0, w, h); const pw = h * .5, ph = h * .92; x.save(); x.translate((w - pw) / 2, (h - ph) / 2); x.fillStyle = '#000'; x.fillRect(-8, -8, pw + 16, ph + 16);
    const n = Math.floor(easeIO(k) * 4.8e6); pCel(x, pw, ph, { seguidores: n > 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mi' : Math.floor(n / 1000) + ' mil' }); x.restore();
    for (let i = 0; i < 14; i++) { const f = (t * .8 + i * .13) % 1; x.globalAlpha = 1 - f; txt(x, '❤', w * (.62 + (i % 4) * .07), h * (1 - f * .9), h * .07, '#FF3A5A', 900); } x.globalAlpha = 1; }, { zoom: .12, fx: { bloom: .08, bloomT: .95 } }),
  // D7 — "que herdou a fortuna do dono do Supermercado Vitória": multidão de imprensa na frente do mercado, câmera subindo pro letreiro.
  cena(T(22, 23), T(23, 0), { fov: 42 }, (c) => { const E = entradaMercado(c); const R = imprensa(c, 0, 1.6, 7, 2.0);
    return (t, k, cm) => { animaImprensa(R, t); E.porta(.3); cam(cm, [[0, [2.2, 1.3, 8.6]], [1, [1.2, 3.0, 8.0]]], [[0, [0, 1.3, 1.6]], [1, [0, 3.9, -.2]]], easeIO(k)); return { flash: flashes(t, 2.6) * .7 }; }; }),

  // D8 — "Mas teve uma pessoa": velório, tudo cinza, câmera parada (freeze no "Mas").
  cena(T(23, 0), T(23, 3), { fov: 40 }, (c) => { const S = velo(c, { semRic: true }); return (t, k, cm) => { S.anima(t); S.g.pose(vivo(t, 1, .4)); rosto(S.g, null, t, 'triste');
    cam(cm, [[0, [.2, 2.2, 5.2]], [1, [.1, 2.0, 4.6]]], [0, .9, -2.6], easeIO(k)); return { ...CINZA, flash: t - T(23, 0) < .15 ? .6 : 0 }; }; }),
  // D9 — "que não comemorou": um sapato preto entrando pelo corredor do velório.
  cena(T(23, 3), T(24, 0), { fov: 34 }, (c) => { const S = velo(c); return (t, k, cm) => { S.anima(t); const z = lerp(3.6, 2.6, k); S.r.place(0, z, 0, Math.PI); S.r.pose(andar(t, { f: 1.3, amp: .7 })); rosto(S.r, null, t, 'bravo');
    cam(cm, [[0, [.5, .12, z - 1.3]], [1, [.45, .12, z - 1.2]]], [0, .15, z], k); return { ...CINZA, vig: .7 }; }; }),
  // D10 — "O Ricardo Vitorino": ele parado, de óculos escuros? não — de terno preto, rosto duro (ficha na tela).
  cena(T(24, 0), T(24, 3), { fov: 34 }, (c) => { const S = velo(c, { semGui: true }); return (t, k, cm) => { S.anima(t); S.r.place(-1.0, -1.2, 0, Math.PI / 2 + .3); S.r.pose(soma(vivo(t, 5, .4), G.bracoCruzado)); rosto(S.r, null, t, 'bravo', { look: [0, 0] });
    camK(cm, S.r, k, { d: [2.6, 2.2], a: [-10, 8], y: [-.25, -.2] }); return { ...CINZA, sat: .45 }; }; }),
  // D11 — "filho único do Armando": a mão dele no caixão fechado.
  cena(T(24, 3), T(24, 7), { fov: 30 }, (c) => { const S = velo(c); return (t, k, cm) => { S.anima(t); S.r.place(.2, -2.85, 0, Math.PI - 1.1); S.r.pose(soma(vivo(t, 5, .3), { shR: [62, 10], elR: 20, headX: 18 })); rosto(S.r, null, t, 'triste', { look: [0, -.6] }); S.g.root.visible = false;
    camK(cm, S.r, k, { d: [2.5, 2.3], a: [-32, -26], y: [-.05, -.05], dyA: -.22 }); return { ...CINZA, vig: .7 }; }; }),
  // D12 — "quarenta e cinco anos, que esperava herdar tudo": perfil dele, maxilar travado.
  cena(T(24, 7), T(24, 16), { fov: 32 }, (c) => { const S = velo(c); return (t, k, cm) => { S.anima(t); S.r.place(.2, -2.85, 0, Math.PI - 1.1); S.r.pose(soma(vivo(t, 5, .2), { headX: 6 })); rosto(S.r, null, t, 'bravo', { look: [-.4, 0] }); S.g.root.visible = false;
    camK(cm, S.r, k, { d: [1.9, 1.75], a: [-24, -17], y: [.05, .05] }); return { ...CINZA, vig: .7 }; }; }),
  // D13 — "e recebeu exatamente zero": contador vermelho caindo até R$ 0,00.
  tela2D(T(24, 16), T(24, 19), (x, w, h, t, k) => { x.fillStyle = '#0E0606'; x.fillRect(0, 0, w, h); const v = Math.max(0, 4.3e9 * (1 - easeOut(clamp(k * 1.5)))); const s = 'R$ ' + Math.floor(v).toLocaleString('pt-BR') + ',00';
    txt(x, 'HERANÇA DO RICARDO', w / 2, h * .26, h * .06, '#9A8A8A', 800); txt(x, s, w / 2, h * .52, h * (v > 0 ? .1 : .18), '#FF3A2A', 900); if (v === 0) { x.strokeStyle = '#FF3A2A'; x.lineWidth = 8; x.strokeRect(w * .2, h * .36, w * .6, h * .32); } }, { zoom: .1, fx: (t, k) => ({ bloom: .5, bloomT: .6, vig: .7, flash: k > .66 && k < .72 ? .5 : 0 }) }),
  // D14 — "apareceu no velório de terno preto": ele descendo o corredor entre as cadeiras, de baixo.
  cena(T(24, 19), T(24, 25), { fov: 36 }, (c) => { const S = velo(c); return (t, k, cm) => { S.anima(t); const z = lerp(3.4, -.6, k); S.r.place(0, z, 0, Math.PI); S.r.pose(andar(t, { f: 1.2, amp: .6 })); rosto(S.r, null, t, 'bravo', { look: [0, 0] }); S.g.pose(vivo(t, 1, .3)); rosto(S.g, null, t, 'triste');
    cam(cm, [[0, [.25, .5, z + 2.3]], [1, [.2, .55, z + 2.1]]], [0, 1.3, z - 2.5], k); return { ...CINZA, vig: .65 }; }; }),
  // D15 — "olhou o Guilherme de cima a baixo": câmera sobe do sapato até o rosto do Guilherme (olhar do Ricardo).
  cena(T(24, 25), T(24, 32), { fov: 34 }, (c) => { const S = velo(c); return (t, k, cm) => { S.anima(t); S.r.pose(vivo(t, 5, .3)); rosto(S.r, null, t, 'desconfiado'); S.g.pose(vivo(t, 1, .3)); rosto(S.g, null, t, 'preocupado', { look: [-.5, 0] });
    const h = cabeca(S.g, .1), q = easeIO(k); camK(cm, S.g, k, { d: [2.2, 2.0], a: [45, 35], y: [-.2, .1], alvo: [h[0], lerp(.15, h[1], q), h[2]] }); return { ...CINZA, vig: .6 }; }; }),
  // D16 — "e falou baixinho, pra ninguém mais ouvir": ele se inclina no ouvido do Guilherme.
  cena(T(24, 32), T(25, 0), { fov: 34 }, (c) => { const S = velo(c); return (t, k, cm) => { S.anima(t); const in_ = smooth(clamp(k * 1.6)); S.r.place(lerp(-.45, -.3, in_), -1.6, 0, Math.PI / 2 - .4); S.r.pose(soma(vivo(t, 5, .3), { lean: 9 * in_, headZ: -8 * in_ })); rosto(S.r, null, t, 'bravo', { look: [.5, 0] }); S.g.pose(vivo(t, 1, .3)); rosto(S.g, null, t, 'preocupado', { look: [-.4, 0] });
    cam2(cm, S.r, S.g, k, { d: [2.6, 2.3], a: [180, 170], y: [0, 0] }); return { ...CINZA, vig: .7 }; }; }),
  // D17 — Ricardo: "Eu não sei o que você fez com o meu pai, moleque..." (close no escuro, sussurrando).
  cena(T(25, 0), T(25, 12), { fov: 32 }, (c) => { const S = velo(c); return (t, k, cm) => { S.anima(t); S.r.place(-.42, -1.6, 0, Math.PI / 2 - .4); fala(S.r, 'r', t, 'bravo', soma(vivoS(t, 5, .2), { lean: 8, headZ: -10, look: [.5, 0] })); S.g.pose(vivo(t, 1, .3)); rosto(S.g, null, t, 'medo', { look: [-.4, 0] });
    camK(cm, S.r, k, { d: [2.1, 1.85], a: [-40, -30], y: [0, 0] }); return { ...CINZA, vig: .85, exposure: .85 }; }; }),
  // D18 — "...mas eu vou descobrir": ele se afasta, o Guilherme fica no primeiro plano.
  cena(T(25, 12), T(26, 0), { fov: 36 }, (c) => { const S = velo(c); return (t, k, cm) => { S.anima(t); const z = lerp(-1.6, 1.4, easeIO(clamp(k * 1.2))); S.r.place(-.1, z, 0, Math.PI * 0 + .05); S.r.pose(k > .05 ? andar(t, { f: 1.2 }) : vivo(t, 5, .3)); fala(S.r, 'r', t, 'bravo', k > .05 ? andar(t, { f: 1.2 }) : {}); S.g.pose(vivo(t, 1, .3)); rosto(S.g, null, t, 'medo', { look: [-.2, 0] });
    camK(cm, S.g, k, { d: [2.0, 1.85], a: [32, 26], y: [0, 0] }); return { ...CINZA, vig: .7, focus: 3.0, range: 1.0 }; }; }),

  // D19 — "E o Guilherme percebeu que ele também não sabia": rosto dele, parado, o mundo apagando.
  cena(T(26, 0), T(26, 9), { fov: 32 }, (c) => { const S = velo(c, { semRic: true }); return (t, k, cm) => { S.anima(t); S.g.pose(vivo(t, 1, .2)); rosto(S.g, null, t, 'preocupado', { look: [0, -.2] });
    camK(cm, S.g, k, { d: [2.4, 1.9], a: [20, 8], y: [0, 0] }); return { ...CINZA, vig: .6 + k * .3 }; }; }),
  // D20 — "porque ele nunca tinha visto o Armando Vitorino": um retrato vazio com ponto de interrogação.
  tela2D(T(26, 9), T(26, 17), (x, w, h, t, k) => { x.fillStyle = '#1A1612'; x.fillRect(0, 0, w, h); const fw = h * .5, fh = h * .66; x.fillStyle = '#B8902E'; x.fillRect((w - fw) / 2 - 14, (h - fh) / 2 - 14, fw + 28, fh + 28); x.fillStyle = '#3A342C'; x.fillRect((w - fw) / 2, (h - fh) / 2, fw, fh);
    x.fillStyle = '#2A2620'; x.beginPath(); x.arc(w / 2, h * .42, fw * .24, 0, 7); x.fill(); x.fillRect(w / 2 - fw * .3, h * .56, fw * .6, fh * .3); txt(x, '?', w / 2, h * .44, h * .2, '#E8E0D0', 900); txt(x, 'ARMANDO VITORINO', w / 2, h * .92, h * .05, '#C8BCA8', 800); }, { zoom: .16, fx: { ...GRAO } }),
  // D21 — "nem em foto": a parede do velório só com as marcas de quadro tirado.
  cena(T(26, 17), T(26, 20), { fov: 36 }, (c) => { const S = velo(c, { semRic: true, semGui: true }); for (const [x, w, h] of [[-3.2, .9, 1.1], [-1.8, .7, .9], [1.9, .8, 1.0], [3.3, .6, .8]]) { const ms = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#D6D2CA')); ms.position.set(x, 2.1, -4.98); c.add(ms); const bd = new THREE.Mesh(new THREE.PlaneGeometry(w + .08, h + .08), toon('#8E8A82')); bd.position.set(x, 2.1, -4.985); c.add(bd); c.add(sph(.025, '#3A3A3A', x, 2.1 + h / 2 + .1, -4.96, { seg: 8 })); }
    return (t, k, cm) => { S.anima(t); cam(cm, [[0, [-3.6, 2.0, -2.6]], [1, [-1.0, 2.0, -2.6]]], [[0, [-3.2, 2.0, -5]], [1, [-.4, 2.0, -5]]], k); return { ...CINZA }; }; }),
  // D22 — "e no velório, o caixão estava fechado": câmera chegando no caixão, as velas tremendo.
  cena(T(26, 20), T(27, 0), { fov: 34 }, (c) => { const S = velo(c, { semRic: true, semGui: true }); return (t, k, cm) => { S.anima(t); cam(cm, [[0, [0, 1.8, 2.0]], [1, [0, 1.5, -1.0]]], [0, 1.1, -3.6], easeIO(k)); return { ...CINZA, vig: .8 }; }; }),

  // D23 — "Os meses foram passando": folhas do calendário voando, mês a mês.
  tela2D(T(27, 0), T(27, 4), (x, w, h, t, k) => { x.fillStyle = '#E8E2D4'; x.fillRect(0, 0, w, h); const M = ['DEZEMBRO', 'JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO']; const i = Math.min(M.length - 1, Math.floor(k * 7)), f = (k * 7) % 1;
    const pg = (nome, y0, rot) => { x.save(); x.translate(w / 2, h * .5 + y0); x.rotate(rot); x.fillStyle = '#FAF8F2'; x.fillRect(-w * .2, -h * .38, w * .4, h * .76); x.fillStyle = '#C8302A'; x.fillRect(-w * .2, -h * .38, w * .4, h * .14); txt(x, nome, 0, -h * .31, h * .06, '#FFF'); for (let d = 0; d < 28; d++) txt(x, String(d + 1), -w * .16 + (d % 7) * w * .053, -h * .14 + Math.floor(d / 7) * h * .12, h * .035, '#555', 700); x.restore(); };
    pg(M[Math.min(M.length - 1, i + 1)], 0, 0); pg(M[i], -f * f * h * 1.2, -f * .6); }, { zoom: .08, fx: { vig: .5 } }),
  // D24 — "e o dinheiro foi mudando tudo em volta dele": ele no meio da sala da mansão, a câmera girando, gente aparecendo.
  cena(T(27, 4), T(28, 0), { fov: 40 }, (c) => { const S = mansaoSala(c); const g = ator(c, GUI_RICO_OC, 0, 1.2, 0); const P = [[-1.6, 2.4], [1.7, 2.2], [-1.2, -.3], [1.4, -.1], [0, 3.0]].map(([x, z], i) => ator(c, FESTA(i + 3), x, z, Math.atan2(-x, 1.2 - z)));
    return (t, k, cm) => { g.pose(vivo(t, 1, .4)); rosto(g, null, t, 'neutro'); P.forEach((p, i) => { p.visible = k > i * .15; p.root.visible = p.visible; p.pose(soma(vivo(t, i, .4), { shR: [80, 20], elR: 30 })); rosto(p, null, t, 'feliz', { look: [0, 0] }); });
      const a = k * 1.4 - .7; cam(cm, [[0, [Math.sin(a) * 4.2, 2.0, 1.2 + Math.cos(a) * 4.2]], [1, [Math.sin(a) * 4.2, 2.0, 1.2 + Math.cos(a) * 4.2]]], [0, 1.1, 1.2], k, 0, .3); return { ...RICO, bloom: .22, bloomT: .9 }; }; }),

  // D25 — "Gente que nunca tinha falado com ele": vários chegando pra abraçar, de todos os lados.
  cena(T(28, 0), T(28, 7), { fov: 38 }, (c) => { const S = mansaoSala(c); const g = ator(c, GUI_RICO_OC, 0, 1.2, 0); const P = [[-2.4, 3.0], [2.4, 2.8], [-2.2, -.6], [2.3, -.4]].map(([x, z], i) => ({ p: ator(c, FESTA(i + 7), x, z, 0), x, z }));
    return (t, k, cm) => { g.pose(soma(vivo(t, 1, .4), G.assustado)); rosto(g, null, t, 'surpreso'); P.forEach(({ p, x, z }, i) => { const u = easeOut(clamp(k * 1.5 - i * .1)); const px = lerp(x, x * .25, u), pz = lerp(z, 1.2 + (z - 1.2) * .28, u); p.place(px, pz, 0, Math.atan2(-px, 1.2 - pz)); p.pose(u < 1 ? soma(andar(t + i, { f: 1.6 }), { shR: [100, 30], shL: [100, 30] }) : soma(G.abraco)); rosto(p, null, t, 'rindo'); });
      cam(cm, [[0, [.4, 2.2, 5.6]], [1, [.3, 1.8, 4.4]]], [0, 1.0, 1.2], easeIO(k)); return { ...RICO, sat: 1.25, bloom: .18, bloomT: .92, tint: '#FFF6E2' }; }; }),
  // D26 — "virou melhor amigo": um sujeito agarrado nele tirando selfie.
  cena(T(28, 7), T(28, 10), { fov: 34 }, (c) => { const S = mansaoSala(c); const g = ator(c, GUI_RICO_OC, 0, 1.2, .2); const a = ator(c, FESTA(11), .42, 1.25, -.1); const p = celularB(); c.add(p);
    return (t, k, cm) => { g.pose(vivo(t, 1, .3)); rosto(g, null, t, 'neutro', { look: [.3, 0] }); a.pose(soma(vivo(t, 3, .3), { shL: [80, 80], elL: 30, shR: [150, 10], elR: 40, headZ: -10 })); rosto(a, null, t, 'rindo'); naMao(p, a, 'R', [0, -.05, .04]);
      cam2(cm, g, a, k, { d: [2.4, 2.1], a: [180, 172], y: [.05, 0] }); return { ...RICO, bloom: .25, flash: (t * 2) % 1 < .05 ? .3 : 0 }; }; }),
  // D27 — "parente que ele nem sabia que existia": no portão, um tio com mala acenando.
  cena(T(28, 10), T(28, 17), { fov: 38 }, (c) => { const F = mansaoFachada(c); const ti = ator(c, pessoa(77, { bigode: '#3A2A20' }), .3, 5.0, Math.PI); const m = malaV(); c.add(m); const g = ator(c, GUI_RICO_OC, 0, 2.6, 0);
    return (t, k, cm) => { ti.pose(soma(vivo(t, 2, .5), { shR: [150 + Math.sin(t * 9) * 15, 30], elR: 30 })); rosto(ti, null, t, 'rindo'); naMao(m, ti, 'L', [0, -.05, .02], false); m.rotation.set(0, Math.PI, 0); g.pose(vivo(t, 1, .4)); rosto(g, null, t, 'desconfiado');
      cam(cm, [[0, [-1.2, 1.5, .8]], [1, [-.9, 1.45, 1.4]]], [.3, 1.3, 5.0], easeIO(k)); return {}; }; }),
  // D28 — "apareceu pedindo empréstimo": o papel de EMPRÉSTIMO empurrado na cara dele.
  cena(T(28, 17), T(28, 20), { fov: 32 }, (c) => { const F = mansaoFachada(c); const ti = ator(c, pessoa(77, { bigode: '#3A2A20' }), .25, 3.3, Math.PI); const d = documento('EMPRÉSTIMO', { nome: 'R$ 500.000', carimbo: 'URGENTE' }); c.add(d); const g = ator(c, GUI_RICO_OC, 0, 2.6, 0);
    return (t, k, cm) => { const e = easeOut(clamp(k * 2)); ti.pose(soma(vivo(t, 2, .4), { shR: [70 + e * 20, 10], elR: 20 })); rosto(ti, null, t, 'feliz'); naMao(d, ti, 'R', [0, -.02, .12], false); d.rotation.set(0, Math.PI, 0); g.pose(vivo(t, 1, .3)); rosto(g, null, t, 'desconfiado');
      const p = d.position; cam(cm, [[0, [p.x + .75, p.y + .25, p.z - 1.9]], [1, [p.x + .5, p.y + .12, p.z - 1.45]]], [p.x, p.y + .05, p.z], easeIO(k)); return { focus: 1.5, range: .5 }; }; }),
  // D29 — "ele comprou uma mansão": vista aérea da mansão, grua.
  cena(T(28, 20), T(28, 26), { fov: 44 }, (c) => { const F = mansaoFachada(c); return (t, k, cm) => { cam(cm, [[0, [-9, 9, 14]], [1, [-3, 6, 12]]], [0, 2.5, -4], easeIO(k)); return { ...RICO }; }; }),
  // D30 — "com tanto quarto que nunca entrou em metade": ele pequenininho no corredor sem fim, portas fechadas.
  cena(T(28, 26), T(28, 32), { fov: 46 }, (c) => { const M = corredorMansao(c); const g = ator(c, GUI_RICO_OC, 0, -4, Math.PI);
    return (t, k, cm) => { g.place(0, -4 - k * 2, 0, Math.PI); g.pose(andar(t, { f: 1.2, amp: .5 })); rosto(g, null, t, 'neutro'); cam(cm, [[0, [0, 2.9, 2.2]], [1, [0, 2.8, 1.6]]], [0, .8, -8], k); return { sat: .8 }; }; }),
  // D31 — "e as festas na casa dele viviam cheias": festa na piscina à noite, luzinhas, câmera passando no meio.
  cena(T(28, 32), T(28, 39), { fov: 42 }, (c) => { const S = festa(c, { fora: [7, 8] }); return (t, k, cm) => { S.anima(t); S.g.pose(soma(vivo(t, 1, .4), { shR: [50, 20], elR: 90 })); rosto(S.g, null, t, 'neutro');
    cam(cm, [[0, [-5.5, 3.6, 7.2]], [1, [3.8, 3.2, 6.8]]], [[0, [-1, .9, 2.4]], [1, [1, .9, 2.4]]], easeIO(k)); return { ...RICO, bloom: .4 }; }; }),
  // D32 — "de gente que ele não sabia o nome": ele no meio, perdido, olhando em volta; câmera girando em volta dele.
  cena(T(28, 39), T(29, 0), { fov: 36 }, (c) => { const S = festa(c, { fora: [6, 7, 8, 9, 10, 11] }); return (t, k, cm) => { S.anima(t); S.g.pose(soma(vivo(t, 1, .4), { headY: Math.sin(t * 1.7) * 30 })); rosto(S.g, null, t, 'preocupado', { look: [Math.sin(t * 1.7) * .6, 0] });
    const a = -.8 + k * 1.6; cam(cm, [[0, [Math.sin(a) * 2.6, 1.6, 2.4 + Math.cos(a) * 2.6]], [1, [Math.sin(a) * 2.6, 1.6, 2.4 + Math.cos(a) * 2.6]]], [0, 1.4, 2.4], k, 0, .3); return { ...RICO, focus: 2.6, range: .6, blur: 1.4 }; }; }),
  // D33 — mãe: "Filho, quem é esse povo todo?" (na beira da festa, de chinelo).
  cena(T(29, 0), T(30, 0), { fov: 34 }, (c) => { const S = festa(c, { fora: [3, 7, 8, 9, 11] }); const m = ator(c, MAE, 1.0, 3.2, -2.6); return (t, k, cm) => { S.anima(t); fala(m, 'm', t, 'desconfiado', soma(vivo(t, 3, .4), { shL: [40, 20], elL: 100 }));
    S.g.place(.2, 2.4, 0, .5); S.g.pose(vivo(t, 1, .4)); rosto(S.g, null, t, 'neutro'); camK(cm, m, k, { d: [2.3, 2.05], a: [-42, -34], y: [0, 0] }); return { sat: 1.1, exposure: 1.12 }; }; }),
  // D34 — Guilherme: "Amigos, mãe" (de óculos escuros, sem tirar o olho do celular).
  cena(T(30, 0), T(31, 0), { fov: 34 }, (c) => { const S = festa(c, { fora: [4, 5, 8, 9, 11] }); const p = celularB(); c.add(p); return (t, k, cm) => { S.anima(t); S.g.place(.2, 2.4, 0, .5); fala(S.g, 'g', t, 'neutro', soma(vivo(t, 1, .3), G.celular, { headX: 14 })); naMao(p, S.g, 'R', [0, -.05, .03]);
    camK(cm, S.g, k, { d: [2.2, 2.0], a: [20, 12], y: [0, 0] }); return { ...RICO }; }; }),
  // D35 — mãe: "Amigo de quem?" (sobrancelha levantada, braço cruzado).
  cena(T(31, 0), T(32, 0), { fov: 32 }, (c) => { const S = festa(c, { fora: [3, 7, 8, 9, 11] }); const m = ator(c, MAE, 1.0, 3.2, -2.6); return (t, k, cm) => { S.anima(t); fala(m, 'm', t, 'desconfiado', soma(vivo(t, 3, .3), G.bracoCruzado));
    camK(cm, m, k, { d: [2.1, 1.9], a: [-38, -30], y: [0, 0] }); return { sat: .9, vig: .55, exposure: 1.1 }; }; }),

  // D36 — "E sem perceber, ele foi deixando de ser quem era": o colete velho jogado no sofá, ele passa sem olhar.
  cena(T(32, 0), T(32, 10), { fov: 36 }, (c) => { const S = mansaoSala(c); const g = ator(c, GUI_RICO_OC, 1.5, -2.1, -Math.PI / 2); const cv = new THREE.Group(); cv.position.set(-1.0, .56, -.7); cv.rotation.set(-.12, .3, 0); c.add(cv); cv.add(rb(.46, .035, .52, '#2E8B4E', 0, 0, 0, { out: .006 })); cv.add(bx(.06, .04, .5, '#F2F2EA', -.05, .005, 0)); cv.add(bx(.12, .045, .06, '#FFFFFF', .13, .006, -.12)); cv.add(bx(.11, .047, .02, '#C8302A', .13, .007, -.14));
    return (t, k, cm) => { g.place(lerp(1.6, -2.8, k), -2.1, 0, -Math.PI / 2); g.pose(soma(andar(t, { f: 1.2, amp: .5 }), G.celular)); rosto(g, null, t, 'neutro', { look: [0, -.5] });
      cam(cm, [[0, [-.75, 1.05, .55]], [1, [-.95, 1.15, .35]]], [[0, [-1.0, .56, -.7]], [1, [-1.1, .8, -1.6]]], easeIO(k)); return { sat: .8, focus: 1.4, range: .5 }; }; }),
  // D37 — "parou de atender o Tiago": o celular vibrando na mesa de vidro, "TIAGO" — recusado.
  cena(T(32, 10), T(32, 15), { fov: 30, bg: '#0E0C10' }, (c) => { mesaEscura(c, '#BFE4F0', '#FFFFFF'); const p = celularB(); c.add(p); p.rotation.x = -Math.PI / 2; p.position.y = .01; p.scale.setScalar(1.5);
    return (t, k, cm) => { const rec = k > .7; p.position.x = rec ? 0 : Math.sin(t * 70) * .004; p.tela.paint(rec ? 'r' : 'c' + Math.floor(t * 4) % 2, (x, w, h) => pCel(x, w, h, rec ? { apagado: true } : { chamada: 'TIAGO', sub: 'chamando...' }));
      cam(cm, [[0, [.15, .45, .35]], [1, [.05, .32, .2]]], [0, .01, 0], easeIO(k)); return { vig: .6 }; }; }),
  // D38 — "parou de jantar com a mãe": a mãe sozinha na mesa enorme, dois pratos, uma cadeira vazia.
  cena(T(32, 15), T(32, 21), { fov: 38 }, (c) => { const S = mansaoSala(c, { noite: true }); const me = new THREE.Group(); me.position.set(2.3, 0, -2.7); c.add(me); me.add(rb(3.2, .08, 1.1, '#6A4A30', 0, .76, 0, { out: .008 })); for (const [x, z] of [[-1.5, -.48], [1.5, -.48], [-1.5, .48], [1.5, .48]]) me.add(bx(.08, .76, .08, '#4A3220', x, .38, z));
    for (const x of [-1.2, 1.2]) { me.add(rb(.5, .9, .08, '#8A6A4A', x + (x < 0 ? -.4 : .4), .45, 0, { out: .006 })); const pr = new THREE.Mesh(new THREE.CylinderGeometry(.14, .12, .02, 20), toon('#F4F1EA')); pr.position.set(x * .8, .81, 0); me.add(pr); }
    const m = ator(c, MAE, .75, -2.7, Math.PI / 2); sentar(m, .75, -2.7, Math.PI / 2, .5);
    return (t, k, cm) => { m.pose(sentado(soma(vivoS(t, 3, .2), { shR: [50, 10], elR: 60, headX: 10 }))); rosto(m, null, t, 'triste', { look: [.5, -.2] }); cam(cm, [[0, [4.0, 1.9, 1.2]], [1, [3.3, 1.65, .5]]], [1.6, .9, -2.7], easeIO(k)); return { ...CINZA, sat: .55, vig: .7 }; }; }),
  // D39 — "e o envelope lacrado foi parar no fundo de uma gaveta": a gaveta abre, o envelope cai lá dentro.
  cena(T(32, 21), T(32, 31), { fov: 32, bg: '#0A0806' }, (c) => { mesaEscura(c, '#1A1410', '#FFD8A0'); const gv = gaveta(); c.add(gv); const e = envelope(); gv.fundo.add(e); e.rotation.x = -Math.PI / 2;
    return (t, k, cm) => { gv.abre(smooth(clamp(k * 2.5))); const q = clamp((k - .35) / .4); e.position.set(.05, .32 + (1 - easeOut(q)) * .5, .02); e.rotation.z = (1 - q) * 1.2; e.visible = k > .3;
      cam(cm, [[0, [.2, 1.2, 1.2]], [1, [.1, 1.0, .8]]], [0, .32, .2], easeIO(k)); return { vig: .75 }; }; }),
  // D40 — "debaixo de um relógio que custava mais que a casa antiga dele": o relógio de ouro cai em cima, a gaveta fecha no escuro.
  cena(T(32, 31), T(33, 0), { fov: 30, bg: '#0A0806' }, (c) => { mesaEscura(c, '#1A1410', '#FFD8A0'); const gv = gaveta(); c.add(gv); const e = envelope(); gv.fundo.add(e); e.rotation.x = -Math.PI / 2; e.position.set(.05, .322, .02); const r = relogioOuro(1.6); gv.fundo.add(r);
    return (t, k, cm) => { const q = easeOut(clamp(k * 3)); r.position.set(.04, .34 + (1 - q) * .4, .05); r.rotation.set(0, t * .3, (1 - q) * .8); gv.abre(1 - smooth(clamp((k - .55) / .4)));
      cam(cm, [[0, [.2, 1.05, .95]], [1, [.08, 1.2, 1.15]]], [0, .33, .1], easeIO(k)); return { ...RICO, exposure: 1 - smooth(clamp((k - .7) / .3)) * .7, vig: .8 }; }; }),
];
