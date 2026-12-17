# Vale da aula de paisagens (Luanti)

Mundo do Luanti para a aula de paisagem natural e paisagem humanizada. Todo o mapa sai do código do mod
`mods/vale_paisagem`: ninguém precisa construir nem andar pelo mundo para montá-lo.

O vale corre de sul a norte. No Luanti o norte é +Z, como mostram o minimapa e a bússola do jogo (a regra
"Norte = −Z" do lab vale para o Godot); 1 bloco = 1 metro. O rio desce do sul para o norte pelo fundo do vale.
Em cada margem fica uma faixa de mata ciliar de 30 m, a largura de APP que o Código Florestal (Lei 12.651/2012,
art. 4º) exige para rios com menos de 10 m de largura. Depois da mata vêm as lavouras no terreno plano, e as
encostas têm floresta. A vila fica na margem oeste, num patamar plano alguns metros acima do rio. Por causa das
duas faixas de 30 m, o vale ficou mais largo que os 128 blocos pedidos: a parte decorada mede cerca de
440 × 510 m.

## O que há no mapa

| Lugar | Placa |
|---|---|
| Mirante (onde todos nascem), na encosta leste | MIRANTE: O que é natural e o que é humano? |
| Beira do rio, margem leste | MATA CILIAR: Por que deixar mata na beira do rio? |
| Lavouras da margem leste | LAVOURA: Por que a lavoura fica no plano? |
| Ponte da estrada | PONTE: Para onde corre a água? Por quê? |
| Corredor dos cercados, ao sul da vila | CRIAÇÃO: Por que cercar os animais? |
| Entrada da vila | VILA: Por que perto do rio, mas no alto? |
| Encosta oeste | ENCOSTA: O que segura o solo aqui? |
| Rio acima, ao sul | RIO ACIMA: De onde vem a água deste rio? |

Ao sul da vila ficam quatro cercados de criação (porcos, galinhas, vacas e ovelhas), com bebedouro e feno.
Há ainda o pasto com vacas e ovelhas ao lado do mirante, a estrada com a ponte de madeira e a rua da vila com
cinco casas do mesmo modelo (casa de madeira com telhado em degraus), uma horta e, no fim da rua,
a biblioteca e a capela. Dentro do jogo, `/mirante` leva o jogador de volta ao mirante.

Quem joga sozinho no próprio PC recebe do mod as permissões de voar (K), correr (J), atravessar blocos (H) e
se teletransportar (`/teleport x y z`). Num servidor isso não acontece.

## Preparar o mundo neste PC

O Luanti portátil fica em `%LOCALAPPDATA%\Programs\Luanti`, com o Mineclonia em `games\mineclonia`.

```powershell
.\luanti\ferramentas\preparar-mundo.ps1            # cria o mundo e copia o mod
.\luanti\ferramentas\preparar-mundo.ps1 -Recriar   # apaga e gera de novo
```

O mundo se chama "Vale da aula de paisagens". Na primeira vez que abre, o mod gera o terreno e depois monta a
vila, as lavouras e a mata (uns 20 segundos).

## Conferir por capturas

```powershell
.\luanti\ferramentas\capturar.ps1           # vistas de vistas.txt, salva em notas\quadros\luanti
.\luanti\ferramentas\capturar.ps1 -Recriar  # gera o mundo do zero antes
```

O script abre o jogo, põe a câmera em cada ponto de `ferramentas/vistas.txt` (posição, alvo e hora do dia) e
copia a janela do Luanti, sem fotografar o resto da tela. Cada linha de `vistas.txt` é uma foto.

`ferramentas/mapa.py` desenha a planta vista de cima a partir de `mapa_topo.txt`, que o mod grava quando a
configuração tem `vale_paisagem_mapa = true`. Serve para conferir a posição do rio, da mata e das lavouras.

## Arquivos

- `mods/vale_paisagem/terreno.lua`: relevo, rio e solo.
- `mods/vale_paisagem/decoracao.lua`: vila, lavouras, estrada, ponte, pasto, mirante, placas e vegetação.
- `mods/vale_paisagem/captura.lua`: modo de captura, só liga quando o script pede.
- `ferramentas/`: scripts de preparo e captura e as configurações de teste.
- `LICENCAS.md`: licenças e créditos.
