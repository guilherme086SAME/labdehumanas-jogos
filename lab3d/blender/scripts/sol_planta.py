"""Planta da Ponta do Gasômetro para O Sol no céu: do OpenStreetMap para um JSON que o Blender lê.

Uso (precisa do shapely): python sol_planta.py <osm.json> <saida.json> <previa.png>
osm.json: https://api.openstreetmap.org/api/0.6/map.json?bbox=-51.2460,-30.0400,-51.2290,-30.0280
Dados © colaboradores do OpenStreetMap, licença ODbL. Origem = eixo da chaminé da Usina; X = leste, Y = norte, metros.
"""
import json, math, random, sys
from shapely.geometry import Polygon, LineString, Point, box, MultiPolygon
from shapely.ops import polygonize, unary_union
from shapely.prepared import prep

random.seed(7)
d = json.load(open(sys.argv[1], encoding="utf8"))["elements"]
N = {e["id"]: (e["lon"], e["lat"]) for e in d if e["type"] == "node"}
W = {e["id"]: e for e in d if e["type"] == "way"}
R = {e["id"]: e for e in d if e["type"] == "relation"}
LON, LAT = -51.2407979, -30.0343010
KX, KY = 111320 * math.cos(math.radians(LAT)), 110850
xy = lambda n: ((N[n][0] - LON) * KX, (N[n][1] - LAT) * KY)
linha = lambda w: [xy(n) for n in w["nodes"] if n in N]
BLOCO = box(-430, -350, 450, 350)

def limpa(g):
    g = g.buffer(0)
    return [p for p in (g.geoms if hasattr(g, "geoms") else [g]) if isinstance(p, Polygon) and p.area > 4]
def sai(g, tol=0.4):
    return [{"fora": [[round(a, 2), round(b, 2)] for a, b in p.exterior.coords[:-1]],
             "furos": [[[round(a, 2), round(b, 2)] for a, b in i.coords[:-1]] for i in p.interiors if Polygon(i).area > 6]}
            for p in limpa(g.simplify(tol))]
def rel(i):
    ls = [LineString(linha(W[m["ref"]])) for m in R[i]["members"] if m["type"] == "way" and m["ref"] in W and m["role"] == "outer"]
    return unary_union(list(polygonize(unary_union(ls))))

# terra e água: as margens do lago e do delta cortam o bloco; é terra o pedaço em que a chaminé está
margens = [LineString(linha(W[m["ref"]])) for i in (87400, 86833, 3186353) for m in R[i]["members"]
           if m["type"] == "way" and m["ref"] in W and len(linha(W[m["ref"]])) > 1]
faces = list(polygonize(unary_union(margens + [BLOCO.exterior])))
pontos = [Point(0, 0), Point(300, 0), Point(60, -300)]
terra = unary_union([f for f in faces if any(f.contains(p) for p in pontos)]).intersection(BLOCO)
usina = rel(8440037)
praia = rel(8440052).intersection(BLOCO)
terra = unary_union([terra, usina.buffer(6), praia]).buffer(0.5).buffer(-0.5)

LARG = {"primary": 13, "secondary": 11, "tertiary": 9, "residential": 8, "unclassified": 8, "service": 4.5, "primary_link": 7, "trunk": 14}
PE = {"footway", "path", "pedestrian", "cycleway", "steps", "living_street"}
ruas, passeios, grama, predios = [], [], [], []
for w in W.values():
    t = w.get("tags", {}); p = linha(w)
    if len(p) < 2: continue
    h = t.get("highway")
    fechado = w["nodes"][0] == w["nodes"][-1] and len(p) > 3
    if h in LARG and t.get("tunnel") != "yes": ruas.append(LineString(p).buffer(LARG[h] / 2, cap_style=2, join_style=1, quad_segs=3))
    elif h in PE: passeios.append(Polygon(p).buffer(0) if fechado and (t.get("area") == "yes" or h == "pedestrian") else LineString(p).buffer(1.6, quad_segs=2))
    elif fechado and (t.get("leisure") in ("park", "garden", "pitch", "playground") or t.get("landuse") in ("grass", "forest", "recreation_ground") or t.get("natural") in ("wood", "scrub", "grassland")):
        grama.append(Polygon(p).buffer(0))
    if "building" in t and fechado and w["id"] != 253386212:
        g = Polygon(p).buffer(0)
        if not limpa(g): continue
        g = max(limpa(g), key=lambda q: q.area)
        if g.area < 25 or not BLOCO.contains(g) or g.intersection(usina).area > 5 or not terra.buffer(3).contains(g): continue
        n = t.get("building:levels", "").replace(",", ".")
        try: alt = float(t["height"].split()[0])
        except (KeyError, ValueError):
            try: alt = float(n) * 3.0 + 0.6
            except ValueError: alt = random.choice((2, 2, 3, 3, 4)) * 3.0 + 0.6   # sem dado no mapa: de 2 a 4 andares
        predios.append({"p": [[round(a, 2), round(b, 2)] for a, b in g.simplify(0.35).exterior.coords[:-1]], "h": round(alt, 1), "a": round(g.area), "n": t.get("name", "")})
ruas = unary_union(ruas).intersection(terra)
todos = unary_union([Polygon(q["p"]).buffer(0) for q in predios] + [usina])
passeios = unary_union(passeios).intersection(terra).difference(ruas).difference(todos)
# quadras construídas: o que sobra entre prédios e ruas do lado da cidade é calçada; o resto da orla é gramado
cidade = unary_union([Polygon(q["p"]).buffer(14) for q in predios if q["p"][0][0] > 60]).buffer(-6)
piso = unary_union([usina.buffer(9), cidade]).intersection(terra)
grama = terra.difference(unary_union([ruas.buffer(1.8), passeios, piso, praia]).buffer(0.05)).union(unary_union(grama).intersection(terra).difference(unary_union([ruas, passeios, todos])))
grama = grama.difference(praia)

# árvores: as mapeadas mais as que faltam nos gramados (as praças do lugar são arborizadas)
livre = prep(todos.union(ruas).buffer(2.0)); dentro = prep(terra.buffer(-4))
arv = [xy(e["id"]) for e in d if e["type"] == "node" and e.get("tags", {}).get("natural") == "tree"]
arv = [p for p in arv if dentro.contains(Point(p)) and BLOCO.contains(Point(p)) and not livre.intersects(Point(p))]
mapeadas = len(arv); gp = prep(grama.buffer(-3))
x0, y0, x1, y1 = grama.bounds
for _ in range(9000):
    p = (random.uniform(x0, x1), random.uniform(y0, y1))
    if len(arv) > 900: break
    if p[0] < -50 and random.random() < 0.7: continue      # a beira d'água é mais aberta
    if math.hypot(*p) < 14 or not gp.contains(Point(p)) or livre.intersects(Point(p)): continue
    if any((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < 49 for q in arv): continue
    arv.append(p)

json.dump({"origem": [LON, LAT], "bloco": BLOCO.bounds, "terra": sai(terra), "ruas": sai(ruas, 0.3), "passeios": sai(passeios, 0.3), "grama": sai(grama),
           "praia": sai(praia), "predios": predios, "arvores": [[round(a, 1), round(b, 1)] for a, b in arv]}, open(sys.argv[2], "w"), separators=(",", ":"))
print("prédios", len(predios), "maior", max(q["h"] for q in predios), "árvores", mapeadas, len(arv), "terra", round(terra.area))
if len(sys.argv) > 3:
    from PIL import Image, ImageDraw
    im = Image.new("RGB", (880, 700), "#35566b"); g = ImageDraw.Draw(im); f = lambda p: [(a + 430, 350 - b) for a, b in p]
    for geo, c in ((terra, "#bbb"), (grama, "#5a8a4a"), (passeios, "#ddc"), (ruas, "#444"), (praia, "#e8d090")):
        for p in limpa(geo):
            g.polygon(f(p.exterior.coords), fill=c)
            for i in p.interiors: g.polygon(f(i.coords), fill="#bbb")
    for q in predios: g.polygon(f(q["p"]), fill="#a55")
    for a, b in arv: g.ellipse((a + 427, 347 - b, a + 433, 353 - b), fill="#274")
    im.save(sys.argv[3])
