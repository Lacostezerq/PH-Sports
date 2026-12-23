# Trilhas de "E se você trocasse de corpo todo dia?" — versão 2: ~25 músicas diferentes, uma para cada momento,
# todas sintetizadas do zero aqui (sem direitos autorais): piano, piano elétrico, violão dedilhado, marimba, caixinha de música,
# cordas, metais, sintetizadores, baixo e bateria (bumbo, caixa, palmas, chimbal, tons, pratos), com reverb e eco.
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

T_DIA1 = F('dia um'); T_PONTO = F('mas foi no ponto'); T_OBRIG = F('obrigada moço') - 1.0
T_ENOITE = F('naquela noite') - .2; T_DIA2 = 124.9; T_ESTOQUE = F('estoque crítico') - 1.5; T_IDEIA = F('até que ele teve') ; T_DROP = F('gente eu sei') + 6.0
T_N2 = F('e quando foi dormir'); T_DIA3 = F('dia três'); T_NING = F('mas o guilherme descobriu'); T_ESC = F('na escola todo mundo')
T_N3 = F('o guilherme levou o formulário'); T_DIA4 = F('dia quatro'); T_ASS = F('e o guilherme no corpo da mãe'); T_DIA5 = F('dia cinco')
T_DECIDE = F('o guilherme fez o que'); T_DORME = F('dormiu a tarde inteira'); T_DIA6 = F('dia seis'); T_ELE = F('é ele mesmo')
T_MEM = F('e aí a memória'); T_ANA = F('dona ana a senhora'); T_DIA7 = F('dia sete'); T_FILA = F('na porta do quarto') - .4
T_DOM = F('como um dominó') - 1.4; T_SEIS = F('seis corpos seis'); T_VALEU = F('valeu rafa'); T_LIC = F('o guilherme nunca contou')
T_ESP = F('e agora é com você'); T_FIC = F('e essa parte não'); T_LIKE = F('deixa o like') - 2.0

# 1 · ABERTURA — mistério: drone, relógio, caixinha de música e um coração
@pista(0, 29.6, 'abertura: mistério (caixinha + relógio + coração)', -23, .45, .2, .4)
def _(p):
    p.put(0, pad(38, 29.6, corte=500, at=2.0), .9, -.3); p.put(0, pad(45, 29.6, corte=700, at=3.0), .6, .3)
    mel = [74, 77, 81, 76, 74, 72, 69, 76]; bt = .75
    for k in range(int(29 / bt)):
        t = k * bt; p.put(t, tique(.8 if k % 2 == 0 else .55), 1, .4 if k % 2 else -.4)
        if k % 2 == 0 and t > 2: p.put(t, sino(mel[(k // 2) % 8], 2.5), .35, .2)
    for t in np.arange(16, 29, 1.0): p.put(t, coracao(), .7)
    p.put(24.5, subida(4.5), 1.0)

# 2 · DIA 1 — manhã do Valdir: comédia com marimba, pizzicato e percussão leve (112 bpm, Dó maior)
@pista(T_DIA1 - .2, 74.4, 'dia 1: comédia (marimba + pizzicato)', -21, .18, .3, .5)
def _(p):
    prog = [[48, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62]]
    mel = [[72, 76, 79, 76, 74, 72, 74, 76], [72, 69, 72, 76, 74, 72, 69, 67], [69, 72, 77, 76, 74, 72, 69, 72], [71, 74, 79, 77, 76, 74, 71, 67]]
    def c(t0, c, bt):
        ac = prog[c % 4]
        for k in range(8):
            t = t0 + k * bt / 2
            p.put(t, pluck(ac[0] if k % 4 == 0 else ac[0] + 7 if k % 4 == 2 else ac[1 + k % 3], .35, bril=.6), .45 if k % 2 == 0 else .3, -.3)
            if c >= 1: p.put(t, marimba(mel[c % 4][k] + (12 if c % 8 >= 4 and k % 2 else 0), .6), .5, .35)
            p.put(t + bt / 4, shaker(.7), .5, .5)
        for k in (0, 2): p.put(t0 + k * bt, bumbo(.8), 1)
        for k in (1, 3): p.put(t0 + k * bt, aro(.9), .7, .1)
    p.bater(112, c)

# 3 · ÔNIBUS — o caos: funk com baixo saltado, palmas e metais (124 bpm, Fá)
@pista(74.4, T_PONTO, 'ônibus: caos funk (baixo + metais)', -20, .15, .05, .3)
def _(p):
    bl = [41, 0, 41, 53, 0, 51, 41, 0, 44, 0, 46, 0, 48, 0, 46, 44]
    def c(t0, c, bt):
        for k in range(16):
            t = t0 + k * bt / 4
            if bl[k]: p.put(t, baixo(bl[k] + (5 if c % 2 else 0), .18, curto=True, corte=900), .9)
            p.put(t, chimbal(.6 if k % 2 else .9), .45, .3)
        for k in (0, 2.5): p.put(t0 + k * bt, bumbo(1), 1)
        for k in (1, 3): p.put(t0 + k * bt, palma(), .8); p.put(t0 + k * bt, caixa(.7), .5)
        for k, off in enumerate((.5, 1.75, 3.5)): acorde(p, t0 + off * bt, [65, 69, 72, 75] if c % 2 == 0 else [70, 74, 77, 80], metal, .25, .22)
    p.bater(124, c)

# 4 · O PONTO DO HOSPITAL — suspense: relógio e pizzicato tenso (Lá menor), até ele esperar
@pista(T_PONTO, T_OBRIG, 'ponto do hospital: suspense (relógio + pizz)', -23, .3, .2, .4)
def _(p):
    bt = 60 / 96; seq = [57, 60, 64, 60, 57, 60, 65, 60, 56, 59, 64, 59, 57, 60, 64, 69]
    p.put(p.a, cordas(45, p.b - p.a, at=2.0, corte=900), .5); p.put(p.a, cordas(52, p.b - p.a, at=3.0, corte=1200), .3)
    t = p.a; k = 0
    while t < p.b:
        p.put(t, pluck(seq[k % 16], .4, bril=.5), .55, (-.4 if k % 2 else .4)); p.put(t, tique(), .5)
        if k % 4 == 0: p.put(t, batida(.8), .6)
        t += bt / 2; k += 1
    p.put(p.b - 3, subida(3), .6)

# 5 · "OBRIGADA, MOÇO" — calor: piano + cordas (Dó maior), "guarda esse número"
@pista(T_OBRIG, T_ENOITE + 1.5, 'obrigada moço: calor (piano + cordas)', -22, .4, .6, 1.2)
def _(p):
    prog = [[48, 64, 67, 72], [43, 62, 67, 71], [45, 64, 69, 72], [41, 65, 69, 72]]; bt = 60 / 76
    def c(t0, c, bt):
        ac = prog[c % 4]; acorde(p, t0, ac[1:], cordas, 4 * bt, .25, at=.8)
        p.put(t0, piano(ac[0], 3), .6)
        for k, m in enumerate([ac[1] + 12, ac[2] + 12, ac[3] + 12, ac[2] + 12]): p.put(t0 + k * bt, piano(m, 2), .35, .3)
    p.bater(76, c)

# 6 · NOITE 1 — canção de ninar de caixinha de música
@pista(T_ENOITE, T_DIA2 - .2, 'noite: caixinha de música', -24, .55, 1.2, .3)
def _(p):
    mel = [76, 79, 84, 83, 79, 76, 74, 76, 79, 81, 79, 76, 74, 72]; bt = .62
    p.put(p.a, pad(48, p.b - p.a, corte=600, at=2), .5)
    for k, m in enumerate(mel * 2): p.put(p.a + 1 + k * bt, sino(m, 2.2), .5, .3 * np.sin(k))

# 7 · DIA 2 — a Bia: pop leve com piano elétrico e arpejo (100 bpm, Sol maior)
@pista(T_DIA2, T_ESTOQUE, 'dia 2: pop leve (piano elétrico + arpejo)', -21, .25, .3, 1.0)
def _(p):
    prog = [[43, 59, 62, 67], [38, 57, 62, 66], [40, 59, 64, 67], [36, 55, 60, 64]]
    def c(t0, c, bt):
        ac = prog[c % 4]; acorde(p, t0, ac[1:], epiano, 2 * bt, .25); acorde(p, t0 + 2 * bt, ac[1:], epiano, 2 * bt, .2)
        p.put(t0, baixo(ac[0], 2 * bt), .7); p.put(t0 + 2.5 * bt, baixo(ac[0], 1.5 * bt), .6)
        for k in range(16): p.put(t0 + k * bt / 4, arpsyn(ac[1 + k % 3] + 12 * (k // 3 % 2), .15), .18, (k % 2 - .5))
        if c >= 1:
            for k in (0, 2.5): p.put(t0 + k * bt, bumbo(.8), .8)
            for k in (1, 3): p.put(t0 + k * bt, caixa(.6), .5)
            for k in range(8): p.put(t0 + k * bt / 2, chimbal(.5), .4, .3)
    p.bater(100, c)

# 8 · ESTOQUE CRÍTICO — urgência: ostinato em semicolcheias, tambores e cordas graves (96 bpm, Mi menor)
@pista(T_ESTOQUE, T_IDEIA, 'estoque crítico: urgência (ostinato + taiko)', -21, .3, .4, .6)
def _(p):
    seq = [64, 64, 67, 64, 71, 64, 67, 64, 64, 64, 69, 64, 71, 64, 67, 66]; bas = [40, 40, 36, 38]
    def c(t0, c, bt):
        p.put(t0, cordas(bas[c % 4], 4 * bt, at=.3, corte=1200), .6)
        for k in range(16): p.put(t0 + k * bt / 4, arpsyn(seq[k] - 12 + (0 if c % 4 < 2 else 3 * (k % 2 == 0)), .14, corte=1800 + 300 * (c % 4)), .3, .3)
        p.put(t0, taiko(), .9); p.put(t0 + 1.5 * bt, taiko(.6), .7); p.put(t0 + 3 * bt, tom(43), .6)
        for k in range(8): p.put(t0 + k * bt / 2, tique(), .4, -.4)
    p.bater(96, c)

# 9 · A IDEIA / O VÍDEO VIRAL — pop eletrônico que cresce (122 bpm, Lá maior), explode nas 80 mil visualizações
@pista(T_IDEIA, T_N2 + 4.5, 'a ideia: eletrônico que cresce (viral)', -19, .25, .3, 1.2)
def _(p):
    prog = [[45, 61, 64, 69], [40, 59, 64, 68], [42, 61, 66, 69], [38, 57, 62, 66]]
    def c(t0, c, bt):
        ac = prog[c % 4]; forte = t0 >= T_DROP
        if not forte:
            acorde(p, t0, ac[1:], piano, 2 * bt, .3); acorde(p, t0 + 2 * bt, ac[1:], piano, 2 * bt, .25)
            for k in (1, 3): p.put(t0 + k * bt, palma(), .5)
            if t0 + 4 * bt > T_DROP - 4 * bt: p.put(t0, subida(4 * bt), .8)
        else:
            for k in range(4):
                p.put(t0 + k * bt, bumbo(1), 1)
                pump = np.ones(int(bt * SR)); tt = np.arange(len(pump)) / SR; pump -= .7 * np.exp(-tt * 9)
                for m in ac[1:]: s = supersaw(m, bt, corte=3500); s = s[:len(pump)] * pump[:len(s)]; p.put(t0 + k * bt, s, .16, (m % 3 - 1) * .5)
                p.put(t0 + k * bt + bt / 2, chimbal(.8, aberto=True), .3, .3)
            for k in (1, 3): p.put(t0 + k * bt, palma(), .6)
            p.put(t0, baixo(ac[0] - 12, 4 * bt, corte=300), .8)
            for k in range(16): p.put(t0 + k * bt / 4, arpsyn(ac[1 + k % 3] + 12, .12), .2, (k % 2 - .5) * .8)
            if c % 4 == 0: p.put(t0, prato(), .5)
    p.bater(122, c)

# 10 · DIA 3 — o Rafa: lo-fi escuro com swing e chiado de vinil (82 bpm, Dó menor)
@pista(T_DIA3, T_NING, 'dia 3: lo-fi escuro (Rafa)', -21, .3, .5, .8)
def _(p):
    prog = [[36, 63, 67, 70, 74], [32, 63, 67, 70, 72], [29, 63, 65, 68, 72], [31, 62, 65, 67, 71]]
    p.put(p.a, vinil(p.b - p.a), 1.0)
    def c(t0, c, bt):
        ac = prog[c % 4]; acorde(p, t0, ac[1:], epiano, 4 * bt, .2, spread=.6)
        p.put(t0, baixo(ac[0] + 12, 3 * bt, corte=350), .8)
        sw = bt * .58
        for k, kk in enumerate((0, 1.75, 2.5)): p.put(t0 + kk * bt, bumbo(.9), .9)
        for k in (1, 3): p.put(t0 + k * bt + .01, caixa(.7), .55)
        for k in range(4): p.put(t0 + k * bt, chimbal(.6), .35, .3); p.put(t0 + k * bt + sw, chimbal(.4), .3, .3)
    p.bater(82, c)

# 11 · O QUE NINGUÉM SABIA — piano triste sozinho (Lá menor, 70 bpm)
@pista(T_NING, T_ESC, 'o que ninguém sabia: piano triste', -22, .45, .8, 1.2)
def _(p):
    prog = [[45, 57, 64, 69, 72], [41, 57, 60, 65, 69], [36, 55, 60, 64, 67], [40, 56, 59, 64, 68]]
    mel = [76, 74, 72, 71, 72, 69, 71, 72, 76, 77, 76, 74, 72, 71, 69, 68]
    def c(t0, c, bt):
        ac = prog[c % 4]; p.put(t0, piano(ac[0], 4 * bt), .6, -.2)
        for k in range(8): p.put(t0 + k * bt / 2, piano(ac[1 + (k % 4)], 2.0), .22 + .05 * (k == 0), .1)
        for k in range(4): p.put(t0 + k * bt, piano(mel[(c * 4 + k) % 16], 2.5), .38 if k == 0 else .3, .3)
    p.bater(70, c)

# 12 · A ESCOLA — lo-fi claro com violão (88 bpm, Fá maior com sétimas)
@pista(T_ESC, T_N3, 'escola: lo-fi claro (violão)', -21, .3, .6, .8)
def _(p):
    prog = [[41, 64, 69, 72, 76], [40, 62, 67, 71, 74], [38, 60, 65, 69, 72], [36, 59, 64, 67, 71]]
    p.put(p.a, vinil(p.b - p.a, .7), 1.0)
    def c(t0, c, bt):
        ac = prog[c % 4]; acorde(p, t0, ac[1:4], epiano, 4 * bt, .16)
        for k in range(8): p.put(t0 + k * bt / 2 + (bt * .08 if k % 2 else 0), pluck(ac[1 + (k * 3) % 4] + 12, .8, bril=1.2), .3, (k % 3 - 1) * .5)
        p.put(t0, baixo(ac[0] + 12, 2 * bt, corte=400), .7); p.put(t0 + 2 * bt, baixo(ac[0] + 19, 2 * bt, corte=400), .6)
        for k in (0, 2.5): p.put(t0 + k * bt, bumbo(.7), .8)
        for k in (1, 3): p.put(t0 + k * bt, aro(.7), .6)
        for k in range(8): p.put(t0 + k * bt / 2, shaker(.6), .4, .4)
    p.bater(88, c)

# 13 · NOITE 3 — pulso grave e coração
@pista(T_N3, T_DIA4, 'noite 3: pulso grave', -24, .4, .8, .3)
def _(p):
    p.put(p.a, pad(36, p.b - p.a, corte=420, at=2), 1.0); p.put(p.a, pad(43, p.b - p.a, corte=500, at=3), .6)
    for t in np.arange(p.a + 1, p.b - .5, .95): p.put(t, coracao(), .8)

# 14 · DIA 4 — Dona Sônia: valsa cansada com violão e flauta (3/4, Ré maior)
@pista(T_DIA4, T_ASS, 'dia 4: valsa com violão e flauta (Sônia)', -21, .35, .4, 1.0)
def _(p):
    prog = [[38, 62, 66, 69], [33, 61, 64, 69], [35, 62, 66, 71], [31, 62, 67, 71]]; bt = 60 / 96; t0 = p.a; c = 0
    mel = [78, 76, 74, 76, 78, 81, 79, 78, 76, 74, 73, 74]
    while t0 < p.b:
        ac = prog[c % 4]; p.put(t0, pluck(ac[0] + 12, 1.2), .6, -.2)
        p.put(t0 + bt, pluck(ac[1], .7) + pluck(ac[2], .7) * .8, .35, .2); p.put(t0 + 2 * bt, pluck(ac[2], .7) + pluck(ac[3], .7) * .8, .3, .3)
        if c % 2 == 1 and c > 1: p.put(t0, flauta(mel[(c * 2) % 12], 2.6 * bt), .22, .2)
        t0 += 3 * bt; c += 1

# 15 · A ASSINATURA E O ABRAÇO — cinema: piano + cordas que crescem até o "respeito" (Si bemol)
@pista(T_ASS, T_DIA5 - 1.4, 'assinatura e abraço: cordas que crescem', -20, .45, .8, 1.2)
def _(p):
    prog = [[34, 58, 62, 65], [29, 57, 60, 65], [31, 58, 62, 67], [27, 58, 63, 67]]; T_ABR = F('abraço desajeitado')
    def c(t0, c, bt):
        ac = prog[c % 4]; cres = min(1.0, .35 + (t0 - p.a) / (p.b - p.a) * 1.1)
        acorde(p, t0, ac[1:], cordas, 4 * bt, .22 * cres, at=.6); p.put(t0, cordas(ac[0] + 12, 4 * bt, at=.6, corte=1200), .35 * cres)
        for k in range(8): p.put(t0 + k * bt / 2, piano(ac[1 + k % 3] + 12 + (12 if k % 4 == 3 else 0), 1.8), .25, .25)
        if t0 >= T_ABR - 4 * bt: p.put(t0, taiko(.6), .4 * cres); acorde(p, t0, [m + 12 for m in ac[1:]], cordas, 4 * bt, .16, at=.4)
    p.bater(72, c)

# 16 · DIA 5 — Helena exausta: ambiente frio com pulso lento e gotas de sino (Fá menor)
@pista(T_DIA5 - .4, T_DECIDE, 'dia 5: ambiente exausto (Helena)', -22, .5, .4, 1.0)
def _(p):
    p.put(p.a, pad(41, p.b - p.a, corte=700, at=2), .8, -.3); p.put(p.a, pad(48, p.b - p.a, corte=900, at=3), .5, .3); p.put(p.a, pad(56, p.b - p.a, corte=1100, at=4), .3)
    for t in np.arange(p.a, p.b, 60 / 68): p.put(t, baixo(29, .4, curto=True, corte=200), .9)
    for k, t in enumerate(np.arange(p.a + 2, p.b - 1, 3.1)): p.put(t, sino([72, 75, 79, 80, 77][k % 5], 3), .25, np.sin(k) * .6)

# 17 · A DECISÃO — marimba que acelera e clareia (Lá bemol maior, 104 bpm) e o sono
@pista(T_DECIDE, T_DIA6 - .5, 'a decisão: marimba esperançosa', -21, .3, .5, 1.0)
def _(p):
    prog = [[44, 60, 63, 68], [39, 58, 63, 67], [41, 60, 65, 68], [37, 56, 61, 65]]
    def c(t0, c, bt):
        if t0 > T_DORME + 1:   # dormiu: só caixinha
            for k in range(4): p.put(t0 + k * bt, sino([80, 79, 75, 72][k], 2.0), .3)
            return
        ac = prog[c % 4]
        for k in range(8): p.put(t0 + k * bt / 2, marimba(ac[1 + (k * 2) % 3] + 12, .5), .45, (k % 2 - .5))
        acorde(p, t0, ac[1:], pad, 4 * bt, .2, corte=1800, at=.3)
        p.put(t0, baixo(ac[0], 4 * bt, corte=300), .6)
        if c >= 2:
            for k in (0, 2): p.put(t0 + k * bt, bumbo(.6), .6)
            for k in range(8): p.put(t0 + k * bt / 2, shaker(.6), .35)
    p.bater(104, c)

# 18 · DIA 6 — o hospital estranho: sinos desafinados e cordas em trêmulo; corte seco no "é ele mesmo"
@pista(T_DIA6 - .3, T_ELE - .05, 'dia 6: mistério estranho', -22, .5, .5, .05)
def _(p):
    d = p.b - p.a; t = T(d)
    for m, g in [(52, .4), (53, .25), (64, .15)]: s = cordas(m, d, at=3, corte=2000); p.put(p.a, s * (.6 + .4 * np.sin(2 * np.pi * 7 * T(d)[:len(s)])), g)
    for k, tt in enumerate(np.arange(p.a + 1, p.b - .5, 1.7)): p.put(tt, sino(76 + [0, 1, 6, -1][k % 4], 2.5) * 1, .2, np.sin(k * 2) * .7)
    bt = 1.0
    tt = p.a
    while tt < p.b: p.put(tt, batida(.7), .5); bt = max(.42, bt * .97); tt += bt

# 19 · A REVELAÇÃO — coração lento + grave fundo + cordas que incham (Si bemol menor)
@pista(T_ELE + 1.6, T_ANA - .1, 'revelação: coração e cordas graves', -21, .5, 1.0, 1.0)
def _(p):
    p.put(p.a, pad(34, p.b - p.a, corte=300, at=2), 1.0)
    for tt in np.arange(p.a, p.b - .5, 60 / 62): p.put(tt, coracao(), .9)
    for k, tt in enumerate(np.arange(p.a, p.b - 4, 6.0)):
        ac = [[58, 61, 65], [54, 58, 61], [56, 60, 63], [53, 56, 60]][k % 4]; acorde(p, tt, ac, cordas, 6.0, .25, at=2.5)

# 20 · O RAFA CHEGA — terno: piano e violoncelo, cresce no abraço (Fá maior, 72 bpm)
@pista(T_ANA + 6.0, T_DIA7 - .4, 'o Rafa chega: piano e violoncelo', -21, .45, 2.0, 1.0)
def _(p):
    prog = [[41, 60, 65, 69], [36, 60, 64, 67], [38, 57, 62, 65], [34, 58, 62, 65]]; mel = [57, 60, 62, 60, 57, 55, 53, 55, 57, 58, 60, 62, 65, 64, 62, 60]; T_ABR = F('abraçou ele o mesmo')
    def c(t0, c, bt):
        ac = prog[c % 4]; p.put(t0, piano(ac[0], 4 * bt), .5)
        for k in range(4): p.put(t0 + k * bt, piano(ac[1 + k % 3] + 12, 2.0), .28, .2)
        if c >= 2: p.put(t0, cordas(mel[(c * 2) % 16] - 12, 2 * bt, at=.4, corte=1500), .35, -.2); p.put(t0 + 2 * bt, cordas(mel[(c * 2 + 1) % 16] - 12, 2 * bt, at=.4, corte=1500), .35, -.2)
        if t0 > T_ABR - 2 * bt: acorde(p, t0, ac[1:], cordas, 4 * bt, .2, at=.8)
    p.bater(72, c)

# 21 · DIA 7 — esperança orquestral: cordas em ostinato, piano e glockenspiel (Ré maior, 92 bpm)
@pista(T_DIA7 - .2, T_DOM, 'dia 7: esperança orquestral', -20, .4, 1.5, .8)
def _(p):
    prog = [[38, 62, 66, 69], [33, 61, 64, 69], [35, 62, 66, 71], [31, 59, 62, 67]]; mel = [78, 81, 83, 81, 78, 76, 74, 76]
    def c(t0, c, bt):
        ac = prog[c % 4]; acorde(p, t0, ac[1:], cordas, 4 * bt, .2, at=.5)
        for k in range(8): p.put(t0 + k * bt / 2, cordas(ac[0] + 12, bt / 2 * .9, at=.02, corte=1600), .25)
        for k in range(4): p.put(t0 + k * bt, piano(ac[1 + k % 3] + 12, 1.8), .25, .3)
        if t0 >= T_FILA: p.put(t0, sino(mel[c % 8], 2.0), .35, .3); p.put(t0 + 2 * bt, sino(mel[(c + 3) % 8], 2.0), .3, -.3)
        if t0 >= T_FILA + 8:
            for k in (0, 2): p.put(t0 + k * bt, bumbo(.6), .6)
            for k in (1, 3): p.put(t0 + k * bt, palma(.6), .35)
    p.bater(92, c)

# 22 · OS DOMINÓS — épico: tambores, cordas em colcheias e metais até "seis corpos" (Ré menor → Fá)
@pista(T_DOM, T_VALEU + 2.0, 'dominós: épico (tambores + metais)', -19, .35, .5, 1.5)
def _(p):
    prog = [[38, 62, 65, 69], [34, 62, 65, 70], [36, 60, 64, 67], [41, 60, 65, 69]]
    def c(t0, c, bt):
        ac = prog[c % 4]; fim = t0 >= T_SEIS - .3
        for k in range(8): p.put(t0 + k * bt / 2, cordas(ac[0], bt / 2 * .9, at=.02, corte=1400), .35)
        acorde(p, t0, ac[1:], cordas, 4 * bt, .22, at=.3)
        for k in (0, 1.5, 2, 3): p.put(t0 + k * bt, taiko(.9), .8)
        p.put(t0 + 3.5 * bt, tom(50, .7), .5); p.put(t0 + 3.75 * bt, tom(47, .7), .5)
        if c >= 2: acorde(p, t0, [m - 12 for m in ac[1:]], metal, 1.5 * bt, .22); acorde(p, t0 + 2 * bt, [m - 12 for m in ac[1:]], metal, 1.5 * bt, .2)
        if fim and c % 2 == 0: p.put(t0, prato(), .6)
    p.bater(100, c)

# 23 · LIÇÃO — reflexão com piano e pad (Dó maior), o espelho escuro, a parte que não é ficção
@pista(T_LIC - .3, T_ESP, 'lição: piano reflexivo', -22, .45, 1.0, .8)
def _(p):
    prog = [[48, 64, 67, 72], [43, 62, 67, 71], [45, 60, 64, 69], [41, 60, 65, 69]]
    def c(t0, c, bt):
        ac = prog[c % 4]; acorde(p, t0, ac[1:], pad, 4 * bt, .2, corte=1200)
        for k in range(8): p.put(t0 + k * bt / 2, piano(ac[1 + (k * 2) % 3] + 12, 1.6), .25, (k % 2 - .5) * .6)
    p.bater(80, c)
@pista(T_ESP, T_FIC, 'espelho: pad escuro', -23, .6, .6, .8)
def _(p):
    p.put(p.a, pad(45, p.b - p.a, corte=600, at=1.5), .8); p.put(p.a, pad(52, p.b - p.a, corte=800, at=2), .5); p.put(p.a, pad(60, p.b - p.a, corte=1000, at=3), .3)
    for k, tt in enumerate(np.arange(p.a + 1, p.b - 1, 2.0)): p.put(tt, sino([69, 72, 76, 74][k % 4], 2.5), .2)

# 24 · NÃO É FICÇÃO — pop animado e luminoso para o pedido (110 bpm, Sol maior) e o final com tudo
@pista(T_FIC, DUR - .2, 'chamada final: pop animado', -19, .3, .8, 2.5)
def _(p):
    prog = [[43, 59, 62, 67], [40, 59, 64, 67], [36, 60, 64, 67], [38, 57, 62, 66]]
    def c(t0, c, bt):
        ac = prog[c % 4]; forte = t0 >= T_LIKE
        acorde(p, t0, ac[1:], piano, 2 * bt, .26); acorde(p, t0 + 2 * bt, ac[1:], piano, 2 * bt, .22)
        p.put(t0, baixo(ac[0], 2 * bt, corte=400), .7); p.put(t0 + 2 * bt, baixo(ac[0] + 7, 2 * bt, corte=400), .6)
        for k in range(8): p.put(t0 + k * bt / 2, pluck(ac[1 + k % 3] + 12, .4, bril=1.4), .25, (k % 2 - .5) * .8)
        for k in range(4): p.put(t0 + k * bt, bumbo(.9 if forte else .7), .9)
        for k in (1, 3): p.put(t0 + k * bt, palma(), .6 if forte else .45)
        for k in range(8): p.put(t0 + k * bt / 2 + bt / 4, chimbal(.7, aberto=forte), .3, .3)
        if forte: acorde(p, t0, [m + 12 for m in ac[1:]], supersaw, 4 * bt, .07, corte=3000)
        if forte and c % 4 == 0: p.put(t0, prato(), .5)
    p.bater(110, c)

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
