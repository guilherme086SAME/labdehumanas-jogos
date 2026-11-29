# Teste do visual de maquete (Entregas)

Quadros em `notas/quadros/m-maquete-*.png`. Só um teste de estilo, não é o jogo.

Os modelos (Quaternius Downtown City MegaKit, CC0, versão Standard gratuita) não vão para o Git (63 MB de texturas
brutas). Para refazer: extrair o pacote em `_pacotes/quaternius-downtown/` e copiar para `assets/downtown/` os arquivos
`Building_Large_2`, `Building_Medium_2_001`, `Building_Small_1` e `Prop_Planter_Single` (`.gltf` e `.bin`) com as
texturas `T_*.png` que eles citam.

Rodar: `godot --path projetos/maquete-teste -- --foto=arquivo.png [--yaw=graus] [--dist=m] [--elev=graus]`.
