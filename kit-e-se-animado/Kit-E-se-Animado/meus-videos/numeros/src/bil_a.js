// ATO A — abertura no corredor 7 (falas 0 a 4): a lata de milho, o homem de terno, o envelope, as 4 promessas e a rebobinada.
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, vivoS, parado, andar, clamp, lerp, easeIO, easeOut, smooth, cabeca, tremor, sacud, add3, mesaEscura, G, RICO, RICO2, CINZA, ajoelhaLata, tela2D, lento, rp, rim, camK, cam2 } from './bil_comum.js';
import { GUI, PAULO, POLICIAL } from './bil_elenco.js';
import { corredor7, casaAntiga, lata } from './bil_lugares.js';
import { envelope, pasta, algemas, pCapa } from './bil_pecas.js';

// ---------------------------------------------------------------- o corredor da abertura (uma linha do tempo só, reaproveitada na rebobinada)
const GX = -.42, GZ = .15;                 // Guilherme ajoelhado, de frente pra prateleira da esquerda
const PX = .55, PZ = 1.0;                  // onde o Dr. Paulo para
const tAnda = T(0, 23), tChega = T(0, 33), tVira = T(0, 34), tSolta = T(0, 61), tFreeze = T(0, 65);
const PRY = Math.atan2(GX - PX, GZ - PZ);   // Paulo olhando pro Guilherme
export function montaCorredor(c, o = {}) {
  const C = corredor7(c, o); const g = ator(c, GUI, GX, GZ, -Math.PI / 2); const p = ator(c, PAULO, PX, 4.6, Math.PI);
  const lt = lata('milho'); c.add(lt); const ps = pasta(); c.add(ps);
  /** tt: tempo da história (pode andar pra trás na rebobinada). */
  const anima = (tt, t = tt) => {
    // Paulo: entra andando pelo corredor e para do lado
    const kA = clamp((tt - tAnda) / (tChega - tAnda)); const z = lerp(4.6, PZ, easeOut(kA)); const anda = kA > 0 && kA < 1;
    p.place(PX, z, 0, kA < 1 ? Math.PI + (PRY - Math.PI) * smooth(clamp((kA - .85) / .15)) : PRY);
    p.pose(anda ? soma(andar(tt, { f: 1.6 }), { shL: [0, 6] }) : soma(vivo(t, 5, .4), { shL: [8, 8], elL: 70 }, { headX: 16 }));
    naMao(ps, p, 'L', [0, -.2, .02], false); ps.rotation.set(0, p.root.rotation.y + Math.PI / 2, 0);
    rosto(p, null, t, 'neutro', { look: [0, -.4] });
    // Guilherme: ajoelhado arrumando lata; quando o Paulo para, vira e olha pra cima
    const kv = smooth(clamp((tt - tVira) / .6)); g.place(GX, GZ, 0, -Math.PI / 2 + kv * 1.55);
    g.pose(soma(ajoelhaLata(t, 1 - kv), { headX: lerp(10, -28, kv), lean: lerp(14, 2, kv), bob: Math.sin(t * 6) * .004 * (1 - kv) }, kv > .5 ? { shR: [40, 12], elR: 60 } : {}));
    rosto(g, null, t, tt > tSolta - .4 ? 'surpreso' : kv > .3 ? 'preocupado' : 'feliz', { look: [kv * .2, kv * .6] });
    // a lata: na mão até soltar, depois cai e rola (em câmera lenta no vídeo)
    if (tt < tSolta) { naMao(lt, g, 'R', [0, -.1, .04], false); lt.rotation.set(0, 0, 0); lt.userData.p0 = lt.position.clone(); }
    else { const p0 = lt.userData.p0 || new THREE.Vector3(GX + .3, .7, GZ + .2); const s = (Math.min(tt, o.semFreeze ? 1e9 : tFreeze) - tSolta) * .38 + (tt > tFreeze + .9 ? (tt - tFreeze - .9) * .9 : 0);
      const y = p0.y - 4.9 * s * s; if (y > 0) { lt.position.set(p0.x + s * .2, y, p0.z + s * .3); lt.rotation.set(s * 3, 0, s * 2); }
      else { const s0 = Math.sqrt(p0.y / 4.9), r = s - s0; lt.position.set(p0.x + s0 * .2, .045, p0.z + s0 * .3 + r * 1.2); lt.rotation.set(Math.PI / 2, 0, -r * 26); } }
    C.relogio.set(o.relogio || 'TER 10:15');
  };
  return { C, g, p, lt, ps, anima };
}

export const ATO_A = [
  // A1 — "E se você ficasse bilionário?": macro da lata de milho sendo encaixada na prateleira, perfeita.
  cena(0, T(0, 5), { fov: 34 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(t); const lh = S.lt.position;
    cam(cm, [[0, [-.8, .7, GZ - 1.1]], [1, [-.8, .66, GZ - .85]]], [[0, [lh.x - .03, lh.y - .04, lh.z]], [1, [lh.x - .05, lh.y - .05, lh.z]]], easeIO(k)); return { focus: .8, range: .3, sat: 1.1 }; }; }),
  // A2 — "O Guilherme ficou numa terça-feira": câmera sobe do Guilherme até a placa verde do corredor 7.
  cena(T(0, 5), T(0, 10), { fov: 44 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(t); const q = easeIO(k);
    cam(cm, [[0, [.3, .9, 2.8]], [1, [.1, 1.9, 2.3]]], [[0, [GX, .7, GZ]], [1, [0, 2.6, -.6]]], q); return {}; }; }),
  // A3 — "às dez e quinze da manhã": relógio digital "TER 10:15".
  cena(T(0, 10), T(0, 16), { fov: 30 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(t);
    cam(cm, [[0, [.35, 2.2, -4.6]], [1, [.15, 2.3, -5.6]]], [0, 2.35, -6.93], easeIO(k)); return { bloom: .35, bloomT: .8 }; }; }),
  // A4 — "ajoelhado no corredor sete de um supermercado": plano aberto do corredor, ele cantarolando.
  cena(T(0, 16), T(0, 23), { fov: 40 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(t);
    cam(cm, [[0, [.45, 1.3, 3.6]], [1, [.3, 1.15, 2.4]]], [[0, [GX, .8, GZ - .5]], [1, [GX, .75, GZ]]], easeIO(k)); return {}; }; }),
  // A5 — "arrumando lata de milho": de lado, a mão encaixando, rótulo do milho.
  cena(T(0, 23), T(0, 27), { fov: 32 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(t);
    const lp = S.lt.position; cam(cm, [[0, [.45, 1.15, GZ + 2.3]], [1, [.35, 1.05, GZ + 1.9]]], [[0, [lp.x + .1, lp.y + .1, lp.z]], [1, [lp.x + .05, lp.y + .05, lp.z]]], k); return { focus: 1.3, range: .5 }; }; }),
  // A6 — "quando um homem de terno entrou": sapato social batendo no piso, em câmera lenta, câmera no chão.
  cena(T(0, 27), T(0, 33), { fov: 36 }, (c) => { const S = montaCorredor(c); const a = T(0, 27);
    return (t, k, cm) => { const tt = a + 1.2 + (t - a) * .45; S.anima(tt, t); const pz = S.p.root.position.z;
      cam(cm, [[0, [PX - .55, .1, pz - 1.1]], [1, [PX - .5, .12, pz - 1.0]]], [PX, .14, pz], k); return { focus: 1.0, range: .5, bloom: .5 }; }; }),
  // A7 — "parou do lado dele": de baixo, a sombra do homem cobrindo o Guilherme, ele olha pra cima.
  cena(T(0, 33), T(0, 38), { fov: 38 }, (c) => { const S = montaCorredor(c); const l = new THREE.SpotLight('#FFF4E0', 5, 8, .6, .5, 1.2); l.position.set(PX + .6, 3.2, PZ + 1.2); l.target.position.set(GX, .4, GZ); c.add(l, l.target);
    return (t, k, cm) => { S.anima(t); cam(cm, [[0, [.1, .5, .25]], [1, [.14, .42, .28]]], [[0, [PX - .05, 1.55, PZ]], [1, [PX, 1.72, PZ]]], easeIO(k)); return { exposure: 1 - .15 * k, vig: .6 }; }; }),
  // A8 — "e falou o nome dele inteiro": close no crachá do colete (lupa vermelha na tela).
  cena(T(0, 38), T(0, 43), { fov: 26 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(t); S.g.headG.updateMatrixWorld(true); const L = (x, y, z) => { const v = S.g.headG.localToWorld(new THREE.Vector3(x, y, z)); return [v.x, v.y, v.z]; }; const h = L(.12, -.14, .12); const f = L(.22, .02, 1.3), f2 = L(.18, -.02, 1.1);
    cam(cm, [[0, f], [1, f2]], h, easeIO(k)); return { focus: 1.2, range: .4 }; }; }),
  // A9 — "o dono da rede de mercados": contra-plongée do Dr. Paulo, sério, olhando pra baixo.
  cena(T(0, 43), T(0, 49), { fov: 34 }, (c) => { const S = montaCorredor(c); rim(c, '#FFE8C0', 1.4, [PX - 2, 3, PZ - 3]);
    return (t, k, cm) => { S.anima(t); cam(cm, [[0, [-.2, .4, -.6]], [1, [-.12, .35, -.45]]], cabeca(S.p, .15), easeIO(k)); return { vig: .6 }; }; }),
  // A10 — "onde ele trabalhava": rosto do Guilherme, sem entender.
  cena(T(0, 49), T(0, 52), { fov: 30 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(t); camK(cm, S.g, k, { d: [2.2, 1.9], a: [25, 12], y: [.35, .3] }); return { focus: 1.9, range: .5 }; }; }),
  // A11 — "um homem que ele nunca tinha visto na vida": dois no fundo do corredor, câmera entrando.
  cena(T(0, 52), T(0, 61), { fov: 38 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(t);
    cam(cm, [[0, [.2, 1.4, -3.4]], [1, [.05, 1.15, -1.6]]], [[0, [0, .9, PZ]], [1, [GX + .3, .8, GZ]]], easeIO(k)); return {}; }; }),
  // A12 — "tinha morrido e deixado tudo pra ele": a lata escorrega da mão em câmera lenta e congela no ar.
  cena(T(0, 61), T(1, 0), { fov: 34 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(t); const f = t > tFreeze;
    const lp = S.lt.position; cam(cm, [[0, [GX + .25, .5, GZ + 1.7]], [1, [GX + .15, .38, GZ + 1.4]]], [lp.x, lp.y, lp.z], f ? clamp((tFreeze - T(0, 61)) / (T(1, 0) - T(0, 61))) : k);
    const s = sacud(t, tFreeze, .03); cm.position.add(new THREE.Vector3(...s)); return { focus: .9, range: .4, flash: tremor(t, tFreeze, .5), sat: f ? .7 : 1, vig: f ? .75 : .45 }; }; }),

  // B1 — "Guilherme, o senhor Armando Vitorino deixou pro senhor": Dr. Paulo abre a pasta de couro.
  cena(T(1, 0), T(1, 5), { fov: 34 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(t); fala(S.p, 'p', t, 'neutro', { shL: [40, 10], elL: 80, shR: [30, 10], elR: 70, headX: 18 }); naMao(S.ps, S.p, 'L', [0, -.12, .06], false); S.ps.rotation.set(-.4, PRY, 0);
    const hp = cabeca(S.p, .05); cam(cm, [[0, [-.05, 1.45, 3.1]], [1, [.0, 1.35, 2.6]]], [hp[0] - .35, hp[1] - .45, hp[2] - .2], easeIO(k)); return { vig: .55 }; }; }),
  // B2 — "pro senhor": o Guilherme ainda ajoelhado, olhando pra cima.
  cena(T(1, 5), T(1, 8), { fov: 30 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(t); rosto(S.g, null, t, 'surpreso', { look: [.2, .7] }); camK(cm, S.g, k, { d: [2.2, 2.0], a: [-10, 5], y: [.9, .8] }); return {}; }; }),
  // B3 — "quatro bilhões e trezentos milhões de reais": zoom rápido no rosto, boca aberta (contador na tela).
  cena(T(1, 8), T(1, 13), { fov: 34 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(t); rosto(S.g, null, t, 'surpreso', { look: [.2, .7], mouth: { open: .85 } }); const z = easeOut(clamp(k * 3)); camK(cm, S.g, z, { d: [4.2, 1.8], a: [10, 10], y: [1.2, .5], ease: false }); return { ...RICO, sat: 1 + z * .3 }; }; }),
  // B4 — "e isso aqui": a mão do advogado tira algo da pasta.
  cena(T(1, 13), T(2, 0), { fov: 30 }, (c) => { const S = montaCorredor(c); const e = envelope(); c.add(e); e.scale.setScalar(.8);
    return (t, k, cm) => { S.anima(t); S.p.pose(soma(vivoS(t, 5, .3), { shL: [40, 10], elL: 80, shR: [30 + k * 30, 10], elR: 70 - k * 20, headX: 18 })); naMao(S.ps, S.p, 'L', [0, -.12, .06], false); S.ps.rotation.set(-.4, PRY, 0);
      naMao(e, S.p, 'R', [0, -.08, .05]); e.rotateX(-Math.PI / 2); const pp = S.ps.position;
      cam(cm, [[0, [pp.x - .9, pp.y + .3, pp.z - .4]], [1, [pp.x - .75, pp.y + .25, pp.z - .3]]], [pp.x, pp.y + .08, pp.z], k); return { focus: .9, range: .3 }; }; }),

  // C1 — "E entregou um envelope lacrado": close extremo do envelope girando devagar (mistério).
  cena(T(2, 0), T(2, 5), { fov: 30, bg: '#0A0806' }, (c) => { mesaEscura(c, '#1A1410', '#FFD8A0'); const e = envelope(); c.add(e); e.position.y = .02; e.rotation.x = -Math.PI / 2;
    return (t, k, cm) => { e.rotation.z = .3 - k * .4; cam(cm, [[0, [.3, .32, .25]], [1, [.12, .22, .14]]], [0, .02, 0], easeIO(k)); return { focus: .3, range: .2, vig: .8, bloom: .5 }; }; }),
  // C2 — "com cera vermelha": a cera com o "A".
  cena(T(2, 5), T(2, 8), { fov: 26, bg: '#0A0806' }, (c) => { mesaEscura(c, '#1A1410', '#FFD8A0'); const e = envelope(); c.add(e); e.position.y = .02; e.rotation.x = -Math.PI / 2;
    return (t, k, cm) => { cam(cm, [[0, [-.08, .12, .1]], [1, [-.04, .09, .06]]], [0, .025, 0], k, .2 - k * .2); return { focus: .12, range: .08, vig: .85 }; }; }),
  // C3 — "e escrito na frente, com letra de caneta tinteiro": a escrita aparecendo traço por traço.
  cena(T(2, 8), T(2, 17), { fov: 30, bg: '#0A0806' }, (c) => { mesaEscura(c, '#1A1410', '#FFD8A0'); const e = envelope({ escrito: 0 }); c.add(e); e.position.y = .02; e.rotation.x = -Math.PI / 2;
    return (t, k, cm) => { e.escreve(clamp((t - T(2, 12)) / (T(2, 17) - T(2, 12) + .3))); cam(cm, [[0, [0, .3, .14]], [1, [.02, .22, .1]]], [0, .02, .03], easeIO(k)); return { focus: .25, range: .2, vig: .7 }; }; }),
  // C4 — "só abra daqui a um ano": a mão do Guilherme pega o envelope, tremendo.
  cena(T(2, 17), T(3, 0), { fov: 30 }, (c) => { const S = montaCorredor(c); const e = envelope(); c.add(e);
    return (t, k, cm) => { S.anima(t); S.g.pose(soma(G.ajoelhado, { shR: [58, 6], elR: 40, shL: [58, 6], elL: 40, headX: 20, lean: 6 }, { shR: [58 + Math.sin(t * 40) * 1.5, 6] })); rosto(S.g, null, t, 'surpreso', { look: [0, -.6] });
      { const n = cabeca(S.g, 0), ry = S.g.root.rotation.y; e.position.set(n[0] + Math.sin(ry) * .32, n[1] - .1, n[2] + Math.cos(ry) * .32); } e.rotation.set(-.35, S.g.root.rotation.y, Math.sin(t * 40) * .02); e.scale.setScalar(1.25); const p = e.position; camK(cm, S.g, k, { d: [1.9, 1.7], a: [-25, -15], y: [.05, 0], alvo: [p.x + .1, p.y + .1, p.z], xlim: .7 }); return { focus: 1.6, range: .5 }; }; }),

  // D1 — "Nesse ano, o Guilherme vai": rosto dele no escuro, iluminado de baixo pelo envelope.
  cena(T(3, 0), T(3, 7), { fov: 32, bg: '#050508' }, (c) => { c.add(new THREE.AmbientLight('#4A4A6A', .4)); const l = new THREE.PointLight('#FFD8A0', 4, 3, 1.5); l.position.set(0, .7, .45); c.add(l); const g = ator(c, GUI, 0, 0, 0); const e = envelope(); c.add(e);
    return (t, k, cm) => { g.pose(soma(vivoS(t, 1, .3), { shR: [45, 8], elR: 60, shL: [45, 8], elL: 60, headX: 14 })); rosto(g, null, t, 'preocupado', { look: [0, -.5] }); naMao(e, g, 'R', [.02, -.06, .1], false); e.position.x -= .08; e.rotation.set(-.3, 0, .05); e.scale.setScalar(1.25);
      camK(cm, g, k, { d: [2.6, 2.1], a: [-30, -10], y: [-.2, -.1], dyA: -.15 }); return { vig: .85 }; }; }),
  // D2 — "homem mais famoso do país": a capa de revista com flashes de fotógrafos.
  tela2D(T(3, 7), T(3, 12), (x, w, h, t) => { pCapa(x, w, h); const f = (t * 3.1) % 1; if (f < .12) { x.fillStyle = `rgba(255,255,255,${.7 * (1 - f / .12)})`; x.fillRect(0, 0, w, h); } }, { zoom: .06, roll: .04, fx: { sat: 1.25, tint: '#FFF0D0', bloom: .22, bloomT: .9, vig: .5 } }),
  // D3 — "vai ser acusado de um crime": algemas balançando, sirene azul e vermelha.
  cena(T(3, 12), T(3, 18), { fov: 30, bg: '#05060C' }, (c) => { c.add(new THREE.AmbientLight('#3A3A5A', .3)); const L = [['#FF2A2A', -1.2], ['#2A6AFF', 1.2]].map(([cor, x]) => { const l = new THREE.PointLight(cor, 0, 6, 1.2); l.position.set(x, 1.6, 1); c.add(l); return l; });
    const pol = ator(c, POLICIAL(4), 0, -.1, 0); const a = algemas(); c.add(a);
    return (t, k, cm) => { pol.pose(soma(vivoS(t, 2, .2), { shR: [85, 8], elR: 20 })); rosto(pol, null, t, 'bravo'); naMao(a, pol, 'R', [0, -.12, .02], false); a.rotation.set(.15, Math.sin(t * 1.7) * .3, Math.sin(t * 3.3) * .4);
      L.forEach((l, i) => { l.intensity = 8 * Math.max(0, Math.sin(t * 9 + i * Math.PI)) ** 2; }); const p = a.position; cam(cm, [[0, [p.x + .15, p.y + .05, p.z + .75]], [1, [p.x + .05, p.y, p.z + .55]]], [p.x, p.y - .02, p.z], k); return { focus: .65, range: .3, vig: .8 }; }; }),
  // D4 — "vai perder quase tudo": a goteira pingando em cima da TV velha (frio, sem cor).
  cena(T(3, 18), T(3, 22), { fov: 32 }, (c) => { const H = casaAntiga(c, { noite: true }); return (t, k, cm) => { H.goteira(t, 1);
    cam(cm, [[0, [H.xTV + .7, 1.45, H.zTV + 1.9]], [1, [H.xTV + .45, 1.4, H.zTV + 1.5]]], [H.xTV, 1.25, H.zTV], easeIO(k)); return { ...CINZA, focus: 1.6, range: .6 }; }; }),
  // D5 — "e só no último dia vai descobrir": o envelope sozinho na mesa escura, câmera chegando.
  cena(T(3, 22), T(3, 29), { fov: 30, bg: '#050405' }, (c) => { mesaEscura(c, '#140E0A', '#FFC890'); const e = envelope(); c.add(e); e.position.y = .02; e.rotation.x = -Math.PI / 2;
    return (t, k, cm) => { cam(cm, [[0, [.0, .7, .7]], [1, [0, .25, .25]]], [0, .02, 0], easeIO(k)); return { vig: .85, focus: .5, range: .3 }; }; }),
  // D6 — "por que um bilionário escolheu justamente ele": o lacre começa a rachar... corte antes de abrir.
  cena(T(3, 29), T(4, 0), { fov: 24, bg: '#050405' }, (c) => { mesaEscura(c, '#140E0A', '#FFC890'); const e = envelope(); c.add(e); e.position.y = .02; e.rotation.x = -Math.PI / 2;
    return (t, k, cm) => { const r = clamp((t - T(3, 33)) / 1.6) * .06; e.quebra(r + Math.sin(t * 60) * .002 * (r > 0)); cam(cm, [[0, [0, .2, .1]], [1, [0, .1, .05]]], [0, .02, 0], easeIO(k), Math.sin(t * 30) * .003); return { vig: .9, focus: .12, range: .1, flash: k > .97 ? 1 : 0 }; }; }),

  // E1 — "Mas pra entender isso": REBOBINA. A lata volta pra mão, o advogado sai de ré.
  cena(T(4, 0), T(4, 4), { fov: 40 }, (c) => { const S = montaCorredor(c, { semFreeze: true }); return (t, k, cm) => { const tt = tFreeze + 1 - (t - T(4, 0)) * 4.6; S.anima(tt, t);
    cam(cm, [[0, [-.25, 1.8, 5.6]], [1, [-.2, 1.7, 5.0]]], [0, .9, 0], k, Math.sin(t * 40) * .004); return { sat: .6, tint: '#C8E0FF', vig: .6, flash: (t * 7) % 1 < .07 ? .25 : 0 }; }; }),
  // E2 — "a gente precisa voltar uma semana": o relógio digital girando pra trás.
  cena(T(4, 4), T(5, 0), { fov: 28 }, (c) => { const S = montaCorredor(c); return (t, k, cm) => { S.anima(T(0, 16), t); const d = Math.floor(clamp(k * 1.15) * 7);
    const dias = ['TER', 'SEG', 'DOM', 'SÁB', 'SEX', 'QUI', 'QUA', 'TER']; const hh = String((10 - Math.floor(t * 23) % 10 + 20) % 24).padStart(2, '0'), mm = String((59 - Math.floor(t * 97) % 60)).padStart(2, '0');
    S.C.relogio.set(k > .9 ? 'TER 10:15' : `${dias[d]} ${hh}:${mm}`, '#FF3A2A'); cam(cm, [[0, [.2, 2.25, -5.4]], [1, [.05, 2.33, -6.1]]], [0, 2.35, -6.93], k, (1 - k) * .1); return { sat: .7, bloom: .4, bloomT: .75, vig: .7 }; }; }),
];
