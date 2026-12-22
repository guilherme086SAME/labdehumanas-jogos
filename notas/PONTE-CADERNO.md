# Ponte com o caderno

Uma ficha por atividade de Geografia. A sessão do caderno lê este arquivo antes de cada matéria, para usar as mesmas palavras da
atividade e não contar antes o que o aluno vai descobrir. Só a sessão das atividades escreve aqui.

Regra: a ficha muda no mesmo commit em que mudar uma pergunta, um termo, um número ou um endereço.

| Atividade | Ferramenta | Ficha |
|---|---|---|
| O Sol no céu | 3D | pronta |
| Faça chover | 3D | a definir |
| Zoom de escalas | 3D | a definir |
| Anatomia da Terra | 3D | a definir |
| Projete o globo | 3D | a definir |
| Elementos da paisagem | 3D | a definir |
| As oito do vale | Luanti | a definir |

## O Sol no céu

- **Chave e lab:** 6.6 / E8 · `sol`
- **Série e matéria do caderno:** 6º ano, Orientação no espaço geográfico; EM, Orientação e localização
- **Ferramenta:** 3D no navegador
- **Situação:** aprovada pelo professor em 22/12/2026. Os ajustes pedidos depois, no mesmo dia, estão em teste. Não publicada.
- **Versão e última mudança:** 22/12/2026. A hora também se digita. A câmera gira na etapa dos braços. O aluno troca o mês e vê
  onde o Sol nasce antes de responder. A Terra vista do espaço mostra o motivo. O pé da janela se retrai.
- **Endereço por série**, a partir de `lab3d/web/experiencias/`: 6º ano, `sol/index.html?etapa=sol`; EM,
  `sol/index.html?etapa=sol-m`. Link público: não tem. O código está no branch `luanti-atividades-design`, ainda fora do GitHub.
- **Duração:** a definir, nas duas séries. Falta medir com um aluno.

### O que a aula precisa ensinar antes

Palavras da tela, nas duas séries: Sol, leste, oeste, norte, sul, nascente, poente, horizonte, meio-dia, sombra, "a Terra gira em
torno do próprio eixo", eixo da Terra, metade norte e metade sul, verão e inverno. A janela mostra o rótulo "Hora solar".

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

Copiadas de `lab3d/web/experiencias/sol/etapas.js` por `node lab3d/ferramentas/ficha-sol.mjs`. Depois de um erro, o aluno tenta de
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

6º ano e EM · **De que lado ele se põe?**
- **[certa]** Do lado do Guaíba<br>Tela: Isso. O Guaíba fica a oeste. O lado onde o Sol se põe se chama poente.
- [errada] Do lado do Centro · `poe-no-nascente`<br>Tela: Não. No Centro ele nasceu. Agora ele desceu do outro lado.
- [errada] Não se põe: só apaga · `apaga`<br>Tela: Não. Ele desce até sumir atrás do horizonte.

Só 6º ano · **O Sol gira em volta da Terra?**
- Recado na tela: Esta é a Terra vista do espaço. Siga o ponto branco, que é Porto Alegre.
- **[certa]** Não. A Terra gira, e o Sol parece andar<br>Tela: Isso. A Terra gira em torno do próprio eixo e completa uma volta por dia.
- [errada] Sim. Ele dá uma volta por dia · `geocentrismo`<br>Tela: Não. Parece que sim, porque nós giramos junto com a Terra.

Só EM · **Por que o Sol parece ir de leste para oeste?**
- Recado na tela: Esta é a Terra vista do espaço. Siga o ponto branco, que é Porto Alegre.
- **[certa]** A Terra gira de oeste para leste<br>Tela: Isso. É a rotação da Terra. O movimento do Sol no céu é aparente.
- [errada] O Sol dá uma volta na Terra por dia · `geocentrismo`<br>Tela: Não. Quem gira é a Terra. O Sol só parece andar.
- [errada] A Terra dá uma volta no Sol por dia · `rotacao-translacao`<br>Tela: Não. Essa volta é a translação e leva um ano.

#### Etapa 2 · Meio-dia

Abertura, 6º ano: Meio-dia é a hora em que o Sol está mais alto.<br>
Abertura, EM: Hora solar: meio-dia é quando o Sol está mais alto. No relógio de Porto Alegre, isso ocorre entre 12h10 e 12h40.

6º ano e EM · **Ao meio-dia, de que lado está o Sol?**
- Recado na tela: Dica: toque em "Ver de cima". O ponto laranja no chão fica embaixo do Sol e deixa uma linha vermelha por onde passa.
- **[certa]** Do lado norte<br>Tela: Isso. Em Porto Alegre, ao meio-dia, o Sol fica do lado norte.
- [errada] Do lado sul · `meiodia-sul`<br>Tela: Não. O ponto embaixo do Sol está do lado da letra N.
- [errada] Bem em cima da cabeça · `a-pino`<br>Tela: Não. A linha vermelha no chão não passa por você: ela fica do lado norte. Em Porto Alegre, o Sol nunca chega bem em cima da cabeça.

6º ano e EM · **Para onde aponta a sombra da chaminé?**
- Recado na tela: É meio-dia. O Sol está do lado norte.
- **[certa]** Para o sul<br>Tela: Isso. A sombra fica do lado oposto ao Sol.
- [errada] Para o norte · `sombra-para-o-sol`<br>Tela: Não. O norte é o lado do Sol. A sombra fica do lado oposto.
- [errada] Para o oeste · `sombra-oeste`<br>Tela: Não. Ela aponta para o oeste de manhã, quando o Sol está a leste.

6º ano e EM · **Quando a sombra é mais curta?**
- Recado na tela: Mude a hora e olhe a sombra da chaminé.
- **[certa]** Ao meio-dia<br>Tela: Isso. Sol mais alto, sombra mais curta.
- [errada] De manhã cedo · `sombra-curta`<br>Tela: Não. Com o Sol baixo, a sombra fica comprida.
- [errada] No fim da tarde · `sombra-curta`<br>Tela: Não. Com o Sol baixo, a sombra fica comprida.

Só EM · **Qual é a altura do Sol nesse meio-dia?**
- Recado na tela: É o equinócio de março: o Sol fica a pino no Equador. Regra: altura = 90° − latitude. Porto Alegre está a 30° de latitude sul.
- [errada] 30° · `altura-latitude`<br>Tela: Não. 30° é a latitude. Falta fazer 90° − 30°.
- **[certa]** 60°<br>Tela: Isso. 90° − 30° = 60°.
- [errada] 90° · `a-pino`<br>Tela: Não. 90° é o Sol a pino. Nesse dia, isso só acontece no Equador.
- As alternativas ficam nesta ordem; nas outras perguntas, elas são embaralhadas.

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

6º ano e EM · **Agora sem as letras. Braço direito no leste: o que fica atrás do Hu?**
- **[certa]** O sul<br>Tela: Isso. Norte à frente e sul atrás.
- [errada] O norte · `frente-sul`<br>Tela: Não. O norte fica à frente dele.
- [errada] O oeste · `frente-oeste`<br>Tela: Não. O oeste é onde o Sol se põe: do lado do braço esquerdo.

Só 6º ano · **O que o braço esquerdo aponta?**
- **[certa]** O oeste<br>Tela: Isso. O oeste é o poente, onde o Sol se põe.
- [errada] O leste · `esquerda-leste`<br>Tela: Não. O leste está no braço direito.
- [errada] O sul · `esquerda-sul`<br>Tela: Não. O sul fica atrás dele.

Só EM · **Uma pessoa vê o Sol se pôr à sua esquerda. Para onde ela olha?**
- **[certa]** Para o norte<br>Tela: Isso. Oeste à esquerda, norte à frente.
- [errada] Para o sul · `esquerda-sul`<br>Tela: Não. Olhando para o sul, o oeste fica à direita.
- [errada] Para o oeste · `esquerda-oeste`<br>Tela: Não. Olhando para o oeste, o Sol estaria à frente.

#### Etapa 4 · O ano todo

Abertura, 6º ano: Você viu um dia de março. Agora veja outros meses.<br>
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

Só EM · **No solstício de junho, onde o Sol nasce?**
- Recado na tela: Olhe onde a linha azul começa.
- **[certa]** Entre o leste e o norte<br>Tela: Isso. Em junho o Sol nasce mais para o norte.
- [errada] Bem no leste, como em março · `mesmo-ponto`<br>Tela: Não. A linha amarela começa na letra L. A azul começa em outro ponto.
- [errada] Entre o leste e o sul · `estacao-invertida`<br>Tela: Não. Olhe as letras: a linha azul começa entre o L e o N.

6º ano e EM · **Vá para dezembro.** *(ação; não conta como pergunta)*
- Recado na tela: Toque no botão Dezembro. Depois arraste o Sol, ou toque em "Ver o dia passar", e olhe de onde ele sai.
- Quando faz: Pronto. A linha roxa é o caminho de dezembro. A amarela é a de março.

Só 6º ano · **Em dezembro, onde o Sol nasce?**
- Recado na tela: Olhe onde a linha roxa começa.
- **[certa]** Entre o leste e o sul<br>Tela: Isso. Em dezembro o Sol nasce mais para o sul.
- [errada] Bem no leste, como em março · `mesmo-ponto`<br>Tela: Não. A linha amarela começa na letra L. A roxa começa em outro ponto.
- [errada] Entre o leste e o norte · `estacao-invertida`<br>Tela: Não. Essa é a linha azul, de junho. A roxa começa entre o L e o S.

Só EM · **No solstício de dezembro, onde o Sol nasce?**
- Recado na tela: Olhe onde a linha roxa começa.
- **[certa]** Entre o leste e o sul<br>Tela: Isso. Em dezembro o Sol nasce mais para o sul.
- [errada] Bem no leste, como em março · `mesmo-ponto`<br>Tela: Não. A linha amarela começa na letra L. A roxa começa em outro ponto.
- [errada] Entre o leste e o norte · `estacao-invertida`<br>Tela: Não. Essa é a linha azul, de junho. A roxa começa entre o L e o S.

6º ano e EM · **Por que o ponto do nascer muda?** *(ação; não conta como pergunta)*
- Recado na tela: Agora você vê a Terra e o Sol do espaço. Toque em Junho e em Dezembro. Olhe a linha vermelha, que é o eixo da Terra.
- Quando faz: Viu? O eixo é inclinado e aponta sempre para o mesmo lado. Quem muda de lugar é a Terra.

6º ano e EM · **Em junho, que metade da Terra está mais virada para o Sol?**
- **[certa]** A metade norte<br>Tela: Isso. O Sol fica sobre a metade norte. Nós, no sul, vemos o Sol mais para o norte.
- [errada] A metade sul · `estacao-invertida`<br>Tela: Não. Olhe a letra que está mais perto do Sol: é a ponta norte do eixo.
- [errada] As duas, por igual · `eixo-reto`<br>Tela: Não. Isso acontece em março. Em junho, a ponta norte do eixo fica inclinada para o Sol.

6º ano e EM · **E em dezembro?**
- **[certa]** A metade sul<br>Tela: Isso. O Sol fica sobre a metade sul. Por isso ele nasce mais para o sul.
- [errada] A metade norte · `estacao-invertida`<br>Tela: Não. Agora é a ponta sul do eixo que está inclinada para o Sol.
- [errada] As duas, por igual · `eixo-reto`<br>Tela: Não. Isso acontece em março. Em dezembro, a ponta sul fica inclinada para o Sol.

6º ano e EM · **Em que mês o dia é mais longo em Porto Alegre?**
- Recado na tela: Porto Alegre dá uma volta por dia na linha colorida: amarela é dia, azul é noite. Troque o mês e compare.
- **[certa]** Dezembro<br>Tela: Isso. São cerca de 14 horas de Sol. É verão.
- [errada] Março · `dia-longo`<br>Tela: Não. Em março a linha é metade amarela, metade azul: 12 horas de Sol.
- [errada] Junho · `dia-longo`<br>Tela: Não. Em junho a parte amarela é a menor: cerca de 10 horas de Sol. É inverno.

Só EM · **Por que o caminho do Sol muda durante o ano?**
- **[certa]** O eixo da Terra é inclinado<br>Tela: Isso. Com o eixo inclinado, a translação muda a metade da Terra que recebe mais luz.
- [errada] A Terra fica mais perto do Sol no verão · `distancia-estacoes`<br>Tela: Não. A distância muda pouco. E, quando é verão aqui, é inverno no hemisfério norte.
- [errada] A Terra gira mais devagar no inverno · `rotacao-lenta`<br>Tela: Não. A rotação dura o mesmo tempo o ano todo.

6º ano e EM · **O que não muda o ano todo?**
- Recado na tela: Compare as três linhas.
- **[certa]** O Sol nasce do lado leste<br>Tela: Isso. O lado é sempre o mesmo. O ponto exato muda.
- [errada] O ponto exato onde ele nasce · `mesmo-ponto`<br>Tela: Não. São três linhas, com três pontos de nascer.
- [errada] O tamanho do dia · `dia-igual`<br>Tela: Não. O dia é mais longo em dezembro e mais curto em junho.

#### Etapa 5 · Porto Alegre e Manaus (só EM)

Abertura: Compare as duas cidades no solstício de dezembro.

Só EM · **Qual cidade fica ao norte do Trópico?**
- Recado na tela: Nesse dia, o Sol fica a pino no Trópico de Capricórnio, a 23° sul. Manaus: 3° sul. Porto Alegre: 30° sul.
- **[certa]** Manaus<br>Tela: Isso. 3° sul está mais perto do Equador do que 23° sul.
- [errada] Porto Alegre · `latitude`<br>Tela: Não. 30° sul está mais longe do Equador: fica ao sul do Trópico.
- [errada] As duas · `latitude`<br>Tela: Não. 30° sul é maior que 23° sul: Porto Alegre fica ao sul do Trópico.

Só EM · **Em Manaus, ao meio-dia, de que lado está o Sol?**
- Recado na tela: Agora a cena mostra o Sol em Manaus. Olhe o ponto no chão, embaixo dele.
- **[certa]** Do lado sul<br>Tela: Isso. Nesse dia o Sol está a pino no Trópico de Capricórnio, e o Trópico fica ao sul de Manaus.
- [errada] Do lado norte · `sempre-norte`<br>Tela: Não. Isso vale para Porto Alegre. Em Manaus, o ponto embaixo do Sol está do lado da letra S.
- [errada] Bem em cima da cabeça · `a-pino`<br>Tela: Não. O ponto embaixo do Sol não está sobre Manaus. Ele está do lado da letra S.

Só EM · **E a sombra de um poste em Manaus?**
- **[certa]** Aponta para o norte<br>Tela: Isso. Sol ao sul, sombra para o norte.
- [errada] Aponta para o sul · `sombra-sempre-sul`<br>Tela: Não. O sul é o lado do Sol nesse dia. A sombra fica do lado oposto.
- [errada] Não existe · `a-pino`<br>Tela: Não. Só não há sombra com o Sol a pino.

Só EM · **Qual é a altura do Sol em Manaus nesse meio-dia?**
- Recado na tela: Regra: 90° menos a distância até o Trópico. De 3° a 23° são 20°.
- [errada] 20° · `altura-distancia`<br>Tela: Não. 20° é a distância até o Trópico. Falta fazer 90° − 20°.
- **[certa]** 70°<br>Tela: Isso. 90° − 20° = 70°.
- [errada] 87° · `altura-latitude`<br>Tela: Não. Você tirou a latitude, 3°. Nesse dia, a conta usa a distância até o Trópico.
- As alternativas ficam nesta ordem; nas outras perguntas, elas são embaralhadas.
<!-- /sol:perguntas -->

### Frase final
<!-- sol:frase -->
6º ano e EM: "O Sol nasce do lado leste, mas não sempre no mesmo ponto."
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
- **Frase final:** a mesma.

### Mensagens para o caderno

A atividade envia por `postMessage`. `acerto` sai só quando o aluno acerta na primeira tentativa. `total` é o número de perguntas, `certas` conta as
certas de primeira, e `erros` traz cada código uma vez só, na ordem em que apareceu.

Exemplos reais, de um teste automático no EM que errou de propósito:

```json
{"lab":"sol","evento":"acerto"}
```

```json
{"lab":"sol","evento":"fim","certas":9,"total":21,"erros":["nasce-no-poente","sombra-curta","altura-latitude","braco-trocado","braco-usina","frente-oeste","mesmo-ponto","estacao-invertida","distancia-estacoes","rotacao-lenta","dia-igual","latitude","sombra-sempre-sul","altura-distancia"]}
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

1. A janela mostra "Hora solar" nas duas séries, mas só o EM recebe explicação. O texto do 6º ano vai explicar esse termo ou
   prefere que a tela diga só "Hora"?
2. O 6º ano vai aprender a palavra "rotação"? Hoje a tela dele diz "a Terra gira em torno do próprio eixo".
3. O EM fica com a mesma frase final do 6º ano ou o caderno quer uma própria?
