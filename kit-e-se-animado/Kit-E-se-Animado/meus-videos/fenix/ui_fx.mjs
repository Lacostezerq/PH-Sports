// Camada de tela de "E se você ganhasse os poderes do Deadpool?" (1920x1080). Nada de traje/símbolo de marca: só a história do Guilherme.
// Título com vidro trincando e faíscas âmbar, caixa amarela do narrador (com todos os humores), contador REGEN + barra de energia,
// pausa da quarta parede (VHS, ⏸, inscreva-se, sino, adesivo do helicóptero), fichas de dossiê, timers, textos de impacto e a cortina do FIM.
// Todo tempo vem das palavras da voz (T(linha, 'frase')), nenhum número solto.
import { criaT } from './tempo.mjs';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function envUI(W) {
  const T = criaT(W); const H = [], J = [], R = [], SFX = []; let n = 0; const id = (p) => `${p}${n++}`;
  const f2 = (x) => (+x).toFixed(2);
  const fadeOut = (sel, b, d = .3) => J.push(`tl.to("${sel}",{opacity:0,duration:${d}},${f2(b - d)});`);
  const clip = (cls, a, b, inner, style = '') => { if (!(b > a)) throw new Error('clip invertido ' + cls + ' ' + a + '→' + b); const i = id(cls.split(' ')[0]); H.push(`<div id="${i}" class="clip ${cls}" data-start="${f2(a)}" data-duration="${f2(b - a)}" style="${style}">${inner}</div>`); return i; };
  const tremida = (sel, t, f = 16) => J.push(`tl.to("${sel}",{keyframes:[{x:"+=${-f}",duration:.04},{x:"+=${2 * f}",duration:.04},{x:"+=${-1.5 * f}",duration:.04},{x:"+=${f}",duration:.04},{x:"+=${-f / 2}",duration:.04}]},${f2(t)});`);
  const pisca = (sel, a, b, per = .3, min = .2) => J.push(`tl.to("${sel}",{opacity:${min},duration:${per / 2},repeat:${Math.max(1, Math.floor((b - a) / per) * 2 - 1)},yoyo:true},${f2(a)});`);
  const AMB = '#FFB02E', VERM = '#E23A3A', GELO = '#8FD8FF';

  // ================= TEXTO IMPACTO (branco, contorno preto, tremida + TUM) =================
  const impacto = (a, b, txt, { top = 150, size = 110, cor = '#FFFFFF', lento = false, som = true } = {}) => {
    const i = clip('imp', a, b, `<span class="impt" style="font-size:${size}px;color:${cor}">${txt}</span>`, `top:${top}px`);
    if (som) SFX.push([a, lento ? 'swell' : 'tum']);
    if (lento) J.push(`tl.fromTo("#${i} .impt",{opacity:0,scale:1.08,filter:"blur(14px)"},{opacity:1,scale:1,filter:"blur(0px)",duration:.8,ease:"power2.out"},${f2(a)});`);
    else { J.push(`tl.fromTo("#${i} .impt",{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.16,ease:"power4.in"},${f2(a)});`); tremida(`#${i} .impt`, a + .16, 16); }
    fadeOut(`#${i}`, b, .3); const lin = txt.split('<br>').map((l) => l.replace(/<[^>]+>/g, '').length); const w = Math.min(1800, Math.max(...lin) * size * .62);
    R.push({ id: 'impacto ' + txt.replace(/<[^>]+>/g, ''), a, b, r: [960 - w / 2, top, 960 + w / 2, top + size * 1.15 * lin.length] }); return i;
  };
  // ================= PÍLULA =================
  const pilula = (a, b, txt, { top = 70, cor = '#FFD45A', tc = '#1B1420', som = 'pop' } = {}) => {
    if (som) SFX.push([a, som]); const i = clip('pil', a, b, `<span style="background:${cor};color:${tc}">${txt}</span>`, `top:${top}px`);
    J.push(`tl.fromTo("#${i} span",{opacity:0,y:20,scale:.9},{opacity:1,y:0,scale:1,duration:.35,ease:"back.out(2)"},${f2(a)});`); fadeOut(`#${i} span`, b);
    const w = Math.min(1600, txt.replace(/<[^>]+>/g, '').length * 30 + 100); R.push({ id: 'pilula ' + txt, a, b, r: [960 - w / 2, top, 960 + w / 2, top + 96] }); return i;
  };
  // ================= ONOMATOPEIA (estrela de quadrinho) =================
  const onoma = (a, txt, { x = 1460, y = 330, cor = '#FFD23C', size = 96, dur = 1.2, rot = -8, som = 'tum', fundo = '#FF4A4A' } = {}) => {
    size = Math.min(size, Math.floor(300 / (txt.length * .62)));
    const b = a + dur; const pts = []; for (let k = 0; k < 24; k++) { const ang = k / 24 * Math.PI * 2, rr = k % 2 ? 120 : 200; pts.push(`${f2(220 + Math.cos(ang) * rr * 1.25)},${f2(200 + Math.sin(ang) * rr)}`); }
    const i = clip('ono', a, b, `<svg class="onos" viewBox="0 0 440 400"><polygon points="${pts.join(' ')}" fill="${fundo}" stroke="#1B1420" stroke-width="10" stroke-linejoin="round"/></svg><span class="onot" style="font-size:${size}px;color:${cor}">${txt}</span>`, `left:${x - 220}px;top:${y - 200}px;transform:rotate(${rot}deg)`);
    J.push(`tl.fromTo("#${i} .onos",{scale:0,rotation:-40},{scale:1,rotation:0,duration:.25,ease:"back.out(3)"},${f2(a)});`);
    J.push(`tl.fromTo("#${i} .onot",{scale:2.4,opacity:0},{scale:1,opacity:1,duration:.18,ease:"power4.in"},${f2(a + .04)});`); tremida(`#${i} .onot`, a + .22, 10);
    J.push(`tl.to("#${i}",{scale:0,opacity:0,duration:.2,ease:"back.in(2)"},${f2(b - .2)});`);
    if (som) SFX.push([a, som]); R.push({ id: 'onoma ' + txt, a, b, r: [x - 250, y - 160, x + 250, y + 160] }); return i;
  };
  // ================= RELÓGIO LED (hora da história) =================
  const led = (a, b, txt, { lado = 'esq', top = 40, cor = '#FF3A2A', pisc = false, sub } = {}) => {
    const pos = lado === 'dir' ? `right:50px;top:${top}px` : lado === 'meio' ? `left:0;width:1920px;text-align:center;top:${top}px` : `left:50px;top:${top}px`; SFX.push([a, 'bipe', .3]);
    const i = clip('led', a, b, `<span style="color:${cor};text-shadow:0 0 18px ${cor}">${esc(txt)}${sub ? `<em>${esc(sub)}</em>` : ''}</span>`, pos);
    J.push(`tl.fromTo("#${i} span",{opacity:0,scale:.7},{opacity:1,scale:1,duration:.2,ease:"back.out(3)"},${f2(a)});`); if (pisc) pisca(`#${i} span`, a + .3, b - .2, .4, .15); fadeOut(`#${i} span`, b, .25);
    const w = 90 + txt.length * 50 + (sub ? sub.length * 22 + 20 : 0);
    R.push({ id: 'led ' + txt, a, b, r: lado === 'dir' ? [1870 - w, top, 1870, top + 110] : lado === 'meio' ? [960 - w / 2, top, 960 + w / 2, top + 110] : [50, top, 50 + w, top + 110] }); return i;
  };
  // ================= CONTADOR (número que conta) =================
  const contador = (a, b, de, ate, { sufixo = '', top = 150, size = 150, cor = '#FFD45A', dur, tique = true, cx = 960 } = {}) => {
    const k = n; const i = clip('imp', a, b, `<span class="impt" style="font-size:${size}px;color:${cor}"><span id="cn${k}">${de}</span>${sufixo}</span>`, `top:${top}px` + (cx !== 960 ? `;left:${cx - 960}px` : '')); dur = dur ?? Math.min(1.6, (b - a) * .6);
    J.push(`tl.fromTo("#${i} .impt",{opacity:0,scale:1.6},{opacity:1,scale:1,duration:.2,ease:"power3.out"},${f2(a)});(function(){var o={v:${de}},el=document.querySelector("#cn${k}");tl.fromTo(o,{v:${de}},{v:${ate},duration:${f2(dur)},ease:"none",immediateRender:false,onUpdate:function(){el.textContent=Math.round(o.v)}},${f2(a + .1)});})();`);
    if (tique) { const nt = Math.min(12, Math.abs(ate - de)); for (let j = 0; j < nt; j++) SFX.push([a + .1 + j * dur / nt, 'tique']); }
    fadeOut(`#${i}`, b, .3); const w = (String(Math.max(de, ate)).length + sufixo.length) * size * .62; R.push({ id: 'contador ' + ate, a, b, r: [cx - w / 2, top, cx + w / 2, top + size * 1.1] }); return i;
  };
  // ================= ADESIVO (cartão de YouTube, torto, pulando) =================
  let lado = 0;
  const adesivo = (a, b, txt, { pos, top = 250, cor = '#FFFFFF', tc = '#1B1420', sub, som = 'pop', rot, ic = '' } = {}) => {
    if (!(b > a + .8 && b - a < 14)) throw new Error('tempo ruim: ' + txt + ' ' + a + '→' + b);
    const dir = pos || (lado++ % 2 ? 'esq' : 'dir'); const r = rot ?? (dir === 'dir' ? 3 : -3);
    const st = dir === 'dir' ? `right:70px;top:${top}px` : dir === 'esq' ? `left:70px;top:${top}px` : `left:0;width:1920px;text-align:center;top:${top}px`;
    const i = clip('ade', a, b, `<div class="adeb" style="background:${cor};color:${tc};transform:rotate(${r}deg)">${ic}<div><div class="adet">${txt}</div>${sub ? `<div class="ades">${sub}</div>` : ''}</div></div>`, st);
    J.push(`tl.fromTo("#${i} .adeb",{scale:0,rotation:${r * 4}},{scale:1,rotation:${r},duration:.42,ease:"back.out(2.6)"},${f2(a)});`);
    J.push(`tl.to("#${i} .adeb",{y:-10,duration:.9,repeat:${Math.max(1, Math.floor((b - a - .7) / .9))},yoyo:true,ease:"sine.inOut"},${f2(a + .42)});`);
    J.push(`tl.to("#${i} .adeb",{scale:0,opacity:0,duration:.22,ease:"back.in(2)"},${f2(b - .22)});`);
    if (som) SFX.push([a, som]);
    const w = Math.min(860, 150 + txt.replace(/<[^>]+>/g, '').length * 27 + (ic ? 80 : 0)), h = sub ? 150 : 100; const x0 = dir === 'dir' ? 1850 - w : dir === 'esq' ? 70 : 960 - w / 2;
    R.push({ id: 'adesivo ' + txt.replace(/<[^>]+>/g, ''), a, b, r: [x0, top, x0 + w, top + h] }); return i;
  };
  // ================= FICHA DE DOSSIÊ (papel, foto, carimbo CONFIDENCIAL) =================
  const SIL = (c) => `<svg viewBox="0 0 60 70"><rect width="60" height="70" fill="${c}"/><circle cx="30" cy="25" r="13" fill="#2A2420"/><path d="M6 70C6 48 16 40 30 40S54 48 54 70Z" fill="#2A2420"/></svg>`;
  const dossie = (a, b, nome, linhas, { ld = 'dir', top = 170, foto = '#B8B0A0', carimbo = 'CONFIDENCIAL' } = {}) => {
    if (!(b > a + 1.2)) throw new Error('dossie curto ' + nome);
    const pos = ld === 'dir' ? `right:60px;top:${top}px` : `left:60px;top:${top}px`;
    const i = clip('dos', a, b, `<div class="dosb"><div class="dosh">GSI · ARQUIVO</div><div class="dosr"><div class="dosf">${SIL(foto)}</div><div><div class="dosn">${esc(nome)}</div>${linhas.map((l) => `<div class="dosl">${l}</div>`).join('')}</div></div><div class="dosc">${carimbo}</div></div>`, pos);
    J.push(`tl.fromTo("#${i} .dosb",{opacity:0,x:${ld === 'dir' ? 140 : -140},rotation:${ld === 'dir' ? 8 : -8}},{opacity:1,x:0,rotation:${ld === 'dir' ? 2 : -2},duration:.4,ease:"back.out(1.6)"},${f2(a)});`);
    J.push(`tl.fromTo("#${i} .dosl",{opacity:0},{opacity:1,duration:.12,stagger:.18},${f2(a + .3)});`);
    J.push(`tl.fromTo("#${i} .dosc",{opacity:0,scale:2.8},{opacity:1,scale:1,duration:.14,ease:"power4.in"},${f2(a + .55 + linhas.length * .18)});`); tremida(`#${i} .dosb`, a + .7 + linhas.length * .18, 8);
    J.push(`tl.to("#${i} .dosb",{opacity:0,x:${ld === 'dir' ? 80 : -80},duration:.3},${f2(b - .3)});`); SFX.push([a, 'pagina'], [a + .55 + linhas.length * .18, 'carimbo']);
    R.push({ id: 'dossie ' + nome, a, b, r: ld === 'dir' ? [1860 - 640, top, 1860, top + 120 + 48 * linhas.length + 40] : [60, top, 700, top + 120 + 48 * linhas.length + 40] });
  };
  // ================= FAIXA "REBOBINA / TEMPO" =================
  const faixa = (a, b, txt, { top = 140, icone = '', cor = '#1B1420E8', som = 'rebobina' } = {}) => {
    const i = clip('reb', a, b, `<div class="rebb" style="background:${cor}">${icone}${txt}</div>`, `top:${top}px`);
    J.push(`tl.fromTo("#${i} .rebb",{opacity:0,x:200},{opacity:1,x:0,duration:.3,ease:"power3.out"},${f2(a)});`); if (icone) J.push(`tl.fromTo("#${i} svg",{x:0},{x:-14,duration:.25,repeat:5,yoyo:true},${f2(a + .3)});`);
    fadeOut(`#${i}`, b, .3); if (som) SFX.push([a, som]); const w = txt.replace(/<[^>]+>/g, '').length * 50 + 140; R.push({ id: 'faixa ' + txt, a, b, r: [960 - w / 2, top, 960 + w / 2, top + 130] });
  };
  const REW = '<svg viewBox="0 0 60 40"><path d="M30 4L4 20L30 36ZM56 4L30 20L56 36Z" fill="#fff"/></svg>';
  // ================= COMIDA VOANDO PRA BARRA =================
  const COMIDA = {
    barra: '<svg viewBox="0 0 80 40"><rect x="3" y="6" width="74" height="28" rx="8" fill="#D89A4A" stroke="#1B1420" stroke-width="4"/><path d="M14 12l8 16M28 12l8 16M42 12l8 16M56 12l8 16" stroke="#8A5A22" stroke-width="4"/></svg>',
    hotdog: '<svg viewBox="0 0 90 44"><rect x="4" y="12" width="82" height="24" rx="12" fill="#E8B060" stroke="#1B1420" stroke-width="4"/><rect x="0" y="16" width="90" height="12" rx="6" fill="#C8482A" stroke="#1B1420" stroke-width="3"/><path d="M12 18c8 6 14-6 22 0s14-6 22 0 14-6 22 0" fill="none" stroke="#FFD23C" stroke-width="4"/></svg>',
    pastel: '<svg viewBox="0 0 80 50"><path d="M6 44C6 14 74 14 74 44Z" fill="#F0C060" stroke="#1B1420" stroke-width="4" stroke-linejoin="round"/><path d="M12 42h56" stroke="#C88A2A" stroke-width="4" stroke-dasharray="6 5"/></svg>',
    paoq: '<svg viewBox="0 0 60 60"><circle cx="30" cy="32" r="24" fill="#F2C872" stroke="#1B1420" stroke-width="4"/><circle cx="22" cy="26" r="4" fill="#E0A84A"/><circle cx="36" cy="36" r="3" fill="#E0A84A"/></svg>',
  };
  const comida = (t, tipo, txt = '+ENERGIA', { x0 = 960, y0 = 470 } = {}) => {
    const b = t + 1.15; const i = clip('com', t, b, `<i class="comi">${COMIDA[tipo]}</i><b class="comt">${txt}</b>`, `left:0;top:0`);
    J.push(`tl.fromTo("#${i} .comi",{x:${x0 - 60},y:${y0},scale:1.6,rotation:-30,opacity:0},{opacity:1,scale:1.6,rotation:0,duration:.16},${f2(t)});tl.to("#${i} .comi",{x:250,y:118,scale:.4,rotation:360,duration:.5,ease:"power2.in"},${f2(t + .2)});tl.to("#${i} .comi",{opacity:0,duration:.08},${f2(t + .7)});`);
    J.push(`tl.fromTo("#${i} .comt",{x:${x0 - 110},y:${y0 - 80},opacity:0,scale:.6},{opacity:1,scale:1,duration:.2,ease:"back.out(3)"},${f2(t + .05)});tl.to("#${i} .comt",{y:${y0 - 150},opacity:0,duration:.55},${f2(t + .55)});`);
    SFX.push([t, 'come'], [t + .7, 'plim', .5]);
  };

  // =========================================================================================================
  // 0:00 — TÍTULO (vidro trincando + faíscas âmbar), segura 2.5 s
  // =========================================================================================================
  let seed = 11; const rr = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const trinca = (a, b, cx, cy, { n = 14, fade = true, cor = '#FFFFFF' } = {}) => { // rachaduras radiais com galhos
    let d = ''; for (let k = 0; k < n; k++) { let ang = k / n * Math.PI * 2 + rr() * .4, x = cx, y = cy; d += `M${f2(x)} ${f2(y)}`; const L = 260 + rr() * 900; for (let s = 0; s < 6; s++) { ang += (rr() - .5) * .5; x += Math.cos(ang) * L / 6; y += Math.sin(ang) * L / 6; d += ` L${f2(x)} ${f2(y)}`; if (rr() < .35) { const bx = x + Math.cos(ang + 1) * 70, by = y + Math.sin(ang + 1) * 70; d += ` M${f2(bx)} ${f2(by)} L${f2(x)} ${f2(y)}`; } } }
    let anel = ''; for (let r0 of [40, 95, 170]) { let p = ''; for (let k = 0; k <= 16; k++) { const ang = k / 16 * Math.PI * 2, r = r0 * (.8 + rr() * .4); p += `${k ? 'L' : 'M'}${f2(cx + Math.cos(ang) * r)} ${f2(cy + Math.sin(ang) * r)}`; } anel += p; }
    const i = clip('tri', a, b, `<svg viewBox="0 0 1920 1080"><path class="trl" d="${d}" pathLength="1" stroke="${cor}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path class="tra" d="${anel}" pathLength="1" stroke="${cor}" stroke-width="2.5" fill="none" opacity=".8"/><circle cx="${cx}" cy="${cy}" r="14" fill="#fff" opacity=".9"/></svg>`);
    J.push(`tl.fromTo("#${i} .trl",{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:.22,ease:"power3.out"},${f2(a)});tl.fromTo("#${i} .tra",{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:.3,ease:"power2.out"},${f2(a + .05)});`);
    if (fade) fadeOut(`#${i}`, b, .4); SFX.push([a, 'vidro']); return i; };
  const faiscas = (a, cx, cy, { nf = 34, cor = AMB, dur = 1.1 } = {}) => {
    const i = clip('fai', a, a + dur + .1, Array.from({ length: nf }, (_, k) => `<i class="fsk" id="fk${n}_${k}" style="left:${cx}px;top:${cy}px;background:${k % 4 ? cor : '#FFF2C0'}"></i>`).join('')); const kk = n - 1;
    for (let k = 0; k < nf; k++) { const ang = rr() * Math.PI * 2, d = 120 + rr() * 520; J.push(`tl.fromTo("#fk${kk}_${k}",{x:0,y:0,scale:${f2(.6 + rr())},opacity:1},{x:${f2(Math.cos(ang) * d)},y:${f2(Math.sin(ang) * d * .8 + 160 + rr() * 200)},scale:0,opacity:.2,duration:${f2(dur * (.6 + rr() * .4))},ease:"power2.out"},${f2(a)});`); }
    SFX.push([a, 'faisca']); return i; };
  { const a = 0.05, b = T(0, 'brasilia') - .02; const L1 = 'E SE VOCÊ GANHASSE', L2 = 'OS PODERES DO DEADPOOL?';
    const letras = (s, l) => [...s].map((ch, k) => `<span class="tlt" id="tl${l}_${k}">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
    const i = clip('tit', a, b, `<div class="titw"><div class="tl1">${letras(L1, 1)}</div><div class="tl2">${letras(L2, 2)}</div></div>`);
    J.push(`tl.fromTo("#${i}",{backgroundColor:"rgba(0,0,0,0)"},{backgroundColor:"rgba(10,4,0,.35)",duration:.2},${f2(a)});`);
    [[L1, 1], [L2, 2]].forEach(([s, l]) => [...s].forEach((_, k) => { const t0 = .12 + k * .025 + (l - 1) * .22;
      J.push(`tl.fromTo("#tl${l}_${k}",{opacity:0,scale:2.6,y:${f2((rr() - .5) * 60)}},{opacity:1,scale:1,y:0,duration:.22,ease:"power4.in"},${f2(t0)});`);
      J.push(`tl.to("#tl${l}_${k}",{opacity:0,y:${f2(300 + rr() * 500)},x:${f2((rr() - .5) * 400)},rotation:${f2((rr() - .5) * 160)},duration:.45,ease:"power2.in"},${f2(b - .42 + rr() * .08)});`); }));
    J.push(`tl.fromTo("#${i} .titw",{scale:1},{scale:1.06,duration:${f2(b - a - .4)},ease:"none"},${f2(a + .4)});`); tremida(`#${i} .titw`, .62, 14);
    trinca(.58, b, 1180, 520, { n: 16 }); faiscas(.6, 1180, 520, { nf: 40 }); faiscas(1.5, 760, 470, { nf: 18 }); faiscas(2.3, 1400, 560, { nf: 16 });
    SFX.push([.6, 'tum']); R.push({ id: 'titulo', a, b, r: [80, 300, 1840, 640] }); }

  // =========================================================================================================
  // ABERTURA — sala de crise, câmera de segurança, ficha do Dante
  // =========================================================================================================
  led(T(0, 'tres e quarenta'), T(0, 'numa tela') + 1.6, '03:40', { sub: 'BRASÍLIA' });
  onoma(T(0, 'leva tres tiros') + .2, 'BANG!', { x: 1460, y: 330, size: 120, rot: -8, fundo: '#FFD25A', cor: '#FFFFFF', som: null });
  contador(T(0, 'quarenta e um'), T(0, 'levanta') + .5, 0, 41, { sufixo: ' s', size: 120, top: 140, dur: 1.2 });
  { const tc = T(0, 'e joga na') + .68; trinca(tc, T(0, 'o homem do') + .5, 1250, 330, { n: 18 }); }
  impacto(T(0, 'nasceu em'), T(0, 'mas o rosto') - .05, 'NASCIDO EM <span style="color:#FFD45A">1968</span>', { size: 80, top: 772 });
  impacto(T(0, 'vinte e cinco'), T(1, 0) - .05, 'CARA DE <span style="color:#FFD45A">25</span>', { size: 84, top: 770 });
  impacto(T(1, 'um exercito'), T.e(1) + .9, 'UM EXÉRCITO<br><span style="color:#FF5A4A">QUE NÃO MORRE</span>', { size: 110, top: 120 });
  // =========================================================================================================
  // A CAIXA E 1990
  // =========================================================================================================
  led(T(2, 'a oitenta graus'), T(2, 'com doze') + .4, '-80°C', { lado: 'dir', cor: GELO });
  // (a etiqueta FÊNIX · NÃO ABRIR já aparece no próprio filme)
  faixa(T(2, 'tem que voltar'), T(2, 'em setembro') - .05, '36 ANOS ATRÁS', { icone: REW });
  led(T(2, 'em setembro'), T(2, 'o presidente') + 1.4, 'SET 1990', { cor: '#FFD45A' });
  impacto(T(2, 'de trezentos'), T(2, 'cavado') + .6, '320 METROS', { size: 120, top: 690 });
  dossie(T(3, 'testado em'), T(3, 'o coronel deu') + .4, 'CABO DANTE VAZ', ['COBAIA <b>01</b>', 'PROJETO FÊNIX · 1990', 'STATUS: <b style="color:#C8202A">ELIMINAR</b>'], { ld: 'esq', top: 150, foto: '#A8A090' });
  contador(T(3, 'onze tiros'), T(3, 'e na manha') - .05, 0, 11, { sufixo: ' TIROS', size: 100, top: 130, dur: .9, cor: '#FFFFFF' });
  impacto(T(3, 'o corpo nao'), T(4, 0) - .05, 'O CORPO <span style="color:#FF5A4A">SUMIU</span>', { size: 130, top: 150 });
  // =========================================================================================================
  // AGORA — o Guilherme, a van, o acidente
  // =========================================================================================================
  led(T(4, 'quatro e dez'), T(4, 'eixo monumental') + 1.2, '04:10');
  dossie(T(4, 'o guilherme dezenove'), T(4, 'e quarenta e dois') - .05, 'GUILHERME', ['19 ANOS', 'ENTREGADOR DE APP', 'SALDO DO DIA: <b>R$ 42</b>'], { ld: 'dir', top: 150, foto: '#D8C8A8', carimbo: 'CIVIL' });
  impacto(T(4, 'a cento e sessenta'), T(5, 0) - .05, '160 KM/H', { size: 140, top: 140, cor: '#FFD45A' });
  onoma(T(5, 'e acertou a moto') + .1, 'CRASH!', { x: 1460, y: 330, size: 110, rot: 8, som: null });
  onoma(T(5, 'estouraram') + .1, 'TSHHH!', { x: 470, y: 330, size: 90, rot: -8, fundo: AMB, cor: '#FFFFFF', som: null });
  // =========================================================================================================
  // IML
  // =========================================================================================================
  faixa(T(6, 0) + .05, T(6, 'dentro de') + 1.6, '11:50 <span style="color:#FFB02E">— 7 HORAS DEPOIS</span>', { top: 120, som: 'swell' });
  onoma(T(7, 'abre isso') - .1, 'TOC TOC!', { x: 1460, y: 360, size: 80, rot: 6, fundo: '#FFFFFF', cor: '#1B1420', som: null });

  // =========================================================================================================
  // HUD: REGEN (pena âmbar) + barra de ENERGIA (garfo e faca) + REGEN DANTE (luta) — estado calculado pelo tempo
  // =========================================================================================================
  const HA = T(8, 'a minha voz'), HB = T(57, 'o dante') + .4;
  const PAUSA0 = T(32, 'congela') - .1, PAUSA1 = T(36, 'pode voltar') + .6;
  const LUTA0 = T(48, 0), GELO0 = T(52, 'nao consertar'), DEGELO = T(55, 'o guilherme abriu');
  const regG = [HA + .3, T(18, 'com um estalo') + .1, T(31, 'sentiu o pulso') + .4, T(48, 'no braco') + .4, T(48, 'em tres') + .2];
  { const m0 = T(48, 'se destruindo'); for (let k = 0; k < 4; k++) regG.push(m0 + k * .72); }
  regG.push(T(48, 'osso estalando'), T(48, 'pele fechando'), T(48, 'sangue no') + .3, DEGELO + .4);
  const regD = [T(48, 'em dois segundos') + .1]; { const m0 = T(48, 'se destruindo') + .36; for (let k = 0; k < 4; k++) regD.push(m0 + k * .72); }
  regD.push(T(48, 'osso estalando') + .35, T(48, 'pele fechando') + .35, T(48, 'sangue no') + .65);
  // energia: [tempo, valor] com interpolação; as comidas e os gastos ficam aqui
  const EN = [[HA, 20], [T(13, 'quatro barras'), 20]]; const C4 = T(13, 'quatro barras'); [0, .45, .9, 1.35].forEach((d, k) => { EN.push([C4 + d + .65, 20 + 10 * k], [C4 + d + .75, 30 + 10 * k]); });
  EN.push([T(13, 'gasta energia'), 60], [T(13, 'gasta energia') + .6, 55]);
  const CQ = T(14, 'terceiro cachorro-quente'); EN.push([CQ + .65, 55], [CQ + .75, 72]);
  const PS1 = T(37, 'praca de alimentacao') + .3, PS2 = T(38, 'segundo pastel'); const PQ = T(45, 'pao de queijo'); const NURSE = T(55, 'pedir comida') + .5;
  const E0 = T(51, 0), E3 = T(51, 'as maos ficando');
  // depois do cachorro-quente: cada regen do Guilherme gasta 7%, cada comida enche; no clímax escorre até 3% e fica lá até o pão de queijo da enfermeira
  { let v = 72; const evs = [...regG.filter((t) => t > CQ + 1 && t < E0).map((t) => [t, -7]), [PS1 + .7, 12], [PS2 + .7, 12], [PQ + .7, 8]].sort((p, q) => p[0] - q[0]);
    for (const [t, d] of evs) { EN.push([t, v]); v = Math.max(4, Math.min(100, v + d)); EN.push([t + .15, v]); }
    EN.push([E0, v], [E3, 3], [NURSE + .7, 3], [NURSE + .85, 12]); }
  const ENf = EN.slice().sort((p, q) => p[0] - q[0]);
  { const a = HA, b = HB; const k = n;
    const PENA = `<svg viewBox="0 0 24 60"><path d="M12 2C22 16 22 42 12 58C2 42 2 16 12 2Z" fill="${AMB}" stroke="#1B1420" stroke-width="3"/><path d="M12 6V56M12 20l6-5M12 30l6-5M12 40l6-5M12 22l-6-5M12 32l-6-5" stroke="#8A4A08" stroke-width="2"/></svg>`;
    const GARFO = '<svg viewBox="0 0 40 40"><path d="M10 3v12c0 3 2 5 4 5v17M6 3v10M14 3v10M28 3c-5 3-5 14 0 16v18" fill="none" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round"/></svg>';
    const i = clip('hud', a, b, `<div class="hudb" id="hb${k}"><div class="hudr">${PENA}<span class="hudl">REGEN</span><b id="hn${k}">x1</b></div><div class="hude">${GARFO}<div class="hudt"><div class="hudf" id="hf${k}"></div></div><b id="hp${k}">20%</b></div><div class="hudd" id="hd${k}"><i class="hudx"></i><span class="hudl">DANTE</span><b id="hq${k}">x0</b></div></div>`, 'left:30px;top:26px');
    J.push(`(function(){var RG=${JSON.stringify(regG.map((x) => +x.toFixed(2)))},RD=${JSON.stringify(regD.map((x) => +x.toFixed(2)))},EN=${JSON.stringify(ENf.map(([t, v]) => [+t.toFixed(2), +v.toFixed(1)]))},A=${f2(a)},B=${f2(b)},P0=${f2(PAUSA0)},P1=${f2(PAUSA1)},L0=${f2(LUTA0)},G0=${f2(GELO0)},G1=${f2(DEGELO)};
      var hb=document.querySelector("#hb${k}"),hn=document.querySelector("#hn${k}"),hf=document.querySelector("#hf${k}"),hp=document.querySelector("#hp${k}"),hd=document.querySelector("#hd${k}"),hq=document.querySelector("#hq${k}"),o={t:A};
      function cnt(L,t){var c=0,u=9;for(var i=0;i<L.length;i++)if(L[i]<=t){c++;u=t-L[i];}return [c,u];}
      function en(t){if(t<=EN[0][0])return EN[0][1];for(var i=1;i<EN.length;i++)if(t<=EN[i][0]){var u=(t-EN[i-1][0])/Math.max(.001,EN[i][0]-EN[i-1][0]);return EN[i-1][1]+(EN[i][1]-EN[i-1][1])*u;}return EN[EN.length-1][1];}
      function up(){var t=o.t,g=cnt(RG,t),d=cnt(RD,t),v=Math.max(0,en(t)),gel=t>=G0&&t<G1;
        var op=Math.min(1,(t-A)/.35,(B-t)/.4);if(t>P0-.3&&t<P1)op=Math.min(op,Math.max(0,Math.abs(t-(P0+P1)/2)-(P1-P0)/2+.3)/.3);hb.style.opacity=Math.max(0,op);
        hn.textContent=gel?"❄":"x"+g[0];var pu=g[1]<.35?1+.5*(1-g[1]/.35):1;hn.style.transform="scale("+pu+")";hn.style.color=gel?"${GELO}":(g[1]<.35?"#FFF2C0":"${AMB}");
        var showD=t>=L0&&t<G1+2;hd.style.display=showD?"flex":"none";hq.textContent=gel?"❄":"x"+d[0];var pd=d[1]<.35?1+.5*(1-d[1]/.35):1;hq.style.transform="scale("+pd+")";hq.style.color=gel?"${GELO}":"#FF5A5A";
        hf.style.width=v+"%";var col=gel?"${GELO}":v<12?"#FF3A2A":v<35?"#FF8A2A":"#FFA41E";hf.style.background=col;hp.textContent=Math.round(v)+"%";hp.style.color=col;
        var al=!gel&&v<12&&t>${f2(T(51, 0))};hb.style.borderColor=gel?"${GELO}":al?(Math.sin(t*12)>0?"#FF3A2A":"#5A1010"):"#ffffff44";hb.style.boxShadow=gel?"0 0 40px ${GELO}88":al?"0 0 40px #FF3A2A99":"0 10px 30px #000a";hb.style.background=gel?"#0A2030E6":"#0A0E16E6";}
      tl.fromTo(o,{t:A},{t:B,duration:${f2(b - a)},ease:"none",immediateRender:true,onUpdate:up,onStart:up},A);})();`);
    SFX.push([a, 'hud']); regG.forEach((t) => SFX.push([t, 'plim'])); regD.forEach((t) => SFX.push([t, 'plimgrave'])); SFX.push([GELO0, 'gelo']);
    for (let t = T(51, 'as maos ficando'); t < T(51, 'e o dante tinha trinta') + 2; t += .5) SFX.push([t, 'bipe', .4]);
    R.push({ id: 'hud', a, b, r: [30, 26, 490, 230] }); }
  comida(C4 + 0, 'barra', '+10%'); comida(C4 + .45, 'barra', '+10%'); comida(C4 + .9, 'barra', '+10%'); comida(C4 + 1.35, 'barra', '+10%');
  comida(CQ, 'hotdog', '+ENERGIA'); comida(PS1, 'pastel'); comida(PS2, 'pastel'); comida(PQ, 'paoq'); comida(NURSE, 'paoq', '+9%');

  // =========================================================================================================
  // CAIXA DO NARRADOR — amarela, borda preta, "boca" de barrinhas que pulam a cada palavra do narrador
  // =========================================================================================================
  const NW = W.filter((w) => w.quem === 'n');
  const caixa = (a, b, { x = 1450, y = 150, fala = true } = {}) => {
    const i = clip('nar', a, b, `<div class="narb"><div class="narh">NARRADOR</div><div class="narw">${'<i></i>'.repeat(7)}</div><i class="narbr narbl"></i><i class="narbr narbd"></i><i class="naric"></i><b class="narops">OPS!</b><div class="narc">HMPF!</div><div class="nargel"></div></div>`, `left:${x}px;top:${y}px`);
    J.push(`tl.fromTo("#${i} .narb",{scale:0,rotation:-25},{scale:1,rotation:0,duration:.4,ease:"back.out(2.6)"},${f2(a)});`); SFX.push([a, 'pop']);
    J.push(`tl.fromTo("#${i}",{y:0},{y:-14,duration:1.1,repeat:${Math.max(1, Math.floor((b - a) / 1.1) - 1)},yoyo:true,ease:"sine.inOut"},${f2(a + .4)});`);
    J.push(`tl.to("#${i} .narb",{scale:0,rotation:20,duration:.25,ease:"back.in(2)"},${f2(b - .25)});`);
    if (fala) NW.filter((w) => w.start > a + .3 && w.start < b - .3).forEach((w) => J.push(`tl.fromTo("#${i} .narw i",{scaleY:.25},{scaleY:1,duration:${f2(Math.min(.12, (w.end - w.start) / 2))},yoyo:true,repeat:1,stagger:{each:.015,from:"center"},immediateRender:false},${f2(w.start)});`));
    R.push({ id: 'caixa narrador', a, b, r: [x, y, x + 360, y + 150] });
    const S = `#${i} .narb`;
    return {
      id: i,
      susto: (t) => { J.push(`tl.to("${S}",{keyframes:[{scale:1.3,y:-30,duration:.12},{scale:1,y:0,duration:.3,ease:"bounce.out"}]},${f2(t)});`); SFX.push([t, 'boing']); },
      gira: (t, voltas = 1) => { J.push(`tl.to("${S}",{rotation:"+=${360 * voltas}",duration:${.5 * voltas},ease:"power2.inOut"},${f2(t)});`); SFX.push([t, 'whoosh']); },
      empurra: (t) => { J.push(`tl.to("#${i}",{keyframes:[{x:-160,duration:.18,ease:"power2.in"},{x:0,duration:.5,ease:"elastic.out(1,.5)"}]},${f2(t)});`); SFX.push([t, 'boing']); },
      raiva: (t0, t1) => { J.push(`tl.to("${S}",{backgroundColor:"#FF5A3A",duration:.2},${f2(t0)});tl.to("${S}",{backgroundColor:"#FFE14A",duration:.4},${f2(t1)});`); for (let t = t0; t < t1 - .1; t += .25) tremida(`#${i} .narb`, t, 9); SFX.push([t0, 'raiva']); },
      ops: (t) => { J.push(`tl.fromTo("${S}",{boxShadow:"0 0 0px #FFF6A0, 8px 10px 0 #1B1420AA"},{boxShadow:"0 0 90px #FFF6A0, 8px 10px 0 #1B1420AA",duration:.25,yoyo:true,repeat:3},${f2(t)});tl.fromTo("#${i} .narops",{opacity:0,scale:0,rotation:-20},{opacity:1,scale:1,rotation:-12,duration:.3,ease:"back.out(3)"},${f2(t)});tl.to("#${i} .narops",{opacity:0,duration:.3},${f2(t + 1.6)});`); SFX.push([t, 'ops']); },
      some: (t0, t1) => { J.push(`tl.to("#${i}",{x:520,rotation:540,duration:.55,ease:"power2.in"},${f2(t0)});tl.to("#${i}",{x:0,rotation:720,duration:.5,ease:"back.out(1.6)"},${f2(t1)});tl.set("#${i}",{rotation:0},${f2(t1 + .52)});`); SFX.push([t0, 'whoosh'], [t1, 'pop']); },
      bracos: (t0) => { J.push(`tl.fromTo("#${i} .narbr",{scale:0},{scale:1,duration:.3,ease:"back.out(3)"},${f2(t0)});`); SFX.push([t0, 'pop']); },
      costas: (t0, t1) => { J.push(`tl.to("${S}",{rotationY:180,duration:.5,ease:"power2.inOut"},${f2(t0)});tl.to("${S}",{rotationY:0,duration:1.4,ease:"power1.inOut"},${f2(t1)});`); SFX.push([t0, 'whoosh']); },
      congela: (t0) => { J.push(`tl.to("${S}",{backgroundColor:"#CFEFFF",borderColor:"#2A6A9A",duration:.6},${f2(t0)});tl.fromTo("#${i} .nargel",{opacity:0},{opacity:1,duration:.6},${f2(t0)});tl.fromTo("#${i} .naric",{scaleY:0},{scaleY:1,duration:.8,ease:"power2.out"},${f2(t0 + .3)});tl.to("#${i}",{y:0,duration:.01},${f2(t0)});tl.set("#${i} .narw i",{scaleY:.15},${f2(t0 + .6)});`); SFX.push([t0, 'gelo']); },
      degela: (t0, t1) => { J.push(`tl.set("${S}",{backgroundColor:"#CFEFFF",borderColor:"#2A6A9A"},${f2(t0)});tl.set("#${i} .nargel",{opacity:1},${f2(t0)});tl.set("#${i} .naric",{scaleY:1},${f2(t0)});tl.to("${S}",{backgroundColor:"#FFE14A",borderColor:"#1B1420",duration:${f2(t1 - t0)},ease:"none"},${f2(t0)});tl.to("#${i} .nargel",{opacity:0,duration:${f2(t1 - t0)},ease:"none"},${f2(t0)});tl.to("#${i} .naric",{scaleY:0,duration:${f2(t1 - t0)}},${f2(t0)});`);
        const g = id('gota'); H.push(`<div id="${g}" class="clip gotas" data-start="${f2(t0)}" data-duration="${f2(t1 - t0 + .5)}" style="left:${x}px;top:${y}px">${'<i></i>'.repeat(5)}</div>`);
        J.push(`tl.fromTo("#${g} i",{y:150,opacity:1},{y:420,opacity:0,duration:.9,ease:"power2.in",stagger:{each:.32,repeat:${Math.max(1, Math.floor((t1 - t0) / 1.6))}}},${f2(t0 + .2)});`); for (let t = t0 + .6; t < t1; t += .9) SFX.push([t, 'pinga', .6]); },
      folheia: (t0, t1) => { const r = id('rot'); H.push(`<div id="${r}" class="clip rote" data-start="${f2(t0)}" data-duration="${f2(t1 - t0)}" style="left:${x + 80}px;top:${y + 140}px"><div class="rotp"></div><div class="rotp rotf"></div><div class="rotp rotf"></div><span>ROTEIRO</span></div>`);
        J.push(`tl.fromTo("#${r}",{scale:0,rotation:-20},{scale:1,rotation:-6,duration:.3,ease:"back.out(2.5)"},${f2(t0)});tl.fromTo("#${r} .rotf",{rotationY:0},{rotationY:-170,duration:.28,stagger:.14,repeat:${Math.max(1, Math.floor((t1 - t0 - .5) / .42))},ease:"power1.in"},${f2(t0 + .3)});tl.to("#${r}",{scale:0,duration:.2},${f2(t1 - .2)});`);
        for (let t = t0 + .3; t < t1 - .3; t += .28) SFX.push([t, 'pagina', .5]); R.push({ id: 'roteiro', a: t0, b: t1, r: [x + 80, y + 140, x + 300, y + 330] }); },
      seta: (t0, t1) => { const s = id('set'); H.push(`<div id="${s}" class="clip seta" data-start="${f2(t0)}" data-duration="${f2(t1 - t0)}" style="left:${x - 40}px;top:${y + 170}px"><svg viewBox="0 0 300 90"><path d="M10 45H220M190 12l40 33-40 33" fill="none" stroke="#FFE14A" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 45H220M190 12l40 33-40 33" fill="none" stroke="#1B1420" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>À DIREITA!</span></div>`);
        J.push(`tl.fromTo("#${s}",{scaleX:0,transformOrigin:"0% 50%"},{scaleX:1,duration:.3,ease:"back.out(2)"},${f2(t0)});tl.to("#${s} svg",{x:30,duration:.3,repeat:${Math.max(1, Math.floor((t1 - t0) / .3) - 1)},yoyo:true},${f2(t0 + .3)});`); fadeOut(`#${s}`, t1, .2); SFX.push([t0, 'pop']); R.push({ id: 'seta', a: t0, b: t1, r: [x - 40, y + 170, x + 260, y + 300] }); },
    };
  };
  // 1) IML: aparece em "a minha voz" (lá em cima perto dele), leva susto no "Quem tá falando?", gira sem graça, empurra a cara dele
  { const c = caixa(HA - .05, T.e(12) + .5); c.susto(T(9, 0) + .1); c.gira(T(10, 'eu e') + .1); c.ops(T(10, 'eu sou o narrador')); c.empurra(T(12, 'para de olhar') + .2); }
  impacto(T(12, 'regenera qualquer'), T(12, 'osso pele') - .05, 'REGENERA <span style="color:#FFB02E">TUDO</span>', { size: 120, top: 690 });
  // IML: corpo novo (lista) e a regra da energia
  { const a = T(13, 'o pescoco'), b = T(13, 'quatro barras') - .1; const it = [['PESCOÇO: SEM CICATRIZ', T(13, 'o pescoco')], ['PERNA: INTEIRA', T(13, 'a perna')], ['FOME: ABSURDA', T(13, 'fome tao')]];
    const i = clip('lis', a, b, `<div class="lisb"><div class="lish">CORPO NOVO</div>${it.map(([x], k) => `<div class="lisi" id="li${n}_${k}"><b>✓</b><span>${x}</span></div>`).join('')}</div>`, 'right:60px;top:250px'); const base = n - 1;
    it.forEach(([, t], k) => { J.push(`tl.fromTo("#li${base}_${k}",{opacity:0,x:40,scale:.6},{opacity:1,x:0,scale:1,duration:.28,ease:"back.out(2.4)",immediateRender:true},${f2(Math.max(a, t))});`); SFX.push([Math.max(a, t), 'check']); });
    J.push(`tl.fromTo("#${i} .lisb",{opacity:0,x:80},{opacity:1,x:0,duration:.3},${f2(a)});`); fadeOut(`#${i} .lisb`, b, .3); R.push({ id: 'corpo novo', a, b, r: [1260, 250, 1860, 520] }); }
  adesivo(T(13, 'porque regenerar'), T(13, 'ele saiu do iml') - .1, 'REGENERAR = <span style="color:#E2202A">GASTA ENERGIA</span>', { pos: 'meio', top: 690, cor: '#FFE14A' });
  // =========================================================================================================
  // ÚLTIMA AMOSTRA, o Dante no meio-fio
  // =========================================================================================================
  impacto(T(14, 'era o sangue'), T(14, 'o governo queria') - .05, 'ÚLTIMA AMOSTRA DE FÊNIX:<br><span style="color:#FFB02E;font-size:150px">ELE</span>', { size: 84, top: 250 });
  led(T(14, 'as sete da noite'), T(14, 'o guilherme tava sentado') + 1.4, '19:00', { lado: 'dir' });
  adesivo(T(14, 'uma cicatriz'), T(15, 0) - .1, 'CICATRIZ EM CADA DEDO', { pos: 'dir', top: 250, sub: 'E NENHUMA RUGA' });
  impacto(T(17, 'trinta e seis anos'), T(17, 'por causa') - .05, '36 ANOS<br><span style="color:#FF5A4A">SENDO CAÇADO</span>', { size: 96, top: 250 });
  // =========================================================================================================
  // FUGA: a batida, o ombro, o narrador "ajuda"
  // =========================================================================================================
  onoma(T(18, 'levou uma batida') + .2, 'BAM!', { x: 1460, y: 360, size: 130, rot: -8, som: null });
  onoma(T(18, 'com um estalo'), 'CRACK!', { x: 1460, y: 360, size: 110, rot: 8, fundo: AMB, cor: '#FFFFFF', som: 'crack' });
  { const c = caixa(T(19, 0) - .2, T(22, 'a porta do carro') + .2, { x: 1440, y: 260 }); c.susto(T(19, 'me ajuda')); c.seta(T(20, 'a sua direita') - .1, T(21, 0) + .6); c.ops(T(20, 'com uma major')); c.raiva(T(22, 0), T(22, 'a porta do carro') - .1); }
  dossie(T(22, 'a major raquel'), T(23, 0) + 2.6, 'MAJ. RAQUEL SIQUEIRA', ['GABINETE DE SEGURANÇA', 'INSTITUCIONAL · GSI', 'COLETE POR BAIXO DO BLAZER'], { ld: 'dir', top: 30, foto: '#9FB8D8' });
  // =========================================================================================================
  // CRIOPRESERVAÇÃO e o pânico do narrador
  // =========================================================================================================
  { const c = caixa(T(26, 'uma palavra') - .1, T.e(30) + .3, { x: 1440, y: 200 }); c.ops(T(26, 'criopreservacao') + .1); c.some(T(29, 0) + .05, T(30, 0) + .3); }
  pilula(T(29, 0) + .1, T(29, 'eu nao devia') + .3, 'NÃO, NÃO, NÃO!', { top: 120, cor: '#FF5A3A', tc: '#FFFFFF' });
  impacto(T(31, 'a cento e noventa'), T(31, 'uma temperatura') - .05, '-196°C', { size: 170, top: 140, cor: GELO });
  impacto(T(31, 'era pra congelar'), T(31, 'no primeiro') - .05, 'PLANO DELES:<br><span style="color:#8FD8FF">CONGELAR VOCÊ</span>', { size: 100, top: 130 });
  pilula(T(31, 'a sessenta'), T(31, 'quicou') + .6, '60 KM/H 🚗', { top: 120, cor: '#FFFFFF' });
  onoma(T(31, 'quebrou o pulso') + .1, 'CRACK!', { x: 1460, y: 360, size: 110, rot: 8, fundo: AMB, cor: '#FFFFFF', som: 'crack' });

  // =========================================================================================================
  // PAUSA DA QUARTA PAREDE — VHS, ⏸ gigante, "CENA CONGELADA", play que ele afasta, inscreva-se, sino, meta e adesivo do helicóptero
  // =========================================================================================================
  { const a = PAUSA0 + .1, b = PAUSA1; const i = clip('vhs', a, b, `<div class="vhsl"></div><div class="vhsb"></div><div class="vhsb vhsb2"></div><div class="vhst"><b>⏸</b> CENA CONGELADA</div><div class="vhsr">PAUSE&nbsp;&nbsp;00:06:3${'2'}</div>`);
    J.push(`tl.fromTo("#${i}",{opacity:0},{opacity:1,duration:.25},${f2(a)});tl.fromTo("#${i} .vhsb",{y:-200},{y:1200,duration:2.6,repeat:${Math.floor((b - a) / 2.6)},ease:"none"},${f2(a)});tl.fromTo("#${i} .vhsb2",{y:-500},{y:1100,duration:3.7,repeat:${Math.floor((b - a) / 3.7)},ease:"none"},${f2(a)});`);
    pisca(`#${i} .vhsr`, a + .5, b - 1, 1.2, .35); fadeOut(`#${i}`, b, .35); SFX.push([PAUSA0, 'fita']); R.push({ id: 'vhs tag', a, b, r: [40, 34, 640, 120] }); }
  { const a = PAUSA0 + .15, b = a + 1.7; const i = clip('pz', a, b, `<span>⏸</span>`);
    J.push(`tl.fromTo("#${i} span",{scale:3,opacity:0},{scale:1,opacity:.85,duration:.25,ease:"power3.out"},${f2(a)});tl.to("#${i} span",{scale:.18,x:-820,y:-440,opacity:0,duration:.5,ease:"power2.in"},${f2(b - .55)});`); SFX.push([a, 'tum']); }
  { const c = caixa(T(33, 0) - .1, PAUSA1 - .2, { x: 1440, y: 150 }); const pb = T(33, 0) + .3, fora = T(34, 0) + .2;
    const p = clip('play', pb, fora + .8, `<div class="playb">▶</div>`, `left:1330px;top:330px`);
    J.push(`tl.fromTo("#${p} .playb",{scale:0},{scale:1,duration:.3,ease:"back.out(3)"},${f2(pb)});tl.to("#${p} .playb",{scale:.85,duration:.12,repeat:5,yoyo:true},${f2(pb + .5)});tl.to("#${p} .playb",{x:900,y:-200,rotation:200,duration:.55,ease:"power2.in"},${f2(fora)});`); SFX.push([pb, 'pop'], [fora, 'whoosh']);
    R.push({ id: 'play', a: pb, b: fora + .8, r: [1330, 330, 1490, 490] });
    c.raiva(T(35, 0), T(35, 'disso') + .9); c.susto(T(36, 'prometeu sim') + .1); }
  pilula(T(34, 'se voce nao se inscrever') - .2, T(34, 'serio') + .5, 'ESSE CANAL MORRE SEM VOCÊ 💀', { top: 120, cor: '#FFFFFF' });
  { const a = T(34, 'aperta ai embaixo') - .3, tc = T(34, 'embaixo') + .25, ts = T(34, 'sininho') + .05, b = T(34, 'e se esse') + .2;
    const i = clip('insw', a, b, `<div class="insa">INSCREVA-SE<svg viewBox="0 0 60 80"><path d="M30 4v58M8 42l22 26 22-26" fill="none" stroke="#FFE14A" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="insb"><span class="insx">INSCREVER-SE</span><svg class="inss" viewBox="0 0 100 100"><path d="M50 10c-16 0-26 12-26 28v18l-10 14h72L76 56V38c0-16-10-28-26-28z" fill="#FFD45A" stroke="#1B1420" stroke-width="7" stroke-linejoin="round"/><circle cx="50" cy="82" r="9" fill="#FFD45A" stroke="#1B1420" stroke-width="6"/></svg></div><svg class="cur" viewBox="0 0 60 80"><path d="M6 4l44 36-20 3 12 26-10 5-12-26-14 14z" fill="#fff" stroke="#1B1420" stroke-width="5" stroke-linejoin="round"/></svg>${Array.from({ length: 22 }, (_, k) => `<i class="cft" style="background:${['#FFB02E', '#FFE14A', '#FF6A3A', '#FFFFFF'][k % 4]}"></i>`).join('')}`, 'left:0;top:560px;width:1920px');
    J.push(`tl.fromTo("#${i} .insb",{y:500},{y:0,duration:.45,ease:"back.out(1.6)"},${f2(a)});tl.fromTo("#${i} .insa",{opacity:0,y:-30},{opacity:1,y:0,duration:.3},${f2(a)});tl.to("#${i} .insa svg",{y:16,duration:.25,repeat:${Math.max(1, Math.floor((b - a) / .25) - 1)},yoyo:true},${f2(a + .3)});`);
    J.push(`tl.fromTo("#${i} .cur",{opacity:0,x:300,y:200},{opacity:1,x:0,y:0,duration:.5,ease:"power2.out"},${f2(tc - .55)});tl.to("#${i} .cur",{scale:.8,duration:.08,yoyo:true,repeat:1},${f2(tc)});tl.to("#${i} .insb",{scale:.9,duration:.08,yoyo:true,repeat:1},${f2(tc)});tl.set("#${i} .insx",{textContent:"INSCRITO ✓"},${f2(tc)});tl.to("#${i} .insx",{backgroundColor:"#5A5F6A",duration:.15},${f2(tc)});`);
    J.push(`tl.fromTo("#${i} .cft",{x:0,y:0,opacity:1,rotation:0},{x:function(k){return Math.cos(k*1.7)*(200+k*14)},y:function(k){return -120-Math.abs(Math.sin(k*2.3))*260},rotation:function(k){return k*47},opacity:0,duration:1.1,ease:"power2.out"},${f2(tc)});`);
    J.push(`tl.to("#${i} .cur",{x:255,y:-5,duration:.35,ease:"power2.inOut"},${f2(ts - .4)});tl.to("#${i} .cur",{scale:.8,duration:.08,yoyo:true,repeat:1},${f2(ts)});tl.fromTo("#${i} .inss",{rotation:0,transformOrigin:"50% 10%"},{rotation:22,duration:.09,repeat:9,yoyo:true,ease:"sine.inOut"},${f2(ts)});tl.to("#${i} .cur",{opacity:0,duration:.3},${f2(ts + .6)});`);
    fadeOut(`#${i}`, b, .3); SFX.push([a, 'whoosh'], [tc, 'clique'], [tc + .02, 'confete'], [ts, 'sino']); R.push({ id: 'inscreva', a, b, r: [560, 560, 1360, 860] }); }
  { const a = T(34, 'dez mil'), b = PAUSA1 - .3; const i = clip('meta', a, b, `<div class="metb">META: <b>10 MIL</b> = HELICÓPTERO</div>`, 'left:0;width:1920px;text-align:center;top:740px');
    J.push(`tl.fromTo("#${i} .metb",{scaleX:0},{scaleX:1,duration:.35,ease:"back.out(2)"},${f2(a)});`); fadeOut(`#${i} .metb`, b, .3); SFX.push([a, 'tchang']); R.push({ id: 'meta', a, b, r: [520, 740, 1400, 840] }); }
  const HELI = (cor = '#FFFFFF') => `<svg viewBox="0 0 220 140"><path d="M20 22H200" stroke="#1B1420" stroke-width="10" stroke-linecap="round"/><path d="M110 22v20" stroke="#1B1420" stroke-width="10"/><path d="M60 70c0-18 18-30 46-30h20c26 0 40 16 40 34s-14 30-40 30H96c-22 0-36-14-36-34z" fill="#3A7AE0" stroke="#1B1420" stroke-width="7"/><path d="M128 52h18c8 0 14 8 14 18h-32z" fill="#BFE6FF" stroke="#1B1420" stroke-width="5"/><path d="M62 74H12M12 60v28" stroke="#1B1420" stroke-width="9" stroke-linecap="round"/><path d="M80 106l-8 16h96l-8-16" fill="none" stroke="#1B1420" stroke-width="7" stroke-linecap="round"/></svg>`;
  const adesHeli = (a, b, { brilha = false, txt = 'HELICÓPTERO 🚁?' } = {}) => {
    const i = clip('heli', a, b, `<div class="helb">${HELI()}<span>${txt}</span></div>`, 'right:70px;top:300px');
    J.push(`tl.fromTo("#${i} .helb",{scale:3,rotation:-40,opacity:0},{scale:1,rotation:8,opacity:1,duration:.3,ease:"power4.in"},${f2(a)});`); tremida(`#${i} .helb`, a + .3, 8);
    J.push(`tl.to("#${i} .helb svg",{y:-8,duration:.5,repeat:${Math.max(1, Math.floor((b - a) / .5) - 1)},yoyo:true,ease:"sine.inOut"},${f2(a + .4)});`);
    if (brilha) J.push(`tl.fromTo("#${i} .helb",{boxShadow:"0 0 0px #FFE14A"},{boxShadow:"0 0 60px #FFE14A",duration:.45,repeat:${Math.max(1, Math.floor((b - a) / .45) - 1)},yoyo:true},${f2(a + .3)});`);
    J.push(`tl.to("#${i} .helb",{scale:0,duration:.22,ease:"back.in(2)"},${f2(b - .22)});`); SFX.push([a, 'carimbo']); if (brilha) SFX.push([a + .1, 'brilho']); R.push({ id: 'adesivo heli', a, b, r: [1490, 300, 1850, 560] }); return i; };
  { const i = adesHeli(T(34, 'helicoptero no final') - .1, PAUSA1 - .3); // na bronca do narrador o adesivo descola uma ponta e volta
    J.push(`tl.to("#${i} .helb",{rotation:-24,x:-40,duration:.18,yoyo:true,repeat:5},${f2(T(35, 'prometi'))});`); SFX.push([T(35, 'prometi'), 'rasga']); }
  { const a = T(36, 'pode voltar') + .1, b = a + 1.1; const i = clip('pz', a, b, `<span style="font-size:300px">▶</span>`);
    J.push(`tl.fromTo("#${i} span",{scale:.3,opacity:0},{scale:1,opacity:.85,duration:.2,ease:"back.out(2)"},${f2(a)});tl.to("#${i} span",{scale:1.8,opacity:0,duration:.5},${f2(b - .5)});`); SFX.push([a, 'rebobina']); }

  // =========================================================================================================
  // SHOPPING, TV, TIMER
  // =========================================================================================================
  { const c = caixa(T(37, 0) - .1, T(37, 'shopping') + .7, { x: 1440, y: 150 }); c.folheia(T(37, 0) + .1, T(37, 'shopping') + .6); }
  led(T(37, 'nove e vinte'), T(37, 'e o guilherme') + 1.0, '21:20', { lado: 'dir', top: 40 });
  const timer = (a, b, s0, { top = 250 } = {}) => { const k = n; const i = clip('tmr', a, b, `<span><svg viewBox="0 0 48 52"><circle cx="24" cy="30" r="19" fill="none" stroke="#fff" stroke-width="4"/><path d="M24 30V17" stroke="#FF5A4A" stroke-width="4" stroke-linecap="round"/><rect x="18" y="2" width="12" height="6" rx="2" fill="#fff"/></svg><b id="tm${k}">00:00:00</b></span>`, `left:30px;top:${top}px`);
    J.push(`tl.fromTo("#${i} span",{opacity:0,x:-60},{opacity:1,x:0,duration:.3,ease:"back.out(2)"},${f2(a)});(function(){var e=document.querySelector("#tm${k}"),o={s:${s0}};function p(x){return String(x).padStart(2,"0")}function up(){var s=Math.max(0,Math.ceil(o.s));e.textContent=p(Math.floor(s/3600))+":"+p(Math.floor(s/60)%60)+":"+p(s%60);}up();tl.fromTo(o,{s:${s0}},{s:${s0 - (b - a)},duration:${f2(b - a)},ease:"none",immediateRender:false,onUpdate:up},${f2(a)});})();`);
    fadeOut(`#${i} span`, b, .3); SFX.push([a, 'alerta']); for (let t = a + 1; t < b - .3; t += 1) SFX.push([t, 'tique', .5]); R.push({ id: 'timer', a, b, r: [30, top, 400, top + 90] }); };
  timer(T(39, 'ate meia-noite'), T(44, 0) - .1, 2 * 3600 + 40 * 60);
  { const c = caixa(T(41, 0) - .2, T(45, 0) + .3, { x: 1440, y: 150 }); c.susto(T(41, 'galpao quatro') + .1); c.bracos(T(42, 0)); c.costas(T(42, 'spoiler') + .1, T(43, 'da criopreservacao') + .2); c.ops(T(43, 'da criopreservacao') + .4);
    // holograma amarelo com o mapa dos 6 tanques, o 3 piscando
    const a = T(44, 'os tanques'), b = T(45, 0) + .2; const i = clip('holo', a, b, `<div class="holb"><div class="holh">GALPÃO 4</div><div class="holg">${[1, 2, 3, 4, 5, 6].map((k) => `<i class="${k === 3 ? 'h3' : ''}">${k}</i>`).join('')}</div></div>`, 'left:1430px;top:330px');
    J.push(`tl.fromTo("#${i} .holb",{scaleY:0,opacity:0,transformOrigin:"50% 0%"},{scaleY:1,opacity:1,duration:.35,ease:"power2.out"},${f2(a)});`); pisca(`#${i} .h3`, a + .4, b - .2, .4, .25); fadeOut(`#${i} .holb`, b, .25); SFX.push([a, 'holo']); R.push({ id: 'holograma', a, b, r: [1430, 330, 1830, 560] }); }
  pilula(T(45, 'nessa temperatura'), T(45, 'e o guilherme fez') - .05, '-80°C = <span style="color:#1A6AB0">SORO DORME</span>', { top: 690, cor: '#DFF4FF' });
  pilula(T(45, 'num corpo'), T(45, 'e o unico') - .05, '-196°C = ???', { top: 690, cor: '#8FD8FF' });
  timer(T(45, 'onze e cinquenta'), T.e(47) + .4, 8 * 60);
  led(T(45, 'onze e cinquenta'), T(45, 'o guilherme entrou') + 1.0, '23:52', { lado: 'dir' });
  adesivo(T(45, 'de chinelo'), T(45, 'e la dentro') - .05, 'CHINELO + PÃO DE QUEIJO', { pos: 'dir', top: 250, sub: 'EQUIPAMENTO DE COMBATE' });
  // =========================================================================================================
  // LUTA
  // =========================================================================================================
  onoma(T(48, 'quebrou o nariz'), 'CRACK!', { x: 1460, y: 380, size: 110, rot: -8, fundo: '#8A1A1A', cor: '#FFFFFF', som: 'crack' });
  onoma(T(48, 'quebrou a perna'), 'CRACK!', { x: 470, y: 440, size: 110, rot: 8, fundo: AMB, cor: '#FFFFFF', som: 'crack' });
  impacto(T(48, 'sem nenhum'), T(49, 0) + 1.0, 'EMPATE <span style="color:#FFB02E">INFI</span><span style="color:#FF5A4A">NITO</span>', { size: 140, top: 260 });
  impacto(T(51, 'as maos ficando'), T(51, 'e o dante tinha trinta') - .05, 'ENERGIA: <span style="color:#FF3A2A">3%</span>', { size: 130, top: 150 });
  { const c = caixa(T(51, 'ele sabia') - .1, T(52, 0) + .3, { x: 1440, y: 240, fala: true }); J.push(`tl.set("#${c.id}",{opacity:.75},${f2(T(51, 'ele sabia'))});`); }
  pilula(T(51, 'porque o narrador'), T(52, 0) + .2, 'TANQUE 3 ➜', { top: 690, cor: '#FFE14A' });
  { const a = T(52, 'e deu tres passos'), dur = 1.4; contador(a, a + 2.0, 1, 3, { sufixo: '', size: 160, top: 150, dur, cor: '#FFE14A' }); }
  impacto(T(52, 'nitrogenio liquido'), T(52, 'jorrou') + .9, '-196°C', { size: 180, top: 140, cor: GELO });
  pilula(GELO0, T(52, 'nada') + 1.6, 'REGEN: ❄ TRAVOU', { top: 690, cor: '#BFE8FF', som: 'gelo' });
  { const c = caixa(T(52, 'e pela primeira') - .1, T.e(54) + .4, { x: 1440, y: 200 }); c.congela(T(53, 0) - .2); }
  // =========================================================================================================
  // A ESCOLHA DA MAJOR, ENFERMARIA
  // =========================================================================================================
  contador(T(55, 'por quinze segundos'), T(55, 'depois rasgou') - .05, 15, 0, { sufixo: ' s', size: 110, top: 330, dur: 1.6, cor: '#FFFFFF', cx: 400 });
  onoma(T(55, 'rasgou o papel') + .1, 'RRRASGA!', { x: 1460, y: 380, size: 70, rot: -6, fundo: '#FFFFFF', cor: '#E2202A', som: 'rasga' });
  led(T(55, 'as duas e dez'), T(55, 'numa maca') + 1.4, '02:10', { lado: 'dir' });
  { const c = caixa(T(55, 'e a segunda') - .1, T(57, 'o dante') + .3, { x: 1440, y: 60 }); c.degela(T(55, 'e a segunda'), T(57, 'por pouco') + .2); c.susto(T(56, 'ainda') + .1);
    // suspiro de alívio no "Por pouco"
    J.push(`tl.to("#${c.id} .narb",{scaleY:.82,scaleX:1.08,duration:.35,yoyo:true,repeat:1,ease:"sine.inOut"},${f2(T(57, 'por pouco'))});`); SFX.push([T(57, 'por pouco'), 'suspiro']); }
  // =========================================================================================================
  // FINAL: tanque, moto, helicóptero, CTA, cortina
  // =========================================================================================================
  pilula(T(57, 'ele levanta') - .1, T(57, 'parar de rodar') + .8, '<span style="color:#FFB02E">✦</span> REGEN +1', { top: 120, cor: '#1B1420', tc: '#FFB02E', som: 'plim' });
  led(T(58, 'as seis da tarde'), T(58, 'um helicoptero') - .1, '18:00', { lado: 'dir' });
  adesHeli(T(58, 'um helicoptero') - .05, T(58, 'pousou') + 1.6, { brilha: true, txt: 'META BATIDA ✓' });
  impacto(T(58, 'a gente precisa'), T(59, 0) - .05, 'A GENTE PRECISA DE<br><span style="color:#FFB02E">ALGUÉM QUE NÃO MORRE</span>', { size: 76, top: 120, lento: true });
  { const c = caixa(T(59, 0) + .2, T.e(60) + .5, { x: 1440, y: 150 }); c.raiva(T(59, 'helicoptero') - .2, T.e(60) + .2); c.folheia(T(59, 'helicoptero'), T.e(60) + .3); }
  impacto(T(61, 'comenta qual'), T(61, 'e qual') - .05, 'QUAL PODER<br><span style="color:#FFB02E">VOCÊ QUERIA?</span>', { size: 104, top: 110, lento: true });
  { const a = T(61, 'comenta qual') + .2, b = T(61, 'e qual') - .05; const i = clip('cmt', a, b, `<div class="cmtb"><svg viewBox="0 0 100 90"><path d="M10 10h80v52H44l-20 18V62H10z" fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round"/></svg><span>COMENTA AQUI 👇</span></div>`, 'top:690px');
    J.push(`tl.fromTo("#${i} .cmtb",{opacity:0,scale:.5},{opacity:1,scale:1,duration:.35,ease:"back.out(3)"},${f2(a)});tl.to("#${i} svg",{scale:1.15,duration:.35,repeat:${Math.max(1, Math.floor((b - a) / .35) - 1)},yoyo:true},${f2(a + .4)});`); fadeOut(`#${i} .cmtb`, b); SFX.push([a, 'pop']); R.push({ id: 'comenta', a, b, r: [560, 690, 1360, 810] }); }
  pilula(T(61, 'o mais pedido'), T(61, 'e quem ainda') - .05, 'O MAIS PEDIDO VIRA O PRÓXIMO VÍDEO', { top: 120, cor: '#FFE14A' });
  { const a = T(61, 'e quem ainda'), tc = T(61, 'inscreveu') + .3, te = T(61, 'de olho'), b = T(62, 0) + .25;
    const i = clip('insw', a, b, `<div class="insb"><span class="insx">INSCREVER-SE</span><svg class="inss" viewBox="0 0 100 100"><path d="M50 10c-16 0-26 12-26 28v18l-10 14h72L76 56V38c0-16-10-28-26-28z" fill="#FFD45A" stroke="#1B1420" stroke-width="7" stroke-linejoin="round"/><circle cx="50" cy="82" r="9" fill="#FFD45A" stroke="#1B1420" stroke-width="6"/></svg></div><svg class="cur" viewBox="0 0 60 80"><path d="M6 4l44 36-20 3 12 26-10 5-12-26-14 14z" fill="#fff" stroke="#1B1420" stroke-width="5" stroke-linejoin="round"/></svg><div class="olho"><svg viewBox="0 0 160 70"><ellipse cx="40" cy="35" rx="34" ry="26" fill="#fff" stroke="#1B1420" stroke-width="6"/><ellipse cx="120" cy="35" rx="34" ry="26" fill="#fff" stroke="#1B1420" stroke-width="6"/><circle class="pup" cx="48" cy="38" r="12" fill="#1B1420"/><circle class="pup" cx="128" cy="38" r="12" fill="#1B1420"/></svg><span>TÔ DE OLHO</span></div>`, 'left:0;top:120px;width:1920px');
    J.push(`tl.fromTo("#${i} .insb",{opacity:0,y:-40},{opacity:1,y:0,duration:.4,ease:"back.out(2)"},${f2(a)});tl.fromTo("#${i} .cur",{opacity:0,x:300,y:200},{opacity:1,x:0,y:0,duration:.5,ease:"power2.out"},${f2(tc - .55)});tl.to("#${i} .cur",{scale:.8,duration:.08,yoyo:true,repeat:1},${f2(tc)});tl.set("#${i} .insx",{textContent:"INSCRITO ✓"},${f2(tc)});tl.to("#${i} .insx",{backgroundColor:"#5A5F6A",duration:.15},${f2(tc)});tl.fromTo("#${i} .inss",{rotation:0,transformOrigin:"50% 10%"},{rotation:22,duration:.09,repeat:7,yoyo:true},${f2(tc + .4)});tl.to("#${i} .cur",{opacity:0,duration:.3},${f2(tc + .7)});`);
    J.push(`tl.fromTo("#${i} .olho",{opacity:0,scale:.3},{opacity:1,scale:1,duration:.3,ease:"back.out(3)"},${f2(te - .2)});tl.to("#${i} .pup",{x:-14,duration:.3,repeat:3,yoyo:true,ease:"sine.inOut"},${f2(te + .2)});`);
    fadeOut(`#${i}`, b, .25); SFX.push([a, 'pop'], [tc, 'clique'], [tc + .4, 'sino'], [te - .2, 'pop']); R.push({ id: 'inscreva fim', a, b, r: [560, 120, 1360, 470] }); }
  // cortina preta do FIM: o narrador puxa, o Guilherme puxa de volta, e no fim ela fecha de vez
  { const a = T(62, 0), b = 723.2, t1 = T(62, 'guilherme'), t2 = T(63, 0) + .1, t3 = T(63, 'narrador') + .3;
    const c = caixa(a + .25, b + .1, { x: 780, y: 30, fala: true }); c.raiva(a + .5, t2);
    const i = clip('cort', a, b + .1, `<div class="cortp"><div class="cortt">FIM</div></div>`);
    J.push(`tl.fromTo("#${i} .cortp",{y:-1080},{y:-640,duration:${f2(t1 - a)},ease:"power1.inOut"},${f2(a + .2)});tl.to("#${i} .cortp",{y:-860,duration:.5,ease:"back.out(2)"},${f2(t2)});tl.to("#${i} .cortp",{y:0,duration:${f2(Math.max(.4, b - .1 - t3))},ease:"power2.in"},${f2(t3)});`);
    SFX.push([a + .2, 'cortina'], [t2, 'whoosh'], [t3, 'cortina'], [b - .15, 'tum']); }

  const css = `
@font-face{font-family:'Caveat';src:url('assets/fonts/caveat-700.woff2');font-weight:700}
.capg{top:868px!important;z-index:20}
.imp{position:absolute;left:0;width:1920px;text-align:center}
.impt{display:inline-block;font-family:Inter;font-weight:900;line-height:1.05;letter-spacing:-.01em;-webkit-text-stroke:14px #000;paint-order:stroke fill;filter:drop-shadow(0 10px 18px #000a)}
.impt span{display:inline-block}
.pil{position:absolute;left:0;width:1920px;text-align:center}
.pil span{display:inline-block;white-space:nowrap;font:900 50px/1.1 Inter;letter-spacing:-.01em;padding:16px 44px;border-radius:48px;border:5px solid #1B1420;box-shadow:0 8px 0 #1B142088;max-width:1600px}
.ade{position:absolute}.adeb{display:inline-flex;align-items:center;gap:16px;border:6px solid #1B1420;border-radius:22px;padding:14px 28px;box-shadow:8px 10px 0 #1B1420AA;white-space:nowrap}
.adet{font:900 46px/1.05 Inter;letter-spacing:-.01em;white-space:nowrap}.ades{font:800 30px Inter;opacity:.75;margin-top:4px}
.ono{position:absolute;width:440px;height:400px}.onos{position:absolute;inset:0;width:440px;height:400px;filter:drop-shadow(0 10px 0 #0006)}
.onot{position:absolute;left:0;top:0;width:440px;height:400px;display:flex;align-items:center;justify-content:center;font-family:Inter;font-weight:900;letter-spacing:-.02em;-webkit-text-stroke:12px #1B1420;paint-order:stroke fill;white-space:nowrap}
.led{position:absolute}.led span{display:inline-block;font:900 78px/1 Inter;background:#080808E8;border:4px solid #2A2A2A;border-radius:14px;padding:12px 26px;letter-spacing:.04em;font-variant-numeric:tabular-nums}.led em{font:800 30px Inter;color:#C8CCD4;font-style:normal;margin-left:18px;letter-spacing:.1em;text-shadow:none;vertical-align:middle}
.tit{position:absolute;inset:0;overflow:hidden}.titw{position:absolute;left:0;top:330px;width:1920px;text-align:center}
.tl1,.tl2{font:900 116px/1.18 Inter;color:#fff;letter-spacing:-.01em;-webkit-text-stroke:16px #000;paint-order:stroke fill;filter:drop-shadow(0 10px 24px #000c)}.tl2{color:#FFB02E;filter:drop-shadow(0 0 30px #FF8A0099) drop-shadow(0 10px 24px #000c)}
.tlt{display:inline-block}
.tri{position:absolute;inset:0;pointer-events:none}.tri svg{width:1920px;height:1080px;filter:drop-shadow(0 0 4px #9ADFFF) drop-shadow(0 2px 2px #0008)}
.fai{position:absolute;inset:0}.fsk{position:absolute;width:12px;height:12px;border-radius:50% 50% 50% 0;box-shadow:0 0 14px #FFB02E,0 0 4px #fff}
.dos{position:absolute;width:640px}.dosb{position:relative;background:#F2EAD6;border:3px solid #8A7A5A;border-radius:6px;padding:16px 24px 22px;box-shadow:10px 14px 0 #0008;color:#2A2420}
.dosh{font:800 22px Inter;letter-spacing:.2em;color:#7A6A4A;border-bottom:2px dashed #B8A880;padding-bottom:6px;margin-bottom:12px}.dosr{display:flex;gap:20px;align-items:flex-start}
.dosf{width:120px;height:140px;flex:none;border:3px solid #2A2420;background:#fff;padding:4px;filter:grayscale(1) contrast(1.1)}.dosf svg{width:100%;height:100%}
.dosn{font:900 40px/1.05 Inter;letter-spacing:.01em}.dosl{font:700 28px/1.5 Inter;color:#3A3228}
.dosc{position:absolute;right:20px;bottom:16px;font:900 46px Inter;color:#C8202A;border:6px solid #C8202A;border-radius:10px;padding:0 14px;transform:rotate(-12deg);letter-spacing:.06em;background:#F2EAD6CC}
.eti{position:absolute}.etib{display:inline-block;background:#F0DFA8;border:2px solid #B89A50;padding:18px 54px 20px;box-shadow:8px 12px 0 #0007;transform:rotate(-4deg)}.etit{font:700 110px/1 Caveat;color:#2A1A10}.etis{font:700 60px/1 Caveat;color:#8A2A1A;margin-top:4px}
.reb{position:absolute;left:0;width:1920px;text-align:center}.rebb{display:inline-flex;align-items:center;gap:20px;font:900 72px/1 Inter;color:#fff;border:4px solid #fff;border-radius:20px;padding:16px 40px;letter-spacing:.02em}.rebb svg{width:72px;height:48px}
.com{position:absolute;left:0;top:0;width:1920px;height:1080px;pointer-events:none}.comi{position:absolute;left:0;top:0;width:110px;height:70px;filter:drop-shadow(0 0 14px #FFB02E)}.comi svg{width:100%;height:100%}.comt{position:absolute;left:0;top:0;font:900 56px Inter;color:#FFB02E;-webkit-text-stroke:10px #1B1420;paint-order:stroke fill;white-space:nowrap}
.hud{position:absolute}.hudb{width:460px;border:4px solid #ffffff44;border-radius:20px;padding:10px 20px 14px;box-shadow:0 10px 30px #000a}
.hudr,.hudd{display:flex;align-items:center;gap:12px}.hudr svg{width:30px;height:58px}.hudl{font:900 34px Inter;color:#fff;letter-spacing:.06em}.hudr b,.hudd b{font:900 56px/1 Inter;margin-left:auto;display:inline-block;transform-origin:100% 50%;font-variant-numeric:tabular-nums}
.hude{display:flex;align-items:center;gap:12px;margin-top:6px}.hude svg{width:36px;height:36px}.hudt{flex:1;height:24px;background:#ffffff1c;border-radius:12px;overflow:hidden;border:2px solid #ffffff33}.hudf{height:100%;width:20%;border-radius:10px}.hude b{width:82px;text-align:right;font:900 30px Inter}
.hudd{margin-top:8px;border-top:2px solid #ffffff22;padding-top:6px}.hudd .hudl{color:#FF8A8A;font-size:28px}.hudd b{font-size:44px}.hudx{width:22px;height:22px;border-radius:50%;background:#8A1A1A;box-shadow:0 0 12px #FF3A2A}
.nar{position:absolute;perspective:700px;z-index:31}.narb{position:relative;width:360px;background:#FFE14A;border:7px solid #1B1420;border-radius:6px;padding:10px 18px 14px;box-shadow:8px 10px 0 #1B1420AA;transform-style:preserve-3d}
.narh,.narw{backface-visibility:hidden}.narc{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 54px Inter;color:#1B1420;transform:rotateY(180deg);backface-visibility:hidden}
.narh{font:900 38px Inter;color:#1B1420;letter-spacing:.06em;text-align:center}.narw{display:flex;justify-content:center;align-items:center;gap:8px;height:60px;margin-top:4px}.narw i{display:block;width:16px;height:52px;background:#1B1420;border-radius:8px;transform:scaleY(.25)}
.narw i:nth-child(2),.narw i:nth-child(6){height:40px}.narw i:nth-child(1),.narw i:nth-child(7){height:26px}
.narbr{position:absolute;top:70px;width:90px;height:22px;background:#FFE14A;border:6px solid #1B1420;border-radius:12px;transform:scale(0)}.narbl{left:60px;transform-origin:0 50%;rotate:18deg}.narbd{right:60px;transform-origin:100% 50%;rotate:-18deg}
.naric{position:absolute;left:150px;bottom:-78px;width:0;height:0;border-left:22px solid transparent;border-right:22px solid transparent;border-top:80px solid #CFEFFF;filter:drop-shadow(0 0 6px #fff);transform:scaleY(0);transform-origin:50% 0}
.narops{position:absolute;right:-40px;top:-50px;font:900 54px Inter;color:#FFFFFF;-webkit-text-stroke:10px #1B1420;paint-order:stroke fill;opacity:0}
.nargel{position:absolute;inset:-6px;border-radius:6px;opacity:0;background:repeating-linear-gradient(135deg,#ffffff66 0 6px,#ffffff00 6px 22px);box-shadow:inset 0 0 30px #fff}
.gotas{position:absolute;width:360px;height:10px}.gotas i{position:absolute;top:0;width:16px;height:22px;background:#8FD8FF;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;box-shadow:0 0 8px #fff}.gotas i:nth-child(1){left:60px}.gotas i:nth-child(2){left:140px}.gotas i:nth-child(3){left:210px}.gotas i:nth-child(4){left:280px}.gotas i:nth-child(5){left:170px}
.rote{position:absolute;width:210px;height:180px;perspective:600px}.rotp{position:absolute;left:0;top:0;width:200px;height:160px;background:#FFFFFF;border:5px solid #1B1420;border-radius:6px;transform-origin:0 50%;background-image:repeating-linear-gradient(#fff 0 22px,#C8D0DC 22px 25px)}.rote span{position:absolute;left:30px;top:56px;font:900 28px Inter;color:#C8202A;transform:rotate(-8deg)}
.seta{position:absolute;width:320px}.seta svg{width:300px;height:90px}.seta span{display:block;font:900 40px Inter;color:#FFE14A;-webkit-text-stroke:8px #1B1420;paint-order:stroke fill}
.vhs{position:absolute;inset:0;pointer-events:none}.vhsl{position:absolute;inset:0;background:repeating-linear-gradient(#0000 0 3px,#00000030 3px 5px)}
.vhsb{position:absolute;left:0;width:1920px;height:40px;background:linear-gradient(#ffffff00,#ffffff38,#ffffff00);filter:blur(2px)}.vhsb2{height:14px;background:linear-gradient(#ffffff00,#ffffff55,#ffffff00)}
.vhst{position:absolute;left:40px;top:34px;font:900 52px Inter;color:#fff;letter-spacing:.04em;text-shadow:3px 0 #FF2A6A,-3px 0 #2AE0FF}.vhst b{font-size:56px}
.vhsr{position:absolute;right:50px;top:40px;font:800 40px Inter;color:#fff;letter-spacing:.08em;text-shadow:2px 0 #FF2A6A,-2px 0 #2AE0FF}
.pz{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}.pz span{font:900 360px/1 Inter;color:#fff;-webkit-text-stroke:14px #000;paint-order:stroke fill;filter:drop-shadow(0 0 40px #000c)}
.play{position:absolute}.playb{width:160px;height:160px;border-radius:50%;background:#E2202A;border:7px solid #1B1420;font:900 80px/146px Inter;color:#fff;text-align:center;box-shadow:6px 8px 0 #0008}
.insw{position:absolute;text-align:center;height:420px}.insa{display:inline-flex;align-items:center;gap:16px;font:900 64px Inter;color:#FFE14A;-webkit-text-stroke:10px #1B1420;paint-order:stroke fill;margin-bottom:26px}.insa svg{width:50px;height:70px}
.insb{display:inline-flex;align-items:center;gap:24px;position:relative}.insx{display:inline-block;white-space:nowrap;font:900 72px Inter;color:#fff;background:#E2202A;border:7px solid #1B1420;border-radius:70px;padding:16px 54px;box-shadow:0 10px 0 #0008}.inss{width:120px;height:120px}
.insw > div:nth-child(1){display:flex;justify-content:center}.insw .insb{display:flex;justify-content:center}
.cur{position:absolute;left:1000px;top:120px;width:70px;height:90px}.cft{position:absolute;left:950px;top:160px;width:18px;height:28px;border:2px solid #1B1420}
.meta{position:absolute}.metb{display:inline-block;font:900 60px Inter;color:#1B1420;background:#FFE14A;border:6px solid #1B1420;border-radius:18px;padding:12px 36px;box-shadow:8px 10px 0 #0009}.metb b{color:#E2202A}
.heli{position:absolute}.helb{display:inline-flex;flex-direction:column;align-items:center;background:#FFFFFF;border:7px solid #1B1420;border-radius:26px;padding:12px 18px 10px;box-shadow:8px 10px 0 #0009}.helb svg{width:240px;height:150px}.helb span{font:900 36px Inter;color:#1B1420;white-space:nowrap}
.tmr{position:absolute}.tmr span{display:inline-flex;align-items:center;gap:12px;font:900 54px/1 Inter;color:#fff;background:#1A0A0AE6;border:4px solid #FF5A4A;border-radius:16px;padding:10px 22px;font-variant-numeric:tabular-nums;box-shadow:0 0 30px #FF3A2A55}.tmr svg{width:46px;height:50px}
.holo{position:absolute}.holb{width:400px;background:#FFE14A22;border:3px solid #FFE14A;border-radius:12px;padding:10px 16px 16px;box-shadow:0 0 40px #FFE14A66,inset 0 0 30px #FFE14A33}.holh{font:900 30px Inter;color:#FFE14A;letter-spacing:.12em;text-align:center}
.holg{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:10px}.holg i{display:block;height:64px;border:4px solid #FFE14A;border-radius:50%;font:900 36px/56px Inter;color:#FFE14A;text-align:center;font-style:normal}.holg i.h3{background:#FFE14A;color:#1B1420;box-shadow:0 0 30px #FFE14A}
.lis{position:absolute}.lisb{width:640px;background:#0A0E16EE;border:5px solid #FFB02E;border-radius:22px;padding:16px 24px 20px;box-shadow:0 14px 34px #000a}.lish{font:900 30px Inter;letter-spacing:.12em;color:#FFB02E}
.lisi{display:flex;align-items:center;gap:16px;margin-top:14px;font:900 36px Inter;color:#fff;white-space:nowrap}.lisi b{display:inline-block;width:50px;height:50px;border-radius:50%;background:#38D27A;color:#fff;font:900 34px/50px Inter;text-align:center;border:4px solid #1B1420;flex:none}
.cmt{position:absolute;left:0;width:1920px;text-align:center}.cmtb{display:inline-flex;align-items:center;gap:24px;background:#0A0E16EE;border:3px solid #ffffff55;border-radius:28px;padding:12px 34px}.cmtb svg{width:90px;height:80px}.cmtb span{font:900 52px Inter;color:#fff}
.olho{display:inline-flex;align-items:center;gap:18px;margin-top:22px;background:#0A0E16EE;border-radius:30px;padding:10px 30px}.olho svg{width:160px;height:70px}.olho span{font:900 50px Inter;color:#fff}
.cort{position:absolute;inset:0;overflow:hidden;z-index:30}.cortp{position:absolute;left:0;top:0;width:1920px;height:1080px;background:repeating-linear-gradient(90deg,#120808 0 60px,#1E0C0C 60px 120px);border-bottom:14px solid #FFB02E;box-shadow:0 20px 40px #000c;display:flex;align-items:flex-end;justify-content:center}
.cortt{font:900 220px/1 Inter;color:#FFB02E;margin-bottom:60px;-webkit-text-stroke:10px #000;paint-order:stroke fill;filter:drop-shadow(0 0 30px #FF8A0088)}
`;
  return { H, J, R, css, SFX, T };
}
