"""The hard disk and the SSD of the Databases course: python storage.py [disk arm ssd flash] writes client/public/dbms/<name>.webp.

Modelled in code and rendered with Blender's path tracer (pip install bpy pillow). Surfaces, shapes and lights are those of
the Computer Organisation course: scripts/coa/parts/kit.py and models.py (KIT=<folder> if they lie elsewhere). FAST=1 for a look.

The camera has no perspective and looks down at TILT degrees, so a turn in the plane of the platter is a turn in the picture
that is squashed by sin(TILT). client/src/motion/database/storage/hardware.ts turns the arm and the sector that way, and it
holds the same sizes: x to the right, y away from us, z up, in cm.
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.environ.get("KIT", os.path.join(HERE, "../../coa/parts")))
import bpy  # noqa: E402
import kit  # noqa: E402
from kit import box, cyl, many, mat, poly, slab, text  # noqa: E402
from models import cap, chip  # noqa: E402

OUT = os.path.join(HERE, "../../../client/public/dbms")
FAST = bool(os.environ.get("FAST"))
TILT = 52.0

# ── the hard disk ───────────────────────────────────────────────────────────
W, D, H = 14.7, 10.1, 2.0        # it lies on its side: the platters at the left, the motor of the arm at the right
HUB, R, TOP = (4.95, 5.05), 4.7, 1.62
PIVOT, REACH, ARM = (11.6, 2.2), 5.95, 1.78


def case():
    slab(0, 0, 0, W, D, 0.5, "alu", 0.35, 0.06)
    ring = slab(0, 0, 0.5, W, D, H - 0.5, "alu", 0.35, 0.06)
    well = cyl(*HUB, 0.55, 4.8, 3, "alu", 0, v=180)
    room = slab(7.6, 0.5, 0.55, 6.5, D - 1.0, 3, "alu", 0.5, 0)
    for c in (well, room):
        b = ring.modifiers.new("cut", "BOOLEAN")
        b.object, b.operation, b.solver = c, "DIFFERENCE", "EXACT"
        c.hide_render = True
    glass = mat("platter", color=(0.62, 0.64, 0.68), rough=0.16, metal=1, aniso=0.82)
    for z in (0.92, TOP - 0.1):
        cyl(*HUB, z, R, 0.1, glass, 0.02, v=240)
    cyl(*HUB, 0.6, 1.3, 1.1, "steel", 0.06, v=96)
    cyl(*HUB, TOP, 1.25, 0.14, "alu", 0.05, v=96)
    for a in range(6):
        u, v = HUB[0] + 0.92 * math.cos(a * math.pi / 3), HUB[1] + 0.92 * math.sin(a * math.pi / 3)
        cyl(u, v, TOP + 0.13, 0.17, 0.05, "steel", 0.02)
        cyl(u, v, TOP + 0.15, 0.08, 0.04, "black", 0, v=6)
    # The motor of the arm: two steel plates with magnets, and the coil moves between them.
    px, py = PIVOT
    pts = [(px + r * math.cos(math.radians(a)), py + r * math.sin(math.radians(a))) for r, rng in ((2.5, range(-62, 46, 6)), (0.95, range(45, -63, -6))) for a in rng]
    poly(pts, 0.7, 0.4, "steel", 0.05)
    slab(8.4, 7.5, 0.56, 4.9, 1.7, 0.1, "pcb-green", 0.15, 0.01)
    chip(8.8, 7.7, 0.66, 1.2, 1.2)
    for k in range(6):
        cap(10.4 + k * 0.42, 8.0, 0.66, s=1.6)
        cap(10.4 + k * 0.42, 8.6, 0.66, s=1.6)
    for u, v in ((0.4, 0.4), (W - 0.4, 0.4), (0.4, D - 0.4), (W - 0.4, D - 0.4), (7.3, 0.28), (7.3, D - 0.28)):
        cyl(u, v, H - 0.02, 0.15, 0.05, "steel", 0.02)
        cyl(u, v, H + 0.02, 0.07, 0.02, "black", 0, v=6)


def arm():
    """It points to the left; hardware.ts turns it about PIVOT."""
    px, py = PIVOT
    at = lambda u, v: (px - u, py - v)
    blade = [at(0, -0.62), at(REACH * 0.55, -0.3), at(REACH * 0.93, -0.12), at(REACH * 0.93, 0.12), at(REACH * 0.55, 0.3), at(0, 0.62)]
    z = ARM
    poly(blade, z, 0.1, "steel", 0.02)
    poly([at(REACH * 0.9, -0.07), at(REACH, -0.05), at(REACH, 0.05), at(REACH * 0.9, 0.07)], z - 0.03, 0.04, "gold", 0.01)
    box(px - REACH - 0.14, py - 0.14, z - 0.1, 0.32, 0.28, 0.09, "black", 0.02)
    cyl(px, py, 0.9, 0.66, 1.06, "steel", 0.05, v=96)
    cyl(px, py, 1.95, 0.38, 0.07, "alu", 0.02, v=64)
    cyl(px, py, 2.0, 0.12, 0.05, "black", 0, v=6)
    poly([at(-0.3, -0.7), at(-1.75, -1.15), at(-2.05, 0), at(-1.75, 1.15), at(-0.3, 0.7)], 1.3, 0.2, "copper", 0.05)
    poly([at(-0.7, -0.32), at(-1.45, -0.6), at(-1.62, 0), at(-1.45, 0.6), at(-0.7, 0.32)], 1.45, 0.08, "black", 0.02)


# ── the SSD ─────────────────────────────────────────────────────────────────
SSD = (12.6, 4.6)


def ssd():
    w, d = SSD
    t = 0.12
    slab(0, 0, 0, w, d, t, "pcb", 0.08, 0.01)
    pin = box(0, 0.3, t - 0.002, 0.5, 0.06, 0.008, "gold", 0.002)
    many(pin, [(0, i * 0.1, 0) for i in range(1, 40) if not 6 < i < 11])
    chip(1.2, 1.1, t, 2.3, 2.3, ("NEXORA", "CONTROLLER"), size=0.26)
    chip(4.1, 1.35, t, 1.6, 1.8, ("MEMORY",), size=0.24)
    for x in (6.3, 9.4):
        chip(x, 0.8, t, 2.8, 3.0, ("NEXORA", "FLASH"), size=0.34)
    for k in range(7):
        cap(1.2 + k * 0.34, 0.45, t, True)
        cap(1.2 + k * 0.34, 4.0, t, True)
        cap(6.4 + k * 0.34, 0.35, t, True)


# Inside a flash chip: PLANE blocks side by side, each a pile of PAGES pages.
BLOCKS, PAGES, STEP, PAGE = (4, 1), 6, (3.1, 3.3), (2.5, 2.6, 0.36, 0.56)   # page: width, depth, height, distance to the next


def flash():
    w, d = BLOCKS[0] * STEP[0] + 0.5, BLOCKS[1] * STEP[1] + 0.3
    shell = mat("shell", color=(0.02, 0.021, 0.024), rough=0.5, grain=0.3, scale=60)
    die = mat("die", color=(0.12, 0.13, 0.16), rough=0.28, metal=0.7, spread=0.08)
    slab(-0.35, -0.35, -0.5, w + 0.7, d + 0.7, 0.5, shell, 0.2, 0.05)
    slab(0, 0, 0, w, d, 0.06, die, 0.1, 0.01)
    page = mat("page", color=(0.42, 0.47, 0.56), rough=0.3, metal=0.55, spread=0.08)
    pw, pd, ph, gap = PAGE
    first = slab(0.55, 0.5, 0.2, pw, pd, ph, page, 0.08, 0.03)
    places = [(i * STEP[0], j * STEP[1], k * gap) for i in range(BLOCKS[0]) for j in range(BLOCKS[1]) for k in range(PAGES) if (i, j, k) != (0, 0, 0)]
    many(first, places)
    post = cyl(0.55 + 0.25, 0.5 + 0.25, 0.06, 0.07, PAGES * gap + 0.12, "copper", 0.01, v=24)
    ends = [(a, b) for a in (0, pw - 0.5) for b in (0, pd - 0.5)]
    many(post, [(i * STEP[0] + a, j * STEP[1] + b, 0) for i in range(BLOCKS[0]) for j in range(BLOCKS[1]) for a, b in ends if (i, j, a, b) != (0, 0, 0, 0)])


# ── the camera ──────────────────────────────────────────────────────────────
# What is seen, in cm of the picture: left, right, and from the lowest to the highest line (y sin TILT + z cos TILT).
SHOTS = {
    "disk": (case, (-0.4, 15.1, -0.5, 9.7), 1500, True),
    "arm": (arm, (-0.4, 15.1, -0.5, 9.7), 1500, False),
    "ssd": (ssd, (-0.5, 13.1, -0.6, 4.4), 1500, True),
    "flash": (flash, (-0.9, 13.7, -1.1, 5.0), 1500, True),
}


def shoot(name):
    from mathutils import Vector
    from PIL import Image
    build, (l, r, lo, hi), px, table = SHOTS[name]
    kit.reset()
    build()
    s = bpy.context.scene
    e = math.radians(TILT)
    up = Vector((0, math.sin(e), math.cos(e)))
    look = Vector(((l + r) / 2, 0, 0)) + up * ((lo + hi) / 2)
    cam = bpy.data.cameras.new("c")
    cam.type, cam.ortho_scale, cam.clip_end = "ORTHO", r - l, 500
    o = bpy.data.objects.new("c", cam)
    o.location = look + 60 * Vector((0, -math.cos(e), math.sin(e)))
    o.rotation_euler = (math.pi / 2 - e, 0, 0)
    bpy.context.collection.objects.link(o)
    s.camera = o
    k, mid = r - l, (look.x, look.y, 1)
    kit.light(mid[0] - k * 0.6, mid[1] + k * 0.8, k * 0.9, k * 0.6, k * k * 8, mid, (1, 0.97, 0.93))
    kit.light(mid[0] + k * 0.9, mid[1] + k * 0.2, k * 0.8, k * 0.5, k * k * 6, mid, (0.86, 0.93, 1), size_y=k * 1.2)
    kit.light(mid[0], mid[1] - k * 0.9, k * 0.7, k * 0.8, k * k * 4, mid)
    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.57, 0.67, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.45
    s.world = world
    if table:
        bpy.ops.mesh.primitive_plane_add(size=300, location=(0, 0, -0.5 if name == "flash" else 0))
        bpy.context.object.is_shadow_catcher = True
    s.render.engine = "CYCLES"
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces, s.cycles.use_adaptive_sampling = (24 if FAST else 110), True, 9, True
    s.render.film_transparent = True
    s.view_settings.view_transform, s.view_settings.look = "AgX", "AgX - Medium High Contrast"
    size = [px, round(px * (hi - lo) / (r - l))]
    s.render.resolution_x, s.render.resolution_y = [v // 2 for v in size] if FAST else size
    s.render.image_settings.file_format, s.render.image_settings.color_mode = "PNG", "RGBA"
    png = f"/tmp/dbms-{name}.png"
    s.render.filepath = png
    bpy.ops.render.render(write_still=True)
    os.makedirs(OUT, exist_ok=True)
    a = Image.open(png).convert("RGBA")
    if table:
        # The soft shadow fades out before the edge of the picture; what is solid stays.
        from PIL import ImageChops
        w, h = a.size
        n = w // 14
        ramp = lambda m: [round(255 * min(1, i / n, (m - 1 - i) / n) ** 1.4) for i in range(m)]
        x, y = Image.new("L", (w, 1)), Image.new("L", (1, h))
        x.putdata(ramp(w)), y.putdata(ramp(h))
        alpha = a.getchannel("A")
        faded = ImageChops.multiply(alpha, ImageChops.multiply(x.resize((w, h)), y.resize((w, h))))
        a.putalpha(Image.composite(alpha, faded, alpha.point(lambda v: 255 if v > 235 else 0)))
    a.save(f"{OUT}/{name}.webp", quality=84, method=6)


if __name__ == "__main__":
    for n in sys.argv[1:] or SHOTS:
        shoot(n)
