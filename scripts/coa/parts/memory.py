"""python memory.py [name...] writes the pictures of chapters 8 and 10 into public/coa/memory (as .webp). FAST=1 for a look."""
import math
import os
import sys

import bpy
from PIL import Image

import kit
import models
import models_memory as mm

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../public/coa/memory")
FAST = bool(os.environ.get("FAST"))


def flat(path, w, d, px, look=None, samples=72, clear=False, tilt=90.0, bright=1.0):
    """Straight from above without perspective (tilt: how high the camera stands, 90 is above): places in the picture are places in the model."""
    from mathutils import Vector
    s = bpy.context.scene
    x, y, z = look or (w / 2, d / 2, 0)
    cam = bpy.data.cameras.new("c")
    cam.type, cam.ortho_scale, cam.clip_end = "ORTHO", max(w, d), 500
    o = bpy.data.objects.new("c", cam)
    e = math.radians(tilt)
    o.location = Vector((x, y, z)) + 80 * Vector((0, -math.cos(e), math.sin(e)))
    o.rotation_euler = (math.pi / 2 - e, 0, 0)
    bpy.context.collection.objects.link(o)
    s.camera = o
    k = max(w, d)
    mid = (x, y, z)
    kit.light(x - k * 0.55, y + k * 0.5, z + k * 0.8, k * 0.5, k * k * 9 * bright, mid, (1, 0.97, 0.93))
    kit.light(x + k * 0.9, y - k * 0.3, z + k * 0.8, k * 0.9, k * k * 4 * bright, mid, (0.85, 0.92, 1))
    kit.light(x, y - k * 0.9, z + k * 0.6, k * 0.8, k * k * 3 * bright, mid)
    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.58, 0.68, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.45 * bright
    s.world = world
    save(path, (px, round(px * d / w)), samples, clear)


def save(path, size, samples, clear):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces, s.cycles.use_adaptive_sampling = (20 if FAST else samples), True, 10, True
    s.render.film_transparent = clear
    s.view_settings.view_transform, s.view_settings.look = "AgX", "AgX - Medium High Contrast"
    s.render.resolution_x, s.render.resolution_y = [v // 2 for v in size] if FAST else size
    s.render.image_settings.file_format, s.render.image_settings.color_mode = "PNG", "RGBA" if clear else "RGB"
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)


def table(w=400):
    bpy.ops.mesh.primitive_plane_add(size=w, location=(0, 0, 0))
    kit.put(bpy.context.object, kit.mat("table", color=(0.016, 0.02, 0.025), rough=0.42, grain=0.04, scale=6))


def family(places, w, d):
    """The levels of a memory at their true sizes beside each other."""
    table()
    models.cpu(*places["cpu"])
    models.dimm(*places["dimm"])
    models.ssd(*places["ssd"])
    models.disk(*places["disk"])


def kinds(cols):
    table()
    for i, f in enumerate((lambda x, y: models.dip(x, y, 0, ("SRAM", "32K x 8"), 14), lambda x, y: models.chip(x + 0.7, y - 0.25, 0, 2.3, 1.2, ("DRAM", "256M x 4"), 14, size=0.2), mm.rom, lambda x, y: models.chip(x + 0.7, y - 0.3, 0, 2.0, 1.4, ("FLASH", "64 GB"), 12, size=0.2))):
        f((i % cols) * 4.6, -(i // cols) * 2.4)


SCENES = {
    **{f"glasses-{round(v * 10)}": (lambda v=v: (table(), mm.glasses(v)), dict(w=14.4, d=4.6, px=1300, look=(6, 0, 1.3), tilt=16, samples=128, bright=0.8)) for v in (1.0, 0.8, 0.6, 0.4, 0.2)},
    "cells": (lambda: (table(), mm.cells()), None),
    "letterboxes": (lambda: mm.letterboxes(), dict(w=12.7, d=8.7, px=1200, look=(6, 4, 0))),
    "disk": (lambda: mm.drive(), dict(w=10.1, d=14.7, px=1000, clear=True)),
    "arm": (lambda: mm.drive(arm=True, case=False), dict(w=10.1, d=14.7, px=1000, clear=True)),
    **{f"stack-{t}": (lambda t=t: (table(), mm.stack(t)), dict(w=15, d=10.5, px=1200, look=(1.3, 0, 3.2), tilt=24, bright=0.9)) for t in (0, 1, 2)},
    "washers": (lambda: (table(), mm.washers()), dict(w=26.8, d=8.8, px=1500, look=(12.9, 4, 0))),
    "washers-tall": (lambda: (table(), mm.washers(2)), dict(w=13.6, d=8.8, px=900, look=(6.3, 4, 0))),
    "books": (lambda: (table(), mm.books()), dict(w=31.8, d=8.8, px=1600, look=(15.5, 4, 0))),
    "record": (lambda: (table(), mm.record()), dict(w=16, d=12.6, px=1100, look=(7.7, 6, 0))),
    "belt": (lambda: mm.carousel(False), dict(w=13, d=10.2, px=1200, look=(0, 0, 0))),
    "belt-bags": (lambda: mm.carousel(True), dict(w=13, d=10.2, px=1200, look=(0, 0, 0), clear=True)),
    "module": (lambda: (table(), models.dimm(0.4, 0.4)), dict(w=14.1, d=3.9, px=1400)),
    "levels": (lambda: family(dict(cpu=(0.6, 9.4), dimm=(5.4, 9.8), ssd=(9.4, 5.2), disk=(20.4, 0.4)), 31, 15.5), dict(w=31, d=15.5, px=1500)),
    "levels-tall": (lambda: family(dict(cpu=(0.6, 20.6), dimm=(0.6, 16), ssd=(5.8, 21.4), disk=(2.2, 0.5)), 14.6, 25), dict(w=14.6, d=25.2, px=900)),
    "kinds": (lambda: kinds(4), dict(w=18.4, d=3, px=1500, look=(8.75, 0.4, 0))),
    "kinds-tall": (lambda: kinds(2), dict(w=9.2, d=5, px=900, look=(4.15, -0.8, 0))),
}
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name in sys.argv[1:] or SCENES:
        kit.reset()
        build, shot = SCENES[name]
        build()
        tmp = f"/tmp/coa-memory-{name}.png"
        if shot:
            flat(tmp, **shot)
        else:
            kit.shoot(tmp, look=(2.9, 1.2, 2.2), size=(650, 440) if FAST else (1300, 880), span=11.5, up=24, turn=-34, samples=20 if FAST else 96, clear=False, key=2.2)
        im = Image.open(tmp)
        im.save(os.path.join(OUT, f"{name}.webp"), quality=84, method=6)
        print(name, im.size, flush=True)
