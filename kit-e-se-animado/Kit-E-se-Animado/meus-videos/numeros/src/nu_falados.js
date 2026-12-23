// Acha na fala do narrador os números ditos por extenso ("onze mil e quarenta", "nove", "zero") com o tempo de cada um.
// Usado pelo foco automático: quando o narrador fala um número que está na tela, a câmera vai até ele.
const UN = { zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19,
  vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, trezentas: 300, quatrocentos: 400, quatrocentas: 400,
  quinhentos: 500, quinhentas: 500, seiscentos: 600, seiscentas: 600, setecentos: 700, setecentas: 700, oitocentos: 800, oitocentas: 800, novecentos: 900, novecentas: 900 };
export const nz = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
/** W = palavras da transcrição. Devolve [{ a, b, v, txt, linha }] */
export function numerosFalados(W) {
  const out = []; let i = 0;
  while (i < W.length) {
    const w = nz(W[i].text); if (!(w in UN) && w !== 'mil' && !/^\d+$/.test(w)) { i++; continue; }
    let tot = 0, cur = 0, j = i, ult = i, txt = [], ult_v = 0;
    const cabe = (u) => cur === 0 || (ult_v >= 100 ? u < 100 : ult_v >= 20 && ult_v % 10 === 0 ? u < 10 : false);
    while (j < W.length) { const x = nz(W[j].text);
      if (x in UN) { if (!cabe(UN[x])) break; cur += UN[x]; ult_v = UN[x]; ult = j; txt.push(W[j].text); j++; }
      else if (/^\d+$/.test(x)) { cur += +x; ult = j; txt.push(W[j].text); j++; }
      else if (x === 'mil') { tot += (cur || 1) * 1000; cur = 0; ult_v = 1000; ult = j; txt.push(W[j].text); j++; }
      else if (x === 'e' && j + 1 < W.length && (nz(W[j + 1].text) in UN) && W[j + 1].start - W[j].end < .5 && (cur === 0 ? ult_v === 1000 : cabe(UN[nz(W[j + 1].text)]))) { txt.push(W[j].text); j++; }
      else break;
      if (j < W.length && /[.,!?;:]$/.test(W[j - 1].text)) break;
      if (j < W.length && j > i && /^[A-ZÀ-Ú]/.test(W[j].text)) break;
    }
    if (W[ult]) out.push({ a: W[i].start, b: W[ult].end, v: tot + cur, txt: txt.join(' '), linha: W[i].linha });
    i = Math.max(ult + 1, i + 1);
  }
  return out;
}
