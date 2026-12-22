"""Texturas do globo de Chamado no mar (web/experiencias/globo/media/).

Uso: python -I lab3d/blender/scripts/globo_texturas.py <pasta _pacotes/globo>

terra-4096.webp: Blue Marble Next Generation, dezembro de 2004, com relevo do fundo do mar (NASA, domínio público).
nuvens-mar.webp: vermelho = nuvens de 21/03/2024, tiradas da imagem VIIRS/Suomi NPP (NASA GIBS); verde = onde é mar (para o
brilho do Sol). As nuvens somem perto dos polos, onde a imagem não separa nuvem de gelo, e sobre deserto claro.
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

P = sys.argv[1]
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "web", "experiencias", "globo", "media")
bm = Image.open(os.path.join(P, "bluemarble-200412-5400.jpg")).convert("RGB").resize((4096, 2048), Image.LANCZOS)
bm.save(os.path.join(S, "terra-4096.webp"), quality=84, method=6)
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
v = np.asarray(Image.open(os.path.join(P, "viirs-snpp-2024-03-21.jpg")).convert("RGB").resize((2048, 1024), Image.LANCZOS), float)
b = np.asarray(bm.resize((2048, 1024), Image.LANCZOS), float)
minimo, cor = v.min(2), v.max(2) - v.min(2)
nuvem = suave(95, 235, minimo) * (1 - suave(28, 60, cor))
lat = np.abs(np.linspace(90, -90, 1024))[:, None]
nuvem = nuvem * (1 - suave(52, 68, lat))
mar = suave(8, 26, b[..., 2] - b[..., 0]) * (1 - suave(150, 200, b.min(2)))
rgb = np.dstack([nuvem * 255, mar * 255, nuvem * 0]).astype("uint8")
Image.fromarray(rgb).save(os.path.join(S, "nuvens-mar.webp"), quality=82, method=6)
for f in ("terra-4096.webp", "nuvens-mar.webp"): print(f, os.path.getsize(os.path.join(S, f)) // 1024, "KB")
