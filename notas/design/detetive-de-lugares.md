# Detetive de lugares · página de design (rascunho)

Rascunho de 29/11/2026. Título provisório. Nada se programa antes de o professor aprovar o mapa pedagógico. Referências e
fontes em `referencias.md`.

O aluno é um detetive de lugares. Chega um **caso**: uma foto real de um lugar. Ele investiga a foto, usa instrumentos,
palpita no mapa, recebe pistas de quente e frio e, por fim, informa a posição em coordenadas. É outro gênero, outro
cenário e outro ritmo que "Restaurar o vale": rodadas curtas, sem 3D, com fotos e mapas reais.

## Por que esta semente

1. **Os tópicos de localização, escala, fusos e projeções são todos "medir e comparar em mapa real"**, que a lista de
   conteúdos aponta como o único jeito aceitável de jogar esses temas. O mesmo jogo serve a 6.7, E8, 6.9, E10, E9 e E11,
   cada um com um instrumento diferente.
2. É leve: sem modelos 3D, cabe nos 8 MB, roda bem no celular.
3. Combina o que a pesquisa mostrou funcionar: caso por pistas (*Carmen Sandiego*, GeoGuessr), feedback gradual
   (*Globle* e *Worldle*), conhecimento como progressão (*Outer Wilds*) e verificação sem alternativas (*Return of the
   Obra Dinn*).

## Em cinco frases (versão mínima da primeira missão)

1. Aparece a foto de um lugar do Brasil. **Meta:** descobrir onde fica.
2. Você **toca no mapa** para colocar um pino.
3. O jogo responde com **quente ou frio** e uma seta: "Mais ao norte".
4. Você tenta de novo, até quatro vezes.
5. Achou? O jogo mostra o lugar e conta uma curiosidade em uma frase.

**Na tela (4 coisas):** a foto; o mapa; o botão "Palpitar"; a resposta (quente ou frio, com seta).
**Nos primeiros 30 segundos:** uma seta aponta o mapa ("Toque onde você acha que é").
**Entra depois, uma coisa por missão:** missão 2, ler latitude e longitude do pino; missão 3, marcar indícios na foto;
missão 4, almanaque e caderno de campo; depois, mundo e hemisférios.
**Sai da primeira versão:** instrumentos, caderno de campo e almanaque. Princípios e teste em
`principios-de-clareza.md`.

## 1. O encontro que o jogo complementa

**Pendente: depende do professor.** O briefing do 6.7 (Localização) e do E8 (Orientação e localização) só chega no
começo da próxima semana. Do pacote do caderno só existe o 6.6 (Orientação: Sol, rosa dos ventos, bússola e GPS, já com
cena 3D) e uma pergunta do EM sobre localização relativa e absoluta. Nada será inventado: os conceitos abaixo são os que o
nome do tópico sugere.

## 2. Mapa pedagógico (provisório)

| Conceito (a confirmar com o caderno) | O que o aluno faz | O que acontece no mundo | Erro típico que o jogo provoca | Como o jogo mostra o erro |
|---|---|---|---|---|
| Localização relativa (em relação a outro lugar) | Descreve a posição com direção cardeal e referência | O instrumento "quente-frio" responde com distância e direção | Confundir a direção (leste por oeste) | A seta de direção aponta para o outro lado do palpite |
| Pontos cardeais e colaterais | Usa a rosa dos ventos no mapa | A equipe vai na direção que o aluno informou | Cardeal no lugar do colateral | A equipe chega ao lugar vizinho, e o mapa mostra o desvio |
| Latitude e longitude | Lê os graus do pino numa grade e informa a posição | A equipe viaja às coordenadas informadas | **Trocar latitude por longitude** | A equipe chega a um lugar que nada tem a ver com a foto |
| Hemisférios (norte e sul, leste e oeste) | Informa o hemisfério junto com os graus | Idem | **Esquecer o S ou o O** | A equipe aparece do outro lado do Equador ou do meridiano |
| Paisagem e lugar (6.1 e 6.4, se couberem) | Marca os indícios da foto | O almanaque responde ao que ele toca | **Indício enganoso** (ex.: palmeira sugere norte) | O resultado mostra quais indícios ajudavam e quais não |

Testes de validação:
1. **Dá para vencer sem entender?** Os palpites são limitados e o quente-frio fala em direção e distância; sem ler
   direção e coordenadas, o aluno gasta os palpites. A pontuação também depende dos indícios que ele marcou.
2. **O erro típico é tentador?** Trocar latitude por longitude e esquecer o hemisfério parecem pequenos e levam a
   outro continente, com resultado visível.
3. **Vocabulário da aula:** latitude, longitude, hemisfério, cardeal, colateral, rosa dos ventos, escala, com "?" no 6º
   ano. A lista final sai do caderno.
4. **O fim devolve para a aula:** a frase final diz o que o aluno aprendeu com as palavras do caderno, e o relatório
   lista os erros.
5. **Geografia correta:** a conferir na ficha de fontes (ver Riscos).

## 3. Ciclo, progressão e fases

**Uma rodada (cerca de 2 min), cinco rodadas por missão (8 a 10 min):**
1. **Caso.** Aparece a foto real de um lugar, com crédito e licença.
2. **Investigar.** O aluno toca na foto para marcar até três indícios (relevo, vegetação, construções, rio, placa). Cada
   toque consulta um **instrumento** que devolve dados, sem dizer onde é: o almanaque lista paisagens e climas possíveis;
   a rosa dos ventos orienta o mapa. Poucos dados por vez, como em *Her Story*.
3. **Palpitar.** Põe um pino no mapa. O jogo responde só com distância e direção cardeal, como no *Worldle*. Até quatro
   palpites.
4. **Informar.** Lê no pino a latitude e a longitude e informa com graus e hemisfério, em mostradores. É aí que aparecem
   os erros de coordenada.
5. **Resultado.** Revela o lugar, mostra o que os indícios provavam, o que era enganoso e a pontuação. Entra uma linha no
   **caderno de campo** do aluno.

**Progressão.**
- Trilhas de casos: Brasil, América do Sul, mundo.
- Instrumentos que entram um a um: rosa dos ventos, quente-frio, régua de graus, depois escala (6.9) e fuso (E9).
- Estrelas por entendimento: terminou; sem erro conceitual; marcou só indícios úteis.
- O caderno de campo mostra tudo o que o aluno já descobriu, como o diário de *Outer Wilds*.

**Por que jogar de novo:** casos novos e quase-acertos, como em GeoGuessr; completar o caderno de campo; abrir trilhas.

## 4. Ambientação e arte necessária

- **Estilo:** mesa do detetive de lugares, com papel, mapa e instrumentos. Paleta e fontes da plataforma.
- **Fotos reais** de lugares: Wikimedia Commons (CC BY-SA e similares), com autor e licença na tela e nos créditos.
  Cerca de 40 fotos em WebP, uns 3 MB.
- **Mapas:** dados cartográficos livres (por exemplo Natural Earth, domínio público). Nunca desenhados à mão.
- **Sons:** papel, clique de instrumento, ambiente suave (Kenney Audio e Freesound CC0).
- O Hu aparece como ajudante, na tela de resultado.

## 5. 6º ano × EM

| | 6º ano | EM |
|---|---|---|
| Casos | Brasil, paisagens do caderno | Mundo, imagens de satélite e gráficos no estilo ENEM |
| Coordenadas | Graus inteiros; hemisfério em palavras | Graus e minutos; sinais |
| Pistas | Uma por vez, linguagem simples | Várias; vocabulário técnico |
| Fecho | Frase final do caderno | Pergunta no formato de vestibular, respondida no próprio mapa |

## 6. Celular, duração e peso

Tela deitada ou em pé (tem muito texto e toque); toque para marcar indícios e pinos; zoom por pinça. Missão de 8 a 10
min, rodadas de 2 min. Peso estimado: 3 a 4 MB, sem motor (página HTML).

## Riscos e perguntas técnicas

- **Geografia física:** inferir lugar por clima e vegetação exige cuidado. Exemplo: "no Hemisfério Sul o Sol do meio-dia
  fica ao norte" não vale na faixa tropical durante parte do ano. Cada indício precisa de ficha de fonte, como em
  `restauracao-conferencia.md`.
- **Fotos:** cada licença e autor registrados; fotos de lugares, não de pessoas.
- **Duplicar o 6.1:** o caderno já tem uma "caça em fotos reais" no 6.1. Aqui a foto é meio, não fim: o aluno deduz onde
  fica.
- **Tecnologia (resposta da sessão do PC, 29/11/2026):** HTML. Cada jogo Godot exportado traz o próprio motor (10 MB
  comprimidos), baixado de novo a cada jogo. Num jogo de pistas, fotos e mapa, sem 3D nem simulação, o HTML abre na hora,
  divide o armazenamento com a entrada da plataforma e é mais simples de manter. O Godot compensa quando há mundo 3D,
  simulação ou muita animação.

## 7. Decisões para o professor

1. Aprova esta semente como o próximo jogo, ou outra?
2. Fotos reais de lugares com crédito: serve?
3. Quando o briefing chegar, refaço o mapa; os conceitos acima são provisórios.
