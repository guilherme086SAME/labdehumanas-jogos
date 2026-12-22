"""Sons de Chamado no mar, cortados de gravações CC0. Uso: D:\\blender.exe -b --factory-startup --python lab3d/blender/scripts/globo_sons.py

mar.ogg (laço de 14 s) e aviao.ogg: BigSoundBank 0266 e 2478, Joseph Sardin (CC0). radio.ogg: Frequency Static, OpenGameArt (CC0).
"""
import os, runpy
import bpy
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
d = RAIZ
while not os.path.isdir(os.path.join(d, "_pacotes")): d = os.path.dirname(d)
P = os.path.join(d, "_pacotes", "globo"); S = os.path.join(RAIZ, "web", "experiencias", "globo", "media", "sons"); FPS = 25
def som(nome, origem, ini, dur, vol, entra, sai, laco=0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    c = bpy.context.scene; c.render.fps = FPS; c.frame_start, c.frame_end = 1, int(dur * FPS); se = c.sequence_editor_create()
    T = se.strips if hasattr(se, "strips") else se.sequences
    def tira(canal, de, a, b, chaves):   # toca a origem a partir de `de`, entre a e b segundos do resultado
        t = T.new_sound(str(canal), os.path.join(P, origem), canal, 1)
        t.frame_offset_start = int(de * FPS); t.frame_start = int(a * FPS) + 1 - int(de * FPS); t.frame_final_end = int(b * FPS) + 1
        for q, v in chaves: t.volume = v; t.keyframe_insert("volume", frame=int(q * FPS) + 1)
    if laco:
        tira(1, ini + laco, 0, dur, [(0, vol), (dur - laco, vol), (dur, 0)]); tira(2, ini, dur - laco, dur, [(dur - laco, 0), (dur, vol)])
    else: tira(1, ini, 0, dur, [(0, 0), (entra, vol), (dur - sai, vol), (dur, 0)])
    bpy.ops.sound.mixdown(filepath=os.path.join(S, nome), container="OGG", codec="VORBIS", accuracy=1024, bitrate=64, mixrate=44100, format="S16", split_channels=False)
    print("SOM", nome, os.path.getsize(os.path.join(S, nome)) // 1024, "KB")
som("mar.ogg", "0266.ogg", 5, 14, 1.0, 0, 0, laco=2)
som("aviao.ogg", "2478.ogg", 0, 9, 1.0, 0.8, 2.5)
som("radio.ogg", "static3.wav", 3, 1.6, 0.8, 0.08, 0.6)
