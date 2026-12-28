"""How a chip is made, chapter 17: a corner of a wafer while two layers of wiring are printed, the light machine, the way
from sand to a chip, whole wafers with chips of four sizes, a package of several chips, and three shapes of a transistor.

    python scripts/coa/parts/models_fab.py public/coa/fab print euv sand wafer stack shapes

Only missing pictures are made. The numbers of the printing (PITCH, WIDTH, HOLE, SHIFT) are those of beyond/rules/fab.ts.
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from plates import *
from faces import face
from models_old import out, save

SIZE = (1200, 900)


def missing(folder, name):
    return not os.path.exists(f'{folder}/{name}.webp')


def shine(name, color, strength, alpha):
    """Light that can be seen on its way: it glows, and what lies behind it shows through."""
    m = glow(name, color, strength)
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Alpha'].default_value = alpha
    b.inputs['Specular IOR Level'].default_value = 0
    return m


def pane(name, color, alpha, rough=0.12):
    """Glass that is seen through without bending what lies behind: quick, and calm to look at."""
    m = mat(name, color, rough, spec=0.35)
    m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = alpha
    return m


def lamp(at, size, watt, color=(1, 1, 1), to=(0, 0, 0)):
    """One more soft box, for faces that the studio leaves dark."""
    d = bpy.data.lights.new('lamp', 'AREA')
    d.shape, d.size, d.size_y, d.energy, d.color = 'RECTANGLE', size[0], size[1], watt, color
    o = bpy.data.objects.new('lamp', d)
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)
    return o


# --------------------------------------------------------- printing two layers
W, D = 8.6, 5.4
PITCH, WIDTH, HOLE = 2.0, 0.9, 0.8
SHIFT = (0, 0.5, 1.0)
LINES = [(i - 1.5) * PITCH for i in range(4)]
ROWS = (-D / 2, 0.35)  # the front row of holes is cut open, so that the posts are seen from the side
STEPS = ('glass', 'resist', 'light', 'develop', 'etch', 'strip', 'copper', 'polish')


def stuff():
    return {
        'silicon': mat('silicon', (0.10, 0.105, 0.12), 0.22, 0.6, grain=0.002, scale=20),
        'oxide': mat('oxide', (0.20, 0.33, 0.44), 0.2, coat=0.5, grain=0.002, scale=14, spread=0.04),
        'oxide2': mat('oxide2', (0.27, 0.42, 0.53), 0.2, coat=0.5, grain=0.002, scale=14, spread=0.04),
        'resist': mat('resist', (0.42, 0.075, 0.05), 0.16, coat=0.7, grain=0.002, scale=6),
        'hit': mat('hit', (0.78, 0.34, 0.2), 0.3, coat=0.4),
        'copper': mat('copper', (0.86, 0.40, 0.20), 0.34, 0.72, grain=0.004, scale=9, spread=0.07),
        'rough': mat('rough', (0.78, 0.36, 0.18), 0.34, 1, grain=0.02, scale=3.2, spread=0.1),
        'chrome': mat('chrome', (0.035, 0.035, 0.04), 0.3, 0.7),
        'quartz': pane('quartz', (0.5, 0.62, 0.74), 0.3),
        'beam': shine('beam', (0.42, 0.3, 1.0), 1.6, 0.2),
    }


def spans(marks, wide, a, b):
    """What is left of a..b between openings round `marks`."""
    out, x = [], a
    for m in marks:
        lo, hi = max(a, m - wide / 2), min(b, m + wide / 2)
        if hi <= a or lo >= b:
            continue
        if lo > x:
            out.append((x, lo))
        x = hi
    return out + ([(x, b)] if x < b else [])


def sheet(name, z, h, material, openings=None):
    """A layer of the block; openings: ('lines', dx) or ('holes', dx)."""
    if not openings:
        box(name, 0, 0, z, W, D, h, material, 0.012, 2)
        return
    kind, dx = openings
    if kind == 'lines':
        for a, b in spans([x + dx for x in LINES], WIDTH, -W / 2, W / 2):
            box(name, (a + b) / 2, 0, z, b - a, D, h, material, 0.012, 2)
        return
    for lo, hi in spans(ROWS, HOLE, -D / 2, D / 2):
        box(name, 0, (lo + hi) / 2, z, W, hi - lo, h, material, 0.0)
    for y in ROWS:
        lo, hi = max(-D / 2, y - HOLE / 2), y + HOLE / 2
        for a, b in spans([x + dx for x in LINES], HOLE, -W / 2, W / 2):
            box(name, (a + b) / 2, (lo + hi) / 2, z, b - a, hi - lo, h, material, 0.0)


def fill(kind, dx, z, h, material):
    for x in LINES:
        if kind == 'lines':
            a, b = max(-W / 2, x + dx - WIDTH / 2), min(W / 2, x + dx + WIDTH / 2)
            box('wire', (a + b) / 2, 0, z, b - a, D - 0.002, h, material, 0.0)
        else:
            a, b = max(-W / 2, x + dx - HOLE / 2), min(W / 2, x + dx + HOLE / 2)
            for y in ROWS:
                lo, hi = max(-D / 2 + 0.001, y - HOLE / 2), y + HOLE / 2
                box('post', (a + b) / 2, (lo + hi) / 2, z, b - a, hi - lo, h, material, 0.0)


def layer(kind, z, step, dx, m, glass):
    """One turn of the wheel: a layer of insulator, and copper where the mask lets the light through."""
    n = STEPS.index(step)
    deep, tall = (0.72, 1.0)
    cut = n >= STEPS.index('etch')
    if kind == 'lines':
        sheet('floor', z, tall - deep if cut else tall, m[glass])
        if cut:
            sheet('glass', z + tall - deep, deep, m[glass], (kind, dx))
        base, h = z + tall - deep, deep
    else:
        sheet('glass', z, tall, m[glass], (kind, dx) if cut else None)
        base, h = z, tall
    top = z + tall
    if step in ('resist', 'light', 'develop', 'etch'):
        sheet('resist', top, 0.5, m['resist'], (kind, dx) if n >= 2 else None)
        if step == 'light':
            fill(kind, dx, top, 0.5, m['hit'])
            up = top + 1.75
            fill(kind, dx, top + 0.5, up - top - 0.5, m['beam'])
            sheet('chrome', up, 0.05, m['chrome'], (kind, dx))
            box('quartz', 0, 0, up + 0.05, W, D, 0.16, m['quartz'], 0.02, 2)
    if step == 'copper':
        fill(kind, dx, base, h, m['copper'])
        box('over', 0, 0, top, W, D, 0.2, m['rough'], 0.03, 3)
    if step == 'polish':
        fill(kind, dx, base, h + 0.002, m['copper'])


def print_step(folder, name, first, second=None, dx=0):
    if not missing(folder, name):
        return
    reset(64)
    m = stuff()
    box('silicon', 0, 0, -0.9, W, D, 0.9, m['silicon'], 0.02, 2)
    layer('lines', 0, first, 0, m, 'oxide')
    if second:
        layer('holes', 1.0, second, dx, m, 'oxide2')
    studio(1.25, (0, 0, 0), floor=False, front=500, power=0.75)
    lamp((-7, -14, 2.5), (10, 5), 900, (1, 0.97, 0.94), (0, 0, 0.6))
    camera((0.1, 0, 1.15), 16.4, -27, 28, 32, blur=1.2)
    save(out(f'{folder}/{name}', SIZE, 64), f'{folder}/{name}')


def prints(folder):
    for i, s in enumerate(STEPS):
        print_step(folder, f'print-1-{i + 1}', s)
    for k, dx in enumerate(SHIFT):
        for i, s in enumerate(STEPS):
            if k == 0 or i >= 2:
                print_step(folder, f'print-2-{i + 1}' + (f'-{k}' if i >= 2 else ''), 'polish', s, dx)


# ------------------------------------------------------- three shapes, cut open
def rod(name, pts, at, long, material, bevel=0.03):
    """An outline in x and z, pulled away from the reader for `long`, from the cut on."""
    from models_silicon import prism
    return prism(name, pts, 0, long, at, material, None, bevel)


def rect(w, z0, z1, x=0):
    return [(x - w / 2, z0), (x + w / 2, z0), (x + w / 2, z1), (x - w / 2, z1)]


def shapes(folder):
    """The cut goes through the middle of the gate, so its way round the channel is seen from the front."""
    if not missing(folder, 'shapes'):
        return
    reset(96)
    si = mat('silicon', (0.12, 0.135, 0.17), 0.24, 0.35, grain=0.003, scale=6)
    channel = mat('channel', (0.16, 0.42, 0.70), 0.26, 0.25, coat=0.3)
    grown = mat('grown', (0.20, 0.44, 0.66), 0.2, 0.4, grain=0.01, scale=3)
    glass = mat('oxide', (0.30, 0.36, 0.42), 0.3, coat=0.3)
    skin = mat('skin', (0.95, 0.66, 0.20), 0.3, 0.4)
    metal = mat('metal', (0.52, 0.51, 0.50), 0.32, 0.8, grain=0.006, scale=5, spread=0.05)
    side = mat('spacer', (0.05, 0.07, 0.09), 0.35, coat=0.3)
    L, back = 1.0, 3.6
    for k, cx in enumerate((-5.1, 0, 5.1)):
        box('ground', cx, back / 2, -0.8, 4.4, back, 0.8, si, 0.0)
        for s in (-1, 1):
            box('trench', cx + s * 1.72, back / 2 - 0.002, 0.0, 0.96, back, 0.34, glass, 0.0)
        if k == 0:
            rod('channel', rect(2.48, 0, 0.34), (cx, 0, 0), back, channel, 0)
            box('skin', cx, L / 2, 0.34, 4.4, L, 0.09, skin, 0.0)
            box('gate', cx, L / 2, 0.43, 4.4, L, 1.75, metal, 0.03)
            box('spacer', cx, L + 0.13, 0.34, 4.4, 0.26, 1.7, side, 0.03)
            box('grown', cx, L + 1.5, 0.34, 2.3, 1.9, 0.42, grown, 0.12, 3)
        elif k == 1:
            rod('channel', rect(2.48, 0, 0.02), (cx, 0, 0), back, si, 0)
            for x in (-0.62, 0.62):
                me = [(x - 0.24, 0), (x + 0.24, 0), (x + 0.17, 1.5), (x + 0.1, 1.6), (x - 0.1, 1.6), (x - 0.17, 1.5)]
                rod('channel', me, (cx, 0, 0), back, channel, 0.02)
                rod('skin', [(x - 0.32, 0.34), (x + 0.32, 0.34), (x + 0.26, 1.55), (x + 0.14, 1.7), (x - 0.14, 1.7), (x - 0.26, 1.55)], (cx, 0.004, 0), L, skin, 0.02)
                rod('grown', [(x, 0.4), (x + 0.6, 1.1), (x, 1.85), (x - 0.6, 1.1)], (cx, L + 0.5, 0), 1.9, grown, 0.05)
            box('mid', cx, back / 2, 0.02, 2.48, back - 0.01, 0.32, glass, 0.0)
            box('gate', cx, L / 2 + 0.008, 0.34, 4.4, L, 1.84, metal, 0.0)
            box('spacer', cx, L + 0.13, 0.34, 4.4, 0.26, 1.75, side, 0.03)
        else:
            rod('foot', rect(1.7, 0, 0.34), (cx, 0, 0), back, si, 0)
            for s in (-1, 1):
                box('trench', cx + s * 1.05, back / 2 - 0.001, 0.0, 0.4, back, 0.34, glass, 0.0)
            box('gate', cx, L / 2 + 0.008, 0.34, 4.4, L, 1.84, metal, 0.0)
            for z in (0.62, 1.12, 1.62):
                rod('skin', rect(1.86, z - 0.08, z + 0.28), (cx, 0.004, 0), L, skin, 0.07)
                rod('channel', rect(1.7, z, z + 0.2), (cx, 0, 0), back - 1.9, channel, 0.05)
            box('spacer', cx, L + 0.13, 0.34, 4.4, 0.26, 1.75, side, 0.03)
            box('grown', cx, L + 1.5, 0.34, 2.0, 1.9, 1.62, grown, 0.22, 4)
    studio(1.4, (0, 0, 0.5), floor=False, front=600, power=0.8)
    lamp((-9, -15, 4), (12, 6), 1100, (1, 0.97, 0.94), (0, 0, 0.8))
    camera((0, 0.6, 0.72), 17.6, 13, 24, 25, blur=1.4)
    save(out(f'{folder}/shapes', (1600, 760), 96), f'{folder}/shapes')


# ------------------------------------------------------------------- the wafer
def dies(w, h, radius=147):
    """Corners (mm, from the middle) of the chips that lie wholly on the wafer. The same rule stands in fab.ts."""
    n, m = int(radius // w) + 1, int(radius // h) + 1
    return [(i * w, j * h) for j in range(-m, m) for i in range(-n, n)
            if max(math.hypot(x, y) for x in (i * w, (i + 1) * w) for y in (j * h, (j + 1) * h)) <= radius]


CHIPS = {'100': (10, 10), '200': (14, 14), '400': (20, 20), '800': (25, 32)}


def fans(px):
    """The colours that fine lines throw: they change with the angle, and faster towards the rim."""
    y, x = np.mgrid[0:px, 0:px] / px * 2 - 1
    r = np.hypot(x, y)
    a = np.arctan2(y, x)
    t = 0.9 * r + 0.22 * np.sin(2 * a + 0.7) + 0.12 * x
    band = 0.5 + 0.5 * np.cos(2 * np.pi * (t[..., None] * 1.7 + np.array([0.0, 0.33, 0.63])))
    fan = np.clip(np.cos(2 * (a - 0.62)), 0, 1) ** 3 + 0.7 * np.clip(np.cos(2 * (a + 0.95)), 0, 1) ** 6
    return band.astype(np.float32), (0.25 + 0.75 * np.clip(fan, 0, 1) * np.clip(r * 1.5, 0, 1)).astype(np.float32)


def wafer(folder):
    from models_package import CHIP
    from scipy.ndimage import zoom
    px = 3000
    band, fan = fans(px)
    tile, _, _ = face((10, 10), CHIP, 512)
    y, x = (np.mgrid[0:px, 0:px] / px - 0.5) * 300
    for name, (w, h) in CHIPS.items():
        if not missing(folder, f'wafer-{name}'):
            continue
        reset(64)
        u, v = np.mod(x, w) / w, np.mod(y, h) / h
        col = tile[(v * 511).astype(int), (u * 511).astype(int)]
        street = (np.minimum(u, 1 - u) * w < 0.35) | (np.minimum(v, 1 - v) * h < 0.35)
        col = 0.13 + 0.42 * col + 0.42 * band * fan[..., None]
        col[street] = (0.5, 0.5, 0.52)
        plain = np.hypot(x, y) > 147
        col[plain] = (0.40, 0.41, 0.44)
        ro = np.where(street | plain, 0.14, 0.3).astype(np.float32)
        top = maps('wafer', np.clip(col, 0, 1).astype(np.float32), ro, 0.9, None, 0.0, coat=0.25)
        turned('wafer', [(14.85, 0), (15, 0.04), (14.96, 0.076), (0, 0.0765)], (0, 0, 0), mat('rim', (0.3, 0.31, 0.34), 0.2, 0.9), 256)
        bpy.ops.mesh.primitive_circle_add(vertices=256, radius=14.95, fill_type='NGON', location=(0, 0, 0.078))
        o = bpy.context.object
        uv = o.data.uv_layers.new()
        for l in o.data.loops:
            c = o.data.vertices[l.vertex_index].co
            uv.data[l.index].uv = (c.x / 30 + 0.5, c.y / 30 + 0.5)
        o.data.materials.append(top)
        studio(2.4, (0, 0, 0), floor=False, front=900, power=0.75)
        bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.16, 0.17, 0.19, 1)
        lamp((3, 5, 34), (26, 9), 3000, (1, 0.98, 0.95))
        cam = camera((0, 0, 0), 60, 0, 90, 30)
        cam.data.type, cam.data.ortho_scale = 'ORTHO', 31
        im = out(f'{folder}/wafer-{name}', (1200, 1200), 64, clear=True)
        save(im, f'{folder}/wafer-{name}')


# ------------------------------------------------------------- from sand to chip
def sand(folder):
    if not missing(folder, 'sand'):
        return
    reset(96)
    rng = np.random.default_rng(5)
    # A dish of quartz sand: a heap, and grains on it.
    clay = mat('dish', (0.10, 0.10, 0.11), 0.4, coat=0.4)
    turned('dish', [(0.5, 0), (0.95, 0.12), (1.2, 0.34), (1.16, 0.36), (0.9, 0.17), (0, 0.1)], (-4.3, -1.0, 0), clay, 96)
    grain = [mat(f'g{i}', c, 0.35, spec=0.6) for i, c in enumerate([(0.75, 0.62, 0.44), (0.86, 0.78, 0.64), (0.6, 0.45, 0.3), (0.92, 0.88, 0.8)])]
    turned('heap', [(1.02, 0.2), (0.7, 0.42), (0.35, 0.62), (0.1, 0.71), (0, 0.72)], (-4.3, -1.0, 0), grain[0], 64)
    for g, m in enumerate(grain):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.021)
        o = bpy.context.object
        o.data.materials.append(m)
        spots = []
        for _ in range(2600):
            r, a = 1.04 * math.sqrt(rng.random()), rng.random() * 6.2832
            z = np.interp(r, [0, 0.1, 0.35, 0.7, 1.04], [0.72, 0.71, 0.62, 0.42, 0.2])
            spots.append((-4.3 + r * math.cos(a), -1.0 + r * math.sin(a), z + 0.012 * rng.random(), rng.random() * 3))
        many(f'grain{g}', o, spots)
    # The crystal: drawn from the melt, so it has a thin neck, a shoulder and a slightly wavy side.
    crystal = mat('crystal', (0.36, 0.38, 0.42), 0.2, 1, grain=0.006, scale=5, spread=0.06)
    side = [(0, -0.6), (0.4, -0.35), (1.0, 0.1), (1.42, 0.55), (1.5, 0.85)]
    side += [(1.5 + 0.0022 * math.sin(i * 1.9) + 0.004 * math.sin(i * 0.43), 0.85 + i * 0.06) for i in range(1, 104)]
    side += [(1.42, 7.4), (1.05, 7.75), (0.55, 7.98), (0.16, 8.1), (0.09, 8.3), (0.09, 9.0), (0, 9.0)]
    o = turned('crystal', side, (-3.4, 2.5, 1.62), crystal, 160, axis='X')
    o.rotation_euler = (0, math.pi / 2, math.radians(7))
    black = mat('rubber', (0.02, 0.02, 0.022), 0.6, grain=0.002, scale=30)
    for x in (-1.6, 2.6):
        box('cradle', x, 2.5 + (x + 3.4) * 0.123, 0, 0.5, 2.5, 0.42, black, 0.05, 3)
    # A finished wafer leaning on a small stand.
    from models_package import CHIP
    px = 2400
    band, fan = fans(px)
    tile, ro, he = face((10, 10), CHIP, 400)
    y, x = (np.mgrid[0:px, 0:px] / px - 0.5) * 300
    u, v = np.mod(x, 12) / 12, np.mod(y, 12) / 12
    col = 0.26 + 0.45 * tile[(v * 399).astype(int), (u * 399).astype(int)] + 0.6 * band * fan[..., None]
    col[(np.minimum(u, 1 - u) < 0.03) | (np.minimum(v, 1 - v) < 0.03)] = (0.6, 0.6, 0.62)
    top = maps('wafer', np.clip(col, 0, 1).astype(np.float32), 0.22, 0.9, None, 0.0, coat=0.3)
    hang = bpy.data.objects.new('hang', None)
    bpy.context.collection.objects.link(hang)
    hang.location, hang.rotation_euler = (1.0, -0.55, 1.5), (math.radians(66), 0, math.radians(-14))
    turned('disc', [(1.49, -0.004), (1.5, 0), (1.49, 0.004), (0, 0.004)], (0, 0, 0), mat('rim', (0.4, 0.41, 0.44), 0.16, 1), 200, hang)
    bpy.ops.mesh.primitive_circle_add(vertices=200, radius=1.485, fill_type='NGON', location=(0, 0, 0.0055))
    o = bpy.context.object
    o.parent = hang
    uv = o.data.uv_layers.new()
    for l in o.data.loops:
        c = o.data.vertices[l.vertex_index].co
        uv.data[l.index].uv = (c.x / 3 + 0.5, c.y / 3 + 0.5)
    o.data.materials.append(top)
    box('stand', 1.05, -0.62, 0, 1.5, 0.5, 0.12, black, 0.03, 3)
    # And one chip in its package, close to the reader.
    from models_package import package
    spot = hung(0.095, (3.65, -1.75, 0.03))
    spot.rotation_euler = (0, 0, math.radians(18))
    package(spot)
    import plates
    plates.unit = 1.0
    studio(1.0, front=900, power=1.25)
    camera((-0.25, 0.2, 0.95), 15.6, -4, 21, 33, blur=0.7)
    save(out(f'{folder}/sand', (1600, 1000), 128), f'{folder}/sand')


# ------------------------------------------------------------- the light machine
def ray(name, a, b, wa, wb, deep, material):
    """Light between two places in the plane of the picture: wide wa at one end and wb at the other."""
    a, b = Vector((a[0], 0, a[1])), Vector((b[0], 0, b[1]))
    n = (b - a).cross(Vector((0, 1, 0))).normalized()
    bm = bmesh.new()
    v = [bm.verts.new(p + n * s * w / 2 + Vector((0, t * deep * w / 2, 0))) for p, w in ((a, wa), (b, wb)) for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    for f in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)):
        bm.faces.new([v[i] for i in f])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    me.materials.append(material)
    bpy.context.collection.objects.link(o)
    return o


PATH = [(-5.3, -1.3), (-2.7, 1.5), (-1.1, -1.5), (0.7, 3.05), (2.0, -1.0), (3.3, 1.9), (4.6, -2.75)]
BEAM = [1.5, 1.5, 1.3, 0.95, 1.05, 0.9, 0.24]


def euv(folder):
    if not missing(folder, 'euv'):
        return
    reset(128)
    steel = mat('steel', (0.30, 0.31, 0.33), 0.34, 1, grain=0.003, scale=16, spread=0.08, brushed=8)
    dark = mat('dark', (0.055, 0.058, 0.065), 0.45, 0.6, grain=0.003, scale=20)
    mirror = mat('mirror', (0.72, 0.74, 0.80), 0.05, 1)
    light = shine('light', (0.42, 0.25, 1.0), 1.7, 0.17)
    # The wall of the vacuum chamber behind, with ribs and bolts.
    box('wall', 0, 2.4, -9, 34, 0.4, 18, mat('wall', (0.10, 0.105, 0.115), 0.42, 0.7, grain=0.003, scale=9, spread=0.08), 0.02)
    for x in (-11.9, -7.9, -3.9, 0.1, 4.1, 8.1, 12.1):
        box('rib', x, 2.1, -9, 0.26, 0.3, 18, steel, 0.04, 3)
        for z in range(-7, 6):
            turned('bolt', [(0.09, 0), (0.09, 0.07), (0.06, 0.1), (0, 0.1)], (x, 1.95, z + 0.4), steel, 6, axis='Y')
    # Every mirror stands so that it halves the angle between the light that comes and the light that goes.
    for i in range(1, len(PATH) - 1):
        p, a, b = (Vector((q[0], 0, q[1])) for q in (PATH[i], PATH[i - 1], PATH[i + 1]))
        n = ((a - p).normalized() + (b - p).normalized()).normalized()
        w = BEAM[i] * 1.75
        hang = bpy.data.objects.new('hang', None)
        bpy.context.collection.objects.link(hang)
        hang.location = p
        hang.rotation_euler = n.to_track_quat('Z', 'Y').to_euler()
        if i == 3:
            box('mask', 0, 0, -0.14, w * 1.5, 1.7, 0.13, dark, 0.02, 2, parent=hang)
            for k in range(9):
                box('line', (k - 4) * 0.2, 0, -0.012, 0.09, 1.2, 0.012, mirror, 0, parent=hang)
            box('holder', 0, 0, -0.5, w * 1.9, 2.1, 0.35, steel, 0.05, 3, parent=hang)
        else:
            turned('glass', [(w * 0.55, -0.34), (w * 0.62, -0.30), (w * 0.62, -0.03), (w * 0.6, 0.0), (w * 0.3, -0.025), (0, -0.035)], (0, 0, 0), mirror, 96, hang)
            turned('back', [(w * 0.5, -0.62), (w * 0.5, -0.33), (0, -0.33)], (0, 0, 0), dark, 64, hang)
    for (a, b, wa, wb) in zip(PATH[1:], PATH[2:], BEAM[1:], BEAM[2:]):
        ray('light', a, b, wa, wb, 0.9, light)
    # The source: drops of tin fall, a laser hits one, and a dish gathers the light.
    px, pz = PATH[0]
    d = (Vector((PATH[1][0], 0, PATH[1][1])) - Vector((px, 0, pz))).normalized()
    hang = bpy.data.objects.new('dish', None)
    bpy.context.collection.objects.link(hang)
    hang.location = Vector((px, 0, pz)) - d * 1.5
    hang.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    r = lambda t: (t, 0.16 * t * t)
    turned('dish', [r(0.24)] + [r(0.24 + i * 0.115) for i in range(1, 14)] + [(1.78, 0.44), (1.0, -0.02), (0.24, -0.2), r(0.24)], (0, 0, 0), mirror, 128, hang)
    ray('light', (px - d.x * 1.3, pz - d.z * 1.3), PATH[1], 2.5, BEAM[1], 0.9, light)
    fire = glow('fire', (0.80, 0.62, 1.0), 60)
    turned('plasma', [(0, -0.13), (0.09, -0.09), (0.13, 0), (0.09, 0.09), (0, 0.13)], (px, 0, pz), fire, 32)
    q = bpy.data.lights.new('spark', 'POINT')
    q.energy, q.color, q.shadow_soft_size = 260, (0.66, 0.5, 1), 0.15
    o = bpy.data.objects.new('spark', q)
    o.location = (px, -0.35, pz)
    bpy.context.collection.objects.link(o)
    tin = mat('tin', (0.80, 0.80, 0.80), 0.12, 1)
    for i in range(1, 9):
        turned('drop', [(0, -0.075), (0.05, -0.055), (0.075, 0), (0.05, 0.055), (0, 0.075)], (px, 0, pz + i * 0.42), tin, 24)
    turned('nozzle', [(0.05, 0), (0.12, 0.1), (0.3, 0.45), (0.3, 1.5), (0, 1.5)], (px, 0, pz + 3.65), steel, 48)
    red = shine('laser', (1.0, 0.13, 0.03), 5, 0.55)
    ray('laser', (px - d.x * 4.2, pz - d.z * 4.2), (px, pz), 0.3, 0.07, 1, red)
    # The wafer on its table.
    wx, wz = PATH[-1]
    box('table', wx, 0, wz - 1.0, 4.6, 3.6, 0.6, steel, 0.06, 3)
    box('chuck', wx, 0, wz - 0.4, 3.7, 3.4, 0.3, dark, 0.05, 3)
    pxs = 1600
    band, fan = fans(pxs)
    gy, gx = np.mgrid[0:pxs, 0:pxs] / pxs
    col = 0.25 + 0.6 * band * fan[..., None]
    col[(np.mod(gx, 1 / 14) < 0.004) | (np.mod(gy, 1 / 14) < 0.004)] = 0.6
    turned('wafer', [(1.6, 0), (1.62, 0.02), (1.6, 0.04), (0, 0.04)], (wx, 0, wz - 0.095), mat('rim', (0.35, 0.36, 0.4), 0.15, 1), 128)
    bpy.ops.mesh.primitive_circle_add(vertices=128, radius=1.6, fill_type='NGON', location=(wx, 0, wz - 0.054))
    o = bpy.context.object
    uv = o.data.uv_layers.new()
    for l in o.data.loops:
        c = o.data.vertices[l.vertex_index].co
        uv.data[l.index].uv = (c.x / 3.2 + 0.5, c.y / 3.2 + 0.5)
    o.data.materials.append(maps('wafer', np.clip(col, 0, 1).astype(np.float32), 0.2, 0.9, None, 0.0, coat=0.3))
    studio(1.1, (0, 0, 0), floor=False, front=900, power=0.55)
    lamp((0, -14, 5), (14, 5), 700)
    camera((-0.5, 0, 0.35), 21.8, 7, 7, 25, blur=1.1)
    save(out(f'{folder}/euv', (1600, 1000), 128), f'{folder}/euv')


# ------------------------------------------------------- several chips in one house
def stack(folder):
    if not missing(folder, 'stack'):
        return
    reset(96)
    from models_package import carrier_maps
    c, h, m = carrier_maps()
    lac = maps('carrier', c, 0.32, m, h, 0.006, coat=0.5)
    edge = mat('edge', (0.10, 0.09, 0.045), 0.7, grain=0.004, scale=30)
    box('base', 0, 0, 0, 10.4, 8.4, 0.42, edge, 0.02, corner=0.12, top=lac)
    tin = mat('tin', (0.72, 0.72, 0.70), 0.28, 1, grain=0.004, scale=12)
    ball = turned('ball', [(0.0, -0.17), (0.09, -0.15), (0.16, -0.08), (0.17, 0), (0.15, 0.08), (0.1, 0.12)], (0, 0, 0), tin, 20)
    many('ball', ball, [((i - 12.5) * 0.4, (j - 10) * 0.4, -0.1) for i in range(26) for j in range(21) if i in (0, 1, 24, 25) or j in (0, 1, 19, 20)])
    wall = mat('silicon', (0.17, 0.17, 0.19), 0.12, 0.9)
    copper = mat('copper', (0.86, 0.42, 0.2), 0.3, 0.8)

    def die(name, x, y, z, w, d, blocks, t=0.16, px=1800):
        col, ro, he = face((w, d), blocks, px)
        box(name, x, y, z, w, d, t, wall, 0.008, 2, top=maps(name, col, ro, 0.82, he, 0.002, coat=0.5))

    def posts(x, y, z0, z1, w, d, n, k, r=0.022):
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=z1 - z0, vertices=10)
        o = bpy.context.object
        o.data.materials.append(copper)
        many('post', o, [(x + ((i + 0.5) / n - 0.5) * w, y + ((j + 0.5) / k - 0.5) * d, (z0 + z1) / 2) for i in range(n) for j in range(k)])
    # A plate of silicon that only carries wires, floating over the carrier on its bumps.
    z = 0.95
    posts(0, 0, 0.42, z, 8.0, 5.9, 21, 15, 0.05)
    g = np.full((1300, 1800, 3), (0.20, 0.20, 0.23), np.float32)
    rng = np.random.default_rng(4)
    for i in range(1500):
        x0, y0, n = rng.integers(0, 1700), rng.integers(4, 1290), rng.integers(40, 420)
        g[y0:y0 + 2, x0:x0 + n] = (0.62, 0.36, 0.2)
    box('plate', 0, 0, z, 8.4, 6.2, 0.14, wall, 0.008, 2, top=maps('plate', g, 0.24, 0.85, None, 0.0, coat=0.4))
    z += 0.14
    cores = lambda w, d: [((i - 1.5) * w * 0.235, s * d * 0.3, w * 0.22, d * 0.36, 'logic', 'big') for i in range(4) for s in (-1, 1)] + [(0, 0, w * 0.94, d * 0.2, 'sram', 'sram')]
    up = z + 0.13
    for n, x in enumerate((-1.18, 1.18)):
        posts(x, 1.0, z, up, 2.1, 2.9, 26, 34, 0.018)
        die(f'cores{n}', x, 1.0, up, 2.2, 3.1, cores(2.2, 3.1))
    posts(0, -1.75, z, up, 4.4, 1.7, 44, 18, 0.018)
    die('io', 0, -1.75, up, 4.56, 1.9, [(-1.5, 0, 1.4, 1.7, 'analog', 'io'), (0, 0.2, 1.4, 1.3, 'logic', 'fabric'), (0, -0.7, 1.4, 0.35, 'sram', 'sram'), (1.5, 0, 1.4, 1.7, 'analog', 'media')])
    # The cache that lies on the right one, lifted.
    top = up + 0.16
    lift = top + 1.15
    posts(1.18, 1.0, top, lift, 1.5, 0.9, 12, 6, 0.008)
    die('cache', 1.18, 1.0, lift, 1.9, 1.3, [((i - 2.5) * 0.3, s * 0.3, 0.27, 0.52, 'sram', 'sram') for i in range(6) for s in (-1, 1)], 0.1)
    # Memory: eight thin chips on a base chip, four times.
    black = mat('epoxy', (0.02, 0.02, 0.022), 0.5, grain=0.002, scale=55)
    thin = mat('thin', (0.30, 0.31, 0.35), 0.16, 0.85)
    for sx in (-1, 1):
        for y in (1.55, -1.3):
            posts(sx * 3.3, y, z, up, 1.3, 2.2, 22, 34, 0.018)
            for k in range(9):
                box('ram', sx * 3.3, y, up + k * 0.092, 1.42 if k else 1.5, 2.36 if k else 2.46, 0.066, thin if k else wall, 0.004, 1)
                if k:
                    box('glue', sx * 3.3, y, up + k * 0.092 - 0.026, 1.38, 2.3, 0.027, black, 0)
    clay = mat('ceramic', (0.23, 0.14, 0.085), 0.45, grain=0.002, scale=20)
    for i in range(20):
        for s in (-1, 1):
            box('cap', -4.4 + i * 0.46, s * 3.72, 0.42, 0.13, 0.15, 0.12, clay, 0.012, 2)
            for e in (-1, 1):
                box('end', -4.4 + i * 0.46, s * 3.72 + e * 0.1, 0.418, 0.134, 0.07, 0.125, tin, 0.014, 2)
    studio(1.15, (0, 0, -0.3), front=500, power=0.9)
    camera((0, 0.05, 0.95), 19.2, -28, 36, 30, blur=0.8)
    save(out(f'{folder}/stack', (1440, 1080), 96), f'{folder}/stack')


JOBS = {'print': prints, 'shapes': shapes, 'wafer': wafer, 'sand': sand, 'euv': euv, 'stack': stack}

if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for n in sys.argv[2:]:
        JOBS[n](sys.argv[1])
