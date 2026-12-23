"""Heaps and priority queues for DSA — judged problems.

The problems live in heaps_parts/ (p0 holds the shared helpers, p1 … p3
follow the lesson pages), loaded in name order and sharing this module's
globals.

Heap problems that print a heap's array fix one tie rule, written in each
statement: sift-down moves to the right child only when it is strictly
smaller (larger for a max-heap) than the left, and a value moves only past a
strictly larger parent or child. Every language's solution follows it.
"""
import os
import random  # noqa: F401
from lib import *  # noqa: F401,F403

_PARTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'heaps_parts')
for _name in sorted(os.listdir(_PARTS)):
    if _name.endswith('.py'):
        _path = os.path.join(_PARTS, _name)
        with open(_path, encoding='utf-8') as _f:
            exec(compile(_f.read(), _path, 'exec'), globals())
