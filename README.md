# Biblioteca de Criativos

Biblioteca de criativos de referência + professor para criar criativos virais com essência própria.

Site estático (HTML, CSS e JS puro), sem build e sem chave de API. Hospedado no GitHub Pages.

## Estrutura

```
index.html          página
css/style.css       visual (azul escuro + neon)
js/app.js           lógica da página
data/criativos.js   ← ÚNICO arquivo que muda para adicionar criativos
videos/             gravações de tela
```

## Adicionar um criativo

1. Coloque o vídeo em `videos/` (ex.: `videos/pn-001.mp4`) ou use um link do YouTube.
2. Em `data/criativos.js`, copie o MODELO e cole dentro de `criativos: [ ]`, preenchendo os campos.
3. Salve. A página se atualiza sozinha (aba, contador, filtro de nicho e montador).

## Renomear o projeto novo

Em `data/criativos.js`, troque o campo `nome` do projeto `projeto-novo`.

## Sua essência

Preencha o bloco `essencia` em `data/criativos.js` (tom de voz, bordões, valores). Ele aparece no topo do Professor.
