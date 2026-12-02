"""Recorta do Natural Earth 1:50m o que a experiência "Projete o globo" usa.

Uso: python lab3d/referencias/natural-earth/preparar.py
Saída: lab3d/web/experiencias/projecoes/dados/mundo.json

- costa: linhas do litoral (ne_50m_coastline), simplificadas (Ramer-Douglas-Peucker, 0,06°) e em centésimos de grau.
- regioes: anéis externos dos polígonos de Brasil, Groenlândia e dos países com CONTINENT = Africa
  (ne_50m_admin_0_countries), simplificados a 0,12°.
- area_km2: área de cada região calculada na esfera de raio 6371,0 km a partir dos polígonos sem simplificar.
"""
import json
import math
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, "..", "..", "web", "experiencias", "projecoes", "dados", "mundo.json")
R_KM = 6371.0


def rdp(pts, tol):
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    norma = math.hypot(dx, dy)
    pior, idx = -1.0, 0
    for i in range(1, len(pts) - 1):
        x0, y0 = pts[i]
        d = abs(dy * x0 - dx * y0 + x2 * y1 - y2 * x1) / norma if norma else math.hypot(x0 - x1, y0 - y1)
        if d > pior:
            pior, idx = d, i
    if pior > tol:
        return rdp(pts[: idx + 1], tol)[:-1] + rdp(pts[idx:], tol)
    return [pts[0], pts[-1]]


def area_anel(anel):
    """Área esférica de um anel lon/lat (graus), em km² (Chamberlain e Duquette, 2007)."""
    s = 0.0
    for (l1, p1), (l2, p2) in zip(anel, anel[1:] + anel[:1]):
        s += math.radians(l2 - l1) * (2 + math.sin(math.radians(p1)) + math.sin(math.radians(p2)))
    return abs(s) * R_KM * R_KM / 2


def quant(pts):
    out = []
    for lon, lat in pts:
        out += [round(lon * 100), round(lat * 100)]
    return out


def poligonos(geom):
    return [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]


def main():
    paises = json.load(open(os.path.join(AQUI, "ne_50m_admin_0_countries.geojson"), encoding="utf-8"))
    costa = json.load(open(os.path.join(AQUI, "ne_50m_coastline.geojson"), encoding="utf-8"))

    linhas = []
    for f in costa["features"]:
        geoms = [f["geometry"]["coordinates"]] if f["geometry"]["type"] == "LineString" else f["geometry"]["coordinates"]
        for linha in geoms:
            s = rdp([tuple(p) for p in linha], 0.06)
            if len(s) >= 2:
                linhas.append(quant(s))

    escolha = {
        "brasil": lambda p: p["ADMIN"] == "Brazil",
        "groenlandia": lambda p: p["ADMIN"] == "Greenland",
        "africa": lambda p: p["CONTINENT"] == "Africa",
    }
    regioes, areas = {}, {}
    for nome, filtro in escolha.items():
        aneis, area = [], 0.0
        for f in paises["features"]:
            if not filtro(f["properties"]):
                continue
            for pol in poligonos(f["geometry"]):
                externo = [tuple(p) for p in pol[0][:-1]]
                area += area_anel(externo) - sum(area_anel([tuple(p) for p in buraco[:-1]]) for buraco in pol[1:])
                s = rdp(externo + externo[:1], 0.12)[:-1]
                if len(s) >= 3 and area_anel(s) > 2000:  # descarta ilhotas menores que 2.000 km²
                    aneis.append(quant(s))
        regioes[nome] = aneis
        areas[nome] = round(area)

    os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
    dados = {
        "fonte": "Natural Earth 1:50m (domínio público), recorte de lab3d/referencias/natural-earth/preparar.py",
        "unidade": "centésimos de grau, pares lon,lat",
        "costa": linhas,
        "regioes": regioes,
        "area_km2": areas,
    }
    json.dump(dados, open(SAIDA, "w", encoding="utf-8"), separators=(",", ":"), ensure_ascii=False)
    pts = sum(len(l) for l in linhas) // 2
    print("linhas de costa:", len(linhas), "pontos:", pts)
    for n, a in regioes.items():
        print(n, "anéis:", len(a), "pontos:", sum(len(x) for x in a) // 2, "área km²:", f"{areas[n]:,}")
    print("arquivo:", os.path.getsize(SAIDA) // 1024, "KB")


if __name__ == "__main__":
    main()
