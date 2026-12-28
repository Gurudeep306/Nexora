"""A drawing of the course (client/src/motion/computer/picture.ts, Drawing) as a real circuit board, seen from straight above.

    python bench.py drawings.json out-folder      # [{key, cols, rows, parts, wires}], made by ../boards.mjs

One unit of the drawing is one Blender unit. The picture holds no words and no values: the figure writes them over it.
"""
import json
import math
import os
import random
import sys

import bpy
import kit
from kit import M, box, cyl, many, mat, poly, slab

RIM = 0.6  # the board goes on this far above and below the drawing; at the sides it is d["rims"] (panels/bench.ts)
PX = 22  # pixels for one unit
HUE = {"control": (0.75, 0.33, 0.02), "register": (0.04, 0.24, 0.8), "alu": (0.3, 0.13, 0.75), "memory": (0.02, 0.42, 0.24), "io": (0.72, 0.07, 0.3)}


def outline(pts, z, t, m):
    """A thin line of paint along a closed shape."""
    for (a, b), (c, d) in zip(pts, pts[1:] + pts[:1]):
        L = math.hypot(c - a, d - b) or 1
        ux, uy = (c - a) / L * t / 2, (d - b) / L * t / 2
        poly([(a - ux + uy, b - uy - ux), (c + ux + uy, d + uy - ux), (c + ux - uy, d + uy + ux), (a - ux - uy, b - uy + ux)], z, 0.004, m)


def track(pts, z, w, h, m):
    """Copper along a way with corners, in one piece."""
    poly(shift(pts, -w / 2) + shift(pts, w / 2)[::-1], z, h, m, 0.018 if h > 0.03 else 0)


def legs(x, y, w, d, sides="tb"):
    n = max(2, int(w / 0.62))
    pitch = w / n
    leg = box(x + pitch / 2 - 0.12, y - 0.3, 0.02, 0.24, 0.4, 0.09, "tin", 0.03)
    places = [(i * pitch, 0, 0) for i in range(1, n)]
    many(leg, places)
    top = box(x + pitch / 2 - 0.12, y + d - 0.1, 0.02, 0.24, 0.4, 0.09, "tin", 0.03)
    many(top, places)


def window(x, y, w, d, z):
    """A dark glass display let into a part."""
    slab(x, y, z - 0.03, w, d, 0.05, "black", min(0.18, d / 3), 0.015)
    slab(x + 0.08, y + 0.08, z - 0.005, w - 0.16, d - 0.16, 0.035, mat("display", color=(0.006, 0.01, 0.012), rough=0.12, coat=0.6), min(0.14, d / 4), 0.01)


def display(p, x, y, w, d, z):
    """The glass where the figure writes the value: beside the name, under it, or alone (`How` in panels/bench.ts)."""
    how = p.get("how")
    if how == "beside":
        name = p["nameW"]
        window(x + name, y + 0.38, w - name - 0.3, d - 0.76, z)
    elif how == "under":
        low = max(y + 0.24, y + d / 2 - 0.85 * 0.9 - 0.8)
        window(x + 0.55, low, w - 1.1, y + d / 2 - 0.02 - low, z)
    elif how == "alone":
        t = min(1.7, d - 0.7)
        window(x + 0.55, y + (d - t) / 2, w - 1.1, t, z)


def ring(pts):
    """Anticlockwise, as the solid shapes need it."""
    return pts[::-1] if sum(a * d - c * b for (a, b), (c, d) in zip(pts, pts[1:] + pts[:1])) < 0 else pts


def stripe(x, y, d, z, hue):
    if hue in HUE:
        slab(x, y, z - 0.004, 0.16, d, 0.012, mat(f"hue-{hue}", color=HUE[hue], rough=0.5), 0.05, 0.002)


def part(p, H, deep=0):
    x, top, w, d = p["at"]
    y = H - top - d
    s, hue = p["shape"], p.get("hue")
    r = random.Random(p["id"])
    if s == "group":
        up = 0.012 * deep
        slab(x, y, 0.0, w, d, 0.03 + up, mat(f"zone-{deep}", color=(0.011 + 0.006 * deep, 0.02 + 0.008 * deep, 0.026 + 0.009 * deep), rough=0.4, coat=0.3, grain=0.05, scale=5), 0.5, 0.015)
        pts = [(x + 0.18, y + 0.18), (x + w - 0.18, y + 0.18), (x + w - 0.18, y + d - 0.18), (x + 0.18, y + d - 0.18)]
        outline(pts, 0.03 + up, 0.07, "silk")
        if min(w, d) > 12:
            for u, v in ((0.75, 0.75), (w - 0.75, 0.75), (w - 0.75, d - 0.75)):
                cyl(x + u, y + v, 0.03, 0.36, 0.03, "gold", 0.01)
                cyl(x + u, y + v, 0.05, 0.2, 0.06, "steel", 0.03)
                box(x + u - 0.15, y + v - 0.02, 0.1, 0.3, 0.04, 0.02, "black", 0)
        return
    if s == "reg":
        slab(x, y + 0.12, 0.03, w, d - 0.24, 0.42, "epoxy", 0.1, 0.05)
        legs(x + 0.3, y + 0.12, w - 0.6, d - 0.24)
        stripe(x + 0.16, y + 0.4, d - 0.8, 0.45, hue)
        display(p, x, y, w, d, 0.45)
    elif s == "box" or s == "clock":
        slab(x, y + 0.12, 0.03, w, d - 0.24, 0.46, "epoxy", 0.12, 0.06)
        legs(x + 0.35, y + 0.12, w - 0.7, d - 0.24)
        cyl(x + 0.42, y + d - 0.55, 0.485, 0.13, 0.01, "grey", 0)
        stripe(x + 0.16, y + 0.42, d - 1.2, 0.49, hue)
        display(p, x, y, w, d, 0.49)
    elif p.get("outlines"):
        # The body first, then the ring of an inverting gate and the second back of an XOR.
        pts, *more = [ring([(a, H - b) for a, b in o["pts"]]) if o["closed"] else [(a, H - b) for a, b in o["pts"]] for o in p["outlines"]]
        for o, q in zip(p["outlines"][1:], more):
            if o["closed"]:
                poly(q, 0.03, 0.46, "epoxy", 0.03)
                outline(q, 0.491, 0.07, "silk")
            else:
                track(q, 0.05, 0.2, 0.2, "epoxy")
                track(q, 0.25, 0.07, 0.01, "silk")
        poly(pts, 0.03, 0.46, "epoxy", 0.05)
        cx, cy = sum(a for a, _ in pts) / len(pts), sum(b for _, b in pts) / len(pts)
        f = 0.1 / max(0.5, min(w, d) / 2)
        outline([(a + (cx - a) * f, b + (cy - b) * f) for a, b in pts], 0.491, 0.06, mat(f"hue-{hue}", color=HUE[hue], rough=0.5) if hue in HUE else "silk")
    elif s == "switch":
        slab(x, y, 0.02, w, d, 0.3, "black", 0.3, 0.06)
        slab(x + 0.28, y + 0.28, 0.3, w - 0.56, d - 0.56, 0.5, "grey", 0.35, 0.14)
    elif s == "lamp":
        c = (x + w / 2, y + d / 2)
        cyl(*c, 0.02, min(w, d) / 2, 0.25, "steel", 0.06)
        cyl(*c, 0.25, min(w, d) / 2 - 0.28, 0.16, mat("lens", color=(0.05, 0.035, 0.02), rough=0.12, coat=1), 0.12)
    elif s == "dot":
        cyl(x + w / 2, y + d / 2, 0.03, 0.34, 0.07, "gold", 0.03)
        cyl(x + w / 2, y + d / 2, 0.09, 0.13, 0.02, "black", 0)


def wire(w, H, lift=0):
    """Wires may share a piece of their way: each lies a hair above the one before, or the shared piece turns black."""
    pts = [(a, H - b) for a, b in w["pts"]]
    if w.get("bus"):
        for o in (-0.36, -0.12, 0.12, 0.36):
            track(shift(pts, o), 0.05 + lift, 0.13, 0.04, "copper")
    else:
        track(pts, 0.05 + lift, 0.2, 0.045, "copper")


def shift(pts, o):
    """The way moved to one side; corners are right angles."""
    out = []
    for i, (a, b) in enumerate(pts):
        n = []
        for (p, q), (r, s) in ((pts[i - 1], pts[i]) if i else (pts[0], pts[1]), (pts[i], pts[i + 1]) if i + 1 < len(pts) else (pts[-2], pts[-1])):
            L = math.hypot(r - p, s - q) or 1
            n.append((-(s - q) / L, (r - p) / L))
        same = abs(n[0][0] - n[1][0]) + abs(n[0][1] - n[1][1]) < 0.01
        out.append((a + n[0][0] * o, b + n[0][1] * o) if same else (a + (n[0][0] + n[1][0]) * o, b + (n[0][1] + n[1][1]) * o))
    return out


def inside(a, b):
    return b[0] <= a[0] and b[1] <= a[1] and b[0] + b[2] >= a[0] + a[2] and b[1] + b[3] >= a[1] + a[3]


def decor(d, W, H):
    """Quiet tracks and small parts where nothing of the drawing stands."""
    r = random.Random(d["seed"])
    busy = [(p["at"][0], H - p["at"][1] - p["at"][3], p["at"][2], p["at"][3]) for p in d["all"]["parts"] if p["shape"] != "group"]
    for w in d["all"]["wires"]:
        pts = [(a, H - b) for a, b in w["pts"]]
        busy += [(min(a, c), min(b, e), abs(a - c), abs(b - e)) for (a, b), (c, e) in zip(pts, pts[1:])]
    busy += [(x, H - y - 1, w, 1.6) for x, y, w in d.get("words", [])]

    # The edges of the groups, and the corner where the name of one stands.
    for p in d["all"]["parts"]:
        if p["shape"] == "group":
            x, y, w, h = p["at"][0], H - p["at"][1] - p["at"][3], p["at"][2], p["at"][3]
            busy += [(x, y, w, 0), (x, y + h, w, 0), (x, y, 0, h), (x + w, y, 0, h), (x, y + h - 2.2, min(w, 11), 2.2)]

    def free(x, y, w, h, m=0.7):
        return x > 0.5 and y > 0.5 and x + w < W - 0.5 and y + h < H - 0.5 and all(x + w + m < a or a + c + m < x or y + h + m < b or b + e + m < y for a, b, c, e in busy)

    vias = cyl(0, 0, -5, 0.09, 0.012, "gold", 0, v=20)
    for _ in range(int(W * H / 26)):
        x, y = r.uniform(1, W - 4), r.uniform(1, H - 3)
        k, l = r.randint(2, 5), r.uniform(1.2, 4)
        if free(x, y, l + 1, k * 0.22 + 0.4):
            for i in range(k):
                track([(x, y + i * 0.22), (x + l, y + i * 0.22), (x + l + 0.4, y + i * 0.22 + 0.4)], 0.05, 0.07, 0.006, mat("dim", color=(0.03, 0.055, 0.062), rough=0.35, coat=0.3))
                many(vias, [(x, y + i * 0.22, 5.052)])
            busy.append((x, y, l + 1, k * 0.22 + 0.4))
    for _ in range(int(W * H / 45)):
        x, y = r.uniform(1, W - 2), r.uniform(1, H - 2)
        t = r.random() < 0.5
        w, h = (0.8, 0.42) if t else (0.42, 0.8)
        if free(x, y, w, h, 0.55):
            box(x, y, 0.03, w, h, 0.26, "ceramic" if r.random() < 0.6 else "black", 0.04)
            for a in (0, 1):
                (box(x + a * (w - 0.2), y - 0.01, 0.03, 0.2, h + 0.02, 0.28, "tin", 0.04) if t else box(x - 0.01, y + a * (h - 0.2), 0.03, w + 0.02, 0.2, 0.28, "tin", 0.04))
            busy.append((x, y, w, h))


def render(d, out):
    kit.reset()
    W, H = d["cols"], d["rows"]
    l, r = d["rims"]
    slab(-l, -RIM, -0.3, W + l + r, H + 2 * RIM, 0.3, mat("board", color=(0.007, 0.014, 0.019), rough=0.42, coat=0.25, grain=0.06, scale=4), 0.7, 0.03)
    for p in d["parts"]:
        if p["shape"] == "group":
            part(p, H, sum(inside(p["at"], q["at"]) for q in d["parts"] if q["shape"] == "group" and q is not p))
    decor(d, W, H)
    for i, w in enumerate(d["wires"]):
        wire(w, H, i * 0.003)
    for p in d["parts"]:
        if p["shape"] != "group":
            part(p, H)
    s = bpy.context.scene
    cam = bpy.data.cameras.new("c")
    cam.type, cam.ortho_scale = "ORTHO", max(W + l + r, H + 2 * RIM)
    o = bpy.data.objects.new("c", cam)
    o.location = ((W + r - l) / 2, H / 2, 60)
    bpy.context.collection.objects.link(o)
    s.camera = o
    k = max(W, H)
    mid = (W / 2, H / 2, 0)
    kit.light(W / 2 - k * 0.55, H / 2 + k * 0.6, k * 0.6, k * 0.35, k * k * 9, mid, (1, 0.97, 0.93))
    kit.light(W / 2 + k * 0.9, H / 2 - k * 0.2, k * 0.8, k * 0.9, k * k * 3.2, mid, (0.85, 0.92, 1))
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.58, 0.68, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.5
    s.world = w
    s.render.engine = "CYCLES"
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces, s.cycles.use_adaptive_sampling = int(os.environ.get("SAMPLES", 32)), True, 4, True
    s.cycles.adaptive_threshold, s.cycles.caustics_reflective, s.cycles.caustics_refractive = 0.04, False, False
    s.render.film_transparent = True
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    s.view_settings.exposure = 0.25
    s.render.resolution_x, s.render.resolution_y = round((W + l + r) * PX), round((H + 2 * RIM) * PX)
    s.render.image_settings.file_format, s.render.image_settings.color_mode, s.render.image_settings.quality = "WEBP", "RGBA", 80
    s.render.filepath = os.path.join(out, d["key"] + ".webp")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    for d in json.load(open(sys.argv[1])):
        render(d, sys.argv[2])
