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
`;
  return { H, J, R, css, SFX, T };
}
