# E se você voltasse no tempo?

Vídeo 16:9 (1920×1080, 30 fps), 11 min 24 s (684 s). O Guilherme toca a pegada do museu de Peirópolis e volta no tempo: a cada dia o salto dobra (2ⁿ anos), até o Cretáceo no dia 26.

- `roteiro/` — as duas partes do roteiro.
- `src/` — cenas (`vt_a` … `vt_e`), eras e cenários. O painel, as fichas, o contador e o final ficam em `ui_vt.mjs`.
- `tempo.mjs` — linha do tempo das falas.
- `ferramentas/` — efeitos sonoros (`efeitos_vt.py`), mixagem, `render_partes.sh` e `juntar.sh`.
- `assets/audio/mix_final.wav` — voz + trilhas T1–T5 + ambiente de cada era + efeitos, −16 LUFS (não vai pro GitHub).
- Prévia: `DEV=1 node build.mjs` e abrir o `index.html`.
- Render: `OUT=pasta_partes ferramentas/render_partes.sh` (pedaços de 10 s, pula os prontos), depois `OUT=pasta_partes ferramentas/juntar.sh`. O resultado sai em `renders/voltar-tempo.mp4`.

Regras do roteiro seguidas no vídeo:

- O rasgo fica no tênis direito, do lado de fora.
- Os cortes ficam na mão direita, e a manga rasgada é a esquerda.
- "MÃE" só dá para ler no foco final.
- O Uberabatitan é um titanossauro.
- Os indígenas aparecem com respeito.
- O vídeo não mostra nenhuma marca.
- As fichas ficam no máximo 3 s na tela.
