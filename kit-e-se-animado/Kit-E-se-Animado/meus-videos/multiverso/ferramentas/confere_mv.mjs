// Confere as chamadas F(linha, 'frase') dos arquivos do multiverso.
import fs from 'node:fs'; import { criaT } from '../tempo.mjs';
const T = criaT(JSON.parse(fs.readFileSync('assets/audio/transcript_final.json', 'utf8'))); let ruins = 0;
const arqs = fs.readdirSync('src').filter(f => /^mv_.*\.js$/.test(f)).map(f => 'src/' + f).concat(fs.existsSync('ui_mv.mjs') ? ['ui_mv.mjs'] : []);
for (const f of arqs) { const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/\b[FT](\.e)?\((\d+)(?:,\s*('[^']*'|\d+))?(?:,\s*(\d+))?\)/g)) { const [, e, l, p, n] = m; try { (e ? T.e : T)(+l, p ? (p[0] === "'" ? p.slice(1, -1) : +p) : undefined, n ? +n : 1); } catch (err) { ruins++; console.log(f, m[0], err.message); } } }
console.log(ruins ? ruins + ' com problema' : 'todos os tempos ok');
