"""Elementos da paisagem (6.1), prova do panorama: a mesma paisagem renderizada no Cycles em 360 graus.

    import runpy
    m = runpy.run_path(r"C:/Users/Guilherme/Documents/labdehumanas-jogos/lab3d/blender/scripts/paisagem_panorama.py")
    m["montar"]()            # cena "Panorama": liga os objetos da cena "Paisagem" e põe vegetação Poly Haven
    m["renderizar"]("mirante")   # web/experiencias/paisagem/panorama/mirante-*.{webp,png}

Depende da cena "Paisagem" (paisagem_montar.py). Não altera os objetos dela: cópias com a malha compartilhada e
material próprio.
Modelos e texturas de terceiros, todos CC0 (Poly Haven, polyhaven.com): island_tree_01, island_tree_02,
tree_small_02, pachira_aquatica_01, shrub_01, shrub_02, shrub_04, grass_medium_01, fern_02, boulder_01, leafy_grass,
sparse_grass, rock_face_03, forrest_ground_01, clay_roof_tiles, white_plaster_rough_01, rocky_trail,
kloofendal_38d_partly_cloudy_puresky.
"""
import math
import os
import runpy
import bpy
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
PH = os.path.abspath(os.path.join(RAIZ, "..", "_pacotes", "polyhaven"))
P = runpy.run_path(os.path.join(AQUI, "paisagem.py"))

CENA = "Panorama"
# protótipo: (pasta, altura final em metros ou None para manter a escala real)
PROTOS = {
    "ph_arvore1": ("island_tree_01", 14.0),
    "ph_arvore2": ("island_tree_02", 12.0),
    "ph_arvore3": ("tree_small_02", 9.0),
    "ph_pachira": ("pachira_aquatica_01", 6.0),
    "ph_arbusto2": ("shrub_02", 1.2),
    "ph_arbusto4": ("shrub_04", 1.4),
    "ph_capim": ("grass_medium_01", None),
    "ph_samambaia": ("fern_02", None),
    "ph_pedra": ("boulder_01", 1.4),
}


def colecao(nome, cena=None):
    c = bpy.data.collections.get(nome) or bpy.data.collections.new(nome)
    if cena is not None and c.name not in cena.collection.children:
        cena.collection.children.link(c)
    return c


def cena_panorama():
    s = bpy.data.scenes.get(CENA) or bpy.data.scenes.new(CENA)
    s.unit_settings.system = "METRIC"
    return s


def _juntar(objs, nome, altura, col):
    """Junta as malhas num objeto, base na origem; altura em metros (None mantém a escala do pacote)."""
    import bmesh
    mats = []
    for o in objs:
        for m in o.data.materials:
            if m not in mats:
                mats.append(m)
    ob = bpy.data.objects.new(nome, bpy.data.meshes.new(nome))
    for m in mats:
        ob.data.materials.append(m)
    bm = bmesh.new()
    for o in objs:
        me = o.data.copy()
        me.transform(o.matrix_world)
        remap = [mats.index(m) for m in o.data.materials]
        for p in me.polygons:
            p.material_index = remap[p.material_index] if remap else 0
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    bm.to_mesh(ob.data)
    bm.free()
    me = ob.data
    co = np.zeros(len(me.vertices) * 3)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    cx, cy = (co[:, 0].min() + co[:, 0].max()) / 2, (co[:, 1].min() + co[:, 1].max()) / 2
    z0, h = co[:, 2].min(), co[:, 2].max() - co[:, 2].min()
    k = (altura / h) if altura else 1.0
    co -= (cx, cy, z0)
    co *= k
    me.vertices.foreach_set("co", co.ravel())
    me.update()
    for p in me.polygons:
        p.use_smooth = True
    col.objects.link(ob)
    return ob


def importar_proto(nome, pasta, altura, col, pular=()):
    """Importa o glTF 1k da Poly Haven. Cada variante do pacote (nós na mesma posição) vira um protótipo."""
    d = os.path.join(PH, pasta)
    arq = next(f for f in os.listdir(d) if f.endswith(".gltf"))
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(d, arq))
    novos = [o for o in bpy.data.objects if o not in antes]
    grupos = {}
    for o in novos:
        if o.type != "MESH" or any(t in o.name for t in pular):
            continue
        t = o.matrix_world.translation
        grupos.setdefault((round(t.x, 1), round(t.z, 1), round(t.y, 1)), []).append(o)
    obs = []
    for i, k in enumerate(sorted(grupos)):
        obs.append(_juntar(grupos[k], f"{nome}_{i}", altura, col))
    for o in novos:
        bpy.data.objects.remove(o, do_unlink=True)
    return obs


def montar_protos():
    s = cena_panorama()
    col = colecao("PH_Prototipos")
    for o in list(col.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    janela = bpy.context.window           # None quando o Blender roda sem janela (-b)
    if janela:
        velha = janela.scene
        janela.scene = s
        lc = colecao("PH_tmp", s)
        s.view_layers[0].active_layer_collection = s.view_layers[0].layer_collection.children[lc.name]
    rel = {}
    for nome, (pasta, alt) in PROTOS.items():
        for ob in importar_proto(nome, pasta, alt, col, pular=("tiny",)):
            rel[ob.name] = (len(ob.data.polygons), tuple(round(v, 1) for v in ob.dimensions))
    if janela:
        s.collection.children.unlink(lc)
        bpy.data.collections.remove(lc)
        janela.scene = velha
    return rel


# ---------------------------------------------------------------- elementos e cores do mapa de IDs
# cada elemento tocável tem uma cor exata no mapa de IDs (8 bits sRGB); o visor procura a cor mais próxima
ELEM_COR = {
    "ceu": (0, 0, 0), "chao": (40, 40, 40),
    "rio": (0, 90, 255), "relevo": (150, 90, 30), "morro": (220, 170, 60), "mata": (0, 160, 40),
    "cachoeira": (0, 230, 255), "ponte": (255, 0, 0), "estrada": (90, 90, 90), "casas": (255, 120, 0),
    "igreja": (255, 255, 0), "plantacao": (180, 255, 0), "pinus": (0, 90, 60), "mirante": (200, 0, 200),
    "pasto": (160, 200, 140), "gado": (255, 200, 200), "veiculos": (120, 0, 255), "pessoas": (255, 0, 150),
}
OBJ_ELEM = {"Rio": "rio", "Corrego": "rio", "Cachoeira": "cachoeira", "Vias": "estrada", "Casas": "casas",
            "Igreja": "igreja", "Ponte": "ponte", "Mirante": "mirante", "Milharal": "plantacao"}
PROTO_ELEM = {"pinus": "pinus", "vaca": "gado", "carro": "veiculos", "caminhonete": "veiculos", "onibus": "veiculos",
              "pessoa_a": "pessoas", "pessoa_b": "pessoas", "palmeira": "chao", "urubu": "ceu"}


def lin(c8):
    """Cor do mapa de IDs como sai no arquivo: o render de IDs usa a transformação Raw (sem curva sRGB)."""
    return tuple(float(v) / 255.0 for v in c8)


def marcar(ob, elem):
    ob["elemento"] = elem or "chao"
    ob["cor_id"] = lin(ELEM_COR[elem or "chao"])


# ---------------------------------------------------------------- materiais
def _no(nt, tipo, x=0, y=0, **props):
    n = nt.nodes.new(tipo)
    n.location = (x, y)
    for k, v in props.items():
        setattr(n, k, v)
    return n


def _img(nt, pasta, chave, x, y, cor=True, proj="BOX"):
    d = os.path.join(PH, pasta)
    arq = next(f for f in os.listdir(d) if chave in f)
    n = _no(nt, "ShaderNodeTexImage", x, y)
    n.image = bpy.data.images.load(os.path.join(d, arq), check_existing=True)
    if not cor:
        n.image.colorspace_settings.is_data = True
    n.projection = proj
    n.projection_blend = 0.3
    return n


def _material_novo(nome):
    if nome in bpy.data.materials:
        bpy.data.materials.remove(bpy.data.materials[nome])
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    m.node_tree.nodes.clear()
    return m, m.node_tree, m.node_tree.links


def material_chao():
    """Chão: a cor de cada zona (atributo Col) com o detalhe das texturas Poly Haven (capim, chão de mata, rocha)."""
    m, nt, L = _material_novo("PN_Chao")
    out = _no(nt, "ShaderNodeOutputMaterial", 1400, 0)
    bsdf = _no(nt, "ShaderNodeBsdfPrincipled", 1100, 0)
    L.new(bsdf.outputs[0], out.inputs[0])
    tc = _no(nt, "ShaderNodeTexCoord", -900, 0)

    def escala(s, y):
        mp = _no(nt, "ShaderNodeMapping", -700, y)
        mp.inputs["Scale"].default_value = (s, s, s)
        L.new(tc.outputs["Object"], mp.inputs[0])
        return mp
    m_capim, m_mata, m_rocha = escala(1 / 2.5, 300), escala(1 / 3.0, 0), escala(1 / 9.0, -300)
    capim = _img(nt, "leafy_grass", "diff", -450, 400)
    capim_n = _img(nt, "leafy_grass", "nor_gl", -450, 200, cor=False)
    rocha = _img(nt, "rock_face_03", "diff", -450, -300)
    rocha_n = _img(nt, "rock_face_03", "nor_gl", -450, -500, cor=False)
    mata = _img(nt, "forrest_ground_01", "diff", -450, 0)
    for n, mp in ((capim, m_capim), (capim_n, m_capim), (rocha, m_rocha), (rocha_n, m_rocha), (mata, m_mata)):
        L.new(mp.outputs[0], n.inputs[0])
    col0 = _no(nt, "ShaderNodeVertexColor", -650, 650, layer_name="Col")
    # o tom das zonas puxado para o verde de fim de chuvas (a cor de base foi escolhida para a versão em tempo real)
    col = _no(nt, "ShaderNodeHueSaturation", -450, 650)
    col.inputs["Hue"].default_value = 0.525
    col.inputs["Saturation"].default_value = 0.9
    col.inputs["Value"].default_value = 0.72
    mancha = _no(nt, "ShaderNodeTexNoise", -900, 900)
    mancha.inputs["Scale"].default_value = 0.012
    mancha.inputs["Detail"].default_value = 4
    L.new(tc.outputs["Object"], mancha.inputs["Vector"])
    rmm = _no(nt, "ShaderNodeMapRange", -750, 900)
    rmm.inputs["From Min"].default_value = 0.4
    rmm.inputs["From Max"].default_value = 0.65
    L.new(mancha.outputs[0], rmm.inputs[0])
    seco = _no(nt, "ShaderNodeMix", -650, 800, data_type="RGBA", blend_type="MULTIPLY")
    seco.inputs["Factor"].default_value = 1.0
    seco.inputs["B"].default_value = (1.25, 1.05, 0.62, 1)
    L.new(col0.outputs[0], seco.inputs["A"])
    mixm = _no(nt, "ShaderNodeMix", -550, 700, data_type="RGBA")
    L.new(rmm.outputs[0], mixm.inputs["Factor"])
    L.new(col0.outputs[0], mixm.inputs["A"])
    L.new(seco.outputs[2], mixm.inputs["B"])
    L.new(mixm.outputs[2], col.inputs["Color"])

    def detalhe(tex, media, y):
        # só a variação de brilho da textura (cinza / média), vezes a cor da zona
        bw = _no(nt, "ShaderNodeRGBToBW", -250, y)
        L.new(tex.outputs[0], bw.inputs[0])
        dv = _no(nt, "ShaderNodeMath", -100, y, operation="DIVIDE")
        L.new(bw.outputs[0], dv.inputs[0])
        dv.inputs[1].default_value = media
        mul = _no(nt, "ShaderNodeVectorMath", 50, y, operation="SCALE")
        L.new(col.outputs[0], mul.inputs[0])
        L.new(dv.outputs[0], mul.inputs["Scale"])
        return mul
    d_capim = detalhe(capim, 0.24, 400)
    d_mata = detalhe(mata, 0.23, 0)
    mixr = _no(nt, "ShaderNodeMix", 50, -300, data_type="RGBA", blend_type="MIX")
    mixr.inputs["Factor"].default_value = 0.55
    L.new(rocha.outputs[0], mixr.inputs["A"])
    rbw = _no(nt, "ShaderNodeRGBToBW", -150, -420)       # granito: cinza, com um pouco da cor da textura
    L.new(rocha.outputs[0], rbw.inputs[0])
    L.new(rbw.outputs[0], mixr.inputs["B"])
    mpe = _no(nt, "ShaderNodeMapping", -450, -950)
    mpe.inputs["Scale"].default_value = (1 / 6.0, 1 / 6.0, 1 / 160.0)
    L.new(tc.outputs["Object"], mpe.inputs[0])
    estr = _no(nt, "ShaderNodeTexNoise", -250, -950)
    estr.inputs["Scale"].default_value = 1.0
    estr.inputs["Detail"].default_value = 5
    L.new(mpe.outputs[0], estr.inputs["Vector"])
    rme = _no(nt, "ShaderNodeMapRange", -50, -950)
    rme.inputs["From Min"].default_value = 0.35
    rme.inputs["From Max"].default_value = 0.65
    rme.inputs["To Min"].default_value = 0.45
    rme.inputs["To Max"].default_value = 1.15
    L.new(estr.outputs[0], rme.inputs[0])
    rocha_f = _no(nt, "ShaderNodeVectorMath", 250, -350, operation="SCALE")
    L.new(mixr.outputs[2], rocha_f.inputs[0])
    L.new(rme.outputs[0], rocha_f.inputs["Scale"])
    # máscara de rocha pela inclinação (normal geométrica)
    geo = _no(nt, "ShaderNodeNewGeometry", -450, -750)
    sep = _no(nt, "ShaderNodeSeparateXYZ", -250, -750)
    L.new(geo.outputs["True Normal"], sep.inputs[0])
    rmp = _no(nt, "ShaderNodeMapRange", -50, -750)
    rmp.inputs["From Min"].default_value = 0.72
    rmp.inputs["From Max"].default_value = 0.6
    L.new(sep.outputs["Z"], rmp.inputs[0])
    # chão de mata onde a zona é escura (sob o dossel); capim no resto
    sepc = _no(nt, "ShaderNodeSeparateColor", -150, 650)
    L.new(col0.outputs[0], sepc.inputs[0])
    rm2 = _no(nt, "ShaderNodeMapRange", 50, 650)
    rm2.inputs["From Min"].default_value = 0.09
    rm2.inputs["From Max"].default_value = 0.05
    L.new(sepc.outputs[1], rm2.inputs[0])
    mix1 = _no(nt, "ShaderNodeMix", 300, 200, data_type="RGBA")
    L.new(rm2.outputs[0], mix1.inputs["Factor"])
    L.new(d_capim.outputs[0], mix1.inputs["A"])
    L.new(d_mata.outputs[0], mix1.inputs["B"])
    mix2 = _no(nt, "ShaderNodeMix", 550, 0, data_type="RGBA")
    L.new(rmp.outputs[0], mix2.inputs["Factor"])
    L.new(mix1.outputs[2], mix2.inputs["A"])
    L.new(rocha_f.outputs[0], mix2.inputs["B"])
    L.new(mix2.outputs[2], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.92
    nm_c = _no(nt, "ShaderNodeNormalMap", 300, -500)
    L.new(capim_n.outputs[0], nm_c.inputs["Color"])
    nm_c.inputs["Strength"].default_value = 0.8
    nm_r = _no(nt, "ShaderNodeNormalMap", 300, -700)
    L.new(rocha_n.outputs[0], nm_r.inputs["Color"])
    mixn = _no(nt, "ShaderNodeMix", 800, -500, data_type="VECTOR")
    L.new(rmp.outputs[0], mixn.inputs["Factor"])
    L.new(nm_c.outputs[0], mixn.inputs[4])
    L.new(nm_r.outputs[0], mixn.inputs[5])
    L.new(mixn.outputs[1], bsdf.inputs["Normal"])
    return m


def material_agua():
    m, nt, L = _material_novo("PN_Agua")
    out = _no(nt, "ShaderNodeOutputMaterial", 800, 0)
    b = _no(nt, "ShaderNodeBsdfPrincipled", 500, 0)
    b.inputs["Base Color"].default_value = (0.035, 0.05, 0.035, 1)
    b.inputs["Roughness"].default_value = 0.06
    b.inputs["IOR"].default_value = 1.33
    tc = _no(nt, "ShaderNodeTexCoord", -600, 0)
    mp = _no(nt, "ShaderNodeMapping", -400, 0)
    mp.inputs["Scale"].default_value = (0.25, 0.9, 0.25)
    L.new(tc.outputs["Object"], mp.inputs[0])
    nz = _no(nt, "ShaderNodeTexNoise", -200, 0)
    nz.inputs["Scale"].default_value = 3.0
    nz.inputs["Detail"].default_value = 6
    L.new(mp.outputs[0], nz.inputs[0])
    bp = _no(nt, "ShaderNodeBump", 200, -200)
    bp.inputs["Strength"].default_value = 0.12
    L.new(nz.outputs[0], bp.inputs["Height"])
    L.new(bp.outputs[0], b.inputs["Normal"])
    L.new(b.outputs[0], out.inputs[0])
    return m


def material_queda():
    """Água caindo: filetes claros e escuros ao longo da queda (UV: u na largura, v de cima para baixo),
    partes finas deixam ver a rocha atrás, espuma branca embaixo."""
    m, nt, L = _material_novo("PN_Queda")
    out = _no(nt, "ShaderNodeOutputMaterial", 900, 0)
    b = _no(nt, "ShaderNodeBsdfPrincipled", 650, 0)
    L.new(b.outputs[0], out.inputs[0])
    uv = _no(nt, "ShaderNodeUVMap", -700, 0)
    mp = _no(nt, "ShaderNodeMapping", -500, 0)
    mp.inputs["Scale"].default_value = (26.0, 1.4, 1.0)
    L.new(uv.outputs[0], mp.inputs[0])
    nz = _no(nt, "ShaderNodeTexNoise", -300, 0)
    nz.inputs["Scale"].default_value = 1.0
    nz.inputs["Detail"].default_value = 8.0
    nz.inputs["Roughness"].default_value = 0.62
    L.new(mp.outputs[0], nz.inputs["Vector"])
    fr = _no(nt, "ShaderNodeMapRange", -100, 0)
    fr.inputs["From Min"].default_value = 0.38
    fr.inputs["From Max"].default_value = 0.66
    L.new(nz.outputs["Fac"], fr.inputs[0])
    sep = _no(nt, "ShaderNodeSeparateXYZ", -500, -250)
    L.new(uv.outputs[0], sep.inputs[0])
    espuma = _no(nt, "ShaderNodeMapRange", -300, -250)
    espuma.inputs["From Min"].default_value = 0.78
    espuma.inputs["From Max"].default_value = 1.0
    L.new(sep.outputs[1], espuma.inputs[0])
    f = _no(nt, "ShaderNodeMath", 100, -100, operation="MAXIMUM")
    L.new(fr.outputs[0], f.inputs[0])
    L.new(espuma.outputs[0], f.inputs[1])
    cor = _no(nt, "ShaderNodeMix", 300, 150, data_type="RGBA")
    cor.inputs["A"].default_value = (0.36, 0.43, 0.45, 1)
    cor.inputs["B"].default_value = (0.92, 0.94, 0.95, 1)
    L.new(f.outputs[0], cor.inputs["Factor"])
    L.new(cor.outputs[2], b.inputs["Base Color"])
    alfa = _no(nt, "ShaderNodeMapRange", 300, -150)
    alfa.inputs["To Min"].default_value = 0.5
    alfa.inputs["To Max"].default_value = 1.0
    L.new(f.outputs[0], alfa.inputs[0])
    # bordas da lâmina mais finas e irregulares (a água se abre nas laterais)
    inv = _no(nt, "ShaderNodeMath", -300, -450, operation="SUBTRACT")
    inv.inputs[0].default_value = 1.0
    L.new(sep.outputs[0], inv.inputs[1])
    mn = _no(nt, "ShaderNodeMath", -100, -450, operation="MINIMUM")
    L.new(sep.outputs[0], mn.inputs[0])
    L.new(inv.outputs[0], mn.inputs[1])
    ruid = _no(nt, "ShaderNodeMath", 50, -550, operation="MULTIPLY_ADD")
    L.new(nz.outputs["Fac"], ruid.inputs[0])
    ruid.inputs[1].default_value = 0.16
    L.new(mn.outputs[0], ruid.inputs[2])
    borda = _no(nt, "ShaderNodeMapRange", 200, -500)
    borda.inputs["From Min"].default_value = 0.08
    borda.inputs["From Max"].default_value = 0.26
    L.new(ruid.outputs[0], borda.inputs[0])
    am = _no(nt, "ShaderNodeMath", 450, -300, operation="MULTIPLY")
    L.new(alfa.outputs[0], am.inputs[0])
    L.new(borda.outputs[0], am.inputs[1])
    L.new(am.outputs[0], b.inputs["Alpha"])
    b.inputs["Roughness"].default_value = 0.35
    b.inputs["Emission Color"].default_value = (1, 1, 1, 1)
    em = _no(nt, "ShaderNodeMath", 300, -350, operation="MULTIPLY")
    em.inputs[1].default_value = 0.12
    L.new(f.outputs[0], em.inputs[0])
    L.new(em.outputs[0], b.inputs["Emission Strength"])
    return m


def cachoeira_pn():
    """Lâmina da queda para o panorama: sai da borda e cai em parábola à frente da parede, até o poço;
    em cima, a água que corre para a borda; embaixo, a espuma do poço."""
    cx, cy = P["CACHOEIRA"]
    y0 = cy - 3.6
    ztop = float(altura_pn(cx, y0 - 0.6)) + 0.12
    zpe = float(altura_pn(cx, cy + 3)) + 0.25
    verts, faces, uvs = [], [], []

    def faixa(linhas, n=28):
        base = len(verts)
        for (yv, zv, w, v) in linhas:
            for i in range(n + 1):
                u = i / n - 0.5
                verts.append((cx + u * w, yv - 0.35 * np.cos(u * 3.0), zv))
                uvs.append((u + 0.5, v))
        for j in range(len(linhas) - 1):
            for i in range(n):
                a = base + j * (n + 1) + i
                faces.append((a, a + 1, a + n + 2, a + n + 1))
    # água correndo para a borda (v negativo: ainda não é queda)
    faixa([(cy - 14 + k, float(altura_pn(cx, cy - 14 + k)) + 0.12, 7.0 + 0.1 * k, -0.25 + 0.025 * k) for k in range(0, 11)])
    k = 48
    faixa([(y0 + 4.4 * np.sqrt(t), ztop + (zpe - ztop) * t, 8.0 + 5.0 * t, t)
           for t in (j / k for j in range(k + 1))])
    # espuma
    zp = float(altura_pn(cx, cy + 3)) + 0.3
    centro = len(verts)
    verts.append((cx, cy + 3.0, zp))
    uvs.append((0.5, 1.0))
    ang = np.linspace(0, 2 * np.pi, 33)
    for a in ang[:-1]:
        verts.append((cx + 8.0 * np.cos(a), cy + 3.0 + 5.5 * np.sin(a), zp))
        uvs.append((0.5 + 0.5 * np.cos(a), 0.92))
    for i in range(32):
        faces.append((centro, centro + 1 + i, centro + 1 + (i + 1) % 32))
    velho = bpy.data.meshes.get("PN_Cachoeira")
    if velho:
        bpy.data.meshes.remove(velho)
    me = bpy.data.meshes.new("PN_Cachoeira")
    me.from_pydata(verts, [], faces)
    me.update()
    uvl = me.uv_layers.new(name="UVMap")
    idx = np.zeros(len(me.loops), dtype=int)
    me.loops.foreach_get("vertex_index", idx)
    uvl.data.foreach_set("uv", np.asarray(uvs, dtype=float)[idx].ravel())
    for pl in me.polygons:
        pl.use_smooth = True
    return me


def material_id():
    """Override do mapa de IDs: emissão da cor do objeto (ou do objeto que instancia)."""
    m, nt, L = _material_novo("PN_ID")
    out = _no(nt, "ShaderNodeOutputMaterial", 600, 0)
    em = _no(nt, "ShaderNodeEmission", 400, 0)
    at = _no(nt, "ShaderNodeAttribute", 0, 100, attribute_type="INSTANCER", attribute_name="cor_id")
    idt = _no(nt, "ShaderNodeAttribute", 0, -100, attribute_type="GEOMETRY", attribute_name="idt")
    usa = _no(nt, "ShaderNodeAttribute", 0, -300, attribute_type="INSTANCER", attribute_name="usa_idt")
    mx = _no(nt, "ShaderNodeMix", 200, 0, data_type="RGBA")
    L.new(usa.outputs["Fac"], mx.inputs["Factor"])
    L.new(at.outputs["Color"], mx.inputs["A"])
    L.new(idt.outputs["Color"], mx.inputs["B"])
    L.new(mx.outputs[2], em.inputs[0])
    L.new(em.outputs[0], out.inputs[0])
    return m


DIST_MAX = 20000.0


def material_dist():
    """Override da distância: emissão = ln(1+d) / ln(1+DIST_MAX), d em metros a partir do olho (0 = céu)."""
    m, nt, L = _material_novo("PN_Dist")
    out = _no(nt, "ShaderNodeOutputMaterial", 800, 0)
    em = _no(nt, "ShaderNodeEmission", 600, 0)
    cd = _no(nt, "ShaderNodeCameraData", 0, 0)
    a1 = _no(nt, "ShaderNodeMath", 200, 0, operation="ADD")
    a1.inputs[1].default_value = 1.0
    L.new(cd.outputs["View Distance"], a1.inputs[0])
    lg = _no(nt, "ShaderNodeMath", 400, 0, operation="LOGARITHM")
    lg.inputs[1].default_value = DIST_MAX + 1.0
    L.new(a1.outputs[0], lg.inputs[0])
    L.new(lg.outputs[0], em.inputs[0])
    L.new(em.outputs[0], out.inputs[0])
    return m


# ---------------------------------------------------------------- espalhar protótipos com Geometry Nodes
def _gn_instanciar():
    nome = "PN_Instanciar"
    if nome in bpy.data.node_groups:
        return bpy.data.node_groups[nome]
    g = bpy.data.node_groups.new(nome, "GeometryNodeTree")
    g.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    g.interface.new_socket("Objeto", in_out="INPUT", socket_type="NodeSocketObject")
    g.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N, L = g.nodes, g.links
    gi = N.new("NodeGroupInput")
    go = N.new("NodeGroupOutput")
    oi = N.new("GeometryNodeObjectInfo")
    oi.transform_space = "ORIGINAL"
    oi.inputs["As Instance"].default_value = True
    L.new(gi.outputs["Objeto"], oi.inputs["Object"])
    ip = N.new("GeometryNodeInstanceOnPoints")
    L.new(gi.outputs["Geometry"], ip.inputs["Points"])
    L.new(oi.outputs["Geometry"], ip.inputs["Instance"])
    rot = N.new("GeometryNodeInputNamedAttribute")
    rot.data_type = "FLOAT"
    rot.inputs["Name"].default_value = "rot"
    esc = N.new("GeometryNodeInputNamedAttribute")
    esc.data_type = "FLOAT"
    esc.inputs["Name"].default_value = "esc"
    cx = N.new("ShaderNodeCombineXYZ")
    L.new(rot.outputs["Attribute"], cx.inputs["Z"])
    L.new(cx.outputs[0], ip.inputs["Rotation"])
    L.new(esc.outputs["Attribute"], ip.inputs["Scale"])
    L.new(ip.outputs[0], go.inputs[0])
    return g


def espalhar(nome, proto, pts, rot, esc, elem, col):
    """Uma nuvem de pontos que instancia o protótipo (pts em metros, coordenadas Blender)."""
    if nome in bpy.data.objects:
        bpy.data.objects.remove(bpy.data.objects[nome], do_unlink=True)
    me = bpy.data.meshes.new(nome)
    pts = np.asarray(pts, dtype=float).reshape(-1, 3)
    me.vertices.add(len(pts))
    me.vertices.foreach_set("co", pts.ravel())
    for a, v in (("rot", rot), ("esc", esc)):
        at = me.attributes.new(a, "FLOAT", "POINT")
        at.data.foreach_set("value", np.asarray(v, dtype=float))
    ob = bpy.data.objects.new(nome, me)
    col.objects.link(ob)
    md = ob.modifiers.new("instanciar", "NODES")
    md.node_group = _gn_instanciar()
    sock = next(i for i in md.node_group.interface.items_tree if getattr(i, "name", "") == "Objeto" and i.in_out == "INPUT")
    try:
        md[sock.identifier] = proto
    except TypeError:                     # Blender 5.x: entradas do modificador por propriedade
        getattr(md.properties.inputs, sock.identifier).value = proto
    marcar(ob, elem)
    ob["vegetal"] = 1.0                   # as linhas dos planos não passam pelas copas de perto
    return ob


# ---------------------------------------------------------------- montagem
INSTANCIAS = os.path.join(RAIZ, "web", "experiencias", "paisagem", "dados", "instancias.json")
SAIDA = os.path.join(RAIZ, "web", "experiencias", "paisagem", "panorama")
HDRI = "kloofendal_38d_partly_cloudy_puresky"
SOL_AZIMUTE = 70.0          # graus a partir do norte, como na cena em tempo real
HDRI_SOL_U = 0.5996         # coluna do sol no HDRI (medida no arquivo)
PONTOS_VISTA = {
    "mirante": (-150.0, -327.9, None),     # olho sobre o deque: chão em (-150,-330) + 0,3 + 1,6
    "ponte": (86.6, 24.0, 7.05 + 1.6),
}
ARVORES = ["ph_arvore1_0", "ph_arvore2_0", "ph_arvore3_0"]
PACHIRAS = ["ph_pachira_0", "ph_pachira_1", "ph_pachira_2", "ph_pachira_3"]
ARBUSTOS = ["ph_arbusto2_0", "ph_arbusto2_1", "ph_arbusto2_2", "ph_arbusto2_3", "ph_arbusto4_0"]
CAPINS = ["ph_capim_%d" % i for i in range(11)]
SAMAMBAIAS = ["ph_samambaia_%d" % i for i in range(4)]


def altura_pn(x, y):
    """Relevo da cena em tempo real com a rugosidade fina que a malha de 40 m não mostrava (só na serra)."""
    x = np.asarray(x, dtype=float)
    y = np.asarray(y, dtype=float)
    d = y - P["rio_y"](x)
    serra = P["ss"](500.0, 1400.0, d)
    z = P["altura"](x, y) + serra * (9.0 * P["ruido"](x, y, 70.0, 3) + 4.0 * P["ruido"](x + 50, y, 28.0, 2))
    # ravina da cachoeira: na cena em tempo real o degrau é uma rampa de 6 m; aqui vira parede de rocha com poço
    cx0, cy0 = P["CACHOEIRA"]
    cx = cx0 + 4.0 * np.sin((y - cy0) / 45.0) * P["ss"](cy0, cy0 - 60, y)
    dx = np.abs(x - cx)
    na = (y < P["rio_y"](cx) - 18) & (y > -520)
    pe = float(P["altura"](cx0, cy0 + 8))
    poco = na & (dx < 8.5) & (y > cy0 - 3.2) & (y < cy0 + 9)
    funda = 0.7 * np.clip(1 - ((y - (cy0 + 3)) / 6.0) ** 2 - (dx / 8.5) ** 2, 0, 1)
    z = np.where(poco, np.minimum(z, pe - funda), z)
    parede = na & (dx > 7.5) & (dx < 48)
    z = z + np.where(parede, (2.4 * P["ruido"](x, y, 9.0, 3) + 1.2 * P["ruido"](x + 7, y, 3.5, 2))
                     * P["ss"](7.5, 13.0, dx) * P["ss"](48.0, 30.0, dx), 0.0)
    return z


def terreno_pn():
    """Malha do panorama: 4 m perto do mirante, 8 m no resto (cores de zona pelas mesmas funções)."""
    cx0, cy0 = P["CACHOEIRA"]
    xs = P["eixo"](-2400, 2400, (-450, 150), 4.0, 8.0)
    ys = P["eixo"](-1500, 3200, (-600, -50), 4.0, 8.0)
    xs = np.unique(np.round(np.concatenate([xs[(xs < cx0 - 35) | (xs > cx0 + 35)], np.arange(cx0 - 35, cx0 + 35, 1.0)]), 3))
    ys = np.unique(np.round(np.concatenate([ys[(ys < cy0 - 25) | (ys > cy0 + 25)], np.arange(cy0 - 25, cy0 + 25, 1.0)]), 3))
    X, Y = np.meshgrid(xs, ys)
    Z = altura_pn(X, Y)
    incl = P["inclinacao"](X, Y, Z, xs, ys)
    C = P["cores_chao"](X, Y, Z, incl)
    ny, nx = Z.shape
    me = bpy.data.meshes.new("PN_Terreno")
    me.vertices.add(nx * ny)
    me.vertices.foreach_set("co", np.dstack([X, Y, Z]).ravel())
    i = (np.arange(ny - 1)[:, None] * nx + np.arange(nx - 1)[None, :]).ravel()
    quads = np.stack([i, i + 1, i + nx + 1, i + nx], 1)
    me.loops.add(quads.size)
    me.loops.foreach_set("vertex_index", quads.ravel())
    me.polygons.add(len(quads))
    me.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4))
    me.polygons.foreach_set("use_smooth", np.ones(len(quads), dtype=bool))
    me.update()
    cor = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    lin_ = np.where(C <= 0.04045, C / 12.92, ((C + 0.055) / 1.055) ** 2.4).reshape(-1, 3)
    cor.data.foreach_set("color", np.hstack([lin_, np.ones((lin_.shape[0], 1))]).ravel())
    return me


def olho(nome):
    x, y, z = PONTOS_VISTA[nome]
    if z is None:
        z = float(P["altura"](-150.0, -330.0)) + 0.3 + 1.6
    return x, y, z


def _incl(x, y):
    h = 2.0
    zx = (altura_pn(x + h, y) - altura_pn(x - h, y)) / (2 * h)
    zy = (altura_pn(x, y + h) - altura_pn(x, y - h)) / (2 * h)
    return np.degrees(np.arctan(np.hypot(zx, zy)))


def pontos_mata(rng):
    """Árvores da mata: grade com sorteio, densa perto do mirante e mais aberta longe."""
    alt = altura_pn
    xs, ys = [], []
    for (x0, x1, y0, y1, passo) in [(-2400, 2400, -1500, 3200, 13.0)]:
        gx, gy = np.meshgrid(np.arange(x0, x1, passo), np.arange(y0, y1, passo))
        gx = gx.ravel() + rng.uniform(-0.45, 0.45, gx.size) * passo
        gy = gy.ravel() + rng.uniform(-0.45, 0.45, gy.size) * passo
        xs.append(gx)
        ys.append(gy)
    x, y = np.concatenate(xs), np.concatenate(ys)
    # mais densa no núcleo do vale (mesma área vista no primeiro e no segundo plano)
    nx, ny = np.meshgrid(np.arange(-1100, 1100, 13.0), np.arange(-700, 1400, 13.0))
    nx = nx.ravel() + 6.5 + rng.uniform(-5, 5, nx.size)
    ny = ny.ravel() + 6.5 + rng.uniform(-5, 5, ny.size)
    x, y = np.concatenate([x, nx]), np.concatenate([y, ny])
    z = alt(x, y)
    m = P["zona_mata"](x, y, z, _incl(x, y))
    ok = rng.uniform(0, 1, x.size) < m
    # corredor da ravina livre (a cachoeira tem de aparecer da ponte)
    cx, cy = P["CACHOEIRA"]
    ok &= ~((np.abs(x - cx) < 30) & (y > cy - 40) & (y < P["rio_y"](cx) - 15))
    # margem sul diante do mirante sem árvore alta: o rio tem de aparecer lá de cima
    d = y - P["rio_y"](x)
    ok &= ~((d > -130) & (d < 0) & (x > -750) & (x < 650))
    return x[ok], y[ok], z[ok]


def ler_instancias():
    import json
    d = json.load(open(INSTANCIAS, encoding="utf-8"))["instancias"]
    for it in d:
        x, zz, my = it["pos"]
        yield it["p"], (x, -my, zz), it["r"], it["s"]


def montar(semente=7):
    rng = np.random.default_rng(semente)
    s = cena_panorama()
    if "PH_Prototipos" not in bpy.data.collections or not bpy.data.collections["PH_Prototipos"].objects:
        montar_protos()
    base = colecao("PN_Base", s)
    veg = colecao("PN_Vegetacao", s)
    for c in (base, veg):
        for o in list(c.objects):
            bpy.data.objects.remove(o, do_unlink=True)
    agua, queda = material_agua(), material_queda()
    chao = material_chao()
    # cópias dos objetos da cena "Paisagem" (sem os dosséis em bolha, trocados por árvores)
    for o in bpy.data.collections["Paisagem"].objects:
        if o.name.startswith("Mata"):
            continue
        c = o.copy()
        if o.name == "Terreno":
            velho = bpy.data.meshes.get("PN_Terreno")
            if velho:
                bpy.data.meshes.remove(velho)
            c.data = terreno_pn()
        c.name = "PN_" + o.name
        base.objects.link(c)
        if o.name in ("Rio", "Corrego"):
            c.material_slots[0].link = "OBJECT"
            c.material_slots[0].material = agua
        elif o.name == "Cachoeira":
            c.data = cachoeira_pn()
            c.data.materials.clear()
            c.data.materials.append(queda)
        elif o.name == "Terreno":
            c.data.materials.clear()
            c.data.materials.append(chao)
        marcar(c, OBJ_ELEM.get(o.name))
    terreno_ids(bpy.data.objects["PN_Terreno"])

    # mata nativa
    x, y, z = pontos_mata(rng)
    d = y - P["rio_y"](x)
    serra = d > 950
    escolha = rng.choice(len(ARVORES) + 1, x.size, p=[0.36, 0.34, 0.2, 0.1])
    for k, nome in enumerate(ARVORES + ["pachira"]):
        for regiao, elem in ((~serra, "mata"), (serra, "relevo")):
            sel = (escolha == k) & regiao
            if not sel.any():
                continue
            protos = [nome] if nome != "pachira" else PACHIRAS
            sub = rng.choice(len(protos), sel.sum())
            for j, pr in enumerate(protos):
                ss_ = np.flatnonzero(sel)[sub == j]
                if ss_.size == 0:
                    continue
                pts = np.c_[x[ss_], y[ss_], z[ss_] - 0.4]
                esc = rng.uniform(0.75, 1.35, ss_.size) * (1.0 if nome != "pachira" else 1.6)
                espalhar(f"PN_{elem}_{pr}", bpy.data.objects[pr], pts, rng.uniform(0, 6.283, ss_.size), esc, elem, veg)

    # instâncias da cena em tempo real (gado, veículos, pessoas, pinus, palmeiras, árvores avulsas)
    grupos = {}
    troca_arvore = {"arvore_a": ARVORES, "arvore_b": ARVORES, "arvore_c": ARVORES[1:], "embauba": ["ph_arvore3_0"],
                    "arvore_q1": ["ph_arvore1_0"], "arvore_q2": ["ph_arvore2_0"], "arbusto": ARBUSTOS,
                    "capim": SAMAMBAIAS, "pedra": ["ph_pedra_0"]}
    for p, pos, r, sc in ler_instancias():
        dr = pos[1] - float(P["rio_y"](pos[0]))
        if p in troca_arvore and -75 < dr < 0 and -750 < pos[0] < 650:
            continue
        if p in troca_arvore:
            lista = troca_arvore[p]
            pr = lista[rng.integers(len(lista))]
            elem = "chao"                      # árvore isolada, de rua ou de beira de rio não é a mata
            if p == "pedra":
                sc *= 0.7
        else:
            pr, elem = p, PROTO_ELEM.get(p, "chao")
            perto_ponte = abs(pos[0] - P["PONTE_X"]) < 30 and abs(pos[1] - float(P["rio_y"](pos[0]))) < 60
            if perto_ponte and p in ("pessoa_a", "pessoa_b", "carro", "caminhonete", "onibus"):
                continue
            # os veículos da estrada e os urubus andam no visor (panorama.js); no render ficariam parados
            if p == "urubu":
                continue
            na_estrada = abs(pos[1] - (float(P["rio_y"](pos[0])) + 58.0 + 6 * np.sin(pos[0] / 300.0))) < 8
            if na_estrada and p in ("carro", "caminhonete", "onibus"):
                continue
        ox, oy, _ = olho("mirante")
        dx, dy = pos[0] - ox, pos[1] - oy
        perto_deque = abs(np.degrees(np.arctan2(dx, dy))) < 60
        if perto_deque and np.hypot(dx, dy) < 22 and p == "arbusto":
            continue
        if perto_deque and np.hypot(dx, dy) < 35 and p in troca_arvore and p not in ("arbusto", "capim", "pedra"):
            continue                       # árvore na frente do deque taparia o vale (qualquer que seja a sorteada)
        grupos.setdefault((pr, elem), []).append((pos, r, sc))
    for (pr, elem), lst in grupos.items():
        if pr not in bpy.data.objects:
            continue
        pts = np.array([a[0] for a in lst])
        pts[:, 2] -= 0.05
        espalhar(f"PN_i_{elem}_{pr}", bpy.data.objects[pr], pts, [a[1] for a in lst], [a[2] for a in lst], elem, veg)

    primeiro_plano(rng, veg)
    campo_aberto(rng, veg)
    mata_ciliar(rng, veg)
    casas_textura()
    mundo_e_camera(s)
    ar(s)
    return relatorio_pn()


def primeiro_plano(rng, col):
    """Capim, samambaias e arbustos na encosta logo abaixo do deque (o que fica a poucos metros do olho)."""
    alt = altura_pn
    ox, oy, _ = olho("mirante")
    n = 70000
    r = 2.5 + 70.0 * rng.uniform(0, 1, n) ** 1.8
    a = rng.uniform(0, 2 * np.pi, n)
    x, y = ox + r * np.sin(a), oy + r * np.cos(a)
    # fora do deque (7 x 5 m) e da trilha
    fora = ~((np.abs(x - ox) < 4.2) & (y > oy - 2.0) & (y < oy + 5.5))
    x, y = x[fora], y[fora]
    z = alt(x, y)
    tipo = rng.choice(3, x.size, p=[0.95, 0.04, 0.01])
    # nada alto na frente do guarda-corpo (arco norte, até 18 m): a vista desce limpa
    az = np.degrees(np.arctan2(x - ox, y - oy))
    frente = (np.abs(az) < 75) & (np.hypot(x - ox, y - oy) < 18)
    for k, lista, (e0, e1) in ((0, CAPINS, (1.0, 1.8)), (1, SAMAMBAIAS, (0.8, 1.3)), (2, ARBUSTOS, (0.7, 1.1))):
        sel = np.flatnonzero((tipo == k) & ~(frente & (tipo > 0)))
        sub = rng.choice(len(lista), sel.size)
        for j, pr in enumerate(lista):
            ss_ = sel[sub == j]
            if ss_.size:
                pts = np.c_[x[ss_], y[ss_], z[ss_] - 0.03]
                espalhar(f"PN_perto_{pr}", bpy.data.objects[pr], pts, rng.uniform(0, 6.283, ss_.size),
                         rng.uniform(e0, e1, ss_.size), "chao", col)


def campo_aberto(rng, col):
    """Pasto e várzea: moitas, arbustos em grupo e árvores isoladas (o campo de verdade não é um gramado liso)."""
    O = runpy.run_path(os.path.join(AQUI, "paisagem_objetos.py"))
    n = 300000
    x = rng.uniform(-1600, 1600, n)
    y = rng.uniform(-700, 1000, n)
    z = altura_pn(x, y)
    d = y - P["rio_y"](x)
    livre = (P["zona_mata"](x, y, z, _incl(x, y)) < 0.1) & (P["zona_cidade"](x, y) < 0.1) & (P["zona_milho"](x, y) < 0.1)
    livre &= (P["zona_pinus"](x, y) < 0.1) & (np.abs(d) > 28) & (np.hypot(x + 150, y + 330) > 60)
    # agrupado: probabilidade dada por um ruído de escala de 60 m
    grupo = P["ss"](-0.1, 0.5, P["ruido"](x + 900, y - 400, 60.0, 3))
    livre &= rng.uniform(0, 1, n) < grupo
    x, y, z = x[livre], y[livre], z[livre]
    longe = O["dist_vias"](x, y) > 6
    x, y, z = x[longe], y[longe], z[longe]
    tipo = rng.choice(3, x.size, p=[0.7, 0.22, 0.08])
    for k, lista, (e0, e1), elem in ((0, ARBUSTOS, (1.2, 2.4), "pasto"), (1, PACHIRAS, (0.8, 1.3), "pasto"),
                                     (2, ARVORES, (0.7, 1.1), "chao")):
        sel = np.flatnonzero(tipo == k)
        sub = rng.choice(len(lista), sel.size)
        for j, pr in enumerate(lista):
            ss_ = sel[sub == j]
            if ss_.size:
                pts = np.c_[x[ss_], y[ss_], z[ss_] - 0.1]
                espalhar(f"PN_campo_{pr}", bpy.data.objects[pr], pts, rng.uniform(0, 6.283, ss_.size),
                         rng.uniform(e0, e1, ss_.size), elem, col)


def mata_ciliar(rng, col):
    """Margens do rio: arbustos e pachiras na beira d'água, árvores mais atrás; capim e pedras perto da ponte.
    Na margem sul diante do mirante só vegetação baixa, para o rio continuar visível lá de cima."""
    O = runpy.run_path(os.path.join(AQUI, "paisagem_objetos.py"))
    x = np.arange(-1700, 1700, 2.2)
    x = np.repeat(x, 4) + rng.uniform(-1.1, 1.1, x.size * 4)
    lado = rng.choice([-1.0, 1.0], x.size)
    dd = rng.uniform(14.5, 46.0, x.size)
    y = P["rio_y"](x) + lado * dd
    ok = O["dist_vias"](x, y) > 3.0
    ok &= ~((np.abs(x - P["PONTE_X"]) < 9) & (dd < 30))                  # cabeceiras da ponte
    ok &= (P["zona_cidade"](x, y) < 0.3)
    mx, my, _ = olho("mirante")
    ok &= np.hypot(x - mx, y - my) > 80.0                               # nada alto na frente do deque
    x, y, dd, lado = x[ok], y[ok], dd[ok], lado[ok]
    janela = (lado < 0) & (x > -750) & (x < 650)                          # margem sul vista do mirante
    tipo = np.where(dd < 24, rng.choice(3, x.size, p=[0.55, 0.3, 0.15]), rng.choice(3, x.size, p=[0.35, 0.25, 0.4]))
    tipo = np.where(janela & (tipo == 2), 1, tipo)                        # 2 = árvore alta: vira pachira na janela
    # rarear longe da beira
    ok = rng.uniform(0, 1, x.size) < np.where(dd < 24, 0.9, 0.45)
    x, y, tipo = x[ok], y[ok], tipo[ok]
    z = altura_pn(x, y)
    for k, lista, (e0, e1) in ((0, ARBUSTOS, (1.3, 2.6)), (1, PACHIRAS, (0.8, 1.25)), (2, ARVORES, (0.6, 1.0))):
        sel = np.flatnonzero(tipo == k)
        sub = rng.choice(len(lista), sel.size)
        for j, pr in enumerate(lista):
            ss_ = sel[sub == j]
            if ss_.size:
                espalhar(f"PN_ciliar_{pr}", bpy.data.objects[pr], np.c_[x[ss_], y[ss_], z[ss_] - 0.15],
                         rng.uniform(0, 6.283, ss_.size), rng.uniform(e0, e1, ss_.size), "mata", col)
    # paredes da ravina: arbustos e pachiras nas encostas, árvores só no alto (o fundo fica livre para a queda)
    cx0, cy0 = P["CACHOEIRA"]
    n = 5000
    yv = rng.uniform(cy0 - 60, float(P["rio_y"](cx0)) - 20, n)
    dv = rng.uniform(11.0, 46.0, n)
    xv = cx0 + rng.choice([-1.0, 1.0], n) * dv
    zv = altura_pn(xv, yv)
    ok = (O["dist_vias"](xv, yv) > 3.0) & (_incl(xv, yv) < 62) & (rng.uniform(0, 1, n) < 0.55)
    xv, yv, zv, dv = xv[ok], yv[ok], zv[ok], dv[ok]
    tv = np.where(dv > 24, rng.choice(3, xv.size, p=[0.4, 0.3, 0.3]), rng.choice(2, xv.size, p=[0.7, 0.3]))
    for k_, lista, (e0, e1) in ((0, ARBUSTOS + SAMAMBAIAS, (1.2, 2.4)), (1, PACHIRAS, (0.7, 1.1)), (2, ARVORES, (0.55, 0.9))):
        sel = np.flatnonzero(tv == k_)
        sub = rng.choice(len(lista), sel.size)
        for j, pr in enumerate(lista):
            ss_ = sel[sub == j]
            if ss_.size:
                espalhar(f"PN_ravina_{pr}", bpy.data.objects[pr], np.c_[xv[ss_], yv[ss_], zv[ss_] - 0.2],
                         rng.uniform(0, 6.283, ss_.size), rng.uniform(e0, e1, ss_.size), "mata", col)
    # capim e pedras na beira, perto da ponte (o que se vê de perto lá de cima dela)
    n = 30000
    xc = P["PONTE_X"] + rng.uniform(-260, 260, n)
    lc = rng.choice([-1.0, 1.0], n)
    dc = rng.uniform(12.0, 60.0, n)
    yc = P["rio_y"](xc) + lc * dc
    ok = (O["dist_vias"](xc, yc) > 1.0) & ~((np.abs(xc - P["PONTE_X"]) < 5) & (dc < 20))
    xc, yc = xc[ok], yc[ok]
    zc = altura_pn(xc, yc)
    sub = rng.choice(len(CAPINS) + 1, xc.size, p=[0.96 / len(CAPINS)] * len(CAPINS) + [0.04])
    for j, pr in enumerate(CAPINS + ["ph_pedra_0"]):
        ss_ = np.flatnonzero(sub == j)
        if ss_.size:
            e = (2.0, 4.5) if pr != "ph_pedra_0" else (0.3, 0.9)
            espalhar(f"PN_beira_{pr}", bpy.data.objects[pr], np.c_[xc[ss_], yc[ss_], zc[ss_] - 0.05],
                     rng.uniform(0, 6.283, ss_.size), rng.uniform(*e, ss_.size), "chao", col)


def casas_textura():
    """Casario: a cor de cada parede e telhado (atributo Col) com reboco e telha de barro de verdade (Poly Haven)."""
    m, nt, L = _material_novo("PN_Casas")
    out = _no(nt, "ShaderNodeOutputMaterial", 1300, 0)
    bsdf = _no(nt, "ShaderNodeBsdfPrincipled", 1000, 0)
    L.new(bsdf.outputs[0], out.inputs[0])
    tc = _no(nt, "ShaderNodeTexCoord", -900, 0)
    col = _no(nt, "ShaderNodeVertexColor", -700, 500, layer_name="Col")

    def tex(pasta, chave, esc, y, cor=True):
        mp = _no(nt, "ShaderNodeMapping", -700, y)
        mp.inputs["Scale"].default_value = (esc, esc, esc)
        L.new(tc.outputs["Object"], mp.inputs[0])
        t = _img(nt, pasta, chave, -500, y, cor=cor)
        L.new(mp.outputs[0], t.inputs[0])
        return t
    reboco = tex("white_plaster_rough_01", "diff", 1 / 2.0, 200)
    reboco_n = tex("white_plaster_rough_01", "nor_gl", 1 / 2.0, 0, cor=False)
    telha = tex("clay_roof_tiles", "diff", 1 / 1.6, -250)
    telha_n = tex("clay_roof_tiles", "nor_gl", 1 / 1.6, -450, cor=False)

    def detalhe(t, media, y):
        bw = _no(nt, "ShaderNodeRGBToBW", -250, y)
        L.new(t.outputs[0], bw.inputs[0])
        dv = _no(nt, "ShaderNodeMath", -100, y, operation="DIVIDE")
        L.new(bw.outputs[0], dv.inputs[0])
        dv.inputs[1].default_value = media
        mul = _no(nt, "ShaderNodeVectorMath", 50, y, operation="SCALE")
        L.new(col.outputs[0], mul.inputs[0])
        L.new(dv.outputs[0], mul.inputs["Scale"])
        return mul
    d_reb = detalhe(reboco, 0.17, 200)           # média linear do reboco
    d_tel = detalhe(telha, 0.051, -250)          # média linear da telha
    # telhado = onde a cor é de barro (vermelho bem acima do verde)
    sep = _no(nt, "ShaderNodeSeparateColor", -450, 650)
    L.new(col.outputs[0], sep.inputs[0])
    dif = _no(nt, "ShaderNodeMath", -250, 650, operation="SUBTRACT")
    L.new(sep.outputs[0], dif.inputs[0])
    L.new(sep.outputs[1], dif.inputs[1])
    rm = _no(nt, "ShaderNodeMapRange", -50, 650)
    rm.inputs["From Min"].default_value = 0.08
    rm.inputs["From Max"].default_value = 0.16
    L.new(dif.outputs[0], rm.inputs[0])
    mix = _no(nt, "ShaderNodeMix", 400, 100, data_type="RGBA")
    L.new(rm.outputs[0], next(x for x in mix.inputs if x.name == "Factor" and x.type == "VALUE"))
    L.new(d_reb.outputs[0], next(x for x in mix.inputs if x.name == "A" and x.type == "RGBA"))
    L.new(d_tel.outputs[0], next(x for x in mix.inputs if x.name == "B" and x.type == "RGBA"))
    L.new(next(x for x in mix.outputs if x.type == "RGBA"), bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.85
    nmr = _no(nt, "ShaderNodeNormalMap", 400, -300)
    L.new(reboco_n.outputs[0], nmr.inputs["Color"])
    nmr.inputs["Strength"].default_value = 0.6
    nmt = _no(nt, "ShaderNodeNormalMap", 400, -500)
    L.new(telha_n.outputs[0], nmt.inputs["Color"])
    mixn = _no(nt, "ShaderNodeMix", 700, -400, data_type="VECTOR")
    def sk(col_, nome, tipo):
        return next(x for x in col_ if x.name == nome and x.type == tipo)
    L.new(rm.outputs[0], sk(mixn.inputs, "Factor", "VALUE"))
    L.new(nmr.outputs[0], sk(mixn.inputs, "A", "VECTOR"))
    L.new(nmt.outputs[0], sk(mixn.inputs, "B", "VECTOR"))
    L.new(sk(mixn.outputs, "Result", "VECTOR"), bsdf.inputs["Normal"])
    for nome in ("PN_Casas", "PN_Igreja"):
        ob = bpy.data.objects.get(nome)
        if ob:
            for sl in ob.material_slots:
                sl.link = "OBJECT"
                sl.material = m


def terreno_ids(ob):
    """Elemento de cada vértice do terreno (para o mapa de IDs): relevo, morro, mata, pasto, plantação, pinus, chão."""
    me = ob.data
    co = np.zeros(len(me.vertices) * 3)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3) @ np.array(ob.matrix_world)[:3, :3].T + np.array(ob.matrix_world)[:3, 3]
    x, y, z = co[:, 0], co[:, 1], co[:, 2]
    d = y - P["rio_y"](x)
    el = np.full(x.size, "chao", dtype=object)
    morro = ((d > 380) & (d <= 950)) | ((d < -140) & (z > 25))
    el[morro] = "morro"
    el[d > 950] = "relevo"
    el[P["zona_mata"](x, y, z, _incl(x, y)) > 0.5] = "mata"
    el[d > 950] = "relevo"
    el[P["zona_pasto"](x, y) > 0.5] = "pasto"
    el[P["zona_milho"](x, y) > 0.5] = "plantacao"
    el[P["zona_pinus"](x, y) > 0.5] = "pinus"
    perto = np.hypot(x - (-150), y - (-330)) < 140
    el[perto] = "chao"
    cores = np.array([lin(ELEM_COR[e]) + (1.0,) for e in el])
    if "idt" in me.attributes:
        me.attributes.remove(me.attributes["idt"])
    at = me.attributes.new("idt", "FLOAT_COLOR", "POINT")
    at.data.foreach_set("color", cores.ravel())
    ob["usa_idt"] = 1.0


def mundo_e_camera(s):
    w = bpy.data.worlds.get("PN_Ceu") or bpy.data.worlds.new("PN_Ceu")
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    tc = _no(nt, "ShaderNodeTexCoord", -800, 0)
    mp = _no(nt, "ShaderNodeMapping", -600, 0)
    env = _no(nt, "ShaderNodeTexEnvironment", -350, 0)
    d = os.path.join(PH, HDRI)
    env.image = bpy.data.images.load(os.path.join(d, next(f for f in os.listdir(d) if f.endswith(".hdr"))), check_existing=True)
    bg = _no(nt, "ShaderNodeBackground", -50, 0)
    out = _no(nt, "ShaderNodeOutputWorld", 200, 0)
    nt.links.new(tc.outputs["Generated"], mp.inputs[0])
    nt.links.new(mp.outputs[0], env.inputs[0])
    nt.links.new(env.outputs[0], bg.inputs[0])
    nt.links.new(bg.outputs[0], out.inputs[0])
    # gira o HDRI para o sol ficar no azimute da cena (mesma luz da versão em tempo real)
    phi = 2 * math.pi * (HDRI_SOL_U - 0.5)
    ang_h = math.atan2(math.sin(phi), -math.cos(phi))
    A = math.radians(SOL_AZIMUTE)
    ang_w = math.atan2(math.cos(A), math.sin(A))
    mp.inputs["Rotation"].default_value[2] = ang_h - ang_w + math.radians(181.6)   # +181,6: medido no 1o render
    s.world = w
    cam = bpy.data.objects.get("PN_Camera")
    if cam is None:
        cam = bpy.data.objects.new("PN_Camera", bpy.data.cameras.new("PN_Camera"))
        s.collection.objects.link(cam)
    cam.data.type = "PANO"
    cam.data.panorama_type = "EQUIRECTANGULAR"
    cam.data.clip_start = 0.05
    cam.data.clip_end = 20000
    cam.rotation_euler = (math.pi / 2, 0, 0)      # centro da imagem = norte (+Y)
    cam.location = olho("mirante")
    s.camera = cam
    r = s.render
    try:
        r.engine = "CYCLES"
    except TypeError:
        pass
    s.cycles.device = "GPU"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "OPTIX"
    prefs.get_devices()
    for dv in prefs.devices:
        dv.use = dv.type == "OPTIX"
    s.cycles.samples = 256
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 6
    s.cycles.transparent_max_bounces = 16
    s.cycles.texture_limit_render = "2048"
    s.view_settings.view_transform = "AgX"
    s.view_settings.exposure = 0.45
    vl = s.view_layers[0]
    vl.use_pass_z = True
    vl.use_pass_mist = True
    s.world.mist_settings.start = 0
    s.world.mist_settings.depth = 30000
    s.world.mist_settings.falloff = "LINEAR"


def ar(s, densidade=0.00012):
    """Caixa de ar sobre o vale: a serra fica azulada e mais clara com a distância."""
    ob = bpy.data.objects.get("PN_Ar")
    if ob is None:
        import bmesh
        me = bpy.data.meshes.new("PN_Ar")
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new("PN_Ar", me)
        s.collection.objects.link(ob)
    ob.location = (0, 900, 690)
    ob.scale = (7000, 6000, 1400)
    m, nt, L = _material_novo("PN_Ar")
    out = _no(nt, "ShaderNodeOutputMaterial", 300, 0)
    v = _no(nt, "ShaderNodeVolumePrincipled", 0, 0)
    v.inputs["Color"].default_value = (0.62, 0.74, 0.95, 1)
    v.inputs["Density"].default_value = densidade
    v.inputs["Anisotropy"].default_value = 0.35
    L.new(v.outputs[0], out.inputs["Volume"])
    ob.data.materials.clear()
    ob.data.materials.append(m)
    ob["elemento"] = "ceu"
    return ob


def relatorio_pn():
    veg = bpy.data.collections["PN_Vegetacao"]
    n = sum(len(o.data.vertices) for o in veg.objects)
    return {"objetos_vegetacao": len(veg.objects), "instancias": n,
            "mata": sum(len(o.data.vertices) for o in veg.objects if o.name.startswith(("PN_mata", "PN_relevo")))}


# ---------------------------------------------------------------- renders
def render_vista(caminho, yaw=0.0, pitch=-8.0, fov=70.0, w=1280, h=720, amostras=64, ponto="mirante"):
    """Vista em perspectiva do mesmo ponto (para conferir o que o aluno vê numa tela)."""
    s = bpy.data.scenes[CENA]
    cam = bpy.data.objects.get("PN_CameraVista")
    if cam is None:
        cam = bpy.data.objects.new("PN_CameraVista", bpy.data.cameras.new("PN_CameraVista"))
        s.collection.objects.link(cam)
    cam.data.type = "PERSP"
    cam.data.sensor_fit = "HORIZONTAL"
    cam.data.angle = math.radians(fov)
    cam.data.clip_start = 0.05
    cam.data.clip_end = 20000
    cam.location = olho(ponto)
    cam.rotation_euler = (math.radians(90 + pitch), 0, -math.radians(yaw))
    velha = s.camera
    s.camera = cam
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100
    s.cycles.samples = amostras
    s.render.image_settings.file_format = "PNG"
    s.render.filepath = caminho
    bpy.ops.render.render(write_still=True, scene=CENA)
    s.camera = velha


def render_panorama(caminho, w=2048, amostras=64, ponto="mirante"):
    s = bpy.data.scenes[CENA]
    cam = bpy.data.objects["PN_Camera"]
    cam.location = olho(ponto)
    s.camera = cam
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, w // 2, 100
    s.cycles.samples = amostras
    s.render.image_settings.file_format = "PNG"
    s.render.filepath = caminho
    bpy.ops.render.render(write_still=True, scene=CENA)


def renderizar(ponto="mirante", largura=8192, amostras=256, pasta=None, so_mapas=False):
    """Três imagens equirretangulares do ponto: a cena (WebP), os elementos (PNG) e a distância (PNG)."""
    pasta = pasta or SAIDA
    os.makedirs(pasta, exist_ok=True)
    s = bpy.data.scenes[CENA]
    cam = bpy.data.objects["PN_Camera"]
    cam.location = olho(ponto)
    s.camera = cam
    r, c, vl = s.render, s.cycles, s.view_layers[0]
    arq = {}
    # 1) a cena
    r.resolution_x, r.resolution_y, r.resolution_percentage = largura, largura // 2, 100
    c.samples, c.use_denoising, c.filter_width = amostras, True, 1.5
    s.view_settings.view_transform = "AgX"
    r.image_settings.file_format = "WEBP"
    r.image_settings.quality = 82
    r.filepath = os.path.join(pasta, f"{ponto}.webp")
    if not so_mapas:
        bpy.ops.render.render(write_still=True, scene=CENA)
        arq["cena"] = r.filepath
    if largura > 4096 and not so_mapas:                      # versão leve para celular, reduzida da mesma imagem
        im = bpy.data.images.load(r.filepath)
        im.scale(4096, 2048)
        menor = os.path.join(pasta, f"{ponto}-4k.webp")
        im.file_format = "WEBP"
        im.save(filepath=menor, quality=80)
        bpy.data.images.remove(im)
        arq["cena-4k"] = menor
    # 2) e 3) mapas sem luz: emissão pura, 1 amostra, sem filtro
    ar_ob = bpy.data.objects.get("PN_Ar")
    if ar_ob:
        ar_ob.hide_render = True
    forca = s.world.node_tree.nodes.get("Background") or next(n for n in s.world.node_tree.nodes if n.type == "BACKGROUND")
    f0 = forca.inputs["Strength"].default_value
    forca.inputs["Strength"].default_value = 0.0
    exp0 = s.view_settings.exposure
    s.view_settings.view_transform = "Raw"
    s.view_settings.exposure = 0.0
    c.samples, c.use_denoising, c.filter_width = 1, False, 0.01
    dither0 = r.dither_intensity
    r.dither_intensity = 0.0                 # sem ruído: as cores e as distâncias têm de sair exatas
    r.resolution_x, r.resolution_y = 2048, 1024
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGB"
    r.image_settings.color_depth = "8"
    try:
        for nome, mat in (("elementos", material_id()), ("distancia", material_dist())):
            vl.material_override = mat
            r.filepath = os.path.join(pasta, f"{ponto}-{nome}.png")
            bpy.ops.render.render(write_still=True, scene=CENA)
            arq[nome] = r.filepath
    finally:
        vl.material_override = None
        forca.inputs["Strength"].default_value = f0
        s.view_settings.view_transform = "AgX"
        s.view_settings.exposure = exp0
        c.filter_width = 1.5
        c.use_denoising = True
        r.dither_intensity = dither0
        if ar_ob:
            ar_ob.hide_render = False
    return {k: (os.path.basename(v), round(os.path.getsize(v) / 1e6, 2)) for k, v in arq.items()}


# ---------------------------------------------------------------- máscaras suaves (destaque no visor)
ELEM_TOCAVEIS = [e for e in ELEM_COR if e not in ("ceu", "chao")]


def material_mascara():
    """Override: branco onde a cor de ID do objeto (ou do vértice do terreno) é a do elemento-alvo, preto no resto."""
    m, nt, L = _material_novo("PN_Mascara")
    out = _no(nt, "ShaderNodeOutputMaterial", 900, 0)
    em = _no(nt, "ShaderNodeEmission", 700, 0)
    at = _no(nt, "ShaderNodeAttribute", 0, 100, attribute_type="INSTANCER", attribute_name="cor_id")
    idt = _no(nt, "ShaderNodeAttribute", 0, -100, attribute_type="GEOMETRY", attribute_name="idt")
    usa = _no(nt, "ShaderNodeAttribute", 0, -300, attribute_type="INSTANCER", attribute_name="usa_idt")
    mx = _no(nt, "ShaderNodeMix", 200, 0, data_type="RGBA")
    L.new(usa.outputs["Fac"], mx.inputs["Factor"])
    L.new(at.outputs["Color"], mx.inputs["A"])
    L.new(idt.outputs["Color"], mx.inputs["B"])
    alvo = _no(nt, "ShaderNodeRGB", 200, -250)
    alvo.name = "alvo"
    dist = _no(nt, "ShaderNodeVectorMath", 400, 0, operation="DISTANCE")
    L.new(mx.outputs[2], dist.inputs[0])
    L.new(alvo.outputs[0], dist.inputs[1])
    lt = _no(nt, "ShaderNodeMath", 550, 0, operation="LESS_THAN")
    lt.inputs[1].default_value = 0.01
    L.new(dist.outputs["Value"], lt.inputs[0])
    L.new(lt.outputs[0], em.inputs["Strength"])
    em.inputs["Color"].default_value = (1, 1, 1, 1)
    L.new(em.outputs[0], out.inputs[0])
    return m


def renderizar_mascaras(ponto="mirante", largura=4096, amostras=16, pasta=None):
    """Uma máscara com antialiasing por elemento, três por PNG (canais R, G, B), e o manifesto JSON."""
    import json
    pasta = pasta or SAIDA
    os.makedirs(pasta, exist_ok=True)
    s = bpy.data.scenes[CENA]
    cam = bpy.data.objects["PN_Camera"]
    cam.location = olho(ponto)
    s.camera = cam
    r, c, vl = s.render, s.cycles, s.view_layers[0]
    ar_ob = bpy.data.objects.get("PN_Ar")
    if ar_ob:
        ar_ob.hide_render = True
    bg = next(n for n in s.world.node_tree.nodes if n.type == "BACKGROUND")
    f0, exp0, dith0 = bg.inputs["Strength"].default_value, s.view_settings.exposure, r.dither_intensity
    bg.inputs["Strength"].default_value = 0.0
    s.view_settings.view_transform = "Raw"
    s.view_settings.exposure = 0.0
    r.dither_intensity = 0.0
    c.samples, c.use_denoising, c.filter_width = amostras, False, 1.5
    r.resolution_x, r.resolution_y, r.resolution_percentage = largura, largura // 2, 100
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "BW"
    r.image_settings.color_depth = "8"
    mat = material_mascara()
    alvo = mat.node_tree.nodes["alvo"]
    vl.material_override = mat
    tmp = os.path.join(bpy.app.tempdir, "pn_mascara.png")
    canais = {}
    try:
        for e in ELEM_TOCAVEIS:
            alvo.outputs[0].default_value = lin(ELEM_COR[e]) + (1.0,)
            r.filepath = tmp
            bpy.ops.render.render(write_still=True, scene=CENA)
            im = bpy.data.images.load(tmp)
            px = np.empty(largura * (largura // 2) * 4, dtype=np.float32)
            im.pixels.foreach_get(px)
            bpy.data.images.remove(im)
            v = px[0::4].copy()
            if (v > 0.5).sum() >= 30:             # elemento visível deste ponto
                canais[e] = v
    finally:
        vl.material_override = None
        bg.inputs["Strength"].default_value = f0
        s.view_settings.view_transform = "AgX"
        s.view_settings.exposure = exp0
        r.dither_intensity = dith0
        r.image_settings.color_mode = "RGB"
        c.filter_width = 1.5
        c.use_denoising = True
        if ar_ob:
            ar_ob.hide_render = False
    nomes = list(canais)
    manifesto = {"largura": largura, "altura": largura // 2, "elementos": {}}
    arquivos = []
    for k in range(0, len(nomes), 3):
        grupo = nomes[k:k + 3]
        n = len(arquivos)
        rgba = np.zeros((largura * (largura // 2), 4), dtype=np.float32)
        rgba[:, 3] = 1.0
        for j, e in enumerate(grupo):
            rgba[:, j] = canais[e]
            manifesto["elementos"][e] = [n, j]
        nome = f"{ponto}-mascaras-{n}.png"
        im = bpy.data.images.new("pn_pack", largura, largura // 2, alpha=False)
        im.pixels.foreach_set(rgba.ravel())
        im.filepath_raw = os.path.join(pasta, nome)
        im.file_format = "PNG"
        im.save()
        bpy.data.images.remove(im)
        arquivos.append(nome)
    manifesto["arquivos"] = arquivos
    with open(os.path.join(pasta, f"{ponto}-mascaras.json"), "w", encoding="utf-8") as f:
        json.dump(manifesto, f, ensure_ascii=False)
    return {a: round(os.path.getsize(os.path.join(pasta, a)) / 1e6, 2) for a in arquivos}, manifesto["elementos"]


# ---------------------------------------------------------------- planos da paisagem (máscaras suaves)
PLANOS_DIST = {"mirante": (120.0, 1100.0), "ponte": (45.0, 300.0)}   # metros, os mesmos da cena em tempo real


def material_planos(d1, d2):
    """Override: R = primeiro plano (d < d1), G = intermediário, B = fundo; céu preto."""
    m, nt, L = _material_novo("PN_Planos")
    out = _no(nt, "ShaderNodeOutputMaterial", 900, 0)
    em = _no(nt, "ShaderNodeEmission", 700, 0)
    cd = _no(nt, "ShaderNodeCameraData", 0, 0)
    perto = _no(nt, "ShaderNodeMath", 200, 100, operation="LESS_THAN")
    perto.inputs[1].default_value = d1
    L.new(cd.outputs["View Distance"], perto.inputs[0])
    longe = _no(nt, "ShaderNodeMath", 200, -100, operation="GREATER_THAN")
    longe.inputs[1].default_value = d2
    L.new(cd.outputs["View Distance"], longe.inputs[0])
    soma = _no(nt, "ShaderNodeMath", 350, 0, operation="ADD")
    L.new(perto.outputs[0], soma.inputs[0])
    L.new(longe.outputs[0], soma.inputs[1])
    meio = _no(nt, "ShaderNodeMath", 500, 0, operation="SUBTRACT")
    meio.inputs[0].default_value = 1.0
    L.new(soma.outputs[0], meio.inputs[1])
    cc = _no(nt, "ShaderNodeCombineColor", 600, 0)
    L.new(perto.outputs[0], cc.inputs[0])
    L.new(meio.outputs[0], cc.inputs[1])
    L.new(longe.outputs[0], cc.inputs[2])
    L.new(cc.outputs[0], em.inputs["Color"])
    L.new(em.outputs[0], out.inputs[0])
    return m


def material_linhas(d1, d2, angulo=0.0045, longe=500.0):
    """Override: branco onde a distância cruza d1 ou d2 (as fronteiras dos planos), com espessura constante na tela
    (largura em metros = ângulo × distância ÷ cosseno da incidência). Só no chão, nas construções e na água;
    vegetação só conta além de `longe` (a fronteira do fundo corre sobre a mata da serra)."""
    m, nt, L = _material_novo("PN_Linhas")
    out = _no(nt, "ShaderNodeOutputMaterial", 1500, 0)
    em = _no(nt, "ShaderNodeEmission", 1300, 0)
    L.new(em.outputs[0], out.inputs[0])
    cd = _no(nt, "ShaderNodeCameraData", -600, 0)
    geo = _no(nt, "ShaderNodeNewGeometry", -600, -300)
    dot = _no(nt, "ShaderNodeVectorMath", -400, -300, operation="DOT_PRODUCT")
    L.new(geo.outputs["Normal"], dot.inputs[0])
    L.new(geo.outputs["Incoming"], dot.inputs[1])
    ab = _no(nt, "ShaderNodeMath", -250, -300, operation="ABSOLUTE")
    L.new(dot.outputs["Value"], ab.inputs[0])
    mx = _no(nt, "ShaderNodeMath", -100, -300, operation="MAXIMUM")
    L.new(ab.outputs[0], mx.inputs[0])
    mx.inputs[1].default_value = 0.12
    w = _no(nt, "ShaderNodeMath", 50, -200, operation="MULTIPLY")
    L.new(cd.outputs["View Distance"], w.inputs[0])
    w.inputs[1].default_value = angulo
    wd = _no(nt, "ShaderNodeMath", 200, -200, operation="DIVIDE")
    L.new(w.outputs[0], wd.inputs[0])
    L.new(mx.outputs[0], wd.inputs[1])
    linhas = []
    for i, d in enumerate((d1, d2)):
        sub = _no(nt, "ShaderNodeMath", 200, 200 - 150 * i, operation="SUBTRACT")
        L.new(cd.outputs["View Distance"], sub.inputs[0])
        sub.inputs[1].default_value = d
        a = _no(nt, "ShaderNodeMath", 350, 200 - 150 * i, operation="ABSOLUTE")
        L.new(sub.outputs[0], a.inputs[0])
        lt = _no(nt, "ShaderNodeMath", 500, 200 - 150 * i, operation="LESS_THAN")
        L.new(a.outputs[0], lt.inputs[0])
        L.new(wd.outputs[0], lt.inputs[1])
        linhas.append(lt)
    lin_ = _no(nt, "ShaderNodeMath", 700, 100, operation="MAXIMUM")
    L.new(linhas[0].outputs[0], lin_.inputs[0])
    L.new(linhas[1].outputs[0], lin_.inputs[1])
    veg = _no(nt, "ShaderNodeAttribute", 300, -500, attribute_type="INSTANCER", attribute_name="vegetal")
    nveg = _no(nt, "ShaderNodeMath", 500, -500, operation="SUBTRACT")
    nveg.inputs[0].default_value = 1.0
    L.new(veg.outputs["Fac"], nveg.inputs[1])
    lg = _no(nt, "ShaderNodeMath", 500, -650, operation="GREATER_THAN")
    L.new(cd.outputs["View Distance"], lg.inputs[0])
    lg.inputs[1].default_value = longe
    pode = _no(nt, "ShaderNodeMath", 700, -550, operation="MAXIMUM")
    L.new(nveg.outputs[0], pode.inputs[0])
    L.new(lg.outputs[0], pode.inputs[1])
    fim = _no(nt, "ShaderNodeMath", 900, 0, operation="MULTIPLY")
    L.new(lin_.outputs[0], fim.inputs[0])
    L.new(pode.outputs[0], fim.inputs[1])
    L.new(fim.outputs[0], em.inputs["Color"])
    return m


def renderizar_planos(ponto="mirante", largura=4096, amostras=16, pasta=None, linhas=True):
    pasta = pasta or SAIDA
    s = bpy.data.scenes[CENA]
    cam = bpy.data.objects["PN_Camera"]
    cam.location = olho(ponto)
    s.camera = cam
    r, c, vl = s.render, s.cycles, s.view_layers[0]
    ar_ob = bpy.data.objects.get("PN_Ar")
    if ar_ob:
        ar_ob.hide_render = True
    bg = next(n for n in s.world.node_tree.nodes if n.type == "BACKGROUND")
    f0, exp0, dith0 = bg.inputs["Strength"].default_value, s.view_settings.exposure, r.dither_intensity
    bg.inputs["Strength"].default_value = 0.0
    s.view_settings.view_transform = "Raw"
    s.view_settings.exposure = 0.0
    r.dither_intensity = 0.0
    c.samples, c.use_denoising, c.filter_width = amostras, False, 1.5
    r.resolution_x, r.resolution_y, r.resolution_percentage = largura, largura // 2, 100
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGB"
    r.image_settings.color_depth = "8"
    vl.material_override = material_planos(*PLANOS_DIST[ponto])
    r.filepath = os.path.join(pasta, f"{ponto}-planos.png")
    try:
        bpy.ops.render.render(write_still=True, scene=CENA)
        if linhas:
            # fronteiras dos planos: canal R; o G e o B ficam vazios (PNG em tons de cinza)
            r.image_settings.color_mode = "BW"
            vl.material_override = material_linhas(*PLANOS_DIST[ponto])
            r.filepath = os.path.join(pasta, f"{ponto}-linhas.png")
            bpy.ops.render.render(write_still=True, scene=CENA)
            r.filepath = os.path.join(pasta, f"{ponto}-planos.png")
    finally:
        vl.material_override = None
        bg.inputs["Strength"].default_value = f0
        s.view_settings.view_transform = "AgX"
        s.view_settings.exposure = exp0
        r.dither_intensity = dith0
        c.use_denoising = True
        if ar_ob:
            ar_ob.hide_render = False
    return os.path.basename(r.filepath), round(os.path.getsize(r.filepath) / 1e6, 2)
