"""The things of the extra part that a reader takes in the hand, as real-time 3D models: a relay, a graphics card, a tower
of memory, a phone and the others. The models are the ones of models_*.py; here they are cut into their parts and written
as one GLB each, drawn by client/src/motion/computer/live/.

    python scripts/coa/parts/things.py /tmp/coa-things [relay card ...]     # LIST=1 only says what is in them
    sh scripts/coa/live-pack.sh /tmp/coa-things parts
"""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import live
import plates
from mathutils import Vector
import models_fab, models_gpu, models_laptop, models_machines, models_mem, models_old, models_safe  # noqa: E402


class Built(Exception):
    """The model stands; what follows in its function is the camera and the picture."""


def halt(*a, **k):
    raise Built


THINGS = {
    'relay': (models_old, 'relay'), 'switches': (models_old, 'switches'), 'card': (models_gpu, 'card'),
    'tower': (models_mem, 'stack'), 'nand': (models_mem, 'cells'), 'module': (models_safe, 'module'),
    'sand': (models_fab, 'sand'), 'euv': (models_fab, 'euv'), 'chiplets': (models_fab, 'stack'),
    'watch': (models_machines, 'watch'), 'phone': (models_machines, 'phone'), 'server': (models_machines, 'server'), 'hall': (models_machines, 'hall'), 'laptop': (models_laptop, 'laptop'),
}


def build(name):
    mod, fn = THINGS[name]
    if name == 'laptop':
        plates.reset()
        mod.laptop(None, 1.0, True)
        return
    was = mod.studio, mod.save
    mod.studio, mod.save, mod.out = halt, halt, halt
    try:
        getattr(mod, fn)('/nowhere')
    except Built:
        pass
    finally:
        mod.studio, mod.save = was


# --------------------------------------------------- which part a piece belongs to
# Each rule gets the name of a piece, its surface and its middle (x right, y away, z up). `part~3` is the third of its kind;
# '' is the rest, None is left out.
def of_relay(n, m, x, y, z):
    if n in ('blade', 'point'):
        return f'contacts~{round((z - 3.62) / 0.36)}'
    return {'winding': 'coil', 'cheek': 'coil', 'lead': 'coil', 'core': 'core', 'armature': 'plate', 'finger': 'finger', 'stud': 'finger'}.get(n, '')


def of_switches(n, m, x, y, z):
    if n in ('rule', 'tick') or m == 'mark':
        return ''
    if x < 0:
        return 'valve~1' if n in ('bulb', 'getter') else 'valve~2' if n in ('cathode', 'heater') else 'valve'
    if x < 2.5:
        return 'transistor~1' if n in ('can', 'tab') else 'transistor'
    return 'chip~1' if n == 'lid' else 'chip'


def of_card(n, m, x, y, z):
    ax, ay = models_gpu.AT
    if n == 'ram' or (m == 'laser' and z < 0.3):
        return f'memory~{min(range(8), key=lambda i: math.dist(models_gpu.RAM[i][:2], (x, y)))}'
    if n in ('coil', 'switch', 'can', 'mark', 'R10'):
        return 'power'
    if n in ('plug', 'way', 'pin'):
        return 'plug'
    if n in ('bracket', 'port', 'portin'):
        return 'screens'
    if n in ('tongue', 'finger'):
        return 'bus'
    return 'gpu' if n in ('die', 'fill', 'carrier', 'frame', 'cap', 'capend') else ''


def of_tower(n, m, x, y, z):
    if n in ('die', 'via', 'dot'):
        k = round(((z + 0.0375 + 0.0575) - 0.6125) / 0.19) if n == 'dot' else round((z - 0.6125) / 0.19)
        return f'{"layer" if n == "die" else "wires"}~{min(7, max(0, k))}'
    return {'base': 'base', 'gpu': 'gpu', 'gb': 'gpu', 'interposer': 'slab', 'bump': 'slab', 'board': None}.get(n, '')


def of_nand(n, m, x, y, z):
    if n == 'word':
        return f'word~{round((z - 0.41) / 0.62)}'
    return {'channel': 'channel', 'core': 'channel', 'trap': 'trap', 'bit': 'bit', 'line': 'bit', 'riser': 'stairs', 'ground': None}.get(n, '')


def of_module(n, m, x, y, z):
    if n == 'chip' or m == 'laser':
        k = round(x / 1.42) + 4
        return 'ninth' if k == 8 else f'eight~{k}'
    return 'contacts' if n == 'finger' else ''


def of_sand(n, m, x, y, z):
    if n in ('ball', 'Icosphere'):
        return None
    if n in ('dish', 'heap') or n.startswith('grain'):
        return 'sand'
    return 'crystal' if n in ('crystal', 'cradle') else 'wafer' if n in ('disc', 'Circle', 'stand') else 'chip'


def of_euv(n, m, x, y, z):
    if n == 'light':
        way = [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(models_fab.PATH[1:], models_fab.PATH[2:])]
        k = min(range(5), key=lambda i: math.dist(way[i], (x, z)))
        return f'light~{k + 1}' if math.dist(way[k], (x, z)) < 0.35 else 'light~0'
    if n == 'drop':
        return f'tin~{round((z + 1.3) / 0.42)}'
    if n in ('wafer', 'Circle', 'chuck', 'table'):
        return 'wafer'
    return {'nozzle': 'tin', 'laser': 'laser', 'plasma': 'spark', 'dish': 'dish', 'glass': 'mirrors', 'back': 'mirrors', 'mask': 'mask', 'line': 'mask', 'holder': 'mask'}.get(n, '')


def of_chiplets(n, m, x, y, z):
    if n in ('ram', 'glue'):
        return f'memory~{round((z - 1.25) / 0.092)}'
    if n == 'post':  # the pillars under the plate, under the chips, and those of the lifted cache
        return None if z > 1.5 else 'slab' if z > 0.8 else 'pillars'
    return {'cores0': 'cores~0', 'cores1': 'cores~1', 'cache': 'cache', 'io': 'io', 'plate': 'slab'}.get(n, 'carrier')


def of_watch(n, m, x, y, z):
    if n == 'battery' or m == 'dim':
        return 'battery'
    if n == 'computer' or m == 'laser':
        return 'computer'
    return {'lid': 'screen', 'dial': 'screen', 'ribbon': 'screen', 'crown': 'crown', 'rib': 'crown'}.get(n, '')


def of_phone(n, m, x, y, z):
    if m == 'laser' or n in ('soc', 'flash', 'modem', 'power'):
        for part, at in (('soc', -0.6), ('flash', 1.45), ('modem', 3.1), ('power', -2.35)):
            if abs(x - at) < 0.5:
                return part
    if m == 'dim' or n in ('battery', 'tab'):
        return 'battery'
    return {'camera': 'cameras', 'glass': 'cameras', 'ring': 'cameras', 'cable': 'cameras', 'back': 'coil', 'coil': 'coil'}.get(n, '')


def of_laptop(n, m, x, y, z):
    if n in ('battery',) or m == 'dim' and y < 1.9:
        return 'battery'
    if n == 'fan' or m == 'dim':
        return 'fan'
    if n == 'ports':
        return 'ports'
    if n == 'screen':
        return 'screen'
    if y > 1.9 and y < 4.5 and 0.15 < z < 0.5 and abs(x) < 3.8 and m not in ('steel', 'inner'):
        return 'board'
    return 'deck' if z > 0.6 else ''


def of_server(n, m, x, y, z):
    if n in ('supply', 'vent') or m == 'print2':
        return 'supplies'
    if n in ('riser', 'card', 'sink', 'cfin', 'cage'):
        return 'network'
    if n in ('drive', 'tray', 'led', 'label') or n.startswith('SSD') or (n == 'slot' and y < -5):
        return 'drives'
    if n in ('fan', 'fanbody', 'fanhub', 'clip', 'guard'):
        return 'fans'
    if n in ('stick', 'ram', 'edge', 'latch'):
        return 'memory'
    if n in ('base', 'fin', 'pipe') or n in ('socket', 'rail', 'cpu', 'lid', 'screw') and y < 1.1 or m == 'laser':
        return 'bare' if x < 0 else 'cooled'
    return ''


def of_hall(n, m, x, y, z):
    if n in ('ceiling', 'end', 'lamp'):
        return None
    if n in ('main', 'pipe'):
        return 'pipes'
    return 'cables' if n in ('cable', 'tray', 'rung') else 'cabinets' if n in ('cab', 'post', 'beam', 'face') else ''


def more(name):
    """What the pictures did not need, because nothing was opened in them."""
    if name == 'switches':
        gold, dark = plates.mat('gold', (0.82, 0.55, 0.2), 0.24, 1), plates.mat('crumb', (0.20, 0.21, 0.25), 0.2, 0.8)
        root = plates.hung(1, (1.0, 0.6, 0))
        plates.turned('header', [(0.225, 1.30), (0.225, 1.335), (0, 1.335)], (0, 0, 0), gold, 48, root)
        plates.box('crumb', -0.03, 0, 1.335, 0.11, 0.11, 0.035, dark, 0.004, 2, parent=root)
        for i, a in enumerate((90, 210, 330)):
            t = math.radians(a)
            px, py = 0.13 * math.cos(t), 0.13 * math.sin(t)
            plates.tube('bond', [(px, py, 1.36), (px * 0.75 - 0.01, py * 0.75, 1.46), (px * 0.3 - 0.03, py * 0.3, 1.43), (px * 0.18 - 0.03, py * 0.18, 1.372)], 0.006, gold, root)
        from faces import face
        c, r, h = face((3, 4), [(-0.7, 1.0, 1.4, 1.6, 'sram', 'sram'), (0.75, 1.0, 1.2, 1.6, 'logic', 'gpu'), (0, -0.9, 2.7, 1.8, 'logic', 'big')], 700)
        plates.box('well', 4.2, 0.3, 0.5502, 0.5, 0.5, 0.002, plates.mat('gold2', (0.84, 0.56, 0.2), 0.2, 1), 0)
        plates.box('silicon', 4.2, 0.3, 0.552, 0.3, 0.38, 0.012, dark, 0.002, 2, top=plates.maps('die', c, r, 0.8, h, 0.001, coat=0.5))
        for i in range(8):
            for s in (-1, 1):
                x = (i - 3.5)
                plates.tube('bond', [(4.2 + x * 0.036, 0.3 + s * 0.17, 0.566), (4.2 + x * 0.045, 0.3 + s * 0.205, 0.578), (4.2 + x * 0.058, 0.3 + s * 0.24, 0.554)], 0.003, gold)


def lighter(name):
    """Bevels of things as small as a grain cost more than all the rest and are never seen."""
    small = 0.14 if name in ('card', 'laptop') else 0.05
    for o in list(bpy.data.objects):
        if o.type == 'MESH' and max(o.dimensions) < small:
            o.modifiers.clear()
    if name in ('tower', 'chiplets'):  # thousands of the same tiny ones
        slim = {}
        for o in bpy.data.objects:
            n = o.name.split('.')[0]
            if n not in ('post', 'via', 'dot', 'ball', 'bump'):
                continue
            if o.data.name not in slim:
                xs, zs = [v.co.x for v in o.data.vertices], [v.co.z for v in o.data.vertices]
                r, lo, hi = max(xs), min(zs), max(zs)
                mid = (lo + hi) / 2
                way = [(r, lo), (r, hi)] if n in ('post', 'via') else [(r * 0.55, lo), (r, mid), (r * 0.55, hi)]
                q = plates.turned('slim', way, (0, 0, 0), o.data.materials[0], 6 if n in ('post', 'via') else 8)
                slim[o.data.name] = q.data
                bpy.data.objects.remove(q)
            if o.data.name in slim:
                o.data = slim[o.data.name]
    if name == 'sand':
        for i, o in enumerate([o for o in bpy.data.objects if o.name.startswith('grain')]):
            if i % 5:
                bpy.data.objects.remove(o)
    if name == 'hall':  # stamps become real pieces
        for o in bpy.data.objects:
            o.select_set(o.type == 'EMPTY' and o.instance_type == 'COLLECTION')
        bpy.ops.object.duplicates_make_real(use_base_parent=False, use_hierarchy=False)
        shown = set(bpy.context.view_layer.objects)
        for o in list(bpy.data.objects):  # the stamps themselves
            if o not in shown:
                bpy.data.objects.remove(o)


def write(name, folder):
    more(name)
    lighter(name)
    bpy.context.view_layer.update()
    root = plates.hung(1)
    for o in bpy.data.objects:
        if not o.parent and o is not root:
            o.parent = root
    rule = globals()['of_' + name]

    def tag(o):
        c = o.matrix_world @ (sum((Vector(p) for p in o.bound_box), Vector()) / 8)
        surface = o.material_slots[0].material.name.split('.')[0] if o.material_slots else ''
        return rule(o.name.split('.')[0], surface, *c)
    live.gather(root, os.path.join(folder, name + '.glb'), [], tag=tag)


def listing(name):
    dg = bpy.context.evaluated_depsgraph_get()
    seen = {}
    for i in dg.object_instances:
        o = i.object
        if o.type not in ('MESH', 'CURVE', 'FONT'):
            continue
        me = o.to_mesh()
        if not me:
            continue
        c = [i.matrix_world @ v.co for v in me.vertices]
        if not c:
            continue
        lo, hi = [[f(p[k] for p in c) for k in range(3)] for f in (min, max)]
        q = seen.setdefault(('~' if i.is_instance else '') + o.name.split('.')[0], [0, 0, lo, hi, set()])
        q[0] += 1
        q[1] += sum(len(p.vertices) - 2 for p in me.polygons)
        q[2], q[3] = [min(a, b) for a, b in zip(q[2], lo)], [max(a, b) for a, b in zip(q[3], hi)]
        q[4] |= {m.name for m in me.materials if m}
        o.to_mesh_clear()
    print('==', name, sum(q[1] for q in seen.values()))
    for k, (n, t, lo, hi, ms) in seen.items():
        print(f'  {k[:24]:24} x{n:<5} {t:>8}  ' + ' '.join(f'{a:.2f}..{b:.2f}' for a, b in zip(lo, hi)), ','.join(sorted(ms)))


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for n in sys.argv[2:] or THINGS:
        build(n)
        listing(n) if os.environ.get('LIST') else write(n, sys.argv[1])
