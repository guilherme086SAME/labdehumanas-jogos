# Elementos da paisagem (6.1) · página de design

Situação: **programada; sequência revista depois do teste no celular** (10/12/2026). O visor é
`panorama.html`; a seção 3 descreve as 9 perguntas e o movimento. Falta a aprovação final do professor antes
de publicar no site.

Em cinco frases: o aluno chega a um mirante sobre um vale da Mata Atlântica e, antes de qualquer nome, olha e
escuta. Depois toca no rio, na serra, na mata, nas casas, na ponte e nas plantações, e cada toque acende o
elemento e dá o nome dele. Em seguida vê o mesmo vale dividido em perto, meio e longe, medido a partir de onde ele
está. Então desce para a ponte: aparece uma cachoeira que lá de cima não se via, e o mirante vira fundo. A
experiência fecha com a ideia de que a paisagem é o que se percebe de um ponto de observação.

Endereços: `?etapa=paisagem` (6º ano) e `?etapa=paisagem-m` (1ª série do EM). Uma cena só, com os textos
trocados.

Mudança de técnica (03/12/2026): a cena em tempo real ficou com cara de jogo antigo. A experiência passou a usar
um panorama 360° renderizado no Cycles para cada ponto de observação (mirante e ponte), com vegetação e texturas
Poly Haven. Como o aluno só gira a vista e não anda, a imagem 360 equivale à cena 3D. Junto de cada panorama saem
do Blender o mapa de elementos (o que foi tocado), a distância, as máscaras suaves de cada elemento (o destaque) e
as máscaras dos planos. Script: `blender/scripts/paisagem_panorama.py`; visor: `panorama.html`. A troca de ponto é
um esmaecimento rápido, e não a descida pela trilha descrita no momento 4. Os sons do momento 1 ainda não existem:
as ondas aparecem e dão nome à fonte, sem áudio.

## 1. O encontro que a experiência complementa

- Encontro: 6.1 Elementos da paisagem (6º ano), com "Em prática: os planos das paisagens". Base do caderno:
  Araribá, p. 13-14 (`_pacote-lab/docs/DECISOES.md`, 24/11/2026). No EM, entra no encontro de conceitos
  fundamentais (EM.2), ao lado de espaço geográfico e lugar.
- O que a aula ensina: paisagem é o que se percebe de um lugar, pela visão e pelos outros sentidos; elementos
  naturais e culturais aparecem juntos; os planos (primeiro plano, plano intermediário, fundo) organizam o que se
  vê a partir de um ponto.
- Habilidade da BNCC: EF06GE01 (comparar modificações das paisagens nos lugares de vivência). A experiência
  trabalha a parte de observar e descrever a paisagem; a comparação no tempo é do 6.2. Conferir no caderno se o
  6.1 cita também EF06GE02.
- Questões que o aluno enfrenta depois: os exercícios do caderno 6.1 e o jogo de fotos reais (Ponte Nova e
  Paraty), fora da cena.
- Erros típicos da turma:
  1. Achar que paisagem é só o que se vê (esquecer som, cheiro, temperatura).
  2. Classificar tudo o que é verde como natural (plantação de pinus, pasto, milharal).
  3. Achar que paisagem natural é só a "sem gente" e que a cidade não é paisagem.
  4. Tratar os planos como propriedade fixa do objeto ("a ponte é plano intermediário"), e não como relação
     entre o objeto e quem observa.
  5. Confundir paisagem (o que se percebe) com espaço geográfico (as relações que produzem o lugar). Este é o
     erro do EM.

Lição registrada: a missão 3D da ilha (24/11/2026) saiu do caderno porque os toques falhavam e o personagem
ficava desproporcional aos elementos. Aqui não há personagem para guiar: a câmera é o olho do aluno, as pessoas
da cena têm proporção real (1,63 m e 1,74 m) e ficam longe da câmera, e os toques acertam objetos grandes
(rio, serra, mata, cidade inteira), com área de toque ampliada.

## 2. Mapa pedagógico

| Conceito da aula | O que o aluno faz | O que acontece no mundo | Erro típico que a cena provoca | Como a cena mostra o erro | Habilidade / questão |
|---|---|---|---|---|---|
| Paisagem envolve vários sentidos | Gira a vista do mirante e escuta antes de ler qualquer nome | Cada fonte de som tem lugar: água no rio, pássaros na mata, sino na igreja, motor na estrada. Uma onda discreta aparece sobre a fonte quando o som toca | Só olhar (erro 1) | Com o som desligado, as ondas continuam na tela e a frase pergunta "o que você ouviria daqui?" | EF06GE01 |
| Elementos naturais | Toca no rio, na serra, no morro, na mata, na cachoeira | O elemento acende em verde e ganha nome e uma linha de explicação. Os outros continuam visíveis | "Natural é o que não tem gente" (erro 3) | A mata ciliar encosta na estrada e na cidade: o destaque mostra que estão misturados | EF06GE01 |
| Elementos culturais | Toca nas casas, na igreja, na ponte, na estrada, no milharal, no pinus | Acende em laranja. O pinus é o distrator: parece mata de longe | "Tudo o que é verde é natural" (erro 2) | Ao tocar no pinus, a vista aproxima e mostra as fileiras retas: "foi plantado". Conta como descoberta, não como erro | EF06GE01 |
| Primeiro plano, intermediário e fundo | Toca num elemento e vê o plano dele; depois escolhe um plano na barra de baixo | O plano escolhido fica colorido, os outros perdem a cor. Linhas brancas no chão marcam onde um plano termina | Pensar o plano como fixo (erro 4) | No momento 4, a mesma ponte muda de plano quando o aluno muda de lugar | Em prática, p. 14 |
| A paisagem depende do ponto de observação | Troca entre Mirante e Ponte (e pode girar a vista em cada um) | Da ponte, a cachoeira aparece e o mirante vira fundo | Achar que a paisagem é "o lugar todo" | O quadro de comparação põe as duas vistas lado a lado com os planos de cada uma | EF06GE01 |
| Paisagem × espaço geográfico × lugar (EM) | Na tela final do EM, toca em três frases sobre o vale | Cada frase acende o que descreve na cena (o que se vê; as relações, como estrada e ponte ligando campo e cidade; o vínculo de quem mora ali) | Usar os três termos como sinônimos (erro 5) | A frase sobre relações acende ligações que não se veem de um ponto só | EM.2 |

Testes de validação:
1. Dá para terminar sem entender? As descobertas de natural e cultural exigem tocar em pelo menos um elemento de
   cada tipo, incluindo o pinus. O momento 4 só fecha quando o aluno vê a ponte mudar de plano nos dois pontos.
   Quem toca em tudo sem ler também chega ao fim, mas a contagem final mostra quais descobertas faltaram.
2. O erro típico é tentador? O pinus é a mancha verde mais regular do vale e fica ao lado da mata. Na ponte, o
   aluno espera ver o mesmo vale de perto e encontra outra paisagem.
3. Vocabulário da aula: paisagem, elementos naturais, elementos culturais, primeiro plano, plano intermediário,
   fundo, ponto de observação. No 6º ano, cada termo técnico vem com a explicação na mesma linha.
4. O fim devolve para a aula: frase final com as palavras do conteúdo e mensagem `fim` com o número de
   descobertas.
5. Geografia correta: relevo de mares de morros e serra com pães de açúcar de granito, Mata Atlântica com ipê e
   quaresmeira, sol das 9 h no inverno a 22° S (azimute ~70°, altura ~36°), Norte = −Z.
6. O aluno do 6º ano entende em 30 segundos: uma frase por vez no alto, um botão de som, nada mais na tela no
   momento 1.

## 3. Revisão depois do teste no celular (10/12/2026, aprovada e programada)

Esta seção substitui a sequência original, mantida logo abaixo como registro.

O teste num celular de verdade mostrou três problemas. No mirante, a atividade funcionava. Da ponte em diante ela
confundia: no celular em pé a comparação lado a lado ficava estreita e o mirante sumia; a frase perguntava se a
cachoeira estava perto ou longe e não havia onde responder; e a vista chegava à ponte sem apontar para a cachoeira.
Além disso, nada se movia, e o vale parecia uma foto aérea parada.

### Atividades: uma pergunta curta por vez

No celular, a paisagem fica na parte de cima da tela e continua girando; embaixo, um cartão com a pergunta, de duas
a cinco opções com caixa de marcar e o botão "Conferir". No computador, o cartão fica no canto inferior esquerdo. O
aluno marca na caixa ou tocando no elemento na paisagem. Ao conferir, cada opção certa acende o elemento no
panorama com uma etiqueta, e cada opção errada ganha uma linha que explica o erro. A pergunta só avança quando tudo
estiver certo. O professor aprovou a caixa de marcar como exceção à regra do lab, porque toda opção aponta para algo
que está na tela e a correção aparece na paisagem.

Mirante:

1. "Quais destes sons vêm da natureza?" Rio, pássaros, sino da igreja, motor do caminhão. Cada opção tem um botão
   para ouvir, e ondas na paisagem marcam de onde vem cada som. Certas: rio e pássaros.
2. "Marque o que a natureza fez." Rio, serra, mata, estrada, casas. Certas: rio, serra e mata.
3. "Marque o que as pessoas fizeram." Milharal, igreja, estrada, mata, pinheiral. Certas: milharal, igreja, estrada
   e pinheiral. Se deixar o pinheiral de fora: "Parece mata, mas foi plantado em fileiras."
4. "Perto, no meio ou longe?" A cerca do mirante, as casas e a serra, cada linha com três botões. As respostas saem
   do mapa de planos do render (o plano onde fica a maior parte dos pixels do elemento): cerca perto, casas no meio,
   serra longe. Ao conferir, os planos acendem com as cores.
5. "O que se move nesta paisagem?" A água do rio, os carros na estrada, as nuvens e as sombras delas, os urubus no
   céu, a serra. Certas: as quatro primeiras. As etiquetas dos carros e dos urubus acompanham o objeto.

Troca de ponto: o botão "Descer até a ponte" leva à ponte com a vista já apontada para a cachoeira.

Ponte:

6. "Daqui aparece algo que não aparecia no mirante. O quê?" A cachoeira, a igreja, a serra. Certa: a cachoeira.
7. "Daqui, a cachoeira está perto, no meio ou longe?" Resposta do mapa de planos da ponte: no meio.
8. "No mirante, a ponte ficava no meio. E daqui?" Uma janela pequena no canto mostra a vista do mirante com a ponte
   acesa; um toque amplia. Resposta: perto.
9. 6º ano: "Por que a paisagem mudou, se o vale é o mesmo?" Certa: mudou o lugar de onde eu olho. EM: "Qual frase
   define paisagem?"

São 9 perguntas, de 6 a 8 minutos. Mensagem `acerto` a cada pergunta concluída (com `primeira` verdadeiro quando o
acerto veio na primeira tentativa) e `fim` com `certas` (acertos na primeira tentativa) e `total` 9.

### Movimento no vale

O panorama é uma imagem fixa; o visor anima por cima dela em duas camadas.

1. Shader dentro das máscaras do render: a água do rio corre para leste com reflexos, a cachoeira cai em faixas, o
   vento passa pelo milharal e pelo pasto, as nuvens oscilam e as sombras delas atravessam o vale (cada ponto do
   chão, achado pelo mapa de distância, é projetado na direção do sol até uma camada de nuvens a 1500 m).
2. Modelos 3D desenhados do mesmo ponto de vista, escondidos atrás do relevo pelo mapa de distância: seis veículos
   (carro, caminhonete e ônibus, de 11 a 16 m/s) na estrada, cada um na sua mão, e quatro urubus voando em círculos.
   Os veículos são os mesmos modelados no Blender para a cena (`web/modelos/paisagem-moveis.glb`, 18 kB); o
   percurso da estrada e os círculos saem de `blender/scripts/paisagem_movimento.py` para `dados/movimento.json`.
   O render do panorama deixa de fora os veículos da estrada e os urubus, para não aparecerem em dobro.

O gado ficou de fora. O pasto está a 150 m ou mais do mirante; nessa distância uma vaca andando a passo ocupa dois
ou três pixels e o movimento não se percebe. Por isso não foi preciso baixar o pacote de animais da Quaternius, e os
urubus entraram no lugar do gado na pergunta 5.

## 3a. Sequência original, substituída (5 a 7 minutos)

Desenho da tela, nos quatro momentos: faixa de instrução no alto (uma linha e uma linha menor), botão de som no
canto (48 px), a cena ocupando tudo, e embaixo só os controles do momento (planos no 3, pontos de observação no
4). Nenhum painel cobre a paisagem.

**Momento 1 · O que é uma paisagem? (cerca de 1 min, quadro 1)**
O aluno começa no deque do mirante, a 83 m acima do rio. Arrasta para girar a vista (só gira: a câmera não sai do
lugar). Sons ambientes baixos: água, vento, pássaros, o sino da matriz a cada tanto, um motor na estrada.
A primeira frase não define paisagem: "Olhe em volta e escute." Depois de 20 s ou de dois giros, pergunta: "O que
você percebe deste lugar?" e mostra as ondas sobre cada fonte de som. Fecha com a definição curta, já com as
palavras da aula: "Tudo o que você vê, ouve e sente daqui é a paisagem."
Descoberta registrada: ouvir pelo menos uma fonte (tocar numa onda).

**Momento 2 · Naturais e culturais (2 a 3 min, quadros 2 e 3)**
"Toque no que a natureza fez." O toque acende o elemento em verde e põe a etiqueta (nome + uma linha). Depois:
"Toque no que as pessoas fizeram." Laranja. O contador no canto mostra quantos de cada já foram achados.
Elementos naturais: rio, serra, morro, mata, cachoeira (só visível da ponte, fica para o momento 4).
Elementos culturais: casas, igreja, ponte, estrada, milharal, pinus, mirante.
Se o aluno tocar num cultural durante "o que a natureza fez", o elemento acende em laranja e a frase explica:
"Esta foi feita por pessoas. Ela também faz parte da paisagem." Nada é apagado, nada é separado em lados.
Fecha com: "Na paisagem, o que a natureza fez e o que as pessoas fizeram aparecem juntos."
Descobertas registradas: 1 natural e 1 cultural, e o pinus.

**Momento 3 · Os planos (1 a 2 min, quadro 4)**
"Perto, meio e longe." O aluno toca num elemento; o plano dele acende (laranja para o primeiro plano, verde para o
intermediário, azul para o fundo) e os outros dois perdem a cor. A barra de baixo permite escolher o plano direto.
As linhas brancas no chão mostram onde cada plano termina. As distâncias são medidas a partir do olho do aluno, no
shader: mudou o olho, mudou a divisão.
Descoberta registrada: ver os três planos.

**Momento 4 · A paisagem depende do observador (1 a 2 min, quadros 5 e 6)**
Barra de baixo: Mirante | Ponte. A câmera desce em 2,5 s pelo caminho da trilha até o meio da ponte.
Da ponte: a cachoeira aparece no fim da ravina (do mirante ela fica atrás da borda da ravina; conferido por linha
de visada no relevo); o mirante vira um ponto no alto do morro, no fundo.
O aluno toca na ponte: agora ela é primeiro plano. O botão "Comparar" mostra as duas vistas lado a lado com os
planos (quadro 6).
Fecho (6º ano): "A paisagem é o que você percebe de um lugar. Mudou o lugar, mudou a paisagem."
Fecho (EM): "Paisagem é a porção do espaço percebida a partir de um ponto de observação. O espaço geográfico
inclui as relações que não cabem numa só vista."
Descobertas registradas: a cachoeira e a ponte em dois planos.

Total de descobertas: 7 (som, natural, cultural, pinus, planos, cachoeira, ponte em dois planos). Mensagem
`acerto` a cada uma, `fim` com `certas` e `total`.

Com o professor: a experiência não tem tempo limite e cada momento só avança com o botão "Próxima"; o professor
pode projetar e pedir à turma que diga onde tocar. Sozinho: as frases conduzem e o botão aparece quando a
descoberta do momento foi feita.

## 4. 6º ano × EM

Mesma cena, mesmos toques, mesmas descobertas. Muda o texto:

| | 6º ano (`paisagem`) | EM (`paisagem-m`) |
|---|---|---|
| Momento 1 | "Olhe em volta e escute." | "Observe e escute antes de nomear qualquer coisa." |
| Naturais | "Toque no que a natureza fez." Etiqueta: "Mata: vegetação que nasceu sozinha" | "Elementos naturais: formados sem intervenção humana." Etiqueta: "Mata: vegetação nativa (Mata Atlântica)" |
| Culturais | "Toque no que as pessoas fizeram." Pinus: "parece mata, mas foi plantado em fileiras" | "Construídos ou modificados pela sociedade." Pinus: "silvicultura: árvores plantadas em fileiras" |
| Planos | "Perto · primeiro plano", "Meio · intermediário", "Longe · fundo" | "Primeiro plano", "Plano intermediário", "Fundo" |
| Fecho | frase curta do momento 4 | frase com a distinção paisagem × espaço geográfico × lugar, e as três frases tocáveis da tabela da seção 2 |

## 5. Organização espacial da paisagem

Vale do rio Claro, fictício, com relevo inspirado na Serra da Mantiqueira (sul de Minas). Blender: Norte = +Y,
Leste = +X, 1 unidade = 1 metro. Área de 4,8 × 4,7 km; núcleo detalhado de 1,8 × 1,6 km.

| Lugar | Posição (x, y em m) | Do mirante | Da ponte |
|---|---|---|---|
| Mirante (deque de madeira) | (−150, −330), 81 m de altitude | primeiro plano | fundo, no alto do morro |
| Campo da encosta, trilha | (−170, −180) | primeiro plano | intermediário |
| Ravina e cachoeira (queda de ~30 m) | (90, −190) | escondida pela borda da ravina | intermediário |
| Ponte de concreto (60 m) | (90, 32) | intermediário (~430 m) | primeiro plano |
| Rio Claro, de oeste para leste | y ≈ 0 a 45 | intermediário | primeiro plano |
| Cidade: 120 casas, matriz e largo | (180, 250) | intermediário | intermediário |
| Milharal na várzea | (−560 a −140, 90 a 330) | intermediário | à esquerda, quase fora da vista |
| Pasto com gado nelore, sede de fazenda | (170 a 760, −30 a −230) | intermediário | intermediário |
| Pinus em fileiras (2.200 árvores) | (−820 a −420, 470 a 760) | intermediário | fundo |
| Morros com mata | y de 430 a 980 | intermediário e fundo | fundo |
| Serra com pães de açúcar (até ~900 m) | y de 1.000 a 2.300 | fundo | fundo |

Limites de distância dos planos: no mirante, 120 m e 1.100 m; na ponte, 45 m e 300 m. Os limites são
proporcionais à profundidade de cada vista (do mirante se vê a 3 km; da ponte, o vale fecha em ~600 m).

## 6. Direção de arte, luz, materiais e câmera

- Estilo: realista simplificado (formas facetadas, cores naturais, sem contorno), o mesmo das cenas 3D do site.
  Não é fotorrealismo: com 6 MB e meta de 30 FPS no celular, árvores fotográficas não cabem. A qualidade vem do
  relevo, da luz e da névoa.
- Luz: sol das 9 h no inverno, vindo de lés-nordeste, com sombras (mapa de 4096 px no computador, 2048 no
  celular, acompanhando a região olhada). Céu físico (Preetham, `Sky.js`), luz de céu e chão, exposição ACES.
- Atmosfera: névoa exponencial azulada, que separa naturalmente primeiro plano, intermediário e fundo (perspectiva
  atmosférica). É também uma pista visual dos planos.
- Materiais: cor por vértice (relevo pintado por zona: capim, pasto, campo, rocha, areia de margem, leito), com
  variação de tom no shader em várias escalas para o chão e as copas não parecerem lisos. Água com reflexo do céu,
  brilho do sol e ondulação que desce o rio. Cachoeira com fios de água animados e espuma no poço.
- Arquitetura: casario do interior com paredes caiadas em cores claras, janelas com moldura colorida, telhado de
  quatro águas em telha cerâmica; matriz de duas torres no alto do largo, com cantaria e coruchéus.
- Vegetação: dossel contínuo da mata (copas em relevo, com ipê-amarelo e quaresmeira floridos esparsos), árvores
  de copa e embaúbas na borda da mata e na beira do rio, palmeiras, pinus em fileiras, campo com arbustos.
- Câmera: primeira pessoa, olho a 1,6 m. Arrastar gira a vista (guinada livre, inclinação limitada a ±25°); não
  há andar livre. Troca de ponto por botão, com viagem curta. Pinça aproxima até 2× (campo de visão), para ver a
  cidade e as pessoas.
- Destaques: natural em verde (#3ddc84), cultural em laranja (#ff9f1c), com pulso lento; planos em laranja, verde
  e azul, com linha branca na fronteira. Etiquetas brancas com texto escuro (contraste fixo nos dois temas).

## 7. Inventário de modelos 3D

| Modelo | Origem | Licença | Triângulos | Uso |
|---|---|---|---|---|
| Relevo (61 mil vértices, malha densa no núcleo) | feito no Blender por script (`paisagem.py`) | do lab | 121 mil | chão, rochas, margens |
| Dossel da mata (três malhas) | feito no Blender (`paisagem_objetos.py`) | do lab | 143 mil | mata nos morros e na serra |
| Rio, córrego, cachoeira | feitos no Blender | do lab | 1,6 mil | água (material no three.js) |
| Vias (estrada asfaltada, ruas calçadas, estradas de terra, trilha) | feitas no Blender | do lab | 3 mil | |
| Casario (120 casas, sede de fazenda, galpão) | feito no Blender | do lab | 4,5 mil | |
| Igreja matriz e largo | feita no Blender | do lab | 330 | |
| Ponte de concreto com guarda-corpo vazado | feita no Blender | do lab | ~400 | |
| Mirante (deque, tábuas, guarda-corpo, banco) | feito no Blender | do lab | ~400 | |
| Milharal (fileiras em relevo) | feito no Blender | do lab | 21 mil | |
| Árvores de copa (3 tipos) e embaúba | feitas no Blender | do lab | 330 a 570 cada | 690 instâncias |
| Pinus | feito no Blender | do lab | 31 | 2.200 instâncias |
| Gado nelore, carro, caminhonete, ônibus, urubu | feitos no Blender | do lab | 14 a 120 | 37 instâncias |
| Pessoas (2 tipos, proporção real) | feitas no Blender | do lab | 120 a 140 | 9 instâncias, longe da câmera |
| CommonTree_1, CommonTree_3 | Quaternius Stylized Nature MegaKit (Standard) | CC0 | 3,5 mil a 6,3 mil | 4 árvores no primeiro plano do mirante |
| Bush_Common_Flowers, Grass_Common_Tall, Rock_Medium_1 | Quaternius Stylized Nature MegaKit | CC0 | 330 a 1,4 mil | campo da encosta |
| PalmTree_3 | Quaternius Nature Crops Pack | CC0 | 1,2 mil | 53 palmeiras |

Testados e descartados: árvores Quaternius simplificadas a 10% (perdem os cartões de folha) e os personagens do
Ultimate Animated Character Pack (cabeça grande, pose em T: o mesmo problema de proporção da ilha).

Peso atual: `modelos/paisagem.glb` com 1,17 MB (geometria comprimida com Draco, texturas em WebP de 256 px) e
`dados/instancias.json` com ~180 KB. Sobram mais de 4 MB para os sons.

Fontes no Blender: `blender/scripts/paisagem.py` (relevo e zonas), `paisagem_objetos.py` (objetos e posições),
`paisagem_montar.py` (monta a cena "Paisagem" e exporta). A cena é montada numa cena própria do arquivo aberto,
sem tocar nas outras.

## 8. Som

Oito gravações do BigSoundBank (CC0, sem cadastro), cortadas no Blender com entrada e saída suaves e salvas em
MP3 de 64 kbps em `sons/` (1,7 MB no total): rio, cachoeira, mata, vento, sino, caminhão, vaca e galo. O ambiente
toca em laço baixo e muda com o ponto (no mirante, vento e mata; na ponte, rio e cachoeira); o som de cada fonte
toca por cima quando o aluno a escolhe. O botão "Som" fica no canto de cima, à direita, e lembra a escolha.
Créditos na seção final.

## 9. Desempenho no celular

O orçamento hoje está acima da meta. O que a cena tem agora e o que precisa mudar na construção:

| Parte | Agora | Meta no celular | Como |
|---|---|---|---|
| Relevo | 121 mil triângulos | 60 mil | malha de 14 m no núcleo e 60 m fora |
| Dossel | 143 mil | 70 mil | grade de 14 m; borda e serra em 30 m |
| Instâncias | ~530 mil | 150 mil | palmeira e arbusto feitos à mão (~150 triângulos); árvores além de 1,2 km saem (o dossel cobre); recorte por blocos fora da vista |
| Total | ~820 mil | ≤ 350 mil | |

Também: DPR até 1,5, sombra de 2048 px que só é recalculada quando a câmera muda de ponto, render parado com a
aba oculta e quando nada se move por 2 s, materiais Lambert (sem PBR), um material por grupo de objetos.
Meta: 30 FPS num celular intermediário; medir num aparelho real antes de entregar.

No celular em pé, a vista do mirante fica estreita: na construção, o campo de visão sobe para 70° em retrato, as
etiquetas encurtam e a barra de planos usa só "Perto · Meio · Longe".

## 10. Decisões para o professor

1. Aprovar o vale (mirante → ponte) e os seis quadros.
2. O pinus como distrator principal (silvicultura) está bom, ou prefere o pasto? O pasto é mais comum na vivência
   dos alunos, mas de longe não se distingue de campo nativo.
3. Sons ambientes: autorizar a busca e o download de gravações CC0 (água, vento, pássaros, sino, motor), com
   crédito no LEIA-ME.
4. Terceiro ponto de observação (largo da matriz) entra ou fica só mirante e ponte?
5. Conferir no caderno 6.1 o código da habilidade (EF06GE01, talvez também EF06GE02) e o texto da definição de
   paisagem, para a frase final usar as mesmas palavras.

## 11. Quadros-chave

Renderizados no three.js (o mesmo motor da experiência) a 1280 × 720, em `quadros/`. Página que os gera:
`quadros.html?quadro=1..6&etapa=paisagem|paisagem-m`, servidor `lab3d` (porta 8766).

1. Visão inicial do mirante, com as ondas de som sobre as fontes.
2. Naturais destacados: rio, serra, morro e mata.
3. Culturais destacados: igreja, casas, ponte, estrada, milharal e pinus.
4. Os três planos vistos do mirante, com as linhas de fronteira.
5. Da ponte: a cachoeira aparece e o mirante vai para o fundo.
6. Comparação: a mesma ponte é plano intermediário do mirante e primeiro plano na ponte.

## Créditos

- Quaternius, Stylized Nature MegaKit (Standard) e Nature Crops Pack, CC0 1.0 (quaternius.com, OpenGameArt).
- three.js 0.170 (MIT), local em `web/vendor/`; `Sky.js` (modelo de céu de Preetham) e decodificador Draco.
- Relevo, cidade, igreja, ponte, mirante, vegetação de copa, gado, veículos e pessoas: modelados no Blender pelo
  lab.
- Panorama (`panorama.html`): árvores, arbustos, capim, samambaia, pedra, texturas de chão, rocha, reboco e telha e o
  céu HDRI são da Poly Haven (polyhaven.com), CC0: island_tree_01, island_tree_02, tree_small_02,
  pachira_aquatica_01, shrub_01, shrub_02, shrub_04, grass_medium_01, fern_02, boulder_01, leafy_grass, sparse_grass,
  rock_face_03, forrest_ground_01, clay_roof_tiles, white_plaster_rough_01, rocky_trail e
  kloofendal_38d_partly_cloudy_puresky.
- Sons: BigSoundBank (bigsoundbank.com), CC0. Joseph Sardin: rio (n.º 1354), mata (100), vento (904), sino (830),
  caminhão (2999) e vaca (2383); gamin: cachoeira (219); Denis Chardonnet: galo (283).
