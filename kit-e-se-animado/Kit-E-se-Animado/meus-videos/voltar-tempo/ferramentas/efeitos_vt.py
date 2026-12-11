# Efeitos sonoros e as cinco trilhas de "E se você voltasse no tempo?" — tudo gerado do zero (sem direitos autorais).
# T1 mistério (piano grave + cordas tensas), T2 aventura (percussão tribal + cordas épicas), T3 tensão (drone grave + batimento),
# T4 leve (violão + assobio), T5 emoção (piano solo + cordas crescendo). Cada era tem um som ambiente baixinho.
# Os tempos vêm das palavras da narração (transcript_final.json) e da camada de tela (ui_vt.mjs).
# Uso: python3 -I ferramentas/efeitos_vt.py assets/audio/efeitos.wav assets/audio/musica.wav
import sys, os, json, subprocess, unicodedata, re, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(AQUI)
src = open(os.path.join(AQUI, 'efeitos_foco.py')).read()
exec(src.split('\nEV = []')[0])
DURV = 684.0

# ---------- tempos das palavras (frase = palavras seguidas) ----------
WS = json.load(open(os.path.join(PROJ, 'assets', 'audio', 'transcript_final.json')))
LIN = {}
for w in WS: LIN.setdefault(w['linha'], []).append(w)
def nrm(t): t = unicodedata.normalize('NFD', t.lower()); t = ''.join(c for c in t if unicodedata.category(c) != 'Mn'); return re.sub(r'[^a-z0-9-]', '', t)
def W(l, p=None, n=1, campo='start'):
    A = LIN[l]
    if p is None: return A[0]['start'] if campo == 'start' else A[-1]['end']
    if isinstance(p, int): return A[min(p, len(A) - 1)][campo]
    q = [nrm(x) for x in p.split()]; c = 0
    for i in range(len(A) - len(q) + 1):
        ok = all((nrm(A[i + j]['text']).startswith(q[j][:-1]) if q[j].endswith('*') else nrm(A[i + j]['text']) == q[j]) for j in range(len(q)))
        if ok:
            c += 1
            if c == n: return A[i + (len(q) - 1 if campo == 'end' else 0)][campo]
    raise Exception(f'W: "{p}" ({n}) não achado na linha {l}')
def FIM(l): return W(l, None, 1, 'end')
UI = json.loads(subprocess.run(['node', '-e', 'import("./ui_vt.mjs").then(m=>{const W=require("./assets/audio/transcript_final.json");console.log(JSON.stringify(m.envUI(W).SFX))})'], cwd=PROJ, capture_output=True, text=True, check=True).stdout)

# ---------- sons novos ----------
def sweep(d, f0, f1): t = T(d); f = f0 + (f1 - f0) * (t / d) ** 1.6; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def salto(d=1.5):      # SALTO NO TEMPO: sobe um zunido + vento, estoura num "fuum" grave no fim
    t = T(d); sobe = (sweep(d, 120, 1800) * .35 + ruido(d, 400, 5000) * .5) * (t / d) ** 2
    return S(sobe, np.concatenate([np.zeros(int(d * .85 * SR)), impacto()[:int(1.0 * SR)] * .9, ]))
def salto_curto(): return salto(.8) * .8
def salto_longo(): return S(salto(3.0), np.concatenate([np.zeros(int(2.2 * SR)), coral() * .3]))
def swell(d=2.2): t = T(d); return (sum(np.sin(2 * np.pi * f * t) for f in [110, 165, 220, 330]) * .15 + ruido(d, 300, 2500) * .2) * (t / d) ** 2 * np.minimum(1, (d - t) / .08)
def zumbido_eletrico(d=1.2): t = T(d); return banda(np.sign(np.sin(2 * np.pi * 120 * t)) * .4 + np.sin(2 * np.pi * 240 * t) * .3, 80, 3000) * np.minimum(1, t / .1) * np.minimum(1, (d - t) / .15) * (.7 + .3 * np.sin(t * 2 * np.pi * 7))
def zumbido_cresce(d): t = T(d); return (banda(np.sign(np.sin(2 * np.pi * np.cumsum(110 + 300 * (t / d) ** 2) / SR)) * .3, 80, 4000) + ruido(d, 2000, 9000) * .25 * (t / d) ** 3) * (t / d) ** 1.5
def zumbido_comico(): t = T(.9); return banda(np.sign(np.sin(2 * np.pi * np.cumsum(300 - 180 * t / .9) / SR)) * .3, 100, 3000) * np.sin(np.pi * t / .9)
def whoosh_curto(): x = whoosh(); return x[:int(.45 * SR)] * np.sin(np.pi * T(.45) / .45)
def brilho(): return brilhos(1.0)
def espirro(): return S(ruido(.25, 300, 3000) * np.linspace(0, 1, int(.25 * SR)) ** 2 * .5, np.concatenate([np.zeros(int(.25 * SR)), ruido(.3, 500, 7000) * env(.3, .002, .12) * 1.4]))
def lama(): # pisada molhada: sucção grave + bolhas
    t = T(.9); x = banda(ruido(.9, 40, 600), 40, 600) * np.exp(-t * 4) * 1.2
    for k in range(5): x = S(x, np.concatenate([np.zeros(int((.15 + k * .11) * SR)), seno(rng.uniform(180, 420), .08, .002, .03) * .4]))
    return x
def lama_tira(): return lama()[::-1] * .7
def graveto(d): x = ruido(d, 1500, 7000); return x * (.3 + .7 * (np.sin(T(d) * 2 * np.pi * 3) > 0)) * .5
def passo_gigante(): t = T(1.4); return S(np.sin(2 * np.pi * np.cumsum(38 + 30 * np.exp(-t * 6)) / SR) * np.exp(-t * 2.2) * 1.2, ruido(1.4, 30, 300) * np.exp(-t * 4) * .6)
def grave_dino(d=3.0): t = T(d); return (np.sin(2 * np.pi * 32 * t) + .6 * np.sin(2 * np.pi * 48 * t + np.sin(t * 3))) * np.sin(np.pi * t / d) ** 1.2 * (.8 + .2 * np.sin(t * 2 * np.pi * 1.5))
def rosnado(d=1.6): t = T(d); return banda(ruido(d, 60, 500) * (1 + np.sin(2 * np.pi * 26 * t)), 60, 700) * np.sin(np.pi * t / d) ** .7 * 1.3
def grito_ave(): t = T(.6); f = 1800 - 900 * t / .6; return banda(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .3, 600, 5000) * np.sin(np.pi * t / .6)
def toc3(): return S(*[np.concatenate([np.zeros(int(k * .32 * SR)), toc()]) for k in range(3)])
def sino_tropa(d): out = np.zeros(int(d * SR))
def sinos(d):
    out = np.zeros(int(d * SR)); t0 = .1
    while t0 < d - .5:
        s = S(seno(1250, .5, .002, .3) * .3, seno(2480, .4, .002, .2) * .12); i = int(t0 * SR); out[i:i + len(s)] += s[:len(out) - i]; t0 += rng.uniform(.45, .7)
    return out
def cascos(d):
    out = np.zeros(int(d * SR)); t0 = 0
    while t0 < d - .2:
        s = toc() * .5; i = int(t0 * SR); out[i:i + len(s)] += s[:len(out) - i]; t0 += .27 + rng.uniform(-.03, .03)
    return out
def queda(): return S(impacto() * .6, ruido(.4, 80, 900) * env(.4, .002, .1))
def arranha(d): return ruido(d, 1200, 6000) * (np.sin(T(d) * 2 * np.pi * 6) > .3) * .5
def caneta_cai(): return S(*[np.concatenate([np.zeros(int(tt * SR)), clack() * a]) for tt, a in [(0, 1.0), (.28, .55), (.45, .3), (.56, .15)]])
def radio_chiado(d): t = T(d); return ruido(d, 900, 4500) * .35 + banda(ruido(d, 200, 1200) * (np.abs(np.sin(t * 2 * np.pi * 2.7)) > .5), 300, 1500) * .25
def murmurio(d): t = T(d); return banda(ruido(d, 150, 900) * (.6 + .4 * np.abs(np.sin(t * 2 * np.pi * .7))), 150, 1200)
def fogueira(d): x = ruido(d, 200, 1200) * .2; g = (rng.random(len(x)) < .0015).astype(float); return x + np.convolve(g, ruido(.02, 2000, 8000), 'same') * .9
def insetos(d): return amb_grilos(d) * .6 + amb_vento(d) * .25
def mata(d): return amb_passaros(d, .9) * .7 + amb_grilos(d) * .2
def grave_terra(d): t = T(d); return (np.sin(2 * np.pi * 34 * t) * .5 + ruido(d, 25, 160)) * (.6 + .4 * np.sin(t * 2 * np.pi * .3) ** 2)
def museu(d): return amb_sala(d) * .6 + murmurio(d) * .4
def ceu_vazio(d): return amb_vento(d) * .6 + amb_grilos(d) * .25
AMB.update({'radio': radio_chiado, 'fogueira': lambda d: fogueira(d) + amb_passaros(d, .6) * .5, 'insetos': insetos, 'mata': mata, 'grave': grave_terra, 'museu': museu, 'vazio': ceu_vazio, 'onibus': motor_onibus})

EV = []
def ev(t, sig, g=1.0, pan=0.0): EV.append((t, sig, g, pan))
# ---------- sons da camada de tela ----------
UIS = {'clac': lambda d: clack(), 'pop': lambda d: pop(), 'salto': lambda d: salto(), 'tiqueRoleta': lambda d: tique(), 'whooshCurto': lambda d: whoosh_curto(),
       'saltoCurto': lambda d: salto_curto(), 'saltoLongo': lambda d: salto_longo(), 'respira': lambda d: respira(max(1.0, d)), 'whoosh': lambda d: whoosh(),
       'zumbidoCurto': lambda d: zumbido_eletrico(.9), 'brilho': lambda d: brilho(), 'tum': lambda d: tum(), 'pagina': lambda d: papel(.5), 'tique': lambda d: tique(),
       'swell': lambda d: swell(), 'plop': lambda d: plop()}
UIG = {'clac': .4, 'pop': .3, 'salto': .55, 'tiqueRoleta': .08, 'whooshCurto': .25, 'saltoCurto': .45, 'saltoLongo': .6, 'respira': .3, 'whoosh': .35,
       'zumbidoCurto': .35, 'brilho': .3, 'tum': .6, 'pagina': .3, 'tique': .2, 'swell': .4, 'plop': .45}
for e in UI: ev(e[0], UIS[e[1]](e[2] if len(e) > 2 else 1.0), UIG[e[1]])

# ---------- ambientes (bem baixos), um por era ----------
AMBIENTES = [
  (W(0, 'desce'), W(0, 'na última'), 'onibus', .35), (W(0, 'na última'), W(3, 'naquela noite'), 'museu', .4),
  (W(3, 'naquela noite'), W(3, 'e acordou'), 'grilos', .35), (W(4, 0), W(10, 'ele saiu'), 'sala', .35),
  (W(10, 'ele saiu'), W(10, 'dia seis'), 'cidade', .35), (W(10, 'dia seis'), W(12, 'ele andou'), 'radio', .3),
  (W(12, 'ele andou'), W(12, 'dia sete'), 'grilos', .35), (W(12, 'dia sete'), W(12, 'dia oito'), 'passaros', .35),
  (W(12, 'dia oito'), W(12, 'dia nove'), 'mata', .35), (W(12, 'dia nove'), W(14, 'e aí o tempo'), 'fogueira', .35),
  (W(14, 'e aí o tempo'), W(14, 'nenhum som'), 'mata', .3), (W(14, 'nenhum som'), FIM(15), 'vazio', .3),
  (W(16, 0), W(16, 'e aí ele dormiu'), 'insetos', .35), (W(16, 'e aí ele dormiu'), W(18, 'zumbido'), 'grave', .45),
  (W(19, 0), W(24, 'naquela noite'), 'museu', .45), (W(24, 'naquela noite'), W(24, 'e acordou'), 'sala', .3),
  (W(24, 'e acordou'), W(24, 'até hoje'), 'passaros', .3), (W(24, 'até hoje'), W(24, 'e você'), 'museu', .4)]

# ---------- bloco 1: abertura, museu, toque ----------
ev(W(0, 0), tum(), .5)
ev(W(0, 'encostou'), zumbido_eletrico(.8), .25)
ev(W(3, 'encostou'), vidro(.6), .2); ev(W(3, 'um zumbido'), zumbido_eletrico(1.6), .45)
# ---------- 2018: mãe não reconhece ----------
ev(W(9, 'polícia', campo='end') - .05, tum(), .35)
# ---------- corrida e a conta ----------
ev(W(10, 'correndo'), passos_corrida(3.0), .35); ev(W(10, 'respirar'), respira(1.6), .3)
ev(W(10, 'telefone'), buzina2(), .18); ev(W(10, 'tetra'), aplauso(2.0), .22)
ev(W(10, 'narrando'), radio_chiado(2.0), .25)
ev(W(10, 'cair'), caneta_cai(), .5)
# ---------- 1898, 1770, 1514 ----------
ev(W(12, 'cutucando'), toc3(), .45)
ev(W(12, 'trancado'), portaFecha(), .5)
ev(W(12, 'mulas'), cascos(3.2), .3); ev(W(12, 'mulas'), sinos(3.2), .2)
ev(W(12, 'risada'), risada_crianca(1.4), .3); ev(W(12, 'risada') + 1.6, risada_crianca(1.2), .25)
ev(W(12, 'espirrou'), espirro(), .7)
# ---------- dias 10–13 ----------
ev(W(14, 'vikings'), whoosh(), .2)
# ---------- dia 14: preguiça, tigre, árvore ----------
ev(W(16, 'tremendo'), passo_gigante(), .55); ev(W(16, 'tremendo') + 1.3, passo_gigante(), .45)
ev(W(16, 'alface'), passo_gigante(), .4)
ev(W(16, 'tigre*'), rosnado(1.8), .55)
ev(W(16, 'correu'), passos_corrida(3.2), .4); ev(W(16, 'correu'), respira(3.0), .3)
ev(W(16, 'tropeçou'), queda(), .5); ev(W(16, 'arranhando'), arranha(1.4), .3)
ev(W(16, 'rodando'), rosnado(1.4), .3)
ev(W(16, 'ave do terror'), grito_ave(), .4)
# ---------- dia 26: o grave dos titanossauros ----------
ev(W(16, 'um som grave'), grave_dino(3.5), .7)
for k in range(5): ev(W(16, 'pescoço') + k * 1.7, passo_gigante(), .5)
for k in range(4): ev(W(16, 'cada passo') + k * 1.1, passo_gigante(), .55)
# ---------- a pegada ----------
ev(W(18, 'ele travou'), coracao(), .4); ev(W(18, 'ele travou') + .95, coracao(), .4); ev(W(18, 'amanhã'), coracao(), .35)
ev(W(18, 'respirou'), respira(1.5), .3)
ev(W(18, 'a lama afundou'), lama(), .75); ev(W(18, 'quando ele tirou'), lama_tira(), .45)
for p in ['com a listra', 'com o desenho', 'com o rasgo']: ev(W(18, p), brilho(), .25)
ev(W(18, 'exatamente'), swell(1.4), .3)
ev(W(18, 'escreveu'), graveto(2.2), .3)
ev(W(18, 'com dinossauro'), grave_dino(2.5), .4)
ev(W(18, 'zumbido'), zumbido_cresce(W(18, 'luz') - W(18, 'zumbido') + .35), .55)
# ---------- museu de novo ----------
ev(W(19, 0), murmurio(2.5), .35)
ev(W(22, 'lama'), brilho(), .2)
ev(W(24, 'mãe'), brilhos(1.4), .3)
ev(W(24, 'e acordou'), zumbido_comico(), .35)

def musica():
    out = np.zeros(N); N2F = lambda m: 440 * 2 ** ((m - 69) / 12)
    def piano(f, d, br=1.6): t = T(d); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t)) * np.minimum(1, t / .008) * np.exp(-t * br)
    def pad(f, d): t = T(d); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.003 * t) + .3 * np.sin(2 * np.pi * f * .997 * t)) * np.sin(np.pi * np.minimum(1, t / d)) * .5
    def corda(f, d): t = T(d); return banda(sum(((t * f * k) % 1 * 2 - 1) for k in [1, 1.004, .996]) / 3, 150, 3500) * np.sin(np.pi * np.minimum(1, t / d)) ** .8
    def tremolo(f, d): t = T(d); return corda(f, d) * (.6 + .4 * np.sin(2 * np.pi * 7 * t))
    def tambor(): t = T(.6); return np.sin(2 * np.pi * np.cumsum(55 + 50 * np.exp(-t * 18)) / SR) * np.exp(-t * 5) + ruido(.6, 60, 400) * np.exp(-t * 14) * .5
    def bongo(f=180): t = T(.25); return np.sin(2 * np.pi * np.cumsum(f + 80 * np.exp(-t * 40)) / SR) * np.exp(-t * 14)
    def shaker(): return ruido(.08, 4000, 11000) * env(.08, .005, .03)
    def violao(f): t = T(1.2); return banda(sum(np.sin(2 * np.pi * f * m * t) * np.exp(-t * (2 + m)) / m for m in [1, 2, 3, 4]), 100, 4000) * np.minimum(1, t / .003)
    def assobio(f, d): t = T(d); return (np.sin(2 * np.pi * f * t + .004 * np.sin(2 * np.pi * 5.5 * t) * f / 5.5) * .8 + ruido(d, f * .9, f * 1.1) * .15) * np.minimum(1, t / .04) * np.minimum(1, (d - t) / .06)
    def put(t0, s, g=1.0):
        i = int(t0 * SR); j = min(N, i + len(s))
        if j > i: out[i:j] += s[:j - i] * g
    def T1(a, b, g=1.0):   # mistério: piano grave + cordas tensas, lento
        mel = [57, 60, 59, 56]; t0 = a; k = 0
        put(a, tremolo(N2F(45), b - a) * .03 * g); put(a, tremolo(N2F(52), b - a) * .02 * g)
        while t0 < b - .4: put(t0, piano(N2F(33 + (k % 2) * 3), 2.6, 1.0) * .12 * g); put(t0 + 1.2, piano(N2F(mel[k % 4]), 2.0, 1.4) * .06 * g); t0 += 2.4; k += 1
    def T2(a, b, g=1.0, rapido=False):   # aventura: percussão tribal + cordas épicas
        beat = 60 / (118 if rapido else 100); prog = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]]; t0 = a; c = 0
        while t0 < b - .2:
            ac = prog[c % 4]
            for m in ac: put(t0, corda(N2F(m - 12), min(4 * beat, b - t0)) * .035 * g)
            put(t0, corda(N2F(ac[0] - 24), min(4 * beat, b - t0)) * .05 * g)
            for k in range(8):
                tt = t0 + k * beat / 2
                if tt > b - .05: break
                if k in (0, 3, 4, 6): put(tt, tambor() * .22 * g)
                put(tt, bongo(200 if k % 2 else 150) * .08 * g); put(tt + beat / 4, shaker() * .05 * g)
            t0 += 4 * beat; c += 1
    def T3(a, b, g=1.0, bpm=80):   # tensão: drone grave + batimento
        put(a, pad(N2F(28), b - a) * .14 * g); put(a, pad(N2F(35), b - a) * .05 * g); put(a, tremolo(N2F(64), b - a) * .012 * g); t0 = a
        while t0 < b - .3: put(t0, coracao() * .22 * g); t0 += 60 / bpm
    def T4(a, b, g=1.0):   # leve: violão dedilhado + assobio, 104 bpm
        beat = 60 / 104; prog = [[60, 64, 67], [57, 60, 64], [62, 65, 69], [55, 59, 62]]; mel = [76, 74, 72, 74, 76, 79, 76, 72]; t0 = a; c = 0
        while t0 < b - .2:
            ac = prog[c % 4]
            for k in range(8):
                tt = t0 + k * beat / 2
                if tt > b - .1: break
                put(tt, violao(N2F([ac[0] - 12, ac[2], ac[1], ac[2] + 12][k % 4])) * .08 * g)
            if c % 2 == 1: put(t0 + beat, assobio(N2F(mel[(c * 3) % 8]), min(1.4, max(.1, b - t0 - beat))) * .028 * g)
            t0 += 4 * beat; c += 1
    def T5(a, b, g=1.0):   # emoção: piano solo + cordas crescendo
        beat = 60 / 66; prog = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]; t0 = a; c = 0
        while t0 < b - .3:
            ac = prog[c % 4]; arp = ac + [ac[0] + 12, ac[1] + 12]; cres = min(1, .35 + (t0 - a) / max(1, b - a))
            for m in ac: put(t0, corda(N2F(m - 12), min(4 * beat, b - t0)) * .03 * g * cres)
            for k in range(8):
                tt = t0 + k * beat / 2
                if tt > b - .2: break
                put(tt, piano(N2F(arp[k % 5] + (0 if k % 2 else 12)), 1.8) * (.07 if k % 2 == 0 else .045) * g)
            t0 += 4 * beat; c += 1
    def envolve(a, b, fa=1.0, fb=1.2):
        ia, ib = int(a * SR), int(b * SR); la, lb = int(fa * SR), int(fb * SR)
        seg = out[ia:ib]; seg[:la] *= np.linspace(0, 1, len(seg[:la])); seg[max(0, len(seg) - lb):] *= np.linspace(1, 0, len(seg[max(0, len(seg) - lb):]))
        out[ib:ib + int(4 * SR)] *= 0   # corta o rabo das notas: silêncio é arma
    PARTES = [
      (T1, 0, W(0, 'respirar', campo='end') + .05, {'g': .8}, .3, .05),            # mistério; corte seco em "ar pra respirar"
      (T4, W(0, 'desce'), W(0, 'na última'), {'g': .6}, .5, .8),                 # ônibus, leve
      (T1, W(0, 'na última'), W(3, 'e passou'), {'g': .7}, 1.0, .05),            # última sala até o toque; silêncio no "e passou"
      (T4, W(4, 0) + .3, W(6, 'dia três'), {'g': .55}, 1.5, .1),                 # dias 1–2 (o parabéns por cima)
      (T3, W(6, 'dia três'), W(9, 'polícia', campo='end'), {'g': .75, 'bpm': 92}, .5, .05),   # dia 3; corte seco em "polícia"
      (T3, W(10, 'ele saiu'), W(10, 'fez a conta'), {'g': .6, 'bpm': 120}, .3, .4),           # corrida
      (T1, W(10, 'fez a conta'), W(10, 'dia quatro'), {'g': .6}, .5, .3),
      (T4, W(10, 'dia quatro'), W(10, 'e foi em'), {'g': .5}, .5, .6),           # dias 4–6, ritmo leve
      (T1, W(10, 'e foi em'), W(10, 'cair'), {'g': .7}, 1.0, .05),               # silêncio na caneta caindo
      (T1, W(12, 0), W(12, 'ele andou'), {'g': .7}, 1.0, .3),                    # a conta do futuro
      (T2, W(12, 'ele andou'), W(12, 'e aí ele espirrou'), {'g': .7}, 1.0, .05),   # aventura; espirro seco
      (T1, W(12, 'quando os europeus'), FIM(13) + .3, {'g': .6}, 1.0, .6),
      (T2, W(14, 'e aí o tempo'), W(14, 'dia treze'), {'g': .75, 'rapido': True}, .5, .05),   # saltos; silêncio total no dia 13
      (T5, W(14, 'e ele chorou'), FIM(15) + .8, {'g': .55}, 1.5, 1.2),
      (T3, W(16, 0) + .5, W(16, 'e passou o resto'), {'g': .75, 'bpm': 96}, .5, 1.0),   # preguiça, tigre, corrida
      (T1, W(16, 'e passou o resto'), W(16, 'e a partir'), {'g': .55}, 1.0, .5),
      (T2, W(16, 'e a partir'), W(16, 'dia vinte e quatro'), {'g': .7, 'rapido': True}, .5, .3),
      (T3, W(16, 'dia vinte e quatro'), W(16, 'dia vinte e cinco'), {'g': .6}, .4, .4),        # ave do terror
      (T1, W(16, 'dia vinte e cinco'), W(16, 'e aí ele dormiu'), {'g': .55}, .5, .5),
      (T2, W(16, 'pescoço'), FIM(17) + .3, {'g': .85}, 1.5, .8),                 # dia 26: épica
      (T3, W(18, 0), W(18, 'ele travou'), {'g': .7}, 1.0, .05),                  # silêncio quando o pé para
      (T5, W(18, 'e aí ele fez'), W(18, 'zumbido'), {'g': .6}, 2.0, 1.5),        # a palavra
      (T5, W(24, 'olhou os riscos'), W(24, 'naquela noite') + 4, {'g': .65}, 1.5, 2.0),   # revelação MÃE
      (T4, W(24, 'comeu'), W(24, 'e foi dormir'), {'g': .4}, .5, .6),
      (T5, W(24, 'até hoje'), DURV - .5, {'g': .6}, 2.0, 2.5)]
    for f, a, b, kw, fa, fb in PARTES:
        f(a, b, **kw); envolve(a, b, fa, fb)
    return out

def salva(nome, L, R):
    n = int(DURV * SR); L, R = L[:n], R[:n]
    pk = max(np.max(np.abs(L)), np.max(np.abs(R)), 1e-9); g = min(1, .89 / pk)
    pcm = (np.clip(np.stack([L, R], 1) * g, -1, 1) * 32767).astype(np.int16)
    with wave.open(nome, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

for a, b, tipo, g in AMBIENTES:
    s = norm(AMB[tipo](b - a)) * g * .35; add(a, fade(s, .35, .35), 1.0, 0)
for (t, sig, g, pan) in EV:
    if sig is not None and len(sig) > 1: add(t, norm(sig), g, pan)
salva(sys.argv[1], buf[0], buf[1])
m = musica(); salva(sys.argv[2], m, m)
print(len(EV), 'efeitos')

# ---------- teto: nenhum efeito (nem a música) passa da voz ----------
def teto(nome, teto_db):
    with wave.open(nome) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float).reshape(-1, 2) / 32768
    with wave.open(os.path.join(PROJ, 'assets', 'audio', 'voz.wav')) as w: v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float).reshape(-1, w.getnchannels()).mean(1) / 32768
    hop = int(.3 * SR); vr = np.array([np.sqrt(np.mean(v[i:i + hop] ** 2)) for i in range(0, len(v) - hop, hop)]); vmed = np.median(vr[vr > 1e-3])
    alvo = vmed * 10 ** (teto_db / 20) / .30
    h = int(.02 * SR); m = np.abs(x).max(1); rms = np.sqrt(np.convolve(m ** 2, np.ones(h) / h, 'same')) + 1e-9
    g = np.minimum(1, alvo / rms); a = np.exp(-1 / (.01 * SR)); r = np.exp(-1 / (.25 * SR)); s = 1.0
    gi = g[::32]; o = np.empty_like(gi)
    for i, gv in enumerate(gi): s = (a ** 32) * s + (1 - a ** 32) * gv if gv < s else (r ** 32) * s + (1 - r ** 32) * gv; o[i] = s
    out = np.repeat(o, 32)[:len(g)]; y = x * out[:, None]
    pcm = (np.clip(y, -1, 1) * 32767).astype(np.int16)
    with wave.open(nome, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print(nome, 'teto', teto_db, 'dB · trechos abaixados:', int((out < .97).sum() / SR * 10) / 10, 's')
teto(sys.argv[1], -4.0); teto(sys.argv[2], -6.0)
