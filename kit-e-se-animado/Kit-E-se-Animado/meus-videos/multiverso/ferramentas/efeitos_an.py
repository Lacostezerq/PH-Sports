# Efeitos sonoros de "E se você pudesse virar qualquer animal?" — tudo gerado do zero (sem direitos autorais).
# As trilhas ficam em musica_an.py. Os tempos vêm das palavras da narração (transcript_final.json) e da camada de tela (ui_an.mjs).
# Uso: python3 -I ferramentas/efeitos_an.py assets/audio/efeitos.wav   (depois: bash ferramentas/mixar.sh)
import sys, os, json, subprocess, unicodedata, re, wave, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(AQUI)
src = open(os.path.join(AQUI, 'efeitos_foco.py')).read()
exec(src.split('\nEV = []')[0])
DURV = 684.0

# ---------- tempos das palavras ----------
WS = json.load(open(os.path.join(PROJ, 'assets', 'audio', 'transcript_final.json')))
def nrm(t): t = unicodedata.normalize('NFD', t.lower()); t = ''.join(c for c in t if unicodedata.category(c) != 'Mn'); return re.sub(r'[^a-z0-9-]', '', t)
def F(frase, apos=0.0):
    q = [nrm(x) for x in frase.split()]
    for i in range(len(WS) - len(q) + 1):
        if WS[i]['start'] < apos: continue
        if all(nrm(WS[i + j]['text']) == q[j] for j in range(len(q))): return WS[i]['start']
    raise SystemExit('frase não achada: ' + frase)
UI = json.loads(subprocess.run(['node', '-e', 'import("./ui_an.mjs").then(m=>{const W=require("./assets/audio/transcript_final.json");console.log(JSON.stringify(m.envUI(W).SFX))})'], cwd=PROJ, capture_output=True, text=True, check=True).stdout)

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
# ---------- sons da camada de tela ----------
UIS = {'pop': pop, 'tum': tum, 'swell': swell, 'pagina': lambda: papel(.5), 'tique': tique, 'bipe': bipe, 'ding': ding, 'penas': penas_vento, 'rebobina': lambda: fita_rebobina(1.2),
       'choque': choque, 'apaga': apaga, 'tchang': tchang, 'alerta': alerta, 'visao': visao, 'jornal': jornal_v, 'pombo': arrulho, 'hud': hud, 'memoria': memoria,
       'rasga': rasga, 'erro': erro, 'coracao': coracao, 'estrondo': estrondo, 'carimbo': carimbo}
UIG = {'pop': .3, 'tum': .5, 'swell': .35, 'pagina': .3, 'tique': .12, 'bipe': .5, 'ding': .35, 'penas': .45, 'rebobina': .3, 'choque': .45, 'apaga': .3, 'tchang': .4, 'alerta': .35,
       'visao': .35, 'jornal': .45, 'pombo': .4, 'hud': .3, 'memoria': .35, 'rasga': .4, 'erro': .35, 'coracao': .45, 'estrondo': .8, 'carimbo': .5}
for e in UI: ev(e[0], UIS[e[1]](), UIG[e[1]] * (e[2] if len(e) > 2 else 1.0))

# ---------- ambientes (bem baixos) ----------
AMBIENTES = [(0, F('e sorri'), 'vento', .4), (F('e sorri') + 1.2, F('quinze dias antes'), 'parado', .3), (F('quinze dias antes'), F('quatro da manha'), 'sala', .3),
  (F('quatro da manha'), F('o adesivo rasgado'), 'parado', .3), (F('o adesivo rasgado'), F('o rato correu'), 'sala', .3), (F('o rato correu'), F('saiu num bueiro'), 'parado', .35),
  (F('saiu num bueiro'), F('ela sentou ao volante'), 'cidade', .3), (F('naquela noite'), F('um endereco num'), 'sala', .3), (F('um endereco num'), F('o rastro desceu'), 'parado', .35),
  (F('o rastro desceu'), F('o cachorro parou'), 'vento', .3), (F('o cachorro parou'), F('do canto mais'), 'grilos', .45), (F('do canto mais'), F('ficou branca'), 'parado', .25),
  (F('ficou branca') + 1.0, F('as digitais bateram'), 'vento', .25), (F('as digitais bateram'), F('tres semanas depois'), 'passaros', .35), (F('tres semanas depois'), F('eu nao aguentei'), 'sala', .3),
  (F('o guilherme voltou'), F('e voce se a policia'), 'passaros', .25)]

# ---------- planos 3D ----------
# CENA 1 — o prédio
ev(F('um pombo cinza') + .3, asas_bater(1.4), .4, -.3); ev(F('pousa numa janela') + .3, arrulho(), .3, -.2)
for t in np.arange(F('contar o dinheiro') - 2.5, F('contar o dinheiro') + .5, .45): ev(t, papel(.25), .18, .3)     # maços de dinheiro
ev(F('vira a cabeca'), woosh(.4), .2)
# CENA 2 — a primeira transformação (o gato) e as regras
ev(F('caiu no chao da') + .2, whoomp_dourado(), .55); ev(F('com quatro patas') + .4, miado(), .4, .2)
ev(F('volta sem roupa') + .2, whoomp_dourado(), .35)
# CENA 3 — os bichos da clínica (latido do Major, chocalho da jiboia, falcão)
ev(F('pastor-alemao aposentado') + .3, latido(), .3, .3); ev(F('um falcao-peregrino') + .4, asas_bater(1.0, 6), .35, .3)
ev(F('caiu duro') + .05, S(tum() * .4, ruido(.2, 200, 2000) * env(.2, .002, .05)), .45)
# CENA 4 — madrugada, telefone
ev(F('do telefone fixo') + .2, S(bipe(1300, .08), np.concatenate([np.zeros(int(.25 * SR)), bipe(1100, .08)]), np.concatenate([np.zeros(int(.5 * SR)), bipe(1500, .08)])), .3)
# CENA 5 — a fuga
ev(F('carros pretos pararam') - .3, pneus(1.4), .5, -.2); ev(F('carros pretos pararam') + .9, porta_carro(), .4, -.3); ev(F('carros pretos pararam') + 1.2, porta_carro(), .35, .3)
ev(F('carros pretos pararam') + 1.6, botas(2.6), .4); ev(F('e gritou o nome') - .2, grito(), .25, .3)
ev(F('porta da frente'), arromba(), .5, -.2); ev(F('porta dos fundos'), arromba(), .45, .3)
ev(F('atras da geladeira') - .4, whoomp_dourado(), .4)
# CENA 6 — cano, bueiro, gato no telhado, viaturas
ev(F('o rato correu'), arranha(2.4), .35); ev(F('saiu num bueiro') + .3, S(clack(), ruido(.3, 300, 3000) * env(.3, .002, .1)), .3)
ev(F('virou gato atras') + .3, whoomp_dourado(), .4); ev(F('cercada de viatura') - .5, banda(np.sin(2 * np.pi * (700 + 250 * np.sign(np.sin(2 * np.pi * 1.4 * T(3.5)))) * T(3.5)), 400, 2000) * .15 * np.minimum(1, T(3.5) / .5), .25, .3)
# CENA 7 — embaixada (bandeira e asas)
ev(F('dentro da embaixada') + .2, woosh(1.6, 200, 1800), .25, .3); ev(F('rede contra pombo') - .3, asas_bater(1.2), .3, .3)
ev(F('um pombo cinza esperava') + .3, arrulho(), .3, -.3)
# CENA 8 — o pombo no carro
ev(F('o pombo entrou') - .2, asas_bater(1.6, 11), .45, -.2); ev(F('ela xingou') - .2, S(grito() * .8, cafe()), .45, .2)
ev(F('as penas viraram') - .1, whoomp_dourado(), .5); ev(F('ela sentou ao volante') - .2, porta_carro(), .3, .3)
ev(F('ela sentou ao volante') + 1.0, motor_carro(F('naquela noite') - F('ela sentou ao volante') - 1.5), .3)
# CENA 9 — o telefonema
ev(F('naquela noite ela ligou') + 1.2, S(*[np.concatenate([np.zeros(int(k * 2.0 * SR)), seno(425, 1.0, .01, .02) * .3]) for k in range(2)]), .3)
# CENA 10 — garagem, o cheiro
ev(F('de tras da pilastra') - .2, whoomp_dourado(), .45); ev(F('saiu um pastor-alemao') + .5, latido(), .25, .3)
ev(F('puxou o ar') - .1, fareja(2.4), .55); ev(F('zero hora zero'), alarme_relogio(1.2, 3200), .3, .4)
# CENA 11 — o rastro
ev(F('o rastro desceu'), patas(F('o cachorro parou') - F('o rastro desceu'), .19), .35); ev(F('o rastro desceu') + 1, respira(F('o cachorro parou') - F('o rastro desceu') - 1), .3)
ev(F('o cachorro parou') + .1, S(arrasto(.4), tum() * .3), .35)
# CENA 12 — a chácara
ev(F('a porta da casa') + .4, porta_range(), .5, -.2); ev(F('o casaco ainda tava') + .2, fareja(1.2), .45)
ev(F('ninguem achou o corpo') + 1.6, urubu(), .35, .3); ev(F('ele saiu voando') + .2, asas_bater(1.2, 7), .35, .3)
# CENA 13 — a onça
ev(F('veio um ronco grave') + .1, ronco(3.2), .7); ev(F('uma onca-pintada') + .4, rosnado(1.4), .5, .3)
ev(F('penas pra todo lado') - .9, S(rosnado(1.0), woosh(.6, 200, 3000)), .6); ev(F('penas pra todo lado') - .1, S(baque(), penas()), .5)
ev(F('e os dentes') - .2, rosnado(1.6), .55, -.2); ev(F('e os dentes') + 1.0, latido(), .35, .3)
ev(F('veio um ronco grave') + 4, coracao_rapido(F('entao ele parou') - F('veio um ronco grave') - 4, 150), .3)
# CENA 14 — o gambá (silêncio quase total)
ev(F('entao ele parou') + 3.2, whoomp_dourado(), .3); ev(F('e caiu de lado') + .3, S(tum() * .5, baque()), .45)
ev(F('a onca cheirou') - .3, respira(4.0), .4, .3); ev(F('a onca cheirou') + .5, fareja(1.2), .35, .3)
ev(F('a pelagem virou pele') - .1, whoomp_escuro(), .55)
# CENA 15 — a invasão
ev(F('ficou branca') + .2, botas(6.0, .2), .45); ev(F('um drone filmando') - .2, drone_zum(8.0), .4, .4); ev(F('e a voz') - 1, radio(6.0), .25, -.4)
ev(F('ficou branca') + .8, grito(), .2, -.3); ev(F('ficou branca') + 2.0, grito(), .18, .4)
# CENA 16 — amanhecer, alarme
ev(F('as digitais bateram') + .4, alarme_relogio(2.2, 2600), .12, .4)
ev(F('com a mala') + .1, S(porta_carro(), clack()), .3); ev(F('preso na porta') - .2, clack(), .3)
ev(F('um gamba ferido') + .2, arranha(1.6), .25)
# CENA 18 — final: alarme do relógio e latido
ev(F('relogio com alarme') + .2, alarme_relogio(2.0, 3000), .25, .3)
ev(F('o mais pedido') + .3, latidao(), .55); ev(F('o mais pedido') + .7, latido(), .4)
ev(F('se inscreve') + .5, miado(), .3, .2); ev(F('deixa o like') + .3, asas_bater(.9, 10), .3, -.2)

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
