# Consulta de design: jogos educativos de Geografia para o 6º ano e o ensino médio

Preciso de uma segunda opinião sobre o design de um jogo educativo. Abaixo estão o contexto, a aula que o jogo
complementa, o que já foi feito e por que não funcionou, a proposta atual, o que a equipe consegue construir e com
quais recursos. No fim, digo o que espero da sua resposta. Responda em português do Brasil.

## 1. Quem faz e para quem

- Um professor de Geografia e História dá aulas para o 6º ano do ensino fundamental e para o ensino médio. Ele tem um
  site com cadernos de aula interativos e quer jogos curtos, um por encontro, para complementar a aula.
- O professor não programa. Quem programa, monta as cenas, testa e publica é um assistente de IA (Claude, no Claude
  Code), que trabalha no computador do professor. O professor aprova o design, testa no celular e dá retorno.
- O tempo do professor é curto. Cada entrega precisa chegar pronta para jogar.
- Os alunos jogam no celular (Android e iPhone, inclusive aparelhos antigos como o iPhone 11) e no computador da
  escola, pelo navegador. Partidas de 5 a 10 minutos.
- Os jogos ficam numa plataforma própria, separada do site, e cada jogo é uma página web.

## 2. A aula que o primeiro jogo complementa

Encontro "Transformações da paisagem" (6º ano; no ensino médio, "Transformação da paisagem").

- 6º ano: a natureza e as pessoas, pelo trabalho, transformam a paisagem. "O desmatamento deixa o solo sem proteção,
  e a chuva leva a terra embora: é a erosão." Também aparecem queimadas, lixo e esgoto, impermeabilização do solo e
  unidades de conservação.
- Ensino médio: escalas de tempo, impactos encadeados ("a supressão da vegetação expõe o solo à erosão e ao
  assoreamento dos rios"), escoamento superficial e inundações, unidades de conservação de proteção integral e de uso
  sustentável.
- A cadeia central, nas palavras do caderno: solo sem proteção → a chuva arrasta a terra (erosão) → a terra vai parar
  no rio e ele fica mais raso (assoreamento) → o rio raso transborda com mais facilidade (enchente). A solução que o
  caderno propõe: replantar a vegetação das encostas e das margens dos rios (mata ciliar).
- Habilidades da BNCC: EF06GE01, EF06GE11, EF06GE04 (ciclo da água, escoamento e infiltração). No ensino médio,
  habilidades de Ciências Humanas sobre impactos socioambientais.
- Erros típicos da turma: achar que a enchente é só "chuva demais", sem ligação com o desmatamento; achar que a terra
  do rio vem do próprio rio; proteger só o lugar onde o problema aparece (a vila) e não onde ele começa (a encosta, rio
  acima); achar que dragar o rio resolve; não distinguir rio acima de rio abaixo (montante e jusante).

## 3. Regras do professor para todos os jogos

1. O jogo nasce da aula. Cada conceito vira algo que o aluno faz no jogo, e cada erro típico vira uma ação tentadora
   que dá errado de forma visível e explicada. A página de design tem um "mapa pedagógico" com essas ligações, e nada
   se programa antes da aprovação do professor.
2. Clareza acima de tudo. O aluno de 6º ano precisa entender o que fazer em 30 segundos. Uma ação por vez, instrução
   curta, apoio visual, erro explicado. No ensino médio, a mesma mecânica com vocabulário de vestibular.
3. O aluno age no mundo. Nada de cartas, ligar colunas ou arrastar para caixas de classificação.
4. Ciclo de jogo de verdade: recolher recurso, empregar recurso, progredir. Tela inicial, menu, desafio, estrelas.
5. Arte só de pacotes gratuitos com licença CC0 ou foto real com crédito. É proibido desenho feito por código no estilo
   "Paint" e imagem gerada por IA. Shaders de luz, água, vento e chão contam como renderização e são permitidos.
   A interface (painéis, botões) pode ser feita em código, com fontes livres e ícones de licença aberta.
6. Geografia correta: norte para cima, escala real (1 unidade = 1 metro), processos e dados reais, com fonte.
7. Texto sem cara de IA: frases diretas, sem tom publicitário, sem resumo de fechamento.
8. Não recriar um jogo existente (nome, personagens, arte, fases). Pode usar o funcionamento de um gênero.

## 4. O primeiro jogo: "Restaurar o vale" e por que ele não funcionou

### Versão 1 (publicada e testada pelo professor)

Inspirada no funcionamento de Terra Nil (restaurar uma paisagem degradada). Um vale em 3D, visto de cima em ângulo,
com um rio que corre de oeste para leste e uma vila de 3 casas na saída do vale.

- Cada turno é um ano, e são 12 anos. O aluno tem sementes, colhe outras tocando em bolas douradas que aparecem sobre a
  mata madura e gasta as sementes plantando capim (barato, cobre na hora, segura pouca terra) ou muda (cara, cresce em
  2 anos, segura muita terra e depois dá sementes). Depois aperta "Chover".
- Uma simulação calcula, numa grade de 64 × 64 células, para onde a água escorre (pela maior declividade), quanta
  terra ela arranca do solo nu e quanto a vegetação segura. A terra que chega ao rio suja 16 trechos, de rio acima para
  rio abaixo, e se acumula no fundo do rio. Quando "fundo do rio × força da chuva" passa de um limite, o rio transborda
  e alaga uma casa.
- Na tela: contador de sementes, previsão de chuva, uma faixa com mensagens, uma barra de 16 quadradinhos (trechos do
  rio, azul ou marrom), uma barra "terra no fundo do rio", três ícones de casa, botões Capim, Muda e Chover.
- Visual: vegetação estilizada de pacotes CC0, chão com texturas reais, água com shader. O visual foi aprovado; a
  interface e o letreiro foram refeitos e também agradaram.

Retorno do professor depois de jogar (resumo fiel):

- "Continua pouco inteligível. Você precisa demonstrar ao jogador aquilo que ele precisa fazer."
- Uma mensagem dizia "a lama vem de rio acima, plante lá também", e não há nenhuma forma de descobrir onde é rio acima.
- Na chuva aparecem animações que talvez sejam a lama descendo, mas ele não tem certeza.
- "É tudo muito confuso, pouco criativo e pouco desafiador." "Não é desafiador e nem divertido."
- A semente é uma bola que surge na árvore, sem nenhuma indicação de que é uma semente.
- Ele duvida que o jogo seja viável. Antes disso, numa versão anterior, ele já tinha reclamado que era "só uma animação
  de clicar", sem tela inicial, sem menu, sem desafio e sem o ciclo de recolher, empregar e progredir.

Diagnóstico do assistente: a causa e o efeito acontecem fora da vista do jogador. A simulação é correta, mas ela
aparece como mancha no chão e cor no rio. O aluno não sabe por onde a terra vai passar, então plantar vira chute; sem
previsão não há decisão.

### Versão 2 (proposta, ainda não aprovada nem programada)

Antes de cada chuva, o jogo mostra o caminho que a terra vai fazer. O aluno planta para barrar esse caminho e, na
chuva, vê cada torrão descer.

- Setas marrons no chão mostram as trilhas da enxurrada, do solo nu até o rio, com o número de torrões de cada trilha.
- Placas fixas: "Nascente · rio acima" no oeste, "Vila · rio abaixo" no leste. Setas correm na água.
- O aluno gasta mudas (recurso único) para plantar sobre as trilhas. Ao tocar, uma prévia mostra quantos torrões aquela
  planta vai segurar.
- Na chuva, torrões (pedras do pacote, com material de terra) rolam pelas trilhas. Os barrados param na planta. Os
  outros caem no rio, e uma mancha desce até a vila, onde o fundo do rio sobe e a água chega às casas.
- Fases curtas de 4 chuvas, uma regra nova por fase: 1) uma trilha; 2) uma trilha rio acima e outra perto da vila, com
  mudas para só uma; 3) várias trilhas chegando juntas ao rio, mata ciliar; 4) a draga, cara e tentadora, que esvazia o
  rio, mas não impede a próxima chuva de encher tudo; 5) chuvas fortes e o capim.
- A primeira chuva cai antes de o aluno agir, para ele ver o problema antes de receber a ferramenta.
- Precedentes: Into the Breach (os ataques aparecem desenhados antes do turno), jogos de defesa de torre (inimigos em
  caminhos visíveis, defesas com recurso contado), Islanders (prévia do resultado antes de confirmar a peça).
- Critério de parada proposto: construir só as fases 1 e 2; se não ficarem claras e divertidas, abandonar este jogo.

Dúvidas que eu mesmo tenho sobre a versão 2: ela pode virar um quebra-cabeça frio, com uma resposta só; o "torrão
rolando" pode parecer bobo para o ensino médio; a montagem de fases à mão dá trabalho por fase; e ela ainda trata a
paisagem só como terra e água, sem as pessoas que transformam a paisagem pelo trabalho, que é metade da aula.

## 5. O que conseguimos construir

Motor: Godot 4.7, exportado para a web (WebAssembly). Na web roda com o renderizador "Compatibility" (equivalente a
WebGL 2), sem multithread.

Funciona bem e já está feito:

- Terreno 3D gerado a partir de um mapa de relevo, com texturas reais misturadas por shader (terra nua, capim, chão de
  mata) e um mapa de cobertura vegetal de 256 × 256 que muda durante o jogo.
- Água com shader (cor por trecho, turbidez), chuva com partículas, marcas de enxurrada e sulcos desenhados no chão por
  shader, anel de área de efeito no chão.
- Milhares de plantas instanciadas, com crescimento animado na placa de vídeo. Câmera com arrastar, pinça, giro e
  toque; detecção de toque no terreno.
- Simulação da água em grade (direção de escoamento, acúmulo, erosão, retenção pela vegetação, trechos do rio).
  Ela roda em milissegundos e pode ser recalculada a cada ação para dar prévia.
- Interface: telas inicial, de missões, de pausa e de fim, estrelas, progresso salvo no aparelho, faixas de mensagem,
  etiquetas 2D presas a pontos do mundo 3D, letreiro com fonte livre e ícones Lucide, layouts para tela larga e para
  celular em pé.
- Animações por código (objetos que crescem, pulam, rolam, seguem caminhos, câmera que acompanha algo), partículas,
  tremor de câmera.
- Parâmetros pela URL (para testes e para o professor mandar uma fase direto aos alunos).

Possível, mas ainda não feito: som (precisa de efeitos CC0, que existem em pacotes como os da Kenney), personagens
animados (há personagens CC0 com animação em pacotes Quaternius e Kenney, ainda não baixados), veículos, mapas 2D vistos
de cima, sem 3D, gráficos simples desenhados como interface, várias cenas e fases, relatório do aluno para o
professor por link.

Limites práticos:

- Peso: hoje cerca de 15 MB no primeiro acesso (o motor de 10 MB fica guardado no aparelho). Cada pacote de modelos ou
  textura grande pesa. Celulares fracos travam com muitas sombras e luzes; já houve trabalho de otimização para o
  iPhone 11.
- Na web não há oclusão de ambiente, profundidade de campo nem neblina volumétrica.
- O assistente não cria arte: só usa e combina modelos e texturas prontos, ajusta material, cor, escala, luz e shader.
  Também não testa com alunos; ele confere imagens renderizadas e joga no navegador, e o professor testa no celular.
- Cada fase montada à mão custa tempo de construção e revisão. Mecânicas que geram variedade a partir de regras
  saem mais baratas que conteúdo escrito à mão.

## 6. Recursos de arte que já temos (todos CC0)

- Quaternius Stylized Nature MegaKit (68 modelos): árvores comuns, pinheiros, árvores retorcidas, árvores mortas,
  arbustos com e sem flor, capins de vários tipos, samambaia, trevo, flores, cogumelos, pedras médias, seixos, trilhas de
  pedra.
- KayKit Forest Nature Pack (105 modelos): árvores, árvores sem folha, arbustos, capins, pedras, em estilo low poly.
- Kenney Nature Kit (parte): árvores, troncos, tocos, pedras, flores, arbustos.
- Kenney: um personagem simples e três casas de subúrbio.
- Quaternius Downtown City (153 peças): prédios modulares, ruas, calçadas, faixas, bueiros, floreiras (pensado para um
  jogo de cidade e impermeabilização).
- Texturas reais (Poly Haven): lama marrom, chão vermelho rachado, chão de floresta, grama com folhas.
- Fontes livres: Bricolage Grotesque e Fira Sans. Ícones: Lucide (mais de mil ícones de interface).

Podemos baixar mais, com permissão do professor: outros pacotes da Kenney (centenas de kits CC0, inclusive fazenda,
cidade, veículos, personagens, interface, sons e música), Quaternius (animais, fazenda, personagens animados), KayKit,
texturas Poly Haven e ambientCG, sons de bancos CC0. Fotos reais com crédito também valem.

## 7. O que eu quero de você

1. Critique a versão 2 sem rodeio. Ela resolve os problemas do professor? O que ainda vai dar errado na mão de um
   aluno de 11 anos?
2. Proponha de 2 a 3 conceitos de jogo diferentes para esta aula, inclusive se algum abandonar o vale em 3D ou o
   gênero de restauração. Para cada um:
   - a promessa em uma frase e o verbo principal do jogador;
   - o laço central (o que o aluno faz a cada minuto) e onde está o desafio e a diversão;
   - os primeiros 30 segundos, sem texto longo;
   - o mapa pedagógico: conceito da aula → ação do aluno → o que o mundo mostra → erro típico tentador → como o erro
     aparece;
   - como o aluno sabe o que fazer agora e como entende o que aconteceu depois de cada ação;
   - precedentes reais (jogos que existem), dizendo só o funcionamento que se aproveita;
   - o que dá para fazer com os recursos da seção 6, o que precisaria baixar e o maior risco técnico.
3. Diga qual conceito você construiria primeiro e por quê, e qual seria a menor versão jogável para testar se a ideia
   é boa antes de investir nela.
4. Se achar que o problema está no próprio jeito de fazer (um jogo por aula, curto, feito por IA, sem arte original),
   diga também, com uma alternativa.

Respeite as regras da seção 3. Não proponha cartas, quiz, ligar colunas nem arrastar para caixas.
