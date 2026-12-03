// Camada de tela de "E se você ficasse bilionário?": fichas (máquina de escrever), contadores, cards de tempo, textos de impacto, etiquetas, balões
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

  // =============== ATO A — a herança ===============
  impacto(T(0, 0), T(0, 5) + .3, 'E SE VOCÊ FICASSE<br>BILIONÁRIO?', { size: 120, top: 300 });
  ficha(T(1, 0), T(1, 8) - .1, 'DR. PAULO', ['ADVOGADO DO ARMANDO'], { cor: '#C8D0DC' });
  contador(T(1, 8), FIM(1) + .4, 'HERANÇA', [[T(1, 8), 'R$ 0'], ...rolagem(0, 0, [0, 4e9], T(1, 8) + .05, T(1, 10)).map(([t, v]) => [t, fmtR(v)]), [T(1, 10), fmtR(4.3e9)]], { x: 1100, y: 40, cor: '#7DF0A0' });
  impacto(T(3, 13), T(3, 20) - .1, 'ACUSADO', { size: 130, top: 120, cor: '#FF5A5A' });
  impacto(T(3, 20), T(3, 25), 'PERDE TUDO', { size: 130, top: 120, cor: '#C8D0DC' });
  impacto(T(3, 33), FIM(3) + .4, 'POR QUÊ?', { size: 150, top: 120, lento: true });
  impacto(T(4, 6), FIM(4) + .2, '⏪ UMA SEMANA ANTES', { size: 96, top: 50 });
  // =============== ATO B — a vida antes ===============
  ficha(T(5, 0), T(5, 13), 'GUILHERME', ['19 ANOS', 'REPOSITOR', 'SALÁRIO MÍNIMO'], { cor: '#7DF0A0' });
  ficha(T(5, 15), T(5, 25), 'DONA CLÁUDIA', ['MÃE', 'DIARISTA'], { cor: '#F7A8C8', lado: 'esq' });
  etiq(T(6, 12), T(6, 22), 'VAL 12/03', 300, 260, { size: 52, rot: -5 });
  etiq(T(6, 15), T(6, 22), 'VAL 30/08', 1300, 340, { size: 52, rot: 4 });
  etiq(T(6, 18), T(6, 22), 'VAL 05/11', 760, 180, { size: 52, rot: -2 });
  ficha(T(7, 9), T(7, 21), 'SEU MANÉ', ['CLIENTE TODA QUARTA', 'COMPRA: 1 BANANA'], { cor: '#5E9FE6' });
  selo(T(10, 34), FIM(10) + .4, '3 SEMANAS SEM APARECER', 600, 140, { cor: '#FF9A8A', borda: '#FF5A5A', size: 52 });
  // =============== ATO C — o número ===============
  impacto(T(13, 0), FIM(13) + .3, 'COM B.', { size: 150, top: 120 });
  selo(T(14, 11), T(14, 21), 'R$ 1 MILHÃO POR DIA', 60, 140, { size: 56, cor: '#7DF0A0', borda: '#3AC06A' });
  etiq(T(16, 19), T(16, 26), 'a ficha não caiu', 1240, 220, { size: 56, rot: 3 });
  impacto(T(19, 3), FIM(19) + .9, 'BILIONÁRIO', { size: 170, top: 110, cor: '#FFD45A' });
  contador(T(20, 15), FIM(20) + .4, 'SEM FALAR NADA', [[T(20, 15), '00:00'], ...rolagem(0, 0, [0, 30], T(20, 16), T(20, 23)).map(([t, v]) => [t, String(v).padStart(2, '0') + ':00'])], { x: 1380, y: 40 });
  ano(T(21, 9), T(21, 22) - .1, 'SEMANA 1', { cor: '#FFD45A' });
  ano(T(21, 22), T(21, 37) - .1, 'SEMANA 2', { cor: '#FFD45A' });
  etiq(T(21, 33), T(21, 37), 'GUILHERME, 12 ANOS', 1180, 220, { size: 52, rot: 3 });
  ano(T(21, 37), T(21, 49), 'SEMANA 3', { cor: '#FFD45A' });
  ficha(T(21, 39), T(21, 49), 'TIAGO', ['REPOSITOR — BEBIDAS', 'MELHOR AMIGO'], { cor: '#A8F0B0' });
  balao(T(21, 54) + .2, T(22, 0) - .05, 'TIAGO', 'Mano, eu vou ter um banheiro só meu!', { cor: '#A8F0B0' });
  // =============== ATO D — a fama ===============
  ficha(T(24, 1), T(24, 12), 'RICARDO VITORINO', ['FILHO ÚNICO', '45 ANOS'], { cor: '#FF5A5A' });
  impacto(T(32, 0), T(32, 10), 'DEIXANDO DE SER<br>QUEM ERA', { size: 100, top: 120, lento: true });
  etiq(T(32, 36), FIM(32) + .5, 'RELÓGIO > CASA ANTIGA', 1100, 200, { size: 56, rot: 3 });
  // =============== ATO E — a queda ===============
  ficha(T(34, 0), T(34, 10), 'A DELEGADA', ['MANDADO DE BUSCA'], { cor: '#C8B4FF' });
  impacto(T(34, 13), FIM(34) + .5, 'SUSPEITO', { size: 150, top: 110, cor: '#FF5A5A' });
  balao(T(37, 37) + .2, T(37, 44), 'GUILHERME', 'Mãe, ninguém ficou.', { cor: '#9FD8FF' });
  balao(T(38, 0) + .3, T(38, 4) + .2, 'DONA CLÁUDIA', 'Eu fiquei. E o Tiago tá vindo aí com pão.', { cor: '#F7A8C8' });
  selo(T(39, 6), FIM(39) + .8, 'DÍVIDA: 1 PÃO DE QUEIJO (2024)', 640, 140, { cor: '#2A2A30', borda: '#2A2A30', papel: true, size: 46 });
  impacto(T(40, 21), T(40, 31), 'POR QUE ELE?', { size: 130, top: 110, lento: true });
  // =============== ATO F — as gravações ===============
  ficha(T(41, 19), FIM(41) + .3, 'SEU JORGE', ['GERENTE', '30 ANOS DE CASA'], { cor: '#FFC48A' });
  selo(T(45, 9), FIM(45) + .6, 'GRAVAÇÕES: 2 ANOS', 1300, 140, { size: 50 });
  impacto(T(50, 4), FIM(50) + .8, 'SEU MANÉ = ARMANDO', { size: 100, top: 110, cor: '#FFD45A' });
  checklist(T(52, 14), FIM(52) + .3, [['NUNCA PEDIU NADA', T(52, 14)], ['NUNCA FALOU DE DINHEIRO', T(52, 17)], ['NUNCA SOUBE QUEM ELE ERA', T(52, 21)]]);
  // =============== ATO G — a carta ===============
  ano(T(59, 18), T(59, 26), 'HÁ 60 ANOS', { cor: '#E8D8A8', fica: false });
  // =============== ATO H — o final ===============
  ano(T(64, 0), T(64, 6) + .1, '1 SEMANA DEPOIS', { cor: '#9FD8FF' });
  impacto(T(68, 1), FIM(68) + .6, 'TODA QUARTA', { size: 130, top: 110, cor: '#FFD45A', lento: true });
  selo(T(69, 24), T(70, 0), 'CORREDOR 7 — DE VOLTA', 60, 140, { size: 52, cor: '#E8FFE8', borda: '#3AC06A' });
  ficha(T(70, 27), FIM(70) + .3, 'GUILHERME', ['DONO DA REDE', 'DISFARÇADO'], { cor: '#5E9FE6' });
  impacto(T(71, 20), T(71, 33), 'O DIFÍCIL É CONTINUAR<br>SENDO VOCÊ', { size: 90, top: 90, lento: true });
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
`;
  return { H, J, R, css, SFX };
}
