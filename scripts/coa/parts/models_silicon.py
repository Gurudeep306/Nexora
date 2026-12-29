"""Inside the chip: one transistor, four of them as a NAND gate, nine gates as one place of an adder, 64 places.
Each is made of the one before, so the zoom shows the same thing all the way down. Places and wires come from
stops.ts (written to /tmp/coa-stops.json by zoom.mjs)."""
import json
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from plates import *

_m = {}


def m(name):
    """One material for each kind of matter, shared by all copies."""
    if name not in _m:
        _m[name] = {
            'glass': lambda: mat('oxide', (0.020, 0.026, 0.036), 0.16, coat=0.5, grain=0.006, scale=2.2),
            'silicon': lambda: mat('silicon', (0.20, 0.25, 0.34), 0.24, 0.55, grain=0.004, scale=5),
            'grown': lambda: mat('grown', (0.24, 0.31, 0.42), 0.2, 0.6, grain=0.012, scale=3),
            'metal': lambda: mat('metal', (0.30, 0.29, 0.28), 0.27, 1, grain=0.008, scale=4, spread=0.06),
            'skin': lambda: mat('skin', (0.72, 0.50, 0.17), 0.3, 0.75),
            'spacer': lambda: mat('spacer', (0.05, 0.07, 0.095), 0.35, coat=0.3),
            'copper': lambda: mat('copper', (0.74, 0.36, 0.19), 0.24, 1, grain=0.006, scale=5, spread=0.08),
            'plug': lambda: mat('plug', (0.46, 0.46, 0.48), 0.3, 1, grain=0.006, scale=5),
        }[name]()
    return _m[name]


def reset_matter():
    _m.clear()


def prism(name, pts, y0, y1, at, material, parent=None, bevel=0.03):
    """A shape drawn in x and z, pulled along y."""
    bm = bmesh.new()
    a = [bm.verts.new((x, y0, z)) for x, z in pts]
    b = [bm.verts.new((x, y1, z)) for x, z in pts]
    n = len(pts)
    bm.faces.new(a)
    bm.faces.new(b[::-1])
    for i in range(n):
        bm.faces.new((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return _place_(name, me, at, material, bevel, parent)


def _place_(name, me, at, material, bevel, parent):
    import plates
    return plates._place(name, me, at, [material], bevel, 3, parent)


def transistor(parent=None, floor=True, copper=None):
    """13 by 9 units. Two fins, and a gate that holds them from three sides."""
    if floor:
        box('floor', 0, 0, 0, 13, 9, 0.3, m('glass'), 0.02, parent=parent)
    for i, y in enumerate((1.3, -1.3)):
        n = f'fin{i + 1}'
        # A fin is a little wider at its foot.
        me = [(-0.46, 0), (0.46, 0), (0.36, 0.5), (0.33, 1.85), (0.2, 2.0), (-0.2, 2.0), (-0.33, 1.85), (-0.36, 0.5)]
        o = prism(n, me, -5.5, 5.5, (0, y, 0.3), copper('fin') if copper else m('silicon'), parent, 0.03)
        o.rotation_euler = (0, 0, math.pi / 2)
        # The insulator between fin and gate, seen as a thin gold line at the gate's edge.
        sk = [(x * 1.22 + (0.05 if x > 0 else -0.05), z + (0.12 if z > 1.7 else 0)) for x, z in me]
        o = prism('gate', sk, -1.02, 1.02, (0, y, 0.3), m('skin'), parent, 0.02)
        o.rotation_euler = (0, 0, math.pi / 2)
    box('gate', 0, 0, 0.3, 1.8, 7, 3, copper('gate') if copper else m('metal'), 0.09, 4, parent=parent)
    for s in (-1, 1):
        box('gate', s * 1.09, 0, 0.3, 0.34, 7, 2.75, m('spacer'), 0.06, 3, parent=parent)
        # Source and drain: crystals grown on the fins until they touch.
        n = 'source' if s < 0 else 'drain'
        for y in (1.3, -1.3):
            d = [(0, 0.55), (1.28, 1.5), (1.2, 1.75), (0.35, 2.4), (-0.35, 2.4), (-1.2, 1.75), (-1.28, 1.5)]
            o = prism(n, d, -1.25, 1.25, (s * 3.5, y, 0.3), m('grown'), parent, 0.05)
            o.rotation_euler = (0, 0, math.pi / 2)
        box(n, s * 3.6, 0, 2.55, 0.95, 4.4, 0.9, m('plug'), 0.06, 3, parent=parent)


def wire(name, points, parent, width, height, z, material, via=None):
    """Copper that turns only in right angles, with a post down at each end."""
    for j, ((x1, y1), (x2, y2)) in enumerate(zip(points, points[1:])):
        box(name, (x1 + x2) / 2, (y1 + y2) / 2, z, abs(x2 - x1) + width, abs(y2 - y1) + width, height, material, min(width, height) * 0.16, 2, parent=parent)
    if via:
        for x, y in (points[0], points[-1]):
            box(name, x, y, via, width * 0.8, width * 0.8, z - via + 0.01, m('plug'), width * 0.1, 2, parent=parent)


def signal(material_of, sig):
    return material_of(sig) if material_of else m('copper')


def gate(stop, one, parent=None, floor=True, copper=None, skip=None):
    """9 by 9 units: four transistors between a supply rail and a ground rail."""
    if floor:
        box('floor', 0, 0, 0, 9, 9, 0.2, m('glass'), 0.02, parent=parent)
    for p in stop['parts']:
        x, y, w, d = p['x'], -p['z'], p['w'], p['d']
        if p['id'] == skip:
            continue
        if p['id'] in ('pa', 'pb', 'na', 'nb'):
            press(one, (x, y, 0.2), 2.6 / 13, parent, p['id'])
        elif p['id'] in ('vdd', 'out', 'gnd'):
            box(p['id'], x, y, 0.75, w, d, 0.34, signal(copper, p['id']), 0.05, 3, parent=parent)
            for i in range(-1, 2, 2):
                box(p['id'], x + i * 2.2, y, 0.2, 0.3, 0.3, 0.56, m('plug'), 0.03, parent=parent)
        elif p['id'] in ('a', 'b'):
            box(p['id'], x, y, 0.2, w, d, 1.1, signal(copper, p['id']), 0.05, 3, parent=parent)
    for i, w in enumerate(stop['wires']):
        pts = [(x, -z) for x, z in w['points']]
        wire('w-' + w['id'], pts, parent, 0.2, 0.16, 0.95 if w['sig'] in 'ab' else 0.82, signal(copper, w['sig'] if w['sig'] in ('a', 'b', 'vdd', 'gnd') else 'mid' if w['id'] == 'nb-na' else 'out'))


def bit(stop, one, parent=None, floor=True, copper=None, skip=None):
    """9.6 by 9.6 units: nine gates and the copper between them."""
    if floor:
        box('floor', 0, 0, 0, 9.6, 9.6, 0.2, m('glass'), 0.02, parent=parent)
    for p in stop['parts']:
        x, y = p['x'], -p['z']
        if p['id'].startswith('g') and p['id'] != 'gnd':
            if p['id'] != skip:
                press(one, (x, y, 0.2), 1.5 / 9, parent, p['id'])
            box(p['id'], x + 0.52, y, 0.36, 0.14, 0.14, 0.3, signal(copper, p['id']), 0.02, parent=parent)
        elif p['role'] == 'input':
            box(p['id'], x, y, 0.2, 0.42, 0.42, 0.75, signal(copper, p['id']), 0.05, 3, parent=parent)
    for i, w in enumerate(stop['wires']):
        pts = [(x, -z) for x, z in w['points']]
        wire('w-' + w['id'], pts, parent, 0.1, 0.09, 0.62 + (i % 3) * 0.13, signal(copper, w['sig']), via=0.3)


def adder(cells, one, parent=None, floor=True, skip=None):
    """9.2 by 9.2 units: 64 places, each handing its carry on like a snake; supply rails over the rows."""
    if floor:
        box('floor', 0, 0, 0, 9.2, 9.2, 0.2, m('glass'), 0.02, parent=parent)
    for i, (x, z) in enumerate(cells):
        if f'bit{i}' != skip:
            press(one, (x, -z, 0.2), 0.1, parent, f'bit{i}')
        if i < 63:
            u, v = cells[i + 1]
            wire('carry', [(x, -z - 0.5), (u, -v - 0.5)] if v == z else [(x + (0.5 if x > 0 else -0.5), -z - 0.5), (x + (0.5 if x > 0 else -0.5), -v + 0.5)], parent, 0.03, 0.02, 0.2, m('copper'))
    for r in range(9):
        y = (r - 4) * 1.1
        if abs(y) < 4.6:
            box('rail', 0, y, 0.2, 9.0, 0.06, 0.028, m('copper'), 0.006, 2, parent=parent)
