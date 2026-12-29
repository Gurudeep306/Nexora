"""The processor package: carrier, bare chip, two stacks of memory, capacitors."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from plates import *
from faces import CORE, blocks_of, face

CHIP = [(-2.8 + sx * 0.945, 3.3 + sy * 0.77, 1.75, 1.4, 'logic', 'big') for sy in (1, -1) for sx in (-1, 1)]
CHIP += [(-2.8, 1.0, 3.64, 1.3, 'sram', 'sram')]
CHIP += [(-3.3 + (i - 1.5) * 0.72, -1.05, 0.62, 0.9, 'logic', 'small') for i in range(4)]
CHIP += [(-2.8 + (i % 4 - 1.5) * 0.91, -3.15 + (1.5 - i // 4) * 0.6, 0.88, 0.57, 'sram' if i % 2 else 'logic', 'npu') for i in range(16)]
CHIP += [(0.15, 0.55, 1.6, 7, 'sram', 'sram')]
CHIP += [(2.7 + (c - 0.5) * 1.52, 0.9 + (1.5 - r) * 1.57, 1.4, 1.45, 'logic', 'gpu') for r in range(4) for c in range(2)]
CHIP += [(2, -3.75, 2.4, 1.2, 'analog', 'media'), (3.95, -3.75, 1.2, 1.2, 'analog', 'io'), (4.55, 0.9, 0.5, 6.8, 'analog', 'io'), (0.15, -3.95, 1.0, 0.8, 'logic', 'fabric')]


def carrier_maps(px=1800):
    rng = np.random.default_rng(3)
    c = np.zeros((px, px, 3), np.float32); c[:] = (0.012, 0.05, 0.035)
    h = np.zeros((px, px), np.float32); m = np.zeros((px, px), np.float32)
    k = px / 9
    # Fan-out of fine copper from the chip under the green lacquer.
    cx, cy = px / 2 - 1.7 * k, px / 2
    for side in range(4):
        for i in range(90):
            t = (i / 89 - 0.5) * 2
            a, b = t * 1.75 * k, t * 4.2 * k
            n = 500
            s = np.linspace(0, 1, n)
            bend = np.clip((s - 0.25) / 0.45, 0, 1)
            u, v = a + (b - a) * bend, 1.8 * k + s * (2.5 if side != 1 else 4.4) * k
            X, Y = [(u, -v), (v, u), (u, v), (-v, u)][side]
            X, Y = (cx + X).astype(int), (cy + Y).astype(int)
            ok = (X > 20) & (X < px - 22) & (Y > 20) & (Y < px - 22)
            for o in (0, 1, 2):
                h[Y[ok], X[ok] + o] = 1; c[Y[ok], X[ok] + o] = (0.03, 0.12, 0.07)
    for _ in range(700):
        x, y = rng.integers(30, px - 30, 2)
        yy, xx = np.ogrid[-6:7, -6:7]
        d = xx * xx + yy * yy
        c[y - 6:y + 7, x - 6:x + 7][d < 20] = (0.05, 0.16, 0.1); h[y - 6:y + 7, x - 6:x + 7][d < 20] = 1
    # Gold corner mark.
    c[px - 110:px - 60, 50:100] = (0.9, 0.62, 0.25); m[px - 110:px - 60, 50:100] = 1
    return c, h, m


def chip(parent, px=4096):
    """The face of the chip alone, 10 by 10 units, as a skin on what lies under it."""
    col, ro, he = face((10, 10), CHIP, px)
    m = maps('die-face', col, ro, 0.8, he, 0.0008, coat=0.25)
    box('chip', 0, 0, 0, 9.98, 9.98, 0.006, m, 0, parent=parent, top=m)


def core(parent, stop, px=3000):
    """The face of one core, 10 by 8 units."""
    col, ro, he = face((10, 8), blocks_of(stop, CORE), px)
    m = maps('core-face', col, ro, 0.8, he, 0.0012, coat=0.25)
    box('core', 0, 0, 0, 10, 8, 0.012, m, 0, parent=parent, top=m)


def package(parent=None):
    c, h, m = carrier_maps()
    lac = maps('carrier', c, 0.32, m, h, 0.006, coat=0.5)
    edge = mat('carrier-edge', (0.10, 0.09, 0.045), 0.7, grain=0.004, scale=30)
    box('base', 0, 0, 0, 9, 9, 0.4, edge, 0.02, corner=0.12, parent=parent, top=lac)
    tin = mat('tin', (0.72, 0.72, 0.70), 0.28, 1, grain=0.004, scale=12)
    # Chip: polished side walls, patterned face.
    col, ro, he = face((10, 10), CHIP)
    die = maps('die', col, ro, 0.82, he, 0.002, coat=0.6)
    wall = mat('silicon', (0.16, 0.16, 0.18), 0.12, 0.9)
    box('chip', -1.7, 0, 0.43, 3.6, 3.6, 0.2, wall, 0.008, 2, parent=parent, top=die)
    fill = mat('underfill', (0.035, 0.032, 0.03), 0.35, grain=0.01, scale=6)
    box('underfill', -1.7, 0, 0.395, 3.86, 3.86, 0.09, fill, 0.07, 4, corner=0.2, parent=parent)
    # Memory: black moulded plastic with a laser mark.
    epoxy = mat('epoxy', (0.018, 0.018, 0.02), 0.55, grain=0.0022, scale=55, spread=0.06)
    mark = mat('laser', (0.16, 0.16, 0.165), 0.8)
    for n, y in enumerate((1.95, -1.95)):
        box(f'ram{n + 1}', 2.4, y, 0.4, 2.6, 3.4, 0.4, epoxy, 0.025, 3, parent=parent)
        for i, text in enumerate(('LPDDR4X', '4 GB  ×64', f'0{n + 1}A7 2026')):
            write(text, (2.4, y + 0.35 - i * 0.34, 0.803), 0.2, mark, parent)
        turned('dot', [(0.07, 0), (0.07, 0.002)], (1.35, y + 1.4, 0.8), mark, 24, parent)
    # Capacitors: brown ceramic between tinned ends.
    clay = mat('ceramic', (0.23, 0.14, 0.085), 0.45, grain=0.002, scale=20)
    spots = [(-4.1 + i * 0.36, s * 4.05, 0) for s in (1, -1) for i in range(13)] + [(-4.1, -3.2 + i * 0.4, 1) for i in range(17)] + [(0.55, -3.4 + i * 0.4, 1) for i in range(18)]
    for i, (x, y, r) in enumerate(spots):
        w, d = (0.13, 0.25) if not r else (0.25, 0.13)
        box(f'cap{i}', x, y, 0.415, w * (1 if not r else 0.52), d * (0.52 if not r else 1), 0.125, clay, 0.012, 2, parent=parent)
        for s in (-1, 1):
            box(f'capend{i}{s}', x + (s * 0.093 if r else 0), y + (0 if r else s * 0.093), 0.41, 0.07 if r else 0.134, 0.134 if r else 0.07, 0.13, tin, 0.016, 2, parent=parent)
    ball = turned('ball', [(0.0, -0.17), (0.09, -0.15), (0.16, -0.08), (0.17, 0), (0.15, 0.08), (0.1, 0.12)], (0, 0, 0), tin, 20)
    many('ball', ball, [((i - 11) * 0.38, (j - 11) * 0.38, -0.1) for i in range(23) for j in range(23) if abs(i - 11) > 8 or abs(j - 11) > 8 or (i + j) % 1 == 0 and max(abs(i - 11), abs(j - 11)) > 9], parent)


if __name__ == '__main__':
    import time
    reset(int(os.environ.get('SAMPLES', 48)), (1280, 800))
    package()
    studio(1.1, (0, 0, -0.27))
    camera((0, 0, 0.1), 17, -24, 46)
    t = time.time()
    render(sys.argv[1])
    print('SECONDS', time.time() - t)
