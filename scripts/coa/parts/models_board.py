"""The main board of a laptop: 12 by 4 units, parts where stops.ts puts them."""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image, ImageDraw, ImageFont
from plates import *

W, D = 12, 4
# Chips of the board: name, x, y, w, d, height, lines of the marking.
CHIPS = [
    ('ssd', 3, 0.85, 1.9, 1.4, 0.13, ('NEXORA', 'NAND 256 GB', '2624 K1')), ('ssd2', 3, -0.85, 1.9, 1.4, 0.13, ('NEXORA', 'NAND 256 GB', '2624 K2')),
    ('firmware', -2.9, -1.2, 0.7, 0.5, 0.09, ('25Q256',)), ('usb', 5.1, 0, 0.9, 0.9, 0.08, ('NX-USB4', '2612')), ('sound', -4.6, -1.2, 0.8, 0.6, 0.08, ('AUDIO', '26C')),
    ('u1', 1.45, -1.55, 0.42, 0.42, 0.07, ('PM1',)), ('u2', 5.2, -1.35, 0.5, 0.36, 0.06, ('TPS',)), ('u3', 5.2, 1.35, 0.5, 0.5, 0.07, ('CC1',)),
    ('u4', -2.85, 0.35, 0.6, 0.6, 0.07, ('EC', '848')), ('u5', -2.8, 1.45, 0.4, 0.3, 0.06, ('LDO',)),
]
PACK = (-0.6, 0, 2.4, 2.4)
CAN = (-4.4, 0.7, 1.5, 1.3)


def art(px=4320, W=W, D=D, chips=None, holes=None, roads=None, note='NEXORA  MB-26  REV C'):
    """Lacquer over copper: bundles of wires, vias, pads, the white print. Colour, height, metal.
    roads: draws the main bundles of another board; it gets `bundle`."""
    chips, holes, own = CHIPS if chips is None else chips, HOLES if holes is None else holes, roads is None
    much = W * D / 48
    k = px / W
    size = (px, int(px * D / W))
    P = lambda x, y: ((x + W / 2) * k, (D / 2 - y) * k)
    h, met, silk, pour = (Image.new('L', size, 0) for _ in range(4))
    dh, dm, ds, dp = (ImageDraw.Draw(i) for i in (h, met, silk, pour))
    r = np.random.default_rng(5)
    t = 0.013 * k
    # Copper areas that carry the ground.
    for _ in range(int(26 * much)):
        x, y, w, d = r.uniform(-W / 2, W / 2 - 1), r.uniform(-D / 2, D / 2 - 0.4), r.uniform(0.5, 2.4), r.uniform(0.3, 1.1)
        a, b = P(x, y + d), P(x + w, y)
        dp.rounded_rectangle((*a, *b), 0.05 * k, 255)

    def bundle(x, y, way, n, gap=0.034):
        """way: list of (dx, dy); the wires of a bundle stay beside each other round each bend."""
        pts = [np.array([x, y], float)]
        for v in way:
            pts.append(pts[-1] + v)
        for i in range(n):
            o = (i - (n - 1) / 2) * gap
            line = []
            for j, p in enumerate(pts):
                d0 = pts[j] - pts[j - 1] if j else pts[1] - pts[0]
                d1 = pts[j + 1] - pts[j] if j < len(pts) - 1 else d0
                n0, n1 = (np.array([-q[1], q[0]]) / np.hypot(*q) for q in (d0, d1))
                m = n0 + n1
                m = m / np.dot(m, n0)
                line.append(P(*(p + o * m)))
            dh.line(line, 255, max(2, round(t)), joint='curve')
            for e in (line[0], line[-1]):
                q = 0.017 * k
                dh.ellipse((e[0] - q, e[1] - q, e[0] + q, e[1] + q), 255)
                dm.ellipse((e[0] - q * 0.5, e[1] - q * 0.5, e[0] + q * 0.5, e[1] + q * 0.5), 120)
    # The main roads: processor to storage, to the radio, to the ports, and short links between small chips.
    if roads:
        roads(bundle)
    for y in (0.85, 0.45, -0.45, -0.85) if own else ():
        bundle(0.62, y, [(0.6, 0), (0.25, 0.2 if y > 0 else -0.2), (0.6, 0)], 11)
    if own:
        bundle(0.62, 0.05, [(1.0, 0), (0.1, 0), (2.7, 0)], 14)
        bundle(-1.85, 0.75, [(-0.8, 0), (-0.25, 0.25), (-0.75, 0)], 12)
        bundle(-1.85, -0.35, [(-0.35, 0), (-0.45, -0.45), (-0.1, 0)], 9)
        bundle(-1.85, -0.75, [(-0.25, 0), (-0.8, -0.8), (-1.2, 0), (-0.2, 0.2), (-0.3, 0)], 7)
        bundle(-0.2, -1.25, [(0, -0.2), (0.4, -0.4), (0.9, 0)], 8)
        bundle(-3.2, 0.4, [(-0.35, 0), (-0.3, -0.3), (0, -0.6), (-0.2, -0.2), (-0.1, 0)], 7)
    for _ in range(int(130 * much)):
        x, y = r.uniform(-W / 2 + 0.2, W / 2 - 0.6), r.uniform(-D / 2 + 0.15, D / 2 - 0.15)
        s = r.choice((-1, 1), 2)
        l = r.uniform(0.08, 0.5, 3)
        bundle(x, y, [(s[0] * l[0], 0), (s[0] * l[1] * 0.6, s[1] * l[1] * 0.6), (s[0] * l[2], 0)] if r.random() < 0.5 else [(0, s[1] * l[0]), (s[0] * l[1] * 0.6, s[1] * l[1] * 0.6), (0, s[1] * l[2])], int(r.integers(1, 6)))
    for _ in range(int(1500 * much)):
        x, y = P(r.uniform(-W / 2 + 0.1, W / 2 - 0.1), r.uniform(-D / 2 + 0.08, D / 2 - 0.08))
        q = r.choice((0.016, 0.02, 0.026)) * k
        dh.ellipse((x - q, y - q, x + q, y + q), 255)
        dm.ellipse((x - q * 0.45, y - q * 0.45, x + q * 0.45, y + q * 0.45), 90)
    # Print and pads.
    f = ImageFont.truetype(FONT, int(0.1 * k))
    for i, (n, x, y, w, d, _, _) in enumerate(chips):
        a, b = P(x - w / 2 - 0.06, y + d / 2 + 0.06), P(x + w / 2 + 0.06, y - d / 2 - 0.06)
        ds.rectangle((*a, *b), outline=230, width=max(2, int(0.011 * k)))
        ds.text(P(x - w / 2 - 0.05, y + d / 2 + 0.19), f'U{i * 7 + 3}', 230, f)
    for i in range(int(90 * much)):
        x, y = r.uniform(-W / 2 + 0.2, W / 2 - 0.4), r.uniform(-D / 2 + 0.15, D / 2 - 0.1)
        ds.text(P(x, y), f"{r.choice(('C', 'R', 'L', 'D'))}{r.integers(10, 990)}", 210, ImageFont.truetype(FONT, int(0.062 * k)))
    ds.text(P(-0.35, -D / 2 + 0.22), note, 235, f)
    for x, y in holes:
        for q, v in ((0.24, 255), (0.13, 0)):
            a, b = P(x - q, y + q), P(x + q, y - q)
            dm.ellipse((*a, *b), v)
    for x in np.arange(-4.9, -3.7, 0.12) if own else ():  # test points
        a, b = P(x, -1.72), P(x + 0.07, -1.79)
        dm.ellipse((*a, *b), 255)
    h, met, silk, pour = (np.asarray(i, np.float32) / 255 for i in (h, met, silk, pour))
    col = np.empty((*h.shape, 3), np.float32)
    col[:] = (0.0055, 0.0085, 0.011)
    col += pour[..., None] * np.array((0.004, 0.007, 0.008), np.float32)
    col += h[..., None] * np.array((0.010, 0.020, 0.023), np.float32)
    s = silk[..., None]
    col = col * (1 - s) + s * 0.5
    m = met[..., None]
    col = col * (1 - m) + m * np.array((0.85, 0.6, 0.26), np.float32)
    return np.sqrt(col.clip(0, 1)) ** 0.92, (0.4 * pour + 0.6 * h).clip(0, 1), met


HOLES = [(-5.65, 1.65), (5.65, 1.65), (-5.65, -1.65), (5.65, -1.65), (1.72, 1.65), (-2.15, -1.7)]


def passives(parent, taken, n=260, seed=9, W=W, D=D):
    """Small parts strewn in rows near the chips, never on something else."""
    r = np.random.default_rng(seed)
    clay, black, tin = mat('ceramic', (0.20, 0.125, 0.08), 0.45, grain=0.001, scale=20), mat('resistor', (0.012, 0.012, 0.014), 0.3, coat=0.4), mat('tin', (0.72, 0.72, 0.7), 0.27, 1, grain=0.002, scale=16)
    proto = {}
    for kind, (l, w, h, m) in {'c': (0.15, 0.08, 0.075, clay), 'r': (0.14, 0.075, 0.035, black), 'C': (0.26, 0.15, 0.14, clay)}.items():
        a = box(kind, 0, 0, 0, l * 0.56, w * 0.97, h * 0.97, m, 0.006, 2)
        e = [box(kind + 'e', s * l * 0.38, 0, 0, l * 0.27, w, h, tin, 0.009, 2) for s in (-1, 1)]
        bpy.ops.object.select_all(action='DESELECT')
        for o in (a, *e):
            o.select_set(True)
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.modifier_apply(modifier='bevel')
        bpy.context.view_layer.objects.active = a
        bpy.ops.object.join()
        proto[kind] = (a, l, w)
    out = {k: [] for k in proto}
    free = lambda x, y, w, d: abs(x) + w / 2 < W / 2 - 0.07 and abs(y) + d / 2 < D / 2 - 0.07 and not any(abs(x - a) < (w + c) / 2 + 0.035 and abs(y - b) < (d + e) / 2 + 0.035 for a, b, c, e in taken)
    made = tries = 0
    while made < n and tries < max(9000, 35 * n):
        tries += 1
        kind = r.choice(('c', 'c', 'c', 'r', 'r', 'C'))
        _, l, w = proto[kind]
        turn, count = r.random() < 0.5, int(r.integers(2, 8))
        x, y = r.uniform(-W / 2 + 0.2, W / 2 - 0.2), r.uniform(-D / 2 + 0.15, D / 2 - 0.15)
        for i in range(count):
            px, py = (x + i * (w + 0.06), y) if turn else (x, y + i * (w + 0.06))
            bw, bd = (w, l) if turn else (l, w)
            if free(px, py, bw, bd):
                taken.append((px, py, bw, bd))
                out[kind].append((px, py, 0.1, math.pi / 2 if turn else 0))
                made += 1
    for k, (o, _, _) in proto.items():
        many(k, o, out[k], parent)


def board(parent=None, bare=False):
    """bare: without the processor package, which the zoom puts there itself."""
    c, h, m = art()
    top = maps('lacquer', c, 0.34, m, h, 0.004, coat=0.35)
    edge = mat('fr4', (0.09, 0.085, 0.05), 0.75, grain=0.004, scale=30)
    box('plate', 0, 0, 0, W, D, 0.1, edge, 0.008, 2, corner=0.18, parent=parent, top=top)
    epoxy = mat('epoxy', (0.014, 0.014, 0.016), 0.55, grain=0.0016, scale=70, spread=0.08)
    ink = mat('laser', (0.17, 0.17, 0.175), 0.8)
    tin = mat('tin', (0.72, 0.72, 0.7), 0.27, 1, grain=0.003, scale=16)
    for n, x, y, w, d, t, lines in CHIPS:
        box(n, x, y, 0.115, w, d, t, epoxy, 0.012, 3, parent=parent)
        size = min(0.17, d / (len(lines) + 1.6) * 0.75, w * 1.5 / max(map(len, lines)))
        for i, s in enumerate(lines):
            write(s, (x, y + (len(lines) - 1) * size * 0.75 - i * size * 1.5, 0.1165 + t), size, ink, parent)
        turned(n + 'dot', [(0.03, 0), (0.03, 0.001)], (x - w / 2 + 0.08, y + d / 2 - 0.08, 0.1155 + t), ink, 20, parent)
        if w < 1 and n != 'firmware':
            pad = box(n + 'p', 0, 0, 0, 0.03, 0.06, 0.012, tin, 0.003, 1)
            step = 0.07
            spots = [(x - w / 2 + 0.06 + i * step, y + s * (d / 2 + 0.012), 0.102) for s in (-1, 1) for i in range(int((w - 0.08) / step))]
            many(n + 'p', pad, spots, parent)
        if n == 'firmware':
            leg = box('leg', 0, 0, 0, 0.05, 0.13, 0.02, tin, 0.005, 2)
            many('leg', leg, [(x - 0.25 + i * 0.165, y + s * 0.29, 0.1) for s in (-1, 1) for i in range(4)], parent)
    # The radio under its tin can.
    x, y, w, d = CAN
    can = mat('can', (0.62, 0.62, 0.61), 0.32, 1, grain=0.004, scale=5, spread=0.06)
    box('wifi', x, y, 0.1, w, d, 0.17, can, 0.03, 3, corner=0.06, parent=parent)
    write('NEXORA  Wi-Fi 7', (x, y + 0.16, 0.271), 0.12, mat('etch', (0.16, 0.16, 0.17), 0.6, 0.5), parent)
    write('BT 6.0   2.4 / 5 / 6 GHz', (x, y - 0.05, 0.271), 0.075, mat('etch', (0.16, 0.16, 0.17), 0.6, 0.5), parent)
    gold = mat('gold', (0.86, 0.58, 0.2), 0.22, 1)
    for i in (0, 1):
        turned('coax', [(0.07, 0), (0.07, 0.05), (0.045, 0.05), (0.045, 0.02), (0.016, 0.02), (0.016, 0.06), (0, 0.06)], (x - 0.45 + i * 0.3, y + d / 2 + 0.16, 0.1), gold, 32, parent)
    # Coils of the voltage converters, each with its two switches.
    coil = mat('coil', (0.075, 0.077, 0.082), 0.5, 0.25, grain=0.003, scale=60)
    for i in range(6):
        cx = -0.6 + (i - 2.5) * 0.57
        box('power', cx, 1.62, 0.1, 0.44, 0.42, 0.2, coil, 0.03, 3, corner=0.05, parent=parent)
        write('R15', (cx, 1.62, 0.3012), 0.13, ink, parent)
    # Holes with screws, sockets for the flat cables.
    steel = mat('steel', (0.55, 0.56, 0.58), 0.22, 1, spread=0.06, scale=8)
    dark = mat('hole', (0.002, 0.002, 0.002), 0.9)
    for hx, hy in HOLES:
        turned('screw', [(0.15, 0), (0.15, 0.035), (0.125, 0.055), (0.05, 0.06)], (hx, hy, 0.1), steel, 40, parent)
        for a in range(3):
            o = box('slot', hx, hy, 0.158, 0.1, 0.022, 0.0035, dark, 0, parent=parent)
            o.rotation_euler[2] = a * math.pi / 3
    white, ivory = mat('socket', (0.012, 0.012, 0.013), 0.45), mat('socket2', (0.42, 0.40, 0.35), 0.45)
    socks = [(-1.6, -1.72, 0.95, 0.26), (4.05, 1.78, 0.9, 0.24), (4.0, -1.78, 0.9, 0.22), (-3.75, 1.7, 0.6, 0.24)]
    for i, (sx, sy, sw, sd) in enumerate(socks):
        box('socket', sx, sy, 0.1, sw, sd, 0.1, white, 0.012, 2, parent=parent)
        box('latch', sx, sy + (0.05 if sy < 0 else -0.05), 0.2, sw * 0.96, sd * 0.4, 0.02, ivory if i % 2 else white, 0.006, 2, parent=parent)
        pin = box('pin', 0, 0, 0, 0.018, 0.09, 0.014, gold, 0.002, 1)
        many('pin', pin, [(sx - sw / 2 + 0.05 + j * 0.045, sy + (sd / 2 + 0.02) * (1 if sy < 0 else -1), 0.1) for j in range(int((sw - 0.06) / 0.045))], parent)
    taken = [(x, y, w + 0.12, d + 0.14) for _, x, y, w, d, _, _ in CHIPS] + [(*PACK[:2], 2.62, 2.62), (x, y, w + 0.1, d + 0.1), (x - 0.3, y + d / 2 + 0.16, 0.5, 0.2), (-0.6, 1.62, 3.5, 0.5)]
    taken += [(a, b, 0.5, 0.5) for a, b in HOLES] + [(a, b, c + 0.05, d_ + 0.2) for a, b, c, d_ in socks]
    passives(parent, taken)
    if not bare:
        from models_package import package
        package(hung(2.4 / 9, (PACK[0], PACK[1], 0.145), parent))


if __name__ == '__main__':
    reset(int(os.environ.get('SAMPLES', 32)), (1200, 900))
    board(hung(1.25))
    studio(1.35)
    camera((0, 0, 0.1), 21, -24, 46)
    render(sys.argv[1])
