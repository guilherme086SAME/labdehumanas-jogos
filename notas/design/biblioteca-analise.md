# Biblioteca de jogos de Geografia: análise técnica e estratégica

Análise de 30/11/2026, pedida pelo professor a partir do relatório de concepção da biblioteca (18 jogos). Nada se programa.
O que está dito aqui sobre o Lab vem do repositório: `CLAUDE.md`, `notas/DECISOES.md`, `notas/ESTADO-TECNICO.md`, as páginas de
`notas/design/` e a lista de conteúdos do professor.

## Antes de tudo: o que já aprendemos

1. **O vale falhou três vezes** (versão 1, versão 2 e "Vale em obras") pelo mesmo motivo: sistemas com muitas partes, com a
   causa e o efeito longe da vista. O professor, que é adulto, não entendeu. Jogos de administração e simulação são exatamente
   esse risco, e o relatório coloca vários deles no topo da lista.
2. **O professor só decide vendo e tocando.** Página de texto não basta. Toda proposta precisa de tela demonstrativa no
   celular antes do protótipo.
3. **A lista de conteúdos do lançamento é curta:** 6.4 O lugar, 6.7 Localização, 6.8 Representações, 6.9 Escala, E8 Orientação e
   localização, E7 Cartografia, E10 Escala cartográfica, E11 Projeções, E9 Fusos, E1 e E6 (ver `CONTEUDOS-GEOGRAFIA.md`). Urbanização,
   agropecuária, globalização e energia vêm depois do lançamento.
4. **Já existem três sementes** em `notas/design/` (Entregas no bairro, Detetive de lugares, Navegador) e um jogo aprovado em
   andamento (Território em Alerta). Elas se encaixam nas famílias do relatório e não devem ser jogadas fora.

| Relatório | O que já existe |
|---|---|
| Expedição | Navegador e Entregas no bairro (orientação, escala, localização) |
| Mistérios do território | Detetive de lugares |
| Arquivo da Terra e Bacia em equilíbrio | Território em Alerta (investigação e decisão sobre a paisagem) |

## A. Avaliação das 18 propostas

Legenda: **Currículo** é o encaixe com a lista de conteúdos do lançamento. **Risco de clareza** é a chance de o jogo ficar
incompreensível para um aluno do 6º ano, como o vale. **Disfarce** é a chance de virar exercício com outro visual.

| # | Jogo | Potencial | Viabilidade | Currículo | Risco de clareza | Disfarce |
|---|---|---|---|---|---|---|
| 1 | Cidade possível | muito alto | média | depois do lançamento (E3, 6.5) | **alto** | baixo |
| 2 | Fronteira agrícola | alto | média | depois | **alto** | baixo |
| 3 | Bacia em equilíbrio | alto | média | 6.2 (já coberto) | **alto** | baixo |
| 4 | Porto de conexões | médio | média | depois | alto | médio |
| 5 | Recursos do território | médio | média | depois | alto | médio |
| 6 | Expedição | muito alto | boa | **6.6, 6.7, 6.9, E8, E10** | médio | baixo |
| 7 | Sobrevivência nos biomas | alto | baixa (3D, personagens) | depois | médio | **alto** (escolher itens vira caixa) |
| 8 | Travessia extrema | médio | baixa | depois | médio | médio |
| 9 | Arquipélago | médio | média | 6.7, 6.9 | médio | baixo |
| 10 | Rotas do mundo | alto | boa | depois (globalização) | médio | baixo |
| 11 | Rede em movimento | médio | média | depois | alto | baixo |
| 12 | Disputa pela água | alto | baixa (negociação, agentes) | depois | **alto** | médio |
| 13 | Defesa civil | alto | média | depois | alto | baixo |
| 14 | Arquivo da Terra | alto | boa | **6.2, E4b, E1** | baixo | **médio** (vira "ache a diferença") |
| 15 | Cartógrafo | alto | boa | **6.8, E7, E11** | médio | médio |
| 16 | Mistérios do território | médio | boa | amplo | baixo | **alto** (vira quiz de pistas) |
| 17 | Máquina do clima | médio | média | depois | médio | **alto** (brinquedo sem meta) |
| 18 | Forças da Terra | médio | baixa | depois | baixo | **alto** (animação passiva) |

**Maior potencial pedagógico e lúdico no lançamento:** Expedição, Cartógrafo e Arquivo da Terra. As três ficam dentro da lista
de conteúdos, têm ação do aluno no espaço e dependem do conhecimento para vencer.

**Mais viáveis tecnicamente:** Arquivo da Terra, Mistérios do território, Cartógrafo, Expedição e Rotas do mundo. Todos cabem em 2D
e em tela de interface.

**Podem compartilhar componentes:**
- Mapa com toque e zoom: Expedição, Cartógrafo, Arquivo da Terra, Arquipélago e Rotas do mundo.
- Grade com colocação de peças: Cidade possível, Fronteira agrícola, Bacia em equilíbrio, Defesa civil.
- Rotas e conexões: Rotas do mundo, Porto, Rede em movimento, Expedição.
- Caso com imagens e relatório: Arquivo da Terra, Mistérios do território, Território em Alerta.

**Risco de virar exercício disfarçado:**
- *Mistérios do território*: se as pistas se resolvem escolhendo uma alternativa, é um quiz com mapa. Só vale se as pistas
  forem encontradas no mapa e a conclusão for dada pela posição, não por uma lista de respostas.
- *Arquivo da Terra*: se o estudante só compara duas imagens e marca a diferença, é "ache o erro". Precisa de uma decisão
  depois da descoberta (o que fazer com o que achou).
- *Sobrevivência nos biomas*: se a ação principal é escolher o item certo para cada ambiente, é correspondência em colunas, que o
  `CLAUDE.md` proíbe.
- *Máquina do clima* e *Forças da Terra*: sem meta, viram brinquedo ou animação. Precisam de um objetivo ("faça o deserto chover").

**Risco de repetir o fracasso do vale:** os cinco primeiros jogos de administração (1, 2, 3, 4, 5) e o 11 e o 13. A proposta de
"Cidade possível" como prioridade 1 é a que mais preocupa. Ela só deve avançar na versão mínima descrita na seção D.

## B. Arquitetura tecnológica

| | Godot 4 | Phaser 4 | HTML, CSS e JavaScript |
|---|---|---|---|
| Tipo | Motor completo, 2D e 3D | Biblioteca de jogos 2D no navegador | Página comum |
| Peso medido ou informado | Motor 10,2 MB comprimido por jogo, ~15 MB no primeiro acesso (medido no Lab) | ~1 MB, a confirmar na versão escolhida | Poucos KB, sem motor |
| Celular | A prova de visual travou no iPhone 11 até ser otimizada. Relatos externos de falha no Safari: perda de contexto WebGL no iOS 18, recarga por memória, travamento com áudio | WebGL 2D, leve. Não testado por nós no iPhone | Sem risco de motor |
| Quem constrói e testa | Só a sessão do PC (o Godot não roda na nuvem) | **A sessão de design pode escrever e testar na nuvem** (navegador sem tela) | Idem |
| Cache entre jogos | Cada jogo traz o motor, a não ser que se compartilhe o `.wasm` | Um arquivo da biblioteca no mesmo endereço, em cache para todos os jogos | Não se aplica |
| Integração com o site | Por ponte de JavaScript | Direta | Direta |
| Manutenção por Claude Code | Cenas e recursos em formato próprio; editor necessário | Texto, JavaScript puro | Texto |
| Bom para | Mundo 3D, personagens, exploração | Mapa com objetos que se mexem, câmera, tabuleiro, partículas | Interface, fotos, perguntas, relatórios |

Fatos verificados em 30/11/2026:
- **Phaser 4 é estável.** O changelog da v4.0.0 é de abril de 2026 e há versão 4.2.1 publicada. O novo renderizador WebGL
  substitui o do Phaser 3, o modo Canvas está obsoleto, e projetos com sprites, texto e mapas migram quase sem alterar. Fontes:
  [changelog 4.0.0](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md) e
  [guia de migração](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/MIGRATION-GUIDE.md).
- **Godot na web em celular:** a exportação sem threads, a partir da 4.3, corrigiu os problemas mais graves em aparelhos da Apple
  ([relatório oficial](https://godotengine.org/article/progress-report-web-export-in-4-3/)). Ainda há relatos de perda de contexto
  WebGL no iOS 18 e de queda por memória no Safari em fóruns ([exemplo](https://forum.godotengine.org/t/webgl-context-loss-and-app-crash-in-godot-4-3-exported-web-on-ios-browsers/81024)).
  São relatos de usuários, não confirmados.
- **O que não foi verificado:** o tamanho exato do Phaser 4 e o desempenho dele no iPhone 11. Só o professor pode testar em aparelho real.

**Recomendação.**
1. **HTML, CSS e JavaScript é o padrão** para jogos em que a interface carrega a experiência (Território em Alerta, Detetive, Arquivo da Terra).
2. **Phaser 4 para jogos com mapa, câmera e objetos que se movem** (Expedição, Cidade possível, Rotas do mundo).
3. **Godot 4 fica parado para novos jogos.** Só volta se um jogo realmente precisar de mundo 3D (Sobrevivência nos biomas, Travessia
   extrema, Forças da Terra). Os projetos atuais em Godot continuam como estão.
4. **Piloto antes de decidir:** uma tela de Phaser 4 com mapa e toque, para o professor abrir no iPhone 11. O critério é abrir sem
   travar e responder ao toque. Só depois disso o Phaser vira padrão.

A recomendação **muda a decisão de 28/11** ("Motor: Godot 4"). Isso precisa da aprovação do professor para ser registrado em `DECISOES.md`.

## C. Estratégia de reutilização

**Construir primeiro (pequeno e já necessário):**
1. **Casca da plataforma em HTML:** entrada, trilhas, ajustes, "Continuar". Já está desenhada em `menu.md` e `plataforma.md`.
2. **Tokens e componentes de interface:** cores, fontes, botão, ficha, painel de cadeia, carimbo. Saem da identidade do Território em Alerta.
3. **Áudio:** liga e desliga, começa depois do primeiro toque, camadas de música. Necessário em todos os jogos.
4. **Progresso e relatório:** salvamento no aparelho e o JSON enviado ao site (`plataforma.md`).
5. **Inventário de assets:** uma tabela com nome, autor, licença, endereço e jogo (modelo na seção F).

**Não construir ainda (abstração prematura):**
- Sistema genérico de mapas e câmeras, de construção e posicionamento, de administração de recursos e de rotas. Só se extrai depois de
  o segundo jogo precisar da mesma peça. Antes disso, cada protótipo traz o seu código, mesmo que repetido.
- Motor de eventos, de missões e de dificuldade adaptativa. Cada jogo tem poucas missões, e uma lista simples basta.

**Organização de diretórios** (sem etapa de compilação, para manter simples):
```
docs/                  o que vai ao ar (GitHub Pages)
  index.html           entrada da plataforma
  _compartilhado/      tokens.css, audio.js, progresso.js, relatorio.js
  _vendor/             phaser-4.x.min.js (versão fixa, uma só cópia)
  <jogo>/              index.html, jogo.js, assets/, LEIAME.md (decisões)
projetos/              fontes em Godot (ficam como estão)
notas/design/          páginas de design, referências, análise
notas/assets/          inventario.csv
```
Cada jogo guarda um `LEIAME.md` curto com as decisões e os testes feitos, para qualquer sessão retomar.

## D. Três protótipos

Critérios: três mecânicas diferentes, dentro da lista de conteúdos do lançamento, com clareza para o 6º ano, algum componente em comum, e
bom apelo visual. Todas na versão mínima (princípios de clareza: uma promessa, um verbo, até cinco coisas na tela).

### 1. Expedição (exploração)

- **Promessa:** "Leve a expedição até o acampamento antes que a água acabe."
- **Conteúdo:** 6.6 (rosa dos ventos, bússola), 6.7 (localização), 6.9 (escala), E8, E10.
- **Missão 1:** um mapa real, visto de cima. O estudante **traça a rota** com o dedo até o ponto de chegada. A régua de escala mostra a
  distância; a rosa dos ventos indica o rumo. A expedição anda, e um rio ou uma serra no caminho gasta mais água. Duas rotas
  possíveis, a curta e difícil e a longa e fácil.
- **O conhecimento é necessário:** quem não lê a escala escolhe a rota que não chega.
- **Tecnologia:** Phaser 4 (mapa, câmera, objeto que anda).
- **Une as sementes** Navegador e Entregas: orientação e escala numa ação só.

### 2. Arquivo da Terra (investigação)

- **Promessa:** "Descubra o que mudou neste território, e decida o que fazer."
- **Conteúdo:** 6.2, E4b (transformação da paisagem), E1 (a ciência geográfica).
- **Missão 1:** duas imagens de satélite do mesmo lugar, de anos diferentes, sobrepostas por uma lupa deslizante. O estudante **passa a
  lupa** e toca nas áreas que mudaram. O jogo mostra o que cada área virou (lavoura, cidade, mineração) e pede **uma decisão** sobre a
  área mais crítica, para não virar "ache a diferença".
- **Tecnologia:** HTML, com imagens reais. Sem motor.
- **Diferente do Território em Alerta:** lá o estudante responde hipóteses sobre um caso; aqui ele **procura no espaço**.

### 3. Cidade possível, versão mínima (construção)

- **Promessa:** "Coloque as moradias onde todos chegam à escola em 5 minutos e a água não alaga."
- **Conteúdo:** E3 (produção do espaço e agentes), 6.5 (trabalho e paisagens). Fica fora da lista de lançamento; entra como
  segundo projeto, depois dos dois primeiros.
- **Missão 1:** um terreno em grade. O estudante **coloca casas, uma escola e uma indústria**. Duas coisas se medem na própria
  imagem: a distância até a escola e a área que alaga com a chuva. Sem dinheiro e sem indicadores nas primeiras missões. O dinheiro entra
  na missão 3, e os conflitos de interesse só no EM.
- **O conhecimento é necessário:** uso e ocupação do solo se vê na posição de cada peça.
- **Tecnologia:** Phaser 4 (grade, peças, partículas de chuva).
- **Risco:** é o jogo de administração que mais se parece com o vale. Por isso a versão mínima é obrigatória e o teste de clareza,
  com três adultos, vem antes de qualquer expansão.

**Por que estes três:** exploração, investigação e construção são mecânicas diferentes. Reaproveitam mapa (1 e 2), grade e peças (3 e
parte do 1) e o mesmo relatório. Dois ficam no currículo do lançamento, e o terceiro prepara o que vem depois.

## E. Plano de execução

Cada etapa termina com uma aprovação do professor que pode ser conferida.

| # | Entrega | Critério objetivo de aprovação |
|---|---|---|
| 0 | Professor decide a tecnologia (seção B) e os três protótipos (seção D) | Resposta registrada em `DECISOES.md` |
| 1 | Território em Alerta: protótipo das Etapas 1 e 2, em HTML (já planejado) | O professor joga no celular e entende o objetivo sem ajuda em 30 s; as 6 perguntas funcionam; peso ≤ 3 MB |
| 2 | Piloto do Phaser 4: uma tela com mapa e toque | Abre no iPhone 11 do professor sem travar; responde ao toque; peso ≤ 1,5 MB |
| 3 | Expedição: telas demonstrativas, depois protótipo da missão 1 | O professor vê as telas e aprova a direção; depois joga a missão e chega ao fim em até 3 min |
| 4 | Arquivo da Terra: telas demonstrativas, depois missão 1 | Idem; as imagens têm licença conferida |
| 5 | Cidade possível: telas demonstrativas, depois missão 1 | Idem; três adultos que não participaram do desenho entendem o objetivo sem ajuda |
| 6 | Jogo completo de um dos três, o que o professor escolher | Todas as missões, pontuação, relatório ao site, teste de navegação e de desempenho |

Regras de cada etapa:
- Primeiro a **tela demonstrativa no celular** (como a página de identidade do Território em Alerta). Só depois do "ok" do professor se programa.
- Nunca declarar teste em aparelho real sem o professor ter testado.
- Um jogo por vez. Os outros esperam.

## F. Recursos

| Jogo | Assets | Onde conseguir | Situação |
|---|---|---|---|
| Expedição | Mapa real com relevo | Natural Earth (domínio público) e relevo da NASA/SRTM (domínio público) | A verificar: acesso e licença de cada arquivo |
| Expedição | Peças do caminho (expedição, rio, serra) | Quaternius, renderizadas em quadros fixos; ícones Lucide (ISC) | Livre, CC0 e ISC |
| Arquivo da Terra | Imagens de satélite de dois anos | Landsat (USGS), Sentinel-2 (Copernicus), Earth Observatory (NASA); dados do MapBiomas | **A verificar**: a licença do MapBiomas aparece como CC BY e como CC BY-SA em páginas diferentes ([termos](https://sites.mapbiomas.org/conheca-o-mapbiomas/termos-de-uso/)). Imagens do Google Earth não servem |
| Cidade possível | Casas, prédios, escola, indústria, árvores | Quaternius (Downtown City MegaKit, parte livre CC0; Stylized Nature MegaKit), renderizados em quadros fixos a partir de ângulo isométrico | Parte livre; falta conferir o que a versão gratuita traz |
| Todos | Sons de interface | Kenney Interface Sounds e UI Audio (CC0) | Livre |
| Todos | Ambientes, chuva, água | Freesound (filtro CC0), OpenGameArt (CC0) | A escolher |
| Todos | Música em camadas | OpenGameArt (CC0) | A escolher |
| Todos | Cartas, cenas e fundos de papel | Midjourney | Disponível; atenção ao consumo de créditos |
| Todos | Texturas | Poly Haven e ambientCG (CC0) | Livre |

**Inventário dos assets:** `notas/assets/inventario.csv`, com nome, categoria, repositório, autor, licença, endereço, formato, tamanho e
jogo em que foi usado. Será criado junto com o primeiro asset real.

## Decisões que preciso do professor

1. **Tecnologia:** HTML como padrão, Phaser 4 para jogos com mapa, Godot parado para novos jogos. Aprova?
2. **Protótipos:** Expedição, Arquivo da Terra e Cidade possível mínima, nessa ordem? Ou outra escolha?
3. **Prioridade:** o Território em Alerta (já aprovado, com as imagens em andamento) continua primeiro, e os três novos esperam?
