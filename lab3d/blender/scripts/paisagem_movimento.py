"""Elementos da paisagem (6.1): dados do que se move no visor do panorama (web/experiencias/paisagem/panorama.js).

Os veículos da estrada e os urubus ficam fora do render do Cycles e são desenhados pelo visor, por cima da imagem,
do mesmo ponto de vista. Este script grava em dados/movimento.json, já em coordenadas do three.js (x = leste,
y = alto, z = sul; metros):
- o olho de cada ponto de observação (igual a PONTOS_VISTA em paisagem_panorama.py);
- a linha central da estrada, a cada 5 m, na altura do asfalto;
- os círculos dos urubus;
- a direção do sol.

Uso (Python com numpy, sem Blender): python paisagem_movimento.py
"""
import json
import math
import os
import runpy

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
P = runpy.run_path(os.path.join(AQUI, "paisagem.py"))
O = runpy.run_path(os.path.join(AQUI, "paisagem_objetos.py"))
SAIDA = os.path.join(AQUI, "..", "..", "web", "experiencias", "paisagem", "dados", "movimento.json")


def tres(x, y, z):
    return [round(float(x), 2), round(float(z), 2), round(float(-y), 2)]


def main():
    olhos = {
        "mirante": tres(-150.0, -327.9, float(P["altura"](-150.0, -330.0)) + 0.3 + 1.6),
        "ponte": tres(86.6, 24.0, 7.05 + 1.6),
    }
    pts, _, _ = O["linha_via"]("estrada")
    pts = pts[(pts[:, 0] > -1800) & (pts[:, 0] < 1900)]
    z = O["H"](pts[:, 0], pts[:, 1]) + 0.18
    estrada = [tres(x, y, zz) for (x, y), zz in zip(pts, z)]
    # urubus: centro do círculo (x, y do Blender), altura acima do nível 0, raio, segundos por volta
    urubus = [
        {"c": tres(-60, 140, 150), "r": 55, "volta": 38},
        {"c": tres(-10, 175, 168), "r": 40, "volta": 30},
        {"c": tres(310, 430, 190), "r": 70, "volta": 46},
        {"c": tres(60, -70, 128), "r": 35, "volta": 27},
    ]
    az, el = math.radians(70.0), math.radians(38.0)
    sol = [round(math.sin(az) * math.cos(el), 4), round(math.sin(el), 4), round(-math.cos(az) * math.cos(el), 4)]
    dados = {
        "fonte": "lab3d/blender/scripts/paisagem_movimento.py",
        "olhos": olhos, "estrada": estrada, "urubus": urubus, "sol": sol,
    }
    with open(SAIDA, "w", encoding="utf-8") as f:
        json.dump(dados, f, separators=(",", ":"))
    print("movimento.json:", len(estrada), "pontos de estrada,", round(os.path.getsize(SAIDA) / 1e3, 1), "kB")


if __name__ == "__main__":
    main()
