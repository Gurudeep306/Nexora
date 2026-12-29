"""Two old machines that really work in the reader's hands, as real-time 3D models: number wheels with the works that
carry (13-01), and a plane of magnetic rings on their wires (13-04). Each kind of part is in the file once; the player
(client/src/motion/computer/live/works/) sets it in all its places and turns it.

    python scripts/coa/parts/works.py /tmp/coa-works [wheels cores]
    sh scripts/coa/live-pack.sh /tmp/coa-works parts

The measures of the wheels are those of beyond/rules/wheels.ts: a finger 1.75 long pushes a star of six teeth, 1.08
long, over exactly one tooth while its own wheel goes from 9 to 0; a pinion on the same axle turns the next wheel.
"""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # before bmesh, which comes with it
import bmesh
import live
import plates
from mathutils import Vector
import models_old  # noqa: E402  (after live, which gives it its surfaces)
from models_old import brass
from plates import box, mat, tube, turned, write

PITCH, REACH, STAR = 5.2, 1.75, 1.08


def flat_shape(name, pts, z, tall, m, root, soft=0.025):
    """An outline cut from sheet metal."""
    bm = bmesh.new()
    f = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in pts])
    up = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, verts=[g for g in up['geom'] if isinstance(g, bmesh.types.BMVert)], vec=(0, 0, tall))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return plates._place(name, me, (0, 0, z), [m], soft, 2, root)


def ring(points):
    return [(r * math.cos(a), r * math.sin(a)) for a, r in points]


def gear(n, foot, tip, pitch, wide, first=0.0):
    """Teeth of the width `wide` at the pitch circle, the first at the angle `first`."""
    pts = []
    for i in range(n):
        a = first + 2 * math.pi * i / n
        for s, r, w in ((-1, foot, 1.32), (-1, pitch, 1.0), (-1, tip, 0.5), (1, tip, 0.5), (1, pitch, 1.0), (1, foot, 1.32)):
            pts.append((a + s * wide * w / 2 / r, r))
        for j in (1, 2, 3):  # round the foot
            a0, a1 = a + wide * 0.66 / foot, a + 2 * math.pi / n - wide * 0.66 / foot
            pts.append((a0 + (a1 - a0) * j / 4, foot))
    return ring(pts)


def star(n, foot, tip, wide, first):
    pts = []
    for i in range(n):
        a = first + 2 * math.pi * i / n
        pts += [(a - wide / 2 / foot, foot), (a - wide / 2 / tip, tip - 0.05), (a - wide / 5 / tip, tip), (a + wide / 5 / tip, tip), (a + wide / 2 / tip, tip - 0.05), (a + wide / 2 / foot, foot)]
        a0, a1 = a + wide / 2 / foot, a + 2 * math.pi / n - wide / 2 / foot
        pts += [(a0 + (a1 - a0) * j / 4, foot) for j in (1, 2, 3)]
    return ring(pts)


def wheels(root):
    steel = mat('steel', (0.50, 0.51, 0.53), 0.24, 1, grain=0.002, scale=16, spread=0.06)
    blue = mat('steel-blue', (0.08, 0.14, 0.30), 0.22, 1)
    dark = mat('well', (0.03, 0.02, 0.012), 0.5, 0.6)
    wood = mat('wood', (0.085, 0.036, 0.016), 0.34, grain=0.012, scale=3, spread=0.1, coat=0.35)
    plate = mat('plate', (0.50, 0.34, 0.14), 0.46, 1, grain=0.0015, scale=40, spread=0.08)

    # The floor with the bearings: what stays when the lid is lifted.
    box('base', 0, 0, -2.3, 16.6, 5.9, 0.55, wood, 0.09, 4, corner=0.25, parent=root)
    box('base', 0, 0, -1.75, 15.6, 4.9, 0.1, plate, 0.03, 3, corner=0.18, parent=root)
    for x in (-PITCH, 0, PITCH, -PITCH / 2, PITCH / 2):
        turned('base', [(0.42, -1.65), (0.42, -1.58), (0.36, -1.54), (0.16, -1.54)], (x, 0, 0), steel, 48, root)
    for x in (-7.5, 7.5):
        for y in (-2.15, 2.15):
            turned('base', [(0.17, -1.65), (0.17, -0.06), (0.1, -0.04), (0, -0.04)], (x, y, 0), brass('post', 0.24), 32, root)

    # The lid: frame, plate, rings and the three windows.
    for s in (-1, 1):
        box('cover', s * 8.05, 0, -1.72, 0.5, 5.9, 1.72, wood, 0.06, 3, parent=root)
        for z in (-1.72, -0.16):
            box('cover', 0, -2.78, z, 15.6, 0.16, 0.16, brass('rail', 0.24), 0.02, 3, parent=root)
    box('cover', 0, 2.7, -1.72, 15.6, 0.5, 1.72, wood, 0.06, 3, parent=root)
    # The front is glass, so that the works are seen under the lid too.
    box('cover', 0, -2.78, -1.56, 15.6, 0.05, 1.4, mat('glass', (0.8, 0.88, 0.95), 0.05), 0, parent=root)
    top = box('cover', 0, 0, 0, 15.9, 5.2, 0.12, plate, 0.03, 3, corner=0.18, parent=root)
    top.name = 'cover.plate'
    for x in (-7.6, 7.6):
        for y in (-2.28, 2.28):
            turned('cover', [(0.16, 0), (0.16, 0.04), (0.1, 0.08), (0, 0.09)], (x, y, 0.12), steel, 32, root)
            box('cover', x, y, 0.2, 0.26, 0.035, 0.012, dark, 0, parent=root).rotation_euler = (0, 0, x * y)
    gold = brass('window', 0.2)
    for x in (-PITCH, 0, PITCH):
        turned('cover', [(2.24, 0), (2.24, 0.004), (0, 0.004)], (x, 0, 0.12), dark, 96, root)
        turned('cover', [(2.4, 0), (2.4, 0.07), (2.34, 0.1), (2.27, 0.1), (2.25, 0.06), (2.25, 0)], (x, 0, 0.12), brass('ring', 0.22), 128, root)
        for s in (-1, 1):
            box('cover', x + s * 0.42, 1.4, 0.65, 0.07, 0.96, 0.05, gold, 0.02, 3, parent=root)
            box('cover', x, 1.4 + s * 0.46, 0.65, 0.9, 0.07, 0.05, gold, 0.02, 3, parent=root)
        box('cover', x, 2.12, 0.65, 0.2, 0.56, 0.06, gold, 0.02, 3, parent=root)
        box('cover', x, 2.4, 0.12, 0.34, 0.24, 0.6, gold, 0.03, 3, parent=root)

    # One number wheel, as in the picture, without the pin on its face: the works are below.
    hub = models_old.wheel(0)
    hub.parent = root
    for o in list(hub.children_recursive):
        if o.name.startswith('pin'):
            bpy.data.objects.remove(o)
            continue
        if o.type == 'FONT' or o.name.startswith('line'):
            o.location.z += 0.01  # clear of the dial, or the two flicker
        o.name = 'dial'

    # Under it on the same axle: the finger, and lower down ten teeth.
    b = brass('gear', 0.28)
    flat_shape('gears', gear(10, 1.31, 1.88, 1.625, 0.44), -1.5, 0.3, b, root)
    turned('gears', [(0.5, -1.2), (0.5, -1.11), (0.42, -1.07), (0.16, -1.07)], (0, 0, 0), steel, 48, root)
    for i in range(5):
        a = 2 * math.pi * (i + 0.5) / 5
        turned('gears', [(0.2, 0), (0.2, 0.006), (0, 0.006)], (0.88 * math.cos(a), 0.88 * math.sin(a), -1.2), dark, 32, root)
    turned('gears', [(0.62, -0.9), (0.62, -0.68), (0.58, -0.64), (0.16, -0.64)], (0, 0, 0), steel, 64, root)
    a = math.radians(198) - 0.17 / REACH
    f = flat_shape('finger', [(0.4, -0.2), (1.2, -0.13), (REACH - 0.06, -0.085), (REACH, -0.03), (REACH, 0.03), (REACH - 0.06, 0.085), (1.2, 0.13), (0.4, 0.2)], -0.9, 0.22, blue, root)
    f.rotation_euler = (0, 0, a)

    # Between two wheels: the star that the finger pushes, and on the same axle six teeth for the next wheel.
    flat_shape('star', star(6, 0.52, STAR, 0.2, math.radians(30)), -0.9, 0.22, steel, root)
    flat_shape('star', gear(6, 0.67, 1.23, 0.975, 0.42, math.radians(30)), -1.5, 0.3, b, root)
    turned('star', [(0.3, -1.58), (0.3, -0.6), (0.24, -0.54), (0, -0.54)], (0, 0, 0), steel, 48, root)

    # An axle one high, stretched by the player, and the click that holds a wheel at a digit.
    turned('axle', [(0.16, 0), (0.16, 1)], (0, 0, 0), steel, 32, root)
    flat_shape('click', [(-1.3, -0.07), (0, -0.05), (0.08, 0), (0, 0.05), (-1.3, 0.09)], -1.44, 0.18, mat('spring', (0.30, 0.34, 0.44), 0.22, 1), root, 0.012)
    turned('click', [(0.13, -1.5), (0.13, -1.2), (0, -1.2)], (0, 0, 0), steel, 32, root)
    turned('click', [(0.17, -1.65), (0.17, -1.14), (0.1, -1.08), (0, -1.08)], (-1.3, 0, 0), b, 32, root)


def cores(root):
    was = models_old.studio
    from things import halt, Built
    models_old.studio = halt
    try:
        models_old.rings('/nowhere')
    except Built:
        pass
    models_old.studio = was
    keep = None
    for o in list(bpy.data.objects):
        if o.name.split('.')[0] == 'ring':
            if keep:
                bpy.data.objects.remove(o)
                continue
            keep = o
            o.location = (0, 0, 0)
        if o.name.split('.')[0] in ('row', 'col'):
            o.name = o.data.materials[0].name.replace('-', '~')
    bpy.context.view_layer.update()
    r = plates.hung(1)
    for o in list(bpy.data.objects):
        if not o.parent and o is not r:
            o.parent = r
    return r


IDS = {'wheels': ['base', 'cover', 'dial', 'gears', 'finger', 'star', 'axle', 'click'], 'cores': ['ring', 'sense', *(f'{w}~{i}' for w in ('row', 'col') for i in range(4))]}
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for name in sys.argv[2:] or IDS:
        plates.reset()
        root = plates.hung(1)
        root = globals()[name](root) or root
        live.gather(root, os.path.join(sys.argv[1], name + '.glb'), IDS[name], tag=lambda o: next((i for i in IDS[name] if o.name.split('.')[0] == i), ''))
