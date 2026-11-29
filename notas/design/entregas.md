# Entregas no bairro · página de design (rascunho)

Rascunho de 29/11/2026, revisado depois das respostas do professor: só orientação e localização, sem lugar vivido, e
sem a arte da Kenney (infantil demais). Título provisório. Nada se programa antes de o professor aprovar o mapa
pedagógico. Referências e fontes em `referencias.md`.

O aluno é o despachante de uma empresa de entregas e vê o bairro como uma **maquete**. Cada encomenda chega com uma pista
de direção ("a padaria fica a leste da praça e ao sul da escola"). Ele escolhe a casa, e o veículo de entrega percorre as
ruas até lá: se a escolha estiver errada, o aluno vê o caminho errado acontecer. A maquete gira com os dedos, e a rosa dos
ventos gira junto: aí aparece a diferença entre "esquerda e direita", que muda com a câmera, e "leste e oeste", que não
muda. Errar só devolve a encomenda e gasta um pouco do dia. É outro gênero, outro cenário e outro ritmo que "Restaurar o
vale", o Detetive e o Navegador: brinquedo calmo de raciocínio espacial, com visual sóbrio.

## Em cinco frases (versão mínima da primeira missão)

1. Você vê um bairro de cima, como uma maquete. **Meta:** entregar todos os pacotes.
2. Chega um pacote com uma pista simples: "A casa azul fica **ao lado da praça**".
3. Você **toca na casa** que acha certa.
4. O veículo vai até lá. Se acertou, a luz acende. Se errou, o pacote volta e o dia avança um pouco.
5. Entregou todos? O dia termina.

**Na tela (4 coisas):** a maquete (câmera fixa); a pista com um ícone; o número de entregas; o botão de ouvir a pista de novo.
**Nos primeiros 30 segundos:** a primeira pista aponta uma casa a ver; uma seta pisca nos marcos ("praça").
**Entra depois, uma regra por missão:** missão 2, girar a maquete e a rosa dos ventos; missão 3, direção em cardeais e
colaterais; missão 4, quadrículas ("C-4"); missão 5, escala.
**Visual:** peças baixas e simples, ruas legíveis, cor só nas casas-alvo. Os prédios altos do teste escondem as ruas.
Princípios e teste em `principios-de-clareza.md`.

## 1. O encontro que o jogo complementa

**Pendente: depende do professor.** O briefing do 6.7 (Localização) e do E8 (Orientação e localização) chega no começo
da próxima semana. Do caderno só há o 6.6 (Orientação). O escopo é só orientação e localização.

## 2. Mapa pedagógico (provisório)

| Conceito (a confirmar com o caderno) | O que o aluno faz | O que acontece no mundo | Erro típico que o jogo provoca | Como o jogo mostra o erro |
|---|---|---|---|---|
| Pontos cardeais e colaterais | Segue pistas em cardeais e colaterais | O veículo vai na direção indicada | Cardeal no lugar do colateral | O veículo para na casa vizinha e a entrega volta |
| **Esquerda e direita × cardeais** (referencial) | Gira a maquete e vê a rosa dos ventos girar | "À esquerda" muda com a câmera; "leste" não | **Tratar "à esquerda" como "oeste"** | Depois de girar a maquete, a casa "à esquerda" já não é a do oeste; o jogo mostra as duas |
| Localização relativa | Acha a casa pela relação com dois pontos de referência | Uma pista só aponta várias casas; duas pistas se cruzam em uma | **Usar uma pista só** | Várias casas atendem à pista; só uma recebe a encomenda |
| Coordenadas em quadrículas (índice de ruas) | Acha o endereço no índice (por exemplo "C-4") | O cursor vai à quadrícula | Trocar letra por número | O veículo vai a uma quadrícula de outro bairro |
| Escala | Mede a distância no mapa e estima o tempo | O dia avança conforme a distância | Ler a escala errada | O dia acaba antes de a entrega chegar |

Testes de validação:
1. **Dá para vencer sem entender?** O dia tem um número de entregas; errar gasta tempo, então tentar todas as casas faz o
   dia acabar. A pontuação também depende de acertar de primeira.
2. **O erro típico é tentador?** "À esquerda" parece o jeito natural de entender a pista. Ao girar a maquete, ela muda
   de casa, com resultado visível.
3. **Vocabulário da aula:** rosa dos ventos, cardeal, colateral, localização relativa, coordenadas, escala. A lista final
   sai do caderno.
4. **O fim devolve para a aula:** a frase final usa as palavras do caderno e o relatório lista os erros.
5. **Geografia correta:** Norte = −Z, Leste = +X, 1 unidade = 1 metro.

## 3. Ciclo, progressão e fases

**Um dia de entregas (8 a 10 min), cinco a seis encomendas:**
1. **Receber a encomenda.** Chega o pacote com uma pista de direção.
2. **Explorar.** Gira e aproxima a maquete com os dedos. A rosa dos ventos acompanha. Casas e ruas reagem ao toque (luz,
   som curto), como nos brinquedos calmos *Tiny Glade* e *Hidden Folks*.
3. **Entregar.** Toca na casa escolhida. O veículo percorre as ruas até lá. Se for a certa, a luz da casa acende e o
   pacote some. Se errar, o veículo para, a encomenda volta e o dia avança.
4. **Fechar o dia.** Um mapa do dia mostra as rotas feitas, e a frase final liga as entregas ao que o aluno usou.

**Progressão.** Cada fase muda a pista e acrescenta uma ferramenta.
1. **Marcos e esquerda e direita:** sem rosa dos ventos.
2. **Cardeais e colaterais:** a rosa dos ventos aparece e gira com a câmera.
3. **Índice de ruas:** pistas em coordenadas de quadrícula ("C-4").
4. **Escala:** a régua do mapa para estimar distância e tempo.
5. **EM:** mapas urbanos com graus e coordenadas.
Quem repete vê encomendas diferentes no mesmo bairro, em ordem sorteada.

**Por que jogar de novo:** terminar o dia com tempo de sobra, completar todas as entregas na primeira tentativa, abrir
outros bairros (cidade, vila, porto).

## 4. Ambientação e arte necessária

- **Visual de maquete:** peças modulares em materiais neutros (madeira, gesso, papelão) sob luz fixa de cima, com
  profundidade de campo suave (tilt-shift). Só as casas-alvo e a rosa dos ventos têm cor. É um visual de maquete de
  arquiteto, adulto, feito por renderização (nunca desenho).
- **Arte CC0 candidata (nenhum modelo da Kenney):** Quaternius, **Downtown City MegaKit** (mais de 300 peças modulares;
  parte livre em CC0, estilo de quarteirões norte-americanos, a verificar) ou **Medieval Village MegaKit** (CC0, peças
  modulares). Árvores e plantas do **Stylized Nature MegaKit**, já aprovado. Nenhum pacote CC0 brasileiro conhecido: as casas
  saem da montagem das peças modulares, e o cenário é dito como fictício.
- **Veículo de entrega e objetos de rua:** a buscar no Quaternius (e, se faltar, Poly Pizza, CC0).
- **Sem personagens:** a casa reage (luz, porta) em vez de aparecer uma pessoa. Se algum dia forem necessárias pessoas, o
  Quaternius tem Universal Base Characters e animações (CC0); o estilo é "stylized" e precisa ser visto antes.
- **Som:** motor, pacote, campainha, rua ao fundo, passarinhos. Poucas palavras; símbolos na tela.
- **Luz:** manhã, meio-dia e fim de tarde marcam o avanço do dia.

**Antes de adotar um pacote:** a sessão do PC precisa abrir o pacote e conferir se o visual realmente é sóbrio na
maquete; a pesquisa não consegue julgar o estilo.

## 5. 6º ano × EM

| | 6º ano | EM |
|---|---|---|
| Pistas | Marcos e direções simples (8 direções) | Cardeais, graus, coordenadas |
| Ferramentas | Rosa dos ventos e quadrículas | Escala, coordenadas geográficas, plantas |
| Fecho | Frase final do caderno | Pergunta no formato de vestibular sobre o mapa do bairro |

## 6. Celular, duração e peso

Tela deitada. Gestos de arrastar e pinça (já usados na prova de visual); toque nas casas. Modo leve: menos objetos e
sem profundidade de campo. Dia de 8 a 10 min. Peso estimado: 3 a 5 MB, o mais leve dos jogos 3D.

## Riscos e perguntas

- **Visual:** o estilo "maquete" precisa ser testado em quadro (`--foto`) antes de qualquer decisão.
- **Sem tela de erro dura:** errar só gasta tempo. Precisa de teste para que não vire tentativa e erro.
- **Para a sessão do PC:** a rotação da câmera já existe na prova de visual; a rosa dos ventos girando junto é nova.

## Teste do visual de maquete (29/11/2026, quadros `m-maquete-geral.png` e `m-maquete-perto.png`)

Feito pela sessão do PC com o Downtown City MegaKit (gratuita): prédios em gesso e madeira clara, ruas em papelão cinza,
quadras em placa clara, tábua de madeira e cor só nas duas casas-alvo (azul e amarela), com luz alta e desfoque de
miniatura.

**Lido pela sessão de design:**
- **O aspecto adulto foi atingido.** A maquete é sóbria, a cor só nos alvos funciona e o desfoque lembra miniatura.
- **Os prédios altos atrapalham o jogo.** São blocos de 8 a 10 andares. Ao girar a câmera, escondem as ruas e os
  alvos atrás deles, justamente o que o aluno precisa ver. Proponho prédios baixos (2 a 4 andares) ou câmera mais alta e
  mais perpendicular ao chão.
- **Não parece um bairro brasileiro.** É um centro norte-americano. A página já diz que o cenário é fictício; se o
  professor quiser casas e sobrados mais comuns por aqui, é preciso outro pacote.
- **As ruas ficaram só uma faixa cinza.** Faltam marcações (faixas, calçadas, nomes) para o índice de ruas e para pistas
  como "na esquina da praça". Praça, escola e rio, que servem de pontos de referência, não existem no pacote.
- **As peças de rua do pacote ficaram manchadas** com o material neutro, e a sessão do PC recortou as ruas como faixas.

**Decisão do professor:** seguir com este pacote com esses ajustes, ou testar outro (Medieval Village)?

## 7. Decisões para o professor


**Fechadas em 29/11/2026:** o visual de maquete (materiais neutros, cor só nos alvos) segue **para teste**: a sessão do PC
renderiza um quadro (`--foto`) com o pacote candidato e o professor decide depois de ver. A ordem dos jogos está
em `plataforma.md`.

**Abertas:**
1. Quando o briefing chegar, refaço o mapa pedagógico.
