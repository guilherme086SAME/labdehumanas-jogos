"""Encosta em corte do Faça chover (lab3d/web/experiencias/chuva).

Uso, fora do Blender aberto:
    D:\\blender.exe -b --factory-startup --python lab3d/blender/scripts/chuva_encosta.py

Monta a cena do zero, salva em blender/cenas/chuva-encosta.blend e exporta web/modelos/chuva-encosta.glb.
Medidas em metros (Blender: Norte = +Y, alto = +Z). A encosta sobe para o norte: 18 m de comprimento, 25% de
declive (4,5 m de desnível). O corte fica na borda de baixo (Y = 0) e mostra o solo até 3 m de profundidade.
Na frente do corte ficam a calçada, a rua e, mais ao sul, o córrego. As muretas entre as parcelas seguem até a borda
sul: são três parcelas de teste, e cada faixa tem o seu trecho de rua, o seu bueiro e o seu córrego.

Peças, para o three.js:
- Bloco, Muretas, Chao, Laterita, Rocha, Rua: fixos. Juntos formam um bloco-diagrama de 26,4 m x 35,6 m,
  recortado nos quatro lados até 7 m de profundidade, como os blocos dos livros.
- Cob_mata, Cob_terra, Cob_asfalto, Cob_parque: coberturas de uma parcela de 8 m, com a origem no meio da borda
  de baixo. O three.js clona a que precisar em cada parcela (centros em x = -8,6, 0 e 8,6). Cada uma traz a
  superfície e as camadas de cima do corte (0,5 m), com as plantas como filhas. Cob_terra tem a forma-chave
  "Sulcos" (os sulcos da erosão), que o three.js anima.
- Medidor: os dois potes de vidro, a calha e os canos de uma parcela, na mesma origem das coberturas.
- Divisas: as muretas entre as faixas, da calçada da encosta até a borda sul, atravessando a rua e o córrego.
- Bueiro, Saida: as três grelhas na sarjeta (uma por faixa, na ponta oeste dela) e as bocas dos canos no barranco
  do córrego.

Arte só de pacotes CC0: texturas da Poly Haven (forrest_ground_01, bark_brown_02, boulder_01, brown_mud_02, asphalt_02, gravel_floor_02,
red_laterite_soil_stones, rock_face_03, white_plaster_rough_01), a grama Grass001 da ambientCG
e plantas da Poly Haven: fern_02, shrub_04 e grass_medium_01 como malha; island_tree_01 e 02 renderizadas por
chuva_arvores.py e montadas em planos cruzados.
"""
import math
import os
import runpy

import bpy
import bmesh

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))

DECLIVE = 0.25          # 25%: sobe 0,25 m por metro
COMPR = 18.0            # comprimento da encosta (Y)
LARG = 8.0              # largura de uma parcela (X)
CAMADA = 0.5            # espessura das camadas de cima, que mudam com a cobertura
FUNDO = -3.0            # base do corte e nível da rua
CALCADA = FUNDO + 0.15  # meio-fio de 15 cm
CENTROS = (-8.6, 0.0, 8.6)


def _achar_pacotes():
    d = RAIZ
    while True:
        c = os.path.join(d, "_pacotes")
        if os.path.isdir(c):
            return c
        if os.path.dirname(d) == d:
            raise FileNotFoundError("_pacotes")
        d = os.path.dirname(d)


PAC = _achar_pacotes()
PH = os.path.join(PAC, "polyhaven")


def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)


# ---------- materiais ----------
_mats = {}


def mat_textura(nome, pasta, metros=2.0, tom=(1, 1, 1), rugosidade=None):
    """Material com a foto da Poly Haven; o UV de cada malha está em metros, a escala vem do mapeamento."""
    if nome in _mats:
        return _mats[nome]
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    base = os.path.join(PAC, pasta) if "/" in pasta else os.path.join(PH, pasta)
    arqs = os.listdir(base)
    dif = next(a for a in arqs if "_diff" in a or a.endswith("_Color.jpg"))
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(os.path.join(base, dif), check_existing=True)
    mapa = nt.nodes.new("ShaderNodeMapping")
    mapa.inputs["Scale"].default_value = (1 / metros, 1 / metros, 1)
    coord = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(coord.outputs["UV"], mapa.inputs["Vector"])
    nt.links.new(mapa.outputs["Vector"], tex.inputs["Vector"])
    nt.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    if tom != (1, 1, 1):
        m["tom"] = list(tom)   # o glTF não leva o nó de mistura: o three.js multiplica a cor (userData.tom)
    b.inputs["Roughness"].default_value = rugosidade if rugosidade is not None else 0.95
    _mats[nome] = m
    return m


def mat_cor(nome, cor, rugosidade=0.6, metal=0.0, alfa=1.0):
    if nome in _mats:
        return _mats[nome]
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rugosidade
    b.inputs["Metallic"].default_value = metal
    if alfa < 1:
        b.inputs["Alpha"].default_value = alfa
        m.blend_method = "BLEND"
    _mats[nome] = m
    return m


def MATS():
    return {
        "laterita": mat_textura("Laterita", "red_laterite_soil_stones", 2.0),
        "laterita_dura": mat_textura("LateritaCompactada", "red_laterite_soil_stones", 2.0, (0.78, 0.72, 0.68)),
        "folhas": mat_textura("Serapilheira", "forrest_ground_01", 2.5, (0.55, 0.52, 0.42)),
        "humus": mat_textura("SoloOrganico", "forrest_ground_01", 1.0, (0.3, 0.24, 0.18)),
        "barro": mat_textura("TerraNua", "brown_mud_02", 2.5),
        "crosta": mat_textura("Crosta", "brown_mud_02", 1.0, (0.7, 0.62, 0.55)),
        "asfalto": mat_textura("Asfalto", "asphalt_02", 3.0, rugosidade=0.85),
        "brita": mat_textura("Brita", "gravel_floor_02", 1.0),
        "grama": mat_textura("Grama", "ambientcg/Grass001", 2.0),
        "concreto": mat_textura("Concreto", "white_plaster_rough_01", 2.0, (0.78, 0.78, 0.76)),
    }


# ---------- malhas ----------
def objeto(nome, bm, mats):
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    ob = bpy.data.objects.new(nome, me)
    bpy.context.collection.objects.link(ob)
    return ob


def uv_caixa(bm):
    """UV em metros pela face: de cima pelo plano XY, de frente por XZ, de lado por YZ."""
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        for lp in f.loops:
            x, y, z = lp.vert.co
            if abs(n.z) >= max(abs(n.x), abs(n.y)):
                lp[uv].uv = (x, y)
            elif abs(n.y) >= abs(n.x):
                lp[uv].uv = (x, z)
            else:
                lp[uv].uv = (y, z)


def prisma(bm, perfil_yz, x0, x1, mat=0):
    """Extruda um polígono no plano YZ (sentido anti-horário visto de +X) de x0 a x1."""
    a = [bm.verts.new((x0, y, z)) for y, z in perfil_yz]
    b = [bm.verts.new((x1, y, z)) for y, z in perfil_yz]
    n = len(perfil_yz)
    faces = [bm.faces.new(list(reversed(a))), bm.faces.new(b)]
    for i in range(n):
        j = (i + 1) % n
        faces.append(bm.faces.new((a[i], a[j], b[j], b[i])))
    for f in faces:
        f.material_index = mat
    return faces


def caixa(bm, x0, x1, y0, y1, z0, z1, mat=0):
    return prisma(bm, [(y0, z0), (y1, z0), (y1, z1), (y0, z1)], x0, x1, mat)


def bloco(M):
    bm = bmesh.new()
    xm = CENTROS[2] + LARG / 2 + 0.6
    prisma(bm, [(0, FUNDO), (COMPR, FUNDO), (COMPR, COMPR * DECLIVE - CAMADA), (0, -CAMADA)], -xm, xm)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    uv_caixa(bm)
    return objeto("Bloco", bm, [M["laterita"]])


def muretas(M):
    bm = bmesh.new()
    xs = [CENTROS[0] - LARG / 2 - 0.6, CENTROS[0] + LARG / 2, CENTROS[1] + LARG / 2, CENTROS[2] + LARG / 2]
    topo = COMPR * DECLIVE
    for x in xs:
        prisma(bm, [(0, -CAMADA), (COMPR, topo - CAMADA), (COMPR, topo + 0.3), (0, 0.3)], x, x + 0.6)
    xm = CENTROS[2] + LARG / 2 + 0.6
    caixa(bm, -xm, xm, COMPR, COMPR + 0.6, FUNDO, topo + 0.3)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    uv_caixa(bm)
    return objeto("Muretas", bm, [M["concreto"]])


def cobertura(nome, mat_sup, camadas, M, sulcos=False):
    """Superfície de 8 m x 18 m na encosta e as camadas do corte, de cima para baixo: [(espessura, material)].

    As camadas descem da fileira da frente da própria superfície: os sulcos cortam também o corte."""
    nx, ny = (48, 72) if sulcos else (8, 18)
    bm = bmesh.new()
    mats = [mat_sup] + [m for _, m in camadas]
    vs = [[bm.verts.new((-LARG / 2 + LARG * i / nx, COMPR * j / ny, COMPR * j / ny * DECLIVE))
           for j in range(ny + 1)] for i in range(nx + 1)]
    for i in range(nx):
        for j in range(ny):
            bm.faces.new((vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1])).material_index = 0
    acima = [vs[i][0] for i in range(nx + 1)]
    prof = 0.0
    for k, (esp, _) in enumerate(camadas):
        prof += esp
        abaixo = [bm.verts.new((v.co.x, 0, -prof)) for v in acima]
        for i in range(nx):
            bm.faces.new((acima[i], abaixo[i], abaixo[i + 1], acima[i + 1])).material_index = k + 1
        acima = abaixo
    bm.normal_update()
    uv_caixa(bm)
    ob = objeto(nome, bm, mats)
    for f in ob.data.polygons:
        f.use_smooth = f.material_index == 0   # superfície lisa: os vértices não se repetem no arquivo
    if sulcos:
        sulcar(ob)
    return ob


def sulcar(ob):
    """Forma-chave com cinco sulcos que descem a encosta, mais fundos embaixo, onde junta mais água."""
    ob.shape_key_add(name="Basis")
    sk = ob.shape_key_add(name="Sulcos")
    trilhas = [-3.1, -1.6, 0.1, 1.7, 3.2]
    for v in ob.data.vertices:
        x, y, z = v.co
        if y > 0.01 or z > -0.001:   # superfície e o topo do corte
            prof = 0.0
            for k, x0 in enumerate(trilhas):
                xc = x0 + 0.28 * math.sin(y * 0.55 + k * 1.7)
                d = (0.12 + 0.33 * (1 - y / COMPR)) * min(1.0, y / 2.0 + 0.4)
                prof = max(prof, d * math.exp(-((x - xc) / 0.38) ** 2))
            sk.data[v.index].co = (x, y, z - prof)


RENDERS = os.path.join(RAIZ, "blender", "renders")
_proto = {}


def malha_planta(nome, taxa=1.0):
    """Planta da Poly Haven (CC0) como malha única, com só a cor da folha (sem relevo), para pesar pouco."""
    if nome in _proto:
        return _proto[nome]
    antes = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(PH, nome, nome + "_1k.gltf"))
    novos = [o for o in bpy.context.scene.objects if o not in antes]
    malhas = [o for o in novos if o.type == "MESH"]
    for o in malhas:
        mw = o.matrix_world.copy()
        o.parent = None
        o.matrix_world = mw
    for o in novos:
        if o.type != "MESH":
            bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in malhas:
        o.select_set(True)
    bpy.context.view_layer.objects.active = malhas[0]
    if len(malhas) > 1:
        bpy.ops.object.join()
    ob = bpy.context.active_object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if taxa < 0.1:   # malha escaneada: os vértices vêm duplicados nas costuras e travam a redução
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.002)
        bm.to_mesh(ob.data)
        bm.free()
    if taxa < 1:
        mod = ob.modifiers.new("menos", "DECIMATE")
        mod.ratio = taxa
        bpy.ops.object.modifier_apply(modifier=mod.name)
    m = bpy.data.materials.new("Planta_" + nome)
    m.use_nodes = True
    tex = m.node_tree.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(os.path.join(PH, nome, "textures", nome + "_diff_1k.jpg"), check_existing=True)
    b = m.node_tree.nodes["Principled BSDF"]
    m.node_tree.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.8
    m.use_backface_culling = False
    ob.data.materials.clear()
    ob.data.materials.append(m)
    me = ob.data
    me.name = "Planta_" + nome
    bpy.data.objects.remove(ob)
    _proto[nome] = me
    return me


def malha_arvore(nome):
    """Três planos verticais cruzados com as vistas renderizadas por chuva_arvores.py."""
    if nome in _proto:
        return _proto[nome]
    w, h, base_z = map(float, open(os.path.join(RENDERS, f"arvore-{nome}.txt")).read().split())
    zb = -h / 2 - base_z
    bm = bmesh.new()
    uv = bm.loops.layers.uv.verify()
    for k, ang in enumerate((0, 60, 120)):
        a = math.radians(ang)
        dx, dy = math.cos(a) * w / 2, math.sin(a) * w / 2
        vs = [bm.verts.new((-dx, -dy, zb)), bm.verts.new((dx, dy, zb)),
              bm.verts.new((dx, dy, zb + h)), bm.verts.new((-dx, -dy, zb + h))]
        f = bm.faces.new(vs)
        for lp, (u, v) in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
            lp[uv].uv = ((k + u) / 3, v)
    me = bpy.data.meshes.new("Arvore_" + nome)
    bm.to_mesh(me)
    bm.free()
    m = bpy.data.materials.new("Leaves_arvore_" + nome)   # "Leaves": o three.js corta pela transparência
    m.use_nodes = True
    tex = m.node_tree.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(os.path.join(RENDERS, f"arvore-{nome}.png"))
    b = m.node_tree.nodes["Principled BSDF"]
    m.node_tree.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    m.node_tree.links.new(tex.outputs["Alpha"], b.inputs["Alpha"])
    m.use_backface_culling = False
    me.materials.append(m)
    _proto[nome] = me
    return me


def plantar(lista, pai):
    """lista: [(modelo, x, y, escala, giro)] na parcela; y ao longo da encosta. Cópias ligadas: uma malha só."""
    for n, (modelo, x, y, esc, giro) in enumerate(lista):
        me = malha_arvore(modelo) if modelo.startswith("island") else malha_planta(modelo, TAXA.get(modelo, 1.0))
        ob = bpy.data.objects.new(f"{pai.name}_planta{n}", me)
        bpy.context.collection.objects.link(ob)
        ob.location = (x, y, y * DECLIVE - 0.03)
        ob.rotation_euler.z = giro
        ob.scale = (esc, esc, esc)
        ob.parent = pai


TAXA = {"shrub_04": 0.3, "grass_medium_01": 0.35, "fern_02": 0.6}


def mata_densa():
    """Mata fechada: árvores em grade com sorteio fixo, sub-bosque de arbustos e samambaias entre elas."""
    import random
    r = random.Random(7)
    lista = []
    for linha in range(6):
        for col in range(3):
            if (linha, col) in ((0, 1),):        # clareira na frente, para ver o chão e as raízes do corte
                continue
            x = -2.6 + col * 2.6 + r.uniform(-0.7, 0.7)
            y = 1.2 + linha * 3.0 + r.uniform(-0.8, 0.8)
            lista.append((r.choice(("island_tree_01", "island_tree_02")), x, y, r.uniform(1.0, 1.35), r.uniform(0, 6.28)))
    for _ in range(14):
        lista.append(("shrub_04", r.uniform(-3.3, 3.3), r.uniform(0.6, 17.4), r.uniform(3.0, 4.2), r.uniform(0, 6.28)))
    for _ in range(22):
        lista.append(("fern_02", r.uniform(-3.4, 3.4), r.uniform(0.4, 17.6), r.uniform(1.1, 1.6), r.uniform(0, 6.28)))
    return lista


def raizes(pai):
    """Raízes saindo do corte da mata, no solo de cima: a casca é a bark_brown_02 da Poly Haven."""
    import random
    r = random.Random(3)
    casca = mat_textura("Casca", "bark_brown_02", 0.5, (0.8, 0.72, 0.65))
    bm = bmesh.new()
    for _ in range(13):
        x, z = r.uniform(-3.7, 3.7), -0.02
        grossura = r.uniform(0.025, 0.05)
        pts = [(x, -0.015, z)]
        for _k in range(4):
            x += r.uniform(-0.3, 0.3)
            z -= r.uniform(0.05, 0.11)
            pts.append((x, -r.uniform(0.008, 0.03), z))
        for kk in range(4):
            cano(bm, pts[kk], pts[kk + 1], grossura * (1 - kk * 0.2), 0)
    uv_caixa(bm)
    ob = objeto(pai.name + "_raizes", bm, [casca])
    ob.parent = pai
    return ob


def pedras():
    """Seixos da Poly Haven (boulder_01) no leito e nas margens do córrego."""
    import random
    r = random.Random(11)
    me = malha_planta("boulder_01", 0.02)
    tam = max(me.vertices[i].co[j] for i in range(len(me.vertices)) for j in (0, 1)) * 2 or 1
    for n in range(16):
        # na linha d'água das duas margens, meio enterradas: aparecem acima da água
        y = r.choice((r.uniform(CORREGO[0] + 0.5, CORREGO[0] + 1.0), r.uniform(CORREGO[1] - 1.0, CORREGO[1] - 0.5)))
        ob = bpy.data.objects.new(f"Pedra{n}", me)
        bpy.context.collection.objects.link(ob)
        ob.location = (r.uniform(-12.8, 12.8), y, chao_z(y) - 0.05)
        e = r.uniform(0.35, 0.8) / tam
        ob.scale = (e, e * r.uniform(0.8, 1.2), e * r.uniform(0.5, 0.8))
        ob.rotation_euler.z = r.uniform(0, 6.28)


def refinar(ob, passo=1.0):
    """Divide as faces grandes para a sombra dos cantos (gravada nos vértices) ter onde aparecer."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    for _ in range(7):
        longas = [e for e in bm.edges if e.calc_length() > passo]
        if not longas:
            break
        bmesh.ops.subdivide_edges(bm, edges=longas, cuts=1, use_grid_fill=True)
    bm.to_mesh(ob.data)
    bm.free()


def assar_sombra_dos_cantos():
    """Oclusão ambiente do Cycles gravada como cor de vértice: escurece cantos, pés de muro e o fundo do córrego."""
    cena = bpy.context.scene
    cena.render.engine = "CYCLES"
    cena.cycles.samples = 64
    cena.cycles.device = "CPU"
    if cena.world is None:
        cena.world = bpy.data.worlds.new("Mundo")
    cena.world.light_settings.distance = 1.2
    alvos = ["Rua", "Chao", "Muretas", "Divisas", "Bloco", "Saida", "Cob_mata", "Cob_terra", "Cob_asfalto", "Cob_parque"]
    for nome in alvos:
        ob = bpy.data.objects[nome]
        if not ob.data.shape_keys:
            refinar(ob)
        cor = ob.data.color_attributes.new("Sombra", "BYTE_COLOR", "CORNER")
        ob.data.color_attributes.active_color = cor
    escondidos = [o for o in bpy.data.objects if o.type == "MESH" and (o.parent is not None or o.name in ("Medidor", "Bueiro"))]
    for o in escondidos:
        o.hide_render = True
    lugar = {"Cob_mata": -8.6, "Cob_terra": 0.0, "Cob_asfalto": 8.6, "Cob_parque": 8.6}

    def assar(nomes, fora):
        for n, x in lugar.items():
            bpy.data.objects[n].location.x = x
            bpy.data.objects[n].hide_render = n in fora
        bpy.ops.object.select_all(action="DESELECT")
        for n in nomes:
            bpy.data.objects[n].select_set(True)
        bpy.context.view_layer.objects.active = bpy.data.objects[nomes[0]]
        bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")

    assar([n for n in alvos if n != "Cob_parque"], {"Cob_parque"})
    assar(["Cob_parque"], {"Cob_asfalto"})
    for n in lugar:
        bpy.data.objects[n].location.x = 0
        bpy.data.objects[n].hide_render = False
    for o in escondidos:
        o.hide_render = False
    for nome in alvos:   # sombra suave: o canto mais fechado fica com 45% da luz, não preto
        for d in bpy.data.objects[nome].data.color_attributes["Sombra"].data:
            c = d.color
            v = 0.45 + 0.55 * c[0]
            d.color = (v, v, v, 1)


def coberturas(M):
    mata = cobertura("Cob_mata", M["folhas"], [(0.35, M["humus"]), (0.15, M["laterita"])], M)
    plantar(mata_densa(), mata)
    raizes(mata)
    cobertura("Cob_terra", M["barro"], [(0.08, M["crosta"]), (0.42, M["laterita"])], M, sulcos=True)
    cobertura("Cob_asfalto", M["asfalto"], [(0.1, M["asfalto"]), (0.35, M["brita"]), (0.05, M["laterita_dura"])], M)
    parque = cobertura("Cob_parque", M["grama"], [(0.25, M["humus"]), (0.25, M["laterita"])], M)
    plantar([
        ("island_tree_02", -2.2, 6.0, 1.6, 1.0), ("island_tree_01", 2.0, 13.0, 1.4, 2.5),
        ("grass_medium_01", -1.0, 2.0, 1.0, 0.0), ("grass_medium_01", 1.8, 3.5, 1.0, 1.0),
        ("grass_medium_01", -3.0, 9.5, 1.0, 2.0), ("grass_medium_01", 0.5, 8.0, 1.0, 3.0),
        ("grass_medium_01", 3.0, 10.0, 1.0, 4.0), ("grass_medium_01", -0.8, 15.5, 1.0, 5.0),
        ("shrub_04", 3.1, 1.6, 0.8, 0.4),
    ], parque)


def cilindro(bm, x, y, z0, z1, r, seg=24, tampa_baixo=True, tampa_cima=True, mat=0):
    res = bmesh.ops.create_cone(bm, cap_ends=False, segments=seg, radius1=r, radius2=r, depth=z1 - z0,
                                matrix=__import__("mathutils").Matrix.Translation((x, y, (z0 + z1) / 2)))
    vs = res["verts"]
    baixo = [v for v in vs if v.co.z < (z0 + z1) / 2]
    cima = [v for v in vs if v.co.z > (z0 + z1) / 2]
    for f in {f for v in vs for f in v.link_faces}:
        f.material_index = mat
    if tampa_baixo:
        bm.faces.new(sorted(baixo, key=lambda v: -math.atan2(v.co.y - y, v.co.x - x))).material_index = mat
    if tampa_cima:
        bm.faces.new(sorted(cima, key=lambda v: math.atan2(v.co.y - y, v.co.x - x))).material_index = mat


def cano(bm, a, b, r, mat):
    """Cano reto de a até b (pontos 3D), com seis lados."""
    import mathutils
    a, b = mathutils.Vector(a), mathutils.Vector(b)
    d = b - a
    rot = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
    m = mathutils.Matrix.Translation((a + b) / 2) @ rot
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=r, radius2=r, depth=d.length, matrix=m)
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mat


POTE_R, POTE_H, POTE_Y = 0.42, 1.2, -0.5
POTE_X = (-1.5, 1.5)    # pote do escoamento (esquerda) e da infiltração (direita), em relação ao centro


def medidor(M):
    vidro = mat_cor("Vidro", (0.85, 0.93, 0.97), rugosidade=0.05, alfa=0.22)
    metal = mat_cor("Calha", (0.55, 0.57, 0.6), rugosidade=0.45, metal=0.6)
    base = mat_cor("BasePote", (0.12, 0.13, 0.15), rugosidade=0.7)
    bm = bmesh.new()
    for x in POTE_X:
        cilindro(bm, x, POTE_Y, CALCADA, CALCADA + POTE_H, POTE_R, seg=32, tampa_cima=False, mat=0)
        cilindro(bm, x, POTE_Y, CALCADA, CALCADA + 0.04, POTE_R + 0.03, seg=32, mat=2)
    # calha na borda de baixo da parcela, levemente inclinada para o cano do escoamento
    caixa(bm, -LARG / 2, LARG / 2, -0.45, 0.0, -0.22, -0.18, mat=1)
    caixa(bm, -LARG / 2, LARG / 2, -0.45, -0.41, -0.22, 0.0, mat=1)
    xe = POTE_X[0]
    cano(bm, (xe, -0.25, -0.2), (xe, -0.25, CALCADA + POTE_H + 0.12), 0.07, 1)
    xi = POTE_X[1]
    zi = CALCADA + POTE_H + 0.25
    cano(bm, (xi, 0.02, zi), (xi, -0.3, zi), 0.06, 1)
    cano(bm, (xi, -0.3, zi), (xi, -0.3, zi - 0.13), 0.06, 1)
    uv_caixa(bm)
    return objeto("Medidor", bm, [vidro, metal, base])


XB = CENTROS[2] + LARG / 2 + 0.6     # meia largura do bloco-diagrama (13,2 m)
YS, YN, ZB = -17.0, COMPR + 0.6, -7.0  # borda sul, borda norte e base do bloco-diagrama
ROCHA = -5.5                           # topo da rocha alterada, embaixo da laterita
CORREGO = (-14.5, -10.5)               # margens (Y) do córrego; fundo 1,6 m abaixo do chão
RUA = (-8.8, 0.0)                      # da calçada de lá à calçada da encosta
BASE_RUA = FUNDO - 0.4                 # fundo da brita sob a rua
DIVISAS = (CENTROS[0] + LARG / 2, CENTROS[1] + LARG / 2)   # x de onde começa cada mureta de dentro (0,6 m)
BUEIROS_X = (-12.9, -3.7, 4.9)         # ponta oeste da grelha de cada faixa


def chao_z(y):
    y0, y1 = CORREGO
    if y0 < y < y1:
        t = (y - y0) / (y1 - y0)
        return FUNDO - 1.6 * math.sin(math.pi * t) ** 0.7
    return FUNDO


def topo_por_normal(ob, mat_topo, filtro=None):
    """Faces viradas para cima recebem o material do chão (o resto fica com o do corte)."""
    i = len(ob.data.materials)
    ob.data.materials.append(mat_topo)
    for f in ob.data.polygons:
        if f.normal.z > 0.15 and (filtro is None or filtro(f.center)):   # as margens inclinadas também têm grama
            f.material_index = i


def base(M):
    """O bloco-diagrama: rocha, laterita e solo de cima, recortados nos quatro lados."""
    rocha = mat_textura("Rocha", "rock_face_03", 3.0)
    bm = bmesh.new()
    caixa(bm, -XB, XB, YS, YN, ZB, ROCHA)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    uv_caixa(bm)
    objeto("Rocha", bm, [rocha])
    # laterita: sob o solo de cima ao sul, sob a brita na rua e sob o bloco da encosta
    ys = [YS] + [CORREGO[0] + k * 0.25 for k in range(17)] + [RUA[0]]
    topo = [(y, chao_z(y) - 0.4) for y in ys] + [(RUA[0], BASE_RUA), (RUA[1], BASE_RUA), (RUA[1], FUNDO), (YN, FUNDO)]
    bm = bmesh.new()
    prisma(bm, [(YS, ROCHA), (YN, ROCHA)] + list(reversed(topo)), -XB, XB)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    uv_caixa(bm)
    objeto("Laterita", bm, [M["laterita"]])
    # solo de cima, com grama, ao sul da rua; no leito do córrego, lama
    ys = [YS] + [CORREGO[0] + k * 0.25 for k in range(17)] + [RUA[0]]
    cima = [(y, chao_z(y)) for y in ys]
    baixo = [(y, z - 0.4) for y, z in cima]
    bm = bmesh.new()
    prisma(bm, baixo + list(reversed(cima)), -XB, XB)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    uv_caixa(bm)
    ob = objeto("Chao", bm, [M["humus"]])
    topo_por_normal(ob, M["grama"], lambda c: not (CORREGO[0] + 0.7 < c.y < CORREGO[1] - 0.7))
    topo_por_normal(ob, M["barro"], lambda c: CORREGO[0] + 0.7 < c.y < CORREGO[1] - 0.7)
    for f in ob.data.polygons:
        f.use_smooth = f.normal.z > 0.5
    # bocas dos canos dos bueiros, no barranco norte do córrego
    bm = bmesh.new()
    for x in BUEIROS_X:
        cano(bm, (x + 0.5, -9.4, FUNDO - 0.75), (x + 0.5, -10.9, FUNDO - 0.95), 0.3, 0)
    uv_caixa(bm)
    objeto("Saida", bm, [M["concreto"]])


def rua(M):
    bm = bmesh.new()
    caixa(bm, -XB, XB, -1.4, 0.0, BASE_RUA, CALCADA, mat=0)          # calçada da encosta
    caixa(bm, -XB, XB, -7.4, -1.4, FUNDO - 0.08, FUNDO + 0.02, mat=1)  # asfalto, 10 cm
    caixa(bm, -XB, XB, -7.4, -1.4, BASE_RUA, FUNDO - 0.08, mat=2)      # brita da base
    caixa(bm, -XB, XB, RUA[0], -7.4, BASE_RUA, CALCADA, mat=0)       # calçada do outro lado
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    uv_caixa(bm)
    ob = objeto("Rua", bm, [M["concreto"], M["asfalto"], M["brita"]])
    # um bueiro por faixa, na sarjeta, na ponta oeste da faixa
    grelha = mat_cor("Grelha", (0.08, 0.08, 0.09), rugosidade=0.5, metal=0.7)
    bm = bmesh.new()
    for x0 in BUEIROS_X:
        caixa(bm, x0, x0 + 1.0, -1.95, -1.45, FUNDO + 0.022, FUNDO + 0.03, mat=1)
        for k in range(9):
            x = x0 + 0.05 + k * 0.11
            caixa(bm, x, x + 0.04, -1.93, -1.47, FUNDO + 0.03, FUNDO + 0.045)
    uv_caixa(bm)
    objeto("Bueiro", bm, [grelha, mat_cor("Fundo", (0.01, 0.01, 0.01), 1.0)])
    return ob


def divisas(M):
    """As muretas de dentro seguem até a borda sul, enterradas meio metro, 35 cm acima da rua e das margens."""
    topo = FUNDO + 0.35
    ys = [0.0, RUA[1] - 0.01, RUA[0] + 0.01] + [CORREGO[1] - k * 0.25 for k in range(17)] + [YS]
    fundo = [(y, (BASE_RUA - 0.1) if RUA[0] <= y <= RUA[1] else chao_z(y) - 0.5) for y in ys]
    perfil = [(0.0, topo), (YS, topo)] + list(reversed(fundo))
    bm = bmesh.new()
    for x in DIVISAS:
        prisma(bm, perfil, x, x + 0.6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    uv_caixa(bm)
    return objeto("Divisas", bm, [M["concreto"]])


def montar():
    limpar()
    M = MATS()
    bloco(M)
    muretas(M)
    divisas(M)
    coberturas(M)
    medidor(M)
    rua(M)
    base(M)
    pedras()
    assar_sombra_dos_cantos()
    os.makedirs(os.path.join(RAIZ, "blender", "cenas"), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(RAIZ, "blender", "cenas", "chuva-encosta.blend"))
    for img in bpy.data.images:
        lado = 512 if any(k in img.name for k in ("gravel", "plaster", "rock", "boulder", "bark", "forrest", "fern", "shrub", "grass_medium")) else 1024
        if img.name.startswith("arvore-"):
            img.scale(1536, int(1536 * img.size[1] / img.size[0]))
            continue
        if img.size[0] > lado:
            img.scale(lado, lado)
    m = runpy.run_path(os.path.join(AQUI, "exportar_glb.py"))
    for mat in list(bpy.data.materials):
        if mat.users == 0:
            bpy.data.materials.remove(mat)
    m["exportar"]("chuva-encosta", export_image_format="WEBP", export_morph=True, export_vertex_color="ACTIVE")


montar()
