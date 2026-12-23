"""Chapter 6: the key of every embedded past question, derived again. Drawings are written as pairs, lower one first."""
import itertools as it
import math

from _bank import key, options, pick
from _lib06 import DIAMOND, Order, divides, divisors, from_pairs, is_partial, refines, sets, subsets
from _examples06 import SHAPES, completions, fewest_pairs

# cse-2006-cs-4: x < u and y > v, on a small square of integers.
P = list(it.product(range(3), repeat=2))
R = {(p, q) for p in P for q in P if p[0] < q[0] and p[1] > q[1]}
partial, reflexive = is_partial(P, R), all((p, p) in R for p in P)
total = partial and all((p, q) in R or (q, p) in R for p in P for q in P)
equivalence = reflexive and all((q, p) in R for p, q in R)
pick("cse-2006-cs-4", {"A": not partial and not equivalence, "B": partial and not total, "C": total, "D": equivalence})

# cse-1997-b-58-b is a proof: ch06_tricks.py runs it over every reflexive and transitive relation on three elements.
key("cse-1997-b-58-b", "Proof")

# cse-1993-ii-a-8-5: the verdict and both reasons of each option.
N = range(4)
less = {(a, b) for a in N for b in N if a < b}
refl = all((a, a) in less for a in N)
asym = all((b, a) not in less for a, b in less)
anti = all(a == b or (b, a) not in less for a, b in less)
po = is_partial(N, less)
got = {"A": po and asym and refl, "B": po and anti and refl, "C": not po and not asym and not refl, "D": not po and not anti and refl}
pick("cse-1993-ii-a-8-5", {**got, "E": not any(got.values())})

# cse-1996-a-2
edges = len(divides([2, 3, 6, 12, 24]).covers())
pick("cse-1996-a-2", {l: t == str(edges) for l, t in options("cse-1996-a-2").items()})

# cse-2007-cs-26 and cse-1998-b-63-c: the same four partitions under other names.
part = lambda text: tuple(tuple(b) for b in text.split("|"))
four = {1: part("abcd"), 2: part("ab|cd"), 3: part("abc|d"), 4: part("a|b|c|d")}
o = Order(four, lambda i, j: refines(four[i], four[j]))
drawn = {"A": {(4, 3), (3, 2), (2, 1)}, "B": {(3, 2), (2, 1), (4, 3), (4, 1)}, "C": {(4, 2), (4, 3), (2, 1), (3, 1)}, "D": {(4, 1), (4, 2), (4, 3)}}
pick("cse-2007-cs-26", {l: set(o.covers()) == e for l, e in drawn.items()})
four = {1: part("abc|d"), 2: part("a|b|c|d"), 3: part("abcd"), 4: part("ab|cd")}
o = Order(four, lambda i, j: refines(four[i], four[j]))
assert set(o.covers()) == {(2, 1), (2, 4), (1, 3), (4, 3)} and o.least() == 2 and o.greatest() == 3 and not o.comparable(1, 4)
key("cse-1998-b-63-c", "Π2 at the bottom, Π1 and Π4 incomparable above it, Π3 at the top")


# it-2007-cs-23: the recursion as it is written.
def inside(a, b):
    return (a, b) == (0, 0) or (a % 10 <= b % 10 and inside(a // 10, b // 10))


held = {n for n, (a, b) in {"i": (101, 22), "ii": (22, 101), "iii": (145, 265), "iv": (0, 153)}.items() if inside(a, b)}
pick("it-2007-cs-23", {l: set(t.replace("(", "").replace(")", "").split(" and ")) == held for l, t in options("it-2007-cs-23").items()})

# cse-2014-2-cs-50: S = {1, …, n} for small n.
for n in range(1, 5):
    S = subsets(range(1, n + 1)).names
    o = Order(S, lambda U, V: U == V or min(U ^ V) in U)
    assert o.least() == set(range(1, n + 1)) and o.greatest() == frozenset()
    s1, s2 = o.greatest() is not None, o.least() is not None
pick("cse-2014-2-cs-50", {"A": s1 and s2, "B": s1 and not s2, "C": s2 and not s1, "D": not s1 and not s2})

# cse-2003-cs-31: every order on up to 5 elements with minimal elements a, b and a maximum c, every predicate.
can = dict.fromkeys("ABCD", False)
for n in (3, 4, 5):
    names = list("abcxy"[:n])
    mids = names[3:]
    free = [(p, q) for p in ["a", "b", *mids] for q in mids if p != q]
    for k in range(len(free) + 1):
        for some in it.combinations(free, k):
            pairs = {(x, x) for x in names} | {(x, "c") for x in names} | set(some)
            if not is_partial(names, pairs):
                continue
            o = Order(names, lambda p, q: (p, q) in pairs)
            if set(o.minimal()) != {"a", "b"}:
                continue
            for T in o.up_sets():
                if "a" not in T or "b" in T:
                    continue
                can["A"] |= all(x in T for x in names if x != "b")
                can["B"] |= all(x not in T for x in names if x not in "ac")
                can["C"] |= all(x not in T for x in names if o.le("b", x) and x != "c")
                can["D"] |= all(x not in T for x in names if o.le("a", x) and o.le("b", x))
pick("cse-2003-cs-31", {l: not ok for l, ok in can.items()})

# it-2005-cs-32: longest chain of subsets.
most = {n: subsets(range(n)).height() for n in (2, 3, 4)}
value = {"A": lambda n: n, "B": lambda n: n + 1, "C": lambda n: 2 ** (n - 1) + 1, "D": math.factorial}
pick("it-2005-cs-32", {l: all(f(n) == m for n, m in most.items()) for l, f in value.items()})

# cse-1991-a-1-xiv: height = fewest antichains, for every order with up to four elements.
assert all(o.height() == o.fewest(o.antichain) for some in SHAPES.values() for o in some)
key("cse-1991-a-1-xiv", "disjoint union (partition)")

# cse-2024-2-cs-24
n = len(from_pairs("12 32 34").orders())
key("cse-2024-2-cs-24", f"{n} to {n}")

# cse-1997-a-41
got = {n: len(from_pairs(" ".join(f"x{c} {c}y" for c in "abcd"[:n])).orders()) for n in (1, 2, 3, 4)}
value = {"A": math.factorial, "B": lambda n: n + 2, "C": lambda n: n, "D": lambda n: 1}
pick("cse-1997-a-41", {l: all(f(n) == g for n, g in got.items()) for l, f in value.items()})

# cse-2002-b-52-b
o = subsets("ab")
assert o.same_shape(from_pairs("0<a<1 0<b<1")) and o.least() == frozenset() and o.greatest() == set("ab") and len(o.covers()) == 4
key("cse-2002-b-52-b", "Diamond: {} at bottom, {a} and {b} in the middle, {a,b} at top")

# cse-1999-a-28: what holds in every lattice with up to four elements.
every = [o for some in SHAPES.values() for o in some if o.lattice()]
pick("cse-1999-a-28", {"A": True, "B": all(o.boolean() for o in every), "C": all(o.lattice() for o in every), "D": False})

# cse-1992-b-14-b: the set is all divisors of 24; lcm and gcd are join and meet; neither gives a group, and gcd over lcm no ring.
o = divisors(24)
assert o.names == [1, 2, 3, 4, 6, 8, 12, 24] and o.lattice()
assert all(o.join(a, b) == math.lcm(a, b) and o.meet(a, b) == math.gcd(a, b) for a in o.names for b in o.names)
for op, unit in ((math.lcm, 1), (math.gcd, 24)):
    assert all(op(unit, a) == a for a in o.names) and any(all(op(a, b) != unit for b in o.names) for a in o.names)
key("cse-1992-b-14-b", "(iv) lattice")

# cse-2017-2-cs-21
o = from_pairs("a<b<c<e a<d<e")
assert o.strict() and {a + b for a, b in o.pairs} == set("aa ab ac ad ae bb bc be cc ce dd de ee".split())
assert fewest_pairs(o) == 0
key("cse-2017-2-cs-21", "-0.01 to 0.01")

# it-2008-it-28: (ii) has a second lowest element beside the bottom.
figs = {"i": "0<a<1 0<b<1", "ii": "0<a<1 0<b<1 i<a i<b", "iii": "0<a<c<1 0<b<d<1 a<d b<c", "iv": "0<a<b<1 0<c<1"}
held = {n for n, t in figs.items() if from_pairs(t).lattice()}
pick("it-2008-it-28", {l: set(t.replace(" only", "").replace("(", "").replace(")", "").replace(" and ", ", ").split(", ")) == held for l, t in options("it-2008-it-28").items()})

# cse-1994-a-2-9
assert [sum(o.lattice() for o in SHAPES[n]) for n in (1, 2, 3, 4)] == [1, 1, 1, 2]
assert [o.total() for o in SHAPES[4] if o.lattice()].count(False) == 1 and any(o.same_shape(subsets("ab")) for o in SHAPES[4])
key("cse-1994-a-2-9", "Chains of 1, 2, 3 and 4 elements, and the 4-element diamond (2×2 Boolean lattice: 0 < a, b < 1)")

# cse-2004-cs-73: one set is enough, {1} or ∅. Of the options only A adds one of these and nothing more.
S = sets("12 123 135 124 12345")
k, good = completions(S, subsets("12345").names, 1)
assert k == 1 and good == [{frozenset()}, {frozenset("1")}]
offer = {"A": ["1"], "B": ["1", "23"], "C": ["1", "13"], "D": ["1", "13", "1234", "1235"]}
for l, text in options("cse-2004-cs-73").items():
    assert "".join(c for c in text if c.isdigit()) == "".join(offer[l])
pick("cse-2004-cs-73", {l: {frozenset(s) for s in some} in good for l, some in offer.items()})

# cse-2015-1-cs-34: p bottom, t top; the law with ∨ outside.
o = from_pairs("p<q<t p<r<t p<s<t")
ok = sum(o.join(x, o.meet(y, z)) == o.meet(o.join(x, y), o.join(x, z)) for x, y, z in it.product(o.names, repeat=3))
assert ok == 119
pick("cse-2015-1-cs-34", {"A": ok == 0, "B": ok == 125, "C": 0 < ok <= 25, "D": 25 < ok < 125})

# cse-2005-cs-9: a on top, e below, b c d between.
o = from_pairs("e<b<a e<c<a e<d<a")
assert o.same_shape(DIAMOND)
pick("cse-2005-cs-9", {"A": not o.lattice(), "B": o.lattice() and not o.distributive(), "C": o.distributive() and not o.boolean(), "D": o.boolean()})

# cse-1997-a-18: three lines from f to a.
o = from_pairs("f<e<b<a f<g<a f<d<c<a")
assert o.complements("e") == ["c", "d", "g"]
pick("cse-1997-a-18", {l: t == str(len(o.complements("e"))) for l, t in options("cse-1997-a-18").items()})

# cse-2025-2-cs-32
holds = {}
for n in (1, 2, 3):
    F = list(it.product((0, 1), repeat=n))
    le = {(f, g) for f in F for g in F if all(a <= b for a, b in zip(f, g))}
    o = Order(F, lambda f, g: (f, g) in le)
    sym = all((g, f) in le for f, g in le)
    for l, ok in {"A": sym, "B": is_partial(F, le), "C": o.lattice(), "D": sym}.items():
        holds[l] = holds.get(l, True) and ok
pick("cse-2025-2-cs-32", holds)
print("24 past questions derived again")
