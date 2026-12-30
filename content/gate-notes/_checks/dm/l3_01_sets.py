"""Checks for dm/03-sets-relations-functions/01-sets: every count, membership claim, law, PYQ key and practice answer,
recomputed with Python frozensets on every choice of small sets."""
import itertools
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402

PR = D.practice(3)
F = frozenset
E = F()
f = lambda *x: F(x)  # noqa: E731


def P(s):
    s = list(s)
    return F(F(c) for r in range(len(s) + 1) for c in itertools.combinations(s, r))


# One element per region of three circles: an identity holds for all sets iff it holds here and on every sub-choice.
U3 = F(range(8))
A3, B3, C3 = (F(i for i in U3 if i >> k & 1) for k in range(3))


def always(fn):
    """fn(A, B, C, comp) is true for all sets: checked on the 8 regions, each empty or not."""
    for keep in P(U3):
        U = keep
        if not fn(A3 & U, B3 & U, C3 & U, lambda x: U - x):
            return False
    return True


# ── Boxes ──
A = f(1, 2, f(3))
assert (3 in A, f(3) in A, f(1, 2) <= A, f(3) <= A) == (False, True, True, False)
assert (len(f(1, 1, 2)), len(f(f(1, 2))), len(f(E, f(E)))) == (2, 1, 2)
assert f(1) in f(1, f(1)) and f(1) <= f(1, f(1)) and E in f(E) and E <= f(E)
assert 1 in f(1) and f(1) in f(f(1)) and 1 not in f(f(1))
A = f("a", f("b"), f("a", "b"))
assert ("b" in A, f("a") <= A, f("a", "b") <= A, f("a", "b") in A) == (False, True, False, True)
# ── Power sets ──
assert P(E) == f(E) and P(f(E)) == f(E, f(E)) and len(P(f(1, 2))) == 4
assert [len(P(E)), len(P(P(E))), len(P(P(P(E)))), len(P(P(P(P(E)))))] == [1, 2, 4, 16]
assert len(P(itertools.product(range(3), range(4)))) == 4096
assert sum(1 for s in P(range(1, 9)) if {1, 2} <= s and 8 not in s) == 32
S = f(1, f(1))
assert (f(1) in P(S), f(1) <= P(S), f(f(1)) in P(S), f(f(1)) <= P(S)) == (True, False, True, True)
for X, Y in itertools.product(P(range(4)), repeat=2):
    assert P(X & Y) == P(X) & P(Y) and P(X) | P(Y) <= P(X | Y)
    assert (P(X) | P(Y) == P(X | Y)) == (X <= Y or Y <= X)
# ── Operations ──
U, A, B = F(range(1, 9)), f(1, 2, 3, 4), f(3, 4, 5)
assert (A | B, A & B, A - B, B - A, A ^ B, U - (A | B)) == (f(1, 2, 3, 4, 5), f(3, 4), f(1, 2), f(5), f(1, 2, 5), f(6, 7, 8))
bits = lambda t: F(i for i, c in enumerate(reversed(t)) if c == "1")  # noqa: E731
assert bits("01101100") == f(2, 3, 5, 6) and bits("01011010") == f(1, 3, 4, 6) and bits("00110110") == bits("01101100") ^ bits("01011010") == f(1, 2, 4, 5)
assert 200 + 150 - 40 == 310 and 310 - 40 == 270 and 100 - (24 + 21 + 17) == 38 and 45 + 38 - 42 == 41
pr = lambda a, b: F(itertools.product(a, b))  # noqa: E731
assert pr({1, 2, 3}, {2, 3}) & pr({2, 3}, {1, 2, 3}) == pr({2, 3}, {2, 3})
# ── Identities ──
LAWS = [
    lambda a, b, c, n: a | (b & c) == (a | b) & (a | c), lambda a, b, c, n: a & (b | c) == (a & b) | (a & c),
    lambda a, b, c, n: a | (a & b) == a == a & (a | b), lambda a, b, c, n: n(a | b) == n(a) & n(b) and n(a & b) == n(a) | n(b),
    lambda a, b, c, n: a - b == a & n(b) and a ^ b == (a - b) | (b - a), lambda a, b, c, n: (a ^ b) ^ c == a ^ (b ^ c),
    lambda a, b, c, n: a & (b ^ c) == (a & b) ^ (a & c), lambda a, b, c, n: a ^ (a ^ b) == b,
    lambda a, b, c, n: (a & b) | (a & n(b)) == a, lambda a, b, c, n: (a - b) - c == a - (b | c),
    lambda a, b, c, n: a - (b - c) == (a - b) | (a & c),
    lambda a, b, c, n: len({a <= b, a & b == a, a | b == b, not (a - b), n(b) <= n(a), (n(a) | b) == a | n(a)}) == 1,
    lambda a, b, c, n: not (a | b == a | c and a & b == a & c) or b == c,
]
assert all(always(x) for x in LAWS)
assert not always(lambda a, b, c, n: (a - b) - c == a - (b - c)) and not always(lambda a, b, c, n: a ^ (b | c) == (a ^ b) & (a ^ c))
assert not always(lambda a, b, c, n: a | b != a | c or b == c) and not always(lambda a, b, c, n: a & b != a & c or b == c)
assert f(1, 2, 3, 4) ^ f(2, 5) == f(1, 3, 4, 5)
# ── Pairs of subsets ──
for n in range(5):
    S = F(range(n))
    two = list(itertools.product(P(S), repeat=2))
    c = lambda t: sum(1 for a, b in two if t(a, b))  # noqa: E731
    assert (len(two), c(lambda a, b: a <= b), c(lambda a, b: not a & b), c(lambda a, b: a | b == S), c(lambda a, b: a < b)) == (4**n, 3**n, 3**n, 3**n, 3**n - 2**n)
    assert c(lambda a, b: not a & b and a | b == S) == 2**n
    assert c(lambda a, b: len(a & b) == 1) == n * 3 ** max(n - 1, 0) * (n > 0)
    if n > 1:
        assert len({F((a, b)) for a, b in two if a and b and not a & b and a | b == S}) == 2 ** (n - 1) - 1
S = F(range(4))
assert sum(1 for a, b, c in itertools.product(P(S), repeat=3) if a <= b <= c) == 256
assert (3**5, 6 * 3**5, 2**5 - 1) == (243, 1458, 31)

# ── PYQ keys ──
assert len(P(itertools.product(range(3), repeat=2))) == 2 ** 9
D.assert_key("cse-1993-ii-a-8-4", "B")
assert len(P(f(f(E), 1, f(2, 3)))) == 8
D.assert_key("cse-1995-a-20", "C")
assert always(lambda a, b, c, n: (a - b) | (b - a) | (a & b) == a | b)
D.assert_key("cse-1996-a-1", "A")
small = [E, f(1), f(1, 2)]
assert all(P(S) & P(P(S)) == f(E) for S in small) and all(any(t) for t in zip(*[(P(P(S)) != P(S), P(S) & S != P(S), S in P(S)) for S in small]))
D.assert_key("cse-2000-a-2-6", "B")
assert always(lambda a, b, c, n: (a - b) - c == (a - c) - (b - c))
D.assert_key("cse-2005-cs-8", "A")
assert always(lambda e, x, g, n: (e & x) - (x & g) == (e - (e & g)) - (e - x))
D.assert_key("cse-2006-cs-22", "C")
D.assert_key("cse-2006-cs-50", "D")
D.assert_key("it-2006-cs-23", "B")
assert always(lambda p, q, r, n: (p & q & r) | (n(p) & q & r) | n(q) | n(r) == p | n(p))
D.assert_key("cse-2008-cs-2", "D")
A = f(5, f(6), f(7))
assert (E in P(A), E <= P(A), f(5, f(6)) in P(A), f(5, f(6)) <= P(A)) == (True, True, True, False)
D.assert_key("cse-2015-1-cs-16", "C")
D.assert_key("cse-2015-2-cs-18", 2**11)
S6 = F(range(1, 7))
assert all(x - y == (S6 - y) - (S6 - x) for x in P(S6) for y in P(S6)) and not any(len(x) == len(y) == 5 and not x & y for x in P(S6) for y in P(S6))
D.assert_key("cse-2015-3-cs-23", "D")
D.assert_key("cse-2021-2-cs-50", 3**10)

# ── Practice ──
Q = lambda i: PR[f"nx-dm-03-01-q{i:02d}"]  # noqa: E731
A = f(0, f(0), f(1))
D.assert_mcq(Q(1), "ABCD"[[f(0) in A, f(0) <= A, f(1) <= A, f(f(1)) <= A].index(False)])
D.assert_nat(Q(2), len(P(f(E, f(E), f(E, f(E))))))
four = [lambda a, b, c, n: a - (a - b) == b, lambda a, b, c, n: a - (a - b) == a - b, lambda a, b, c, n: a - (a - b) == a, lambda a, b, c, n: a - (a - b) == a & b]
D.assert_mcq(Q(3), "ABCD"[[always(x) for x in four].index(True)])
four = [lambda a, b, c, n: (a & b == a) == (a <= b), lambda a, b, c, n: (n(b) <= n(a)) == (a <= b), lambda a, b, c, n: (not (b - a)) == (a <= b), lambda a, b, c, n: ((n(a) | b) == a | n(a)) == (a <= b)]
D.assert_msq(Q(4), [l for l, x in zip("ABCD", four) if always(x)])
D.assert_nat(Q(5), 3**6 - 2**6)
D.assert_nat(Q(6), 50 - (35 + 30 - 50))
four = [lambda a, b, c, n: a | (b ^ c) == (a | b) ^ (a | c), lambda a, b, c, n: a & (b ^ c) == (a & b) ^ (a & c), lambda a, b, c, n: (a - b) - c == a - (b - c), lambda a, b, c, n: a - (b & c) == (a - b) & (a - c)]
D.assert_mcq(Q(7), "ABCD"[[always(x) for x in four].index(True)])
D.assert_nat(Q(8), sum(1 for s in P(range(1, 11)) if any(x % 2 == 0 for x in s)))
assert always(lambda a, b, c, n: a ^ b != a ^ c or b == c)
D.assert_mcq(Q(9), "A")
assert all(E in P(S) and S in P(S) for S in small) and not f(1) <= P(f(1)) and P(E) != E
D.assert_msq(Q(10), ["A", "C"])
print("l3_01_sets: claims, laws, 13 PYQ keys and 10 practice answers recomputed")
