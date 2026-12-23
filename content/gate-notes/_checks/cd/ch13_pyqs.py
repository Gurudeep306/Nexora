"""Chapter 13: every past-question key worked out again from the words of the question."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib12 import Flow, bank
from _lib13 import accesses, cheapest, colours, fewest, held, label, leaves, moves, registers

# 2011 Q36: load-store, nothing stored. 2017 Q52: numbers may sit in the instruction.
t = "(a - b) + (e - (c + d))"
assert label(t) == fewest(t) == 3 and dict(A=2, B=9, C=5, D=3)[bank("cse-2011-cs-36")[0]] == 3
t = "(a - 1) * (((b + c) / 3) + d)"
assert label(t) == fewest(t) == 2 == fewest(t, swap=True) == bank("cse-2017-1-cs-52")[0]

# 1991 Q1(xi): OP R, m. Six reads of operands is the least, and it takes two registers.
t = "(a + b) * c - d / e ^ f"
few = lambda k: round(cheapest(t, "right", k, cost=lambda x: accesses(x) + 1e-6))
assert few(2) == 6 == few(3) == len(leaves(("-", "a", "b"))) * 3 and few(1) > 6 and label(t, "right") == 2
assert round(cheapest(t, "right", 2, cost=lambda x: accesses(x) + 1e-6, save=True)) == 7
assert bank("cse-1991-a-1-xi") == ["2 registers; 6 memory accesses"]

# 2007 Q54: OP m, R and two registers, the answer in memory. Swapping the operands of + changes nothing.
t = "(a + b) - (e - (c + d))"
for swap in (False, True):
    assert round(cheapest(t, "left", 2, swap, cost=lambda x: moves(x) + 1e-6, save=True)) == 3
assert dict(A=2, B=3, C=5, D=6)[bank("cse-2007-cs-54")[0]] == 3

# 2004 Q10: one register, the first operand must be in it. The best code computes E2 first, whatever the sides are.
for l, r in (("a + b", "c + d"), ("a", "b + c"), ("a * b + c", "d - e")):
    best = cheapest(f"({l}) - ({r})", "right", 1)
    e1, e2 = cheapest(l, "right", 1) if len(l) > 1 else 1, cheapest(r, "right", 1)
    assert best == e2 + 1 + e1 + 1          # E2, STORE, E1, SUB from memory
    assert best < e1 + 1 + e2 + 1 + 1 + 1   # E1, STORE, E2, STORE, LOAD, SUB
assert bank("cse-2004-cs-10") == ["B"]

# 2010 Q37.
code = ["a = 1", "b = 10", "c = 20", "d = a + b", "e = c + d", "f = c + e", "b = c + e", "e = b + f", "d = 5 + e", "return d + f"]
assert registers(code) == 3 and [len(x) for x in held(code)] == [0, 1, 2, 3, 2, 2, 3, 2, 2, 2, 0]
assert dict(A=2, B=3, C=4, D=6)[bank("cse-2010-cs-37")[0]] == 3

# 2013 Q49: the graph of who is held together, on the real branches, needs 4 colours.
top = ["c = a + b", "d = c * a", "e = c + a", "x = c * c", "if x > a"]
p = Flow({"top": top, "then": ["y = a * a"], "else": ["d = d * d", "e = e * e"]}, "top-then top-else")
live = p.live()
assert live == p.live_by_paths() and live["top"][1] == {"a", "d", "e"}
moments = held(top, live["top"][1]) + held(["y = a * a"]) + held(["d = d * d", "e = e * e"])
pairs = {frozenset((x, y)) for m in moments for x in m for y in m if x != y}
assert max(map(len, moments)) == 4 == colours(pairs) and dict(A=3, B=4, C=5, D=6)[bank("cse-2013-cs-49")[0]] == 4

# 2013 Q48: two registers, lines may move. d and e go into the else side. At the test x, a and c are still needed:
# three values, so one is in memory; and one STORE is enough, by the code below, which is run on numbers.
q = Flow({"top": ["c = a + b", "x = c * c", "if x > a"], "then": ["y = a * a"], "else": ["d = c * a", "d = d * d", "e = c + a", "e = e * e"]}, "top-then top-else")
assert held(["c = a + b", "x = c * c", "if x > a"], q.live()["top"][1])[2] == {"a", "c", "x"}
# x can only be written after c, and its test reads x and a, while the else side reads c and a: no order avoids that moment.
for a, b in ((1, 2), (5, -7), (-3, 1), (4, 4), (0, 0), (-2, 1)):
    R1, R2, stores = a, b, 0
    R2 = R1 + R2
    m, stores = R2, stores + 1
    R2 = R2 * R2
    if R2 > R1:
        assert R1 * R1 == a * a
    else:
        R2 = m
        R2 = R2 * R1
        d = R2 * R2
        R2 = m
        R1 = R2 + R1
        e = R1 * R1
        assert (d, e) == (((a + b) * a) ** 2, (a + b + a) ** 2)
    assert stores == 1
assert dict(A=0, B=1, C=2, D=3)[bank("cse-2013-cs-48")[0]] == 1
print("8 keys agree")
