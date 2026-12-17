// ATO E — dia 5 e final (falas 26 a 42): o dia com a mãe sem poder, 23:40 / 23:50, o travesseiro, a outra metade do bilhete,
// a mãe cai, ele recusa o poder e faz a massagem, meia-noite desfaz tudo, ela respira, o SAMU, a lição, os 347 sem o 348.
import { T, THREE, cena, cam, ator, rosto, fala, naMao, soma, vivo, andar, clamp, lerp, easeIO, easeOut, smooth, cabeca, sacud, tremor, G, camK, cam2, tela2D,
  OURO, FILME, MEMO, NOITE, FRIO, QUENTE, TENSO, deitado, emPe, ondaOuro, poOuro, pulso, compr } from './deus_comum.js';
import { GUI, GUI_CASA, MAE, MAE_CASA, MAE_VOLTA, TIAGO, SOCORRISTA, SOCORRISTA2, pessoa } from './deus_elenco.js';
import { casa } from './deus_casa.js';
import { bairro } from './deus_lugares.js';
import { bilhete, papelTex, TXT1, celular, caneta, prova, bolsa, maleta, sprite, pacote } from './deus_pecas.js';
import { cozinhaNoite, cai, MPX, MPZ, QX, QZ, mosaico } from './deus_d.js';
import { cozinha1, rcp, pontoChuva } from './deus_b.js';
import { patioSorvete, hosp, quartoRiscos } from './deus_c.js';
import { sentar } from './lib.js';
const SENTA = { hipL: [85, 5], hipR: [85, 5], knL: 85, knR: 85 };
/** Some a coluna da meia-parede (x 1.6, z 1.45) e a cadeira solta, que tapavam a câmera na cozinha. */
/** Tira as pessoas sentadas coladas no Guilherme no corredor do hospital (tapavam a câmera). */
const vizinhos = (P) => P.sent.forEach((p) => { const q = p.root.position; if (Math.abs(q.z - 1.0) < 1.3 && Math.abs(q.x + 1.6) < 1) p.root.visible = false; });
const limpa = (C) => { C.g.traverse((o) => { if (o.isMesh && Math.abs(o.position.x - 1.6) < .03 && o.position.z > 1.3) o.visible = false; }); C.cads[1].visible = false; };

/** Anda pelos pontos W (contornando móveis) com q 0..1; olha pra direção do passo e termina virado em ryFim. */
const rota = (a, W, q, ryFim) => { const L = []; let tot = 0; for (let i = 1; i < W.length; i++) { const d = Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]); L.push(d); tot += d; }
  let r = q * tot, i = 0; while (i < L.length - 1 && r > L[i]) { r -= L[i]; i++; } const f = Math.min(1, r / L[i]); const A = W[i], B = W[i + 1];
  const ry = q >= 1 ? ryFim : Math.atan2(B[0] - A[0], B[1] - A[1]); a.place(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, 0, ry); };
// ---------------------------------------------------------------- a mãe caída e ele fazendo massagem (cozinha à noite)
const caida = (m) => { cai(m, 1); m.pose({ shL: [10, 30], elL: 10, shR: [10, 30], elR: 10, headX: -5 }); };
/** Guilherme ajoelhado do lado dela, mãos no peito. Devolve a posição do peito. */
function resgate(c, o = {}) { const K = cozinhaNoite(c, { hora: o.hora || '23:58', luz: o.luz }); limpa(K.C); K.b.position.set(.02, .785, .45); const m = ator(c, o.casa ? MAE_CASA : MAE, MPX, MPZ, 0); caida(m);
  const g = ator(c, GUI_CASA, 0, 0, 0); const cel = celular(); c.add(cel); cel.tela('viva', 0);
  const P = () => cabeca(m, -.62); const ajusta = (t, cc, extra = {}) => { const p = P(); g.place(p[0], p[2] + .62, 0, Math.PI); g.pose(rcp(cc, extra)); cel.position.set(p[0] - .45, .012, p[2] + .5); cel.rotation.set(-Math.PI / 2, 0, .4); return p; };
  return { ...K, m, g, cel, P, ajusta }; }

// ---------------------------------------------------------------- mercado simples
function mercado(c) { c.add(new THREE.AmbientLight('#FFF8EC', .8)); const L = new THREE.DirectionalLight('#FFFFFF', 1.4); L.position.set(2, 6, 4); L.castShadow = true; c.add(L); c.add(new THREE.HemisphereLight('#FFFFFF', '#C8B898', .8));
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshToonMaterial({ color: '#E8E4DA' })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; c.add(chao);
  const cores = ['#E2443A', '#F2C230', '#3E7CC8', '#5AA84E', '#F28A30', '#8A4AC8', '#F4F1EA', '#6A3A22'];
  for (const z of [-2.2, 2.2]) { const est = new THREE.Group(); est.position.set(0, 0, z); c.add(est); est.add(new THREE.Mesh(new THREE.BoxGeometry(8, 1.9, .5), new THREE.MeshToonMaterial({ color: '#D8DCE0' }))); est.children[0].position.y = .95;
    for (let p = 0; p < 4; p++) for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.14, .22, .1), new THREE.MeshToonMaterial({ color: cores[(i * 3 + p * 5 + (z > 0 ? 1 : 0)) % 8] })); b.position.set(-3.8 + i * .195, .3 + p * .45, z > 0 ? -.3 : .3); est.add(b); } }
  const sala = new THREE.Mesh(new THREE.BoxGeometry(16, 4.2, 9), new THREE.MeshToonMaterial({ color: '#EDE6D6', side: THREE.BackSide })); sala.position.y = 2.1; c.add(sala);
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(20, 5), new THREE.MeshToonMaterial({ color: '#F4EEE0' })); fundo.position.set(0, 2.5, -4); c.add(fundo);
  const placa = (txt, x) => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const q = cv.getContext('2d'); q.fillStyle = '#E2443A'; q.fillRect(0, 0, 256, 64); q.fillStyle = '#FFF'; q.font = '900 34px Inter'; q.textAlign = 'center'; q.fillText(txt, 128, 44); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, .25), new THREE.MeshBasicMaterial({ map: t })); m.position.set(x, 2.6, -3.95); c.add(m); }; placa('MERCEARIA', -2); placa('CAFÉ', 1.5);
  const car = new THREE.Group(); c.add(car); const ar = new THREE.MeshToonMaterial({ color: '#A8B0B8', wireframe: true }); const cx = new THREE.Mesh(new THREE.BoxGeometry(.5, .35, .75, 3, 3, 4), ar); cx.position.y = .75; car.add(cx); { const fu = new THREE.Mesh(new THREE.BoxGeometry(.5, .02, .75), new THREE.MeshToonMaterial({ color: '#8A9098' })); fu.position.y = .58; car.add(fu); }
  for (const [a, b] of [[-.2, -.3], [.2, -.3], [-.2, .3], [.2, .3]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .03, 10), new THREE.MeshToonMaterial({ color: '#2A2A30' })); r.rotation.z = Math.PI / 2; r.position.set(a, .04, b); car.add(r); const p = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .55), new THREE.MeshToonMaterial({ color: '#8A9098' })); p.position.set(a, .32, b); car.add(p); }
  const caf = pacote('#6A3A22'); c.add(caf); return { car, caf }; }

// ---------------------------------------------------------------- 2D: as duas metades se encaixando / bilhete inteiro
const PA = papelTex(TXT1).image, PB = papelTex('com o poder,\nsalva com as mãos', { size: 50, lh: 60 }).image;
function metades(x, w, h, t, k, o = {}) { x.fillStyle = '#121016'; x.fillRect(0, 0, w, h); const pw = w * .34, ph = pw * .78, cy = h / 2, j = easeOut(clamp(o.junta ?? 1)); const gap = (1 - j) * w * .18;
  const corte = (dir) => { const r = []; for (let i = 0; i <= 8; i++) r.push([.18 - i * .03 + (i % 2 ? .006 : -.006), -.5 + i / 8]); return r; };
  const R = corte(); const desenha = (img, cx, esq) => { x.save(); x.translate(cx, cy); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 30; x.beginPath(); if (esq) { x.moveTo(-pw / 2, -ph / 2); R.forEach(([a, b]) => x.lineTo(a * pw, b * ph)); x.lineTo(-pw / 2, ph / 2); } else { x.moveTo(pw * .5 + pw, -ph / 2); R.forEach(([a, b]) => x.lineTo(a * pw, b * ph)); x.lineTo(pw * .5 + pw, ph / 2); } x.closePath(); x.clip();
    x.drawImage(img, esq ? -pw / 2 : pw * .18 - pw * .3, -ph / 2, pw * (esq ? 1 : 1.32), ph); x.restore(); };
  desenha(PA, w / 2 - pw * .35 - gap, true); desenha(PB, w / 2 - pw * .35 + gap, false);
  if (j >= 1) { const f = clamp(1 - (t - o.t1) / .6); if (f > 0) { const g = x.createRadialGradient(w / 2 - pw * .35 + pw * .06, cy, 4, w / 2 - pw * .35 + pw * .06, cy, ph); g.addColorStop(0, `rgba(255,240,190,${f})`); g.addColorStop(1, 'rgba(255,220,120,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } } }
function inteiro(x, w, h, t, k) { x.fillStyle = '#121016'; x.fillRect(0, 0, w, h); const pw = w * .7, ph = h * .8; x.save(); x.translate(w / 2, h / 2); x.rotate(-.015); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 40; x.fillStyle = '#F7F3E6'; x.fillRect(-pw / 2, -ph / 2, pw, ph); x.shadowBlur = 0;
  x.strokeStyle = '#9EC0E0'; x.lineWidth = 2; for (let y = -ph / 2 + 50; y < ph / 2; y += 46) { x.beginPath(); x.moveTo(-pw / 2, y); x.lineTo(pw / 2, y); x.stroke(); } x.strokeStyle = 'rgba(120,110,90,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(-pw * .05, -ph / 2); x.lineTo(-pw * .12, ph / 2); x.stroke();
  const L = [['não salve ela', 0], ['com o poder,', 1], ['salva com as mãos', 2]]; x.textAlign = 'center'; x.textBaseline = 'middle';
  L.forEach(([s, i]) => { const a = clamp((k - i * .12) / .15); x.globalAlpha = a; const y = -ph * .27 + i * ph * .27; if (i) { x.fillStyle = i === 1 ? 'rgba(226,68,58,.25)' : 'rgba(90,168,78,.3)'; x.fillRect(-pw * .38, y - ph * .1, pw * .76 * clamp((k - i * .12 - .1) / .2), ph * .2); }
    x.fillStyle = i === 1 ? '#C8302A' : i === 2 ? '#2E7A3A' : '#1E3EA8'; x.font = `700 ${ph * .17}px Caveat`; x.fillText(s, 0, y); }); x.globalAlpha = 1; x.restore(); }

export const ATO_E = [
  // O1 — "O Tiago foi embora sem saber que tinha dito a coisa mais importante da semana": sai acenando; a frase dele ainda brilha (UI).
  cena(T(26, 0), T(26, 'dia'), { fov: 36 }, (c) => { const Q = quartoRiscos(c, { riscos: true, abajur: 1.4 }); Q.C.arrasta(1); const ti = ator(c, TIAGO, -1.9, .9, Math.PI / 2); const pk = pacote(); c.add(pk); Q.g.place(-3.9, -.5, 0, -Math.PI / 2);
    return (t, k, cm) => { Q.g.pose(soma(G.sentadoChao, { shL: [20, 10], elL: 60, shR: [20, 10], elR: 60 })); rosto(Q.g, null, t, 'tedio'); ti.place(lerp(-1.9, -1.1, smooth(k)), .9, 0, Math.PI / 2 + .3); ti.pose(soma(k < .5 ? G.aceno : andar(t), { shR: k < .5 ? [150 + Math.sin(t * 9) * 15, 30] : [20, 10] })); naMao(pk, ti, 'L', [0, -.1, .05]); rosto(ti, null, t, 'feliz', { look: [-.6, 0] });
      cam(cm, [[0, [-3.2, 1.4, 1.6]], [1, [-3.3, 1.35, 1.5]]], [-1.6, 1.1, .7], easeIO(k)); return { ...NOITE }; }; }),
  // O2 — "dia cinco, o último dia, o Guilherme não fez chover nada, não curou ninguém, não mudou nenhuma rua": rua nublada normal, buraco aberto.
  cena(T(26, 'dia'), T(26, 'passou'), { fov: 40 }, (c) => { const B = bairro(c); B.set.buraco(0); B.set.esgoto(0); B.set.posto(0, 0); const g = ator(c, GUI, .5, 6.5, Math.PI);
    return (t, k, cm) => { g.place(.5, lerp(6.5, 5.5, k), 0, Math.PI); g.pose(soma(andar(t, { f: .8 }), G.maosBolso)); rosto(g, null, t, 'neutro'); cam(cm, [[0, [2.2, 1.6, 9.2]], [1, [2.0, 1.55, 8.4]]], [[0, [.5, 1.0, 5.5]], [1, [.4, 1.0, 4.0]]], easeIO(k)); return { tint: '#E4E8EE', sat: .85 }; }; }),
  // O3 — "ele passou o dia inteiro com a mãe, almoçou com ela": os dois almoçando arroz e feijão; ela rindo. Luz quente, de vida real.
  cena(T(26, 'passou'), T(26, 'foi', 2), { fov: 40 }, (c) => { const C = casa(c, { hora: 'tarde' }); C.relogio.set('12:40'); const m = ator(c, MAE_CASA, -.97, .55, Math.PI / 2); const g = ator(c, GUI, .27, .55, -Math.PI / 2);
    const prato = (x) => { const p = new THREE.Group(); p.add(new THREE.Mesh(new THREE.CylinderGeometry(.12, .1, .02, 20), new THREE.MeshToonMaterial({ color: '#F4F6F8' }))); const a = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 6, 0, 7, 0, 1.2), new THREE.MeshToonMaterial({ color: '#FBF8F0' })); a.position.set(-.03, .0, 0); p.add(a); const f = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 6, 0, 7, 0, 1.2), new THREE.MeshToonMaterial({ color: '#4A2A1A' })); f.position.set(.04, 0, .02); p.add(f); p.position.set(x, .79, .55); c.add(p); };
    prato(-.62); prato(-.08);
    return (t, k, cm) => { sentar(m, -.97, .55, Math.PI / 2, .46); sentar(g, .27, .55, -Math.PI / 2, .46); m.pose(soma(SENTA, { lean: 8, shR: [40, 0], elR: 90, shL: [20, 10], elL: 60 })); g.pose(soma(SENTA, { lean: 8, shR: [40, 0], elR: 90 + Math.sin(t * 5) * 15, shL: [20, 10], elL: 60 }));
      rosto(m, null, t, 'rindo', { look: [.5, 0] }); rosto(g, null, t, 'feliz', { look: [-.5, 0] }); cam(cm, [[0, [-.35, 1.55, 2.5]], [1, [-.33, 1.5, 2.25]]], [-.35, 1.1, .55], easeIO(k)); return { ...QUENTE }; }; }),
  // O4 — "foi com ela no mercado": ele empurrando o carrinho.
  cena(T(26, 'foi', 2), T(26, 'ouviu'), { fov: 38 }, (c) => { const M = mercado(c); const g = ator(c, GUI, 0, 0, 0); const m = ator(c, MAE_CASA, 0, 0, 0);
    M.car.rotation.y = Math.PI / 2; return (t, k, cm) => { const x = lerp(-2.4, .3, k); g.place(x, .15, 0, Math.PI / 2); g.pose(soma(andar(t, { f: .9 }), { shL: [60, 0], elL: 20, shR: [60, 0], elR: 20 })); M.car.position.set(x + .6, 0, .15); m.place(x - .45, -.4, 0, Math.PI / 2 + .2); m.pose(andar(t + .3, { f: .9 })); rosto(m, null, t, 'feliz', { look: [-.6, 0] }); rosto(g, null, t, 'feliz', { look: [-.4, 0] }); M.caf.visible = false;
      cam(cm, [[0, [1.6, 1.45, 1.55]], [1, [2.2, 1.4, 1.3]]], [x + .1, 1.0, 0], k); return { ...QUENTE }; }; }),
  // O5 — "ouviu ela reclamar do preço do café": ela pega o pacote de café, mão na testa.
  cena(T(26, 'ouviu'), T(26, 'usou') - .5, { fov: 38 }, (c) => { const M = mercado(c); const g = ator(c, GUI, .45, .3, -Math.PI / 2 + .5); const m = ator(c, MAE_CASA, -.35, .3, Math.PI / 2 - .5); M.car.position.set(.85, 0, -.3);
    return (t, k, cm) => { fala(m, null, t, 'bravo', { shR: [70, 0], elR: 60, shL: [150, 30], elL: 140, headX: 10 }, .3, { look: [.2, -.3], mouth: { open: .3 + .25 * Math.abs(Math.sin(t * 9)) } }); naMao(M.caf, m, 'R', [0, -.1, .04]); g.pose(soma(vivo(t, 1, .3), { shL: [60, 0], elL: 20 })); rosto(g, null, t, 'rindo', { look: [-.5, 0] });
      cam(cm, [[0, [.05, 1.4, 1.8]], [1, [.05, 1.34, 1.65]]], [.05, 1.0, .3], easeIO(k)); return { ...QUENTE }; }; }),
  // O6 — "e não usou o poder nenhuma vez": close nas mãos dele, zero brilho.
  cena(T(26, 'usou') - .5, T(26, 'onze'), { fov: 26 }, (c) => { const C = casa(c, { hora: 'tarde' }); const g = ator(c, GUI, 2.8, .6, 0);
    return (t, k, cm) => { g.pose(soma(vivo(t, 1, .2), { shL: [45, -20], elL: 80, shR: [45, -20], elR: 80, headX: 25 })); g.ouro(0, 0); rosto(g, null, t, 'neutro', { look: [0, -.8] }); camK(cm, g, k, { d: [1.7, 1.5], a: [25, 15], y: [.1, .05], dyA: -.25 }); return { ...QUENTE, focus: .5, range: .15 }; }; }),
  // O7 — "às onze e meia da noite, ela saiu pro último plantão": de uniforme, beija a testa dele na porta; a porta fecha.
  cena(T(26, 'onze'), T(26, 'ficou') - .2, { fov: 32 }, (c) => { const C = casa(c, { hora: 'noite' }); C.luzes.LS.intensity = .9; const m = ator(c, MAE, 3.95, -1.0, Math.PI); const g = ator(c, GUI_CASA, 3.95, -.45, 0); const t0 = T(26, 'saiu');
    return (t, k, cm) => { const a = smooth(clamp((t - t0) / .4)), s = clamp((t - t0 - .9) / .8); m.place(3.95, lerp(-1.0, -1.9, s), 0, s > 0 ? Math.PI : 0); m.pose(s > 0 ? andar(t) : soma(G.abraco, { lean: 10 * a, headX: 15 * a })); m.root.visible = s < .95; rosto(m, null, t, 'feliz', { blink: a > .5 && a < 1 ? 1 : undefined });
      g.pose(soma(vivo(t, 1, .2), { headX: -8 })); rosto(g, null, t, 'triste', { look: [0, .3] }); C.abrePorta(1 - smooth(clamp((t - t0 - 1.6) / .5))); cam(cm, [[0, [2.2, 1.5, 1.4]], [1, [2.3, 1.45, 1.2]]], [3.95, 1.3, -.75], easeIO(k)); return { ...NOITE, vig: .6 }; }; }),
  // O8 — "e ele ficou sozinho em casa, andando pela cozinha": anda de um lado pro outro, roendo a unha.
  cena(T(26, 'ficou') - .2, T(26, 'olhando'), { fov: 36 }, (c) => { const K = cozinhaNoite(c, { hora: '23:35' }); const g = ator(c, GUI_CASA, 0, 0, 0);
    return (t, k, cm) => { const f = (t * .45) % 2, ida = f < 1; g.place(lerp(-.8, 1.0, ida ? smooth(f) : 1 - smooth(f - 1)), -.45, 0, ida ? Math.PI / 2 : -Math.PI / 2); g.pose(soma(andar(t, { f: .8 }), { shR: [120, -30], elR: 140 })); rosto(g, null, t, 'preocupado');
      cam(cm, [[0, [.1, 1.6, 2.6]], [1, [.1, 1.5, 2.3]]], [.1, 1.0, -.4], k); return { ...NOITE, ...TENSO }; }; }),
  // O9 — "olhando o relógio do micro-ondas, onze e quarenta, onze e cinquenta": RELÓGIO VERDE em cortes, cada vez maior.
  cena(T(26, 'olhando'), T(26, 'aí'), { fov: 24 }, (c) => { const K = cozinhaNoite(c, { hora: '23:39' }); const p = K.C.mo.position; const t1 = T(26, 'onze', 2), t2 = T(26, 'onze', 3);
    return (t, k, cm) => { K.C.relogio.set(t < t1 ? '23:39' : t < t2 ? '23:40' : '23:50', true); const z = t < t1 ? 1.1 : t < t2 ? .7 : .45; cam(cm, [[0, [p.x + .22, p.y + .26, p.z + z]], [1, [p.x + .21, p.y + .25, p.z + z - .06]]], [p.x + .19, p.y + .24, p.z + .19], k);
      return { ...NOITE, vig: .85, bloom: .4, bloomT: .65, flash: Math.max(tremor(t, t1, .15), tremor(t, t2, .15)) }; }; }),
  // O10 — "e aí ele tropeçou no travesseiro velho do canto da sala": tropeça e cai de joelhos; close no travesseiro com a cruz.
  cena(T(26, 'aí'), T(26, 'mesmo'), { fov: 34 }, (c) => { const C = casa(c, { hora: 'noite' }); C.luzes.LS.intensity = .7; const g = ator(c, GUI_CASA, 0, 0, 0); const t0 = T(26, 'tropeçou');
    return (t, k, cm) => { const a = clamp((t - t0) / .5); g.place(lerp(3.2, 3.95, clamp((t - t0 + .6) / .6)), lerp(.5, 1.0, clamp((t - t0 + .6) / .6)), 0, .9); g.pose(a <= 0 ? andar(t, { f: .9 }) : soma(G.ajoelhado, { lean: 30 * (1 - a) + 10, shL: [60, 20], shR: [60, 20], elL: 20, elR: 20 })); rosto(g, null, t, a > 0 ? 'surpreso' : 'preocupado');
      if (k < .55) cam(cm, [[0, [2.0, 1.4, 2.2]], [1, [2.2, 1.3, 2.0]]], [3.8, .5, 1.0], k / .55); else cam(cm, [[0, [4.0, .55, 1.95]], [1, [4.1, .45, 1.75]]], [4.25, .1, 1.25], (k - .55) / .45);
      const s = sacud(t, t0 + .35, .04); cm.position.y += s[1]; return { ...NOITE, vig: .7 }; }; }),
  // O11 — "o mesmo travesseiro que a mãe usava pra treinar massagem cardíaca": FLASH DE MEMÓRIA do dia 1.
  cena(T(26, 'mesmo'), T(26, 'sentiu'), { fov: 34 }, (c) => { const K = cozinha1(c); K.g.root.visible = false;
    return (t, k, cm) => { K.anima(t); rosto(K.m, null, t, 'feliz', { look: [-.5, -.5] }); camK(cm, K.m, k, { d: [2.2, 2.0], a: [60, 50], y: [-.2, -.2] }); return { ...MEMO, exposure: .8, bloom: .25, bloomT: .9 }; }; }),
  // O12 — "e sentiu uma coisa dura lá dentro": a mão apertando o travesseiro; algo estala.
  cena(T(26, 'sentiu'), T(26, 'abriu'), { fov: 26 }, (c) => { const C = casa(c, { hora: 'noite' }); C.luzes.LS.intensity = .8; const g = ator(c, GUI_CASA, 4.25, 1.85, Math.PI); const t0 = T(26, 'dura');
    return (t, k, cm) => { g.pose(soma(G.ajoelhado, { lean: 30, shL: [70, 10], elL: 20, shR: [70, -10], elR: 20 })); rosto(g, null, t, 'desconfiado', { look: [0, -.8] }); C.trav.corpo.scale.y = 1 - .25 * smooth(clamp((t - t0 + .4) / .3)) + .05 * Math.sin(t * 30) * (t > t0 && t < t0 + .2);
      cam(cm, [[0, [3.75, .8, .75]], [1, [3.8, .72, .85]]], [4.25, .2, 1.4], easeIO(k)); return { ...NOITE, flash: tremor(t, t0, .15) }; }; }),
  // O13 — "ele abriu o zíper, enfiou a mão": zíper em câmera lenta.
  cena(T(26, 'abriu'), T(26, 'tirou'), { fov: 22 }, (c) => { const C = casa(c, { hora: 'noite' }); C.luzes.LS.intensity = .8; C.trav.rotation.y = 0; C.trav.position.set(4.25, 0, 1.25); const zp = new THREE.Mesh(new THREE.BoxGeometry(.025, .02, .02), new THREE.MeshToonMaterial({ color: '#C8CED6' })); c.add(zp);
    const ab = new THREE.Mesh(new THREE.PlaneGeometry(1, .03), new THREE.MeshBasicMaterial({ color: '#1A1A1E' })); ab.rotation.x = -Math.PI / 2; c.add(ab);
    return (t, k, cm) => { const a = smooth(clamp(k * 1.6)); zp.position.set(4.0 + a * .5, .12, 1.45); ab.scale.x = .5 * a + .001; ab.position.set(4.0 + a * .25, .142, 1.42); cam(cm, [[0, [4.1, .45, 1.95]], [1, [4.25, .4, 1.85]]], [4.25, .12, 1.42], k); return { ...NOITE, vig: .75 }; }; }),
  // O14 — "e tirou um pedaço de papel rasgado, a outra metade do primeiro bilhete": a mão saindo com o papel.
  cena(T(26, 'tirou'), T(26, 'quando'), { fov: 32 }, (c) => { const C = casa(c, { hora: 'noite' }); C.luzes.LS.intensity = .8; const g = ator(c, GUI_CASA, 4.25, 1.85, Math.PI); const b = bilhete('com o poder,\nsalva com as mãos', { rasgo: 'esq', size: 50, lh: 60 }); c.add(b);
    return (t, k, cm) => { const a = smooth(clamp(k * 1.5)); g.pose(soma(G.ajoelhado, { lean: lerp(30, 5, a), shR: [lerp(70, 85, a), -10], elR: lerp(20, 60, a), headX: 20 })); rosto(g, null, t, 'surpreso', { look: [0, -.4] }); naMao(b, g, 'R', [0, -.06, .05]); b.rotation.set(-.3, Math.PI, 0);
      const h = cabeca(g, -.35); camK(cm, g, k, { d: [1.6, 1.45], a: [30, 20], y: [.15, .1], dyA: -.15 }); return { ...NOITE }; }; }),
  // O15 — "e quando ele juntou as duas, a frase inteira apareceu": as metades se encaixam na diagonal com um clique de luz.
  tela2D(T(26, 'quando'), T(26, 'não', 5), (x, w, h, t, k) => metades(x, w, h, t, k, { junta: (t - T(26, 'juntou')) / .5, t1: T(26, 'juntou') + .5 }), { zoom: .05, fps: 30, fx: { vig: .6, bloom: .4 } }),
  // O16 — "não salve ela com o poder, salva com as mãos": BILHETE NA TELA, frase inteira, "COM O PODER" e "COM AS MÃOS" destacados.
  tela2D(T(26, 'não', 5), T(26, 'nessa'), (x, w, h, t, k) => inteiro(x, w, h, t, k), { zoom: .06, fps: 30, fx: { vig: .5 } }),
  // O17 — "e nessa hora, a porta abriu, a mãe tinha voltado mais cedo, cansada": corte seco; porta abre, a mãe na contraluz.
  cena(T(26, 'nessa'), T(26, 'colocou'), { fov: 34 }, (c) => { const K = cozinhaNoite(c, { hora: '23:57' }); const m = ator(c, MAE, 3.95, -1.2, 0); const t0 = T(26, 'porta');
    return (t, k, cm) => { K.C.abrePorta(smooth(clamp((t - t0) / .5))); const w = clamp((t - t0 - .6) / 1.6); m.place(lerp(3.95, 3.4, w), lerp(-1.2, -.4, w), 0, lerp(0, -.6, w)); m.pose(soma(w > 0 ? andar(t, { f: .9 }) : vivo(t, 2, .2), { headX: 18, lean: 6 })); naMao(K.b, m, 'R', [0, -.12, 0]); rosto(m, null, t, 'sono', { look: [0, -.4] });
      cam(cm, [[0, [2.1, 1.45, 1.5]], [1, [2.25, 1.4, 1.3]]], [3.7, 1.1, -.9], easeIO(k)); return { ...NOITE, flash: tremor(t, t0, .15) }; }; }),
  // O18 — "e colocou a bolsa em cima da mesa": EXATAMENTE o mesmo plano da visão, sem filtro.
  cena(T(26, 'colocou'), T(27, 0), { fov: 30 }, (c) => { const K = cozinhaNoite(c, { hora: '23:57' }); const m = ator(c, MAE, MPX, MPZ, -Math.PI / 2); const t0 = T(26, 'colocou');
    return (t, k, cm) => { const tl = t0 + (t - t0) * .35, a = smooth(clamp((tl - t0) / .5)); m.pose(soma(vivo(t, 2, .15), { shR: [lerp(40, 60, a), 10], elR: lerp(60, 20, a), headX: 20 })); rosto(m, null, t, 'sono', { look: [0, -.5] });
      const q = clamp((tl - t0 - .3) / .5); if (q <= 0) naMao(K.b, m, 'R', [0, -.12, 0]); else { K.b.position.set(.02, lerp(1.0, .785, easeOut(q * q)), .45); K.b.rotation.set(0, .3, (1 - q) * .3); }
      cam(cm, [[0, [-.4, 1.2, 1.4]], [1, [-.3, 1.05, 1.25]]], [.05, .85, .45], easeIO(k)); return { ...NOITE }; }; }),
  // P0 — MÃE: "Esqueci o crachá, filho, vou só": procurando na bolsa, de costas pra ele; cortada no meio da frase.
  cena(T(27, 0), T(28, 0), { fov: 36 }, (c) => { const K = cozinhaNoite(c, { hora: '23:57' }); limpa(K.C); K.b.position.set(.02, .785, .45); const m = ator(c, MAE, MPX, MPZ, -Math.PI / 2); const g = ator(c, GUI_CASA, 1.9, .9, -Math.PI / 2 - .4); const bl = bilhete(TXT1); c.add(bl);
    return (t, k, cm) => { fala(m, 'm', t, 'sono', { shR: [55, 10], elR: 40, shL: [55, -10], elL: 40, headX: 25, lean: 8 }, .2, { look: [0, -.6] }); g.pose(soma(vivo(t, 1, .2), { shL: [60, 0], elL: 70, shR: [60, 0], elR: 70 })); naMao(bl, g, 'R', [0, -.05, .05]); rosto(g, null, t, 'medo', { look: [-.4, 0] });
      cam(cm, [[0, [-.5, 1.45, 1.05]], [1, [-.4, 1.42, .95]]], [1.3, 1.1, .6], easeIO(k)); return { ...NOITE, ...TENSO }; }; }),
  // P1 — "Vinte e três e cinquenta e oito": RELÓGIO VERDE 23:58 ocupando a tela inteira, piscando.
  cena(T(28, 0), T(28, 'ela'), { fov: 18 }, (c) => { const K = cozinhaNoite(c); const p = K.C.mo.position;
    return (t, k, cm) => { K.C.relogio.set(Math.sin(t * 8) > -.3 ? '23:58' : '23:  ', true); cam(cm, [[0, [p.x + .2, p.y + .245, p.z + .4]], [1, [p.x + .2, p.y + .245, p.z + .34]]], [p.x + .19, p.y + .24, p.z + .19], k); return { ...NOITE, bloom: .4, bloomT: .65, vig: .9 }; }; }),
  // P2 — "ela levou a mão no peito": mesmo plano da visão.
  cena(T(28, 'ela'), T(28, 'caiu') - .2, { fov: 26 }, (c) => { const K = cozinhaNoite(c); K.b.position.set(.02, .785, .45); const m = ator(c, MAE, MPX, MPZ, -Math.PI / 2); const t0 = T(28, 'levou');
    return (t, k, cm) => { const a = smooth(clamp((t - t0) / .7)); m.pose(soma(vivo(t, 2, .1), { shL: [lerp(10, 60, a), lerp(10, -40, a)], elL: lerp(10, 110, a), headX: 10 + 10 * a, lean: 6 * a })); rosto(m, null, t, a > .5 ? 'medo' : 'sono', { look: [0, -.3] });
      camK(cm, m, k, { d: [1.75, 1.7], a: [38, 35], y: [.05, .03] }); return { ...NOITE, vig: .9 }; }; }),
  // P3 — "e caiu": ela cai; dessa vez a câmera não corta pro relógio, acompanha o Guilherme virando.
  cena(T(28, 'caiu') - .2, T(29, 0), { fov: 34 }, (c) => { const K = cozinhaNoite(c); limpa(K.C); K.b.position.set(.02, .785, .45); const m = ator(c, MAE, MPX, MPZ, -Math.PI / 2); const g = ator(c, GUI_CASA, 1.9, .9, -Math.PI / 2 - .4); const t0 = T(28, 'caiu');
    return (t, k, cm) => { cai(m, (t - t0) / .55); m.pose({ shL: [60, -40], elL: 110, headX: 10 }); rosto(m, null, t, 'medo', { blink: t > t0 + .4 ? 1 : 0 }); g.place(1.9, .9, 0, -Math.PI / 2 - .4 + smooth(clamp((t - t0 - .2) / .4)) * -.6); g.pose(soma(vivo(t, 1, .2), G.assustado)); rosto(g, null, t, 'medo');
      cam(cm, [[0, [-.1, 1.5, 1.55]], [1, [.05, 1.35, 1.45]]], [[0, [.6, 1.0, .4]], [1, [1.1, .6, .6]]], easeIO(k)); return { ...NOITE, vig: .8 }; }; }),
  // P4 — GUILHERME: "Mãe": se joga de joelhos; as duas metades do bilhete caem no chão.
  cena(T(29, 0), T(30, 0), { fov: 30 }, (c) => { const R = resgate(c); const t0 = T(29, 0); const b1 = bilhete(TXT1, { rasgo: 'dir' }), b2 = bilhete('com o poder,\nsalva com as mãos', { rasgo: 'esq' }); c.add(b1, b2);
    return (t, k, cm) => { const p = R.P(); const a = easeOut(clamp((t - t0 + .1) / .35)); R.g.place(p[0] + .1, lerp(p[2] + 1.3, p[2] + .62, a), 0, Math.PI); R.g.pose(soma(G.ajoelhado, { lean: 20, bob: lerp(.3, 0, a), shL: [70, 20], shR: [70, 20] })); rosto(R.g, 'g', t, 'choro', { mouth: { open: t < T.e(29, 0) + .2 ? .9 : .3 } }); R.cel.visible = false;
      [b1, b2].forEach((b, i) => { const q = clamp((t - t0 - .2 - i * .1) / .6); b.position.set(p[0] + .3 + i * .2, lerp(1.0, .012, easeOut(q)), p[2] + .85 + i * .1); b.rotation.set(-Math.PI / 2 + (1 - q) * 2, 0, i + q); });
      cam(cm, [[0, [p[0] + 1.6, 1.0, p[2] + 1.9]], [1, [p[0] + 1.4, .9, p[2] + 1.7]]], [p[0] + .1, .5, p[2] + .4], k); const s = sacud(t, t0 + .25, .04); cm.position.y += s[1]; return { ...NOITE, flash: tremor(t, t0, .2) }; }; }),
  // Q1 — "Trezentas e quarenta e sete vezes ... gritado, cure ela": o mosaico volta, todos com a mão dourada.
  tela2D(T(30, 0), T(30, 'até'), (x, w, h, t, k) => mosaico(x, w, h, t, k, { ouro: true, z0: 1.4, z1: 1, vel: 1 }), { zoom: .04, fps: 30, fx: { bloom: .6, bloomT: .5, vig: .6 } }),
  // Q2 — "até a meia-noite levar tudo embora": os quadradinhos se apagam um por um.
  tela2D(T(30, 'até'), T(30, 'dessa'), (x, w, h, t, k) => mosaico(x, w, h, t, k, { ouro: true, z0: 1, z1: 1, apaga: k * 1.05 }), { zoom: .02, fps: 30, fx: { bloom: .5, vig: .7 } }),
  // Q3 — "dessa vez, ele não falou nada": a cozinha real, silenciosa; as mãos começam a brilhar sozinhas... ele fecha o punho e apaga.
  cena(T(30, 'dessa'), T(30, 'ajoelhou'), { fov: 30 }, (c) => { const R = resgate(c); R.cel.visible = false; const t1 = T(30, 'nada') + .1;
    return (t, k, cm) => { const p = R.P(); R.g.place(p[0] + .1, p[2] + .75, 0, Math.PI); const fe = smooth(clamp((t - t1) / .25)); R.g.pose(soma(G.ajoelhado, { lean: 10, shR: [50, -20], elR: 70, shL: [50, -20], elL: 70 }, { elR: 70 + fe * 50, elL: 70 + fe * 50 }));
      const br = t < t1 ? smooth(clamp((t - T(30, 'dessa')) / .8)) : 1 - fe; R.g.ouro(0, br); rosto(R.g, null, t, 'bravo', { look: [0, -.7] }); const h = cabeca(R.g, -.6, .3);
      cam(cm, [[0, [h[0] + .55, h[1] + .35, h[2] - .75]], [1, [h[0] + .5, h[1] + .3, h[2] - .65]]], h, easeIO(k)); return { ...NOITE, bloom: .4 + .5 * br, bloomT: .5 }; }; }),
  // Q4 — "ajoelhou no chão da cozinha": plano aberto, ele ao lado dela.
  cena(T(30, 'ajoelhou'), T(30, 'pegou'), { fov: 34 }, (c) => { const R = resgate(c); R.cel.visible = false;
    return (t, k, cm) => { const p = R.P(); R.g.place(p[0] + .1, p[2] + .62, 0, Math.PI); R.g.pose(soma(G.ajoelhado, { lean: 15, shL: [40, 10], shR: [40, 10], elL: 20, elR: 20 })); rosto(R.g, null, t, 'bravo'); cam(cm, [[0, [p[0] - 1.4, 1.9, p[2] + 1.5]], [1, [p[0] - 1.2, 1.75, p[2] + 1.3]]], [p[0] + .1, .4, p[2] + .3], easeIO(k)); return { ...NOITE }; }; }),
  // Q5 — "pegou o celular, ligou pro SAMU": tela discando 192.
  cena(T(30, 'pegou'), T(30, 'deixou'), { fov: 26 }, (c) => { const R = resgate(c); const p0 = R.P();
    return (t, k, cm) => { const p = R.P(); R.g.place(p[0] + .1, p[2] + .62, 0, Math.PI); R.g.pose(soma(G.ajoelhado, G.celular, { headX: 25 })); naMao(R.cel, R.g, 'R', [0, -.06, .03]); R.cel.tela('disca', 0); rosto(R.g, null, t, 'bravo', { look: [0, -.6] });
      const q = R.cel.position; cam(cm, [[0, [q.x + .05, q.y + .35, q.z - .2]], [1, [q.x + .04, q.y + .28, q.z - .15]]], [q.x, q.y, q.z], easeIO(k)); return { ...NOITE }; }; }),
  // Q6 — "deixou no viva-voz": o celular no chão com o ícone de viva-voz.
  cena(T(30, 'deixou'), T(30, 'entrelaçou'), { fov: 26 }, (c) => { const R = resgate(c);
    return (t, k, cm) => { R.ajusta(t, 0); R.cel.tela('viva', k); rosto(R.g, null, t, 'bravo'); const q = R.cel.position; cam(cm, [[0, [q.x + .1, q.y + .45, q.z + .25]], [1, [q.x + .08, q.y + .35, q.z + .2]]], [q.x, q.y, q.z], easeIO(k)); return { ...NOITE }; }; }),
  // Q7 — "entrelaçou as mãos no peito dela": mesmo enquadramento das mãos da mãe no travesseiro, no dia 1.
  cena(T(30, 'entrelaçou'), T(30, 'braço'), { fov: 28 }, (c) => { const R = resgate(c);
    return (t, k, cm) => { const p = R.ajusta(t, .1); rosto(R.g, null, t, 'bravo', { look: [0, -.8] }); cam(cm, [[0, [p[0] - .9, 1.05, p[2] - .35]], [1, [p[0] - .8, .98, p[2] - .3]]], [p[0] + .05, .3, p[2] + .4], easeIO(k)); return { ...NOITE }; }; }),
  // Q8 — "braço reto, igual ela tinha ensinado": FLASH DE MEMÓRIA da mãe ensinando.
  cena(T(30, 'braço'), T(31, 0), { fov: 30 }, (c) => { const K = cozinha1(c);
    return (t, k, cm) => { K.anima(t); fala(K.m, null, t, 'feliz', rcp(compr(t, 110)), 0, { look: [-.3, -.6] }); K.g.pose(G.bracoCruzado); camK(cm, K.m, k, { d: [1.9, 1.7], a: [80, 70], y: [-.25, -.25] }); return { ...MEMO, exposure: .8, bloom: .25, bloomT: .9, flash: tremor(t, T(30, 'braço'), .2) }; }; }),

  // R1 — GUILHERME: "Um, dois, três, quatro, cinco, seis": compressões; a câmera balança no ritmo.
  cena(T(31, 0), T(32, 0), { fov: 32 }, (c) => { const R = resgate(c);
    return (t, k, cm) => { const cc = compr(t, 110); const p = R.ajusta(t, cc); fala(R.g, 'g', t, 'bravo', rcp(cc), 0, { look: [0, -.6] }); R.cel.tela('viva', .1 + k * .1);
      cam(cm, [[0, [p[0] + 1.3, 1.2, p[2] + 1.3]], [1, [p[0] + 1.1, 1.1, p[2] + 1.1]]], [p[0], .55, p[2] + .35], k); cm.position.y -= cc * .03; return { ...NOITE, vig: .7 }; }; }),
  // R2 — "Cem a cento e vinte por minuto, no ritmo de música rápida": o metrônomo do dia 1 aparece (UI); plano de lado.
  cena(T(32, 0), T(32, 'suor'), { fov: 32 }, (c) => { const R = resgate(c);
    return (t, k, cm) => { const cc = compr(t, 110); const p = R.ajusta(t, cc); rosto(R.g, null, t, 'bravo', { look: [0, -.6], mouth: { open: .2 } }); cam(cm, [[0, [p[0] + 1.6, .95, p[2] + .3]], [1, [p[0] + 1.5, .9, p[2] + .5]]], [p[0], .5, p[2] + .35], k); cm.position.y -= cc * .02; return { ...NOITE, vig: .7 }; }; }),
  // R3 — "o suor escorrendo": close no suor pingando do queixo.
  cena(T(32, 'suor'), T(32, 'braço'), { fov: 22 }, (c) => { const R = resgate(c); const gotas = [0, 1, 2].map(() => { const s = sprite('#DDEEFF', .05, 0); c.add(s); return s; });
    return (t, k, cm) => { const cc = compr(t, 110); R.ajusta(t, cc); rosto(R.g, null, t, 'bravo', { look: [0, -.6] }); const h = cabeca(R.g, -.12, .1); gotas.forEach((s, i) => { const u = (t * .9 + i / 3) % 1; s.position.set(h[0] + (i - 1) * .02, h[1] - u * .5, h[2] + .02); s.material.opacity = .9 * (1 - u); });
      cam(cm, [[0, [h[0] + .4, h[1] + .05, h[2] + .35]], [1, [h[0] + .35, h[1], h[2] + .3]]], h, k); return { ...NOITE }; }; }),
  // R4 — "o braço queimando": close no braço tremendo.
  cena(T(32, 'braço'), T(32, 'relógio'), { fov: 24 }, (c) => { const R = resgate(c);
    return (t, k, cm) => { const cc = compr(t, 110); const p = R.ajusta(t, cc, { elL: 2 + Math.sin(t * 40) * 3, elR: 2 + Math.cos(t * 43) * 3 }); rosto(R.g, null, t, 'bravo'); cam(cm, [[0, [p[0] + .7, .8, p[2] + .5]], [1, [p[0] + .6, .75, p[2] + .45]]], [p[0], .55, p[2] + .45], k); cm.position.x += Math.sin(t * 40) * .004; return { ...NOITE, sat: .9 }; }; }),
  // R5 — "e o relógio do micro-ondas virando vinte e três e cinquenta e nove": 23:58 → 23:59 com um clac.
  cena(T(32, 'relógio'), T(33, 0), { fov: 20 }, (c) => { const K = cozinhaNoite(c); const p = K.C.mo.position; const t0 = T(32, 'nove');
    return (t, k, cm) => { K.C.relogio.set(t < t0 ? '23:58' : '23:59', true); cam(cm, [[0, [p.x + .2, p.y + .25, p.z + .55]], [1, [p.x + .2, p.y + .25, p.z + .42]]], [p.x + .19, p.y + .24, p.z + .19], k); const s = sacud(t, t0, .02); cm.position.x += s[0]; return { ...NOITE, bloom: .4, bloomT: .65, vig: .85, flash: tremor(t, t0, .2) }; }; }),
  // R6 — GUILHERME: "Vinte e oito, vinte e nove, trinta, volta, mãe, volta": close chorando e contando; lágrima caindo no uniforme.
  cena(T(33, 0), T(34, 0), { fov: 26 }, (c) => { const R = resgate(c);
    return (t, k, cm) => { const cc = t < T(33, 'volta') ? compr(t, 110) : .2; R.ajusta(t, cc); fala(R.g, 'g', t, 'choro', rcp(cc), 0, { look: [0, -.5], lagrima: true }); const h = cabeca(R.g, 0);
      cam(cm, [[0, [h[0] + .25, h[1] - .2, h[2] - .85]], [1, [h[0] + .2, h[1] - .2, h[2] - .7]]], h, easeIO(k)); cm.position.y -= cc * .02; return { ...NOITE, vig: .8 }; }; }),

  // S1 — "E aí deu meia-noite": RELÓGIO VERDE 00:00; a tela pisca branco.
  cena(T(34, 0), T(34, 'mundo'), { fov: 20 }, (c) => { const K = cozinhaNoite(c); const p = K.C.mo.position; const t0 = T(34, 'meia*');
    return (t, k, cm) => { K.C.relogio.set(t < t0 ? '23:59' : '00:00', true); cam(cm, [[0, [p.x + .2, p.y + .25, p.z + .45]], [1, [p.x + .2, p.y + .25, p.z + .38]]], [p.x + .19, p.y + .24, p.z + .19], k); return { ...NOITE, bloom: .4, bloomT: .65, flash: tremor(t, t0, .5) * 1.2 }; }; }),
  // S2 — "e o mundo inteiro voltou ao que era": onda dourada reversa saindo da casa pra cidade.
  cena(T(34, 'mundo'), T(34, 'buracos'), { fov: 44 }, (c) => { const B = bairro(c); const O = ondaOuro(c, [0, 1, 0], { r: 40, dur: 1.4, dentro: true }); const t0 = T(34, 'mundo');
    return (t, k, cm) => { O(t - t0, cm); cam(cm, [[0, [8, 10, 14]], [1, [9, 12, 17]]], [0, 0, 0], easeIO(k)); return { ...NOITE, bloom: .4, bloomT: .6, exposure: .85 }; }; }),
  // S3 — "os buracos da rua abriram de novo": o zíper do buraco abre.
  cena(T(34, 'buracos'), T(34, 'posto'), { fov: 34 }, (c) => { const B = bairro(c); const P = poOuro(c, [.4, 2, -.1, .3, 3.4, 4.6], { n: 80, size: .06 });
    return (t, k, cm) => { B.set.buraco(1 - smooth(clamp(k * 1.3))); P(t - T(34, 'buracos')); cam(cm, [[0, [2.6, 1.2, 6.2]], [1, [2.4, 1.1, 5.8]]], [1.2, .1, 4], k); return { ...NOITE }; }; }),
  // S4 — "o posto de saúde fechou": a grade enferrujada desce.
  cena(T(34, 'posto'), T(34, 'hospital'), { fov: 40 }, (c) => { const B = bairro(c); B.set.buraco(0);
    return (t, k, cm) => { B.set.posto(1 - smooth(clamp(k * 1.4)), 1 - smooth(clamp(k * 1.4))); cam(cm, [[0, [0, 1.5, -3.5]], [1, [.4, 1.4, -4.5]]], [7, 1.4, -10], k); return { ...NOITE }; }; }),
  // S5 — "o hospital encheu": o corredor enche de macas de novo.
  cena(T(34, 'hospital'), T(34, 'chuva'), { fov: 42 }, (c) => { const P = hosp(c); P.g.root.visible = false;
    return (t, k, cm) => { P.anima(t); const q = smooth(clamp(k * 1.3)); P.P.forEach((p, i) => { p.root.visible = i / P.P.length < q; }); P.sent.forEach((p, i) => { p.root.visible = i / P.sent.length < q; }); P.H.pisca(t); cam(cm, [[0, [0, 2.4, 4.0]], [1, [0, 2.3, 3.6]]], [0, .8, -7], k); return { ...FRIO }; }; }),
  // S6 — "a chuva voltou a cair no ponto de ônibus": o ponto vazio na chuva.
  cena(T(34, 'chuva'), T(34, 'provas'), { fov: 40 }, (c) => { const P = pontoChuva(c); P.g.root.visible = false; P.outros.forEach((o) => { o.root.visible = false; });
    return (t, k, cm) => { P.ch(t, 1); cam(cm, [[0, [-1.4, 1.6, 4.0]], [1, [-1.6, 1.5, 3.6]]], [-5.0, 1.1, 0], k); return { tint: '#C8D4E0', sat: .7 }; }; }),
  // S7 — "as provas tiradas com poder voltaram em branco": as respostas se apagando.
  cena(T(34, 'provas'), T(34, 'tudo'), { fov: 26, bg: '#3A4A3A' }, (c) => { c.add(new THREE.AmbientLight('#FFFFFF', 1.2)); const L = new THREE.DirectionalLight('#FFF', 1.2); L.position.set(1, 3, 2); c.add(L); const mesa = new THREE.Mesh(new THREE.PlaneGeometry(3, 2), new THREE.MeshToonMaterial({ color: '#B88A5A' })); c.add(mesa);
    const pr = prova({ nota: '' }); pr.position.z = .01; c.add(pr); const P = poOuro(c, [-.1, .1, -.14, .14, .01, .03], { n: 90, size: .02 });
    return (t, k, cm) => { pr.escreve(1 - smooth(clamp(k * 1.3)), 1); P(t - T(34, 'provas')); cam(cm, [[0, [0, -.05, .42]], [1, [0, -.03, .36]]], [0, 0, 0], k); return { bloom: .4 }; }; }),
  // S8 — "tudo que um Deus tinha feito em cinco dias desapareceu em um segundo": plano aéreo, o último brilho se apagando. Escuro.
  cena(T(34, 'tudo'), T(34, 'menos'), { fov: 44 }, (c) => { const B = bairro(c); const P = poOuro(c, [-8, 8, 0, 3, -10, 8], { n: 300, size: .3 });
    return (t, k, cm) => { P(t - T(34, 'tudo') - .2); cam(cm, [[0, [8, 10, 14]], [1, [10, 13, 18]]], [0, 0, 0], k); return { ...NOITE, exposure: lerp(1, .15, smooth(clamp((k - .4) / .6))), bloom: .7, bloomT: .5 }; }; }),
  // S9 — "menos uma coisa, embaixo das mãos do Guilherme, no chão da cozinha": volta pra cozinha; a câmera desce devagar até as mãos.
  cena(T(34, 'menos'), T(34, 'peito'), { fov: 32 }, (c) => { const R = resgate(c, { hora: '00:00' });
    return (t, k, cm) => { const p = R.ajusta(t, .15); rosto(R.g, null, t, 'choro', { look: [0, -.7], lagrima: true }); cam(cm, [[0, [p[0] + .35, 2.3, p[2] - .3]], [1, [p[0] + .55, .9, p[2] - .4]]], [p[0], .3, p[2] + .25], easeIO(k)); return { ...NOITE, exposure: lerp(.4, .95, clamp(k * 2)) }; }; }),
  // S10 — "o peito da Dona Sandra se mexeu, uma vez, duas": close no peito subindo... e de novo.
  cena(T(34, 'peito'), T(34, 'puxou'), { fov: 26 }, (c) => { const R = resgate(c, { hora: '00:00' }); const t1 = T(34, 'uma', 2), t2 = T(34, 'duas');
    return (t, k, cm) => { const p = R.ajusta(t, .1); R.g.pose(rcp(.1, { shL: [60, 2], shR: [60, 2], elL: 30, elR: 30, lean: 25 })); const r = Math.max(Math.exp(-Math.pow((t - t1 - .2) / .25, 2)), Math.exp(-Math.pow((t - t2 - .2) / .25, 2)));
      R.m.root.position.y = .02 + r * .02; rosto(R.g, null, t, 'surpreso', { look: [0, -.6] }); cam(cm, [[0, [p[0] - .1, .8, p[2] - .65]], [1, [p[0] - .05, .7, p[2] - .55]]], [p[0] + .05, .2, p[2] + .1], easeIO(k)); return { ...NOITE }; }; }),
  // S11 — "e ela puxou o ar com força": ela abre os olhos de repente e puxa o ar.
  cena(T(34, 'puxou'), T(35, 0), { fov: 26 }, (c) => { const R = resgate(c, { hora: '00:00' }); const t0 = T(34, 'puxou');
    return (t, k, cm) => { const p = R.ajusta(t, 0); R.g.pose(rcp(0, { shL: [50, 2], shR: [50, 2], elL: 40, elR: 40, lean: 15 })); const a = clamp((t - t0) / .3); R.m.pose({ shL: [10, 30], elL: 10, shR: [10, 30], elR: 10, headX: -5 - 15 * Math.exp(-Math.pow((t - t0 - .35) / .3, 2)) });
      rosto(R.m, null, t, 'surpreso', { blink: a < 1 ? 1 : 0, mouth: { open: .3 + .6 * Math.exp(-Math.pow((t - t0 - .4) / .4, 2)) } }); const h = cabeca(R.m, 0); cam(cm, [[0, [h[0] - .1, h[1] + .75, h[2] + .3]], [1, [h[0] - .1, h[1] + .65, h[2] + .25]]], h, k); return { ...NOITE, flash: tremor(t, t0 + .3, .2) }; }; }),
  // T1 — MÃE: "Gui": olhos meio abertos olhando pra ele; a mão dela sobe e encosta no braço dele.
  cena(T(35, 0), T(36, 0), { fov: 28 }, (c) => { const R = resgate(c, { hora: '00:00' });
    return (t, k, cm) => { const p = R.ajusta(t, 0); R.g.pose(rcp(0, { shL: [50, 2], shR: [50, 2], elL: 40, elR: 40, lean: 15 })); rosto(R.g, null, t, 'choro', { lagrima: true }); R.m.pose({ shR: [lerp(10, 70, smooth(k)), 30], elR: 30, shL: [10, 30], elL: 10 }); fala(R.m, 'm', t, 'sono', R.m.pose ? {} : {}, 0, { look: [0, .8] });
      cam(cm, [[0, [p[0] + .4, 1.0, p[2] - .85]], [1, [p[0] + .35, .92, p[2] - .75]]], [p[0] + .3, .5, p[2] + .3], easeIO(k)); return { ...NOITE, ...{ tint: '#D8DCF4' } }; }; }),
  // T2 — GUILHERME: "Tô aqui, mãe, tô aqui": segurando a mão dela contra o rosto.
  cena(T(36, 0), T(37, 0), { fov: 26 }, (c) => { const R = resgate(c, { hora: '00:00' });
    return (t, k, cm) => { const p = R.ajusta(t, 0); R.g.pose(soma(G.ajoelhado, { lean: 20, shL: [100, 10], elL: 130, shR: [100, -10], elR: 130, headX: 10 })); fala(R.g, 'g', t, 'choro', soma(G.ajoelhado, { lean: 20, shL: [100, 10], elL: 130, shR: [100, -10], elR: 130 }), 0, { lagrima: true, look: [0, -.4] }); R.m.pose({ shR: [70, 30], elR: 30 }); rosto(R.m, null, t, 'feliz', { look: [0, .8] });
      camK(cm, R.g, k, { d: [1.6, 1.45], a: [-45, -35], y: [.1, .05], dyA: -.15 }); return { ...NOITE, tint: '#E0DCF0' }; }; }),

  // U1 — "A sirene chegou dois minutos depois": luzes azuis e vermelhas entrando pela janela.
  cena(T(37, 0), T(37, 'os'), { fov: 36 }, (c) => { const R = resgate(c, { hora: '00:02' }); const Lb = new THREE.PointLight('#3E6AFF', 0, 8, 1.2), Lr = new THREE.PointLight('#FF2A2A', 0, 8, 1.2); Lb.position.set(-.35, 1.7, -2.2); Lr.position.set(.2, 1.7, -2.2); c.add(Lb, Lr);
    return (t, k, cm) => { const p = R.ajusta(t, 0); R.g.pose(rcp(0, { shL: [50, 2], shR: [50, 2], elL: 40, elR: 40, lean: 15 })); rosto(R.g, null, t, 'choro', { look: [-.4, .3] }); const f = Math.sin(t * 9) > 0; Lb.intensity = f ? 5 : 0; Lr.intensity = f ? 0 : 5;
      cam(cm, [[0, [p[0] + 1.5, 1.3, p[2] + 2.0]], [1, [p[0] + 1.3, 1.25, p[2] + 1.8]]], [p[0] - .3, .7, p[2] - .4], easeIO(k)); return { ...NOITE }; }; }),
  // U2 — "os colegas de plantão dela entraram correndo": socorristas de macacão, maleta, oxigênio.
  cena(T(37, 'os'), T(37, 'um'), { fov: 38 }, (c) => { const R = resgate(c, { hora: '00:02', luz: 1 }); const s1 = ator(c, SOCORRISTA, 0, 0, 0), s2 = ator(c, SOCORRISTA2, 0, 0, 0); const ma = maleta(); c.add(ma); const Lb = new THREE.PointLight('#3E6AFF', 0, 8, 1.2); Lb.position.set(3.95, 1.8, -1.0); c.add(Lb); R.C.abrePorta(1);
    return (t, k, cm) => { const p = R.ajusta(t, 0); R.g.pose(rcp(0, { lean: 15 })); rosto(R.g, null, t, 'choro'); const q = clamp(k * 1.2); rota(s1, [[4.32, -.95], [4.32, -.55], [p[0] + .9, p[2] + .2]], q, -Math.PI / 2 - .5); s1.pose(q < 1 ? andar(t, { f: 2.4, corre: true }) : G.ajoelhado); naMao(ma, s1, 'R', [0, -.15, 0]); rosto(s1, null, t, 'preocupado');
      rota(s2, [[4.28, -1.55], [4.28, -.6], [p[0] + 1.6, p[2] - .3]], clamp(q * 1.05), -Math.PI / 2 - .3); s2.pose(andar(t + .4, { f: 2.4, corre: true })); rosto(s2, null, t, 'preocupado'); Lb.intensity = Math.sin(t * 9) > 0 ? 4 : 0;
      cam(cm, [[0, [-.9, 1.6, 1.45]], [1, [-.75, 1.55, 1.35]]], [2.2, .9, -.3], easeIO(k)); return { ...NOITE }; }; }),
  // U3 — "e um deles olhou pro Guilherme ainda ajoelhado e falou a frase que ela sempre falava nos cursos": se ajoelha do lado e põe a mão no ombro dele.
  cena(T(37, 'um'), T(38, 0), { fov: 32 }, (c) => { const R = resgate(c, { hora: '00:03', luz: 1 }); const s1 = ator(c, SOCORRISTA, 0, 0, 0);
    return (t, k, cm) => { const p = R.ajusta(t, 0); R.g.pose(rcp(0, { lean: 10, shL: [30, 10], shR: [30, 10], elL: 30, elR: 30 })); rosto(R.g, null, t, 'choro', { look: [.5, 0] }); s1.place(p[0] + .55, p[2] + .75, 0, -Math.PI / 2 - .3); s1.pose(soma(G.ajoelhado, { shR: [80, 50], elR: 20 })); rosto(s1, null, t, 'feliz', { look: [-.5, 0] });
      cam(cm, [[0, [p[0] + .65, 1.0, p[2] - .7]], [1, [p[0] + .6, .95, p[2] - .6]]], [p[0] + .35, .75, p[2] + .7], easeIO(k)); return { ...NOITE, tint: '#D8E0F0' }; }; }),
  // U4 — SOCORRISTA: "Moleque, sem essa massagem ela não tava aqui": sorrindo cansado; atrás, a mãe com oxigênio olhando o filho.
  cena(T(38, 0), T(39, 0), { fov: 30 }, (c) => { const R = resgate(c, { hora: '00:03', luz: 1 }); const s1 = ator(c, SOCORRISTA, 0, 0, 0); const masc = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8, 0, 7, 0, 1.4), new THREE.MeshToonMaterial({ color: '#C8F0E0', transparent: true, opacity: .8 })); c.add(masc);
    return (t, k, cm) => { const p = R.ajusta(t, 0); R.g.pose(rcp(0, { lean: 10, shL: [30, 10], shR: [30, 10], elL: 30, elR: 30 })); rosto(R.g, null, t, 'choro', { look: [.5, 0] }); s1.place(p[0] + .55, p[2] + .75, 0, -Math.PI / 2 - .3); fala(s1, 's', t, 'feliz', soma(G.ajoelhado, { shR: [80, 50], elR: 20 }), .15, { look: [-.5, 0] }); rosto(R.m, null, t, 'feliz', { look: [.4, .5] });
      const h = cabeca(R.m, -.03, .12); masc.position.set(...h); masc.rotation.set(-Math.PI / 2, 0, 0); camK(cm, s1, k, { d: [1.5, 1.35], a: [-50, -40], y: [0, 0] }); return { ...NOITE, tint: '#E0E4F4' }; }; }),

  // V1 — "Naquela madrugada, no corredor do hospital, o Guilherme entendeu o bilhete que ele mesmo escreveu trezentas e quarenta e sete vezes": corredor lotado de novo; numa cadeira de plástico, olhando as mãos.
  cena(T(39, 0), T(39, 'um'), { fov: 36 }, (c) => { const P = hosp(c); sentar(P.g, -1.8, 1.05, Math.PI / 2, .47); vizinhos(P);
    return (t, k, cm) => { P.anima(t); P.H.pisca(t); P.g.pose(soma(SENTA, { lean: 25, shL: [40, -20], elL: 90, shR: [40, -20], elR: 90, headX: 30 })); rosto(P.g, null, t, 'neutro', { look: [0, -.8] });
      camK(cm, P.g, k, { d: [2.3, 2.0], a: [35, 28], y: [.2, .12] }); return { ...FRIO, sat: .85 }; }; }),
  // V2 — "um Deus pode tudo": FLASH dourado do sorvete.
  cena(T(39, 'um'), T(39, 'mas'), { fov: 46 }, (c) => { const P = patioSorvete(c);
    return (t, k, cm) => { P.anima(t); cam(cm, [[0, [-.2, 1.4, 8]], [1, [-.4, 1.8, 7]]], [-.4, 2.4, 0], k); return { ...OURO, ...MEMO, tint: '#FFE8B0' }; }; }),
  // V3 — "mas o que ele faz com o poder não fica": a chuva parada e o hospital vazio viram pó.
  cena(T(39, 'mas'), T(39, 'o', 5), { fov: 40 }, (c) => { const P = pontoChuva(c); P.g.ouro(1, 1); const D = poOuro(c, [-8, 0, 0, 4, -3, 3], { n: 260, size: .12 }); const t0 = T(39, 'fica') - .4;
    return (t, k, cm) => { P.ch(T(8, 'parou') + .5, 0); P.g.pose(G.bracosAbertos); D(t - t0); cam(cm, [[0, [-1.4, 1.6, 4.0]], [1, [-1.6, 1.6, 3.4]]], [-5.0, 1.1, 0], k); return { ...OURO, exposure: lerp(1, .2, smooth(clamp((t - t0 - .3) / .8))) }; }; }),
  // V4 — "o que fica é o que você faz com as próprias mãos": close nas mãos abertas, normais, com um arranhão no nó dos dedos.
  cena(T(39, 'o', 5), T(39, 'três'), { fov: 26 }, (c) => { const P = hosp(c); sentar(P.g, -1.8, 1.05, Math.PI / 2, .47); vizinhos(P);
    return (t, k, cm) => { P.anima(t); P.g.pose(soma(SENTA, { lean: 25, shL: [45, -20], elL: 85, shR: [45, -20], elR: 85, headX: 30 })); rosto(P.g, null, t, 'neutro', { look: [0, -.8] });
      camK(cm, P.g, k, { d: [1.5, 1.35], a: [35, 30], y: [.1, .05], dyA: -.2 }); return { tint: '#F4F0E8', focus: .45, range: .12 }; }; }),
  // V5 — "três dias depois, a Dona Sandra voltou pra casa": a porta abre, ela com uma bolsinha de hospital, andando devagar.
  cena(T(39, 'três'), T(39, 'primeira'), { fov: 34 }, (c) => { const C = casa(c, { hora: 'tarde' }); const m = ator(c, MAE_VOLTA, 3.95, -1.2, 0); const b = bolsa(); b.scale.setScalar(.7); c.add(b);
    return (t, k, cm) => { C.abrePorta(smooth(clamp(k * 3))); const w = clamp((k - .3) / .7); m.place(lerp(3.95, 3.6, w), lerp(-1.2, -.5, w), 0, lerp(0, -.3, w)); m.pose(soma(w > 0 ? andar(t, { f: .55 }) : vivo(t, 2, .2), { lean: 4 })); naMao(b, m, 'L', [0, -.12, 0]); rosto(m, null, t, 'feliz', { look: [-.5, 0] });
      cam(cm, [[0, [2.4, 1.5, 1.8]], [1, [2.6, 1.45, 1.5]]], [3.8, 1.2, -.8], easeIO(k)); return { ...QUENTE }; }; }),
  // V6 — "e a primeira coisa que ela viu foi o filho, de joelhos na sala, com o travesseiro velho, treinando".
  cena(T(39, 'primeira'), T(40, 0), { fov: 32 }, (c) => { const C = casa(c, { hora: 'tarde' }); C.trav.position.set(2.8, 0, .5); C.trav.rotation.y = 0; const g = ator(c, GUI, 3.3, .6, -Math.PI / 2);
    return (t, k, cm) => { const cc = compr(t, 110); g.pose(rcp(cc)); C.trav.corpo.scale.y = 1 - .35 * cc; fala(g, null, t, 'bravo', rcp(cc), 0, { look: [-.3, -.6], mouth: { open: .15 + .15 * cc } }); camK(cm, g, k, { d: [1.6, 1.45], a: [-35, -25], y: [.05, 0] }); return { ...QUENTE }; }; }),
  // V7 — MÃE: "Cem a cento e vinte por minuto, braço reto": encostada no batente, sorrindo, olhos cheios (o enquadramento do dia 1 invertido).
  cena(T(40, 0), T(41, 0), { fov: 30 }, (c) => { const C = casa(c, { hora: 'tarde' }); C.trav.position.set(2.8, 0, .5); C.trav.rotation.y = 0; const g = ator(c, GUI, 3.3, .6, -Math.PI / 2); const m = ator(c, MAE_VOLTA, 3.9, -.6, -.46);
    return (t, k, cm) => { const cc = compr(t, 110); g.pose(rcp(cc)); C.trav.corpo.scale.y = 1 - .35 * cc; rosto(g, null, t, 'bravo', { look: [-.3, -.6] }); fala(m, 'm', t, 'feliz', soma(G.bracoCruzado, { lean: -4 }), .2, { look: [-.4, -.4], lagrima: true });
      cam(cm, [[0, [3.15, 1.35, 1.2]], [1, [3.2, 1.33, 1.05]]], [3.9, 1.25, -.6], easeIO(k)); return { ...QUENTE }; }; }),
  // V8 — GUILHERME: "Eu sei, mãe": levanta a cabeça e sorri; ela se ajoelha do lado dele.
  cena(T(41, 0), T(42, 0), { fov: 32 }, (c) => { const C = casa(c, { hora: 'tarde' }); C.trav.position.set(2.8, 0, .5); C.trav.rotation.y = 0; const g = ator(c, GUI, 3.3, .6, -Math.PI / 2); const m = ator(c, MAE_VOLTA, 3.9, -.6, -Math.PI / 2 - .9);
    return (t, k, cm) => { g.pose(soma(G.ajoelhado, { headX: -10 })); g.place(3.3, .6, 0, -Math.PI / 2 + .6); fala(g, 'g', t, 'feliz', soma(G.ajoelhado, { headX: -10 }), 0, { look: [.4, .3] }); const a = smooth(clamp((k - .3) / .5)); m.place(lerp(3.9, 3.6, a), lerp(-.6, .0, a), 0, -Math.PI / 2 - .9 + a * .4);
      m.pose(a > .9 ? soma(G.ajoelhado, { shR: [70, 40], elR: 30 }) : andar(t, { f: .6 })); rosto(m, null, t, 'rindo', { look: [-.4, -.3] }); cam2(cm, g, m, k, { d: [2.3, 2.1], a: [100, 110], y: [-.1, -.15] }); return { ...QUENTE, bloom: .3 }; }; }),

  // W1 — "Naquela noite, ele empurrou o guarda-roupa, olhou a parede com trezentos e quarenta e sete risquinhos": a parede à luz do abajur, agora calma.
  cena(T(42, 0), T(42, 'pegou'), { fov: 34 }, (c) => { const Q = quartoRiscos(c, { riscos: true, abajur: 3 }); Q.C.RT.draw(347, 347, 1); const t0 = T(42, 'empurrou');
    return (t, k, cm) => { Q.C.arrasta(.3 + .7 * smooth(clamp((t - t0) / 1.2))); Q.cel.visible = false; Q.g.place(-3.9, -.1, 0, -Math.PI / 2); Q.g.pose(soma(G.ajoelhado, vivo(t, 1, .1))); rosto(Q.g, null, t, 'neutro', { look: [0, -.2] });
      cam(cm, [[0, [-3.2, 1.6, -1.45]], [1, [-3.3, 1.45, -1.35]]], [-4.55, .3, -.55], easeIO(k)); return { tint: '#FFE8C8', exposure: .95, vig: .5 }; }; }),
  // W2 — "pegou a caneta, e não fez mais nenhum": a caneta encosta do lado do último risquinho... se afasta; fecha a tampa. Clique.
  cena(T(42, 'pegou'), T(42, 'ele', 2), { fov: 26 }, (c) => { const Q = quartoRiscos(c, { riscos: true, abajur: 3 }); Q.C.RT.draw(347, 347, 1); Q.cel.visible = false; const cn = caneta(); c.add(cn); const t1 = T(42, 'não') + .3, t2 = T(42, 'nenhum');
    return (t, k, cm) => { Q.g.place(-4.05, -.3, 0, -Math.PI / 2); const a = smooth(clamp((t - T(42, 'pegou')) / .6)), b = smooth(clamp((t - t1) / .5)); Q.g.pose(soma(G.ajoelhado, { shR: [lerp(30, 85, a) - 25 * b, 10], elR: lerp(60, 20, a) + 40 * b, lean: 5 })); rosto(Q.g, null, t, 'neutro', { look: [0, -.2] });
      naMao(cn, Q.g, 'R', [0, -.04, .03]); cn.rotation.set(0, 0, Math.PI / 2); if (cn.tampa) cn.tampa.visible = t > t2; cam(cm, [[0, [-4.05, .75, -1.45]], [1, [-4.1, .68, -1.35]]], [-4.58, .38, -.8], easeIO(k)); return { tint: '#FFE8C8', vig: .5, flash: tremor(t, t2, .1) * .5 }; }; }),
  // W3 — "ele foi Deus por cinco dias, fez chover sorvete": mini flash dourado do sorvete que vira pó.
  cena(T(42, 'ele', 2), T(42, 'esvaziou'), { fov: 46 }, (c) => { const P = patioSorvete(c); const D = poOuro(c, [-6, 6, 0, 6, -4, 6], { n: 220, size: .2 }); const t0 = T(42, 'sorvete') - .2;
    return (t, k, cm) => { P.anima(t); D(t - t0); cam(cm, [[0, [-.2, 1.5, 8]], [1, [-.3, 1.7, 7.4]]], [-.4, 2.2, 0], k); return { ...OURO, exposure: lerp(1, .35, smooth(clamp((t - t0) / 1))) }; }; }),
  // W4 — "esvaziou um hospital": o corredor vazio, dourado, virando pó.
  cena(T(42, 'esvaziou'), T(42, 'viu'), { fov: 42 }, (c) => { const P = hosp(c); P.P.forEach((p) => { p.root.visible = false; }); P.sent.forEach((p) => { p.root.visible = false; }); P.mae.root.visible = P.crianca.root.visible = false; P.enf.forEach((e) => { e.root.visible = false; }); P.g.ouro(1, 1); const D = poOuro(c, [-2, 2, 0, 2.5, -6, 3], { n: 200, size: .12 });
    return (t, k, cm) => { P.g.pose(G.bracosAbertos); D(t - T(42, 'esvaziou') - .1); cam(cm, [[0, [0, 2.4, 6]], [1, [0, 2.2, 5.2]]], [0, 1, -5], k); return { ...OURO, exposure: lerp(.8, .3, smooth(k)), bloom: .35, bloomT: .8 }; }; }),
  // W5 — "viu o futuro, e nada disso ficou": o filme velho da cozinha, que se desfaz.
  cena(T(42, 'viu'), T(42, 'ficou', 2) - .3, { fov: 38 }, (c) => { const K = cozinhaNoite(c); const D = poOuro(c, [-1.5, 2, 0, 2.2, -1.5, 1.5], { n: 200, size: .08 });
    return (t, k, cm) => { D(t - T(42, 'nada')); cam(cm, [[0, [2.6, 1.6, 2.2]], [1, [2.0, 1.55, 1.9]]], [0, .9, -.6], k); return { ...FILME, exposure: lerp(1, .1, smooth(clamp((t - T(42, 'nada')) / 1.2))) }; }; }),
  // W6 — "o que ficou foi um menino de joelhos no chão da cozinha, contando até trinta": o resgate visto de cima, em luz quente; freeze; fade lento.
  cena(T(42, 'ficou', 2) - .3, T(42, 'você'), { fov: 34 }, (c) => { const R = resgate(c, { luz: 1 }); R.C.luzes.LK.intensity = 1.6; const t0 = T(42, 'trinta') + .3;
    return (t, k, cm) => { const tt = Math.min(t, t0); const cc = compr(tt * .5, 110); const p = R.ajusta(tt, cc); rosto(R.g, null, tt, 'bravo', { look: [0, -.6] }); cam(cm, [[0, [p[0], 3.4, p[2] + .5]], [1, [p[0], 2.6, p[2] + .35]]], [p[0], 0, p[2] + .3], easeIO(clamp((tt - T(42, 'ficou', 2)) / (t0 - T(42, 'ficou', 2)))));
      return { tint: '#FFE2B8', sat: 1.05, exposure: lerp(1, .0, smooth(clamp((t - t0) / 1.4))), vig: .5 }; }; }),
  // W7 — "e você, se fosse um Deus por cinco dias ... o que você faria que ficasse? Escreve aqui nos comentários": fundo escuro, a pergunta (UI).
  cena(T(42, 'você'), T(42, 'inscreve'), { fov: 34, bg: '#07070A' }, (c) => { const Q = quartoRiscos(c, { riscos: true, abajur: 1.6 }); Q.C.RT.draw(347, 347, 1); Q.cel.visible = false; Q.g.place(-3.6, -.1, 0, -Math.PI / 2 + .9);
    return (t, k, cm) => { Q.g.pose(soma(G.sentadoChao, { shL: [20, 10], elL: 60, shR: [20, 10], elR: 60 }, vivo(t, 3, .1))); rosto(Q.g, null, t, 'feliz', { look: [0, 0] }); cam(cm, [[0, [-2.3, 1.1, 1.4]], [1, [-2.5, 1.0, 1.1]]], [-3.7, .6, -.2], k); return { tint: '#FFE8C8', exposure: .55, vig: .8 }; }; }),
  // W8 — "se inscreve que o próximo pode ser a sua ideia": a mão dele aperta o botão (UI) e o brilho aparece uma última vez na ponta do dedo... e apaga.
  cena(T(42, 'inscreve'), T.fim(42) + 1.2, { fov: 30, bg: '#07070A' }, (c) => { const Q = quartoRiscos(c, { riscos: true, abajur: 1.6 }); Q.cel.visible = false; Q.g.place(-2.6, .75, 0, .2); const t0 = T(42, 'inscreve') + .6;
    return (t, k, cm) => { const a = smooth(clamp((t - T(42, 'inscreve')) / .5)); Q.g.pose(soma(vivo(t, 1, .2), { shR: [lerp(10, 90, a), 6], elR: lerp(30, 4, a) })); const br = Math.exp(-Math.pow((t - t0 - .3) / .35, 2)); Q.g.ouro(0, br); rosto(Q.g, null, t, 'rindo', { look: [0, 0] });
      const h = cabeca(Q.g, 0); cam(cm, [[0, [-2.4, 1.2, 1.62]], [1, [-2.42, 1.15, 1.55]]], h, easeIO(k)); return { tint: '#FFE8C8', exposure: .8, vig: .7, bloom: .3 + .6 * br, bloomT: .5 }; }; }),
];
