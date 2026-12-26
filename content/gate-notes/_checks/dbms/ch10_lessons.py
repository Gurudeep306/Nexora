"""Chapter 10: what the lessons and figures say, worked out again (_lib_btree.py, _lib_hash.py, _lib_storage.py)."""
import math

from _figs10 import BLOCK, ENTRY, FIGS, KEYS12, MIXED, RECORD, ROWS, STUDENTS
from _lib_storage import lay

FIGS.check()


def cut(rows, per):
    return [rows[i:i + per] for i in range(0, len(rows), per)]


# ── index-kinds ─────────────────────────────────────────────────────────────
assert lay(STUDENTS, RECORD, BLOCK) == 1000 and BLOCK // RECORD == 20
assert sum(r[1] == "Ravi" for r in ROWS) == 2
assert sorted(MIXED) == KEYS12 and 400 / 20 == 20 and STUDENTS / 20 == 1000
rice = {1: ("Rice", 60), 2: ("Oil", 140), 3: ("Salt", 20), 4: ("Dal", 90)}
names, prices = zip(*[rice[i] for i in (4, 2, 1, 3)])
assert list(names) == sorted(names) and prices[:3] == (90, 140, 60)
