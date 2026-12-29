"""The machines of lesson 18-05, each opened so that its computer can be seen: a watch, a phone, a server and a row of
cabinets of a supercomputer. The laptop comes from the zoom. No maker's shape and no maker's mark.

    python scripts/coa/parts/models_machines.py public/coa/today watch phone server hall
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image, ImageDraw, ImageFont
from plates import *
from models_board import art, passives
from models_laptop import _emit
from models_old import out, save

SIZE = (1440, 1080)
grid = lambda n, gap: [(i - (n - 1) / 2) * gap for i in range(n)]


def hollow(name, w, d, h, wall, corner, material, floor=0.08, bevel=0.05, at=(0, 0, 0), parent=None):
    """A tub with rounded corners, open at the top."""
    o = box(name, *at, w, d, h, material, bevel, 4, corner=corner, parent=parent)
    cut = box(name + '-cut', at[0], at[1], at[2] + floor, w - 2 * wall, d - 2 * wall, h, material, 0, corner=max(0.02, corner - wall), parent=parent)
    b = o.modifiers.new('cut', 'BOOLEAN')
    b.object, b.operation, b.solver = cut, 'DIFFERENCE', 'EXACT'
    o.modifiers.move(1, 0)
    cut.hide_render = cut.hide_viewport = True
    return o


def ribbon(name, points, width, thick, material, parent=None):
    """A flat band along points (y, z), as wide as `width` in x."""
    me = bpy.data.meshes.new(name)
    v, f = [], []
    for x in (-width / 2, width / 2):
        v += [(x, y, z) for y, z in points]
    n = len(points)
    f = [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]
    me.from_pydata(v, [], f)
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.parent = parent
    me.materials.append(material)
    s = o.modifiers.new('thick', 'SOLIDIFY')
    s.thickness = thick
    b = o.modifiers.new('round', 'BEVEL')
    b.width, b.segments = thick * 0.42, 4
    for p in me.polygons:
        p.use_smooth = True
    return o


def pad(name, pic, x, y, z, w, d, corner, parent=None, strength=1.6):
    """A lit screen that lies flat, with rounded corners."""
    m, _, b = _emit(name, pic)
    b.inputs['Emission Strength'].default_value = strength
    return box(name, x, y, z, w, d, 0.004, m, 0, corner=corner, parent=parent)


# ------------------------------------------------------------------ watch
def dial(w=832, h=992):
    im = Image.new('RGB', (w, h), (0, 0, 0))
    d = ImageDraw.Draw(im)
    f = lambda s: ImageFont.truetype(FONT, s)
    d.text((w - 70, 70), '9:41', (245, 246, 250), f(210), anchor='ra')
    d.text((70, 110), 'MON 28', (240, 110, 90), f(62))
    # The pulse of the last seconds, and the steps of each hour.
    beat = [0, 0, 0.12, 0, -0.1, 1, -0.32, 0, 0.05, 0.22, 0.1, 0, 0, 0]
    pts = [(60 + i * 9.2, 540 - beat[i % 14] * 150) for i in range(78)]
    d.line(pts, (255, 92, 92), 9, joint='curve')
    d.text((70, 612), '64', (245, 246, 250), f(120))
    d.text((222, 672), 'beats a minute', (160, 165, 175), f(46))
    for i, v in enumerate((2, 1, 1, 3, 9, 6, 4, 8, 5, 7, 12, 10, 4, 6)):
        d.rounded_rectangle((74 + i * 50, 910 - v * 11, 106 + i * 50, 912), 8, fill=(90, 190, 240))
    return np.asarray(im, np.float32) / 255


def watch(folder):
    """One unit is 1 cm. The screen is lifted off and lies beside the case."""
    reset(96)
    alu = mat('alu', (0.42, 0.43, 0.46), 0.3, 1, grain=0.0004, scale=160, spread=0.04)
    dark, black = mat('dark', (0.02, 0.02, 0.022), 0.5, 0.4, grain=0.001, scale=60), mat('black', (0.010, 0.010, 0.011), 0.42, grain=0.0008, scale=90)
    steel, gold = mat('steel', (0.6, 0.61, 0.63), 0.22, 1), mat('gold', (0.86, 0.58, 0.2), 0.22, 1)
    rubber = mat('band', (0.018, 0.028, 0.05), 0.62, grain=0.0012, scale=70, spread=0.05)
    dim = mat('dim', (0.25, 0.25, 0.255), 0.7)
    body = hung(1, (0.9, 0, 0.16))
    hollow('case', 3.9, 4.6, 0.86, 0.17, 1.15, alu, 0.14, 0.11, parent=body)
    box('seat', 0, 0, 0.62, 3.62, 4.32, 0.02, black, 0, corner=1.02, parent=body).hide_render = True
    box('ground', 0, 0, 0.141, 3.5, 4.2, 0.008, mat('ground', (0.03, 0.03, 0.033), 0.4, 0.7, grain=0.0006, scale=60), 0, corner=0.98, parent=body)
    # Crown and button on the right side.
    turned('crown', [(0, 0), (0.36, 0), (0.4, 0.04), (0.4, 0.17), (0.36, 0.2), (0, 0.2)], (1.94, 0.95, 0.44), steel, 64, body, 'X')
    for i in range(48):
        a = 2 * math.pi * i / 48
        o = box('rib', 0, 0, 0, 0.13, 0.014, 0.014, dark, 0, parent=body)
        o.location, o.rotation_euler = (2.05, 0.95 + 0.4 * math.cos(a), 0.44 + 0.4 * math.sin(a)), (a, 0, 0)
    box('button', 1.95, -0.75, 0.32, 0.06, 1.15, 0.24, alu, 0.025, 4, parent=body)
    # The band, running away over the table on both sides.
    for s in (-1, 1):
        pts = [(s * (2.2 + 0.0), 0.42), (s * 2.5, 0.42), (s * 2.9, 0.36), (s * 3.4, 0.22), (s * 4.0, 0.04), (s * 4.8, -0.08), (s * 9, -0.08)]
        fine = []
        for a, b in zip(pts, pts[1:]):
            fine += [(a[0] + (b[0] - a[0]) * t / 8, a[1] + (b[1] - a[1]) * t / 8) for t in range(8)]
        for _ in range(12):  # soften the bends
            fine = [fine[0]] + [((p[0] + 2 * q[0] + r[0]) / 4, (p[1] + 2 * q[1] + r[1]) / 4) for p, q, r in zip(fine, fine[1:], fine[2:])] + [fine[-1]]
        ribbon('band', fine if s > 0 else fine[::-1], 2.5, 0.2, rubber, body)
    # Inside: battery, the sealed computer with its marking, the motor that taps the wrist, ribbons and screws.
    foil = mat('foil', (0.016, 0.016, 0.018), 0.34, grain=0.01, scale=3, spread=0.08)
    box('battery', -0.62, -0.25, 0.15, 1.75, 2.75, 0.42, foil, 0.07, 5, corner=0.14, parent=body)
    write('Li-ion', (-0.62, 0.4, 0.5735), 0.2, dim, body)
    write('1.2 Wh', (-0.62, 0.05, 0.5735), 0.26, dim, body)
    sip = mat('sip', (0.36, 0.37, 0.39), 0.3, 1, grain=0.0002, scale=120, spread=0.03)
    ink = mat('laser', (0.05, 0.05, 0.055), 0.7)
    box('computer', 0.93, 0.1, 0.16, 1.22, 2.05, 0.3, sip, 0.03, 4, corner=0.12, parent=body)
    for i, t in enumerate(('NEXORA', 'W-26', '2 cores')):
        write(t, (0.93, 0.5 - i * 0.32, 0.4612), 0.2 if i else 0.22, ink, body)
    box('motor', 0.55, -1.62, 0.16, 1.5, 0.52, 0.36, steel, 0.06, 4, corner=0.08, parent=body)
    box('speaker', -0.2, 1.62, 0.16, 1.7, 0.5, 0.34, black, 0.05, 4, corner=0.1, parent=body)
    flex = mat('flex', (0.36, 0.17, 0.03), 0.33, coat=0.4)
    box('flex', 0.2, 1.22, 0.5, 1.1, 0.24, 0.012, flex, 0.003, parent=body)
    for x, y in ((-1.4, 1.35), (1.35, 1.45), (1.42, -1.3), (-1.42, -1.75)):
        turned('screw', [(0.09, 0), (0.09, 0.03), (0, 0.035)], (x, y, 0.42), steel, 24, body)
    for i in range(7):
        box('pin', 0.72 + i * 0.07, 1.22, 0.512, 0.035, 0.14, 0.006, gold, 0, parent=body)
    # The screen, propped up on the left, joined by its ribbon.
    lid = hung(1, (-3.35, -0.15, 0.42))
    lid.rotation_euler = (math.radians(6), math.radians(9), math.radians(9))
    glass = mat('glass', (0.004, 0.004, 0.005), 0.04, coat=1)
    box('lid', 0, 0, 0, 3.66, 4.36, 0.17, glass, 0.075, 6, corner=1.05, parent=lid)
    pad('dial', dial(), 0, 0, 0.1705, 3.2, 3.86, 0.8, lid, 1.5)
    tube('ribbon', [(-1.75, 0.6, 0.18), (-1.4, 0.68, 0.42), (-0.9, 0.72, 0.62), (-0.35, 0.8, 0.7), (0.2, 0.9, 0.66)], 0.05, flex)
    studio(1.0, (0, 0, 0), tone=0.05, front=700, power=1.1)
    camera((-0.75, -0.1, 0.35), 13.6, -16, 47, 32, blur=0.35)
    save(out(f'{folder}/watch', SIZE, 96), f'{folder}/watch')


# ------------------------------------------------------------------ phone
def phone(folder):
    """One unit is 1 cm. It lies on its long side to the reader, back glass taken off."""
    reset(96)
    W, D = 14.9, 7.2
    alu = mat('alu', (0.30, 0.36, 0.42), 0.32, 1, grain=0.0004, scale=160, spread=0.04)
    black, steel = mat('black', (0.010, 0.010, 0.011), 0.42, grain=0.0008, scale=90), mat('steel', (0.6, 0.61, 0.63), 0.22, 1, grain=0.001, scale=30)
    inner, gold = mat('inner', (0.035, 0.036, 0.04), 0.42, 0.7, grain=0.0006, scale=80), mat('gold', (0.86, 0.58, 0.2), 0.22, 1)
    dim, ink = mat('dim', (0.3, 0.3, 0.305), 0.7), mat('laser', (0.2, 0.2, 0.205), 0.8)
    flex, epoxy = mat('flex', (0.36, 0.17, 0.03), 0.33, coat=0.4), mat('epoxy', (0.014, 0.014, 0.016), 0.5, grain=0.0012, scale=80, spread=0.08)
    p = hung(1, (0, -0.7, 0.05))
    hollow('case', W, D, 0.72, 0.16, 1.0, alu, 0.1, 0.12, parent=p)
    box('floor', 0, 0, 0.1, W - 0.34, D - 0.34, 0.012, inner, 0, corner=0.84, parent=p)
    foil = mat('foil', (0.016, 0.016, 0.018), 0.34, grain=0.012, scale=2.4, spread=0.08)
    box('battery', 1.25, -1.05, 0.115, 8.3, 4.3, 0.42, foil, 0.09, 5, corner=0.18, parent=p)
    for i, (t, s) in enumerate((('NEXORA  Li-ion Battery', 0.34), ('3.89 V    14.3 Wh    3690 mAh', 0.24), ('Do not open, crush or heat', 0.2))):
        write(t, (1.25, -0.5 - i * 0.5, 0.5365), s, dim, p)
    for i in range(4):
        box('tab', 5.55, -2.4 + i * 0.9, 0.3, 0.34, 0.26, 0.014, mat('white', (0.7, 0.7, 0.7), 0.5), 0.003, parent=p)
    # The main board: a long strip above the battery and a wide part beside the cameras.
    BW, BD = 8.6, 1.85
    bx, by = 1.1, 2.28
    chips = [('soc', -1.7, 0, 1.45, 1.4, 0.13, ()), ('flash', 0.35, 0.05, 1.25, 1.1, 0.11, ()), ('modem', 2.0, 0.1, 1.15, 1.15, 0.1, ()), ('power', -3.45, 0.25, 0.9, 0.9, 0.09, ()), ('radio', 3.5, 0.3, 0.8, 0.6, 0.08, ()), ('u', 3.55, -0.5, 0.6, 0.4, 0.07, ()), ('u2', -3.4, -0.6, 0.7, 0.32, 0.07, ())]
    c, h, m = art(4000, BW, BD, chips, [], lambda bundle: None, 'NEXORA  PH-26')
    plate = hung(1, (bx, by, 0.2), p)
    box('board', 0, 0, 0, BW, BD, 0.08, mat('fr4', (0.05, 0.05, 0.045), 0.75), 0.006, 2, corner=0.12, parent=plate, top=maps('lacquer', c, 0.34, m, h, 0.003, coat=0.35))
    names = {'soc': ('NEXORA', 'P-26', '6 cores'), 'flash': ('NAND', '256 GB'), 'modem': ('5G', 'MODEM'), 'power': ('PMIC',), 'radio': ('WI-FI',)}
    for n, x, y, w, d, hh, _ in chips:
        box(n, x, y, 0.08, w, d, hh, epoxy, 0.012, 3, parent=plate)
        for i, t in enumerate(names.get(n, ())):
            k = len(names[n])
            write(t, (x, y + ((k - 1) / 2 - i) * 0.26, 0.0812 + hh), 0.19, ink, plate)
    passives(plate, [(x, y, w + 0.1, d + 0.1) for _, x, y, w, d, *_ in chips], 230, 6, BW, BD)
    # Cameras, at the left end.
    lens, rim = mat('lens', (0.006, 0.008, 0.02), 0.03, coat=1), mat('rim', (0.08, 0.08, 0.085), 0.25, 1)
    for i, (x, y) in enumerate(((-5.55, 1.85), (-5.55, -0.35))):
        box('camera', x, y, 0.115, 2.0, 2.0, 0.5, steel, 0.06, 4, corner=0.2, parent=p)
        turned('camera', [(0.82, 0), (0.82, 0.2), (0.74, 0.24), (0.66, 0.24), (0.6, 0.14), (0.42, 0.10), (0.4, 0.05), (0, 0.05)], (x, y, 0.615), rim, 96, p)
        turned('glass', [(0.6, 0), (0.5, 0.05), (0.3, 0.09), (0, 0.105)], (x, y, 0.72), lens, 96, p)
        turned('ring', [(0.84, 0), (0.84, 0.03), (0.79, 0.03), (0.79, 0)], (x, y, 0.62), gold, 96, p)
        box('cable', x + 1.3, y, 0.3, 0.7, 0.5, 0.014, flex, 0.004, parent=p)
    box('flash-light', -5.55, -1.85, 0.115, 0.7, 0.7, 0.4, mat('lamp', (0.75, 0.68, 0.4), 0.3, coat=0.6), 0.05, 4, corner=0.3, parent=p)
    box('speaker', -5.6, -2.75, 0.115, 2.2, 0.75, 0.4, black, 0.05, 4, corner=0.12, parent=p)
    # Right end: motor, loudspeaker, socket.
    box('motor', 6.35, 1.6, 0.115, 1.0, 2.1, 0.42, steel, 0.05, 4, corner=0.08, parent=p)
    box('loud', 6.35, -1.9, 0.115, 1.0, 2.5, 0.42, black, 0.06, 4, corner=0.14, parent=p)
    box('usb', 6.75, -0.05, 0.15, 0.75, 0.95, 0.34, steel, 0.05, 4, corner=0.05, parent=p)
    box('strip', 5.95, 0.0, 0.5, 0.35, 4.6, 0.014, flex, 0.004, parent=p)
    for x, y in ((-6.9, 3.0), (-4.2, 2.95), (5.7, 2.95), (6.85, 3.0), (6.9, -3.0), (-6.95, -2.2), (-4.3, -1.3), (5.62, -3.0)):
        turned('post', [(0.17, 0), (0.15, 0.4)], (x, y, 0.1), alu, 24, p)
        turned('screw', [(0.11, 0), (0.11, 0.04), (0.05, 0.045), (0.05, 0.02), (0, 0.02)], (x, y, 0.5), steel, 24, p)
    # The back glass with the charging coil on its inner side, lying behind.
    back = hung(1, (1.2, 7.3, 0.05))
    back.rotation_euler = (0, 0, math.radians(-5))
    box('back', 0, 0, 0, W, D, 0.08, mat('backglass', (0.014, 0.018, 0.024), 0.5, coat=0.15, grain=0.0004, scale=80), 0.03, 4, corner=1.0, parent=back)
    copper = mat('copper', (0.80, 0.40, 0.2), 0.25, 1)
    for i in range(13):
        r = 1.15 + i * 0.105
        turned('coil', [(r, 0), (r + 0.075, 0), (r + 0.075, 0.05), (r, 0.05), (r, 0)], (0.6, 0, 0.085), copper, 96, back)
    studio(1.35, (0, 1, 0), tone=0.05, front=700, power=1.1)
    camera((-0.1, 0.35, 0.3), 23.6, -13, 48, 32, blur=0.35)
    save(out(f'{folder}/phone', SIZE, 96), f'{folder}/phone')


# ------------------------------------------------------------------ server
def server(folder):
    """One unit is 5 cm: a flat case for a rack, 44 by 76 cm, lid off. The front with its drives points to the reader."""
    reset(96)
    W, D, H = 8.8, 15.2, 0.86
    zinc = mat('zinc', (0.50, 0.51, 0.52), 0.34, 1, grain=0.0015, scale=9, spread=0.09)
    black, dark = mat('black', (0.012, 0.012, 0.013), 0.45, grain=0.001, scale=60), mat('hole', (0.002, 0.002, 0.002), 0.9)
    alu, nickel = mat('fins', (0.66, 0.67, 0.69), 0.28, 1, grain=0.0008, scale=40), mat('nickel', (0.5, 0.5, 0.49), 0.3, 1, grain=0.0003, scale=60, spread=0.03)
    gold, green = mat('gold', (0.86, 0.58, 0.2), 0.22, 1), mat('dimm', (0.008, 0.03, 0.022), 0.36, coat=0.4)
    ink, epoxy = mat('laser', (0.09, 0.09, 0.095), 0.7), mat('epoxy', (0.014, 0.014, 0.016), 0.5, grain=0.0012, scale=80)
    led, amber = glow('led', (0.15, 1, 0.35), 5), glow('led2', (0.2, 0.5, 1), 5)
    box('floor', 0, 0, 0, W, D, 0.03, zinc, 0.004, 1)
    for s in (-1, 1):
        box('wall', s * (W / 2 - 0.015), 0, 0, 0.03, D, H, zinc, 0.004, 1)
    box('wall', 0, D / 2 - 0.015, 0, W, 0.03, H, zinc, 0.004, 1)
    # Front: ten drives in their frames.
    fy = -D / 2
    for i, x in enumerate(grid(10, 0.86)):
        box('drive', x, fy + 1.1, 0.06, 0.78, 2.1, 0.7, black, 0.012, 2)
        box('tray', x, fy + 0.05, 0.05, 0.81, 0.14, 0.74, mat('tray', (0.05, 0.052, 0.056), 0.4, 0.5, grain=0.001, scale=50), 0.02, 3)
        for k in range(9):
            box('slot', x - 0.06, fy - 0.022, 0.14 + k * 0.065, 0.5, 0.004, 0.03, dark, 0)
        box('led', x + 0.32, fy - 0.022, 0.62, 0.035, 0.006, 0.035, led, 0)
        box('led', x + 0.32, fy - 0.022, 0.54, 0.035, 0.006, 0.035, amber if i % 3 else led, 0)
        box('label', x, fy + 1.25, 0.7605, 0.6, 1.1, 0.002, mat('paper', (0.45, 0.46, 0.47), 0.7), 0)
        write('SSD 7.6 TB', (x, fy + 1.25, 0.764), 0.1, mat('print', (0.03, 0.03, 0.03), 0.7), turn=90)
    box('lintel', 0, fy + 2.4, 0.04, W - 0.1, 0.05, 0.74, mat('plane', (0.01, 0.045, 0.03), 0.4, coat=0.3), 0.004, 1)
    # Eight fans.
    for x in grid(8, 1.06):
        hollow('fan', 1.0, 0.95, 0.78, 0.04, 0.05, black, 0.02, 0.01, at=(x, fy + 3.15, 0.04))
        box('fanbody', x, fy + 3.15, 0.05, 0.9, 0.5, 0.7, black, 0.02, 2)
        turned('fanhub', [(0, 0), (0.17, 0), (0.17, 0.06), (0, 0.07)], (x, fy + 2.86, 0.42), epoxy, 40, axis='Y')
        box('clip', x, fy + 3.15, 0.8, 0.3, 0.6, 0.025, mat('blue', (0.02, 0.09, 0.30), 0.45), 0.02, 3)
        for k in range(6):
            box('guard', x, fy + 2.68, 0.12 + k * 0.115, 0.9, 0.01, 0.015, nickel, 0)
    # The board.
    BW, BD, by = 8.5, 10.6, 2.2
    c, h, m = art(4400, BW, BD, [], [(-4, 5), (4, 5), (-4, -5), (4, -5), (0, 5)], lambda b: None, 'NEXORA  SV-26')
    box('board', 0, by, 0.07, BW, BD, 0.05, mat('fr4', (0.05, 0.05, 0.045), 0.75), 0.004, 1, top=maps('lacquer', c, 0.34, m, h, 0.003, coat=0.35))
    z = 0.12
    taken = []
    # Two processors: one under its cooler, one bare. Twelve memory sticks for each, six on each side.
    for s, cx in ((-1, -2.12), (1, 2.12)):
        cy = -0.55
        box('socket', cx, cy, z, 1.75, 2.35, 0.09, black, 0.02, 2, corner=0.05)
        for a, b in ((-1, 0), (1, 0)):
            box('rail', cx + a * 0.83, cy, z + 0.09, 0.09, 2.3, 0.05, nickel, 0.015, 3)
        box('cpu', cx, cy, z + 0.09, 1.44, 1.52, 0.03, mat('carrier', (0.012, 0.045, 0.03), 0.35, coat=0.4), 0.004, 1)
        box('lid', cx, cy, z + 0.12, 1.36, 1.44, 0.07, nickel, 0.03, 4, corner=0.12)
        taken.append((cx, cy, 1.9, 2.6))
        if s < 0:
            for i, t in enumerate(('NEXORA', 'SERVER 26', '192 cores')):
                write(t, (cx, cy + 0.32 - i * 0.32, z + 0.1912), 0.2, ink)
        else:
            box('base', cx, cy, z + 0.19, 1.62, 2.5, 0.08, alu, 0.01, 2)
            f = box('fin', 0, 0, 0, 0.012, 2.5, 0.42, alu, 0)
            many('fin', f, [(cx + x, cy, z + 0.27) for x in grid(46, 0.0352)])
            for x in (-0.45, 0, 0.45):
                tube('pipe', [(cx + x, cy - 1.42, z + 0.24), (cx + x, cy - 1.36, z + 0.42), (cx + x, cy + 1.36, z + 0.42), (cx + x, cy + 1.42, z + 0.24)], 0.055, mat('copper', (0.78, 0.38, 0.2), 0.24, 1))
            for a in (-1, 1):
                for b in (-1, 1):
                    turned('screw', [(0.09, 0), (0.09, 0.16), (0.04, 0.17), (0, 0.17)], (cx + a * 0.72, cy + b * 1.12, z + 0.69), nickel, 24)
        for t in (-1, 1):
            for i in range(6):
                x = cx + t * (1.12 + i * 0.155)
                box('slot', x, cy, z, 0.11, 2.85, 0.12, black, 0.006, 1)
                box('stick', x, cy, z + 0.1, 0.026, 2.66, 0.55, green, 0.003, 1)
                for k in range(10):
                    if k not in (4, 5):
                        box('ram', x, cy - 1.12 + k * 0.249, z + 0.26, 0.062, 0.2, 0.3, epoxy, 0.004, 1)
                box('ram', x, cy, z + 0.3, 0.056, 0.14, 0.14, epoxy, 0.004, 1)
                box('edge', x, cy, z + 0.104, 0.03, 2.5, 0.025, gold, 0)
                for e in (-1, 1):
                    box('latch', x, cy + e * 1.42, z + 0.08, 0.075, 0.1, 0.34, mat('latch', (0.35, 0.36, 0.37), 0.5), 0.01, 2)
            taken.append((cx + t * 1.5, cy, 1.05, 3.1))
    # Rear: voltage converters, cards, network, two power supplies.
    coil = mat('coil', (0.075, 0.077, 0.082), 0.5, 0.25, grain=0.003, scale=60)
    can = mat('can', (0.55, 0.55, 0.56), 0.25, 1)
    for cx in (-2.12, 2.12):
        for i, x in enumerate(grid(8, 0.24)):
            box('coil', cx + x, 1.75, z, 0.2, 0.22, 0.14, coil, 0.012, 2)
            turned('can', [(0.07, 0), (0.07, 0.15), (0.06, 0.165), (0, 0.165)], (cx + x, 2.05, z), can, 24)
        taken.append((cx, 1.9, 2.1, 0.7))
    for s in (-1, 1):
        box('supply', s * 3.35, 5.55, 0.12, 1.55, 3.6, 0.68, zinc, 0.012, 2)
        write('2400 W', (s * 3.35, 5.0, 0.8022), 0.24, mat('print2', (0.05, 0.05, 0.05), 0.7))
        for i in range(12):
            for k in range(5):
                box('vent', s * 3.35 - 0.55 + i * 0.1, 3.9 + k * 0.1, 0.8, 0.06, 0.06, 0.003, dark, 0)
        taken.append((s * 3.35, 5.55, 1.7, 3.8))
    box('riser', 0, 4.9, z, 0.05, 3.4, 0.62, green, 0.004, 1)
    box('card', -0.95, 5.2, 0.55, 1.5, 3.0, 0.03, green, 0.004, 1)
    box('sink', -0.95, 4.9, 0.58, 0.9, 1.0, 0.03, alu, 0.004, 1)
    many('cfin', box('cfin', 0, 0, 0, 0.02, 1.0, 0.15, alu, 0), [(-0.95 + x, 4.9, 0.61) for x in grid(18, 0.05)])
    for y in (6.35, 6.35):
        for x in (-1.35, -0.6):
            box('cage', x, 6.6, 0.58, 0.55, 1.1, 0.2, nickel, 0.01, 2)
    taken.append((-0.5, 5.2, 2.3, 3.9))
    box('chip', 1.05, 4.0, z, 0.7, 0.7, 0.08, epoxy, 0.01, 2)
    write('BMC', (1.05, 4.0, z + 0.0812), 0.18, mat('l2', (0.2, 0.2, 0.2), 0.8))
    turned('coin', [(0.2, 0), (0.2, 0.06), (0.17, 0.065), (0, 0.065)], (1.6, 5.2, z), nickel, 48)
    taken += [(1.05, 4.0, 0.8, 0.8), (1.6, 5.2, 0.5, 0.5)]
    shelf = hung(1, (0, by, z))
    passives(shelf, [(a, b - by, w, d) for a, b, w, d in taken], 620, 11, BW, BD)
    for k, r in enumerate((0.0, 0.09, 0.18)):
        tube('wire', [(-4.2 + r, fy + 3.8, 0.2), (-4.22 + r, -1.5, 0.24), (-4.18 + r, 2.6, 0.24), (-3.9 + r, 3.6, 0.3)], 0.035, mat(f'w{k}', ((0.35, 0.02, 0.02), (0.02, 0.02, 0.02), (0.35, 0.26, 0.02))[k], 0.45))
    studio(1.7, (0, 0, 0), tone=0.045, front=800, power=1.2)
    camera((-0.35, -0.75, 0.3), 25.8, -26, 49, 32, blur=0.6)
    save(out(f'{folder}/server', SIZE, 96), f'{folder}/server')


# ------------------------------------------------------------------ hall
def hall(folder):
    """One unit is 1 m. An aisle between two rows of cabinets."""
    s = reset(140)
    paint = mat('paint', (0.05, 0.054, 0.062), 0.32, 0.3, grain=0.0004, scale=60, coat=0.25)
    frame, dark = mat('frame', (0.16, 0.17, 0.19), 0.32, 0.9), mat('hole', (0.002, 0.002, 0.003), 0.8)
    steel = mat('steel', (0.55, 0.56, 0.58), 0.3, 1, grain=0.0008, scale=20)
    r = np.random.default_rng(3)
    # One door: a field of blades behind a frame, drawn once and used with four patterns of lamps.
    def door(seed):
        rr = np.random.default_rng(seed)
        w, h = 900, 2200
        im = Image.new('RGB', (w, h), (5, 6, 8))
        d = ImageDraw.Draw(im)
        for f in range(2):
            top = 90 + f * 1060
            for i in range(16):
                y = top + i * 60
                d.rounded_rectangle((60, y, w - 60, y + 50), 5, fill=(58, 62, 72), outline=(104, 110, 124), width=2)
                for k in range(38):
                    d.rectangle((90 + k * 15, y + 14, 98 + k * 15, y + 36), fill=(10, 11, 14))
                d.rounded_rectangle((690, y + 10, 800, y + 40), 4, fill=(150, 156, 168))
        lamps = Image.new('RGB', (w, h), (0, 0, 0))
        q = ImageDraw.Draw(lamps)
        for f in range(2):
            for i in range(16):
                y = 90 + f * 1060 + i * 60
                for k in range(4):
                    c = [(40, 255, 110), (40, 255, 110), (60, 150, 255), (0, 0, 0)][rr.integers(0, 4)]
                    q.ellipse((815 + (k % 2) * 14 - 60, y + 13 + (k // 2) * 15, 823 + (k % 2) * 14 - 60, y + 21 + (k // 2) * 15), fill=c)
                q.rectangle((66, y + 6, 72, y + 44), fill=(30, 120, 255))
        a = np.asarray(im, np.float32) / 255
        m = maps(f'door{seed}', a, 0.35, 0.6, np.asarray(im.convert('L'), np.float32) / 255, 0.004, coat=0.3)
        t = m.node_tree
        b = t.nodes['Principled BSDF']
        n = t.nodes.new('ShaderNodeTexImage')
        n.image = image(f'lamps{seed}', np.asarray(lamps, np.float32) / 255)
        t.links.new(n.outputs['Color'], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = 7
        return m

    def cabinet(seed):
        box('cab', 0, 0, 0, 1.2, 0.9, 2.3, paint, 0.012, 3)
        for x in (-0.575, 0.575):
            box('post', x, 0.462, 0.02, 0.05, 0.03, 2.26, frame, 0.006, 2)
        for z in (0.02, 1.13, 2.24):
            box('beam', 0, 0.462, z, 1.2, 0.03, 0.045, frame, 0.006, 2)
        me = bpy.data.meshes.new('face')
        me.from_pydata([(0.55, 0.4585, 0.05), (-0.55, 0.4585, 0.05), (-0.55, 0.4585, 2.25), (0.55, 0.4585, 2.25)], [], [(0, 1, 2, 3)])
        uv = me.uv_layers.new()
        for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
            uv.data[i].uv = c
        me.materials.append(door(seed))
        o = bpy.data.objects.new('face', me)
        bpy.context.collection.objects.link(o)
        for k in range(2):  # pipes for the cooling water
            tube('pipe', [(-0.3 + k * 0.6, 0.2, 2.3), (-0.3 + k * 0.6, 0.2, 2.75)], 0.04, mat(f'hose{k}', ((0.02, 0.10, 0.30), (0.30, 0.03, 0.03))[k], 0.4))
    kinds = [stamp(f'cab{i}', lambda i=i: cabinet(i)) for i in range(4)]
    N = 16
    for side in (-1, 1):
        for i in range(N):
            o = press(kinds[int(r.integers(0, 4))], (side * 1.75, 1.0 + i * 1.23, 0.0), 1)
            o.rotation_euler = (0, 0, math.radians(90 * side))
    # Floor of tiles, ceiling with trays and lamps, the far wall.
    tile = np.full((512, 512, 3), 0.42, np.float32)
    tile[:6], tile[-6:], tile[:, :6], tile[:, -6:] = (0.12,) * 4
    tile += np.random.default_rng(1).normal(0, 0.008, (512, 512, 1)).astype(np.float32)
    white = maps('tile', tile.clip(0, 1), 0.16, 0.0, coat=0.5)
    for i in range(-3, 4):
        for j in range(-4, 36):
            box('tile', i * 0.6, j * 0.6, -0.04, 0.6, 0.6, 0.04, dark, 0, top=white)
    box('ceiling', 0, 10, 3.55, 9, 26, 0.05, mat('ceil', (0.16, 0.17, 0.19), 0.8), 0)
    box('end', 0, 20.9, 0, 9, 0.1, 3.6, mat('end', (0.30, 0.32, 0.36), 0.5), 0)
    lamp = glow('lamp', (0.86, 0.93, 1), 22)
    for j in range(9):
        box('lamp', 0, 0.8 + j * 2.3, 3.49, 0.16, 1.7, 0.03, lamp, 0)
    for sx in (-1, 1):
        for k in range(8):
            tube('cable', [(sx * (0.95 + k * 0.035), -3, 2.92 + (k % 3) * 0.03), (sx * (0.95 + k * 0.035), 20, 2.92 + ((k + 1) % 3) * 0.03)], 0.014, mat(f'c{k % 3}', ((0.02, 0.14, 0.36), (0.45, 0.30, 0.02), (0.05, 0.05, 0.055))[k % 3], 0.45))
        for e in (0.92, 1.26):
            box('tray', sx * e, 9, 2.86, 0.015, 24, 0.1, steel, 0)
        for j in range(60):
            box('rung', sx * 1.09, -2.5 + j * 0.4, 2.86, 0.34, 0.03, 0.015, steel, 0)
        for k, c in enumerate(((0.02, 0.10, 0.30), (0.30, 0.03, 0.03))):
            tube('main', [(sx * (1.62 + k * 0.28), -3, 2.82), (sx * (1.62 + k * 0.28), 20, 2.82)], 0.08, mat(f'main{k}', c, 0.35, coat=0.3))
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.05, 0.056, 0.07, 1)
    d = bpy.data.lights.new('front', 'AREA')
    d.shape, d.size, d.size_y, d.energy, d.color = 'RECTANGLE', 3, 1.4, 320, (0.9, 0.95, 1)
    o = bpy.data.objects.new('front', d)
    o.location, o.rotation_euler = (0, -2.5, 3.1), (math.radians(35), 0, 0)
    bpy.context.collection.objects.link(o)
    cam = bpy.data.cameras.new('cam')
    c = bpy.data.objects.new('cam', cam)
    bpy.context.collection.objects.link(c)
    s.camera = c
    cam.sensor_fit, cam.angle = 'VERTICAL', math.radians(58)
    c.location = (-0.35, -1.7, 1.6)
    c.rotation_euler = (Vector((0.12, 6, 1.35)) - c.location).to_track_quat('-Z', 'Y').to_euler()
    save(out(f'{folder}/hall', SIZE, 140), f'{folder}/hall')


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    if os.environ.get('FAST'):
        SIZE = (720, 540)
        full = out
        out = lambda path, size, samples=0, **k: full(path, size, int(os.environ['FAST']), **k)
    for n in sys.argv[2:]:
        globals()[n](sys.argv[1])
