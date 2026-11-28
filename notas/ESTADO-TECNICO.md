# Estado técnico e possibilidades (para quem desenha os jogos)

Atualizado em 28/11/2026 pela sessão local (PC do professor, Godot instalado). Leia junto com `CLAUDE.md`,
`notas/DECISOES.md` e `notas/MODELO-DESIGN.md`.

## 1. O que já existe

**Plataforma no ar:** https://jogos.labdehumanas.com.br (GitHub Pages da pasta `docs/`, com HTTPS). A vitrine é
`docs/index.html`, e cada jogo exportado fica em `docs/<jogo>/`. O site do lab e os cadernos só apontam para cá.

**Prova de visual** (`projetos/prova-visual/`, no ar em `/prova-visual/`), testada pelo professor no PC e no iPhone 11
(Safari). Depois da otimização, o professor disse que "ficou bem melhor". A prova tem:
- vale de 160 × 160 m com relevo, morro e rio sinuoso; oeste degradado (terra vermelha rachada, árvores mortas em pé)
  e leste com mata;
- **o chão que se repinta**: o aluno toca no chão e planta uma muda; a clareira avança em ~2 s, com borda irregular,
  e a vegetação brota em sequência: capim → flores → arbustos → árvores, cada uma com um "salto" de crescimento;
- **o rio responde à mata ciliar**: barrento, com faixas de sedimento descendo, enquanto as margens rio acima estão
  degradadas; clareia aos poucos quando a mata volta;
- vento nas copas e no capim, água com correnteza e espuma, luz de fim de tarde, partículas de folhas e terra ao
  plantar, câmera de maquete (arrastar, pinça/roda, girar 45°) e o Hu (mascote) parado no vale;
- botões "Restaurar tudo" e "Recomeçar", e contador "Terra viva: N%".

Não tem ainda: regras de jogo, objetivo, fases, som, falas, salvamento, mapa pedagógico. É só a prova do visual e do
"sentir" da restauração.

## 2. Arte disponível (toda CC0)

- **Quaternius Stylized Nature MegaKit** (padrão visual aprovado): 5 árvores comuns, 3 árvores mortas, 1 árvore
  retorcida e 1 pinheiro, arbustos (com e sem flor), capim (3 tipos), samambaia, trevo, flores, cogumelos, pedras e
  seixos. Evitar TwistedTree, Clover_1 e Plant_7 (folhas roxas, azuis, vermelhas).
- **Kenney** (já no repositório do lab): Hu (anda, pula, parado), **mini-characters** (13 pessoas com 32 animações:
  andar, correr, sentar, comemorar, negar…), casas, prédios, ruas, carros, caminhões, barcos, canoa, cercas, plantações
  (milho, trigo), tendas.
- **KayKit Forest** (comparado e não escolhido como padrão).
- Texturas de chão reais (Poly Haven): terra vermelha rachada, lama, grama, chão de mata.
- **Falta e dá para buscar** (Claude in Chrome, no PC): animais animados (o Quaternius tem peixes e mamíferos; pássaros
  a confirmar), sons de ambiente e interface (Kenney Audio, Freesound CC0), modelos específicos do Brasil (ipê,
  araucária, palmeira juçara, carnaúba; procurar em Poly Pizza/Quaternius).
- **Proibido:** desenho por código, imagem ou modelo gerado por IA (o PixelLab conectado nesta conta não serve).

## 3. O que o motor faz bem (barato no celular)

| Recurso | Como funciona | Serve para |
|---|---|---|
| **Mapas pintáveis** (256 × 256 sobre o terreno) | um "mapa de vida" que o jogo pinta e o chão lê; dá para ter outros (umidade, poluição, fogo, solo exposto) | qualquer estado que se espalha pelo terreno |
| **Vegetação instanciada** | milhares de plantas desenhadas de uma vez; o crescimento é animado na placa de vídeo | mata que volta, desmatamento, queimada, plantação |
| **Água com estado** | cor, sedimento, nível e correnteza vêm de parâmetros | assoreamento, poluição, cheia |
| **Partículas** | fumaça, faíscas, chuva, folhas, poeira, gotas | fogo, chuva, erosão, plantio |
| **Personagens animados** | Hu e mini-characters com animações prontas | moradores com pedidos, agentes sociais |
| **Câmera de maquete** | arrastar, pinça, girar; aproximação e tremor para eventos | olhar o lugar, mostrar consequências |
| **Toque e clique** | tocar no chão (o jogo sabe o ponto exato do terreno) | colocar, plantar, construir, medir |
| **Simulações simples em grade** | espalhamento de fogo com vento, água descendo pelo relevo, sedimento indo para o rio, em grade pequena (ex.: 64 × 64) atualizada ~10 vezes por segundo | causa e efeito que o aluno vê acontecer |
| **Tempo acelerado** | estações, chuva de 3 dias em 30 s, anos passando | ciclos naturais, antes e depois |

## 4. O que custa caro (evitar ou limitar)

- Cálculo pixel a pixel em grade grande, todo quadro, em script (foi o que travou o iPhone). Simulação: grade pequena,
  poucas vezes por segundo, ou feita no shader.
- Muitas plantas grandes com folhas recortadas na tela ao mesmo tempo (o maior custo de desenho no celular).
- Física de fluidos de verdade, multidão de personagens (dezenas, sim; centenas, não), muitas luzes dinâmicas.
- Muitos modelos diferentes: cada um soma peso de download. Preferir variar cor e escala dos mesmos.

## 5. Orçamento e números de referência

- Desempenho medido (PC, "Restaurar tudo"): script ~0,8 ms por quadro, pior quadro 12 ms. O celular roda no **modo
  leve** automático (menos capim, 3D a 75%, sombras menores). `?fps` no endereço mostra os quadros por segundo; `?leve`
  e `?alto` forçam o modo.
- Download: motor 10,2 MB (uma vez, fica no aparelho) + conteúdo do jogo. Meta por jogo: **até 8 MB** de conteúdo (a
  prova tem 4,7 MB). Texturas em WebP, 512 px para plantas e 1024 px para o chão.
- Partida: 5 a 10 minutos. Plataformas: navegador (celular e computador) agora; Android como aplicativo depois; iPhone
  só pelo navegador.
- Salvamento de progresso e pontuação: possível com o login Supabase do site (ainda não ligado; combinar quando um
  jogo precisar).

## 6. Como a sessão de design trabalha com a sessão local

1. Design na nuvem: página no modelo `notas/MODELO-DESIGN.md`, com **mapa pedagógico** que parte do conteúdo da aula
   (o professor fornece o conteúdo do encontro; sem ele, deixar a seção 1 marcada como pendente e não inventar).
2. Commit e push numa branch própria (nunca em `main`, nunca em `docs/`).
3. O professor aprova. A sessão local puxa a branch, constrói no Godot, revisa quadros, exporta e publica.
4. Pedidos de arte ou som entram na página de design, na seção 4, como lista para o Claude in Chrome.

## 7. Ideias que a prova já sustenta (ponto de partida, não decisão)

- **Restauração com cadeia de causa e efeito**: plantar na margem limpa o rio a jusante; encosta sem cobertura perde
  solo na chuva e assoreia o rio; queimada se espalha com o vento; o aluno escolhe onde agir primeiro com recursos
  limitados (mudas, brigadistas, dias).
- **Escolha que parece boa e dá errado** (distrator jogável): plantar longe da margem, plantar eucalipto no lugar da
  mata nativa, desviar o rio, apagar o fogo onde não há vento.
- **Biomas como fases**: Mata Atlântica, Cerrado (fogo como parte do ciclo), Amazônia (garimpo e mercúrio), com o mesmo
  motor e regras diferentes.
- **Moradores** (mini-characters) com pedidos em conflito: agricultora quer mais terra, pescador quer o rio limpo,
  prefeita quer a estrada.
