"""Binary search trees for DSA — judged problems.

The problems live in bst_parts/ (p0 holds the shared helpers, p1 … p3 follow
the lesson pages). The node-table helpers of the binary-trees chapter
(binary_trees_parts/p0_common.py) are loaded first, then the parts here, in
name order, all sharing this module's globals.

Most problems give a BST by its insertion order:

    n
    k_1 k_2 … k_n          distinct keys, inserted in this order into an empty BST

Problems about arbitrary trees (validate, recover, …) use the binary-trees
node table instead.
"""
import os
import random  # noqa: F401
from lib import *  # noqa: F401,F403

_HERE = os.path.dirname(os.path.abspath(__file__))
_FILES = [os.path.join(_HERE, 'binary_trees_parts', 'p0_common.py')]
_PARTS = os.path.join(_HERE, 'bst_parts')
_FILES += [os.path.join(_PARTS, f) for f in sorted(os.listdir(_PARTS)) if f.endswith('.py')]
for _path in _FILES:
    with open(_path, encoding='utf-8') as _f:
        exec(compile(_f.read(), _path, 'exec'), globals())
