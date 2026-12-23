// Camada de tela de "E se você pudesse ver quantos dias cada pessoa ainda tem de vida?" (1920x1080). Base: a do multiverso. Nada de marca nem rosto real.
// Título saindo da rachadura de 3 pontas e se estilhaçando, relógio gigante, HUD fixo (bateria, relógio, sinal → setinha),
// placas de cada universo na cor dele, regras do controle, moldura de celular com balões CASA, botões SIM/NÃO, like com pilha e inscreva-se.
// Todo tempo vem das palavras da voz (T(linha, 'frase')); o HUD usa a mesma tabela das cenas 3D (src/hud_t.js).
import { criaT } from './tempo.mjs';
import { HUD_T, SETA } from './src/hud_t.js';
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
  const impacto = (a, b, txt, { top = 150, size = 110, cor = '#FFFFFF', lento = false, som = true, lado = '' } = {}) => {
    const i = clip('imp', a, b, `<span class="impt" style="font-size:${size}px;color:${cor}">${txt}</span>`, `top:${top}px` + (lado === 'esq' ? ';left:90px;right:auto;width:auto;text-align:left' : ''));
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

  // ================= TÍTULO: a rachadura de 3 pontas abre a tela, o título sai da fresta e se estilhaça =================
  const RACHA = 'M960 -20 L930 180 L1010 330 L905 520 L985 690 L940 860 L975 1100';
  const RAMOS = ['M1010 330 L1160 290 L1260 340', 'M905 520 L760 560 L690 520', 'M985 690 L1120 760'];
  const titulo = (a, b) => {
    const pal = [['E', 'SE', 'VOCÊ', 'PUDESSE', 'VER'], ['QUANTOS', 'DIAS', 'CADA', 'PESSOA'], ['AINDA', 'TEM', 'DE', 'VIDA?']];
    const lin = pal.map((l, k) => `<div class="mvtl${k}">${l.map((p) => `<span class="mvtp">${p}</span>`).join(' ')}</div>`).join('');
    const i = clip('mvtit', a, b, `<div class="mvtw">${lin}</div>`);
    J.push(`tl.fromTo("#${i} .mvtp",{opacity:0,scaleX:.1,filter:"blur(10px)"},{opacity:1,scaleX:1,filter:"blur(0px)",duration:.3,stagger:.05,ease:"back.out(2)"},${f2(a + .1)});`);
    J.push(`tl.to("#${i} .mvtw",{scale:1.06,duration:${f2(b - a - .9)},ease:"none"},${f2(a + .6)});`);
    // estilhaça: cada palavra voa pra um lado girando
    J.push(`tl.to("#${i} .mvtp",{x:function(k){return (k%2?1:-1)*(240+k*70)},y:function(k){return (k%3-1)*200+120},rotation:function(k){return (k%2?1:-1)*(30+k*12)},opacity:0,duration:.45,ease:"power2.in",stagger:.02},${f2(b - .5)});`);
    SFX.push([a, 'vidro'], [b - .5, 'crack']); R.push({ id: 'titulo', a, b, r: [160, 300, 1760, 640] });
  };
  // ================= RELÓGIO GIGANTE (conta pra baixo em segundos reais) =================
  const relogioG = (a, b, seg0, { top = 330, size = 260, cor = '#FF3A2A', som = true } = {}) => {
    const k = n; const i = clip('mvrg', a, b, `<span id="rg${k}" style="font-size:${size}px;color:${cor};text-shadow:0 0 40px ${cor}">00:00</span>`, `top:${top}px`);
    J.push(`(function(){var el=document.querySelector("#rg${k}"),o={v:0};function f(v){var s=Math.max(0,Math.ceil(${seg0}-v));el.textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}f(0);tl.fromTo(o,{v:0},{v:${f2(b - a)},duration:${f2(b - a)},ease:"none",immediateRender:false,onUpdate:function(){f(o.v)}},${f2(a)});})();`);
    J.push(`tl.fromTo("#${i} span",{scale:1.5,opacity:0},{scale:1,opacity:1,duration:.2,ease:"power3.out"},${f2(a)});`); tremida(`#${i} span`, a + .2, 10); fadeOut(`#${i}`, b, .2);
    if (som) { SFX.push([a, 'tum']); for (let s = 1; s < b - a; s++) SFX.push([a + s, 'tique']); }
    const w = size * 3.1; R.push({ id: 'relogio ' + seg0, a, b, r: [960 - w / 2, top, 960 + w / 2, top + size * 1.1] }); return i;
  };
  // ================= HORA GRANDE NO CANTO (16:17...) =================
  const hora = (a, b, txt, { cor = '#FFFFFF' } = {}) => {
    const i = clip('mvho', a, b, `<span style="color:${cor}">${txt}</span>`);
    J.push(`tl.fromTo("#${i} span",{x:-120,opacity:0,skewX:-12},{x:0,opacity:1,skewX:0,duration:.25,ease:"back.out(2)"},${f2(a)});`); fadeOut(`#${i}`, b, .25);
    SFX.push([a, 'bipe', .6]); R.push({ id: 'hora ' + txt, a, b, r: [50, 40, 600, 210] }); return i;
  };
  // ================= PLACA DO UNIVERSO (canto superior esquerdo, cor de cada mundo) =================
  const placa = (a, b, nome, { cor = '#fff', fundo = '#111', borda, sub = '', espelho = false, rot = -3 } = {}) => {
    const i = clip('mvpl', a, b, `<div class="mvplb" style="background:${fundo};color:${cor};border-color:${borda || cor};box-shadow:0 0 34px ${borda || cor}66,8px 10px 0 #0008;transform:rotate(${rot}deg)${espelho ? ' scaleX(-1)' : ''}"><div class="mvplk">UNIVERSO</div><div class="mvpln">${nome}</div>${sub ? `<div class="mvpls">${sub}</div>` : ''}</div>`);
    J.push(`tl.fromTo("#${i} .mvplb",{x:-420,rotation:${rot - 20}},{x:0,rotation:${rot},duration:.4,ease:"back.out(1.8)"},${f2(a)});`);
    J.push(`tl.to("#${i} .mvplb",{x:-460,duration:.25,ease:"power2.in"},${f2(b - .25)});`);
    SFX.push([a, 'whoosh']); R.push({ id: 'placa ' + nome, a, b, r: [40, 40, 560, sub ? 250 : 210] }); return i;
  };
  const plaquinha = (a, b, nome, { cor = '#fff', fundo = '#111' } = {}) => {     // placas rápidas (SAL, NUVENS, MAR, NEVE)
    const i = clip('mvpq', a, b, `<span style="background:${fundo};color:${cor};border-color:${cor}">${nome}</span>`);
    J.push(`tl.fromTo("#${i} span",{scale:2.4,opacity:0,rotation:-14},{scale:1,opacity:1,rotation:-4,duration:.18,ease:"power4.in"},${f2(a)});`); tremida(`#${i} span`, a + .18, 10);
    J.push(`tl.to("#${i} span",{scale:.4,opacity:0,duration:.15},${f2(b - .15)});`); SFX.push([a, 'tum', .7]);
    R.push({ id: 'plaquinha ' + nome, a, b, r: [40, 40, 620, 200] }); return i;
  };
  // ================= HUD FIXO (bateria, relógio, sinal) — verde, amarelo abaixo de 5%, vermelho piscando em 2% e 1% =================
  const BAT = '<svg viewBox="0 0 30 58"><rect x="9" y="1" width="12" height="6" rx="2" fill="currentColor"/><rect x="3" y="6" width="24" height="50" rx="5" fill="none" stroke="currentColor" stroke-width="4"/><rect class="mvhbf" x="7" y="10" width="16" height="42" rx="2" fill="currentColor"/></svg>';
  const REL = '<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="15" fill="none" stroke="currentColor" stroke-width="4"/><path d="M20 22V13M20 22l6 4" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><rect x="15" y="1" width="10" height="5" rx="2" fill="currentColor"/></svg>';
  const SETA_SVG = '<svg viewBox="0 0 80 80"><path d="M40 6L66 50H50V74H30V50H14Z" fill="#FFD23C" stroke="#1B1420" stroke-width="5" stroke-linejoin="round"/></svg>';
  const hud = (a, b) => {
    const inner = `<div class="mvhb"><div class="mvhr">${BAT}<b id="hdb">12%</b></div><div class="mvhr">${REL}<b id="hdc">57:00</b></div><div class="mvhr mvhsr"><span class="mvhsl">SINAL</span><span class="mvhs" id="hds">${'<i></i>'.repeat(5)}</span><span class="mvha" id="hda">${SETA_SVG}</span></div></div>`;
    const i = clip('mvhud', a, b, inner);
    J.push(`var HUD_T=${JSON.stringify(HUD_T)},SETA=${JSON.stringify(SETA)};
function hudSet(t){var r=HUD_T[0],ix=0;for(var q=0;q<HUD_T.length;q++)if(t>=HUD_T[q][0]){r=HUD_T[q];ix=q}var p=HUD_T[ix+1];var m=Math.max(p?p[2]:0,r[2]-(t-r[0])/60);if(t<r[0])m=r[2];
var bat=r[1],sin=r[3],cor=bat>=5?"#5CFF8A":bat>=3?"#FFD23C":"#FF3A2A";var box=document.querySelector("#${i} .mvhb");box.style.color=cor;box.style.borderColor=cor;box.style.boxShadow="0 0 26px "+cor+"88,0 10px 30px #000a";
box.style.opacity=bat<=2?(.72+.28*Math.cos(t*9)):1;document.getElementById("hdb").textContent=bat+"%";document.querySelector("#${i} .mvhbf").setAttribute("height",String(Math.max(2,42*bat/12)));document.querySelector("#${i} .mvhbf").setAttribute("y",String(52-Math.max(2,42*bat/12)));
var s=Math.round(m*60);document.getElementById("hdc").textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
var bs=document.querySelectorAll("#hds i");for(var j=0;j<5;j++){bs[j].style.background=j<sin?cor:"#ffffff22";bs[j].style.boxShadow=j<sin?"0 0 10px "+cor:"none"}
var seta=t>=SETA[0]?(t<SETA[1]?(t-SETA[0])*9:.35):null;document.getElementById("hds").style.display=seta===null?"inline-flex":"none";var ar=document.getElementById("hda");ar.style.display=seta===null?"none":"inline-block";if(seta!==null)ar.style.transform="rotate("+(seta*57.3)+"deg)";}
(function(){var o={v:${f2(a)}};hudSet(${f2(a)});tl.fromTo(o,{v:${f2(a)}},{v:${f2(b)},duration:${f2(b - a)},ease:"none",immediateRender:false,onUpdate:function(){hudSet(o.v)}},${f2(a)});})();`);
    // entra voando do centro (sai do visor) e no fim some em partículas
    J.push(`tl.fromTo("#${i} .mvhb",{x:-700,y:380,scale:1.8,opacity:0},{x:0,y:0,scale:1,opacity:1,duration:.7,ease:"power3.inOut"},${f2(a)});`);
    for (let k = 1; k < HUD_T.length; k++) { const [t, bat, , s] = HUD_T[k], [, b0, , s0] = HUD_T[k - 1]; if (t < a || t > b) continue;
      if (bat !== b0) { J.push(`tl.fromTo("#hdb",{scale:1.7},{scale:1,duration:.45,ease:"back.out(2)"},${f2(t)});`); SFX.push([t, bat <= 2 ? 'alerta' : 'bipe']); }
      if (s > s0) for (let j = s0; j < s; j++) { J.push(`tl.fromTo("#hds i:nth-child(${j + 1})",{scaleY:2.2},{scaleY:1,duration:.3,ease:"back.out(3)"},${f2(t + (j - s0) * .28)});`); SFX.push([t + (j - s0) * .28, 'plim', .7]); } }
    J.push(`tl.fromTo("#hda",{scale:1.6},{scale:1,duration:.3,ease:"back.out(3)"},${f2(SETA[1])});`); SFX.push([SETA[0], 'holo'], [SETA[1], 'clique']);
    J.push(`tl.to("#${i} .mvhb",{scale:.6,opacity:0,filter:"blur(12px)",duration:.9,ease:"power2.in"},${f2(b - .9)});`); SFX.push([b - .9, 'brilho']);
    R.push({ id: 'HUD', a, b, r: [1450, 30, 1880, 262] }); return i;
  };
  // ================= REGRA (cartão grande, uma por vez) =================
  const regra = (a, b, n_, txt, { cor = '#FFD23C', top = 130 } = {}) => {
    const i = clip('mvrr', a, b, `<div class="mvrrb"><b style="background:${cor}">${n_}</b><span>${txt}</span></div>`, `top:${top}px`);
    J.push(`tl.fromTo("#${i} .mvrrb",{y:-60,opacity:0,rotation:-4},{y:0,opacity:1,rotation:-1.5,duration:.35,ease:"back.out(2.2)"},${f2(a)});`);
    J.push(`tl.to("#${i} .mvrrb",{y:40,opacity:0,duration:.25},${f2(b - .25)});`); SFX.push([a, 'carimbo']);
    const w = txt.length * 46 + 220; R.push({ id: 'regra ' + txt, a, b, r: [960 - w / 2, top, 960 + w / 2, top + 150] }); return i;
  };
  // ================= TERMÔMETRO "QUENTE OU FRIO" =================
  const termo = (a, b) => {
    const i = clip('mvte', a, b, `<div class="mvteb"><svg viewBox="0 0 60 200"><rect x="20" y="8" width="20" height="150" rx="10" fill="#fff" stroke="#1B1420" stroke-width="5"/><circle cx="30" cy="170" r="24" fill="#E23A3A" stroke="#1B1420" stroke-width="5"/><rect class="mvtef" x="25" y="40" width="10" height="130" fill="#E23A3A"/></svg><div><div class="mvtet"><span style="color:#FF5A3A">QUENTE</span> OU <span style="color:#5AC8FF">FRIO</span></div><div class="mvtes">MAIS BARRA = MAIS PERTO</div></div></div>`);
    J.push(`tl.fromTo("#${i} .mvteb",{x:-500,opacity:0},{x:0,opacity:1,duration:.4,ease:"back.out(1.6)"},${f2(a)});`);
    J.push(`tl.fromTo("#${i} .mvtef",{attr:{y:150,height:20}},{attr:{y:30,height:140},duration:${f2(Math.min(2.5, b - a - .5))},ease:"sine.inOut",yoyo:true,repeat:1},${f2(a + .3)});`);
    fadeOut(`#${i}`, b, .3); SFX.push([a, 'pop']); R.push({ id: 'termometro', a, b, r: [60, 300, 760, 560] }); return i;
  };
  // ================= TELA DIVIDIDA DOS DOIS ZEROS (rótulos) =================
  const doisZeros = (a, b) => {
    const i = clip('mvzz', a, b, `<div class="mvzl" style="left:150px"><span style="background:#3A1010;border-color:#FF5A4A;color:#FF8A7A">ZERO QUEBRADO</span></div><div class="mvzl" style="right:150px"><span style="background:#0A1A3A;border-color:#4AB0FF;color:#9AD8FF">ZERO INTEIRO</span></div>`);
    J.push(`tl.fromTo("#${i} .mvzl span",{y:-40,opacity:0},{y:0,opacity:1,duration:.3,stagger:.35,ease:"back.out(2)"},${f2(a)});`); fadeOut(`#${i}`, b, .3);
    SFX.push([a, 'crack', .6], [a + .35, 'ding']); R.push({ id: 'dois zeros', a, b, r: [150, 120, 1770, 220] }); return i;
  };
  // ================= LUPA "MESMA RACHADURA" =================
  const LUPA = '<svg viewBox="0 0 100 100"><circle cx="40" cy="40" r="28" fill="#ffffff30" stroke="#fff" stroke-width="9"/><path d="M61 61L90 90" stroke="#fff" stroke-width="13" stroke-linecap="round"/><path d="M40 20L33 38L46 44L37 60" stroke="#C89AFF" stroke-width="5" fill="none"/></svg>';
  // ================= MOLDURA DE CELULAR (a cena vira a tela do celular do espectador) =================
  const celular = (a, b, { bolhas = [], estoura } = {}) => {
    const k = n; let bl = '';
    bolhas.forEach((t, j) => { bl += `<div class="mvcbo" id="cb${k}_${j}" style="left:${[1330, 1480, 1600, 300, 420, 1380, 520, 1700, 240, 1500][j % 10]}px">CASA</div>`; });
    const i = clip('mvcel', a, b, `<div class="mvcm"></div><div class="mvcf"><div class="mvcn"></div></div><svg class="mvcmao" viewBox="0 0 400 300"><ellipse cx="310" cy="300" rx="210" ry="125" fill="#C98A64" stroke="#5A3A2A" stroke-width="8"/><g transform="rotate(-22 190 170)"><rect x="70" y="132" width="250" height="78" rx="39" fill="#D89A74" stroke="#5A3A2A" stroke-width="8"/><ellipse cx="104" cy="171" rx="24" ry="22" fill="#F2D0BC" stroke="#B07A5A" stroke-width="4"/></g></svg>${bl}`);
    J.push(`tl.fromTo("#${i} .mvcm,#${i} .mvcf",{scale:1.9,opacity:0},{scale:1,opacity:1,duration:.6,ease:"power3.out",transformOrigin:"50% 45%"},${f2(a)});`);
    J.push(`tl.fromTo("#${i} .mvcmao",{y:300},{y:0,duration:.5,ease:"power3.out"},${f2(a + .2)});`);
    bolhas.forEach((t, j) => { J.push(`tl.fromTo("#cb${k}_${j}",{y:1100,opacity:0,scale:.5},{y:${-120 + (j % 4) * 30},opacity:1,scale:1,duration:2.2,ease:"sine.out"},${f2(t)});`); SFX.push([t, 'plop', .6]); });
    if (estoura != null) { J.push(`tl.to("#${i} .mvcbo",{scale:2,opacity:0,duration:.3,stagger:.05},${f2(estoura)});`); SFX.push([estoura, 'confete']); }
    J.push(`tl.to("#${i} .mvcm,#${i} .mvcf",{scale:1.9,opacity:0,duration:.4,ease:"power2.in"},${f2(b - .4)});tl.to("#${i} .mvcmao",{y:320,duration:.3},${f2(b - .4)});`);
    SFX.push([a, 'whoosh']); return i;
  };
  // ================= CASA NEON descendo até os comentários =================
  const casaNeon = (a, b, PAL = 'CASA') => {
    const i = clip('mvcasa', a, b, `<div class="mvcat">${PAL}</div><div class="mvcas">COMENTA AÍ EMBAIXO</div><svg class="mvcaa" viewBox="0 0 120 150"><path d="M60 140L10 80H40V10H80V80H110Z" fill="#FFE14A" stroke="#1B1420" stroke-width="8" stroke-linejoin="round"/></svg>`);
    J.push(`tl.fromTo("#${i} .mvcat",{y:-300,scale:2.4,opacity:0},{y:0,scale:1,opacity:1,duration:.5,ease:"bounce.out"},${f2(a)});`);
    J.push(`tl.fromTo("#${i} .mvcas",{opacity:0},{opacity:1,duration:.3},${f2(a + .4)});tl.fromTo("#${i} .mvcaa",{y:-20},{y:22,duration:.35,repeat:${Math.floor((b - a - .6) / .35)},yoyo:true,ease:"sine.inOut"},${f2(a + .5)});`);
    pisca(`#${i} .mvcat`, a + .6, b - .3, .5, .75); fadeOut(`#${i}`, b, .3); SFX.push([a, 'ding'], [a + .1, 'tum']);
    R.push({ id: PAL, a, b, r: [560, 300, 1360, 860] }); return i;
  };
  // ================= ONDA AZUL DO ZERO (atravessa a tela) =================
  const ondaAzul = (t) => {
    const i = clip('mvonda', t, t + 1.1, '<div class="mvondc"></div><div class="mvondc mvondc2"></div>');
    J.push(`tl.fromTo("#${i} .mvondc",{scale:0,opacity:1},{scale:9,opacity:0,duration:1.0,ease:"power2.out",stagger:.12},${f2(t)});`); SFX.push([t, 'onda']);
  };
  // ================= BOTÕES SIM / NÃO =================
  const simNao = (a, b, PERG = 'VOCÊ DESCONFIOU DA VÓ?', S1 = 'SIM', S2 = 'NÃO', C1 = '#2EC86A', C2 = '#E23A3A') => {
    const i = clip('mvsn', a, b, `<div class="mvsnt">${PERG}</div><div class="mvsnr"><span class="mvsnb" style="background:${C1}">${S1}</span><span class="mvsno">ou</span><span class="mvsnb" style="background:${C2}">${S2}</span></div>`);
    J.push(`tl.fromTo("#${i} .mvsnt",{y:-40,opacity:0},{y:0,opacity:1,duration:.3},${f2(a)});tl.fromTo("#${i} .mvsnb",{scale:0},{scale:1,duration:.35,stagger:.25,ease:"back.out(3)"},${f2(a + .15)});`);
    J.push(`tl.to("#${i} .mvsnb",{scale:1.12,duration:.3,repeat:${Math.max(1, Math.floor((b - a - .9) / .3))},yoyo:true,stagger:.3,ease:"sine.inOut"},${f2(a + .7)});`);
    fadeOut(`#${i}`, b, .3); SFX.push([a + .15, 'pop'], [a + .4, 'pop']); R.push({ id: 'sim nao', a, b, r: [560, 520, 1360, 840] }); return i;
  };
  // ================= QUAL UNIVERSO VOCÊ VISITARIA? (lista de mundos) =================
  const qualUniverso = (a, b) => {
    const op = [['7', 'AO CONTRÁRIO', '#C89AFF'], ['3', 'SEM INTERNET', '#D8A868'], ['41', 'CHOCOLATE PROIBIDO', '#FF4AB8'], ['1822', 'IMPÉRIO', '#F2C040'], ['5', 'DINOSSAUROS', '#3AB04A']];
    const i = clip('mvqu', a, b, `<div class="mvqub"><div class="mvquh">QUAL UNIVERSO VOCÊ VISITARIA?</div><div class="mvqul">${op.map(([n_, t, c]) => `<span class="mvquo"><b style="background:${c}">${n_}</b>${t}</span>`).join('')}</div><div class="mvquf">O MAIS DOIDO VIRA VÍDEO</div></div>`);
    J.push(`tl.fromTo("#${i} .mvqub",{scale:.6,opacity:0},{scale:1,opacity:1,duration:.4,ease:"back.out(2)"},${f2(a)});tl.fromTo("#${i} .mvquo",{y:30,opacity:0},{y:0,opacity:1,duration:.25,stagger:.15},${f2(a + .3)});`);
    J.push(`tl.fromTo("#${i} .mvquf",{scale:0},{scale:1,duration:.3,ease:"back.out(3)"},${f2(a + 1.4)});`); fadeOut(`#${i}`, b, .3);
    SFX.push([a, 'holo']); op.forEach((_, k) => SFX.push([a + .3 + k * .15, 'pop', .5])); R.push({ id: 'qual universo', a, b, r: [310, 90, 1610, 470] }); return i;
  };
  // ================= LIKE com a pilha caindo =================
  const PILHA = '<svg viewBox="0 0 50 100"><rect x="17" y="2" width="16" height="10" rx="3" fill="#C8CCD4" stroke="#1B1420" stroke-width="4"/><rect x="5" y="10" width="40" height="86" rx="7" fill="#2A2A2A" stroke="#1B1420" stroke-width="4"/><rect x="5" y="10" width="40" height="30" rx="7" fill="#FFB02E" stroke="#1B1420" stroke-width="4"/><path d="M25 52l-8 18h8l-3 16 12-22h-8l3-12z" fill="#FFE14A"/></svg>';
  const DEDO = '<svg viewBox="0 0 120 120"><path d="M14 54h20v56H14zM40 108h46c8 0 12-6 13-12l8-34c1-8-4-12-11-12H72l4-22c1-10-12-16-17-6L40 58z" fill="#fff" stroke="#1B1420" stroke-width="7" stroke-linejoin="round"/></svg>';
  const ESTRELA = '<svg viewBox="0 0 100 100"><path d="M50 6l13 28 30 3-23 20 7 30-27-16-27 16 7-30L7 37l30-3z" fill="#FFD23C" stroke="#1B1420" stroke-width="6" stroke-linejoin="round"/></svg>';
  const like = (a, b, TXT = '+1 PILHA') => {
    const i = clip('mvlk', a, b, `<div class="mvlkb"><span class="mvlki">${DEDO}</span><span class="mvlkt">LIKE</span></div><div class="mvlkp">${ESTRELA}</div><div class="mvlks">${TXT}</div>`);
    J.push(`tl.fromTo("#${i} .mvlkb",{scale:0},{scale:1,duration:.35,ease:"back.out(2.5)"},${f2(a)});tl.fromTo("#${i} .mvlkp",{y:-700,rotation:-60},{y:0,rotation:8,duration:.5,ease:"power2.in"},${f2(a + .3)});`);
    J.push(`tl.fromTo("#${i} .mvlkb",{scale:1},{scale:.86,duration:.08,yoyo:true,repeat:1},${f2(a + .8)});tl.to("#${i} .mvlkb",{background:"#3EA6FF",duration:.1},${f2(a + .8)});tl.to("#${i} .mvlkp",{y:-60,rotation:-10,duration:.3,ease:"power2.out"},${f2(a + .8)});tl.to("#${i} .mvlkp",{y:10,rotation:0,duration:.3,ease:"bounce.out"},${f2(a + 1.1)});`);
    J.push(`tl.fromTo("#${i} .mvlks",{y:20,opacity:0},{y:-30,opacity:1,duration:.4},${f2(a + .9)});`); fadeOut(`#${i}`, b, .3);
    SFX.push([a, 'pop'], [a + .8, 'pa'], [a + .9, 'plim']); R.push({ id: 'like', a, b, r: [1380, 150, 1860, 640] }); return i;
  };
  // ================= INSCREVA-SE + SININHO =================
  const SINO = '<svg viewBox="0 0 100 100"><path d="M50 10c-18 0-28 14-28 32v18l-10 14h76L78 60V42c0-18-10-32-28-32z" fill="#FFE14A" stroke="#1B1420" stroke-width="7" stroke-linejoin="round"/><circle cx="50" cy="84" r="9" fill="#FFE14A" stroke="#1B1420" stroke-width="6"/></svg>';
  const inscreve = (a, b) => {
    const i = clip('mvin', a, b, `<div class="mvinb"><span class="mvinx">INSCREVA-SE</span><span class="mvins">${SINO}</span></div><svg class="mvinc" viewBox="0 0 70 90"><path d="M8 4L8 70L26 54L38 84L50 78L38 50L62 50Z" fill="#fff" stroke="#1B1420" stroke-width="6" stroke-linejoin="round"/></svg>`);
    J.push(`tl.fromTo("#${i} .mvinb",{y:120,opacity:0},{y:0,opacity:1,duration:.35,ease:"back.out(2)"},${f2(a)});tl.fromTo("#${i} .mvinc",{x:300,y:200},{x:0,y:0,duration:.5,ease:"power2.out"},${f2(a + .2)});`);
    J.push(`tl.to("#${i} .mvinx",{background:"#5A5A5A",duration:.1},${f2(a + .75)});tl.fromTo("#${i} .mvinc",{scale:1},{scale:.8,duration:.08,yoyo:true,repeat:1},${f2(a + .7)});`);
    J.push(`tl.to("#${i} .mvins svg",{rotation:18,duration:.08,repeat:9,yoyo:true,transformOrigin:"50% 10%"},${f2(a + 1.0)});`); fadeOut(`#${i}`, b, .3);
    SFX.push([a + .7, 'clique'], [a + 1.0, 'sino']); R.push({ id: 'inscreva', a, b, r: [560, 640, 1360, 860] }); return i;
  };

  // =====================================================================================================
  //                 CONTEÚDO — "E se você pudesse ver quantos dias cada pessoa ainda tem de vida?"
  // =====================================================================================================
  const VERDE = '#5CFF8A', OURO = '#FFD45A';
  const cidade = (t, n_, o = {}) => led(t, t + (o.d || 3.2), `SÃO PAULO: ${n_}`, { lado: 'dir', top: 40, cor: o.cor || '#FF3A2A', pisc: !!o.pisc, sub: n_ === 1 ? '\u00a0DIA' : '\u00a0DIAS' });
  // ---- abertura ----
  titulo(0, 3.2);
  hora(T(0, 'onibus') - .2, T(0, 'em cima') - .1, '6:52');
  adesivo(T(0, 'seu valdir'), T.fim(0) + .9, 'SEU VALDIR', { pos: 'dir', top: 160, cor: '#FF8A7A', sub: 'MOTORISTA · ZERO' });
  adesivo(T(2, 'o guilherme'), T(2, 'levantou') + .3, 'GUILHERME', { pos: 'esq', top: 90, cor: '#B8F27A', sub: '19 ANOS · ENTREGADOR' });
  impacto(T(2, 'a sessenta'), T(2, 'direto') - .05, '60 KM/H', { top: 90, size: 120, cor: VERM });
  onoma(T(4, 'ele puxou') + .3, 'CLAC!', { x: 1460, y: 330, dur: 1.2, cor: '#FFFFFF', fundo: '#E23A3A', som: 'crack' });
  pilula(T(4, 'e no vidro'), T.fim(4) + .7, 'NO REFLEXO DELE: 9', { top: 70, cor: VERM, tc: '#fff', som: 'tum' });
  adesivo(T(6, 0), T.fim(7) + .3, 'SEM CAPACETE', { pos: 'dir', top: 110, cor: '#FFE14A', sub: '"FOI UMA VEZ"', som: 'boing' });
  regra(T(8, 'o numero conta'), T(8, 'a meia-noite') - .05, '1', 'NÚMERO = DIAS DE VIDA', { cor: VERM });
  regra(T(8, 'a meia-noite'), T(8, 'e o numero nao') - .05, '2', 'MEIA-NOITE: TODO MUNDO PERDE 1', { cor: OURO });
  regra(T(8, 'e o numero nao'), T.fim(8) + .3, '3', 'NÚMERO NÃO É DESTINO', { cor: VERDE });
  impacto(T(9, 'nove dias'), T.fim(9) + .4, '9 DIAS', { top: 90, size: 140, cor: VERM, lado: 'esq' });   // de lado: não cobre a cabeça dele
  // ---- Praça da Sé / Bandeirantes ----
  hora(T(10, 0), T(10, 'ele desceu') - .1, '9:20');
  cidade(T(10, 'o mesmo numero'), 9, { d: 3.6 });
  adesivo(T(12, 'uma estrela'), T.fim(12) + .5, '⭐ 1 ESTRELA', { pos: 'esq', top: 110, cor: '#FFE14A', sub: 'PRO ENTREGADOR', som: 'ops' });
  like(T(13, 'nao deixou'), T(13, 'pronto') + .4, 'DEIXA O LIKE');
  like(T(13, 'deixa o like'), T.fim(13) + .4, '+1 ESTRELA');
  hora(T(14, 0), T(14, 'quilometro trinta') - .1, '11:15');
  plaquinha(T(14, 'quilometro trinta'), T(14, 'quilometro quarenta') - .05, 'KM 30 · 9', { cor: '#fff', fundo: '#1E7A3A' });
  plaquinha(T(14, 'quilometro quarenta'), T(14, 'quilometro cinquenta') - .05, 'KM 45 · 9', { cor: '#fff', fundo: '#1E7A3A' });
  plaquinha(T(14, 'quilometro cinquenta'), T(14, 'o frentista') - .05, 'JUNDIAÍ', { cor: '#fff', fundo: '#1E7A3A' });
  adesivo(T(14, 'e um caminhoneiro'), T.fim(14) + .5, 'SAIU DE SP', { pos: 'dir', top: 300, cor: '#FFB02E', sub: 'E CONTINUA 9' });
  pilula(T(15, 'e um lugar'), T(15, 'vinte e um milhoes') - .05, 'NÃO É DOENÇA. É UM LUGAR.', { top: 70, cor: OURO });
  impacto(T(15, 'vinte e um milhoes'), T(16, 0) - .05, '21 MILHÕES', { top: 90, size: 140, cor: VERM });
  // ---- delegacia / Ferraz ----
  hora(T(16, 0), T(16, 'uma delegacia') + .6, '14:40');
  adesivo(T(16, 'o delegado'), T.fim(16) + .4, 'DELEGADO MATOS', { pos: 'esq', top: 90, cor: '#9AD8FF', sub: 'NÚMERO 9' });
  adesivo(T(18, 'catorze mil'), T(18, 'e o homem') + .4, 'O ÚNICO NÚMERO ALTO', { pos: 'dir', top: 300, cor: '#C8C8D8', sub: '14.210 NUM PRÉDIO DE 9' });
  impacto(T(20, 0), T.fim(20) + .7, 'ELE TAMBÉM VÊ', { top: 90, size: 120, cor: OURO });
  plaquinha(T(21, 'reboucas'), T(21, 'marginal') - .05, 'REBOUÇAS', { cor: '#fff', fundo: '#2A5AA8' });
  plaquinha(T(21, 'marginal'), T(21, 'castello') - .05, 'MARGINAL', { cor: '#fff', fundo: '#2A5AA8' });
  plaquinha(T(21, 'castello'), T(21, 'quarenta minutos') - .05, 'CASTELLO', { cor: '#fff', fundo: '#2A5AA8' });
  adesivo(T(21, 'operacao sereno'), T(21, 'a recepcionista') + .2, 'OPERAÇÃO SERENO', { pos: 'dir', top: 90, cor: '#2A1A4A', tc: '#fff', sub: '2.400 NOMES · TERÇA 22H', som: 'pagina' });
  impacto(T(21, 'tinha um nome'), T.fim(21) + .7, 'GUILHERME?', { top: 90, size: 130, cor: VERM });
  pilula(T(22, 'e se voce'), T(23, 0) - .05, 'SE VOCÊ É DE SÃO PAULO...', { top: 70, cor: VERM, tc: '#fff' });
  hora(T(23, 0), T(23, 'vinte e tres mil') - .1, '18:00');
  contador(T(23, 'vinte e tres mil'), T(23, 'e no minuto') - .05, 0, 23000, { sufixo: ' VIEWS', top: 90, size: 110, cor: '#FFFFFF' });
  adesivo(T(23, 'video removido'), T.fim(23) + 1.2, 'VÍDEO REMOVIDO', { pos: 'meio', top: 300, cor: '#E23A3A', tc: '#fff', sub: 'POR "DESINFORMAÇÃO"', som: 'ops' });
  impacto(T(24, 'ninguem acreditou'), T(25, 0) - .05, 'NINGUÉM ACREDITOU', { top: 90, size: 110, cor: '#B8C4D0' });
  hora(T(25, 0), T(25, 'e cinco minutos') - .1, '00:00', { cor: VERM });
  cidade(T(25, 'viraram oito'), 8);
  onoma(T(25, 'arrombaram'), 'BLAM!', { x: 420, y: 330, dur: 1.2, cor: '#FFFFFF', fundo: '#3A3A44', som: 'tum' });
  adesivo(T(26, 0), T.fim(26) + .4, 'RAUL FERRAZ', { pos: 'esq', top: 90, cor: '#C8C8D8', sub: 'GABINETE DE CRISE · 14.210' });
  adesivo(T(28, 0), T.fim(28) + .3, 'A 44ª', { pos: 'dir', top: 110, cor: '#D8A8FF', sub: 'A MENINA DA MOCHILA ROXA' });
  hora(T(30, 0), T(30, 'complexo') + .5, '16:10');
  impacto(T(30, 'cento e oitenta'), T(30, 'quando romper') - .05, 'TANQUE 4: 180 T', { top: 90, size: 110, cor: '#E8FF5A' });
  adesivo(T(30, 'em quarenta minutos'), T.fim(30) + 1.2, '40 MINUTOS', { pos: 'dir', top: 300, cor: '#E8FF5A', sub: 'ATÉ A CAPITAL' });
  pilula(T(32, 'evacuar'), T(32, 'consertar') - .05, 'EVACUAR → A CIDADE CAI PRA 3', { top: 70, cor: VERM, tc: '#fff' });
  pilula(T(32, 'consertar'), T(32, 'quarenta planos') - .05, 'CONSERTAR → CONTINUA 8', { top: 70, cor: '#B8C4D0' });
  impacto(T(32, 'quarenta planos'), T(32, 'entao a gente') + .3, '40 PLANOS.<br>NENHUM SUBIU.', { top: 90, size: 100, cor: '#FFFFFF' });
  impacto(T(33, 'sessenta e um'), T(33, 'enquanto') + .4, '61 ANOS DE VIDA', { top: 90, size: 110, cor: VERDE });
  simNao(T(34, 'comenta'), T.fim(34) + .5, 'VOCÊ ENTRAVA NO HELICÓPTERO?', 'VAI', 'FICA', '#2A7AF0', '#F07A1A');
  adesivo(T(36, 0), T.fim(36) + .3, 'NEM TEM NÚMERO', { pos: 'dir', top: 110, cor: '#FFE14A', sub: 'O NARRADOR', som: 'boing' });
  impacto(T(38, 'o numero nao mente'), T.fim(38) + .4, 'TRANCADO ATÉ QUARTA', { top: 90, size: 100, cor: '#C8C8D8' });
  impacto(T(39, 'noventa segundos'), T(39, 'ele chutou') - .05, '90 SEGUNDOS', { top: 90, size: 120, cor: OURO });
  onoma(T(39, 'ele chutou') + .1, 'BAM!', { x: 1460, y: 330, dur: 1.1, cor: '#FFFFFF', fundo: '#E23A3A', som: 'tum' });
  impacto(T(39, 'era seis'), T.fim(39) + .7, 'SEIS?!', { top: 90, size: 150, cor: VERM });
  // ---- complexo químico ----
  hora(T(41, 0), T(41, 'numero oito') - .1, '11:30');
  adesivo(T(41, 'quarenta marmitas'), T(41, 'e o entregador') + .3, '40 MARMITAS', { pos: 'dir', top: 110, cor: '#FFB02E', sub: 'PRO COMPLEXO QUÍMICO' });
  adesivo(T(41, 'doutora helena'), T.fim(41) + .6, 'DRA. HELENA PRADO', { pos: 'esq', top: 90, cor: '#FFB060', sub: 'ENGENHEIRA-CHEFE · 8' });
  pilula(T(44, 'dois mil'), T.fim(44) + .5, '2.400 NOMES. NENHUMA HELENA.', { top: 70, cor: '#FFB060' });
  adesivo(T(45, 'o ferraz vetou'), T.fim(45) + .5, 'VETADO', { pos: 'dir', top: 110, cor: '#E23A3A', tc: '#fff', sub: 'PELO FERRAZ', som: 'carimbo' });
  impacto(T(46, 'o numero nao sobe'), T.fim(46) + .9, 'O NÚMERO NÃO SOBE<br>PRA PROMESSA', { top: 90, size: 96, cor: OURO });
  contador(T(47, 'tremeu'), T(47, 'e la embaixo') + .2, 8, 1200, { top: 90, size: 130, cor: VERDE });
  adesivo(T(49, 'sao seis vagoes'), T(50, 0) - .05, '6 VAGÕES', { pos: 'dir', top: 110, cor: '#9AD8FF', sub: 'SÓ 1 AQUI' });
  cidade(T(50, 0), 7);
  adesivo(T(50, 'seu joel'), T.fim(50) + .4, 'SEU JOEL', { pos: 'esq', top: 90, cor: '#8AB8FF', sub: '61 ANOS · MAQUINISTA' });
  impacto(T(52, 'o numero responde'), T.fim(52) + .9, 'O NÚMERO RESPONDE<br>ANTES DA PESSOA', { top: 90, size: 96, cor: OURO });
  plaquinha(T(54, 'quinta'), T(54, 'sexta') - .03, 'QUINTA', { cor: '#1B1420', fundo: '#FFE14A' });
  plaquinha(T(54, 'sexta'), T(54, 'sabado') - .03, 'SEXTA', { cor: '#1B1420', fundo: '#FFE14A' });
  plaquinha(T(54, 'sabado'), T(54, 'sabado') + 1.0, 'SÁBADO', { cor: '#1B1420', fundo: '#FFE14A' });
  contador(T(54, 'cento e quarenta'), T(54, 'faltavam') - .05, 0, 140, { sufixo: ' T', top: 90, size: 120, cor: '#E8FF5A' });
  pilula(T(54, 'faltavam'), T(54, 'mas o numero') + .2, 'FALTAM 40 T', { top: 70, cor: '#E8FF5A' });
  plaquinha(T(54, 'no domingo'), T(54, 'o ferraz descobriu') + .6, 'DOMINGO', { cor: '#1B1420', fundo: '#FFE14A' });
  plaquinha(T(54, 'segunda-feira'), T(54, 'seis viaturas') + .6, 'SEGUNDA', { cor: '#1B1420', fundo: '#FFE14A' });
  impacto(T(55, 'virou zero'), T(55, 'era isso') + .2, '0', { top: 120, size: 240, cor: '#FF2A2A' });
  adesivo(T(56, 0), T.fim(56) + .5, 'CAPITÃO ROCHA', { pos: 'esq', top: 90, cor: '#FF8A8A', sub: 'POLÍCIA FEDERAL · 2' });
  impacto(T(61, 'oito mil'), T(61, 'ele virou') - .05, '8.500', { top: 90, size: 150, cor: VERDE });
  cidade(T(61, 'numero zero'), 0, { pisc: true, d: 3.0 });
  hora(T(61, 'quinze e trinta'), T(61, 'faltavam') + .3, '15:31', { cor: VERM });
  adesivo(T(61, 'faltavam doze'), T.fim(61) + .4, 'FALTAM 12 T', { pos: 'dir', top: 300, cor: '#E8FF5A', sub: 'A VÁLVULA 6 TRAVOU', som: 'crack' });
  impacto(T(62, 'doze toneladas'), T.fim(62) + .6, '12 T = MAUÁ INTEIRA', { top: 90, size: 100, cor: '#E8FF5A' });
  adesivo(T(63, 'a quinze metros'), T(63, 'e a rachadura') + .4, '15 METROS', { pos: 'dir', top: 110, cor: '#E8FF5A', sub: 'DO LADO DA RACHADURA' });
  // ---- a válvula ----
  onoma(T(67, 'travado'), 'TRAVADO!', { x: 1460, y: 330, dur: 1.2, cor: '#FFFFFF', fundo: '#7A0E1A', som: 'crack' });
  hora(T(67, 'dezesseis e quatro'), T(67, 'dezesseis e seis') - .05, '16:04', { cor: VERM });
  hora(T(67, 'dezesseis e seis'), T(67, 'dezesseis e oito') - .05, '16:06', { cor: VERM });
  hora(T(67, 'dezesseis e oito'), T(67, 'dezesseis e nove') - .05, '16:08', { cor: VERM });
  hora(T(67, 'dezesseis e nove'), T(67, 'e a valvula') + .3, '16:09', { cor: VERM });
  onoma(T(67, 'e a valvula fechou') + .3, 'CLANK!', { x: 420, y: 330, dur: 1.3, cor: '#FFE14A', fundo: '#1B1420', som: 'tum' });
  impacto(T(67, 'oito mil'), T(67, 'quinze mil') - .04, '8.000', { top: 100, size: 200, cor: VERDE });
  impacto(T(67, 'quinze mil'), T(67, 'trinta mil') - .04, '15.000', { top: 100, size: 200, cor: VERDE });
  impacto(T(67, 'trinta mil'), T(67, 'menos um') - .05, '30.000', { top: 100, size: 200, cor: VERDE });
  impacto(T(67, 'menos um'), T(67, 'em cima do tanque') + .4, 'MENOS UM', { top: 90, size: 130, cor: VERM, lento: true });
  hora(T(67, 'dezesseis e onze'), T(67, 'a doutora') + .3, '16:11', { cor: VERM });
  hora(T(67, 'dezesseis e catorze'), T.fim(67) + .2, '16:14', { cor: VERM });
  // ---- hospital ----
  adesivo(T(69, 'tres minutos'), T(69, 'agora olha') - .05, '3 MINUTOS', { pos: 'esq', top: 110, cor: '#FFB060', sub: 'NO ZERO' });
  impacto(T(70, 'sessenta e quatro'), T.fim(70) + 1.0, '23.402 DIAS = 64 ANOS', { top: 90, size: 100, cor: VERDE, lento: true });
  adesivo(T(72, 'prendeu'), T(72, 'e a lista') + .3, 'PRESO', { pos: 'dir', top: 110, cor: '#E23A3A', tc: '#fff', sub: 'RAUL FERRAZ · 14.210', som: 'carimbo' });
  pilula(T(72, 'foi publicada'), T(72, 'e o numero') - .05, 'A LISTA FOI PUBLICADA INTEIRA', { top: 70, cor: OURO });
  adesivo(T(73, 'trinta e oito'), T(74, 0) - .05, '38 ANOS', { pos: 'esq', top: 110, cor: '#FFE14A', sub: 'SÓ QUE PRESO', som: 'boing' });
  // ---- quinta-feira ----
  hora(T(74, 0), T(74, 'onibus') - .1, '6:52');
  adesivo(T(75, 0), T(75, 'voce foi') + .3, 'BIANCA', { pos: 'esq', top: 90, cor: '#D8A8FF', sub: 'A 44ª · 21.305' });
  impacto(T(77, 'trinta'), T.ini(78) - .02, '30', { top: 90, size: 220, cor: VERM });
  pilula(T(78, 0), T.fim(78) + .3, 'O FERRAZ NÃO É O ÚNICO QUE SABE', { top: 70, cor: '#D8A8FF' });
  simNao(T(79, 'eu quero'), T(79, 'comenta') - .05, 'MUDOU DE IDEIA?', 'VAI', 'FICA', '#2A7AF0', '#F07A1A');
  casaNeon(T(79, 'comenta'), T(79, 'e se') - .05, 'RIO');
  inscreve(T(79, 'e se'), T.fim(79) + .3);
  impacto(T(80, 'trinta'), T.fim(80) + .1, 'RIO DE JANEIRO<br>30 DIAS', { top: 90, size: 110, cor: VERM, lento: true });

  const css = `
.capg{top:868px!important;z-index:20}
.imp{position:absolute;left:0;width:1920px;text-align:center}
.impt{display:inline-block;font-family:Inter;font-weight:900;line-height:1.05;letter-spacing:-.01em;-webkit-text-stroke:14px #000;paint-order:stroke fill;filter:drop-shadow(0 10px 18px #000a)}
.impt span{display:inline-block}
.pil{position:absolute;left:0;width:1920px;text-align:center}
.pil span{display:inline-block;white-space:nowrap;font:900 50px/1.1 Inter;letter-spacing:-.01em;padding:16px 44px;border-radius:48px;border:5px solid #1B1420;box-shadow:0 8px 0 #1B142088;max-width:1600px}
.ade{position:absolute}.adeb{display:inline-flex;align-items:center;gap:16px;border:6px solid #1B1420;border-radius:22px;padding:14px 28px;box-shadow:8px 10px 0 #1B1420AA;white-space:nowrap}
.adeb svg{width:70px;height:70px}
.adet{font:900 46px/1.05 Inter;letter-spacing:-.01em;white-space:nowrap}.ades{font:800 30px Inter;opacity:.75;margin-top:4px}
.ono{position:absolute;width:440px;height:400px}.onos{position:absolute;inset:0;width:440px;height:400px;filter:drop-shadow(0 10px 0 #0006)}
.onot{position:absolute;left:0;top:0;width:440px;height:400px;display:flex;align-items:center;justify-content:center;font-family:Inter;font-weight:900;letter-spacing:-.02em;-webkit-text-stroke:12px #1B1420;paint-order:stroke fill;white-space:nowrap}
.led{position:absolute}.led span{display:inline-block;font:900 78px/1 Inter;background:#080808E8;border:4px solid #2A2A2A;border-radius:14px;padding:12px 26px;letter-spacing:.04em;font-variant-numeric:tabular-nums}
.mvtit{position:absolute;inset:0;overflow:hidden}.mvtrs{position:absolute;inset:0;width:1920px;height:1080px}
.mvtr{fill:none;stroke:#F4EEFF;stroke-width:10;stroke-linejoin:round;filter:drop-shadow(0 0 14px #B07AFF) drop-shadow(0 0 40px #8A4AFF)}.mvtrr{stroke-width:6}
.mvtw{position:absolute;left:0;top:330px;width:1920px;text-align:center}
.mvtl0,.mvtl1{font:900 118px/1.15 Inter;color:#fff;letter-spacing:-.01em;-webkit-text-stroke:16px #120A24;paint-order:stroke fill;filter:drop-shadow(0 0 26px #A06AFF) drop-shadow(0 10px 20px #000c)}
.mvtl1{color:#E8D8FF}.mvtp{display:inline-block}
.mvtw{top:250px!important}.mvtl0,.mvtl1,.mvtl2{font:900 112px/1.12 Inter;color:#fff;letter-spacing:-.01em;-webkit-text-stroke:16px #2A0608;paint-order:stroke fill;filter:drop-shadow(0 0 26px #FF2A2A) drop-shadow(0 10px 20px #000c)}.mvtl1{color:#FFD0C8}.mvtl2{color:#FF6A5A}
.mvrg{position:absolute;left:0;width:1920px;text-align:center}.mvrg span{display:inline-block;font-weight:900;font-family:Inter;line-height:1;letter-spacing:.02em;font-variant-numeric:tabular-nums;background:#0A0404E0;border:6px solid #3A1010;border-radius:30px;padding:10px 50px}
.mvho{position:absolute;left:50px;top:40px}.mvho span{display:inline-block;font:900 150px/1 Inter;letter-spacing:-.01em;font-variant-numeric:tabular-nums;-webkit-text-stroke:14px #000;paint-order:stroke fill;filter:drop-shadow(0 8px 16px #000b)}
.mvpl{position:absolute;left:40px;top:40px}.mvplb{display:inline-block;border:6px solid;border-radius:20px;padding:10px 34px 14px;text-align:center;min-width:300px}
.mvplk{font:900 30px Inter;letter-spacing:.3em;opacity:.85}.mvpln{font:900 104px/1 Inter;letter-spacing:-.01em}.mvpls{font:800 28px Inter;letter-spacing:.06em;margin-top:6px;opacity:.9}
.mvpq{position:absolute;left:40px;top:40px}.mvpq span{display:inline-block;font:900 120px/1 Inter;border:7px solid;border-radius:22px;padding:14px 44px;box-shadow:8px 10px 0 #0008;letter-spacing:.04em}
.mvhud{position:absolute;right:40px;top:30px;z-index:8}
.mvhb{width:390px;background:#03140AE0;border:4px solid #5CFF8A;border-radius:20px;padding:12px 22px 14px;color:#5CFF8A;font-family:Inter}
.mvhr{display:flex;align-items:center;gap:16px;height:62px}.mvhr svg{width:34px;height:54px;flex:none}.mvhr b{display:inline-block;margin-left:auto;font:900 54px/1 Inter;font-variant-numeric:tabular-nums;letter-spacing:.03em;text-shadow:0 0 14px currentColor;transform-origin:100% 50%}
.mvhsl{font:900 28px Inter;letter-spacing:.12em}.mvhs{margin-left:auto;display:inline-flex;align-items:flex-end;gap:8px;height:50px}
.mvhs i{display:block;width:18px;border-radius:4px;transform-origin:50% 100%}.mvhs i:nth-child(1){height:14px}.mvhs i:nth-child(2){height:23px}.mvhs i:nth-child(3){height:32px}.mvhs i:nth-child(4){height:41px}.mvhs i:nth-child(5){height:50px}
.mvha{margin-left:auto;width:56px;height:56px}.mvha svg{width:56px;height:56px;filter:drop-shadow(0 0 10px #FFD23C)}
.mvrr{position:absolute;left:0;top:130px;width:1920px;text-align:center}.mvrrb{display:inline-flex;align-items:center;gap:26px;background:#100A1CEE;border:5px solid #fff;border-radius:26px;padding:18px 44px;box-shadow:0 12px 0 #0008}
.mvrrb b{display:inline-block;width:96px;height:96px;border-radius:50%;font:900 64px/96px Inter;color:#1B1420;border:5px solid #1B1420}.mvrrb span{font:900 76px Inter;color:#fff;white-space:nowrap;letter-spacing:-.01em}
.mvte{position:absolute;left:60px;top:300px}.mvteb{display:flex;align-items:center;gap:20px;background:#100A1CEE;border:5px solid #fff;border-radius:24px;padding:16px 30px}.mvteb svg{width:66px;height:220px}
.mvtet{font:900 64px Inter;color:#fff;white-space:nowrap}.mvtes{font:800 30px Inter;color:#5CFF8A;letter-spacing:.06em;margin-top:6px}
.mvzz{position:absolute;inset:0}.mvzl{position:absolute;top:120px}.mvzl span{display:inline-block;font:900 56px Inter;border:6px solid;border-radius:18px;padding:10px 30px;box-shadow:0 0 30px currentColor}
.mvcel{position:absolute;inset:0;overflow:hidden;z-index:5}
.mvcm{position:absolute;left:330px;top:110px;width:1260px;height:720px;border-radius:70px;box-shadow:0 0 0 2000px #1A1626F4}
.mvcf{position:absolute;left:300px;top:80px;width:1320px;height:780px;border:30px solid #0A0A10;border-radius:90px;box-shadow:0 0 0 4px #3A3A46,0 30px 80px #000c;box-sizing:border-box}
.mvcn{position:absolute;left:-30px;top:330px;width:30px;height:120px;background:#0A0A10;border-radius:0 20px 20px 0}
.mvcmao{position:absolute;left:1400px;top:660px;width:520px;height:390px}
.mvcbo{position:absolute;top:0;font:900 46px Inter;color:#1B1420;background:#FFE14A;border:5px solid #1B1420;border-radius:30px 30px 30px 6px;padding:10px 26px;box-shadow:0 0 24px #FFE14A}
.mvcasa{position:absolute;left:0;top:300px;width:1920px;text-align:center}.mvcat{display:inline-block;font:900 260px/1 Inter;color:#FFE14A;-webkit-text-stroke:12px #1B1420;paint-order:stroke fill;filter:drop-shadow(0 0 40px #FFE14A) drop-shadow(0 0 90px #FFB02E)}
.mvcas{font:900 54px Inter;color:#fff;-webkit-text-stroke:10px #1B1420;paint-order:stroke fill;margin-top:10px}.mvcaa{display:block;margin:8px auto 0;width:110px;height:130px}
.mvonda{position:absolute;inset:0;overflow:hidden;pointer-events:none}.mvondc{position:absolute;left:810px;top:390px;width:300px;height:300px;border-radius:50%;border:26px solid #6AC8FF;box-shadow:0 0 60px #4AB0FF,inset 0 0 60px #4AB0FF}.mvondc2{border-width:12px;border-color:#CFEFFF}
.mvsn{position:absolute;left:0;top:520px;width:1920px;text-align:center}.mvsnt{font:900 60px Inter;color:#fff;-webkit-text-stroke:10px #1B1420;paint-order:stroke fill}
.mvsnr{display:flex;justify-content:center;align-items:center;gap:40px;margin-top:20px}.mvsnb{display:inline-block;font:900 110px/1 Inter;color:#fff;border:8px solid #1B1420;border-radius:34px;padding:22px 64px;box-shadow:0 12px 0 #0009;-webkit-text-stroke:8px #1B1420;paint-order:stroke fill}
.mvsno{font:900 60px Inter;color:#fff;-webkit-text-stroke:8px #1B1420;paint-order:stroke fill}
.mvqu{position:absolute;left:0;top:90px;width:1920px;text-align:center}.mvqub{display:inline-block;background:#100A1CF0;border:6px solid #C89AFF;border-radius:30px;padding:20px 40px 24px;box-shadow:0 0 50px #8A4AFF77}
.mvquh{font:900 66px Inter;color:#fff;letter-spacing:-.01em}.mvqul{display:flex;flex-wrap:wrap;justify-content:center;gap:14px 18px;margin-top:18px;max-width:1200px}
.mvquo{display:inline-flex;align-items:center;gap:12px;font:900 36px Inter;color:#fff;background:#ffffff14;border-radius:40px;padding:6px 22px 6px 6px}.mvquo b{display:inline-block;min-width:60px;height:60px;border-radius:30px;font:900 32px/60px Inter;color:#1B1420;padding:0 10px}
.mvquf{display:inline-block;margin-top:18px;font:900 40px Inter;color:#1B1420;background:#FFE14A;border-radius:16px;padding:6px 26px}
.mvlk{position:absolute;left:1380px;top:150px;width:480px;height:490px}.mvlkb{position:absolute;left:40px;top:250px;width:400px;height:180px;border-radius:90px;background:#2A2A34;border:7px solid #1B1420;display:flex;align-items:center;justify-content:center;gap:20px;box-shadow:0 12px 0 #0009}
.mvlki svg{width:110px;height:110px}.mvlkt{font:900 72px Inter;color:#fff}.mvlkp{position:absolute;left:190px;top:40px;width:100px;height:200px}.mvlkp svg{width:100px;height:200px}
.mvlks{position:absolute;left:0;top:440px;width:480px;text-align:center;font:900 46px Inter;color:#FFE14A;-webkit-text-stroke:8px #1B1420;paint-order:stroke fill}
.mvin{position:absolute;left:0;top:660px;width:1920px;text-align:center}.mvinb{display:inline-flex;align-items:center;gap:24px}.mvinx{display:inline-block;font:900 80px Inter;color:#fff;background:#E2202A;border:7px solid #1B1420;border-radius:70px;padding:16px 56px;box-shadow:0 10px 0 #0008}
.mvins svg{width:120px;height:120px}.mvinc{position:absolute;left:1180px;top:90px;width:80px;height:100px;filter:drop-shadow(0 4px 6px #0008)}
`;
  return { H, J, R, css, SFX, T };
}
