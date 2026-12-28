"""Everyday things for the stories of the course: what stands where a person or a place would be drawn.

Each is about 6 to 8 units wide, whatever its real size, so that all come out equally large.
"""
import math
import random

import bpy
from kit import M, box, cyl, mat, poly, put, slab, text


def wood(name="oak", color=(0.36, 0.2, 0.1), rough=0.42):
    """Planed wood: long grain along x."""
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    co, mp, t, r = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeMapping"), n.new("ShaderNodeTexNoise"), n.new("ShaderNodeValToRGB")
    mp.inputs["Scale"].default_value = (0.35, 5, 5)
    t.inputs["Scale"].default_value, t.inputs["Detail"].default_value, t.inputs["Distortion"].default_value = 1.6, 8, 0.6
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0.32, 0.7
    r.color_ramp.elements[0].color = (*[c * 0.5 for c in color], 1)
    r.color_ramp.elements[1].color = (*color, 1)
    l.new(co.outputs["Object"], mp.inputs["Vector"])
    l.new(mp.outputs["Vector"], t.inputs["Vector"])
    l.new(t.outputs["Fac"], r.inputs["Fac"])
    l.new(r.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value, b.inputs["Coat Weight"].default_value = rough, 0.15
    return m


def ball(x, y, z, r, m, squash=1.0, half=False):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=64, ring_count=32, location=(x, y, z))
    o = bpy.context.object
    o.scale[2] = squash
    for p in o.data.polygons:
        p.use_smooth = True
    if half:
        import bmesh
        b = bmesh.new()
        b.from_mesh(o.data)
        bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.z < -1e-4], context="VERTS")
        b.to_mesh(o.data)
    return put(o, m)


def tube(pts, r, m):
    """A round bar along points."""
    c = bpy.data.curves.new("tube", "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = "3D", r, 6, True
    s = c.splines.new("POLY")
    s.points.add(len(pts) - 1)
    for q, p in zip(s.points, pts):
        q.co = (*p, 1)
    o = bpy.data.objects.new("tube", c)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(M(m) if isinstance(m, str) else m)
    return o


def upright(s, x, y, z, size, m, align="CENTER"):
    """Words on a front."""
    o = text(s, x, y, z, size, m, align)
    o.rotation_euler = (math.pi / 2, 0, 0)
    return o


PAPER = dict(color=(0.8, 0.79, 0.75), rough=0.8)
CARD = dict(color=(0.42, 0.27, 0.15), rough=0.85, grain=0.12, scale=30)
WALL = dict(color=(0.62, 0.62, 0.6), rough=0.7, grain=0.1, scale=40)


def bell(x, y, z, s=1.0):
    cyl(x, y, z, 0.62 * s, 0.14 * s, "black", 0.04)
    ball(x, y, z + 0.2 * s, 0.55 * s, "gold", 0.85, True)
    cyl(x, y, z + 0.62 * s, 0.09 * s, 0.22 * s, "steel", 0.03)


def carton(x, y, z, w, d, h):
    box(x, y, z, w, d, h, mat("card", **CARD), 0.04)
    box(x - 0.005, y + d / 2 - 0.13, z + h - 0.3, w + 0.01, 0.26, 0.306, mat("tape", color=(0.55, 0.42, 0.26), rough=0.25, coat=0.5), 0)
    box(x + w * 0.58, y - 0.006, z + h * 0.45, w * 0.3, 0.01, h * 0.3, mat("paper", **PAPER), 0)


def counter(name):
    front = mat("front", color=(0.05, 0.075, 0.09), rough=0.4, coat=0.2)
    box(0.2, 0.25, 0, 6.6, 2.5, 2.7, front, 0.05)
    for i in range(1, 6):
        box(0.2 + i * 1.1 - 0.02, 0.235, 0.2, 0.04, 0.04, 2.3, "black", 0)
    box(0, 0, 2.7, 7, 3, 0.24, wood(), 0.07)
    bell(5.3, 1.3, 2.94)
    box(0.9, 1.4, 2.94, 2.4, 0.18, 1.9, "black", 0.06)
    upright(name, 2.1, 1.39, 3.88, 1.5, "white")


def tray():
    slab(0, 0, 0.1, 7, 4.6, 0.12, "alu", 0.5, 0.04)
    slab(0.18, 0.18, 0.2, 6.64, 4.24, 0.05, "alu-dark", 0.4, 0.02)
    white = mat("china", color=(0.8, 0.8, 0.78), rough=0.12, coat=0.6)
    cyl(2.5, 2.3, 0.25, 1.75, 0.1, white, 0.05, v=96)
    cyl(2.5, 2.3, 0.35, 1.2, 0.02, mat("china2", color=(0.68, 0.68, 0.66), rough=0.15, coat=0.6), 0.01, v=96)
    cyl(5.5, 3.2, 0.25, 0.62, 1.5, mat("cup", color=(0.5, 0.52, 0.54), rough=0.25, metal=1), 0.05)
    cyl(5.5, 3.2, 1.72, 0.54, 0.035, mat("tea", color=(0.23, 0.09, 0.03), rough=0.08, coat=1), 0)
    box(4.6, 0.6, 0.27, 0.22, 1.7, 0.07, "steel", 0.03)
    ball(4.71, 2.5, 0.32, 0.27, "steel", 0.25)


def notepad():
    box(0, 0, 0, 4.6, 6, 0.28, "black", 0.05)
    box(0.12, 0.12, 0.28, 4.36, 5.4, 0.1, mat("paper", **PAPER), 0.02)
    for i in range(9):
        box(0.45, 4.5 - i * 0.48, 0.381, 3.7, 0.02, 0.002, mat("rule", color=(0.25, 0.36, 0.5), rough=0.9), 0)
    for i in range(12):
        tube([(0.4 + i * 0.345, 5.35 + 0.55 * math.sin(a), 0.28 + 0.24 * math.cos(a)) for a in [k * math.pi / 8 - 0.4 for k in range(8)]], 0.035, "steel")
    o = cyl(3.1, 2.1, 0.55, 0.15, 4.2, mat("pen", color=(0.03, 0.09, 0.28), rough=0.2, coat=0.8), 0.04, "x")
    o.rotation_euler = (0, math.pi / 2, math.radians(58))
    o = cyl(1.93, 0.22, 0.55, 0.1, 0.36, "steel", 0.04, "x")
    o.rotation_euler = (0, math.pi / 2, math.radians(58))


def pot():
    slab(0, 0, 0, 6.6, 5.2, 0.7, "black", 0.4, 0.08)
    slab(0.15, 0.15, 0.7, 6.3, 4.9, 0.06, "glass", 0.35, 0.02)
    for x in (1.2, 5.4):
        cyl(x, -0.02, 0.36, 0.22, 0.2, "steel", 0.04, "y")
    body = mat("pan", color=(0.62, 0.63, 0.64), rough=0.18, metal=1, spread=0.05)
    cyl(3.3, 2.7, 0.76, 1.95, 2.0, body, 0.12, v=128)
    cyl(3.3, 2.7, 2.74, 2.05, 0.1, body, 0.05, v=128)
    ball(3.3, 2.7, 2.82, 1.95, body, 0.22, True)
    cyl(3.3, 2.7, 3.24, 0.14, 0.18, "black", 0.03)
    ball(3.3, 2.7, 3.55, 0.34, "black", 0.7)
    for s in (-1, 1):
        x = 3.3 + s * 1.9
        tube([(x, 2.3, 2.3), (x + s * 0.55, 2.3, 2.32), (x + s * 0.55, 3.1, 2.32), (x, 3.1, 2.3)], 0.11, "black")


def phone():
    """A desk telephone: the handset lies at the left, the keys and a small display at the right."""
    shell = mat("shell", color=(0.022, 0.024, 0.028), rough=0.36, coat=0.25, grain=0.05, scale=90)
    slab(0, 0, 0, 7, 6, 0.75, shell, 0.55, 0.1)
    slab(0.12, 0.12, 0.75, 6.76, 5.76, 0.12, shell, 0.5, 0.05)
    for y in (0.35, 4.2):  # the two cradles
        slab(0.35, y, 0.85, 1.75, 1.45, 0.1, "black", 0.5, 0.04)
    box(0.72, 0.9, 1.22, 1.0, 4.2, 0.5, shell, 0.2, 6)
    for y in (0.4, 4.25):
        slab(0.4, y, 0.95, 1.65, 1.35, 0.72, shell, 0.55, 0.14)
    slab(2.75, 4.35, 0.86, 3.7, 1.15, 0.06, "glass", 0.15, 0.02)
    text("12:40", 4.6, 4.72, 0.925, 0.62, mat("glow", color=(0.35, 0.75, 0.65), rough=0.5, emit=0.8), "CENTER")
    for i, k in enumerate("123456789*0#"):
        x, y = 2.85 + i % 3 * 1.22, 3.25 - i // 3 * 0.9
        slab(x, y, 0.85, 1.02, 0.68, 0.16, "grey", 0.16, 0.05)
        text(k, x + 0.51, y + 0.19, 1.012, 0.42, "white", "CENTER")


def door():
    box(0, 0.6, 0, 6.2, 0.35, 7.4, mat("wall", **WALL), 0.02)
    frame = wood("frame", (0.2, 0.1, 0.05))
    for a in ((1.1, 0.42, 0, 0.3, 0.3, 6.6), (4.5, 0.42, 0, 0.3, 0.3, 6.6), (1.1, 0.42, 6.6, 3.7, 0.3, 0.3)):
        box(*a, frame, 0.04)
    leaf = mat("leaf", color=(0.03, 0.09, 0.11), rough=0.35, coat=0.3, grain=0.04, scale=40)
    box(1.42, 0.5, 0.05, 3.06, 0.16, 6.52, leaf, 0.03)
    for z, h in ((0.5, 2.3), (3.3, 2.8)):
        box(1.85, 0.46, z, 2.2, 0.08, h, leaf, 0.06)
    cyl(4.1, 0.36, 3.0, 0.17, 0.2, "gold", 0.03, "y")
    tube([(4.1, 0.24, 3.0), (3.5, 0.24, 3.0)], 0.07, "gold")
    box(5.15, 0.5, 3.1, 0.5, 0.12, 0.8, "black", 0.06)
    cyl(5.4, 0.48, 3.5, 0.15, 0.08, mat("push", color=(0.9, 0.55, 0.15), rough=0.3, emit=0.6), 0.03, "y")
    box(1.3, -1.6, 0, 3.3, 1.9, 0.12, mat("mat", color=(0.06, 0.045, 0.035), rough=1, grain=0.9, scale=40), 0.04)


def blackboard():
    oak = wood()
    box(0, 0.4, 1.6, 8, 0.2, 4.6, oak, 0.05)
    box(0.25, 0.36, 1.85, 7.5, 0.08, 4.1, mat("slate", color=(0.012, 0.045, 0.033), rough=0.75, spread=0.15, scale=2.5), 0.01)
    box(0.3, 0.05, 1.5, 7.4, 0.5, 0.12, oak, 0.03)
    chalk = mat("chalk", color=(0.75, 0.75, 0.72), rough=1)
    for x, a in ((1.5, 0.6), (2.4, 0.5)):
        cyl(x + a / 2, 0.25, 1.69, 0.07, a, chalk, 0.02, "x")
    box(5.6, 0.12, 1.62, 1.1, 0.32, 0.24, "black", 0.04)
    box(5.6, 0.12, 1.86, 1.1, 0.32, 0.12, oak, 0.03)
    for x in (0.9, 6.9):
        box(x, 0.45, 0, 0.2, 0.2, 1.7, oak, 0.03)
    upright("?", 4, 0.355, 3.9, 2.6, chalk)


def desk(name):
    oak = wood("ply", (0.5, 0.31, 0.16))
    steel = mat("frame-steel", color=(0.05, 0.055, 0.06), rough=0.35, metal=0.6)
    box(0, 0, 3.1, 6.4, 3.2, 0.2, oak, 0.06)
    for x in (0.4, 6.0):
        tube([(x, 0.4, 0.1), (x, 0.4, 3.1)], 0.11, steel)
        tube([(x, 2.8, 0.1), (x, 2.8, 3.1)], 0.11, steel)
        tube([(x, 0.4, 0.5), (x, 2.8, 0.5)], 0.08, steel)
    box(0.5, 0.35, 2.4, 5.4, 2.5, 0.1, steel, 0.03)
    # A folded name card, a closed book.
    o = box(1.0, 0.72, 3.3, 3.3, 0.04, 1.15, mat("paper", **PAPER), 0)
    o.rotation_euler = (math.radians(-14), 0, 0)
    t = text(name, 2.65, 0.712, 3.87, 0.78, "black", "CENTER")
    t.rotation_euler = (math.radians(76), 0, 0)
    box(4.7, 1.1, 3.3, 1.2, 1.6, 0.2, mat("cover", color=(0.25, 0.04, 0.03), rough=0.5), 0.03)
    # The chair behind it.
    box(1.9, 3.9, 1.9, 2.6, 2.2, 0.14, oak, 0.06)
    box(1.9, 6.0, 3.3, 2.6, 0.12, 1.3, oak, 0.06)
    for x in (2.1, 4.3):
        tube([(x, 4.1, 0.1), (x, 4.1, 1.9)], 0.09, steel)
        tube([(x, 6.0, 0.1), (x, 6.0, 4.4)], 0.09, steel)


def office():
    box(0, 0, 3.0, 7.6, 3.6, 0.26, wood("walnut", (0.17, 0.08, 0.04)), 0.06)
    for x in (0.2, 5.5):
        box(x, 0.3, 0, 1.9, 3.0, 3.0, wood("walnut"), 0.05)
        for z in (0.25, 1.15, 2.05):
            box(x + 0.12, 0.22, z, 1.66, 0.1, 0.8, wood("walnut"), 0.04)
            box(x + 0.6, 0.12, z + 0.38, 0.7, 0.1, 0.09, "gold", 0.03)
    # A lamp, papers, a phone.
    cyl(1.2, 2.4, 3.26, 0.6, 0.12, "black", 0.04)
    tube([(1.2, 2.4, 3.3), (1.0, 2.5, 5.2), (2.2, 2.1, 6.1)], 0.07, "steel")
    bpy.ops.mesh.primitive_cone_add(radius1=0.75, radius2=0.25, depth=0.9, vertices=64, location=(2.45, 2.0, 5.8), rotation=(0, math.radians(25), 0))
    put(bpy.context.object, "black")
    ball(2.6, 1.98, 5.42, 0.28, mat("bulb", color=(1, 0.75, 0.4), emit=9))
    for i in range(4):
        o = box(3.2, 0.7, 3.26 + i * 0.03, 1.9, 2.4, 0.025, mat("paper", **PAPER), 0)
        o.rotation_euler = (0, 0, math.radians(3 * i - 5))
    box(5.7, 0.8, 3.26, 1.1, 1.8, 0.35, "black", 0.1)
    box(5.55, 1.0, 3.66, 0.42, 1.5, 0.28, "black", 0.12)


def truck():
    white = mat("paint", color=(0.7, 0.71, 0.72), rough=0.25, coat=0.6)
    blue = mat("cab", color=(0.02, 0.09, 0.22), rough=0.22, coat=0.9)
    box(2.4, 0, 1.2, 6.4, 3.2, 4.2, white, 0.08)
    for i in range(1, 8):
        box(2.4 + i * 0.8, -0.012, 1.35, 0.03, 0.03, 3.9, "grey", 0)
    box(0.2, 0.15, 0.85, 2.1, 2.9, 1.7, blue, 0.18)
    side = [(0.2, 2.4), (0.75, 4.1), (2.3, 4.1), (2.3, 2.4)]
    me = bpy.data.meshes.new("cab")
    me.from_pydata([(x, 0.2, z) for x, z in side] + [(x, 3.0, z) for x, z in side], [], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)])
    o = bpy.data.objects.new("cab", me)
    bpy.context.collection.objects.link(o)
    b = o.modifiers.new("b", "BEVEL")
    b.width, b.segments = 0.12, 4
    put(o, blue)
    poly2 = [(0.72, 2.6), (1.0, 3.8), (2.05, 3.8), (2.05, 2.6)]
    me = bpy.data.meshes.new("win")
    me.from_pydata([(x, 0.185, z) for x, z in poly2] + [(0.21, y, 2.62) for y in (0.45, 2.75)] + [(0.62, y, 3.85) for y in (2.75, 0.45)], [], [(0, 3, 2, 1), (4, 7, 6, 5)])
    o = bpy.data.objects.new("win", me)
    bpy.context.collection.objects.link(o)
    put(o, "glass")
    box(0.3, 0.25, 0.75, 8.3, 2.7, 0.45, "black", 0.05)
    box(0.02, 0.15, 0.75, 0.3, 2.9, 0.45, "grey", 0.08)
    for y in (0.45, 2.35):
        box(0.13, y, 1.35, 0.12, 0.5, 0.35, mat("beam", color=(0.9, 0.88, 0.8), rough=0.1, emit=0.5), 0.05)
    for x in (1.35, 7.0):
        for y in (0.1, 2.75):
            cyl(x, y + 0.2, 0.75, 0.75, 0.5, mat("tyre", color=(0.012, 0.012, 0.012), rough=0.8, grain=0.3, scale=60), 0.12, "y")
            cyl(x, y + 0.2, 0.75, 0.4, 0.54, "alu", 0.05, "y")


def handtruck():
    red = mat("frame-red", color=(0.35, 0.03, 0.02), rough=0.3, coat=0.5)
    for x in (0.9, 3.7):
        tube([(x, 2.9, 0.6), (x, 3.3, 5.6), (x, 3.9, 6.4)], 0.11, red)
    for z in (1.4, 2.8, 4.2):
        tube([(0.9, 2.95 + z * 0.075, z), (3.7, 2.95 + z * 0.075, z)], 0.08, red)
    tube([(0.9, 3.9, 6.4), (3.7, 3.9, 6.4)], 0.14, "black")
    box(0.6, 0.7, 0.15, 3.4, 2.3, 0.1, "steel", 0.03)
    for x in (0.35, 4.0):
        cyl(x + 0.13, 3.2, 0.72, 0.72, 0.42, mat("tyre", color=(0.012, 0.012, 0.012), rough=0.8), 0.12, "x")
        cyl(x + 0.13, 3.2, 0.72, 0.36, 0.46, "alu", 0.04, "x")
    carton(0.8, 0.75, 0.26, 3.0, 2.1, 1.9)
    carton(0.95, 0.85, 2.18, 2.6, 1.95, 1.6)


def shelves():
    steel = mat("rack", color=(0.05, 0.1, 0.19), rough=0.35, coat=0.3)
    for x in (0, 7.0):
        for y in (0, 2.3):
            box(x, y, 0, 0.2, 0.2, 6.8, steel, 0.02)
    for z in (0.4, 2.6, 4.8):
        box(0.05, 0.05, z, 7.1, 2.4, 0.16, mat("plank", color=(0.42, 0.43, 0.44), rough=0.4, metal=0.7), 0.02)
    for z, row in ((0.56, ((0.4, 2.0, 1.5), (2.6, 1.7, 1.2), (4.6, 2.2, 1.7))), (2.76, ((0.4, 1.6, 1.3), (2.2, 2.3, 1.7), (4.9, 1.8, 1.2))), (4.96, ((0.5, 2.4, 1.6), (3.2, 1.6, 1.1)))):
        for x, w, h in row:
            carton(x, 0.25, z, w, 1.9, h)


def books():
    """A bookcase of oak with four shelves of cloth-bound books."""
    r = random.Random(4)
    oak = wood()
    box(0, 1.9, 0, 6.6, 0.12, 7.6, oak, 0.02)
    for x in (0, 6.4):
        box(x, 0, 0, 0.2, 2, 7.6, oak, 0.03)
    for i in range(5):
        box(0.2, 0.02, 0.15 + i * 1.8, 6.2, 1.9, 0.16, oak, 0.03)
    cloth = [(0.16, 0.03, 0.03), (0.03, 0.07, 0.13), (0.04, 0.1, 0.07), (0.32, 0.25, 0.16), (0.09, 0.09, 0.1), (0.24, 0.12, 0.04)]
    for i in range(4):
        x, end = 0.26, 6.3 - r.choice((0, 0.9, 1.6))
        while x < end - 0.45:
            w, h, c = r.uniform(0.2, 0.44), r.uniform(1.12, 1.5), r.randrange(len(cloth))
            y, z = r.uniform(0.22, 0.36), 0.31 + i * 1.8
            box(x, y, z, w, 1.3, h, mat(f"cloth-{c}", color=cloth[c], rough=0.75, grain=0.2, scale=120), 0.04)
            box(x + 0.03, y - 0.006, z + h * 0.68, w - 0.06, 0.02, 0.09, "gold", 0)
            x += w + 0.015


SHOTS = {
    "counter-1": (lambda: counter("1"), dict(look=(3.5, 1.4, 2.2), span=9.4)),
    "counter-2": (lambda: counter("2"), dict(look=(3.5, 1.4, 2.2), span=9.4)),
    "counter-3": (lambda: counter("3"), dict(look=(3.5, 1.4, 2.2), span=9.4)),
    "tray": (tray, dict(look=(3.5, 2.3, 0.4), span=9)),
    "notepad": (notepad, dict(look=(2.3, 2.9, 0.2), span=9.4, up=52)),
    "pot": (pot, dict(look=(3.3, 2.4, 1.3), span=10.6)),
    "phone": (phone, dict(look=(3.5, 2.9, 0.6), span=10.6, up=44)),
    "door": (door, dict(look=(3.1, 0.2, 3.5), span=12.4, up=14, turn=-24)),
    "blackboard": (blackboard, dict(look=(4, 0.4, 3.1), span=11, up=14, turn=-22)),
    "desk-asha": (lambda: desk("Asha"), dict(look=(3.2, 2.6, 2.3), span=11, up=30)),
    "desk-bilal": (lambda: desk("Bilal"), dict(look=(3.2, 2.6, 2.3), span=11, up=30)),
    "desk-chitra": (lambda: desk("Chitra"), dict(look=(3.2, 2.6, 2.3), span=11, up=30)),
    "office": (office, dict(look=(3.8, 1.8, 2.9), span=11, up=26)),
    "truck": (truck, dict(look=(4.5, 1.6, 2.5), span=12.4, up=20, turn=-26)),
    "handtruck": (handtruck, dict(look=(2.4, 2.3, 3.2), span=11.6, up=22, turn=-30)),
    "books": (books, dict(look=(3.3, 1, 3.7), span=12.4, up=14, turn=-24)),
    "shelves": (shelves, dict(look=(3.6, 1.2, 3.5), span=12.4, up=18, turn=-26)),
}
