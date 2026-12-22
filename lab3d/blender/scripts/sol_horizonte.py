"""Horizonte do Sol no céu (lab3d/web/experiencias/sol): relevo e imagem de satélite em volta da Orla do Guaíba.

Uso (Python comum, fora do Blender; só PIL e numpy):
    python lab3d/blender/scripts/sol_horizonte.py

Recorta um quadrado de LADO metros com o observador (a estaca, na orla perto da Usina do Gasômetro) no centro e grava:
- media/horizonte.webp: imagem Sentinel-2 cloudless 2016, EOX IT Services (CC BY 4.0,
  "Sentinel-2 cloudless - https://s2maps.eu by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)");
- dados/relevo.png: altitude em decímetros, R = alto e G = baixo; B = 255 onde é água do Guaíba;
  fonte: Terrain Tiles na AWS (formato Terrarium), no Brasil o SRTM de 30 m (NASA/USGS, domínio público).
Norte = topo da imagem. Mesmo roteiro de escala_terreno.py (ladrilhos guardados em _pacotes/terreno-cache).
"""
import os
import runpy

import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
ESC = runpy.run_path(os.path.join(AQUI, "escala_terreno.py"), run_name="sol_horizonte")
SOL = os.path.abspath(os.path.join(AQUI, "..", "..", "web", "experiencias", "sol"))
OBS = (-30.0362, -51.2412)       # lat, lon da estaca: calçadão da orla, ao sul da Usina do Gasômetro
LADO = 40_000.0                  # metros
IMG, DEM = 2048, 257
Z_IMG, Z_DEM = 13, 11


def grade(n, centro_pixel):
    u = (np.arange(n) + 0.5) / n if centro_pixel else np.linspace(0, 1, n)
    uu, vv = np.meshgrid(u, u)
    leste = (uu - 0.5) * LADO
    norte = -(vv - 0.5) * LADO
    lat = OBS[0] + norte / 111_320.0
    lon = OBS[1] + leste / (111_320.0 * np.cos(np.radians(OBS[0])))
    return lat, lon


def main():
    lat, lon = grade(IMG, True)
    img = ESC["amostrar"]("img", Z_IMG, lat, lon, ESC["rgb"])
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(os.path.join(SOL, "media", "horizonte.webp"),
                                                                quality=82, method=6)
    lat, lon = grade(DEM, False)
    dem = ESC["amostrar"]("dem", Z_DEM, lat, lon, ESC["altitude"])
    # água: a cor da imagem no ponto (Guaíba: escuro e sem verde forte) e relevo baixo
    lat2, lon2 = grade(DEM, False)
    cor = ESC["amostrar"]("img", Z_IMG - 2, lat2, lon2, ESC["rgb"])
    r, g, b = cor[..., 0], cor[..., 1], cor[..., 2]
    agua = (dem < 6) & (g - r < 18) & ((r + g + b) / 3 < 95)
    dem = np.clip(dem, 0, None)
    dm = np.round(dem * 10).astype(np.uint32)
    enc = np.stack([dm >> 8, dm & 255, np.where(agua, 255, 0)], axis=-1).astype(np.uint8)
    Image.fromarray(enc).save(os.path.join(SOL, "dados", "relevo.png"), optimize=True)
    c = DEM // 2
    print("altitude no observador", round(float(dem[c, c]), 1), "m; máx.", round(float(dem.max())), "m;",
          "água", round(float(agua.mean()) * 100), "%")
    for nome, (i, j) in {"oeste 300 m": (c, c - 2), "leste 300 m": (c, c + 2)}.items():
        print(nome, round(float(dem[i, j]), 1), "água" if agua[i, j] else "terra", cor[i, j].round())


if __name__ == "__main__":
    main()
