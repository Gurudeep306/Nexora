"""The old machines of chapter 13: number wheels, a relay, a valve, a transistor, rings on wires, the 1948 display.

    python scripts/coa/parts/models_old.py /tmp/coa-old wheels rings switches relay tube
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image, ImageDraw
import plates
from plates import *


def flat_camera(target, height, tip=58, turn=0):
    """No perspective: the same part looks the same wherever it stands, so its picture can be set in many places."""
    c = camera(target, 60, turn, tip)
    c.data.type, c.data.ortho_scale = 'ORTHO', height
    return c


def out(path, size, samples=48, clear=False, quality=86):
    s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y = size
    s.cycles.samples = samples
    s.render.film_transparent = clear
    s.render.image_settings.color_mode = 'RGBA' if clear else 'RGB'
    render(path + '.tmp.png')
    im = Image.open(path + '.tmp.png').convert('RGBA' if clear else 'RGB')
    os.remove(path + '.tmp.png')
    return im


def save(im, path, quality=86):
    im.save(path + '.webp', quality=quality, method=6)
    print('done', path, im.size, flush=True)


# ------------------------------------------------------------- number wheels
STEP = 4  # pictures for one place
PITCH = 5.2


def brass(name='brass', rough=0.3, dark=1.0):
    return mat(name, (0.62 * dark, 0.42 * dark, 0.17 * dark), rough, 1, grain=0.0025, scale=14, spread=0.09)


def wheel(x):
    hub = bpy.data.objects.new('wheel', None)
    bpy.context.collection.objects.link(hub)
    hub.location = (x, 0, 0.32)
    # Toothed rim.
    bm = bmesh.new()
    pts = []
    for d in range(10):
        for a, r in ((8, 1.86), (12.5, 2.1), (23.5, 2.1), (28, 1.86)):
            t = math.radians(90 - (d * 36 + a))
            pts.append((r * math.cos(t), r * math.sin(t)))
    f = bm.faces.new([bm.verts.new((u, v, 0)) for u, v in pts])
    up = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, verts=[g for g in up['geom'] if isinstance(g, bmesh.types.BMVert)], vec=(0, 0, 0.26))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('rim')
    bm.to_mesh(me)
    bm.free()
    plates._place('rim', me, (0, 0, 0), [brass('rim', 0.26)], 0.03, 3, hub)
    turned('dial', [(1.78, 0.2), (1.78, 0.29), (1.74, 0.31), (0.98, 0.31), (0.95, 0.27)], (0, 0, 0), mat('silvered', (0.70, 0.69, 0.65), 0.34, 0.85, grain=0.0012, scale=30, spread=0.06), 96, hub)
    turned('inner', [(0.94, 0.2), (0.94, 0.33), (0.9, 0.35), (0.62, 0.35), (0.58, 0.31)], (0, 0, 0), brass('inner'), 96, hub)
    turned('hub', [(0.5, 0.2), (0.5, 0.48), (0.44, 0.54), (0.2, 0.54), (0.18, 0.5)], (0, 0, 0), brass('hub', 0.2), 64, hub)
    box('slot', 0, 0, 0.5, 0.34, 0.06, 0.045, mat('slot', (0.02, 0.015, 0.01), 0.7), 0, parent=hub)
    ink = mat('engraved', (0.012, 0.011, 0.010), 0.6)
    for d in range(10):
        t = math.radians(90 - d * 36)
        write(str(d), (1.37 * math.cos(t), 1.37 * math.sin(t), 0.3115), 0.62, ink, hub, turn=-d * 36)
        t = math.radians(90 - d * 36 - 18)
        box('line', 1.6 * math.cos(t), 1.6 * math.sin(t), 0.3105, 0.24, 0.022, 0.002, ink, 0, parent=hub).rotation_euler = (0, 0, t)
    t = math.radians(90 + 18)  # the pin that pushes the next wheel, between 9 and 0
    turned('pin', [(0.1, 0.3), (0.1, 0.52), (0.07, 0.56), (0, 0.57)], (0.77 * math.cos(t), 0.77 * math.sin(t), 0), mat('steel-blue', (0.10, 0.16, 0.30), 0.22, 1), 32, hub)
    return hub


def wheels(folder):
    reset(48)
    wood = mat('wood', (0.085, 0.036, 0.016), 0.34, grain=0.012, scale=3, spread=0.1, coat=0.35, brushed=9)
    box('case', 0, 0, -0.5, 16.6, 5.9, 0.5, wood, 0.09, 4, corner=0.25)
    plate = mat('plate', (0.55, 0.38, 0.16), 0.36, 1, grain=0.0015, scale=40, spread=0.08, brushed=14)
    box('plate', 0, 0, 0, 15.9, 5.2, 0.12, plate, 0.03, 3, corner=0.18)
    steel, dark = mat('steel', (0.5, 0.5, 0.5), 0.25, 1), mat('well', (0.03, 0.02, 0.012), 0.5, 0.6)
    for x in (-7.6, 7.6):
        for y in (-2.28, 2.28):
            turned('screw', [(0.16, 0), (0.16, 0.04), (0.1, 0.08), (0, 0.09)], (x, y, 0.12), steel, 32)
            box('cut', x, y, 0.2, 0.26, 0.035, 0.012, dark, 0).rotation_euler = (0, 0, x * y)
    for x in (-PITCH, 0, PITCH):
        turned('well', [(2.24, 0), (2.24, 0.004)], (x, 0, 0.12), dark, 96)
        turned('ring', [(2.4, 0), (2.4, 0.07), (2.34, 0.1), (2.27, 0.1), (2.25, 0.06), (2.25, 0)], (x, 0, 0.12), brass('ring', 0.22), 128)
    moving = [wheel(x) for x in (-PITCH, 0, PITCH)]
    # The window that marks the digit in force, held over each wheel.
    gold = brass('window', 0.2)
    for x in (-PITCH, 0, PITCH):
        for s in (-1, 1):
            box('window', x + s * 0.42, 1.44, 0.74, 0.09, 0.98, 0.08, gold, 0.02, 3)
            box('window', x, 1.44 + s * 0.46, 0.74, 0.9, 0.09, 0.08, gold, 0.02, 3)
        box('arm', x, 2.12, 0.66, 0.2, 0.5, 0.08, gold, 0.02, 3)
        box('foot', x, 2.4, 0.12, 0.34, 0.24, 0.6, gold, 0.03, 3)
    studio(1.0, front=700)
    flat_camera((0, 0, 0.2), 6.5, 62)
    W, H = 1560, 600
    save(out(f'{folder}/wheels', (W, H), 64), f'{folder}/wheels')
    # One wheel in all its places: 40 pictures side by side, cut from the same view, so they lie exactly on it.
    a = 440
    s = bpy.context.scene
    s.render.use_border = s.render.use_crop_to_border = True
    x0, y0 = W / 2 - a / 2, H / 2 - a / 2
    s.render.border_min_x, s.render.border_max_x = x0 / W, (x0 + a) / W
    s.render.border_min_y, s.render.border_max_y = y0 / H, (y0 + a) / H
    sheet = Image.new('RGB', (a * 10, a * STEP))
    for i in range(10 * STEP):
        for m in moving:
            m.rotation_euler = (0, 0, math.radians(36 * i / STEP))
        sheet.paste(out(f'{folder}/w', (W, H), 24), (a * (i // STEP), a * (i % STEP)))
        print('place', i, flush=True)
    save(sheet.resize((a * 10 * 3 // 4, a * STEP * 3 // 4), Image.LANCZOS), f'{folder}/wheel-places', 80)


# ------------------------------------------------------------- rings on wires
def rings(folder):
    reset(64)
    ferrite = mat('ferrite', (0.030, 0.028, 0.030), 0.38, 0.35, grain=0.012, scale=7, spread=0.1)
    enamel = {n: mat(n, c, 0.24, 0.85, coat=0.6, grain=0.002, scale=20) for n, c in (('row', (0.62, 0.22, 0.08)), ('col', (0.62, 0.22, 0.08)), ('sense', (0.30, 0.06, 0.04)))}
    base = mat('bakelite', (0.030, 0.014, 0.008), 0.3, coat=0.4, grain=0.003, scale=12, spread=0.08)
    N, G = 4, 2.0
    at = [(i - 1.5) * G for i in range(N)]
    box('back', 0, 0, -1.4, 10.6, 10.6, 0.2, mat('back', (0.012, 0.012, 0.014), 0.55, grain=0.004, scale=20), 0.05)
    for s in (-1, 1):
        box('frame', s * 4.85, 0, -1.2, 0.8, 10.5, 1.35, base, 0.07, 4)
        box('frame', 0, s * 4.85, -1.2, 8.88, 0.8, 1.33, base, 0.04, 4)
    tin = mat('tin', (0.7, 0.7, 0.68), 0.25, 1, grain=0.006, scale=12)
    lit = {}

    def own(kind, i):
        m = enamel[kind].copy()
        m.name = f'{kind}-{i}'
        lit[m.name] = m
        return m
    for i, p in enumerate(at):
        r, c = own('row', N - 1 - i), own('col', i)
        tube('row', [(-5.1, p, 0.17), (-4.4, p, 0.14), (4.4, p, 0.14), (5.1, p, 0.17)], 0.055, r)
        tube('col', [(p, -5.1, 0.17), (p, -4.4, -0.02), (p, 4.4, -0.02), (p, 5.1, 0.17)], 0.055, c)
        for s in (-1, 1):
            for q in ((s * 4.95, p), (p, s * 4.95)):
                turned('post', [(0.17, 0), (0.17, 0.05), (0.1, 0.09), (0.07, 0.2), (0, 0.23)], (*q, 0.14), tin, 24)
    ring = turned('ring', [(0.40, -0.17), (0.62, -0.17), (0.66, -0.13), (0.66, 0.13), (0.62, 0.17), (0.40, 0.17), (0.36, 0.13), (0.36, -0.13), (0.40, -0.17)], (0, 0, 0), ferrite, 56)
    ring.rotation_euler = (math.radians(64), 0, math.radians(45))
    for x in at:
        for y in at:
            o = ring.copy()
            o.location = (x, y, 0.05)
            bpy.context.collection.objects.link(o)
    bpy.data.objects.remove(ring)
    # The sense wire runs aslant through every ring.
    way = []
    for i, x in enumerate(at):
        ys = at if i % 2 == 0 else at[::-1]
        d = 1 if i % 2 == 0 else -1
        way += [(x - 0.13, ys[0] - d * 0.9, 0.05)] + [(x + (0.13 if j % 2 else -0.13), y, 0.06) for j, y in enumerate(ys)] + [(x + 0.13, ys[-1] + d * 0.9, 0.05)]
    tube('sense', [(-3.13, -5.0, 0.2)] + way + [(3.4, -5.0, 0.2)], 0.035, enamel['sense'])
    studio(0.75, front=700)
    flat_camera((0, 0, 0), 11.0, 66)
    save(out(f'{folder}/rings', (1200, 1110), 64), f'{folder}/rings')
    # The current in one wire: only its own light.
    s = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.type == 'LIGHT':
            bpy.data.objects.remove(o)
    s.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    for name, m in lit.items():
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Emission Color'].default_value = (0.05, 0.42, 1, 1)
        b.inputs['Emission Strength'].default_value = 5
        save(out(f'{folder}/x', (600, 555), 48), f'{folder}/rings-{name}', 80)
        b.inputs['Emission Strength'].default_value = 0


# ------------------------------------------------- valve, transistor, chip, relay
def clear_glass():
    m = mat('bulb', (1, 1, 1), 0.02)
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Transmission Weight'].default_value = 1
    b.inputs['IOR'].default_value = 1.12
    return m


def smooth(points, n=60):
    """A round curve through the points of a profile."""
    from scipy.interpolate import PchipInterpolator
    q = np.array(points, float)
    way = np.concatenate(([0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))))
    t = np.linspace(0, way[-1], n)
    return [(float(max(0, r)), float(z)) for r, z in zip(PchipInterpolator(way, q[:, 0])(t), PchipInterpolator(way, q[:, 1])(t))]


def valve(x, y):
    p = hung(1, (x, y, 0))
    base = mat('base', (0.014, 0.010, 0.008), 0.32, coat=0.4, grain=0.002, scale=14)
    nickel = mat('nickel', (0.20, 0.20, 0.21), 0.38, 0.9, grain=0.004, scale=10)
    pin = mat('pin', (0.65, 0.65, 0.63), 0.28, 1)
    for i in range(8):
        a = 2 * math.pi * i / 8
        turned('pin', [(0.09, 0), (0.11, 0.1), (0.11, 1.1)], (0.85 * math.cos(a), 0.85 * math.sin(a), 0), pin, 20, p)
    turned('base', [(1.2, 1.0), (1.45, 1.05), (1.5, 1.2), (1.5, 2.5), (1.42, 2.65), (1.2, 2.68)], (0, 0, 0), base, 96, p)
    bulb = [(1.3, 2.6), (1.36, 3.0), (1.5, 3.5), (1.55, 4.2), (1.55, 7.0), (1.5, 7.5), (1.32, 7.95), (1.0, 8.25), (0.6, 8.4), (0.25, 8.46), (0.12, 8.6), (0, 8.68)]
    turned('bulb', smooth(bulb), (0, 0, 0), clear_glass(), 96, p)
    # The silver mirror at the top, left from making the vacuum.
    turned('getter', smooth([(1.45, 7.42), (1.27, 7.87), (0.96, 8.17), (0.58, 8.32), (0.24, 8.38), (0, 8.4)]), (0, 0, 0), mat('getter', (0.10, 0.10, 0.11), 0.16, 1), 96, p)
    # Inside: the plate as a grey box with ribs, mica discs, the grid, the heater that glows.
    mica = mat('mica', (0.42, 0.38, 0.32), 0.3, coat=0.4)
    for z in (3.5, 6.85):
        turned('mica', [(1.3, z), (1.3, z + 0.05)], (0, 0, 0), mica, 48, p)
    for s in (-1, 1):
        box('anode', s * 0.62, 0, 3.7, 0.05, 1.5, 3.0, nickel, 0.01, parent=p)
        for j in range(3):
            box('rib', s * 0.67, (j - 1) * 0.45, 3.7, 0.07, 0.07, 3.0, nickel, 0.02, parent=p)
        turned('rod', [(0.045, 2.7), (0.045, 7.1)], (0, s * 0.62, 0), pin, 16, p)
        turned('rod', [(0.04, 2.7), (0.04, 7.0)], (s * 0.27, 0, 0), pin, 16, p)
    turns = 34
    tube('grid', [(0.3 * math.cos(t * 0.5), 0.42 * math.sin(t * 0.5), 3.8 + 2.8 * t / (turns * 12.6)) for t in range(int(turns * 12.6))], 0.012, pin, p)
    turned('cathode', [(0.13, 3.55), (0.13, 6.8)], (0, 0, 0), glow('hot', (1, 0.24, 0.05), 5), 24, p)
    turned('heater', [(0.09, 6.8), (0.09, 7.05), (0, 7.06)], (0, 0, 0), glow('hotter', (1, 0.42, 0.12), 16), 16, p)


def transistor_can(x, y):
    """The small metal can of the 1950s and 60s, on its three wires."""
    p = hung(1, (x, y, 0))
    gold = mat('gold', (0.82, 0.55, 0.2), 0.24, 1, grain=0.001, scale=30)
    can = mat('can', (0.42, 0.42, 0.42), 0.24, 1, grain=0.0015, scale=30, spread=0.06)
    for i, a in enumerate((90, 210, 330)):
        t = math.radians(a)
        turned('leg', [(0.024, 0), (0.024, 1.35)], (0.13 * math.cos(t), 0.13 * math.sin(t), 0), gold, 16, p)
    turned('can', [(0.24, 1.3), (0.285, 1.31), (0.285, 1.36), (0.24, 1.38), (0.235, 1.75), (0.21, 1.79), (0, 1.8)], (0, 0, 0), can, 64, p)
    box('tab', 0.31, 0, 1.31, 0.1, 0.08, 0.04, can, 0.008, parent=p)


def early_chip(x, y):
    """White ceramic with a gold lid and sixteen legs, as the first processors of 1971 came."""
    p = hung(1, (x, y, 0))
    white = mat('porcelain', (0.66, 0.65, 0.61), 0.42, grain=0.0015, scale=30)
    gold = mat('gold2', (0.84, 0.56, 0.2), 0.2, 1, grain=0.0008, scale=30, spread=0.05)
    box('body', 0, 0, 0.35, 2.0, 0.76, 0.2, white, 0.02, 3, parent=p)
    box('lid', 0, 0, 0.55, 0.62, 0.62, 0.03, gold, 0.012, 3, parent=p)
    for i in range(8):
        px = (i - 3.5) * 0.254
        for s in (-1, 1):
            box('trace', px, s * 0.31, 0.55, 0.05, 0.14, 0.002, gold, 0, parent=p)
            box('leg', px, s * 0.395, 0.16, 0.12, 0.025, 0.36, gold, 0.006, 2, parent=p)
            box('leg', px, s * 0.395, 0.0, 0.05, 0.025, 0.2, gold, 0.006, 2, parent=p)
    write('NX 4004', (0.66, 0.0, 0.5515), 0.11, mat('print', (0.05, 0.05, 0.05), 0.6), p, turn=90)
    return p


def ruler(x, y, cm):
    p = hung(1, (x, y, 0))
    steel = mat('rule', (0.46, 0.47, 0.48), 0.34, 1, grain=0.0012, scale=30, brushed=20, spread=0.05)
    ink = mat('mark', (0.01, 0.01, 0.011), 0.6)
    box('rule', cm / 2, 0, 0, cm + 0.8, 1.5, 0.06, steel, 0.015, corner=0.1, parent=p)
    for i in range(cm * 10 + 1):
        long = 0.5 if i % 10 == 0 else 0.36 if i % 5 == 0 else 0.22
        box('tick', i / 10, 0.72 - long / 2, 0.0605, 0.016, long, 0.0012, ink, 0, parent=p)
        if i % 10 == 0:
            write(str(i // 10), (i / 10, -0.05, 0.0612), 0.3, ink, p)
    write('cm', (cm - 0.45, -0.5, 0.0612), 0.24, ink, p)


def switches(folder):
    reset(96)
    valve(-3.2, 1.2)
    transistor_can(1.0, 0.6)
    early_chip(4.2, 0.3)
    ruler(-4.9, -2.5, 11)
    studio(0.8, (0, 0, 0), front=900)
    camera((0.4, -0.4, 3.1), 23.5, -12, 24, 28, blur=0.14)
    save(out(f'{folder}/switches', (1440, 1080), 110), f'{folder}/switches')


def relay(folder):
    """A telephone relay with its cover off: coil, armature, two contacts."""
    reset(96)
    iron = mat('iron', (0.36, 0.36, 0.37), 0.32, 1, grain=0.003, scale=14, spread=0.08)
    paper = mat('coil-end', (0.05, 0.022, 0.010), 0.4, coat=0.2)
    wire_ = mat('winding', (0.62, 0.26, 0.10), 0.26, 1, coat=0.3)
    spring = mat('spring', (0.66, 0.46, 0.20), 0.28, 1, grain=0.001, scale=20)
    silver = mat('silver', (0.8, 0.8, 0.8), 0.16, 1)
    ebon = mat('ebonite', (0.012, 0.011, 0.011), 0.3, coat=0.3)
    box('foot', 0, 0, 0, 7.6, 3.4, 0.45, ebon, 0.06, 4)
    box('yoke', 0, 0, 0.45, 6.4, 1.6, 0.25, iron, 0.03, 3)
    box('yoke', -3.05, 0, 0.45, 0.28, 1.6, 2.65, iron, 0.03, 3)
    # Coil, lying: each turn of its wire can be seen.
    turned('core', [(0.42, -2.9), (0.42, 2.35), (0.62, 2.36), (0.62, 2.52)], (0, 0, 1.95), iron, 64, axis='X')
    for x in (-2.55, 1.9):
        turned('cheek', [(1.12, x), (1.12, x + 0.12)], (0, 0, 1.95), paper, 64, axis='X')
    n = 62
    turned('winding', [(0.98 + (0.03 if i % 2 else 0), -2.42 + i * 4.3 / (2 * n)) for i in range(2 * n)], (0, 0, 1.95), wire_, 96, axis='X')
    # Armature: a plate on a knee, a hand's breadth of a hair from the core.
    box('armature', 2.86, 0, 0.72, 0.2, 1.5, 2.55, iron, 0.03, 3).rotation_euler = (0, math.radians(-4), 0)
    box('finger', 1.0, 0, 3.32, 3.9, 0.5, 0.12, iron, 0.03, 3).rotation_euler = (0, math.radians(-2), 0)
    for k, y in enumerate((-0.45, 0.45)):
        for j, z in enumerate((3.62, 3.98, 4.34)):
            box('blade', -0.35, y, z, 5.0, 0.42, 0.035, spring, 0.01, 2)
            turned('point', [(0.12, -0.1), (0.12, 0.1)], (1.85, y, z + 0.01), silver, 32)
        for z in (3.36, 3.68, 4.04, 4.4):
            box('spacer', -2.35, y, z, 1.0, 0.62, 0.27, ebon, 0.02, 3)
    box('stud', 1.0, 0, 3.44, 0.2, 1.3, 0.2, mat('ivory', (0.5, 0.42, 0.28), 0.4), 0.03)
    for y in (-0.45, 0.45):
        turned('bolt', [(0.17, 0), (0.17, 0.1), (0.12, 0.16), (0, 0.17)], (-2.35, y, 4.68), iron, 32)
    for i in range(4):
        box('tag', -3.75, (i - 1.5) * 0.62, 0.2, 0.7, 0.2, 0.05, spring, 0.012, 2)
    tube('lead', [(-2.5, 0.9, 1.4), (-2.9, 1.2, 0.9), (-3.3, 1.0, 0.5), (-3.8, 0.93, 0.28)], 0.05, mat('sleeve', (0.35, 0.02, 0.015), 0.5))
    studio(0.8, front=900)
    camera((0, 0, 2.1), 17, -32, 24, 32, blur=0.08)
    save(out(f'{folder}/relay', (1440, 1080), 96), f'{folder}/relay')


# ------------------------------------------------------ the display of the Baby
def tube_panel(folder):
    """The steel panel round a display tube: the hole in the middle is left clear, the page draws the dots there."""
    reset(64)
    grey = mat('hammered', (0.085, 0.10, 0.098), 0.34, 0.25, grain=0.020, scale=5, spread=0.08, coat=0.25)
    black, steel = mat('bezel', (0.010, 0.010, 0.010), 0.38, grain=0.002, scale=20), mat('steel', (0.5, 0.5, 0.5), 0.25, 1)
    box('panel', 0, 0, 0, 16, 16, 0.3, grey, 0.08, 4)
    hole = box('hole', 0, 0, -1, 12.5, 12.5, 4, black, 0, corner=1.4)
    panel = bpy.data.objects['panel']
    for o in (panel,):
        b = o.modifiers.new('cut', 'BOOLEAN')
        b.object, b.operation, b.solver = hole, 'DIFFERENCE', 'EXACT'
        o.modifiers.move(1, 0)
    hole.hide_render = hole.hide_viewport = True
    # The rim, a round-cornered frame.
    pts, q, c = [], 6.45, 1.5
    for cx, cy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(13):
            a = math.radians(a0 + 90 * i / 12)
            pts.append((cx * (q - c) + c * math.cos(a), cy * (q - c) + c * math.sin(a), 0.34))
    tube('rim', pts + pts[:2], 0.3, black)
    for x in (-7.35, 7.35):
        for y in (-7.35, 7.35):
            turned('screw', [(0.28, 0), (0.28, 0.06), (0.18, 0.13), (0, 0.15)], (x, y, 0.3), steel, 40)
            box('cut', x, y, 0.42, 0.44, 0.06, 0.05, black, 0).rotation_euler = (0, 0, 0.6 * x + y)
    studio(1.1, front=500)
    flat_camera((0, 0, 0), 16.0, 90)
    im = out(f'{folder}/tube-panel', (1100, 1100), 64, True)
    save(glass_out(im), f'{folder}/tube-panel')


def glass_out(im):
    """Clears the glass inside the rim, with a soft edge."""
    big = Image.new('L', (im.width * 2, im.height * 2), 255)
    ImageDraw.Draw(big).rounded_rectangle((258, 258, 1938, 1938), 172, fill=0)
    im.putalpha(big.resize(im.size, Image.LANCZOS))
    return im


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for n in sys.argv[2:]:
        {'wheels': wheels, 'rings': rings, 'switches': switches, 'relay': relay, 'tube': tube_panel}[n](sys.argv[1])
