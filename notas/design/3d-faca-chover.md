# Faça chover (P-6.2-W1 e E4b) · página de design

Situação (20/12/2026): **aprovada com as cinco recomendações da seção 7**. Construída em `lab3d/web/experiencias/chuva/`; quadros esperando o professor.
Em 21/12/2026 as faixas viraram três parcelas de teste, cada uma com a sua rua, o seu bueiro e o seu córrego
(DECISOES); a bacia com coberturas misturadas ficou em `3d-faca-chover-bacia.md`, para avaliar.
Frente: `lab3d` (Blender → GLB → three.js no navegador), como o Zoom de escalas. Endereços previstos, pelo contrato
do caderno: `?etapa=chuva` (6º ano) e `?etapa=chuva-m` (1ª série do EM), na pasta `experiencias/chuva/`.

## Em cinco frases

Uma encosta em bloco, cortada de lado como um bolo, tem três parcelas lado a lado: mata, terra nua e asfalto. Na
frente de cada parcela há dois potes de vidro, como no simulador de chuva usado em aula de solos: o de cima recolhe
a água que escorreu por cima do chão, o de baixo a que entrou no chão. O aluno faz chover e vê, no corte, a água
descer pelo solo da mata, parar na casca da terra nua e não entrar no asfalto; os potes enchem de forma diferente.
Na chuva forte, a terra nua abre sulcos, a água do pote fica marrom, o córrego lá embaixo fica barrento e a rua
alaga. No fim, ele precisa trocar a cobertura de uma parcela para a rua não alagar, e as saídas que parecem boas
(asfaltar o barro, alargar o bueiro) mostram o que dá errado.

Desenho da tela (computador; no celular o painel desce para baixo, como no Zoom de escalas):

```
┌──────────────────────────────────────────────────────────┐
│ título · selo "Chuva fraca"               [+] [−] [Som]  │
│                                          ┌─────────────┐ │
│   [mata]   [terra nua]   [asfalto]       │ etapa 2 de 5│ │
│    ░░░░       ░░░░         ▓▓▓▓          │ frase       │ │
│   corte do solo com a água descendo      │ [Chover]    │ │
│   ▯▯ potes   ▯▯ potes      ▯▯ potes      │             │ │
│   ═══════ rua ═══════  ~~~ córrego ~~~   └─────────────┘ │
└──────────────────────────────────────────────────────────┘
```

## 1. O encontro que a experiência complementa

- Encontro: **6.2 Transformações da paisagem**, Cena 3 (Impactos), no lugar da missão do vale web (pacote do
  caderno, pedido P-6.2-W1). No EM, o **E4b**, "6.2 com números e fonte".
- O que a cena 3 do caderno ensina, nas palavras dele:
  - 6º ano: "O desmatamento deixa o solo sem proteção, e a chuva leva a terra embora: é a erosão. [...] Na cidade,
    o asfalto e o concreto impedem a água da chuva de entrar no solo (impermeabilização), e as enchentes f[icam
    mais fortes]";
  - EM: "A supressão da vegetação expõe o solo à erosão e ao assoreamento dos rios; [...] a impermeabilização do
    solo urbano reduz a infiltração, aumenta o escoamento superficial e agrava as inundações".
- Conclusão pedida pelo pacote: "Quando a mata sai, a chuva não entra no chão."
- BNCC (texto oficial conferido no documento do MEC):
  - **EF06GE04**: "Descrever o ciclo da água, comparando o escoamento superficial no ambiente urbano e rural,
    reconhecendo os principais componentes da morfologia das bacias e das redes hidrográficas e a sua localização
    no modelado da superfície terrestre e da cobertura vegetal." É a habilidade central.
  - **EF06GE11** (interações das sociedades com a natureza) e **EF06GE01** (modificações das paisagens), que o
    pacote do caderno já liga ao 6.2.
  - EM: **EM13CHS304** ("Analisar os impactos socioambientais decorrentes de práticas de instituições
    governamentais, de empresas e de indivíduos [...]") e **EM13CHS106** (linguagem gráfica), pelo hidrograma.
- Questões que o aluno enfrenta no caderno:
  - pergunta rápida 3 do 6º ano: "Por que as enchentes aumentaram?" (certa: a água não entra no solo e escorre de
    uma vez; erradas: "fica empoçada e só some quando evapora", "a água de baixo da cidade sobe");
  - exercício fixo 2: encosta desmatada, rio mais raso anos depois (assoreamento);
  - pergunta rápida 3 do EM: impermeabilização "reduz a infiltração e aumenta o volume e a velocidade do escoamento
    superficial"; a explicação fala do "pico da cheia maior e antecipado";
  - questão do caderno sobre parques públicos como "soluções baseadas na natureza".
- Erros típicos:
  1. Achar que no asfalto a água fica parada e evapora, ou que a enchente vem de baixo (os distratores do caderno).
  2. Achar que a terra nua não tem problema porque "a água entra na terra".
  3. Achar que o problema da rua se resolve na rua (bueiro maior, desentupir), sem olhar a encosta.
  4. Achar que asfaltar o barro resolve: some a lama, mas a enchente piora.
  5. EM: achar que a mata segura qualquer chuva (o "a mata também enche" do pacote) e confundir volume com pico.

## 2. Mapa pedagógico

| Conceito da aula | O que o aluno faz | O que acontece na tela | Erro típico | Como a experiência mostra o erro | Habilidade / questão |
|---|---|---|---|---|---|
| Infiltração | Toca em "Chover" | No corte, a faixa molhada desce fundo no solo da mata, para perto da superfície na terra nua e não entra no asfalto. O pote de baixo da mata enche mais | 1 | O asfalto não guarda água: ela some dele em segundos, descendo para a rua, sem poça parada | EF06GE04 |
| Escoamento superficial | Olha os potes de cima | O pote do asfalto enche primeiro e mais; o da mata quase não enche | 1 e 2 | A terra nua, que parecia "chão que bebe água", enche o pote de cima bem mais que a mata | EF06GE04; pergunta rápida 3 |
| Erosão e assoreamento | Toca em "Chover forte" | Na terra nua abrem sulcos, a água do pote fica marrom e o córrego ganha um leque de areia na margem. Na mata, a água sai limpa | 2 | A cor da água no pote e no córrego | EF06GE11; exercício fixo 2 |
| Impermeabilização e enchente | Toca de novo em "Chover forte" e olha a rua | A água das três parcelas desce para a mesma rua; a do asfalto chega antes e a rua alaga até a calçada | 1 | "Fica empoçada e evapora" não tem como acontecer: a água está correndo | EF06GE04 |
| Solução na bacia, não só na rua | "A rua alaga. Troque a cobertura de uma parcela": toca numa parcela e escolhe mata, parque gramado ou asfalto; ou toca no bueiro | Chove de novo com a troca feita | 3 e 4 | Asfaltar a terra nua: some o barro, mas a rua alaga mais. Alargar o bueiro: a rua seca, mas o córrego lá embaixo sobe mais rápido, e a frase diz que a água só foi mais depressa para outro lugar. Plantar mata ou fazer parque na terra nua ou no asfalto: o pote de cima enche menos e a rua não passa da sarjeta | EF06GE11; questão dos parques |

No EM, os mesmos passos com quatro mudanças:
- os potes ganham graduação em porcentagem e a fonte na tela (seção 4);
- um hidrograma pequeno, ao lado da rua, desenha a vazão no bueiro ao longo da chuva; com o asfalto a curva sobe
  mais e mais cedo ("pico maior e antecipado");
- um terceiro botão, "Chuva muito forte", mostra que até a mata escoa quando o solo enche (erro 5);
- a pergunta final usa o vocabulário de vestibular: infiltração, escoamento superficial, impermeabilização,
  assoreamento, pico de cheia, solução baseada na natureza. A pergunta "qual parcela escoa mais" vem com os
  distratores do pacote (terra nua; mata, na chuva muito forte).

Testes de validação:

1. **Dá para vencer sem entender?** Não. A rua só deixa de alagar com a troca certa, e as duas saídas tentadoras
   (asfaltar o barro, alargar o bueiro) são as respostas de quem não entendeu a infiltração.
2. **O erro típico é tentador?** Sim: asfaltar "acaba com a lama" e o bueiro "tira a água da rua", e as duas coisas
   acontecem de fato na tela. O problema aparece logo em seguida, em outro lugar.
3. **Vocabulário da aula:** infiltração, escoamento, erosão, impermeabilização, enchente (6º ano); mais
   assoreamento, escoamento superficial, pico de cheia e solução baseada na natureza (EM).
4. **O fim devolve para a aula:** a frase final é a conclusão do pacote; a mensagem `fim` leva acertos e erros
   (asfaltou o barro, alargou o bueiro, errou a pergunta).
5. **Geografia correta:** as proporções dos potes saem de duas fontes publicadas (seção 4), com a fonte na tela do
   EM. A encosta e o corte do solo seguem uma vertente comum: horizonte orgânico na mata, solo raso exposto na terra
   nua, base compactada sob o asfalto.
6. **Entende em 30 segundos?** Uma frase e um botão aceso por vez.

## 3. Ciclo, progressão e fases

Cinco etapas, cada uma com uma ação:
1. **Prever:** "Vai chover na encosta. Toque na parcela que vai mandar mais água para a rua." Não vale ponto; a
   resposta volta no fim ("Você tinha apostado na terra nua...").
2. **Chover:** chuva fraca; o corte e os potes mostram infiltração e escoamento.
3. **Chover forte:** sulcos, água marrom, córrego barrento, rua alagada.
4. **Consertar a rua:** trocar a cobertura de uma parcela, ou tocar no bueiro; chove de novo. Pode tentar até
   acertar; cada tentativa errada fica registrada.
5. **Pergunta:** "Por que a rua alagava?", com a certa e os dois distratores do caderno.

## 4. Ambientação e arte necessária

Nada desenhado à mão nem gerado.
- **Blender:** o bloco da encosta (cerca de 30 m de largura e 12 m de desnível, cortado de lado), as três parcelas
  separadas por muretas baixas, como os talhões de pesquisa de erosão, os potes de vidro, a rua com sarjeta e
  bueiro e o córrego. Modelado com medida real; o corte mostra as camadas do solo.
- **Texturas e modelos CC0** já baixados em `_pacotes`: chão de floresta `forrest_ground_01`, terra `rocky_trail`,
  capim, samambaia e arbustos (Poly Haven); árvores `tree_small_02` e `island_tree` (Poly Haven) ou as do
  Quaternius Stylized Nature; asfalto e meio-fio do Quaternius Downtown. Falta uma textura de solo em corte
  (horizontes); baixar da Poly Haven ou da ambientCG, CC0.
- **three.js:** chuva em partículas, a frente molhada descendo no corte e a água subindo nos potes por shader (é
  renderização, não ilustração), a cor marrom da água e o hidrograma do EM, desenhado com os números da simulação.
- **Som:** o córrego com `rio-1354` do BigSoundBank, que já está no `_pacotes`; a chuva fraca e a forte ainda
  precisam ser baixadas de lá, com a licença de cada arquivo conferida. Interface com os sons da Kenney.
- **Fontes dos números**, conferidas em 20/12/2026:
  - FISRWG (Federal Interagency Stream Restoration Working Group), *Stream Corridor Restoration*, 1998, cap. 3,
    figura 3.21, p. 3-23. Cobertura natural: 40% evapotranspiração, 10% escoamento, 25% infiltração rasa, 25%
    profunda. 75 a 100% de superfície impermeável: 30% evapotranspiração, 55% escoamento, 10% infiltração rasa,
    5% profunda. (Há duas faixas intermediárias, de 10-20% e 35-50%, com 20% e 30% de escoamento.)
  - Bertoni e Lombardi Neto, *Conservação do solo* (tabela do efeito do uso do solo sobre as perdas por erosão,
    média de três solos de São Paulo): mata, 0,004 t/ha de solo e 0,7% da chuva perdidos; pastagem, 0,4 t/ha e
    0,7%; cafezal, 0,9 t/ha e 1,1%; algodoal, 26,6 t/ha e 7,2%. A tabela aparece em várias apostilas com o ano 1985,
    1993 ou 1999; conferir a edição antes de pôr na tela.

## 5. 6º ano × EM

| | 6º ano | EM |
|---|---|---|
| Potes | enchem, sem números | graduados em %, com a fonte |
| Chuva | fraca e forte | fraca, forte e muito forte (a mata também escoa) |
| Rua | alaga ou não | alaga, e o hidrograma mostra o pico maior e antecipado |
| Pergunta final | a do caderno (por que a rua alagava) | qual parcela escoa mais, com vocabulário de vestibular |

## 6. Celular, duração e peso

- Parcelas, potes e bueiro com área de toque de pelo menos 44 px; aproximar com dois dedos ou com + e −.
- Duração: 6 a 8 minutos.
- Peso: GLB da encosta abaixo de 2 MB, texturas em WebP de 1024 px; dentro do limite de 6 MB do contrato.

## 7. Decisões para o professor

1. **Frente.** Recomendo o `lab3d`, como o Zoom de escalas: o corte do solo pede câmera livre e luz de cena, e o
   Luanti não mostra água entrando no chão. A outra opção é fazer a encosta no vale do Luanti, sem o corte.
2. **Os números da terra nua.** A figura do FISRWG compara cobertura natural e superfície impermeável, mas não tem
   terra nua; a tabela de Bertoni e Lombardi Neto tem mata e lavoura (algodoal, com o solo descoberto entre as
   fileiras), medidas em talhões. Recomendo: no 6º ano, os potes da mata e do asfalto com as proporções do FISRWG e
   o da terra nua entre os dois, sem número; no EM, duas medidas separadas, cada uma com a sua fonte ("para onde
   vai a chuva", FISRWG, mata × asfalto; "quanta terra a chuva leva", Bertoni, mata × lavoura). A outra opção é
   procurar uma medição brasileira de solo descoberto com escoamento e infiltração juntos, o que atrasa.
3. **O bueiro na etapa 4.** Recomendo incluir: é o erro de olhar a causa só na rua, e prepara o E4 (enchente em
   várias escalas). A outra opção é deixar só a troca de cobertura, mais curta.
4. **A previsão na etapa 1.** Recomendo incluir, sem ponto: a aposta volta no fim e mostra ao aluno o que ele
   pensava antes. A outra opção é começar direto na chuva.
5. **A encosta.** Recomendo uma encosta genérica de morro com córrego e rua embaixo, sem nome de lugar, com as
   muretas dos talhões à vista. A outra opção é pôr a encosta no vale do Luanti, com a mesma capela ao fundo, para
   ligar ao L2 (Linha do tempo do vale), o que exige refazer o relevo do vale no Blender.
