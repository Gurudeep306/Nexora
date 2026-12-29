"""The chips and boards on which the labs of the extra part put names, lights and numbers, as real-time 3D models. The
silicon plates are one skin each: the player (client/src/motion/computer/live/chip/) cuts it into blocks by the
places in beyond/kit/scenes.ts. A case with four drives and a board with two processors come as parts.

    node --experimental-strip-types scripts/coa/stops.mjs /tmp/coa-stops.json
    python scripts/coa/parts/chips.py /tmp/coa-chips [gpu lanes grid bank flash bay sockets]
    sh scripts/coa/live-pack.sh /tmp/coa-chips parts
"""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import live
import plates
from mathutils import Vector
from faces import face
import models_gpu, models_safe  # noqa: E402  (after live, which gives them its surfaces)
from things import halt, Built  # noqa: E402

PLATES = ('gpu', 'lanes', 'grid', 'bank', 'flash')


def plate(name, folder):
    w, d = models_gpu.SCENES[name]['plate']
    plates.reset()
    root = plates.hung(1)
    col, ro, he = face((w, d), models_gpu.blocks(name), 3600)
    m = plates.maps('face', col, ro, 0.8, he, 0.0012, coat=0.25)
    plates.box('plate', 0, 0, -0.012, w, d, 0.012, m, 0, parent=root, top=m)
    live.gather(root, os.path.join(folder, name + '.glb'), ['plate'])


def of_bay(n, m, x, y, z):
    if n in ('floor', 'wall', 'back', 'plane', 'rail', 'socket', 'pin'):
        return ''
    d = min(3, max(0, round(x / 2.34 + 1.5)))
    return f'd{d}r{min(3, max(0, round((2.3 - y) / 1.06)))}' if n in ('flash', 'dot') else f'd{d}'


def of_sockets(n, m, x, y, z):
    if n in ('slot', 'stick', 'ram', 'edge', 'latch'):
        return 'mem1' if x < 0 else 'mem2'
    if n in ('carrier', 'lid') or m == 'laser' and abs(x) < 2.5 and z > 0.25:
        return 'cpu1' if x < 0 else 'cpu2'
    return 'link' if n == 'trace' else ''


def built(name, folder):
    models_safe.studio = models_safe.save = halt
    try:
        models_safe._bay(0) if name == 'bay' else models_safe.sockets('/nowhere')
    except Built:
        pass
    for o in bpy.data.objects:
        if o.type == 'MESH' and max(o.dimensions) < 0.12:
            o.modifiers.clear()
    bpy.context.view_layer.update()
    root = plates.hung(1)
    for o in bpy.data.objects:
        if not o.parent and o is not root:
            o.parent = root
    rule = globals()['of_' + name]

    def tag(o):
        c = o.matrix_world @ (sum((Vector(p) for p in o.bound_box), Vector()) / 8)
        return rule(o.name.split('.')[0], o.material_slots[0].material.name.split('.')[0] if o.material_slots else '', *c)
    live.gather(root, os.path.join(folder, name + '.glb'), [], tag=tag)


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for name in sys.argv[2:] or (*PLATES, 'bay', 'sockets'):
        (plate if name in PLATES else built)(name, sys.argv[1])
