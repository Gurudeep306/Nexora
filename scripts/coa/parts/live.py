"""The hardware as real-time 3D models, one GLB for each stop of the zoom, drawn in the browser by motion/three.

    node --experimental-strip-types scripts/coa/stops.mjs /tmp/coa-stops.json
    python scripts/coa/parts/live.py /tmp/coa-live                 # or: ... board chip
    sh scripts/coa/live-pack.sh /tmp/coa-live                        # packs them into public/coa/live

Every mesh is called `part|material` (the part as in stops.ts; `deck~part|material` hangs on the keyboard deck), so
the player can light, lift and tap a part. A material carries grain, scale and spread: the player adds them as fine
bumps, since the noise of the path tracer does not travel in a file. What stands inside a stop is not in its file:
the player nests the next one, and sets the gates and transistors from their places in stops.ts.
"""
import json
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
import plates
from PIL import Image

SKIN = int(os.environ.get('SKIN', 2048))
_plain = plates.mat


def mat(name, color, rough=0.5, metal=0.0, coat=0.0, grain=0.0, scale=40.0, spread=0.0, brushed=None, spec=0.5):
    m = bpy.data.materials.get(name) or _plain(name, color, rough, metal, coat, 0, scale, 0, None, spec)
    m['grain'], m['scale'], m['spread'] = grain, scale, spread
    return m


def small(a, px):
    a = np.asarray(a, np.float32)
    im = Image.fromarray((a.clip(0, 1) * 255).astype(np.uint8))
    w, h = im.size
    return np.asarray(im.resize((px, round(px * h / w)), Image.LANCZOS), np.float32) / 255 if w > px else a


def maps(name, color, rough=None, metal=None, height=None, depth=0.01, coat=0.0, film=None):
    """The picture surfaces in the shape glTF wants: roughness and metal in one picture, bumps as a normal map."""
    m, t, b = plates._nodes(name)
    # The bare chip in its package is seen from afar; close up, the player shows the file of the chip itself.
    BIG = SKIN // 2 if name == 'die' else SKIN
    c = small(color, BIG)
    n = t.nodes.new('ShaderNodeTexImage')
    n.image = plates.image(f'{name}-c', c)
    t.links.new(n.outputs['Color'], b.inputs['Base Color'])
    one = lambda v: v is not None and not np.isscalar(v)
    if one(rough) or one(metal):
        shape = small(rough if one(rough) else metal, BIG // 2).shape
        rm = np.zeros((*shape, 3), np.float32)
        rm[..., 1] = small(rough, BIG // 2) if one(rough) else rough
        rm[..., 2] = small(metal, BIG // 2) if one(metal) else (metal or 0)
        q = t.nodes.new('ShaderNodeTexImage')
        q.image = plates.image(f'{name}-rm', rm, True)
        s = t.nodes.new('ShaderNodeSeparateColor')
        t.links.new(q.outputs['Color'], s.inputs['Color'])
        t.links.new(s.outputs['Green'], b.inputs['Roughness'])
        t.links.new(s.outputs['Blue'], b.inputs['Metallic'])
    else:
        b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value = rough or 0.5, metal or 0
    if height is not None:
        h = small(height, BIG // 2)
        gy, gx = np.gradient(h)
        k = 1.6
        v = np.stack([-gx * k, gy * k, np.ones_like(h)], 2)
        v /= np.linalg.norm(v, axis=2, keepdims=True)
        q = t.nodes.new('ShaderNodeTexImage')
        q.image = plates.image(f'{name}-n', v * 0.5 + 0.5, True)
        u = t.nodes.new('ShaderNodeNormalMap')
        t.links.new(q.outputs['Color'], u.inputs['Color'])
        t.links.new(u.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.06
    m['skin'] = 1
    return m


plates.mat, plates.maps = mat, maps
import models_board, models_laptop, models_package, models_silicon  # noqa: E402  (they take mat and maps from plates)

DATA = json.load(open(os.environ.get('STOPS', '/tmp/coa-stops.json')))
STOPS = {s['id']: s for s in DATA['stops']}


def gather(root, path, ids, deck=None, tag=None):
    """Joins what belongs together, in the units of the stop, and writes the file. tag: gives an object its part, or None to leave it out."""
    bpy.context.view_layer.update()
    base = root.matrix_world.inverted()
    dg = bpy.context.evaluated_depsgraph_get()
    groups = {}

    def under(o, p):
        while o:
            if o == p:
                return True
            o = o.parent
        return False
    for o in list(bpy.data.objects):
        if o.type not in ('MESH', 'CURVE', 'FONT') or o.hide_render or not under(o, root):
            continue
        if o.type != 'MESH':
            o.data.resolution_u = 2
            dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        if not me.polygons:
            continue
        me.transform(base @ o.matrix_world)
        name = o.name.split('.')[0]
        part = tag(o) if tag else name if name in ids else ''
        if part is None:
            continue
        for wide in ids:
            if not part and o.name.startswith(wide):
                part = wide
        if deck and under(o, deck):
            part = 'deck~' + (part or 'keyboard')
        # One mesh for each surface.
        for k, material in enumerate(me.materials):
            if not any(p.material_index == k for p in me.polygons):
                continue
            q = me.copy()
            import bmesh
            bm = bmesh.new()
            bm.from_mesh(q)
            if len(me.materials) > 1:
                bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index != k], context='FACES')
            for f in bm.faces:
                f.material_index = 0
            if not material.get('skin') and not any(n.type == 'TEX_IMAGE' for n in material.node_tree.nodes):
                for l in list(bm.loops.layers.uv):
                    bm.loops.layers.uv.remove(l)
            bm.to_mesh(q)
            bm.free()
            q.materials.clear()
            q.materials.append(material)
            groups.setdefault((part or 'rest', material.name.split('.')[0]), []).append(q)
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    tris = 0
    for (part, material), meshes in groups.items():
        objs = []
        for q in meshes:
            o = bpy.data.objects.new('x', q)
            bpy.context.collection.objects.link(o)
            objs.append(o)
        with bpy.context.temp_override(active_object=objs[0], selected_editable_objects=objs, selected_objects=objs):
            if len(objs) > 1:
                bpy.ops.object.join()
        objs[0].name = objs[0].data.name = f'{part}|{material}'
        tris += sum(len(p.vertices) - 2 for p in objs[0].data.polygons)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_extras=True, export_apply=False, export_animations=False, export_image_format='WEBP', export_image_quality=82, export_yup=True)
    print(os.path.basename(path), len(groups), 'meshes', tris, 'triangles', round(os.path.getsize(path) / 1024), 'KB', flush=True)


def soft(name, color, rough, metal):
    """The surface of one signal: copper that the player lets glow."""
    return mat('sig-' + name, color, rough, metal, grain=0.006, scale=5)


def main(out, only):
    os.makedirs(out, exist_ok=True)
    copper = lambda s: soft(s, (0.74, 0.36, 0.19), 0.24, 1)
    jobs = {
        'laptop': lambda r: models_laptop.laptop(r, 0.0, False),
        'board': lambda r: models_board.board(r, True),
        'package': lambda r: models_package.package(r),
        'chip': lambda r: models_package.chip(r),
        'core': lambda r: models_package.core(r, STOPS['core']),
        'adder': lambda r: models_silicon.adder(DATA['cells'], None, r),
        'bit': lambda r: models_silicon.bit(STOPS['bit'], None, r, True, copper),
        'gate': lambda r: models_silicon.gate(STOPS['gate'], None, r, True, copper),
        'transistor': lambda r: models_silicon.transistor(r, True, lambda s: soft(s, *(((0.30, 0.29, 0.28), 0.27, 1) if s == 'gate' else ((0.20, 0.25, 0.34), 0.24, 0.55)))),
    }
    models_silicon.press = lambda *a, **k: None
    for name, build in jobs.items():
        if only and name not in only:
            continue
        plates.reset()
        models_silicon.reset_matter()
        root = plates.hung(1)
        deck = build(root)
        ids = sorted((p['id'] for p in STOPS[name]['parts']), key=lambda s: -len(s))
        gather(root, os.path.join(out, name + '.glb'), ids, deck if name == 'laptop' else None)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
