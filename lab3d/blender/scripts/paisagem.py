"""Elementos da paisagem (6.1): relevo, rio e zonas do vale fictício.

Vale do rio Claro, interior da Mata Atlântica (relevo inspirado na Serra da Mantiqueira, sul de Minas).
Blender: Norte = +Y, Leste = +X, alto = +Z, 1 unidade = 1 metro.

Uso no Blender:
    import runpy
    m = runpy.run_path(r"C:/Users/Guilherme/Documents/labdehumanas-jogos/lab3d/blender/scripts/paisagem.py")
    m["montar"]()

As funções de altura e de zona ficam aqui para que o posicionamento das instâncias (árvores, milho, casas)
use a mesma superfície do terreno.
"""
import math
import numpy as np

# ---------------------------------------------------------------- pontos de referência
MIRANTE = (-150.0, -330.0)      # deque do mirante, na borda norte do morro
PONTE_X = 90.0                  # a ponte cruza o rio neste x, de sul para norte
CACHOEIRA = (90.0, -190.0)      # degrau da ravina, voltado para o norte (escondido do mirante)
IGREJA = (180.0, 345.0)         # matriz no alto do largo, de frente para o sul
LARGO = (180.0, 285.0)

# ---------------------------------------------------------------- utilidades
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def gauss(x, y, cx, cy, sx, sy, p=2.0):
    r2 = ((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2
    return np.exp(-np.power(r2, p / 2.0))


_rng = np.random.default_rng(61)
_ONDAS = [(_rng.uniform(0, 2 * math.pi), _rng.uniform(0, 2 * math.pi), _rng.uniform(0, 2 * math.pi)) for _ in range(24)]


def ruido(x, y, escala, oitavas=5):
    """Ruído suave, determinístico (soma de ondas com direções e fases sorteadas), em torno de 0, amplitude ~1."""
    tot = 0.0
    amp = 1.0
    norm = 0.0
    for o in range(oitavas):
        k = (2.0 ** o) / escala
        for j in range(3):
            th, fa, fb = _ONDAS[(o * 3 + j) % len(_ONDAS)]
            u = x * math.cos(th) + y * math.sin(th)
            v = -x * math.sin(th) + y * math.cos(th)
            tot = tot + amp * np.sin(u * k + fa) * np.cos(v * k * 0.73 + fb)
        norm += amp * 3 * 0.5
        amp *= 0.5
    return tot / norm


def rio_y(x):
    """Linha central do rio (corre de oeste para leste)."""
    return 34.0 * np.sin(x / 260.0 + 0.3) + 12.0 * np.sin(x / 105.0 + 1.0)


RIO_MEIA = 13.0      # meia largura da lâmina d'água
NIVEL_RIO = 0.6


def altura(x, y):
    x = np.asarray(x, dtype=float)
    y = np.asarray(y, dtype=float)
    d = y - rio_y(x)
    ad = np.abs(d)

    # várzea, leito e margens
    chao = 2.2 + 0.006 * np.maximum(ad - 22, 0)
    z = -2.2 + (chao + 2.2) * ss(10.0, 24.0, ad)

    # ---- sul: morros, o morro do mirante e a crista que esconde a cachoeira
    sul = ss(40.0, 330.0, -d)
    morros_s = 62.0 * sul * (0.85 + 0.3 * ruido(x, y, 700.0, 3))
    morros_s += 52.0 * gauss(x, y, -170, -430, 230, 150)
    morros_s += 40.0 * gauss(x, y, 520, -640, 260, 220)
    morros_s += 55.0 * gauss(x, y, -760, -520, 300, 260)
    morros_s += 30.0 * gauss(x, y, 1050, -350, 300, 260)
    morros_s *= ss(30.0, 140.0, -d)
    z = z + morros_s + 9.0 * ruido(x, y, 160.0, 4) * sul

    # ---- norte: terraço da cidade, morros e a serra
    norte = ss(20.0, 80.0, d)
    z = z + 6.5 * norte
    z = z + 5.0 * gauss(x, y, IGREJA[0], IGREJA[1] - 5, 75, 65)        # o alto do largo da matriz
    m = ss(430.0, 980.0, d)
    crista = 1.0 - np.abs(ruido(x, y, 700.0, 4))          # cristas e vales encaixados
    z = z + 150.0 * m * (0.55 + 0.55 * crista)
    s = ss(1000.0, 2300.0, d)
    z = z + 520.0 * s * (0.55 + 0.6 * crista)
    # pães de açúcar de granito, encostados na serra
    z = z + 150.0 * gauss(x, y, -520, 1500, 280, 300, 2.6)
    z = z + 210.0 * gauss(x, y, 700, 1700, 300, 280, 2.6)
    z = z + 120.0 * gauss(x, y, 1450, 1300, 260, 280, 2.6)
    z = z + 100.0 * gauss(x, y, -1450, 1250, 280, 280, 2.6)
    # rugosidade que cresce com a altura (a várzea e a cidade ficam lisas)
    rug = ss(60.0, 420.0, d) + 0.3 * sul
    z = z + (14.0 * ruido(x, y, 220.0, 5) + 40.0 * ruido(x, y, 380.0, 4) * s) * rug

    # ---- ravina da cachoeira (afluente que desce do sul e entra no rio diante da ponte)
    cx = CACHOEIRA[0] + 4.0 * np.sin((y - CACHOEIRA[1]) / 45.0) * ss(CACHOEIRA[1], CACHOEIRA[1] - 60, y)
    dx = np.abs(x - cx)
    yr = rio_y(cx)
    abaixo = 0.8 + np.clip((yr - 20 - y), 0, None) * 0.02            # leito entre o rio e o pé da queda
    acima = 34.0 + np.clip((CACHOEIRA[1] - y), 0, None) * 0.11         # leito acima da queda
    degrau = ss(CACHOEIRA[1] + 3, CACHOEIRA[1] - 3, y)                # 0 abaixo, 1 acima
    fundo = abaixo + (acima - abaixo) * degrau
    paredes = fundo + 0.9 * np.maximum(dx - 7, 0) ** 1.1
    na_ravina = (y < yr - 18) & (y > -520)
    z = np.where(na_ravina, np.minimum(z, paredes), z)
    return z


# ---------------------------------------------------------------- zonas (máscaras 0..1)
def zona_cidade(x, y):
    return gauss(x, y, 175, 230, 230, 150, 4)


def zona_milho(x, y):
    d = y - rio_y(x)
    return ((x > -560) & (x < -120) & (d > 70) & (d < 330)).astype(float)


def zona_pasto(x, y):
    d = y - rio_y(x)
    a = (x > 170) & (x < 760) & (d < -30) & (d > -230)
    b = (x > -620) & (x < -260) & (d < -35) & (d > -190)
    return (a | b).astype(float)


def zona_campo(x, y):
    """Campo (capim nativo com arbustos) na encosta norte do morro do mirante."""
    return np.clip(1.4 * gauss(x, y, MIRANTE[0] + 20, MIRANTE[1] + 150, 190, 170, 3.0), 0, 1)


def zona_pinus(x, y):
    return ((x > -820) & (x < -420) & (y > 470) & (y < 760)).astype(float)


def zona_mata(x, y, z, incl):
    """Onde há mata nativa (dossel). Inclinação em graus."""
    d = y - rio_y(x)
    ad = np.abs(d)
    m = np.ones_like(z)
    m *= 1.0 - zona_cidade(x, y)
    m *= 1.0 - zona_milho(x, y)
    m *= 1.0 - zona_pasto(x, y)
    m *= 1.0 - zona_pinus(x, y)
    m *= (ad > 26).astype(float)                                  # o leito e a praia ficam abertos
    m *= ((d < -40) | (d > 380) | ((x < -620) | (x > 520))).astype(float)   # várzea do norte aberta
    m *= (incl < 47).astype(float)                                # rocha à mostra nas paredes
    m *= (z < 820).astype(float)                                  # campos de altitude no alto da serra
    # campo na encosta abaixo do mirante (a vista desce limpa até o rio) e a clareira do deque
    m *= 1.0 - zona_campo(x, y)
    m *= 1.0 - gauss(x, y, MIRANTE[0], MIRANTE[1] - 40, 70, 90)
    return np.clip(m, 0, 1)


# ---------------------------------------------------------------- malha do terreno
def eixo(a, b, nucleo, passo_n, passo_f):
    """Coordenadas de um eixo, densas no núcleo e esparsas fora."""
    n0, n1 = nucleo
    v = list(np.arange(a, n0, passo_f)) + list(np.arange(n0, n1, passo_n)) + list(np.arange(n1, b + 0.1, passo_f))
    return np.array(v)


def grade():
    xs = eixo(-2400, 2400, (-900, 900), 10.0, 40.0)
    ys = eixo(-1500, 3200, (-800, 800), 10.0, 40.0)
    X, Y = np.meshgrid(xs, ys)
    return xs, ys, X, Y


def inclinacao(X, Y, Z, xs, ys):
    gy, gx = np.gradient(Z, ys, xs)
    return np.degrees(np.arctan(np.hypot(gx, gy)))


# ---------------------------------------------------------------- cores do chão (vértice), em sRGB 0..1
COR = {
    "grama":   (0.34, 0.45, 0.20),
    "pasto":   (0.58, 0.60, 0.30),
    "solo_mata": (0.20, 0.26, 0.12),
    "terra":   (0.46, 0.33, 0.22),
    "rocha":   (0.47, 0.46, 0.43),
    "rocha_esc": (0.30, 0.30, 0.29),
    "areia":   (0.62, 0.55, 0.42),
    "leito":   (0.24, 0.22, 0.16),
    "campo_alt": (0.52, 0.53, 0.32),
    "cidade":  (0.50, 0.44, 0.36),
}


def cores_chao(X, Y, Z, incl):
    d = Y - rio_y(X)
    ad = np.abs(d)
    n1 = 0.5 + 0.5 * ruido(X, Y, 45.0, 3)
    n2 = 0.5 + 0.5 * ruido(X + 300, Y - 200, 130.0, 3)
    c = np.zeros(Z.shape + (3,))

    def mistura(mask, cor):
        mask = np.clip(mask, 0, 1)[..., None]
        nonlocal c
        c = c * (1 - mask) + np.array(cor) * mask

    c[:] = COR["grama"]
    mistura(0.35 * n2, (0.42, 0.50, 0.24))
    mata = zona_mata(X, Y, Z, incl)
    mistura(mata * 0.9, COR["solo_mata"])
    mistura(zona_pasto(X, Y) * (0.75 + 0.25 * n1), COR["pasto"])
    mistura(zona_campo(X, Y) * (0.6 + 0.4 * n2), (0.50, 0.53, 0.27))
    mistura(zona_milho(X, Y), (0.38, 0.30, 0.20))
    mistura(zona_cidade(X, Y) * 0.55, COR["cidade"])
    mistura(ss(860, 1000, Z) * (1 - mata), COR["campo_alt"])
    rocha = ss(40, 52, incl) * (0.45 + 0.55 * ss(0.25, 0.7, n2))
    mistura(rocha, COR["rocha"])
    mistura(rocha * ss(0.45, 0.8, n1), COR["rocha_esc"])
    mistura(ss(24, 14, ad), COR["areia"])
    mistura(ss(13, 9, ad), COR["leito"])
    # variação fina de tom
    c *= (0.88 + 0.24 * n1)[..., None]
    return np.clip(c, 0, 1)


def malha_terreno(nome="Terreno"):
    import bpy
    xs, ys, X, Y = grade()
    Z = altura(X, Y)
    incl = inclinacao(X, Y, Z, xs, ys)
    C = cores_chao(X, Y, Z, incl)
    ny, nx = Z.shape
    verts = np.dstack([X, Y, Z]).reshape(-1, 3)
    i = np.arange(ny - 1)[:, None] * nx + np.arange(nx - 1)[None, :]
    i = i.ravel()
    quads = np.stack([i, i + 1, i + nx + 1, i + nx], 1)
    me = bpy.data.meshes.new(nome)
    me.from_pydata(verts.tolist(), [], quads.tolist())
    me.update()
    cor = me.color_attributes.new("Col", 'BYTE_COLOR', 'POINT')
    lin = np.where(C <= 0.04045, C / 12.92, ((C + 0.055) / 1.055) ** 2.4).reshape(-1, 3)
    rgba = np.hstack([lin, np.ones((lin.shape[0], 1))]).ravel()
    cor.data.foreach_set("color", rgba.tolist())
    for p in me.polygons:
        p.use_smooth = True
    return me, (xs, ys, X, Y, Z, incl)


def reconstruir_terreno():
    """No Blender: troca a malha do objeto Terreno pela versão atual das funções (para iterar o relevo)."""
    import bpy
    ob = bpy.data.objects["Terreno"]
    velho = ob.data
    me, dados = malha_terreno("Terreno")
    me.materials.append(velho.materials[0])
    ob.data = me
    bpy.data.meshes.remove(velho)
    return dados
