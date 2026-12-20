# Trilhas de "E se você viajasse pelo multiverso?" — sintetizadas do zero aqui (sem direitos autorais).
# T1 ameaça épica (orquestra grave + coral) · T2 aventura cômica (percussão leve + metais + pizzicato) · T3 mistério (caixinha + piano)
# T4 tensão (drone + batimento + tique). Cada universo ganha um instrumento: sanfona no 7, gramofone no 3, sax noir no 41, metais de estádio no 10.
# Universo 70: SILÊNCIO total de trilha. Usa os instrumentos de musica_an.py. Uso: python3 -I ferramentas/musica_mv.py assets/audio/musica.wav
import os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(AQUI, 'musica_an.py')).read()
exec(src.split('# ------------------------------- pontos da história')[0])
src2 = open(os.path.join(AQUI, 'musica_fx.py')).read()      # estilos prontos (thriller, comédia, perseguição, tensão, épico, emoção)
exec('def caixa_militar' + src2.split('\ndef caixa_militar')[1].split('PISTAS = []')[0])
DUR = 489.9; N = int(DUR * SR)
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

# ---------- instrumentos novos ----------
def sanfona(m, d, v=1.0):   # palhetas desafinadas + tremolo
    t = T(d); f = mtof(m); x = sum(saw(f * k, d) for k in (1, 1.004, .996)) / 3
    return bp(x, 300, 3500) * (1 + .25 * np.sin(2 * np.pi * 6 * t)) * adsr(d, .04, .1, .8, .15) * v * .5
def sax(m, d, v=1.0):
    t = T(d); f = mtof(m) * (1 + .006 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / .3))
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .6 + np.sin(2 * np.pi * np.cumsum(f) / SR)
    return bp(x, 250, 2400) * adsr(d, .06, .15, .7, .2) * v * .45
def coral(m, d, v=1.0):     # "aaah"
    t = T(d); x = sum(saw(mtof(m) * k, d) for k in (1, 1.005, .995))
    return (bp(x, 600, 900) + bp(x, 1050, 1400) * .6) * adsr(d, .3, .2, .8, .5) * v * .4
def gramofone(x): return bp(x, 400, 3200)

# ---------- blocos de estilo do multiverso ----------
def aventura(p, root=48, bpm=112, lead=None, mel=None, gram=False, inverte=False):
    prog = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]
    mel = mel or [72, 74, 76, 79, 77, 74, 72, 71]
    def c(t0, c, bt):
        ac = prog[c % 4]
        for k in range(8):   # pizzicato
            t = t0 + k * bt / 2; m = root + 12 + ac[k % 3] + (12 if k == 5 else 0)
            p.put(t, gramofone(pluck(m, .4)) if gram else pluck(m, .4), .2, -.3 + .2 * (k % 3))
        p.put(t0, baixo(root - 12 + ac[0], bt * .9, corte=400, curto=True), .45); p.put(t0 + 2 * bt, baixo(root - 5 + ac[0], bt * .9, corte=400, curto=True), .4)
        for k in range(4): p.put(t0 + k * bt + bt / 2, shaker(.6), .25, .4)
        p.put(t0, bumbo(.6), .5); p.put(t0 + 2 * bt, aro(.8), .35)
        if c % 2 == 1 and lead is None: acorde(p, t0 + 3 * bt, [root + 12 + x for x in ac], metal, .25, .13)
        if lead is not None:
            seq = mel[::-1] if inverte else mel
            for k in range(4):
                m = seq[(c * 4 + k) % len(seq)] - (72 - root - 24)
                s = lead(m, bt * .9); s = s[::-1] if inverte else s
                p.put(t0 + k * bt, gramofone(s) if gram else s, .22, .2)
    p.bater(bpm, c)
    if gram: p.put(p.a, vinil(p.b - p.a), 3.0)
def noir(p, root=41, bpm=72):
    prog = [[0, 3, 7, 10], [5, 8, 12, 15], [-2, 2, 5, 9], [7, 10, 13, 17]]
    mel = [65, 68, 70, 72, 70, 68, 65, 63]
    def c(t0, c, bt):
        ac = prog[c % 4]; acorde(p, t0, [root + 12 + x for x in ac[1:]], epiano, 4 * bt, .1, spread=.5)
        for k in range(4): p.put(t0 + k * bt, baixo(root - 12 + ac[0] + [0, 7, 12, 7][k], bt * .9, corte=350), .45)
        for k in range(8): p.put(t0 + k * bt / 2 + (bt / 6 if k % 2 else 0), chimbal(.5), .2, .3)
        p.put(t0 + bt, aro(.6), .3); p.put(t0 + 3 * bt, aro(.6), .3)
        for k, d in enumerate((0, 1.5, 2, 3)): p.put(t0 + d * bt, sax(mel[(c * 4 + k) % 8] - 12 + (root - 41), bt * 1.3), .35, -.2)
    p.bater(bpm, c)
def misterio(p, root=57, bpm=70, piano_=True):
    mel = [76, 79, 77, 76, 74, 76, 72, 71]
    prog = [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -1, 2]]
    def c(t0, c, bt):
        ac = prog[c % 4]
        for k in range(4): p.put(t0 + k * bt, sino(mel[(c * 4 + k) % 8] - 69 + root + 12, 2.2), .22, .3 * np.sin(k + c))
        if piano_: p.put(t0, piano(root - 12 + ac[0], 4 * bt), .35); acorde(p, t0 + bt, [root + x for x in ac], piano, 2.5, .12)
    p.put(p.a, pad(root - 12, p.b - p.a, corte=700, at=2.0), .35)
    p.bater(bpm, c)
def imperial(p, root=38, bpm=66):
    tensao(p, root, bpm, coracao_=True)
    bt = 60 / bpm
    for k, t in enumerate(np.arange(p.a + 1, p.b - 1, 8 * bt)):
        acorde(p, t, [root + 24, root + 28, root + 31], metal, .5, .22); acorde(p, t + .55, [root + 24, root + 28, root + 31], metal, 1.4, .22)
        p.put(t, taiko(1), .8)

PISTAS = []
def pista(a, b, nome, alvo=-21.0, rev=.25, fi=.4, fo=1.0):
    def dec(f): p = Pista(a, b, alvo, rev, fi, fo); p.nome = nome; f(p); PISTAS.append(p); return f
    return dec

# ===================================== AS MÚSICAS (presas às falas) =====================================
@pista(.15, Lt(2, 0), 'T1 abertura: ameaça épica (orquestra + coral)', -20, .35, .05, .4)
def _(p): epico(p, 38, 76, forte_em=Lt(1, 0)); [p.put(t, coral(62 + (k % 2) * 3, 3.6), .25) for k, t in enumerate(np.arange(Lt(1, 0), p.b - 2, 3.8))]; p.put(.15, taiko(1), 1.2)
@pista(Lt(2, 0), Lt(3, 0), 'T1 baixinho: "não sai não"', -26, .35, .3, .4)
def _(p): thriller(p, 38, 84, False)
@pista(Lt(3, 0), Lt(8, 0), 'T3 a avó: caixinha de música + piano', -22, .45, .8, .5)
def _(p): misterio(p, 57, 72)
@pista(Lt(8, 0), Lt(9, 0), 'T4 o palácio, uma hora: tique', -23, .4, .3, .3)
def _(p): tensao(p, 33, 80, coracao_=True)
@pista(Lt(9, 0), Lt(11, 0), 'T2 o visor acende: aventura cômica', -21, .25, .4, .4)
def _(p): aventura(p, 48, 112)
@pista(Lt(11, 0), Lt(12, 'universo sete') - .2, 'T2 documentário rápido (Everett)', -22, .25, .3, .3)
def _(p): aventura(p, 50, 124, lead=marimba)
@pista(Lt(12, 'universo sete') - .2, Lt(12, 'universo tres') - .1, 'T2 universo 7: sanfona ao contrário', -21, .25, .1, .2)
def _(p): aventura(p, 48, 104, lead=sanfona, inverte=True)
@pista(Lt(12, 'universo tres') - .1, Lt(12, 'universo quarenta') - .1, 'T2 universo 3: gramofone', -22, .3, .1, .2)
def _(p): aventura(p, 46, 98, lead=flauta, gram=True)
@pista(Lt(12, 'universo quarenta') - .1, Lt(15, 0), 'T2 universo 41: sax noir', -22, .35, .1, .5)
def _(p): noir(p, 41, 72); p.put(Lt(12, 'abre o casaco') + .3, coral(64, 2.6), .9); p.put(Lt(12, 'abre o casaco') + .3, coral(68, 2.6), .7)
@pista(Lt(15, 0), Lt(15, 'universo dez') - .2, 'T1 a mesma rachadura: mistério grave', -23, .35, .5, .3)
def _(p): thriller(p, 36, 88, False, piano_mel=[60, 63, 67, 62], cresce=True)
@pista(Lt(15, 'universo dez') - .2, Lt(18, 0), 'T2 universo 10: metais de estádio', -22, .3, .1, .6)
def _(p): comedia(p, 43, 120, metais=True)
@pista(Lt(18, 0), Lt(19, 'universo setenta') - .3, 'T4 "o pior de todos"', -24, .4, .3, .4)
def _(p): tensao(p, 33, 60)
# Universo 70 (linhas 19 e 20): sem trilha nenhuma.
@pista(Lt(21, 0), Lt(21, 'universo dezoito'), 'subida: sinal cheio', -22, .35, .3, .05)
def _(p): p.put(p.a, subida(p.b - p.a), 1); p.put(p.a, pad(45, p.b - p.a, corte=900, at=1.0), .5)
@pista(Lt(21, 'universo dezoito'), Lt(25, 0), 'T4 palácio 1822: tensão + metais imperiais', -21, .4, .05, .5)
def _(p): imperial(p, 38, 66)
@pista(Lt(25, 0), Lt(27, 0), 'T3 o quadro da princesa: caixinha', -22, .45, .5, .2)
def _(p): misterio(p, 55, 66, piano_=False)
@pista(Lt(27, 0), Lt(28, 0), 'T4 acelerada: a fuga pelos universos', -20, .2, .05, .3)
def _(p): perseguicao(p, 38, 156)
@pista(Lt(28, 0), Lt(31, 0), 'T2 leve com beat: comenta CASA', -22, .25, .4, .4)
def _(p): aventura(p, 50, 116, lead=marimba)
@pista(Lt(31, 0), Lt(33, 0), 'T1 grave: 2%, a setinha, "agora tudo é meu"', -21, .35, .3, .3)
def _(p): thriller(p, 36, 92, True, cresce=True); p.put(Lt(32, 0), coral(57, 3.0), .8)
@pista(Lt(33, 0), Lt(35, 0), 'T4 o titanossauro: drone + coração', -23, .4, .3, .1)
def _(p): tensao(p, 31, 70, coracao_=True)
@pista(Lt(35, 0), Lt(35, 'trinta segundos') - .1, 'T2 correria cômica', -21, .2, .05, .1)
def _(p): comedia(p, 45, 136)
@pista(Lt(35, 'trinta segundos') - .1, Lt(35, 'e o guilherme apertou') + .3, 'T1 épica no máximo: o zero', -19, .45, .05, 1.2)
def _(p): epico(p, 38, 80, forte_em=Lt(35, 'e apertou')); [p.put(t, coral(62, 3.6), .3) for t in np.arange(Lt(35, 'e apertou'), p.b - 2, 3.8)]
# último pulo: silêncio; sala da avó: novela e cuco ficam nos efeitos
@pista(Lt(36, 0), Lt(39, 0), 'T3 suave: tem gente assistindo', -23, .45, 1.0, .5)
def _(p): emocao(p, 45, 64, cordas_desde=Lt(37, 0))
@pista(Lt(39, 0), Lt(43, 0), 'T3 caixinha: a princesa era ela', -22, .45, .6, .4)
def _(p): misterio(p, 57, 66)
@pista(Lt(43, 0), Lt(44, 0), 'T2 o imperador correndo (longe)', -23, .3, .3, .3)
def _(p): comedia(p, 43, 128, metais=False)
@pista(Lt(44, 0), DUR - .3, 'T2 alegre: CTA final', -22, .25, .4, 2.0)
def _(p): aventura(p, 48, 116)
# ---------- fecha tudo ----------
print('músicas:')
for p in PISTAS:
    if p.b - p.a > .3: fecha(p)
print('reverb...')
wL = reverb(REV_L, 0); wR = reverb(REV_R, 1)
L = MIX_L + wL * .9; R = MIX_R + wR * .9
L = hp(L, 35); R = hp(R, 35)
# U70: garante silêncio total (nem o rabo do reverb)
i0, i1 = int((Lt(19, 'universo setenta') - .3) * SR), int(Lt(21, 0) * SR); L[i0:i1] = 0; R[i0:i1] = 0
pk = max(np.abs(L).max(), np.abs(R).max(), 1e-9); g = .89 / pk; L *= g; R *= g
pcm = (np.clip(np.stack([L, R], 1), -1, 1) * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(len(PISTAS), 'músicas →', sys.argv[1])
