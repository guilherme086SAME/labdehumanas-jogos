# Jogos do lab de humanas

Jogos de Geografia e História que complementam as aulas do Extraclasse ([labdehumanas.com.br](https://labdehumanas.com.br)).
Publicados em **https://jogos.labdehumanas.com.br** (GitHub Pages, pasta `docs/`).

## Estrutura

| Pasta | O que é |
|---|---|
| `projetos/<jogo>/` | projeto Godot 4.7 de cada jogo (fonte) |
| `docs/` | o que vai ao ar: vitrine (`index.html`), um jogo exportado por pasta, `CNAME` |
| `docs/capas/` | capa de cada jogo na vitrine (render da própria cena) |
| `notas/` | decisões, páginas de design e quadros revisados |

## Fluxo

1. Ideia e página de design aprovadas pelo professor (`notas/`).
2. Construção no Godot, em `projetos/<jogo>/`.
3. Exportação web: `godot --headless --path projetos/<jogo> --export-release "Web"` (sai em `docs/<jogo>/`).
4. Commit e envio: o GitHub Pages publica sozinho.
5. O site e o caderno só apontam para `https://jogos.labdehumanas.com.br/<jogo>/`.

## Regras do lab que valem aqui

- Arte só de pacotes livres (Kenney, Quaternius, KayKit, Poly Haven: CC0) ou foto real com crédito. Nada desenhado por
  código nem gerado por IA.
- Geografia correta (Norte = −Z, Leste = +X, 1 unidade = 1 metro).
- 6º ano: uma ação por vez, instrução curta, apoio visual.
- Funciona no celular, no Android e no computador.

## Créditos

- Godot Engine (MIT).
- Quaternius, Stylized Nature MegaKit (CC0), em `projetos/*/assets/quaternius/`.
- Kay Lousberg, KayKit Forest Nature Pack (CC0), em `projetos/*/assets/kaykit/`.
- Kenney Nature Kit e Starter Kit (CC0), em `projetos/*/assets/kenney/`.
- Texturas Poly Haven (CC0): cracked_red_ground, brown_mud_02, leafy_grass, forest_floor.
