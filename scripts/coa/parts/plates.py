"""Beside kit.py: shapes given by their centre and hung on a parent, and surfaces that carry a picture made with numpy
(a circuit board, the face of a chip). Used where one model stands inside another at a smaller scale, as in the zoom.
x to the right, y away from the reader, z up.
"""
import math
import bpy, bmesh
import numpy as np
from mathutils import Vector

FONT = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'
# How large one unit of the parent is: bumps are measured in the world, not in the parent.
unit = 1.0


def hung(scale, at=(0, 0, 0), parent=None):
    """A place to hang a model on: from here on one of its units is `scale` units of the parent."""
    global unit
    o = bpy.data.objects.new('hung', None)
    bpy.context.collection.objects.link(o)
    o.location, o.scale, o.parent = at, (scale,) * 3, parent
    unit = scale
    q = parent
    while q:
        unit *= q.scale[0]
        q = q.parent
    return o


def reset(samples=64, size=(1280, 800)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device, c.samples, c.use_denoising, c.denoiser = 'CPU', samples, True, 'OPENIMAGEDENOISE'
    c.use_adaptive_sampling, c.adaptive_threshold = True, 0.03
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = 6, 3, 4, 6
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect = 4
    s.render.use_persistent_data = True
    s.render.resolution_x, s.render.resolution_y = size
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    s.view_settings.exposure = 0.45
    return s


# ------------------------------------------------------------------ materials
def _nodes(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes['Principled BSDF']


def mat(name, color, rough=0.5, metal=0.0, coat=0.0, grain=0.0, scale=40.0, spread=0.0, brushed=None, spec=0.5):
    """A plain material that still has the small unevenness of a real surface.
    grain: height of the fine bump; spread: how much the roughness wanders; brushed: stretch of the bump along x."""
    m, t, b = _nodes(name)
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.08
    b.inputs['Specular IOR Level'].default_value = spec
    if grain or spread:
        co = t.nodes.new('ShaderNodeTexCoord')
        mp = t.nodes.new('ShaderNodeMapping')
        if brushed:
            mp.inputs['Scale'].default_value = (1 / brushed, 1, 1)
        t.links.new(co.outputs['Object'], mp.inputs['Vector'])
        n = t.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = 6
        t.links.new(mp.outputs['Vector'], n.inputs['Vector'])
        if grain:
            bp = t.nodes.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = 1
            bp.inputs['Distance'].default_value = grain * unit
            t.links.new(n.outputs['Fac'], bp.inputs['Height'])
            t.links.new(bp.outputs['Normal'], b.inputs['Normal'])
        if spread:
            r = t.nodes.new('ShaderNodeMapRange')
            r.inputs['To Min'].default_value = max(0.02, rough - spread)
            r.inputs['To Max'].default_value = min(1, rough + spread)
            t.links.new(n.outputs['Fac'], r.inputs['Value'])
            t.links.new(r.outputs['Result'], b.inputs['Roughness'])
    return m


def image(name, arr, data=False):
    """A numpy picture (h, w, 3 or 1), 0..1, row 0 at the back of the plate."""
    if arr.ndim == 2:
        arr = arr[..., None]
    h, w = arr.shape[:2]
    rgb = np.repeat(arr, 3, 2) if arr.shape[2] == 1 else arr
    px = np.ones((h, w, 4), np.float32)
    px[..., :3] = rgb[::-1]
    im = bpy.data.images.new(name, w, h, float_buffer=False)
    if data:
        im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(px.ravel())
    im.pack()
    return im


def maps(name, color, rough=None, metal=None, height=None, depth=0.01, coat=0.0, film=None):
    """A material from pictures, laid over the top face by its UVs. film: thickness in nm of a thin film (colours of a chip)."""
    m, t, b = _nodes(name)

    def tex(arr, tag, data):
        n = t.nodes.new('ShaderNodeTexImage')
        n.image = image(f'{name}-{tag}', arr, data)
        n.interpolation = 'Cubic' if tag == 'h' else 'Linear'
        return n
    t.links.new(tex(color, 'c', False).outputs['Color'], b.inputs['Base Color'])
    for arr, tag, socket in ((rough, 'r', 'Roughness'), (metal, 'm', 'Metallic')):
        if arr is None:
            continue
        if np.isscalar(arr):
            b.inputs[socket].default_value = arr
        else:
            t.links.new(tex(arr, tag, True).outputs['Color'], b.inputs[socket])
    if height is not None:
        bp = t.nodes.new('ShaderNodeBump')
        bp.inputs['Distance'].default_value = depth * unit
        t.links.new(tex(height, 'h', True).outputs['Color'], bp.inputs['Height'])
        t.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.05
    if film:
        b.inputs['Thin Film Thickness'].default_value = film
        b.inputs['Thin Film IOR'].default_value = 1.46
    return m


def glow(name, color, strength):
    m, t, b = _nodes(name)
    b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    b.inputs['Emission Color'].default_value = (*color, 1)
    b.inputs['Emission Strength'].default_value = strength
    return m


# -------------------------------------------------------------------- shapes
def box(name, x, y, z, w, d, h, material, bevel=0.03, seg=3, corner=0.0, parent=None, top=None):
    """A box that stands on z, centre at x, y. corner: radius of the four upright edges. top: another material for the upper face."""
    bm = bmesh.new()
    if corner:
        n, v = 8, []
        for cx, cy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            for i in range(n + 1):
                a = math.radians(a0 + 90 * i / n)
                v.append(bm.verts.new((cx * (w / 2 - corner) + corner * math.cos(a), cy * (d / 2 - corner) + corner * math.sin(a), 0)))
        f = bm.faces.new(v)
        up = bmesh.ops.extrude_face_region(bm, geom=[f])
        bmesh.ops.translate(bm, verts=[g for g in up['geom'] if isinstance(g, bmesh.types.BMVert)], vec=(0, 0, h))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    else:
        bmesh.ops.create_cube(bm, size=1)
        for q in bm.verts:
            q.co = Vector((q.co.x * w, q.co.y * d, (q.co.z + 0.5) * h))
    uv = bm.loops.layers.uv.new()
    for f in bm.faces:
        if top and f.normal.z > 0.9:
            f.material_index = 1
        for l in f.loops:
            l[uv].uv = (l.vert.co.x / w + 0.5, l.vert.co.y / d + 0.5)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return _place(name, me, (x, y, z), [material] + ([top] if top else []), bevel, seg, parent)


def _place(name, me, at, mats, bevel, seg, parent):
    o = bpy.data.objects.new(name, me)
    o.location = at
    for m in mats:
        me.materials.append(m)
    bpy.context.collection.objects.link(o)
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL')
        b.width, b.segments, b.limit_method, b.angle_limit = bevel, seg, 'ANGLE', math.radians(50)
        b.harden_normals = True
    for p in me.polygons:
        p.use_smooth = True
    if not bevel:
        me.set_sharp_from_angle(angle=math.radians(40))
    if parent:
        o.parent = parent
    return o


def turned(name, profile, at, material, steps=48, parent=None, axis='Z'):
    """A shape made on a lathe from (radius, height) points."""
    bm = bmesh.new()
    rings = [[bm.verts.new((r * math.cos(2 * math.pi * i / steps), r * math.sin(2 * math.pi * i / steps), z)) for i in range(steps)] for r, z in profile]
    for a, b in zip(rings, rings[1:]):
        for i in range(steps):
            bm.faces.new((a[i], a[(i + 1) % steps], b[(i + 1) % steps], b[i]))
    if profile[0] != profile[-1]:  # a closed outline makes a ring, which has no ends
        bm.faces.new(rings[-1])
        bm.faces.new(rings[0][::-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = _place(name, me, at, [material], 0, 0, parent)
    if axis == 'X':
        o.rotation_euler = (0, math.pi / 2, 0)
    if axis == 'Y':
        o.rotation_euler = (math.pi / 2, 0, 0)
    return o


def many(name, source, spots, parent=None):
    """Copies that share one mesh: solder balls, capacitors, keys. spots: (x, y, z[, turn])."""
    out = []
    for i, s in enumerate(spots):
        o = source.copy()
        o.name = f'{name}.{i}'
        o.location = s[:3]
        if len(s) > 3:
            o.rotation_euler = (0, 0, s[3])
        if parent:
            o.parent = parent
        bpy.context.collection.objects.link(o)
        out.append(o)
    bpy.data.objects.remove(source)
    return out


def write(text, at, size, material, parent=None, align='CENTER', turn=0):
    c = bpy.data.curves.new(text, 'FONT')
    c.body, c.size, c.align_x, c.align_y = text, size, align, 'CENTER'
    c.font = bpy.data.fonts.load(FONT, check_existing=True)
    o = bpy.data.objects.new(text, c)
    o.location, o.rotation_euler, o.parent = at, (0, 0, math.radians(turn)), parent
    c.materials.append(material)
    bpy.context.collection.objects.link(o)
    return o


def tube(name, points, radius, material, parent=None):
    c = bpy.data.curves.new(name, 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution = '3D', radius, 4
    s = c.splines.new('POLY')
    s.points.add(len(points) - 1)
    for p, q in zip(s.points, points):
        p.co = (*q, 1)
    o = bpy.data.objects.new(name, c)
    c.materials.append(material)
    bpy.context.collection.objects.link(o)
    if parent:
        o.parent = parent
    return o


# ------------------------------------------------------------ light and camera
def studio(scale=1.0, at=(0, 0, 0), floor=True, tone=0.035, front=0, power=1.0):
    """A dark table under soft boxes, as a product is photographed. Everything grows with `scale`."""
    rig = bpy.data.objects.new('rig', None)
    bpy.context.collection.objects.link(rig)
    rig.location, rig.scale = at, (scale,) * 3

    def soft(name, loc, size, watt, color=(1, 1, 1)):
        d = bpy.data.lights.new(name, 'AREA')
        d.shape, d.size, d.size_y, d.energy, d.color = 'RECTANGLE', size[0], size[1], watt * power * scale * scale * 1.5, color
        o = bpy.data.objects.new(name, d)
        o.location = loc
        o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        bpy.context.collection.objects.link(o)
        o.parent = rig
        return o
    soft('key', (-9, 6, 13), (9, 5), 2400, (1, 0.97, 0.93))
    soft('back', (6, 15, 8), (16, 3), 1500, (0.86, 0.93, 1))
    soft('fill', (13, -7, 9), (6, 9), 500, (0.92, 0.95, 1))
    if front:
        soft('front', (-3, -13, 13), (12, 6), front, (1, 0.98, 0.96))
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.05, 0.055, 0.065, 1)
    if floor:
        m = mat('table', (tone, tone * 1.02, tone * 1.08), 0.42, grain=0.0006, scale=60, spread=0.08)
        bpy.ops.mesh.primitive_plane_add(size=400)
        o = bpy.context.object
        o.data.materials.append(m)
        o.parent = rig
        o.location = (0, 0, -0.002)
    return rig


def camera(target, dist, turn=-24, tip=49, fov=32, blur=0.0):
    """turn: degrees round the upright axis, tip: degrees above the table."""
    d = bpy.data.cameras.new('cam')
    o = bpy.data.objects.new('cam', d)
    bpy.context.collection.objects.link(o)
    bpy.context.scene.camera = o
    d.sensor_fit, d.angle = 'VERTICAL', math.radians(fov)
    a, e = math.radians(turn - 90), math.radians(tip)
    o.location = Vector(target) + dist * Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)))
    o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()
    d.clip_start, d.clip_end = dist / 100, dist * 100
    if blur:
        d.dof.use_dof, d.dof.focus_distance, d.dof.aperture_fstop = True, dist, blur
    return o


def render(path):
    s = bpy.context.scene
    s.render.image_settings.file_format = 'PNG'
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)


# ------------------------------------------------------------------- stamps
def stamp(name, fn):
    """Build something once, out of the picture, to be set in many places with `press`."""
    c = bpy.data.collections.new(name)
    s = bpy.context.scene
    s.collection.children.link(c)
    layers = bpy.context.view_layer
    old = layers.active_layer_collection
    layers.active_layer_collection = layers.layer_collection.children[name]
    fn()
    layers.active_layer_collection = old
    s.collection.children.unlink(c)
    return c


def press(c, at, scale, parent=None, name=None):
    o = bpy.data.objects.new(name or c.name, None)
    o.instance_type, o.instance_collection = 'COLLECTION', c
    o.location, o.scale, o.parent = at, (scale,) * 3, parent
    bpy.context.collection.objects.link(o)
    return o
