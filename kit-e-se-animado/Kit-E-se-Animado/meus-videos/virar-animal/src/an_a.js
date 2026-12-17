// BLOCO A — gancho no 14º andar (o pombo, a mala, o sorriso do morto), origem do poder, as 3 regras e os bichos da clínica (linhas 0 e 1).
import * as THREE from 'three';
import { cena, ator, rosto, fala, soma, vivo, vivoS, andar, G, clamp, lerp, smooth, easeIO, sprite, P, PM, PR,
  seq, F, T, tela2D, orbita, move, vira, poeira, penasAr, vivoF, NOITE, CLIN, TARDE, POMBO, FLASHB, IMAG, CAO, fixo, deitado } from './an_comum.js';
import * as L from './an_lugares.js';
import * as B from './an_bichos.js';
import * as E from './an_elenco.js';
import * as X from './an_fx.js';

const PI = Math.PI;
const ss = (t, a, d = .4) => smooth((t - a) / d);
const pisca = (t, f = 1) => Math.max(0, Math.sin(t * 40)) * f;

// ------------------------------------------------------------------ PEÇAS DO 14º ANDAR
/** Escritório do 14º: Fontes (de pé, frente da mesa) e Otávio (atrás da mesa), mala aberta, maços. fn(t, k, cm, u, S) devolve a grade extra. */
const OT = [.45, -.85], FO = [-1.3, -.6];
const ryOt = Math.atan2(FO[0] - OT[0], FO[1] - OT[1]), ryFo = Math.atan2(OT[0] - FO[0], OT[1] - FO[1]);
function escr(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 38, bg: '#05070F' }, (c) => {
    const S = L.escritorio14(c); const ot = ator(c, E.OTAVIO, OT[0], OT[1], ryOt); const fo = ator(c, E.FONTES, FO[0], FO[1], ryFo);
    const pb = B.pombo(); pb.g.position.set(S.jan[0] + .15, .96 + .04, S.jan[2] + .02); pb.g.rotation.y = PI; c.add(pb.g);
    const brilho = [sprite('#FFE070', .05, 0), sprite('#FFE070', .05, 0)]; brilho.forEach((s) => c.add(s));
    const ar = poeira(c, [0, 1.4, 0, 4, 2, 3], { n: 70, op: .35, cor: '#FFE8C0' }); const fill = new THREE.PointLight('#8AA0E0', 3, 6, 1.2); fill.position.set(.8, 2.2, 1.4); c.add(fill); const rim = new THREE.SpotLight('#FFC890', 6, 6, .6, .6, 1.2); rim.position.set(-1.5, 2.4, -2); rim.target.position.set(0, 1.2, -.5); c.add(rim, rim.target);
    const lum = S.mesa.children.find((o) => o.isGroup && Math.abs(o.position.x + .6) < .01); const bl = S.g.children.find((o) => o.isSprite && Math.abs(o.position.x + .52) < .01);
    if (bl) bl.visible = false; if (lum) lum.visible = false;
    const Q = { S, ot, fo, pb, brilho, c, semLuminaria: () => { if (lum) lum.visible = false; if (bl) bl.visible = false; } };
    Q.olhoOt = (f) => { brilho.forEach((s, i) => { const v = new THREE.Vector3(i ? .055 : -.055, .27, .14); ot.headG.localToWorld(v); s.position.copy(v); s.material.opacity = f; s.scale.setScalar(.04 + f * .05); }); };
    // Otávio contando dinheiro (as mãos dentro da mala), cabeça baixa
    Q.conta = (t, para = 0) => { const s = Math.sin(t * 9) * (1 - para); return { shL: [48 + s * 6, 12], elL: 62 + s * 8, shR: [52 - s * 6, 8], elR: 58 - s * 10, lean: 10, headX: 18 * (1 - para) }; };
    const U = fn(Q);
    return (t, k, cm, u) => { ar(t); pb.pose(t, { bob: 1, olhaEmVolta: !o.pomboParado }); S.mala.abre(1); Q.olhoOt(0); return { ...NOITE, exposure: 1.15, bloom: .3, bloomT: .88, ...(U(t, k, cm, u) || {}) }; };
  });
}
/** Torre na cidade (vista de fora). fn(Q) → (t,k,cm,u) */
function predio(a, b, fn, o = {}) {
  return cena(a, b, { fov: o.fov || 45, bg: '#05070F' }, (c) => {
    const C = L.cidadeNoite(c); C.torre.hora(o.hora || '03:12'); const pb = B.pombo(); c.add(pb.g); pb.g.visible = false;
    const pen = penasAr(c, [C.torre.jan[0], C.torre.jan[1], C.torre.jan[2] + 2, 10, 8, 6], { n: 30, cor: '#B8BCC8' });
    const U = fn({ C, pb, c });
    return (t, k, cm, u) => { C.upd(t); pen(t); return { ...NOITE, ...(U(t, k, cm, u) || {}) }; };
  });
}

export const GANCHO = (() => { const J = [1.5, 40, 7.3];
  return seq([
    // título de penas (UI): cidade inteira de cima, câmera descendo em espiral até a torre
    [0, (a, b) => predio(a, b, (Q) => (t, k, cm) => { orbita(cm, [0, 30, 0], lerp(150, 90, easeIO(k)), lerp(110, 40, easeIO(k)), -40, 10, k); return { bloom: .7, bloomT: .6 }; })],
    // "três e doze da manhã": relógio do topo da torre em close, câmera subindo
    [F(0, 'tres e doze'), (a, b) => predio(a, b, (Q) => (t, k, cm) => { const r = Q.C.torre.relogio; r.updateWorldMatrix(true, false); const p = new THREE.Vector3(); r.getWorldPosition(p);
      move(cm, [p.x - 3, p.y - 2, p.z + 9], [p.x + 1.5, p.y - .3, p.z + 5], [p.x, p.y, p.z], [p.x, p.y, p.z], k); return { bloom: .9, bloomT: .55 }; })],
    // "décimo quarto andar": câmera sobe colada na fachada, passando os números dos andares
    [F(0, 'decimo quarto andar'), (a, b) => predio(a, b, (Q) => (t, k, cm) => { const y = lerp(26, 41, easeIO(k)); move(cm, [J[0] - 4, y - 2, J[2] + 7], [J[0] - 3, y - 1, J[2] + 6], [J[0], y, J[2]], [J[0], y + .5, J[2]], k); return {}; })],
    // "um pombo cinza": o pombo voando em câmera lenta até a janela (câmera acompanha de lado)
    [F(0, 'um pombo cinza'), (a, b) => predio(a, b, (Q) => { Q.pb.g.visible = true; Q.pb.g.scale.setScalar(1);
      return (t, k, cm) => { const e = easeIO(k); const p = [lerp(J[0] - 7, J[0] - .4, e), lerp(J[1] + 3, J[1] + .35, e), lerp(J[2] + 6, J[2] + .25, e)]; Q.pb.g.position.set(...p); Q.pb.g.rotation.y = Math.atan2(J[0] - p[0] + .01, J[2] - p[2]) ;
        Q.pb.pose(t * .35, { voando: true, hz: 9 }); Q.pb.g.rotation.x = .2; move(cm, [p[0] - 1.6, p[1] + .3, p[2] + 1.4], [p[0] - 1.2, p[1] + .25, p[2] + 1.2], p, p, 0, { viva: .2 }); return { bloom: .7, bloomT: .6, focus: .9, range: .4, blur: 6 }; }; }, { fov: 35 })],
    // "pousa numa janela aberta": pousa no parapeito, fecha as asas, mexe a cabeça
    [F(0, 'pousa'), (a, b) => predio(a, b, (Q) => { Q.pb.g.visible = true;
      return (t, k, cm, u) => { const pou = clamp(u / .6); Q.pb.g.position.set(J[0] - .4 + pou * .4, J[1] + .35 * (1 - pou) + .02, J[2] + .25 * (1 - pou)); Q.pb.g.rotation.set(0, PI + .4, 0);
        if (pou < 1) Q.pb.pose(t, { voando: true, hz: 6, amp: 1 - pou * .6 }); else Q.pb.pose(t, { bob: 1, abre: Math.max(0, .6 - (u - .6) * 1.5) });
        move(cm, [J[0] + 1.2, J[1] + .1, J[2] + 1.4], [J[0] + .7, J[1] + .2, J[2] + .9], [J[0], J[1] + .15, J[2]], [J[0], J[1] + .15, J[2]], k); return { bloom: .25, bloomT: .88, exposure: .8 }; }; }, { fov: 32 })],
    // "e lá dentro": visão do pombo (olho de peixe, cores saturadas) entrando pela janela
    [F(0, 'e la dentro'), (a, b) => escr(a, b, (Q) => { Q.pb.g.visible = false; return (t, k, cm) => { Q.ot.pose(soma(Q.conta(t), vivoS(t, 1))); rosto(Q.ot, null, t, 'desconfiado', { look: [0, -.4] }); Q.fo.pose(vivoF(t, 2)); rosto(Q.fo, null, t, 'bravo');
      const j = Q.S.jan; move(cm, [j[0] + .1, 1.05, j[2] + .1], [j[0] - .4, 1.2, j[2] - 1.3], [0, .9, -.5], [-.3, 1.0, -.6], k, { roll: Math.sin(t * 2) * .05 }); return { ...POMBO }; }; }, { fov: 78 })],
    // "um delegado da Polícia Federal": Fontes, rosto duro, só os olhos mexem; empurra a mala
    [F(0, 'um delegado'), (a, b) => escr(a, b, (Q) => (Q.semLuminaria(), (t, k, cm) => { Q.ot.pose(soma(Q.conta(t, 1), vivoS(t, 1))); rosto(Q.ot, null, t, 'neutro'); Q.fo.pose(soma({ shR: [40, 8], elR: 40, lean: 6 }, vivo(t, 2, .6))); rosto(Q.fo, null, t, 'bravo', { look: [Math.sin(t * 1.3) * .5, 0] });
      move(cm, P(Q.fo, -1.1, .2, 1.1), P(Q.fo, -.8, .22, .9), P(Q.fo, 0, .15, 0), P(Q.fo, 0, .18, 0), k); return { focus: .7, range: .3, blur: 5 }; }))],
    // "entrega uma mala preta": close da mala deslizando na mesa
    [F(0, 'entrega uma mala preta'), (a, b) => escr(a, b, (Q) => { const m = Q.S.mala;
      return (t, k, cm, u) => { const e = easeIO(clamp(u / 1.4)); m.position.set(lerp(-.6, .15, e), .77, lerp(-.2, .05, e)); m.abre(0); Q.fo.pose(soma({ shR: [55 - e * 10, 4], elR: 25, lean: 12 }, vivoS(t, 2, .4))); rosto(Q.fo, null, t, 'bravo');
        Q.ot.pose(soma({ shL: [40, 10], elL: 50, shR: [40, 10], elR: 50, lean: 6 }, vivoS(t, 1))); rosto(Q.ot, null, t, 'feliz', { look: [0, -.5] });
        move(cm, [m.position.x + .55, .98, m.position.z + .7], [m.position.x + .4, .92, m.position.z + .45], [m.position.x, .8, m.position.z], [m.position.x, .8, m.position.z], k); return { focus: .5, range: .2, blur: 7, bloom: .2, bloomT: .9 }; }; }, { fov: 34 })],
    // "pra um homem de casaco bege": Otávio de baixo, abre a mala, maços verdes
    [F(0, 'pra um homem'), (a, b) => escr(a, b, (Q) => (t, k, cm, u) => { Q.S.mala.abre(clamp(u / .8)); Q.ot.pose(soma(Q.conta(t, u < .8 ? 1 : 0), vivoS(t, 1))); rosto(Q.ot, null, t, 'feliz', { look: [0, -.5] });
      Q.fo.pose(vivoF(t, 2, .8)); rosto(Q.fo, null, t, 'bravo'); move(cm, [-1.0, 1.5, -.15], [-.8, 1.45, -.35], P(Q.ot, 0, .1, 0), P(Q.ot, 0, .15, 0), k); Q.olhoOt(.25); return {}; })],
    // "esse homem morreu num acidente de avião": flashback — bimotor caindo, fumaça (bordas escuras)
    [F(0, 'esse homem morreu'), (a, b) => cena(a, b, { fov: 40, bg: '#8A7A5A' }, (c) => { const Pn = L.pantanal(c); const av = L.bimotor(); c.add(av.g); const tr = []; for (let i = 0; i < 40; i++) { const s = sprite(i % 3 ? '#3A3430' : '#FF8A3A', 1.6, 0, false); c.add(s); tr.push(s); }
      return (t, k, cm, u) => { Pn.fumaca.upd(t, 0); const e = k; av.g.position.set(lerp(-30, 6, e), lerp(32, 4, e * e), lerp(-20, -6, e)); av.g.rotation.set(.35 + e * .35, 1.2, Math.sin(t * 3) * .25 + e * .6); tr.forEach((s, i) => { const kk = Math.max(0, e - i * .012); s.position.set(lerp(-30, 6, kk) - 1, lerp(32, 4, kk * kk) + 1, lerp(-20, -6, kk)); s.material.opacity = e > i * .012 ? .55 * (1 - i / 40) : 0; s.scale.setScalar(1.2 + i * .12); });
        const p = av.g.position; move(cm, [p.x - 8, p.y + 6, p.z + 9], [p.x - 5, p.y + 4.5, p.z + 7], [p.x, p.y, p.z], [p.x, p.y, p.z], 0, { treme: .05, t }); return { ...FLASHB }; }; })],
    // "o corpo nunca foi encontrado": destroços no pântano soltando fumaça, câmera girando
    [F(0, 'o corpo nunca'), (a, b) => cena(a, b, { fov: 40, bg: '#8A7A5A' }, (c) => { const Pn = L.pantanal(c);
      return (t, k, cm) => { Pn.fumaca.upd(t, 1); orbita(cm, [0, 1, 0], 9, 3, 20, 70, k); return { ...FLASHB }; }; })],
    // "e o FBI paga cinco milhões de dólares": cartaz de recompensa (2D)
    [F(0, 'e o fbi'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#E8DCC0'; x.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { x.fillStyle = 'rgba(120,90,50,.06)'; x.fillRect((i * 137) % w, (i * 71) % h, 9, 9); }
      x.fillStyle = '#1A1410'; x.textAlign = 'center'; x.font = '900 120px Inter'; x.fillText('PROCURADO', w / 2, 130); x.save(); x.translate(w * .41, h * .27); X.retrato('#D2A07C', '#9C988E', '#C8AE84', { barba: 'rgba(90,86,80,.3)', fundo: '#B8C0CC' })(x, w * .18, h * .25); x.restore(); x.fillStyle = '#1A1410'; x.font = '800 34px Inter'; x.fillText('OTÁVIO BRANDÃO — VISTO POR ÚLTIMO: PANTANAL, 2024', w / 2, h * .25);
      x.fillStyle = '#B81E24'; x.font = '900 62px Inter'; x.fillText('RECOMPENSA', w / 2, 442); x.font = '900 110px Inter'; const v = Math.round(5e6 * Math.min(1, k * 2.2)); x.fillText('US$ ' + v.toLocaleString('pt-BR'), w / 2, 548);
    }, { zoom: .12 })],
    // "três e treze": o relógio vira 03:13 (close, quase parado: tensão)
    [F(0, 'tres e treze'), (a, b) => predio(a, b, (Q) => (t, k, cm) => { const r = Q.C.torre.relogio; Q.C.torre.hora(t < a + .35 ? '03:12' : '03:13'); r.updateWorldMatrix(true, false); const p = new THREE.Vector3(); r.getWorldPosition(p);
      move(cm, [p.x, p.y, p.z + 6], [p.x, p.y, p.z + 4.5], [p.x, p.y, p.z], [p.x, p.y, p.z], k, { treme: .01, t }); return { bloom: 1, bloomT: .5, vig: .9 }; })],
    // "o morto para de contar o dinheiro": close nas mãos, param
    [F(0, 'o morto para'), (a, b) => escr(a, b, (Q) => (t, k, cm, u) => { const pa = ss(u, .5, .3); Q.ot.pose(soma(Q.conta(t, pa), vivoS(t, 1, .3))); rosto(Q.ot, null, t, 'neutro', { look: [0, -.5] });
      const m = PM(Q.ot, 'R'); move(cm, [m[0] - .7, m[1] + .35, m[2] + .35], [m[0] - .5, m[1] + .28, m[2] + .25], m, m, k); return { focus: .4, range: .15, blur: 8 }; }, { fov: 32 })],
    // "vira a cabeça devagar": giro lento da cabeça, brilho amarelo no olho
    [F(0, 'vira a cabeca'), (a, b) => escr(a, b, (Q) => (t, k, cm, u) => { const e = easeIO(clamp(u / Math.max(.5, b - a - .2))); Q.ot.root.rotation.y = ryOt + e * .7; Q.ot.pose({ ...Q.conta(t, 1), headY: 55 * e, headX: 18 * (1 - e) - 4 * e, lean: 10 - e * 6 });
      rosto(Q.ot, null, t, 'neutro', { look: [.6 * e, 0], vivo: false, blink: 0 }); Q.olhoOt(.3 + e * .7); move(cm, P(Q.ot, .65, .25, .85), P(Q.ot, .45, .25, .65), P(Q.ot, 0, .25, 0), P(Q.ot, 0, .25, 0), k, { viva: .1 }); return { vig: .9, bloom: .8, bloomT: .55 }; }, { fov: 30 })],
    // "olha direto pro pombo": visão do Otávio — o pombo na janela, congelado
    [F(0, 'olha direto'), (a, b) => escr(a, b, (Q) => (t, k, cm) => { Q.ot.root.rotation.y = ryOt + .7; Q.ot.pose({ ...Q.conta(t, 1), headY: 55 }); rosto(Q.ot, null, t, 'neutro'); const p = Q.pb.g.position;
      move(cm, P(Q.ot, 0, .27, .5), P(Q.ot, 0, .27, .75), [p.x, p.y + .1, p.z], [p.x, p.y + .12, p.z], k, { viva: .1 }); return { vig: .95, focus: .95, range: .3, blur: 5 }; }, { fov: 22, pomboParado: true })],
    // "e sorri": extremo close no sorriso (silêncio)
    [F(0, 'e sorri'), (a, b) => escr(a, b, (Q) => (t, k, cm, u) => { const e = ss(u, .15, .7); Q.ot.root.rotation.y = ryOt + .7; Q.ot.pose({ ...Q.conta(t, 1), headY: 55 }); rosto(Q.ot, null, t, 'feliz', { vivo: false, blink: 0, mouth: { open: .05, smile: e * 1.2 }, look: [.4, 0], olhosAbertos: true }); Q.olhoOt(1);
      move(cm, P(Q.ot, .25, .2, .5), P(Q.ot, .2, .18, .36), P(Q.ot, 0, .18, 0), P(Q.ot, 0, .2, 0), k, { viva: 0 }); return { vig: 1.05, bloom: .9, bloomT: .5, exposure: .9 }; }, { fov: 26 })],
    // "o pombo era o Guilherme": olho do pombo → flash → rosto do Guilherme
    [F(0, 'o pombo era'), (a, b) => cena(a, b, { fov: 28, bg: '#02040C' }, (c) => { c.add(new THREE.AmbientLight('#8AA0FF', .7)); const l = new THREE.DirectionalLight('#FFF', 1.5); l.position.set(1, 2, 3); c.add(l);
      const pb = B.pombo({ escala: 4 }); pb.g.position.set(0, .4, 0); pb.g.rotation.y = -.4; c.add(pb.g); const g = ator(c, E.GUI, 0, 0, 0); g.noChao = true; if (g.sombra) g.sombra.visible = false;
      const pen = X.explodePenas(c, [0, 1.5, .2], { n: 50, cores: ['#B8BCC8', '#8E94A0', '#F4F4F8'] }); const fl = sprite('#FFF', 6, 0); fl.position.set(0, 1.5, .6); c.add(fl); const tc = F(0, 'era o guilherme') + .1;
      return (t, k, cm, u) => { const vg = t >= tc; pb.g.visible = !vg; g.root.visible = vg; pb.pose(t, { bob: 1 }); g.pose(soma(G.assustado, vivo(t, 1, 1.2))); rosto(g, null, t, 'surpreso'); pen(t - tc); fl.material.opacity = Math.max(0, 1 - Math.abs(t - tc) * 5);
        if (vg) move(cm, P(g, 0, .25, 1.6), P(g, 0, .25, 1.15), P(g, 0, .22, 0), P(g, 0, .22, 0), clamp((t - tc) / (b - tc))); else fixo(cm, [.4, 1.5, 1.6 - u * .3], [0, 1.45, 0]); return { bloom: .8, bloomT: .6 }; }; })],
    // "ia custar a ele o emprego": porta da sala de exame arrombada (flash)
    [F(0, 'o emprego'), (a, b) => cena(a, b, { fov: 40, bg: '#000' }, (c) => { const S = L.salaExame(c); const ag = ator(c, E.AGENTE(0), -.6, 2.6, PI);
      return (t, k, cm, u) => { S.portaAbre(1 + clamp(u / .2)); ag.root.position.z = lerp(2.6, 1.6, clamp(u / .6)); ag.pose(soma(correr(t), { shR: [70, 10], elR: 20, shL: [70, 10], elL: 30 })); rosto(ag, null, t, 'bravo');
        move(cm, [.8, 1.2, -.5], [.6, 1.1, -.2], [-.6, 1.2, 2.2], [-.6, 1.1, 2.0], k, { treme: .04, t }); return { ...CLIN, flash: u < .12 ? 1 - u / .12 : 0, sat: .7 }; }; })],
    // "o nome no jornal": TV da padaria com a cara dele e a tarja vermelha
    [F(0, 'o nome no jornal'), (a, b) => tela2D(a, b, (x, w, h, t, k) => { x.fillStyle = '#1A2238'; x.fillRect(0, 0, w, h); X.retrato('#C89670', '#141418', '#6E7A3A', { fundo: '#2A3450' })(x, w * 1, h * 1.05);
      x.fillStyle = '#C81E24'; x.fillRect(0, h * .72, w, h * .14); x.fillStyle = '#FFF'; x.font = '900 70px Inter'; x.textAlign = 'left'; x.fillText('PROCURADO', 40, h * .815); x.fillStyle = '#101018'; x.fillRect(0, h * .86, w, h * .08); x.fillStyle = '#FFF'; x.font = '700 40px Inter'; x.fillText('Tráfico de animais silvestres', 40, h * .915); }, { zoom: .1 })],
    // "e quase seis horas da própria memória": o relógio 5:58 e o olhar vazio
    [F(0, 'e quase seis horas'), (a, b) => cena(a, b, { fov: 30, bg: '#05060A' }, (c) => { const g = ator(c, E.GUI_CUECA, 0, 0, 0); c.add(new THREE.AmbientLight('#9AA8D0', .6)); const l = new THREE.SpotLight('#FFD8A8', 10, 8, .5, .6); l.position.set(1, 3, 2); c.add(l, l.target); l.target.position.set(0, 1, 0);
      return (t, k, cm) => { g.pose(soma(G.sentadoChao, vivoS(t, 1, .3))); g.root.position.y = 0; rosto(g, null, t, 'triste', { look: [0, -.6], lento: .3 }); move(cm, P(g, .8, .2, 1.4), P(g, .5, .2, 1.0), P(g, 0, .15, 0), P(g, 0, .15, 0), k); return { sat: .3, vig: .95, exposure: .85 }; }; })],
    // "quinze dias antes": penas voltando no tempo (rebobinando) sobre o céu da manhã
    [F(0, 'quinze dias antes'), (a, b) => cena(a, b, { fov: 40, bg: '#6A9AD0' }, (c) => { const C = L.praca(c); const pen = X.explodePenas(c, [0, 2, 0], { n: 80, cores: ['#B8BCC8', '#F4F4F8', '#8E94A0'], vida: 6 }); const pb = B.pombo(); pb.g.position.set(0, 2, 0); c.add(pb.g);
      return (t, k, cm, u) => { pen(Math.max(0, (b - a) - u) * 1.5); pb.pose(t, { voando: true }); pb.g.position.y = 2 + Math.sin(t * 2) * .1; pb.g.rotation.y = -u * 2; orbita(cm, [0, 2, 0], 3.5, .5, 200, 20, k); return { sat: .75, tint: '#E8F0FF', exposure: .82, vig: .5 }; }; })],
  ], F(0, 'o guilherme dezenove'));
})();

// ------------------------------------------------------------------ ORIGEM: CLÍNICA, O CHOQUE, AS 3 REGRAS
const VACINA = (c) => { const S = L.salaExame(c); const g = ator(c, E.GUI, .15, .62, PI); const v = ator(c, E.VET, -.45, -.55, .2); const gato = B.gatoPersa(); gato.g.position.set(0, S.tampo, 0); gato.g.rotation.y = .3; c.add(gato.g);
  const ser = new THREE.Group(); ser.add(new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, .1, 8), new THREE.MeshToonMaterial({ color: '#E8F4FF' }))); c.add(ser); return { S, g, v, gato, ser }; };
const segura = { shL: [62, 2], elL: 40, shR: [62, 2], elR: 40, lean: 16 };
export const ORIGEM = seq([
  // "o Guilherme, dezenove anos": rua da clínica de manhã, ele chega de mochila
  [F(0, 'o guilherme dezenove'), (a, b) => cena(a, b, { fov: 40 }, (c) => { const R = L.ruaClinica(c, { hora: 'dia' }); const g = ator(c, E.GUI, -2, -3, PI); const pen = poeira(c, [0, 1.5, -5, 8, 2, 4], { n: 60, cor: '#FFF6D0' });
    return (t, k, cm, u) => { pen(t); g.root.position.set(-2 + u * .9, 0, lerp(-3, -6.4, k)); g.root.rotation.y = PI - .2; g.pose(soma(andar(t, 1.8), { shR: [-5, 10] })); rosto(g, null, t, 'feliz');
      move(cm, [-4.5, 1.2, -1], [-3, 1.5, -2.5], P(g, 0, 0, 0), P(g, 0, -.1, 0), k); return { ...CLIN, bloom: .3, bloomT: .8 }; }; })],
  // "auxiliar de uma clínica veterinária na Asa Norte": recepção, ele acena pra recepcionista e passa
  [F(0, 'auxiliar'), (a, b) => cena(a, b, { fov: 38 }, (c) => { const R = L.recepcao(c); const g = ator(c, E.GUI, 1.4, .6, -PI / 2); const r = ator(c, E.RECEP, R.balcao[0], R.balcao[2] - .55, 0);
    return (t, k, cm, u) => { g.root.position.x = lerp(1.4, -1.6, k); g.pose(soma(andar(t, 1.8), u < 1.5 ? acenoP(t) : {})); rosto(g, null, t, 'feliz', { look: [-.4, 0] }); r.pose(soma(vivo(t, 3, 1.2), { shR: [140, 30], elR: 30 + Math.sin(t * 7) * 15 })); rosto(r, null, t, 'feliz');
      move(cm, [2.6, 1.5, 2.6], [.4, 1.45, 2.8], [0, 1.1, 0], [-1, 1.1, 0], k); return CLIN; }; })],
  // "segurou um gato persa pra tomar vacina": ele segura o gato na mesa, a vet aplica
  [F(0, 'segurou um gato'), (a, b) => cena(a, b, { fov: 36 }, (c) => { const Q = VACINA(c);
    return (t, k, cm, u) => { Q.gato.pose(t, { orelhaTras: .6, raboAlto: .3 }); Q.g.pose(soma(segura, vivoS(t, 1, .6))); rosto(Q.g, null, t, 'feliz', { look: [0, -.4] }); Q.v.pose(soma({ shR: [60, 8], elR: 50, lean: 10 }, vivoS(t, 2, .6))); rosto(Q.v, null, t, 'neutro', { look: [0, -.4] });
      const m = PM(Q.v, 'R'); Q.ser.position.set(...m); Q.ser.rotation.z = 1.2; orbita(cm, [0, 1.0, 0], 1.9, .45, 120, 160, k); return CLIN; }; })],
  // "sentiu um choque subir pelo braço": close no braço, raios dourados subindo
  [F(0, 'sentiu um choque'), (a, b) => cena(a, b, { fov: 30 }, (c) => { const Q = VACINA(c); const R = []; for (let i = 0; i < 18; i++) { const s = sprite('#FFD25A', .07, 0); c.add(s); R.push(s); }
    return (t, k, cm, u) => { Q.gato.pose(t, { orelhaTras: 1, arregala: 1, raboAlto: 1 }); Q.g.pose(soma(segura, { headX: -10, lean: 8 + Math.sin(t * 50) * 2 })); rosto(Q.g, null, t, 'surpreso', { mouth: { open: .5, round: .5 } }); Q.v.pose(vivoS(t, 2, .6)); rosto(Q.v, null, t, 'neutro');
      const m = PM(Q.g, 'L'), h = P(Q.g, 0, .1, 0); R.forEach((s, i) => { const f = ((u * 1.3 + i / R.length) % 1); s.position.set(lerp(m[0], h[0], f) + Math.sin(i * 7 + t * 20) * .03, lerp(m[1], h[1], f) + Math.cos(i * 5 + t * 23) * .03, lerp(m[2], h[2], f)); s.material.opacity = .9 * Math.sin(f * PI); });
      move(cm, [1.25, 1.2, .05], [.95, 1.35, .3], m, h, k); return { ...CLIN, bloom: .2, bloomT: .88, exposure: .9, flash: pisca(t, .08) }; }; })],
  // "e caiu no chão da sala de exame com quatro patas e bigode": a primeira transformação (órbita dourada) e o gato de verdade pulando fora
  [F(0, 'e caiu no chao'), (a, b) => cena(a, b, { fov: 40 }, (c) => { const Q = VACINA(c); const eu = B.gatoPersa(); eu.g.position.set(.15, 0, .62); c.add(eu.g); const t0 = a + .15; const V = vira(c, Q.g, eu, [.15, .55, .62], { t0, dur: 1.6, flash: .8 }); Q.v.root.visible = false;
    return (t, k, cm, u) => { Q.gato.pose(t, { arregala: 1, raboAlto: 1 }); const pul = clamp((u - .4) / .5); Q.gato.g.position.set(lerp(0, -1.2, pul), Q.S.tampo * (1 - pul) + Math.sin(pul * PI) * .4, lerp(0, -.6, pul)); Q.gato.solta?.(pul < 1 && pul > 0 ? 1 : 0);
      Q.g.pose(soma(G.assustado, vivo(t, 1, 1.4))); rosto(Q.g, null, t, 'surpreso'); eu.pose(t, { arregala: 1, orelhaTras: .5 }); V.upd(t); orbita(cm, [.15, .5, .62], [2.0, 1.4], [.9, .5], -35, 60, k); return { ...CLIN, bloom: .2, bloomT: .9, exposure: .85 }; }; })],
  // "com quatro patas e bigode": o gato olhando as próprias patas, bigode tremendo, roupa em volta
  [F(0, 'com quatro patas'), (a, b) => cena(a, b, { fov: 30 }, (c) => { const S = L.salaExame(c); const eu = B.gatoPersa(); eu.g.position.set(.15, 0, .62); eu.g.rotation.y = .6; c.add(eu.g); const r = X.roupaChao(); r.position.set(.25, 0, .5); c.add(r);
    return (t, k, cm) => { eu.pose(t, { olha: -.6, arregala: 1, vira: Math.sin(t * 3) * .4 }); orbita(cm, [.15, .2, .62], .9, .15, 30, -10, k); return { ...CLIN }; }; })],
  // "testando escondido no banheiro da clínica": banheiro, ele vira gato e volta atrás da porta (enquadrado do peito pra cima)
  [F(0, 'testando escondido'), (a, b) => cena(a, b, { fov: 36 }, (c) => { const S = L.banheiro(c); const g = ator(c, E.GUI_NU, -.1, -.2, 0); const eu = B.gatoPersa(); eu.g.position.set(-.1, 0, -.2); c.add(eu.g); const t0 = a + .3;
    const V = vira(c, g, eu, [-.1, .55, -.2], { t0, dur: 1.4, roupa: false, flash: .7 }); const V2 = vira(c, eu, g, [-.1, .55, -.2], { t0: t0 + 1.9, dur: 1.2, roupa: false, flash: .7 });
    return (t, k, cm, u) => { S.embaca(.6); g.pose(soma(G.assustado, vivo(t, 1, 1.2))); rosto(g, null, t, t < t0 + 2 ? 'surpreso' : 'feliz'); eu.pose(t, { arregala: 1 }); if (t < t0 + 1.8) V.upd(t); else V2.upd(t);
      move(cm, [-.1, 1.25, 1.2], [.25, 1.15, .95], [-.1, .75, -.2], [-.1, .7, -.2], k); return { ...CLIN, bloom: .2, bloomT: .9, exposure: .88 }; }; })],
  // "ele descobriu três regras": vestido, sentado no vaso, anotando num caderninho
  [F(0, 'ele descobriu'), (a, b) => cena(a, b, { fov: 34 }, (c) => { const S = L.banheiro(c); const g = ator(c, E.GUI, .75, -.75, -.3); fixaSentado(g, .75, -.75, -.3, .42);
    const cad = new THREE.Mesh(new THREE.BoxGeometry(.14, .01, .2), new THREE.MeshToonMaterial({ color: '#F4E8A8' })); c.add(cad);
    return (t, k, cm) => { g.pose(soma({ ...SENT, shL: [40, 6], elL: 70, shR: [44, 4], elR: 80 + Math.sin(t * 8) * 6, headX: 20 }, vivoS(t, 1, .4))); rosto(g, null, t, 'preocupado', { look: [0, -.6] }); const m = PM(g, 'L'); cad.position.set(m[0], m[1] + .02, m[2]); cad.rotation.y = g.root.rotation.y;
      orbita(cm, P(g, 0, -.3, 0), 1.9, .45, -40, 10, k); return CLIN; }; })],
  // "primeira, só vira um animal que já tocou com a mão": imaginação branca — a mão tocando o focinho do Major
  [F(0, 'primeira'), (a, b) => cena(a, b, { fov: 32, bg: '#F4F6FF' }, (c) => { imagina(c); const g = ator(c, E.GUI, -.45, 0, PI / 2); const d = B.pastorAlemao(); d.g.position.set(.45, 0, 0); d.g.rotation.y = -PI / 2; c.add(d.g);
    return (t, k, cm, u) => { const e = ss(u, .3, .6); g.pose(soma({ shR: [lerp(20, 70, e), 8], elR: lerp(30, 10, e), lean: 6 * e }, vivo(t, 1))); rosto(g, null, t, 'feliz'); d.pose(t, { rabo: .9, olha: .2 }); orbita(cm, [0, .95, 0], 2.6, .25, 160, 200, k); return IMAG; }; })],
  // "segunda, quando volta a ser gente, volta sem roupa": a roupa cai no chão e ele aparece atrás de uma meia-parede (do ombro pra cima), vermelho de vergonha
  [F(0, 'segunda'), (a, b) => cena(a, b, { fov: 34, bg: '#F4F6FF' }, (c) => { imagina(c); const r = X.roupaChao(); r.position.set(-.5, 0, .5); c.add(r); const g = ator(c, E.GUI_NU, .3, -.5, 0);
    const mp = new THREE.Mesh(new THREE.BoxGeometry(1.6, .86, .1), new THREE.MeshToonMaterial({ color: '#D8DEEC' })); mp.position.set(.3, .43, -.25); mp.castShadow = true; c.add(mp);
    const pen = X.explodePenas(c, [-.5, .3, .5], { n: 30, cores: ['#B8BCC8', '#F4F4F8'] });
    return (t, k, cm, u) => { pen(u); r.position.y = Math.max(0, .6 - u * 2) ; g.pose(soma({ shL: [70, 10], elL: 100, shR: [70, 10], elR: 100, headX: 8 }, vivo(t, 1, 1.3))); rosto(g, null, t, 'medo', { blush: 1 });
      move(cm, [-1.4, 1.1, 2.4], [-.9, 1.15, 2.0], [-.2, 1.0, .2], [.3, 1.35, -.4], k); return IMAG; }; })],
  // "por isso a mochila com uma muda de roupa nunca sai das costas dele": close na mochila preta, ele fecha o zíper e põe nas costas
  [F(0, 'por isso a mochila'), (a, b) => cena(a, b, { fov: 44 }, (c) => { const S = L.salaExame(c); const g = ator(c, E.GUI, 0, .6, PI);
    return (t, k, cm, u) => { g.pose(soma({ shR: [-20 + Math.sin(t * 3) * 10, 30], elR: 60, shL: [-10, 25], elL: 50 }, vivo(t, 1, 1.2))); rosto(g, null, t, 'feliz'); orbita(cm, P(g, 0, -.1, 0), 1.5, .05, -70, 5, k); return CLIN; }; })],
  // "terceira, depois de seis horas como bicho, ele começa a esquecer": o rosto perdendo a cor
  [F(0, 'terceira'), (a, b) => cena(a, b, { fov: 28, bg: '#02030A' }, (c) => { c.add(new THREE.AmbientLight('#C8D4FF', .5)); const l = new THREE.DirectionalLight('#FFF', 1.4); l.position.set(-1, 2, 2); c.add(l); const g = ator(c, E.GUI, 0, 0, 0); g.noChao = true;
    const pen = penasAr(c, [0, 1.4, 0, 3, 2, 2], { n: 30, cor: '#E8ECF4' });
    return (t, k, cm) => { pen(t); g.pose(vivo(t, 1, .5)); rosto(g, null, t, k < .5 ? 'preocupado' : 'triste', { lento: .4 }); move(cm, P(g, -.3, .25, 1.8), P(g, -.1, .25, 1.15), P(g, 0, .38, 0), P(g, 0, .36, 0), k); return { sat: lerp(1, 0, k), vig: lerp(.5, 1.1, k), exposure: lerp(1, .8, k) }; }; })],
], F(0, 'e numa clinica'));

// ------------------------------------------------------------------ OS BICHOS DA CLÍNICA
export const BICHOS = seq([
  // "e numa clínica veterinária você toca em muita coisa": montagem rápida de mãos fazendo carinho
  [F(0, 'e numa clinica'), (a, b) => cena(a, b, { fov: 36 }, (c) => { const R = L.recepcao(c); const g = ator(c, E.GUI, 0, .3, 0); const ga = B.gatoPersa(); ga.g.position.set(.25, 0, .95); ga.g.rotation.y = PI + .4; c.add(ga.g); const d = B.pastorAlemao(); d.g.position.set(-.6, 0, 1.0); d.g.rotation.y = PI - .5; c.add(d.g);
    return (t, k, cm, u) => { g.pose(soma(G.pegaChao, { shR: [70 + Math.sin(t * 5) * 10, 10], shL: [70 + Math.sin(t * 5 + 2) * 10, 10] })); rosto(g, null, t, 'feliz', { look: [0, -.6] }); ga.pose(t, { raboAlto: .8 }); d.pose(t, { rabo: 1, ofega: 1 }); orbita(cm, [0, .5, .8], 2.3, .9, -30, 40, k); return CLIN; }; })],
  // "o Major, pastor-alemão aposentado da polícia": o Major sentado, de peito estufado, ele faz carinho
  [F(0, 'o major'), (a, b) => cena(a, b, { fov: 34 }, (c) => { const S = L.salaExame(c); const d = B.pastorAlemao(); d.g.position.set(-.3, 0, .2); d.g.rotation.y = .5; c.add(d.g); const g = ator(c, E.GUI, .35, .55, -2.3); const pen = poeira(c, [0, 1, .8, 3, 2, 2], { n: 50 });
    return (t, k, cm) => { pen(t); d.pose(t, { senta: 1, ofega: 1, rabo: .7 }); g.pose(soma({ shR: [55 + Math.sin(t * 4) * 12, 10], elR: 30, lean: 14, knL: 15, knR: 15 }, vivo(t, 1))); rosto(g, null, t, 'feliz', { look: [0, -.5] });
      orbita(cm, [-.3, .75, .2], [1.7, 1.35], .3, -15, 25, k); return { ...CLIN, bloom: .3, bloomT: .8 }; }; })],
  // "com trezentos milhões de receptores no nariz": close no focinho farejando (narinas)
  [F(0, 'com trezentos'), (a, b) => cena(a, b, { fov: 24 }, (c) => { const S = L.salaExame(c); const d = B.pastorAlemao(); d.g.position.set(0, 0, .5); c.add(d.g); const ch = X.cheiro(c, [[0, .55, 1.0]], '#E8C060', { sobe: .3, vento: -.4, op: .4, n: 30 });
    return (t, k, cm) => { d.pose(t, { fareja: 1, olha: .1 }); ch(t, 1); move(cm, [.6, .75, 1.85], [.4, .68, 1.5], [0, .55, .85], [0, .55, .85], k); return { ...CLIN, focus: .4, range: .15, blur: 6 }; }; })],
  // "a Jurema, uma jiboia de dois metros do terrário da recepção": a jiboia subindo no braço dele
  [F(0, 'a jurema'), (a, b) => cena(a, b, { fov: 34 }, (c) => { const R = L.recepcao(c); const g = ator(c, E.GUI, 1.4, -.5, .25); const j = B.jiboia(); j.g.scale.setScalar(.7); c.add(j.g);
    return (t, k, cm) => { g.pose(soma({ shL: [70, 25], elL: 35, shR: [40, 8], elR: 60 }, vivo(t, 1))); const mh = PM(g, 'L'); j.g.position.set(mh[0], mh[1] - .02, mh[2]); j.g.rotation.set(0, -1.9, 0); j.pose(t, { ergue: true, amp: .3 }); rosto(g, null, t, 'feliz', { look: [-.3, -.3] }); orbita(cm, [1.3, 1.15, -.3], [2.0, 1.6], .2, -10, 40, k); return CLIN; }; })],
  // "um falcão-peregrino resgatado de cima de um prédio": o falcão na luva, abre as asas (asa enfaixada)
  [F(0, 'um falcao*'), (a, b) => cena(a, b, { fov: 32 }, (c) => { const R = L.ruaClinica(c, { hora: 'dia' }); const g = ator(c, E.GUI, -1.5, -5.2, .3); const f = B.falcao(); c.add(f.g); const pen = penasAr(c, [-1.5, 1.4, -5.2, 2, 1.5, 2], { n: 20, cor: '#6A707A' });
    return (t, k, cm, u) => { pen(t); g.pose(soma({ shL: [85, 72], elL: 12 }, vivo(t, 1))); rosto(g, null, t, 'feliz', { look: [.3, .1] }); const m = PM(g, 'L'), hd = P(g, 0, .2, 0); const dx = m[0] - hd[0], dz = m[2] - hd[2], dl = Math.hypot(dx, dz) || 1; f.g.position.set(m[0] + dx / dl * .22, m[1] - .12, m[2] + dz / dl * .22); f.g.rotation.y = 1.2; f.pose(t, { abre: .5 + .5 * Math.sin(t * 2.2), bate: u > .8 });
      orbita(cm, [m[0], m[1] + .15, m[2]], 1.8, .05, -20, 50, k); return { ...CLIN, bloom: .25, bloomT: .85 }; }; })],
  // "o bicho que mergulha a quase quatrocentos quilômetros por hora": o mergulho no céu entre os prédios
  [F(0, 'o bicho que mergulha'), (a, b) => cena(a, b, { fov: 50 }, (c) => { const R = L.ruaClinica(c, { hora: 'dia' }); const f = B.falcao(); c.add(f.g); const pen = penasAr(c, [0, 6, 0, 6, 10, 6], { n: 30, cor: '#FFF' });
    return (t, k, cm, u) => { pen(t); const e = k * k; f.g.position.set(lerp(-2, 1.5, k), lerp(26, 1.2, e), lerp(6, 3, k)); f.g.rotation.set(1.3, .5, Math.sin(t * 6) * .1); f.pose(t, { abre: .05 });
      const p = f.g.position; move(cm, [p.x + 1.4, p.y + 2.4, p.z + 2.2], [p.x + 1.2, p.y + 1.6, p.z + 1.7], [p.x, p.y, p.z], [p.x, p.y, p.z], 0, { treme: .04 + k * .06, t }); return { ...CLIN, blur: 3, bloom: .2, bloomT: .88, exposure: .82 }; }; })],
  // "os pombos da praça onde ele almoça": no banco comendo, um pombo sobe na mão
  [F(0, 'os pombos'), (a, b) => cena(a, b, { fov: 38 }, (c) => { const Pr = L.praca(c); const g = ator(c, E.GUI, 0, -.6, 0); fixaSentado(g, 0, -.6, 0, .48); const ps = [0, 1, 2, 3, 4].map((i) => { const p = B.pombo(); p.g.position.set(-1 + i * .5, 0, .4 + (i % 2) * .4); p.g.rotation.y = PI + i; c.add(p.g); return p; });
    const um = B.pombo(); c.add(um.g); const pen = poeira(c, [0, 1.5, 0, 6, 2, 4], { n: 50, cor: '#FFF6C8' });
    return (t, k, cm, u) => { pen(t); ps.forEach((p, i) => { p.g.position.x += Math.sin(t * 2 + i) * .002; p.pose(t + i, { bob: 1, bica: Math.max(0, Math.sin(t * 6 + i)) * .4 }); });
      g.pose(soma({ ...SENT, shR: [55, 10], elR: 40 }, vivoS(t, 1))); rosto(g, null, t, 'feliz', { look: [.2, -.3] }); const m = PM(g, 'R'); const pou = clamp((u - .4) / .6); um.g.position.set(lerp(m[0] + .8, m[0], pou), lerp(m[1] + .6, m[1] + .03, pou), lerp(m[2] + .5, m[2], pou));
      um.pose(t, pou < 1 ? { voando: true } : { bob: 1 }); orbita(cm, [0, .8, -.3], 2.6, .5, -25, 25, k); return { ...TARDE, sat: 1.2 }; }; })],
  // "e um gambá que, na hora do exame, caiu duro em cima da mesa": o gambá cai de lado
  [F(0, 'e um gamba'), (a, b) => cena(a, b, { fov: 32 }, (c) => { const S = L.salaExame(c); const gb = B.gamba(); gb.g.position.set(0, S.tampo, 0); gb.g.rotation.y = .4; c.add(gb.g); const g = ator(c, E.GUI, .1, .65, PI); const v = ator(c, E.VET, -.55, -.5, .4); const tc = F(0, 'caiu duro');
    return (t, k, cm, u) => { if (t < tc) gb.pose(t, {}); else gb.morto(t, (t - tc) * 3, {}); g.pose(soma(t < tc ? segura : G.assustado, vivo(t, 1))); rosto(g, null, t, t < tc ? 'neutro' : 'surpreso'); v.pose(vivo(t, 2)); rosto(v, null, t, t < tc ? 'neutro' : 'surpreso');
      orbita(cm, [0, 1.0, 0], [2.0, 1.4], .4, 120, 170, k); return CLIN; }; })],
  // "de boca aberta e língua pra fora": close no gambá "morto"
  [F(0, 'de boca aberta'), (a, b) => cena(a, b, { fov: 24 }, (c) => { const S = L.salaExame(c); const gb = B.gamba(); gb.g.position.set(0, S.tampo, 0); gb.g.rotation.y = .4; c.add(gb.g);
    gb.morto(0, 1, {}); c.updateMatrixWorld(true); const hp = new THREE.Vector3(), fw = new THREE.Vector3(); gb.cab.getWorldPosition(hp); gb.cab.getWorldDirection(fw); fw.y = 0; fw.normalize(); const sd = [-fw.z, 0, fw.x];
    const cp = (d, sx, up) => [hp.x + fw.x * d + sd[0] * sx, hp.y + up, hp.z + fw.z * d + sd[2] * sx];
    return (t, k, cm) => { gb.morto(t, 1, {}); move(cm, cp(.62, .22, .16), cp(.42, .08, .1), [hp.x, hp.y + .035, hp.z], [hp.x, hp.y + .03, hp.z], k); return CLIN; }; })],
  // VET: "Tá vivo, gente, é tanatose...": ela cutuca o gambá, que abre um olho
  [T(1, 0) - .05, (a, b) => cena(a, b, { fov: 34 }, (c) => { const S = L.salaExame(c); const gb = B.gamba(); gb.g.position.set(0, S.tampo, 0); gb.g.rotation.y = .4; c.add(gb.g); const v = ator(c, E.VET, -.55, -.45, .5); const g = ator(c, E.GUI, .7, .45, PI + .6);
    return (t, k, cm, u) => { const cut = Math.max(0, Math.sin(u * 5)) * (u < 2 ? 1 : 0); gb.morto(t, 1, { espia: u > 2.2 }); fala(v, 've', t, 'feliz', { shR: [55 + cut * 12, 6], elR: 25, lean: 10 }, 1.3); rosto(v, 've', t, 'feliz');
      g.pose(soma(G.maosCabeca, vivo(t, 1, 1.3))); rosto(g, null, t, 'surpreso'); if (u < (b - a) / 2) move(cm, P(v, -.5, .45, 1.3), P(v, -.35, .4, 1.0), P(v, 0, .12, 0), P(v, 0, .12, 0), k * 2); else move(cm, [.5, 1.1, .45], [.35, 1.05, .35], [0, .95, 0], [0, .95, 0], k * 2 - 1);
      return CLIN; }; })],
], F(2, 'quatro da manha'));

// ------------------------------------------------------------------ AUXILIARES DESTE BLOCO
function acenoP(t) { return { shL: [140, 30], elL: 30 + Math.sin(t * 7) * 15 }; }
const SENT = { hipL: [88, 6], hipR: [88, 6], knL: 88, knR: 88 };
/** Senta o ator num assento de altura h (o quadril fica em cima). */
function fixaSentado(k, x, z, ry, h) { const e = k.root.scale.x || 1; k.place(x, z, h - .28 * e, ry); if (k.sombra) k.sombra.visible = false; k.noChao = true; }
/** Fundo branco de "imaginação" com luz suave. */
function imagina(c) { c.add(new THREE.HemisphereLight('#FFFFFF', '#C8CCE0', 1.4)); const l = new THREE.DirectionalLight('#FFF', 1.4); l.position.set(2, 5, 3); l.castShadow = true; c.add(l);
  const m = new THREE.Mesh(new THREE.CircleGeometry(6, 40), new THREE.MeshToonMaterial({ color: '#E8ECF8' })); m.rotation.x = -PI / 2; m.receiveShadow = true; c.add(m); }
function correr(t) { return { ...andar(t * 1.6, 2.6), lean: 10 }; }

export const A = [...GANCHO, ...ORIGEM, ...BICHOS];
