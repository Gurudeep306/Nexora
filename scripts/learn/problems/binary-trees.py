"""Binary trees for DSA — judged problems.

The problems live in binary_trees_parts/ (p0 holds the shared tree helpers,
p1 … p4 follow the lesson pages). They are exec'd here in name order, sharing
this module's globals, so helpers defined in p0 are visible to the others.

Every problem that takes a tree uses one input format, the node table:

    n
    v_1 l_1 r_1
    …
    v_n l_n r_n

Node i has value v_i and children l_i, r_i (node numbers, 0 = none); node 1
is the root.
"""
import os
import random  # noqa: F401
from lib import *  # noqa: F401,F403

_PARTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'binary_trees_parts')
for _name in sorted(os.listdir(_PARTS)):
    if _name.endswith('.py'):
        with open(os.path.join(_PARTS, _name), encoding='utf-8') as _f:
            exec(compile(_f.read(), os.path.join(_PARTS, _name), 'exec'), globals())
