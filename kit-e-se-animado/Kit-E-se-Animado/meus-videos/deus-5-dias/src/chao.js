// Contato com o chão: depois que cada cena posa os personagens, quem estiver com pé, joelho ou perna
// enfiado no chão, colchão, tapete ou móvel sobe só o necessário para encostar na superfície.
// Não mexe em quem está deitado (rotação de corpo inteiro) nem em quem tem k.noChao = true.
import * as THREE from 'three';

const rc = new THREE.Raycaster(); const baixo = new THREE.Vector3(0, -1, 0); const caixa = new THREE.Box3(); const tmp = new THREE.Box3();
const visivel = (o) => { for (let n = o; n; n = n.parent) if (!n.visible) return false; return true; };

function preparar(c) {
  const at = []; c.traverse((n) => { const k = n.userData && n.userData.ator; if (k) at.push(k); });
  const dentro = new Set(); at.forEach((k) => k.root.traverse((m) => dentro.add(m)));
  c.updateMatrixWorld(true); const piso = [];
  c.traverse((m) => { if (!m.isMesh || m.isSprite || dentro.has(m)) return; const mt = m.material; if (mt && !Array.isArray(mt) && mt.transparent && (mt.depthWrite === false || mt.opacity < .9)) return;
    tmp.setFromObject(m); if (tmp.isEmpty() || tmp.min.y > 1.3) return; piso.push(m); });
  return { at, piso };
}

/** Ponto mais baixo (vértice) da perna, no mundo. */
const v = new THREE.Vector3();
function maisBaixo(k, perna) { let best = null; perna.traverse((m) => { if (!m.isMesh || !m.visible || m === k.sombra || !m.geometry || !m.geometry.attributes.position) return; const P = m.geometry.attributes.position;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); if (!best || v.y < best.y) best = v.clone(); } }); return best; }
const nrm = new THREE.Vector3(); const m3 = new THREE.Matrix3();
// só conta superfície virada pra cima (tampo, assento, chão), nunca a parte de baixo de prateleira ou mesa
const solo = (piso, x, y, z) => { rc.set(new THREE.Vector3(x, y, z), baixo); rc.far = 1; const h = rc.intersectObjects(piso, false);
  for (const i of h) { if (!i.face) return i.point.y; nrm.copy(i.face.normal).applyMatrix3(m3.getNormalMatrix(i.object.matrixWorld)).normalize(); if (nrm.y > .3) return i.point.y; } return null; };

export function assentar(c) {
  const D = c.userData._chao || (c.userData._chao = preparar(c)); if (!D.piso.length) return;
  const piso = D.piso.filter(visivel);
  for (const k of D.at) {
    const r = k.root;
    // desfaz a subida do quadro anterior se a cena não reposicionou o personagem
    if (k._chaoY !== undefined && Math.abs(r.position.y - k._chaoY) < 1e-6) r.position.y -= k._chaoL; k._chaoY = undefined; k._chaoL = 0;
    if (!visivel(r) || k.noChao || Math.abs(r.rotation.x) > .6 || Math.abs(r.rotation.z) > .6 || !k.legs) continue;
    r.updateMatrixWorld(true); let sobe = 0;
    for (const ld of ['L', 'R']) { const hp = k.legs[ld] && k.legs[ld].hp; if (!hp) continue; const p = maisBaixo(k, hp); if (!p) continue;
      let y = solo(piso, p.x, p.y + .12, p.z); if (y === null || y < p.y - .3) { const y2 = solo(piso, p.x, p.y + .45, p.z); if (y2 !== null && y2 > p.y && y2 - p.y < .25) y = y2; }
      if (y !== null && y > p.y) sobe = Math.max(sobe, y - p.y); }
    if (k._chaoSomb) { k.sombra.visible = true; k._chaoSomb = false; }
    if (sobe > .004 && sobe < .45) { r.position.y += sobe; k._chaoL = sobe; k._chaoY = r.position.y; if (sobe > .03 && k.sombra && k.sombra.visible) { k.sombra.visible = false; k._chaoSomb = true; } }
  }
}
