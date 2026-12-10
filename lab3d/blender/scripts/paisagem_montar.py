"""Elementos da paisagem (6.1): monta a cena "Paisagem" no Blender e exporta o GLB e as instâncias.

    import runpy
    m = runpy.run_path(r"C:/Users/Guilherme/Documents/labdehumanas-jogos/lab3d/blender/scripts/paisagem_montar.py")
    m["montar"]()          # cria/recria a cena "Paisagem" (não toca nas outras cenas do arquivo)
    m["exportar"]()        # web/modelos/paisagem.glb + web/experiencias/paisagem/dados/instancias.json

Modelos de terceiros (todos CC0): Quaternius Stylized Nature MegaKit (árvores, arbustos, capim, pedras),
Quaternius Nature Crops Pack (palmeira), Quaternius Ultimate Animated Character Pack (pessoas).
Feitos à mão aqui: relevo, rio, cachoeira, dossel, casario, igreja, ponte, vias, mirante, milharal, pinus, gado,
veículos e urubus.
"""
import math
import os
import runpy
import bpy
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
PACOTES = os.path.abspath(os.path.join(RAIZ, "..", "_pacotes"))
P = runpy.run_path(os.path.join(AQUI, "paisagem.py"))
O = runpy.run_path(os.path.join(AQUI, "paisagem_objetos.py"))
Malha = O["Malha"]

NATUREZA = os.path.join(PACOTES, "quaternius-stylized-nature", "glTF")
CROPS = os.path.join(PACOTES, "quaternius-crops", "extraido", "Nature Crops Pack - Jan 2020", "Blends")
PERSONAGENS = os.path.join(PACOTES, "quaternius-personagens", "extraido", "Ultimate Animated Character Pack - Nov 2019", "Blends")

# protótipo: (arquivo, altura final em metros, fração de triângulos mantida)
PROTOS_GLTF = {
    "arvore_q1": ("CommonTree_1.gltf", 9.0, 1.0),        # só no primeiro plano do mirante (completas)
    "arvore_q2": ("CommonTree_3.gltf", 9.5, 1.0),
    "arbusto": ("Bush_Common_Flowers.gltf", 1.5, 1.0),
    "capim": ("Grass_Common_Tall.gltf", 1.1, 1.0),
    "pedra": ("Rock_Medium_1.gltf", 1.6, 1.0),
}


def colecao(nome, pai=None):
    c = bpy.data.collections.get(nome)
    if c is None:
        c = bpy.data.collections.new(nome)
        (pai or bpy.context.scene.collection).children.link(c)
    return c


def _juntar(objs, nome):
    malhas = [o for o in objs if o.type == "MESH"]
    for o in objs:
        if o.type != "MESH":
            continue
    ctx = bpy.context
    bpy.ops.object.select_all(action="DESELECT")
    for o in malhas:
        o.select_set(True)
    ctx.view_layer.objects.active = malhas[0]
    if len(malhas) > 1:
        bpy.ops.object.join()
    ob = ctx.view_layer.objects.active
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    ob.name = nome
    ob.data.name = nome
    for o in objs:
        if o.name in bpy.data.objects and o != ob and o.type != "MESH":
            bpy.data.objects.remove(o)
    return ob


def _base_na_origem(ob, altura):
    me = ob.data
    vs = np.array([v.co for v in me.vertices])
    zmin, zmax = vs[:, 2].min(), vs[:, 2].max()
    cx, cy = (vs[:, 0].min() + vs[:, 0].max()) / 2, (vs[:, 1].min() + vs[:, 1].max()) / 2
    k = altura / (zmax - zmin)
    for v in me.vertices:
        v.co.x = (v.co.x - cx) * k
        v.co.y = (v.co.y - cy) * k
        v.co.z = (v.co.z - zmin) * k
    me.update()


def _dizimar(ob, frac):
    if frac >= 0.999:
        return
    md = ob.modifiers.new("diz", "DECIMATE")
    md.ratio = frac
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.modifier_apply(modifier=md.name)


def proto_gltf(nome, arq, altura, frac, col):
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(NATUREZA, arq))
    novos = [o for o in bpy.data.objects if o not in antes]
    for o in novos:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)
    ob = _juntar(novos, nome)
    _base_na_origem(ob, altura)
    _dizimar(ob, frac)
    ob["prototipo"] = nome
    return ob


def proto_blend(nome, arquivo, objeto, altura, frac, col):
    with bpy.data.libraries.load(arquivo) as (src, dst):
        dst.objects = [n for n in src.objects]
    novos = [o for o in dst.objects if o is not None]
    for o in novos:
        col.objects.link(o)
    malhas = [o for o in novos if o.type == "MESH"]
    for o in malhas:
        # tira a deformação por esqueleto: a pessoa fica na pose de descanso
        for md in list(o.modifiers):
            o.modifiers.remove(md)
        o.parent = None
    for o in novos:
        if o.type != "MESH":
            bpy.data.objects.remove(o)
    ob = _juntar(malhas, nome)
    _base_na_origem(ob, altura)
    _dizimar(ob, frac)
    ob["prototipo"] = nome
    return ob


# ---------------------------------------------------------------- protótipos feitos à mão
def proto_pinus(col):
    m = Malha()
    tronco = (0.30, 0.22, 0.16)
    m.caixa(0, 0, 0, 0.35, 0.35, 6.0, tronco)
    n = 7
    for (z0, z1, r) in [(4.0, 11.0, 2.2), (8.0, 15.5, 1.6), (12.5, 18.0, 0.9)]:
        for i in range(n):
            a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
            k = 0.85 + 0.3 * math.cos(a0 - 1.0)
            cor = (0.10 * k, 0.21 * k, 0.12 * k)
            m.face([(r * math.cos(a0), r * math.sin(a0), z0), (r * math.cos(a1), r * math.sin(a1), z0), (0, 0, z1)], cor)
    ob = m.objeto("pinus", col, suave=False)
    ob["prototipo"] = "pinus"
    return ob


def proto_palmeira(col):
    ob = proto_blend("palmeira", os.path.join(CROPS, "PalmTree_3.blend"), None, 11.0, 1.0, col)
    cores = {"Wood": (0.36, 0.26, 0.18), "Green_Tree": (0.24, 0.42, 0.13), "DarkGreen_Tree": (0.13, 0.28, 0.08)}
    for mat in ob.data.materials:      # os materiais do pacote não têm cor-base legível pelo glTF
        base = next((v for k, v in cores.items() if mat.name.startswith(k)), (0.3, 0.4, 0.2))
        mat.use_nodes = True
        b = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if b is None:
            b = mat.node_tree.nodes.new("ShaderNodeBsdfPrincipled")
            out = next(n for n in mat.node_tree.nodes if n.type == "OUTPUT_MATERIAL")
            mat.node_tree.links.new(b.outputs[0], out.inputs[0])
        for l in list(b.inputs["Base Color"].links):
            mat.node_tree.links.remove(l)
        b.inputs["Base Color"].default_value = (*[c ** 2.2 for c in base], 1)
    return ob


def proto_copa(nome, col, semente, altura, lumps, larg, cores, guarda_chuva=False):
    """Árvore de copa da Mata Atlântica, feita à mão: tronco de 6 lados e copa de blocos facetados.
    Leve (~250-450 triângulos) para ir às centenas como instância."""
    import bmesh
    rng = np.random.default_rng(semente)
    m = Malha()
    tronco = (0.33, 0.27, 0.21) if not guarda_chuva else (0.72, 0.70, 0.64)
    zc = altura * (0.55 if not guarda_chuva else 0.78)
    n = 6
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        r0, r1 = 0.28 * larg, 0.16 * larg
        m.face([(r0 * math.cos(a0), r0 * math.sin(a0), 0), (r0 * math.cos(a1), r0 * math.sin(a1), 0),
                (r1 * math.cos(a1), r1 * math.sin(a1), zc), (r1 * math.cos(a0), r1 * math.sin(a0), zc)], tronco)
    bm = bmesh.new()
    for k in range(lumps):
        if guarda_chuva:
            ang = 2 * math.pi * k / lumps
            c = (math.cos(ang) * 1.6 * larg, math.sin(ang) * 1.6 * larg, zc + rng.uniform(-0.3, 0.5))
            raio = (1.6 * larg, 1.6 * larg, 0.55)
        else:
            ang = rng.uniform(0, 2 * math.pi)
            d = 0 if k == 0 else rng.uniform(0.8, 2.0) * larg
            c = (math.cos(ang) * d, math.sin(ang) * d, zc + rng.uniform(0.0, altura * 0.3))
            r = rng.uniform(1.7, 2.6) * larg
            raio = (r, r, r * rng.uniform(0.6, 0.8))
        res = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
        for v in res["verts"]:
            j = 1 + rng.uniform(-0.12, 0.12)
            v.co.x = c[0] + v.co.x * raio[0] * j
            v.co.y = c[1] + v.co.y * raio[1] * j
            v.co.z = c[2] + v.co.z * raio[2] * j
    bm.normal_update()
    for f in bm.faces:
        cor = cores[rng.integers(len(cores))]
        luz = 0.8 + 0.35 * max(0.0, f.normal.z)
        m.face([tuple(v.co) for v in f.verts], tuple(min(1, a * luz) for a in cor))
    bm.free()
    ob = m.objeto(nome, col, material="Copa")
    ob["prototipo"] = nome
    return ob


def proto_vaca(col):
    """Gado nelore: branco, com cupim e orelhas caídas (1,4 m de altura na cernelha)."""
    m = Malha()
    b = (0.88, 0.86, 0.80)
    e = (0.62, 0.60, 0.56)
    m.caixa(0, 0, 0.75, 2.0, 0.62, 0.72, b)                 # tronco (comprido em x)
    m.caixa(0.55, 0, 1.40, 0.38, 0.30, 0.22, b)             # cupim
    m.caixa(1.18, 0, 1.00, 0.42, 0.34, 0.40, b)             # pescoço
    m.caixa(1.48, 0, 0.95, 0.42, 0.30, 0.34, b)             # cabeça
    m.caixa(1.70, 0, 0.93, 0.12, 0.26, 0.20, e)             # focinho
    for sy in (-1, 1):
        m.caixa(1.38, sy * 0.22, 0.98, 0.10, 0.14, 0.22, b)   # orelha
    for (x, y) in ((0.75, 0.2), (0.75, -0.2), (-0.75, 0.2), (-0.75, -0.2)):
        m.caixa(x, y, 0.0, 0.16, 0.16, 0.78, e)
    m.caixa(-1.02, 0, 0.75, 0.06, 0.06, 0.7, e)             # rabo
    ob = m.objeto("vaca", col)
    ob["prototipo"] = "vaca"
    return ob


def proto_veiculo(nome, comp, larg, alt_cab, col, caçamba=False, onibus=False):
    m = Malha()
    lat = (0.85, 0.85, 0.85)
    vidro = (0.10, 0.13, 0.16)
    pneu = (0.08, 0.08, 0.08)
    if onibus:
        m.caixa(0, 0, 0.45, comp, larg, 2.6, lat)
        m.caixa(0, 0, 1.55, comp + 0.02, larg + 0.02, 0.9, vidro, topo=False)
    else:
        m.caixa(0, 0, 0.35, comp, larg, 0.75, lat)
        cx = -0.1 if not caçamba else 0.5
        cl = comp * (0.52 if not caçamba else 0.36)
        m.caixa(cx, 0, 1.10, cl, larg * 0.92, alt_cab, vidro, topo=False)
        m.caixa(cx, 0, 1.10 + alt_cab, cl, larg * 0.92, 0.06, lat)
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.caixa(sx * comp * 0.32, sy * larg * 0.45, 0.0, 0.62, 0.22, 0.62, pneu)
    ob = m.objeto(nome, col, material="Veiculo")
    ob["prototipo"] = nome
    return ob


def proto_pessoa(nome, alt, camisa, calca, pele, cabelo, col, chapeu=False):
    """Pessoa em proporção real (cabeça = 1/7,5 da altura), braços junto ao corpo. Feita à mão, sem rosto."""
    m = Malha()
    k = alt / 1.74
    def C(cx, cy, z0, sx, sy, sz, cor):
        m.caixa(cx * k, cy * k, z0 * k, sx * k, sy * k, sz * k, cor)
    sapato = (0.12, 0.10, 0.09)
    for s in (-1, 1):
        C(0.0, s * 0.10, 0.0, 0.26, 0.12, 0.08, sapato)          # pés (para a frente em +x)
        C(-0.02, s * 0.10, 0.08, 0.15, 0.14, 0.82, calca)        # pernas
        C(0.0, s * 0.27, 0.86, 0.12, 0.10, 0.58, camisa)         # braços
        C(0.0, s * 0.27, 0.66, 0.10, 0.09, 0.20, pele)           # mãos
    C(0.0, 0.0, 0.86, 0.24, 0.42, 0.62, camisa)                  # tronco
    C(0.0, 0.0, 1.48, 0.10, 0.10, 0.06, pele)                    # pescoço
    C(0.01, 0.0, 1.53, 0.21, 0.18, 0.22, pele)                   # cabeça
    C(-0.02, 0.0, 1.66, 0.22, 0.20, 0.08, cabelo)                # cabelo
    if chapeu:
        C(0.0, 0.0, 1.71, 0.40, 0.40, 0.03, (0.80, 0.70, 0.45))  # chapéu de palha
        C(0.0, 0.0, 1.71, 0.22, 0.20, 0.10, (0.80, 0.70, 0.45))
    ob = m.objeto(nome, col)
    ob["prototipo"] = nome
    return ob


def proto_urubu(col):
    m = Malha()
    p = (0.07, 0.07, 0.08)
    m.face([(0, 0, 0), (-0.25, 0.9, 0.12), (-0.55, 0.9, 0.12), (-0.35, 0, 0)], p)
    m.face([(-0.35, 0, 0), (-0.55, -0.9, 0.12), (-0.25, -0.9, 0.12), (0, 0, 0)], p)
    m.caixa(-0.15, 0, -0.08, 0.7, 0.14, 0.12, p)
    ob = m.objeto("urubu", col)
    ob["prototipo"] = "urubu"
    return ob


# ---------------------------------------------------------------- montagem
def limpar_cena():
    sc = bpy.data.scenes.get("Paisagem")
    if sc:
        for ob in list(sc.objects):
            bpy.data.objects.remove(ob)
        for c in list(sc.collection.children):
            bpy.data.collections.remove(c)
    else:
        sc = bpy.data.scenes.new("Paisagem")
    bpy.context.window.scene = sc
    return sc


def montar(com_prototipos=True):
    sc = limpar_cena()
    paisagem = colecao("Paisagem")
    protos = colecao("Prototipos")

    me, _ = P["malha_terreno"]("Terreno")
    chao = bpy.data.materials.get("Chao") or O["material_vertice"]("Chao", 0.95)
    me.materials.append(chao)
    ter = bpy.data.objects.new("Terreno", me)
    paisagem.objects.link(ter)
    ter["elemento"] = "relevo"
    ter["tipo"] = "natural"

    O["malha_dossel"](-1300, 1300, -720, 1150, 10.0, 0).objeto("Mata", paisagem, {"elemento": "mata", "tipo": "natural"}, material="Copa", suave=True)
    O["malha_dossel"](-2400, 2400, 1150, 3200, 26.0, 1).objeto("MataSerra", paisagem, {"elemento": "mata", "tipo": "natural"}, material="Copa", suave=True)
    for (x0, x1, y0, y1) in [(-2400, -1300, -1500, 1150), (1300, 2400, -1500, 1150), (-1300, 1300, -1500, -720)]:
        O["malha_dossel"](x0, x1, y0, y1, 22.0, 2).objeto("MataBorda", paisagem, {"elemento": "mata", "tipo": "natural"}, material="Copa", suave=True)

    O["malha_rio"]().objeto("Rio", paisagem, {"elemento": "rio", "tipo": "natural"}, material="Agua")
    O["malha_corrego"]().objeto("Corrego", paisagem, {"elemento": "cachoeira", "tipo": "natural"}, material="Agua")
    O["malha_cachoeira"]().objeto("Cachoeira", paisagem, {"elemento": "cachoeira", "tipo": "natural"}, material="Queda")
    O["malha_vias"]().objeto("Vias", paisagem, {"elemento": "estrada", "tipo": "cultural"})
    casas, _ = O["malha_casas"]()
    casas.objeto("Casas", paisagem, {"elemento": "casas", "tipo": "cultural"})
    O["malha_igreja"]().objeto("Igreja", paisagem, {"elemento": "igreja", "tipo": "cultural"})
    O["malha_ponte"]().objeto("Ponte", paisagem, {"elemento": "ponte", "tipo": "cultural"})
    O["malha_mirante"]().objeto("Mirante", paisagem, {"elemento": "mirante", "tipo": "cultural"})
    O["malha_milho"]().objeto("Milharal", paisagem, {"elemento": "plantacao", "tipo": "cultural"})

    if com_prototipos:
        for nome, (arq, alt, frac) in PROTOS_GLTF.items():
            proto_gltf(nome, arq, alt, frac, protos)
        proto_palmeira(protos)
        proto_copa("arvore_a", protos, semente=1, altura=9.0, lumps=5, larg=1.0, cores=[(0.17, 0.31, 0.10), (0.24, 0.38, 0.13)])
        proto_copa("arvore_b", protos, semente=2, altura=11.0, lumps=7, larg=1.45, cores=[(0.20, 0.33, 0.11), (0.28, 0.40, 0.15)])
        proto_copa("arvore_c", protos, semente=3, altura=8.0, lumps=4, larg=0.8, cores=[(0.22, 0.36, 0.12), (0.30, 0.42, 0.16)])
        proto_copa("embauba", protos, semente=4, altura=10.0, lumps=4, larg=0.9, cores=[(0.50, 0.58, 0.44), (0.40, 0.50, 0.34)], guarda_chuva=True)
        proto_pinus(protos)
        proto_vaca(protos)
        proto_veiculo("carro", 4.2, 1.75, 0.55, protos)
        proto_veiculo("caminhonete", 5.2, 1.85, 0.6, protos, caçamba=True)
        proto_veiculo("onibus", 12.0, 2.5, 0, protos, onibus=True)
        proto_urubu(protos)
        proto_pessoa("pessoa_a", 1.74, (0.20, 0.36, 0.62), (0.18, 0.22, 0.32), (0.55, 0.38, 0.27), (0.12, 0.09, 0.07), protos)
        proto_pessoa("pessoa_b", 1.63, (0.78, 0.30, 0.22), (0.25, 0.22, 0.20), (0.40, 0.27, 0.19), (0.08, 0.06, 0.05), protos, chapeu=True)
        for i, ob in enumerate(protos.objects):
            ob.location = (i * 14.0, -1400.0, 0.0)       # fileira fora do vale, só para conferir no Blender
    return sc


def tris(ob):
    ob.data.calc_loop_triangles()
    return len(ob.data.loop_triangles)


def relatorio():
    out = {}
    for c in ("Paisagem", "Prototipos"):
        col = bpy.data.collections.get(c)
        if col:
            out[c] = {o.name: tris(o) for o in col.objects if o.type == "MESH"}
    return out


def aliviar_texturas(lado=256):
    """Texturas dos pacotes vêm em 2K-4K com mapa normal; de longe, 256 px sem mapa normal bastam."""
    for ob in bpy.data.collections["Prototipos"].objects:
        for mat in ob.data.materials:
            if not mat or not mat.use_nodes:
                continue
            nt = mat.node_tree
            for n in list(nt.nodes):
                if n.type == "NORMAL_MAP":
                    nt.nodes.remove(n)
            for n in nt.nodes:
                if n.type == "TEX_IMAGE" and n.image and max(n.image.size) > lado:
                    n.image.scale(lado, lado)


def exportar():
    ex = runpy.run_path(os.path.join(AQUI, "exportar_glb.py"))
    aliviar_texturas()
    for o in bpy.data.collections["Prototipos"].objects:
        o.location = (0, 0, 0)
    caminho, kb = ex["exportar"]("paisagem", animacoes=False, draco=True, export_image_format="WEBP", export_image_quality=80)
    pasta = os.path.join(RAIZ, "web", "experiencias", "paisagem", "dados")
    os.makedirs(pasta, exist_ok=True)
    cont = O["gravar_instancias"](os.path.join(pasta, "instancias.json"))
    for i, o in enumerate(bpy.data.collections["Prototipos"].objects):
        o.location = (i * 14.0, -1400.0, 0.0)
    return caminho, kb, cont
