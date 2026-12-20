// Atalhos das cenas de "E se você trocasse de corpo todo dia?".
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
export * from './vt_comum.js';
import { clamp, smooth, lerp, cam, ator, rosto } from './vt_comum.js';
import { sprite } from './efeitos.js';
import { rb, bx, toon } from './motor/toon.js';

/** Cor de cada dia (grade). */
export const D1 = { tint: '#FFDDB0', sat: 1.18, bloom: .45, bloomT: .78 };          // Valdir: laranja do sol
export const D1N = { tint: '#B8C4F0', exposure: .8, vig: .7, sat: .8 };               // noite (antes da troca)
export const D2 = { tint: '#FFDDE6', sat: 1.12, bloom: .4, bloomT: .8 };             // Bia: rosa
export const D2V = { tint: '#FFD0D0', sat: 1.2, bloom: .5, bloomT: .75 };            // hemocentro vermelho
export const D3 = { tint: '#C4D2EC', sat: .72, vig: .65, exposure: .95 };            // Rafa: cinza azul frio
export const D4 = { tint: '#FFEDB8', sat: 1.1, bloom: .15, bloomT: .9, exposure: .92 };             // Sônia: amarelo quente
export const D5 = { tint: '#D4F0D8', sat: .82, vig: .62, exposure: .96 };            // Helena: verde hospital
export const D6 = { tint: '#EAF2FF', sat: .55, vig: .5, exposure: 1.04, bloom: .45, bloomT: .78 }; // Ana: branco frio
export const D7 = { tint: '#FFE6B4', sat: 1.12, bloom: .45, bloomT: .78 }; // dia 7: dourado
export const MEMO = { bloom: .7, bloomT: .55, exposure: 1.1, sat: .5, vig: .35, tint: '#EEF4FF' }; // flash de memória
export const ESCURO = { vig: .8, exposure: .85, sat: .8 };

/** Tempo do vídeo em que o reflexo "alma" deve aparecer (2 quadros a 30 fps). */
export const ALMA_D = 2 / 30 + .001;
export const almaOn = (t, t0) => t >= t0 && t < t0 + ALMA_D;

/** ESPELHO DE VERDADE (reflete a cena). o.cor: tom do vidro (escuro p/ tela preta, micro-ondas, janela de noite).
 *  esp.alma(on, dono, gui): durante a renderização do reflexo troca o dono pelo Guilherme (com brilho azul). */
export function espelho(w, h, o = {}) {
  const g = new THREE.Group();
  const R = new Reflector(new THREE.PlaneGeometry(w, h), { clipBias: .003, textureWidth: o.res || 1024, textureHeight: Math.round((o.res || 1024) * h / w), color: new THREE.Color(o.cor || '#C8CCD0') });
  g.add(R);
  if (o.moldura !== false) { const f = o.moldura || '#E8E4DC', e = .03; for (const [x, y, ww, hh] of [[0, h / 2 + e / 2, w + 2 * e, e], [0, -h / 2 - e / 2, w + 2 * e, e], [-w / 2 - e / 2, 0, e, h], [w / 2 + e / 2, 0, e, h]]) g.add(rb(ww, hh, .03, f, x, y, -.005, { out: .004 })); }
  const corBase = R.material.uniforms.color.value.clone(); const azul = new THREE.Color('#9CD8FF');
  let par = null; const orig = R.onBeforeRender.bind(R);
  R.onBeforeRender = (r, s, c) => { if (!par) return orig(r, s, c);
    const [dono, gui, brilho] = par; const v1 = dono.root.visible, v2 = gui.root.visible; dono.root.visible = false; gui.root.visible = true; if (brilho) brilho.visible = true;
    R.material.uniforms.color.value.copy(corBase).lerp(azul, .55); orig(r, s, c); dono.root.visible = v1; gui.root.visible = v2; if (brilho) brilho.visible = false; R.material.uniforms.color.value.copy(corBase); };
  g.alma = (on, dono, gui, brilho) => { par = on ? [dono, gui, brilho] : null; };
  g.R = R; return g;
}
/** Guilherme "alma": o ator escondido que só aparece dentro do reflexo. Copia o lugar e a pose do dono a cada quadro.
 *  Devolve { k, brilho, segue(dono) }. */
export function almaGui(c, def) {
  const k = ator(c, def, 0, 0, 0); k.root.visible = false; k.noChao = true; if (k.sombra) k.sombra.visible = false;
  const brilho = sprite('#8ACCFF', 1.1, .75); brilho.visible = false; c.add(brilho);
  return { k, brilho, segue(d, t) { k.root.position.copy(d.root.position); k.root.rotation.copy(d.root.rotation); k.root.scale.setScalar(1); k.pose(d._pose || {}); rosto(k, null, t || 0, 'surpreso', { look: [0, 0] });
    k.headG.updateMatrixWorld(true); const p = k.headG.localToWorld(new THREE.Vector3(0, .35, 0)); brilho.position.copy(p); } };
}
/** Guarda a última pose aplicada (para a alma copiar). */
export function lembraPose(k) { const p0 = k.pose.bind(k); k.pose = (P) => { k._pose = P; return p0(P); }; return k; }

/** Peça de dominó (branca, pontos pretos). a, b = pontos das metades. Origem no centro, em pé (eixo y), face para +z. */
export function domino(s = 1, a = 6, b = 6, cor = '#F6F4EE') {
  const g = new THREE.Group(); const W = .05 * s, H = .1 * s, D = .015 * s;
  g.add(rb(W, H, D, cor, 0, 0, 0, { out: .0025 * s, r: .006 * s })); g.add(bx(W * .8, .0018 * s, D * 1.05, '#2A2A30', 0, 0, 0));
  const P = { 0: [], 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 4: [[-1, 1], [1, 1], [-1, -1], [1, -1]], 5: [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]], 6: [[-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]] };
  const m = new THREE.MeshBasicMaterial({ color: '#1E1E24' }); const geo = new THREE.CircleGeometry(.0045 * s, 10);
  for (const [n, cy] of [[a, H / 4], [b, -H / 4]]) for (const [px, py] of P[n]) for (const sz of [1, -1]) { const d = new THREE.Mesh(geo, m); d.position.set(px * W * .26, cy + py * H * .13, sz * (D / 2 + .0006 * s)); if (sz < 0) d.rotation.y = Math.PI; g.add(d); }
  return g;
}

/** Pose com o personagem "deitado de lado" (dorme encolhido): rotação z de 90°. */
export function deLado(k, x, y, z, ry = 0) { k.root.rotation.order = 'YXZ'; k.root.rotation.set(0, ry, Math.PI / 2); k.root.position.set(x, y, z); if (k.sombra) k.sombra.visible = false; k.noChao = true; return k; }

/** "Squash" exagerado do susto na cabeça (k 0..1 → estica e volta). */
export const squash = (k, t, t0, f = 1) => { const u = clamp((t - t0) / .45); const s = u > 0 && u < 1 ? Math.sin(u * Math.PI * 2) * Math.exp(-u * 3) * .18 * f : 0; k.headG.scale.set(1 - s * .6, 1 + s, 1 - s * .6); };
/** Respiração visível no peito. */
export const respira = (t, f = 1, hz = .3) => ({ bob: Math.sin(t * hz * 6.28) * .006 * f, lean: Math.sin(t * hz * 6.28) * 1.2 * f });

/** Esconde quem estiver colado na câmera (corpo a menos de d metros), menos os da lista "fica". */
export function tiraDaFrente(c, cm, fica = [], d = 1.1) { const v = new THREE.Vector3(); c.traverse((n) => { const k = n.userData && n.userData.ator; if (!k || fica.includes(k)) return; k.torsoG.getWorldPosition(v); if (v.distanceTo(cm.position) < d) k.root.visible = false; }); }
