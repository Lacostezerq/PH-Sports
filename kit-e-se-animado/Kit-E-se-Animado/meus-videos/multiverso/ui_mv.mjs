// Camada de tela de "E se você viajasse pelo multiverso?" (1920x1080). Nada de marca nem rosto real.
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

  // ================= TÍTULO: a rachadura de 3 pontas abre a tela, o título sai da fresta e se estilhaça =================
  const RACHA = 'M960 -20 L930 180 L1010 330 L905 520 L985 690 L940 860 L975 1100';
  const RAMOS = ['M1010 330 L1160 290 L1260 340', 'M905 520 L760 560 L690 520', 'M985 690 L1120 760'];
  const titulo = (a, b) => {
    const pal = [['E', 'SE', 'VOCÊ', 'VIAJASSE'], ['PELO', 'MULTIVERSO?']];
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
  const casaNeon = (a, b) => {
    const i = clip('mvcasa', a, b, `<div class="mvcat">CASA</div><div class="mvcas">COMENTA AÍ EMBAIXO</div><svg class="mvcaa" viewBox="0 0 120 150"><path d="M60 140L10 80H40V10H80V80H110Z" fill="#FFE14A" stroke="#1B1420" stroke-width="8" stroke-linejoin="round"/></svg>`);
    J.push(`tl.fromTo("#${i} .mvcat",{y:-300,scale:2.4,opacity:0},{y:0,scale:1,opacity:1,duration:.5,ease:"bounce.out"},${f2(a)});`);
    J.push(`tl.fromTo("#${i} .mvcas",{opacity:0},{opacity:1,duration:.3},${f2(a + .4)});tl.fromTo("#${i} .mvcaa",{y:-20},{y:22,duration:.35,repeat:${Math.floor((b - a - .6) / .35)},yoyo:true,ease:"sine.inOut"},${f2(a + .5)});`);
    pisca(`#${i} .mvcat`, a + .6, b - .3, .5, .75); fadeOut(`#${i}`, b, .3); SFX.push([a, 'ding'], [a + .1, 'tum']);
    R.push({ id: 'CASA', a, b, r: [560, 300, 1360, 860] }); return i;
  };
  // ================= ONDA AZUL DO ZERO (atravessa a tela) =================
  const ondaAzul = (t) => {
    const i = clip('mvonda', t, t + 1.1, '<div class="mvondc"></div><div class="mvondc mvondc2"></div>');
    J.push(`tl.fromTo("#${i} .mvondc",{scale:0,opacity:1},{scale:9,opacity:0,duration:1.0,ease:"power2.out",stagger:.12},${f2(t)});`); SFX.push([t, 'onda']);
  };
  // ================= BOTÕES SIM / NÃO =================
  const simNao = (a, b) => {
    const i = clip('mvsn', a, b, `<div class="mvsnt">VOCÊ DESCONFIOU DA VÓ?</div><div class="mvsnr"><span class="mvsnb" style="background:#2EC86A">SIM</span><span class="mvsno">ou</span><span class="mvsnb" style="background:#E23A3A">NÃO</span></div>`);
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
  const like = (a, b) => {
    const i = clip('mvlk', a, b, `<div class="mvlkb"><span class="mvlki">${DEDO}</span><span class="mvlkt">LIKE</span></div><div class="mvlkp">${PILHA}</div><div class="mvlks">+1 PILHA</div>`);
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
  //                                   CONTEÚDO — "E se você viajasse pelo multiverso?"
  // =====================================================================================================
  const UV = { 7: ['#E8FF5A', '#3A1A5A', '#C89AFF'], 3: ['#3A2410', '#E8D0A0', '#8A5A2A'], 41: ['#FF4AB8', '#0A0E2A', '#FF4AB8'], 10: ['#FFFFFF', '#1E7A2A', '#9AFF8A'], 70: ['#D8E0EA', '#2A2E34', '#8A929C'],
    1822: ['#FFD86A', '#5A0E1A', '#F2C040'], 5: ['#FFE14A', '#1E4A1E', '#6AD84A'] };
  const pU = (a, b, nome, k, o = {}) => placa(a, b, nome, { cor: UV[k][0], fundo: UV[k][1], borda: UV[k][2], ...o });

  // ---- CENA 1: gancho ----
  const tTit = T.e(0, 'multiverso') + .35;
  titulo(0, tTit);
  relogioG(T(0, 'daqui'), T(0, 'vai deixar') - .05, 59 * 60);
  impacto(T(0, 'vai deixar'), T(0, 'e o unico') + .4, 'VOCÊ VAI DEIXAR<br>DE EXISTIR', { top: 330, size: 120, cor: '#FF5A4A' });
  adesivo(T(0, 'um entregador'), T(0, 'que neste') - .05, '19 ANOS', { pos: 'dir', top: 160, cor: '#FFE14A', sub: 'DE CHINELO' });
  // ---- CENA 2: a cidade invadida ----
  hora(T(1, 0), T(1, 'quatro e dezoito') - .1, '16:17');
  pilula(T(1, 'com dois sois'), T(1, 'quatro e dezoito') - .1, 'DOIS SÓIS', { top: 70, cor: '#FFB02E' });
  hora(T(1, 'quatro e dezoito'), T(1, 'quatro e dezenove') - .1, '16:18');
  adesivo(T(1, 'de vinte metros'), T(1, 'quatro e dezenove') - .1, '20 METROS', { pos: 'dir', top: 70, cor: '#9AE06A', sub: 'PARADO NO TRÂNSITO' });
  hora(T(1, 'quatro e dezenove'), T.fim(1) + .2, '16:19');
  adesivo(T(1, 'dois cavalos'), T.fim(1) + .1, 'CARRUAGEM', { pos: 'dir', top: 70, cor: '#F2C040', sub: 'NO VIADUTO DO CHÁ' });
  adesivo(T(2, 0), T.fim(2) + .2, 'FICA AÍ', { pos: 'dir', top: 140, cor: '#FFFFFF', sub: 'NÃO SAI NÃO', som: 'boing' });
  // ---- CENA 3: a avó ----
  adesivo(T(3, 'oitenta e um'), T(3, 'chama o neto') + .6, 'DONA CIDINHA', { pos: 'esq', top: 80, cor: '#F2E2B8', sub: '81 ANOS' });
  pilula(T(3, 'de vossa alteza'), T(3, 'desde que') + .3, '"VOSSA ALTEZA"?!', { top: 70, cor: '#F2C040' });
  adesivo(T(3, 'ela desligou'), T.fim(3) + .3, 'NEM SE ASSUSTOU', { pos: 'dir', top: 100, cor: '#C8F0FF', som: 'clique' });
  adesivo(T(4, 'terceira gaveta'), T.fim(4) + .3, '3ª GAVETA', { pos: 'esq', top: 90, cor: '#E8C89A', sub: 'EMBAIXO DAS TOALHAS', som: 'pagina' });
  adesivo(T(5, 'as letras'), T(5, 'um controle') - .1, 'M.A.', { pos: 'dir', top: 100, cor: '#F2C040', sub: 'BORDADO NO LENÇO' });
  impacto(T(5, 'e o zero rachado'), T(5, 'como se') + .2, 'ZERO RACHADO', { top: 80, size: 96, cor: '#FF8A7A' });
  // regras, uma por vez
  regra(T(6, 'cada numero'), T(6, 'quem tiver') - .05, '1', '1 NÚMERO = 1 UNIVERSO', { cor: '#C89AFF' });
  regra(T(6, 'quem tiver'), T(6, 'e o zero') - .05, '2', 'ENCOSTOU? PULA JUNTO', { cor: '#FF9AB8' });
  regra(T(6, 'e o zero'), T(6, 'o meu zero') - .05, '3', 'ZERO FECHA TUDO', { cor: '#4AB0FF' });
  doisZeros(T(6, 'o meu zero'), T.fim(6) + .4);
  impacto(T(8, 'uma hora'), T(8, 'e os universos') - .05, 'SÓ 1 HORA', { top: 90, size: 110, cor: '#FFD23C' });
  impacto(T(8, 'viram um so'), T.fim(8) + .3, 'VIRAM UM SÓ', { top: 90, size: 110, cor: '#B8C4D0' });
  // ---- o visor acende: o HUD sai do controle e fica no canto até o controle zerar ----
  const hudA = T(9, 'o controle tava'), hudB = T.e(35, 'devagar') + .2;
  hud(hudA, hudB);
  termo(T(10, 'e quente'), T(10, 'e eu tenho') - .05);
  adesivo(T(10, 'doze pulos'), T.fim(10) + .3, '12 PULOS', { pos: 'esq', top: 320, cor: '#5CFF8A', sub: 'PRA ACHAR O PALÁCIO' });
  // ---- Everett ----
  hora(T(11, 0), T(11, 'propos') - .05, '1957', { cor: '#FFE14A' });
  adesivo(T(11, 'hugh'), T(11, 'propos') + .8, 'HUGH EVERETT', { pos: 'esq', top: 250, cor: '#FFFFFF', sub: 'FÍSICO AMERICANO', som: 'pagina' });
  impacto(T(11, 'o universo se divide'), T(11, 'a avo') - .05, 'O UNIVERSO<br>SE DIVIDE', { top: 300, size: 110, cor: '#FFE14A' });
  // ---- universos 7, 3, 41 ----
  pU(T(12, 'universo sete'), T(12, 'universo sete') + 2.6, '7', 7, { sub: 'OIRÁRTNOC OA', espelho: false });
  pU(T(12, 'universo tres'), T(12, 'universo tres') + 2.6, '3', 3, { sub: 'SEM INTERNET' });
  adesivo(T(12, 'um meme'), T(12, 'universo quarenta') - .05, 'MEME DE GIZ', { pos: 'dir', top: 300, cor: '#F2E2B8', sub: 'ENTREGA EM 5 DIAS ÚTEIS' });
  pU(T(12, 'universo quarenta'), T(12, 'universo quarenta') + 2.6, '41', 41, { sub: 'CHOCOLATE É PROIBIDO' });
  adesivo(T(13, 0), T(14, 0) + .2, 'MERCADO NEGRO', { pos: 'esq', top: 300, cor: '#FF4AB8', tc: '#fff', sub: 'DO CHOCOLATE' });
  adesivo(T(14, 'ta esquentando'), T.fim(14) + 1.2, 'ESQUENTANDO!', { pos: 'dir', top: 290, cor: '#FF8A3A', sub: '2 BARRAS DE SINAL' });
  // ---- mesma rachadura / universo 10 ----
  adesivo(T(15, 'a mesma rachadura'), T(15, 'ele nao tava') + .4, 'MESMA RACHADURA', { pos: 'meio', top: 60, cor: '#2A1A4A', tc: '#fff', ic: LUPA, som: 'plimgrave' });
  pilula(T(15, 'o caminho'), T(15, 'nove por cento') - .05, 'SEGUINDO O CAMINHO DE ALGUÉM', { top: 70, cor: '#C89AFF' });
  pU(T(15, 'universo dez'), T(15, 'a minha voz') - .1, '10', 10, { sub: 'ESTÁDIO VAZIO' });
  adesivo(T(15, 'a minha voz'), T.fim(15) + .6, 'NARRADOR TROCADO?!', { pos: 'esq', top: 90, cor: '#FFE14A', som: 'apito' });
  adesivo(T(16, 'que fase'), T.fim(16), 'QUE FASE', { pos: 'esq', top: 90, cor: '#9AFF8A', sub: 'MINHA GENTE' });
  onoma(T(17, 0), 'DEVOLVE!', { x: 420, y: 330, dur: 1.5, cor: '#FFFFFF', fundo: '#E23A3A' });
  // ---- universo 70: só a placa (o silêncio trabalha) ----
  pU(T(19, 'universo setenta'), T(19, 'universo setenta') + 3.0, '70', 70, { sub: 'SILENCIOSO' });
  // ---- palácio 1822 ----
  pU(T(21, 'universo dezoito'), T(21, 'universo dezoito') + 3.2, '1822', 1822, { sub: 'O IMPÉRIO DO BRASIL' });
  adesivo(T(21, 'ainda e um imperio'), T(21, 'no trono') + .2, 'NUNCA VIROU REPÚBLICA', { pos: 'esq', top: 90, cor: '#F2C040', tc: '#3A0A10' });
  impacto(T(21, 'com a cara'), T(21, 'a mesma pinta') - .05, 'ELE É VOCÊ?', { top: 70, size: 120, cor: '#FFD86A' });
  pilula(T(21, 'a mesma pinta'), T(21, 'o mesmo jeito') - .05, 'MESMA PINTA NO PESCOÇO', { top: 70, cor: '#F2C040' });
  adesivo(T(22, 'quarenta universos'), T(22, 'eu sabia') + .3, '40 CÉUS RACHADOS', { pos: 'esq', top: 90, cor: '#C89AFF', sub: 'DE PROPÓSITO' });
  adesivo(T(23, 0), T.fim(23), 'SINCERO', { pos: 'dir', top: 290, cor: '#FFE14A', sub: 'AUTOCRÍTICA 100%', som: 'boing' });
  regra(T(24, 0), T(24, 'dois controles') - .05, '1', '1 CONTROLE = 1 BURACO', { cor: '#F2C040', top: 710 });
  regra(T(24, 'dois controles'), T.fim(24) + .3, '2', '2 CONTROLES = 1 MUNDO SÓ', { cor: '#E23A3A', top: 710 });
  hora(T(25, 'mil novecentos'), T.fim(25) + .2, '1974', { cor: '#F2C040' });
  adesivo(T(26, 0), T(27, 'guardas') - .05, 'M.A. = ?', { pos: 'dir', top: 300, cor: '#F2E2B8', som: 'plimgrave' });
  // ---- a fuga: sal, nuvens, mar, neve ----
  onoma(T(27, 'guardas'), 'GUARDAS!', { x: 1460, y: 470, dur: 1.2, cor: '#FFD86A', fundo: '#7A0E1A' });
  pilula(T(27, 'quem encosta'), T(27, 'seis por cento') - .05, 'QUEM ENCOSTA, PULA JUNTO', { top: 70, cor: '#FF9AB8' });
  plaquinha(T(27, 'deserto'), T(27, 'cinco') - .05, 'SAL', { cor: '#2A4AA8', fundo: '#F4F8FF' });
  plaquinha(T(27, 'universo das nuvens'), T(27, 'quatro') - .05, 'NUVENS', { cor: '#FFFFFF', fundo: '#FF8AA8' });
  plaquinha(T(27, 'universo do mar'), T(27, 'tres') - .05, 'MAR', { cor: '#FFFFFF', fundo: '#18A8A0' });
  plaquinha(T(27, 'universo da neve'), T(27, 'e em todos') - .05, 'NEVE', { cor: '#2A5A8A', fundo: '#E8F4FF' });
  // ---- CTA do meio: CASA ----
  celular(T(28, 'o unico universo'), T(28, 'entao comenta') + .1);
  casaNeon(T(28, 'a palavra casa'), T(28, 'a palavra casa') + 4.0);
  celular(T(28, 'o seu comentario'), T.fim(28) + .3, { bolhas: [0, .5, .9, 1.3, 1.7, 2.1, 2.5, 2.9].map((d) => T(28, 'o seu comentario') + .3 + d) });
  adesivo(T(30, 'mais seguidor'), T.fim(30) + .8, 'TOMA!', { pos: 'dir', top: 290, cor: '#FFE14A', sub: 'PLEBEU 1 x 0 IMPERADOR', som: 'boing' });
  pilula(T(31, 'os comentarios'), T(31, 'o imperador') - .05, 'OS COMENTÁRIOS FUNCIONARAM!', { top: 70, cor: '#5CFF8A' });
  onoma(T.e(32, 'meu') + .1, 'HA HA HA', { x: 1300, y: 560, dur: 1.4, cor: '#FFD86A', fundo: '#5A0E1A', som: 'risada' });
  // ---- universo 5 ----
  pU(T(33, 'universo cinco'), T(33, 'e os dois') + .4, '5', 5, { sub: 'O ASTEROIDE ERROU' });
  onoma(T(33, 'e mugiu'), 'MUUUU', { x: 420, y: 340, dur: 1.6, size: 110, cor: '#FFFFFF', fundo: '#3AB04A', som: 'mugido' });
  adesivo(T(34, 0) + .1, T(35, 'largou') , 'NINGUÉM VEIO', { pos: 'dir', top: 560, cor: '#FFFFFF', som: 'ops' });
  // ---- o zero ----
  relogioG(T(35, 'trinta segundos'), T(35, 'com o zero') - .05, 30, { top: 300, size: 220, som: false });
  impacto(T(35, 'e apertou'), T(35, 'as rachaduras') - .05, 'ZERO', { top: 330, size: 200, cor: '#6AC8FF' });
  ondaAzul(T(35, 'e apertou'));
  pilula(T(35, 'em quarenta ceus'), T(35, 'o segundo sol') - .05, '40 CÉUS FECHANDO', { top: 70, cor: '#9AD8FF' });
  hora(T(35, 'cinco e dezesseis'), T(35, 'e o controle da avo') - .05, '17:16', { cor: '#FFD86A' });
  // ---- final ----
  celular(T(37, 0), T.fim(37) + .4, { bolhas: [0, .3, .6, .9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7].map((d) => T(37, 0) + d * .55), estoura: T(37, 'e eles comentaram') + .3 });
  adesivo(T(38, 'valeu'), T.fim(38) + .5, 'VALEU!', { pos: 'dir', top: 120, cor: '#FF8AA8', sub: 'DE VERDADE', som: 'ding' });
  hora(T(40, 'em mil'), T(40, 'e agora') - .05, '1974', { cor: '#C8D8FF' });
  impacto(T(42, 0), T(42, 'agora esconde') + .9, 'A PRINCESA ERA ELA', { top: 700, size: 100, cor: '#FFD86A', lento: true });
  adesivo(T(43, 'sem controle'), T.fim(43) + .3, 'SEM CONTROLE', { pos: 'dir', top: 110, cor: '#FFE14A', sub: 'SEM GUARDA · SEM NINGUÉM', som: 'ops' });
  simNao(T(44, 'comenta sim'), T(44, 'e se voce pudesse') - .05);
  qualUniverso(T(44, 'e se voce pudesse'), T(44, 'deixa o like') - .05);
  like(T(44, 'deixa o like'), T(44, 'e se inscreve') + 1.4);
  inscreve(T(44, 'e se inscreve'), T.fim(44) + .4);
  SFX.push([T(45, 0) + .5, 'crack', .4]);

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
