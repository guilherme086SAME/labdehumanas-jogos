# Ache o norte no vale (P-6.6-L6) · página de design

Situação (19/12/2026): **construída, esperando a aprovação das capturas** (`notas/quadros/luanti/vale-130` a
`vale-141`). A página e as quatro decisões foram aprovadas como recomendadas; o que mudou na construção está na
seção 8.

## Em cinco frases

O aluno fica na clareira, no alto da encosta oeste, de frente para o vale, com o relógio do jogo parado às 7 h e o
Sol nascendo atrás do mirante. Na barra ele tem a rosa dos ventos: abre o braço direito para o Sol, vira o corpo e
clica, e o jogo diz para onde ele está olhando. Quando acerta o Norte, aparece no chão uma rosa dos ventos de
blocos, com as letras dos oito pontos. Depois ele se vira para o Nordeste, descobre que a vila fica para aquele
lado e dá meia-volta para ver que a rosa continua igual: quem girou foi ele. No fim da tarde, com o Sol se pondo à
esquerda, ele acha o Norte de novo, e ao meio-dia vê o Sol do lado norte do céu.

Desenho da tela do aluno:

```
┌──────────────────────────────────────────────────────────┐
│ [1] frase: "O Sol nasceu. Abra o braço direito para ele." │
│                                  [2] lista: [x] Norte de  │
│ [3] dicas (livro, se abrir)          manhã  [ ] Nordeste  │
│          (o vale, com o Sol)         [ ] meia-volta       │
│     [4] linha amarela: "Você olha para o Leste..."        │
│        [5] barra: rosa dos ventos e livro de dicas        │
└──────────────────────────────────────────────────────────┘
```

## 1. O encontro

- Encontro: **6.6 Orientação** (tópico id 8), 6º ano; o EM usa o mesmo texto. Pelo plano do caderno, a atividade
  entra depois da Cena 2 (A rosa dos ventos) e é um complemento curto, sem construção nova além da rosa no chão.
- O que a aula ensina (texto do caderno, `notas/caderno/PACOTE-SESSAO-MODELOS.md`, tópico id 8):
  - Cena 1: "O Sol nasce do lado Leste, chamado de nascente, e se põe do lado Oeste, o poente. O ponto exato do
    nascer muda um pouco ao longo do ano, mas o lado continua sendo o Leste. Por isso o Sol serve de referência:
    quem abre o braço direito para onde o Sol nasce fica com o Norte à frente, o Sul atrás e o Oeste à esquerda."
    A cena 3D da Cena 1 mostra a sombra ao longo do dia, com o caminho do Sol calculado para São Paulo.
  - Cena 2: "Os quatro pontos cardeais são o Norte, o Sul, o Leste e o Oeste. Entre eles ficam os pontos
    colaterais: Nordeste, Sudeste, Sudoeste e Noroeste. [...] A rosa dos ventos não gira: quem muda de direção é o
    observador, e por isso o que fica à frente, à direita e à esquerda dele também muda."
  - Termos: nascente, poente, pontos cardeais, pontos colaterais, rosa dos ventos, observador.
- BNCC (pelo pacote do caderno): EF06GE09, leitura de mapas, orientação e localização.
- Questões que vêm depois:
  - Pergunta rápida 1: "Em que lado do horizonte o Sol nasce?" (Leste; distratores Oeste e Norte).
  - Pergunta rápida 2: "Uma pessoa abre o braço direito para o lado em que o Sol nasce. O que fica à frente dela?"
    (o Norte; distratores o Sul e o Oeste).
  - Pergunta rápida 3: "Qual destes pontos é colateral?" (Sudeste).
  - Exercício fixo 1: "Uma pessoa vê o Sol se pondo à sua esquerda. Para que ponto cardeal ela está virada?"
    (Norte).
  - O Sol no céu (modelo 3D da Cena 1): "para onde aponta a sombra ao meio-dia (sul do Brasil, inverno)" (sul;
    distratores norte, "achar que a sombra aponta para onde está o Sol", e leste ou oeste, "confundir com o nascer e
    o pôr").
- Erros típicos:
  1. Olhar de frente para o Sol nascente e achar que ali é o Norte.
  2. Trocar os braços: abrir o esquerdo para o nascente e ficar de frente para o Sul.
  3. Trocar Nordeste e Noroeste (ou Sudeste e Sudoeste): saber que o colateral fica "entre dois", sem saber entre
     quais.
  4. Achar que a rosa dos ventos gira com a pessoa: que o Norte é sempre "a frente".
  5. Achar que ao meio-dia o Sol fica a pino ou do lado sul do céu.

## 2. Mapa pedagógico

| Conceito da aula | O que o aluno faz | O que acontece no mundo | Erro típico que o jogo provoca | Como o jogo mostra o erro | Questão |
|---|---|---|---|---|---|
| O Sol nasce no Leste; braço direito para o nascente, Norte à frente | `/norte 1` (7 h): vira o corpo até o Sol ficar à direita e clica com a rosa dos ventos | Acertando, surge no chão da clareira uma rosa de blocos, com N à frente dele, L à direita, S atrás e O à esquerda | 1: clicar olhando para o Sol; 2: o Sol à esquerda | Olhando para o Sol: "Você está olhando para o Sol: ali é o Leste, o nascente. Abra o braço direito para ele e olhe para a frente." Com o Sol à esquerda: "O Sol ficou à sua esquerda: você abriu o braço esquerdo e está olhando para o Sul." | Perguntas rápidas 1 e 2 |
| Pontos colaterais ficam entre dois cardeais | `/norte 2`: "Vire-se para o Nordeste e clique" | Acertando, a linha amarela diz o que está naquela direção: "A vila fica a nordeste da clareira." A letra NE da rosa acende | 3: virar para o Noroeste | "Aí é o Noroeste, entre o Norte e o Oeste. O Nordeste fica entre o Norte e o Leste, o lado em que o Sol nasceu." | Pergunta rápida 3 |
| A rosa não gira; quem gira é o observador | Ainda na parada 2: "Agora dê meia-volta e clique: para onde você olha?" | Ele olha para o Sudoeste, a vila fica às costas, e a rosa de blocos está igual no chão | 4: achar que a frente é sempre o Norte | Frase: "A vila continua a nordeste. A rosa não girou: quem girou foi você. O que estava à frente agora está atrás." | Cena 2 |
| O Sol se põe no Oeste | `/norte 3` (17 h): "O Sol está se pondo. Fique com ele à sua esquerda e clique" | O relógio pula para o fim da tarde e o Sol desce atrás da clareira, sobre a encosta oeste. Acertando, ele olha para o Norte de novo, para a mesma letra N | 2: pôr o Sol à direita, como de manhã | "O Sol está à sua direita: assim você olha para o Sul. De tarde o Sol está no Oeste, o poente: deixe-o à esquerda." | Exercício fixo 1 |
| Ao meio-dia, no sul do Brasil, o Sol fica do lado norte do céu | `/norte 4`: antes de o relógio pular, "Para onde vai estar o Sol ao meio-dia? Vire-se para lá e clique." Depois o relógio vai a 12 h | O Sol aparece alto, do lado norte. Quem tem sombras ligadas vê a própria sombra para o sul | 5: virar para o Sul ou olhar para cima | A frase mostra o palpite e o que aconteceu: "Você apostou no Sul. O Sol está do lado norte: no sul do Brasil, ao meio-dia, ele fica para o norte, e a sombra aponta para o sul." | O Sol no céu (3D) |
| Conclusão | `/norte fim`: pergunta "Uma pessoa vê o Sol nascer à sua esquerda. Para onde ela olha?" | Quatro opções: Sul (certa), Norte, Leste, Oeste | 1, 2 e 4 | Cada opção errada tem a sua frase; quem responde vê a conclusão do caderno: "quem abre o braço direito para onde o Sol nasce fica com o Norte à frente" | Pergunta rápida 2 invertida |

A pergunta final inverte o exercício do caderno (o nascente à esquerda, em vez do poente), para não repetir a
questão que o aluno vai fazer depois.

Testes de validação:

1. **Dá para vencer sem entender?** Não sem o Sol. A bússola e o minimapa saem da tela durante a atividade (os dois
   dão o Norte de graça), e a rosa de blocos só aparece depois do primeiro acerto. Na parada 2 a rosa já está no
   chão; ali o que se treina é o colateral e a meia-volta, e a rosa ajuda, como no mapa.
2. **O erro é tentador?** Olhar para o Sol é a primeira coisa que o aluno faz quando a frase fala do Sol, e a
   linha amarela responde a isso. Na tarde, quem decorou "Sol à direita" erra.
3. **Vocabulário:** nascente, poente, pontos cardeais, pontos colaterais, rosa dos ventos, observador, com "?" no
   livro de dicas para os termos.
4. **O fim devolve para a aula?** A frase final é a do caderno, e o painel conta os erros por tipo (de frente
   para o Sol, braço trocado, colateral trocado, palpite do meio-dia).
5. **Geografia correta?** No Luanti o Sol nasce exatamente no Leste (+X) e se põe no Oeste. Com a órbita inclinada
   em 30° (teste de 18/12/2026, perto da latitude do RS), ao meio-dia ele fica a uns 60° de altura, do lado norte.
   O Luanti não muda o ponto do nascer ao longo do ano; a atividade não fala disso, e o modelo 3D da Cena 1 mostra.
   A clareira olha para leste, e o mirante fica do outro lado do vale; as direções da vila e do resto vêm das
   coordenadas do mapa (a vila fica a nordeste da clareira).
6. **6º ano em 30 segundos?** Uma ação por parada (virar e clicar), frase de uma linha, "Como jogar", lista e
   dicas como nas outras atividades.

## 3. Ciclo e passos do professor

Precedentes, só pelo funcionamento: jogos de sobrevivência em mundo aberto em que o jogador acha o caminho pelo
Sol, sem bússola; aqui a orientação vale ponto, e o jogo diz para onde o aluno olhou.

1. `/norte 1`: leva todos à clareira, olhando para o vale; relógio parado às 7 h, céu limpo; tira a bússola e o
   minimapa; entrega a rosa dos ventos e o livro de dicas.
2. `/norte 2`: Nordeste e meia-volta.
3. `/norte 3`: fim da tarde.
4. `/norte 4`: palpite e meio-dia.
5. `/norte fim`: pergunta final. `/restaurar` tira a rosa de blocos, devolve o relógio e a inclinação do Sol.

No `/aula`, um cartão da 6.6 com os cinco passos em fila.

Tolerância do clique: 22,5° para cada lado, metade da distância entre dois pontos da rosa. A direção conta só pela
horizontal; olhar para cima ou para baixo não muda a resposta.

## 4. Ambientação e arte

- O vale da aula, sem cópia nova. A clareira já existe (é a segunda parada dos planos).
- A rosa dos ventos é de blocos do Mineclonia no chão da clareira: oito braços de 4 m, os cardeais em lã branca e
  os colaterais em lã cinza, com placas N, NE, L, SE, S, SO, O e NO na ponta (as letras dos mapas brasileiros).
- A rosa dos ventos da barra é um item do Mineclonia com outro nome; sem arte nova.
- Luz e céu: o próprio Sol do Luanti, com a órbita inclinada em 30°. Sem chuva durante a atividade.

## 5. 6º ano × EM

O texto da 6.6 é o mesmo nas duas séries, e a atividade também. No EM, a linha amarela usa os termos com mais
precisão (Norte geográfico, nascente e poente na mesma frase) e o meio-dia menciona a latitude: "a 30° S, ao
meio-dia o Sol fica do lado norte o ano inteiro".

## 6. Aparelhos, duração e peso

- 6 a 8 min. Sem cópia do vale: a atividade só muda o relógio, o céu e a clareira.
- No celular, as sombras costumam vir desligadas; por isso nada depende da sombra, e ela entra só como frase.

## 7. Decisões para o professor

1. **O lugar:** a clareira, no alto da encosta oeste, olhando para o vale, com o nascer atrás do mirante.
   Recomendo a clareira: no fundo do vale a mata esconde o horizonte, e no mirante o aluno ficaria de costas para o
   nascer. Confiro numa captura se o Sol das 7 h já passou da crista leste; se não, a manhã vai para as 8 h.
2. **O meio-dia (`/norte 4`) também no 6º ano?** Recomendo que sim: conversa com a sombra da cena 3D da Cena 1 e
   com a pergunta do modelo O Sol no céu. Se o tempo for curto, o passo pode ser pulado.
3. **A rosa de blocos no chão**, com as letras L e O, como nos mapas brasileiros? Recomendo que sim.
4. **Sem bússola e sem minimapa** enquanto a atividade estiver aberta? Recomendo que sim; os dois voltam no
   `/restaurar` e ao abrir outra atividade.

## 8. O que mudou na construção

- **O lugar (decisão 1):** a clareira não fica no alto. O marco CLAREIRA está no pé da encosta oeste, colado aos
  cercados das ovelhas, e a rosa no chão ali ficaria dentro de um cercado. A rosa foi para o gramado livre entre o
  marco e as primeiras casas da vila (x = −80, z = 1). Dali o Sol nasce sobre a encosta leste, a vila fica a
  nordeste e, de tarde, o Sol se põe atrás da encosta oeste.
- **A manhã é às 7h30**, não às 7 h: às 7 h o Sol ainda estava atrás das árvores da encosta leste.
- **Céu sem nuvens** durante a atividade (as nuvens do Mineclonia tapavam o Sol); elas voltam no `/restaurar`.
- **No passo 2**, depois do Nordeste, a frase do alto passa a pedir a meia-volta.
- **O `/restaurar` devolve a grama com a cor certa.** Ao devolver a grama, o Mineclonia recalculava a cor pelo
  bioma e deixava uma mancha azulada onde estava a rosa; a correção vale para todas as atividades.
- **A janela `/aula`** ficou um pouco mais baixa por cartão, para caber o sétimo sem cortar os textos.

