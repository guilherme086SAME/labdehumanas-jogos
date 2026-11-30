# Território em Alerta · Fase 1: projeto pedagógico (versão 2)

Versão 2 de 30/11/2026, depois das observações do professor: perguntas e alternativas revistas, texto escrito com a skill
de escrita humana, jogo com animação, som e música, e cartas feitas no Midjourney. Aula: 6.2 Transformações da paisagem
(6º ano) e E4b (1ª série do EM). Nada se programa antes de o professor aprovar este conteúdo. O jogo é uma página web
comum, sem Godot, sem 3D e sem simulação de física. Os casos são fictícios e baseados em processos reais.

## Em cinco frases

1. Uma cidade chama a Central: o rio está mais raso e barrento. O estudante é o especialista chamado para investigar.
2. Ele examina fotos e documentos, levanta hipóteses e vê cada hipótese ser testada numa pequena cena animada.
3. A cada teste que a evidência sustenta, um elo da cadeia de causas se acende no painel.
4. Escolhe 3 cartas de intervenção, lê o relatório do plano e vê o território antes e depois.
5. Um segundo caso mostra se ele sabe raciocinar numa situação nova.

## 1. Como as perguntas foram revistas

Fonte: Haladyna, Downing e Rodriguez (2002), *A Review of Multiple-Choice Item-Writing Guidelines for Classroom
Assessment*, Applied Measurement in Education 15(3), com 31 regras de redação. Resumo dos achados da busca em
[UNM](https://cpl.health.unm.edu/AssetListing/Writing-Questions-for-Learning-and-Assessment-2573/Rules-for-Multiple-Choice-Items-Haladyna-et-al-2002-5943)
e [Penn State](https://www.schreyerinstitute.psu.edu/pdf/Multiple_Choice_Item_Writing_Rules.pdf). Não li o artigo
completo; a numeração das regras deve ser conferida no original (DOI 10.1207/s15324818ame1503_5).

Regras aplicadas a todas as perguntas desta versão:

- **Alternativas do mesmo tamanho.** Em cada pergunta, a maior alternativa tem no máximo 25% mais palavras que a menor.
  A resposta adequada nunca é a mais longa por padrão. O relatório de tamanho está abaixo.
- **Todos os distratores são plausíveis.** Cada um reproduz um erro de raciocínio comum (a chuva como causa única, o
  rio que produz a própria terra, a mata ciliar que "impede" enchentes, a dragagem como solução final), e não uma
  afirmação absurda.
- **Estrutura paralela.** As quatro alternativas têm a mesma forma gramatical e tratam do mesmo assunto.
- **Enunciado completo e positivo.** O enunciado traz o problema por inteiro, sem "NÃO" nem "EXCETO".
- **Sem pistas.** Sem "sempre", "nunca", "apenas" e "somente" como sinal de erro; sem "todas as anteriores".
- **Ordem embaralhada** em cada partida. As letras abaixo servem só para esta página.

## 2. Experiência: o jogo não pode parecer um exercício

Cinco decisões que valem para todas as etapas:

1. **Cada pergunta é uma ação de investigação**, com nome e gesto próprios: examinar, consultar, seguir a água, medir.
   O estudante toca na evidência (a foto dá zoom, o documento desliza para a tela) antes de ver as hipóteses.
2. **As alternativas são hipóteses.** Aparecem como fichas de hipótese sobre a mesa da Central, e o estudante escolhe
   uma para testar.
3. **Cada hipótese é testada numa cena animada de 3 a 4 segundos.** Se a evidência sustenta, a cena confirma e o elo da
   cadeia acende, com som. Se não sustenta, a cena mostra o que realmente acontece e a ficha recebe o carimbo "não
   sustentada". O estudante vê a prova antes de ler a explicação.
4. **O texto de explicação tem no máximo duas frases** e chega depois da cena.
5. **A decisão é feita com cartas ilustradas** que o estudante levanta e coloca numa mesa de planejamento, e o resultado
   aparece num painel com a paisagem antes e depois.

### Animação, som e música por etapa

| Etapa | Cena e animação | Efeitos sonoros | Música |
|---|---|---|---|
| Abertura | Foto do rio com chuva leve, aproximação lenta da câmera, título "Território em Alerta" surgindo | Chuva suave, toque de alerta de rádio, carimbo ao aceitar o caso | Tema de mistério leve, sem percussão |
| 1 · Diagnóstico | Zoom na foto; as fichas de hipótese caem sobre a mesa; cena de teste de 3 s | Papel, ficha batendo, carimbo | Mesmo tema, com um pulso suave |
| 2 · Investigação | Foto da encosta com chuva caindo e terra descendo; documento deslizando; sonda medindo o fundo do rio; os cinco elos do painel acendem um a um | Gotas na terra, terra escorrendo, água corrente, bipe da sonda, "clique" de cada elo | Entra uma camada de ritmo; fica mais tensa a cada elo |
| 3 · Decisão | Mesa de planejamento com três espaços; as cartas levantam, giram e entram no espaço com carimbo; a carta animada pelo Midjourney respira num laço curto | Carta sendo levantada, carimbo, madeira na mesa | Camada de tensão baixa, sem pressa |
| 4 · Consequências | Relatório como painel: página virando, antes e depois por deslizar o dedo, linha de prazo (efeito rápido ou em anos) | Papel, página virando, ambiente de campo | A música abaixa e fica calma |
| 5 · Desafio final | Nova chamada com alerta; foto de rua alagada com chuva forte; cenas de teste mais rápidas | Sirene distante, chuva, água subindo | Pulso mais forte do que na Etapa 2 |
| Tela final | Pontuação contando, barras por etapa, selo de missão cumprida, síntese do caso | Contagem, selo | Tema conclusivo |

### Regras técnicas de animação e som

- O áudio começa no toque em "Aceitar o caso" (o iPhone só libera som depois de um toque do usuário). Botão de som sempre
  visível, com o estado lembrado no aparelho.
- A opção de movimento reduzido do aparelho desliga as animações de câmera e deixa só as trocas de tela.
- Efeitos sonoros e música em arquivos CC0 (Kenney Audio, Freesound com filtro CC0, OpenGameArt), em formatos leves.
  Música em três camadas que entram e saem conforme a etapa.
- Animações das cartas: laços curtos de vídeo gerados no Midjourney, em tamanho reduzido; cenas de teste: quadros
  e movimento em CSS e canvas, sem vídeo.
- Vibração curta nos celulares que a aceitam (Android); no iPhone, só som e imagem.
- Orçamento de peso: até 8 MB. Estimativa: imagens 2 MB, laços de carta 2 MB, áudio 2,5 MB, código 0,2 MB.

## 3. As cinco etapas

| Etapa | O que o estudante faz | Interações | Pontos |
|---|---|---|---|
| 1 · Diagnóstico | Abre o caso de Vila Salgueiro, observa a paisagem e levanta a hipótese que explica o rio raso e barrento | 2 | 200 |
| 2 · Investigação | Examina o solo, consulta o registro de chuva, segue a água e mede o fundo do rio | 4 | 400 |
| 3 · Decisão | Lê seis cartas e monta um plano com 3 | 1 plano | 300 |
| 4 · Consequências | Lê o relatório do plano e vê o território antes e depois | leitura | 0 |
| 5 · Desafio final | Novo caso, Pedra Alta: escolhe a causa, avalia uma obra e monta um plano com 2 intervenções | 2 + 1 plano | 300 |

Tempo estimado: 6 a 8 minutos. Pontuação máxima: **1.200** (6º ano). A pontuação nunca depende de velocidade de leitura
e um erro nunca tira pontos. O EM tem quatro perguntas a mais.

## 4. Conteúdo das perguntas

Convenção: **(correta)** marca a hipótese que a evidência sustenta. O jogo embaralha a ordem. Cada pergunta traz a cena
do teste: o que a animação mostra quando a hipótese é sustentada e quando não é.

### Abertura

Foto de abertura: o rio de Vila Salgueiro sob chuva leve.
Texto: "Chamado urgente. Em Vila Salgueiro, o rio está mais raso e barrento. A comunidade quer entender por quê. Você é o
especialista da Central. Vamos investigar."
Botão: "Aceitar o caso".

### Etapa 1 · Diagnóstico

**1.1 · Abrir o caso: observar a paisagem**
Evidência: foto de uma encosta com lavoura e trechos sem vegetação ao lado de um rio. O estudante toca na foto e
cada elemento recebe um contorno: rio, encosta, lavoura, trecho sem vegetação.
Enunciado: "Observe a paisagem do caso. Qual frase separa corretamente o que é natural do que veio do trabalho humano?"
- A. O rio e a encosta são naturais; a lavoura e os trechos sem vegetação vieram do trabalho humano. (correta)
- B. O rio e a lavoura são naturais; a encosta e os trechos sem vegetação vieram do trabalho humano.
- C. A encosta e os trechos sem vegetação são naturais; o rio e a lavoura vieram do trabalho humano.
- D. O rio, a encosta e a lavoura são naturais; só os trechos sem vegetação vieram do trabalho humano.

Cena do teste: os contornos mudam de cor, com natural em verde e humanizado em âmbar. Na hipótese errada, o contorno que
estava no lugar errado pisca e troca de cor.
Explicação (correta): "O rio e a encosta existem sem as pessoas. A lavoura e os trechos sem vegetação vieram do trabalho
humano. A paisagem junta os dois tipos de elementos e muda com o tempo."
B: "Uma lavoura é uma plantação, feita e cuidada por pessoas. A encosta é relevo natural."
C: "O contrário: a encosta é natural e a lavoura foi feita por pessoas."
D: "A lavoura também veio do trabalho humano. Ela só existe porque alguém abriu e cultivou o terreno."
**[EM]** O enunciado fala em "elementos naturais e humanizados" e em "interação entre natureza e sociedade ao longo do
tempo". As alternativas seguem o mesmo molde.

**1.2 · Levantar a hipótese**
Evidência: foto do rio raso e barrento; depoimento da comunidade, em documento que desliza para a tela.
Enunciado: "Moradores de Vila Salgueiro notaram que o rio ficou mais raso e barrento. Rio acima, a vegetação foi retirada
para ampliar as lavouras. Qual hipótese explica melhor essa mudança?"
- A. Sem a vegetação, a erosão leva terra das encostas até o rio. (correta)
- B. O próprio rio produz mais terra e a espalha pelo seu leito.
- C. O aumento da chuva trouxe terra para o rio, sem relação com as lavouras.
- D. A retirada de água do rio para irrigação deixou a terra parada no fundo.

Cena do teste: chuva cai numa encosta nua, escorre pela superfície e a água do rio escurece. Nas hipóteses erradas, a
cena mostra o que sobra sem a causa proposta (por exemplo, a chuva caindo na encosta com vegetação e o rio limpo).
Explicação (correta): "Sem vegetação, o solo fica mais exposto. A água da chuva escorre pela encosta e pode levar
partículas de terra até o rio. Ainda é uma hipótese, e a próxima etapa busca evidências."
B: "O rio transporta e deposita sedimentos, mas a terra vem de fora: das encostas e das margens."
C: "A chuva participa do processo, mas o caso não diz que choveu mais. O que mudou foi o solo rio acima."
D: "Tirar água reduz a vazão e pode favorecer o depósito, mas o caso não cita essa retirada e ela não explica de onde vem a terra."
**[EM]** A alternativa correta usa "escoamento superficial" e "sedimentos".

### Etapa 2 · Investigação

O painel da cadeia tem cinco elos escondidos: solo exposto, erosão, sedimentos no rio, assoreamento e risco maior de
enchente. Cada registro acende um ou dois elos. O estudante nunca vê a cadeia pronta.

**2.1 · Examinar o solo** (acende "solo exposto" e "erosão")
Evidência: foto de uma encosta com solo exposto e sulcos. O estudante dá zoom nos sulcos.
Enunciado: "Esta encosta perdeu a vegetação e o solo ficou à mostra. O que acontece com ele numa chuva forte?"
- A. A água escorre pela superfície e arrasta partículas de solo encosta abaixo. (correta)
- B. A água entra no solo com a mesma facilidade de antes e não arrasta nada.
- C. A água para no topo da encosta e o solo fica mais firme.
- D. A água escorre rápido, mas só molha a superfície e não leva terra.

Cena do teste: gotas batem no solo nu, formam filetes marrons e descem. Com a hipótese D, o filete leva grãos de terra que
passam pelo "só molha a superfície".
Explicação (correta): "Sem cobertura, a chuva bate direto no solo e a água escorre sobre ele, levando partículas. Esse
desgaste e transporte do solo é a erosão."
B: "Com vegetação, a água entra mais devagar no solo. Sem ela, mais água escorre pela superfície."
C: "A água corre pela inclinação, para baixo. Ela não fica parada no alto."
D: "A água que escorre pela superfície arrasta partículas, principalmente num solo sem proteção."
**[EM]** Pede os termos "infiltração" e "escoamento superficial" no enunciado.

**2.2 · Consultar o registro de chuva** (reforça "erosão" e separa processo natural de intensificado)
Evidência: documento da Central, "Registro de chuva: totais e intensidade parecidos nos últimos 30 anos" (caso fictício).
Enunciado: "O rio sempre carregou um pouco de terra, e a chuva dos últimos 30 anos foi parecida. O que torna o caso de
Vila Salgueiro diferente?"
- A. A retirada da vegetação das encostas pode ter intensificado a erosão que já existia. (correta)
- B. O rio passou a ter mais terra por um ciclo natural, não pelas lavouras.
- C. As pessoas criaram a erosão, que não existia antes de as lavouras chegarem.
- D. A chuva é a causa principal; a vegetação só muda a cor da paisagem.

Cena do teste: duas encostas lado a lado sob a mesma chuva, uma com vegetação e outra sem. A da esquerda perde pouca terra; a
da direita perde muita.
Explicação (correta): "O rio sempre carregou terra, e a chuva ficou parecida. O que mudou foi a vegetação das encostas.
Sem ela, a erosão pode aumentar."
B: "Existem ciclos naturais, mas o caso aponta uma mudança na paisagem logo acima do rio: a vegetação retirada."
C: "A erosão existe na natureza, mesmo sem pessoas. O trabalho humano pode intensificá-la."
D: "A chuva participa, mas a vegetação protege o solo. Com a mesma chuva, um solo coberto perde menos terra do que um solo exposto."
**[EM]** O enunciado fala em "processos naturais" e "intensificação por ações sociais".

**2.3 · Seguir a água** (acende "sedimentos no rio")
Evidência: foto aérea com o ribeirão, a lavoura acima e a cidade abaixo; as legendas "nascente", "foz", "rio acima" e "rio
abaixo" aparecem sobre a foto quando o estudante toca nela.
Enunciado: "A lavoura fica rio acima, em direção à nascente. A cidade fica rio abaixo, em direção à foz. Como isso pode ligar
a lavoura ao rio raso na cidade?"
- A. A água leva a terra solta rio abaixo, e ela se acumula na cidade. (correta)
- B. A terra solta fica onde está e só afeta o solo da própria lavoura.
- C. A terra solta só afeta o trecho do rio que passa ao lado da lavoura.
- D. A terra solta só chega à cidade se uma enchente levar a lavoura inteira.

Cena do teste: uma gota marrom entra no rio perto da lavoura e a câmera a acompanha corrente abaixo até a cidade, onde ela
se deposita no fundo.
Explicação (correta): "Montante é o lado da nascente. Jusante é o lado da foz. A água corre de montante para jusante e leva
a terra solta. O que entra no rio a montante pode se acumular a jusante."
B: "A água da chuva pode levar a terra solta até o rio. Ela não fica parada."
C: "O rio liga os trechos. A terra que entra num ponto desce a corrente e pode se depositar bem mais adiante."
D: "Não precisa de enchente. A água de chuvas comuns já carrega partículas de solo exposto."
**[EM]** O enunciado usa "montante" e "jusante" direto.

**2.4 · Medir o fundo do rio** (acende "assoreamento" e "risco maior de enchente")
Evidência: foto do leito com banco de areia e terra acumulada. A sonda desce e marca a profundidade no painel.
Enunciado: "O fundo do rio, na cidade, está coberto por terra acumulada. O que isso muda no rio?"
- A. O leito fica mais raso, cabe menos água e aumenta o risco de transbordar. (correta)
- B. O leito fica mais fundo, e a água corre mais rápido, sem risco de transbordar.
- C. O leito não muda, porque a correnteza leva toda a terra embora.
- D. O leito fica mais raso, mas isso só afeta a cor da água.

Cena do teste: corte lateral do rio com a água na altura da margem. Com o fundo coberto de terra, a linha da água sobe e passa
da margem numa chuva forte.
Explicação (correta): "Esse acúmulo de terra no leito é o assoreamento. Com o fundo mais raso, o canal comporta menos
água e o rio pode transbordar mais cedo. A chuva e a ocupação das margens também influenciam."
B: "Terra acumulada diminui a profundidade. Ela não aumenta."
C: "A correnteza leva parte da terra, mas outra parte se deposita, principalmente onde o rio corre devagar."
D: "Um leito mais raso muda a capacidade do rio, não só a cor da água."
**[EM]** Pergunta extra **2.5 · Medir a bacia.** Enunciado: "Em uma bacia, a vegetação nativa foi substituída por solo exposto.
Qual é o efeito esperado sobre a infiltração e o escoamento superficial?"
- A. A infiltração tende a diminuir e o escoamento superficial tende a aumentar. (correta)
- B. A infiltração tende a aumentar e o escoamento superficial tende a diminuir.
- C. A infiltração e o escoamento tendem a diminuir juntos, pois a água evapora.
- D. A infiltração se mantém e o escoamento aumenta só quando chove mais.
Explicação (correta): "Sem cobertura vegetal, o solo recebe mais impacto das gotas e absorve menos água. Mais água escorre
e leva sedimentos, o que pode aumentar o pico das cheias."

**Fim da Etapa 2:** o painel mostra a cadeia completa: *solo exposto, erosão, sedimentos no rio, assoreamento, risco maior
de enchente.* Frase: "Cada elo pode acontecer. Nenhum acontece sozinho nem na mesma medida em todo lugar."

### Etapa 3 · Decisão

Texto: "A prefeitura aceita 3 intervenções. Leia as seis cartas e escolha as que respondem melhor ao caso. Nenhuma carta
resolve tudo."
O estudante levanta uma carta, vê o verso com a descrição, e a coloca num dos três espaços da mesa. O botão "Entregar o
plano" fica ativo quando os três espaços estão cheios.

| Carta | Descrição | Consequência esperada | Pontos |
|---|---|---|---|
| **Replantio das encostas** | Recuperar a vegetação nas áreas inclinadas do território. | Protege o solo e pode reduzir a erosão e a chegada de terra ao rio. O efeito aparece aos poucos, ao longo de anos. | 100 |
| **Recuperação da mata ciliar** | Recuperar a vegetação nas margens do rio. | Protege as margens e segura parte da terra que desce. Não impede sozinha as enchentes, e a mata leva anos para se formar. | 100 |
| **Dragagem do rio** | Retirar a terra acumulada no fundo do rio. | Deixa o canal mais fundo por um tempo. Se a terra continuar chegando, o fundo se enche de novo. | 60 com replantio, mata ciliar ou conservação no plano; 30 sozinha |
| **Expansão agrícola sobre encostas** | Abrir mais lavouras nas encostas, retirando a vegetação. | Dá mais área para plantar, mas deixa o solo mais exposto. O risco de erosão aumenta, principalmente sem conservação do solo. | 0 |
| **Urbanização das margens** | Construir casas e ruas perto do rio. | Expõe mais gente e mais construções às cheias e remove a vegetação das margens. | 0 |
| **Conservação da vegetação existente** | Manter a vegetação que ainda existe e evitar novos desmatamentos. | Mantém a proteção do solo onde ela já existe e evita que o problema cresça. Não recupera o que já foi perdido. | 100 |

Pontuação máxima: 300 (replantio, mata ciliar e conservação). A dragagem vale pontos como complemento e vale menos como
solução única. O jogo não mostra ao estudante a que grupo cada carta pertence.
Imagem: cada carta é uma ilustração vertical feita no Midjourney, em estilo editorial, sem texto. O nome e os textos são
da interface. Cada carta tem um laço animado curto que roda quando ela é levantada.

### Etapa 4 · Consequências

O relatório tem uma página por carta escolhida e uma página final com o veredito. Cada página mostra a paisagem antes e
depois (o estudante desliza o dedo para comparar) e três linhas: o que muda, o limite e o prazo.

| Carta | O que muda | O limite | Prazo |
|---|---|---|---|
| Replantio das encostas | O solo fica mais protegido e a erosão tende a cair. | A vegetação plantada leva tempo para proteger o solo, e o manejo da lavoura também conta. | Anos |
| Mata ciliar | As margens ficam mais protegidas. | A mata ciliar não impede enchentes por si só. | Anos |
| Dragagem | O canal fica mais fundo e comporta mais água. | Sem medidas na origem da terra, os sedimentos voltam e o rio assorea de novo. | Efeito rápido, mas temporário |
| Expansão agrícola | Há mais área produtiva no começo. | O solo fica mais exposto e a erosão cresce, principalmente sem conservação. | Piora com o tempo |
| Urbanização das margens | Mais moradias perto do rio. | Mais gente exposta a inundações e menos vegetação nas margens. | Imediato |
| Conservação | O que ainda protege o solo continua protegendo. | Não recupera áreas já degradadas. | Contínuo |

**Veredito do plano** (vale a primeira regra que servir):
1. Se o plano tem expansão agrícola ou urbanização: "**Parte do plano agrava o problema.** [Carta] aumenta a exposição do
   solo ou das pessoas. Uma boa medida não compensa totalmente uma que piora a causa."
2. Se tem dragagem e nenhuma carta de replantio, mata ciliar ou conservação: "**Alívio temporário.** O rio fica mais
   fundo por um tempo, mas a terra continua chegando e ele assorea de novo."
3. Se tem (replantio ou conservação) e mata ciliar: "**Plano forte.** Ele age na origem da terra e protege o rio. Os
   efeitos aparecem aos poucos, em anos."
4. Nos demais casos: "**Plano parcial.** Ele ajuda, mas deixa uma parte do problema sem resposta."

**[EM]** O relatório traz duas perguntas de leitura.
**4.1 · Escalas de tempo.** "Uma encosta foi replantada hoje. Quando se espera que a proteção do solo já seja
significativa?"
- A. Em anos, conforme a vegetação cresce e o solo se recupera. (correta)
- B. Em poucos dias, assim que as mudas são plantadas e regadas na encosta.
- C. Só depois de várias décadas, e nenhum efeito aparece antes desse prazo.
- D. No primeiro ano, de forma completa, desde que a chuva seja moderada.
Explicação (correta): "A vegetação precisa crescer e o solo precisa se recuperar. O efeito é gradual, e a medida mais
rápida é a conservação do que ainda existe."
**4.2 · Causa imediata e causa estrutural.** "Em Vila Salgueiro, o assoreamento apareceu depois de uma chuva forte. Qual
alternativa aponta uma causa estrutural, e não só imediata?"
- A. A ocupação das encostas por lavouras sem práticas de conservação do solo. (correta)
- B. A chuva forte que caiu na semana anterior ao registro do assoreamento.
- C. A cheia do rio na semana seguinte, que espalhou a terra pela cidade.
- D. O vento forte daquele dia, que soprou terra das lavouras para o rio.
Explicação (correta): "Causas estruturais vêm do modo como o território é usado e duram no tempo. A chuva, a cheia e o vento
são fatos pontuais."

### Etapa 5 · Desafio final

Texto: "Novo chamado. Em Pedra Alta, as enchentes ficaram mais frequentes. Nos últimos 15 anos, a cidade cresceu sobre áreas
que antes absorviam a chuva, e rio acima houve expansão agrícola. As chuvas intensas continuam parecidas com as de antes."
Evidências: foto de rua alagada; foto aérea de cidade com áreas pavimentadas ao lado de lavouras; documento da Central.

**5.1 · As causas**
Enunciado: "Pedra Alta cresceu sobre áreas que antes absorviam a chuva, e rio acima a vegetação foi retirada para lavouras.
As chuvas intensas continuam parecidas. O que melhor explica o aumento das enchentes?"
- A. O solo pavimentado acelera a água, e a terra das lavouras assorea o rio. (correta)
- B. A chuva continua parecida, então o aumento das enchentes não tem causa local.
- C. A mata ciliar que restou retém água demais e faz o rio transbordar.
- D. O rio ganhou mais nascentes e por isso recebe mais água do que antes.

Cena do teste: corte da cidade, com a chuva escorrendo pelo asfalto para o rio e, rio acima, a terra da lavoura entrando na
água. O nível do rio sobe.
Explicação (correta): "O asfalto e o concreto impedem a água de entrar no solo, e ela chega mais rápido ao rio. A terra
das lavouras a montante assorea o leito. A chuva intensa é o gatilho, não a única causa."
B: "Chuva parecida não elimina causas locais. O solo da cidade e o das lavouras mudou."
C: "A mata ciliar protege as margens. Ela não causa enchente."
D: "O uso do solo mudou. Nada indica que o número de nascentes aumentou."
**[EM]** A alternativa correta usa "infiltração", "escoamento superficial" e "pico de cheia".

**5.2 · Uma obra**
Enunciado: "A prefeitura propõe revestir de concreto o leito do rio no centro, para a água passar mais rápido. Qual é o
principal risco dessa obra?"
- A. A água passa mais rápido e pode levar a cheia ao trecho rio abaixo. (correta)
- B. A água passa mais devagar e se acumula no centro, causando mais enchentes ali.
- C. A obra elimina a causa do assoreamento, mas aumenta o custo de manutenção.
- D. A obra não tem risco, porque o concreto impede a erosão das margens.

Cena do teste: o rio de concreto leva a água depressa pelo centro e a cheia aparece no bairro rio abaixo.
Explicação (correta): "Canalizar pode aliviar um trecho, mas a água segue mais rápida para jusante. As causas, como o solo
impermeabilizado e os sedimentos a montante, continuam."
B: "Num canal revestido a água passa mais rápido, e não mais devagar."
C: "O concreto trata o canal, não a origem da terra. A causa do assoreamento continua."
D: "O concreto protege as margens num ponto, mas pode transferir o problema para o trecho de baixo."

**5.3 · Plano de Pedra Alta.** "Escolha 2 intervenções."
| Intervenção | Consequência esperada | Pontos |
|---|---|---|
| Recuperar a vegetação nas cabeceiras e encostas a montante | Protege o solo e reduz o transporte de sedimentos. Efeito em anos. | 50 |
| Criar parques e áreas permeáveis na cidade | A água entra mais no solo e escorre menos. Ajuda a atenuar as cheias. | 50 |
| Canalizar e concretar o rio no centro | Alivia o trecho, mas pode levar a cheia para o trecho de baixo. | 20 |
| Permitir novas construções na margem do rio | Mais gente exposta às cheias e menos vegetação nas margens. | 0 |

Veredito: "Plano forte" com as duas primeiras; "Alívio local" se incluir a canalização; "Parte do plano agrava" se incluir
construções na margem.

**[EM]** Pergunta extra **5.4 · Unidades de Conservação.** Enunciado: "Uma comunidade vive nas cabeceiras de um rio e usa a
floresta com regras. Qual afirmação descreve corretamente a diferença entre os dois grupos de Unidades de Conservação do
SNUC?"
- A. Uso sustentável admite uso direto com regras; proteção integral admite só uso indireto. (correta)
- B. Proteção integral admite uso direto com regras; uso sustentável admite só uso indireto.
- C. Ambos admitem moradia, mas só o uso sustentável permite pesquisa científica.
- D. Ambos proíbem qualquer uso, e só mudam o órgão que administra a área.
Explicação (correta): "Parques e estações ecológicas são de proteção integral e admitem só visita, pesquisa e educação.
Reservas extrativistas, reservas de desenvolvimento sustentável e áreas de proteção ambiental admitem presença humana e uso
direto, com manejo."

### Tela final

- **Pontuação total** e **desempenho por etapa**, em porcentagem.
- **Principal conceito aprendido**, escolhido pelo desempenho. Exemplo: "Sem vegetação, o solo fica exposto. A água leva
  terra até o rio, o leito fica mais raso e as enchentes podem aumentar."
- **Conceito a reforçar**, com o tópico do caderno (6.2), quando houve erro.
- **Síntese do caso.** Modelo: "Em Vila Salgueiro, a retirada da vegetação rio acima expôs o solo. A chuva levou terra ao
  rio, que ficou mais raso. Seu plano foi [lista de cartas]. Veredito: [veredito]."

## 5. Os 12 objetivos pedagógicos: onde são trabalhados

| # | Objetivo | Onde |
|---|---|---|
| 1 | Paisagem tem elementos naturais e humanizados | 1.1 |
| 2 | Paisagens são dinâmicas | 1.1, 2.2, prazos da Etapa 4 |
| 3 | A natureza transforma a paisagem | 2.2 |
| 4 | O trabalho humano transforma a paisagem | 1.1, 2.2, cartas 4 e 5 |
| 5 | Transformações humanas podem intensificar processos naturais | 2.2 |
| 6 | Retirar a vegetação expõe o solo | 1.2, 2.1 |
| 7 | A água transporta sedimentos das encostas ao rio | 1.2, 2.1, 2.3 |
| 8 | Sedimentos no leito causam assoreamento | 2.4 |
| 9 | Assoreamento reduz a profundidade e pode agravar enchentes | 2.4, 5.1 |
| 10 | A mata ciliar protege as margens | carta 2 |
| 11 | Recuperar a vegetação nas encostas pode reduzir a erosão | carta 1, Etapa 4 |
| 12 | A dragagem remove sedimentos, mas não resolve a causa | carta 3, Etapa 4 |

**EM:** infiltração e escoamento (2.1, 2.5, 5.1), montante e jusante (2.3), causa imediata e estrutural (4.2), escalas de
tempo (4.1), Unidades de Conservação (5.4).

## 6. Precisão geográfica

| # | Regra do brief | Como o conteúdo a cumpre |
|---|---|---|
| 1 | A chuva não é, sozinha, a causa das enchentes | 1.2 (C), 2.2 e 5.1: chuva parecida, uso do solo diferente |
| 2 | Desmatar não produz enchente automática | Textos usam "pode" e "tende a" |
| 3 | A erosão pode levar sedimentos ao rio | 2.1 e 2.3 |
| 4 | O assoreamento é acúmulo de sedimentos no leito | 2.4 |
| 5 | A mata ciliar não impede por completo as enchentes | Carta 2 e Etapa 4 |
| 6 | O reflorestamento não é instantâneo | Cartas 1 e 2, prazos, 4.1 |
| 7 | A dragagem não é definitiva | Carta 3, Etapa 4 e veredito |
| 8 | Localização e efeitos das intervenções | 2.3, 5.2 e Etapa 5 |
| 9 | Montante é o lado da nascente; jusante, o da foz | 2.3 e 5.2 |
| 10 | Nenhum número fixo de redução da erosão | Nenhuma carta traz porcentagem |

Itens sem fonte pesquisada: o efeito do plantio sobre a erosão (ver `restauracao-conferencia.md`, itens 13 a 18), o risco de
transferir cheia a jusante com canalização, o efeito de áreas permeáveis urbanas e a alternativa D de 1.2. Essas afirmações
precisam de fonte antes de o jogo ir ao ar.

## 7. Relatório para o responsável e o professor

| Pergunta | Conceito, se errar | Tópico |
|---|---|---|
| 1.1 | Paisagem: elementos naturais e humanizados | 6.2 |
| 1.2 | Hipótese: vegetação, erosão e sedimentos | 6.2 |
| 2.1 | Solo exposto e erosão | 6.2 |
| 2.2 | Processo natural e processo intensificado | 6.2 |
| 2.3 | Montante e jusante | 6.2 |
| 2.4 | Assoreamento e enchente | 6.2 |
| 5.1 | Causas das enchentes: impermeabilização e uso do solo | 6.2 |
| 5.2 | Efeito de uma obra no trecho e a jusante | 6.2 |
| Etapas 3 e 5 | Planos que tratam só o efeito ou que agravam o problema | 6.2 |

## 8. Pendências

- **`CLAUDE.md` desatualizado.** Diz "sem cartas" e proíbe imagem gerada por IA. O professor decidiu usar cartas e
  Midjourney neste jogo (30/11/2026). O arquivo precisa de uma linha que diga isso, e quem decide é o professor.
- **Fase 2** (direção visual): lista das artes, prompts do Midjourney e proposta de interface. Começa quando este
  conteúdo for aprovado.

## 9. Fases seguintes

1. **Fase 2:** identidade visual, estrutura das telas, lista de fotografias reais com fonte e licença, lista de artes do
   Midjourney com prompts completos, lista de sons e músicas CC0.
2. **Fase 3:** protótipo funcional da Etapa 1 e da Etapa 2 para o celular.
3. **Fase 4:** jogo completo. **Fase 5:** testes, sem declarar teste em aparelho real quando ele não tiver sido feito.

## 10. Verificações feitas

- Tamanho das alternativas: relatório da seção 11.
- Verificador de marcas de IA (`.claude/skills/escrita-humana/verificar.py`): rodado sobre este arquivo.
- Plausibilidade dos distratores e coerência com os 12 objetivos: conferidas à mão, uma pergunta por vez.

## 11. Relatório de tamanho das alternativas

Palavras por alternativa (A, B, C, D) e razão entre a maior e a menor. Regra: razão até 1,25 e a correta nunca a única mais longa. As 12 perguntas, na ordem do arquivo: 1.1, 1.2, 2.1, 2.2, 2.3, 2.4, 2.5 (EM), 4.1 (EM), 4.2 (EM), 5.1, 5.2, 5.4 (EM).

| Pergunta | Palavras | Razão | Situação |
|---|---|---|---|
| 1.1 | 18, 18, 18, 18 | 1.00 | ok |
| 1.2 | 12, 12, 14, 14 | 1.17 | ok |
| 2.1 | 12, 15, 13, 13 | 1.25 | ok |
| 2.2 | 14, 14, 13, 14 | 1.08 | ok |
| 2.3 | 14, 14, 15, 14 | 1.07 | ok |
| 2.4 | 14, 15, 12, 13 | 1.25 | ok |
| 2.5 | 12, 12, 13, 12 | 1.08 | ok |
| 4.1 | 11, 13, 12, 12 | 1.18 | ok |
| 4.2 | 12, 12, 13, 13 | 1.08 | ok |
| 5.1 | 14, 13, 13, 14 | 1.08 | ok |
| 5.2 | 14, 14, 13, 13 | 1.08 | ok |
| 5.4 | 13, 13, 11, 13 | 1.18 | ok |
