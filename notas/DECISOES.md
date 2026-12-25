# Decisões do professor sobre os jogos

Formato: data · decisão · por quê.

- 28/11/2026 · Os jogos saem de dentro do caderno e viram uma **plataforma própria** ligada ao site, em
  `jogos.labdehumanas.com.br`. Cada encontro aponta para um jogo; no caderno, o lugar do jogo vira vídeo em motion
  graphics. · O aluno joga à parte, sozinho ou com o professor na aula.
- 28/11/2026 · Motor: **Godot 4** (antes, three.js). O peso deixou de ser restrição; a prioridade é a qualidade. Tem de
  rodar no navegador (celular e computador) e, depois, como aplicativo Android.
- 28/11/2026 · Primeiro modelo de jogo: **restaurar uma paisagem degradada**, com o funcionamento de *Terra Nil* como
  referência (nunca arte, nomes ou fases). "O vale contra a chuva" não foi aprovado.
- 28/11/2026 · Visual: chegar o mais perto possível de Terra Nil sem gastar dinheiro, com pacotes CC0 (Kenney,
  Quaternius, KayKit, texturas Poly Haven) e técnica (chão que se repinta, vegetação densa, vento, água, luz).
  Prova de visual em `projetos/prova-visual/`; quadros em `notas/quadros/`.
- 28/11/2026 · Repositório público `labdehumanas-jogos`, separado do site, publicado pelo GitHub Pages. O site só
  guarda os links. · O motor web do Godot (39,5 MB) passa do limite de 25 MB por arquivo da Cloudflare Pages e do
  anexo do claude.ai.
- 28/11/2026 · Pacotes baixados (CC0, versões gratuitas): Quaternius Stylized Nature MegaKit (Standard) e KayKit
  Forest Nature Pack (Free). Comparação na prova (`--pacote=kenney|quaternius|kaykit`, quadros `notas/quadros/c-*`):
  **Quaternius fica como padrão** (copas pintadas, árvores mortas em pé); KayKit ficou com cara de brinquedo. Do
  Quaternius, evitar TwistedTree, Clover_1 e Plant_7 (folhas roxas, azuis e vermelhas); a textura das folhas da
  TwistedTree é trocada pela verde no carregamento.
- 28/11/2026 · **O jogo conversa diretamente com a aula do segmento.** Cada jogo é modelado a partir do conteúdo do
  encontro: decisões e interações validadas pelo que a matéria cobra. "De nada adianta estar bonito e jogável se não
  conversa com a matéria." Página de design com mapa pedagógico obrigatório (`notas/MODELO-DESIGN.md`).
- 28/11/2026 · Peso: equilibrar qualidade e tamanho sem abrir mão do visual (Quaternius, animações, shaders). Medido
  no ar: o aluno baixa 42 MB (motor 10,2 MB comprimido, conteúdo 31,5 MB).
- 28/11/2026 · Peso otimizado sem perda visível (quadros `notas/quadros/o-*`): texturas em WebP (folhas, cascas e
  pedras 512 px; relevo fino das cascas 256 px; chão 1024 px) e exportação só do que o jogo usa. Conteúdo da prova:
  46,8 MB → 4,7 MB. Primeiro acesso: ~15 MB (motor 10,2 MB comprimido, guardado no aparelho para os próximos jogos).
- 28/11/2026 · Desempenho (o professor achou travado no iPhone 11/Safari e um pouco pesado no PC durante a
  restauração): crescimento das plantas passou para a placa de vídeo (dados por instância + uniforme global `agora`),
  conferência só dos ladrilhos do mapa que mudaram, pintura só da borda da clareira com ruído pré-calculado e no
  máximo 4 clareiras por vez. Script por quadro no PC: média 12 ms → 0,8 ms; pior quadro 293 ms → 12 ms. Modo leve
  automático no celular (ou `?leve`; `?alto` força o completo): menos capim, sem MSAA, 3D a 75%, sombras 2048, sem
  brilho, uma amostra por textura no chão. `?fps` mostra os quadros por segundo. Câmera segue o dedo com suavidade.
- 29/11/2026 · Design de "Restaurar o vale" aprovado pelo professor. **Fatia 1 construída** (`projetos/restaurar-vale/`,
  no ar em `/restaurar-vale/`): turnos de 1 ano (12 anos), "Chover", plantar com prévia e confirmação, estoque que
  cresce com a mata, água e sedimento numa grade 64 × 64 com 16 trechos de rio de montante para jusante, mapa de
  enxurrada (marrom com terra, azul limpa), frases do 6º ano e "Tentar de novo". Chuva forte no último ano.
  Calibração por partidas automáticas (`--chover=12 --estrategia=...`): lendo o mapa e começando rio acima vence
  (16/16 trechos limpos, 45% de mata); começando rio abaixo vence mais tarde e fica 5 anos com 6 trechos; ao acaso
  perde (12/16) mesmo com 52% de mata. Falta: cerca, barraginha, voçoroca, distratores, vila e enchente, produtora,
  introdução, EM, "?" nos termos, som, fantasma do turno errado, pergunta final.
- 29/11/2026 · Teste do visual de maquete das Entregas renderizado (`notas/quadros/m-maquete-*`), com prédios do
  Downtown City MegaKit (Quaternius, CC0) em gesso, madeira e papelão. Aguarda a decisão do professor.
- 29/11/2026 · Fatia 1 refeita depois da reclamação do professor ("listras", "só tem um botão de chover") e do pedido
  de simplificação (`notas/design/principios-de-clareza.md`): tela com 5 coisas (vale, frase, barra "Rio limpo",
  mudas, Chover); plantar com um toque, e o círculo no chão mostra a área protegida; sem "<" e ">", sem "Ler o
  terreno" e sem confirmação; "Tentar de novo" só depois de resultado ruim; a água aparece no chão só durante e logo
  depois da chuva, como filetes onde ela se junta (barrenta ocre e contínua, limpa azul e tracejada); sulcos de
  erosão ficam marcados; a lama desce o rio como uma onda, trecho a trecho; primeiros segundos guiados por um círculo
  pulsando na encosta ("Toque aqui para plantar") e pelo Chover piscando depois de 3 plantios; frases de até 12
  palavras. Recalibrado: alcance da muda 7 m, 4 mudas por ano + 3 × a fração coberta; rio acima vence (ano 10), rio
  abaixo fica 6 anos parado, ao acaso perde (8/16). Quadros em `notas/quadros/s-*`.
- 29/11/2026 · **Ciclo de jogo aprovado pelo professor** para "Restaurar o vale" ("Que jogo é esse que não segue um ciclo
  básico de recolhimento de recurso, emprego de recursos, progressão?"). A cada ano: (1) **recolher** sementes que
  aparecem sobre a mata já recuperada (tocar para colher; mais mata, mais sementes); (2) **empregar**: capim (1
  semente, cobre na hora, segura pouco) ou muda nativa (3 sementes, leva 2 anos, segura muito e passa a dar sementes);
  cerca na missão 2 e barraginha na missão 3; (3) **previsão de chuva** do ano (fraca, média, forte) anunciada antes;
  a terra que chega ao rio enche a barra de **assoreamento**, e acima do limite a **vila na saída do vale alaga** (3
  casas; perder as 3 encerra a partida); (4) resultado com frase curta e sementes de bônus por trecho limpo.
  Progressão: mais mata, mais sementes; mapa de 3 missões com até 3 estrelas (rio limpo, nenhuma casa alagada,
  sementes sobrando); cada missão destrava a seguinte e uma ferramenta. Telas: inicial (Jogar, Como jogar, Som), mapa
  das missões, pausa, fim de missão (estrelas, antes e depois, frase da aula).
- 29/11/2026 · **Pendente: letreiro com o nome do jogo** para a tela inicial (pedido do professor). Precisa ser
  tipografia (fonte livre, OFL) ou peça de arte de pacote CC0, nunca desenho por código nem imagem de IA. Até lá, a
  tela inicial usa o nome em texto com a fonte do site.
- 29/11/2026 · **Ciclo de jogo construído** em "Restaurar o vale": sementes douradas sobre a mata adulta (tocar para
  colher; as não colhidas se perdem na chuva), viveiro que manda 5 por ano, capim (1) e muda (3), previsão de chuva do
  ano (fraca, média, forte; 12 anos fixos: 0,8 1,0 0,8 1,2 0,9 1,0 1,3 0,9 1,2 1,0 1,3 1,6), barra "terra no fundo do
  rio" (assoreamento; o rio limpo esvazia o fundo aos poucos), vila de 3 casas que alaga quando assoreamento ×
  chuva ≥ 1, bônus de sementes por trecho limpo, três manchas de mata remanescente de onde vêm as primeiras sementes.
  Telas: inicial (nome em texto; letreiro pendente), como jogar, missões (1 jogável; 2 e 3 com cadeado), pausa
  (continuar, recomeçar, missões) e fim com 3 estrelas (rio limpo, nenhuma casa alagada, 5 sementes no fim) e a frase
  da aula. Progresso salvo no aparelho (`user://progresso.cfg`). Calibração: rio acima 16/16 e 3 casas; rio abaixo
  16/16 e 2 casas; ao acaso 9/16 e 1 casa; sem plantar, a vila alaga três vezes.
- 29/11/2026 · **Letreiro e interface com cara de jogo** (pedido do professor: "só uma caixa de texto mal escrita").
  Referências: logo e HUD de Terra Nil (capitulares pesadas direto sobre a cena, contadores compactos com ícone,
  barra de ferramentas embaixo com custo) e Dorfromantik (interface mínima, quase sem texto). O letreiro pendente
  fica resolvido pela tipografia: Bricolage Grotesque (OFL, a fonte do site), peso 800, em duas linhas
  "RESTAURAR / O VALE", com contorno escuro, sombra e degradê creme → laranja num shader (`shaders/letreiro.gdshader`),
  sem caixa, sobre o vale. Texto da interface em Fira Sans (OFL); ícones da Lucide (licença ISC) usados como fonte.
  Licenças em `projetos/restaurar-vale/assets/fontes/`. HUD: sementes e previsão no alto à esquerda, faixa da
  mensagem no alto, metas (rio, fundo do rio, casas) à direita, Capim e Muda embaixo com selo de custo, Chover
  azul à direita. Três arranjos: largo, celular deitado e celular em pé (largura lógica mínima de 400). A etiqueta
  "Toque aqui para plantar" passou a ser 2D (em 3D o tonemap apagava o contorno). Textos revisados com a skill
  `escrita-humana`. O pacote do jogo subiu de 4,7 para 5,9 MB por causa das fontes.
- 29/11/2026 · **Novo rumo: "Vale em obras"** (página `notas/design/vale-em-obras.md`). Depois do teste da versão 1
  ("pouco inteligível, nem desafiador nem divertido") e de uma consulta a outra IA (`notas/PROMPT-CONSULTA-DESIGN.md`),
  o aluno deixa de restaurar um vale que chegou estragado: ele trabalha a terra para alimentar a vila (2 dias de
  trabalho por ano, lavoura ou mata) e vê a terra da lavoura descer até o rio. A prévia mostra os cestos e o caminho
  da terra antes de confirmar. Aprovado pelo professor: missão 1 como descrita; download do Quaternius Nature Crops
  Pack (CC0) e de uma ponte de madeira CC0; meta inicial de 12 cestos em 3 anos, a calibrar; teste só com o professor.
  O Restaurar o vale fica no ar como está até o Vale em obras substituí-lo na vitrine.
- 29/11/2026 · **Vale em obras só com Quaternius** (pedido do professor: "não quero Kenney, troca tudo"). Lavoura:
  Nature Crops Pack (milho em 4 fases e espiga colhida). Casas da vila: LowPoly Buildings (House a House5).
  Pessoas: Ultimate Animated Character Pack (moradora Casual_Female, agricultor Cowboy_Male). Vegetação: Stylized
  Nature MegaKit, como antes. Todos CC0, baixados do OpenGameArt (conta quaternius). Sem ponte: a profundidade do
  rio aparece numa régua da interface presa ao rio perto da vila.
- 29/11/2026 · **Vale em obras, missão 1 construída e publicada** (`projetos/vale-em-obras`, no ar em
  `/vale-em-obras/`, primeiro na vitrine). Sete lugares: Pasto (milho, 2 cestos/ano, terreno plano numa baixada:
  a terra não chega ao rio), Encosta da serra e Morro (mata; milho 3, 2, 1), Margem do rio (mata ciliar; milho 3,
  mas fica na várzea e alaga na primeira chuva), Encosta sem mata e as duas beiras do rio no caminho da terra da
  serra e do morro (só plantar mata). Vale: mata no alto das encostas, pasto embaixo e na beira do rio. Calibração
  pelas partidas automáticas (`--plano=`): derrubar sem plantar mata alaga a vila no ano 3; mata na beira rio acima
  e na encosta sem mata no ano 2 dá 12 cestos com a vila seca; mata só na beira perto da vila, quando a terra vem
  da serra, alaga; a margem deixa faltar comida. A régua "Fundo do rio na vila" mostra a terra no fundo, a faixa
  laranja da próxima chuva e a linha vermelha em que o rio transborda. A terceira estrela (rio fundo) é difícil
  de propósito.
- 18/12/2026 · **Vale de paisagens no Luanti: atividades aprovadas** (página `notas/design/luanti-vale-atividades.md`,
  mundo em `luanti/`). Encontro 6.1 com 6.3; valem os termos do caderno. BNCC só EF06GE01 e EF06GE02, e nenhum
  outro código entra sem conferir o texto oficial. Aprovada a fatia 1: comandos do professor, trecho 1 (bandeiras
  verde e laranja, "o que predomina" no mirante e na vila) e trecho 5 (cheia grande vista da ponte). No mapa
  entram o pinheiral em fileiras (o distrator forte), uma margem sem mata ciliar num trecho diferente da placa da
  mata ciliar e uma clareira de frente para o mirante. A água barrenta será a água do Mineclonia tingida pelo motor,
  só rio abaixo da margem sem mata e da clareira, voltando a ficar clara quando o professor encerra a chuva. O
  painel mostra só números da turma, sem nome de aluno e sem registro, nem durante a aula: os alunos são menores e
  a aula é transmitida. O "antes e depois" fica para o 6.2, como `/epoca 1`, para não perder a surpresa.
- 18/12/2026 · **Ajustes da fatia 1 do Luanti** depois da primeira revisão. A pergunta "o que predomina" passa a
  ter três respostas (predominam elementos naturais; predominam elementos culturais, humanos; natureza e trabalho
  humano misturados quase por igual): na vila a certa é "culturais" e no mirante é a mistura, como na conclusão do
  caderno ("de perto, descubro que quase tudo nela mistura natureza e trabalho humano"). Placas só com o nome do
  lugar, e a pergunta vai para a frase da tela. Abrir outro trecho tira as bandeiras do anterior. Na cheia, frase
  própria para quem ficou seco na encosta (está no alto do terreno) e na vila (a vila foi feita no alto, longe das
  cheias). Os textos e o resumo do pacote do caderno ficam em `notas/caderno/`, nunca em `docs/`; a entrega
  continua em `luanti/LEIA-ME.md`. · Escolhas com 3 ou 4 opções e distrator forte, regra do pacote do caderno.
- 18/12/2026 · **Etapa B do Luanti sem data** (servidor no VPS e mod de personagens). Ela vem depois das
  atividades L1 a L5. Nada no VPS sem o ok do professor. (Texto revisto em 19/12/2026, quando as datas-alvo saíram.)
- 18/12/2026 · **Os quatro testes do pacote do caderno, no Luanti 5.18.1 com Mineclonia** (comandos em
  `luanti/mods/vale_paisagem/testes.lua`, fotos `notas/quadros/luanti/teste-*.png`).
  1. Sol ao norte ao meio-dia: `body_orbit_tilt` **positivo**. Com +30, às 12h o Sol aparece olhando para o
     norte e não aparece olhando para o sul; com −30 é o contrário. O valor continua valendo depois que o clima
     do Mineclonia redesenha o céu (conferido 30 s depois) e aparece também com sombras, luz volumétrica e bloom
     desligados, como num computador fraco. Proposta para o L6: 30°, perto da latitude do RS (cerca de 30° S).
  2. Minimapa: o Mineclonia não bloqueia. O modo superfície liga pelo mod (`set_minimap_modes` e
     `hud_set_flags`) sem item de mapa no inventário. O mapa redondo gira com o olhar; o quadrado fica fixo.
  3. Da ponte à capela: 65 blocos em linha reta e 107 a pé (52 pela estrada, 47 pela rua, 8 até a porta). O
     "Cem metros a pé" (L8) pode usar esse caminho como está.
  4. Névoa vista do mirante: com 500 m de alcance tudo aparece. Com 200 m, que é o padrão do Luanti no
     computador, a encosta oeste (plano de fundo, 258 m) some e a vila (150 m) fica apagada; com 100 m só a
     lavoura perto aparece. O servidor só consegue diminuir o alcance do aluno, nunca aumentar: para o roteiro do
     mirante, o cliente precisa de alcance de visão de 300 m ou mais, senão a turma vê o plano de fundo pela
     transmissão do professor. Falta conferir o padrão do Android num aparelho real.
- 18/12/2026 · **Roteiro do mirante (P-6.1-L1)**. `/parada 1`, `2`, `3` e `fim` levam a turma ao mirante e dão
  a luneta, que mede a distância do ponto em que o aluno clica e diz em que plano fica. Limites deste vale: primeiro plano
  até 60 m, segundo plano até 180 m, plano de fundo além disso, com 10 m de folga nas divisas (perto de uma divisa,
  vale qualquer dos dois planos). Na parada 3 a luneta aproxima a vista (botão direito): o pinheiral do fundo,
  visto de perto, mostra as fileiras plantadas, e a conclusão do caderno fecha o roteiro. O painel conta, por
  parada, quantos acertaram o plano e quantos clicaram em natural ou cultural.
- 18/12/2026 · **Linha do tempo do vale (P-6.2-L2) aprovada e construída** (página
  `notas/design/luanti-linha-do-tempo.md`). Quatro épocas com as datas da cena 3D do caderno (1890, 1925, 1975,
  hoje). A capela e a ponte velha aparecem em 1925 e ficam até hoje; em 1890 há só a trilha. Deslizamento na
  clareira em 1975. O vale se repete a cada 1000 m em X e cada época é uma cópia; o vale da aula (x = 0) não muda,
  e o deslizamento de 1975 não aparece nele, para não antecipar a `/chuva` do L3. O pacote da sessão do caderno
  (versão de 18/12) está em `notas/caderno/PACOTE-SESSAO-MODELOS.md`.
- 18/12/2026 · **Trecho 1 do Luanti a pé, com marcos.** O professor jogou o trecho 1 e pediu que o aluno ande pelo
  vale, sem mirar de longe do mirante. Onze torres de 14 m marcam os lugares (4 naturais e 7 culturais); o
  aluno vai até cada uma e finca a bandeira no chão em volta. As placas soltas desses lugares
  saíram do mapa, e o marco ENCOSTA foi para a encosta leste, porque a placa antiga ficava dentro da clareira.
  As frases da tela quebram sozinhas em linhas de até 56 letras.
- 19/12/2026 · **Linha do tempo do Luanti com lista e dicas.** A luneta continua. Cada época mostra na tela uma
  lista com uma caixa por coisa a achar (1 em 1890, 7 em 1925, 8 em 1975, 2 marcas de 1925 hoje), e um livro na
  barra abre e fecha as dicas do que falta. Os alunos podem voar (`/voo sim|nao`, começa liberado). A caixa da
  frase passa a ser medida na janela de cada aluno, porque vazava na janela de 1360 × 745 do professor.
  O roteiro do mirante continua no mirante, com lista por plano (decisão do mesmo dia, abaixo).
- 19/12/2026 · **Guia em todas as atividades do Luanti.** O professor notou que as atividades supunham que o
  aluno já soubesse o que fazer. Toda atividade passa a ter a janela "Como jogar" (o que fazer, exemplo, teclas,
  quando termina), a lista à direita e o livro de dicas; o roteiro do mirante ganhou lista por plano e fica no
  mirante. O professor ganhou o menu `/aula`. O guia de uma página está em `luanti/GUIA-DO-PROFESSOR.md`.
- 19/12/2026 · **Acesso dos alunos fora da aula pelo servidor no VPS** (etapa B, ainda sem data de montagem). O
  aluno entra pelo endereço do servidor e revisa sozinho as atividades (modo revisão). Os passos vão virar um
  tutorial escrito com prints e um vídeo para famílias e alunos: roteiro em `notas/design/luanti-acesso-alunos.md`.
- 19/12/2026 · **Menu `/aula` em cartões.** Um cartão por atividade, passos em fila (verde = aberto, amarelo =
  próximo), explicação em cada botão e a atividade aberta na coluna da turma.
- 19/12/2026 · **Páginas de design da L3 e da L5 propostas, sem código.** `notas/design/luanti-onde-fica-a-vila.md`
  (P-6.3-L3: casa, estrada e roça construídas a pé em cópia do vale de antes da vila, depois `/chuva_forte`) e
  `notas/design/luanti-investigue-o-alagamento.md` (P-E6-L5: sete paradas na cidade de hoje alagando, sem o nome
  dos princípios na tela). Esperam a aprovação do professor e as decisões da seção final de cada uma.
- 19/12/2026 · **Luanti sem datas-alvo.** O trabalho segue só a ordem das atividades: L3 e L5, depois L4, depois os
  complementos L6 a L8. A etapa B também fica sem data. As datas do calendário do pacote do caderno não valem
  mais (anotado em `notas/caderno/LEIA-ME.md`; o texto do pacote não muda).
- 19/12/2026 · **Decisões da L3 e da L5.** L3: cópia nova do vale de antes da vila; uma peça por aluno (casa,
  estrada e roça), sem votação; as quatro opções da pergunta final como propostas; sem os sete vídeos de
  consequência. L5: paradas a pé com o botão "Levar todos"; a foto da enchente de 2024 só entra com licença clara
  de reuso (domínio público ou Creative Commons) e crédito, senão a parada fica sem foto e a falta vai no LEIA-ME.
  Ordem: L3 curta (só a casa), L3 completa, capturas para aprovação, e só então a L5.
- 19/12/2026 · **L3 construída (curta e completa), esperando aprovação das capturas.** Comandos `/vila_nova`,
  `/vila_nova estrada`, `/vila_nova roca`, `/chuva_forte`, `/parar` e `/vila_nova fim`; cartão "Onde fica a vila?"
  no `/aula`. Estrada medida no mapa: beira do rio 171 m, meia encosta 178 m (7 m a mais) com 37 m de subida; a
  frase do aluno fala da subida. Cheia de 3 m em vez de 2 m. Quarto terreno, PLANO, só para a roça. Som da chuva do
  próprio Mineclonia. A L5 só começa depois da aprovação.
- 19/12/2026 · **Menu do aluno no Luanti ("Minhas atividades").** O professor pediu uma versão do `/aula` para o
  aluno e aceitou as quatro recomendações: abre por um item na barra; mostra as atividades que a turma já fez, a
  aberta e a próxima; o progresso fica só durante a aula (guardar por aluno se decide com a etapa B); a fatia 1
  entra depois da aprovação das capturas da L3 e antes da L5. Página de design em
  `notas/design/luanti-menu-aluno.md`, esperando aprovação.
- 19/12/2026 · **Capturas da L3 e página do menu do aluno aprovadas.** O professor aprovou as capturas `vale-50` a
  `vale-67` e a página `luanti-menu-aluno.md` e liberou a fatia 1 do menu.
- 19/12/2026 · **As aulas são particulares, não de turma.** O texto ao aluno diz "você" ("Você já fez esta
  atividade."), nunca "a turma" ou "os colegas". O mundo guarda as atividades já feitas daquele aluno;
  `/zerar_atividades` apaga a lista para começar com outro. Textos antigos para o professor (por exemplo, "números
  da turma" no `/painel`) se corrigem quando o arquivo for mexido.
- 19/12/2026 · **Menu do aluno, fatia 1 construída, esperando aprovação das capturas.** Mapa "Minhas atividades" na
  barra, janela de cartões no desenho do `/aula`, `/zerar_atividades` e `/teste_atividades`. Capturas `vale-70` a
  `vale-76` (computador e celular deitado).
- 19/12/2026 · **L3 passa a se chamar "Onde fundar a vila?"** (antes "Onde fica a vila?"). O aluno escolhe onde
  fundar a vila, então o título diz isso. Mudou no jogo (cartão do `/aula`, menu do aluno, "Como jogar", lista,
  avisos) e nas notas. O arquivo da página de design manteve o nome `luanti-onde-fica-a-vila.md`, para não quebrar
  os links, e o texto do pacote do caderno não muda (decisão de 19/12/2026).
- 19/12/2026 · **Uma cor por aula nos cartões** (`/aula` e menu do aluno): 6.1 azul, 6.2 amarelo, 6.3 laranja. O
  verde fica reservado para o que está aberto ou feito. Antes, cada atividade tinha a sua cor, a 6.1 era verde e as
  duas atividades da 6.3 tinham cores diferentes, sem regra que o aluno pudesse aprender.
- 19/12/2026 · **Menu do aluno aprovado; L5 construída, esperando aprovação das capturas.** "Investigue o
  alagamento" (`/alagamento`, só EM) roda numa cópia própria da cidade de hoje, em x = 6000, com um bairro novo de
  10 prédios na várzea, porque a cidade de hoje não tinha prédio onde a água entra primeiro. A marca da água foi da
  capela (no terraço, que não alaga) para o prédio da várzea mais perto da ponte nova. A foto de 2024 entrou (CC BY
  4.0, conferida no Commons) na pergunta da parada 5 e na parede. A chuva é do mod, porque a do Mineclonia vira neve
  nessa parte do mapa. O cartão da E6 tem cor própria (rosa), seguindo a regra de uma cor por aula. Capturas
  `vale-80` a `vale-94`; mudanças explicadas na seção 6 da página de design.
- 19/12/2026 · **No `/aula`, a coluna da direita se chama "Aula"** (antes "Turma"), porque as aulas são particulares.
- 19/12/2026 · **Premissas de toda atividade** (do professor, depois de ver a L5): 1) dialogar diretamente com o que
  foi visto na etapa expositiva do tópico, o que é inegociável; 2) aprofundar, exemplificar e visualizar o que está
  sendo trabalhado; 3) ser clara e inteligível, porque a melhor atividade nem sempre é a mais complexa ou com mais
  etapas. A L5 com sete paradas pedia teoria que a aula não dá e fica em revisão.
- 19/12/2026 · **Texto justificado nas janelas do Luanti** ("Como jogar" e cartões do menu do aluno). O Luanti não
  hifeniza; a quebra de linha é do próprio jogo.
- 19/12/2026 · **L5 refeita em quatro paradas, aprovada pelo professor.** Localização, distribuição, extensão e
  conexão, com o nome do princípio, a pergunta do Sete lentes e a definição da Cena 3 na tela. Saíram a analogia (e
  a foto de 2024), a diferenciação e a ordem. Seção 7 da página de design; capturas `vale-80` a `vale-89`.

- 19/12/2026 · **Revisão de L1 a L3 com as três premissas, aprovada ("Aprovo todas").** Bandeiras: 8 marcos baixos
  (base de pedra rente ao chão) no lugar de 11 torres, porque a torre era ela mesma uma construção; saíram PASTO,
  VILA e CRIAÇÃO, e as armadilhas (pinheiral, clareira) ficaram. Planos: sem limites fixos de 60 m e 180 m, que
  eram regra inventada; o aluno marca perto, meio e longe pela distância relativa, no mirante e num segundo ponto.
  Linha do tempo: 2 a 4 itens por época, em grupos, e "o que não muda" em 1890, 1925 e 1975. L3: a versão completa
  (estrada e roça) fica só para o EM. A cheia do rio saiu do `/aula` (o código fica). Capturas `vale-90` a
  `vale-97`.
- 19/12/2026 · **A segunda parada dos planos ficou na clareira, não na ponte.** A proposta aprovada dizia ponte,
  mas no teste a mata ciliar fecha a vista no fundo do vale (ponte e rua da vila): só se veem árvores a poucos
  metros. A clareira, na encosta oeste, é o outro ponto alto: dali o mirante fica no plano de fundo, a 190 m, e a
  mata da encosta oeste, que do mirante estava a 213 m, fica a 63 m. O professor aprovou a troca e a revisão
  ("Sim, pode ir adiante").
- 19/12/2026 · **L4 "O terreno vira bairro": página de design proposta** (`notas/design/luanti-o-terreno-vira-bairro.md`),
  com seis decisões na seção 7. Nada programado antes da aprovação.
- 19/12/2026 · **L4 "O terreno vira bairro" construída** (`luanti/mods/vale_paisagem/bairro.lua`), depois da
  aprovação da página e das seis decisões como recomendadas. Terreno ao norte da vila na cópia x = 7000, com 10
  lotes de 12 × 11 m (e não 8: no EM chegam a nove usos ao mesmo tempo). Mercado só num lote vizinho da praça.
  Esperando a aprovação das capturas `vale-110` a `vale-121`.
- 19/12/2026 · **L4 aprovada** ("Pode ir adiante"). **L6 "Ache o norte no vale": página de design proposta**
  (`notas/design/luanti-ache-o-norte.md`), com quatro decisões na seção 7. L7 e L8 sem página por enquanto: o texto
  do caderno da 6.8 ainda está por fazer e o da 6.9 vai ser reescrito, e a atividade precisa conversar com ele.
- 19/12/2026 · **L6 aprovada** com as quatro decisões (clareira, meio-dia também no 6º, rosa de blocos com L e O,
  sem bússola e sem minimapa). **L7 e L8: páginas provisórias** (`luanti-subir-sobre-o-vale.md`,
  `luanti-cem-metros-a-pe.md`), escritas antes do texto da 6.8 e da 6.9 a pedido do professor. O fundamento teórico
  ficou em `notas/caderno/fundamento-L7-L8.md`, para o professor levar à sessão do caderno.
- 19/12/2026 · **L6 "Ache o norte no vale" construída** (`luanti/mods/vale_paisagem/norte.lua`). A rosa ficou
  no gramado entre o marco CLAREIRA e a vila, não no alto (o marco fica no pé da encosta, junto dos cercados);
  manhã às 7h30 e céu sem nuvens para o Sol aparecer. O `/restaurar` passou a devolver a grama sem recalcular a cor
  (antes ficava uma mancha azulada). Capturas `vale-130` a `vale-141` esperando aprovação.
- 19/12/2026 · **L6 aprovada** com as capturas `vale-130` a `vale-141`. As páginas da L7 (Subir sobre o vale) e
  da L8 (Cem metros a pé) foram aprovadas com as decisões recomendadas: construir já, com as frases provisórias,
  capela como alvo, minimapa quadrado, palpite em quatro faixas, fio listrado a cada 10 m e voo desligado.
- 19/12/2026 · **L7 "Subir sobre o vale" e L8 "Cem metros a pé" construídas** (`subir.lua`, `cem.lua`). A capela
  do vale é um pavilhão de colunas e vitral, sem torre: as frases da L7 falam dele como é. O minimapa quadrado é
  configuração do aparelho (`minimap_shape_round = false`), não do servidor. O fio da L8 subiu para acima das
  copas da mata ciliar (a 4 m do chão ele sumia nelas), com mastros 3 m além das pontas. A janela `/aula` ganhou
  rolagem para os 9 cartões. Capturas `vale-150` a `vale-170` esperando aprovação.
- 19/12/2026 · **`/aula` em abas**, a pedido do professor (o texto dos cartões passava por baixo da coluna
  da direita): "6.1 a 6.3: a paisagem", "6.5 a 6.9: espaço, orientação e mapa" e "Só EM". A janela abre na aba da
  atividade aberta, marcada "(aberta)"; o que o aluno faz quebra em até duas linhas dentro do cartão. Capturas
  `vale-171` a `vale-173`.
- 19/12/2026 · **Temas no lugar dos números**, a pedido do professor: nenhum livro didático apresenta o conteúdo
  pelo número do encontro. Nas telas do Luanti (`/aula` e menu do aluno) cada cartão mostra o tema, como nos
  livros, antes do título; as abas são Paisagem, Espaço geográfico, Orientação e cartografia e EM. Os números
  (6.1, P-6.6-L6...) ficam só nos arquivos de planejamento. Capturas `vale-171` a `vale-175`.
- 19/12/2026 · **Nomenclatura em três camadas**, aprovada pelo professor: os alunos vêm de escolas e livros
  diferentes, e o código da BNCC é o que todo livro aprovado no PNLD indica. Eixo (aba do `/aula`): Paisagem,
  Espaço geográfico, Cartografia, EM. Conteúdo (termo de qualquer livro) antes do título da atividade. Código da
  habilidade só na tela do professor. Tabela em `guia.lua` (TEMA). A conferir: a vila com EF06GE01 (o pacote do
  caderno dizia EF06GE06 e 07), a orientação com EF06GE09 (o texto da habilidade fala de representação) e o EM,
  ainda sem habilidades ligadas. O calendário do pacote do caderno não vale: foi criado por uma sessão por conta
  própria; não usar datas dele.
- 20/12/2026 · **L7 e L8 aprovadas** com as capturas `vale-150` a `vale-170` (o E10 vai junto com a L8).
- 20/12/2026 · **Códigos da BNCC conferidos no documento oficial do MEC** (PDF da versão final, Geografia 6º ano
  p. 384-385; Ensino Médio, CHS p. 561), a pedido do professor. A orientação por pontos cardeais e a passagem da
  visão oblíqua à vertical não têm habilidade no 6º ano: a BNCC as põe nos anos iniciais, e o 6º ano as retoma.
  Ficou assim:
  - vila (relevo, rio e ocupação): EF06GE07 ("mudanças na interação humana com a natureza a partir do surgimento
    das cidades") e EF06GE04 (ciclo da água, escoamento, bacias no modelado), pela chuva e pela várzea;
  - bairro: EF06GE06 e EF06GE07, mantidos;
  - norte: EF04GE09 ("utilizar as direções cardeais na localização de componentes físicos e humanos") e EF06GE03
    (movimentos do planeta); o EF06GE09 saiu, porque fala de modelos tridimensionais e perfis;
  - subir: EF02GE09 (visão vertical e visão oblíqua) e EF03GE07 (legendas com símbolos);
  - cem metros: EF06GE08, mantido;
  - alagamento (EM): EM13CHS206 ("princípios de localização, distribuição, ordem, extensão, conexão [...]").
  O cartão do alagamento mostra o código embaixo do botão "Levar todos".
- 20/12/2026 · **Zoom de escalas (P-6.9-W5 e E10): página de design** em `notas/design/3d-zoom-de-escalas.md`, na
  frente `lab3d` (Blender, Krita e three.js), com folhas reais do IBGE em três escalas. Quatro decisões na seção 7,
  esperando o professor.
- 20/12/2026 · **L5 aprovada** com as capturas `vale-80` a `vale-89`. **Zoom de escalas aprovado** com as quatro
  recomendações: Porto Alegre; os dois pontos escolhidos na folha 1:50 000 de verdade; a folha sobre a mesa, com
  régua e alfinetes modelados no Blender; a cópia ampliada também no 6º ano, só com a pergunta.
- 20/12/2026 · **Zoom de escalas em Florianópolis**, escolha do professor: o IBGE não publica folha 1:50 000 nem
  1:250 000 de Porto Alegre (o RS foi mapeado pela DSG, do Exército). Folhas: Florianópolis 1:50 000 (1981),
  Florianópolis 1:250 000 e Curitiba 1:1 000 000 (2004). Medida: Ponte Hercílio Luz → Capela do Bom Jesus, 6,0 cm
  na 1:50 000 = 3 km; 1,2 cm na 1:250 000; 0,3 cm na 1:1 000 000. Distratores: 300 m, 30 km e 300 km. Saíram o
  destaque da estrada em amarelo (seria desenhar sobre o mapa) e o Krita (o recorte é feito por script). Versões
  6º ano e EM construídas em `lab3d/web/experiencias/mapa/`, ainda sem publicar.
- 20/12/2026 · **Faça chover (P-6.2-W1 e E4b): página de design** em `notas/design/3d-faca-chover.md`, na frente
  `lab3d`: encosta em corte com mata, terra nua e asfalto, potes de escoamento e infiltração como no simulador de
  chuva das aulas de solos, e a etapa de consertar a rua (asfaltar o barro e alargar o bueiro como erros
  tentadores). Fontes dos números conferidas: FISRWG 1998, figura 3.21 (cobertura natural, 10% de escoamento; 75
  a 100% impermeável, 55%), e a tabela de perdas por erosão de Bertoni e Lombardi Neto. Habilidade central
  EF06GE04. Cinco decisões na seção 7, esperando o professor.
- 20/12/2026 · **Faça chover aprovado** com as cinco recomendações: frente `lab3d`; potes da mata e do asfalto
  com as proporções do FISRWG e terra nua sem número (no EM, as duas medidas separadas, cada uma com a sua
  fonte); bueiro na etapa 4; previsão sem ponto na etapa 1; encosta genérica com córrego e rua.
- 20/12/2026 · **Faça chover construído**, depois do pedido de apresentação melhor ("está meio cru"). A encosta
  virou bloco-diagrama: rocha, laterita, solo de cima e o córrego em corte nas duas pontas, sob o céu nublado
  kloofendal_overcast_puresky. A mata é fechada: 17 árvores island_tree_01 e 02 da Poly Haven, renderizadas no
  Blender de três lados e montadas em planos cruzados, com samambaias (fern_02) e arbustos (shrub_04) como malha,
  chão forrest_ground_01 e raízes de bark_brown_02 saindo do corte. Seixos boulder_01 na linha d'água do córrego.
  A sombra dos cantos (oclusão ambiente do Cycles) vai gravada nos vértices. Saiu todo o Quaternius. As
  porcentagens dos potes no EM aparecem só na chuva comum, a que a figura do FISRWG descreve; nas chuvas fortes os
  potes ficam sem número, porque os valores do modelo não são medidos. Modelo de 3,9 MB. Quadros em
  `lab3d/web/experiencias/chuva/quadros`, ainda sem publicar.
- 20/12/2026 · **Zoom de escalas com os lugares marcados**, pedido do professor: o aluno de fora de Florianópolis
  não tem como achar a ponte e a capela pelo nome miúdo na folha, e a lógica da atividade é perceber a escala, não
  procurar lugar. Nos dois segmentos, a Ponte Hercílio Luz e a Capela do Bom Jesus aparecem com um anel pulsando na
  cor de cada alfinete e o nome ao lado; o aluno arrasta cada alfinete até a sua marca e segue para a régua. Os
  nomes saem na etapa da escala gráfica, quando os alfinetes já marcam os pontos.
- 21/12/2026 · **Zoom de escalas: mesa de cartógrafo e terreno debaixo da folha**, pedido do professor (o
  exercício de escala é o mais pedido nos atendimentos, e a mesa parecia uma superfície sem graça). A mesa ganhou
  luz quente de luminária com sombra, papel com margem, duas outras folhas por baixo e peças da Poly Haven (bússola
  aberta e luminária articulada); a página abre com a câmera baixa, do lado de quem senta à mesa, e desce até a vista
  de trabalho. Depois da escala gráfica, o botão "Ver o terreno" põe a imagem Sentinel-2 cloudless 2016 (EOX, CC BY
  4.0) sobre a folha, o relevo SRTM sobe com exagero vertical de 3 vezes e a câmera desce: os alfinetes viram
  marcadores altos na ponte e na capela, ligados pela reta de 3 km que acompanha o chão. O botão "Terreno" continua
  no alto da tela até a etapa de ampliar; nas folhas 1:250 000 e 1:1 000 000 o terreno mostra, em amarelo, o
  contorno da folha anterior dentro da atual. O exagero é o mesmo nas três folhas, e o texto ao aluno diz isso. Os
  recortes de relevo e imagem saem de `lab3d/blender/scripts/escala_terreno.py`. A ajuda de comandos de cada jogo
  agora segue os comandos dele: na mesa do mapa o arraste move a vista; no terreno, gira.
- 21/12/2026 · **O Sol no céu (P-6.6-W2 e E8): página de design** em `notas/design/3d-sol-no-ceu.md`, frente
  `lab3d`, na Orla do Guaíba, com a posição do Sol calculada para Porto Alegre. Cinco decisões na seção 7, esperando
  o professor. Nada programado.
- 21/12/2026 · **O Sol no céu aprovado e construído** (`lab3d/web/experiencias/sol/`, `?etapa=sol` e `?etapa=sol-m`).
  O professor trocou o menino de pacote pelo Hu, mascote do lab; o resto segue as recomendações (Orla do Guaíba,
  março, junho e dezembro, Porto Alegre e Manaus no EM, hora solar com a nota do relógio no EM). O Hu é o
  `hu-parado.glb` da Expedição sem GPS (exportado por `expedicao_hu.py` na cópia principal), com os braços abertos
  pelas articulações dos ombros no navegador; as expressões são as texturas da tela do rosto. O Sol sai do ângulo
  horário, da latitude e da declinação do dia (0°, +23,44° e −23,44°). O céu é o Sky do three.js, que também gera a
  luz ambiente e o reflexo do Guaíba. Em volta da ponta da estaca, um céu desenhado de 3,2 m de raio mostra o
  caminho do Sol, a marca do Sol e o raio que passa pela ponta da estaca até a ponta da sombra; assim o Sol e a
  sombra cabem na mesma vista. O horizonte (40 km, relevo SRTM e imagem Sentinel-2 cloudless 2016) sai de
  `lab3d/blender/scripts/sol_horizonte.py`. A proposta anterior do Sol no céu, no Vale
  (`lab3d/web/experiencias/sol-no-ceu/` na cópia principal), fica substituída.
- 21/12/2026 · **Faça chover: cores, janela e conceitos**, a pedido do professor. Os rótulos "escorreu" e
  "absorveu" têm a cor da parcela (mata verde, terra nua cor de terra, asfalto cinza, parque verde-claro), a mesma do
  nome da parcela, e mudam quando a cobertura muda. A janela de instruções ganhou um canto que muda o tamanho
  (`componentes/painel.js`, vale para todos os jogos do lab3d). Os conceitos da aula (infiltração, escoamento,
  enxurrada, erosão, assoreamento, impermeabilização; no EM também evapotranspiração, pico da cheia, hidrograma e
  soluções baseadas na natureza) aparecem no texto com cor própria e abrem, ao toque, uma janela flutuante que se
  arrasta, com a explicação (`componentes/termos.js`, reaproveitável nos outros jogos).
- 21/12/2026 · **Faça chover: destaque da escolha.** Na aposta (etapa 1) e na troca (etapa 4), a parte tocada ganha
  moldura amarela nas bordas, preenchimento amarelo que pulsa e o nome com contorno; a aposta fica marcada com "sua
  aposta" até o fim. O bueiro, pequeno e na beira do bloco, ganha também uma seta amarela por cima. Com o mouse,
  passar por cima de uma parcela já acende um preenchimento fraco.
- 21/12/2026 · **Faça chover: três parcelas de teste (caminho 1).** O professor notou que as três faixas pareciam
  áreas separadas e que não fazia sentido toda a água chegar ao mesmo ponto. Aprovado: as muretas de dentro descem
  até a borda sul, cortando a rua e o córrego, e cada parcela fica com o seu trecho de rua, o seu bueiro e o seu
  córrego. O texto de abertura diz que são parcelas de teste iguais em tudo menos na cobertura. Cada bueiro engole
  0,8 (o largo, 1,6): na chuva forte só a rua do asfalto alaga; o córrego da terra nua fica barrento e ganha lodo no
  fundo (assoreamento, acumula de uma chuva para outra); o do asfalto sobe primeiro e mais; o da mata quase não muda.
  Na etapa 4 o conserto certo é trocar o asfalto por mata ou parque. Erros novos: asfalto trocado por terra nua (a
  rua seca, mas o córrego enche de lama), bueiro alargado em outro trecho, terra nua trocada (o córrego limpa, mas a
  rua do asfalto continua alagada). Bueiro maior no asfalto: a rua seca e o córrego dele sai da margem. Hidrograma
  do EM com uma curva por córrego, na cor da cobertura, e a chuva anterior tracejada. O caminho 2 (terreno real com
  coberturas misturadas e corte) fica em página de design, para o professor avaliar depois.
- 22/12/2026 · **Faça chover e Zoom de escalas: escolhas no painel, em carrossel.** Teste do professor: o bueiro era
  difícil de achar, os rótulos dos potes apareciam cobertos, os nomes tapavam a régua e a conversão de medidas vinha
  como se o aluno já soubesse. Agora as perguntas são cartões curtos com caixas de marcar, um por vez, que passam em
  ordem (`componentes/carrossel.js`), e nada mais se escolhe tocando na encosta.
  - Chover: as medidas saíram da cena e viraram barras no painel (amarela, escorreu; azul, absorveu), com anéis das
    mesmas cores nos potes. Na etapa 4 o aluno marca uma obra, e a câmera vai sozinha até ela. O bloco inteiro cabe
    ao lado do painel (`componentes/enquadrar.js`); o botão "Ver tudo" volta à vista inicial.
  - Escalas: vista de cima ao medir e botão "De cima"; blocos numerados de 1 cm ao lado da régua. A conversão ensina
    uma troca por cartão (corte dois zeros, corte três zeros), e os blocos passam a valer 500 m. O EM tem lembretes e
    a mesma escada, no lugar da conta com lacunas.
- 22/12/2026 · **O Sol no céu: reprovado, refazer do zero.** Sol minúsculo, lugar irreconhecível, Hu maior que o Sol.
- 22/12/2026 · **O Sol no céu: primeira cena aprovada para construir** (Usina do Gasômetro, Sol e pôr do sol no Guaíba), só
  para avaliar a aparência; as perguntas vêm depois.
  - Bloco de 485 m por 400 m com a planta real do OpenStreetMap; a Usina e a chaminé de 117 m saem de fotos do Wikimedia
    Commons. O bloco é pequeno de propósito, para a Usina aparecer.
  - O Sol tem quase o comprimento da Usina e anda por um arco inclinado para o norte. O aluno arrasta o próprio Sol; o
    rótulo avisa que ele está fora de escala, no bloco e na orla.
  - O pôr do sol começa do alto, com a chaminé no quadro, e termina na orla, entre duas palmeiras.
- 22/12/2026 · **O Sol no céu: a vista da orla é a única vista.** Decisão do professor: o pôr do sol está aprovado, e o
  bloco com o Sol num arco sai, porque o Sol parecia uma lamparina orbitando. O aluno observa como se estivesse no local.
  - A câmera fica parada na orla, ao sul da Usina, e gira com o Sol, do Centro (leste) ao Guaíba (oeste), pelo norte.
  - O aluno arrasta o Sol, usa a hora ou deixa o dia passar; arrastando fora do Sol, olha em volta.
- 22/12/2026 · **O Sol no céu: vista de cima como alternativa e perguntas.** Pedido do professor: um botão alterna entre a
  orla (principal) e a vista de cima, em que o Sol pode parecer uma lâmpada; o aviso de escala saiu de cima do Sol e foi
  para o painel. Perguntas em carrossel: o dia, o meio-dia e a sombra, os braços, o ano; no EM, também Manaus em dezembro.
- 22/12/2026 · **O Sol no céu: rastro no chão.** Pedido do professor: na vista de cima, o ponto embaixo do Sol deixa uma
  linha vermelha no solo, do nascer até a hora mais tarde alcançada. A linha recomeça quando muda o mês ou a cidade. O
  caminho de dezembro passou de vermelho para roxo, para não se confundir com ela.
- 22/12/2026 · **O Sol no céu aprovado** (W2 e a versão EM do E8), com um último pedido atendido: botão "Acelerar", que
  passa a animação para 2 e 4 vezes a velocidade. Painel atualizado; o globo do E8 virou item à parte, junto da W3.
- 22/12/2026 · **Formato padrão das atividades.** O professor aprovou o formato do O Sol no céu e quer que ele valha para
  todas em que couber: regras em `notas/PADRAO-ATIVIDADES.md`. Anatomia da Terra e Projete o globo foram refeitas nesse
  formato (ação, depois pergunta em carrossel). O pé da janela, com comandos e referências, se retrai em todas.
- 22/12/2026 · **O Sol no céu, correções:** a hora também se digita (dois cliques); na etapa dos braços a câmera gira e o
  Hu pisa no terreno sem entrar nele; no ano todo, o aluno troca o mês e vê onde o Sol nasce antes de responder, e a
  Terra vista do espaço mostra por que o ponto muda. Manaus (EM) segue a mesma regra.
- 22/12/2026 · **Ponte entre o caderno e as atividades.** A aula teórica é dividida por conteúdo e tem um espaço de integração
  que abre a atividade; depois dela, o texto retoma o que o aluno viu. Nomes de matéria no lugar dos números; questões
  reais e inéditas no EM. Instruções em `notas/caderno/PROMPT-INTEGRACAO-2026-12-22.md`.
- 22/12/2026 · **Chamado no mar (P-6.7-W3, latitude e longitude): página de design** em `notas/design/3d-globo-e-coordenadas.md`.
  Um resgate no Atlântico, com três decisões na seção 7, esperando o professor.
- 22/12/2026 · **Envio para a main pública.** O professor autorizou enviar as atividades, inclusive as que ainda não aprovou. Elas não
  vão para o site: `docs/` só muda com a aprovação dele. `notas/caderno/` tem textos de aula com gabarito e fica fora do
  repositório público, nos arquivos e no histórico; a pasta existe só no computador dele e está no `.gitignore`.
- 22/12/2026 · **Ficha de ponte.** `notas/PONTE-CADERNO.md` tem uma ficha por atividade e muda no mesmo commit em que mudar
  pergunta, termo, número ou endereço.
- 22/12/2026 · **Fichas da ponte completas**: seis atividades 3D e nove do vale em `notas/PONTE-CADERNO.md`. As perguntas e frases são
  copiadas do código por `node lab3d/ferramentas/ficha.mjs` e `node luanti/ferramentas/ficha.mjs`. Rodar os dois a cada mudança de texto
  (com `--conferir`, só comparam). Durações estimadas até medir com um aluno.
- 22/12/2026 · Faça chover: frase final do 6º ano trocada a pedido do caderno, já aprovada pelo professor.
- 22/12/2026 · **Chamado no mar aprovado para programar**, só as etapas 1 e 2: história do resgate, esse nome e a letra O para oeste. As
  duas estão prontas em `lab3d/web/experiencias/globo/` e esperam a avaliação do professor. As etapas 3 a 5 vêm depois.
- 22/12/2026 · **Chamado no mar: etapas 3, 4 e 5 programadas**, com autorização do professor para testar as cinco de uma vez. Os números
  se marcam arrastando ou digitando, como ele pediu. A atividade espera o teste e a aprovação dele; o painel só muda depois.
- 22/12/2026 · **Chamado no mar aprovado** (W3 e a versão EM do E8), depois do teste do professor. Painel e ficha atualizados. A próxima é
  Da vista do alto ao mapa (P-6.8-W4 e E7), que começa pela página de design.
- 22/12/2026 · **Um mapa para o Hu (P-6.8-W4 e E7): página de design** em `notas/design/3d-da-vista-ao-mapa.md`, com três decisões na
  seção 7, esperando o professor. Nada programado.
- 22/12/2026 · **Um mapa para o Hu aprovado para programar**, com a história do Hu, a orla do Gasômetro e esse nome. As etapas 1 e 2 estão
  prontas em `lab3d/web/experiencias/mapear/` e esperam o teste do professor. As etapas 3 a 5 vêm depois da avaliação dele.
- 22/12/2026 · **Um mapa para o Hu, etapa 2 reorganizada**: o professor não entendeu o que fazer. Agora há um objetivo por cartão (virar
  mapa, mandar o Hu, consertar), uma linha amarela com o próximo passo e botões sem cores soltas. O professor aprovou
  depois a redação nova, com a missão antes da ação: um mapa mostra só o que a pessoa precisa saber do lugar.
- 22/12/2026 · **Um mapa para o Hu: etapas 3, 4 e 5 programadas**, com autorização do professor. Textos no formato que ele aprovou na etapa
  2: a missão primeiro e uma instrução por tela. A atividade espera o teste e a aprovação; o painel só muda depois.
- 22/12/2026 · **Alternativas erradas no nível de prova**: o professor achou bobas as de Um mapa para o Hu. A aula particular treina pontos
  fracos e prepara para provas, então cada erro parte de uma confusão real. Ele aprovou as 17 perguntas refeitas. Vale para as próximas atividades.
- 22/12/2026 · **Um mapa para o Hu, corte do que era extra**, a pedido do professor. Saiu a pergunta dos carros, que a tela já explicava. No EM
  saíram também a do barco, que a etapa 5 repete, e a da vista de cima. O Hu sai sozinho quando a legenda fica pronta.
- 22/12/2026 · **35 perguntas revistas em nove atividades** (sete em 3D e duas do Luanti), aprovadas pelo professor. Duas perguntas do Zoom
  viraram uma, e duas da Anatomia também. O site não mudou.
- 22/12/2026 · **Projete o globo, segunda versão**, aprovada pelo professor: cada mapa nasce de um pedido e de um problema que o aluno
  conserta. Etapas 1 e 2 prontas em `lab3d/web/experiencias/projecoes/oficina.html`; a versão antiga fica no endereço até a nova terminar.
  Os círculos de Tissot ficam só no EM. Desenho: `notas/design/3d-projete-o-globo-2.md`.
- 23/12/2026 · **Projete o globo**, etapas 1 e 2 refeitas depois do teste do professor: vãos pintados e medidos, elástico no globo, rota com
  dois pontos, frase que muda de cor e um quadrado de mar com seta para explicar os ângulos. Personagem histórico sempre apresentado.
- 23/12/2026 · **Projete o globo**, etapas 3 a 5 programadas; o professor testa tudo depois. A segunda versão completa assumiu o endereço
  `projecoes/index.html`, e a antiga saiu (fica no histórico do Git). O site publicado não mudou.
- 23/12/2026 · **Pedidos do caderno atendidos**: "Hora" no 6º ano e frase final do EM em O Sol no céu; "segundo plano" no EM e códigos de erro em
  Elementos da paisagem; "elementos culturais", comando `/agente proprietario` e direções com minúscula no Luanti; coordenadas de Cem metros a pé na
  ficha. O Sol no céu continua fora do site até o professor autorizar.
- 23/12/2026 · **Que horas são lá? (fusos horários, E9): página de design** em `notas/design/3d-que-horas-sao-la.md`, com três decisões na seção 7,
  esperando o professor. Nada programado.
- 23/12/2026 · **Matemática com espaço**, pedido do professor: fusos, cartografia e escala são matérias vitais, e o aluno precisa sair sabendo a
  lógica das contas. Regras em `notas/PADRAO-ATIVIDADES.md`. O desenho de Que horas são lá? foi refeito em duas partes, com uma régua de graus e
  horas. Escala ganhou uma proposta de revisão em `notas/design/3d-zoom-de-escalas-matematica.md`. Os dois esperam aprovação; nada programado.
- 23/12/2026 · **Que horas são lá? e a revisão de matemática do Zoom de escalas aprovadas para programar**, nessa ordem, só na página de teste. O site
  não muda.
- 23/12/2026 · **Que horas são lá? programada por inteiro** em `lab3d/web/experiencias/fusos/`: seis etapas em duas partes e o treino. Duas peças
  novas servem a outras atividades de conta: `componentes/regua-dupla.js` e `componentes/contas.js`. Espera o teste do professor.
- 23/12/2026 · **Que horas são lá? e Zoom de escalas (matemática) programadas.** As duas usam `componentes/regua-dupla.js` e `componentes/contas.js`:
  régua com duas medidas e conta em passos, com erro explicado e ajuda em três toques. Esperam o teste do professor.
- 23/12/2026 · **Que horas são lá?: cena reprovada e refeita.** O professor viu o Sol colado na Terra e pediu senso de realidade. Saíram o Sol
  desenhado, o Hu, o trem e o avião gigantes, as estrelas sorteadas e a atmosfera grossa. Entraram a vista do chão com sombra calculada
  (`fusos/chao.js`) e a luz conforme a data. As regras gerais estão em `PADRAO-ATIVIDADES.md`, "Senso de realidade".
- 23/12/2026 · **Jogos instalados (Luanti, OpenTTD):** o aluno joga no computador dele. Se não quiser instalar, assiste ao professor jogando na aula.
- 23/12/2026 · **Que horas são lá?: luz e sombra mostram a rotação.** Pedido do professor: a linha do meio-dia fica, mas quem mostra o giro é a
  iluminação, e o ponto de parada estava pequeno. Entraram a noite escura com luzes das cidades (NASA), a câmera de lado e o alvo grande.
- 24/12/2026 · **Que horas são lá?: o método confundiu, a cena em 3D agradou.** O professor achou confusas as contas das duas partes e pediu ajuda com a
  metodologia, depois de pesquisa. A cena fica. O método novo, para as duas partes, está em `notas/design/3d-que-horas-sao-la-3.md` e espera a aprovação
  dele. Nada programado.
- 24/12/2026 · **Que horas são lá?: método novo aprovado e programado nas duas partes.** Resposta do professor: "Ok, vamos tentar". Duas perguntas
  resolvem qualquer conta: mudou de lugar? Passou tempo? O anel das horas em volta da Terra vira a fileira das horas (`componentes/fileira-horas.js`). A régua
  dupla fica só no Zoom de escalas. O professor ganhou um roteiro com as respostas: `notas/roteiros/que-horas-sao-la.html`. Só na página de teste, à
  espera do teste dele. O site não muda.
- 25/12/2026 · **Um ano no vale do Nilo (Luanti, História):** o professor pediu uma atividade sobre o Egito antigo e aprovou a construção ("Pode
  construir"). Mundo separado, mod `vale_nilo`. O modo de produção asiático está em debate e ainda não entrou.
- 25/12/2026 · **Testes do Luanti sem tomar a tela:** a pedido do professor, a ferramenta de capturas abre o jogo fora da tela e sem foco.
- 25/12/2026 · **Modo de produção asiático no vale do Nilo:** o professor aprovou a proposta (convocação de uma equipe antes da cheia,
  reencontro na rampa, nome do conceito no fim). Pediu também um mapa atraente, com árvores perto do rio e bichos.
- 25/12/2026 · **Um mapa só para todo o Egito antigo:** pedido do professor, com palácios e templos. O mundo `vale-do-nilo` foi estendido até Tebas,
  com 12 lugares separados por época. A pirâmide em obras ganhou andaimes e fica pronta no comando `/egito`. O professor aprovou o visual para a propaganda; falta testar a atividade.
