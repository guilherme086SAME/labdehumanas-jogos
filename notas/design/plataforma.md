# Plataforma de jogos · página de design

Rascunho de 29/11/2026. Uso: só do professor, como tutor de aulas particulares. O aluno joga sozinho, em geral depois
da aula. Os jogos seguem a página de cada um (`notas/design/<jogo>.md`).

## Estrutura de telas

- **Tela inicial:** logo, Continuar, Trilhas, Meu Hu, Progresso, Ajustes (som, texto grande, modo leve), Créditos.
- **Mapa de trilhas:** uma trilha por tema de aula (hoje: Transformações da paisagem). Cada trilha tem missões de 5 a
  10 minutos.
- **Missão:** introdução (pulável) → jogo → fecho com a frase final → relatório.
- **Pausa:** continuar, reiniciar a missão, voltar ao mapa, ajuda.

## Progressão

- Por entendimento, não por velocidade. 1 estrela: terminou. 2 estrelas: sem erro conceitual. 3 estrelas: respondeu,
  no próprio mundo, a pergunta no formato de vestibular (só no EM).
- Um erro cometido volta como situação nova nas missões seguintes, não como o mesmo exercício.
- Recompensas: carimbos no mapa e itens para o Hu. Sem ranking entre alunos.

## Relatório ao aluno

- Fica para depois, mas todo jogo registra desde a primeira versão: tipo do erro, turno e conceito do mapa
  pedagógico.
- O relatório diz o que o aluno errou e o que deve reforçar, ligado ao material das aulas particulares (ainda a criar).
- Primeira versão: tela final da missão e uma página "Progresso", com os dados guardados no próprio aparelho.

## Dados e privacidade

- Muitos alunos são menores. Perfil só com apelido, salvamento no aparelho, sem e-mail nem conta.
- Conta, sincronização entre aparelhos e envio do relatório só depois, com atenção à LGPD.

## Personalização do Hu

Adiada para depois do primeiro jogo. Caminho previsto: cores e acessórios encaixados no esqueleto do modelo da Kenney
(CC0), sem modelar do zero; um mascote original, feito por um modelador 3D, fica para quando houver vários jogos.

## Peso

Meta de até cerca de 8 MB de conteúdo por jogo, mais o motor de 10 MB baixado uma vez. Introduções rodam no motor, sem
vídeo embutido.

## Decisões abertas

1. O relatório vai ao aluno como tela, PDF ou os dois?
2. Quem vê o relatório além do aluno: o professor, no mesmo aparelho, ou só o aluno?
3. O mapa de trilhas mostra só a trilha atual ou também as seguintes, bloqueadas?
