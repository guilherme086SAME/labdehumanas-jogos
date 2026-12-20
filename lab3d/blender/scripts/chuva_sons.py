"""Laços de chuva do Faça chover, cortados das gravações do BigSoundBank (CC0, Joseph Sardin).

Uso: D:\\blender.exe -b --factory-startup --python lab3d/blender/scripts/chuva_sons.py

Cada laço tem L segundos e emenda sem pulo: nos 2 s finais, o trecho continua e some enquanto o começo do
trecho entra; o último instante é igual ao primeiro. Sai em web/experiencias/chuva/media/sons/.
"""
import os
import bpy

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
d = RAIZ
while not os.path.isdir(os.path.join(d, "_pacotes")):
    d = os.path.dirname(d)
BSB = os.path.join(d, "_pacotes", "bigsoundbank")
SAIDA = os.path.join(RAIZ, "web", "experiencias", "chuva", "media", "sons")
FPS, L, X = 25, 18, 2   # quadros por segundo, laço, emenda


def laco(origem, inicio, nome, volume=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    cena = bpy.context.scene
    cena.render.fps = FPS
    cena.frame_start, cena.frame_end = 1, L * FPS
    se = cena.sequence_editor_create()
    caminho = os.path.join(BSB, origem)
    tiras = se.strips if hasattr(se, "strips") else se.sequences
    a = tiras.new_sound("a", caminho, 1, 1)
    a.frame_offset_start = int((inicio + X) * FPS)
    a.frame_start = 1 - int((inicio + X) * FPS)
    a.frame_final_end = L * FPS + 1
    b = tiras.new_sound("b", caminho, 2, 1)
    b.frame_offset_start = int(inicio * FPS)
    b.frame_start = (L - X) * FPS + 1 - int(inicio * FPS)
    b.frame_final_start = (L - X) * FPS + 1
    b.frame_final_end = L * FPS + 1
    for t, va, vb in ((L - X, volume, 0.0), (L, 0.0, volume)):
        a.volume = va; a.keyframe_insert("volume", frame=t * FPS + 1)
        b.volume = vb; b.keyframe_insert("volume", frame=t * FPS + 1)
    a.volume = volume; a.keyframe_insert("volume", frame=1)
    os.makedirs(SAIDA, exist_ok=True)
    bpy.ops.sound.mixdown(filepath=os.path.join(SAIDA, nome), container="OGG", codec="VORBIS",
                          accuracy=1024, bitrate=64, mixrate=44100, format="S16", split_channels=False)
    print("SOM", nome, os.path.getsize(os.path.join(SAIDA, nome)) // 1024, "KB")


laco("chuva-concreto-1289.ogg", 20, "chuva-fraca.ogg", 0.9)
laco("chuva-trovoada-0740.ogg", 40, "chuva-forte.ogg", 1.0)
