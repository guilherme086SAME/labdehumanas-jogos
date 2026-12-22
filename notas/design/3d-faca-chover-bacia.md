# Faça chover na bacia (caminho 2) · página de design

Situação (21/12/2026): **proposta, para o professor avaliar**. Nada programado. Nasce da conversa sobre o Faça chover:
com três faixas lado a lado, o aluno lê três terrenos separados, e não um lugar com usos misturados. O caminho 1
(três parcelas de teste, cada uma com rua, bueiro e córrego) foi construído e fica como está. Esta página descreve o
outro caminho: um terreno de verdade, em que mata, pasto e bairro dividem a mesma bacia e mandam água para o mesmo
arroio.

## Em cinco frases

Uma pequena bacia hidrográfica em bloco, com o relevo de um lugar real: mata no alto do morro, um pasto aberto na
meia encosta e um bairro asfaltado embaixo, junto ao arroio. O aluno toca no alto do morro e vê uma gota descer até
o arroio; toca do outro lado do divisor e a gota vai para outra bacia. Quando chove, a água escorre por cima do chão
na cor de cada cobertura e o arroio sobe na saída da bacia, onde fica uma rua que alaga. Para ver o que acontece
debaixo da terra, ele arrasta uma faca de corte pelo terreno: o bloco se abre naquele ponto e mostra a água
entrando fundo sob a mata, parando perto da superfície no pasto e não entrando sob o asfalto. No fim, ele muda o
uso de uma parte da bacia para a rua da saída não alagar, e as saídas tentadoras (canalizar o arroio, asfaltar o
pasto) mostram o problema indo para outro lugar.

Desenho da tela (computador):

```
┌──────────────────────────────────────────────────────────┐
│ título · selo "Chuva forte"               [+] [−] [Som]  │
│      mata ░░░ (morro)                    ┌─────────────┐ │
│        pasto ▒▒▒                         │ etapa 3 de 5│ │
│   ┃← faca de corte (arrastar)            │ frase       │ │
│        bairro ▓▓▓  ~~ arroio ~~> saída   │ [Chover]    │ │
│   corte aberto: solo, água descendo      │ hidrograma  │ │
│                                          └─────────────┘ │
└──────────────────────────────────────────────────────────┘
```

## 1. O encontro que a experiência complementa

O mesmo do Faça chover: **6.2 Transformações da paisagem**, cena 3 (impactos), e o **E4b** no EM. Os conceitos são os
mesmos (infiltração, escoamento superficial, erosão, assoreamento, impermeabilização, enchente). O que muda é a
escala: a **bacia hidrográfica**, palavra que o caderno usa e que as parcelas de teste não mostram. Habilidades: EF06GE04 (ciclo da água e escoamento no ambiente urbano e rural), EF06GE11; no EM,
EM13CHS304 e EM13CHS106 (o hidrograma).

Erros típicos que a versão atual não alcança:
- achar que a enchente da rua vem só da chuva que cai na rua, e não da bacia inteira;
- achar que o rio "é só o leito", sem ligação com as encostas;
- achar que canalizar ou retificar o arroio resolve a enchente (a água chega mais depressa à próxima rua).

## 2. Mapa pedagógico

| Conceito da aula | O que o aluno faz | O que acontece no mundo | Erro típico que o jogo provoca | Como o jogo mostra o erro |
|---|---|---|---|---|
| Bacia hidrográfica e divisor de águas | Toca em dois pontos do morro, um de cada lado da crista | Uma gota desce pelo caminho mais íngreme; uma chega ao arroio, a outra sai pelo outro lado do bloco | "Toda chuva do morro vai para o mesmo rio" | A segunda gota sai do bloco, e a crista acende como divisor |
| Infiltração por cobertura | Arrasta a faca de corte da mata para o pasto e para o bairro | O bloco se abre onde a faca está; a frente molhada desce fundo na mata, fica rasa no pasto e não existe sob o asfalto | "Debaixo da cidade tem água subindo" | No corte sob o bairro o solo continua seco; a água está toda por cima |
| Escoamento superficial e enchente na saída | Toca em "Chover forte" | A lâmina de água escorre mais grossa no bairro e no pasto; o arroio sobe e a rua da saída alaga | "A rua alagou por causa da chuva que caiu nela" | Um contador mostra de onde veio a água que chegou à saída: quanto da mata, do pasto, do bairro |
| Erosão e assoreamento | Olha o pasto e o arroio depois da chuva forte | Sulcos no pasto, água marrom descendo, um banco de areia no leito do arroio abaixo do pasto | "Asfaltar o pasto acaba com o problema" | Asfaltar some com o barro, mas o arroio sobe mais e a rua alaga mais |
| Soluções na bacia (no EM: soluções baseadas na natureza) | Muda o uso de uma área (reflorestar a margem, fazer parque no pasto, ampliar o bairro) ou canaliza o arroio | Chove de novo; o hidrograma da saída mostra a curva nova sobre a anterior | "Canalizar o arroio resolve" | A rua da saída seca, mas a água passa mais depressa e alaga um ponto mais abaixo, fora do bloco (seta e aviso na borda) |

Testes de validação:
1. Dá para vencer sem entender? Só se acerta a rua da saída mexendo no uso do solo da bacia; canalizar e asfaltar
   têm consequência visível.
2. O erro é tentador? Canalizar parece obra de verdade, e asfaltar tira a lama da frente do aluno.
3. Vocabulário da aula: bacia hidrográfica, divisor de águas, infiltração, escoamento, erosão, assoreamento,
   impermeabilização.
4. O fim devolve para a aula: a frase final liga o que acontece na rua com o que acontece no morro.
5. Geografia correta: relevo real (SRTM), coberturas tiradas de mapa real de uso do solo, Norte para −Z.
6. Clareza no 6º ano: uma ação por etapa; a faca de corte só aparece na etapa em que é usada.

## 3. Ciclo e etapas

1. **A bacia.** Duas gotas, uma de cada lado do divisor. A crista acende, e a área da bacia fica com a borda
   marcada.
2. **Chover.** Chuva comum; a água escorre por cima do chão, e o arroio sobe um pouco. Aposta antes: qual parte da
   bacia manda mais água para a saída?
3. **Abrir o terreno.** A faca de corte aparece; o aluno a arrasta e vê a água entrar (ou não) em cada cobertura.
   No 6º ano a faca anda numa linha só, de cima para baixo da bacia; no EM, gira também.
4. **Chover forte.** Sulcos no pasto, arroio barrento, rua da saída alagada; no EM, hidrograma da saída.
5. **Mudar a bacia.** Uma mudança por vez, chover de novo, comparar. Fecha com a pergunta e a frase final.

## 4. Ambientação e arte

- Relevo: SRTM, o mesmo caminho do Sol no céu e do Zoom de escalas. Candidato: um afluente pequeno do arroio
  Dilúvio, em Porto Alegre, com mata no morro, área aberta e bairro (a confirmar nos dados; a outra opção é um
  terreno sem nome, montado no Blender com a mesma forma de bacia).
- Coberturas: as classes do MapBiomas (mapa real de uso do solo, CC BY) definem onde fica mata, pasto e área urbana;
  em cada uma, as mesmas texturas e plantas CC0 da encosta de hoje (Poly Haven, ambientCG), e casas de pacote CC0
  (Kenney ou Quaternius) no bairro.
- O corte: o bloco é recortado por um plano que o aluno arrasta, e a face aberta é preenchida com as camadas do
  solo (as mesmas texturas de laterita, solo e rocha do bloco atual), com a água infiltrada escurecendo o solo por
  cima. É renderização (o mesmo recurso que o three.js usa para cortar modelos), não desenho.
- Luz e som: os da encosta atual.

## 5. 6º ano × EM

Mesma bacia e mesmas etapas. No 6º ano: sem números, a faca de corte numa linha só, o contador de origem da água
em três barras. No EM: hidrograma da saída com a curva anterior tracejada, contador em porcentagem, a palavra
"vazão", e a canalização com a explicação de deslocamento da cheia para jusante.

## 6. Celular, duração e peso

Duração de 8 a 10 minutos. Peso estimado de 6 a 8 MB (relevo, coberturas e casas), contra cerca de 4 MB da
encosta de hoje. O recorte da faca é leve; o risco no celular está na quantidade de plantas, que teria de ser
menor que na encosta. Trabalho estimado: duas a três sessões, mais do que o caminho 1.

## 7. Decisões para o professor

1. **Substituir ou somar.** Recomendo somar: a encosta de parcelas de teste (caminho 1) fica como primeira
   experiência de solos, e a bacia vira a continuação, ou entra no E4 (enchente em várias escalas). A outra opção é
   a bacia substituir a encosta no 6.2.
2. **Lugar real ou genérico.** Recomendo lugar real em Porto Alegre, pelo mesmo motivo do Sol no céu: o aluno
   reconhece o arroio. A outra opção é uma bacia sem nome, mais rápida de montar.
3. **A faca de corte.** Recomendo a faca móvel (o aluno arrasta). A outra opção é um corte fixo na frente do bloco,
   que é mais simples mas mostra só uma linha da bacia.
4. **A canalização.** Recomendo incluir como erro tentador, porque é a obra que as cidades mais fazem. A outra opção
   é deixar só a troca de uso do solo, mais curta.
