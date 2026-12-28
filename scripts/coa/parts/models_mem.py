"""The memory of chapter 16: one bank of a memory chip and a flash chip as plates (from beyond/kit/scenes.ts), a processor
with stacked memory whose front stack is cut open, and a piece of flash cut open down to the traps.

    node --experimental-strip-types scripts/coa/stops.mjs /tmp/coa-stops.json
    python scripts/coa/parts/models_mem.py public/coa/mem bank flash stack cells
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from plates import *
from faces import face
from models_gpu import blocks, plate
from models_old import out, save


def ball(name, r, material, flat=0.8):
    return turned(name, [(0, -r * flat)] + [(r * math.cos(a), r * flat * math.sin(a)) for a in (-1.0, -0.5, 0, 0.5, 1.0)] + [(0, r * flat)], (0, 0, -50), material, 14)


def stack(folder):
    """One unit is 4 mm; heights are drawn about four times too large, or nothing of the layers could be seen."""
    reset(96)
    green = mat('carrier', (0.012, 0.045, 0.03), 0.35, coat=0.4, grain=0.002, scale=30)
    box('board', 0, 0, -0.32, 40, 40, 0.1, mat('lack', (0.01, 0.014, 0.017), 0.4, coat=0.3, grain=0.002, scale=20), 0)
    box('carrier', 0, 0, -0.2, 15, 12, 0.2, green, 0.03, 3, corner=0.2)
    silicon = mat('silicon', (0.2, 0.2, 0.23), 0.16, 0.9, grain=0.0008, scale=60)
    copper = mat('copper', (0.86, 0.42, 0.2), 0.22, 1, grain=0.002, scale=40)
    tin = mat('tin', (0.74, 0.74, 0.72), 0.25, 1, grain=0.003, scale=30)
    lines = np.full((1600, 2000, 3), (0.07, 0.075, 0.1), np.float32)
    for y in range(60, 1540, 7):
        lines[y:y + 3, 560:1440] = (0.36, 0.22, 0.13)
    box('interposer', 0, 0, 0.1, 12, 8.6, 0.16, silicon, 0.01, 2, top=maps('interposer', lines, 0.22, 0.6, coat=0.5))
    seed = ball('bump', 0.07, tin)
    many('bump', seed, [(-5.9 + i * 0.2, -4.18, 0.05) for i in range(60)] + [(5.86, -4.1 + i * 0.2, 0.05) for i in range(42)])
    # The processor in the middle.
    col, ro, he = face((10, 8), blocks('gpu'), 3000)
    box('gpu', 0, 0.2, 0.34, 5.4, 7.2, 0.62, silicon, 0.01, 2, top=maps('gpu', np.rot90(col), np.rot90(ro), 0.82, np.rot90(he), 0.0015, coat=0.6))
    many('gb', ball('gbs', 0.045, tin), [(-2.62 + i * 0.13, -3.36, 0.3) for i in range(41)])
    dram = [(x * 1.2, y * 1.45, 1.1, 1.35, 'sram', 'sram') for x in (-1, 0, 1) for y in (-1, 1)] + [(0, 0, 3.4, 0.35, 'logic', 'npu')]
    c2, r2, h2 = face((3.6, 4.4), dram, 1400)
    topm = maps('dram', c2, r2, 0.75, h2, 0.0015, coat=0.45)
    base = maps('based', *face((3.6, 4.4), [(0, 0, 3.3, 4.1, 'logic', 'gpu')], 900)[:2], 0.7, coat=0.4)
    LAYERS, T, GAP = 8, 0.115, 0.075
    pillar = turned('via', [(0, 0), (0.028, 0), (0.028, T + 0.002), (0, T + 0.002)], (0, 0, -50), copper, 12)
    dot = ball('dot', 0.044, tin, 0.85)
    vias, dots = [], []
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = sx * 4.35, sy * 2.15
            z = 0.33
            box('base', cx, cy, z, 2.7, 3.7, 0.15, silicon, 0.006, 1, top=base)
            z += 0.15 + GAP
            for n in range(LAYERS):
                # The front right stack is cut in steps, so that the eye reaches into every layer.
                cut = n * 0.24 if (sx, sy) == (1, -1) else 0
                d = 3.6 - cut
                box('die', cx, cy + cut / 2, z, 2.6, d, T, silicon, 0.004, 1, top=topm if n == LAYERS - 1 or cut or n == 0 else None)
                front = cy + cut / 2 - d / 2
                dots += [(cx - 1.2 + i * 0.12, front + 0.05, z - GAP / 2) for i in range(21)]
                if (sx, sy) == (1, -1):
                    vias += [(cx - 1.2 + i * 0.12, front + 0.1, z) for i in range(21)] + [(cx - 1.2 + i * 0.12, front + 0.17, z) for i in range(21)]
                else:
                    vias += [(cx - 1.2 + i * 0.12, front - 0.002, z) for i in range(21)]
                z += T + GAP
    many('via', pillar, vias)
    many('dot', dot, dots)
    studio(1.15, front=480, power=0.85)
    camera((1.25, -1.0, 0.55), 17.5, 27, 33, 32, blur=0.22)
    save(out(f'{folder}/stack', (1440, 1080), 96), f'{folder}/stack')


def cells(folder):
    """Flash in three dimensions: plates of metal, one for each layer, and threads of silicon that run through them. The
    front row of threads is cut in half: from outside to inside oxide, the trap, oxide, silicon, and a core of glass."""
    reset(110)
    metal = mat('word', (0.52, 0.54, 0.57), 0.42, 0.55, grain=0.004, scale=14, spread=0.06)
    glass = mat('oxide', (0.05, 0.09, 0.14), 0.2, coat=0.5)
    gold = mat('trap', (0.95, 0.55, 0.12), 0.32, 0.5, grain=0.002, scale=30)
    blue = mat('tunnel', (0.12, 0.3, 0.55), 0.25, coat=0.4)
    grey = mat('channel', (0.30, 0.52, 0.46), 0.3, 0.35, grain=0.003, scale=30)
    core = mat('core', (0.75, 0.82, 0.88), 0.35, coat=0.3)
    copper = mat('copper', (0.86, 0.42, 0.2), 0.2, 1, grain=0.003, scale=20)
    N, H, G = 9, 0.42, 0.2
    W, D = 9.2, 4.2
    P = 1.5
    R = (0.56, 0.47, 0.37, 0.3, 0.17)
    xs = [(i - 2.5) * P for i in range(6)]

    def slab(name, z, h, m, w=W, x=0.0):
        """A plate with holes: round ones behind, half ones along the cut in front."""
        bm = bmesh.new()
        n = 28
        x0, x1 = x - w / 2, x + w / 2
        pts = [(x0, 0)]
        for c in xs:
            if x0 < c - R[0] and c + R[0] < x1:
                pts += [(c + R[0] * math.cos(math.pi - math.pi * i / n), R[0] * math.sin(math.pi * i / n)) for i in range(n + 1)]
        pts += [(x1, 0), (x1, D), (x0, D)]
        f = bm.faces.new([bm.verts.new((a, b, 0)) for a, b in pts])
        up = bmesh.ops.extrude_face_region(bm, geom=[f])
        bmesh.ops.translate(bm, verts=[g for g in up['geom'] if isinstance(g, bmesh.types.BMVert)], vec=(0, 0, h))
        bmesh.ops.triangulate(bm, faces=[q for q in bm.faces if len(q.verts) > 4])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new(name)
        bm.to_mesh(me)
        bm.free()
        o = bpy.data.objects.new(name, me)
        o.location = (0, 0, z)
        me.materials.append(m)
        bpy.context.collection.objects.link(o)
        return o

    def half(name, x, r0, r1, z, h, m, y=0.0, whole=False):
        """A ring from r0 to r1, cut in half along the front."""
        n, e = 40, math.pi * (2 if whole else 1)
        bm = bmesh.new()
        rows = []
        for i in range(n + 1):
            a = e * i / n
            rows.append([bm.verts.new((r * math.cos(a), r * math.sin(a), q)) for r, q in ((r0, 0), (r1, 0), (r1, h), (r0, h))])
        for a, b in zip(rows, rows[1:]):
            for i in range(4):
                bm.faces.new((a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]))
        if not whole:
            bm.faces.new(rows[0])
            bm.faces.new(rows[-1][::-1])
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new(name)
        bm.to_mesh(me)
        bm.free()
        o = bpy.data.objects.new(name, me)
        o.location = (x, y, z)
        me.materials.append(m)
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(35))
        bpy.context.collection.objects.link(o)
        return o

    box('ground', 0, D / 2, -0.7, 60, 60, 0.4, mat('silicon', (0.03, 0.035, 0.05), 0.3, 0.6, spread=0.06, scale=4), 0)
    box('plate', 0, D / 2, -0.3, W + 3.4, D, 0.3, mat('source', (0.2, 0.22, 0.26), 0.25, 0.9), 0.01, 2)
    top = N * (H + G)
    for n in range(N):
        z = n * (H + G)
        # On the right the plates end in stairs, so that each can have a wire of its own.
        w = W + (N - n) * 0.32
        slab('oxide', z, G, glass, w, (w - W) / 2)
        slab('word', z + G, H, metal, w, (w - W) / 2)
        xx = W / 2 + (N - n) * 0.32 - 0.16
        tube('riser', [(xx, 0.9 + (n % 3) * 1.1, z + G + H), (xx, 0.9 + (n % 3) * 1.1, top + 1.0)], 0.06, copper)
    slab('cap', top, G, glass)
    for i, x in enumerate(xs):
        half('block', x, R[1], R[0], 0, top + G, glass)
        half('trap', x, R[2], R[1], 0, top + G, gold)
        half('tunnel', x, R[3], R[2], 0, top + G, blue)
        half('channel', x, R[4], R[3], -0.02, top + G + 0.24, grey)
        half('core', x, 0.0, R[4], 0, top + G + 0.02, core)
    # Behind them whole threads come out of the top, and copper lines join them.
    for r in range(1, 3):
        for i, x in enumerate(xs):
            xx = x + (r % 2) * P / 2
            if xx > W / 2 - 0.5:
                continue
            for a, b, m in ((R[1], R[0], glass), (R[2], R[1], gold), (R[3], R[2], blue), (R[4], R[3], grey), (0.0, R[4], core)):
                half('rear', xx, a, b, top + G, 0.03 if m is not grey else 0.24, m, y=r * 1.35, whole=True)
    for i, x in enumerate(xs):
        tube('bit', [(x, 0.05, top + G + 0.24), (x, 0.05, top + 1.0)], 0.07, copper)
        box('line', x, D / 2, top + 1.0, 0.26, D, 0.2, copper, 0.02, 2)
    studio(1.05, at=(0, 0, 2.5), front=1100, power=1.15, floor=False)
    camera((1.15, 0.7, 3.15), 16.6, 24, 25, 32, blur=0.35)
    save(out(f'{folder}/cells', (1440, 1080), 110), f'{folder}/cells')


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for n in sys.argv[2:]:
        {'stack': stack, 'cells': cells}.get(n, lambda f, n=n: plate(f, n))(sys.argv[1])
