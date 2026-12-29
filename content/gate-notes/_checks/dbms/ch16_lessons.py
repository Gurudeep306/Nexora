"""Chapter 16: what the lessons and figures say, counted by running loops, sorts and joins (_lib_cost.py) and the college's rows."""
from _figs11 import FIGS
from _lib_cost import external_sort
from college import rows

FIGS.check()
one = lambda b: [[0]] * b  # noqa: E731  a file of b blocks with one record in each
passes = lambda b, m: external_sort(one(b), m)[0]  # noqa: E731  the runs after each pass
even_file = lambda t: [[0] * (t["n"] // t["b"])] * t["b"]  # noqa: E731


def join(a, b, on):
    return [{**x, **{k: v for k, v in y.items() if k not in x}} for x in a for y in b if x[on] == y[on] is not None]


# ── life-of-a-query ─────────────────────────────────────────────────────────
E, S, C = rows("enrolled"), rows("student"), rows("course")
asha = [e for e in E if e["roll"] == 1 and e["marks"] > 80]
assert len(join(E, C, "course_id")) == len(E) == 12 and len(asha) == 2 == len(join(asha, C, "course_id"))

print("chapter 16: figures and open examples agree with what was counted")
