# O terreno vira bairro (P-6.5-L4) · página de design

Situação (19/12/2026): **construída, esperando a aprovação das capturas** (`notas/quadros/luanti/vale-110` a
`vale-121`). A página e as seis decisões foram aprovadas como recomendadas. O que mudou na construção está na
seção 8.

## Em cinco frases

O aluno chega a uma cópia do vale da aula onde, ao lado da vila, há um terreno de terra vazio, dividido em 8 lotes
marcados com estacas. O professor chama um agente por vez (`/agente moradores`, `estado`, `empresa`, `movimento`) e o
aluno recebe as ferramentas daquele agente: as casas e a praça, a rua e a escola, o mercado e o estacionamento, a
faixa do posto de saúde. Ele anda até o terreno e constrói, e a lista à direita mostra quanto do terreno cada agente
mudou, quantos toques usou, o preço do m² (ilustrativo) e quantas famílias moram ali. Na vez da empresa, o
estacionamento cabe na praça que os moradores fizeram ou num lote do fundo, e a linha amarela diz quem ganha e quem
perde. No fim, a pergunta "o que o bairro mostra?" leva à conclusão do caderno: "Muita gente muda o lugar, mas cada
um com um poder diferente."

Desenho da tela do aluno:

```
┌──────────────────────────────────────────────────────────┐
│ [1] frase: "Você é o Estado. Abra a rua e faça a escola." │
│                                  [2] lista: Moradores 3 lotes│
│ [3] dicas (livro, se abrir)          Estado: rua e escola │
│                  (o terreno)         m²: R$ 140 (ilustr.) │
│                                      Famílias: 3          │
│        [4] barra: as peças do agente e o livro de dicas   │
└──────────────────────────────────────────────────────────┘
```

## 1. O encontro

- Encontro: **6.5 Trabalho, atividades econômicas e paisagens** (tópico id 3), 6º ano; no EM, o E3. Entra depois
  da Cena 3 ("Quem transforma"). Pelo pacote do caderno, o laboratório "Quem transforma o bairro" (Cena 4) sai
  quando esta atividade estiver pronta, e no lugar dele entram capturas do bairro depois de cada agente
  (`6-5_agente0_vazio.jpg` a `6-5_agente4_movimento.jpg`; no EM, `6-5m_agente0.jpg` a `6-5m_agente6.jpg`).
- O que a aula ensina (texto do caderno, `notas/caderno/PACOTE-SESSAO-MODELOS.md`, tópico id 3):
  - Cena 1: "As pessoas constroem casas, abrem ruas, plantam alimentos, criam indústrias e modificam os ambientes
    onde vivem." As imagens mostram a mesma sequência desta atividade: terreno vazio, os moradores, o Estado e as
    empresas, o bairro cresce.
  - Cena 2: "As transformações podem acontecer lentamente, ao longo de muitos anos, ou rapidamente, em pouco
    tempo."
  - Cena 3: "O Estado constrói estradas, escolas e hospitais; as empresas instalam fábricas e estabelecimentos
    comerciais; os moradores constroem casas e organizam seus bairros; os trabalhadores realizam atividades que
    produzem bens e serviços. Os movimentos sociais também podem lutar por moradia, transporte, preservação
    ambiental e melhores condições de vida."
  - Termos: transformação espacial, agente produtor do espaço, trabalho, Estado, empresa, movimento social,
    infraestrutura.
  - EM, Cena 3: "Esses agentes não possuem o mesmo poder de decisão. [...] a produção do espaço é também produção
    de desigualdades: determinados grupos concentram recursos e oportunidades, enquanto outros enfrentam
    segregação, precariedade de infraestrutura e maior exposição a riscos ambientais." Termos a mais:
    proprietários fundiários, promotores imobiliários, valorização imobiliária, segregação socioespacial, técnica.
- BNCC (pelo pacote do caderno): EF06GE06 e EF06GE07, paisagens transformadas pelo trabalho humano.
- Questões que vêm depois:
  - 6º ano, pergunta rápida 1: "Quem transforma o espaço de uma cidade?" (certa: vários agentes; distratores: "o
    governo, que decide como cada rua e cada bairro vai ser"; "as empresas").
  - 6º ano, pergunta rápida 3: "Uma praça vira estacionamento particular. O que dá para dizer?" (certa: "algumas
    pessoas ganham com a mudança e outras perdem"; distratores: "todos ganham"; "ninguém perde, porque o terreno
    continua no mesmo lugar").
  - 6º ano, exercício fixo 1: a prefeitura constrói uma escola; o agente é o Estado.
  - EM, perguntas rápidas 2 e 3: os agentes "têm recursos e capacidades de decisão desiguais" (distrator: "têm
    poder equivalente, pois todos votam"); o metrô valoriza a área (valorização imobiliária associada à
    infraestrutura; distrator: segregação).
- Erros típicos:
  1. Achar que só o governo transforma o espaço, ou só quem faz obra grande.
  2. Achar que toda mudança é boa para todos.
  3. Achar que o movimento social não transforma o espaço, porque não constrói.
  4. No EM, achar que todos os agentes têm o mesmo peso, ou que a valorização beneficia todos os moradores.

## 2. Mapa pedagógico

| Conceito da aula | O que o aluno faz | O que acontece no mundo | Erro típico que o jogo provoca | Como o jogo mostra o erro | Habilidade / questão |
|---|---|---|---|---|---|
| Os moradores constroem casas e organizam o bairro | `/agente moradores`: recebe 3 casas e a praça; anda até um lote e toca no chão, uma peça por vez | A casa aparece no lote; a praça vira um campinho com bancos. Lista: "Moradores: 4 lotes, 4 toques". Famílias: 3 | 1: "casa não conta, só obra grande muda o espaço" | Frase: "Cada casa mudou um lote. Os moradores constroem casas e organizam o bairro." A lista soma os lotes de cada agente | Cena 3; pergunta rápida 1 |
| O Estado constrói estradas e escolas (infraestrutura) | `/agente estado`: um toque na ponta do terreno abre a rua inteira; outro faz a escola | A rua asfaltada de 60 m aparece de uma vez, e a escola ocupa 2 lotes. O preço do m² sobe de R$ 80 para R$ 140 (ilustrativo) | 1: "o governo decide tudo" | O Estado mudou muito com 2 toques, mas a lista mostra que os outros também mudaram o terreno; o distrator volta na pergunta final | Exercício fixo 1; Cena 3 |
| Mudanças lentas e rápidas | Compara: 4 toques para 4 lotes dos moradores; 2 toques para a rua e a escola | A lista põe lado a lado lotes e toques de cada agente | — | Frase depois do Estado: "Os moradores mudaram o bairro devagar, casa por casa. A rua mudou tudo de uma vez." | Cena 2 |
| As empresas instalam lojas; nem toda mudança é boa para todos | `/agente empresa`: faz o mercado na rua e escolhe onde fica o estacionamento: na praça, ao lado do mercado, ou num lote do fundo, a 30 m | O mercado ocupa 2 lotes. Na praça, o campinho vira asfalto com vagas; no fundo, a praça fica | 2: escolher a praça, mais perto e já plana, porque "todos ganham" | Na praça: "Quem estaciona ganha. Quem jogava bola e descansava ali perdeu um espaço público." No fundo: "A praça ficou. O estacionamento ficou mais longe, e o bairro manteve o espaço de todos." | Pergunta rápida 3 |
| Os movimentos sociais lutam por melhores condições de vida | `/agente movimento`: anda até as 3 casas e toca na porta de cada uma (junta apoio); depois finca a faixa "Queremos um posto de saúde" na frente da escola | Com o apoio das 3 casas, a faixa sobe e o posto de saúde aparece num lote livre. Sem as 3, a faixa não sobe | 3: "o movimento não constrói, então não transforma" | Frase: "O movimento não levantou nenhuma parede, mas o posto existe porque os moradores se juntaram e reivindicaram." | Cena 3; pergunta rápida 1 |
| Os trabalhadores produzem bens e serviços | Nada a mais: em cada obra, a linha amarela diz quem fez o trabalho | "Pedreiros levantaram a escola"; "Operários asfaltaram a rua" | Confundir quem decide com quem trabalha | A frase separa quem decidiu (o agente) de quem trabalhou | Termo "trabalho" |
| Poder desigual (conclusão) | `/agente fim`: responde "O que o bairro mostra?" | Quatro opções; o painel conta quantas vezes cada uma foi escolhida | 1 e 2 | Cada opção errada tem a sua frase, com os números da lista | Conclusão do caderno |

Opções da pergunta final (6º ano):
- **Muita gente muda o lugar, mas cada um com um poder diferente** (certa);
- O governo decide como cada rua e cada bairro vai ser;
- As mudanças são boas para todos que moram no bairro;
- Só quem constrói muda o espaço.

**No EM**, depois do movimento, entram mais dois agentes e uma consequência:

| Conceito da aula | O que o aluno faz | O que acontece no mundo | Erro típico | Como o jogo mostra | Questão |
|---|---|---|---|---|---|
| Promotor imobiliário e valorização imobiliária | `/agente promotor`: toca em 2 casas dos moradores para comprá-las e ergue um prédio de 4 andares no lugar | O preço do m² sobe de novo. A lista mostra "Famílias antigas que ficaram: 1 de 3" | 4: "a valorização é boa para todos os moradores" | Frase: "A rua, a escola e o mercado valorizaram a terra. Quem pagava aluguel não acompanhou o preço e saiu." | Pergunta rápida 3 do EM |
| Proprietário fundiário | `/agente especulador`: cerca um lote vazio com a placa "Vende-se" e não constrói nada | Nada muda no lote; só o preço dele sobe na lista | Achar que o valor vem do que o dono fez | Frase: "Este lote valorizou sem nenhuma obra: com a rua, a escola e o mercado que os outros fizeram." | Termo "proprietários fundiários" |
| Segregação socioespacial e exposição a riscos | Nada a mais: ao fim, as 2 famílias que saíram aparecem morando na encosta sem mata, do outro lado do rio | Duas casas surgem na encosta, à vista do terreno | 4: achar que quem saiu escolheu sair | Frase: "Quem saiu foi para onde a terra era mais barata: a encosta sem mata, mais exposta a deslizamentos." | Cena 3 do EM; liga à L3 e à L5 |

Opções da pergunta final no EM: certa, "Os agentes produzem o espaço com poderes desiguais, e a valorização de um
lugar pode expulsar quem já morava nele"; distratores, "Os agentes têm poder equivalente, pois todos votam nas
eleições municipais", "A valorização imobiliária beneficia todos os moradores do bairro" e "A técnica define
sozinha a direção das mudanças".

Testes de validação:

1. **Dá para vencer sem entender?** Não há vencer: cada agente faz a sua parte e a lista mostra o resultado. A
   escolha da empresa e a pergunta final exigem o conceito, e o acaso acerta 1 em 4.
2. **O erro é tentador?** A praça fica ao lado do mercado, já plana e pronta; o lote do fundo fica a 30 m. Na
   pergunta final, "o governo decide" parece certo depois de ver a rua inteira aparecer com um toque.
3. **Vocabulário:** agente, Estado, empresa, moradores, movimento social, infraestrutura, trabalho; no EM,
   promotor imobiliário, proprietário fundiário, valorização imobiliária, segregação socioespacial.
4. **O fim devolve para a aula?** A frase de conclusão é a do caderno, e as opções erradas são os distratores das
   perguntas rápidas.
5. **Geografia correta?** Os papéis dos agentes são os do caderno. Os preços são ilustrativos e vêm marcados
   assim na lista; a ordem de grandeza (a infraestrutura valoriza a terra em volta) é a da pergunta do metrô.
6. **6º ano em 30 segundos?** Um agente por vez, duas a quatro peças por agente, frase de uma linha, "Como jogar",
   lista e dicas como nas outras atividades.

## 3. Ciclo e passos do professor

Precedentes, só pelo funcionamento: jogos de construir cidade (SimCity, Cities: Skylines) mostram o valor da terra
subindo em volta da infraestrutura; aqui o aluno não administra a cidade, ele faz o papel de um agente por vez e
vê o efeito de cada um.

1. `/agente`: abre a cópia e leva o aluno ao terreno vazio, com a janela "Como jogar".
2. `/agente moradores` → `/agente estado` → `/agente empresa` → `/agente movimento`, na ordem das imagens da Cena 1.
   Cada um troca as ferramentas da barra e a frase do alto. As peças do agente anterior ficam.
3. No EM: `/agente promotor` → `/agente especulador`.
4. `/agente fim`: a pergunta final e a conclusão do caderno.
5. `/restaurar` devolve o terreno vazio.

No `/aula`, um cartão da 6.5 com os passos em fila, como os outros; "Promotor" e "Especulador" com a dica "Só EM.".

## 4. Ambientação e arte

- Uma cópia do vale da aula em x = 7000, montada uma vez, como as da L3 e da L5.
- O terreno: um pedaço plano de terra batida ao lado da vila, no terraço, com 8 lotes de 10 × 15 m marcados por
  estacas e uma placa com o número. O lugar exato confiro no mapa antes de construir (decisão 6).
- As construções seguem as do vale: casas no mesmo modelo das casas da vila, escola, mercado, prédio e posto de
  saúde feitos com blocos do Mineclonia, como a capela e a biblioteca. A faixa é o estandarte do Mineclonia. Sem
  arte nova.

## 5. 6º ano × EM

O 6º ano faz os quatro agentes da Cena 3 e a pergunta final. O EM faz os mesmos quatro, mais o promotor e o
especulador, e vê as famílias irem para a encosta. A técnica (Cena 4 do EM) aparece só na frase da rua ("o asfalto
e as máquinas fizeram em semanas o que antes levava anos"); não ganha mecânica própria.

## 6. Aparelhos, duração e peso

- 6º ano: 10 a 12 min. EM: 15 min.
- Mesmo peso da L3: uma cópia a mais do vale, montada uma vez (cerca de 45 s na primeira abertura).

## 7. Decisões para o professor

1. **Ordem fixa dos agentes** (moradores, Estado, empresa, movimento), como nas imagens da Cena 1? Recomendo que
   sim: a lista só compara os agentes se todos fizerem a mesma sequência.
2. **A escolha do estacionamento** (praça ou lote do fundo) como o momento "quem ganha e quem perde", da pergunta
   rápida 3? Recomendo que sim.
3. **O movimento junta apoio em 3 casas** antes de fincar a faixa? Recomendo que sim: é o que mostra que a ação é
   coletiva.
4. **O preço na lista:** em R$ por m², marcado como ilustrativo (o pacote pede assim), ou um índice (100 no
   terreno vazio)? Recomendo R$ por m², com "ilustrativo" ao lado.
5. **No EM, as famílias que saem aparecem na encosta sem mata?** Recomendo que sim: liga a segregação ao risco,
   como a Cena 3 do EM, e conversa com a L3 e a L5.
6. **O lugar:** terreno ao lado da vila, numa cópia própria em x = 7000. Confiro o ponto exato no mapa e mostro
   numa captura antes de construir as peças.

## 8. O que mudou na construção

- **Lugar (decisão 6):** o terreno fica ao norte da vila, onde no vale da aula há pasto e mata, entre x = −70 e
  −32 e z = 72 e 134. É a continuação plana do terraço; o mod aplaina o chão e suaviza 8 m de borda até o relevo.
- **10 lotes de 12 × 11 m**, cinco de cada lado da trilha (a página previa 8 de 10 × 15 m). Cada obra ocupa um lote
  (escola e mercado também), porque na versão do EM chegam a nove usos ao mesmo tempo: 3 casas, praça, escola,
  mercado, posto, estacionamento num lote e o lote à venda.
- **O mercado vai num lote vizinho da praça** (do lado ou em frente, do outro lado da trilha). Num lote longe, não
  abre, e a linha amarela diz que o mercado quer ficar onde as pessoas passam. Assim a praça fica ao lado do
  mercado e o estacionamento nela é a escolha tentadora.
- **O posto** aparece no primeiro lote livre depois que a faixa chega à escola.
- **As famílias que saem (EM)** vão para duas casas na encosta oeste, uns 15 m acima do bairro, cada uma num
  trecho de terra sem mata (captura `vale-120`).
