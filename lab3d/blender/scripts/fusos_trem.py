"""Locomotiva a vapor simples, feita à mão, para Que horas são lá?. Frente para -Y do Blender (+Z no three.js).
Uso: blender -b --factory-startup --python fusos_trem.py -- <saida.glb>"""
import bpy, sys, math
saida = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n, c, m=0.0, r=0.5):
    x = bpy.data.materials.new(n); x.use_nodes = True; b = x.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Metallic'].default_value = m; b.inputs['Roughness'].default_value = r; return x
PRETO, VERDE, VERM, LATAO, MAD, VIDRO = mat('preto', (.03, .03, .035), .4), mat('verde', (.03, .16, .10)), mat('vermelho', (.45, .03, .02)), mat('latao', (.75, .5, .16), .9, .25), mat('madeira', (.22, .09, .04)), mat('vidro', (.75, .82, .8), 0, .15)
objs = []
def pronto(o, m, chanfro=.03):
    o.data.materials.append(m)
    if chanfro:
        b = o.modifiers.new('c', 'BEVEL'); b.width = chanfro; b.segments = 2; b.limit_method = 'ANGLE'
        bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='c')
    objs.append(o); return o
def caixa(p, t, m, c=.03):
    bpy.ops.mesh.primitive_cube_add(location=p); o = bpy.context.object; o.scale = [a / 2 for a in t]; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return pronto(o, m, c)
def cil(p, r, h, eixo, m, r2=None, v=24, c=.02):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=p, rotation={'x': (0, math.pi / 2, 0), 'y': (math.pi / 2, 0, 0), 'z': (0, 0, 0)}[eixo]); return pronto(bpy.context.object, m, c)
def roda(y, r, x=.62):
    for s in (-1, 1): cil((s * x, y, r), r, .12, 'x', VERM, c=.02); cil((s * (x + .07), y, r), r * .3, .06, 'x', LATAO, c=0)
def vagao(y, l):
    caixa((0, y, .62), (1.3, l, .16), PRETO); caixa((0, y, 1.32), (1.4, l - .1, 1.2), MAD, .05); caixa((0, y, 2.0), (1.55, l + .05, .16), PRETO, .06)
    n = 5
    for i in range(n):
        for s in (-1, 1): caixa((s * .7, y + (i - (n - 1) / 2) * (l - .5) / n, 1.45), (.03, .34, .5), VIDRO, .01)
    for d in (-1, 1): roda(y + d * l * .3, .32)
cil((0, -1.0, 1.28), .5, 2.5, 'y', VERDE); cil((0, -2.3, 1.28), .53, .2, 'y', PRETO)
for y in (-1.9, -1.1, -.3): cil((0, y, 1.28), .515, .06, 'y', LATAO, c=0)
cil((0, -1.95, 2.05), .14, .75, 'z', PRETO, .2); cil((0, -1.95, 2.45), .24, .1, 'z', LATAO)
cil((0, -1.1, 1.85), .19, .35, 'z', LATAO, .15); cil((0, -.45, 1.82), .14, .26, 'z', LATAO, .1)
caixa((0, .65, 1.55), (1.35, 1.0, 1.45), VERDE, .04); caixa((0, .65, 2.36), (1.6, 1.3, .13), PRETO, .05)
for s in (-1, 1): caixa((s * .68, .6, 1.8), (.03, .5, .45), VIDRO, .01); caixa((s * .3, .14, 1.95), (.3, .03, .3), VIDRO, .01)
caixa((0, -.6, .68), (1.15, 3.7, .2), PRETO); cil((0, -2.45, 1.5), .16, .16, 'y', LATAO)
for i in range(5): caixa((0, -2.45 - i * .09, .42 - i * .05), (1.25 - i * .2, .08, .36 - i * .04), VERM, .01)
for y, r in ((-.95, .5), (0, .5), (-2.0, .28)): roda(y, r)
for s in (-1, 1): caixa((s * .76, -.48, .5), (.05, 1.25, .1), LATAO, .01)
caixa((0, 2.1, .95), (1.3, 1.5, .8), VERDE, .04); caixa((0, 2.1, 1.38), (1.05, 1.25, .1), PRETO, .03)
for y in (1.65, 2.55): roda(y, .3)
vagao(4.6, 2.9); vagao(7.8, 2.9)
bpy.ops.object.select_all(action='DESELECT')
for o in objs: o.select_set(True)
bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = 'trem'; bpy.ops.object.shade_smooth_by_angle(angle=.6)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.ops.export_scene.gltf(filepath=saida, export_format='GLB', use_selection=True, export_apply=True)
print('triângulos', sum(len(p.vertices) - 2 for p in o.data.polygons))
