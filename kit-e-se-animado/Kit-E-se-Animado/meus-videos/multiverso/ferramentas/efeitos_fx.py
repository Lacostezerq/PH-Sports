# Efeitos sonoros de "E se você ganhasse os poderes do Deadpool?" (vídeo Fênix) — tudo gerado do zero (sem direitos autorais).
# As trilhas ficam em musica_an.py. Os tempos vêm das palavras da narração (transcript_final.json) e da camada de tela (ui_fx.mjs).
# Uso: python3 -I ferramentas/efeitos_fx.py assets/audio/efeitos.wav   (depois: bash ferramentas/mixar.sh)
import sys, os, json, subprocess, unicodedata, re, wave, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(AQUI)
src = open(os.path.join(AQUI, 'efeitos_foco.py')).read()
exec(src.split('\nEV = []')[0])
DURV = 723.2

# ---------- tempos das palavras ----------
WS = json.load(open(os.path.join(PROJ, 'assets', 'audio', 'transcript_final.json')))
def nrm(t): t = unicodedata.normalize('NFD', t.lower()); t = ''.join(c for c in t if unicodedata.category(c) != 'Mn'); return re.sub(r'[^a-z0-9-]', '', t)
def F(frase, apos=0.0):
    q = [nrm(x) for x in frase.split()]
    for i in range(len(WS) - len(q) + 1):
        if WS[i]['start'] < apos: continue
        if all(nrm(WS[i + j]['text']) == q[j] for j in range(len(q))): return WS[i]['start']
    raise SystemExit('frase não achada: ' + frase)
UI = json.loads(subprocess.run(['node', '-e', 'import("./ui_fx.mjs").then(m=>{const W=require("./assets/audio/transcript_final.json");console.log(JSON.stringify(m.envUI(W).SFX))})'], cwd=PROJ, capture_output=True, text=True, check=True).stdout)

# ---------- sons novos ----------
def bipe(f=1000, d=.13): t = T(d); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .02)
def swell(d=2.2): t = T(d); return (sum(np.sin(2 * np.pi * f * t) for f in [110, 165, 220, 330]) * .15 + ruido(d, 300, 2500) * .2) * (t / d) ** 2 * np.minimum(1, (d - t) / .08)
def tchang(): return S(seno(1568, .6, .001, .2), seno(2349, .6, .001, .15) * .6, seno(3136, .5, .001, .1) * .3, ruido(.08, 3000, 9000) * env(.08, .001, .02) * .4)
def alerta(): return S(seno(880, .12, .002, .08) * .5, np.concatenate([np.zeros(int(.14 * SR)), seno(660, .16, .002, .1) * .5]))
def choque(d=.5): t = T(d); return banda(np.sign(np.sin(2 * np.pi * 120 * t)) * (rng.random(len(t)) < .35), 200, 6000) * env(d, .002, .2) * .6
def apaga(d=.8): t = T(d); return ruido(d, 1500, 9000) * (1 - t / d) ** 2 * .4 * np.minimum(1, t / .02)
def visao(): return S(whoosh() * .5, brilhos(.8) * .3, seno(220, .9, .2, .4) * .25)
def jornal_v(): return S(seno(1175, .25, .002, .12) * .4, np.concatenate([np.zeros(int(.2 * SR)), seno(1568, .5, .002, .25) * .4]), tum() * .4)
def hud(): return S(seno(1800, .07, .001, .03) * .4, np.concatenate([np.zeros(int(.09 * SR)), seno(2400, .1, .001, .05) * .35]))
def memoria(d=.5): t = T(d); return banda(np.sign(np.sin(2 * np.pi * (300 + 900 * (t * 37 % 1)) * t)), 300, 5000) * (rng.random(len(t)) < .6) * env(d, .002, .2) * .35
def rasga(d=.45): x = ruido(d, 900, 7000); g = (rng.random(len(x)) < .08).astype(float); return x * np.convolve(g, np.ones(int(.003 * SR)), 'same') * .9
def erro(): t = T(.28); return banda(np.sign(np.sin(2 * np.pi * 140 * t)), 80, 1600) * .5 * np.minimum(1, (.28 - t) / .03)
def estrondo(): return S(impacto() * 1.2, ruido(2.5, 40, 6000) * env(2.5, .003, .6) * .7, flash())
def carimbo(): return S(tum() * .6, ruido(.15, 200, 3000) * env(.15, .001, .04) * .8)
def asas_bater(d, rate=9.0):
    out = np.zeros(int(d * SR)); t0 = 0
    while t0 < d - .1: s = ruido(.09, 200, 2500) * env(.09, .005, .03) * rng.uniform(.6, 1); i = int(t0 * SR); out[i:i + len(s)] += s[:len(out) - i]; t0 += 1 / rate
    return out
def miado(): t = T(.8); f = 600 + 350 * np.sin(np.pi * t / .8) ** .7; return banda(np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + .5 * np.sin(2 * np.pi * np.cumsum(f * 2) / SR)), 400, 4000) * np.sin(np.pi * t / .8) * .5
def arrulho(): t = T(.9); f = 260 + 40 * np.sin(t * 9); return banda(np.sin(2 * np.pi * np.cumsum(f) / SR), 150, 1200) * np.sin(np.pi * t / .9) ** 2 * (.6 + .4 * np.sin(t * 22)) * .6
def pneus(d=1.4): t = T(d); return S(banda(np.sin(2 * np.pi * (1600 + 300 * np.sin(t * 30)) * t), 900, 5000) * .25 * np.exp(-t * 1.6), ruido(d, 80, 900) * env(d, .05, .5) * .5)
def porta_carro(): return S(ruido(.25, 100, 1500) * env(.25, .002, .06) * 1.1, seno(90, .2, .002, .06) * .6)
def arromba(): return S(impacto() * .8, ruido(.6, 100, 5000) * env(.6, .002, .12) * 1.1, rasga(.3) * .6)
def botas(d, ritmo=.28, g=1.0):
    out = np.zeros(int(d * SR)); t0 = 0
    while t0 < d - .1: s = S(ruido(.08, 60, 900) * env(.08, .002, .03), seno(80, .08, .002, .03) * .5) * rng.uniform(.6, 1) * g; i = int(t0 * SR); out[i:i + len(s)] += s[:len(out) - i]; t0 += ritmo * rng.uniform(.85, 1.15)
    return out
def arranha(d): x = ruido(d, 2000, 8000); g = (np.sin(2 * np.pi * 7 * T(d)) > .3).astype(float) * (rng.random(len(x)) < .4); return x * np.convolve(g, np.ones(int(.002 * SR)), 'same') * .5
def ronco(d=2.5): t = T(d); return banda(np.sign(np.sin(2 * np.pi * np.cumsum(55 + 12 * np.sin(t * 3)) / SR)) * (rng.random(len(t)) * .5 + .5), 40, 700) * np.sin(np.pi * t / d) ** .6 * .7
def rosnado(d=1.2): t = T(d); return banda(np.sign(np.sin(2 * np.pi * np.cumsum(95 + 25 * np.sin(t * 13)) / SR)) * (rng.random(len(t)) * .6 + .4), 60, 1800) * np.sin(np.pi * t / d) * .6
def urubu(): t = T(1.0); return banda(ruido(1.0, 300, 3000) * (1 + np.sin(2 * np.pi * 34 * t)), 300, 3200) * np.sin(np.pi * t / 1.0) ** 1.5 * .6
def radio(d): t = T(d); return banda(ruido(d, 600, 3200) * (.3 + .7 * (np.sin(2 * np.pi * 3.1 * t) > 0)), 500, 3000) * .25 + banda(np.sin(2 * np.pi * 1200 * t) * (np.sin(2 * np.pi * .7 * t) > .9), 800, 2000) * .1
def drone_zum(d): t = T(d); return banda(sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (182, 191, 365)), 150, 4000) * .12 * np.minimum(1, t / .8) * np.minimum(1, (d - t) / .8)
def alarme_relogio(d=2.0, f=2800):
    out = np.zeros(int(d * SR)); t0 = 0
    while t0 < d - .1:
        for k in range(4): s = seno(f, .06, .001, .03) * .5; i = int((t0 + k * .1) * SR); out[i:i + len(s)] += s[:len(out) - i]
        t0 += .9
    return out
def whoomp_dourado(): return S(fuum(), brilhos(1.2) * .5, woosh(.8, 400, 5000) * .4)
def whoomp_escuro(): t = T(1.6); return S(fuum() * 1.1, banda(np.sign(np.sin(2 * np.pi * np.cumsum(40 + 30 * np.exp(-t * 3)) / SR)), 30, 400) * np.exp(-t * 2) * .5)
def fareja(d=1.6):
    out = np.zeros(int(d * SR)); t0 = 0
    while t0 < d - .15: s = ruido(.1, 800, 5000) * env(.1, .01, .04) * .6; i = int(t0 * SR); out[i:i + len(s)] += s[:len(out) - i]; t0 += .14
    return out
def patas(d, ritmo=.16): return botas(d, ritmo, .6)
def coracao_rapido(d, bpm=150):
    out = np.zeros(int(d * SR)); t0 = 0
    while t0 < d - .3: s = coracao() * .7; i = int(t0 * SR); out[i:i + len(s)] += s[:len(out) - i]; t0 += 60 / bpm
    return out
def motor_carro(d): t = T(d); return banda(np.sin(2 * np.pi * 32 * t) + .5 * np.sin(2 * np.pi * 64 * t) + ruido(d, 40, 300) * .4, 25, 500) * .4
def cafe(): return S(xicara() * .8, ruido(.6, 200, 3000) * env(.6, .01, .2) * .4)
def latidao(): return S(latido() * 1.2, tum() * .25)
def penas_vento(d=1.2): return S(penas(), woosh(d, 500, 6000) * .5)

EV = []
def ev(t, sig, g=1.0, pan=0.0): EV.append((t, sig, g, pan))
# ---------- tempo por linha (igual ao T(linha, 'frase') das cenas) ----------
LIN = {}
for w in WS: LIN.setdefault(w['linha'], []).append(w)
def L(l, frase=None, fim=False):
    A = LIN[l]
    if frase is None or frase == 0: return A[-1]['end'] if fim else A[0]['start']
    q = [nrm(x) for x in frase.split()]
    for i in range(len(A) - len(q) + 1):
        if all(nrm(A[i + j]['text']) == q[j] for j in range(len(q))): return A[i + len(q) - 1]['end'] if fim else A[i]['start']
    raise SystemExit(f'linha {l}: frase não achada: {frase}')

# ---------- sons novos do Fênix ----------
def faisca(d=.9): x = ruido(d, 3000, 11000); g = (rng.random(len(x)) < .004).astype(float); return S(np.convolve(g, np.ones(int(.002 * SR)), 'same') * x * 2.2 * np.exp(-T(d) * 3), seno(2200, .5, .001, .2) * .15)
def tsss(d=1.0): t = T(d); return ruido(d, 2500, 10000) * np.minimum(1, t / .05) * np.exp(-t * 2.2) * .6
def plim_(): return S(caixinha(2, 88) * .8, ting() * .5)
def plimgrave(): t = T(.9); return S(seno(330, .9, .002, .4) * .8, seno(495, .7, .002, .3) * .4, banda(np.sign(np.sin(2 * np.pi * 82 * t)), 60, 600) * np.exp(-t * 6) * .4)
def crack(): return S(clack() * 1.4, ruido(.18, 600, 6000) * env(.18, .001, .05) * 1.2, seno(180, .15, .001, .05) * .6)
def gelo_s(d=1.6): x = ruido(d, 2500, 12000); g = (rng.random(len(x)) < .0025).astype(float); return S(np.convolve(g, np.ones(int(.0015 * SR)), 'same') * x * 2.5, congela() * .5)
def come(): return S(crocante() * .9, plop() * .4)
def ops_s(): t = T(.5); f = 900 - 500 * t / .5; return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(.5, .005, .2) * .5
def check_s(): return S(seno(1318, .2, .002, .08), np.concatenate([np.zeros(int(.07 * SR)), seno(1976, .3, .002, .12)]))
def raiva(d=.8): t = T(d); return banda(np.sign(np.sin(2 * np.pi * (95 + 20 * np.sin(t * 40)) * t)), 80, 1400) * np.sin(np.pi * t / d) * .35
def fita_para(d=1.4): t = T(d); f = 600 * (1 - t / d) ** 1.6 + 30; return S(np.sin(2 * np.pi * np.cumsum(f) / SR) * .35 * (1 - t / d), ruido(d, 200, 3000) * (1 - t / d) * .15)
def confete(): return S(pop() * 1.2, brilhos(1.2) * .6, ruido(.25, 2000, 9000) * env(.25, .002, .1) * .4)
def holo(): t = T(1.0); return S(np.sin(2 * np.pi * np.cumsum(400 + 900 * t) / SR) * env(1.0, .02, .5) * .25, brilhos(.8) * .4)
def pinga(): t = T(.25); return np.sin(2 * np.pi * np.cumsum(900 + 1400 * t / .25) / SR) * np.exp(-t * 22) * .6
def suspiro(d=1.2): t = T(d); return ruido(d, 300, 2600) * np.sin(np.pi * t / d) ** 2 * (1 - t / d) * .5
def cortina(d=1.2): t = T(d); return S(ruido(d, 150, 2500) * np.sin(np.pi * t / d) * .5, seno(70, d, .05, .3) * .2)
def bang(): return S(impacto() * 1.0, ruido(.4, 300, 9000) * env(.4, .0005, .08) * 1.6)
def ping_bala(): t = T(.6); return np.sin(2 * np.pi * np.cumsum(3500 - 1500 * t) / SR) * np.exp(-t * 7) * .4
def sirene(d): t = T(d); return banda(np.sin(2 * np.pi * np.cumsum(750 + 300 * np.sin(2 * np.pi * .9 * t)) / SR), 400, 2500) * .2
def moto(d, rpm=1.0): t = T(d); f = (38 + 12 * np.sin(t * 1.3)) * rpm; return banda(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (.6 + .4 * rng.random(len(t))), 50, 1800) * .3
def batida_carro(): return S(impacto() * 1.2, vidro(.9) * .6, ruido(.9, 100, 6000) * env(.9, .001, .25) * 1.2)
def frascos(): return S(vidro(1.2) * 1.1, *[np.concatenate([np.zeros(int(k * .07 * SR)), vidro(.3) * .5]) for k in range(1, 8)])
def gaveta(): t = T(1.2); return S(ruido(1.2, 200, 2500) * (.4 + .6 * (np.sin(t * 50) > 0)) * env(1.2, .05, .2) * .4, clack())
def rasga_saco(d=.7): return rasga(d) * 1.2
def maquina(): return S(impacto() * .5, *[np.concatenate([np.zeros(int((.25 + k * .12) * SR)), clack() * .6]) for k in range(5)])
def jato(d): t = T(d); return ruido(d, 400, 9000) * np.minimum(1, t / .2) * (.8 + .2 * np.sin(t * 13)) * .5
def macarico(d): t = T(d); return S(ruido(d, 200, 4000) * .35 * np.minimum(1, t / .3), ruido(d, 3000, 9000) * .1)
def rotor(d, f0=6.0): t = T(d); return banda(ruido(d, 60, 1400) * (.35 + .65 * (np.sin(2 * np.pi * f0 * t) > .3)), 60, 1500) * .5
def soco(): return S(tum() * .8, ruido(.12, 300, 3000) * env(.12, .001, .03) * 1.2)
def faca(): t = T(.5); return S(banda(np.sin(2 * np.pi * np.cumsum(2400 + 1800 * t) / SR), 1500, 8000) * np.exp(-t * 6) * .3, ruido(.3, 3000, 9000) * env(.3, .005, .1) * .3)
def afiar(d):
    out = np.zeros(int(d * SR)); t0 = 0
    while t0 < d - .4: s = ruido(.35, 2500, 9000) * np.sin(np.pi * T(.35) / .35) * .5; i = int(t0 * SR); out[i:i + len(s)] += s[:len(out) - i]; t0 += .55
    return out
def tv_chiado(d): return ruido(d, 1000, 9000) * .3
def bipe_hosp(d):
    out = np.zeros(int(d * SR)); t0 = .3
    while t0 < d - .3: s = seno(1000, .12, .002, .05) * .4; i = int(t0 * SR); out[i:i + len(s)] += s[:len(out) - i]; t0 += 1.0
    return out
def amb_shopping(d): t = T(d); return S(ruido(d, 200, 2500) * (.5 + .2 * np.sin(t * .7)) * .5, *[np.concatenate([np.zeros(int(rng.uniform(0, max(.1, d - 1)) * SR)), xicara() * .2]) for _ in range(int(d / 3))])
def amb_galpao(d): t = T(d); return S(ruido(d, 40, 300) * .5, np.sin(2 * np.pi * 50 * t) * .05)
def amb_iml(d): t = T(d); return S(ruido(d, 60, 400) * .3, np.sin(2 * np.pi * 120 * t) * .04)
def amb_crise(d): t = T(d); return S(ruido(d, 80, 600) * .3, np.sin(2 * np.pi * 60 * t) * .03)
AMB.update({'shopping': amb_shopping, 'galpao': amb_galpao, 'iml': amb_iml, 'crise': amb_crise})

EV = []
def ev(t, sig, g=1.0, pan=0.0): EV.append((t, sig, g, pan))
# ---------- sons da camada de tela ----------
UIS = {'pop': pop, 'tum': tum, 'swell': swell, 'pagina': lambda: papel(.5), 'tique': tique, 'bipe': bipe, 'ding': ding, 'rebobina': lambda: fita_rebobina(1.2),
       'tchang': tchang, 'alerta': alerta, 'hud': hud, 'rasga': rasga, 'carimbo': carimbo, 'vidro': lambda: vidro(1.4), 'faisca': faisca, 'plim': plim_, 'plimgrave': plimgrave,
       'gelo': gelo_s, 'come': come, 'boing': boing, 'whoosh': whoosh, 'ops': ops_s, 'check': check_s, 'crack': crack, 'raiva': raiva, 'fita': fita_para, 'clique': clique,
       'confete': confete, 'sino': sino, 'holo': holo, 'pinga': pinga, 'suspiro': suspiro, 'brilho': lambda: brilhos(1.2), 'cortina': cortina}
UIG = {'pop': .3, 'tum': .5, 'swell': .35, 'pagina': .3, 'tique': .12, 'bipe': .4, 'ding': .35, 'rebobina': .3, 'tchang': .4, 'alerta': .35, 'hud': .3, 'rasga': .4, 'carimbo': .45,
       'vidro': .6, 'faisca': .4, 'plim': .4, 'plimgrave': .4, 'gelo': .5, 'come': .4, 'boing': .3, 'whoosh': .3, 'ops': .35, 'check': .3, 'crack': .55, 'raiva': .35, 'fita': .55,
       'clique': .4, 'confete': .45, 'sino': .4, 'holo': .35, 'pinga': .3, 'suspiro': .35, 'brilho': .35, 'cortina': .45}
for e in UI: ev(e[0], UIS[e[1]](), UIG[e[1]] * (e[2] if len(e) > 2 else 1.0))

# ---------- ambientes (bem baixos) ----------
AMBIENTES = [(L(0, 'brasilia'), L(2, 0), 'crise', .4), (L(4, 0), L(6, 0), 'cidade', .3), (L(6, 0), L(13, 'ele saiu do iml'), 'iml', .35), (L(14, 'as sete da noite'), L(22, 0), 'cidade', .3),
  (L(37, 0), L(38, 'quando todas'), 'shopping', .45), (L(38, 'quando todas'), L(41, 0), 'shopping', .25), (L(45, 'o guilherme entrou'), L(55, 'as duas e dez'), 'galpao', .35),
  (L(55, 'as duas e dez'), L(57, 'por pouco'), 'sala', .25), (L(57, 'e o guilherme voltou'), L(58, 0), 'cidade', .3), (L(58, 0), 723.0, 'vento', .25)]

# ---------- planos 3D ----------
# abertura: alarme, tiros, bala na lente
ev(.0, alarme_relogio(2.4, 1400), .25)
for k in range(3): ev(L(0, 'leva tres tiros') + .25 + k * .32, bang(), .5, .2)
ev(L(0, 'cai') + .1, baque(), .35); ev(L(0, 'levanta'), S(tsss(1.2), faisca()), .4); ev(L(0, 'tira uma bala') + .5, ping_bala(), .3)
ev(L(0, 'e joga na') + .4, woosh(.4, 800, 6000), .3)
ev(L(1, 0) - .1, S(tum(), xicara() * .6), .45)      # punho na mesa, copos pulando
# 1990: vapor da caixa, cerimônia, galpão queimando, 11 tiros
ev(L(2, 'a oitenta graus'), tsss(1.6), .3)
ev(L(3, 'mandou queimar') + .2, ruido(3.0, 200, 3000) * env(3.0, .3, 1.0), .25)
for k in range(11): ev(L(3, 'onze tiros') + .1 + k * .11, bang(), .22, (k % 2 - .5) * .6)
# 2026: moto, van, sirenes, batida, frascos, laudo
ev(L(4, 0) + .5, moto(L(4, 'quando uma van') - L(4, 0)), .35)
ev(L(4, 'quando uma van') - .3, S(woosh(1.2, 100, 1500), freio()), .45); ev(L(4, 'com tres viaturas'), sirene(6.0), .35, -.3)
ev(L(5, 'perdeu a traseira'), freio(), .45); ev(L(5, 'e acertou a moto'), batida_carro(), .7)
ev(L(5, 'a moto voou') + .3, woosh(1.0, 200, 2500), .35); ev(L(5, 'ele voou') + .5, baque(), .4)
ev(L(5, 'quicou') + .1, baque(), .4); ev(L(5, 'estouraram'), frascos(), .55)
ev(L(5, 'um caco') + .4, S(vidro(.3), tsss(.6)), .3)
# IML
ev(L(6, 'abriu o olho'), S(seno(70, 1.5, .1, .8) * .3, faisca()), .3)
ev(L(8, 'empurrou a gaveta'), gaveta(), .5); ev(L(8, 'rasgou o saco'), rasga_saco(), .5); ev(L(8, 'sentou na maca'), S(clack(), tum() * .3), .35)
ev(L(8, 'desmaiando') + .2, S(baque(), *[np.concatenate([np.zeros(int(k * .1 * SR)), clack() * .7]) for k in range(6)]), .55)
ev(L(12, 'regenera qualquer'), S(tsss(1.2), faisca()), .35)
ev(L(13, 'quatro barras') - .6, maquina(), .5)
ev(L(13, 'pela porta dos fundos'), portaFecha(), .35)
ev(L(13, 'quem ta vivo'), caneta(1.2), .3)
# Dante no meio-fio
ev(L(14, 'uma moto parou') - .3, S(moto(1.6, .8), freio_ar() * .4), .45)
ev(L(14, 'tirou o capacete') + .3, S(arrasto(.3), tum() * .2), .3)
ev(L(18, 'puxou uma faca'), faca(), .45)
ev(L(18, 'correu'), passos_corrida(3.0), .35); ev(L(18, 'no meio do transito'), S(buzina2(), carro_passa()), .4, .3)
ev(L(18, 'levou uma batida'), batida_carro(), .55); ev(L(18, 'rolou no capo') + .2, S(baque(), arrasto(.5)), .4)
ev(L(20, 'uma viatura') + .2, S(freio(), carro_passa()), .35, .4)
ev(L(22, 'a porta do carro'), porta_carro(), .5); ev(L(22, 'o carro arrancou'), S(freio() * .6, motor_carro(3.0)), .45)
ev(L(23, 0) - 1, motor_carro(L(31, 'no primeiro') - L(23, 0) + 1), .22)
ev(L(31, 'abriu a porta'), porta_carro(), .45); ev(L(31, 'quicou'), S(baque(), arrasto(.6)), .5); ev(L(31, 'sentiu o pulso') + .2, S(tsss(), faisca()), .4)
ev(L(31, 'dar re') - .3, freio(), .35)
# shopping e TVs
ev(L(38, 'quando todas'), S(tv_chiado(.8), bipe(600, .5)), .45); ev(L(38, 'amarrada') + .2, tv_chiado(.5), .15)
ev(L(39, 0) - .2, tv_chiado(.3), .2)
# galpão
ev(L(45, 'o guilherme entrou') + .2, S(porta_range(), portaFecha()), .45)
ev(L(45, 'de chinelo'), chinelo(4), .4); ev(L(45, 'afiando uma faca') - .3, afiar(L(47, 0) - L(45, 'afiando uma faca') + 1.5), .3)
# luta
ev(L(48, 'enfiou a faca'), S(faca(), tum() * .4), .55); ev(L(48, 'um tubo') + .3, S(tsss(.8), faisca()), .35)
ev(L(48, 'deu um soco'), soco(), .6); ev(L(48, 'quebrou o nariz'), crack(), .5)
ev(L(48, 'com um chute') - .1, soco(), .6)
m0 = L(48, 'se destruindo')
for k in range(8): ev(m0 + k * .36, soco() if k % 2 == 0 else crack(), .45, (k % 2 - .5) * .6)
ev(L(48, 'osso estalando'), crack(), .45); ev(L(48, 'pele fechando'), tsss(.8), .35)
ev(L(50, 'mil novecentos'), S(fita_rebobina(.6), tv_chiado(.4)), .3)
ev(L(51, 'tava tremendo'), respira(3.0), .3)
# nitrogênio
for k in range(3): ev(L(52, 'e deu tres passos') + .3 + k * .45, chinelo(1), .45)
ev(L(52, 'abriu a valvula') + .2, S(clack(), tsss(.6)), .5)
ev(L(52, 'jorrou') - .2, jato(L(52, 'o vapor') - L(52, 'jorrou') + 3.0), .6)
ev(L(52, 'a faca grudou'), gelo_s(1.8), .5); ev(L(52, 'sentiu o corpo'), gelo_s(2.4), .45)
# a escolha
ev(L(55, 'conseguiu se soltar'), S(arrasto(.6), clack()), .4)
ev(L(55, 'o relogio da parede') + .3, tiques(3.0, 1), .3)
ev(L(55, 'rasgou o papel'), rasga(.6), .5); ev(L(55, 'um macarico') + .3, macarico(L(55, 'as duas e dez') - L(55, 'um macarico') - .3), .35)
ev(L(55, 'as duas e dez'), bipe_hosp(L(57, 'por pouco') - L(55, 'as duas e dez')), .3)
# final
ev(L(57, 'porta do tanque'), S(tsss(1.2), portaFecha()), .25)
ev(L(57, 'fazer entrega de moto'), moto(L(57, 'ele levanta') - L(57, 'fazer entrega de moto')), .3)
ev(L(57, 'quando cai da moto') + .3, S(baque(), arrasto(.8)), .5); ev(L(57, 'ele levanta'), S(tsss(), faisca()), .4)
ev(L(58, 'um helicoptero') - 1.0, rotor(L(59, 0) - L(58, 'um helicoptero') + 3.0), .4)
ev(L(58, 'pousou') + .2, S(tum() * .4, woosh(1.4, 100, 1500)), .4)
ev(L(60, 0) + .3, rotor(L(62, 0) - L(60, 0), 5.0), .18)
def salva(nome, L, R):
    n = int(DURV * SR); L, R = L[:n], R[:n]
    pk = max(np.max(np.abs(L)), np.max(np.abs(R)), 1e-9); g = min(1, .89 / pk)
    pcm = (np.clip(np.stack([L, R], 1) * g, -1, 1) * 32767).astype(np.int16)
    with wave.open(nome, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
for a, b, tipo, g in AMBIENTES:
    s = norm(AMB[tipo](b - a)) * g * .35; add(a, fade(s, .5, .5), 1.0, 0)
for (t, sig, g, pan) in EV:
    if sig is not None and len(sig) > 1: add(t, norm(sig), g, pan)
salva(sys.argv[1], buf[0], buf[1])
print(len(EV), 'efeitos')

# ---------- teto: nenhum efeito (nem a música, se passada) passa da voz ----------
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
teto(sys.argv[1], -4.0)
if len(sys.argv) > 2: teto(sys.argv[2], -6.0)
