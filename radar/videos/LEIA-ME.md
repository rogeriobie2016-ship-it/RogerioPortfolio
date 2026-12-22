# Vídeos do Radar

## Reel do Instagram (mais fácil)

Em `../dados.js`, adiciona uma linha no começo da lista `videos`, com o código que vem depois de `/reel/` no link:

```js
{ instagram: "DhO7-wQCGQG", titulo: "Oportunidades pra aplicar antes do ano acabar", data: "Edição 1, 21 de dezembro de 2026" },
```

## Arquivo de vídeo

1. Coloca aqui o vídeo (mp4, H.264, 9:16, de preferência até 15 MB) e uma capa em jpg com o mesmo nome.
2. Em `../dados.js`, adiciona uma linha na lista `videos`:

```js
{ arquivo: "ed1.mp4", capa: "ed1.jpg", titulo: "10 oportunidades pra aplicar antes do ano acabar", data: "Edição 1, dezembro de 2026" },
```

A seção de vídeos só aparece na página quando a lista tem pelo menos um vídeo.
