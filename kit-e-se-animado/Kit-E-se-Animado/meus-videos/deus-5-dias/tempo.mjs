// Tempo de cada fala/palavra a partir do transcript_final.json: T(linha, 'palavra', ocorrência) → segundos.
// Usado pelas cenas (src/) e pela camada de tela (ui_env.mjs), assim nada fica com número solto.
const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9_]/g, '');
export function criaT(W) {
  const L = {}; W.forEach((w) => { (L[w.linha] ||= []).push(w); });
  const ach = (l, p, n, campo) => { const A = L[l]; if (!A) throw new Error('T: linha ' + l + ' não existe');
    if (p == null) return campo === 'end' ? A.at(-1).end : A[0].start; if (typeof p === 'number') return A[Math.min(p, A.length - 1)][campo];
    const q = norm(p) + (String(p).endsWith('*') ? '_' : ''); let c = 0; for (const w of A) if ((q.endsWith('_') ? norm(w.text).startsWith(q.slice(0, -1)) : norm(w.text) === q) && ++c === n) return w[campo];
    throw new Error(`T: "${p}" (${n}ª) não achado na linha ${l}`); };
  const T = (l, p, n = 1) => ach(l, p, n, 'start');
  T.e = (l, p, n = 1) => ach(l, p, n, 'end');
  T.ini = (l) => ach(l, null, 1, 'start'); T.fim = (l) => ach(l, null, 1, 'end');
  return T;
}
