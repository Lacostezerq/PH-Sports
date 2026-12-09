// Camada de tela de "E se você fosse um Deus por 5 dias?": cards de dia, contadores, textos de impacto, etiquetas, listas, relógio do dia 5
// com as falas que não estão na voz, e a lista de checagem. Todos os tempos vêm da narração (criaT), nada de número solto.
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
  const tremida = (sel, t, f = 16) => J.push(`tl.to("${sel}",{keyframes:[{x:"+=${-f}",duration:.04},{x:"+=${2 * f}",duration:.04},{x:"+=${-1.5 * f}",duration:.04},{x:"+=${f}",duration:.04},{x:"+=${-f / 2}",duration:.04}]},${f2(t)});`);

  // ---------- CARD DE ANO: bate grande no centro e encolhe pro canto superior esquerdo ----------
  const ano = (a, b, txt, { cor = '#FF8A1E', fica = true, gira } = {}) => {
    SFX.push([a, 'clique']); if (gira) gira.forEach(([t]) => SFX.push([t, 'tique']));
    const i = clip('ano', a, b, `<div class="anob" style="color:${cor};border-color:${cor}"><span class="anot">${esc(txt)}</span></div>`);
    const wC = [...txt].length * 58 + 60, sC = Math.min(2.6, 1700 / wC), xC = Math.round(920 - wC * sC / 2), yC = Math.round(400 - 115 * sC / 2);
    J.push(`tl.fromTo("#${i} .anob",{x:${xC},y:${yC},scale:${(sC * 1.23).toFixed(2)},opacity:0},{x:${xC},y:${yC},scale:${sC.toFixed(2)},opacity:1,duration:.12,ease:"power4.in"},${f2(a)});`);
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

  const FIM = T.fim;
  const fmtR = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
  // ---------- BALÃO DE FALA (falas do roteiro que não estão na voz) ----------
  const balao = (a, b, quem, txt, { x = 560, y = 120, cor = '#F7A8C8' } = {}) => {
    SFX.push([a, 'pop']); const i = clip('bal', a, b, `<div class="balb"><div class="baln" style="background:${cor}">${esc(quem)}</div><div class="balt">${esc(txt)}</div></div>`, `left:${x}px;top:${y}px`);
    J.push(`tl.fromTo("#${i} .balb",{opacity:0,scale:.6,y:20},{opacity:1,scale:1,y:0,duration:.3,ease:"back.out(2.5)"},${f2(a)});`); fadeOut(`#${i} .balb`, b);
    R.push({ id: 'balao ' + txt, a, b, r: [x, y, x + 800, y + 170] }); return i;
  };
  // ---------- LISTA DE CHECAGEM (✓ entrando um por um) ----------
  const checklist = (a, b, itens) => {
    const i = clip('reg', a, b, itens.map(([t], k) => `<div class="regl chk" id="ck${n}_${k}"><b>✓</b> ${esc(t)}</div>`).join(''), 'left:60px;top:150px'); const k0 = n - 1;
    itens.forEach(([, t], k) => { SFX.push([t, 'tum']); J.push(`tl.fromTo("#ck${k0}_${k}",{opacity:0,x:-60},{opacity:1,x:0,duration:.25,ease:"back.out(2)"},${f2(t)});tl.fromTo("#ck${k0}_${k} b",{scale:2.4},{scale:1,duration:.25,ease:"back.out(3)"},${f2(t + .1)});`); });
    fadeOut(`#${i}`, b); R.push({ id: 'checklist', a, b, r: [60, 150, 1100, 150 + 96 * itens.length] });
  };

  // ---------- LISTA RISCADA (cada tentativa entra e leva um ✗ vermelho) ----------
  const riscada = (a, b, itens, { titulo = '', x = 60, y = 190 } = {}) => {
    const i = clip('reg', a, b, (titulo ? `<div class="rgh">${esc(titulo)}</div>` : '') + itens.map(([t], k) => `<div class="regl rx" id="rx${n}_${k}">${esc(t)} <b>✗</b><i></i></div>`).join(''), `left:${x}px;top:${y}px`); const k0 = n - 1;
    J.push(`tl.fromTo("#${i}",{opacity:0},{opacity:1,duration:.2},${f2(a)});`);
    itens.forEach(([, t], k) => { SFX.push([t + .35, 'risco']); J.push(`tl.fromTo("#rx${k0}_${k}",{opacity:0,x:-60},{opacity:1,x:0,duration:.25,ease:"back.out(2)"},${f2(t)});tl.fromTo("#rx${k0}_${k} i",{scaleX:0},{scaleX:1,duration:.25},${f2(t + .35)});tl.fromTo("#rx${k0}_${k} b",{opacity:0,scale:2.4},{opacity:1,scale:1,duration:.25,ease:"back.out(3)"},${f2(t + .35)});`); });
    fadeOut(`#${i}`, b); R.push({ id: 'riscada', a, b, r: [x, y, x + 760, y + 60 + 96 * itens.length] });
  };
  // ---------- LISTA DE "VOLTOU" (↩ entrando um por um) ----------
  const voltou = (a, b, itens, { x = 1280, y = 190 } = {}) => {
    const i = clip('reg', a, b, itens.map(([t], k) => `<div class="regl rv" id="rv${n}_${k}"><b>↩</b> ${esc(t)}</div>`).join(''), `left:${x}px;top:${y}px`); const k0 = n - 1;
    itens.forEach(([, t], k) => { SFX.push([t, 'tique']); J.push(`tl.fromTo("#rv${k0}_${k}",{opacity:0,x:60},{opacity:1,x:0,duration:.25,ease:"back.out(2)"},${f2(t)});`); });
    fadeOut(`#${i}`, b); R.push({ id: 'voltou', a, b, r: [x, y, x + 560, y + 96 * itens.length] });
  };
  // ---------- RELÓGIO DO DIA 5 (digital verde, embaixo do card do dia; fica até o fim) ----------
  const relogio5 = (a, b, marcas) => {
    const i = clip('rel', a, b, `<div class="relb"><span class="rell">DIA 5</span><span class="reln" id="rl${n}">${marcas[0][1]}</span></div>`, 'left:40px;top:170px'); const c = `rl${n - 1}`;
    J.push(`tl.fromTo("#${i} .relb",{opacity:0,y:-20},{opacity:1,y:0,duration:.3},${f2(a)});`);
    marcas.forEach(([t, v, cor]) => { SFX.push([t, 'tique']); J.push(`tl.set("#${c}",{textContent:"${v}"},${f2(t)});tl.fromTo("#${c}",{scale:1.4},{scale:1,duration:.25},${f2(t)});${cor ? `tl.set("#${c}",{color:"${cor}"},${f2(t)});` : ''}`); });
    fadeOut(`#${i} .relb`, b); R.push({ id: 'relogio5', a, b, r: [40, 170, 420, 250] });
  };
  const pisca = (sel, a, b, per = .3) => J.push(`tl.to("${sel}",{opacity:.25,duration:${per / 2},repeat:${Math.max(1, Math.floor((b - a) / per) * 2 - 1)},yoyo:true},${f2(a)});`);
  // ---------- CONTAGEM GRANDE (1, 2, 3... no centro, batendo) ----------
  const conta = (a, b, marcas, { cor = '#FFFFFF', top = 130 } = {}) => {
    const i = clip('imp', a, b, `<span class="impt" id="ct${n}" style="font-size:150px;color:${cor}"></span>`, `top:${top}px`); const c = `ct${n - 1}`;
    marcas.forEach(([t, v]) => J.push(`tl.set("#${c}",{textContent:"${v}"},${f2(t)});tl.fromTo("#${c}",{scale:1.6,opacity:0},{scale:1,opacity:1,duration:.14,ease:"power4.in"},${f2(t)});`));
    fadeOut(`#${i}`, b, .2); R.push({ id: 'conta', a, b, r: [660, top, 1260, top + 190] });
  };
  // ---------- METRÔNOMO "100–120 POR MINUTO" ----------
  const metronomo = (a, b, { x = 1360, y = 150 } = {}) => {
    const i = clip('met', a, b, `<div class="metb"><div class="metn">100–120</div><div class="metl">POR MINUTO</div><div class="metp"><i></i></div><div class="metc">BRAÇO RETO <b>✓</b></div></div>`, `left:${x}px;top:${y}px`);
    J.push(`tl.fromTo("#${i} .metb",{opacity:0,scale:.7},{opacity:1,scale:1,duration:.3,ease:"back.out(2)"},${f2(a)});`);
    const per = 60 / 110; for (let t = a; t < b - .1; t += per) J.push(`tl.fromTo("#${i} .metp i",{scale:1.6,opacity:1},{scale:1,opacity:.5,duration:${(per * .8).toFixed(3)}},${f2(t)});`);
    fadeOut(`#${i} .metb`, b); R.push({ id: 'metronomo', a, b, r: [x, y, x + 480, y + 300] });
  };
  // ---------- PERGUNTA FINAL + COMENTÁRIO + INSCREVA-SE ----------
  const pergunta = (a, b, txt) => { const i = clip('imp', a, b, `<span class="impt" style="font-size:96px;color:#FFFFFF">${txt}</span>`, 'top:300px'); SFX.push([a, 'swell']);
    J.push(`tl.fromTo("#${i} .impt",{opacity:0,y:30,filter:"blur(10px)"},{opacity:1,y:0,filter:"blur(0px)",duration:.9,ease:"power2.out"},${f2(a)});`); fadeOut(`#${i}`, b, .3); R.push({ id: 'pergunta', a, b, r: [160, 300, 1760, 560] }); };
  const comentario = (a, b) => { const i = clip('cmt', a, b, `<div class="cmtb"><svg viewBox="0 0 100 90"><path d="M10 10h80v52H44l-20 18V62H10z" fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round"/><circle cx="32" cy="36" r="5" fill="#111"/><circle cx="50" cy="36" r="5" fill="#111"/><circle cx="68" cy="36" r="5" fill="#111"/></svg><span>COMENTA AQUI</span></div>`, 'left:0;top:620px'); SFX.push([a, 'pop']);
    J.push(`tl.fromTo("#${i} .cmtb",{opacity:0,scale:.5},{opacity:1,scale:1,duration:.35,ease:"back.out(3)"},${f2(a)});tl.to("#${i} svg",{scale:1.15,duration:.3,repeat:${Math.max(1, Math.floor((b - a - .4) / .3))},yoyo:true},${f2(a + .4)});`); fadeOut(`#${i} .cmtb`, b); R.push({ id: 'comentario', a, b, r: [700, 620, 1220, 760] }); };
  const inscreve = (a, b, tAperta) => { const i = clip('ins', a, b, `<div class="insb2"><span class="insx2">INSCREVA-SE</span><span class="insg"></span></div>`, 'left:0;top:600px'); SFX.push([a, 'pop'], [tAperta, 'whoomFraco']);
    J.push(`tl.fromTo("#${i} .insb2",{opacity:0,y:40},{opacity:1,y:0,duration:.35,ease:"back.out(2)"},${f2(a)});tl.to("#${i} .insx2",{scale:.9,background:"#7A7A7A",duration:.1},${f2(tAperta)});tl.set("#${i} .insx2",{textContent:"INSCRITO ✓"},${f2(tAperta + .1)});tl.to("#${i} .insx2",{scale:1,duration:.2},${f2(tAperta + .1)});tl.fromTo("#${i} .insg",{opacity:0,scale:.3},{opacity:1,scale:1.4,duration:.25},${f2(tAperta)});tl.to("#${i} .insg",{opacity:0,duration:.5},${f2(tAperta + .35)});`);
    fadeOut(`#${i} .insb2`, b); R.push({ id: 'inscreve', a, b, r: [660, 600, 1260, 760] }); };
  const dia = (a, b, n5, cor) => ano(a, b, `DIA ${n5} / 5`, { cor });

  // =============== ABERTURA ===============
  impacto(T(0, 0), T(0, 'Guilherme') - .1, 'E SE VOCÊ FOSSE UM<br>DEUS POR 5 DIAS?', { size: 112, top: 300 });
  impacto(T(0, 'primeiro'), T(0, 'segundo') - .05, 'DIA 1: SORVETE', { size: 110, top: 110, cor: '#F7A8C8' });
  impacto(T(0, 'segundo'), T(0, 'terceiro') - .05, 'DIA 2: HOSPITAL', { size: 110, top: 110, cor: '#9FD8FF' });
  impacto(T(0, 'terceiro'), T(0, 'quinto') - .05, 'DIA 3: O FUTURO', { size: 110, top: 110, cor: '#B8F0A8' });
  { const i = impacto(T(0, 'quinto'), T(0, 'dois') + .4, 'DIA 5: <span class="qq">???</span>', { size: 110, top: 110 }); pisca(`#${i} .qq`, T(0, 'quinto') + .3, T(0, 'dois')); }
  // =============== DIA 1 ===============
  dia(T(0, 'dia', 3), T(12, 'dia') - .05, 1, '#FFD45A');
  etiq(T(2, 'mesma') + .2, T(2, 'salve'), 'PROVA', 330, 180, { size: 60, rot: -4 });
  etiq(T(2, 'mesma') + .5, T(2, 'salve'), 'BILHETE', 1290, 180, { size: 60, rot: 3 });
  selo(T(2, 'torta') - .1, T(2, 'salve'), 'MESMA LETRA', 760, 700, { size: 54, cor: '#FFE7B8', borda: '#FF5A5A' });
  ficha(T(4, 'Sandra'), T(5, 0) + 1.5, 'DONA SANDRA', ['MÃE', 'ENFERMEIRA DO SAMU'], { cor: '#5E9FE6' });
  metronomo(T(5, 'cem'), T(6, 0));
  impacto(T(8, 0), T(8, 'ponto') - .1, 'GUARDA ESSA FRASE:<br><span style="color:#FFD45A">O QUE SALVA É MÃO</span>', { size: 84, top: 230, lento: true });
  contador(T(8, 'para'), T(8, 'escola'), 'DESEJOS', [[T(8, 'para'), '1'], [T(8, 'ônibus', 2), '2'], [T(8, 'quero'), '3']], { x: 1380, y: 40, cor: '#FFD45A' });
  contador(T(8, 'pensou'), T.fim(8) + .5, 'DESEJOS', [[T(8, 'pensou'), '3'], [T(8, 'sei'), '4']], { x: 1380, y: 40, cor: '#FFD45A' });
  // =============== DIA 2 ===============
  impacto(T(12, 'todos'), T(12, 'qualquer') + .6, 'PODERES: <span style="color:#FFD45A">TODOS</span>', { size: 110, top: 230 });
  dia(T(12, 'dia'), T(17, 'dia') - .05, 2, '#FFB43A');
  contador(T(12, 'em', 3), T(13, 0) + .3, 'PACIENTES', [[T(12, 'em', 3), '214'], ...rolagem(0, 0, [214, 0], T(12, 'em', 3) + .4, T(13, 0) - .4).map(([t, v]) => [t, String(v)])], { x: 1380, y: 40, cor: '#7DF0A0' });
  selo(T(15, 'mesma'), T(15, 'olha') - .1, 'BILHETE 2', 60, 190, { size: 48, cor: '#FFE7B8', borda: '#FF5A5A' });
  contador(T(15, 'contou'), T(16, 0) + .2, 'RISQUINHOS', [[T(15, 'contou'), '1'], ...rolagem(0, 0, [1, 347], T(15, 'contou') + .3, T(15, 'sete')).map(([t, v]) => [t, String(v)])], { x: 1380, y: 40, cor: '#FF4A4A' });
  impacto(T(15, 'sete'), T(16, 0) - .05, '347', { size: 300, top: 260, cor: '#FF3A3A' });
  { const i = impacto(T(16, 0) + .2, T(17, 0), '347 O QUÊ?', { size: 64, top: 200 }); tremida(`#${i} .impt`, T(16, 0) + 1.0, 8); }
  // =============== DIA 3 ===============
  dia(T(17, 'dia'), T(19, 'quatro') - .35, 3, '#FF7A3A');
  selo(T(17, 'relógio'), T.fim(17), 'DIA 5 — 23:58', 1400, 60, { size: 44, cor: '#B8F0A8', borda: '#3AC06A' });
  selo(T(19, 'você'), T(19, 'curou') - .1, 'BILHETE 3', 60, 190, { size: 48, cor: '#FFE7B8', borda: '#FF5A5A' });
  riscada(T(19, 'curou'), T(19, 'cada') - .1, [['CURAR', T(19, 'curou')], ['TRANCAR', T(19, 'impediu')], ['CORAÇÃO NOVO', T(19, 'deu')], ['VOLTAR NO TEMPO', T(19, 'aí')]], { x: 1100, y: 190 });
  impacto(T(19, 'trezentas'), T(19, 'ficou') - .3, '347 VEZES', { size: 180, top: 230, cor: '#FF3A3A' });
  // =============== DIA 4 ===============
  dia(T(19, 'quatro') - .3, T(26, 'dia') - .05, 4, '#FF4A2A');
  selo(T(19, 'perfeitos') - .1, T(20, 0) - .1, 'NORMAL ✓', 1340, 120, { size: 60, cor: '#7DF0A0', borda: '#3AC06A' });
  selo(T(19, 'perfeitos') + .5, T(20, 0) - .1, '...POR ENQUANTO', 1300, 230, { size: 46, cor: '#FFB0A0', borda: '#FF5A5A' });
  { const t0 = T(25, 0), i = clip('frs', t0, T(26, 'dia') - .1, `<div class="frsb">“${esc('alguma coisa que não precisasse do poder pra ficar')}”</div>`, 'left:0;top:260px');
    J.push(`tl.fromTo("#${i} .frsb",{opacity:0,y:14},{opacity:1,y:0,duration:.5},${f2(T(25, 'alguma') - .1)});tl.to("#${i} .frsb",{textShadow:"0 0 30px #FFD45A",duration:.6,repeat:5,yoyo:true},${f2(T(25, 'alguma') + .5)});`); fadeOut(`#${i} .frsb`, T(26, 'dia') - .1); R.push({ id: 'frase tiago', a: t0, b: T(26, 'dia'), r: [260, 260, 1660, 340] }); }
  // =============== DIA 5 ===============
  dia(T(26, 'dia'), T(34, 'meia*') + .8, 5, '#FF1A1A');
  relogio5(T(26, 'dia') + 1.4, T(37, 0), [[T(26, 'dia') + 1.4, '08:00'], [T(26, 'passou'), '12:40'], [T(26, 'foi', 2), '16:15'], [T(26, 'onze'), '23:30'], [T(26, 'onze', 2), '23:40'], [T(26, 'onze', 3), '23:50'], [T(26, 'nessa'), '23:57'], [T(28, 0), '23:58', '#FF3A3A'], [T(32, 'nove'), '23:59', '#FF3A3A'], [T(34, 'meia*'), '00:00', '#FFFFFF']]);
  impacto(T(30, 0) + .3, T(30, 'até') - .05, '347× <span style="color:#FFD45A">CURE ELA</span>', { size: 110, top: 280 });
  impacto(T(30, 'nada') + .2, T(30, 'pegou') + .3, 'DESSA VEZ: SEM PODER', { size: 100, top: 280, cor: '#FFFFFF' });
  conta(T(31, 0), T(32, 0), ['um', 'dois', 'três', 'quatro', 'cinco', 'seis'].map((w, k) => [T(31, k), String(k + 1)]));
  metronomo(T(32, 0), T(32, 'suor') + 1.5);
  conta(T(33, 0), T(33, 'volta'), [[T(33, 0), '28'], [T(33, 'nove') - .3, '29'], [T(33, 'trinta'), '30']], { cor: '#FFD45A' });
  voltou(T(34, 'buracos'), T(34, 'tudo') + .3, [['RUA', T(34, 'buracos')], ['POSTO', T(34, 'posto')], ['HOSPITAL', T(34, 'hospital')], ['CHUVA', T(34, 'chuva')], ['PROVA', T(34, 'provas')]]);
  impacto(T(34, 'menos'), T(34, 'peito') - .1, 'O QUE FICOU:', { size: 110, top: 280, cor: '#FFD45A', lento: true });
  impacto(T(38, 'massagem'), T(39, 0) + .3, 'O QUE FICOU: <span style="color:#FFD45A">AS MÃOS DELE</span>', { size: 88, top: 110 });
  // =============== FINAL ===============
  impacto(T(39, 'um'), T(39, 'três') - .15, 'UM DEUS PODE TUDO<br><span style="font-size:.62em;color:#FFD45A">MAS O QUE FICA É O QUE VOCÊ FAZ COM AS MÃOS</span>', { size: 100, top: 110, lento: true });
  ano(T(39, 'três'), T(39, 'primeira') + 1.5, '3 DIAS DEPOIS', { cor: '#FFFFFF', fica: false });
  contador(T(42, 'pegou'), T(42, 'ele', 2) + .3, 'RISQUINHOS', [[T(42, 'pegou'), '347']], { x: 1380, y: 40, cor: '#FF4A4A' });
  J.push(`tl.to(".cnt:last-of-type .cntn",{},0);`);
  impacto(T(42, 'nenhum'), T(42, 'ele', 2) + .2, '347 — FIM DO LOOP', { size: 90, top: 300, lento: true });
  pergunta(T(42, 'você'), T(42, 'escreve'), 'O QUE VOCÊ FARIA<br><span style="color:#FFD45A">QUE FICASSE?</span>');
  comentario(T(42, 'escreve'), T(42, 'inscreve') - .1);
  inscreve(T(42, 'inscreve'), T.fim(42) + 1.1, T(42, 'inscreve') + .9);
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
.cntl{font:700 26px 'IBM Plex Mono',monospace;letter-spacing:.16em;color:#FFB43A}.cntn{display:inline-block;white-space:nowrap;font:900 76px Inter;color:#fff;line-height:1.05}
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
.bal{position:absolute}.balb{position:relative;display:inline-block;max-width:800px;background:#FFFDF6;border:4px solid #1A1A22;border-radius:26px;padding:16px 30px 18px;box-shadow:6px 8px 0 #0007}
.balb:after{content:'';position:absolute;left:80px;bottom:-26px;border:14px solid transparent;border-top:22px solid #1A1A22}
.baln{display:inline-block;font:900 22px Inter;letter-spacing:.12em;color:#1A1A22;border-radius:8px;padding:2px 12px;margin-bottom:6px}
.balt{font:800 48px Inter;color:#1A1A22;line-height:1.1}
.regl.chk{border-left-color:#3AC06A}.regl.chk b{display:inline-block;color:#7DF0A0}
.rgh{font:700 26px 'IBM Plex Mono',monospace;letter-spacing:.16em;color:#FFB43A;margin-bottom:10px}
.regl.rx{position:relative;border-left-color:#FF4A4A}.regl.rx b{color:#FF4A4A;margin-left:10px}.regl.rx i{position:absolute;left:16px;right:70px;top:50%;height:8px;background:#FF3030;transform-origin:0 50%;border-radius:4px}
.regl.rv{border-left-color:#FFD45A}.regl.rv b{color:#FFD45A}
.rel{position:absolute}.relb{display:flex;align-items:center;gap:16px;background:#0A0F0CEE;border:3px solid #3AC06A88;border-radius:14px;padding:4px 22px}.rell{font:700 24px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:#9AD8A8}.reln{display:inline-block;font:700 60px 'IBM Plex Mono',monospace;color:#5CFF8A;text-shadow:0 0 16px currentColor}
.met{position:absolute}.metb{background:#0B0F18EE;border:3px solid #ffffff44;border-radius:20px;padding:14px 30px;text-align:center;width:420px}.metn{font:900 80px Inter;color:#fff;line-height:1}.metl{font:700 26px 'IBM Plex Mono',monospace;letter-spacing:.16em;color:#FFB43A}
.metp{height:70px;display:flex;align-items:center;justify-content:center}.metp i{display:block;width:44px;height:44px;border-radius:50%;background:#FF4A4A;box-shadow:0 0 24px #FF4A4A}.metc{font:800 34px Inter;color:#fff}.metc b{color:#7DF0A0}
.frs{position:absolute;left:0;width:1920px;text-align:center}.frsb{display:inline-block;font:700 64px Caveat;color:#FFF3C8;text-shadow:0 0 10px #000,0 3px 0 #000}
.qq{color:#FF3A3A}
.cmt{position:absolute;width:1920px;text-align:center}.cmtb{display:inline-flex;align-items:center;gap:24px;background:#0B0F18EE;border:3px solid #ffffff44;border-radius:28px;padding:14px 34px}.cmtb svg{width:110px;height:100px}.cmtb span{font:900 54px Inter;color:#fff}
.ins{position:absolute;width:1920px;text-align:center}.insb2{position:relative;display:inline-block}.insx2{display:inline-block;font:900 72px Inter;color:#fff;background:#E2202A;border-radius:22px;padding:22px 60px;box-shadow:0 10px 0 #7A0E14}
.insg{position:absolute;right:-30px;bottom:-30px;width:90px;height:90px;border-radius:50%;background:radial-gradient(circle,#FFF6C8 0,#FFD45A 35%,#FFD45A00 70%)}
`;
  return { H, J, R, css, SFX };
}
