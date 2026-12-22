"""Texturas de O Sol no céu em WebP: Poly Haven e ambientCG (CC0) e as árvores de chuva_arvores.py.
Uso: python sol_texturas.py <_pacotes>. O tijolo da fachada perde a cor, para cada prédio receber a sua."""
import os, sys
from PIL import Image, ImageChops, ImageEnhance, ImageFilter
P = sys.argv[1]; R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..")); S = os.path.join(R, "..", "web", "experiencias", "sol", "media")
def grava(im, nome, t, q=80): im.resize((t, t) if isinstance(t, int) else t, Image.LANCZOS).save(os.path.join(S, nome), quality=q, method=6)
for pasta, nome in (("asphalt_02", "asfalto"), ("red_laterite_soil_stones", "solo"), ("rock_face_03", "rocha"), ("white_plaster_rough_01", "reboco")):
    f = next(a for a in os.listdir(os.path.join(P, "polyhaven", pasta)) if "_diff" in a)
    grava(Image.open(os.path.join(P, "polyhaven", pasta, f)).convert("RGB"), nome + ".webp", 512)
a = os.path.join(P, "ambientcg")
c = Image.open(f"{a}/Facade018A/Facade018A_1K-JPG_Color.jpg").convert("RGB"); r, g, b = c.split()
quente = ImageChops.subtract(r, b).point(lambda v: min(255, max(0, (v - 6) * 14)))      # parede de tijolo, sem os vidros
cinza = c.convert("L").point(lambda v: min(255, int(196 + (v - 125) * .5)))
c.paste(Image.merge("RGB", (cinza,) * 3), mask=quente); grava(c, "fachada.webp", 1024)
grava(Image.open(f"{a}/Facade018B/Facade018B_1K-JPG_Emission.jpg").convert("RGB"), "fachada-luz.webp", 1024)
for n in ("01", "02"):
    im = Image.open(os.path.join(R, "renders", f"arvore-island_tree_{n}.png")); k = 1536 / im.width
    im = im.convert("RGBA").resize((1536, round(im.height * k)), Image.LANCZOS); alfa = im.getchannel("A")
    # a cor das folhas continua para fora do recorte: sem isso a árvore vista de longe ganha contorno branco
    cheia = Image.new("RGB", im.size, (62, 78, 38))
    for r in (40, 12, 4, 0): cheia.paste(im.convert("RGB"), mask=alfa.filter(ImageFilter.GaussianBlur(r)).point(lambda v: 255 if v > 200 else 0) if r else alfa.point(lambda v: 255 if v > 90 else 0))
    im = ImageEnhance.Color(cheia).enhance(1.25); im.putalpha(alfa.filter(ImageFilter.MaxFilter(5)))
    im.save(os.path.join(S, f"arvore-{n}.webp"), quality=82, method=6, exact=True)
