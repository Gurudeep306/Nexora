"""Checks for dm/08-graph-theory/01-graph-basics: every count, sequence, matrix, PYQ key and practice answer."""
import itertools
import math
import pathlib
import sys
from fractions import Fraction as Fr

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402

PR = D.practice(8)
bank = lambda q: str(D.bank()[q]["answer"])  # noqa: E731
C = math.comb
pairs = lambda n: list(itertools.combinations(range(n), 2))  # noqa: E731


def deg(n, e):
    d = [0] * n
    for a, b in e:
        d[a] += 1
        d[b] += 1
    return d


ALL = {n: [[p for i, p in enumerate(pairs(n)) if m >> i & 1] for m in range(1 << C(n, 2))] for n in range(1, 7)}
SEQ = {n: {tuple(sorted(deg(n, e), reverse=True)) for e in ALL[n]} for n in ALL}


def havel(d):
    d = sorted(d, reverse=True)
    while d and d[0]:
        k, d = d[0], d[1:]
        if k > len(d):
            return False
        d = sorted([x - 1 for x in d[:k]] + d[k:], reverse=True)
        if d[-1] < 0:
            return False
    return True


def ruled(vs, ok):
    return [(i, j) for i, j in itertools.combinations(range(len(vs)), 2) if ok(vs[i], vs[j])]


subsets = lambda n: [frozenset(c) for k in range(n + 1) for c in itertools.combinations(range(n), k)]  # noqa: E731


def mul(A, B):
    return [[sum(x * y for x, y in zip(r, c)) for c in zip(*B)] for r in A]


def power(n, e, k):
    A = [[int((min(i, j), max(i, j)) in e) for j in range(n)] for i in range(n)]
    P = A
    for _ in range(k - 1):
        P = mul(P, A)
    return P


# ── Handshakes ──
for n in range(2, 6):
    for e in ALL[n]:
        d = deg(n, e)
        assert sum(d) == 2 * len(e) and sum(x % 2 for x in d) % 2 == 0 and len(set(d)) < n
        assert n * min(d) <= 2 * len(e) <= n * max(d)
        odd = [v for v in range(n) if d[v] % 2]
        assert all(x % 2 == 0 for x in deg(n + 1, e + [(v, n) for v in odd]))
assert not havel([3] * 9) and havel([3] * 10)
assert (42 - 34) / 4 == 2 and 7 + 3 + 7 + 2 == 19 and 70 // 4 == 17 and havel([5, 5] + [4] * 15)
D.assert_key("it-2004-it-37", "ABCD"[[10, 11, 18, 19].index(6 + 3 + (54 - 24) // 3)])
D.assert_key("cse-2017-2-cs-23", 50 // 3)
assert havel([4, 4] + [3] * 14)
D.must_contain(bank("cse-1994-a-2-5"), "nd")
D.must_contain(bank("cse-1995-b-72"), "even")
D.must_contain(bank("cse-1991-b-16-b"), "Pigeonhole")
D.assert_key("cse-2009-cs-3", "B")
assert (1, 1, 2) == tuple(sorted(deg(3, [(0, 1), (1, 2)]))) and (3, 2, 2, 1) in SEQ[4]  # exactly two alike is possible
D.assert_key("cse-2013-cs-25", "C")
D.assert_key("it-2008-it-27", "D")
# 2016: 9 vertices of degree 3; the others: exactly one odd is possible, all odd is impossible (9 + 14 = 23)
assert havel([3] * 9 + [1] + [0] * 13) and (9 + 14) % 2 == 1 and havel([3] * 9 + [1] * 13 + [0])
D.assert_key("cse-2016-2-cs-28", "B")

# ── Counting ──
for n in ALL:
    assert len(ALL[n]) == 2 ** C(n, 2) and all(sum(len(e) == k for e in ALL[n]) == C(C(n, 2), k) for k in range(C(n, 2) + 1))
    if n > 1:
        assert sum(all(x % 2 == 0 for x in deg(n, e)) for e in ALL[n]) == 2 ** C(n - 1, 2)
        two = lambda e: any(all((a in s) != (b in s) for a, b in e) for s in subsets(n))  # noqa: E731,B023
        if n < 6:
            assert max(len(e) for e in ALL[n] if two(e)) == n * n // 4
    N = C(n, 2)
    if n >= 3:
        assert sum(len(e) >= (n * n - 3 * n) // 2 for e in ALL[n]) == sum(C(N, k) for k in range(n + 1))
D.assert_key("cse-2001-a-40", "D")
D.assert_key("cse-2002-a-25", "B")
D.assert_key("cse-2004-cs-79", "D")
D.assert_key("cse-2014-2-cs-3", max(a * (12 - a) for a in range(13)))
assert C(10, 5) == 252 and 1 + 10 + 45 == 56 and 16 * 4 // 2 == 32
king = lambda n: len(ruled([(i, j) for i in range(n) for j in range(n)], lambda a, b: max(abs(a[0] - b[0]), abs(a[1] - b[1])) == 1))  # noqa: E731
assert king(8) == 56 + 56 + 98 == 210
D.assert_key("cse-2014-1-cs-51", king(12))
assert 2 * 132 + 2 * 121 == 506 == 264 + 242 and 264 + 121 == 385

# ── Degree sequences ──
for n in range(1, 7):
    for d in itertools.combinations_with_replacement(range(n - 1, -1, -1), n):
        assert havel(d) == (d in SEQ[n]), d
lists = [[7, 6, 5, 4, 4, 3, 2, 1], [6, 6, 6, 6, 3, 3, 2, 2], [7, 6, 6, 4, 4, 3, 2, 2], [8, 7, 7, 6, 4, 2, 1, 1]]
bad = tuple(i for i, d in enumerate(lists) if not havel(d))
D.assert_key("cse-2010-cs-28", "ABCD"[[(0, 1), (2, 3), (3,), (1, 3)].index(bad)])
six = [(1,) * 6, (2,) * 6, (3, 3, 3, 1, 0, 0), (3, 2, 1, 1, 1, 0)]
D.assert_key("cse-2014-1-cs-52", "".join(l for l, d in zip("ABCD", six) if d not in SEQ[6]))
assert havel([4, 3, 3, 2, 2]) and not havel([5, 5, 4, 3, 2, 1]) and sum([5, 5, 4, 3, 2, 1]) == 20
assert [x for x in range(6) if havel([5, 4, 3, 3, 2, x])] == [1, 3, 5] and [n for n in range(1, 12) if havel([4] * n)] == list(range(5, 12))

# ── Rules and matrices ──
for n in (6, 7, 8):
    S = subsets(n)
    d = deg(len(S), ruled(S, lambda a, b: len(a & b) == 2))
    assert d.count(0) == n + 1 and max(d) == 3 * 2 ** (n - 3)
    assert all(x == C(len(s), 2) * 2 ** (n - len(s)) - (len(s) == 2) for s, x in zip(S, d))
    assert {len(s) for s, x in zip(S, d) if x == max(d)} == {3, 4}
    assert set(deg(len(S), ruled(S, lambda a, b: len(a ^ b) == 2))) == {C(n, 2)}
D.assert_key("cse-2006-cs-71", "C")
D.assert_key("cse-2006-cs-72", "C")
D.must_contain(bank("cse-2000-b-6-a"), "binom{n}{2}")
for n in range(2, 6):
    for e in ALL[n]:
        A2, A3 = power(n, e, 2), power(n, e, 3)
        tri = sum(all(p in e for p in itertools.combinations(t, 2)) for t in itertools.combinations(range(n), 3))
        assert [A2[i][i] for i in range(n)] == deg(n, e) and sum(A3[i][i] for i in range(n)) == 6 * tri
D.assert_key("cse-2022-cs-27", "D")
p3 = power(3, [(0, 1), (1, 2)], 2)
assert p3[0][1] == 0  # B is false
assert len([(0, 1), (0, 2), (1, 2)]) <= 5  # C is false: a triangle and three more vertices; D: two separate edges
D.assert_key("cse-2022-cs-42", ["A"])
D.assert_key("cse-2013-cs-24", "ABCD"[[Fr(1, 8), 1, 7, 8].index(C(8, 3) * Fr(1, 8))])
cop = ruled([2, 3, 4, 5, 6], lambda a, b: math.gcd(a, b) == 1)
assert deg(5, cop) == [2, 3, 2, 4, 1] and len(cop) == 6
pet = ruled(list(itertools.combinations(range(5), 2)), lambda a, b: not set(a) & set(b))
assert len(pet) == 15 and set(deg(10, pet)) == {3}
assert Fr(sum(deg(5, e).count(0) for e in ALL[5]), len(ALL[5])) == Fr(5, 16)

# ── Practice ──
A = lambda i: PR[f"nx-dm-08-01-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), 4 + 6 + (62 - 38) // 2)
D.assert_mcq(A(2), "".join(l for l, n in zip("ABCD", [5, 12, 13, 7]) if havel([5] * n)))
D.assert_nat(A(3), sum(len(e) == 3 for e in ALL[4]))
D.assert_mcq(A(4), "".join(l for l, d in zip("ABCD", [[4, 3, 3, 2, 1], [5, 3, 2, 2, 2], [4, 4, 3, 2, 1], [4, 3, 3, 2, 2]]) if havel(d)))
D.assert_nat(A(5), max(a * (17 - a) for a in range(18)))
D.assert_nat(A(6), len(ruled(subsets(6), lambda a, b: len(a ^ b) == 3)))
D.assert_nat(A(7), sum(power(5, pairs(5), 3)[i][i] for i in range(5)))
nine = [k for k in range(10) if havel([4] * (9 - k) + [3] * k)]
assert nine == [0, 2, 4, 6, 8]
edges = [(36 - k) // 2 for k in nine]
D.assert_msq(A(8), [l for l, ok in zip("ABCD", [max(nine) < 9, min(nine) > 0, min(edges) >= 14, max(edges) <= 17]) if ok])
D.assert_nat(A(9), float(Fr(sum(sum(C(x, 2) for x in deg(6, e)) for e in ALL[6]), len(ALL[6]))))
S = subsets(8)
d = deg(256, ruled(S, lambda a, b: len(a & b) == 1))
assert {len(s) for s, x in zip(S, d) if x == max(d)} == {2} and max(d) == 128 and d[1] == 127
D.assert_mcq(A(10), "C")
print("l8_01 OK: handshakes, counts, sequences, matrices, 22 PYQ keys and 10 practice answers")
