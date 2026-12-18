# Vale da aula de paisagens no Luanti · página de design das atividades

Situação: **proposta, aguardando aprovação do professor** (18/12/2026). Nada desta página foi programado. O mapa da
etapa A (capturas aprovadas em 18/12/2026) está em `luanti/` e `notas/quadros/luanti/`.

## Em cinco frases

O professor transmite o vale pelo Jitsi durante a aula, e os alunos com PC ou Android entram no mesmo mundo. Em
cada trecho de 5 a 8 minutos, o professor leva a turma a um lugar do vale com um comando, e uma frase no alto da
tela diz o que fazer. O aluno age no mundo: põe uma bandeira no que a natureza fez ou no que as pessoas fizeram,
planta milho onde acha melhor, corre para onde a cheia não chega. Depois o professor faz chover ou subir o rio, e
todos veem o que deu certo e o que deu errado, com a razão escrita numa frase. Quem usa iPhone assiste pela
transmissão e responde em voz alta, e o professor vê no fim um painel com os acertos e os erros de cada aluno.

Desenho da tela do aluno (até 5 itens além do mundo):

```
┌──────────────────────────────────────────────────────────┐
│  [1] frase da etapa: "Ponha a bandeira verde no que       │
│      a natureza fez."                     [2] Bandeiras 3 │
│                                                          │
│                     (o vale)                             │
│                                                          │
│              [3] janela de resposta, só quando abre      │
│                                                          │
│        [4] barra de itens: só as ferramentas da etapa    │
│            (bandeira verde, bandeira laranja / milho)    │
└──────────────────────────────────────────────────────────┘
```

O item 5 é o minimapa (tecla V), desligado no começo. A barra de itens do Mineclonia mostra 9 espaços; o mod
deixa nela só as ferramentas da etapa, e o inventário fica fechado para alunos.

## 1. O encontro que as atividades complementam

- Encontro / tópico: **6.1 Elementos da paisagem** (paisagem natural e paisagem humanizada; "Em prática: os
  planos das paisagens") e **6.3 O espaço geográfico** (relações entre natureza e sociedade no lugar). No EM:
  EM.2 (conceitos fundamentais) e E2. A escolha segue o que as placas da etapa A já perguntam; ver decisão 1.
- O que a aula ensina: o caderno não está neste PC. A base veio de duas fontes do lab, que precisam ser
  conferidas com o caderno (decisão 1):
  - 6.1, Araribá p. 13-14, resumido em `lab3d/web/experiencias/paisagem/DESIGN.md`: paisagem é o que se
    percebe de um lugar, pela visão e pelos outros sentidos; elementos naturais e culturais aparecem juntos; os
    planos (primeiro plano, intermediário, fundo) dependem de onde está o observador.
  - 6.3, "Detetive de relações" (`_pacote-lab/docs/DECISOES.md`, 27/11/2026): o lugar é como é por causa da
    relação entre natureza e sociedade. Ponte onde o rio separa, roça no plano, estrada que contorna a serra,
    vila perto da água e deslizamento na encosta sem mata.
- Habilidades da BNCC: EF06GE01 (comparar modificações das paisagens nos lugares de vivência e os usos desses
  lugares em diferentes tempos) e EF06GE02 (analisar modificações de paisagens por diferentes tipos de
  sociedade). Conferir no caderno quais o 6.1 e o 6.3 citam.
- Questões que o aluno vai enfrentar depois: exercícios do caderno 6.1 e 6.3. No EM, questões de ENEM e UFRGS
  sobre ocupação de várzea, mata ciliar e Código Florestal (a escolher com o professor; nenhuma foi separada
  ainda).
- Erros típicos da turma:
  1. Tudo o que é verde é natural: lavoura, pasto e pinheiral plantado.
  2. Paisagem natural é a que não tem gente, e a vila "não é paisagem".
  3. Plantar na beira do rio porque ali tem água e a terra é escura.
  4. Morar na várzea porque é plana e perto da água.
  5. A mata na encosta "ocupa terra que podia ser lavoura".
  6. O rio corre para o sul "porque o sul fica para baixo no mapa". Rio corre para o lado mais baixo do
     terreno; neste vale, o mais baixo fica ao norte.
  7. Os planos são do objeto ("a ponte é plano intermediário"), e não da relação entre o objeto e quem olha.

## 2. Mapa pedagógico

| Conceito da aula | O que o aluno faz | O que acontece no mundo | Erro típico que o jogo provoca | Como o jogo mostra o erro | Habilidade / questão |
|---|---|---|---|---|---|
| Elementos naturais e culturais aparecem juntos | No mirante, recebe duas bandeiras: verde ("a natureza fez") e laranja ("as pessoas fizeram"). Bate num bloco do vale para fincar a bandeira | A bandeira fica ali, visível para a turma e na transmissão. Uma frase diz o que é o bloco: "Rio: a água corre sozinha" | 1: fincar a verde na lavoura, no pasto dos cercados ou no pinheiral | A bandeira vira laranja na frente de todos e a frase explica: "Verde, mas plantado em fileiras." O vale vai se enchendo de verde e laranja lado a lado | EF06GE01; 6.1 |
| Paisagem natural × paisagem humanizada | O professor dá `/antes`: o vale volta a ser só mata, rio e encosta por 30 s. Depois `/depois` | A vila, as lavouras, a ponte e os cercados somem e voltam. As bandeiras laranja ficam flutuando onde estavam | 2: achar que a vila não é paisagem | As duas vistas são paisagem, do mesmo ponto. A frase: "As duas são paisagens. Numa, as pessoas mudaram o lugar." | EF06GE01, EF06GE02 |
| Os planos dependem do observador (6.1, Em prática) | No mirante e depois na ponte, bate na capela | A janela diz "daqui, a capela está no meio" e, da ponte, "daqui, a capela está longe". Distância medida do olho do aluno | 7: plano como propriedade do objeto | A mesma capela muda de plano quando o aluno muda de lugar; a janela mostra as duas respostas lado a lado | 6.1, Em prática |
| A água corre para o lado mais baixo | Na ponte, joga uma folha no rio | A folha desce o rio, para o norte, levada pelo mod ao longo do leito. A bússola do jogo mostra a direção | 6: dizer "para o sul" | Antes de jogar, a janela pergunta "Para onde a folha vai?" (Norte / Sul). Quem marcou sul vê a folha ir para o norte e lê: "O rio desce para o lado mais baixo. Aqui, o norte é mais baixo." | 6.3 |
| A lavoura fica no plano | Recebe 3 sacos de milho e planta onde quiser: várzea, plano ou encosta | O milho brota na hora. O `/chuva` do professor traz uma cheia de 2 m, que cobre só a várzea: o milho da várzea fica debaixo d'água, o da encosta sem mata desce com a terra, o do plano fica | 3: plantar na beira do rio | O milho da várzea some sob a água marrom, com a frase "A várzea alaga nas cheias." O painel conta quantos sacos cada aluno perdeu | 6.3 |
| A mata segura o solo na encosta e na margem | Recebe mudas nativas (a partir do trecho 3) e planta na encosta desmatada ou na margem sem mata ciliar | Na `/chuva`, a terra da encosta e do barranco sem mata desliza bloco a bloco até o rio; onde há muda, ela fica. Rio abaixo, a água fica barrenta por alguns minutos | 5: plantar milho na encosta, que "estava vazia" | A terra cai na frente de todos e a água barrenta desce pelo rio até a ponte. Frase: "Sem raízes, a chuva leva o solo para o rio." | 6.3; EM: Código Florestal, APP |
| A vila fica perto do rio, mas no alto | O professor dá `/cheia grande` com aviso de 20 s: "O rio vai subir. Vá para onde a água não chega" | A água sobe 4 m e cobre a várzea (1 m acima do rio) e o plano leste (3 m). O terraço oeste, onde está a vila, fica 5 m acima do rio e não alaga | 4: ficar na várzea ou no plano leste, planos e mais perto da ponte que a vila | Quem ficou na água recebe "A água chegou até você: aqui é a várzea." O painel mostra quem ficou seco | 6.3 |

Testes de validação:

1. **Dá para vencer sem entender?** Bandeiras: cada uma é corrigida na hora, e o painel conta as certas de
   primeira. Milho: só sobrevive no plano; plantar ao acaso perde em média 2 de 3 sacos. Cheia: o lugar seco mais
   perto da ponte é o terraço da vila, a uns 35 m; a várzea e o plano leste, mais perto, alagam.
2. **O erro típico é tentador?** Lavoura e pinheiral são as manchas verdes mais regulares do vale. A várzea fica
   colada na água, é plana e tem a terra mais escura. Na cheia, o plano leste parece alto e fica a poucos passos da ponte. A encosta desmatada é a terra livre mais perto da vila. A
   pergunta do rio cai no reflexo de "sul é para baixo".
3. **O vocabulário é o da aula?** Na tela: paisagem, elemento natural, elemento cultural, primeiro plano, plano
   intermediário, fundo, várzea, mata ciliar, encosta, cheia, erosão. No 6º ano cada termo vem com a explicação
   na mesma frase.
4. **O fim devolve para a aula?** Cada trecho fecha com uma frase do conteúdo, que o professor lê em voz alta. O
   painel do professor (`/painel`) lista, por aluno, os erros cometidos: bandeira verde na lavoura, milho na
   várzea, ficou na água.
5. **Geografia correta?** No Luanti o norte é +Z (minimapa e bússola), 1 bloco = 1 m. O rio desce de sul para
   norte. Mata ciliar de 30 m, a largura de APP para rio com menos de 10 m (Lei 12.651/2012, art. 4º, I, a). A
   cheia sobe sobre a várzea, que é o leito maior do rio; o terraço da vila fica fora dele.
6. **O aluno de 6º ano entende em 30 segundos?** Uma frase no alto, no máximo duas ferramentas na barra, uma
   ação por vez. A primeira ação de cada trecho é guiada pelo professor, que está falando junto.

## 3. Ciclo, progressão e trechos

Cada trecho é uma etapa que o professor abre com `/etapa N`. A etapa leva todos ao lugar certo, troca a frase do
alto e entrega as ferramentas. Ciclo de cada trecho: **ir** (o comando leva a turma), **agir** (bandeira, milho,
muda, correr), **acontecer** (o professor dispara a chuva ou a cheia), **ver e ouvir a razão** (frase e
painel). Uma ferramenta nova por trecho.

| Trecho | Lugar | Ação do aluno | Evento do professor | Duração |
|---|---|---|---|---|
| 1. O que a natureza fez e o que as pessoas fizeram | Mirante | Bandeiras verde e laranja | `/antes` e `/depois` | 6 a 8 min |
| 2. Para onde corre o rio | Ponte | Responder (Norte / Sul) e jogar a folha | nenhum | 3 a 4 min |
| 3. Onde plantar | Plano leste, ponte, encosta oeste | Milho (3 sacos) | `/chuva` | 6 a 8 min |
| 4. A mata que segura o solo | Encosta desmatada e margem sem mata | Mudas nativas | `/chuva` de novo | 5 a 7 min |
| 5. Onde morar | Ponte | Correr para o seco | `/cheia grande` | 4 a 5 min |
| Extra. Os planos | Mirante e ponte | Bater na capela dos dois lugares | nenhum | 3 min |

Fatia 1 proposta (a primeira a programar): o sistema de etapas, os comandos do professor (`/etapa`, `/reunir`,
`/painel`, `/restaurar`), o trecho 1 e o trecho 5. São os dois que mais conversam com o 6.1 e o 6.3 e que mudam
o mundo na frente da turma. Os trechos 2, 3 e 4 vêm depois, um por vez.

Comandos do professor (só quem tem o privilégio `professor`):

- `/etapa N`: abre o trecho N para todos.
- `/reunir`: leva todos ao professor.
- `/chuva` (chuva, erosão e cheia de 2 m), `/cheia grande` (4 m), `/antes`, `/depois`: os eventos.
- `/restaurar`: desfaz o que as chuvas e cheias mudaram e tira bandeiras, milho e mudas. O mod guarda cada bloco
  que troca, então o mundo volta igual sem gerar tudo de novo.
- `/painel`: janela com uma linha por aluno e o que ele errou em cada trecho.

Alunos sem o privilégio não constroem nem quebram blocos; só usam as ferramentas que a etapa entrega. Isso já é o
que a missão pede para o servidor da etapa B.

## 4. Ambientação e arte necessária

- Tudo do Mineclonia (texturas Pixel Perfection, CC BY-SA 4.0) e da etapa A. As bandeiras usam os estandartes do
  próprio Mineclonia (`mcl_banners`) nas cores verde e laranja, a conferir na construção.
- **Mudanças no mapa da etapa A** (pedem capturas novas e aprovação):
  - um **pinheiral em fileiras** na encosta leste, ao norte do mirante, visível de lá (distrator do trecho 1);
  - um **trecho de margem sem mata ciliar**, uns 60 m na margem leste rio acima, com milho até a beira do rio
    (trecho 4);
  - uma **clareira desmatada** na encosta oeste, perto da placa ENCOSTA (trechos 3 e 4).
- Água barrenta: um bloco novo de água com a textura da água do Mineclonia tingida de marrom pelo próprio motor
  (modificador de textura `^[colorize`). É cor aplicada na renderização, sem desenho novo; ver decisão 4.
- Chuva: o tempo do Mineclonia (`mcl_weather`) já tem chuva com som e partículas; o `/chuva` liga a chuva e
  dispara a erosão por 40 s.
- Sons: os do lab3d (BigSoundBank, CC0), já baixados e com crédito: rio, mata, sino (na capela), galo (nos
  cercados), caminhão (na estrada). Tocam no lugar de onde vêm, e o aluno ouve mais alto quando se aproxima.
- Luz: manhã, com o ciclo do dia parado durante a aula (o professor pode mudar com `/time`).

## 5. 6º ano × EM

Mesmos trechos e mesmas ações. Muda o texto, escolhido pelo professor com `/serie 6` ou `/serie em`.

| | 6º ano | EM |
|---|---|---|
| Bandeiras | "A natureza fez" / "As pessoas fizeram" | "Elemento natural" / "Elemento cultural (produzido pela sociedade)" |
| Pinheiral | "Verde, mas plantado em fileiras." | "Silvicultura: árvores plantadas em fileiras." |
| Rio | "O rio desce para o lado mais baixo." | "O rio corre de montante para jusante, seguindo o declive." |
| Milho na várzea | "A várzea alaga nas cheias." | "Várzea, ou planície de inundação: o leito maior do rio." |
| Encosta | "Sem raízes, a chuva leva o solo para o rio." | "Sem cobertura vegetal, a erosão leva o solo ao rio e causa assoreamento." |
| Mata ciliar | "A mata na beira do rio segura a margem." | "Mata ciliar: APP de 30 m para rios com menos de 10 m de largura (Código Florestal, art. 4º)." |
| Cheia | "Aqui é a várzea: a água chega." | "A cheia ocupa o leito maior; o terraço fica fora dele." |

## 6. Uso na aula, aparelhos e peso

- O professor joga no PC dele e transmite pelo Jitsi. Alunos com PC ou Android entram no servidor (etapa B). Quem
  usa iPhone assiste e responde em voz alta: por isso cada resultado aparece no mundo, grande, e não só na tela de
  quem agiu.
- Android: as janelas de resposta (formspecs do Luanti) funcionam por toque; os botões ficam com pelo menos 48 px.
  A bandeira se finca com um toque longo, como quebrar um bloco no Luanti para Android. A conferir num aparelho
  real antes da aula.
- Duração: 3 a 8 minutos por trecho; o professor usa um ou dois trechos por aula.
- Peso: o mod fica em poucos kB de Lua, mais os sons (cerca de 1 MB em OGG; o Luanti não toca MP3, então os
  arquivos do lab3d precisam ser convertidos). O aluno baixa o mod do servidor na primeira entrada.
- Registro dos alunos: o painel guarda o nome que o aluno usa para entrar e o que ele fez em cada trecho, só no
  servidor e só até o professor dar `/painel limpar`. Ver decisão 5.

## 7. Decisões para o professor

1. **Encontro e caderno.** A página usa o 6.1 e o 6.3 do 6º ano (EM.2 e E2 no EM), com base nas páginas do
   lab3d e nas decisões antigas, porque o caderno não está neste PC. Confirmar o encontro e mandar o texto do
   caderno (ou dizer onde ele está) para conferir termos e habilidades da BNCC.
2. **Trechos e fatia 1.** Aprovar os cinco trechos e o extra, e a fatia 1 com os trechos 1 e 5.
3. **Mudanças no mapa.** Aprovar o pinheiral em fileiras, a margem sem mata ciliar e a clareira na encosta, com
   capturas novas antes de programar as atividades.
4. **Água barrenta.** Aprovar a água do Mineclonia tingida de marrom pelo motor, ou deixar só a terra caindo no
   rio, sem mudar a cor da água.
5. **Nomes dos alunos.** O painel mostra o nome de entrada. Sugestão: o aluno entra com o primeiro nome e a
   inicial do sobrenome, e o registro se apaga no fim da aula. Se preferir, o painel mostra só a contagem da turma,
   sem nomes.
6. **Antes e depois.** O `/antes` encosta no 6.2 (transformações da paisagem). Entra no trecho 1 ou fica para
   quando o vale for usado no 6.2?
7. **Fora desta página:** outros biomas (outro vale no mesmo mundo) e animais nativos em modelo 3D, que a sessão
   anterior levantou. Ficam para uma página própria, se o professor quiser.
8. **Etapa B.** As atividades precisam do servidor para a turma jogar junta. A pesquisa do mod de personagem com
   diálogo e a proposta do servidor no VPS só começam com o ok do professor. As janelas de resposta desta página
   não dependem de mod de personagem: saem das placas e das ferramentas.
