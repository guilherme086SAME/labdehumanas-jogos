"""Exporta uma cena (ou coleção) do Blender para GLB no padrão do lab3d.

Uso dentro do Blender (pelo MCP ou pelo console Python):

    import runpy
    m = runpy.run_path(r"C:/Users/Guilherme/Documents/labdehumanas-jogos/lab3d/blender/scripts/exportar_glb.py")
    m["exportar"]("relevo-teste")                   # cena ativa inteira
    m["exportar"]("vulcao", colecao="Vulcao")       # só uma coleção

Convenções (ver lab3d/LEIA-ME.md):
- 1 unidade = 1 metro (ou a escala declarada no LEIA-ME da experiência).
- No Blender, Norte = +Y, Leste = +X, alto = +Z. O exportador converte para o glTF (alto = +Y),
  e o Norte chega ao three.js como -Z, a convenção do lab.
- Materiais só com Principled BSDF e texturas de imagem: é o que o glTF leva.
- Luzes e câmeras ficam no three.js, não no arquivo (exportar_luzes=False por padrão).
"""
import os
import bpy

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PASTA_MODELOS = os.path.join(RAIZ, "web", "modelos")


def exportar(nome, colecao=None, animacoes=True, exportar_luzes=False, pasta=PASTA_MODELOS, draco=False, **extra):
    """Grava <pasta>/<nome>.glb e devolve o caminho e o tamanho em KB.

    draco=True comprime a geometria (o three.js precisa do DRACOLoader com vendor/.../libs/draco/gltf/).
    """
    os.makedirs(pasta, exist_ok=True)
    caminho = os.path.join(pasta, nome + ".glb")
    opcoes = dict(
        filepath=caminho,
        export_format="GLB",
        export_yup=True,
        export_apply=True,          # aplica modificadores
        export_cameras=False,
        export_lights=exportar_luzes,
        export_animations=animacoes,
        export_extras=True,         # propriedades personalizadas viram userData no three.js
        use_active_scene=True,
    )
    opcoes.update(extra)               # outras opções do exportador glTF (ex.: export_image_format="WEBP")
    if draco:
        opcoes.update(export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
                      export_draco_position_quantization=16, export_draco_normal_quantization=8,
                      export_draco_texcoord_quantization=12, export_draco_color_quantization=8)
    if colecao:
        camada = _achar_camada(bpy.context.view_layer.layer_collection, colecao)
        if camada is None:
            raise ValueError("Coleção não encontrada: " + colecao)
        bpy.context.view_layer.active_layer_collection = camada
        opcoes["use_active_collection"] = True
    bpy.ops.export_scene.gltf(**opcoes)
    kb = os.path.getsize(caminho) / 1024
    print(f"GLB gravado: {caminho} ({kb:.1f} KB)")
    return caminho, kb


def _achar_camada(camada, nome):
    if camada.collection.name == nome:
        return camada
    for filha in camada.children:
        achada = _achar_camada(filha, nome)
        if achada:
            return achada
    return None
