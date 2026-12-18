# Vale da aula de paisagens (Luanti)

Mundo do Luanti para a aula de paisagem natural e paisagem humanizada (encontros 6.1 e 6.3). Todo o mapa sai
do código do mod `mods/vale_paisagem`: ninguém precisa construir nem andar pelo mundo para montá-lo. As
atividades da aula ao vivo estão descritas na página de design `notas/design/luanti-vale-atividades.md`.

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

Três lugares foram feitos para a atividade das bandeiras (aprovados pelo professor em 18/12/2026):

- **Pinheiral**, na encosta oeste, ao norte da vila: pinheiros em fileiras de 4 m, com aceiros de terra e uma
  cor de folha só. Visto do mirante, parece mata; é o elemento cultural que mais engana.
- **Margem sem mata**, na margem leste, ao norte da ponte (z de 33 a 62): a lavoura chega até a beira do rio.
  Do mesmo ponto se vê, em frente, a margem oeste com mata, e a placa da mata ciliar continua num trecho intacto.
- **Clareira**, na encosta oeste, ao sul da vila, de frente para o mirante: chão de terra exposta e tocos.

Quem joga sozinho no próprio PC recebe do mod as permissões de voar (K), correr (J), atravessar blocos (H) e
se teletransportar (`/teleport x y z`). Num servidor isso não acontece.

## Comandos do professor (fatia 1)

Os comandos pedem o privilégio `professor`. Quem joga sozinho e o administrador do servidor já o têm; num
servidor, dê com `/grant <nome> professor`. Sem esse privilégio ninguém quebra nem põe blocos no vale.

| Comando | O que faz |
|---|---|
| `/etapa 1` | Abre o trecho 1: todos vão ao mirante e recebem 8 bandeiras verdes e 8 laranja. |
| `/etapa 5` | Abre o trecho 5: todos vão à ponte. |
| `/etapa 0` | Encerra o trecho aberto (some a frase da tela e as bandeiras do inventário). |
| `/ir mirante`, `/ir ponte`, `/ir vila` | Leva todos a esse lugar. |
| `/reunir` | Leva todos até onde o professor está. |
| `/perguntar` | Abre para todos a pergunta "o que predomina aqui?". Vale para o mirante ou, com o professor na vila, para a vila. |
| `/cheia grande` | Aviso de 20 s na tela; depois o rio sobe 1 m a cada 3 s até 4 m e cada aluno vê se ficou na água ou no seco. |
| `/baixar` | A água da cheia baixa, 1 m a cada 2 s. |
| `/serie 6`, `/serie em` | Troca os textos da tela entre 6º ano e EM. |
| `/painel` | Mostra os números da turma: bandeiras certas e erradas por elemento, votos da pergunta e quantos ficaram na água na cheia. |
| `/restaurar` | Tira as bandeiras, baixa a água, zera os números e encerra o trecho. |

`/teste_bandeira` e `/teste_voto` existem só para o script de captura conferir as atividades sem alunos.

### Trecho 1: bandeiras e "o que predomina"

Com `/etapa 1`, a frase no alto da tela pede a bandeira verde no que a natureza fez e a laranja no que as
pessoas fizeram. O aluno mira um ponto do vale (até 400 m) e clica: a bandeira de 3 × 3 m é fincada ali. Se
estiver certa, aparece a explicação em amarelo. Se estiver errada, a explicação aparece, a bandeira troca de
cor na frente de todos depois de 1,5 s e o chat avisa a turma sem dizer quem fincou. Depois, `/perguntar` no
mirante e de novo na vila: a resposta muda porque o lugar de onde se olha mudou.

### Trecho 5: a cheia

Com `/etapa 5` todos vão à ponte. `/cheia grande` dá o aviso e a água cobre a várzea e o plano leste (a lavoura
alaga); a vila, no patamar 5 m acima do rio, fica seca. Quem estiver na água ou no seco recebe a frase do seu
caso, e o chat mostra só a contagem. `/baixar` devolve tudo ao que era.

### Nenhum nome guardado

O painel só tem números da turma (decisão do professor: os alunos são menores e a aula é transmitida). A marca
de quem já respondeu a pergunta fica na memória enquanto a pergunta está aberta e some quando outra abre. Nada
disso vai para arquivo. Se o servidor desligar no meio de um trecho, o mod devolve as bandeiras e a água da
cheia ao que eram antes de gravar o mapa.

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
.\luanti\ferramentas\capturar.ps1                                  # vistas.txt, salva em notas\quadros\luanti
.\luanti\ferramentas\capturar.ps1 -Recriar                         # gera o mundo do zero antes
.\luanti\ferramentas\capturar.ps1 -Vistas .\luanti\ferramentas\vistas-fatia1.txt   # atividades da fatia 1
```

O script abre o jogo, põe a câmera em cada ponto do arquivo de vistas e copia a janela do Luanti, sem
fotografar o resto da tela. Cada linha é uma foto: nome, posição da câmera, alvo, hora do dia (0 a 1) e, se
quiser, estas opções:

- `hud`: a foto mostra a frase da tela, a linha amarela de retorno, a barra de itens e o chat;
- `espera=N`: segundos entre os comandos e a foto;
- `cmd=/etapa 1|/cheia grande`: comandos rodados antes da foto, separados por `|`.

Cada comando e a resposta dele vão para `comandos_testados.txt`, na pasta do mundo. A lista da fatia 1 está em
`notas/quadros/luanti/comandos-testados-fatia1.txt` e as fotos em `notas/quadros/luanti/vale-6` a `vale-19`.
No fim, o mod desliga o servidor normalmente, para devolver o que as atividades mudaram no mapa.

`ferramentas/mapa.py` desenha a planta vista de cima a partir de `mapa_topo.txt`, que o mod grava quando a
configuração tem `vale_paisagem_mapa = true`. Serve para conferir a posição do rio, da mata e das lavouras.

## Conferir o código

O luacheck 1.2.0 (https://github.com/lunarmodules/luacheck, licença MIT) fica em
`%LOCALAPPDATA%\Programs\luacheck`. Ele não vai junto com o mod, serve só para conferir o código antes de abrir
o jogo:

```powershell
& "$env:LOCALAPPDATA\Programs\luacheck\luacheck.exe" --config luanti\.luacheckrc luanti\mods\vale_paisagem
```

Erros que só aparecem com o jogo rodando ficam em `%LOCALAPPDATA%\Programs\Luanti\debug.txt`.

## Arquivos

- `mods/vale_paisagem/terreno.lua`: relevo, rio e solo.
- `mods/vale_paisagem/decoracao.lua`: vila, lavouras, estrada, ponte, pasto, mirante, pinheiral, clareira,
  margem sem mata, placas e vegetação.
- `mods/vale_paisagem/atividades.lua`: comandos do professor, bandeiras, pergunta, cheia e painel.
- `mods/vale_paisagem/captura.lua`: modo de captura, só liga quando o script pede.
- `ferramentas/`: scripts de preparo e captura, configurações de teste e arquivos de vistas.
- `.luacheckrc`: configuração do luacheck.
- `LICENCAS.md`: licenças e créditos.
