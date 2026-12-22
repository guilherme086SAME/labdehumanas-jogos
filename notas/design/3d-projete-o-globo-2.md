# Projete o globo, segunda versão · página de design

Matéria: Representações do espaço geográfico (6º ano) e Projeções cartográficas (EM). Escrita em 22/12/2026, depois do retorno do
professor: a primeira versão estava confusa, não explicava o que as projeções fazem nem por quê, não contava como surgiram, e a parte
dos círculos ficou incompreensível. Revista no mesmo dia, com as observações que ele mandou
repassar. **Aprovada por ele em 22/12/2026, com a troca de uma
alternativa da etapa 3. Etapas 1 e 2 programadas em `lab3d/web/experiencias/projecoes/oficina.html`, esperando o teste dele.**

## Em cinco frases

O aluno trabalha numa oficina de mapas e tenta passar o globo para o papel. O globo cortado em tiras deixa vãos, e ele precisa
esticar as tiras para fechar o mapa. Um capitão usa esse mapa e erra o destino; o aluno conserta e chega ao mapa de Mercator.
Uma escola pede um mapa para comparar tamanhos, e o conserto leva a Gall-Peters. No fim, ele escolhe onde o papel encosta no globo
para mapear o Ártico e a Europa.

## 1. O que muda

| Na versão atual | Na nova |
|---|---|
| O aluno toca em Cilindro, Projetar e Abrir sem saber para quê | Cada mapa nasce de um pedido, e o anterior falha antes |
| A deformação aparece pronta | O aluno estica e aperta o mapa com o controle |
| A história fica num bloco separado | Cada mapa traz, na hora, quem fez, quando e para quê |
| Cilindro, cone e plano em etapas separadas | Uma etapa só, com uma escolha: onde encostar o papel |
| Círculos nas duas séries, sem apresentação | Fora do 6º ano; no EM, o aluno carimba os círculos no globo antes de ver o mapa |

## 2. Mapa pedagógico

| Conceito | O que o aluno faz | O que acontece | Erro tentador | Como a tela mostra |
|---|---|---|---|---|
| A esfera não vira plano sem esticar ou rasgar | Corta o globo em 12 tiras e achata | Sobram vãos perto dos polos | Cortar mais tiras | Com 24 tiras, os vãos ficam mais finos e continuam |
| Projeção é uma regra | Estica as tiras para os lados até fechar | O mapa simples se forma | Achar que nada mudou | A linha de 60° tem 20 mil km no globo e a mesma largura do Equador no mapa |
| Conservar ângulos (Mercator) | Traça a rota, solta o navio, vê o erro e estica o mapa para cima | A Islândia recupera a forma, e o navio chega | Culpar a rota, por não ser a mais curta | O navio anda no globo e passa ao sul da Terra Nova |
| Mercator aumenta as áreas | Põe a Groenlândia sobre a África, no mapa e no globo | No mapa, cobre; no globo, cabem 14 | "O mapa diminuiu a África" | Os dois contornos lado a lado |
| Conservar áreas (Gall-Peters) | Aperta o mapa até a proporção ficar certa | 105% vira 7%, e a África se alonga | "Este é o mapa certo" | A África do globo ao lado da África do mapa |
| Superfície e contato | Escolhe cilindro, cone ou plano e o encosta | A tela diz quantas vezes o mapa estica o lugar pedido | Encostar sempre no Equador | O número cresce longe do contato |
| Equidistante e afilática (EM) | Mede distâncias no mapa da ONU e segue os carimbos no de Robinson | Só as medidas a partir do centro batem; no de Robinson, tudo muda um pouco | "Equidistante guarda todas as distâncias" | A medida do mapa ao lado da medida do globo |
| Conforme e equivalente (EM) | Carimba círculos iguais no globo e troca de mapa | Num mapa eles só crescem; no outro, só se achatam | Trocar os dois nomes | O carimbo do globo fica ao lado do carimbo do mapa |

## 3. Redação das telas

Sem marca, a tela vale para as duas séries. **[EM]** só aparece no Ensino Médio; **[6º]**, só no 6º ano. Certa primeiro; na tela, a
ordem é embaralhada. Todo número pedido se marca arrastando ou digitando.

### Etapa 1 · Do globo ao papel

*Contexto:* Você trabalha numa oficina de mapas. O primeiro pedido parece fácil: passar o globo para uma folha de papel.

1. **Ação:** Toque em Cortar. O globo se abre em 12 tiras, como os gomos de uma laranja.
   *Recado:* Em 1507, Martin Waldseemüller imprimiu um globo assim, em 12 tiras. Foi o primeiro globo impresso com o nome América.
2. **Ação:** Toque em Achatar e olhe os vãos entre as tiras.
3. **Pergunta:** Por que sobraram vãos?
   - A volta da Terra é menor perto dos polos. → Isso. As tiras são largas no Equador e acabam em ponta nos polos.
   - A Terra é achatada nos polos. → Ela é, mas muito pouco: 21 km em 6.378. Uma bola perfeita deixaria os mesmos vãos.
   - O globo foi cortado em poucas tiras. → Não. Veja com 24 tiras: os vãos ficam mais finos, mas continuam.
4. **Ação:** Arraste o controle e estique as tiras para os lados, até fechar os vãos.
   *Recado:* Você criou uma projeção: uma regra que leva cada ponto do globo para o papel. Ptolomeu conta que Marino de Tiro já fazia
   mapas assim por volta do ano 100.
   **[6º]** *Recado:* A linha que passa pelo sul da Groenlândia tem metade do tamanho do Equador. No mapa, as duas ficaram iguais:
   ela foi esticada 2 vezes.
5. **[EM] Conta:** O Equador tem 40 mil km. A linha que passa pelo sul da Groenlândia tem 20 mil km. No mapa, as duas têm a mesma
   largura. Quantas vezes a linha da Groenlândia foi esticada? *Arraste a linha menor até cobrir a maior ou digite o número.*
   - 2 → Isso. A 60° de latitude, o mapa estica 2 vezes para os lados.
   - 20 ou 20 mil → Essa é a diferença, em mil km. Pergunte quantas vezes 20 cabe em 40.
   - 0,5 → Você dividiu ao contrário. Faça 40 dividido por 20.

### Etapa 2 · O mapa do navegador

*Contexto:* Lisboa, século XVI. Um capitão vai à Terra Nova, no Canadá. A carta dele trata o mar como se fosse plano. Ele mede o rumo
nela e segue sempre a mesma direção na bússola.

1. **Ação:** Ligue Lisboa à Terra Nova com uma reta.
   *Recado:* O rumo é 281°. O rumo se conta em graus, a partir do norte, no sentido do relógio.
2. **Ação:** Gire a agulha até 281° ou digite o número. Depois solte o navio.
   *Recado:* O navio passou mais de 250 km ao sul da Terra Nova.
3. **Pergunta:** O capitão seguiu o rumo da carta. O que deu errado?
   - A carta esticou os lugares para os lados e mudou os ângulos. → Isso. A direção medida na carta não é a mesma do globo.
   - Ele não seguiu a rota mais curta. → É verdade: rumo constante dá uma volta maior. Mesmo assim, com o ângulo certo, ele chega.
   - O norte da carta não era o do globo. → Não. As linhas de norte a sul estão certas. O que mudou foi a inclinação da reta.
4. **Ação:** A Islândia ficou larga demais. Estique o mapa para cima até ela ficar com a mesma forma que tem no globo.
   *Recado:* O português Pedro Nunes estudou os erros dessas cartas em 1537. Em 1569, Gerardo Mercator achou esta saída: onde o mapa
   já estava 2 vezes mais largo, ele o esticou 2 vezes para cima.
   **[EM]** *Recado:* O fator é 1 ÷ cos(latitude). A 60°, dá 2 para cada lado, e a área fica 4 vezes maior. No polo, não tem limite.
5. **Ação:** Trace a reta de novo e solte o navio com o novo rumo, 286°.
   *Recado:* Agora ele chega. O mapa de Mercator conserva os ângulos.

### Etapa 3 · O mapa dos tamanhos

*Contexto:* Agora o pedido vem de uma escola. Ela quer um mapa para comparar o tamanho dos lugares. O de Mercator serve?

1. **Ação:** Arraste a Groenlândia para cima da África. A tela mostra o mapa e o globo lado a lado.
   *Recado:* No mapa, as duas parecem do mesmo tamanho. No globo, cabem 14 Groenlândias na África.
2. **Pergunta:** Por que a Groenlândia ficou tão grande no mapa?
   - Ela fica perto do polo, onde o mapa estica mais. → Isso. A África fica no Equador, onde ele quase não estica.
   - O mapa diminuiu a África. → Não. Compare com o globo: perto do Equador, o tamanho quase não muda.
   - O contorno do mapa inclui o mar congelado em volta dela. → Não. É o mesmo contorno do globo, só com terra firme.
3. **Ação:** Aperte o mapa de cima para baixo, até a Groenlândia voltar ao tamanho certo.
   *Recado:* James Gall mostrou este mapa em 1855. Em 1973, Arno Peters o apresentou de novo, como um mapa mais justo com a África
   e a América do Sul.
4. **[6º] Pergunta:** Este mapa acertou os tamanhos. O que ele estragou?
   - As formas dos lugares. → Isso. Compare a África do mapa com a do globo: ela ficou comprida.
   - O tamanho dos lugares perto do polo. → Não. A Groenlândia agora está na proporção certa.
   - Os paralelos, que deixaram de ser linhas retas. → Não. Eles continuam retos. Só o espaço entre eles mudou.
5. **[EM] Pergunta:** Por que a escolha entre Mercator e Peters também é uma discussão política?
   - O tamanho no mapa influencia a importância que damos a cada lugar. → Isso. Era o argumento de Peters. Muitos cartógrafos
     responderam que já havia outros mapas com áreas certas.
   - Só o mapa de Peters usa as medidas corretas dos continentes. → Não. Os dois partem das mesmas medidas. Muda a regra.
   - Mercator aumentou a Europa para mostrar o poder dela. → Não. A regra aumenta tudo o que está longe do Equador, até a Antártida.

### Etapa 4 · Onde o papel encosta

*Contexto:* Chegaram dois pedidos de mapas menores: um do Ártico e um da Europa.

1. **Ação:** Toque em Enrolar e veja o mapa de Mercator voltar para o globo.
   *Recado:* Enrolado, ele é um cilindro. A linha vermelha é onde o papel encosta. Ali o mapa não estica nada.
2. **Ação:** Escolha um papel para cada pedido: cilindro, cone ou plano. Arraste a linha vermelha do cone. Fique com o que menos estica.
   *Na tela:* "Neste papel, a Europa estica até … vezes."
   *Recado:* O plano encosta no Polo Norte, e o cone, no meio da Europa. Por volta do ano 150, Ptolomeu já trocava as linhas retas
   de Marino por arcos, como os deste cone. A versão que você usou é de Johann Lambert, de 1772.
3. **Pergunta:** Onde o papel deve encostar?
   - Na região que o mapa vai mostrar. → Isso. Perto do contato, o mapa estica pouco.
   - No Equador, a maior linha do globo. → Não. Você viu o Ártico no cilindro: longe do Equador, ele estica muito.
   - No polo, onde os meridianos se encontram. → Não. Serve para o Ártico, mas a Europa fica longe do contato.
4. **Pergunta final** (no EM, vai para o fim da etapa 5)**:** Um site anuncia um mapa-múndi plano sem nenhuma deformação. O que você
   responde?
   - Não existe: para virar papel, o globo estica ou rasga. → Isso. Você viu as tiras: ou ficam vãos, ou o mapa estica.
   - Existe, se ele for feito com imagens de satélite. → Não. A imagem também mostra uma Terra redonda e passa por uma projeção.
   - Existe: é o que mostra os tamanhos certos. → Não. Você viu a África ficar comprida.

### Etapa 5 · O carimbo **[EM]**

*Contexto:* A oficina recebeu quatro mapas sem nome. Um carimbo redondo mostra o que cada um conserva.

1. **Ação:** Carimbe o globo três vezes: no Equador, a 45° e a 60°.
   *Recado:* No globo, os três círculos são iguais.
2. **Ação:** Toque em Mapa A e em Mapa B e siga os seus carimbos.
   *Recado:* No A, eles continuam redondos e crescem. No B, eles se achatam, e a área escrita neles não muda.
3. **Pergunta:** Que tipo de projeção é cada um?
   - A é conforme, e B é equivalente. → Isso. A é o de Mercator e guarda os ângulos. B é o de Gall-Peters e guarda as áreas.
   - A é equivalente, e B é conforme. → Trocou. Equivalente guarda a área: compare o número escrito nos carimbos.
   - A é equidistante, e B é equivalente. → B está certo. Mas em A a distância muda: os carimbos cresceram.
4. **Ação:** Toque em Mapa C, o da bandeira da ONU. Meça do Polo Norte até duas cidades e depois de uma cidade à outra.
   *Recado:* A tela mostra cada distância no mapa e no globo.
5. **Pergunta:** Que distâncias este mapa conserva?
   - As que partem do centro. → Isso. É uma projeção azimutal equidistante, com centro no Polo Norte.
   - As que ligam dois lugares quaisquer. → Não. Olhe a medida entre as duas cidades: ela não bate com a do globo.
   - As que seguem os paralelos. → Não. Longe do centro, os paralelos ficam compridos demais.
6. **Ação:** Toque em Mapa D, o de Robinson, usado nos planisférios do atlas escolar do IBGE. Siga os carimbos.
7. **Pergunta:** Os carimbos mudam um pouco de forma e um pouco de tamanho. Por que um atlas escolhe este mapa?
   - Ele reparte as deformações e não exagera nenhuma: é afilático. → Isso. Não guarda ângulos, áreas nem distâncias.
   - Ele guarda as áreas de todos os países: é equivalente. → Não. A área escrita nos carimbos muda.
   - Ele guarda as formas de todos os países: é conforme. → Não. Longe do Equador, os carimbos deixam de ser redondos.
   *Recado depois da certa:* Esses carimbos se chamam indicatrizes de Tissot.
8. Pergunta final da etapa 4.

### Frases finais

6º ano: "Todo mapa plano deforma alguma coisa: Mercator guarda as formas, Gall-Peters guarda as áreas."

EM, já aprovada pelo professor pelo caderno: "Todo mapa plano deforma alguma coisa: a projeção conforme guarda as formas, e a
equivalente guarda as áreas."

## 4. Tamanho

6º ano: 4 etapas, 6 perguntas, cerca de 10 minutos. EM: 5 etapas, 10 perguntas, cerca de 16 minutos. São estimativas, até medir com um
aluno. Na primeira proposta eram 8 perguntas e 14 minutos no 6º ano. Saíram dele a conta (virou recado) e a pergunta sobre o que Mercator
conserva; as duas ações da Groenlândia e os dois pedidos da etapa 4 viraram uma ação cada.

## 5. Técnica

- Fica o motor atual: globo, fórmulas de Snyder, mapa que se deforma de forma contínua, cone e plano.
- Entra: corte em tiras, mapa simples (cilíndrica equidistante), estiramento controlado pelo aluno, navio de rumo constante, contornos
  que se arrastam, medidor de esticamento, contorno da Islândia (Natural Earth, mesma fonte dos outros) e, no EM, as projeções azimutal equidistante
  polar e de Robinson.
- O contorno arrastado leva o tamanho que tem naquele mapa. Mover o Brasil e vê-lo encolher fica para o aprofundamento do caderno,
  "O tamanho verdadeiro".
- Carimbos: círculo infinitesimal ampliado, como hoje (indicatriz exata). A tela mostra três, com o tamanho relativo escrito.
- Primeira fatia: etapas 1 e 2.

## 6. Contas conferidas

- Paralelo de 60°: 20 015 km; Equador: 40 030 km (esfera de 6371 km).
- Lisboa (38,7° N, 9,2° O) a St. John's (47,55° N, 52,7° O): rumo de 281,5° na cilíndrica equidistante e de 285,6° em Mercator. Na
  longitude do destino, o navio que segue 281,5° está 254 km ao sul; com 281° redondos, 285 km. O que segue 286° fica 24 km ao norte.
- Groenlândia e África: 7% na Terra e em Gall-Peters, 105% em Mercator.
- Cone encostado em 50° N: entre 35° e 70° N, estica no máximo 1,08 vez; o cilindro de Mercator chega a 2,92 a 70° N.

## 7. Fontes

- Snyder, *Map Projections: A Working Manual* (1987) e *Flattening the Earth* (1993); Monmonier, *Rhumb Lines and Map Wars* (2004).
- Mercator, legendas do mapa de 1569, em tradução inglesa: "We have progressively increased the degrees of latitude towards each pole
  in proportion to the lengthenings of the parallels with reference to the equator". Lida em
  https://en.wikipedia.org/wiki/Mercator_1569_world_map; falta conferir numa edição da carta.
- Marino de Tiro, por Ptolomeu: https://en.wikipedia.org/wiki/Equirectangular_projection. Gall e Peters:
  https://en.wikipedia.org/wiki/Gall%E2%80%93Peters_projection.
- Tiras de 1507: Biblioteca James Ford Bell, Universidade de Minnesota, https://apps.lib.umn.edu/bell/WaldsWebsite/Rev_in_mapmaking.htm.
- Ptolomeu desenhava os paralelos em arco e criticou Marino pelas linhas retas. Há quem chame a primeira projeção dele de cônica, mas ela
  não é uma cônica no sentido matemático (https://link.springer.com/article/10.1007/s42489-022-00101-x). A tela fala só dos arcos.
- Pedro Nunes, *Tratado em defensam da carta de marear* (1537). Historiadores contestam que as cartas portuguesas tivessem uma malha
  quadriculada exata (o "mito da carta quadrada"). O mapa simples da etapa 2 é uma simplificação, e a tela diz só que a carta tratava
  o mar como plano.
- Emblema da ONU, azimutal equidistante com centro no Polo Norte: https://en.wikipedia.org/wiki/Flag_of_the_United_Nations.
- Robinson nos planisférios do IBGE: Atlas Geográfico Escolar, p. 38 e 39, https://atlasescolar.ibge.gov.br.
