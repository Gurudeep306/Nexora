"""The film of the zoom, from a laptop to one transistor: what `beyond/zoom/film.ts` plays.

    node --experimental-strip-types scripts/coa/stops.mjs /tmp/coa-stops.json
    python scripts/coa/parts/zoom.py /tmp/coa-zoom rest lift turn go light     # or: rest:3 go:0:12

rest  one large still for each stop            lift  the deck of the laptop opens
turn  the camera walks round a stop            go    the way from one stop into the next
light one picture for each signal, only its own light, to be added on top
Pictures that exist already are left alone, so it can be stopped and started again.
"""
import json
import math
import os
import sys
import time
sys.path.insert(0, os.path.dirname(__file__))
import plates
from PIL import Image
from plates import *
from models_board import PACK, board
from models_laptop import laptop, up
from models_package import chip, core, package
from models_silicon import adder, bit, gate, reset_matter, transistor

DATA = json.load(open(os.environ.get('STOPS', '/tmp/coa-stops.json')))
STOPS = DATA['stops']
IDS = [s['id'] for s in STOPS]
# Where the camera rests and how it travels is written in camera.ts, for the player and the pictures alike.
CAM = DATA['camera']
FOV, REST, STEPS, TURNS, DOOR_Z = CAM['FOV'], CAM['REST'], CAM['STEPS'], CAM['TURNS'], CAM['LIES']


def door(i):
    """Place and scale of stop i + 1 in units of stop i."""
    s, n = STOPS[i], STOPS[i + 1]
    p = next(q for q in s['parts'] if q['id'] == s['door'])
    return (p['x'], -p['z'], DOOR_Z[n['id']]), p['w'] / n['plate'][0]


def places(i):
    """Scale and place of every stop when stop i is 10 wide and in the middle."""
    k = 10 / STOPS[i]['plate'][0]
    out = {i: (k, (0, 0, 0))}
    for j in range(i, len(STOPS) - 1):
        (s, at), (d, r) = out[j], door(j)
        out[j + 1] = (s * r, tuple(a + s * b for a, b in zip(at, d)))
    for j in range(i - 1, -1, -1):
        (s, at), (d, r) = out[j + 1], door(j)
        s0 = s / r
        out[j] = (s0, tuple(a - s0 * b for a, b in zip(at, d)))
    return out


def build(i, lit=None):
    """The scene round stop i: what holds it, itself, and what is inside. lit: which wire material each signal gets."""
    reset_matter()
    at = places(i)
    a, b = max(0, i - 2), min(len(STOPS) - 1, i + 2)
    deck = None
    if b >= 5:
        t = stamp('T', lambda: transistor(floor=False))
        g = stamp('G', lambda: gate(STOPS[7], t, floor=False))
        c = stamp('B', lambda: bit(STOPS[6], g, floor=False))
    b = min(b, max(i, 5))
    for j in range(a, b + 1):
        root = hung(*at[j])
        n, last, own = IDS[j], j == b, (lit if j == i else None)
        if n == 'laptop':
            deck = laptop(root, 1.0, False)
        elif n == 'board':
            board(root, True)
        elif n == 'package':
            package(root)
        elif n == 'chip':
            chip(root)
        elif n == 'core':
            core(root, STOPS[4])
        elif n == 'adder':
            adder(DATA['cells'], c, root, True, skip=None if last else STOPS[5]['door'])
        elif n == 'bit':
            bit(STOPS[6], g, root, False, own, skip=None if last else 'g1')
        elif n == 'gate':
            gate(STOPS[7], t, root, False, own, skip=None if last else 'na')
        else:
            transistor(root, False, own)
    if a == 0:
        plates.unit = 1
        s, p = at[0]
        o = box('table', 0, 0, -0.05, 60 * s, 60 * s, 0.01, mat('table', (0.03, 0.031, 0.034), 0.42, grain=0.0006, scale=60 / s, spread=0.08), 0)
        o.location = (p[0], p[1], p[2] - 0.05 * s)
    return deck


def between(i, t):
    """The camera on the way from stop i to the next: one similarity round a fixed point, so nothing jumps."""
    r = REST[i]
    if t == 0:
        return r['at'], r['far'], r['turn'], r['tip'], r.get('power', 1)
    s, at = places(i)[i + 1]
    s *= STOPS[i + 1]['plate'][0] / 10
    n = REST[i + 1]
    e = t * t * (3 - 2 * t)
    p0, p1, q = r['at'], tuple(a + s * b for a, b in zip(at, n['at'])), s * n['far'] / r['far']
    fixed = [(b - q * a) / (1 - q) for a, b in zip(p0, p1)]
    w = q ** e
    return tuple(f + (a - f) * w for f, a in zip(fixed, p0)), r['far'] * w, r['turn'] + (n['turn'] - r['turn']) * e, r['tip'] + (n['tip'] - r['tip']) * e, r.get('power', 1) + (n.get('power', 1) - r.get('power', 1)) * e


_rig = []


def shot(path, cam, size, samples, dark=False):
    if os.path.exists(path):
        return
    for o in _rig:
        for q in [*o.children, o]:
            bpy.data.objects.remove(q)
    _rig.clear()
    s = bpy.context.scene
    at, far, turn, tip, power = cam
    if not dark:
        _rig.append(studio(far / 16, at, floor=False, front=900, power=power))
    elif not s.world:
        s.world = bpy.data.worlds.new('dark')
        s.world.use_nodes = True
        s.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    c = camera(at, far, turn, tip, FOV, blur=0.16 * 17 / far)
    _rig.append(c)
    s.cycles.samples = samples
    s.cycles.adaptive_threshold = 0.03 if size[0] > 1200 else 0.08
    s.render.resolution_x, s.render.resolution_y = size
    render(path + '.tmp.png')
    img = Image.open(path + '.tmp.png').convert('RGB')
    if dark:
        # Light that is added to a picture: blue, and never so strong that the metal under it is lost.
        img = Image.merge('RGB', [c.point(lambda v, k=k: round(v * k)) for c, k in zip(img.split(), GLOW)])
    img.save(path, quality=86 if size[0] > 1200 else 76, method=6)
    os.remove(path + '.tmp.png')


GLOW = (0.12, 0.42, 0.85)
BIG, SMALL = (1440, 1080), (960, 720)
SIGNALS = {6: ['a', 'b', 'c'] + [f'g{i}' for i in range(1, 10)], 7: ['a', 'b', 'out', 'mid', 'vdd', 'gnd'], 8: ['gate', 'fin']}


def main(out, jobs):
    os.makedirs(out, exist_ok=True)
    want = {}
    for job in jobs:
        kind, *which = job.split(':')
        for i in ([int(which[0])] if which else range(len(STOPS))):
            want.setdefault(i, []).append(kind)
    for i, kinds in sorted(want.items()):
        name = lambda *a: os.path.join(out, '-'.join(map(str, a)) + '.webp')
        rest = between(i, 0)
        frames = []
        if 'rest' in kinds:
            frames.append((name('rest', i), rest, BIG, 48, None))
        if 'lift' in kinds and i == 0:
            frames += [(name('lift', k), rest, BIG if k == 0 else SMALL, 48 if k == 0 else 14, k / STEPS['lift']) for k in range(STEPS['lift'])]
        if 'turn' in kinds and i < CAM['TURNABLE']:
            frames += [(name('turn', i, k), (rest[0], rest[1], rest[2] + d, *rest[3:]), SMALL, 14, None) for k, d in enumerate(TURNS) if d]
        if 'go' in kinds and i < len(STOPS) - 1:
            frames += [(name('go', i, k), between(i, k / STEPS['go']), SMALL, 14, None) for k in range(1, STEPS['go'])]
        frames = [f for f in frames if not os.path.exists(f[0])]
        if i == len(STOPS) - 1:
            # The last stop is seen where it stands, with its neighbours and the floor under it.
            frames = [(f[0], between(i - 1, 1), *f[2:]) for f in frames]
        if frames:
            reset()
            _rig.clear()
            deck = build(i - 1 if i == len(STOPS) - 1 else i)
            for path, cam, size, samples, lift in frames:
                t0 = time.time()
                if deck:
                    up(deck, 1 if lift is None else lift)
                shot(path, cam, size, samples)
                print('done', os.path.basename(path), round(time.time() - t0), flush=True)
        if 'light' in kinds and i in SIGNALS and any(not os.path.exists(name('light', i, s)) for s in SIGNALS[i]):
            reset()
            _rig.clear()
            made = {}

            def lit(sig):
                if sig not in made:
                    made[sig] = mat('lit-' + sig, (0.74, 0.36, 0.19), 0.24, 1)
                    made[sig].node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (0.05, 0.42, 1, 1)
                return made[sig]
            build(i, lit)
            for s in SIGNALS[i]:
                for k, q in made.items():
                    q.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 2.2 if k == s else 0
                if s in made:
                    shot(name('light', i, s), rest, SMALL, 32, True)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
