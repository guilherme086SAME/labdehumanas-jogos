# Folhas topográficas do IBGE (Zoom de escalas)

Fonte: IBGE, folhas topográficas editoradas, em
`https://geoftp.ibge.gov.br/cartas_e_mapas/folhas_topograficas/editoradas/`. O IBGE permite reproduzir com a
fonte citada; o crédito aparece no painel da experiência.

| Arquivo | Folha | Escala | Edição |
|---|---|---|---|
| `escala_50mil/florianopolis29092.pdf` | Florianópolis, SG-22-Z-D-V-2 (MI-2909-2) | 1:50 000 | primeira edição 1981, segunda impressão 1995 |
| `escala_250mil/florianopolis524.pdf` | Florianópolis, SG-22-Z-D (MIR-524) | 1:250 000 | IBGE |
| `escala_1000mil/curitiba_sg22edt.pdf` | Curitiba, SG-22 da Carta Internacional do Mundo | 1:1 000 000 | terceira edição 2004 |

`python lab3d/referencias/ibge-florianopolis/preparar.py` baixa os PDFs (não vão para o Git, 30 MB cada), recorta
16 × 12 cm de cada folha no tamanho real do papel, centrado entre a Ponte Hercílio Luz e a Capela do Bom Jesus, e
recorta a escala gráfica impressa. Saídas em `web/experiencias/mapa/media/` e `web/experiencias/mapa/dados/folhas.json`.
Com `--marcas`, grava `conferir-*.png` com uma cruz em cada ponto, para conferir a posição à vista.

A textura da mesa é a Fine Grained Wood, da Poly Haven (CC0), em `_pacotes/polyhaven/`.
