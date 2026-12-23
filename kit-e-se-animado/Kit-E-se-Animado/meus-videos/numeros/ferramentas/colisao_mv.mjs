// Detector de colisão: anda pelo vídeo (sem desenhar) e acusa quando o corpo de um personagem (ou bicho grande) entra num objeto sólido.
// Uso (da pasta do projeto, depois de DEV=1 node build.mjs): node ferramentas/colisao_mv.mjs [t0] [t1] [passo]
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const P = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('/opt/node22/lib/node_modules/');
let pw; try { pw = require('playwright'); } catch { pw = (await import('playwright')).default; }
const [t0 = 0, t1 = 826.9, passo = .5] = process.argv.slice(2).map(Number);
const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: 480, height: 270 } });
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`file://${P}/teste.html?t=0`); await p.waitForFunction(() => window.pronto, null, { timeout: 200000 });
const R = await p.evaluate(({ t0, t1, passo }) => {
  const T = window.THREE3, st = window.ST; const out = []; const v = new T.Vector3(), lo = new T.Vector3();
  const visivel = (n) => { for (let o = n; o; o = o.parent) if (!o.visible) return false; return true; };
  for (let t = t0; t <= t1 + 1e-6; t += passo) {
    const s = st.shots.find((x) => t >= x.t0 && t < x.t1); if (!s) continue; s.update(t, t - s.t0, st); s.update(t, t - s.t0, st); s.scene.updateMatrixWorld(true);
    // corpos que se mexem: personagens (userData.ator) e bichos marcados (userData.movel)
    const corpos = []; s.scene.traverse((n) => { if (n.userData?.ator && visivel(n)) corpos.push({ no: n, nome: 'pessoa@' + n.position.x.toFixed(1) + ',' + n.position.z.toFixed(1) }); else if (n.userData?.movel && visivel(n)) corpos.push({ no: n, nome: n.userData.movel }); });
    if (!corpos.length) continue; const dono = new Map(); corpos.forEach((c, i) => c.no.traverse((m) => dono.set(m, i)));
    // obstáculos sólidos: malhas visíveis, opacas, com volume (as três medidas > 8 cm) e maiores que 35 cm (ignora controles, xícaras, coroas)
    const obs = []; s.scene.traverse((m) => { if (!m.isMesh || m.isSprite || !visivel(m)) return; const mt = Array.isArray(m.material) ? m.material[0] : m.material; if (!mt || mt.transparent || mt.blending === T.AdditiveBlending || mt.side === T.BackSide) return;
      const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox; const sc = new T.Vector3(); m.getWorldScale(sc); const d = new T.Vector3().subVectors(bb.max, bb.min).multiply(sc).toArray().map(Math.abs);
      if (Math.min(...d) < .08 || Math.max(...d) < .35 || Math.max(...d) > 60) return; const wb = new T.Box3().setFromObject(m); obs.push({ m, bb, wb, d, i: dono.get(m), cor: mt.color ? '#' + mt.color.getHexString() : '?' }); });
    // planos finos (chão, paredes, teto, rua): o corpo não pode ficar dos dois lados do plano (= atravessando) dentro do retângulo dele
    const planos = []; s.scene.traverse((m) => { if (!m.isMesh || !visivel(m) || dono.has(m) || m.geometry?.type !== 'PlaneGeometry') return; const mt = Array.isArray(m.material) ? m.material[0] : m.material; if (!mt || mt.transparent || mt.blending === T.AdditiveBlending) return;
      const pr = m.geometry.parameters; const sc = new T.Vector3(); m.getWorldScale(sc); const w = pr.width * Math.abs(sc.x), h = pr.height * Math.abs(sc.y); if (Math.max(w, h) < .5) return; planos.push({ m, w: pr.width, h: pr.height, sz: Math.abs(sc.z) || 1, cor: mt.color ? '#' + mt.color.getHexString() : '?', W: w, H: h }); });
    // câmera: não pode estar dentro de um objeto sólido nem colada no corpo de alguém
    { const cp = s.camera.position; for (const o of obs) { if (!o.wb.containsPoint(cp)) continue; lo.copy(cp); o.m.worldToLocal(lo); const ws = new T.Vector3(); o.m.getWorldScale(ws);
        const dd = Math.min((lo.x - o.bb.min.x) * Math.abs(ws.x), (o.bb.max.x - lo.x) * Math.abs(ws.x), (lo.y - o.bb.min.y) * Math.abs(ws.y), (o.bb.max.y - lo.y) * Math.abs(ws.y), (lo.z - o.bb.min.z) * Math.abs(ws.z), (o.bb.max.z - lo.z) * Math.abs(ws.z));
        if (dd > .01) out.push({ t: +t.toFixed(2), corpo: 'CAMERA', em: (o.i != null ? corpos[o.i].nome : 'objeto') + ' ' + o.cor, tam: o.d.map((x) => x.toFixed(2)).join('x'), onde: cp.toArray().map((x) => x.toFixed(1)).join(','), fundo: +dd.toFixed(2), pts: 1 }); }
      corpos.forEach((c) => { if (!c.nome.startsWith('pessoa')) return; const cb = new T.Box3().setFromObject(c.no).expandByScalar(-.03); if (cb.containsPoint(cp)) { let perto = 9; c.no.traverse((m) => { if (!m.isMesh || !visivel(m)) return; const pa = m.geometry.attributes.position; if (!pa) return; for (let i = 0; i < pa.count; i += Math.max(1, Math.floor(pa.count / 80))) { v.fromBufferAttribute(pa, i); m.localToWorld(v); perto = Math.min(perto, v.distanceTo(cp)); } });
        if (perto < .1) out.push({ t: +t.toFixed(2), corpo: 'CAMERA', em: 'dentro de ' + c.nome, tam: '-', onde: cp.toArray().map((x) => x.toFixed(1)).join(','), fundo: +perto.toFixed(2), pts: 1 }); } }); }
    corpos.forEach((c, ci) => { const cb = new T.Box3().setFromObject(c.no); const pts = []; c.no.traverse((m) => { if (!m.isMesh || !visivel(m) || m.isSprite) return; const pa = m.geometry.attributes.position; if (!pa) return; const st2 = Math.max(1, Math.floor(pa.count / 60));
        for (let i = 0; i < pa.count; i += st2) { v.fromBufferAttribute(pa, i); m.localToWorld(v); const q = v.clone(); q.ondeCorpo = c.no.worldToLocal(v.clone()); pts.push(q); } });
      for (const pl of planos) { let mais = 0, menos = 0, fundo = 0, qf = null; for (const q of pts) { lo.copy(q); pl.m.worldToLocal(lo); if (Math.abs(lo.x) > pl.w / 2 || Math.abs(lo.y) > pl.h / 2) continue; const d = lo.z * pl.sz; if (d > .02) mais++; else if (d < -.02) { menos++; if (-d > fundo) { fundo = -d; qf = q.ondeCorpo; } } }
        if (mais >= 3 && menos >= 3 && fundo > .04) { const ce = new T.Vector3(); pl.m.getWorldPosition(ce); out.push({ t: +t.toFixed(2), corpo: c.nome, em: 'PLANO ' + pl.cor, tam: pl.W.toFixed(1) + 'x' + pl.H.toFixed(1), onde: ce.toArray().map((x) => x.toFixed(1)).join(','), fundo: +fundo.toFixed(2), pts: menos, qf: qf && qf.toArray().map((x) => x.toFixed(2)).join(',') }); } }
      for (const o of obs) { if (o.i === ci || !o.wb.intersectsBox(cb)) continue; if (o.i != null && corpos[o.i].no === c.no) continue; let fundo = 0, n = 0;
        const sz = new T.Vector3().subVectors(o.bb.max, o.bb.min); const ws = new T.Vector3(); o.m.getWorldScale(ws);
        for (const q of pts) { if (!o.wb.containsPoint(q)) continue; lo.copy(q); o.m.worldToLocal(lo); const dx = Math.min(lo.x - o.bb.min.x, o.bb.max.x - lo.x) * Math.abs(ws.x), dy = Math.min(lo.y - o.bb.min.y, o.bb.max.y - lo.y) * Math.abs(ws.y), dz = Math.min(lo.z - o.bb.min.z, o.bb.max.z - lo.z) * Math.abs(ws.z);
          const dd = Math.min(dx, dy, dz); if (dd > 0) { n++; fundo = Math.max(fundo, dd); } }
        const lim = Math.min(.06, Math.min(...o.d) * .3); if (n >= 3 && fundo > lim) { const ce = o.wb.getCenter(new T.Vector3()); out.push({ t: +t.toFixed(2), corpo: c.nome, em: (o.i != null ? corpos[o.i].nome : 'objeto') + ' ' + o.cor, tam: o.d.map((x) => x.toFixed(2)).join('x'), onde: ce.toArray().map((x) => x.toFixed(1)).join(','), fundo: +fundo.toFixed(2), pts: n }); } } });
  }
  return out; }, { t0, t1, passo });
await b.close();
for (const r of R) console.log(`${r.t.toFixed(2).padStart(7)}  ${r.corpo.padEnd(16)} dentro de ${r.em.padEnd(22)} ${r.tam.padEnd(16)} em (${r.onde})  fundo ${r.fundo} m  (${r.pts} pts)${r.qf ? ' ponto do corpo ' + r.qf : ''}`);
console.log(`${R.length} colisões`);
