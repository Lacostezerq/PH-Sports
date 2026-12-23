# Efeitos sonoros de "E se você viajasse pelo multiverso?" — tudo gerado do zero (sem direitos autorais).
# Reaproveita a biblioteca de sons de efeitos_fx.py. Os tempos vêm das palavras da narração, da tabela do HUD (src/hud_t.js)
# e da camada de tela (ui_mv.mjs). Uso: python3 -I ferramentas/efeitos_mv.py assets/audio/efeitos.wav   (depois: bash ferramentas/mixar.sh)
import os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(AQUI, 'efeitos_fx.py')).read().replace('DURV = 723.2', 'DURV = 489.9').replace('import("./ui_fx.mjs")', 'import("./ui_mv.mjs")')
cab, resto = src.split('# ---------- sons da camada de tela ----------')
exec(cab)
fim_src = 'def salva(nome, L, R):' + resto.split('def salva(nome, L, R):')[1]

# ---------- pulos: a tabela do HUD (a bateria cai exatamente no pulo) ----------
HT = [[float(x) for x in r] for r in re.findall(r'\[([\d.]+), (\d+), ([\d.]+), (\d)\]', open(os.path.join(PROJ, 'src', 'hud_t.js')).read())]
PULOS = [HT[k][0] for k in range(1, len(HT)) if HT[k][1] != HT[k - 1][1]]

# ---------- sons novos do multiverso ----------
def vwoomp(): return S(fuum() * 1.1, rasga(.45) * .7, woosh(.7, 300, 5000) * .5)
def mugido(d=2.2):
    t = T(d); f = 95 - 25 * t / d + 6 * np.sin(t * 5)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (.7 + .3 * rng.random(len(t)))
    return (banda(x, 60, 500) + banda(x, 500, 900) * .5) * np.sin(np.pi * t / d) ** .5 * .8
def cascos(d, ritmo=.19):
    out = np.zeros(int(d * SR)); t0 = 0
    while t0 < d - .1: s = S(clack() * .8, toc() * .6) * rng.uniform(.6, 1); i = int(t0 * SR); out[i:i + len(s)] += s[:len(out) - i]; t0 += ritmo * (1.6 if int(t0 / ritmo) % 2 else .5)
    return out
def alarme_carro(d=3.0): t = T(d); return banda(np.sign(np.sin(2 * np.pi * (900 + 400 * (np.sin(2 * np.pi * 2 * t) > 0)) * t)), 500, 3000) * .15
def cuco(): return S(seno(988, .35, .005, .15) * .6, np.concatenate([np.zeros(int(.4 * SR)), seno(784, .5, .005, .2) * .6]))
def novela(d): t = T(d); return S(banda(ruido(d, 200, 3000) * (.4 + .6 * (np.sin(t * 7) > 0)), 300, 2800) * .25, seno(392, d, .3, .5) * .08, seno(494, d, .3, .5) * .06)
def areia(d=2.0): return ruido(d, 3000, 9000) * .3
def splash(): return S(ruido(.9, 200, 6000) * env(.9, .002, .25) * 1.2, baque() * .4)
def fofo(): return S(ruido(.6, 100, 900) * env(.6, .03, .2) * .9, woosh(.6, 200, 1200) * .5)
def neve_r(d=1.2): return arranha(d) * .6 + ruido(d, 300, 2000) * .15
def passarinho(): t = T(.5); return seno(3200, .5) * 0 + np.sin(2 * np.pi * np.cumsum(3000 + 1200 * np.sin(t * 40)) / SR) * env(.5, .01, .15) * .35
def onda_azul(): return S(fuum() * 1.2, brilhos(1.4) * .6, impacto() * .4)
def pa(): return S(tum() * .6, clack() * .8)

# ---------- sons da camada de tela ----------
UIS = {'pop': pop, 'tum': tum, 'swell': swell, 'pagina': lambda: papel(.5), 'tique': tique, 'bipe': bipe, 'ding': ding, 'alerta': alerta, 'hud': hud,
       'carimbo': carimbo, 'vidro': lambda: vidro(1.4), 'plim': plim_, 'plimgrave': plimgrave, 'boing': boing, 'whoosh': whoosh, 'ops': ops_s, 'crack': crack,
       'clique': clique, 'confete': confete, 'sino': sino, 'holo': holo, 'brilho': lambda: brilhos(1.2), 'plop': plop, 'onda': onda_azul, 'pa': pa,
       'apito': estadio_apito, 'risada': lambda: risadas(1.6), 'mugido': lambda: mugido(2.4)}
UIG = {'pop': .3, 'tum': .45, 'swell': .35, 'pagina': .3, 'tique': .12, 'bipe': .4, 'ding': .35, 'alerta': .4, 'hud': .3, 'carimbo': .45, 'vidro': .6, 'plim': .4,
       'plimgrave': .4, 'boing': .3, 'whoosh': .25, 'ops': .35, 'crack': .5, 'clique': .45, 'confete': .45, 'sino': .4, 'holo': .35, 'brilho': .35, 'plop': .35,
       'onda': .7, 'pa': .5, 'apito': .35, 'risada': .4, 'mugido': .75}
for e in UI: ev(e[0], UIS[e[1]](), UIG[e[1]] * (e[2] if len(e) > 2 else 1.0))

# ---------- ambientes (bem baixos) ----------
J = lambda k: PULOS[k]
AMBIENTES = [(L(1, 0), L(2, 0), 'cidade', .45), (L(2, 0), J(0), 'sala', .35), (J(0), J(1), 'cidade', .3), (J(1), J(2), 'sala', .3), (J(2), L(15, 0), 'chuva', .45),
  (J(3), J(4), 'vento', .3), (J(4), L(21, 0), 'parado', .25), (J(5), J(6), 'sala', .35), (J(6), J(7), 'vento', .5), (J(7), J(8), 'vento', .25),
  (J(8), J(9), 'chuva', .15), (J(9), L(33, 0), 'vento', .4), (J(10), J(11) - 1, 'cidade', .3), (J(11) + .5, 489.6, 'sala', .3)]

# ---------- os pulos (sempre o mesmo som: VWOOMP + papel rasgando; o bip vem do HUD) ----------
for k, t in enumerate(PULOS):
    if k == 4: ev(t - .35, banda(vwoomp(), 80, 900), .35)          # universo 70: abafado
    elif k == len(PULOS) - 1: ev(t - .6, S(vwoomp(), brilhos(2.0), fuum()[::-1] * .5), .65)   # último pulo, dourado e mais longo
    else: ev(t - .35, vwoomp(), .55)
    ev(t + .5, baque(), .35)
ev(L(11, 'ele apertou'), S(clack(), vwoomp() * .3), .3)

# ---------- cena a cena ----------
ev(.0, S(woosh(1.6, 200, 6000), brilhos(1.6) * .5), .35)                                     # universos passando pela fresta
ev(L(0, 'voce que') + .5, memoria(1.2), .3)                                                    # pixels se desfazendo
ev(L(0, 'um entregador') + .1, chinelo(3), .45)
ev(L(1, 'atravessa o ceu'), S(rasga(1.0), estrondo() * .6), .6); ev(L(1, 'e pela fresta') + .3, swell(2.0), .35)
ev(L(1, 'quatro e dezoito') + .5, impacto(), .75); ev(L(1, 'quatro e dezoito') + .7, alarme_carro(3.5), .35, .4); ev(L(1, 'surge parado') + .4, buzina2(), .35, -.3)
ev(L(1, 'puxada por') - .3, cascos(3.5), .45); ev(L(1, 'no meio dos onibus'), buzina2(), .25, .4)
ev(L(3, 'ela desligou') + .3, apaga(.6), .4)
ev(L(4, 'terceira gaveta') + .3, gaveta(), .45)
ev(L(5, 0) + .2, papel(1.0), .35); ev(L(5, 'um controle remoto'), brilhos(1.6), .3); ev(L(5, 'e o zero rachado') + .2, S(crack(), faisca(.6)), .4)
ev(L(6, 'cada numero'), fuum(), .4); ev(L(6, 'quem tiver') + .2, woosh(1.0, 200, 3000), .45); ev(L(6, 'e o zero') + .3, zipper(1.2), .45)
ev(L(8, 'se as rachaduras') + .2, areia(2.4), .35); ev(L(8, 'viram um so'), impacto(), .5)
for f in ('bateria', 'um relogio', 'uma barrinha'): ev(L(9, f), plim_(), .45)
ev(L(9, 'o controle tava') + .5, radio(2.5), .2)
ev(L(11, 'dois jeitos') - .3, ting(), .4)
for k in range(5): ev(L(11, 'o universo se divide') + k * .35, plop(), .45, (k % 2 - .5) * .8)
# universo 7: gente e cachorro andando de costas
ev(L(12, 'todo mundo') + .2, passos(6, .5)[::-1], .3); ev(L(12, 'todo mundo') + 1.4, latido()[::-1], .3, .4)
# universo 3: fila do correio
ev(L(12, 'um menino') + .2, papel(.8), .35); ev(L(12, 'giz de cera'), caneta(1.0), .3)
# universo 41
ev(L(12, 'abre o casaco'), S(arrasto(.5), brilhos(1.2)), .4)
# universo 10
ev(L(15, 'universo dez') + .8, aplauso(3.0), .15); ev(L(15, 'a minha voz'), S(clack(), clack()), .5); ev(L(18, 0), S(clack(), apaga(.6)), .4)
ev(L(16, 0), estadio_apito(), .3)
# universo 70: o pingo de luz "plic"
for t in np.arange(L(19, 'so uma rachadura') + .5, L(21, 0) - .5, 1.9): ev(t, pinga(), .25)
# palácio
ev(L(21, 'e ele caiu') + .2, baque(), .45); ev(L(21, 'com guardas') + .2, S(clack(), arrasto(.4)), .3)
ev(L(22, 0) + .1, woosh(1.2, 150, 2000), .4)                       # a capa abrindo
ev(L(27, 'o imperador gritou') + .5, botas(2.5, .22), .45)
ev(L(27, 'agarrou a camiseta'), S(arrasto(.3), tum() * .3), .4)
ev(L(27, 'cuspindo') + .2, S(ruido(.3, 1500, 6000) * env(.3, .002, .1), ruido(.3, 1500, 6000) * env(.3, .002, .1) * .8), .4)
ev(L(27, 'universo das nuvens') + .2, fofo(), .5); ev(L(27, 'universo do mar') + .2, splash(), .55); ev(L(27, 'universo da neve') + .2, neve_r(1.6), .45)
# o controle arrancado, o 5 nos dois
ev(L(31, 'o imperador arrancou'), S(woosh(.4, 400, 4000), baque()), .45)
# universo 5
ev(L(33, 0), S(woosh(2.0, 60, 1500), estrondo() * .4), .5)
ev(L(33, 'na frente do mesmo'), impacto(), .7); ev(L(33, 'abaixou o pescoco') + .3, respira(2.0), .35)
ev(L(34, 0) + .3, grito(), .45)
ev(L(35, 'largou tudo'), passos_corrida(3.0), .35)
for k in range(3): ev(L(35, 'quicaram') + k * .32, S(clack(), faisca(.4)), .45 - k * .1, (k - 1) * .5)
ev(L(35, 'se jogou') + .1, woosh(1.2, 200, 3000), .45); ev(L(35, 'se jogou') + 1.1, baque(), .45)
ev(L(35, 'as rachaduras fecharam'), zipper(2.4), .6)
ev(L(35, 'o segundo sol'), brilhos(1.4), .3); ev(L(35, 'a carruagem sumiu'), S(brilhos(1.2), cascos(1.2) * .5), .3); ev(L(35, 'e o titanossauro'), S(brilhos(1.4), woosh(1.0)), .3)
ev(L(35, 'o plastico esquentando'), tsss(1.4), .4)
ev(L(35, 'sala da avo') + .3, xicara(), .4); ev(L(35, 'a novela de volta'), novela(L(36, 0) - L(35, 'a novela de volta')), .25)
ev(L(35, 'cinco e dezesseis') + .3, cuco(), .5); ev(L(35, 'apagando devagar'), apaga(1.4), .35)
# final
ev(L(39, 'olhou pro cabelo') + .8, ting(), .2)
ev(L(40, 'em mil') - .2, fita_rebobina(.8), .3)
ev(L(40, 'pra ninguem') + .3, crack(), .5); ev(L(40, 'pra ninguem') + .9, S(crack(), faisca(.6)), .55)
ev(L(40, 'do outro lado') + .2, banda(mugido(1.6), 60, 700), .25)
ev(L(42, 'agora esconde') + .5, gaveta(), .35)
ev(L(43, 0) + .5, passos_corrida(3.5), .3); ev(L(43, 'de um titanossauro'), banda(mugido(2.0), 60, 600), .3)
ev(L(43, 'onde ninguem') - .2, passarinho(), .45)
ev(L(44, 'nenhum juizo') + .4, risadas(1.0), .2)

exec(fim_src)
