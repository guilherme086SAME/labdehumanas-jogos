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
| Elementos da paisagem (6.1) | `http://localhost:8766/experiencias/paisagem/panorama.html` (EM: `?etapa=paisagem-m`; `?pergunta=1..9` abre numa pergunta, `?depurar` expõe o estado no console) | `blender/scripts/paisagem_panorama.py` (panoramas e mapas) e `paisagem_movimento.py` (estrada e voos para `dados/movimento.json`); cena em `blender/cenas/paisagem.blend` |
| Zoom de escalas (6.9 e E10) | `http://localhost:8766/experiencias/mapa/?etapa=escala` (EM: `?etapa=escala-m`; `?cena=medida\|grafica\|...\|fim` avança sozinho, `?depurar` expõe as posições na tela) | `blender/scripts/escala_mesa.py` (mesa, régua e alfinetes) → `blender/cenas/escala-mesa.blend`; folhas em `referencias/ibge-florianopolis/preparar.py` |
| Faça chover (6.4 e E4b) | `http://localhost:8766/experiencias/chuva/` (EM: `?etapa=chuva-m`; `?cena=prever\|fraca\|fraca-fim\|forte\|forte-fim\|muito\|asfaltar\|bueiro\|consertado\|fim` avança sozinho; `?cam=x,y,z&alvo=x,y,z` só para ajustar o enquadramento) | `blender/scripts/chuva_encosta.py` (bloco-diagrama, coberturas, sombra dos cantos) → `blender/cenas/chuva-encosta.blend`; `chuva_arvores.py` (copas renderizadas para `blender/renders/`), `chuva_ceu.py` (céu nublado) e `chuva_sons.py` (laços de chuva) |
| O Sol no céu (6.6 e E8) | `http://localhost:8766/experiencias/sol/?etapa=sol` (6º ano) e `?etapa=sol-m` (EM) (`?cena=orla&hora=17.8` abre num momento; `?depurar` expõe o estado) | `blender/scripts/sol_planta.py` (OpenStreetMap para `dados/gasometro.json`), `sol_gasometro.py` (modelo e GLB), `sol_texturas.py`; horizonte por `sol_horizonte.py`. O aluno fica parado na orla e a vista gira com o Sol; o botão "Ver de cima" mostra o caminho do Sol por fora, com os pontos cardeais. Perguntas em `etapas.js`, mascote em `hu.js`, Terra vista do espaço em `terra.js` (tamanhos e distâncias fora de escala, inclinação do eixo real). Medidas e direção do Sol reais; só o tamanho dele está fora de escala (8,8° no céu; o real tem 0,5°). O terreno do Centro é plano, sem a subida real. Ruas, margem e prédios do mapa (ODbL); prédio sem altura no mapa recebeu de 2 a 4 andares; a maior parte das árvores, as palmeiras e os postes foi posta para compor |
| Chamado no mar (6.7 e E8), 4 etapas no 6º ano e 5 no EM | `http://localhost:8766/experiencias/globo/?etapa=coordenadas` (EM: `?etapa=coordenadas-m`; `?depurar` expõe o estado e `&de=3` começa na etapa 3) | `blender/scripts/globo_modelos.py` (avião e barco), `globo_texturas.py` (Terra e nuvens da NASA) e `globo_sons.py`. No globo, 1 unidade = 63,71 km e o avião está fora de escala; no mar, 1 unidade = 1 metro. Globo em `terra.js`, mar em `mar.js`, perguntas em `etapas.js` |
| Um mapa para o Hu (P-6.8-W4 e E7), 4 etapas no 6º ano e 5 no EM | `http://localhost:8766/experiencias/mapear/?etapa=mapear` (EM: `?etapa=mapear-m`; `?depurar` expõe o estado e `&de=3` começa na etapa 3) | `blender/scripts/mapear_modelos.py` (carros da Kenney e árvore da Quaternius) e o Gasômetro de O Sol no céu. 1 unidade = 1 metro. Cena e passagem para mapa em `orla.js`, símbolos, legenda e folha no chão em `folha.js`, Hu em `hu.js`, perguntas em `etapas.js` |

## Publicação

`python lab3d/publicar.py` copia para `docs/lab3d/` só o que o navegador carrega (lista no começo do script).
Depois do push, as experiências ficam em `https://jogos.labdehumanas.com.br/lab3d/experiencias/<nome>/`. Para
conferir a cópia antes do push, o servidor `site` (porta 8767) serve a pasta `docs/`.

## Ensaio do caderno

Antes de mandar uma experiência para o caderno, abrir `http://localhost:8766/teste/caderno.html`. A página imita o
contrato do caderno (`_pacote-lab/docs/jogos/TECNICO.md`, seção 3): capa, toque, iframe com `?etapa=`, quadro de
`min(82vh, 720px)` com "Ampliar" no computador e tela inteira com "✕ Fechar a cena" no celular (até 700 px). Embaixo,
"O que o caderno recebeu" lista as mensagens `acerto` e `fim`, avisa se o nome do lab vier errado e mostra se
`window.pronto` chegou. Não guarda nada.

## Teste de integração (02/12/2026)

`web/teste/index.html` carrega `integracao.glb`, exportado de uma cena temporária do Blender, e confere: 4 objetos,
Norte em −Z, Leste em +X, cubo de 1,2 m com 1,2 m, propriedade `direcao` lida e animação de giro recebida.
