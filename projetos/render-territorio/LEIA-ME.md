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
