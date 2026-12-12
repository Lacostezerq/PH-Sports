// Camada de tela de "E se você voltasse no tempo?" (1920x1080): o PAINEL DO VIAJANTE (dia, ano, linha do tempo com zoom out, pin fixo,
// medidor de ar), o SALTO NO TEMPO (flash + caça-níquel + CLAC), fichas de fato, textos de impacto, setas, lupa e o final.
// Todos os tempos vêm da narração (criaT), nada de número solto.
import { criaT } from './tempo.mjs';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Os dias da viagem: quantos anos atrás, o "ano" mostrado e a fórmula (dia 1 fica fora da regra). */
export const DIAS = {
  0: { anos: 0, ano: '2026', rot: 'HOJE' },
  1: { anos: 1, ano: '2025', rot: '1 ANO ATRÁS' },
  2: { anos: 4, ano: '2022', rot: '4 ANOS ATRÁS' },
  3: { anos: 8, ano: '2018', rot: '8 ANOS ATRÁS' },
  4: { anos: 16, ano: '2010', rot: '16 ANOS ATRÁS' },
  5: { anos: 32, ano: '1994', rot: '32 ANOS ATRÁS' },
  6: { anos: 64, ano: '1962', rot: '64 ANOS ATRÁS' },
  7: { anos: 128, ano: '1898', rot: '128 ANOS ATRÁS', f: '2<sup>7</sup> = 128' },
  8: { anos: 256, ano: '1770', rot: '256 ANOS ATRÁS', f: '2<sup>8</sup> = 256' },
  9: { anos: 512, ano: '1514', rot: '512 ANOS ATRÁS', f: '2<sup>9</sup> = 512' },
  10: { anos: 1024, ano: '1002', rot: '1.024 ANOS ATRÁS', f: '2<sup>10</sup> = 1.024' },
  11: { anos: 2048, ano: '22 a.C.', rot: '2.048 ANOS ATRÁS', f: '2<sup>11</sup> = 2.048' },
  12: { anos: 4096, ano: '2070 a.C.', rot: '4.096 ANOS ATRÁS', f: '2<sup>12</sup> = 4.096' },
  13: { anos: 8192, ano: '8 MIL', rot: 'ANOS ATRÁS', f: '2<sup>13</sup> = 8.192' },
  14: { anos: 16384, ano: '16 MIL', rot: 'ANOS ATRÁS', f: '2<sup>14</sup> = 16.384' },
  18: { anos: 262144, ano: '262 MIL', rot: 'ANOS ATRÁS', f: '2<sup>18</sup> = 262.144' },
  21: { anos: 2097152, ano: '2,1 MILHÕES', rot: 'DE ANOS ATRÁS', f: '2<sup>21</sup> = 2.097.152' },
  24: { anos: 16777216, ano: '16,8 MILHÕES', rot: 'DE ANOS ATRÁS', f: '2<sup>24</sup> = 16.777.216' },
  25: { anos: 33554432, ano: '33,5 MILHÕES', rot: 'DE ANOS ATRÁS', f: '2<sup>25</sup> = 33.554.432' },
  26: { anos: 67108864, ano: '67.108.864', rot: 'ANOS ATRÁS', f: '2<sup>26</sup> = 67.108.864' },
};
/** Momento de cada salto (início da palavra que anuncia o dia). */
export function saltos(T) {
  return [[1, T(3, 'acordou')], [2, T(6, 'dia dois')], [3, T(6, 'dia três')], [4, T(10, 'dia quatro')], [5, T(10, 'dia cinco')], [6, T(10, 'dia seis')],
    [7, T(12, 'dia sete')], [8, T(12, 'dia oito')], [9, T(12, 'dia nove')], [10, T(14, 'dia dez')], [11, T(14, 'dia onze')], [12, T(14, 'dia doze')], [13, T(14, 'dia treze')],
    [14, T(16, 0)], [18, T(16, 'dia dezoito')], [21, T(16, 'dia vinte e um')], [24, T(16, 'dia vinte e quatro')], [25, T(16, 'dia vinte e cinco')], [26, T(16, 'acordou com calor')]];
}

export function envUI(W) {
  const T = criaT(W); const H = [], J = [], R = [], SFX = []; let n = 0; const id = (p) => `${p}${n++}`;
  const f2 = (x) => (+x).toFixed(2);
  const FIM = T.fim(24) + 1.6;
  const fadeOut = (sel, b, d = .3) => J.push(`tl.to("${sel}",{opacity:0,duration:${d}},${f2(b - d)});`);
  const clip = (cls, a, b, inner, style = '') => { const i = id(cls); H.push(`<div id="${i}" class="clip ${cls}" data-start="${f2(a)}" data-duration="${f2(b - a)}" style="${style}">${inner}</div>`); return i; };
  const tremida = (sel, t, f = 16) => J.push(`tl.to("${sel}",{keyframes:[{x:"+=${-f}",duration:.04},{x:"+=${2 * f}",duration:.04},{x:"+=${-1.5 * f}",duration:.04},{x:"+=${f}",duration:.04},{x:"+=${-f / 2}",duration:.04}]},${f2(t)});`);
  const pisca = (sel, a, b, per = .3, min = .2) => J.push(`tl.to("${sel}",{opacity:${min},duration:${per / 2},repeat:${Math.max(1, Math.floor((b - a) / per) * 2 - 1)},yoyo:true},${f2(a)});`);

  // ================= TEXTO IMPACTO (branco, contorno preto, entra tremendo + TUM) =================
  const impacto = (a, b, txt, { top = 380, size = 140, cor = '#FFFFFF', lento = false, sub, som = true } = {}) => {
    const i = clip('imp', a, b, `<span class="impt" style="font-size:${size}px;color:${cor}">${txt}</span>${sub ? `<div class="imps">${esc(sub)}</div>` : ''}`, `top:${top}px`);
    if (som) SFX.push([a, lento ? 'swell' : 'tum']);
    if (lento) J.push(`tl.fromTo("#${i} .impt",{opacity:0,scale:1.08,filter:"blur(14px)"},{opacity:1,scale:1,filter:"blur(0px)",duration:1.0,ease:"power2.out"},${f2(a)});`);
    else { J.push(`tl.fromTo("#${i} .impt",{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.16,ease:"power4.in"},${f2(a)});`); tremida(`#${i} .impt`, a + .16, 18); }
    if (sub) J.push(`tl.fromTo("#${i} .imps",{opacity:0,y:16},{opacity:1,y:0,duration:.35},${f2(a + .4)});`);
    fadeOut(`#${i}`, b, .3); const lin = txt.split('<br>').map((l) => l.replace(/<[^>]+>/g, '').length); const w = Math.min(1700, Math.max(...lin) * size * .62); R.push({ id: 'impacto ' + txt.replace(/<[^>]+>/g, ''), a, b, r: [960 - w / 2, top, 960 + w / 2, top + size * 1.2 * lin.length + (sub ? 70 : 0)] }); return i;
  };
  // ================= FICHA DE FATO (livro, fundo escuro, título amarelo; no máximo 3 s) =================
  const fato = (a, titulo, txt, { lado = 'esq', top = 250, dur = 3 } = {}) => {
    const b = a + dur; SFX.push([a, 'pagina']);
    const livro = `<svg class="fliv" viewBox="0 0 64 52"><path d="M4 8c10-4 20-4 28 2v38c-8-6-18-6-28-2z" fill="#FFD45A"/><path d="M60 8c-10-4-20-4-28 2v38c8-6 18-6 28-2z" fill="#F2B83A"/><path d="M32 10v38" stroke="#7A5A10" stroke-width="2"/></svg>`;
    const pos = lado === 'dir' ? `right:50px;top:${top}px` : `left:50px;top:${top}px`;
    const i = clip('fat', a, b, `<div class="fatb">${livro}<div><div class="fath">${esc(titulo)}</div><div class="fatt">${esc(txt)}</div></div></div>`, pos);
    J.push(`tl.fromTo("#${i} .fatb",{opacity:0,x:${lado === 'dir' ? 60 : -60}},{opacity:1,x:0,duration:.3,ease:"power3.out"},${f2(a)});`); fadeOut(`#${i} .fatb`, b, .3);
    const h = 70 + 44 * Math.ceil(txt.length / 34); R.push({ id: 'fato ' + titulo, a, b, r: lado === 'dir' ? [1870 - 700, top, 1870, top + h] : [50, top, 750, top + h] });
  };
  // ================= ETIQUETA COM SETA (à mão, Caveat) =================
  const etiq = (a, b, txt, x, y, { rot = -3, size = 58, seta, cor = '#C8302A' } = {}) => {
    SFX.push([a, 'pop']); const s = { esq: '← ', dir: '', baixo: '', cima: '↑ ' }[seta] || ''; const s2 = { dir: ' →', baixo: ' ↓' }[seta] || '';
    const i = clip('etq', a, b, `<div class="etqb" style="transform:rotate(${rot}deg);font-size:${size}px;color:${cor}">${s}${esc(txt)}${s2}</div>`, `left:${x}px;top:${y}px`);
    J.push(`tl.fromTo("#${i} .etqb",{opacity:0,scale:.5},{opacity:1,scale:1,duration:.3,ease:"back.out(3)"},${f2(a)});`); fadeOut(`#${i} .etqb`, b);
    R.push({ id: 'etq ' + txt, a, b, r: [x, y, x + txt.length * size * .45 + 70, y + size + 30] }); return i;
  };
  // ================= LUPA (círculo vermelho desenhado + brilho) =================
  const lupa = (a, b, cx, cy, r = 150, { cor = '#FF3A2A', txt } = {}) => {
    SFX.push([a, 'brilho']); const w = r * 2 + 120;
    const i = clip('lupa', a, b, `<svg viewBox="0 0 ${w} ${w}" width="${w}" height="${w}"><circle cx="${w / 2}" cy="${w / 2}" r="${r}" fill="none" stroke="${cor}" stroke-width="12" stroke-dasharray="${(2 * Math.PI * r).toFixed(0)}" stroke-dashoffset="${(2 * Math.PI * r).toFixed(0)}" id="lp${n}" stroke-linecap="round"/><line x1="${w / 2 + r * .72}" y1="${w / 2 + r * .72}" x2="${w - 6}" y2="${w - 6}" stroke="${cor}" stroke-width="18" stroke-linecap="round" id="lc${n}"/></svg>${txt ? `<div class="lupt">${esc(txt)}</div>` : ''}`, `left:${cx - w / 2}px;top:${cy - w / 2}px;width:${w}px`);
    const k = n - 1; J.push(`tl.to("#lp${k}",{attr:{"stroke-dashoffset":0},duration:.4,ease:"power2.out"},${f2(a)});tl.fromTo("#lc${k}",{opacity:0},{opacity:1,duration:.2},${f2(a + .35)});tl.fromTo("#${i}",{scale:1.08},{scale:1,duration:.4,ease:"back.out(3)"},${f2(a + .35)});`);
    if (txt) J.push(`tl.fromTo("#${i} .lupt",{opacity:0,y:10},{opacity:1,y:0,duration:.3},${f2(a + .4)});`); fadeOut(`#${i}`, b, .25);
  };
  // ================= CONTA GRANDE (números trocando no centro) =================
  const conta = (a, b, marcas, { cor = '#FFFFFF', top = 380, size = 170, som = 'tique' } = {}) => {
    const i = clip('imp', a, b, `<span class="impt" id="ct${n}" style="font-size:${size}px;color:${cor}"></span>`, `top:${top}px`); const c = `ct${n - 1}`;
    marcas.forEach(([t, v, cc]) => { if (som) SFX.push([t, som]); J.push(`tl.set("#${c}",{innerHTML:${JSON.stringify(String(v))}${cc ? `,color:"${cc}"` : ''}},${f2(t)});tl.fromTo("#${c}",{scale:1.5,opacity:0},{scale:1,opacity:1,duration:.12,ease:"power4.in"},${f2(t)});`); });
    fadeOut(`#${i}`, b, .2); R.push({ id: 'conta', a, b, r: [460, top, 1460, top + size * 1.2] }); return c;
  };
  // ================= FLASH BRANCO (tela inteira) =================
  const flash = (t, { pico = .12, sai = .5, cor = '#FFFFFF', max = 1 } = {}) => { const i = clip('fla', t - .02, t + pico + sai + .05, '', `background:${cor}`);
    J.push(`tl.fromTo("#${i}",{opacity:0},{opacity:${max},duration:${pico},ease:"power2.in"},${f2(t)});tl.to("#${i}",{opacity:0,duration:${sai},ease:"power2.out"},${f2(t + pico)});`); };

  // =========================================================================================================
  // PAINEL DO VIAJANTE — fica do "dia zero" até a pergunta final
  // =========================================================================================================
  const S = saltos(T); const tP0 = T(0, 'dia zero'), tP1 = T(24, 'e você') - .1;
  const tDesc = T(10, 'dia vinte e seis');           // a descoberta: o "/ 26" aparece vermelho
  const tVolta = T(19, 0) - .1;                       // volta ao museu: DIA 0 / 2026 HOJE
  const tO2 = T(12, 'dia vinte e sete'), tO2fim = tVolta;
  // ---- linha do tempo: escala de cada dia (zoom out) ----
  const NICE = [2, 5, 10, 20, 50, 100, 200, 500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6, 2e6, 5e6, 1e7, 2e7, 5e7, 1e8];
  const fmtA = (v) => v >= 1e6 ? `${String(+(v / 1e6).toFixed(1)).replace('.', ',')} MI` : v >= 1e3 ? `${String(+(v / 1e3).toFixed(1)).replace('.', ',')} MIL` : `${v}`;
  const escala = (d) => { const a = DIAS[d].anos; if (d === 26) return 67108864; return NICE.find((x) => x >= a * 1.3) || 1e8; };
  const LW = 1240, LX = 600;                          // barra: x 600..1840 na tela
  const posX = (anos, span) => LW - Math.min(1, anos / span) * LW;
  const rotulos = (span, d) => [1, .75, .5, .25].map((q) => d === 26 && q === 1 ? 'CRETÁCEO' : fmtA(Math.round(span * q * 10) / 10) + (q === 1 ? '' : ''));
  const rotUni = (span) => span >= 1e6 ? 'MILHÕES DE ANOS' : span >= 1e3 ? 'MILHARES DE ANOS' : 'ANOS';
  {
    const sp0 = escala(1); const R0 = rotulos(sp0, 1);
    const ticks = [0, 1, 2, 3].map((k) => `<div class="lttk" style="left:${k * LW / 4}px"><i></i><span id="lt${k}">${R0[k]}</span></div>`).join('');
    const pin = `<svg class="pinI" viewBox="0 0 30 40"><path d="M15 2C8 2 3 7 3 14c0 9 12 24 12 24s12-15 12-24C27 7 22 2 15 2z" fill="#FF4A3A" stroke="#fff" stroke-width="2.5"/><circle cx="15" cy="14" r="5" fill="#fff"/></svg>`;
    const lung = `<svg class="o2s" viewBox="0 0 60 50"><path d="M28 6v16c0 4-3 6-6 4M32 6v16c0 4 3 6 6 4" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M22 14c-10 0-16 12-16 24 0 8 6 9 12 7 6-2 8-6 8-12V20c0-4-1-6-4-6zM38 14c10 0 16 12 16 24 0 8-6 9-12 7-6-2-8-6-8-12V20c0-4 1-6 4-6z" fill="currentColor"/></svg>`;
    const i = clip('pnl', tP0, tP1, `
      <div class="pdia" id="pd"><span class="pdl">DIA</span> <span class="pdn" id="pdn">0</span><span class="pdt" id="pdt"> / 26</span></div>
      <div class="pano" id="pa"><div class="pan" id="pan">2026</div><div class="pal" id="pal">HOJE</div><div class="paf" id="paf"></div></div>
      <div class="po2" id="po2">${lung}<div class="o2r"><div class="o2l">O<sub>2</sub> <span id="o2p">100%</span></div><div class="o2t"><div class="o2b" id="o2b"></div></div></div></div>
      <div class="pin" id="ppin">${pin}<span>PEIRÓPOLIS, UBERABA - MG</span></div>
      <div class="lt" id="plt"><div class="ltu" id="ltu">${rotUni(sp0)}</div><div class="ltb"></div>${ticks}<div class="lth"><i></i><span>HOJE</span></div><div class="ltd" id="ltd"></div><div class="ltm" id="ltm">DIA 26 — ELE TEM QUE ESTAR AQUI ↓</div></div>`);
    // entrada: pin grande no meio que encolhe pro canto; dia e ano entram
    J.push(`tl.set("#pa,#plt,#po2,#ltm",{opacity:0},0);tl.set("#pdt",{opacity:0},0);`);
    J.push(`tl.fromTo("#pd",{opacity:0,y:-30},{opacity:1,y:0,duration:.35,ease:"back.out(2)"},${f2(tP0)});`); SFX.push([tP0, 'clac']);
    J.push(`tl.fromTo("#ppin",{opacity:0,x:520,y:-480,scale:2.6},{opacity:1,x:520,y:-480,scale:2.6,duration:.3,ease:"back.out(2)"},${f2(tP0 + .9)});tl.to("#ppin",{x:0,y:0,scale:1,duration:.6,ease:"power3.inOut"},${f2(tP0 + 2.6)});`); SFX.push([tP0 + .9, 'pop']);
    J.push(`tl.to("#pa",{opacity:1,duration:.3},${f2(tP0 + .2)});`);
    // a linha do tempo aparece no dia 1
    J.push(`tl.fromTo("#plt",{opacity:0,y:30},{opacity:1,y:0,duration:.4},${f2(S[0][1] + .6)});tl.set("#ltd",{x:${LW}},0);`);
    // ---- cada salto ----
    let spAnt = sp0, dAnt = 0;
    const travaNum = (t, d, dur) => { const D = DIAS[d]; const pass = Math.max(4, Math.round(dur / .07)); const sd = (k) => { let s = 1 + k * 7 + d * 13; const out = []; for (let j = 0; j < String(D.ano).length; j++) { s = (s * 16807) % 2147483647; out.push(/[0-9]/.test(D.ano[j]) ? String(s % 10) : D.ano[j]); } return out.join(''); };
      for (let k = 0; k < pass; k++) { const tk = t + k * dur / pass; J.push(`tl.set("#pan",{textContent:"${sd(k)}"},${f2(tk)});tl.set("#pdn",{textContent:"${(d * 7 + k * 3) % 30}"},${f2(tk)});`); if (k % 2 === 0) SFX.push([tk, 'tiqueRoleta']); }
      J.push(`tl.set("#pan",{textContent:${JSON.stringify(D.ano)}},${f2(t + dur)});tl.set("#pdn",{textContent:"${d}"},${f2(t + dur)});tl.set("#pal",{textContent:${JSON.stringify(D.rot)}},${f2(t + dur)});`);
      J.push(`tl.set("#paf",{innerHTML:${JSON.stringify(D.f || '')}},${f2(t + dur)});`);
      J.push(`tl.fromTo("#pan,#pdn",{scale:1.45,color:"#FFE680"},{scale:1,color:"#FFFFFF",duration:.3,ease:"back.out(3)",immediateRender:false},${f2(t + dur)});`); tremida('#pa', t + dur, 10); SFX.push([t + dur, 'clac']); };
    for (const [d, t] of S) {
      const curto = d >= 10 && d <= 25; const longo = d === 26; const dur = longo ? 2.4 : curto ? .55 : .95;
      SFX.push([t, longo ? 'saltoLongo' : curto ? 'saltoCurto' : 'salto']);
      flash(t, longo ? { pico: .3, sai: 1.4 } : curto ? { pico: .08, sai: .35 } : { pico: .1, sai: .55 });
      if (longo) J.push(`tl.to("#pd",{scale:1.25,duration:.25,repeat:5,yoyo:true,transformOrigin:"0% 0%"},${f2(t - 1.6)});`);
      travaNum(t, d, dur);
      // zoom out da régua: o ponto corre pra esquerda na escala velha, a régua troca de escala e o ponto volta pro lugar novo
      const sp = escala(d), x0 = posX(DIAS[d].anos, spAnt), x1 = posX(DIAS[d].anos, sp);
      J.push(`tl.to("#ltd",{x:${x0.toFixed(0)},duration:${(dur * .5).toFixed(2)},ease:"power2.in"},${f2(t)});`);
      if (sp !== spAnt) { const Rr = rotulos(sp, d); J.push(`tl.to(".lttk span,#ltu",{opacity:0,scaleX:.4,duration:.12},${f2(t + dur * .5)});`); Rr.forEach((r, k) => J.push(`tl.set("#lt${k}",{textContent:${JSON.stringify(r)}},${f2(t + dur * .5 + .12)});`));
        J.push(`tl.set("#ltu",{textContent:${JSON.stringify(rotUni(sp))}},${f2(t + dur * .5 + .12)});tl.to(".lttk span,#ltu",{opacity:1,scaleX:1,duration:.2},${f2(t + dur * .5 + .12)});tl.to("#ltd",{x:${x1.toFixed(0)},duration:.35,ease:"power2.out"},${f2(t + dur * .5 + .12)});`); SFX.push([t + dur * .5, 'whooshCurto']); }
      else J.push(`tl.to("#ltd",{x:${x1.toFixed(0)},duration:.2},${f2(t + dur * .5)});`);
      spAnt = sp; dAnt = d;
    }
    // a descoberta: "/ 26" vermelho
    J.push(`tl.fromTo("#pdt",{opacity:0,scale:2},{opacity:1,scale:1,duration:.3,ease:"back.out(3)"},${f2(tDesc)});`);
    // "DIA 26 — ELE TEM QUE ESTAR AQUI": marcador no começo da régua (escala do dia 6 não chega lá: mostra seta no canto esquerdo)
    { const a = T(12, 'mas a pedra'); J.push(`tl.fromTo("#ltm",{opacity:0,y:-10},{opacity:1,y:0,duration:.3},${f2(a)});tl.to("#ltm",{opacity:0,duration:.3},${f2(T(12, 'talvez') - .2)});`); pisca('#ltm', a + .4, T(12, 'talvez') - .3, .4, .4); SFX.push([a, 'pop']); }
    // pin cresce e pisca: "sem sair de perto"
    { const a = T(12, 'sem sair'), b = T(12, 'andou') - .1; J.push(`tl.to("#ppin",{scale:1.6,x:110,y:-60,duration:.35,ease:"back.out(2)"},${f2(a)});tl.to("#ppin",{scale:1,x:0,y:0,duration:.35},${f2(b - .35)});`); pisca('#ppin .pinI', a + .3, b - .4, .3, .3);
      const i = clip('naoSai', a + .25, b, `<div class="nsb"><svg viewBox="0 0 400 260" width="320" height="208"><rect x="0" y="0" width="400" height="260" rx="18" fill="#E8E0C8"/><path d="M0 170 C120 150 200 200 400 160" stroke="#C8B88A" stroke-width="18" fill="none"/><path d="M190 0 C200 90 170 160 210 260" stroke="#C8B88A" stroke-width="12" fill="none"/><rect x="178" y="108" width="54" height="34" fill="#7A6A5A"/><circle cx="205" cy="125" r="78" fill="none" stroke="#FF3A2A" stroke-width="8" stroke-dasharray="14 8"/></svg><div class="nst">NÃO PODE SAIR DAQUI</div></div>`, 'left:60px;top:520px');
      J.push(`tl.fromTo("#${i} .nsb",{opacity:0,scale:.6,transformOrigin:"0% 100%"},{opacity:1,scale:1,duration:.35,ease:"back.out(2)"},${f2(a + .25)});`); fadeOut(`#${i} .nsb`, b); R.push({ id: 'naoSai', a, b, r: [60, 520, 400, 830] }); }
    // ---- MEDIDOR DE AR ----
    { const a = tO2; J.push(`tl.fromTo("#po2",{opacity:0,scale:1.8,x:-260,y:120},{opacity:1,scale:1.8,x:-260,y:120,duration:.35,ease:"back.out(2)"},${f2(a)});`); SFX.push([a, 'pop']);
      const nivel = (t, p, cor) => J.push(`tl.to("#o2b",{width:"${p}%",backgroundColor:"${cor}",duration:.5},${f2(t)});tl.set("#o2p",{textContent:"${p}%"},${f2(t + .25)});tl.to("#po2",{color:"${cor}",duration:.5},${f2(t)});`);
      J.push(`tl.set("#o2b",{width:"100%",backgroundColor:"#5CFF8A"},0);tl.set("#po2",{color:"#5CFF8A"},0);`);
      nivel(T(12, 'dia vinte e oito'), 90, '#9AFF5C'); nivel(T(12, 'dia vinte e nove'), 55, '#FFD45A'); nivel(T(12, 'dia trinta'), 8, '#FF3A2A');
      SFX.push([T(12, 'morrer'), 'respira']); pisca('#po2', T(12, 'morrer'), T(12, 'mas a pedra') - .1, .26, .25);
      // encolhe e fica cinza no canto, como ameaça
      J.push(`tl.to("#po2",{scale:1,x:0,y:0,color:"#8A8F98",opacity:.8,duration:.5},${f2(T(12, 'mas a pedra'))});tl.to("#o2b",{width:"100%",backgroundColor:"#8A8F98",duration:.5},${f2(T(12, 'mas a pedra'))});tl.set("#o2p",{textContent:""},${f2(T(12, 'mas a pedra'))});`);
      // bloco 7: "amanhã ele acordava 134 milhões" → volta grande e cai
      const b7 = T(18, 'amanhã'); J.push(`tl.to("#po2",{scale:1.8,x:-260,y:120,opacity:1,color:"#5CFF8A",duration:.4},${f2(b7)});tl.to("#o2b",{width:"100%",backgroundColor:"#5CFF8A",duration:.2},${f2(b7)});tl.set("#o2p",{textContent:"100%"},${f2(b7)});`);
      nivel(b7 + 1.2, 60, '#FFD45A'); nivel(b7 + 2.2, 25, '#FF8A3A'); nivel(T(18, 'mais nenhuma'), 5, '#FF3A2A'); pisca('#po2', T(18, 'mais nenhuma'), T(18, 'respirou') - .1, .26, .25);
      J.push(`tl.to("#po2",{scale:1,x:0,y:0,color:"#8A8F98",opacity:.8,duration:.5},${f2(T(18, 'respirou'))});tl.to("#o2b",{width:"100%",backgroundColor:"#8A8F98",duration:.5},${f2(T(18, 'respirou'))});tl.set("#o2p",{textContent:""},${f2(T(18, 'respirou'))});`);
      J.push(`tl.to("#po2",{opacity:0,duration:.3},${f2(tO2fim)});`); }
    // ---- VOLTA: DIA 0 / 2026 HOJE com CLAC, a régua volta inteira pra direita com whoosh ----
    { const t = tVolta + .1; SFX.push([t, 'clac'], [t + .1, 'whoosh']);
      J.push(`tl.set("#pdn",{textContent:"0"},${f2(t)});tl.set("#pan",{textContent:"2026"},${f2(t)});tl.set("#pal",{textContent:"HOJE"},${f2(t)});tl.set("#paf",{innerHTML:""},${f2(t)});tl.to("#pdt",{opacity:0,duration:.2},${f2(t)});`);
      J.push(`tl.fromTo("#pan,#pdn",{scale:1.5,color:"#7DF0A0"},{scale:1,color:"#FFFFFF",duration:.35,ease:"back.out(3)",immediateRender:false},${f2(t)});`); tremida('#pa', t, 12);
      const Rr = rotulos(sp0, 1); Rr.forEach((r, k) => J.push(`tl.set("#lt${k}",{textContent:${JSON.stringify(r)}},${f2(t + .1)});`)); J.push(`tl.set("#ltu",{textContent:"ANOS"},${f2(t + .1)});tl.to("#ltd",{x:${LW},duration:.6,ease:"power3.inOut"},${f2(t + .1)});`); }
    // ---- a falsa virada (acordou em 2026): zumbido curto e nada acontece + estrelinha ----
    { const t = T(24, 'acordou'); SFX.push([t, 'zumbidoCurto']); J.push(`tl.to("#pa",{x:-6,duration:.05,repeat:7,yoyo:true},${f2(t)});`);
      const i = clip('estr', t + .7, t + 3.2, '<span>★</span>', 'right:46px;top:24px'); J.push(`tl.fromTo("#${i} span",{opacity:0,scale:.2,rotation:-90},{opacity:1,scale:1,rotation:0,duration:.4,ease:"back.out(3)"},${f2(t + .7)});`); fadeOut(`#${i} span`, t + 3.2); SFX.push([t + .7, 'brilho']); }
    J.push(`tl.to("#${i}",{opacity:0,duration:.3},${f2(tP1 - .3)});`);
    R.push({ id: 'painel', a: tP0, b: tP1, r: [30, 26, 360, 140] }, { id: 'painel', a: tP0, b: tP1, r: [1460, 26, 1890, 200] }, { id: 'painel', a: tP0, b: tP1, r: [30, 1000, 1890, 1075] });
  }

  // =========================================================================================================
  // BLOCO 1 — abertura
  // =========================================================================================================
  impacto(T(0, 'sessenta'), T(0, 'com uma marca') - .05, '67 MILHÕES DE ANOS', { size: 130, top: 215 });
  impacto(T(0, 'formato'), T(0, 'com listra') - .05, 'UMA PEGADA DE TÊNIS?', { size: 120, top: 215 });
  // brilhos e lupa no rasgo (o plano 3D mostra a pegada no centro, rasgo à direita da tela)
  lupa(T(0, 'rasgo'), T(0, 'e bem do lado') + .3, 1150, 560, 140, { txt: 'O RASGO' });
  { const a = T(0, 'uns riscos'), b = T(0, 'o guilherme') - .05; const i = clip('imp', a, b, '<span class="impt qq" style="font-size:420px;color:#FFD45A">?</span>', 'top:160px'); SFX.push([a, 'tum']);
    J.push(`tl.fromTo("#${i} .impt",{opacity:0,scale:2.5,rotation:-20},{opacity:1,scale:1,rotation:0,duration:.25,ease:"back.out(2)"},${f2(a)});tl.to("#${i} .impt",{rotation:6,duration:.6,repeat:3,yoyo:true,ease:"sine.inOut"},${f2(a + .25)});`); fadeOut(`#${i}`, b);
    impacto(T(0, 'palavra') + .1, b, 'E UMA PALAVRA ESCRITA DO LADO', { size: 76, top: 760, som: false }); }
  flash(T(0, 'voltou no tempo'), { pico: .12, sai: .6 }); SFX.push([T(0, 'voltou no tempo'), 'salto']);
  conta(T(0, 'dobro'), T(0, 'e no final') + .2, [1, 2, 4, 8, 16, 32, 64, 128, 256, '512…'].map((v, k) => [T(0, 'dobro') + k * Math.min(.22, (T(0, 'e no final') - T(0, 'dobro')) / 10), v]), { size: 190, top: 330, som: 'tiqueRoleta' });
  // tela vermelha + pulmão se apagando, corte seco pro preto
  { const a = T(0, 'não ia mais'), b = T(0, 'dia zero') - .02; const i = clip('verm', a, b, `<svg class="pulm" viewBox="0 0 60 50" id="pl${n}"><path d="M28 6v16c0 4-3 6-6 4M32 6v16c0 4 3 6 6 4" stroke="#FF8A8A" stroke-width="3" fill="none"/><path d="M22 14c-10 0-16 12-16 24 0 8 6 9 12 7 6-2 8-6 8-12V20c0-4-1-6-4-6zM38 14c10 0 16 12 16 24 0 8-6 9-12 7-6-2-8-6-8-12V20c0-4 1-6 4-6z" fill="none" stroke="#FF8A8A" stroke-width="3"/></svg><div class="vermc" id="vc${n}"></div>`);
    SFX.push([a, 'respira']); J.push(`tl.fromTo("#${i}",{backgroundColor:"rgba(90,0,0,0)"},{backgroundColor:"rgba(90,0,0,.82)",duration:.6},${f2(a)});tl.fromTo("#${i} .pulm",{opacity:1,scale:1},{opacity:.0,scale:.85,duration:${f2(Math.max(.6, T(0, 'respirar') - a))},ease:"power1.in"},${f2(a + .2)});tl.set("#${i}",{backgroundColor:"#000"},${f2(T.e(0, 'respirar') + .05)});`); }

  fato(T(0, 'mais de setenta'), 'PEIRÓPOLIS', 'Fósseis do Cretáceo Superior, o fim da era dos dinossauros', { lado: 'dir', top: 320 });
  // =========================================================================================================
  // BLOCO 1b — guia, Tiago, toque
  // =========================================================================================================
  { const a = T(1, 'faz cada') + .5, b = T(3, 0) + .4; const i = clip('igual', a, b, `<svg viewBox="0 0 1920 1080" width="1920" height="1080"><path id="ig${n}" d="M640 640 C 800 520, 1120 520, 1280 640" stroke="#FFD45A" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="900" stroke-dashoffset="900"/><path d="M1250 600 l40 44 -58 10" stroke="#FFD45A" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round" class="igp"/><path d="M670 600 l-40 44 58 10" stroke="#FFD45A" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round" class="igp"/></svg><div class="igt">IGUAL?</div>`, 'left:0;top:0');
    const k = n - 1; J.push(`tl.to("#ig${k}",{attr:{"stroke-dashoffset":0},duration:.5},${f2(a)});tl.fromTo("#${i} .igp",{opacity:0},{opacity:1,duration:.2},${f2(a + .45)});tl.fromTo("#${i} .igt",{opacity:0,scale:2},{opacity:1,scale:1,duration:.2,ease:"back.out(2)"},${f2(a + .5)});`); SFX.push([a + .5, 'tum']); fadeOut(`#${i}`, b);
    R.push({ id: 'igual', a, b, r: [640, 380, 1280, 660] }); }
  impacto(T(3, 'dezesseis'), T.fim(3) + .7, '16?', { size: 200, top: 215, cor: '#FFD45A' });
  // =========================================================================================================
  // BLOCO 2 — dias 1 a 3
  // =========================================================================================================
  impacto(T(6, 'voltado'), T(6, 'ninguém') - .05, 'VOLTOU 1 ANO', { size: 110, top: 300 });
  impacto(T(6, 'quatro anos'), T(6, 'o celular') - .05, 'VOLTOU 4 ANOS', { size: 110, top: 300 });
  impacto(T(6, 'oito anos'), T(6, 'e foi aí') - .05, 'VOLTOU 8 ANOS', { size: 110, top: 300, cor: '#FF8A6A' });
  impacto(T(6, 'ele mesmo'), T.fim(6) + .8, 'ELE MESMO', { size: 170, top: 300 });
  // =========================================================================================================
  // BLOCO 3 — a conta
  // =========================================================================================================
  { const a = T(10, 'um ano'), b = T(10, 'dia quatro') - .05, tq = T(10, 'quatro anos'), t8 = T(10, 'oito anos'), td = T(10, 'tava dobrando');
    const i = clip('cnt3', a, b, `<div class="c3"><span id="c3a">1</span><i id="c3s1">→</i><span id="c3b">4</span><i id="c3s2">→</i><span id="c3c">8</span><i id="c3s3">→</i><span id="c3d" class="fan">16</span><i id="c3s4">→</i><span id="c3e" class="fan">32</span><i id="c3s5">→</i><span id="c3f" class="fan">64</span></div><div class="c3x" id="c3x">×2</div><div class="c3x2" id="c3x2">×2</div><div class="c3x3" id="c3x3">×2</div>`, 'left:0;top:250px');
    J.push(`tl.set("#${i} span,#${i} i,#c3x,#c3x2,#c3x3",{opacity:0},${f2(a)});`);
    [[a, '#c3a'], [tq - .1, '#c3s1'], [tq, '#c3b'], [t8 - .1, '#c3s2'], [t8, '#c3c']].forEach(([t, s]) => { J.push(`tl.fromTo("${s}",{opacity:0,y:30},{opacity:1,y:0,duration:.25,ease:"back.out(2)"},${f2(t)});`); if (s.length === 4) SFX.push([t, 'tique']); });
    J.push(`tl.fromTo("#c3x",{opacity:0,scale:2},{opacity:1,scale:1,duration:.2},${f2(td - .4)});`); SFX.push([td - .4, 'pop']);
    [['#c3s3', '#c3d', '#c3x2'], ['#c3s4', '#c3e', '#c3x3'], ['#c3s5', '#c3f']].forEach(([s, v, x], k) => { const t = td + .5 + k * .35; J.push(`tl.fromTo("${s},${v}",{opacity:0},{opacity:.55,duration:.2},${f2(t)});`); if (x) J.push(`tl.fromTo("${x}",{opacity:0},{opacity:.7,duration:.2},${f2(t)});`); SFX.push([t, 'tique']); });
    fadeOut(`#${i}`, b); R.push({ id: 'conta3', a, b, r: [260, 250, 1660, 560] });
    impacto(td, b, 'TÁ DOBRANDO', { size: 130, top: 600 }); }
  fato(T(10, 'tetra') - .2, '1994', 'Brasil tetracampeão mundial', { lado: 'dir', top: 320 });
  fato(T(10, 'bicampeão') - .2, '1962', 'Brasil bicampeão no Chile', { lado: 'dir', top: 320 });
  impacto(T(10, 'dia vinte e seis'), T(10, 'a idade') - .05, 'DIA 26 = <span style="color:#FF4A3A">67 MILHÕES</span> DE ANOS', { size: 96, top: 360 });
  impacto(T.e(11, 'minha') + .25, T(12, 0) + .2, 'A PEGADA É DELE', { size: 150, top: 330 });
  // =========================================================================================================
  // BLOCO 4 — o plano e as primeiras eras
  // =========================================================================================================
  impacto(T(12, 'nenhuma planta'), T(12, 'e no dia trinta') - .05, 'DIA 29: SEM PLANTAS', { size: 100, top: 215, cor: '#FFD45A' });
  impacto(T(12, 'dia trinta') + .4, T(12, 'se aquilo') - .05, 'DIA 30: SEM AR', { size: 120, top: 215, cor: '#FF4A3A' });
  { const a = T(12, 'talvez'), b = T(12, 'então') - .05; const i = clip('loop', a, b, `<div class="lpw"><svg viewBox="0 0 520 520" width="520" height="520" class="lpr"><circle cx="260" cy="260" r="200" fill="none" stroke="#FFD45A" stroke-width="10" stroke-dasharray="40 18"/><path d="M430 140 l30 -6 -6 32" stroke="#FFD45A" stroke-width="10" fill="none"/></svg>
      <div class="lpi" style="left:200px;top:-6px">PEGADA</div><div class="lpi" style="left:380px;top:230px">TOQUE</div><div class="lpi" style="left:180px;top:460px">VIAGEM</div><div class="lpi" style="left:-40px;top:230px">PEGADA</div></div>`, 'left:700px;top:230px');
    J.push(`tl.fromTo("#${i} .lpw",{opacity:0,scale:.6},{opacity:1,scale:1,duration:.4,ease:"back.out(2)"},${f2(a)});tl.fromTo("#${i} .lpr",{rotation:0},{rotation:360,duration:${f2(b - a)},ease:"none",transformOrigin:"50% 50%"},${f2(a)});`); SFX.push([a, 'pop']); fadeOut(`#${i} .lpw`, b);
    R.push({ id: 'loop', a, b, r: [660, 220, 1260, 760] }); }
  { const a = T(12, 'sobreviver'), b = T(12, 'sem sair') - .05; const c = conta(a, b, [[a, 'FALTAM 20 DIAS']], { size: 120, top: 215, cor: '#FFD45A', som: 'tum' }); }
  fato(T(12, 'tropa') - .1, 'SÉCULO 18', 'Tropas de mulas levavam mercadorias pelo interior', { lado: 'dir', top: 320 });
  fato(T(12, 'eles trouxeram'), 'DOENÇAS', 'Doenças trazidas pelos europeus, como varíola e gripe, mataram mais indígenas do que as guerras', { lado: 'dir', top: 320, dur: 3 });
  impacto(T(12, 'espirrou') + .5, T(12, 'quando os') - .05, 'ELE ERA O PERIGO', { size: 130, top: 330 });
  // =========================================================================================================
  // BLOCO 5 — dias 10 a 13
  // =========================================================================================================
  const rotSplit = (a, b, esq, dir) => { const i = clip('spl', a, b, `<div class="sple">${esc(esq)}</div><div class="spld">${esc(dir)}</div>`); J.push(`tl.fromTo("#${i} div",{opacity:0,y:12},{opacity:1,y:0,duration:.3,stagger:.12},${f2(a + .3)});`); fadeOut(`#${i}`, b); };
  rotSplit(T(14, 'dia dez') + .4, T(14, 'dia onze') - .05, 'PEIRÓPOLIS — 1002', 'TERRA NOVA, CANADÁ');
  rotSplit(T(14, 'dia onze') + .4, T(14, 'dia doze') - .05, 'PEIRÓPOLIS — 22 a.C.', 'ROMA');
  rotSplit(T(14, 'dia doze') + .4, T(14, 'dia treze') - .05, 'PEIRÓPOLIS — 2070 a.C.', 'GIZÉ, EGITO');
  fato(T(14, 'vikings'), 'VIKINGS', 'Chegaram ao norte da América (Terra Nova, Canadá) por volta do ano 1000', { lado: 'dir', top: 320, dur: 2.8 });
  fato(T(14, 'augusto'), 'AUGUSTO', 'Primeiro imperador de Roma', { lado: 'dir', top: 320, dur: 2.6 });
  fato(T(14, 'pirâmides'), 'PIRÂMIDES DE GIZÉ', 'Já tinham cerca de 500 anos', { lado: 'dir', top: 320, dur: 2.8 });
  impacto(T(14, 'nenhum som'), T(14, 'e ele chorou') - .05, 'NENHUM SER HUMANO POR PERTO', { size: 64, top: 215, som: false, lento: true });
  // =========================================================================================================
  // BLOCO 6 — megafauna até os dinossauros
  // =========================================================================================================
  fato(T(16, 'seis metros') - .3, 'PREGUIÇA-GIGANTE (Eremotherium)', 'Até 6 m de altura e cerca de 5 toneladas', { lado: 'esq', top: 220 });
  fato(T(16, 'tigre*') + .3, 'SMILODON POPULATOR', 'Viveu no Brasil até o fim da Era do Gelo', { lado: 'dir', top: 320, dur: 2.8 });
  fato(T(16, 'cientistas'), 'PRIMEIROS HUMANOS', 'A data da chegada dos primeiros humanos à América ainda é debatida', { lado: 'dir', top: 320, dur: 3 });
  fato(T(16, 'nossa espécie') - .2, 'HOMO SAPIENS', 'A nossa espécie surge na África', { lado: 'dir', top: 320, dur: 2.6 });
  fato(T(16, 'uma ponte'), 'ISTMO DO PANAMÁ', 'A ponte de terra liga as Américas: bichos do norte descem pro sul', { lado: 'dir', top: 320, dur: 3 });
  fato(T(16, 'ave do terror'), 'AVES DO TERROR', 'Predadoras gigantes que não voavam', { lado: 'dir', top: 320, dur: 2.8 });
  fato(T(16, 'a antártida') + .2, 'ANTÁRTIDA', 'Há cerca de 34 milhões de anos começa a se formar a capa de gelo', { lado: 'dir', top: 320, dur: 3 });
  rotSplit(T(16, 'dia dezoito') + .3, T(16, 'dia vinte e um') - .05, 'PEIRÓPOLIS', 'SAVANA AFRICANA');
  rotSplit(T(16, 'dia vinte e cinco') + .3, T(16, 'e o guilherme tava') - .05, 'PEIRÓPOLIS', 'ANTÁRTIDA');
  etiq(T(16, 'a mão cheia'), T(16, 'a camiseta') + .6, 'MÃO DIREITA', 330, 640, { seta: 'dir', rot: -4, size: 54 });
  etiq(T(16, 'a camiseta'), T(16, 'e o tênis') - .05, 'MANGA ESQUERDA', 1180, 380, { seta: 'esq', rot: 3, size: 54 });
  impacto(T(16, 'acordou com calor') + 2.6, T(16, 'céu laranja') + 1.2, 'DIA 26: CHEGOU', { size: 140, top: 330, cor: '#FFB43A' });
  fato(T(16, 'um uberabatitan') + .9, 'UBERABATITAN', 'Titanossauro herbívoro do fim do Cretáceo, achado em Uberaba', { lado: 'dir', top: 320, dur: 3 });
  // =========================================================================================================
  // BLOCO 7 — a pegada
  // =========================================================================================================
  lupa(T(18, 'uma faixa'), T(18, 'mas antes') - .1, 960, 640, 170, { cor: '#FFD45A', txt: 'MESMA COR DA PEDRA' });
  impacto(T(18, 'amanhã') + .2, T(18, 'e depois') + .2, 'SE ERRAR: <span style="color:#FF4A3A">DIA 30 = SEM AR</span>', { size: 88, top: 215 });
  conta(T(18, 'mais nenhuma'), T(18, 'respirou') - .05, [[T(18, 'mais nenhuma'), 'DIA 26'], [T(18, 'mais nenhuma') + .3, 'DIA 27'], [T(18, 'mais nenhuma') + .55, 'DIA 28'], [T(18, 'mais nenhuma') + .8, 'DIA 29'], [T(18, 'mais nenhuma') + 1.05, 'DIA 30 ✕', '#FF3A2A']], { size: 130, top: 330 });
  { const a = T(18, 'escreveu'), b = T(18, 'ele deitou') - .05; const i = clip('imp', a, b, '<span class="impt" style="font-size:300px;color:#FFFFFF">?</span>', 'top:200px'); J.push(`tl.fromTo("#${i} .impt",{opacity:0,scale:.5},{opacity:.85,scale:1,duration:.5,ease:"back.out(2)"},${f2(a + .3)});`); fadeOut(`#${i}`, b); }
  flash(T(18, 'luz'), { pico: .2, sai: 1.0 });
  // =========================================================================================================
  // BLOCO 8 — volta ao museu
  // =========================================================================================================
  impacto(T(20, 'nenhum segundo'), T(21, 0) - .05, 'NENHUM SEGUNDO PASSOU', { size: 110, top: 215 });
  etiq(T(22, 'cheia de corte'), T(22, 'e o tênis') - .05, 'CORTES DO DIA 14', 1060, 300, { seta: 'esq', rot: -4 });
  etiq(T(22, 'lama'), T.fim(22) + .4, 'LAMA DO DIA 26', 1060, 300, { seta: 'esq', rot: 3 });
  // M Ã E, letra por letra, devagar
  { const a = T(24, 'mãe') - .2, b = T(24, 'naquela noite') + .2; const i = clip('mae', a, b, '<span id="me1">M</span><span id="me2">Ã</span><span id="me3">E</span>', 'top:120px');
    [0, 1, 2].forEach((k) => J.push(`tl.fromTo("#me${k + 1}",{opacity:0,scale:1.6,filter:"blur(10px)"},{opacity:1,scale:1,filter:"blur(0px)",duration:.45,ease:"power2.out"},${f2(a + k * .45)});`)); SFX.push([a, 'swell']); fadeOut(`#${i}`, b, .4); R.push({ id: 'mae', a, b, r: [560, 120, 1360, 360] }); }
  // =========================================================================================================
  // FINAL — pergunta, linha dos dias 1 a 30, comentário, inscreva-se com a pegada apertando o botão
  // =========================================================================================================
  { const a = T(24, 'e você'), b = FIM; const dias = Array.from({ length: 30 }, (_, k) => `<i class="fd${k + 1 >= 26 ? ' r' : ''}" id="fd${k}"><b>${k + 1}</b></i>`).join('');
    const i = clip('fin', a, b, `<div class="fq" id="fq">ATÉ QUAL DIA VOCÊ<br><span>SOBREVIVERIA?</span></div><div class="fl">${dias}</div>`, 'left:0;top:0');
    J.push(`tl.fromTo("#fq",{opacity:0,y:30,filter:"blur(10px)"},{opacity:1,y:0,filter:"blur(0px)",duration:.8},${f2(a)});`); SFX.push([a, 'swell']);
    J.push(`tl.fromTo("#${i} .fl i",{opacity:0,y:20},{opacity:1,y:0,duration:.25,stagger:.05},${f2(a + .6)});`);
    const tc = T(24, 'escreve'), ti = T(24, 'se inscreve');
    const c = clip('cmt', tc, ti, `<div class="cmtb"><svg viewBox="0 0 100 90"><path d="M10 10h80v52H44l-20 18V62H10z" fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round"/><circle cx="32" cy="36" r="5" fill="#111"/><circle cx="50" cy="36" r="5" fill="#111"/><circle cx="68" cy="36" r="5" fill="#111"/></svg><span>COMENTA AQUI</span></div>`, 'left:0;top:760px'); SFX.push([tc, 'pop']);
    J.push(`tl.fromTo("#${c} .cmtb",{opacity:0,scale:.5},{opacity:1,scale:1,duration:.35,ease:"back.out(3)"},${f2(tc)});tl.to("#${c} svg",{scale:1.15,duration:.3,repeat:${Math.max(1, Math.floor((ti - tc - .4) / .3))},yoyo:true},${f2(tc + .4)});`); fadeOut(`#${c} .cmtb`, ti);
    const tp = ti + 1.1; const pe = `<svg class="pe" viewBox="0 0 120 260"><path d="M60 8c30 0 46 26 46 66 0 30-8 50-12 70-4 22 2 44-6 70-6 22-22 36-36 36S22 238 20 216c-2-24 6-40 2-64C18 128 14 104 14 74 14 34 30 8 60 8z" fill="#3A2A1E" opacity=".92"/><path d="M104 96 l-14 6 2 -16" fill="#F4ECDC"/></svg>`;
    const s = clip('ins', ti, b, `<div class="insb2"><span class="insx2" id="insx">INSCREVA-SE</span>${pe}</div>`, 'left:0;top:760px'); SFX.push([ti, 'pop'], [tp, 'plop']);
    J.push(`tl.fromTo("#${s} .insb2",{opacity:0,y:40},{opacity:1,y:0,duration:.35,ease:"back.out(2)"},${f2(ti)});tl.fromTo("#${s} .pe",{opacity:0,y:-500,scale:1.4},{opacity:1,y:-40,scale:1,duration:.45,ease:"power2.in"},${f2(tp - .45)});tl.to("#${s} .pe",{y:-10,duration:.08},${f2(tp)});tl.to("#insx",{scale:.86,backgroundColor:"#7A7A7A",duration:.08},${f2(tp)});tl.set("#insx",{textContent:"INSCRITO ✓"},${f2(tp + .08)});tl.to("#insx",{scale:1,duration:.2},${f2(tp + .1)});tl.to("#${s} .pe",{y:-500,opacity:0,duration:.5,ease:"power2.in"},${f2(tp + .5)});`);
    J.push(`tl.to("#${i},#${s}",{opacity:0,duration:.5},${f2(b - .5)});`); }

  const css = `
@font-face{font-family:'Caveat';src:url('assets/fonts/caveat-700.woff2');font-weight:700}
.capg{top:868px!important}
.pnl{position:absolute;inset:0;pointer-events:none}
.pdia{position:absolute;left:36px;top:26px;background:#0B0F18E6;border:3px solid #FFFFFF55;border-radius:16px;padding:4px 24px 8px;font-family:Inter;font-weight:900;color:#fff;transform-origin:0 0;box-shadow:0 8px 24px #0008}
.pdl{font:800 34px 'IBM Plex Mono',monospace;letter-spacing:.1em;color:#FFB43A}.pdn{display:inline-block;font-size:76px;line-height:1}.pdt{display:inline-block;font-size:48px;color:#FF3A2A;text-shadow:0 0 14px #FF3A2A88}
.pano{position:absolute;right:36px;top:26px;min-width:330px;text-align:right;background:#0B0F18E6;border:3px solid #FFFFFF55;border-radius:16px;padding:6px 24px 10px;box-shadow:0 8px 24px #0008}
.pan{display:inline-block;font:900 78px Inter;color:#fff;line-height:1;transform-origin:100% 50%;white-space:nowrap}.pal{font:800 26px 'IBM Plex Mono',monospace;letter-spacing:.12em;color:#FFB43A;margin-top:2px}.paf{font:700 26px 'IBM Plex Mono',monospace;color:#9FD8FF;margin-top:2px}.paf sup{font-size:.62em}
.po2{position:absolute;right:36px;top:226px;display:flex;align-items:center;gap:12px;background:#0B0F18E6;border:3px solid currentColor;border-radius:14px;padding:6px 16px;transform-origin:100% 0}
.o2s{width:54px;height:46px}.o2r{width:180px}.o2l{font:900 30px Inter;color:#fff}.o2l sub{font-size:.6em}.o2l span{float:right;font:800 26px 'IBM Plex Mono',monospace;color:currentColor}
.o2t{height:16px;background:#ffffff22;border-radius:8px;overflow:hidden;margin-top:4px}.o2b{height:100%;width:100%;border-radius:8px}
.pin{position:absolute;left:36px;top:1006px;display:flex;align-items:center;gap:10px;background:#0B0F18E6;border:2px solid #FFFFFF44;border-radius:12px;padding:6px 16px;font:800 25px Inter;color:#fff;white-space:nowrap;transform-origin:0% 100%}
.pinI{width:26px;height:34px}
.lt{position:absolute;left:${LX}px;top:1018px;width:${LW}px;height:50px}
.ltb{position:absolute;left:0;right:0;top:14px;height:5px;background:linear-gradient(90deg,#FFB43A55,#FFFFFFCC);border-radius:3px}
.lttk{position:absolute;top:6px}.lttk i{position:absolute;left:-1px;top:0;width:3px;height:20px;background:#ffffffaa}.lttk span{position:absolute;left:-60px;width:120px;top:22px;text-align:center;font:700 19px 'IBM Plex Mono',monospace;color:#E8E3D8;text-shadow:0 0 6px #000,0 2px 0 #000;white-space:nowrap}
.lttk:first-of-type span{left:0;text-align:left}
.ltu{position:absolute;left:0;top:-22px;font:700 16px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:#FFB43A;text-shadow:0 0 6px #000}
.lth{position:absolute;left:${LW}px;top:0}.lth i{position:absolute;left:-2px;top:-2px;width:4px;height:36px;background:#7DF0A0}.lth span{position:absolute;right:8px;top:-24px;font:900 18px Inter;color:#7DF0A0;text-shadow:0 0 6px #000}
.ltd{position:absolute;left:-12px;top:4px;width:24px;height:24px;border-radius:50%;background:#FFE680;box-shadow:0 0 18px #FFD45A,0 0 40px #FFB43A}
.ltm{position:absolute;left:-10px;top:-62px;font:900 30px Inter;color:#FF4A3A;white-space:nowrap;text-shadow:0 0 8px #000,0 2px 0 #000}
.naoSai{position:absolute}.nsb{display:inline-block;background:#0B0F18EE;border:3px solid #FF3A2A;border-radius:18px;padding:12px}.nst{font:900 34px Inter;color:#FF4A3A;text-align:center;margin-top:8px}
.fla{position:absolute;inset:0}
.imp{position:absolute;left:0;width:1920px;text-align:center}
.impt{display:inline-block;font-family:Inter;font-weight:900;line-height:1.02;letter-spacing:-.01em;-webkit-text-stroke:14px #000;paint-order:stroke fill;filter:drop-shadow(0 10px 18px #000a)}
.imps{font:700 34px Inter;color:#E8E3D8;margin-top:18px;text-shadow:0 2px 0 #000,0 0 14px #000}
.fat{position:absolute;width:700px}.fatb{display:flex;gap:18px;align-items:flex-start;background:#0A0E16E8;border:2px solid #FFD45A66;border-radius:16px;padding:16px 22px 18px;box-shadow:0 10px 30px #0008}
.fliv{width:64px;height:52px;flex:none;margin-top:4px}.fath{font:900 30px Inter;color:#FFD45A;letter-spacing:.02em}.fatt{font:700 32px/1.22 Inter;color:#F2EEE6;margin-top:4px}
.etq{position:absolute}.etqb{display:inline-block;white-space:nowrap;background:#FFFDF4;border:3px solid #2A2A30;border-radius:10px;padding:2px 22px;font-family:Caveat;font-weight:700;box-shadow:5px 6px 0 #0005}
.lupa{position:absolute}.lupa svg{overflow:visible;filter:drop-shadow(0 0 10px #000a)}.lupt{position:absolute;left:0;right:0;bottom:-34px;text-align:center;font:900 38px Inter;color:#fff;-webkit-text-stroke:8px #000;paint-order:stroke fill;white-space:nowrap}
.verm{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}.pulm{width:300px;height:250px;filter:drop-shadow(0 0 20px #FF3A3A)}
.igual{position:absolute;inset:0}.igt{position:absolute;left:0;width:1920px;top:400px;text-align:center;font:900 110px Inter;color:#FFD45A;-webkit-text-stroke:12px #000;paint-order:stroke fill}
.cnt3{position:absolute;width:1920px}.c3{display:flex;justify-content:center;align-items:center;gap:26px;font:900 150px Inter;color:#fff;-webkit-text-stroke:12px #000;paint-order:stroke fill}.c3 i{font-style:normal;font-size:90px;color:#FFD45A}.c3 .fan{font-size:110px}
.c3x,.c3x2,.c3x3{position:absolute;top:-60px;font:900 64px Inter;color:#FFD45A;-webkit-text-stroke:8px #000;paint-order:stroke fill}.c3x{left:880px}.c3x2{left:1080px}.c3x3{left:1290px}
.loop{position:absolute}.lpw{position:relative;width:520px;height:520px}.lpi{position:absolute;font:900 44px Inter;color:#fff;background:#0B0F18EE;border:3px solid #FFD45A;border-radius:14px;padding:4px 18px;white-space:nowrap}
.spl{position:absolute;inset:0}.sple,.spld{position:absolute;top:840px;font:900 34px 'IBM Plex Mono',monospace;color:#fff;background:#0B0F18D8;border-radius:10px;padding:4px 16px;letter-spacing:.06em}.sple{left:40px;top:180px}.spld{right:40px;top:290px;color:#FFD45A}
.mae{position:absolute;left:0;width:1920px;text-align:center;font:700 210px Caveat;color:#FFF3C8;letter-spacing:.3em;text-shadow:0 0 30px #FFB43A,0 6px 0 #000}.mae span{display:inline-block}
.estr{position:absolute}.estr span{display:inline-block;font:900 50px Inter;color:#FFD45A;text-shadow:0 0 20px #FFD45A}
.fin{position:absolute;inset:0}.fq{position:absolute;left:0;width:1920px;top:170px;text-align:center;font:900 110px/1.05 Inter;color:#fff;-webkit-text-stroke:12px #000;paint-order:stroke fill}.fq span{color:#FFD45A}
.fl{position:absolute;left:160px;width:1600px;top:560px;display:flex;justify-content:space-between;align-items:flex-end;border-bottom:6px solid #ffffff88;padding-bottom:8px}
.fl i{display:block;width:40px;height:40px;border-radius:50%;background:#FFE680;box-shadow:0 0 10px #FFB43A;position:relative}.fl i.r{background:#FF4A3A;box-shadow:0 0 14px #FF3A2A}.fl b{position:absolute;left:-20px;width:80px;top:48px;text-align:center;font:800 24px 'IBM Plex Mono',monospace;color:#fff;font-style:normal}
.cmt{position:absolute;width:1920px;text-align:center}.cmtb{display:inline-flex;align-items:center;gap:24px;background:#0B0F18EE;border:3px solid #ffffff44;border-radius:28px;padding:14px 34px}.cmtb svg{width:100px;height:90px}.cmtb span{font:900 50px Inter;color:#fff}
.ins{position:absolute;width:1920px;text-align:center}.insb2{position:relative;display:inline-block}.insx2{display:inline-block;font:900 68px Inter;color:#fff;background:#E2202A;border-radius:22px;padding:20px 56px;box-shadow:0 10px 0 #7A0E14}
.pe{position:absolute;left:50%;margin-left:-60px;top:-160px;width:120px;height:260px;transform-origin:50% 100%;filter:drop-shadow(0 10px 12px #000a)}
`;
  return { H, J, R, css, SFX, T };
}
