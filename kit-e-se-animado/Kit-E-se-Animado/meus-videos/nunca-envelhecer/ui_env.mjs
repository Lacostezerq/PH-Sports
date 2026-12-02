// Camada de tela de "E se você nunca mais envelhecesse?": CARD DE ANO (carimbo laranja), FICHA DE IDADE (máquina de escrever),
// TEXTO IMPACTO (branco com contorno, entra tremendo), LUPA VERMELHA (círculo desenhado à mão), contadores, etiquetas e alfinetes.
// Todos os tempos vêm da narração (criaT), nada de número solto.
import { criaT } from './tempo.mjs';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function envUI(W) {
  const T = criaT(W); const H = [], J = [], R = [], SFX = []; let n = 0; const id = (p) => `${p}${n++}`;
  const f2 = (x) => (+x).toFixed(2);
  const fadeOut = (sel, b, d = .3) => J.push(`tl.to("${sel}",{opacity:0,duration:${d}},${f2(b - d)});`);
  const clip = (cls, a, b, inner, style = '') => { const i = id(cls); H.push(`<div id="${i}" class="clip ${cls}" data-start="${f2(a)}" data-duration="${f2(b - a)}" style="${style}">${inner}</div>`); return i; };
  // máquina de escrever: escreve o texto letra por letra a partir de t0
  const escreve = (sel, txt, t0, cps = 28) => { const s = [...txt]; const passo = Math.max(1, Math.ceil(s.length / 60)); for (let k = passo; k < s.length + passo; k += passo) J.push(`tl.set("${sel}",{textContent:${JSON.stringify(s.slice(0, k).join(''))}},${f2(t0 + k / cps)});`); return t0 + s.length / cps; };
  const tremida = (sel, t, f = 16) => J.push(`tl.to("${sel}",{keyframes:[{x:${-f},duration:.04},{x:${f},duration:.04},{x:${-f / 2},duration:.04},{x:${f / 2},duration:.04},{x:0,duration:.04}]},${f2(t)});`);

  // ---------- CARD DE ANO: bate grande no centro e encolhe pro canto superior esquerdo ----------
  const ano = (a, b, txt, { cor = '#FF8A1E', fica = true, gira } = {}) => {
    SFX.push([a, 'clique']); if (gira) gira.forEach(([t]) => SFX.push([t, 'tique']));
    const i = clip('ano', a, b, `<div class="anob" style="color:${cor};border-color:${cor}"><span class="anot">${esc(txt)}</span></div>`);
    J.push(`tl.fromTo("#${i} .anob",{x:${960 - 230},y:${400 - 70},scale:3.2,opacity:0},{x:${960 - 230},y:${400 - 70},scale:2.6,opacity:1,duration:.12,ease:"power4.in"},${f2(a)});`);
    tremida(`#${i} .anob`, a + .12, 14);
    if (gira) gira.forEach(([t, v]) => J.push(`tl.set("#${i} .anot",{textContent:"${v}"},${f2(t)});tl.fromTo("#${i} .anob",{rotationX:-70},{rotationX:0,duration:.14},${f2(t)});`));
    const tEnc = Math.min(b - .4, (gira ? gira.at(-1)[0] : a) + .9);
    if (fica) J.push(`tl.to("#${i} .anob",{x:0,y:0,scale:1,duration:.45,ease:"power3.inOut"},${f2(tEnc)});`);
    fadeOut(`#${i} .anob`, b); R.push({ id: 'ano ' + txt, a: tEnc + .45, b, r: [40, 34, 420, 150] });
  };
  // ---------- FICHA DE IDADE (lado direito, batendo letra por letra) ----------
  const ficha = (a, b, nome, linhas, { lado = 'dir', top = 170, cor = '#FFB43A', pisca } = {}) => {
    const ls = linhas.map((l, k) => `<div class="ficl" id="fl${n}_${k}"></div>`).join('');
    const i = clip('fic', a, b, `<div class="ficb" style="border-color:${cor}"><div class="fich">FICHA</div><div class="fict" id="fn${n}"></div>${ls}</div>`, lado === 'dir' ? `right:60px;top:${top}px` : `left:60px;top:${top}px`);
    const k0 = n - 1; J.push(`tl.fromTo("#${i} .ficb",{opacity:0,x:${lado === 'dir' ? 80 : -80},rotation:${lado === 'dir' ? 4 : -4}},{opacity:1,x:0,rotation:0,duration:.3,ease:"back.out(2)"},${f2(a)});`);
    let t = escreve(`#fn${k0}`, nome, a + .25); linhas.forEach((l, k) => { t = escreve(`#fl${k0}_${k}`, l, t + .12); }); SFX.push([a + .25, 'teclas', t - a - .25]);
    if (pisca) J.push(`tl.to("#fl${k0}_${linhas.length - 1}",{opacity:.15,duration:.22,repeat:${Math.max(1, Math.floor((b - t - .5) / .22))},yoyo:true},${f2(t + .2)});`);
    fadeOut(`#${i} .ficb`, b); R.push({ id: 'ficha ' + nome, a, b, r: lado === 'dir' ? [1240, top, 1860, top + 90 + 56 * linhas.length] : [60, top, 680, top + 90 + 56 * linhas.length] });
    return k0;
  };
  // ---------- TEXTO IMPACTO ----------
  const impacto = (a, b, txt, { top = 360, size = 150, cor = '#FFFFFF', lento = false, sub } = {}) => {
    const i = clip('imp', a, b, `<span class="impt" style="font-size:${size}px;color:${cor}">${txt}</span>${sub ? `<div class="imps">${esc(sub)}</div>` : ''}`, `top:${top}px`);
    SFX.push([a, lento ? 'swell' : 'tum']);
    if (lento) J.push(`tl.fromTo("#${i} .impt",{opacity:0,scale:1.08,filter:"blur(14px)"},{opacity:1,scale:1,filter:"blur(0px)",duration:1.1,ease:"power2.out"},${f2(a)});`);
    else { J.push(`tl.fromTo("#${i} .impt",{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.16,ease:"power4.in"},${f2(a)});`); tremida(`#${i} .impt`, a + .16, 18); }
    if (sub) J.push(`tl.fromTo("#${i} .imps",{opacity:0,y:16},{opacity:1,y:0,duration:.35},${f2(a + .5)});`);
    fadeOut(`#${i}`, b, .3); R.push({ id: 'impacto ' + txt, a, b, r: [160, top, 1760, top + size * 1.25 + (sub ? 70 : 0)] });
    return i;
  };
  // ---------- LUPA VERMELHA (círculo à mão) ----------
  const lupa = (a, b, cx, cy, rx = 170, ry = 130) => {
    SFX.push([a, 'risco']); const w = rx * 2 + 80, h = ry * 2 + 80; const i = clip('lupa', a, b, `<svg viewBox="0 0 ${w} ${h}"><path id="lp${n}" d="M${w / 2 + rx * .9} ${h / 2 - ry * .55} C ${w / 2 + rx * 1.15} ${h / 2 + ry * .5}, ${w / 2 + rx * .2} ${h / 2 + ry * 1.08}, ${w / 2 - rx * .55} ${h / 2 + ry * .85} S ${w / 2 - rx * 1.2} ${h / 2 - ry * .1}, ${w / 2 - rx * .6} ${h / 2 - ry * .85} S ${w / 2 + rx * 1.05} ${h / 2 - ry * 1.05}, ${w / 2 + rx * 1.02} ${h / 2 - ry * .25}" fill="none" stroke="#FF2A2A" stroke-width="11" stroke-linecap="round" stroke-dasharray="3000" stroke-dashoffset="3000"/></svg>`, `left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px`);
    J.push(`tl.to("#lp${n - 1}",{attr:{"stroke-dashoffset":0},duration:.45,ease:"power2.out"},${f2(a)});tl.fromTo("#${i}",{scale:1.06},{scale:1,duration:.4,ease:"back.out(3)"},${f2(a + .4)});`); fadeOut(`#${i}`, b, .25);
  };
  // ---------- etiqueta à mão / selo / contador ----------
  const etiq = (a, b, txt, x, y, { rot = -3, size = 62, seta } = {}) => {
    SFX.push([a, 'pop']); const i = clip('etq', a, b, `<div class="etqb" style="transform:rotate(${rot}deg);font-size:${size}px">${seta === 'esq' ? '← ' : ''}${esc(txt)}${seta === 'dir' ? ' →' : ''}${seta === 'baixo' ? ' ↓' : ''}</div>`, `left:${x}px;top:${y}px`);
    J.push(`tl.fromTo("#${i} .etqb",{opacity:0,scale:.5},{opacity:1,scale:1,duration:.3,ease:"back.out(3)"},${f2(a)});`); fadeOut(`#${i} .etqb`, b);
    R.push({ id: 'etq ' + txt, a, b, r: [x, y, x + txt.length * size * .42 + 60, y + size + 30] }); return i;
  };
  const selo = (a, b, txt, x, y, { cor = '#FFE7B8', borda = '#FFB43A', size = 50, papel } = {}) => {
    SFX.push([a, 'pop']); const i = clip('selo', a, b, `<div class="selob${papel ? ' papel' : ''}" style="color:${cor};border-color:${borda};font-size:${size}px">${txt}</div>`, `left:${x}px;top:${y}px`);
    J.push(`tl.fromTo("#${i} .selob",{opacity:0,scale:.4},{opacity:1,scale:1,duration:.3,ease:"back.out(3)"},${f2(a)});`); fadeOut(`#${i} .selob`, b);
    R.push({ id: 'selo ' + txt, a, b, r: [x, y, x + String(txt).length * size * .62 + 60, y + size + 34] }); return i;
  };
  const contador = (a, b, rot, marcas, { x = 1380, y = 180, cor = '#FFFFFF' } = {}) => {
    const i = clip('cnt', a, b, `<div class="cntb"><div class="cntl">${esc(rot)}</div><div class="cntn" id="cn${n}">${esc(marcas[0][1])}</div></div>`, `left:${x}px;top:${y}px`); const c = `cn${n - 1}`;
    J.push(`tl.fromTo("#${i} .cntb",{opacity:0,y:-24},{opacity:1,y:0,duration:.3,ease:"back.out(2)"},${f2(a)});`);
    marcas.forEach(([t]) => SFX.push([t, 'tique'])); marcas.forEach(([t, v]) => J.push(`tl.set("#${c}",{textContent:${JSON.stringify(String(v))}},${f2(t)});tl.fromTo("#${c}",{scale:1.35,color:"#FFD45A"},{scale:1,color:"${cor}",duration:.25},${f2(t)});`));
    fadeOut(`#${i} .cntb`, b); R.push({ id: 'cont ' + rot, a, b, r: [x, y, x + 480, y + 150] }); return i;
  };
  const rolagem = (a, b, num, t0, t1) => { const out = []; for (let k = 0; k <= 12; k++) out.push([t0 + (t1 - t0) * k / 12, Math.round(num[0] + (num[1] - num[0]) * Math.pow(k / 12, 2))]); return out; };
  // comentários atravessando a tela
  const comentarios = (a, b, lista, { y0 = 160, dy = 120, dur = 3.0 } = {}) => {
    const i = clip('com', a, b, lista.map((s, k) => `<div class="comb" id="cm${n}_${k}" style="top:${y0 + (k % 5) * dy}px">${esc(s)}</div>`).join('')); const k0 = n - 1;
    lista.forEach((s, k) => J.push(`tl.fromTo("#cm${k0}_${k}",{x:1940},{x:-700,duration:${dur},ease:"none"},${f2(a + k * (b - a - dur * .5) / lista.length)});`));
  };

  // =============== ATO A ===============
  impacto(T(0, 0), T.e(0, 5) + .5, 'E SE VOCÊ NUNCA<br>MAIS ENVELHECESSE?', { size: 120, top: 330 });
  ano(T(0, 25), T.fim(0) + .2, '1958');
  lupa(T(0, 55), 19.25, 1420, 140, 190, 110);
  lupa(20.0, T(0, 60), 1340, 170, 150, 100);
  impacto(T(0, 60), T.fim(0) + .25, '68 ANOS ANTES<br>DELE NASCER', { size: 120, top: 300 });
  impacto(T(1, 4), T.fim(1) + .2, 'QUEM É ELE?', { size: 170 });
  ano(T(2, 0), T(2, 6) + 2.2, '2026');
  ficha(T(2, 6), T(2, 16), 'GUILHERME', ['17 ANOS']);
  ficha(T(2, 17), T(2, 34), 'DONA LOURDES', ['72 ANOS', 'FOTÓGRAFA HÁ 50 ANOS'], { cor: '#F7A8C8' });
  contador(T(3, 4), T.fim(3) + .3, 'CAIXAS', [[T(3, 4), 1], ...rolagem(0, 0, [2, 50], T(3, 5), T(3, 9)), ...rolagem(0, 0, [50, 340], T(3, 9), T(3, 12))], { x: 60, y: 180 });
  selo(T(4, 21), T(4, 30) + .4, 'SÃO JOÃO — 1958', 640, 140, { size: 66 });
  etiq(T(7, 10), T.fim(7) + .5, 'VÓ LOURDES, 4 ANOS', 560, 330, { seta: 'baixo', rot: -4 });
  lupa(82.7, T.fim(8) + .4, 1000, 520, 150, 160);
  etiq(T(9, 6), T(9, 6) + 2.2, 'ela sabe de alguma coisa...', 1180, 200, { size: 50, rot: 3 });
  selo(T(11, 18), T.fim(11) + .2, '📌 GUARDA ESSA FOTO', 1180, 160, { cor: '#2A2A30', borda: '#2A2A30', papel: true });
  // =============== ATO B ===============
  ano(T(12, 0), T(12, 18), '2031', { gira: [[T(12, 0), '2027'], [T(12, 0) + .3, '2028'], [T(12, 0) + .6, '2029'], [T(12, 0) + .9, '2030'], [T(12, 0) + 1.2, '2031']] });
  ficha(T(12, 6), T(12, 23), 'GUILHERME', ['APARÊNCIA: 17', 'IDADE REAL: 22']);
  contador(T(12, 24), T(12, 28) + 1.4, 'BARBA', [[T(12, 24), '0 FIOS']], { x: 60, y: 180 });
  etiq(T(12, 55), T.fim(12) + .4, 'TIAGO — 22', 1240, 200, { rot: 3 });
  etiq(T(12, 55) + .5, T.fim(12) + .4, 'GUILHERME — 22?', 200, 200, { rot: -3 });
  impacto(T(16, 20), T.fim(16) + 1.0, '⏸ PAUSADO', { size: 160 });
  { const a = T(17, 28), b = T.fim(17) + .5; SFX.push([T(17, 35) - .2, 'risco'], [T(17, 36), 'tum']); const i = clip('perg', a, b, `<div class="pergb"><div class="pq1">QUEM É ESSE CARA?<i></i></div><div class="pq2">QUANTOS ANOS ELE TEM HOJE?</div></div>`);
    J.push(`tl.fromTo("#${i} .pq1",{opacity:0,y:-20},{opacity:1,y:0,duration:.3},${f2(a)});tl.fromTo("#${i} .pq1 i",{scaleX:0},{scaleX:1,duration:.3,ease:"power2.in"},${f2(T(17, 35) - .2)});tl.to("#${i} .pq1",{opacity:.45,duration:.2},${f2(T(17, 35))});tl.fromTo("#${i} .pq2",{opacity:0,scale:1.6},{opacity:1,scale:1,duration:.22,ease:"power4.in"},${f2(T(17, 36))});`);
    tremida(`#${i} .pq2`, T(17, 36) + .22); fadeOut(`#${i}`, b); R.push({ id: 'pergunta', a, b, r: [260, 130, 1660, 380] }); }
  ano(T(18, 22), T(18, 38) - .1, '1964'); ano(T(18, 38), T(18, 54) - .1, '1979'); ano(T(18, 54), T(18, 69), '1995');
  impacto(T(18, 76), T.fim(18) + .4, 'SEMPRE 17', { size: 160, cor: '#FFD45A' });
  impacto(T(19, 3), T.fim(19) + .7, 'IGUAL EU', { size: 170 });
  ano(T(20, 15), T(20, 40), '2008');
  lupa(T(21, 8), T(21, 17), 1250, 330, 230, 120);
  selo(T(21, 17), T.fim(21) + .5, 'EXISTE ATÉ HOJE', 700, 140);
  ficha(T(22, 29), T.fim(23) + .3, '???', ['APARÊNCIA: 17', 'IDADE REAL: ???'], { pisca: true, cor: '#FF5A5A' });
  { const i = impacto(T(25, 10), T.fim(25) + .3, 'ESPELHO?', { size: 120, top: 120 }); J.push(`tl.to("#${i} .impt",{opacity:.25,duration:.18,repeat:9,yoyo:true},${f2(T(25, 10) + .5)});`); }
  ficha(T(27, 4), T(27, 28) + .3, 'ELIAS', ['NASCIDO EM 1921', 'PAROU EM 1938', 'APARÊNCIA: 17', 'IDADE REAL: 110'], { cor: '#9FD8FF' });
  impacto(T(27, 29), T.fim(27) + .5, '110 ANOS', { size: 180, sub: 'Jeanne Calment — pessoa mais velha com idade comprovada: 122 anos' });
  { const a = T(30, 17), b = T.fim(30) + .5; const regras = [['REGRA 1', 'NUNCA FIQUE MAIS DE 7 ANOS', T(30, 17)], ['REGRA 2', 'NUNCA SEJA FOTOGRAFADO', T(30, 26)], ['REGRA 3', 'NUNCA AME NINGUÉM', T(30, 32)]];
    const i = clip('reg', a, b, regras.map(([r, t], k) => `<div class="regl" id="rg${n}_${k}"><b>${r}</b> — ${t}</div>`).join(''), 'left:60px;top:170px'); const k0 = n - 1;
    regras.forEach(([, , t], k) => { SFX.push([t, 'tum']); J.push(`tl.fromTo("#rg${k0}_${k}",{opacity:0,x:-60},{opacity:1,x:0,duration:.25,ease:"back.out(2)"},${f2(t)});`); tremida(`#rg${k0}_${k}`, t + .25, 10); });
    J.push(`tl.to("#rg${k0}_0,#rg${k0}_1",{opacity:.35,duration:.4},${f2(T(30, 32))});tl.to("#rg${k0}_2",{color:"#FF6A6A",scale:1.08,transformOrigin:"0% 50%",duration:.4},${f2(T(30, 33))});`); fadeOut(`#${i}`, b); R.push({ id: 'regras', a, b, r: [60, 170, 1100, 440] }); }
  // =============== ATO C/D ===============
  selo(T(33, 38), T.fim(33) + .3, '14 NOMES. 1 ROSTO.', 60, 160, { size: 54 });
  etiq(T(34, 10), T.fim(34) + .6, 'eles percebem', 1300, 240, { size: 54, rot: 2 });
  ano(T(35, 28), T.fim(35) + 1.0, '2036', { fica: false });
  contador(T(36, 4), T.fim(36) + .4, 'VISUALIZAÇÕES', [[T(36, 4), '1 MIL'], [T(36, 20), '12 MIL'], [T(36, 30), '150 MIL'], [T(36, 36), '900 MIL'], [T(36, 44), '8 MILHÕES'], [T(36, 47), '30 MILHÕES']], { x: 1380, y: 40 });
  selo(T(37, 7), T.fim(37) + .4, '1960', 60, 40, { cor: '#FF4A4A', borda: '#FF4A4A', size: 80 });
  impacto(T(38, 0), T(38, 5), 'ELES ACHARAM', { size: 150 });
  ficha(T(38, 26), T.fim(38) + .6, 'DRA. HELENA VIANA', ['LABORATÓRIO VIANA', 'PESQUISA DE LONGEVIDADE'], { cor: '#8FF0FF' });
  ficha(T(42, 9), T(42, 23), 'DONA LOURDES', ['82 ANOS'], { cor: '#F7A8C8' });
  lupa(T(42, 26), T.fim(42) + .3, 920, 700, 300, 90);
  selo(T(43, 3), T.fim(43) + .4, 'SEM CONTAR PRO ELIAS', 640, 140, { cor: '#FF8A8A', borda: '#FF5A5A' });
  impacto(T(47, 13), T(47, 23), 'TARDE DEMAIS', { size: 150 });
  lupa(T(48, 6), T(48, 18), 1080, 470, 150, 300);
  SFX.push([T(48, 30) + .1, 'caneta', 1.6]);
  impacto(T(49, 27), T.fim(49) + .9, 'ELIAS = PAI DA VÓ LOURDES', { size: 96, top: 140, cor: '#FFD45A' });
  // =============== ATO E ===============
  ano(T(53, 1), T(53, 25), '1960', { cor: '#FF4A4A' });
  impacto(T(53, 44), T.fim(53) + .4, '76 ANOS DE LONGE', { size: 140 });
  selo(T(56, 13), T.fim(56) + .3, 'PACIENTE 001 — 115 ANOS', 560, 140, { cor: '#C8F4FF', borda: '#8FF0FF', size: 52 });
  ficha(T(57, 2), T(57, 7) + 1.2, 'ELIAS', ['IDADE REAL: 115'], { cor: '#9FD8FF' });
  { const i = selo(T(59, 3), T.fim(59) + .3, 'REGRA 1 — FOGE', 60, 170, { cor: '#FF6A6A', borda: '#FF4A4A', size: 58 }); J.push(`tl.to("#${i} .selob",{opacity:.3,duration:.2,repeat:7,yoyo:true},${f2(T(59, 3) + .4)});`); }
  { const a = T(60, 5), b = T.fim(60) + .4; SFX.push([T(60, 10), 'risco']); const i = clip('risc', a, b, `<div class="riscb">76 ANOS<i></i></div>`, 'left:1300px;top:170px'); J.push(`tl.fromTo("#${i} .riscb",{opacity:0,scale:.5},{opacity:1,scale:1,duration:.25,ease:"back.out(3)"},${f2(a)});tl.fromTo("#${i} .riscb i",{scaleX:0},{scaleX:1,duration:.3,ease:"power2.in"},${f2(T(60, 10))});`); fadeOut(`#${i} .riscb`, b); R.push({ id: '76 riscado', a, b, r: [1300, 170, 1800, 300] }); }
  impacto(T(61, 8), T(61, 20), '<span style="color:#FF3030">●</span> AO VIVO — 30 MILHÕES', { size: 100, top: 140 });
  impacto(T(62, 27), T(62, 33), 'UMA CONDIÇÃO', { size: 140, top: 140 });
  comentarios(T(63, 12), T(64, 3) + .5, ['ELA SOLTOU!!!', 'ELA SOLTOU!!!', 'ABRIU A PORTA', 'CHORANDO AQUI', 'ELA SOLTOU!!!'], { dur: 2.4 });
  ficha(T(64, 3), T(64, 22), 'ELIAS', ['115 ANOS', 'VOLTANDO PRA CASA'], { cor: '#9FD8FF' });
  etiq(T(68, 22), T(68, 27) + .3, 'pai', 1250, 300, { size: 110, rot: -6 });
  selo(T(68, 27), T.fim(68) + .7, '76 ANOS DEPOIS', 660, 140, { size: 60 });
  { const a = T(70, 7), b = T(71, 8) + 2.6; SFX.push([a, 'pop'], [T(71, 5), 'vidro'], [T(71, 8), 'tum']); const i = clip('nreg', a, b, `<div class="nrb"><div class="nr2">REGRA 2</div><div class="nr1">NOVA REGRA 1 — FICAR</div></div>`, 'left:60px;top:170px');
    J.push(`tl.fromTo("#${i} .nr2",{opacity:0,x:-40},{opacity:1,x:0,duration:.3},${f2(a)});tl.to("#${i} .nr2",{rotation:14,y:260,opacity:0,duration:.6,ease:"power2.in"},${f2(T(71, 5))});tl.fromTo("#${i} .nr1",{opacity:0,scale:1.6},{opacity:1,scale:1,duration:.22,ease:"power4.in"},${f2(T(71, 8))});`);
    tremida(`#${i} .nr2`, T(71, 2), 10); tremida(`#${i} .nr1`, T(71, 8) + .22); fadeOut(`#${i}`, b); R.push({ id: 'regra nova', a, b, r: [60, 170, 900, 300] }); }
  impacto(T(72, 39), T.fim(72) + .9, 'NÃO É O TEMPO.<br>É O MEDO.', { size: 120, top: 280, lento: true });
  ano(T(73, 1), T(73, 19), '2036');
  selo(T(73, 2), T(73, 10), '4 GERAÇÕES', 700, 140, { size: 60 });
  ficha(T(73, 20), T.fim(73) + .4, 'GUILHERME', ['APARÊNCIA: 17', 'IDADE REAL: 27'], { lado: 'esq' });
  ficha(T(73, 25), T.fim(73) + .4, 'ELIAS', ['APARÊNCIA: 17', 'IDADE REAL: 115'], { cor: '#9FD8FF' });

  const css = `
@font-face{font-family:'Caveat';src:url('assets/fonts/caveat-700.woff2');font-weight:700}
.ano{position:absolute;left:40px;top:34px;perspective:700px}
.anob{transform-origin:0 0;display:inline-block;background:#120A04E6;border:3px solid;border-radius:14px;padding:6px 26px;box-shadow:0 0 34px #FF8A1E55,0 10px 30px #0008}
.anot{font:700 92px 'IBM Plex Mono',monospace;letter-spacing:.04em;text-shadow:0 0 18px currentColor,0 0 4px currentColor;line-height:1.05}
.fic{position:absolute;width:620px}
.ficb{background:#F6EFDDF2;border-left:12px solid;border-radius:10px;padding:14px 26px 16px;box-shadow:8px 10px 0 #0006;font-family:'IBM Plex Mono',monospace}
.fich{font:700 20px 'IBM Plex Mono',monospace;letter-spacing:.3em;color:#8A7A60}
.fict{font:700 56px 'IBM Plex Mono',monospace;color:#1A1A22;min-height:60px;line-height:1.1}
.ficl{font:700 40px 'IBM Plex Mono',monospace;color:#3A3A48;min-height:44px;margin-top:4px}
.imp{position:absolute;left:0;width:1920px;text-align:center}
.impt{display:inline-block;font-family:Inter;font-weight:900;line-height:1.02;letter-spacing:-.01em;-webkit-text-stroke:14px #000;paint-order:stroke fill;filter:drop-shadow(0 10px 18px #000a)}
.imps{font:700 34px Inter;color:#E8E3D8;margin-top:18px;text-shadow:0 2px 0 #000,0 0 14px #000}
.lupa{position:absolute}.lupa svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 6px #FF2A2A88)}
.etq{position:absolute}.etqb{display:inline-block;white-space:nowrap;background:#FFFDF4;border:3px solid #2A2A30;border-radius:10px;padding:4px 24px;font-family:Caveat;font-weight:700;color:#C8302A;box-shadow:5px 6px 0 #0005}
.selo{position:absolute}.selob{display:inline-block;white-space:nowrap;background:#0B0F18EE;border:4px solid;border-radius:14px;padding:8px 26px;font-family:Inter;font-weight:900;letter-spacing:.02em}
.selob.papel{background:#FFF3B8;box-shadow:6px 8px 0 #0006}
.cnt{position:absolute}.cntb{background:#0B0F18EE;border:3px solid #ffffff44;border-radius:18px;padding:8px 28px 10px;min-width:300px;text-align:center}
.cntl{font:700 26px 'IBM Plex Mono',monospace;letter-spacing:.16em;color:#FFB43A}.cntn{display:inline-block;font:900 76px Inter;color:#fff;line-height:1.05}
.com{position:absolute;inset:0;overflow:hidden}.comb{position:absolute;left:0;background:#fff;border-radius:24px;padding:10px 26px;font:800 44px Inter;color:#1A1E28;box-shadow:0 6px 20px #0007;white-space:nowrap}
.perg{position:absolute;left:0;top:130px;width:1920px;text-align:center}
.pq1{position:relative;display:inline-block;font:900 70px Inter;color:#fff;-webkit-text-stroke:10px #000;paint-order:stroke fill}.pq1 i{position:absolute;left:-10px;right:-10px;top:50%;height:12px;background:#FF3030;transform-origin:0 50%;border-radius:6px}
.pq2{font:900 96px Inter;color:#FFD45A;-webkit-text-stroke:12px #000;paint-order:stroke fill;margin-top:10px}
.manch{position:absolute;left:360px;top:120px;width:1200px}.manb{background:#EDE6D2;border:2px solid #1A1A1A;padding:14px 34px 18px;box-shadow:10px 12px 0 #0007;filter:grayscale(.3)}
.manh{font:700 22px 'IBM Plex Mono',monospace;letter-spacing:.2em;color:#5A5040;border-bottom:3px double #1A1A1A;padding-bottom:6px}.mant{font:900 54px/1.05 Fraunces;color:#111;margin-top:10px}
.reg{position:absolute}.regl{font:800 46px Inter;color:#fff;background:#0B0F18EE;border-left:10px solid #FF5A5A;border-radius:10px;padding:8px 24px;margin-bottom:14px;white-space:nowrap}.regl b{color:#FF8A8A}
.verso{position:absolute;left:0;top:130px;width:1920px;text-align:center}.versb{display:inline-block;min-width:200px;font:700 96px Caveat;color:#1E2A6A;background:#F6EFDDF2;border-radius:12px;padding:0 40px 6px;box-shadow:0 0 50px #FFD45A88}
.risc{position:absolute}.riscb{position:relative;display:inline-block;font:900 84px Inter;color:#fff;-webkit-text-stroke:10px #000;paint-order:stroke fill}.riscb i{position:absolute;left:-12px;right:-12px;top:48%;height:14px;background:#FF3030;transform:rotate(-6deg);transform-origin:0 50%;border-radius:7px}
.nreg{position:absolute}.nr2{display:inline-block;font:900 64px Inter;color:#FF6A6A;background:#0B0F18EE;border:4px solid #FF4A4A;border-radius:14px;padding:6px 26px}
.nrb{position:relative}.nr1{position:absolute;left:0;top:0;font:900 72px Inter;color:#7DF0A0;background:#0B0F18EE;border:4px solid #7DF0A0;border-radius:14px;padding:6px 30px;white-space:nowrap}
`;
  return { H, J, R, css, SFX };
}
