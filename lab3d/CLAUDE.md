# lab3d · laboratório de experiências 3D de Geologia e Astronomia

Esta pasta é uma frente separada dos jogos. **Aqui não se usa Godot.** As instruções do `CLAUDE.md` da raiz sobre
Godot, `projetos/` e exportação web valem só para os jogos; o resto (português do Brasil, arte só CC0 ou foto real,
nada gerado por IA, geografia correta, 6º ano e EM, contraste, skill `escrita-humana`) vale aqui também.

## Arquitetura

1. **Blender** (`D:\blender.exe`, versão 5.3): modelagem, materiais, texturas, animação e montagem das cenas.
2. **MCP do Blender**: o Claude roda Python no Blender aberto (`execute_blender_code`) e vê o resultado (`look`).
3. **GLB** (glTF binário): o que sai do Blender, sempre por `blender/scripts/exportar_glb.py`.
4. **three.js 0.170, local** (`web/vendor/three-0.170.0/`, sem CDN): renderização e interação no navegador, na
   mesma versão e no mesmo padrão das cenas do site.
5. **JavaScript em módulos, sem build**, como o site (HTML puro com `importmap`). React só se o professor decidir.

## Regras desta frente

- Não mexer em `projetos/`, `docs/` nem em arquivos dos jogos Godot.
- Sem geração de imagem ou de modelo 3D por IA (no MCP, `generate_3d`, `generate_image`, `generate_video` e
  `generate_gaussian_world` estão fora). Modelos e texturas: feitos à mão no Blender, ou pacotes CC0 (Quaternius,
  Kenney, Poly Haven), ou dados reais (relevo SRTM/IBGE, mapas da NASA, USGS) com fonte.
- No Blender: Norte = +Y, Leste = +X, alto = +Z, 1 unidade = 1 metro. O GLB chega ao three.js com Norte = −Z.
  Astronomia usa escala declarada no LEIA-ME da experiência (ex.: 1 unidade = 1000 km), nunca implícita.
- Materiais só com Principled BSDF e texturas de imagem (o que o glTF leva). Efeitos de luz, água e atmosfera em
  shader no three.js.
- Antes de modelar uma experiência: página de design aprovada pelo professor, com o mapa pedagógico
  (`notas/MODELO-DESIGN.md`).
- Nunca alterar ou apagar o que o professor tem aberto no Blender sem pedir. Testes em cena temporária, removida
  no fim.
- Formato das atividades (etapas, cartões, janela, texto): `notas/PADRAO-ATIVIDADES.md`. Vale para toda atividade nova.
- Conferir no navegador (computador e celular) antes de mostrar: `preview_start` com a configuração `lab3d`.
