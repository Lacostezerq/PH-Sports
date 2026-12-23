// Confere todas as chamadas T(linha, 'palavra', n) dos atos: mostra as que não existem e a lista de palavras da linha.
import fs from 'node:fs'; import { criaT } from '../tempo.mjs';
const W = JSON.parse(fs.readFileSync('assets/audio/transcript_final.json', 'utf8')); const T = criaT(W); let ruins = 0;
for (const f of fs.readdirSync('src').filter(f => /^ato_.*\.js$/.test(f))) { const s = fs.readFileSync('src/' + f, 'utf8');
  for (const m of s.matchAll(/T(\.e)?\((\d+)(?:,\s*('[^']*'|\d+))?(?:,\s*(\d+))?\)/g)) { const [, e, l, p, n] = m; try { (e ? T.e : T)(+l, p ? (p[0] === "'" ? p.slice(1, -1) : +p) : undefined, n ? +n : 1); } catch (err) { ruins++; console.log(f, m[0], '→', err.message); console.log('   ', W.filter(w => w.linha === +l).map((w, i) => i + ':' + w.text).join(' ')); } } }
console.log(ruins ? ruins + ' com problema' : 'todos os tempos ok');
