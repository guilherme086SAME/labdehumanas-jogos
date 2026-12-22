"""Ponta do Gasômetro, em Porto Alegre, para O Sol no céu (lab3d/web/experiencias/sol).

    D:\\blender.exe -b --factory-startup --python lab3d/blender/scripts/sol_gasometro.py

Lê dados/gasometro.json (sol_planta.py, OpenStreetMap, ODbL), modela e exporta web/modelos/gasometro.glb com Draco.
Metros; Norte = +Y, Leste = +X, alto = +Z; origem no eixo da chaminé, no nível do calçadão. Lago em z = -2,2.
A Usina segue fotos do Wikimedia Commons (IBPA 21320 a 21323, Cristine Rochol/PMPA): planta do mapa, chaminé de 117 m.
As texturas entram no three.js, pelo nome do material; as UV já saem na escala de cada uma.
"""
import json, math, os, random, runpy
import bpy, bmesh
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
D = json.load(open(os.path.join(RAIZ, "blender", "dados", "gasometro.json")))
X0, Y0, X1, Y1 = D["bloco"]
LAGO, LEITO, SOLO, BASE = -2.2, -9.0, -18.0, -34.0
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
_m = {}
def mat(nome, cor=(0.8, 0.8, 0.8)):
    if nome not in _m:
        m = _m[nome] = bpy.data.materials.new(nome); m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*cor, 1); b.inputs["Roughness"].default_value = 0.9
    return _m[nome]

class Malha:
    """Faces com UV e cor próprias, um material por malha."""
    def __init__(s, nome, cor=(0.8, 0.8, 0.8)): s.nome, s.v, s.f, s.uv, s.c, s.cor = nome, [], [], [], [], cor
    def face(s, pts, uv=None, cor=None):
        i = len(s.v); s.v += pts; s.f.append(tuple(range(i, i + len(pts))))
        if uv is None:
            n = (Vector(pts[1]) - Vector(pts[0])).cross(Vector(pts[2]) - Vector(pts[0]))
            uv = [(p[0], p[1]) if abs(n.z) >= max(abs(n.x), abs(n.y)) else ((p[0], p[2]) if abs(n.y) > abs(n.x) else (p[1], p[2])) for p in pts]
        s.uv += uv; s.c += [(*(cor or (1, 1, 1)), 1)] * len(pts)
    def caixa(s, f, x0, x1, y0, y1, z0, z1, cor=None):
        """f leva (x, y, z) locais ao mundo; as UV seguem as medidas locais."""
        p = lambda x, y, z: tuple(f(x, y, z))
        for q, uv in (([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], 0), ([(x1, y1, z0), (x0, y1, z0), (x0, y1, z1), (x1, y1, z1)], 0),
                      ([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], 1), ([(x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1)], 1),
                      ([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], 2)):
            s.face([p(*a) for a in q], [(a[0], a[2]) if uv == 0 else (a[1], a[2]) if uv == 1 else (a[0], a[1]) for a in q], cor)
    def grava(s, suave=False):
        me = bpy.data.meshes.new(s.nome); me.from_pydata(s.v, [], s.f)
        u = me.uv_layers.new(name="UVMap"); a = me.color_attributes.new("Cor", "FLOAT_COLOR", "CORNER")
        for i, (q, c) in enumerate(zip(s.uv, s.c)): u.data[i].uv = q; a.data[i].color = c
        if suave:
            for p in me.polygons: p.use_smooth = True
        me.materials.append(mat(s.nome, s.cor)); ob = bpy.data.objects.new(s.nome, me); bpy.context.collection.objects.link(ob); return ob

def tampa(m, poli, z, cor=None):
    aneis = [[Vector((a, b, 0)) for a, b in r] for r in [poli["fora"]] + poli["furos"]]
    todos = [v for r in aneis for v in r]
    for t in tessellate_polygon(aneis):
        p = [todos[i] for i in t]
        if (p[1] - p[0]).cross(p[2] - p[0]).z < 0: p.reverse()
        m.face([(q.x, q.y, z) for q in p], [(q.x, q.y) for q in p], cor)

# ---------- chão ----------
for nome, chave, z in (("Calcada", "terra", 0.0), ("Grama", "grama", 0.12), ("Asfalto", "ruas", 0.14), ("Passeio", "passeios", 0.2), ("Areia", "praia", 0.1)):
    m = Malha(nome)
    for p in D[chave]: tampa(m, p, z)
    m.grava()
muro, solo, rocha, lado = Malha("Muro"), Malha("Solo"), Malha("Rocha"), Malha("LagoLado")
E = 0.6
def na_borda(a, b):
    return any(abs(a[i] - c) < E and abs(b[i] - c) < E for i, c in ((0, X0), (0, X1), (1, Y0), (1, Y1)))
faixas = {k: [] for k in "WESN"}
for p in D["terra"]:
    r = p["fora"]
    s = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1]))
    if s < 0: r = r[::-1]
    margem = []
    for a, b in zip(r, r[1:] + r[:1]):
        if na_borda(a, b):
            k = "W" if abs(a[0] - X0) < E and abs(b[0] - X0) < E else "E" if abs(a[0] - X1) < E and abs(b[0] - X1) < E else "S" if abs(a[1] - Y0) < E and abs(b[1] - Y0) < E else "N"
            e = 1 if k in "WE" else 0
            faixas[k].append(tuple(sorted((a[e], b[e]))))
        else:
            muro.face([(*a, LEITO), (*b, LEITO), (*b, 0), (*a, 0)])
            # a arquibancada da orla: três degraus que descem até a água, ao sul da prainha
            dx, dy = b[0] - a[0], b[1] - a[1]; c = math.hypot(dx, dy)
            if c > 1 and a[1] < -110 and a[0] < -60:
                nx, ny = dy / c, -dx / c
                for n in range(3):
                    f = lambda x, y, z: (a[0] + dx / c * x + nx * y, a[1] + dy / c * x + ny * y, z)
                    muro.caixa(f, -0.8, c + 0.8, 0, 2.6 * (n + 1), LEITO, -0.6 * (n + 1), (0.95, 0.93, 0.9))
for k in "WESN":
    a0, a1 = (Y0, Y1) if k in "WE" else (X0, X1)
    cortes = [a0]
    fs = sorted(faixas[k])
    pt = (lambda t, z: (X0 if k == "W" else X1, t, z)) if k in "WE" else (lambda t, z: (t, Y0 if k == "S" else Y1, z))
    inv = k in "WN"
    def quad(m, u0, u1, z0, z1):
        if u1 - u0 < 0.05: return
        q = [pt(u0, z0), pt(u1, z0), pt(u1, z1), pt(u0, z1)]; uv = [(u0, z0), (u1, z0), (u1, z1), (u0, z1)]
        m.face(q[::-1] if inv else q, uv[::-1] if inv else uv)
    t = a0
    for u0, u1 in fs + [(a1, a1)]:
        if u0 > t: quad(lado, t, u0, LEITO, LAGO); quad(solo, t, u0, SOLO, LEITO)
        quad(solo, max(u0, t), u1, SOLO, 0); t = max(t, u1)
    quad(rocha, a0, a1, BASE, SOLO)
muro.grava()   # a cena é vista do chão: o corte do bloco (solo, rocha e lado do lago) não vai para o GLB

# ---------- prédios do Centro ----------
CORES = [(1, .97, .9), (.96, .9, .78), (.92, .92, .92), (1, .93, .82), (.86, .82, .76), (.97, .84, .74), (.8, .84, .88), (1, 1, 1), (.9, .8, .66)]
par, tel = Malha("Predios"), Malha("Telhados")
for q in D["predios"]:
    r, h = q["p"], q["h"]
    if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1])) < 0: r = r[::-1]
    cor = random.choice(CORES); armazem = q["a"] > 1500 and len(r) <= 6 and q["p"][0][1] > 150 and q["p"][0][0] < 60
    if armazem: h, cor = 9.0, (.93, .78, .5)
    o, base = random.randrange(6), random.randrange(6)
    for a, b in zip(r, r[1:] + r[:1]):
        c = math.dist(a, b); n = max(1, round(c / 3)); u0 = 0.0833 + o / 6; u1 = u0 + n / 6; v0 = 0.0833 + base / 6; v1 = v0 + max(1, round(h / 3)) / 6
        o += n
        par.face([(*a, 0), (*b, 0), (*b, h), (*a, h)], [(u0, v0), (u1, v0), (u1, v1), (u0, v1)] if c > 2 else [(0.01, v0)] * 4, cor)
    ct = (.62, .33, .22) if h < 10 and random.random() < .7 else random.choice([(.55, .54, .52), (.68, .67, .64), (.45, .45, .46)])
    if armazem:   # telhado de duas águas, como nos armazéns do cais
        lados = sorted(range(len(r)), key=lambda i: -math.dist(r[i], r[(i + 1) % len(r)]))[:2]
        a, b = r[lados[0]], r[(lados[0] + 1) % len(r)]; c, d = r[lados[1]], r[(lados[1] + 1) % len(r)]
        e, f = [(a[i] + d[i]) / 2 for i in (0, 1)], [(b[i] + c[i]) / 2 for i in (0, 1)]
        tel.face([(*a, h), (*b, h), (*f, h + 5), (*e, h + 5)], cor=ct); tel.face([(*c, h), (*d, h), (*e, h + 5), (*f, h + 5)], cor=ct)
        par.face([(*b, h), (*c, h), (*f, h + 5)], [(0.01, .1)] * 3, cor); par.face([(*d, h), (*a, h), (*e, h + 5)], [(0.01, .1)] * 3, cor)
    else:
        tampa(tel, {"fora": r, "furos": []}, h, ct)
        if q["a"] > 120 and h > 14:   # casa de máquinas e caixa-d'água
            cx, cy = sum(p[0] for p in r) / len(r), sum(p[1] for p in r) / len(r)
            tel.caixa(lambda x, y, z: (cx + x, cy + y, z), -3, 3, -2.5, 2.5, h, h + 3.5, (.72, .71, .68))
par.grava(); tel.grava()

# ---------- Usina ----------
B, U = (-60.7, -4.3), (79.5, 36.3); ux, uy = 0.951, 0.311
f = lambda x, y, z: (B[0] + ux * x - uy * y, B[1] + uy * x + ux * y, z)
L, P, H = U[0], U[1], 22.0
corpo, claro, jan, vidro = Malha("UsinaParede", (.8, .5, .33)), Malha("UsinaPilastra", (.93, .76, .55)), Malha("UsinaJanela", (.1, .13, .16)), Malha("UsinaCobertura", (.45, .55, .52))
corpo.caixa(f, 0, L, 0, P, 0, H)
claro.caixa(f, -.5, L + .5, -.5, P + .5, 0, 1.4)                        # embasamento
claro.caixa(f, -.9, L + .9, -.9, P + .9, H - 2.6, H - 1.8)              # cornija
claro.caixa(f, -.6, L + .6, -.6, P + .6, H - 1.8, H + .4)               # platibanda
def fachada(comp, g, topo=H - 2.6):
    """Vãos com pilastra clara e dois panos de janelas altas, como na foto. g(ao longo, para fora, z)."""
    n = max(2, round(comp / 7.2)); v = comp / n
    for i in range(n + 1): claro.caixa(g, i * v - .75, i * v + .75, 0, .7, 0, topo)
    for i in range(n):
        for dx in (.31, .69):
            c = (i + dx) * v
            for z0, z1 in ((2.2, 4.4), (6.0, 11.0), (12.4, 17.4)):
                claro.caixa(g, c - 1.05, c + 1.05, 0, .16, z0 - .25, z1 + .25)
                jan.caixa(g, c - .8, c + .8, 0, .26, z0, z1)
                corpo.caixa(g, c - .06, c + .06, 0, .32, z0, z1)
                for k in range(1, int((z1 - z0) / 1.25)): corpo.caixa(g, c - .8, c + .8, 0, .3, z0 + k * 1.25 - .05, z0 + k * 1.25 + .05)
def lado_de(ox, oy, dx, dy, nx, ny): return lambda a, s, z: f(ox + dx * a + nx * s, oy + dy * a + ny * s, z)
fachada(L, lado_de(0, 0, 1, 0, 0, -1)); fachada(L, lado_de(L, P, -1, 0, 0, 1)); fachada(P, lado_de(0, P, 0, -1, -1, 0)); fachada(P, lado_de(L, 0, 0, 1, 1, 0))
# cobertura de vidro inclinada até o lanternim, o corpo alto do meio
m0, m1, zl = P / 2 - 8, P / 2 + 8, 27.0
for y0, y1 in ((1.5, m0), (P - 1.5, m1)):
    q = [f(2, y0, H + .4), f(L - 2, y0, H + .4), f(L - 2, y1, zl), f(2, y1, zl)]; vidro.face(q if y0 < y1 else q[::-1])
    for x in range(2, int(L) - 1, 4):
        z = lambda y: H + .4 + (zl - H - .4) * (y - y0) / (y1 - y0)
        q = [f(x, y0, H + .7), f(x + .4, y0, H + .7), f(x + .4, y1, zl + .3), f(x, y1, zl + .3)]; claro.face(q if y0 < y1 else q[::-1])
corpo.caixa(f, 1, L - 1, m0, m1, H, 32)
claro.caixa(f, .5, L - .5, m0 - .5, m1 + .5, 31.4, 32.3)
for s, y in ((-1, m0), (1, m1)):
    g = lado_de(1, y, 1, 0, 0, s)
    for i in range(18): jan.caixa(g, 2 + i * 4.25, 4.6 + i * 4.25, 0, .2, 28.2, 30.6)
# frontões em degraus nas duas pontas
for x0, x1, s in ((-.3, 1.4, -1), (L - 1.4, L + .3, 1)):
    for i, (meia, topo) in enumerate(((13.5, 25.0), (11.0, 28.5), (8.6, 32.6), (5.6, 34.6), (2.8, 36.4))):
        corpo.caixa(f, x0, x1, P / 2 - meia, P / 2 + meia, H, topo); claro.caixa(f, x0 - .25, x1 + .25, P / 2 - meia - .25, P / 2 + meia + .25, topo, topo + .45)
    g = lado_de(x0 if s < 0 else x1, P / 2, 0, 1, s, 0)
    for c in (-4.2, 0, 4.2): claro.caixa(g, c - 1.2, c + 1.2, 0, .15, 24, 30.4); jan.caixa(g, c - .9, c + .9, 0, .25, 24.3, 30.1)
corpo.caixa(f, L, L + 14, 9, 25, 0, 14); claro.caixa(f, L, L + 14.4, 8.6, 25.4, 13.4, 14.3)      # anexo do lado da avenida
for m in (corpo, claro, jan, vidro): m.grava()
# chaminé: 117 m, afinando, com anel no topo
ch = Malha("Chamine", (.5, .43, .36)); K = 28
perfil = [(4.6, 0), (4.6, 2.5), (4.0, 2.5), (2.55, 110), (2.9, 111), (3.15, 112), (3.15, 115.5), (2.8, 117), (2.0, 117), (2.0, 112)]
for (r0, z0), (r1, z1) in zip(perfil, perfil[1:]):
    for k in range(K):
        a, b = 2 * math.pi * k / K, 2 * math.pi * (k + 1) / K; c = lambda r, t, z: (r * math.cos(t), r * math.sin(t), z)
        ch.face([c(r0, a, z0), c(r0, b, z0), c(r1, b, z1), c(r1, a, z1)], [(k * .9, z0), (k * .9 + .9, z0), (k * .9 + .9, z1), (k * .9, z1)])
ch.grava()

# ---------- jerivá, a palmeira da orla: uma só, na origem; a página a repete ----------
pal, fol = Malha("PalmeiraTronco", (.42, .37, .32)), Malha("PalmeiraFolha", (.2, .3, .12))
for (r0, z0), (r1, z1) in zip([(.26, 0), (.2, 3), (.17, 9), (.24, 10.4)], [(.2, 3), (.17, 9), (.24, 10.4), (.05, 11.2)]):
    for k in range(7):
        a, b = 2 * math.pi * k / 7, 2 * math.pi * (k + 1) / 7
        pal.face([(r0 * math.cos(a), r0 * math.sin(a), z0), (r0 * math.cos(b), r0 * math.sin(b), z0), (r1 * math.cos(b), r1 * math.sin(b), z1), (r1 * math.cos(a), r1 * math.sin(a), z1)])
for k in range(17):
    a = k * 2.4; sobe = .25 + .95 * ((k * 7) % 17) / 17; c = Vector((math.cos(a), math.sin(a), 0)); l = Vector((-math.sin(a), math.cos(a), 0))
    q = lambda t: c * (3.7 * t * math.cos(sobe * .6)) + Vector((0, 0, 10.7 + 3.4 * math.sin(sobe) * t - 3.6 * t * t))
    for i in range(1, 17):
        t = i / 17; p0 = q(t); d = (q(t + .03) - p0).normalized(); w = 1.15 * math.sin(math.pi * min(1, t * .9 + .12)) + .15
        for s in (-1, 1): fol.face([tuple(p0 - d * .07), tuple(p0 + d * .09), tuple(p0 + l * s * w + d * .45 - Vector((0, 0, .55 * w)))], cor=(.85 + .15 * t,) * 3)
        fol.face([tuple(q(t - .06) - l * .03), tuple(q(t - .06) + l * .03), tuple(p0 + l * .03), tuple(p0 - l * .03)])
pal.grava(); fol.grava()

# ---------- postes altos da orla ----------
pos, luz = Malha("Postes", (.5, .52, .54)), Malha("Lampadas", (1, .95, .8))
for x, y in [(-92, -30), (-70, -72), (-60, -112), (-52, -152), (-62, -194), (-22, -40), (6, -88), (-98, 128), (-64, 186), (-34, 186)]:
    o = lambda a, b, c: (x + a, y + b, c)
    pos.caixa(o, -.18, .18, -.18, .18, 0, 16); pos.caixa(o, -1.9, 1.9, -.12, .12, 16, 16.25); pos.caixa(o, -.12, .12, -1.9, 1.9, 16, 16.25)
    for a, b in ((1.7, 0), (-1.7, 0), (0, 1.7), (0, -1.7)): luz.caixa(o, a - .5, a + .5, b - .5, b + .5, 15.7, 16.05)
pos.grava(); luz.grava()

for ob in bpy.data.objects:   # vértices repetidos fora; as arestas vivas ficam
    bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.002)
    if ob.name == "Chamine":
        for p in bm.faces: p.smooth = True
    bm.to_mesh(ob.data); bm.free()
    print(ob.name, len(ob.data.polygons))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(RAIZ, "blender", "cenas", "gasometro.blend"))
runpy.run_path(os.path.join(AQUI, "exportar_glb.py"))["exportar"]("gasometro", draco=True, export_vertex_color="ACTIVE", export_all_vertex_colors=False)
json.dump(D["arvores"], open(os.path.join(RAIZ, "web", "experiencias", "sol", "dados", "arvores.json"), "w"), separators=(",", ":"))
