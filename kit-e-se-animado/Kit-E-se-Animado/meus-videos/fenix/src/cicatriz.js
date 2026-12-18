// Cicatriz fina cortando a sobrancelha esquerda (Guilherme e Elias) e o brilho que passa por ela.
import * as THREE from 'three';
const FACE = { phi0: Math.PI / 2 - 1.0, phiL: 2.0, th0: .62, thL: 1.55, W: 1024, H: 512 };
const fx = (dphi) => FACE.W / 2 + dphi / FACE.phiL * FACE.W;
const fy = (th) => (th - FACE.th0) / FACE.thL * FACE.H;
// lado esquerdo do personagem = lado direito da tela (+)
let P0 = [.25, 1.07], P1 = [.355, 1.31];
const PINTA = [[.29, 1.7], [.33, 1.72]];
function desenha(x, pele, pinta) {
  if (pinta) { x.save(); x.fillStyle = '#4A2A1E'; x.beginPath(); x.ellipse(fx(.31), fy(1.71), 9, 8, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,220,200,.35)'; x.beginPath(); x.arc(fx(.31) - 3, fy(1.71) - 3, 2.5, 0, 7); x.fill(); x.restore(); return; }
  x.save(); x.lineCap = 'round';
  x.strokeStyle = pele; x.lineWidth = 20; x.beginPath(); x.moveTo(fx(P0[0] + .03), fy(P0[1] + .07)); x.lineTo(fx(P1[0] - .03), fy(P1[1] - .07)); x.stroke(); // falha na sobrancelha
  x.strokeStyle = 'rgba(160,70,66,.95)'; x.lineWidth = 8; x.beginPath(); x.moveTo(fx(P0[0]), fy(P0[1])); x.lineTo(fx(P1[0]), fy(P1[1])); x.stroke();
  x.strokeStyle = 'rgba(255,214,200,.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(fx(P0[0]) + 3, fy(P0[1]) - 1); x.lineTo(fx(P1[0]) + 2, fy(P1[1]) - 1); x.stroke();
  x.restore();
}
let SPR = null;
function brilhoTex() { if (SPR) return SPR; const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  const v = x.createLinearGradient(0, 0, 0, 64); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(.5, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 64); x.globalCompositeOperation = 'destination-in'; x.fillStyle = v; x.fillRect(0, 0, 256, 64); SPR = new THREE.CanvasTexture(cv); return SPR; }
let STAR = null;
function estrelaTex() { if (STAR) return STAR; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); const r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.2, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128);
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(64, 0); x.lineTo(70, 58); x.lineTo(128, 64); x.lineTo(70, 70); x.lineTo(64, 128); x.lineTo(58, 70); x.lineTo(0, 64); x.lineTo(58, 58); x.fill(); STAR = new THREE.CanvasTexture(cv); return STAR; }
/** Ponto da cabeça (no espaço da malha do rosto) para um ângulo do rosto. */
function ponto(R, dphi, th, s = 1.012) { const phi = Math.PI / 2 + dphi; return new THREE.Vector3(-R * Math.cos(phi) * Math.sin(th) * s, R * Math.cos(th) * s, R * Math.sin(phi) * Math.sin(th) * s); }

/** Coloca a cicatriz no personagem e devolve k.brilho(k01, cor) para fazer o brilho passar por ela. */
export function aplicaCicatriz(k, pele, pinta = false) {
  const [Q0, Q1] = pinta ? PINTA : [[.25, 1.07], [.355, 1.31]]; P0 = Q0; P1 = Q1;
  let mesh = null; k.root.traverse((n) => { const g = n.geometry; if (!mesh && n.isMesh && g && g.type === 'SphereGeometry' && Math.abs(g.parameters.phiLength - FACE.phiL) < 1e-3 && n.material && n.material.map && n.material.map.image && n.material.map.image.getContext) mesh = n; });
  if (!mesh) return k;
  const tex = mesh.material.map, ctx = tex.image.getContext('2d'); const orig = k.face.bind(k); let ver = -1;
  k.face = (s) => { const r = orig(s); if (tex.version !== ver) { desenha(ctx, pele, pinta); tex.needsUpdate = true; ver = tex.version + 1; } return r; };
  const R = mesh.geometry.parameters.radius;
  const a = ponto(R, P0[0], P0[1]), b = ponto(R, P1[0], P1[1]); const mid = a.clone().add(b).multiplyScalar(.5); const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(len * 1.6, len * .5), new THREE.MeshBasicMaterial({ map: brilhoTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: '#FFF4D0' }));
  m.position.copy(mid); m.lookAt(mid.clone().multiplyScalar(2)); m.rotateZ(Math.atan2(b.y - a.y, -(b.x - a.x)) * -1); m.visible = false; mesh.add(m);
  const st = new THREE.Sprite(new THREE.SpriteMaterial({ map: estrelaTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, color: '#FFF4D0' }));
  st.visible = false; mesh.add(st); st.renderOrder = 9;
  /** k01: 0..1 progresso do brilho (fora disso, apagado). */
  k.brilho = (k01, cor = '#FFF4D0', forte = 1) => { const on = k01 > 0 && k01 < 1; m.visible = st.visible = on; if (!on) return;
    const s = Math.sin(Math.PI * k01); m.material.opacity = s * forte; m.material.color.set(cor); m.scale.setScalar(.8 + s * .6);
    st.position.copy(a.clone().lerp(b, k01)).multiplyScalar(1.03); st.material.color.set(cor); st.material.opacity = s * forte; st.scale.setScalar(len * (.7 + 1.0 * s) * forte); st.material.rotation = k01 * 2; };
  return k;
}
