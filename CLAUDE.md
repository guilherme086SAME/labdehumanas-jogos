# Jogos do lab de humanas · instruções para o Claude

Responder sempre em português do Brasil. Dono: professor Guilherme (aulas de Geografia e História, Extraclasse).
Tempo do professor é curto: cada entrega chega pronta e conferida, com quadros revisados.

## O que é este repositório

Plataforma de jogos separada do site, publicada em **https://jogos.labdehumanas.com.br** (GitHub Pages da pasta
`docs/`, DNS CNAME `jogos` na Cloudflare). O site e os cadernos de aula só apontam para cá. Decisões em
`notas/DECISOES.md`: ler antes de propor qualquer coisa.

| Pasta | O que é |
|---|---|
| `projetos/<jogo>/` | projeto Godot 4.7 (fonte) |
| `docs/` | **o que vai ao ar**: vitrine `index.html`, um jogo exportado por pasta, `capas/`, `CNAME`. Só entra aqui o que pode ser público. |
| `notas/` | decisões, páginas de design, quadros revisados |
| `_pacote-lab/` | cópia local do pacote do lab (docs antigos, vale em three.js, ferramentas); ignorada pelo Git, só referência |

## Fluxo de um jogo

1. **O jogo nasce da aula, não o contrário.** Partir do conteúdo do encontro (o que o caderno ensina, habilidades da
   BNCC, questões, erros típicos). Brainstorm com precedentes (jogos reais, só o funcionamento) → página de design no
   modelo `notas/MODELO-DESIGN.md`, com o **mapa pedagógico** (cada conceito da aula vira algo que o aluno faz; cada
   erro típico vira uma ação tentadora que dá errado de forma visível) → **aprovação do professor antes de programar**.
   Bonito e jogável sem conversar com a matéria não serve.
2. Construção em fatias jogáveis, com acabamento desde a primeira.
3. Revisão de quadros: `godot --path projetos/<jogo> --resolution 1280x720 -- --foto=<arquivo.png> --esperar=5`
   (o projeto salva a imagem e fecha; aceita `--dist`, `--yaw`, `--pivo=x,z`, `--plantar=x,z;x,z`, `--restaurar`).
   Abrir e olhar cada imagem antes de mostrar ao professor.
4. Exportação web: `godot --headless --path projetos/<jogo> --export-release "Web"` (sai em `docs/<jogo>/`).
5. Commit e push na `main`: o GitHub Pages publica sozinho.

Godot: `%LOCALAPPDATA%\Programs\Godot\Godot_v4.7.2-stable_win64_console.exe` neste PC (em outro aparelho, instalar a
mesma versão e os modelos de exportação). GitHub CLI: `C:\Program Files\GitHub CLI\gh.exe`.

## Regras do lab

- **Proibido desenho "estilo Paint"** e imagem gerada por código ou por IA (inclusive ferramentas de pixel art por IA).
  Arte = pacotes CC0 (Kenney, Quaternius, KayKit, texturas Poly Haven/ambientCG) ou foto real com crédito. Shaders de
  luz, água, vento e chão são renderização, não ilustração.
- Sem cartas, ligação de colunas ou caixas de classificação: o aluno age no mundo.
- Geografia correta: Norte = −Z, Leste = +X, 1 unidade = 1 metro; processos e dados reais, com fonte.
- 6º ano: uma ação por vez, instrução curta, apoio visual, erro explicado. EM: mesma mecânica, vocabulário de
  vestibular.
- Contraste nos temas claro e escuro; fundo fixo sempre com cor de texto fixa.
- Palavra proibida: "mangueira" (usar "mochila de água").
- Texto sem marcas de IA (sem metacomentário, resumos de fechamento, tríades vazias). Regras completas e
  verificador na skill `.claude/skills/escrita-humana/` (base: WP:SINAISDEIA).
- Rodar em navegador (celular e computador) e, depois, Android. Na web o Godot usa o renderizador Compatibility
  (sem SSAO, DOF, neblina volumétrica): conferir a versão web, não só a de computador.
- Commits com o e-mail noreply do GitHub (o repositório é público).
