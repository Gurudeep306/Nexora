"""Hardware for the Computer Organisation course, modelled in code and rendered with Blender's path tracer.

One Blender unit is 1 cm, and z = 0 is the table. See README.md in this folder.
"""
import math

import bpy

FONT = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
_mats = {}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()


def mat(name, color=(0.5, 0.5, 0.5), rough=0.5, metal=0.0, coat=0.0, emit=0.0, grain=0.0, scale=60.0, aniso=0.0, alpha=1.0, trans=0.0, spread=0.0):
    """A surface. grain: how rough to the touch (bump); spread: how much its shine differs from place to place."""
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.12
    b.inputs["Anisotropic"].default_value = aniso
    b.inputs["Alpha"].default_value = alpha
    b.inputs["Transmission Weight"].default_value = trans
    if emit:
        b.inputs["Emission Color"].default_value = (*color, 1)
        b.inputs["Emission Strength"].default_value = emit
    if grain or spread:
        co = n.new("ShaderNodeTexCoord")
        t = n.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = scale
        t.inputs["Detail"].default_value = 6
        l.new(co.outputs["Object"], t.inputs["Vector"])
        if grain:
            u = n.new("ShaderNodeBump")
            u.inputs["Strength"].default_value = grain
            u.inputs["Distance"].default_value = 0.01
            l.new(t.outputs["Fac"], u.inputs["Height"])
            l.new(u.outputs["Normal"], b.inputs["Normal"])
        if spread:
            r = n.new("ShaderNodeMapRange")
            r.inputs["To Min"].default_value = max(0.02, rough - spread)
            r.inputs["To Max"].default_value = min(1, rough + spread)
            l.new(t.outputs["Fac"], r.inputs["Value"])
            l.new(r.outputs["Result"], b.inputs["Roughness"])
    _mats[name] = m
    return m


def M(name):
    """The materials of the course."""
    return mat(name, **{
        "epoxy": dict(color=(0.013, 0.013, 0.015), rough=0.55, grain=0.35, scale=90, spread=0.1),
        "pcb": dict(color=(0.006, 0.012, 0.016), rough=0.36, coat=0.35, grain=0.05, scale=30),
        "pcb-green": dict(color=(0.008, 0.06, 0.028), rough=0.34, coat=0.4, grain=0.05, scale=30),
        "trace": dict(color=(0.016, 0.034, 0.042), rough=0.32, coat=0.35),
        "trace-green": dict(color=(0.014, 0.11, 0.05), rough=0.3, coat=0.4),
        "gold": dict(color=(0.86, 0.58, 0.2), rough=0.24, metal=1, spread=0.08),
        "tin": dict(color=(0.72, 0.73, 0.75), rough=0.3, metal=1, spread=0.1),
        "nickel": dict(color=(0.6, 0.6, 0.59), rough=0.3, metal=1, aniso=0.5, grain=0.03, scale=130, spread=0.06),
        "steel": dict(color=(0.55, 0.56, 0.58), rough=0.24, metal=1, spread=0.08),
        "alu": dict(color=(0.62, 0.63, 0.65), rough=0.36, metal=1, grain=0.08, scale=240),
        "alu-dark": dict(color=(0.07, 0.073, 0.08), rough=0.38, metal=0.9, grain=0.08, scale=240),
        "mirror": dict(color=(0.78, 0.78, 0.8), rough=0.03, metal=1),
        "copper": dict(color=(0.72, 0.36, 0.2), rough=0.26, metal=1, spread=0.08),
        "ceramic": dict(color=(0.34, 0.25, 0.17), rough=0.5),
        "black": dict(color=(0.012, 0.012, 0.013), rough=0.42, grain=0.12, scale=120),
        "grey": dict(color=(0.1, 0.103, 0.11), rough=0.45, grain=0.12, scale=120),
        "white": dict(color=(0.75, 0.75, 0.74), rough=0.42, grain=0.08, scale=120),
        "ink": dict(color=(0.55, 0.56, 0.57), rough=0.6),
        "silk": dict(color=(0.6, 0.62, 0.62), rough=0.7),
        "etch": dict(color=(0.13, 0.13, 0.135), rough=0.62, metal=0.4),
        "glass": dict(color=(0.02, 0.022, 0.025), rough=0.06, coat=1),
    }.get(name, {}))


def put(o, m):
    o.data.materials.clear()
    o.data.materials.append(M(m) if isinstance(m, str) else m)
    return o


def box(x, y, z, w, d, h, m, r=0.02, seg=3):
    """A box by its corner on the table and its size, with rounded edges."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x + w / 2, y + d / 2, z + h / 2))
    o = bpy.context.object
    o.scale = (w, d, h)
    bpy.ops.object.transform_apply(scale=True)
    if r:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments = min(r, w / 2.1, d / 2.1, h / 2.1), seg
        for p in o.data.polygons:
            p.use_smooth = True
        o.modifiers.new("n", "WEIGHTED_NORMAL")
    return put(o, m)


def slab(x, y, z, w, d, h, m, corner=0.2, r=0.015):
    """A plate with round corners seen from above."""
    pts = []
    for cx, cy, a in ((x + w - corner, y + d - corner, 0), (x + corner, y + d - corner, 90), (x + corner, y + corner, 180), (x + w - corner, y + corner, 270)):
        pts += [(cx + corner * math.cos(math.radians(a + t)), cy + corner * math.sin(math.radians(a + t))) for t in range(0, 91, 10)]
    return poly(pts, z, h, m, r)


def poly(pts, z, h, m, r=0.0):
    me = bpy.data.meshes.new("poly")
    n = len(pts)
    me.from_pydata([(a, b, z) for a, b in pts] + [(a, b, z + h) for a, b in pts], [], [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
    me.validate()
    o = bpy.data.objects.new("poly", me)
    bpy.context.collection.objects.link(o)
    if r:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method = min(r, h / 2.1), 3, "ANGLE"
    return put(o, m)


def cyl(x, y, z, radius, h, m, r=0.02, axis="z", v=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=h, vertices=v, location=(x, y, z + (h / 2 if axis == "z" else 0)), rotation={"z": (0, 0, 0), "x": (0, math.pi / 2, 0), "y": (math.pi / 2, 0, 0)}[axis])
    o = bpy.context.object
    if r:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method = min(r, h / 2.1, radius / 2.1), 3, "ANGLE"
    for p in o.data.polygons:
        p.use_smooth = len(p.vertices) == 4
    return put(o, m)


def text(s, x, y, z, size, m="ink", align="LEFT", turn=0.0, font=FONT):
    c = bpy.data.curves.new("t", "FONT")
    c.body, c.size, c.align_x, c.align_y, c.extrude = s, size, align, "CENTER", 0.0008
    c.font = bpy.data.fonts.load(font, check_existing=True)
    o = bpy.data.objects.new("t", c)
    o.location, o.rotation_euler = (x, y, z), (0, 0, math.radians(turn))
    bpy.context.collection.objects.link(o)
    o.data.materials.append(M(m) if isinstance(m, str) else m)
    return o


def many(proto, places):
    """Copies that share one mesh."""
    out = []
    for p in places:
        o = proto.copy()
        o.location = tuple(a + b for a, b in zip(proto.location, p))
        bpy.context.collection.objects.link(o)
        out.append(o)
    return out


def light(x, y, z, size, power, to=(0, 0, 0), color=(1, 1, 1), size_y=None):
    from mathutils import Vector
    d = bpy.data.lights.new("a", "AREA")
    d.energy, d.size, d.color = power, size, color
    if size_y:
        d.shape, d.size_y = "RECTANGLE", size_y
    o = bpy.data.objects.new("a", d)
    o.location = (x, y, z)
    o.rotation_euler = (Vector(to) - Vector((x, y, z))).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)


def shoot(path, look, size, up=38, turn=-28, span=None, lens=85, samples=96, table=True, key=1.0, clear=True, fstop=None):
    """Lights, camera, picture. look: the middle of the subject; span: how many cm fit across the picture."""
    from mathutils import Vector
    s = bpy.context.scene
    span = span or 8
    dist = span * lens / 36
    e, a = math.radians(up), math.radians(turn - 90)
    cam = bpy.data.cameras.new("c")
    cam.lens, cam.clip_end = lens, 5000
    o = bpy.data.objects.new("c", cam)
    o.location = Vector(look) + dist * Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)))
    o.rotation_euler = (Vector(look) - o.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)
    if fstop:
        cam.dof.use_dof, cam.dof.focus_distance, cam.dof.aperture_fstop = True, dist, fstop
    s.camera = o
    k = span
    p = key * k * k * 11
    light(look[0] - k * 0.9, look[1] + k * 0.9, k * 1.5, k * 1.1, p * 1.5, look, (1, 0.97, 0.93))
    light(look[0] + k * 1.3, look[1] + k * 0.2, k * 0.9, k * 0.5, p * 0.7, look, (0.86, 0.93, 1), size_y=k * 1.4)
    light(look[0], look[1] - k * 1.3, k * 1.1, k * 1.2, p * 0.45, look)
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.55, 0.6, 0.68, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.35 * key
    s.world = w
    if table:
        bpy.ops.mesh.primitive_plane_add(size=span * 12, location=(look[0], look[1], 0))
        t = bpy.context.object
        if clear:
            t.is_shadow_catcher = True
        else:
            put(t, mat("table", color=(0.03, 0.032, 0.036), rough=0.5, grain=0.05, scale=8))
    s.render.engine = "CYCLES"
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces = samples, True, 7
    s.cycles.use_adaptive_sampling = True
    s.render.film_transparent = clear
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    s.render.resolution_x, s.render.resolution_y = size
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA" if clear else "RGB"
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)
