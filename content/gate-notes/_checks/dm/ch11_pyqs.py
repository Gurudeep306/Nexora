"""Chapter 11: every past question's key, worked out again."""
import itertools
import os
import re
import sys
from fractions import Fraction

sys.path.insert(0, os.path.dirname(__file__))
from _bank import BANK, key, options, pick
from _lib11 import *
from graphlib import C, K, Kmn, grid, pyq_cse_2012_cs_26

# ── Degrees ─────────────────────────────────────────────────────────────────
fits = [n for n in range(1, 60) if any(graphic([d + 1] * k + [d] * (n - k)) for d in range(3, n) for k in range(n) if n * d + k == 50)]
key("cse-2017-2-cs-23", max(fits))
cells = list(itertools.product(range(12), repeat=2))
board = sum(max(abs(a - c), abs(b - d)) == 1 for (a, b), (c, d) in itertools.combinations(cells, 2))
key("cse-2014-1-cs-51", board)
pick("it-2004-it-37", {l: 6 * 2 + 3 * 4 + 3 * (int(t) - 9) == 54 for l, t in options("it-2004-it-37").items()})
assert all(2 * g.m() == g.n() * d for g in small(7) for d in [g.degree(g.vertices[0])] if set(g.degree_sequence()) == {d})
key("cse-1994-a-2-5", r"$\frac{nd}{2}$")
# 23 vertices, 9 of degree 3. The others: one odd and 13 even, or all 14 of another mix; never all even.
one_odd, all_but = [3] * 9 + [1] + [2] * 13, [3] * 9 + [2] + [1] * 13
assert graphic(one_odd) and graphic(all_but) and (9 * 3) % 2 == 1
always = {"I": False, "II": True, "III": False}
pick("cse-2016-2-cs-28", {"A": False, "B": always["II"], "C": always["III"], "D": not any(always.values())})
P = all(sum(d % 2 for d in g.degree_sequence()) % 2 == 0 for g in small())
Q = all(sum(g.degree_sequence()) % 2 == 0 for g in small())
pick("cse-2013-cs-25", {"A": P and not Q, "B": Q and not P, "C": P and Q, "D": not P and not Q})
assert P and "even" in BANK["cse-1995-b-72"]["answer"]
connected = [g.degree_sequence() for g in small(6, 3) if g.is_connected()]
most = lambda d: max(map(d.count, d))
pick("cse-2009-cs-3", {"A": all(most(d) == 1 for d in connected), "B": all(most(d) >= 2 for d in connected), "C": all(most(d) >= 3 for d in connected), "D": all(len(set(d)) == 1 for d in connected)})
assert all(most(g.degree_sequence()) >= 2 for g in small(7, 2)) and "Pigeonhole" in BANK["cse-1991-b-16-b"]["answer"]
pick("cse-2014-1-cs-52", {l: not graphic(t.strip("()")) for l, t in options("cse-2014-1-cs-52").items()})
lists = {k: graphic(v) for k, v in re.findall(r"^(IV|I+)\. ([\d, ]+)", BANK["cse-2010-cs-28"]["text"], re.M)}
assert len(lists) == 4
pick("cse-2010-cs-28", {l: set(re.findall(r"IV|I+", t)) == {k for k, ok in lists.items() if not ok} for l, t in options("cse-2010-cs-28").items()})

# ── Families ────────────────────────────────────────────────────────────────
key("cse-2014-2-cs-3", max(a * (12 - a) for a in range(13)))
of = {"A": lambda n: n * n, "B": lambda n: n * (n - 1) // 2, "C": lambda n: n - 1, "D": lambda n: (n + 1) * n // 2}
pick("cse-2002-a-25", {l: all(f(n) == max(g.m() for g in ATLAS[n]) for n in range(1, 8)) for l, f in of.items()})
pick("cse-2013-cs-24", {l: Fraction(t) == cycles(K(8), 3) * Fraction(1, 8) for l, t in options("cse-2013-cs-24").items()})
pairs = lambda n: n * (n - 1) // 2
least = lambda n: (n * n - 3 * n) // 2
count = lambda n: sum(g.m() >= least(n) for g in every(n))
of = {"A": lambda n: comb(pairs(n), least(n)), "B": lambda n: sum(comb(pairs(n), k) for k in range(least(n) + 1)),
      "C": lambda n: comb(pairs(n), n), "D": lambda n: sum(comb(pairs(n), k) for k in range(n + 1))}
pick("cse-2004-cs-79", {l: all(f(n) == count(n) for n in (3, 4, 5)) for l, f in of.items()})
fact = [1, 1, 2, 6, 24, 120]
of = {"A": pairs, "B": lambda n: 2 ** n, "C": lambda n: fact[n], "D": lambda n: 2 ** pairs(n)}
pick("cse-2001-a-40", {l: all(f(n) == sum(1 for _ in every(n)) for n in range(1, 6)) for l, f in of.items()})
two = {n: [partners(n, x, share(2)) for x in subsets(n)] for n in (6, 7, 8)}
of = {"A": lambda n: 1, "B": lambda n: n, "C": lambda n: n + 1, "D": lambda n: 2 ** n}
pick("cse-2006-cs-71", {l: all(f(n) == two[n].count(0) for n in two) for l, f in of.items()})
of = {"A": lambda n: (n / 2) * (n / 2 - 1) / 2 * 2 ** (n / 2), "B": lambda n: 2 ** (n - 2), "C": lambda n: 2 ** (n - 3) * 3, "D": lambda n: 2 ** (n - 1)}
pick("cse-2006-cs-72", {l: all(f(n) == max(two[n]) for n in two) for l, f in of.items()})
assert all({partners(n, x, differ(2)) for x in subsets(n)} == {comb(n, 2)} for n in range(1, 8))
key("cse-2000-b-6-a", r"$\binom{n}{2}$")

# ── Matrices ────────────────────────────────────────────────────────────────
cubes = [(trace(power(g.adjacency_matrix(), 3)), triangles(g)) for g in small(6, 3)]
pick("cse-2022-cs-27", {l: all(t == by * k for t, k in cubes) for l, by in zip("ABCD", (1, 2, 3, 6))})


def statements(g):
    a = g.adjacency_matrix()
    n = g.n()
    last = power(a, n - 1)
    yield all(power(a, 2)[i][i] == g.degree(v) for i, v in enumerate(g.vertices))
    yield not g.is_connected() or all(last[i][j] + (i == j) for i in range(n) for j in range(n))
    yield total(a) > 2 * (n - 1) or not any(cycles(g, k) for k in range(3, n + 1))
    yield not all(map(any, a)) or g.is_connected()


pick("cse-2022-cs-42", dict(zip("ABCD", (all(c) for c in zip(*map(statements, small(5)))))))

# ── Isomorphism ─────────────────────────────────────────────────────────────
g = pyq_cse_2012_cs_26()
pick("cse-2012-cs-26", {l: same(g["main"], g[l]) for l in "ABCD"})
sizes = [n for n in range(1, 8) if any(same(g, g.complement()) for g in ATLAS[n])] + [8, 9]  # 8 and 9 are built in ch11_lessons.py
assert all(pairs(n) % 2 for n in range(1, 60) if n % 4 in (2, 3)) and sizes == [1, 4, 5, 8, 9]
of = {"A": lambda n: n % 4 == 0, "B": lambda n: n % 2 == 0, "C": lambda n: n % 2, "D": lambda n: n % 4 in (0, 1)}
pick("cse-2015-2-cs-28", {l: all(map(f, sizes)) for l, f in of.items()})
[five] = [n for n in range(3, 10) if same(C(n), C(n).complement())]
key("cse-2014-2-cs-51", five)
pick("cse-1994-a-6", {l: int(t) == sum(len(ATLAS[n]) for n in (1, 2, 3)) for l, t in options("cse-1994-a-6").items()})
star = lambda k: Kmn(1, k)
truth = {"P": all(same(C(n).line_graph(), C(n)) for n in range(3, 9)), "Q": all(same(K(n).line_graph(), K(comb(n, 2))) for n in range(2, 5)),
         "R": star(5).is_planar()[0] and star(5).line_graph().is_planar()[0], "S": star(3).line_graph().is_tree()}
pick("cse-2013-cs-26", {l: set(re.findall(r"\b[PQRS]\b", t)) == {k for k, ok in truth.items() if ok} for l, t in options("cse-2013-cs-26").items()})
if __name__ == "__main__":
    print("26 past questions of chapter 11 worked out")
