"""Chapter 6: the figure files, the worked examples that stand open, and the rules of the four lessons."""
import itertools as it
import math

import _figs06
from _examples06 import CROSSED, SHAPES
from _lib06 import DIAMOND, PENTAGON, Order, divides, divisors, from_pairs, is_partial, subsets
import glob
import os
import re

lessons = "".join(open(f, encoding="utf-8").read() for f in sorted(glob.glob(os.path.join(_figs06.ROOT, "content/gate-notes/dm/06-posets-lattices/*.md"))))
for name, text in _figs06.files().items():
    with open(os.path.join(_figs06.DIR, name), encoding="utf-8") as f:
        assert f.read() == text, f"{name} was changed by hand: run _figs06.py --write"
used = re.findall(r'spec="(dm-06-[a-z0-9-]+)"', lessons)
assert sorted(used) == sorted(n[:-5] for n in _figs06.files()), "a figure is unused, missing or used twice"
every = [o for some in SHAPES.values() for o in some]

# ── Lesson 1 ────────────────────────────────────────────────────────────────
o = divisors(12)
assert o.le(2, 12) and (2, 12) not in o.covers() and not o.comparable(4, 6)
N = range(1, 65)
power = {(a, b) for a in N for b in N if any(a ** k == b for k in range(1, 7))}
assert is_partial(N, power) and (2, 3) not in power and (3, 2) not in power
o = divides([2, 4, 5, 10, 12, 20, 25])
above = {x: [b for a, b in o.covers() if a == x] for x in o.names}
assert above == {2: [4, 10], 4: [12, 20], 5: [10, 25], 10: [20], 12: [], 20: [], 25: []} and len(o.covers()) == 7
assert sum(all(x <= y for x, y in zip(f"{a:03}", "352")) for a in range(1000)) == 72 == 4 * 6 * 3
# The Hasse diagram loses nothing: the rising paths give the order back.
for o in every:
    up = set(o.covers())
    for k in o.names:
        up |= {(a, b) for a in o.names for b in o.names if (a, k) in up and (k, b) in up}
    assert up == set(o.strict())

# ── Lesson 2 ────────────────────────────────────────────────────────────────
ends = lambda o: (o.minimal(), o.maximal(), o.least(), o.greatest())
assert ends(divides([2, 3, 4, 6, 12, 18])) == ([2, 3], [12, 18], None, None)
assert ends(divides([2, 3, 6])) == ([2, 3], [6], None, 6) and ends(divides([1, 2, 3, 6])) == ([1], [6], 1, 6)
o = divides(range(1, 9))
assert o.height() == o.width() == 4 == o.fewest(o.chain) and o.antichain([5, 6, 7, 8]) and all(o.chain(c) for c in ([1, 2, 4, 8], [3, 6]))
assert sorted("".join(w) for w in from_pairs("ab ac cd").orders()) == ["abcd", "acbd", "acdb"]
for o in every:  # the rule for counting total orders
    if len(o.names) > 1:
        assert len(o.orders()) == sum(len(o.sub([y for y in o.names if y != x]).orders()) for x in o.minimal())
assert all(subsets(range(n)).height() == n + 1 and subsets(range(n)).width() == math.comb(n, n // 2) for n in range(1, 5))

# ── Lesson 3 ────────────────────────────────────────────────────────────────
o = divides([1, 2, 3, 12, 18, 36])
assert o.upper(2, 3) == [12, 18, 36] and o.join(2, 3) is None and o.meet(2, 3) == 1
assert divisors(12).lattice() and not divides([2, 3]).lattice() and divides([2, 3]).upper(2, 3) == []
assert not CROSSED.lattice() and CROSSED.join("a", "b") is None and CROSSED.meet("c", "d") is None and CROSSED.least() == "0" and CROSSED.greatest() == "1"
o = subsets("abc")
three = o.sub([frozenset(s) for s in ("a", "b", "abc")])
four = o.sub([*three.names, frozenset()])
assert not three.lattice() and four.lattice() and four.join(frozenset("a"), frozenset("b")) == set("abc") and four.meet(frozenset("a"), frozenset("b")) == set()
lattices = [o for o in every if o.lattice()] + [PENTAGON, DIAMOND, divisors(12), o]
for o in lattices:
    assert o.least() is not None and o.greatest() is not None
    if len(o.names) < 7:  # every subset has a join: complete
        assert all(o.join(*s) is not None and o.meet(*s) is not None for k in range(1, len(o.names) + 1) for s in it.combinations(o.names, k))
    for x, y, z in it.product(o.names, repeat=3):
        assert o.join(o.meet(x, y), o.meet(x, o.join(x, z))) == x
        assert o.le(x, y) == (o.join(x, y) == y) == (o.meet(x, y) == x)

# ── Lesson 4 ────────────────────────────────────────────────────────────────
o = from_pairs("0<a<b<d<1 0<c<d")
same = [(o.meet("c", x), o.join("c", x)) for x in "ab"]
assert same == [("0", "d")] * 2 and o.sub("0abcd").same_shape(PENTAGON) and o.sublattice("0abcd") and not o.distributive()
assert o.meet("b", o.join("a", "c")) == "b" and o.join(o.meet("b", "a"), o.meet("b", "c")) == "a"
o = from_pairs("0<a<b<1 0<c<1 0<d<1")
assert o.complements("a") == ["c", "d"] and o.complements("c") == ["a", "b", "d"] and o.complemented() and not o.distributive()
assert divisors(42).boolean() and len(divisors(42).names) == 8 and not divisors(18).boolean() and not divisors(18).complements(3)
for o in lattices:  # both forms of the law stand or fall together
    dual = all(o.join(x, o.meet(y, z)) == o.meet(o.join(x, y), o.join(x, z)) for x, y, z in it.product(o.names, repeat=3))
    assert dual == o.distributive()
    if o.boolean():
        atoms = [b for a, b in o.covers() if a == o.least()]
        assert len(o.names) == 2 ** len(atoms)
print(f"{len(used)} figures and the open examples and rules of 4 lessons worked out")
