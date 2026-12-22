"""Recortes das três folhas topográficas do IBGE para o Zoom de escalas (lab3d/web/experiencias/mapa).

Uso: python lab3d/referencias/ibge-florianopolis/preparar.py [--marcas]

As folhas "editoradas" do IBGE vêm em PDF no tamanho real do papel (1 ponto = 1/72 de polegada), então
1 cm medido no PDF é 1 cm da folha impressa. O script baixa as folhas que faltarem, recorta 16 x 12 cm de cada
uma em volta do mesmo lugar (a 100 pixels por centímetro de papel), recorta a escala gráfica impressa de cada
folha e grava os dados de posição em dados/folhas.json. Com --marcas, grava também cópias com cruzes nos dois
pontos da medida, para conferência (não vão ao ar).

Os dois pontos foram marcados à mão na folha 1:50 000 (Florianópolis, MI-2909-2): um ponto do tabuleiro da
Ponte Hercílio Luz, a uns 250 m da cabeceira do continente, e o sinal da Capela do Bom Jesus, em Coqueiros. A
distância entre eles na folha é 6,0 cm, que na escala 1:50 000 são 3 km. Nas outras folhas, a ponte foi
marcada à mão e a capela foi posta pelo mesmo deslocamento no terreno (2 597,5 m a oeste e 1 500,5 m ao sul),
dividido pela escala de cada folha.
"""
import json
import sys
import urllib.request
from pathlib import Path

import fitz  # PyMuPDF
from PIL import Image, ImageDraw, ImageOps

AQUI = Path(__file__).resolve().parent
SAIDA = AQUI.parents[1] / "web" / "experiencias" / "mapa"
FTP = "https://geoftp.ibge.gov.br/cartas_e_mapas/folhas_topograficas/editoradas/"
CM = 72 / 2.54          # pontos do PDF por centímetro de papel
PX_CM = 100             # pixels por centímetro de papel nos recortes
LARG, ALT = 16, 12      # recorte, em centímetros de papel

# deslocamento da capela em relação à ponte, no terreno, em metros (leste, sul)
DESLOC_M = (-2597.5, 1500.5)

FOLHAS = [
    {
        "id": "50mil", "denominador": 50000, "arquivo": "florianopolis29092.pdf",
        "caminho": "escala_50mil/florianopolis29092.pdf",
        "titulo": "Florianópolis, folha SG-22-Z-D-V-2 (MI-2909-2), 1:50 000",
        "edicao": "IBGE, primeira edição 1981, segunda impressão 1995",
        "ponte": (963.23 + 620.5 * CM / PX_CM, 534.92 + 624.9 * CM / PX_CM),
        "capela": (963.23 + 101 * CM / PX_CM, 534.92 + 925 * CM / PX_CM),
        "escala": (660, 1708, 975, 1745),
        # na imagem da escala gráfica (cm a partir do canto de cima à esquerda): o traço do zero, a posição de
        # cada traço da barra, em metros, e a inclinação da barra impressa (graus, para baixo à direita)
        "barra": {"zero_cm": (3.10, 0.83), "tracos": {1000: 5.06, 2000: 7.04, 3000: 9.015}, "inclinacao": 1.21},
    },
    {
        "id": "250mil", "denominador": 250000, "arquivo": "florianopolis524.pdf",
        "caminho": "escala_250mil/florianopolis524.pdf",
        "titulo": "Florianópolis, folha SG-22-Z-D (MIR-524), 1:250 000",
        "edicao": "IBGE",
        "ponte": (1243.6, 860.2),
        "escala": (860, 1393, 1230, 1430),
        "barra": {"zero_cm": (2.90, 0.90), "tracos": {5000: 4.88, 10000: 6.89, 20000: 10.88}, "inclinacao": 1.0},
    },
    {
        "id": "1milhao", "denominador": 1000000, "arquivo": "curitiba_sg22edt.pdf",
        "caminho": "escala_1000mil/curitiba_sg22edt.pdf",
        "titulo": "Curitiba, folha SG-22 da Carta Internacional do Mundo, 1:1 000 000",
        "edicao": "IBGE, terceira edição 2004",
        "ponte": (1677.2, 1292.5),
        "escala": (836, 1748, 1195, 1795),
        "barra": {"zero_cm": (0.875, 1.36), "tracos": {10000: 1.875, 50000: 5.87, 100000: 10.87}, "inclinacao": 0.0},
    },
]


def baixar(f):
    destino = AQUI / f["arquivo"]
    if not destino.exists():
        print("baixando", f["arquivo"])
        urllib.request.urlretrieve(FTP + f["caminho"], destino)
    return destino


def main(marcas=False):
    (SAIDA / "media").mkdir(parents=True, exist_ok=True)
    (SAIDA / "dados").mkdir(parents=True, exist_ok=True)
    dados = {"px_por_cm": PX_CM, "largura_cm": LARG, "altura_cm": ALT, "deslocamento_m": DESLOC_M, "folhas": []}
    for f in FOLHAS:
        pagina = fitz.open(baixar(f))[0]
        px, py = f["ponte"]
        # capela: marcada à mão na 1:50 000; nas outras, pelo deslocamento no terreno
        if "capela" in f:
            cx, cy = f["capela"]
        else:
            cx = px + DESLOC_M[0] * 100 / f["denominador"] * CM
            cy = py + DESLOC_M[1] * 100 / f["denominador"] * CM
        # o recorte fica centrado no meio do caminho entre os dois pontos, em todas as folhas
        mx, my = (px + cx) / 2, (py + cy) / 2
        x0, y0 = mx - LARG / 2 * CM, my - ALT / 2 * CM
        clip = fitz.Rect(x0, y0, x0 + LARG * CM, y0 + ALT * CM)
        img = pagina.get_pixmap(matrix=fitz.Matrix(PX_CM / CM, PX_CM / CM), clip=clip)
        im = Image.frombytes("RGB", (img.width, img.height), img.samples).resize((LARG * PX_CM, ALT * PX_CM),
                                                                                 Image.LANCZOS)
        nome = f"folha-{f['id']}.webp"
        im.save(SAIDA / "media" / nome, "WEBP", quality=82, method=6)

        def no_recorte(x, y):
            return (round((x - x0) / CM, 3), round((y - y0) / CM, 3))

        ponte_cm, capela_cm = no_recorte(px, py), no_recorte(cx, cy)
        if marcas:
            m = im.copy()
            d = ImageDraw.Draw(m)
            for (a, b) in (ponte_cm, capela_cm):
                a, b = a * PX_CM, b * PX_CM
                d.line([(a - 25, b), (a + 25, b)], fill=(0, 140, 0), width=3)
                d.line([(a, b - 25), (a, b + 25)], fill=(0, 140, 0), width=3)
            m.save(AQUI / f"conferir-{f['id']}.png")

        ex = fitz.Rect(*f["escala"])
        e = pagina.get_pixmap(matrix=fitz.Matrix(2 * PX_CM / CM, 2 * PX_CM / CM), clip=ex)
        ei = Image.frombytes("RGB", (e.width, e.height), e.samples)
        ei = ei.resize((round(ex.width / CM * PX_CM * 2), round(ex.height / CM * PX_CM * 2)), Image.LANCZOS)
        # a impressão escaneada da escala é cinza-claro: só os níveis são esticados, sem retoque
        ei = ImageOps.autocontrast(ei, cutoff=(0.5, 0))
        nome_e = f"escala-{f['id']}.webp"
        ei.save(SAIDA / "media" / nome_e, "WEBP", quality=88, method=6)

        dados["folhas"].append({
            "id": f["id"], "denominador": f["denominador"], "titulo": f["titulo"], "edicao": f["edicao"],
            "imagem": "media/" + nome, "ponte_cm": ponte_cm, "capela_cm": capela_cm,
            "escala": {"imagem": "media/" + nome_e, "largura_cm": round(ex.width / CM, 3),
                       "altura_cm": round(ex.height / CM, 3), "zero_cm": f["barra"]["zero_cm"],
                       "tracos": [{"metros": m, "x_cm": x} for m, x in f["barra"]["tracos"].items()],
                       "inclinacao": f["barra"]["inclinacao"]},
        })
        kb = (SAIDA / "media" / nome).stat().st_size / 1024
        print(f"{f['id']}: ponte {ponte_cm} cm, capela {capela_cm} cm, recorte {kb:.0f} KB")
    (SAIDA / "dados" / "folhas.json").write_text(json.dumps(dados, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main(marcas="--marcas" in sys.argv)
