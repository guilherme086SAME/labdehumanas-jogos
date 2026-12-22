"""Avião e barco de Chamado no mar: web/experiencias/globo/media/resgate.glb.

Uso: D:\\blender.exe -b --factory-startup --python lab3d/blender/scripts/globo_modelos.py

Avião modelado aqui, com as medidas públicas do C-295, que a FAB usa em busca e salvamento com o nome de SC-105 Amazonas:
24,5 m de comprimento, 25,8 m de envergadura. As cores são simplificadas. Frente = +Y (Norte). Hélices em nós próprios.
Barco: boat-fishing-small, do Watercraft Pack 2.0 (Kenney, CC0), com 14 m.
"""
import math, os, runpy
import bpy
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
d = RAIZ
while not os.path.isdir(os.path.join(d, "_pacotes")): d = os.path.dirname(d)
BARCO = os.path.join(d, "_pacotes", "kenney-watercraft", "Models", "GLB format", "boat-fishing-small.glb")
bpy.ops.wm.read_factory_settings(use_empty=True)
col = bpy.context.scene.collection

def mat(nome, cor, rug=0.45, metal=0.0):
    m = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1); b.inputs["Roughness"].default_value = rug; b.inputs["Metallic"].default_value = metal
    return m
BRANCO, LARANJA = mat("branco", (0.80, 0.82, 0.84)), mat("laranja", (0.95, 0.20, 0.02))
VIDRO, ESCURO, CINZA = mat("vidro", (0.02, 0.04, 0.07), 0.12), mat("escuro", (0.03, 0.03, 0.035), 0.6), mat("cinza", (0.35, 0.37, 0.40))
MATS = [BRANCO, LARANJA, VIDRO, ESCURO, CINZA]

def malha(nome, v, f, idx, pai=None, liso=True):
    me = bpy.data.meshes.new(nome); me.from_pydata(v, [], f); me.validate()
    for m in MATS: me.materials.append(m)
    for p, i in zip(me.polygons, idx): p.material_index = i; p.use_smooth = liso
    o = bpy.data.objects.new(nome, me); col.objects.link(o); o.parent = pai
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode="OBJECT"); o.select_set(False)
    return o

def tubo(nome, secoes, cor, pai=None, n=28, centro=(0, 0)):
    """secoes: (y, z, meia largura, meia altura); cor(y, ângulo) devolve o material."""
    v, f, idx = [], [], []
    for y, z, a, b in secoes:
        for k in range(n):
            t = 2 * math.pi * k / n; v.append((centro[0] + a * math.cos(t), y, centro[1] + z + b * math.sin(t)))
    for i in range(len(secoes) - 1):
        for k in range(n):
            f.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
            idx.append(cor((secoes[i][0] + secoes[i + 1][0]) / 2, math.degrees(2 * math.pi * (k + 0.5) / n)))
    for i in (0, len(secoes) - 1): f.append(tuple(i * n + k for k in range(n))); idx.append(cor(secoes[i][0], 270))
    return malha(nome, v, f, idx, pai)

def asa(nome, est, cor, pai=None):
    """est: (posição ao longo da asa: (x, z), y do bordo de ataque, corda, espessura); perfil de 14 pontos."""
    perfil = [(0, 0), (0.03, 0.32), (0.12, 0.52), (0.3, 0.6), (0.55, 0.45), (0.8, 0.2), (1, 0.0), (0.8, -0.12), (0.55, -0.25), (0.3, -0.36), (0.12, -0.34), (0.03, -0.2)]
    n = len(perfil); v, f, idx = [], [], []
    for (x, z), y, c, e, eixo in est:
        for s, h in perfil:
            v.append((x, y - s * c, z + h * e) if eixo == "h" else (x + h * e, y - s * c, z))
    for i in range(len(est) - 1):
        for k in range(n): f.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k)); idx.append(cor(i, k))
    for i in (0, len(est) - 1): f.append(tuple(i * n + k for k in range(n))); idx.append(cor(min(i, len(est) - 2), 0))
    return malha(nome, v, f, idx, pai)

av = bpy.data.objects.new("aviao", None); col.objects.link(av)
def pintura(y, a):
    if 9.7 < y < 10.95 and 24 < a < 156: return 2                      # para-brisa
    if -6.6 < y < -4.4 or 6.6 < y < 7.6: return 1                      # faixas laranja
    return 0
S = [(12.2, -0.5, 0.03, 0.03), (12.05, -0.48, 0.42, 0.36), (11.7, -0.42, 0.78, 0.68), (11.0, -0.26, 1.12, 1.0), (10.3, -0.02, 1.28, 1.3), (9.7, 0.08, 1.34, 1.42),
     (8.8, 0.1, 1.4, 1.46), (7.6, 0.1, 1.42, 1.47), (6.6, 0.1, 1.42, 1.47), (3, 0.1, 1.42, 1.47), (0, 0.1, 1.42, 1.47), (-3, 0.1, 1.42, 1.47), (-4.4, 0.16, 1.4, 1.42), (-6.6, 0.45, 1.25, 1.2),
     (-8.6, 0.8, 0.98, 0.92), (-10.4, 1.1, 0.62, 0.62), (-11.8, 1.3, 0.28, 0.32), (-12.2, 1.35, 0.06, 0.08)]
tubo("fuselagem", S, pintura, av)
# janelas: discos escuros um pouco para fora do costado
v, f, idx = [], [], []
for lado in (-1, 1):
    for y in (5.6, 4.1, 2.6, -0.6, -2.1, -3.4):
        i = len(v)
        for k in range(12):
            t = 2 * math.pi * k / 12; z = 0.55 + 0.27 * math.sin(t)
            v.append((lado * (1.42 * math.sqrt(max(0, 1 - ((z - 0.1) / 1.47) ** 2)) + 0.02), y + 0.21 * math.cos(t), z))
        f.append(tuple(range(i, i + 12))); idx.append(2)
malha("janelas", v, f, idx, av, liso=False)
asa("asa", [((-12.9, 1.95), 1.35, 1.25, 0.16, "h"), ((-10.6, 1.86), 1.7, 1.75, 0.24, "h"), ((-4.2, 1.62), 2.2, 2.9, 0.42, "h"), ((0, 1.6), 2.2, 2.95, 0.46, "h"),
            ((4.2, 1.62), 2.2, 2.9, 0.42, "h"), ((10.6, 1.86), 1.7, 1.75, 0.24, "h"), ((12.9, 1.95), 1.35, 1.25, 0.16, "h")], lambda i, k: 1 if i in (0, 5) else 0, av)
asa("estabilizador", [((-5.2, 1.75), -10.6, 1.2, 0.12, "h"), ((0, 1.7), -9.6, 2.3, 0.26, "h"), ((5.2, 1.75), -10.6, 1.2, 0.12, "h")], lambda i, k: 0, av)
asa("deriva", [((0, 1.4), -5.4, 5.6, 0.1, "v"), ((0, 2.6), -8.0, 3.6, 0.28, "v"), ((0, 6.2), -10.4, 1.9, 0.16, "v")], lambda i, k: 1 if i else 0, av)
for lado, nome in ((-1, "e"), (1, "d")):
    x = 3.6 * lado
    tubo("motor_" + nome, [(4.6, 0, 0.3, 0.3), (4.45, 0, 0.5, 0.52), (3.6, -0.02, 0.6, 0.66), (1.5, 0, 0.62, 0.66), (-0.6, 0.12, 0.42, 0.42), (-1.6, 0.22, 0.12, 0.12)],
         lambda y, a: 3 if y > 4.4 else 0, av, 20, (x, 1.5))
    h = bpy.data.objects.new("helice_" + nome, None); col.objects.link(h); h.parent = av; h.location = (x, 4.75, 1.5)
    tubo("cubo_" + nome, [(-0.2, 0, 0.3, 0.3), (0.1, 0, 0.27, 0.27), (0.45, 0, 0.12, 0.12), (0.55, 0, 0.02, 0.02)], lambda y, a: 1, h, 16)
    v, f, idx = [], [], []
    for p in range(6):
        t = 2 * math.pi * p / 6; r, l = Vector((math.cos(t), 0, math.sin(t))), Vector((-math.sin(t), 0, math.cos(t))); i = len(v)
        for rr, w in ((0.2, 0.09), (0.8, 0.17), (1.6, 0.16), (1.95, 0.07)):
            for s in (-1, 1): q = r * rr + l * w * s; v.append((q.x, 0.05 * s, q.z))
        for k in range(3):
            j = i + 2 * k; f.append((j, j + 1, j + 3, j + 2)); idx.append(1 if k == 2 else 3)
    malha("pas_" + nome, v, f, idx, h, liso=False)
ESCURO.use_backface_culling = False

antes = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=BARCO)
novos = [o for o in bpy.data.objects if o not in antes]
b = bpy.data.objects.new("barco", None); col.objects.link(b)
for o in novos:
    if o.parent is None: o.parent = b
bpy.context.view_layer.update()
pts = [o.matrix_world @ Vector(c) for o in novos if o.type == "MESH" for c in o.bound_box]
lim = [(min(p[i] for p in pts), max(p[i] for p in pts)) for i in range(3)]
comp = max(lim[0][1] - lim[0][0], lim[1][1] - lim[1][0]); k = 14 / comp; b.scale = (k, k, k)
print("BARCO", [o.name for o in novos], [[round(c * k, 2) for c in l] for l in lim])
runpy.run_path(os.path.join(AQUI, "exportar_glb.py"))["exportar"]("resgate", pasta=os.path.join(RAIZ, "web", "experiencias", "globo", "media"), animacoes=False)
