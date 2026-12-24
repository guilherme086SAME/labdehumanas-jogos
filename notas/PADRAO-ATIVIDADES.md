# Padrão das atividades 3D

Decisão do professor em 22/12/2026: o formato do O Sol no céu vale para toda atividade em que couber. Modelos no
código: `lab3d/web/experiencias/sol/etapas.js` e os componentes `carrossel.js`, `painel.js` e `termos.js`.

## Etapas e perguntas

1. De 4 a 5 etapas. Cada uma tem título, uma frase de contexto e cartões em carrossel.
2. Primeiro a ação, depois a pergunta. O cartão de ação (`aguarda`) só libera o botão quando o aluno faz o que foi
   pedido; o cartão seguinte pergunta sobre o que ele acabou de ver.
3. **Ninguém acerta por sorte.** O que é preciso para responder já está na cena antes da pergunta. Mostrar a prova só
   depois da marcação foi erro (etapa "O ano todo", versão de 22/12/2026).
4. Quando a resposta é um fato ("o Sol nasce mais para o norte"), a cena também mostra o porquê.
5. Uma pergunta por cartão, 3 opções com o mesmo formato, caixas de marcar. Cada erro típico tem explicação própria,
   que manda olhar um ponto da cena. O aluno tenta de novo.
   As alternativas erradas ficam no nível de prova: partem de confusões reais de aluno ou de conceitos vizinhos (título e
   legenda, projeção e generalização), sem opção absurda.
6. Frases curtas e diretas, com "você". No EM muda o vocabulário e entram contas; o tamanho das frases é o mesmo.
7. Conceitos da aula em cor, com janela de explicação.

## Tela

1. Nada cobre o que se observa ou mede. Avisos de escala e fontes ficam no pé da janela.
2. O pé da janela ("Comandos e referências") se retrai, e a escolha vale para todas as atividades.
3. A janela se arrasta, muda de tamanho e se recolhe.
4. A câmera se mexe em toda etapa. Se o aluno precisa se orientar, ele precisa poder olhar em volta.
5. Animação com botão de acelerar. Valor numérico importante também se digita (dois cliques).

## Senso de realidade (pedido do professor em 23/12/2026)

O professor abriu Que horas são lá? e viu o Sol colado na Terra. Escrever "fora de escala" no pé da janela não resolve.

1. Astro nunca aparece perto da Terra. Se não cabe na cena, não se desenha: a luz mostra a direção, e um aviso diz de que lado ela vem.
2. Nenhum objeto ou personagem fica em pé sobre o globo. Para ver sombra, pessoa ou prédio, a cena desce ao chão, em tamanho real.
3. No mapa e no globo, trem, avião e cidade são símbolos: ponto e nome.
4. Luz, sombra e altura do Sol saem do dia, da hora e da latitude da situação contada.
5. Quando o assunto é rotação, dia ou hora, o contraste entre luz e sombra é o que mostra o fenômeno. A câmera fica de lado, com dia e noite na mesma
   vista. Linha e etiqueta só ajudam. O lugar estudado nunca chega à beirada do globo: tem de ser reconhecido o tempo todo.
6. O lugar onde o aluno deve parar ou tocar tem alvo grande, visível de primeira.
7. Número técnico só aparece se a etapa ensina o que ele significa. Se não ensina, trocar por palavras e pelo desenho do fenômeno.
8. Antes de entregar, abrir a primeira tela e perguntar: um aluno aprenderia algo errado só de olhar?

## Fim

Título "Você terminou", frase de conclusão do caderno em destaque e a cena livre para explorar. A página avisa o
caderno com `{ lab, evento: 'acerto' }` e `{ lab, evento: 'fim', certas, total, erros }`.

## Onde já vale

Faça chover, Zoom de escalas, O Sol no céu, Anatomia da Terra e Projete o globo. Elementos da paisagem tem perguntas
próprias, uma por vez, e nenhum pé de janela: fica como está até o professor pedir. No Luanti valem as regras de
texto e a ordem ação e pergunta; as janelas são as do próprio jogo.

## Matemática (pedido do professor em 23/12/2026)

Vale para toda atividade com conta. Fusos, cartografia e escala são as matérias mais importantes neste ponto.

1. **O aluno sai sabendo a lógica, e não só a regra.** Todo atalho, como cortar zeros, vem depois do motivo.
2. **Cinco passos:** ver na cena, montar com um objeto, escrever a conta, completar uma com lacunas, fazer outra sozinho.
3. **Retomada:** cada etapa abre com uma conta curta do que veio antes.
4. **Números pequenos primeiro.** Uma operação por tela, com o nome da medida em cada número.
5. **Erro com endereço:** a tela diz em que passo a conta falhou e volta a esse passo.
6. **Teste do resultado:** o aluno confere na cena se a resposta faz sentido.
7. **Teoria completa:** listar o que as provas cobram do assunto e conferir se cada item tem lugar na atividade.
8. **Partir do que o aluno já usa.** Na hora, é o relógio. O grau só entra quando um problema pede (retorno do professor em 24/12/2026).
9. **Uma figura só, do começo ao fim.** A régua com duas medidas confundiu o professor. A mesma resposta não aparece em quatro lugares da tela.
10. **Uma ideia por etapa**, com uma frase para o caderno. Exceção e caso raro saem do caminho principal e vão para "Para ir além".
11. **Roteiro do professor** ao lado da atividade: pergunta de abertura, onde o aluno trava, o que dizer e as respostas. Modelo:
    `notas/roteiros/que-horas-sao-la.html`.
