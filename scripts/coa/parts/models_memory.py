"""Memory and disks: what chapters 8 and 10 show. The scenes are shot by memory.py."""
import math

from kit import box, cyl, many, mat, poly, slab, text
from models import cap, chip, dip


def tube(x, y, z, r, wall, h, m):
    """A glass with a floor: turned from its outline."""
    import bpy
    from kit import put
    prof = [(0, 0), (r - 0.05, 0), (r, 0.05), (r, h), (r - wall / 2, h + 0.02), (r - wall, h), (r - wall, wall * 1.6), (0, wall * 1.6)]
    n = 72
    vs, fs = [], []
    for i in range(n):
        a = 2 * math.pi * i / n
        vs += [(x + p * math.cos(a), y + p * math.sin(a), z + q) for p, q in prof]
    k = len(prof)
    for i in range(n):
        j = (i + 1) % n
        fs += [(i * k + t, j * k + t, j * k + t + 1, i * k + t + 1) for t in range(k - 1)]
    me = bpy.data.meshes.new("tube")
    me.from_pydata(vs, [], fs)
    me.validate()
    o = bpy.data.objects.new("tube", me)
    bpy.context.collection.objects.link(o)
    for p in me.polygons:
        p.use_smooth = True
    return put(o, m)


BITS = (1, 0, 1, 1, 0, 1)


def glasses(level):
    """Six glasses in a row, 2.4 apart; those that stand for a 1 are filled up to `level`."""
    glass = mat("clear", color=(0.75, 0.85, 0.92), rough=0.04, coat=1, alpha=0.16)
    water = mat("water", color=(0.04, 0.3, 0.75), rough=0.12, coat=0.6, alpha=0.82, emit=0.25)
    for i, b in enumerate(BITS):
        x = i * 2.4
        tube(x, 0, 0, 0.85, 0.07, 2.6, glass)
        if b and level > 0:
            cyl(x, 0, 0.12, 0.775, 2.3 * level, water, 0.02, v=72)


def cells(nx=7, ny=4):
    """DRAM cells cut open: tall capacitors on their transistors, word lines across, bit lines along."""
    tung = mat("tungsten", color=(0.5, 0.34, 0.1), rough=0.32, metal=1, spread=0.06)
    bit = mat("bitline", color=(0.75, 0.33, 0.17), rough=0.28, metal=1, spread=0.06)
    si = mat("silicon", color=(0.09, 0.1, 0.125), rough=0.3, coat=0.3, grain=0.03, scale=20)
    oxide = mat("oxide", color=(0.17, 0.2, 0.25), rough=0.5, grain=0.04, scale=30)
    shell = mat("shell", color=(0.5, 0.53, 0.58), rough=0.42, metal=0.55, spread=0.08)
    slab(-0.8, -0.9, 0, nx + 0.6, ny + 0.8, 0.7, si, 0.08, 0.03)
    slab(-0.8, -0.9, 0.7, nx + 0.6, ny + 0.8, 0.1, oxide, 0.08, 0.01)
    for i in range(nx):
        box(i - 0.38, -0.9, 0.8, 0.2, ny + 0.8, 0.34, tung, 0.03)
    for j in range(ny):
        box(-0.8, j - 0.34, 1.28, nx + 0.6, 0.16, 0.2, bit, 0.03)
    for i in range(nx):
        for j in range(ny):
            cyl(i + 0.05, j + 0.14, 0.8, 0.11, 0.95, "steel", 0.02, v=32)
            # The front row is cut open: the store is a cup with a core.
            cyl(i + 0.05, j + 0.14, 1.7, 0.31, 3.2, shell, 0.05, v=48)
            cyl(i + 0.05, j + 0.14, 4.88, 0.2, 0.05, "black", 0.01, v=48)


def letterboxes(cols=4, rows=4):
    """A wall of metal letterboxes, each 3 x 2, seen from the front (the wall stands on y = 0)."""
    door = mat("door", color=(0.3, 0.32, 0.35), rough=0.36, metal=0.85, grain=0.05, scale=90, spread=0.07)
    frame = mat("frame", color=(0.075, 0.08, 0.09), rough=0.45, metal=0.7, grain=0.05, scale=90)
    # Seen from above: the plan of the wall lies on the table.
    slab(-0.35, -0.35, 0, cols * 3 + 0.7, rows * 2 + 0.7, 0.3, frame, 0.15, 0.05)
    for c in range(cols):
        for r in range(rows):
            x, y = c * 3 + 0.1, r * 2 + 0.1
            slab(x, y, 0.3, 2.8, 1.8, 0.16, door, 0.08, 0.05)
            slab(x + 0.35, y + 1.28, 0.45, 2.1, 0.24, 0.03, "black", 0.1, 0.01)
            slab(x + 0.3, y + 1.5, 0.455, 2.2, 0.07, 0.07, "steel", 0.03, 0.02)
            cyl(x + 2.42, y + 0.4, 0.44, 0.15, 0.06, "steel", 0.03)
            box(x + 2.4, y + 0.3, 0.5, 0.04, 0.2, 0.01, "black", 0)


def drive(arm=False, case=True):
    """The hard disk of models.disk from above, its arm apart so that a figure can turn it."""
    import kit
    w, d, h = 10.1, 14.7, 2.0
    cx, cy = w / 2, d - 4.95
    px, py = w - 2.0, 3.1
    if case:
        slab(0, 0, 0, w, d, 0.5, "alu", 0.35, 0.06)
        ring = slab(0, 0, 0.5, w, d, h - 0.5, "alu", 0.35, 0.06)
        well = cyl(cx, cy, 0.55, 4.78, 3, "alu", 0)
        room = slab(0.5, 0.55, 0.55, w - 1.0, 6.2, 3, "alu", 0.5, 0)
        for c in (well, room):
            b = ring.modifiers.new("cut", "BOOLEAN")
            b.object, b.operation, b.solver = c, "DIFFERENCE", "EXACT"
            c.hide_render = True
        platter = kit.mat("platter", color=(0.6, 0.62, 0.66), rough=0.27, metal=1, aniso=0.85)
        cyl(cx, cy, 1.37, 4.7, 0.1, platter, 0.02, v=240)
        cyl(cx, cy, 0.6, 1.3, 1.05, "steel", 0.06, v=96)
        cyl(cx, cy, 1.55, 1.25, 0.14, "alu", 0.05, v=96)
        for a in range(6):
            u, v = cx + 0.92 * math.cos(a * math.pi / 3), cy + 0.92 * math.sin(a * math.pi / 3)
            cyl(u, v, 1.68, 0.17, 0.05, "steel", 0.02)
            cyl(u, v, 1.7, 0.08, 0.04, "black", 0, v=6)
        slab(px - 2.2, 0.75, 0.6, 3.6, 1.9, 0.5, "steel", 0.4, 0.06)
        cyl(px, py, 0.6, 0.75, 0.5, "alu-dark", 0.05)
        slab(0.9, 0.9, 0.56, 3.4, 3.6, 0.1, "pcb-green", 0.2, 0.01)
        chip(1.4, 1.5, 0.66, 1.3, 1.3)
        for k in range(5):
            cap(3.1, 1.2 + k * 0.4, 0.66, s=1.6)
        for u, v in ((0.32, 0.32), (w - 0.32, 0.32), (0.32, d - 0.32), (w - 0.32, d - 0.32), (0.32, 6.0)):
            cyl(u, v, h - 0.02, 0.13, 0.05, "steel", 0.02)
            cyl(u, v, h + 0.02, 0.06, 0.02, "black", 0, v=6)
    if arm:
        # It points straight up in the picture; disk.ts turns it.
        L = 5.8
        at = lambda u, v: (px + v, py + u)
        ring = lambda pts: pts[::-1]
        poly(ring([at(0, -0.6), at(L * 0.55, -0.28), at(L * 0.96, -0.09), at(L * 0.96, 0.09), at(L * 0.55, 0.28), at(0, 0.6)][::-1])[::-1], 1.72, 0.1, "steel", 0.02)
        box(px - 0.13, py + L - 0.3, 1.66, 0.26, 0.34, 0.08, "black", 0.01)
        cyl(px, py, 1.2, 0.62, 0.66, "steel", 0.05)
        cyl(px, py, 1.85, 0.36, 0.06, "alu", 0.02)
        poly([at(-0.3, -0.65), at(-1.7, -1.1), at(-2.0, 0), at(-1.7, 1.1), at(-0.3, 0.65)], 1.5, 0.16, "copper", 0.03)
    return w, d


def stack(track, n=4, gap=1.7):
    """n platters pulled apart, their arms like a comb, and one track of every surface lit: a cylinder."""
    lit = mat("lit", color=(1, 0.5, 0.06), rough=0.4, emit=3.2)
    platter = mat("platter", color=(0.5, 0.52, 0.56), rough=0.22, metal=1, aniso=0.6)
    r = {0: 4.4, 1: 3.3, 2: 2.2}[track]
    cyl(0, 0, 0, 1.0, (n - 1) * gap + 1.6, "steel", 0.06, v=96)
    px, py = 6.4, -3.6
    D = math.hypot(px, py)
    L = 5.6
    turn = math.acos((L * L + D * D - r * r) / (2 * L * D))
    a = math.atan2(-py, -px) + turn
    rot = lambda u, v: (px + u * math.cos(a) - v * math.sin(a), py + u * math.sin(a) + v * math.cos(a))
    cyl(px, py, 0, 0.55, (n - 1) * gap + 1.8, "alu", 0.05)
    for k in range(n):
        z = 0.6 + k * gap
        cyl(0, 0, z, 4.7, 0.12, platter, 0.02, v=240)
        for zz in (z + 0.1201, z - 0.0121):
            pts = [(r * math.cos(t * math.pi / 90), r * math.sin(t * math.pi / 90)) for t in range(180)]
            hoop(r, 0.09, zz, 0.012, lit)
        for s in (1, -1):
            zz = z + 0.06 + s * 0.3 - 0.04
            poly([rot(0, -0.42), rot(L * 0.97, -0.09), rot(L * 0.97, 0.09), rot(0, 0.42)], zz, 0.07, "steel", 0.01)
            poly([rot(L * 0.95, -0.14), rot(L * 1.02, -0.14), rot(L * 1.02, 0.14), rot(L * 0.95, 0.14)], z + 0.06 + s * 0.17 - 0.05, 0.12, "black", 0.01)


def hoop(r, w, z, h, m, x=0.0, y=0.0):
    n = 180
    for i in range(0, n, 3):
        a, b = 2 * math.pi * i / n, 2 * math.pi * (i + 3.02) / n
        poly([(x + q * math.cos(t), y + q * math.sin(t)) for q, t in ((r - w / 2, a), (r + w / 2, a), (r + w / 2, b), (r - w / 2, b))], z, h, m)


def rom(x=0.0, y=0.0):
    """An EPROM: the window through which ultraviolet light empties it."""
    dip(x, y, 0, ("", ""), 14)
    w = 14 * 0.254 + 0.15
    cyl(x + w / 2, y + 0.4, 0.47, 0.3, 0.035, "ceramic", 0.01)
    cyl(x + w / 2, y + 0.4, 0.49, 0.26, 0.03, mat("quartz", color=(0.5, 0.55, 0.62), rough=0.03, coat=1), 0.005)
    box(x + w / 2 - 0.13, y + 0.29, 0.515, 0.26, 0.22, 0.012, mat("die", color=(0.42, 0.33, 0.5), rough=0.2, metal=0.8), 0.003)
    for i in range(4):
        box(x + w / 2 - 0.12, y + 0.31 + i * 0.048, 0.527, 0.24, 0.022, 0.003, "gold", 0)


def crumple(x, y, z, r, m, seed):
    """A piece of washing: a flat ball pushed in and out by noise."""
    import bpy
    from kit import put
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=r, location=(x, y, z))
    o = bpy.context.object
    o.scale, o.rotation_euler = (1.1, 0.85, 0.22), (0, 0, seed * 1.3)
    for size, much in ((0.9, 0.9), (0.3, 0.32)):
        t = bpy.data.textures.new("folds", "CLOUDS")
        t.noise_scale = size
        d = o.modifiers.new("folds", "DISPLACE")
        d.texture, d.strength, d.texture_coords = t, much, "GLOBAL"
    for p in o.data.polygons:
        p.use_smooth = True
    return put(o, m)


def washers(n=4):
    """Front-loading washing machines side by side, each 6 wide and 8 high, seen from the front (their fronts lie on the table)."""
    white = mat("enamel", color=(0.62, 0.64, 0.66), rough=0.32, coat=0.4, grain=0.02, scale=40)
    dark = mat("drum", color=(0.03, 0.035, 0.04), rough=0.4)
    glass = mat("door-glass", color=(0.1, 0.16, 0.22), rough=0.06, coat=1, alpha=0.45)
    cloth = [mat(f"cloth{i}", color=c, rough=0.9, grain=0.5, scale=60) for i, c in enumerate(((0.55, 0.12, 0.1), (0.08, 0.2, 0.5), (0.7, 0.62, 0.42), (0.75, 0.76, 0.78)))]
    for i in range(n):
        x = i * 6.6
        slab(x, 0, 0, 6, 8, 1.2, white, 0.25, 0.1)
        slab(x + 0.25, 6.75, 1.2, 1.9, 0.95, 0.08, white, 0.08, 0.04)
        cyl(x + 3.1, 7.22, 1.2, 0.42, 0.28, "steel", 0.06)
        box(x + 3.07, 7.3, 1.48, 0.06, 0.3, 0.02, "black", 0)
        slab(x + 4.0, 6.95, 1.2, 1.6, 0.6, 0.05, "black", 0.08, 0.01)
        cyl(x + 3, 3.5, 1.2, 2.45, 0.3, "steel", 0.1, v=128)
        cyl(x + 3, 3.5, 1.42, 2.0, 0.1, dark, 0.02, v=128)
        for k in range(9):
            a = k * 2.4 + i
            r = 0.3 + 0.095 * k
            crumple(x + 3 + r * math.cos(a), 3.1 + r * math.sin(a) * 0.75, 1.45, 0.72 + 0.1 * (k % 3), cloth[(k + i) % 4], k + 9 * i)
        cyl(x + 3, 3.5, 1.72, 2.0, 0.06, glass, 0.03, v=128)
        slab(x + 5.1, 3.1, 1.45, 0.3, 0.8, 0.2, "steel", 0.1, 0.05)


def books():
    """Three books on a desk, a shelf of thirty, and the end of a library wall: the same thing three times, ten times more each."""
    import random
    rnd = random.Random(4)
    paint = [mat(f"cover{i}", color=c, rough=0.55, grain=0.06, scale=30) for i, c in enumerate(((0.13, 0.025, 0.02), (0.02, 0.04, 0.09), (0.025, 0.065, 0.045), (0.17, 0.115, 0.05), (0.05, 0.05, 0.055), (0.26, 0.24, 0.19), (0.075, 0.035, 0.05), (0.09, 0.055, 0.03)))]
    wood = mat("wood", color=(0.085, 0.04, 0.017), rough=0.45, coat=0.2, grain=0.14, scale=9)
    paper = mat("paper", color=(0.72, 0.68, 0.58), rough=0.8)

    def row(x, y, w, h, thin):
        u = x
        while u < x + w - thin * 0.6:
            t = thin * rnd.uniform(0.75, 1.35)
            t = min(t, x + w - u)
            k = h * rnd.uniform(0.78, 0.98)
            m = rnd.choice(paint)
            slab(u, y, 0.2, t * 0.94, k, 1.0 + rnd.uniform(0, 0.2), m, t * 0.09, t * 0.05)
            if rnd.random() < 0.6:
                box(u + t * 0.12, y + k * 0.74, 1.1, t * 0.7, k * 0.025, 0.12, "gold", 0)
                box(u + t * 0.12, y + k * 0.2, 1.1, t * 0.7, k * 0.025, 0.12, "gold", 0)
            u += t
    # the desk: three books lying on a mat, one of them open
    slab(0, 0, 0, 7.4, 8, 0.2, wood, 0.15, 0.05)
    slab(0.8, 3.6, 0.2, 2.8, 3.6, 0.35, paper, 0.06, 0.12)
    slab(3.62, 3.6, 0.2, 2.8, 3.6, 0.35, paper, 0.06, 0.12)
    for s in (1.05, 3.9):
        for k in range(11):
            box(s, 4.0 + k * 0.27, 0.556, 2.2 * rnd.uniform(0.75, 1), 0.05, 0.004, "black", 0)
    slab(0.9, 0.6, 0.2, 2.5, 2.4, 0.45, paint[0], 0.08, 0.06)
    slab(4.0, 0.6, 0.2, 2.5, 2.4, 0.4, paint[1], 0.08, 0.06)
    # the shelf
    X = 8.6
    slab(X, 0, -0.1, 8.6, 8, 0.2, wood, 0.1, 0.05)
    for y in (0, 2.55, 5.1, 7.7):
        box(X, y, 0, 8.6, 0.3, 1.6, wood, 0.03)
    for x in (X, X + 8.3):
        box(x, 0, 0, 0.3, 8, 1.6, wood, 0.03)
    for y in (0.3, 2.85, 5.4):
        row(X + 0.35, y, 7.9, 2.1, 0.78)
    # the library
    X = 18.4
    slab(X, 0, -0.1, 12.6, 8, 0.2, wood, 0.05, 0.02)
    for k in range(9):
        box(X, k * 0.965, 0, 12.6, 0.12, 1.5, wood, 0.01)
    for x in (0, 3.1, 6.2, 9.3, 12.45):
        box(X + x, 0, 0, 0.15, 7.84, 1.5, wood, 0.01)
    for k in range(8):
        for x in (0, 3.1, 6.2, 9.3):
            row(X + x + 0.17, k * 0.965 + 0.13, 2.85, 0.8, 0.2)


def record():
    """A record player from above: one long groove for every song, and the arm that finds it."""
    wood = mat("plinth", color=(0.085, 0.036, 0.015), rough=0.35, coat=0.35, grain=0.13, scale=7)
    vinyl = mat("vinyl", color=(0.012, 0.013, 0.015), rough=0.2, metal=0.2, aniso=0.8, coat=0.5)
    gap = mat("gap", color=(0.03, 0.032, 0.036), rough=0.12, coat=1)
    paper = mat("label", color=(0.62, 0.16, 0.07), rough=0.6)
    slab(0, 0, 0, 15.4, 12, 1, wood, 0.35, 0.12)
    slab(0.25, 0.25, 1, 14.9, 11.5, 0.06, "alu-dark", 0.25, 0.03)
    cx, cy = 5.9, 6
    cyl(cx, cy, 1.06, 5.45, 0.25, "alu", 0.05, v=256)
    cyl(cx, cy, 1.31, 5.2, 0.09, vinyl, 0.03, v=256)
    for r in (5.02, 4.35, 3.7, 3.05, 2.4, 1.95):
        hoop(r, 0.07, 1.4005, 0.004, gap, cx, cy)
    cyl(cx, cy, 1.4, 1.75, 0.012, paper, 0.004, v=128)
    cyl(cx, cy, 1.4, 0.12, 0.3, "steel", 0.05)
    text("SIDE A", cx, cy + 0.85, 1.413, 0.42, "white", "CENTER")
    # the arm: its needle on the third gap
    px, py = 13.1, 9.6
    cyl(px, py, 1.06, 1.05, 0.35, "steel", 0.06, v=96)
    cyl(px, py, 1.4, 0.5, 0.7, "alu-dark", 0.06, v=64)
    tx, ty = cx + 3.7 * math.cos(-0.35), cy + 3.7 * math.sin(-0.35)
    a = math.atan2(ty - py, tx - px)
    L = math.hypot(tx - px, ty - py)
    at = lambda u, v: (px + u * math.cos(a) - v * math.sin(a), py + u * math.sin(a) + v * math.cos(a))
    poly([at(-1.5, -0.09), at(L - 0.7, -0.09), at(L - 0.7, 0.09), at(-1.5, 0.09)], 1.85, 0.16, "steel", 0.04)
    poly([at(L - 0.95, -0.24), at(L + 0.1, -0.2), at(L + 0.1, 0.2), at(L - 0.95, 0.24)], 1.6, 0.32, "black", 0.04)
    poly([at(-2.1, -0.42), at(-1.2, -0.42), at(-1.2, 0.42), at(-2.1, 0.42)], 1.6, 0.6, "alu-dark", 0.1)
    for y in (1.2, 2.3):
        cyl(13.6, y, 1.06, 0.4, 0.25, "steel", 0.05)


def carousel(turning):
    """An airport baggage belt from above, about (0, 0): what stands still, or (turning) the belt with the bags, to be laid over it."""
    rubber = mat("rubber", color=(0.022, 0.024, 0.027), rough=0.55, grain=0.1, scale=60)
    edge = mat("belt-edge", color=(0.045, 0.048, 0.052), rough=0.5)
    if not turning:
        tile = [mat(f"tile{i}", color=c, rough=0.22, coat=0.3, grain=0.02, scale=20) for i, c in enumerate(((0.11, 0.115, 0.12), (0.125, 0.13, 0.135)))]
        for i in range(-5, 5):
            for j in range(-4, 4):
                box(i * 1.6 + 0.01, j * 1.6 + 0.01, -0.1, 1.58, 1.58, 0.1, tile[(i + j) % 2], 0.01)
        cyl(0, 0, 0, 4.72, 0.34, "steel", 0.05, v=256)
        cyl(0, 0, 0.3, 2.35, 0.75, "alu", 0.12, v=192)
        cyl(0, 0, 1.0, 1.2, 0.5, "alu-dark", 0.1, v=128)
        return
    for k in range(48):
        a, b = 2 * math.pi * k / 48, 2 * math.pi * (k + 0.965) / 48
        pts = [(q * math.cos(t), q * math.sin(t)) for q, t in ((2.4, a), (4.6, a), (4.6, (a + b) / 2), (4.6, b), (2.4, b))]
        poly(pts, 0.36, 0.05, rubber if k % 2 else edge, 0.005)
    shell = [mat(f"case{i}", color=c, rough=0.33, coat=0.3, grain=0.04, scale=50) for i, c in enumerate(((0.8, 0.22, 0.02), (0.05, 0.07, 0.1), (0.09, 0.1, 0.11), (0.03, 0.09, 0.075), (0.16, 0.13, 0.1), (0.11, 0.025, 0.035)))]
    for k, (deg, w, d) in enumerate(((0, 1.0, 1.55), (46, 0.9, 1.3), (98, 1.05, 1.6), (150, 0.8, 1.2), (205, 1.0, 1.5), (262, 0.9, 1.35), (310, 0.85, 1.25))):
        a = math.radians(90 - deg)
        x, y = 3.5 * math.cos(a), 3.5 * math.sin(a)
        u, v = (math.cos(a), math.sin(a)), (-math.sin(a), math.cos(a))
        put = lambda p, q: (x + p * u[0] + q * v[0], y + p * u[1] + q * v[1])
        rect = lambda p0, p1, q0, q1: [put(p0, q0), put(p1, q0), put(p1, q1), put(p0, q1)]
        m = shell[k if k < 6 else 2]  # only one bag is orange
        poly(rect(-w / 2, w / 2, -d / 2, d / 2), 0.42, 0.6, m, 0.12)
        for r in range(5):
            q = -d * 0.36 + r * d * 0.18
            poly(rect(-w * 0.36, w * 0.36, q - 0.03, q + 0.03), 1.0, 0.045, m, 0.02)
        poly(rect(-0.16, 0.16, d / 2, d / 2 + 0.09), 0.68, 0.09, "black", 0.03)
        for s in (-1, 1):
            poly(rect(s * w * 0.4 - 0.07, s * w * 0.4 + 0.07, -d / 2 - 0.07, -d / 2), 0.45, 0.14, "black", 0.02)
