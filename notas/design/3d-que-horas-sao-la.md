# Que horas são lá? · página de design, segunda versão

Matéria: fusos horários, no EM (E9). O 6º ano (6.11) fica para depois. Escrita em 23/12/2026 e refeita no mesmo dia, a pedido do
professor: a teoria precisa estar completa, e o aluno precisa sair sabendo a lógica da matemática.
**Aprovada em 23/12/2026 e programada em `lab3d/web/experiencias/fusos/`. No mesmo dia, o professor reprovou a cena (o Sol estava colado na
Terra), e ela foi refeita. Espera o teste do professor.**

## Em cinco frases

O aluno gira a Terra e vê que o meio-dia não chega junto a todos os lugares. Com esse giro, ele monta uma régua que tem graus de um lado e
horas do outro. A régua resolve o problema dos trens, explica os fusos do Brasil e calcula a chegada de um avião. Cada conta aparece
primeiro na cena, depois na régua e só então em números. No fim, ele descobre por que um país pulou um dia inteiro.

## 1. O que mudou depois da correção

| Na primeira versão | Agora |
|---|---|
| A conta aparecia pronta num recado | O aluno monta a régua e tira a conta dela |
| Uma conta de longitude, no fim | Uma etapa inteira para a lógica, com exemplo, conta com ajuda e conta sozinho |
| Nenhuma retomada | Toda etapa, da 3 em diante, abre com uma conta curta da anterior |
| Regra de "leste soma" dita na tela | O aluno vê quem já passou pelo Sol e só depois nomeia a regra |
| Faltavam meridiano central, hora mundial, meios fusos e horário de verão | Entraram, cada um a partir de um problema |
| Cinco etapas seguidas | Duas partes de três etapas; dá para parar no meio e voltar |

**Correções anteriores que valem aqui:** missão antes da ação e uma instrução por tela (Um mapa para o Hu); o problema antes da
ferramenta e cada personagem apresentado (Projete o globo); ação antes da pergunta, prova visível e câmera livre (O Sol no céu);
arrastar ou digitar todo número; frase que passa de vermelho a amarelo e verde; alternativas erradas no nível de prova.

## 2. A matemática

### A régua das horas

No início da etapa 2, a linha do Equador se solta do globo e vira uma régua. Em cima, graus; embaixo, horas. Ela tem três
funções: mostra que as duas medidas crescem juntas, guarda o que o aluno já descobriu e serve de conferência. Fica no pé da tela até o fim.

### As três perguntas de toda conta de fuso

1. **Quantos graus há entre os dois lugares?** Conte o caminho na régua.
2. **Quantas horas são?** Cada 15° é uma hora.
3. **É mais tarde ou mais cedo lá?** A leste, mais tarde. A oeste, mais cedo.

Na viagem entra uma quarta: **quanto tempo passou?**

### Como cada conta é ensinada

1. **Ver:** a cena mostra o que acontece, sem número.
2. **Montar:** o aluno marca os valores na régua.
3. **Escrever:** a conta aparece ao lado, uma linha por vez, com as cores da régua.
4. **Completar:** outra conta, com lacunas.
5. **Fazer sozinho:** números novos, sem ajuda à vista.

Quem erra não recebe só "não". A tela diz qual das três perguntas falhou e volta a essa parte da régua. O botão "Me ajude" abre a ajuda
em três toques: a cena, a régua, a conta começada.

## 3. Mapa pedagógico

| Conceito | O que o aluno faz | Erro tentador | Como a tela mostra |
|---|---|---|---|
| Rotação de oeste para leste | Gira a Terra e segue o meio-dia | Girar ao contrário | O Sol nasce no oeste |
| 15° por hora, 1° a cada 4 minutos | Divide a volta na régua | Dividir 360 por 12 | O relógio dá só meia volta |
| Distância em graus | Caminha na régua de um lugar ao outro | Subtrair quando Greenwich está no meio | O caminho fica com um buraco |
| Hora a leste e a oeste | Compara as sombras de duas cidades | Somar para oeste | A sombra não combina com o relógio |
| Hora solar e hora do fuso | Muda o relógio de uma cidade para o da faixa | Achar que o Sol segue o relógio | O Sol fora do ponto mais alto ao meio-dia |
| Meridiano central | Centra a faixa no meridiano | Começar a faixa no meridiano | Londres ficaria com duas horas |
| Fuso legal | Desloca o limite até a divisa | Seguir a linha reta | Um estado com duas horas |
| Horário de verão | Adianta o relógio de um país | Achar que o fuso mudou de lugar | A faixa fica parada; só o relógio anda |
| Voo | Marca a chegada nos dois relógios | Somar só a duração | O relógio de quem espera |
| Mudança de data | Segue a meia-noite e cruza a linha da data | Mudar só a hora | Duas ilhas vizinhas em dias diferentes |

## 4. Redação das telas

A alternativa certa vem primeiro aqui; na tela, a ordem é embaralhada. As longitudes já aparecem escritas: 35° O, 68° O.

## Parte 1 · A lógica da hora

### Etapa 1 · O meio-dia anda

*Missão:* descubra por que, na mesma hora, os relógios do mundo marcam horas diferentes.

1. **Ação:** Gire a Terra até o Sol ficar no ponto mais alto em Recife.
   *Cena:* a câmera começa 62° a oeste do meio-dia e chega a 45° quando a cidade chega à linha, para o Nordeste e a noite aparecerem juntos. O
   contorno do Brasil e, mais grosso, o do Nordeste ficam visíveis até no escuro. Recife começa na noite, com as cidades acesas, amanhece e chega à linha amarela. Um alvo
   vermelho marca a cidade e o meridiano dela.
   *Recado:* Recife saiu da noite, viu o Sol nascer e chegou ao meio-dia. Meio-dia solar é o momento em que o Sol está mais alto no céu.
2. **Ação:** Continue girando até o meio-dia chegar a Rio Branco.
   *Recado:* A luz veio sempre do mesmo lado: o Sol ficou parado. Quem girou foi a Terra, de oeste para leste.
3. **Ação:** Compare a sombra do Hu nas duas cidades, vistas do chão no mesmo instante.
   *Recado:* Em Rio Branco é meio-dia: o Sol está quase em cima, e a sombra quase some. Em Recife o Sol já desceu para o oeste, e a sombra
   cresceu para o leste: é de tarde.
4. **Pergunta:** É meio-dia em Rio Branco. Por que em Recife já é de tarde?
   - Recife fica a leste e passou diante do Sol antes. → Isso. A leste é sempre mais tarde.
   - Recife fica a leste, e o Sol ainda vai chegar lá. → Não. Você girou a Terra: Recife passou primeiro.
   - Recife fica mais perto do Equador, e lá o Sol anda mais depressa. → Não. As duas ficam quase à mesma distância do Equador. O que
     muda a hora é estar a leste ou a oeste.

### Etapa 2 · A régua das horas

*Missão:* monte uma régua que transforma graus em horas.

1. **Ação:** Gire a Terra uma volta inteira. O relógio conta.
   *Recado:* Uma volta tem 360° e leva 24 horas. A linha do Equador vira a sua régua.
2. **Ação:** Marque na régua: meia volta. Quantos graus? Quantas horas?
   *Recado:* 180° e 12 horas. Dividiu os graus por 2, dividiu as horas por 2.
3. **Ação:** Continue: um quarto de volta.
   *Recado:* 90° e 6 horas.
4. **Ação:** Agora ache quantos graus a Terra gira em 1 hora.
   *Recado:* 90° em 6 horas. Dividindo os dois por 6, dá 15° em 1 hora. É o mesmo que 360 ÷ 24.
5. **Pergunta:** Por que se divide 360 por 24?
   - Para repartir a volta inteira pelas 24 horas que ela leva. → Isso. Cada hora fica com 15°.
   - Para descobrir quantas horas a Terra leva em cada grau. → Não. Essa conta seria 24 ÷ 360. Aqui queremos os graus de uma hora.
   - Porque o globo tem 24 meridianos desenhados. → Não. O desenho muda de um globo para outro. O giro é sempre o mesmo.
6. **Ação:** Aproxime a régua. Uma hora tem 60 minutos e ocupa 15°. Quantos minutos cabem em 1°?
   *Recado:* 60 ÷ 15 = 4 minutos.
7. **Exemplo, linha por linha:** São 12h a 30° O. Que horas são a 75° O, pelo Sol?
   *Quantos graus?* De 30 até 75 são 45°. *Quantas horas?* 45 ÷ 15 = 3. *Mais tarde ou mais cedo?* Fica a oeste: mais cedo. 12 − 3 = 9h.
8. **Conta com lacunas:** São 9h a 60° O. Que horas são a 75° L?
   *Na régua:* o caminho vai de 60° O até Greenwich, que é 0°, e continua mais 75°.
   *Quantos graus?* 60 + 75 = 135°. *Quantas horas?* 135 ÷ 15 = 9. *Lado?* Leste: mais tarde. 9 + 9 = 18h.
   *Erros previstos:* 10h (75 − 60, sem passar por Greenwich); 0h (foi para oeste).
9. **Pergunta:** Quando se somam as duas longitudes?
   - Quando Greenwich fica no meio do caminho. → Isso. Você anda até 0° e continua do outro lado.
   - Quando o segundo lugar fica a leste do primeiro. → Não. De 75° O para 30° O também se vai para leste, e a distância é 45°.
   - Quando os dois lugares ficam a oeste. → Não. Aí um pedaço do caminho se repete, e é preciso subtrair.
10. **Conta sozinho:** Volte a Recife (35° O) e Rio Branco (68° O). Quanto tempo o meio-dia levou de uma à outra?
    *Recado:* 33° são duas vezes 15°, mais 3°. Duas horas, mais 3 × 4 minutos: 2h12. Confira girando o globo.
    *Erros previstos:* 2h20 (33 ÷ 15 = 2,2, lido como 2h20); 2h03 (um minuto por grau); 6h52 (somou as longitudes).

### Etapa 3 · Um relógio para cada faixa

*Missão:* a hora do Sol funcionava bem até surgirem os trens. Descubra o problema e conserte.

1. **Retomada:** Rio de Janeiro, 43° O, e São Paulo, 47° O. Quantos minutos de diferença há pelo Sol?
   *Recado:* 4° × 4 minutos = 16 minutos.
2. **Ação:** O trem sai do Rio às 8h e viaja 12 horas. Marque a chegada no relógio do Rio e no de São Paulo.
   *Recado:* 20h no Rio e 19h44 em São Paulo. O trem não atrasou: cada cidade usava o próprio Sol.
3. **Ação:** Ponha 20 cidades na linha do trem. Tente escrever um horário só para todas.
   *Recado:* Não dá: são 20 meios-dias. As ferrovias precisavam de uma hora combinada.
4. **Ação:** Pinte uma faixa em que todos usem a mesma hora. Alargue até ela valer 1 hora na régua.
   *Recado:* 15°. Sandford Fleming, engenheiro de ferrovias no Canadá, defendeu essa ideia a partir de 1876: 24 faixas de uma hora.
5. **Ação:** Escolha de onde contar: Greenwich, Paris ou Rio de Janeiro.
   *Recado:* A conta funciona com qualquer um. Em 1884, representantes de 25 países votaram numa reunião em Washington, e 22 escolheram
   Greenwich, em Londres. O Brasil e a França não votaram nem a favor nem contra.
6. **Ação:** Encaixe a primeira faixa em Greenwich, de modo que Londres inteira fique com uma hora só.
   *Recado:* O meridiano fica no meio da faixa: 7,5° para cada lado. Ele é o meridiano central do fuso.
7. **Ação:** Repita a faixa em volta da Terra e numere: +1, +2 para leste; −1, −2 para oeste.
   *Recado:* A hora da faixa zero é a hora mundial, chamada UTC. Nas provas, ela também aparece como GMT. O −3 quer dizer 3 horas a menos.
8. **Conta:** Porto Alegre fica a 51° O. Em que fuso ela cai?
   *Recado:* O meridiano central mais perto é 45° O, e 45 ÷ 15 = 3. O fuso é −3 e vai de 37,5° O a 52,5° O.
   *Erros previstos:* −4 (contou de 60° O, a 9°, e não de 45° O, a 6°); +3 (trocou o lado).
9. **Pergunta:** O que mudou quando as cidades passaram a usar o fuso?
   - Cidades da mesma faixa ganharam a mesma hora, mesmo com o Sol em posições um pouco diferentes. → Isso. O relógio ficou prático e
     deixou de seguir o Sol de cada rua.
   - O meio-dia solar passou a acontecer junto na faixa toda. → Não. O Sol continua passando de leste para oeste. Só o relógio foi
     combinado.
   - Cada cidade passou a usar a hora de Greenwich. → Não. Greenwich é o zero da contagem. Cada faixa soma ou subtrai a partir dele.

*Fim da parte 1.* A tela guarda a régua pronta e as três perguntas.

## Parte 2 · A hora dos mapas e das viagens

### Etapa 4 · A linha que faz curva

*Missão:* ponha os fusos sobre o Brasil e descubra por que os limites do mapa são tortos.

1. **Retomada:** São 15h na faixa −3. Que horas são na faixa −5?
   *Recado:* Duas faixas a oeste: 13h.
2. **Ação:** Solte as faixas retas sobre o Brasil e toque num estado cortado por uma linha.
   *Recado:* O limite de 52,5° O corta o Rio Grande do Sul. Porto Alegre e Uruguaiana teriam horas diferentes.
3. **Ação:** Puxe o limite até o estado inteiro ficar com uma hora.
   *Recado:* A faixa reta é o fuso teórico. A que segue as divisas é o fuso legal, decidido por lei.
4. **Ação:** Toque nos quatro fusos legais do Brasil.
   *Recado:* −2, ilhas do Atlântico, como Fernando de Noronha. −3, hora de Brasília. −4, parte do Norte e do Centro-Oeste. −5, Acre e
   sudoeste do Amazonas.
5. **Conta:** Uruguaiana fica a 57° O e usa a hora do meridiano de 45° O. A que horas, pelo relógio, o Sol chega ao ponto mais alto?
   *Recado:* 57 − 45 = 12°. 12 × 4 = 48 minutos. Ela fica a oeste, e o Sol chega depois: 12h48.
   *Erros previstos:* 11h12 (foi para o lado errado); 12h12 (um minuto por grau).
6. **Ação:** Compare com a China, que usa uma hora só. Marque o meio-dia solar em Kashgar, a 76° L, pelo relógio do meridiano de 120° L.
   *Recado:* 44° × 4 = 176 minutos, ou 2h56. O Sol chega ao ponto mais alto perto das 15h.
7. **Ação:** Veja a Índia. O meridiano dela é 82,5° L. Que fuso dá?
   *Recado:* 82,5 ÷ 15 = 5,5. São cinco horas e meia: +5h30. Alguns países usam meia hora.
8. **Ação:** Ligue o horário de verão num país da faixa zero.
   *Recado:* O relógio anda 1 hora para a frente nos meses de verão, para usar melhor a luz do fim da tarde. A faixa não sai do lugar. O
   Brasil deixou de usar em 2019.
9. **Pergunta:** Recife fica a 35° O, na faixa teórica −2, mas usa −3. O que isso mostra?
   - O governo pode juntar lugares de faixas vizinhas na mesma hora. → Isso. A longitude dá a base, e a lei decide o limite.
   - A conta de 15° por hora não vale perto do Equador. → Não. A Terra inteira gira junta: são 15° por hora em qualquer latitude.
   - Recife usa horário de verão o ano inteiro. → Não. No horário de verão o relógio se adianta. Aqui, ele está atrasado em relação à
     faixa teórica.

### Etapa 5 · A que horas o avião chega?

*Missão:* você vai buscar uma pessoa no aeroporto. O bilhete mostra a hora da saída, e você precisa achar a da chegada.

1. **Retomada:** São Paulo usa −3 e Lisboa, 0. São 22h em São Paulo. Que horas são em Lisboa?
   *Recado:* 1h do dia seguinte. Na régua, a conta passou da meia-noite: 22 + 3 = 25, e 25 − 24 = 1.
2. **Ação:** O avião sai de São Paulo às 22h e voa 10 horas. Leve-o até Lisboa e veja os dois relógios andarem juntos.
   *Recado:* Quando o avião pousa, passaram 10 horas nos dois relógios.
3. **Conta com lacunas:** *Quanto tempo passou?* 22 + 10 = 32, e 32 − 24 = 8h do dia seguinte, em São Paulo. *Que horas são lá?*
   8 + 3 = 11h em Lisboa.
   *Erros previstos:* 8h (esqueceu o fuso); 5h (subtraiu para leste); 11h do mesmo dia (esqueceu a meia-noite).
4. **Ação:** Faça a conta na outra ordem: primeiro o fuso, depois o voo.
   *Recado:* 1h mais 10 horas dão 11h. As duas ordens chegam ao mesmo resultado. Use uma para conferir a outra.
5. **Conta sozinho:** Na volta, ele sai de Lisboa às 12h e voa 10 horas. Que horas são em São Paulo na chegada?
   *Recado:* 12 + 10 = 22h em Lisboa. 22 − 3 = 19h em São Paulo.
6. **Pergunta:** Pelos relógios, a ida parece durar 13 horas e a volta, 7. Por quê?
   - Na ida o fuso soma 3 horas; na volta, tira 3. → Isso. 10 + 3 = 13 e 10 − 3 = 7. Os dois voos duraram 10 horas.
   - Na ida o avião voa contra o giro da Terra. → Não. Para Lisboa ele vai para leste, o mesmo sentido do giro. A diferença vem dos
     relógios.
   - Na volta o avião acompanha o Sol e ganha tempo de voo. → Não. O tempo de voo foi o mesmo. Só a hora do lugar mudou.
7. **Conta ao contrário:** Um voo sai de Manaus (−4) às 14h e chega a Brasília (−3) às 18h. Quanto durou?
   *Recado:* Ponha os dois horários no mesmo relógio. 18h em Brasília são 17h em Manaus. De 14h a 17h são 3 horas.
   *Erros previstos:* 4 horas (não trocou de relógio); 5 horas (somou o fuso).
8. **Conta ao contrário:** Você está num barco. O Sol chega ao ponto mais alto, e um relógio com a hora de Greenwich marca 15h. Qual é a
   sua longitude?
   *Recado:* A diferença é de 3 horas. 3 × 15 = 45°. Em Greenwich é mais tarde, então você está a oeste: 45° O. John Harrison, relojoeiro
   inglês do século XVIII, fez um relógio que funcionava no balanço do mar, e os navios passaram a achar a longitude assim.
   *Erros previstos:* 45° L (trocou o lado); 225° (multiplicou 15 por 15).

### Etapa 6 · O dia que sumiu

*Missão:* em Samoa, um país de ilhas no Pacífico, a sexta-feira 30 de dezembro de 2011 não existiu. Descubra como.

1. **Retomada:** São 22h de segunda em Brasília (−3). Que dia e que hora são em Tóquio (+9)?
   *Recado:* 12 horas a mais: 34 − 24 = 10h de terça.
2. **Ação:** Siga a meia-noite. Gire a Terra e pinte onde já é terça.
   *Recado:* A meia-noite traz o dia novo. Mas onde esse dia começou?
3. **Ação:** Saia de Greenwich para leste somando horas. Depois, saia para oeste subtraindo. Pare onde os caminhos se encontram.
   *Recado:* Nos 180°, um lado marca +12 e o outro, −12. A hora é igual, com 24 horas de diferença: um dia inteiro.
4. **Ação:** Atravesse a linha para oeste e acerte o calendário. Depois, volte.
   *Recado:* Para oeste, o calendário avança um dia. Para leste, volta um dia. É a linha internacional da data.
5. **Pergunta:** Para leste o relógio se adianta. Por que, ao cruzar a linha para leste, o calendário volta um dia?
   - Para descontar as 24 horas somadas numa volta completa. → Isso. Sem a linha, quem desse a volta chegaria com um dia a mais.
   - Porque o Sol passa a nascer mais tarde nos lugares a leste. → Não. A leste ele nasce sempre antes. O dia volta por acordo, para fechar
     a conta da volta.
   - Porque a meia-noite sempre acontece em cima da linha. → Não. A meia-noite passa pela Terra toda. A linha fica parada.
6. **Ação:** Samoa fazia mais negócios com a Austrália e a Nova Zelândia. Passe Samoa para o outro lado da linha.
   *Recado:* De −11 para +13 são 24 horas. O calendário foi de quinta, 29, para sábado, 31.
7. **Pergunta:** Por que a linha da data faz curvas?
   - Para um país não ficar com dois dias ao mesmo tempo. → Isso. É o motivo do limite no Rio Grande do Sul.
   - Porque o meridiano de 180° muda de lugar conforme a estação. → Não. O meridiano é fixo. Quem se desvia é a linha.
   - Porque ela marca onde o Sol nasce primeiro. → Não. O nascer do Sol passa por todos os lugares. A linha é um acordo.

**Frase final:** "A Terra gira 15° por hora: a leste é mais tarde, a oeste é mais cedo, e cada governo decide os limites do seu fuso."

### Treino para a prova (opcional, no fim)

Contas com números novos a cada vez, nos cinco tipos que aparecem em prova: hora por longitude, hora por fuso, chegada de voo,
duração de voo e longitude pela hora. O aluno escolhe o tipo. No erro, a tela aponta qual das três perguntas falhou. O treino não entra na
nota da atividade, e os códigos de erro vão para o caderno.

## 5. Conferência das contas

Todas as contas desta página foram refeitas por programa em 23/12/2026. As longitudes na tela são arredondadas para o grau inteiro.
O meio-dia solar varia até 16 minutos ao longo do ano; a atividade usa a média e diz isso no recado de Uruguaiana.

| Dado | Fonte |
|---|---|
| Fusos do Brasil | Decreto 2.784/1913, alterado pela Lei 12.876/2013 |
| Fim do horário de verão | Decreto 9.772/2019 |
| Votação de 1884: 22 a favor, 1 contra, 2 abstenções | atas da Conferência Internacional do Meridiano (Projeto Gutenberg, 17759) |
| Fleming, Harrison e Samoa | conferir em fonte de referência ao programar |
| Longitudes das cidades | conferir no IBGE e no Natural Earth ao programar |

## 6. Aula, cena e tempo

- **Antes desta atividade:** longitude e meridiano (Chamado no mar) e meio-dia solar (O Sol no céu). O texto da aula de fusos ainda não chegou do
  caderno e precisa ser comparado com esta página.
- **BNCC (só para o professor):** EM13CHS106.
- **Cena:** o globo do lab, com a noite do outro lado. O Sol não é desenhado, porque fica a 11 700 diâmetros da Terra: um aviso diz de que lado
  vem a luz. As sombras aparecem em duas vistas do chão, com o Hu em tamanho de gente (1,20 m) e o Sol na altura calculada.
  O aluno não vê o ângulo: uma seta amarela mostra a luz chegando à cabeça do Hu, e o tracejado segue até a ponta da sombra. Trem e avião são símbolos de mapa. A luz de Portugal é a de julho, e a de Samoa, a de 30 de dezembro.
- **Tempo:** cerca de 20 minutos por parte, estimados.
- **Celular:** um dedo gira a Terra; a régua ocupa a largura da tela; todo número se arrasta ou se digita.

## 7. Decisões para o professor

1. Duas partes de três etapas, que podem ficar em aulas diferentes.
2. O treino opcional no fim.
