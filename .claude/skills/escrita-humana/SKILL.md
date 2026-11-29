---
name: escrita-humana
description: Regras para escrever em português sem os vícios de texto gerado por IA catalogados pela Wikipédia (WP:SINAISDEIA). Usar sempre que for redigir ou revisar prosa para gente ler, como texto de jogo, instrução ao aluno, página de design, nota em notas/, README, mensagem de commit, descrição de PR ou resposta longa ao professor. Também quando o professor pedir para "humanizar", "tirar cara de IA" ou revisar um texto.
---

# Escrita humana

Base: o ensaio [Wikipédia:Sinais de texto gerado por inteligência artificial](https://pt.wikipedia.org/wiki/Wikip%C3%A9dia:Sinais_de_texto_gerado_por_intelig%C3%AAncia_artificial).
O inventário completo, com todas as expressões da página, está em `referencia.md`, nesta pasta.

O defeito de fundo é sempre o mesmo: trocar o fato concreto por uma frase genérica e grandiosa. "Inventor do
primeiro engate automático de trens" vira "um titã revolucionário da indústria". A regra que resolve quase tudo:
**diga o que aconteceu, com número, nome, lugar e data, e pare.**

## Como usar

1. Escreva o texto pensando no leitor real (aluno do 6º ano, aluno do EM ou o professor).
2. Passe as regras abaixo, uma por uma.
3. Rode o verificador no texto salvo:
   `python3 .claude/skills/escrita-humana/verificar.py <arquivo>` (ou `-` para ler da entrada padrão).
   Ele aponta linha e trecho. Cada aviso pede uma decisão, não uma troca automática por sinônimo: reescreva a
   frase.
4. Releia em voz alta. Se soar como folheto turístico, release de empresa ou redação de vestibular decorada,
   refaça.

## Regras

### 1. Conteúdo
- **Nada de importância inflada.** Fora: "papel crucial/fundamental/vital/decisivo", "marco", "momento
  decisivo", "ponto de virada", "legado duradouro", "marca indelével", "profundamente enraizado", "reflete
  tendências mais amplas", "preparando o terreno", "cenário em evolução", "serve como testemunho/lembrete".
  Se algo foi importante, mostre a consequência: "depois da barragem, a vazão do rio caiu 40% (ANA, 2019)".
- **Nada de comentário pendurado no fim da frase.** Corte o gerúndio avaliativo: ", destacando sua
  importância", ", garantindo...", ", refletindo...", ", contribuindo para...", ", fomentando...",
  ", sublinhando...". Se a relação de causa existe, escreva outra frase e diga qual é.
- **Nada de tom publicitário.** Fora: "vibrante", "rica tapeçaria", "rico patrimônio", "ostenta", "aninhado",
  "no coração de", "beleza natural deslumbrante", "gama diversificada", "renomado", "inovador", "compromisso
  com", "exemplifica", "de tirar o fôlego".
- **Relação dita com o verbo certo.** "Foi diretor", não "esteve associado à liderança". "Ensinou ciências", não
  "esteve ligada ao ensino de ciências". Evite "em conexão com", "em associação com", "associado a" quando há um
  verbo exato.
- **Nada de autoridade vaga.** Fora: "especialistas afirmam", "críticos argumentam", "observadores apontam",
  "diversas fontes", "relatórios do setor". Diga quem disse, onde e quando. Uma fonte é "uma fonte". Não ponha
  "como" antes de uma lista que já está completa.
- **Nada de fecho padrão.** Fora: "Apesar desses desafios...", "Desafios e perspectivas futuras", a frase
  otimista final, a especulação sobre o futuro.
- **Sem insistir em notoriedade ou cobertura.** Não liste quem falou do assunto, nem classifique as fontes
  ("publicações especializadas", "cobertura independente", "presença ativa nas redes sociais"). Conte o que as
  fontes informam.

### 2. Linguagem
- **Use "é", "são", "tem", "há".** Fora: "serve como", "ergue-se como", "funciona como", "atua como", "detém a
  distinção de ser", "conta com", "oferece" (no sentido de "tem"), "refere-se a" na primeira frase de uma
  definição. "O Cerrado é a savana mais rica em espécies do mundo", e não "O Cerrado se ergue como...".
- **Palavra simples.** "Usar", não "utilizar"; "morreu", não "veio a falecer"; "mudou-se", não "realocou-se";
  "tentou", não "empreendeu uma tentativa"; "escreveu", não "foi autor de".
- **Vocabulário de IA fora**, a não ser no sentido literal e quando for a palavra certa: crucial, fundamental
  (no sentido de "importante"; "ensino fundamental" pode), vital, decisivo, robusto, meticuloso, intrincado,
  complexidades, interação (abstrata), tapeçaria, testemunho, sublinhar, destacar, enfatizar, aprimorar,
  potencializar, fomentar, alavancar, angariar, valioso, duradouro, vibrante, mergulhar/aprofundar-se no tema,
  "análise aprofundada", "panorama", "cenário" no sentido abstrato (cenário de jogo pode), "chave" como adjetivo
  ("ponto-chave", "papel-chave"), "ressoa com", "alinha-se com", "percepções valiosas", "jornada", "navegar"
  (no sentido figurado), "desvendar", "um verdadeiro", "em suma".
- **Sem paralelismo negativo.** Fora: "não apenas X, mas também Y", "não é X, é Y", "não se trata de X, mas
  de Y", "nem X, nem Y, apenas Z", "Y em vez de X" usado como efeito. Se o leitor não cometeu o engano, não o
  corrija. Afirme direto.
- **Sem regra de três automática.** Duas qualidades bastam se forem duas. Três adjetivos seguidos, ou três
  frases curtas em escada, só quando os três itens existem e importam.
- **Frases de tamanho variado.** Misture frase curta com frase longa. Um texto em que todas as frases têm de 10 a
  20 palavras soa fabricado.
- **Pode repetir a palavra.** Não troque "o rio" por "o curso d'água", "o manancial", "o caudal" só para variar.
  Repetir o termo certo é mais claro, sobretudo para o 6º ano.
- **Qualificador honesto vale.** "Talvez", "muito", "em geral", "tende a" são marcas de gente. Afirmação
  categórica também, quando o dado sustenta: "foi a primeira", "é o único".

### 3. Falar com o leitor, não sobre o texto
- Sem conversa de assistente no texto entregue: "Aqui está...", "Espero que ajude", "Claro!", "Certamente!",
  "Ótima pergunta", "Você tem toda a razão", "Se quiser, posso...", "Me avise se...", "Há mais alguma coisa?".
- Sem anunciar o que vem: "Nesta seção, vamos explorar...", "A seguir, veremos...", "Vale ressaltar que",
  "É importante notar que", "Cabe destacar que".
- Sem resumo de fechamento: "Em resumo", "Em suma", "Em conclusão", "De modo geral", "Em síntese", seção
  "Conclusão" que repete o que já foi dito.
- Sem ressalva genérica sobre fontes: "com base nas informações disponíveis", "os detalhes são escassos", "não
  está amplamente documentado", "deve ser entendido como... e não como...", "não deve ser confundido com".
  Se falta dado, diga qual dado falta e onde procurou.
- Sem relatar o que não foi feito ("mantive", "preservei", "evitei", "garanti que") e sem atestar qualidade
  ("tom neutro", "mais claro e fluido", "em conformidade com as diretrizes"). Em commit e PR, diga o que mudou.
- Nunca deixar campo por preencher ("[nome da escola]", "[inserir data]").

### 4. Formatação e pontuação
- Títulos com maiúscula só na primeira palavra e nos nomes próprios: "Ciclo da água no vale", não "Ciclo Da Água
  No Vale".
- Negrito raro: no máximo um termo por bloco, e nunca em toda ocorrência da palavra.
- Prosa quando o assunto é prosa. Lista só para itens de verdade paralelos (passos, materiais). Evite o molde
  "**Título:** explicação" em todos os itens. Onde um modelo do lab já usa esse formato (como as perguntas de
  `notas/MODELO-DESIGN.md`), siga o modelo.
- Sem emoji como enfeite de título ou item. Sem linha `---` entre todas as seções. Sem tabela de duas linhas.
- Hierarquia de títulos sem pulo, sem repetir o título do documento, sem seção vazia que só abriga subseções.
- Aspas retas e consistentes no texto do repositório (" e '). Em texto final de jogo, siga o padrão já usado no
  projeto.
- **Travessão com moderação, sem fórmula.** Prefira vírgula, dois-pontos, parênteses ou ponto. Não use o
  travessão para criar suspense ("e então — tudo mudou"). Também não zere a pontuação: um texto só de vírgulas e
  pontos é o outro extremo do mesmo defeito.
- Nunca deixar resíduo de ferramenta: `oaicite`, `contentReference`, `turn0search`, `[cite: 1]`, `grok_card`,
  `【…†…】`, `[web:1]`, `:::writing`, `utm_source=chatgpt.com`.

### 5. Fontes
- Toda referência precisa existir e dizer o que o texto afirma. Livro com página; link que abre; DOI que leva ao
  artigo certo. Não inventar fonte para fechar parágrafo.

## O que não é defeito
A página lista falsos indícios. Não "corrija" isto: gramática correta, registro formal, um "além disso" isolado,
texto direto e sem enfeite, variante do português diferente da sua. O alvo são os padrões acima, não a boa
escrita.

## Exemplo

Antes:
> O Rio São Francisco desempenha um papel crucial na região, servindo como um verdadeiro testemunho da rica
> tapeçaria cultural do Nordeste. Não é apenas um rio, mas um símbolo de resistência, destacando a importância
> da água para as comunidades locais. Apesar dos desafios, segue inspirando gerações.

Depois:
> O Rio São Francisco nasce na serra da Canastra, em Minas Gerais, e deságua no Atlântico entre Alagoas e
> Sergipe. No semiárido, é um dos poucos rios que não secam na estiagem. Petrolina (PE) e Juazeiro (BA) irrigam
> fruticultura com a água dele. Com a vazão menor, o mar avança pela foz e salga poços em Piaçabuçu (AL).

O segundo texto é mais curto e diz mais. Num texto de aula, cada dado vai com a fonte.
