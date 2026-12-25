# Vale da aula de paisagens (Luanti)

Mundo do Luanti para a aula de paisagem natural e paisagem humanizada (encontros 6.1 e 6.3). Todo o mapa sai
do código do mod `mods/vale_paisagem`: ninguém precisa construir nem andar pelo mundo para montá-lo. As
atividades da aula ao vivo estão descritas na página de design `notas/design/luanti-vale-atividades.md`, e os
textos do caderno (6.1 e 6.3) e o resumo do pacote da sessão do caderno ficam em `notas/caderno/`. Para conduzir a aula,
veja o `GUIA-DO-PROFESSOR.md`: as atividades prontas, os comandos em ordem e o tempo de cada uma.

O vale corre de sul a norte. No Luanti o norte é +Z, como mostram o minimapa e a bússola do jogo (a regra
"Norte = −Z" do lab vale para o Godot); 1 bloco = 1 metro. O rio desce do sul para o norte pelo fundo do vale.
Em cada margem fica uma faixa de mata ciliar de 30 m, a largura de APP que o Código Florestal (Lei 12.651/2012,
art. 4º) exige para rios com menos de 10 m de largura. Depois da mata vêm as lavouras no terreno plano, e as
encostas têm floresta. A vila fica na margem oeste, num patamar plano alguns metros acima do rio. Por causa das
duas faixas de 30 m, o vale ficou mais largo que os 128 blocos pedidos: a parte decorada mede cerca de
440 × 510 m.

## O que há no mapa

As placas mostram só o nome do lugar (decisão de 18/12/2026). A pergunta de cada lugar aparece na frase do alto
da tela, quando um trecho da aula usa aquele lugar; até lá ela fica guardada no código (`decoracao.lua`).

| Lugar | Placa | Pergunta guardada para a frase da tela |
|---|---|---|
| Mirante (onde todos nascem), na encosta leste | MIRANTE | O que é natural e o que é humano? |
| Beira do rio, margem leste | MATA CILIAR (no marco) | Por que deixar mata na beira do rio? |
| Lavouras da margem leste | LAVOURA (no marco) | Por que a lavoura fica no plano? |
| Ponte da estrada | PONTE (no marco) | Para onde corre a água? Por quê? |
| Corredor dos cercados, ao sul da vila | CRIAÇÃO (no marco) | Por que cercar os animais? |
| Entrada da vila | VILA (no marco) | Por que perto do rio, mas no alto? |
| Encosta | ENCOSTA (no marco, agora na encosta leste) | O que segura o solo aqui? |
| Rio acima, ao sul | RIO ACIMA | De onde vem a água deste rio? |

Desde 18/12/2026, seis desses nomes ficam nos marcos do trecho 1 (abaixo), e as placas soltas deles saíram do
mapa. A placa ENCOSTA ficava dentro da clareira, ao lado do marco CLAREIRA. O marco ENCOSTA foi para um trecho
da encosta leste quase sem árvores, ao sul do pasto.

### Marcos do trecho 1

São 8 marcos baixos: uma base de pedra de 5 × 5 m, rente ao chão, com o nome do lugar em placas nos quatro lados
(`marcos.lua`). Em volta de cada um, num raio de 5 m, a mata e a plantação foram tiradas para sobrar chão para as
bandeiras. Até 19/12/2026 eram 11 torres de 14 m; a revisão tirou as torres, porque a torre é uma construção e o
aluno podia julgar a torre em vez do lugar, e tirou os marcos PASTO, VILA e CRIAÇÃO, para a atividade caber em
menos tempo. Num mundo que já tinha as torres, o mod as desmonta na primeira abertura: os 8 marcos que ficam
viram bases baixas, e onde ficavam os 3 que saíram sobra grama com uma placa com o nome.

| Marco | Onde | Certo |
|---|---|---|
| RIO | margem leste, na beira da água (z = 35) | verde |
| MATA CILIAR | margem leste, na borda da mata ciliar, ao sul da ponte | verde |
| MATA | pé da encosta leste, ao sul do pasto (z = -30) | verde |
| ENCOSTA | encosta leste quase sem árvores, ao sul do pasto (z = -14) | verde |
| LAVOURA | lavoura que chega à beira do rio, margem leste (z = 55) | laranja |
| PONTE | cabeceira leste da ponte | laranja |
| CLAREIRA | pé da encosta oeste, na clareira | laranja |
| PINHEIRAL | encosta oeste, na ponta sul do pinheiral | laranja |

`/teste_marcos` confere se dá para chegar a pé do mirante a cada marco (sem voar, subindo um bloco por vez e
sem pular cerca). Em 18/12/2026, todos foram alcançados: o mais perto era o PASTO (45 passos, marco que saiu em 19/12) e o mais longe, a
CLAREIRA (267 passos, cerca de um minuto andando).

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
se teletransportar (`/teleport x y z`). Num servidor, os alunos podem voar (K) e correr (J) enquanto o voo estiver
liberado (`/voo`), mas não atravessam blocos nem se teletransportam.

## Comandos do professor

Os comandos pedem o privilégio `professor`. Quem joga sozinho e o administrador do servidor já o têm; num
servidor, dê com `/grant <nome> professor`. Sem esse privilégio ninguém quebra nem põe blocos no vale.

| Comando | O que faz |
|---|---|
| `/etapa 1` | Abre o trecho 1: todos vão ao mirante e recebem 11 bandeiras verdes e 11 laranja, uma de cada cor por marco. Na tela aparecem os nomes dos marcos com a distância. Tira as bandeiras de outro trecho. |
| `/etapa 5` | Abre o trecho 5: todos vão à ponte. Tira as bandeiras do trecho 1. |
| `/etapa 0` | Encerra o trecho aberto (some a frase da tela e as bandeiras do inventário). As bandeiras fincadas ficam no vale. |
| `/ir mirante`, `/ir ponte`, `/ir vila` | Leva todos a esse lugar. |
| `/reunir` | Leva todos até onde o professor está. |
| `/perguntar` | Abre para todos a pergunta "o que predomina aqui?", com três respostas. Vale para o mirante ou, com o professor na vila, para a vila. |
| `/cheia grande` | Aviso de 20 s na tela; depois o rio sobe 1 m a cada 3 s até 4 m e cada aluno vê se ficou na água ou no seco. |
| `/baixar` | A água da cheia baixa, 1 m a cada 2 s. |
| `/serie 6`, `/serie em` | Troca os textos da tela entre 6º ano e EM. |
| `/painel` | Mostra os números da aula: bandeiras certas e erradas por elemento, votos em cada uma das três respostas e quantos ficaram na água na cheia e, nos planos, os cliques de cada parada. |
| `/parada 1`, `/parada 2` | Os planos (P-6.1-L1): a parada 1 leva todos ao mirante, olhando para oeste; a 2, à clareira, do outro lado do vale, olhando para leste. Todos recebem a luneta. Tira as bandeiras de outro trecho. |
| `/parada fim` | Mostra a conclusão do caderno para o roteiro. |
| `/epoca 1`, `/epoca 2`, `/epoca 3`, `/epoca 4` | Linha do tempo (P-6.2-L2): leva todos ao mirante do vale em 1890, 1925, 1975 ou hoje, com a luneta. |
| `/epoca fim` | Abre a pergunta final sobre o tempo do rio e o da cidade; quem responde vê a conclusão do caderno. |
| `/vila_nova` | Onde fundar a vila? (P-6.3-L3): leva todos ao mirante do vale de antes da vila e entrega a casa. |
| `/vila_nova estrada`, `/vila_nova roca` | Entrega o trecho de estrada ou a roça (versão completa, só EM). |
| `/chuva_forte` | Chove forte no vale de antes da vila: o rio sobe 3 m, a encosta desliza e a água fica barrenta (cerca de 25 s). |
| `/parar` | A água da chuva forte baixa e clareia; as casas, a estrada, as roças e o deslizamento ficam. Com o alagamento aberto, baixa a água da cidade e para a chuva; as estacas ficam. |
| `/vila_nova fim` | Abre a pergunta final: por que a vila de verdade foi feita no terraço? Quem responde vê a conclusão. |
| `/agente` | O terreno vira bairro (P-6.5-L4): leva todos ao terreno vazio ao norte da vila, numa cópia do vale. |
| `/agente moradores`, `/agente estado`, `/agente empresa`, `/agente movimento` | Passa a vez a esse agente; cada um recebe as suas duas ferramentas. |
| `/agente promotor`, `/agente proprietario` | Os dois agentes da versão do EM (com `/serie 6`, o comando avisa e não abre). |
| `/agente fim` | Abre a pergunta final; quem responde vê a conclusão do caderno. |
| `/norte 1` | Ache o norte no vale (P-6.6-L6): leva todos à rosa dos ventos, no gramado entre a clareira e a vila, com o relógio às 7h30. |
| `/norte 2`, `/norte 3`, `/norte 4` | Nordeste e meia-volta; fim da tarde (17 h); palpite do meio-dia (o relógio vai a 12 h quando todos apostam). |
| `/norte fim` | Abre a pergunta final; quem responde vê a conclusão do caderno. |
| `/subir 1` | Subir sobre o vale (P-6.8-L7): leva todos à rua da vila, de frente para a capela, com a luneta e o voo desligado. |
| `/subir 2`, `/subir 3` | Sobe todos a 30 m (vista oblíqua) ou a 120 m (olhando reto para baixo); o aluno fica parado no ar. |
| `/subir 4` | Liga o minimapa e o voo; a chegada à ponte, guiada pelo mapa, conta na lista. |
| `/subir fim` | Abre a pergunta final; quem responde vê a conclusão do caderno. |
| `/cem 1` | Cem metros a pé (P-6.9-L8): todos na ponte, voo desligado, janela do palpite; depois o contador soma os metros até a porta da capela. |
| `/cem 2` | Monta o fio da ponte à capela, em linha reta, trocando de cor a cada 10 m. |
| `/cem fim` | Abre a pergunta final (no EM, a conta da escala 1:1.000). |
| `/alagamento` | Investigue o alagamento (P-E6-L5, só EM): chuva forte na cópia da cidade de hoje, todos no centro antigo, e o rio enche 2 m entre os muros. |
| `/alagamento 1` a `/alagamento 4` | Abre a parada. Na 1 a água passa para 3 m; na 2, para 4 m, e aparecem os postes de marca azul. |
| `/alagamento levar` | Leva todos ao lugar da parada aberta (o botão "Levar todos" do `/aula`), se faltar tempo para ir a pé. |
| `/alagamento fim` | Mostra a frase final do caderno. |
| `/voo sim`, `/voo nao` | Libera ou proíbe o voo dos alunos (tecla K voa, J corre). Começa liberado. Desligue antes da cheia, para ninguém escapar da água voando. `/voo` sozinho diz como está. |
| `/restaurar` | Tira as bandeiras, baixa a água, zera os números e encerra o trecho. |
| `/aula` | Menu do professor, em quatro abas por eixo (Paisagem, Espaço geográfico, Cartografia, EM; abre na aba da atividade aberta): um cartão por atividade, com o conteúdo antes do título e o código da habilidade da BNCC à direita (o aluno vê eixo e conteúdo, sem código) com os passos em fila (verde = aberto, amarelo = próximo), os botões da aula e a atividade aberta. Cada botão roda um comando desta tabela e explica o que faz ao passar o mouse. |
| `/ajuda` | (qualquer jogador) Abre de novo a janela "Como jogar" da atividade aberta. |
| `/zerar_atividades` | Apaga a lista das atividades já feitas neste mundo; o menu do aluno volta ao começo. Use ao começar com outro aluno no mesmo mundo. `/restaurar` não apaga essa lista. |

`/teste_bandeira <nº ou NOME do marco|fora> <cor>`, `/teste_marcos`, `/teste_voto`, `/teste_tempo v|c|i`,
`/teste_vila` (vagas de cada terreno e medida das duas estradas), `/teste_vila_peca <tipo> <terreno>`,
`/teste_vila_povoar <tipo> <terreno> <n>`, `/teste_vila_resposta <a-d>`,
`/teste_alaga ir <n>|clicar <alvo>|responder <letra>|estaca <borda|agua|seco>|medir`, `/teste_lista` (confere se cada item da lista de cada época existe na cópia do vale), `/teste_planos` (o que a
luneta reconhece em cada plano, visto do mirante), `/teste_dicas`, `/teste_como sim|nao`, `/teste_fechar`, `/teste_atividades [feitas 1,10,20]` (abre o menu do aluno ou troca a lista das já feitas), `/teste_luneta x,y,z` (com `y` = `?`, acha o chão) e `/teste_zoom` existem só
para o script de captura conferir as atividades sem alunos. Os testes do pacote do caderno estão em `testes.lua`:

| Comando | O que faz |
|---|---|
| `/teste_ceu 30`, `/teste_ceu ?` | Inclina a órbita do Sol e da Lua (`body_orbit_tilt`) ou mostra a inclinação atual. Positivo põe o Sol ao norte ao meio-dia. |
| `/teste_minimapa` | Liga o minimapa em modo superfície e diz se há item de mapa no inventário. |
| `/teste_nevoa 200` | Limita a névoa de distância a esse número de metros, para ver o vale como um aparelho com alcance menor. |
| `/teste_medir` | Mede a distância da ponte à capela (em linha reta e a pé) e do mirante a cada lugar do vale. |

Os resultados dos quatro testes (18/12/2026) estão no `notas/DECISOES.md`: Sol ao norte com inclinação positiva;
minimapa sem item de mapa; 65 m em linha reta e 107 m a pé da ponte à capela; e alcance de visão de 300 m ou mais
para o plano de fundo aparecer do mirante.

### Trecho 1: bandeiras e "o que predomina"

Com `/etapa 1`, a turma começa no mirante. A frase no alto da tela pede para andar até cada marco e fincar uma
bandeira: verde se a natureza fez, laranja se as pessoas fizeram. Os nomes dos marcos aparecem na tela, em
amarelo, com a distância; o nome some quando o aluno finca a bandeira naquele marco.

O aluno anda até o marco. A até 7 m dele, a linha amarela mostra o nome do lugar e pede a cor (tecla 1 ou 2) e o
clique. Não é preciso mirar: qualquer clique, com o botão esquerdo ou o direito, finca a bandeira (mastro de
2 m com pano de 2 m) no chão em volta da base, no lugar livre mais perto do aluno. Longe de um marco, o clique
não finca nada e a linha amarela manda andar até um marco. Cada aluno finca uma bandeira por marco. Se
estiver certa, aparece a explicação em amarelo. Se estiver errada, a explicação aparece, a bandeira troca de
cor na frente de todos depois de 1,5 s e o chat avisa a turma sem dizer quem fincou. Quem passa pelos 8 marcos
lê que terminou. Depois, `/perguntar` no
mirante e de novo na vila. A janela tem três respostas: predominam elementos naturais; predominam elementos
culturais; natureza e trabalho humano misturados quase por igual. No mirante a certa é a mistura,
como na conclusão do caderno ("de perto, descubro que quase tudo nela mistura natureza e trabalho humano"). Na
vila a certa é "culturais". Cada resposta errada tem a sua frase: quem marca "naturais" no mirante lê que a
lavoura, o pinheiral, a estrada e a vila foram feitos pelas pessoas; quem marca "culturais" lê que a mata, o rio
e as encostas ocupam muito da vista.

Quando o professor abre outro trecho, as bandeiras do trecho 1 saem do vale e os blocos voltam ao que eram. O
`/etapa 0` não tira as bandeiras, para a turma ainda poder conversar sobre elas.

### Os planos (P-6.1-L1)

O caderno define os planos pela distância de quem observa e diz que "o plano depende do ponto de vista: o que está
no fundo para uma pessoa pode estar no primeiro plano para outra". A atividade não usa limites fixos em metros.
Em cada parada, o aluno clica com a luneta em três coisas, em ordem: uma perto (primeiro plano), uma no meio
(segundo plano) e uma longe (plano de fundo). Cada uma precisa estar bem mais longe que a anterior, ao menos 20%
e 20 m a mais. A linha amarela diz o nome, a distância e o plano ("Rio: 100 m de você. Fica no segundo plano."),
com a frase de natural ou cultural das bandeiras embaixo. Se o clique cai quase à mesma distância do anterior, a
linha avisa que os dois ficam no mesmo plano. Se cai mais perto, ele toma o lugar do anterior, e assim o aluno se
corrige sem comando do professor. A lista à direita mostra o que ele marcou e a distância de cada coisa.

- `/parada 1`: no mirante, olhando para oeste. Por exemplo, o pasto a 12 m, a ponte a 103 m, a mata da encosta
  oeste a 213 m.
- `/parada 2`: na clareira, na encosta oeste, olhando para leste. Por exemplo, o pasto das ovelhas a 28 m, a mata
  ciliar a 66 m, o mirante a 190 m. Quando o aluno completa a parada, a linha amarela compara: a coisa que ele pôs
  no plano de fundo do mirante e a que distância ela está agora (a mata da encosta, de 213 m para 63 m), a
  distância do próprio mirante e a frase do caderno.

A segunda parada ia ser na ponte, mas no fundo do vale a mata ciliar fecha a vista e só se veem árvores a poucos
metros; a rua da vila tem o mesmo problema. A clareira é o outro ponto alto do vale. `/parada fim` mostra a
conclusão do caderno. `/teste_planos` e `/teste_planos clareira` listam a menor distância de cada coisa que a
luneta reconhece, vista de cada parada.

### Linha do tempo (P-6.2-L2)

O vale existe cinco vezes no mesmo mundo, a cada 1000 m em X: o da aula em x = 0 e as quatro épocas em x = 1000
(1890), 2000 (1925), 3000 (1975) e 4000 (hoje). Relevo, rio e mirante são idênticos; muda o que as pessoas
fizeram. `/epoca` leva a turma ao mirante da cópia certa, e a troca é imediata.

- 1890: mata no vale inteiro e uma trilha de terra onde a estrada vai passar.
- 1925: estrada de terra, ponte de madeira (a ponte velha), capela, duas casas, roça e o plano leste derrubado,
  com tocos; a clareira na encosta oeste.
- 1975: o vale da aula, com a estrada asfaltada e um deslizamento na clareira.
- hoje: prédios, calçada, avenida com ponte nova e o rio entre muros de concreto. A capela e a ponte velha
  continuam.

Nas três primeiras épocas o aluno clica com a luneta nas coisas que apareceram naquela época e no que não mudou
(o rio ou as encostas, que a natureza fez e estão iguais em todas as épocas); hoje, em duas coisas feitas pelas
pessoas que já estavam no vale em 1925 (capela, ponte velha, o traçado da estrada e da rua). A linha amarela diz o
ano de cada coisa e quantas faltam. Assim o contraste entre o tempo da natureza e o da sociedade aparece em cada
época, e não só na pergunta final.

À direita da tela fica a lista da época, com uma caixa por coisa a achar: `[ ] ?` enquanto falta e o nome em
verde quando o aluno acha. Assim ele sabe quantas são e quando terminou:

| Época | Itens da lista |
|---|---|
| 1890 | trilha; o que não muda (2) |
| 1925 | na vila: casas e capela; estrada e ponte; no campo: roça e pasto; o que não muda (4) |
| 1975 | na vila: casas novas; estrada asfaltada; no campo e na encosta; o que não muda (4) |

Cada item aceita qualquer coisa do grupo: em 1925, "Na vila" vale para as casas, a capela ou a rua. Até 19/12/2026
eram 1, 7 e 8 itens, um por coisa.
| hoje | duas marcas de 1925, quaisquer (2) |

Na barra, ao lado da luneta, fica o livro de dicas (tecla 2). Um clique com ele abre, à esquerda, as dicas das
coisas que faltam (no máximo três de cada vez, para a caixa caber na tela), e outro clique fecha. A dica diz onde
procurar sem dar o nome: "Olhe onde a estrada cruza o rio." O painel conta, por época, quantos alunos completaram
a lista. O que cada aluno achou fica só na memória e some quando outra época abre. As épocas são montadas uma vez, logo depois do vale da aula (cerca de 20 s cada);
num mundo criado antes delas, o mod monta só as épocas na próxima abertura.

Ao montar as épocas, o Mineclonia mostra no chat de quem joga sozinho o erro "Maximum number of queued redstone
events": são os avisos de redstone das dezenas de milhares de blocos trocados de uma vez. Ele só apaga eventos
pendentes (o vale não tem redstone) e aparece uma vez, na criação do mundo.

### Onde fundar a vila? (P-6.3-L3)

O vale de antes da vila é mais uma cópia, em x = 5000, igual ao vale de 1890: mata fechada, a trilha de terra
que desce do mirante, o rio e o relevo do vale da aula, sem vila, estrada nem ponte. Nela há quatro terrenos abertos na mata, cada um com uma torre e o nome
na tela:

| Terreno | Onde | Serve para | Vagas |
|---|---|---|---|
| VÁRZEA | faixa baixa da margem oeste, junto da água | casa | 28 |
| ENCOSTA | clareira no morro oeste | casa ou roça | 29 |
| TERRAÇO | o patamar onde fica a vila no vale da aula | casa | 30 |
| PLANO | plano leste, longe da água | roça | 42 |

Cada aluno faz uma peça por passo, sem votação. A casa é um cômodo de 3 x 3 m de tábuas com telhado; a roça é um
canteiro de 3 x 3 m de trigo. Clicar fora de um terreno, ou com a peça errada para ele, dá uma linha amarela que
diz aonde ir.

Duas estradas saem juntas do terraço e vão para o norte, marcadas por estacas amarelas a cada 6 m: BEIRA DO RIO,
rente à várzea, e MEIA ENCOSTA, pela curva de nível do morro. Cada clique abre 8 m do caminho escolhido. Medidas
no mapa (`/teste_vila`, 19/12/2026):

| Estrada | Comprimento | Sobe | Desce |
|---|---|---|---|
| Beira do rio | 171 m | 0 m | 9 m |
| Meia encosta | 178 m (7 m a mais, 4 %) | 37 m | 23 m |

A meia encosta quase não é mais longa; o custo dela é o sobe e desce, e o texto do aluno diz isso.

`/chuva_forte` escurece o céu e põe chuva. O rio sobe 1 m, 2 m e 3 m; a encosta sem mata desliza de cima para
baixo e deixa a cicatriz de pedra e terra; a enxurrada leva a terra das roças da encosta e a água fica barrenta
do pé do morro para o norte, rio abaixo. A cheia de 3 m é ilustrativa. Depois cada aluno lê, na linha amarela e na
lista, o que aconteceu com cada peça dele:

- casa na várzea: alagou; na encosta: desceu com o deslizamento; no terraço: ficou seca;
- roça no plano: ficou de pé; na encosta: a enxurrada levou a terra;
- estrada da beira do rio: debaixo d'água; da meia encosta: seca, mas 7 m mais longa e com 37 m de subida.

`/parar` tira só a água. A pergunta final tem quatro respostas; a certa é a do terraço (plano, firme e acima das
cheias). As outras três explicam o erro: o rio não obriga ninguém, a terra da várzea é boa, espaço havia. O
painel conta as peças por terreno, o que aconteceu com elas e os votos.

**Versão curta (6º ano):** só a casa. `/vila_nova` → `/chuva_forte` → `/parar` → `/vila_nova fim`.
**Versão completa (só EM):** `/vila_nova` → `/vila_nova estrada` → `/vila_nova roca` → `/chuva_forte` → `/parar` →
`/vila_nova fim`. A estrada e a roça trazem medidas (171 m contra 178 m, 37 m de subida) que vão além da aula do 6º
ano; com `/serie 6`, `/vila_nova estrada` e `/vila_nova roca` não entregam a peça e avisam o professor.

Para recomeçar depois da chuva, `/restaurar` desfaz as peças, o deslizamento e a água. A cópia é montada uma vez,
na primeira abertura do mundo com o mod novo (cerca de 45 s).

### O terreno vira bairro (P-6.5-L4)

Mais uma cópia do vale da aula, em x = 7000. Ao norte da vila, onde no vale da aula há mata e pasto, o terreno
foi aplainado: 38 x 62 m com uma trilha de terra no meio e 10 lotes de 12 x 11 m, cinco de cada lado, com estacas
nos cantos e uma placa LOTE 1 a LOTE 10. Os lotes 1 a 5 ficam a oeste da trilha, de sul para norte; os 6 a 10, a
leste. `/agente` leva todos à entrada do terreno, olhando para o norte. O aluno faz o papel de um agente por vez,
na ordem do caderno, e cada agente tem duas ferramentas (teclas 1 e 2) e o livro de dicas:

| Agente | O que faz | O que a linha amarela mostra |
|---|---|---|
| Moradores | 3 casas e uma praça, cada uma num clique num lote livre | o terreno muda devagar, lote por lote |
| Estado | asfalta a rua inteira (um clique na trilha) e faz a escola | 62 m de rua de uma vez; o m² sobe |
| Empresa | abre o mercado num lote vizinho da praça e põe o estacionamento na praça ou num lote livre | estacionamento na praça: quem jogava bola perdeu um espaço público |
| Movimento | junta o apoio das 3 casas (clique na porta) e leva a faixa à escola | o posto aparece no primeiro lote livre sem o movimento levantar parede |
| Promotor (EM) | compra 2 casas e põe edifícios de 4 andares no lugar | quem pagava aluguel sai e vai para a encosta sem mata |
| Proprietário (EM) | cerca um lote livre e põe à venda, sem construir | o lote valorizou com as obras dos outros |

A tentação de cada passo dá errado de forma visível: o mercado longe da praça não abre (o mercado quer ficar onde
as pessoas passam); a faixa sem as 3 assinaturas não funciona (sozinho, ninguém ouve); o estacionamento na praça
funciona, mas a praça some e a pergunta final cobra isso. Cada compra do promotor derruba uma casa, levanta o
edifício e abre na encosta oeste, acima do bairro, uma casa nova num trecho de terra sem mata.

O preço do m² começa em R$ 80 e sobe a cada obra (casa e praça R$ 5, rua R$ 40, escola R$ 20, mercado R$ 15, posto
R$ 10, edifício R$ 25). Os valores são ilustrativos e a tela diz isso; servem para o aluno ver quem valoriza a terra
e quem ganha com ela. À direita, a lista mostra a tarefa do agente da vez e, embaixo, lotes e toques de cada
agente, o m² e, no EM, as famílias antigas que continuam no bairro.

`/agente fim` abre a pergunta "O que a produção deste bairro mostra?". No 6º ano a certa é "Muita gente muda o
lugar, mas cada um com um poder diferente"; as outras três (o governo decide, as mudanças são boas para todos, só
quem constrói muda o lugar) explicam o erro com o que o aluno fez, e a resposta sobre "bom para todos" muda conforme
o estacionamento tenha ido para a praça ou para um lote. O EM tem quatro respostas próprias, com valorização e
expulsão. O painel conta lotes e toques por agente, onde ficou o estacionamento, o m², as famílias e os votos.

**Versão do 6º ano:** `/agente` → `moradores` → `estado` → `empresa` → `movimento` → `fim` (10 a 12 min).
**Versão do EM:** `/serie em` e a mesma sequência com `promotor` e `proprietario` antes do `fim` (cerca de 15 min).

`/restaurar` devolve o terreno vazio, com os lotes e as placas. A cópia é montada uma vez, na primeira abertura do
mundo com o mod novo (cerca de 25 s); antes disso `/agente` avisa e não abre. Para testar sem clicar:
`/teste_bairro casa 1`, `rua`, `escola 6`, `mercado 5`, `estac praca`, `apoio 1`, `faixa`, `compra 1`, `cerca 9`
(usa a ferramenta como se o aluno clicasse no lote) e `/teste_bairro_resposta a`.

### Ache o norte no vale (P-6.6-L6)

No vale da aula, sem cópia. A rosa dos ventos fica no gramado entre o marco da CLAREIRA, no pé da encosta oeste,
e as primeiras casas da vila (centro em x = −80, z = 1). Enquanto a atividade está aberta, o mod para o relógio
na hora de cada passo, inclina a órbita do Sol em 30° (perto da latitude do RS: ao meio-dia o Sol fica do lado
norte, a uns 60° de altura), tira as nuvens, o minimapa e a bússola, e dá ao aluno a rosa dos ventos da barra.
Com ela, o aluno vira o corpo e clica; o jogo diz para onde ele olha, com 22,5° de folga para cada lado.

| Passo | Hora | O aluno faz | Erros que a linha amarela explica |
|---|---|---|---|
| `/norte 1` | 7h30 | braço direito para o Sol, olha para a frente e clica: Norte | olhando para o Sol; Sol à esquerda (olhou para o Sul); Sol às costas |
| `/norte 2` | 7h30 | vira-se para o Nordeste (a vila fica para lá) e dá meia-volta (Sudoeste) | trocar por Noroeste; não virar para trás |
| `/norte 3` | 17 h | Sol se pondo à esquerda: Norte de novo | Sol à direita (olhou para o Sul); olhando para o Sol |
| `/norte 4` | 17h45 → 12 h | aposta onde vai estar o Sol ao meio-dia; quando todos apostam, o relógio vai a 12 h | Sul ou a pino: a frase compara com o Sol, que aparece ao norte |

No primeiro acerto aparece no chão a rosa de lã: cardeais em branco, colaterais em cinza, centro preto e placas
N, NE, L, SE, S, SO, O e NO. Quando alguém acerta o Nordeste, aquele braço fica amarelo. A pergunta final é "Uma
pessoa vê o Sol nascer à sua esquerda. Para onde ela olha?" (Sul). O painel conta os acertos de cada passo, os
erros por tipo, os palpites do meio-dia e os votos.

`/restaurar` tira a rosa e devolve o capim, o relógio, a inclinação do Sol, as nuvens e o minimapa; abrir outra
atividade também devolve o relógio, o céu e o minimapa. Para testar sem virar o corpo: `/teste_norte 0` (olha
para o Norte e clica; 90 é o Leste, 45 o Nordeste), `/teste_norte cima` e `/teste_norte_resposta a`.

### Subir sobre o vale (P-6.8-L7)

No vale da aula, sem cópia. O alvo é a capela, no fim da rua da vila, do lado do rio: um pavilhão de colunas de
pedra com vitral colorido. Em cada altura o aluno clica nela com a luneta, e a linha amarela diz o que se vê dali.

| Passo | Onde fica o aluno | O que conta | Erro que a linha amarela explica |
|---|---|---|---|
| `/subir 1` | na rua, 16 m ao sul da capela, de frente para ela | clicar na capela: colunas, vitral, beiral | clicar em outra coisa |
| `/subir 2` | 30 m acima da rua, parado no ar, olhando para a capela | clicar na capela: telhado e um pouco das colunas (vista oblíqua) | — |
| `/subir 3` | 120 m acima da vila, olhando reto para baixo, Norte no alto da tela | clicar no telhado da capela (vista vertical) | clicar no telhado de uma casa ou na biblioteca |
| `/subir 4` | onde estava, sem cair; K liga o voo, Shift desce | chegar à ponte guiado pelo minimapa (modo superfície, 256 m) | — |

A lista à direita mostra quanto chão cabe na tela em cada altura (uns 40, 150 e 300 m). A pergunta final é "O
que o mapa mostra que a vista do alto não mostra?" (símbolos e só o que interessa, explicados na legenda). O
painel conta os acertos de cada altura, os cliques em telhado de casa a 120 m, as chegadas à ponte e os votos.

O minimapa quadrado fica com o Norte em cima, como o mapa; o redondo gira com o olhar. O formato é escolha do
aparelho, não do servidor: antes da aula, desligue o minimapa redondo nas configurações do Luanti do aluno
(`minimap_shape_round = false`).

`/restaurar` desliga o minimapa, devolve o voo e põe no chão quem estiver no alto; abrir outra atividade também
devolve voo, minimapa e física. Testes: `/teste_subir capela|casa|biblioteca` (mira no prédio e clica),
`/teste_subir ponte` (põe o jogador sobre a ponte) e `/teste_subir_resposta a`.

### Cem metros a pé (P-6.9-L8)

No vale da aula, sem cópia. `/cem 1` leva todos à ponte, desliga o voo e abre a janela do palpite: cerca de 30 m,
100 m, 300 m ou 1 km até a porta da capela, pela estrada e pela rua. Depois do palpite, um contador embaixo da
tela soma só o deslocamento horizontal, como a régua (um salto de mais de 3 m em 0,2 s não conta). A porta é a
ponta do caminho de terra que liga a capela à rua; a menos de 2,5 m dela, o aluno lê "Você andou N m. Seu
palpite era ...". Quem corta caminho pelo mato e anda menos de 90 m lê também por que o número ficou menor.

`/cem 2` monta o fio: lã vermelha e branca trocando a cada 10 m, da ponte à porta (65 m, 6 trechos e meio), numa
altura só, 2 m acima da copa mais alta da mata ciliar (y = 33); dentro das copas ele ficaria escondido. As duas
pontas de lã preta levam a mastros 3 m além da ponte e da porta, para não ficarem no meio do caminho. A frase diz a
reta; a linha amarela compara com o que cada um andou (107 m pela estrada e pela rua).

A pergunta final do 6º ano é "No mapa do caderno, a régua mede 65 m da ponte à capela. Por que você andou mais?"
(o mapa mede a linha reta; o caminho faz curvas). No EM: "Num mapa na escala 1:1.000, quantos centímetros tem a
reta?" (6,5 cm; 65 cm, 0,65 cm e 10,7 cm explicam cada erro). O painel conta os palpites por faixa, quantos
chegaram e quanto andaram (sem nome) e os votos.

`/restaurar` tira o fio e os mastros e devolve o voo. Testes: `/teste_cem_palpite 1-4`, `/teste_cem_andar
estrada|mato` (soma o caminho e põe o jogador na porta) e `/teste_cem_resposta a`.

### Investigue o alagamento (P-E6-L5, só EM)

A cidade de hoje ganhou uma cópia só para esta atividade, em x = 6000, para a água não mexer na época "hoje" da
linha do tempo. A cópia tem o que a cidade de hoje já tinha (centro antigo no terraço oeste, lotes do plano leste,
muros de concreto na beira do rio) e um bairro novo na várzea: 10 prédios baixos de 8 m, de frente para o rio. É
montada uma vez, na primeira abertura do mundo com o mod novo (cerca de 18 s). Nessa hora o Mineclonia escreve uma
linha vermelha sobre "redstone events" no chat; ela é a mesma da criação do mundo e não muda nada no mapa.

`/alagamento` começa a chuva (gotas próprias do mod: a chuva do Mineclonia vira neve nessa parte do mapa) e põe
todos no centro antigo. A água sobe 2 m, 3 m e 4 m acima do nível normal do rio, acompanhando as paradas 1 e 2; a
altura é ilustrativa. Cada parada é um princípio do raciocínio geográfico da parte expositiva do E6, com a pergunta
do laboratório Sete lentes na frase do alto e a definição da Cena 3 na linha amarela de baixo. Cada uma tem um lugar
com o nome amarelo e a distância na tela, e uma ferramenta na tecla 1:

| Parada | Princípio | Lugar | O aluno faz |
|---|---|---|---|
| 1 | Localização: onde? | prédios da várzea | Clica com a luneta num prédio com água dentro; recebe a localização pela coordenada e pelos vizinhos (distância do rio e da ponte nova) |
| 2 | Distribuição: como se espalha? | alto de um prédio | Voa sobre os 31 postes de marca azul e responde no livro. Certa: juntos, numa faixa ao longo do rio. A armadilha é "numa área muito grande", que é extensão |
| 3 | Extensão: até onde chega? | borda da água | Finca uma estaca no limite da água (até 7 m de onde está). A estaca da borda fica com lã amarela e mede a distância do rio: 71 a 72 m no plano leste |
| 4 | Conexão: com o que se relaciona? | terraço oeste | Clica no que mandou a água para o rio; precisa achar o asfalto (ocupação humana) e a encosta sem mata (relevo). Clicar no rio dá o aviso do caderno: estar perto do rio é associação, não explica a causa |

`/parar` baixa a água e para a chuva; as estacas ficam. O painel conta, por parada, quantos resolveram, as
tentativas erradas e as escolhas e as distâncias das estacas. `/restaurar` devolve a cópia
ao que era. Página de design: `notas/design/luanti-investigue-o-alagamento.md`.

### Trecho 5: a cheia

Desde 19/12/2026 a cheia não aparece no `/aula`: repetia a ideia da chuva da L3, com menos sentido (o aluno corre
20 s em vez de ver o resultado de uma escolha dele). O código e os comandos continuam funcionando.

Com `/etapa 5` todos vão à ponte. `/cheia grande` dá o aviso e a água cobre a várzea e o plano leste (a lavoura
alaga); a vila, no patamar 5 m acima do rio, fica seca. Cada aluno recebe a frase do lugar onde está:

- na várzea: a água chegou, e a várzea é a área que o rio ocupa nas cheias;
- no plano leste: a água chegou, porque o plano é baixo;
- na encosta: ficou no seco porque está no alto do terreno;
- na vila ou no terraço oeste: ficou no seco porque a vila foi feita no alto, longe das cheias;
- em outro ponto seco: a água não chegou até ali.

O chat mostra só a contagem. `/baixar` devolve tudo ao que era.

### Minhas atividades (o menu do aluno)

O aluno tem na barra um mapa, depois do livro de dicas. Um clique (no celular, um toque) abre a janela "Minhas
atividades", no desenho do `/aula`: um cartão por atividade, com ícone, cor, número da aula e uma frase escrita para
ele. Aparecem só as atividades que ele já fez ("Você já fez esta atividade." e a conclusão), a aberta agora, com a
palavra AGORA (ABERTA no EM) e as caixas da lista à direita, e a próxima ("Ainda não aberta"). As futuras não
aparecem. Os botões são "Como jogar", "Dicas" e "Fechar"; nenhum mexe na aula. Quando os cartões não cabem, a
janela rola e começa no cartão aberto.

O mundo guarda só a lista das atividades que o professor já abriu, sem nome. Como as aulas são particulares, essa
lista é a do aluno daquele mundo; `/zerar_atividades` apaga. O professor não recebe o mapa, a não ser jogando
sozinho ou com `/teste_como sim`, para conferir o que o aluno vê. Página de design:
`notas/design/luanti-menu-aluno.md`.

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
.\luanti\ferramentas\capturar.ps1 -Recriar -Vistas .\luanti\ferramentas\vistas-fatia1-10a16.txt   # só 10 a 16
.\luanti\ferramentas\capturar.ps1 -Recriar -Vistas .\luanti\ferramentas\vistas-roteiro.txt   # roteiro e painel (17, 20 a 24)
.\luanti\ferramentas\capturar.ps1 -Recriar -Vistas .\luanti\ferramentas\vistas-epocas.txt    # linha do tempo (30 a 34)
.\luanti\ferramentas\capturar.ps1 -Vistas .\luanti\ferramentas\vistas-lista.txt -Ajustes 'screen_w = 1360','screen_h = 745'   # lista e dicas (35 a 39)
.\luanti\ferramentas\capturar.ps1 -Mundo vale-paisagens-teste ...   # numa cópia do mundo, se o jogo estiver aberto
.\luanti\ferramentas\capturar.ps1 -Ajustes 'enable_dynamic_shadows = false'   # troca uma linha da config de captura
```

O script abre o jogo, põe a câmera em cada ponto do arquivo de vistas e copia a janela do Luanti, sem
fotografar o resto da tela. Cada linha é uma foto: nome, posição da câmera, alvo, hora do dia (0 a 1) e, se
quiser, estas opções:

- `hud`: a foto mostra a frase da tela, a linha amarela de retorno, a barra de itens e o chat;
- `mapa`: com `hud`, mostra também o minimapa;
- `espera=N`: segundos entre os comandos e a foto;
- `cmd=/etapa 1|/cheia grande`: comandos rodados antes da foto, separados por `|`.

Cada comando e a resposta dele vão para `comandos_testados.txt`, na pasta do mundo. A lista da fatia 1 está em
`notas/quadros/luanti/comandos-testados-fatia1.txt` (a do roteiro e dos testes, em
`comandos-testados-roteiro.txt`) e as fotos em `notas/quadros/luanti/vale-6` a `vale-24` e `teste-*`. As capturas
10 a 16 foram refeitas depois dos ajustes de 18/12/2026, e a 17 (painel) foi refeita com as três respostas e o
roteiro. Logo depois da cheia grande, o Luanti ainda está redesenhando uns 50 mil blocos e a foto pode sair com
uma moldura da imagem anterior; por isso o `vistas-roteiro.txt` faz o roteiro antes da cheia e espera 75 s para
o painel. A lista da linha do tempo com as dicas e o `/voo` estão em `comandos-testados-lista.txt` (fotos
`vale-35` a `vale-39`, feitas na janela de 1360 × 745 do professor). O menu `/aula`, a janela "Como jogar" e as
listas e dicas das outras atividades estão em `comandos-testados-guia.txt` (fotos `vale-42` a `vale-47`). O menu
do aluno está em `comandos-testados-aluno.txt` (fotos `vale-70` a `vale-74` em 1360 × 745 e `vale-75` e `vale-76`
em 960 × 450, um celular deitado; vistas em `vistas-aluno.txt` e `vistas-aluno-celular.txt`). O alagamento está em
`comandos-testados-alagamento.txt` (fotos `vale-80` a `vale-89`, vistas em `vistas-alagamento.txt`, refeitas
depois que a atividade passou de sete paradas para quatro).
No fim, o mod desliga o servidor normalmente, para devolver o que as atividades mudaram no mapa.

Com o jogo aberto no mundo `vale-paisagens`, o script não consegue abrir o mesmo mundo (o mapa fica travado).
Nesse caso, copie a pasta do mundo, em `worlds`, com outro nome (por exemplo `vale-paisagens-teste`) e passe
esse nome em `-Mundo`.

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

O HUD do Luanti não quebra linha sozinho, e a caixa de fundo não acompanha o texto. Por isso `atividades.lua`
mede a janela de cada jogador (`core.get_player_window_information`), quebra a frase em linhas de até 56 letras e
o retorno em até 64 (menos, se a janela for estreita) e faz a caixa do tamanho do texto. Quando o jogador muda o
tamanho da janela, a tela se refaz. Texto novo pode ser escrito numa linha só: a quebra sai por palavra, sem
cortar nenhuma. Até 19/12/2026 a caixa tinha largura fixa e, na janela de 1360 × 745 do professor, a frase vazava
para fora dela.

## Arquivos

- `mods/vale_paisagem/terreno.lua`: relevo, rio e solo.
- `mods/vale_paisagem/decoracao.lua`: vila, lavouras, estrada, ponte, pasto, mirante, pinheiral, clareira,
  margem sem mata, placas e vegetação.
- `mods/vale_paisagem/marcos.lua`: os 8 marcos do trecho 1 (e a troca das torres antigas por bases baixas) e o teste de caminho a pé (`/teste_marcos`).
- `mods/vale_paisagem/atividades.lua`: comandos do professor, bandeiras, pergunta, roteiro do mirante (luneta),
  cheia e painel.
- `mods/vale_paisagem/linha_do_tempo.lua`: `/epoca`, a luneta nas épocas, a lista e as dicas de cada época, a
  pergunta final e a parte do painel.
- `mods/vale_paisagem/vila_nova.lua`: o vale de antes da vila, os terrenos, as estradas, as peças, a chuva
  forte, a pergunta final e os testes `/teste_vila*`.
- `mods/vale_paisagem/bairro.lua`: a cópia do terreno vira bairro, os lotes, as ferramentas dos seis agentes,
  as construções, o preço do m², a pergunta final, a parte do painel, `/agente` e `/teste_bairro`.
- `mods/vale_paisagem/norte.lua`: Ache o norte no vale: a rosa dos ventos (item e blocos), o relógio, o céu
  inclinado, os quatro passos, a pergunta final, a parte do painel, `/norte` e `/teste_norte`.
- `mods/vale_paisagem/subir.lua`: Subir sobre o vale: as três alturas, o jogador parado no ar, o clique na
  capela, o minimapa e a chegada à ponte, a pergunta final, a parte do painel, `/subir` e `/teste_subir`.
- `mods/vale_paisagem/cem.lua`: Cem metros a pé: o palpite, o contador de metros, a chegada à porta da capela,
  o fio listrado, a pergunta final, a parte do painel, `/cem` e `/teste_cem_*`.
- `mods/vale_paisagem/alagamento.lua`: a cópia da cidade com o bairro da várzea, a água, a chuva, as quatro
  paradas, a pergunta da distribuição, a parte do painel, `/alagamento` e `/teste_alaga`.
- `mods/vale_paisagem/guia.lua`: a lista à direita, o livro de dicas e a janela "Como jogar" de todas as
  atividades, o menu `/aula` e os testes `/teste_planos`, `/teste_dicas`, `/teste_como` e `/teste_fechar`.
- `mods/vale_paisagem/menu_aluno.lua`: o mapa "Minhas atividades" na barra do aluno, a janela com os cartões,
  a lista das atividades já feitas, `/zerar_atividades` e `/teste_atividades`.
- `mods/vale_paisagem/testes.lua`: comandos dos quatro testes do pacote do caderno.
- `mods/vale_paisagem/captura.lua`: modo de captura, só liga quando o script pede.
- `ferramentas/`: scripts de preparo e captura, configurações de teste e arquivos de vistas.
- `.luacheckrc`: configuração do luacheck.
- `LICENCAS.md`: licenças e créditos.

## O guia de cada atividade (19/12/2026)

Em toda atividade o aluno recebe, além da frase do alto:

- a janela **Como jogar**, ao começar: o que fazer, um exemplo, as teclas e como saber que terminou (`/ajuda`
  abre de novo). Quem tem o privilégio professor só a vê jogando sozinho, para não atrapalhar a aula;
- a **lista** à direita: os 8 marcos no trecho 1; nos planos, o que o aluno marcou em cada plano, com a distância;
  os itens de cada época na linha do tempo; os quatro passos da cheia no trecho 5;
- o **livro de dicas** na barra: um clique abre as dicas do que falta, outro fecha.

Trocar de atividade também apaga os nomes dos marcos do trecho 1, que antes continuavam na tela nos planos e nas
épocas. A base de um marco, mirada com a luneta, se chama "Base do marco".

O que cada aluno achou fica só na memória do jogo, por aluno. Essa separação já serve ao modo revisão do servidor
(`notas/design/luanti-acesso-alunos.md`).

## Outro mundo: Um ano no vale do Nilo

Atividade de História, em mundo próprio (`vale-do-nilo`), com o mod `mods/vale_nilo`. Desenho: `notas/design/luanti-vale-do-nilo.md`.

O mapa segue para o sul com monumentos do Antigo, do Médio e do Novo Império: `notas/design/luanti-egito-mapa.md`. O comando `/egito`
termina a pirâmide de Quéops e abre a lista de lugares.

Criar ou atualizar o mundo: `ferramentas/preparar-mundo.ps1 -Mundo vale-do-nilo -Mod vale_nilo -Titulo "Um ano no vale do Nilo"`.

O jogo começa sozinho. O professor tem dois comandos: `/etapa 1` a `/etapa 5` abre uma etapa com as anteriores prontas, e
`/recomecar` refaz o vale.

Crocodilo, hipopótamo e ganso vêm do pacote Animal World, licença MIT: ver `mods/vale_nilo/LICENCA-animais.txt`.

Os testes (`ferramentas/capturar.ps1`) abrem o Luanti fora da tela e sem pegar o foco. Só um Luanti por vez pode ficar aberto.
