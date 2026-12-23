"""Union-find and minimum spanning trees — judged problems.

The problems live in mst_dsu_parts/p1.py … (in lesson order). They are
exec'd here in order, sharing this module's globals, so the graph helpers in
p0 are visible to every part.
"""
import os
import random  # noqa: F401
from lib import *  # noqa: F401,F403

_PARTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mst_dsu_parts')
for _name in sorted(os.listdir(_PARTS)):
    if _name.endswith('.py'):
        with open(os.path.join(_PARTS, _name), encoding='utf-8') as _f:
            exec(compile(_f.read(), os.path.join(_PARTS, _name), 'exec'), globals())
