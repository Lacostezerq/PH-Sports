# Trilhas de "E se você pudesse virar qualquer animal?" — sintetizadas do zero aqui (sem direitos autorais).
# T1 thriller noturno (sint grave + pulso de relógio) · T2 leve (piano rápido + pizzicato) · T3 perseguição (percussão + cordas rápidas)
# T4 tensão máxima (drone + batimento + respiração) · T5 emoção (piano + cordas). Cada uma tem variações e há cortes pro silêncio nos picos.
# Uso: python3 -I ferramentas/musica_an.py assets/audio/musica.wav   (depois: bash ferramentas/mixar.sh)
# Uso: python3 -I ferramentas/musica_tc.py assets/audio/musica.wav   (depois: bash ferramentas/mixar.sh)
import sys, os, json, wave, unicodedata, re
import numpy as np
from scipy.signal import butter, sosfilt, lfilter

SR = 48000; DUR = 684.0; N = int(DUR * SR)
AQUI = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(AQUI)
rng = np.random.default_rng(12)

# ---------- tempos das palavras (para os cortes caírem no lugar certo) ----------
WS = json.load(open(os.path.join(PROJ, 'assets', 'audio', 'transcript_final.json')))
def nz(t): t = unicodedata.normalize('NFD', t.lower()); t = ''.join(c for c in t if unicodedata.category(c) != 'Mn'); return re.sub(r'[^a-z0-9]', '', t)
def F(frase, apos=0.0):
    q = [nz(x) for x in frase.split()]
    for i in range(len(WS) - len(q) + 1):
        if WS[i]['start'] < apos: continue
        if all(nz(WS[i + j]['text']) == q[j] for j in range(len(q))): return WS[i]['start']
    raise SystemExit('frase não achada: ' + frase)

# ---------- utilidades ----------
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def T(d): return np.arange(max(1, int(d * SR))) / SR
def lp(x, fc, o=2): return sosfilt(butter(o, min(fc, SR * .45) / (SR / 2), 'low', output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc / (SR / 2), 'high', output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a / (SR / 2), min(b, SR * .45) / (SR / 2)], 'band', output='sos'), x)
def ruido(d): return rng.standard_normal(max(1, int(d * SR)))
def adsr(d, a=.005, dc=.1, s=.7, r=.2):
    n = max(1, int(d * SR)); t = np.arange(n) / SR; e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(dc, 1e-4)))
    rl = int(r * SR);
    if rl > 0 and rl < n: e[-rl:] *= np.linspace(1, 0, rl)
    return e
def saw(f, d, det=0.0, ph=None):
    t = T(d); p = (f * (1 + det)) * t + (rng.random() if ph is None else ph); return 2 * (p % 1) - 1
def sq(f, d, w=.5): t = T(d); return np.where((f * t) % 1 < w, 1.0, -1.0)

# ---------- instrumentos (mono) ----------
def piano(m, d=2.2, v=1.0):
    f = mtof(m); t = T(d); B = .0004; s = np.zeros_like(t)
    for k in range(1, 8):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > SR * .45: break
        s += np.sin(2 * np.pi * fk * t + k) * np.exp(-t * (1.2 + .55 * k) * (1 + m / 90)) / k ** 1.1
    s += lp(ruido(d), 3000) * np.exp(-t * 60) * .08
    return s * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .06) * v
def epiano(m, d=1.8, v=1.0):
    f = mtof(m); t = T(d); I = 1.6 * np.exp(-t * 3) + .2
    s = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * t)) * np.exp(-t * 1.3) + .25 * np.sin(2 * np.pi * f * 14 * t) * np.exp(-t * 18)
    return s * (1 + .12 * np.sin(2 * np.pi * 4.5 * t)) * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .05) * v
def pluck(m, d=1.4, v=1.0, bril=1.0):   # violão / pizzicato
    f = mtof(m); t = T(d); s = np.zeros_like(t)
    for k in range(1, 10):
        if f * k > SR * .45: break
        s += np.sin(2 * np.pi * f * k * t + rng.random() * 6) * np.exp(-t * (1.6 + 1.1 * k / bril)) / k ** 1.25
    s += hp(ruido(d), 2000) * np.exp(-t * 120) * .15
    return s * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .04) * v
def marimba(m, d=.9, v=1.0):
    f = mtof(m); t = T(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 5) + .35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 14) + .12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 30)
    return s * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .03) * v
def sino(m, d=2.5, v=1.0):   # caixinha de música / glockenspiel
    f = mtof(m); t = T(d)
    s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * dc) for r, a, dc in [(1, 1, 1.6), (2.76, .4, 4), (5.4, .2, 8), (8.93, .1, 14)])
    return s * np.minimum(1, t / .001) * np.minimum(1, (d - t) / .05) * v
def baixo(m, d=.5, v=1.0, corte=500, curto=False):
    f = mtof(m); t = T(d); s = np.sin(2 * np.pi * f * t) * .8 + lp(saw(f, d, ph=0), corte) * .6
    e = np.exp(-t * (7 if curto else 1.2)) if curto else adsr(d, .005, .3, .7, .06)
    return s * e * np.minimum(1, t / .004) * v
def pad(m, d, v=1.0, corte=1400, at=.6, rl=.8):
    f = mtof(m); s = sum(saw(f, d, det=dd) for dd in (-.006, 0, .007)) / 3
    return lp(s, corte) * adsr(d, at, .5, .85, min(rl, d * .4)) * v
def cordas(m, d, v=1.0, at=.35, corte=2600):
    f = mtof(m); t = T(d); vib = 1 + .0035 * np.sin(2 * np.pi * 5.2 * t + rng.random() * 6)
    s = sum(2 * (((f * (1 + dd)) * np.cumsum(vib) / SR + rng.random()) % 1) - 1 for dd in (-.008, -.003, 0, .004, .009)) / 5
    return lp(s, corte) * adsr(d, at, .6, .9, min(.5, d * .4)) * v
def metal(m, d=.35, v=1.0):   # stab de metais
    f = mtof(m); t = T(d); s = saw(f, d, ph=0) * .6 + saw(f * 1.004, d) * .4
    fc = 600 + 3200 * np.exp(-t * 9); y = np.zeros_like(s); a = 0.0
    for i0 in range(0, len(s), 256):   # filtro que abre e fecha (em blocos)
        y[i0:i0 + 256] = lp(s[i0:i0 + 256], fc[i0])
    return y * adsr(d, .01, .1, .7, .08) * v
def supersaw(m, d, v=1.0, corte=4000):
    f = mtof(m); s = sum(saw(f, d, det=dd) for dd in (-.012, -.006, -.002, .002, .006, .012)) / 6
    return lp(s, corte) * adsr(d, .01, .2, .8, .1) * v
def arpsyn(m, d=.2, v=1.0, corte=2500):
    f = mtof(m); t = T(d); s = sq(f, d, .3) * .5 + saw(f, d, det=.005) * .5
    return lp(s, corte) * np.exp(-t * 9) * np.minimum(1, t / .002) * v
def flauta(m, d, v=1.0):
    f = mtof(m); t = T(d); vib = 1 + .006 * np.sin(2 * np.pi * 5.3 * t) * np.minimum(1, t / .4)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR; s = np.sin(ph) + .15 * np.sin(2 * ph) + bp(ruido(d), f * .8, f * 2.5) * .06
    return s * adsr(d, .06, .2, .85, .12) * v
# bateria
def bumbo(v=1.0, d=.45): t = T(d); return np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-t * 28)) / SR) * np.exp(-t * 7) * v + lp(ruido(d), 1500) * np.exp(-t * 90) * .2 * v
def caixa(v=1.0, d=.3): t = T(d); return (bp(ruido(d), 1200, 7000) * np.exp(-t * 18) * .8 + np.sin(2 * np.pi * 185 * t) * np.exp(-t * 25) * .6) * v
def palma(v=1.0):
    d = .35; t = T(d); s = np.zeros_like(t); n = bp(ruido(d), 900, 5000)
    for k, o in enumerate((0, .011, .022)): i = int(o * SR); s[i:] += n[:len(s) - i] * np.exp(-t[:len(s) - i] * (40 if k < 2 else 14))
    return s * v * .8
def chimbal(v=1.0, aberto=False): d = .35 if aberto else .06; t = T(d); return hp(ruido(d), 7000) * np.exp(-t * (9 if aberto else 70)) * v * .6
def shaker(v=1.0): d = .09; t = T(d); return bp(ruido(d), 4500, 11000) * np.sin(np.pi * t / d) ** 2 * v * .5
def aro(v=1.0): d = .08; t = T(d); return (np.sin(2 * np.pi * 1700 * t) * .5 + bp(ruido(d), 2000, 6000)) * np.exp(-t * 60) * v * .6
def tom(m=45, v=1.0, d=.6): t = T(d); f = mtof(m); return np.sin(2 * np.pi * np.cumsum(f * (1 + .6 * np.exp(-t * 20))) / SR) * np.exp(-t * 6) * v
def taiko(v=1.0): d = 1.0; t = T(d); return (np.sin(2 * np.pi * np.cumsum(55 + 40 * np.exp(-t * 14)) / SR) * np.exp(-t * 4) + lp(ruido(d), 500) * np.exp(-t * 16) * .5) * v
def prato(v=1.0, d=2.5): t = T(d); return hp(ruido(d), 4500) * np.exp(-t * 1.8) * v * .45
def batida(v=1.0): t = T(.7); return np.sin(2 * np.pi * np.cumsum(50 + 30 * np.exp(-t * 30)) / SR) * np.exp(-t * 9) * v
def coracao(v=1.0): s = np.zeros(int(.55 * SR)); a = batida(1); s[:len(a)] += a[:len(s)]; b = batida(.7); i = int(.22 * SR); s[i:] += b[:len(s) - i]; return s * v
def tique(v=1.0): d = .04; t = T(d); return (np.sin(2 * np.pi * 3200 * t) + hp(ruido(d), 3000) * .5) * np.exp(-t * 120) * v * .5
def subida(d, v=1.0): t = T(d); n = ruido(d); return (hp(n, 3000) * (t / d) ** 2 + bp(n, 600, 3000) * (t / d) * .5) * (t / d) ** 1.2 * v * .5
def vinil(d, v=1.0):
    s = lp(ruido(d), 1800) * .03; k = rng.random(len(s)) < 18 / SR; s[k] += rng.choice([-1, 1], k.sum()) * .6
    return hp(s, 400) * v

# ---------- mesa de som ----------
class Pista:
    """Uma música: a..b no tempo do vídeo. L/R próprios, envio de reverb, fade e volume alvo."""
    def __init__(s, a, b, alvo=-21.0, rev=.25, fi=.4, fo=1.0):
        s.a, s.b = a, b; s.n = int((b - a) * SR) + int(4 * SR); s.L = np.zeros(s.n); s.R = np.zeros(s.n); s.alvo = alvo; s.rev = rev; s.fi = fi; s.fo = fo
    def put(s, t, sig, g=1.0, pan=0.0):
        i = int((t - s.a) * SR)
        if i < 0 or i >= s.n or t >= s.b: return
        j = min(s.n, i + len(sig)); x = sig[:j - i] * g; s.L[i:j] += x * np.sqrt((1 - pan) / 2) * 1.41; s.R[i:j] += x * np.sqrt((1 + pan) / 2) * 1.41
    def bater(s, bpm, f): # f(t0, compasso) chamada a cada compasso de 4 tempos
        bt = 60 / bpm; t0 = s.a; c = 0
        while t0 < s.b - .05: f(t0, c, bt); t0 += 4 * bt; c += 1

MIX_L = np.zeros(N); MIX_R = np.zeros(N); REV_L = np.zeros(N); REV_R = np.zeros(N)
def fecha(p):
    n = int((p.b - p.a) * SR); L, R = p.L[:n].copy(), p.R[:n].copy()
    # rabo curto pro fim (notas que passam do fim morrem no fade)
    fi = int(p.fi * SR); fo = int(p.fo * SR)
    if fi > 0: L[:fi] *= np.linspace(0, 1, fi); R[:fi] *= np.linspace(0, 1, fi)
    if fo > 0: L[-fo:] *= np.linspace(1, 0, fo) ** 1.5; R[-fo:] *= np.linspace(1, 0, fo) ** 1.5
    rms = np.sqrt(np.mean((L ** 2 + R ** 2) / 2) + 1e-12); g = 10 ** (p.alvo / 20) / rms; L *= g; R *= g
    i = int(p.a * SR); j = min(N, i + n); MIX_L[i:j] += L[:j - i]; MIX_R[i:j] += R[:j - i]; REV_L[i:j] += L[:j - i] * p.rev; REV_R[i:j] += R[:j - i] * p.rev
    print(f'  {p.a:7.1f}–{p.b:7.1f}  {p.nome}')

def reverb(x, seed=0):
    y = np.zeros_like(x)
    for dl, g in [(1557, .84), (1617, .83), (1491, .84), (1422, .82), (1277, .83), (1356, .84)]:
        d = int(dl * SR / 44100) + seed * 7; y += lfilter([1], np.r_[1, np.zeros(d - 1), -g], x)
    y /= 6
    for dl, g in [(225, .5), (556, .5), (441, .5)]:
        d = int(dl * SR / 44100) + seed * 3; y = lfilter(np.r_[-g, np.zeros(d - 1), 1], np.r_[1, np.zeros(d - 1), -g], y)
    return lp(y, 6000)

def acorde(p, t, notas, inst, d, g, spread=.5, **kw):
    for k, m in enumerate(notas): p.put(t, inst(m, d, **kw), g, (k / max(1, len(notas) - 1) - .5) * spread * 2 if len(notas) > 1 else 0)

# =====================================================================================================
# AS MÚSICAS
# =====================================================================================================
PISTAS = []
def pista(a, b, nome, alvo=-21.0, rev=.25, fi=.4, fo=1.0):
    def dec(f): p = Pista(a, b, alvo, rev, fi, fo); p.nome = nome; f(p); PISTAS.append(p); return f
    return dec

def respira(d=1.6, v=1.0): t = T(d); return bp(ruido(d), 400, 2200) * np.sin(np.pi * t / d) ** 2 * v * .5
def pulso(f=55, d=.18, v=1.0): t = T(d); return lp(saw(f, d, ph=0), 300) * np.exp(-t * 14) * v

# ------------------------------- pontos da história (presos às palavras) -------------------------------
T_SORRI = F('e sorri'); T_6H = F('quase seis horas'); T_15D = F('quinze dias antes'); T_REG3 = F('terceira depois'); T_CLIN = F('e numa clinica')
T_4AM = F('quatro da manha'); T_ADES = F('o adesivo rasgado'); T_CARROS = F('dois carros pretos'); T_RATO = F('o rato correu'); T_PROC = F('procurado por trafico')
T_JIB = F('uma clinica com jiboia'); T_VOL = F('ela sentou ao volante'); T_MOCH = F('abracado numa mochila'); T_NOITE = F('naquela noite'); T_END = F('um endereco num')
T_ZERO = F('zero hora zero'); T_RASTRO = F('o rastro desceu'); T_PAROU = F('o cachorro parou'); T_ABANOU = F('o cachorro abanou'); T_QUENTE = F('o casaco ainda tava quente')
T_IGUAL = F('o otavio era igual'); T_CANTO = F('do canto mais'); T_LUTAR = F('entao ele parou'); T_BRANCA = F('ficou branca'); T_LANT = F('lanternas')
T_DIG = F('as digitais bateram'); T_GUI = F('guilherme voce e o'); T_3SEM = F('tres semanas depois'); T_MAE = F('eu nao aguentei'); T_VOLTA = F('o guilherme voltou')
T_CTA = F('e voce se a policia'); T_LIKE = F('deixa o like'); FIM_MAE = 648.69

# T1a · ABERTURA — o prédio de madrugada: sint grave, pulso de relógio, arpejo frio (até o sorriso: corte seco)
@pista(0, T_SORRI, 'T1 abertura: thriller noturno (sint + relógio)', -21, .35, .05, .05)
def _(p):
    p.put(0, pad(38, p.b, corte=450, at=1.5), .9, -.3); p.put(0, pad(45, p.b, corte=600, at=2.5), .5, .3)
    bt = 60 / 100; k = 0; t = 0.0; arp = [62, 65, 69, 72, 69, 65, 62, 60]
    while t < p.b:
        p.put(t, tique(.8 if k % 2 == 0 else .5), 1, .4 if k % 2 else -.4)
        if k % 2 == 0: p.put(t, pulso(38 + 12 * (k % 8 == 0)), .7)
        if t > 6: p.put(t, arpsyn(arp[k % 8], .22, corte=1800), .25, .5 * np.sin(k * .7))
        if t > 14 and k % 8 == 0: p.put(t, bumbo(.8), .8)
        t += bt / 2; k += 1
    p.put(p.b - 3, subida(3), .7)

# T1b · depois do sorriso: só o drone voltando, frio (até "quinze dias antes")
@pista(T_SORRI + 1.4, T_15D, 'T1 pós-sorriso: drone frio', -24, .5, .8, .4)
def _(p):
    p.put(p.a, pad(41, p.b - p.a, corte=500, at=1.0), .8); p.put(p.a, sino(81, 3), .3); p.put(p.a + 2, sino(76, 3), .25)

# T2a · CLÍNICA — leve: piano rápido + pizzicato (Ré maior, 120 bpm) até a regra 3
@pista(T_15D + .3, T_REG3, 'T2 clínica: piano rápido + pizzicato', -21, .2, .3, .8)
def _(p):
    prog = [[50, 62, 66, 69], [47, 62, 66, 71], [43, 62, 67, 71], [45, 61, 64, 69]]
    mel = [74, 78, 81, 78, 76, 74, 76, 78]
    def c(t0, c, bt):
        ac = prog[c % 4]
        for k in range(8):
            t = t0 + k * bt / 2
            p.put(t, pluck(ac[1 + k % 3], .3, bril=.5), .4, -.35)
            if k % 2 == 0: p.put(t, piano(mel[(k + c * 2) % 8] + (0 if c % 2 else -5), .7), .32, .3)
        p.put(t0, baixo(ac[0], 2 * bt, corte=400), .5); p.put(t0 + 2 * bt, baixo(ac[0] + 7, 2 * bt, corte=400), .45)
        for k in (1, 3): p.put(t0 + k * bt, aro(.7), .5, .1)
        for k in range(4): p.put(t0 + k * bt + bt / 2, shaker(.6), .4, .5)
    p.bater(120, c)

# T1c · regra 3 — o relógio baixinho volta (esquecer)
@pista(T_REG3, T_CLIN, 'T1 regra 3: relógio baixinho', -25, .5, .3, .5)
def _(p):
    p.put(p.a, pad(40, p.b - p.a, corte=420, at=.8), .8)
    for k, t in enumerate(np.arange(p.a, p.b, .6)): p.put(t, tique(.7), .8, .4 if k % 2 else -.4)
    for k, t in enumerate(np.arange(p.a + .5, p.b, 1.8)): p.put(t, sino([69, 65, 62][k % 3], 2.2), .25)

# T2b · SELEÇÃO DE PERSONAGEM — marimba e pizz saltitantes (Sol maior, 128 bpm)
@pista(T_CLIN, T_4AM - .3, 'T2 seleção de bichos: marimba + pizz', -20, .18, .2, .8)
def _(p):
    prog = [[43, 59, 62, 67], [40, 59, 64, 67], [36, 60, 64, 67], [38, 57, 62, 66]]
    mel = [[79, 83, 86, 83, 81, 79, 81, 83], [79, 76, 79, 83, 81, 79, 76, 74], [76, 79, 84, 83, 81, 79, 76, 79], [78, 81, 86, 84, 83, 81, 78, 74]]
    def c(t0, c, bt):
        ac = prog[c % 4]
        for k in range(8):
            t = t0 + k * bt / 2
            p.put(t, pluck(ac[0] + (12 if k % 2 else 0), .3, bril=.6), .4, -.3)
            if c >= 1: p.put(t, marimba(mel[c % 4][k], .5), .45, .35)
            p.put(t + bt / 4, shaker(.6), .4, .5)
        for k in (0, 2): p.put(t0 + k * bt, bumbo(.8), .9)
        for k in (1, 3): p.put(t0 + k * bt, palma(), .5)
    p.bater(128, c)

# T1d · A PESQUISA — 4 da manhã: sint grave, relógio, piano frio, crescendo no Fontes
@pista(T_4AM, T_CARROS - .1, 'T1 pesquisa de madrugada: sint + piano frio', -22, .4, .6, .1)
def _(p):
    dur = p.b - p.a; p.put(p.a, pad(36, dur, corte=500, at=2.0), .8, -.2); p.put(p.a, pad(43, dur, corte=650, at=3.0), .45, .2)
    bt = 60 / 92; mel = [60, 63, 67, 63, 62, 63, 58, 55]; k = 0; t = p.a
    while t < p.b:
        p.put(t, tique(.6), .7, .4 if k % 2 else -.4)
        if k % 2 == 0: p.put(t, pulso(36), .6)
        if k % 4 == 0 and t > p.a + 4: p.put(t, piano(mel[(k // 4) % 8], 2.4), .3, .2)
        if t > T_ADES and k % 8 == 0: p.put(t, bumbo(.7), .7)
        t += bt / 2; k += 1
    p.put(p.b - 4, subida(4), .9)

# T3a · A FUGA — perseguição: taikos, caixa, cordas rápidas em ostinato (Mi menor, 150 bpm)
@pista(T_CARROS, T_PROC - .4, 'T3 fuga da clínica: percussão pesada + cordas rápidas', -19, .15, .02, .4)
def _(p):
    ost = [52, 55, 59, 55, 52, 55, 60, 55, 52, 55, 59, 55, 50, 54, 57, 54]
    def c(t0, c, bt):
        for k in range(16):
            t = t0 + k * bt / 4; m = ost[k] + (0 if c % 4 < 2 else 3)
            p.put(t, cordas(m, bt / 4 * .9, at=.005, corte=3200), .22, -.4 + .8 * (k % 2))
            p.put(t, chimbal(.5 if k % 2 else .8), .3, .3)
        p.put(t0, taiko(1), 1); p.put(t0 + 1.5 * bt, taiko(.7), .8); p.put(t0 + 2.5 * bt, tom(43), .7, -.3); p.put(t0 + 3 * bt, tom(40), .7, .3)
        for k in (1, 3): p.put(t0 + k * bt, caixa(.9), .7)
        p.put(t0, cordas(40, 4 * bt, at=.05, corte=900), .4)
        if c % 4 == 0: p.put(t0, prato(), .4)
    p.bater(150, c)

# vinheta de jornal (TV) — o rosto dele no ar
@pista(T_PROC - .4, T_JIB, 'vinheta de jornal', -20, .2, .02, .3)
def _(p):
    for k, (t, ac) in enumerate([(0, [62, 66, 69, 74]), (.45, [64, 67, 71, 76]), (.9, [66, 69, 74, 78])]): acorde(p, p.a + t, ac, metal, .4 if k < 2 else 1.4, .25)
    p.put(p.a, tom(38), 1); p.put(p.a + .9, taiko(1), 1); p.put(p.a + .9, prato(), .6)

# T1e · A ARMAÇÃO E O FBI — mistério: piano elétrico + sint com eco, baixo pulsante (Dó menor, 84 bpm)
@pista(T_JIB, T_VOL - .2, 'T1 armação e FBI: mistério (piano elétrico + pulso)', -22, .4, .5, .8)
def _(p):
    prog = [[36, 63, 67, 72], [32, 63, 68, 72], [29, 65, 68, 72], [31, 62, 67, 71]]
    def c(t0, c, bt):
        ac = prog[c % 4]; acorde(p, t0, ac[1:], pad, 4 * bt, .22, corte=900, at=.5)
        for k in range(8): p.put(t0 + k * bt / 2, baixo(ac[0] + 12, bt / 2 * .8, corte=350, curto=True), .55)
        for k, m in enumerate([ac[3] + 12, ac[2] + 12, ac[1] + 12, ac[2] + 12]): p.put(t0 + k * bt + bt / 2, epiano(m, 1.2), .25, .5 * (k % 2 - .5))
        p.put(t0, bumbo(.7), .7); p.put(t0 + 2 * bt, bumbo(.6), .6)
        for k in range(4): p.put(t0 + k * bt, tique(.6), .5, .4)
    p.bater(84, c)

# pombo no carro — comédia curtinha (o pombo entra, café cai) e depois só o motor (sem música)
@pista(T_VOL - .2, T_MOCH, 'pombo no carro: comédia curtinha (pizz)', -23, .2, .1, 1.5)
def _(p):
    notas = [72, 76, 79, 76, 72, 79, 84, 79, 72, 71, 72, 74]; bt = 60 / 140
    for k, m in enumerate(notas * 3):
        t = p.a + k * bt / 2
        if t >= p.b - .5: break
        p.put(t, pluck(m, .25, bril=.7), .5, (k % 2 - .5) * .6)
        if k % 4 == 0: p.put(t, bumbo(.5), .5)

# T1f · O TELEFONEMA — T1 baixa, relógio
@pista(T_NOITE - .5, T_END, 'T1 telefonema: baixa, relógio', -25, .5, 1.0, .8)
def _(p):
    p.put(p.a, pad(41, p.b - p.a, corte=450, at=2.0), .8); p.put(p.a, pad(48, p.b - p.a, corte=600, at=3.0), .35)
    for k, t in enumerate(np.arange(p.a, p.b, .75)): p.put(t, tique(.6), .7, .4 if k % 2 else -.4)
    for k, t in enumerate(np.arange(p.a + 3, p.b, 3.0)): p.put(t, epiano([65, 68, 63, 60][k % 4], 2.5), .22)

# T1g · A GARAGEM — 1 endereço num país enorme: pulso de sint crescendo, entra a percussão perto da meia-noite
@pista(T_END, T_RASTRO, 'T1→T3 garagem: pulso crescendo', -21, .3, .5, .05)
def _(p):
    dur = p.b - p.a; p.put(p.a, pad(38, dur, corte=500, at=3.0), .7)
    bt = 60 / 118; k = 0; t = p.a
    while t < p.b:
        e = (t - p.a) / dur
        p.put(t, arpsyn([50, 53, 57, 60, 57, 53][k % 6], .18, corte=1200 + 2400 * e), .2 + .2 * e, .5 * np.sin(k))
        if k % 4 == 0: p.put(t, pulso(38), .6)
        if t > T_ZERO - 8 and k % 4 == 0: p.put(t, taiko(.6 + .4 * e), .8)
        if t > T_ZERO - 4 and k % 2 == 1: p.put(t, caixa(.5), .5)
        t += bt / 2; k += 1
    p.put(T_RASTRO - 2.5, subida(2.5), 1)

# T3b · O RASTRO — perseguição forte (Ré menor, 160 bpm); para seco quando o cachorro para (só grilos depois)
@pista(T_RASTRO, T_PAROU + .5, 'T3 rastro: perseguição forte', -19, .15, .02, .08)
def _(p):
    ost = [50, 53, 57, 53, 50, 53, 58, 53, 50, 53, 57, 53, 49, 52, 57, 52]
    def c(t0, c, bt):
        for k in range(16):
            t = t0 + k * bt / 4; p.put(t, cordas(ost[k] + (5 if c % 4 >= 2 else 0), bt / 4 * .9, at=.005, corte=3600), .22, -.4 + .8 * (k % 2))
            p.put(t, chimbal(.5 if k % 2 else .9), .3, .3)
            if k % 4 == 2: p.put(t, bumbo(.7), .6)
        p.put(t0, taiko(1), 1); p.put(t0 + 2 * bt, taiko(.8), .9)
        for k in (1, 3): p.put(t0 + k * bt, caixa(1), .7)
        acorde(p, t0, [62, 65, 69], metal, .5, .12)
        if c % 2 == 0: p.put(t0, prato(), .35)
    p.bater(160, c)

# T4a · A CHÁCARA — tensão máxima: drone grave, batimento e respiração; corta no casaco quente; volta na revelação
@pista(T_ABANOU + 1.5, T_QUENTE + .9, 'T4 chácara: drone + batimento', -23, .45, 1.5, .05)
def _(p):
    dur = p.b - p.a; p.put(p.a, pad(33, dur, corte=300, at=3.0), 1); p.put(p.a, cordas(45, dur, at=4.0, corte=800), .35); p.put(p.a + 8, cordas(46, dur - 8, at=5.0, corte=900), .25)
    bpm = 70
    for t in np.arange(p.a + 4, p.b, 60 / bpm): p.put(t, coracao(.8), .6); bpm = min(96, bpm + .6)
    for t in np.arange(p.a + 2, p.b, 4.0): p.put(t, respira(1.8), .35, .3)
    p.put(p.b - 2.5, subida(2.5), .7)
@pista(T_QUENTE + 2.0, T_CANTO - .3, 'T4 revelação do Otávio: drone + cordas', -22, .5, 1.5, .3)
def _(p):
    dur = p.b - p.a; p.put(p.a, pad(31, dur, corte=280, at=2.0), 1); acorde(p, p.a, [43, 46, 50], cordas, dur, .25, at=4.0, corte=1000)
    for t in np.arange(p.a, p.b, 60 / 66): p.put(t, coracao(.7), .55)
    p.put(T_IGUAL, taiko(1), 1); p.put(T_IGUAL, prato(1, 3.5), .5); acorde(p, T_IGUAL, [55, 58, 62, 67], cordas, p.b - T_IGUAL, .2, at=1.5, corte=1800)

# T4b · A ONÇA — auge: taikos, ronco, cordas dissonantes, batimento disparado; para seco quando ele para de lutar
@pista(T_CANTO, T_LUTAR + .1, 'T4 onça: auge (taikos + dissonância)', -19, .3, .2, .05)
def _(p):
    dur = p.b - p.a; p.put(p.a, pad(29, dur, corte=260, at=.5), 1)
    acorde(p, p.a + 2, [41, 42, 48], cordas, dur - 2, .28, at=3.0, corte=1200); acorde(p, p.a + 14, [53, 54, 60], cordas, dur - 14, .18, at=4.0, corte=2000)
    for t in np.arange(p.a, p.b, 60 / 130): p.put(t, coracao(.8), .55)
    bt = 60 / 140; k = 0; t = p.a + 3
    while t < p.b:
        if k % 4 == 0: p.put(t, taiko(1), 1)
        if k % 4 == 3: p.put(t, tom(38), .7, .3)
        if k % 16 == 0: p.put(t, prato(), .3)
        t += bt; k += 1

# 505–544: silêncio quase total (só batimento do gambá e respiração — ficam nos efeitos) → FLASH

# invasão — pulso grave baixinho por baixo das botas e do rádio
@pista(T_LANT, T_DIG - .2, 'invasão: pulso grave', -26, .3, .3, .6)
def _(p):
    p.put(p.a, pad(36, p.b - p.a, corte=380, at=.5), .8)
    for k, t in enumerate(np.arange(p.a, p.b, 60 / 120)): p.put(t, pulso(36), .7 if k % 2 == 0 else .4)

# T5a · A RESOLUÇÃO — emoção: piano sozinho baixinho, cordas entram, sobe no "Guilherme" da Karen
@pista(T_DIG, T_3SEM, 'T5 resolução: piano + cordas crescendo', -22, .5, 1.5, 1.2)
def _(p):
    prog = [[45, 60, 64, 69], [41, 60, 65, 69], [36, 60, 64, 67], [43, 59, 62, 67]]
    def c(t0, c, bt):
        ac = prog[c % 4]; forte = t0 >= T_GUI - 2
        p.put(t0, piano(ac[0], 4 * bt), .5)
        for k, m in enumerate([ac[1], ac[2], ac[3], ac[2] + 12, ac[3], ac[2]]): p.put(t0 + k * bt * 2 / 3, piano(m + 12, 2.2), .25 if not forte else .3, .3 * np.sin(k))
        if t0 > p.a + 8: acorde(p, t0, ac[1:], cordas, 4 * bt, .16 if not forte else .26, at=1.0, corte=2400 if forte else 1600)
        if forte: p.put(t0, cordas(ac[0] + 12, 4 * bt, at=.8, corte=1200), .25)
    p.bater(66, c)

# T5b · DEPOIS — T5 baixa (só piano e pad); para antes da fala do Otávio (silêncio total até 2 s depois)
@pista(T_3SEM, T_MAE - .3, 'T5 depois: piano baixo', -25, .5, .8, 1.0)
def _(p):
    p.put(p.a, pad(45, p.b - p.a, corte=600, at=2.0), .6)
    mel = [69, 72, 76, 74, 72, 69, 67, 69]
    for k, t in enumerate(np.arange(p.a + .5, p.b - 1, 60 / 66 * 2)): p.put(t, piano(mel[k % 8], 3), .35, .2 * np.sin(k))

# T2c · FINAL E CTA — o leve volta (Sol maior, 116 bpm), mais cheio nos botões, para no latido do Major
@pista(FIM_MAE + 2.0, DUR - .3, 'T2 final + CTA: leve que cresce', -20, .25, .8, 2.0)
def _(p):
    prog = [[43, 59, 62, 67], [40, 59, 64, 67], [36, 60, 64, 67], [38, 57, 62, 66]]
    def c(t0, c, bt):
        ac = prog[c % 4]; forte = t0 >= T_CTA
        for k in range(8): p.put(t0 + k * bt / 2, pluck(ac[1 + k % 3] + 12, .35, bril=1.2), .3, (k % 2 - .5) * .8)
        p.put(t0, piano(ac[1] + 12, 2), .3); p.put(t0 + 2 * bt, piano(ac[2] + 12, 2), .25)
        p.put(t0, baixo(ac[0], 2 * bt, corte=400), .6); p.put(t0 + 2 * bt, baixo(ac[0] + 7, 2 * bt, corte=400), .5)
        if forte:
            for k in range(4): p.put(t0 + k * bt, bumbo(.8), .8)
            for k in (1, 3): p.put(t0 + k * bt, palma(), .55)
            for k in range(8): p.put(t0 + k * bt / 2 + bt / 4, chimbal(.6), .3, .3)
            for k in range(8): p.put(t0 + k * bt / 2, marimba([79, 83, 86, 83][k % 4], .4), .3, .4)
        else:
            for k in (1, 3): p.put(t0 + k * bt, aro(.6), .4)
    p.bater(116, c)
# ---------- fecha tudo ----------
print('músicas:')
for p in PISTAS: fecha(p)
print('reverb...')
wL = reverb(REV_L, 0); wR = reverb(REV_R, 1)
L = MIX_L + wL * .9; R = MIX_R + wR * .9
L = hp(L, 35); R = hp(R, 35)
pk = max(np.abs(L).max(), np.abs(R).max(), 1e-9); g = .89 / pk; L *= g; R *= g
pcm = (np.clip(np.stack([L, R], 1), -1, 1) * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(len(PISTAS), 'músicas →', sys.argv[1])
