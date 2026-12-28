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


def lathe(profile, x, y, m, v=128):
    """A round thing from its half outline: (radius, height) from the middle of the bottom, round the outside, to the middle of the inside."""
    me = bpy.data.meshes.new("lathe")
    pts = [(x + r * math.cos(a), y + r * math.sin(a), z) for r, z in profile for a in (2 * math.pi * i / v for i in range(v))]
    n = len(profile)
    me.from_pydata(pts, [], [(k * v + i, k * v + (i + 1) % v, (k + 1) * v + (i + 1) % v, (k + 1) * v + i) for k in range(n - 1) for i in range(v)])
    o = bpy.data.objects.new("lathe", me)
    bpy.context.collection.objects.link(o)
    for f in me.polygons:
        f.use_smooth = True
    return put(o, m)


def side(pts, y, d, m, r=0.1):
    """A side view (x, z), counted against the clock, pushed back by d."""
    n = len(pts)
    me = bpy.data.meshes.new("side")
    me.from_pydata([(x, y, z) for x, z in pts] + [(x, y + d, z) for x, z in pts], [], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1)), *[(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]])
    o = bpy.data.objects.new("side", me)
    bpy.context.collection.objects.link(o)
    if r:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method = r, 5, "ANGLE"
    return put(o, m)


def cup(what):
    china = mat("china", color=(0.8, 0.8, 0.78), rough=0.12, coat=0.6)
    lathe([(0.01, 0.12), (1.5, 0.12), (2.6, 0.42), (2.75, 0.5), (2.6, 0.54), (1.5, 0.26), (0.01, 0.24)], 3, 3, china)
    lathe([(0.01, 0.3), (0.95, 0.3), (1.0, 0.42), (1.45, 0.95), (1.72, 1.9), (1.8, 3.0), (1.76, 3.06), (1.7, 3.0), (1.62, 1.95), (1.35, 1.05), (0.9, 0.6), (0.01, 0.56)], 3, 3, china)
    tube([(3 + (1.62 + 0.95 * math.sin(a)) * math.cos(-0.5), 3 + (1.62 + 0.95 * math.sin(a)) * math.sin(-0.5), 1.75 - 0.8 * math.cos(a)) for a in [math.pi * i / 24 for i in range(25)]], 0.16, china)
    if what:
        full = mat("tea", color=(0.23, 0.09, 0.03), rough=0.06, coat=1) if what == "tea" else mat("milk", color=(0.86, 0.84, 0.78), rough=0.15, coat=0.6)
        cyl(3, 3, 2.62, 1.68, 0.03, full, 0, v=128)


def screen(shows):
    """A television. shows: film, news, game."""
    box(0, 1, 0.75, 8, 0.28, 4.7, "black", 0.06)
    box(2.9, 0.5, 0, 2.2, 1.4, 0.1, "alu-dark", 0.04)
    box(3.8, 1.15, 0.05, 0.4, 0.2, 0.9, "alu-dark", 0.03)
    glow = lambda n, c, e=1.0: mat(n, color=c, rough=0.4, emit=e)
    front = lambda x, z, w, h, m, k=0: box(x, 0.985 - k * 0.004, z, w, 0.004, h, m, 0)
    if shows == "film":
        front(0.14, 0.9, 7.72, 4.4, glow("night", (0.015, 0.04, 0.12)))
        cyl(5.9, 0.98, 4.1, 0.55, 0.004, glow("moon", (0.9, 0.85, 0.65), 1.4), 0, "y")
        for k, (pts, c) in enumerate(((((0.14, 0.9), (7.86, 0.9), (7.86, 2.2), (6.2, 3.1), (4.6, 2.1), (2.6, 3.4), (0.14, 1.9)), (0.02, 0.06, 0.12)), (((0.14, 0.9), (7.86, 0.9), (7.86, 1.4), (5.4, 1.9), (3.0, 1.3), (0.14, 1.7)), (0.004, 0.012, 0.025)))):
            side(pts, 0.96 - k * 0.012, 0.006, glow(f"hill{k}", c), 0)
    elif shows == "news":
        front(0.14, 0.9, 7.72, 4.4, glow("studio", (0.03, 0.14, 0.33)))
        front(0.14, 1.15, 7.72, 0.8, glow("band", (0.75, 0.76, 0.78)), 1)
        upright("WEATHER", 0.5, 0.97, 1.56, 0.62, glow("ink-n", (0.02, 0.05, 0.12), 0.3), "LEFT")
        cyl(2.1, 0.975, 3.6, 0.75, 0.004, glow("sun", (1, 0.6, 0.1), 1.3), 0, "y")
        upright("31\u00b0", 5.3, 0.97, 3.6, 1.7, glow("white-n", (0.95, 0.95, 0.95), 1.2))
    else:
        front(0.14, 0.9, 7.72, 4.4, glow("hall", (0.02, 0.02, 0.03)))
        front(2.3, 0.9, 3.4, 4.4, glow("well", (0.05, 0.055, 0.07)), 1)
        for x, z, c in ((0, 0, 0), (1, 0, 0), (2, 0, 1), (4, 0, 2), (5, 0, 2), (0, 1, 0), (2, 1, 1), (3, 1, 1), (4, 1, 2), (5, 1, 3), (0, 2, 3), (4, 2, 3), (2, 5, 2), (3, 5, 2), (3, 6, 2), (2, 4, 2)):
            front(2.42 + x * 0.54, 1.02 + z * 0.54, 0.48, 0.48, glow(f"block{c}", ((0.1, 0.4, 0.75), (0.8, 0.45, 0.06), (0.1, 0.55, 0.32), (0.6, 0.1, 0.16))[c]), 2)


def player(kind):
    if kind == "film":
        box(0, 0, 0.15, 6.8, 4.2, 1.1, "black", 0.08)
        box(0.9, -1.7, 0.62, 3.4, 1.9, 0.12, "alu-dark", 0.05)
        cyl(2.6, -0.65, 0.75, 1.5, 0.04, mat("disc", color=(0.75, 0.77, 0.8), rough=0.12, metal=1, aniso=0.8), 0.01, v=128)
        cyl(2.6, -0.65, 0.79, 0.25, 0.02, "black", 0)
        box(5.1, -0.03, 0.55, 1.2, 0.05, 0.35, mat("readout", color=(0.1, 0.5, 0.7), emit=1.2), 0.01)
    elif kind == "news":
        box(0, 0, 0.15, 6.2, 4.0, 1.0, "alu-dark", 0.1)
        box(0.5, -0.03, 0.4, 1.6, 0.05, 0.45, mat("readout", color=(0.1, 0.5, 0.7), emit=1.2), 0.01)
        cyl(5.3, -0.02, 0.62, 0.28, 0.14, "steel", 0.03, "y")
        cyl(3.1, 2.6, 1.15, 0.5, 0.25, "black", 0.06)
        for s in (-1, 1):
            tube([(3.1, 2.6, 1.3), (3.1 + s * 2.1, 2.9, 5.0)], 0.06, "steel")
            ball(3.1 + s * 2.1, 2.9, 5.0, 0.13, "steel")
    else:
        box(0, 1.2, 0.1, 5.6, 3.6, 0.9, "black", 0.12)
        box(0, 1.17, 0.5, 5.6, 0.05, 0.05, mat("strip", color=(0.1, 0.55, 0.32), emit=2), 0)
        # The controller lies in front of it.
        body = mat("pad", color=(0.62, 0.63, 0.65), rough=0.35)
        for x in (1.7, 4.7):
            ball(x, -1.55, 0.42, 0.95, body, 0.45)
        slab(1.6, -1.95, 0.14, 3.2, 1.35, 0.58, body, 0.45, 0.12)
        for x in (2.35, 4.0):
            cyl(x, -1.45, 0.72, 0.32, 0.22, "black", 0.06)
        for dx, dy in ((0, 0.24), (0.24, 0), (0, -0.24), (-0.24, 0)):
            cyl(4.9 + dx, -1.3 + dy, 0.78, 0.11, 0.1, "black", 0.03)
        box(1.28, -1.42, 0.8, 0.6, 0.18, 0.09, "black", 0.02)
        box(1.49, -1.63, 0.8, 0.18, 0.6, 0.09, "black", 0.02)


def wheels(xs, r, depth):
    """Flush with the body, each in a dark arch."""
    tyre = mat("tyre", color=(0.012, 0.012, 0.012), rough=0.8, grain=0.3, scale=60)
    for x in xs:
        cyl(x, 0, r, r * 1.17, 0.02, "black", 0, "y")
        for y in (0.13, depth - 0.13):
            cyl(x, y, r, r, 0.32, tyre, 0.07, "y")
            cyl(x, y, r, r * 0.68, 0.335, "steel", 0.03, "y")
            cyl(x, y, r, r * 0.16, 0.36, "alu-dark", 0.02, "y")
            for k in range(5):
                a = 2 * math.pi * k / 5 + 0.3
                cyl(x + r * 0.42 * math.cos(a), y, r + r * 0.42 * math.sin(a), r * 0.13, 0.342, "black", 0, "y", v=24)


def car(name, color):
    paint = mat(f"paint-{name}", color=color, rough=0.22, coat=0.9)
    side([(0.1, 0.55), (8.0, 0.55), (8.1, 1.25), (7.9, 1.75), (6.2, 2.0), (0.4, 2.05), (0.0, 1.5)], 0, 3.4, paint, 0.22)
    side([(1.0, 1.95), (6.4, 1.95), (5.1, 3.15), (4.6, 3.25), (2.3, 3.25), (1.8, 3.1)], 0.22, 2.96, "glass", 0.12)
    side([(1.75, 3.08), (5.15, 3.08), (4.75, 3.32), (2.2, 3.32)], 0.2, 3.0, paint, 0.08)
    box(3.5, 0.16, 1.95, 0.16, 3.08, 1.2, paint, 0.03)
    box(0.02, 0.35, 0.5, 8.05, 2.7, 0.25, "black", 0.05)
    for y in (0.3, 2.5):
        box(7.88, y, 1.2, 0.2, 0.6, 0.28, mat("beam", color=(0.9, 0.88, 0.8), rough=0.1, emit=0.5), 0.05)
        box(-0.02, y, 1.35, 0.14, 0.6, 0.25, mat("tail", color=(0.5, 0.01, 0.01), rough=0.15, emit=0.3), 0.04)
    box(2.2, -0.02, 1.55, 0.5, 0.05, 0.07, "steel", 0.02)
    box(3.9, -0.02, 1.55, 0.5, 0.05, 0.07, "steel", 0.02)
    wheels((1.75, 6.3), 0.68, 3.4)


def bus():
    paint = mat("paint-bus", color=(0.75, 0.42, 0.03), rough=0.25, coat=0.8)
    box(0, 0, 0.5, 9, 3.0, 3.8, paint, 0.3)
    for i in range(6):
        box(0.35 + i * 1.2, -0.02, 2.35, 1.08, 0.06, 1.25, "glass", 0.05)
    box(7.65, -0.02, 0.85, 1.0, 0.06, 2.75, "glass", 0.05)
    box(8.96, 0.2, 2.1, 0.07, 2.6, 1.6, "glass", 0.05)
    box(0.02, -0.015, 1.7, 7.5, 0.03, 0.16, "white", 0)
    for y in (0.25, 2.25):
        box(8.96, y, 1.0, 0.1, 0.5, 0.35, mat("beam", color=(0.9, 0.88, 0.8), rough=0.1, emit=0.5), 0.05)
    box(0.1, 0.1, 0.45, 8.8, 2.8, 0.3, "black", 0.04)
    wheels((1.7, 6.8), 0.75, 3.0)


def bridge():
    stone = mat("stone", color=(0.4, 0.37, 0.33), rough=0.85, grain=0.35, scale=9)
    # One arch: a wall from which the opening is left out.
    n, mid, r = 28, 7.0, 3.6
    arch = [(mid + r * math.cos(math.pi * i / n), 0.02 + r * 0.72 * math.sin(math.pi * i / n)) for i in range(n + 1)]
    for a, b in zip(arch, arch[1:]):
        side([(b[0], b[1]), (a[0], a[1]), (a[0], 3.4), (b[0], 3.4)], 0, 3.2, stone, 0)
    box(0, 0, 0, mid - r, 3.2, 3.4, stone, 0.03)
    box(mid + r, 0, 0, mid - r, 3.2, 3.4, stone, 0.03)
    box(-0.1, 0.3, 3.4, 14.2, 2.6, 0.12, mat("road", color=(0.06, 0.06, 0.065), rough=0.9, grain=0.3, scale=30), 0.01)
    for y in (-0.05, 2.85):
        box(-0.1, y, 3.4, 14.2, 0.4, 0.7, stone, 0.05)
        box(-0.2, y - 0.06, 4.08, 14.4, 0.52, 0.16, stone, 0.04)
    for x in (-0.15, 13.45):
        for y in (-0.15, 2.75):
            box(x, y, 0, 0.7, 0.6, 4.7, stone, 0.05)


def music_box():
    box(0, 0, 0, 7, 4.6, 0.35, wood("walnut", (0.17, 0.08, 0.04)), 0.08)
    slab(0.4, 0.4, 0.35, 6.2, 3.8, 0.12, "alu", 0.2, 0.03)
    brass = mat("brass", color=(0.72, 0.5, 0.2), rough=0.22, metal=1, aniso=0.4)
    for x in (0.75, 5.85):
        box(x, 2.3, 0.47, 0.3, 1.3, 1.9, brass, 0.05)
    o = cyl(3.45, 2.95, 1.55, 0.82, 4.75, brass, 0.03, "x", v=128)
    # Pins stand on the cylinder, always in line with a tooth.
    for i in range(18):
        for a in range(16):
            if (i * 7 + a * 5 + i * a) % 11 < 2:
                t = 2 * math.pi * a / 16
                ball(1.28 + i * 0.255, 2.95 + 0.86 * math.cos(t), 1.55 + 0.86 * math.sin(t), 0.055, "steel")
    # The comb: its teeth end just before the pins.
    box(1.05, 0.65, 1.32, 4.8, 0.7, 0.2, "steel", 0.03)
    box(1.05, 0.65, 0.47, 4.8, 0.7, 0.85, "alu-dark", 0.03)
    for i in range(18):
        box(1.18 + i * 0.255, 1.3, 1.44, 0.19, 0.76, 0.07, "steel", 0.01)
    for x in (1.7, 3.45, 5.2):
        cyl(x, 1.0, 1.52, 0.17, 0.1, brass, 0.03)
    tube([(6.1, 2.95, 1.55), (7.3, 2.95, 1.55), (7.3, 2.95, 2.9), (8.0, 2.95, 2.9)], 0.1, "steel")
    cyl(8.1, 2.95, 2.9, 0.26, 0.9, "black", 0.08, "x")


def panel(on, keys=False):
    """The front of a washing machine. on: which programmes; keys: four buttons in place of the dial."""
    white = mat("enamel", color=(0.72, 0.73, 0.74), rough=0.25, coat=0.6)
    box(0, 0.3, 0, 8, 1.2, 5, white, 0.2)
    dark = mat("print", color=(0.03, 0.035, 0.04), rough=0.6)
    lamp = mat("lit", color=(1, 0.55, 0.08), emit=6)
    off = mat("unlit", color=(0.2, 0.2, 0.2), rough=0.3)
    names = ("Cotton", "Wool", "Silk", "Spin")
    if keys:
        for i, n in enumerate(names):
            z = 4.0 - i
            cyl(2.2, 0.28 if i in on else 0.18, z, 0.36, 0.3, "black" if i not in on else "alu-dark", 0.06, "y")
            cyl(1.2, 0.28, z, 0.11, 0.06, lamp if i in on else off, 0.01, "y")
            upright(n, 3.0, 0.29, z, 0.75, dark, "LEFT")
        return
    cyl(4, 0.25, 2.5, 1.25, 0.12, "alu", 0.04, "y", v=128)
    cyl(4, -0.05, 2.5, 1.0, 0.7, "black", 0.1, "y", v=128)
    for i, (x, z, a) in enumerate(((2.3, 3.95, 135), (5.7, 3.95, 45), (5.7, 1.05, -45), (2.3, 1.05, -135))):
        t = math.radians(a)
        cyl(4 + 1.55 * math.cos(t), 0.28, 2.5 + 1.55 * math.sin(t), 0.11, 0.06, lamp if i in on else off, 0.01, "y")
        upright(names[i], x + (-0.1 if i in (0, 3) else 0.1), 0.29, z, 0.75, dark, "RIGHT" if i in (0, 3) else "LEFT")
        if i in on:
            tube([(4 + 0.25 * math.cos(t), -0.42, 2.5 + 0.25 * math.sin(t)), (4 + 0.85 * math.cos(t), -0.42, 2.5 + 0.85 * math.sin(t))], 0.07, "white")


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
    **{f"cup-{n}": (lambda n=n: cup(n if n != "empty" else ""), dict(look=(3.2, 2.9, 1.3), span=8.6, up=34)) for n in ("tea", "milk", "empty")},
    **{f"tv-{n}": (lambda n=n: screen(n), dict(look=(4, 1, 2.75), span=10.4, up=8, turn=-14)) for n in ("film", "news", "game")},
    "player-film": (lambda: player("film"), dict(look=(3.3, 1.2, 0.6), span=10)),
    "player-news": (lambda: player("news"), dict(look=(3.1, 2.0, 2.3), span=11, up=22)),
    "player-game": (lambda: player("game"), dict(look=(3.0, 1.0, 0.5), span=10.2)),
    "car-red": (lambda: car("red", (0.34, 0.015, 0.012)), dict(look=(4, 1.7, 1.6), span=11, up=20, turn=-26)),
    "car-grey": (lambda: car("grey", (0.3, 0.32, 0.34)), dict(look=(4, 1.7, 1.6), span=11, up=20, turn=-26)),
    "bus": (bus, dict(look=(4.5, 1.5, 2.1), span=12, up=20, turn=-26)),
    "bridge": (bridge, dict(look=(7, 1.6, 2.2), span=17.5, up=24, turn=-18)),
    "music-box": (music_box, dict(look=(3.9, 2.3, 1.0), span=10.6, up=40, turn=-20)),
    "wash-keys": (lambda: panel((0, 2), True), dict(look=(4, 0.5, 2.5), span=9.6, up=10, turn=-12)),
    **{f"wash-{n}": (lambda i=i: panel((i,)), dict(look=(4, 0.5, 2.5), span=9.6, up=10, turn=-12)) for i, n in enumerate(("cotton", "wool", "silk", "spin"))},
}
