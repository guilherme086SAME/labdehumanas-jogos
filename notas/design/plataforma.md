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

- Todo jogo registra: tipo do erro, turno e conceito do mapa pedagógico.
- O relatório diz o que o aluno errou e o que deve reforçar, ligado ao material das aulas particulares (ainda a criar).
- Formato: **tela** ao fim da missão e **PDF**. Decidido: a cópia chega **automaticamente** ao professor, que a
  encaminha aos pais.

## Dados, conta e privacidade

A cópia automática exige servidor (Supabase do site). Como muitos alunos são menores, proposta a confirmar:
- O **professor cria o perfil** de cada aluno e entrega um código; o aluno entra só com o código e um apelido, sem
  e-mail nem senha própria.
- O servidor guarda só o que o relatório precisa: código, missão, erros, data. Sem nome completo, foto ou localização.
- Consentimento dos responsáveis antes de o aluno usar (LGPD, dados de menores). O professor guarda o aceite.
- Painel do professor: lista de alunos, relatório por missão, botão de exportar PDF.
- Sem servidor, o jogo ainda funciona: os dados ficam no aparelho e o PDF é enviado à mão. É o plano B para a primeira
  versão, se o servidor atrasar.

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

1. Perfil criado pelo professor, com código e apelido: serve?
2. O consentimento dos responsáveis é recolhido por quem e em que formato (ficha impressa, formulário)?
3. A primeira versão sai com servidor ou com o plano B (dados no aparelho e PDF enviado à mão)?
