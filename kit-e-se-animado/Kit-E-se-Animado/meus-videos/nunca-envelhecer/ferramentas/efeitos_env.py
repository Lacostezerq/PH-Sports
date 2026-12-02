# Efeitos sonoros e as cinco trilhas de "E se você nunca mais envelhecesse?" — tudo gerado do zero (sem direitos autorais).
# T1 mistério (caixinha de música + grave), T2 cotidiano (lo-fi), T3 investigação (pulso + arpejo), T4 coração (piano + cordas),
# T5 viral/ação (synth rápido + bateria). Os tempos vêm das palavras da narração (transcript_final.json) e da camada de tela (ui_env.mjs).
# Uso: python3 -I ferramentas/efeitos_env.py assets/audio/efeitos.wav assets/audio/musica.wav
import sys, os, json, subprocess, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(AQUI)
src = open(os.path.join(AQUI, 'efeitos_foco.py')).read().replace("'DUR = 747.0'", "'DUR = 656.5'")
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
UI = json.loads(subprocess.run(['node', '-e', 'import("./ui_env.mjs").then(m=>{const W=require("./assets/audio/transcript_final.json");console.log(JSON.stringify(m.envUI(W).SFX))})'], cwd=PROJ, capture_output=True, text=True, check=True).stdout)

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
AMBIENTES = [(23.6, 28.6, 'parado', .5), (28.8, 64.4, 'cidade', .3), (64.6, 75.2, 'grilos', .4), (75.2, 101.0, 'sala', .4), (101.0, 127.0, 'cidade', .3), (127.0, 145.4, 'sala', .4),
  (145.4, 160.7, 'grilos', .4), (160.7, 194.0, 'sala', .35), (194.0, 216.8, 'cidade', .35), (216.8, 284.7, 'sala', .45), (284.7, 319.5, 'cidade', .35), (334.4, 351.5, 'cidade', .4),
  (351.5, 371.7, 'ventilador', .35), (371.7, 386.7, 'sala', .35), (386.7, 416.1, 'ventilador', .3), (416.1, 428.9, 'cidade', .45), (428.9, 476.2, 'sala', .4),
  (476.2, 501.7, 'grilos', .4), (501.7, 558.0, 'ventilador', .4), (558.0, 656.0, 'sala', .35)]
# ---------- ato A ----------
ev(W(0, 23) - .1, chhk(), .7); ev(W(0, 23) - .05, flash(), .5)
ev(W(0, 55) + .15, ting(), .45); ev(20.05, ting(), .45)
ev(W(1, 0), fogo(FIM(1) - W(1, 0)), .55); ev(FIM(1) - .05, tum() * .6, .5)
for k, i in enumerate([5, 9, 11]): ev(W(4, i), obturador(), .5); ev(W(4, i) + .02, flash(), .3)
ev(W(4, 33), papel(.8), .3); ev(W(4, 38), chhk(), .7); ev(W(4, 38) + .5, coracao(), .5)
ev(W(5, 0), fogo(FIM(5) - W(5, 0)), .3); ev(W(5, 0), multidao(FIM(5) - W(5, 0)), .3)
ev(W(9, 10), tum() * .6, .45); ev(W(11, 9), ting(), .4); ev(W(11, 18), papel(.9), .35)
# ---------- ato B ----------
for k in range(5): ev(W(12, 0) + k * .3, whoosh(), .25)
ev(W(12, 28), buzzer(), .3); ev(W(12, 38), trava(), .3)
ev(W(15, 1), bip(900), .3); ev(W(16, 20) + .1, fita_para(1.1), .5)
ev(W(17, 3), papel(1.0), .35)
for i in [22, 38, 54]: ev(W(18, i) - .05, chhk(), .55); ev(W(18, i) + .9, toc(), .4)
ev(W(19, 3), coracao(), .45)
ev(W(20, 11), papel(1.0), .35); ev(W(20, 19), fogo(5.0), .35)
ev(W(22, 7), sino(), .55); ev(W(22, 10), papel(1.0), .25)
ev(W(25, 2), papel(.5), .3); ev(W(25, 18), coracao(), .45)
ev(W(26, 0) + .5, portaFecha(), .6); ev(W(26, 0) + .55, sino() * .5, .3)
ev(W(32, 1), nota_piano(57, 3.0), .5); ev(W(32, 1) + .1, nota_piano(64, 3.0), .3)
# ---------- ato C/D ----------
ev(W(33, 34), papel(1.2), .3)
ev(W(35, 36), impacto(), .8); ev(W(35, 36), flash(), .5)
for k in range(26): ev(W(36, 4) + k * .5 * (1 - k * .022), notif(), .2 + k * .008, (k % 3 - 1) * .5)
for p in [W(36, 47), W(36, 47) + .3, W(36, 47) + .6, W(36, 50)]: ev(p, bzz(.3), .35)
ev(W(37, 0) + .1, baque(), .6)
ev(W(38, 5), freio(), .4, .3); ev(W(38, 15), portaFecha(), .4, .3)
ev(W(42, 21), coracao(), .5); ev(W(42, 22) + .6, coracao(), .45)
ev(W(43, 1), caneta(1.4), .4)
for k in range(int((FIM(44) - W(44, 24)) / .35)): ev(W(44, 24) + k * .35, bip(1000 + (k % 3) * 200), .2)
ev(W(45, 1), ding(), .45); ev(W(45, 44), impacto(), .6)
ev(W(46, 5), tum(), .5)
ev(W(47, 2), passos_corrida(4.0), .35)
ev(W(47, 15), porta_range(), .45); ev(W(47, 17), baque(), .35)
ev(W(48, 2), rasgo(), .5)
ev(W(49, 34), nota_piano(52, 3.0), .5); ev(W(49, 34), tum() * .5, .4)
# ---------- ato E ----------
ev(W(50, 5), tapa(), .55)
ev(W(53, 5), chhk(), .4)
ev(W(56, 3), pssst(), .35); ev(W(56, 15), zumbido_lab(FIM(60) - W(56, 15)), .4); ev(W(56, 15), alarme(6.0), .25)
ev(W(57, 0), bip(800), .25)
for k in range(30): ev(W(61, 8) + k * .38, notif(), .18, (k % 3 - 1) * .5)
ev(W(62, 28), tum(), .5)
ev(W(63, 13), pssst(), .6)
for k in range(16): ev(W(63, 13) + .3 + k * .14, notif(), .2, (k % 3 - 1) * .6)
ev(W(64, 14), sino(), .5)
for k in range(4): ev(W(65, 10) + k * .7, toc(), .35)
ev(W(65, 23), ting(), .45); ev(W(66, 8), ting(), .3)
ev(W(68, 5), swell(2.5), .35)
ev(W(69, 7), clack(), .4); ev(W(69, 10), whoosh(), .4)
ev(W(72, 46), acorde_drama(), .4)
ev(W(73, 0), chhk(), .8); ev(W(73, 0), flash(), .6); ev(W(73, 0) + .05, impacto(), .5); ev(W(73, 19), ting(), .45)
ev(W(75, 12), plop(), .55); ev(W(75, 12) + 1.0, sino(), .35)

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
    PARTES = [(T1, 0, W(1, 0), {}), (T1, W(1, 0), FIM(1) - .1, {'g': .5}), (T2, W(2, 0), W(4, 33), {}), (T1, W(4, 38), W(12, 0), {}), (T2, W(12, 0), W(15, 0), {'g': .9}),
      (T4, W(15, 0), W(16, 20) + .2, {'g': .6}), (T1, W(17, 0), W(18, 0), {}), (T3, W(18, 0), FIM(19), {}), (T1, W(20, 0), W(22, 7), {'g': .9}), (T3, W(22, 7), W(30, 32), {'g': .7}),
      (T2, W(33, 0), W(35, 33), {'g': .8}), (T5, W(35, 36) + .6, FIM(36) + .5, {}), (T1, W(37, 0) + .3, W(39, 0), {}), (T3, W(39, 0), W(42, 0), {'g': .9}),
      (T4, W(42, 0), FIM(43), {'g': .7}), (T3, W(44, 0), W(46, 0), {'g': 1.1}), (T5, W(47, 2), W(47, 23), {'g': .7}), (T1, W(47, 23), W(48, 28), {}),
      (T4, W(48, 28), W(53, 0), {'g': .8}), (T1, W(53, 0), FIM(55), {}), (T3, W(56, 0), FIM(60), {'g': 1.1}), (T5, W(61, 0), FIM(63), {'g': .9}),
      (T4, W(64, 0), FIM(68), {'g': .85}), (T4, W(69, 0), FIM(72), {'alegre': True, 'g': .8}), (T4, W(73, 0) + .8, FIM(75) + .3, {'alegre': True, 'g': 1.0})]
    for f, a, b, kw in PARTES:
        f(a, b, **kw); envolve(a, b)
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
