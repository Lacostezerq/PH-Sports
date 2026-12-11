# E se você fosse um Deus por 5 dias?

Vídeo 16:9 (1920×1080, 30 fps), 9 min 54 s, filmado na cidade Pedra Alta.

- `src/` — cenas (deus_a … deus_e), poses (`mov.js`), cenários (`deus_lugares.js`) e o contato automático com o chão (`chao.js`: ninguém flutua nem afunda).
- `assets/audio/mix_final.wav` — voz + música + efeitos, −16 LUFS (não vai pro GitHub).
- Prévia: `DEV=1 node build.mjs` e abrir o `index.html`.
- Render: `OUT=pasta_partes ferramentas/render_partes.sh` (pedaços de 10 s, pula os prontos) e depois `OUT=pasta_partes ferramentas/juntar.sh` → `renders/deus-5-dias.mp4`.
