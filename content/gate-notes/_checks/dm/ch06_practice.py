"""Chapter 6: every practice question, worked out again from its words, with the reasons given for the wrong answers."""
import itertools as it
import math

from _bank import Practice
from _examples06 import POSETS, SHAPES, completions
from _lib06 import DIAMOND, PENTAGON, Order, divides, divisors, from_pairs, is_partial, sets, subsets

p = Practice("06-posets-lattices")
every = [o for some in SHAPES.values() for o in some]
lattices = [o for o in every if o.lattice()] + [DIAMOND, PENTAGON]

# ── Lesson 1 ────────────────────────────────────────────────────────────────
N, S = range(-6, 7), subsets([1, 2, 3]).names
W = ["".join(w) for n in range(4) for w in it.product("01", repeat=n)]
p.is_("01-q01", {
    "A": is_partial(N, {(a, b) for a in N for b in N if b >= a and (b - a) % 3 == 0}),
    "B": is_partial(S, {(a, b) for a in S for b in S if len(a) <= len(b)}),
    "C": is_partial(W, {(u, w) for u in W for w in W if w.startswith(u)}),
    "D": is_partial(N, {(a, a) for a in N}),
})
with_pair = [o for o in POSETS[3] if o.lt(0, 1)]
assert len(POSETS[3]) == 19 and sum(o.total() for o in with_pair) == 3
p.is_("01-q02", len(with_pair))
o = divisors(60)
assert len(o.names) == 12 and len(o.strict()) == 42
p.is_("01-q03", len(o.covers()))
missing = [(o, x, y) for o in every for x, y in it.permutations(o.names, 2) if (x, y) not in o.covers() and (y, x) not in o.covers()]
between = lambda o, x, y: any(o.lt(x, z) and o.lt(z, y) for z in o.names)
p.is_("01-q04", {"A": any(not o.comparable(x, y) for o, x, y in missing), "B": any(o.le(x, y) and between(o, x, y) for o, x, y in missing),
                 "C": any(o.le(x, y) and not between(o, x, y) for o, x, y in missing), "D": any(o.le(y, x) for o, x, y in missing)})
box = [(x, y) for x in range(9) for y in range(9) if 1 <= x <= 4 and 2 <= y <= 6]
assert Order([(x, y) for x, y in box if x < 3 and y < 5], lambda a, b: a[0] <= b[0] and a[1] <= b[1]).height() == 2 + 3 - 1 and 4 + 5 - 1 == 8
p.is_("01-q05", len(box))
F = list(it.product(range(1, 4), repeat=3))
vote = {(f, g) for f in F for g in F if sum(a <= b for a, b in zip(f, g)) >= 2}
refl = all((f, f) in vote for f in F)
anti = not any(f != g and (g, f) in vote for f, g in vote)
trans = all((f, h) in vote for f, g in vote for h in F if (g, h) in vote)
assert ((1, 2, 3), (2, 3, 1)) in vote and ((2, 3, 1), (3, 1, 2)) in vote and ((1, 2, 3), (3, 1, 2)) not in vote
fails = (not refl, not anti, not trans)
p.is_("01-q06", {"A": fails == (True, False, False), "B": fails == (False, True, False), "C": fails == (False, False, True), "D": fails == (False, True, True)})

# ── Lesson 2 ────────────────────────────────────────────────────────────────
p.is_("02-q01", {"A": all(o.minimal() for o in every), "B": all(o.least() is not None for o in every),
                 "C": all(o.greatest() is not None for o in every if len(o.maximal()) == 1), "D": all(set(o.minimal()) & set(o.maximal()) for o in every)})
o = from_pairs("ac bc bd ce de")
fits = [s for s in o.up_sets() if "c" not in s and "d" in s]
fixed = {x: len({x in s for s in fits}) == 1 for x in "abe"}
p.is_("02-q02", {"A": not fixed["a"], "B": not fixed["b"], "C": not fixed["e"], "D": all(fixed.values())})
o = divisors(360)
assert len(o.names) == 24
up = {}
for x in reversed(o.names):
    up[x] = 1 + max((up[y] for y in o.names if o.lt(x, y)), default=0)
p.is_("02-q03", up[1])
eight = [q for q in (from_pairs("a<b<c d e f g h"), from_pairs("a<b<c<h a<d"), from_pairs("a<b<c a<d a<e a<f a<g a<h"), from_pairs("a<b<h a<c<h a<d<h a<e<h a<f<h a<g<h")) if q.height() == 3]
terms = {q.fewest(q.antichain) for q in eight}
assert len(eight) == 3 and terms == {3} and math.ceil(8 / 3) == 3
assert [len(eight[-1].minimal()), len(eight[-1].maximal())] == [1, 1]  # terms of 1, 6 and 1 courses
p.is_("02-q04", {"A": True, "B": False, "C": False, "D": False})
n = len(from_pairs("1<2<3 4<5").orders())
p.is_("02-q05", n)
o = from_pairs("pq pr qs rs pt")
assert len(from_pairs("pq pr qs rs").orders()) == 2 and len(from_pairs("pq pr qs rs t").orders()) == 10
p.is_("02-q06", len(o.orders()))

# ── Lesson 3 ────────────────────────────────────────────────────────────────
o = divides([1, 2, 3, 4, 9, 36, 72])
assert o.upper(2, 3) == [36, 72]
p.is_("03-q01", o.join(2, 3))
p.is_("03-q02", {l: divides(s).lattice() for l, s in {"A": [1, 2, 3, 6, 12], "B": [1, 2, 3, 4, 6], "C": [1, 2, 3, 12, 18, 36], "D": [2, 6, 12, 24]}.items()})
two = [o for o in lattices if len(o.names) > 1]
parts = lambda o: [s for k in range(1, len(o.names) + 1) for s in it.combinations(o.names, k)]
p.is_("03-q03", {"A": all(o.greatest() is not None for o in two), "B": all(o.apart() for o in two),
                 "C": all(o.join(*s) is not None for o in two for s in parts(o)), "D": all(o.sub(s).lattice() for o in two for s in parts(o))})
k, good = completions(sets("1 2 3 123"), subsets("123").names, 1)
assert good == [{frozenset()}]
p.is_("03-q04", k)
law = {"A": lambda o, x, y, z: o.join(x, o.meet(x, y)) == x, "B": lambda o, x, y, z: o.meet(x, o.join(y, z)) == o.join(o.meet(x, y), o.meet(x, z)),
       "C": lambda o, x, y, z: not o.le(x, y) or o.le(o.meet(x, z), o.meet(y, z)), "D": lambda o, x, y, z: o.le(o.join(x, o.meet(y, z)), o.meet(o.join(x, y), o.join(x, z)))}
p.is_("03-q05", {l: all(f(o, *t) for o in lattices for t in it.product(o.names, repeat=3)) for l, f in law.items()})
same = [(o, x, y) for o in two for x in o.names for y in o.names if o.join(x, y) == o.meet(x, y)]
p.is_("03-q06", {"A": all(x == y for o, x, y in same), "B": all(y in o.complements(x) for o, x, y in same),
                 "C": all(o.greatest() in (x, y) for o, x, y in same), "D": len(same) == sum(len(o.names) ** 2 for o in two)})

# ── Lesson 4 ────────────────────────────────────────────────────────────────
p.is_("04-q01", {"A": divisors(100).distributive(), "B": divides([1, 2, 3, 5, 30]).distributive(), "C": divides([1, 2, 4, 5, 20]).distributive(),
                 "D": Order(range(6), lambda a, b: a <= b).distributive()})
assert divides([1, 2, 4, 5, 20]).same_shape(PENTAGON) and divides([1, 2, 3, 5, 30]).same_shape(DIAMOND)
p.is_("04-q02", len(from_pairs("0<a<1 0<b<1 0<c<1 0<d<1").failing()))
D = [d for d in range(1, 721) if 720 % d == 0]
assert len(D) == 30
p.is_("04-q03", sum(math.gcd(d, 720 // d) == 1 for d in D))
p.is_("04-q04", {l: divisors(n).boolean() for l, n in {"A": 66, "B": 60, "C": 105, "D": 27}.items()})
fours = [n for n in range(2, 31) if len(divisors(n).names) == 4]
yes = [n for n in fours if divisors(n).boolean()]
assert set(fours) - set(yes) == {8, 27} and sum(divisors(n).boolean() for n in range(2, 31)) == 18
p.is_("04-q05", len(yes))
sizes = {2 ** k for k in range(10)}
p.is_("04-q06", {l: n in sizes for l, n in {"A": 12, "B": 24, "C": 48, "D": 64}.items()})
p.done()
