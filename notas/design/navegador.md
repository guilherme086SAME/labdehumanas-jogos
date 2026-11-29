# Navegador · página de design (rascunho)

Rascunho de 29/11/2026. Título provisório. Nada se programa antes de o professor aprovar o mapa pedagógico. Referências e
fontes em `referencias.md`.

O aluno comanda um barco sem GPS. Planeja a rota numa carta, navega em tempo real com vento, corrente e névoa, fixa a
posição por marcações e corrige o rumo. Cada controle do jogo é um conceito da aula: o leme é a rosa dos ventos, o
cálculo do trajeto é a escala, o ponto na carta é a coordenada. É outro gênero que "Restaurar o vale" (simulação calma
em tempo real, não turnos) e que o Detetive de lugares (ação contínua, não rodadas de dedução).

## Em cinco frases (versão mínima da primeira missão)

1. Você comanda um barco num rio, de dia, sem vento forte. **Meta:** chegar ao farol.
2. A carta mostra o **rumo** (uma seta na rosa dos ventos).
3. Você **vira o leme** para apontar o barco naquela direção.
4. Quando o barco chega, o farol acende.
5. Cada missão traz um desafio novo.

**Na tela (3 coisas):** o barco e o farol; a rosa dos ventos com o rumo; o leme (um disco que o polegar gira).
**Nos primeiros 30 segundos:** uma seta pisca no leme ("Gire até a seta ficar no meio").
**Entra depois, uma coisa por missão:** missão 2, medir a distância com a escala; missão 3, fixar a posição por duas
marcações; missão 4, corrente e névoa; missão 5, apagão do GPS.
**Sai da primeira versão:** vento, corrente, névoa, combustível, relógio e porto que fecha. Princípios e teste em
`principios-de-clareza.md`.

## 1. O encontro que o jogo complementa

**Pendente: depende do professor.** O briefing do 6.7 (Localização) e do E8 (Orientação e localização) chega no começo
da próxima semana. Do pacote do caderno só existe o 6.6 (Orientação: Sol, rosa dos ventos, bússola e GPS). Dele vem, por
exemplo, a pergunta "a agulha da bússola aponta, aproximadamente, para o: norte magnético" (exercício 2). O 6.9 (escala,
a reescrever) e o E10 (escala cartográfica, "a maior dor dos alunos") também cabem aqui.

## 2. Mapa pedagógico (provisório)

| Conceito (a confirmar com o caderno) | O que o aluno faz | O que acontece no mundo | Erro típico que o jogo provoca | Como o jogo mostra o erro |
|---|---|---|---|---|
| Pontos cardeais e colaterais (rosa dos ventos) | Define o rumo no leme | O barco segue a direção | Confundir leste com oeste | O barco vai para o lado oposto, e o rastro fica na carta |
| Bússola e norte (magnético e geográfico) | Segue a agulha | A agulha aponta ao norte magnético | Tratar o norte magnético como exato (EM) | O desvio aparece como erro de posição crescente |
| Escala (cartográfica) | Calcula a distância do trecho e o tempo | O relógio e o combustível avançam | Ler a escala errada | O barco chega antes ou depois do porto, ou fica sem combustível |
| Localização relativa | Marca dois pontos de referência (farol, ilha, torre) | Duas linhas de posição se cruzam | **Usar uma única marcação** | Uma linha não fixa a posição; o barco está em qualquer ponto dela |
| Latitude e longitude | Lê a posição fixada na carta e a informa | A central confere | Trocar latitude por longitude | O socorro vai a outro lugar |
| Navegação estimada | Planeja por rumo e distância e corrige a cada trecho | A corrente desvia o barco | **Confiar na estimada sem corrigir** | O barco encalha ou chega à baía errada |
| GPS (6.6) | Começa com GPS e o perde no meio da missão | O GPS "apaga" e o aluno navega só com a carta | Depender do GPS e não saber o caminho | A tela do GPS some e a missão pede a posição à mão |

Testes de validação:
1. **Dá para vencer sem entender?** Sem rumo certo, sem escala e sem marcações, o barco desvia, o combustível acaba e o
   porto fecha. A névoa tira a visão dos marcos, então só os instrumentos levam à saída.
2. **O erro típico é tentador?** Seguir a estimada sem checar, usar uma marcação só e confiar no GPS dão certo nos
   primeiros trechos e falham depois, com resultado visível.
3. **Vocabulário da aula:** rosa dos ventos, cardeal, colateral, bússola, escala, latitude, longitude, hemisfério, posição.
4. **O fim devolve para a aula:** a frase final usa as palavras do caderno e o relatório lista os erros.
5. **Geografia correta:** a conferir na ficha de fontes (ver Riscos).

## 3. Ciclo, progressão e fases

**Uma missão (8 a 10 min), em quatro tempos que se repetem a cada trecho:**
1. **Planejar.** Na carta, o aluno traça o trecho: escolhe o rumo na rosa dos ventos, mede a distância com a escala e vê o
   tempo estimado.
2. **Navegar.** Em tempo real, ele comanda o barco com leme, vela ou motor. O vento e a corrente empurram o barco. A névoa
   fecha a visão. O vento aparece em fitas e setas, legível mas com efeito claro, como pedem as resenhas.
3. **Fixar.** Ao avistar dois pontos de referência, marca a direção de cada um. O cruzamento das duas linhas fixa a
   posição. Uma só linha não basta.
4. **Corrigir.** O jogo compara a estimada com a posição fixada e mostra o desvio. O aluno traça o próximo trecho a
   partir da posição fixada.

**Tempo como moeda.** Cada trecho gasta tempo e combustível; o porto fecha à noite. Quem planeja bem chega com sobra.

**Fases (cenários diferentes, ordem a confirmar):**
1. **Rio:** marcos visíveis, rumo em cardeais e colaterais; sem névoa. Orientação e localização relativa.
2. **Costa:** marcações a farol e ilhas, corrente e névoa leve. Escala e posição fixada.
3. **Apagão do GPS:** missão de resgate em que o GPS falha no meio do caminho.

**Por que jogar de novo:** terminar com sobra de combustível e tempo, desbloquear mares novos, completar o diário de bordo.
Fica para depois, por decisão do professor: a fase de mar aberto (latitude pela altura do Sol, astrolábio,
quadrante e balestilha), que pode virar um jogo de História à parte (Grandes Navegações).

Quem repete não vê o mesmo mapa: o vento, a corrente e a névoa mudam.

## 4. Ambientação e arte necessária

- **Estilo:** carta náutica e painel de bordo; mar com a água do motor (shader), barcos e faróis em 3D.
- **Arte CC0:** barcos e canoa da Kenney (já no repositório); ilhas e rochas do Quaternius; farol, boias e porto a buscar
  (Kenney, Poly Pizza).
- **Som:** ondas, vento, motor, gaivotas, sino de boia, ruído de rádio. Na névoa, o som diminui, como em *Dredge*.
- **Mapa:** o mais difícil. Cartas náuticas oficiais não são livres. Opções: litoral real em dados abertos (Natural Earth,
  domínio público, escala grosseira para marcações) ou arquipélago fictício posto numa latitude e longitude reais, dito
  como fictício. Ver pergunta ao professor.

## 5. 6º ano × EM

| | 6º ano | EM |
|---|---|---|
| Rumo | 8 direções (cardeais e colaterais) | Graus (0 a 360) |
| Posição | Quadrículas e pontos de referência | Latitude e longitude, marcações em graus |
| Escala | Régua de escala com marcas | Cálculo de distância e tempo |
| Norte | Só o norte da bússola | Norte magnético e geográfico (declinação) |
| Fecho | Frase final do caderno | Pergunta no formato de vestibular |

## 6. Celular, duração e peso

Tela deitada. Leme em disco arrastável com o polegar, aceleração em controle deslizante; planejar e fixar por toque na
carta. Modo leve: menos ondas e sem névoa volumétrica (que não existe na web). Missão de 8 a 10 min. Peso estimado: 6 a 8
MB (barcos, ilhas e sons). O mais caro dos três jogos em construção e ajuste.

## Riscos e perguntas técnicas

- **Ajuste de vento e corrente:** é o ponto mais difícil de acertar. Precisa de bastante teste para ser legível e justo.
- **Complexidade no 6º ano:** são quatro tempos por trecho. A primeira fase só tem o rio e as 8 direções.
- **Geografia correta:** as regras de navegação vêm da Marinha do Brasil (posição estimada, linhas de posição, uma LDP não
  fixa a posição). As do EM, como declinação magnética, precisam de fonte.
- **Mapa real ou fictício:** ver pergunta abaixo.

## 7. Decisões para o professor

1. Mapa com litoral real (menos preciso) ou arquipélago fictício em coordenadas reais (mais livre, dito como fictício)?
2. Ordem dos jogos: o Navegador fica por último (síntese), ver `plataforma.md`. A fase de mar aberto fica para depois.
3. Quando o briefing chegar, refaço o mapa pedagógico.
