# Efeitos sonoros e as cinco trilhas de "E se você ficasse bilionário?" — tudo gerado do zero (sem direitos autorais).
# T1 mistério (caixinha de música + grave), T2 cotidiano (lo-fi), T3 investigação (pulso + arpejo), T4 coração (piano + cordas),
# T5 viral/ação (synth rápido + bateria). Os tempos vêm das palavras da narração (transcript_final.json) e da camada de tela (ui_bil.mjs).
# Uso: python3 -I ferramentas/efeitos_bil.py assets/audio/efeitos.wav assets/audio/musica.wav
import sys, os, json, subprocess, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(AQUI)
src = open(os.path.join(AQUI, 'efeitos_foco.py')).read().replace("'DUR = 747.0'", "'DUR = 680.5'")
exec(src.split('\nEV = []')[0])

# ---------- tempos das palavras ----------
WS = json.load(open(os.path.join(PROJ, 'assets', 'audio', 'transcript_final.json')))
LIN = {}
for w in WS: LIN.setdefault(w['linha'], []).append(w)
def W(l, i=None, campo='start'):
    A = LIN[l]
    if i is None: return A[0]['start'] if campo == 'start' else A[-1]['end']
    return A[min(i, len(A) - 1)][campo]
def FIM(l): return W(l, None, 'end')
UI = json.loads(subprocess.run(['node', '-e', 'import("./ui_bil.mjs").then(m=>{const W=require("./assets/audio/transcript_final.json");console.log(JSON.stringify(m.envUI(W).SFX))})'], cwd=PROJ, capture_output=True, text=True, check=True).stdout)

# ---------- sons novos ----------
def chhk():   # flash de negativo virando positivo
    d = .55; t = T(d); return ruido(d, 1500, 11000) * np.exp(-t * 7) * 1.1 + np.sin(2 * np.pi * np.cumsum(2400 * np.exp(-t * 6) + 300) / SR) * np.exp(-t * 6) * .25
def obturador(): return S(clique() * 1.2, np.concatenate([np.zeros(int(.07 * SR)), clique() * .9]), ruido(.12, 600, 3000) * env(.12, .002, .03) * .5)
def fogo(d):
    t = T(d); x = ruido(d, 200, 1600) * (.5 + .3 * np.sin(t * 2.3)) * .35
    g = (rng.random(len(t)) < .0016).astype(float); x += banda(np.convolve(g, np.exp(-np.arange(300) / 40), 'same') * rng.choice([-1, 1], len(t)), 1500, 8000) * 1.3
    return x * np.minimum(1, t / .4) * np.minimum(1, (d - t) / .3)
def teclas(d):
    out = np.zeros(int((d + .3) * SR)); k = 0.0
    while k < d: s = S(ruido(.05, 1500, 7000) * env(.05, .001, .008) * 1.1, seno(rng.uniform(380, 520), .05, .001, .01) * .4); i = int(k * SR); out[i:i + len(s)] += s; k += rng.uniform(.05, .09)
    s = seno(3400, .5, .001, .25) * .25; i = int(d * SR); out[i:i + len(s)] += s[:len(out) - i]   # "ding" do fim da linha
    return out
def risco(): t = T(.45); return ruido(.45, 1200, 6000) * (.6 + .4 * np.sin(t * 2 * np.pi * 9)) * np.sin(np.pi * t / .45) * .8
def swell(d=2.2): t = T(d); return (sum(np.sin(2 * np.pi * f * t) for f in [110, 165, 220, 330]) * .15 + ruido(d, 300, 2500) * .2) * (t / d) ** 2 * np.minimum(1, (d - t) / .08)
def rasgo(d=.7): t = T(d); x = ruido(d, 800, 7000) * (.5 + .5 * (rng.random(len(t)) < .3)); return x * np.sin(np.pi * t / d) ** .5 * .9
def pssst(): t = T(1.1); return ruido(1.1, 2000, 9000) * np.exp(-t * 2.5) * np.minimum(1, t / .02) * .7 + seno(90, 1.1, .002, .08) * .5
def fita_para(d=1.0): t = T(d); f = 220 * (1 - t / d) ** 2 + 20; return banda(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .3, 60, 2500) * (1 - t / d)
def tapa(): return S(ruido(.15, 500, 5000) * env(.15, .001, .03) * 1.3, seno(160, .12, .001, .04) * .6)
def bip(f=1200): return seno(f, .12, .002, .05)
def alarme(d): t = T(d); return np.sin(2 * np.pi * 880 * t) * (np.sin(t * 2 * np.pi * 1.5) > 0) * .18 * np.minimum(1, t / .2) * np.minimum(1, (d - t) / .2)
def multidao(d): return risadas(d) * .5 + ruido(d, 300, 2400) * .25
def zumbido_lab(d): t = T(d); return (np.sin(2 * np.pi * 120 * t) * .1 + np.sin(2 * np.pi * 240 * t) * .04 + ruido(d, 200, 900) * .1)
def nota_piano(m, d=2.5): f = 440 * 2 ** ((m - 69) / 12); t = T(d); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / .006) * np.exp(-t * 1.1)

EV = []
def ev(t, sig, g=1.0, pan=0.0): EV.append((t, sig, g, pan))
# ---------- sons da camada de tela ----------
UIS = {'clique': lambda d: obturador(), 'tique': lambda d: tique(), 'teclas': lambda d: teclas(d), 'tum': lambda d: tum(), 'swell': lambda d: swell(), 'risco': lambda d: risco(),
       'pop': lambda d: pop(), 'caneta': lambda d: caneta(d), 'vidro': lambda d: vidro(1.0)}
UIG = {'clique': .55, 'tique': .25, 'teclas': .35, 'tum': .7, 'swell': .45, 'risco': .45, 'pop': .35, 'caneta': .4, 'vidro': .5}
for e in UI: ev(e[0], UIS[e[1]](e[2] if len(e) > 2 else 1.0), UIG[e[1]])

# ---------- ambientes (bem baixos) ----------
AMBIENTES = [(0, 40.4, 'sala', .4), (40.5, 51.7, 'parado', .45), (57.0, 113.2, 'sala', .4), (113.3, 145.0, 'sala', .3), (145.0, 150.6, 'onibus', .35), (150.6, 170.0, 'sala', .35),
  (170.0, 206.2, 'cidade', .3), (208.7, 237.1, 'parado', .5), (237.2, 276.6, 'sala', .35), (276.7, 313.0, 'cidade', .35), (313.1, 357.5, 'grilos', .4),
  (357.6, 501.3, 'ventilador', .35), (501.4, 593.5, 'sala', .3), (593.6, 610.2, 'cidade', .3), (610.3, 631.7, 'ventilador', .35), (631.7, 666.3, 'sala', .35), (666.4, 673.5, 'grilos', .3)]
def tics(a, b, n, g=.22):
    for k in range(n): ev(a + (b - a) * k / max(1, n - 1), tique(), g)
# ---------- ato A: a herança ----------
ev(W(0, 0) + .3, clack(), .45)
ev(W(0, 29), passos(4, .55), .45)
ev(W(0, 38), risco(), .3)
ev(W(0, 61), congela(), .5)
ev(W(1, 8), whoosh(), .4); ev(W(1, 8), dundun(), .4)
ev(W(2, 0), swell(2.0), .3); ev(W(2, 6), ting(), .4); ev(W(2, 10), caneta(2.2), .4)
ev(W(3, 8), obturador(), .5); ev(W(3, 8) + .02, flash(), .35); ev(W(3, 9), obturador(), .4)
ev(W(3, 14), alarme(2.2), .25); ev(W(3, 22), plop(), .55)
ev(FIM(3) - .5, vidro(.7), .35)
ev(W(4, 3), fita_rebobina(1.8), .5)
# ---------- ato B: a vida antes ----------
ev(W(5, 28), plop(), .5); ev(W(5, 28) + 1.1, plop(), .4)
ev(W(7, 1), porta_auto(), .45)
ev(W(9, 6), ting(), .5)
ev(W(10, 35), swell(2.0), .25)
# ---------- ato C: o número ----------
ev(W(11, 0), chhk(), .55)
for i in [15, 17, 19]: ev(W(11, i), tum(), .5)
ev(W(14, 0), dundun(), .4); ev(W(14, 10), whoosh(), .4)
tics(W(14, 16), W(14, 32), 16)
ev(W(14, 40), brilhos(1.8), .4)
for k in range(8): ev(W(15, 0) + k * .55, plim(), .25, (k % 3 - 1) * .5)
ev(W(15, 17), ding(), .45)
ev(W(16, 13), freio_ar(), .35); ev(W(16, 23), porta_range(), .45)
ev(W(19, 3), brilhos(1.8), .5); ev(W(19, 3), impacto(), .5)
ev(W(20, 14), baque(), .45)
ev(W(21, 0), whoosh(), .4); ev(W(21, 0) + .2, brilhos(2.0), .4)
ev(W(21, 15), plop(), .4); ev(W(21, 22) + .2, clack(), .45)
ev(W(21, 49) + .5, ting(), .5); ev(W(21, 49) + .7, brilhos(1.4), .35)
# ---------- ato D: a fama ----------
for k in range(5): ev(W(22, 0) + k * .35, obturador(), .35, (k % 3 - 1) * .6)
ev(W(22, 6), aplauso(2.6), .3); ev(W(22, 9), obturador(), .45); ev(W(22, 12), whoosh(), .4)
for k in range(12): ev(W(22, 17) + k * .3, notif(), .2, (k % 3 - 1) * .5)
ev(W(23, 0), congela(), .45); ev(W(23, 4), passos(4, .6), .4)
ev(W(24, 15), buzzer(), .3)
ev(W(26, 0), defuum(), .4)
ev(W(27, 0), papel(1.4), .35); ev(W(27, 0) + .2, whoosh(), .3)
ev(W(28, 0), risadas(3.0), .25); ev(W(28, 7), obturador(), .45); ev(W(28, 18), papel(.8), .35)
ev(W(28, 33), multidao(FIM(28) - W(28, 33)), .3)
for k in range(3): ev(W(32, 10) + k * .45, bzz(.3), .35)
ev(W(32, 24), arrasto(.6), .4); ev(W(32, 33), clack(), .45); ev(W(32, 40), bate_porta(), .35)
# ---------- ato E: a queda ----------
ev(W(33, 9), alarme(4.0), .25); ev(W(33, 13), ding(), .5)
ev(W(34, 13), impacto(), .55)
ev(W(36, 4), congela(), .5); ev(W(36, 4) + .3, vidro(.8), .35)
ev(W(36, 10), rasgo(.7), .4); ev(W(36, 12), trava(), .45)
ev(W(36, 17), chhk(), .45); ev(W(36, 22), risco(), .4)
ev(W(37, 9), defuum(), .35)
for k in range(3): ev(W(37, 20) + k * .5, notif(), .25)
ev(W(37, 24) + .3, porta_range(), .45)
for k in range(3): ev(W(37, 44) + .4 + k * 1.1, plop(), .35)
ev(W(38, 4), porta_range(), .45); ev(W(38, 8), papel(.8), .35)
ev(W(40, 34), plop(), .6); ev(W(40, 34), tum(), .4)
# ---------- ato F: as gravações ----------
ev(W(41, 0) + .3, porta_auto(), .45)
ev(W(44, 5), bzz(.4), .35)
ev(W(46, 13), fita_rebobina(2.0), .45)
ev(W(47, 0), bip(1000), .3)
tics(W(47, 20), W(47, 30), 6, .18)
ev(W(49, 3), risco(), .4); ev(W(49, 13), arrasto(.6), .35); ev(W(49, 17), papel(1.0), .35)
ev(W(50, 4), impacto(), .55)
tics(W(51, 0), W(51, 8), 10, .18)
ev(W(52, 0) + .6, tapa(), .5)
for k in range(3): ev(W(52, 30) + k * .35, tapa(), .35)
ev(W(53, 5), bip(600), .3); ev(W(53, 14), plop(), .35)
for k in range(5): ev(W(53, 30) + k * .13, clack(), .3, (k % 3 - 1) * .4)
ev(W(53, 30) + .2, passos_corrida(1.6), .35); ev(W(53, 43), alarme(3.0), .2)
ev(W(55, 0), arrasto(.5), .35); ev(W(55, 12), papel(.8), .35)
ev(W(56, 0) + .4, tapa(), .55); ev(W(56, 6), vidro(1.0), .4)
for k in range(4): ev(W(56, 10) + k * .4, obturador(), .35, (k % 3 - 1) * .6)
# ---------- ato G: a carta ----------
ev(W(57, 0), chhk(), .5)
ev(W(58, 1), arrasto(.6), .35); ev(W(58, 10), clack(), .4)
ev(W(58, 34), vidro(.6), .4); ev(W(58, 34), crocante(), .35); ev(W(58, 38), papel(1.2), .35)
ev(W(59, 10), swell(2.2), .35)
ev(W(60, 6), flash(), .35); ev(W(60, 6), ting(), .4)
ev(W(60, 10), porta_auto(), .4)
tics(W(60, 29), W(60, 33), 10, .2)
ev(W(60, 34), ding(), .5); ev(W(60, 38), ting(), .5)
ev(W(61, 47), tapa(), .55); ev(W(61, 47) + .1, sino(), .4)
ev(W(62, 18), papel(1.0), .35)
ev(W(63, 6), carro_passa(), .35)
# ---------- ato H: o final ----------
for k in range(4): ev(W(64, 9) + k * .7, bzz(.35), .35)
ev(W(64, 18), clique(), .4)
ev(W(66, 0) + .5, rasgo(.8), .4)
tics(W(66, 21), W(66, 27), 18, .15)
ev(W(67, 0), coracao(), .4)
ev(W(69, 5), baque(), .45); ev(W(69, 14), whoosh(), .35)
ev(W(69, 24), zipper(.8), .35); ev(W(69, 27) + .6, clack(), .4)
ev(W(70, 0) + .3, ting(), .35); ev(W(70, 6) + .4, porta_auto(), .45)
ev(W(70, 27), swell(2.0), .3)
ev(W(71, 26), ting(), .5); ev(W(71, 26) + .1, brilhos(1.5), .35)
ev(W(72, 19), pop(), .4)
ev(W(73, 0) + .4, whoosh(), .35); ev(W(73, 0) + 2.27, clique(), .55); ev(W(73, 0) + 2.3, sino(), .45); ev(W(73, 0) + 2.95, pop(), .4)


def musica():
    out = np.zeros(N); N2F = lambda m: 440 * 2 ** ((m - 69) / 12)
    def piano(f, d, br=1.6): t = T(d); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t)) * np.minimum(1, t / .008) * np.exp(-t * br)
    def pad(f, d): t = T(d); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.003 * t) + .3 * np.sin(2 * np.pi * f * .997 * t)) * np.sin(np.pi * np.minimum(1, t / d)) * .5
    def saw(f, d, br=3): t = T(d); return banda(((t * f) % 1 * 2 - 1) * .5 + ((t * f * 1.006) % 1 * 2 - 1) * .5, 80, 4000) * np.minimum(1, t / .01) * np.exp(-t * br)
    def kick(): t = T(.3); return np.sin(2 * np.pi * np.cumsum(60 + 90 * np.exp(-t * 30)) / SR) * np.exp(-t * 9)
    def snare(): return S(ruido(.18, 1500, 7000) * env(.18, .001, .05), seno(200, .1, .001, .04) * .4)
    def hat(): return ruido(.05, 6000, 12000) * env(.05, .001, .012)
    def violao_(f, d): t = T(d); return banda(sum(np.sin(2 * np.pi * f * m * t) / m for m in [1, 2, 3, 4]), 100, 2500) * np.minimum(1, t / .004) * np.exp(-t * 4)
    def cx(f, d=1.4): t = T(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.01 * t)) * np.minimum(1, t / .002) * np.exp(-t * 2.6)
    def put(t0, s, g=1.0):
        i = int(t0 * SR); j = min(N, i + len(s))
        if j > i: out[i:j] += s[:j - i] * g
    def T1(a, b, g=1.0):   # mistério: caixinha de música em menor + grave sustentado + pulso lento
        mel = [69, 72, 76, 75, 74, 72, 71, 68]; t0 = a; k = 0
        while t0 < b - .4: put(t0, cx(N2F(mel[k % 8] + 12)) * .05 * g); t0 += .75; k += 1
        t0 = a
        while t0 < b - .3: put(t0, seno(41, .7, .01, .4) * .3 * g); t0 += 1.5
        put(a, pad(N2F(33), b - a) * .09 * g); put(a, pad(N2F(40), b - a) * .05 * g)
    def T2(a, b, g=1.0):   # cotidiano lo-fi: 85 bpm
        beat = 60 / 85; prog = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]]; t0 = a; c = 0
        while t0 < b - .2:
            ac = prog[c % 4]
            for k in range(8):
                tt = t0 + k * beat / 2
                if tt > b: break
                put(tt, violao_(N2F(ac[k % 4] - 12), .5) * .07 * g)
                if k % 4 == 0: put(tt, kick() * .22 * g)
                if k % 4 == 2: put(tt, snare() * .1 * g)
                put(tt, hat() * .05 * g)
            for m in ac: put(t0, pad(N2F(m), min(4 * beat, b - t0)) * .025 * g)
            t0 += 4 * beat; c += 1
    def T3(a, b, g=1.0):   # investigação: 100 bpm, pulso em semicolcheia no grave + arpejo frio
        beat = .6; prog = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]]; t0 = a; c = 0
        while t0 < b - .2:
            ac = prog[c % 4]
            for k in range(16):
                tt = t0 + k * beat / 4
                if tt > b: break
                put(tt, saw(N2F(ac[0] - 12), .14, 12) * .06 * g)
                if k % 2 == 0: put(tt, cx(N2F(ac[(k // 2) % 3] + 24), .5) * .025 * g)
                if k % 8 == 0: put(tt, kick() * .2 * g)
                if k % 4 == 2: put(tt, hat() * .05 * g)
            for m in ac: put(t0, pad(N2F(m), min(4 * beat, b - t0)) * .02 * g)
            t0 += 4 * beat; c += 1
    def T4(a, b, g=1.0, alegre=False):  # coração: piano + cordas
        beat = 60 / (84 if alegre else 66); prog = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]] if alegre else [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; t0 = a; c = 0
        while t0 < b - .3:
            ac = prog[c % 4]; arp = ac + [ac[0] + 12, ac[1] + 12]
            for m in ac: put(t0, pad(N2F(m - 12), min(4 * beat, b - t0)) * .04 * g)
            for k in range(8):
                tt = t0 + k * beat / 2
                if tt > b - .2: break
                put(tt, piano(N2F(arp[k % 5] + (0 if k % 2 else 12)), 1.8) * (.07 if k % 2 == 0 else .045) * g)
            t0 += 4 * beat; c += 1
    def T5(a, b, g=1.0):   # viral/ação: 128 bpm, synth + bateria cheia
        beat = 60 / 128; prog = [[62, 65, 69], [58, 62, 65], [60, 64, 67], [57, 61, 64]]; t0 = a; c = 0
        while t0 < b - .2:
            ac = prog[c % 4] + [prog[c % 4][0] + 12]
            for k in range(16):
                tt = t0 + k * beat / 4
                if tt > b: break
                put(tt, saw(N2F(ac[(k * 3) % 4] + 12), .18) * .04 * g)
                if k % 4 == 0: put(tt, kick() * .3 * g)
                if k % 8 == 4: put(tt, snare() * .15 * g)
                put(tt, hat() * (.07 if k % 2 else .035) * g)
            put(t0, saw(N2F(prog[c % 4][0] - 12), 4 * beat, 1.2) * .06 * g)
            t0 += 4 * beat; c += 1
    def envolve(a, b, fa=1.0, fb=1.2):
        ia, ib = int(a * SR), int(b * SR); la, lb = int(fa * SR), int(fb * SR)
        seg = out[ia:ib]; seg[:la] *= np.linspace(0, 1, len(seg[:la])); seg[max(0, len(seg) - lb):] *= np.linspace(1, 0, len(seg[max(0, len(seg) - lb):]))
    PARTES = [(T1, 0, W(1, 8) - .05, {'g': .85}, .3, .08), (T5, W(1, 8), FIM(1) + .3, {'g': .7}, .05, .3), (T1, W(2, 0), FIM(3) + .3, {'g': .9}, 1.0, .1),
      (T2, W(5, 0), W(10, 0), {'g': .7}, 1.0, 1.2), (T1, W(10, 30), FIM(10), {'g': .6}, 1.0, 1.0), (T5, W(19, 3), FIM(19) + .3, {'g': .6}, .05, .4),
      (T5, W(21, 0), FIM(22) + .4, {'g': .75}, .3, .1), (T1, W(23, 0) + .1, FIM(26), {'g': .9}, .3, 1.2), (T2, W(27, 0), FIM(28), {'g': .6}, 1.0, .2),
      (T4, W(32, 0), FIM(32), {'g': .6}, 1.0, 1.0), (T3, W(33, 0), FIM(36) + .2, {'g': 1.0}, .2, .1), (T4, W(37, 0), FIM(39) + .5, {'g': .7}, 1.0, 1.2),
      (T1, W(40, 0), FIM(40), {'g': .8}, 1.0, .08), (T3, W(46, 0), W(50, 4) - .05, {'g': .9}, 1.0, .06), (T4, W(51, 0), FIM(54) + .5, {'g': .7}, 1.0, 1.2),
      (T3, W(55, 0), FIM(56) + .4, {'g': .7}, 1.0, 1.0), (T1, W(57, 0), W(59, 0), {'g': .7}, 1.0, .8), (T4, W(59, 0), FIM(63) + .5, {'g': .8}, 1.5, 1.5),
      (T1, W(64, 0), W(66, 0), {'g': .7}, 1.0, .8), (T4, W(66, 0), FIM(68) + .4, {'g': .85}, 1.0, 1.2), (T4, W(69, 0), FIM(71) + .4, {'alegre': True, 'g': .8}, 1.0, 1.0),
      (T4, W(73, 0), 679.6, {'alegre': True, 'g': .9}, .5, 1.5)]
    for f, a, b, kw, fa, fb in PARTES:
        f(a, b, **kw); envolve(a, b, fa, fb)
    return out

def salva(nome, L, R):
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
# Mede a fala (mediana do RMS em janelas de 0,3 s) e abaixa cada trecho dos efeitos que, já com o volume da mixagem (0,30),
# ficaria acima de TETO dB em relação à fala. Envelope suave (ataque 10 ms, soltura 250 ms) pra não "bombear".
def teto(nome, teto_db):
    with wave.open(nome) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float).reshape(-1, 2) / 32768
    with wave.open(os.path.join(PROJ, 'assets', 'audio', 'voz.wav')) as w: v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float).reshape(-1, w.getnchannels()).mean(1) / 32768
    hop = int(.3 * SR); vr = np.array([np.sqrt(np.mean(v[i:i + hop] ** 2)) for i in range(0, len(v) - hop, hop)]); vmed = np.median(vr[vr > 1e-3])
    alvo = vmed * 10 ** (teto_db / 20) / .30
    h = int(.02 * SR); m = np.abs(x).max(1); rms = np.sqrt(np.convolve(m ** 2, np.ones(h) / h, 'same')) + 1e-9
    g = np.minimum(1, alvo / rms); a = np.exp(-1 / (.01 * SR)); r = np.exp(-1 / (.25 * SR)); out = np.empty_like(g); s = 1.0
    gi = g[::32]; o = np.empty_like(gi)
    for i, gv in enumerate(gi): s = (a ** 32) * s + (1 - a ** 32) * gv if gv < s else (r ** 32) * s + (1 - r ** 32) * gv; o[i] = s
    out = np.repeat(o, 32)[:len(g)]; y = x * out[:, None]
    pcm = (np.clip(y, -1, 1) * 32767).astype(np.int16)
    with wave.open(nome, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print(nome, 'teto', teto_db, 'dB · trechos abaixados:', int((out < .97).sum() / SR * 10) / 10, 's')
teto(sys.argv[1], -4.0); teto(sys.argv[2], -6.0)
