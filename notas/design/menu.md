# Tela inicial e menu · página de design

Rascunho de 29/11/2026, aprovado pelo professor na conversa. Vale para todos os jogos da plataforma. Ligada a
`plataforma.md` (trilhas, relatório, site) e a `restauracao.md` (o primeiro jogo).

## Estrutura em duas camadas

1. **Entrada da plataforma, em HTML** (`jogos.labdehumanas.com.br`, a vitrine atual melhorada). Abre na hora, sem baixar o
   motor de 10 MB. Concentra o que é comum a todos os jogos: trilhas, relatórios guardados no aparelho, ajustes,
   créditos.
2. **Dentro de cada jogo (Godot):** tela inicial curta, pausa e fecho da missão. Cada bioma é um jogo separado e não
   repete o menu da plataforma.

As duas camadas rodam na mesma origem, então compartilham o que fica salvo no aparelho (estrelas, missão atual,
relatórios, ajustes) pelo armazenamento do navegador.

## Entrada (HTML)

```
[logo lab de humanas]
Restaurar o vale            [capa do jogo]
[ ▶ Continuar: Vale do Hu, missão 2 ]
Trilha: Transformações da paisagem
 ● Vale do Hu   ○ Pampa (bloqueado)   ○ Amazônia (bloqueado)   ○ Cerrado (bloqueado)
[Meus relatórios]   [Ajustes]   [Créditos]
```

- **Continuar** é o botão principal e leva à missão em que o aluno parou. Na primeira vez, vira "Começar".
- **Mapa de trilhas:** a trilha atual e as seguintes, bloqueadas. Cada missão mostra estrelas (1 a 3). "Restaurar o
  vale" é uma entrada única, com os biomas como missões dentro dela.
- **Meus relatórios:** os relatórios guardados no aparelho, para rever e baixar em PDF.
- **Ajustes:** som, texto grande, modo leve (automático no celular), tema claro ou escuro, **região** (UF, usada para escolher os biomas da trilha) e **turma** (6º ano ou
  Ensino Médio, mudável a qualquer momento).
- **Créditos:** Godot, Quaternius, Kenney, Poly Haven, fotos com autor e licença.
- **Turma e região:** o link do site traz `?f=6` ou `?f=em` e `u=<UF>`. Sem isso, o jogo pergunta uma única vez: "Você está no 6º ano
  ou no Ensino Médio?", e guarda a resposta.
- Nenhum botão sem função: "Meu Hu" só aparece quando existir.

## Tela inicial do jogo (Godot)

- **Fundo:** o vale 3D com a câmera passeando devagar sobre a paisagem, em luz de fim de tarde, com vento nas copas e
  água correndo. No modo leve (celular fraco), troca automaticamente por um quadro fixo do mesmo vale, renderizado
  pelo motor (nunca desenhado).
- **Título** sobre a imagem e quatro botões: Jogar (ou Continuar), Rever a introdução, Ajustes, Voltar às trilhas.
- Abre em menos de 2 s depois do carregamento. O Hu aparece parado, como na prova de visual.

## Pausa

Continuar, Recomeçar a missão, Ajuda (as ferramentas da fase, em uma frase cada), Voltar às trilhas.

## Fecho da missão

A frase final com as palavras da aula, as estrelas, "o que você descobriu", e os botões **Tentar de novo**, **Próxima
missão** e **Ver relatório**. O envio do relatório ao site acontece aqui, sem o aluno precisar fazer nada.

## Carregamento

Barra de progresso com o Hu e uma dica curta. Na primeira vez, uma linha avisa que o motor é baixado uma vez e fica no
aparelho (cerca de 10 MB).

## Regras para todas as telas

- Botões grandes para o dedo, um destaque por tela, poucas palavras. Texto no tamanho de leitura de celular.
- Contraste nos temas claro e escuro, com fundo fixo e cor de texto fixa.
- Paleta e fontes da vitrine atual: fundo escuro `#1D1C24`, amarelo `#F9C418`, verde `#7DDB8A`, Bricolage Grotesque e
  Fira Sans.
- Celular deitado como padrão; em pé funciona na entrada (HTML) e no fecho.
- Sem login, sem nome do aluno na tela, sem dado pessoal.
- Vocabulário proibido do lab: ver `CLAUDE.md`.

## Arte e som necessários

- Fontes Bricolage Grotesque e Fira Sans em arquivo para o Godot (licença OFL).
- Quadro fixo do vale para o modo leve: gerado pelo próprio motor, com `--foto`.
- Sons de interface (toque, confirmar, voltar): Kenney Audio. Música de fundo suave, em laço, CC0.

## Peso

O menu da entrada é só HTML, CSS e as capas (poucos KB). A tela inicial do jogo reaproveita o vale que o jogo já
carrega, sem custo extra de download.

## Decisões fechadas em 29/11/2026

1. A turma pode ser mudada depois, em Ajustes.
2. Estrelas, "Continuar" e relatórios ficam só no aparelho; quem troca de aparelho recomeça. O relatório enviado ao
   site não se perde.
