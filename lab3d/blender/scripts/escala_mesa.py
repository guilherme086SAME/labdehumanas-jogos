"""Mesa, régua e alfinetes do Zoom de escalas (lab3d/web/experiencias/mapa).

Uso, fora do Blender aberto:
    D:\\blender.exe -b --factory-startup --python lab3d/blender/scripts/escala_mesa.py

Monta a cena do zero, salva em blender/cenas/escala-mesa.blend e exporta web/modelos/escala-mesa.glb.
Tudo em metros, com as medidas de verdade: régua escolar de acrílico de 30 cm (graduada em centímetros e
milímetros, o zero a 1 cm da ponta), alfinetes de mapa com cabeça de 8 mm e tampo de mesa de madeira.
A folha do mapa não está aqui: é um plano com a imagem do IBGE, posto pelo three.js.

Origem de cada peça, para o three.js:
- Regua: no traço do zero, na face de baixo; o eixo +X segue a graduação.
- AlfineteA, AlfineteB: na ponta da agulha.
- Mesa: no centro da face de cima (a folha fica em y = 0 no three.js).

Textura da mesa: Fine Grained Wood, Poly Haven (CC0), em _pacotes/polyhaven/fine_grained_wood (2k,
reduzida a 1k na exportação).
Peças da mesa, também da Poly Haven (CC0), em _pacotes/polyhaven/<nome> (glTF 1k): Seadogs Compass (Benny Weimer)
e Desk Lamp Arm 01 (Kuutti Siitonen e Yann Kervran). A luz da luminária é um holofote posto pelo three.js.
"""
import math
import os
import runpy

import bpy
import bmesh
from mathutils import Matrix

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))


def _achar_pacotes():
    # _pacotes fica na raiz do repositório principal; numa worktree, sobe até achar
    d = RAIZ
    while True:
        c = os.path.join(d, "_pacotes")
        if os.path.isdir(c):
            return c
        if os.path.dirname(d) == d:
            raise FileNotFoundError("_pacotes")
        d = os.path.dirname(d)


PACOTES = os.path.join(_achar_pacotes(), "polyhaven", "fine_grained_wood")
POLYHAVEN = os.path.join(_achar_pacotes(), "polyhaven")
# Peças da mesa do cartógrafo, todas da Poly Haven (CC0), em tamanho real. Posição em metros na vista do three.js
# convertida para o Blender: (x, -z). Ficam fora da folha e do caminho dos alfinetes e da escala gráfica.
PECAS = [
    # nome, x, y (Blender), giro em graus, deitar (para peça que vem de pé no arquivo)
    ("seadogs_compass", -0.04, 0.128, 105, False),
    ("desk_lamp_arm_01", -0.48, 0.36, -40, False),
]


def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def material(nome, cor, rugosidade=0.5, metal=0.0, alfa=1.0, transmissao=0.0):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rugosidade
    b.inputs["Metallic"].default_value = metal
    if alfa < 1:
        b.inputs["Alpha"].default_value = alfa
        m.blend_method = "BLEND"
    if transmissao:
        b.inputs["Transmission Weight"].default_value = transmissao
    return m


def caixa(nome, dx, dy, dz, centro=(0, 0, 0)):
    me = bpy.data.meshes.new(nome)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x = v.co.x * dx + centro[0]
        v.co.y = v.co.y * dy + centro[1]
        v.co.z = v.co.z * dz + centro[2]
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(nome, me)
    bpy.context.collection.objects.link(ob)
    return ob


def juntar(objetos, nome):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objetos:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objetos[0]
    bpy.ops.object.join()
    ob = bpy.context.active_object
    ob.name = nome
    return ob


def mesa():
    ob = caixa("Mesa", 2.0, 1.4, 0.03, (0, 0, -0.015))
    m = bpy.data.materials.new("Madeira")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(os.path.join(PACOTES, "fine_grained_wood_col_2k.jpg"))
    rug = nt.nodes.new("ShaderNodeTexImage")
    rug.image = bpy.data.images.load(os.path.join(PACOTES, "fine_grained_wood_rough_2k.jpg"))
    rug.image.colorspace_settings.name = "Non-Color"
    nt.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(rug.outputs["Color"], b.inputs["Roughness"])
    ob.data.materials.append(m)
    # UV pela vista de cima: a foto da Poly Haven cobre 30 cm; os veios correm no comprimento da mesa
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bm = bmesh.from_edit_mesh(ob.data)
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for lp in f.loops:
            x, y, z = lp.vert.co
            if abs(f.normal.z) > 0.5:
                lp[uv].uv = (y / 0.3 + 0.5, x / 0.3 + 0.5)
            else:
                lp[uv].uv = ((x + y) / 0.3, z / 0.3)
    bmesh.update_edit_mesh(ob.data)
    bpy.ops.object.mode_set(mode="OBJECT")
    ob.select_set(False)
    return ob


def texto_malha(txt, tamanho, x, y, z):
    bpy.ops.object.text_add(location=(x, y, z))
    t = bpy.context.active_object
    t.data.body = txt
    t.data.size = tamanho
    t.data.align_x = "CENTER"
    t.data.align_y = "TOP"
    bpy.ops.object.convert(target="MESH")
    return bpy.context.active_object


def regua():
    comprimento, largura, espessura = 0.32, 0.032, 0.002
    zero = 0.01  # o zero fica a 1 cm da ponta
    corpo = caixa("Regua", comprimento, largura, espessura, (comprimento / 2 - zero, largura / 2, espessura / 2))
    corpo.data.materials.append(material("Acrilico", (0.86, 0.93, 0.95), rugosidade=0.08, alfa=0.55))
    tracos = []
    topo = espessura + 0.00005
    for mm in range(0, 301):
        if mm % 10 == 0:
            h, w = 0.008, 0.00035
        elif mm % 5 == 0:
            h, w = 0.0055, 0.0003
        else:
            h, w = 0.0035, 0.00025
        tracos.append(caixa("t", w, h, 0.0001, (mm / 1000, h / 2, topo)))
    numeros = []
    for cm in range(0, 31):
        n = texto_malha(str(cm), 0.0042, cm / 100, 0.0145, topo)
        numeros.append(n)
    marcas = juntar(tracos + numeros, "ReguaTracos")
    marcas.data.materials.clear()
    marcas.data.materials.append(material("TintaRegua", (0.04, 0.05, 0.07), rugosidade=0.6))
    marcas.parent = corpo
    return corpo


def alfinete(nome, cor):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.004, segments=24, ring_count=12, location=(0, 0, 0.016))
    cabeca = bpy.context.active_object
    cabeca.data.materials.append(material(nome + "Cabeca", cor, rugosidade=0.25))
    bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.00001, radius2=0.0003, depth=0.013,
                                    location=(0, 0, 0.0065))
    agulha = bpy.context.active_object
    agulha.data.materials.append(material(nome + "Agulha", (0.8, 0.8, 0.82), rugosidade=0.2, metal=1.0))
    ob = juntar([cabeca, agulha], nome)
    bpy.ops.object.shade_smooth()
    return ob


def peca(nome, x, y, giro, deitar):
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(POLYHAVEN, nome, nome + "_1k.gltf"))
    novos = [o for o in bpy.data.objects if o not in antes]
    malhas = [o for o in novos if o.type == "MESH"]
    # aplica as transformações herdadas antes de juntar, para a peça ficar inteira e sem pai
    bpy.ops.object.select_all(action="DESELECT")
    for o in malhas:
        o.select_set(True)
    bpy.context.view_layer.objects.active = malhas[0]
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for o in novos:
        if o.type != "MESH":
            bpy.data.objects.remove(o)
    ob = juntar(malhas, nome) if len(malhas) > 1 else malhas[0]
    ob.name = nome
    if deitar:
        ob.data.transform(Matrix.Rotation(math.radians(90), 4, "X"))
    # apoia na mesa: o ponto mais baixo em z = 0, centro da base na origem
    vs = [ob.matrix_world @ v.co for v in ob.data.vertices]
    cx = (min(v.x for v in vs) + max(v.x for v in vs)) / 2
    cy = (min(v.y for v in vs) + max(v.y for v in vs)) / 2
    z0 = min(v.z for v in vs)
    for v in ob.data.vertices:
        v.co.x -= cx; v.co.y -= cy; v.co.z -= z0
    ob.location = (x, y, 0)
    ob.rotation_euler = (0, 0, math.radians(giro))
    d = ob.dimensions
    print(f"peça {nome}: {d.x:.3f} × {d.y:.3f} × {d.z:.3f} m, {len(ob.data.vertices)} vértices")
    return ob


def montar():
    limpar()
    mesa()
    regua()
    a = alfinete("AlfineteA", (0.78, 0.08, 0.06))
    b = alfinete("AlfineteB", (0.07, 0.25, 0.75))
    a.location.x, b.location.x = -0.05, 0.05
    for p in PECAS:
        peca(*p)
    os.makedirs(os.path.join(RAIZ, "blender", "cenas"), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(RAIZ, "blender", "cenas", "escala-mesa.blend"))
    for img in bpy.data.images:
        if img.size[0] > 1024:
            img.scale(1024, 1024)
    m = runpy.run_path(os.path.join(AQUI, "exportar_glb.py"))
    m["exportar"]("escala-mesa", export_image_format="WEBP")


montar()
