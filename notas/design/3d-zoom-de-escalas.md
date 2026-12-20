# Zoom de escalas (P-6.9-W5 e E10) · página de design

Situação (20/12/2026): **aprovada com as quatro recomendações da seção 7**, com uma troca: o lugar passou de Porto
Alegre para **Florianópolis**, porque o IBGE não tem folha 1:50 000 nem 1:250 000 de Porto Alegre (o RS foi
mapeado pelo Exército, na DSG). Medida: **Ponte Hercílio Luz → Capela do Bom Jesus (Coqueiros), 6,0 cm na folha
1:50 000 = 3 km**. Construída: `lab3d/web/experiencias/mapa/` (6º ano `?etapa=escala`, EM `?etapa=escala-m`),
quadros em `lab3d/web/experiencias/mapa/quadros/`.
Acabamento de 21/12/2026: mesa de cartógrafo (luz de luminária, papel com margem, bússola e luminária da Poly Haven,
abertura com a câmera descendo) e terreno debaixo de cada folha, com imagem Sentinel-2 e relevo SRTM (exagero de
3 vezes), aberto pelo botão "Terreno" a partir da escala gráfica. Registro em `notas/DECISOES.md`.
Frente: `lab3d` (Blender → imagens e GLB → three.js no navegador). Endereços previstos, pelo contrato do caderno:
`?etapa=escala` (6º ano) e `?etapa=escala-m` (1ª série do EM), na pasta do motor do mapa.

## Em cinco frases

O aluno abre uma folha de mapa de verdade, do IBGE, de um lugar real, com a escala impressa no canto. Ele finca
dois alfinetes, um na Ponte Hercílio Luz e outro na Capela do Bom Jesus, e uma régua na tela mede quantos centímetros da folha há entre eles.
Com a escala gráfica, conta quantos trechos cabem nessa reta, e depois escolhe a distância real entre quatro
opções; cada opção errada mostra no mapa o tamanho que ela teria. Em seguida, afasta o mapa: o mesmo lugar aparece
em folhas de escala cada vez menor, a cidade vira um ponto, e ele vê que o número de baixo cresce enquanto o
detalhe some. No fim, amplia a folha como numa fotocópia e descobre qual das duas escalas continua certa.

Desenho da tela (celular deitado e computador):

```
┌──────────────────────────────────────────────────────────┐
│ [1] frase: "Finque um alfinete na ponte."                 │
│                                                          │
│          [2] a folha do mapa (arrasta e aproxima)        │
│              ● alfinete    ─────── régua    ● alfinete    │
│                                                          │
│ [3] escala da folha: 1:50 000 e a barra de 0 a 2 km       │
│ [4] botões: Medir · Afastar · Ampliar a folha             │
│ [5] contador: passo 2 de 5                               │
└──────────────────────────────────────────────────────────┘
```

## 1. O encontro que a experiência complementa

- Encontro: **6.9 Escala**, 6º ano (eixo Cartografia, conteúdo "Escala cartográfica"); no EM, o **E10** (escala
  cartográfica, "6.9 com a conta montada"). Pelo plano do caderno, entra depois da cena da redução proporcional.
  O Luanti "Cem metros a pé" vem antes: lá o aluno andou 107 m e viu a linha reta de 65 m. Aqui ele mede a linha
  reta num mapa de verdade.
- O que a aula deve ensinar (o texto da 6.9 ainda vai ser reescrito; base em `notas/caderno/fundamento-L7-L8.md`):
  - escala é a relação entre a distância no mapa e a distância real;
  - a escala numérica é uma fração: 1:50 000 quer dizer que 1 cm no mapa vale 50 000 cm, ou 500 m, no terreno;
  - a escala gráfica é uma régua dividida em trechos, com o valor real de cada trecho;
  - escala grande mostra área pequena com muito detalhe; escala pequena mostra área grande com pouco detalhe;
  - a régua do mapa mede a linha reta, não o caminho.
- BNCC (texto oficial conferido no documento do MEC, 20/12/2026):
  - **EF06GE08**: "Medir distâncias na superfície pelas escalas gráficas e numéricas dos mapas."
  - EM, **EM13CHS106**: "Utilizar as linguagens cartográfica, gráfica e iconográfica [...] para se comunicar,
    acessar e disseminar informações, produzir conhecimentos, resolver problemas [...]."
- Questões que o aluno vai enfrentar: as do caderno da 6.9 (a definir) e, no EM, o tipo mais cobrado no ENEM e
  na UFRGS: converter centímetros do mapa em quilômetros, comparar duas escalas e dizer o que acontece com a escala
  numérica quando o mapa é ampliado ou reduzido numa cópia.
- Erros típicos (a tabela de distratores do pacote do caderno, seção 4, já traz os três primeiros):
  1. Errar a conversão por um zero: 20 km ou 200 m no lugar de 2 km.
  2. Multiplicar e esquecer de converter centímetros em quilômetros (200 km, ou "200 000").
  3. Achar que 1:1 000 000 é escala maior que 1:50 000, porque o número é maior.
  4. Achar que a escala numérica continua valendo depois de ampliar o mapa numa cópia.
  5. Achar que a distância medida no mapa é a que se anda (já visto no Luanti; aqui só retomado).

## 2. Mapa pedagógico

| Conceito da aula | O que o aluno faz | O que acontece na tela | Erro típico | Como a experiência mostra o erro | Habilidade / questão |
|---|---|---|---|---|---|
| Distância no mapa | Finca um alfinete em cada ponto (ponte e igreja da folha) | Uma régua graduada em centímetros **da folha** liga os dois. Ela aumenta e diminui junto com o mapa, então a medida não depende do tamanho da tela | — | — | EF06GE08 |
| Escala gráfica | Arrasta a barra de escala recortada da própria folha para cima da reta e solta | A barra encaixa no alfinete da esquerda e os trechos acendem um por um ("1 km, 2 km, 3 km") | Contar os trechos e esquecer o valor de cada um | O total só aparece com a unidade: "3 trechos de 1 000 m" | EF06GE08 |
| Escala numérica | Lê "1:50 000" no canto, vê a conta e escolhe a distância real entre 3 km, 30 km, 300 m e 300 km | A certa acende a reta verde e diz: "6 cm × 50 000 = 300 000 cm = 3 000 m = 3 km" | 1 e 2 | 300 m desenha um círculo que nem chega à capela; 30 km, um círculo que passa da borda da mesa; 300 km "nem cabem na mesa: seriam 6 metros de papel". A frase diz qual conversão faltou | EF06GE08; distratores do pacote |
| Escala grande × escala pequena | Toca em "Afastar" três vezes | O mapa troca de folha, do mesmo lugar: 1:50 000, 1:250 000, 1:1 000 000. A barra de escala muda de valor, a ponte some, a cidade vira um ponto | 3 | Depois do último afastamento: "Qual destas escalas é maior?", com 1:50 000, 1:1 000 000 e "são iguais, só muda o papel". O erro devolve o aluno à folha 1:50 000 ao lado da de 1:1 000 000, com a mesma ponte nas duas | EF06GE08; EM13CHS106 |
| Escala gráfica × numérica numa cópia | Toca em "Ampliar a folha" (a folha dobra de tamanho, como numa fotocópia a 200%) | A barra de escala cresce junto com o mapa; o "1:50 000" impresso no canto continua o mesmo | 4 | "A régua agora marca 12 cm. Qual escala ainda serve?" Quem escolhe a numérica vê a conta dar 6 km, o dobro dos 3 km | EF06GE08; ENEM e UFRGS |
| Linha reta × caminho (retomada do Luanti) | Lê a frase final | — | 5 | "A régua mede a linha reta; o caminho pelas ruas é mais longo, como no vale." (o destaque da estrada em amarelo saiu: pintar sobre a folha seria desenhar no mapa) | — |

No EM, os mesmos passos com três mudanças:
- a conta aparece montada e o aluno completa as lacunas: 6 cm × 50 000 = 300 000 cm = 3 km. Cada lacuna errada
  tem sua explicação, e 0,3 km e 30 km desenham o círculo, como no 6º ano;
- no passo de afastar, a folha 1:250 000 abre ao lado da 1:50 000, com a mesma reta medida nas duas (6 cm e
  1,2 cm), e a pergunta "qual está na escala maior?" traz a generalização cartográfica na resposta;
- a pergunta da cópia pede a nova escala numérica: 1:25 000 (distratores 1:100 000 e 1:50 000).

Testes de validação:

1. **Dá para vencer sem entender?** Não. A distância real só fecha com a escolha certa, e as três erradas são os
   erros de conversão mais comuns. O passo da cópia exige saber qual escala acompanha o mapa.
2. **O erro típico é tentador?** Sim: 20 km e 200 m têm os mesmos algarismos da certa, e "número maior, escala
   maior" é a intuição de quem não domina a fração.
3. **Vocabulário da aula:** escala, escala gráfica, escala numérica, distância real, escala grande, escala
   pequena. No 6º ano, "escala grande" vem com "mostra pouca área e muito detalhe" na mesma linha.
4. **O fim devolve para a aula:** frase final com as palavras do conteúdo; mensagem `fim` com acertos e com os
   erros cometidos (qual conversão faltou, se escolheu a escala menor como maior).
5. **Geografia correta:** folhas reais do IBGE, com a fonte na tela; as distâncias saem das coordenadas das
   folhas, conferidas antes de entrar. Nenhum número é inventado: a reta da cena 1 só é escolhida depois de medida
   na folha de verdade (o "2 km" acima é o exemplo do pacote).
6. **Entende em 30 segundos?** Uma frase por vez, um botão aceso por vez; o aluno começa só com o alfinete.

## 3. Ciclo, progressão e fases

Cinco passos, cada um com uma ação:
1. **Medir:** finca os dois alfinetes; a régua mostra os centímetros da folha.
2. **Escala gráfica:** encaixa a barra trecho por trecho.
3. **Escala numérica:** escolhe a distância real entre quatro opções.
4. **Afastar:** três folhas do mesmo lugar e a pergunta "qual escala é maior?".
5. **Ampliar a folha:** a cópia a 200% e a pergunta "qual escala ainda serve?".

Erro não trava: a frase explica, o aluno tenta de novo e o erro fica registrado para o professor.

## 4. Ambientação e arte necessária

Nada é desenhado à mão nem gerado: o mapa é o próprio mapa real.
- **Mapas:** folhas topográficas do IBGE nas escalas 1:50 000, 1:250 000 e 1:1 000 000, que cobrem o mesmo
  lugar (o IBGE oferece as folhas "editoradas" em PDF, JPG e PNG). Antes de usar, conferir o termo de uso das
  folhas e pôr o crédito na tela.
- **Recorte:** `lab3d/referencias/ibge-florianopolis/preparar.py` baixa os PDFs do IBGE, recorta 16 × 12 cm de
  cada folha no tamanho real do papel, centrado entre a ponte e a capela, e recorta a escala gráfica impressa. O
  Krita acabou desnecessário: o recorte e o ajuste de níveis saem do script, sem retoque.
- **Folhas usadas:** Florianópolis SG-22-Z-D-V-2 (MI-2909-2), 1:50 000, IBGE 1981; Florianópolis SG-22-Z-D
  (MIR-524), 1:250 000; Curitiba SG-22 da Carta Internacional do Mundo, 1:1 000 000, IBGE 2004.
- **Blender:** a mesa onde a folha fica, a régua e os alfinetes, modelados com medida real (régua escolar de 30
  cm, alfinete de mapa) e exportados em GLB; a luz da mesa e a sombra dos alfinetes dão a sensação de folha de
  papel. As folhas viram textura de um plano com o tamanho exato do papel, para que 1 cm na régua seja 1 cm da
  folha impressa.
- **three.js:** aproximar e afastar, arrastar a barra, trocar de folha com esmaecimento.
- **Som:** os sons de interface da Kenney (CC0) já usados no Projete o globo.

## 5. 6º ano × EM

| | 6º ano | EM |
|---|---|---|
| Conta | aparece pronta na resposta certa | o aluno completa as lacunas |
| Afastar | três folhas em sequência | duas folhas lado a lado, mesma reta medida nas duas |
| Cópia | "qual escala ainda serve?" | "qual é a nova escala numérica?" (1:25 000) |
| Vocabulário | escala grande "mostra pouca área e muito detalhe" | escala grande e pequena, generalização cartográfica |

## 6. Celular, duração e peso

- Alfinetes e barra com área de toque de pelo menos 44 px; aproximar com dois dedos ou com botões + e −.
- Duração: 6 a 8 minutos.
- Peso: três folhas em WebP (cerca de 1,5 MB no total, recortadas no tamanho do lugar escolhido), GLB da mesa e
  da régua abaixo de 0,5 MB. Dentro do limite de 6 MB do contrato.

## 7. Decisões para o professor

1. **Lugar do mapa.** (Decidido: Florianópolis; ver a situação no alto.) Recomendei **Porto Alegre** (Guaíba e centro), porque as aulas são no RS, a enchente de
   2024 volta no EM (E4, enchente em várias escalas) e o mesmo mapa serve aos dois. Outras opções: um lugar
   neutro do Brasil, ou um lugar diferente para cada aluno (mais trabalho, um mapa por aluno).
2. **Os dois pontos da medida.** Recomendo dois lugares que aparecem na folha 1:50 000 e que o aluno reconhece
   (por exemplo, uma ponte e uma igreja ou um estádio), escolhidos depois de abrir a folha de verdade.
3. **A mesa em 3D.** Recomendo a folha sobre a mesa, com régua e alfinetes modelados no Blender. A outra opção é a
   folha solta na tela, sem mesa, mais leve e mais rápida de fazer.
4. **O passo da cópia (ampliar a folha) também no 6º ano?** Recomendo que sim, só com a pergunta "qual escala
   ainda serve?", sem a conta.
