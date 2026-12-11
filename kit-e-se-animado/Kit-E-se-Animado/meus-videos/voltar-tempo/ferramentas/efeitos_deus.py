# Efeitos sonoros e as cinco trilhas de "E se você fosse um Deus por 5 dias?" — tudo gerado do zero (sem direitos autorais).
# T1 mistério (piano grave + caixinha de música desafinada), T2 poder (coral + tambores + synth brilhante), T3 leve/cômica (pizzicato + assobio),
# T4 tensão (drone grave + coração + tique de relógio), T5 emoção (piano + cordas crescendo).
# Os tempos vêm das palavras da narração (transcript_final.json) e da camada de tela (ui_deus.mjs).
# Uso: python3 -I ferramentas/efeitos_deus.py assets/audio/efeitos.wav assets/audio/musica.wav
import sys, os, json, subprocess, unicodedata, re, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(AQUI)
src = open(os.path.join(AQUI, 'efeitos_foco.py')).read().replace("'DUR = 747.0'", "'DUR = 595.0'")
exec(src.split('\nEV = []')[0])

# ---------- tempos das palavras ----------
WS = json.load(open(os.path.join(PROJ, 'assets', 'audio', 'transcript_final.json')))
LIN = {}
for w in WS: LIN.setdefault(w['linha'], []).append(w)
def nrm(t): t = unicodedata.normalize('NFD', t.lower()); t = ''.join(c for c in t if unicodedata.category(c) != 'Mn'); return re.sub(r'[^a-z0-9]', '', t)
def W(l, p=None, n=1, campo='start'):
    A = LIN[l]
    if p is None: return A[0]['start'] if campo == 'start' else A[-1]['end']
    if isinstance(p, int): return A[min(p, len(A) - 1)][campo]
    pre = p.endswith('*'); q = nrm(p); c = 0
    for w in A:
        if (nrm(w['text']).startswith(q) if pre else nrm(w['text']) == q):
            c += 1
            if c == n: return w[campo]
    raise Exception(f'W: {p} ({n}) não achado na linha {l}')
def FIM(l): return W(l, None, 1, 'end')
UI = json.loads(subprocess.run(['node', '-e', 'import("./ui_deus.mjs").then(m=>{const W=require("./assets/audio/transcript_final.json");console.log(JSON.stringify(m.envUI(W).SFX))})'], cwd=PROJ, capture_output=True, text=True, check=True).stdout)

# ---------- sons novos ----------
def obturador(): return S(clique() * 1.2, np.concatenate([np.zeros(int(.07 * SR)), clique() * .9]), ruido(.12, 600, 3000) * env(.12, .002, .03) * .5)
def risco(): t = T(.45); return ruido(.45, 1200, 6000) * (.6 + .4 * np.sin(t * 2 * np.pi * 9)) * np.sin(np.pi * t / .45) * .8
def swell(d=2.2): t = T(d); return (sum(np.sin(2 * np.pi * f * t) for f in [110, 165, 220, 330]) * .15 + ruido(d, 300, 2500) * .2) * (t / d) ** 2 * np.minimum(1, (d - t) / .08)
def rasgo(d=.7): t = T(d); x = ruido(d, 800, 7000) * (.5 + .5 * (rng.random(len(t)) < .3)); return x * np.sin(np.pi * t / d) ** .5 * .9
def tapa(): return S(ruido(.15, 500, 5000) * env(.15, .001, .03) * 1.3, seno(160, .12, .001, .04) * .6)
def alarme(d): t = T(d); return np.sin(2 * np.pi * 880 * t) * (np.sin(t * 2 * np.pi * 4) > 0) * .3 * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .1)
def whoom():   # EFEITO PODER: whoom grave + sino agudo
    t = T(1.6); f = 46 + 60 * np.exp(-t * 3); g = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / .05) * np.exp(-t * 1.6)
    return S(g * 1.1, ruido(1.6, 200, 1800) * np.sin(np.pi * np.minimum(1, t / 1.2)) ** 2 * .35, np.concatenate([np.zeros(int(.12 * SR)), sino() * .5]))
def whoomFraco(): return whoom() * .35
def batida_relogio(): return S(seno(1100, .25, .001, .05) * .5, ruido(.12, 1500, 6000) * env(.12, .001, .02), seno(180, .3, .001, .08) * .6)
def tique_forte(): return S(tique() * 1.4, seno(90, .15, .001, .04) * .4)
def heart(): return coracao()
def coro_grave(d=2.4): t = T(d); return sum(np.sin(2 * np.pi * f * t + np.sin(t * 4 + f) * .3) * a for f, a in [(65, .35), (98, .25), (131, .2), (196, .1)]) * np.sin(np.pi * np.minimum(1, t / d)) ** 1.2
def freezer(d=1.6): t = T(d); return S(ruido(d, 3000, 10000) * np.exp(-t * 1.4) * .5, seno(60, d, .05, 1.0) * .2, ruido(.12, 100, 900) * env(.12, .001, .03))
def queda_corpo(): return S(baque() * 1.2, ruido(.4, 60, 600) * env(.4, .002, .1) * .8)
def suspiro(): t = T(1.2); return ruido(1.2, 300, 2200) * np.sin(np.pi * t / 1.2) ** 2 * .7
def sirene(d): t = T(d); f = 700 + 250 * np.sin(2 * np.pi * .9 * t); return banda(np.sin(2 * np.pi * np.cumsum(f) / SR), 300, 3000) * .35 * np.minimum(1, t / max(.1, d * .6)) * np.minimum(1, (d - t) / .4)
def discagem(): return S(*[np.concatenate([np.zeros(int(k * .18 * SR)), seno(f, .12, .002, .05)]) for k, f in enumerate([1209, 1336, 1209])])
def chamando(d): t = T(d); return np.sin(2 * np.pi * 425 * t) * ((t % 1.4) < .9) * .25
def puf(): return S(ruido(.18, 120, 1200) * env(.18, .002, .05) * 1.2, seno(80, .15, .001, .05) * .5)
def ding_comico(): return S(seno(2093, .7, .001, .25), seno(3136, .5, .001, .15) * .4)
def rebobina(d=1.2): t = T(d); f = 3000 - 2600 * (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * .25 * np.sin(np.pi * t / d) + ruido(d, 1500, 6000) * .15
def estalo_meianoite(): return S(impacto() * 1.2, vidro(.8) * .4)
def rebobina_universo(d=2.2): t = T(d); f = 40 + 900 * (1 - t / d) ** 2; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .5 + ruido(d, 80, 1200) * .4) * np.sin(np.pi * t / d) ** .6
def clac_pesado(): return S(clack() * 1.3, seno(70, .3, .002, .1) * .8)

EV = []
def ev(t, sig, g=1.0, pan=0.0): EV.append((t, sig, g, pan))
# ---------- sons da camada de tela ----------
UIS = {'clique': lambda d: batida_relogio(), 'tique': lambda d: tique(), 'teclas': lambda d: caneta(d), 'tum': lambda d: tum(), 'swell': lambda d: swell(), 'risco': lambda d: risco(),
       'pop': lambda d: pop(), 'caneta': lambda d: caneta(d), 'vidro': lambda d: vidro(1.0), 'whoomFraco': lambda d: whoomFraco()}
UIG = {'clique': .55, 'tique': .22, 'teclas': .3, 'tum': .65, 'swell': .4, 'risco': .4, 'pop': .3, 'caneta': .35, 'vidro': .45, 'whoomFraco': .5}
for e in UI: ev(e[0], UIS[e[1]](e[2] if len(e) > 2 else 1.0), UIG[e[1]])

def tics(a, b, n, g=.22):
    for k in range(n): ev(a + (b - a) * k / max(1, n - 1), tique(), g)
# ---------- ambientes (bem baixos) ----------
AMBIENTES = [(W(0, 'dia', 3), W(4, 0), 'sala', .35), (W(4, 0), W(8, 'ponto'), 'sala', .35), (W(8, 'ponto'), W(8, 'para') - .1, 'chuva', .7), (W(8, 'caíram') + .3, W(8, 'escola'), 'cidade', .3),
  (W(8, 'escola'), FIM(11), 'sala', .3), (W(12, 'naquela'), W(12, 'dia'), 'grilos', .35), (W(12, 'dia'), W(12, 'aí'), 'cidade', .3), (W(12, 'aí'), W(15, 0), 'ventilador', .3),
  (W(15, 0), FIM(16), 'grilos', .3), (W(19, 0), W(19, 'você'), 'sala', .3), (W(20, 0), W(22, 'naquela'), 'sala', .3), (W(22, 'naquela'), W(26, 'dia'), 'grilos', .3),
  (W(26, 'dia'), W(26, 'onze'), 'cidade', .25), (W(26, 'onze'), W(28, 0), 'grilos', .3), (W(39, 0), W(39, 'um'), 'ventilador', .3), (W(39, 'três'), W(42, 'você'), 'sala', .3)]
# ---------- abertura ----------
ev(W(0, 0), whoom(), .6)
ev(W(0, 'sorvete'), ding_comico(), .35); ev(W(0, 'hospital'), whoom() * .5, .4); ev(W(0, 'futuro'), rebobina(.8), .3)
ev(W(0, 'onze'), tique_forte(), .5); ev(W(0, 'cinquenta') + .3, tique_forte(), .5); ev(W(0, 'oito') + .3, tique_forte(), .5)
ev(W(0, 'papel'), papel(.8), .4); ev(W(0, 'salve') - .2, caneta(1.2), .4)
ev(FIM(0) - .2, alarme(2.0), .3)
# ---------- dia 1: despertador, bilhete, cozinha ----------
ev(W(1, 0) - .1, alarme(.9), .3); ev(W(2, 'calou'), whoom() * .6, .45)
ev(W(2, 'tênis'), papel(.6), .35); ev(W(2, 'dobrado'), papel(.9), .4); ev(W(2, 'salve') - .2, caneta(1.4), .4)
for k in range(10): ev(W(4, 'massagem') + k * 60 / 110, puf(), .3)
for k in range(9): ev(W(5, 'cem') + k * 60 / 110, puf(), .22)
ev(W(7, 'milagre'), brilhos(.8), .3); ev(W(7, 'mão'), seno(220, 2.2, .005, 1.2), .35)
# ---------- chuva que trava ----------
ev(W(8, 'para'), whoom(), .75); ev(W(8, 'parou'), congela(), .5)
ev(W(8, 'caíram'), S(ruido(1.0, 800, 8000) * env(1.0, .005, .3) * 1.2, baque() * .4), .5)
ev(W(8, 'ônibus', 2), ding_comico(), .35); ev(W(8, 'dobrou'), freio(), .4); ev(W(8, 'quero'), ding_comico(), .35); ev(W(8, 'entregou'), papel(.5), .3)
ev(W(8, 'sei'), ding_comico(), .4); ev(W(8, 'sei') + .2, caneta(2.0), .35)
# ---------- sorvete ----------
ev(W(12, 0), whoom(), .7); ev(W(12, 'chocolate'), plop(), .4); ev(W(12, 'morango'), plop(), .4); ev(W(12, 'flocos'), plop(), .4)
ev(W(12, 'quinhentos'), risadas(2.5), .3); ev(W(12, 'diretora') + .8, plop(), .3)
ev(W(12, 'naquela'), tum(), .35)
ev(W(12, 'todos'), brilhos(1.4), .35)
ev(W(12, 'buracos'), whoom() * .6, .45); ev(W(12, 'buracos') + .3, zipper(.9), .4); ev(W(12, 'sumiu') - .3, ding_comico(), .3)
ev(W(12, 'abriu'), arrasto(1.0), .35); ev(W(12, 'remédio'), plim(), .3)
ev(W(12, 'curem'), whoom(), .85); ev(W(12, 'curem') + .1, coral(), .45)
ev(W(12, 'respirou'), suspiro(), .45); ev(W(12, 'levantou') + .9, crocante(), .35)
tics(W(12, 'em', 3), W(13, 0) - .3, 14, .18)
# ---------- 2º bilhete e os risquinhos ----------
ev(W(15, 0), tum(), .4); ev(W(15, 'levantou'), arrasto(.8), .35); ev(W(15, 'fita'), rasgo(.5), .3); ev(W(15, 'mesma'), caneta(1.6), .35)
ev(W(15, 'empurrou'), arrasto(W(15, 'parede') - W(15, 'empurrou') - .2), .6)
ev(W(15, 'parede'), whoosh(), .3)
tics(W(15, 'contou'), W(15, 'sete') - .1, 26, .16)
ev(W(15, 'sete'), impacto(), .7)
ev(W(16, 0) + .1, respira(2.5), .3)
# ---------- dia 3: a visão ----------
ev(W(17, 'cinco') - .15, defuum(), .5); ev(W(17, 'cinco'), whoom()[::-1] * .8, .45)
ev(W(17, 'viu'), fita_rebobina(.8), .3)
tics(W(17, 'relógio'), W(17, 'caindo'), 12, .3)
ev(W(17, 'mãe'), porta_range(), .35); ev(W(17, 'colocando') + .6, baque(), .35)
for k in range(5): ev(W(17, 'cinquenta') + k * .8, heart(), .35 + k * .05)
ev(W(17, 'caindo') + .5, queda_corpo(), .5)
ev(W(18, 0), tum(), .5); ev(W(18, 0) + .2, respira(1.8), .4)
# ---------- 3º bilhete e o loop ----------
ev(W(19, 'rasgou'), zipper(.5), .45); ev(W(19, 'rasgou') + .2, papel(1.0), .4)
ev(W(19, 'congelador'), freezer(), .5); ev(W(19, 'pote'), arrasto(.4), .3); ev(W(19, 'esse'), papel(.9), .4)
for w in ['curou', 'impediu', 'deu']:
    ev(W(19, w) + .2, whoom() * .5, .3); ev(W(19, w) + (W(19, {'curou': 'impediu', 'impediu': 'deu', 'deu': 'meia*'}[w]) - W(19, w)) * .62, rebobina(.7), .4)
ev(W(19, 'meia*') + .35, estalo_meianoite(), .45); ev(W(19, 'desaparece'), brilhos(1.6), .35)
ev(W(19, 'aí'), fita_rebobina(1.8), .45)
ev(W(19, 'recomeça'), alarme(1.2), .25)
ev(W(19, 'trezentas'), coro_grave(3.5), .55)
ev(W(19, 'quatro') - .3, batida_relogio(), .3)
ev(W(19, 'coração', 3), whoom() * .7, .45); ev(W(19, 'remédio') - .3, S(*[np.concatenate([np.zeros(int(k * .05 * SR)), plop()]) for k in range(8)]), .35)
ev(W(19, 'desfibrilador') + .3, baque(), .35)
for k in range(5): ev(W(19, 'todos') + k * .28, tapa(), .3)
# ---------- mãe e Tiago ----------
ev(W(22, 'coisa'), brilhos(1.5), .3)
ev(W(22, 'naquela'), porta_range(), .35)
# ---------- dia 5 ----------
ev(W(26, 'dia'), batida_relogio(), .4)
ev(W(26, 'onze'), bate_porta(), .35)
for w, n in [('onze', 2), ('onze', 3)]: ev(W(26, w, n), tique_forte(), .55)
tics(W(26, 'olhando'), W(26, 'tropeçou'), 10, .32)
ev(W(26, 'tropeçou') + .3, queda_corpo(), .45)
ev(W(26, 'dura'), crocante(), .3); ev(W(26, 'abriu'), zipper(1.4), .55); ev(W(26, 'tirou'), papel(.8), .4)
ev(W(26, 'juntou') + .45, S(ting(), sino() * .6), .5); ev(W(26, 'juntou') + .45, brilhos(1.2), .3)
ev(W(26, 'porta'), S(porta_range(), seno(55, 1.4, .01, .8) * .8), .5); ev(W(26, 'colocou') + 1.0, baque(), .3)
for k in range(6): ev(W(28, 0) + k * .55, heart(), .4)
ev(W(28, 'caiu') + .3, queda_corpo(), .6)
ev(W(29, 0), tum(), .4)
ev(W(30, 0), coro_grave(4.0), .5)
ev(W(30, 'dessa') + .5, whoom()[: int(.9 * SR)] * .6, .4); ev(W(30, 'nada') + .1, clack(), .35)
ev(W(30, 'pegou') + .4, discagem(), .4); ev(W(30, 'ligou'), chamando(W(31, 0) - W(30, 'ligou')), .25)
for i in range(6): ev(W(31, i), puf(), .45); ev(W(31, i), tum() * .6, .3)
b = 60 / 110; t0 = W(32, 0)
while t0 < W(32, 'relógio'): ev(t0, puf(), .35); ev(t0, tique(), .18); t0 += b
ev(W(32, 'nove'), clac_pesado(), .55)
for w in ['oito', 'nove', 'trinta']: ev(W(33, w), puf(), .4)
ev(W(34, 'meia*'), estalo_meianoite(), .7); ev(W(34, 'mundo'), rebobina_universo(2.6), .55)
for w in ['buracos', 'posto', 'hospital', 'chuva', 'provas']: ev(W(34, w), rebobina(.6), .25)
ev(W(34, 'chuva') + .1, amb_chuva(1.6) * np.minimum(1, T(1.6) / .2), .3)
ev(W(34, 'uma', 2), heart(), .5); ev(W(34, 'duas'), heart(), .55); ev(W(34, 'puxou'), suspiro(), .6)
ev(W(37, 0) - .5, sirene(W(37, 'um') - W(37, 0) + 1.5), .35)
ev(W(37, 'os'), passos_corrida(1.4), .35); ev(W(37, 'entraram'), porta_range(), .35)
# ---------- final ----------
ev(W(39, 'um'), brilhos(1.2), .3); ev(W(39, 'fica'), brilhos(1.4)[::-1], .3)
for k in range(8): ev(W(39, 'treinando') + k * 60 / 110 - 1.8, puf(), .22)
ev(W(42, 'empurrou'), arrasto(1.0), .4)
ev(W(42, 'nenhum'), clique(), .6)
for w in ['sorvete', 'hospital', 'futuro']: ev(W(42, w), brilhos(.9)[::-1], .25)

def musica():
    out = np.zeros(N); N2F = lambda m: 440 * 2 ** ((m - 69) / 12)
    def piano(f, d, br=1.6): t = T(d); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t)) * np.minimum(1, t / .008) * np.exp(-t * br)
    def pad(f, d): t = T(d); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.003 * t) + .3 * np.sin(2 * np.pi * f * .997 * t)) * np.sin(np.pi * np.minimum(1, t / d)) * .5
    def saw(f, d, br=3): t = T(d); return banda(((t * f) % 1 * 2 - 1) * .5 + ((t * f * 1.006) % 1 * 2 - 1) * .5, 80, 4000) * np.minimum(1, t / .01) * np.exp(-t * br)
    def kick(): t = T(.3); return np.sin(2 * np.pi * np.cumsum(60 + 90 * np.exp(-t * 30)) / SR) * np.exp(-t * 9)
    def tambor(): t = T(.6); return np.sin(2 * np.pi * np.cumsum(55 + 50 * np.exp(-t * 18)) / SR) * np.exp(-t * 5) + ruido(.6, 60, 400) * np.exp(-t * 14) * .5
    def snare(): return S(ruido(.18, 1500, 7000) * env(.18, .001, .05), seno(200, .1, .001, .04) * .4)
    def hat(): return ruido(.05, 6000, 12000) * env(.05, .001, .012)
    def cx(f, d=1.4): t = T(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.01 * t)) * np.minimum(1, t / .002) * np.exp(-t * 2.6)
    def pizz(f): t = T(.35); return banda(sum(np.sin(2 * np.pi * f * m * t) / m for m in [1, 2, 3]), 120, 3000) * np.minimum(1, t / .003) * np.exp(-t * 11)
    def assobio(f, d): t = T(d); return (np.sin(2 * np.pi * f * t + .004 * np.sin(2 * np.pi * 5.5 * t) * f / 5.5) * .8 + ruido(d, f * .9, f * 1.1) * .15) * np.minimum(1, t / .04) * np.minimum(1, (d - t) / .06)
    def corda(f, d): t = T(d); return banda(sum(((t * f * k) % 1 * 2 - 1) for k in [1, 1.004, .996]) / 3, 150, 3500) * np.sin(np.pi * np.minimum(1, t / d)) ** .8
    def put(t0, s, g=1.0):
        i = int(t0 * SR); j = min(N, i + len(s))
        if j > i: out[i:j] += s[:j - i] * g
    def T1(a, b, g=1.0):   # mistério: caixinha de música desafinada + piano grave
        mel = [69, 72, 76, 75, 74, 72, 71, 68]; t0 = a; k = 0
        while t0 < b - .4: put(t0, cx(N2F(mel[k % 8] + 12) * (1 + .006 * np.sin(k))) * .05 * g); t0 += .8; k += 1
        t0 = a
        while t0 < b - .3: put(t0, piano(N2F(33), 2.5, 1.0) * .12 * g); t0 += 3.2
        put(a, pad(N2F(45), b - a) * .05 * g)
    def T2(a, b, g=1.0):   # poder: coral + tambores + synth brilhante
        beat = 60 / 96; prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; t0 = a; c = 0
        while t0 < b - .2:
            ac = prog[c % 4]
            for m in ac + [ac[0] + 12]: put(t0, pad(N2F(m), min(4 * beat, b - t0)) * .045 * g)
            for k in range(8):
                tt = t0 + k * beat / 2
                if tt > b: break
                put(tt, saw(N2F(ac[k % 3] + 24), .2, 8) * .025 * g)
                if k in (0, 3, 4, 6): put(tt, tambor() * .22 * g)
            t0 += 4 * beat; c += 1
    def T3(a, b, g=1.0):   # leve/cômica: pizzicato + assobio, 112 bpm
        beat = 60 / 112; prog = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]]; mel = [72, 74, 76, 79, 76, 74, 72, 67]; t0 = a; c = 0
        while t0 < b - .2:
            ac = prog[c % 4]
            for k in range(8):
                tt = t0 + k * beat / 2
                if tt > b - .1: break
                put(tt, pizz(N2F(ac[k % 3] - (12 if k % 2 == 0 else 0))) * .1 * g)
            if c % 2 == 1: put(t0, assobio(N2F(mel[(c * 3) % 8] + 12), min(1.5, b - t0)) * .03 * g)
            t0 += 4 * beat; c += 1
    def T4(a, b, g=1.0):   # tensão: drone grave + coração + tique de relógio
        put(a, pad(N2F(28), b - a) * .14 * g); put(a, pad(N2F(35), b - a) * .05 * g); t0 = a
        while t0 < b - .3: put(t0, coracao() * .2 * g); t0 += .95
        t0 = a + .47
        while t0 < b - .1: put(t0, tique() * .1 * g); t0 += .5
    def T5(a, b, g=1.0, alegre=False):   # emoção: piano + cordas crescendo
        beat = 60 / (80 if alegre else 66); prog = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]; t0 = a; c = 0
        while t0 < b - .3:
            ac = prog[c % 4]; arp = ac + [ac[0] + 12, ac[1] + 12]; cres = min(1, .5 + (t0 - a) / max(1, b - a))
            for m in ac: put(t0, corda(N2F(m - 12), min(4 * beat, b - t0)) * .03 * g * cres)
            for k in range(8):
                tt = t0 + k * beat / 2
                if tt > b - .2: break
                put(tt, piano(N2F(arp[k % 5] + (0 if k % 2 else 12)), 1.8) * (.07 if k % 2 == 0 else .045) * g)
            t0 += 4 * beat; c += 1
    def envolve(a, b, fa=1.0, fb=1.2):
        ia, ib = int(a * SR), int(b * SR); la, lb = int(fa * SR), int(fb * SR)
        seg = out[ia:ib]; seg[:la] *= np.linspace(0, 1, len(seg[:la])); seg[max(0, len(seg) - lb):] *= np.linspace(1, 0, len(seg[max(0, len(seg) - lb):]))
    PARTES = [
      (T2, 0, W(0, 'consegue') + .2, {'g': .8}, .1, .05),                  # abertura épica, corta seco em "não consegue fazer"
      (T1, W(0, 'papel') - .5, W(0, 'salve') - .3, {'g': .7}, 1.0, .1),      # bilhete; silêncio em "não salve ela"
      (T1, W(2, 'tênis'), FIM(3) + .3, {'g': .7}, 1.0, .3),
      (T3, W(4, 'Sandra'), W(7, 'mão') - .1, {'g': .7}, 1.0, .1),          # T3 para em "é mão"
      (T2, W(8, 'para') + .4, W(8, 'testou') - .2, {'g': .75}, .3, .6),
      (T3, W(8, 'testou'), FIM(11) + .3, {'g': .7}, .5, .3),
      (T3, W(12, 0), W(12, 'naquela') - .05, {'g': .75}, .2, .05),          # sorvete; corta seco em "naquela noite"
      (T1, W(12, 'naquela') + .3, W(12, 'dia') - .1, {'g': .6}, 1.0, .5),
      (T2, W(12, 'dia'), FIM(14) + .4, {'g': .7}, 1.0, 1.0),               # dia 2 crescendo, auge na cura
      (T1, W(15, 'mesma'), W(15, 'sete') - .1, {'g': .75}, 1.0, .05),
      (T4, W(17, 'dia'), W(17, 'caindo') + .5, {'g': .8}, 1.0, .05),       # dia 3: para no "caindo"
      (T4, W(19, 'rasgou'), W(19, 'trezentas') - .2, {'g': .6}, 1.0, .3),
      (T4, W(19, 'quatro') - .3, W(20, 0), {'g': .7}, .3, .5),
      (T5, W(21, 0), W(22, 'naquela'), {'g': .45}, 1.0, 1.0),
      (T1, W(22, 'naquela'), W(26, 'dia') - .2, {'g': .65}, 1.0, 1.0),
      (T5, W(26, 'passou'), W(26, 'onze') - .2, {'g': .55, 'alegre': True}, 1.0, 1.0),
      (T4, W(26, 'onze'), W(26, 'tropeçou') + .2, {'g': .7}, 1.0, .05),
      (T1, W(26, 'tirou'), W(26, 'porta') - .1, {'g': .55}, 1.0, .1),
      (T4, W(30, 'dessa') + 1.2, W(34, 'meia*'), {'g': .75}, 1.5, .05),
      (T5, W(34, 'puxou'), FIM(38) + .5, {'g': .65}, 1.5, 1.2),
      (T5, W(39, 0), FIM(41) + .3, {'g': .6}, 1.5, 1.0),
      (T5, W(42, 0), FIM(42) + 1.0, {'g': .7, 'alegre': True}, 1.0, 1.5)]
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
