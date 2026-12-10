"""Elementos da paisagem (6.1): objetos feitos à mão no Blender (por script) e posições das instâncias.

Tudo aqui é modelagem em coordenadas do Blender (Norte = +Y, Leste = +X, alto = +Z, metros).
Cada objeto "tocável" recebe as propriedades `elemento` (id), `tipo` (natural | cultural) que chegam ao three.js
como userData.
"""
import math
import json
import os
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))


def _p():
    import runpy
    return runpy.run_path(os.path.join(AQUI, "paisagem.py"))


P = _p()
H = P["altura"]
ss = P["ss"]
ruido = P["ruido"]
rio_y = P["rio_y"]
RNG = np.random.default_rng(2026)


def srgb(c):
    c = np.asarray(c, float)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


# ---------------------------------------------------------------- construtor de malha com cor por vértice
class Malha:
    def __init__(self):
        self.v, self.f, self.c = [], [], []

    def face(self, pts, cor):
        i0 = len(self.v)
        for p in pts:
            self.v.append(tuple(float(a) for a in p))
            self.c.append(cor)
        self.f.append(tuple(range(i0, i0 + len(pts))))

    def caixa(self, cx, cy, z0, sx, sy, sz, cor, rot=0.0, topo=True, base=False, cor_topo=None):
        """Caixa com faces separadas (arestas vivas, sombreamento plano)."""
        hx, hy = sx / 2, sy / 2
        cs, sn = math.cos(rot), math.sin(rot)

        def P_(x, y, z):
            return (cx + x * cs - y * sn, cy + x * sn + y * cs, z)
        a = [P_(-hx, -hy, z0), P_(hx, -hy, z0), P_(hx, hy, z0), P_(-hx, hy, z0)]
        b = [(p[0], p[1], z0 + sz) for p in a]
        for i in range(4):
            j = (i + 1) % 4
            self.face([a[i], a[j], b[j], b[i]], cor)
        if topo:
            self.face(b, cor_topo or cor)
        if base:
            self.face(a[::-1], cor)

    def prisma(self, pts_base, z0, z1, cor, topo=True):
        n = len(pts_base)
        for i in range(n):
            j = (i + 1) % n
            (x0, y0), (x1, y1) = pts_base[i], pts_base[j]
            self.face([(x0, y0, z0), (x1, y1, z0), (x1, y1, z1), (x0, y0, z1)], cor)
        if topo:
            self.face([(x, y, z1) for x, y in pts_base], cor)

    def juntar(self, outra):
        i0 = len(self.v)
        self.v += outra.v
        self.c += outra.c
        self.f += [tuple(i + i0 for i in f) for f in outra.f]

    def objeto(self, nome, colecao=None, props=None, material="Vertice", suave=False):
        import bpy
        me = bpy.data.meshes.new(nome)
        me.from_pydata(self.v, [], self.f)
        me.update()
        at = me.color_attributes.new("Col", 'BYTE_COLOR', 'POINT')
        lin = srgb(np.array(self.c))
        rgba = np.hstack([lin, np.ones((len(lin), 1))]).ravel()
        at.data.foreach_set("color", rgba.tolist())
        for p in me.polygons:
            p.use_smooth = suave
        me.materials.append(material_vertice(material))
        ob = bpy.data.objects.new(nome, me)
        (colecao or bpy.context.scene.collection).objects.link(ob)
        for k, v in (props or {}).items():
            ob[k] = v
        return ob


def material_vertice(nome="Vertice", rugosidade=0.85):
    import bpy
    m = bpy.data.materials.get(nome)
    if m:
        return m
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    va = nt.nodes.new("ShaderNodeVertexColor")
    va.layer_name = "Col"
    nt.links.new(va.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rugosidade
    return m


# ---------------------------------------------------------------- ruas e estradas (polilinhas em planta)
def _suavizar(pts, n=6):
    pts = np.array(pts, float)
    out = [pts[0]]
    for i in range(1, len(pts) - 1):
        a, b, c = pts[i - 1], pts[i], pts[i + 1]
        p0 = b + (a - b) * 0.35
        p1 = b + (c - b) * 0.35
        for t in np.linspace(0, 1, n):
            out.append((1 - t) ** 2 * p0 + 2 * (1 - t) * t * b + t * t * p1)
    out.append(pts[-1])
    return np.array(out)


def _densificar(pts, passo=6.0):
    out = [pts[0]]
    for a, b in zip(pts[:-1], pts[1:]):
        L = np.linalg.norm(b - a)
        k = max(1, int(L / passo))
        for t in np.linspace(0, 1, k + 1)[1:]:
            out.append(a + (b - a) * t)
    return np.array(out)


PX = P["PONTE_X"]
Y_PONTE_N = float(rio_y(PX)) + 26.0
Y_PONTE_S = float(rio_y(PX)) - 26.0
LARGO = P["LARGO"]
IGREJA = P["IGREJA"]


def _estrada_rio(xs, desloc):
    return [(x, float(rio_y(x)) + desloc + 6 * math.sin(x / 300.0)) for x in xs]


VIAS = {
    # id: (pontos, largura, tipo)
    "estrada": (_estrada_rio(np.arange(-2300, 2350, 60.0), 58.0), 8.0, "asfalto"),
    "rua_ponte": ([(PX, Y_PONTE_N), (PX, 140), (118, 215), (150, 262)], 7.0, "calcamento"),
    "rua_1": ([(-60, 160), (60, 158), (200, 162), (380, 150)], 6.5, "calcamento"),
    "rua_2": ([(40, 240), (130, 256), (290, 252), (360, 236)], 6.5, "calcamento"),
    "rua_3": ([(262, 112), (266, 190), (262, 300), (256, 380)], 6.0, "calcamento"),
    "rua_4": ([(30, 115), (34, 240), (40, 320)], 6.0, "calcamento"),
    "estrada_sul": ([(PX, Y_PONTE_S), (PX - 18, Y_PONTE_S - 16), (-60, -30), (-320, -55), (-700, -40), (-1100, -70)], 5.5, "terra"),
    "estrada_fazenda": ([(PX + 8, Y_PONTE_S - 4), (200, -20), (360, -45), (470, -95)], 4.5, "terra"),
    "trilha_mirante": ([(-200, -42), (-215, -110), (-170, -170), (-230, -250), (-175, -300), (-150, -322)], 2.2, "trilha"),
}
COR_VIA = {"asfalto": (0.31, 0.31, 0.32), "calcamento": (0.47, 0.44, 0.40), "terra": (0.55, 0.40, 0.28), "trilha": (0.52, 0.45, 0.30)}


def linha_via(nome):
    pts, larg, tipo = VIAS[nome]
    pts = np.array(pts, float)
    if len(pts) > 2:
        pts = _suavizar(pts)
    return _densificar(pts, 5.0), larg, tipo


def malha_vias():
    m = Malha()
    for nome in VIAS:
        pts, larg, tipo = linha_via(nome)
        cor = COR_VIA[tipo]
        t = np.gradient(pts, axis=0)
        t /= np.linalg.norm(t, axis=1, keepdims=True)
        nrm = np.stack([-t[:, 1], t[:, 0]], 1)
        L = pts + nrm * larg / 2
        R = pts - nrm * larg / 2
        zL = H(L[:, 0], L[:, 1]) + 0.18
        zR = H(R[:, 0], R[:, 1]) + 0.18
        zc = H(pts[:, 0], pts[:, 1]) + 0.18
        zL = np.maximum(zL, zc - 0.05)
        zR = np.maximum(zR, zc - 0.05)
        for i in range(len(pts) - 1):
            # trecho sobre o rio: a ponte cobre
            if abs(pts[i, 0] - PX) < 6 and Y_PONTE_S < pts[i, 1] < Y_PONTE_N:
                continue
            k = 0.94 + 0.12 * ((i * 7919) % 11) / 11.0
            c = tuple(min(1, a * k) for a in cor)
            m.face([(R[i, 0], R[i, 1], zR[i]), (R[i + 1, 0], R[i + 1, 1], zR[i + 1]),
                    (L[i + 1, 0], L[i + 1, 1], zL[i + 1]), (L[i, 0], L[i, 1], zL[i])], c)
            if tipo == "asfalto":   # faixa central tracejada
                if i % 4 < 2:
                    a0, a1 = pts[i], pts[i + 1]
                    n0 = nrm[i] * 0.08
                    z0, z1 = zc[i] + 0.02, zc[i + 1] + 0.02
                    m.face([(a0[0] - n0[0], a0[1] - n0[1], z0), (a1[0] - n0[0], a1[1] - n0[1], z1),
                            (a1[0] + n0[0], a1[1] + n0[1], z1), (a0[0] + n0[0], a0[1] + n0[1], z0)], (0.85, 0.75, 0.35))
    return m


def dist_vias(x, y):
    """Distância (m) de cada ponto até a borda da via mais próxima (negativa dentro da via)."""
    x = np.atleast_1d(np.asarray(x, float))
    y = np.atleast_1d(np.asarray(y, float))
    d = np.full(x.shape, 1e9)
    for nome in VIAS:
        pts, larg, _ = linha_via(nome)
        for a, b in zip(pts[:-1], pts[1:]):
            ab = b - a
            L2 = ab @ ab
            t = np.clip(((x - a[0]) * ab[0] + (y - a[1]) * ab[1]) / L2, 0, 1)
            dd = np.hypot(x - (a[0] + t * ab[0]), y - (a[1] + t * ab[1])) - larg / 2
            d = np.minimum(d, dd)
    return d


# ---------------------------------------------------------------- casario
PAREDES = [(0.93, 0.91, 0.86), (0.95, 0.90, 0.74), (0.93, 0.83, 0.68), (0.80, 0.86, 0.90), (0.94, 0.80, 0.78),
           (0.96, 0.95, 0.93), (0.86, 0.90, 0.78), (0.97, 0.86, 0.60)]
TELHAS = [(0.62, 0.30, 0.20), (0.55, 0.27, 0.19), (0.68, 0.36, 0.24), (0.48, 0.25, 0.19)]
JANELA = (0.16, 0.14, 0.13)
MOLDURA = [(0.20, 0.33, 0.55), (0.25, 0.45, 0.32), (0.55, 0.22, 0.18), (0.95, 0.95, 0.93)]


def casa(m, cx, cy, rot, larg, prof, andares, rng):
    """Casa térrea ou sobrado no estilo do interior: paredes caiadas, telhado de quatro águas de telha cerâmica."""
    z0 = float(H(cx, cy)) - 0.8
    alt = 3.4 * andares + 0.8
    parede = PAREDES[rng.integers(len(PAREDES))]
    telha = TELHAS[rng.integers(len(TELHAS))]
    mold = MOLDURA[rng.integers(len(MOLDURA))]
    m.caixa(cx, cy, z0, larg, prof, alt + 0.8, parede, rot, topo=False)
    # barrado e beiral
    cs, sn = math.cos(rot), math.sin(rot)

    def W(x, y, z):
        return (cx + x * cs - y * sn, cy + x * sn + y * cs, z)
    zt = z0 + alt + 0.8
    hx, hy = larg / 2 + 0.45, prof / 2 + 0.45
    cume = min(larg, prof) * 0.32
    zc = zt + cume
    if larg >= prof:
        r = (larg - prof) / 2
        m.face([W(-hx, -hy, zt), W(hx, -hy, zt), W(r, 0, zc), W(-r, 0, zc)], telha)
        m.face([W(hx, hy, zt), W(-hx, hy, zt), W(-r, 0, zc), W(r, 0, zc)], tuple(a * 0.86 for a in telha))
        m.face([W(hx, -hy, zt), W(hx, hy, zt), W(r, 0, zc)], tuple(a * 0.93 for a in telha))
        m.face([W(-hx, hy, zt), W(-hx, -hy, zt), W(-r, 0, zc)], tuple(a * 0.93 for a in telha))
    else:
        r = (prof - larg) / 2
        m.face([W(-hx, -hy, zt), W(hx, -hy, zt), W(0, -r, zc)], telha)
        m.face([W(hx, hy, zt), W(-hx, hy, zt), W(0, r, zc)], tuple(a * 0.86 for a in telha))
        m.face([W(hx, -hy, zt), W(hx, hy, zt), W(0, r, zc), W(0, -r, zc)], tuple(a * 0.93 for a in telha))
        m.face([W(-hx, hy, zt), W(-hx, -hy, zt), W(0, -r, zc), W(0, r, zc)], tuple(a * 0.93 for a in telha))
    # fundo do beiral
    m.face([W(-hx, hy, zt - 0.02), W(hx, hy, zt - 0.02), W(hx, -hy, zt - 0.02), W(-hx, -hy, zt - 0.02)], (0.35, 0.28, 0.22))
    # janelas e porta na fachada (lado -y local) e janelas nas laterais
    e = 0.05
    nj = max(2, int(larg / 2.6))
    for a in range(andares):
        zb = z0 + 0.8 + 1.0 + a * 3.4
        for k in range(nj):
            x = -larg / 2 + (k + 0.5) * larg / nj
            porta = (a == 0 and k == nj // 2)
            w, hgt, zz = (1.1, 2.3, z0 + 0.8) if porta else (1.0, 1.4, zb)
            m.face([W(x - w / 2 - 0.15, -prof / 2 - e, zz - 0.12), W(x + w / 2 + 0.15, -prof / 2 - e, zz - 0.12),
                    W(x + w / 2 + 0.15, -prof / 2 - e, zz + hgt + 0.15), W(x - w / 2 - 0.15, -prof / 2 - e, zz + hgt + 0.15)], mold)
            m.face([W(x - w / 2, -prof / 2 - 2 * e, zz), W(x + w / 2, -prof / 2 - 2 * e, zz),
                    W(x + w / 2, -prof / 2 - 2 * e, zz + hgt), W(x - w / 2, -prof / 2 - 2 * e, zz + hgt)], JANELA)
        for lado in (-1, 1):
            for k in range(max(1, int(prof / 4.5))):
                y = -prof / 2 + (k + 0.5) * prof / max(1, int(prof / 4.5))
                xx = lado * (larg / 2 + e)
                m.face([W(xx, y - 0.5 * lado, zb), W(xx, y + 0.5 * lado, zb), W(xx, y + 0.5 * lado, zb + 1.4), W(xx, y - 0.5 * lado, zb + 1.4)], JANELA)
    return z0 + alt


def lotes_cidade(rng):
    """Casas enfileiradas ao longo das ruas da cidade, de frente para a rua."""
    lotes = []
    for nome in ["rua_ponte", "rua_1", "rua_2", "rua_3", "rua_4"]:
        pts, larg, _ = linha_via(nome)
        seg = np.diff(pts, axis=0)
        comp = np.concatenate([[0], np.cumsum(np.linalg.norm(seg, axis=1))])
        s = 6.0
        while s < comp[-1] - 6:
            i = np.searchsorted(comp, s) - 1
            i = max(0, min(i, len(seg) - 1))
            t = seg[i] / np.linalg.norm(seg[i])
            p = pts[i] + t * (s - comp[i])
            for lado in (-1, 1):
                n = np.array([-t[1], t[0]]) * lado
                w = rng.uniform(7.5, 11.0)
                pr = rng.uniform(9.0, 13.0)
                c = p + n * (larg / 2 + 1.2 + pr / 2)
                rot = math.atan2(-n[0], n[1])          # fachada (−y local) voltada para a rua
                lotes.append((c[0], c[1], rot, w, pr))
            s += rng.uniform(10.5, 13.5)
    # filtros: longe do largo, da igreja, de outras ruas e de outros lotes; sem cair no rio
    ok = []
    for (x, y, rot, w, pr) in lotes:
        if np.hypot(x - LARGO[0], y - LARGO[1]) < 42 or np.hypot(x - IGREJA[0], y - IGREJA[1]) < 30:
            continue
        if y - float(rio_y(x)) < 48:
            continue
        cs, sn = math.cos(rot), math.sin(rot)
        cantos = [(x + u * cs - v * sn, y + u * sn + v * cs) for u in (-w / 2 - 0.5, 0, w / 2 + 0.5) for v in (-pr / 2 - 0.5, 0, pr / 2 + 0.5)]
        if np.min(dist_vias([c[0] for c in cantos], [c[1] for c in cantos])) < 0.2:
            continue
        if any(np.hypot(x - a, y - b) < (max(w, pr) + max(c, d)) * 0.55 for (a, b, _, c, d) in ok):
            continue
        ok.append((x, y, rot, w, pr))
    return ok


def malha_casas():
    rng = np.random.default_rng(7)
    m = Malha()
    lotes = lotes_cidade(rng)
    for (x, y, rot, w, pr) in lotes:
        perto_largo = np.hypot(x - LARGO[0], y - LARGO[1]) < 80
        andares = 2 if (perto_largo and rng.random() < 0.6) else 1
        casa(m, x, y, rot, w, pr, andares, rng)
    # sede da fazenda e galpão no pasto do leste
    casa(m, 492, -112, 0.25, 13, 10, 1, rng)
    m.caixa(520, -138, float(H(520, -138)) - 0.5, 18, 10, 6.0, (0.70, 0.66, 0.60), 0.25)
    return m, lotes


# ---------------------------------------------------------------- igreja matriz (barroco mineiro simplificado)
def malha_igreja():
    m = Malha()
    cx, cy = IGREJA
    z0 = float(H(cx, cy)) - 1.0
    branco = (0.95, 0.94, 0.90)
    pedra = (0.72, 0.62, 0.45)       # cantaria (pedra-sabão/ itacolomito)
    azul = (0.22, 0.36, 0.58)
    telha = (0.58, 0.29, 0.20)
    L, D, Hn = 15.0, 30.0, 11.5
    # nave
    m.caixa(cx, cy + 3, z0, L, D, Hn, branco, topo=False)
    zc = z0 + Hn + 5.5
    hx, y0, y1 = L / 2 + 0.6, cy + 3 - D / 2, cy + 3 + D / 2 + 0.6
    m.face([(cx - hx, y0, z0 + Hn), (cx - hx, y1, z0 + Hn), (cx, y1, zc), (cx, y0, zc)], telha)
    m.face([(cx + hx, y1, z0 + Hn), (cx + hx, y0, z0 + Hn), (cx, y0, zc), (cx, y1, zc)], tuple(a * 0.86 for a in telha))
    m.face([(cx - L / 2, y1 - 0.6, z0 + Hn), (cx + L / 2, y1 - 0.6, z0 + Hn), (cx, y1 - 0.6, zc - 0.3)], branco)
    # capela-mor (mais baixa, atrás)
    m.caixa(cx, cy + 3 + D / 2 + 5, z0, 10, 10, 8.5, branco)
    # frontispício com frontão
    yf = cy + 3 - D / 2 - 0.4
    m.caixa(cx, yf, z0, L + 0.6, 1.2, Hn + 1.0, branco, topo=False)
    m.face([(cx - L / 2 - 0.3, yf - 0.61, z0 + Hn + 1.0), (cx + L / 2 + 0.3, yf - 0.61, z0 + Hn + 1.0), (cx + 2.2, yf - 0.61, z0 + Hn + 5.8), (cx - 2.2, yf - 0.61, z0 + Hn + 5.8)], branco)
    m.face([(cx - 2.2, yf - 0.61, z0 + Hn + 5.8), (cx + 2.2, yf - 0.61, z0 + Hn + 5.8), (cx, yf - 0.61, z0 + Hn + 7.4)], branco)
    # cunhais e cornija em cantaria
    for sx in (-1, 1):
        m.caixa(cx + sx * (L / 2 - 0.3), yf - 0.1, z0, 0.9, 1.5, Hn + 1.0, pedra)
    m.caixa(cx, yf - 0.1, z0 + Hn + 0.6, L + 1.0, 1.5, 0.5, pedra)
    # porta, janelas do coro e óculo
    m.face([(cx - 1.6, yf - 0.66, z0 + 0.2), (cx + 1.6, yf - 0.66, z0 + 0.2), (cx + 1.6, yf - 0.66, z0 + 5.2), (cx - 1.6, yf - 0.66, z0 + 5.2)], (0.30, 0.18, 0.12))
    m.face([(cx - 2.0, yf - 0.64, z0), (cx + 2.0, yf - 0.64, z0), (cx + 2.0, yf - 0.64, z0 + 5.8), (cx - 2.0, yf - 0.64, z0 + 5.8)], pedra)
    for sx in (-1, 1):
        x = cx + sx * 3.6
        m.face([(x - 0.7, yf - 0.66, z0 + 7.0), (x + 0.7, yf - 0.66, z0 + 7.0), (x + 0.7, yf - 0.66, z0 + 9.4), (x - 0.7, yf - 0.66, z0 + 9.4)], azul)
    ang = np.linspace(0, 2 * np.pi, 13)[:-1]
    m.face([(cx + 0.8 * math.cos(a), yf - 0.66, z0 + Hn + 3.2 + 0.8 * math.sin(a)) for a in ang], (0.25, 0.22, 0.2))
    # duas torres com coruchéus
    for sx in (-1, 1):
        tx = cx + sx * (L / 2 + 2.2)
        m.caixa(tx, yf + 1.6, z0, 4.6, 4.6, Hn + 8.5, branco, topo=False)
        m.caixa(tx, yf + 1.6, z0 + Hn + 1.0, 4.9, 4.9, 0.4, pedra)
        m.caixa(tx, yf + 1.6, z0 + Hn + 8.1, 5.0, 5.0, 0.5, pedra)
        for (dx, dy) in ((0, -2.31), (0, 2.31), (-2.31, 0), (2.31, 0)):
            ex = 0.02 if dy == 0 else 0
            if dy != 0:
                m.face([(tx - 0.8, yf + 1.6 + dy * 1.01, z0 + Hn + 3.0), (tx + 0.8, yf + 1.6 + dy * 1.01, z0 + Hn + 3.0), (tx + 0.8, yf + 1.6 + dy * 1.01, z0 + Hn + 6.8), (tx - 0.8, yf + 1.6 + dy * 1.01, z0 + Hn + 6.8)], (0.18, 0.15, 0.13))
            else:
                m.face([(tx + dx * 1.01, yf + 1.6 - 0.8, z0 + Hn + 3.0), (tx + dx * 1.01, yf + 1.6 + 0.8, z0 + Hn + 3.0), (tx + dx * 1.01, yf + 1.6 + 0.8, z0 + Hn + 6.8), (tx + dx * 1.01, yf + 1.6 - 0.8, z0 + Hn + 6.8)], (0.18, 0.15, 0.13))
        # coruchéu em pirâmide bulbosa (8 lados)
        zb = z0 + Hn + 8.6
        perfil = [(2.4, 0), (2.0, 1.6), (1.1, 3.0), (0.35, 4.2), (0.12, 5.6)]
        n = 8
        for k in range(len(perfil) - 1):
            (r0, h0), (r1, h1) = perfil[k], perfil[k + 1]
            for i in range(n):
                a0, a1 = 2 * np.pi * i / n + np.pi / 8, 2 * np.pi * (i + 1) / n + np.pi / 8
                c = azul if k < 3 else pedra
                m.face([(tx + r0 * math.cos(a0), yf + 1.6 + r0 * math.sin(a0), zb + h0), (tx + r0 * math.cos(a1), yf + 1.6 + r0 * math.sin(a1), zb + h0),
                        (tx + r1 * math.cos(a1), yf + 1.6 + r1 * math.sin(a1), zb + h1), (tx + r1 * math.cos(a0), yf + 1.6 + r1 * math.sin(a0), zb + h1)], c)
        # cruz
        m.caixa(tx, yf + 1.6, zb + 5.6, 0.18, 0.18, 1.6, (0.15, 0.15, 0.15))
        m.caixa(tx, yf + 1.6, zb + 6.6, 0.9, 0.18, 0.16, (0.15, 0.15, 0.15))
    # adro (largo) em pedra
    m.caixa(cx, cy - 26, z0 - 0.4, 34, 22, 1.15, (0.66, 0.62, 0.56))
    return m


# ---------------------------------------------------------------- ponte de concreto
def malha_ponte():
    m = Malha()
    y0, y1 = Y_PONTE_S - 4, Y_PONTE_N + 4
    zt = 7.0
    conc = (0.68, 0.67, 0.64)
    # tabuleiro com rampa nas cabeceiras
    m.caixa(PX, (y0 + y1) / 2, zt - 1.2, 9.0, y1 - y0, 1.2, conc, topo=False, base=True)
    m.face([(PX - 4.3, y0, zt + 0.01), (PX + 4.3, y0, zt + 0.01), (PX + 4.3, y1, zt + 0.01), (PX - 4.3, y1, zt + 0.01)], (0.33, 0.33, 0.34))
    for yy in np.arange(y0, y1, 4.0):          # faixa central
        m.face([(PX - 0.07, yy, zt + 0.02), (PX + 0.07, yy, zt + 0.02), (PX + 0.07, yy + 2, zt + 0.02), (PX - 0.07, yy + 2, zt + 0.02)], (0.85, 0.75, 0.35))
    for sx in (-1, 1):
        m.caixa(PX + sx * 4.35, (y0 + y1) / 2, zt, 0.35, y1 - y0, 0.25, (0.80, 0.79, 0.76))   # meio-fio
        for yy in np.arange(y0 + 0.5, y1, 2.0):
            m.caixa(PX + sx * 4.35, yy, zt + 0.25, 0.14, 0.14, 0.85, (0.80, 0.79, 0.76))     # montantes
        m.caixa(PX + sx * 4.35, (y0 + y1) / 2, zt + 1.02, 0.18, y1 - y0, 0.12, (0.80, 0.79, 0.76))  # corrimão
        m.caixa(PX + sx * 4.35, (y0 + y1) / 2, zt + 0.6, 0.06, y1 - y0, 0.06, (0.62, 0.62, 0.60))
    for yy in np.linspace(Y_PONTE_S + 9, Y_PONTE_N - 9, 3):
        m.caixa(PX, yy, -3.0, 6.5, 1.6, zt - 1.2 + 3.0, (0.58, 0.57, 0.54))                  # pilares
    # cabeceiras em aterro
    for (ya, yb) in ((y0 - 22, y0), (y1, y1 + 22)):
        za = float(H(PX, ya if ya < y0 else yb)) + 0.18
        if ya < y0:
            m.face([(PX - 4.5, ya, za), (PX + 4.5, ya, za), (PX + 4.5, yb, zt), (PX - 4.5, yb, zt)], (0.25, 0.25, 0.26))
            for sx in (-1, 1):
                m.face([(PX + sx * 4.5, ya, za - 4), (PX + sx * 4.5, yb, zt - 6), (PX + sx * 4.5, yb, zt), (PX + sx * 4.5, ya, za)], (0.48, 0.42, 0.34))
        else:
            m.face([(PX - 4.5, ya, zt), (PX + 4.5, ya, zt), (PX + 4.5, yb, za), (PX - 4.5, yb, za)], (0.25, 0.25, 0.26))
            for sx in (-1, 1):
                m.face([(PX + sx * 4.5, ya, zt - 6), (PX + sx * 4.5, yb, za - 4), (PX + sx * 4.5, yb, za), (PX + sx * 4.5, ya, zt)], (0.48, 0.42, 0.34))
    return m


# ---------------------------------------------------------------- mirante (deque de madeira com guarda-corpo)
def malha_mirante():
    m = Malha()
    mx, my = P["MIRANTE"]
    z = float(H(mx, my))
    mad = (0.60, 0.45, 0.31)
    mad2 = (0.52, 0.38, 0.25)
    m.caixa(mx, my + 1.5, z - 0.6, 7.0, 5.0, 0.84, (0.40, 0.30, 0.21))
    for i in range(16):                       # tábuas com fresta
        k = 0.92 + 0.16 * ((i * 37) % 7) / 7
        m.caixa(mx - 3.5 + (i + 0.5) * 7.0 / 16, my + 1.5, z + 0.24, 7.0 / 16 - 0.035, 5.0, 0.06, tuple(a * k for a in (0.66, 0.50, 0.34)))
    for i in range(-3, 4):
        m.caixa(mx + i * 1.15, my + 4.0, z + 0.3, 0.14, 0.14, 1.1, mad2)
    m.caixa(mx, my + 4.0, z + 1.32, 7.2, 0.18, 0.12, mad2)
    m.caixa(mx, my + 4.0, z + 0.8, 7.0, 0.08, 0.08, mad2)
    for sx in (-1, 1):
        for j in range(3):
            m.caixa(mx + sx * 3.5, my + 4.0 - j * 1.6, z + 0.3, 0.14, 0.14, 1.1, mad2)
        m.caixa(mx + sx * 3.5, my + 2.4, z + 1.32, 0.18, 3.4, 0.12, mad2)
    # banco
    m.caixa(mx - 1.6, my + 0.3, z + 0.3, 2.2, 0.45, 0.45, mad2)
    return m


# ---------------------------------------------------------------- milharal (fileiras em relevo)
def malha_milho():
    m = Malha()
    rng = np.random.default_rng(3)
    blocos = [(-540, -330, 90, 300, 0.02), (-320, -140, 80, 260, -0.05)]
    for (xa, xb, da, db, rot) in blocos:
        for x in np.arange(xa, xb, 2.4):
            ys = np.arange(da, db, 9.0)
            for j in range(len(ys) - 1):
                y0 = float(rio_y(x)) + ys[j]
                y1 = float(rio_y(x)) + ys[j + 1]
                z0, z1 = float(H(x, y0)), float(H(x, y1))
                h0 = 2.0 + 0.4 * math.sin(x * 0.7 + j)
                v = 0.9 + 0.2 * rng.random()
                verde = (0.36 * v, 0.47 * v, 0.17 * v)
                topo = (0.62 * v, 0.58 * v, 0.30 * v)
                m.face([(x - 0.6, y0, z0), (x - 0.6, y1, z1), (x, y1, z1 + h0), (x, y0, z0 + h0)], verde)
                m.face([(x + 0.6, y1, z1), (x + 0.6, y0, z0), (x, y0, z0 + h0), (x, y1, z1 + h0)], tuple(a * 0.8 for a in verde))
                m.face([(x - 0.15, y0, z0 + h0), (x - 0.15, y1, z1 + h0), (x + 0.15, y1, z1 + h0 + 0.25), (x + 0.15, y0, z0 + h0 + 0.25)], topo)
    return m


# ---------------------------------------------------------------- água: rio, córrego da ravina e cachoeira
def malha_rio():
    m = Malha()
    xs = np.arange(-2400, 2401, 8.0)
    y = rio_y(xs)
    w = P["RIO_MEIA"] + 7
    z = P["NIVEL_RIO"]
    for i in range(len(xs) - 1):
        m.face([(xs[i], y[i] - w, z), (xs[i + 1], y[i + 1] - w, z), (xs[i + 1], y[i + 1] + w, z), (xs[i], y[i] + w, z)], (0.2, 0.3, 0.3))
    return m


def malha_corrego():
    """Córrego do pé da cachoeira até o rio e o poço sob a queda."""
    m = Malha()
    cx, cy = P["CACHOEIRA"]
    ys = np.arange(cy + 4, float(rio_y(cx)) - 10, 4.0)
    for a, b in zip(ys[:-1], ys[1:]):
        za, zb = float(H(cx, a)) + 0.35, float(H(cx, b)) + 0.35
        m.face([(cx - 3.2, a, za), (cx + 3.2, a, za), (cx + 3.2, b, zb), (cx - 3.2, b, zb)], (0.2, 0.3, 0.3))
    return m


def malha_cachoeira():
    """Lâmina da queda d'água: curva, mais larga embaixo, voltada para o norte."""
    m = Malha()
    cx, cy = P["CACHOEIRA"]
    ztop = float(H(cx, cy - 6)) + 0.4
    zpe = float(H(cx, cy + 6)) + 0.3
    n, k = 10, 16
    for j in range(k):
        t0, t1 = j / k, (j + 1) / k
        z0, z1 = ztop + (zpe - ztop) * t0, ztop + (zpe - ztop) * t1
        y0, y1 = cy - 4.0 + 7.0 * t0 ** 1.6, cy - 4.0 + 7.0 * t1 ** 1.6
        for i in range(n):
            u0, u1 = i / n - 0.5, (i + 1) / n - 0.5
            w0, w1 = 9.0 + 4.0 * t0, 9.0 + 4.0 * t1
            m.face([(cx + u0 * w0, y0 - 0.6 * math.cos(u0 * 3), z0), (cx + u1 * w0, y0 - 0.6 * math.cos(u1 * 3), z0),
                    (cx + u1 * w1, y1 - 0.6 * math.cos(u1 * 3), z1), (cx + u0 * w1, y1 - 0.6 * math.cos(u0 * 3), z1)], (0.92, 0.95, 0.96))
    # espuma no poço
    zp = float(H(cx, cy + 8)) + 0.45
    ang = np.linspace(0, 2 * np.pi, 17)
    for a0, a1 in zip(ang[:-1], ang[1:]):
        m.face([(cx, cy + 7, zp), (cx + 9 * math.cos(a0), cy + 7 + 6 * math.sin(a0), zp), (cx + 9 * math.cos(a1), cy + 7 + 6 * math.sin(a1), zp)], (0.9, 0.93, 0.94))
    return m


# ---------------------------------------------------------------- dossel da mata nativa (copas vistas de longe)
CORES_COPA = [(0.13, 0.24, 0.09), (0.18, 0.31, 0.11), (0.24, 0.36, 0.13), (0.30, 0.40, 0.15), (0.20, 0.33, 0.16)]
IPE = (0.86, 0.70, 0.14)            # ipê-amarelo
QUARESMEIRA = (0.52, 0.32, 0.58)    # quaresmeira (Tibouchina), comum na Mata Atlântica


def _mascara_mata(X, Y):
    Z = H(X, Y)
    e = 6.0
    gx = (H(X + e, Y) - H(X - e, Y)) / (2 * e)
    gy = (H(X, Y + e) - H(X, Y - e)) / (2 * e)
    incl = np.degrees(np.arctan(np.hypot(gx, gy)))
    mk = P["zona_mata"](X, Y, Z, incl)
    mk *= (dist_vias(np.ravel(X), np.ravel(Y)).reshape(np.shape(X)) > 3).astype(float)
    # a ravina da cachoeira fica aberta (paredes de rocha e árvores esparsas), até a margem do rio
    cx, cy = P["CACHOEIRA"]
    mk *= 1.0 - ((np.abs(X - cx) < 55) & (Y > cy - 40) & (Y < rio_y(cx))).astype(float)
    return Z, mk


def malha_dossel(x0, x1, y0, y1, passo, semente=0):
    xs = np.arange(x0, x1 + 0.1, passo)
    ys = np.arange(y0, y1 + 0.1, passo)
    X, Y = np.meshgrid(xs, ys)
    rng = np.random.default_rng(11 + semente)
    X = X + rng.uniform(-0.3, 0.3, X.shape) * passo
    Y = Y + rng.uniform(-0.3, 0.3, Y.shape) * passo
    Z, mk = _mascara_mata(X, Y)
    k = mk.copy()
    k[1:-1, 1:-1] = (mk[1:-1, 1:-1] * 4 + mk[:-2, 1:-1] + mk[2:, 1:-1] + mk[1:-1, :-2] + mk[1:-1, 2:]) / 8
    copa = 0.5 + 0.5 * ruido(X, Y, 26.0, 2)
    alt = (12.0 + 9.0 * copa + 4.0 * rng.random(X.shape)) * ss(0.15, 0.7, k) - 3.0 * (k < 0.15)
    Zc = Z + alt
    ny, nx = Z.shape
    tom = rng.integers(0, len(CORES_COPA), X.shape)
    C = np.array(CORES_COPA)[tom] * (0.75 + 0.45 * copa)[..., None]
    flor = rng.random(X.shape)
    if passo <= 12:
        C[(flor > 0.9975) & (k > 0.6)] = IPE
        C[(flor < 0.0025) & (k > 0.6)] = QUARESMEIRA
    m = Malha()
    kk = k.ravel()
    verts = np.dstack([X, Y, Zc]).reshape(-1, 3)
    cores = C.reshape(-1, 3)
    a = (np.arange(ny - 1)[:, None] * nx + np.arange(nx - 1)[None, :]).ravel()
    q = np.stack([a, a + 1, a + nx + 1, a + nx], 1)
    q = q[kk[q].max(1) > 0.12]
    usados = np.unique(q)
    novo = -np.ones(len(verts), int)
    novo[usados] = np.arange(len(usados))
    m.v = [tuple(v) for v in verts[usados]]
    m.c = [tuple(c) for c in cores[usados]]
    m.f = [tuple(f) for f in novo[q]]
    return m


# ---------------------------------------------------------------- posições das instâncias
def _no_chao(x, y):
    return float(H(x, y))


def instancias():
    """Lista de instâncias: protótipo, posição (Blender), giro em z, escala. Determinística."""
    rng = np.random.default_rng(42)
    out = []

    def add(proto, x, y, z=None, rot=None, esc=1.0, **extra):
        out.append(dict(p=proto, x=round(float(x), 2), y=round(float(y), 2),
                        z=round(float(_no_chao(x, y) if z is None else z), 2),
                        r=round(float(rng.uniform(0, 2 * np.pi) if rot is None else rot), 3), s=round(float(esc), 3), **extra))

    # árvores na borda da mata, onde o dossel termina (quebra a silhueta)
    xs = rng.uniform(-1300, 1300, 26000)
    ys = rng.uniform(-650, 1100, 26000)
    Z, mk = _mascara_mata(xs, ys)
    borda = (mk > 0.02) & (mk < 0.6)
    for x, y in list(zip(xs[borda], ys[borda]))[:520]:
        add(str(rng.choice(["arvore_a", "arvore_b", "arvore_c", "embauba"], p=[0.35, 0.3, 0.25, 0.1])), x, y, esc=rng.uniform(1.0, 1.5))
    # mata ciliar fora da cidade
    for x in np.arange(-1500, 1500, 9.0):
        if -120 < x < 470 or rng.random() < 0.35:
            continue
        for lado in (-1, 1):
            y = float(rio_y(x)) + lado * rng.uniform(22, 34)
            add(str(rng.choice(["arvore_a", "arvore_c", "embauba", "palmeira"], p=[0.4, 0.3, 0.15, 0.15])), x + rng.uniform(-3, 3), y, esc=rng.uniform(0.9, 1.3))
    # árvores isoladas no pasto (sombra para o gado) e na cidade
    for (x, y) in [(300, -95), (380, -170), (610, -80), (700, -190), (-500, -110), (-380, -150), (260, -150)]:
        add("arvore_b", x, y, esc=rng.uniform(1.2, 1.5))
    for nome in ["rua_1", "rua_2"]:
        pts, larg, _ = linha_via(nome)
        for p in pts[::5]:
            add("arvore_c", p[0] + larg / 2 + 0.8, p[1] - 1.5, esc=rng.uniform(0.9, 1.1))
    for (dx, dy) in [(-14, -6), (14, -6), (-14, 6), (14, 6)]:
        add("palmeira", P["LARGO"][0] + dx, P["LARGO"][1] + dy - 5, esc=1.6)
    cxr, cyr = P["CACHOEIRA"]
    for _ in range(60):
        lado = rng.choice([-1, 1])
        x = cxr + lado * rng.uniform(24, 60)
        y = rng.uniform(cyr - 60, float(rio_y(cxr)) - 30)
        add(str(rng.choice(["arvore_a", "arvore_c", "embauba"], p=[0.45, 0.4, 0.15])), x, y, esc=rng.uniform(0.9, 1.3))
    # pinus em fileiras (silvicultura)
    for x in np.arange(-810, -425, 7.0):
        for y in np.arange(478, 755, 7.0):
            add("pinus", x + rng.uniform(-0.8, 0.8), y + rng.uniform(-0.8, 0.8), esc=rng.uniform(0.9, 1.15))
    # primeiro plano do mirante: árvores, arbustos, capim e pedras
    mx, my = P["MIRANTE"]
    for (dx, dy, pr, e) in [(-16, 4, "arvore_q1", 1.3), (15, 6, "arvore_q2", 1.2), (-28, -8, "arvore_q2", 1.4), (27, -6, "arvore_q1", 1.4),
                            (-9, 12, "arbusto", 1.1), (10, 13, "arbusto", 1.0), (5, 17, "arbusto", 0.9), (-5, 16, "capim", 1.2),
                            (17, 2, "arbusto", 1.2), (-18, 1, "arbusto", 1.2), (2, 19, "capim", 1.0), (-12, 17, "capim", 1.1),
                            (7, 8, "pedra", 0.6), (-7, 8, "pedra", 0.5), (12, 12, "pedra", 0.7), (-3, 21, "pedra", 0.8), (14, 19, "capim", 1.0)]:
        add(pr, mx + dx, my + dy, esc=e)
    # campo da encosta: arbustos e capim espalhados, algumas árvores isoladas
    for _ in range(140):
        x, y = mx + rng.uniform(-170, 190), my + rng.uniform(30, 280)
        if P["zona_campo"](x, y) < 0.5 or dist_vias([x], [y])[0] < 2:
            continue
        add(str(rng.choice(["arbusto", "capim", "pedra", "arvore_c", "embauba"], p=[0.35, 0.37, 0.08, 0.14, 0.06])), x, y, esc=rng.uniform(1.0, 1.5))
    # gado nelore no pasto do leste
    for _ in range(22):
        x, y = rng.uniform(220, 700), float(rio_y(400)) - rng.uniform(55, 190)
        if np.hypot(x - 492, y + 112) < 25:
            continue
        add("vaca", x, y, esc=rng.uniform(0.95, 1.05))
    # pessoas
    yp = float(rio_y(P["PONTE_X"]))
    pessoas = [("pessoa_a", -173, -175, 1.2, None), ("pessoa_b", -170, -170, 1.0, None),
               ("pessoa_a", P["PONTE_X"] + 3.4, yp - 2, -math.pi / 2, 7.05),
               ("pessoa_b", P["LARGO"][0] - 6, P["LARGO"][1] + 2, 0.4, None), ("pessoa_a", P["LARGO"][0] + 5, P["LARGO"][1] - 4, 2.2, None),
               ("pessoa_b", P["LARGO"][0] + 8, P["LARGO"][1] + 6, -1.0, None), ("pessoa_a", 140, 200, 1.0, None),
               ("pessoa_b", -250, 200, 0.0, None), ("pessoa_a", 410, -120, 2.5, None)]
    for (pr, x, y, r, zz) in pessoas:
        add(pr, x, y, z=zz, rot=r)
    # veículos na estrada e nas ruas
    pts, _, _ = linha_via("estrada")
    for i, s in enumerate([30, 46, 52, 60]):
        p, q = pts[s], pts[s + 1]
        ang = math.atan2(q[1] - p[1], q[0] - p[0])
        lado = 1.8 if i % 2 else -1.8
        n = np.array([-(q[1] - p[1]), q[0] - p[0]]) / np.hypot(*(q - p))
        add(["carro", "caminhonete", "carro", "onibus"][i], p[0] + n[0] * lado, p[1] + n[1] * lado, rot=ang + (0 if i % 2 else math.pi),
            cor=["vermelho", "branco", "prata", "azul"][i])
    add("carro", P["PONTE_X"] - 1.8, yp + 10, z=7.05, rot=math.pi / 2, cor="branco")
    add("caminhonete", 160, 255, rot=0.3, cor="verde")
    add("carro", 230, 160, rot=0.0, cor="amarelo")
    # urubus planando sobre o vale
    for (x, y, z) in [(-60, 120, 150), (-20, 160, 162), (300, 420, 190), (40, -60, 130)]:
        add("urubu", x, y, z=z)
    return out


def gravar_instancias(caminho):
    inst = instancias()
    # para o three.js: (x, y, z)_three = (x, z, -y)_blender; giro em z vira giro em y com o mesmo ângulo
    lista = [dict(p=i["p"], pos=[i["x"], i["z"], -i["y"]], r=i["r"], s=i["s"], **({"cor": i["cor"]} if "cor" in i else {})) for i in inst]
    cont = {}
    for i in inst:
        cont[i["p"]] = cont.get(i["p"], 0) + 1
    with open(caminho, "w", encoding="utf-8") as f:
        json.dump({"fonte": "lab3d/blender/scripts/paisagem_objetos.py", "instancias": lista}, f, separators=(",", ":"))
    return cont
