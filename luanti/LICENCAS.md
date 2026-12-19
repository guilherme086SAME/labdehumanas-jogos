# Licenças e créditos do vale no Luanti

O mundo roda no Luanti com o jogo Mineclonia. O mod `vale_paisagem` (pasta `mods/`) foi escrito para o lab e
não traz arte própria: toda textura, árvore e construção que aparece no mapa vem do Mineclonia. A única imagem de
fora é uma foto real, na parada 5 da atividade Investigue o alagamento (seção abaixo).

## Motor

- **Luanti 5.18.1** (antigo Minetest), baixado de https://www.luanti.org/downloads/. Código sob LGPL 2.1 ou
  posterior; mídia do motor sob CC BY-SA 3.0. Créditos: Perttu Ahola (celeron55) e colaboradores do Luanti.

## Jogo

- **Mineclonia 0.124.1**, baixado do ContentDB (https://content.luanti.org/packages/ryvnf/mineclonia/).
  Mantido por ryvnf e cora, derivado do MineClone 2 (Wuzzy) e do MineClone (davedevils).
  - Código: GPLv3 (alguns mods internos têm licença dupla).
  - Texturas: pacotes Pixel Perfection, de XSSheep, e Pixel Perfection Legacy, de Nova Wostra, sob
    CC BY-SA 4.0. Acabamentos de armadura de Aeonix_Aeon, CC BY 4.0.
  - Imagens do menu: CC0. Demais arquivos sem indicação própria: CC BY-SA 3.0.
  - As duas licenças CC BY-SA permitem uso comercial, com crédito e com a mesma licença nas obras derivadas.

Partes do Mineclonia que o mod usa diretamente:

| Parte | Uso no vale | Créditos |
|---|---|---|
| `mcl_villages` (esquemas `house_2_bed`, `library`, `chapel`, `farm_small_2` e `lamp_1`) | as 5 casas, a biblioteca, a capela, a horta e os postes da vila | equipe do Mineclonia / MineClone 2 |
| `mcl_core` e `mcl_trees` (esquemas de árvores) | carvalhos, carvalho-escuro, bétula, arbustos e os pinheiros do pinheiral | equipe do Mineclonia / MineClone 2 |
| `mcl_wool` | o pano das bandeiras e o ícone delas na barra de itens (lã verde-limão e laranja) | equipe do Mineclonia / MineClone 2 |
| `mcl_signs` | as 7 placas com perguntas | PilzAdam, Wuzzy, Michieal, cora, EmoryNB, kno10 |
| `mcl_farming`, `mcl_flowers`, `mcl_fences`, `mcl_lanterns`, `mclx_core` | lavouras, flores, cercas, lanternas e água de rio | equipe do Mineclonia / MineClone 2 |
| `mcl_spyglass` | a imagem da luneta do roteiro do mirante (a luneta do vale é um item do mod com essa imagem) | equipe do Mineclonia / MineClone 2 |
| `mobs_mc` | vacas e ovelhas do pasto | equipe do Mineclonia / MineClone 2 |

## Foto real

- `mods/vale_paisagem/textures/vale_paisagem_mercado_2024.jpg`: "Marca da enchente de 2024 nas paredes do
  Mercado Público de Porto Alegre", foto de **Ricardo André Frantz**, maio de 2024, sob **CC BY 4.0**
  (https://creativecommons.org/licenses/by/4.0/). Fonte: Wikimedia Commons,
  https://commons.wikimedia.org/wiki/File:Enchente_Porto_Alegre_2024_07.jpg (licença conferida na página do
  arquivo em 19/12/2026). Alteração: usada a versão reduzida de 1280 × 854 px que o próprio Commons gera; a
  imagem não foi editada. No jogo, o crédito aparece escrito junto da foto.

## Mods do ContentDB

Procurei no ContentDB mods prontos de construções, árvores, placas e livros antes de escrever o mod. O
Mineclonia já traz tudo isso (vilas, esquemas de árvore, placas com acento, livros), então nenhum mod extra
foi instalado. Para a Etapa B, a busca por NPC com diálogo listou Simple Dialogs (Kilarin) e NPC Core (8a7l);
a licença dos dois ainda será conferida antes de qualquer uso.

## Mod do lab

- `vale_paisagem`: código do lab de humanas. O repositório ainda não tem arquivo de licença; se o mod for
  distribuído junto com o Mineclonia (num servidor público, por exemplo), o caminho mais simples é publicá-lo
  em GPLv3, a licença do código do jogo. Gera relevo, rio, mata, lavouras,
  vila, ponte, pasto, mirante, pinheiral, clareira e placas a partir dos blocos e esquemas listados acima, e as
  atividades da aula (bandeiras, pergunta, cheia e painel).

## Ferramenta de conferência

- **luacheck 1.2.0** (https://github.com/lunarmodules/luacheck, licença MIT), baixado da página de versões do
  projeto com o ok do professor. Só confere o código do mod neste PC; não vai junto com o mundo nem com o mod.

## Como dar crédito na aula ou na publicação

> Mundo feito no Luanti (luanti.org) com o jogo Mineclonia (ryvnf, cora e colaboradores; texturas Pixel
> Perfection, de XSSheep e Nova Wostra, CC BY-SA 4.0).
