# lab3d

Experiências 3D de Geologia e Astronomia do Lab de Humanas: modeladas no Blender, exportadas em GLB e apresentadas
no navegador com three.js. Regras da frente em `CLAUDE.md`.

## Pastas

| Pasta | O que guarda |
|---|---|
| `blender/cenas/` | arquivos `.blend` de cada experiência (fonte) |
| `blender/scripts/` | scripts Python rodados no Blender. `exportar_glb.py` é a exportação padrão |
| `web/vendor/three-0.170.0/` | three.js local (build e addons), licença MIT ao lado |
| `web/componentes/` | peças comuns. `visualizador.js` monta o palco, a luz, a câmera e carrega GLB |
| `web/modelos/` | GLB exportados, um por modelo ou cena |
| `web/experiencias/<nome>/` | uma experiência: `index.html`, `<nome>.js`, `DESIGN.md`, `media/` |
| `web/teste/` | teste de integração Blender → GLB → three.js; `caderno.html`, ensaio de como o caderno abre a cena |
| `referencias/` | dados e fontes (relevo, mapas, efemérides) com crédito |

## Fluxo

1. Design aprovado (mapa pedagógico) em `notas/design/` ou em `web/experiencias/<nome>/DESIGN.md`.
2. Modelagem no Blender, salva em `blender/cenas/<nome>.blend`.
3. Exportação, no Blender:
   ```python
   import runpy
   m = runpy.run_path(r"C:/Users/Guilherme/Documents/labdehumanas-jogos/lab3d/blender/scripts/exportar_glb.py")
   m["exportar"]("<nome>")
   ```
4. Experiência em `web/experiencias/<nome>/`, carregando o GLB com `carregarModelo` do `visualizador.js`.
5. Conferência local: servidor `lab3d` (porta 8766, pasta `web/`), computador e celular.

## Convenções

- Blender: Norte = +Y, Leste = +X, alto = +Z. three.js: Norte = −Z, Leste = +X, alto = +Y. O exportador converte.
- 1 unidade = 1 metro, salvo escala declarada na experiência.
- Propriedades personalizadas do objeto no Blender chegam como `userData` no three.js (rótulos, dados, fontes).
- Animações feitas no Blender chegam como clipes e tocam pelo `AnimationMixer`.

## Experiências

| Experiência | Página local | Fonte no Blender |
|---|---|---|
| Anatomia da Terra | `http://localhost:8766/experiencias/anatomia-da-terra/` (EM: `?etapa=anatomia-m`) | `blender/scripts/anatomia_da_terra.py` → `blender/cenas/anatomia-da-terra.blend` |
| Projete o globo (E11) | `http://localhost:8766/experiencias/projecoes/?etapa=projecoes-m` (6º ano: `?etapa=projecoes`) | nenhuma: geometria calculada pelas fórmulas; dados em `referencias/natural-earth/preparar.py` |
| Elementos da paisagem (6.1), **em design** | quadros-chave: `http://localhost:8766/experiencias/paisagem/quadros.html?quadro=1` (1 a 6; EM: `&etapa=paisagem-m`) | `blender/scripts/paisagem_montar.py` (usa `paisagem.py` e `paisagem_objetos.py`); cena "Paisagem" |

## Ensaio do caderno

Antes de mandar uma experiência para o caderno, abrir `http://localhost:8766/teste/caderno.html`. A página imita o
contrato do caderno (`_pacote-lab/docs/jogos/TECNICO.md`, seção 3): capa, toque, iframe com `?etapa=`, quadro de
`min(82vh, 720px)` com "Ampliar" no computador e tela inteira com "✕ Fechar a cena" no celular (até 700 px). Embaixo,
"O que o caderno recebeu" lista as mensagens `acerto` e `fim`, avisa se o nome do lab vier errado e mostra se
`window.pronto` chegou. Não guarda nada.

## Teste de integração (02/12/2026)

`web/teste/index.html` carrega `integracao.glb`, exportado de uma cena temporária do Blender, e confere: 4 objetos,
Norte em −Z, Leste em +X, cubo de 1,2 m com 1,2 m, propriedade `direcao` lida e animação de giro recebida.
