# Trilhas de "E se você pudesse ver quantos dias cada pessoa ainda tem de vida?" — sintetizadas do zero aqui (sem direitos autorais).
# A trilha troca a cada parte da história (mais de 30 trocas): thriller no ônibus, perseguição no freio de mão, mistério na menina,
# comédia nas piadas, noir no Ferraz, tensão com coração, épica na válvula, fanfarra nos 21 milhões de zeros, emoção no hospital.
# Usa os instrumentos de musica_an.py, os estilos de musica_fx.py e os de musica_mv.py. Uso: python3 -I ferramentas/musica_nu.py assets/audio/musica.wav
import os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(AQUI, 'musica_an.py')).read()
exec(src.split('# ------------------------------- pontos da história')[0])
src2 = open(os.path.join(AQUI, 'musica_fx.py')).read()
exec('def caixa_militar' + src2.split('\ndef caixa_militar')[1].split('PISTAS = []')[0])
src3 = open(os.path.join(AQUI, 'musica_mv.py')).read()
DUR = 826.9; N = int(DUR * SR)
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
exec(src3.split('# ---------- instrumentos novos ----------')[1].split('PISTAS = []')[0])

PISTAS = []
def pista(a, b, nome, alvo=-21.0, rev=.25, fi=.4, fo=1.0):
    def dec(f): p = Pista(a, b, alvo, rev, fi, fo); p.nome = nome; f(p); PISTAS.append(p); return f
    return dec

# ===================================== AS MÚSICAS (presas às falas) =====================================
@pista(.1, Lt(2, 'levantou'), 'T1 abertura: thriller no ônibus (relógio + sint grave)', -21, .3, .05, .4)
def _(p): thriller(p, 38, 92, True, cresce=True); p.put(.1, taiko(1), 1.1)
@pista(Lt(2, 'levantou'), Lt(4, 'e parou') + .4, 'T4 o ônibus desgovernado: perseguição', -20, .2, .05, .5)
def _(p): perseguicao(p, 40, 158)
@pista(Lt(4, 'e parou') + .4, Lt(5, 0), 'T3 a menina e o zero girando: caixinha', -22, .45, .5, .4)
def _(p): misterio(p, 57, 70)
@pista(Lt(5, 0), Lt(8, 0), 'T2 "eu não fumo": comédia', -22, .25, .2, .4)
def _(p): comedia(p, 41, 104, metais=False)
@pista(Lt(8, 0), Lt(10, 0), 'T4 as regras / nove dias: coração', -23, .4, .4, .4)
def _(p): tensao(p, 33, 70, coracao_=True)
@pista(Lt(10, 0), Lt(13, 0), 'T2 Praça da Sé: aventura com pizzicato', -22, .25, .4, .4)
def _(p): aventura(p, 48, 112)
@pista(Lt(13, 0), Lt(14, 0), 'T2 "uma estrela, moça?": comédia com metais', -22, .25, .1, .3)
def _(p): comedia(p, 43, 120)
@pista(Lt(14, 0), Lt(15, 0), 'T2 estrada até Jundiaí: marimba', -22, .25, .3, .3)
def _(p): aventura(p, 50, 124, lead=marimba)
@pista(Lt(15, 0), Lt(16, 0), 'T4 21 milhões: drone', -22, .45, .2, .5)
def _(p): tensao(p, 31, 58); p.put(Lt(15, 'vinte e um'), taiko(1), .9)
@pista(Lt(16, 0), Lt(18, 0), 'T2 delegacia: bossinha de repartição', -23, .3, .4, .4)
def _(p): elevador(p, 53, 96)
@pista(Lt(18, 0), Lt(21, 0), 'T3 o homem de terno cinza: sax noir', -22, .35, .3, .4)
def _(p): noir(p, 41, 72)
@pista(Lt(21, 0), Lt(21, 'ele subiu'), 'T4 seguindo de moto: perseguição', -21, .2, .1, .3)
def _(p): perseguicao(p, 38, 150)
@pista(Lt(21, 'ele subiu'), Lt(22, 0), 'T1 a prancheta e o nome: mistério grave', -22, .35, .2, .3)
def _(p): thriller(p, 36, 84, False, piano_mel=[60, 63, 67, 62], cresce=True)
@pista(Lt(22, 0), Lt(25, 0), 'T1 o vídeo removido: thriller', -22, .3, .3, .3)
def _(p): thriller(p, 38, 96, True, piano_mel=[62, 65, 61, 58])
@pista(Lt(25, 0), Lt(29, 0), 'T4 meia-noite, capuz, Ferraz: coração', -22, .4, .1, .4)
def _(p): tensao(p, 33, 66, coracao_=True)
@pista(Lt(29, 0), Lt(33, 0), 'T1 o cloro e os 40 planos: thriller crescendo', -21, .35, .3, .3)
def _(p): thriller(p, 36, 88, False, cresce=True); p.put(Lt(30, 'cento e oitenta'), taiko(1), .8)
@pista(Lt(33, 0), Lt(34, 0), 'T5 61 anos dentro de um helicóptero: emoção', -22, .45, .4, .3)
def _(p): emocao(p, 45, 62, cordas_desde=p.a)
@pista(Lt(34, 0), Lt(37, 0), 'T2 CTA VAI ou FICA: alegre', -22, .25, .3, .4)
def _(p): aventura(p, 48, 116)
@pista(Lt(37, 0), Lt(39, 'ele chutou'), 'T4 trancado até quarta: tique', -23, .4, .3, .1)
def _(p): tensao(p, 33, 80, coracao_=True)
@pista(Lt(39, 'ele chutou'), Lt(40, 0), 'T4 a fuga no corredor de motos', -20, .2, .05, .4)
def _(p): perseguicao(p, 40, 162)
@pista(Lt(40, 0), Lt(41, 0), 'T4 "seis?": drone curto', -23, .45, .1, .3)
def _(p): tensao(p, 34, 56)
@pista(Lt(41, 0), Lt(47, 0), 'T3 o complexo e a doutora Helena: caixinha sem piano', -23, .45, .5, .4)
def _(p): misterio(p, 55, 66, piano_=False)
@pista(Lt(47, 0), Lt(50, 0), 'T1 a válvula um: épica, os oitos subindo', -21, .4, .3, .5)
def _(p): epico(p, 38, 76, forte_em=Lt(47, 'tremeu')); [p.put(t, coral(62 + (k % 2) * 3, 3.6), .22) for k, t in enumerate(np.arange(Lt(47, 'tremeu'), p.b - 2, 3.8))]
@pista(Lt(50, 0), Lt(54, 0), 'T3 Paranapiacaba na neblina: caixinha + piano', -23, .5, .5, .4)
def _(p): misterio(p, 57, 72)
@pista(Lt(54, 0), Lt(54, 'mas o numero'), 'T2 montagem dos dias: marimba', -22, .25, .2, .3)
def _(p): aventura(p, 50, 120, lead=marimba)
@pista(Lt(54, 'mas o numero'), Lt(55, 0), 'T1 polícia no portão: thriller', -21, .3, .1, .2)
def _(p): thriller(p, 36, 96, True, cresce=True)
@pista(Lt(55, 0), Lt(61, 0), 'T4 zero na frente do capitão: coração', -22, .4, .05, .4)
def _(p): tensao(p, 32, 72, coracao_=True)
@pista(Lt(61, 0), Lt(63, 0), 'T1 a tempestade e a pressão subindo', -21, .35, .3, .3)
def _(p): thriller(p, 36, 92, True, cresce=True)
@pista(Lt(63, 0), Lt(67, 0), 'T5 "se eu não voltar": piano e cordas', -23, .5, .5, .3)
def _(p): emocao(p, 45, 56, cordas_desde=Lt(64, 0))
@pista(Lt(67, 0), Lt(67, 'e a valvula fechou') + .2, 'T1 a válvula seis: épica no máximo', -19, .4, .1, .4)
def _(p): epico(p, 38, 80, forte_em=Lt(67, 'cedeu')); p.put(p.b - 3, subida(3), .7)
@pista(Lt(67, 'e a valvula fechou') + .2, Lt(67, 'menos um'), 'T1 21 milhões de zeros girando: fanfarra', -19, .45, .05, .6)
def _(p): fanfarra(p, 50); epico(p, 50, 92)
@pista(Lt(67, 'menos um') + .3, Lt(67, 'tremeu'), 'T4 em cima do tanque: só drone (o coração fica nos efeitos)', -26, .5, .8, .2)
def _(p): tensao(p, 31, 52)
# o zero tremeu -> branco: silêncio total de trilha
@pista(Lt(68, 0), Lt(71, 0), 'T5 hospital e o 23.402: emoção', -22, .5, 1.5, .3)
def _(p): emocao(p, 45, 60, cordas_desde=Lt(70, 0)); p.put(Lt(70, 'vinte e tres'), coral(64, 3.4), .3)
@pista(Lt(71, 0), Lt(74, 0), 'T2 a TV e o Ferraz preso: comédia leve', -23, .3, .3, .4)
def _(p): comedia(p, 43, 108, metais=False)
@pista(Lt(74, 0), Lt(76, 0), 'T2 quinta-feira no ônibus: bossinha', -23, .3, .5, .3)
def _(p): elevador(p, 53, 96)
@pista(Lt(76, 0), Lt(78, 0), 'T3 Copacabana: mistério crescendo até o 30', -22, .4, .3, .2)
def _(p): misterio(p, 57, 74); p.put(Lt(77, 'trinta'), taiko(1), 1.0)
@pista(Lt(78, 0), Lt(79, 0), 'T1 "o Ferraz não é o único que sabe"', -22, .35, .1, .2)
def _(p): thriller(p, 36, 88, False, piano_mel=[60, 63, 67, 62])
@pista(Lt(79, 0), Lt(80, 0), 'T2 CTA final: alegre', -22, .25, .3, .5)
def _(p): aventura(p, 48, 116)
@pista(Lt(80, 0), DUR - .3, 'T5 final: os dois reflexos', -22, .5, .4, 1.6)
def _(p): emocao(p, 45, 64, cordas_desde=p.a)
# ---------- fecha tudo ----------
print('músicas:')
for p in PISTAS:
    if p.b - p.a > .3: fecha(p)
print('reverb...')
wL = reverb(REV_L, 0); wR = reverb(REV_R, 1)
L = MIX_L + wL * .9; R = MIX_R + wR * .9
L = hp(L, 35); R = hp(R, 35)
i0, i1 = int((Lt(67, 'tremeu') + .3) * SR), int(Lt(68, 0) * SR); L[i0:i1] *= np.linspace(1, 0, i1 - i0) ** 4; R[i0:i1] *= np.linspace(1, 0, i1 - i0) ** 4
pk = max(np.abs(L).max(), np.abs(R).max(), 1e-9); g = .89 / pk; L *= g; R *= g
pcm = (np.clip(np.stack([L, R], 1), -1, 1) * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(len(PISTAS), 'músicas →', sys.argv[1])
