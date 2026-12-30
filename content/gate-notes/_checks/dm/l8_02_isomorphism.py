"""Checks for dm/08-graph-theory/02-isomorphism-complements: maps, shapes, complements, line graphs, PYQ keys, practice."""
import itertools
import json
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402

PR = D.practice(8)
pairs = lambda n: list(itertools.combinations(range(n), 2))  # noqa: E731
norm = lambda e: frozenset(tuple(sorted(x)) for x in e)  # noqa: E731
move = lambda e, p: frozenset(tuple(sorted((p[a], p[b]))) for a, b in e)  # noqa: E731
deg = lambda n, e: [sum(v in x for x in e) for v in range(n)]  # noqa: E731
seq = lambda n, e: tuple(sorted(deg(n, e), reverse=True))  # noqa: E731
comp = lambda n, e: frozenset(pairs(n)) - norm(e)  # noqa: E731


def maps(n, e, f):
    e, f = norm(e), norm(f)
    if len(e) != len(f) or seq(n, e) != seq(n, f):
        return 0
    return sum(move(e, p) == f for p in itertools.permutations(range(n)))


def shapes(n):
    seen, out = set(), []
    for m in range(1 << math.comb(n, 2)):
        e = frozenset(p for i, p in enumerate(pairs(n)) if m >> i & 1)
        if e in seen:
            continue
        orbit = {move(e, p) for p in itertools.permutations(range(n))}
        assert len(orbit) * maps(n, e, e) == math.factorial(n)
        seen |= orbit
        out.append(e)
    return out


def pieces(n, e):
    left, k = set(range(n)), 0
    while left:
        k, todo = k + 1, [left.pop()]
        while todo:
            v = todo.pop()
            new = {u for x in e if v in x for u in x} & left
            left -= new
            todo += new
    return k


def lg(e):
    e = sorted(norm(e))
    return len(e), [(i, j) for i, j in pairs(len(e)) if set(e[i]) & set(e[j])]


C = lambda n: [(i, (i + 1) % n) for i in range(n)]  # noqa: E731
P = lambda n: [(i, i + 1) for i in range(n - 1)]  # noqa: E731
K = pairs
KB = lambda a, b: [(i, a + j) for i in range(a) for j in range(b)]  # noqa: E731

# ── The same ──
G, H, f = [(1, 2), (2, 3), (3, 4), (4, 1)], ["ac", "cb", "bd", "da"], {1: "a", 2: "c", 3: "b", 4: "d"}
assert {frozenset(f[v] for v in e) for e in G} == {frozenset(x) for x in H}
two3 = [(0, 1), (1, 2), (0, 2), (3, 4), (4, 5), (3, 5)]
assert seq(6, C(6)) == seq(6, two3) and not maps(6, C(6), two3)
prism = two3 + [(0, 3), (1, 4), (2, 5)]
assert seq(6, prism) == seq(6, KB(3, 3)) == (3,) * 6 and not maps(6, prism, KB(3, 3)) and maps(6, KB(3, 3), KB(3, 3)) == 72
fig = json.loads((D.CONTENT / "machines" / "dm-08-same.json").read_text())["items"][:3]
num = lambda g: [tuple(g["names"].split().index(c) for c in e) for e in g["edges"].split()]  # noqa: E731
assert [bool(maps(8, num(i["first"]), num(i["second"]))) for i in fig] == [True, False, False] and fig[0]["name"] == "2012: B"
D.assert_key("cse-2012-cs-26", "B")

# ── Shapes ──
S = {n: shapes(n) for n in range(1, 6)}
assert [len(S[n]) for n in S] == [1, 2, 4, 11, 34]
row = lambda n: [sum(len(e) == k for e in S[n]) for k in range(math.comb(n, 2) + 1)]  # noqa: E731
assert row(4) == [1, 1, 2, 3, 2, 1, 1] and row(5) == [1, 1, 2, 4, 6, 6, 6, 4, 2, 1, 1] and all(row(n) == row(n)[::-1] for n in S)
D.assert_key("cse-1994-a-6", "ABCD"[[15, 10, 7, 9].index(1 + 2 + 4)])
assert math.factorial(4) // maps(4, C(4), C(4)) == 3 and math.factorial(5) // maps(5, C(5), C(5)) == 12
assert sum(math.comb(d, 2) for d in deg(5, K(5))) == 30
assert 2 ** 6 == 64 and 2 ** 4 - 1 == 15
cubic = [e for e in map(frozenset, itertools.combinations(pairs(6), 9)) if seq(6, e) == (3,) * 6]
assert len(cubic) == 720 // 72 + 720 // maps(6, prism, prism)

# ── Complements ──
for n in S:
    for e in S[n]:
        c = comp(n, e)
        assert deg(n, c) == [n - 1 - d for d in deg(n, e)] and min(pieces(n, e), pieces(n, c)) == 1
        if maps(n, e, c):
            assert n % 4 < 2 and len(e) == n * (n - 1) // 4
sc = [e for e in S[5] if maps(5, e, comp(5, e))]
assert sorted(seq(5, e) for e in sc) == [(2,) * 5, (3, 3, 2, 1, 1)] and len([e for e in S[4] if maps(4, e, comp(4, e))]) == 1 and maps(4, P(4), comp(4, P(4)))
D.assert_key("cse-2014-2-cs-51", next(n for n in range(3, 9) if maps(n, C(n), comp(n, C(n)))))
D.assert_key("cse-2015-2-cs-28", "D")
grow = lambda n, e: norm(e) | {(n, n + 1), (n + 1, n + 2), (n + 2, n + 3)} | {(v, w) for v in range(n) for w in (n + 1, n + 2)}  # noqa: E731
g8, g9 = grow(4, P(4)), grow(5, C(5))
assert maps(8, g8, comp(8, g8)) and maps(5, grow(1, []), comp(5, grow(1, [])))
assert maps(9, g9, comp(9, g9)) and len(g9) == 18 and pieces(9, g9) == 1 and set(deg(9, g9)) != {4}
assert 36 - 14 == 22 and sorted((5 - d for d in [4, 3, 2, 2, 2, 1]), reverse=True) == [4, 3, 3, 3, 2, 1]

# ── Six guests ──
tri = lambda n, e: sum(all(p in norm(e) for p in itertools.combinations(t, 2)) for t in itertools.combinations(range(n), 3))  # noqa: E731
least = 99
for m in range(1 << 15):
    e = frozenset(p for i, p in enumerate(pairs(6)) if m >> i & 1)
    if m % 7 == 0:
        both = tri(6, e) + tri(6, comp(6, e))
        assert both == 20 - sum(d * (5 - d) for d in deg(6, e)) // 2
        least = min(least, both)
assert least == 2 and tri(5, C(5)) + tri(5, comp(5, C(5))) == 0
im = dict(zip("ABGHCDEF", "PQTURSWV"))
a, b = fig[0]["first"], fig[0]["second"]
assert {frozenset(im[v] for v in e) for e in a["edges"].split()} == {frozenset(e) for e in b["edges"].split()}

# ── Line graphs ──
for n in (4, 5):
    for e in S[n]:
        m, le = lg(e)
        assert m == len(e) and len(le) == sum(math.comb(d, 2) for d in deg(n, e))
for n in range(3, 8):
    m, le = lg(C(n))
    assert maps(m, le, C(n))
assert lg([(0, i) for i in range(1, 4)]) == (3, K(3)) and lg([(0, i) for i in range(1, 7)]) == (6, K(6)) and set(deg(*lg(K(4)))) == {4} and len(lg(K(4))[1]) == 12
assert maps(5, lg(P(6))[1], P(5)) and lg(K(3)) == (3, K(3))
v10 = list(itertools.combinations(range(5), 2))
pet = [(i, j) for i, j in pairs(10) if not set(v10[i]) & set(v10[j])]
assert lg(pet)[0] == 15 and len(lg(pet)[1]) == 30 and set(deg(*lg(pet))) == {4}
D.assert_key("cse-2013-cs-26", "A")

# ── Practice ──
A = lambda i: PR[f"nx-dm-08-02-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), 28 - 11)
hexa = [frozenset(e) for e in itertools.combinations(pairs(6), 6) if seq(6, e) == (2,) * 6]
many = [sum(seq(4, e) == s for e in S[4]) for s in ((2,) * 4, (3,) * 4)] + [len({pieces(6, e) for e in hexa})] + [sum(seq(4, e) == (1,) * 4 for e in S[4])]
D.assert_mcq(A(2), "".join(l for l, k in zip("ABCD", many) if k > 1))
D.assert_nat(A(3), maps(6, C(6), C(6)))
c34 = comp(7, KB(3, 4))
assert pieces(7, c34) == 2 and len(c34) == 9
D.assert_mcq(A(4), "A")
D.assert_nat(A(5), sum(math.comb(d, 2) for d in (4, 3, 3, 2, 2)))
D.assert_msq(A(6), ["A", "B", "D"])
D.assert_nat(A(7), 120 // maps(5, P(5), P(5)))
want = sorted((6 - d for d in [5, 4, 3, 3, 2, 2, 1]), reverse=True)
D.assert_mcq(A(8), "ABCD"[[[6, 5, 5, 4, 4, 3, 2], [5, 4, 3, 3, 2, 2, 1], [4, 3, 3, 2, 2, 1, 0], [5, 4, 4, 3, 3, 2, 1]].index(want)])
D.assert_nat(A(9), row(4)[3])
m, le = lg(K(5))
assert m == 10 and set(deg(m, le)) == {6} and comp(10, le) == norm(pet) and len(le) == 30
D.assert_msq(A(10), ["A", "B", "C"])
print("l8_02 OK: maps, shapes, complements, line graphs, 5 PYQ keys and 10 practice answers")
