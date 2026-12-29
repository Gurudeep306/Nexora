"""A laptop that opens: 15 by 10 units (30 by 20 cm), parts where stops.ts puts them. The keyboard deck can lift off."""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from plates import *

MONO = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Regular.ttf'
KEYS = [
    [('esc', 1), *((f'F{i}', 1) for i in range(1, 13)), ('⏻', 1)],
    [(c, 1) for c in '`1234567890-='] + [('delete', 1.6)],
    [('tab', 1.6)] + [(c, 1) for c in 'QWERTYUIOP[]\\'],
    [('caps', 1.9)] + [(c, 1) for c in "ASDFGHJKL;'"] + [('return', 1.9)],
    [('shift', 2.45)] + [(c, 1) for c in 'ZXCVBNM,./'] + [('shift', 2.45)],
    [('fn', 1), ('ctrl', 1), ('alt', 1), ('cmd', 1.25), ('', 5.1), ('cmd', 1.25), ('alt', 1), ('◀', 1), ('▲▼', 1), ('▶', 1)],
]


def screen_picture(w=2240, h=1400):
    """What is on the screen: a dark desktop with the reader's sum in a terminal."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    x, y = x / w, y / h
    base = np.zeros((h, w, 3), np.float32)
    for cx, cy, s, c in ((0.15, 1.1, 0.55, (30, 70, 150)), (0.75, 1.15, 0.6, (90, 50, 140)), (1.05, 0.2, 0.5, (20, 90, 120)), (0.4, 0.1, 0.5, (10, 22, 52))):
        base += np.exp(-(((x - cx) * 1.6) ** 2 + (y - cy) ** 2) / (2 * (s * 0.55) ** 2))[..., None] * np.array(c, np.float32)
    for i in range(5):  # soft hills of light
        edge = 0.55 + 0.09 * i + 0.09 * np.sin(x * (3 + i) + i * 1.7)
        base *= 1 - 0.16 * (1 / (1 + np.exp(np.clip(-(y - edge) * 90, -60, 60))))[..., None]
    im = Image.fromarray(base.clip(0, 255).astype(np.uint8)).convert('RGB')
    d = ImageDraw.Draw(im, 'RGBA')
    f, s = ImageFont.truetype(MONO, 40), ImageFont.truetype(FONT, 26)
    d.rectangle((0, 0, w, 44), fill=(8, 10, 16, 190))
    d.text((40, 7), 'Nexora     File    Edit    View    Window', (230, 232, 238), s)
    d.text((w - 210, 7), 'Mon 9:41', (230, 232, 238), s)
    for x0, y0, x1, y1, title in ((210, 190, 1330, 1010, 'add.c'), (1040, 520, 2010, 1180, 'Terminal')):
        d.rounded_rectangle((x0, y0, x1, y1), 22, fill=(17, 19, 26, 246), outline=(255, 255, 255, 40), width=2)
        for i, c in enumerate(((236, 106, 94), (244, 191, 79), (98, 197, 84))):
            d.ellipse((x0 + 26 + i * 36, y0 + 22, x0 + 46 + i * 36, y0 + 42), fill=c)
        d.text(((x0 + x1) / 2 - 40, y0 + 16), title, (150, 155, 168), s)
    code = [('#include', '<stdio.h>'), ('', ''), ('int', 'main(void) {'), ('  int', 'a = 25;'), ('  int', 'b = 17;'), ('  int', 'c = a + b;'), ('  printf', '("%d\\n", c);'), ('  return', '0;'), ('}', '')]
    for i, (a, b) in enumerate(code):
        d.text((240, 270 + i * 66), f'{i + 1}', (84, 90, 106), f)
        d.text((310, 270 + i * 66), a, (130, 170, 255), f)
        d.text((310 + f.getlength(a + ' '), 270 + i * 66), b, (222, 226, 235), f)
    for i, t in enumerate(('$ cc add.c -o add', '$ ./add', '42', '$ ')):
        d.text((1080, 610 + i * 70), t, (120, 220, 160) if t == '42' else (222, 226, 235), f)
    d.rectangle((1128, 824, 1150, 866), fill=(222, 226, 235))
    d.rounded_rectangle((w / 2 - 420, h - 122, w / 2 + 420, h - 22), 28, fill=(255, 255, 255, 46))
    for i, c in enumerate(((66, 133, 244), (52, 168, 118), (240, 140, 60), (150, 110, 230), (220, 80, 100), (90, 100, 120), (40, 160, 190), (200, 170, 60))):
        d.rounded_rectangle((w / 2 - 396 + i * 101, h - 110, w / 2 - 312 + i * 101, h - 34), 20, fill=c)
    return np.asarray(im, np.float32) / 255


def laptop(parent=None, lift=0.0, with_board=True):
    """lift: 0 closed as in use, 1 the deck with keys and touchpad swung up on its back edge, like a bonnet."""
    alu = mat('alu', (0.50, 0.51, 0.53), 0.36, 1, grain=0.0005, scale=170, spread=0.03)
    inner = mat('inner', (0.20, 0.205, 0.215), 0.45, 0.9, grain=0.0006, scale=120)
    black = mat('black', (0.010, 0.010, 0.011), 0.42, grain=0.0008, scale=90)
    steel = mat('steel', (0.55, 0.56, 0.58), 0.22, 1)
    copper = mat('copper', (0.70, 0.34, 0.19), 0.24, 1, grain=0.001, scale=30, spread=0.08)
    ink, dim = mat('ink', (0.62, 0.63, 0.64), 0.6), mat('dim', (0.22, 0.22, 0.225), 0.7)
    gold = mat('gold', (0.86, 0.58, 0.2), 0.22, 1)
    # The case: floor and a low wall all round.
    box('case', 0, 0, 0, 15, 10, 0.1, alu, 0.03, 3, corner=0.45, parent=parent)
    wall = box('case', 0, 0, 0.05, 15, 10, 0.52, alu, 0.03, 3, corner=0.45, parent=parent)
    cut = box('cut', 0, 0, 0.1, 14.7, 9.7, 1, inner, 0, corner=0.32, parent=parent)
    b = wall.modifiers.new('cut', 'BOOLEAN')
    b.object, b.operation, b.solver = cut, 'DIFFERENCE', 'EXACT'
    wall.modifiers.move(1, 0)
    cut.hide_render = cut.hide_viewport = True
    box('case', 0, 0, 0.1, 14.66, 9.66, 0.012, inner, 0, corner=0.3, parent=parent)
    for x in (-6.2, 6.2):
        for y in (-4.3, 4.3):
            turned('foot', [(0.35, -0.04), (0.35, 0)], (x, y, 0), black, 32, parent)
    # Openings on both sides.
    for s, ys in ((-1, (3.9, 3.2, 2.45)), (1, (3.6, 2.9))):
        for i, y in enumerate(ys):
            box('ports', s * 7.495, y, 0.2, 0.03, 0.46, 0.16, mat('port', (0.003, 0.003, 0.003), 0.5), 0.05, 4, parent=parent)
    # Battery: six black pouches in a frame, with its label.
    film = mat('film', (0.016, 0.016, 0.018), 0.34, grain=0.012, scale=2.2, spread=0.08)
    for i, (x, w, d, y) in enumerate(((-5.0, 2.5, 5.2, -1.6), (-1.75, 3.7, 5.2, -1.6), (2.1, 3.7, 5.2, -1.6), (5.15, 2.2, 5.2, -1.6))):
        box('battery', x, y, 0.115, w, d, 0.34, film, 0.09, 5, corner=0.16, parent=parent)
        for s in (-1, 1):
            box('battery', x + s * (w / 2 - 0.02), y, 0.13, 0.03, d * 0.94, 0.02, steel, 0, parent=parent)
    for i, (t, s) in enumerate((('NEXORA  Li-ion Battery', 0.2), ('11.4 V    72.0 Wh    6320 mAh', 0.14), ('Do not open, crush or heat', 0.13))):
        write(t, (-1.75, -1.0 - i * 0.36, 0.4565), s, dim, parent)
    box('battery', 0, 1.12, 0.12, 11.6, 0.26, 0.09, mat('strip', (0.02, 0.07, 0.045), 0.4, coat=0.3), 0.01, parent=parent)
    for i in range(7):
        x = -0.24 + i * 0.08
        tube('battery', [(x, 1.2, 0.2), (x, 1.5, 0.27), (x - 0.6, 1.85, 0.3)], 0.028, mat('wire', ((0.4, 0.02, 0.02) if i > 4 else (0.02, 0.02, 0.02)), 0.4), parent)
    # Fan and the copper pipe that brings the heat.
    fx, fy = 5.6, 3.2
    ring = turned('fan', [(1.22, 0), (1.22, 0.3), (1.0, 0.33), (0.98, 0.33), (0.98, 0.02), (0, 0.02)], (fx, fy, 0.115), black, 96, parent)
    hub = turned('fan', [(0.36, 0), (0.36, 0.26), (0.3, 0.29), (0, 0.29)], (fx, fy, 0.13), black, 48, parent)
    write('5V 0.4A', (fx, fy, 0.422), 0.1, dim, parent)
    n = 47
    for i in range(n):
        a = 2 * math.pi * i / n
        o = box('fan', 0, 0, 0, 0.62, 0.016, 0.2, black, 0, parent=parent)
        o.location = (fx + 0.65 * math.cos(a), fy + 0.65 * math.sin(a), 0.16)
        o.rotation_euler = (0, 0, a + 0.55)
    for i in range(44):
        box('fan', fx - 0.95 + i * 0.044, fy + 1.38, 0.13, 0.012, 0.26, 0.3, copper, 0, parent=parent)
    # Ports board, on the left.
    green = mat('small-board', (0.008, 0.012, 0.015), 0.34, coat=0.4)
    box('ports', -5.6, 3.2, 0.115, 2.2, 2.2, 0.08, green, 0.008, 2, corner=0.08, parent=parent)
    for y in (3.9, 3.2, 2.45):
        box('ports', -6.55, y, 0.195, 0.85, 0.52, 0.2, steel, 0.05, 4, parent=parent)
    box('ports', -5.2, 3.3, 0.195, 0.6, 0.6, 0.07, black, 0.01, parent=parent)
    box('ports', -5.3, 2.45, 0.195, 0.4, 0.3, 0.06, black, 0.01, parent=parent)
    box('ports', -4.2, 3.0, 0.2, 0.9, 0.5, 0.012, mat('flex', (0.42, 0.2, 0.03), 0.35, coat=0.3), 0.003, parent=parent)
    if with_board:
        from models_board import board
        board(hung(0.625, (0, 3.2, 0.2), parent))
    # Screws of the case.
    for x in (-7.05, -3.95, 3.95, 7.05):
        for y in (4.55, 1.55, -4.55):
            turned('screw', [(0.1, 0), (0.1, 0.03), (0, 0.04)], (x, y, 0.42), steel, 24, parent)
            turned('post', [(0.17, 0), (0.15, 0.32)], (x, y, 0.1), inner, 24, parent)
    # The lid with the screen, on its hinge.
    hinge = bpy.data.objects.new('hinge', None)
    bpy.context.collection.objects.link(hinge)
    hinge.parent, hinge.location, hinge.rotation_euler = parent, (0, 4.95, 0.62), (math.radians(-18), 0, 0)
    lid = box('screen', 0, 0.03, 0.02, 15, 0.16, 9.6, alu, 0.05, 4, parent=hinge)
    glass = mat('glass', (0.004, 0.004, 0.005), 0.05, coat=1)
    box('screen', 0, -0.06, 0.12, 14.86, 0.03, 9.42, glass, 0.012, 2, parent=hinge)
    pic, t, bs = _emit('desktop', screen_picture())
    me = bpy.data.meshes.new('screen')
    x, z0, z1 = 7.2, 0.42, 9.42
    me.from_pydata([(-x, -0.0765, z0), (x, -0.0765, z0), (x, -0.0765, z1), (-x, -0.0765, z1)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = q
    me.materials.append(pic)
    o = bpy.data.objects.new('screen', me)
    bpy.context.collection.objects.link(o)
    o.parent = hinge
    o2 = turned('screen', [(0.17, -6.2), (0.17, 6.2)], (0, 4.93, 0.6), mat('hinge', (0.03, 0.03, 0.032), 0.4, 0.8), 32, parent, 'X')
    # The deck: plate, keys, touchpad, speaker holes.
    deck = bpy.data.objects.new('deck', None)
    bpy.context.collection.objects.link(deck)
    deck.parent = parent
    up(deck, lift)
    box('keyboard', 0, 0, 0.575, 15, 10, 0.06, alu, 0.02, 3, corner=0.45, parent=deck)
    kx, ky, kw = 0, 1.75, 12.3
    box('keyboard', kx, ky, 0.6365, kw + 0.24, 4.62, 0.004, mat('well', (0.006, 0.006, 0.007), 0.6), 0, corner=0.12, parent=deck)
    key = mat('key', (0.013, 0.013, 0.0145), 0.5, grain=0.0008, scale=120, spread=0.05)
    legend = glow('legend', (0.85, 0.9, 1), 0.55)
    y = ky + 2.02
    for r, row in enumerate(KEYS):
        kh = 0.46 if r == 0 else 0.78
        total = sum(q for _, q in row)
        k = (kw - 0.07 * (len(row) - 1)) / total
        x = kx - kw / 2
        y -= kh / 2 if r else 0
        for t, q in row:
            w = k * q
            box('keyboard', x + w / 2, y, 0.64, w, kh - 0.07, 0.055, key, 0.022, 3, corner=0.09, parent=deck)
            if t and t not in '⏻◀▲▼▶':
                write(t, (x + w / 2, y, 0.6955), 0.25 if len(t) == 1 else 0.13 if r else 0.12, legend, deck)
            x += w + 0.07
        y -= kh / 2 + (0.26 if r == 0 else 0)
        if r == 0:
            y += 0.23 - 0.0
    # Under it: the back of the keyboard with its ribs, the touchpad's board, the flat cables, the speakers.
    plate = mat('back', (0.025, 0.026, 0.028), 0.4, 0.6, grain=0.0008, scale=90)
    box('keyboard', kx, ky, 0.53, 12.5, 4.7, 0.045, plate, 0.01, 2, corner=0.15, parent=deck)
    for i in range(5):
        box('keyboard', kx, ky - 1.88 + i * 0.94, 0.512, 12.3, 0.05, 0.02, inner, 0.006, 2, parent=deck)
    for i in range(12):
        for j in range(5):
            turned('screw', [(0.055, -0.02), (0.06, 0)], (kx - 5.9 + i * 1.07, ky - 2.12 + j * 1.06, 0.528), steel, 16, deck)
    box('touchpad', 0, -2.9, 0.535, 5.5, 3.2, 0.04, mat('pad-board', (0.006, 0.03, 0.02), 0.34, coat=0.4), 0.008, corner=0.1, parent=deck)
    for x, y, w, d in ((-1.5, -2.4, 0.7, 0.7), (0.4, -3.1, 0.4, 0.4), (1.5, -2.5, 0.35, 0.5)):
        box('touchpad', x, y, 0.485, w, d, 0.05, black, 0.01, parent=deck)
    box('touchpad', 1.2, -1.0, 0.525, 0.9, 1.1, 0.008, mat('flex2', (0.42, 0.2, 0.03), 0.35, coat=0.3), 0.002, parent=deck)
    for s in (-1, 1):
        box('speaker', s * 6.78, 0.4, 0.44, 0.9, 6.2, 0.13, black, 0.04, 3, corner=0.15, parent=deck)
        box('speaker', s * 6.78, 1.6, 0.425, 0.5, 2.4, 0.02, steel, 0.02, 3, corner=0.2, parent=deck)
    hole = turned('speaker', [(0.028, 0), (0.028, 0.0015)], (0, 0, 0), mat('hole', (0.002, 0.002, 0.002), 0.9), 10)
    many('speaker', hole, [(s * (6.5 + i * 0.11), -0.4 + j * 0.11, 0.635) for s in (-1, 1) for i in range(6) for j in range(40)], deck)
    box('touchpad', 0, -2.9, 0.6345, 5.6, 3.3, 0.004, mat('pad-gap', (0.05, 0.05, 0.053), 0.5, 0.6), 0, corner=0.16, parent=deck)
    box('touchpad', 0, -2.9, 0.636, 5.54, 3.24, 0.006, mat('pad', (0.42, 0.43, 0.445), 0.28, 1, grain=0.0002, scale=170), 0.002, 1, corner=0.14, parent=deck)
    return deck


def up(deck, t):
    a = math.radians(-73 * t)
    y, z = 4.75, 0.6  # the back edge
    deck.rotation_euler = (a, 0, 0)
    deck.location = (0, y - (y * math.cos(a) - z * math.sin(a)) - 0.05 * t, z - (y * math.sin(a) + z * math.cos(a)) + 0.55 * t)


def _emit(name, arr):
    m, t, b = bpy.data.materials.new(name), None, None
    m.use_nodes = True
    t = m.node_tree
    b = t.nodes['Principled BSDF']
    n = t.nodes.new('ShaderNodeTexImage')
    n.image = image(name, arr)
    b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    b.inputs['Roughness'].default_value = 0.08
    t.links.new(n.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 1.7
    return m, t, b


if __name__ == '__main__':
    reset(int(os.environ.get('SAMPLES', 32)), (1200, 900))
    laptop(hung(2), float(sys.argv[2]) if len(sys.argv) > 2 else 0)
    studio(3.3, (0, 0, -0.08))
    camera((0, 2.5, 6.5), 68, -26, 34)
    render(sys.argv[1])
