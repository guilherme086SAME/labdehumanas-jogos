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

## Relatório

- Todo jogo registra desde a primeira versão: tipo do erro, turno e conceito do mapa pedagógico.
- O relatório diz o que o aluno errou e o que deve reforçar, ligado ao material das aulas particulares (ainda a criar).
- Formato: **tela** ao fim da missão e **PDF** para guardar. O professor fica com uma cópia.
- **Ponto técnico em aberto:** sem conta, os dados ficam só no aparelho do aluno, e a cópia do professor depende de o
  aluno enviar o PDF. Para a cópia chegar sozinha é preciso login e salvamento em servidor (Supabase do site), o que
  traz cuidados de privacidade para menores.

## Dados e privacidade

- Muitos alunos são menores. Primeira versão: perfil só com apelido, salvamento no aparelho, sem e-mail.
- Conta, sincronização e cópia automática ao professor só depois, com atenção à LGPD.

## Mapa de trilhas

Mostra a trilha atual e as seguintes, bloqueadas. Cada tema de aula é uma trilha; "Restaurar o vale" é uma entrada
única, com os biomas como missões dentro dela (cada bioma carregado como jogo separado, por causa do peso).

## Personalização do Hu

Adiada para depois do primeiro jogo. Caminho previsto: cores e acessórios encaixados no esqueleto do modelo da Kenney
(CC0), sem modelar do zero; um mascote original, feito por um modelador 3D, fica para quando houver vários jogos.

## Peso

Meta de até cerca de 8 MB de conteúdo por jogo, mais o motor de 10 MB baixado uma vez. Introduções rodam no motor, sem
vídeo embutido.

## Decisões abertas

1. A cópia do relatório chega ao professor por envio do PDF pelo aluno (simples, sem conta) ou por login e servidor
   (automático, mais cuidado com privacidade)?
