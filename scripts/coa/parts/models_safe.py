"""Lessons 14-07 and 16-04: four drives in a case, all in and all pulled out; two processors with their own memory on one
board; a memory module with a ninth chip. Places and camera of the first two come from beyond/kit/scenes.ts.

    node --experimental-strip-types scripts/coa/stops.mjs /tmp/coa-stops.json
    python scripts/coa/parts/models_safe.py public/coa/safe bay sockets module
"""
import os
import random
import sys
sys.path.insert(0, os.path.dirname(__file__))
from plates import *
from models_board import art, passives
from models_gpu import SCENES
from models_machines import grid, hollow
from models_old import out, save

SIZE = (1440, 1080)


def look(name, blur=0.16):
    c = SCENES[name]['cam']
    camera(c['at'], c['far'], c['turn'], c['tip'], 32, blur=blur)


def bay(folder):
    for pulled in (0, 1):
        _bay(pulled)
        save(out(f'{folder}/bay{"-out" if pulled else ""}', SIZE, 96), f'{folder}/bay{"-out" if pulled else ""}')


def _bay(pulled):
    reset(96)
    zinc = mat('zinc', (0.42, 0.43, 0.45), 0.34, 1, grain=0.0015, scale=9, spread=0.08)
    alu = mat('alu', (0.60, 0.61, 0.63), 0.26, 1, grain=0.0008, scale=40)
    black = mat('black', (0.014, 0.014, 0.016), 0.42, grain=0.001, scale=60)
    sled = mat('sled', (0.05, 0.053, 0.058), 0.36, 0.7, grain=0.001, scale=50)
    epoxy, dark = mat('epoxy', (0.013, 0.013, 0.015), 0.48, grain=0.0012, scale=80), mat('hole', (0.002, 0.002, 0.002), 0.9)
    gold, steel = mat('gold', (0.86, 0.58, 0.2), 0.22, 1), mat('steel', (0.55, 0.55, 0.56), 0.25, 1)
    green = mat('pcb', (0.008, 0.034, 0.028), 0.34, coat=0.4)
    light = glow('led', (0.15, 1, 0.35), 0.001 if pulled else 7)
    # The case: floor, walls, the board at the back that joins the drives.
    box('floor', 0, 0.35, 0, 9.9, 5.9, 0.06, zinc, 0.01, 2)
    for s in (-1, 1):
        box('wall', s * 4.9, 0.35, 0, 0.1, 5.9, 0.92, zinc, 0.012, 2)
    box('back', 0, 3.27, 0, 9.9, 0.07, 1.15, zinc, 0.012, 2)
    box('plane', 0, 3.17, 0.06, 9.6, 0.07, 1.0, green, 0.004, 1)
    for x in grid(3, 2.34):
        box('rail', x, 0.35, 0.06, 0.07, 5.6, 0.34, alu, 0.01, 2)
    # Each drive: a sled with a small board and four chips.
    boards = maps('board', *(lambda a: (a[0], 0.34, a[1], a[2]))(art(1500, 1.72, 4.35, [], [], lambda b: None, '')), 0.003, coat=0.4)
    for i, x in enumerate(grid(4, 2.34)):
        y0 = 0.5 - 2.35 * pulled
        box('socket', x, 3.08, 0.2, 1.3, 0.14, 0.26, black, 0.01, 2)
        for k in range(15):
            box('pin', x - 0.56 + k * 0.08, 3.0, 0.31, 0.035, 0.05, 0.02, gold, 0)
        hollow('sled', 2.08, 5.0, 0.46, 0.13, 0.1, sled, 0.14, 0.02, at=(x, y0, 0.12))
        box('card', x, y0 + 0.02, 0.27, 1.76, 4.6, 0.05, green, 0.004, 1, top=boards)
        box('tongue', x, y0 + 2.5, 0.29, 1.12, 0.32, 0.05, green, 0.004, 1)
        for k in range(14):
            box('finger', x - 0.52 + k * 0.08, y0 + 2.55, 0.3405, 0.045, 0.2, 0.002, gold, 0)
        rnd = random.Random(i)
        for r in range(4):
            cy = 2.3 - r * 1.06 - 2.35 * pulled
            box('flash', x, cy, 0.32, 1.42, 0.84, 0.14, epoxy, 0.018, 3)
            turned('dot', [(0.03, 0), (0.03, 0.002), (0, 0.002)], (x - 0.62, cy + 0.33, 0.4605), mat('dot', (0.06, 0.06, 0.065), 0.7), 20)
            for k in range(9):
                box('cap', x - 0.62 + k * 0.155, cy - 0.53, 0.32, 0.075, 0.045, 0.045, mat('cap', (0.30, 0.20, 0.13), 0.4) if rnd.random() < .7 else epoxy, 0.004, 1)
        # Its front: a handle, vents, a light.
        fy = y0 - 2.5
        box('front', x, fy - 0.06, 0.1, 2.16, 0.16, 0.62, alu, 0.03, 3, corner=0.03)
        for k in range(11):
            box('vent', x - 0.72 + k * 0.12, fy - 0.142, 0.42, 0.07, 0.006, 0.2, dark, 0)
        box('lever', x - 0.1, fy - 0.19, 0.2, 1.62, 0.09, 0.13, black, 0.02, 3)
        box('led', x + 0.86, fy - 0.143, 0.5, 0.09, 0.008, 0.09, light, 0)
        write(str(i + 1), (x + 0.86, fy - 0.03, 0.7212), 0.17, mat('ink', (0.04, 0.04, 0.045), 0.7))
        for s in (-1, 1):
            turned('screw', [(0.06, 0), (0.06, 0.03), (0, 0.035)], (x + s * 0.975, y0 + 1.9, 0.58), steel, 24)
    studio(1.15, front=420, power=0.8)
    look('bay')


def sockets(folder):
    reset(96)
    black, epoxy = mat('black', (0.012, 0.012, 0.013), 0.45, grain=0.001, scale=60), mat('epoxy', (0.014, 0.014, 0.016), 0.5, grain=0.0012, scale=80)
    nickel, gold = mat('nickel', (0.5, 0.5, 0.49), 0.28, 1, grain=0.0004, scale=60, spread=0.03), mat('gold', (0.86, 0.58, 0.2), 0.22, 1)
    green, ink = mat('dimm', (0.008, 0.036, 0.026), 0.34, coat=0.4), mat('laser', (0.1, 0.1, 0.105), 0.7)
    copper = mat('trace', (0.62, 0.34, 0.16), 0.3, 1)
    BW, BD = 10.6, 7.6
    c, h, m = art(4000, BW, BD, [], [(-5, 3.5), (5, 3.5), (-5, -3.5), (5, -3.5)], lambda b: None, 'NEXORA  TWO-26')
    box('board', 0, 0, -0.05, BW, BD, 0.05, mat('fr4', (0.05, 0.05, 0.045), 0.75), 0.006, 2, top=maps('lacquer', c, 0.34, m, h, 0.003, coat=0.35))
    taken = [(0, 0, 1.1, 1.3)]
    for i in range(12):
        y = -0.41 + i * 0.075
        tube('trace', [(-0.52, y, 0.004), (0.52, y, 0.004)], 0.012, copper)
    for n, s in ((1, -1), (2, 1)):
        x = s * 1.5
        box('socket', x, 0, 0, 2.14, 2.9, 0.1, black, 0.02, 2, corner=0.05)
        for a in (-1, 1):
            box('rail', x + a * 1.02, 0, 0.1, 0.09, 2.8, 0.05, nickel, 0.015, 3)
        box('carrier', x, 0, 0.1, 1.96, 2.36, 0.05, mat('carrier', (0.012, 0.045, 0.03), 0.35, coat=0.4), 0.004, 1)
        box('lid', x, 0, 0.15, 1.8, 2.2, 0.16, nickel, 0.05, 5, corner=0.16)
        for i, t in enumerate(('NEXORA', f'PROCESSOR {n}')):
            write(t, (x, -0.62 - i * 0.24, 0.3112), 0.17, ink)
        taken.append((x, 0, 2.3, 3.1))
        for i in range(6):
            q = s * (3.95 + (i - 2.5) * 0.3)
            box('slot', q, 0, 0, 0.17, 4.6, 0.16, black, 0.01, 2)
            box('stick', q, 0, 0.12, 0.045, 4.3, 0.82, green, 0.004, 1)
            for k in range(10):
                if k not in (4, 5):
                    box('ram', q, -1.86 + k * 0.413, 0.4, 0.13, 0.34, 0.42, epoxy, 0.008, 2)
            box('ram', q, 0, 0.46, 0.12, 0.26, 0.24, epoxy, 0.008, 2)
            box('edge', q, 0, 0.125, 0.05, 4.1, 0.05, gold, 0)
            for e in (-1, 1):
                box('latch', q, e * 2.32, 0.08, 0.13, 0.16, 0.55, mat('latch', (0.42, 0.43, 0.45), 0.5), 0.02, 3)
        taken.append((s * 3.95, 0, 2.1, 5.0))
        coil = mat('coil', (0.075, 0.077, 0.082), 0.5, 0.25, grain=0.003, scale=60)
        can = mat('can', (0.55, 0.55, 0.56), 0.25, 1)
        for i, u in enumerate(grid(7, 0.3)):
            box('coil', x + u, 2.2, 0, 0.25, 0.27, 0.18, coil, 0.014, 2)
            turned('can', [(0.09, 0), (0.09, 0.19), (0.075, 0.21), (0, 0.21)], (x + u, 2.6, 0), can, 24)
        taken.append((x, 2.4, 2.3, 0.9))
    passives(hung(1, (0, 0, 0)), taken, 420, 5, BW, BD)
    studio(1.15, front=480, power=0.9)
    look('sockets')
    save(out(f'{folder}/sockets', SIZE, 96), f'{folder}/sockets')


def module(folder):
    """One unit is a centimetre: a memory module of a server with nine chips on its front."""
    reset(96)
    epoxy, ink = mat('epoxy', (0.014, 0.014, 0.016), 0.46, grain=0.0012, scale=80), mat('laser', (0.11, 0.11, 0.115), 0.7)
    gold, tin = mat('gold', (0.88, 0.6, 0.2), 0.2, 1, grain=0.0004, scale=60), mat('tin', (0.6, 0.6, 0.6), 0.3, 1)
    root = hung(1, (0, 0, 0.35))
    W, D = 13.33, 3.12
    c, h, m = art(4400, W, D, [], [], lambda b: None, '')
    box('board', 0, 0, 0, W, D, 0.13, mat('fr4', (0.01, 0.05, 0.035), 0.45, coat=0.3), 0.006, 2, parent=root, top=maps('lacquer', c, 0.32, m, h, 0.003, coat=0.4))
    for i in range(144):
        x = -6.16 + i * 0.085
        if abs(x - 0.45) > 0.12:
            box('finger', x, -D / 2 + 0.16, 0.1305, 0.058, 0.27, 0.002, gold, 0, parent=root)
    box('notch', 0.45, -D / 2 + 0.1, -0.02, 0.12, 0.42, 0.18, mat('shade', (0.02, 0.02, 0.02), 0.9), 0.02, 2, parent=root)
    taken = []
    for k, x in enumerate(grid(9, 1.42)):
        box('chip', x, 0.2, 0.13, 0.92, 1.18, 0.1, epoxy, 0.014, 3, parent=root)
        for i, t in enumerate(('NEXORA', 'DRAM 16Gb', '3200')):
            write(t, (x, 0.48 - i * 0.22, 0.2312), 0.135, ink, parent=root)
        taken.append((x, 0.2, 1.05, 1.32))
    taken.append((0, -D / 2 + 0.15, W, 0.62))
    for i in range(70):
        x = -6.3 + i * 0.183
        box('res', x, -0.78, 0.13, 0.1, 0.05, 0.03, mat('cap', (0.28, 0.19, 0.12), 0.4) if i % 4 else epoxy, 0.004, 1, parent=root)
    box('label', 5.0, 1.27, 0.1305, 2.6, 0.36, 0.003, mat('paper', (0.5, 0.51, 0.52), 0.7), 0, parent=root)
    write('16 GB ECC  72 bit', (5.0, 1.21, 0.1345), 0.2, mat('print', (0.03, 0.03, 0.03), 0.7), parent=root)
    studio(1.35, front=520, power=0.95)
    camera((0.1, 0.1, 0.3), 20.6, -13, 47, 32, blur=0.3)
    save(out(f'{folder}/module', SIZE, 96), f'{folder}/module')


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    if os.environ.get('FAST'):
        SIZE = (720, 540)
        full = out
        out = lambda path, size, samples=0, **k: full(path, size, int(os.environ['FAST']), **k)
    for n in sys.argv[2:]:
        globals()[n](sys.argv[1])
