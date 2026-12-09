# E se você ficasse bilionário? — arquivos do vídeo

Vídeo deitado (16:9), 1920×1080, 30 quadros por segundo, 680 s.

## O que tem em cada pasta

- `roteiro/` — as duas partes do roteiro.
- `assets/audio/orig/` — as 3 gravações originais da voz (ElevenLabs).
- `assets/audio/voz.wav` — as 3 gravações juntas, com 0,3 s de silêncio entre elas (16 bits).
- `assets/audio/efeitos.wav` e `musica.wav` — efeitos sonoros e trilha, já na posição certa.
- `assets/audio/mix_final.wav` — voz + efeitos + música, em −16 LUFS. É o som do vídeo.
- `assets/audio/transcript_final.json` e `falas.json` — o tempo de cada palavra e quem fala.
- `src/` — as cenas 3D. Cada arquivo `bil_a.js` … `bil_h.js` é um ato da história.
- `ui_bil.mjs` — os textos e efeitos da tela: títulos, fichas, contadores, balões e carimbos.
- `ferramentas/` — os scripts de efeitos sonoros, mixagem, render e junção.
- `assets/fonts`, `assets/js` — fontes e bibliotecas usadas na página do vídeo.

O vídeo também usa a cidade 3D da pasta `mundo/` e as ferramentas de `tools/` e `.claude/`. Por isso esta pasta precisa ficar dentro do kit.

## Como refazer o vídeo

Precisa de Node e ffmpeg (veja `COMECE-AQUI.md` na pasta principal do kit). Rode os comandos dentro de `meus-videos/bilionario`:

1. `npm install` na pasta principal do kit (só na primeira vez).
2. `node build.mjs` monta a página do vídeo.
3. `python3 -I ferramentas/efeitos_bil.py assets/audio/efeitos.wav assets/audio/musica.wav` refaz os efeitos e a música. Só precisa se mudar algo no som.
4. `bash ferramentas/mixar.sh` refaz a mistura final em −16 LUFS.
5. `bash ferramentas/render_partes.sh` renderiza a imagem em pedaços de 10 s. Demora horas. Se parar, rode de novo: ele continua de onde parou.
6. `bash ferramentas/juntar.sh` junta os pedaços com o som e gera `renders/bilionario.mp4`.

Para trocar só o som de um vídeo já pronto, sem renderizar de novo:

```
ffmpeg -i renders/bilionario.mp4 -i assets/audio/mix_final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t 680 renders/bilionario_novo.mp4
```
