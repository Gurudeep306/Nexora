"""The graphics card of chapter 15 with its cooler off, and three plates of silicon seen from close: a whole graphics
processor, one group of its lanes, and a grid of multipliers. The plates come from beyond/kit/scenes.ts.

    node --experimental-strip-types scripts/coa/stops.mjs /tmp/coa-stops.json
    python scripts/coa/parts/models_gpu.py public/coa/gpu card gpu lanes grid
"""
import json
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from plates import *
from faces import face
from models_board import art, passives
from models_old import out, save

SCENES = json.load(open(os.environ.get('STOPS', '/tmp/coa-stops.json')))['scenes']


def inside(kind, x, y, w, d):
    """What a block is made of when you look closer: a group has rows of lanes and its registers."""
    if kind == 'group':
        out = [(x, y + d * 0.40, w * 0.94, d * 0.13, 'logic', 'small'), (x, y - d * 0.41, w * 0.94, d * 0.12, 'sram', 'sram')]
        for r in range(4):
            for c in range(8):
                out.append((x + (c - 3.5) * w * 0.118, y + d * (0.235 - r * 0.165), w * 0.105, d * 0.135, 'logic', 'gpu'))
        return out
    if kind == 'lane':
        return [(x - w * 0.33, y, w * 0.26, d * 0.86, 'sram', 'npu'), (x + w * 0.16, y + d * 0.2, w * 0.6, d * 0.44, 'logic', 'gpu'), (x + w * 0.16, y - d * 0.25, w * 0.6, d * 0.36, 'logic', 'small')]
    if kind == 'cell':
        return [(x - w * 0.12, y + d * 0.08, w * 0.66, d * 0.7, 'logic', 'gpu'), (x + w * 0.36, y, w * 0.2, d * 0.9, 'sram', 'sram'), (x - w * 0.12, y - d * 0.39, w * 0.66, d * 0.14, 'sram', 'npu')]
    return []


def blocks(name):
    b = []
    for p in SCENES[name]['parts']:
        q = (p['x'], -p['z'], p['w'], p['d'])
        b.append((*q, *p['of']))
        b += inside({'g': 'group', 'l': 'lane', 'c': 'cell'}.get(p['id'][0]) if p['id'][1].isdigit() else None, *q)
    return b


def plate(folder, name):
    """The silicon fills the picture; beyond its edge it goes on, out of focus."""
    s = SCENES[name]
    w, d = s['plate']
    reset(64)
    col, ro, he = face((w, d), blocks(name), 3600)
    m = maps(name, col, ro, 0.8, he, 0.0012, coat=0.25)
    # The silicon round it, one level lower.
    c2, r2, h2 = face((40, 40), [(x * 5 + (y % 2), y * 5, 4.6, 4.6, 'logic' if (x + y) % 2 else 'sram', 'sea') for x in range(-3, 4) for y in range(-3, 4)], 2048)
    box('round', 0, 0, -0.1, 40, 40, 0.09, maps('round', c2 * 0.6, r2, 0.8, h2, 0.002, coat=0.2), 0, top=maps('round', c2 * 0.6, r2, 0.8, h2, 0.002, coat=0.2))
    box('plate', 0, 0, -0.012, w, d, 0.012, m, 0, top=m)
    c = s['cam']
    studio(c['far'] / 16, c['at'], floor=False, front=900, power=c['power'])
    camera(c['at'], c['far'], c['turn'], c['tip'], 32, blur=0.16 * 17 / c['far'])
    save(out(f'{folder}/{name}', (1440, 1080), 48), f'{folder}/{name}')


# ------------------------------------------------------------------ the card
W, D = 14.6, 6.6
AT = (0.6, 0.35)
RAM = [(AT[0] + s * 2.35, AT[1] + y, 0) for s in (-1, 1) for y in (-0.95, 0.95)] + [(AT[0] + x, AT[1] + 2.3, 1) for x in (-0.95, 0.95)] + [(AT[0] + x, AT[1] - 2.3, 1) for x in (-0.95, 0.95)]
HOLES = [(AT[0] + a * 1.75, AT[1] + b * 1.75) for a in (-1, 1) for b in (-1, 1)] + [(-6.7, 2.7), (6.8, -2.6)]


def roads(bundle):
    x, y = AT
    for s in (-1, 1):
        for v in (-0.95, 0.95):
            bundle(x + s * 1.3, y + v * 0.7, [(s * 0.2, 0), (s * 0.18, v * 0.2), (s * 0.3, 0)], 22, 0.03)
            bundle(x + v * 0.7, y + s * 1.3, [(0, s * 0.2), (v * 0.2, s * 0.18), (0, s * 0.3)], 22, 0.03)
    for i in range(4):
        bundle(-0.9 + i * 0.75, -1.3, [(0, -0.6), (-0.5, -0.5), (0, -0.75)], 9, 0.045)
    for i in range(3):
        bundle(-1.0, 1.0 + i * 0.42, [(-2.0, 0), (-0.3, 0.3), (-2.6, 0)], 6, 0.04)


def card(folder):
    reset(64)
    chips = [(f'v{i}', a, b, *((1.3, 1.0) if t else (1.0, 1.3)), 0.12, ()) for i, (a, b, t) in enumerate(RAM)]
    c, h, m = art(4380, W, D, chips, HOLES, roads, 'NEXORA  GX-26  REV A')
    top = maps('lacquer', c, 0.34, m, h, 0.004, coat=0.35)
    box('plate', 0, 0, 0, W, D, 0.12, mat('fr4', (0.05, 0.05, 0.045), 0.75, grain=0.004, scale=30), 0.008, 2, corner=0.12, top=top)
    epoxy, ink = mat('epoxy', (0.014, 0.014, 0.016), 0.55, grain=0.0016, scale=70, spread=0.08), mat('laser', (0.17, 0.17, 0.175), 0.8)
    tin, gold = mat('tin', (0.72, 0.72, 0.7), 0.27, 1, grain=0.003, scale=16), mat('gold', (0.86, 0.58, 0.2), 0.24, 1, spread=0.05, scale=6)
    for i, (x, y, t) in enumerate(RAM):
        w, d = (1.3, 1.0) if t else (1.0, 1.3)
        box('ram', x, y, 0.135, w, d, 0.12, epoxy, 0.012, 3)
        for k, s in enumerate(('NEXORA', 'GDDR7', f'2 GB  {i + 1}K')):
            write(s, (x, y + 0.2 - k * 0.2, 0.2562), 0.13, ink)
    # The processor: carrier, stiffening frame, bare chip.
    x, y = AT
    green = mat('carrier', (0.012, 0.045, 0.03), 0.35, coat=0.4, grain=0.002, scale=30)
    box('carrier', x, y, 0.14, 2.75, 2.75, 0.07, green, 0.01, 2, corner=0.05)
    nickel = mat('nickel', (0.52, 0.52, 0.51), 0.3, 1, grain=0.003, scale=8, spread=0.06)
    for a, b, w, d in ((0, 1.25, 2.7, 0.2), (0, -1.25, 2.7, 0.2), (1.25, 0, 0.2, 2.3), (-1.25, 0, 0.2, 2.3)):
        box('frame', x + a, y + b, 0.21, w, d, 0.05, nickel, 0.012, 2)
    col, ro, he = face((10, 8), blocks('gpu'), 3000)
    box('fill', x, y, 0.205, 1.92, 1.6, 0.04, mat('underfill', (0.03, 0.028, 0.026), 0.35), 0.03, 3, corner=0.08)
    box('die', x, y, 0.215, 1.8, 1.46, 0.09, mat('silicon', (0.16, 0.16, 0.18), 0.12, 0.9), 0.004, 2, top=maps('die', col, ro, 0.82, he, 0.0015, coat=0.6))
    clay = mat('ceramic', (0.2, 0.125, 0.08), 0.45, grain=0.001, scale=20)
    for s in (-1, 1):
        for i in range(9):
            box('cap', x + (i - 4) * 0.19, y + s * 0.97, 0.21, 0.06, 0.11, 0.055, clay, 0.006, 2)
            for e in (-1, 1):
                box('capend', x + (i - 4) * 0.19, y + s * 0.97 + e * 0.052, 0.208, 0.066, 0.034, 0.06, tin, 0.007, 2)
    # Power: a row of coils on each side, switches beside them, and round capacitors.
    coil, polymer = mat('coil', (0.075, 0.077, 0.082), 0.5, 0.25, grain=0.003, scale=60), mat('sleeve', (0.55, 0.55, 0.56), 0.25, 1, grain=0.002, scale=10)
    for cx, n in ((-3.9, 7), (5.0, 7)):
        for i in range(n):
            yy = 2.35 - i * 0.72
            box('coil', cx, yy, 0.12, 0.62, 0.6, 0.36, coil, 0.04, 3, corner=0.06)
            write('R10', (cx, yy, 0.4812), 0.17, ink, turn=90)
            s = 1 if cx < 0 else -1
            box('switch', cx + s * 0.62, yy, 0.125, 0.42, 0.5, 0.07, epoxy, 0.01, 2)
            turned('can', [(0.24, 0), (0.24, 0.42), (0.21, 0.46), (0, 0.46)], (cx - s * 0.68, yy, 0.12), polymer, 40)
            box('mark', cx - s * 0.68, yy + 0.1, 0.5802, 0.3, 0.12, 0.002, mat('blue', (0.02, 0.05, 0.16), 0.5), 0)
    # Power plug, contacts to the main board, screws, and the plate with the sockets for screens.
    black = mat('socket', (0.012, 0.012, 0.013), 0.42, grain=0.002, scale=30)
    dark = mat('hole', (0.002, 0.002, 0.002), 0.9)
    box('plug', 3.1, 2.95, 0.12, 2.0, 0.6, 0.62, black, 0.03, 3)
    for i in range(6):
        for k in range(2):
            box('way', 2.28 + i * 0.328, 3.2502, 0.18 + k * 0.27, 0.24, 0.004, 0.22, dark, 0)
        box('pin', 2.28 + i * 0.328, 2.62, 0.12, 0.12, 0.12, 0.02, tin, 0.004, 1)
    box('tongue', -1.9, -D / 2 - 0.3, 0, 6.6, 0.75, 0.12, mat('lack', (0.012, 0.016, 0.019), 0.34, coat=0.35), 0.01, 2)
    finger = box('finger', 0, 0, 0, 0.055, 0.5, 0.006, gold, 0.002, 1)
    many('finger', finger, [(-5.1 + i * 0.08, -D / 2 - 0.36, 0.1185) for i in range(82) if not 14 < i < 18])
    steel = mat('steel', (0.55, 0.56, 0.58), 0.24, 1, spread=0.06, scale=8, grain=0.002)
    for hx, hy in HOLES:
        turned('ring', [(0.17, 0), (0.17, 0.02), (0.1, 0.02), (0.1, 0)], (hx, hy, 0.12), gold, 40)
        turned('hole', [(0.1, 0), (0.1, 0.012), (0, 0.012)], (hx, hy, 0.12), dark, 32)
    box('bracket', -W / 2 - 0.16, 0.1, -0.35, 0.09, 7.0, 1.9, steel, 0.015, 2)
    for i in range(4):
        yy = 2.2 - i * 1.25
        box('port', -W / 2 + 0.42, yy, 0.12, 1.05, 0.86, 0.42, steel, 0.03, 3)
        box('portin', -W / 2 + 0.94, yy, 0.2, 0.02, 0.6, 0.2, black, 0)
    taken = [(a, b, *((1.42, 1.12) if t else (1.12, 1.42))) for a, b, t in RAM] + [(*AT, 2.95, 2.95), (-3.9, 0.2, 2.2, 5.2), (5.0, 0.2, 2.2, 5.2), (3.1, 2.9, 2.2, 0.9), (-W / 2 + 0.4, 0.3, 1.3, 5.2)] + [(a, b, 0.42, 0.42) for a, b in HOLES]
    passives(None, taken, 420, 4, W, D)
    studio(1.5, front=700, power=1.15)
    camera((-0.1, -0.35, 0.1), 21.5, -20, 44, 32, blur=0.2)
    save(out(f'{folder}/card', (1440, 1080), 96), f'{folder}/card')


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for n in sys.argv[2:]:
        card(sys.argv[1]) if n == 'card' else plate(sys.argv[1], n)
