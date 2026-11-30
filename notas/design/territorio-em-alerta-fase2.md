# Território em Alerta · Fase 2: direção visual

Fase 2 de 30/11/2026, depois da aprovação do conteúdo da Fase 1 (`territorio-em-alerta.md`). Traz a identidade visual, as
referências de composição, a estrutura das telas, as listas de imagens (fotos reais e Midjourney), os prompts prontos e a
lista de sons. Nada foi gerado: o professor aprova esta lista antes de qualquer imagem sair.

## 1. Identidade visual: a mesa de campo da Central (revisada com a carta C1)

O professor gerou a carta C1 (`notas/quadros/mj-c1-teste.jpg`) e pediu para ver a identidade, não só lê-la. A paleta e
as letras abaixo saem dessa imagem e estão montadas em seis telas na página publicada
(https://claude.ai/artifact/8NqVUEdM9aZ9WvPBGW1d7F, privada). A versão anterior, com fundo grafite azulado e verde frio,
foi trocada: combinava pouco com a imagem.

Ideia: o estudante trabalha numa mesa de investigação. Sobre um fundo marrom escuro ficam documentos de papel areia,
fotografias, fichas de hipótese e cartas. A interface quase some; quem aparece é a evidência.

**Paleta** (cores fixas; o texto de cada fundo tem cor fixa):

| Uso | Cor | Texto sobre ela | Contraste |
|---|---|---|---|
| Mesa (fundo) | marrom escuro `#1F1710` | papel `#E7DCCB` | 13,0 |
| Papel (fichas, documentos) | areia `#E7DCCB` | tinta `#231B12` | 12,5 |
| Terra (trabalho humano, alerta) | terra vermelha `#B4512C` | só como preenchimento, sem texto | n/a |
| Terra clara (botões, destaques) | `#E08A5E` | tinta `#231B12` | 7 |
| Mata (natural, recuperação) | verde `#55682F` | só como preenchimento | n/a |
| Mata clara (carimbo "sustentada") | `#9DB36A` | sobre a mesa | 7,6 |
| Bruma (linhas e apoio) | `#A9B3B0` | sobre a mesa | 8,2 |
| Rio (água) | azul `#6FA0B3` | sobre a mesa | a conferir |

**Tipografia** (fontes livres, em arquivo):
- Títulos e nomes de cartas: Fraunces.
- Texto corrido: Fira Sans (a mesma da vitrine do lab).
- Carimbos, números de registro e etiquetas dos documentos: IBM Plex Mono (licença OFL).
- Tamanho mínimo do texto corrido no celular: 17 px.

**Regras de interface** (resolvem o pedido de evitar excesso de caixas, bordas e cara de quiz):
- Nada de caixas com borda para as hipóteses. Cada hipótese é uma ficha de papel com sombra suave, sem contorno.
- No máximo 5 elementos de interface por tela, além da evidência.
- Espaço vazio é parte do desenho. Os textos ficam sobre áreas calmas das imagens ou sobre papel.
- Cada tela tem uma ação principal, num botão grande (altura mínima de 56 px), na metade de baixo.
- Botão de som sempre no canto superior direito. Painel da cadeia sempre no canto superior esquerdo.

**Movimento:** entradas por deslize e aproximação lenta da câmera (zoom de 3% a 6%), papel que cai com sombra, carimbo com
pequeno impacto, chuva em partículas leves. Duração das trocas: 250 a 400 ms. Com movimento reduzido ativado no aparelho,
ficam só as trocas de tela.

**Foto e ilustração:**
- Fotografias reais, sempre com a etiqueta "Foto: autor, lugar, ano" e a licença nos créditos.
- Ilustrações do Midjourney, sempre com a etiqueta "Ilustração". Nenhuma ilustração é apresentada como registro real.
- Texturas de papel, madeira e cortiça: fotografias CC0 (Poly Haven, ambientCG), não geradas por IA.

### Leitura da carta C1

**Funciona:** a composição (assunto no terço de baixo, neblina calma em cima para a interface), o tom adulto, o grão de
papel, o contraste da terra vermelha com o verde, e a cicatriz de erosão no meio, que conta a história. É a âncora de
estilo para as outras cartas.

**Ajustar numa segunda geração da C1** (não bloqueia o estilo):
1. As mudas parecem de café, com folha larga e brilhante, em fileiras de lavoura. A carta fala em recuperar a vegetação, e
   a muda precisa parecer de espécie nativa: pedir mudas de 30 a 40 cm, de espécies e alturas variadas, em coroas de
   palha, com estacas de bambu.
2. As mãos estão confusas: duas luvas apoiadas, sem muda entre elas. Pedir uma muda segura por uma mão, ou tirar as mãos.
3. O visual é um pouco de foto retocada. Para ficar mais perto de ilustração editorial, acrescentar "less cinematic,
   flatter shading, visible brush texture".
4. A parte de baixo da imagem está cheia (mãos e terra). O nome da carta fica sobre um degradê escuro, como na página.

### Rodada de estilo 2: áreas que se leem (30/11/2026)

O professor olhou a C1 e não reconheceu uma encosta. A leitura dele está certa: a cena é um close do chão, sem topo, sem
base e sem rio, então o declive vira "terreno com montanhas ao fundo". Para ler uma encosta é preciso ver o perfil: onde
ela começa, onde inclina e onde acaba. O estilo pode seguir como está (tom adulto, grão de papel, terra vermelha), mas as
imagens passam a ser mais didáticas quanto às áreas.

**As seis áreas do jogo** (as mesmas palavras em todas as imagens e telas):

| Área | O que é | Onde aparece na imagem |
|---|---|---|
| Topo | Parte alta do morro, com mata | Canto superior esquerdo |
| Encosta | Terreno inclinado, com lavoura e trechos sem vegetação | No meio, à esquerda |
| Margem | Faixa ao lado do rio (onde fica a mata ciliar) | Entre a encosta e o rio |
| Rio | O leito, que corre da nascente para a foz | Do canto superior esquerdo ao inferior direito |
| Vila ou cidade | Parte baixa e plana, rio abaixo | Canto inferior direito |
| Lavoura | Área cultivada, geralmente na encosta | Sobre a encosta |

O rio sempre corre do alto à esquerda para o baixo à direita. Assim o aluno vê na própria imagem o que é montante (rio
acima, no alto) e jusante (rio abaixo, embaixo).

**Como a interface ensina as áreas:** na primeira vez que uma cena aparece, as seis áreas se acendem uma a uma, cada uma com
o nome em Fraunces e uma frase curta ("Encosta: terreno inclinado por onde a água desce"). Depois disso, o toque numa área
destaca a faixa e repete o nome. Os nomes são texto da interface, nunca parte da imagem.

**Três estilos para testar** (mesma cena e mesmo vale em cada um, para comparar):

*Base de estilo para os três:*
```
educational atlas illustration, gouache and ink on textured paper, muted earth palette of terracotta red soil, olive
green forest, sand haze and slate-blue water, soft overcast light, fine paper grain, flat clear shapes, readable at small
size, uncluttered, not cinematic, no text, no letters, no numbers, no logos
```

**Estilo A · Bloco-diagrama** (o mais didático; recomendado)
```
[base de estilo], isometric block diagram of a river valley in Brazil seen from above at 45 degrees, clearly separated
areas: forested hilltop at the upper left, a steep red slope with crop rows and bare patches in the middle left, a narrow
strip of riverbank, a shallow muddy river flowing from the upper left to the lower right, a small town on flat land at
the lower right, cutaway side of the terrain showing soil layers --ar 3:2 --style raw --stylize 150 --no text, lettering, captions, border, frame
```

**Estilo B · Vista panorâmica oblíqua** (mais bonito, menos técnico)
```
[base de estilo], oblique bird's-eye painted panorama of a river valley in Brazil, a forested hilltop in the upper left,
a steep red slope with crop rows and bare patches below it, a shallow muddy river flowing from the upper left to the
lower right, a small town on flat land at the lower right, distinct bands for hilltop, slope, riverbank, river and town
--ar 3:2 --style raw --stylize 150 --no text, lettering, captions, border, frame
```

**Estilo C · Perfil em corte lateral** (o mais direto para erosão)
```
[base de estilo], side cross-section profile of a hillside: forested hilltop at the left, a steep slope in the middle
with bare red soil and crop rows, a flat floodplain and a shallow muddy river at the right, a small town on the far
right, soil layers visible beneath the surface, sky above --ar 16:9 --style raw --stylize 150 --no text, lettering, captions, border, frame
```

**Resultado da rodada (30/11/2026).** O professor gostou do estilo e mandou quatro imagens. A escolhida é a **primeira** (`notas/quadros/mj-vale-escolhido.jpg`). Motivos, comparando com as outras três:
- Cores mais naturais: terra vermelha sem tom de tinta, mata em verde-oliva, rio cor de areia (barrento).
- Traz as seis áreas: mata no topo, encosta com fileiras de lavoura e trechos sem vegetação, faixa de vegetação e bancos de sedimento na margem, rio, e a vila ao fundo à direita.
- A segunda tem faixa branca irreal na beira e a vila é uma mancha cinza. A terceira mostra lavoura, mas o rio sai azul-esverdeado, não barrento. A quarta é a mais didática para ver a encosta, mas o paredão é quase vertical e não tem lavoura.
- Limite da escolha: foi feita pelo aspecto, não por conferência geológica. O vermelho vem de solos comuns no Sudeste, e uma encosta tão exposta é exagerada.

Ajustes para a imagem final (mestra): rio mais estreito e raso, com bancos de areia visíveis; vila maior e mais perto, rio abaixo; faixa de mata ciliar bem marcada; regra de direção trocada para "rio acima ao fundo, rio abaixo perto de quem olha".

**Como isso muda as cartas.** Em vez de cartas soltas, cada carta é o mesmo vale em bloco-diagrama, na vertical (2:3), com a
área da intervenção em destaque: replantio na encosta, mata ciliar na margem, dragagem no rio, expansão agrícola na
encosta, urbanização na margem, conservação no topo. O estudante reconhece o mesmo lugar em todas as cartas e vê onde
cada intervenção age. As cenas de antes e depois seguem o mesmo método.

## 2. Referências de composição

Referências para o desenho das telas, só pelo modo de organizar (não se copia arte):
- **Painéis de investigação:** fotos e documentos presos num quadro, com o foco numa peça de cada vez.
- **Atlas geográficos:** margens largas, legenda discreta, cores de terra e água sobre papel claro.
- **Relatórios ambientais:** página com imagem grande, três linhas de texto e uma linha de dado.
- **Fotografia documental:** foto em tela cheia com uma faixa de legenda, sem moldura.
- **Cartas editoriais ilustradas:** ilustração vertical em tom contido, com o nome em tipografia sóbria embaixo.
- **Jogos de documentos e deduções** como *Papers, Please* e *Return of the Obra Dinn*: a evidência ocupa a tela e a
  interface é feita de papéis.

## 3. Estrutura das telas

Tamanho de referência: celular em pé, 390 × 844. Em celular deitado e em computador, a evidência fica à esquerda e as
fichas à direita.

**A · Abertura**
```
 [som]
 
        [foto do rio com chuva, tela cheia]
 
   TERRITÓRIO EM ALERTA
   "Em Vila Salgueiro, o rio está mais
    raso e barrento. Vamos investigar."
 
        [ Aceitar o caso ]
```

**B · Evidência e hipóteses** (Etapas 1, 2 e 5)
```
 [cadeia ●○○○○]                    [som]
 
   [evidência: foto ou documento]
   
   "Enunciado em até 3 linhas"
 
   ficha A   ficha B
   ficha C   ficha D
```

**C · Teste da hipótese** (cena de 3 a 4 s)
```
 [cadeia ●●○○○]                    [som]
 
   [cena animada, tela cheia:
    chuva, terra escorrendo, rio]
 
   "Testando a hipótese..."
```

**D · Resultado**
```
 [cadeia ●●○○○]                    [som]
 
   [cena final parada]
          [ carimbo: SUSTENTADA ]
   "Explicação em até 2 frases."
 
        [ Continuar ]
```

**E · Painel da cadeia** (toque no canto abre o painel inteiro)
```
 solo exposto → erosão → sedimentos
              → assoreamento → enchente
 (elos ainda escondidos aparecem como "?")
```

**F · Mesa de planejamento** (Etapa 3)
```
 [cadeia ●●●●●]                    [som]
 
   "Escolha 3 intervenções."
   [ espaço 1 ] [ espaço 2 ] [ espaço 3 ]
 
   leque de cartas (6), deslizável
        [ Entregar o plano ]
```

**G · Carta levantada**
```
   [ilustração da carta, grande, animada]
   NOME DA CARTA
   Descrição em uma linha.
   Consequência esperada em duas linhas.
   [ Colocar no plano ]   [ Voltar ]
```

**H · Relatório do plano** (uma página por carta, mais o veredito)
```
   [antes ◄──┃──► depois]  (desliza o dedo)
   O que muda: ...
   O limite: ...
   O prazo: ...
   [ Próxima página ]
```

**I · Tela final**
```
   Pontuação 980 / 1200
   barras por etapa: 1 · 2 · 3 · 4 · 5
   Principal conceito aprendido: ...
   Conceito a reforçar: ...
   Síntese do caso (4 linhas)
```

## 4. Lista de imagens

### 4.1 Fotografias reais

Todas vêm do Wikimedia Commons ou do Banco de Imagens da Agência Brasil (CC BY 3.0 BR). **As licenças ainda não foram
conferidas:** o endereço do Commons não abre da sessão de design (a rede bloqueia). Conferir autor, licença e resolução,
página por página, é tarefa da sessão do PC, com o Chrome do professor. Preferir licença CC BY ou domínio público; CC BY-SA
exige o mesmo tipo de licença para versões adaptadas e vale mais cautela.

| Id | Uso | O que mostra | Candidatos | Observação |
|---|---|---|---|---|
| F1 | Abertura e 1.2 | Rio barrento e raso | nenhum bom | Procurar. Plano B: ilustração |
| F2 | 1.1 | Encosta com lavoura e trechos sem vegetação ao lado de um rio | nenhum bom | A busca não achou. Plano B: ilustração (S0) |
| F3 | 2.1 | Solo exposto com sulcos de erosão | Voçoroca em Avaré (SP), arquivos REFON 1 e REFON 3, de José Reynaldo da Fonseca; Solo com erosão causada pela chuva (BA) | Conferir licença. A voçoroca é grande e pode passar a ideia de sulco em encosta pequena |
| F4 | 2.4 | Leito do rio com sedimento acumulado | "Leito do rio" (Itapicuru, BA) | Parece leito seco, não assoreado. Procurar |
| F5 | 2.3 | Visão do ribeirão com lavoura acima e cidade abaixo | nenhum | Substituída por ilustração (T7) |
| F6 | 5 | Rua alagada numa cidade | Rua alagada em Paraty (RJ, CC BY-SA 4.0 pelos metadados); Blumenau 2008; Rio do Sul 2023; Porto Alegre 2024 e 2025 | Escolher uma, com crédito "foto ilustrativa". O caso é fictício |
| F7 | 5 | Cidade pavimentada ao lado de lavouras | nenhum | Procurar. Plano B: ilustração (B-Pedra) |
| F8 | Cartas 1 e 2, relatório | Mata ciliar, floresta | "Mata Ciliar" (Ilhabela, SP); "Mata Ciliar" (panoramio, 2012); "Floresta da Mata Atlântica" | Conferir licença |
| F9 | 1.1 e 2.1 | Morro desmatado | "Hillside deforestation in Rio de Janeiro"; "Mato Grosso deforestation" (Pedro Biondi, 2007) | O primeiro é desmatamento para argila, não lavoura. Usar só se o texto não afirmar lavoura |

Se uma foto não for achada em fonte confiável com licença livre, a imagem muda para ilustração do Midjourney, com a
etiqueta "Ilustração". O jogo nunca usa ilustração no lugar de fotografia de um lugar real.

### 4.2 Ilustrações do Midjourney

**Cartas** (vertical, 2:3) e laços animados:

| Id | Carta | Animação (laço de 3 a 4 s) |
|---|---|---|
| C1 | Replantio das encostas | Brisa nas mudas, névoa lenta |
| C2 | Recuperação da mata ciliar | Folhas e água correndo devagar |
| C3 | Dragagem do rio | Água turva e vapor da máquina |
| C4 | Expansão agrícola sobre encostas | Poeira e movimento leve da máquina |
| C5 | Urbanização das margens | Água subindo e baixando junto à parede |
| C6 | Conservação da vegetação existente | Luz entre as copas, névoa |
| C7 | Parques e áreas permeáveis (Etapa 5) | Chuva entrando na grama |
| C8 | Canalização e concreto (Etapa 5) | Água rápida no canal |
| V1 | Verso das cartas | Sem animação |

**Cenas** (horizontal, 16:9):

| Id | Uso | O que mostra |
|---|---|---|
| S0 | 1.1 e abertura, se faltar foto | Vale com encosta, lavoura e rio, de longe |
| B0 | Relatório (antes) | Vila Salgueiro hoje: encosta, lavoura, rio raso, vila |
| B1 a B6 | Relatório (depois), uma por carta | Mesmo ângulo de B0, com a mudança da carta |
| B-Pedra | Etapa 5 | Pedra Alta: cidade pavimentada, lavouras acima, rio |
| T1 | Teste 1.2 e 2.1 | Encosta sem vegetação sob chuva |
| T2 | Teste 1.2 e 2.2 | Encosta com vegetação sob a mesma chuva |
| T3 | Teste 2.4 | Corte lateral do rio com leito assoreado |
| T4 | Teste 2.4 (contraste) | Corte lateral do rio com leito fundo |
| T5 | Teste 5.1 | Corte da cidade com asfalto, bueiro e rio |
| T6 | Teste 5.2 | Rio de concreto atravessando um bairro |
| T7 | 2.3 | Esquema: nascente em cima, lavoura no meio, cidade embaixo |

### 4.3 Texturas e ícones

- Papel, madeira escura e cortiça: texturas CC0 do Poly Haven ou ambientCG (fotos reais).
- Ícones simples (som, voltar, fechar, cadeia): Lucide (licença ISC), em SVG.
- Carimbos "SUSTENTADA" e "NÃO SUSTENTADA": feitos com tipografia e efeito de textura na interface, sem imagem.

## 5. Guia de estilo e prompts do Midjourney

Os prompts são em inglês porque o Midjourney responde melhor. Os parâmetros (`--style raw`, `--stylize`, `--sref`,
`--seed`, `--ar`, `--no`) existem nas versões recentes, e a escrita exata pode mudar: conferir na tela do Midjourney.

### Como travar o estilo

1. Gerar só **C1** com 4 variações e o professor escolhe a melhor.
2. Usar a imagem escolhida como referência de estilo (`--sref`) em todas as outras. Anotar o `--seed`.
3. Gerar as outras cartas, depois as cenas. Revisar o conjunto: cor, traço, luz e grão devem parecer da mesma mão.
4. Animar só depois de o conjunto estar aprovado.

### Prompt-base (colar no início de todos)

```
editorial illustration for an environmental atlas, gouache and ink on textured paper, muted earthy palette of ochre,
moss green, slate blue and warm gray, soft overcast daylight, fine paper grain, documentary realism, clear and
readable composition, generous calm space for interface elements, no text, no letters, no numbers, no logos
```

Parâmetros das cartas: `--ar 2:3 --style raw --stylize 200 --no text, lettering, captions, border, frame`
Parâmetros das cenas: `--ar 16:9 --style raw --stylize 200 --no text, lettering, captions, border, frame`

### Cartas

**C1 · Replantio das encostas**
```
[prompt-base], a steep reddish hillside in Brazil being replanted, rows of young native tree seedlings planted along
the contour lines, gloved hands pressing a seedling into the soil in the foreground, erosion gullies in the middle
ground softened by new green, misty Atlantic Forest ridge in the background, main subject in the lower two thirds,
calm sky in the upper third
```
**C2 · Recuperação da mata ciliar**
```
[prompt-base], a river bank restored with dense native riparian forest, tree roots holding a muddy bank in place, a
slow brownish river curving through the middle, young trees on the near bank, light mist, main subject in the lower
two thirds, calm sky in the upper third
```
**C3 · Dragagem do rio**
```
[prompt-base], a small dredging barge with an excavator arm lifting wet sediment from a shallow brown river, pale
sandbars exposed in the channel, a few houses on the far bank, main subject in the lower two thirds, calm sky in the
upper third
```
**C4 · Expansão agrícola sobre encostas**
```
[prompt-base], a bulldozer clearing the last patch of forest on a steep hillside to open new crop fields, felled
trunks, bare red soil, thin rills starting to form, forest remnant on the ridge behind, main subject in the lower two
thirds, calm sky in the upper third
```
**C5 · Urbanização das margens**
```
[prompt-base], new houses and a paved street built right at the edge of a river, a concrete retaining wall, no
vegetation on the bank, the river level close to the doorsteps after rain, main subject in the lower two thirds,
calm sky in the upper third
```
**C6 · Conservação da vegetação existente**
```
[prompt-base], intact native forest covering a hillside above a small clear stream, a simple wooden fence along the
forest edge, soft light through the canopy, no people, main subject in the lower two thirds, calm sky in the upper
third
```
**C7 · Parques e áreas permeáveis**
```
[prompt-base], a linear city park of permeable green areas along a drainage channel, grass and trees, rain soaking
into the soil, apartment buildings around, main subject in the lower two thirds, calm sky in the upper third
```
**C8 · Canalização e concreto**
```
[prompt-base], a river channel lined with concrete running straight through a dense neighborhood, fast water in the
channel, no vegetation on the banks, main subject in the lower two thirds, calm sky in the upper third
```
**V1 · Verso das cartas**
```
topographic contour lines in ochre on a dark slate background, subtle symmetrical pattern, a small compass rose in the
center with no letters, fine paper grain, no text --ar 2:3 --style raw --stylize 100
```

### Cenas

**B0 · Vila Salgueiro hoje**
```
[prompt-base], wide view of a river valley in Brazil, a reddish hillside with a crop field and bare patches, a shallow
muddy river in the center, a small town at the lower right, forest remnants on the ridge, camera slightly above
the valley
```
**B1 a B6** (Editor do Midjourney, a partir de B0, mantendo o ângulo): B1 plantar mudas em fileiras nas áreas sem
vegetação; B2 faixa de mata nas margens do rio; B3 barcaça de dragagem no rio, com bancos de areia nas margens; B4 lavoura
avançando sobre a encosta sem vegetação, com sulcos; B5 casas e rua na margem do rio, sem vegetação; B6 manter a mata da
encosta intacta, com cerca de madeira.
**B-Pedra · Pedra Alta**
```
[prompt-base], a medium Brazilian city with paved streets and little green space beside a river, crop fields on the
hills behind it, a few rooftops, camera slightly above the city
```
**T1 · Encosta sem vegetação sob chuva**
```
[prompt-base], side cutaway of a bare reddish hillside under rain, brown streams running down the surface, clear
slope profile, rain falling from the upper left, a river at the base of the slope
```
**T2 · Encosta com vegetação sob chuva**
```
[prompt-base], side cutaway of a green vegetated hillside under rain, clear water seeping into the soil, clear slope
profile, rain falling from the upper left, a clear river at the base of the slope
```
**T3 · Rio com leito assoreado (corte)**
```
[prompt-base], side cutaway of a river channel with a thick layer of brown sediment at the bottom, the water level
high near the top of the banks, a small town on the bank
```
**T4 · Rio com leito fundo (corte)**
```
[prompt-base], side cutaway of a deep river channel with a clean bed, the water well below the top of the banks, the
same small town on the bank
```
**T5 · Cidade com asfalto (corte)**
```
[prompt-base], side cutaway of a city street with asphalt, storm drains and a river, rain flowing quickly along the
pavement toward the river, no vegetation
```
**T6 · Rio de concreto**
```
[prompt-base], aerial view of a straight concrete-lined river crossing a dense neighborhood, fast water, flooding
starting in the lower part of the neighborhood, camera above
```
**T7 · Esquema do ribeirão**
```
[prompt-base], isometric atlas-style schematic of a small river from a source in the hills at the top, passing a
crop field in the middle, to a town at the bottom, arrows along the flow, no labels
```

### Animação (animar de dentro do Midjourney)

Prompt de movimento para todas as cartas: *very slow camera push-in, subtle natural motion only (leaves swaying, light rain,
slow water), no new objects appear*. Pedir laço (início igual ao fim) e movimento baixo. Cada laço: 3 a 4 segundos,
largura de 480 px, com tamanho em torno de 250 KB em MP4 ou WebM.

## 6. Sons

Todos CC0. Quem escolhe os arquivos exatos e confere a licença de cada um é a sessão do PC. Formato final: AAC (`.m4a`),
que toca em todos os celulares.

| Uso | Procurar em | Termos |
|---|---|---|
| Toque, confirmar, voltar, clique dos elos | Kenney Interface Sounds (100 arquivos, CC0) e Kenney UI Audio (50, CC0) | click, switch, confirmation |
| Ficha batendo, carta caindo na mesa | Kenney Impact Sounds (CC0), Freesound com filtro CC0 | wood impact, card, paper slap |
| Carimbo | Freesound com filtro CC0 | rubber stamp, office stamp |
| Papel e página virando | Freesound com filtro CC0 | paper rustle, page turn |
| Chuva (leve e forte), em laço | Freesound com filtro CC0 | rain loop, heavy rain |
| Terra escorrendo, água corrente, gotas | Freesound com filtro CC0 | soil slide, stream, droplets |
| Bipe da sonda | Kenney Digital Audio ou Sci-fi Sounds (CC0) | beep, sonar |
| Alerta de rádio, sirene distante | Freesound com filtro CC0 | radio alert, distant siren |
| Música: base, pulso e tensão (três camadas de 60 a 90 s, em laço) | OpenGameArt com filtro CC0 | ambient mystery, investigation loop |
| Música: tema final conclusivo | OpenGameArt com filtro CC0 | calm resolution theme |

Não usar música de bancos que não sejam CC0 (por exemplo, trilhas CC BY exigem crédito em tela e mudam o peso da licença).

## 7. Orçamento de peso (meta: até 8 MB)

| Item | Estimativa |
|---|---|
| Fotos reais e ilustrações estáticas (WebP, até 1280 px) | 2,0 MB |
| Laços animados das 8 cartas | 2,0 MB |
| Sons e músicas | 2,5 MB |
| Código, fontes e ícones | 0,5 MB |
| **Total** | **7,0 MB** |

## 8. O que precisa acontecer agora

1. **Professor:** aprovar a identidade visual e as listas desta página.
2. **Professor ou quem usa o Midjourney:** gerar só a carta **C1** (4 variações) e escolher uma, para travar o estilo.
3. **Sessão do PC, com o Chrome do professor:** conferir autor, licença e resolução das fotos candidatas, baixar as que
   servirem e procurar as que faltam (F1, F2, F4, F7).
4. **Depois:** eu monto o protótipo da Etapa 1 e da Etapa 2 em HTML (Fase 3), com as imagens aprovadas e sons provisórios.
