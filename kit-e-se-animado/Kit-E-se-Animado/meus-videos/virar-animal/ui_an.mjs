// Camada de tela de "E se você pudesse virar qualquer animal?" (1920x1080): título de penas, relógio LED, fichas, cartões de seleção,
// tarja de jornal, carimbos, visões de bicho, HUD do relógio/memória e o CTA. Tempos sempre presos às palavras (F / T).
import { criaT } from './tempo.mjs';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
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
  // ================= PÍLULA (frase curta, amarela) =================
  const pilula = (a, b, txt, { top = 70, cor = '#FFD45A', tc = '#1B1420' } = {}) => {
    SFX.push([a, 'pop']); const i = clip('pil', a, b, `<span style="background:${cor};color:${tc}">${txt}</span>`, `top:${top}px`);
    J.push(`tl.fromTo("#${i} span",{opacity:0,y:20,scale:.9},{opacity:1,y:0,scale:1,duration:.35,ease:"back.out(2)"},${f2(a)});`); fadeOut(`#${i} span`, b);
    const w = Math.min(1600, txt.replace(/<[^>]+>/g, '').length * 30 + 100); R.push({ id: 'pilula ' + txt, a, b, r: [960 - w / 2, top, 960 + w / 2, top + 96] }); return i;
  };
  // ================= FLASH (tela inteira) =================
  const flash = (t, { pico = .1, sai = .5, cor = '#FFFFFF', max = 1 } = {}) => { const i = clip('fla', t - .02, t + pico + sai + .05, '', `background:${cor}`);
    J.push(`tl.fromTo("#${i}",{opacity:0},{opacity:${max},duration:${pico},ease:"power2.in"},${f2(t)});tl.to("#${i}",{opacity:0,duration:${sai},ease:"power2.out"},${f2(t + pico)});`); };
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

  // ================= FICHA DE FATO: caixa preta translúcida, título amarelo (máx. 3 s) =================
  const fato = (a, b, titulo, txt, { lado = 'esq', top = 150 } = {}) => {
    b = Math.min(b, a + 3.2); SFX.push([a, 'pagina']); const pos = lado === 'dir' ? `right:50px;top:${top}px` : `left:50px;top:${top}px`;
    const i = clip('fat', a, b, `<div class="fatb"><div class="fath">${esc(titulo)}</div><div class="fatt">${txt}</div></div>`, pos);
    J.push(`tl.fromTo("#${i} .fatb",{opacity:0,x:${lado === 'dir' ? 60 : -60}},{opacity:1,x:0,duration:.3,ease:"power3.out"},${f2(a)});`); fadeOut(`#${i} .fatb`, b, .3);
    const h = 80 + 44 * Math.ceil(txt.replace(/<[^>]+>/g, '').length / 30); R.push({ id: 'fato ' + titulo, a, b, r: lado === 'dir' ? [1870 - 660, top, 1870, top + h] : [50, top, 710, top + h] });
  };
  // ================= CARIMBO (vermelho, entra batendo torto) =================
  const carimbo = (a, b, txt, { top = 260, cor = '#E8202A', rot = -9, size = 130 } = {}) => {
    const i = clip('car', a, b, `<span style="color:${cor};border-color:${cor};font-size:${size}px;transform:rotate(${rot}deg)">${txt}</span>`, `top:${top}px`); SFX.push([a, 'carimbo']);
    J.push(`tl.fromTo("#${i} span",{opacity:0,scale:2.6},{opacity:1,scale:1,duration:.14,ease:"power4.in"},${f2(a)});`); tremida(`#${i} span`, a + .14, 10); fadeOut(`#${i}`, b, .3);
    const w = txt.length * size * .7 + 80; R.push({ id: 'carimbo ' + txt, a, b, r: [960 - w / 2, top, 960 + w / 2, top + size * 1.3] }); return i;
  };
  // ================= RELÓGIO DE LED (hora da história) =================
  const led = (a, b, txt, { lado = 'esq', top = 40, cor = '#FF3A2A', pisc = false } = {}) => {
    const pos = lado === 'dir' ? `right:50px;top:${top}px` : `left:50px;top:${top}px`; SFX.push([a, 'bipe', .3]);
    const i = clip('led', a, b, `<span style="color:${cor};text-shadow:0 0 18px ${cor}">${esc(txt)}</span>`, pos);
    J.push(`tl.fromTo("#${i} span",{opacity:0,scale:.7},{opacity:1,scale:1,duration:.2,ease:"back.out(3)"},${f2(a)});`); if (pisc) pisca(`#${i} span`, a + .3, b - .2, .4, .15); fadeOut(`#${i} span`, b, .25);
    R.push({ id: 'led ' + txt, a, b, r: lado === 'dir' ? [1870 - 330, top, 1870, top + 110] : [50, top, 380, top + 110] });
  };
  // ================= CARTÃO DE SELEÇÃO (bicho da clínica, estilo jogo) =================
  const ICB = { cao: 'M6 30 L14 18 L12 6 L20 14 L34 14 L42 6 L40 18 L48 30 L44 40 L10 40 Z', cobra: 'M4 40 C14 20 24 44 34 24 C40 12 50 18 46 26', ave: 'M4 30 C16 14 30 14 40 24 L52 18 L46 30 C36 40 18 40 4 30 Z', rato: 'M6 34 C10 18 34 14 44 28 L52 30 L44 34 C34 42 14 42 6 34 Z', gamba: 'M6 34 C8 20 30 16 40 26 L50 24 L44 34 C34 42 14 40 6 34 Z' };
  const selecao = (a, b, nome, poder, cor, ic, { lado = 'dir', top = 170 } = {}) => {
    const pos = lado === 'dir' ? `right:60px;top:${top}px` : `left:60px;top:${top}px`; SFX.push([a, 'tchang']);
    const i = clip('sel', a, b, `<div class="selb" style="border-color:${cor}"><div class="seli" style="background:${cor}"><svg viewBox="0 0 56 48"><path d="${ICB[ic]}" fill="#1B1420" stroke="#1B1420" stroke-width="3" stroke-linejoin="round" ${ic === 'cobra' ? 'fill-opacity="0" stroke-width="7" stroke-linecap="round"' : ''}/></svg></div><div><div class="seln">${esc(nome)}</div><div class="selp" style="color:${cor}">${esc(poder)}</div></div><div class="selk">✓</div></div>`, pos);
    J.push(`tl.fromTo("#${i} .selb",{opacity:0,x:${lado === 'dir' ? 120 : -120},rotationY:${lado === 'dir' ? 50 : -50}},{opacity:1,x:0,rotationY:0,duration:.38,ease:"back.out(1.8)"},${f2(a)});tl.fromTo("#${i} .selk",{scale:0},{scale:1,duration:.25,ease:"back.out(4)"},${f2(a + .35)});`);
    fadeOut(`#${i} .selb`, b, .25); R.push({ id: 'selecao ' + nome, a, b, r: lado === 'dir' ? [1860 - 640, top, 1860, top + 150] : [60, top, 700, top + 150] });
  };
  // ================= TARJA DE JORNAL (genérica, faixa vermelha) =================
  const jornal = (a, b, titulo, { sub = 'AO VIVO', top = 690, pequena = false } = {}) => {
    const i = clip('jor', a, b, `<div class="jorb${pequena ? ' jorp' : ''}"><div class="jort">${pequena ? 'NOTA' : 'URGENTE'}</div><div class="jorm">${esc(titulo)}</div></div><div class="jors">${esc(sub)} · BRASÍLIA</div>`, `top:${top}px`); SFX.push([a, pequena ? 'pop' : 'jornal']);
    J.push(`tl.fromTo("#${i} .jorb",{scaleX:0,transformOrigin:"0% 50%"},{scaleX:1,duration:.35,ease:"power3.out"},${f2(a)});tl.fromTo("#${i} .jors",{opacity:0,y:-10},{opacity:1,y:0,duration:.25},${f2(a + .3)});`); fadeOut(`#${i}`, b, .3);
    R.push({ id: 'jornal ' + titulo, a, b, r: [60, top, 1860, top + 160] });
  };
  // ================= VISÃO DE BICHO (moldura por cima do 3D) =================
  const OLHO = '<svg viewBox="0 0 48 30"><path d="M2 15C12 3 36 3 46 15C36 27 12 27 2 15Z" fill="#fff" stroke="#1B1420" stroke-width="3"/><circle cx="24" cy="15" r="7" fill="#1B1420"/></svg>';
  const visao = (a, b, tipo, rot) => {
    const cls = { pombo: 'vpo', rato: 'vra', gato: 'vga', cachorro: 'vca', gamba: 'vgb' }[tipo]; let inner = '';
    if (tipo === 'rato') inner = [0, 1, 2, 3].map((k) => `<i class="ond" style="animation:none"></i>`).join('');
    if (tipo === 'gato') inner = '<b class="fenda1"></b><b class="fenda2"></b>';
    const i = clip('vis ' + cls, a, b, `${inner}<div class="visc">${OLHO}<span>VISÃO DE ${rot}</span></div>`);
    J.push(`tl.fromTo("#${i}",{opacity:0},{opacity:1,duration:.25},${f2(a)});`); fadeOut(`#${i}`, b, .25); SFX.push([a, 'visao']);
    if (tipo === 'rato') for (let k = 0; k < 4; k++) J.push(`tl.fromTo("#${i} .ond:nth-child(${k + 1})",{scale:.1,opacity:.9},{scale:2.6,opacity:0,duration:1.2,ease:"none",repeat:${Math.max(0, Math.floor((b - a) / 1.2) - 1)}},${f2(a + k * .3)});`);
    if (tipo === 'gato') J.push(`tl.fromTo("#${i} .fenda1",{x:0},{x:-700,duration:.6,ease:"power2.out"},${f2(a + .1)});tl.fromTo("#${i} .fenda2",{x:0},{x:700,duration:.6,ease:"power2.out"},${f2(a + .1)});`);
    if (tipo === 'gamba') { let t = a + .2, per = .7; while (t < b - .3) { J.push(`tl.fromTo("#${i}",{opacity:1},{opacity:.5,duration:${f2(per * .8)},immediateRender:false},${f2(t)});`); SFX.push([t, 'coracao', .8]); t += per; per *= 1.35; } }
    R.push({ id: 'visao chip', a, b, r: [40, 40, 520, 100] });
    return i;
  };
  // ================= CONTADOR (número que conta) =================
  const contador = (a, b, de, ate, { fim, sufixo = '', top = 150, size = 150, cor = '#FFD45A', dur, tique = true } = {}) => {
    const k = n; const i = clip('imp', a, b, `<span class="impt" style="font-size:${size}px;color:${cor}"><span id="cn${k}">${de}</span>${sufixo}</span>`, `top:${top}px`); dur = dur ?? Math.min(1.6, (b - a) * .6);
    J.push(`tl.fromTo("#${i} .impt",{opacity:0,scale:1.6},{opacity:1,scale:1,duration:.2,ease:"power3.out"},${f2(a)});(function(){var o={v:${de}},el=document.querySelector("#cn${k}");tl.fromTo(o,{v:${de}},{v:${ate},duration:${f2(dur)},ease:"none",immediateRender:false,onUpdate:function(){el.textContent=Math.round(o.v)}},${f2(a + .1)});})();`);
    if (tique) { const nt = Math.min(12, Math.abs(ate - de)); for (let j = 0; j < nt; j++) SFX.push([a + .1 + j * dur / nt, 'tique']); }
    fadeOut(`#${i}`, b, .3); R.push({ id: 'contador ' + ate, a, b, r: [560, top, 1360, top + size * 1.1] }); return i;
  };

  // =========================================================================================================
  // 0:00 — TÍTULO FEITO DE PENAS (nos 3 primeiros segundos)
  // =========================================================================================================
  { const a = 0, b = Math.min(3.3, F('tres e doze') - .05); const L1 = 'E SE VOCÊ PUDESSE', L2 = 'VIRAR QUALQUER ANIMAL?'; let seed = 7; const rr = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const letras = (s, l) => [...s].map((ch, k) => `<span class="tlt" id="tl${l}_${k}">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
    const PENA = (c) => `<svg viewBox="0 0 20 60"><path d="M10 0C19 14 19 42 10 60C1 42 1 14 10 0Z" fill="${c}"/><path d="M10 3V58" stroke="#8A94A8" stroke-width="1.6"/></svg>`;
    const NP = 46; const penas = Array.from({ length: NP }, (_, k) => `<i class="tpn" id="tp${k}">${PENA(k % 5 ? '#FFFFFF' : '#C8D0DC')}</i>`).join('');
    const i = clip('tit', a, b, `<div class="titw"><div class="tl1">${letras(L1, 1)}</div><div class="tl2">${letras(L2, 2)}</div></div>${penas}`);
    // penas entram voando da esquerda/baixo e "viram" as letras
    for (let k = 0; k < NP; k++) { const tx = 260 + rr() * 1400, ty = (k % 2 ? 360 : 500) + (rr() - .5) * 80, t0 = .02 + rr() * .7;
      J.push(`tl.fromTo("#tp${k}",{x:${f2(-200 - rr() * 400)},y:${f2(700 + rr() * 500)},rotation:${f2(rr() * 360)},opacity:0,scale:${f2(.6 + rr())}},{x:${f2(tx)},y:${f2(ty)},rotation:${f2(rr() * 720)},opacity:1,duration:.75,ease:"power2.out"},${f2(t0)});tl.to("#tp${k}",{opacity:0,scale:.2,duration:.25},${f2(t0 + .7)});`); }
    [[L1, 1], [L2, 2]].forEach(([s, l]) => [...s].forEach((_, k) => { const t0 = .35 + k * .035 + (l - 1) * .25;
      J.push(`tl.fromTo("#tl${l}_${k}",{opacity:0,y:${f2((rr() - .5) * 120)},x:${f2(-60 - rr() * 120)},rotation:${f2((rr() - .5) * 80)},scale:.4},{opacity:1,y:0,x:0,rotation:0,scale:1,duration:.4,ease:"back.out(2)"},${f2(t0)});`);
      // desfaz em penas que voam pra tela
      J.push(`tl.to("#tl${l}_${k}",{opacity:0,scale:3.4,y:${f2((rr() - .5) * 700)},x:${f2((rr() - .5) * 900)},rotation:${f2((rr() - .5) * 200)},filter:"blur(6px)",duration:.55,ease:"power2.in"},${f2(b - .6 + rr() * .1)});`); }));
    SFX.push([.05, 'penas'], [b - .6, 'penas']); R.push({ id: 'titulo', a, b, r: [100, 300, 1820, 620] }); }

  // =========================================================================================================
  // CENA 1 — o gancho no prédio
  // =========================================================================================================
  led(F('tres e doze'), F('decimo quarto andar') + .6, '03:12');
  impacto(F('esse homem morreu'), F('e o fbi paga') - .1, 'MORTO DESDE <span style="color:#FF5A4A">2024</span>', { size: 100, top: 120 });
  impacto(F('cinco milhoes de dolares'), F('tres e treze') - .1, 'US$ <span style="color:#FFD45A">5 MILHÕES</span>', { size: 120, top: 120, sub: 'POR QUALQUER PISTA' });
  led(F('tres e treze'), F('para de contar') + .8, '03:13');
  impacto(F('o pombo era o guilherme') + .1, F('e aquele sorriso') + .4, 'O POMBO ERA <span style="color:#FFD45A">ELE</span>', { size: 140, top: 140 });
  led(F('quase seis horas'), F('quinze dias antes') - .05, '5:58', { lado: 'dir', pisc: true });
  // =========================================================================================================
  // CENA 2 — origem e as 3 regras
  // =========================================================================================================
  { const a = F('quinze dias antes'), b = a + 2.3; const i = clip('reb', a, b, `<div class="rebb"><svg viewBox="0 0 60 40"><path d="M30 4L4 20L30 36ZM56 4L30 20L56 36Z" fill="#fff"/></svg>15 DIAS ANTES</div>`, 'top:140px');
    J.push(`tl.fromTo("#${i} .rebb",{opacity:0,x:200},{opacity:1,x:0,duration:.3,ease:"power3.out"},${f2(a)});tl.fromTo("#${i} svg",{x:0},{x:-14,duration:.25,repeat:6,yoyo:true},${f2(a + .3)});`); fadeOut(`#${i}`, b, .3); SFX.push([a, 'rebobina']);
    R.push({ id: '15 dias', a, b, r: [560, 140, 1360, 270] }); }
  fato(F('o guilherme dezenove'), F('segurou um gato') - .1, 'GUILHERME', '19 ANOS · AUXILIAR VETERINÁRIO', { top: 150 });
  onoma(F('sentiu um choque') + .1, 'ZAP!', { x: 1460, y: 330, size: 120, rot: -8, fundo: '#FFD25A', cor: '#FFFFFF', som: 'choque' });
  onoma(F('quatro patas e bigode') + .1, 'MIAU?!', { x: 470, y: 330, size: 100, rot: 8, fundo: '#FFFFFF', cor: '#1B1420', som: null });
  impacto(F('primeira so vira'), F('segunda quando volta') - .1, 'REGRA 1<br><span style="font-size:70px;color:#FFD45A">SÓ VIRA BICHO QUE JÁ TOCOU</span>', { size: 110, top: 110 });
  impacto(F('segunda quando volta'), F('terceira depois') - .1, 'REGRA 2<br><span style="font-size:70px;color:#FFD45A">VOLTA SEM ROUPA</span>', { size: 110, top: 110 });
  impacto(F('terceira depois'), F('primeiro o endereco') - .1, 'REGRA 3<br><span style="font-size:70px;color:#FF5A4A">6 HORAS = ESQUECE</span>', { size: 110, top: 110 });
  { const ws = [['ENDEREÇO', F('primeiro o endereco')], ['MÃE', F('depois o nome da mae')], ['GUILHERME', F('depois o proprio nome')]]; const a = ws[0][1], b = F('e numa clinica') - .05;
    const i = clip('esq', a, b, ws.map(([s], k) => `<span id="eq${n}_${k}">${s}</span>`).join(''), 'top:150px'); const kk = n - 1;
    ws.forEach(([, t], k) => { J.push(`tl.fromTo("#eq${kk}_${k}",{opacity:0,y:20},{opacity:1,y:0,duration:.25,immediateRender:${k === 0}},${f2(t)});tl.to("#eq${kk}_${k}",{opacity:0,filter:"blur(12px)",letterSpacing:"0.5em",duration:.9},${f2(t + .7)});`); SFX.push([t + .6, 'apaga']); });
    J.push(`tl.set("#eq${kk}_1,#eq${kk}_2",{opacity:0},0);`); fadeOut(`#${i}`, b, .2); R.push({ id: 'esquece', a, b, r: [160, 150, 1760, 290] }); }
  // =========================================================================================================
  // CENA 3 — seleção de bichos
  // =========================================================================================================
  selecao(F('o major pastor-alemao'), F('com trezentos milhoes') - .05, 'MAJOR', 'CÃO DE BUSCA APOSENTADO', '#E8A040', 'cao');
  fato(F('com trezentos milhoes'), F('a jurema') - .1, 'NARIZ DE CACHORRO', '~300 MILHÕES DE RECEPTORES<br>HUMANO: ~6 MILHÕES', { lado: 'dir', top: 170 });
  selecao(F('a jurema'), F('um falcao-peregrino') - .05, 'JUREMA', 'JIBOIA · 2 METROS', '#8AC860', 'cobra');
  selecao(F('um falcao-peregrino'), F('o bicho que mergulha') - .05, 'FALCÃO-PEREGRINO', 'O MAIS RÁPIDO DO MUNDO', '#5AB8FF', 'ave');
  fato(F('o bicho que mergulha'), F('os pombos da praca') - .1, 'MERGULHO DO FALCÃO', 'ATÉ ~389 KM/H', { lado: 'dir', top: 170 });
  selecao(F('os pombos da praca'), F('e um gamba que') - .05, 'POMBO', 'INVISÍVEL NA CIDADE', '#B8C0CC', 'ave');
  selecao(F('e um gamba que'), F('caiu duro') + .2, 'GAMBÁ', '??? (ESPERA)', '#D8D8E0', 'gamba');
  onoma(F('caiu duro') + .05, 'PLOFT!', { x: 1460, y: 330, size: 110, rot: 8, fundo: '#FFFFFF', cor: '#1B1420' });
  fato(F('e tanatose'), T.e(1) + 1.0, 'TANATOSE', 'FINGIR DE MORTO PRA ESCAPAR DE PREDADOR', { lado: 'dir', top: 170 });
  // =========================================================================================================
  // CENA 4 — a pesquisa
  // =========================================================================================================
  led(T(2, 0), F('enrolado num lencol') + 1.2, '04:00');
  impacto(F('morto em marco'), F('quando o bimotor') - .1, 'MORTO EM <span style="color:#FF5A4A">2024</span>', { size: 110, top: 120 });
  impacto(F('nao acharam o corpo'), F('e na foto da') - .1, 'CORPO: <span style="color:#FF5A4A">NUNCA ENCONTRADO</span>', { size: 92, top: 120 });
  impacto(F('o delegado ivan fontes'), F('as oito da manha') - .1, 'O MESMO <span style="color:#FFD45A">DELEGADO</span>', { size: 130, top: 120 });
  led(F('as oito da manha'), F('o guilherme ligou') + .6, '08:00');
  // =========================================================================================================
  // CENA 5 — 4 pessoas, 38 minutos, a fuga
  // =========================================================================================================
  { const a = F('so quatro pessoas'), b = F('trinta e oito minutos') - .1; const t3 = F('tres estavam naquela'), t4 = F('e a quarta tinha');
    const P = ['FONTES', 'OTÁVIO', 'CAPANGA', 'TELEFONE FIXO'];
    const sil = '<svg viewBox="0 0 60 80"><circle cx="30" cy="22" r="15" fill="currentColor"/><path d="M4 80C4 52 16 42 30 42S56 52 56 80Z" fill="currentColor"/></svg>';
    const fone = '<svg viewBox="0 0 60 80"><rect x="6" y="40" width="48" height="30" rx="8" fill="currentColor"/><path d="M8 34C8 20 52 20 52 34" stroke="currentColor" stroke-width="9" fill="none" stroke-linecap="round"/></svg>';
    const i = clip('qp', a, b, P.map((s, k) => `<div class="qpi" id="qp${n}_${k}"><div class="qps">${k === 3 ? fone : sil}</div><div class="qpn">${s}</div></div>`).join(''), 'top:130px'); const kk = n - 1;
    J.push(`tl.fromTo("#${i} .qpi",{opacity:0,y:30},{opacity:1,y:0,duration:.3,stagger:.12},${f2(a)});`);
    [0, 1, 2].forEach((k) => J.push(`tl.to("#qp${kk}_${k}",{color:"#FFD45A",borderColor:"#FFD45A",duration:.2},${f2(t3 + k * .25)});tl.to("#qp${kk}_${k} .qpn",{opacity:1,duration:.2},${f2(t3 + k * .25)});`));
    J.push(`tl.to("#qp${kk}_3",{color:"#FF5A4A",borderColor:"#FF5A4A",scale:1.12,duration:.25},${f2(t4)});tl.to("#qp${kk}_3 .qpn",{opacity:1,duration:.2},${f2(t4)});`);
    SFX.push([t3, 'pop'], [t3 + .25, 'pop'], [t3 + .5, 'pop'], [t4, 'alerta']); fadeOut(`#${i}`, b, .3); R.push({ id: '4 pessoas', a, b, r: [360, 130, 1560, 390] }); }
  impacto(F('trinta e oito minutos'), F('dois carros pretos') + .6, '38 MINUTOS', { size: 150, top: 130, cor: '#FFD45A' });
  onoma(F('arrombou a sala') + .1, 'BAM!', { x: 1460, y: 330, size: 140, rot: -8 });
  impacto(F('dois centimetros'), F('atras da geladeira') + 1.0, '2 CM', { size: 160, top: 140, cor: '#FFD45A' });
  // =========================================================================================================
  // CENA 6 — o telhado e o jornal
  // =========================================================================================================
  visao(F('o rato correu'), F('saiu num bueiro') + .3, 'rato', 'RATO');
  visao(F('virou gato atras') + 1.0, F('e passou o dia') - .05, 'gato', 'GATO');
  led(F('as seis da tarde'), F('a cara dele apareceu'), '18:00');
  jornal(F('a cara dele apareceu') + .4, F('uma clinica com jiboia') + .2, 'PROCURADO: TRÁFICO DE ANIMAIS SILVESTRES');
  // =========================================================================================================
  // CENA 7 — a armação e o FBI
  // =========================================================================================================
  impacto(F('so existia uma policia'), F('e ela trabalhava dentro') - .1, 'SÓ <span style="color:#FFD45A">1 POLÍCIA</span><br>NÃO RESPONDE A ELE', { size: 100, top: 110 });
  fato(F('o escritorio do adido'), F('tipo um doleiro'), 'ADIDO LEGAL DO FBI', 'O FBI TEM ESCRITÓRIOS DENTRO DE EMBAIXADAS DOS EUA PELO MUNDO', { top: 150 });
  onoma(F('mas nao tem rede') + .3, 'PRU?', { x: 1460, y: 330, size: 110, rot: 8, fundo: '#B8C0CC', cor: '#FFFFFF', som: 'pombo' });
  led(F('as sete e quarenta'), F('um pombo cinza esperava') + .5, '07:40');
  fato(F('karen hale'), F('ela sentou ao volante') - .05, 'KAREN HALE', 'ADIDA LEGAL DO FBI NO BRASIL', { top: 150 });
  // =========================================================================================================
  // CENA 8 — o pombo no carro
  // =========================================================================================================
  onoma(F('ela xingou em ingles') + .1, 'WHAT?!', { x: 470, y: 330, size: 110, rot: -8, fundo: '#FFD25A', cor: '#1B1420', som: null });
  contador(F('em quatro segundos'), T(7, 0) - .1, 1, 4, { sufixo: ' SEGUNDOS', size: 110, top: 130, dur: 1.6 });
  contador(F('onze segundos'), T.e(9) + .6, 0, 11, { size: 150, top: 120, dur: 1.4, cor: '#FFFFFF' });
  fato(F('policia estrangeira'), F('eu preciso de um') - .05, 'LEI', 'POLÍCIA ESTRANGEIRA NÃO PODE INVESTIGAR NO BRASIL SEM AUTORIZAÇÃO DO GOVERNO', { top: 150 });
  impacto(F('um homem morto vivo'), T.e(10) + .7, 'PROVA = MORTO + VIVO<br>+ DIGITAL + TESTEMUNHA', { size: 76, top: 120, cor: '#FFFFFF' });
  // =========================================================================================================
  // CENA 9 — o telefonema
  // =========================================================================================================
  fato(F('a delegada marina teles'), F('o setor que investiga') + 1.0, 'MARINA TELES', 'DELEGADA · CORREGEDORIA DA PF', { top: 150 });
  impacto(F('sem endereco nao tem'), T.e(12) + .6, 'SEM ENDEREÇO = <span style="color:#FF5A4A">SEM OPERAÇÃO</span>', { size: 92, top: 120 });
  // =========================================================================================================
  // CENA 10 — garagem, o cheiro e o começo do HUD
  // =========================================================================================================
  impacto(F('oito milhoes de quilometros'), F('mas na madrugada do') - .1, '8 MILHÕES DE KM²', { size: 120, top: 120, sub: 'E UM ÚNICO ENDEREÇO' });
  led(F('meia-noite e vinte'), F('um rato subiu') + .3, '00:20');
  visao(F('um rato subiu'), F('e la dentro em cima') - .05, 'rato', 'RATO');
  visao(F('e puxou o ar'), F('no pulso da karen') - .05, 'cachorro', 'CACHORRO');
  impacto(F('de mato de lama'), F('no pulso da karen') - .1, 'CHEIRO DE <span style="color:#FF8A2A">BICHO</span>?', { size: 120, top: 150 });
  // ---------- HUD do relógio (canto superior direito) ----------
  const T0 = F('zero hora'), T1h = F('uma hora duas'), T2h = F('duas tres'), T3h = F('tres vinte e dois'), T4h = F('na quarta hora'), T410 = T(14, 'quatro'), T440 = F('quatro e quarenta'),
    T541 = F('cinco horas e quarenta e um'), T558 = F('cinco horas cinquenta e oito'), G1 = T(19, 'guilherme', 1), G2 = T(19, 'guilherme', 2), G3 = T(19, 'guilherme', 3), G4 = T(20, 0), HFIM = T.e(20) + 1.4;
  const TEQ = F('quarenta minutos e o cachorro'), TLAN = F('lanternas fuzis');
  { const a = T0 - .2, b = HFIM; const k = n;
    const relo = '<svg viewBox="0 0 48 52"><circle cx="24" cy="30" r="19" fill="none" stroke="#fff" stroke-width="4"/><path d="M24 30V17" stroke="#FFD45A" stroke-width="4" stroke-linecap="round"/><rect x="18" y="2" width="12" height="6" rx="2" fill="#fff"/></svg>';
    const i = clip('hud', a, b, `<div class="hudb"><div class="hudr">${relo}<span id="hc${k}">0:00</span><em>/ 6:00</em></div><div class="hudm"><span>MEMÓRIA</span><div class="hudt"><div class="hudf" id="hf${k}"></div></div><b id="hp${k}">100%</b></div></div>`, 'right:34px;top:28px');
    J.push(`tl.fromTo("#${i} .hudb",{opacity:0,x:80},{opacity:1,x:0,duration:.35,ease:"back.out(1.6)"},${f2(a)});`); SFX.push([a, 'hud']);
    const segs = [[T0, T1h - .1, 0, 60], [T1h, T2h - .1, 60, 120], [T2h, T3h - .1, 120, 180], [T3h, T4h, 180, 240], [T4h, T410, 240, 250], [T410, T440, 250, 280], [T440, T541, 280, 341], [T541, T558, 341, 358]];
    const mems = [[T4h, T4h + .7, 100, 92], [T4h + .7, T440, 92, 85], [T440, T541, 85, 41], [T541, T558, 41, 3], [G2, G2 + .6, 3, 20], [G3, G3 + .6, 20, 60], [G4, G4 + .9, 60, 100]];
    J.push(`(function(){var c=document.querySelector("#hc${k}"),f=document.querySelector("#hf${k}"),p=document.querySelector("#hp${k}"),o={m:0,v:100};function up(){var m=Math.round(o.m);c.textContent=Math.floor(m/60)+":"+String(m%60).padStart(2,"0");var v=Math.max(0,Math.round(o.v));p.textContent=v+"%";f.style.width=v+"%";var col=v>90?"#5CE08A":v>50?"#FFC94A":"#FF3A2A";f.style.background=col;p.style.color=col;c.style.color=o.m>=330?"#FF5A4A":"#fff";}
      tl.set(o,{m:0,v:100,onUpdate:up,onComplete:up},${f2(a)});${segs.map(([t0, t1, m0, m1]) => `tl.fromTo(o,{m:${m0}},{m:${m1},duration:${f2(Math.max(.1, t1 - t0))},ease:"none",immediateRender:false,onUpdate:up},${f2(t0)});`).join('')}${mems.map(([t0, t1, v0, v1]) => `tl.fromTo(o,{v:${v0}},{v:${v1},duration:${f2(Math.max(.1, t1 - t0))},ease:"${t1 - t0 < 1 ? 'power2.out' : 'none'}",immediateRender:false,onUpdate:up},${f2(t0)});`).join('')}})();`);
    pisca(`#${i} .hudm`, T4h, T4h + 1.6, .4, .3); pisca(`#${i} .hudm`, T541, T541 + 3, .3, .25); pisca(`#${i} .hudb`, T558, G2 - .1, .3, .35);
    J.push(`tl.to("#${i} .hudb",{borderColor:"#FF3A2A",boxShadow:"0 0 40px #FF3A2A88",duration:.3},${f2(T541)});tl.to("#${i} .hudb",{borderColor:"#5CE08A",boxShadow:"0 0 40px #5CE08A88",duration:.5},${f2(G4)});`);
    [T4h, T541, T558].forEach((t) => SFX.push([t, 'alerta'])); [G2, G3, G4].forEach((t) => SFX.push([t + .1, 'memoria']));
    J.push(`tl.to("#${i} .hudb",{opacity:0,scale:.8,duration:.4},${f2(b - .4)});`); R.push({ id: 'hud', a, b, r: [1420, 28, 1886, 200] }); }
  // equipe (contagem regressiva embaixo do HUD)
  { const a = TEQ, b = TLAN + 1.2; const k = n; const i = clip('equ', a, b, `<span>EQUIPE <b id="eq${k}">40:00</b></span>`, 'right:34px;top:214px');
    J.push(`tl.fromTo("#${i} span",{opacity:0,y:-10},{opacity:1,y:0,duration:.3},${f2(a)});(function(){var e=document.querySelector("#eq${k}"),o={s:2400};function up(){var s=Math.max(0,Math.round(o.s));e.textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}
      tl.fromTo(o,{s:2400},{s:1200,duration:${f2(T541 - a)},ease:"none",immediateRender:false,onUpdate:up},${f2(a)});tl.fromTo(o,{s:1200},{s:0,duration:${f2(TLAN - T541)},ease:"none",immediateRender:false,onUpdate:up},${f2(T541)});})();`);
    pisca(`#${i} span`, TLAN - 2, TLAN, .25, .3); fadeOut(`#${i} span`, b, .3); SFX.push([a, 'pop']); R.push({ id: 'equipe', a, b, r: [1560, 214, 1886, 280] }); }
  // =========================================================================================================
  // CENA 11 — o rastro
  // =========================================================================================================
  visao(F('o rastro desceu'), F('uma hora duas') - .05, 'cachorro', 'CACHORRO');
  contador(F('vinte e dois quilometros'), F('na quarta hora') - .1, 0, 22, { sufixo: ' KM', size: 130, top: 140, dur: 1.4 });
  impacto(F('e nao lembrava mais'), T.e(13) + .7, 'ESQUECEU O <span style="color:#FF5A4A">ENDEREÇO</span>', { size: 110, top: 140 });
  // =========================================================================================================
  // CENA 12 — chácara e revelação
  // =========================================================================================================
  impacto(F('o casaco ainda tava quente'), F('em marco de dois mil', F('o casaco ainda')) - .1, 'O CASACO AINDA<br>TAVA <span style="color:#FF8A2A">QUENTE</span>', { size: 100, top: 120 });
  visao(F('o casaco ainda tava quente') + .1, F('em marco de dois mil', F('o casaco ainda')) - .1, 'cachorro', 'CACHORRO');
  impacto(F('o otavio era igual'), F('e na madrugada do', F('o otavio era igual')) - .1, 'ELE É <span style="color:#FFD45A">IGUAL</span> A ELE', { size: 130, top: 130 });
  { const a = F('nao escondia um doleiro'), tr = F('ele usava o espiao'), b = F('alguem que ja tinha') - .05; const i = clip('imp', a, b, `<span class="impt de1" style="font-size:120px;color:#fff">DOLEIRO</span><span class="impt de2" style="font-size:120px;color:#FF5A4A">ESPIÃO</span>`, 'top:140px');
    J.push(`tl.set("#${i} .de2",{opacity:0,position:"absolute",left:0,right:0},0);tl.fromTo("#${i} .de1",{opacity:0,y:20},{opacity:1,y:0,duration:.3},${f2(a)});tl.to("#${i} .de1",{opacity:0,rotation:-12,y:60,duration:.25},${f2(tr - .05)});tl.fromTo("#${i} .de2",{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.18,ease:"power4.in",immediateRender:false},${f2(tr)});`);
    tremida(`#${i} .de2`, tr + .18, 14); SFX.push([a, 'pagina'], [tr, 'rasga'], [tr + .05, 'tum']); fadeOut(`#${i}`, b, .3); R.push({ id: 'doleiro', a, b, r: [560, 140, 1360, 290] }); }
  // =========================================================================================================
  // CENA 13 — a onça
  // =========================================================================================================
  onoma(F('um ronco grave') + .2, 'GRRRR…', { x: 1460, y: 330, size: 90, rot: -6, fundo: '#2A2A30', cor: '#FFD25A', som: null });
  fato(F('uma onca-pintada'), F('uma mordida que fura'), 'ONÇA-PINTADA', 'MAIOR FELINO DAS AMÉRICAS · MORDIDA MAIS FORTE DOS GRANDES GATOS PRO TAMANHO', { top: 250 });
  impacto(F('tres centimetros'), F('no cronometro cinco') - .1, '3 CM', { size: 170, top: 140, cor: '#FF5A4A' });
  { const it = [['FALCÃO', F('falcao pra fugir')], ['JIBOIA', F('jiboia pra se esconder')], ['RATO', F('rato pra entrar')]]; const a = it[0][1] - .1, b = F('porque se a corregedoria') - .05;
    const i = clip('xx', a, b, it.map(([s], k) => `<div class="xxi" id="xx${n}_${k}">${s}<b>✕</b></div>`).join(''), 'top:150px'); const kk = n - 1;
    it.forEach(([, t], k) => { J.push(`tl.fromTo("#xx${kk}_${k}",{opacity:0,scale:.6},{opacity:1,scale:1,duration:.22,ease:"back.out(3)",immediateRender:${k === 0}},${f2(t)});tl.fromTo("#xx${kk}_${k} b",{scale:3,opacity:0},{scale:1,opacity:1,duration:.18,ease:"power4.in",immediateRender:false},${f2(t + .45)});`); SFX.push([t + .45, 'erro']); });
    J.push(`tl.set("#xx${kk}_1,#xx${kk}_2",{opacity:0},0);`); fadeOut(`#${i}`, b, .3); R.push({ id: 'riscados', a, b, r: [360, 150, 1560, 300] }); }
  impacto(F('o guilherme precisava'), F('entao ele parou') - .1, 'ELE PRECISA QUE ELA<br><span style="color:#FFD45A">VIRE GENTE</span>', { size: 92, top: 120 });
  // =========================================================================================================
  // CENA 14 — o gambá
  // =========================================================================================================
  visao(F('caiu de lado um gamba'), F('e o homem quis') - .05, 'gamba', 'GAMBÁ');
  pilula(F('caiu de lado um gamba') + .4, F('a onca cheirou') + .2, 'TANATOSE', { top: 150, cor: '#FFFFFF' });
  flash(F('ficou branca'), { pico: .12, sai: 1.0 }); SFX.push([F('ficou branca'), 'estrondo']);
  // =========================================================================================================
  // CENA 15 — a invasão
  // =========================================================================================================
  contador(F('seis agentes'), F('pelado de joelhos') - .1, 0, 6, { sufixo: ' AGENTES', size: 100, top: 130, dur: .9 });
  carimbo(F('um homem que tinha morrido'), T(16, 0) - .05, 'ENCONTRADO', { top: 260, cor: '#38D27A' });
  // =========================================================================================================
  // CENA 16 — resolução
  // =========================================================================================================
  fato(F('trinta anos de prisao'), F('fechou um acordo') + 1, 'PENA NOS EUA', 'ATÉ 30 ANOS DE PRISÃO', { top: 250 });
  led(F('as seis e meia'), F('o delegado ivan fontes foi') + .5, '06:30');
  carimbo(F('foi preso na porta'), F('com a mala preta no') + .4, 'PRESO', { top: 250, size: 150 });
  impacto(F('olhou pras proprias maos') + .3, T.e(18) + .6, 'DE QUEM SÃO ESSAS MÃOS?', { size: 60, top: 160, lento: true, cor: '#E8ECF2' });
  // =========================================================================================================
  // CENA 17 — depois
  // =========================================================================================================
  { const a = F('tres semanas depois'), b = a + 2.2; const i = clip('reb', a, b, `<div class="rebb" style="background:#0A0E16EE">3 SEMANAS DEPOIS</div>`, 'top:140px');
    J.push(`tl.fromTo("#${i} .rebb",{opacity:0,y:20},{opacity:1,y:0,duration:.4,ease:"power2.out"},${f2(a)});`); fadeOut(`#${i}`, b, .3); SFX.push([a, 'swell']); R.push({ id: '3 semanas', a, b, r: [560, 140, 1360, 270] }); }
  carimbo(F('foi arquivada'), F('o jornal da tv gastou') - .05, 'ARQUIVADO', { top: 250, cor: '#5AB8FF', size: 120 });
  jornal(F('com um erro de') - .2, F('e o relatorio da') + .2, 'ERRO DE INVESTIGAÇÃO', { pequena: true, sub: 'NOTA RÁPIDA' });
  // =========================================================================================================
  // CENA 18 — final e CTA
  // =========================================================================================================
  led(F('cinco em cinco horas'), F('que ele nunca desliga') + .6, '5:00', { lado: 'dir', cor: '#5CE08A', pisc: true });
  impacto(F('qual voce viraria'), F('escreve aqui') - .05, 'QUAL ANIMAL VOCÊ VIRARIA<br><span style="color:#FFD45A">PRA ESCAPAR?</span>', { size: 92, top: 110, lento: true });
  { const a = F('escreve aqui'), b = F('se voce chegou') - .05; const i = clip('cmt', a, b, `<div class="cmtb"><svg viewBox="0 0 100 90"><path d="M10 10h80v52H44l-20 18V62H10z" fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round"/></svg><span>COMENTA: QUAL BICHO?</span></div>`, 'top:150px');
    J.push(`tl.fromTo("#${i} .cmtb",{opacity:0,scale:.5},{opacity:1,scale:1,duration:.35,ease:"back.out(3)"},${f2(a)});tl.to("#${i} svg",{scale:1.15,duration:.35,repeat:${Math.max(1, Math.floor((b - a) / .35) - 1)},yoyo:true},${f2(a + .4)});`); fadeOut(`#${i} .cmtb`, b); SFX.push([a, 'pop']); R.push({ id: 'comenta', a, b, r: [460, 150, 1460, 270] }); }
  { const a = F('deixa o like'), b = F('se inscreve') - .05; const i = clip('lk', a, b, `<div class="lkb2"><svg viewBox="0 0 64 64"><path d="M8 28h12v28H8zM24 56h22c4 0 7-3 8-6l6-18c1-4-2-8-6-8H40l3-12c1-4-3-8-7-6L24 28z" fill="#fff" stroke="#1B1420" stroke-width="4" stroke-linejoin="round"/></svg>LIKE</div>`, 'top:160px');
    J.push(`tl.fromTo("#${i} .lkb2",{opacity:0,scale:.4},{opacity:1,scale:1,duration:.35,ease:"back.out(3)"},${f2(a)});tl.to("#${i} .lkb2",{background:"#3EA6FF",scale:.92,duration:.12,yoyo:true,repeat:1},${f2(a + .9)});`); fadeOut(`#${i} .lkb2`, b); SFX.push([a, 'pop'], [a + .9, 'ding']); R.push({ id: 'like', a, b, r: [760, 160, 1160, 300] }); }
  { const a = F('se inscreve'), b = F('o mais pedido') - .05; const i = clip('lk', a, b, `<div class="lkb2 insc">INSCREVER-SE</div>`, 'top:160px');
    J.push(`tl.fromTo("#${i} .lkb2",{opacity:0,scale:.4},{opacity:1,scale:1,duration:.35,ease:"back.out(3)"},${f2(a)});tl.to("#${i} .lkb2",{background:"#5A5E66",duration:.15},${f2(a + .8)});tl.set("#${i} .lkb2",{textContent:"INSCRITO ✓"},${f2(a + .8)});`); fadeOut(`#${i} .lkb2`, b); SFX.push([a, 'pop'], [a + .8, 'ding']); R.push({ id: 'inscreve', a, b, r: [660, 160, 1260, 300] }); }
  onoma(F('o mais pedido') + .3, 'AU!', { x: 1460, y: 330, size: 140, rot: 8, fundo: '#E8A040', cor: '#FFFFFF', som: null });
  impacto(T.e(23) - .4, 682, 'E SE VOCÊ PUDESSE<br>VIRAR <span style="color:#FFD45A">QUALQUER ANIMAL?</span>', { size: 70, top: 380, lento: true, som: false });
  // onomatopeias das transformações (o som "WHOOMP" vem do 3D)
  onoma(F('as penas viraram pele') + .2, 'WHOOMP!', { x: 1460, y: 330, size: 84, rot: -8, fundo: '#FFD25A', cor: '#FFFFFF', som: null });
  onoma(F('saiu um pastor-alemao') + .1, 'WHOOMP!', { x: 470, y: 330, size: 84, rot: 8, fundo: '#FFD25A', cor: '#FFFFFF', som: null });

  const css = `
@font-face{font-family:'Caveat';src:url('assets/fonts/caveat-700.woff2');font-weight:700}
.capg{top:868px!important}
.fla,.revela{position:absolute;inset:0}.revela{background:#000}
.imp{position:absolute;left:0;width:1920px;text-align:center}
.impt{display:inline-block;font-family:Inter;font-weight:900;line-height:1.05;letter-spacing:-.01em;-webkit-text-stroke:14px #000;paint-order:stroke fill;filter:drop-shadow(0 10px 18px #000a)}
.impt span{display:inline-block}
.imps{font:800 36px Inter;color:#F2EEE6;margin-top:14px;letter-spacing:.06em;-webkit-text-stroke:7px #000;paint-order:stroke fill}
.pil{position:absolute;left:0;width:1920px;text-align:center}
.pil span{display:inline-block;white-space:nowrap;font:900 50px/1.1 Inter;letter-spacing:-.01em;padding:16px 44px;border-radius:48px;border:5px solid #1B1420;box-shadow:0 8px 0 #1B142088;max-width:1600px}
.ade{position:absolute}.adeb{display:inline-flex;align-items:center;gap:16px;border:6px solid #1B1420;border-radius:22px;padding:14px 28px;box-shadow:8px 10px 0 #1B1420AA;white-space:nowrap}
.adeb svg{width:64px;height:64px;flex:none}.adet{font:900 46px/1.05 Inter;letter-spacing:-.01em;white-space:nowrap}.ades{font:800 30px Inter;opacity:.75;margin-top:4px}
.ono{position:absolute;width:440px;height:400px}.onos{position:absolute;inset:0;width:440px;height:400px;filter:drop-shadow(0 10px 0 #0006)}
.onot{position:absolute;left:0;top:0;width:440px;height:400px;display:flex;align-items:center;justify-content:center;font-family:Inter;font-weight:900;letter-spacing:-.02em;-webkit-text-stroke:12px #1B1420;paint-order:stroke fill;white-space:nowrap}
.bal{position:absolute}.balb{background:#fff;border:6px solid #1B1420;border-radius:60px;padding:24px 34px;font:700 54px/1.1 Caveat;color:#1B1420;box-shadow:6px 8px 0 #0005;text-align:center}
.bal1,.bal2,.balr{position:absolute;display:block;background:#fff;border:5px solid #1B1420;border-radius:50%}.bal1{width:40px;height:40px;left:60px;bottom:-46px}.bal2{width:22px;height:22px;left:34px;bottom:-78px}
.balr{width:0;height:0;border-radius:0;border:0;border-left:26px solid transparent;border-right:26px solid transparent;border-top:44px solid #1B1420;left:70px;bottom:-40px;background:none}
.lis{position:absolute}.lisb{width:600px;background:#0A0E16EE;border:5px solid;border-radius:22px;padding:16px 24px 20px;box-shadow:0 14px 34px #000a}.lish{font:900 30px 'IBM Plex Mono',monospace;letter-spacing:.1em}
.lisi{display:flex;align-items:center;gap:16px;margin-top:14px;font:900 44px Inter;color:#fff;white-space:nowrap}.lisi svg{width:54px;height:54px;flex:none}

.tit{position:absolute;inset:0;overflow:hidden}.titw{position:absolute;left:0;top:300px;width:1920px;text-align:center}
.tl1,.tl2{font:900 112px/1.08 Inter;color:#fff;letter-spacing:-.01em;-webkit-text-stroke:14px #000;paint-order:stroke fill;filter:drop-shadow(0 10px 20px #000c)}.tl2{color:#FFD45A}
.tlt{display:inline-block}.tpn{position:absolute;left:0;top:0;width:26px;height:78px;filter:drop-shadow(0 0 8px #fff8)}.tpn svg{width:100%;height:100%}
.fat{position:absolute;width:660px}.fatb{background:#000000B8;border-radius:16px;padding:16px 26px 20px;box-shadow:0 10px 30px #0008;backdrop-filter:blur(4px)}
.fath{font:900 36px Inter;color:#FFD23C;letter-spacing:.02em}.fatt{font:800 34px/1.22 Inter;color:#FFFFFF;margin-top:6px}
.car{position:absolute;left:0;width:1920px;text-align:center}.car span{display:inline-block;font-family:Inter;font-weight:900;letter-spacing:.04em;border:12px solid;border-radius:20px;padding:0 40px;background:#ffffff10;text-shadow:0 0 2px #0006;opacity:.95}
.led{position:absolute}.led span{display:inline-block;font:900 78px/1 'IBM Plex Mono',monospace;background:#080808E8;border:4px solid #2A2A2A;border-radius:14px;padding:10px 26px;letter-spacing:.04em}
.sel{position:absolute;perspective:900px}.selb{display:flex;align-items:center;gap:20px;width:640px;background:#0A0E16EE;border:5px solid;border-radius:22px;padding:14px 22px;box-shadow:0 12px 34px #000a}
.seli{width:96px;height:96px;border-radius:18px;flex:none;display:flex;align-items:center;justify-content:center}.seli svg{width:70px;height:60px}
.seln{font:900 50px/1 Inter;color:#fff}.selp{font:900 28px Inter;letter-spacing:.04em;margin-top:8px}.selk{margin-left:auto;width:56px;height:56px;border-radius:50%;background:#38D27A;color:#fff;font:900 36px/56px Inter;text-align:center;border:4px solid #1B1420}
.jor{position:absolute;left:60px;width:1800px}.jorb{display:flex;align-items:stretch;height:112px;box-shadow:0 10px 30px #000a}.jort{background:#FFFFFF;color:#C81E26;font:900 44px/112px Inter;padding:0 30px;letter-spacing:.04em}
.jorm{flex:1;background:linear-gradient(#E2202A,#B8121C);color:#fff;font:900 54px/112px Inter;padding:0 34px;white-space:nowrap;overflow:hidden}.jors{display:inline-block;background:#0A0E16;color:#fff;font:800 28px Inter;padding:6px 20px;letter-spacing:.08em}
.jorp{height:76px;width:900px}.jorp .jort{font-size:32px;line-height:76px}.jorp .jorm{font-size:38px;line-height:76px}
.vis{position:absolute;inset:0;pointer-events:none}.visc{position:absolute;left:40px;top:40px;display:flex;align-items:center;gap:12px;background:#0A0E16CC;border-radius:30px;padding:8px 22px 8px 14px;font:900 30px Inter;color:#fff;letter-spacing:.06em}.visc svg{width:48px;height:30px}
.vpo{background:radial-gradient(ellipse 72% 80% at 50% 50%,#0000 58%,#0008 76%,#000 98%);box-shadow:inset 0 0 120px 30px #6A2AFF33}
.vra{background:radial-gradient(ellipse 46% 52% at 50% 55%,#0000 30%,#000C 70%,#000 100%)}.ond{position:absolute;left:810px;top:640px;width:300px;height:300px;border-radius:50%;border:5px solid #CFE8FF;box-shadow:0 0 20px #9AD0FF}
.vga{background:radial-gradient(ellipse 70% 75% at 50% 50%,#0000 50%,#021a06D0 100%);box-shadow:inset 0 0 0 2000px #20FF6018}.vga b{position:absolute;top:0;width:960px;height:1080px;background:#000}.fenda1{left:0}.fenda2{left:960px}
.vca{background:radial-gradient(ellipse 80% 85% at 50% 50%,#0000 62%,#0A1A40AA 100%)}
.vgb{background:radial-gradient(ellipse 55% 60% at 50% 50%,#0000 30%,#000000E8 85%,#000 100%)}
.reb{position:absolute;left:0;width:1920px;text-align:center}.rebb{display:inline-flex;align-items:center;gap:20px;font:900 84px/1 Inter;color:#fff;background:#1B1420E8;border:4px solid #fff;border-radius:20px;padding:16px 40px;letter-spacing:.02em}.rebb svg{width:72px;height:48px}
.esq{position:absolute;left:0;width:1920px;display:flex;justify-content:center;gap:60px}.esq span{font:900 96px Inter;color:#fff;-webkit-text-stroke:12px #000;paint-order:stroke fill}
.qp{position:absolute;left:0;width:1920px;display:flex;justify-content:center;gap:40px}.qpi{width:250px;text-align:center;color:#4A5060;border:4px solid #4A5060;border-radius:20px;background:#0A0E16DD;padding:16px 0 12px}
.qps svg{width:110px;height:140px}.qpn{font:900 30px Inter;opacity:0;margin-top:6px;white-space:nowrap}
.xx{position:absolute;left:0;width:1920px;display:flex;justify-content:center;gap:40px}.xxi{position:relative;font:900 70px Inter;color:#fff;background:#0A0E16DD;border-radius:18px;padding:12px 34px}.xxi b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#FF3A2A;font-size:150px;-webkit-text-stroke:8px #000;paint-order:stroke fill}
.hud{position:absolute}.hudb{width:450px;background:#0A0E16E6;border:4px solid #ffffff55;border-radius:20px;padding:12px 22px 16px;box-shadow:0 10px 30px #000a}
.hudr{display:flex;align-items:center;gap:12px;font:900 60px/1 'IBM Plex Mono',monospace;color:#fff}.hudr svg{width:52px;height:56px}.hudr em{font:800 30px 'IBM Plex Mono',monospace;color:#9AA3B2;font-style:normal;margin-left:6px}
.hudm{display:flex;align-items:center;gap:12px;margin-top:10px}.hudm span{font:900 22px 'IBM Plex Mono',monospace;color:#fff;letter-spacing:.08em}.hudt{flex:1;height:22px;background:#ffffff1c;border-radius:11px;overflow:hidden}.hudf{height:100%;width:100%;background:#5CE08A;border-radius:11px}.hudm b{width:80px;text-align:right;font:900 28px Inter;color:#5CE08A}
.equ{position:absolute}.equ span{display:inline-block;font:900 34px 'IBM Plex Mono',monospace;color:#fff;background:#1E2A4AE6;border:3px solid #5AB8FF;border-radius:14px;padding:6px 20px}.equ b{color:#5AB8FF}
.cmt{position:absolute;left:0;width:1920px;text-align:center}.cmtb{display:inline-flex;align-items:center;gap:24px;background:#0A0E16EE;border:3px solid #ffffff55;border-radius:28px;padding:12px 34px}.cmtb svg{width:90px;height:80px}.cmtb span{font:900 52px Inter;color:#fff}
.lk{position:absolute;left:0;width:1920px;text-align:center}.lkb2{display:inline-flex;align-items:center;gap:20px;font:900 64px Inter;color:#fff;background:#2A2E3A;border:6px solid #1B1420;border-radius:70px;padding:16px 46px;box-shadow:0 10px 0 #0008}.lkb2 svg{width:76px;height:76px}.insc{background:#E2202A}
`;
  return { H, J, R, css, SFX, T };
}
