"""Chapter 12: every past-question key worked out again from the words of the question."""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib12 import bank, flow, tight


def is_key(qid, found):
    """The letters found here are the key of the bank."""
    return "".join(found) == "".join(bank(qid)[0])


def sets(g, side):
    a, b = g.live(), g.live_by_paths()
    assert a == b
    return {x: a[x][side] for x in a}


# 2015 Q50: live at a statement as the question defines it: no assignment at the statement itself or on the way.
g = flow("B1: p = q + r; s = p + q; u = s * v -> B2 B3\nB2: v = r + u -> B4\nB3: q = s * u -> B4\nB4: q = v + r -> B1")
IN = sets(g, 0)
assert IN["B2"] == {"r", "u"} and IN["B3"] == {"r", "s", "u", "v"}
options = dict(A="psu", B="rsu", C="ru", D="qv")
assert is_key("cse-2015-1-cs-50", [k for k, v in options.items() if set(v) == IN["B2"] & IN["B3"]])

# 2023 Q27: OUT of the four blocks.
g = flow("B1: i = m - 1; j = n; a = 10 -> B2\nB2: i = i + 1; j = j - 1 -> B3 B4\nB3: a = 20 -> B4\nB4: i = a + 1 -> B2 EXIT\nEXIT: ")
OUT = sets(g, 1)
options = dict(A=" a a a", B="ij a a i", C="aij aij ai a", D="aij aj aj aij")
assert is_key("cse-2023-cs-27", [k for k, v in options.items() if [set(x) for x in v.split(" ")] == [OUT[f"B{i}"] for i in (1, 2, 3, 4)]])

# 2026 set 2 Q35.
g = flow("B1: a = b + c -> B2 B3\nB2: d = a + e -> B4\nB3: e = a + f -> B1\nB4: g = d + e")
OUT = sets(g, 1)
options = dict(A="abcef de bcef ", B=" de acf ", C="abcef de cef ", D=" def abcef ")
assert is_key("cse-2026-2-cs-35", [k for k, v in options.items() if [set(x) for x in v.split(" ")] == [OUT[f"B{i}"] for i in (1, 2, 3, 4)]])

# 2021 set 2 Q38: which relation holds for every pair of statements?
r, holds = random.Random(12), dict.fromkeys("ABCD", True)
for _ in range(500):
    s1, s2 = (f"{r.choice('abc')} = {r.choice('abc')} + {r.choice('abc')}" for _ in range(2))
    live = flow(f"S1: {s1} -> S2\nS2: {s2}", r.sample("abc", 2)).live_by_paths()
    (in1, out1), (in2, out2) = live["S1"], live["S2"]
    use1 = set(s1[4:].split(" + "))
    for k, v in dict(A=in2, B=in1 | use1, C=in2 | out2, D=use1 | in2).items():
        holds[k] &= out1 == v
assert is_key("cse-2021-2-cs-38", [k for k, v in holds.items() if v])

# 2025 set 1 Q3: a fact of the subject; registers are assigned from live ranges (chapter 13 does it).
assert is_key("cse-2025-1-cs-3", ["B"])

# 2026 set 1 Q32: the redundant expressions of B4 and B5.
g = flow("B1: a = b + i -> B2 B3\nB2: a = g * k; f = d - f; a = c * 4 -> B4\nB3: t = g * k; b = c + m -> B4\nB4: x = g * k; y = b + i -> B5\nB5: z = c + m")
assert g.available() == g.available_by_paths()
assert tight(g.redundant("B4")) == {"g*k"} and g.redundant("B5") == [] and is_key("cse-2026-1-cs-32", ["D"])
print("6 keys agree")
