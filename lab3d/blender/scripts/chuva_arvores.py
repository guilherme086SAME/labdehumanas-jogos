"""Árvores da mata do Faça chover: renderiza árvores da Poly Haven (CC0) de três lados, para planos cruzados.

Uso: D:\\blender.exe -b --factory-startup --python lab3d/blender/scripts/chuva_arvores.py

As árvores originais têm de 1 a 2 milhões de triângulos e não rodam no celular. Cada uma é renderizada
(Eevee, luz do céu nublado, fundo transparente) a 0°, 60° e 120°, numa câmera ortográfica horizontal, e as três
vistas vão lado a lado numa imagem. O chuva_encosta.py monta com ela três planos verticais cruzados.
Saída: blender/renders/arvore-<nome>.png e .txt (largura e altura reais da árvore, em metros).
"""
import math
import os

import bpy
import mathutils

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
d = RAIZ
while not os.path.isdir(os.path.join(d, "_pacotes")):
    d = os.path.dirname(d)
PH = os.path.join(d, "_pacotes", "polyhaven")
SAIDA = os.path.join(RAIZ, "blender", "renders")
LADO = 512   # pixels da largura de cada vista


def renderizar(nome):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    cena = bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=os.path.join(PH, nome, nome + "_1k.gltf"))
    malhas = [o for o in cena.objects if o.type == "MESH"]
    pts = [o.matrix_world @ mathutils.Vector(c) for o in malhas for c in o.bound_box]
    mn = mathutils.Vector([min(p[i] for p in pts) for i in range(3)])
    mx = mathutils.Vector([max(p[i] for p in pts) for i in range(3)])
    larg = max(mx.x - mn.x, mx.y - mn.y)
    alt = mx.z - mn.z
    centro = (mn + mx) / 2
    # luz: céu nublado da Poly Haven, sem sol, para a sombra não brigar com a da cena
    mundo = bpy.data.worlds.new("ceu")
    cena.world = mundo
    mundo.use_nodes = True
    nt = mundo.node_tree
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(os.path.join(PH, "kloofendal_overcast_puresky", "kloofendal_overcast_puresky_4k.hdr"))
    nt.links.new(env.outputs["Color"], nt.nodes["Background"].inputs["Color"])
    nt.nodes["Background"].inputs["Strength"].default_value = 1.2
    for motor in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        try:
            cena.render.engine = motor
            break
        except TypeError:
            continue
    cena.render.film_transparent = True
    cena.render.resolution_x = LADO
    cena.render.resolution_y = int(LADO * alt / larg)
    cena.render.image_settings.file_format = "PNG"
    cena.render.image_settings.color_mode = "RGBA"
    cena.view_settings.view_transform = "Standard"
    cam_dados = bpy.data.cameras.new("cam")
    cam_dados.type = "ORTHO"
    cam_dados.ortho_scale = max(larg, alt) * 1.02
    cam = bpy.data.objects.new("cam", cam_dados)
    cena.collection.objects.link(cam)
    cena.camera = cam
    vistas = []
    for k, ang in enumerate((0, 60, 120)):
        a = math.radians(ang)
        cam.location = (centro.x + 50 * math.sin(a), centro.y - 50 * math.cos(a), centro.z)
        cam.rotation_euler = (math.pi / 2, 0, a)
        arq = os.path.join(SAIDA, f"_{nome}_{k}.png")
        cena.render.filepath = arq
        bpy.ops.render.render(write_still=True)
        vistas.append(bpy.data.images.load(arq))
    # as três vistas lado a lado
    w, h = vistas[0].size
    atlas = bpy.data.images.new("atlas", w * 3, h, alpha=True)
    px = [0.0] * (w * 3 * h * 4)
    for k, im in enumerate(vistas):
        src = list(im.pixels)
        for y in range(h):
            a0 = (y * w) * 4
            b0 = (y * w * 3 + k * w) * 4
            px[b0:b0 + w * 4] = src[a0:a0 + w * 4]
    atlas.pixels = px
    destino = os.path.join(SAIDA, f"arvore-{nome}.png")
    atlas.filepath_raw = destino
    atlas.file_format = "PNG"
    atlas.save()
    for k in range(3):
        os.remove(os.path.join(SAIDA, f"_{nome}_{k}.png"))
    with open(os.path.join(SAIDA, f"arvore-{nome}.txt"), "w") as f:
        f.write(f"{max(larg, alt) * 1.02 * w / max(w, h):.3f} {max(larg, alt) * 1.02 * h / max(w, h):.3f} {mn.z - centro.z:.3f}\n")
    print("ARVORE", nome, round(larg, 2), round(alt, 2), w, h)


os.makedirs(SAIDA, exist_ok=True)
for n in ("island_tree_01", "island_tree_02"):
    renderizar(n)
