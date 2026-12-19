# Linha do tempo do vale (P-6.2-L2, Luanti) · página de design

Situação (19/12/2026): aprovada pelo professor com as quatro decisões da seção 7 e construída (commit local).
Depois de jogar, o professor pediu a lista de cada época, as dicas e o voo (fim da página). Espera a
aprovação das capturas `vale-35` a `vale-39`. Comandos testados em
`notas/quadros/luanti/comandos-testados-epocas.txt`.

## Em cinco frases

O professor dá `/epoca 1` e a turma aparece no mirante do vale como era antes da vila: mata quase toda, uma trilha
e o rio. A cada `/epoca` o vale avança no tempo (roça e primeiras casas, vila, cidade), sempre visto do mesmo ponto.
Em cada época o aluno faz uma coisa só com a luneta: aponta o que apareceu de novo, ou o que já estava lá antes. O
rio, o vale e as encostas são os mesmos nas quatro épocas, e a capela e a ponte velha atravessam o tempo até a
cidade. No fim, uma pergunta de três opções sobre o tempo da natureza e o tempo das pessoas leva à conclusão do
caderno.

Tela: frase da época no alto (ano e pedido), linha amarela de retorno, luneta na barra, nada mais.

## 1. O encontro que a atividade complementa

- Encontro: 6.2 Transformações da paisagem (6º ano, id 10; EM, E4b). Entra depois da Cena 1 (Quem transforma a
  paisagem) e substitui a parte de vale da Cena 2 (A paisagem ao longo do tempo), como pede o pacote.
- O que a aula ensina, nas palavras do caderno:
  - Cena 1: "A natureza transforma a paisagem: a água dos rios desgasta as rochas e cava vales [...] Algumas
    transformações naturais são rápidas; outras levam milhares ou até milhões de anos. As pessoas também
    transformam a paisagem, por meio do trabalho [...] Em geral, as transformações feitas pelas pessoas acontecem
    muito mais depressa que as da natureza."
  - Cena 2: "Quando comparamos a mesma paisagem em épocas diferentes, percebemos o que mudou e o que permaneceu.
    Cada época deixa marcas: uma casa antiga entre prédios novos, um trecho de mata que resistiu, uma estrada que
    segue o caminho de uma trilha antiga. Por isso se diz que a paisagem guarda a história dos lugares."
  - EM: tempo geológico × tempo histórico, mediado pela técnica; rugosidades (Milton Santos).
- BNCC: EF06GE01 e EF06GE02, as mesmas do pacote.
- Questões depois: pergunta rápida 1 (deslizamento: a natureza também transforma de repente), pergunta rápida 2
  (casa de 1920 entre prédios), exercício 1 (rio entre muros de concreto); no EM, perguntas rápidas 1 e 2 e ENEM
  2024 q. 86 (artificialização do espaço).
- Erros típicos, tirados dos distratores do caderno:
  1. "Os prédios novos apagaram a história da rua" (o novo apaga o antigo).
  2. "A casa antiga é um elemento natural, porque já estava lá antes."
  3. "Só as pessoas transformam de repente; a natureza muda sempre devagar."
  4. Achar que o vale e o rio também são obra recente, ou que mudaram junto com a vila.

## 2. Mapa pedagógico

| Conceito da aula | O que o aluno faz | O que acontece no mundo | Erro típico que o jogo provoca | Como o jogo mostra o erro | Habilidade / questão |
|---|---|---|---|---|---|
| As pessoas transformam a paisagem pelo trabalho, e depressa | Em cada época, aponta a luneta para uma coisa que apareceu nesta época e clica | A frase diz o que é e quando apareceu: "Estrada asfaltada: chegou em 1975." O painel conta quantos acharam algo novo | Apontar o rio, a encosta ou a capela como novidade | "Rio: está aqui desde muito antes da primeira casa. O que mudou foi em volta dele." | EF06GE01; Cena 1 |
| A paisagem guarda marcas de épocas (rugosidades no EM) | Na época da cidade, acha com a luneta duas coisas que já estavam no vale em 1925 | Capela e ponte velha de madeira continuam entre prédios e asfalto. Ao clicar, a frase dá o ano em que apareceram | 1: achar que a cidade apagou tudo; 2: chamar a capela de natural "porque é antiga" | Quem clica num prédio lê o ano dele (hoje). Quem clica na capela lê: "Capela: está aqui desde 1925. É antiga, mas foi construída pelas pessoas: elemento cultural" | EF06GE01; pergunta rápida 2; EM, rugosidades |
| A natureza também transforma, às vezes de repente | Na época de 1975, clica na encosta oeste | A clareira de 1925 virou um deslizamento (já existe no mapa como clareira; em 1975 aparece a terra caída) | 3: "a natureza muda sempre devagar" | "Deslizamento: aconteceu numa noite de chuva forte, em 1975. A natureza também muda a paisagem de repente." | Pergunta rápida 1 |
| Tempo da natureza × tempo da sociedade | No fim, responde: "O que levou mais tempo para ficar como está?" | Três opções: o vale cavado pelo rio; a cidade, desde as primeiras casas; os dois levaram mais ou menos o mesmo tempo | 4: achar que vale e cidade são da mesma idade | A janela compara: o rio levou centenas de milhares de anos; a cidade, menos de cem. Depois, a conclusão do caderno | EF06GE01; régua do tempo da Cena 1 |

Conclusão do aluno (pacote, parte 0, item 5): "O rio levou centenas de milhares de anos para cavar o vale; as
pessoas mudaram tudo em menos de cem."

Testes de validação:
1. Dá para acertar sem entender? Não: na época da cidade, o que é velho e o que é novo está misturado na mesma
   vista, e só quem compara com as épocas anteriores acha a capela e a ponte.
2. O erro é tentador? A capela é a construção mais antiga e mais "de sempre"; o rio parece novidade quando a mata
   sai e ele aparece.
3. Vocabulário: transformação, trabalho, mudou e permaneceu, marcas de épocas (6º); rugosidade, tempo geológico,
   técnica (EM).
4. O fim volta para a aula com a frase do caderno; o painel mostra só números.
5. Geografia: as datas seguem a cena 3D do caderno (1890, 1925, 1975, hoje) e são ilustrativas, porque o vale é
   inventado. O tempo do rio cavar o vale vem do caderno ("centenas de milhares de anos").

## 3. As quatro épocas

O relevo, o rio e o mirante são idênticos nas quatro. A data e a lista seguem o jogo Arqueólogo da paisagem do
caderno (`ERAS10`).

| Comando | Ano na tela | O que há no vale |
|---|---|---|
| `/epoca 1` | 1890 | Mata em quase todo o vale, mata ciliar inteira, uma trilha de terra. Nenhuma casa. |
| `/epoca 2` | 1925 | Estrada de terra, ponte de madeira (a ponte velha), capela e as primeiras casas, roça no plano leste, mata derrubada no leste. |
| `/epoca 3` | 1975 | O vale de hoje no mundo: vila com rua, lavouras, pinheiral, margem sem mata, estrada asfaltada e deslizamento na clareira. |
| `/epoca 4` | hoje | Cidade: prédios de blocos do Mineclonia (concreto, vidro, tijolo), ruas de asfalto no plano leste e na várzea, rio entre muros de concreto. Capela e ponte velha continuam, com uma ponte nova ao lado. |

Comandos: `/epoca 1` a `4`; `/epoca fim` abre a pergunta final; `/painel` ganha a seção da linha do tempo.

Como trocar de época (escolha técnica): o mod gera quatro cópias do vale lado a lado, longe uma da outra, e
`/epoca` leva a turma ao mirante da cópia certa. A troca é imediata. Trocar o vale no mesmo lugar obrigaria o
servidor a mexer em milhões de blocos a cada época, e vimos na cheia que 50 mil blocos já deixam o cliente
redesenhando por um minuto. O aluno não percebe a diferença: o mirante e a vista são os mesmos.

## 4. Arte

Só blocos e esquemas do Mineclonia, como no resto do vale. Os prédios da cidade são caixas de blocos montadas pelo
código (concreto, vidro, tijolo, lajes), sem textura nova.

## 5. 6º ano × EM

| | 6º ano | EM |
|---|---|---|
| Pedido em cada época | "Aponte a luneta para uma coisa que apareceu nesta época e clique." | "Marque uma forma produzida neste período técnico." |
| Na cidade | "Ache duas coisas que já estavam aqui em 1925." | "Marque duas rugosidades: formas de outro período que permanecem." |
| Capela na cidade | "É antiga, mas foi construída pelas pessoas: elemento cultural." | "Rugosidade: forma de 1925 que condiciona o uso atual (a rua contorna a capela)." |
| Pergunta final | 3 opções da seção 2 | "Compare o tempo do entalhamento do vale e o da urbanização" com 3 opções |

## 6. Uso na aula

De 8 a 10 minutos, com a turma no mirante o tempo todo: 2 minutos por época e a pergunta final. Funciona com a
turma em computadores ou celulares; a transmissão do professor mostra a mesma vista.

## 7. Decisões para o professor

1. **Capela e ponte velha na época 1.** O pacote pede as duas "de pé em todas as épocas", mas a época 1 é mata
   fechada, sem casa nenhuma (a do caderno também). Proposta: as duas aparecem em 1925 e ficam até hoje; na época
   1 só há a trilha que a estrada vai seguir.
2. **Datas** 1890, 1925, 1975 e hoje, as mesmas da cena 3D do caderno.
3. **Quatro cópias do vale lado a lado**, em vez de trocar o vale no mesmo lugar (seção 3).
4. **Deslizamento na época de 1975**, na clareira que já existe.

Aprovadas as quatro em 18/12/2026. Ajustes feitos depois das primeiras capturas: os prédios entre o mirante e a
capela têm 2 ou 3 andares e os altos ficam ao sul, para a capela e a ponte velha aparecerem do mirante; em 1925, o
plano oeste fica com árvores esparsas, como no vale da aula, para a capela e as primeiras casas aparecerem.

### Lista, dicas e voo (19/12/2026)

O professor jogou a linha do tempo e pediu três coisas. A luneta continua.

1. **Lista na tela.** Em 1890 ele achou a trilha e não tinha como saber se era a única coisa. Agora cada época
   tem uma lista à direita, com uma caixa por coisa a achar: `[ ] ?` enquanto falta e o nome em verde quando o
   aluno acha. São 1 item em 1890 (trilha), 7 em 1925, 8 em 1975 e 2 marcas de 1925 hoje. Todo acerto marca uma
   caixa: cada coisa que apareceu numa época entra num item da lista dela (a rua de 1925 vale como estrada de
   terra; o chão aplainado da vila, como primeiras casas; a clareira, como mata derrubada).
2. **Dicas retráteis.** Um livro na barra (tecla 2) abre e fecha, à esquerda, as dicas do que ainda falta, até
   três de cada vez. A dica diz onde procurar e não dá o nome: "Olhe onde a estrada cruza o rio."
3. **Voo dos alunos.** Liberado de saída (tecla K), com `/voo nao` para o professor desligar, por exemplo antes
   da cheia.

A frase do alto da tela vazava da caixa na janela do professor (1360 × 745). A caixa agora é medida na janela
de cada aluno. Capturas `vale-35` a `vale-39`.

### Revisão com as três premissas (19/12/2026)

Aprovada pelo professor. As listas tinham 1, 8 e 8 itens (1890, 1925 e 1975). Agora são grupos: 1890, trilha;
1925, vila (casas e capela), estrada e ponte, campo (roça e pasto); 1975, vila (casas novas), estrada asfaltada,
campo e encosta. Em cada uma das três épocas há também "O que não muda": o rio ou as encostas, que a natureza fez.
Assim o contraste entre o tempo da natureza e o da sociedade aparece em cada época, e não só na pergunta final.
