"""Árvore e carros de Um mapa para o Hu: web/experiencias/mapear/media/rua.glb.

Uso: D:\\blender.exe -b --factory-startup --python lab3d/blender/scripts/mapear_modelos.py [-- previa.png]

Árvore: CommonTree_4, do Stylized Nature MegaKit (Quaternius, CC0), com o tronco simplificado. Carros: Car Kit 3.1 (Kenney, CC0), com
4,3 m de comprimento (van, 5 m). Cada peça fica na origem, com a frente em +Y (Norte); a página as repete nos lugares.
"""
import math, os, runpy, sys
import bpy, bmesh
from mathutils import Vector, Matrix

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
d = RAIZ
while not os.path.isdir(os.path.join(d, "_pacotes")): d = os.path.dirname(d)
PAC = os.path.join(d, "_pacotes")
bpy.ops.wm.read_factory_settings(use_empty=True)

def importar(arq, nome):
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=arq)
    novos = [o for o in bpy.data.objects if o not in antes]; ms = [o for o in novos if o.type == "MESH"]
    bpy.context.view_layer.update()
    for o in ms:
        m = o.matrix_world.copy(); o.parent = None; o.data = o.data.copy(); o.data.transform(m); o.matrix_world = Matrix.Identity(4)
    for o in novos:
        if o.type != "MESH": bpy.data.objects.remove(o)
    return ms

def juntar(ms, nome):
    bpy.ops.object.select_all(action="DESELECT")
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    ms[0].name = ms[0].data.name = nome; return ms[0]

def caixa(o):
    v = [p.co for p in o.data.vertices]; return Vector([min(p[i] for p in v) for i in range(3)]), Vector([max(p[i] for p in v) for i in range(3)])

for k, (arq, comp) in enumerate((("sedan", 4.3), ("hatchback-sports", 4.0), ("suv", 4.4), ("van", 5.0), ("taxi", 4.3))):
    o = juntar(importar(os.path.join(PAC, "kenney-car", "Models", "GLB format", arq + ".glb"), arq), "carro_" + arq.split("-")[0])
    a, b = caixa(o); s = comp / (b.y - a.y)
    o.data.transform(Matrix.Rotation(math.pi, 4, "Z") @ Matrix.Scale(s, 4) @ Matrix.Translation(-Vector(((a.x + b.x) / 2, (a.y + b.y) / 2, a.z))))
    o.location.x = 6 * k + 8 if "--" in sys.argv else 0
    print(o.name, len(o.data.polygons), [round(v, 2) for v in (b - a) * s])

ms = importar(os.path.join(PAC, "quaternius-stylized-nature", "glTF", "CommonTree_4.gltf"), "arvore")
arv = juntar(ms, "arvore"); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.separate(type="MATERIAL"); bpy.ops.object.mode_set(mode="OBJECT")
for o in [o for o in bpy.data.objects if o.name.startswith("arvore")]:
    folha = "Leaves" in o.data.materials[0].name
    if not folha:
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.01); bm.to_mesh(o.data); bm.free()   # sem isto o tronco se rasga nas emendas
        m = o.modifiers.new("menos", "DECIMATE"); m.ratio = 0.13
    o.name = o.data.name = "folhas" if folha else "tronco"
    print(o.name, len(o.data.polygons), [i.image.name for i in o.data.materials[0].node_tree.nodes if i.type == "TEX_IMAGE"])
    n = o.data.materials[0].node_tree   # só a cor: as normais em imagem não fazem falta a esta distância
    for t in [t for t in n.nodes if t.type == "TEX_IMAGE" and "Normal." in t.image.name]: n.nodes.remove(t)
for im in bpy.data.images:
    if im.size[0] > 512: im.scale(512, 512); im.pack()

if "--" in sys.argv:
    c = bpy.context.scene; cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); c.collection.objects.link(cam); c.camera = cam
    cam.location = (14, -34, 16); cam.rotation_euler = (Vector((14, 0, 2)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    l = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); l.data.energy = 4; l.rotation_euler = (0.7, 0.3, 0); c.collection.objects.link(l)
    c.world = bpy.data.worlds.new("w"); c.world.use_nodes = True; c.world.node_tree.nodes["Background"].inputs[0].default_value = (.6, .7, .8, 1)
    c.view_settings.view_transform = "Standard"; c.render.resolution_x, c.render.resolution_y = 1200, 600; c.render.filepath = sys.argv[-1]; bpy.ops.render.render(write_still=True)
else:
    runpy.run_path(os.path.join(AQUI, "exportar_glb.py"))["exportar"]("rua", animacoes=False, draco=True, pasta=os.path.join(RAIZ, "web", "experiencias", "mapear", "media"), export_image_format="WEBP")
