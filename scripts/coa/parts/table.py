"""python table.py [table plate meal fork] writes the dinner table of Operating Systems (five philosophers) into public/coa/table. FAST=1 for a look.

Everything is seen straight from above, each on a clear ground, so that the figure can place and turn it. 1 unit = 1 cm.
"""
import math
import os
import random
import sys

import bpy
from PIL import Image

import kit
import memory

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../public/coa/table")


def turned(profile, m, steps=128):
    """A round thing from its outline (radius, height)."""
    pts, faces, n = [], [], len(profile)
    for k in range(steps):
        a = 2 * math.pi * k / steps
        pts += [(r * math.cos(a), r * math.sin(a), z) for r, z in profile]
    for k in range(steps):
        for i in range(n - 1):
            a, b = k * n + i, (k + 1) % steps * n + i
            faces.append((a, b, b + 1, a + 1))
    me = bpy.data.meshes.new("turned")
    me.from_pydata(pts, [], faces)
    me.validate()
    o = bpy.data.objects.new("turned", me)
    bpy.context.collection.objects.link(o)
    for p in me.polygons:
        p.use_smooth = True
    return kit.put(o, m)


def walnut():
    """Wood with long grain: rings of noise stretched along x."""
    m = kit.mat("walnut", color=(0.1, 0.05, 0.03), rough=0.62, coat=0.05)
    n, l = m.node_tree.nodes, m.node_tree.links
    co, mp = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (0.012, 0.16, 0.16)
    no, ra = n.new("ShaderNodeTexNoise"), n.new("ShaderNodeValToRGB")
    no.inputs["Scale"].default_value, no.inputs["Detail"].default_value, no.inputs["Distortion"].default_value = 1.6, 9, 0.8
    e = ra.color_ramp.elements
    e[0].position, e[0].color = 0.3, (0.04, 0.019, 0.011, 1)
    e[1].position, e[1].color = 0.72, (0.12, 0.06, 0.033, 1)
    l.new(co.outputs["Object"], mp.inputs["Vector"])
    l.new(mp.outputs["Vector"], no.inputs["Vector"])
    l.new(no.outputs["Fac"], ra.inputs["Fac"])
    l.new(ra.outputs["Color"], n["Principled BSDF"].inputs["Base Color"])
    return m


def table():
    turned([(0, 0), (58, 0), (59.2, -0.4), (59.8, -1.3), (59.6, -2.4)], walnut(), 256)
    return 124, 1000


def plate(food=False):
    white = kit.mat("china", color=(0.78, 0.78, 0.76), rough=0.16, coat=0.6)
    turned([(0, 0.5), (7.6, 0.5), (8.4, 0.75), (9.0, 1.3), (12.7, 1.9), (13.1, 1.95), (13.2, 1.8), (9.2, 0.9), (8.2, 0.1), (0, 0.1)], white, 192)
    turned([(12.45, 1.9), (12.6, 1.93), (12.75, 1.94)], kit.mat("rim", color=(0.05, 0.09, 0.16), rough=0.3), 192)
    if food:
        rnd = random.Random(4)
        dough = kit.mat("noodle", color=(0.78, 0.5, 0.17), rough=0.36, coat=0.3)
        for k in range(150):
            r, a, z = 5.6 * math.sqrt(rnd.random()) * (1 - k / 330), rnd.random() * 6.28, 0.7 + 1.9 * k / 150
            c = bpy.data.curves.new("n", "CURVE")
            c.dimensions, c.bevel_depth, c.bevel_resolution = "3D", 0.14, 3
            s = c.splines.new("NURBS")
            s.points.add(8)
            turn, x, y = rnd.choice((-1, 1)) * rnd.uniform(0.35, 0.6), r * math.cos(a), r * math.sin(a)
            d = rnd.random() * 6.28
            for p in s.points:
                p.co = (x, y, z + rnd.uniform(-0.15, 0.25), 1)
                x, y, d = x + 1.1 * math.cos(d), y + 1.1 * math.sin(d), d + turn
                far = math.hypot(x, y)
                if far > 6.6:
                    x, y = x * 6.6 / far, y * 6.6 / far
            s.use_endpoint_u = True
            o = bpy.data.objects.new("n", c)
            bpy.context.collection.objects.link(o)
            o.data.materials.append(dough)
        sauce = kit.mat("sauce", color=(0.42, 0.035, 0.012), rough=0.25, coat=0.6)
        for _ in range(26):
            a, r = rnd.random() * 6.28, 2.3 * math.sqrt(rnd.random())
            bpy.ops.mesh.primitive_uv_sphere_add(radius=rnd.uniform(0.5, 0.95), location=(r * math.cos(a), r * math.sin(a), 2.8 - r * 0.2))
            o = bpy.context.object
            o.scale.z = 0.5
            bpy.ops.object.shade_smooth()
            kit.put(o, sauce)
        leaf = kit.mat("leaf", color=(0.035, 0.16, 0.02), rough=0.4)
        for a in (0.4, 2.3, 4.4):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.8, location=(0.8 * math.cos(a), 0.8 * math.sin(a), 3.4))
            o = bpy.context.object
            o.scale, o.rotation_euler = (1.1, 0.5, 0.12), (0.2, 0.2, a)
            bpy.ops.object.shade_smooth()
            kit.put(o, leaf)
    return 30, 420


def fork():
    """Tines up, handle down; 20 cm long."""
    half = [(0.32, -10), (0.62, -9.6), (0.7, -8.6), (0.5, -5), (0.3, -1), (0.32, 2.4), (0.6, 3.6), (1.15, 4.5), (1.3, 5.4), (1.3, 6.2)]
    kit.poly(half + [(-x, y) for x, y in reversed(half)], 0.3, 0.32, "steel", 0.13)
    for k in range(4):
        x = -1.3 + k * 0.78
        kit.poly([(x, 5.9), (x + 0.26, 5.9), (x + 0.21, 9.6), (x + 0.13, 9.95), (x + 0.05, 9.6)], 0.3, 0.32, "steel", 0.08)
    return 23, 460


THINGS = {"table": table, "plate": plate, "meal": lambda: plate(True), "fork": fork}
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name in sys.argv[1:] or THINGS:
        kit.reset()
        w, px = THINGS[name]()
        png = f"/tmp/{name}.png"
        memory.flat(png, w, w, px, look=(0, 0, 0), clear=True, samples=96)
        im = Image.open(png).convert("RGBA")
        if name == "fork":
            c = im.width // 2
            im = im.crop((c - im.width * 2 // 23, 0, c + im.width * 2 // 23, im.height))
        im.save(os.path.join(OUT, f"{name}.webp"), quality=86, method=6)
        print(name, im.size)
