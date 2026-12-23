# Efeitos sonoros de "E se você pudesse ver quantos dias cada pessoa ainda tem de vida?" — tudo gerado do zero (sem direitos autorais).
# Reaproveita a biblioteca de efeitos_fx.py. Cada som liga com o que aparece na tela: placar virando (TRRRR-CLAC) quando um número muda,
# brilho quando sobe, baque grave quando vira zero, CLANK da válvula, coração ficando lento, bipe do monitor, mar de Copacabana.
# Uso: python3 -I ferramentas/efeitos_nu.py assets/audio/efeitos.wav   (depois: bash ferramentas/mixar.sh)
import os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(AQUI, 'efeitos_fx.py')).read().replace('DURV = 723.2', 'DURV = 826.9').replace('import("./ui_fx.mjs")', 'import("./ui_nu.mjs")')
src = src.replace("src = open(os.path.join(AQUI, 'efeitos_foco.py')).read()", "src = open(os.path.join(AQUI, 'efeitos_foco.py')).read().replace(\"'DUR = 747.0'\", \"'DUR = 830.0'\")")
cab, resto = src.split('# ---------- sons da camada de tela ----------')
exec(cab)
fim_src = 'def salva(nome, L, R):' + resto.split('def salva(nome, L, R):')[1]

# ---------- sons novos ----------
def flap(n=9, dt=.034):     # placar de estádio virando (TRRRR-CLAC)
    out = np.zeros(int((n * dt + .3) * SR))
    for k in range(n):
        s = S(clack() * rng.uniform(.45, .7), ruido(.03, 1500, 7000) * env(.03, .001, .012) * .5); i = int(k * dt * SR); out[i:i + len(s)] += s[:len(out) - i]
    s = clack() * 1.1; i = int(n * dt * SR); out[i:i + len(s)] += s[:len(out) - i]; return out
def flap_longo(d=2.5): return S(*[np.concatenate([np.zeros(int(k * .5 * SR)), flap(12, .04) * (1 - k / (d / .5 + 1))]) for k in range(int(d / .5))])
def sobe(): return S(flap(), brilhos(1.0) * .5)                       # número subiu (flash verde)
def zera(): return S(flap(6, .05), whoomp_escuro() * .8)              # virou zero (pulso vermelho escuro)
def clank(): return S(impacto() * .7, clack() * 1.6, seno(150, .7, .001, .35) * .6, seno(620, 1.4, .001, .8) * .25, seno(931, 1.2, .001, .7) * .18)
def torcida(d=4.0): t = T(d); return S(aplauso(d) * .7, ruido(d, 300, 3200) * np.minimum(1, t / .6) * np.minimum(1, (d - t) / 1.2) * .5)
def compressoes(d, f=1.85): return S(*[np.concatenate([np.zeros(int(k / f * SR)), tum() * .35]) for k in range(int(d * f))])
def respira_masc(d): return S(*[np.concatenate([np.zeros(int(k * 1.9 * SR)), banda(respira(1.5), 300, 1600) * (.9 if k % 2 else .6)]) for k in range(int(d / 1.9))])
def ondas_mar(d): t = T(d); return lp(ruido(d, 80, 2500), 1800) * (.45 + .55 * np.sin(2 * np.pi * t / 6.5) ** 2) * .5 if 'lp' in globals() else banda(ruido(d, 80, 1800), 80, 1800) * (.45 + .55 * np.sin(2 * np.pi * t / 6.5) ** 2) * .5
def trilhos(d, ritmo=.42): return S(*[np.concatenate([np.zeros(int((k * ritmo + (.12 if k % 2 else 0)) * SR)), clack() * .5]) for k in range(int(d / ritmo))])
def apito_trem(d=1.6): t = T(d); return S(seno(311, d, .05, .3) * .3, seno(370, d, .05, .3) * .25, seno(466, d, .05, .3) * .2) * (1 + .03 * np.sin(t * 30))
def trovao(): return banda(estrondo(), 30, 1400) * 1.2
def porta_pneu(): return S(tsss(.7) * .8, clack() * .5)
def escada_metal(d, ritmo=.32): return S(*[np.concatenate([np.zeros(int(k * ritmo * SR)), S(clack() * .5, seno(420, .25, .001, .15) * .15)]) for k in range(int(d / ritmo))])
def onda_azul(): return S(fuum() * 1.2, brilhos(1.4) * .6, impacto() * .4)
def pa(): return S(tum() * .6, clack() * .8)

# ---------- sons da camada de tela ----------
UIS = {'pop': pop, 'tum': tum, 'swell': swell, 'pagina': lambda: papel(.5), 'tique': tique, 'bipe': bipe, 'ding': ding, 'alerta': alerta, 'hud': hud,
       'carimbo': carimbo, 'vidro': lambda: vidro(1.4), 'plim': plim_, 'plimgrave': plimgrave, 'boing': boing, 'whoosh': whoosh, 'ops': ops_s, 'crack': crack,
       'clique': clique, 'confete': confete, 'sino': sino, 'holo': holo, 'brilho': lambda: brilhos(1.2), 'plop': plop, 'onda': onda_azul, 'pa': pa}
UIG = {'pop': .3, 'tum': .45, 'swell': .35, 'pagina': .3, 'tique': .12, 'bipe': .4, 'ding': .35, 'alerta': .4, 'hud': .3, 'carimbo': .45, 'vidro': .6, 'plim': .4,
       'plimgrave': .4, 'boing': .3, 'whoosh': .25, 'ops': .35, 'crack': .5, 'clique': .45, 'confete': .45, 'sino': .4, 'holo': .35, 'brilho': .35, 'plop': .35, 'onda': .7, 'pa': .5}
for e in UI: ev(e[0], UIS[e[1]](), UIG[e[1]] * (e[2] if len(e) > 2 else 1.0))

# ---------- ambientes (bem baixos) ----------
AMBIENTES = [(0, L(4, 'e parou') + .5, 'onibus', .5), (L(4, 'e parou') + .5, L(8, 0), 'cidade', .35), (L(10, 0), L(14, 0), 'cidade', .45), (L(14, 0), L(15, 0), 'vento', .35),
  (L(16, 0), L(21, 0), 'crise', .35), (L(21, 'ele subiu'), L(22, 0), 'sala', .3), (L(25, 'quando tiraram'), L(39, 0), 'galpao', .3), (L(39, 0), L(41, 0), 'cidade', .4),
  (L(41, 0), L(50, 0), 'galpao', .35), (L(50, 0), L(54, 0), 'vento', .35), (L(54, 0), L(61, 0), 'galpao', .3), (L(61, 0), L(68, 0) - .5, 'chuva', .5),
  (L(68, 0), L(74, 0), 'sala', .3), (L(74, 0), L(76, 0), 'onibus', .45), (L(76, 0), L(78, 0), 'passaros', .3), (L(78, 0), 826.5, 'onibus', .4)]

# ---------- o ônibus ----------
ev(L(0, 'um numero vermelho'), flap(), .3); ev(L(0, 'onze mil'), flap(), .22, -.4); ev(L(0, 'vinte e dois mil'), flap(), .22, .4); ev(L(0, 'zero', fim=True) - .3, zera(), .4)
ev(L(2, 'levou a mao') + .3, S(baque(), buzina2() * .6), .45)
ev(L(2, 'a sessenta'), motor_carro(4.0), .35)
ev(L(4, 'ele puxou') + .1, S(trava(), freio_ar()), .55); ev(L(4, 'arrastou de lado'), pneus(2.2), .6); ev(L(4, 'e parou') + .2, S(baque(), impacto() * .4), .5)
ev(L(4, 'girou'), sobe(), .45); ev(L(4, 'sorriu') + .2, passos(4, .4), .2)
ev(L(4, 'ate a ambulancia') - .5, sirene(3.5), .25, .5); ev(L(4, 'fechar a porta'), porta_carro(), .35)
ev(L(4, 'nove', fim=True) - .35, S(flap(), tum() * .6), .45)
# ---------- regras / Praça da Sé / estrada ----------
ev(L(8, 'a meia-noite') + .3, tique(), .3); ev(L(8, 'o numero muda') + .1, sobe(), .3)
ev(L(10, 'ele desceu') - .5, moto(1.2), .3); ev(L(10, 'tirou o capacete'), S(woosh(.4, 300, 3000), baque() * .3), .3)
ev(L(10, 'o mesmo numero') + .2, S(flap(12, .03), tum() * .5), .4)
ev(L(12, 'pegou os cafes'), xicara(), .35); ev(L(12, 'deu uma estrela'), notificacao(), .35)
ev(L(14, 0), moto(L(15, 0) - L(14, 0) - .5), .35)
for f_ in ('quilometro trinta', 'quilometro quarenta', 'quilometro cinquenta'): ev(L(14, f_) + .5, flap(), .25)
# ---------- delegacia / Ferraz / Alphaville ----------
ev(L(16, 'girando uma caneta'), caneta(2.5), .25)
ev(L(18, 0) + .5, botas(4.0, .5, .5), .3); ev(L(18, 'catorze mil'), S(flap(), tum() * .4), .35)
ev(L(21, 0), porta_carro(), .35); ev(L(21, 'seguiu de moto'), moto(6.0, 1.2), .35)
ev(L(21, 'ele subiu'), escada_metal(3.0, .3), .25); ev(L(21, 'uma prancheta'), papel(1.0), .4); ev(L(21, 'tinha um nome'), S(whoomp_escuro(), tum() * .5), .45)
ev(L(23, 'vinte e tres mil') , S(*[np.concatenate([np.zeros(int(k * .18 * SR)), notificacao() * .5]) for k in range(8)]), .3)
ev(L(23, 'video removido'), erro(), .45)
ev(L(25, 0), S(sino(), tique()), .35); ev(L(25, 'viraram oito'), S(flap_longo(2.0), tum() * .5), .4)
ev(L(25, 'arrombaram'), arromba(), .65); ev(L(25, 'van fechada'), porta_carro(), .4); ev(L(25, 'tomando cafe'), xicara(), .35)
ev(L(30, 0) + .3, hud(), .3)
ev(L(33, 'piscou'), sobe(), .5)
ev(L(37, 'voltou') + .2, flap(), .4)
ev(L(39, 'a van parou'), S(freio_ar(), pneus(.9) * .5), .35); ev(L(39, 'cochilando'), banda(respira(2.5), 200, 1200), .2)
ev(L(39, 'ele chutou'), arromba(), .6); ev(L(39, 'rolou no asfalto'), S(baque(), arrasto(.7)), .5); ev(L(39, 'trinta motoboys'), S(moto(4.0), moto(4.0, 1.3)), .35)
ev(L(39, 'era seis') - .2, zera(), .4)
# ---------- complexo químico ----------
ev(L(41, 'quarenta marmitas') + .5, papel(1.2), .3)
ev(L(47, 'pegou o radio'), radio(2.2), .35); ev(L(47, 'abrir a valvula'), clank(), .5); ev(L(47, 'o cloro comecava'), jato(3.0), .2)
ev(L(47, 'tremeu'), S(sobe(), flap(14, .03)), .5)
for k in range(10): ev(L(47, 'os oitos') + .4 + k * .35, S(flap(5, .03), brilhos(.6) * .3), .22, (k % 3 - 1) * .5)
ev(L(50, 'cinco locomotivas'), apito_trem(2.0), .25); ev(L(52, 'subiu') , sobe(), .5)
ev(L(53, 'sobe ai') + .5, S(motor_carro(4.0), trilhos(4.0)), .35)
ev(L(54, 0), trilhos(6.0, .36), .3); ev(L(54, 'os numeros subindo'), S(flap_longo(2.5), brilhos(1.2) * .4), .35)
for k, f_ in enumerate(('quatro', 'tres', 'dois', 'um')): ev(L(54, f_, fim=False) + .05, flap(5, .03), .35)
ev(L(54, 'seis viaturas'), sirene(4.0), .3, .3)
ev(L(55, 'virou zero'), zera(), .6)
ev(L(56, 0), botas(1.6, .3), .3)
ev(L(58, 'ele entregou'), clique(), .3)
ev(L(61, 'tirou a mao'), arrasto(.4), .25); ev(L(61, 'girou de volta'), sobe(), .45); ev(L(61, 'oito mil'), sobe(), .4, .4)
ev(L(61, 'numero zero'), S(flap_longo(1.5), whoomp_escuro() * .6), .4)
for t in (L(61, 'quinze e trinta') + .5, L(62, 0) + 2.0, L(63, 'chiando') + .3, L(66, 0) + .3): ev(t, trovao(), .4)
ev(L(61, 'travou'), S(clank(), crack()), .5)
ev(L(62, 'a pressao'), tsss(2.0), .3); ev(L(63, 'chiando'), tsss(3.0), .45); ev(L(63, 'zero de novo'), zera(), .45)
# ---------- a válvula ----------
ev(L(67, 0), S(woosh(.5, 300, 3000), clack() * .4), .35)                        # máscara
ev(L(67, 'luva'), S(arrasto(.3), clack() * .3), .25)
ev(L(67, 'quinze metros'), escada_metal(2.2), .35)
ev(L(67, 'o vapor amarelo'), tsss(4.0), .4)
ev(L(67, 'e girou'), S(clank(), impacto() * .3), .45); ev(L(67, 'travado'), S(clack(), trava()), .5)
ev(L(67, 'girou de novo'), arrasto(1.2), .35); ev(L(67, 'a luva rasgando'), rasga(.9), .55)
ev(L(67, 'ele agarrou'), respira_masc(L(67, 'tirou a mascara') - L(67, 'ele agarrou')), .3)
ev(L(67, 'cedeu'), S(crack(), arrasto(.8)), .55); ev(L(67, 'meia volta'), arrasto(1.0), .45)
ev(L(67, 'ele colocou o pe'), S(clack(), baque() * .4), .4); ev(L(67, 'puxou com'), grito(), .25)
ev(L(67, 'e a valvula fechou') + .2, clank(), .8)
ev(L(67, 'e o ultimo cloro'), jato(2.0), .2)
ev(L(67, 'giraram'), S(flap_longo(3.5), flap_longo(3.5)[::1] * .6), .55); ev(L(67, 'como um estadio'), torcida(5.0), .45)
ev(L(67, 'caiu sentado'), baque(), .55); ev(L(67, 'tirou a mascara'), S(woosh(.4, 300, 2500), baque() * .3), .35)
ev(L(67, 'nao girou'), S(whoomp_escuro(), tum() * .5), .5)
t0, t1 = L(67, 'nao girou') + .6, L(67, 'tremeu'); t, k = t0, 0
while t < t1 - .3: ev(t, coracao(), max(.12, .5 - k * .03)); t += .85 + k * .07; k += 1       # o coração fica cada vez mais lento
ev(L(67, 'a doutora') + .4, escada_metal(2.4, .26), .35)
ev(L(67, 'trinta compressoes'), compressoes(L(67, 'duas') - L(67, 'trinta compressoes')), .5)
ev(L(67, 'duas respiracoes'), banda(respira(1.6), 300, 2000), .3)
ev(L(67, 'trinta', 3), compressoes(L(67, 'e o zero', 2) - L(67, 'trinta', 3) + 1.2), .45)
ev(L(67, 'tremeu'), S(clack() * .8, tique()), .6); ev(L(67, 'tremeu') + .35, swell(1.2), .45)
# ---------- hospital ----------
ev(L(68, 0), bipe_hosp(L(74, 0) - L(68, 0)), .3)
ev(L(70, 0) + .3, S(arrasto(.6), baque() * .2), .25)                       # ele senta na maca
ev(L(70, 'vinte e tres'), S(flap_longo(2.6), brilhos(2.0) * .5), .5)
ev(L(72, 0) + .4, S(jornal_v(), tv_chiado(.3)), .3); ev(L(72, 'heliponto'), rotor(3.0), .2); ev(L(72, 'prendeu'), porta_carro(), .3)
ev(L(73, 'preso') + .2, risadas(1.0), .2)
# ---------- quinta-feira ----------
ev(L(74, 'como deveria'), S(freio_ar(), pneus(.8) * .3), .4); ev(L(74, 'e no banco') - .2, porta_pneu(), .45)
ev(L(74, 'e no banco') + .3, passos(6, .42), .3); ev(L(74, 'mochila roxa') - .4, S(arrasto(.4), baque() * .2), .25)
ev(L(75, 'olha a tv'), tv_chiado(.4), .15)
ev(L(76, 0), S(jornal_v(), ondas_mar(L(78, 0) - L(76, 0))), .4)
ev(L(77, 'em todas'), torcida(2.5) * .4, .25); ev(L(77, 'trinta'), S(flap(), tum() * .7), .5)
ev(L(80, 0) + .2, porta_pneu(), .35); ev(L(80, 0) + .6, motor_onibus(5.0), .3)
ev(L(80, 'dois') , sino(), .2)

# ---------- foco no número falado: a câmera dá um zoom rápido até o número (lista medida no próprio vídeo) ----------
for ln in open(os.path.join(AQUI, 'focos.txt')):
    t_, v_ = ln.split(); ev(float(t_) - .1, S(woosh(.32, 700, 4200) * .7, tique() * .6), .22)

exec(fim_src)
