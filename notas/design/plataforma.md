# Plataforma de jogos · página de design

Rascunho de 29/11/2026. Uso: só do professor, como tutor de aulas particulares. O aluno joga sozinho, em geral depois
da aula. Os jogos seguem a página de cada um (`notas/design/<jogo>.md`).

## Estrutura de telas

**Clareza antes de tudo** (`principios-de-clareza.md`): a tela inicial tem um botão grande "Continuar" e o resto fica em
segundo plano; cada jogo abre com a versão mínima da primeira missão.

Detalhes das telas, em `menu.md`. Resumo: a entrada da plataforma (trilhas, relatórios, ajustes) é em HTML; cada jogo
(Godot) tem só tela inicial, pausa e fecho da missão.

- **Tela inicial:** logo, Continuar, Trilhas, Meu Hu, Progresso, Ajustes (som, texto grande, modo leve), Créditos.
- **Mapa de trilhas:** uma trilha por tema de aula (hoje: Transformações da paisagem). Cada trilha tem missões de 5 a
  10 minutos.
- **Missão:** introdução (pulável) → jogo → fecho com a frase final → relatório.
- **Pausa:** continuar, reiniciar a missão, voltar ao mapa, ajuda.

## Progressão

- Por entendimento, não por velocidade. 1 estrela: terminou. 2 estrelas: sem erro conceitual. 3 estrelas: respondeu
  à pergunta final tocando no vale (6º ano: frase simples; EM: formato de vestibular).
- Um erro cometido volta como situação nova nas missões seguintes, não como o mesmo exercício.
- Recompensas: carimbos no mapa e itens para o Hu. Sem ranking entre alunos.

## Relatório

- Todo jogo registra: tipo do erro, turno e conceito do mapa pedagógico.
- O relatório diz o que o aluno errou e o que deve reforçar, ligado ao material das aulas particulares (ainda a criar).
- Formato: **tela** ao fim da missão e **PDF**.
- Quem recebe: o **site** encaminha a avaliação ao e-mail (ou telefone) do responsável cadastrado, com cópia para o
  professor. O jogo não envia e-mail nem guarda dados de contato.

## Como o jogo se liga ao site (fluxo decidido em 29/11/2026)

1. O responsável acessa o site, escolhe o Extraclasse e marca a aula (horários por data e conteúdos a ver).
2. O site envia por e-mail (ou telefone, se possível): como acessar a aula, as funcionalidades da plataforma e o **link
   do jogo**.
3. O aluno entra pelo link e joga, em geral depois da aula.
4. Ao fim de cada missão, o jogo manda o relatório ao site, que o encaminha ao responsável e ao professor.

Contas, cadastro, agendamento, e-mail e termo de aceite (incluindo as questões legais de menores) ficam **no site**, na
contratação do serviço. O jogo não tem login, não pede dado pessoal e não guarda contato.

**O que o jogo precisa do site** (pedido à sessão que monta o site, a ser repassado pelo professor):
- O link do jogo leva uma **referência opaca** do aluno e da aula (por exemplo `?r=<código>`) , a turma (`f=6` ou
  `f=em`) e a UF do aluno (`u=RS`, por exemplo, que escolhe os biomas da trilha), sem nome nem contato.
- Um **endereço de recebimento** onde o jogo envia o relatório ao fim de cada missão.
- O site faz o resto: liga a referência ao aluno e ao responsável, monta a mensagem e envia.

**O que o jogo envia** (um registro por missão, em JSON):

| Campo | Conteúdo |
|---|---|
| `ref` | referência opaca recebida no link |
| `jogo`, `missao`, `versao` | qual jogo e qual missão (por exemplo `restaurar-o-vale`, `vale-do-hu`) |
| `faixa` | `6ano` ou `em` |
| `data` | data e hora |
| `resultado` | estrelas obtidas (1 a 3) e turnos usados |
| `erros` | lista com tipo (por exemplo `dragou-antes-de-cobrir`), conceito (por exemplo `assoreamento`), turno e frase curta explicando |
| `reforcar` | conceitos a revisar, com o código do tópico do caderno (por exemplo `6.2`) |

Sem a referência no link (acesso direto, demonstração), o jogo funciona normalmente, guarda o relatório só no aparelho
e mostra o PDF para baixar.

## Ordem dos jogos de orientação e localização (29/11/2026)

Ordem proposta, por lógica de aprendizado (a base antes da aplicação) e conforme o professor deixou a critério:
1. **Entregas no bairro:** orientação (cardeais e referencial) e localização relativa, depois quadrículas e escala. É a
   base de todo o resto, a mais leve e a que mais serve ao 6º ano (6.6 e 6.7).
2. **Detetive de lugares:** localização absoluta (latitude e longitude, hemisférios), em mapas e fotos reais.
3. **Navegador:** reúne orientação, escala e localização em tempo real. É o jogo de síntese e o mais caro, a fazer por
   último. A fase de mar aberto (astrolábio) fica de fora, por decisão do professor.

O professor tinha indicado o Navegador como primeiro "se for o caso"; ao deixar a ordem a critério do design, a ordem
acima prevalece. Cada jogo depende do briefing do 6.7 e do E8. Ordem aprovada pelo professor em 29/11/2026.

## Tecnologia por jogo (resposta da sessão do PC, 29/11/2026)

- **Godot** quando há mundo 3D, simulação ou muita animação (Restaurar o vale, Entregas, Navegador).
- **HTML leve** para jogos de pistas, fotos e mapa, sem 3D nem simulação (Detetive de lugares): abre na hora e divide o
  armazenamento com a entrada da plataforma.
- **Motor compartilhado:** a sessão do PC servirá o `.wasm` do Godot de um caminho comum (algo como `/motor/4.7.2/`) e os
  jogos apontarão para ele, para o navegador baixar o motor uma só vez. É da construção e não muda o design.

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

1. O site recebe o relatório por um endereço próprio ou por outro caminho? Define-se com a sessão do site.
2. Os textos de "o que reforçar" ficam no jogo ou no site, ligados ao material das aulas particulares (ainda a criar)?
