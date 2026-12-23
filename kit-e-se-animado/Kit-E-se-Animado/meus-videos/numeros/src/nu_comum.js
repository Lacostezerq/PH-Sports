// Base comum do vídeo "E se você pudesse ver quantos dias cada pessoa ainda tem de vida?".
// Reaproveita as ferramentas do kit e define: paletas por lugar, o NÚMERO de placar em cima das cabeças (com o giro de placar),
// o número que só aparece no REFLEXO e o espelho escuro (vidro do ônibus, vitrine, janela da van, chapa do tanque).
import * as THREE from 'three';
export * from './mv_comum.js';
import { espelho as espelhoTC } from './tc_comum.js';
import { clamp, cena as cenaBase, ator as atorBase } from './mv_comum.js';
import { numerosFalados } from './nu_falados.js';
import PALAVRAS from '../assets/audio/transcript_final.json';

// ---------------------------------------------------------------- paletas (Parte C do roteiro)
export const ONIBUS = { tint: '#FFF4E4', sat: 1.45, vig: .35, bloom: .45, bloomT: .78, exposure: 1.06 };      // dourado do sol + azul-petróleo
export const SE = { tint: '#FFF0C8', sat: 1.35, vig: .3, bloom: .4, bloomT: .8, exposure: 1.04 };           // Praça da Sé: amarelo quente, céu azul
export const ESTRADA = { tint: '#F4FAFF', sat: 1.3, vig: .25, bloom: .45, bloomT: .78, exposure: 1.06 };     // estrada: azul-céu estourado
export const DELEG = { tint: '#E4FFD8', sat: 1.15, vig: .55, bloom: .35, bloomT: .82, exposure: .97 };       // delegacia: verde fluorescente
export const ALPHA = { tint: '#E8F4FF', sat: 1.25, vig: .4, bloom: .5, bloomT: .74, exposure: 1.02 };        // vidro espelhado prata/gelo
export const POR_SOL = { tint: '#FFD4B0', sat: 1.45, vig: .35, bloom: .6, bloomT: .7, exposure: 1.05 };      // perseguição no fim de tarde
export const NOITE_SP = { tint: '#C8D4FF', sat: 1.5, vig: .6, bloom: .8, bloomT: .6, exposure: 1.05 };       // noite: azul profundo + neon
export const VAN = { tint: '#B8C8FF', sat: 1.4, vig: .7, bloom: .7, bloomT: .62, exposure: 1.0 };            // dentro da van: luz azul do painel
export const COMPLEXO = { tint: '#FFF6E8', sat: 1.35, vig: .3, bloom: .4, bloomT: .82, exposure: 1.03 };     // complexo de dia
export const COMPLEXO_N = { tint: '#D8E4FF', sat: 1.35, vig: .5, bloom: .75, bloomT: .62, exposure: 1.02 };  // complexo de noite (holofotes)
export const ULTIMO = { tint: '#E8D0FF', sat: 1.3, vig: .55, bloom: .55, bloomT: .7, exposure: .98 };        // último dia: céu roxo de tempestade
export const PARANA = { tint: '#D8E4F0', sat: 1.1, vig: .55, bloom: .7, bloomT: .62, exposure: 1.0 };        // neblina cinza-azulada
export const HOSP = { tint: '#F0FFF8', sat: 1.12, vig: .3, bloom: .45, bloomT: .78, exposure: 1.05 };        // hospital: branco e verde-menta
export const MAPA = { tint: '#D8F0FF', sat: 1.35, vig: .55, bloom: .9, bloomT: .55, exposure: 1.0 };         // Sala do Mapa: azul-marinho + ciano
export const DELEG_ESC = { tint: '#DCE8FF', sat: 1.2, vig: .6, bloom: .5, bloomT: .72, exposure: .98 };

// ---------------------------------------------------------------- número de placar
/** 11040 → "11.040" (ponto de milhar). Texto passa direto. */
export const fmt = (v) => (typeof v === 'number' ? Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') : String(v));
const H = 160;
/** Desenha o placar no canvas: painel escuro, dígitos de LED com brilho. cor: '#FF2A2A' (vermelho) | verde. txt já formatado. */
export function desenhaPlacar(x, W, txt, cor = '#FF2A2A', luz = 1, painel = true, flip = false) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); if (flip) x.setTransform(-1, 0, 0, 1, W, 0);
  if (painel) { x.fillStyle = 'rgba(14,4,6,.72)'; const r = 26; x.beginPath(); x.roundRect(6, 10, W - 12, H - 20, r); x.fill(); x.strokeStyle = 'rgba(255,60,50,.35)'; x.lineWidth = 4; x.stroke(); }
  x.font = "800 104px 'IBM Plex Mono', monospace"; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = cor; x.shadowBlur = 34 * luz; x.globalAlpha = .35 + .65 * luz; x.fillStyle = cor; x.fillText(txt, W / 2, H / 2 + 6);
  x.shadowBlur = 0; x.globalAlpha = 1; x.fillStyle = 'rgba(255,255,255,' + (.28 * luz) + ')'; x.fillText(txt, W / 2, H / 2 + 6);
  // grade de LED por cima
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,.28)'; for (let yy = 22; yy < H - 18; yy += 9) x.fillRect(10, yy, W - 20, 2.5); x.globalCompositeOperation = 'source-over';
}
const larg = (txt) => Math.max(160, 40 + txt.length * 66);
const CACHE = new Map();
/** Textura do placar parado (compartilhada entre todos que mostram o mesmo número). */
function texParada(txt, cor, flip = false) { const k = txt + '|' + cor + (flip ? '|f' : ''); if (CACHE.has(k)) return CACHE.get(k); const W = larg(txt); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; desenhaPlacar(cv.getContext('2d'), W, txt, cor, 1, true, flip);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const r = { t, W }; CACHE.set(k, r); return r; }

/** Valor de um programa de chaves [[t, v], ...] no instante t: { v, ant (valor anterior), tc (instante da troca) }. */
export function valorEm(K, t) { let i = 0; while (i + 1 < K.length && t >= K[i + 1][0]) i++; return { v: K[i][1], ant: i ? K[i - 1][1] : null, tc: i ? K[i][0] : -99 }; }

/** Número de placar em cima de uma pessoa (ou num ponto fixo).
 *  K: [[t, valor], ...] (o valor muda girando como placar). o.h altura do painel em metros (.15), o.dy acima da cabeça, o.giro duração do giro,
 *  o.alvo(): ponto [x,y,z] em vez da cabeça, o.so (reflexo): veja reflexoNumero. Devolve { s (sprite), upd(t), vis }. */
const RC = new THREE.Raycaster(); const _h = new THREE.Vector3(), _d = new THREE.Vector3();
function solidos(sc) { if (sc.userData._sol) return sc.userData._sol; const L = []; sc.traverse((n) => { if (!n.isMesh || n.isReflector) return; let p = n; while (p) { if (p.userData && p.userData.ator) return; p = p.parent; }
  const m = Array.isArray(n.material) ? n.material[0] : n.material; if (!m || m.transparent || m.opacity < 1 || m.isShaderMaterial || n.userData.semOclusao) return; L.push(n); }); return (sc.userData._sol = L); }
const vivoNa = (n) => { while (n) { if (!n.visible) return false; n = n.parent; } return true; };
/** O número de k (em P) está atrás da cabeça de outra pessoa mais perto da câmera? Cabeça é opaca: o número dela não pode aparecer por cima de outro rosto. */
const _rd = new THREE.Vector3(), _hc = new THREE.Vector3(), _hp = new THREE.Vector3();
function atrasDeCabeca(sc, cam, k, P) { _rd.subVectors(P, cam.position); const dist = _rd.length(); if (dist < .3) return false; _rd.multiplyScalar(1 / dist);
  for (const o of ATORES) { if (o === k || !vivoNaCena(o, sc)) continue; o.headG.getWorldPosition(_hp); _hc.subVectors(_hp, cam.position); const along = _hc.dot(_rd); if (along <= .1 || along >= dist - .1) continue;
    if (_hc.lengthSq() - along * along > 1.0) continue; centroCab(o, _hc); _hc.sub(cam.position); const al = _hc.dot(_rd); if (al <= .1 || al >= dist - .1) continue;
    const r = raioCab(o); if (_hc.lengthSq() - al * al < r * r * .95) return true; }
  return false; }
/** A cabeça de k está escondida da câmera por algum objeto sólido? */
export function ocluido(sc, cam, k) { k.headG.getWorldPosition(_h); _h.y += .18 * (k.root.scale.y || 1); _d.subVectors(_h, cam.position); const dist = _d.length(); if (dist < .3) return false;
  RC.set(cam.position, _d.multiplyScalar(1 / dist)); RC.near = .05; RC.far = dist - .2; const hs = RC.intersectObjects(solidos(sc), false); for (const h of hs) if (vivoNa(h.object)) return true; return false; }
export function numero(c, k, K, o = {}) {
  const mat = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false }); const s = new THREE.Sprite(mat); s.renderOrder = 20; c.add(s);
  const cv = document.createElement('canvas'); cv.height = H; let tx = null; const dur = o.giro ?? .9, hh = o.h ?? .24; if (k) k._num = true; const v3 = new THREE.Vector3();
  let ult = ''; const N = { s, vis: true, K, op0: 1, k, espelha: !!o.espelha, focoK: 0 }; mat.depthTest = false; NUMS.push(N);
  // Por cima de tudo, mas some se a cabeça da pessoa estiver escondida atrás de algo sólido (parede, lataria). Nos espelhos, só o número do Guilherme (espelha).
  s.onBeforeRender = (r, sc, cam) => { let op = N.op0; if (k && !k.root.visible) op = 0;
    if (cam.userData.reflexo ? !o.espelha : !!o.espelha) op = 0;
    if (op > 0 && k && !cam.userData.reflexo && (ocluido(sc, cam, k) || atrasDeCabeca(sc, cam, k, s.position))) op = 0; mat.opacity = op;
    // perto da câmera o número não pode tomar a tela: no máximo ~7% da altura do quadro
    if (!o.alvo) { const d = s.position.distanceTo(cam.position), fov = (cam.fov || 45) * Math.PI / 180, lim = .075 * 2 * d * Math.tan(fov / 2) * (1 + 1.3 * N.focoK), pul = 1 + N.focoK * (.22 + .06 * Math.sin(performance.now() * 0 + (N.tF || 0) * 14)), h2 = Math.min(hh * (1 + .5 * N.focoK), lim) * pul; s.scale.set(h2 * N.ar, h2, 1); s.updateMatrixWorld(); } };
  N.upd = (t) => {
    const { v, ant, tc } = valorEm(N.K, t); const txt = fmt(v); const du = t - tc; let cor = '#FF2A2A', luz = 1, chave;
    if (v === 0 || v === '0') { const b = (t * 1.1) % 1; luz = .45 + .55 * Math.max(Math.exp(-b * 9), .6 * Math.exp(-Math.max(0, b - .22) * 9) * (b > .22 ? 1 : 0)); cor = '#E0101A'; }
    const sobe = typeof v === 'number' && typeof ant === 'number' && v > ant;
    if (du >= 0 && du < dur) { // girando
      const n = txt.length; let out = ''; for (let i = 0; i < n; i++) { const fim = dur * (.35 + .65 * (i + 1) / n); const ch = txt[i]; out += (du >= fim || ch === '.') ? ch : String(Math.floor(du * 34 + i * 7 + (typeof ant === 'number' ? ant : 0)) % 10); }
      chave = 'g' + out; if (chave !== ult) { cv.width = larg(txt); desenhaPlacar(cv.getContext('2d'), cv.width, out, sobe ? '#4AFF6A' : cor, 1, true, !!o.espelha); if (!tx) { tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; } tx.needsUpdate = true; mat.map = tx; mat.needsUpdate = true; ult = chave; }
    } else {
      const verde = sobe && du >= 0 && du < dur + .5; const c2 = verde ? '#4AFF6A' : cor; chave = 'p' + txt + c2; if (chave !== ult) { const r = texParada(txt, c2, !!o.espelha); mat.map = r.t; mat.needsUpdate = true; cv.width = r.W; ult = chave; }
    }
    N.op0 = (txt.trim() === '' ? 0 : 1) * (o.op ?? 1) * (v === 0 || v === '0' ? luz : 1); mat.opacity = N.op0; mat.color.setScalar(v === 0 || v === '0' ? .6 + .4 * luz : 1);
    const W = cv.width || 160; N.ar = W / H; s.scale.set(hh * W / H, hh, 1);
    if (o.alvo) s.position.set(...o.alvo(t)); else if (k) { k.headG.updateWorldMatrix(true, false); k.headG.getWorldPosition(v3); const e = k.root.scale.y || 1; const dC = k.capacete && k.capacete.visible && k.capacete.parent === k.headG ? .95 : .62; s.position.set(v3.x, v3.y + (o.dy ?? dC) * e, v3.z); }
    s.visible = N.vis && (k ? k.root.visible !== false : true);
  };
  return N;
}
/** Vários números de uma vez (multidão): lista de atores e programa por ator (função i → K). Devolve upd(t). */
export function numeros(c, atores, Kf, o = {}) { const L = atores.map((k, i) => numero(c, k, Kf(i, k), typeof o === 'function' ? o(i) : o)); const f = (t) => L.forEach((n) => n.upd(t)); f.L = L; return f; }

// ---------------------------------------------------------------- reflexos (o número do Guilherme só existe no reflexo)
/** Espelho / vidro escuro de verdade. o.cor tom (escuro = vitrine/janela). Devolve o grupo do kit (g.R = Reflector). */
export function vidro(w, h, o = {}) { const e = espelhoTC(w, h, { cor: o.cor || '#6A7484', moldura: o.moldura ?? false, res: o.res || 1024 }); if (e.R) e.R.camera.userData.reflexo = true; return e; }
/** Faz o número N aparecer SÓ dentro do espelho esp (fica invisível pra câmera normal). O sprite é espelhado pra ler certo no reflexo. */
export function soNoReflexo(esp, N, ...outros) { N.esp = esp; const R = esp.R; const orig = R.onBeforeRender.bind(R); N.s.visible = false; const L = [N, ...outros];
  R.camera.userData.reflexo = true; return N; }
/** Número do Guilherme pra usar com soNoReflexo (espelhado, um pouco maior). */
export const numeroReflexo = (c, k, K, o = {}) => numero(c, k, K, { h: .17, espelha: true, ...o });

// ---------------------------------------------------------------- tabelas do roteiro
/** Contador da cidade por dia. */
export const DIA = { seg1: 9, ter1: 8, qua1: 7, qui: 6, sex: 5, sab: 4, dom: 3, seg2: 2, ter2: 1, qua2: 0 };
/** Número aleatório "alto" fixo por pessoa (vida normal). */
export const alto = (i) => 6000 + ((i * 7919) % 23000);
export const lerpN = (a, b, u) => a + (b - a) * clamp(u);

/** Número padrão de quem não recebeu número próprio, pelo tempo do vídeo (contador da cidade). Os limites de cada dia são ajustados nos blocos. */
export const DIAS_CIDADE = [[0, null], [95.4, 9], [277.1, 8], [508.6, 7], [536.0, 6], [536.4, 5], [536.8, 4], [555.0, 3], [557.8, 2], [622.3, 0], [694.6, null]];
export function numeroPadrao(t, i) { let v = null; for (const [t0, n] of DIAS_CIDADE) if (t >= t0) v = n; return v === null ? alto(i) : v; }

/** Tira gente de dentro de objetos (lixeira, poste, banco, árvore, ponto): empurra cada pessoa pra fora da caixa do objeto mais perto.
 *  lista = atores já posicionados (pais quaisquer); raiz = onde procurar os objetos. Objetos grandes (prédio, rua) são ignorados. */
export function semColisao(lista, raiz, r = .32) {
  raiz.updateMatrixWorld(true); const caixas = []; const B = new THREE.Box3(), S = new THREE.Vector3();
  raiz.traverse((n) => { if (!n.isMesh || !n.visible) return; for (let p = n; p; p = p.parent) if (p.userData && p.userData.ator) return;
    const m = Array.isArray(n.material) ? n.material[0] : n.material; if (m && m.transparent && m.opacity < .5) return;
    B.setFromObject(n); B.getSize(S); if (S.x > 3.2 || S.z > 3.2 || S.y < .25 || B.min.y > 1.4 || B.max.y < .3) return; caixas.push(B.clone()); });
  const v = new THREE.Vector3();
  for (const k of lista) { for (let it = 0; it < 4; it++) { k.root.getWorldPosition(v); let mexeu = false;
      for (const b of caixas) { if (v.x < b.min.x - r || v.x > b.max.x + r || v.z < b.min.z - r || v.z > b.max.z + r) continue;
        const dx1 = (b.max.x + r) - v.x, dx2 = v.x - (b.min.x - r), dz1 = (b.max.z + r) - v.z, dz2 = v.z - (b.min.z - r); const mn = Math.min(dx1, dx2, dz1, dz2);
        if (mn === dx1) v.x += dx1; else if (mn === dx2) v.x -= dx2; else if (mn === dz1) v.z += dz1; else v.z -= dz2; mexeu = true; }
      if (!mexeu) break; const loc = k.root.parent.worldToLocal(v.clone()); k.root.position.x = loc.x; k.root.position.z = loc.z; k.root.updateMatrixWorld(true); } }
}


// ---------------------------------------------------------------- FOCO NO NÚMERO FALADO
// Quando o narrador fala um número que está na tela (em cima de alguém ou no reflexo), a câmera vira e aproxima até ele,
// e o número cresce e pulsa. Vale pra todas as cenas (o cena deste vídeo embrulha o do kit).
const NUMS = [];
const ATORES = [];
/** ator deste vídeo = ator do kit + registro (pra física das cabeças). */
export function ator(c, ...r) { const k = atorBase(c, ...r); ATORES.push(k); return k; }
export const FALADOS = numerosFalados(PALAVRAS).filter((x) => x.v !== 1);
const _P = new THREE.Vector3(), _Q = new THREE.Vector3(), _n = new THREE.Vector3(), _o = new THREE.Vector3(), _q = new THREE.Quaternion(), _q0 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _wq = new THREE.Quaternion();
const raiz = (x) => { while (x.parent) x = x.parent; return x; };
const env = (t, a, b) => { const sobe = clamp((t - a + .12) / .3), desce = clamp((b + .75 - t) / .45); const k = Math.min(sobe, desce); return k * k * (3 - 2 * k); };
function evento(t) { let m = null, mk = 0; for (const f of FALADOS) { if (t < f.a - .2) break; const b = Math.min(f.b, f.a + 2.2); const k = env(t, f.a, b); if (k > mk) { mk = k; m = f; } } return m ? [m, mk] : null; }
function alvoDe(N, P) { N.s.getWorldPosition(P); if (N.espelha && N.esp) { N.esp.updateMatrixWorld(true); N.esp.getWorldPosition(_o); N.esp.getWorldQuaternion(_wq); _n.set(0, 0, 1).applyQuaternion(_wq); const d = _Q.subVectors(P, _o).dot(_n); P.addScaledVector(_n, -2 * d); } return P; }
function focoNumero(c, t, cm) {
  for (const N of NUMS) N.focoK = 0;
  const ev = evento(t); if (!ev) return; const [f, e] = ev; if (e <= 0) return;
  const R = raiz(c); cm.updateMatrixWorld(true); let best = null, bs = 1e9;
  for (const N of NUMS) {
    if (!N.s.parent || raiz(N.s) !== R) continue; const { v } = valorEm(N.K, f.a + .05); if (typeof v !== 'number' || v !== f.v) continue;
    if (N.espelha) { if (!N.esp || !N.esp.R) continue; } else { if (!N.s.visible || N.op0 <= 0) continue; if (N.k && (!N.k.root.visible || ocluido(R, cm, N.k))) continue; }
    alvoDe(N, _P); _Q.copy(_P).project(cm); if (_Q.z > 1 || _Q.z < -1) continue; const sc = Math.hypot(_Q.x, _Q.y); if (sc > 1.25) continue;
    const dist = cm.position.distanceTo(_P); if (dist > 30 || dist < .6) continue; const pen = sc + (dist < 1.2 ? .4 : 0); if (pen < bs) { bs = pen; best = N; }
  }
  if (!best) return;
  best.focoK = e; best.tF = t; alvoDe(best, _P); if (typeof location !== "undefined" && location.search.includes("foco=1")) console.log("TELA FOCO " + f.a.toFixed(2) + " " + f.v);
  cm.userData.focoSalvo = { fov: cm.fov, q: cm.quaternion.clone() };
  _m.lookAt(cm.position, _P, cm.up); _q.setFromRotationMatrix(_m); if (cm.parent) { cm.parent.getWorldQuaternion(_q0); _q.premultiply(_q0.invert()); }
  cm.quaternion.slerp(_q, e * .85);
  const d = cm.position.distanceTo(_P), hNum = .24, quer = 2 * Math.atan(hNum / (.13 * 2 * d)) * 180 / Math.PI; const fovN = Math.max(cm.fov / 2.3, Math.min(cm.fov, quer));
  cm.fov = cm.fov + (fovN - cm.fov) * e; cm.updateProjectionMatrix(); cm.updateMatrixWorld(true);
}
/** Cena deste vídeo = cena do kit + foco automático no número falado. */
export function cena(a, b, o, build) {
  return cenaBase(a, b, o, (c, st) => { const U = build(c, st); return (t, k, cm, u) => {
    const sv = cm && cm.userData.focoSalvo; if (sv) { cm.fov = sv.fov; cm.quaternion.copy(sv.q); cm.updateProjectionMatrix(); cm.userData.focoSalvo = null; }
    desfazCabecas(ATORES); const r = U(t, k, cm, u); if (!(o && o.semFisica)) separaCabecas(raiz(c)); if (cm && !(o && o.semFoco)) focoNumero(c, t, cm); return r; }; });
}

// ---------------------------------------------------------------- FÍSICA DAS CABEÇAS (todas as cenas)
// Duas cabeças nunca se atravessam: se encostarem, cada pessoa inclina o tronco pro seu lado só o necessário.
const _hA = new THREE.Vector3(), _hB = new THREE.Vector3(), _bxH = new THREE.Box3(), _sH = new THREE.Vector3(), _tp = new THREE.Vector3(), _c2 = new THREE.Vector3();
function raioCab(k) { if (k._rCab == null) { const s0 = k.root.scale.x || 1; k.root.updateMatrixWorld(true); _bxH.setFromObject(k.head); _bxH.getSize(_sH); k._rCab = Math.max(_sH.x, _sH.z) / 2 / s0; } return k._rCab * (k.root.scale.x || 1); }
function centroCab(k, out) { k.headG.updateWorldMatrix(true, true); _bxH.setFromObject(k.head); return _bxH.getCenter(out); }
function desfazCabecas(lista) { for (const k of lista) if (k._tiltFix) { k.torsoG.rotation.z -= k._tiltFix; k._tiltFix = 0; } }
function vivoNaCena(k, R) { let n = k.root; if (!n.visible) return false; while (n.parent) { n = n.parent; if (!n.visible) return false; } return n === R; }
function separaCabecas(R) {
  const L = ATORES.filter((k) => vivoNaCena(k, R)); if (L.length < 2) return;
  const C = L.map((k) => { k.headG.updateWorldMatrix(true, false); return k.headG.getWorldPosition(new THREE.Vector3()); });
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    if (C[i].distanceToSquared(C[j]) > 1.0) continue; const A = L[i], B = L[j];
    for (let it = 0; it < 3; it++) {
      centroCab(A, _hA); centroCab(B, _hB); const rA = raioCab(A), rB = raioCab(B); const d = Math.hypot(_hA.x - _hB.x, _hA.z - _hB.z), dy = Math.abs(_hA.y - _hB.y);
      const falta = rA + rB + .02 - d; if (falta <= 0 || dy > (rA + rB) * .9) break;
      for (const [k, c, o] of [[A, _hA, _hB], [B, _hB, _hA]]) { const base = k.torsoG.rotation.z; k.torsoG.getWorldPosition(_tp); const h = Math.max(.25, c.distanceTo(_tp));
        k.torsoG.rotation.z = base + .05; centroCab(k, _c2); const sg = Math.hypot(_c2.x - o.x, _c2.z - o.z) > Math.hypot(c.x - o.x, c.z - o.z) ? 1 : -1;
        const nv = clamp(base + sg * (falta / 2 + .005) / h, base - .45, base + .45); k._tiltFix = (k._tiltFix || 0) + (nv - base); k.torsoG.rotation.z = nv; }
    }
  }
}
