# Decisões do professor sobre os jogos

Formato: data · decisão · por quê.

- 28/11/2026 · Os jogos saem de dentro do caderno e viram uma **plataforma própria** ligada ao site, em
  `jogos.labdehumanas.com.br`. Cada encontro aponta para um jogo; no caderno, o lugar do jogo vira vídeo em motion
  graphics. · O aluno joga à parte, sozinho ou com o professor na aula.
- 28/11/2026 · Motor: **Godot 4** (antes, three.js). O peso deixou de ser restrição; a prioridade é a qualidade. Tem de
  rodar no navegador (celular e computador) e, depois, como aplicativo Android.
- 28/11/2026 · Primeiro modelo de jogo: **restaurar uma paisagem degradada**, com o funcionamento de *Terra Nil* como
  referência (nunca arte, nomes ou fases). "O vale contra a chuva" não foi aprovado.
- 28/11/2026 · Visual: chegar o mais perto possível de Terra Nil sem gastar dinheiro, com pacotes CC0 (Kenney,
  Quaternius, KayKit, texturas Poly Haven) e técnica (chão que se repinta, vegetação densa, vento, água, luz).
  Prova de visual em `projetos/prova-visual/`; quadros em `notas/quadros/`.
- 28/11/2026 · Repositório público `labdehumanas-jogos`, separado do site, publicado pelo GitHub Pages. O site só
  guarda os links. · O motor web do Godot (39,5 MB) passa do limite de 25 MB por arquivo da Cloudflare Pages e do
  anexo do claude.ai.
- 28/11/2026 · Pacotes baixados (CC0, versões gratuitas): Quaternius Stylized Nature MegaKit (Standard) e KayKit
  Forest Nature Pack (Free). Comparação na prova (`--pacote=kenney|quaternius|kaykit`, quadros `notas/quadros/c-*`):
  **Quaternius fica como padrão** (copas pintadas, árvores mortas em pé); KayKit ficou com cara de brinquedo. Do
  Quaternius, evitar TwistedTree, Clover_1 e Plant_7 (folhas roxas, azuis e vermelhas); a textura das folhas da
  TwistedTree é trocada pela verde no carregamento.
- 28/11/2026 · **O jogo conversa diretamente com a aula do segmento.** Cada jogo é modelado a partir do conteúdo do
  encontro: decisões e interações validadas pelo que a matéria cobra. "De nada adianta estar bonito e jogável se não
  conversa com a matéria." Página de design com mapa pedagógico obrigatório (`notas/MODELO-DESIGN.md`).
- 28/11/2026 · Peso: equilibrar qualidade e tamanho sem abrir mão do visual (Quaternius, animações, shaders). Medido
  no ar: o aluno baixa 42 MB (motor 10,2 MB comprimido, conteúdo 31,5 MB).
- 28/11/2026 · Peso otimizado sem perda visível (quadros `notas/quadros/o-*`): texturas em WebP (folhas, cascas e
  pedras 512 px; relevo fino das cascas 256 px; chão 1024 px) e exportação só do que o jogo usa. Conteúdo da prova:
  46,8 MB → 4,7 MB. Primeiro acesso: ~15 MB (motor 10,2 MB comprimido, guardado no aparelho para os próximos jogos).
