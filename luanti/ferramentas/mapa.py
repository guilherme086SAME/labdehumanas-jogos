"""Planta de conferência do vale (vista de cima), feita a partir de mapa_topo.txt.

Uso: python mapa.py <mapa_topo.txt> <saida.png>
Serve só para conferir a montagem; não é arte do jogo.
"""
import sys
from PIL import Image

CORES = {
    "W": (60, 110, 200), "T": (30, 90, 40), "P": (190, 160, 100), "F": (220, 200, 60),
    "S": (130, 130, 130), "A": (225, 210, 160), "G": (120, 180, 80), "X": (255, 0, 0),
    "B": (200, 60, 60),
}

def main(entrada, saida):
    with open(entrada, encoding="utf-8") as f:
        x1, z1, x2, z2 = map(int, f.readline().split())
        linhas = [l.split() for l in f.read().splitlines() if l.strip()]
    w, h = x2 - x1 + 1, z2 - z1 + 1
    img = Image.new("RGB", (w, h))
    alt = [[int(c[1:]) for c in l] for l in linhas]
    for j, l in enumerate(linhas):
        for i, c in enumerate(l):
            r, g, b = CORES.get(c[0], (255, 0, 255))
            # sombreamento simples pelo desnível com o vizinho do noroeste
            if i > 0 and j > 0:
                d = alt[j][i] - alt[j - 1][i - 1]
                k = max(-40, min(40, d * 12))
                r, g, b = (max(0, min(255, v + k)) for v in (r, g, b))
            img.putpixel((i, j), (r, g, b))
    # grade de 32 m e eixos x=0 / z=0
    for i in range(w):
        for j in range(h):
            x, z = x1 + i, z1 + j
            if x == 0 or z == 0:
                img.putpixel((i, j), (255, 255, 255))
            elif x % 32 == 0 or z % 32 == 0:
                r, g, b = img.getpixel((i, j))
                img.putpixel((i, j), (r // 2 + 60, g // 2 + 60, b // 2 + 60))
    img = img.resize((w * 3, h * 3), Image.NEAREST)
    img.save(saida)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
