# Princípios de clareza para os jogos do lab

Pesquisa de 29/11/2026, a pedido do professor: "o aluno precisa de clareza acima de tudo". As propostas anteriores
acumularam regras, ferramentas e telas, e ficaram difíceis de entender até para um adulto. Esta página reúne o que
designers e pesquisadores dizem sobre isso, o teste que todo jogo do lab passa a fazer e a reforma das propostas.

Aviso sobre as fontes: a maior parte é prática de designers e artigos de ofício. O que tem pesquisa é o princípio da
coerência (Mayer) e as duas revisões de estudos sobre jogos e aprendizagem. Os números de limite (ex.: "no máximo 5
elementos") são **regras de bolso do lab** para testar com alunos, não resultados científicos.

## O que designers e pesquisadores dizem

| # | Princípio | O que as fontes dizem | Fonte |
|---|---|---|---|
| 1 | **Menos é mais, para aprender** | Tirar o que é desnecessário melhora a aprendizagem (princípio da coerência, confirmado em 18 de 19 experimentos). Detalhes "interessantes" mas sem relação com o conteúdo gastam a memória de trabalho. | Mayer, resumo da UNH; Cambridge Handbook |
| 2 | **Visual simples aprende igual ou melhor** | Revisão de 69 estudos: jogos com visual mais simples foram tão eficazes quanto os visualmente complexos, ou mais. Outra revisão (Wouters e outros, 2013) achou jogos esquemáticos mais eficazes que os de estilo desenho ou realista. | Clark e outros (2016); Wouters e outros (2013) |
| 3 | **Ensinar jogando, uma coisa de cada vez** | Uma mecânica por vez; instruções curtas; cada nova mecânica entra quando é necessária; paredes de texto são rejeitadas por quem joga. | Apple (onboarding), GDevelop, Game Developer |
| 4 | **O ensino pode estar na fase, sem texto** | A fase 1-1 do Super Mario Bros. ensina pular, perigos e itens sem uma linha de texto: começa perdoando erros e usa o desenho do cenário para guiar a atenção. | Wikipedia, AV Club (Miyamoto) |
| 5 | **O aluno sempre sabe o que fazer agora** | O "fluxo" exige metas claras a cada passo e resposta imediata; ele se quebra quando o jogador não sabe a meta, como cumpri-la ou que técnica usar. | Csikszentmihalyi, via Game Developer |
| 6 | **Sinais visíveis e resposta rápida** | Dois abismos: o da execução (querer fazer algo e não saber como) e o da avaliação (não entender o que aconteceu). Fecha-se o primeiro com sinais claros do que se pode tocar e o segundo com resposta imediata. | Norman, aplicado a jogos |
| 7 | **Poucas regras novas por vez** | Muitas mecânicas apresentadas cedo demais é o problema mais citado; muitos jogadores acham que "é difícil" quando não entenderam o que fazer. Simplificar o laço central. Variedade vem de mudar as condições, não de somar regras. | Game Developer, Yodo1, DEV Community |
| 8 | **Texto curto e ícones com rótulo** | Crianças pequenas têm dificuldade com muito texto; aos 9–11 anos entendem melhor, mas ainda assim leem instruções simples. Ícones onde dá, com texto embaixo quando o ícone não é óbvio. | Nielsen Norman Group |
| 9 | **Alvos de toque grandes** | Mínimo de 44 pt (Apple) ou 48 dp (Google), com 8 pt entre alvos; o terço inferior da tela é a zona natural do polegar. | Apple, Google, Smashing Magazine |
| 10 | **O jogo não ensina sozinho** | Jogos educacionais funcionam melhor quando complementados por outro ensino, em várias sessões e jogados em grupo (Wouters e outros). A integração com o currículo importa (Clark e outros). | Wouters e outros (2013); Clark e outros (2016) |
| 11 | **Testar com quem vai jogar** | Observar crianças jogando sem ajudar mostra onde travam. | Game Developer; Nielsen Norman Group |

Lacuna: não há estudo específico de jogos de Geografia no 6º ano. O que vale é o conjunto: poucas coisas na tela, um
verbo, uma meta visível, resposta rápida e ensino por ação.

## O que isso muda para o lab

1. **Clareza antes de beleza.** O visual é mais um gasto de atenção. A beleza fica a serviço da leitura, nunca no lugar
   dela. A pesquisa não pede feiura: pede que o enfeite não atrapalhe. Isso vale para o Restaurar o vale (muitas linhas
   por cima do terreno) e para a maquete (prédios altos escondendo as ruas).
2. **Cada jogo tem uma "versão mínima"**: uma frase de promessa, um verbo, uma meta visível e até cinco coisas na tela.
   O resto entra uma coisa por missão, quando o aluno precisa.
3. **O jogo se explica jogando.** Em vez de introdução com várias cenas, um cartão curto do que a aula disse e a primeira
   ação guiada por uma seta.
4. **A tela sempre responde a "o que faço agora?"** com um destaque (seta, brilho ou botão piscando).
5. **Cada página de design começa com "em cinco frases" e o desenho da tela**, em linguagem direta.

## Teste de clareza (todo jogo, antes de construir e antes de publicar)

Regras de bolso a calibrar com alunos reais:

| Item | O que precisa ser verdade |
|---|---|
| Promessa | O jogo se descreve em uma frase de até 15 palavras |
| Verbo | A ação principal é um verbo só (tocar, plantar, virar); no máximo 2 na primeira partida |
| Meta | Existe uma meta visível na tela o tempo todo (barra, contador ou desenho) |
| Primeiros 30 s | O aluno age em até 10 s; lê no máximo duas frases de até 12 palavras; faz a primeira ação guiado por um sinal |
| Elementos na tela | Até 5 itens de interface além do mundo do jogo, na primeira partida |
| O que fazer agora | Em qualquer momento, um destaque mostra a próxima ação |
| Resposta | Cada ação tem resposta visível em até 1 s e dá a razão em uma frase curta |
| Uma coisa nova | Cada missão ou turno acrescenta no máximo 1 regra ou ferramenta |
| Toque | Alvos de pelo menos 48 px, com 8 px de espaço, na parte de baixo da tela |
| Leitura | O 6º ano usa frases curtas; o vocabulário técnico entra com "?" |
| Teste real | Três alunos do 6º ano jogam a primeira missão sem ajuda; se algum não souber o que fazer em 2 minutos, o jogo volta para o desenho. **Enquanto o professor não tem alunos** (decidido em 29/11/2026): três adultos que não participaram do design jogam a primeira missão sem ajuda e sem ler nada antes, e quem trava é a medida. O teste com alunos fica para quando houver turma |

## Reforma das propostas (resumo; detalhes no início de cada página de design)

| Jogo | Problema | Reforma |
|---|---|---|
| Restaurar o vale | Em uma só partida: turnos, estoque, mapa de enxurrada, "Ler o terreno", quatro ferramentas, distratores, fantasma, "Por quê?", introdução de quatro cenas, reciclagem, família | Missão 1 com **plantar e chover** e uma barra "Rio limpo". Uma ferramenta nova por missão; o resto entra nas missões seguintes |
| Entregas | Rosa dos ventos girando, esquerda×direita, quadrículas e escala em um só jogo; prédios altos escondem as ruas | Missão 1 só com **marcos** ("ao lado da praça"), câmera fixa. Cada missão acrescenta uma regra. Casas baixas e simples |
| Detetive | Indícios, instrumentos, palpites, quente-frio, coordenadas, almanaque e caderno ao mesmo tempo | Missão 1: **foto, mapa e quente-frio**. Coordenadas, indícios e almanaque entram depois |
| Navegador | Quatro tempos por trecho | Missão 1: **virar o leme** até o farol. Escala, marcações, corrente, névoa e apagão do GPS entram depois, por missão |
| Plataforma | Telas demais para um aluno de 6º ano | Um botão grande "Continuar"; o resto fica em segundo plano |

## Fontes

- Mayer: [resumo dos princípios (UNH)](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf), [Cambridge Handbook, extraneous processing](https://cambridge.org/core/books/cambridge-handbook-of-multimedia-learning/principles-for-reducing-extraneous-processing-in-multimedia-learning/F29A19FCD34C542806F736E0661C05F5)
- Revisões de estudos: [Clark, Tanner-Smith e Killingsworth (2016)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544), [resumo do SRI](https://sri.com/publication/digital-games-design-and-learning-a-systematic-review-and-meta-analysis-brief); Wouters e outros (2013), *Journal of Educational Psychology*, citado em resumos secundários
- Onboarding: [Apple](https://developer.apple.com/app-store/onboarding-for-games/), [GDevelop](https://gdevelop.io/blog/improve-game-tutorials), [Game Developer, a arte do tutorial](https://gamedeveloper.com/design/the-art-of-the-tutorial-when-to-hold-a-player-s-hand-when-to-let-it-go)
- Super Mario Bros. 1-1: [Wikipedia](https://en.wikipedia.org/wiki/World_1-1), [AV Club](https://www.avclub.com/shigeru-miyamoto-explains-the-making-of-super-mario-bro-1798284041), [análise](https://medium.com/swlh/the-perfect-game-tutorial-analyzing-super-marios-level-design-92f08c28bdf7)
- Fluxo: [Game Developer](https://www.gamedeveloper.com/design/the-psychological-state-of-quot-flow-quot-and-game-design), [Cognitive flow](https://www.gamedeveloper.com/design/cognitive-flow-the-psychology-of-great-game-design)
- Norman: [abismos de execução e avaliação](https://gamedeveloper.com/design/usability-evaluation-for-video-games-gulfs-of-execution-evaluation)
- Complexidade: [Going too big](https://www.gamedeveloper.com/business/going-too-big-simplicity-in-indie-games), [carga cognitiva na UX de jogos](https://medium.com/@coreyhobson/minimizing-cognitive-load-strategies-for-simplifying-complex-systems-in-game-ux-fcc72544c8e3), [Yodo1, laço central](https://www.yodo1.com/expert-tips-for-simplifying-the-core-loop-in-game-design/), [DEV Community](https://dev.to/cecilia_ruiz_7df919766650/building-games-that-players-understand-in-under-10-seconds-2bda)
- Crianças: [Nielsen Norman Group, 2002](https://www.nngroup.com/alertbox/20020414.html), [usabilidade em sites infantis](https://nngroup.com/articles/childrens-websites-usability-issues)
- Toque: [Smashing Magazine](https://www.smashingmagazine.com/2012/02/finger-friendly-design-ideal-mobile-touchscreen-target-sizes/), [Google](https://support.google.com/accessibility/android/answer/7101858?hl=en-GB)
