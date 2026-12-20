# Trilhas de "E se você ganhasse os poderes do Deadpool?" (vídeo Fênix) — sintetizadas do zero aqui (sem direitos autorais).
# T1 thriller de governo (sint grave + caixa militar) · T2 comédia de ação (guitarra funk + baixo + metais) · T3 perseguição (rock eletrônico rápido)
# T4 tensão (drone + tique de relógio) · T5 épico (orquestra) · PAUSA: fita desacelerando + musiquinha de elevador. Silêncio nos picos.
# Usa os instrumentos de musica_an.py. Uso: python3 -I ferramentas/musica_fx.py assets/audio/musica.wav
import os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(AQUI, 'musica_an.py')).read()
exec(src.split('# ------------------------------- pontos da história')[0])
DUR = 723.2; N = int(DUR * SR)
MIX_L = np.zeros(N); MIX_R = np.zeros(N); REV_L = np.zeros(N); REV_R = np.zeros(N)
LIN = {}
for w in WS: LIN.setdefault(w['linha'], []).append(w)
def Lt(l, frase=None, fim=False):
    A = LIN[l]
    if not frase: return A[-1]['end'] if fim else A[0]['start']
    q = [nz(x) for x in frase.split()]
    for i in range(len(A) - len(q) + 1):
        if all(nz(A[i + j]['text']) == q[j] for j in range(len(q))): return A[i + len(q) - 1]['end'] if fim else A[i]['start']
    raise SystemExit(f'linha {l}: frase não achada: {frase}')

def caixa_militar(p, t0, t1, bt, v=.5):
    k = 0; t = t0
    while t < t1:
        p.put(t, caixa(.5 if k % 4 else .9), v, -.2)
        if k % 8 in (5, 6): p.put(t + bt / 8, caixa(.35), v * .7, -.2)
        t += bt / 2; k += 1

# ---------- blocos de estilo ----------
def thriller(p, root=38, bpm=92, militar=True, piano_mel=None, cresce=False):
    dur = p.b - p.a; p.put(p.a, pad(root, dur, corte=480, at=1.5), .8, -.3); p.put(p.a, pad(root + 7, dur, corte=620, at=2.5), .45, .3)
    bt = 60 / bpm; k = 0; t = p.a
    while t < p.b:
        e = (t - p.a) / dur if cresce else .5
        if k % 2 == 0: p.put(t, pulso(root), .7)
        p.put(t, baixo(root + 12 * (k % 8 == 7), bt / 2 * .8, corte=300, curto=True), .35)
        if militar and k % 8 == 0: p.put(t, taiko(.6 + .4 * e), .7)
        if militar and k % 16 == 12: caixa_militar(p, t, t + 2 * bt, bt, .35 + .3 * e)
        if piano_mel and k % 4 == 0: p.put(t, piano(piano_mel[(k // 4) % len(piano_mel)], 2.4), .28, .2)
        if k % 2 == 1: p.put(t, tique(.5), .5, .4)
        t += bt / 2; k += 1
def comedia(p, root=40, bpm=108, metais=True):   # guitarra funk abafada + baixo slap + metais
    prog = [[0, 7, 10, 15], [5, 12, 15, 19], [0, 7, 10, 15], [7, 14, 17, 22]]
    def c(t0, c, bt):
        ac = prog[c % 4]; r = root + ac[0]
        for k in range(16):
            t = t0 + k * bt / 4
            if k in (0, 3, 6, 10, 12, 14): p.put(t, baixo(r + (12 if k in (6, 14) else 0), bt / 4 * .9, corte=900, curto=True), .55)
            if k % 2 == 1: acorde(p, t, [root + 24 + x for x in ac[1:]], pluck, .12, .14, spread=.3, bril=.4)
            if k % 4 == 2: p.put(t, chimbal(.7), .3, .3)
        for k in (0, 2): p.put(t0 + k * bt, bumbo(.8), .8)
        for k in (1, 3): p.put(t0 + k * bt, caixa(.7), .5)
        p.put(t0 + 3.5 * bt, chimbal(.6, True), .25, .3)
        if metais and c % 2 == 1: acorde(p, t0 + 2.5 * bt, [root + 24 + x for x in ac[1:]], metal, .3, .14); acorde(p, t0 + 3 * bt, [root + 24 + x for x in ac[1:]], metal, .45, .16)
    p.bater(bpm, c)
def perseguicao(p, root=40, bpm=152):
    ost = [0, 3, 7, 3, 0, 3, 8, 3, 0, 3, 7, 3, -2, 2, 5, 2]
    def c(t0, c, bt):
        for k in range(16):
            t = t0 + k * bt / 4; m = root + 12 + ost[k] + (5 if c % 4 >= 2 else 0)
            p.put(t, arpsyn(m + 12, bt / 4 * .9, corte=3400), .22, -.4 + .8 * (k % 2))
            p.put(t, baixo(root + (5 if c % 4 >= 2 else 0), bt / 4 * .8, corte=700, curto=True), .35)
            p.put(t, chimbal(.5 if k % 2 else .8), .25, .3)
        for k in range(4): p.put(t0 + k * bt, bumbo(.9), .9)
        for k in (1, 3): p.put(t0 + k * bt, caixa(.9), .7)
        acorde(p, t0, [root + 12, root + 19, root + 24], supersaw, 4 * bt * .95, .1, corte=2200)
        if c % 4 == 0: p.put(t0, prato(), .35)
    p.bater(bpm, c)
def tensao(p, root=33, bpm=60, coracao_=False):
    dur = p.b - p.a; p.put(p.a, pad(root, dur, corte=300, at=2.5), 1); p.put(p.a, cordas(root + 12, dur, at=4.0, corte=800), .3)
    for k, t in enumerate(np.arange(p.a, p.b, 60 / bpm / 2)): p.put(t, tique(.8 if k % 2 == 0 else .45), .8, .4 if k % 2 else -.4)
    if coracao_:
        for t in np.arange(p.a + 1, p.b, 60 / 84): p.put(t, coracao(.8), .55)
def epico(p, root=38, bpm=76, forte_em=None):
    prog = [[0, 12, 15, 19], [-4, 12, 15, 20], [-7, 12, 17, 20], [-5, 11, 14, 19]]
    def c(t0, c, bt):
        ac = prog[c % 4]; forte = forte_em is None or t0 >= forte_em
        acorde(p, t0, [root + 12 + x for x in ac[1:]], cordas, 4 * bt, .2 if forte else .12, at=.6, corte=2600 if forte else 1500)
        p.put(t0, cordas(root + ac[0], 4 * bt, at=.4, corte=900), .35)
        if forte:
            p.put(t0, taiko(1), .9); p.put(t0 + 2 * bt, taiko(.7), .7); p.put(t0 + 3.5 * bt, tom(40), .5)
            acorde(p, t0, [root + 24 + x for x in ac[1:3]], metal, 1.4, .12)
            for k, m in enumerate([ac[3], ac[2], ac[3] + 5, ac[3]]): p.put(t0 + k * bt, flauta(root + 24 + m, bt * .95), .12, .3)
        if c % 4 == 0 and forte: p.put(t0, prato(1, 3.0), .3)
    p.bater(bpm, c)
def emocao(p, root=45, bpm=66, cordas_desde=None):
    prog = [[0, 15, 19, 24], [-4, 15, 20, 24], [-9, 15, 19, 22], [-2, 14, 17, 22]]
    def c(t0, c, bt):
        ac = prog[c % 4]; p.put(t0, piano(root + ac[0] - 12, 4 * bt), .45)
        for k, m in enumerate([ac[1], ac[2], ac[3], ac[2] + 12, ac[3], ac[2]]): p.put(t0 + k * bt * 2 / 3, piano(root + m, 2.2), .25, .3 * np.sin(k))
        if cordas_desde is not None and t0 >= cordas_desde: acorde(p, t0, [root + x for x in ac[1:]], cordas, 4 * bt, .16, at=1.0, corte=1800)
    p.bater(bpm, c)
def elevador(p, root=53, bpm=96):   # bossinha de elevador: epiano + baixo macio + vassourinha
    prog = [[0, 4, 11, 14], [2, 5, 9, 12], [-1, 2, 5, 9], [0, 4, 7, 11]]
    mel = [76, 74, 72, 74, 76, 79, 77, 74]
    def c(t0, c, bt):
        ac = prog[c % 4]
        for k, d in enumerate((0, 1.5, 2.5)): acorde(p, t0 + d * bt, [root + 12 + x for x in ac[1:]], epiano, bt * 1.2, .13, spread=.4)
        p.put(t0, baixo(root - 12 + ac[0], 1.5 * bt, corte=300), .4); p.put(t0 + 2 * bt, baixo(root - 5 + ac[0], 1.5 * bt, corte=300), .35)
        for k in range(8): p.put(t0 + k * bt / 2, shaker(.5), .25, .4)
        for k in (0, 2, 3): p.put(t0 + k * bt + (bt / 2 if k == 3 else 0), flauta(mel[(c * 3 + k) % 8] - 2, bt * .9), .1, -.2)
    p.bater(bpm, c)
def fanfarra(p, root=50):
    for k, (d, ac) in enumerate([(0, [0, 4, 7]), (.35, [0, 4, 7]), (.7, [5, 9, 12]), (1.4, [7, 11, 14, 19])]):
        acorde(p, p.a + d, [root + 12 + x for x in ac], metal, .32 if k < 3 else 2.0, .2)
    p.put(p.a, taiko(1), 1); p.put(p.a + 1.4, taiko(1), 1); p.put(p.a + 1.4, prato(1, 3.0), .5)

PISTAS = []
def pista(a, b, nome, alvo=-21.0, rev=.25, fi=.4, fo=1.0):
    def dec(f): p = Pista(a, b, alvo, rev, fi, fo); p.nome = nome; f(p); PISTAS.append(p); return f
    return dec

# ===================================== AS MÚSICAS (presas às falas) =====================================
@pista(.55, Lt(0, 'e joga na') + .6, 'T1 sala de crise: thriller de governo', -21, .3, .05, .05)
def _(p): thriller(p, 38, 92, True, cresce=True); p.put(.6, taiko(1), 1.2); p.put(.6, prato(1, 3), .5)
@pista(Lt(0, 'o homem do') - .2, Lt(2, 0), 'T1 ficha do Dante + general', -22, .3, .3, .6)
def _(p): thriller(p, 36, 92, True, piano_mel=[62, 61, 57, 60])
@pista(Lt(2, 0) + .2, Lt(3, 'o corpo nao') + .2, 'T1 1990: arquivo, cal, galpão (caixa militar)', -22, .35, .8, .05)
def _(p): thriller(p, 33, 80, True, piano_mel=[57, 60, 56, 55, 57, 53], cresce=True); p.put(p.b - 3, subida(3), .7)
@pista(Lt(4, 0) + .3, Lt(4, 'quando uma van') - .1, 'T2 noite de entrega: lo-fi', -23, .3, .6, .3)
def _(p): comedia(p, 41, 92, metais=False)
@pista(Lt(4, 'quando uma van'), Lt(5, 'e acertou a moto') + .05, 'T3 a van a 160: perseguição', -19, .15, .02, .02)
def _(p): perseguicao(p, 40, 156)
@pista(Lt(5, 'os doze frascos') - .5, Lt(6, 0), 'T4 laudo: drone baixo', -26, .5, 1.2, .5)
def _(p): tensao(p, 33, 50)
@pista(Lt(6, 0) + .2, Lt(9, 0), 'T4 IML: gaveta (drone + relógio)', -25, .4, .6, .1)
def _(p): tensao(p, 35, 60)
@pista(Lt(10, 0) + .2, Lt(14, 0), 'T2 IML e o narrador: comédia de ação', -21, .2, .3, .8)
def _(p): comedia(p, 40, 112)
@pista(Lt(14, 0) + .1, Lt(15, 0), 'T1 governo x Dante: thriller', -22, .3, .5, .5)
def _(p): thriller(p, 38, 96, True, piano_mel=[62, 65, 61, 58], cresce=True)
@pista(Lt(15, 0) + .1, Lt(18, 'puxou uma faca') + .1, 'T4 o Dante no meio-fio: tensão + relógio', -24, .4, .8, .05)
def _(p): tensao(p, 31, 66, coracao_=True)
@pista(Lt(18, 'e o guilherme fez'), Lt(19, 0), 'T3 fuga pela avenida', -19, .15, .05, .3)
def _(p): perseguicao(p, 38, 160)
@pista(Lt(19, 0) + .1, Lt(22, 'a major raquel'), 'T2 o narrador ajuda sem querer', -21, .2, .2, .6)
def _(p): comedia(p, 43, 120)
@pista(Lt(22, 'a major raquel'), Lt(29, 0), 'T1 no carro da major', -23, .3, .6, .05)
def _(p): thriller(p, 36, 84, False, piano_mel=[60, 63, 67, 62])
@pista(Lt(29, 0), Lt(31, 0), 'T2 pânico do narrador (metais)', -21, .2, .02, .4)
def _(p): comedia(p, 45, 132)
@pista(Lt(31, 0) + .1, Lt(31, 'no primeiro'), 'T4 criopreservação: gelo', -24, .5, .8, .3)
def _(p): tensao(p, 34, 56); [p.put(t, sino(84 + (k % 3) * 3, 2.5), .18, .4) for k, t in enumerate(np.arange(p.a + 1, p.b, 2.2))]
@pista(Lt(31, 'no primeiro'), Lt(32, 'congela') + .2, 'T3 pulo do carro até o shopping', -19, .15, .02, .02)
def _(p): perseguicao(p, 41, 156)
@pista(Lt(32, 'congela') + 1.0, Lt(36, 'pode voltar') + .3, 'PAUSA: musiquinha de elevador', -23, .35, .8, .3)
def _(p): elevador(p, 53, 96)
@pista(Lt(37, 0) + .2, Lt(38, 'quando todas'), 'T2 praça de alimentação', -22, .2, .4, .05)
def _(p): comedia(p, 41, 104, metais=False)
@pista(Lt(38, 'quando todas') + .6, Lt(41, 0), 'T4 TV: a major refém (drone + relógio)', -23, .4, .8, .4)
def _(p): tensao(p, 32, 72, coracao_=True)
@pista(Lt(41, 0) + .1, Lt(44, 0), 'T2 spoiler (comédia curtinha)', -23, .2, .3, .5)
def _(p): comedia(p, 43, 116, metais=True)
@pista(Lt(44, 0) + .1, Lt(46, 0), 'T4 plano do galpão: tique crescendo', -22, .4, .6, .1)
def _(p): tensao(p, 33, 80, coracao_=True); p.put(p.b - 3, subida(3), .6)
@pista(Lt(48, 0), Lt(49, 0) + .2, 'T3 luta: rock eletrônico pesado', -19, .15, .02, .3)
def _(p): perseguicao(p, 38, 168)
@pista(Lt(50, 'garoto') + .3, Lt(52, 'e com a mao'), 'T4 energia 3%: coração + drone', -22, .4, .8, .05)
def _(p): tensao(p, 31, 76, coracao_=True); p.put(p.b - 4, subida(4), .8)
@pista(Lt(52, 'e com a mao'), Lt(52, 'nao consertar') + 1.5, 'T5 nitrogênio: orquestra épica', -19, .4, .05, 1.2)
def _(p): epico(p, 38, 76, forte_em=Lt(52, 'nitrogenio'))
@pista(Lt(53, 0), Lt(55, 'depois rasgou'), 'T5 congelados: cordas baixas', -25, .55, 1.5, .1)
def _(p): emocao(p, 45, 56, cordas_desde=Lt(55, 0))
@pista(Lt(55, 'depois rasgou'), Lt(56, 0), 'T5 a escolha da major: orquestra', -20, .45, .05, 1.5)
def _(p): epico(p, 45, 70, forte_em=Lt(55, 'depois rasgou'))
@pista(Lt(57, 'o dante') - .2, Lt(57, 'fazer entrega'), 'T5 o tanque: cordas frias', -24, .5, .8, .3)
def _(p): emocao(p, 45, 60, cordas_desde=p.a)
@pista(Lt(57, 'fazer entrega'), Lt(58, 'pousou'), 'T2 de volta às entregas', -21, .2, .3, .1)
def _(p): comedia(p, 43, 116)
@pista(Lt(58, 'pousou'), Lt(61, 0), 'T5 fanfarra do helicóptero', -20, .35, .02, .6)
def _(p): fanfarra(p, 50); epico(p, 50, 92)
@pista(Lt(61, 0), 722.9, 'T2 CTA e briga do final', -21, .2, .4, .6)
def _(p): comedia(p, 43, 120)
# ---------- fecha tudo ----------
print('músicas:')
for p in PISTAS:
    if p.b - p.a > .3: fecha(p)
print('reverb...')
wL = reverb(REV_L, 0); wR = reverb(REV_R, 1)
L = MIX_L + wL * .9; R = MIX_R + wR * .9
L = hp(L, 35); R = hp(R, 35)
pk = max(np.abs(L).max(), np.abs(R).max(), 1e-9); g = .89 / pk; L *= g; R *= g
pcm = (np.clip(np.stack([L, R], 1), -1, 1) * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(len(PISTAS), 'músicas →', sys.argv[1])
