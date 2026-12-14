// Camada de tela de "E se você trocasse de corpo todo dia?" (1920x1080): linha do coração (ECG) entre os dias, cartão do DIA,
// cartão do CORPO (nome, idade, energia e dor), etiqueta fixa no canto, fichas de fato, contadores e os textos do final.
// Os tempos vêm da narração (criaT) ou dos planos 3D (comentários em src/tc_*.js), nada solto.
import { criaT } from './tempo.mjs';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Cor de cada dia (a mesma da luz das cenas 3D). */
export const COR = { 1: '#FF9A3C', 2: '#FF7AB6', 3: '#9DB4D6', 4: '#FFD23C', 5: '#5CD68A', 6: '#EAF3FF', 7: '#FFC94A' };
/** Os bipes da meia-noite (iguais aos planos 3D) e o volume de cada um (cresce a cada dia). */
export const BIPES = [[28.1, .35], [120.4, .35], [217.6, .5], [306.9, .95], [374.9, .6], [433.6, .7]];

export function envUI(W) {
  const T = criaT(W); const H = [], J = [], R = [], SFX = []; let n = 0; const id = (p) => `${p}${n++}`;
  const f2 = (x) => (+x).toFixed(2);
  const fadeOut = (sel, b, d = .3) => J.push(`tl.to("${sel}",{opacity:0,duration:${d}},${f2(b - d)});`);
  const clip = (cls, a, b, inner, style = '') => { const i = id(cls); H.push(`<div id="${i}" class="clip ${cls}" data-start="${f2(a)}" data-duration="${f2(b - a)}" style="${style}">${inner}</div>`); return i; };
  const tremida = (sel, t, f = 16) => J.push(`tl.to("${sel}",{keyframes:[{x:"+=${-f}",duration:.04},{x:"+=${2 * f}",duration:.04},{x:"+=${-1.5 * f}",duration:.04},{x:"+=${f}",duration:.04},{x:"+=${-f / 2}",duration:.04}]},${f2(t)});`);
  const pisca = (sel, a, b, per = .3, min = .2) => J.push(`tl.to("${sel}",{opacity:${min},duration:${per / 2},repeat:${Math.max(1, Math.floor((b - a) / per) * 2 - 1)},yoyo:true},${f2(a)});`);

  // ================= TEXTO IMPACTO (branco, contorno preto) =================
  const impacto = (a, b, txt, { top = 130, size = 120, cor = '#FFFFFF', lento = false, sub, som = true } = {}) => {
    const i = clip('imp', a, b, `<span class="impt" style="font-size:${size}px;color:${cor}">${txt}</span>${sub ? `<div class="imps">${esc(sub)}</div>` : ''}`, `top:${top}px`);
    if (som) SFX.push([a, lento ? 'swell' : 'tum']);
    if (lento) J.push(`tl.fromTo("#${i} .impt",{opacity:0,scale:1.08,filter:"blur(14px)"},{opacity:1,scale:1,filter:"blur(0px)",duration:.8,ease:"power2.out"},${f2(a)});`);
    else { J.push(`tl.fromTo("#${i} .impt",{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.16,ease:"power4.in"},${f2(a)});`); tremida(`#${i} .impt`, a + .16, 16); }
    if (sub) J.push(`tl.fromTo("#${i} .imps",{opacity:0,y:16},{opacity:1,y:0,duration:.35},${f2(a + .35)});`);
    fadeOut(`#${i}`, b, .3); const lin = txt.split('<br>').map((l) => l.replace(/<[^>]+>/g, '').length); const w = Math.min(1800, Math.max(...lin) * size * .62);
    R.push({ id: 'impacto ' + txt.replace(/<[^>]+>/g, ''), a, b, r: [960 - w / 2, top, 960 + w / 2, top + size * 1.15 * lin.length + (sub ? 70 : 0)] }); return i;
  };
  // ================= FICHA DE FATO (gota de sangue, fundo escuro, título vermelho) =================
  const gota = (c = '#E8323A') => `<svg class="gota" viewBox="0 0 40 52"><path d="M20 3C14 14 5 24 5 33a15 15 0 0 0 30 0C35 24 26 14 20 3z" fill="${c}" stroke="#fff" stroke-width="3"/><path d="M13 33a7 7 0 0 0 6 7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>`;
  const fato = (a, b, titulo, txt, { lado = 'dir', top = 150 } = {}) => {
    SFX.push([a, 'pagina']); const pos = lado === 'dir' ? `right:50px;top:${top}px` : `left:50px;top:${top}px`;
    const i = clip('fat', a, b, `<div class="fatb">${gota()}<div><div class="fath">${esc(titulo)}</div><div class="fatt">${esc(txt)}</div></div></div>`, pos);
    J.push(`tl.fromTo("#${i} .fatb",{opacity:0,x:${lado === 'dir' ? 60 : -60}},{opacity:1,x:0,duration:.3,ease:"power3.out"},${f2(a)});`); fadeOut(`#${i} .fatb`, b, .3);
    const h = 80 + 42 * Math.ceil(txt.length / 32); R.push({ id: 'fato ' + titulo, a, b, r: lado === 'dir' ? [1870 - 660, top, 1870, top + h] : [50, top, 710, top + h] });
  };
  // ================= PÍLULA (frase curta, amarela) =================
  const pilula = (a, b, txt, { top = 70, cor = '#FFD45A', tc = '#1B1420' } = {}) => {
    SFX.push([a, 'pop']); const i = clip('pil', a, b, `<span style="background:${cor};color:${tc}">${txt}</span>`, `top:${top}px`);
    J.push(`tl.fromTo("#${i} span",{opacity:0,y:20,scale:.9},{opacity:1,y:0,scale:1,duration:.35,ease:"back.out(2)"},${f2(a)});`); fadeOut(`#${i} span`, b);
    const w = Math.min(1600, txt.replace(/<[^>]+>/g, '').length * 30 + 100); R.push({ id: 'pilula ' + txt, a, b, r: [960 - w / 2, top, 960 + w / 2, top + 96] }); return i;
  };
  // ================= FLASH (tela inteira) =================
  const flash = (t, { pico = .1, sai = .5, cor = '#FFFFFF', max = 1 } = {}) => { const i = clip('fla', t - .02, t + pico + sai + .05, '', `background:${cor}`);
    J.push(`tl.fromTo("#${i}",{opacity:0},{opacity:${max},duration:${pico},ease:"power2.in"},${f2(t)});tl.to("#${i}",{opacity:0,duration:${sai},ease:"power2.out"},${f2(t + pico)});`); };
  // ================= LINHA DO CORAÇÃO (ECG) atravessando a tela =================
  const ecgPath = (w, y, picos, amp = 1) => { let d = `M0 ${y}`; const seg = w / picos;
    for (let k = 0; k < picos; k++) { const x = k * seg; d += ` L${f2(x + seg * .35)} ${y} L${f2(x + seg * .42)} ${f2(y - 18 * amp)} L${f2(x + seg * .47)} ${y} L${f2(x + seg * .52)} ${f2(y + 26 * amp)} L${f2(x + seg * .57)} ${f2(y - 150 * amp)} L${f2(x + seg * .63)} ${f2(y + 60 * amp)} L${f2(x + seg * .68)} ${y} L${f2(x + seg * .8)} ${f2(y - 30 * amp)} L${f2(x + seg * .88)} ${y}`; }
    return d + ` L${w} ${y}`; };
  const ecg = (a, { dur = .9, cor = '#5CFF8A', y = 540, picos = 3, amp = 1, fica = .5, largura = 10 } = {}) => {
    const b = a + dur + fica + .3; const k = n;
    const i = clip('ecg', a, b, `<svg viewBox="0 0 1920 1080" width="1920" height="1080"><path id="eg${k}" d="${ecgPath(1920, y, picos, amp)}" fill="none" stroke="${cor}" stroke-width="${largura}" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="filter:drop-shadow(0 0 10px ${cor}) drop-shadow(0 0 26px ${cor})"/></svg>`);
    J.push(`tl.to("#eg${k}",{attr:{"stroke-dashoffset":0},duration:${dur},ease:"none"},${f2(a)});`); fadeOut(`#${i}`, b, .3); return i;
  };

  // =========================================================================================================
  // ABERTURA — a linha verde passa e revela o rosto; título
  // =========================================================================================================
  { const a = 0, b = 1.5; const i = clip('revela', a, b, '', ''); J.push(`tl.fromTo("#${i}",{clipPath:"inset(0% 0% 0% 0%)"},{clipPath:"inset(0% 0% 0% 100%)",duration:1.2,ease:"none"},0);`);
    ecg(0, { dur: 1.2, fica: .1, picos: 2 }); SFX.push([.2, 'bipe', .35]); }
  impacto(.5, T(0, 'o guilherme') - .1, 'E SE VOCÊ TROCASSE<br>DE CORPO <span style="color:#5CFF8A">TODO DIA</span>?', { size: 92, top: 90, lento: true });
  // os cinco rostos: cada um com uma plaquinha da cor do seu dia
  [[7.8, 1, 'MOTORISTA'], [9.0, 2, 'ESTAGIÁRIA'], [10.6, 3, 'O VALENTÃO'], [12.3, 4, 'A MÃE DELE'], [13.8, 5, 'MÉDICA SEM DORMIR']].forEach(([t, d, txt], k, L) => {
    const b = k < L.length - 1 ? L[k + 1][0] : 16.1; const i = clip('pil', t + .15, b, `<span style="background:${COR[d]};color:#1B1420">${k + 1} · ${txt}</span>`, 'top:110px');
    J.push(`tl.fromTo("#${i} span",{opacity:0,scale:.6},{opacity:1,scale:1,duration:.25,ease:"back.out(3)"},${f2(t + .15)});`); fadeOut(`#${i} span`, b, .15); SFX.push([t + .15, 'pop']);
    R.push({ id: 'rostos', a: t + .15, b, r: [660, 110, 1260, 206] }); });
  impacto(T(0, 'um bipe') + .3, 30.0, 'BIP.', { size: 110, top: 150, cor: '#5CFF8A', som: false });

  // =========================================================================================================
  // DIAS: meia-noite (bipe + linha), flash da cor do dia, cartão DIA, cartão do CORPO e a etiqueta do canto
  // =========================================================================================================
  const DIA = [
    { d: 1, t: T(0, 'dia um'), corpo: T(0, 'valdir'), nome: 'VALDIR', info: '58 ANOS · MOTORISTA DA LINHA 12', en: 55, dor: 75, fim: 120.4 },
    { d: 2, t: 124.9, corpo: 136.8, nome: 'BIA', info: '19 ANOS · ESTAGIÁRIA DE ENFERMAGEM', en: 85, dor: 10, fim: 217.6, flash: 124.9 },
    { d: 3, t: 220.0, corpo: 230.4, nome: 'RAFA', info: '17 ANOS · O VALENTÃO DA ESCOLA', en: 40, dor: 35, fim: 306.9, flash: 218.2 },
    { d: 4, t: 310.0, corpo: T(18, 'dona sônia'), nome: 'DONA SÔNIA', info: 'MÃE DO RAFA · DOIS EMPREGOS', en: 15, dor: 70, fim: 374.9, flash: 309.3 },
    { d: 5, t: 375.6, corpo: T(23, 'cirurgiã'), nome: 'DRA. HELENA', info: 'CIRURGIÃ · 36 HORAS ACORDADA', en: 3, dor: 60, fim: 433.6, flash: 375.1 },
    { d: 6, t: 435.4, corpo: T(23, 'dona ana') + .3, nome: 'DONA ANA', info: '45 ANOS · A MÃE DELE', en: 20, dor: 90, fim: 545.9 },
    { d: 7, t: 551.1, corpo: 559.0, nome: 'GUILHERME', info: '17 ANOS · O PRÓPRIO CORPO', en: 25, dor: 80, fim: 603.4, flash: 551.1, vivo: true }];
  for (const D of DIA) {
    const c = COR[D.d];
    if (D.flash) flash(D.flash, { cor: c, pico: .08, sai: .6, max: D.d === 7 ? .55 : .8 });
    // cartão DIA: número grande na cor do dia + uma linha de coração embaixo
    { const a = D.t + .1, b = a + 2.3; const k = n;
      const i = clip('dia', a, b, `<div class="diab"><div class="dian" style="color:${c}">DIA ${D.d}</div><svg viewBox="0 0 600 60" width="600" height="60"><path id="dl${k}" d="M0 30 L240 30 L262 30 L272 8 L282 30 L292 44 L304 2 L316 54 L326 30 L600 30" fill="none" stroke="${c}" stroke-width="6" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg></div>`, 'top:120px');
      J.push(`tl.fromTo("#${i} .dian",{opacity:0,scale:1.6,letterSpacing:"0.4em"},{opacity:1,scale:1,letterSpacing:"0.04em",duration:.4,ease:"power3.out"},${f2(a)});tl.to("#dl${k}",{attr:{"stroke-dashoffset":0},duration:.7,ease:"power1.inOut"},${f2(a + .2)});`);
      fadeOut(`#${i}`, b, .35); SFX.push([a, 'dia']); R.push({ id: 'dia ' + D.d, a, b, r: [660, 120, 1260, 330] }); }
    // cartão do CORPO: à esquerda, com a "alma" do Guilherme em azul
    { const a = D.corpo, b = a + 3.6;
      const i = clip('corpo', a, b, `<div class="cpb" style="border-color:${c}"><div class="cph" style="background:${c}">CORPO DO DIA ${D.d}</div><div class="cpn"${D.nome.length > 9 ? ' style="font-size:60px"' : ''}>${esc(D.nome)}</div><div class="cpi">${esc(D.info)}</div>
        <div class="cpr"><span>ENERGIA</span><div class="cpt"><div class="cpf" style="width:${D.en}%;background:${D.en < 25 ? '#FF5A4A' : D.en < 50 ? '#FFC94A' : '#5CE08A'}"></div></div><b>${D.en}%</b></div>
        <div class="cpr"><span>DOR</span><div class="cpt"><div class="cpf" style="width:${D.dor}%;background:#E8323A"></div></div><b>${D.dor}%</b></div>
        <div class="cpa">${D.vivo ? '<i style="background:#5CE08A"></i>DE VOLTA. VIVO.' : '<i></i>ALMA: GUILHERME'}</div></div>`, 'left:46px;top:170px');
      J.push(`tl.fromTo("#${i} .cpb",{opacity:0,x:-80,rotationY:-40},{opacity:1,x:0,rotationY:0,duration:.45,ease:"back.out(1.6)"},${f2(a)});tl.fromTo("#${i} .cpf",{scaleX:0,transformOrigin:"0% 50%"},{scaleX:1,duration:.8,stagger:.2,ease:"power2.out"},${f2(a + .35)});`);
      fadeOut(`#${i} .cpb`, b, .35); SFX.push([a, 'cartao']); R.push({ id: 'corpo ' + D.nome, a, b, r: [46, 170, 606, 560] }); }
    // etiqueta fixa no canto: DIA n · NOME
    { const a = D.corpo + 3.7, b = D.fim - .2; if (b - a > 2) { const i = clip('can', a, b, `<span style="border-color:${c}"><b style="color:${c}">DIA ${D.d}</b> · ${esc(D.nome)}</span>`, 'left:36px;top:30px');
      J.push(`tl.fromTo("#${i} span",{opacity:0,x:-30},{opacity:1,x:0,duration:.3},${f2(a)});`); fadeOut(`#${i} span`, b, .3); R.push({ id: 'canto', a, b, r: [36, 30, 460, 92] }); } }
  }
  // a linha de cada meia-noite (o bipe cresce; o do dia 4 é tão alto que a tela treme)
  for (const [t, v] of BIPES.slice(1)) { const forte = v > .9; ecg(t - .05, { dur: .8, picos: 2, amp: forte ? 1.4 : 1, fica: .4, largura: forte ? 14 : 9 }); SFX.push([t, 'bipe', v]); if (forte) { flash(t + .05, { cor: '#5CFF8A', pico: .05, sai: .35, max: .35 }); } }
  SFX.push([BIPES[0][0], 'bipe', BIPES[0][1]]);   // o primeiro bipe (abertura), sem linha: o 3D mostra a luz verde
  // dia 6: o bipe não para (a linha atravessa devagar, presa)
  ecg(T(23, 'não para') - .2, { dur: 2.6, picos: 5, fica: .6, y: 600, cor: '#5CFF8A', largura: 7, amp: .7 });

  // =========================================================================================================
  // DIA 1 — ônibus
  // =========================================================================================================
  { const a = 75.2, b = 77.7; const i = clip('mor', a, b, `<div class="morb">MORREU <span id="mn${n}">1×</span></div>`, 'right:50px;top:120px'); const k = n - 1;
    [[75.4, '1×'], [76.15, '2×'], [76.9, '3×']].forEach(([t, v]) => { J.push(`tl.set("#mn${k}",{textContent:"${v}"},${f2(t)});tl.fromTo("#${i} .morb",{scale:1.35},{scale:1,duration:.25,ease:"back.out(3)"},${f2(t)});`); SFX.push([t, 'tique']); });
    J.push(`tl.fromTo("#${i} .morb",{opacity:0},{opacity:1,duration:.15},${f2(a)});`); fadeOut(`#${i} .morb`, b); R.push({ id: 'morreu', a, b, r: [1460, 120, 1870, 230] }); }
  // cronômetro dos 30 segundos
  { const a = 101.2, b = 104.2; const i = clip('cro', a, b, `<div class="crob"><svg viewBox="0 0 60 60"><circle cx="30" cy="34" r="22" fill="none" stroke="#fff" stroke-width="5"/><path d="M30 34V20" stroke="#FFD45A" stroke-width="5" stroke-linecap="round" id="cp${n}"/><rect x="24" y="4" width="12" height="7" rx="2" fill="#fff"/></svg><span id="cn${n}">0:00</span></div>`, 'right:50px;top:120px'); const k = n - 1;
    J.push(`tl.fromTo("#${i} .crob",{opacity:0,y:-20},{opacity:1,y:0,duration:.25},${f2(a)});(function(){var o={v:0},el=document.querySelector("#cn${k}");tl.fromTo(o,{v:0},{v:30,duration:2.4,ease:"none",immediateRender:false,onUpdate:function(){if(el)el.textContent="0:"+String(Math.floor(o.v)).padStart(2,"0");}},${f2(a + .2)});})();tl.fromTo("#cp${k}",{rotation:0,svgOrigin:"30 34"},{rotation:180,duration:2.4,ease:"none"},${f2(a + .2)});`);
    for (let k2 = 0; k2 < 10; k2++) SFX.push([a + .2 + k2 * .24, 'tique']); fadeOut(`#${i} .crob`, b); R.push({ id: 'crono', a, b, r: [1500, 120, 1870, 230] }); }
  impacto(T(8, 'trinta segundos'), T(8, 'naquela noite') - .1, '30 SEGUNDOS', { size: 150, cor: '#FFD45A', sub: 'GUARDA ESSE NÚMERO', top: 140 });

  // =========================================================================================================
  // DIA 2 — hemocentro, o vídeo
  // =========================================================================================================
  fato(T(10, 0), T(10, 'mas pouca') + .9, 'O NEGATIVO', 'Doador universal: pode ser usado em quase qualquer pessoa numa emergência');
  impacto(T(10, 'menos de'), 173.5, 'MENOS DE 2%', { size: 140, cor: '#FF5A4A', sub: 'DA POPULAÇÃO DOA SANGUE COM REGULARIDADE', top: 40 });
  // REC do vídeo da Bia
  { const a = T(10, 'gravou um vídeo') + .3, b = T.e(11, 'compartilha') + .3; const i = clip('rec', a, b, `<span><i></i>REC <b id="rc${n}">00:00</b></span>`, 'right:46px;top:30px'); const k = n - 1;
    J.push(`tl.fromTo("#${i} span",{opacity:0,scale:.6},{opacity:1,scale:1,duration:.25,ease:"back.out(3)"},${f2(a)});(function(){var o={v:0},el=document.querySelector("#rc${k}");tl.fromTo(o,{v:0},{v:${f2(b - a)},duration:${f2(b - a)},ease:"none",immediateRender:false,onUpdate:function(){if(el)el.textContent="00:"+String(Math.floor(o.v)).padStart(2,"0");}},${f2(a)});})();`);
    pisca(`#${i} i`, a + .3, b - .3, .8, .15); fadeOut(`#${i} span`, b); SFX.push([a, 'pop']); R.push({ id: 'rec', a, b, r: [1600, 30, 1874, 96] }); }
  // os requisitos que ela conta nos dedos
  { const a = T(11, 'dezesseis') - .2, b = T(11, 'vem pro') - .1; const it = [['16 ANOS OU MAIS', T(11, 'dezesseis')], ['MAIS DE 50 KG', T(11, 'pesa')], ['SANGUE O NEGATIVO', T(11, 'e é o negativo') + .2]];
    const i = clip('req', a, b, `<div class="reqb"><div class="reqh">PRA DOAR</div>${it.map(([s], k) => `<div class="reqi" id="rq${n}_${k}"><i>✓</i>${esc(s)}</div>`).join('')}</div>`, 'right:46px;top:130px'); const k = n - 1;
    J.push(`tl.fromTo("#${i} .reqb",{opacity:0,x:60},{opacity:1,x:0,duration:.3},${f2(a)});`); it.forEach(([, t], j) => { J.push(`tl.fromTo("#rq${k}_${j}",{opacity:0,x:30},{opacity:1,x:0,duration:.25,ease:"back.out(2)"},${f2(t)});`); SFX.push([t, 'check']); });
    fadeOut(`#${i} .reqb`, b); R.push({ id: 'requisitos', a, b, r: [1340, 130, 1874, 430] }); }
  impacto(T(11, 'é uma hora'), T.e(11, 'compartilha') + .2, '1 HORA <span style="color:#FFD45A">=</span> ATÉ <span style="color:#FF5A4A">4 VIDAS</span>', { size: 110, top: 130 });
  // seguidores → visualizações
  { const a = T(12, 'trezentos'), b = T(12, 'e à meia-noite') - .1; const tv = T(12, 'oitenta') - .6;
    const i = clip('views', a, b, `<div class="vwb"><svg viewBox="0 0 64 40"><path d="M2 20C12 6 22 2 32 2s20 4 30 18C52 34 42 38 32 38S12 34 2 20z" fill="none" stroke="#fff" stroke-width="4"/><circle cx="32" cy="20" r="9" fill="#fff"/></svg><div><div class="vwn" id="vw${n}">300</div><div class="vwl" id="vl${n}">SEGUIDORES</div></div></div>`, 'top:130px'); const k = n - 1;
    J.push(`tl.fromTo("#${i} .vwb",{opacity:0,y:-20},{opacity:1,y:0,duration:.3},${f2(a)});tl.set("#vl${k}",{textContent:"VISUALIZAÇÕES"},${f2(tv)});(function(){var o={v:0},el=document.querySelector("#vw${k}");tl.fromTo(o,{v:0},{v:80000,duration:${f2(Math.max(1, T(12, 'oitenta') + .6 - tv))},ease:"power2.in",immediateRender:false,onUpdate:function(){if(el)el.textContent=String(Math.round(o.v)).replace(/\\B(?=(\\d{3})+(?!\\d))/g,".");}},${f2(tv)});})();`);
    J.push(`tl.fromTo("#${i} .vwb",{scale:1},{scale:1.18,duration:.15,yoyo:true,repeat:1},${f2(T(12, 'oitenta') + .6)});`); SFX.push([a, 'pop'], [tv, 'sobe'], [T(12, 'oitenta') + .6, 'ding']);
    fadeOut(`#${i} .vwb`, b); R.push({ id: 'views', a, b, r: [660, 130, 1260, 260] }); }

  // =========================================================================================================
  // DIA 3 — o Rafa
  // =========================================================================================================
  { const a = T(12, 'palito'), b = T(13, 0) - .05; const i = clip('imp', a, b, `<span class="palito">PALITO</span>`, 'top:150px'); SFX.push([a, 'tum']);
    J.push(`tl.fromTo("#${i} .palito",{opacity:0,scale:2.4,rotation:-14},{opacity:1,scale:1,rotation:-6,duration:.2,ease:"power4.in"},${f2(a)});`); tremida(`#${i} .palito`, a + .2, 12); fadeOut(`#${i}`, b, .2); R.push({ id: 'palito', a, b, r: [660, 150, 1260, 320] }); }
  { const a = T(14, 'pro guilherme') + .2, b = T(15, 0) - .05; const i = clip('etq', a, b, `<div class="etqb">mensagem nunca enviada</div>`, 'left:70px;top:130px'); SFX.push([a, 'pop']);
    J.push(`tl.fromTo("#${i} .etqb",{opacity:0,scale:.5},{opacity:1,scale:1,duration:.3,ease:"back.out(3)"},${f2(a)});`); fadeOut(`#${i} .etqb`, b); R.push({ id: 'etq msg', a, b, r: [70, 130, 640, 220] }); }
  fato(T(17, 'menor de idade'), T(18, 0) + .3, 'TEM 16 OU 17 ANOS?', 'Pode doar sim, com autorização assinada pelo responsável');

  // =========================================================================================================
  // DIA 4 — PENA → RESPEITO
  // =========================================================================================================
  { const a = T(23, 'pena'), tr = T(23, 'respeito'), b = 373.6; const i = clip('imp', a, b, `<span class="impt pr1" style="font-size:150px;color:#B8C0CC">PENA</span><span class="impt pr2" style="font-size:150px;color:#FFC94A;position:absolute;left:0;right:0">RESPEITO</span>`, 'top:130px');
    J.push(`tl.set("#${i} .pr2",{opacity:0},0);tl.fromTo("#${i} .pr1",{opacity:0,y:20},{opacity:1,y:0,duration:.35},${f2(a)});tl.to("#${i} .pr1",{opacity:0,scaleX:.2,duration:.2},${f2(tr - .05)});tl.fromTo("#${i} .pr2",{opacity:0,scale:1.6},{opacity:1,scale:1,duration:.3,ease:"back.out(2)",immediateRender:false},${f2(tr)});`);
    fadeOut(`#${i}`, b, .3); SFX.push([a, 'swell'], [tr, 'brilho']); R.push({ id: 'pena', a, b, r: [560, 130, 1360, 310] }); }

  // =========================================================================================================
  // DIA 5 — a médica
  // =========================================================================================================
  impacto(T(23, 'trinta e seis') - .1, T(23, 'na mesinha') - .1, '36 HORAS ACORDADA', { size: 100, cor: '#FF8A5A', top: 650 });

  // =========================================================================================================
  // DIA 6 — a revelação
  // =========================================================================================================
  { const a = T(23, 'é ele mesmo'), b = a + 2.0; const i = clip('vinh', a, b, ''); J.push(`tl.fromTo("#${i}",{opacity:0},{opacity:1,duration:.12},${f2(a)});tl.to("#${i}",{opacity:.4,duration:.5,yoyo:true,repeat:1},${f2(a + .5)});`); fadeOut(`#${i}`, b, .4); SFX.push([a, 'dundun']); }
  // os cinco corpos em leque: era tudo pra se salvar
  { const a = 498.8, b = 501.4; const L = [[1, 'VALDIR'], [2, 'BIA'], [3, 'RAFA'], [4, 'SÔNIA'], [5, 'HELENA']];
    const i = clip('leque', a, b, L.map(([d, s], k) => `<div class="lqc" style="border-color:${COR[d]};transform:rotate(${(k - 2) * 9}deg) translateY(${Math.abs(k - 2) * 18}px)"><div class="lqd" style="background:${COR[d]}">DIA ${d}</div>${s}</div>`).join(''), 'top:120px');
    J.push(`tl.fromTo("#${i} .lqc",{opacity:0,y:-60,scale:.7},{opacity:1,y:0,scale:1,duration:.3,stagger:.2,ease:"back.out(2)"},${f2(a)});`); L.forEach((_, k) => SFX.push([a + k * .2, 'cartao']));
    fadeOut(`#${i}`, b, .3); R.push({ id: 'leque', a, b, r: [380, 120, 1540, 400] }); }
  // "o Rafa" no fim do dia 6: nada na tela (o 3D fala sozinho)

  // =========================================================================================================
  // DIA 7 — a fila, o milhão, os dominós
  // =========================================================================================================
  pilula(T(29, 'e lotado') - .1, T(29, 'o seu valdir') - .1, 'HEMOCENTRO LOTADO', { top: 120, cor: '#E8323A', tc: '#FFFFFF' });
  { const ws = [['6 CORPOS', T(31, 'seis corpos')], ['6 ESCOLHAS', T(31, 'seis escolhas')], ['1 VIDA', T(31, 'e uma vida')]]; const a = ws[0][1], b = T(32, 0) - .1;
    const i = clip('imp', a, b, `<span class="impt" style="font-size:96px;color:#fff">${ws.map(([s], k) => `<span class="sc${k}" style="${k === 2 ? 'color:#FFC94A' : ''}">${k ? '<span style="color:#fff">&nbsp;·&nbsp;</span>' : ''}${s}</span>`).join('')}</span>`, 'top:110px');
    ws.forEach(([, t], k) => { J.push(`tl.fromTo("#${i} .sc${k}",{opacity:0,scale:1.8},{opacity:1,scale:1,duration:.2,ease:"power4.in",immediateRender:${k === 0 ? 'true' : 'false'}},${f2(t)});`); SFX.push([t, k === 2 ? 'tumGrande' : 'tum']); });
    J.push(`tl.set("#${i} .sc1,#${i} .sc2",{opacity:0},0);`); fadeOut(`#${i}`, b, .4); R.push({ id: '6 corpos', a, b, r: [210, 110, 1710, 230] }); }

  // =========================================================================================================
  // FINAL — você
  // =========================================================================================================
  impacto(T(34, 'os seus trinta') , T(34, 'e agora') - .1, 'OS SEUS <span style="color:#FFD45A">30 SEGUNDOS</span>', { size: 100, top: 120, lento: true });
  impacto(T(34, 'quem seria'), T(34, 'e essa parte') - .1, 'QUEM VOCÊ <span style="color:#9FD8FF">IGNOROU</span>?', { size: 120, top: 120, lento: true });
  { const a = T(34, 'escreve'), b = T(34, 'e essa parte') - .1; const i = clip('cmt', a, b, `<div class="cmtb"><svg viewBox="0 0 100 90"><path d="M10 10h80v52H44l-20 18V62H10z" fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round"/><circle cx="32" cy="36" r="5" fill="#111"/><circle cx="50" cy="36" r="5" fill="#111"/><circle cx="68" cy="36" r="5" fill="#111"/></svg><span>ESCREVE O NOME NOS COMENTÁRIOS</span></div>`, 'top:700px');
    J.push(`tl.fromTo("#${i} .cmtb",{opacity:0,scale:.5},{opacity:1,scale:1,duration:.35,ease:"back.out(3)"},${f2(a)});`); fadeOut(`#${i} .cmtb`, b); SFX.push([a, 'pop']); R.push({ id: 'comenta', a, b, r: [400, 700, 1520, 820] }); }
  impacto(T(34, 'uma única'), T(34, 'e quem tem') - .1, '1 DOAÇÃO <span style="color:#E8323A">=</span> ATÉ 4 VIDAS', { size: 110, top: 80, sub: 'ISSO NÃO É FICÇÃO' });
  pilula(T(34, 'e quem tem'), T(34, 'se você pode') - .1, '16 OU 17 ANOS? PODE, COM AUTORIZAÇÃO DOS PAIS', { top: 80 });
  pilula(T(34, 'se você pode'), T(34, 'e marca') - .1, 'PROCURE O HEMOCENTRO MAIS PERTO ESSA SEMANA', { top: 80, cor: '#E8323A', tc: '#FFFFFF' });
  pilula(T(34, 'e marca'), T(34, 'você pode ser') - .1, 'MARQUE QUEM VAI COM VOCÊ ↓', { top: 80 });
  // o último bipe: a linha do coração passa embaixo, firme, até o fim
  { const a = 679.3, b = 684; const k = n; const i = clip('ecgf', a, b, `<svg viewBox="0 0 1920 120" width="1920" height="120"><path id="ef${k}" d="${ecgPath(1920, 80, 5, .45)}" fill="none" stroke="#5CFF8A" stroke-width="6" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="filter:drop-shadow(0 0 8px #5CFF8A)"/></svg>`, 'left:0;top:960px');
    J.push(`tl.to("#ef${k}",{attr:{"stroke-dashoffset":0},duration:4.2,ease:"none"},${f2(a)});`); for (let j = 0; j < 5; j++) SFX.push([a + (j + .57) * 4.2 / 5, 'bipe', j === 4 ? .7 : .45]); }

  // =========================================================================================================
  // CAMADA YOUTUBE: adesivos, onomatopeias, balões e listas nos trechos vazios (sempre presos à palavra falada)
  // =========================================================================================================
  const nz = (x) => String(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
  /** Início da frase no vídeo inteiro (primeira ocorrência depois de "apos" segundos). */
  const F = (frase, apos = 0) => { const Q = frase.split(/\s+/).map(nz); for (let i = 0; i + Q.length <= W.length; i++) { if (W[i].start < apos) continue; if (Q.every((q, j) => nz(W[i + j].text) === q)) return W[i].start; } throw new Error('F: "' + frase + '" não achado depois de ' + apos); };
  const IC = {
    alerta: '<svg viewBox="0 0 48 48"><path d="M24 4L45 42H3z" fill="#FFD23C" stroke="#1B1420" stroke-width="4" stroke-linejoin="round"/><path d="M24 17v12" stroke="#1B1420" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="35" r="3" fill="#1B1420"/></svg>',
    check: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#38D27A" stroke="#1B1420" stroke-width="4"/><path d="M13 25l7 7 15-15" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    x: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#FF4A4A" stroke="#1B1420" stroke-width="4"/><path d="M16 16l16 16M32 16L16 32" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>',
    coracao: '<svg viewBox="0 0 48 48"><path d="M24 42C6 30 4 18 12 12c5-4 10-2 12 3 2-5 7-7 12-3 8 6 6 18-12 30z" fill="#FF4A6A" stroke="#1B1420" stroke-width="4" stroke-linejoin="round"/></svg>',
    relogio: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#fff" stroke="#1B1420" stroke-width="4"/><path d="M24 12v13l8 5" fill="none" stroke="#1B1420" stroke-width="4" stroke-linecap="round"/></svg>',
    ideia: '<svg viewBox="0 0 48 48"><path d="M24 4a14 14 0 0 0-8 25v6h16v-6A14 14 0 0 0 24 4z" fill="#FFE45A" stroke="#1B1420" stroke-width="4"/><path d="M17 41h14" stroke="#1B1420" stroke-width="4" stroke-linecap="round"/></svg>',
    fone: '<svg viewBox="0 0 48 48"><rect x="13" y="3" width="22" height="42" rx="5" fill="#2A2E3A" stroke="#1B1420" stroke-width="3"/><rect x="16" y="9" width="16" height="28" rx="2" fill="#7FD0FF"/></svg>',
    gota: '<svg viewBox="0 0 40 52"><path d="M20 3C14 14 5 24 5 33a15 15 0 0 0 30 0C35 24 26 14 20 3z" fill="#E8323A" stroke="#1B1420" stroke-width="4"/></svg>',
    zzz: '<svg viewBox="0 0 48 48"><text x="4" y="40" font-family="Inter" font-weight="900" font-size="34" fill="#9FD8FF" stroke="#1B1420" stroke-width="3" paint-order="stroke">Zz</text></svg>',
  };
  let lado = 0;
  /** ADESIVO: cartão branco grosso, torto, que entra pulando, flutua e sai encolhendo. */
  const adesivo = (a, b, txt, { pos, top = 230, cor = '#FFFFFF', tc = '#1B1420', icone, sub, som = 'pop', rot } = {}) => {
    if (!(b > a + .8 && b - a < 14)) throw new Error('tempo ruim: ' + a + '→' + b);
    const dir = pos || (lado++ % 2 ? 'esq' : 'dir'); const r = rot ?? (dir === 'dir' ? 3 : -3);
    const st = dir === 'dir' ? `right:70px;top:${top}px` : dir === 'esq' ? `left:70px;top:${top}px` : `left:0;width:1920px;text-align:center;top:${top}px`;
    const i = clip('ade', a, b, `<div class="adeb" style="background:${cor};color:${tc};transform:rotate(${r}deg)">${icone ? IC[icone] : ''}<div><div class="adet">${txt}</div>${sub ? `<div class="ades">${sub}</div>` : ''}</div></div>`, st);
    J.push(`tl.fromTo("#${i} .adeb",{scale:0,rotation:${r * 4}},{scale:1,rotation:${r},duration:.42,ease:"back.out(2.6)"},${f2(a)});`);
    J.push(`tl.to("#${i} .adeb",{y:-10,duration:.9,repeat:${Math.max(1, Math.floor((b - a - .7) / .9))},yoyo:true,ease:"sine.inOut"},${f2(a + .42)});`);
    J.push(`tl.to("#${i} .adeb",{scale:0,opacity:0,duration:.22,ease:"back.in(2)"},${f2(b - .22)});`);
    if (som) SFX.push([a, som]);
    const w = Math.min(760, 150 + txt.replace(/<[^>]+>/g, '').length * 26), h = sub ? 150 : 100; const x0 = dir === 'dir' ? 1850 - w : dir === 'esq' ? 70 : 960 - w / 2;
    R.push({ id: 'adesivo ' + txt.replace(/<[^>]+>/g, ''), a, b, r: [x0, top, x0 + w, top + h] }); return i;
  };
  /** ONOMATOPEIA: palavra de quadrinho com estrela de explosão atrás, entra batendo e treme. */
  const onoma = (a, txt, { x = 1460, y = 330, cor = '#FFD23C', size = 96, dur = 1.3, rot = -8, som = 'tum', fundo = '#FF4A4A' } = {}) => {
    size = Math.min(size, Math.floor(300 / (txt.length * .62)));
    const b = a + dur; const pts = []; for (let k = 0; k < 24; k++) { const ang = k / 24 * Math.PI * 2, rr = k % 2 ? 120 : 200; pts.push(`${f2(220 + Math.cos(ang) * rr * 1.25)},${f2(200 + Math.sin(ang) * rr)}`); }
    const i = clip('ono', a, b, `<svg class="onos" viewBox="0 0 440 400"><polygon points="${pts.join(' ')}" fill="${fundo}" stroke="#1B1420" stroke-width="10" stroke-linejoin="round"/></svg><span class="onot" style="font-size:${size}px;color:${cor};-webkit-text-stroke-color:${/^#(1|2|0)/.test(cor) ? '#FFFFFF' : '#1B1420'}">${txt}</span>`, `left:${x - 220}px;top:${y - 200}px;transform:rotate(${rot}deg)`);
    J.push(`tl.fromTo("#${i} .onos",{scale:0,rotation:-40},{scale:1,rotation:0,duration:.25,ease:"back.out(3)"},${f2(a)});`);
    J.push(`tl.fromTo("#${i} .onot",{scale:2.4,opacity:0},{scale:1,opacity:1,duration:.18,ease:"power4.in"},${f2(a + .04)});`); tremida(`#${i} .onot`, a + .22, 10);
    J.push(`tl.to("#${i}",{scale:0,opacity:0,duration:.2,ease:"back.in(2)"},${f2(b - .2)});`);
    if (som) SFX.push([a, som]); R.push({ id: 'onoma ' + txt, a, b, r: [x - 250, y - 160, x + 250, y + 160] }); return i;
  };
  /** BALÃO de pensamento/fala (branco, rabinho), texto escrito à mão. */
  const balao = (a, b, txt, { x = 1350, y = 250, w = 520, pensa = true } = {}) => {
    if (!(b > a + .8 && b - a < 14)) throw new Error('tempo ruim: ' + a + '→' + b);
    const i = clip('bal', a, b, `<div class="balb" style="width:${w}px">${esc(txt)}</div>${pensa ? '<i class="bal1"></i><i class="bal2"></i>' : '<i class="balr"></i>'}`, `left:${x}px;top:${y}px`);
    J.push(`tl.fromTo("#${i}",{scale:0,transformOrigin:"20% 100%"},{scale:1,duration:.35,ease:"back.out(2.4)"},${f2(a)});`); fadeOut(`#${i}`, b, .25); SFX.push([a, 'pop']);
    R.push({ id: 'balao ' + txt, a, b, r: [x, y, x + w, y + 150] }); return i;
  };
  /** LISTA que vai entrando item por item (cada item no tempo da palavra). itens: [[t, texto, icone]] */
  const lista = (a, b, titulo, itens, { pos = 'dir', top = 200, cor = '#FFD23C' } = {}) => {
    if (!(b > a + .8 && b - a < 14)) throw new Error('tempo ruim: ' + a + '→' + b);
    const st = pos === 'dir' ? `right:60px;top:${top}px` : `left:60px;top:${top}px`;
    const i = clip('lis', a, b, `<div class="lisb" style="border-color:${cor}"><div class="lish" style="color:${cor}">${titulo}</div>${itens.map(([t, x, ic], k) => `<div class="lisi" id="li${n}_${k}">${IC[ic || 'check']}<span>${x}</span></div>`).join('')}</div>`, st);
    const base = n - 1; J.push(`tl.fromTo("#${i} .lisb",{opacity:0,x:${pos === 'dir' ? 80 : -80}},{opacity:1,x:0,duration:.3,ease:"power3.out"},${f2(a)});`);
    itens.forEach(([t], k) => { J.push(`tl.fromTo("#li${base}_${k}",{opacity:0,x:40,scale:.6,height:0,marginTop:0},{opacity:1,x:0,scale:1,height:58,marginTop:14,duration:.28,ease:"back.out(2.4)"},${f2(t)});`); SFX.push([t, 'check']); });
    fadeOut(`#${i} .lisb`, b, .3); const x0 = pos === 'dir' ? 1860 - 600 : 60; R.push({ id: 'lista ' + titulo, a, b, r: [x0, top, x0 + 600, top + 80 + 70 * itens.length] }); return i;
  };

  // ---------------- abertura ----------------
  adesivo(F('nunca nem uma vez') - .1, F('e por que todo') - .1, 'NUNCA NO PRÓPRIO CORPO?!', { icone: 'alerta', pos: 'dir', top: 240 });
  adesivo(F('um segundo antes'), F('ele ouvia o mesmo') + .2, '1 SEGUNDO ANTES…', { icone: 'relogio', pos: 'esq', top: 260 });
  // ---------------- dia 1 · Valdir ----------------
  onoma(F('dor nas costas'), 'AI!', { x: 1480, y: 330, size: 130, rot: -10 });
  onoma(F('é um bigode', 30) + .25, 'BIGODE?!', { x: 470, y: 330, size: 92, rot: 8, fundo: '#FF9A3C', cor: '#FFFFFF' });
  adesivo(F('mão grossa'), F('e no espelho do') - .1, 'MÃO DE QUEM TRABALHA', { sub: 'calo + aliança', icone: 'alerta', pos: 'dir', top: 240 });
  onoma(F('e no espelho do') + .7, 'PLOFT!', { x: 1450, y: 360, size: 100, rot: 10, fundo: '#FFFFFF', cor: '#FF4A4A' });
  adesivo(F('cinquenta e oito anos'), F('o nome dele') + .3, '17 ANOS → 58 ANOS', { pos: 'centro', top: 210, cor: '#FFD23C', som: 'tum' });
  onoma(F('buzinando'), 'BI-BIIIII!', { x: 1430, y: 330, size: 84, rot: -6, fundo: '#FFD23C', cor: '#1B1420' });
  adesivo(F('nunca tinha dirigido'), F('e agora tava sentado') + .2, 'JÁ DIRIGIU? NUNCA.', { icone: 'x', pos: 'esq', top: 240 });
  adesivo(F('tamanho de uma pizza'), F('com cinquenta pessoas'), 'VOLANTE TAMANHO PIZZA', { pos: 'dir', top: 240, cor: '#FFE45A' });
  adesivo(F('com cinquenta pessoas'), F('deixou o ônibus') - .1, '50 PESSOAS OLHANDO', { icone: 'relogio', pos: 'esq', top: 240 });
  onoma(F('subiu na calçada'), 'TRUMM!', { x: 1450, y: 330, size: 100, rot: 8 });
  onoma(F('quase levou um ponto'), 'SCRAAAPE!', { x: 470, y: 330, size: 78, rot: -8, fundo: '#FFD23C', cor: '#1B1420' });
  adesivo(F('não ter importância'), F('ele já tava fechando') + .1, 'GUARDA ESSE MOMENTO', { icone: 'alerta', pos: 'centro', top: 200, cor: '#FFD23C' });
  onoma(F('gritando pra esperar') + .2, 'ESPERA!!', { x: 1470, y: 320, size: 96, rot: 6, fundo: '#FF7AB6', cor: '#FFFFFF' });
  adesivo(F('olhou a menina'), F('e esperou') - .05, 'ESPERA OU VAI?', { pos: 'centro', top: 200, cor: '#FFFFFF', som: 'tique' });
  // ---------------- dia 2 · Bia ----------------
  onoma(F('unha pintada') + .1, 'UNHA PINTADA?!', { x: 1430, y: 330, size: 66, rot: -6, fundo: '#FF7AB6', cor: '#FFFFFF' });
  adesivo(F('celular desbloqueia'), F('e a tela mostra') + .3, 'DESBLOQUEADO PELO ROSTO', { icone: 'fone', pos: 'esq', top: 240 });
  adesivo(F('o lugar onde as pessoas'), F('e assim que o') + .2, 'HEMOCENTRO = ONDE SE DOA SANGUE', { icone: 'gota', pos: 'dir', top: 240 });
  adesivo(F('cirurgia marcada'), F('o sangue o negativo é') - .2, 'CIRURGIA EM 5 DIAS', { icone: 'relogio', pos: 'esq', top: 240, cor: '#FFDADA' });
  lista(F('ninguém atendia') - .2, F('até que ele teve') - .1, 'LIGAÇÕES', [[F('ninguém atendia'), 'NINGUÉM ATENDE', 'x'], [F('caixa postal'), 'CAIXA POSTAL', 'x'], [F('número errado'), 'NÚMERO ERRADO', 'x'], [F('achou que era golpe'), '"É GOLPE!"', 'x']], { pos: 'dir', top: 190, cor: '#FF7AB6' });
  onoma(F('teve uma ideia'), 'IDEIA!', { x: 1460, y: 330, size: 110, rot: 6, fundo: '#FFE45A', cor: '#1B1420', som: 'ding' });
  // ---------------- dia 3 · Rafa ----------------
  adesivo(F('pôster de time'), F('e no espelho a') - .1, 'QUARTO DE QUEM?', { pos: 'dir', top: 240, cor: '#C4D2EC' });
  onoma(F('não não não') + .1, 'NÃÃÃO!', { x: 1450, y: 330, size: 120, rot: -8, fundo: '#9DB4D6', cor: '#FFFFFF' });
  lista(F('que ninguém sabia') - .3, F('e no celular dele') - .1, 'O QUE NINGUÉM SABIA', [[F('geladeira'), 'GELADEIRA VAZIA', 'alerta'], [F('o pai tinha'), 'O PAI FOI EMBORA', 'alerta'], [F('a mãe trabalhava'), 'MÃE COM 2 EMPREGOS', 'alerta'], [F('lavando carro'), 'LAVA CARRO À NOITE', 'alerta']], { pos: 'dir', top: 190, cor: '#9DB4D6' });
  onoma(F('melhora de quê'), '?!', { x: 1480, y: 320, size: 160, rot: 8, fundo: '#9DB4D6', cor: '#FFFFFF' });
  lista(F('duas coisas') - .1, F('e ele dentro do corpo') + .2, 'A ESCOLA SÓ FALA DE', [[F('o vídeo viral'), 'O VÍDEO VIRAL', 'fone'], [F('tava faltando'), 'O GUILHERME SUMIDO', 'alerta']], { pos: 'esq', top: 190, cor: '#FFD23C' });
  onoma(F('não entendeu nenhuma') + .3, '??', { x: 1480, y: 320, size: 150, rot: -6, fundo: '#FFFFFF', cor: '#1B1420' });
  onoma(F('negativo ele foi direto') - .2, 'O NEGATIVO!', { x: 1430, y: 320, size: 70, rot: -6, fundo: '#E8323A', cor: '#FFFFFF', som: 'tumGrande' });
  adesivo(F('o guilherme levou o formulário'), F('foi dormir no colchão') + .1, 'FALTA 1 ASSINATURA', { icone: 'alerta', pos: 'esq', top: 240 });
  adesivo(F('maior inimigo dele'), F('e à meia-noite o bipe agora') - .2, 'NA CAMA DO INIMIGO', { icone: 'zzz', pos: 'dir', top: 240, cor: '#C4D2EC' });
  // ---------------- dia 4 · Dona Sônia ----------------
  onoma(F('com o pé doendo'), 'AI, O PÉ!', { x: 1460, y: 330, size: 84, rot: 8, fundo: '#FFD23C', cor: '#1B1420' });
  adesivo(F('comendo pão puro'), F('mãe eu deixei') - .1, 'CAFÉ DA MANHÃ: PÃO PURO', { pos: 'esq', top: 240, cor: '#FFF0C0' });
  adesivo(F('eu queria doar'), F('e o guilherme no corpo da mãe') + .3, 'ELE QUER DOAR!', { icone: 'gota', pos: 'dir', top: 240, som: 'ding' });
  onoma(F('assinou o papel'), 'ASSINADO!', { x: 1450, y: 330, size: 84, rot: -8, fundo: '#38D27A', cor: '#FFFFFF', som: 'check' });
  adesivo(F('orgulho de você'), F('que isso mãe') - .1, 'ORGULHO', { icone: 'coracao', pos: 'esq', top: 240, cor: '#FFE8F0' });
  adesivo(F('abraço desajeitado'), F('e o guilherme dentro daquele') + 1.0, 'ABRAÇO DESAJEITADO', { icone: 'coracao', pos: 'dir', top: 240 });
  // ---------------- dia 5 · Helena ----------------
  onoma(F('olho ardendo') - .2, 'BZZZT', { x: 1470, y: 320, size: 90, rot: -6, fundo: '#5CD68A', cor: '#FFFFFF' });
  onoma(F('doutora helena centro') - .1, 'DOUTORA HELENA!', { x: 470, y: 320, size: 56, rot: 6, fundo: '#FFFFFF', cor: '#1B1420', dur: 1.6 });
  adesivo(F('carta de demissão pronta'), F('ela ia largar') + 1.2, 'CARTA DE DEMISSÃO: PRONTA', { icone: 'alerta', pos: 'dir', top: 240, cor: '#FFDADA' });
  onoma(F('errando nome de remédio'), 'ERRO!', { x: 470, y: 330, size: 110, rot: -8, fundo: '#FF2A2A', cor: '#FFFFFF' });
  lista(F('apagou a carta') - .2, F('dormiu a tarde inteira') - .1, 'O QUE ELE FEZ', [[F('apagou a carta'), 'APAGOU A DEMISSÃO', 'check'], [F('ligou pra chefia'), 'PEDIU FOLGA', 'check'], [F('desligou o celular'), 'DESLIGOU O CELULAR', 'check'], [F('e foi pra casa'), 'FOI DORMIR', 'check']], { pos: 'dir', top: 190, cor: '#5CD68A' });
  onoma(F('dormiu a tarde inteira'), 'ZZZ…', { x: 1470, y: 330, size: 110, rot: 6, fundo: '#9FD8FF', cor: '#FFFFFF', som: 'swell' });
  // ---------------- dia 6 · Dona Ana ----------------
  lista(F('não sente dor') - .2, F('ele sente o cheiro') - .05, 'HOJE NÃO TEM', [[F('não sente dor'), 'DOR', 'x'], [F('nem bigode'), 'BIGODE', 'x'], [F('nem cabelo comprido'), 'CABELO COMPRIDO', 'x']], { pos: 'dir', top: 190, cor: '#EAF3FF' });
  adesivo(F('cheiro de álcool'), F('e escuta o bipe') - .1, 'CHEIRO DE HOSPITAL', { pos: 'esq', top: 240, cor: '#EAF3FF' });
  adesivo(F('nunca trocou de corpo'), F('o corpo dele tava') + .2, 'NÃO FOI POR ACASO', { icone: 'alerta', pos: 'centro', top: 200, cor: '#FFFFFF', som: 'swell' });
  adesivo(F('era o monitor'), F('dona ana a senhora') - .1, 'O BIPE = O CORAÇÃO DELE', { icone: 'coracao', pos: 'centro', top: 200, cor: '#DFFFE8', som: 'tumGrande' });
  adesivo(F('esperando o sangue'), F('e o guilherme no corpo da própria') + .3, 'SANGUE: AINDA NÃO CHEGOU', { icone: 'gota', pos: 'dir', top: 240, cor: '#FFDADA' });
  adesivo(F('tentando se salvar'), F('mas ainda faltava') + .2, 'ELE TAVA SE SALVANDO', { pos: 'centro', top: 200, cor: '#FFD23C', som: 'swell' });
  adesivo(F('às onze da noite'), F('alguém bateu') + .1, '23:00', { icone: 'relogio', pos: 'esq', top: 240 });
  onoma(F('alguém bateu na porta'), 'TOC TOC', { x: 1460, y: 330, size: 96, rot: -6, fundo: '#FFFFFF', cor: '#1B1420', som: null });
  adesivo(F('com um curativo no braço'), F('o rafa dona') + .2, 'CURATIVO NO BRAÇO = DOOU', { icone: 'gota', pos: 'esq', top: 240, cor: '#FFDADA' });
  onoma(F('meu sangue é o negativo'), 'O NEGATIVO!', { x: 1430, y: 320, size: 70, rot: 6, fundo: '#E8323A', cor: '#FFFFFF', som: 'tumGrande' });
  adesivo(F('só levantou e abraçou'), F('e à meia-noite pela') + .1, 'O MESMO ABRAÇO', { icone: 'coracao', pos: 'dir', top: 240 });
  // ---------------- dia 7 ----------------
  adesivo(F('a cirurgia deu certo'), F('na porta do quarto', 560) + .3, 'CIRURGIA: DEU CERTO', { icone: 'check', pos: 'esq', top: 240, cor: '#DFFFE8', som: 'ding' });
  adesivo(F('descansada'), F('a bia a estagiária') + .1, 'DRA. HELENA · DESCANSADA', { icone: 'check', pos: 'dir', top: 240, cor: '#DFFFE8' });
  adesivo(F('o seu valdir que ouviu'), F('e lá atrás') + .1, 'SEU VALDIR · NO ALMOÇO', { icone: 'check', pos: 'dir', top: 240, cor: '#FFE6C0' });
  adesivo(F('sem saber se podia'), F('engraçado menino') - .05, 'O RAFA TAMBÉM VEIO', { icone: 'coracao', pos: 'esq', top: 240 });
  adesivo(F('um residente sem experiência') - .2, F('e aí deitado') + .1, 'SE ELA TIVESSE IDO…', { icone: 'alerta', pos: 'dir', top: 240, cor: '#FFDADA' });
  onoma(F('para mano palito') + .3, 'PALITO!', { x: 1460, y: 330, size: 96, rot: -8, fundo: '#9DB4D6', cor: '#FFFFFF' });
  adesivo(F('quem ia acreditar'), F('mas ele aprendeu') + .1, 'QUEM IA ACREDITAR?', { pos: 'centro', top: 200, cor: '#FFFFFF', som: 'tique' });
  const css = `
@font-face{font-family:'Caveat';src:url('assets/fonts/caveat-700.woff2');font-weight:700}
.capg{top:868px!important}
.fla,.revela{position:absolute;inset:0}.revela{background:#000}
.ecg,.ecgf{position:absolute;left:0;top:0}
.vinh{position:absolute;inset:0;background:radial-gradient(ellipse at center,#0000 35%,#8A0008CC 100%)}
.imp{position:absolute;left:0;width:1920px;text-align:center}
.impt{display:inline-block;font-family:Inter;font-weight:900;line-height:1.05;letter-spacing:-.01em;-webkit-text-stroke:14px #000;paint-order:stroke fill;filter:drop-shadow(0 10px 18px #000a)}
.impt span{display:inline-block}
.imps{font:800 36px Inter;color:#F2EEE6;margin-top:14px;letter-spacing:.06em;-webkit-text-stroke:7px #000;paint-order:stroke fill}
.palito{display:inline-block;font:700 170px Caveat;color:#FF4A3A;-webkit-text-stroke:10px #000;paint-order:stroke fill;filter:drop-shadow(0 8px 12px #000a)}
.pil{position:absolute;left:0;width:1920px;text-align:center}
.pil span{display:inline-block;white-space:nowrap;font:900 50px/1.1 Inter;letter-spacing:-.01em;padding:16px 44px;border-radius:48px;border:5px solid #1B1420;box-shadow:0 8px 0 #1B142088;max-width:1600px}
.fat{position:absolute;width:660px}.fatb{display:flex;gap:18px;align-items:flex-start;background:#0A0E16EB;border:3px solid #E8323A88;border-radius:18px;padding:18px 24px 20px;box-shadow:0 10px 30px #0008}
.gota{width:46px;height:60px;flex:none;margin-top:2px;filter:drop-shadow(0 0 10px #E8323A88)}.fath{font:900 34px Inter;color:#FF5A5F;letter-spacing:.02em}.fatt{font:700 32px/1.22 Inter;color:#F2EEE6;margin-top:6px}
.dia{position:absolute;left:0;width:1920px;text-align:center}.diab{display:inline-block}
.dian{font:900 170px/1 Inter;-webkit-text-stroke:16px #000;paint-order:stroke fill;filter:drop-shadow(0 0 30px currentColor) drop-shadow(0 10px 14px #000a)}
.diab svg{display:block;margin:-4px auto 0;filter:drop-shadow(0 0 8px #000)}
.corpo{position:absolute;perspective:900px}
.cpb{width:560px;background:#0A0E16EE;border:4px solid;border-radius:22px;overflow:hidden;box-shadow:0 14px 40px #000a}
.cph{font:900 26px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:#1B1420;padding:8px 22px}
.cpn{font:900 76px/1 Inter;color:#fff;padding:14px 22px 0}
.cpi{font:800 25px Inter;color:#C9D2DE;padding:6px 22px 8px;letter-spacing:.02em}
.cpr{display:flex;align-items:center;gap:12px;padding:8px 22px}.cpr span{width:140px;font:800 24px 'IBM Plex Mono',monospace;color:#fff}.cpr b{width:70px;font:900 26px Inter;color:#fff;text-align:right}
.cpt{flex:1;height:22px;background:#ffffff1c;border-radius:11px;overflow:hidden}.cpf{height:100%;border-radius:11px}
.cpa{display:flex;align-items:center;gap:10px;font:900 24px Inter;color:#9FD8FF;padding:10px 22px 16px;letter-spacing:.06em}.cpa i{width:16px;height:16px;border-radius:50%;background:#5AB8FF;box-shadow:0 0 12px #5AB8FF}
.can{position:absolute}.can span{display:inline-block;font:900 32px Inter;color:#fff;background:#0A0E16D8;border:3px solid;border-radius:14px;padding:6px 20px;letter-spacing:.02em}
.mor,.cro,.rec,.req{position:absolute}
.morb{font:900 54px Inter;color:#fff;background:#0A0E16E6;border:4px solid #FF9A3C;border-radius:18px;padding:12px 28px}.morb span{color:#FF9A3C}
.crob{display:flex;align-items:center;gap:14px;font:900 70px 'IBM Plex Mono',monospace;color:#FFD45A;background:#0A0E16E6;border:4px solid #FFD45A;border-radius:18px;padding:8px 26px}.crob svg{width:64px;height:64px}
.rec span{display:inline-flex;align-items:center;gap:12px;font:900 36px Inter;color:#fff;background:#0A0E16D8;border-radius:12px;padding:6px 18px}.rec i{width:24px;height:24px;border-radius:50%;background:#FF2A2A;box-shadow:0 0 12px #FF2A2A}.rec b{font:700 30px 'IBM Plex Mono',monospace}
.reqb{width:520px;background:#0A0E16EB;border:3px solid #FF7AB6;border-radius:18px;padding:14px 22px 18px}.reqh{font:900 28px 'IBM Plex Mono',monospace;color:#FF7AB6;letter-spacing:.12em}
.reqi{display:flex;align-items:center;gap:14px;font:900 38px Inter;color:#fff;margin-top:12px}.reqi i{font-style:normal;width:48px;height:48px;border-radius:50%;background:#5CE08A;color:#0A0E16;text-align:center;line-height:50px;font-size:32px}
.views{position:absolute;left:0;width:1920px;text-align:center}.vwb{display:inline-flex;align-items:center;gap:22px;background:#0A0E16EB;border:3px solid #ffffff55;border-radius:22px;padding:12px 34px;text-align:left}.vwb svg{width:84px;height:52px}
.vwn{font:900 80px/1 Inter;color:#fff;min-width:330px}.vwl{font:800 26px 'IBM Plex Mono',monospace;color:#FF7AB6;letter-spacing:.12em}
.etq{position:absolute}.etqb{display:inline-block;white-space:nowrap;background:#FFFDF4;border:3px solid #2A2A30;border-radius:10px;padding:2px 22px;font:700 54px Caveat;color:#C8302A;transform:rotate(-3deg);box-shadow:5px 6px 0 #0005}
.leque{position:absolute;left:0;width:1920px;display:flex;justify-content:center;gap:18px}
.lqc{width:200px;height:230px;background:#0A0E16EE;border:4px solid;border-radius:18px;font:900 34px Inter;color:#fff;text-align:center;overflow:hidden;box-shadow:0 10px 26px #000a}.lqd{font:900 26px 'IBM Plex Mono',monospace;color:#1B1420;padding:10px 0;margin-bottom:58px}
.cmt{position:absolute;left:0;width:1920px;text-align:center}.cmtb{display:inline-flex;align-items:center;gap:24px;background:#0A0E16EE;border:3px solid #ffffff55;border-radius:28px;padding:12px 34px}.cmtb svg{width:90px;height:80px}.cmtb span{font:900 46px Inter;color:#fff}
.ade{position:absolute}.adeb{display:inline-flex;align-items:center;gap:16px;border:6px solid #1B1420;border-radius:22px;padding:14px 28px;box-shadow:8px 10px 0 #1B1420AA;white-space:nowrap}
.adeb svg{width:64px;height:64px;flex:none}.adet{font:900 46px/1.05 Inter;letter-spacing:-.01em;white-space:nowrap}.ades{font:800 30px Inter;opacity:.75;margin-top:4px}
.ono{position:absolute;width:440px;height:400px}.onos{position:absolute;inset:0;width:440px;height:400px;filter:drop-shadow(0 10px 0 #0006)}
.onot{position:absolute;left:0;top:0;width:440px;height:400px;display:flex;align-items:center;justify-content:center;font-family:Inter;font-weight:900;letter-spacing:-.02em;-webkit-text-stroke:12px #1B1420;paint-order:stroke fill;white-space:nowrap}
.bal{position:absolute}.balb{background:#fff;border:6px solid #1B1420;border-radius:60px;padding:24px 34px;font:700 54px/1.1 Caveat;color:#1B1420;box-shadow:6px 8px 0 #0005;text-align:center}
.bal1,.bal2,.balr{position:absolute;display:block;background:#fff;border:5px solid #1B1420;border-radius:50%}.bal1{width:40px;height:40px;left:60px;bottom:-46px}.bal2{width:22px;height:22px;left:34px;bottom:-78px}
.balr{width:0;height:0;border-radius:0;border:0;border-left:26px solid transparent;border-right:26px solid transparent;border-top:44px solid #1B1420;left:70px;bottom:-40px;background:none}
.lis{position:absolute}.lisb{width:600px;background:#0A0E16EE;border:5px solid;border-radius:22px;padding:16px 24px 20px;box-shadow:0 14px 34px #000a}.lish{font:900 30px 'IBM Plex Mono',monospace;letter-spacing:.1em}
.lisi{display:flex;align-items:center;gap:16px;margin-top:14px;font:900 44px Inter;color:#fff;white-space:nowrap}.lisi svg{width:54px;height:54px;flex:none}
`;
  return { H, J, R, css, SFX, T };
}
