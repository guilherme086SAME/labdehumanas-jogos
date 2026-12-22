# O Sol no céu (P-6.6-W2 e E8) · página de design

Situação (21/12/2026): **aprovada pelo professor**, com o Hu, mascote do lab, no lugar do menino. As outras quatro
decisões da seção 7 seguem as recomendações. Substitui a proposta anterior do Sol no céu, no Vale
(`lab3d/web/experiencias/sol-no-ceu/`, fora deste ramo), que não chegou a ser aprovada.
Frente: `lab3d` (Blender → GLB → three.js). Endereços do contrato do caderno: `sol/`, `?etapa=sol` (6º ano) e
`?etapa=sol-m` (1ª série do EM). Substitui a cena 3D atual da Cena 1 do 6.6 (a do mascote Hu).

## Em cinco frases

O aluno está na beira do Guaíba, em Porto Alegre, ao lado de uma estaca fincada no chão. Ele arrasta as horas do
dia: o Sol nasce, sobe, desce, e a sombra da estaca gira e deixa um rastro de pontos no chão. Ao meio-dia a sombra
fica mais curta e aponta para o sul. Depois ele gira o Hu até o braço direito apontar para onde o Sol nasceu,
e a rosa dos ventos aparece em volta dos pés dele. Por fim, troca o mês: o Sol nasce em outro ponto do horizonte,
sempre do lado leste.

Desenho da tela (computador; no celular, o painel vai para baixo):

```
┌──────────────────────────────────────────────────────────┐
│ [1] frase: "Arraste as horas e olhe a sombra."  │ painel │
│                                                │        │
│     céu ── ☀ caminho do Sol (arco pontilhado)  │        │
│  horizonte: morros a leste, Guaíba a oeste     │        │
│          [2] estaca, sombra e rastro           │        │
│              o Hu de braços abertos            │        │
│ [3] relógio de arrastar: 6h ─────●───── 18h     │        │
│ [4] mês: março · junho · dezembro               │        │
└──────────────────────────────────────────────────────────┘
```

## 1. O encontro que a experiência complementa

- Encontro: **6.6 Orientação**, 6º ano (eixo Cartografia, conteúdo "Orientação"), Cena 1 de 4, "Pelo Sol". No EM,
  o **E8** (orientação e localização), com o mesmo texto do 6.6. O Luanti "Ache o norte no vale" (L6) vem depois
  da Cena 2 e usa o Sol inclinado; aqui o aluno vê de onde vem essa regra.
- O que a aula ensina (texto da Cena 1 do caderno, copiado): "O Sol nasce do lado Leste, chamado de nascente, e se
  põe do lado Oeste, o poente. O ponto exato do nascer muda um pouco ao longo do ano, mas o lado continua sendo o
  Leste. Por isso o Sol serve de referência: quem abre o braço direito para onde o Sol nasce fica com o Norte à
  frente, o Sul atrás e o Oeste à esquerda."
- Roteiro do pacote do caderno para a W2: "arrasta as horas, a sombra gira, braço direito para o nascente; troca o
  mês e o nascer anda. No EM, altura do Sol ao meio-dia em duas latitudes." Conclusão pedida: "O Sol nasce do lado
  leste, mas não sempre no mesmo ponto."
- BNCC (a mesma da L6, conferida em 20/12/2026): **EF04GE09** ("utilizar as direções cardeais na localização de
  componentes físicos e humanos") e **EF06GE03** (movimentos do planeta). No EM, EM13CHS106 (linguagem
  cartográfica), a conferir quando o caderno escrever o E8.
- Questões do caderno: perguntas rápidas 1 e 2 (lado do nascer; o que fica à frente com o braço direito no
  nascente) e exercício fixo 1 (Sol se pondo à esquerda: a pessoa olha para o norte).
- Erros típicos (os dois primeiros estão na tabela de distratores do pacote):
  1. Achar que a sombra aponta para onde está o Sol (ao meio-dia, no sul do Brasil, ela aponta para o sul).
  2. Achar que o Sol nasce sempre no mesmo ponto, exatamente a leste.
  3. Inverter a estação no hemisfério sul (achar que em junho o Sol nasce a sudeste).
  4. Trocar os braços: apontar o esquerdo para o nascente e achar o norte atrás.
  5. Achar que ao meio-dia o Sol fica "bem em cima da cabeça" em qualquer lugar e mês.

## 2. Mapa pedagógico

Números de Porto Alegre (30° S), calculados pela posição do Sol (declinação de ±23,4° nos solstícios, sem refração):

| Mês | Onde nasce | Altura ao meio-dia | Sombra de 1 m ao meio-dia | Dia claro |
|---|---|---|---|---|
| março (equinócio) | leste (90°) | 60°, ao norte | 58 cm, para o sul | 12 h |
| junho (solstício) | 27° ao norte do leste | 37°, ao norte | 1,35 m, para o sul | 10 h |
| dezembro (solstício) | 27° ao sul do leste | 83°, ao norte | 12 cm, para o sul | 14 h |

| Conceito da aula | O que o aluno faz | O que acontece na tela | Erro típico | Como a experiência mostra o erro | Habilidade / questão |
|---|---|---|---|---|---|
| Nascente e poente | Arrasta as horas de 6h a 18h | O Sol nasce atrás dos morros, a leste, e se põe no Guaíba, a oeste; o arco do caminho fica pontilhado no céu | — | — | EF06GE03; pergunta rápida 1 |
| A sombra gira com as horas | Continua arrastando; a cada hora um ponto marca a ponta da sombra no chão | O rastro de pontos forma uma curva; a sombra mais curta é a do meio-dia | 1 | Pergunta: "Ao meio-dia, para onde aponta a sombra?" (sul, norte, leste, oeste). Quem escolhe norte vê uma seta vermelha no chão apontando para o norte e o Sol do mesmo lado: "A sombra fica do lado oposto ao Sol. O Sol está ao norte, então a sombra vai para o sul." | distratores do pacote |
| Braço direito para o nascente | Gira o Hu (arrasta em volta dele) até o braço direito apontar para o ponto onde o Sol nasceu | A rosa dos ventos acende no chão: Norte à frente, Sul atrás, Oeste à esquerda. A sombra do meio-dia cai exatamente na linha norte-sul da rosa | 4 | Se ele alinha o braço esquerdo, a rosa acende virada e a sombra do meio-dia cai fora da linha norte-sul: "Foi o braço esquerdo: com ele no nascente, o norte fica atrás." | EF04GE09; pergunta rápida 2; exercício fixo 1 |
| O nascer muda ao longo do ano | Troca o mês para junho e depois para dezembro e arrasta até o nascer | Cada nascer deixa uma marca no horizonte: as três ficam do lado leste, espalhadas por 54° | 2 e 3 | Antes de tocar em junho: "Onde o Sol vai nascer em junho?" (a nordeste do leste, exatamente a leste, a sudeste). Cada erro roda o dia de junho e mostra o nascer de verdade ao lado da marca escolhida | distratores do pacote; conclusão do caderno |
| O lado continua o mesmo | Lê a frase final | As três marcas do horizonte e o braço do Hu juntos | — | — | "O Sol nasce do lado leste, mas não sempre no mesmo ponto." |

No EM, os mesmos passos e mais um, a altura do Sol ao meio-dia em duas latitudes:

| Conceito | O que o aluno faz | O que acontece | Erro típico | Como mostra o erro |
|---|---|---|---|---|
| Altura do Sol ao meio-dia = 90° menos a distância, em graus de latitude, até o paralelo onde o Sol está a pino | Em 21 de dezembro, compara Porto Alegre (30° S) e Manaus (3° S) lado a lado | Em Porto Alegre, 83°, Sol ao norte; em Manaus, 70°, Sol **ao sul**, e a sombra aponta para o norte | 5 e "a sombra sempre aponta para o sul" | Pergunta: "Em 21 de dezembro, ao meio-dia, para onde aponta a sombra em Manaus?" Quem responde sul vê a estaca de Manaus com a sombra para o norte e a conta: 90° − (23,4° − 3°) = 70°. Em dezembro o Sol fica a pino no Trópico de Capricórnio, ao sul de Manaus |

Testes de validação:
1. **Dá para vencer sem entender?** Não: as perguntas da sombra, do braço e de junho têm distratores que são os
   erros de quem não domina, e cada um vira imagem na tela.
2. **O erro típico é tentador?** "A sombra aponta para o Sol" e "nasce sempre no leste" são as respostas intuitivas.
3. **Vocabulário da aula:** nascente, poente, pontos cardeais, rosa dos ventos, sombra; no EM, solstício,
   equinócio, declinação, Trópico de Capricórnio.
4. **O fim devolve para a aula:** frase final do caderno e mensagem `fim` com os erros cometidos.
5. **Geografia correta:** posição do Sol calculada para 30,03° S e 51,23° O (algoritmo da NOAA), hora solar
   (o meio-dia é quando o Sol está mais alto, entre 12h10 e 12h40 no relógio de Porto Alegre, conforme o mês; o
   texto avisa isso no EM). Norte = −Z na cena.
6. **Entende em 30 segundos?** Começa com uma ação só, arrastar as horas.

## 3. Ciclo, progressão e fases

Quatro etapas no 6º ano, cinco no EM:
1. **O dia passa:** arrastar as horas; o rastro da sombra; pergunta do meio-dia.
2. **Braço direito:** girar o Hu; a rosa acende.
3. **Outro mês:** prever onde nasce em junho; ver junho e dezembro; três marcas no horizonte.
4. **Conclusão:** a frase do caderno.
5. (EM) **Duas latitudes:** Porto Alegre e Manaus em 21 de dezembro.

Erro não trava: a frase explica, o aluno tenta de novo e o erro fica registrado.

## 4. Ambientação e arte necessária

O lugar é a **Orla do Guaíba, perto da Usina do Gasômetro**, porque o pôr do sol do Guaíba é conhecido no RS e
o aluno pode conferir em casa que ele muda de lugar ao longo do ano.
- **Chão perto:** calçadão e gramado com texturas da Poly Haven (CC0), bancos e postes de pacote CC0 (Kenney ou
  Quaternius). A estaca é uma vara de madeira de 1 m (textura Poly Haven).
- **Horizonte:** relevo SRTM e imagem Sentinel-2 cloudless 2016 (EOX, CC BY 4.0), pelo mesmo roteiro do Zoom de
  escalas, num raio de uns 25 km: o Guaíba e as ilhas a oeste, os morros de Porto Alegre a leste. A imagem de 10 m
  fica só ao longe, onde não aparece borrada.
- **Céu:** o shader de céu físico do three.js (Sky), com o Sol na posição calculada; luz e sombra seguem o Sol.
  Nascer e pôr com a cor do céu mudando sozinha.
- **Hu:** o mascote do lab, modelado no Blender (`hu-parado.glb`, o mesmo da Expedição sem GPS), com os braços
  abertos pelas articulações dos ombros e as expressões da tela do rosto.
- **Rosa dos ventos e marcas:** sinais de interface (como os anéis do Zoom de escalas), não ilustração.
- **Som:** vento e água baixos (BigSoundBank, CC0) e os sons de interface da Kenney.

## 5. 6º ano × EM

| | 6º ano | EM |
|---|---|---|
| Etapas | 4 | 5 (mais as duas latitudes) |
| Números na tela | horas e meses | altura do Sol em graus, comprimento da sombra, declinação |
| Vocabulário | nascente, poente, rosa dos ventos | solstício, equinócio, Trópico de Capricórnio, hora solar |

## 6. Celular, duração e peso

- Relógio de arrastar e botões de mês com 44 px; girar o Hu com um dedo.
- Duração: 6 a 8 minutos (EM, 8 a 10).
- Peso estimado: cena do calçadão e o Hu em GLB (2 a 3 MB), horizonte (relevo e imagem, cerca de 0,4 MB), sons
  (0,5 MB). Dentro dos 6 MB do contrato.

## 7. Decisões para o professor

1. **Lugar.** Recomendo a Orla do Guaíba, em Porto Alegre (pôr do sol conhecido, aulas no RS, mesma cidade do E4).
   Outra opção: um campo aberto genérico, mais leve e mais rápido de fazer, mas sem lugar de verdade.
2. **Quem abre o braço.** Decidido: o Hu.
3. **Meses.** Recomendo março, junho e dezembro (equinócio e os dois solstícios). Outra opção: todos os 12 meses
   num controle de arrastar, que mostra o nascer indo e voltando, mas é mais uma coisa para o aluno mexer.
4. **Duas latitudes no EM.** Recomendo Porto Alegre e Manaus, as mesmas do globo do EM. Outra opção: Porto Alegre e
   uma cidade no Trópico (São Paulo), onde o Sol fica a pino em dezembro.
5. **Hora do relógio.** Recomendo hora solar no 6º ano (meio-dia = Sol mais alto) e, no EM, a nota de que o
   relógio marca entre 12h10 e 12h40 nesse momento em Porto Alegre.
