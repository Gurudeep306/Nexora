"""Range queries (segment trees, Fenwick trees, sparse tables) for DSA — judged problems.

The problems live in segment_trees_parts/ (p0 holds the shared helpers, p1 … p4
follow the lesson pages), loaded in name order and sharing this module's
globals.

Positions in every statement are 1-based: 1 ≤ l ≤ r ≤ n.
"""
import os
import random  # noqa: F401
from lib import *  # noqa: F401,F403

_PARTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'segment_trees_parts')
for _name in sorted(os.listdir(_PARTS)):
    if _name.endswith('.py'):
        _path = os.path.join(_PARTS, _name)
        with open(_path, encoding='utf-8') as _f:
            exec(compile(_f.read(), _path, 'exec'), globals())
