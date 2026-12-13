# E se você trocasse de corpo todo dia?

Vídeo 16:9 (1920×1080, 30 fps), 11 min 24 s (684 s).

O Guilherme acorda cada dia num corpo diferente:

1. Valdir, o motorista.
2. Bia, a estagiária.
3. Rafa, o valentão.
4. Dona Sônia, a mãe do Rafa.
5. Dra. Helena, a médica.
6. Dona Ana, a mãe dele.

No sétimo dia ele acorda no próprio corpo. As escolhas pequenas dos seis dias viram um dominó que salva a vida dele.

## Onde fica cada coisa

- `roteiro/`: as duas partes do roteiro.
- `src/`: as cenas 3D (`tc_a` … `tc_e`), o elenco (`tc_elenco`) e os lugares (`tc_lugares`).
- `ui_tc.mjs`: tudo o que aparece por cima das cenas.
  - Linha do coração entre os dias.
  - Cartão DIA e cartão do CORPO, com energia e dor.
  - Etiqueta no canto.
  - Fichas de fato sobre doação de sangue.
  - Contadores e textos do final.
- `tempo.mjs`: linha do tempo das falas.
- `ferramentas/`:
  - Efeitos sonoros e trilhas T1–T5 (`efeitos_tc.py`).
  - Mixagem (`mixar.sh`).
  - Render e junção (`render_partes.sh` e `juntar.sh`).
- `assets/audio/mix_final.wav`: voz, trilhas, ambiente e efeitos, a −16 LUFS. Este arquivo não vai pro GitHub.

## Como gerar

- **Prévia:** rode `DEV=1 node build.mjs` e abra o `index.html`.
- **Som:** rode `python3 -I ferramentas/efeitos_tc.py assets/audio/efeitos.wav assets/audio/musica.wav` e depois `bash ferramentas/mixar.sh`.
- **Render:**
  1. Rode `OUT=pasta_partes ferramentas/render_partes.sh`. Ele renderiza pedaços de 10 s e pula os que já estão prontos.
  2. Rode `OUT=pasta_partes ferramentas/juntar.sh`.
  3. O resultado sai em `renders/trocar-corpo.mp4`.

## Regras do roteiro seguidas no vídeo

- O bipe da meia-noite cresce a cada dia. No dia 6 ele não para, e no dia 7 fica forte e firme.
- "G. S. — LEITO 7" aparece sempre escrito do mesmo jeito.
- O celular do Guilherme não aparece antes do dia 6.
- Todo dia tem 2 quadros do reflexo azul (a alma do Guilherme).
- O acidente não é mostrado: a luz da moto toma a tela de branco.
- Os fatos usados no vídeo:
  - O negativo é o doador universal.
  - Menos de 2% da população doa sangue com regularidade.
  - Quem tem 16 ou 17 anos pode doar com autorização do responsável.
  - Uma doação pode salvar até 4 vidas.
- O vídeo não mostra telefone nem endereço de hemocentro. Ele só pede para procurar o mais perto.
- O vídeo não mostra nenhuma marca, e a voz é a original.
