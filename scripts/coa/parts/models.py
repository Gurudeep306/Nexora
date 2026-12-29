"""The parts. Every function builds one part with its corner at x, y on height z, and gives back its size."""
import math
import random

from kit import M, box, cyl, many, mat, poly, put, slab, text


def cap(x, y, z, turned=False, s=1.0):
    """A small ceramic capacitor with its two metal ends."""
    w, d = (0.16 * s, 0.08 * s)
    if turned:
        w, d = d, w
    box(x, y, z, w, d, 0.07 * s, "ceramic", 0.008)
    e = 0.04 * s
    for a in (0, 1):
        if turned:
            box(x - 0.002, y + a * (d - e), z, w + 0.004, e, 0.074 * s, "tin", 0.008)
        else:
            box(x + a * (w - e), y - 0.002, z, e, d + 0.004, 0.074 * s, "tin", 0.008)


def chip(x, y, z, w, d, lines=(), legs=0, h=0.11, size=0.12):
    """A black package; legs: how many on each long side (0: none to see)."""
    box(x, y, z + (0.04 if legs else 0.012), w, d, h, "epoxy", 0.018)
    top = z + (0.04 if legs else 0.012) + h
    dot = cyl(x + 0.11, y + d - 0.11, top - 0.004, 0.035, 0.005, "black", 0)
    dot.data.materials[0] = M("grey")
    for i, t in enumerate(lines):
        text(t, x + w / 2, y + d / 2 + (len(lines) - 1) * size * 0.75 - i * size * 1.5, top + 0.001, size, "ink", "CENTER")
    for i in range(legs):
        lx = x + (i + 0.5) * w / legs
        t = w / legs * 0.45
        for s, yy in ((-1, y), (1, y + d)):
            box(lx - t / 2, yy - (0.07 if s < 0 else 0), z + 0.085, t, 0.07, 0.022, "tin", 0.006)
            box(lx - t / 2, yy + s * 0.07 - 0.011, z + 0.005, t, 0.022, 0.1, "tin", 0.006)
            box(lx - t / 2, yy + (0.07 if s > 0 else -0.16), z, t, 0.09, 0.022, "tin", 0.006)
    return w, d


def traces(x, y, z, w, d, n, m, seed=1, t=0.012):
    """Copper under the lacquer: bundles that run straight and turn by 45 degrees."""
    r = random.Random(seed)
    for _ in range(n):
        a, b = x + r.random() * w * 0.8, y + r.random() * d * 0.8
        k = r.randint(2, 7)
        l1, l2, l3 = r.uniform(0.05, 0.25) * w, r.uniform(0.03, 0.1) * d, r.uniform(0.05, 0.25) * w
        up = r.choice((1, -1))
        for i in range(k):
            o = i * t * 3
            p = [(a, b + o), (a + l1 - up * o * 0.41, b + o), (a + l1 + l2 - up * o * 0.41, b + up * l2 + o), (a + l1 + l2 + l3, b + up * l2 + o)]
            if any(not (x < u < x + w and y < v < y + d) for u, v in p):
                continue
            up_side = [(u, v + t) for u, v in reversed(p)]
            poly(p + up_side, z, 0.0012, m)


def cpu(x=0.0, y=0.0, z=0.0, name=("NEXORA N16", "16 BIT", "4.2 GHz")):
    """A desktop processor in its package: green base, metal lid."""
    s = 4.0
    slab(x, y, z, s, s, 0.12, "pcb-green", 0.06, 0.01)
    traces(x + 0.05, y + 0.05, z + 0.1205, s - 0.1, s - 0.1, 26, "trace-green", 3, 0.008)
    slab(x + 0.32, y + 0.32, z + 0.12, s - 0.64, s - 0.64, 0.07, "nickel", 0.22, 0.03)
    slab(x + 0.62, y + 0.5, z + 0.18, s - 1.24, s - 1.0, 0.13, "nickel", 0.16, 0.05)
    for i, t in enumerate(name):
        text(t, x + s / 2, y + s / 2 + 0.42 - i * 0.4, z + 0.3105, 0.27 if i == 0 else 0.17, "etch", "CENTER")
    poly([(x + 0.1, y + 0.1), (x + 0.28, y + 0.1), (x + 0.1, y + 0.28)], z + 0.1205, 0.002, "gold")
    for k in range(6):
        cap(x + 0.09, y + 1.0 + k * 0.34, z + 0.12, True)
        cap(x + s - 0.17, y + 1.0 + k * 0.34, z + 0.12, True)
    return s, s


def dimm(x=0.0, y=0.0, z=0.0, flat=True):
    """A memory module lying on the table."""
    w, d, t = 13.3, 3.1, 0.12
    nx = x + 7.1
    slab(x, y + 0.42, z, w, d - 0.42, t, "pcb", 0.05, 0.008)
    slab(x + 0.1, y, z, nx - x - 0.1, 0.6, t, "pcb", 0.03, 0.008)
    slab(nx + 0.25, y, z, x + w - 0.1 - nx - 0.25, 0.6, t, "pcb", 0.03, 0.008)
    pin = box(x + 0.2, y + 0.02, z + t - 0.002, 0.062, 0.36, 0.006, "gold", 0.002)
    put_at = [i * 0.085 for i in range(1, 151) if not (nx - 0.1 < x + 0.2 + i * 0.085 < nx + 0.3) and x + 0.26 + i * 0.085 < x + w - 0.12]
    many(pin, [(p, 0, 0) for p in put_at])
    traces(x + 0.2, y + 0.5, z + t, w - 0.4, d - 0.6, 90, "trace", 5, 0.012)
    for i in range(8):
        cx = x + 0.45 + i * 1.42 + (0.95 if i > 3 else 0)
        chip(cx, y + 1.15, z + t, 1.05, 1.25, ("NEXORA", "2G x 8", "DDR5"), size=0.13)
        for k in range(3):
            cap(cx + 0.12 + k * 0.3, y + 0.82, z + t)
    chip(x + 6.2, y + 1.55, z + t, 0.62, 0.62, ("PMIC",), size=0.1)
    for k in range(5):
        cap(x + 6.15 + (k % 3) * 0.24, y + 1.0 + (k // 3) * 0.2, z + t)
    text("16 GB", x + w - 1.15, y + 2.78, z + t + 0.001, 0.2, "silk", "LEFT")
    return w, d


def ssd(x=0.0, y=0.0, z=0.0):
    """A small solid state disk, M.2 size 2280."""
    w, d, t = 8.0, 2.2, 0.08
    slab(x, y, z, w, d, t, "pcb", 0.04, 0.006)
    pin = box(x - 0.0, y + 0.12, z + t - 0.002, 0.3, 0.028, 0.006, "gold", 0.002)
    many(pin, [(0, i * 0.05, 0) for i in range(1, 39) if not 6 < i < 11])
    traces(x + 0.4, y + 0.1, z + t, w - 0.6, d - 0.2, 50, "trace", 8, 0.01)
    chip(x + 0.75, y + 0.45, z + t, 1.3, 1.3, ("NEXORA", "CTRL"), size=0.16)
    chip(x + 2.45, y + 0.65, z + t, 1.0, 0.9, ("CACHE",), size=0.13)
    chip(x + 3.85, y + 0.3, z + t, 1.7, 1.6, ("NEXORA", "FLASH", "512 GB"), size=0.17)
    chip(x + 5.85, y + 0.3, z + t, 1.7, 1.6, ("NEXORA", "FLASH", "512 GB"), size=0.17)
    for k in range(6):
        cap(x + 2.4 + k * 0.2, y + 0.25, z + t, True)
        cap(x + 0.8 + k * 0.2, y + 1.88, z + t, True)
    return w, d


def dip(x=0.0, y=0.0, z=0.0, name=("NX 7400", "4 x NAND"), n=7):
    """The classic chip with two rows of legs."""
    w = n * 0.254 + 0.15
    box(x, y + 0.08, z + 0.16, w, 0.64, 0.33, "epoxy", 0.03)
    cyl(x + 0.02, y + 0.4, z + 0.47, 0.09, 0.03, "black", 0.0)
    for i, t in enumerate(name):
        text(t, x + w / 2 + 0.05, y + 0.5 - i * 0.2, z + 0.4905, 0.15 if i == 0 else 0.11, "ink", "CENTER")
    for i in range(n):
        px = x + 0.075 + 0.254 * (i + 0.5)
        for s in (0, 1):
            yy = y + (0.0 if s == 0 else 0.78)
            box(px - 0.06, yy, z + 0.25, 0.12, 0.025, 0.08, "tin", 0.006)
            box(px - 0.06, yy + (0.0 if s == 0 else -0.06), z + 0.3, 0.12, 0.085, 0.022, "tin", 0.006)
            box(px - 0.03, yy, z - 0.06, 0.06, 0.025, 0.36, "tin", 0.006)
    return w, 0.8


def disk(x=0.0, y=0.0, z=0.0):
    """A hard disk with its lid off."""
    w, d, h = 10.1, 14.7, 2.0
    slab(x, y, z, w, d, 0.5, "alu", 0.35, 0.06)
    ring = slab(x, y, z + 0.5, w, d, h - 0.5, "alu", 0.35, 0.06)
    well = cyl(x + w / 2, y + d - 4.95, z + 0.55, 4.78, 3, "alu", 0)
    room = slab(x + 0.5, y + 0.55, z + 0.55, w - 1.0, 6.2, 3, "alu", 0.5, 0)
    for c in (well, room):
        b = ring.modifiers.new("cut", "BOOLEAN")
        b.object, b.operation, b.solver = c, "DIFFERENCE", "EXACT"
        c.hide_render = True
        c.hide_viewport = True
    cx, cy = x + w / 2, y + d - 4.95
    for k in range(2):
        cyl(cx, cy, z + 0.95 + k * 0.42, 4.7, 0.1, "mirror", 0.02, v=180)
    cyl(cx, cy, z + 0.6, 1.3, 1.05, "steel", 0.06, v=96)
    cyl(cx, cy, z + 1.55, 1.25, 0.14, "alu", 0.05, v=96)
    for a in range(6):
        u, v = cx + 0.92 * math.cos(a * math.pi / 3), cy + 0.92 * math.sin(a * math.pi / 3)
        cyl(u, v, z + 1.68, 0.17, 0.05, "steel", 0.02)
        cyl(u, v, z + 1.7, 0.08, 0.04, "black", 0, v=6)
    px, py = x + w - 2.0, y + 3.1
    tx, ty = cx + 1.7, cy - 1.6
    a = math.atan2(ty - py, tx - px)
    L = math.hypot(tx - px, ty - py)
    def rot(u, v):
        return px + u * math.cos(a) - v * math.sin(a), py + u * math.sin(a) + v * math.cos(a)
    poly([rot(0, -0.62), rot(L * 0.55, -0.3), rot(L * 0.98, -0.1), rot(L * 0.98, 0.1), rot(L * 0.55, 0.3), rot(0, 0.62)], z + 1.52, 0.09, "steel", 0.02)
    poly([rot(L * 0.93, -0.14), rot(L * 1.03, -0.14), rot(L * 1.03, 0.14), rot(L * 0.93, 0.14)], z + 1.47, 0.07, "black", 0.01)
    cyl(px, py, z + 0.6, 0.62, 1.1, "steel", 0.05)
    cyl(px, py, z + 1.68, 0.36, 0.06, "alu", 0.02)
    poly([rot(-0.3, -0.7), rot(-1.7, -1.25), rot(-2.0, 0), rot(-1.7, 1.25), rot(-0.3, 0.7)], z + 1.3, 0.16, "copper", 0.03)
    poly([rot(-0.9, -1.5), rot(-2.3, -1.6), rot(-2.6, 0), rot(-2.3, 1.6), rot(-0.9, 1.5)], z + 0.95, 0.3, "steel", 0.05)
    for u, v in ((0.32, 0.32), (w - 0.32, 0.32), (0.32, d - 0.32), (w - 0.32, d - 0.32), (0.32, 7.0), (w - 0.32, 7.0)):
        cyl(x + u, y + v, z + h - 0.02, 0.13, 0.05, "steel", 0.02)
        cyl(x + u, y + v, z + h + 0.02, 0.06, 0.02, "black", 0, v=6)
    return w, d
