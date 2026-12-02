"""Constrói a cena "anatomia-da-terra" no Blender: as camadas da Terra em corte, com raios do PREM.

Rodar no Blender (pelo MCP):
    import runpy
    runpy.run_path(r"C:/Users/Guilherme/Documents/labdehumanas-jogos/lab3d/blender/scripts/anatomia_da_terra.py",
                   run_name="__main__")

Cria (ou recria) a cena "anatomia-da-terra" sem tocar nas outras cenas do arquivo aberto, salva só ela em
blender/cenas/anatomia-da-terra.blend e exporta web/modelos/anatomia-da-terra.glb.

Escala: 1 unidade = 1000 km. Eixos do Blender: polo Norte = +Z, longitude 0° = +X, 90° L = +Y.
No three.js o polo Norte fica em +Y e a longitude 90° L em −Z.

Fronteiras (profundidade em km), do PREM (Dziewonski e Anderson, 1981):
    Moho (média continental) 35 · zona de transição/manto inferior 660 · núcleo (Gutenberg) 2891 ·
    núcleo interno (Lehmann/Bullen) 5150 · centro 6371.
A crosta varia de ~7 km (oceano) a ~70 km (sob cordilheiras); o modelo usa 35 km, a média continental.
A versão "ampliada" engrossa a crosta 10 vezes (350 km) só para ela aparecer; o resto fica em escala.
"""
import math
import os
import runpy

import bmesh
import bpy

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
NOME = "anatomia-da-terra"
R_TERRA = 6371.0
KM = 1 / 1000.0  # unidades do Blender por km

# Cunha retirada: hemisfério norte, de 60° O a 30° L (Atlântico Norte), virada para quem olha o Brasil.
LON_A, LON_B = -60.0, 30.0

CAMADAS = [  # id, profundidade do topo e da base (km), cor de reserva (o three.js troca o material do corte)
    ("crosta", 0, 35, (0.42, 0.36, 0.30)),
    ("manto_superior", 35, 660, (0.85, 0.33, 0.10)),
    ("manto_inferior", 660, 2891, (0.62, 0.16, 0.06)),
    ("nucleo_externo", 2891, 5150, (0.98, 0.62, 0.12)),
    ("nucleo_interno", 5150, 6371, (1.00, 0.90, 0.55)),
]
AMPLIADA = {"crosta": (0, 350), "manto_superior": (350, 660)}


def ponto(r, lat, lon):
    la, lo = math.radians(lat), math.radians(lon)
    return (r * math.cos(la) * math.cos(lo), r * math.cos(la) * math.sin(lo), r * math.sin(la))


def dentro_cunha(lat0, lat1, lon0, lon1):
    return lat0 >= 0 and lon0 >= LON_A - 1e-9 and lon1 <= LON_B + 1e-9


def malha_camada(nome, r_ext, r_int, parte, nlon, nlat):
    """parte = 'corpo' (Terra sem a cunha) ou 'cunha'. Superfície esférica de r_ext + faces do corte."""
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    dlon, dlat = 360.0 / nlon, 180.0 / nlat

    # superfície esférica com UV equirretangular (u = (lon+180)/360, v = (lat+90)/180)
    for i in range(nlat):
        lat0, lat1 = -90 + i * dlat, -90 + (i + 1) * dlat
        for j in range(nlon):
            lon0, lon1 = -180 + j * dlon, -180 + (j + 1) * dlon
            na = dentro_cunha(lat0, lat1, lon0, lon1)
            if (parte == "corpo") == na:
                continue
            cantos = [(lat0, lon0), (lat0, lon1), (lat1, lon1), (lat1, lon0)]
            if lat0 <= -90 + 1e-9:
                cantos = [(lat0, (lon0 + lon1) / 2), (lat1, lon1), (lat1, lon0)]
            elif lat1 >= 90 - 1e-9:
                cantos = [(lat0, lon0), (lat0, lon1), (lat1, (lon0 + lon1) / 2)]
            vs = [bm.verts.new(ponto(r_ext, la, lo)) for la, lo in cantos]
            uvs = [((lo + 180) / 360, (la + 90) / 180) for la, lo in cantos]
            meio = ponto(1, (lat0 + lat1) / 2, (lon0 + lon1) / 2)
            f = bm.faces.new(vs)
            f.normal_update()
            if sum(a * b for a, b in zip(f.normal, meio)) < 0:
                f.normal_flip()
            for laco in f.loops:
                laco[uv].uv = uvs[vs.index(laco.vert)]
            f.material_index = 0
            f.smooth = True

    # faces do corte: plano do equador (setor entre LON_A e LON_B) e dois meridianos (lat 0 a 90)
    sinal = 1 if parte == "corpo" else -1
    passos_lon = round((LON_B - LON_A) / dlon)
    passos_lat = round(90 / dlat)

    def setor(pontos_ext, pontos_int, normal):
        for k in range(len(pontos_ext) - 1):
            if r_int <= 0:
                vs = [bm.verts.new((0, 0, 0)), bm.verts.new(pontos_ext[k]), bm.verts.new(pontos_ext[k + 1])]
            else:
                vs = [bm.verts.new(pontos_int[k]), bm.verts.new(pontos_ext[k]),
                      bm.verts.new(pontos_ext[k + 1]), bm.verts.new(pontos_int[k + 1])]
            f = bm.faces.new(vs)
            f.normal_update()
            if sum(a * b for a, b in zip(f.normal, normal)) < 0:
                f.normal_flip()
            f.material_index = 1
            f.smooth = False

    lons = [LON_A + k * dlon for k in range(passos_lon + 1)]
    setor([ponto(r_ext, 0, lo) for lo in lons], [ponto(r_int, 0, lo) for lo in lons], (0, 0, sinal))
    lats = [k * dlat for k in range(passos_lat + 1)]
    for lon, lado in ((LON_A, 1), (LON_B, -1)):
        lo = math.radians(lon)
        n = (-math.sin(lo) * lado * sinal, math.cos(lo) * lado * sinal, 0)
        setor([ponto(r_ext, la, lon) for la in lats], [ponto(r_int, la, lon) for la in lats], n)

    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    return me


def material_cor(nome, cor, rugosidade=0.8):
    mat = bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    mat.use_nodes = True
    b = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rugosidade
    return mat


def material_superficie():
    mat = bpy.data.materials.get("superficie_terra") or bpy.data.materials.new("superficie_terra")
    mat.use_nodes = True
    nos = mat.node_tree.nodes
    b = next(n for n in nos if n.type == "BSDF_PRINCIPLED")
    tex = next((n for n in nos if n.type == "TEX_IMAGE"), None) or nos.new("ShaderNodeTexImage")
    caminho = os.path.join(RAIZ, "web", "experiencias", NOME, "media", "terra-2048.webp")
    tex.image = bpy.data.images.load(caminho, check_existing=True)
    mat.node_tree.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.7
    return mat


def vazio(cena, nome, pai=None):
    ob = bpy.data.objects.new(nome, None)
    ob.parent = pai
    cena.collection.objects.link(ob)
    return ob


def construir():
    velha = bpy.data.scenes.get(NOME)
    if velha:
        for ob in list(velha.objects):
            dados = ob.data
            bpy.data.objects.remove(ob)
            if dados and dados.users == 0:
                bpy.data.meshes.remove(dados)
        bpy.data.scenes.remove(velha)
    cena = bpy.data.scenes.new(NOME)
    cena.unit_settings.system = "METRIC"

    terra = vazio(cena, "terra")
    terra["escala"] = "1 unidade = 1000 km"
    terra["fonte"] = "PREM, Dziewonski e Anderson (1981)"
    grupos = {
        ("corpo", "comum"): terra,
        ("corpo", "real"): vazio(cena, "escala_real", terra),
        ("corpo", "ampliada"): vazio(cena, "escala_ampliada", terra),
    }
    cunha = vazio(cena, "cunha", terra)
    grupos[("cunha", "comum")] = cunha
    grupos[("cunha", "real")] = vazio(cena, "cunha_real", cunha)
    grupos[("cunha", "ampliada")] = vazio(cena, "cunha_ampliada", cunha)

    sup = material_superficie()
    variantes = []
    for cid, topo, base, cor in CAMADAS:
        if cid in AMPLIADA:
            variantes.append((cid, topo, base, cor, "real"))
            variantes.append((cid, *AMPLIADA[cid], cor, "ampliada"))
        else:
            variantes.append((cid, topo, base, cor, "comum"))

    for cid, topo, base, cor, escala in variantes:
        r_ext, r_int = (R_TERRA - topo) * KM, (R_TERRA - base) * KM
        fina = cid == "crosta"
        nlon, nlat = (192, 96) if fina else (96, 48)
        m_sup = sup if cid == "crosta" else material_cor(cid, cor)
        m_corte = material_cor("corte_" + cid, cor, 0.9)
        for parte in ("corpo", "cunha"):
            nome = cid + ("_ampliada" if escala == "ampliada" else "") + ("_cunha" if parte == "cunha" else "")
            me = malha_camada(nome, r_ext, r_int, parte, nlon, nlat)
            me.materials.append(m_sup)
            me.materials.append(m_corte)
            ob = bpy.data.objects.new(nome, me)
            ob["camada"] = cid
            ob["prof_topo_km"] = topo
            ob["prof_base_km"] = base
            ob["raio_ext"] = r_ext
            ob["raio_int"] = r_int
            ob["escala"] = escala
            ob.parent = grupos[(parte, escala)]
            cena.collection.objects.link(ob)

    # câmera e luz só para olhar no Blender (não vão para o GLB)
    cam = bpy.data.objects.new("camera_previa", bpy.data.cameras.new("camera_previa"))
    cam.location = ponto(20, 25, -25)
    cena.collection.objects.link(cam)
    alvo = cam.location.normalized() * -1
    cam.rotation_euler = alvo.to_track_quat("-Z", "Z").to_euler()
    cena.camera = cam
    sol = bpy.data.objects.new("sol_previa", bpy.data.lights.new("sol_previa", "SUN"))
    sol.data.energy = 4
    sol.rotation_euler = cam.rotation_euler
    cena.collection.objects.link(sol)
    if cena.world is None:
        cena.world = bpy.data.worlds.get("World")
    return cena


if __name__ == "__main__":
    win = bpy.context.window
    cena = construir()
    win.scene = cena
    exp = runpy.run_path(os.path.join(RAIZ, "blender", "scripts", "exportar_glb.py"))
    exp["exportar"](NOME)
    os.makedirs(os.path.join(RAIZ, "blender", "cenas"), exist_ok=True)
    bpy.data.libraries.write(os.path.join(RAIZ, "blender", "cenas", NOME + ".blend"), {cena}, fake_user=True,
                             compress=True)
    print("cena salva e exportada:", NOME, "| objetos:", len(cena.objects))
