// BLOCO C — a última Fênix: o sangue dele, o Dante no cachorro-quente, a fuga no trânsito, o carro da major, a ordem de criopreservação e o pulo do carro (linhas 14 a 31).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, clamp, lerp, smooth, easeIO, sprite, P, PM, PR, seq, F, T, tela2D, orbita, move, poeira, vivoF, G,
  ENTARDECER, CARRO, NOVENTA, GELO, ss, tomba, dePe, sentado, linhasVHS, treme, ofego, andar, correr, rir, pular } from './fx_comum.js';
import * as L from './fx_lugares.js';
import * as E from './fx_elenco.js';
import * as X from './fx_pecas.js';

const PI = Math.PI;
const NOITE = { ...ENTARDECER, exposure: .98, tint: '#E8C8F0' };

// ------------------------------------------------------------------ RUA DO CACHORRO-QUENTE (entardecer)
// Rua ao longo de x. Meio-fio em z = 0 (calçada z < 0, altura .12); faixas em z = 2 e 5.5 (carros indo pra +x) e 9 e 12.5 (indo pra −x).
const MEIOFIO = { bob: -.17, hipL: [96, 10], hipR: [96, 10], knL: 104, knR: 100, lean: 10, shL: [30, 12], shR: [30, 12], elL: 80, elR: 80 };
const CORES = ['#E2443A', '#2A6AD8', '#F2C230', '#E8E8EC', '#3A3A44', '#58B26A', '#E57AA0', '#FF8A2A'];
/** Trânsito: n carros em faixas, andando sem parar (posição x em função de t). */
function transito(c, n = 8, vel = 9, faixas = [2, 5.5, 9, 12.5]) { const R = []; for (let i = 0; i < n; i++) { const s = L.sedan({ cor: CORES[i % CORES.length], farol: 1.2 }); const fx = i % faixas.length; const z = faixas[fx]; const dir = z < 7 ? 1 : -1;
    s.g.rotation.y = dir * PI / 2; c.add(s.g); R.push({ s, z, dir, x0: -40 + i * 11 + (i % 2) * 5, v: vel * (.8 + (i % 3) * .15) }); }
  return { R, upd(t, skip = []) { R.forEach((r, i) => { if (skip.includes(i)) return; const x = ((r.x0 + r.dir * r.v * t) % 80 + 80) % 80 - 40; r.s.g.position.set(x, 0, r.z); r.s.rodas.forEach((w) => { w.rotation.x = t * r.v / .32; }); }); } };
}
/** Cena na rua. fn(Q) → U. Q.S (rua), Q.gu (Guilherme de jaleco), Q.tr (trânsito, se o.carros). */
function rua(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 38, bg: '#2A1A3A' }, (c) => { const S = L.ruaEntardecer(c); const gu = ator(c, E.GUI_LAB, o.gx ?? .4, o.gz ?? -.5, o.gry ?? 0); const tr = o.carros ? transito(c, o.carros, o.vel, o.faixas) : null;
    const Q = { S, gu, c, tr }; const U = fn(Q); return (t, k, cm, u) => { if (tr) tr.upd(t, Q.skip || []); return { ...(o.noite ? NOITE : ENTARDECER), ...(U(t, k, cm, u) || {}) }; }; });
}
/** Guilherme sentado no meio-fio comendo. */
function noMeioFio(gu, t, extra = {}) { gu.noChao = true; gu.place(.4, .12, -.12, 0); gu.pose(soma(MEIOFIO, vivoS(t, 3, 1), extra)); }
/** Capacete fechado do Dante (preto, viseira escura). */
function capaceteDante(k) { const g = new THREE.Group(); g.position.set(0, .3, 0); k.headG.add(g); g.add(new THREE.Mesh(new THREE.SphereGeometry(.43, 22, 14), new THREE.MeshToonMaterial({ color: '#141418' })));
  const v = new THREE.Mesh(new THREE.SphereGeometry(.44, 20, 8, PI * .25, PI * .5, PI * .38, PI * .2), new THREE.MeshStandardMaterial({ color: '#0A0A10', metalness: .9, roughness: .1 })); g.add(v); return g; }
/** Moto preta do Dante (farol forte). */
function motoDante(c) { const m = L.motoEntrega('#141418'); c.add(m.g); const s = sprite('#FFFFFF', 1.4, 0); s.position.set(0, .86, .8); m.g.add(s); m.flare = s; return m; }

export const RUA_C = seq([
  // "só que o Guilherme não era só um entregador que não morria mais": ele andando de jaleco na calçada ao entardecer, olhando as mãos
  [T(14, 0) - .05, (a, b) => rua(a, b, (Q) => (t, k, cm, u) => { Q.gu.root.position.set(-6 + u * 1.2, .12, -2); Q.gu.root.rotation.y = PI / 2; Q.gu.pose(soma(andar(t, { f: 1.7 }), { shR: [60, -10], elR: 90 })); rosto(Q.gu, null, t, 'preocupado', { look: [.3, -.4] });
    const g = Q.gu.root.position; move(cm, [g.x + 2.6, 1.5, g.z + 3], [g.x + 1.6, 1.4, g.z + 2.2], [g.x, 1.2, g.z], [g.x, 1.25, g.z], k, { treme: .004, t }); return {}; }, { carros: 6 })],
  // "os doze frascos tinham estourado no asfalto": flash dos frascos explodindo
  [F(14, 'os doze frascos'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#0A0418'; x.fillRect(0, 0, w, h); const e = clamp(k * 1.4);
    for (let i = 0; i < 12; i++) { const cx = w * (.12 + (i % 6) * .152), cy = h * (i < 6 ? .36 : .7); const br = clamp(e * 2.2 - i * .1); x.save(); x.translate(cx, cy);
      if (br < 1) { x.fillStyle = 'rgba(232,244,255,.4)'; x.fillRect(-26, -70, 52, 120); x.fillStyle = '#FF9A10'; x.shadowColor = '#FFB020'; x.shadowBlur = 25; x.fillRect(-20, -30, 40, 74); x.fillStyle = '#C8CCD4'; x.fillRect(-28, -84, 56, 16); }
      else { const r = (br - 1) * 0 + (e * 2.2 - i * .1 - 1) * 140; x.shadowColor = '#FFB020'; x.shadowBlur = 40; for (let j = 0; j < 14; j++) { const an = j * .45 + i; x.fillStyle = j % 3 ? '#FFB020' : '#E8F8FF'; x.beginPath(); x.arc(Math.cos(an) * r, Math.sin(an) * r * .8, 7 - j % 3 * 2, 0, 7); x.fill(); } }
      x.restore(); } x.shadowBlur = 0; }, { zoom: .1, fx: (t, k) => ({ bloom: .6, bloomT: .6, exposure: 1 + Math.max(0, Math.sin(k * 30)) * .15 }) })],
  // "o único lugar do planeta onde ainda existia Fênix funcionando era o sangue dele": raio-X do corpo com veias âmbar pulsando
  [F(14, 'e o unico'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#04101C'; x.fillRect(0, 0, w, h); const cx = w / 2, cy = h * .52; const pul = .6 + .4 * Math.sin(t * 6);
    x.strokeStyle = 'rgba(160,220,255,.5)'; x.lineWidth = 6; x.fillStyle = 'rgba(120,200,255,.12)'; x.beginPath(); x.arc(cx, cy - 210, 70, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.roundRect(cx - 80, cy - 130, 160, 220, 30); x.fill(); x.stroke();
    for (const s of [-1, 1]) { x.beginPath(); x.roundRect(cx + s * 95 - 22, cy - 120, 44, 200, 20); x.fill(); x.stroke(); x.beginPath(); x.roundRect(cx + s * 40 - 26, cy + 95, 52, 200, 20); x.fill(); x.stroke(); }
    const sang = clamp((t - F(14, 'o sangue')) / .8); x.shadowColor = '#FFB020'; x.shadowBlur = 25 * pul; x.strokeStyle = `rgba(255,170,30,${.35 + sang * .65 * pul})`; x.lineWidth = 5; x.lineCap = 'round';
    const veia = (pts) => { x.beginPath(); x.moveTo(cx + pts[0][0], cy + pts[0][1]); pts.slice(1).forEach((p) => x.lineTo(cx + p[0], cy + p[1])); x.stroke(); };
    veia([[0, -150], [0, 80]]); for (const s of [-1, 1]) { veia([[0, -110], [s * 60, -100], [s * 95, -40], [s * 95, 70]]); veia([[0, 80], [s * 40, 130], [s * 40, 280]]); veia([[0, -150], [s * 30, -200], [s * 10, -250]]); }
    x.fillStyle = '#FFC040'; x.beginPath(); x.arc(cx - 12, cy - 70, 22 * (1 + .25 * pul), 0, 7); x.fill(); x.shadowBlur = 0;
    x.fillStyle = '#9CE8FF'; x.font = '700 30px "IBM Plex Mono"'; x.textAlign = 'left'; x.fillText('AMOSTRA ÚNICA', cx + 190, cy - 40); x.fillText('FÊNIX ATIVA: 100%', cx + 190, cy); }, { zoom: .12, fx: { bloom: .5, bloomT: .65 } })],
  // "o governo queria esse sangue... e o Dante Vaz queria esse sangue pra fabricar mais": tela dividida
  [F(14, 'o governo'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { const d = F(14, 'e o dante') ; const md = ss(t, d, .5);
    const mid = w * lerp(.5, .38, md); x.fillStyle = '#081830'; x.fillRect(0, 0, mid, h); x.fillStyle = '#1A1E26'; x.fillRect(mid, 0, w - mid, h);
    // esquerda: sala de crise (mesa, telão vermelho, silhuetas)
    x.fillStyle = '#2A0A12'; x.fillRect(mid * .15, h * .15, mid * .7, h * .3); x.fillStyle = '#FF2A3A'; x.font = `900 ${Math.min(48, mid * .09)}px Inter`; x.textAlign = 'center'; x.fillText('AMOSTRA: G.', mid / 2, h * .32);
    x.fillStyle = '#0A1426'; x.fillRect(mid * .08, h * .68, mid * .84, h * .1); for (let i = 0; i < 5; i++) { x.fillStyle = '#04060C'; const px = mid * (.18 + i * .16); x.beginPath(); x.arc(px, h * .56, 30, 0, 7); x.fill(); x.fillRect(px - 34, h * .6, 68, h * .1); }
    x.fillStyle = '#B8D0FF'; x.font = '800 30px Inter'; x.fillText('GOVERNO', mid / 2, h * .9);
    // direita: vulto de jaqueta cinza + frascos se multiplicando
    const rx = mid + (w - mid) / 2; x.fillStyle = '#05060A'; x.beginPath(); x.arc(rx, h * .35, 62, 0, 7); x.fill(); x.fillStyle = '#4A4E58'; x.beginPath(); x.moveTo(rx - 110, h); x.lineTo(rx - 90, h * .48); x.lineTo(rx + 90, h * .48); x.lineTo(rx + 110, h); x.fill();
    const nf = Math.floor(clamp((t - F(14, 'pra fabricar')) / .9) * 10); for (let i = 0; i < nf; i++) { const fx = rx - 220 + (i % 5) * 110, fy = h * (i < 5 ? .66 : .82); x.fillStyle = '#FF9A10'; x.shadowColor = '#FFB020'; x.shadowBlur = 18; x.fillRect(fx - 14, fy - 30, 28, 52); x.shadowBlur = 0; x.fillStyle = '#C8CCD4'; x.fillRect(fx - 18, fy - 40, 36, 10); }
    x.fillStyle = '#FF7A6A'; x.font = '800 30px Inter'; x.fillText('DANTE VAZ', rx, h * .93); x.fillStyle = '#FFE14A'; x.fillRect(mid - 4, 0, 8, h); }, { zoom: .06, fx: { bloom: .35 } })],
  // "o Dante chegou primeiro": o farol de uma moto preta vindo pela avenida
  [F(14, 'o dante chegou'), (a, b) => rua(a, b, (Q) => { const m = motoDante(Q.c); const da = ator(Q.c, E.DANTE, 0, 0, 0); da.noChao = true; m.g.add(da.root); da.root.position.set(0, .22, .12); capaceteDante(da); if (da.sombra) da.sombra.visible = false; Q.gu.root.visible = false;
    return (t, k, cm, u) => { m.g.position.set(30 - u * 13, 0, 2); m.g.rotation.y = -PI / 2; m.roda(u * 13); da.pose({ bob: 0, lean: 22, hipL: [72, 12], hipR: [72, 12], knL: 78, knR: 78, shL: [58, -6], shR: [58, -6], elL: 28, elR: 28 }); m.flare.material.opacity = .9;
      move(cm, [-6, .6, 4.5], [-5.5, .7, 4.2], [m.g.position.x, .9, 2], [m.g.position.x, .9, 2], k); return { exposure: .95 }; }; }, { carros: 0 })],
  // "às sete da noite, o Guilherme tava sentado no meio-fio": céu roxo e laranja, a barraca acesa, ele no meio-fio
  [F(14, 'as sete'), (a, b) => rua(a, b, (Q) => { const ch = [X.cachorroQuente(), X.cachorroQuente()]; const pr = [X.naMaoDe(Q.c, Q.gu, ch[0], 'L', [0, -.06, .05], [0, PI / 2, 0]), X.naMaoDe(Q.c, Q.gu, ch[1], 'R', [0, -.06, .05], [0, PI / 2, 0])];
    return (t, k, cm, u) => { noMeioFio(Q.gu, t, { shL: [50, 14], elL: 100 + Math.max(0, Math.sin(t * 2.4)) * 30, shR: [44, 10], elR: 90 }); rosto(Q.gu, null, t, 'feliz', { mouth: { open: Math.abs(Math.sin(t * 7)) * .4 } }); pr.forEach((f) => f());
      move(cm, [-3, 6, 9], [-.6, 1.6, 4.2], [-1, 1, -1], [.2, .9, -.2], k, { ease: true }); return {}; }; }, { carros: 6 })],
  // "comendo o terceiro cachorro-quente do dia": um em cada mão, a barra de energia subindo (na tela)
  [F(14, 'comendo'), (a, b) => rua(a, b, (Q) => { const ch = [X.cachorroQuente(), X.cachorroQuente()]; const pr = [X.naMaoDe(Q.c, Q.gu, ch[0], 'L', [0, -.06, .05], [0, PI / 2, 0]), X.naMaoDe(Q.c, Q.gu, ch[1], 'R', [0, -.06, .05], [0, PI / 2, 0])];
    return (t, k, cm, u) => { const mord = Math.floor(t * 1.6) % 2; noMeioFio(Q.gu, t, { shL: [mord ? 80 : 40, 14], elL: mord ? 130 : 90, shR: [mord ? 40 : 80, 10], elR: mord ? 90 : 130, headY: mord ? -10 : 10 });
      rosto(Q.gu, null, t, 'feliz', { mouth: { open: Math.abs(Math.sin(t * 9)) * .5, smile: .6 } }); pr.forEach((f) => f()); const h = P(Q.gu, 0, -.1, 0);
      move(cm, [h[0] + .9, h[1] + .1, h[2] + 1.6], [h[0] + .5, h[1], h[2] + 1.2], h, h, k, { treme: .004, t }); return {}; }; }, { carros: 6 })],
  // "quando uma moto parou do lado dele": moto preta com o farol cegando
  [F(14, 'quando uma moto'), (a, b) => rua(a, b, (Q) => { const m = motoDante(Q.c); const da = ator(Q.c, E.DANTE, 0, 0, 0); da.noChao = true; m.g.add(da.root); da.root.position.set(0, .22, .12); capaceteDante(da); if (da.sombra) da.sombra.visible = false; const ch = X.cachorroQuente(); const pr = X.naMaoDe(Q.c, Q.gu, ch, 'R', [0, -.06, .05], [0, PI / 2, 0]);
    return (t, k, cm, u) => { const e = easeIO(clamp(u / 1.3)); m.g.position.set(lerp(12, 1.9, e), 0, lerp(2.4, 1.3, e)); m.g.rotation.y = -PI / 2 - e * .3; m.roda(e * 11); da.pose({ bob: 0, lean: 22 - e * 14, hipL: [72, 12], hipR: [72, 12], knL: 78, knR: 78, shL: [58, -6], shR: [58, -6], elL: 28, elR: 28 }); m.flare.material.opacity = 1;
      noMeioFio(Q.gu, t, { shR: [60, 10], elR: 110, shL: [70, -30], elL: 120, headY: -50 + 10 * e }); rosto(Q.gu, null, t, 'surpreso', { look: [-.6, 0], blink: e > .6 ? .6 : 0 }); pr();
      move(cm, [-1.2, 1, 1.4], [-.9, 1, 1.2], [2, .9, 1.4], [1.9, .9, 1.3], k, { treme: .006, t }); return { bloom: .9, bloomT: .55 }; }; }, { carros: 4 })],
  // "e o homem de jaqueta cinza do vídeo tirou o capacete": câmera lenta, o rosto jovem demais
  [F(14, 'e o homem'), (a, b) => rua(a, b, (Q) => { const m = motoDante(Q.c); m.flare.visible = false; const da = ator(Q.c, E.DANTE, 0, 0, 0); da.noChao = true; m.g.add(da.root); da.root.position.set(0, .22, .12); const cap = capaceteDante(da); if (da.sombra) da.sombra.visible = false; Q.gu.root.visible = false;
    const t0 = F(14, 'tirou'); return (t, k, cm, u) => { m.g.position.set(1.9, 0, 1.3); m.g.rotation.y = -PI / 2 - .3; const s = clamp((t - t0) / 1.4); const e = easeIO(s);
      da.pose(soma({ bob: 0, lean: 4, hipL: [72, 12], hipR: [72, 12], knL: 78, knR: 78, shL: [150 - e * 20, 10], shR: [150 - e * 20, 10], elL: 60, elR: 60, headX: -4 }, vivoS(t, 9, .3))); cap.position.y = .3 + e * .55; cap.position.z = e * .15; cap.rotation.x = -e * .4; cap.visible = e < .99;
      rosto(da, null, t, 'neutro', { look: [-.4, 0] }); const h = P(da, 0, 0, 0); move(cm, [h[0] - 1.6, h[1] + .1, h[2] + .5], [h[0] - 1.2, h[1] + .05, h[2] + .25], h, h, k); return { bloom: .5, bloomT: .72 }; }; }, { carros: 4 })],
  // "de perto, ele tinha uma cicatriz em cada dedo da mão": close na mão com cicatrizes brancas
  [F(14, 'de perto'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6A2A6A'); g.addColorStop(1, '#2A1430'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.save(); x.translate(w / 2, h * .62); x.rotate(-.06 + Math.sin(t * .8) * .02); x.fillStyle = '#D8A684'; x.strokeStyle = '#8A5A40'; x.lineWidth = 6; x.beginPath(); x.roundRect(-190, -40, 380, 300, 60); x.fill(); x.stroke();
    for (let i = 0; i < 4; i++) { x.beginPath(); x.roundRect(-180 + i * 95, -300 - (i === 1 || i === 2 ? 30 : 0), 80, 300, 40); x.fill(); x.stroke(); } x.beginPath(); x.save(); x.translate(200, 40); x.rotate(-.7); x.roundRect(-40, -200, 80, 220, 40); x.fill(); x.stroke(); x.restore();
    const n = Math.floor(clamp((t - F(14, 'cicatriz')) / 1.2) * 5); x.strokeStyle = '#FFF6EE'; x.lineWidth = 5; x.shadowColor = '#FFFFFF'; x.shadowBlur = 10; for (let i = 0; i < Math.min(4, n); i++) { const fx = -140 + i * 95, fy = -200 - (i === 1 || i === 2 ? 30 : 0); x.beginPath(); x.moveTo(fx - 24, fy - 10); x.lineTo(fx + 24, fy + 14); x.stroke(); x.beginPath(); x.moveTo(fx - 20, fy + 70); x.lineTo(fx + 20, fy + 60); x.stroke(); }
    if (n >= 5) { x.beginPath(); x.moveTo(160, -40); x.lineTo(220, -10); x.stroke(); } x.restore(); x.shadowBlur = 0; }, { zoom: .1, fx: { bloom: .3 } })],
  // "e nenhuma ruga no rosto": close no rosto liso e nos olhos frios
  [F(14, 'e nenhuma'), (a, b) => rua(a, b, (Q) => { const da = ator(Q.c, E.DANTE, 1.6, .9, -PI / 2 - .3); Q.gu.root.visible = false; return (t, k, cm, u) => { da.pose(soma({ headX: -4 }, vivoS(t, 9, .3))); rosto(da, null, t, 'neutro', { look: [0, 0], blink: 0 });
    const h = P(da, 0, 0, 0); move(cm, [h[0] - 1.1, h[1] + .05, h[2] - .1], [h[0] - .75, h[1], h[2] - .05], h, h, k); return { sat: 1.1, vig: .8 }; }; })],
], T(15, 0) - .05);

// ------------------------------------------------------------------ DIÁLOGO NO MEIO-FIO
/** O Dante agachado do lado do Guilherme no meio-fio. fn(Q) → U. Q.da, Q.ch (cachorro na mão do Guilherme). */
function papo(a, b, fn, o = {}) {
  return rua(a, b, (Q) => { const da = ator(Q.c, E.DANTE, 1.7, -.15, -PI / 2 + .45); da.noChao = true; Q.da = da; const m = motoDante(Q.c); m.flare.visible = false; m.g.position.set(3.4, 0, 1.3); m.g.rotation.y = -PI / 2 - .3;
    const ch = X.cachorroQuente(); Q.ch = ch; Q.prc = X.naMaoDe(Q.c, Q.gu, ch, 'R', [0, -.06, .05], [0, PI / 2, 0]); const U = fn(Q);
    return (t, k, cm, u) => { da.place(1.7, -.15, .12, -PI / 2 + .45); Q.prc(); return U(t, k, cm, u); }; }, { carros: 6, faixas: [5.5, 9, 12.5], ...o });
}
const AGACHA = { bob: -.3, hipL: [100, 10], hipR: [70, 10], knL: 120, knR: 100, lean: 22, shL: [30, 10], shR: [30, 10], elL: 60, elR: 60 };

function mixP(a, b, u) { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const va = a[key] ?? (Array.isArray(b[key]) ? [0, 0] : 0), vb = b[key] ?? (Array.isArray(a[key]) ? [0, 0] : 0); o[key] = Array.isArray(va) ? va.map((v, i) => lerp(v, vb[i], u)) : lerp(va, vb, u); } return o; }
// flash VHS de 1990 por cima do papo: um plano rápido no meio da fala do Dante
const FLASH90 = [F(17, 'trinta e seis'), (a, b) => cena(a, b, { fov: 40, bg: '#1A1008' }, (c) => { const S = L.galpao90(c, { dia: false, fogo: true }); const da = ator(c, E.DANTE_90, 0, 1.2, PI); da.noChao = true; da.root.rotation.set(-PI / 2, 0, 0); da.root.position.set(0, .98, .85);
  return (t, k, cm, u) => { S.upd && S.upd(t); da.pose({}); rosto(da, null, t, 'medo', { look: [0, 0] }); move(cm, [1.6, 2.1, 2.6], [1.2, 1.9, 2.2], [0, 1, .5], [0, 1, .5], k, { treme: .01, t }); return { ...NOVENTA, old: .8 }; }; })];

export const PAPO_C = seq([
  // DANTE: "Você tá com uma coisa que é minha, garoto, tá correndo no seu braço": agachando calmo, aponta o braço dele
  [T(15, 0) - .05, (a, b) => papo(a, b, (Q) => (t, k, cm, u) => { const ag = easeIO(clamp(u / .8)); fala(Q.da, 'da', t, 'neutro', soma(mixP({ bob: 0 }, AGACHA, ag), { shR: [30 + ag * 50 * ss(u, 1.6, .4), -20], elR: 40 }), .6, { look: [-.5, -.1] });
    noMeioFio(Q.gu, t, { shR: [50, 10], elR: 100, headY: 30 }); rosto(Q.gu, null, t, 'desconfiado', { look: [.7, .1], mouth: { open: Math.abs(Math.sin(t * 5)) * .25 } });
    move(cm, [1.3, 1.05, 3.1], [1.05, 1.0, 2.6], [1.05, .75, -.1], [1.0, .78, -.1], k, { treme: .003, t }); return {}; })],
  // GUILHERME: "Moço, eu só pedi um cachorro-quente": boca cheia, mostrando o cachorro-quente
  [T(16, 0) - .05, (a, b) => papo(a, b, (Q) => (t, k, cm, u) => { Q.da.pose(soma(AGACHA, vivoS(t, 9, .4))); rosto(Q.da, null, t, 'neutro', { look: [-.5, 0] });
    noMeioFio(Q.gu, t, { shR: [90 + Math.sin(t * 6) * 8, -20], elR: 70, headY: 30, headZ: Math.sin(t * 4) * 6 }); rosto(Q.gu, 'gu', t, 'preocupado', { look: [.7, 0] });
    const h = P(Q.gu, 0, 0, 0); move(cm, [h[0] + .2, h[1] + .1, h[2] + 1.7], [h[0] + .1, h[1] + .05, h[2] + 1.3], h, h, k, { treme: .004, t }); return {}; })],
  // DANTE: "Eu passei trinta e seis anos sendo caçado...": close no Dante; flash VHS do galpão de 1990; "não adianta correr" — abre a jaqueta, brilho da faca
  [T(17, 0) - .05, (a, b) => papo(a, b, (Q) => { const fa = X.faca(); Q.c.add(fa); const pf = X.naMaoDe(Q.c, Q.da, fa, 'R', [0, -.04, .04], [PI / 2, 0, 0]); return (t, k, cm, u) => { const ab = ss(t, F(17, 'nao adianta'), .4);
    fala(Q.da, 'da', t, ab > 0 ? 'bravo' : 'neutro', soma(AGACHA, { shR: [30 + ab * 30, -10 - ab * 30], elR: 60 + ab * 40, shL: [30 + ab * 40, 30], elL: 80 }), .5 * (1 - ab), { look: [-.4, 0] }); fa.visible = ab > .3; pf(); fa.brilho.material.opacity = ab * (.5 + .5 * Math.sin(t * 9));
    noMeioFio(Q.gu, t, { shR: [50, 10], elR: 100, headY: 30 }); rosto(Q.gu, null, t, ab > 0 ? 'medo' : 'preocupado', { look: [.7, 0] });
    const h = P(Q.da, 0, 0, 0); move(cm, [h[0] - .55, h[1] + .05, h[2] + 1.5], [h[0] - .45, h[1], h[2] + 1.1], h, [h[0], h[1] - .15 * ab, h[2]], k, { treme: .003, t }); return {}; }; })],
  FLASH90,
  [F(17, 'por causa'), (a, b) => papo(a, b, (Q) => { const fa = X.faca(); Q.c.add(fa); const pf = X.naMaoDe(Q.c, Q.da, fa, 'R', [0, -.04, .04], [PI / 2, 0, 0]); return (t, k, cm, u) => { const ab = ss(t, F(17, 'nao adianta'), .4);
    fala(Q.da, 'da', t, ab > 0 ? 'bravo' : 'neutro', soma(AGACHA, { shR: [30 + ab * 30, -10 - ab * 30], elR: 60 + ab * 40, shL: [30 + ab * 40, 30], elL: 80 }), .5 * (1 - ab), { look: [-.4, 0] }); fa.visible = ab > .3; pf(); fa.brilho.material.opacity = ab * (.5 + .5 * Math.sin(t * 9));
    noMeioFio(Q.gu, t, { shR: [50, 10], elR: 100, headY: 30 }); rosto(Q.gu, null, t, ab > 0 ? 'medo' : 'preocupado', { look: [.7, 0] });
    const h = P(Q.da, 0, 0, 0); move(cm, [h[0] - .55, h[1] + .05, h[2] + 1.5], [h[0] - .45, h[1], h[2] + 1.1], h, [h[0], h[1] - .15 * ab, h[2]], k, { treme: .003, t }); return {}; }; })],
], T(18, 0) - .05);


// ------------------------------------------------------------------ A FUGA NO TRÂNSITO
export const FUGA_C = seq([
  // "E aí o Dante puxou uma faca": a lâmina refletindo neon
  [T(18, 0) - .05, (a, b) => tela2D(a, b, (x, w, h, t, k) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2A0A3A'); g.addColorStop(1, '#0A0A1A'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.save(); x.translate(w * .55, h * .55); x.rotate(-.5 + k * .15); x.fillStyle = '#1A1A1E'; x.beginPath(); x.roundRect(-60, 20, 120, 220, 20); x.fill(); x.fillStyle = '#5A5E66'; x.fillRect(-80, 0, 160, 26);
    const lg = x.createLinearGradient(-50, -380, 50, 0); lg.addColorStop(0, '#E8EEF4'); lg.addColorStop(.5, '#FF2AD0'); lg.addColorStop(.55, '#FFFFFF'); lg.addColorStop(.6, '#2AE8FF'); lg.addColorStop(1, '#C8D0D8'); x.fillStyle = lg; x.beginPath(); x.moveTo(-46, 0); x.lineTo(46, 0); x.lineTo(30, -330); x.lineTo(-46, -400); x.fill();
    const sp = (k * 1.6) % 1; x.fillStyle = 'rgba(255,255,255,.9)'; x.shadowColor = '#FFFFFF'; x.shadowBlur = 30; x.beginPath(); x.arc(0, -40 - sp * 300, 10, 0, 7); x.fill(); x.restore(); x.shadowBlur = 0; }, { zoom: .12, fx: { bloom: .55, bloomT: .6 } })],
  // "e o Guilherme fez a coisa que o corpo dele mandou, correu": o cachorro-quente voando em câmera lenta
  [F(18, 'e o guilherme'), (a, b) => rua(a, b, (Q) => { const ch = X.cachorroQuente(); Q.c.add(ch); const pc = X.naMaoDe(Q.c, Q.gu, ch, 'R', [0, -.06, .05], [0, PI / 2, 0]); const da = ator(Q.c, E.DANTE, 1.7, -.15, -PI / 2 + .45); const t1 = F(18, 'correu');
    return (t, k, cm, u) => { const s = t - t1; da.pose(soma(AGACHA, vivoS(t, 9, .3))); da.place(1.7, -.15, .12, -PI / 2 + .45); rosto(da, null, t, 'bravo', { look: [-.5, 0] });
      if (s < 0) { noMeioFio(Q.gu, t, { shR: [50, 10], elR: 100, headY: 30 }); rosto(Q.gu, null, t, 'medo', { look: [.7, 0], mouth: { open: .5, round: .8 } }); pc(); }
      else { const e = s * .35; Q.gu.noChao = false; dePe(Q.gu); Q.gu.place(.4 - e * 6, .12, -.1 + e * 3, -PI / 2 - .5); Q.gu.pose(correr(t * .35, 2.9)); rosto(Q.gu, null, t, 'medo', { mouth: { open: .7, round: .8 } });
        ch.position.set(.6 - s * .2, 1.0 + s * .9 - s * s * .35, .2 + s * .3); ch.rotation.set(s * 3, s * 2, s); }
      move(cm, [-1.6, .9, 1.4], [-1.4, .95, 1.3], [.8, .9, 0], [.3, 1.1, .4], k); return { bloom: .4 }; }; }, { carros: 6, faixas: [5.5, 9, 12.5] })],
  // "atravessou a avenida no meio do trânsito": carros com faróis passando colados, ele pulando entre eles
  [F(18, 'atravessou'), (a, b) => rua(a, b, (Q) => (t, k, cm, u) => { const z = -.2 + u * 6.2; const pul = Math.max(0, Math.sin(u * 5)) ; Q.gu.place(-3 + u * .6, z, pul * .25, 0); Q.gu.pose(soma(correr(t, 3.1), { shL: [120, 30], shR: [120, 30] })); rosto(Q.gu, null, t, 'medo', { mouth: { open: .6, round: .7 } });
    move(cm, [-7, 1.3, 3], [-6.4, 1.2, 6], [-3, 1, z], [-2.6, 1, z + .5], k, { treme: .012, t }); return { blur: .1 }; }, { carros: 8, vel: 13, gx: -3, gz: 0, faixas: [5.5, 9, 12.5, 2] })],
  // "levou uma batida de carro de lado, rolou no capô": impacto cômico em câmera lenta com faíscas âmbar
  [F(18, 'levou uma'), (a, b) => rua(a, b, (Q) => { const car = L.sedan({ cor: '#2A6AD8', farol: 1.2 }); car.g.rotation.y = PI / 2; Q.c.add(car.g); const rg = X.regen(Q.c, { seed: 13, raio: .14 }); return (t, k, cm, u) => { const s = u * .45;
    car.g.position.set(-6 + s * 9, 0, 5.5); car.rodas.forEach((w) => { w.rotation.x = s * 30; }); const hit = clamp((s - .55) / .5); const gx = -1.2 + hit * 1.6, gy = hit > 0 ? 1.1 + Math.sin(hit * PI) * .5 : 0; Q.gu.noChao = true;
    Q.gu.root.rotation.order = 'YXZ'; Q.gu.root.rotation.set(0, PI, hit * PI * 2); Q.gu.root.position.set(gx, gy, 5.5); Q.gu.pose(hit > 0 ? { shL: [150, 50], shR: [150, 50], hipL: [30, 30], hipR: [10, 30], knL: 50, knR: 30 } : correr(t * .45, 3));
    rosto(Q.gu, null, t, 'medo', { mouth: { open: .8, round: .7 } }); rg([gx, gy + .7, 5.5], (s - .55) * 1.4, .4); move(cm, [1.6, 1.2, 9.5], [1.2, 1.3, 9.2], [-1.4, .9, 5.5], [-.4, 1.2, 5.5], k); return { bloom: .45 }; }; }, { carros: 0 })],
  // "levantou com o ombro deslocado": o ombro torto, cartoon
  [F(18, 'levantou'), (a, b) => rua(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(.6, 7.8, 0, -.3); const tor = 1 - ss(t, F(18, 'e o ombro'), .2); Q.gu.pose(soma(vivoF(t, 2), { shR: [-30 * tor, 70 * tor], elR: 10, tilt: 12 * tor, headZ: 10 * tor })); Q.gu.hands.R.parent.position && 0;
    rosto(Q.gu, null, t, 'preocupado', { look: [.5, -.3] }); const h = P(Q.gu, 0, -.35, 0); move(cm, [h[0] + .7, h[1] + .1, h[2] + 2.6], [h[0] + .5, h[1], h[2] + 2.2], h, h, k, { treme: .004, t }); return {}; }, { carros: 6, gx: .6, gz: 7.8, faixas: [2, 12.5] })],
  // "e o ombro voltou pro lugar sozinho com um estalo, enquanto ele corria": CRACK + faíscas; careta e depois "opa, beleza", sem parar de correr
  [F(18, 'e o ombro'), (a, b) => rua(a, b, (Q) => { const rg = X.regen(Q.c, { seed: 14, raio: .14 }); const t0 = F(18, 'estalo'); return (t, k, cm, u) => { const x = .6 + u * 3.2; Q.gu.place(x, 8.2, 0, PI / 2); Q.gu.pose(correr(t, 2.9)); const s = t - t0;
    rosto(Q.gu, null, t, s < .4 ? 'bravo' : 'feliz', { mouth: s < .4 ? { open: .5, smile: -.4 } : { open: .2, smile: .8 } }); rg(P(Q.gu, .24, -.42, 0), s, .5); const h = P(Q.gu, 0, -.2, 0);
    move(cm, [x + 2.2, 1.4, 10.4], [x + 1.8, 1.4, 10.2], h, h, k, { treme: Math.abs(s) < .15 ? .03 : .006, t }); return {}; }; }, { carros: 4, gx: .6, gz: 8.2 })],
], T(19, 0) - .05);

// ------------------------------------------------------------------ "NARRADOR, ME AJUDA" + A VIATURA DESCARACTERIZADA
/** Ele correndo na calçada do outro lado (z ≈ 16), câmera acompanhando. */
const corre = (Q, t, u, x0 = -8, v = 3) => { const x = x0 + u * v; Q.gu.place(x, -2.2, .12, PI / 2); Q.gu.pose(correr(t, 2.8)); return x; };
export const AJUDA_C = seq([
  // GUILHERME: "Narrador, me ajuda, pra onde eu vou?": correndo e olhando pra cima (a caixa voando do lado na tela)
  [T(19, 0) - .05, (a, b) => rua(a, b, (Q) => (t, k, cm, u) => { const x = corre(Q, t, u, -13); Q.gu.pose(soma(correr(t, 2.8), { headX: -18, headY: -20 })); rosto(Q.gu, 'gu', t, 'medo', { look: [-.3, .7] });
    move(cm, [x + 2.6, 1.3, 1.0], [x + 2.2, 1.3, .6], [x, 1.3, -2.2], [x, 1.35, -2.2], k, { treme: .008, t }); return {}; }, { carros: 8, noite: true })],
  // NARRADOR: "Eu não posso te ajudar, eu só conto o que acontece": correndo, ofegante
  [T(20, 0) - .05, (a, b) => rua(a, b, (Q) => (t, k, cm, u) => { const x = corre(Q, t, u, -2); rosto(Q.gu, null, t, 'preocupado', { look: [-.2, .5] });
    orbita(cm, [x, 1.1, -2.2], [3.2, 2.8], [.15, .2], 40, 75, k); return {}; }, { carros: 8, noite: true })],
  // "tipo agora, que uma viatura descaracterizada tá virando a esquina à sua direita": o sedan escuro virando, os faróis
  [F(20, 'tipo agora'), (a, b) => rua(a, b, (Q) => { const car = L.sedan({ cor: '#14161E', farol: 2, placa: 'PQR 7G21' }); Q.c.add(car.g); const fl = [sprite('#FFF6D8', .7, 0), sprite('#FFF6D8', .7, 0)]; fl.forEach((s, i) => { s.position.set(i ? -.6 : .6, .72, 2.35); car.g.add(s); });
    return (t, k, cm, u) => { const e = easeIO(clamp(u / 3)); const xx = corre(Q, t, 0, 2, 0); car.g.position.set(lerp(40, 14, e), 0, lerp(5.5, 2.2, e)); car.g.rotation.y = -PI / 2 - Math.sin(e * PI) * .15; fl.forEach((s) => { s.material.opacity = .8; });
      const x = corre(Q, t, u, 2, 1.2); rosto(Q.gu, null, t, 'surpreso', { look: [.6, 0] }); move(cm, [x - 2.5, 1.5, -3.4], [x - 2, 1.4, -3.2], [x + 8, 1, 1.5], [x + 6, 1, 1.5], k, { treme: .006, t }); return { bloom: .65 }; }; }, { carros: 0, noite: true })],
  // "com uma major do Gabinete de Segurança Institucional dentro": pelo para-brisa, a silhueta dela dirigindo
  [F(20, 'com uma major'), (a, b) => carro(a, b, (Q) => (t, k, cm, u) => { Q.ra.pose(soma(DIRIGE, vivoS(t, 5, .3))); rosto(Q.ra, null, t, 'neutro', { look: [0, 0] }); Q.gu.root.visible = false;
    move(cm, [.6, 1.25, 2.6], [.5, 1.2, 2.2], [.42, 1.15, 0], [.42, 1.15, 0], k); return { exposure: .9 }; }, { v: 8 })],
  // GUILHERME: "Valeu": joinha pra caixa
  [T(21, 0) - .05, (a, b) => rua(a, b, (Q) => (t, k, cm, u) => { Q.gu.place(4, -2.2, .12, 0); Q.gu.pose(soma(vivoF(t, 2), ofego(t), { shR: [150, -10], elR: 20 })); rosto(Q.gu, 'gu', t, 'feliz', { look: [0, .5] });
    const h = P(Q.gu, 0, -.1, 0); move(cm, [h[0] + .3, h[1] - .1, h[2] + 2.2], [h[0] + .2, h[1], h[2] + 1.8], h, h, k); return {}; }, { carros: 6, noite: true })],
  // NARRADOR: "Isso não foi ajuda": o carro freando do lado dele
  [T(22, 0) - .05, (a, b) => rua(a, b, (Q) => { const car = L.sedan({ cor: '#14161E', farol: 2 }); car.g.rotation.y = -PI / 2; Q.c.add(car.g); const da = ator(Q.c, E.DANTE, -14, -2.2, PI / 2); const t1 = F(22, 'uma mao');
    return (t, k, cm, u) => { const e = easeIO(clamp(u / 1.3)); car.g.position.set(lerp(18, 5.4, e), 0, 1.25); car.rodas.forEach((w) => { w.rotation.x = -e * 30; }); const ab = ss(t, F(22, 'a porta'), .4); car.portas.td.rotation.y = -ab * 1.1;
      const pux = ss(t, t1, .5); Q.gu.place(lerp(4.6, 5.2, pux), lerp(-1.9, .4, pux), .12 * (1 - pux), lerp(.3, -PI / 2, pux)); Q.gu.pose(pux > 0 ? { shL: [90, 30], shR: [150, 20], lean: 30 * pux } : soma(vivoF(t, 2), ofego(t))); rosto(Q.gu, null, t, pux > 0 ? 'surpreso' : 'preocupado', { look: [.4, 0] }); Q.gu.root.visible = pux < .95;
      const dx = -14 + clamp((t - F(22, 'antes do dante')) / 2) * 9; da.place(dx, -2.2, .12, PI / 2); da.pose(correr(t, 2.6)); rosto(da, null, t, 'bravo');
      move(cm, [3.2, 1.7, 5.2], [3.6, 1.6, 4.6], [5, 1, -.8], [5.2, 1, -.4], k, { treme: .006, t }); return { bloom: .55 }; }; }, { carros: 0, noite: true })],
  // "e o carro arrancou antes do Dante virar a esquina": o carro saindo cantando pneu, o Dante chegando tarde
  [F(22, 'e o carro'), (a, b) => rua(a, b, (Q) => { const car = L.sedan({ cor: '#14161E', farol: 2 }); car.g.rotation.y = -PI / 2; Q.c.add(car.g); const da = ator(Q.c, E.DANTE, -6, -2.2, PI / 2); const fu = X.faiscas(Q.c, { n: 20 }); Q.gu.root.visible = false;
    return (t, k, cm, u) => { const s = Math.max(0, u - .2); car.g.position.set(5.4 - s * s * 5, 0, 1.25); car.rodas.forEach((w) => { w.rotation.x = s * 40; }); fu([5.4 - s * s * 5 + 1.6, .1, 1.25], u, u < 1.2 ? .6 : 0);
      const dx = lerp(-4, 3.4, ss(u, 0, 1.6)); da.place(dx, -2.2, .12, u < 1.6 ? PI / 2 : PI / 2 + 1.2); da.pose(u < 1.6 ? correr(t, 2.6) : soma(vivoF(t, 2), ofego(t))); rosto(da, null, t, 'bravo', { look: [-.5, 0] });
      move(cm, [6, 1.8, 7.5], [4, 1.6, 7], [da.root.position.x, 1.1, -1.6], [da.root.position.x, 1.1, -1.6], k); return {}; }; }, { carros: 0, noite: true })],
  // "ao volante, uma mulher de cabelo preso e colete à prova de bala por baixo do blazer, a major Raquel Siqueira": dirigindo firme, olhos no espelho
  [F(22, 'ao volante'), (a, b) => carro(a, b, (Q) => (t, k, cm, u) => { Q.ra.pose(soma(DIRIGE, vivoS(t, 5, .3), { headY: Math.sin(t * .7) * 8 })); rosto(Q.ra, null, t, 'neutro', { look: [Math.sin(t * .9) * .5, .1] });
    Q.gu.pose(soma(SENTA, vivoS(t, 2, 1), ofego(t, .6))); rosto(Q.gu, null, t, 'surpreso', { look: [.8, 0] }); const h = P(Q.ra, 0, 0, 0); move(cm, [h[0] + 1.1, h[1] + .05, h[2] + .9], [h[0] + .95, h[1], h[2] + .45], h, h, k, { treme: .003, t }); return {}; })],
], T(23, 0) - .05);

// ------------------------------------------------------------------ DENTRO DO CARRO DA MAJOR
const SENTA = { bob: -.17, hipL: [88, 4], hipR: [88, 4], knL: 88, knR: 88, shL: [12, 8], shR: [12, 8], elL: 30, elR: 30 };
const DIRIGE = { ...SENTA, shL: [60, 6], shR: [60, 6], elL: 40, elR: 40 };
/** Interior do sedan: Raquel no volante (x = +.42), Guilherme no carona (x = −.42). Teto escondido pra caber a cabeça. */
function carro(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 40, bg: '#0A0814' }, (c) => { const S = L.carroDentro(c); S.car.g.traverse((m) => { if (m.isMesh && (m.position.y > 1.3 || (m.material && m.material.transparent && m.material.opacity < .9))) m.visible = false; }); const pa = new THREE.PointLight('#C8D8FF', 1.6, 4, 1.4); pa.position.set(0, 1.5, 1.4); c.add(pa);
    const ra = ator(c, E.RAQUEL, .42, .05, 0); ra.noChao = true; ra.place(.42, .02, .45, 0); const gu = ator(c, E.GUI_LAB, -.42, .05, 0); gu.noChao = true; gu.place(-.42, .02, .45, 0);
    const Q = { S, ra, gu, c }; const U = fn(Q); return (t, k, cm, u) => { S.luzes(t, o.v ?? 14); return { ...CARRO, ...(U(t, k, cm, u) || {}) }; }; });
}
/** Câmera pelo para-brisa (de fora, na frente do carro) vendo os dois. lado: deriva pra esquerda/direita. */
function camDois(cm, k, t, lado = 1, tr = .003, dy = 0) { move(cm, [-.2 * lado, 1.42, 2.7], [.15 * lado, 1.38, 2.35], [0, 1.18 - dy, 0], [0, 1.2 - dy, 0], k, { treme: tr, t }); }
/** Close num dos dois, pelo para-brisa. s = -1 (Raquel) ou 1 (Guilherme) só muda o lado da deriva. */
function camUm(cm, h, k, t, s = 1) { move(cm, [h[0] - .1 * s, h[1] + .02, h[2] + 2.1], [h[0] + .02 * s, h[1], h[2] + 1.8], h, h, k, { treme: .003, t }); }
export const CARRO_C = seq([
  // RAQUEL: "Você é o entregador do IML, eu sou a pessoa que escreveu na TV..."
  [T(23, 0) - .05, (a, b) => carro(a, b, (Q) => (t, k, cm, u) => { fala(Q.ra, 'ra', t, 'neutro', soma(DIRIGE, { headY: -14 * ss(u, .3, .4) }), .4, { look: [-.4, 0] });
    Q.gu.pose(soma(SENTA, vivoS(t, 2, 1), { headY: 20 })); rosto(Q.gu, null, t, 'surpreso', { look: [.6, 0] }); camDois(cm, k, t); return {}; })],
  // "...em seis meses ele tem um laboratório produzindo Fênix": close nela, firme
  [F(23, 'em seis meses'), (a, b) => carro(a, b, (Q) => (t, k, cm, u) => { fala(Q.ra, 'ra', t, 'bravo', soma(DIRIGE), .4, { look: [0, 0] }); Q.gu.pose(soma(SENTA, vivoS(t, 2, 1)));
    const h = P(Q.ra, 0, 0, 0); camUm(cm, h, k, t, -1); return {}; })],
  // "e em um ano tem duzentos homens que não morrem": o reflexo do para-brisa mostra os soldados de olhos vermelhos
  [F(23, 'e em um ano'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1A0A2A'); g.addColorStop(1, '#0A0A14'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { x.fillStyle = ['#FF2AD0', '#2AE8FF', '#FF9A2A'][i % 3]; x.globalAlpha = .25; const xx = ((i * 190 - t * 400) % (w + 200) + w + 200) % (w + 200) - 100; x.fillRect(xx, 0, 30, h); } x.globalAlpha = 1;
    X.exercito(x, w, h, t, clamp(k * 1.3), { n: 32, cor: 'rgba(6,6,12,.85)' }); x.strokeStyle = 'rgba(200,220,255,.25)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, h * .1); x.quadraticCurveTo(w / 2, -h * .05, w, h * .1); x.stroke(); }, { zoom: .08, fx: { bloom: .45, bloomT: .6 } })],
  // GUILHERME: "E se vocês me levarem?"
  [T(24, 0) - .05, (a, b) => carro(a, b, (Q) => (t, k, cm, u) => { Q.ra.pose(soma(DIRIGE, vivoS(t, 5, .3))); rosto(Q.ra, null, t, 'neutro', { look: [0, 0] }); fala(Q.gu, 'gu', t, 'desconfiado', soma(SENTA, { headY: 25 }), .8, { look: [.6, 0] });
    const h = P(Q.gu, 0, 0, 0); camUm(cm, h, k, t, 1); return {}; })],
  // RAQUEL: "A gente faz um antídoto, e você volta a ser normal": ela sorri de leve, sem tirar os olhos da rua
  [T(25, 0) - .05, (a, b) => carro(a, b, (Q) => (t, k, cm, u) => { fala(Q.ra, 'ra', t, 'feliz', soma(DIRIGE), .4, { look: [-.2, 0] }); Q.gu.pose(soma(SENTA, vivoS(t, 2, 1), { headY: 20 })); rosto(Q.gu, null, t, 'feliz', { look: [.6, 0] });
    camDois(cm, k, t, -1); return {}; })],
  // "A major Raquel tinha no bolso interno do blazer uma ordem dobrada em três": raio-X através do blazer, o papel brilhando
  [T(26, 0) - .05, (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#0A1A2A'; x.fillRect(0, 0, w, h); const cx = w / 2, cy = h * .6; x.fillStyle = '#1E2A4A'; x.beginPath(); x.moveTo(cx - 330, h); x.lineTo(cx - 260, cy - 230); x.lineTo(cx + 260, cy - 230); x.lineTo(cx + 330, h); x.fill();
    const r = 170 + Math.sin(t * 3) * 6; x.save(); x.beginPath(); x.arc(cx + 90, cy - 40, r, 0, 7); x.clip(); x.fillStyle = '#0A2A3A'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6AE8FF'; x.lineWidth = 3; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(cx - 200, cy - 220 + i * 30); x.lineTo(cx + 400, cy - 220 + i * 30); x.globalAlpha = .15; x.stroke(); } x.globalAlpha = 1;
    x.shadowColor = '#FFE8A0'; x.shadowBlur = 30 + 10 * Math.sin(t * 5); x.fillStyle = '#F6F2E6'; x.fillRect(cx + 30, cy - 110, 120, 150); x.strokeStyle = '#C8C0A8'; for (const y of [50, 100]) { x.beginPath(); x.moveTo(cx + 30, cy - 110 + y); x.lineTo(cx + 150, cy - 110 + y); x.stroke(); } x.restore(); x.shadowBlur = 0;
    x.strokeStyle = '#6AE8FF'; x.lineWidth = 6; x.beginPath(); x.arc(cx + 90, cy - 40, r, 0, 7); x.stroke(); x.fillStyle = '#6AE8FF'; x.font = '700 30px "IBM Plex Mono"'; x.textAlign = 'left'; x.fillText('BOLSO INTERNO', 100, 240); }, { zoom: .1, fx: { bloom: .45, bloomT: .65 } })],
  // "com timbre da Presidência e uma palavra sublinhada à caneta, criopreservação": a ordem aberta, selo dourado genérico, a palavra sublinhada em vermelho com zoom
  [F(26, 'com timbre'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#1A1814'; x.fillRect(0, 0, w, h); const z = 1 + ss(t, F(26, 'criopreservacao'), .5) * .9; x.save(); x.translate(w / 2, h / 2); x.scale(z, z); x.translate(0, -(z - 1) * 130);
    x.fillStyle = '#F6F2E6'; x.fillRect(-260, -330, 520, 660); x.strokeStyle = 'rgba(0,0,0,.12)'; for (const y of [-110, 110]) { x.beginPath(); x.moveTo(-260, y); x.lineTo(260, y); x.stroke(); }
    x.fillStyle = '#C8A030'; x.beginPath(); x.arc(0, -250, 46, 0, 7); x.fill(); x.fillStyle = '#F6F2E6'; x.beginPath(); x.arc(0, -250, 30, 0, 7); x.fill(); x.fillStyle = '#C8A030'; for (let i = 0; i < 10; i++) { const an = i * PI / 5; x.beginPath(); x.arc(Math.cos(an) * 38, -250 + Math.sin(an) * 38, 5, 0, 7); x.fill(); }
    x.fillStyle = '#2A2A30'; x.font = '800 26px Inter'; x.textAlign = 'center'; x.fillText('ORDEM RESERVADA', 0, -170); x.fillStyle = '#9AA0A8'; for (let i = 0; i < 7; i++) x.fillRect(-200, -120 + i * 34, 400 - (i % 3) * 60, 10);
    x.fillStyle = '#1A1A20'; x.font = '900 44px Inter'; x.fillText('CRIOPRESERVAÇÃO', 0, 180); const sb = ss(t, F(26, 'sublinhada'), 1.2); x.strokeStyle = '#D81A1A'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(-200, 200); x.lineTo(-200 + 400 * sb, 200 - 4 * sb); x.stroke(); x.restore(); }, { zoom: .05, fx: { bloom: .2 } })],
  // GUILHERME: "O que é criopreservação?": ela freia de leve, a cabeça virando devagar
  [T(27, 0) - .05, (a, b) => carro(a, b, (Q) => (t, k, cm, u) => { const vi = ss(u, .9, 1); Q.ra.pose(soma(DIRIGE, { headY: -45 * vi, lean: Math.sin(clamp(u / .6) * PI) * 8 })); rosto(Q.ra, null, t, 'preocupado', { look: [-.6 * vi, 0] });
    fala(Q.gu, 'gu', t, 'confuso', soma(SENTA, { headY: 20, lean: Math.sin(clamp(u / .6) * PI) * 10 }), .8, { look: [.6, 0] });
    camDois(cm, k, t, 1, u < .6 ? .012 : .003); return {}; }, { v: 9 })],
  // RAQUEL: "Como você": olhando pra ele
  [T(28, 0) - .05, (a, b) => carro(a, b, (Q) => (t, k, cm, u) => { fala(Q.ra, 'ra', t, 'neutro', soma(DIRIGE, { headY: -45 }), .3, { look: [-.6, 0] }); Q.gu.pose(soma(SENTA, vivoS(t, 2, 1), { headY: 20 })); rosto(Q.gu, null, t, 'surpreso', { look: [.6, 0] });
    const h = P(Q.ra, 0, 0, 0); camUm(cm, h, k, t, -1); return {}; }, { v: 9 })],
  // NARRADOR: "Não, não, não, eu não devia ter falado isso em voz alta, Guilherme, esquece": os dois olham pra cima (a caixa em pânico na tela)
  [T(29, 0) - .05, (a, b) => carro(a, b, (Q) => (t, k, cm, u) => { Q.ra.pose(soma(DIRIGE, { headX: -18, headY: -10 })); rosto(Q.ra, null, t, 'desconfiado', { look: [-.2, .8] }); Q.gu.pose(soma(SENTA, vivoS(t, 2, 1), { headX: -22, headY: 10 + Math.sin(t * 4) * 15 })); rosto(Q.gu, null, t, 'bravo', { look: [Math.sin(t * 4) * .4, .8] });
    camDois(cm, k, t, 1, .006, -.15); return {}; }, { v: 10 })],
  // GUILHERME: "Ele vive fazendo isso, gente": olha pra câmera, "tá vendo?", dá de ombros
  [T(30, 0) - .05, (a, b) => carro(a, b, (Q) => (t, k, cm, u) => { Q.ra.pose(soma(DIRIGE, vivoS(t, 5, .3))); rosto(Q.ra, null, t, 'neutro', { look: [0, 0] }); const om = Math.max(0, Math.sin(clamp((u - .8) / .8) * PI));
    fala(Q.gu, 'gu', t, 'desconfiado', soma(SENTA, { shL: [20 + om * 30, 30 + om * 30], shR: [20 + om * 30, 30 + om * 30], elL: 80, elR: 80, bob: -.17 + om * .03, headY: -8 }), .8, { look: [0, 0] });
    const h = P(Q.gu, 0, 0, 0); camUm(cm, h, k, t, 1); return {}; })],
], T(31, 0) - .05);

// ------------------------------------------------------------------ CRIOPRESERVAÇÃO E O PULO DO CARRO
/** Tanque de vidro com o Guilherme congelado e tubos (simulação). */
function tanqueSim(a, b, fn) {
  return cena(a, b, { fov: 36, bg: '#04101C' }, (c) => { c.add(new THREE.AmbientLight('#6A9AD8', .35)); c.add(new THREE.HemisphereLight('#A8D8FF', '#0A1424', .45)); const sp = new THREE.SpotLight('#C8E8FF', 14, 12, .5, .6, 1.2); sp.position.set(0, 5, 1.5); sp.target.position.set(0, 1, 0); c.add(sp, sp.target);
    c.add(new THREE.Mesh(new THREE.CircleGeometry(4, 40).rotateX(-PI / 2), new THREE.MeshToonMaterial({ color: '#142030' }))); const gu = ator(c, E.GUI_LAB, 0, 0, 0); const gel = X.geloAtor(c, gu);
    const vid = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 2.4, 32, 1, true), new THREE.MeshToonMaterial({ color: '#BFE8FF', transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false })); vid.position.y = 1.25; c.add(vid);
    for (const y of [.05, 2.45]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.82, .82, .12, 32), new THREE.MeshStandardMaterial({ color: '#9AA8B8', metalness: .8, roughness: .3 })); r.position.y = y; c.add(r); }
    const tubos = []; for (let i = 0; i < 3; i++) { const tb = new THREE.Mesh(new THREE.TorusGeometry(1.1 + i * .2, .03, 6, 30, PI * .7), new THREE.MeshToonMaterial({ color: '#C8303A' })); tb.position.set(0, 2.5, 0); tb.rotation.set(0, i * 2, PI * .15); c.add(tb); tubos.push(tb); }
    const va = X.vapor(c, [0, 2.5, 0, 1.4, 1.2, 1.4], { n: 18, op: .16 }); const Q = { gu, gel, va, tubos, c }; const U = fn(Q); return (t, k, cm, u) => { va(t); return { ...GELO, ...(U(t, k, cm, u) || {}) }; }; });
}
export const CRIO_C = seq([
  // "Criopreservação é congelar tecido vivo em nitrogênio líquido, a cento e noventa e seis graus negativos": tanque prateado soltando vapor, termômetro −196°C
  [T(31, 0) - .05, (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#06142A'; x.fillRect(0, 0, w, h); const cx = w * .36, cy = h * .56; const mg = x.createLinearGradient(cx - 150, 0, cx + 150, 0); mg.addColorStop(0, '#7A8898'); mg.addColorStop(.4, '#E8F0F8'); mg.addColorStop(1, '#5A6878');
    x.fillStyle = mg; x.beginPath(); x.roundRect(cx - 150, cy - 180, 300, 360, 50); x.fill(); x.fillStyle = '#4A5868'; x.fillRect(cx - 40, cy - 230, 80, 60); x.fillStyle = '#1A2A4A'; x.font = '900 40px Inter'; x.textAlign = 'center'; x.fillText('N₂', cx, cy + 10);
    for (let i = 0; i < 14; i++) { const q = (t * .5 + i / 14) % 1; x.globalAlpha = (1 - q) * .5; x.fillStyle = '#F0F8FF'; x.beginPath(); x.arc(cx + Math.sin(i * 3 + t) * 40 * q, cy - 230 - q * 260, 20 + q * 60, 0, 7); x.fill(); } x.globalAlpha = 1;
    const tx = w * .72, top = h * .16, bot = h * .8; const tm = clamp((t - F(31, 'a cento')) / 1.6); x.fillStyle = '#E8F0F8'; x.beginPath(); x.roundRect(tx - 26, top, 52, bot - top, 26); x.fill(); x.beginPath(); x.arc(tx, bot + 20, 46, 0, 7); x.fill();
    const lv = lerp(.6, .04, tm); x.fillStyle = tm > .5 ? '#4AB8FF' : '#E83A3A'; x.beginPath(); x.arc(tx, bot + 20, 34, 0, 7); x.fill(); x.fillRect(tx - 12, top + (bot - top) * (1 - lv), 24, (bot - top) * lv + 20);
    if (tm > 0) { x.fillStyle = '#9CE8FF'; x.shadowColor = '#4AB8FF'; x.shadowBlur = 20; x.font = '900 74px "IBM Plex Mono"'; x.textAlign = 'right'; x.fillText(Math.round(lerp(20, -196, tm)) + '°C', tx - 70, h * .45); x.textAlign = 'center'; x.shadowBlur = 0; }
    if (tm > .8) { x.strokeStyle = 'rgba(200,240,255,.6)'; x.lineWidth = 3; for (let i = 0; i < 16; i++) { const an = i * .39; x.beginPath(); x.moveTo(tx + Math.cos(an) * 60, bot + 20 + Math.sin(an) * 60); x.lineTo(tx + Math.cos(an) * 90, bot + 20 + Math.sin(an) * 90); x.stroke(); } } }, { zoom: .08, fx: { bloom: .4, bloomT: .65 } })],
  // "uma temperatura em que praticamente toda atividade biológica para, inclusive regeneração": a célula âmbar pulsando que congela e fica azul
  [F(31, 'uma temperatura'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#06101A'; x.fillRect(0, 0, w, h); const fr = clamp((t - F(31, 'para')) / 1.2); const pul = fr < 1 ? 1 + Math.sin(t * 7) * .08 * (1 - fr) : 1;
    const cor = (a1, b1) => { const A = [255, 170, 40], B = [90, 190, 255]; return `rgba(${A.map((v, i) => Math.round(lerp(v, B[i], fr))).join(',')},${a1})`; }; const cx = w / 2, cy = h / 2;
    x.shadowColor = cor(1); x.shadowBlur = 50; x.fillStyle = cor(.25); x.beginPath(); x.ellipse(cx, cy, 240 * pul, 200 * pul, Math.sin(t) * .1 * (1 - fr), 0, 7); x.fill(); x.strokeStyle = cor(1); x.lineWidth = 8; x.stroke();
    x.fillStyle = cor(.9); x.beginPath(); x.arc(cx + 30, cy - 10, 70 * pul, 0, 7); x.fill(); x.shadowBlur = 0; for (let i = 0; i < 18; i++) { const an = i * .35 + t * (1 - fr); x.fillStyle = cor(.8); x.beginPath(); x.arc(cx + Math.cos(an) * 160, cy + Math.sin(an * 1.3) * 120, 8, 0, 7); x.fill(); }
    if (fr > .3) { x.strokeStyle = `rgba(230,248,255,${fr})`; x.lineWidth = 4; for (let i = 0; i < 9; i++) { const an = i * .7; x.beginPath(); x.moveTo(cx + Math.cos(an) * 120, cy + Math.sin(an) * 100); x.lineTo(cx + Math.cos(an) * 250, cy + Math.sin(an) * 210); x.stroke(); } }
    x.fillStyle = '#E8F4FF'; x.font = '800 34px Inter'; x.textAlign = 'center'; x.fillText(fr < 1 ? 'REGENERAÇÃO: ATIVA' : 'REGENERAÇÃO: PARADA', cx, cy - 250); }, { zoom: .08, fx: { bloom: .45, bloomT: .62 } })],
  // "a ordem não era pra curar o Guilherme, era pra congelar ele inteiro, guardar num tanque, e tirar sangue dele pelo resto da vida": simulação, ele dentro do tanque congelado com tubos
  [F(31, 'a ordem'), (a, b) => tanqueSim(a, b, (Q) => (t, k, cm, u) => { const cg = ss(t, F(31, 'congelar ele'), 1.2); Q.gu.pose(soma({ shL: [20, 20], shR: [20, 20] }, cg < 1 ? vivoS(t, 2, 1 - cg) : {})); rosto(Q.gu, null, t, cg > .5 ? 'neutro' : 'preocupado', { blink: cg > .8 ? 1 : 0 }); Q.gel(cg);
    Q.tubos.forEach((tb, i) => { tb.material.color.set(ss(t, F(31, 'tirar sangue'), .5) > .5 ? '#FF9A10' : '#C8303A'); });
    orbita(cm, [0, 1.2, 0], [4.2, 3.2], [.25, .12], 30, 80, k); return {}; })],
  // "no primeiro sinal vermelho": o carro parado no sinal
  [F(31, 'no primeiro'), (a, b) => rua(a, b, (Q) => { const car = L.sedan({ cor: '#14161E', farol: 2 }); car.g.rotation.y = PI / 2; Q.c.add(car.g); car.g.position.set(1, 0, 2); Q.gu.root.visible = false;
    const sem = new THREE.Group(); sem.position.set(4.4, 0, .6); Q.c.add(sem); const poste = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 3.2, 8), new THREE.MeshToonMaterial({ color: '#2A2A30' })); poste.position.y = 1.6; sem.add(poste); const cx = new THREE.Mesh(new THREE.BoxGeometry(.3, .8, .25), new THREE.MeshToonMaterial({ color: '#141418' })); cx.position.set(0, 3.3, 0); sem.add(cx);
    const lz = ['#FF2A2A', '#FFC020', '#2AE86A'].map((cr, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), new THREE.MeshBasicMaterial({ color: cr, toneMapped: false })); m.position.set(0, 3.55 - i * .25, .13); sem.add(m); return m; }); const gl = sprite('#FF2A2A', .8, .8); gl.position.set(0, 3.55, .2); sem.add(gl);
    return (t, k, cm, u) => { lz.forEach((m, i) => { m.material.color.set(i === 0 ? '#FF2A2A' : '#202020'); }); move(cm, [6, 1.2, 4.5], [5.6, 1.4, 4], [4.4, 3.2, .6], [2, 1, 2], k, { ease: true }); return { bloom: .6 }; }; }, { carros: 0, noite: true })],
  // "o Guilherme abriu a porta e se jogou do carro em movimento a sessenta por hora": câmera lenta, a camiseta tremulando
  [F(31, 'o guilherme abriu'), (a, b) => rua(a, b, (Q) => { const car = L.sedan({ cor: '#14161E', farol: 2 }); car.g.rotation.y = PI / 2; Q.c.add(car.g); return (t, k, cm, u) => { const s = u * .4; const cx = -2 + s * 8; car.g.position.set(cx, 0, 2); car.rodas.forEach((w) => { w.rotation.x = s * 26; });
    const ab = ss(t, F(31, 'abriu'), .3); car.portas.td.rotation.y = -ab * 1.0; const pl = clamp((t - F(31, 'se jogou')) * .4 / .5); Q.gu.noChao = true; Q.gu.root.rotation.order = 'YXZ';
    if (pl <= 0) { Q.gu.root.visible = false; } else { Q.gu.root.visible = true; Q.gu.root.position.set(cx + .3 + pl * .6, .7 + Math.sin(pl * PI) * .5 - pl * .5, 2.9 + pl * 1.6); Q.gu.root.rotation.set(-pl * .8, PI / 2, pl * 1.2); Q.gu.pose({ shL: [140, 60], shR: [150, 40], hipL: [50, 20], hipR: [10, 20], knL: 60, knR: 20, headX: -10 }); rosto(Q.gu, null, t, 'medo', { mouth: { open: .7, round: .8 } }); }
    move(cm, [cx + 2.5, 1.0, 6.5], [cx + 3.2, 1.0, 6.2], [cx, 1, 2.8], [cx + .8, .9, 3.6], k); return { bloom: .5 }; }; }, { carros: 0, noite: true })],
  // "quicou no asfalto": três quiques cartoon
  [F(31, 'quicou'), (a, b) => rua(a, b, (Q) => (t, k, cm, u) => { const q = u / 1.2; const qi = Math.min(2, Math.floor(q * 3)); const fq = (q * 3) % 1; const alt = [.7, .4, .18][qi] * Math.sin(fq * PI) * (q < 1 ? 1 : 0); Q.gu.noChao = true; Q.gu.root.rotation.order = 'YXZ';
    const x = 2 + Math.min(q, 1) * 3; Q.gu.root.position.set(x, alt, 4.6); Q.gu.root.rotation.set(-PI / 2 * (q < 1 ? .8 : 1), PI / 2, q * 8 * (q < 1 ? 1 : 0)); Q.gu.pose({ shL: [120, 50], shR: [120, 50], hipL: [20, 20], hipR: [20, 20] }); rosto(Q.gu, null, t, 'medo', { mouth: { open: .6 } });
    move(cm, [x - 1, .7, 7.6], [x - .2, .6, 7.2], [x, .3, 4.6], [x, .3, 4.6], k, { treme: alt < .03 && q < 1 ? .03 : .004, t }); return {}; }, { carros: 0, noite: true })],
  // "quebrou o pulso, sentiu o pulso se consertar enquanto levantava": o pulso torto que gira de volta com faíscas
  [F(31, 'quebrou'), (a, b) => rua(a, b, (Q) => { const rg = X.regen(Q.c, { seed: 15, raio: .12 }); const t0 = F(31, 'se consertar'); return (t, k, cm, u) => { const lv = ss(u, .6, 1.6); Q.gu.place(5, 4.6, 0, -.4); Q.gu.pose(soma(mixP({ bob: -.35, hipL: [90, 10], hipR: [60, 10], knL: 120, knR: 90, lean: 30 }, { bob: 0 }, lv), { shR: [70, -10], elR: 60 }));
    const tor = 1 - ss(t, t0, .4); Q.gu.hands.R.rotation.z = tor * 1.4; Q.gu.hands.R.rotation.x = tor * .6; rosto(Q.gu, null, t, tor > .5 ? 'bravo' : 'surpreso', { look: [.3, -.5] }); rg(PM(Q.gu, 'R'), t - t0, .6);
    const p = PM(Q.gu, 'R'); move(cm, [p[0] + .6, p[1] + .25, p[2] + 1.1], [p[0] + .45, p[1] + .2, p[2] + .85], p, p, k, { treme: .003, t }); return {}; }; }, { carros: 0, noite: true })],
  // "e sumiu dentro de um shopping antes da major conseguir dar ré": a porta giratória girando rápido
  [F(31, 'e sumiu'), (a, b) => cena(a, b, { fov: 40, bg: '#1A1030' }, (c) => { const S = L.shopping(c); const gu = ator(c, E.GUI_LAB, 0, 11, PI); return (t, k, cm, u) => { S.upd(t); const e = clamp(u / 1.4);
    gu.place(0, lerp(11, 7.4, e), 0, PI); gu.pose(correr(t, 3)); gu.root.visible = e < .98; if (S.giro) S.giro.rotation.y = t * (2 + e * 10); rosto(gu, null, t, 'medo');
    move(cm, [2.6, 1.6, 12.5], [1.8, 1.4, 11.5], [0, 1.2, 8], [0, 1.4, 7.4], k, { treme: .006, t }); return { tint: '#FFF0F8', sat: 1.35, bloom: .3, bloomT: .85, exposure: .95 }; }; })],
], T(32, 0) - .05);

export const BLOCO_C = [...RUA_C, ...PAPO_C, ...FUGA_C, ...AJUDA_C, ...CARRO_C, ...CRIO_C];
