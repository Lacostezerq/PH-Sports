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

  // ======== CONTEÚDO DO MULTIVERSO (ui_mv_conteudo) ========
  /*CONTEUDO*/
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
