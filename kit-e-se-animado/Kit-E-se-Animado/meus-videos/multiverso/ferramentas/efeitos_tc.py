# Efeitos sonoros e as cinco trilhas de "E se você trocasse de corpo todo dia?" — tudo gerado do zero (sem direitos autorais).
# T1 mistério (piano grave + cordas tensas), T2 épica (percussão + cordas), T3 tensão (drone grave + batimento),
# T4 leve (violão + assobio), T5 emoção (piano + cordas crescendo). O bipe do monitor cresce a cada noite.
# Os tempos vêm das palavras da narração (transcript_final.json), da camada de tela (ui_tc.mjs) e dos planos 3D (src/tc_*.js).
# Uso: python3 -I ferramentas/efeitos_tc.py assets/audio/efeitos.wav assets/audio/musica.wav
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
UI = json.loads(subprocess.run(['node', '-e', 'import("./ui_tc.mjs").then(m=>{const W=require("./assets/audio/transcript_final.json");console.log(JSON.stringify(m.envUI(W).SFX))})'], cwd=PROJ, capture_output=True, text=True, check=True).stdout)

# ---------- sons novos ----------
def bipe(f=1000, d=.13): t = T(d); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .02)
def swell(d=2.2): t = T(d); return (sum(np.sin(2 * np.pi * f * t) for f in [110, 165, 220, 330]) * .15 + ruido(d, 300, 2500) * .2) * (t / d) ** 2 * np.minimum(1, (d - t) / .08)
def sobe(d=1.4): t = T(d); return np.sin(2 * np.pi * np.cumsum(300 + 1400 * (t / d) ** 2) / SR) * .4 * (t / d) * np.minimum(1, (d - t) / .05)
def check(): return S(seno(880, .09, .002, .06) * .5, np.concatenate([np.zeros(int(.07 * SR)), seno(1320, .14, .002, .1) * .5]))
def cartao(): return S(ruido(.18, 1500, 7000) * env(.18, .002, .08) * .5, seno(660, .1, .002, .07) * .2)
def dia_som(): return S(tum() * .7, brilhos(.8) * .4)
def tum_grande(): return S(tum(), impacto() * .5)
def pss(d=.6): return ruido(d, 1500, 8000) * env(d, .01, .3) * .6
def porta_onibus(): return S(pss(.7), np.concatenate([np.zeros(int(.55 * SR)), clack() * .4]))
def trava_motor(): t = T(.5); return S(banda(np.sign(np.sin(2 * np.pi * np.cumsum(70 - 40 * t / .5) / SR)) * .5, 40, 900) * np.exp(-t * 4), clack() * .3)
def chamada(d): # tu... tu... (telefone chamando)
    out = np.zeros(int(d * SR)); t0 = 0
    while t0 < d - 1:
        s = seno(425, 1.0, .01, .02) * .3; i = int(t0 * SR); out[i:i + len(s)] += s[:len(out) - i]; t0 += 2.0
    return out
def mangueira(d): return ruido(d, 800, 6000) * .4 * np.minimum(1, T(d) / .2) * np.minimum(1, (d - T(d)) / .3)
def ding_dong(): return S(seno(988, .8, .005, .6) * .4, np.concatenate([np.zeros(int(.45 * SR)), seno(784, 1.0, .005, .8) * .4]))
def moto(d=1.8): t = T(d); f = 90 + 60 * (t / d); return banda(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .4 + ruido(d, 100, 2000) * .2, 60, 3000) * (t / d) ** 1.5
def cascata(d, n=60): # dominós da cidade: muitos cliques ficando mais densos
    out = np.zeros(int(d * SR))
    for k in range(n):
        tt = d * (k / n) ** .7; s = clack() * rng.uniform(.08, .2); i = int(tt * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out
def hospital(d): return amb_sala(d) * .7 + ruido(d, 2000, 4000) * .03

EV = []
def ev(t, sig, g=1.0, pan=0.0): EV.append((t, sig, g, pan))
# ---------- sons da camada de tela ----------
UIS = {'pop': lambda: pop(), 'tum': lambda: tum(), 'swell': lambda: swell(), 'pagina': lambda: papel(.5), 'tique': lambda: tique(), 'bipe': lambda: bipe(),
       'dia': dia_som, 'cartao': cartao, 'check': check, 'sobe': sobe, 'ding': lambda: ding(), 'dundun': lambda: dundun(), 'tumGrande': tum_grande, 'brilho': lambda: brilhos(1.0)}
UIG = {'pop': .3, 'tum': .5, 'swell': .35, 'pagina': .3, 'tique': .15, 'bipe': .85, 'dia': .5, 'cartao': .3, 'check': .3, 'sobe': .2, 'ding': .35, 'dundun': .7, 'tumGrande': .6, 'brilho': .3}
for e in UI:
    g = UIG[e[1]] * (e[2] if e[1] == 'bipe' and len(e) > 2 else 1.0); ev(e[0], UIS[e[1]](), g)

# ---------- o monitor do coração (dia 6 e 7) ----------
def batidas(a, b, bpm, g):
    t0 = a
    while t0 < b: ev(t0, bipe(), g); t0 += 60 / bpm
batidas(W(23, 'e escuta o bipe') + .2, 545.4, 66, .16)          # dia 6: o bipe não para (fraco)
batidas(547.6, 551.0, 72, .4)                                    # "mais forte e mais firme"
batidas(551.4, 603.4, 72, .14)                                   # dia 7: firme, por baixo das falas

# ---------- ambientes (bem baixos) ----------
AMBIENTES = [(30.2, 55.2, 'sala', .35), (55.2, 64.7, 'cidade', .35), (64.7, 114.0, 'onibus', .4), (114.0, 124.9, 'grilos', .3),
  (124.9, 141.2, 'sala', .3), (141.2, 216.6, 'sala', .35), (216.6, 220.0, 'grilos', .3), (220.0, 263.3, 'sala', .3), (263.3, 287.2, 'cidade', .25),
  (287.2, 299.2, 'sala', .35), (299.2, 310.0, 'grilos', .3), (310.0, 373.7, 'sala', .3), (375.6, 433.4, 'sala', .35), (433.4, 603.6, 'hospital', .35),
  (625.1, 638.1, 'hospital', .3), (638.1, 645.2, 'vento', .3)]
AMB['hospital'] = hospital

# ---------- planos 3D ----------
ev(20.7, vidro(1.0), .45)                                         # o Guilherme racha como vidro
ev(45.6, bump(), .5)                                              # tromba na porta
ev(55.4, moto(1.6), .25); ev(57.2, buzina2(), .25)                # colega buzinando
for t in [75.4, 76.15, 76.9]: ev(t, trava_motor(), .45)           # o ônibus morre 3 vezes
ev(77.9, bump(), .45); ev(79.7, arrasto(.7), .3)                  # calçada e a placa
ev(88.3, porta_onibus(), .4); ev(99.9, pss(.6), .35)              # porta fecha / abre
ev(101.4, banda(ruido(2.6, 150, 900), 150, 1200) * env(2.6, .3, .6), .2)                # o ônibus reclamando (murmúrio)
ev(131.1, notif(), .3); ev(132.6, notif(), .3)                    # celular desbloqueia, mensagem da mãe
ev(149.3, buzzer(), .15); ev(173.8, buzzer(), .18)                # estoque crítico
ev(175.8, chamada(3.4), .3); ev(179.5, seno(1400, .3, .005, .1) * .4, .3)   # tu-tu, caixa postal
ev(181.3, toc(), .3)                                              # desligou xingando
ev(184.0, ting(), .4)                                             # a ideia (lampadinha)
ev(210.9, ting(), .3); ev(212.9, notificacoes(10, 3.4), .25)      # publicar, notificações chovendo
ev(234.0, S(clack(), impacto() * .4), .55)                         # empurrão no armário
ev(253.5, mangueira(1.8), .2)                                     # lava-jato
ev(290.2, papel(.6), .35)                                         # a moça devolve o papel
ev(315.6, bzz(1.6), .35)                                          # alarme do segundo emprego
ev(341.0, arrasto(1.0), .25)                                      # assinatura
ev(359.6, portaFecha(), .25)                                      # o Rafa abre a porta
ev(381.4, ding_dong(), .35)                                       # alto-falante
ev(423.4, crocante(), .3)                                         # carta de demissão na lixeira
ev(429.4, plop(), .45)                                            # plof na cama
ev(477.0, moto(1.4), .35); ev(478.4, freio(), .35)                # o farol da moto (sem batida: corta no branco)
ev(512.8, bate_porta(), .45)                                      # batem na porta
ev(541.3, whoosh(), .25)                                          # lembrança do abraço
ev(545.9, tique(), .3)                                            # 00:00
ev(558.0, coracao(), .35)
for k, t in enumerate([605.3, 607.8, 609.5, 610.6, 611.5, 613.3, 614.3, 616.0, 617.7]):   # o dominó do coração
    ev(t, S(clack(), impacto() * .25), .45 + .03 * k)
ev(620.6, coral(), .3)
ev(628.3, toc(), .35)                                             # soquinho no pé da cama
ev(643.15, cascata(2.0), .5)                                      # a cidade caindo
ev(648.6, brilhos(.8), .25)                                       # o reflexo azul
for t in [656.2, 656.7, 657.1, 657.6]: ev(t, pop(), .3)           # as 4 pessoas
ev(659.7, arrasto(1.6), .25); ev(664.3, plop(), .4)               # assinatura, pino no mapa
# CTA: a fileira de dominós até os botões
xs = [x / 10 for x in range(-56, -33, 4)] + ['L'] + [-1.4, -1.0] + ['I'] + [1.2, 1.6, 2.0] + ['B']
iL, iI, iB = xs.index('L'), xs.index('I'), xs.index('B'); T0, T1, T2, T3 = 671.7, 673.2, 675.4, 677.2
lerp = lambda a, b, u: a + (b - a) * u
for i in range(len(xs)):
    tq = lerp(T0, T1 - .25, i / iL) if i <= iL else lerp(T1 + .2, T2 - .25, (i - iL - 1) / (iI - iL - 1)) if i <= iI else lerp(T2 + .2, T3 - .25, (i - iI - 1) / (iB - iI - 1))
    ev(tq + .2, clack(), .3)
ev(T1, ding(), .4); ev(T2, S(ding(), brilhos(.8) * .5), .4); ev(T3, pop(), .45)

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
      (T1, 0, 30.2, {'g': .75}, .3, .6),                                     # abertura: mistério
      (T4, 30.2, 110.9, {'g': .5}, 1.5, 1.0),                                # dia 1: leve, cômico
      (T1, 110.9, 124.9, {'g': .55}, 1.0, .3),                               # noite
      (T4, 124.9, 146.5, {'g': .45}, .5, 1.0),                               # dia 2
      (T3, 146.5, 183.9, {'g': .6, 'bpm': 84}, 1.0, .6),                     # estoque crítico
      (T2, 183.9, 216.6, {'g': .45}, 1.0, .8),                               # a ideia, o vídeo
      (T1, 216.6, 222.0, {'g': .5}, .5, .5),
      (T3, 222.0, 241.0, {'g': .6, 'bpm': 90}, .5, .8),                      # o Rafa
      (T5, 241.0, 263.0, {'g': .45}, 1.5, 1.0),                              # o que ninguém sabia
      (T4, 263.3, 299.2, {'g': .4}, 1.0, 1.0),                               # escola, carteirinha
      (T1, 299.2, 310.0, {'g': .5}, 1.0, .3),
      (T4, 310.0, 336.6, {'g': .4}, .5, 1.0),                                # dia 4
      (T5, 336.6, 373.7, {'g': .55}, 1.5, .8),                               # a assinatura e o abraço
      (T3, 375.6, 433.4, {'g': .5, 'bpm': 76}, 1.0, 1.0),                    # a médica
      (T1, 433.4, W(23, 'é ele mesmo') - .05, {'g': .55}, 1.0, .05),         # dia 6: corte seco no "é ele mesmo"
      (T3, W(23, 'é ele mesmo') + 1.6, 488.6, {'g': .6, 'bpm': 66}, 1.0, 1.0),   # a memória volta
      (T5, 494.6, 545.9, {'g': .5}, 2.0, 1.0),                               # o Rafa chega, o abraço
      (T5, 551.1, 603.4, {'g': .55}, 2.5, 1.0),                              # dia 7
      (T2, 603.6, 625.1, {'g': .6}, 1.0, 1.0),                               # os dominós
      (T5, 629.4, DURV - .3, {'g': .55}, 2.0, 2.5)]                          # final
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
