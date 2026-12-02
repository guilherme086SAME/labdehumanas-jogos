# Anatomia da Terra · página de design

Fatia 1 construída em 02/12/2026, a pedido do professor, antes da aprovação do mapa pedagógico. O mapa abaixo é
proposta e precisa ser conferido com o caderno.

Em cinco frases: o aluno vê a Terra inteira, com o Brasil de frente. Ele puxa para fora um pedaço do hemisfério
norte e enxerga as cinco camadas no corte. Tocando no corte, a sonda mostra profundidade, estado, temperatura,
pressão e densidade daquele ponto. A missão pede a única camada líquida, e o manto, que muita gente acha que é lava,
é a resposta errada mais tentadora. No fim, a crosta volta à escala real e quase some.

Tela: globo, painel da etapa (à direita no computador, embaixo no celular), selo da escala da crosta, rótulos no
corte e régua de profundidade.

## 1. O encontro que a experiência complementa

- Encontro / tópico: pendente (falta o conteúdo do caderno).
- O que a aula ensina: pendente.
- BNCC provável: EF06CI11 (Ciências, 6º ano: identificar as camadas que estruturam o planeta e suas
  características). Conferir se o caderno de Geografia usa outra.
- Erros típicos considerados: o manto é magma líquido; o centro da Terra é líquido porque é o mais quente; a crosta é
  grossa; já se cavou até o manto.

## 2. Mapa pedagógico (proposta)

| Conceito da aula | O que o aluno faz | O que acontece no mundo | Erro típico que provoca | Como mostra o erro |
|---|---|---|---|---|
| A Terra tem camadas | Arrasta a cunha para fora | O corte mostra cinco camadas com nome | Achar que o interior é uniforme | As fronteiras aparecem como linhas escuras, cada camada com cor e brilho próprios |
| Temperatura, pressão e densidade crescem com a profundidade | Toca em duas camadas | A sonda marca o ponto e o painel mostra os valores | Achar que só a temperatura muda | Os três números sobem juntos; a régua mostra onde o ponto está |
| Só o núcleo externo é líquido | Toca na camada que acha líquida | Acerto: frase sobre o campo magnético | Manto como lava; núcleo interno líquido por ser o mais quente | Cada camada errada tem a sua explicação (pressão, rocha sólida que flui devagar) |
| A crosta é muito fina | Troca para escala real | A crosta vira um risco | Achar a crosta grossa; achar que já se furou até o manto | Comparação com a casca do ovo e o poço de Kola (12,3 km, 35% da crosta) |

## 3. Etapas

1. Abrir a Terra (arrastar ou botão).
2. Descer com a sonda em duas camadas.
3. Encontrar a camada líquida (EM: a que barra as ondas S).
4. Ver a crosta em escala real.

Próxima fatia proposta: ondas sísmicas. Um terremoto num ponto da superfície, as ondas P e S atravessando as
camadas e a zona de sombra das ondas S, que é como sabemos que o núcleo externo é líquido.

## 4. Visual

- Superfície: NASA Blue Marble Next Generation com topografia e batimetria (domínio público).
- Corte: cor de cada camada mais o brilho de incandescência calculado pela temperatura do ponto (shader). O manto
  se move devagar e o núcleo externo gira mais rápido (líquido); crosta e núcleo interno ficam parados.
- Modelo feito no Blender por script (`lab3d/blender/scripts/anatomia_da_terra.py`), com os raios do PREM.

## 5. 6º ano × EM

`?etapa=anatomia` (6º ano) e `?etapa=anatomia-m` (EM). No EM a pressão aparece em GPa, os textos falam de
litosfera, astenosfera, zona de transição e das descontinuidades de Mohorovičić, Gutenberg e Lehmann, e a etapa 3
pergunta pelas ondas S.

## 6. Dados e fontes

- Fronteiras (35, 660, 2.891 e 5.150 km), densidade e pressão: PREM, Dziewonski e Anderson (1981), Physics of the
  Earth and Planetary Interiors, 25, p. 297-356.
- Temperatura no núcleo interno: Anzellini e outros (2013), Science, 340, p. 464-466 (cerca de 6.000 K na fronteira
  do núcleo interno). As outras temperaturas profundas são estimativas com margem de centenas de graus.
- Crosta: 35 km é a média continental (7 km sob o oceano, até 70 km sob cordilheiras).
- Poço de Kola (SG-3, Rússia): 12.262 m em 1989.

## 7. Peso

GLB 2,8 MB (geometria e textura de 2048 px), three.js local. Abaixo do orçamento de 6 MB.

## 8. Decisões para o professor

- Conferir o mapa pedagógico com o conteúdo do encontro.
- Aprovar a próxima fatia (ondas sísmicas).
