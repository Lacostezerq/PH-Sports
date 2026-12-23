// Lista os inícios de plano ([F(...), ...]) de cada bloco em ordem e acusa os fora de ordem ou curtos demais.
import fs from 'node:fs'; import { criaT } from '../tempo.mjs';
const T = criaT(JSON.parse(fs.readFileSync('assets/audio/transcript_final.json', 'utf8'))); const F = T;
for (const f of process.argv.slice(2)) { const s = fs.readFileSync(f, 'utf8'); const L = [];
  for (const m of s.matchAll(/^\s*\[(F\([^\]]*?\)(?:\s*[+-]\s*[\d.]+)?|[\d.]+),\s*\(a, b\)/gm)) { L.push([eval(m[1]), m[1]]); }
  let ant = -1; for (const [t, e] of L) { const d = ant < 0 ? 0 : t - ant; console.log(t.toFixed(2).padStart(7), (d).toFixed(2).padStart(6), d < 1.2 && ant >= 0 ? '<<< CURTO' : '', t < ant ? '!!! FORA DE ORDEM' : '', e); ant = t; } }
