# Ponte com o caderno

Uma ficha por atividade de Geografia. A sessão do caderno lê este arquivo antes de cada matéria, para usar as mesmas palavras da
atividade e não contar antes o que o aluno vai descobrir. Só a sessão das atividades escreve aqui.

Regra: a ficha muda no mesmo commit em que mudar uma pergunta, um termo, um número ou um endereço.

Duração marcada como estimada vale até alguém medir com um aluno.

| Atividade | Ferramenta | Ficha |
|---|---|---|
| O Sol no céu | 3D | pronta |
| Faça chover | 3D | pronta |
| Zoom de escalas | 3D | pronta |
| Anatomia da Terra | 3D | pronta |
| Projete o globo | 3D | pronta |
| Que horas são lá? | 3D | em revisão |
| Elementos da paisagem | 3D | pronta |
| Chamado no mar | 3D | pronta |
| Um mapa para o Hu | 3D | pronta |
| Natural ou cultural | Luanti | pronta |
| Os planos da paisagem | Luanti | pronta |
| Linha do tempo do vale | Luanti | pronta |
| Onde fundar a vila? | Luanti | pronta |
| O terreno vira bairro | Luanti | pronta |
| Ache o norte no vale | Luanti | pronta |
| Subir sobre o vale | Luanti | pronta |
| Cem metros a pé | Luanti | pronta |
| Investigue o alagamento | Luanti | pronta |

## O Sol no céu

- **Chave e lab:** 6.6 / E8 · `sol`
- **Série e matéria do caderno:** 6º ano, Orientação no espaço geográfico; EM, Orientação e localização
- **Ferramenta:** 3D no navegador
- **Situação:** aprovada pelo professor em 22/12/2026. Os ajustes pedidos depois, no mesmo dia, estão em teste. Não publicada.
- **Versão e última mudança:** 23/12/2026. Frase final própria do EM e "Hora" no 6º ano, a pedido do caderno. Antes, em 22/12/2026: A hora também se digita. A câmera gira na etapa dos braços. O aluno troca o mês e vê
  onde o Sol nasce antes de responder. A Terra vista do espaço mostra o motivo. O pé da janela se retrai. A sombra do Hu sai dos pés dele.
  Alternativas erradas refeitas no nível de prova.
- **Endereço por série**, a partir de `lab3d/web/experiencias/`: 6º ano, `sol/index.html?etapa=sol`; EM,
  `sol/index.html?etapa=sol-m`. Link público: não tem. O código está na `main`, mas ainda não
  foi para o site.
- **Duração (estimada, ainda sem medir com um aluno):** 6º ano, cerca de 12 minutos; EM, cerca de 17. Conta de 35 a 40 segundos por
  cartão: 21 no 6º ano e 27 no EM.

### O que a aula precisa ensinar antes

Palavras da tela, nas duas séries: Sol, leste, oeste, norte, sul, nascente, poente, horizonte, meio-dia, sombra, "a Terra gira em
torno do próprio eixo", eixo da Terra, metade norte e metade sul, verão e inverno. A janela mostra o rótulo "Hora" no 6º ano e "Hora solar" no EM.

Só no EM: rotação, translação, movimento aparente, latitude, Equador, Trópico de Capricórnio, equinócio, solstício, Sol a pino,
altura do Sol em graus, hemisfério.

A aula não deve contar antes: que o ponto do nascer muda ao longo do ano; de que lado o Sol fica ao meio-dia em Porto Alegre; para
onde a sombra aponta nessa hora; no EM, que em Manaus o Sol pode ficar do lado sul.

Termos com janela de explicação na atividade:
<!-- sol:termos -->
- **Nascente** (6º ano e EM): O lado do horizonte onde o Sol nasce. É o lado leste.
- **Poente** (6º ano e EM): O lado do horizonte onde o Sol se põe. É o lado oeste.
- **Solstício** (só EM): Dia em que o Sol nasce mais longe do ponto leste. Acontece em junho e em dezembro. No hemisfério sul, o de junho tem o dia mais curto do ano, e o de dezembro, o mais longo.
- **Equinócio** (só EM): Dia em que o Sol nasce exatamente no leste, e o dia e a noite duram cerca de 12 horas. Acontece em março e em setembro.
- **Sol a pino** (só EM): O Sol bem em cima da cabeça. Um poste em pé fica sem sombra. Só acontece entre os trópicos.
- **Trópico de Capricórnio** (só EM): Linha a 23° de latitude sul. No solstício de dezembro, o Sol fica a pino nela. Passa pela cidade de São Paulo.
<!-- /sol:termos -->

### Etapas

1. **O Sol passa pelo céu.** O aluno arrasta o Sol ou toca em "Ver o dia passar". A tela mostra o dia visto da orla do Guaíba e, no
   fim, a Terra vista do espaço. Ele descobre que o Sol nasce do lado do Centro (leste), se põe no Guaíba (oeste) e que quem gira é
   a Terra.
2. **Meio-dia.** Ele olha a cena de cima e muda a hora. A tela mostra um ponto laranja no chão, embaixo do Sol, a linha vermelha por
   onde esse ponto passou e a sombra da chaminé. Ele descobre que o Sol fica do lado norte, que a sombra aponta para o sul e que ela
   é a mais curta do dia. No EM, calcula a altura do Sol.
3. **Ache o norte com os braços.** Ele gira a câmera para achar o Sol e escolhe para onde o Hu aponta o braço direito. A tela mostra
   o Hu virando, com as letras N, S, L e O no chão. Ele descobre que, com o braço direito no leste, o norte fica à frente.
4. **O ano todo.** Ele troca o mês e vê de onde o Sol sai. A tela mostra uma linha por mês: amarela em março, azul em junho, roxa em
   dezembro. Depois mostra a Terra do espaço, com o eixo inclinado. Ele descobre que o ponto do nascer muda e por quê.
5. **Porto Alegre e Manaus (só EM).** Ele compara as duas cidades no solstício de dezembro. A tela mostra o caminho do Sol em Manaus.
   Ele descobre que lá o Sol fica do lado sul nesse dia e calcula a altura dele.

### Perguntas

Copiadas de `lab3d/web/experiencias/sol/etapas.js` por `node lab3d/ferramentas/ficha.mjs`. Depois de um erro, o aluno tenta de
novo.
<!-- sol:totais -->
6º ano: 15 perguntas. EM: 21 perguntas.
<!-- /sol:totais -->
<!-- sol:perguntas -->
#### Etapa 1 · O Sol passa pelo céu

Abertura: Você está na orla do Guaíba, perto da Usina do Gasômetro.

6º ano e EM · **Veja o dia inteiro.** *(ação; não conta como pergunta)*

- Recado na tela: Toque em "Ver o dia passar" ou arraste o Sol, do nascer ao pôr.
- Quando faz: Pronto. Você viu o Sol nascer e se pôr.

6º ano e EM · **De que lado o Sol nasce?**

- **[certa]** Do lado do Centro<br>Tela: Isso. O Centro fica a leste. O lado onde o Sol nasce se chama nascente.
- [errada] Do lado do Guaíba · `nasce-no-poente`<br>Tela: Não. O Sol nasceu atrás dos prédios. No Guaíba ele se põe.
- [errada] Atrás da Usina · `nasce-no-norte`<br>Tela: Não. O Sol passa por cima da Usina no fim da manhã. Ele nasceu atrás dos prédios.
- Ordem embaralhada na tela.

6º ano e EM · **De que lado ele se põe?**

- **[certa]** Do lado do Guaíba<br>Tela: Isso. O Guaíba fica a oeste. O lado onde o Sol se põe se chama poente.
- [errada] Do lado do Centro · `poe-no-nascente`<br>Tela: Não. No Centro ele nasceu. Agora ele desceu do outro lado.
- [errada] Atrás da Usina · `poe-no-norte`<br>Tela: Não. A Usina fica ao norte. O Sol desceu sobre a água.
- Ordem embaralhada na tela.

Só 6º ano · **O Sol gira em volta da Terra?**

- Recado na tela: Esta é a Terra vista do espaço. Siga o ponto branco, que é Porto Alegre.
- **[certa]** Não. A Terra gira, e o Sol parece andar<br>Tela: Isso. A Terra gira em torno do próprio eixo e completa uma volta por dia.
- [errada] Sim. Ele dá uma volta por dia · `geocentrismo`<br>Tela: Não. Parece que sim, porque nós giramos junto com a Terra.
- [errada] Não. A Terra dá uma volta no Sol por dia · `rotacao-translacao`<br>Tela: Não. Essa volta leva um ano.
- Ordem embaralhada na tela.

Só EM · **Por que o Sol parece ir de leste para oeste?**

- Recado na tela: Esta é a Terra vista do espaço. Siga o ponto branco, que é Porto Alegre.
- **[certa]** A Terra gira de oeste para leste<br>Tela: Isso. É a rotação da Terra. O movimento do Sol no céu é aparente.
- [errada] O Sol dá uma volta na Terra por dia · `geocentrismo`<br>Tela: Não. Quem gira é a Terra. O Sol só parece andar.
- [errada] A Terra dá uma volta no Sol por dia · `rotacao-translacao`<br>Tela: Não. Essa volta é a translação e leva um ano.
- Ordem embaralhada na tela.

#### Etapa 2 · Meio-dia

Abertura, 6º ano: Meio-dia é a hora em que o Sol está mais alto.

Abertura, EM: Hora solar: meio-dia é quando o Sol está mais alto. No relógio de Porto Alegre, isso ocorre entre 12h10 e 12h40.

6º ano e EM · **Ao meio-dia, de que lado está o Sol?**

- Recado na tela: Dica: toque em "Ver de cima". O ponto laranja no chão fica embaixo do Sol e deixa uma linha vermelha por onde passa.
- **[certa]** Do lado norte<br>Tela: Isso. Em Porto Alegre, ao meio-dia, o Sol fica do lado norte.
- [errada] Do lado sul · `meiodia-sul`<br>Tela: Não. O ponto embaixo do Sol está do lado da letra N.
- [errada] Bem em cima da cabeça · `a-pino`<br>Tela: Não. A linha vermelha no chão não passa por você: ela fica do lado norte. Em Porto Alegre, o Sol nunca chega bem em cima da cabeça.
- Ordem embaralhada na tela.

6º ano e EM · **Para onde aponta a sombra da chaminé?**

- Recado na tela: É meio-dia. O Sol está do lado norte.
- **[certa]** Para o sul<br>Tela: Isso. A sombra fica do lado oposto ao Sol.
- [errada] Para o norte · `sombra-para-o-sol`<br>Tela: Não. O norte é o lado do Sol. A sombra fica do lado oposto.
- [errada] Para o oeste · `sombra-oeste`<br>Tela: Não. Ela aponta para o oeste de manhã, quando o Sol está a leste.
- Ordem embaralhada na tela.

6º ano e EM · **Quando a sombra é mais curta?**

- Recado na tela: Mude a hora e olhe a sombra da chaminé.
- **[certa]** Ao meio-dia<br>Tela: Isso. Sol mais alto, sombra mais curta.
- [errada] De manhã cedo · `sombra-curta`<br>Tela: Não. Com o Sol baixo, a sombra fica comprida.
- [errada] Às três da tarde, a hora mais quente · `sombra-calor`<br>Tela: Não. Às três, o Sol já está mais baixo do que ao meio-dia.
- Ordem embaralhada na tela.

Só EM · **Qual é a altura do Sol nesse meio-dia?**

- Recado na tela: É o equinócio de março: o Sol fica a pino no Equador. Regra: altura = 90° − latitude. Porto Alegre está a 30° de latitude sul.
- [errada] 30° · `altura-latitude`<br>Tela: Não. 30° é a latitude. Falta fazer 90° − 30°.
- **[certa]** 60°<br>Tela: Isso. 90° − 30° = 60°.
- [errada] 90° · `a-pino`<br>Tela: Não. 90° é o Sol a pino. Nesse dia, isso só acontece no Equador.
- Ordem fixa na tela.

#### Etapa 3 · Ache o norte com os braços

Abertura: O Hu quer achar o norte. Ele só sabe onde o Sol nasce e onde se põe.

6º ano e EM · **Ache o Sol.** *(ação; não conta como pergunta)*

- Recado na tela: Arraste a cena para olhar em volta do Hu. O Sol acabou de nascer.
- Quando faz: Achou. O Sol está do lado da letra L, o leste.

6º ano e EM · **O Hu quer ficar de frente para o norte. Para onde ele aponta o braço direito?**

- Recado na tela: Olhe as letras no chão. Marque uma opção, e o Hu faz o movimento.
- **[certa]** Para onde o Sol nasce<br>Tela: Isso. Braço direito no nascente, o leste, e ele fica de frente para a letra N.
- [errada] Para onde o Sol se põe · `braco-trocado`<br>Tela: Não. Assim ele fica de frente para a letra S, o sul.
- [errada] Para a Usina · `braco-usina`<br>Tela: Não. Assim ele não fica de frente para a letra N. Olhe para onde ele virou.
- Ordem embaralhada na tela.

6º ano e EM · **Agora sem as letras. Braço direito no leste: o que fica atrás do Hu?**

- **[certa]** O sul<br>Tela: Isso. Norte à frente e sul atrás.
- [errada] O norte · `frente-sul`<br>Tela: Não. O norte fica à frente dele.
- [errada] O oeste · `frente-oeste`<br>Tela: Não. O oeste é onde o Sol se põe: do lado do braço esquerdo.
- Ordem embaralhada na tela.

Só 6º ano · **O que o braço esquerdo aponta?**

- **[certa]** O oeste<br>Tela: Isso. O oeste é o poente, onde o Sol se põe.
- [errada] O leste · `esquerda-leste`<br>Tela: Não. O leste está no braço direito.
- [errada] O sul · `esquerda-sul`<br>Tela: Não. O sul fica atrás dele.
- Ordem embaralhada na tela.

Só EM · **Uma pessoa vê o Sol se pôr à sua esquerda. Para onde ela olha?**

- **[certa]** Para o norte<br>Tela: Isso. Oeste à esquerda, norte à frente.
- [errada] Para o sul · `esquerda-sul`<br>Tela: Não. Olhando para o sul, o oeste fica à direita.
- [errada] Para o oeste · `esquerda-oeste`<br>Tela: Não. Olhando para o oeste, o Sol estaria à frente.
- Ordem embaralhada na tela.

#### Etapa 4 · O ano todo

Abertura, 6º ano: Você viu um dia de março. Agora veja outros meses.

Abertura, EM: Março tem equinócio. Junho e dezembro têm solstício.

6º ano e EM · **Em março, o Sol nasce bem no leste.** *(só leitura)*

- Recado na tela: Veja: a linha amarela começa na letra L.

6º ano e EM · **Vá para junho.** *(ação; não conta como pergunta)*

- Recado na tela: Toque no botão Junho. Depois arraste o Sol, ou toque em "Ver o dia passar", e olhe de onde ele sai.
- Quando faz: Pronto. A linha azul é o caminho de junho. A amarela é a de março.

Só 6º ano · **Em junho, onde o Sol nasce?**

- Recado na tela: Olhe onde a linha azul começa.
- **[certa]** Entre o leste e o norte<br>Tela: Isso. Em junho o Sol nasce mais para o norte.
- [errada] Bem no leste, como em março · `mesmo-ponto`<br>Tela: Não. A linha amarela começa na letra L. A azul começa em outro ponto.
- [errada] Entre o leste e o sul · `estacao-invertida`<br>Tela: Não. Olhe as letras: a linha azul começa entre o L e o N.
- Ordem embaralhada na tela.

Só EM · **No solstício de junho, onde o Sol nasce?**

- Recado na tela: Olhe onde a linha azul começa.
- **[certa]** Entre o leste e o norte<br>Tela: Isso. Em junho o Sol nasce mais para o norte.
- [errada] Bem no leste, como em março · `mesmo-ponto`<br>Tela: Não. A linha amarela começa na letra L. A azul começa em outro ponto.
- [errada] Entre o leste e o sul · `estacao-invertida`<br>Tela: Não. Olhe as letras: a linha azul começa entre o L e o N.
- Ordem embaralhada na tela.

6º ano e EM · **Vá para dezembro.** *(ação; não conta como pergunta)*

- Recado na tela: Toque no botão Dezembro. Depois arraste o Sol, ou toque em "Ver o dia passar", e olhe de onde ele sai.
- Quando faz: Pronto. A linha roxa é o caminho de dezembro. A amarela é a de março.

Só 6º ano · **Em dezembro, onde o Sol nasce?**

- Recado na tela: Olhe onde a linha roxa começa.
- **[certa]** Entre o leste e o sul<br>Tela: Isso. Em dezembro o Sol nasce mais para o sul.
- [errada] Bem no leste, como em março · `mesmo-ponto`<br>Tela: Não. A linha amarela começa na letra L. A roxa começa em outro ponto.
- [errada] Entre o leste e o norte · `estacao-invertida`<br>Tela: Não. Essa é a linha azul, de junho. A roxa começa entre o L e o S.
- Ordem embaralhada na tela.

Só EM · **No solstício de dezembro, onde o Sol nasce?**

- Recado na tela: Olhe onde a linha roxa começa.
- **[certa]** Entre o leste e o sul<br>Tela: Isso. Em dezembro o Sol nasce mais para o sul.
- [errada] Bem no leste, como em março · `mesmo-ponto`<br>Tela: Não. A linha amarela começa na letra L. A roxa começa em outro ponto.
- [errada] Entre o leste e o norte · `estacao-invertida`<br>Tela: Não. Essa é a linha azul, de junho. A roxa começa entre o L e o S.
- Ordem embaralhada na tela.

6º ano e EM · **Por que o ponto do nascer muda?** *(ação; não conta como pergunta)*

- Recado na tela: Agora você vê a Terra e o Sol do espaço. Toque em Junho e em Dezembro. Olhe a linha vermelha, que é o eixo da Terra.
- Quando faz: Viu? O eixo é inclinado e aponta sempre para o mesmo lado. Quem muda de lugar é a Terra.

6º ano e EM · **Em junho, que metade da Terra está mais virada para o Sol?**

- **[certa]** A metade norte<br>Tela: Isso. O Sol fica sobre a metade norte. Nós, no sul, vemos o Sol mais para o norte.
- [errada] A metade sul · `estacao-invertida`<br>Tela: Não. Olhe a letra que está mais perto do Sol: é a ponta norte do eixo.
- [errada] As duas, por igual · `eixo-reto`<br>Tela: Não. Isso acontece em março. Em junho, a ponta norte do eixo fica inclinada para o Sol.
- Ordem embaralhada na tela.

6º ano e EM · **E em dezembro?**

- **[certa]** A metade sul<br>Tela: Isso. O Sol fica sobre a metade sul. Por isso ele nasce mais para o sul.
- [errada] A metade norte · `estacao-invertida`<br>Tela: Não. Agora é a ponta sul do eixo que está inclinada para o Sol.
- [errada] As duas, por igual · `eixo-reto`<br>Tela: Não. Isso acontece em março. Em dezembro, a ponta sul fica inclinada para o Sol.
- Ordem embaralhada na tela.

6º ano e EM · **Em que mês o dia é mais longo em Porto Alegre?**

- Recado na tela: Porto Alegre dá uma volta por dia na linha colorida: amarela é dia, azul é noite. Troque o mês e compare.
- **[certa]** Dezembro<br>Tela: Isso. São cerca de 14 horas de Sol. É verão.
- [errada] Março · `dia-longo`<br>Tela: Não. Em março a linha é metade amarela, metade azul: 12 horas de Sol.
- [errada] Junho · `dia-longo`<br>Tela: Não. Em junho a parte amarela é a menor: cerca de 10 horas de Sol. É inverno.
- Ordem embaralhada na tela.

Só EM · **Por que o caminho do Sol muda durante o ano?**

- **[certa]** O eixo da Terra é inclinado<br>Tela: Isso. Com o eixo inclinado, a translação muda a metade da Terra que recebe mais luz.
- [errada] A Terra fica mais perto do Sol no verão · `distancia-estacoes`<br>Tela: Não. A distância muda pouco. E, quando é verão aqui, é inverno no hemisfério norte.
- [errada] O eixo muda de inclinação a cada estação · `eixo-balanca`<br>Tela: Não. O eixo aponta sempre para o mesmo lado. Quem muda de lugar é a Terra.
- Ordem embaralhada na tela.

6º ano e EM · **O que não muda o ano todo?**

- Recado na tela: Compare as três linhas.
- **[certa]** O Sol nasce do lado leste<br>Tela: Isso. O lado é sempre o mesmo. O ponto exato muda.
- [errada] O ponto exato onde ele nasce · `mesmo-ponto`<br>Tela: Não. São três linhas, com três pontos de nascer.
- [errada] O tamanho do dia · `dia-igual`<br>Tela: Não. O dia é mais longo em dezembro e mais curto em junho.
- Ordem embaralhada na tela.

#### Etapa 5 · Porto Alegre e Manaus (só EM)

Abertura: Compare as duas cidades no solstício de dezembro.

Só EM · **Qual cidade fica ao norte do Trópico?**

- Recado na tela: Nesse dia, o Sol fica a pino no Trópico de Capricórnio, a 23° sul. Manaus: 3° sul. Porto Alegre: 30° sul.
- **[certa]** Manaus<br>Tela: Isso. 3° sul está mais perto do Equador do que 23° sul.
- [errada] Porto Alegre · `latitude`<br>Tela: Não. 30° sul está mais longe do Equador: fica ao sul do Trópico.
- [errada] Nenhuma, porque as duas ficam no hemisfério sul · `hemisferio-tropico`<br>Tela: Não. Manaus fica no hemisfério sul, mas entre o Equador e o Trópico.
- Ordem embaralhada na tela.

Só EM · **Em Manaus, ao meio-dia, de que lado está o Sol?**

- Recado na tela: Agora a cena mostra o Sol em Manaus. Olhe o ponto no chão, embaixo dele.
- **[certa]** Do lado sul<br>Tela: Isso. Nesse dia o Sol está a pino no Trópico de Capricórnio, e o Trópico fica ao sul de Manaus.
- [errada] Do lado norte · `sempre-norte`<br>Tela: Não. Isso vale para Porto Alegre. Em Manaus, o ponto embaixo do Sol está do lado da letra S.
- [errada] Bem em cima da cabeça · `a-pino`<br>Tela: Não. O ponto embaixo do Sol não está sobre Manaus. Ele está do lado da letra S.
- Ordem embaralhada na tela.

Só EM · **E a sombra de um poste em Manaus?**

- **[certa]** Aponta para o norte<br>Tela: Isso. Sol ao sul, sombra para o norte.
- [errada] Aponta para o sul · `sombra-sempre-sul`<br>Tela: Não. O sul é o lado do Sol nesse dia. A sombra fica do lado oposto.
- [errada] Não existe, porque Manaus fica perto do Equador · `a-pino`<br>Tela: Não. Só não há sombra com o Sol a pino, e nesse dia ele está a pino no Trópico.
- Ordem embaralhada na tela.

Só EM · **Qual é a altura do Sol em Manaus nesse meio-dia?**

- Recado na tela: Regra: 90° menos a distância até o Trópico. De 3° a 23° são 20°.
- [errada] 20° · `altura-distancia`<br>Tela: Não. 20° é a distância até o Trópico. Falta fazer 90° − 20°.
- **[certa]** 70°<br>Tela: Isso. 90° − 20° = 70°.
- [errada] 87° · `altura-latitude`<br>Tela: Não. Você tirou a latitude, 3°. Nesse dia, a conta usa a distância até o Trópico.
- Ordem fixa na tela.
<!-- /sol:perguntas -->

### Frase final
<!-- sol:frase -->
6º ano: "O Sol nasce do lado leste, mas não sempre no mesmo ponto."

EM: "Em Porto Alegre, o Sol do meio-dia fica sempre ao norte; em Manaus, ele muda de lado ao longo do ano."
<!-- /sol:frase -->

### Dados usados

| Dado | Valor na atividade | Fonte |
|---|---|---|
| Latitude de Porto Alegre | 30° sul na tela; 30,03° S no cálculo | coordenada da Usina do Gasômetro |
| Latitude de Manaus | 3° sul na tela; 3,1° S no cálculo | coordenada da cidade |
| Trópico de Capricórnio | 23° sul na tela | inclinação do eixo, 23,44° |
| Posição do Sol | março (equinócio), junho e dezembro (solstícios) | calculada: declinação de 0°, +23,44° e −23,44° |
| Altura do Sol ao meio-dia, março, Porto Alegre | 60° | 90° − 30° |
| Altura do Sol ao meio-dia, dezembro, Manaus | 70° | 90° − 20° |
| Duração do dia em Porto Alegre | março, 12 h; dezembro, cerca de 14 h; junho, cerca de 10 h | cálculo: 12 h; 13,9 h; 10,1 h |
| Meio-dia solar no relógio de Porto Alegre | entre 12h10 e 12h40 (só EM) | calculado: longitude 51,2° O no fuso de 45° O e variação ao longo do ano |
| Horas da barra | de 4h30 a 19h30, hora solar | não se aplica |
| Cenário | ruas, prédios e margem reais | OpenStreetMap; relevo SRTM, NASA |

Ilustrativos: o tamanho do Sol na cidade; os tamanhos e as distâncias da Terra e do Sol na vista do espaço; a altura dos prédios que não
têm esse dado no mapa (de 2 a 4 andares).

### Diferenças entre 6º ano e EM

- **Etapas:** 4 no 6º ano e 5 no EM. A quinta compara Porto Alegre com Manaus.
- **Perguntas:** o EM tem outra pergunta sobre a rotação e outra no fim da etapa dos braços. Tem a mais a altura do Sol, o motivo
  de o caminho do Sol mudar e as quatro de Manaus.
- **Termos:** o 6º ano diz "em junho" e "em dezembro"; o EM diz "solstício" e "equinócio". Rotação e translação só aparecem no EM.
- **Dados:** graus, latitudes e a hora do relógio só aparecem no EM.
- **Frase final:** uma por série, desde 23/12/2026.
- **Rótulo da hora:** "Hora" no 6º ano, "Hora solar" no EM.

### Mensagens para o caderno

A atividade envia por `postMessage`. `acerto` sai só quando o aluno acerta na primeira tentativa. `total` é o número de perguntas, `certas` conta as
certas de primeira, e `erros` traz cada código uma vez só, na ordem em que apareceu.

Exemplos reais, de um teste automático no EM que errou de propósito:

```json
{"lab":"sol","evento":"acerto"}
```

```json
{"lab":"sol","evento":"fim","certas":10,"total":21,"erros":["nasce-no-norte","poe-no-nascente","a-pino","meiodia-sul","altura-latitude","braco-usina","braco-trocado","estacao-invertida","distancia-estacoes","eixo-balanca","altura-distancia"]}
```

### Capturas

| Arquivo | O que mostra | Uso |
|---|---|---|
| `notas/ponte/sol/capa.webp` | a Usina do Gasômetro, a chaminé e o Sol no meio da manhã | capa do cartão |
| `notas/ponte/sol/terra-do-espaco.webp` | a Terra e o Sol vistos do espaço, em março; mostra o eixo inclinado | só depois da atividade |

Crédito da capa: "Cena 3D do Lab de Humanas. Ruas, prédios e margem: © colaboradores do OpenStreetMap (ODbL). Horizonte:
Sentinel-2 cloudless 2016, EOX IT Services (CC BY 4.0, dados Copernicus modificados). Texturas e árvores: Poly Haven e ambientCG
(CC0)."
Crédito da segunda: "Cena 3D do Lab de Humanas. Imagem da Terra: Blue Marble, NASA."

### Dúvidas para o caderno

Nenhuma. As três de 22/12/2026 foram respondidas e aplicadas.

## Faça chover

- **Chave e lab:** 6.2 / E4b · `chuva`
- **Série e matéria do caderno:** 6º ano, Transformações da paisagem; EM, Transformações da paisagem e impactos ambientais
- **Ferramenta:** 3D no navegador
- **Situação:** em teste. Falta a aprovação do professor. Não publicada.
- **Versão e última mudança:** 22/12/2026. Frase final nova no 6º ano, a pedido do caderno. O pé da janela se retrai.
  Alternativas erradas refeitas no nível de prova.
- **Endereço por série**, a partir de `lab3d/web/experiencias/`: 6º ano, `chuva/index.html?etapa=chuva`; EM,
  `chuva/index.html?etapa=chuva-m`. Link público: não tem. O código está na `main`, mas ainda não foi para o site.
- **Duração (estimada, ainda sem medir com um aluno):** 6º ano, cerca de 8 minutos; EM, cerca de 12. Conta os cartões, as chuvas e os
  testes de obra.

### O que a aula precisa ensinar antes

Palavras da tela, nas duas séries: mata, terra nua, asfalto, morro, enxurrada, córrego, bueiro, escorrer e absorver, infiltração,
escoamento, erosão, assoreamento, enchente. A atividade apresenta "infiltração" e "escoamento" depois da primeira chuva, com a
frase "Água que entra no chão: infiltração. Água que corre por cima do chão: escoamento."

Só no EM: escoamento superficial, impermeável, evapotranspiração, pico da cheia, gráfico da cheia (hidrograma), soluções
baseadas na natureza.

A aula não deve contar antes: qual das três coberturas manda mais água para a rua; que o bueiro maior passa o problema para o
córrego; no EM, que a mata também tem limite.

Termos com janela de explicação na atividade:
<!-- chuva:termos -->
- **Infiltração** (6º ano): É a água da chuva que entra no chão. Ela vai descendo pelo solo, enche o lençol freático e chega aos rios aos poucos, pelas nascentes.
- **Infiltração** (EM): Entrada da água da chuva no solo. Depende da cobertura, do tipo de solo e de quanto ele já está encharcado. A água infiltrada recarrega o lençol freático e chega aos rios devagar, pelas nascentes.
- **Escoamento** (6º ano): É a água da chuva que não entra no chão e corre por cima dele, morro abaixo, até a rua, o córrego e o rio.
- **Escoamento** (EM): Escoamento superficial: a parte da chuva que não infiltra e corre sobre o terreno, encosta abaixo, até a rede de drenagem e os rios. Cresce com a impermeabilização e com a chuva intensa.
- **Enxurrada** (6º ano e EM): Água de chuva forte correndo com força pelo chão. Ela arrasta terra, folhas e lixo e abre sulcos onde o solo está descoberto.
- **Erosão** (6º ano): É o desgaste do solo. A enxurrada arranca a terra solta e leva embora, abrindo sulcos no chão. Onde há mata, as folhas e as raízes protegem o solo.
- **Erosão** (EM): Desgaste e transporte do solo pela água, pelo vento ou pelo gelo. Na erosão pela chuva, a enxurrada arranca as partículas da terra descoberta e abre sulcos e ravinas. A vegetação protege o solo do impacto das gotas e segura a terra com as raízes.
- **Assoreamento** (6º ano): É a terra levada pela erosão que se junta no fundo do córrego e do rio. O rio fica mais raso e transborda mais fácil quando chove.
- **Assoreamento** (EM): Acúmulo de sedimentos (terra, areia, cascalho) no leito de rios, lagos e represas, trazidos pela erosão das encostas. O leito fica mais raso, a água transborda com mais facilidade e a vida aquática é prejudicada. A mata ciliar reduz o problema.
- **Impermeabilização** (6º ano e EM): Cobrir o chão com asfalto, concreto e telhados, que não deixam a água entrar no solo. Numa cidade muito impermeabilizada, quase toda a chuva vira escoamento.
- **Evapotranspiração** (só EM): Água que volta para a atmosfera: a que evapora do solo, das folhas molhadas e das superfícies, mais a que as plantas soltam pela transpiração.
- **Pico da cheia** (só EM): O momento de maior vazão num rio ou num bueiro depois da chuva. Com mais escoamento superficial, o pico fica maior e chega mais cedo; com mais infiltração, fica menor e atrasa.
- **Hidrograma** (só EM): Gráfico da vazão (a quantidade de água que passa num ponto) ao longo do tempo. Mostra a subida durante a chuva, o pico e a descida depois.
- **Soluções baseadas na natureza** (só EM): Usar matas, parques, jardins de chuva e áreas alagáveis para resolver problemas da cidade, como as enchentes. Essas áreas aumentam a infiltração e seguram a água por mais tempo.
<!-- /chuva:termos -->

### Etapas

1. **Qual manda mais água?** O aluno aposta em uma das três coberturas. A tela mostra três pedaços de morro iguais, com mata, terra nua e
   asfalto. A aposta não vale ponto e volta na etapa 2.
2. **Chover.** Ele toca em "Chover". A tela enche dois potes por pedaço: o amarelo com a água que escorreu, o azul com a que o chão
   absorveu. Ele descobre que a mata absorve mais e que o asfalto escorre mais.
3. **Chover forte.** Ele toca em "Chover forte". A tela mostra a enxurrada, o córrego marrom da terra nua e a rua do asfalto
   alagada. Ele descobre a erosão, o assoreamento e por que a rua alaga. No EM, lê o gráfico da cheia e faz uma chuva muito forte,
   em que a mata também deixa escorrer mais água.
4. **Consertar a rua.** Ele escolhe uma obra, e a tela faz a obra e testa com chuva forte. Ele descobre que o parque no lugar do
   asfalto resolve e que o bueiro maior só leva o problema para o córrego.
5. **Na cidade.** Ele responde sobre uma cidade quase toda coberta de asfalto e concreto. A tela mostra os três pedaços de morro. Ele
   leva a ideia do morro para a cidade.

### Perguntas

Copiadas de `lab3d/web/experiencias/chuva/chuva.js` por `node lab3d/ferramentas/ficha.mjs`. Depois de um erro, o aluno tenta de novo.
Em "De onde escorreu mais água?", a explicação da certa muda com a aposta. Quem apostou no asfalto lê: "Isso, e você acertou a
aposta. A água quase não entra no asfalto." O texto abaixo é o de quem apostou na terra nua.
<!-- chuva:totais -->
6º ano: 8 perguntas. EM: 10 perguntas.
<!-- /chuva:totais -->
<!-- chuva:perguntas -->
#### Etapa 1 · Qual manda mais água?

Abertura: São três pedaços de morro iguais. Só muda o que cobre o chão.

6º ano e EM · **Vai chover. De qual deles vai descer mais água para a rua?** *(aposta; qualquer resposta vale e não conta)*

- Mata<br>Tela: Boa. Vamos ver se é isso mesmo.
- Terra nua<br>Tela: Boa. Vamos ver se é isso mesmo.
- Asfalto<br>Tela: Boa. Vamos ver se é isso mesmo.
- Ordem fixa na tela.

#### Etapa 2 · Chover

Abertura: Cada pedaço enche dois potes: o amarelo guarda a água que escorreu, e o azul, a água que o chão absorveu.

6º ano e EM · **Toque em "Chover".** *(ação; não conta como pergunta)*

Só EM · **Fonte na tela:** Mata: média de áreas com vegetação natural. Asfalto: média de áreas com 75 a 100% do chão coberto. O que falta para 100% volta ao ar pela evapotranspiração. Fonte: FISRWG, Stream Corridor Restoration, 1998, fig. 3.21. Essa figura não traz a terra nua.

6º ano e EM · **Onde o chão absorveu mais água?**

- **[certa]** Mata<br>Tela: Isso. Folhas e raízes ajudam a água a entrar no chão.
- [errada] Terra nua · `absorveu-terra`<br>Tela: Compare as barras azuis. Uma delas é maior que a da terra nua.
- [errada] Asfalto · `absorveu-asfalto`<br>Tela: A barra azul do asfalto é a menor das três.
- Ordem fixa na tela.

6º ano e EM · **De onde escorreu mais água?**

- [errada] Mata · `escorreu-mata`<br>Tela: A barra amarela da mata é a menor das três.
- [errada] Terra nua · `escorreu-terra`<br>Tela: Foi bastante, mas outra barra amarela é maior.
- **[certa]** Asfalto<br>Tela: Isso. Você tinha apostado em terra nua. A água quase não entra no asfalto.
- Ordem fixa na tela.

6º ano e EM · **Guarde estes dois nomes** *(só leitura)*

- Recado na tela: Água que entra no chão: infiltração. Água que corre por cima do chão: escoamento.

#### Etapa 3 · Chover forte

Abertura: Agora vem um temporal. Olhe a rua e o córrego de cada pedaço.

6º ano e EM · **Toque em "Chover forte".** *(ação; não conta como pergunta)*

Só EM · **Fonte na tela:** Terra perdida por ano, medida em São Paulo: na mata, 4 kg por hectare; na lavoura de algodão, com o solo descoberto entre as fileiras, 26 600 kg. Fonte: Bertoni e Lombardi Neto, Conservação do solo.

6º ano e EM · **Qual córrego ficou marrom?**

- [errada] O da mata · `barro-mata`<br>Tela: Na mata, as raízes seguram a terra. Olhe o córrego do meio.
- **[certa]** O da terra nua<br>Tela: Isso. A enxurrada arrancou terra do morro. É a erosão.
- [errada] O do asfalto · `barro-asfalto`<br>Tela: A água do asfalto desceu sem terra. Olhe o córrego do meio.
- Ordem fixa na tela.

6º ano e EM · **Onde essa terra vai parar?**

- **[certa]** No fundo do córrego, que fica mais raso<br>Tela: Isso. A terra se junta no fundo. É o assoreamento.
- [errada] No mar, porque a água leva toda a terra embora · `terra-mar`<br>Tela: Uma parte segue. Onde a água fica lenta, muita terra se junta no fundo.
- [errada] No lençol freático, com a água que infiltra · `terra-infiltra`<br>Tela: A terra foi com a água que correu por cima do chão.
- Ordem embaralhada na tela.

6º ano e EM · **Qual rua alagou?**

- [errada] A da mata · `alaga-mata`<br>Tela: Essa rua não alagou. Procure a rua coberta de água.
- [errada] A da terra nua · `alaga-terra`<br>Tela: Essa rua não alagou. Procure a rua coberta de água.
- **[certa]** A do asfalto<br>Tela: Isso. Desceu muita água de uma vez, e o bueiro não deu conta.
- Ordem fixa na tela.

Só EM · **Olhe o gráfico. Qual linha sobe primeiro e chega mais alto?**

- Recado na tela: O gráfico mostra a água que chega a cada córrego. O ponto mais alto da linha é o pico da cheia.
- [errada] Mata · `pico-mata`<br>Tela: A linha da mata é a mais baixa: a água chega aos poucos.
- [errada] Terra nua · `pico-terra`<br>Tela: Ela fica no meio. Há uma linha que sobe antes e passa mais alto.
- **[certa]** Asfalto<br>Tela: Isso. Com mais escoamento, o pico é maior e chega mais cedo.
- Ordem fixa na tela.

#### Etapa 3 · Chuva muito forte (só EM)

Abertura: E se chover ainda mais? Será que a mata dá conta?

Só EM · **Toque em "Chuva muito forte".** *(ação; não conta como pergunta)*

Só EM · **O que aconteceu com a mata?**

- **[certa]** Escorreu mais água do que antes, porque o solo encharcou<br>Tela: Isso. A infiltração tem limite. Mesmo assim, desceu menos água da mata que dos outros dois.
- [errada] Escorreu a mesma água, porque as raízes seguram qualquer chuva · `mata-absorve-tudo`<br>Tela: A barra amarela da mata cresceu. A infiltração tem limite.
- [errada] Escorreu tanta água quanto no asfalto · `mata-igual-asfalto`<br>Tela: Compare as barras amarelas. A do asfalto continua maior.
- Ordem embaralhada na tela.

#### Etapa 4 · Consertar a rua

Abertura: A rua do asfalto alaga quando chove forte.

Só 6º ano · **Você cuida da obra. O que fazer?**

- Recado na tela: Marque uma ideia e veja o que acontece.
- **[certa]** Trocar o asfalto por um parque<br>Tela: Funcionou. O chão do parque absorveu mais água, e a rua não alagou.
- [errada] Fazer um bueiro maior · `bueiro`<br>Tela: A rua secou, mas a água foi toda para o córrego, que transbordou. O problema só mudou de lugar.
- [errada] Plantar mata na terra nua · `terra-limpa`<br>Tela: O córrego do meio ficou limpo, o que é bom. Só que a rua do asfalto continua alagada: a água dela vem do asfalto.
- Ordem embaralhada na tela.

Só EM · **Você cuida da obra. O que fazer?**

- Recado na tela: Marque uma ideia e veja o que acontece.
- **[certa]** Trocar o asfalto por um parque<br>Tela: Funcionou. O chão do parque absorveu mais água, e a rua não alagou. Obras assim são chamadas de soluções baseadas na natureza.
- [errada] Fazer um bueiro maior · `bueiro`<br>Tela: A rua secou, mas a água foi toda para o córrego, que transbordou. O problema só mudou de lugar.
- [errada] Plantar mata na terra nua · `terra-limpa`<br>Tela: O córrego do meio ficou limpo, o que é bom. Só que a rua do asfalto continua alagada: a água dela vem do asfalto.
- Ordem embaralhada na tela.

#### Etapa 5 · Na cidade

Abertura: Agora pense numa cidade quase toda coberta de asfalto e concreto.

Só 6º ano · **Numa cidade quase toda asfaltada, por que o rio sobe tão rápido?**

- **[certa]** Porque o chão quase não absorve, e a água chega junta ao rio<br>Tela: Isso. O rio recebe muita água de uma vez e transborda.
- [errada] Porque chove mais na cidade do que no campo · `chove-mais`<br>Tela: A chuva pode ser igual. O que mudou foi o chão.
- [errada] Porque o rio recebe mais água do subsolo · `sobe-por-baixo`<br>Tela: É o contrário: com asfalto, entra menos água no solo.
- Ordem embaralhada na tela.

Só EM · **Numa cidade quase toda asfaltada, por que o rio sobe tão rápido?**

- **[certa]** Porque o chão quase não absorve, e a água chega junta ao rio<br>Tela: Isso. O chão impermeável aumenta o escoamento, e o pico da cheia chega mais cedo e mais alto.
- [errada] Porque chove mais na cidade do que no campo · `chove-mais`<br>Tela: A chuva pode ser igual. O que mudou foi o chão.
- [errada] Porque o rio recebe mais água do subsolo · `sobe-por-baixo`<br>Tela: É o contrário: com asfalto, entra menos água no solo.
- Ordem embaralhada na tela.

6º ano e EM · **O que ajuda a diminuir as enchentes?**

- **[certa]** Parques e praças com chão que absorve<br>Tela: Isso. Assim uma parte da chuva entra no chão.
- [errada] Canalizar o rio, para a água correr mais depressa · `canalizar`<br>Tela: Alivia ali, mas a água chega junta aos bairros de baixo.
- [errada] Fazer bueiros maiores na cidade toda · `bueiros-maiores`<br>Tela: A rua seca, mas o rio recebe a água ainda mais depressa.
- Ordem embaralhada na tela.
<!-- /chuva:perguntas -->

### Frase final
<!-- chuva:frase -->
6º ano: "Sem a mata, entra menos água no chão. O resto desce depressa, leva a terra para o rio e enche a rua lá embaixo."

EM: "Sem vegetação e com o chão impermeável, a infiltração diminui, o escoamento superficial aumenta e o pico da cheia chega mais cedo."
<!-- /chuva:frase -->

### Dados usados

| Dado | Valor na atividade | Fonte |
|---|---|---|
| Chuva comum na mata (só no EM aparece o número) | escorre 10%; o chão absorve 50% | FISRWG, *Stream Corridor Restoration*, 1998, fig. 3.21: média de áreas com vegetação natural |
| Chuva comum no asfalto (só no EM aparece o número) | escorre 55%; o chão absorve 15% | mesma figura: média de áreas com 75 a 100% do chão coberto |
| O que falta para 100% | volta ao ar pela evapotranspiração | mesma figura |
| Terra perdida por ano na mata (só EM) | 4 kg por hectare | Bertoni e Lombardi Neto, *Conservação do solo*, medida em São Paulo |
| Terra perdida por ano na lavoura de algodão (só EM) | 26 600 kg por hectare | mesma fonte |

Ilustrativos, sem número na tela: as barras da terra nua e do parque; as barras de todas as coberturas na chuva forte e na muito forte;
as curvas do gráfico da cheia. Eles seguem a ordem indicada pelas fontes. O lugar é inventado.

### Diferenças entre 6º ano e EM

- **Etapas:** 5 nas duas séries. O EM tem mais uma chuva na etapa 3, "Chuva muito forte".
- **Perguntas:** o EM tem duas a mais, uma sobre o gráfico da cheia e outra sobre o limite da mata.
- **Termos:** as duas séries leem "lençol freático", "subsolo" e "canalizar" em alternativas erradas. O EM usa "escoamento superficial", "impermeável", "pico da cheia" e "soluções baseadas na natureza". As janelas de
  explicação do EM são mais completas.
- **Dados:** as porcentagens, a terra perdida por hectare e as fontes só aparecem no EM. O 6º ano compara as barras sem número.
- **Frase final:** uma por série.

### Mensagens para o caderno

`acerto` sai só quando o aluno acerta na primeira tentativa. `total` é o número de perguntas, `certas` conta as certas de primeira, e
`erros` traz cada código uma vez só. O `fim` leva também `aposta`: `mata`, `terra` ou `asfalto`.

Exemplos reais, de um teste automático no EM que errou de propósito:

```json
{"lab":"chuva","evento":"acerto"}
```

```json
{"lab":"chuva","evento":"fim","certas":3,"total":10,"erros":["escorreu-mata","escorreu-terra","barro-mata","terra-mar","alaga-mata","alaga-terra","pico-mata","pico-terra","bueiro","canalizar"],"aposta":"mata"}
```

### Capturas

| Arquivo | O que mostra | Uso |
|---|---|---|
| `notas/ponte/chuva/capa.webp` | os três pedaços de morro antes da chuva | capa do cartão |
| `notas/ponte/chuva/chuva-forte.webp` | a chuva forte; mostra respostas | só depois da atividade |

Crédito: "Cena 3D do Lab de Humanas. Texturas e plantas: Poly Haven (CC0). Grama: ambientCG (CC0)."

### Dúvidas para o caderno

1. A atividade apresenta "infiltração" e "escoamento" na etapa 2. O texto do 6º ano apresenta as duas palavras antes ou deixa a
   atividade apresentar?
2. A tela do 6º ano usa "assoreamento". O caderno mantém essa palavra no 6º ano?
3. A tela diz "cobre o chão" e nunca "cobertura do solo". O caderno prefere o termo na tela?

## Zoom de escalas

- **Chave e lab:** P-6.9-W5 / E10 · `escala`
- **Série e matéria do caderno:** Escala cartográfica, nas duas séries
- **Ferramenta:** 3D no navegador
- **Situação:** em teste. Falta a aprovação do professor. Não publicada.
- **Versão e última mudança:** 23/12/2026. Etapas 3, 4 e 5 refeitas para ensinar a conta com calma: régua dupla, contas em passos, as três
  contas da prova e treino opcional. No EM entraram a cópia reduzida e a área. As etapas 1 e 2 não mudaram.
- **Endereço por série**, a partir de `lab3d/web/experiencias/`: 6º ano, `mapa/index.html?etapa=escala`; EM,
  `mapa/index.html?etapa=escala-m`. Só o treino: os mesmos endereços com `&treino`. Link público: não tem. O código está na `main`, mas ainda não foi para o site.
- **Duração (estimada, ainda sem medir com um aluno):** 6º ano, cerca de 20 minutos; EM, cerca de 28. O treino não tem duração fixa.

### O que a aula precisa ensinar antes

Palavras da tela, nas duas séries: mapa, régua, centímetro, metro, quilômetro, barra do mapa, escala gráfica, "1:50 000", escala,
ampliar, detalhe, relevo, foto de satélite.

Só no EM: escala numérica, denominador, terreno (no lugar de "lugar de verdade"), escala grande e escala pequena, generalização
cartográfica.

A atividade ensina a trocar de unidade formando grupos de 100 e de 1 000, e só depois mostra o corte de zeros. O aluno precisa saber
multiplicar e dividir. A divisão com vírgula (3 ÷ 2,5) aparece só no EM. No 6º ano, essa resposta sai da régua.

A aula não deve contar antes: que a ponte e a capela ficam a 3 km; que o número maior depois dos dois-pontos dá um desenho menor; que
a escala numérica deixa de valer na cópia ampliada e a barra continua valendo.

Termos com janela de explicação na atividade:
<!-- escala:termos -->
Não tem.
<!-- /escala:termos -->

### Etapas

1. **Medir no mapa.** O aluno leva dois alfinetes até as marcas e encosta a régua. A tela mostra blocos de 1 cm entre a Ponte Hercílio Luz
   e a Capela do Bom Jesus, em Florianópolis. Ele descobre que são 6 cm no papel e que o lugar é muito maior.
2. **A barra do mapa.** Ele arrasta a barra da escala gráfica até a linha verde. A tela mostra três pedaços de 1 km e depois o lugar em
   foto de satélite sobre o relevo. Ele descobre que a distância real é de 3 km.
3. **Os números do mapa.** Ele junta 100 cm em tamanho real na mesa e vê 1 metro. Forma grupos de 100 e de 1 000 numa régua dupla e entende
   por que se cortam zeros. Monta a régua do mapa (1 cm, 500 m) e chega aos mesmos 3 km da barra.
4. **Outras escalas.** Ele lembra a conta com 4 cm. Troca o mapa por 1:250 000, acha quanto vale 1 cm, aposta onde a capela vai ficar e
   confere: 1,2 cm. O 6º ano acha os 3 km na régua; o EM divide 3 por 2,5 e repete em 1:1 000 000. Depois compara o detalhe dos três mapas.
5. **Ampliar o mapa.** Ele amplia a folha em 200%. A barra continua certa e o 1:50 000 não. Calcula quanto vale 1 cm na cópia. No EM, acha
   a escala da cópia ampliada e da reduzida e calcula a área de um quadrado de 1 cm de lado.

Treino opcional: contas com números sorteados e ajuda em três toques. Nas duas séries, do mapa para o terreno, do terreno para o mapa e
achar a escala. Só no EM, área e mapa ampliado ou reduzido.

### Perguntas

Copiadas de `lab3d/web/experiencias/mapa/escala.js` por `node lab3d/ferramentas/ficha.mjs`. Depois de um erro, o aluno tenta de novo.
Todo número se arrasta ou se digita. Quem usa "Me ajude" e acerta de primeira conta como certo.
<!-- escala:totais -->
6º ano: 14 perguntas. EM: 20 perguntas.
<!-- /escala:totais -->
<!-- escala:perguntas -->
#### Etapa 1 · Medir no mapa

Abertura: Leve o alfinete vermelho até a marca vermelha: é a Ponte Hercílio Luz, em Florianópolis.

6º ano e EM · **Recado na tela:** Agora leve o alfinete azul até a marca azul: é a Capela do Bom Jesus.

6º ano e EM · **Recado na tela:** Agora vamos medir a distância entre os dois alfinetes no mapa.

6º ano e EM · **Toque em "Encostar a régua".** *(ação; não conta como pergunta)*

6º ano e EM · **Recado na tela:** Cada bloco colorido tem 1 centímetro (1 cm).

6º ano e EM · **Quantos centímetros há entre os alfinetes?**

- **[certa]** 6 cm<br>Tela: Isso. No mapa, da ponte até a capela são 6 cm.
- [errada] 7 cm · `leitura-regua`<br>Tela: Conte os blocos coloridos de novo, do 1 até o último.
- [errada] 30 cm · `leitura-regua`<br>Tela: 30 cm é a régua inteira. Conte só os blocos entre os alfinetes.
- Ordem embaralhada na tela.

6º ano e EM · **O que os 6 cm mostram?**

- **[certa]** A distância no papel, que representa outra maior no terreno<br>Tela: Isso. O mapa é o lugar encolhido. A escala diz quanto ele encolheu.
- [errada] A distância no terreno, em linha reta · `mapa-tamanho-real`<br>Tela: No terreno são quilômetros. A escala faz essa passagem.
- [errada] O caminho a pé, com as curvas das ruas · `regua-caminho`<br>Tela: A régua mede em linha reta.
- Ordem embaralhada na tela.

#### Etapa 2 · A barra do mapa

Abertura: Todo mapa bem feito traz uma barra que mostra as distâncias: a escala gráfica. Arraste a barra até a linha verde.

6º ano e EM · **Recado na tela:** Cada pedaço da barra vale 1 quilômetro (1 km) no lugar de verdade.

6º ano e EM · **Qual é a distância de verdade da ponte até a capela?**

- **[certa]** 3 km<br>Tela: Isso: 3 pedaços de 1 km. A pé, 3 km levam uns 45 minutos.
- [errada] 1 km · `um-trecho`<br>Tela: 1 km é só um pedaço da barra. Conte quantos há entre os alfinetes.
- [errada] 6 km · `cm-por-km`<br>Tela: 6 eram os centímetros da régua. Agora conte os pedaços de 1 km.
- Ordem embaralhada na tela.

6º ano e EM · **Recado na tela:** Este é o lugar de verdade, numa foto de satélite. Gire a vista para olhar.

6º ano e EM · **6 cm no mapa, 3 km no lugar de verdade** *(só leitura)*

- Recado na tela: A linha verde é a mesma. O relevo está 3 vezes mais alto que o real, para aparecer melhor.

#### Etapa 3 · Os números do mapa

Abertura: O mapa diz 1:50 000. Descubra quanto vale cada centímetro dele.

Só 6º ano · **1:50 000 quer dizer:** *(só leitura)*

- Recado na tela: 1 cm no mapa vale 50 000 cm no lugar de verdade. O mapa encolheu tudo 50 mil vezes. Mas 50 000 cm é muito ou pouco? Vamos descobrir.

Só EM · **1:50 000 quer dizer:**

- **[certa]** 1 cm no mapa vale 50 000 cm no terreno<br>Tela: Isso. Os dois números estão sempre na mesma unidade.
- [errada] 1 cm no mapa vale 50 000 m no terreno · `unidade-escala`<br>Tela: A unidade é a mesma dos dois lados: centímetro com centímetro.
- [errada] 50 000 cm no mapa valem 1 cm no terreno · `escala-invertida`<br>Tela: Está invertido: o terreno é o maior.
- Ordem embaralhada na tela.

6º ano e EM · **Junte 100 centímetros na mesa.** *(ação com números; não conta como pergunta)*

- Recado na tela: Cada quadradinho tem 1 cm, em tamanho real. Uma cor muda a cada 10.
- Quantos centímetros na fila? **100 cm**<br>Tela: Cem centímetros viraram 1 metro.
- Quando faz: Trocar de unidade é formar grupos. A distância é a mesma, contada em pedaços maiores.

6º ano e EM · **Agora são 500 cm. Forme grupos de 100.** *(ação com números; não conta como pergunta)*

- Quantos grupos de 100 cabem em 500? 500 ÷ 100 = **5**<br>Tela: 5 grupos de 100 cm são 5 metros.
  - [errada] 50 · `zero-a-menos`<br>Tela: 50 grupos de 100 são 5 000 cm. Olhe a régua: os 500 cm acabam bem antes.

6º ano e EM · **Por que dá para cortar zeros** *(só leitura)*

- Recado na tela: Dividir por 100 tira dois zeros do fim do número. Por isso 500 cm viram 5 m. O corte é a divisão feita depressa.
- Exemplo na tela: 500 cm → 5 m, com os zeros riscados

Só 6º ano · **50 000 cm são quantos metros?** *(conta)*

- Recado na tela: É a mesma conta, com um número maior: grupos de 100.
- Divida por 100. 50 000 ÷ 100 = **500 m**<br>Tela: Cada centímetro do mapa vale 500 m. É como andar 5 quadras.
  - [errada] 5 000 m · `zero-a-mais`<br>Tela: Você cortou um zero só. Isso é dividir por 10. Um metro tem 100 cm: corte dois.
  - [errada] 50 m · `zero-a-menos`<br>Tela: Você cortou três zeros. Isso é dividir por 1 000. Um metro tem 100 cm: corte dois.
- Me ajude: (1) Um metro tem 100 cm. A pergunta é quantos grupos de 100 cabem em 50 000. (2) Com 500 cm deu 5 m: saíram dois zeros. (3) Risque os dois últimos zeros de 50 000.

Só 6º ano · **Monte a régua deste mapa: 1 cm, 500 m.** *(ação com números; não conta como pergunta)*

- Recado na tela: Em cima, os centímetros do mapa. Embaixo, a distância no lugar de verdade.
- Quanto valem 2 cm? 2 × 500 = **1 000 m**<br>Tela: Dobrou em cima, dobrou embaixo.
- E 4 cm? 4 × 500 = **2 000 m**<br>Tela: Dobrou de novo.
  - [errada] 1 500 m · `um-bloco-a-menos`<br>Tela: Isso são 3 blocos. Conte 4.
- E os 6 cm entre a ponte e a capela? 6 × 500 = **3 000 m**<br>Tela: Os 6 cm valem 3 000 m.
  - [errada] 2 500 m · `um-bloco-a-menos`<br>Tela: Isso são 5 blocos. No mapa há 6.
  - [errada] 300 m · `zero-a-menos`<br>Tela: Faltou um zero. 6 × 5 = 30, e os dois zeros do 500 voltam para o fim.
- Quando faz: As duas medidas crescem juntas. É assim que a escala funciona.

Só 6º ano · **3 000 m são quantos quilômetros?** *(conta)*

- Recado na tela: 1 quilômetro tem 1 000 metros, umas 10 quadras.
- Forme grupos de 1 000. 3 000 ÷ 1 000 = **3 km**<br>Tela: A barra do mapa tinha dado o mesmo: 3 km.
  - [errada] 30 km · `zero-a-mais`<br>Tela: O círculo vermelho mostra 30 km: ele sai do mapa. Você cortou dois zeros. Mil tem três.
  - [errada] 0,3 km · `zero-a-menos`<br>Tela: Você cortou zeros demais: 0,3 km são 300 m.
- Me ajude: (1) Cada grupo de 1 000 m é 1 km. (2) Na régua, 3 000 fica no fim de três grupos. (3) Dividir por 1 000 tira três zeros.

Só 6º ano · **O caminho inteiro** *(só leitura)*

- Recado na tela: 50 000 cm são 500 m. Cada centímetro do mapa vale 500 m. Seis centímetros valem 3 000 m, que são 3 km.
- Exemplo na tela: 3 000 m → 3 km, com os zeros riscados

Só EM · **50 000 cm são quantos metros?** *(conta)*

- Recado na tela: É a mesma conta, com um número maior: grupos de 100.
- Divida por 100. 50 000 ÷ 100 = **500 m**<br>Tela: Cada centímetro do mapa vale 500 m no terreno.
  - [errada] 5 000 m · `zero-a-mais`<br>Tela: Você cortou um zero só. Isso é dividir por 10. Um metro tem 100 cm: corte dois.
  - [errada] 50 m · `zero-a-menos`<br>Tela: Você cortou três zeros. Isso é dividir por 1 000. Um metro tem 100 cm: corte dois.
- Me ajude: (1) Um metro tem 100 cm. A pergunta é quantos grupos de 100 cabem em 50 000. (2) Com 500 cm deu 5 m: saíram dois zeros. (3) Risque os dois últimos zeros de 50 000.

Só EM · **Monte a régua deste mapa: 1 cm, 500 m.** *(ação com números; não conta como pergunta)*

- Recado na tela: Em cima, os centímetros do mapa. Embaixo, a distância no terreno.
- Quanto valem 2 cm? 2 × 500 = **1 000 m**<br>Tela: Dobrou em cima, dobrou embaixo.
- E 4 cm? 4 × 500 = **2 000 m**<br>Tela: Dobrou de novo.
  - [errada] 1 500 m · `um-bloco-a-menos`<br>Tela: Isso são 3 blocos. Conte 4.
- E os 6 cm entre a ponte e a capela? 6 × 500 = **3 000 m**<br>Tela: Os 6 cm valem 3 000 m.
  - [errada] 2 500 m · `um-bloco-a-menos`<br>Tela: Isso são 5 blocos. No mapa há 6.
  - [errada] 300 m · `zero-a-menos`<br>Tela: Faltou um zero. 6 × 5 = 30, e os dois zeros do 500 voltam para o fim.
- Quando faz: As duas medidas crescem juntas. É assim que a escala funciona.

Só EM · **3 000 m são quantos quilômetros?** *(conta)*

- Recado na tela: 1 quilômetro tem 1 000 metros.
- Forme grupos de 1 000. 3 000 ÷ 1 000 = **3 km**<br>Tela: A barra do mapa tinha dado o mesmo: 3 km.
  - [errada] 30 km · `zero-a-mais`<br>Tela: O círculo vermelho mostra 30 km: ele sai do mapa. Você cortou dois zeros. Mil tem três.
  - [errada] 0,3 km · `zero-a-menos`<br>Tela: Você cortou zeros demais: 0,3 km são 300 m.
- E 1 cm, que vale 500 m? Quantos quilômetros são? 500 ÷ 1 000 = **0,5 km**<br>Tela: Meio quilômetro. Confira: 6 × 0,5 = 3 km.
  - [errada] 5 km · `zero-a-mais`<br>Tela: 5 km são 5 000 m. Aqui são 500 m, menos de 1 km.
  - [errada] 0,05 km · `zero-a-menos`<br>Tela: 0,05 km são 50 m. Pense: 500 m é metade de 1 000 m.
- Me ajude: (1) Cada grupo de 1 000 m é 1 km. (2) Na régua, 3 000 fica no fim de três grupos. (3) Dividir por 1 000 tira três zeros.

Só EM · **Por que se cortam cinco zeros de centímetro para quilômetro?**

- Recado na tela: É o atalho da prova: 50 000 cm = 0,5 km e 300 000 cm = 3 km.
- **[certa]** Porque 1 km tem 100 000 cm: 100 vezes 1 000<br>Tela: Isso. Dividir por 100 000 tira cinco zeros. Quando faltam zeros, a vírgula anda cinco casas.
- [errada] Porque 50 000 tem cinco algarismos · `conta-algarismos`<br>Tela: Não. Você corta cinco zeros em qualquer número, porque a divisão é sempre por 100 000.
- [errada] Porque são 100 cm e 1 000 m, e 100 + 1 000 dá cinco zeros · `soma-grupos`<br>Tela: Não. Os grupos se multiplicam: 100 × 1 000 = 100 000.
- Ordem embaralhada na tela.

#### Etapa 4 · Outras escalas

Abertura: Este mapa é 1:50 000. Primeiro, uma conta para lembrar. Depois, outro mapa.

6º ano e EM · **No mapa de 1:50 000, quanto valem 4 cm?** *(conta)*

- Cada centímetro vale 500 m. Quantos metros? 4 × 500 = **2 000 m**
  - [errada] 200 m · `zero-a-menos`<br>Tela: Faltou um zero. 4 × 5 = 20, e os dois zeros do 500 voltam para o fim.
  - [errada] 3 000 m · `repetiu-medida`<br>Tela: 3 000 m são os 6 cm da ponte até a capela. Aqui são 4 cm.
- E em quilômetros? 2 000 ÷ 1 000 = **2 km**<br>Tela: Faz sentido: é menos que os 3 km dos 6 cm.
  - [errada] 20 km · `zero-a-mais`<br>Tela: 20 km são 20 000 m. Corte três zeros de 2 000.
  - [errada] 0,2 km · `zero-a-menos`<br>Tela: 0,2 km são 200 m. Corte só três zeros de 2 000.
- Me ajude: (1) Olhe os blocos do mapa e conte só 4. (2) A régua de baixo mostra o valor de cada centímetro. (3) Dois blocos dão 1 000 m. Quatro são o dobro.

6º ano e EM · **Recado na tela:** Agora vamos trocar por outro mapa, do mesmo tamanho de papel.

6º ano e EM · **Toque em "Trocar para 1:250 000".** *(ação; não conta como pergunta)*

6º ano e EM · **Recado na tela:** Mapa 1:250 000. A ponte continua marcada. A capela ainda não.

Só 6º ano · **Quanto vale 1 cm neste mapa?** *(ação com números; não conta como pergunta)*

- 250 000 cm são quantos metros? 250 000 ÷ 100 = **2 500 m**
  - [errada] 25 000 m · `zero-a-mais`<br>Tela: Você cortou um zero só. Um metro tem 100 cm: corte dois.
  - [errada] 250 m · `zero-a-menos`<br>Tela: Você cortou três zeros. Um metro tem 100 cm: corte dois.
- E em quilômetros? 2 500 ÷ 1 000 = **2,5 km**<br>Tela: 2 quilômetros e meio em cada centímetro.
  - [errada] 25 km · `zero-a-mais`<br>Tela: 25 km são 25 000 m. Aqui são 2 500.
  - [errada] 0,25 km · `zero-a-menos`<br>Tela: 0,25 km são 250 m. Aqui são 2 500.
- Me ajude: (1) 1:250 000 quer dizer: 1 cm no mapa vale 250 000 cm no lugar de verdade. (2) Para metros, divida por 100. (3) 2 500 m são 2 grupos de 1 000 e mais meio grupo.

Só EM · **Quanto vale 1 cm neste mapa?** *(ação com números; não conta como pergunta)*

- 250 000 cm são quantos metros? 250 000 ÷ 100 = **2 500 m**
  - [errada] 25 000 m · `zero-a-mais`<br>Tela: Você cortou um zero só. Um metro tem 100 cm: corte dois.
  - [errada] 250 m · `zero-a-menos`<br>Tela: Você cortou três zeros. Um metro tem 100 cm: corte dois.
- E em quilômetros? 2 500 ÷ 1 000 = **2,5 km**<br>Tela: 2 quilômetros e meio em cada centímetro.
  - [errada] 25 km · `zero-a-mais`<br>Tela: 25 km são 25 000 m. Aqui são 2 500.
  - [errada] 0,25 km · `zero-a-menos`<br>Tela: 0,25 km são 250 m. Aqui são 2 500.
- Me ajude: (1) 1:250 000 quer dizer: 1 cm no mapa vale 250 000 cm no terreno. (2) Para metros, divida por 100. (3) 2 500 m são 2 grupos de 1 000 e mais meio grupo.

6º ano e EM · **A ponte e a capela ficam a 3 km. Quantos centímetros haverá entre elas aqui?** *(ação com números; não conta como pergunta)*

- Recado na tela: Antes da conta, aposte. O alfinete azul anda pelo mapa.
- Sua aposta: qualquer número vale.

Só 6º ano · **Ache os 3 km na régua.** *(conta)*

- Recado na tela: 1 cm vale 2,5 km. 2 cm valem 5 km. Os 3 km ficam em algum lugar da linha de baixo.
- Arraste a marca vermelha até os 3 km. Quantos centímetros são? **1,2 cm**<br>Tela: A régua confirma: 1,2 cm, um pouco mais que 1 cm.
  - [errada] 3 cm · `cm-por-km`<br>Tela: Você achou o 3 dos centímetros, na linha de cima. Procure os 3 km na linha de baixo.
  - [errada] 7,5 cm · `multiplicou-escala`<br>Tela: 7,5 veio de 3 × 2,5. Se 1 cm já vale 2,5 km, 7,5 cm seriam quase 19 km.
  - [errada] 6 cm · `repetiu-medida`<br>Tela: 6 cm era a medida no outro mapa. Aqui cada centímetro vale mais, então cabem menos.
- Me ajude: (1) Olhe só a linha de baixo: 0, depois 2,5, depois 5. (2) 3 vem logo depois de 2,5. (3) Em cima do 2,5 está 1 cm. A resposta é um pouco mais que 1 cm.
- Quando faz: Os mesmos 3 km ocupam menos papel, porque cada centímetro vale mais.

Só EM · **3 km neste mapa são quantos centímetros?** *(conta)*

- Recado na tela: Cada centímetro vale 2,5 km. Quantos pedaços de 2,5 km cabem em 3 km?
- Divida. 3 ÷ 2,5 = **1,2 cm**<br>Tela: A régua confirma: 1,2 cm.
  - [errada] 7,5 cm · `multiplicou-escala`<br>Tela: 7,5 veio de 3 × 2,5. Se 1 cm já vale 2,5 km, 7,5 cm seriam quase 19 km.
  - [errada] 6 cm · `repetiu-medida`<br>Tela: 6 cm era a medida no outro mapa. Aqui cada centímetro vale mais, então cabem menos.
- Me ajude: (1) Na régua, procure os 3 km na linha de baixo. Eles ficam logo depois de 2,5. (2) 1 cm cobre 2,5 km. Falta meio quilômetro. (3) Meio quilômetro é um quinto de 2,5 km. Um quinto de 1 cm é 0,2 cm. Some com 1 cm.
- Quando faz: Do terreno para o mapa, divida: a pergunta é quantos pedaços cabem.

6º ano e EM · **Recado na tela:** Os alfinetes estão na ponte e na capela, como no primeiro mapa.

6º ano e EM · **O que mudou no mapa?**

- **[certa]** Cabe mais lugar, com menos detalhe<br>Tela: Isso. Apareceram as cidades vizinhas, e as ruas sumiram.
- [errada] Cabe mais lugar, com mais detalhe · `mais-detalhe`<br>Tela: Procure as ruas: elas sumiram.
- [errada] Cabe o mesmo lugar, desenhado menor · `mesmo-lugar`<br>Tela: Olhe as bordas: apareceram as cidades vizinhas.
- Ordem embaralhada na tela.

6º ano e EM · **Recado na tela:** Mapa 1:1 000 000 (um milhão). Florianópolis virou uma mancha. O botão "Terreno" mostra o quanto coube.

Só EM · **E neste mapa? A ponte e a capela continuam a 3 km.** *(conta)*

- Recado na tela: A escala é 1:1 000 000. Faça os dois passos sozinho.
- 1 cm vale quantos quilômetros? 1 000 000 ÷ 100 000 = **10 km**
  - [errada] 100 km · `zero-a-mais`<br>Tela: Você cortou quatro zeros. De centímetro para quilômetro são cinco.
  - [errada] 1 km · `zero-a-menos`<br>Tela: Você cortou seis zeros. De centímetro para quilômetro são cinco.
- Quantos centímetros há entre elas? 3 ÷ 10 = **0,3 cm**<br>Tela: 0,3 cm são 3 milímetros. Por isso os alfinetes quase se encostam.
  - [errada] 30 cm · `multiplicou-escala`<br>Tela: 30 veio de 3 × 10. Isso é mais largo que a folha inteira. Quantos pedaços de 10 km cabem em 3 km?
  - [errada] 3,3 cm · `dividiu-ao-contrario`<br>Tela: Você dividiu 10 por 3. São os 3 km que se repartem em pedaços de 10 km.
  - [errada] 3 cm · `cm-por-km`<br>Tela: 3 cm valeriam 30 km. Aqui são 3 km, menos que um centímetro.
- Me ajude: (1) 1 cm vale 1 000 000 cm. Passe para quilômetros. (2) Na régua, 1 cm fica em cima de 10 km. Os 3 km ficam antes dele. (3) 3 dividido por 10: a vírgula anda uma casa. Fica 0,3.

6º ano e EM · **Em qual mapa dá para ver as ruas?**

- **[certa]** 1:50 000<br>Tela: Isso. Ele mostra um lugar pequeno, com muito detalhe.
- [errada] 1:250 000 · `detalhe`<br>Tela: Nele as ruas já tinham sumido.
- [errada] 1:1 000 000 · `detalhe`<br>Tela: Olhe a mesa: neste mapa a cidade inteira é uma mancha.
- Ordem fixa na tela.

6º ano e EM · **Pense numa pizza** *(só leitura)*

- Recado na tela: Dividida em 4, cada pedaço é grande. Dividida em 100, cada pedaço é um farelo. Com a escala é igual: quanto maior o número depois dos dois-pontos, menor o desenho.

Só 6º ano · **Qual escala é maior, a que deixa o desenho maior?**

- **[certa]** 1:50 000<br>Tela: Isso. O lugar foi dividido por um número menor, e o desenho ficou maior.
- [errada] 1:250 000 · `numero-maior`<br>Tela: O número maior divide mais, e o desenho fica menor.
- [errada] 1:1 000 000 · `numero-maior`<br>Tela: O número é o maior, mas ele divide. É a pizza cortada em um milhão de pedaços.
- Ordem fixa na tela.

Só EM · **Qual escala é maior, a que deixa o desenho maior?**

- **[certa]** 1:50 000<br>Tela: Isso. O lugar foi dividido por um número menor, e o desenho ficou maior. Escala grande: área pequena, muito detalhe. Na escala pequena o desenho é simplificado: é a generalização cartográfica.
- [errada] 1:250 000 · `numero-maior`<br>Tela: O número maior divide mais, e o desenho fica menor.
- [errada] 1:1 000 000 · `numero-maior`<br>Tela: O número é o maior, mas ele divide. É a pizza cortada em um milhão de pedaços.
- Ordem fixa na tela.

#### Etapa 5 · Ampliar o mapa

Abertura: Vamos copiar este mapa com zoom de 200%. Tudo o que está no papel dobra de tamanho.

6º ano e EM · **Toque em "Ampliar o mapa".** *(ação; não conta como pergunta)*

6º ano e EM · **Recado na tela:** Mapa ampliado: o dobro do tamanho.

6º ano e EM · **A régua marca 12 cm na cópia. O que isso quer dizer?**

- **[certa]** O desenho dobrou, e a distância real continua 3 km<br>Tela: Isso. Mudou o papel; o lugar, não.
- [errada] A distância real dobrou para 6 km · `distancia-mudou`<br>Tela: Só o papel aumentou. A ponte e a capela não saíram do lugar.
- [errada] A distância real caiu pela metade · `distancia-metade`<br>Tela: A ponte e a capela não saíram do lugar. Só o papel aumentou.
- Ordem embaralhada na tela.

6º ano e EM · **A barra ainda dá a distância certa na cópia?**

- **[certa]** Sim, porque cresceu junto com o mapa<br>Tela: Isso. A barra é parte do desenho, então cresce com ele.
- [errada] Sim, porque a escala não muda numa cópia · `escala-fixa`<br>Tela: A escala mudou. A barra acompanhou o desenho.
- [errada] Não, porque cada pedaço agora vale 2 km · `grafica-na-copia`<br>Tela: Entre os alfinetes ainda há 3 pedaços, e a distância é 3 km.
- Ordem embaralhada na tela.

Só 6º ano · **Pelo número 1:50 000, os 12 cm dariam 6 km. Por que não dá certo?**

- Recado na tela: A distância real é 3 km.
- **[certa]** Porque esse número só vale no tamanho original<br>Tela: Isso. Num mapa ampliado, confie na barra: ela cresce junto.
- [errada] Porque a conta está errada: 12 × 500 m são 3 km · `conta-copia`<br>Tela: A conta dá 6 000 m. O número é que não serve mais.
- [errada] Porque a barra foi esticada e ficou errada · `grafica-na-copia`<br>Tela: A barra é a que continua certa.
- Ordem embaralhada na tela.

Só EM · **O número 1:50 000 serve para a cópia?**

- **[certa]** Não, porque daria 6 km, o dobro da distância real<br>Tela: Isso. 12 cm × 0,5 km = 6 km, e a distância real é 3 km.
- [errada] Não, porque daria 1,5 km, a metade da distância real · `conta-copia`<br>Tela: Faça a conta: 12 cm × 0,5 km.
- [errada] Sim, porque a escala de um mapa não muda · `numerica-na-copia`<br>Tela: Ela muda quando o desenho muda de tamanho.
- Ordem embaralhada na tela.

6º ano e EM · **Na cópia, 12 cm valem 3 km. Quanto vale 1 cm?** *(conta)*

- Recado na tela: 3 km são 3 000 m. Reparta entre os 12 centímetros.
- Divida. 3 000 ÷ 12 = **250 m**<br>Tela: Metade dos 500 m de antes, porque o desenho dobrou.
  - [errada] 500 m · `numerica-na-copia`<br>Tela: 500 m era o valor de 1 cm no mapa original. Na cópia o desenho cresceu, e cada centímetro cobre menos.
  - [errada] 36 000 m · `multiplicou-escala`<br>Tela: 36 000 veio de 3 000 × 12. O valor de 1 cm é uma parte dos 3 000 m, então é menor.
  - [errada] 25 m · `zero-a-menos`<br>Tela: 12 × 25 dão só 300 m. Faltou um zero.
- Me ajude: (1) São 12 blocos iguais, e juntos eles somam 3 000 m. (2) 4 cm são um terço dos 12 cm. Um terço de 3 000 m são 1 000 m. (3) Se 4 cm valem 1 000 m, divida 1 000 por 4.

Só EM · **Qual é a escala da cópia?** *(conta)*

- Recado na tela: 1 cm na cópia vale 250 m no terreno. Escreva a escala.
- Os dois lados precisam estar em centímetros. 1 : **25 000**<br>Tela: O desenho dobrou, e o denominador caiu pela metade.
  - [errada] 250 · `deixou-em-metros`<br>Tela: 250 está em metros. Passe para centímetros: 1 m tem 100 cm.
  - [errada] 100 000 · `denominador-dobrado`<br>Tela: Foi para o lado contrário. O desenho ficou maior, então 1 cm cobre menos terreno: o denominador diminui.
  - [errada] 50 000 · `numerica-na-copia`<br>Tela: Essa era a escala antes de ampliar. O desenho agora é maior.
  - [errada] 2 500 · `zero-a-menos`<br>Tela: Faltou um zero: 250 × 100 tem dois zeros a mais que 250.
- Me ajude: (1) 1:25 quer dizer 1 cm para 25 cm. A unidade é a mesma dos dois lados. (2) 250 m precisam virar centímetros. (3) Cada metro tem 100 cm: faça 250 × 100.

Só EM · **Agora uma cópia reduzida. Qual é a escala dela?** *(conta)*

- Recado na tela: Os mesmos 3 km medem 3 cm nesta cópia.
- 1 cm vale quantos quilômetros? 3 ÷ 3 = **1 km**
  - [errada] 9 km · `multiplicou-escala`<br>Tela: Você multiplicou. Os 3 km se repartem entre os 3 centímetros.
  - [errada] 0,5 km · `numerica-na-copia`<br>Tela: 0,5 km era o valor no mapa original. Nesta cópia o desenho é menor, e 1 cm cobre mais.
- Escreva a escala. 1 : **100 000**<br>Tela: O desenho caiu pela metade, e o denominador dobrou: de 50 000 para 100 000.
  - [errada] 25 000 · `denominador-dobrado`<br>Tela: 1:25 000 era a cópia ampliada. Nesta, o desenho é menor, e o denominador aumenta.
  - [errada] 1 000 · `deixou-em-metros`<br>Tela: 1 000 está em metros. Falta passar para centímetros.
  - [errada] 50 000 · `numerica-na-copia`<br>Tela: Essa era a escala do mapa original.
  - [errada] 10 000 · `zero-a-menos`<br>Tela: Faltou um zero: 1 km tem 1 000 m, e cada metro tem 100 cm.
- Me ajude: (1) Primeiro, quanto vale 1 cm. Depois, passe para centímetros. (2) São 3 blocos para 3 km: 1 km em cada um. (3) 1 km são 1 000 m, e 1 000 × 100 = ?

Só EM · **Ponha o quadrado amarelo no mapa.** *(ação; não conta como pergunta)*

- Recado na tela: O mapa voltou para 1:50 000. O quadrado tem 1 cm de lado. Arraste até qualquer lugar da folha.
- Quando faz: Ele cobre um pedaço quadrado de Florianópolis.

Só EM · **Qual é a área desse quadrado no terreno?** *(conta)*

- Recado na tela: Área de quadrado: lado vezes lado. No mapa de 1:50 000, 1 cm vale 0,5 km.
- Quanto mede cada lado, no terreno? **0,5 km**
  - [errada] 5 km · `zero-a-mais`<br>Tela: 5 km seriam 10 cm no mapa. O lado tem 1 cm.
  - [errada] 1 km · `cm-por-km`<br>Tela: 1 é a medida em centímetros. No mapa de 1:50 000, 1 cm vale meio quilômetro.
- E a área? 0,5 × 0,5 = **0,25 km²**<br>Tela: Quatro desses quadrados cobrem 1 km². Com 1 km de lado cabem 2 na largura e 2 na altura.
  - [errada] 0,5 km² · `um-lado-so`<br>Tela: 0,5 km² é o dobro. Você aumentou um lado só. Os dois lados medem 0,5 km.
  - [errada] 1 km² · `somou-lados`<br>Tela: Você somou os lados. Área é lado vezes lado.
  - [errada] 2,5 km² · `zero-a-mais`<br>Tela: A vírgula andou só uma casa. 5 × 5 = 25, e são duas casas decimais: 0,25.
- Me ajude: (1) Na área, os dois lados crescem com a escala. (2) Cada lado tem 0,5 km. (3) Meio de meio é um quarto: 0,25.
<!-- /escala:perguntas -->

### Frase final
<!-- escala:frase -->
6º ano: "A escala diz quanto o lugar encolheu para caber no papel. Neste mapa, 1 cm vale 500 m. Se o mapa mudar de tamanho, confie na barra."

EM: "A escala diz quantas vezes o terreno foi reduzido para caber no papel. Denominador menor, escala maior e mais detalhe. Toda conta começa pelo valor de 1 cm: do mapa para o terreno, multiplique; do terreno para o mapa, divida. Numa cópia ampliada ou reduzida, só a escala gráfica continua certa."
<!-- /escala:frase -->

### Dados usados

| Dado | Valor na atividade | Fonte |
|---|---|---|
| Mapa 1:50 000 | folha Florianópolis, SG-22-Z-D-V-2 | IBGE, primeira edição 1981, segunda impressão 1995 |
| Mapa 1:250 000 | folha Florianópolis, SG-22-Z-D | IBGE |
| Mapa 1:1 000 000 | folha Curitiba, SG-22, da Carta Internacional do Mundo | IBGE, terceira edição, 2004 |
| Distância da ponte à capela | 6 cm no mapa de 1:50 000; 3 km | medida na folha: 6,00 cm |
| Terreno | foto de satélite sobre o relevo | Sentinel-2 cloudless 2016, EOX (CC BY 4.0, dados Copernicus modificados); relevo SRTM, NASA |

Aproximados na tela: "a pé, 3 km levam uns 45 minutos" (4 km por hora) e "5 quadras" para 500 m (quadra de 100 m). O relevo aparece
3 vezes mais alto que o real, e a tela avisa.

### Diferenças entre 6º ano e EM

- **Etapas:** 5 nas duas séries, com os mesmos títulos.
- **Perguntas:** o 6º ano trabalha com números inteiros e acha 1,2 cm na régua. O EM também passa 500 m para 0,5 km, explica o corte de
  cinco zeros, divide com vírgula, faz a conta em 1:1 000 000, acha a escala de duas cópias e calcula área.
- **Termos:** o 6º ano lê "lugar de verdade" e, em duas perguntas, "terreno" e "distância real"; o EM lê "terreno", "denominador" e "generalização cartográfica".
- **Dados:** os mesmos.
- **Frase final:** uma por série.

### Mensagens para o caderno

`acerto` sai só quando o aluno acerta na primeira tentativa. `total` é o número de perguntas, `certas` conta as certas de primeira, e
`erros` traz cada código uma vez só.

Exemplos reais, de um teste automático no EM que errou de propósito:

```json
{"lab":"escala","evento":"acerto"}
```

```json
{"lab":"escala","evento":"fim","certas":17,"total":20,"erros":["soma-grupos","distancia-metade","distancia-mudou","escala-fixa"]}
```

O treino manda uma mensagem à parte, que não entra na nota. `tipo` é `terreno`, `papel`, `escala`, `area` ou `copia`:

```json
{"lab":"escala","evento":"treino","tipo":"papel","certa":false,"erro":"multiplicou"}
```

### Capturas

| Arquivo | O que mostra | Uso |
|---|---|---|
| `notas/ponte/escala/capa.webp` | o mapa 1:50 000 sobre a mesa, com as duas marcas e os alfinetes ao lado | capa do cartão |
| `notas/ponte/escala/terreno.webp` | o mesmo lugar em foto de satélite sobre o relevo | só depois da etapa 2 |

Crédito da capa: "Cena 3D do Lab de Humanas. Mapa: folha Florianópolis 1:50 000, IBGE. Mesa, bússola e luminária: Poly Haven (CC0)."
Crédito da segunda: "Cena 3D do Lab de Humanas. Imagem: Sentinel-2 cloudless 2016, EOX IT Services (CC BY 4.0, dados Copernicus
modificados). Relevo: SRTM, NASA."

### Dúvidas para o caderno

1. A tela do 6º ano diz "a barra do mapa" e apresenta "escala gráfica" uma vez. O texto usa qual das duas como nome principal?
2. A tela do 6º ano nunca diz "escala numérica": diz "os números do mapa". O caderno quer o termo na tela?
3. A atividade usa Florianópolis porque o IBGE não tem folha 1:50 000 de Porto Alegre. O texto apresenta a cidade antes?

## Anatomia da Terra

- **Chave e lab:** 6.13 · `anatomia-da-terra`
- **Série e matéria do caderno:** 6º ano, Estrutura interna da Terra; EM, a definir
- **Ferramenta:** 3D no navegador
- **Situação:** o professor pediu para refazer esta atividade: estava confusa, não explicava o que as projeções fazem nem por quê. O desenho
  novo, aprovado em 22/12/2026, está em `notas/design/3d-projete-o-globo-2.md`. As etapas 1 e 2 estão prontas e em teste. As perguntas
  desta ficha ainda são as da versão antiga: não escrever o texto do caderno por elas. A versão publicada também é antiga.
- **Versão e última mudança:** 22/12/2026. Quatro etapas com perguntas em cartões. O pé da janela se retrai.
  Alternativas erradas refeitas no nível de prova. Temperatura e pressão viraram uma pergunta só.
- **Endereço por série**, a partir de `lab3d/web/experiencias/`: 6º ano, `anatomia-da-terra/index.html?etapa=anatomia`; EM,
  `anatomia-da-terra/index.html?etapa=anatomia-m`. Link público, só da versão anterior:
  https://jogos.labdehumanas.com.br/lab3d/experiencias/anatomia-da-terra/?etapa=anatomia (EM: `?etapa=anatomia-m`). As perguntas
  desta ficha não estão nela.
- **Duração (estimada, ainda sem medir com um aluno):** 6º ano, cerca de 8 minutos; EM, cerca de 10.

### O que a aula precisa ensinar antes

Palavras da tela, nas duas séries: crosta, manto superior, manto inferior, núcleo externo, núcleo interno, camada, temperatura,
pressão, sólido e líquido, ferro e níquel, rocha.

Só no EM: denso, ondas S, ondas dos terremotos. As fichas das camadas no EM citam litosfera, astenosfera, Moho, Gutenberg e Lehmann.

A aula não deve contar antes: qual camada é líquida; que o manto é sólido; por que o núcleo interno, o mais quente, é sólido; que o
furo mais fundo não saiu da crosta.

Termos com janela de explicação na atividade:
<!-- anatomia:termos -->
- **Crosta** (6º ano e EM): A camada de fora, de rocha fria e dura. É onde vivemos. Tem de 5 a 70 km.
- **Manto** (6º ano e EM): A camada mais grossa. É de rocha sólida e muito quente, que se move bem devagar.
- **Núcleo** (6º ano e EM): O centro da Terra, de ferro e níquel. A parte externa é líquida, e a interna é sólida.
- **Ondas S** (só EM): Ondas de terremoto que só atravessam material sólido. Num líquido, elas param.
<!-- /anatomia:termos -->

### Etapas

1. **A Terra por dentro.** O aluno puxa um pedaço do globo ou toca em "Abrir a Terra". A tela mostra o corte com os nomes das
   camadas. Ele descobre que pisamos na crosta e que o núcleo interno fica no centro.
2. **Desça com a sonda.** Ele toca em duas camadas. A tela mostra profundidade, temperatura, pressão, estado e material. Ele descobre
   que temperatura e pressão aumentam para dentro. No EM, também por que o núcleo é mais denso.
3. **A camada líquida.** Ele procura a camada líquida tocando no corte. A tela explica cada tentativa errada. Ele descobre que só o
   núcleo externo é líquido, que o manto é rocha sólida e que a pressão mantém sólido o núcleo interno.
4. **A crosta de verdade.** Ele troca a crosta ampliada pela escala real. A tela mostra a crosta quase sumindo. Ele descobre como ela é
   fina e que o furo mais fundo ainda está nela. No EM, também como as ondas dos terremotos revelam o interior.

### Perguntas

Copiadas de `lab3d/web/experiencias/anatomia-da-terra/anatomia-da-terra.js` por `node lab3d/ferramentas/ficha.mjs`. Depois de um erro,
o aluno tenta de novo.
<!-- anatomia:totais -->
6º ano: 6 perguntas. EM: 8 perguntas.
<!-- /anatomia:totais -->
<!-- anatomia:perguntas -->
#### Etapa 1 · A Terra por dentro

Abertura: Você vai abrir a Terra e ver as camadas.

6º ano e EM · **Abra a Terra.** *(ação; não conta como pergunta)*

- Recado na tela: Arraste para fora o pedaço que brilha, ou toque em "Abrir a Terra".
- Quando faz: Pronto. Agora dá para ver as camadas.

6º ano e EM · **Em que camada nós pisamos?**

- Recado na tela: Leia os nomes no corte, de fora para dentro.
- **[certa]** Crosta<br>Tela: Isso. A crosta é a camada de fora.
- [errada] Manto superior · `pisa-manto`<br>Tela: Não. O manto fica embaixo da crosta.
- [errada] Núcleo externo · `pisa-nucleo`<br>Tela: Não. O núcleo externo fica muito fundo, a 2.900 km.
- Ordem embaralhada na tela.

6º ano e EM · **Que camada fica bem no centro?**

- **[certa]** Núcleo interno<br>Tela: Isso. O centro fica a 6.371 km de profundidade.
- [errada] Manto inferior · `centro-manto`<br>Tela: Não. O manto inferior fica em volta do núcleo.
- [errada] Núcleo externo · `centro-externo`<br>Tela: Quase. O núcleo externo fica em volta do núcleo interno.
- Ordem embaralhada na tela.

#### Etapa 2 · Desça com a sonda

Abertura: A sonda mede cada camada.

6º ano e EM · **Toque em duas camadas do corte.** *(ação; não conta como pergunta)*

- Recado na tela: Leia os números que aparecem. Compare a temperatura e a pressão.
- Quando faz: Pronto. Você mediu duas camadas.

6º ano e EM · **O que acontece com a temperatura e a pressão quando a sonda desce?**

- Recado na tela: Se precisar, toque de novo no corte e leia os números.
- **[certa]** As duas aumentam<br>Tela: Isso. Quanto mais fundo, mais quente e mais material pesando em cima.
- [errada] A temperatura aumenta, e a pressão diminui · `pressao-diminui`<br>Tela: Não. No fundo há cada vez mais material pesando em cima.
- [errada] A pressão aumenta, e a temperatura diminui · `esfria-fundo`<br>Tela: Não. O centro é o lugar mais quente.
- Ordem embaralhada na tela.

Só EM · **Por que o núcleo é mais denso que o manto?**

- Recado na tela: Toque nas duas camadas e leia do que cada uma é feita.
- **[certa]** Porque é feito de ferro e níquel<br>Tela: Isso. O metal é mais denso que a rocha do manto e se concentrou no centro.
- [errada] Porque é mais quente · `densidade-calor`<br>Tela: Não. O calor sozinho deixaria o material menos denso.
- [errada] Porque é todo sólido · `densidade-solido`<br>Tela: Não. O núcleo externo é líquido e, mesmo assim, é mais denso que o manto.
- Ordem embaralhada na tela.

#### Etapa 3 · A camada líquida

Abertura: Só uma camada da Terra é líquida.

Só 6º ano · **Toque na camada líquida.** *(ação; não conta como pergunta)*

- Recado na tela: Toque nas camadas e leia o estado de cada uma: sólido ou líquido.
- Quando faz: Isso. O núcleo externo é de ferro e níquel derretidos.

Só EM · **As ondas S não atravessam líquidos. Toque na camada que barra essas ondas.** *(ação; não conta como pergunta)*

- Recado na tela: Toque nas camadas e leia o estado de cada uma: sólido ou líquido.
- Quando faz: Isso. O núcleo externo é líquido: as ondas S param ali.

6º ano e EM · **O manto é feito de quê?**

- Recado na tela: Toque no manto e leia.
- **[certa]** Rocha sólida e muito quente<br>Tela: Isso. A rocha é apertada demais para derreter.
- [errada] Lava líquida · `manto-lava`<br>Tela: Não. Muita gente pensa isso. Toque no manto: o estado dele é sólido.
- [errada] Metal derretido · `manto-metal`<br>Tela: Não. O metal derretido está no núcleo externo.
- Ordem embaralhada na tela.

6º ano e EM · **O núcleo interno é o mais quente. Por que ele é sólido?**

- Recado na tela: Toque no centro e veja a pressão.
- **[certa]** A pressão não deixa o ferro derreter<br>Tela: Isso. Todo o peso da Terra aperta o ferro ali.
- [errada] Ele já esfriou · `nucleo-frio`<br>Tela: Não. Toque no centro: a temperatura é a maior de todas.
- [errada] Ele é feito de rocha · `nucleo-rocha`<br>Tela: Não. Ele é de ferro e níquel. Toque no centro e leia do que ele é feito.
- Ordem embaralhada na tela.

#### Etapa 4 · A crosta de verdade

Abertura: Até aqui, a crosta estava 10 vezes mais grossa, para aparecer.

6º ano e EM · **Veja o tamanho real.** *(ação; não conta como pergunta)*

- Recado na tela: Toque em "Ver a crosta em escala real".
- Quando faz: A crosta quase some. Se a Terra fosse um ovo, ela seria mais fina que a casca.

6º ano e EM · **O furo mais fundo já feito tem 12,3 km. Até onde ele chegou?**

- Recado na tela: A crosta dos continentes tem cerca de 35 km.
- **[certa]** Parou antes da metade da crosta<br>Tela: Isso. O furo de Kola, na Rússia, atravessou só 35% da crosta.
- [errada] Passou da metade da crosta · `furo-metade`<br>Tela: Não. A metade de 35 km seria 17,5 km.
- [errada] Chegou ao manto · `furo-manto`<br>Tela: Não. Ali, o manto começa a cerca de 35 km.
- Ordem embaralhada na tela.

Só EM · **Ninguém foi até o núcleo. Como sabemos que ele existe?**

- Recado na tela: Lembre o que barrou as ondas S.
- **[certa]** Pelas ondas dos terremotos<br>Tela: Isso. Elas mudam de velocidade e de caminho em cada camada.
- [errada] Por amostras de furos profundos · `como-furos`<br>Tela: Não. O furo mais fundo nem saiu da crosta.
- [errada] Pela lava dos vulcões, que vem do núcleo · `como-lava`<br>Tela: Não. O magma se forma no manto ou na crosta.
- Ordem embaralhada na tela.
<!-- /anatomia:perguntas -->

Na ação "Toque na camada líquida", tocar em outra camada mostra uma explicação e não envia código:

| Camada tocada | 6º ano | EM |
|---|---|---|
| Crosta | A crosta é rocha fria e dura. O líquido está bem mais fundo. | A crosta é sólida e rígida: faz parte da litosfera. |
| Manto superior | Muita gente acha que o manto é lava. Ele é rocha sólida: quente, mas apertada demais para derreter. | A astenosfera tem fusão parcial pequena, mas as ondas S a atravessam: o manto é sólido. |
| Manto inferior | Ainda é rocha sólida. Quanto mais fundo, maior o peso que aperta a rocha. | As ondas S atravessam o manto inferior. A pressão mantém o silicato sólido. |
| Núcleo interno | É o lugar mais quente, mas é sólido: a pressão não deixa o ferro derreter. | O núcleo interno é sólido: as ondas P mudam de velocidade ali (Lehmann, 1936). |

### Frase final
<!-- anatomia:frase -->
6º ano: "A Terra tem crosta, manto e núcleo. Quanto mais fundo, mais quente. Só o núcleo externo é líquido."

EM: "A Terra tem crosta, manto e núcleo. Só o núcleo externo é líquido, e sabemos disso pelas ondas sísmicas."
<!-- /anatomia:frase -->

### Dados usados

| Dado | Valor na atividade | Fonte |
|---|---|---|
| Crosta | até 35 km no modelo; de 5 a 70 km na janela de explicação | média dos continentes |
| Manto superior | de 35 a 660 km | PREM: Dziewonski e Anderson, 1981 |
| Manto inferior | de 660 a 2.891 km (a tela arredonda para 2.900 nas perguntas) | mesma fonte |
| Núcleo externo | de 2.891 a 5.150 km, líquido | mesma fonte |
| Núcleo interno | de 5.150 a 6.371 km, sólido | mesma fonte |
| Pressão no centro | cerca de 364 GPa | mesma fonte |
| Temperatura no centro | cerca de 5.800 °C | estimativa; fronteira do núcleo interno por Anzellini e outros, 2013 |
| Furo mais fundo | 12,3 km, em Kola, na Rússia; 35% da crosta de 35 km | poço SG-3: 12.262 m |

As temperaturas profundas são estimativas. As cores das camadas são ilustrativas. A crosta aparece 10 vezes mais grossa até a etapa 4,
e a tela avisa.

### Diferenças entre 6º ano e EM

- **Etapas:** 4 nas duas séries.
- **Perguntas:** o EM tem duas a mais: por que o núcleo é mais denso e como sabemos que ele existe.
- **Termos:** só o EM fala em densidade e em ondas S. As fichas das camadas são mais técnicas no EM.
- **Dados:** os mesmos números.
- **Frase final:** uma por série.

### Mensagens para o caderno

`acerto` sai só quando o aluno acerta na primeira tentativa e leva `passo`, o número da etapa. `total` é o número de perguntas,
`certas` conta as certas de primeira, e `erros` traz cada código uma vez só.

Exemplos reais, de um teste automático no EM que errou de propósito:

```json
{"lab":"anatomia-da-terra","evento":"acerto","passo":2}
```

```json
{"lab":"anatomia-da-terra","evento":"fim","certas":3,"total":8,"erros":["centro-manto","densidade-calor","manto-metal","manto-lava","nucleo-frio","nucleo-rocha","como-furos","como-lava"]}
```

### Capturas

| Arquivo | O que mostra | Uso |
|---|---|---|
| `notas/ponte/anatomia/capa.webp` | o globo fechado, com o pedaço que o aluno puxa em destaque | capa do cartão |
| `notas/ponte/anatomia/corte.webp` | a Terra aberta, com as camadas | só depois da etapa 1 |

Crédito: "Modelo 3D do Lab de Humanas. Superfície: Blue Marble, NASA."

### Dúvidas para o caderno

1. Em que matéria do EM esta atividade entra?
2. O 6º ano separa manto superior e inferior na tela. O texto usa as cinco camadas ou só crosta, manto e núcleo?
3. O EM diz "ondas S". O texto apresenta ondas P e S antes?

## Projete o globo

- **Chave e lab:** E11 · `projecoes`
- **Série e matéria do caderno:** 6º ano, a definir; EM, Projeções
- **Ferramenta:** 3D no navegador
- **Situação:** refeita por inteiro, a pedido do professor. O desenho está aprovado (`notas/design/3d-projete-o-globo-2.md`). Todas as etapas
  estão prontas e esperam o teste dele: perguntas e termos ainda podem mudar. A versão publicada é a antiga.
- **Versão e última mudança:** 23/12/2026. Segunda versão completa: 4 etapas no 6º ano e 5 no EM. As perguntas são todas novas.
- **Endereço por série**, a partir de `lab3d/web/experiencias/`: 6º ano, `projecoes/index.html?etapa=projecoes`; EM,
  `projecoes/index.html?etapa=projecoes-m`. Sem o parâmetro, abre a do EM. Link público, só da versão antiga:
  https://jogos.labdehumanas.com.br/lab3d/experiencias/projecoes/?etapa=projecoes (EM: `?etapa=projecoes-m`). As perguntas desta ficha
  não estão nela.
- **Duração (estimada, ainda sem medir com um aluno):** 6º ano, cerca de 15 minutos; EM, cerca de 22.

### O que a aula precisa ensinar antes

Palavras da tela, nas duas séries: globo, Equador, polos, norte, graus, latitude (só o número, como 60°), área, porcentagem, quadrado e
retângulo, bússola, cilindro, cone, plano.

Só no EM: cosseno. Os nomes conforme, equivalente e equidistante aparecem com uma definição curta na própria tela.

A aula não deve contar antes: por que sobram vãos quando o globo é achatado; que a carta esticada muda o rumo; que na África cabem 14
Groenlândias; que o papel deve encostar na região do mapa; que todo mapa plano deforma alguma coisa.

Termos com janela de explicação na atividade:
<!-- projecoes:termos -->
- **Projeção** (6º ano e EM): Regra que leva cada ponto do globo para um lugar no papel.
- **Rumo** (6º ano e EM): A direção da viagem, em graus. O norte é 0°, o leste é 90°, o sul é 180° e o oeste é 270°.
- **Cartógrafo** (6º ano e EM): Pessoa que faz mapas.
<!-- /projecoes:termos -->

### Etapas

1. **Do globo ao papel.** O aluno corta o globo em 12 tiras, achata, mede os vãos e estica até fechar. Ele descobre que a volta da Terra
   diminui até o polo e que fechar os vãos estica o norte. No globo, puxa a linha da Groenlândia como um elástico até o tamanho do Equador.
2. **O mapa do navegador.** Ele traça a rota de Lisboa à Terra Nova, solta o navio e o vê errar por 285 km. Estica um quadrado de mar com
   uma seta e descobre que o ângulo mudou. Estica o mapa também para cima, chega ao de Mercator e o navio chega.
3. **O mapa dos tamanhos.** Ele arrasta a Groenlândia sobre a África, no mapa e no globo. Aperta o mapa até o tamanho ficar certo e chega
   ao de Gall-Peters, que muda as formas.
4. **Onde o papel encosta.** Ele enrola o mapa num cilindro e escolhe entre cilindro, cone e plano para um mapa do Ártico e um da Europa.
   Descobre que o mapa estica menos perto do contato.
5. **O carimbo (só EM).** Ele carimba três círculos iguais no globo e os segue em quatro mapas. Descobre o que é conforme, equivalente,
   equidistante e afilático.

### Perguntas

Copiadas de `lab3d/web/experiencias/projecoes/oficina-etapas.js` por `node lab3d/ferramentas/ficha.mjs`. Depois de um erro, o aluno tenta de
novo.
<!-- projecoes:totais -->
6º ano: 7 perguntas. EM: 10 perguntas.
<!-- /projecoes:totais -->
<!-- projecoes:perguntas -->
#### Etapa 1 · Do globo ao papel

Abertura: Você trabalha numa oficina de mapas. O primeiro pedido parece fácil: passar o globo para uma folha de papel.

6º ano e EM · **Corte o globo.** *(ação; não conta como pergunta)*

- Recado na tela: Ele se abre em 12 tiras, como os gomos de uma laranja.
- Quando faz: Há 500 anos já se fazia assim. Em 1507, o cartógrafo alemão Martin Waldseemüller imprimiu um globo em 12 tiras, para recortar e colar numa bola.

6º ano e EM · **Achate as tiras.** *(ação; não conta como pergunta)*

- Quando faz: Os espaços em rosa são os vãos: pedaços do papel que ficaram vazios, sem nenhum lugar da Terra.

6º ano e EM · **Suba a linha do Equador até perto do Polo Norte.** *(ação; não conta como pergunta)*

- Recado na tela: A linha dá uma volta na Terra. O amarelo é a parte que passa pela Terra. O rosa é a parte que passa pelos vãos.
- Quando faz: No Equador, eram 40 mil km de Terra e nenhum vão. Aqui em cima, são 3 mil km de Terra e 37 mil km de vãos.

6º ano e EM · **Por que os vãos aumentam perto dos polos?**

- Recado na tela: Olhe a linha amarela no globo pequeno. No Equador, ela dava a volta mais larga da Terra. E agora?
- **[certa]** A volta da Terra diminui até o polo, e a largura do papel não<br>Tela: Isso. O papel tem a mesma largura de cima a baixo. Onde a volta da Terra é menor, sobra papel vazio.
- [errada] A Terra é achatada nos polos · `terra-achatada`<br>Tela: Ela é, mas muito pouco: 21 km em 6.378. Uma bola perfeita deixaria os mesmos vãos.
- [errada] O globo foi cortado em poucas tiras · `poucas-tiras`<br>Tela: Não. Com 24 tiras, cada vão fica mais fino, mas há mais vãos. A soma deles é a mesma.
- Ordem embaralhada na tela.

6º ano e EM · **Estique as tiras para os lados, até fechar os vãos.** *(ação; não conta como pergunta)*

- Quando faz: Você criou uma projeção: uma regra que leva cada ponto do globo para o papel. Ela é antiga. Há 1.900 anos, Marino, um geógrafo da cidade de Tiro, no atual Líbano, já desenhava mapas assim.

Só 6º ano · **Puxe o elástico vermelho até ele ficar do tamanho do Equador.** *(ação; não conta como pergunta)*

- Recado na tela: O mapa voltou a ser globo. Quando você fechou os vãos, foi isto que aconteceu com a linha da Groenlândia.
- Quando faz: A linha esticou 2 vezes, e a Groenlândia foi junto. Por isso ela fica larga demais nesse mapa.

Só EM · **Quantas vezes a linha da Groenlândia foi esticada?** *(ação; não conta como pergunta)*

- Recado na tela: O mapa voltou a ser globo. O elástico vermelho passa pelo sul da Groenlândia e mede 20 mil km. O Equador, em amarelo, mede 40 mil km. No mapa, os dois ficaram com a mesma largura.
- Quando faz: Isso. A 60° de latitude, o mapa estica 2 vezes para os lados. A Groenlândia foi junto e ficou larga demais.

#### Etapa 2 · O mapa do navegador

Abertura: Lisboa, há 500 anos. Um capitão vai à Terra Nova, uma ilha do Canadá. O mapa dele foi feito como o seu, esticado para os lados. Ele mede o rumo no mapa e segue sempre essa direção na bússola.

6º ano e EM · **Ligue Lisboa à Terra Nova com uma reta.** *(ação; não conta como pergunta)*

- Recado na tela: Toque em Lisboa e arraste até a Terra Nova.
- Quando faz: O rumo é 281°. O rumo se conta em graus, a partir do norte, no sentido do relógio.

6º ano e EM · **Ponha a bússola em 281° e solte o navio.** *(ação; não conta como pergunta)*

- Recado na tela: Gire a agulha ou digite o número.
- Quando faz: O capitão olhou em volta e só viu água. A Terra Nova ficou 285 km ao norte. É mais do que a distância de Florianópolis a Curitiba.

6º ano e EM · **Refaça a viagem e veja onde o erro começa.** *(ação; não conta como pergunta)*

- Recado na tela: O ponto amarelo mostra onde o capitão achava que estava, pelo mapa. O branco mostra onde o navio estava de verdade.
- Quando faz: O erro começou pequeno e cresceu a viagem inteira. A direção já saiu errada de Lisboa.

6º ano e EM · **Estique este quadrado de mar, como o mapa do capitão fez.** *(ação; não conta como pergunta)*

- Recado na tela: No globo pequeno, os lados do quadrado são iguais, e a seta aponta 45° a partir do norte. Veja o que acontece com ela.
- Quando faz: O quadrado virou retângulo, e a seta deitou: foi de 45° para 63°.

6º ano e EM · **O capitão seguiu o rumo do mapa. O que deu errado?**

- Recado na tela: Pense na seta do quadrado. A reta do capitão estava no mesmo mapa esticado.
- **[certa]** O mapa esticou o mar para os lados e mudou os ângulos<br>Tela: Isso. A reta deitou, como a seta. O capitão navegou para oeste demais e passou ao sul da ilha.
- [errada] Ele não seguiu a rota mais curta · `rota-mais-curta`<br>Tela: É verdade: rumo constante dá uma volta maior. Mesmo assim, com o ângulo certo, ele chega.
- [errada] O norte do mapa não era o do globo · `norte-da-carta`<br>Tela: Não. As linhas de norte a sul estão certas. O que mudou foi a inclinação da reta.
- Ordem embaralhada na tela.

6º ano e EM · **Conserte o mapa: estique também para cima.** *(ação; não conta como pergunta)*

- Recado na tela: Pare quando a Islândia, a ilha em rosa, tiver a mesma forma que tem no globo pequeno.
- Quando faz: A seta voltou a 45°. É como aumentar uma foto: se ela cresce igual para os dois lados, nada entorta. Gerardo Mercator, um cartógrafo nascido na atual Bélgica, publicou um mapa com essa regra em 1569.

6º ano e EM · **O que o mapa de Mercator conservou?**

- Recado na tela: No globo, os dois quadrados são iguais: um no Equador e outro no norte. Compare com os do mapa.
- **[certa]** Os ângulos: as duas setas marcam 45°<br>Tela: Isso. A direção medida no mapa vale no mar. Mas o tamanho mudou: o quadrado do norte ficou com 4 vezes a área do outro.
- [errada] As áreas: os dois quadrados ocupam o mesmo espaço · `mercator-areas`<br>Tela: No globo, sim. No mapa, o do norte ficou bem maior que o do Equador.
- [errada] As distâncias: os lados dos dois quadrados têm a mesma medida · `mercator-distancias`<br>Tela: No globo, sim. No mapa, os lados do quadrado do norte ficaram 2 vezes maiores.
- Ordem embaralhada na tela.

Só EM · **Quanto o mapa de Mercator estica?** *(só leitura)*

- Recado na tela: O fator é 1 ÷ cos(latitude). A 60°, dá 2 para cada lado, e 2 × 2 = 4 vezes a área. No polo, o fator não tem limite, e o mapa é cortado antes dele.

6º ano e EM · **Trace a reta de novo, no mapa novo.** *(ação; não conta como pergunta)*

- Recado na tela: Toque em Lisboa e arraste até a Terra Nova.
- Quando faz: O rumo mudou: agora é 286°.

6º ano e EM · **Ponha a bússola em 286° e solte o navio.** *(ação; não conta como pergunta)*

- Recado na tela: Gire a agulha ou digite o número.
- Quando faz: Agora ele chega. O mapa conservou os ângulos, e o rumo medido no papel valeu no mar.

#### Etapa 3 · O mapa dos tamanhos

Abertura: Agora o pedido vem de uma escola. Ela quer um mapa para comparar o tamanho dos lugares. O de Mercator serve?

6º ano e EM · **Arraste a Groenlândia para cima da África.** *(ação; não conta como pergunta)*

- Recado na tela: A Groenlândia é a ilha em azul. A África é o continente em laranja. No globo pequeno, a ilha anda junto, no tamanho de verdade.
- Quando faz: No mapa, as duas parecem do mesmo tamanho. No globo, cabem 14 Groenlândias na África.

6º ano e EM · **Por que a Groenlândia ficou tão grande no mapa?**

- Recado na tela: A ilha voltou para o lugar dela. Compare os dois quadrados: no globo, eles são iguais.
- **[certa]** Ela fica perto do polo, onde o mapa estica mais<br>Tela: Isso. A África fica no Equador, onde ele quase não estica.
- [errada] O mapa diminuiu a África · `africa-diminuiu`<br>Tela: Não. Olhe o quadrado do Equador: ali, o tamanho quase não muda.
- [errada] O contorno do mapa inclui o mar congelado em volta dela · `mar-congelado`<br>Tela: Não. É o mesmo contorno do globo, só com terra firme.
- Ordem embaralhada na tela.

6º ano e EM · **Aperte o mapa de cima para baixo, até a Groenlândia ficar do tamanho certo.** *(ação; não conta como pergunta)*

- Recado na tela: No globo, ela tem 7% do tamanho da África.
- Quando faz: Este é o mapa de Gall-Peters. O pastor escocês James Gall o mostrou em 1855. Em 1973, o historiador alemão Arno Peters o apresentou de novo, como um mapa mais justo com a África e a América do Sul.

Só 6º ano · **Este mapa acertou os tamanhos. O que ele estragou?**

- Recado na tela: Compare a África e os quadrados do mapa com os do globo pequeno.
- **[certa]** As formas dos lugares<br>Tela: Isso. A África ficou comprida, e os quadrados viraram retângulos.
- [errada] O tamanho dos lugares perto do polo · `peters-polo`<br>Tela: Não. A Groenlândia agora está na proporção certa.
- [errada] Os paralelos, que deixaram de ser linhas retas · `peters-paralelos`<br>Tela: Não. Eles continuam retos. Só o espaço entre eles mudou.
- Ordem embaralhada na tela.

Só EM · **Por que a escolha entre Mercator e Peters também é uma discussão política?**

- Recado na tela: No de Mercator, a Europa e a América do Norte parecem maiores do que são. No de Peters, a África e a América do Sul ganham espaço.
- **[certa]** O tamanho no mapa influencia a importância que damos a cada lugar<br>Tela: Isso. Era o argumento de Peters. Muitos cartógrafos responderam que já havia outros mapas com áreas certas.
- [errada] Só o mapa de Peters usa as medidas corretas dos continentes · `peters-medidas`<br>Tela: Não. Os dois partem das mesmas medidas. Muda a regra que leva o globo para o papel.
- [errada] Mercator aumentou a Europa para mostrar o poder dela · `mercator-intencao`<br>Tela: Não. A regra aumenta tudo o que está longe do Equador, até a Antártida. Ela foi feita para navegar.
- Ordem embaralhada na tela.

#### Etapa 4 · Onde o papel encosta

Abertura: Chegaram dois pedidos de mapas menores: um do Ártico, a região em volta do Polo Norte, e outro da Europa.

6º ano e EM · **Enrole o mapa de Mercator em volta do globo.** *(ação; não conta como pergunta)*

- Quando faz: Enrolado, ele é um cilindro. A linha vermelha é onde o papel encosta no globo. Ali o mapa não estica nada. Longe dela, ele estica cada vez mais.

6º ano e EM · **Escolha o papel para o mapa do Ártico.** *(ação; não conta como pergunta)*

- Recado na tela: Experimente os três e fique com o que menos estica. O Ártico está colorido: verde quer dizer que ele quase não estica.
- Quando faz: O plano encosta no Polo Norte, bem no meio do Ártico.

6º ano e EM · **Agora escolha o papel para o mapa da Europa.** *(ação; não conta como pergunta)*

- Recado na tela: No cone, a barra muda o lugar onde ele encosta.
- Quando faz: O cone encosta no meio da Europa. O matemático Johann Lambert publicou a regra deste mapa em 1772. Curvar as linhas é ideia mais antiga: Ptolomeu, um estudioso de Alexandria, no Egito, já fazia isso por volta do ano 150.

6º ano e EM · **Onde o papel deve encostar?**

- Recado na tela: O plano, que toca o polo, serviu para o Ártico. O cone, que tocou a Europa, serviu para a Europa.
- **[certa]** Na região que o mapa vai mostrar<br>Tela: Isso. Perto do contato, o mapa estica pouco. Pelo papel, a projeção se chama cilíndrica, cônica ou plana (azimutal).
- [errada] No Equador, a maior linha do globo · `contato-equador`<br>Tela: Não. Você viu o Ártico no cilindro: longe do Equador, ele estica muito.
- [errada] No polo, onde os meridianos se encontram · `contato-polo`<br>Tela: Não. Serve para o Ártico, mas a Europa fica longe do contato.
- Ordem embaralhada na tela.

Só 6º ano · **Um site anuncia um mapa-múndi plano sem nenhuma deformação. O que você responde?**

- Recado na tela: Lembre das tiras do começo: o que você precisou fazer para fechar os vãos?
- **[certa]** Não existe: para virar papel, o globo estica ou rasga<br>Tela: Isso. Você viu nas tiras: ou ficam vãos, ou o mapa estica.
- [errada] Existe, se ele for feito com imagens de satélite · `satelite`<br>Tela: Não. A imagem também mostra uma Terra redonda e passa por uma projeção.
- [errada] Existe: é o que mostra os tamanhos certos · `areas-sem-deformar`<br>Tela: Não. Ele acerta os tamanhos, mas você viu a África ficar comprida.
- Ordem embaralhada na tela.

#### Etapa 5 · O carimbo (só EM)

Abertura: A oficina recebeu quatro mapas sem nome. Um carimbo redondo mostra o que cada um conserva.

Só EM · **Carimbe o globo três vezes.** *(ação; não conta como pergunta)*

- Recado na tela: Toque nos três pontos que piscam: no Equador, a 45° e a 60° de latitude.
- Quando faz: No globo, os três círculos são iguais: mesma forma e mesma área.

Só EM · **Abra o Mapa A e o Mapa B e siga os seus carimbos.** *(ação; não conta como pergunta)*

- Recado na tela: O número diz a área de cada carimbo, comparada com a do carimbo do Equador.
- Quando faz: No A, eles continuam redondos e crescem. No B, eles perdem a forma, e a área não muda. Troque de mapa quantas vezes quiser.

Só EM · **Que tipo de projeção é cada um?**

- Recado na tela: Conforme: guarda os ângulos e a forma dos lugares pequenos. Equivalente: guarda as áreas. Equidistante: guarda algumas distâncias.
- **[certa]** A é conforme, e B é equivalente<br>Tela: Isso. A é o de Mercator e guarda os ângulos. B é o de Gall-Peters e guarda as áreas.
- [errada] A é equivalente, e B é conforme · `conforme-equivalente`<br>Tela: Trocou. Equivalente guarda a área: compare o número escrito nos carimbos.
- [errada] A é equidistante, e B é equivalente · `mercator-equidistante`<br>Tela: B está certo. Mas em A a distância muda: os carimbos cresceram.
- Ordem embaralhada na tela.

Só EM · **Este é o Mapa C, o da bandeira da ONU. Meça distâncias nele.** *(ação; não conta como pergunta)*

- Recado na tela: Toque em dois pontos. Meça uma vez a partir do Polo Norte e outra entre duas cidades.
- Quando faz: Você já tem uma medida que bate com a do globo e outra que não bate.

Só EM · **Que distâncias este mapa conserva?**

- Recado na tela: O Polo Norte é o centro do mapa.
- **[certa]** As que partem do centro<br>Tela: Isso. É uma projeção azimutal equidistante, com centro no Polo Norte.
- [errada] As que ligam dois lugares quaisquer · `equidistante-todas`<br>Tela: Não. A medida entre as duas cidades não bateu com a do globo.
- [errada] As que seguem os paralelos · `equidistante-paralelos`<br>Tela: Não. Longe do centro, os paralelos ficam compridos demais.
- Ordem embaralhada na tela.

Só EM · **Abra o Mapa D e siga os carimbos.** *(ação; não conta como pergunta)*

- Recado na tela: O geógrafo Arthur Robinson, dos Estados Unidos, criou este mapa em 1963. O atlas escolar do IBGE usa a projeção dele nos planisférios.
- Quando faz: Desta vez, os carimbos mudam um pouco de forma e um pouco de tamanho.

Só EM · **Por que um atlas escolhe este mapa?**

- Recado na tela: Compare com o Mapa A, em que o carimbo de 60° ficou com 4 vezes a área, e com o B, em que ele perdeu a forma.
- **[certa]** Ele reparte as deformações e não exagera nenhuma: é afilático<br>Tela: Isso. Não guarda ângulos, áreas nem distâncias. Os carimbos se chamam indicatrizes de Tissot, nome do matemático francês que teve a ideia no século XIX.
- [errada] Ele guarda as áreas de todos os países: é equivalente · `robinson-equivalente`<br>Tela: Não. A área escrita nos carimbos muda.
- [errada] Ele guarda as formas de todos os países: é conforme · `robinson-conforme`<br>Tela: Não. Longe do Equador, os carimbos deixam de ser redondos.
- Ordem embaralhada na tela.

Só EM · **Um site anuncia um mapa-múndi plano sem nenhuma deformação. O que você responde?**

- Recado na tela: Lembre das tiras do começo: o que você precisou fazer para fechar os vãos?
- **[certa]** Não existe: para virar papel, o globo estica ou rasga<br>Tela: Isso. Você viu nas tiras: ou ficam vãos, ou o mapa estica.
- [errada] Existe, se ele for feito com imagens de satélite · `satelite`<br>Tela: Não. A imagem também mostra uma Terra redonda e passa por uma projeção.
- [errada] Existe: é o que mostra os tamanhos certos · `areas-sem-deformar`<br>Tela: Não. Ele acerta os tamanhos, mas você viu a África ficar comprida.
- Ordem embaralhada na tela.
<!-- /projecoes:perguntas -->

Na conta da etapa 1 do EM, a resposta certa é 2. Quem digita 20 recebe a dica da divisão (`conta-diferenca`); quem digita 0,5, a da ordem
trocada (`conta-invertida`); outro número envia `conta-esticar`. Ela conta no total de perguntas do evento `fim`, mas não no número acima.

### Frase final
<!-- projecoes:frase -->
6º ano: "Todo mapa plano deforma alguma coisa: Mercator guarda as formas, Gall-Peters guarda as áreas."

EM: "Todo mapa plano deforma alguma coisa: a projeção conforme guarda as formas, e a equivalente guarda as áreas."
<!-- /projecoes:frase -->

### Dados usados

| Dado | Valor na atividade | Fonte |
|---|---|---|
| Volta da Terra no Equador e a 60° | 40 mil km e 20 mil km | esfera de raio 6.371 km |
| Rumo de Lisboa à Terra Nova | 281° no mapa simples, 286° no de Mercator | conta na esfera, conferida por teste |
| Erro do navio com 281° | 285 km ao sul | mesma conta |
| Quadrado de mar a 60° | seta a 45° no globo, 63° no mapa simples, 45° no de Mercator | mesma conta |
| Groenlândia em relação à África | 7% na Terra e em Gall-Peters; 105% em Mercator | contornos Natural Earth 1:50m, fórmulas de Snyder, 1987 |
| Quanto a Europa estica (35° a 70° N) | 2,92 vezes no cilindro; 1,27 no plano; 1,07 no cone encostado a 51° | fórmulas de Snyder, 1987 |
| Quanto o Ártico estica (norte de 66,5°) | 1,04 vez no plano; sem limite no cilindro e no cone | mesmas fórmulas |
| Distâncias no mapa da ONU | Polo Norte a Brasília: 11.800 km no mapa e no globo; Brasília a Sydney: 25.200 no mapa, 14.100 no globo | projeção azimutal equidistante |
| História dos mapas | Marino, cerca do ano 100; Waldseemüller, 1507; Mercator, 1569; Lambert, 1772; Gall, 1855; Robinson, 1963; Peters, 1973 | Snyder, *Flattening the Earth*, 1993; Monmonier, *Rhumb Lines and Map Wars*, 2004; Biblioteca James Ford Bell |

Ilustrativo: o corte, o elástico e o papel que envolve e se abre. A posição final de cada ponto sai das fórmulas. O mapa que o capitão usa
é uma versão simples das cartas da época.

### Diferenças entre 6º ano e EM

- **Etapas:** 4 no 6º ano, 5 no EM. A do carimbo é só do EM.
- **Perguntas:** o EM faz a conta do esticamento, responde sobre a discussão política entre Mercator e Peters e classifica quatro mapas. O 6º
  ano responde o que o mapa de Gall-Peters estragou.
- **Termos:** conforme, equivalente, equidistante, afilático e indicatrizes de Tissot só no EM.
- **Dados:** os mesmos números. O EM vê o fator 1 ÷ cos(latitude).
- **Frase final:** uma para cada série.

### Mensagens para o caderno

`acerto` sai só quando o aluno acerta na primeira tentativa e leva `passo`, o número da etapa. `total` é o número de perguntas,
`certas` conta as certas de primeira, e `erros` traz cada código uma vez só.

```json
{"lab":"projecoes","evento":"acerto","passo":2}
```

```json
{"lab":"projecoes","evento":"fim","certas":2,"total":7,"erros":["poucas-tiras","rota-mais-curta"]}
```

### Capturas

| Arquivo | O que mostra | Uso |
|---|---|---|
| `notas/ponte/projecoes/capa.webp` | o globo com a grade | capa do cartão |

Crédito: "Modelo 3D do Lab de Humanas. Superfície: Blue Marble, NASA. Contornos: Natural Earth."

### Dúvidas para o caderno

1. O texto do EM já ensina cosseno antes desta aula? A tela usa 1 ÷ cos(latitude) num recado, sem cobrar a conta.

## Que horas são lá?

- **Chave e lab:** E9 · `fusos`
- **Série e matéria do caderno:** 6º ano, não tem (a versão do 6.11 fica para depois); EM, Fusos horários
- **Ferramenta:** 3D no navegador
- **Situação:** em revisão. O professor aprovou o método novo em 24/12/2026, e ele foi programado nas duas partes. Falta o teste dele: textos e
  números ainda podem mudar. Não publicada.
- **Versão e última mudança:** 24/12/2026. Atividade refeita. O método tem duas perguntas: mudou de lugar? Passou tempo? Saiu a régua de graus e
  horas; entraram o anel das horas, em volta da Terra, e a fileira das horas, no pé da tela. São 32 telas em sete etapas, um treino e cinco
  assuntos a mais. Todas as perguntas mudaram.
- **Endereço por série**, a partir de `lab3d/web/experiencias/`: EM, `fusos/index.html?etapa=fusos-m`. Parte 2 direto:
  `fusos/index.html?etapa=fusos-m&parte=2`. Só o treino e os assuntos a mais: `fusos/index.html?etapa=fusos-m&treino`. Link público: não tem.
- **Duração (estimada, ainda sem medir com um aluno):** de 15 a 20 minutos por parte. O treino e os assuntos a mais não têm duração fixa.

### O que a aula precisa ensinar antes

Palavras da tela: norte, sul, leste e oeste; Equador; polo Norte; grau; estado; divisa. A tela explica fuso, longitude e Greenwich numa
janela. Ajuda ter feito antes O Sol no céu (o meio-dia e a sombra) e Chamado no mar (ler a longitude), mas a etapa 1 retoma o meio-dia e a etapa 4
retoma a longitude. Contas: soma e subtração até 31 e divisões exatas (360 ÷ 24, com ajuda, e 30, 45 e 75 por 15).

A aula não deve contar antes: que a leste é mais tarde e por quê; que um fuso vale 1 hora; o que fazer quando a conta passa de 24 ou falta hora;
que cada fuso tem 15°; quando se somam os dois lados de Greenwich; por que a ida e a volta de um voo parecem durar tempos diferentes; por que o
limite do fuso faz curva; o que acontece com o calendário na linha da data.

Termos com janela de explicação na atividade:
<!-- fusos:termos -->
- **Fuso horário**: Uma das 24 faixas em que o globo é repartido, de polo a polo. Dentro dela, todos usam a mesma hora.
- **Longitude**: Quantos graus um lugar está a leste ou a oeste de Greenwich. Vai de 0° a 180° para cada lado.
- **Greenwich**: Bairro de Londres por onde passa o meridiano de 0°. As longitudes e os fusos são contados a partir dele.
- **Fuso teórico**: Faixa reta de 15°, de polo a polo. É a que sai da conta da longitude.
- **Fuso legal**: O fuso que vale de verdade. O governo decide por lei, e o limite costuma seguir as divisas.
- **Horário de verão**: O relógio adiantado em 1 hora durante uma parte do ano. A cidade continua no mesmo lugar.
- **Linha internacional da data**: Linha combinada entre os países, perto do meridiano de 180°. A oeste dela, o calendário está um dia à frente.
- **Meio-dia solar**: O momento em que o Sol está mais alto no céu de um lugar. Cada longitude tem o seu.
- **UTC e GMT**: UTC é a hora mundial, a do fuso zero. GMT, a hora média de Greenwich, é o nome antigo. UTC−3 quer dizer 3 horas a menos que no fuso zero.
- **Meridiano central**: A linha no meio de um fuso. É sempre um múltiplo de 15°. A faixa vai 7,5° para cada lado.
<!-- /fusos:termos -->

### Etapas

Parte 1, trocar de lugar:

1. **O Sol chega antes a leste.** O aluno gira a Terra, vê Recife e depois Rio Branco chegarem ao meio-dia e compara a sombra do Hu nas duas cidades.
2. **Um fuso, uma hora.** Ele lê a hora de Brasília e de Londres no anel. O anel se abre e vira a fileira das horas. Ele anda fuso por fuso até
   Londres, Lima e Pequim.
3. **Passou da meia-noite.** Ele atravessa a meia-noite para leste e para oeste e acerta também o dia.
4. **A prova deu a longitude.** Ele reparte 360° em 24 fusos, anda de Greenwich até 45° O e faz contas com longitudes de lados opostos e do mesmo
   lado. Termina com uma questão do Enem 2008.

Parte 2, viajar, mudar a lei e mudar o dia:

5. **A que horas o avião chega?** Ele acerta o relógio pela cidade de chegada e só depois soma o voo. Calcula ida, volta e duração.
6. **Quem escolhe o relógio.** Ele puxa o limite do fuso até a divisa do Rio Grande do Sul, calcula os quatro fusos do Brasil e adianta o relógio de
   Londres no horário de verão.
7. **O dia que sumiu.** Ele refaz a viagem do navio Victoria (1519 a 1522), escolhe onde pôr a linha da data e cruza a linha em Samoa.

Depois do fim, para quem quiser: treino com números sorteados (hora pelo fuso, hora pela longitude, chegada de um voo, duração de um voo, longitude
pela hora, ou tudo misturado), duas questões reais (Enem 2011 PPL e UFU 2023) e cinco assuntos a mais (os trens e a criação dos fusos, o meridiano
central, o meio-dia solar, a meia hora da Índia e a longitude pelo relógio).

### Perguntas

Copiadas de `lab3d/web/experiencias/fusos/etapas.js` e `extras.js` por `node lab3d/ferramentas/ficha.mjs`. O aluno responde andando com os
botões Oeste e Leste, arrastando o alfinete na fileira ou digitando. Depois de um erro, ele tenta de novo na mesma linha da conta. Quem usa "Me ajude" e
acerta de primeira conta como certo. O total não inclui as telas de "Para ir além" nem as do treino, que ficam no fim da lista.
<!-- fusos:totais -->
EM: 21 perguntas, contando as contas.
<!-- /fusos:totais -->
<!-- fusos:perguntas -->
#### Etapa 1 · O Sol chega antes a leste

Abertura: Gire a Terra e descubra quem vê o Sol primeiro.

**Gire a Terra até o Sol ficar no ponto mais alto em Recife.** *(ação; não conta como pergunta)*

- Recado na tela: Em Recife ainda é noite. Gire até o alvo vermelho chegar à linha amarela: nela é meio-dia. Arraste a Terra, ou segure o botão.
- Quando faz: Recife saiu da noite, passou pela manhã e chegou ao meio-dia.

**Continue girando até o meio-dia chegar a Rio Branco.** *(ação; não conta como pergunta)*

- Quando faz: O Sol ficou parado. Quem girou foi a Terra, de oeste para leste.

**Compare a sombra do Hu nas duas cidades.** *(ação; não conta como pergunta)*

- Recado na tela: O Hu está nas duas cidades no mesmo instante. Você olha para o norte: o oeste fica à esquerda, e o leste, à direita. A seta amarela é a luz do Sol chegando.
- Quando faz: Em Rio Branco é meio-dia: o Sol está quase em cima, e a sombra quase some. Em Recife o Sol já desceu para o oeste, e a sombra cresceu para o leste: é de tarde.

**É meio-dia em Rio Branco. Por que em Recife já é de tarde?**

- Recado na tela: Pense em qual das duas passou primeiro pela linha amarela.
- **[certa]** Recife fica a leste e passou diante do Sol antes<br>Tela: Isso. Quem está a leste sai do escuro primeiro.
- [errada] Recife fica a leste, e o Sol ainda vai chegar lá · `leste-mais-cedo`<br>Tela: Não. Você girou a Terra: Recife passou primeiro.
- [errada] Recife fica mais perto do Equador, e lá o Sol anda mais depressa · `latitude-muda-hora`<br>Tela: Não. As duas ficam quase à mesma distância do Equador. O que muda a hora é estar a leste ou a oeste.
- Para o caderno: **Quem está a leste vê o Sol primeiro. Lá é mais tarde.**
- Ordem embaralhada na tela.

#### Etapa 2 · Um fuso, uma hora

Abertura: Leia a hora de dois lugares. Depois ande pelo mapa e veja quanto ela muda.

**Gire a Terra até Brasília marcar 9h.** *(ação; não conta como pergunta)*

- Recado na tela: O anel mostra as 24 horas do dia. O 12h fica no meio do lado claro, e o 0h, no meio do lado escuro. Leve Brasília até a casa de moldura vermelha.
- Quando faz: Brasília saiu do escuro e passou por 6h, 7h e 8h. O anel ficou parado, com a luz.

**Agora leia: que horas são em Londres?** *(conta)*

- Recado na tela: Ache Londres no globo. Siga a faixa clara dela até o anel.
- Hora em Londres **12h**<br>Tela: 12h em Londres e 9h em Brasília, no mesmo instante. Você não fez conta: leu.
  - [errada] 9h · `mesma-hora`<br>Tela: Essa é a hora de Brasília. Leia na faixa de Londres.
- Quando faz: O anel se abriu e virou a fileira das horas. A ordem é a mesma: oeste à esquerda, leste à direita.

**Ande de Brasília até Londres, um fuso por vez.** *(ação com números; não conta como pergunta)*

- Recado na tela: Cada faixa do globo é um fuso horário. Dentro dela, todos usam a mesma hora.
- Toque no lado certo e olhe a fileira. *(ação na cena)*
- Quando faz: Foram 3 fusos para leste: 3 horas a mais.

**Agora ande de Brasília até Lima, no Peru.** *(ação com números; não conta como pergunta)*

- Ache Lima no globo. Ela fica a leste ou a oeste de Brasília? *(ação na cena)*
- Quando faz: Foram 2 fusos para oeste: 2 horas a menos.

**São 9h em Brasília. Que horas são em Pequim, na China?** *(conta)*

- Recado na tela: Pequim fica 11 fusos a leste.
- Hora em Pequim **20h**<br>Tela: 9 + 11 = 20. Em Pequim já é noite.
  - [errada] 22h · `lado-trocado`<br>Tela: Você foi para oeste. Pequim fica a leste: o Sol chegou lá antes.
  - [errada] 19h · `contou-a-saida`<br>Tela: Faltou 1. O primeiro fuso é o vizinho de Brasília, e não o dela.
  - [errada] 11h · `so-a-diferenca`<br>Tela: 11 é o número de fusos. Some às 9h de Brasília.
- Para o caderno: **Um fuso para leste, 1 hora a mais. Um fuso para oeste, 1 hora a menos.**

#### Etapa 3 · Passou da meia-noite

Abertura: Às vezes o caminho atravessa a meia-noite. Aí muda também o dia.

**São 15h em Brasília. Que horas são na Cidade da Guatemala?** *(conta)*

- Recado na tela: Conte os fusos no globo.
- Hora na Guatemala **12h**<br>Tela: 3 fusos para oeste: 15 − 3 = 12h.
  - [errada] 18h · `lado-trocado`<br>Tela: Você somou. A Guatemala fica a oeste: lá é mais cedo.
  - [errada] 11h · `contou-a-saida`<br>Tela: Você contou a faixa de Brasília. Comece pela faixa vizinha.

**São 22h de segunda em São Paulo. Que dia e que horas são em Londres?** *(conta)*

- Ande até Londres e olhe o nome do dia na fileira. *(ação na cena)*
- Agora com números. Some os 3 fusos. 22 + 3 = **25**
- O dia só tem 24 horas. Tire um dia. 25 − 24 = **1h**
  - [errada] 25h · `esqueceu-meia-noite`<br>Tela: O relógio volta para 0 à meia-noite. Tire 24.
- De que dia? **Terça**<br>Tela: 1h de terça.
  - [errada] Segunda · `esqueceu-meia-noite`<br>Tela: Olhe a fileira: você passou pela meia-noite.
  - [errada] Domingo · `lado-trocado`<br>Tela: Para leste é mais tarde: o dia vai para a frente.
- Me ajude: (1) Na fileira, cada pulo é 1 hora: 23h, 0h, 1h. (2) A linha branca é a meia-noite. Depois dela, o dia é outro.

**É 1h de terça em Londres. Que dia e que horas são em Lima?** *(conta)*

- Recado na tela: Lima fica 5 fusos a oeste.
- Hora em Lima **20h**<br>Tela: 1 + 24 = 25, e 25 − 5 = 20h.
  - [errada] 6h · `lado-trocado`<br>Tela: Você somou. Lima fica a oeste: lá é mais cedo.
  - [errada] 4h · `virou-a-conta`<br>Tela: 5 − 1 é a conta ao contrário. De 1h, volte 5 horas.
  - [errada] 21h · `contou-a-saida`<br>Tela: Você contou a faixa de Londres. Comece pela faixa vizinha.
- De que dia? **Segunda**<br>Tela: 20h de segunda.
  - [errada] Terça · `esqueceu-meia-noite`<br>Tela: Olhe a fileira: você voltou pela meia-noite.
  - [errada] Domingo · `voltou-demais`<br>Tela: Só há uma meia-noite no caminho: volte um dia só.
- Para o caderno: **Passou de 24, tire 24: é o dia seguinte. Faltou hora, some 24: é o dia anterior.**

#### Etapa 4 · A prova deu a longitude

Abertura: Muitas questões não dizem o fuso. Dizem só "45° O". Aprenda a passar de graus para fusos.

**Quantos graus tem um fuso?** *(conta)*

- Recado na tela: Você está em cima do polo Norte. A volta na Terra tem 360° e é repartida em 24 fusos iguais.
- Reparta a volta pelos fusos. A faixa azul mostra a sua resposta. 360 ÷ 24 = **15°**<br>Tela: 15° em cada fuso.
  - [errada] 30° · `dividiu-por-12`<br>Tela: Com 30° caberiam só 12 fusos na volta. O dia tem 24 horas.
  - [errada] 24° · `graus-por-hora`<br>Tela: 24 é o número de fusos. A largura é 360 ÷ 24.
- Me ajude: (1) Um quarto da volta tem 90° e 6 fusos. Conte as faixas azuis. (2) Reparta 90 por 6. 6 × 10 = 60, e ainda faltam 30.

**Ande de Greenwich até 45° O.** *(ação com números; não conta como pergunta)*

- Recado na tela: A longitude conta os graus a partir de Greenwich, em Londres. Cada passo seu anda um fuso, de 15°.
- Olhe os graus mudarem no globo. *(ação na cena)*
- Quantos fusos foram? 45 ÷ 15 = **3**<br>Tela: 3 fusos a oeste de Greenwich. Por isso o fuso de Brasília é o −3. A leste, o sinal é +.

**São 9h a 45° O. Que horas são a 30° L?** *(conta)*

- De 45° O até Greenwich são quantos fusos? 45 ÷ 15 = **3**
- E de Greenwich até 30° L? 30 ÷ 15 = **2**
- Que horas são a 30° L? **14h**<br>Tela: 3 + 2 = 5 fusos para leste. 9 + 5 = 14h.
  - [errada] 10h · `longe-greenwich`<br>Tela: Com 1 fuso você para a 30° O, no meio do Atlântico. Siga até Greenwich e continue.
  - [errada] 4h · `lado-trocado`<br>Tela: Você tirou 5 horas. 30° L fica a leste: some.
  - [errada] 12h · `parou-em-greenwich`<br>Tela: 12h é a hora em Greenwich. Ainda faltam 2 fusos.

**São 12h a 30° O. Que horas são a 75° O?** *(conta)*

- Hora a 75° O **9h**<br>Tela: De 2 a 5 são 3 fusos para oeste. 12 − 3 = 9h.
  - [errada] 5h · `somou-mesmo-lado`<br>Tela: Os dois ficam a oeste. Conte só o caminho entre eles.
  - [errada] 15h · `lado-trocado`<br>Tela: 75° O fica mais a oeste: lá é mais cedo.

**Enem 2008 (adaptada). A abertura dos Jogos de Pequim foi às 20h08 de lá. Que horas eram no Amapá?** *(conta)*

- Recado na tela: Pequim usa o fuso +8, e o Amapá, o −3. Algumas provas escrevem UTC+8 e UTC−3.
- Hora no Amapá **9h08**<br>Tela: 8 + 3 = 11 fusos para oeste. 20h08 − 11 horas = 9h08.
  - [errada] 15h08 · `longe-greenwich`<br>Tela: 8 − 3 não chega ao Amapá. De +8 até 0 são 8 fusos, e ainda faltam 3.
  - [errada] 12h08 · `parou-em-greenwich`<br>Tela: Essa é a hora em Greenwich. Ainda faltam 3 fusos até o Amapá.
  - [errada] 7h08 · `lado-trocado`<br>Tela: São 11 fusos, mas para oeste: tire.
  - [errada] 1h08 · `longe-greenwich`<br>Tela: Você somou 5. O Amapá fica a oeste de Pequim, e são 11 fusos.
  - [errada] 4h08 · `lado-trocado`<br>Tela: Você somou 8. O Amapá fica a oeste de Pequim: tire, e tire 11.
- Para o caderno: **Divida a longitude por 15 para achar os fusos. Se Greenwich fica no meio do caminho, some os dois lados.**
- Pausa: Fim da parte 1. Você pode parar aqui: da próxima vez, a atividade oferece a parte 2.

#### Etapa 5 · A que horas o avião chega?

Abertura: Num voo, duas coisas mudam a hora: o lugar e o tempo que passa. Faça uma conta de cada vez.

**Você vai voar de São Paulo a Londres. Acerte o relógio pela hora de Londres e decole.** *(ação com números; não conta como pergunta)*

- Recado na tela: São 22h de segunda em São Paulo. O voo dura 11 horas.
- Mudou de lugar? Ande até Londres. *(ação na cena)*<br>Tela: Relógio certo: 1h de terça.
- Passou tempo? Decole e olhe os dois alfinetes. *(ação na cena)*
- Quando faz: Os dois alfinetes andaram juntos, 11 casas. Londres chegou a 12h de terça, e São Paulo, a 9h.

**Na volta, o avião sai de Londres às 12h de terça e voa 11 horas. Que horas são em São Paulo na chegada?** *(conta)*

- Mudou de lugar? Na saída, em São Paulo são 12 − 3 = **9h**
  - [errada] 15h · `lado-trocado`<br>Tela: São Paulo fica a oeste: tire os 3 fusos.
- Passou tempo? Some o voo. 9 + 11 = **20h**<br>Tela: Chegada às 20h de terça, em São Paulo.
  - [errada] 23h · `esqueceu-fuso`<br>Tela: Esse relógio ainda é o de Londres.

**Um voo sai de São Paulo (−3) às 23h de sexta e dura 10 horas até Nova York (−5). Que dia e que horas são lá na chegada?** *(conta)*

- Recado na tela: Faça as duas perguntas: mudou de lugar? Passou tempo?
- Hora da chegada, em Nova York **7h**<br>Tela: 23 − 2 = 21h. 21 + 10 = 31, e 31 − 24 = 7h.
  - [errada] 9h · `esqueceu-fuso`<br>Tela: 9h é a hora de São Paulo. Falta contar os 2 fusos.
  - [errada] 11h · `lado-trocado`<br>Tela: Você somou os 2 fusos. Nova York fica a oeste de São Paulo.
  - [errada] 21h · `esqueceu-voo`<br>Tela: 21h é a hora de Nova York na saída. Falta somar o voo.
- De que dia? **Sábado**<br>Tela: 7h de sábado, em Nova York.
  - [errada] Sexta · `esqueceu-meia-noite`<br>Tela: Das 21h, com mais 10 horas, você passa pela meia-noite.
  - [errada] Domingo · `voltou-demais`<br>Tela: Só há uma meia-noite no caminho.
- Me ajude: (1) Lugar: de −3 a −5 são 2 fusos para oeste. Em Nova York são 21h na saída. (2) Tempo: conte 10 horas a partir das 21h.

**Pelos relógios, a ida a Londres parece durar 14 horas, e a volta, 8. Os dois voos duram 11. Por quê?**

- Recado na tela: Ida: das 22h às 12h do dia seguinte. Volta: das 12h às 20h.
- **[certa]** A saída e a chegada foram lidas em relógios de cidades diferentes<br>Tela: Isso. Na ida os 3 fusos somam: 3 + 11 = 14. Na volta eles tiram: 11 − 3 = 8.
- [errada] Na ida o vento segura o avião, e na volta empurra · `vento-muda-fuso`<br>Tela: O vento muda minutos. Aqui são 6 horas, e os dois voos duraram 11.
- [errada] Na ida o avião voa contra o giro da Terra · `giro-muda-voo`<br>Tela: Para Londres ele vai no sentido do giro. E o ar gira junto com a Terra.
- Ordem embaralhada na tela.

**Um voo sai de Manaus (−4) às 14h e chega a Brasília (−3) às 18h. Quanto durou?** *(conta)*

- Duração do voo **3 horas**<br>Tela: 14h em Manaus são 15h em Brasília. De 15h a 18h: 3 horas.
  - [errada] 4 horas · `nao-trocou-relogio`<br>Tela: 14h é de Manaus, e 18h é de Brasília. Ponha os dois horários no mesmo relógio.
  - [errada] 5 horas · `fuso-ao-contrario`<br>Tela: O fuso foi para o lado errado. Quando são 14h em Manaus, em Brasília já é mais tarde.
- Me ajude: (1) Lugar: 14h em Manaus são 15h em Brasília. (2) Tempo: no relógio de Brasília, conte as casas de 15h até 18h.
- Para o caderno: **Acerte o relógio na saída. Depois some o voo.**

#### Etapa 6 · Quem escolhe o relógio

Abertura: No mapa, os limites dos fusos fazem curvas. Descubra quem decide.

**Toque num estado cortado por uma linha entre dois fusos.** *(ação; não conta como pergunta)*

- Recado na tela: As linhas brancas grossas separam as faixas retas, de 15° cada uma.
- Quando faz: Esse estado teria duas horas. O Rio Grande do Sul também: 15h em Porto Alegre e 14h em Uruguaiana.

**Puxe a linha até o Rio Grande do Sul inteiro ter a mesma hora.** *(ação com números; não conta como pergunta)*

- Arraste a linha no mapa, ou use os botões. *(ação na cena)*
- Quando faz: A faixa reta é o fuso teórico. A que segue as divisas é o fuso legal: ela vale por lei.

**São 12h em Brasília. Que horas são nos outros três fusos do Brasil?** *(conta)*

- Recado na tela: As cores mostram os fusos legais. O número de cada um é contado a partir de Greenwich.
- Fernando de Noronha (−2) **13h**
  - [errada] 11h · `lado-trocado`<br>Tela: Noronha fica a leste de Brasília: o Sol chega lá antes.
  - [errada] 10h · `sinal-do-fuso`<br>Tela: Você tirou 2 horas das 12h. O −2 é contado de Greenwich. De −3 a −2 é 1 fuso só.
- Manaus (−4) **11h**
  - [errada] 13h · `lado-trocado`<br>Tela: Manaus fica a oeste de Brasília: lá é mais cedo.
  - [errada] 8h · `sinal-do-fuso`<br>Tela: Você tirou 4 horas das 12h. O −4 é contado de Greenwich. De −3 a −4 é 1 fuso só.
- Rio Branco (−5) **10h**<br>Tela: O Brasil tem quatro horas ao mesmo tempo: 13h, 12h, 11h e 10h.
  - [errada] 14h · `lado-trocado`<br>Tela: Rio Branco fica a oeste de Brasília: lá é mais cedo.
  - [errada] 7h · `sinal-do-fuso`<br>Tela: Você tirou 5 horas das 12h. O −5 é contado de Greenwich. De −3 a −5 são 2 fusos.

**É julho, verão em Londres. Adiante o relógio de lá em 1 hora.** *(conta)*

- Recado na tela: É o horário de verão: o relógio adiantado deixa mais luz para o fim da tarde.
- Olhe o alfinete de Londres na fileira e a cidade no globo. *(ação na cena)*<br>Tela: O alfinete andou 1 casa: 13h. A cidade não saiu do lugar.
- Quantas horas separam Londres de Brasília agora? **4 horas**<br>Tela: 9h em Brasília e 13h em Londres. O fuso dá 3 horas, e o horário de verão, mais 1.
  - [errada] 3 horas · `verao-esquecido`<br>Tela: Eram 3 antes. Conte de novo na fileira.
  - [errada] 2 horas · `verao-ao-contrario`<br>Tela: O relógio de Londres se adiantou: a distância cresceu.

**Recife fica a 35° O, no fuso teórico −2, mas a lei usa o −3. A prova pergunta a hora legal em Recife. Que fuso você usa?**

- **[certa]** O −3, porque a hora legal vem da lei<br>Tela: Isso. Recife usa a mesma hora de Brasília.
- [errada] O −2, porque 35° O fica mais perto de 30° O · `usou-o-teorico`<br>Tela: Essa conta dá o fuso teórico. A pergunta é sobre a hora legal.
- [errada] O −2 no horário de verão e o −3 no resto do ano · `verao-muda-fuso`<br>Tela: O Brasil não tem mais horário de verão desde 2019, e o Nordeste já não usava antes.
- Para o caderno: **A longitude dá o fuso teórico. A lei dá a hora do relógio.**
- Ordem embaralhada na tela.

#### Etapa 7 · O dia que sumiu

Abertura: Em 1519, cinco navios saíram da Espanha para o oeste, em volta do mundo. Três anos depois, faltava um dia no diário de bordo.

**Refaça a viagem e descubra quem errou o dia.** *(ação com números; não conta como pergunta)*

- Recado na tela: Em 9 de julho de 1522, só o navio Victoria voltava. Ele parou em Cabo Verde. No diário de Antonio Pigafetta, que ia a bordo, era quarta-feira. Em terra, era quinta.
- Navegue sempre para oeste. Olhe o relógio do navio na fileira. *(ação na cena)*
- Quando faz: Ninguém errou. Cada fuso para oeste tirou 1 hora do relógio do navio. 24 fusos tiraram um dia.

**O mundo precisa de uma linha em que o calendário mude de dia. Onde ela atrapalha menos?**

- Recado na tela: Escolha um lugar e veja o que acontece dos dois lados.
- [errada] No meio do Atlântico · `linha-separa-vizinhos`<br>Tela: Brasil e Europa ficariam sempre em dias diferentes. Há muita gente e muito comércio entre os dois lados.
- [errada] No meio da Ásia · `linha-separa-vizinhos`<br>Tela: A linha cortaria oito países. A China teria dois dias ao mesmo tempo.
- **[certa]** No meio do Pacífico<br>Tela: Isso. A 180°, ela passa quase só por mar. É a linha internacional da data.
- Ordem fixa na tela.

**Voe de Apia, em Samoa, a Pago Pago, na Samoa Americana.** *(conta)*

- Recado na tela: São 10h de segunda em Apia. O voo dura 40 minutos, para leste, e cruza a linha da data.
- Cruze a linha. *(ação na cena)*<br>Tela: Em Pago Pago são 10h40.
- De que dia? **Domingo**<br>Tela: 10h40 de domingo. A hora do relógio não mudou.
  - [errada] Terça · `data-trocada`<br>Tela: A leste da linha, o calendário está um dia atrás. Volte um dia.
  - [errada] Segunda · `so-a-hora`<br>Tela: Os dois lados da linha estão em dias diferentes. O dia precisa mudar.
- Quando faz: Cruzou para leste, volte um dia. Cruzou para oeste, pule um dia.

**Em 2011, Samoa ficava do outro lado da linha. Passe o país para o lado da Austrália e da Nova Zelândia.** *(conta)*

- Recado na tela: Samoa faz comércio com as duas. Mas, quando lá já era sexta, em Samoa ainda era quinta.
- É quinta, 29 de dezembro de 2011. *(ação na cena)*<br>Tela: À meia-noite, Samoa trocou de lado.
- Que dia veio depois da quinta, 29, em Samoa? **Sábado, 31**<br>Tela: A sexta-feira, 30, não existiu em Samoa. Desde então, o país trabalha nos mesmos dias que os dois vizinhos.
  - [errada] Sexta, 30 · `so-a-hora`<br>Tela: Seria o normal. Mas, à meia-noite, os vizinhos já iam entrar no sábado.
  - [errada] Quarta, 28 · `data-trocada`<br>Tela: Samoa foi para o lado que está um dia à frente: o calendário avança.

**Um voo sai de Auckland, na Nova Zelândia (+12), às 6h de segunda. São 9 horas para leste, até Honolulu, no Havaí (−10). Que dia e que horas são lá na chegada?** *(conta)*

- Recado na tela: Pela linha da data, são 2 fusos para leste.
- Hora da chegada, em Honolulu **17h**<br>Tela: 6 + 2 = 8h. 8 + 9 = 17h.
  - [errada] 15h · `esqueceu-fuso`<br>Tela: 15h é a hora de Auckland. Faltam os 2 fusos.
  - [errada] 13h · `lado-trocado`<br>Tela: Você tirou os 2 fusos. Honolulu fica a leste: some.
  - [errada] 8h · `esqueceu-voo`<br>Tela: 8h é a hora de Honolulu na saída. Falta somar o voo.
- De que dia? **Domingo**<br>Tela: 17h de domingo. Pelo calendário, você chegou antes de sair.
  - [errada] Segunda · `so-a-hora`<br>Tela: Você cruzou a linha da data para leste. Volte um dia.
  - [errada] Terça · `data-trocada`<br>Tela: Para leste, a linha faz o calendário voltar, e não pular.
- Me ajude: (1) Lugar: 2 fusos para leste. Às 6h de Auckland, o relógio de Honolulu marca 8h. (2) Você cruzou a linha para leste: volte um dia. (3) Tempo: conte 9 horas a partir das 8h.
- Para o caderno: **Uma volta inteira muda o dia. A linha da data acerta o calendário.**

#### Para ir além · Por que criaram os fusos

Abertura: Antes dos fusos, cada cidade acertava o relógio pelo próprio Sol. Veja o problema que isso deu nos trens.

**Quantos minutos o Sol leva para passar por 1 grau?** *(conta)*

- Recado na tela: Um fuso tem 15° e vale 1 hora, que são 60 minutos. No globo, cada risco é 1 grau.
- Reparta 60 minutos por 15 graus. 60 ÷ 15 = **4 min**<br>Tela: 4 minutos para cada grau.
  - [errada] 1 min · `um-minuto-por-grau`<br>Tela: Com 1 minuto por grau, 15° levariam 15 minutos. Eles levam 60.
- Me ajude: (1) 15 × 2 = 30. Dobre: 15 × ? = 60.

**Pelo Sol, quantos minutos separam o Rio de São Paulo?** *(conta)*

- Recado na tela: Rio: 43° O. São Paulo: 47° O.
- Quantos graus? 47 − 43 = **4°**
  - [errada] 90° · `somou-mesmo-lado`<br>Tela: As duas ficam a oeste: tire uma da outra.
- Quantos minutos? 4 × 4 = **16 min**<br>Tela: No Rio o Sol chega 16 minutos antes.
  - [errada] 4 min · `um-minuto-por-grau`<br>Tela: 4 é o número de graus. Cada grau leva 4 minutos.

**O trem sai do Rio às 8h e viaja 12 horas até São Paulo. Marque a chegada nos dois relógios.** *(ação com números; não conta como pergunta)*

- Recado na tela: Por volta de 1880, cada cidade tinha a hora do próprio Sol.
- Na chegada, o relógio do Rio marca 8 + 12 = **20h**
- No mesmo instante, o de São Paulo marca **19h44**<br>Tela: O trem não atrasou. Os relógios é que eram diferentes.
  - [errada] 20h · `mesmo-relogio`<br>Tela: Cada cidade segue o próprio Sol. São Paulo fica 4° a oeste do Rio.
  - [errada] 20h16 · `lado-trocado`<br>Tela: São Paulo fica a oeste: lá é mais cedo. Tire os 16 minutos.

**O trem passa por 20 cidades. Escolha o relógio que vai para a tabela de horários.** *(ação; não conta como pergunta)*

- Recado na tela: Cada botão é o relógio de uma cidade, todos no mesmo instante.
- Quando faz: Nenhum relógio serve para todas. As ferrovias precisavam de uma hora combinada. Em 1884, representantes de 25 países se reuniram em Washington, e 22 escolheram o meridiano de Greenwich como 0°. É dele que se contam os fusos. O Brasil e a França não votaram nem a favor nem contra.

#### Para ir além · Quando a divisão não é exata

Abertura: Porto Alegre fica a 51° O, e 51 não é múltiplo de 15. Descubra em que fuso ela cai.

**Em que fuso cai Porto Alegre, a 51° O?** *(conta)*

- Recado na tela: Cada fuso tem uma linha no meio, o meridiano central: 0°, 15°, 30°, 45°, 60°...
- Qual meridiano central está mais perto de 51° O? **45° O**<br>Tela: São 6° até 45° O.
  - [errada] 60° O · `meridiano-errado`<br>Tela: De 51 a 60 são 9°. De 51 a 45 são 6°.
  - [errada] 30° O · `meridiano-errado`<br>Tela: De 51 a 30 são 21°. Há outro mais perto.
- Então o fuso é **−3**<br>Tela: 45 ÷ 15 = 3. O fuso −3 vai de 37,5° O a 52,5° O: 7,5° para cada lado da linha do meio.
  - [errada] +3 · `lado-trocado`<br>Tela: O número está certo. A oeste de Greenwich o fuso é negativo.
  - [errada] −4 · `meridiano-errado`<br>Tela: O −4 é contado de 60° O. O meridiano mais perto é 45° O.

#### Para ir além · O Sol e o relógio

Abertura: O fuso legal pode adiantar ou atrasar o relógio em relação ao Sol. Meça em dois lugares.

**A que horas, pelo relógio, o Sol chega ao ponto mais alto em Uruguaiana?** *(conta)*

- Recado na tela: Ela fica a 57° O e usa a hora do meridiano de 45° O. Agora são 12h no relógio, e a linha amarela está em 45° O.
- Quantos graus a linha amarela ainda vai andar? 57 − 45 = **12°**
  - [errada] 102° · `somou-mesmo-lado`<br>Tela: Os dois ficam a oeste: tire um do outro.
- Quantos minutos? 12 × 4 = **48 min**
  - [errada] 12 min · `um-minuto-por-grau`<br>Tela: Cada grau leva 4 minutos, e não 1.
- O Sol está no ponto mais alto quando o relógio marca **12h48**<br>Tela: 12h48. Esse é o valor médio: ele varia até 16 minutos durante o ano.
  - [errada] 11h12 · `lado-trocado`<br>Tela: Uruguaiana fica a oeste do meridiano. O Sol chega depois, e não antes.

**A China usa uma hora só, a do meridiano de 120° L. A que horas o Sol fica no ponto mais alto em Kashgar?** *(conta)*

- Recado na tela: Kashgar fica a 76° L, no oeste do país. Cada grau são 4 minutos.
- Hora no relógio de Kashgar **14h56**<br>Tela: 44° × 4 = 176 minutos, ou 2h56. O Sol chega ao ponto mais alto às 14h56.
  - [errada] 9h04 · `lado-trocado`<br>Tela: Kashgar fica a oeste do meridiano de 120° L. O Sol chega depois.
  - [errada] 12h44 · `um-minuto-por-grau`<br>Tela: 44 são os graus. Cada grau leva 4 minutos.
- Me ajude: (1) De 76 a 120 são 44 graus. (2) 44 é 15 + 15 + 14. São 2 horas, mais 14 × 4 minutos.

#### Para ir além · O fuso de meia hora

Abertura: A Índia inteira usa a hora de um meridiano só, o de 82,5° L.

**Que fuso dá o meridiano de 82,5° L?** *(conta)*

- Divida por 15. 82,5 ÷ 15 = **5,5**
  - [errada] 5 · `esqueceu-a-sobra`<br>Tela: 5 × 15 = 75. Ainda sobram 7,5°, que são meio fuso.
- O que são 5,5 horas? **5h30**<br>Tela: +5h30. A linha cai no limite entre dois fusos, e a lei ficou com a meia hora.
  - [errada] 5h50 · `decimal-minuto`<br>Tela: O 0,5 é meia hora, e meia hora tem 30 minutos.
  - [errada] 5h05 · `decimal-minuto`<br>Tela: O 0,5 é metade de uma hora, e não 5 minutos.

#### Para ir além · A longitude pelo relógio

Abertura: No mar não há placa nem divisa. No século XVIII, os navios passaram a achar a longitude com um relógio.

**Para você, no barco, é meio-dia. O relógio com a hora de Greenwich marca 15h. Qual é a sua longitude?** *(conta)*

- Quantas horas de diferença? 15 − 12 = **3 horas**
- Quantos graus? Cada fuso tem 15°. 3 × 15 = **45°**
  - [errada] 3° · `horas-sem-graus`<br>Tela: 3 é o número de fusos. Cada um tem 15°.
  - [errada] 225° · `multiplicou-relogio`<br>Tela: Você multiplicou 15 por 15h. Use só a diferença: 3 horas.
- De que lado de Greenwich você está? **Oeste**<br>Tela: Em Greenwich é mais tarde, então você está a oeste: 45° O.
  - [errada] Leste · `lado-trocado`<br>Tela: Em Greenwich já são 15h, mais tarde que aí. Quem está a leste está mais tarde.
- Quando faz: John Harrison, relojoeiro inglês, fez um relógio que não se atrasava com o balanço do mar. Com ele, os navios passaram a achar a longitude assim.

#### Treino · Questões de prova

Abertura: Questões reais, com o texto encurtado.

**Enem 2011 PPL (adaptada). Uma família sai de Porto Alegre de carro às 8h de 1º de janeiro, durante o horário de verão, e viaja 56 horas até Belém. A que horas chega?** *(conta)*

- Recado na tela: Na época, Porto Alegre adiantava o relógio no verão, e Belém não. Fora do verão, as duas usavam a mesma hora.
- O que mudou? **O lugar e o tempo**
- Hora da chegada **15h**
  - [errada] 16h · `verao-esquecido`<br>Tela: 16h é a hora de Porto Alegre, adiantada. Belém está 1 hora atrás.
  - [errada] 17h · `lado-trocado`<br>Tela: O relógio de Porto Alegre está adiantado. Em Belém é mais cedo.
- De que dia? **Dia 3**<br>Tela: Lugar: na saída, 8h em Porto Alegre são 7h em Belém. Tempo: 56 horas são 2 dias e 8 horas. 7h mais 8 horas: 15h do dia 3.
- Me ajude: (1) Lugar: na saída, 8h em Porto Alegre são 7h em Belém. (2) Tempo: 56 horas são 2 dias e 8 horas. (3) 7h mais 8 horas: 15h do dia 3.

**UFU 2023 (adaptada). Um avião sai de Wellington, na Nova Zelândia (+12), às 6h de segunda e voa 10 horas para leste, até Honolulu, no Havaí (−10). A que horas chega?** *(conta)*

- Recado na tela: A linha internacional da data fica no caminho.
- O que mudou? **O lugar e o tempo**
- Hora da chegada **18h**
  - [errada] 16h · `esqueceu-fuso`<br>Tela: 16h é a hora de Wellington. De +12 a −10, passando pela linha da data, são 2 fusos para leste.
  - [errada] 14h · `lado-trocado`<br>Tela: Honolulu fica 2 fusos a leste: some.
  - [errada] 8h · `esqueceu-voo`<br>Tela: 8h é a hora de Honolulu na saída. Falta somar o voo.
- De que dia? **Domingo**<br>Tela: Lugar: 2 fusos para leste, 8h. Cruzou a linha: é domingo. Tempo: 8 + 10 = 18. 18h de domingo.
- Me ajude: (1) Lugar: 2 fusos para leste, 8h. Cruzou a linha: é domingo. (2) Tempo: 8 + 10 = 18. (3) 18h de domingo.
<!-- /fusos:perguntas -->

### Frase final
<!-- fusos:frase -->
EM: "Mudou de lugar? Conte os fusos: para leste, some; para oeste, tire. Passou tempo? Some as horas."
<!-- /fusos:frase -->

### Dados usados

| Dado | Valor na atividade | Fonte |
|---|---|---|
| Repartição da volta | 360° em 24 fusos: 15° por fuso, 1 hora por fuso, 4 minutos por grau | conta |
| Fusos legais usados nas contas | Brasília, São Paulo e Recife −3; Manaus −4; Rio Branco, Lima e Nova York −5; Cidade da Guatemala −6; Fernando de Noronha −2; Cabo Verde −1; Londres 0; Pequim +8; Auckland +12; Apia +13; Pago Pago −11; Honolulu −10 | base de fusos da IANA, sem horário de verão |
| Longitudes | Recife 35° O, Rio Branco 68° O, Rio de Janeiro 43° O, São Paulo 47° O, Porto Alegre 51° O, Uruguaiana 57° O, Kashgar 76° L | Natural Earth 1:10m, arredondadas para o grau |
| Fusos legais do Brasil | −2, −3, −4, −5 | Decreto 2.784/1913 e Lei 12.876/2013 |
| Horário de verão no Brasil | acabou em 2019 | Decreto 9.772/2019 |
| Diferença entre Londres e Brasília | 3 horas; 4 no verão de Londres | base de fusos da IANA |
| Duração dos voos | São Paulo a Londres, 11 horas; São Paulo a Nova York, 10; Manaus a Brasília, 3; Apia a Pago Pago, 40 minutos; Auckland a Honolulu, 9 | tempos das companhias, arredondados |
| Viagem do Victoria | saída da Espanha em 1519; Cabo Verde em 9 de julho de 1522, quarta-feira a bordo e quinta em terra | diário de Antonio Pigafetta (Projeto Gutenberg, 74723) |
| Linha da data em outro lugar | 105° L corta oito países; 180° passa quase só por mar | Natural Earth |
| Samoa | sem a sexta-feira 30/12/2011; de −11 para +13 | notícias de dezembro de 2011 e base de fusos da IANA |
| Escolha de Greenwich (Para ir além) | 25 países, 22 votos a favor, 1 contra (São Domingos), Brasil e França se abstiveram | atas da Conferência Internacional do Meridiano, Washington, 1884 (Projeto Gutenberg, 17759) |
| Meio-dia solar em Uruguaiana e em Kashgar (Para ir além) | 12h48 e 14h56 | conta; varia até 16 minutos no ano |
| Limites dos estados e países, linha da data | contornos na cena | IBGE e Natural Earth |

O Sol não aparece na cena: um aviso diz de que lado vem a luz. A luz é a de um equinócio. No horário de verão de Londres, é a de julho, e em Samoa, a de
30 de dezembro. As sombras do Hu são calculadas para cada cidade. O anel das horas é um mostrador, como o de um relógio. Cidades, navio, trem e avião são
símbolos. Ilustrativo: em algumas etapas, a noite foi clareada para o mapa aparecer; a rota do Victoria é aproximada; a viagem de trem de 12 horas é um
exemplo; a linha da data antes de 2011 é aproximada perto de Samoa.

### Diferenças entre 6º ano e EM

Só existe a versão do EM.

### Mensagens para o caderno

`acerto` sai só quando o aluno acerta na primeira tentativa e leva `passo`, o número da etapa, de 1 a 7. Uma conta com várias linhas vale uma
pergunta. `total` é o número de perguntas, `certas` conta as certas de primeira, e `erros` traz cada código uma vez só. Andar para o lado errado também
manda `lado-trocado`, mesmo nas telas que não valem pergunta. Quem abre direto na parte 2 recebe o total só da parte 2, que é 11. `fim` sai no fim da
etapa 7, antes da frase final e do treino. Quem para na parte 1 não manda `fim`.

```json
{"lab":"fusos","evento":"acerto","passo":2}
```

```json
{"lab":"fusos","evento":"fim","certas":15,"total":21,"erros":["longe-greenwich","lado-trocado"]}
```

O treino e os assuntos a mais mandam uma mensagem à parte, que não entra na nota. No treino, `tipo` é `misturado`, `fuso`, `longitude`, `chegada`,
`duracao`, `lugar` ou `provas`; nos assuntos a mais, `trens`, `meridiano`, `sol`, `india` ou `barco`. Além dos códigos das perguntas, o treino usa
`treino-mudou`, para quem erra se mudou o lugar ou o tempo; `treino-dia`, para o dia errado nas questões de prova; e `treino-outro`, para um erro sem
explicação própria.

```json
{"lab":"fusos","evento":"treino","tipo":"chegada","certa":false,"erro":"esqueceu-fuso"}
```

### Capturas

A definir, depois do teste do professor.

### Dúvidas para o caderno

1. O texto da aula de fusos ainda não chegou. A tela fala em fuso −3 e explica UTC e GMT numa janela só, na questão do Enem. O caderno usa qual?
2. O caderno chama a faixa reta de fuso teórico e a que segue as divisas de fuso legal, como a tela?
3. O caderno pode usar as mesmas duas perguntas da tela ("Mudou de lugar? Passou tempo?") nas contas dele?

## Elementos da paisagem

- **Chave e lab:** 6.1 · `paisagem`
- **Série e matéria do caderno:** 6º ano, Paisagem: elementos naturais e culturais; EM, A ciência geográfica
- **Ferramenta:** 3D no navegador (vista de 360 graus)
- **Situação:** publicada
- **Versão e última mudança:** 23/12/2026. "Segundo plano" no EM e códigos de erro, a pedido do caderno. Em 22/12/2026, alternativas novas na última pergunta do 6º ano. O site ainda mostra a versão de 10/12/2026.
- **Endereço por série**, a partir de `lab3d/web/experiencias/`: 6º ano, `paisagem/panorama.html?etapa=paisagem`; EM,
  `paisagem/panorama.html?etapa=paisagem-m`. Link público:
  https://jogos.labdehumanas.com.br/lab3d/experiencias/paisagem/panorama.html?etapa=paisagem (EM: `?etapa=paisagem-m`)
- **Duração (estimada, ainda sem medir com um aluno):** 6º ano, cerca de 8 minutos; EM, cerca de 9.
- **Junto com o Luanti:** esta atividade é o espaço de integração. As duas do vale, Natural ou cultural e Os planos da paisagem, vêm
  depois.

### O que a aula precisa ensinar antes

Palavras da tela, nas duas séries: paisagem, mirante, serra, mata, milharal, pinheiral. No 6º ano: "o que a natureza fez", "o que as
pessoas fizeram", perto, meio e longe.

Só no EM: elementos naturais e culturais, primeiro plano, segundo plano, fundo, ponto de observação, espaço geográfico, lugar,
silvicultura.

A aula não deve contar antes: que o pinheiral foi plantado; que da ponte aparece uma cachoeira escondida do mirante; que a ponte muda de
plano quando o aluno muda de lugar.

Termos com janela de explicação na atividade:
<!-- paisagem:termos -->
Não tem.
<!-- /paisagem:termos -->

### Etapas

1. **Do mirante.** O aluno gira a vista, ouve os sons, marca elementos e diz em que plano cada um está. A tela acende na paisagem os
   elementos certos e põe o nome neles. Ele descobre que a paisagem se vê e se ouve, que natureza e obra humana aparecem juntas e
   que ela está sempre em movimento.
2. **Da ponte.** Ele desce até a ponte e compara com a vista do mirante numa janela pequena. A tela mostra a cachoeira, que antes não
   aparecia. Ele descobre que a paisagem depende do lugar de onde se olha.

A tela não usa a palavra "etapa": conta "Pergunta 1 de 9".

### Perguntas

Copiadas de `lab3d/web/experiencias/paisagem/panorama.js` por `node lab3d/ferramentas/ficha.mjs`. O aluno marca, toca em "Conferir" e
corrige até acertar.
<!-- paisagem:totais -->
6º ano: 9 perguntas. EM: 9 perguntas.
<!-- /paisagem:totais -->
<!-- paisagem:perguntas -->
#### Etapa 1 · Do mirante

Abertura: não tem

Só 6º ano · **Quais destes sons vêm da natureza?**

- Pergunta `sons`; marcar todas as certas.
- Recado na tela: Toque em ▶ ou nas ondas para ouvir. Marque todos.
- **[certa]** A água do rio
- **[certa]** Os pássaros
- [errada] O sino da igreja · `som-cultural`<br>Tela: O sino foi feito e é tocado por pessoas.
- [errada] O motor do caminhão · `som-cultural`<br>Tela: O caminhão e a estrada foram feitos por pessoas.
- Quando acerta: A paisagem é tudo o que você vê, ouve e sente de um lugar.
- Ordem fixa na tela.

Só 6º ano · **Marque o que a natureza fez.**

- Pergunta `natural`; marcar todas as certas.
- Recado na tela: Você também pode tocar na paisagem.
- **[certa]** O rio
- **[certa]** A serra
- **[certa]** A mata
- [errada] A estrada · `cultural-como-natural`<br>Tela: A estrada foi feita por pessoas.
- [errada] As casas · `cultural-como-natural`<br>Tela: As casas foram construídas por pessoas.
- Se faltar uma certa: Ainda falta algo que a natureza fez.
- Quando acerta: O rio, a serra e a mata estavam aqui antes das pessoas.
- Ordem fixa na tela.

Só 6º ano · **Marque o que as pessoas fizeram.**

- Pergunta `cultural`; marcar todas as certas.
- Recado na tela: Cuidado: nem tudo o que é verde nasceu sozinho.
- **[certa]** O milharal
- **[certa]** A igreja
- **[certa]** A estrada
- [errada] A mata · `mata-plantada`<br>Tela: A mata nasceu sozinha.
- **[certa]** O pinheiral · `pinheiral-natural`<br>Tela: se faltar marcar: O pinheiral parece mata, mas foi plantado em fileiras.
- Quando acerta: Na paisagem, o que a natureza fez e o que as pessoas fizeram aparecem juntos.
- Ordem fixa na tela.

Só 6º ano · **Perto, no meio ou longe?**

- Pergunta `planos`; uma escolha por linha, entre Perto, Meio, Longe.
- Recado na tela: Toque no nome para ver onde está.
- **[certa]** A cerca do mirante: Perto
- **[certa]** As casas: Meio
- **[certa]** A serra: Longe
- Se trocar o plano · `planos-trocados`
- Quando acerta: Perto, meio e longe: os três planos da paisagem vista do mirante.
- Ordem fixa na tela.

Só 6º ano · **O que se move nesta paisagem?**

- Pergunta `movimento`; marcar todas as certas.
- Recado na tela: Olhe com calma. Marque todos.
- **[certa]** A água do rio
- **[certa]** Os carros na estrada
- **[certa]** As nuvens e as sombras delas
- **[certa]** Os urubus no céu
- [errada] A serra · `relevo-em-movimento`<br>Tela: A serra também muda, mas tão devagar que leva milhões de anos.
- Se faltar uma certa: Mais alguma coisa se mexe. Olhe o céu e a estrada.
- Quando acerta: A paisagem muda ao longo do dia e do ano.
- Ordem fixa na tela.

Só EM · **Quais destes sons vêm de elementos naturais?**

- Pergunta `sons`; marcar todas as certas.
- Recado na tela: Toque em ▶ ou nas ondas para ouvir. Marque todos os naturais.
- **[certa]** A água do rio
- **[certa]** Os pássaros
- [errada] O sino da igreja · `som-cultural`<br>Tela: O sino foi feito e é tocado por pessoas.
- [errada] O motor do caminhão · `som-cultural`<br>Tela: Motor e estrada são produção humana.
- Quando acerta: A paisagem reúne o que os sentidos percebem de um lugar: formas, cores, sons e cheiros.
- Ordem fixa na tela.

Só EM · **Marque os elementos naturais.**

- Pergunta `natural`; marcar todas as certas.
- Recado na tela: Formados sem intervenção humana. Você também pode tocar na paisagem.
- **[certa]** O rio
- **[certa]** A serra
- **[certa]** A mata
- [errada] A estrada · `cultural-como-natural`<br>Tela: A estrada foi aberta pela sociedade: é cultural.
- [errada] As casas · `cultural-como-natural`<br>Tela: As casas são construções: elemento cultural.
- Se faltar uma certa: Ainda falta um elemento natural.
- Quando acerta: Rio, serra e mata se formaram sem intervenção humana.
- Ordem fixa na tela.

Só EM · **Marque os elementos culturais.**

- Pergunta `cultural`; marcar todas as certas.
- Recado na tela: Construídos ou modificados pela sociedade. Atenção às áreas verdes.
- **[certa]** O milharal
- **[certa]** A igreja
- **[certa]** A estrada
- [errada] A mata · `mata-plantada`<br>Tela: A mata nativa se formou sem plantio.
- **[certa]** O pinheiral · `pinheiral-natural`<br>Tela: se faltar marcar: O pinheiral é silvicultura: pinus plantado em fileiras.
- Quando acerta: Elementos naturais e culturais aparecem juntos na mesma paisagem.
- Ordem fixa na tela.

Só EM · **Em que plano está cada elemento?**

- Pergunta `planos`; uma escolha por linha, entre Primeiro plano, Segundo plano, Fundo.
- Recado na tela: Toque no elemento da linha para vê-lo na paisagem.
- **[certa]** A cerca do mirante: Primeiro plano
- **[certa]** As casas: Segundo plano
- **[certa]** A serra: Fundo
- Se trocar o plano · `planos-trocados`
- Quando acerta: Primeiro plano, segundo plano e fundo organizam o que se vê do ponto de observação.
- Ordem fixa na tela.

Só EM · **O que está em movimento nesta paisagem?**

- Pergunta `movimento`; marcar todas as certas.
- Recado na tela: Observe por alguns segundos antes de marcar.
- **[certa]** A água do rio
- **[certa]** Os carros na estrada
- **[certa]** As nuvens e as sombras delas
- **[certa]** Os urubus no céu
- [errada] A serra · `relevo-em-movimento`<br>Tela: O relevo também muda, mas em milhões de anos (erosão).
- Se faltar uma certa: Algo mais está em movimento. Observe o céu e a estrada.
- Quando acerta: A paisagem muda ao longo do dia e do ano: ela é dinâmica.
- Ordem fixa na tela.

#### Etapa 2 · Da ponte

Abertura: não tem

Só 6º ano · **Daqui aparece algo que não aparecia no mirante. O quê?**

- Pergunta `cachoeira`; uma opção certa.
- Recado na tela: Você desceu até a ponte. Gire a vista se precisar.
- **[certa]** A cachoeira
- [errada] A igreja · `ja-vista-do-mirante`<br>Tela: A igreja também aparecia do mirante.
- [errada] A serra · `ja-vista-do-mirante`<br>Tela: A serra também aparecia do mirante.
- Quando acerta: Do mirante, a cachoeira ficava escondida atrás do morro.
- Ordem fixa na tela.

Só 6º ano · **Daqui, a cachoeira está perto, no meio ou longe?**

- Pergunta `cachoeira-plano`; uma escolha por linha, entre Perto, Meio, Longe.
- **[certa]** A cachoeira: Meio
- Se trocar o plano · `planos-trocados`
- Quando acerta: Da ponte, a cachoeira fica no meio.
- Ordem fixa na tela.

Só 6º ano · **No mirante, a ponte ficava no meio. E daqui?**

- Pergunta `ponte`; uma escolha por linha, entre Perto, Meio, Longe.
- Recado na tela: A janela mostra como era no mirante. Toque nela para ampliar.
- **[certa]** A ponte, daqui: Perto
- Se repetir o plano visto do mirante · `plano-fixo`; se marcar outro · `planos-trocados`
- Quando acerta: Do mirante, a ponte ficava no meio. Em cima dela, fica perto. O lugar de onde você olha muda o que fica perto ou longe.
- Ordem fixa na tela.

Só 6º ano · **Por que a paisagem mudou, se o vale é o mesmo?**

- Pergunta `conceito`; uma opção certa.
- **[certa]** Mudou o lugar de onde eu olho.
- [errada] Mudaram os elementos do vale. · `mudou-elementos`<br>Tela: A cachoeira já estava lá. Mudou o que dá para ver.
- [errada] Mudou a hora do dia. · `mudou-hora`<br>Tela: A hora também muda a paisagem, mas aqui passaram só segundos.
- Quando acerta: A paisagem é o que você percebe de um lugar. Mudou o lugar, mudou a paisagem.
- Ordem fixa na tela.

Só EM · **Deste ponto aparece algo que não aparecia do mirante. O quê?**

- Pergunta `cachoeira`; uma opção certa.
- Recado na tela: Você desceu até a ponte. Gire a vista se precisar.
- **[certa]** A cachoeira
- [errada] A igreja · `ja-vista-do-mirante`<br>Tela: A igreja também era visível do mirante.
- [errada] A serra · `ja-vista-do-mirante`<br>Tela: A serra também era visível do mirante.
- Quando acerta: Do mirante, a borda da ravina escondia a cachoeira.
- Ordem fixa na tela.

Só EM · **Em que plano a cachoeira aparece daqui?**

- Pergunta `cachoeira-plano`; uma escolha por linha, entre Primeiro plano, Segundo plano, Fundo.
- **[certa]** A cachoeira: Segundo plano
- Se trocar o plano · `planos-trocados`
- Quando acerta: Da ponte, a cachoeira aparece no segundo plano.
- Ordem fixa na tela.

Só EM · **Do mirante, a ponte aparecia no segundo plano. Em que plano ela aparece agora?**

- Pergunta `ponte`; uma escolha por linha, entre Primeiro plano, Segundo plano, Fundo.
- Recado na tela: A janela mostra a vista do mirante. Toque nela para ampliar.
- **[certa]** A ponte, vista daqui: Primeiro plano
- Se repetir o plano visto do mirante · `plano-fixo`; se marcar outro · `planos-trocados`
- Quando acerta: Do mirante, a ponte aparece no segundo plano; da ponte, no primeiro plano. O plano depende do ponto de observação.
- Ordem fixa na tela.

Só EM · **Qual frase define paisagem?**

- Pergunta `conceito`; uma opção certa.
- **[certa]** A porção do espaço percebida a partir de um ponto de observação.
- [errada] O conjunto das relações entre a sociedade e a natureza, como a estrada e a ponte que ligam o campo à vila. · `paisagem-espaco`<br>Tela: Essa é a definição de espaço geográfico, que inclui relações que não cabem numa só vista.
- [errada] O espaço com que uma pessoa tem vínculo, como quem mora na vila e frequenta a igreja. · `paisagem-lugar`<br>Tela: Essa é a definição de lugar.
- Quando acerta: Mudou o ponto de observação, mudou a paisagem; o espaço geográfico continua o mesmo.
- Ordem fixa na tela.
<!-- /paisagem:perguntas -->

Quando o plano marcado está errado, a tela diz, por exemplo, "A serra está mais longe do que você marcou." No EM: "A serra está mais
distante do que você indicou."

### Frase final
<!-- paisagem:frase -->
6º ano: "A paisagem é o que você percebe de um lugar. Mudou o lugar, mudou a paisagem."

EM: "Paisagem é a porção do espaço percebida a partir de um ponto de observação."
<!-- /paisagem:frase -->

A tela completa com o placar: "Você acertou 6 de 9 perguntas na primeira tentativa."

### Dados usados

| Dado | Valor na atividade | Fonte |
|---|---|---|
| Vale | inventado, com plantas e construções de um vale do sul do Brasil | ilustrativo |
| Plantas, pedras e texturas | modelos escaneados | Poly Haven (CC0) |
| Sons | rio, mata, vento, sino, motor | BigSoundBank (CC0), Joseph Sardin |
| Plano de cada elemento | perto, meio ou longe | calculado pela distância no modelo |

### Diferenças entre 6º ano e EM

- **Etapas:** as mesmas.
- **Perguntas:** 9 nas duas séries. A última muda: o 6º ano explica por que a paisagem mudou; o EM separa paisagem, espaço geográfico e
  lugar.
- **Termos:** o 6º ano lê "o que a natureza fez" e "perto, meio, longe"; o EM lê "elementos naturais" e "primeiro plano, segundo
  plano, fundo".
- **Dados:** os mesmos.
- **Frase final:** uma por série.

### Mensagens para o caderno

Desde 23/12/2026, o `fim` leva `erros`: os códigos das alternativas erradas que o aluno marcou, sem repetir. A versão publicada no
site ainda não manda esse campo. O `acerto` sai em toda pergunta resolvida, com `id` da pergunta e `primeira`, que é
`true` quando o aluno acertou sem errar antes. No `fim`, `certas` conta as resolvidas de primeira.

Exemplos reais, de dois testes automáticos no EM: o `acerto` de quem acertou de primeira e o `fim` de quem errou de propósito as 9 perguntas:

```json
{"lab":"paisagem","evento":"acerto","id":"sons","primeira":true}
```

```json
{"lab":"paisagem","evento":"fim","certas":0,"total":9,"erros":["som-cultural","cultural-como-natural","mata-plantada","pinheiral-natural","planos-trocados","relevo-em-movimento","ja-vista-do-mirante","plano-fixo","paisagem-espaco"]}
```

### Capturas

| Arquivo | O que mostra | Uso |
|---|---|---|
| `notas/ponte/paisagem/capa.webp` | o vale visto do mirante | capa do cartão |
| `notas/ponte/paisagem/ponte.webp` | a vista da ponte, com a cachoeira | só depois da pergunta 6 |

Crédito: "Cena 3D do Lab de Humanas. Árvores, pedras, texturas e céu: Poly Haven (CC0)."

### Dúvidas para o caderno

Nenhuma. As três foram respondidas em 22/12/2026.

## As atividades do vale (Luanti)

Valem para as nove fichas abaixo:

- **Ferramenta:** Luanti, no mundo "Vale da aula de paisagens".
- **Onde roda:** no computador do professor. O servidor para os alunos entrarem de casa ainda não existe.
- **Série:** `/serie 6` ou `/serie em`, antes de começar. O menu `/aula` tem os mesmos comandos em botões.
- **Duração:** estimada, ainda sem medir com um aluno.
- **Etapa:** aqui, cada etapa é uma parada que o professor abre com um comando.
- **Código de erro:** não tem. O Luanti não envia mensagens ao caderno.
- **Capturas:** a definir. Os pedidos de imagem do caderno ainda não foram feitos.
- **Textos:** copiados de `luanti/mods/vale_paisagem/` por `node luanti/ferramentas/ficha.mjs`. "[nome]" e "[número]" são preenchidos
  na hora. Quando só há um texto, ele vale para as duas séries.

## Chamado no mar

- **Chave e lab:** 6.7 / E8 · `coordenadas`
- **Série e matéria do caderno:** 6º ano, Latitude, longitude e coordenadas geográficas; EM, Orientação e localização
- **Ferramenta:** 3D no navegador
- **Situação:** aprovada pelo professor em 22/12/2026, com quatro etapas no 6º ano e cinco no EM. Não publicada.
- **Versão e última mudança:** 22/12/2026. Entraram as etapas 3 (as letras), 4 (sozinho) e 5 (precisão, só no EM).
  Alternativas erradas refeitas no nível de prova.
- **Endereço por série**, a partir de `lab3d/web/experiencias/`: 6º ano, `globo/index.html?etapa=coordenadas`; EM,
  `globo/index.html?etapa=coordenadas-m`. Link público: não tem.
- **Duração (estimada, ainda sem medir com um aluno):** 9 a 11 minutos no 6º ano; 14 a 17 minutos no EM.

### O que a aula precisa ensinar antes

Palavras da tela, nas duas séries: Equador, Greenwich, norte, sul, leste, oeste, grau, oceanos Atlântico, Índico e Pacífico, polo norte e
polo sul. Latitude e longitude aparecem depois que o aluno faz a marca. A letra do oeste é O.

Só no EM: paralelo, meridiano, hemisfério, ocidental e oriental, ângulo, plano do Equador, minuto e segundo de grau.

O EM também usa divisão por 60 e multiplicação por 111. A tela mostra as contas.

A aula não deve contar antes: que uma latitude sozinha é uma linha que dá a volta no mundo; que o grau é um ângulo no centro da Terra; que os
mesmos números com outras letras levam a outro lugar; no EM, que 1° de longitude encolhe até os polos.

Termos com janela de explicação na atividade:
<!-- coordenadas:termos -->
- **Latitude** (6º ano e EM): Quantos graus um lugar está ao norte ou ao sul do Equador. Vai de 0°, no Equador, a 90°, nos polos.
- **Longitude** (6º ano e EM): Quantos graus um lugar está a leste ou a oeste de Greenwich. Vai de 0° a 180° para cada lado.
- **Equador** (6º ano e EM): A linha que fica à mesma distância dos dois polos. Separa o norte do sul. A latitude começa nela.
- **Greenwich** (6º ano e EM): A linha que vai de polo a polo e passa por Greenwich, em Londres. Separa o leste do oeste. A longitude começa nela.
- **Paralelo** (só EM): Círculo que dá a volta na Terra na mesma direção do Equador. Todos os pontos dele têm a mesma latitude.
- **Meridiano** (só EM): Meia volta que liga o polo norte ao polo sul. Todos os pontos dele têm a mesma longitude.
- **Hemisfério** (só EM): Metade da Terra. O Equador separa o norte do sul. Greenwich e a linha de 180° separam o ocidental, a oeste, do oriental, a leste.
<!-- /coordenadas:termos -->

### Etapas

1. **Um número só.** O aluno ouve "20 graus ao sul do Equador" e arrasta uma linha vermelha até lá. Depois segue a linha em volta do
   globo. Ele descobre que ela passa por três oceanos e que um número só não diz onde está o barco.
2. **O segundo número.** Ele arrasta a linha da longitude e manda o avião. O avião voa para onde a marca estiver. Se ela estiver errada,
   ele chega a um mar vazio ou a terra firme, e o aluno tenta de novo. Com 20° S e 30° O, acha o barco. Depois, o globo se abre e
   mostra o ângulo de 20° no centro da Terra.
3. **As letras.** O 20 e o 30 ficam parados, e o aluno troca N, S, L e O. A marca passa por quatro lugares: o barco, o Atlântico Norte,
   o Saara e o Zimbábue. Ele descobre que a letra errada manda o avião para outro lugar.
4. **Sozinho.** Outro barco chama, perto do Arquipélago de São Pedro e São Paulo (1° N, 29° O). O aluno marca sem dica; se errar, a tela
   diz o que ele trocou. Depois ele faz o contrário: lê a posição de Porto Alegre contando de 10 em 10 graus.
5. **Precisão (só EM).** O aluno compara a busca com 1 grau, 1 minuto e 1 segundo e vê o quadrado encolher de 111 km para 31 m.
   Depois leva uma linha do Equador ao polo e vê 1° de longitude cair de 111 km a zero. No fim, calcula a distância norte-sul entre
   Porto Alegre e Manaus.

### Perguntas

Copiadas de `lab3d/web/experiencias/globo/etapas.js` por `node lab3d/ferramentas/ficha.mjs`. Depois de um erro, o aluno tenta de
novo.
<!-- coordenadas:totais -->
6º ano: 8 perguntas. EM: 13 perguntas.
<!-- /coordenadas:totais -->
<!-- coordenadas:perguntas -->
#### Etapa 1 · Um número só

Abertura: Você está no centro de resgate. Um barco pede socorro no meio do mar, onde não há rua nem placa.

6º ano e EM · **Marque onde o barco disse que está.** *(ação; não conta como pergunta)*

- Recado na tela: Arraste a linha vermelha até 20° S. A contagem começa na linha amarela, o Equador.
- Rádio: "Estamos a 20 graus ao sul do Equador."
- Quando faz: Isso. Sua linha está 20° ao sul do Equador. Essa medida se chama latitude.

6º ano e EM · **Veja por onde essa linha passa.** *(ação; não conta como pergunta)*

- Recado na tela: Toque em "Seguir a linha", ou gire você o globo até dar a volta.
- Quando faz: A linha deu a volta no mundo.

6º ano e EM · **Por quais oceanos ela passa?**

- **[certa]** Atlântico, Índico e Pacífico<br>Tela: Isso. A mesma linha cruza os três.
- [errada] Só o Atlântico · `linha-curta`<br>Tela: Não. Ela continua do outro lado da África e do outro lado da América. Siga a linha de novo.
- [errada] Atlântico e Ártico · `norte-sul`<br>Tela: Não. O Ártico fica em volta do polo norte. Sua linha está ao sul do Equador.
- Ordem embaralhada na tela.

Só EM · **O que todos os pontos desse paralelo têm em comum?**

- **[certa]** A latitude<br>Tela: Isso. Todos estão a 20° S. O que muda de um para outro é a longitude.
- [errada] A longitude · `lat-long`<br>Tela: Não. A longitude muda ao longo da linha: ela passa a leste e a oeste de Greenwich.
- [errada] O clima · `latitude-clima`<br>Tela: Não. A linha passa por deserto na Namíbia e por floresta em Madagascar. A latitude influencia o clima, mas não o decide sozinha.
- Ordem embaralhada na tela.

6º ano e EM · **Já dá para mandar o avião?**

- **[certa]** Não. O barco pode estar em qualquer ponto da linha<br>Tela: Isso. Um número só dá uma linha inteira. Falta outro.
- [errada] Sim. O rádio já disse 20° sul · `linha-ponto`<br>Tela: Não. 20° sul é a linha toda, e ela dá a volta no mundo.
- [errada] Sim. É só procurar no Atlântico · `linha-ponto`<br>Tela: Não. Entre o Brasil e a África, essa linha tem mais de 5 mil km. É mar demais para procurar.
- Ordem embaralhada na tela.

#### Etapa 2 · O segundo número

Abertura: O barco volta a chamar. Agora ele diz também quanto está para o lado.

6º ano e EM · **Marque o lugar e mande o avião.** *(ação; não conta como pergunta)*

- Recado na tela: Arraste a linha vermelha de pé. A contagem começa na linha azul, Greenwich. O avião vai aonde você marcar.
- Rádio: "20 graus ao sul do Equador, 30 graus a oeste de Greenwich."
- Quando faz: Você achou o barco: 20° S, 30° O. A segunda medida se chama longitude.

6º ano e EM · **O que resolveu o resgate?**

- Recado na tela: Olhe as duas linhas vermelhas no globo.
- **[certa]** As duas linhas se cruzam num ponto só<br>Tela: Isso. Uma linha dá a volta no mundo. A outra vai de polo a polo. O barco estava no cruzamento.
- [errada] A linha de pé já mostra o lugar sozinha · `linha-ponto`<br>Tela: Não. Ela vai do polo norte ao polo sul. Sozinha, também é uma linha inteira.
- [errada] A longitude corrigiu a latitude, que estava errada · `longitude-corrige`<br>Tela: Não. A latitude estava certa. Sozinha, ela não bastava.
- Ordem embaralhada na tela.

Só 6º ano · **Qual linha separa o leste do oeste?**

- **[certa]** Greenwich, a azul<br>Tela: Isso. O barco está do lado oeste dela.
- [errada] O Equador, a amarela · `greenwich-equador`<br>Tela: Não. O Equador separa o norte do sul.
- [errada] A linha vermelha do barco · `greenwich-equador`<br>Tela: Não. Ela só passa pelo barco. A contagem começa em Greenwich.
- Ordem embaralhada na tela.

Só EM · **Em quais hemisférios está o ponto 20° S, 30° O?**

- **[certa]** Sul e ocidental<br>Tela: Isso. Ao sul do Equador e a oeste de Greenwich.
- [errada] Sul e oriental · `leste-oeste`<br>Tela: Não. Oriental é o lado leste de Greenwich. O barco está a oeste.
- [errada] Norte e ocidental · `norte-sul`<br>Tela: Não. Quem separa o norte do sul é o Equador, e o barco está abaixo dele.
- Ordem embaralhada na tela.

6º ano e EM · **E o que é um grau?** *(ação; não conta como pergunta)*

- Recado na tela: Toque em "Ver por dentro". O globo abre até o centro da Terra.
- Quando faz: Olhe a parte branca, entre a linha amarela e a vermelha.

Só 6º ano · **O que os 20° medem?**

- **[certa]** A abertura entre as duas linhas, no centro da Terra<br>Tela: Isso. O grau mede uma abertura, chamada ângulo. Por isso serve para qualquer lugar do globo.
- [errada] A distância até o Equador, em quilômetros · `grau-distancia`<br>Tela: Não. São 20 graus, e não 20 km. Do barco até o Equador há mais de 2.200 km.
- [errada] O afastamento até Greenwich · `lat-long`<br>Tela: Não. Essa medida é a longitude, 30° oeste.
- Ordem embaralhada na tela.

Só EM · **O que os 20° medem?**

- **[certa]** A abertura entre as duas linhas, no centro da Terra<br>Tela: Isso. A latitude é um ângulo com vértice no centro da Terra, entre o plano do Equador e o lugar.
- [errada] A distância até o Equador, em quilômetros · `grau-distancia`<br>Tela: Não. São 20 graus, e não 20 km. Do barco até o Equador há mais de 2.200 km.
- [errada] O afastamento até Greenwich · `lat-long`<br>Tela: Não. Essa medida é a longitude, 30° oeste.
- Ordem embaralhada na tela.

#### Etapa 3 · As letras

Abertura: Cada número vem com uma letra: N, S, L ou O. Veja o que acontece quando ela muda.

6º ano e EM · **Troque só as letras.** *(ação; não conta como pergunta)*

- Recado na tela: Toque em S, N, O e L, ao lado dos números. O 20 e o 30 não mudam. Passe por quatro lugares.
- Quando faz: Com os mesmos números, você passou por quatro lugares.

6º ano e EM · **O avião foi parar no Sudão. O que estava errado?**

- Recado na tela: O barco está em 20° S, 30° O. Compare com o lugar do avião.
- **[certa]** As duas letras<br>Tela: Isso. O avião recebeu 20° N, 30° L. As duas letras estavam trocadas.
- [errada] Só a letra da latitude · `norte-sul`<br>Tela: Não. Com 20° N, 30° O, ele estaria no Atlântico Norte. Veja a marca no globo.
- [errada] Só a letra da longitude · `leste-oeste`<br>Tela: Não. Com 20° S, 30° L, ele estaria no Zimbábue. Veja a marca no globo.
- Ordem embaralhada na tela.

6º ano e EM · **Qual letra serve para o Brasil inteiro?**

- Recado na tela: Olhe o Brasil, a linha amarela e a linha azul.
- **[certa]** O, de oeste<br>Tela: Isso. O Brasil todo fica a oeste de Greenwich.
- [errada] S, de sul · `brasil-sul`<br>Tela: Não. O Equador corta o norte do Brasil. Uma parte de Roraima, do Amapá, do Amazonas e do Pará fica acima dele.
- [errada] N, de norte · `norte-sul`<br>Tela: Não. A maior parte do Brasil fica abaixo do Equador.
- Ordem embaralhada na tela.

#### Etapa 4 · Sozinho

Abertura: Outro barco chama. Agora não há dica: confira a letra e o número antes de mandar o avião.

6º ano e EM · **Marque e mande o avião.** *(ação; não conta como pergunta)*

- Recado na tela: Arraste as duas linhas ou digite os números.
- Rádio: "Posição: 1 grau norte, 29 graus oeste."
- Quando faz: Você achou o barco sozinho. Ele estava perto do Arquipélago de São Pedro e São Paulo, ilhas do Brasil a cerca de mil quilômetros de Natal.

6º ano e EM · **Agora leia uma posição.** *(ação; não conta como pergunta)*

- Recado na tela: Toque em Porto Alegre, no globo.
- Quando faz: As linhas brancas mostram a contagem. Cada bolinha vale 10 graus.

6º ano e EM · **Qual é a posição de Porto Alegre?**

- Recado na tela: Conte as bolinhas a partir da linha amarela e a partir da linha azul.
- **[certa]** 30° S, 51° O<br>Tela: Isso. São 30° ao sul do Equador e 51° a oeste de Greenwich.
- [errada] 51° S, 30° O · `lat-long`<br>Tela: Não. Você trocou as duas. Do Equador até a cidade há três bolinhas: 30°.
- [errada] 30° S, 51° L · `leste-oeste`<br>Tela: Não. Os números estão certos. A cidade fica à esquerda da linha azul, a oeste.
- Ordem embaralhada na tela.

#### Etapa 5 · Precisão (só EM)

Abertura: Um grau é grande demais para achar um barco. Por isso ele se divide em minutos e segundos.

Só EM · **Veja o tamanho da busca.** *(ação; não conta como pergunta)*

- Recado na tela: 1 grau tem 60 minutos. 1 minuto tem 60 segundos. Toque em 1 grau, 1 minuto e 1 segundo.
- Quando faz: De 111 km para 31 m. Com segundos, o avião chega direto ao barco.

Só EM · **O rádio diz 0° 55′ N. O que são os 55 minutos?**

- **[certa]** 55 partes de um grau dividido em 60<br>Tela: Isso. Falta pouco para 1 grau, que tem 60 minutos.
- [errada] O tempo de voo até o barco · `minuto-tempo`<br>Tela: Não. Aqui o minuto mede ângulo. O nome é igual porque a hora também se divide em 60.
- [errada] 55 quilômetros · `minuto-km`<br>Tela: Não. Cada minuto de latitude vale 1,85 km. São 55 × 1,85, cerca de 102 km.
- Ordem embaralhada na tela.

Só EM · **Quanto é 0° 30′ em graus com vírgula?**

- Recado na tela: Divida os minutos por 60.
- **[certa]** 0,5°<br>Tela: Isso. 30 ÷ 60 = 0,5. Trinta minutos são meio grau.
- [errada] 0,3° · `minuto-decimal`<br>Tela: Não. O grau se divide em 60, e não em 100. Faça 30 ÷ 60.
- [errada] 30° · `minuto-grau`<br>Tela: Não. Trinta minutos são menos que 1 grau. Faça 30 ÷ 60.
- Ordem embaralhada na tela.

Só EM · **Leve a linha do Equador até um polo.** *(ação; não conta como pergunta)*

- Recado na tela: Os meridianos lilás estão a 10 graus um do outro. Veja o que acontece com 1 grau de longitude.
- Quando faz: No Equador, 1° de longitude tem 111 km. No polo, os meridianos se encontram, e sobra zero.

Só EM · **Quanto vale 1° de longitude em Porto Alegre, a 30° S?**

- Recado na tela: Leve a linha até 30° S e leia.
- **[certa]** Cerca de 96 km<br>Tela: Isso. Quanto mais longe do Equador, mais perto um meridiano fica do outro.
- [errada] 111 km, como no Equador · `grau-longitude-fixo`<br>Tela: Não. Os meridianos se aproximam até os polos. Leve a linha até 30° S e leia o número.
- [errada] Cerca de 30 km · `latitude-km`<br>Tela: Não. 30 é a latitude, em graus. Leve a linha até 30° S e leia o número.
- Ordem embaralhada na tela.

Só EM · **Qual é a distância norte-sul entre Porto Alegre e Manaus?**

- Recado na tela: Entre dois paralelos, 1° de latitude vale cerca de 111 km em qualquer lugar. Primeiro ache a diferença em graus. Depois multiplique.
- **[certa]** Cerca de 3.000 km<br>Tela: Isso. 30° − 3° = 27°, e 27 × 111 dá quase 3.000 km.
- [errada] Cerca de 3.700 km · `soma-latitudes`<br>Tela: Não. Você somou: 30 + 3. As duas cidades estão ao sul do Equador, então é preciso diminuir: 30 − 3.
- [errada] 27 km · `grau-distancia`<br>Tela: Não. 27 é a diferença em graus. Falta multiplicar por 111 km.
- Ordem embaralhada na tela.
<!-- /coordenadas:perguntas -->

### Frase final
<!-- coordenadas:frase -->
6º ano e EM: "A latitude diz quanto ao norte ou ao sul do Equador. A longitude diz quanto a leste ou a oeste de Greenwich. Só as duas juntas marcam um ponto."
<!-- /coordenadas:frase -->

### Dados usados

| Dado | Valor na atividade | Fonte |
|---|---|---|
| Posição do primeiro barco | 20° S, 30° O | inventada, em alto-mar |
| Posição do segundo barco | 1° N, 29° O | inventada, perto do arquipélago |
| Arquipélago de São Pedro e São Paulo | 0°53' a 0°58' N, 29°16' a 29°24' O | PROARQUIPÉLAGO, CNPq |
| De Natal ao arquipélago | cerca de mil quilômetros | calculado pelas coordenadas |
| Porto Alegre | 30° S, 51° O | coordenada da cidade, arredondada |
| Manaus | 3° S, 60° O | coordenada da cidade, arredondada |
| 1° de latitude | 111 km | circunferência da Terra ÷ 360 |
| 1 minuto e 1 segundo de latitude | 1,85 km e 31 m | calculado: 111 km ÷ 60 ÷ 60 |
| 1° de longitude a 30° | 96 km | calculado: 111 × cosseno de 30° |
| Porto Alegre a Manaus, norte-sul | quase 3.000 km | calculado: 27 × 111 km |
| Área de busca e salvamento do Brasil no Atlântico | até 10° O | Marinha do Brasil, SALVAMAR |
| Saída do avião | Natal, 5,8° S e 35,2° O | coordenada da cidade |
| Do Brasil à África pela linha de 20° S | mais de 5 mil km | calculado: 53° de longitude × 104 km |
| Do barco ao Equador | mais de 2.200 km | calculado: 20 × 111 km |
| Imagem da Terra | dezembro de 2004 | Blue Marble Next Generation, NASA |
| Nuvens | 21/03/2024 | VIIRS/Suomi NPP, NASA GIBS |
| Camadas da Terra na fatia | raios de 6.371, 3.480 e 1.221 km, em escala | os mesmos da Anatomia da Terra |

Ilustrativos: o barco, o tamanho do avião no globo, as ondas e a fumaça.

### Diferenças entre 6º ano e EM

- **Etapas:** quatro no 6º ano; o EM tem a mais a etapa Precisão. O 6º ano usa só graus inteiros.
- **Perguntas:** o EM tem a mais a do paralelo e, no lugar de "Qual linha separa o leste do oeste?", a dos hemisférios. As quatro perguntas da
  etapa 5 são só dele.
- **Termos:** paralelo, meridiano e hemisfério só têm janela no EM.
- **Frase final:** a mesma.

### Mensagens para o caderno

A atividade envia por `postMessage`. `acerto` sai só quando o aluno acerta na primeira tentativa. `erros` traz também o voo para o
lugar errado: `leste-oeste` (30° leste), `sem-longitude` (em cima de Greenwich) e `longitude-errada` (outro lugar).
No segundo resgate, também `lat-long`, `norte-sul`, `duas-letras`, `latitude-errada` e `posicao-errada`.

Exemplos reais, de um teste automático no EM que errou de propósito:

```json
{"lab":"coordenadas","evento":"acerto"}
```

```json
{"lab":"coordenadas","evento":"fim","certas":2,"total":13,"erros":["lat-long","linha-ponto","leste-oeste","grau-distancia","norte-sul","minuto-tempo","minuto-decimal","grau-longitude-fixo","soma-latitudes"]}
```

### Capturas

| Arquivo | O que mostra | Uso |
|---|---|---|
| `notas/ponte/coordenadas/resgate.webp` | o barco no mar com a fumaça laranja | capa do cartão |

Crédito da capa: "Cena 3D do Lab de Humanas. Barco: Kenney (CC0)."

### Dúvidas para o caderno

1. O 6º ano vai usar "paralelo" e "meridiano"? Hoje a tela dele diz "linha" e "linha de pé".
2. O texto do 6º ano vai chamar o grau de ângulo antes da atividade ou prefere que a palavra apareça só aqui?

## Um mapa para o Hu

- **Chave e lab:** P-6.8-W4 / E7 · `mapear`
- **Série e matéria do caderno:** 6º ano, Representações do espaço geográfico; EM, Fundamentos da cartografia
- **Ferramenta:** 3D no navegador
- **Situação:** desenho aprovado pelo professor em 22/12/2026. Todas as etapas estão prontas, quatro no 6º ano e cinco no EM, e
  esperam o teste dele. Não publicada.
- **Versão e última mudança:** 22/12/2026. Entraram as etapas 3 (símbolos e legenda), 4 (norte e título) e 5 (três mapas, só no EM). A
  etapa 2 tem a redação aprovada pelo professor. As perguntas foram refeitas com alternativas no nível de prova, também aprovadas. O professor
  pediu para cortar o que era extra: saíram uma pergunta do 6º ano e três do EM, além de um cartão de ação nas duas séries.
- **Endereço por série**, a partir de `lab3d/web/experiencias/`: 6º ano, `mapear/index.html?etapa=mapear`; EM,
  `mapear/index.html?etapa=mapear-m`. Link público: não tem.
- **Duração (estimada, ainda sem medir com um aluno):** 12 a 14 minutos no 6º ano e 15 a 18 no EM.

### O que a aula precisa ensinar antes

Palavras da tela, nas duas séries: mapa, paisagem, vista, orla, lago, praça, topo, contorno. "Oblíqua" aparece quando o aluno sobe, com explicação.
"Vertical" aparece depois da pergunta da chaminé. Também: símbolo, legenda, ponto, linha, área, norte, oeste, leste, título.

Só no EM: frontal, escala, projeção, uso do mapa, generalização cartográfica, modos de implantação (pontual, linear e zonal), mapa temático,
mapa de base, mapa político e densidade da população.

A aula não deve contar antes: que a chaminé vista de cima vira um círculo; o que tirar do mapa; que carros e sombras atrapalham quem usa o
mapa depois; que dois símbolos iguais confundem; no EM, que o mesmo lugar pede mapas diferentes.

Termos com janela de explicação na atividade:
<!-- mapear:termos -->
- **Vista oblíqua** (6º ano e EM): Vista de cima e de lado, como a de uma janela alta. Aparecem o topo e uma parte da frente das coisas.
- **Vista vertical** (6º ano e EM): Vista de cima, olhando reto para baixo. Só o topo das coisas aparece. É a vista que o mapa usa.
- **Legenda** (6º ano e EM): Quadro que diz o que cada símbolo do mapa representa.
- **Modos de implantação** (só EM): O jeito de pôr uma informação no mapa: pontual (ponto), linear (linha) ou zonal (área).
- **Mapa temático** (só EM): Mapa que trata de um assunto, como clima, população ou transporte.
- **Generalização cartográfica** (só EM): Escolher o que entra no mapa e simplificar o desenho, conforme a escala e a finalidade do mapa.
<!-- /mapear:termos -->

### Etapas

1. **De frente e de cima.** O aluno acha a chaminé da Usina do Gasômetro da calçada, de cima e de lado, e olhando reto para baixo. A coisa
   mais alta da orla vira um círculo pequeno.
2. **Faça um mapa para o Hu.** A abertura diz que um mapa mostra só o que a pessoa precisa saber do lugar. A vista vira mapa com tudo dentro. O aluno manda o Hu e vê que ele não chega. Depois conserta o mapa, tirando ou
   pondo de volta oito coisas, e manda de novo até ele chegar. A tela diz o que deu errado em cada parada. O Hu se perde se faltarem ruas, Usina ou lago, e também se ficarem carros, sombras ou árvores. Praças e prédios não
   atrapalham nem são obrigatórios.

3. **Símbolos e legenda.** O aluno escolhe ponto, linha ou área para as ruas, o lago e a chaminé, e vê o resultado no mapa. Com dois
   pontos iguais, o Hu vai ao lugar errado. O aluno troca o símbolo e monta a legenda tocando em cada símbolo. Com ela pronta, o Hu sai
   sozinho e chega.
4. **O norte e o título.** O mapa está aberto no chão da orla, virado. O aluno gira a folha até a Usina do mapa ficar do lado da Usina de
   verdade. Depois localiza o leste e dá o título. O mapa fica completo, com legenda, escala e fonte.
5. **Um lugar, três mapas (só EM).** O aluno faz o mapa do motorista do ônibus e o da equipe da enchente, e compara os dois com o do Hu.

### Perguntas

Copiadas de `lab3d/web/experiencias/mapear/etapas.js` por `node lab3d/ferramentas/ficha.mjs`. Depois de um erro, o aluno tenta de
novo.
<!-- mapear:totais -->
6º ano: 10 perguntas. EM: 14 perguntas.
<!-- /mapear:totais -->
<!-- mapear:perguntas -->
#### Etapa 1 · De frente e de cima

Abertura: O Hu chega hoje a Porto Alegre e vai encontrar você na orla do Gasômetro. Ele não conhece o lugar. Você vai fazer um mapa para ele.

6º ano e EM · **Ache a chaminé da Usina e toque nela.** *(ação; não conta como pergunta)*

- Recado na tela: Ela tem 117 metros. É a coisa mais alta da orla.
- Quando faz: Daqui você vê a chaminé de frente, do pé até a ponta.

6º ano e EM · **Suba e ache a chaminé de novo.** *(ação; não conta como pergunta)*

- Recado na tela: Toque em "Subir". Depois, toque na chaminé.
- Quando faz: Você vê os telhados e ainda um pouco das paredes. De cima e de lado, a vista se chama oblíqua.

6º ano e EM · **Suba mais, até olhar reto para baixo. Cadê a chaminé?** *(ação; não conta como pergunta)*

- Recado na tela: Toque em "Subir". Depois, toque na chaminé.
- Quando faz: Achou. A coisa mais alta da orla virou um círculo pequeno.

6º ano e EM · **Por que a chaminé virou um círculo?**

- Recado na tela: Se quiser, volte às outras vistas e compare.
- **[certa]** Porque a vista é vertical, e nela só aparece o topo das coisas<br>Tela: Isso. Olhando reto para baixo, a altura some e fica só o contorno.
- [errada] Porque a vista é oblíqua, e nela as coisas altas perdem a altura · `obliqua-vertical`<br>Tela: Não. Na oblíqua, você ainda via a chaminé de pé.
- [errada] Porque você está mais longe, e a distância esconde a altura · `distancia`<br>Tela: Não. A distância diminui o tamanho. O que escondeu a altura foi olhar reto para baixo.
- Ordem embaralhada na tela.

Só 6º ano · **O que a vista de cima mostra melhor que a vista da calçada?**

- **[certa]** A posição de um lugar em relação aos outros<br>Tela: Isso. É disso que o Hu precisa para achar o caminho.
- [errada] A altura e a largura dos prédios · `altura-largura`<br>Tela: Não. A largura aparece. A altura, não.
- [errada] As subidas e as descidas do terreno · `relevo-de-cima`<br>Tela: Não. De cima, o terreno parece plano. O mapa precisa de cores ou curvas para mostrar o relevo.
- Ordem embaralhada na tela.

Só EM · **Por que o mapa usa a vista vertical, e não a oblíqua?**

- **[certa]** Porque nela a escala é a mesma em toda a folha, e uma coisa não esconde a outra<br>Tela: Isso. Por isso dá para medir distâncias e achar a posição de cada coisa.
- [errada] Porque nela dá para comparar a altura dos prédios · `altura-de-cima`<br>Tela: Não. Na vertical, a altura não aparece.
- [errada] Porque na oblíqua as ruas não aparecem · `obliqua-ruas`<br>Tela: Não. Elas aparecem, mas as mais distantes ficam menores e podem ficar escondidas.
- Ordem embaralhada na tela.

#### Etapa 2 · Faça um mapa para o Hu

Abertura: Um mapa mostra só o que a pessoa precisa saber do lugar. Faça um mapa que ajude o Hu a chegar até você.

6º ano e EM · **Primeiro, transforme a paisagem em mapa.** *(ação; não conta como pergunta)*

- Recado na tela: Toque em "Virar mapa".
- Quando faz: Pronto. Este mapa ainda mostra tudo: ruas, prédios, carros e até sombras.

6º ano e EM · **Será que este mapa ajuda o Hu?** *(ação; não conta como pergunta)*

- Recado na tela: O Hu é o ponto vermelho. Você é a estrela. Toque em "Mandar o Hu".
- Quando faz: O Hu se perdeu. O mapa mostra coisas que atrapalham.

6º ano e EM · **Deixe no mapa só o que ajuda o Hu a chegar.** *(ação; não conta como pergunta)*

- Recado na tela: Desmarque o que atrapalha. Depois, mande o Hu de novo.
- Quando faz: O Hu chegou! O mapa mostrou o que ele precisava saber.

Só 6º ano · **Outra pessoa vai chegar de barco. Qual mapa ajuda mais?**

- **[certa]** Um que destaque a margem e os lugares para parar o barco<br>Tela: Isso. Cada mapa mostra o que a pessoa precisa.
- [errada] O mesmo do Hu, porque o lugar é o mesmo · `mesmo-mapa`<br>Tela: Não. O lugar é o mesmo, mas o uso mudou.
- [errada] Um com todas as ruas e prédios, porque é mais completo · `mapa-completo`<br>Tela: Não. Mais coisas não deixam o mapa mais útil. Falta destacar a margem.
- Ordem embaralhada na tela.

Só EM · **Num mapa de escala menor, as ruas pequenas somem e a margem do lago fica mais simples. Como se chama esse processo?**

- **[certa]** Generalização cartográfica<br>Tela: Isso. Ela depende da escala e do uso do mapa.
- [errada] Projeção cartográfica · `generalizacao-projecao`<br>Tela: Não. A projeção passa a superfície curva da Terra para o plano.
- [errada] Redução da escala · `generalizacao-escala`<br>Tela: Não. A redução é a causa. Selecionar e simplificar tem outro nome.
- Ordem embaralhada na tela.

#### Etapa 3 · Símbolos e legenda

Abertura: No mapa, cada coisa vira um símbolo. A legenda diz o que cada símbolo é. Faça os dois.

6º ano e EM · **Como mostrar as ruas no mapa?**

- Recado na tela: As ruas saíram do mapa. Toque numa opção e veja como fica.
- **[certa]** Com linhas<br>Tela: Isso. A rua é comprida e estreita. A linha mostra por onde ela passa.
- [errada] Com pontos · `rua-ponto`<br>Tela: Não. Os pontos não mostram por onde a rua continua.
- [errada] Com uma área pintada · `rua-area`<br>Tela: Não. A área pintada juntou todas as ruas. Não dá para ver nenhuma.
- Ordem embaralhada na tela.

6º ano e EM · **Como mostrar o lago?**

- Recado na tela: O lago também saiu do mapa.
- **[certa]** Com uma área pintada<br>Tela: Isso. A área mostra o tamanho do lago e onde fica a beira.
- [errada] Com um ponto · `lago-ponto`<br>Tela: Não. O ponto não mostra até onde vai a água.
- [errada] Com uma linha · `lago-linha`<br>Tela: Não. Assim o lago parece uma rua.
- Ordem embaralhada na tela.

Só 6º ano · **E a chaminé, como mostrar?**

- Recado na tela: Vista de cima, ela é bem pequena.
- **[certa]** Com um ponto<br>Tela: Isso. O ponto marca o lugar de uma coisa pequena.
- [errada] Com uma linha · `chamine-linha`<br>Tela: Não. De cima, a chaminé não é comprida. Assim ela parece uma rua.
- [errada] Com uma área pintada · `chamine-area`<br>Tela: Não. A área cobriu a avenida e parte da Usina. A chaminé é bem menor.
- Ordem embaralhada na tela.

Só EM · **E a chaminé, como mostrar?**

- Recado na tela: Vista de cima, ela é bem pequena.
- **[certa]** Com um ponto<br>Tela: Isso. O ponto marca o lugar de uma coisa pequena. Ponto, linha e área são os três modos de implantação: pontual, linear e zonal.
- [errada] Com uma linha · `chamine-linha`<br>Tela: Não. De cima, a chaminé não é comprida. Assim ela parece uma rua.
- [errada] Com uma área pintada · `chamine-area`<br>Tela: Não. A área cobriu a avenida e parte da Usina. A chaminé é bem menor.
- Ordem embaralhada na tela.

6º ano e EM · **O Hu consegue achar você com este mapa?** *(ação; não conta como pergunta)*

- Recado na tela: Um ponto preto é a chaminé. O outro é você. Toque em "Mandar o Hu".
- Quando faz: O Hu foi até a chaminé. O mapa não diz o que é cada ponto.

6º ano e EM · **Qual símbolo evita a confusão com a chaminé?**

- Recado na tela: Troque o símbolo do lugar onde você espera.
- **[certa]** Uma estrela roxa<br>Tela: Isso. A forma e a cor são diferentes das outras.
- [errada] Um ponto preto maior · `simbolo-tamanho`<br>Tela: Não. A forma e a cor são as mesmas. O tamanho só faz parecer mais importante.
- [errada] Um ponto azul · `simbolo-cor`<br>Tela: Não. A forma é a mesma da chaminé, e o azul já indica o lago.
- Ordem embaralhada na tela.

6º ano e EM · **Agora monte a legenda.** *(ação; não conta como pergunta)*

- Recado na tela: Toque em cada símbolo no mapa. O nome dele entra na legenda. No fim, o Hu sai com o mapa.
- Quando faz: O Hu leu a legenda e achou a estrela.

6º ano e EM · **Para que serve a legenda?**

- **[certa]** Para explicar o que os símbolos e as cores representam<br>Tela: Isso. Sem ela, cada pessoa pode entender o símbolo de um jeito.
- [errada] Para informar o lugar e o assunto do mapa · `legenda-titulo`<br>Tela: Não. Isso é o título.
- [errada] Para indicar quantas vezes o lugar foi reduzido · `legenda-escala`<br>Tela: Não. Isso é a escala.
- Ordem embaralhada na tela.

Só EM · **Um mapa pinta cada município conforme a densidade da população. Qual é o modo de implantação?**

- **[certa]** Zonal<br>Tela: Isso. A cor preenche a área de cada município.
- [errada] Pontual · `implantacao-pontual`<br>Tela: Não. Seria pontual com um símbolo em cada cidade.
- [errada] Linear · `implantacao-linear`<br>Tela: Não. O linear serve para rios, estradas e limites.
- Ordem embaralhada na tela.

#### Etapa 4 · O norte e o título

Abertura: O Hu quer ir da orla até a Usina. Para o mapa ajudar, ele precisa ficar virado como o lugar.

6º ano e EM · **Gire o mapa até ele ficar como o lugar.** *(ação; não conta como pergunta)*

- Recado na tela: A Usina do mapa tem de ficar do lado da Usina de verdade. Arraste o mapa ou use os botões. Depois, toque em "Mandar o Hu".
- Quando faz: Agora o mapa e o lugar combinam. A Usina está na frente, e o lago, à esquerda.

6º ano e EM · **O Hu está de frente para a Usina, que fica ao norte. Para que lado dele fica o leste?**

- **[certa]** À direita<br>Tela: Isso. De frente para o norte, o leste fica à direita. A seta do norte já está no mapa.
- [errada] À esquerda · `leste-oeste`<br>Tela: Não. À esquerda fica o oeste, onde está o lago.
- [errada] Atrás · `leste-sul`<br>Tela: Não. Atrás fica o sul, o lado contrário do norte.
- Ordem embaralhada na tela.

6º ano e EM · **Qual é o melhor título para este mapa?**

- Recado na tela: O Hu tem outros mapas na mochila. Ele precisa saber qual é este.
- **[certa]** Caminho a pé até a orla do Gasômetro<br>Tela: Isso. O título diz o lugar e para que serve o mapa.
- [errada] Mapa da cidade de Porto Alegre · `titulo-amplo`<br>Tela: Não. O mapa mostra só um trecho da cidade.
- [errada] Pontos turísticos de Porto Alegre · `titulo-assunto`<br>Tela: Não. O assunto é outro: o mapa mostra um caminho.
- Ordem embaralhada na tela.

#### Etapa 5 · Um lugar, três mapas (só EM)

Abertura: O mapa do Hu serve para quem anda a pé. Outras pessoas precisam de outros mapas do mesmo lugar.

Só EM · **Faça o mapa do motorista do ônibus.** *(ação; não conta como pergunta)*

- Recado na tela: Ele precisa saber por onde andar e onde parar. Marque ou desmarque. Depois, toque em "Entregar o mapa".
- Quando faz: O motorista sabe por onde andar e onde parar.

Só EM · **Faça o mapa da equipe que cuida da enchente.** *(ação; não conta como pergunta)*

- Recado na tela: Ela precisa saber de onde vem a água, onde há pessoas e por onde sair. Depois, toque em "Entregar o mapa".
- Quando faz: A equipe vê a água, os prédios e as ruas de saída.

Só EM · **O lugar é o mesmo. Por que os três mapas são diferentes?**

- Na tela: miniaturas dos mapas feitos pelo aluno (Quem anda a pé, Motorista do ônibus, Equipe da enchente).
- **[certa]** Porque cada um tem uma finalidade<br>Tela: Isso. A finalidade decide o que entra no mapa.
- [errada] Porque cada um está numa escala · `tres-escala`<br>Tela: Não. A escala dos três é a mesma.
- [errada] Porque cada um usa uma projeção · `tres-projecao`<br>Tela: Não. A projeção não mudou. Mudou a escolha do que aparece.
- Ordem embaralhada na tela.

Só EM · **Como se classifica o mapa das paradas de ônibus?**

- **[certa]** Temático, porque destaca um assunto sobre uma base<br>Tela: Isso. As paradas são o assunto. As ruas e o lago são a base.
- [errada] De base, porque mostra ruas e o lago · `tematico-base`<br>Tela: Não. As ruas e o lago são o apoio. O assunto são as paradas.
- [errada] Político, porque mostra o que as pessoas construíram · `tematico-politico`<br>Tela: Não. O mapa político mostra limites, como os de países, estados e municípios.
- Ordem embaralhada na tela.

Só EM · **Imagine um mapa oficial que deixa de fora uma comunidade da beira do lago, mas mostra os prédios vizinhos. O que isso indica?**

- **[certa]** Que a escolha do que aparece pode refletir interesses de quem fez o mapa<br>Tela: Isso. Por isso, ao ler um mapa, pergunte quem fez e para quê.
- [errada] Que a escala não permite mostrar construções · `omissao-escala`<br>Tela: Não. Os prédios vizinhos aparecem na mesma escala.
- [errada] Que o mapa é neutro, porque é oficial · `mapa-neutro`<br>Tela: Não. Todo mapa resulta de escolhas, também o oficial.
- Ordem embaralhada na tela.
<!-- /mapear:perguntas -->

### Frase final

<!-- mapear:frase -->
6º ano: "O mapa mostra o lugar visto de cima, só com o que a pessoa precisa saber. Os símbolos ficam no lugar das coisas, e a legenda explica cada um."

EM: "Todo mapa seleciona e simplifica. O que entra nele depende de para que ele serve e de quem o faz."
<!-- /mapear:frase -->

### Dados usados

| Dado | Valor na atividade | Fonte |
|---|---|---|
| Altura da chaminé | 117 m | a mesma de O Sol no céu |
| Ruas, prédios, praças e margem | posição real | colaboradores do OpenStreetMap (ODbL) |
| Caminho do Hu | da Rua dos Andradas à orla, pela Rua General Salustiano, Praça Júlio Mesquita e Avenida Presidente João Goulart | OpenStreetMap |
| Paradas de ônibus | cinco, na posição real | OpenStreetMap, 22/12/2026 |
| Horizonte | relevo e cor reais | SRTM, NASA; Sentinel-2 cloudless 2016, EOX |

Ilustrativos: os carros, a maior parte das árvores, a hora do Sol e o ponto de encontro. O Centro aparece plano, sem a subida de verdade. No mapa, os
carros aparecem cerca de três vezes maiores do que são.

### Diferenças entre 6º ano e EM

- **Etapas:** quatro no 6º ano; o EM tem a mais a etapa dos três mapas.
- **Perguntas:** o EM tem a mais a da vista que o mapa usa, a da generalização, a do modo de implantação e as três da etapa 5. O 6º ano tem a mais a da vista de cima e a de quem chega de barco.
- **Alternativas erradas:** partem de confusões comuns, como título com legenda e projeção com generalização. A explicação diz qual foi a confusão.
- **Termos:** generalização cartográfica, modos de implantação e mapa temático só têm janela no EM.
- **Frase final:** a do 6º ano fala do que entra no mapa, dos símbolos e da legenda; a do EM, da seleção e da finalidade.

### Mensagens para o caderno

A atividade envia por `postMessage`. `acerto` sai só quando o aluno acerta na primeira tentativa. `erros` traz também a procura da chaminé
no lugar errado, vista de cima (`chamine-de-cima`), e o motivo de cada vez que o Hu se perdeu: `sem-ruas`, `carro-no-mapa`, `sem-usina`,
`sombra-no-mapa`, `sem-lago` e `arvores-no-mapa`. A parada da etapa 3, com os dois pontos iguais, não entra em `erros`, porque
faz parte do roteiro. Na 4, `mapa-virado`. Na 5, `onibus-sem-ruas`, `onibus-sem-paradas`, `onibus-arvores`, `enchente-sem-lago`, `enchente-sem-predios`,
`enchente-sem-ruas` e `enchente-arvores`.

Exemplos reais, de um teste automático no 6º ano que errou de propósito:

```json
{"lab":"mapear","evento":"acerto"}
```

```json
{"lab":"mapear","evento":"fim","certas":3,"total":10,"erros":["chamine-de-cima","obliqua-vertical","distancia","carro-no-mapa","sem-usina","sombra-no-mapa","arvores-no-mapa","mesmo-mapa","rua-area","rua-ponto","lago-ponto","legenda-escala","mapa-virado","leste-oeste","titulo-amplo"]}
```

### Capturas

| Arquivo | O que mostra | Uso |
|---|---|---|
| `notas/ponte/mapear/orla.webp` | a orla do Gasômetro na vista oblíqua | capa do cartão |

Crédito da capa: "Cena 3D do Lab de Humanas. Planta: © colaboradores do OpenStreetMap (ODbL). Árvores: Quaternius (CC0). Carros: Kenney (CC0)."

### Dúvidas para o caderno

1. O texto do 6º ano vai usar "vista oblíqua" e "vista vertical" ou "de cima e de lado" e "de cima para baixo"? A tela ensina os dois pares.

## Natural ou cultural

- **Chave e lab:** 6.1 · etapa 1; lab: não tem
- **Série e matéria do caderno:** 6º ano, Paisagem: elementos naturais e culturais; EM, A ciência geográfica
- **Ferramenta:** Luanti
- **Situação:** aprovada pelo professor em 19/12/2026. Não publicada: depende do servidor dos alunos.
- **Versão e última mudança:** 19/12/2026. Oito marcos com bases de pedra baixas.
- **Duração (estimada, ainda sem medir com um aluno):** 10 a 14 minutos
- **Comandos do professor, na ordem:** `/etapa 1` → `/perguntar`, no mirante → `/ir vila` → `/perguntar`, na rua da vila

### O que a aula precisa ensinar antes

Palavras da tela: natureza, pessoas, marco, bandeira, paisagem. No 6º ano, "elementos naturais" e "elementos culturais" só aparecem
nas perguntas finais. No EM, elemento natural, elemento cultural (humanizado) e silvicultura.

Pode vir depois de Elementos da paisagem, que é o espaço de integração. A aula não deve contar antes: que a lavoura, a clareira e o pinheiral são obra das pessoas, embora
sejam verdes ou fiquem na mata; o que predomina em cada lugar.

### Etapas: o que o aluno observa em cada parada

1. **Os marcos.** O aluno anda ou voa até os 8 marcos e finca a bandeira verde ou a laranja. A tela explica cada escolha e mostra os
   marcos que faltam. Ele descobre que nem tudo o que é verde é natural.
2. **Do mirante.** Ele responde o que predomina na vista. A tela explica a resposta. Ele descobre que natureza e trabalho humano
   se misturam.
3. **Na rua da vila.** Ele responde à mesma pergunta em outro lugar. Ele descobre que ali predomina o que as pessoas fizeram, porque
   mudou o lugar de onde olha.

### Perguntas e frases da tela

<!-- vale-natural:falas -->
**Frase na tela em cada momento**

- `/etapa 1`: Ande até cada marco do vale e finque uma bandeira. Verde: a natureza fez. Laranja: as pessoas fizeram.<br>EM: Percorra os marcos do vale e classifique cada elemento. Verde: natural. Laranja: cultural.
- ao chegar num marco: Marco [nome]. Olhe em volta: a natureza fez ou as pessoas fizeram? Escolha a cor (tecla 1 ou 2) e clique.<br>EM: Marco [nome]. O elemento é natural ou cultural? Escolha a cor (tecla 1 ou 2) e clique.
- com os 8 marcos feitos: Você passou por todos os marcos!<br>EM: Você classificou todos os marcos.

**Os 8 marcos**

- RIO **[verde, natural]**: Rio: a água corre sozinha pelo fundo do vale.<br>EM: Rio: elemento natural.
- LAVOURA **[laranja, cultural]**: Lavoura: as pessoas plantaram até a beira do rio, onde antes havia mata.<br>EM: Lavoura sobre a faixa de mata ciliar: elemento cultural.
- MATA CILIAR **[verde, natural]**: Mata ciliar: mata nativa na beira do rio.<br>EM: Mata ciliar: vegetação nativa, elemento natural.
- MATA **[verde, natural]**: Mata nativa: nasceu sozinha na encosta.<br>EM: Vegetação nativa: elemento natural.
- ENCOSTA **[verde, natural]**: Encosta: é o relevo do vale. A natureza fez.<br>EM: Relevo (encosta): elemento natural.
- PONTE **[laranja, cultural]**: Ponte: as pessoas construíram para atravessar o rio.<br>EM: Ponte: elemento cultural.
- CLAREIRA **[laranja, cultural]**: Clareira: as pessoas cortaram a mata. Veja os tocos.<br>EM: Clareira: desmatamento, modificação feita pela sociedade.
- PINHEIRAL **[laranja, cultural]**: Pinheiral: parece mata, mas foi plantado em fileiras.<br>EM: Silvicultura: árvores plantadas em fileiras. É elemento cultural.

**Daqui, o que predomina na paisagem?** · EM: **Deste ponto de observação, que elementos predominam?** (`/perguntar`, no mirante)

- [errada] Predominam elementos naturais<br>Tela: Olhe de novo: a lavoura, o pinheiral, a estrada e a vila foram feitos pelas pessoas. Natureza e trabalho humano se misturam.<br>EM: Lavoura, silvicultura, estrada e vila também ocupam a vista. Natural e cultural aparecem misturados.
- [errada] Predominam elementos culturais<br>Tela: Olhe de novo: a mata, o rio e as encostas ocupam muito da vista. Natureza e trabalho humano se misturam.<br>EM: Relevo, rio e mata nativa ocupam boa parte da vista. Natural e cultural aparecem misturados.
- **[certa]** Natureza e trabalho humano misturados quase por igual<br>EM: Naturais e culturais em proporção parecida<br>Tela: Certo. Daqui se vê mata, rio e encosta, mas também lavoura, pinheiral, estrada e vila. Natureza e trabalho humano se misturam.<br>EM: Certo. Relevo, rio e mata nativa dividem a vista com lavoura, silvicultura, estrada e vila: natural e cultural se misturam.

**Daqui, o que predomina na paisagem?** · EM: **Deste ponto de observação, que elementos predominam?** (`/ir vila` e `/perguntar`)

- [errada] Predominam elementos naturais<br>Tela: Olhe em volta: casas, rua, cercas e horta foram feitas pelas pessoas. Predominam elementos culturais.<br>EM: Casas, rua, cercas e horta são elementos culturais. Aqui a paisagem é cultural ou humanizada.
- **[certa]** Predominam elementos culturais<br>Tela: Certo. Aqui predominam casas, rua, cercas e horta: paisagem cultural ou humanizada.<br>EM: Certo. Predominam elementos culturais: paisagem cultural ou humanizada.
- [errada] Natureza e trabalho humano misturados quase por igual<br>EM: Naturais e culturais em proporção parecida<br>Tela: Daqui quase não se vê a mata nem o rio. Quase tudo em volta foi feito pelas pessoas: predominam elementos culturais.<br>EM: Os elementos naturais quase não aparecem deste ponto. Predominam os culturais: paisagem cultural ou humanizada.
<!-- /vale-natural:falas -->

Perguntas que o professor faz de viva voz, além das da tela: a definir.

### Frase final
<!-- vale-natural:frase -->
6º ano: "As duas são paisagens. Mudou o que predomina, porque mudou o lugar de onde você olha."

EM: "A paisagem é o que se percebe a partir de um ponto de observação: mudou o ponto, mudou o que predomina."
<!-- /vale-natural:frase -->

### Dados usados

O vale é inventado. A faixa de mata ciliar tem 30 m, a largura que o Código Florestal (Lei 12.651/2012, art. 4º) pede para rios com menos de 10 m.

### Diferenças entre 6º ano e EM

As mesmas etapas e perguntas. O 6º ano lê "a natureza fez" e "as pessoas fizeram"; o EM lê "natural" e "cultural".

### Dúvidas para o caderno

Nenhuma. A tela diz só "elementos culturais" nas duas séries.

## Os planos da paisagem

- **Chave e lab:** P-6.1-L1; lab: não tem
- **Série e matéria do caderno:** 6º ano, Paisagem: elementos naturais e culturais; EM, A ciência geográfica
- **Ferramenta:** Luanti
- **Situação:** aprovada pelo professor em 19/12/2026. Não publicada: depende do servidor dos alunos.
- **Versão e última mudança:** 19/12/2026. Segunda parada na clareira, do outro lado do vale.
- **Duração (estimada, ainda sem medir com um aluno):** 6 a 8 minutos
- **Comandos do professor, na ordem:** `/parada 1` (mirante) → `/parada 2` (clareira) → `/parada fim`

### O que a aula precisa ensinar antes

Palavras da tela: perto, no meio, longe, primeiro plano, segundo plano, plano de fundo, luneta. No EM, ponto de observação e
distância relativa.

A aula não deve contar antes: que o mirante vira plano de fundo quando o aluno olha da clareira.

### Etapas: o que o aluno observa em cada parada

1. **Do mirante.** O aluno clica com a luneta em algo perto, algo no meio e algo longe. A tela mostra a distância de cada coisa em
   metros. Ele descobre que o plano depende da distância.
2. **Da clareira.** Ele repete do outro lado do vale. A tela compara as distâncias com as do mirante. Ele descobre que o plano muda com o
   lugar de onde se olha.

### Perguntas e frases da tela

<!-- vale-planos:falas -->
**Frase na tela em cada momento**

- `/parada 1`: Parada 1 de 2 · Do mirante. Com a luneta, clique em algo perto, depois no meio, depois longe.<br>EM: Parada 1 de 2 · Do mirante. Marque um elemento próximo, um intermediário e um distante.
- `/parada 2`: Parada 2 de 2 · Do outro lado do vale. De novo: perto, no meio e longe. Onde ficou o mirante?<br>EM: Parada 2 de 2 · Do outro lado do vale. Outro ponto de observação: marque de novo os três planos.

**O que a tela responde ao que ele faz**

- [nome]: [número] m de você. Fica [nome]. [nome]<br>EM: [nome]: [número] m do ponto de observação. Fica [nome]. [nome]
- [nome]: [número] m de você, quase tão perto quanto [nome] ([número] m). Os dois ficam no mesmo plano. Procure algo mais longe.<br>EM: [nome]: [número] m, distância próxima à de [nome] ([número] m): mesmo plano. Marque um elemento mais distante.
- [nome]: [número] m de você, mais perto que [nome] ([número] m). Agora ele fica [nome]. Procure algo mais longe.<br>EM: [nome]: [número] m, mais próximo que [nome] ([número] m). Passa a ser o elemento [nome]. Marque um mais distante.
- Quanto mais longe de você, mais ao fundo: [nome] perto, [nome] no meio, [nome] longe.<br>EM: Planos pela distância relativa: [nome] (primeiro), [nome] (segundo), [nome] (fundo).
- [nome]: do mirante, estava a [número] m de você; daqui, está a [número] m. E o mirante, de onde você olhou antes, agora está a [número] m. O que está no fundo para uma pessoa pode estar no primeiro plano para outra.<br>EM: [nome]: a [número] m do mirante; a [número] m daqui. O próprio mirante agora está a [número] m, no plano de fundo. O plano depende do ponto de vista.
<!-- /vale-planos:falas -->

Perguntas que o professor faz de viva voz, além das da tela: a definir.

### Frase final
<!-- vale-planos:frase -->
6º ano e EM: "Do mirante, a paisagem se divide em primeiro plano, segundo plano e plano de fundo; de perto, descubro que quase tudo nela mistura natureza e trabalho humano."
<!-- /vale-planos:frase -->

### Dados usados

Distâncias medidas no próprio vale, em metros. O vale é inventado.

### Diferenças entre 6º ano e EM

As mesmas paradas. O EM lê "ponto de observação" e "elemento próximo, intermediário e distante".

### Dúvidas para o caderno

1. Elementos da paisagem diz "plano intermediário" no EM; aqui a tela diz "segundo plano". O caderno prefere qual dos dois?

## Linha do tempo do vale

- **Chave e lab:** P-6.2-L2 / E4b; lab: não tem
- **Série e matéria do caderno:** 6º ano, Transformações da paisagem; EM, Transformações da paisagem e impactos ambientais
- **Ferramenta:** Luanti
- **Situação:** aprovada pelo professor em 19/12/2026. Não publicada: depende do servidor dos alunos.
- **Versão e última mudança:** 19/12/2026. Grupos por época e "O que não muda".
- **Duração (estimada, ainda sem medir com um aluno):** 10 a 15 minutos
- **Comandos do professor, na ordem:** `/epoca 1` (1890) → `/epoca 2` (1925) → `/epoca 3` (1975) → `/epoca 4` (hoje) → `/epoca fim`

### O que a aula precisa ensinar antes

Palavras da tela: época, trilha, lavoura, pinheiral, deslizamento, encosta. No EM, período técnico, forma, rugosidade, silvicultura,
tempo geológico e tempo histórico.

A aula não deve contar antes: o que apareceu em cada época; que a estrada de hoje segue a trilha de 1890; quanto tempo levou o vale.

### Etapas: o que o aluno observa em cada parada

1. **1890.** O aluno acha a trilha e algo que não muda. A tela mostra mata fechada.
2. **1925.** Ele acha as casas e a capela, a estrada e a ponte, a roça e o pasto. Ele descobre as primeiras mudanças feitas pelas pessoas.
3. **1975.** Ele acha as casas novas, a estrada asfaltada, as plantações e o deslizamento. Ele descobre que a mudança acelerou.
4. **Hoje.** Ele procura, na cidade, duas coisas de 1925 que continuam lá. Ele descobre que a paisagem guarda marcas de outras épocas.
5. **Pergunta final.** Ele compara o tempo do vale com o da cidade.

Em todas, a lista na tela mostra o que falta, e o livro de dicas ajuda a achar.

### Perguntas e frases da tela

<!-- vale-tempo:falas -->
**Frase na tela em cada momento**

- `/epoca 1`: Vale em 1890. Ache o que as pessoas já tinham feito e o que não muda com o tempo.<br>EM: 1890. Identifique a forma produzida pela sociedade e uma forma natural.
- `/epoca 2`: Vale em 1925. Ache o que apareceu nesta época e o que não mudou.<br>EM: 1925. Marque as formas deste período técnico e uma que permanece igual.
- `/epoca 3`: Vale em 1975. Ache o que apareceu nesta época e o que não mudou.<br>EM: 1975. Marque as formas deste período técnico e uma que permanece igual.
- `/epoca 4`: Vale hoje. Ache duas coisas feitas pelas pessoas que já estavam aqui em 1925.<br>EM: Hoje. Marque duas rugosidades: formas de 1925 que permanecem na paisagem.

**O que a tela responde ao que ele faz**

- Certo: apareceu em [nome].<br>EM: Certo: forma de [nome].
- Isso já estava aqui antes de [nome]. Procure uma coisa que apareceu em [nome].<br>EM: Forma anterior a [nome]. Marque uma forma produzida em [nome].
- Isso já estava aqui muito antes da primeira casa. Procure uma coisa que apareceu em [nome].<br>EM: Elemento natural, anterior à ocupação. Marque uma forma produzida em [nome].
- Isso a natureza fez. Procure o que as pessoas já tinham feito aqui.<br>EM: Elemento natural. Marque a forma produzida pela sociedade.
- Isso não muda: a natureza fez, e está igual em todas as épocas.<br>EM: Forma natural: permanece igual em todos os períodos. O tempo da natureza é outro.
- Certo: isso já estava aqui em 1925.<br>EM: Certo: rugosidade, forma de 1925 que permanece.
- Isso é de [nome]. Procure uma coisa que já estava aqui em 1925.<br>EM: Forma de [nome]. Marque uma forma de 1925 que permanece.
- Isso a natureza fez e não mudou desde 1890. Procure uma construção que já estava aqui em 1925.<br>EM: Elemento natural. Marque uma forma construída em 1925 que permanece.

**O que levou mais tempo para ficar como está?** · EM: **Compare o tempo do entalhamento do vale com o da urbanização:** (`/epoca fim`)

- **[certa]** O vale, cavado pelo rio<br>EM: O entalhamento do vale pelo rio foi muito mais longo (tempo geológico)<br>Tela: Certo. O rio levou centenas de milhares de anos para cavar o vale. A vila de 1925 virou cidade em menos de cem anos.<br>EM: Certo. O entalhamento do vale é tempo geológico: centenas de milhares de anos. A urbanização é tempo histórico, acelerado pela técnica: menos de cem anos.
- [errada] A cidade, desde as primeiras casas<br>EM: A urbanização foi mais longa, porque exigiu técnicas acumuladas<br>Tela: A primeira casa é de 1925: a cidade levou menos de cem anos. O rio levou centenas de milhares de anos para cavar o vale.<br>EM: A urbanização levou menos de cem anos (1925 a hoje): tempo histórico. O entalhamento do vale é tempo geológico: centenas de milhares de anos.
- [errada] Os dois levaram mais ou menos o mesmo tempo<br>EM: Os dois processos ocorreram em escalas de tempo parecidas<br>Tela: O rio levou centenas de milhares de anos para cavar o vale; a cidade, menos de cem. São tempos muito diferentes.<br>EM: As escalas são muito diferentes: tempo geológico (centenas de milhares de anos) e tempo histórico (menos de cem anos).
<!-- /vale-tempo:falas -->

Perguntas que o professor faz de viva voz, além das da tela: a definir.

### Frase final
<!-- vale-tempo:frase -->
6º ano e EM: "O rio levou centenas de milhares de anos para cavar o vale; as pessoas mudaram tudo em menos de cem."
<!-- /vale-tempo:frase -->

### Dados usados

As datas e o vale são inventados, para comparar quatro épocas. "Centenas de milhares de anos" para o rio cavar o vale é ordem de grandeza, sem fonte na tela.

### Diferenças entre 6º ano e EM

As mesmas épocas e a mesma pergunta. O EM usa "formas", "rugosidades", "tempo geológico" e "tempo histórico".

### Dúvidas para o caderno

1. O texto do EM apresenta "rugosidade" (Milton Santos) antes desta atividade?

## Onde fundar a vila?

- **Chave e lab:** P-6.3-L3 / E2; lab: não tem
- **Série e matéria do caderno:** 6º ano, O espaço geográfico; EM, Conceitos fundamentais da Geografia
- **Ferramenta:** Luanti
- **Situação:** aprovada pelo professor em 19/12/2026. Não publicada: depende do servidor dos alunos.
- **Versão e última mudança:** 19/12/2026. No 6º ano, só a casa; estrada e roça ficam no EM.
- **Duração (estimada, ainda sem medir com um aluno):** 6º ano, 8 minutos; EM, 15 minutos
- **Comandos do professor, na ordem:** 6º ano: `/vila_nova` → `/chuva_forte` → `/parar` → `/vila_nova fim`. EM: `/vila_nova` → `/vila_nova estrada` → `/vila_nova roca` → `/chuva_forte` → `/parar` → `/vila_nova fim`

### O que a aula precisa ensinar antes

Palavras da tela: várzea, encosta, terraço, cheia, terreno. No EM, leito maior, movimento de massa, erosão, sedimentos, objeto técnico,
determinismo.

A aula não deve contar antes: qual terreno alaga, qual desliza e por que a vila foi feita no terraço.

### Etapas: o que o aluno observa em cada parada

1. **Construir.** O aluno escolhe a várzea, a encosta ou o terraço e constrói a casa. No EM, abre também um trecho de estrada e planta uma
   roça.
2. **Chuva forte.** O rio sobe 3 m e a encosta desliza. A tela diz o que aconteceu com cada coisa que ele construiu. Ele descobre o custo
   de cada escolha.
3. **A água baixa.** O estrago continua no vale. Ele responde por que a vila foi feita no terraço.

### Perguntas e frases da tela

<!-- vale-vila:falas -->
**Frase na tela em cada momento**

- `/vila_nova`: Escolha um terreno e construa a sua casa. Ande até lá e clique no chão.<br>EM: Escolha o terreno da sua casa: várzea, encosta ou terraço. Vá até ele e clique no chão.
- `/vila_nova estrada`, só EM: EM: Agora a via. Escolha um dos traçados (estacas amarelas) e clique junto a ele para abrir um trecho.
- `/vila_nova roca`, só EM: EM: Agora a roça: no PLANO ou na ENCOSTA. Vá até o terreno e clique no chão.
- `/chuva_forte`: Vai cair uma chuva muito forte. Fique onde está e olhe o vale.<br>EM: Chuva intensa a caminho. Permaneça onde está e observe o vale.
- depois da chuva: Veja o que aconteceu com o que você construiu. A lista à direita mostra cada peça.<br>EM: Observe o que aconteceu com cada objeto que você construiu. A lista à direita resume.
- `/parar`: A água baixou e clareou. O estrago da chuva continua no vale.<br>EM: A água baixou e clareou. Os danos da chuva permanecem no vale.

**O que a tela responde ao que ele faz**

- A água chegou à sua casa. A várzea é a parte do vale que o rio ocupa nas cheias.<br>EM: A cheia ocupou o leito maior. A ocupação da várzea expõe a população às cheias.
- A terra da encosta desceu com a sua casa. Sem mata, a chuva forte solta a terra da encosta.<br>EM: Encosta desmatada e chuva intensa: movimento de massa. A casa foi atingida pelo deslizamento.
- Sua casa ficou seca e firme. O terraço é plano e fica acima de onde as cheias chegam.<br>EM: Fora do leito maior e em terreno estável: a natureza condiciona, a sociedade escolhe.
- EM: Roça no plano: sem erosão e fora da cheia.
- EM: Solo exposto em declive: a enxurrada levou o solo (erosão) e o rio recebeu os sedimentos.
- EM: Objeto técnico no leito maior: a via existe, mas a cheia interrompe a circulação.
- EM: A via da meia encosta ficou fora da cheia, com custo: [número] m a mais de extensão e [número] m de subidas no traçado.

**Por que a vila de verdade foi feita no terraço?** · EM: **Por que a vila real foi construída no terraço?** (`/vila_nova fim`)

- **[certa]** Porque é plano e firme e fica acima de onde as cheias chegam<br>EM: Porque fica fora do leito maior e em terreno plano e estável<br>Tela: Certo. O terraço é plano e firme e fica acima das cheias. As pessoas escolheram bem o lugar.<br>EM: Certo. A natureza condiciona: o terraço fica fora do leito maior. A escolha do lugar foi da sociedade.
- [errada] Porque o rio obrigou as pessoas a morar longe dele<br>EM: Porque o relevo determina onde cada sociedade vive<br>Tela: O rio não obriga ninguém: dá para morar na várzea, mas a cheia cobra caro. Foi uma escolha das pessoas.<br>EM: Determinismo: o relevo condiciona, mas não determina. A ocupação da várzea é possível; o risco é que muda.
- [errada] Porque perto do rio a terra é ruim para construir<br>EM: Porque, com técnica, qualquer terreno serve, e o terraço era o mais barato<br>Tela: A terra da várzea é boa, tanto que dá vontade de construir ali. O problema é a água das cheias.<br>EM: A técnica não elimina a cheia: a ocupação do leito maior continua exposta a ela.
- [errada] Porque no alto da encosta não havia espaço<br>Tela: Espaço havia. Mas a encosta sem mata desliza com a chuva forte.<br>EM: Havia espaço. O problema da encosta desmatada é a instabilidade com chuva intensa.
<!-- /vale-vila:falas -->

Perguntas que o professor faz de viva voz, além das da tela: a definir.

### Frase final
<!-- vale-vila:frase -->
6º ano: "O relevo e o rio não mandam onde construir, mas cobram caro de quem ignora o que eles fazem."

EM: "O relevo e o rio não mandam onde construir, mas cobram caro de quem ignora o que eles fazem. A natureza condiciona possibilidades, mas as respostas dependem da história."
<!-- /vale-vila:frase -->

### Dados usados

A cheia de 3 m, o vale e as construções são inventados.

### Diferenças entre 6º ano e EM

O 6º ano constrói só a casa. O EM constrói casa, estrada e roça e discute determinismo.

### Dúvidas para o caderno

1. A pergunta final do EM trata de determinismo. O texto apresenta a palavra antes?

## O terreno vira bairro

- **Chave e lab:** P-6.5-L4 / E3; lab: não tem
- **Série e matéria do caderno:** 6º ano, Trabalho, atividades econômicas e paisagens; EM, A produção do espaço geográfico
- **Ferramenta:** Luanti
- **Situação:** aprovada pelo professor. Não publicada: depende do servidor dos alunos.
- **Versão e última mudança:** dezembro de 2026. Dez lotes, com os agentes chamados um de cada vez.
- **Duração (estimada, ainda sem medir com um aluno):** 6º ano, 10 a 12 minutos; EM, 15 minutos
- **Comandos do professor, na ordem:** 6º ano: `/agente` → `/agente moradores` → `/agente estado` → `/agente empresa` → `/agente movimento` → `/agente fim`. EM: os mesmos, com `/agente promotor` e `/agente proprietario` antes de `/agente fim`

### O que a aula precisa ensinar antes

Palavras da tela: agente, lote, moradores, Estado (a prefeitura), empresa, movimento, posto de saúde, preço do m². No EM, movimento
social, promotor imobiliário, proprietário fundiário, infraestrutura, valorização.

A aula não deve contar antes: quem ganha e quem perde com cada mudança; que o lote cercado valoriza sem obra.

### Etapas: o que o aluno observa em cada parada

1. **O terreno vazio.** A tela mostra dez lotes ao lado da vila.
2. **Moradores.** O aluno faz três casas e a praça, um lote por vez.
3. **Estado.** Ele asfalta a rua e faz a escola. O preço do m² sobe. Ele descobre que um agente muda muito com poucos toques.
4. **Empresa.** Ele abre o mercado e escolhe onde fica o estacionamento, na praça ou num lote livre. Ele vê quem ganha e quem perde.
5. **Movimento.** Ele junta o apoio das três casas e leva a faixa à escola. O posto de saúde aparece.
6. **Promotor e proprietário (só EM).** Ele troca duas casas por edifícios, e as famílias vão para a encosta. Depois cerca um lote, que
   valoriza sem obra.

### Perguntas e frases da tela

<!-- vale-bairro:falas -->
**Frase na tela em cada momento**

- `/agente`: Um terreno vazio ao lado da vila. Ninguém mora aqui ainda. Espere o professor chamar o primeiro agente.<br>EM: Terra à espera: um lote vazio ao lado da vila. Aguarde o professor chamar o primeiro agente.
- `/agente moradores`: Agora você faz o papel dos moradores. Construa 3 casas e uma praça: clique no chão de um lote livre.<br>EM: Agente: moradores. Construa 3 casas e uma praça nos lotes livres.
- `/agente estado`: Agora você é o Estado (a prefeitura). Abra a rua (clique na trilha) e faça a escola num lote livre.<br>EM: Agente: Estado. Implante a infraestrutura: asfalte a rua (clique na trilha) e construa a escola num lote livre.
- `/agente empresa`: Agora você é uma empresa. Abra o mercado num lote ao lado da praça. Depois, escolha onde fica o estacionamento.<br>EM: Agente: empresa. Instale o mercado num lote vizinho à praça e decida onde fica o estacionamento.
- `/agente movimento`: Agora você é o movimento dos moradores. O bairro quer um posto de saúde: junte o apoio das 3 casas e leve a faixa à escola.<br>EM: Agente: movimento social. Reivindique um posto de saúde: reúna o apoio das 3 casas e leve a faixa à escola.
- `/agente promotor`, só EM: EM: Agente: promotor imobiliário. Compre 2 casas (clique nelas) e erga edifícios no lugar.
- `/agente proprietario`, só EM: EM: Agente: proprietário fundiário. Cerque um lote livre, ponha à venda e não construa nada.

**O que a tela responde ao que ele faz**

- Casa pronta no lote [número] ([número] de 3). Cada casa muda um lote: os moradores constroem casas e organizam o bairro.<br>EM: Casa no lote [número] ([número] de 3): os moradores produzem o espaço no cotidiano, casa por casa.
- Operários asfaltaram a rua inteira de uma vez: [número] m. O preço do m² subiu para R$ [número] (ilustrativo).<br>EM: Infraestrutura: [número] m de rua asfaltada de uma vez. O m² passou a R$ [número] (valores ilustrativos).
- Pedreiros levantaram a escola no lote [número]. O Estado constrói estradas, escolas e hospitais.<br>EM: Escola no lote [número]: o Estado intervém com equipamentos públicos.
- Quem estaciona ganha. Quem jogava bola e descansava ali perdeu um espaço público.<br>EM: O espaço público virou estacionamento: a empresa ganha, quem usava a praça perde.
- A praça ficou. O estacionamento ficou mais longe, e o bairro manteve o espaço de todos.
- Sozinho, ninguém ouve. Junte antes o apoio das 3 casas (clique na porta de cada uma).
- O movimento não levantou nenhuma parede, mas o posto existe porque os moradores se juntaram e reivindicaram. O Estado atendeu: lote [número].<br>EM: Ação coletiva: o movimento disputou um equipamento público e o Estado atendeu. Posto no lote [número].
- EM: Edifício de 4 andares no lote [número]. A infraestrutura valorizou a terra: quem pagava aluguel saiu. Famílias antigas que ficaram: [número] de 3.
- EM: A família que saiu foi morar na encosta sem mata, onde a terra é mais barata e o risco de deslizamento é maior.
- EM: O lote [número] valorizou sem nenhuma obra, com a rua, a escola e o mercado que os outros fizeram. Vale R$ [nome].

**O que o bairro mostra?** · EM: **O que a produção deste bairro mostra?** (`/agente fim`)

- **[certa]** Muita gente muda o lugar, mas cada um com um poder diferente<br>EM: Poderes desiguais: a valorização pode expulsar quem já morava ali<br>Tela: Certo. Todos mudaram o terreno, mas não do mesmo jeito: o Estado e a empresa mudaram muito com poucos toques.<br>EM: Certo. Os agentes têm recursos e capacidades de decisão desiguais, e a valorização expulsou famílias antigas.
- [errada] O governo decide como cada rua e cada bairro vai ser<br>EM: Todos os agentes têm o mesmo poder, pois todos votam<br>Tela: O Estado abriu a rua, mas as casas são dos moradores, o mercado é da empresa e o posto veio da luta do movimento.<br>EM: O voto não iguala o poder: o promotor comprou casas e o proprietário do lote lucrou sem construir.
- [errada] As mudanças são boas para todos que moram no bairro<br>EM: A valorização imobiliária beneficia todos os moradores<br>Tela: Nem todos ganharam: quem jogava bola e descansava na praça perdeu o espaço para o estacionamento.<br>EM: A valorização expulsou quem pagava aluguel, e a praça virou estacionamento: houve quem perdesse.<br>Ou, em outra escolha: Nem sempre. Se o estacionamento fosse na praça, quem usava a praça perderia o espaço.<br>EM: A valorização expulsou quem pagava aluguel: famílias antigas foram para a encosta.
- [errada] Só quem constrói muda o espaço<br>EM: A técnica define sozinha a direção das mudanças<br>Tela: O movimento não construiu nada, e o posto existe porque ele reivindicou.<br>EM: A rua asfaltada é técnica, mas quem decidiu onde e para quem foram os agentes, com poderes diferentes.
<!-- /vale-bairro:falas -->

Perguntas que o professor faz de viva voz, além das da tela: a definir.

### Frase final
<!-- vale-bairro:frase -->
6º ano: "Muita gente muda o lugar, mas cada um com um poder diferente."

EM: "Muita gente muda o lugar, mas cada um com um poder diferente. A produção do espaço é também produção de desigualdades."
<!-- /vale-bairro:frase -->

### Dados usados

O preço do m² é ilustrativo, e a tela avisa: começa em R$ 80; a rua soma 40, a escola 20, o mercado 15, o posto 10, cada edifício 25, cada casa e a praça 5.

### Diferenças entre 6º ano e EM

O EM tem dois agentes a mais, outra pergunta final e o vocabulário da valorização imobiliária.

### Dúvidas para o caderno

Nenhuma. O comando agora é `/agente proprietario` (o antigo ainda funciona), e a tela diz "proprietário fundiário".

## Ache o norte no vale

- **Chave e lab:** P-6.6-L6; lab: não tem
- **Série e matéria do caderno:** 6º ano, Orientação no espaço geográfico; EM, Orientação e localização
- **Ferramenta:** Luanti
- **Situação:** aprovada pelo professor em 19/12/2026. Não publicada: depende do servidor dos alunos.
- **Versão e última mudança:** 19/12/2026.
- **Duração (estimada, ainda sem medir com um aluno):** 6 a 8 minutos
- **Comandos do professor, na ordem:** `/norte 1` (manhã) → `/norte 2` (Nordeste e meia-volta) → `/norte 3` (tarde) → `/norte 4` (meio-dia) → `/norte fim`

### O que a aula precisa ensinar antes

Palavras da tela: Norte, Sul, Leste, Oeste, nascente, poente, rosa dos ventos, Nordeste, Noroeste, Sudoeste, a pino. No EM, Norte
geográfico, pontos cardeais e colaterais, zona tropical, 30° S.

Combina com O Sol no céu, que usa os mesmos braços. A aula não deve contar antes: onde o Sol está ao meio-dia.

### Etapas: o que o aluno observa em cada parada

1. **Manhã.** Sem bússola nem mapa, o aluno abre o braço direito para o Sol e clica. A rosa dos ventos aparece no chão. Ele descobre o
   Norte.
2. **Nordeste.** Ele se vira para o Nordeste e dá meia-volta. Ele descobre que a rosa não gira: quem gira é ele.
3. **Tarde.** Com o Sol se pondo à esquerda, ele acha o mesmo Norte.
4. **Meio-dia.** Ele aposta onde vai estar o Sol, e o relógio avança. Ele descobre que o Sol fica do lado norte do céu.

### Perguntas e frases da tela

<!-- vale-norte:falas -->
**Frase na tela em cada momento**

- `/norte 1`: O Sol acabou de nascer. Abra o braço direito para ele, olhe para a frente e clique com a rosa dos ventos.
- `/norte 2`: Use a rosa no chão. Vire-se para o nordeste e clique.
- depois de achar o Nordeste: Agora dê meia-volta e clique: para onde você olha?
- `/norte 3`: Fim da tarde: o Sol está se pondo. Fique com ele à sua esquerda e clique.
- `/norte 4`: Para onde vai estar o Sol ao meio-dia? Vire-se para esse lado do céu e clique.
- quando o relógio chega ao meio-dia: Meio-dia. Olhe onde o Sol está.

**O que a tela responde ao que ele faz**

- Isso: você olha para o norte. O Sol está à sua direita, no leste. Atrás fica o sul; à esquerda, o oeste. A rosa no chão mostra os oito pontos.<br>EM: Isso: norte geográfico à frente. O nascente, a leste, está à sua direita; o sul atrás; o oeste, o poente, à esquerda. A rosa no chão mostra os pontos cardeais e colaterais.
- Você está olhando para o Sol: ali é o leste, o nascente. Abra o braço direito para ele e olhe para a frente.
- O Sol ficou à sua esquerda: você abriu o braço esquerdo e está olhando para o sul.
- O Sol ficou às suas costas: você olha para o oeste, o poente. Abra o braço direito para o Sol.
- Isso: o nordeste, entre o norte e o leste. A vila fica a nordeste de você.
- Aí é o noroeste, entre o norte e o oeste. O nordeste fica entre o norte e o leste, o lado em que o Sol nasceu.
- Você olha para o sudoeste. A vila continua a nordeste: a rosa não girou, quem girou foi você. O que estava à frente agora está atrás.
- Isso: o Sol se põe no oeste, à sua esquerda, e você olha de novo para o norte, para a mesma letra N.
- Você está olhando para o Sol: ali é o oeste, o poente. Deixe-o à sua esquerda e olhe para a frente.
- O Sol está à sua direita: assim você olha para o sul. De tarde o Sol está no oeste, o poente: deixe-o à esquerda.
- Você apostou no norte, e o Sol está lá: alto, do lado norte do céu. No sul do Brasil, ao meio-dia, ele fica para o norte, e a sombra aponta para o sul.<br>EM: Você apostou no norte, e o Sol está lá. A cerca de 30° S, ao meio-dia o Sol fica do lado norte do céu o ano inteiro, e a sombra aponta para o sul.
- Você apostou que ele estaria a pino, bem em cima. Ele está alto, mas do lado norte do céu. No sul do Brasil, ao meio-dia, a sombra aponta para o sul.<br>EM: Você apostou no Sol a pino. A cerca de 30° S, fora da zona tropical, ele nunca chega a pino: ao meio-dia fica do lado norte, e a sombra aponta para o sul.
- Você apostou no [nome]. O Sol está do lado norte do céu: no sul do Brasil, ao meio-dia, ele fica para o norte, e a sombra aponta para o sul.<br>EM: Você apostou no [nome]. A cerca de 30° S, ao meio-dia o Sol fica do lado norte do céu o ano inteiro, e a sombra aponta para o sul.

**Uma pessoa vê o Sol nascer à sua esquerda. Para onde ela olha?** (`/norte fim`)

- [errada] Para o norte<br>Tela: O norte fica à frente de quem abre o braço direito para o nascente. Com o Sol à esquerda, é o contrário: ela olha para o sul.
- **[certa]** Para o sul<br>Tela: Certo. Com o nascente, o leste, à esquerda, ela olha para o sul.
- [errada] Para o leste<br>Tela: Ela olharia para o leste se o Sol nascesse à frente dela. Com o Sol à esquerda, ela olha para o sul.
- [errada] Para o oeste<br>Tela: O oeste é o poente, o lado em que o Sol se põe. Com o nascente à esquerda, ela olha para o sul.
<!-- /vale-norte:falas -->

Perguntas que o professor faz de viva voz, além das da tela: a definir.

### Frase final
<!-- vale-norte:frase -->
6º ano e EM: "Quem abre o braço direito para onde o Sol nasce fica com o norte à frente, o sul atrás e o oeste à esquerda."
<!-- /vale-norte:frase -->

### Dados usados

O Sol do jogo está inclinado 30°, como na latitude de cerca de 30° sul. O tamanho do Sol e a passagem rápida das horas são do jogo.

### Diferenças entre 6º ano e EM

As mesmas paradas e a mesma pergunta. O EM lê "norte geográfico", "pontos colaterais" e a latitude.

### Dúvidas para o caderno

Nenhuma. As direções aparecem com minúscula.

## Subir sobre o vale

- **Chave e lab:** P-6.8-L7; lab: não tem
- **Série e matéria do caderno:** 6º ano, Representações do espaço geográfico; EM, Fundamentos da cartografia
- **Ferramenta:** Luanti
- **Situação:** aprovada pelo professor em 20/12/2026. Não publicada: depende do servidor dos alunos.
- **Versão e última mudança:** 22/12/2026. Alternativas novas na pergunta final do 6º ano. As frases são provisórias até o texto da matéria chegar.
- **Duração (estimada, ainda sem medir com um aluno):** 5 a 7 minutos
- **Comandos do professor, na ordem:** `/subir 1` (rua) → `/subir 2` (30 m) → `/subir 3` (120 m) → `/subir 4` (mapa) → `/subir fim`. Antes, desligar o minimapa redondo no aparelho do aluno

### O que a aula precisa ensinar antes

Palavras da tela: capela, vista oblíqua, planta, mapa, símbolos, legenda. No EM, vista vertical, projeção, generalização cartográfica.

A aula não deve contar antes: que a fachada some na vista de cima e os telhados se parecem.

### Etapas: o que o aluno observa em cada parada

1. **Na rua.** O aluno acha a capela e clica nela com a luneta. A tela mostra a fachada inteira.
2. **A 30 m.** Ele acha a mesma capela de cima e de lado. É a vista oblíqua.
3. **A 120 m.** Ele olha reto para baixo e procura a capela entre os telhados. Ele descobre que a fachada some e cabe mais lugar.
4. **O mapa.** Ele voa até a ponte guiado só pelo mapa no canto da tela. Ele descobre que o mapa escolhe o que mostrar.

### Perguntas e frases da tela

<!-- vale-subir:falas -->
**Frase na tela em cada momento**

- `/subir 1`: Você está na rua da vila. Mire a luneta na capela, no fim da rua, e clique.
- `/subir 2`: Você subiu 30 m. Ache a capela de novo e clique.
- `/subir 3`: 120 m acima da vila, olhando reto para baixo. Ache a capela e clique.
- `/subir 4`: O mapa apareceu no canto da tela. Ache a ponte nele e voe até lá.

**O que a tela responde ao que ele faz**

- Daqui você vê a capela de frente: as colunas de pedra, o vitral colorido, o beiral do telhado. É assim que a gente vê a paisagem andando.
- De cima e de lado: você vê o telhado da capela e ainda um pouco das colunas e do vitral. É a vista oblíqua.<br>EM: Vista oblíqua: de cima e de lado, aparecem o telhado e ainda parte das colunas e do vitral. A forma dos objetos já se mistura com a posição deles.
- Olhando reto para baixo, você vê a vila como numa planta: só o telhado, o formato e o lugar de cada coisa. As colunas e o vitral sumiram.<br>EM: Vista vertical: olhando a 90° para baixo, você vê só a forma e a posição de cada objeto, como numa planta. É a projeção que o mapa usa; as colunas e o vitral sumiram.
- Quanto mais alto, mais lugar cabe na tela e menos detalhe se vê.<br>EM: Quanto maior a altura, maior a área vista e menor o detalhe: a mesma relação da escala.
- Esse é o telhado de uma casa. De cima, a fachada some e os telhados se parecem: procure pelo formato e pelo lugar, no fim da rua.
- Essa é a biblioteca, do outro lado da rua. A capela fica no fim da rua, do lado do rio.
- No mapa, o rio virou uma faixa azul, a mata uma mancha verde-escura e a estrada uma linha. O mapa não mostra tudo: mostra o que serve, com cores e símbolos.<br>EM: O minimapa é uma generalização cartográfica: simplifica e escolhe. O rio virou uma faixa azul, a mata uma mancha verde-escura e a estrada uma linha.

**O que o mapa mostra que a vista do alto não mostra?** · EM: **O que diferencia um mapa de uma imagem vertical do mesmo lugar?** (`/subir fim`)

- [errada] Tudo, como uma foto<br>EM: Nada: o mapa é uma imagem vertical reduzida, sem escolha<br>Tela: A vista do alto é que mostra tudo, como uma foto. O mapa escolhe só o que interessa e usa símbolos, explicados na legenda.<br>EM: A imagem vertical registra tudo o que aparece. O mapa é uma generalização: seleciona, simplifica e usa símbolos explicados na legenda.
- [errada] O lugar visto de cima e de lado<br>EM: O mapa representa o terreno em vista oblíqua<br>Tela: Essa é a vista oblíqua. O mapa usa a vista reta para baixo, com símbolos explicados na legenda.<br>EM: O mapa usa a projeção vertical, não a vista oblíqua. Ele seleciona, simplifica e usa símbolos explicados na legenda.
- **[certa]** Símbolos e só o que interessa, explicados na legenda<br>EM: O mapa seleciona e simplifica, com símbolos explicados na legenda<br>Tela: Certo. O mapa escolhe o que mostrar e troca as coisas por símbolos; a legenda explica cada um.<br>EM: Certo. O mapa é uma generalização cartográfica: seleciona o que interessa, simplifica e usa símbolos explicados na legenda.
- [errada] Mais detalhes que a vista da rua<br>EM: O mapa tem mais detalhe que a imagem, porque é feito de perto<br>Tela: Da rua você via mais detalhe: as colunas, o vitral. O mapa mostra menos detalhe e mais lugar, com símbolos explicados na legenda.<br>EM: O mapa tem menos detalhe que a imagem: ele generaliza. Seleciona, simplifica e usa símbolos explicados na legenda.
<!-- /vale-subir:falas -->

Perguntas que o professor faz de viva voz, além das da tela: a definir.

### Frase final
<!-- vale-subir:frase -->
6º ano: "A vista vertical mostra o lugar como ele é visto de cima; o mapa escolhe o que mostrar e usa símbolos, explicados na legenda."

EM: "A imagem vertical registra o lugar visto de cima; o mapa é uma generalização: seleciona, simplifica e usa símbolos explicados na legenda."
<!-- /vale-subir:frase -->

### Dados usados

Alturas de 30 m e 120 m no vale inventado.

### Diferenças entre 6º ano e EM

As mesmas paradas. O EM tem outra redação da pergunta final e usa "generalização cartográfica".

### Dúvidas para o caderno

1. O mapa do jogo não tem legenda, mas a conclusão fala em legenda. O caderno mostra uma ao lado?

## Cem metros a pé

- **Chave e lab:** P-6.9-L8 / E10; lab: não tem
- **Série e matéria do caderno:** Escala cartográfica, nas duas séries
- **Ferramenta:** Luanti
- **Situação:** aprovada pelo professor em 20/12/2026. Não publicada: depende do servidor dos alunos.
- **Versão e última mudança:** 22/12/2026. Alternativas novas na pergunta final do 6º ano. As frases são provisórias até o texto da matéria chegar.
- **Duração (estimada, ainda sem medir com um aluno):** 5 a 7 minutos
- **Comandos do professor, na ordem:** `/cem 1` (palpite e caminhada) → `/cem 2`, quando todos chegarem (linha reta) → `/cem fim`

### O que a aula precisa ensinar antes

Palavras da tela: metro, palpite, linha reta, régua, mapa, escala. No EM, escala numérica e 1:1.000.

Vem antes de Zoom de escalas. A aula não deve contar antes: quantos metros há da ponte à capela, a pé ou em linha reta.

### Etapas: o que o aluno observa em cada parada

1. **Palpite e caminhada.** O aluno escolhe entre cerca de 30 m, 100 m, 300 m e 1 km. Depois anda da ponte à porta da capela, com um
   contador de metros na tela. Ele compara o palpite com o que andou.
2. **Linha reta.** Um fio listrado a cada 10 m liga os dois lugares. Ele descobre que a linha reta é mais curta que o caminho.
3. **Pergunta final.** O 6º ano explica a diferença. O EM calcula a medida num mapa.

### Perguntas e frases da tela

<!-- vale-cem:falas -->
**Frase na tela em cada momento**

- `/cem 1`: Quantos metros você vai andar daqui até a porta da capela, pela estrada e pela rua?<br>EM: Estime: quantos metros você vai percorrer daqui até a porta da capela, pela estrada e pela rua?
- depois do palpite: Ande até a porta da capela, pela estrada e pela rua.
- ao chegar: Você andou [número] m. Seu palpite era [nome].
- `/cem 2`: Em linha reta, da ponte à capela, são [número] m: [nome].<br>EM: Distância em linha reta, da ponte à capela: [número] m, [nome].

**O que a tela responde ao que ele faz**

- Você cortou caminho pelo mato, por isso andou menos que pela estrada e pela rua.
- Você andou [número] m porque a estrada e a rua fazem curvas. A linha reta é o caminho mais curto.
- Você andou [número] m, perto da linha reta, porque cortou caminho. Pela estrada e pela rua seriam uns 107 m.

**No mapa do caderno, a régua mede [número] m da ponte à capela. Por que você andou mais?** · EM: **Num mapa na escala 1:1.000, quantos centímetros tem a reta da ponte à capela ([número] m)?** (`/cem fim`)

- [errada] O mapa é antigo, e as ruas mudaram<br>EM: 65 cm<br>Tela: As ruas são as mesmas. A régua mede a linha reta, o fio que você viu, e não segue as curvas.<br>EM: 65 cm seria a escala 1:100. Em 1:1.000, 1 cm no mapa vale 1.000 cm, que são 10 m: 65 m ÷ 10 m = 6,5 cm.
- **[certa]** A régua mede a linha reta, e o caminho faz curvas<br>EM: 6,5 cm<br>Tela: Certo. A régua do mapa mede a linha reta; quem anda segue a estrada e a rua, que fazem curvas.<br>EM: Certo. Em 1:1.000, 1 cm vale 10 m: 65 m ÷ 10 m = 6,5 cm.
- [errada] A régua mede em centímetros, e eu andei em metros<br>EM: 0,65 cm<br>Tela: Trocar a unidade não muda a distância. A régua mede a linha reta; o caminho faz curvas.<br>EM: 0,65 cm seria a escala 1:10.000. Em 1:1.000, 1 cm vale 10 m: 65 m ÷ 10 m = 6,5 cm.
- [errada] A escala diminuiu a distância<br>EM: 10,7 cm<br>Tela: A escala diminui o desenho, e a conta devolve a distância real. A régua mede a linha reta; o caminho faz curvas.<br>EM: 10,7 cm é o caminho a pé, 107 m. A escala mede a reta: 65 m ÷ 10 m = 6,5 cm.
<!-- /vale-cem:falas -->

Perguntas que o professor faz de viva voz, além das da tela: a definir.

### Frase final
<!-- vale-cem:frase -->
6º ano: "A escala do mapa mede a distância em linha reta. O caminho que a gente anda faz curvas e quase sempre é mais longo."

EM: "A escala numérica relaciona a distância no mapa à distância real em linha reta: em 1:1.000, 1 cm = 10 m. O percurso a pé é maior que a reta."
<!-- /vale-cem:frase -->

### Dados usados

65 m em linha reta e cerca de 107 m a pé (52 pela estrada, 47 pela rua e 8 até a porta), medidos no vale. O vale é inventado.

**Coordenadas para o mapa do caderno.** Em metros: x cresce para leste e z cresce para o norte. O norte fica no alto do mapa.

| Lugar | Onde fica |
|---|---|
| Ponte (começo da caminhada) | centro em x = 1,4 e z = 16; vai de x = −5 a x = 8 |
| Porta da capela (fim) | x = −43, z = 63 |
| Capela | de x = −48 a −38 e de z = 52 a 64 |
| Estrada | reta, de leste a oeste: z de 15 a 17, de x = −52 até x = 99, no mirante; passa pela ponte |
| Rua da vila | reta, de sul a norte: x de −52 a −50, de z = −48 até z = 69; cruza a estrada em z = 16 |
| Caminho da rua até a porta | z = 63, de x = −49 a −43 |
| Vila | de x = −66 a −36 e de z = 6 a 70 |

Caminho a pé, para traçar no mapa: (1,4; 16) → (−51; 16) → (−51; 63) → (−43; 63).

Meio do rio, de sul para norte, com a largura da água:

| z | 0 | 8 | 16 | 24 | 32 | 40 | 48 | 56 | 64 | 72 | 80 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| x do meio | −0,6 | 1,2 | 1,4 | 0,7 | 0,2 | 0,9 | 2,9 | 5,4 | 7,2 | 7,2 | 5,0 |
| largura (m) | 7 | 7 | 8 | 8 | 8 | 8 | 7 | 6 | 6 | 5 | 5 |

Na escala 1:1.000, o trecho de x = −70 a 20 e z = 0 a 80 ocupa 9 cm por 8 cm, e a linha reta mede 6,5 cm.

### Diferenças entre 6º ano e EM

A pergunta final muda: o 6º ano explica por que andou mais; o EM calcula 65 m na escala 1:1.000.

### Dúvidas para o caderno

1. A pergunta do 6º ano cita "o mapa do caderno" com 65 m da ponte à capela. O caderno vai trazer esse mapa?

## Investigue o alagamento

- **Chave e lab:** P-E6-L5; lab: não tem
- **Série e matéria do caderno:** 6º ano, não tem; EM, O raciocínio geográfico
- **Ferramenta:** Luanti
- **Situação:** aprovada pelo professor em 20/12/2026. Não publicada: depende do servidor dos alunos.
- **Versão e última mudança:** 20/12/2026. Quatro paradas, uma por princípio.
- **Duração (estimada, ainda sem medir com um aluno):** 10 a 12 minutos
- **Comandos do professor, na ordem:** `/serie em` → `/alagamento` → `/alagamento 1` → `/alagamento 2` → `/alagamento 3` → `/alagamento 4` → `/alagamento fim` → `/parar`. Se faltar tempo, `/alagamento levar` leva todos à parada aberta

### O que a aula precisa ensinar antes

Palavras da tela: localização, distribuição, extensão, conexão, ocupação humana, relevo, associação. A tela dá uma definição curta de
cada princípio: a posição do fenômeno; como o fenômeno aparece no espaço; o alcance espacial do fenômeno; relações entre fenômenos
e entre lugares.

A aula não deve contar antes: que lugares alagam e que o asfalto e a encosta sem mata mandam a água para o rio.

### Etapas: o que o aluno observa em cada parada

1. **Localização.** O aluno entra num prédio com água e clica nele. A tela dá as coordenadas e os vizinhos.
2. **Distribuição.** Ele voa sobre a cidade, olha as marcas azuis e responde. Ele descobre a faixa ao longo do rio.
3. **Extensão.** Ele finca uma estaca na borda da água. A tela mede a distância até o rio.
4. **Conexão.** Ele clica no que mandou tanta água para o rio. Precisa achar duas ligações: a cidade (asfalto ou telhado) e a encosta
   sem mata.

### Perguntas e frases da tela

<!-- vale-alagamento:falas -->
**Frase na tela em cada momento**

- `/alagamento`: Chuva forte sobre a cidade. O rio está enchendo entre os muros.
- `/alagamento 1`: Localização: onde? Ache um prédio com água dentro e clique nele.
- `/alagamento 2`: Distribuição: como se espalha? Voe sobre a cidade, olhe as marcas azuis e responda.
- `/alagamento 3`: Extensão: até onde chega? Ande até a borda da água e finque uma estaca.
- `/alagamento 4`: Conexão: com o que se relaciona? Clique no que mandou tanta água para o rio.
- `/parar`: A água baixou. As estacas ficam.

**Distribuição: como os lugares alagados aparecem na cidade?** (`/alagamento 2`)

- **[certa]** Juntos, numa faixa ao longo do rio<br>Tela: Certo. Essa é a distribuição: as marcas azuis formam uma faixa contínua dos dois lados do rio.
- [errada] Espalhados pela cidade toda<br>Tela: Voe de novo e olhe as marcas azuis: não há nenhuma no centro antigo nem na encosta. Elas ficam juntas, perto do rio.
- [errada] Numa área muito grande<br>Tela: Isso é a extensão: até onde a água chega. A distribuição pergunta outra coisa: como ela se espalha, juntos ou espalhados?

**Na parada 4, conforme o lugar clicado**

- Rio: O rio está aqui, mas estar perto do rio é só uma associação. Para explicar, ligue a enchente ao que mandou a água para ele: onde a chuva caiu e correu depressa?
- Muro: O muro só guia a água entre as margens; na cheia ela passa por cima. Procure onde a chuva cai e corre direto para o rio.
- Asfalto **[certa]**: Certo: conexão com a ocupação humana. No asfalto a chuva não entra no chão e escorre pelas ruas até o rio.
- Telhado ou parede **[certa]**: Certo: conexão com a ocupação humana. Telhado e parede não deixam a chuva entrar no chão; ela escorre até o rio.
- Encosta sem mata **[certa]**: Certo: conexão com o relevo. Na encosta sem mata a chuva desce depressa e chega ao rio mais cedo.
- Mata: Na mata a chuva entra no chão devagar. Pouca água corre daqui direto para o rio.
- Encosta com mata: Esta parte da encosta tem mata: a chuva entra no chão devagar. Procure a encosta sem árvores.
<!-- /vale-alagamento:falas -->

Perguntas que o professor faz de viva voz, além das da tela: a definir.

### Frase final
<!-- vale-alagamento:frase -->
EM: "Assim, a Geografia nos ajuda a explicar os acontecimentos, e não apenas a descrevê-los."
<!-- /vale-alagamento:frase -->

### Dados usados

A água sobe até 4 m acima do nível normal. A cidade é inventada.

### Diferenças entre 6º ano e EM

Só existe no EM.

### Dúvidas para o caderno

1. O caderno usa os mesmos quatro princípios, com as mesmas definições?
