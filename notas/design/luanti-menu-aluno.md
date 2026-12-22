# Minhas atividades (menu do aluno no Luanti) · página de design

Situação (19/12/2026): **aprovada; fatia 1 construída, esperando aprovação das capturas** (`vale-70` a `vale-76`
em `notas/quadros/luanti/`).

## Em cinco frases

O aluno ganha na barra um mapa chamado "Minhas atividades", ao lado do livro de dicas. Um toque abre uma janela no
mesmo desenho do menu `/aula` do professor: um cartão por atividade, com ícone, cor, número da aula e uma frase do
que fazer, escrita para ele. A atividade aberta agora fica em destaque e mostra o que ele já fez nela; as que ele
já fez aparecem acima, e a próxima aparece com o nome e "ainda não aberta". Não há botão que mexa na aula:
só "Como jogar", "Dicas" e "Fechar". Nada fica guardado com o nome do aluno.

Desenho da janela:

```
┌─ Minhas atividades ─────────────────────────────────────┐
│ [bandeira] Aula 6.1 · Natural ou cultural                │
│            Você já fez esta atividade.                   │
│ [luneta]   Aula 6.1 · Os planos, do mirante   AGORA      │
│            Do mirante, use a luneta para achar coisas    │
│            perto, a meia distância e longe.              │
│            [x] Perto: 2 de 5   [ ] Meia distância 0 de 5 │
│ [relógio]  Aula 6.2 · Linha do tempo do vale             │
│            Próxima atividade. Ainda não aberta.          │
│                                                          │
│ [ Como jogar ]   [ Dicas ]                    [ Fechar ] │
└──────────────────────────────────────────────────────────┘
```

## 1. O que o menu complementa

O menu não ensina conteúdo novo. Ele serve às atividades do vale que já existem (6.1, 6.2 e 6.3 no 6º ano; E2 e
E4b no EM) e às que vierem, cada uma com o seu cartão.

- Problema que resolve: em 19/12/2026 o professor notou que as atividades supunham que o aluno já soubesse o que
  fazer. A janela "Como jogar", a lista e o livro de dicas resolveram isso dentro de uma atividade. Falta ao aluno
  ver onde ela fica na sequência da aula, o que já passou e o que vem.
- Quem usa: o aluno do 6º ano e o do EM, no computador ou no celular, durante o encontro ao vivo.
- Confusões que o menu quer evitar:
  1. O aluno não sabe se terminou e fica parado, ou acha que terminou antes da hora.
  2. Fecha a janela "Como jogar" sem ler e não acha mais a instrução.
  3. Esquece que existe o livro de dicas.
  4. Perde o fio entre uma atividade e a seguinte ("o que a gente está fazendo agora?").

## 2. Mapa pedagógico

| Necessidade do aluno | O que ele faz | O que o menu mostra | Confusão que evita | Como fica visível |
|---|---|---|---|---|
| Saber o que fazer agora | Toca no mapa da barra | O cartão da atividade aberta, em destaque, com a frase do que fazer | 2: perdeu a instrução | O cartão aberto tem a cor da atividade e a palavra AGORA |
| Saber se terminou | Olha o próprio progresso | As mesmas caixas da lista à direita, dentro do cartão aberto ("Perto: 2 de 5") | 1: parou cedo ou cedo demais | Caixa marcada em verde para o que já fez |
| Pedir ajuda sem esperar o professor | Toca em "Dicas" ou "Como jogar" | Abre o livro de dicas ou a janela "Como jogar" da atividade aberta | 3: esqueceu as dicas | Os dois botões ficam sempre no pé da janela |
| Ligar uma atividade à outra | Olha os cartões de cima e de baixo | As que ele já fez e a próxima, na ordem das aulas | 4: perdeu o fio | "Você já fez esta atividade." e "Próxima atividade. Ainda não aberta." |

Testes de validação:

1. **Dá para vencer sem entender?** Não há vitória no menu. Ele não mostra respostas: a frase diz o que fazer, nunca
   o que é certo. As caixas são as mesmas da lista à direita, que já não dá a resposta (na linha do tempo, o que falta aparece como `?`).
2. **O erro é tentador?** Não se aplica: o menu não pede escolha. O risco é o aluno ficar na janela em vez de jogar;
   por isso ela abre por cima do vale, fecha num toque e não tem nada para clicar além de três botões.
3. **Vocabulário:** o das atividades e do caderno (primeiro plano, segundo plano, plano de fundo, várzea, terraço). No
   EM, o do EM.
4. **O fim devolve para a aula?** O cartão de uma atividade terminada repete a frase de conclusão que o aluno viu.
5. **Geografia correta?** Só repete textos já conferidos das atividades.
6. **6º ano em 30 segundos?** Uma janela, uma atividade em destaque, três botões.

## 3. Como funciona

- **Abrir:** o item "Minhas atividades" fica na barra de todos os alunos, depois do livro de dicas. Clique com o
  botão esquerdo (no celular, toque) abre a janela; outro toque ou "Fechar" fecha. Quem tem o privilégio professor
  continua com o `/aula`; jogando sozinho, recebe o item também, para conferir o que o aluno vê.
- **Cartões que aparecem:** as atividades que o aluno já fez, a aberta agora e a próxima, na ordem das aulas. As
  outras não aparecem. Antes da primeira atividade, só a primeira aparece, como próxima.
- **"Você já fez":** o mod guarda no mundo só a lista das atividades que o professor já abriu, sem nome de
  ninguém. `/restaurar` não apaga essa lista; um comando novo do professor, `/zerar_atividades`, apaga (por exemplo,
  ao começar com outro aluno no mesmo mundo). As aulas são particulares, então essa lista é a do aluno daquele
  mundo.
- **Progresso do aluno:** só na atividade aberta e só enquanto ela está aberta, como hoje. Vem da mesma lista à
  direita (`A.guias[etapa].lista`), então cada atividade nova ganha o cartão do aluno sem código a mais.
- **Botões:** "Como jogar" (o mesmo que `/ajuda`), "Dicas" (abre ou fecha o livro, como o item da barra) e "Fechar".
- **Durante a cheia e a chuva forte:** a janela abre, mas não pausa nada; o aviso da cheia continua no alto da tela.

Comandos novos do professor: `/zerar_atividades`. Teste para as capturas: `/teste_atividades <nome>` abre a janela
como um aluno a veria.

## 4. Ambientação e arte

- Mesmo desenho do `/aula`: fundo azul-escuro, cartões com a faixa de cor e o ícone de cada atividade (os ícones são
  itens do Mineclonia e do mod, já usados no `/aula`).
- Cores: uma por aula, iguais no `/aula` e no menu do aluno: 6.1 azul, 6.2 amarelo, 6.3 laranja (decisão de
  19/12/2026). O verde fica só para o que está aberto ou feito; antes, a 6.1 era verde e se confundia com isso, e as
  duas atividades da 6.3 tinham cores diferentes.
- O item da barra usa o mapa vazio do Mineclonia (`mcl_maps_map_empty.png`), só como desenho: não liga o mapa do
  jogo nem o minimapa.
- Texto branco sobre o fundo fixo, amarelo para o título e verde para o que foi feito, como no `/aula`.

## 5. 6º ano × EM

O texto troca com `/serie`, como o resto. Frases dos cartões:

| Atividade | 6º ano | EM |
|---|---|---|
| Natural ou cultural | Ande até as 11 torres. Em cada uma, finque a bandeira verde (a natureza fez) ou a laranja (as pessoas fizeram). | Visite os 11 marcos e marque cada elemento como natural (verde) ou cultural (laranja). |
| Os planos, do mirante | Do mirante, use a luneta para achar coisas perto, a meia distância e longe. | Do mirante, identifique com a luneta elementos do primeiro plano, do segundo plano e do plano de fundo. |
| Linha do tempo do vale | Visite o vale em 1890, 1925, 1975 e hoje. Ache com a luneta o que apareceu em cada época. | Compare o vale em quatro épocas e identifique as marcas de cada tempo na paisagem. |
| Onde fundar a vila? | No vale de antes da vila, escolha onde construir a sua casa, a sua estrada e a sua roça. Depois vem a chuva forte. | Escolha onde ocupar o vale (casa, via e roça) e observe as consequências de uma chuva intensa. |
| A cheia do rio | Na ponte, corra para onde você acha que a água da cheia não chega. | Antes da cheia, escolha um ponto fora do leito maior do rio. |

Na versão curta da L3, o cartão diz só "a sua casa" no lugar de "a sua casa, a sua estrada e a sua roça".

## 6. Aparelhos, duração e peso

- Celular: a janela usa a largura toda da tela, com até quatro cartões visíveis; botões com a mesma altura dos do
  `/aula`. Capturas no tamanho do computador (1360 × 745) e num tamanho de celular deitado.
- Duração: o aluno abre quando precisa; não ocupa tempo de aula.
- Peso: poucos kB de Lua e um número por atividade guardado no mundo. Sem imagem nova.
- Sem nome de aluno: o mundo guarda só quais atividades o professor abriu.

## 7. Decisões do professor (19/12/2026)

1. **Como abre:** um item na barra, ao lado do livro de dicas.
2. **O que aparece:** as atividades que o aluno já fez, a aberta e a próxima, sem as aulas futuras.
3. **Progresso:** guardado só durante a aula, como hoje. Guardar o progresso de cada aluno para a revisão fora da
   aula fica para quando se decidir a etapa B, porque o login costuma ser o nome do aluno.
4. **Ordem:** a fatia 1 entra depois da aprovação das capturas da L3 e antes da L5.

## 8. Como ficou na construção (fatia 1)

- As aulas são particulares (correção do professor em 19/12/2026): o cartão diz "Você já fez esta atividade.", e
  não "A turma já fez". A lista guardada no mundo vale para o aluno daquele mundo.
- O cartão aberto mostra só as caixas que dizem algo: um item ainda escondido (`[ ] ?`) não aparece, porque o
  placar da linha de cima ("Primeiro plano: 0 de 5") já conta o que falta.
- O mapa volta à barra sozinho se o aluno o perder (a cada segundo o mod confere), e não sai da mão ao soltar itens.
- O teste é `/teste_atividades`, que abre a janela para quem digitou; `/teste_atividades feitas 1,10,20` troca a
  lista das já feitas, para as capturas.

## 9. Fatias

1. **Modo aula:** item na barra, janela, cartões, "Você já fez", `/zerar_atividades`, `/teste_atividades`. Fecha
   com capturas no computador e no celular e a lista de comandos testados.
2. **Modo revisão (com a etapa B):** fora da aula, o aluno escolhe uma atividade e refaz sozinho. Depende da decisão
   sobre guardar o progresso e da solução já anotada para a cheia no servidor (`luanti-acesso-alunos.md`).
