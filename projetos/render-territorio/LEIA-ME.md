# Render do Território em Alerta

Gera os quadros fixos do vale para a página web do jogo (o jogo não usa Godot). Não é publicado.

Antes de rodar, copie os modelos do Quaternius Stylized Nature MegaKit (CC0) para `assets/q/`:
`cp ../../_pacotes/quaternius-stylized-nature/glTF/* assets/q/` (a pasta fica fora do Git por ter 48 MB).

Quadros (a janela pode ser menor; a imagem sai sempre em 1344 × 896, pela mesma câmera):

    godot --path . --resolution 1008x672 -- --foto=../../notas/quadros/render-hoje.png
    godot --path . --resolution 1008x672 -- --foto=../../notas/quadros/render-replantio.png --cena=replantio
    (acrescente --papel para o acabamento de papel)

Cenas (`--cena=`): hoje, replantio, mata-ciliar, dragagem, expansao-agricola, urbanizacao, conservacao.
O vale é sorteado sempre do mesmo jeito: só a área da intervenção muda entre os quadros.

Cenas de teste e da Etapa 5:
- chuva-nua (T1) e chuva-mata (T2): a mesma encosta, mesma câmera, sob a mesma chuva.
- corte-assoreado (T3) e corte-fundo (T4): bloco-diagrama com camadas do solo, exagero vertical de cerca de 1,8 vez.
- esquema (T7): nascente nos morros, lavouras na encosta, cidade embaixo.
- pedra-alta, canal (T6), parques, cidade-chuva (T5, ruas molhadas com água barrenta na sarjeta e bueiros).
- Cartas verticais: --tam=896x1344 com --cena=parques (C7) ou --cena=canal (C8).

A cidade usa o Quaternius Downtown City (CC0): copie `../../_pacotes/quaternius-downtown/Exports/glTF (Godot)/`
(Building_*, Prop_Drain, Prop_ManholeCover) e `../../_pacotes/quaternius-downtown/Textures/T_*.png` para
`assets/cidade/` (fora do Git, como `assets/q/`).
