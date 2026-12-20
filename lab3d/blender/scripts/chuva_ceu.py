"""Céu nublado do Faça chover: o HDRI kloofendal_overcast_puresky (Poly Haven, CC0) reduzido a 512 x 256.

Uso: D:\\blender.exe -b --factory-startup --python lab3d/blender/scripts/chuva_ceu.py
Serve só para iluminar a cena e dar reflexo à água (scene.environment no three.js).
"""
import os
import bpy

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
d = RAIZ
while not os.path.isdir(os.path.join(d, "_pacotes")):
    d = os.path.dirname(d)
img = bpy.data.images.load(os.path.join(d, "_pacotes", "polyhaven", "kloofendal_overcast_puresky",
                                        "kloofendal_overcast_puresky_4k.hdr"))
img.scale(512, 256)
saida = os.path.join(RAIZ, "web", "experiencias", "chuva", "media", "ceu-nublado.hdr")
img.filepath_raw = saida
img.file_format = "HDR"
img.save()
print("CEU", os.path.getsize(saida) // 1024, "KB")
