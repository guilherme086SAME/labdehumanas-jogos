"""Relevo e imagem de satélite debaixo de cada folha do Zoom de escalas (lab3d/web/experiencias/mapa).

Uso (Python comum, fora do Blender; só PIL e numpy):
    python lab3d/blender/scripts/escala_terreno.py

Para cada folha de dados/folhas.json, recorta o mesmo retângulo de terreno que a folha cobre
(16 cm × 12 cm × denominador, com a ponte Hercílio Luz no ponto ponte_cm da folha) e grava:
- media/terreno-<id>.webp: imagem Sentinel-2 cloudless 2016, EOX IT Services (CC BY 4.0,
  "Sentinel-2 cloudless - https://s2maps.eu by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)");
- dados/relevo-<id>.png: altitude em decímetros, R = alto e G = baixo (RGB de 8 bits, sem perda);
  fonte: Terrain Tiles na AWS (formato Terrarium), que no Brasil usam o SRTM de 30 m (NASA/USGS, domínio público).
O mar fica em zero: a batimetria dos ladrilhos não entra.

Norte da folha = topo da imagem. A conversão de metros para graus é local (equirretangular no ponto da ponte):
na folha de 1:1 000 000, a 80 km da ponte, o erro fica abaixo de 1%.
Os ladrilhos baixados ficam guardados em _pacotes/terreno-cache, fora do Git.
"""
import io
import json
import math
import os
import urllib.request

import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.abspath(os.path.join(AQUI, "..", ".."))
MAPA = os.path.join(LAB, "web", "experiencias", "mapa")
PONTE = (-27.5935, -48.5649)   # lat, lon do vão central (Wikipédia)


def _achar_pacotes():
    d = LAB
    while True:
        c = os.path.join(d, "_pacotes")
        if os.path.isdir(c):
            return c
        if os.path.dirname(d) == d:
            raise FileNotFoundError("_pacotes")
        d = os.path.dirname(d)


CACHE = os.path.join(_achar_pacotes(), "terreno-cache")
FONTES = {
    "img": ("https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg", "jpg"),
    "dem": ("https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png", "png"),
}
# zoom dos ladrilhos para cada folha: imagem e relevo
ZOOM = {"50mil": (14, 13), "250mil": (12, 11), "1milhao": (10, 9)}
SAIDA_IMG = (1024, 768)
SAIDA_DEM = (257, 193)


def ladrilho(tipo, z, x, y):
    url, ext = FONTES[tipo]
    arq = os.path.join(CACHE, tipo, str(z), f"{x}_{y}.{ext}")
    if not os.path.exists(arq):
        os.makedirs(os.path.dirname(arq), exist_ok=True)
        req = urllib.request.Request(url.format(z=z, x=x, y=y), headers={"User-Agent": "lab3d-escala/1.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            dados = r.read()
        with open(arq, "wb") as f:
            f.write(dados)
    return Image.open(arq)


def merc(lat, lon, z):
    """Coordenadas globais em pixels da Web Mercator no zoom z."""
    n = 256 * 2 ** z
    x = (lon + 180) / 360 * n
    s = math.sin(math.radians(lat))
    y = (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n
    return x, y


def amostrar(tipo, z, lats, lons, ler):
    """Mosaico dos ladrilhos que cobrem a grade e amostragem bilinear em cada ponto (lats, lons: matrizes)."""
    xs, ys = np.vectorize(lambda a, b: merc(a, b, z))(lats, lons)
    tx0, ty0 = int(xs.min() // 256), int(ys.min() // 256)
    tx1, ty1 = int(xs.max() // 256), int(ys.max() // 256)
    linhas = []
    for ty in range(ty0, ty1 + 1):
        linhas.append(np.concatenate([ler(ladrilho(tipo, z, tx, ty)) for tx in range(tx0, tx1 + 1)], axis=1))
    mos = np.concatenate(linhas, axis=0).astype(np.float64)
    px, py = xs - tx0 * 256 - 0.5, ys - ty0 * 256 - 0.5
    x0, y0 = np.floor(px).astype(int), np.floor(py).astype(int)
    fx, fy = px - x0, py - y0
    x0 = np.clip(x0, 0, mos.shape[1] - 2)
    y0 = np.clip(y0, 0, mos.shape[0] - 2)
    if mos.ndim == 3:
        fx, fy = fx[..., None], fy[..., None]
    a = mos[y0, x0] * (1 - fx) + mos[y0, x0 + 1] * fx
    b = mos[y0 + 1, x0] * (1 - fx) + mos[y0 + 1, x0 + 1] * fx
    return a * (1 - fy) + b * fy


def grade(folha, L, A, w, h):
    """lat, lon do centro de cada pixel de uma grade w × h que cobre a folha inteira."""
    den = folha["denominador"]
    pu, pv = folha["ponte_cm"]
    u = (np.arange(w) + 0.5) / w * L if w != SAIDA_DEM[0] else np.linspace(0, L, w)
    v = (np.arange(h) + 0.5) / h * A if h != SAIDA_DEM[1] else np.linspace(0, A, h)
    uu, vv = np.meshgrid(u, v)
    leste = (uu - pu) * den / 100.0
    norte = -(vv - pv) * den / 100.0
    lat = PONTE[0] + norte / 111_320.0
    lon = PONTE[1] + leste / (111_320.0 * math.cos(math.radians(PONTE[0])))
    return lat, lon


def rgb(im):
    return np.asarray(im.convert("RGB"))


def altitude(im):
    a = np.asarray(im.convert("RGB")).astype(np.float64)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def main():
    cfg = json.load(open(os.path.join(MAPA, "dados", "folhas.json"), encoding="utf8"))
    L, A = cfg["largura_cm"], cfg["altura_cm"]
    for folha in cfg["folhas"]:
        zi, zd = ZOOM[folha["id"]]
        lat, lon = grade(folha, L, A, *SAIDA_IMG)
        img = amostrar("img", zi, lat, lon, rgb)
        Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(
            os.path.join(MAPA, "media", f"terreno-{folha['id']}.webp"), quality=84, method=6)
        lat, lon = grade(folha, L, A, *SAIDA_DEM)
        dem = np.clip(amostrar("dem", zd, lat, lon, altitude), 0, None)
        dm = np.round(dem * 10).astype(np.uint32)
        enc = np.stack([dm >> 8, dm & 255, np.zeros_like(dm)], axis=-1).astype(np.uint8)
        Image.fromarray(enc).save(os.path.join(MAPA, "dados", f"relevo-{folha['id']}.png"), optimize=True)
        print(folha["id"], "altitude máx.", round(float(dem.max())), "m")


if __name__ == "__main__":
    main()
