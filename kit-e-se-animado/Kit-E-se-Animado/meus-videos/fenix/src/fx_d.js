// BLOCO D — a pausa da quarta parede no shopping (o pedido de inscrição), as TVs com a major refém, o plano do galpão 4 e a chegada de chinelo (linhas 32 a 47).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, clamp, lerp, smooth, easeIO, sprite, P, PM, PR, seq, F, T, tela2D, orbita, move, poeira, vivoF, G,
  SHOP, GELO, ss, tomba, dePe, sentado, linhasVHS, treme, ofego, andar, correr, rir, pular } from './fx_comum.js';
import * as L from './fx_lugares.js';
import * as E from './fx_elenco.js';
import * as X from './fx_pecas.js';

const PI = Math.PI;
const SENTA = { bob: -.17, hipL: [88, 4], hipR: [88, 4], knL: 88, knR: 88, shL: [12, 8], shR: [12, 8], elL: 30, elR: 30 };

// ------------------------------------------------------------------ PRETO E BRANCO MENOS O GUILHERME
const _cinzaTex = new Map();
function texCinza(tx) { if (!tx || !tx.image) return tx; if (_cinzaTex.has(tx.uuid)) return _cinzaTex.get(tx.uuid); const im = tx.image; const w = im.width, h = im.height; if (!w || !h) return tx;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.filter = 'grayscale(1)'; x.drawImage(im, 0, 0); const n = new THREE.CanvasTexture(cv);
  for (const k of ['wrapS', 'wrapT', 'colorSpace', 'flipY', 'magFilter', 'minFilter', 'anisotropy']) n[k] = tx[k]; n.repeat.copy(tx.repeat); n.offset.copy(tx.offset); n.needsUpdate = true; _cinzaTex.set(tx.uuid, n); return n; }
const lum = (c) => { const v = c.r * .3 + c.g * .59 + c.b * .11; return new THREE.Color(v, v, v); };
/** Prepara a cena pra ficar preto e branco (menos o que estiver dentro de 'exceto'). Devolve cor(fn): fn(obj) → 0 (cinza) .. 1 (cor). */
function cinza(c, exceto = []) { const E2 = []; const dentro = (o) => { for (let p = o; p; p = p.parent) if (exceto.includes(p)) return true; return false; };
  c.traverse((o) => { if (dentro(o)) return; if (o.isLight && o.color) { E2.push({ o, l: true, c0: o.color.clone(), c1: lum(o.color) }); return; } if (!o.material || o.userData.semCinza || o.upd) return;
    const ms = Array.isArray(o.material) ? o.material : [o.material]; const nm = ms.map((m) => { const k = m.clone(); const e = { o, m: k, c0: k.color ? k.color.clone() : null, c1: k.color ? lum(k.color) : null, e0: k.emissive ? k.emissive.clone() : null, e1: k.emissive ? lum(k.emissive) : null, t0: k.map || null, t1: k.map ? texCinza(k.map) : null, em0: k.emissiveMap || null, em1: k.emissiveMap ? texCinza(k.emissiveMap) : null }; E2.push(e); return k; });
    o.material = Array.isArray(o.material) ? nm : nm[0]; });
  const bg0 = c.background && c.background.isColor ? c.background.clone() : null; const fog0 = c.fog ? c.fog.color.clone() : null;
  return (fn, glob = 0) => { E2.forEach((e) => { const f = clamp(fn(e.o)); if (e.l) { e.o.color.lerpColors(e.c1, e.c0, f); return; } if (e.c0) e.m.color.lerpColors(e.c1, e.c0, f); if (e.e0) e.m.emissive.lerpColors(e.e1, e.e0, f);
      const tm = f > .5 ? e.t0 : e.t1; if (e.t0 && e.m.map !== tm) { e.m.map = tm; e.m.needsUpdate = true; } const te = f > .5 ? e.em0 : e.em1; if (e.em0 && e.m.emissiveMap !== te) { e.m.emissiveMap = te; e.m.needsUpdate = true; } });
    if (bg0) c.background.lerpColors(lum(bg0), bg0, glob); if (fog0) c.fog.color.lerpColors(lum(fog0), fog0, glob); };
}

// ------------------------------------------------------------------ PRAÇA DE ALIMENTAÇÃO
/** Copo de refrigerante (derrama: d 0..1). */
function copo(c) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(.05, .04, .14, 14), new THREE.MeshToonMaterial({ color: '#E8302A' }))); g.children[0].position.y = .07; const tp = new THREE.Mesh(new THREE.CylinderGeometry(.052, .052, .012, 14), new THREE.MeshToonMaterial({ color: '#F4F4F0' })); tp.position.y = .145; g.add(tp);
  c.add(g); const gotas = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.012 + (i % 3) * .006, 8, 6), new THREE.MeshToonMaterial({ color: '#5A2A10', transparent: true, opacity: .9 })); c.add(m); gotas.push(m); }
  return (p, d) => { g.position.set(p[0] + d * .3, p[1] + Math.sin(d * PI) * .25, p[2]); g.rotation.z = -d * 2.2; gotas.forEach((m, i) => { const q = clamp(d * 1.3 - i * .03); m.visible = q > 0 && q < 1; m.position.set(p[0] + q * .5 + (i % 4) * .03, p[1] + .1 + Math.sin(q * PI) * .3 - q * q * .8, p[2] + (i % 3 - 1) * .04); }); }; }
/** Cadeira de plástico (encosto pra +z): pro Guilherme sentar na mesa dele. */
function cadeira(x, z, cor = '#3AC8FF') { const g = new THREE.Group(); const m = new THREE.MeshToonMaterial({ color: cor }); const bx = (w, h, d, px, py, pz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(px, py, pz); g.add(b); };
  bx(.46, .05, .44, 0, .53, 0); bx(.46, .48, .05, 0, .8, .21); for (const [a, b2] of [[-.2, -.19], [.2, -.19], [-.2, .19], [.2, .19]]) bx(.04, .53, .04, a, .265, b2); g.position.set(x, 0, z); return g; }
/** Balão de festa preso na mão de uma criança. */
function balao(c, cor = '#FF3A6A') { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(.18, 16, 12), new THREE.MeshToonMaterial({ color: cor })); b.scale.y = 1.2; b.position.y = .9; g.add(b); const f = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .9, 4), new THREE.MeshBasicMaterial({ color: '#F4F4F0' })); f.position.y = .45; g.add(f); c.add(g); return g; }
/** Gente andando entre as mesas: caminho circular por pessoa. */
const PESSOAS = [[-6.5, 2.2, 1.6, 0], [5.8, 1.2, 1.4, 1.2], [-4.2, 3.6, 1.4, 2.2], [3.2, -5.6, 1.5, 3.4], [-8, -2, 1.2, 4.4], [7.6, 5.4, 1.3, 5.6], [4.6, -1.6, 1.2, .4], [-4.4, -5.8, 1.4, 1.8]];
/** Cena na praça. o.tF = instante em que tudo congela; o.volta = instante em que a cor volta; o.cinza = deixa preto e branco. fn(Q) → U. Q.gu, Q.S, Q.cor. */
function praca(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 40, bg: '#2A1A30' }, (c) => { const S = L.shopping(c); const gu = ator(c, o.gdef || E.GUI_LAB, o.gx ?? 0, o.gz ?? .4, o.gry ?? PI);
    const ppl = PESSOAS.map(([x, z, r, ph], i) => { const k = ator(c, i === 2 ? E.CRIANCA(1) : E.FUNDO(i), x, z, 0); return { k, x, z, r, ph }; }); const bal = balao(c); const cp = copo(c); c.add(cadeira(0, .5));
    const Q = { S, gu, c, ppl }; if (o.cinza) { S.canal(tvPausa(o.volta ?? Infinity)); S.mesas.forEach((m) => { if (Math.abs(m.position.x) < .1 && Math.abs(m.position.z - 2.9) < .2) m.visible = false; }); } const U = fn(Q); const cor = o.cinza ? cinza(c, [gu.root]) : null;
    return (t, k, cm, u) => { S.upd(t); const tF = o.tF ?? Infinity, vo = o.volta ?? Infinity; const tp = t < tF ? t : (t < vo ? tF : tF + (t - vo));
      ppl.forEach((p, i) => { const an = tp * .25 + p.ph; p.k.place(p.x + Math.cos(an) * p.r, p.z + Math.sin(an) * p.r * .6, 0, -an); p.k.pose(i === 2 ? soma(andar(tp, { f: 2.2, ph: i * .3 }), { shR: [150, 10], elR: 10 }) : andar(tp, { f: 1.7, ph: i * .3 })); rosto(p.k, null, tp, i % 3 ? 'feliz' : 'neutro', { blink: 0 }); });
      const ck = ppl[2].k; const pm = PM(ck, 'R'); bal.position.set(pm[0], pm[1] - .05, pm[2]); bal.rotation.z = Math.sin(tp * 1.5) * .1; const cd = clamp((tp - (o.tCopo ?? (a + .6))) / 1.6); cp([3.5, .78, -3.5], cd);
      if (cor) { const ini = o.cinzaIni ?? 0; const g0 = t < (o.tF ?? -1) + ini ? 1 : 0; const onda = vo < Infinity ? (t - vo) * 9 : -1; const gp = gu.root.position;
        cor((ob) => { if (g0) return 1; if (onda < 0) return 0; const wp = ob.getWorldPosition ? ob.getWorldPosition(_v) : _v.set(0, 0, 0); return clamp(onda - wp.distanceTo(gp) + 1); }, onda < 0 ? 0 : clamp(onda / 12)); }
      const r = U(t, k, cm, u) || {}; const cz = cor && t >= (o.tF ?? Infinity) && !(vo < Infinity && t > vo + 1.6); return { ...SHOP, ...(cz ? { sat: 1.25, vig: .7, exposure: .95, bloom: .15 } : {}), ...r }; };
  });
}
const _v = new THREE.Vector3();
/** TV durante a pausa: cinza com o ⏸; volta a cor junto com a cena. */
const tvPausa = (vo) => (x, w, h, t) => { const c = t > vo + .4; x.fillStyle = c ? '#1A3A8A' : '#3A3A3A'; x.fillRect(0, 0, w, h); x.fillStyle = c ? '#FFD23A' : '#BDBDBD'; x.font = `900 ${h * .3}px Inter`; x.textAlign = 'center'; x.fillText(c ? 'PROMOÇÃO' : '❚❚', w / 2, h * .6); };
/** Desenho da TV: chiado → vermelho → a major amarrada (2D). */
function tvRefem(x, w, h, t, i, o = {}) { const t0 = o.t0 ?? 0; const s = t - t0;
  if (s < .8) { for (let k = 0; k < 400; k++) { const v = Math.random() * 255 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(Math.random() * w, Math.random() * h, 6, 4); } return; }
  if (s < 1.3) { x.fillStyle = '#C8101A'; x.fillRect(0, 0, w, h); return; }
  x.fillStyle = '#0E1A2C'; x.fillRect(0, 0, w, h); x.fillStyle = '#3A4658'; for (let k = 0; k < 8; k++) x.fillRect(k * w / 8, 0, 3, h); x.fillStyle = '#C8D0DA'; for (const tx of [.12, .88]) { x.fillRect(w * tx - 30, h * .2, 60, h * .8); }
  if (o.dante) { const dx = w * lerp(1.1, .66, clamp((s - 1.3) / 1.2)); x.fillStyle = '#5A5E66'; x.fillRect(dx - 40, h * .5, 80, h * .5); x.fillStyle = '#D8A684'; x.beginPath(); x.arc(dx, h * .4, 34, 0, 7); x.fill(); x.fillStyle = '#141418'; x.fillRect(dx - 16, h * .38, 8, 6); x.fillRect(dx + 8, h * .38, 8, 6); }
  const cx = w * (o.dante ? .38 : .5); x.fillStyle = '#5A5E66'; x.fillRect(cx - 44, h * .62, 88, h * .3); x.fillStyle = '#1E2A4A'; x.fillRect(cx - 34, h * .52, 68, h * .32); x.fillStyle = '#C88E6A'; x.beginPath(); x.arc(cx, h * .4, 34, 0, 7); x.fill(); x.fillStyle = '#0E0C0C'; x.beginPath(); x.arc(cx, h * .33, 30, PI, 0); x.fill(); x.beginPath(); x.arc(cx, h * .26, 12, 0, 7); x.fill();
  x.strokeStyle = '#B89A6A'; x.lineWidth = 5; for (const y of [.6, .72]) { x.beginPath(); x.moveTo(cx - 40, h * y); x.lineTo(cx + 40, h * y); x.stroke(); } x.strokeStyle = '#D8404A'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 14, h * .33); x.lineTo(cx + 2, h * .36); x.stroke();
  x.fillStyle = '#141418'; x.fillRect(cx - 14, h * .4, 6, 5); x.fillRect(cx + 8, h * .4, 6, 5); x.fillStyle = '#E82A2A'; x.font = `900 ${h * .1}px Inter`; x.textAlign = 'left'; x.fillText('● AO VIVO', w * .04, h * .12); x.fillStyle = '#FFFFFF'; x.font = `800 ${h * .09}px Inter`; x.textAlign = 'right'; x.fillText('REFÉM', w * .96, h * .12); }

const TF = F(32, 'congela');
const VOLTA = F(36, 'pode voltar');
const PAUSA_O = { cinza: true, tF: TF + .35, volta: VOLTA + .3, tCopo: TF - .25 };
/** Guilherme andando até a câmera e se apoiando "no vidro" (câmera fixa em CAM). */
const CAM = [0, 1.35, 4.8];
const VIDRO = { shL: [95, 25], shR: [95, 25], elL: 20, elR: 20, lean: 8 };

export const PAUSA_D = seq([
  // GUILHERME: "Peraí, para tudo, narrador": entra correndo na praça e freia, a mão levantada
  [T(32, 0) - .05, (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { const e = clamp(u / 1.3); Q.gu.place(lerp(-5, 0, easeIO(e)), 1.6, 0, PI / 2 * (1 - ss(u, 1.1, .4))); Q.gu.pose(e < 1 ? correr(t, 3) : soma(vivoF(t, 2), ofego(t), { shR: [150, -20], elR: 20 })); rosto(Q.gu, 'gu', t, 'bravo', { look: [0, .4] });
    move(cm, [3.2, 1.6, 6.2], [2, 1.5, 4.8], [-2.5, 1.1, 1.6], [0, 1.25, 1.6], k, { treme: .005, t }); return {}; }, PAUSA_O)],
  // "congela a cena": a praça inteira congela e fica preto e branco; só o Guilherme continua colorido
  [F(32, 'congela'), (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(0, 1.6, 0, 0); Q.gu.pose(soma(vivoF(t, 2), { shR: [150 - u * 20, -20], elR: 20, shL: [20, 20] })); rosto(Q.gu, 'gu', t, 'feliz', { look: [.3, .4] });
    orbita(cm, [0, 1.1, 1.6], [5.2, 4.4], [1.4, .8], 35, -20, k); return {}; }, PAUSA_O)],
  // NARRADOR: "Você não pode congelar a cena, eu que": ele afasta o botão de play (que a caixa tenta apertar) com a mão
  [T(33, 0) - .05, (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(0, 1.6, 0, 0); const em = Math.max(0, Math.sin(clamp((u - .6) / .7) * PI)); Q.gu.pose(soma(vivoF(t, 2), { shR: [90 + em * 40, -60 + em * 50], elR: 30, headY: 12, headX: -10 })); rosto(Q.gu, null, t, 'desconfiado', { look: [.5, .6] });
    const h = P(Q.gu, 0, -.08, 0); move(cm, [h[0] - .5, h[1] + .35, h[2] + 2.2], [h[0] - .35, h[1] + .25, h[2] + 1.9], h, h, k); return {}; }, PAUSA_O)],
  // GUILHERME: "Ó, rapidinho": ele anda até a câmera até o rosto encher a tela e se apoia no vidro
  [T(34, 0) - .05, (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { const e = easeIO(clamp(u / 1.1)); Q.gu.place(0, lerp(1.6, CAM[2] - 1.5, e), 0, 0); if (e >= 1) fala(Q.gu, 'gu', t, 'feliz', VIDRO, .4, { look: [0, 0] }); else { Q.gu.pose(andar(t, { f: 2 })); rosto(Q.gu, 'gu', t, 'feliz', { look: [0, 0] }); }
    move(cm, CAM, CAM, [0, 1.2, 0], [0, 1.25, CAM[2] - 1.4], k, { ease: true }); return {}; }, PAUSA_O)],
  // "enquanto o governo quer me congelar": aponta pra trás (o carro da major parado lá fora)
  [F(34, 'enquanto'), (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(0, CAM[2] - 1.5, 0, 0); fala(Q.gu, 'gu', t, 'preocupado', soma(VIDRO, { shR: [100, 60], elR: 40, headY: 25 * ss(u, .2, .3) }), .5, { look: [.5 * ss(u, .2, .3), 0] });
    move(cm, CAM, [CAM[0] - .05, CAM[1], CAM[2]], [0, 1.25, 3.2], [0, 1.25, 3.2], k, { treme: .002, t }); return {}; }, PAUSA_O)],
  // "um cara de sessenta anos com cara de vinte quer me fazer de bolsa de sangue": rosto colado na tela, falando (a foto do Dante na tela)
  [F(34, 'e um cara'), (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(0, CAM[2] - 1.5, 0, 0); fala(Q.gu, 'gu', t, 'bravo', VIDRO, .6, { look: [-.2, 0] }); move(cm, CAM, [CAM[0] + .06, CAM[1], CAM[2] - .1], [0, 1.25, 3.2], [0, 1.27, 3.2], k, { treme: .002, t }); return {}; }, PAUSA_O)],
  // "deixa eu te pedir uma coisa, eu não morro": mãos no vidro, pertinho
  [F(34, 'deixa eu'), (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(0, CAM[2] - 1.5, 0, 0); fala(Q.gu, 'gu', t, 'feliz', soma(VIDRO, { headZ: Math.sin(t * 2) * 6 }), .6, { look: [0, 0] }); move(cm, [CAM[0] - .1, CAM[1], CAM[2]], [CAM[0] + .1, CAM[1], CAM[2] - .05], [0, 1.25, 3.2], [0, 1.25, 3.2], k); return {}; }, PAUSA_O)],
  // "mas esse canal morre se você não se inscrever": drama exagerado, mão no peito
  [F(34, 'mas esse'), (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(0, CAM[2] - 1.3, 0, 0); fala(Q.gu, 'gu', t, 'triste', { shR: [60, -70], elR: 120, shL: [140, 40], elL: 30, lean: -10, headX: -14, headZ: 10 }, .4, { look: [0, .4] });
    move(cm, [CAM[0] + .4, CAM[1] - .1, CAM[2] + .2], [CAM[0] + .2, CAM[1], CAM[2]], P(Q.gu, 0, -.08, 0), P(Q.gu, 0, -.1, 0), k, { treme: .003, t }); return {}; }, PAUSA_O)],
  // "sério, eu já levei uma van, um carro e uma queda de carro em movimento": conta nos dedos (os ícones na tela)
  [F(34, 'serio'), (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(0, CAM[2] - 1.5, 0, 0); const n = Math.floor(clamp((t - F(34, 'uma van')) / 2.4) * 3); fala(Q.gu, 'gu', t, 'preocupado', { shR: [100, -10], elR: 70 + n * 10, shL: [70, 10], elL: 90, headX: -6 }, .5, { look: [-.3, .2] });
    move(cm, [CAM[0] - .3, CAM[1] + .05, CAM[2]], [CAM[0] - .1, CAM[1], CAM[2] - .2], P(Q.gu, 0, -.08, 0), P(Q.gu, 0, -.08, 0), k); return {}; }, PAUSA_O)],
  // "e o que mais dói é ver gente assistindo sem estar inscrito": ajoelha no chão, drama
  [F(34, 'e o que mais'), (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(0, CAM[2] - 1.6, 0, 0); const aj = easeIO(clamp(u / .6)); fala(Q.gu, 'gu', t, 'triste', { bob: -.06 * aj, knL: 14 * aj, knR: 14 * aj, shL: [160, 40], shR: [160, -40], elL: 110 * aj, elR: 110 * aj, lean: -12 * aj, headX: -24 * aj, headZ: Math.sin(t * 3) * 8 }, .5, { look: [0, .6] });
    move(cm, [CAM[0] + .3, CAM[1], CAM[2] + .3], [CAM[0] - .2, CAM[1] + .1, CAM[2]], P(Q.gu, 0, -.08, 0), P(Q.gu, 0, -.08, 0), k); return {}; }, PAUSA_O)],
  // "então aperta aí embaixo": ele puxa o botão de baixo da tela e bate nele com o punho
  [F(34, 'entao aperta'), (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(0, CAM[2] - 1.4, 0, 0); const so = Math.max(0, Math.sin(clamp((u - .5) / .4) * PI)); fala(Q.gu, 'gu', t, 'feliz', { shR: [90 - so * 60, -10], elR: 20 + so * 50, shL: [30, 20], elL: 60, lean: so * 18, headX: so * 12 }, .4, { look: [0, -.6 * so] });
    move(cm, CAM, [CAM[0], CAM[1] - .05, CAM[2]], P(Q.gu, 0, -.08, 0), P(Q.gu, 0, -.08, 0), k, { treme: so > .9 ? .03 : .002, t }); return {}; }, PAUSA_O)],
  // "ativa o sininho": toca o sino que desce
  [F(34, 'ativa'), (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(0, CAM[2] - 1.4, 0, 0); const to = Math.max(0, Math.sin(t * 14)) * ss(u, .3, .2); fala(Q.gu, 'gu', t, 'feliz', { shR: [160, -20 + to * 20], elR: 30, shL: [20, 20], elL: 40, headX: -14 }, .3, { look: [.2, .7] });
    move(cm, CAM, CAM, P(Q.gu, 0, -.1, 0), P(Q.gu, 0, 0, 0), k); return {}; }, PAUSA_O)],
  // "e se esse vídeo passar de dez mil inscritos novos, o narrador prometeu que me dá um helicóptero no final": aponta pro canto (o adesivo)
  [F(34, 'e se esse'), (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(0, CAM[2] - 1.5, 0, 0); const ap = ss(t, F(34, 'helicoptero') - .4, .3); fala(Q.gu, 'gu', t, 'feliz', { shR: [70 + ap * 80, -10 + ap * 40], elR: 30, shL: [20, 20], elL: 40, bob: Math.max(0, Math.sin(t * 9)) * .04 }, .6, { look: [.6 * ap, .4 * ap] });
    move(cm, [CAM[0] + .3, CAM[1], CAM[2]], [CAM[0] - .2, CAM[1] + .05, CAM[2] - .1], P(Q.gu, 0, -.08, 0), P(Q.gu, 0, -.08, 0), k); return {}; }, PAUSA_O)],
  // NARRADOR: "Eu não prometi nada disso": ele assobia olhando pro lado, inocente
  [T(35, 0) - .05, (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(0, CAM[2] - 1.5, 0, 0); Q.gu.pose(soma(vivoF(t, 2), { shL: [20, -20, -60], shR: [20, -20, -60], elL: 100, elR: 100, headY: Math.sin(t * 1.5) * 25, headX: -10 })); rosto(Q.gu, null, t, 'feliz', { look: [Math.sin(t * 1.5) * .7, .5], mouth: { open: .15, round: 1 } });
    move(cm, CAM, [CAM[0] + .1, CAM[1], CAM[2] - .05], P(Q.gu, 0, -.08, 0), P(Q.gu, 0, -.08, 0), k); return {}; }, PAUSA_O)],
  // GUILHERME: "Prometeu sim, pode voltar a cena": pisca pra câmera, estala os dedos — a cor volta em onda pelo shopping, o copo termina de cair, tudo volta a andar
  [T(36, 0) - .05, (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { const es = ss(t, VOLTA, .15); Q.gu.place(0, CAM[2] - 1.5, 0, 0); fala(Q.gu, 'gu', t, 'feliz', { shR: [60 + es * 60, 20], elR: 70 - es * 30, shL: [20, 20], elL: 40 }, .4, { blink: u > .2 && u < .5 ? 1 : 0, look: [0, 0] });
    const vo = VOLTA + .3; const ab = ss(t, vo, 1.4); move(cm, [CAM[0], CAM[1], CAM[2]], [CAM[0] + 2.2 * ab, CAM[1] + 1 * ab, CAM[2] + 2 * ab], P(Q.gu, 0, -.08, 0), [0, 1, 0], k, { treme: Math.abs(t - VOLTA) < .1 ? .02 : .002, t }); return {}; }, PAUSA_O)],
], T(37, 0) - .05);

// ------------------------------------------------------------------ A TV DO SHOPPING
const TV0 = F(38, 'quando todas');
const canalRefem = (o = {}) => (x, w, h, t, i) => tvRefem(x, w, h, t, i, { t0: TV0 + (i % 3) * .05, ...o });
/** Guilherme na mesa (sentado), com pastéis. */
function naMesa(Q, t, extra = {}) { Q.gu.noChao = true; Q.gu.place(0, .45, .28, PI); Q.gu.pose(soma(SENTA, { shL: [40, 10], shR: [40, 10], elL: 80, elR: 80 }, vivoS(t, 2, 1), extra)); }
function pasteis(Q) { const ps = []; for (let i = 0; i < 5; i++) { const p = X.pastel(); p.position.set(-.15 + (i % 3) * .14, .78 + Math.floor(i / 3) * .03, -.35 + (i % 2) * .08); p.rotation.y = i; Q.c.add(p); ps.push(p); } return ps; }

export const TV_D = seq([
  // NARRADOR: "Onde a gente tava, isso, shopping, nove e vinte da noite": a praça colorida de cima, gente, bandejas
  [T(37, 0) - .05, (a, b) => praca(a, b, (Q) => { pasteis(Q); return (t, k, cm, u) => { naMesa(Q, t); rosto(Q.gu, null, t, 'feliz', { look: [0, -.4] }); move(cm, [-6, 7, 9], [-2.5, 3.6, 5.5], [0, 0, -1], [0, .8, -.3], k, { ease: true }); return {}; }; })],
  // "e o Guilherme cometeu o erro de achar que tava seguro": ele numa mesa com uma pilha de pastéis
  [F(37, 'e o guilherme'), (a, b) => praca(a, b, (Q) => { pasteis(Q); const pa = X.pastel(); const pp = X.naMaoDe(Q.c, Q.gu, pa, 'R', [0, -.06, .05], [0, 0, PI / 2]); return (t, k, cm, u) => { const mo = Math.max(0, Math.sin(t * 2.6)); naMesa(Q, t, { shR: [60 + mo * 40, -10], elR: 100 + mo * 30 }); rosto(Q.gu, null, t, 'feliz', { mouth: { open: mo * .5, smile: .6 } }); pp();
    const h = P(Q.gu, 0, -.2, 0); orbita(cm, h, [2.4, 2.0], [.3, .2], 150, 205, k); return {}; }; })],
  // "ele tava no segundo pastel": mordendo, o queijo esticando
  [F(38, 'ele tava'), (a, b) => praca(a, b, (Q) => { pasteis(Q); const pa = X.pastel(); const pp = X.naMaoDe(Q.c, Q.gu, pa, 'R', [0, -.06, .05], [0, 0, PI / 2]); const fio = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1, 6), new THREE.MeshToonMaterial({ color: '#FFE89A' })); Q.c.add(fio);
    return (t, k, cm, u) => { const st = clamp((u - .3) / 1); naMesa(Q, t, { shR: [110 - st * 30, -10], elR: 120 - st * 20, headX: 6 }); rosto(Q.gu, null, t, 'feliz', { mouth: { open: .3, smile: .5 } }); pp(); const bo = P(Q.gu, 0, -.18, .3); const pm = PM(Q.gu, 'R');
      const A = new THREE.Vector3(...bo), B = new THREE.Vector3(...pm); fio.position.lerpVectors(A, B, .5); fio.scale.y = Math.max(.01, A.distanceTo(B)); fio.lookAt(B); fio.rotateX(PI / 2); fio.visible = st > 0;
      const h = P(Q.gu, 0, -.15, 0); move(cm, [h[0] + .5, h[1], h[2] - 1.4], [h[0] + .35, h[1], h[2] - 1.1], h, h, k); return {}; }; })],
  // "quando todas as televisões do shopping mudaram ao mesmo tempo pro mesmo canal": todas as TVs piscam, chiam, ficam vermelhas
  [F(38, 'quando todas'), (a, b) => praca(a, b, (Q) => { Q.S.canal(canalRefem()); return (t, k, cm, u) => { naMesa(Q, t, { headX: -12, headY: -20 }); rosto(Q.gu, null, t, 'surpreso', { look: [-.4, .5] });
    move(cm, [-1.6, 2.2, 3.2], [-2.8, 2.5, 1.6], [-5.5, 2.8, -1.1], [-5.5, 2.8, -1.1], k, { treme: .004, t }); return {}; }; })],
  // "e apareceu o rosto da major Raquel Siqueira, com um corte na testa, amarrada numa cadeira": close na TV
  [F(38, 'e apareceu'), (a, b) => praca(a, b, (Q) => { Q.S.canal(canalRefem()); return (t, k, cm, u) => { naMesa(Q, t); const tv = Q.S.tvs[0].position; move(cm, [tv.x + .4, tv.y, tv.z + 2.2], [tv.x + .1, tv.y, tv.z + 1.3], [tv.x, tv.y, tv.z], [tv.x, tv.y, tv.z], k); return {}; }; })],
  // "num galpão com paredes de metal": as pessoas param e olham as TVs; o Guilherme congela com o pastel na boca
  [F(38, 'num galpao'), (a, b) => praca(a, b, (Q) => { Q.S.canal(canalRefem()); pasteis(Q); const pa = X.pastel(); const pp = X.naMaoDe(Q.c, Q.gu, pa, 'R', [0, -.06, .05], [0, 0, PI / 2]); return (t, k, cm, u) => { naMesa(Q, t, { shR: [110, -10], elR: 120, headY: 30, headX: -8 }); rosto(Q.gu, null, t, 'surpreso', { look: [.6, .3], blink: 0 }); pp();
    Q.ppl.forEach((p) => { p.k.pose(soma(vivoF(t, 2), { headX: -12 })); }); const h = P(Q.gu, 0, -.2, 0); move(cm, [h[0] - 1.6, h[1] + .3, h[2] - 2.2], [h[0] - 1.1, h[1] + .2, h[2] - 1.6], h, h, k); return {}; }; }, { tF: F(38, 'num galpao') })],
], T(39, 0) - .05);

// ------------------------------------------------------------------ O DANTE NA TV (dentro do galpão 4, como se fosse a câmera da transmissão)
/** Galpão 4. fn(Q) → U. Q.S, Q.ra (amarrada), Q.da. o.gu: põe o Guilherme (de chinelo). */
function galpao(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 40, bg: '#06090F' }, (c) => { const S = L.galpao4(c); const ra = ator(c, E.RAQUEL, 0, -1, 0); ra.noChao = true; ra.place(0, -1, .12, 0); const da = ator(c, E.DANTE, o.dx ?? 1.4, o.dz ?? -.4, o.dry ?? -PI / 2);
    c.add(new THREE.AmbientLight('#FFE0C4', .6)); const gu = o.gu ? ator(c, E.GUI_CHINELO, 0, 5.6, PI) : null; const Q = { S, ra, da, gu, c }; const U = fn(Q);
    return (t, k, cm, u) => { S.upd(t, o.alerta ?? .6); ra.pose(soma(SENTA, { shL: [10, -20, 30], shR: [10, -20, 30], elL: 20, elR: 20 }, vivoS(t, 4, .6))); return { ...GELO, sat: 1.3, bloom: .3, bloomT: .86, ...(o.tv ? { vig: .95, old: .12, sat: 1.15 } : {}), ...(U(t, k, cm, u) || {}) }; };
  });
}
export const DANTE_TV_D = seq([
  // DANTE: "Guilherme, eu sei que você tá vendo": ele entra no quadro devagar e olha direto pra lente
  [T(39, 0) - .05, (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { const e = easeIO(clamp(u / 1.6)); Q.da.place(lerp(3.2, 1.0, e), lerp(.6, .3, e), 0, lerp(-PI / 2, -.3, e)); Q.da.pose(e < 1 ? andar(t, { f: 1.2 }) : vivoF(t, 2)); fala(Q.da, 'da', t, 'neutro', e < 1 ? andar(t, { f: 1.2 }) : soma(vivoF(t, 2), {}), .5, { look: [0, 0] });
    rosto(Q.ra, null, t, 'preocupado', { look: [.6, 0] }); move(cm, [.5, 1.5, 3.2], [.5, 1.45, 3.0], [.4, 1.2, 0], [.6, 1.3, .2], k); return {}; }, { tv: true })],
  // "você tem até meia-noite pra vir pro galpão quatro": o 4 amarelo pintado na parede atrás dele
  [F(39, 'voce tem'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.da.place(1.0, .3, 0, -.3); fala(Q.da, 'da', t, 'neutro', soma(vivoF(t, 2), { shR: [40, -10], elR: 60 }), .6, { look: [0, 0] }); rosto(Q.ra, null, t, 'bravo', { look: [.6, 0] });
    const q = ss(t, F(39, 'galpao quatro') - .2, .8); move(cm, [.6, 1.5, 2.6], [-.6, 2.2, 3.2], [.9, 1.35, .3], [-4.2, 3.4, -5.6], k, { ease: true }); return {}; }, { tv: true })],
  // "do antigo laboratório do Exército, no Setor de Indústrias, sozinho": close no rosto dele, calmo
  [F(39, 'do antigo'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.da.place(1.0, .3, 0, -.3); fala(Q.da, 'da', t, 'neutro', vivoF(t, 2), .4, { look: [0, 0] }); rosto(Q.ra, null, t, 'preocupado', { look: [.6, 0] });
    const h = P(Q.da, 0, 0, 0); move(cm, [h[0] - .2, h[1] + .05, h[2] + 1.5], [h[0] - .1, h[1], h[2] + 1.1], h, h, k); return {}; }, { tv: true })],
  // "ou a major descobre o que acontece com quem não regenera": passa a faca devagar perto da Raquel, sem tocar
  [F(39, 'ou a major'), (a, b) => galpao(a, b, (Q) => { const fa = X.faca(); Q.c.add(fa); const pf = X.naMaoDe(Q.c, Q.da, fa, 'R', [0, -.04, .04], [PI / 2, 0, 0]); return (t, k, cm, u) => { const e = easeIO(clamp(u / 1.2)); Q.da.place(lerp(1.0, .55, e), lerp(.3, -.6, e), 0, lerp(-.3, -PI / 2 - .2, e));
    fala(Q.da, 'da', t, 'bravo', soma(vivoF(t, 2), { shR: [70, -20 + Math.sin(t * 1.2) * 15], elR: 40 }), .3, { look: [-.4, 0] }); pf(); fa.brilho.material.opacity = .5 + .5 * Math.sin(t * 6); rosto(Q.ra, null, t, 'medo', { look: [.8, 0] });
    move(cm, [-.8, 1.4, 2.0], [-.6, 1.35, 1.7], [.2, 1.1, -.6], [.2, 1.1, -.7], k, { treme: .003, t }); return {}; }; }, { tv: true })],
  // NARRADOR: "O Guilherme olhou pro pastel": close no pastel na mão
  [T(40, 0) - .05, (a, b) => praca(a, b, (Q) => { const pa = X.pastel(); pa.scale.setScalar(1.25); const pp = X.naMaoDe(Q.c, Q.gu, pa, 'R', [0, -.06, .05], [0, 0, PI / 2]); Q.S.canal(canalRefem({ dante: true, t0: TV0 })); return (t, k, cm, u) => { naMesa(Q, t, { shR: [70, -10], elR: 110, headX: 16 }); rosto(Q.gu, null, t, 'preocupado', { look: [0, -.7] }); pp();
    const p = PM(Q.gu, 'R'), h = P(Q.gu, 0, -.2, 0); const al = [(p[0] + h[0]) / 2, (p[1] + h[1]) / 2, (p[2] + h[2]) / 2]; move(cm, [al[0] + .4, al[1] + .6, al[2] - 1.4], [al[0] + .3, al[1] + .5, al[2] - 1.2], al, al, k); return {}; }; }, { tF: TV0 })],
  // "olhou pra TV": a TV
  [F(40, 'olhou pra'), (a, b) => praca(a, b, (Q) => { Q.S.canal(canalRefem({ dante: true, t0: TV0 })); return (t, k, cm, u) => { naMesa(Q, t, { headY: 30 }); const tv = Q.S.tvs[0].position; move(cm, [tv.x + .3, tv.y - .3, tv.z + 2.6], [tv.x + .1, tv.y - .1, tv.z + 1.8], [tv.x, tv.y, tv.z], [tv.x, tv.y, tv.z], k); return {}; }; }, { tF: TV0 })],
  // "e virou o rosto pra cima": o rosto dele virando pra caixa amarela
  [F(40, 'e virou'), (a, b) => praca(a, b, (Q) => { Q.S.canal(canalRefem({ dante: true, t0: TV0 })); return (t, k, cm, u) => { const v = ss(u, .2, .8); naMesa(Q, t, { headX: -26 * v }); rosto(Q.gu, null, t, 'desconfiado', { look: [0, .8 * v] }); const h = P(Q.gu, 0, 0, 0);
    move(cm, [h[0] + 1.0, h[1] + .1, h[2] - 1.0], [h[0] + .8, h[1] + .4, h[2] - .8], h, h, k); return {}; }; }, { tF: TV0 })],
  // GUILHERME: "Narrador, o que tem no galpão quatro?"
  [T(41, 0) - .05, (a, b) => praca(a, b, (Q) => { Q.S.canal(canalRefem({ dante: true, t0: TV0 })); return (t, k, cm, u) => { naMesa(Q, t); fala(Q.gu, 'gu', t, 'desconfiado', soma(SENTA, { shR: [80, -20], elR: 70, headX: -22 }), .8, { look: [0, .8] }); const h = P(Q.gu, 0, 0, 0);
    move(cm, [h[0] - 1.1, h[1] + .5, h[2] - 1.0], [h[0] - .9, h[1] + .6, h[2] - .8], h, h, k); return {}; }; }, { tF: TV0 })],
  // NARRADOR: "Eu não vou te dar spoiler da sua própria história": ele aponta o dedo, insistindo
  [T(42, 0) - .05, (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { naMesa(Q, t); Q.gu.pose(soma(SENTA, { shR: [150, -10], elR: 20 + Math.abs(Math.sin(t * 6)) * 15, headX: -20, lean: 8 }, vivoS(t, 2, 1))); rosto(Q.gu, null, t, 'bravo', { look: [0, .8] }); const h = P(Q.gu, 0, -.1, 0);
    orbita(cm, h, [2.2, 1.9], [.6, .5], 200, 160, k); return {}; }, { tF: TV0 })],
  // GUILHERME: "Você me deu o spoiler da criopreservação"
  [T(43, 0) - .05, (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { naMesa(Q, t); fala(Q.gu, 'gu', t, 'desconfiado', soma(SENTA, { shR: [150, -10], elR: 20, headX: -18, lean: 10 }), 1, { look: [.1, .8] }); const h = P(Q.gu, 0, 0, 0);
    move(cm, [h[0] + 1.1, h[1] + .3, h[2] - 1.0], [h[0] + .9, h[1] + .35, h[2] - .8], h, h, k, { treme: .003, t }); return {}; }, { tF: TV0 })],
], T(44, 0) - .05);

// ------------------------------------------------------------------ O PLANO (hologramas amarelos) E A CHEGADA DE CHINELO
export const PLANO_D = seq([
  // "O galpão quatro é onde o Exército guarda os tanques de nitrogênio líquido": mapa holográfico amarelo com seis tanques e o 3 destacado
  [T(44, 0) - .05, (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#06080E'; x.fillRect(0, 0, w, h); const cx = w / 2, cy = h * .54; const ap = clamp(k * 2); x.save(); x.translate(cx, cy); x.transform(1, 0, -.35, .55, 0, 0);
    x.strokeStyle = `rgba(255,214,58,${.9 * ap})`; x.shadowColor = '#FFD23A'; x.shadowBlur = 18; x.lineWidth = 4; x.strokeRect(-420, -330, 840, 660); for (let i = -4; i <= 4; i++) { x.globalAlpha = .2 * ap; x.beginPath(); x.moveTo(i * 100, -330); x.lineTo(i * 100, 330); x.stroke(); } x.globalAlpha = 1;
    const pos = [[-260, -200], [-260, 0], [-260, 200], [260, -200], [260, 0], [260, 200]]; pos.forEach(([px, py], i) => { const on = clamp(k * 6 - i * .4); if (on <= 0) return; const tres = i === 2; const pul = tres ? .5 + .5 * Math.sin(t * 6) : 0; x.strokeStyle = tres ? `rgba(255,90,40,${on})` : `rgba(255,214,58,${on})`; x.lineWidth = tres ? 8 : 4; x.beginPath(); x.arc(px, py, 70 + pul * 10, 0, 7); x.stroke(); x.fillStyle = tres ? 'rgba(255,90,40,.25)' : 'rgba(255,214,58,.12)'; x.fill(); });
    x.restore(); x.shadowBlur = 0; x.fillStyle = '#FFD23A'; x.font = '900 40px Inter'; x.textAlign = 'center'; x.fillText('GALPÃO 4 · N₂ LÍQUIDO', cx, 100); x.fillStyle = '#FF7A3A'; x.font = '800 30px Inter'; x.fillText('TANQUE 3', cx - 330, h - 70); }, { zoom: .1, fx: { bloom: .5, bloomT: .6 } })],
  // "e foi de lá que o Dante roubou a caixa na noite passada": o Dante saindo pela porta com a caixa
  [F(44, 'e foi de la'), (a, b) => galpao(a, b, (Q) => { const f = L.freezer(); Q.c.add(f.g); Q.ra.root.visible = false; return (t, k, cm, u) => { Q.S.porta(1); const e = clamp(u / 3); Q.da.place(lerp(-3, 0, e), lerp(-2, 4.6, e), 0, .3 - e * .3); Q.da.pose(soma(andar(t, { f: 1.6 }), { shL: [60, 0], shR: [60, 0], elL: 70, elR: 70 })); rosto(Q.da, null, t, 'neutro');
    const l = PM(Q.da, 'L'), r = PM(Q.da, 'R'); f.g.position.set((l[0] + r[0]) / 2, (l[1] + r[1]) / 2 - .42, (l[2] + r[2]) / 2); f.g.rotation.y = Q.da.root.rotation.y; const dp = Q.da.root.position; move(cm, [dp.x + 2.2, 1.9, dp.z + 2.6], [dp.x + 1.8, 1.7, dp.z + 2.4], [dp.x, 1.1, dp.z], [dp.x, 1.1, dp.z], k); return { ...{ old: .35, sep: .3, vig: .8 } }; }; }, { alerta: 0 })],
  // "a caixa da Fênix viajava a oitenta graus negativos, porque nessa temperatura o soro dorme": frasco âmbar no gelo, a luz dourada apagando pra azul, "Zzz"
  [T(45, 0) - .05, (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#081420'; x.fillRect(0, 0, w, h); const cx = w / 2, cy = h * .55; const dz = ss(t, F(45, 'o soro dorme') - .2, 1); const A = [255, 160, 30], B = [80, 170, 255]; const c = A.map((v, i) => Math.round(lerp(v, B[i], dz))).join(',');
    x.fillStyle = 'rgba(200,236,255,.18)'; x.strokeStyle = 'rgba(220,244,255,.6)'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx - 220, cy + 180); x.lineTo(cx - 180, cy - 160); x.lineTo(cx + 190, cy - 180); x.lineTo(cx + 230, cy + 170); x.closePath(); x.fill(); x.stroke();
    x.shadowColor = `rgb(${c})`; x.shadowBlur = 40 * (1 - dz * .6); x.fillStyle = 'rgba(232,244,255,.35)'; x.fillRect(cx - 40, cy - 130, 80, 230); x.fillStyle = `rgb(${c})`; x.fillRect(cx - 30, cy - 40, 60, 130); x.fillStyle = '#C8CCD4'; x.fillRect(cx - 46, cy - 150, 92, 24); x.shadowBlur = 0;
    x.fillStyle = '#9CE8FF'; x.font = '900 64px Inter'; x.textAlign = 'left'; x.fillText('-80°C', 100, 260); if (dz > 0) { x.fillStyle = `rgba(200,230,255,${dz})`; x.font = '900 60px Inter'; for (let i = 0; i < 3; i++) { const q = (t * .6 + i / 3) % 1; x.globalAlpha = dz * (1 - q); x.fillText('Z', cx + 90 + q * 120, cy - 170 - q * 140 + i * 0); } x.globalAlpha = 1; } }, { zoom: .08, fx: { bloom: .45, bloomT: .62 } })],
  // "e o Guilherme fez a conta que o governo já tinha feito antes dele": ele na mesa, mão no queixo, pensando
  [F(45, 'e o guilherme'), (a, b) => praca(a, b, (Q) => (t, k, cm, u) => { naMesa(Q, t); Q.gu.pose(soma(SENTA, { shR: [90, -30], elR: 140, shL: [40, 10], elL: 90, headX: 8, headZ: 8, lean: 10 }, vivoS(t, 2, .6))); rosto(Q.gu, null, t, 'desconfiado', { look: [.5, .3] });
    const h = P(Q.gu, 0, -.1, 0); orbita(cm, h, [2.0, 1.6], [.3, .2], 150, 200, k); return {}; }, { tF: TV0 })],
  // "se o frio extremo parava a Fênix num frasco, parava a Fênix num corpo": tela dividida, frasco congelando = silhueta congelando
  [F(45, 'se o frio'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#081420'; x.fillRect(0, 0, w, h); const f1 = ss(t, F(45, 'num frasco') - .3, .8), f2 = ss(t, F(45, 'num corpo') - .3, .8); const cor = (f) => `rgb(${Math.round(lerp(255, 80, f))},${Math.round(lerp(160, 180, f))},${Math.round(lerp(30, 255, f))})`;
    x.shadowBlur = 30; x.shadowColor = cor(f1); x.fillStyle = cor(f1); x.fillRect(w * .25 - 40, h * .35, 80, 220); x.fillStyle = '#C8CCD4'; x.fillRect(w * .25 - 50, h * .3, 100, 26); x.shadowColor = cor(f2); x.fillStyle = cor(f2); x.beginPath(); x.arc(w * .75, h * .32, 60, 0, 7); x.fill(); x.fillRect(w * .75 - 70, h * .42, 140, 220); x.shadowBlur = 0;
    x.fillStyle = '#FFFFFF'; x.font = '900 120px Inter'; x.textAlign = 'center'; x.globalAlpha = clamp(f1 * 2); x.fillText('=', w / 2, h * .56); x.globalAlpha = 1; x.fillStyle = '#9CE8FF'; x.font = '800 34px Inter'; x.fillText('FRASCO', w * .25, h * .78); x.fillText('CORPO', w * .75, h * .78); }, { zoom: .06, fx: { bloom: .4, bloomT: .62 } })],
  // "e o único jeito de deter alguém que não morre é fazer ele parar": a silhueta congelada com um ⏸
  [F(45, 'e o unico'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#04101C'; x.fillRect(0, 0, w, h); const cx = w / 2; x.fillStyle = '#5AB8FF'; x.shadowColor = '#5AB8FF'; x.shadowBlur = 30; x.beginPath(); x.arc(cx, h * .3, 70, 0, 7); x.fill(); x.fillRect(cx - 80, h * .42, 160, 260); x.shadowBlur = 0;
    const pa = ss(t, F(45, 'fazer ele parar'), .3); x.fillStyle = `rgba(255,255,255,${pa})`; x.fillRect(cx - 70, h * .4, 45, 170); x.fillRect(cx + 25, h * .4, 45, 170); x.strokeStyle = 'rgba(220,244,255,.6)'; x.lineWidth = 3; for (let i = 0; i < 10; i++) { const an = i * .63; x.beginPath(); x.moveTo(cx + Math.cos(an) * 140, h * .5 + Math.sin(an) * 200); x.lineTo(cx + Math.cos(an) * 190, h * .5 + Math.sin(an) * 260); x.stroke(); } }, { zoom: .12, fx: { bloom: .4, bloomT: .6 } })],
  // "onze e cinquenta e dois da noite, o Guilherme entrou no galpão quatro pela porta da frente": a porta de metal abrindo, a luz azul vazando
  [F(45, 'onze e'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { const ab = ss(u, .6, 1.4); Q.S.porta(ab); Q.gu.place(0, lerp(7.6, 5.4, clamp((u - .8) / 3.4)), 0, PI); Q.gu.pose(andar(t, { f: 1.4, chinelo: true })); rosto(Q.gu, null, t, 'desconfiado');
    Q.da.root.visible = false; Q.ra.root.visible = false; move(cm, [.6, 2.4, 2.4], [.4, 1.6, 3.2], [0, 1.6, 6], [0, 1.2, 6], k, { treme: .002, t }); return {}; }, { gu: true })],
  // "de chinelo": câmera baixa nos pés de chinelo entrando
  [F(45, 'de chinelo'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.S.porta(1); const z = 5.4 - u * 1.1; Q.gu.place(0, z, 0, PI); Q.gu.pose(andar(t, { f: 1.4, chinelo: true })); Q.da.root.visible = false; Q.ra.root.visible = false;
    move(cm, [.7, .25, z - 1.6], [.5, .22, z - 1.3], [0, .15, z], [0, .2, z], k); return {}; }, { gu: true })],
  // "camiseta de laboratório e um saco de pão de queijo na mão": close no saco de papel
  [F(45, 'camiseta'), (a, b) => galpao(a, b, (Q) => { const sc = X.sacoPaoQueijo(); sc.scale.setScalar(1.3); const ps = X.naMaoDe(Q.c, Q.gu, sc, 'R', [0, -.12, .02]); return (t, k, cm, u) => { Q.S.porta(1); const z = 4.2 - u * .6; Q.gu.place(0, z, 0, PI); Q.gu.pose(soma(andar(t, { f: 1.4, chinelo: true }), { shR: [30, 10], elR: 40 })); ps(); rosto(Q.gu, null, t, 'feliz'); Q.da.root.visible = false; Q.ra.root.visible = false;
    const p = PM(Q.gu, 'R'), h = P(Q.gu, 0, 0, 0); const al = [p[0] * .35 + h[0] * .65, p[1] * .35 + h[1] * .65, p[2] * .35 + h[2] * .65]; move(cm, [al[0] - .6, al[1] + .15, al[2] - 2.1], [al[0] - .45, al[1] + .1, al[2] - 1.8], al, al, k); return {}; }; }, { gu: true })],
  // "e lá dentro, no meio de seis tanques prateados de nitrogênio líquido": o galpão inteiro, vapor no chão, luzes laranja girando
  [F(45, 'e la dentro'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.S.porta(1); Q.gu.place(0, 3.4, 0, PI); Q.gu.pose(vivoF(t, 2)); rosto(Q.gu, null, t, 'surpreso', { look: [Math.sin(t) * .6, .3] }); Q.da.place(1.98, -1.98, .48, -.4); Q.da.noChao = true; Q.da.pose(SENTA);
    orbita(cm, [0, 1.6, 0], [7.5, 6.5], [3.2, 2.2], 160, 210, k); return {}; }, { gu: true, alerta: 1 })],
  // "tava a major Raquel amarrada na cadeira": ela olhando pra ele, balançando a cabeça "não"
  [F(45, 'tava a major'), (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.S.porta(1); Q.ra.pose(soma(SENTA, { shL: [10, -20, 30], shR: [10, -20, 30], elL: 20, elR: 20, headY: Math.sin(t * 5) * 25 })); rosto(Q.ra, null, t, 'preocupado', { look: [0, 0] }); Q.da.root.visible = false;
    const h = P(Q.ra, 0, -.1, 0); move(cm, [h[0] + .3, h[1] + .1, h[2] + 1.9], [h[0] + .2, h[1], h[2] + 1.5], h, h, k); return {}; }, { gu: true, alerta: 1 })],
  // "e o Dante sentado numa mesa, afiando uma faca": faíscas da pedra de amolar
  [F(45, 'e o dante'), (a, b) => galpao(a, b, (Q) => { const fa = X.faca(); Q.c.add(fa); const pf = X.naMaoDe(Q.c, Q.da, fa, 'R', [0, -.04, .04], [PI / 2, 0, 0]); const fs = X.faiscas(Q.c, { n: 24 }); return (t, k, cm, u) => { Q.S.porta(1); Q.da.noChao = true; Q.da.place(1.98, -1.98, .48, -.4);
    const af = Math.sin(t * 7); Q.da.pose(soma(SENTA, { shR: [60 + af * 12, -20], elR: 60, shL: [50, 20], elL: 80, headX: 12 })); rosto(Q.da, null, t, 'neutro', { look: [0, -.6] }); pf(); const p = PM(Q.da, 'R'); fs([p[0], p[1] + .05, p[2]], t, .8);
    const h = P(Q.da, 0, -.15, 0); move(cm, [h[0] - 1.4, h[1] + .2, h[2] + 2.0], [h[0] - 1.1, h[1] + .1, h[2] + 1.6], h, h, k); return {}; }; }, { gu: true, alerta: 1 })],
  // DANTE: "Pontual, eu gosto": sorriso de lado sem levantar
  [T(46, 0) - .05, (a, b) => galpao(a, b, (Q) => (t, k, cm, u) => { Q.S.porta(1); Q.da.noChao = true; Q.da.place(1.98, -1.98, .48, -.4); fala(Q.da, 'da', t, 'feliz', soma(SENTA, { shR: [30, -10], elR: 50, headY: 20 }), .4, { look: [-.3, 0], mouth: { smile: .5 } });
    const h = P(Q.da, 0, -.05, 0); move(cm, [h[0] - .8, h[1] + .05, h[2] + 1.9], [h[0] - .6, h[1], h[2] + 1.6], h, h, k); return {}; }, { gu: true, alerta: 1 })],
  // GUILHERME: "Eu sou entregador, pontualidade é o meu trabalho": pose de entregador, mostrando o saco como uma entrega
  [T(47, 0) - .05, (a, b) => galpao(a, b, (Q) => { const sc = X.sacoPaoQueijo(); sc.scale.setScalar(1.3); const ps = X.naMaoDe(Q.c, Q.gu, sc, 'R', [0, -.12, .02]); return (t, k, cm, u) => { Q.S.porta(1); Q.gu.place(0, 2.6, 0, PI); fala(Q.gu, 'gu', t, 'feliz', { shR: [40, -30], elR: 10, shL: [20, 20], elL: 40, lean: -4 }, .3, { look: [0, 0] }); ps();
    Q.da.noChao = true; Q.da.place(1.98, -1.98, .48, -.4); Q.da.pose(SENTA); const h = P(Q.gu, 0, -.3, 0); orbita(cm, h, [2.4, 2.0], [.2, .15], 160, 200, k); return {}; }; }, { gu: true, alerta: 1 })],
], T(48, 0) - .05);

export const BLOCO_D = [...PAUSA_D, ...TV_D, ...DANTE_TV_D, ...PLANO_D];
